#!/usr/bin/env python3
"""Refresh data/km_text.json (Kol Mevaser written bulletin), data/km_newsaud.json
(daily show metadata) and data/levayos.json (levayos/shiva from public RSS).
Public sources only; keeps old items as fallback; audio stays on the source
(we link out, we do not mirror mp3s)."""
import json, re, html, time, urllib.request, urllib.parse, email.utils, xml.etree.ElementTree as ET

UA = {'User-Agent': 'Mozilla/5.0'}
NOW = int(time.time() * 1000)

def get(u):
    r = urllib.request.Request(u, headers=UA)
    return urllib.request.urlopen(r, timeout=25).read()

def clean(s, n=20000):
    s = re.sub(r'<br\s*/?>', ' • ', s or '')
    s = re.sub(r'<[^>]+>', ' ', html.unescape(s))
    s = re.sub(r'\s+', ' ', s).strip()
    return s[:n]

def items_from(u):
    s = get(u).decode('utf-8', 'replace')
    out = []
    for raw in re.findall(r"data-item='([^']*)'", s):
        try: out.append(json.loads(html.unescape(raw)))
        except Exception: pass
    return out, s

def ts_of(d):
    m = re.search(r'_(\d{10})\.mp3', d.get('musicpath') or '')
    if m: return int(m.group(1)) * 1000
    m = re.search(r'_(\d{12})\d{2}\.mp3', d.get('musicpath') or '')  # YYMMDDhhmmss
    if m:
        v = m.group(1)
        try: return int(time.mktime((2000 + int(v[0:2]), int(v[2:4]), int(v[4:6]), int(v[6:8]), int(v[8:10]), int(v[10:12]), 0, 0, -1)) * 1000)
        except Exception: pass
    return NOW

# ---------- 1) written bulletin: data/km_text.json ----------
try:
    cur = json.load(open('data/km_text.json'))
except Exception:
    cur = {'updated': 0, 'items': []}
try:
    raw, _ = items_from('https://www.yiddish24.com/news/57')
    got = []
    for d in raw:
        got.append({'id': str(d.get('id', '')), 'd': ts_of(d), 't': clean(d.get('title'), 300),
                    'x': clean(d.get('subtitle')), 'im': d.get('image') or '', 's': ''})
    got = [g for g in got if g['id'] and g['t']]
    if got:
        old = {i['id']: i for i in cur.get('items', [])}
        for g in got: old[g['id']] = g
        items = sorted(old.values(), key=lambda i: -i['d'])[:40]
        json.dump({'updated': NOW, 'items': items}, open('data/km_text.json', 'w'), ensure_ascii=False)
        print('km_text:', len(items), 'items, newest', items[0]['id'])
except Exception as e:
    print('km_text FAILED (kept old):', e)

# ---------- 2) daily show metadata: data/km_newsaud.json ----------
try:
    cur = json.load(open('data/km_newsaud.json'))
except Exception:
    cur = {'updated': 0, 'items': []}
try:
    raw, _ = items_from('https://www.yiddish24.com/news/58')
    got = []
    for d in raw[:6]:
        t = clean(d.get('subtitle'), 400) or clean(d.get('title'), 300)
        # full show notes live on the item page's text-content-area
        try:
            ps = get(d['url']).decode('utf-8', 'replace')
            m = re.search(r'<div class="text-content-area">(.*?)</div>', ps, re.S)
            if m and len(clean(m.group(1))) > len(t): t = clean(m.group(1))
        except Exception:
            pass
        dur = d.get('duration') or ''
        mm = re.match(r'(\d+):(\d+)', dur)
        got.append({'id': str(d.get('id', '')), 'd': ts_of(d), 'c': '58', 'show': 'אידישע נייעס',
                    't': t, 'a': d.get('musicpath') or '', 'len': int(mm.group(1)) * 60 + int(mm.group(2)) if mm else 0,
                    'u': d.get('url') or ''})
    got = [g for g in got if g['id']]
    if got:
        old = {i['id']: i for i in cur.get('items', [])}
        for g in got: old[g['id']] = g
        items = sorted(old.values(), key=lambda i: -i['d'])[:10]
        json.dump({'updated': NOW, 'items': items}, open('data/km_newsaud.json', 'w'), ensure_ascii=False)
        print('km_newsaud:', len(items), 'items, newest', items[0]['id'])
except Exception as e:
    print('km_newsaud FAILED (kept old):', e)

