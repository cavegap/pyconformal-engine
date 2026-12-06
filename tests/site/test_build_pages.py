import json
from pathlib import Path

import pytest
from scripts.build_pages import (
    LinkInventory,
    build,
    public_link,
    rewrite,
    validate_site,
    version_assets,
)


def test_markdown_navigation_keeps_query_and_fragment(tmp_path: Path) -> None:
    source = tmp_path / "examples/map.html"
    assert public_link("../docs/exercises.md?mode=read#e2", source, tmp_path) == (
        "../docs/exercises.html?mode=read#e2"
    )
    external = "https://example.org/reference?q=1#section"
    assert public_link(external, source, tmp_path) == external


def test_rewrite_preserves_numerical_script_and_entities(tmp_path: Path) -> None:
    content = '<a href="notes.md">A &amp; B</a><script>const f=x=>x<0?x*x:1;</script>'
    rendered = rewrite(content, tmp_path / "index.html", tmp_path)
    assert 'href="notes.html"' in rendered
    assert "A &amp; B" in rendered
    assert "const f=x=>x<0?x*x:1;" in rendered


def test_local_link_validator_rejects_a_missing_fragment(tmp_path: Path) -> None:
    (tmp_path / "index.html").write_text('<a href="notes.html#missing">Read</a>', encoding="utf-8")
    (tmp_path / "notes.html").write_text('<h1 id="present">Notes</h1>', encoding="utf-8")
    with pytest.raises(ValueError, match="Missing fragment"):
        validate_site(tmp_path)


def test_output_safety_preserves_unmanaged_directory(tmp_path: Path) -> None:
    site = tmp_path / "site"
    site.mkdir()
    sentinel = site / "my-file.txt"
    sentinel.write_text("user data", encoding="utf-8")
    with pytest.raises(ValueError, match="lacks the generated-build marker"):
        build(tmp_path)
    assert sentinel.read_text(encoding="utf-8") == "user data"


def test_allowlisted_build_excludes_secrets_and_rebuilds(tmp_path: Path) -> None:
    (tmp_path / "web").mkdir()
    (tmp_path / "web/site.css").write_text("body{}", encoding="utf-8")
    (tmp_path / "web/math.css").write_text("math{}", encoding="utf-8")
    (tmp_path / "web/index.html").write_text(
        '<a href="docs/guide.md#exercise">Guide</a>', encoding="utf-8"
    )
    (tmp_path / "examples").mkdir()
    (tmp_path / "examples/.env").write_text("not public", encoding="utf-8")
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs/guide.md").write_text("# Exercise\n\nA reader task.", encoding="utf-8")
    # The generated document template links to these curated destinations.
    for relative in (
        "examples/index.html",
        "docs/thesis-guide.md",
        "docs/explore.md",
        "docs/exercises.md",
        "docs/reproducibility.md",
        "docs/sources-and-scope.md",
    ):
        (tmp_path / relative).write_text("# Notes", encoding="utf-8")
    (tmp_path / "thesis").mkdir()
    manifest = [
        "web/index.html",
        "web/site.css",
        "web/math.css",
        "examples/index.html",
        "docs/guide.md",
        "docs/thesis-guide.md",
        "docs/explore.md",
        "docs/exercises.md",
        "docs/reproducibility.md",
        "docs/sources-and-scope.md",
    ]
    (tmp_path / "docs/notation.md").write_text("# Notation", encoding="utf-8")
    manifest.append("docs/notation.md")
    (tmp_path / "web/public-assets.json").write_text(json.dumps(manifest), encoding="utf-8")
    output = build(tmp_path)
    assert not (output / "examples/.env").exists()
    inventory = LinkInventory()
    inventory.feed((output / "docs/guide.html").read_text(encoding="utf-8"))
    assert "exercise" in inventory.anchors
    (output / "stale.txt").touch()
    assert build(tmp_path) == output
    assert not (output / "stale.txt").exists()


