"""Compose the experiment-first reading order without rewriting numerical scripts."""

from __future__ import annotations

import html
import json
import re
from html.parser import HTMLParser
from pathlib import Path


class Sections(HTMLParser):
    """Locate balanced sections in existing hand-authored HTML."""

    def __init__(self, source: str) -> None:
        super().__init__(convert_charrefs=False)
        self.source = source
        self.lines = [0]
        for line in source.splitlines(keepends=True):
            self.lines.append(self.lines[-1] + len(line))
        self.stack: list[tuple[str, int, str]] = []
        self.spans: list[tuple[int, int, str]] = []
        self.paragraphs: list[tuple[int, int, str]] = []

    def position(self) -> int:
        """Return the source offset of the current token."""
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        """Track balanced sections, including their original attributes."""
        if tag in {"section", "div", "aside", "p"}:
            self.stack.append((tag, self.position(), dict(attrs).get("class") or ""))

    def handle_endtag(self, tag: str) -> None:
        """Record the end of a complete source section."""
        if tag not in {"section", "div", "aside", "p"} or not self.stack:
            return
        opening, start, classes = self.stack.pop()
        if opening != tag:
            raise ValueError("Unbalanced experiment markup")
        span = (start, self.position() + len(tag) + 3, classes)
        if tag == "p":
            self.paragraphs.append(span)
        else:
            self.spans.append(span)


def gallery_cards(root: Path) -> dict[str, tuple[str, str]]:
    """Read the existing questions and descriptions instead of inventing duplicate copy."""
    path = root / "examples/index.html"
    if not path.is_file():
        return {}
    cards = {}
    for slug, content in re.findall(
        r'<article class="discovery-card"[^>]*><a class="discovery-link" href="([^"/]+)\.html">(.*?)</article>',
        path.read_text(encoding="utf-8"),
        re.DOTALL,
    ):
        heading = re.search(r"<h3>(.*?)</h3>", content, re.DOTALL)
        descriptions = re.findall(r"<p>(.*?)</p>", content, re.DOTALL)
        if heading and descriptions:

            def clean(text: str) -> str:
                """Retain inert text, including mathematical Unicode."""
                return html.unescape(re.sub(r"<[^>]+>", "", text)).strip()

            cards[slug] = (clean(heading[1]), clean(descriptions[-1]))
    return cards


def related_experiments(slugs: list[str], cards: dict[str, tuple[str, str]], current: str) -> str:
    """Render distinct, valid next questions as ordinary bilingual links."""
    if not slugs:
        return ""
    if (
        len(slugs) != len(set(slugs))
        or current in slugs
        or any(slug not in cards for slug in slugs)
    ):
        raise ValueError("Related experiments must be distinct, available gallery cases.")
    links = "".join(
        '<a href="'
        + html.escape(slug, quote=True)
        + '.html"><strong>'
        + html.escape(cards[slug][0])
        + "</strong><span>"
        + html.escape(cards[slug][1])
        + "</span></a>"
        for slug in slugs
    )
    return (
        '<section class="related-experiments" aria-labelledby="related-study-title">'
        '<h2 id="related-study-title">Continue this investigation</h2>'
        '<p>Choose another question connected with this result.</p><div class="related-grid">'
        + links
        + "</div></section>"
    )


def example_navigation(source: str, title: str) -> str:
    """Replace differing top return links with one explicit route."""
    main = re.search(r"<main\b[^>]*>", source)
    heading = re.search(r"<h1\b", source)
    if main is None or heading is None:
        return source
    prefix = source[main.end() : heading.start()]
    prefix = re.sub(r"<nav\b.*?</nav>", "", prefix, flags=re.DOTALL)
    prefix = re.sub(r"<a\b.*?</a>", "", prefix, flags=re.DOTALL)
    prefix = re.sub(r'<div class="project">.*?</div>', "", prefix, flags=re.DOTALL)
    prefix = prefix.replace("·", "")
    navigation = (
        '<nav class="example-breadcrumb" aria-label="Example navigation"><ol>'
        '<li><a href="../index.html">Home</a></li>'
        '<li><a href="index.html">Gallery</a></li>'
        '<li><span aria-current="page">' + html.escape(title) + "</span></li></ol></nav>"
    )
    return source[: main.end()] + navigation + prefix + source[heading.start() :]


