# Reproduce the examples

Choose what you want to repeat: a browser configuration, a Python calculation or the complete website. You do not need the developer tools for every route.

<nav class="repro-entry" aria-label="Reproduction routes">
<a href="#share-compare-and-export-a-case"><strong>Keep a browser case</strong><span>No installation: copy inputs and export a record.</span></a>
<a href="#prepare-your-python-environment"><strong>Repeat a calculation</strong><span>Prepare Python, run a reference and locate its output.</span></a>
<a href="#run-the-website-locally"><strong>Run the website locally</strong><span>Build the pages and serve them over local HTTP.</span></a>
</nav>

## Share, compare and export a case

Open an experiment and choose its inputs. Keep A preserves a comparison during this visit; Compare with A compares it with the current case B.

Copy the case link and reopen it. Check that the inputs and selected view are restored. Keep A itself is cleared when the page is reloaded.

Download the report and the figure separately. Save the CSV when you need numerical data; the sensitivity CSV includes the full 81-sample sweep.

Expected result: a compatible case link restores the configuration. The report records inputs and displayed readings; it does not independently verify the exported run or establish experimental accuracy.

[Choose an experiment](../examples/index.html)

## Prepare your Python environment

Use Python 3.10 or later for the numerical library. Get the repository with Git, or download and extract its ZIP from GitHub. If you already have it, open a terminal in that folder and skip the clone command.

```bash
git clone https://github.com/cavegap/pyconformal-engine.git
cd pyconformal-engine
```

Create an isolated environment from the repository root. That folder contains pyproject.toml, examples and scripts. All later commands run from there.

```bash
python -m venv .venv
```

### Activate it in PowerShell

```powershell
.\.venv\Scripts\Activate.ps1
```

### Activate it in Bash or zsh

```bash
source .venv/bin/activate
```

Use only the activation command for your shell. If PowerShell blocks activation, call the environment interpreter directly instead of changing execution policy:

```powershell
.\.venv\Scripts\python.exe -m pip install -e .
```

With the environment activated, install the numerical library:

```bash
python -m pip install -e .
```

This installs the declared NumPy, SciPy and Matplotlib dependencies. Pillow, used for image generation, comes through Matplotlib. You do not need Node.js or the developer extras to run the reader checkpoints.

## Complete a first numerical check

[Explore the square-plate case first](../examples/schwarz-christoffel-heat.html)

Select Center in the browser: both temperature readings should be 60 °C. Then select Hot corner: the reference is 100 °C. The Python command below checks five fixed reference points for this model.

```bash
python examples/reader_checks.py --exercise E6
```

Expected final line:

```text
5/5 numerical checkpoints passed.
```

These checkpoints test the fixed reference problem, not an arbitrary case link. To repeat your current configuration in Python, use the experiment's Python snippet where available and keep the same inputs, units and model assumptions.

