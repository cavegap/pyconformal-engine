# Mathematical notation and conventions

This guide covers the eighteen interactive cases and exercises E1–E10. Start with the section for your case, then follow its example and exercise links. The formulas below state the coordinates, domains and units they use.

## Reading symbols in context

<nav class="notation-index" aria-label="On this page">
<a href="#powers-exponential-and-logarithm">Powers, exponential and logarithm</a>
<a href="#mobius-maps-and-infinity">Möbius maps and infinity</a>
<a href="#sensor-sensitivity-and-units">Sensor sensitivity and units</a>
<a href="#potentials-gradients-and-physical-units">Potentials, gradients and physical units</a>
<a href="#square-torus-and-elliptic-function">The square torus and elliptic function</a>
<a href="#examples-and-exercises">Find your example or exercise</a>
</nav>

| Symbol | Meaning in this project |
| --- | --- |
| $P'$ | Image point $f(P)$ |
| $f'$, $C_j'$ | Derivative of a map or parametrized curve |
| $k'$ | Complementary elliptic modulus |
| $K'$ | Complete elliptic integral at the complementary modulus |
| $C'$ | Capacitance per length in circuits, in F/m |
| $T_j^\ast$ | Mapped tangent vector; the star is not conjugation |
| $f^{-1}$ | Inverse map on a stated domain; $1/f$ is the reciprocal |

Some letters are reused. $T_j$ is a tangent and T is temperature; the torus is a quotient surface. $\lambda$ can mean a dilation factor or longitude. The triangle may use k for dilation, while the elliptic examples use k for a modulus. Thermal conductivity is written $k_{\rm th}$ below.

Function arguments are enclosed in parentheses throughout this guide. A factor outside the parentheses multiplies the value; a factor inside changes the argument.

$$
c\,\sin(x)\qquad\sin(c\,x)
$$

## Complex coordinates and conformality

For Cayley, the open unit disk is $\mathbb D=\{z:|z|<1\}$; its boundary is the unit circle. Coordinates are dimensionless unless a physical scale is stated.

We write $z=x+iy$ in a source plane and $w=u+iv=f(z)$ in its image.
The open upper half-plane is

$$
\mathbb H=\{z\in\mathbb C:\operatorname{Im}(z)>0\}.
$$

For a holomorphic map at an ordinary point, the derivative rotates and
scales every tangent by the same complex factor:

$$
T_j^\ast=f'(z_0)T_j,\qquad f'(z_0)\ne0.
$$

The local length and area factors in the two planar coordinate systems are

$$
\sigma(z_0)=|f'(z_0)|,\qquad J(z_0)=|f'(z_0)|^2.
$$

Arguments are defined modulo a full turn. A zero mapped parameter
derivative cannot define a tangent direction. Limiting directions at a
critical point need a separate calculation, as in thesis Theorem 10.
Reflection preserves the unsigned angle and reverses orientation.

## Coordinates, derivatives and signed angles

The imaginary unit satisfies $i^2=-1$. $\operatorname{Re}(z)$ and $\operatorname{Im}(z)$ give its real coordinates. The bar means conjugation, modulus measures distance from zero in the chosen coordinates and $\operatorname{Arg}$ gives a direction modulo a full turn.

$$
z=x+iy,\qquad \overline z=x-iy,\qquad |z|=\sqrt{x^2+y^2}.
$$

For $f'(z_0)=a+ib$, $Df$ is the real Jacobian matrix. At a regular point $f'(z_0)\ne0$, its modulus is the local length factor, its argument is the common tangent rotation and its determinant J is the local planar area factor.

$$
Df=\begin{pmatrix}a&-b\\b&a\end{pmatrix},\qquad J=a^2+b^2,\qquad \rho=\operatorname{Arg}\bigl(f^{\prime}(z_0)\bigr).
$$

In E2, $z_0=(1+i)/2$ under $z^2$ gives $f'=1+i$: length factor $\sqrt2$, area factor 2 and rotation $\pi/4$. These are local factors, not ratios between independently fitted screen windows.

