#!/usr/bin/env python3
"""Water atlas: river surface heights measured by the SWOT satellite (NASA/CNES).

Reads SWOT river-reach heights from NASA PO.DAAC's open Hydrocron service for the
stretches of the same river near each flow point (swot_reaches.json: at least 100 m
wide and with a similar upstream area; chosen by hand from --find), and compares the last weeks with the same calendar
dates in earlier years. Heights are metres above the EGM2008 geoid, not depth and
not a gauge reading.

  water_atlas_swot.py          update water-atlas/data/swot.json
  water_atlas_swot.py --find   list candidate reaches for each point
"""
import csv, datetime as dt, io, json, math, pathlib, statistics as st, sys, time, urllib.error, urllib.parse, urllib.request
ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / 'water-atlas/data'
API = 'https://soto.podaac.earthdatacloud.nasa.gov'
START = '2023-03-01'
WINDOW = 45      # days of recent readings to compare
MAX_GAP = 22     # days: longest gap bridged between two readings in an earlier year
MAX_Q = 1        # reach_q: 0 good, 1 suspect (usable), 2 degraded, 3 bad
MIN_DATES, MIN_YEARS = 2, 2
CLEAR = 0.15     # metres: smaller differences are within the satellite's error

def get(path, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + path, headers={'User-Agent': 'shagbaor.com water atlas'}), timeout=90) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (400, 404): return None      # no such reach, or no readings
            err = e
        except Exception as e: err = e
        time.sleep(5 * (i + 1))
    raise err

def readings(reach):
    q = urllib.parse.urlencode({'feature': 'Reach', 'feature_id': reach, 'start_time': START + 'T00:00:00Z',
        'end_time': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'output': 'csv', 'fields': 'reach_id,time_str,wse,wse_u,reach_q'})
    j = get('/hydrocron/v1/timeseries?' + q)
    if not j: return []
    out = {}
    for r in csv.DictReader(io.StringIO(j['results']['csv'])):
        try: w, k = float(r['wse']), int(float(r['reach_q']))
        except (ValueError, TypeError): continue
        if not r['time_str'].startswith('20') or w < -1000: continue
        d = r['time_str'][:10]
        if d not in out or k < out[d][1]: out[d] = (round(w, 2), k)
    return [[d, *out[d]] for d in sorted(out)]

day = lambda s: dt.date.fromisoformat(s).toordinal()
def level(obs, d):
    """Height on day d, read off the line between the readings either side."""
    a = b = None
    for x, w in obs:
        if x <= d: a = (x, w)
        else: b = (x, w); break
    if a and a[0] == d: return a[1]
    if not a or not b or b[0] - a[0] > MAX_GAP: return None
    return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0])

def compare(obs, today):
    good = [(day(d), w) for d, w, k in obs if k <= MAX_Q]
    recent = [(x, w) for x, w in good if today - x <= WINDOW]
    per, diffs = {}, []
    for x, w in recent:
        now = dt.date.fromordinal(x); past = []
        for y in range(2023, now.year):
            try: p = level(good, now.replace(year=y).toordinal())
            except ValueError: p = None
            if p is not None: past.append(w - p); per.setdefault(y, []).append(w - p)
        if len(past) >= MIN_YEARS: diffs.append(st.mean(past))
    if len(diffs) < MIN_DATES: return None
    return {'d': round(st.median(diffs), 2), 'n': len(diffs), 'from': dt.date.fromordinal(recent[0][0]).isoformat(), 'to': dt.date.fromordinal(recent[-1][0]).isoformat(),
            'y': {str(y): round(st.median(v), 2) for y, v in sorted(per.items())}}

def find():
    pts = json.load(open(DATA / 'gauges.json'))['g']; R = {}
    def keep(j):
        r = (j or {}).get('results') or []
        for x in (r.values() if isinstance(r, dict) else r):
            if 'reach_id' in x and 3.5 < float(x['y']) < 14.5 and 2.5 < float(x['x']) < 15.5: R[x['reach_id']] = x
    for path in [f'reach/{b}' for b in (*range(1421, 1430), *range(1410, 1420), *range(1430, 1440), 1449, 1451)] + ['Cross%20River', 'Cross', 'Yobe', 'Hadejia', 'Sokoto', 'Rima']:
        p = 1
        while p < 60:
            try: j = get(f'/fts/v1/rivers/{path}?page_size=100&page_number={p}', 2)
            except Exception as e: print('skip', path, p, e); break
            keep(j)
            if not j or p * 100 >= j.get('hits', 0): break
            p += 1
        print(path, (j or {}).get('hits'), len(R), flush=True)
    for g in pts:
        km = lambda x: 111.2 * math.hypot(float(x['y']) - g['la'], (float(x['x']) - g['lo']) * math.cos(math.radians(g['la'])))
        print('\n' + g['id'])
        for x in sorted(R.values(), key=km)[:7]:
            if km(x) > 30: break
            o = readings(x['reach_id'])
            print(f"  {x['reach_id']} {km(x):5.1f} km  width {float(x['width']):6.0f}  area {float(x['facc']):9.0f}  {str(x.get('river_name'))[:24]:24} n={len(o)} usable={sum(k<=MAX_Q for *_, k in o)} last={o[-1][0] if o else '-'} {compare(o, dt.date.today().toordinal())}", flush=True)

def station(r, today):
    """Several stretches of the same river near the point: the middle value guards against one odd stretch."""
    obs = {i: readings(i) for i in r['r']}
    use = {i: [x for x in o if x[2] <= MAX_Q] for i, o in obs.items()}
    use = {i: o for i, o in use.items() if o}
    if not use: return None
    first = next(iter(use))
    cs = [c for c in (compare(obs[i], today) for i in use) if c]
    out = {'km': r['km'], 'reach': first, 'last': use[first][-1][:2], 'cmp': None, 'obs': {i: [x[:2] for x in o] for i, o in use.items()}}
    if cs:
        ds = [c['d'] for c in cs]
        y = {k: round(st.median([c['y'][k] for c in cs if k in c['y']]), 2) for k in sorted({k for c in cs for k in c['y']})}
        d = round(st.median(ds), 2)
        # A clear change needs every earlier year to point the same way.
        clear = len(y) >= MIN_YEARS and abs(d) >= CLEAR and all(v * d > 0 for v in y.values()) and all(v * d > 0 for v in ds)
        out['cmp'] = {'d': d, 'lo': min(ds), 'hi': max(ds), 'k': len(cs), 'n': max(c['n'] for c in cs), 'from': min(c['from'] for c in cs), 'to': max(c['to'] for c in cs), 'y': y, 'clear': clear}
    return out

def main():
    reaches = json.load(open(DATA / 'swot_reaches.json')); today = dt.date.today().toordinal()
    f = DATA / 'swot.json'; old = json.load(open(f))['g'] if f.exists() else {}
    out, failed = {}, []
    for gid, r in reaches.items():
        try: s = station(r, today)
        except Exception as e:
            failed.append(gid); print('FAILED', gid, e)
            if gid in old: out[gid] = old[gid]
            continue
        if not s: print('no readings', gid); continue
        out[gid] = s; print(gid, s['last'], s['cmp'], flush=True)
    if len(failed) > len(reaches) / 2: sys.exit('Most stations failed; keeping the old file.')
    f.write_text(json.dumps({'checked': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'src': 'SWOT Level 2 River Single-Pass, NASA PO.DAAC Hydrocron', 'g': out}, separators=(',', ':')))

if __name__ == '__main__':
    find() if '--find' in sys.argv else main()
