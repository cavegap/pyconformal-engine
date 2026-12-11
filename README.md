# PyConformal

Explore complex analysis, ideal field models and map distortion through interactive experiments and reproducible Python calculations.

[Open the public laboratory](https://cavegap.github.io/pyconformal-engine/) · [Browse the experiments](https://cavegap.github.io/pyconformal-engine/examples/index.html) · [Read the documentation](docs/README.md)

[![A mapped complex grid, a square temperature field and a Peirce graticule show shapes, fields and maps.](examples/assets/images/readme-overview.png)](https://cavegap.github.io/pyconformal-engine/examples/index.html)

Three views of the mathematics you can explore: the square map, an ideal steady-temperature model and a global projection. These reproducible plots introduce the topics; the interactive laboratory supplies the controls and explanations.

## Choose a question

| Explore | Start here |
| --- | --- |
| Angles, orientation and local derivatives | [Group P](https://cavegap.github.io/pyconformal-engine/examples/group-p.html) · [Curves and tangents](https://cavegap.github.io/pyconformal-engine/examples/conformal-angle.html) |
| Coordinate changes and inverses | [Three-point Möbius laboratory](https://cavegap.github.io/pyconformal-engine/examples/mobius-lab.html) |
| Ideal fields and electronics | [Steady heat](https://cavegap.github.io/pyconformal-engine/examples/schwarz-christoffel-heat.html) · [Sensor sensitivity](https://cavegap.github.io/pyconformal-engine/examples/sensor-sensitivity.html) |
| Lunar maps and distortion | [Peirce atlas](https://cavegap.github.io/pyconformal-engine/examples/peirce-atlas.html) |
| Periods and paired points | [Square, torus and Riemann sphere](https://cavegap.github.io/pyconformal-engine/examples/riemann-torus.html) |
| Soap films, texture charts and folded surfaces | [Surface laboratory and scientific credits](docs/surface-laboratory.md) |

The eighteen interactive cases support case links, A/B comparison and figure, CSV and study-report exports. Technical notes state conventions, model limits and reference checks.

## Web laboratory and Python library

PyConformal is the interactive website. PyConformal Engine is the Python library in this repository. Explore a question in the browser, then use the implemented Python APIs, figure generators and reference checks to reproduce or extend its calculations.

## Run your first Python calculation

Use Python 3.10 or later. Clone the repository and enter its root, or download and extract its ZIP before opening a terminal there.

```bash
git clone https://github.com/cavegap/pyconformal-engine.git
cd pyconformal-engine
python -m venv .venv
```

Activate the environment with the command for your shell.

```powershell
# PowerShell
.\.venv\Scripts\Activate.ps1
```

```bash
# Bash / zsh
source .venv/bin/activate
```

If PowerShell blocks activation, invoke the environment interpreter directly; changing the execution policy is not required.

```powershell
.\.venv\Scripts\python.exe -m pip install -e .
```

With the environment active, install the library and run this calculation in Python.

```bash
python -m pip install -e .
```

```python
from pyconformal.mobius import Mobius, chordal_distance

infinity = complex(float("inf"), 0)
f = Mobius.from_three_points((1, 1j, -1), (0, 1, infinity))
z = 0.2 + 0.3j
print(f(z))
print(chordal_distance(f.inverse()(f(z)), z))
```

The mapped point is approximately 0.39215686 + 0.56862745i. The inverse round-trip chordal residual should be below 1e-12; its final floating-point digits may vary.

[Reproduction commands and reference data](docs/reproducibility.md)

## Preview the complete website

Use Python 3.11 or later for the hash-verified publication environment. Serve the generated site over local HTTP so image-based animations can read their pixels.

```bash
python -m pip install --require-hashes -r requirements/site.txt
python scripts/build_pages.py
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8000. Edit source files, then rebuild; site/ is generated and stays outside Git.

## Repository map

| Path | Purpose |
| --- | --- |
| `src/pyconformal/` | Installable Python library. |
| `examples/` | Stable HTML entry points and runnable Python examples. |
| `examples/assets/` | Browser scripts, styles, images and input data. |
| `web/` | Home page, shared interface, translations and publication allowlist. |
| `docs/` | Mathematical models, assumptions, references and reproduction guides. |
| `tests/` | Regression tests grouped by mathematical domain and website behavior. |
| `scripts/` | Build, browser checks, numerical comparisons and data recovery. |
| `research/` | Research references and independent validation evidence. |
| `design/` | Editable brand sources and logo kit. |
| `notebooks/` | Jupyter explorations. |
| `thesis/` | Original thesis and attribution. |
| `requirements/` | Hash-verified site build dependencies. |

## Status and limits

The Python package is a research preview, version 0.1.0a1. The web laboratory has its own version, 0.2.0-preview. These identify different components; a web update does not imply a new Python package release.

The square torus, analytic surface charts and synthetic LSCM fit now have Python APIs and runnable figure generators alongside their JavaScript interfaces. Independent numerical checks compare both implementations. General polygon solving, spatial dielectric sensing and physical-device calibration remain future work.

## Contribute

The contribution guide explains where to put code and assets, how to verify mathematical changes and which checks are required before publication.

[Development and contribution guide](https://github.com/cavegap/pyconformal-engine/blob/main/CONTRIBUTING.md)

[![CI](https://github.com/cavegap/pyconformal-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/cavegap/pyconformal-engine/actions/workflows/ci.yml)

## Project and academic sources

PyConformal was conceived and is developed by Cesar A. Vega Penagos.

The project builds on the 2015 thesis by Cesar A. Vega Penagos and Hernan A. Olivero Zapata, advised by Juan Pablo Yáñez Puentes. New software and applications are identified separately from historical reconstructions.

Cite the software for its implementation and the original sources for the mathematics or historical figures you use.

[Model scope and attribution](docs/sources-and-scope.md) · [Citation metadata](CITATION.cff) · [Planned work](ROADMAP.md) · [Security reporting](SECURITY.md) · [MIT license](LICENSE)