def enhance_experiments(output: Path, root: Path) -> None:
    """Put each figure before its derivation and add a reproducible study route."""
    studies = json.loads((root / "web/landing/studies.json").read_text(encoding="utf-8"))
    cards = gallery_cards(root)
    for slug, study in studies.items():
        path = output / "examples" / f"{slug}.html"
        source = example_navigation(
            path.read_text(encoding="utf-8"), study.get("title", slug.replace("-", " "))
        )
        parser = Sections(source)
        parser.feed(source)
        workspace = next(
            span for span in parser.spans if "interactive-workspace" in span[2].split()
        )
        explanations = [
            span
            for span in parser.spans
            if span[1] <= workspace[0]
            and set(span[2].split()) & {"formula-panel", "context-section", "example-guide", "how"}
        ]
        purpose_end = max(
            (end for _, end, classes in parser.spans if "case-purpose" in classes.split()),
            default=0,
        )
        explanations += [
            span
            for span in parser.paragraphs
            if purpose_end <= span[0] < span[1] <= workspace[0]
            and not any(start <= span[0] and span[1] <= end for start, end, _ in explanations)
        ]
        # Move complete, balanced blocks; numerical code and element IDs stay intact.
        chunks = "\n".join(source[start:end] for start, end, _ in sorted(explanations))
        before = source[: workspace[1]]
        for start, end, _ in sorted(explanations, reverse=True):
            before = before[:start] + before[end:]
        question = (
            '<section class="study-question" aria-labelledby="study-question-title">'
            '<h2 id="study-question-title">Try a question</h2><p>'
            + html.escape(study["question"])
            + '</p><a href="#study-math">Why does it work?</a></section>'
        )
        # The question is short and lives immediately above the working area.
        at = before.index('<div class="interactive-workspace"')
        before = before[:at] + question + before[at:]
        tools = """<section class="lab-tools" aria-label="Save and compare this experiment">
<div class="lab-actions"><div class="lab-action-primary" role="group" aria-label="Keep and compare"><button type="button" data-lab="share">Copy case link</button>
<button type="button" data-lab="save">Keep A</button><button type="button" data-lab="compare">Compare with A</button>
<button type="button" data-lab="restore" disabled>Restore A</button><button type="button" data-lab="reset">Initial case</button>
</div><div class="lab-action-export" role="group" aria-label="Export this case"><button type="button" data-lab="report">Download report</button>
<button type="button" data-lab="csv">Download CSV</button><button type="button" data-lab="png">Download figure</button></div></div>
<p class="lab-status" role="status" aria-live="polite"></p><div class="lab-share" hidden><label>Case link<input type="url" readonly></label></div>
<div class="lab-comparison" hidden></div></section>"""
        evidence = (
            '<section class="study-evidence" aria-labelledby="study-evidence-title">'
            '<h2 id="study-evidence-title">Check and reproduce</h2><p>'
            + html.escape(study["check"])
            + "</p>"
            '<p><a href="../docs/'
            + study["doc"]
            + '.html">Model, assumptions and reference checks</a>'
            ' · <a href="../docs/reproducibility.html">Run the project locally</a>'
            ' · <a href="../docs/local-and-global.html">Local behavior, global behavior and physical fields</a></p>'
            '<p class="study-version">Model record: ' + html.escape(study["version"]) + "</p>"
            '<div class="lab-python" hidden><h3>Reproduce these inputs in Python</h3><pre><code></code></pre>'
            "<p>Run after installing the local checkout with python -m pip install -e .</p></div></section>"
        )
        config = json.dumps({"slug": slug, "version": study["version"]}, ensure_ascii=True)
        source = (
            before
            + tools
            + '<section id="study-math" class="study-math"><h2>Understand the result</h2>'
            + chunks
            + "</section>"
            + evidence
            + source[workspace[1] :]
        )
        next_cases = related_experiments(study.get("related", []), cards, slug)
        route = re.search(r'<nav\b[^>]*class="example-route"', source)
        position = route.start() if route else source.index("</main>")
        source = source[:position] + next_cases + source[position:]
        source = source.replace(
            "</html>",
            "<script>window.PyConformalStudy=" + config + ";</script>"
            '<script src="../assets/landing/lab-tools.js"></script></html>',
        )
        path.write_text(source, encoding="utf-8")