# ---------- 2b) voice bulletin feed for the app: api/c/listen ----------
# Kol Mevaser posts its short voice bulletins as one clip per story on
# https://www.yiddish24.com/news/57 (since Nov 18, 2026 - news/310 is retired;
# its own last post says the updates moved to the main bulletin news).
# Clips posted within 20 minutes of each other form one bulletin (played as parts).
# Audio plays through the worker's /km-audio route: yiddish24's CDN 403s without
# a yiddish24 Referer, so direct mp3 links fail from the site.
try:
    raw, _ = items_from('https://www.yiddish24.com/news/57')
    clips = []
    seen = set()
    for d in raw:
        mp = d.get('musicpath') or ''
        m = re.search(r'_(\d{10})\.mp3', mp)
        cid = str(d.get('id', ''))
        if not mp or not m or not cid or cid in seen:
            continue
        seen.add(cid)
        clips.append({'id': cid, 'ts': int(m.group(1)), 'mp': mp})
    clips.sort(key=lambda c: -c['ts'])
    if clips:
        batches = []
        for c in clips:
            if batches and batches[-1][-1]['ts'] - c['ts'] <= 20 * 60:
                batches[-1].append(c)
            else:
                batches.append([c])
        items = []
        for b in batches[:24]:
            b.sort(key=lambda c: c['ts'])  # play in posted order
            dms = b[-1]['ts'] * 1000
            parts = ['https://shtetele-ask.sechel-ai.workers.dev/km-audio?u=' + urllib.parse.quote(c['mp'], safe='') for c in b]
            items.append({'s': 'km', 't': 'קול מבשר בולעטין',
                          'u': 'https://www.yiddish24.com/news/57#b%d' % dms, 'd': dms, 'n': len(parts),
                          'km': 1, 'parts': parts, 'a': parts[0], 'im': ''})
        # keep older bulletins from the current file for the archive list
        try:
            prev = json.load(open('api/c/listen'))
            have = {i['d'] for i in items}
            for i in prev.get('items', []):
                if i.get('km') and i.get('d') and i['d'] not in have and (i.get('parts') or i.get('a')):
                    # old same-origin /km-audio parts 404 on GitHub Pages: point them at the worker
                    if i.get('parts'):
                        i['parts'] = [('https://shtetele-ask.sechel-ai.workers.dev' + p) if p.startswith('/km-audio') else p for p in i['parts']]
                    if isinstance(i.get('a'), str) and i['a'].startswith('/km-audio'):
                        i['a'] = 'https://shtetele-ask.sechel-ai.workers.dev' + i['a']
                    items.append(i); have.add(i['d'])
        except Exception:
            pass
        items.sort(key=lambda i: -i['d'])
        items = items[:24]
        json.dump({'cat': 'listen', 'updated': NOW, 'failed': [], 'items': items},
                  open('api/c/listen', 'w'), ensure_ascii=False)
        print('listen:', len(items), 'bulletins, newest', items[0]['d'])
    else:
        print('listen: no clips found (kept old)')
except Exception as e:
    print('listen FAILED (kept old):', e)

# ---------- 3) levayos from public RSS: data/levayos.json ----------
FEEDS = {
    'ywn': 'https://www.theyeshivaworld.com/feed',
    'vin': 'https://www.vosizneias.com/feed/',
    'matzav': 'https://matzav.com/feed/',
    'monsey': 'https://monseyscoop.com/feed/',
    'lakewood': 'https://thelakewoodscoop.com/feed/',
    'bp24': 'https://www.boropark24.com/feed',
}
LEV = re.compile(r'\blevayas?\b|\blevayahs?\b|\bkevurah\b|\bkevura\b|\bpetirah?\b|passed away|passing of|\bniftar\b|\bnichum\b|\bshivahs?\b|נפטר|נפטרה|לוויה|לוויית|כבורה|שבעה|אבלים', re.I)
NAME = re.compile(r'(?:petira|petirah|passing|levaya|levayah) of\s+([^;,–—]{3,80})', re.I)
HONOR = re.compile(r'z"?l\b|ztz"?l|ע"ה|ז"ל|זצ"ל', re.I)  # kept for reference; never sufficient alone

# Ambiguous records stay out: a title that also reads as a simcha, birth, anniversary or
# remembrance is never a levaya. The title must carry a real passing signal on its own.
BAD = re.compile(r"mazel? tov|simcha|baby|newborn|\bborn\b|birth|welcomes?|\bbris\b|engage|vort\b|wedding|chasun|bar mitzvah|bas mitzvah|yahrzeit|yartzeit|anniversary|years since|remembering|in memory|siyum|dedicat|\bhonou?r|מזל טוב|שמחה|נולד|ברית|חתונה|בן זכר|יאהרצייט|יארצייט", re.I)

