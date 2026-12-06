#!/usr/bin/env python3
"""Refresh simcha data from free RSS feeds:
  api/simx          - raw live list (app merges it over data/simchas.json)
  data/simchas.json - the Yiddish writeup file; new raw items get an LLM
                      Yiddish line via OpenRouter (same models as yt_make.py)
Sources: simchaspot, collive, anash, matzav, chinfo (the set api/simx used).
"""
import json, os, re, sys, time, hashlib, html, urllib.request, urllib.error, datetime
import xml.etree.ElementTree as ET
import email.utils

UA = {'User-Agent': 'Mozilla/5.0 (compatible; shtetele-bot)'}
KEY = os.environ.get('OPENROUTER_API_KEY', '').strip()
MODELS = [
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3.5-super-vl:free',
    'baidu/ernie-5.5-flash-preview:free',
]
FEEDS = {
    'simchaspot': 'https://simchaspot.com/feed/',
    'collive': 'https://collive.com/category/simchas/feed/',
    'anash': 'https://anash.org/feed/',
    'matzav': 'https://matzav.com/category/simchos/feed/',
    'chinfo': 'https://chinfo.org/feed/',
}
ALL_SIMCHA = {'simchaspot', 'collive', 'matzav'}  # category feeds: every item is a simcha
SIM_RE = re.compile(r'simcha|engagement|wedding|chassun|chassene|l.chaim|vort|bar mitzvah|br is|brin\b', re.I)
NOW_MS = int(time.time() * 1000)


def get(u, timeout=25):
    r = urllib.request.Request(u, headers=UA)
    return urllib.request.urlopen(r, timeout=timeout).read()


def clean(s, n=300):
    s = re.sub(r'<[^>]+>', ' ', html.unescape(s or ''))
    return re.sub(r'\s+', ' ', s).strip()[:n]


def sid10(s):
    return hashlib.md5(s.encode()).hexdigest()[:10]


def parse_feed(src, data):
    out = []
    root = ET.fromstring(data)
    for it in root.iter('item'):
        title = clean(it.findtext('title'), 250)
        cats = [c.text or '' for c in it.findall('category')]
        if src in ALL_SIMCHA:
            is_sim = True
        else:
            is_sim = bool(SIM_RE.search(title + ' ' + ' '.join(cats)))
        if not is_sim or not title:
            continue
        try:
            d = int(email.utils.parsedate_to_datetime(it.findtext('pubDate')).timestamp() * 1000)
        except Exception:
            d = NOW_MS
        m = re.match(r'(?i)(wedding|engagement|l.chaim|vort|bar mitzvah|br is)\s+of\s+(.+?)\s+and\s+(.+)$', title)
        if m:
            kindw = m.group(1).lower()
            k = {'wedding': 'chas', 'engagement': 'sd', "l'chaim": 'sd', 'vort': 'sd',
                 'bar mitzvah': 'bm', 'br is': 'br'}.get(kindw, 'ot')
            names = m.group(2) + ' – ' + m.group(3)
        else:
            k = 'ot'
            names = title
        pm = re.search(r'\(([^()]{3,60})\)\s*$', names)
        p = pm.group(1) if pm else ''
        w = re.sub(r'\s*\([^()]*\)\s*$', '', names).strip()
        out.append({'id': sid10(src + ':' + title), 'k': k, 'w': w, 'p': p, 'd': d,
                    'g': 'o', 's': src, 'en': 1, 'w_en': w, 'p_en': p})
    return out


_T0 = __import__('time').time()

