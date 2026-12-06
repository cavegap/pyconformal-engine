# Contributing to PyConformal

Work from the repository root in an isolated Python environment. The website is PyConformal; the Python library is PyConformal Engine. Keep academic attribution separate from software authorship.

## Install development tools

```bash
python -m pip install -e ".[dev]"
pre-commit install
```

Activate `.venv` first. Use `python -m ruff --version` to confirm **0.17.5**, matching `pyproject.toml` and the pre-commit hook. If several Ruff binaries are installed, invoke the one in the activated environment; an older formatter can skip Python examples inside Markdown.

## Put changes in the right place

- Python API: `src/pyconformal/`; mathematical tests: the matching `tests/` domain.
- Interactive page: keep its HTML entry point in `examples/`, browser code in `examples/assets/js/`, styles in `examples/assets/css/`, images in `examples/assets/images/` and datasets in `examples/assets/data/`.
- Shared website interface and translations: `web/`; supported public inputs: `web/public-assets.json`.
- Mathematical derivations and model limits: `docs/`; exploratory evidence: `research/`.
- Editable logos: `design/brand/pyconformal/`; do not recreate a second master copy.

## Verify a change

```bash
python -m pytest
python examples/reader_checks.py
python scripts/verify_browser_math.py
python -m ruff check .
python -m ruff format --check .
python -m mypy
python scripts/example_dependencies.py
node scripts/build_gallery_previews.cjs
node scripts/check_surface_models.cjs
python scripts/build_pages.py
node scripts/check_site_browser.cjs
```

The browser check needs Node.js with its built-in WebSocket API and Chromium. Set `CHROME_PATH` to the browser executable if detection fails. It covers both languages and desktop/mobile layouts. The numerical comparison additionally needs Node.js; the reader checkpoints need only Python.

A new public page needs explicit manifest inclusion and complete Spanish web translations. Do not weaken the publication policy to make a missing asset work. Keep existing HTML URLs and portable case schemas compatible, or document a deliberate migration.

## Mathematical changes

Define symbols, units, domain, branch and normalization next to a new equation. Distinguish exact properties, numerical tolerances, model assumptions and physical uncertainty. Cite the relevant theorem, figure or primary reference and add a reference calculation that could detect an incorrect implementation.

## Review and publication

Keep generated `site/`, coverage, caches and local benchmark files out of Git. Submit a focused pull request to `main`. The quality gate requires every configured check, including macOS jobs; publish only through the verified workflow. A pushed branch or local build does not mean the public site has changed.

## Choose an issue template

Use Software bug for behavior or rendering failures, Mathematical check for an equation or numerical discrepancy, Application proposal for a new use case, and Reader feedback for explanations. Include a case link and expected versus observed results. Discussions are not currently enabled; use the issue tracker.

## GitHub and website mathematics

Keep Markdown equations in standard dollar-delimited LaTeX so GitHub can render them. Layout containers that contain Markdown use the markdown attribute supported by the site builder. Standalone HTML demonstrations may use data-tex with a readable fallback. Do not leave empty data-tex formula elements in Markdown documents. Rebuild both languages after changing mathematical prose.
