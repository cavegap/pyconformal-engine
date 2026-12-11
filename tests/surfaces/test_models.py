"""Metric identities, boundary geometry and independently known LSCM cases."""

import numpy as np
import pytest

from pyconformal.surfaces import (
    catenoid,
    catenoid_properties,
    cylinder_chart,
    flatten_folded_patch,
    folded_patch,
    least_squares_conformal_map,
    stereographic_chart,
    stereographic_scale,
)


@pytest.mark.parametrize("b", [0.25, 0.7, 1.2, 1.6])
def test_catenoid_boundary_metric_and_area(b: float) -> None:
    u, v, h = 0.4, b * 0.6, 1e-5
    du = (catenoid(u + h, v, b) - catenoid(u - h, v, b)) / (2 * h)
    dv = (catenoid(u, v + h, b) - catenoid(u, v - h, b)) / (2 * h)
    expected = (np.cosh(v) / np.cosh(b)) ** 2
    assert du @ du == pytest.approx(expected, rel=2e-9)
    assert dv @ dv == pytest.approx(expected, rel=2e-9)
    assert abs(du @ dv) < 1e-9
    props = catenoid_properties(b)
    for v in [-b, b]:
        boundary = catenoid(u, v, b)
        assert np.linalg.norm(boundary[:2]) == pytest.approx(1)
        assert abs(boundary[2]) == pytest.approx(props.separation / 2)
    # Integrate the analytic area element, independent of the closed form.
    from scipy.integrate import quad

    area_ratio = quad(lambda v: (np.cosh(v) / np.cosh(b)) ** 2, -b, b)[0]
    assert props.area_ratio == pytest.approx(area_ratio, rel=1e-12)


def test_catenoid_stability_and_large_parameters() -> None:
    assert catenoid_properties(0.7).stable
    assert not catenoid_properties(1.4).stable
    assert catenoid_properties(1000).area_ratio == pytest.approx(1)
    assert np.linalg.norm(catenoid(0, 1000, 1000)[:2]) == 1
    with pytest.raises(ValueError, match="bounded film"):
        catenoid(0, 2, 1)
    with pytest.raises(ValueError, match="positive"):
        catenoid_properties(0)


@pytest.mark.parametrize(("u", "v"), [(-1.1, -0.8), (0, 0), (0.3, 1.2)])
def test_sphere_and_cylinder_metrics(u: float, v: float) -> None:
    h = 1e-5
    assert np.linalg.norm(stereographic_chart(u, v)) == pytest.approx(1, abs=1e-15)
    for chart, scale in [(stereographic_chart, stereographic_scale(u, v)), (cylinder_chart, 1)]:
        du = (chart(u + h, v) - chart(u - h, v)) / (2 * h)
        dv = (chart(u, v + h) - chart(u, v - h)) / (2 * h)
        assert du @ du == pytest.approx(scale**2, rel=3e-9)
        assert dv @ dv == pytest.approx(scale**2, rel=3e-9)
        assert abs(du @ dv) < 1e-9
    assert cylinder_chart(u, v) == pytest.approx(cylinder_chart(u + 2 * np.pi, v))


def test_stereographic_large_coordinates_remain_finite() -> None:
    point = stereographic_chart(1e200, -1e200)
    assert np.isfinite(point).all()
    assert np.linalg.norm(point) == pytest.approx(1)
    assert stereographic_scale(0, 0) == 2


@pytest.mark.parametrize("amplitude", [0, 0.5, 1, 1.5])
def test_folded_mesh_and_solver(amplitude: float) -> None:
    vertices, faces = folded_patch(amplitude)
    result = flatten_folded_patch(amplitude)
    assert vertices.shape == (225, 3)
    assert faces.shape == (392, 3)
    assert result.uv.shape == (225, 2)
    assert result.flips == 0
    assert result.worst >= 1
    assert result.residual < 1e-10
    assert result.uv[0] == pytest.approx((0, 0), abs=1e-15)
    assert result.uv[14] == pytest.approx((1, 0), abs=1e-15)
    assert result.area_ratio == pytest.approx(np.abs(result.signed_area_ratio))
    if amplitude == 0:
        assert result.uv == pytest.approx((vertices[:, :2] + 1) / 2, abs=1e-10)
        assert result.worst < 1 + 1e-9
        assert result.area_ratio == pytest.approx(np.full(len(faces), 0.25), abs=1e-10)
        assert result.energy < 1e-20


def test_similarity_covariance_and_pin_values() -> None:
    p, t = folded_patch(0.6, n=4)
    a = least_squares_conformal_map(p, t, anchors=(0, 4))
    q = 3 * p[:, [2, 0, 1]] + [1, 2, -4]
    b = least_squares_conformal_map(q, t, anchors=(0, 4), anchor_uv=((2, -1), (2, 1)))
    expected = np.column_stack([2 - 2 * a.uv[:, 1], -1 + 2 * a.uv[:, 0]])
    assert b.uv == pytest.approx(expected, abs=2e-9)
    assert b.dilatation == pytest.approx(a.dilatation, abs=2e-9)
    assert b.area_ratio == pytest.approx(a.area_ratio * (2 / 3) ** 2, abs=1e-9)


def test_nonconvergence_is_reported() -> None:
    p, t = folded_patch()
    with pytest.raises(RuntimeError, match="residual"):
        least_squares_conformal_map(p, t, anchors=(0, 14), max_iterations=1)


@pytest.mark.parametrize("kind", ["collinear", "index", "fractional", "orientation", "closed"])
def test_bad_meshes_are_rejected(kind: str) -> None:
    p, t = folded_patch(n=2)
    if kind == "collinear":
        p[:, 2] = 0
        p[:, 1] = 0
    elif kind == "index":
        t[0, 0] = 999
    elif kind == "fractional":
        t = t.astype(float)
    elif kind == "orientation":
        t[0] = t[0, ::-1]
    else:
        p = np.array([[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]], dtype=float)
        t = np.array([[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]], dtype=np.int64)
    with pytest.raises(ValueError, match=r"Triangles|Triangle|integer|disk-like"):
        least_squares_conformal_map(p, t, anchors=(0, 1))


@pytest.mark.parametrize(
    ("anchors", "uv"),
    [
        ((0, 0), ((0, 0), (1, 0))),
        ((-1, 1), ((0, 0), (1, 0))),
        ((0, 1), ((0, 0), (0, 0))),
        ((0, 1), ((0, 0), (float("nan"), 0))),
    ],
)
def test_invalid_pins(
    anchors: tuple[int, int], uv: tuple[tuple[float, float], tuple[float, float]]
) -> None:
    p, t = folded_patch(n=2)
    with pytest.raises(ValueError, match="two distinct"):
        least_squares_conformal_map(p, t, anchors=anchors, anchor_uv=uv)


@pytest.mark.parametrize(("amplitude", "n"), [(-1, 14), (2, 14), (1, 0), (1, True)])
def test_invalid_patch_parameters(amplitude: float, n: int) -> None:
    with pytest.raises(ValueError, match=r"amplitude|positive integer"):
        folded_patch(amplitude, n)


def test_nonfinite_chart_parameters() -> None:
    with pytest.raises(ValueError, match="finite"):
        stereographic_chart(float("inf"), 0)
    with pytest.raises(ValueError, match="finite"):
        cylinder_chart(0, float("nan"))
