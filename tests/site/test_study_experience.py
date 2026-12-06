"""Exercise publication order and independent sensor sweep checkpoints."""

import json
import shutil
import subprocess
from itertools import pairwise
from pathlib import Path

import pytest
from examples.sensor_sensitivity import sensor_sweep
from scipy.constants import epsilon_0
from scripts.site_experience import enhance_experiments, gallery_cards, related_experiments

ROOT = Path(__file__).resolve().parents[2]


def test_balanced_sections_move_adjacent_guide_without_changing_script(tmp_path: Path) -> None:
    root = tmp_path / "source"
    config = root / "web/landing"
    config.mkdir(parents=True)
    (config / "studies.json").write_text(
        json.dumps(
            {"demo": {"doc": "model", "question": "Predict", "check": "Check", "version": "demo/1"}}
        ),
        encoding="utf8",
    )
    output = tmp_path / "site"
    (output / "examples").mkdir(parents=True)
    page = output / "examples/demo.html"
    numerical = "<script>const f=z=>z*z; // unchanged\n</script>"
    page.write_text(
        '<html><head></head><body><main><section class="formula-panel"><div>Formula</div></section>'
        '<section class="example-guide"><h2>Guide</h2></section>'
        '<div class="interactive-workspace"><div class="visual-stage"><canvas></canvas></div></div>'
        "</main>" + numerical + "</body></html>",
        encoding="utf8",
    )
    enhance_experiments(output, root)
    rendered = page.read_text(encoding="utf8")
    assert rendered.index('class="interactive-workspace"') < rendered.index('class="example-guide"')
    assert rendered.index('class="interactive-workspace"') < rendered.index('class="formula-panel"')
    assert numerical in rendered
    assert rendered.count('class="lab-tools"') == 1


def test_sweep_units_and_model_invariances() -> None:
    rows = sensor_sweep(minimum=0.25, maximum=2)
    assert len(rows) == 81
    assert rows[0] == pytest.approx((0.25, 1.2109151283), rel=1e-9)
    assert all(a[1] > b[1] for a, b in pairwise(rows))
    scaled = sensor_sweep(width=2, minimum=0.5, maximum=4)
    assert [v for _, v in scaled] == pytest.approx([v for _, v in rows], rel=1e-12)
    doubled = sensor_sweep(minimum=0.25, maximum=2, length=40)
    assert [v for _, v in doubled] == pytest.approx([2 * v for _, v in rows], rel=1e-12)


@pytest.mark.parametrize(("minimum", "maximum"), [(0, 1), (2, 1), (1, float("nan"))])
def test_sweep_rejects_invalid_intervals(minimum: float, maximum: float) -> None:
    with pytest.raises(ValueError, match="finite positive"):
        sensor_sweep(minimum=minimum, maximum=maximum)


def test_browser_formula_against_scipy_over_entire_sweep() -> None:
    node = shutil.which("node")
    if not node:
        pytest.skip("Node.js is needed to compare the browser model with SciPy")
    script = """
const fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(fs.readFileSync('examples/assets/js/sensor-sensitivity-model.js','utf8'));
const M=SensorSensitivityModel;
const sets=[[1,.1,2,20,3,.25],[.01,.001,1000,1,1,.05],[1000,.001,2,1000,30,.25]];
console.log(JSON.stringify(sets.map(p=>({p,...M.study(...p)}))));
"""
    result = subprocess.run(
        [node, "-e", script], cwd=ROOT, text=True, capture_output=True, check=True
    )
    for case in json.loads(result.stdout):
        width, lo, hi, length, eps, gap = case["p"]
        reference = sensor_sweep(width, lo, hi, length, eps)
        # The browser fixes the same epsilon_0 as the original sensor demo.
        # SciPy constants may use a newer CODATA edition. Compare the geometry separately.
        constant_ratio = 8.8541878128e-12 / epsilon_0
        assert [v for _, v in case["rows"]] == pytest.approx(
            [v * constant_ratio for _, v in reference], rel=2e-10
        )
        from pyconformal.sc import coplanar_sensor_capacitance

        h = gap * 1e-5
        slope = (
            (
                coplanar_sensor_capacitance(width, gap + h, eps)
                - coplanar_sensor_capacitance(width, gap - h, eps)
            )
            * length
            * 1e9
            / (2 * h)
        )
        assert case["slope"] == pytest.approx(slope * constant_ratio, rel=2e-6)
        assert case["elasticity"] < 0


def test_gallery_questions_are_reused_as_inert_related_links(tmp_path: Path) -> None:
    (tmp_path / "examples").mkdir()
    (tmp_path / "examples/index.html").write_text(
        '<article class="discovery-card" data-topic="shapes"><a class="discovery-link" '
        'href="other.html"><h3>Why <i>z</i>²?</h3><p>Compare A &amp; B.</p></a></article>',
        encoding="utf8",
    )
    cards = gallery_cards(tmp_path)
    assert cards == {"other": ("Why z²?", "Compare A & B.")}
    rendered = related_experiments(["other"], cards, "current")
    assert 'href="other.html"' in rendered
    assert "Why z²?" in rendered
    assert "A &amp; B" in rendered
    assert "<i>" not in rendered


@pytest.mark.parametrize("slugs", [["current"], ["missing"], ["other", "other"]])
def test_related_routes_reject_self_missing_or_duplicate_cases(slugs: list[str]) -> None:
    with pytest.raises(ValueError, match="distinct, available"):
        related_experiments(slugs, {"other": ("Question", "Description")}, "current")


def test_entry_keeps_purpose_and_moves_only_explanatory_prose(tmp_path: Path) -> None:
    root = tmp_path / "source"
    config = root / "web/landing"
    config.mkdir(parents=True)
    (config / "studies.json").write_text(
        json.dumps(
            {
                "demo": {
                    "doc": "model",
                    "title": "Demo",
                    "question": "Predict",
                    "check": "Check",
                    "version": "demo/1",
                }
            }
        ),
        encoding="utf8",
    )
    output = tmp_path / "site"
    (output / "examples").mkdir(parents=True)
    page = output / "examples/demo.html"
    numerical = "<script>const readout=document.getElementById('explanation');</script>"
    page.write_text(
        '<html><body><main><header><nav><a href="old.html">Old return</a></nav>'
        '<h1>Demo</h1><aside class="case-purpose"><p>Purpose stays visible.</p></aside>'
        '<p id="explanation">Historical and technical explanation.</p></header>'
        '<section class="formula-panel"><p>Formula remains complete.</p></section>'
        '<div class="interactive-workspace"><div class="visual-stage"><canvas></canvas></div></div>'
        "</main>" + numerical + "</body></html>",
        encoding="utf8",
    )
    enhance_experiments(output, root)
    rendered = page.read_text(encoding="utf8")
    stage = rendered.index('class="interactive-workspace"')
    assert rendered.index("Purpose stays visible.") < stage
    assert rendered.index("Historical and technical explanation.") > stage
    assert rendered.count('id="explanation"') == 1
    assert rendered.index("Formula remains complete.") > stage
    assert 'href="old.html"' not in rendered
    assert 'href="../index.html">Home</a>' in rendered
    assert 'href="index.html">Gallery</a>' in rendered
    assert numerical in rendered
