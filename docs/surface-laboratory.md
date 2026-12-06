# Surface model records

Three paired-view experiments use original procedural geometry and local computation. Each page gives its formulas, assumptions and source-specific credits. No source meshes, photographs, anatomical data or third-party code are redistributed.

## [Soap film between rings](../examples/catenoid.html)

The analytic catenoid chart preserves tangent angles. The ring radius is normalized to one. The displayed area ratio compares the catenoid with two separate disks; local stability is a separate diagnostic. The unstable branch is deliberately visible. No film dynamics or rupture time is modeled.

## [Texture charts](../examples/surface-texture.html)

The sphere and cylinder have exact analytic charts. The finite stereographic square covers only part of the sphere; the cylinder has a seam. Length scale and area scale are reported separately. This example is not an arbitrary-mesh UV atlas solver.

## [Synthetic folded patch](../examples/cortical-flattening.html)

The patch has 225 vertices and 392 triangles. An independent educational LSCM solver minimizes area-weighted Cauchy–Riemann residuals with two pinned boundary vertices. It reports relative solver residual, triangle reversals and singular-value ratio K. The model is synthetic, not an anatomical reconstruction; Hurdal and Stephenson used a different method, circle packing.

## Checks and reproducibility

Run the deterministic geometric checks from the repository root. They verify analytic metric identities by finite differences, unit-sphere norm, ring radii, stability branches, the planar LSCM checkpoint and solver convergence throughout the supported fold range.

    node scripts/check_surface_models.cjs

Use case links and exports to preserve the inputs. The mathematical kernel is examples/assets/js/surface-models.js and the paired renderer is examples/assets/js/surface-lab.js. The gallery uses the same analytic kernel; the folded preview is schematic, while the opened case computes the LSCM map.

## Credits and further reading

- [Robert J. Vanderbei · Princeton](https://vanderbei.princeton.edu/WebGL/catenoid_cosh.html)

Physical antecedent: the film between rings.

- [Markus Deserno · Notes on Differential Geometry](https://www.cmu.edu/biolphys/deserno/pdf/diff_geom.pdf)

Catenoid geometry and stability.

- [Lévy, Petitjean, Ray & Maillot (2002) · LSCM](https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Levy02.pdf)

Source of the least-squares conformal objective and texture-atlas application.

- [Sawhney & Crane (2017) · Boundary First Flattening](https://doi.org/10.1145/3132705)

Related boundary-controlled method; not implemented here.

- [Hurdal & Stephenson (2009) · Cortical brain flattening](https://doi.org/10.1016/j.neuroimage.2008.10.045)

Real cortical mapping using circle packing; no anatomical datasets are reused.

The scientific contributions belong to their cited authors. The interactive composition, procedural data and educational implementation are part of PyConformal, by Cesar A. Vega Penagos, under the repository license.
