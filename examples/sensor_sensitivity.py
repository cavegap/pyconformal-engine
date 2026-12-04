"""Print the reference homogeneous sensor sweep as gap_mm,capacitance_pF."""

from pyconformal.sc import coplanar_sensor_capacitance


def sensor_sweep(
    width: float = 1, minimum: float = 0.1, maximum: float = 2, length: float = 20, eps_r: float = 3
) -> list[tuple[float, float]]:
    """Return 81 uniform-gap samples; dimensions are millimeters, outputs pF."""
    from math import isfinite

    if (
        not all(isfinite(x) for x in (width, minimum, maximum, length, eps_r))
        or minimum <= 0
        or maximum <= minimum
        or length <= 0
    ):
        raise ValueError("Use finite positive dimensions and an increasing gap interval.")
    return [
        (
            gap := minimum + (maximum - minimum) * i / 80,
            coplanar_sensor_capacitance(width, gap, eps_r) * length * 1e9,
        )
        for i in range(81)
    ]


if __name__ == "__main__":
    print("gap_mm,capacitance_pF")
    for gap, capacitance in sensor_sweep():
        print(f"{gap:.12g},{capacitance:.12g}")
