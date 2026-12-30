"""Work out GloFAS version 5 normals (1991-2020) for the flood-watch gauges, then switch the status labels back on.

GloFAS changed from version 4 to version 5 in December 2026, so live flows can no longer be compared with the
version 4 normals. This script downloads the version 5 reanalysis for 1991-2020 from the CEMS Early Warning Data Store,
reads the same model cell for each gauge, and saves the normals as "clim5" in water-atlas/data/gauges.json.
The flood watch page shows status labels again as soon as "clim5" is there.

Needs the repository secret EWDS_API_KEY and the accepted CEMS-FLOODS licence, as for the version 4 backfill.
Run from the Actions tab: "Water atlas: GloFAS v5 normals". The data store can take over an hour for each year, so
each finished year is saved in water-atlas/archive/river_flow_v5/ and the next run carries on from there. The normals
are only written when all 30 years are in and every check passes.
"""
import os, sys, json, csv, time, pathlib, tempfile, zipfile, glob
from concurrent.futures import ThreadPoolExecutor, as_completed
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import water_atlas_gauges as W, water_atlas_glofas_backfill as B

Y0, Y1 = 1991, 2020
OUT = W.ROOT / "water-atlas" / "archive" / "river_flow_v5"
AT_ONCE = 1                                 # the data store limits queued requests per user, so ask for one year at a time
WAIT = 300                                  # seconds to wait when the data store says the queue is full

def save(path, text):
    OUT.mkdir(parents=True, exist_ok=True); t = path.with_suffix(".part"); t.write_text(text, encoding="utf-8"); t.replace(path)

def read_year(y):
    with (OUT / f"{y}.csv").open(newline="", encoding="utf-8") as f:
        return [(r["gauge_id"], r["date"], float(r["discharge_m3s"])) for r in csv.DictReader(f)]

def fetch5(client, year, out):
    req = {"system_version": ["version_5_0"], "hydrological_model": ["lisflood"], "product_type": ["consolidated"], "timespan": ["time_mean"],
           "variable": ["average_river_discharge_in_the_last_24_hours"], "year": [str(year)],
           "month": [f"{m:02d}" for m in range(1, 13)], "day": [f"{d:02d}" for d in range(1, 32)],
           "data_format": "netcdf", "download_format": "unarchived", "area": B.AREA}
    client.retrieve("cems-glofas-historical", req).download(out)
    if zipfile.is_zipfile(out):
        d = pathlib.Path(out).with_suffix(""); d.mkdir(exist_ok=True)
        with zipfile.ZipFile(out) as z: z.extractall(d)
        return sorted(glob.glob(str(d / "*.nc")))
    return [out]

def main():
    import cdsapi
    key = os.environ.get("EWDS_API_KEY", "").strip()
    if not key: sys.exit("The EWDS_API_KEY repository secret is not set.")
    new_client = lambda: cdsapi.Client(url=B.URL, key=key, quiet=True, progress=False); tmp = tempfile.mkdtemp()
    p = W.ROOT / "water-atlas" / "data" / "gauges.json"; G = json.loads(p.read_text(encoding="utf-8"))["g"]
    # grid check: find each gauge's cell and day offset from one version 4 year that is already in the archive
    pk = OUT / "cells.json"; pick = json.loads(pk.read_text()) if pk.exists() else {}
    if any(g["id"] not in pick for g in G):
        opened = B.open_all(B.fetch_year(new_client(), B.CHECK, f"{tmp}/v4.nc"))
        for g in G:
            have = {d: v for d, v in W.series(g["id"]) if d.startswith(str(B.CHECK))}; best = None
            for di in range(-2, 3):
                for dj in range(-2, 3):
                    sr = B.cell_series(opened, g["la"], g["lo"], di, dj)
                    for k in (-1, 0, 1):
                        e, n = B.diff(B.shifted(sr, k), have)
                        if e is not None and n > 300 and (best is None or e < best[0]): best = (e, di, dj, k)
            if not best or best[0] > .15: sys.exit(f"{g['id']}: the model cell could not be confirmed; nothing changed.")
            pick[g["id"]] = best[1:]
        save(pk, json.dumps(pick)); B.log("grid check passed")

    todo = [y for y in range(Y0, Y1 + 1) if not (OUT / f"{y}.csv").exists()]
    B.log(f"{Y1 - Y0 + 1 - len(todo)} years already saved, {len(todo)} to download")
    def get(y):
        while True:                                 # the job's own time limit ends this if the queue stays full
            try: return fetch5(new_client(), y, f"{tmp}/v5_{y}.nc")
            except Exception as e:
                if "queued request" not in str(e).lower(): raise
                B.log(f"{y}: the data store queue is full, waiting"); time.sleep(WAIT)
    failed = []
    with ThreadPoolExecutor(AT_ONCE) as ex:
        jobs = {ex.submit(get, y): y for y in todo}
        for job in as_completed(jobs):              # files are read one at a time, in this thread
            y = jobs[job]
            try: opened = B.open_all(job.result())
            except Exception as e: B.log(f"{y}: download failed ({e!r})"[:400]); failed.append(y); continue
            L = ["gauge_id,date,discharge_m3s"]
            for g in G:
                di, dj, k = pick[g["id"]]; sr = B.shifted(B.cell_series(opened, g["la"], g["lo"], di, dj), k)
                L += [f"{g['id']},{d},{v:g}" for d, v in sorted(sr.items()) if v is not None]
            for o in opened: o[0].close()
            save(OUT / f"{y}.csv", "\n".join(L) + "\n"); B.log(f"{y}: saved")
    if failed: sys.exit(f"Years still missing: {sorted(failed)}. Run the job again to carry on.")

    got = {g["id"]: {} for g in G}
    for y in range(Y0, Y1 + 1):
        for i, d, v in read_year(y):
            if i in got: got[i][d] = v
    doc = json.loads(p.read_text(encoding="utf-8")); G = doc["g"]; same = 0
    for g in G:
        rows = sorted(got.get(g["id"], {}).items()); n = sum(1 for d, _ in rows if Y0 <= int(d[:4]) <= Y1)
        if n < 10900: sys.exit(f"{g['id']}: only {n} days found; normals not written.")
        e, _ = B.diff(dict(rows), dict(W.series(g["id"]))); same += e is not None and e < .01
        g["clim5"] = W.climatology(rows)
        B.log(f"{g['id']}: version 5 mean {sum(v for _, v in rows) / len(rows):.0f}, version 4 mean {g['mean']} m3/s")
    if same > len(G) / 2: sys.exit("The data store returned version 4 values, not version 5; normals not written.")
    p.write_text(json.dumps(doc, separators=(",", ":"), ensure_ascii=False), encoding="utf-8"); B.log("normals written")

if __name__ == "__main__": main()
