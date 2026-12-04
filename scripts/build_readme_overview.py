"""Generate the README's three mathematical views from reproducible models."""

from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap

from pyconformal.cartography import peirce_quincuncial

ROOT = Path(__file__).resolve().parents[1]
INK = "#0a4f3c"
PAPER = "#f8f1e3"
BLUE = "#397b91"
COPPER = "#bd6647"


def main() -> None:
    """Plot z squared, a harmonic square field and the Peirce graticule."""
    plt.switch_backend("Agg")
    plt.rcParams.update({"font.size": 12, "text.color": INK, "axes.labelcolor": INK})
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.5), layout="constrained")
    fig.set_facecolor(PAPER)
    for ax in axes:
        ax.set_facecolor("#fffdf7")
        ax.set_aspect("equal")
        ax.tick_params(colors=INK, labelsize=10)
        for spine in ax.spines.values():
            spine.set_edgecolor("#c9c5b1")
    samples = np.linspace(-1, 1, 401)
    for fixed in np.linspace(-1, 1, 9):
        for z, color in [(fixed + 1j * samples, INK), (samples + 1j * fixed, BLUE)]:
            w = z**2
            axes[0].plot(w.real, w.imag, color=color, linewidth=0.85, alpha=0.8)
    image = (0.6 + 0.4j) ** 2
    axes[0].scatter([image.real], [image.imag], color=COPPER, s=45, zorder=5)
    axes[0].annotate("$P' $", (image.real, image.imag), xytext=(8, 5), textcoords="offset points")
    axes[0].set(xlim=(-2.1, 2.1), ylim=(-2.1, 2.1), xlabel="Re w", ylabel="Im w")
    axes[0].set_title("Shapes · w = z²", fontsize=17, pad=15, color=INK)

    coordinate = np.linspace(-1, 1, 201)
    u, v = np.meshgrid(coordinate, coordinate)
    temperature = 60 + 40 * u * v
    colors = LinearSegmentedColormap.from_list("pyconformal_heat", [INK, PAPER, COPPER])
    field = axes[1].imshow(
        temperature, origin="lower", extent=(-1, 1, -1, 1), cmap=colors, vmin=20, vmax=100
    )
    axes[1].contour(
        u, v, temperature, levels=[30, 45, 75, 90], colors=INK, linewidths=0.65, alpha=0.7
    )
    axes[1].axhline(0, color=INK, linewidth=0.65, alpha=0.7)
    axes[1].axvline(0, color=INK, linewidth=0.65, alpha=0.7)
    axes[1].set(xlabel="u", ylabel="v", xticks=[-1, 0, 1], yticks=[-1, 0, 1])
    axes[1].set_title("Fields · T = 60 + 40uv", fontsize=17, pad=15, color=INK)
    bar = fig.colorbar(field, ax=axes[1], shrink=0.7, ticks=[20, 60, 100], pad=0.03)
    bar.set_label("°C", rotation=0, labelpad=12)

    def curve(longitudes: np.ndarray, latitudes: np.ndarray, color: str, width: float) -> None:
        points = np.array(
            [
                peirce_quincuncial(float(lon), float(lat))
                for lon, lat in zip(longitudes, latitudes, strict=True)
            ]
        )
        jumps = np.r_[False, np.abs(np.diff(points)) > 0.3]
        points[jumps] = complex(float("nan"), float("nan"))
        axes[2].plot(points.real, points.imag, color=color, linewidth=width)

    longitudes = np.linspace(-180, 180, 361)
    latitudes = np.linspace(-89.9, 89.9, 361)
    for latitude in [-60, -30, 0, 30, 60]:
        curve(longitudes, np.full_like(longitudes, latitude), BLUE, 2.2 if latitude == 0 else 0.8)
    for longitude in range(-180, 180, 30):
        curve(np.full_like(latitudes, longitude), latitudes, INK, 0.8)
    point = peirce_quincuncial(12, 25)
    axes[2].scatter([point.real], [point.imag], color=COPPER, s=45, zorder=5)
    axes[2].annotate("P", (point.real, point.imag), xytext=(7, 5), textcoords="offset points")
    axes[2].set(
        xlim=(-1.05, 1.05),
        ylim=(-1.05, 1.05),
        xticks=[-1, 0, 1],
        yticks=[-1, 0, 1],
        xlabel="Re w",
        ylabel="Im w",
    )
    axes[2].set_title("Maps · Peirce", fontsize=17, pad=15, color=INK)
    output = ROOT / "examples/assets/images/readme-overview.png"
    fig.savefig(output, dpi=150, facecolor=PAPER, bbox_inches="tight", pad_inches=0.18)
    plt.close(fig)
    print(output)


if __name__ == "__main__":
    main()
