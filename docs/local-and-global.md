# Local behavior, global behavior and physical fields

## Read a transformation at one point

At a regular point, write the complex derivative as a + ib. Its real differential is a rotation followed by uniform scaling.

$$
Df=\begin{pmatrix}a&-b\\b&a\end{pmatrix},\qquad |f'|=\sqrt{a^2+b^2},\qquad \det Df=|f'|^2.
$$

Length scales by the modulus of the derivative and area by its square. These are local planar factors; a spherical map must also account for the sphere metric.

## A local angle does not determine a global inverse

The square identifies z and −z. The exponential identifies inputs differing by 2πi. A logarithm requires a branch. At a critical point, the first nonzero term determines local multiplicity.

$$
f(z)-f(z_0)=a_m(z-z_0)^m+O((z-z_0)^{m+1}),\qquad a_m\ne0.
$$

For the square torus, opposite sides identify points modulo periods 1 and i. The even elliptic map identifies a generic pair P and −P; at half-periods the pair merges. Its degree is two, not a global conformal equivalence with the sphere.

## Why a change of geometry helps solve a field problem

For a holomorphic map and a twice differentiable scalar potential, the chain rule gives the Laplacian identity below. Harmonicity is preserved. Invertibility is local at regular points; boundary conditions must be transferred with their stated meaning.

$$
\Delta_z(u\circ f)=|f'(z)|^2(\Delta_w u)\circ f,\qquad
\nabla_z(u\circ f)=Df^{\mathsf T}(\nabla_w u)\circ f.
$$

The potential value is composed with the map; its gradient transforms by the transpose Jacobian. Electric field and heat flux therefore need the coordinate scale and material coefficients. Equal temperatures do not imply equal physical heat flux.

## Three different sources of error

Numerical error measures evaluation or discretization accuracy. Model error concerns omitted physics. Visual sampling concerns the displayed curve or raster. A numerical tolerance is not a measurement uncertainty.

[Notation, domains and normalization](notation.md) · [Reproduce](reproducibility.md) · [NIST DLMF: Jacobi elliptic functions](https://dlmf.nist.gov/22.2)

## Python calculations and exports

The Python torus module evaluates the degree-two square-torus map, its derivative and its homogeneous image on the Riemann sphere. It uses real Jacobi functions and addition identities; the browser uses a theta series. Tests also compare 30 archived 70-digit reference cases, including branch points and near-pole inputs. The displayed ring torus is a topological illustration, not an isometric embedding of the flat complex torus.

```python
from pyconformal.riemann import square_torus_map, square_torus_to_sphere

z = 0.23 + 0.31j
print(square_torus_map(z), square_torus_to_sphere(z))
```

```bash
python examples/riemann_torus.py --output-dir output/torus
```
