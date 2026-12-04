# Reproduce the examples

Run commands from the repository root after installing the local checkout:

```bash
python -m pip install -e ".[dev]"
python examples/reader_checks.py
python -m pytest
ruff check .
ruff format --check .
python -m mypy
```

The Python package targets Python 3.10 or later. Core dependencies are
NumPy, SciPy and Matplotlib as declared in `pyproject.toml`. Figure and
JPEG-tile generators using Pillow need that package available as well;
Matplotlib installs it as a dependency. The browser-math verifier below
additionally needs Node.js. The reader exercises themselves do not.

## Regenerate assets

| Command | Output or purpose |
| --- | --- |
| `python examples/group_p.py` | Static Group P figure |
| `python examples/schwarz_christoffel_square.py` | Fixed SC square figure |
| `python examples/lunar_mercator.py` | Lunar crop, cubic image, scale and reference markers |
| `python examples/peirce_hemisphere.py` | Hemisphere disk/square figure |
| `python examples/peirce_global.py` | Global structural graticule |
| `python examples/peirce_mosaic.py` | Global imagery and relative-scale figure |
| `python examples/peirce_tessellation.py` | Mercator, one tile and joined tiles |
| `python examples/lunar_thesis_outlines.py` | Archived planar comparison and registered Peirce overlay |
| `python examples/lunar_thesis_outlines.py --interactive` | Browser tracing data and globe, Mercator and Peirce JPEG tiles |
| `python examples/peirce_atlas.py` | Atlas graticule data and scale PNG |
| `python examples/reader_checks.py --exercise E6` | One exercise's numerical checkpoints |
| `python examples/reader_checks.py --json` | All exercise checkpoints as JSON on stdout |
| `python scripts/verify_browser_math.py` | JavaScript/Python map comparison and a derivative-based scale check |

For unattended figure generation, set `MPLBACKEND=Agg` in the environment.
The supplied lunar source rasters make these commands usable offline.
Recovering the archival vectors again with
`python scripts/recover_lunar_outlines.py` additionally needs Poppler tools
on the path and uses the supplied thesis PDF.

## Keep the HTML dependencies together

Resource names in the table are grouped under examples/assets/js/ and examples/assets/images/. Copy the complete examples folder; do not flatten these subfolders. Shared interface files are supplied by the complete site build.

Open [the gallery](../examples/index.html) from a complete checkout.

| Page | Local dependencies beyond its HTML |
| --- | --- |
| Group P, square, Cayley, exponential, object reveal | None for the interactive drawing |
| Curves and tangents | `plot-panel.js` |
| Möbius laboratory | `mobius-model.js`, `mobius-lab.js`, `plot-panel.js` |
| Sensor sensitivity | `sensor-sensitivity-model.js`, `sensor-sensitivity.js` |
| Square torus | `riemann-torus-math.js`, `riemann-torus.js` |
| SC square | `sc-square.js` |
| SC heat problem | `sc-square.js`, `plot-panel.js` |
| Lunar thesis tracing | `lunar-thesis-data.js`, `lunar-thesis-globe.jpg`, `lunar-thesis-mercator.jpg`, `lunar-thesis-tile.jpg` |
| Unified Peirce atlas | `sc-square.js`, `peirce-map.js`, `plot-panel.js`, `peirce-atlas-data.js`, `peirce-scale-tile.png`, `lunar-thesis-tile.jpg` |

The heat and atlas pages use shared numerical scripts so their SC formula
has one browser implementation. Their plots are sampled displays; the
Python tests and browser-math comparison assess mathematical behavior.
The atlas uses a fixed central meridian of zero. Its markers are global
geographic references; the separate thesis-tracing registration remains
approximate.

## Share, compare and export a case

The public experiments can copy a link containing the inputs, selected display mode and model record. Triangle vertices and torus period lifts are included. Opening a compatible link restores that case; invalid or incompatible records are rejected. An explicit English or Spanish path takes precedence over a previously stored language preference.

Keep A stores a snapshot for the current visit. Once opened, the A/B table updates while you edit B and shows numerical differences for compatible scalar readings. The language selector carries your current valid configuration, including edits made after opening a shared link. CSV exports include the model record and case link. The sensitivity CSV is a rectangular table with one header and 81 samples, explicit units in column names and geometry metadata; its first sample includes the case URL. Figure downloads combine the visible canvases with input values and readings. The sensitivity curve is rendered at export resolution; the other canvases preserve their plotted resolution and are not vector reconstructions.

Download report saves a plain-text account of the question, current inputs and readings, model record, reproduction link and reference notes. If A is kept, the report also includes its readings, its link and the differences B − A. Python snippets use the current B inputs where supported. Readings retain the precision shown on screen; the checkpoint describes the model rather than independently verifying the exported run. Download the PNG separately to accompany the report.

No account or server storage is used. Keep A is cleared when the page is reloaded; use the case link or export to retain a result. Static explanations remain readable without JavaScript. Interactive tools require JavaScript, and a blocked clipboard falls back to a selectable case link.

Model records identify the formula and state schema, not a physical calibration or a Git commit. When a model convention changes, update its record in web/landing/studies.json so an older case cannot silently use incompatible assumptions. Record the repository commit separately for a publication.

The sensor sweep uses gap and width in millimeters, length in millimeters and capacitance in picofarads. It fixes the vacuum permittivity to 8.8541878128 × 10⁻¹² F/m, matching the original browser sensor. Different CODATA editions used by SciPy can change the final digits. Sensitivity is a centered finite difference with relative step 10⁻⁴; it is not a detection limit.

Available now: fixed-map demonstrations, the ideal electronics models, case comparison and the homogeneous sensor sweep. General polygon solvers, spatial dielectric sensing and manufactured-device validation remain future work. Python snippets are shown only for computations supported by the current Python code; the remaining cases link their reference and reproduction notes.

Select a gap directly on the sensitivity curve, or focus it and use the left/right arrows, Home and End. Shift plus an arrow takes a larger step. The dashed tangent represents the local derivative at the selected geometry, not a line fitted to the full sweep.

## Report a result

For the public site and offline HTML companion, install `.[site]` and run
`python scripts/build_pages.py`. The [publishing guide](publishing.md)
documents the output, link validation and GitHub Pages workflow.

State the command, Python and dependency versions, selected inputs,
coordinate units and observed error. A numerical checkpoint tolerance is
not a measurement uncertainty. Record new results in the relevant model
notes and summarize completed changes in [the development log](development-log.md).
Future proposals belong in [future work](future-work.md), with an explicit
reference calculation and acceptance criterion.
