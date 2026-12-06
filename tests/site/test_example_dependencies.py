"""Detect drift between the offline guide and the example entry points."""

import json
from pathlib import Path

from scripts.example_dependencies import ScriptInventory, inventory_is_current, render_inventory

ROOT = Path(__file__).resolve().parents[2]


def test_repository_inventory_matches_every_example() -> None:
    assert inventory_is_current(ROOT)


def test_inventory_tracks_changed_references_without_listing_remote_code(tmp_path: Path) -> None:
    (tmp_path / "web/landing").mkdir(parents=True)
    (tmp_path / "examples").mkdir()
    (tmp_path / "docs").mkdir()
    (tmp_path / "web/landing/studies.json").write_text(
        json.dumps({"demo": {"title": "Demo"}}), encoding="utf8"
    )
    page = tmp_path / "examples/demo.html"
    page.write_text(
        '<script src="assets/js/first.js?v=old"></script><script>local()</script>'
        '<script src="https://example.org/remote.js"></script>'
        '<script src="assets/js/second.js"></script>',
        encoding="utf8",
    )
    rendered = render_inventory(tmp_path)
    assert "`assets/js/first.js`, `assets/js/second.js`" in rendered
    assert "remote.js" not in rendered
    (tmp_path / "docs/reproducibility.md").write_text(rendered, encoding="utf8")
    assert inventory_is_current(tmp_path)
    page.write_text('<script src="assets/js/renamed.js"></script>', encoding="utf8")
    assert not inventory_is_current(tmp_path)


def test_script_inventory_keeps_local_load_order() -> None:
    parser = ScriptInventory()
    parser.feed(
        '<script src="math.js"></script><script src="view.js"></script>'
        '<script src="math.js#again"></script>'
    )
    assert parser.paths == ["math.js", "view.js"]
