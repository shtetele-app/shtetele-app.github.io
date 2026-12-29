#!/usr/bin/env python3
# Yiddish taytsh generator: translates Sefaria texts to Yiddish via OpenRouter free
# models, writing static files under yt/<key>.json that the site fetches directly.
# Runs in the yt.yml GitHub Action; the API key comes from the OPENROUTER_API_KEY
# repo secret (env). Free tier only. Incremental + resumable via data/yt_state.json.
import json, os, re, sys, time, urllib.request, urllib.error, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = os.path.join(ROOT, 'data', 'yt_state.json')
YT = os.path.join(ROOT, 'yt')
KEY = os.environ.get('OPENROUTER_API_KEY', '').strip()

MODELS = [
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3.5-super-vl:free',
]
UA = {'User-Agent': 'shtetele-taytsh/1.0 (https://shtetele-app.github.io)'}
SEF = 'https://www.sefaria.org'

SYSTEM_SA = ("איר זײַט אַ גרויסער תרגומן פון רבנישע ספרים אויף אײנשטייגעריש, נאַטירלעכן כלל־אידיש, "
  "ווי מען רעדט און שרייבט בײַ פרומע אידן הײַנט. איבערזעצט געטײַטישט און פליסענדיק. "
  "האַלאכישע בנות־קודש ווערטער (ווי שחרית, ברכות, תפילין) בלײַבן אין לאשן־קודש ווי מען זײַ נעמט אין די מויל. "
  "גיב ארויס בלײַביק א JSON פאַרגלײַך (array) פון שטריקלען, אײן שטריקל פאר יעדן אײנגעגעבענעם סעיף, "
  "אין דער זעלביקער סדר. קײן הערות, קײן ענגליש, קײן markdown — נאר דער JSON.")
SYSTEM_GM = ("איר זײַט אַ גרויסער מפ״ט וואס גיט טײַטש די גמרא אויף אײנשטייגעריש, נאַטירלעכן אידיש. "
  "איבערזעצט יעדן שטיקל גענײַ וואָרט צו וואָרט, ווי עס שטייט — נישט קיין צוזאַמענפאַסן, נישט קיין פארכלערן, "
  "נישט קיין צולייגן אייגענע ווערטער ווי \"קושיא\" אדער \"ענטפער\" וואס שטייען נישט אין טעקסט. "
  "גיב ארויס בלײַביק א JSON פאַרגלײַך (array) פון שטריקלען, אײן שטריקל פאר יעדן אײנגעגעבענעם שטיקל, "
  "אין דער זעלביקער סדר. קײן הערות, קײן ענגליש, קײן markdown — נאר דער JSON.")

SYSTEM_SID = ("איר זײַט אַ גרויסער תרגומן פון תפילות און סידור טעקסטן אויף אײנשטייגעריש, נאַטירלעכן כלל־אידיש, "
  "ווי מען דאווענט און רעדט בײַ פרומע אידן הײַנט. איבערזעצט גענוי, מין פּסוק צו פּסוק — נישט קיין צוזאַמענפאַסן. "
  "גיב ארויס בלײַביק א JSON פאַרגלײַך (array) פון שטריקלען, אײן שטריקל פאר יעדן אײנגעגעבענעם פּאַראַגראַף, "
  "אין דער זעלביקער סדר. קײן הערות, קײן ענגליש, קײן markdown — נאר דער JSON.")

def http_json(url, timeout=30):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)

def sefaria_text(ref):
    u = SEF + '/api/v3/texts/' + urllib.parse.quote(ref) + '?version=hebrew'
    j = http_json(u)
    vs = j.get('versions') or []
    return vs[0].get('text') if vs else None

def flat(t):
    o = []
    def w(x):
        if isinstance(x, list):
            for y in x: w(y)
        elif x: o.append(str(x))
    w(t)
    return o

