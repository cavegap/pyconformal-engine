# Sources and scope

<div class="sources-overview" markdown="1">

PyConformal is the interactive web laboratory created by Cesar A. Vega Penagos. PyConformal Engine is its Python library. The 2015 thesis is an academic antecedent with its own coauthorship; the current web experiments also include later references and original software extensions.

</div>

<nav class="sources-shortcuts" aria-label="Find sources and evidence" markdown="1">

<a href="#what-the-demonstrations-support"><strong>Check a model</strong><span>Implementation, evidence and limits</span></a><a href="#mathematical-and-historical-sources"><strong>Find a reference</strong><span>The role of each scientific source</span></a><a href="#reproduce-and-continue"><strong>Cite or reproduce</strong><span>Software, thesis and reproducible cases</span></a>

</nav>

<h2 id="what-the-demonstrations-support">Implemented models and their evidence</h2>

The gallery contains 18 interactive cases. This overview groups them by model; the linked records give the detailed conventions and checks. Numerical agreement, physical validity and usefulness for learning are different questions.

<table class="scope-table"><thead><tr><th scope="col">Model family</th><th scope="col">Implemented and checked</th><th scope="col">Interpretation and limits</th></tr></thead><tbody><tr><th scope="row"><a href="mobius-lab.md">Shapes, angles and Möbius maps</a></th><td><span class="scope-cell-label">Implemented and checked</span>Linear maps, powers, logarithm, exponential and three-point Möbius constructions. Checks cover correspondence, derivatives, inverse recovery and cross-ratios.</td><td><span class="scope-cell-label">Interpretation and limits</span>State the domain, logarithm branch, poles and critical points. Local conformality does not imply a global inverse; reflection reverses orientation.</td></tr><tr><th scope="row"><a href="schwarz-christoffel-square.md">Square maps and harmonic fields</a></th><td><span class="scope-cell-label">Implemented and checked</span>Fixed half-plane-to-square map, boundary correspondences and ideal thermal/electrostatic examples. Reference values and boundary behavior are checked.</td><td><span class="scope-cell-label">Interpretation and limits</span>No general arbitrary-polygon parameter solver. Equal potential or temperature values do not imply equal physical flux.</td></tr><tr><th scope="row"><a href="coplanar-sensor.md">Coplanar electronics and sensitivity</a></th><td><span class="scope-cell-label">Implemented and checked</span>Ideal quasi-static waveguide, two-strip capacitance, gap sensitivity and an executable sensor pilot. The pilot exports predictions, a gap-only interval and a blank measurement worksheet; boundary-element refinement checks an ideal section in air.</td><td><span class="scope-cell-label">Interpretation and limits</span>Homogeneous ideal models; no measured device calibration, conductor losses or spatially resolved sample. Field-line density is not a field-strength measurement.</td></tr><tr><th scope="row"><a href="peirce-atlas.md">Lunar maps and registration</a></th><td><span class="scope-cell-label">Implemented and checked</span>Spherical globe, Mercator and Peirce views, with shared geographic points, grid conventions and reference coordinates.</td><td><span class="scope-cell-label">Interpretation and limits</span>Historical registration is approximate. Image resolution, map distortion and coordinate accuracy are distinct; this is not terrain navigation or an elevation model.</td></tr><tr><th scope="row"><a href="local-and-global.md">Square torus and elliptic image</a></th><td><span class="scope-cell-label">Implemented and checked</span>Periods 1 and i and a degree-two elliptic map. Python Jacobi and browser theta implementations are compared, with derivatives, sphere coordinates and 30 archived 70-digit reference cases.</td><td><span class="scope-cell-label">Interpretation and limits</span>The embedded donut illustrates gluing, not the flat torus metric. The map to the sphere is not globally one-to-one.</td></tr><tr><th scope="row"><a href="surface-laboratory.md">Catenoid film</a></th><td><span class="scope-cell-label">Implemented and checked</span>Analytic Python and browser charts, unit-ring geometry, area comparison and ideal stability branches. Finite-difference metric checks and cross-language comparisons cover the documented samples.</td><td><span class="scope-cell-label">Interpretation and limits</span>A stationary minimal surface need not be stable or globally least-area. No fluid dynamics or rupture-time prediction.</td></tr><tr><th scope="row"><a href="surface-laboratory.md">Surface texture charts</a></th><td><span class="scope-cell-label">Implemented and checked</span>Analytic inverse stereographic and cylinder charts in Python and the browser, with length/area scales and PNG exports. Metric identities, sphere norm and sampled chart coordinates are checked.</td><td><span class="scope-cell-label">Interpretation and limits</span>A finite sphere patch and a cylinder seam, not an arbitrary-mesh UV atlas generator. Screen perspective does not preserve tangent angles.</td></tr><tr><th scope="row"><a href="surface-laboratory.md">Synthetic folded patch</a></th><td><span class="scope-cell-label">Implemented and checked</span>An educational LSCM fit on 225 vertices and 392 triangles: sparse LSQR in Python and PCG in the browser. Cross-language checks cover fold amplitudes 0, 0.5, 1 and 1.5; CSV exports retain UV coordinates and triangle diagnostics.</td><td><span class="scope-cell-label">Interpretation and limits</span>Approximate discrete conformality on synthetic data. Solver residual, CR energy, angular dilatation and area scale are distinct. The reversal count includes degenerations; convergence or zero reversals does not guarantee global injectivity or absence of overlap. No anatomical or medical validation.</td></tr></tbody></table>

