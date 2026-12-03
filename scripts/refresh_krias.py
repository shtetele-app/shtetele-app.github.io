#!/usr/bin/env python3
# refresh_krias.py — rebuild siddur/krias.json (leining, diaspora) from Hebcal + Sefaria.
# Self-skips when the file already covers today+14 days, so it can ride the frequent news workflow.
import json, re, sys, time, html, urllib.request, urllib.parse, datetime, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'siddur', 'krias.json')
DAYS_AHEAD_WRITE = 25
DAYS_AHEAD_FETCH = 36
SKIP_AHEAD = 14

UA = {'User-Agent': 'shtetele-krias/1.0 (github-pages site; contact via repo)'}

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8')

def today():
    return datetime.date.today()

# ---------- skip when fresh enough ----------
def fresh_enough():
    try:
        d = json.load(open(OUT))
        ks = sorted(d.get('days', {}).keys())
        if not ks:
            return False
        last = datetime.date.fromisoformat(ks[-1])
        return last >= today() + datetime.timedelta(days=SKIP_AHEAD)
    except Exception:
        return False

# ---------- hebcal ----------
def hebcal(start, end, lg):
    q = ('v=1&cfg=json&maj=on&min=on&mod=on&nx=on&mf=on&ss=on&c=off&s=on'
         '&leyning=on&i=off&d=on&start=%s&end=%s' % (start, end))
    if lg:
        q += '&lg=' + lg
    return json.loads(get('https://www.hebcal.com/hebcal?' + q))['items']

# ---------- sefaria ----------
SEF_CACHE = {}
def sef(ref):
    if ref in SEF_CACHE:
        return SEF_CACHE[ref]
    url = ('https://www.sefaria.org/api/texts/' + urllib.parse.quote(ref)
           + '?context=0&commentary=0&pad=0&wrapLinks=0')
    d = json.loads(get(url))
    time.sleep(0.15)
    SEF_CACHE[ref] = d
    return d

TAG = re.compile(r'<[^>]+>')
def clean(s):
    s = TAG.sub('', s)
    s = html.unescape(s).replace('\xa0', ' ')
    s = re.sub(r'\s+', ' ', s).strip()
    return s

def verses(ref):
    """-> (heRef, [[chapter, verse, text], ...])"""
    d = sef(ref)
    he = d.get('he') or []
    if he and isinstance(he[0], str):
        he = [he]
    sec = d.get('sections') or [1]
    ch0 = sec[0]
    out = []
    for i, chunk in enumerate(he):
        ch = ch0 + i
        start_v = (sec[-1] if (i == 0 and len(sec) >= 2) else 1)
        for j, t in enumerate(chunk):
            t = clean(t)
            if t:
                out.append([ch, start_v + j, t])
    return d.get('heRef') or ref, out

# standard Mon/Thu/mincha splits (hebcal-leyning table, matches the old site's splits)
WEEKDAY = json.load(open(os.path.join(ROOT, 'scripts', 'krias_weekday.json')))

def weekday_refs(parsha_en):
    refs = WEEKDAY.get(parsha_en)
    if refs is None and '-' in parsha_en:  # combined parsha: read the first one's split
        refs = WEEKDAY.get(parsha_en.split('-')[0].strip())
    if refs is None:
        refs = WEEKDAY.get(parsha_en.replace(' ', '')) or WEEKDAY.get(parsha_en.replace('-', ' '))
    return refs

BOOK_OF = re.compile(r'^(.+?) (\d+[:.])')
def book_of(ref):
    m = BOOK_OF.match(ref)
    return m.group(1) if m else ref

