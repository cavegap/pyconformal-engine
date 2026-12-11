# Global lunar graticule in Peirce's quincuncial projection

The northern hemisphere fills the central diamond. The four surrounding
triangles contain the southern hemisphere. The point marked **N** is the
north pole. Each **S** marks a copy of the same south pole across the map
cuts. Both halves of each outer edge represent the same southern meridian.
[Peirce, 1879](https://www.jstor.org/stable/10.2307/2369491) ·
[PROJ square convention](https://proj.org/en/stable/operations/projections/peirce_q.html)

![Global lunar graticule with a green northern diamond, four southern triangles, four craters and pole labels](../examples/assets/images/peirce_global.png)

Crater markers are catalog centers on the spherical graticule.
[Copernicus](https://planetarynames.wr.usgs.gov/Feature/1296) ·
[Jackson](https://planetarynames.wr.usgs.gov/Feature/2781) ·
[Tycho](https://planetarynames.wr.usgs.gov/Feature/6163) ·
[Tsiolkovskiy](https://planetarynames.wr.usgs.gov/Feature/6108)

## Assembly and boundary conventions

The [northern prototype](peirce-hemisphere.md) supplies a square map for
absolute latitude. For southern latitude, select the sector by relative
longitude and reflect its square coordinate across the corresponding
equatorial side. Multiplying by `(1 + i)/2` rotates and scales the result
so the outer tile is `[-1, 1] × [-1, 1]`.

The cuts start at equatorial longitudes `45° + 90°j` relative to the
central meridian. Each cut has two copies on one outer edge. The function
returns the copy from the sector immediately east of an exact cut.
The equator joins the two hemispheres along the interior diamond. Its
four vertices are the exceptional points of the projection, where the
ordinary local conformality of the map fails.

## Verification

Tests check the equator from both sides, paired edge limits, south-pole copies and central-meridian rotation. The recorded forward comparison of 10 December 2026 used pyproj 3.7.1 / PROJ 9.5.1 with the spherical square convention and central meridian zero.

`+proj=peirce_q +shape=square +lon_0=0 +R=1`

The normalization divisor is

$$
2R_F(0,1,2).
$$

The maximum normalized coordinate difference was 2.622e-8 across 432 global points. The northern comparison used 192 points and reached 3.339e-8 in its own chart. These are forward comparisons; neither they nor round trips establish independent inverse accuracy or execute the separate E2 research experiment.

```bash
python examples/peirce_global.py
python examples/peirce_global.py --compare-proj  # requires pyproj with PROJ 9+
```

```python
from pyconformal.cartography import peirce_quincuncial

w = peirce_quincuncial(longitude=-11.22, latitude=-43.30)
```

## Python inverse and boundary copies

The northern square and the global tile share the numeric bounds [-1,1] in each coordinate, but they are different charts. Write H for the northern output and P for the global output. For northern latitudes only:

$$
P=\frac{1+i}{2}H.
$$

The public inverse accepts global tile coordinates only. At longitude 45° and latitude 0° with central meridian zero, H is 1−i and P is 1. Passing the unconverted H to the inverse is not a domain error: that same number is a valid global south-pole corner. Preserve the chart identity with the coordinates.

```python
from pyconformal.cartography import (
    north_hemisphere_to_square,
    peirce_quincuncial_inverse,
)

H = north_hemisphere_to_square(45, 0)
P = H * (0.5 + 0.5j)
longitude, latitude = peirce_quincuncial_inverse(P)
print(longitude.shape, latitude.shape)  # () ()
print(longitude.item(), latitude.item())  # approximately 45, 0 degrees
```

A scalar inverse input returns two zero-dimensional float64 arrays, not two ordinary Python floats; use .item() for scalar values. Array inputs retain their shape. Longitude and latitude are returned in degrees.

Cuts and poles have geographically equivalent tile copies. The inverse returns no sheet identifier, so projecting an inverse result need not recover the original boundary copy. Compare geographic equivalence there instead. At either pole, longitude is undefined; the inverse returns the central meridian wrapped into [-180°,180°), rather than recovering a physical longitude.

The [global lunar mosaic](peirce-mosaic.md) inverse-samples LROC imagery
into this square and measures local scale relative to the spherical surface.

## Joining the pieces

![Mercator, a complete Peirce lunar tile and a repeating array](../examples/assets/images/peirce_tessellation.png)

Run `python examples/peirce_tessellation.py` to reproduce the comparison.
Mercator is shown between 80° S and 80° N and excludes the poles. The
Peirce square contains the whole sphere: the north pole is at the center,
and the south pole has four corner copies. Adjacent tiles are rotated
180° in a checkerboard pattern. The two halves of each outer edge then
match geographically across the join. Repetition changes the arrangement,
not the surface coverage.

The inverse-map regression test compares longitude and latitude at 401
samples on each of the four joins, including pole copies and equatorial
cut points. The graticule shows the structure; the mosaic shows the
surface and scale; the tiling shows how neighboring squares connect.
