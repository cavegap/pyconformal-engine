"""Keep the documented direct script inventory aligned with example HTML."""

from __future__ import annotations

import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- example-scripts:start -->"
END = "<!-- example-scripts:end -->"


class ScriptInventory(HTMLParser):
    """Collect direct local scripts, preserving their load order."""

    def __init__(self) -> None:
        super().__init__()
        self.paths: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        """Ignore inline scripts and remote resources."""
        value = dict(attrs).get("src")
        if tag == "script" and value:
            url = urlsplit(value)
            if not url.scheme and not url.netloc and url.path not in self.paths:
                self.paths.append(url.path)


def render_inventory(root: Path = ROOT) -> str:
    """Render one row for every supported interactive case."""
    studies = json.loads((root / "web/landing/studies.json").read_text(encoding="utf-8"))
    lines = [START, "| Page | Direct local scripts |", "| --- | --- |"]
    for slug, study in studies.items():
        parser = ScriptInventory()
        parser.feed((root / "examples" / f"{slug}.html").read_text(encoding="utf-8"))
        scripts = ", ".join(f"`{path}`" for path in parser.paths) or "Inline drawing code"
        title = study.get("title", slug)
        lines.append(f"| [{title}](../examples/{slug}.html) | {scripts} |")
    return "\n".join([*lines, END])


def inventory_is_current(root: Path = ROOT) -> bool:
    """Compare only the generated region, leaving explanatory prose editable."""
    source = (root / "docs/reproducibility.md").read_text(encoding="utf-8")
    start, end = source.index(START), source.index(END) + len(END)
    return source[start:end] == render_inventory(root)


def main() -> None:
    """Check by default; update the marked table only with --write."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="update the documented inventory")
    options = parser.parse_args()
    if options.write:
        path = ROOT / "docs/reproducibility.md"
        source = path.read_text(encoding="utf-8")
        start, end = source.index(START), source.index(END) + len(END)
        path.write_text(source[:start] + render_inventory() + source[end:], encoding="utf-8")
    if not inventory_is_current():
        raise SystemExit(
            "Example script inventory is stale: python scripts/example_dependencies.py --write"
        )
    print("Direct script inventory matches all example entry points.")


if __name__ == "__main__":
    main()