AL_LABELS = ['כהן', 'לוי', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי']

def aliyah(k, ref):
    href, vs = verses(ref)
    return {'k': str(k), 'l': AL_LABELS[int(k) - 1] if str(k).isdigit() else 'מפטיר', 'ref': href, 'v': vs}

def weekday_aliyot(parsha_en):
    refs = weekday_refs(parsha_en)
    if not refs:
        return []
    out = []
    for i, r in enumerate(refs):
        href, vs = verses(r)
        out.append({'k': str(i + 1), 'l': AL_LABELS[i], 'ref': href, 'v': vs})
    return out

def clean_note(ref):
    return (ref or '').split(' | ')[0].strip()

def haft_entries(ref):
    # "Isaiah 27:6-28:13, 29:22-23" -> two refs in one book
    refs = []
    book = None
    for seg in ref.split(','):
        seg = seg.strip()
        if BOOK_OF.match(seg):
            refs.append(seg)
            book = book_of(seg)
        elif book and seg:
            refs.append(book + ' ' + seg)
    out = []
    for r in refs:
        href, vs = verses(clean_note(r))
        out.append({'ref': href, 'v': vs})
    return out

def nikkud_name(item):
    return re.sub(r'^פָּרָשַׁת\s+', '', item.get('title', '')).strip()

def plain_name(item):
    return re.sub(r'^פרשת\s+', '', item.get('hebrew', '')).strip()

def main():
    if fresh_enough() and '--force' not in sys.argv:
        print('krias.json fresh enough; skip')
        return
    t = today()
    start = (t - datetime.timedelta(days=1)).isoformat()
    end_fetch = (t + datetime.timedelta(days=DAYS_AHEAD_FETCH)).isoformat()
    end_write = (t + datetime.timedelta(days=DAYS_AHEAD_WRITE)).isoformat()
    items_h = hebcal(start, end_fetch, 'h')
    items_e = hebcal(start, end_fetch, '')
    en_by_dc = {}
    for it in items_e:
        if not it.get('leyning'):
            continue
        en_by_dc.setdefault((it['date'], it['category']), []).append(it.get('title', ''))
    en_used = {}
    def en_title(it):
        key = (it['date'], it['category'])
        lst = en_by_dc.get(key) or []
        i = en_used.get(key, 0)
        en_used[key] = i + 1
        ti = lst[i] if i < len(lst) else (lst[0] if lst else '')
        return re.sub(r'^Parashat\s+', '', ti)
    def en_title_of(it):  # non-consuming lookup (mincha/weekday reuse)
        lst = en_by_dc.get((it['date'], it['category'])) or []
        return re.sub(r'^Parashat\s+', '', lst[0] if lst else '')

    by_date = {}
    for it in items_h:
        if not it.get('leyning'):
            continue
        by_date.setdefault(it['date'], []).append(it)

    parasha_by_date = {dt: next((i for i in its if i['category'] == 'parashat'), None)
                       for dt, its in by_date.items()}
    shab_dates = sorted(d for d, p in parasha_by_date.items() if p)

    def next_parasha(dt):
        for d in shab_dates:
            if d > dt:
                return parasha_by_date[d]
        return None

    days = {}
    for dt in sorted(by_date):
        if dt > end_write:
            continue
        entries = []
        items = by_date[dt]
        par = next((i for i in items if i['category'] == 'parashat'), None)
        hols = [i for i in items if i['category'] != 'parashat']
        if par:
            lev = par['leyning']
            al = [aliyah(k, clean_note(lev[k])) for k in ['1', '2', '3', '4', '5', '6', '7'] if lev.get(k)]
            if lev.get('maftir'):
                m = aliyah('M', clean_note(lev['maftir']))
                m['l'] = 'מפטיר'
                al.append(m)
            e = {'name': nikkud_name(par), 'en': en_title(par), 'type': 'shabbat',
                 'hdate': par.get('hdate', ''), 'al': al}
            if lev.get('haftarah'):
                e['haft'] = haft_entries(lev['haftarah'])
            np_ = next_parasha(dt)
            if np_ and np_['leyning'].get('1'):
                e['mincha'] = {'name': nikkud_name(np_), 'al': weekday_aliyot(en_title_of(np_))}
            entries.append(e)
            # drop holiday items that only annotate maftir/haftarah for this shabbat
            hols = [h for h in hols if any(k.isdigit() for k in h['leyning'])]
        # merge same-date holiday items with identical leyning
        merged = []
        for h in hols:
            dup = next((m for m in merged if m['leyning'] == h['leyning']), None)
            if dup:
                dup['_names'].append(h)
            else:
                h['_names'] = [h]
                merged.append(h)
        for h in merged:
            names = h.pop('_names')
            lev = h['leyning']
            keys = sorted([k for k in lev if k.isdigit()], key=int)
            if not keys:
                continue
            al = [aliyah(k, clean_note(lev[k])) for k in keys]
            e = {'name': ' · '.join(n.get('title', '') for n in names),
                 'en': ' · '.join(re.sub(r'^Parashat\s+', '', en_title(n)) for n in names),
                 'type': 'holiday', 'hdate': h.get('hdate', ''), 'al': al}
            if lev.get('haftarah'):
                e['haft'] = haft_entries(lev['haftarah'])
            entries.append(e)
        if entries:
            days[dt] = entries

    # Monday/Thursday weekday leining from the upcoming parasha
    cur = t - datetime.timedelta(days=1)
    d1 = t + datetime.timedelta(days=DAYS_AHEAD_WRITE)
    while cur <= d1:
        ds = cur.isoformat()
        if cur.weekday() in (0, 3) and ds not in days:
            np_ = next_parasha(ds)
            if np_ and np_['leyning'].get('1'):
                en = en_title_of(np_)
                days[ds] = [{'name': nikkud_name(np_), 'en': en, 'type': 'weekday',
                             'hdate': np_.get('hdate', ''),
                             'al': weekday_aliyot(en)}]
        cur += datetime.timedelta(days=1)

    out = {'made': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M'), 'loc': 'diaspora',
           'src': 'Hebcal + Sefaria', 'days': days}
    tmp = OUT + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, OUT)
    print('wrote %d days (%s -> %s), %d sefaria refs' % (len(days), min(days), max(days), len(SEF_CACHE)))

if __name__ == '__main__':
    main()
