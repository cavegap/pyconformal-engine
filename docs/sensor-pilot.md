# Reproduce the ideal sensor pilot

Estimate how spacing and an illustrative manufacturing tolerance change capacitance. The script generates ideal predictions and a blank measurement worksheet; physical validation remains pending.

## Inputs and model

Use strip width w = 1 mm, length L = 20 mm, relative permittivity 3 and gaps g = 0.25 mm and 0.50 mm. The default script also includes the intermediate gap 0.375 mm.

$$
C^{\prime}=\varepsilon_0\varepsilon_r\frac{K(k^{\prime})}{K(k)},\quad k=\frac{g}{g+2w},\quad k^{\prime}=\sqrt{1-k^2},\quad C\approx LC^{\prime}.
$$

K denotes the complete elliptic integral with modulus k. The Python capacitance function returns F/m and accepts the same length unit for width and gap. Multiply by length in meters to obtain F. The pilot reports mm and pF. The separate electric-field function requires coordinates and dimensions in meters and returns V/m.

## Run from the repository root

[Prepare the Python environment first](reproducibility.md#prepare-your-python-environment)

```bash
python -m pip install -e .
python examples/capacitive_sensor_pilot.py
python examples/verify_coplanar_sensor.py
```

The pilot writes into examples/output/sensor-pilot. Use --output-dir to choose another folder and preserve earlier outputs before rerunning.

- `predictions.csv`: three gap cases, capacitance in pF and the gap-only tolerance envelope.
- `measurements-template.csv`: blank measured values plus specimen, geometry, frequency, instrument and uncertainty fields.
- `metadata.json`: inputs, units, assumptions, software versions and source hashes.

## Expected values and interpretation

At gaps 0.25 mm and 0.50 mm, expect approximately 1.210915 pF and 1.009733 pF: a decrease of about 16.6%. Varying only the first gap by ±0.025 mm gives approximately 1.182224–1.242951 pF. The interval excludes uncertainty in width, length, permittivity and the instrument; it is not a confidence interval.

The independent boundary-element comparison tests five gap-to-width ratios in air at four mesh resolutions. The documented maximum relative difference at 192 panels per strip is approximately 0.00627%. That is numerical agreement for the ideal cross-section, not an error bound for a physical device.

## Compare in the browser

Set the same width, length and permittivity in the interactive sensor. Save gap 0.25 mm as A, change it to 0.50 mm and compare. Export the figure and readings, then inspect predictions.csv. The right red electrode is at 1 V and the left blue electrode at 0 V; the drawn field-line density does not quantify field strength.

[Open the sensor](../examples/coplanar-sensor.html) · [Inspect sensitivity](../examples/sensor-sensitivity.html)

## Before interpreting measurements

Specify substrate layers, conductor dimensions and frequency; choose an independent model with matching assumptions. Define fixture correction, repeat measurements and uncertainty before collecting data. Keep raw observations separate from predictions and set the error criterion in advance. No physical measurements are supplied by this pilot.

[Derivation, references and numerical comparison](coplanar-sensor.md) · [Return to applications](applications.md)
