"""Analytic surface charts and an educational least-squares conformal map.

The catenoid and charts are classical constructions. LSCM minimizes the
area-weighted Cauchy-Riemann objective of Lévy et al. (2002). Python solves
the rectangular system with SciPy LSQR rather than the browser's normal-
equation PCG solver. Low solver residual does not establish bijectivity,
low geometric distortion, physical calibration or anatomical validity.
"""

from __future__ import annotations

from dataclasses import dataclass
from math import cos, exp, hypot, isfinite, sin, tanh

import numpy as np
from numpy.typing import ArrayLike, NDArray
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import lsqr

__all__ = [
    "CatenoidProperties",
    "FlatteningResult",
    "catenoid",
    "catenoid_properties",
    "cylinder_chart",
    "flatten_folded_patch",
    "folded_patch",
    "least_squares_conformal_map",
    "stereographic_chart",
    "stereographic_scale",
]


def _finite(*values: float) -> None:
    if not all(isfinite(value) for value in values):
        raise ValueError("Parameters must be finite.")


@dataclass(frozen=True)
class CatenoidProperties:
    """Normalized unit-ring geometry and the local stability diagnostic.

    area_ratio is area divided by the area of two separate unit disks.
    stable uses b*tanh(b) < 1; it is not an area-minimum or rupture test.
    """

    neck: float
    separation: float
    area_ratio: float
    stable: bool
    stability_margin: float


def catenoid_properties(b: float) -> CatenoidProperties:
    """Return geometry for b > 0, with ring radius normalized to one."""
    _finite(b)
    if b <= 0:
        raise ValueError("The catenoid parameter b must be positive.")
    a = 2 * exp(-b) / (1 + exp(-2 * b))
    margin = 1 - b * tanh(b)
    return CatenoidProperties(a, 2 * (a * b), b * a * a + tanh(b), margin > 0, margin)


def catenoid(u: float, v: float, b: float = 0.7) -> NDArray[np.float64]:
    """Evaluate a(cosh(v) cos(u), cosh(v) sin(u), v), a=sech(b).

    u is periodic in radians; the bounded film has -b <= v <= b and b>0.
    Cosh ratios are evaluated without overflowing for large finite b.
    This is an equilibrium chart, not a time-dependent soap-film model.
    """
    _finite(u, v, b)
    properties = catenoid_properties(b)
    if abs(v) > b:
        raise ValueError("The bounded film requires -b <= v <= b.")
    radial = exp(abs(v) - b) * (1 + exp(-2 * abs(v))) / (1 + exp(-2 * b))
    return np.array([radial * cos(u), radial * sin(u), properties.neck * v])


def stereographic_scale(u: float, v: float) -> float:
    """Return local length scale 2/(1+u²+v²); area scale is its square."""
    _finite(u, v)
    reciprocal = 1 / hypot(1, u, v)
    return 2 * reciprocal * reciprocal


def stereographic_chart(u: float, v: float) -> NDArray[np.float64]:
    """Map finite planar coordinates to the unit sphere, omitting the north pole.

    The formula is (2u,2v,u²+v²-1)/(1+u²+v²). Scaling avoids intermediate
    overflow. At extreme inputs, the image can round to the north pole.
    A finite plotting square covers only part of the sphere.
    """
    _finite(u, v)
    h = hypot(1, u, v)
    t = 1 / h
    return np.array([2 * (u / h) * t, 2 * (v / h) * t, 1 - 2 * t * t])


def cylinder_chart(u: float, v: float) -> NDArray[np.float64]:
    """Return (cos(u),sin(u),v); u is radians, with seam period 2π."""
    _finite(u, v)
    return np.array([cos(u), sin(u), v])


def folded_patch(
    amplitude: float = 1, n: int = 14
) -> tuple[NDArray[np.float64], NDArray[np.int64]]:
    """Sample the browser's synthetic graph on an (n+1)² grid.

    Return vertices (N,3) and consistently oriented triangles (2n²,3).
    Amplitude is finite and between 0 and 1.5, the supported browser range.
    This is not anatomical data. n must be a positive integer.
    """
    _finite(amplitude)
    if not 0 <= amplitude <= 1.5:
        raise ValueError("Use amplitude between 0 and 1.5.")
    if isinstance(n, bool) or not isinstance(n, int) or n < 1:
        raise ValueError("n must be a positive integer.")
    axis = np.linspace(-1, 1, n + 1)
    x, y = np.meshgrid(axis, axis)
    z = amplitude * (0.23 * np.sin(4 * x) * np.cos(5 * y) + 0.08 * np.sin(8 * y))
    vertices = np.column_stack([x.ravel(), y.ravel(), z.ravel()])
    faces = []
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.extend([(a, a + 1, a + n + 2), (a, a + n + 2, a + n + 1)])
    return vertices, np.array(faces, dtype=np.int64)