def llm_list(system, items, tries_per_model=2):
    payload = '\n'.join('[%d] %s' % (i + 1, t) for i, t in enumerate(items))
    body = {'max_tokens': 4096, 'temperature': 0.2,
            'messages': [{'role': 'system', 'content': system},
                         {'role': 'user', 'content': payload}]}
    for attempt in range(tries_per_model * len(MODELS)):
        if time.time() - _T0 > 200:
            print('  llm budget spent, skipping')
            return None
        model = MODELS[attempt % len(MODELS)]
        body['model'] = model
        req = urllib.request.Request('https://openrouter.ai/api/v1/chat/completions',
                                     data=json.dumps(body).encode(),
                                     headers={'Authorization': 'Bearer ' + KEY,
                                              'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                j = json.load(r)
            content = ((j.get('choices') or [{}])[0].get('message', {}).get('content') or '').strip()
            m = re.search(r'\[.*\]', content, flags=re.S)
            arr = json.loads(m.group(0))
            if not isinstance(arr, list) or len(arr) != len(items):
                raise ValueError('bad len')
            return [str(x).strip() for x in arr]
        except urllib.error.HTTPError as e:
            print('  llm %s HTTP %s' % (model, e.code))
            time.sleep(20 if e.code == 429 else 5)
        except Exception as e:
            print('  llm %s err %s' % (model, str(e)[:80]))
            time.sleep(5)
    return None


KIND_YI = {'chas': 'חתונה פון', 'sd': 'תנאים פון', 'tn': 'תנאים פון', 'br': 'ברית פון',
           'bm': 'בר מצוה פון', 'bb': 'בר מצוה פון', 'sb': 'שבע ברכות פון', 'ot': 'שמחה',
           'ap': 'שמחה'}
VIA_YI = {'simchaspot': 'שמחה ספאט', 'collive': 'קאליוו', 'anash': 'אנ"ש', 'matzav': 'מצב',
          'chinfo': 'ח info'}


def main():
    # 1. raw feeds -> api/simx
    items, st = [], {}
    for src, u in FEEDS.items():
        try:
            got = parse_feed(src, get(u))
            items += got
            st[src] = 'ok'
        except Exception as e:
            st[src] = 'err: ' + str(e)[:40]
            print(src, 'failed:', str(e)[:80])
    items.sort(key=lambda i: -i['d'])
    items = items[:120]
    if items:
        json.dump({'updated': NOW_MS, 'live': 1, 'st': st, 'items': items},
                  open('api/simx', 'w'), ensure_ascii=False, separators=(',', ':'))
        print('simx:', len(items), 'items', st)

    # 2. Yiddish writeups -> data/simchas.json
    try:
        box = json.load(open('data/simchas.json'))
    except Exception:
        box = {'updated': 0, 'items': []}
    have = {i.get('id') for i in box.get('items', [])}
    new = [i for i in items if i['id'] not in have]
    if new and KEY:
        lines = ['%s: %s (%s)' % (KIND_YI.get(i['k'], 'שמחה'), i['w'], i['p'] or '?')
                 for i in new[:15]]
        sys_prompt = ('You write one short Yiddish line (Hasidic Yiddish, Hebrew script) announcing each simcha. '
                      'Input: "KIND: Name1 – Name2 (place)". Output a JSON array of Yiddish strings like '
                      '"חתונה פון ... – ..., אנטווערפן". Exactly one string per input line, same order. JSON only.')
        tr = llm_list(sys_prompt, lines)
        if tr:
            for src, yi in zip(new[:15], tr):
                if not yi or len(yi) < 6:
                    continue
                box['items'].append({'id': src['id'], 'k': src['k'], 'w': yi, 'p': '',
                                     'd': src['d'], 'g': 'o', 's': src['s'], 'a': '',
                                     'via': VIA_YI.get(src['s'], src['s'])})
    elif new:
        print('simchas: OPENROUTER_API_KEY missing, skipping writeups for', len(new))
    if box.get('items'):
        cut = NOW_MS - 60 * 86400000
        box['items'] = [i for i in sorted(box['items'], key=lambda x: -x.get('d', 0))
                        if i.get('d', 0) >= cut][:600]
        box['updated'] = NOW_MS
        json.dump(box, open('data/simchas.json', 'w'), ensure_ascii=False, separators=(',', ':'))
        print('simchas.json:', len(box['items']), 'items')


main()
