"""All dasas from birth, three levels deep (decision D38): see ``dasa_worker.py``."""

from __future__ import annotations

from pathlib import Path

from jyotish.chart import CHART_SCRIPT, chart_argv
from jyotish.runner import run_script

WORKER = Path(__file__).with_name("dasa_worker.py")


def all_dasas(**birth: object) -> list[dict]:
    """[{lord, start, end, at_birth?, parts: antar dasas [{..., parts: pratyantaras}]}]"""
    return run_script(WORKER, [str(CHART_SCRIPT.parent), *chart_argv(**birth)], timeout=30)  # type: ignore[arg-type,return-value]
