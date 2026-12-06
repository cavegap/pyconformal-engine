"""Check independent analytic and numerical surface identities using the shipped kernel."""

import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]


def test_surface_geometry_and_lscm_checkpoints() -> None:
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node is needed for the browser mathematical kernel")
    subprocess.run([node, "scripts/check_surface_models.cjs"], cwd=ROOT, check=True)