Reconstructions recover historical examples. Extensions add controls, calculations or applications. A claim of scientific novelty requires a separate research question, comparison with prior work and evidence. Passing software checks does not establish learning outcomes or physical-device accuracy.

<h2 id="evidence-and-validation">What each check establishes</h2>

<div class="evidence-grid">
<section class="evidence-card"><h3>Numerical agreement</h3><p>Reference cases, metric identities, mesh refinement and Python/browser comparisons support the tested calculations. They do not establish complete independence, universal accuracy or global injectivity.</p></section>
<section class="evidence-card"><h3>Physical validation</h3><p>The sensor pilot supplies predictions and a blank worksheet. Substrate, conductor dimensions, frequency, fixture correction, repeats and uncertainty still need a physical experiment. A gap-only interval is not a confidence interval.</p></section>
<section class="evidence-card"><h3>Research and reader evaluation</h3><p>The separate Peirce study concerns numerical stability near exceptional equatorial points; E2 error evaluation remains pending. General regression tests are not E2 results, a new theorem or evidence of learning gains.</p></section>
</div>

<p>Use the model record, exact Git revision, working-tree changes, inputs, units and environment to identify a result. Python uses F/m for sensor capacitance per length and V/m for its field; the pilot converts total capacitance to pF. A package version alone does not identify unpublished changes.</p>

<p><a href="reproducibility.md#check-the-python-and-browser-models">Commands, tolerances and independent comparisons</a> · <a href="sensor-pilot.md">Sensor pilot and measurement protocol</a></p>

<h2 id="mathematical-and-historical-sources">Scientific references by application</h2>

Each reference below states its role. Citing an application does not mean that its complete algorithm, datasets or physical model have been reproduced.

<div class="source-groups" markdown="1">

<div class="source-column" markdown="1">

<section class="source-group" markdown="1">

<h3>Thesis and historical reconstruction</h3>

<ul><li><a href="../thesis/IMPLEMENTACION_EN_SOFTWARE_DE_APLICACIONES_CONFORMES.pdf">Vega Penagos, C. A. &amp; Olivero Zapata, H. A. (2015) · Implementación en software de aplicaciones conformes</a>

Historical source: Universidad del Tolima thesis, including the original figures and software context. Coauthorship belongs to the thesis; current project authorship is credited separately.

</li></ul>

</section>

<section class="source-group" markdown="1">

<h3>Squares and special functions</h3>

<ul><li><a href="https://dlmf.nist.gov/19.32">NIST DLMF · §19.32</a>

Mathematical foundation: conformal maps onto rectangles using symmetric elliptic integrals.

</li><li><a href="https://dlmf.nist.gov/19.36">NIST DLMF · §19.36</a>

Numerical methods and conventions. The separate Jacobi function and period references support the torus example.

</li></ul>

</section>

<section class="source-group" markdown="1">

<h3>Peirce, tori and projections</h3>

<ul><li><a href="https://doi.org/10.18273/revint.v34n1-2016002">Solanilla, L., Oostra, A. &amp; Yáñez, J. P. (2016) · Peirce quincuncial projection</a>

Mathematical and computational antecedent, Revista Integración 34(1), 23–38. This project does not claim a new Peirce projection.

</li><li><a href="https://doi.org/10.3233/JCM-215014">Solanilla, Leal &amp; Tique (2021) · Inverses and n-uncial property of Jacobian elliptic functions</a>

Related elliptic-function and torus antecedent. The educational square-torus case does not reproduce the complete projection family in this paper.

</li><li><a href="https://proj.org/en/stable/operations/projections/peirce_q.html">PROJ · Peirce quincuncial projection</a>

Independent forward-implementation reference. The recorded global and northern comparisons specify orientation and normalization; they do not independently verify the inverse. See the global notes for sample counts, versions and differences.

<a href="peirce-global.md#verification">Recorded forward comparison</a>

</li></ul>

</section>

</div>

<div class="source-column" markdown="1">

<section class="source-group" markdown="1">

