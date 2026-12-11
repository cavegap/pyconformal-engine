"""Square-torus checks against archived 70-digit Jacobi references."""

import json
from pathlib import Path

import numpy as np
import pytest

from pyconformal.riemann import (
    square_torus_derivative,
    square_torus_map,
    square_torus_to_sphere,
    torus_embedding,
)

ROOT = Path(__file__).resolve().parents[2]


def test_archived_multiprecision_reference() -> None:
    data = json.loads((ROOT / "research/riemann_torus/validation/references.json").read_text())
    assert data["precision_digits"] >= 70
    for row in data["rows"]:
        z = complex(*row["z"])
        assert square_torus_to_sphere(z) == pytest.approx(row["sphere"], abs=6e-14)
        assert np.linalg.norm(square_torus_to_sphere(z)) == pytest.approx(1, abs=4e-15)
        if row["value"] is None:
            assert square_torus_map(z) == complex(float("inf"), 0)
        else:
            expected = complex(*row["value"])
            assert abs(square_torus_map(z) - expected) / max(1, abs(expected)) < 5e-13


@pytest.mark.parametrize("z", [0.23 + 0.31j, -0.13 + 0.42j, 1e-7 + 2e-7j, 0.1j])
def test_periods_and_degree_two_pair(z: complex) -> None:
    reference = np.array(square_torus_to_sphere(z))
    for q in [z + 1, z + 1j, z - 3 + 2j, -z]:
        assert np.linalg.norm(reference - square_torus_to_sphere(q)) < 2e-13


@pytest.mark.parametrize(("z", "value"), [(0.5, 1), (0.5j, -1), (0.5 + 0.5j, 0)])
def test_branch_values_and_derivatives(z: complex, value: complex) -> None:
    assert square_torus_map(z) == value
    assert square_torus_derivative(z) == 0


def test_pole_and_spherical_limit() -> None:
    assert square_torus_to_sphere(0) == (0, 0, 1)
    with pytest.raises(ValueError, match="pole"):
        square_torus_derivative(2 + 3j)
    # The complex value overflows here; homogeneous sphere coordinates remain usable.
    with pytest.raises(ValueError, match="overflow"):
        square_torus_map(1e-180 + 2e-180j)
    assert square_torus_to_sphere(1e-180 + 2e-180j) == (0, 0, 1)


@pytest.mark.parametrize("z", [0.23 + 0.31j, 0.1 + 0.2j, -0.2 - 0.1j])
def test_complex_derivative_in_both_directions(z: complex) -> None:
    h = 1e-6
    derivative = square_torus_derivative(z)
    for step in [h, 1j * h]:
        numerical = (square_torus_map(z + step) - square_torus_map(z - step)) / (2 * step)
        assert abs(numerical - derivative) / max(1, abs(derivative)) < 1e-8


@pytest.mark.parametrize("z", [complex(float("nan"), 0), complex(0, float("inf"))])
def test_nonfinite_coordinates_are_rejected(z: complex) -> None:
    for function in [
        square_torus_map,
        square_torus_derivative,
        square_torus_to_sphere,
        torus_embedding,
    ]:
        with pytest.raises(ValueError, match="Finite"):
            function(z)


def test_torus_embedding_is_periodic_and_rejects_singular_radii() -> None:
    assert torus_embedding(0) == pytest.approx((1.38, 0, 0))
    assert torus_embedding(0.2 + 0.3j) == pytest.approx(torus_embedding(1.2 + 2.3j))
    for radii in [(1, 1), (0, 0.2), (1, -0.2), (float("inf"), 1)]:
        with pytest.raises(ValueError, match="radii"):
            torus_embedding(0, *radii)
