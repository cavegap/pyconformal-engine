# Three-point Möbius laboratory

## What this application does

Match three distinct source points to an ordered target triple. The web offers three target presets; the Python API accepts any numerically separated source and target triples, including infinity. This supports coordinate normalization and circle-to-line geometry before specifying a field problem.

The default example sends 1 to 0, i to 1 and −1 to infinity. It reproduces the existing disk-to-half-plane Cayley map, independently of the displayed coefficient normalization.

## Three correspondences determine the map

A fractional linear map is unchanged by a common nonzero scaling of its four coefficients. Its inverse is unique on the Riemann sphere. A circle through the pole becomes a line, interpreted as a circle containing infinity.

$$
f(z)=\frac{az+b}{cz+d},\quad ad-bc\ne0,\qquad f^{-1}(w)=\frac{dw-b}{-cw+a}.
$$

The derivative below is expressed in finite coordinates. Its modulus gives the local length factor; the square of that modulus gives the local area factor. At the pole, use a reciprocal output coordinate to study local regularity. An undefined finite-coordinate derivative is not a critical point of this sphere map.

$$
f'(z)=\frac{ad-bc}{(cz+d)^2},\qquad |f'(z)|,\quad |f'(z)|^2.
$$

## Construction with homogeneous coordinates

The implementation represents a finite z by a bounded pair equivalent to (z, 1), and infinity by (1, 0). For source points p, q, r, a cross-product formula first maps them to 0, 1, infinity. Composing with the inverse normalization of the target constructs the requested map. This avoids subtracting infinity or forming unbounded intermediate differences.

The numerical implementation rejects pairwise chordal separations at most 10⁻¹² and normalized determinants of magnitude at most 8 × 10⁻¹⁵. These are documented conditioning limits of this floating-point implementation, not restrictions of the exact mathematical theorem.

## Read the numerical evidence

The live residual uses chordal distance, including infinity, for the three anchors and for inverse recovery. Zero means agreement at the precision displayed; it does not establish a physical measurement accuracy. Near a pole, planar coordinates can be large even when a spherical residual is small.

$$
\chi(z,w)=\frac{|z-w|}{\sqrt{1+|z|^2}\sqrt{1+|w|^2}},\qquad
\chi(z,\infty)=\frac{1}{\sqrt{1+|z|^2}}.
$$

Regression checks compare the Cayley formula and its derivative, arbitrary triples with infinity, inverse recovery, composition and cross-ratio preservation. A separate Node/Python check compares browser and library evaluations over all three target presets. The plots are sampled and clipped; line segments are broken near infinity rather than joined across the pole.

```bash
python -m pytest tests/maps/test_mobius_general.py
```

## Reproduce the current configuration

Each web configuration generates Python using the implemented Mobius.from_three_points API. Use the case link for an interactive record. The inverse residual and coordinate windows are dimensionless. The object does not solve a boundary-value problem or infer material properties.

```python
from pyconformal.mobius import Mobius, chordal_distance

infinity = complex(float("inf"), 0)
f = Mobius.from_three_points((1, 1j, -1), (0, 1, infinity))
z = 0.2 + 0.3j
print(f(z), f.derivative(z))
print(chordal_distance(f.inverse()(f(z)), z))
```

[Möbius laboratory](../examples/mobius-lab.html) · [Disk to half-plane](../examples/disk-to-halfplane.html) · [NIST DLMF: bilinear transformations](https://dlmf.nist.gov/1.9#iv)
