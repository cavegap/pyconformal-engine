"""Numerical Möbius transformations on the extended complex plane."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from math import hypot, isfinite, isinf, isnan

INFINITY = complex(float("inf"), 0)
Point = tuple[complex, complex]


def _point(z: complex) -> Point:
    """Use bounded homogeneous coordinates, including the point at infinity."""
    z = complex(z)
    if isnan(z.real) or isnan(z.imag):
        raise ValueError("Points must not contain NaN.")
    if isinf(z.real) or isinf(z.imag):
        return 1 + 0j, 0j
    scale = max(1.0, abs(z.real), abs(z.imag))
    return z / scale, complex(1 / scale, 0)


def _cross(p: Point, q: Point) -> complex:
    return p[0] * q[1] - p[1] * q[0]


def chordal_distance(z: complex, w: complex) -> float:
    """Return chordal distance on the Riemann sphere, bounded by one.

    The convention is |z-w|/(sqrt(1+|z|²) sqrt(1+|w|²)); infinity
    is handled through homogeneous coordinates rather than subtraction.
    This numerical residual is not a physical or geographical distance.
    """
    p, q = _point(z), _point(w)
    return abs(_cross(p, q)) / (hypot(abs(p[0]), abs(p[1])) * hypot(abs(q[0]), abs(q[1])))


@dataclass(frozen=True)
class Mobius:
    """Evaluate (az+b)/(cz+d), with inverse, composition and finite derivative.

    Coefficients are normalized by a common nonzero scale. The numerical
    implementation rejects normalized determinants of magnitude <= 8e-15.
    This includes singular matrices and matrices too poorly conditioned for
    the documented double-precision workflow. It is not a symbolic solver.

    Use ``complex(float("inf"), 0)`` for the point at infinity. Any infinite
    complex input is interpreted as this same projective point; NaN is rejected.

    References
    ----------
    Vega Penagos & Olivero Zapata (2015), section 3.2, Theorem 11 and Corollary 2.
    NIST DLMF, section 1.9(iv), bilinear transformations.
    """

    a: complex
    b: complex
    c: complex
    d: complex

    def __post_init__(self) -> None:
        values = [complex(v) for v in (self.a, self.b, self.c, self.d)]
        if any(not (isfinite(v.real) and isfinite(v.imag)) for v in values):
            raise ValueError("Coefficients must be finite.")
        scale = max(max(abs(v.real), abs(v.imag)) for v in values)
        if scale == 0:
            raise ValueError("Coefficients define a singular map.")
        values = [v / scale for v in values]
        scale = max(abs(v) for v in values)
        a, b, c, d = (v / scale for v in values)
        if abs(a * d - b * c) <= 8e-15:
            raise ValueError("Coefficients define a singular or numerically ill-conditioned map.")
        for name, value in zip(("a", "b", "c", "d"), (a, b, c, d), strict=True):
            object.__setattr__(self, name, value)

    @property
    def pole(self) -> complex:
        """Return the unique preimage of infinity; affine maps have pole infinity."""
        return -self.d / self.c if self.c else INFINITY

    def __call__(self, z: complex) -> complex:
        """Apply the map in homogeneous coordinates, preserving exact poles."""
        z = complex(z)
        u, v = _point(z)
        if self.c and z == self.pole:
            return INFINITY
        numerator, denominator = self.a * u + self.b * v, self.c * u + self.d * v
        return numerator / denominator if denominator else INFINITY

    def inverse(self) -> Mobius:
        """Return the inverse Möbius transformation."""
        return Mobius(self.d, -self.b, -self.c, self.a)

    def compose(self, other: Mobius) -> Mobius:
        """Return self after other: result(z) = self(other(z))."""
        return Mobius(
            self.a * other.a + self.b * other.c,
            self.a * other.b + self.b * other.d,
            self.c * other.a + self.d * other.c,
            self.c * other.b + self.d * other.d,
        )

    def derivative(self, z: complex) -> complex:
        """Return the derivative in the finite z and w charts.

        This chart expression is undefined at the pole and at infinity.
        The Möbius transformation itself remains conformal on the sphere.
        """
        z = complex(z)
        u, v = _point(z)
        denominator = self.c * u + self.d * v
        if v == 0 or denominator == 0 or (self.c and z == self.pole):
            raise ValueError("The finite-chart derivative is undefined at the pole or infinity.")
        ratio = v / denominator
        return (self.a * self.d - self.b * self.c) * ratio * ratio

    @classmethod
    def from_three_points(
        cls,
        source: Sequence[complex],
        target: Sequence[complex],
    ) -> Mobius:
        """Match ordered triples, allowing infinity in either triple.

        Points in each triple must have pairwise chordal separation > 1e-12.
        Close or repeated points are rejected instead of reporting a misleading
        correspondence. The target triple does not specify boundary conditions.
        """

        def canonical(points: Sequence[complex]) -> Mobius:
            if len(points) != 3:
                raise ValueError("Each ordered triple must contain exactly three points.")
            if any(
                chordal_distance(points[i], points[j]) <= 1e-12 for i, j in ((0, 1), (0, 2), (1, 2))
            ):
                raise ValueError("Triple points must be distinct and numerically separated.")
            p, q, r = (_point(z) for z in points)
            numerator, denominator = _cross(q, r), _cross(q, p)
            return cls(numerator * p[1], -numerator * p[0], denominator * r[1], -denominator * r[0])

        return canonical(target).inverse().compose(canonical(source))
