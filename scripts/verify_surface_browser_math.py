"""Compare Python Jacobi/LSQR models with the shipped browser theta/PCG kernels."""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path
from typing import Any

import numpy as np

from pyconformal.riemann import square_torus_derivative, square_torus_map, square_torus_to_sphere
from pyconformal.surfaces import (
    catenoid,
    catenoid_properties,
    cylinder_chart,
    flatten_folded_patch,
    folded_patch,
    stereographic_chart,
)

ROOT = Path(__file__).resolve().parents[1]


def compare_models() -> dict[str, float]:
    """Return measured cross-language errors; raise on an unmatched model."""
    node = shutil.which("node")
    if node is None:
        raise RuntimeError("Node.js is required for cross-language checks.")
    cases: list[list[float]] = [
        [0, 0],
        [0.5, 0],
        [0, 0.5],
        [0.5, 0.5],
        [0.23, 0.31],
        [-0.31, 0.17],
        [1.23, -2.69],
        [1e-7, 2e-7],
    ]
    charts = [[0.3, 0.2, 0.7], [2, -0.5, 1.4], [5.9, 0.8, 1.6]]
    payload: dict[str, Any] = {
        "sources": [
            (ROOT / "examples/assets/js" / name).read_text(encoding="utf-8")
            for name in ["surface-models.js", "riemann-torus-math.js"]
        ],
        "torus": cases,
        "charts": charts,
        "amplitudes": [0, 0.5, 1, 1.5],
    }
    script = """const fs=require('node:fs'),vm=require('node:vm');
const p=JSON.parse(fs.readFileSync(0,'utf8')),c={};vm.createContext(c);
for(const source of p.sources)vm.runInContext(source,c);
const M=c.SurfaceModels;process.stdout.write(JSON.stringify({
torus:p.torus.map(z=>c.RiemannTorus.evaluate(z)),
charts:p.charts.map(([u,v,b])=>({catenoid:M.catenoid(u,v,b),film:M.film(b),
sphere:M.texture(u,v),cylinder:M.texture(u,v,'cylinder')})),
folds:p.amplitudes.map(a=>M.flatten(a))}));"""
    run = subprocess.run(
        [node, "-e", script],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        timeout=60,
        check=True,
    )
    actual = json.loads(run.stdout)
    errors = dict.fromkeys(
        [
            "torus_sphere",
            "torus_value",
            "torus_derivative",
            "charts",
            "fold_uv",
            "fold_K",
            "fold_energy",
        ],
        0.0,
    )
    for pair, row in zip(cases, actual["torus"], strict=True):
        z = complex(pair[0], pair[1])
        errors["torus_sphere"] = max(
            errors["torus_sphere"],
            float(np.max(np.abs(np.array(square_torus_to_sphere(z)) - row["sphere"]))),
        )
        value = square_torus_map(z)
        if row["value"] is None:
            assert value == complex(float("inf"), 0)
        else:
            errors["torus_value"] = max(
                errors["torus_value"], abs(value - complex(*row["value"])) / max(1, abs(value))
            )
            derivative = square_torus_derivative(z)
            errors["torus_derivative"] = max(
                errors["torus_derivative"],
                abs(derivative - complex(*row["derivative"])) / max(1, abs(derivative)),
            )
    for (u, v, b), row in zip(charts, actual["charts"], strict=True):
        for key, point in [
            ("catenoid", catenoid(u, v, b)),
            ("sphere", stereographic_chart(u, v)),
            ("cylinder", cylinder_chart(u, v)),
        ]:
            errors["charts"] = max(errors["charts"], float(np.max(np.abs(point - row[key]))))
        film = catenoid_properties(b)
        for key, value in [
            ("neck", film.neck),
            ("separation", film.separation),
            ("areaRatio", film.area_ratio),
        ]:
            assert abs(value - row["film"][key]) < 2e-14
        assert film.stable == row["film"]["stable"]
    for amplitude, row in zip(payload["amplitudes"], actual["folds"], strict=True):
        vertices, triangles = folded_patch(amplitude)
        result = flatten_folded_patch(amplitude)
        assert np.max(np.abs(vertices - row["points"])) < 1e-14
        assert np.array_equal(triangles, row["triangles"])
        assert result.flips == row["flips"]
        errors["fold_uv"] = max(errors["fold_uv"], float(np.max(np.abs(result.uv - row["uv"]))))
        errors["fold_K"] = max(
            errors["fold_K"],
            float(np.max(np.abs(result.dilatation - [d["K"] for d in row["distortion"]]))),
        )
        errors["fold_energy"] = max(errors["fold_energy"], abs(result.energy - row["error"]))
    limits = {
        "torus_sphere": 2e-12,
        "torus_value": 2e-12,
        "torus_derivative": 2e-11,
        "charts": 2e-14,
        "fold_uv": 2e-8,
        "fold_K": 2e-7,
        "fold_energy": 1e-10,
    }
    for key, value in errors.items():
        if not np.isfinite(value) or value > limits[key]:
            raise RuntimeError(f"{key}: {value:.3e} exceeds {limits[key]:.3e}")
    return errors


if __name__ == "__main__":
    print(json.dumps(compare_models(), indent=2))
