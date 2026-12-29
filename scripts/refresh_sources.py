#!/usr/bin/env python3
"""Refresh the per-source pages api/s/<key> from the public upstreams in api/sources.
Best effort: a source that fails or returns nothing keeps its old file. A file is
rewritten only when its items change. tg, abl, jdn, khdaf and list sources have no
parser here and are left as they are."""
import json, os, re, html, time, concurrent.futures as cf
from datetime import datetime
import refresh_cats as rc

S = os.path.join(rc.ROOT, 'api', 's')
MIN_CAP = 20

def fetch_y24(s, old_d):
    k = s['k']; url = s['url'].rstrip('/')
    if k == 'y24s': url = 'https://www.yiddish24.com/shmisen'
    if k == 'y24v': url = 'https://www.yiddish24.com/video'
    m = re.search(r'/(?:items|torah)/(\d+)', url)
    return rc.y24_items(rc.get(url).decode('utf8', 'replace'), k, m.group(1) if m else '', old_d)

def fetch_show(s, old_d):
    """Kol Mevaser full news show (news/58): one audio file per card."""
    out = fetch_y24(s, old_d)
    for i in out: i.update({'s': 'km', 'km': 1, 'show': 1, 'n': 1, 'parts': [i['a']]})
    return out

def fetch_ta(s, old_d):
    out = []
    for x in json.loads(rc.get(s['url']))['lecture']:
        a = x.get('proxy_mp3_url'); when = x.get('date_to_show') or x.get('date_created')
        if not a or not when or any(x.get(f) for f in ('is_only_listenable_by_female', 'is_only_discoverable_by_female', 'is_torahanytime_plus', 'has_password')): continue
        sub = (x.get('subcategories') or [{}])[0]
        out.append({'s': s['k'], 't': (x.get('title') or '').strip(), 'u': 'https://www.torahanytime.com/lectures/%d' % x['id'],
                    'd': int(datetime.fromisoformat(when.replace('Z', '+00:00')).timestamp() * 1000),
                    'a': a, 'len': x.get('duration') or 0, 'im': '', 'g': sub.get('name') or ''})
    return out

W365 = re.compile(r'axil-post-title.*?<a\s+href="([^"]+)">(.*?)</a></h3>.*?<li>([A-Z][a-z]{2} \d{1,2} \d{4})</li>.*?<li>(\d{1,2}:\d{2} [AP]M)</li>', re.S)

def fetch_w365(s, old_d):
    out = []
    for u, t, day, clock in W365.findall(rc.get(s['url']).decode('utf8', 'replace')):
        d = datetime.strptime(day + ' ' + clock, '%b %d %Y %I:%M %p').replace(tzinfo=rc.NY)
        out.append({'s': s['k'], 't': rc.strip_tags(t), 'u': u, 'd': int(d.timestamp() * 1000), 'im': ''})
    return out

FETCH = {'y24': fetch_y24, 'kmshow': fetch_show, 'ta': fetch_ta, 'w365': fetch_w365,
         'yt': lambda s, o: rc.fetch_yt(s), 'rss': lambda s, o: rc.fetch_rss(s), 'bmz': None}

def ident(i):
    # some podcast feeds give every episode the same page link, so the audio file identifies it first
    a = i.get('a') or ''
    return (a.split('km-audio?u=')[-1] if a else '') or i.get('u') or ''

def one(s):
    path = os.path.join(S, s['k'])
    try: old = json.load(open(path))
    except Exception: old = {'s': s['k'], 'items': []}
    old_items = old.get('items') or []
    try:
        if s['type'] == 'bmz':
            ids = {int(m.group(1)): i.get('d', 0) for i in old_items for m in [re.search(r'i=(\d+)', i.get('u', ''))] if m}
            got = rc.fetch_bmz(s, ids)
        else:
            got = FETCH[s['type']](s, {i['u']: i.get('d', 0) for i in old_items if i.get('u')})
    except Exception as e:
        return s['k'], 'failed'
    if not got: return s['k'], 'empty'
    merged = {ident(i): i for i in old_items if ident(i)}
    new = 0
    for i in got:
        if ident(i) not in merged: new += 1
        merged[ident(i)] = {**merged.get(ident(i), {}), **i}
    items = sorted(merged.values(), key=lambda x: -(x.get('d') or 0))[:max(len(old_items), MIN_CAP)]
    if items == old_items: return s['k'], 'same'
    old.update({'s': s['k'], 'updated': int(time.time() * 1000), 'items': items})
    json.dump(old, open(path + '.tmp', 'w'), ensure_ascii=False, separators=(',', ':'))
    os.replace(path + '.tmp', path)
    return s['k'], 'new' if new else 'edited'

def latest():
    """api/music/latest: newest releases from the vetted music sources already in the site."""
    path = os.path.join(rc.ROOT, 'api', 'music', 'latest')
    old = json.load(open(path))
    reg = json.load(open(os.path.join(rc.ROOT, 'api', 'sources')))['sources']
    def items(keys):
        for k in keys:
            try: yield from json.load(open(os.path.join(S, k))).get('items') or []
            except Exception: pass
    yt = list(items(s['k'] for s in reg if s['k'].startswith('mus_') and s.get('type') == 'yt'))
    y24 = list(items(s['k'] for s in reg if s['k'].startswith('y24x')))
    album = re.compile(r'album|אלבום', re.I)
    now = time.time() * 1000 + 3600e3
    def top(pool, n):
        seen = {}
        for i in sorted(pool, key=lambda x: -(x.get('d') or 0)):
            if (i.get('d') or 0) <= now: seen.setdefault(i.get('v') or ident(i), i)
        return list(seen.values())[:n]
    new = {'videos': top([i for i in yt if not album.search(i.get('t', '')) and not i.get('sh')] + old.get('videos', []), 12),
           'albums': top([i for i in yt if album.search(i.get('t', ''))] + old.get('albums', []), 6),
           'singles': top(y24 + old.get('singles', []), 12)}
    if any(new[k] != old.get(k) for k in new):
        old.update(new); old['updated'] = int(time.time() * 1000)
        json.dump(old, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))

def main():
    reg = [s for s in json.load(open(os.path.join(rc.ROOT, 'api', 'sources')))['sources'] if s.get('type') in FETCH]
    with cf.ThreadPoolExecutor(8) as ex: res = list(ex.map(one, reg))
    count = {}
    for _, r in res: count[r] = count.get(r, 0) + 1
    print('sources', len(res), count)
    print('failed:', ','.join(k for k, r in res if r == 'failed') or '-')
    print('empty:', ','.join(k for k, r in res if r == 'empty') or '-')
    latest()

if __name__ == '__main__':
    main()
