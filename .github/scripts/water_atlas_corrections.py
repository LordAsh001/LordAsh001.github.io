"""Apply hand-checked corrections (water-atlas/data/corrections.json) to the atlas records.

Called by water_atlas_build.py at the end of every rebuild. It can also be run on its own to correct the published
files without downloading anything:  python3 .github/scripts/water_atlas_corrections.py
Running it twice gives the same result as running it once.
"""
import json, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / "water-atlas" / "data"

def load(): return json.loads((DATA / "corrections.json").read_text(encoding="utf-8"))

def _fix(f, text):
    if text not in f.setdefault("fixed", []): f["fixed"].append(text)

def apply(F, C=None):
    """Correct the list of records in place. Returns {old id: new id} for merged records."""
    C = C or load(); by = {f["i"]: f for f in F}; moved = {}
    for f in F: f.pop("fixed", None)                # notes are written afresh each time
    for i, c in C["state"].items():
        if i in by: by[i]["s"] = c["s"]; _fix(by[i], c["why"])
    for i, c in C["states_add"].items():
        if i in by:
            f = by[i]; f["states"] = sorted(set(f.get("states") or []) | set(c["add"])); f["s"] = "; ".join(f["states"]); _fix(f, c["why"])
    for i, why in C["wrong_article"].items():
        f = by.get(i)
        if not f: continue
        for k in ("wiki", "wt", "wd", "wdname", "rlen", "mouth", "pics"): f.pop(k, None)
        f["src"] = [u for u in f.get("src", []) if "wikipedia.org" not in u and "wikidata.org" not in u]
        if not f["src"]: f.pop("src")
        f["v"] = "C"; _fix(f, why + " It was removed.")
    for old, c in C["merge"].items():
        moved[old] = c["into"]
        o, f = by.get(old), by.get(c["into"])
        if f: _fix(f, "Two records were merged. " + c["why"])
        if not o or not f: continue
        if c.get("alt"):
            names = [x for x in (f.get("alt") or "").split(", ") if x]
            if c["alt"] not in names: f["alt"] = ", ".join(names + [c["alt"]])
        for k in ("wd", "gdw", "elev", "catch", "g", "qual", "osrc", "pics"):
            if o.get(k) and not f.get(k): f[k] = o[k]
        f["src"] = list(dict.fromkeys((f.get("src") or []) + (o.get("src") or []) + ([c["src"]] if c.get("src") else [])))
        F.remove(o)
    for i, c in C["area"].items():
        f = by.get(i)
        if not f: continue
        f.setdefault("akm_mapped", f.get("akm")); f["akm"] = c["km2"]
        if f.get("cap"): f["dep"] = round(f["cap"] / f["akm"], 1)
        _fix(f, c["why"])
    for i, c in C["capacity"].items():
        f = by.get(i)
        if not f: continue
        f.setdefault("cap_gdw", f.get("cap")); f["cap"] = c["v"]; f["csrc"] = c["by"]; f["csrcu"] = c["u"]
        if f.get("akm"): f["dep"] = round(f["cap"] / f["akm"], 1)
        _fix(f, c["why"])
    for i, t in C["note"].items():
        if i in by: _fix(by[i], t)
    pts = {}
    for f in F:
        if f["c"] == 1: pts.setdefault((f["la"], f["lo"]), []).append(f)
    for fs in pts.values():
        if len(fs) < 2 or any(all(w in f["n"] for f in fs) for w in C["shared_point_ok"]): continue
        for f in fs:
            f["v"] = "D"
            f["loc_note"] = "The source list gives the same coordinates for " + " and ".join(sorted(x["n"] for x in fs if x is not f)) + ". Treat the location as uncertain."
    return moved

def gauges(F, A, bn=None):
    """Rebuild the flood-watch gauges from the river-flow archive, so a failed download never drops a gauge."""
    import csv
    sys.path.insert(0, str(pathlib.Path(__file__).parent)); import water_atlas_gauges as W
    p = DATA / "gauges.json"; prev = json.loads(p.read_text()) if p.exists() else {"g": []}
    keep = {g["id"]: g for g in prev["g"]}; old = {f.get("gauge"): f for f in F if f["c"] == 8}
    F[:] = [f for f in F if f["c"] != 8]; out = []
    for r in csv.DictReader((W.RF / "gauges.csv").open(encoding="utf-8")):
        rows = W.series(r["gauge_id"])
        if not rows: continue
        s = W.summary(rows)
        if s["mean"] < 5: continue                      # no modelled channel at this point
        la, lo = float(r["model_cell_lat"]), float(r["model_cell_lon"]); gid = r["gauge_id"]
        g = {"id": gid, "river": r["river"], "place": r["place"], "la": la, "lo": lo, "clim": W.climatology(rows),
             "annual": s["annual"], "record": s["record"], "mean": s["mean"]}
        if keep.get(gid, {}).get("clim5"): g["clim5"] = keep[gid]["clim5"]
        out.append(g)
        f = old.get(gid) or {"i": "gauge-" + gid, "c": 8, "q": "glofas", "gauge": gid, "river": r["river"], "v": "B"}
        f.update({"n": f"{r['river']} {r['place']}" if r["place"][:1].islower() else f"{r['river']} at {r['place']}",
                  "la": round(la, 4), "lo": round(lo, 4), "qmean": s["mean"], "rec": s["record"], "qyr": [int(s["from"]), int(s["to"])]})
        if bn and not f.get("bn"): f["bn"] = bn(f["lo"], f["la"])
        F.append(f)
    A["gauges"] = [{k: g[k] for k in ("id", "river", "place", "la", "lo", "mean", "record")} for g in out]
    doc = {"refreshed": prev.get("refreshed"), "base": "1991–2020", "v5_from": W.V5_FROM,
           "v5_checked": prev.get("v5_checked", False),      # status labels show only when this is true
           "g": out}
    p.write_text(json.dumps(doc, separators=(",", ":"), ensure_ascii=False))

def main():
    from shapely.geometry import shape, Point
    p = DATA / "atlas.json"; A = json.loads(p.read_text()); F = A["f"]
    S = [(s["n"], shape({"type": s["t"], "coordinates": s["g"]}).buffer(0)) for s in A["st"]]
    B = [(b["name"], shape({"type": "MultiPolygon", "coordinates": b["g"]}).buffer(0)) for b in A["bas"]]
    at = lambda L, lo, la: next((n for n, g in L if g.contains(Point(lo, la))), None)
    gauges(F, A, lambda lo, la: at(B, lo, la))
    for f in F:
        if f["c"] == 8 and not f.get("s"): f["s"] = at(S, f["lo"], f["la"]) or ""
    A["moved"] = {**A.get("moved", {}), **apply(F)}
    F.sort(key=lambda f: (f["c"], f["n"]))
    p.write_text(json.dumps(A, separators=(",", ":"), ensure_ascii=False))
    print(len(F), "records;", sum(f["c"] == 8 for f in F), "gauges;", len(A["moved"]), "merged")

if __name__ == "__main__": main()
