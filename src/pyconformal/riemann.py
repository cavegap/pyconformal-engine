"""The classical degree-two map from a square complex torus to the sphere.

For K = ellipk(m=1/2), F(z) = 2/sn(2Kz | 1/2)**2 - 1 has periods
1 and i. Its branch points 0, 1/2, i/2, (1+i)/2 map to infinity, 1,
-1, 0. This is not a conformal bijection between a torus and a sphere.

Python uses real Jacobi functions and complex addition/imaginary-transform
identities (DLMF 22.6(iv), 22.8), independently of the browser theta series.
All evaluation uses binary64; period reduction cannot recover fractions
already lost in an input float. Use spherical coordinates near a pole.
"""

from __future__ import annotations

from math import cos, isfinite, pi, remainder, sin

from scipy.special import ellipj, ellipk

__all__ = [
    "square_torus_derivative",
    "square_torus_map",
    "square_torus_to_sphere",
    "torus_embedding",
]

_K = float(ellipk(0.5))
_INF = complex(float("inf"), 0)
_BRANCH_VALUES = {0j: _INF, complex(-0.5, 0): 1 + 0j, -0.5j: -1 + 0j, complex(-0.5, -0.5): 0j}


def _reduce(z: complex) -> complex:
    z = complex(z)
    if not (isfinite(z.real) and isfinite(z.imag)):
        raise ValueError("Finite complex coordinates are required.")
    # remainder preserves tiny negative arguments, unlike x % 1 followed
    # by subtraction. Represent either half-period by the negative endpoint.
    x, y = remainder(z.real, 1.0), remainder(z.imag, 1.0)
    return complex(-0.5 if x == 0.5 else x, -0.5 if y == 0.5 else y)


def _jacobi_parts(z: complex) -> tuple[complex, complex, complex, float]:
    """Return numerators of sn, cn, dn and their common real denominator."""
    s, c, d, _ = ellipj(2 * _K * z.real, 0.5)
    S, C, D, _ = ellipj(2 * _K * z.imag, 0.5)
    denominator = float(C * C + 0.5 * s * s * S * S)
    return (
        complex(s * D, c * d * S * C),
        complex(c * C, -s * d * S * D),
        complex(d * C * D, -0.5 * s * c * S),
        denominator,
    )


def _homogeneous(z: complex) -> tuple[complex, complex]:
    if z in _BRANCH_VALUES:
        value = _BRANCH_VALUES[z]
        return (1 + 0j, 0j) if value == _INF else (value, 1 + 0j)
    sn, _, _, denominator = _jacobi_parts(z)
    scale = max(abs(sn), denominator)
    if scale == 0:
        raise ValueError("Jacobi evaluation is outside floating-point range.")
    sn /= scale
    denominator /= scale
    B = sn * sn
    return 2 * denominator * denominator - B, B


def square_torus_map(z: complex) -> complex:
    """Return F(z), with complex(+inf, 0) at the lattice poles.

    Inputs are reduced modulo 1 and i. F is even and has degree two.
    Non-pole finite-chart overflow raises ValueError; the sphere API can
    still represent the point to binary64 resolution.
    """
    p = _reduce(z)
    if p in _BRANCH_VALUES:
        return _BRANCH_VALUES[p]
    a, b = _homogeneous(p)
    if b == 0:
        raise ValueError("Finite-chart overflow; use square_torus_to_sphere.")
    value = a / b
    if not (isfinite(value.real) and isfinite(value.imag)):
        raise ValueError("Finite-chart overflow; use square_torus_to_sphere.")
    return value


def square_torus_derivative(z: complex) -> complex:
    """Return -8K cn(2Kz) dn(2Kz) / sn(2Kz)**3.

    The finite-chart derivative is undefined at a pole (ValueError).
    It vanishes at the other three branch points. Relative accuracy is
    not guaranteed arbitrarily close to zeros or singularities.
    """
    p = _reduce(z)
    if p == 0:
        raise ValueError("The finite-chart derivative is undefined at a pole.")
    if p in _BRANCH_VALUES:
        return 0j
    sn, cn, dn, denominator = _jacobi_parts(p)
    cube = sn * sn * sn
    if cube == 0:
        raise ValueError("Finite-chart derivative is outside floating-point range.")
    value = -8 * _K * denominator * cn * dn / cube
    if not (isfinite(value.real) and isfinite(value.imag)):
        raise ValueError("Finite-chart derivative is outside floating-point range.")
    return value


def square_torus_to_sphere(z: complex) -> tuple[float, float, float]:
    """Return the unit-sphere image, including the north-pole value at z=0.

    Homogeneous coordinates avoid forming a large F(z) first. The inverse
    stereographic convention is (2 Re w, 2 Im w, |w|²-1)/(1+|w|²).
    Tiny displacements may round to the pole at binary64 resolution.
    """
    a, b = _homogeneous(_reduce(z))
    scale = max(abs(a), abs(b))
    a, b = a / scale, b / scale
    aa, bb = abs(a) ** 2, abs(b) ** 2
    cross = a * b.conjugate()
    norm = aa + bb
    return 2 * cross.real / norm, 2 * cross.imag / norm, (aa - bb) / norm


def torus_embedding(
    z: complex, major_radius: float = 1.0, tube_radius: float = 0.38
) -> tuple[float, float, float]:
    """Draw the topological identification as a regular ring torus in R³.

    This illustration does not carry the flat metric of the complex torus.
    Radii must be finite and satisfy major_radius > tube_radius > 0.
    """
    p = _reduce(z)
    if not (
        isfinite(major_radius)
        and isfinite(tube_radius)
        and isfinite(major_radius + tube_radius)
        and major_radius > tube_radius > 0
    ):
        raise ValueError("Use finite radii with major_radius > tube_radius > 0.")
    u, v = 2 * pi * p.real, 2 * pi * p.imag
    radius = major_radius + tube_radius * cos(v)
    return radius * cos(u), radius * sin(u), tube_radius * sin(v)
