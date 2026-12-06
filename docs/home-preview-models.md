# Home previews: mathematical models and provenance

These notes describe the existing home previews. They separate the exact mathematical model from the illustrative materials and animation.

<h2 id="ceramic">Ceramic transformation</h2>

The original image stays fixed while its image is transformed. The parameter t runs from zero to one. The source rectangle is convex; the positive real part of the derivative makes the interpolation regular throughout it. Source and image use different display scales.

$$
f_t(z)=(1-t)z+tz^2,\qquad f_t'(z)=1-t+2tz
$$

$$
0.15\leq\operatorname{Re}(z)\leq1.15,\quad |\operatorname{Im}(z)|\leq0.5,\quad 0\leq t\leq1
$$

The marked corners and deformed grid follow this same map. The material is an AI-generated illustration; it is not a measured ceramic deformation.

<h2 id="thermal">Steady plate and corresponding probes</h2>

The plate has uniform constant conductivity, no internal heat source, left edge at 100 °C, right edge at 20 °C and insulated top and bottom. Its dimensionless coordinates u and v range from −1 to 1. The steady color field does not change with animation time.

$$
T(u,v)=(60-40u)\,{}^\circ\mathrm{C},\qquad \frac{\partial T}{\partial v}=0
$$

P follows v = 0 and samples 100, 60 and 20 °C at u = −1, 0 and 1. Q follows u = 1/4, so its temperature remains 50 °C. On the source half-plane each probe is obtained through the same Schwarz–Christoffel kernel as the full example.

$$
w=S(z)=u+iv,\qquad \widetilde T(z)=T(S(z))
$$

The highlighted source arc maps to the horizontal square centerline. Bisection synchronizes P with its target horizontal coordinate; i maps to the center. Q uses a numerical inverse along a separate isotherm.

$$
z(\theta)=1-\sqrt{2}\cos(\theta)+i\sqrt{2}\sin(\theta),\qquad 0\leq\theta\leq\pi
$$

<h2 id="flux">Physical gradient and heat flux</h2>

Let L be physical plate length in metres, κ thermal conductivity in W/(m·K), and x physical distance from the hot edge. The temperature difference is 80 K. The flux density q_x is in W/m² and points toward the cold edge. Neither L nor κ is specified by the preview.

$$
x=\frac{L(u+1)}2,\qquad \frac{dT}{dx}=-\frac{80\,\mathrm K}{L},\qquad q_x=-\kappa\frac{dT}{dx}=\frac{\kappa(80\,\mathrm K)}{L}
$$

For a twice differentiable scalar field and a holomorphic map, harmonicity transfers by the Laplacian identity below. J_S denotes the real Jacobian. Gradient magnitudes and physical fluxes generally change with geometry and material coefficients.

$$
\Delta_z(T\circ S)=|S'(z)|^2(\Delta_wT)\circ S=0,\qquad \nabla_z(T\circ S)=J_S^{\mathsf T}((\nabla_wT)\circ S)
$$

The fins provide application context. Airflow, cooling performance, transient diffusion and rupture or material deformation are not solved. Arrow speed, length, illumination and brightness are presentation choices. The separate square-heat example uses T(u,v) = (60 + 40uv) °C and varying temperatures on all four edges.

<h2 id="provenance">Provenance and implementation</h2>

Lunar opening views follow the same geographic point through the globe and Peirce map. Illumination is not a prediction of lunar lighting. Motion controls and reduced-motion preferences affect presentation; off-screen previews suspend their animation.

<a href="https://github.com/cavegap/pyconformal-engine/blob/main/design/hero-previews/prompts.json">Illustration prompts and asset record</a> · <a href="schwarz-christoffel-square.md">Square map conventions</a> · <a href="sources-and-scope.md">Sources and scope</a> · <a href="notation.md">Notation guide</a>
