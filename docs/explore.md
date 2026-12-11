# Choose a question and test it

Start with a prediction, explore one figure and compare your result with its explanation. These three routes work in your browser; no installation is required.

<div class="learn-routes">
<section class="learn-path learn-shapes" aria-labelledby="shapes-predict-an-angle"><div class="route-card-main learn-card-main"><figure class="learn-preview">
<img src="../web/landing/learn-shapes.svg" width="420" height="180" alt="" aria-hidden="true">
<figcaption>Schematic preview</figcaption></figure><div class="learn-card-copy"><h2 id="shapes-predict-an-angle"><a class="route-entry learn-start" href="../examples/group-p.html">Shapes: what does a reflection change?</a></h2><p class="learn-question">Predict whether the angle opens, closes or keeps its size when the triangle is reflected.</p><span class="route-card-action">Test with the triangle <span aria-hidden="true">↗</span></span></div></div><details class="route-card-details"><summary>Practice and explanation</summary>
<h3>Try it</h3>
<ol><li>Before moving anything, note the source angle and predict its reflected opening.</li><li>Drag A or B in the source plane. Change the reflection axis using its control; compare the angle readings and the order of the colored rays.</li><li>Move A to another position with a nonzero opening. Check your prediction against rotation, reflection and dilation.</li></ol>
<div class="learn-check"><h3>What to check</h3>
<p>The three transformations preserve the unsigned opening. Reflection reverses orientation; rotation and nonzero dilation preserve it. Lengths can change under dilation.</p></div>
<nav class="learn-resources" aria-label="Explanation and checks">
<a href="thesis-guide.md">Read the explanation</a>
<a href="exercises.md#e1-vector-angles-and-orientation">Try E1</a>
<a href="exercise-solutions.md#e1">Compare your reasoning</a>
</nav>
<div class="learn-continuation"><p>Next, curves and tangents show how a derivative acts on directions near a point.</p>
<a href="../examples/conformal-angle.html">Explore curves and tangents</a></div></details></section>
<section class="learn-path learn-fields" aria-labelledby="fields-follow-a-temperature"><div class="route-card-main learn-card-main"><figure class="learn-preview">
<img src="../web/landing/learn-fields.svg" width="420" height="180" alt="" aria-hidden="true">
<figcaption>Schematic preview</figcaption></figure><div class="learn-card-copy"><h2 id="fields-follow-a-temperature"><a class="route-entry learn-start" href="../examples/schwarz-christoffel-heat.html">Fields: does temperature change with the map?</a></h2><p class="learn-question">Follow one location from a half-plane to a square plate. Predict which temperature readings should agree.</p><span class="route-card-action">Follow a temperature <span aria-hidden="true">↗</span></span></div></div><details class="route-card-details"><summary>Practice and explanation</summary>
<h3>Try it</h3>
<ol><li>Select Center and read 60 °C in both domains. Select Hot corner and compare the 100 °C reference.</li><li>Move P using the Re P and Im P sliders. These figures are readouts: dragging them does not move P.</li><li>Compare the readings at P and P′ and the color legends. Then inspect the isotherms and the model assumptions.</li></ol>
<div class="learn-check"><h3>What to check</h3>
<p>Corresponding points have the same temperature in this harmonic model. The geometry of the field changes; equal temperature does not imply equal heat flux. Physical flux needs conductivity and a length scale.</p></div>
<nav class="learn-resources" aria-label="Explanation and checks">
<a href="square-heat.md">Read the explanation</a>
<a href="exercises.md#e6-a-second-sc-boundary-problem">Try E6</a>
<a href="exercise-solutions.md#e6">Compare your reasoning</a>
</nav>
<div class="learn-continuation"><p>The capacitive sensor extends the field idea to electrostatics: geometry and permittivity determine capacitance in an ideal model.</p>
<a href="../examples/coplanar-sensor.html">Explore the capacitive sensor</a></div></details></section>
<section class="learn-path learn-maps" aria-labelledby="maps-keep-the-same-lunar-location"><div class="route-card-main learn-card-main"><figure class="learn-preview">
<img src="../web/landing/learn-maps.svg" width="420" height="180" alt="" aria-hidden="true">
<figcaption>Schematic preview</figcaption></figure><div class="learn-card-copy"><h2 id="maps-keep-the-same-lunar-location"><a class="route-entry learn-start" href="../examples/peirce-atlas.html">Maps: what changes when the Moon becomes a square?</a></h2><p class="learn-question">Keep one crater selected and predict what should remain fixed as the map view changes.</p><span class="route-card-action">Follow a lunar location <span aria-hidden="true">↗</span></span></div></div><details class="route-card-details"><summary>Practice and explanation</summary>
<h3>Try it</h3>
<ol><li>Select a named crater with its button. Longitude and latitude controls choose the location; clicking the map does not select a point.</li><li>Switch between Lunar mosaic, Local scale and Joined tiles. Check that the selected geographic coordinates stay the same.</li><li>Select South pole, then Equatorial cut. Read the legend and explanation before interpreting corners or repeated points as new locations.</li></ol>
<div class="learn-check"><h3>What to check</h3>
<p>The geographic location is preserved. Local scale varies, the four south-pole corners represent one pole, and joined tiles repeat the same Moon. Repetition adds no geographic coverage.</p></div>
<nav class="learn-resources" aria-label="Explanation and checks">
<a href="peirce-atlas.md">Read the explanation</a>
<a href="exercises.md#e9-poles-cuts-and-tile-joins">Try E9</a>
<a href="exercise-solutions.md#e9">Compare your reasoning</a>
</nav>
<div class="learn-continuation"><p>For another map comparison, explore the cubic transformation of a Mercator crop. Its local scale uses a different reference from the atlas.</p>
<a href="../examples/lunar-thesis-interactive.html">Compare the cubic lunar map</a></div></details></section>
</div>

