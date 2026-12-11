"""Export an ideal sensor baseline, gap-tolerance envelope and blank measurement sheet."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import platform
from math import isfinite
from pathlib import Path

import numpy as np
import scipy

import pyconformal
from pyconformal.sc import coplanar_sensor_capacitance


def main() -> None:
    """Generate predictions and provenance without inventing physical measurements."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("examples/output/sensor-pilot"))
    parser.add_argument("--width-mm", type=float, default=1.0)
    parser.add_argument("--length-mm", type=float, default=20.0)
    parser.add_argument("--eps-r", type=float, default=3.0)
    parser.add_argument("--gaps-mm", type=float, nargs="+", default=[0.25, 0.375, 0.50])
    parser.add_argument("--gap-tolerance-mm", type=float, default=0.025)
    args = parser.parse_args()
    inputs = [args.width_mm, args.length_mm, args.eps_r, args.gap_tolerance_mm, *args.gaps_mm]
    if (
        not all(isfinite(value) for value in inputs)
        or args.width_mm <= 0
        or args.length_mm <= 0
        or args.eps_r < 1
        or args.gap_tolerance_mm < 0
        or min(args.gaps_mm) <= args.gap_tolerance_mm
    ):
        parser.error("Use finite positive dimensions, eps-r >= 1 and 0 <= tolerance < every gap.")

    def capacitance(gap_mm: float) -> float:
        """Convert F/m times length in meters to pF; width/gap share mm units."""
        return float(
            coplanar_sensor_capacitance(args.width_mm, gap_mm, args.eps_r) * args.length_mm * 1e9
        )

    rows = []
    for index, gap in enumerate(args.gaps_mm, 1):
        rows.append(
            {
                "case_id": f"gap-{index}",
                "width_mm": args.width_mm,
                "length_mm": args.length_mm,
                "eps_r": args.eps_r,
                "gap_mm": gap,
                "gap_tolerance_mm": args.gap_tolerance_mm,
                "predicted_pF": capacitance(gap),
                "gap_only_low_pF": capacitance(gap + args.gap_tolerance_mm),
                "gap_only_high_pF": capacitance(gap - args.gap_tolerance_mm),
            }
        )

    output: Path = args.output_dir
    output.mkdir(parents=True, exist_ok=True)
    with (output / "predictions.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    with (output / "measurements-template.csv").open("w", encoding="utf-8", newline="") as handle:
        measurement_writer = csv.writer(handle)
        measurement_writer.writerow(
            [
                "case_id",
                "nominal_gap_mm",
                "specimen_id",
                "actual_width_mm",
                "actual_gap_mm",
                "actual_length_mm",
                "substrate_stack",
                "frequency_Hz",
                "instrument",
                "fixture_correction",
                "repeat_index",
                "measured_pF",
                "uncertainty_pF",
                "uncertainty_basis",
                "notes",
            ]
        )
        for row in rows:
            measurement_writer.writerow([row["case_id"], row["gap_mm"], *([""] * 13)])
    package = Path(pyconformal.__file__).parent
    sources = {
        "examples/capacitive_sensor_pilot.py": Path(__file__),
        "src/pyconformal/sc/coplanar_sensor.py": package / "sc/coplanar_sensor.py",
        "src/pyconformal/sc/_coplanar.py": package / "sc/_coplanar.py",
    }
    metadata = {
        "schema": "pyconformal.ideal-sensor-pilot.v1",
        "versions": {
            "python": platform.python_version(),
            "pyconformal": pyconformal.__version__,
            "numpy": np.__version__,
            "scipy": scipy.__version__,
        },
        "source_sha256": {
            label: hashlib.sha256(path.read_bytes()).hexdigest() for label, path in sources.items()
        },
        "inputs": {
            "width_mm": args.width_mm,
            "length_mm": args.length_mm,
            "eps_r": args.eps_r,
            "gaps_mm": args.gaps_mm,
            "gap_tolerance_mm": args.gap_tolerance_mm,
        },
        "output_units": {"length": "mm", "capacitance": "pF"},
        "assumptions": [
            "Equal zero-thickness strips in a uniform dielectric.",
            "Two-dimensional cross-section; length multiplication omits end effects and leads.",
            "Tolerance interval varies gap alone and is not a confidence interval.",
            "No physical measurements are generated.",
        ],
    }
    (output / "metadata.json").write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
    for row in rows:
        print(f"gap={row['gap_mm']} mm: {row['predicted_pF']:.6f} pF")
    print(f"Saved {len(rows)} ideal cases and a blank measurement worksheet to {output}")


if __name__ == "__main__":
    main()
