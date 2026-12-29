#!/usr/bin/env python3
"""Refresh data/videos.json, data/ahblick_videos.json and the videos part of
data/music_fresh.json from public YouTube channel RSS feeds (the channel ids are
already in videos.json 'sources') and the public video listing pages of ahblicklive.com.
Old items stay as fallback; new ones are merged in (dedupe by id), newest first."""
import yidstatus
import json, re, html, time, os, urllib.request, urllib.parse, concurrent.futures as cf, xml.etree.ElementTree as ET, email.utils, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VP = os.path.join(ROOT, 'data', 'videos.json')
AP = os.path.join(ROOT, 'data', 'ahblick_videos.json')
MP = os.path.join(ROOT, 'data', 'music_fresh.json')
UA = {'User-Agent': 'Mozilla/5.0'}
CAP = {'news': 120, 'mus': 160, 'sim': 80, 'shiur': 80, 'int': 120}
MAXAGE = 60 * 86400 * 1000
NOW = int(time.time() * 1000)

def get(u, t=25):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read()

def yt(sid, src):
    try:
        root = ET.fromstring(get('https://www.youtube.com/feeds/videos.xml?channel_id=' + src['ch']))
    except Exception:
        return sid, []
    ns = {'a': 'http://www.w3.org/2005/Atom', 'y': 'http://www.youtube.com/xml/schemas/2015', 'm': 'http://search.yahoo.com/mrss/'}
    out = []
    for e in root.findall('a:entry', ns)[:15]:
        v = e.findtext('y:videoId', '', ns); t = e.findtext('a:title', '', ns)
        try: d = int(datetime.datetime.fromisoformat(e.findtext('a:published', '', ns)).timestamp() * 1000)
        except Exception: continue
        if not v or not t: continue
        it = {'s': sid, 'sn': src['n']}
        if src.get('en'): it['en'] = src['en']
        it.update({'t': t, 'd': d, 'v': v, 'im': 'https://i.ytimg.com/vi/%s/mqdefault.jpg' % v})
        out.append(it)
    return sid, out

ABL = 'https://ahblicklive.com/'
ABL_PAGES = {  # source id -> (listing page, category)
    'abl_news': ('video.php?s=' + urllib.parse.quote('אידישע נייעס') + '&allowed_categories=2', 'news'),
    'abl_reb': ('video.php?s=' + urllib.parse.quote('רבישע נייעס'), 'news'),
    'abl_mus': ('video.php?s=' + urllib.parse.quote('היכל הנגינה') + '&allowed_categories=2', 'mus'),
    'abl_pod': ('video.php?s=' + urllib.parse.quote('פאדקעסט') + '&allowed_categories=2', 'int'),
}

def abl(sid, page, cat, sn):
    try: h = get(ABL + page).decode('utf8', 'replace')
    except Exception: return sid, []
    out = []
    for blk in h.split('data-u_id="')[1:]:
        uid = blk[:blk.find('"')]
        srcs = re.findall(r'<source src="(new_ded_video/[^"]+\.mp4)"', blk[:3000])
        post = re.search(r'data-load_poster="([^"]+)"', blk[:3000])
        ti = re.search(r'class="post-title"[^>]*><a [^>]*data-tip="([^"]*)"', blk[:6000])
        dur = re.search(r'data-duration="([\d.]+)"', blk[:3000])
        if not (uid and srcs and ti): continue
        good = [s for s in srcs if not s.endswith('/240.mp4')] or srcs
        vu = next((s for s in good if s.endswith('/360.mp4')), good[-1])
        it = {'id': 'abl:%s:0' % uid, 's': sid, 'sn': sn, 't': html.unescape(ti.group(1)).strip(),
              'd': NOW - NOW % 3600000 - len(out) * 600000, 'vu': ABL + vu, 'c': cat}
        if post: it['im'] = ABL + post.group(1)
        if dur: it['len'] = int(float(dur.group(1)))
        it['src'] = 'מקור: א בליק'
        out.append(it)
    return sid, out

def key(x): return x.get('v') or x.get('vu') or x['t']

def main():
    V = json.load(open(VP)); A = json.load(open(AP)); S = V['sources']
    before = json.dumps(V['cats'], sort_keys=True) + json.dumps(A['items'], sort_keys=True)
    new_yt, new_abl = [], []
    with cf.ThreadPoolExecutor(12) as ex:
        fs = [ex.submit(yt, k, s) for k, s in S.items() if s.get('ch')]
        fs += [ex.submit(abl, k, p, c, S[k]['n']) for k, (p, c) in ABL_PAGES.items() if k in S]
        for f in fs:
            sid, items = f.result()
            (new_abl if sid.startswith('abl_') else new_yt).extend(items)
    got = len(new_yt) + len(new_abl)
    if len(new_yt) < 50:  # feeds mostly unreachable: leave data alone
        print('too few youtube items (%d), not touching data' % len(new_yt)); return
    ys_sources, ys_items = yidstatus.load()
    for k, s in ys_sources.items(): S.setdefault(k, {**s, 'shown': 0})
    new_yt.extend(ys_items)
    # ahblick file
    seen = {x['id']: x for x in A['items']}
    added_a = 0
    for x in new_abl:
        if x['id'] not in seen:
            A['items'].append(x); seen[x['id']] = x; added_a += 1
    A['items'].sort(key=lambda x: -x['d']); A['items'] = [x for x in A['items'] if NOW - x['d'] < 120 * 86400 * 1000][:500]
    A['updated'] = NOW
    # videos.json
    added_v = 0
    for cat in V['cats']:
        cur = V['cats'][cat]; ids = {key(x) for x in cur}
        for x in new_yt:
            if S[x['s']].get('c') == cat and key(x) not in ids and NOW - x['d'] < MAXAGE:
                cur.append(x); ids.add(key(x)); added_v += 1
        for x in new_abl:
            if x['c'] == cat and key(x) not in ids:
                y = {k: x[k] for k in ('s', 'sn', 't', 'd', 'vu', 'im') if k in x}
                cur.append(y); ids.add(key(x)); added_v += 1
        cur.sort(key=lambda x: -x['d'])
        V['cats'][cat] = [x for i, x in enumerate(cur) if i < 40 or NOW - x['d'] < MAXAGE][:CAP.get(cat, 120)]
    for sid, s in S.items():
        s['count'] = sum(1 for c in V['cats'].values() for x in c if x.get('s') == sid)
    if json.dumps(V['cats'], sort_keys=True) + json.dumps(A['items'], sort_keys=True) == before:
        print('no change'); return
    V['updated'] = NOW
    json.dump(V, open(VP, 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(A, open(AP, 'w'), ensure_ascii=False, separators=(',', ':'))
    # music_fresh: newest YouTube music videos
    M = json.load(open(MP))
    mv = sorted([x for x in V['cats'].get('mus', []) if x.get('v') and x['s'].startswith('mus_')], key=lambda x: -x['d'])[:20]
    if mv: M['videos'] = mv
    M['updated'] = NOW
    json.dump(M, open(MP, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('youtube fetched %d, ahblick fetched %d, added videos.json %d, ahblick file %d' % (len(new_yt), len(new_abl), added_v, added_a))
main()
