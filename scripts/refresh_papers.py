#!/usr/bin/env python3
"""Refresh api/s/{gitmorgen,dvaryoim,luachbp,luachmon,luachlkwd} (daily papers, PDF links)
and accumulate data/roundup_day.json / roundup_week.json from data/roundup.json (no LLM).
Best-effort: a failure keeps the old file."""
import json, os, re, time, urllib.request, datetime, email.utils
from zoneinfo import ZoneInfo
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'}
ET = ZoneInfo('America/New_York')
WD = ['מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת', 'זונטאג']
WDEN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
now = datetime.datetime.now(ET)

def head(url):
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers=UA, method='HEAD'), timeout=25)
        if r.status != 200: return None
        lm = r.headers.get('Last-Modified')
        return email.utils.parsedate_to_datetime(lm).timestamp() if lm else time.time()
    except Exception:
        return None

def jget(url):
    return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read())

def load(k):
    p = os.path.join(ROOT, 'api', 's', k)
    return p, json.load(open(p))

def save(p, d, items):
    items.sort(key=lambda x: -x['d'])
    d['items'] = items[:10]; d['updated'] = int(time.time() * 1000)
    json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))

def merge(old, new):
    m = {i['u']: i for i in old}
    for i in new:
        o = m.get(i['u'])
        if o and o.get('im') and not i.get('im'): i['im'] = o['im']
        m[i['u']] = i
    return list(m.values())

def probe(k, title, mk):
    p, d = load(k); new = []
    for back in range(0, 7):
        day = (now - datetime.timedelta(days=back)).date()
        if day.weekday() == 5: continue
        u = mk(day)
        ts = head(u)
        if ts:
            new.append({'s': k, 't': '%s · %s %d/%d' % (title, WD[day.weekday()], day.month, day.day), 'u': u, 'pdf': u, 'd': int(ts * 1000), 'im': ''})
    if new: save(p, d, merge(d['items'], new))
    print(k, len(new), 'found')

def gm(day):
    return 'https://gitmorgen.com/wp-content/uploads/%d/%02d/Git-Morgen-%s-%02d.%02d.%02d.pdf' % (day.year, day.month, WDEN[day.weekday()], day.month, day.day, day.year % 100)
def dv(day):
    return 'https://dvaryoim.com/images/Dvar_Yoim_%d_%d_%02d.pdf' % (day.month, day.day, day.year % 100)

def luach(k, title, host):
    p, d = load(k)
    try:
        arr = jget('https://%s/wp-json/wp/v2/media?per_page=8&mime_type=application/pdf' % host)
    except Exception as e:
        print(k, 'fail', e); return
    new = []
    for a in arr:
        dt = datetime.datetime.fromisoformat(a['date']).replace(tzinfo=ET)
        u = a['source_url']
        new.append({'s': k, 't': '%s · %s %d/%d' % (title, WD[dt.weekday()], dt.month, dt.day), 'u': u, 'pdf': u, 'd': int(dt.timestamp() * 1000), 'im': ''})
    if new: save(p, d, merge(d['items'], new))
    print(k, len(new), 'found')

def roundups():
    src = json.load(open(os.path.join(ROOT, 'data', 'roundup.json')))
    for k, hrs, span in (('day', 36, 1), ('week', 24 * 7, 7)):
        p = os.path.join(ROOT, 'data', 'roundup_%s.json' % k)
        try: cur = json.load(open(p))
        except Exception: cur = {}
        m = {}
        def add(yl, el):
            for i, y in enumerate(yl):
                key = y.get('ref') or y.get('t')
                e = el[i] if i < len(el) else None
                m[key] = (y, e)
        add(cur.get('items_yi') or [], cur.get('items_en') or [])
        for rd in (src.get('rounds') or []) + [src]:
            add(rd.get('items_yi') or [], rd.get('items_en') or [])
        cut = time.time() - hrs * 3600
        if k == 'day':
            today = now.date()
            keep = [v for v in m.values() if datetime.datetime.fromisoformat(v[0]['d'].replace('Z', '+00:00')).astimezone(ET).date() == today] or \
                   [v for v in m.values() if datetime.datetime.fromisoformat(v[0]['d'].replace('Z', '+00:00')).timestamp() > cut]
        else:
            keep = [v for v in m.values() if datetime.datetime.fromisoformat(v[0]['d'].replace('Z', '+00:00')).timestamp() > cut]
        keep.sort(key=lambda v: v[0]['d'], reverse=True)
        yi = [v[0] for v in keep]; en = [v[1] or v[0] for v in keep]
        if not yi: continue
        d0 = (now.date() - datetime.timedelta(days=span - 1)).isoformat()
        out = {'updated': src.get('updated'), 'span': (now.date().isoformat() if k == 'day' else d0 + '/' + now.date().isoformat()), 'items_yi': yi, 'items_en': en}
        json.dump(out, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
        print('roundup', k, len(yi))

for fn in (lambda: probe('gitmorgen', 'גוט מארגן', gm), lambda: probe('dvaryoim', 'דבר יום ביומו', dv),
           lambda: luach('luachbp', 'לוח הציבור – בארא פארק', 'dailyluach.com'),
           lambda: luach('luachmon', 'לוח הציבור – מאנסי', 'monseyluach.com'),
           lambda: luach('luachlkwd', 'לוח הציבור – לייקוואוד', 'lakewooddaily.com'), roundups):
    try: fn()
    except Exception as e: print('ERR', e)
