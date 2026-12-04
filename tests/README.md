# Test map

| Folder | Coverage |
| --- | --- |
| `linear/` | Linear maps, group laws, orientation and thesis properties. |
| `maps/` | Möbius, elementary maps, fixed square and rectangular grids. |
| `sc/` | Coplanar electronics, electrostatics and steady heat. |
| `cartography/` | Lunar sampling and Peirce projection. |
| `site/` | Static builder, language editions, policy and study composition. |

`conftest.py` provides shared fixtures. `test_smoke.py` checks the installable package. Run `python -m pytest` from the root. Browser behavior is checked separately with `node scripts/check_site_browser.cjs`; reference exercises with `python examples/reader_checks.py`.