def is_levaya(title, desc=''):
    t = title or ''
    if BAD.search(t) or BAD.search(desc or ''): return False
    return bool(LEV.search(t))

def hash_id(u):
    h = 0
    for ch in u: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return 'r' + format(h, 'x')

try:
    cur = json.load(open('data/levayos.json'))
except Exception:
    cur = {'updated': 0, 'date': '', 'items': [], 'credit': ''}
# re-check what is already stored with the same rule, so earlier mistakes drop out
items = {i.get('source_url') or i['id']: i for i in cur.get('items', [])
         if i.get('kind') != 'news' or is_levaya(i.get('name', ''), i.get('summary', ''))
         or (i.get('source_url') and is_levaya(i['source_url'].rstrip('/').rsplit('/', 1)[-1].replace('-', ' '), i.get('summary', '')))}
new_n = 0
feeds_ok = 0
for sid, u in FEEDS.items():
    try:
        data = get(u)
        feeds_ok += 1
        try:
            root = ET.fromstring(data)
        except ET.ParseError:
            txt = re.sub(r'&(?!amp;|lt;|gt;|quot;|apos;|#)', '&amp;', data.decode('utf-8', 'replace'))
            txt = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', txt)
            try:
                root = ET.fromstring(txt)
            except ET.ParseError:
                # last resort: regex the item blocks
                for b in re.findall(r'<item>(.*?)</item>', txt, re.S):
                    gm = lambda tag: (re.search(r'<%s>(.*?)</%s>' % (tag, tag), b, re.S) or [None, ''])[1]
                    t2 = clean(re.sub(r'</?\w[^>]*>', '', gm('title')), 300)
                    l2 = gm('link').strip()
                    if t2 and l2 and is_levaya(t2):
                        items[l2] = {'id': hash_id(l2), 'kind': 'news', 'name': (NAME.search(t2).group(1).strip() if NAME.search(t2) else t2),
                                     'name_en': '', 'female': False, 'title': '', 'father': '', 'age': None,
                                     'town': '', 'town_en': '', 'big': False,
                                     'levaya': {'time': '', 'date': '', 'place': '', 'addr': ''},
                                     'kevura': {'time': '', 'date': '', 'place': '', 'addr': ''},
                                     'shiva': {'addr': '', 'until': ''},
                                     'summary': '', 'date': time.strftime('%Y-%m-%d'), 'ts': NOW,
                                     'drop_after': NOW + 3 * 86400000, 'source': sid, 'source_url': l2}
                        new_n += 1
                continue
        for it in root.iter('item'):
            t = clean(it.findtext('title'), 300); link = (it.findtext('link') or '').strip()
            if not t or not link: continue
            x = clean(it.findtext('description'), 600)
            # title must carry the signal; a description-only mention of a passing is just news
            if not is_levaya(t, x): continue
            try: ts = int(email.utils.parsedate_to_datetime(it.findtext('pubDate')).timestamp() * 1000)
            except Exception: ts = NOW
            nm = NAME.search(t)
            items[link] = {'id': hash_id(link), 'kind': 'news', 'name': nm.group(1).strip() if nm else t,
                           'name_en': '', 'female': False, 'title': '', 'father': '', 'age': None,
                           'town': '', 'town_en': '', 'big': False,
                           'levaya': {'time': '', 'date': '', 'place': '', 'addr': ''},
                           'kevura': {'time': '', 'date': '', 'place': '', 'addr': ''},
                           'shiva': {'addr': '', 'until': ''},
                           'summary': x, 'date': time.strftime('%Y-%m-%d', time.gmtime(ts / 1000)),
                           'ts': ts, 'drop_after': ts + 3 * 86400000, 'source': sid, 'source_url': link}
            new_n += 1
    except Exception as e:
        print('feed failed:', sid, e)
def alive(i):
    da = i.get('drop_after', 0)
    if isinstance(da, str):
        try: return time.mktime(time.strptime(da, '%Y-%m-%d')) * 1000 >= NOW
        except Exception: return False
    return da >= NOW
allit = [i for i in items.values() if alive(i)]
allit.sort(key=lambda i: -i.get('ts', 0))
allit = allit[:60]
# levayos must go stale honestly: write even an empty list when feeds answered
if allit or feeds_ok:
    cur['items'] = allit; cur['updated'] = NOW
    cur['date'] = time.strftime('%Y-%m-%d', time.gmtime())
    json.dump(cur, open('data/levayos.json', 'w'), ensure_ascii=False)
print('levayos:', len(allit), 'items,', new_n, 'new from RSS, feeds ok:', feeds_ok)
