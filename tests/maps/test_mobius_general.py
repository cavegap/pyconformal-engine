"""Check three-point interpolation, sphere behavior and browser agreement."""

import json
import shutil
import subprocess
from pathlib import Path

import numpy as np
import pytest

from pyconformal.mobius import Mobius, chordal_distance, disk_to_upper_half_plane

INF = complex(float("inf"), 0)


def test_cayley_and_finite_chart_derivative() -> None:
    f = Mobius.from_three_points((1, 1j, -1), (0, 1, INF))
    for z in [0, 0.2 + 0.3j, 0.6j, 1j, -1j, 1]:
        assert f(z) == pytest.approx(disk_to_upper_half_plane(z), abs=2e-14)
        assert f.derivative(z) == pytest.approx(-2j / (1 + z) ** 2, abs=2e-14)
    assert f(-1) == INF
    assert f.inverse()(INF) == pytest.approx(-1)
    assert f(INF) == pytest.approx(-1j)
    for z in [-1, INF]:
        with pytest.raises(ValueError, match="finite-chart"):
            f.derivative(z)


@pytest.mark.parametrize("source", [(0, 1, INF), (INF, 1j, -2), (1, INF, -1j), (-1, 1j, 1)])
def test_general_triples_inverse_and_cross_ratio(source: tuple[complex, complex, complex]) -> None:
    known = Mobius(1 + 0.3j, -0.4 + 0.2j, 0.2 - 0.3j, 1)
    target = tuple(known(z) for z in source)
    f = Mobius.from_three_points(source, target)
    for z in (*source, INF, -0.3 + 0.5j, 2 - 1j):
        assert chordal_distance(f(z), known(z)) < 2e-14
        assert chordal_distance(f.inverse()(f(z)), z) < 2e-14
    values = [-0.2 + 0.7j, 1.1 - 0.4j, -0.8 - 0.3j, 0.5 + 1.2j]

    def ratio(z: list[complex]) -> complex:
        return (z[0] - z[1]) * (z[2] - z[3]) / ((z[0] - z[3]) * (z[2] - z[1]))

    assert ratio([f(z) for z in values]) == pytest.approx(ratio(values), rel=1e-13)


def test_random_maps_and_composition(rng: np.random.Generator) -> None:
    for _ in range(40):
        values = rng.normal(size=8).reshape(4, 2)
        a, b, c, d = [complex(*row) for row in values]
        f, g = Mobius(a, b, c, d), Mobius(1, 0.2j, 0.3, 1)
        reconstructed = Mobius.from_three_points((0, 1, INF), (f(0), f(1), f(INF)))
        for z in [0, 0.4 + 0.8j, -0.6 + 0.3j]:
            assert chordal_distance(reconstructed(z), f(z)) < 3e-13
            assert chordal_distance(f.compose(g)(z), f(g(z))) < 3e-13
            h = 1e-6
            finite_difference = (f(z + h) - f(z - h)) / (2 * h)
            assert f.derivative(z) == pytest.approx(finite_difference, rel=2e-7, abs=1e-8)


def test_normalization_extreme_finite_points_and_conditioning() -> None:
    f = Mobius(1, 2, 0.5, 1j)
    scaled = Mobius(1e200, 2e200, 0.5e200, 1e200j)
    assert f(0.2j) == pytest.approx(scaled(0.2j))
    identity = Mobius(1, 0, 0, 1)
    huge = complex(1.7e308, 1.7e308)
    mapped = identity(huge)
    assert mapped.real / huge.real == pytest.approx(1, rel=2e-15)
    assert mapped.imag / huge.imag == pytest.approx(1, rel=2e-15)
    assert identity.derivative(huge) == pytest.approx(1)
    assert chordal_distance(INF, huge) < 1e-307
    assert chordal_distance(0, INF) == 1
    with pytest.raises(ValueError, match="singular"):
        Mobius(1, 1, 1, 1)
    with pytest.raises(ValueError, match="singular"):
        Mobius(0, 0, 0, 0)
    with pytest.raises(ValueError, match="exactly three"):
        Mobius.from_three_points((0, 1), (0, 1, INF))
    with pytest.raises(ValueError, match="distinct"):
        Mobius.from_three_points((0, 1, INF), (0, 0, 1))
    with pytest.raises(ValueError, match="distinct"):
        Mobius.from_three_points((0, 1e-14, 1), (0, 1, INF))
    with pytest.raises(ValueError, match="NaN"):
        f(complex(float("nan"), 0))
    with pytest.raises(ValueError, match="finite"):
        Mobius(INF, 0, 0, 1)


def test_browser_model_against_python() -> None:
    node = shutil.which("node")
    if not node:
        pytest.skip("Node.js is required for the browser model check")
    root = Path(__file__).resolve().parents[2]
    sources = [[[1, 0], [0, 1], [-1, 0]], [None, [1, 0], [0, 1]], [[0, 0], None, [1, 0]]]
    points = [[x, y] for x in [-2, -0.5, 0, 0.2, 1, 2] for y in [-1, 0, 0.3, 1]]
    script = """
const fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(fs.readFileSync('examples/assets/js/mobius-model.js','utf8'));
const data=JSON.parse(fs.readFileSync(0,'utf8'));
const targets=[[[0,0],[1,0],null],[[1,0],[0,1],[-1,0]],
 [[-1,-.5],[1,-.5],[0,1]],[null,[1,0],[0,1]],[[1,0],null,[0,1]]];
console.log(JSON.stringify(data.sources.flatMap(source=>targets.map(target=>{
 const f=MobiusModel.Mobius.fromThreePoints(source,target);
 return {source,target,points:[...data.points,null].map(z=>({
 z,w:f.apply(z),back:f.inverse().apply(f.apply(z)),
 derivative:z&&MobiusModel.distance(z,f.pole)>1e-8?f.derivative(z):null}))};
}))));
"""
    result = subprocess.run(
        [node, "-e", script],
        cwd=root,
        input=json.dumps({"sources": sources, "points": points}),
        text=True,
        capture_output=True,
        check=True,
        timeout=30,
    )
    for case in json.loads(result.stdout):
        target = tuple(INF if p is None else complex(*p) for p in case["target"])
        source = tuple(INF if p is None else complex(*p) for p in case["source"])
        f = Mobius.from_three_points(source, target)
        for item in case["points"]:
            z = INF if item["z"] is None else complex(*item["z"])
            w = INF if item["w"] is None else complex(*item["w"])
            back = INF if item["back"] is None else complex(*item["back"])
            assert chordal_distance(w, f(z)) < 2e-14
            assert chordal_distance(back, z) < 2e-14
            if item["derivative"] is not None:
                assert complex(*item["derivative"]) == pytest.approx(
                    f.derivative(z), rel=2e-12, abs=2e-12
                )