For Group P, let $a=A-O$ and $b=B-O$ be nonzero vectors. The unsigned opening is in $[0,\pi]$. The signed opening uses determinant and dot product; counterclockwise is positive. Neither opening is defined for a zero vector.

$$
\begin{matrix}
d=\det(a,b)=a_x\,b_y-a_y\,b_x,\\
s=\langle a,b\rangle=a_x\,b_x+a_y\,b_y.
\end{matrix}
$$

$$
\boxed{\theta_{\mathrm{or}}=\operatorname{Arg}(s+i\,d)}
$$

In numerical code, the same angle is evaluated with `atan2(d,s)`.

A reflection has determinant $-1$. A negative dilation rotates directions by $\pi$ but keeps positive plane orientation because its determinant is $\lambda^2$. Convert degrees to radians by $\theta_{\mathrm{rad}}=\pi\theta_{\mathrm{deg}}/180$. In $C_j(t)$, t is real and h sets $-h\le t\le h$; this is not the sensor finite-difference step.

## Group P and the reflection parameter

For two nonzero real vectors,

$$
\theta=\arccos\left(\frac{\langle x,y\rangle}{\|x\|\,\|y\|}\right).
$$

The geometric reflection-axis angle is $\alpha$. The thesis and Python
matrix parameter is $2\alpha$:

$$
\operatorname{Ref}_{2\alpha}=
\begin{pmatrix}\cos(2\alpha)&\sin(2\alpha)\\\sin(2\alpha)&-\cos(2\alpha)\end{pmatrix}.
$$

Python angle arguments use radians; browser angle controls use degrees.
For a dilation, $\lambda\ne0$ and $\det D_\lambda=\lambda^2>0$, including
negative factors.

In Python, `Rotation(theta)` is counterclockwise for positive theta, in radians. `Reflection(theta)` acts as $z\mapsto e^{i\theta}\overline{z}$, with physical axis angle $\theta/2$. It preserves unsigned angles and reverses orientation; it is anti-conformal rather than holomorphic. A negative `Dilation(lambda)` is a rotation by $\pi$ followed by scaling by $|\lambda|$.

Composition is read from right to left: `compose(a, b)` and `a @ b` apply b first, then a. Their matrix is `a.matrix @ b.matrix`.

The Python `LinearMap(matrix)` constructor checks only the 2 × 2 shape, not membership in Group P. It also accepts nonconformal or singular matrices. The group characterization requires a nonzero scalar multiple of an orthogonal matrix; arbitrary instances need not satisfy it.

The numerical predicates are checks, not certificates. `preserves_angles` samples vector pairs; `is_orthogonal`, `equals` and `is_identity` compare matrices numerically. Their `tol` argument sets NumPy atol, while the NumPy default rtol remains active. Passing these checks does not certify exact group membership.

### Inverse trigonometric functions

The arc prefix denotes an inverse function on its stated range, not a reciprocal. The two-argument angle function keeps the quadrant; its first argument is the vertical coordinate and its second is the horizontal coordinate. At the origin its direction is undefined.

$$
\begin{matrix}
\sin^{-1}(x)=\arcsin(x)\in[-\pi/2,\pi/2],\\
\cos^{-1}(x)=\arccos(x)\in[0,\pi],\quad -1\le x\le1.
\end{matrix}
$$

$$
\tan^{-1}(t)=\arctan(t)\in(-\pi/2,\pi/2),\quad t\in\mathbb R;\qquad \theta=\mathrm{atan2}(y,x),\quad (x,y)\ne(0,0).
$$

$$
\sin(\arcsin(x))=x,\quad \csc(x)=\frac1{\sin(x)},\qquad \mathrm{atan2}(1,-1)=3\pi/4,\quad \arctan(-1)=-\pi/4.
$$

## Powers, exponential and logarithm

$$
f(z)=z^n,\quad f^{\prime}(z)=nz^{n-1},\qquad e^{x+iy}=e^x(\cos(y)+i\sin(y)).
$$

Here n is a positive integer. For $n\ge2$, zero is critical: mapped parameter derivatives vanish, whereas outgoing ray directions are multiplied by n. Away from zero the derivative gives local angle preservation. Squaring identifies z and −z; the exponential identifies z and $z+2\pi i$. The exponential slider displays degrees, but the coordinate y is in radians.

