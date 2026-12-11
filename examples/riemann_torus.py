"""Reproduce the square-torus map in Python; save a figure and a coordinate CSV.

Run from the repository root:
    python examples/riemann_torus.py --output-dir OUTPUT
"""

from __future__ import annotations

import argparse
import csv
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

from pyconformal.riemann import square_torus_map, square_torus_to_sphere, torus_embedding


def main() -> None:
    """Plot the paired points, the topological torus and their spherical image."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).parent / "assets/images")
    parser.add_argument("--u", type=float, default=0.23)
    parser.add_argument("--v", type=float, default=0.31)
    args = parser.parse_args()
    output = args.output_dir
    output.mkdir(parents=True, exist_ok=True)
    z = complex(args.u, args.v)
    image = square_torus_to_sphere(z)
    p = complex(z.real % 1, z.imag % 1)
    q = complex((-z.real) % 1, (-z.imag) % 1)
    teal, gold, purple = "#17675b", "#ba7423", "#73518c"
    plt.rcParams.update({"font.size": 11})
    figure = plt.figure(figsize=(13, 4.8))
    chart = figure.add_subplot(131)
    for x in np.linspace(0, 1, 11):
        chart.plot([x, x], [0, 1], color=teal, alpha=0.25)
        chart.plot([0, 1], [x, x], color=teal, alpha=0.25)
    for point, label, color in [(p, "P", gold), (q, "Q ≡ −P", purple)]:  # noqa: RUF001 — mathematical notation
        chart.scatter([point.real], [point.imag], s=65, color=color, zorder=3)
        chart.annotate(
            label, (point.real, point.imag), xytext=(6, 7), textcoords="offset points", color=color
        )
    chart.set(
        xlabel="Re z",
        ylabel="Im z",
        title="Flat chart: opposite sides identified",
        xlim=(-0.05, 1.05),
        ylim=(-0.05, 1.05),
    )
    chart.set_aspect("equal")
    torus = figure.add_subplot(132, projection="3d")
    grid = np.array(
        [
            [torus_embedding(complex(u, v)) for u in np.linspace(0, 1, 65)]
            for v in np.linspace(0, 1, 25)
        ]
    )
    torus.plot_wireframe(
        grid[:, :, 0],
        grid[:, :, 1],
        grid[:, :, 2],
        rstride=2,
        cstride=4,
        color=teal,
        alpha=0.4,
        lw=0.6,
    )
    for point, label, color in [(p, "P", gold), (q, "Q", purple)]:
        xyz = torus_embedding(point)
        torus.scatter(*xyz, s=50, color=color)
        torus.text(*xyz, " " + label)
    torus.set(xlabel="x", ylabel="y", zlabel="z", title="Topological illustration in 3D")
    torus.set_box_aspect((2.76, 2.76, 0.76))
    sphere = figure.add_subplot(133, projection="3d")
    longitude, latitude = np.meshgrid(
        np.linspace(0, 2 * np.pi, 37), np.linspace(-np.pi / 2, np.pi / 2, 19)
    )
    sphere.plot_wireframe(
        np.cos(latitude) * np.cos(longitude),
        np.cos(latitude) * np.sin(longitude),
        np.sin(latitude),
        rstride=2,
        cstride=3,
        color=teal,
        lw=0.45,
        alpha=0.3,
    )
    for xyz, label in [((0, 0, 1), "∞"), ((1, 0, 0), "+1"), ((-1, 0, 0), "−1"), ((0, 0, -1), "0")]:  # noqa: RUF001 — mathematical notation
        sphere.scatter(*xyz, s=18, color=purple)
        sphere.text(*xyz, " " + label, color=purple)
    sphere.scatter(*image, s=70, color=gold)
    sphere.text(*image, " F(P) = F(Q)", color=gold)
    sphere.set(xlabel="X", ylabel="Y", zlabel="Z", title="Riemann sphere: degree-two image")
    sphere.set_box_aspect((1, 1, 1))
    figure.suptitle("Square complex torus → Riemann sphere: F(z) = 2/sn²(2Kz | 1/2) − 1")  # noqa: RUF001 — mathematical notation
    figure.text(
        0.5,
        0.015,
        "Periods: 1 and i. Four branch points. "
        "The 3D torus illustration does not carry the flat chart metric.",
        ha="center",
        fontsize=10,
    )
    figure.tight_layout(rect=(0, 0.07, 1, 0.94))
    figure.savefig(output / "python-square-torus.png", dpi=180)
    plt.close(figure)
    with (output / "python-square-torus.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["u", "v", "F_real", "F_imag", "sphere_x", "sphere_y", "sphere_z"])
        for u in np.linspace(0, 1, 11):
            for v in np.linspace(0, 1, 11):
                value = square_torus_map(complex(u, v))
                writer.writerow(
                    [u, v, value.real, value.imag, *square_torus_to_sphere(complex(u, v))]
                )
    print(f"F({z}) = {square_torus_map(z)}; sphere = {image}")
    print(f"Saved square-torus figure and 121 coordinate rows to {output.resolve()}")


if __name__ == "__main__":
    main()
