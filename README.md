# PyConformal

[![CI](https://github.com/cavegap/pyconformal-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/cavegap/pyconformal-engine/actions/workflows/ci.yml)

Explore complex analysis, ideal field models and map distortion through interactive experiments and reproducible Python calculations.

[Open the public laboratory](https://cavegap.github.io/pyconformal-engine/) · [Browse the experiments](examples/index.html) · [Read the documentation](docs/README.md)

## Web laboratory and Python library

PyConformal is the interactive website, conceived and developed by Cesar A. Vega Penagos. PyConformal Engine is the Python library in this repository. The website introduces the experiments; the library, figure generators and tests let you reproduce and extend the supported calculations.

The project builds on the 2015 thesis by Cesar A. Vega Penagos and Hernan A. Olivero Zapata, advised by Juan Pablo Yáñez Puentes. New software and applications are identified separately from historical reconstructions.

## Choose a question

| Explore | Start here |
| --- | --- |
| Angles, orientation and local derivatives | [Group P](examples/group-p.html) · [Curves and tangents](examples/conformal-angle.html) |
| Coordinate changes and inverses | [Three-point Möbius laboratory](examples/mobius-lab.html) |
| Ideal fields and electronics | [Steady heat](examples/schwarz-christoffel-heat.html) · [Sensor sensitivity](examples/sensor-sensitivity.html) |
| Lunar maps and distortion | [Peirce atlas](examples/peirce-atlas.html) |
| Periods and paired points | [Square, torus and Riemann sphere](examples/riemann-torus.html) |

The fifteen interactive cases support case links, A/B comparison and figure, CSV and study-report exports. Technical notes state conventions, model limits and reference checks.

## Run the Python code

Use Python 3.10 or later. From the repository root:

```bash
python -m venv .venv
# PowerShell: .\.venv\Scripts\Activate.ps1
# Bash/zsh: source .venv/bin/activate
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

[Development and contribution guide](https://github.com/cavegap/pyconformal-engine/blob/main/CONTRIBUTING.md)

## Status and limits

Research preview, version 0.1.0a1. Implemented calculations include linear transformations, Möbius maps, the exponential map, a fixed Schwarz–Christoffel square and ideal coplanar electronics. The browser also explores a square torus and lunar projections. General polygon solving, spatial dielectric sensing and physical-device calibration remain future work.

[Model scope and attribution](docs/sources-and-scope.md) · [Planned work](ROADMAP.md) · [Citation metadata](CITATION.cff) · [Security reporting](SECURITY.md) · [MIT license](LICENSE)