$$
\operatorname{Log}(z)=\log(|z|)+i\operatorname{Arg}(z),\qquad (\operatorname{Log}(z))^{\prime}=\frac1z.
$$

For the analytic principal branch in this guide, exclude the nonpositive real axis and use $-\pi<\operatorname{Arg}(z)<\pi$. On $-\pi<\operatorname{Im}(w)<\pi$, $\operatorname{Log}(\exp(w))=w$. The constructed house lies inside this strip. At $w=4i$ the principal logarithm returns $(4-2\pi)i$. Historical tracing also uses $\operatorname{Log}(1+z)$, with derivative $1/(1+z)$.

## Möbius maps and infinity

$$
f(z)=\frac{az+b}{cz+d},\quad ad-bc\ne0,\qquad f^{-1}(w)=\frac{dw-b}{-cw+a}.
$$

The coefficients a, b, c and d are complex. Three distinct ordered source points and three distinct ordered images determine one map on the Riemann sphere. A common nonzero coefficient factor leaves the map unchanged. If $c\ne0$, $-d/c$ is the finite pole.

$$
f^{\prime}(z)=\frac{ad-bc}{(cz+d)^2},\qquad f_{\rm C}(z)=i\frac{1-z}{1+z},\qquad f_{\rm C}^{-1}(w)=\frac{i-w}{i+w}.
$$

$f_{\rm C}$ is the Cayley map: the open unit disk goes to the upper half-plane. Reference values are $0\mapsto i$, $i\mapsto1$, $-i\mapsto-1$ and $1\mapsto0$; the boundary point $-1$ goes to infinity. A Möbius pole is regular as a sphere map in a reciprocal coordinate; an undefined planar derivative does not make it a critical point.

$$
\chi(z,w)=\frac{|z-w|}{\sqrt{1+|z|^2}\sqrt{1+|w|^2}},\qquad \chi(z,\infty)=\frac1{\sqrt{1+|z|^2}}.
$$

$\chi$ is dimensionless chordal distance; the first formula uses finite z and w. The inverse residual compares P and $f^{-1}(f(P))$; the anchor residual is the largest mismatch among the three correspondences. Neither is a geographic distance or a measurement uncertainty.

## The fixed Schwarz–Christoffel square

We denote the normalized square map by $S$ and reserve $\kappa$ for its
lemniscatic normalization constant:

$$
S(z)=1+i-\frac{2i}{\kappa}R_F(z+1,z,z-1),\qquad \kappa=R_F(0,1,2).
$$

