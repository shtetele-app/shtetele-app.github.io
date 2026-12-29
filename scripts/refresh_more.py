#!/usr/bin/env python3
"""Refresh more frozen /data files, free tooling, best effort:
  data/news_media.json     - scene/news videos from data/videos.json cats.news
  data/roundup.json        - LLM Yiddish+English news roundup from api/c/news
  data/music_albums.json   - 'new' section rebuilt from data/music_fresh.json
  data/bul_paper.json      - bulletin read-along cards from data/km_text.json
"""
import json, os, re, time, urllib.request, urllib.error, urllib.parse, datetime
import llm_gate

from contextlib import nullcontext
import shared_news

UA = {'User-Agent': 'Mozilla/5.0 (compatible; shtetele-bot)'}
KEY = os.environ.get('OPENROUTER_API_KEY', '').strip()
MODELS = [
    'google/gemma-4-31b-it:free',
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'google/gemma-4-26b-a4b-it:free',
]
NOW_MS = int(time.time() * 1000)
NOW = datetime.datetime.now(datetime.timezone.utc)
HEB = re.compile(r'[\u0590-\u05FF]')


def load(path, default):
    try:
        return json.load(open(path))
    except Exception:
        return default


def save(path, obj):
    json.dump(obj, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('wrote', path)


_T0 = __import__('time').time()

def llm(system, items, parser, tries=2, strict=False):
    payload = '\n'.join('[%d] %s' % (i + 1, t) for i, t in enumerate(items))
    body = {'max_tokens': 8192, 'temperature': 0.2,
            'messages': [{'role': 'system', 'content': system},
                         {'role': 'user', 'content': payload}]}
    for attempt in range(min(2, tries * len(MODELS))):
        if time.time() - _T0 > 200:
            print('  llm budget spent, skipping')
            return None
        timeout = shared_news.timeout_for(_T0 + 200) if strict else 40
        if timeout <= 0: return None
        model = MODELS[attempt % len(MODELS)]
        body['model'] = model
        req = urllib.request.Request('https://openrouter.ai/api/v1/chat/completions',
                                     data=json.dumps(body).encode(),
                                     headers={'Authorization': 'Bearer ' + KEY,
                                              'Content-Type': 'application/json'})
        try:
            with (shared_news.watchdog(timeout) if strict else nullcontext()), urllib.request.urlopen(req, timeout=timeout) as r:
                j = json.load(r)
            if strict and not shared_news.timeout_for(_T0 + 200): return None
            content = ((j.get('choices') or [{}])[0].get('message', {}).get('content') or '').strip()
            m = re.search(r'\[.*\]', content, flags=re.S)
            return parser(json.loads(m.group(0)), len(items))
        except urllib.error.HTTPError as e:
            print('  llm %s HTTP %s %s' % (model, e.code, e.read()[:200]))
            if strict: shared_news.pause(20 if e.code == 429 else 5, _T0 + 200)
            else: time.sleep(20 if e.code == 429 else 5)
        except Exception as e:
            print('  llm %s err %s' % (model, str(e)[:80]))
            if strict: shared_news.pause(5, _T0 + 200)
            else: time.sleep(5)
    return None


def as_strs(arr, n):
    if not isinstance(arr, list) or len(arr) != n:
        raise ValueError('bad len')
    return [str(x).strip() for x in arr]


SN_EN = {'ywn': 'Yeshiva World News', 'vin': 'VIN News', 'matzav': 'Matzav',
         'monsey': 'Monsey Scoop', 'lakewood': 'Lakewood Scoop', 'bp24': 'BoroPark24'}
SN_YI = {'ywn': 'ישיבה וועלט נייעס', 'vin': 'וואס איז נייעס', 'matzav': 'מצב',
         'monsey': 'מאנסי סקופ', 'lakewood': 'לייקוואד סקופ', 'bp24': 'בארו פארק 24'}


# ---------------- news_media ----------------
NM_SRCS = {'ys_klal-live', 'ys_yiddishe-vinkel', 'yt_vin', 'yt_ji', 'yt_hamodia', 'yt_monsey', 'yt_jdn', 'yt_lkwd', 'yt_klallive',
           'abl_news', 'abl_reb', 'onedge'}


def do_news_media():
    v = load('data/videos.json', {})
    news = (v.get('cats') or {}).get('news') or []
    if not news:
        print('news_media: no cats.news')
        return
    keep = [i for i in news if i.get('s') in NM_SRCS or i.get('s', '').startswith('y24n')]
    keep = sorted(keep, key=lambda x: -x.get('d', 0))[:30]
    cache = load('data/news_media.json', {}).get('tr') or {}

    def nm_key(i):
        return i.get('v') or i.get('u') or ''

    en_idx = [n for n, i in enumerate(keep) if not HEB.search(i.get('t', ''))]
    for n in en_idx:
        if nm_key(keep[n]) in cache:
            keep[n]['_yi'] = cache[nm_key(keep[n])]
    todo = [n for n in en_idx if '_yi' not in keep[n]]
    if todo and KEY and llm_gate.due('titles', 360):
        tr = llm('Translate each English video title into natural Hasidic Yiddish (Hebrew script). '
                 'Return a JSON array of Yiddish strings, one per input, same order. JSON only.',
                 [keep[n]['t'] for n in todo], as_strs)
        if tr:
            for n, yi in zip(todo, tr):
                if yi and HEB.search(yi):
                    keep[n]['_yi'] = yi
                    if nm_key(keep[n]):
                        cache[nm_key(keep[n])] = yi
    out = []
    for i in keep:
        T = i.get('_yi') or i.get('t', '')
        if not T:
            continue
        it = {'T': T, 'im': i.get('im', ''), 'd': i.get('d', 0), 's': 'yt' if i.get('v') else i.get('s', '').split('_')[0],
              'u': i.get('u') or ('https://www.youtube.com/watch?v=' + i['v'] if i.get('v') else '')}
        if i.get('v'):
            it['v'] = i['v']
            it['ch'] = i.get('sn', '')
        elif i.get('vu'):
            it['vu'] = i['vu']
        out.append(it)
    if out:
        save('data/news_media.json', {'updated': NOW.replace(microsecond=0).isoformat().replace('+00:00', 'Z'),
                                      'items': out, 'tr': dict(list(cache.items())[-500:])})


# ---------------- roundup ----------------
RU_SYS = (
    'You write a Haredi-community news roundup. For each numbered English news item '
    '"TITLE || DESCRIPTION" return one JSON object with: '
    '"hy": 3-6-word Yiddish headline, "ty": 1-2 sentence Yiddish summary (standard Hasidic Yiddish, Hebrew script), '
    '"he": 3-6-word English headline, "te": 1-2 sentence English summary, '
    '"c": one of ny, world, israel, jewish. '
    'Return a JSON array, exactly one object per input, same order. JSON only.')


def do_roundup():
    news = load('api/c/news', {'items': []})
    fresh = shared_news.eligible(news.get('items', []), NOW_MS)
    if not fresh:
        print('roundup: nothing fresh')
        return
    old = load('data/roundup.json', {})
    cache = {}
    for y, e in zip(old.get('items_yi') or [], old.get('items_en') or []):
        if y.get('ref'):
            cache[y['ref']] = {'hy': y.get('h', ''), 'ty': y.get('t', ''),
                               'he': e.get('h', ''), 'te': e.get('t', ''),
                               'c': y.get('c', 'world')}
    sharing = shared_news.enabled()
    if sharing:
        handoff = shared_news.cached()
        for item in fresh:
            row = handoff.get(shared_news.revision(item))
            if row and item.get('u') and item['u'] not in cache: cache[item['u']] = row
    todo = [i for i in fresh if i.get('u', '') not in cache]
    if sharing: print('shared-news: roundup fallback candidates=%d' % len(todo))
    if not sharing:
        todo = sorted(todo, key=lambda i: -i.get('d', 0))[:20]
    if todo and KEY and llm_gate.due('roundup', 60, quiet_utc=(6, 7, 8, 9)):
        def parse(arr, n):
            if not isinstance(arr, list) or len(arr) != n:
                raise ValueError('bad len')
            return arr
        got = llm(RU_SYS, ['%s || %s' % (i.get('t', ''), (i.get('x') or '')[:300]) for i in todo], parse, strict=sharing)
        if got:
            for src, o in zip(todo, got):
                cache[src.get('u', '')] = {'hy': str(o.get('hy', '')).strip(), 'ty': str(o.get('ty', '')).strip(),
                                           'he': str(o.get('he', '')).strip(), 'te': str(o.get('te', '')).strip(),
                                           'c': o.get('c', 'world')}
    elif todo:
        print('roundup: %d new items, no LLM key; using cache only' % len(todo))
    yi, en, srcs_yi, srcs_en = [], [], [], []
    for src in fresh:
        o = cache.get(src.get('u', ''))
        if not o:
            continue
        try:
            d_iso = datetime.datetime.fromtimestamp(src['d'] / 1000, datetime.timezone.utc).isoformat().replace('+00:00', 'Z')
            b = {'c': o.get('c', 'world'), 'd': d_iso, 'ref': src.get('u', '')}
            if src.get('im'):
                b['img'] = src['im']
            y = dict(b, t=o['ty'], h=o['hy'],
                     s=[SN_YI.get(src['s'], src['s'])])
            e = dict(b, t=o['te'], h=o['he'],
                     s=[SN_EN.get(src['s'], src['s'])])
            if y['t'] and e['t']:
                yi.append(y)
                en.append(e)
                srcs_yi.append(y['s'][0])
                srcs_en.append(e['s'][0])
        except Exception:
            continue
    if not yi:
        print('roundup: no cached/new translations for current items; keeping old')
        return
    if (old.get('items_yi') or []) == yi:
        print('roundup: unchanged, skipping write')
        return
    rounds = old.get('rounds') or []
    if old.get('updated') and old.get('items_yi'):
        rounds = [{'updated': old['updated'], 'window_min': old.get('window_min', 15),
                   'items_yi': old.get('items_yi'), 'items_en': old.get('items_en'),
                   'sources': old.get('sources', [])}] + rounds
    today = NOW.date().isoformat()
    rounds = [r for r in rounds if (r.get('updated') or '')[:10] == today][:25]
    upd = NOW.replace(microsecond=0).isoformat().replace('+00:00', 'Z')
    save('data/roundup.json', {'updated': upd, 'window_min': 15,
                               'items_yi': yi, 'items_en': en,
                               'sources': sorted(set(srcs_en)), 'rounds': rounds})


# ---------------- music_albums 'new' ----------------

def do_music_albums():
    mf = load('data/music_fresh.json', {})
    ma = load('data/music_albums.json', None)
    if not ma or 'new' not in ma:
        print('music_albums: old file missing, skipping')
        return
    fresh = []
    for grp in ('albums', 'singles', 'videos'):
        for i in mf.get(grp) or []:
            it = {'s': i.get('k') or i.get('s', ''), 'kind': i.get('kind', grp[:-1]),
                  't': i.get('t', ''), 'img': i.get('img', ''),
                  'year': (i.get('rd') or '')[:4], 'len': i.get('len', 0),
                  'fs': int(i.get('d', 0) / 1000)}
            if i.get('v'):
                it['v'] = i['v']
            fresh.append(it)
    fresh = [i for i in fresh if i['t']][:14]
    if not fresh:
        print('music_albums: nothing fresh')
        return
    ma['new'] = {'title_yi': 'נייע מוזיק', 'title_en': 'New music',
                 'updated': int(time.time()), 'items': fresh}
    ma['updated'] = NOW.replace(microsecond=0).isoformat()
    save('data/music_albums.json', ma)


# ---------------- bul_paper ----------------
TRAFFIC = re.compile(r'טר[אע]?פיק|פארקער|traffic', re.I)


def tx_key(src):
    u = src or ''
    m = re.search(r'[?&]u=([^&]+)', u)
    if m:
        u = urllib.parse.unquote(m.group(1))
    if u.startswith('/api/kh'):
        return ''
    u = u.split('?')[0]
    b = u.split('/')[-1]
    b = re.sub(r'\.(mp3|mp4|m4a|wav)$', '', b, flags=re.I)
    if len(b) < 8:
        b = '_'.join(u.split('/')[-3:])
        b = re.sub(r'\.(mp3|mp4|m4a|wav)$', '', b, flags=re.I)
    return re.sub(r'[^A-Za-z0-9_-]', '_', b)


def do_bul_paper():
    listen = load('api/c/listen', {'items': []})
    km = load('data/km_text.json', {'items': []})
    texts = sorted(km.get('items', []), key=lambda x: x.get('d', 0))
    if not texts:
        print('bul_paper: no km_text')
        return
    old = load('data/bul_paper.json', {'k': {}})
    out = dict(old.get('k') or {})
    n_new = 0
    for kl in listen.get('items', []):
        if not kl.get('km') or not kl.get('parts'):
            continue
        win = [t for t in texts if abs(t.get('d', 0) - kl['d']) <= 20 * 60e3]
        if not win:
            continue
        for part, t in zip(kl['parts'], win):
            k = tx_key(part)
            if not k or k in out:
                continue
            h = t.get('t', '')
            e = {'h': h, 'im': '', 'mh': '', 's': (t.get('x') or '')[:400], 'ps': 'yiddish24'}
            if TRAFFIC.search(h):
                e['tr'] = 1
            out[k] = e
            n_new += 1
    if n_new or not old.get('updated'):
        save('data/bul_paper.json', {'updated': NOW.replace(microsecond=0).isoformat().replace('+00:00', 'Z'),
                                     'k': dict(list(out.items())[-400:])})
    else:
        print('bul_paper: no new keys')


for fn in (do_news_media, do_roundup, do_music_albums, do_bul_paper):
    try:
        fn()
    except Exception as e:
        print('%s failed: %s' % (fn.__name__, str(e)[:120]))
