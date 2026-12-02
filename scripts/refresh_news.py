#!/usr/bin/env python3
"""Refresh api/c/news from public RSS feeds. Keeps old items as fallback."""
import json, re, html, time, urllib.request, email.utils, xml.etree.ElementTree as ET
FEEDS = {
    'ywn': 'https://www.theyeshivaworld.com/feed',
    'vin': 'https://www.vosizneias.com/feed/',
    'matzav': 'https://matzav.com/feed/',
    'monsey': 'https://monseyscoop.com/feed/',
    'lakewood': 'https://thelakewoodscoop.com/feed/',
    'bp24': 'https://www.boropark24.com/feed',
}
PATH = 'api/c/news'
def get(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(r, timeout=25).read()
def clean(s, n=220):
    s = re.sub(r'<[^>]+>', ' ', html.unescape(s or ''))
    s = re.sub(r'\s+', ' ', s).strip()
    return s[:n]
def parse(sid, data):
    out = []
    root = ET.fromstring(data)
    for it in root.iter('item'):
        t = clean(it.findtext('title'), 300); u = (it.findtext('link') or '').strip()
        if not t or not u: continue
        try: d = int(email.utils.parsedate_to_datetime(it.findtext('pubDate')).timestamp() * 1000)
        except Exception: d = int(time.time() * 1000)
        im = ''
        for e in it:
            if e.tag.endswith('content') or e.tag.endswith('thumbnail'):
                im = e.get('url') or im
        if not im:
            m = re.search(r'<img[^>]+src="([^"]+)"', it.findtext('{http://purl.org/rss/1.0/modules/content/}encoded') or it.findtext('description') or '')
            im = m.group(1) if m else ''
        x = clean(it.findtext('description'))
        out.append({'s': sid, 't': t, 'u': u, 'd': d, 'a': '', 'len': 0, 'im': im, 'x': x, 'rd': 'f'})
    return out
try: cur = json.load(open(PATH))
except Exception: cur = {'cat': 'news', 'items': []}
items = {i['u'].split('?')[0]: i for i in cur.get('items', [])}
failed = []
for sid, u in FEEDS.items():
    try:
        for i in parse(sid, get(u)): items[i['u'].split('?')[0]] = i
    except Exception as e:
        failed.append(sid)
allit = sorted(items.values(), key=lambda i: -i['d'])
cut = int(time.time() * 1000) - 14 * 86400000
allit = [i for i in allit if i['d'] >= cut][:200]
if allit:
    cur['items'] = allit; cur['updated'] = int(time.time() * 1000); cur['failed'] = failed
    json.dump(cur, open(PATH, 'w'), ensure_ascii=False)
print(len(allit), 'items; failed:', failed)
