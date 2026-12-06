# PyConformal roadmap

Status reviewed on 6 December 2026. PyConformal is the web laboratory; PyConformal Engine is the Python library. The implemented scope and evidence belong in the model records. This roadmap describes proposed work and the evidence needed to accept it.

## Available foundations

- Eighteen interactive cases cover shapes, ideal fields, lunar maps and surfaces, with linked controls and reproducible case records.
- The library implements linear maps, Möbius maps, selected elementary maps, a fixed Schwarz–Christoffel square and ideal coplanar models.
- The web also includes exact surface charts and a numerical LSCM experiment. Those JavaScript kernels are not automatically Python library APIs.

## Next deliverables and acceptance criteria

| Priority | Proposed deliverable | Evidence required |
| --- | --- | --- |
| 1 | Publication and documentation parity | The same formulas remain legible on GitHub and the website; all local links, translations and preview fallbacks pass the publication checks. |
| 2 | Surface-map validation | Add mesh-refinement comparisons and explicit distortion/flip diagnostics before extending the synthetic patch to external meshes. |
| 3 | General polygon mapping | Specify admissible polygons, solve the parameter problem, compare against independent references and report convergence and failure cases. |
| 4 | More realistic field models | Define geometry, material variation and boundary conditions; compare against an independent solver and measurements before claiming device accuracy. |
| 5 | Community application benchmarks | Each proposal supplies a reproducible case, source/rights record, units, error measure and comparison baseline. |

## How work becomes an implemented feature

A proposal is not an implementation, a small algebraic residual is not a physical error bound, and passing tests is not evidence of learning outcomes. Performance claims need reproducible benchmarks. API capabilities must be documented per class rather than assumed across the entire library.

- [Implemented applications and validation records](docs/applications-roadmap.md)
- [Sources, authorship and scope](docs/sources-and-scope.md)
- [Contribution workflow](https://github.com/cavegap/pyconformal-engine/blob/main/CONTRIBUTING.md)
- [Research questions and limitations](docs/future-work.md)