[Read the E6 reference calculation](exercise-solutions.md#e6)

Check all ten exercises, or export their checkpoints as JSON:

```bash
python examples/reader_checks.py
python examples/reader_checks.py --json
```

## Reproduce an application in Python

After preparing the environment, choose one calculation below. The commands describe the checkout used to build this site; an older checkout or separately installed package can have different capabilities even with the same package version. Record the Git revision and local changes.

<div class="repro-models">
<section class="repro-asset"><h3>Ideal sensor pilot</h3><pre><code class="language-bash">python examples/capacitive_sensor_pilot.py</code></pre><p>Expect 1.210915 pF at 0.25 mm and 1.009733 pF at 0.50 mm for the default geometry. Measured values remain blank.</p><ul><li><code>examples/output/sensor-pilot/predictions.csv</code></li><li><code>examples/output/sensor-pilot/measurements-template.csv</code></li><li><code>examples/output/sensor-pilot/metadata.json</code></li></ul><a class="repro-model-link" href="sensor-pilot.md">Inputs, units and validation protocol</a></section>
<section class="repro-asset"><h3>Square torus</h3><pre><code class="language-bash">python examples/riemann_torus.py --output-dir examples/output/torus</code></pre><p>Expect one figure and 121 coordinate rows. At the default point, the sphere image has unit norm; the elliptic map identifies a generic pair of torus points.</p><ul><li><code>examples/output/torus/python-square-torus.png</code></li><li><code>examples/output/torus/python-square-torus.csv</code></li></ul><a class="repro-model-link" href="local-and-global.md#python-calculations-and-exports">Torus conventions and Python API</a></section>
<section class="repro-asset"><h3>Surface charts and LSCM</h3><pre><code class="language-bash">python examples/surface_models.py --output-dir examples/output/surfaces</code></pre><p>Expect three figures and two mesh tables in examples/output/surfaces. At fold amplitude 1, Kmax is approximately 1.25794 with no reversed triangles in this synthetic reference.</p><ul><li><code>python-catenoid.png</code></li><li><code>python-texture-charts.png</code></li><li><code>python-folded-patch.png</code></li><li><code>python-folded-vertices.csv</code></li><li><code>python-folded-triangles.csv</code></li></ul><a class="repro-model-link" href="surface-laboratory.md#python-calculations-and-exports">Surface model records and limitations</a></section>
</div>

The specified output folders keep generated files apart from sources. Repeating a command replaces files with the same names. Save edited figures elsewhere first. A PNG is a rendered view; the CSV contains the numerical coordinates or predictions for analysis.

[Choose a problem before running a calculation](applications.md)

## Regenerate assets

Start with one figure. These commands write to the paths shown and replace an existing generated asset at that path. Keep any manually edited figure elsewhere before regenerating it.

<div class="repro-assets">
<section class="repro-asset"><h3>Group P figure</h3><pre><code class="language-bash">python examples/group_p.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/group_p.png</code></li></ul></section>
<section class="repro-asset"><h3>SC square figure</h3><pre><code class="language-bash">python examples/schwarz_christoffel_square.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/schwarz_christoffel_square.png</code></li></ul></section>
<section class="repro-asset"><h3>Lunar cubic crop</h3><pre><code class="language-bash">python examples/lunar_mercator.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/lunar_mercator.png</code></li></ul></section>
<section class="repro-asset"><h3>Northern hemisphere</h3><pre><code class="language-bash">python examples/peirce_hemisphere.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/peirce_hemisphere.png</code></li></ul></section>
<section class="repro-asset"><h3>Global graticule</h3><pre><code class="language-bash">python examples/peirce_global.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/peirce_global.png</code></li></ul></section>
<section class="repro-asset"><h3>Lunar mosaic</h3><pre><code class="language-bash">python examples/peirce_mosaic.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/peirce_mosaic.png</code></li></ul></section>
<section class="repro-asset"><h3>Joined lunar tiles</h3><pre><code class="language-bash">python examples/peirce_tessellation.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/peirce_tessellation.png</code></li></ul></section>
<section class="repro-asset"><h3>Historical outlines</h3><pre><code class="language-bash">python examples/lunar_thesis_outlines.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/images/lunar_thesis_outlines.png</code></li><li><code>examples/assets/images/lunar_thesis_peirce.png</code></li></ul></section>
<section class="repro-asset"><h3>Interactive tracing data</h3><pre><code class="language-bash">python examples/lunar_thesis_outlines.py --interactive</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/js/lunar-thesis-data.js</code></li><li><code>examples/assets/images/lunar-thesis-tile.jpg</code></li><li><code>examples/assets/images/lunar-thesis-mercator.jpg</code></li><li><code>examples/assets/images/lunar-thesis-globe.jpg</code></li></ul></section>
<section class="repro-asset"><h3>Atlas data and scale</h3><pre><code class="language-bash">python examples/peirce_atlas.py</code></pre><p><strong>Output</strong></p>
<ul><li><code>examples/assets/js/peirce-atlas-data.js</code></li><li><code>examples/assets/images/peirce-scale-tile.png</code></li></ul></section>
</div>

Expected result for the Group P command: group_p.png is saved in examples/assets/images. A plotting window may also open; close it to return to the terminal. To generate figures without a window, set the Matplotlib backend before running the chosen command.

### PowerShell: generate without a window

```powershell
$env:MPLBACKEND='Agg'
python examples/group_p.py
```

### Bash or zsh: generate without a window

```bash
MPLBACKEND=Agg python examples/group_p.py
```

The supplied lunar rasters allow figure generation offline after dependencies are installed. Recovering the archival vectors from the supplied thesis PDF also needs Poppler tools on the system path.

```bash
python scripts/recover_lunar_outlines.py
```

## Run the website locally

For the hash-verified website environment below, use Python 3.11 or later in your virtual environment. The numerical library still supports Python 3.10; the publishing guide explains that version's compatible site extra.

```bash
python -m pip install --require-hashes -r requirements/site.txt
python scripts/build_pages.py
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Expected result: the builder reports the generated pages and validated links. While the server command remains running, open the local address below. Stop it with Ctrl+C when finished.

Open the local website on port 8000

```text
http://127.0.0.1:8000
```

Serve the built site over HTTP rather than opening its HTML files directly: image-based animations need to read image pixels. Keep the complete site folder with its subfolders. After editing sources, rebuild; site is generated output.

If port 8000 is busy, choose another port in the server command and use the same port in the browser address. If Python cannot find an examples script, return to the repository root. If an import fails, check that installation and execution use the same environment interpreter.

[Website build and publication details](publishing.md)

## Developer checks

Use this optional route when changing code. Install the developer extras in the activated environment, then run the checks. These tools are not required just to save a browser case or generate a figure.

```bash
python -m pip install -e ".[dev]"
python -m pytest
python -m ruff check .
python -m ruff format --check .
python -m mypy
```

For the JavaScript/Python map comparison, also install Node.js. This check compares coordinates and a derivative-based scale against Python references; it is not a browser interaction test or a physical measurement.

```bash
python scripts/verify_browser_math.py
```

Acceptance criteria: maximum coordinate error at most 1e-9 for the SC square and Peirce samples; maximum relative scale error at most 1e-7 for four derivative references. The script exits with an error if a threshold is exceeded.

## Check the Python and browser models

These checks require Node.js in addition to Python. The torus comparison uses Jacobi identities in Python and a theta series in the browser; the synthetic LSCM fit uses sparse LSQR in Python and PCG in the browser. They share model conventions and procedural geometry, so agreement is not full independence of the mathematical model.

```bash
python scripts/verify_surface_browser_math.py
node scripts/check_surface_models.cjs
```

The cross-language script exits with an error above its limits: 2e-12 for the torus value and sphere coordinates, 2e-11 for its derivative, 2e-14 for analytic charts, 2e-8 for folded UV coordinates, 2e-7 for triangle dilatation and 1e-10 for LSCM energy. These are numerical comparison tolerances in the stated normalized coordinates, not physical uncertainty.

### Independent ideal sensor comparison

```bash
python examples/verify_coplanar_sensor.py
```

This script prints boundary-element differences at 24, 48, 96 and 192 panels per strip for five gap-to-width ratios in air. The expected maximum relative difference at 192 panels is about 6.27e-5, or 0.00627%. Inspect the refinement trend: the script reports the differences rather than enforcing a pass threshold. It does not compare a fabricated sensor or a multilayer substrate.

[Read model evidence and its limits](sources-and-scope.md#evidence-and-validation)

## Keep the HTML dependencies together

Keep the complete checkout or the complete built website when using these examples offline. The table lists direct local JavaScript references in each source HTML; it is not a minimal download manifest.

Keep the CSS, numerical data and images as well. The heat example uses assets/css/square-heat.css, and lunar pages load local data and image tiles. The Applications page reuses gallery scenes and their numerical kernels; copy the complete built site rather than only that HTML file. Do not flatten the assets subfolders. Shared language and case tools are added by the website build.

[Open the gallery](../examples/index.html) through the local HTTP server described above.

<!-- example-scripts:start -->
| Page | Direct local scripts |
| --- | --- |
| [Group P](../examples/group-p.html) | `assets/js/plot-panel.js` |
| [Curves and tangents](../examples/conformal-angle.html) | `assets/js/plot-panel.js` |
| [The square map](../examples/square-map.html) | `assets/js/example-guide.js` |
| [The principal logarithm](../examples/object-reveal.html) | `assets/js/plot-panel.js`, `assets/js/example-guide.js` |
| [Disk to half-plane](../examples/disk-to-halfplane.html) | `assets/js/example-guide.js` |
| [The exponential map](../examples/exponential-map.html) | `assets/js/example-guide.js` |
| [Half-plane to square](../examples/schwarz-christoffel-square.html) | `assets/js/sc-square.js`, `assets/js/example-guide.js` |
| [Square plate and heat](../examples/schwarz-christoffel-heat.html) | `assets/js/sc-square.js`, `assets/js/plot-panel.js`, `assets/js/square-heat.js`, `assets/js/example-guide.js` |
| [Coplanar waveguide](../examples/coplanar-waveguide.html) | `assets/js/plot-panel.js`, `assets/js/example-guide.js` |
| [Capacitive sensor](../examples/coplanar-sensor.html) | `assets/js/plot-panel.js`, `assets/js/example-guide.js` |
| [Lunar atlas](../examples/peirce-atlas.html) | `assets/js/sc-square.js`, `assets/js/peirce-map.js`, `assets/js/plot-panel.js`, `assets/js/peirce-atlas-data.js`, `assets/js/example-guide.js` |
| [Lunar tracing](../examples/lunar-thesis-interactive.html) | `assets/js/plot-panel.js`, `assets/js/lunar-thesis-data.js`, `assets/js/example-guide.js` |
| [Square torus](../examples/riemann-torus.html) | `assets/js/riemann-torus-math.js`, `assets/js/riemann-torus.js` |
| [Sensor sensitivity](../examples/sensor-sensitivity.html) | `assets/js/sensor-sensitivity-model.js`, `assets/js/sensor-sensitivity.js`, `assets/js/example-guide.js` |
| [Möbius laboratory](../examples/mobius-lab.html) | `assets/js/mobius-model.js`, `assets/js/plot-panel.js`, `assets/js/mobius-lab.js` |
| [A soap film between two rings](../examples/catenoid.html) | `assets/js/surface-models.js`, `assets/js/surface-lab.js` |
| [A flat texture on a curved surface](../examples/surface-texture.html) | `assets/js/surface-models.js`, `assets/js/surface-lab.js` |
| [Unfolding a synthetic folded surface](../examples/cortical-flattening.html) | `assets/js/surface-models.js`, `assets/js/surface-lab.js` |
<!-- example-scripts:end -->

The inventory is checked against all eighteen HTML entry points by the site tests. After changing a script reference, regenerate it with the command below.

```bash
python scripts/example_dependencies.py --write
```

The heat and atlas pages use shared numerical scripts so their SC formula
has one browser implementation. Their plots are sampled displays; the
Python tests and browser-math comparison assess mathematical behavior.
The atlas uses a fixed central meridian of zero. Its markers are global
geographic references; the separate thesis-tracing registration remains
approximate.

[Peirce charts, inverse outputs and boundary copies](peirce-global.md#python-inverse-and-boundary-copies)

## Case records and model limits

The public experiments can copy a link containing the inputs, selected display mode and model record. Triangle vertices and torus period lifts are included. Opening a compatible link restores that case; invalid or incompatible records are rejected. An explicit English or Spanish path takes precedence over a previously stored language preference.

Keep A stores a snapshot for the current visit. Once opened, the A/B table updates while you edit B and shows numerical differences for compatible scalar readings. The language selector carries your current valid configuration, including edits made after opening a shared link. CSV exports include the model record and case link. The sensitivity CSV is a rectangular table with one header and 81 samples, explicit units in column names and geometry metadata; its first sample includes the case URL. Figure downloads combine the visible canvases with input values and readings. The sensitivity curve is rendered at export resolution; the other canvases preserve their plotted resolution and are not vector reconstructions.

Download report saves a plain-text account of the question, current inputs and readings, model record, reproduction link and reference notes. If A is kept, the report also includes its readings, its link and the differences B − A. Python snippets use the current B inputs where supported. Readings retain the precision shown on screen; the checkpoint describes the model rather than independently verifying the exported run. Download the PNG separately to accompany the report.

No account or server storage is used. Keep A is cleared when the page is reloaded; use the case link or export to retain a result. Static explanations remain readable without JavaScript. Interactive tools require JavaScript, and a blocked clipboard falls back to a selectable case link.

Model records identify the formula and state schema, not a physical calibration or a Git commit. When a model convention changes, update its record in web/landing/studies.json so an older case cannot silently use incompatible assumptions. Record the repository commit separately for a publication.

The sensor sweep uses gap and width in millimeters, length in millimeters and capacitance in picofarads. It fixes the vacuum permittivity to 8.8541878128 × 10⁻¹² F/m, matching the original browser sensor. Different CODATA editions used by SciPy can change the final digits. Sensitivity is a centered finite difference with relative step 10⁻⁴; it is not a detection limit.

Available now: fixed-map demonstrations, ideal electronics, case comparison, the sensor pilot, the square-torus Python map and analytic/discrete surface models. A browser case link is not a universal Python input file: use the documented script arguments or API and preserve the same conventions. General polygon solvers, spatial dielectric sensing and manufactured-device validation remain future work.

Select a gap directly on the sensitivity curve, or focus it and use the left/right arrows, Home and End. Shift plus an arrow takes a larger step. The dashed tangent represents the local derivative at the selected geometry, not a line fitted to the full sweep.

## Report a result

Keep a small record beside each figure or CSV. Model identifiers describe formulas and state compatibility, not the exact repository revision or a physical calibration.

Use this template; replace each bracketed field with the information from your run:

```text
Case / question: [description]
Case URL: [copied link]
Model record: [identifier]
Repository commit: [git rev-parse HEAD]
Working tree changes: [git status --short]
Python version: [python --version]
Dependencies: [attached environment.txt]
Command: [exact command]
Inputs and units: [values]
Expected reference: [value and source]
Observed result: [value]
Absolute or relative error: [value and definition]
Numerical tolerance: [criterion]
Generated files: [paths]
Model assumptions and limits: [notes]
```

Capture the code revision, Python version and resolved package versions from the same environment used for the run:

```bash
git rev-parse HEAD
git status --short
python --version
python -m pip freeze > environment.txt
```

A dependency list documents the installed environment; it does not lock the operating system or guarantee bit-for-bit results on every machine. A numerical tolerance is not a measurement uncertainty. Record physical validation separately when it exists.

[Record completed project changes](development-log.md)

[Keep future proposals separate](future-work.md)

<script src="../web/landing/reproduce-tools.js" defer></script>