def test_landing_assets_publish_only_reviewed_types(tmp_path: Path) -> None:
    """Keep downloadable citations local and reject executable web assets."""
    test_allowlisted_build_excludes_secrets_and_rebuilds(tmp_path)
    landing = tmp_path / "web/landing"
    landing.mkdir()
    (landing / "reference.bib").write_text("@misc{map, title={Map}}", encoding="utf-8")
    manifest = tmp_path / "web/public-assets.json"
    sources = json.loads(manifest.read_text(encoding="utf-8"))
    sources.append("web/landing/reference.bib")
    manifest.write_text(json.dumps(sources), encoding="utf-8")
    output = build(tmp_path)
    assert (output / "assets/landing/reference.bib").is_file()
    assert public_link("../web/landing/reference.bib", tmp_path / "docs/note.md", tmp_path) == (
        "../assets/landing/reference.bib"
    )
    (landing / "program.exe").write_bytes(b"not a public resource")
    sources.append("web/landing/program.exe")
    manifest.write_text(json.dumps(sources), encoding="utf-8")
    with pytest.raises(ValueError, match="Unreviewed web asset"):
        build(tmp_path)


def test_asset_version_follows_content_and_preserves_navigation(tmp_path: Path) -> None:
    asset = tmp_path / "style.css"
    asset.write_text("body{color:green}", encoding="utf-8")
    page = tmp_path / "index.html"
    source = '<link href="style.css?mode=read#palette"><a href="notes.html">Notes</a>'
    first = version_assets(source, page, tmp_path)
    assert "mode=read&amp;v=" in first
    assert '#palette"' in first
    assert '<a href="notes.html">Notes</a>' in first
    assert version_assets(first, page, tmp_path) == first
    asset.write_text("body{color:blue}", encoding="utf-8")
    assert version_assets(source, page, tmp_path) != first
    script = tmp_path / "run.js"
    script.write_text("const value=1;", encoding="utf-8")
    assert "?v=" in version_assets('<script src="run.js"></script>', page, tmp_path)
    external = '<script src="https://example.org/run.js"></script>'
    assert version_assets(external, page, tmp_path) == external


def test_document_wraps_tables_with_attributes(tmp_path: Path) -> None:
    from scripts.build_pages import document

    rendered = document(
        '# Scope\n\n<table class="scope-table"><tbody><tr><td>Model</td></tr></tbody></table>',
        tmp_path / "scope.md",
        tmp_path,
    )
    assert '<div class="table-scroll"><table class="scope-table">' in rendered
    assert "</tbody></table></div>" in rendered
    assert rendered.count('class="table-scroll"') == 1


def test_github_math_in_layout_container_remains_native_mathml(tmp_path: Path) -> None:
    from scripts.build_pages import document

    source = (
        '# Mathematics\n\n<div class="sources-thermal" markdown="1">\n\n'
        "The map is $w=f(z)$.\n\n$$\nf(z)=z^2\n$$\n\n</div>\n"
    )
    rendered = document(source, tmp_path / "math.md", tmp_path)
    assert rendered.count("<math ") == 2
    assert 'class="sources-thermal"' in rendered
    assert "data-tex=" not in source
    assert "$w=f(z)$" not in rendered


def test_page_introduction_keeps_heading_anchor_and_following_content(tmp_path: Path) -> None:
    from scripts.build_pages import page_introduction

    body = '<h1 id="learn">Learn</h1><p>Predict, then explore.</p><section>Case</section>'
    rendered = page_introduction(body, tmp_path / "explore.md", tmp_path)
    assert 'class="page-intro"' in rendered
    assert '<h1 id="learn">What would you like to understand?</h1>' in rendered
    assert "Predict, then explore." in rendered
    assert rendered.index("</header>") < rendered.index("<section>Case</section>")


def test_questions_use_distinct_representative_previews() -> None:
    from scripts.build_pages import ROOT, page_introduction

    previews = []
    for source, theme in [
        ("explore", "learn"),
        ("reproducibility", "reproduce"),
        ("sources-and-scope", "sources"),
        ("notation", "notation"),
    ]:
        rendered = page_introduction(
            "<h1>Question</h1><p>Introduction</p>", ROOT / "docs" / f"{source}.md", ROOT
        )
        assert f"gallery-intro-art intro-{theme}" in rendered
        previews.append(rendered[rendered.index("<svg") : rendered.index("</svg>")])
    assert len(set(previews)) == 4
