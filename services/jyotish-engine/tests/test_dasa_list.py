"""All dasas from birth (decision D38), on the synthetic chart A."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from jyotish.api.app import app
from jyotish.chart import run_chart
from jyotish.dasa_list import all_dasas

A = {"date": "1999-07-23", "time": "11:08:00", "tz_hours": 5.5, "lat": 16.5062, "lon": 80.648, "today": "2026-12-17"}


@pytest.fixture(scope="module")
def mahas() -> list[dict]:
    return all_dasas(**A)


def _dates(rows: list[dict]) -> list[tuple]:
    return [(r["lord"], r["start"], r["end"]) for r in rows]


def test_same_dates_as_the_chart(mahas: list[dict]) -> None:
    v = run_chart(**A)["vimshottari"]
    assert _dates(mahas)[1:] == _dates(v["maha_dasas"])[1:9]
    assert (mahas[0]["lord"], mahas[0]["end"]) == (v["maha_dasas"][0]["lord"], v["maha_dasas"][0]["end"])
    cur = v["current"]
    i = next(i for i, m in enumerate(mahas) if m["end"] == cur["maha"]["end"])
    assert _dates(mahas[i + 1]["parts"]) == _dates(v["antar_dasas_of_next_maha"])
    # Chart A's running maha dasa began after birth or at it; compare from the birth date on.
    want = [p for p in v["antar_dasas_of_current_maha"] if p["end"] > A["date"]]
    assert [(p["lord"], p["end"]) for p in mahas[i]["parts"]] == [(p["lord"], p["end"]) for p in want]
    antar = next(p for p in mahas[i]["parts"] if p["end"] == cur["antar"]["end"])
    assert _dates(antar["parts"]) == _dates(v["pratyantaras_of_current_antar"])


def test_starts_at_birth_without_gaps(mahas: list[dict]) -> None:
    def check(rows: list[dict], start: str, end: str) -> None:
        assert rows[0]["start"] == start and rows[-1]["end"] == end
        assert all(a["end"] == b["start"] for a, b in zip(rows, rows[1:]))
        for r in rows:
            if "parts" in r:
                check(r["parts"], r["start"], r["end"])

    assert len(mahas) == 9
    check(mahas, A["date"], mahas[-1]["end"])
    assert mahas[0]["at_birth"] and mahas[0]["parts"][0]["at_birth"]
    assert not any("at_birth" in m for m in mahas[1:])
    assert all(len(m["parts"]) == 9 and all(len(p["parts"]) == 9 for p in m["parts"]) for m in mahas[1:])


def test_a_tenth_maha_dasa_only_once_it_has_begun() -> None:
    old = {**A, "date": "1900-01-01"}
    assert len(all_dasas(**{**old, "today": "1950-01-01"})) == 9
    assert len(all_dasas(**{**old, "today": "2026-12-17"})) == 10


def test_api() -> None:
    body = {"date": A["date"], "time": A["time"], "zone": "Asia/Kolkata", "lat": A["lat"], "lon": A["lon"], "today": A["today"]}
    res = TestClient(app).post("/v1/dasas", json=body)
    assert res.status_code == 200, res.text
    assert len(res.json()["maha_dasas"]) == 9