The branch is analytic in $\mathbb H$. Values on the real axis are
boundary limits. The prevertices $-1,0,1,\infty$ correspond to the
corners $-1+i,-1-i,1-i,1+i$, and $S(i)=0$.
Coordinates in the target square are dimensionless. This fixed map does
not solve the accessory-parameter problem for arbitrary polygons.
[NIST DLMF §19.32](https://dlmf.nist.gov/19.32)

## Carlson integral in the square map

$R_F$ is Carlson’s symmetric elliptic integral of the first kind. For positive real arguments r₁, r₂ and r₃, the definition is below. The SC formula uses its analytic continuation on the stated branch; $\kappa$ is the corresponding limiting value when its first argument is zero.

$$
R_F(r_1,r_2,r_3)=\frac12\int_0^\infty\frac{dt}{\sqrt{t+r_1}\sqrt{t+r_2}\sqrt{t+r_3}}.
$$

[Carlson integral definition](https://dlmf.nist.gov/19.16)

## Elliptic integrals and electronics

The complete elliptic integral uses the **modulus** convention:

$$
K(k)=\int_0^{\pi/2}\frac{d\theta}{\sqrt{1-k^2\sin^2(\theta)}},\qquad k'=\sqrt{1-k^2}.
$$

SciPy's `ellipk` instead accepts the parameter $m=k^2$. This $K$ is not
the constant $\kappa$ in the SC square. In the formulas below, $w_{\rm t}$
is a physical strip width, not the complex image coordinate $w$.

For a CPW with gap $s$ on each side,

$$
k=\frac{w_{\rm t}}{w_{\rm t}+2s},\qquad
Z_0=\frac{\eta_0}{4\sqrt{\varepsilon_r}}\frac{K(k')}{K(k)}.
$$

For two equal sensor strips with full gap $g$,

$$
k=\frac{g}{g+2w_{\rm t}},\qquad
C'=\varepsilon_0\varepsilon_r\frac{K(k')}{K(k)},\qquad C\approx LC'.
$$

Here $C'$ means capacitance per unit length, not differentiation with
respect to $z$. Use meters for $L$ when converting F/m to F. Width and
gap may use the same length unit because their ratios determine $k$.
The [CPW](coplanar-waveguide.md) and [sensor](coplanar-sensor.md) notes
state the different geometries and assumptions.

## Sensor sensitivity and units

$\varepsilon_0$ is vacuum permittivity in F/m, $\varepsilon_r$ is dimensionless relative permittivity and $\eta_0$ is vacuum wave impedance in Ω. $Z_0$ is characteristic impedance in Ω. Width $w_{\rm t}$, CPW side gap s and full sensor gap g are different geometric quantities. The circuit models use uniform dielectric and zero-thickness strips.

The CPW frame uses $x/a$ and $y/a$ with $a=w_{\rm t}/2+s$. The sensor uses $x/b$ and $y/b$ with $b=g/2+w_{\rm t}$. These coordinates are dimensionless; width and gap controls use mm. L is electrode length, converted to meters in $C\approx LC'$. One picofarad is $10^{-12}\,\mathrm F$.

$$
S_g=\frac{dC}{dg},\qquad E_g=\frac{g}{C}S_g,\qquad S_g\approx\frac{C(g+h)-C(g-h)}{2h},\quad h=10^{-4}g.
$$

$S_g$ is local slope in pF/mm when C is in pF and g in mm. $E_g$ is dimensionless elasticity: percentage change in C per percentage change in g. Width, length and permittivity stay fixed. The step h is separate from the spacing of the 81 plotted sweep samples.

$$
\Delta C\approx S_g\Delta g,\qquad \frac{\Delta C}{C}\approx E_g\frac{\Delta g}{g}.
$$

These are first-order estimates for small changes around the selected gap. A negative slope means C decreases as gap increases. Slope magnitude alone does not define a detection limit; noise, tolerances and calibration need additional information.

## Thermal pullback

For the square's physical teaching problem,

$$
T(u,v)=60+40uv\;{}^\circ\mathrm C,\qquad \widetilde T(z)=T(S(z)).
$$

The tilde identifies the pulled-back scalar field. Constant isotropic
conductivity and no internal heat generation give $\Delta T=0$.
A physical heat flux additionally requires conductivity and a length
scale. See the [thermal model](square-heat.md).

## Potentials, gradients and physical units

V is electric potential in volts and E is electric field. The gradient $\nabla$ collects first spatial derivatives; the Laplacian $\Delta$ is the sum of second spatial derivatives. A harmonic field satisfies $\Delta V=0$ or $\Delta T=0$ inside its domain.

$$
\nabla_{u,v}T=(T_u,T_v),\qquad \Delta_{u,v}T=T_{uu}+T_{vv},\qquad V(u,v)=\frac{v+1}{2}\ \mathrm V.
$$

The electrostatic square has 0 V below and 1 V above, with insulating vertical sides. A prescribed boundary value is a Dirichlet condition; a prescribed normal derivative is a Neumann condition. Isotherms have constant T and equipotentials have constant V.

Let $X=L_0u$ and $Y=L_0v$, where $L_0$ is a physical length in meters. With conductivity $k_{\rm th}$ in $\mathrm{W}/(\mathrm m\cdot\mathrm K)$, Fourier’s law gives heat flux q in $\mathrm W/\mathrm m^2$. Temperature differences of $1\,{}^\circ\mathrm C$ and $1\,\mathrm K$ are equal in these derivatives.

$$
\mathbf E=-\frac1{L_0}\nabla_{u,v}V,\qquad \mathbf q=-\frac{k_{\rm th}}{L_0}\nabla_{u,v}T.
$$

The full thermal example uses $T=(60+40uv)\,{}^\circ\mathrm C$. The home preview uses $T=(60-40u)\,{}^\circ\mathrm C$ with ideal hot/cold edges and insulated top/bottom edges. These are different boundary problems. The tilde means composition with S.

$$
\widetilde T=T\circ S,\qquad \nabla_z\widetilde T=DS^{\mathsf T}(\nabla_wT)\circ S,\qquad \Delta_z\widetilde T=|S^{\prime}|^2(\Delta_wT)\circ S.
$$

$DS$ is the real Jacobian of S; the superscript T means transpose. At regular interior points, corresponding temperatures agree and harmonicity is preserved. Gradient and physical flux magnitudes generally change. Ideal boundary corners require limiting interpretations.

## Spherical coordinates and Peirce normalization

Latitude is $\varphi$ and east-positive longitude is $\lambda$.
Geographic controls and Python APIs accept degrees; the formulas use
radians. At central meridian zero, the northern composition is

$$
\zeta=\tan\left(\frac\pi4-\frac\varphi2\right)e^{i(\lambda+\pi/4)},
\qquad p=i\frac{1-\zeta}{1+\zeta}.
$$

The hemisphere prototype outputs $S(p)$; the northern part of the global
tile outputs $(1+i)S(p)/2$. Southern sectors require the documented
reflections before the final rotation and scaling. For disk coordinate
formed with absolute latitude, pole-relative length scale is

$$
\sigma_{\rm rel}=\frac{1+|\zeta|^2}{\sqrt{|1-\zeta^4|}}.
$$

Its value is one at either pole and diverges at the four exceptional
equatorial points. Its square is the relative local area factor. It is
different from the cubic plot's scale relative to a normalized Mercator
plane. Longitude is undefined at a pole; corner copies do not represent
distinct physical poles. The orthographic globe is a context view.

## Square torus and elliptic function

$$
\mathbb T=\mathbb C/(\mathbb Z+i\mathbb Z),\qquad z=u+iv,\qquad z\sim z+m+in,\quad m,n\in\mathbb Z.
$$

C is the complex plane and Z is the set of integers. Equivalent coordinates differ by periods and represent one torus point. Here u and v are source chart coordinates between 0 and 1, rather than image coordinates of a planar example. $Q\equiv-P$ modulo the periods.

$$
k=\frac1{\sqrt2},\quad K=K(k),\quad K^{\prime}=K(\sqrt{1-k^2})=K,\qquad F(z)=\frac2{\operatorname{sn}^2(2Kz,k)}-1.
$$

$\operatorname{sn}$ is the Jacobi elliptic sine. Its first argument $2Kz$ is complex; its second argument k is the modulus. The superscript 2 squares the value: $\operatorname{sn}^2(2Kz,k)=[\operatorname{sn}(2Kz,k)]^2$. K is approximately 1.854074677. $K'$ is a complementary integral, not a derivative.

$$
F(z+1)=F(z+i)=F(z),\qquad F(-z)=F(z).
$$

The squared Jacobi function has periods $2K$ and $2iK'$, so the factor $2K$ matches chart periods 1 and i. The map has degree two: a generic sphere point has two torus preimages, which merge at ramification points.

$$
F(0)=\infty,\qquad F(1/2)=1,\qquad F(i/2)=-1,\qquad F((1+i)/2)=0.
$$

At zero, F has a double pole and 1/F has a double zero: it is ramified on the sphere too, unlike a simple Möbius pole. The drawn donut illustrates identified edges; its 3D shape does not preserve the flat square metric. The sphere mesh is a viewing reference.

[Jacobi periods and poles](https://dlmf.nist.gov/22.4)

## Grids, scale and numerical evidence

A transformed grid is the image of the same sampled source lines. The gray frame labels coordinates of the current plane; it is not another transformed grid. Each planar panel uses equal horizontal and vertical units, but different panels may use independent windows. Field curves, geographic graticules and sphere meshes have their own meanings.

$$
f(z)=z^3:\qquad \sigma=3|z|^2,\qquad J=9|z|^4,\qquad \sigma(1+i)=6,\quad J(1+i)=36.
$$

The cubic factors refer to normalized Mercator coordinates, not kilometers on the Moon. The atlas factor is relative to a pole and includes the spherical metric. Relative length factor 2 gives relative area factor 4. Historical vector recovery, geographic registration and physical ground control are separate operations.

A rounded readout, numerical residual, interpolation error, model simplification and measurement uncertainty describe different things. A small residual does not establish experimental accuracy or a positional error in kilometers.

## Examples and exercises

| Example | Related exercise |
| --- | --- |
| [Group P](../examples/group-p.html) | [E1](exercises.md#e1-vector-angles-and-orientation) |
| [Curves and tangents](../examples/conformal-angle.html) | [E2](exercises.md#e2-curves-tangents-and-a-critical-point) |
| [The square map](../examples/square-map.html) | [E2](exercises.md#e2-curves-tangents-and-a-critical-point) |
| [Disk to half-plane](../examples/disk-to-halfplane.html) | [E3](exercises.md#e3-the-cayley-map-and-its-pole) |
| [The exponential map](../examples/exponential-map.html) | [E4](exercises.md#e4-recovering-an-object-with-a-logarithm) |
| [Object reveal](../examples/object-reveal.html) | [E4](exercises.md#e4-recovering-an-object-with-a-logarithm) |
| [SC square](../examples/schwarz-christoffel-square.html) | [E5](exercises.md#e5-normalizing-the-sc-square) |
| [Steady heat](../examples/schwarz-christoffel-heat.html) | [E6](exercises.md#e6-a-second-sc-boundary-problem) |
| [Coplanar waveguide](../examples/coplanar-waveguide.html) | [E7](exercises.md#e7-electronics-and-model-assumptions) |
| [Capacitive sensor](../examples/coplanar-sensor.html) | [E7](exercises.md#e7-electronics-and-model-assumptions) |
| [Lunar tracing](../examples/lunar-thesis-interactive.html) | [E8](exercises.md#e8-what-does-local-scale-measure) |
| [Peirce atlas](../examples/peirce-atlas.html) | [E9](exercises.md#e9-poles-cuts-and-tile-joins) |

[E10: audit the historical figure](exercises.md#e10-audit-the-historical-figure)

Möbius, sensor sensitivity and the square torus extend these themes beyond the ten numbered exercises. Their own examples state the controls, formulas and reference checks.

[Möbius example](../examples/mobius-lab.html)

[Sensitivity example](../examples/sensor-sensitivity.html)

[Riemann surface example](../examples/riemann-torus.html)

[Conformal mapping reference](https://dlmf.nist.gov/1.9#iv)

[Elliptic integral convention](https://dlmf.nist.gov/19.2)

## Read and reuse the equations

This page fixes the conventions used by the interactive examples.
Equations are rendered as native MathML at publication time. Function
names in Python listings remain code; they are not mathematical notation.

Long equations scroll horizontally on narrow screens. The source TeX
is retained as a MathML annotation for inspection and reuse.


## Explore conformal surface charts

[Three surface models, mathematical checks and scientific credits](surface-laboratory.md)


## Tangent metric, scale and surface distortion

For a surface chart X(u,v), subscripts denote partial derivatives. E and G are squared tangent lengths; F is their inner product. A conformal chart has F = 0 and E = G = λ² > 0. Thus λ scales lengths and λ² scales areas.

$$
E=\langle X_u,X_u\rangle,\quad F=\langle X_u,X_v\rangle,\quad G=\langle X_v,X_v\rangle,\quad ds^2=E\,du^2+2F\,du\,dv+G\,dv^2.
$$

In the folded-patch example, K denotes a triangle's largest singular value divided by its smallest singular value. This distortion ratio is distinct from the elliptic integral K(k) used in other examples. A_T denotes source triangle area; ξ and η are local orthonormal coordinates. A small linear-system residual does not imply K = 1.


[Catenoid chart and stability](../examples/catenoid.html)


[Sphere and cylinder texture charts](../examples/surface-texture.html)


[Synthetic LSCM chart and distortion](../examples/cortical-flattening.html)
