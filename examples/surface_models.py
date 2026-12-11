"""Generate the three Python surface experiments and export the folded mesh.

Run from the repository root:
    python examples/surface_models.py --output-dir OUTPUT
All coordinates are normalized; no anatomical or measured data are used.
"""

from __future__ import annotations

import argparse
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

from pyconformal.surfaces import (
    catenoid,
    catenoid_properties,
    cylinder_chart,
    flatten_folded_patch,
    folded_patch,
    stereographic_chart,
)


def main() -> None:
    """Save three figures, vertex UVs, triangle diagnostics and a summary."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).parent / "assets/images")
    parser.add_argument("--amplitude", type=float, default=1)
    args = parser.parse_args()
    output = args.output_dir
    output.mkdir(parents=True, exist_ok=True)
    teal, gold = "#17675b", "#ba7423"
    plt.rcParams.update({"font.size": 11, "axes.labelcolor": "#193c47"})

    b = 0.7
    us, vs = np.linspace(0, 2 * np.pi, 65), np.linspace(-b, b, 33)
    points = np.array([[catenoid(u, v, b) for u in us] for v in vs])
    figure = plt.figure(figsize=(11, 4.7))
    chart, surface = figure.add_subplot(121), figure.add_subplot(122, projection="3d")
    for u in us[::8]:
        chart.plot([u, u], [-b, b], color=teal, alpha=0.4)
    for v in vs[::4]:
        chart.plot([0, 2 * np.pi], [v, v], color=teal, alpha=0.4)
    chart.scatter([1], [0.2], color=gold, s=65, zorder=3)
    chart.annotate("P", (1, 0.2), xytext=(7, 7), textcoords="offset points")
    chart.set(xlabel="u (radians)", ylabel="v", title="Parameter chart: 0 ≤ u ≤ 2π, −b ≤ v ≤ b")  # noqa: RUF001 — mathematical notation
    surface.plot_surface(points[:, :, 0], points[:, :, 1], points[:, :, 2], color=teal, alpha=0.65)
    for v in [-b, b]:
        ring = np.array([catenoid(u, v, b) for u in us])
        surface.plot(*ring.T, color=gold, lw=2)
    p = catenoid(1, 0.2, b)
    surface.computed_zorder = False
    surface.scatter(*p, color=gold, s=65, edgecolor="white", depthshade=False, zorder=10)
    surface.text(*p, " P", zorder=11)
    surface.set(
        xlabel="x/R", ylabel="y/R", zlabel="z/R", title="Catenoid with unit-radius boundary rings"
    )
    surface.set_box_aspect((2, 2, 2 * b / np.cosh(b)))
    surface.view_init(elev=20, azim=55)
    props = catenoid_properties(b)
    figure.suptitle("Conformal catenoid chart — normalized equilibrium model")
    figure.text(
        0.5,
        0.015,
        f"b={b:g}; ring separation={props.separation:.5f}; "
        f"area / two disks={props.area_ratio:.5f}; locally stable={props.stable}",
        ha="center",
        fontsize=10,
    )
    figure.tight_layout(rect=(0, 0.06, 1, 0.94))
    figure.savefig(output / "python-catenoid.png", dpi=180)
    plt.close(figure)

    axis = np.linspace(-1.2, 1.2, 33)
    figure = plt.figure(figsize=(13, 4.5))
    chart = figure.add_subplot(131)
    for u in axis[::4]:
        chart.plot([u, u], [-1.2, 1.2], color=teal, alpha=0.4)
        chart.plot([-1.2, 1.2], [u, u], color=teal, alpha=0.4)
    chart.scatter([0.4], [0.3], color=gold, s=50)
    chart.annotate("P", (0.4, 0.3), xytext=(7, 7), textcoords="offset points")
    chart.set(xlabel="u", ylabel="v", title="Finite planar chart")
    chart.set_aspect("equal")
    for i, (function, title) in enumerate(
        [
            (stereographic_chart, "Unit sphere: inverse stereographic"),
            (cylinder_chart, "Unit cylinder: periodic u"),
        ],
        start=2,
    ):
        ax = figure.add_subplot(1, 3, i, projection="3d")
        mesh = np.array([[function(u, v) for u in axis] for v in axis])
        ax.plot_surface(
            mesh[:, :, 0],
            mesh[:, :, 1],
            mesh[:, :, 2],
            color=teal,
            alpha=0.7,
            edgecolor="#ffffff44",
            linewidth=0.25,
        )
        p = function(0.4, 0.3)
        ax.computed_zorder = False
        ax.scatter(*p, color=gold, s=70, edgecolor="white", depthshade=False, zorder=10)
        ax.text(*p, " P′", zorder=11)  # noqa: RUF001 — mathematical notation
        ax.set(xlabel="x", ylabel="y", zlabel="z", title=title)
        ax.set_box_aspect((1, 1, 1))
        ax.view_init(elev=20, azim=40)
    figure.suptitle("Same finite chart; different intrinsic length and area scales")
    figure.text(
        0.5,
        0.015,
        "The square covers part of the sphere and part of the cylinder; "
        "the cylinder seam has period 2π.",
        ha="center",
        fontsize=10,
    )
    figure.tight_layout(rect=(0, 0.06, 1, 0.94))
    figure.savefig(output / "python-texture-charts.png", dpi=180)
    plt.close(figure)

    vertices, triangles = folded_patch(args.amplitude)
    result = flatten_folded_patch(args.amplitude)
    figure = plt.figure(figsize=(11, 4.8))
    source = figure.add_subplot(121, projection="3d")
    target = figure.add_subplot(122)
    source.plot_trisurf(
        vertices[:, 0],
        vertices[:, 1],
        vertices[:, 2],
        triangles=triangles,
        color=teal,
        edgecolor="#ffffff88",
        linewidth=0.35,
        alpha=0.8,
    )
    source.set(xlabel="x", ylabel="y", zlabel="z", title="Synthetic folded patch (225 vertices)")
    source.set_box_aspect((2, 2, max(float(np.ptp(vertices[:, 2])), 0.25)))
    colored = target.tripcolor(
        result.uv[:, 0],
        result.uv[:, 1],
        triangles,
        facecolors=result.dilatation,
        shading="flat",
        cmap="YlOrRd",
        vmin=1,
        vmax=max(1.01, result.worst),
    )
    target.triplot(result.uv[:, 0], result.uv[:, 1], triangles, color="#293d4655", lw=0.35)
    target.scatter([0, 1], [0, 0], color=teal, s=35, zorder=4)
    target.set(xlabel="U", ylabel="V", title="LSCM fit: two fixed boundary vertices")
    target.set_aspect("equal")
    figure.colorbar(colored, ax=target, label="K = σmax / σmin", shrink=0.85)  # noqa: RUF001 — mathematical notation
    figure.suptitle("Least-squares conformal flattening — small synthetic mesh")
    figure.text(
        0.5,
        0.015,
        f"amplitude={args.amplitude:g}; reversed triangles={result.flips}; "
        f"CR energy={result.energy:.3e}; stationarity residual={result.residual:.3e}",
        ha="center",
        fontsize=10,
    )
    figure.tight_layout(rect=(0, 0.06, 1, 0.94))
    figure.savefig(output / "python-folded-patch.png", dpi=180)
    plt.close(figure)
    np.savetxt(
        output / "python-folded-vertices.csv",
        np.column_stack([vertices, result.uv]),
        delimiter=",",
        header="x,y,z,U,V",
        comments="",
    )
    np.savetxt(
        output / "python-folded-triangles.csv",
        np.column_stack([triangles, result.dilatation, result.signed_area_ratio]),
        delimiter=",",
        header="i,j,k,K,signed_area_ratio",
        comments="",
        fmt=["%d", "%d", "%d", "%.16g", "%.16g"],
    )
    print(f"Saved three surface figures and two mesh CSVs to {output.resolve()}")
    print(f"LSCM: Kmax={result.worst:.8g}, flips={result.flips}, residual={result.residual:.3e}")


if __name__ == "__main__":
    main()
