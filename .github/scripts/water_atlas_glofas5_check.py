"""Compare live GloFAS version 5 flows (from Open-Meteo) with the version 5 reanalysis for the same days.

The status labels compare live flows with normals from the reanalysis. That is only fair if both give similar values
for the same days. This script downloads the recent reanalysis for December 2026 and prints the two side by side.
It saves the comparison in water-atlas/archive/river_flow_v5/ and does not switch the labels on by itself.
"""
import os, sys, json, tempfile, zipfile, glob, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import water_atlas_gauges as W, water_atlas_glofas_backfill as B

def main():
    import cdsapi
    c = cdsapi.Client(url=B.URL, key=os.environ["EWDS_API_KEY"].strip(), quiet=True, progress=False)
    out = f"{tempfile.mkdtemp()}/dec.nc"
    c.retrieve("cems-glofas-historical", {"system_version": ["version_5_0"], "hydrological_model": ["lisflood"],
        "product_type": ["intermediate"], "timespan": ["time_mean"], "variable": ["average_river_discharge_in_the_last_24_hours"],
        "year": ["2026"], "month": ["12"], "day": [f"{d:02d}" for d in range(1, 32)],
        "data_format": "netcdf", "download_format": "unarchived", "area": B.AREA}).download(out)
    files = [out]
    if zipfile.is_zipfile(out):
        with zipfile.ZipFile(out) as z: z.extractall(out + "_d")
        files = sorted(glob.glob(out + "_d/*.nc"))
    o = B.open_all(files); B.describe(o)
    D = W.ROOT / "water-atlas" / "archive" / "river_flow_v5"; pick = json.loads((D / "cells.json").read_text())
    L = ["gauge_id,date,reanalysis_m3s,live_m3s"]
    for g in json.loads((W.ROOT / "water-atlas" / "data" / "gauges.json").read_text(encoding="utf-8"))["g"]:
        di, dj, k = pick[g["id"]]; re_ = B.shifted(B.cell_series(o, g["la"], g["lo"], di, dj), k); live = dict(W.series(g["id"], "5.0"))
        both = [d for d in sorted(re_) if d in live]; L += [f"{g['id']},{d},{re_[d]:g},{live[d]:g}" for d in both]
        if both: B.log(f"{g['id']}: {len(both)} days {both[0]}..{both[-1]}, reanalysis mean {sum(re_[d] for d in both)/len(both):.1f}, live mean {sum(live[d] for d in both)/len(both):.1f} m3/s")
        else: B.log(f"{g['id']}: no shared days; reanalysis has {min(re_, default='-')}..{max(re_, default='-')}")
    if len(L) > 1: (D / "live_check_2026-12.csv").write_text("\n".join(L) + "\n", encoding="utf-8")

if __name__ == "__main__": main()
