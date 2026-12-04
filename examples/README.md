# Experiments and reproduction scripts

The HTML entry points stay in this folder. Their JavaScript, styles, images and datasets are grouped in assets/. Keep the complete folder when copying an experiment.

[Browse all fifteen interactive cases](index.html)

| Experiment | Reference notes |
| --- | --- |
| [Group P](group-p.html) | [Model and scope](../docs/thesis-guide.md) |
| [Curves and tangents](conformal-angle.html) | [Model and scope](../docs/notation.md) |
| [Square map](square-map.html) | [Model and scope](../docs/notation.md) |
| [Logarithmic house](object-reveal.html) | [Model and scope](../docs/notation.md) |
| [Disk to half-plane](disk-to-halfplane.html) | [Model and scope](../docs/notation.md) |
| [Möbius laboratory](mobius-lab.html) | [Model and scope](../docs/mobius-lab.md) |
| [Exponential map](exponential-map.html) | [Model and scope](../docs/notation.md) |
| [SC square](schwarz-christoffel-square.html) | [Model and scope](../docs/schwarz-christoffel-square.md) |
| [Steady heat](schwarz-christoffel-heat.html) | [Model and scope](../docs/square-heat.md) |
| [Coplanar waveguide](coplanar-waveguide.html) | [Model and scope](../docs/coplanar-waveguide.md) |
| [Capacitive sensor](coplanar-sensor.html) | [Model and scope](../docs/coplanar-sensor.md) |
| [Sensor sensitivity](sensor-sensitivity.html) | [Model and scope](../docs/coplanar-sensor.md) |
| [Peirce atlas](peirce-atlas.html) | [Model and scope](../docs/peirce-atlas.md) |
| [Lunar tracing](lunar-thesis-interactive.html) | [Model and scope](../docs/lunar-thesis-outlines.md) |
| [Square torus](riemann-torus.html) | [Model and scope](../docs/local-and-global.md) |

## Run from the repository root

```bash
python -m pip install -e .
python examples/group_p.py
python examples/sensor_sensitivity.py
python examples/reader_checks.py
```

Figure generators save to examples/assets/images/. The sensor script prints CSV to standard output. The numerical reader checkpoints do not require a browser.

[Complete reproduction commands](../docs/reproducibility.md)

## Build the complete website

Use the static builder to include the home page, shared tools, both languages and rendered mathematics. Serve the generated site over local HTTP for the lunar animations.

[Build and preview instructions](../docs/publishing.md)
