#!/usr/bin/env python3
"""Build data/vp/p/<key>.json (newest videos per creator) from each creator's YouTube channel.
  build_vp.py full  [seconds]  -> newest ~30 per channel from YouTube, skips files already built
  build_vp.py fresh            -> check every channel again and add new uploads (CI)"""
import json, os, re, sys, time, urllib.request, concurrent.futures as cf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'vp', 'p')
KEEP = 90

def path(k): return os.path.join(OUT, k + '.json')

def write(p, items):
    j = {'k': p['k'], 'n': p['n'], 'en': p.get('en', ''), 'c': p.get('c', ''), 'lang': p.get('lang', ''),
         'updated': int(time.time() * 1000), 'items': items}
    json.dump(j, open(path(p['k']), 'w'), ensure_ascii=False, separators=(',', ':'))

UNIT = {'second': 1, 'minute': 60, 'hour': 3600, 'day': 86400, 'week': 604800, 'month': 2629800, 'year': 31557600}

def walk(o, key, out):
    if isinstance(o, dict):
        if key in o: out.append(o[key])
        for v in o.values(): walk(v, key, out)
    elif isinstance(o, list):
        for v in o: walk(v, key, out)
    return out

def browse(body):
    body['context'] = {'client': {'clientName': 'WEB', 'clientVersion': '2.20261201.00.00', 'hl': 'en'}}
    r = urllib.request.Request('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', json.dumps(body).encode(),
                               {'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'})
    return json.loads(urllib.request.urlopen(r, timeout=20).read())

def cards(j):
    out = []
    for c in walk(j, 'lockupViewModel', []):
        try:
            title = c['metadata']['lockupMetadataViewModel']['title']['content']
            secs = 0
            for b in walk(c.get('contentImage', {}), 'thumbnailBadgeViewModel', []):
                m = re.fullmatch(r'(\d+:)?\d{1,2}:\d\d', b.get('text', ''))
                if m:
                    for n in b['text'].split(':'): secs = secs * 60 + int(n)
            d = 0
            for t in walk(c['metadata'], 'content', []):
                m = re.search(r'(\d+) (second|minute|hour|day|week|month|year)s? ago', str(t))
                if m: d = int((time.time() - int(m.group(1)) * UNIT[m.group(2)]) * 1000)
            if secs and d: out.append({'v': c['contentId'], 't': title, 'd': d, 'len': secs})
        except (KeyError, TypeError):
            continue
    return out

def full(p):
    items = []
    for params in ('EgZ2aWRlb3PyBgQKAjoA', 'EgdzdHJlYW1z8gYECgJ6AA%3D%3D'):   # videos tab, then live tab
        items += cards(browse({'browseId': p['ch'], 'params': params}))
        if len(items) >= 15: break
    if not items: return 0
    try: old = json.load(open(path(p['k'])))['items']
    except Exception: old = []
    have = {i['v']: i for i in old}
    new = [i for i in items if i['v'] not in have]
    if old and not new: return 0
    for i in items:  # a date already recorded is kept: the page only says "3 weeks ago"
        have.setdefault(i['v'], i)
    write(p, sorted(have.values(), key=lambda x: -x['d'])[:KEEP])
    return len(new)

ARCH = os.path.join(ROOT, 'data', 'vp', 'a')

def token(j):
    for c in walk(j, 'continuationItemRenderer', []):
        for t in walk(c, 'continuationCommand', []):
            return t.get('token')

def archive(p, stop, cap=2000):
    """The creator's older videos, written once to data/vp/a/<key>.json."""
    seen = {}
    for params in ('EgZ2aWRlb3PyBgQKAjoA', 'EgdzdHJlYW1z8gYECgJ6AA%3D%3D'):
        j = browse({'browseId': p['ch'], 'params': params})
        while True:
            got = cards(j)
            for i in got: seen.setdefault(i['v'], i)
            t = token(j)
            if not t or not got or len(seen) >= cap: break
            if time.time() > stop: raise TimeoutError('later')
            j = browse({'continuation': t})
    items = sorted(seen.values(), key=lambda x: -x['d'])[:cap]
    json.dump({'items': items}, open(os.path.join(ARCH, p['k'] + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

def main():
    people = json.load(open(os.path.join(ROOT, 'data', 'vp', 'index.json')))['people']
    people = [p for p in people if p.get('ch')]
    os.makedirs(OUT, exist_ok=True)
    mode = sys.argv[1] if len(sys.argv) > 1 else 'fresh'
    stop = time.time() + float(sys.argv[2] if len(sys.argv) > 2 else 1e9)
    if mode == 'archive':
        os.makedirs(ARCH, exist_ok=True)
        todo = [p for p in people if not os.path.exists(os.path.join(ARCH, p['k'] + '.json'))]
        todo.sort(key=lambda p: p.get('cnt', 0))
        def old(p):
            if time.time() > stop: return 'later'
            try: archive(p, stop + 8); return 'ok'
            except TimeoutError: return 'later'
            except Exception as e: return 'fail ' + str(e)[:80]
        res = list(cf.ThreadPoolExecutor(16).map(old, todo))
        print('todo', len(todo), 'ok', res.count('ok'), 'later', res.count('later'), 'failed', sum(r.startswith('fail') for r in res))
        for r in [r for r in res if r.startswith('fail')][:4]: print(r)
        return
    todo = [p for p in people if mode != 'full' or not os.path.exists(path(p['k']))]
    if mode == 'fresh':  # runs every 15 minutes: a quarter of the creators each time, so each is checked hourly
        todo = todo[int(time.time() // 900) % 4::4]
    def run(p):
        if time.time() > stop: return 'later'
        try: full(p); return 'ok'
        except Exception as e: return 'fail ' + str(e)[:80]
    res = list(cf.ThreadPoolExecutor(24).map(run, todo))
    print('todo', len(todo), 'ok', res.count('ok'), 'later', res.count('later'), 'failed', sum(r.startswith('fail') for r in res))
    for r in [r for r in res if r.startswith('fail')][:4]: print(r)

if __name__ == '__main__':
    main()