<h3>Electronics</h3>

<ul><li><a href="https://doi.org/10.1049/el:19840120">Ghione, G. &amp; Naldi, C. (1984) · Analytical formulas for coplanar lines in hybrid and monolithic MICs</a>

Analytic coplanar-line antecedent. The project&#x27;s ideal homogeneous guide is narrower in scope than practical multilayer devices.

</li><li><a href="https://amsacta.unibo.it/id/eprint/393/">Gevorgian, S. &amp; Berg, H. (2001) · Line capacitance and impedance of coplanar-strip waveguides on substrates with multiple dielectric layers</a>

Conformal coplanar-strip antecedent. This project uses a homogeneous two-strip model and documents its own boundary-element comparison.

</li></ul>

</section>

<section class="source-group" markdown="1">

<h3>Minimal surfaces and textures</h3>

<ul><li><a href="https://vanderbei.princeton.edu/WebGL/catenoid_cosh.html">Robert J. Vanderbei · Princeton · Minimal Surfaces: Catenoid</a>

Physical and interactive antecedent for the film between rings; its optimization software is not reused.

</li><li><a href="https://www.cmu.edu/biolphys/deserno/pdf/diff_geom.pdf">Markus Deserno · Notes on Differential Geometry</a>

Differential-geometric foundation and stability discussion for the catenoid.

</li><li><a href="https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Levy02.pdf">Lévy, B., Petitjean, S., Ray, N. &amp; Maillot, J. (2002) · Least Squares Conformal Maps for Automatic Texture Atlas Generation</a>

Source of the least-squares conformal objective. PyConformal independently implements a small educational solver, not the complete texture-atlas pipeline.

</li><li><a href="https://doi.org/10.1145/3132705">Sawhney, R. &amp; Crane, K. (2017) · Boundary First Flattening</a>

Related boundary-controlled parameterization method; BFF is not implemented in PyConformal.

</li><li><a href="https://libigl.github.io/tutorial/#least-squares-conformal-maps">libigl · LSCM tutorial</a>

Method and application reference for least-squares conformal parameterization. PyConformal does not use libigl as a runtime dependency.

</li><li><a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.linalg.lsqr.html">SciPy · sparse LSQR</a>

Implementation dependency for the Python least-squares solve. Solver convergence is distinct from geometric distortion and overlap checks.

</li></ul>

</section>

<section class="source-group" markdown="1">

<h3>Cortical mapping</h3>

<ul><li><a href="https://doi.org/10.1016/j.neuroimage.2008.10.045">Hurdal, M. K. &amp; Stephenson, K. (2009) · Discrete conformal methods for cortical brain flattening</a>

Real cortical-mapping application using circle packing. The synthetic patch here uses LSCM, a different method, and contains no anatomical datasets.

</li></ul>

</section>

</div>

</div>

<p class="source-related"><a href="https://dlmf.nist.gov/22.2">Jacobi functions · DLMF §22.2</a> · <a href="https://dlmf.nist.gov/22.4">Periods and exceptional points · DLMF §22.4</a> · <a href="thesis-guide.md">Thesis reading companion</a></p>

<h2 id="lunar-data-and-attribution">Data, illustrations and rights</h2>

<div class="source-assets" markdown="1">

<section markdown="1">

<h3>Lunar imagery</h3>

The global raster derives from LROC WAC imagery, credited to NASA / GSFC / Arizona State University. The bundled 1800 × 900 image has five pixels per degree and uses a spherical Moon. It is not an elevation model or a navigation product.

<a href="https://data.lroc.im-ldi.com/lroc/view_rdr/WAC_GLOBAL">LROC source product</a> · <a href="peirce-mosaic.md">Resampling and coordinate record</a> · <a href="lunar-thesis-outlines.md">Historical registration limits</a>

</section>

<section id="illustrative-materials-on-the-home-page" markdown="1">

<h3>Procedural and generated illustrations</h3>

The ceramic material and heater–plate–heat-sink apparatus are AI-generated illustrations, not photographs of measured experiments. The surface meshes and checker patterns are generated by project code; the folded patch is synthetic. No patient scans or external anatomical meshes are included.

<a href="https://github.com/cavegap/pyconformal-engine/blob/main/design/hero-previews/prompts.json">Generation prompts and asset paths</a> · <a href="surface-laboratory.md">Synthetic surface provenance</a>

</section>

</div>

<h3>Historical portraits</h3>

The portraits are resized copies of the exact Wikimedia Commons files below. The source records identify them as public domain. Their provenance is separate from the software license.