@dataclass(frozen=True)
class FlatteningResult:
    """Planar coordinates, per-triangle distortion and LSQR diagnostics.

    Arrays follow input triangle order. residual is the relative normal-
    equation stationarity residual, not the CR energy. area_ratio is the
    absolute Jacobian determinant, and signed_area_ratio preserves its sign.
    Convergence does not guarantee a globally injective map.
    """

    uv: NDArray[np.float64]
    dilatation: NDArray[np.float64]
    area_ratio: NDArray[np.float64]
    signed_area_ratio: NDArray[np.float64]
    flips: int
    worst: float
    energy: float
    iterations: int
    residual: float


def _mesh(
    vertices: ArrayLike, triangles: ArrayLike
) -> tuple[NDArray[np.float64], NDArray[np.int64]]:
    raw_vertices = np.asarray(vertices)
    if np.iscomplexobj(raw_vertices):
        raise ValueError("Use real three-dimensional vertices.")
    p = np.asarray(raw_vertices, dtype=np.float64)
    raw = np.asarray(triangles)
    if p.ndim != 2 or p.shape[1] != 3 or len(p) < 3 or not np.isfinite(p).all():
        raise ValueError("Use finite vertices with shape (N,3), N >= 3.")
    if raw.ndim != 2 or raw.shape[1] != 3 or len(raw) == 0 or raw.dtype.kind not in "iu":
        raise ValueError("Use integer triangles with shape (T,3), T >= 1.")
    if (raw < 0).any() or (raw >= len(p)).any():
        raise ValueError("Triangle indices must refer to existing vertices.")
    t = np.asarray(raw, dtype=np.int64)
    edges: dict[tuple[int, int], list[int]] = {}
    for face in t:
        for a, b in zip(face, np.roll(face, -1), strict=True):
            key = min(int(a), int(b)), max(int(a), int(b))
            edges.setdefault(key, []).append(1 if a < b else -1)
    if any(
        len(directions) > 2 or (len(directions) == 2 and sum(directions) != 0)
        for directions in edges.values()
    ):
        raise ValueError("Triangles must form a consistently oriented manifold patch.")
    boundary = [edge for edge, directions in edges.items() if len(directions) == 1]
    degrees = np.bincount(np.array(boundary, dtype=np.int64).ravel(), minlength=len(p))
    if not boundary or (degrees[degrees > 0] != 2).any() or len(p) - len(edges) + len(t) != 1:
        raise ValueError("Use a disk-like patch with a simple boundary.")
    ij = np.array(list(edges), dtype=np.int64)
    graph = coo_matrix((np.ones(len(ij)), (ij[:, 0], ij[:, 1])), shape=(len(p), len(p)))
    if connected_components(graph, directed=False, return_labels=False) != 1:
        raise ValueError("The mesh must be connected and have no unused vertices.")
    return p, t


