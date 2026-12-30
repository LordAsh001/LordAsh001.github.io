"""Shared helpers for the Water Atlas flood-watch gauges.

GloFAS moved from version 4.0 to version 5.0 on 9 December 2026. The Open-Meteo Flood API, which the atlas reads,
serves version 5 values from 10 December 2026. The two versions give very different flows at the same place, so
they must never be mixed: normals, averages and records are always worked out within one version.
"""
import csv, math, datetime, pathlib, statistics

ROOT = pathlib.Path(__file__).resolve().parents[2]
RF = ROOT / "water-atlas" / "archive" / "river_flow"
V5_FROM = "2026-12-10"                      # first day served from GloFAS v5
FIELDS = ["date", "discharge_m3s", "model_version"]

def version_of(day): return "5.0" if day >= V5_FROM else "4.0"

def read_rows(gid):
    p = RF / f"{gid}.csv"
    if not p.exists(): return []
    with p.open(newline="", encoding="utf-8") as f:
        return [(r["date"], float(r["discharge_m3s"]) if r["discharge_m3s"] not in ("", None) else None,
                 r.get("model_version") or version_of(r["date"])) for r in csv.DictReader(f)]

def csv_lines(rows):
    return ",".join(FIELDS) + "\n" + "\n".join(f"{d},{'' if v is None else format(v, 'g')},{m}" for d, v, m in rows) + "\n"

def series(gid, version="4.0"):
    return [(d, v) for d, v, m in read_rows(gid) if m == version and v is not None]

def _pct(vals, p):
    k = (len(vals) - 1) * p; a, b = math.floor(k), math.ceil(k)
    return vals[a] if a == b else vals[a] + (vals[b] - vals[a]) * (k - a)

def climatology(rows, y0=1991, y1=2020):
    """10th, 50th, 90th percentile and highest flow for each day of the year, in a 15-day window."""
    doy = {}
    for d, v in rows:
        if y0 <= int(d[:4]) <= y1:
            doy.setdefault(min(datetime.date.fromisoformat(d).timetuple().tm_yday, 365), []).append(v)
    out = {"p10": [], "p50": [], "p90": [], "max": []}
    rnd = lambda v: round(v) if v >= 20 else round(v, 1)
    for k in range(1, 366):
        win = sorted(v for j in range(k - 7, k + 8) for v in doy.get((j - 1) % 365 + 1, []))
        for key, p in (("p10", .1), ("p50", .5), ("p90", .9), ("max", 1)):
            out[key].append(rnd(_pct(win, p)) if win else None)
    return out

def summary(rows):
    """Mean, yearly peaks (complete flood seasons only) and the highest day."""
    ann = {}
    for d, v in rows:
        y = int(d[:4])
        if y not in ann or v > ann[y][0]: ann[y] = (v, d)
    last = rows[-1][0]
    annual = [[y, round(v), d] for y, (v, d) in sorted(ann.items()) if f"{y}-11-30" <= last]
    return {"mean": round(statistics.mean(v for _, v in rows)), "annual": annual,
            "record": max(annual, key=lambda a: a[1]) if annual else None, "from": rows[0][0][:4], "to": last[:4]}