TAG = re.compile(r'<[^>]*>')
def clean_src(s):
    s = re.sub(r'<sup[^>]*>.*?</sup>', ' ', s, flags=re.S|re.I)
    s = re.sub(r'<i class="footnote"[^>]*>.*?</i>', ' ', s, flags=re.S|re.I)
    s = re.sub(r'<i data-commentator[^>]*>.*?</i>', ' ', s, flags=re.S|re.I)
    s = re.sub(r'<br\s*/?>', ' ', s, flags=re.I)
    s = TAG.sub('', s)
    return re.sub(r'\s+', ' ', s).replace('&nbsp;', ' ').strip()

def strip_title(s):
    # the site's taytsh() drops a leading <b>title</b> (+ optional <br>) on the first segment
    m = re.match(r'^\s*<b>([^<]{2,140})</b>\s*(<br\s*/?>)?', s)
    return s[m.end():] if m else s

def llm(system, items, tries_per_model=1):
    payload_items = '\n'.join('[%d] %s' % (i + 1, t) for i, t in enumerate(items))
    body = {
        'max_tokens': 8192,
        'temperature': 0.2,
        'messages': [
            {'role': 'system', 'content': system},
            {'role': 'user', 'content': payload_items},
        ],
    }
    for attempt in range(min(2, tries_per_model * len(MODELS))):  # free daily quota: 2 tries max
        model = MODELS[attempt % len(MODELS)]
        body['model'] = model
        req = urllib.request.Request(
            'https://openrouter.ai/api/v1/chat/completions',
            data=json.dumps(body).encode(),
            headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                j = json.load(r)
            content = (j.get('choices') or [{}])[0].get('message', {}).get('content') or ''
            content = content.strip()
            if not content:
                raise ValueError('empty')
            m = re.search(r'\[.*\]', content, flags=re.S)
            arr = json.loads(m.group(0))
            if not isinstance(arr, list) or len(arr) != len(items):
                raise ValueError('bad len %s want %s' % (len(arr), len(items)))
            return [str(x).strip() for x in arr], model
        except urllib.error.HTTPError as e:
            code = e.code
            print('  llm %s HTTP %s' % (model, code))
            time.sleep(20 if code == 429 else 5)
        except Exception as e:
            print('  llm %s err %s' % (model, str(e)[:80]))
            time.sleep(5)
    return None, None

def write_key(key, segs):
    os.makedirs(YT, exist_ok=True)
    p = os.path.join(YT, urllib.parse.quote(key, safe='') + '.json')
    if os.path.exists(p):
        return False
    json.dump({'st': 'done', 'v': 2, 'segs': [{'p': s} for s in segs]},
              open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    return True

def have_key(key):
    return os.path.exists(os.path.join(YT, urllib.parse.quote(key, safe='') + '.json'))

def gen_siman(book_ref, key_prefix, siman):
    text = sefaria_text('%s %d' % (book_ref, siman))
    if not text:
        print('  no text for', book_ref, siman); return 0
    items, keys = [], []
    for i, seg in enumerate(text):
        raw = seg if isinstance(seg, str) else ' '.join(flat(seg))
        if i == 0:
            raw = strip_title(raw)
        h = clean_src(raw)
        if not h:
            continue
        items.append(h)
        keys.append('mf.sas%d.%s.%da' % (i + 1, key_prefix, siman))
    if not items:
        return 0
    todo = [(k, t) for k, t in zip(keys, items) if not have_key(k)]
    if not todo:
        return 0
    # translate the whole siman in one request (all se'ifim, existing or not,
    # keeps array alignment simple); skip keys already on disk
    tr, model = llm(SYSTEM_SA, items)
    if not tr:
        print('  FAILED siman', book_ref, siman); return -1
    n = 0
    for k, s in zip(keys, tr):
        if write_key(k, [s]): n += 1
    print('  siman %s %d: %d seifim (%s)' % (book_ref, siman, n, model.split('/')[0]))
    return 1

def gen_amud(masekhet, daf, amud):
    key = '%s.%d%s' % (masekhet.replace(' ', '_'), daf, amud)
    if have_key(key):
        return 0
    text = sefaria_text('%s %d%s' % (masekhet, daf, amud))
    if not text:
        return 0
    items = [clean_src(s) for s in flat(text)]
    if not items:
        return 0
    tr, model = llm(SYSTEM_GM, items)
    if not tr:
        print('  FAILED amud', masekhet, daf, amud); return -1
    if write_key(key, tr):
        print('  amud %s %d%s: %d segs (%s)' % (masekhet, daf, amud, len(tr), model.split('/')[0]))
    return 1

def todays_daf():
    out = []
    for d in range(3):
        day = datetime.date.today() + datetime.timedelta(days=d)
        j = http_json(SEF + '/api/calendars?year=%d&month=%d&day=%d&diaspora=0' % (day.year, day.month, day.day))
        for it in j.get('calendar_items', []):
            if (it.get('title', {}).get('en') == 'Daf Yomi'):
                ref = it.get('ref', '')  # e.g. "Arakhin 15", "Shabbat 21a-22a", "Berakhot 2a-b"
                m = re.match(r'(.+?) (\d+)([ab])?(?:-(\d+)?([ab])?)?$', ref)
                if m:
                    mas, d1 = m.group(1), int(m.group(2))
                    a1 = m.group(3) or 'a'
                    d2 = int(m.group(4)) if m.group(4) else d1
                    a2 = m.group(5) or 'b'
                    ams = [(d1, a1)]
                    if d2 == d1:
                        if a2 != a1: ams.append((d1, a2))
                    else:
                        ams += [(d1, x) for x in 'ab' if x != a1] + [(d2, a2)]
                    for daf, am in ams:
                        out.append((mas, daf, am))
                break
    return out

SIDDUR_ORDER = ['shachris', 'mincha', 'maariv', 'brachos', 'bentshen', 'shema', 'krias', 'rc', 'taanis',
    'shabbosshachris', 'erevshabbos', 'shabbosmincha', 'yomtov', 'levana', 'chanuka', 'pesach', 'sukkos',
    'simchos', 'segulos', 'tosfos']

def gen_siddur_part(gid, part_idx):
    p = os.path.join(ROOT, 'siddur', gid + '.json')
    if not os.path.exists(p):
        return 0, True
    d = json.load(open(p))
    parts = d.get('parts') or []
    if part_idx >= len(parts):
        return 0, True
    items, keys = [], []
    for i, raw in enumerate(parts[part_idx].get('p') or []):
        h = clean_src(str(raw))
        if len(h) < 3 or not re.search(r'[\u0590-\u05FF]', h):
            continue
        items.append(h)
        keys.append('sid.%s.%d.%d' % (gid, part_idx, i))
    if not items:
        return 0, True
    if all(have_key(k) for k in keys):
        return 0, True
    tr, model = llm(SYSTEM_SID, items)
    if not tr:
        print('  FAILED siddur', gid, part_idx); return 0, False
    n = 0
    for k, t in zip(keys, tr):
        if write_key(k, [t]): n += 1
    print('  siddur %s part %d: %d paras (%s)' % (gid, part_idx, n, (model or '?').split('/')[0]))
    return 1, True

def main():
    if not KEY:
        print('OPENROUTER_API_KEY missing'); sys.exit(1)
    argv = sys.argv
    max_req = int(argv[argv.index('--max-requests') + 1]) if '--max-requests' in argv else 40
    # own time budget, well under the workflow timeout, so a slow/quota-dead run
    # still exits cleanly and commits whatever it made instead of being killed
    max_min = float(argv[argv.index('--max-minutes') + 1]) if '--max-minutes' in argv else 25
    t0 = time.time()
    def time_up():
        return (time.time() - t0) > max_min * 60
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    sa_next = state.get('sa_oc', 1)
    tur_next = state.get('tur_oc', 1)
    used = 0
    fails = 0  # consecutive failed translations (quota/rate limited): stop early
    def give_up():
        return time_up() or fails >= 2
    # 1) daf yomi: today + next two days
    try:
        for mas, daf, am in todays_daf():
            if used >= 3 or give_up(): break
            try:
                r = gen_amud(mas, daf, am)
            except Exception as e:
                print('  amud err %s %d%s: %s' % (mas, daf, am, str(e)[:80])); r = -1
            if r == 1: used += 1; fails = 0
            elif r == -1: fails += 1
    except Exception as e:
        print('daf yomi lookup failed:', str(e)[:100])
    # 2) siddur tefillos first (2026-12-29: none were made yet), most-read first (v360: the user Dec 3 9:03 AM)
    sid = state.get('sid', {'g': 0, 'p': 0})
    while used < max_req and sid['g'] < len(SIDDUR_ORDER) and not give_up():
        gid = SIDDUR_ORDER[sid['g']]
        try:
            r, ok = gen_siddur_part(gid, sid['p'])
        except Exception as e:
            print('  siddur err %s %d: %s' % (gid, sid['p'], str(e)[:80])); fails += 1; break
        if not ok:
            fails += 1
            df = state.get('sid_fails', 0) + 1
            if df >= 3:
                # same part failed 3 runs in a row: skip ahead, keep it listed
                print('  skipping siddur %s part %d after %d failed runs' % (gid, sid['p'], df))
                state.setdefault('skipped_sid', []).append('%s.%d' % (gid, sid['p']))
                sid['p'] += 1; df = 0
                pth = os.path.join(ROOT, 'siddur', gid + '.json')
                nparts = len((json.load(open(pth)).get('parts') or [])) if os.path.exists(pth) else 0
                if sid['p'] >= nparts:
                    sid = {'g': sid['g'] + 1, 'p': 0}
                state['sid_fails'] = 0
                continue
            state['sid_fails'] = df
            break
        state['sid_fails'] = 0
        sid['p'] += 1
        if r:
            used += 1; fails = 0; time.sleep(2)
        pth = os.path.join(ROOT, 'siddur', gid + '.json')
        nparts = len((json.load(open(pth)).get('parts') or [])) if os.path.exists(pth) else 0
        if sid['p'] >= nparts:
            sid = {'g': sid['g'] + 1, 'p': 0}
    # 3) SA OC simanim
    while used < max_req and sa_next <= 697 and not give_up():
        try:
            r = gen_siman('Shulchan Arukh, Orach Chayim', 'SA_OC', sa_next)
        except Exception as e:
            # fetch error: keep sa_next so the next run retries this siman
            print('  siman err SA_OC %d: %s' % (sa_next, str(e)[:80])); fails += 1; break
        if r == -1:
            fails += 1
            sf = state.get('sa_fails', 0) + 1
            if sf >= 3:
                # same siman failed 3 runs in a row: skip it (listed for review)
                # rather than block every future run on it
                print('  skipping SA_OC %d after %d failed runs' % (sa_next, sf))
                state.setdefault('skipped_sa', []).append(sa_next)
                sa_next += 1; sf = 0
            state['sa_fails'] = sf
        else:
            state['sa_fails'] = 0
            sa_next += 1
            if r: used += 1; fails = 0; time.sleep(2)
    # 4) Tur OC simanim
    while used < max_req and tur_next <= 697 and not give_up():
        try:
            r = gen_siman('Tur, Orach Chayim', 'TUR_OC', tur_next)
        except Exception as e:
            print('  siman err TUR_OC %d: %s' % (tur_next, str(e)[:80])); fails += 1; break
        if r == -1:
            fails += 1
            tf = state.get('tur_fails', 0) + 1
            if tf >= 3:
                print('  skipping TUR_OC %d after %d failed runs' % (tur_next, tf))
                state.setdefault('skipped_tur', []).append(tur_next)
                tur_next += 1; tf = 0
            state['tur_fails'] = tf
        else:
            state['tur_fails'] = 0
            tur_next += 1
            if r: used += 1; fails = 0; time.sleep(2)
    state.update({'sa_oc': sa_next, 'tur_oc': tur_next, 'sid': sid})
    json.dump(state, open(STATE, 'w'))
    why = 'time budget' if time_up() else ('early stop after failures' if fails >= 2 else 'work done')
    print('done. requests used:', used, 'next SA_OC:', sa_next, 'TUR_OC:', tur_next, 'sid:', sid,
          '(%s, %.0fm)' % (why, (time.time() - t0) / 60))

if __name__ == '__main__':
    main()