def least_squares_conformal_map(
    vertices: ArrayLike,
    triangles: ArrayLike,
    *,
    anchors: tuple[int, int],
    anchor_uv: ArrayLike = ((0.0, 0.0), (1.0, 0.0)),
    tolerance: float = 1e-10,
    max_iterations: int | None = None,
) -> FlatteningResult:
    """Flatten a small oriented disk-like triangle patch with two fixed vertices.

    Minimize sum A_T[(U_x-V_y)²+(U_y+V_x)²] in local orthonormal frames.
    LSQR acts on the rectangular weighted CR system, not on A.T @ A.
    Anchors must be two distinct vertex indices with distinct finite UVs.
    Singular, disconnected, closed or inconsistently oriented input is rejected.
    RuntimeError reports lack of stationarity within the requested tolerance.
    No global nonoverlap, arbitrary-atlas or mesh-independent accuracy is promised.
    """
    p, t = _mesh(vertices, triangles)
    _finite(tolerance)
    if not 0 < tolerance < 1:
        raise ValueError("Use a tolerance strictly between zero and one.")
    if (
        len(anchors) != 2
        or anchors[0] == anchors[1]
        or any(
            isinstance(i, bool) or not isinstance(i, (int, np.integer)) or not 0 <= i < len(p)
            for i in anchors
        )
    ):
        raise ValueError("Use two distinct valid anchor indices.")
    values = np.asarray(anchor_uv, dtype=float)
    if (
        values.shape != (2, 2)
        or not np.isfinite(values).all()
        or np.array_equal(values[0], values[1])
    ):
        raise ValueError("Use two distinct finite anchor UV coordinates.")
    if max_iterations is not None and (
        isinstance(max_iterations, bool)
        or not isinstance(max_iterations, int)
        or max_iterations < 1
    ):
        raise ValueError("max_iterations must be a positive integer.")
    ab, ac = p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]
    length = np.linalg.norm(ab, axis=1)
    double_area = np.linalg.norm(np.cross(ab, ac), axis=1)
    scale = np.linalg.norm(ab, axis=1) * np.linalg.norm(ac, axis=1)
    if (
        not np.isfinite(scale).all()
        or (scale == 0).any()
        or (double_area <= 32 * np.finfo(float).eps * scale).any()
    ):
        raise ValueError("Triangles must be nondegenerate and within floating-point range.")
    local_x = np.sum(ab * ac, axis=1) / length
    local_y = double_area / length
    area = double_area / 2
    gx = np.column_stack([-1 / length, 1 / length, np.zeros(len(t))])
    gy = np.column_stack(
        [(local_x / length - 1) / local_y, -local_x / (length * local_y), 1 / local_y]
    )
    rows: list[int] = []
    columns: list[int] = []
    data: list[float] = []
    for k, face in enumerate(t):
        weight = float(np.sqrt(area[k]))
        for j, vertex in enumerate(face):
            rows.extend([2 * k, 2 * k, 2 * k + 1, 2 * k + 1])
            columns.extend([2 * vertex, 2 * vertex + 1, 2 * vertex, 2 * vertex + 1])
            data.extend(weight * np.array([gx[k, j], -gy[k, j], gy[k, j], gx[k, j]]))
    matrix = coo_matrix((data, (rows, columns)), shape=(2 * len(t), 2 * len(p))).tocsr()
    pinned = np.array([2 * anchors[0], 2 * anchors[0] + 1, 2 * anchors[1], 2 * anchors[1] + 1])
    free = np.setdiff1d(np.arange(2 * len(p)), pinned)
    reduced = matrix[:, free]
    rhs = np.asarray(-matrix[:, pinned] @ values.ravel())
    solved = lsqr(
        reduced,
        rhs,
        atol=tolerance * 0.0001,
        btol=tolerance * 0.0001,
        iter_lim=max_iterations or max(200, 10 * len(free)),
        conlim=1e12,
    )
    full = np.empty(2 * len(p))
    full[pinned] = values.ravel()
    full[free] = solved[0]
    uv = full.reshape(-1, 2)
    stationarity = reduced.T @ (reduced @ solved[0] - rhs)
    residual = float(
        np.linalg.norm(stationarity) / max(float(np.linalg.norm(reduced.T @ rhs)), 1e-30)
    )
    if not np.isfinite(full).all() or not isfinite(residual) or residual > tolerance:
        raise RuntimeError(f"LSCM stationarity residual {residual:.3e} exceeds {tolerance:.3e}.")
    e, f = uv[t[:, 1]] - uv[t[:, 0]], uv[t[:, 2]] - uv[t[:, 0]]
    jacobian = np.stack(
        [e / length[:, None], (f - e * (local_x / length)[:, None]) / local_y[:, None]], axis=2
    )
    singular = np.linalg.svd(jacobian, compute_uv=False)
    dilatation = np.divide(
        singular[:, 0], singular[:, 1], out=np.full(len(t), np.inf), where=singular[:, 1] > 0
    )
    signed = np.linalg.det(jacobian)
    cr = (jacobian[:, 0, 0] - jacobian[:, 1, 1]) ** 2 + (jacobian[:, 1, 0] + jacobian[:, 0, 1]) ** 2
    return FlatteningResult(
        uv,
        dilatation,
        np.abs(signed),
        signed,
        int(np.sum(signed <= 0)),
        float(np.max(dilatation)),
        float(area @ cr),
        int(solved[2]),
        residual,
    )


def flatten_folded_patch(amplitude: float = 1, n: int = 14) -> FlatteningResult:
    """Flatten the synthetic folded patch with the browser's two boundary pins."""
    vertices, triangles = folded_patch(amplitude, n)
    return least_squares_conformal_map(vertices, triangles, anchors=(0, n))