<table class="portrait-table"><thead><tr><th>Portrait</th><th>Source record and credit</th></tr></thead><tbody><tr><td>Hermann Schwarz</td><td><a href="https://commons.wikimedia.org/wiki/File:ETH-BIB-Schwarz,_Hermann_Amand_(1843-1921)-Portrait-Portr_11921.jpg">ETH-Bibliothek · Ludwig Zipfel · circa 1890</a></td></tr><tr><td>Elwin Christoffel</td><td><a href="https://commons.wikimedia.org/wiki/File:Elwin_Bruno_Christoffel.JPG">Wikimedia Commons · photographer unspecified</a></td></tr><tr><td>Charles S. Peirce</td><td><a href="https://commons.wikimedia.org/wiki/File:Charles_Sanders_Peirce.jpg">Napoleon Sarony · 1891 · NYPL / Wikimedia Commons</a></td></tr></tbody></table>

The provenance manifest records download URLs, original and published SHA-256 hashes, resizing and source rights statements. The repository&#x27;s MIT license covers its software; do not assume that it replaces the conditions or attribution of third-party resources.

<a href="../web/landing/portraits/sources.json">Portrait provenance manifest</a> · <a href="../LICENSE">Software license</a>

<h2 id="mathematical-conventions">Read the mathematical claims</h2>

For a planar holomorphic map $w=f(z)$, local conformality requires an interior point where $f'(z)$ is nonzero. The positive length scale is λ; area scales by λ². Reflection preserves unsigned angles but reverses orientation and is anti-conformal.

$$
\lambda(z)=|f'(z)|>0,\qquad \det Df(z)=\lambda(z)^2
$$

For surfaces, the chart metric must be used; screen perspective is not the conformal map. The folded-patch ratio K is a singular-value distortion measure, distinct from the elliptic integral $K(k)$. A solver residual measures algebraic convergence, not anatomical or physical accuracy.

$$
ds^2=\lambda^2(du^2+dv^2),\qquad K_T=\frac{\sigma_{\max}(J_T)}{\sigma_{\min}(J_T)}\geq1
$$

In the surface metric, u and v are chart coordinates. In $K_T$, $J_T$ is the triangle-to-plane Jacobian expressed in orthonormal source coordinates, and σ denotes a singular value. $K_T=1$ is the conformal ideal on that triangle.

<div class="sources-thermal" markdown="1">

<h3>Temperature is not heat flux</h3>

The home preview uses a steady plate with hot left edge, cold right edge and insulated top and bottom. P moves along the center flow path; Q moves on the 50 °C isotherm. Each point has the same temperature as its mapped partner. The separate square-heat example has varying temperatures on all four edges.

$$
T_{\mathrm{home}}(u,v)=(60-40u)\,{}^\circ\mathrm{C},\qquad T_{\mathrm{square}}(u,v)=(60+40uv)\,{}^\circ\mathrm{C}
$$

Both formulas use dimensionless square coordinates between −1 and 1. Write S for the half-plane-to-square map and J_S for its real Jacobian. The chain rule transfers temperature and gradients as follows at regular interior points.

$$
\widetilde T=T\circ S,\qquad \nabla_z\widetilde T=J_S^{\mathsf T}\bigl((\nabla_wT)\circ S\bigr)
$$

Equal temperatures do not imply equal gradient magnitudes or equal physical heat flux. Conductivity and physical length are needed for quantitative flux. Arrow speed, brightness and perspective are illustrative.

<a href="home-preview-models.md">Full home-preview derivation, boundary conditions and units</a>

</div>

<a href="notation.md">Notation, domains and units</a> · <a href="local-and-global.md">Local and global behavior</a>

<h2 id="reproduce-and-continue">Cite, reproduce and propose</h2>

<span id="animated-opening-and-citation-downloads"></span><span id="explore-conformal-surface-charts"></span>

Cite the software when using its implementation. Cite the thesis when discussing its historical content, and the relevant scientific paper when using its method. The home page provides separate thesis and software records with BibTeX, RIS and CFF downloads. Current software authorship is Cesar A. Vega Penagos; thesis coauthorship and supervision retain their own credits.

<div class="sources-actions" markdown="1">

<a href="../web/index.html#cite">Citation downloads</a><a href="reproducibility.md">Reproduce a result</a><a href="applications.md">Applications</a><a href="sensor-pilot.md">Ideal sensor pilot</a><a href="../examples/README.md">Figure recipes</a><a href="surface-laboratory.md">Surface checks and credits</a>

</div>

A reproducible contribution should identify the case link, code revision, parameters, domain, units, reference and error measure. Distinguish numerical error, omitted physics and visual sampling. An exploration prompt is not automatically a new open research problem.

<a href="https://github.com/cavegap/pyconformal-engine/blob/main/CONTRIBUTING.md">Contribution guide</a> · <a href="future-work.md">Future work</a> · <a href="applications-roadmap.md">Applications roadmap</a>