## Keep a result and compare

In an experiment, choose Keep A, change one input and choose Compare with A. A is the saved configuration; B is the current one. The comparison table shows their parameters and readings.

Keep A is temporary: reloading the page clears it. Copy the case link to return to a configuration, or download a figure or report to keep a record. A screenshot alone does not establish conformality.

## Two further questions

<div class="learn-extensions"><section class="learn-extension-card"><div class="route-card-main"><h3><a class="route-entry" href="../examples/mobius-lab.html">Can three point pairs determine a map?</a></h3><p>The Möbius lab connects ordered point correspondences, poles and inverse recovery. Start after the disk-to-half-plane example.</p><span class="route-card-action">Open the Möbius lab <span aria-hidden="true">↗</span></span></div><details class="route-card-details"><summary>Before exploring</summary><a href="../examples/disk-to-halfplane.html">Start with Cayley</a></details></section><section class="learn-extension-card"><div class="route-card-main"><h3><a class="route-entry" href="../examples/riemann-torus.html">How can two torus points share one image?</a></h3><p>The Riemann surface example connects identified square edges, periods and a two-to-one elliptic map. Read the torus notation before exploring its branch points.</p><span class="route-card-action">Explore the Riemann surface <span aria-hidden="true">↗</span></span></div><details class="route-card-details"><summary>Before exploring</summary><a href="notation.md#square-torus-and-elliptic-function">Read the torus notation</a></details></section></div>

## Choose your next step

<nav class="learn-next" aria-label="Further exploration">
<a href="../examples/index.html">Browse all eighteen experiments</a>
<a href="notation.md">Understand the mathematical notation</a>
<a href="exercises.md">Choose from the ten exercises</a>
<a href="thesis-guide.md">Follow the original thesis</a>
<a href="reproducibility.md">Reproduce a case with Python</a>
</nav>


## Explore conformal surface charts

[Three surface models, mathematical checks and scientific credits](surface-laboratory.md)
