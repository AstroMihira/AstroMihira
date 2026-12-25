"""Every maha dasa, antar dasa and pratyantara of one person (decision D38). Run as a subprocess.

    dasa_worker.py FOLDER <the flags of compute_chart.py>

The dates come from the vendor ``compute_chart.py`` in FOLDER, unmodified: its own ``positions``,
``vimshottari`` and ``periods`` are called, so they are exactly the dates its chart shows for the
running periods. Only the selection is ours: one 120-year cycle (nine maha dasas; a tenth only when
it has already begun), without the periods that ended before birth. The ones running at birth start
on the birth date and carry ``at_birth``.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys


def main() -> None:
    folder, *argv = sys.argv[1:]
    sys.dont_write_bytecode = True  # leave the vendor folder untouched
    sys.path.insert(0, folder)
    import compute_chart as cc  # noqa: PLC0415  (the vendor script, found through FOLDER)

    ap = argparse.ArgumentParser()
    for flag in ("--date", "--time", "--today", "--node"):
        ap.add_argument(flag, required=True)
    for flag in ("--tz", "--lat", "--lon"):
        ap.add_argument(flag, type=float, required=True)
    a = ap.parse_args(argv)

    swe = cc.swe
    swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
    flags = swe.FLG_SIDEREAL | swe.FLG_MOSEPH | swe.FLG_SPEED
    birth = dt.datetime.strptime(f"{a.date} {a.time}", "%Y-%m-%d %H:%M:%S")
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    node = swe.MEAN_NODE if a.node == "mean" else swe.TRUE_NODE
    moon = cc.positions(cc.jd_from_local(birth, a.tz), node, flags)["Chandrudu"][0]
    mahas, _ = cc.vimshottari(moon, birth)
    mahas = [m for i, m in enumerate(mahas) if i < 9 or m["start"] <= today]

    def rows(periods: list[dict], depth: int) -> list[dict]:
        out = []
        for p in periods:
            if p["end"] <= birth:
                continue
            row = {"lord": p["lord"], "start": cc.iso(max(p["start"], birth)), "end": cc.iso(p["end"])}
            if p["start"] < birth:
                row["at_birth"] = True
            if depth:
                row["parts"] = rows(cc.periods(p["lord"], p["years"], p["start"]), depth - 1)
            out.append(row)
        return out

    print(json.dumps(rows(mahas, 2), ensure_ascii=False))


if __name__ == "__main__":
    main()
