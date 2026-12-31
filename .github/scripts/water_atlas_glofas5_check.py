"""Compare live GloFAS version 5 flows (from Open-Meteo) with the version 5 reanalysis for the same days.

The status labels compare live flows with normals from the reanalysis. That is only fair if both give similar values
for the same days. This script downloads the 2025 and 2026 reanalysis, both the final (consolidated) and the
recent (intermediate) product, and looks for a jump between them.
It saves the comparison in water-atlas/archive/river_flow_v5/ and does not switch the labels on by itself.
"""
import datetime, os, sys, json, tempfile, zipfile, glob, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import water_atlas_gauges as W, water_atlas_glofas_backfill as B

def get(c, B, product, year, tmp):
    out = f"{tmp}/{product}_{year}.nc"
    c.retrieve("cems-glofas-historical", {"system_version": ["version_5_0"], "hydrological_model": ["lisflood"],
        "product_type": [product], "timespan": ["time_mean"], "variable": ["average_river_discharge_in_the_last_24_hours"],
        "year": [str(year)], "month": [f"{m:02d}" for m in range(1, 13)], "day": [f"{d:02d}" for d in range(1, 32)],
        "data_format": "netcdf", "download_format": "unarchived", "area": B.AREA}).download(out)
    if not zipfile.is_zipfile(out): return [out]
    with zipfile.ZipFile(out) as z: z.extractall(out + "_d")
    return sorted(glob.glob(out + "_d/*.nc"))

def main():
    import cdsapi
    c = cdsapi.Client(url=B.URL, key=os.environ["EWDS_API_KEY"].strip(), quiet=True, progress=False); tmp = tempfile.mkdtemp()
    D = W.ROOT / "water-atlas" / "archive" / "river_flow_v5"; pick = json.loads((D / "cells.json").read_text())
    G = json.loads((W.ROOT / "water-atlas" / "data" / "gauges.json").read_text(encoding="utf-8"))["g"]
    got = {}
    for product, year in (("consolidated", 2025), ("consolidated", 2026), ("intermediate", 2025), ("intermediate", 2026)):
        try: o = B.open_all(get(c, B, product, year, tmp))
        except Exception as e: B.log(f"{product} {year}: not available ({str(e)[:300]!r})"); continue
        B.describe(o)
        for g in G:
            di, dj, k = pick[g["id"]]
            got.setdefault((product, g["id"]), {}).update(B.shifted(B.cell_series(o, g["la"], g["lo"], di, dj), k))
        for x in o: x[0].close()
    L = ["gauge_id,date,product,reanalysis_m3s,live_m3s"]
    for g in G:
        live = dict(W.series(g["id"], "5.0")); B.log(f"== {g['id']} (monthly flow as a share of the 1991-2020 median)")
        for product in ("consolidated", "intermediate"):
            r = got.get((product, g["id"]), {})
            L += [f"{g['id']},{d},{product},{r[d]:g},{live.get(d, '')}" for d in sorted(r)]
            mon = {}
            for d, v in r.items():
                k = min(datetime.date.fromisoformat(d).timetuple().tm_yday, 365) - 1; a = mon.setdefault(d[:7], [0, 0]); a[0] += v; a[1] += g["clim5"]["p50"][k]
            B.log(f"   {product}: " + " ".join(f"{m[2:]}:{a / b:.2f}" for m, (a, b) in sorted(mon.items()) if b > 0))
        both = [d for d in got.get(("consolidated", g["id"]), {}) if d in got.get(("intermediate", g["id"]), {})]
        if both: B.log(f"   shared days {len(both)}: consolidated {sum(got[('consolidated', g['id'])][d] for d in both)/len(both):.1f}, intermediate {sum(got[('intermediate', g['id'])][d] for d in both)/len(both):.1f} m3/s")
    (D / "live_check_2026-12.csv").unlink(missing_ok=True)
    (D / "check_2025_2026.csv").write_text("\n".join(L) + "\n", encoding="utf-8")

if __name__ == "__main__": main()
