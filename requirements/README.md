# Publication dependencies

`site.txt` pins the static publication dependencies and wheel hashes. Install with Python 3.11 or later using `python -m pip install --require-hashes -r requirements/site.txt`.

Runtime and optional development dependencies belong in `pyproject.toml`. Do not manually loosen hashes to get a build through; update the requirements deliberately and rerun the publication checks.
