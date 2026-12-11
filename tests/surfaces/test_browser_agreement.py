"""Compare the actual Python APIs with the browser mathematical kernels."""

import shutil

import pytest
from scripts.verify_surface_browser_math import compare_models


def test_surface_and_torus_browser_agreement() -> None:
    if shutil.which("node") is None:
        pytest.skip("Node.js is required for browser/Python comparison")
    errors = compare_models()
    assert len(errors) == 7
