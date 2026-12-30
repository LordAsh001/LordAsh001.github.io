"""Work out GloFAS version 5 normals (1991-2020) for the flood-watch gauges, then switch the status labels back on.

GloFAS changed from version 4 to version 5 in December 2026, so live flows can no longer be compared with the
version 4 normals. This script downloads the version 5 reanalysis for 1991-2020 from the CEMS Early Warning Data Store,
reads the same model cell for each gauge, and saves the normals as "clim5" in water-atlas/data/gauges.json.
The flood watch page shows status labels again as soon as "clim5" is there.

Needs the repository secret EWDS_API_KEY and the accepted CEMS-FLOODS licence, as for the version 4 backfill.
Run from the Actions tab: "Water atlas: GloFAS v5 normals". It changes nothing unless every check passes.
"""
import os, sys, json, pathlib, tempfile, zipfile, glob
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import water_atlas_gauges as W, water_atlas_glofas_backfill as B

Y0, Y1 = 1991, 2020

def fetch5(client, year, out):
    req = {"system_version": ["version_5_0"], "product_type": ["consolidated"], "timespan": ["time_mean"],
           "variable": ["average_river_discharge_in_the_last_24_hours"], "year": [str(year)],
           "month": [f"{m:02d}" for m in range(1, 13)], "day": [f"{d:02d}" for d in range(1, 32)],
           "data_format": "netcdf", "download_format": "unarchived", "area": B.AREA}
    try: client.retrieve("cems-glofas-historical", req).download(out)
    except Exception as e:
        B.log(f"{year}: retrying with the older request form ({e!r})")
        client.retrieve("cems-glofas-historical", {**req, "hydrological_model": ["lisflood"]}).download(out)
    if zipfile.is_zipfile(out):
        d = pathlib.Path(out).with_suffix(""); d.mkdir(exist_ok=True)
        with zipfile.ZipFile(out) as z: z.extractall(d)
        return sorted(glob.glob(str(d / "*.nc")))
    return [out]

def main():
    import cdsapi
    key = os.environ.get("EWDS_API_KEY", "").strip()
    if not key: sys.exit("The EWDS_API_KEY repository secret is not set.")
    client = cdsapi.Client(url=B.URL, key=key, quiet=True); tmp = tempfile.mkdtemp()
    p = W.ROOT / "water-atlas" / "data" / "gauges.json"; doc = json.loads(p.read_text(encoding="utf-8")); G = doc["g"]
    # grid check: find each gauge's cell and day offset from one version 4 year that is already in the archive
    opened = B.open_all(B.fetch_year(client, B.CHECK, f"{tmp}/v4.nc")); pick = {}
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
    got = {g["id"]: {} for g in G}
    for y in range(Y0, Y1 + 1):
        opened = B.open_all(fetch5(client, y, f"{tmp}/v5_{y}.nc"))
        for g in G:
            di, dj, k = pick[g["id"]]; got[g["id"]].update(B.shifted(B.cell_series(opened, g["la"], g["lo"], di, dj), k))
        for o in opened: o[0].close()
        B.log(f"{y}: done")
    for g in G:
        rows = sorted(got[g["id"]].items()); n = sum(1 for d, _ in rows if Y0 <= int(d[:4]) <= Y1)
        if n < 10900: sys.exit(f"{g['id']}: only {n} days found; nothing changed.")
        g["clim5"] = W.climatology(rows)
        B.log(f"{g['id']}: version 5 mean {sum(v for _, v in rows) / len(rows):.0f}, version 4 mean {g['mean']} m3/s")
    p.write_text(json.dumps(doc, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__": main()
