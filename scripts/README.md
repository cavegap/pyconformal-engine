# Maintainer tools

| Command from repository root | Responsibility |
| --- | --- |
| `python scripts/build_pages.py` | Build and validate the allowlisted bilingual site. |
| `node scripts/check_site_browser.cjs` | Exercise the built site, controls, exports and policy. |
| `python scripts/verify_browser_math.py` | Compare browser formulas with Python references. |
| `python scripts/verify_surface_browser_math.py` | Compare torus and surface browser kernels with Python. |
| `python scripts/build_readme_overview.py` | Regenerate the three mathematical views in the README. |
| `python scripts/build_notebook_01.py` | Regenerate the Group P notebook source. |
| `python scripts/recover_lunar_outlines.py` | Recover archival figure data; read its input requirements first. |

`site_languages.py` and `site_experience.py` are builder modules, not separate user commands. See [CONTRIBUTING](../CONTRIBUTING.md) for dependencies and complete checks.
