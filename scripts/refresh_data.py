#!/usr/bin/env python3
"""Refresh frozen /data files from free sources. Best effort per file: on any
failure the previous file is kept. Covers:
  data/weather_zmanim.json  - open-meteo.com weather + hebcal.com zmanim
  data/news_top.json        - newest api/c/news items, translated to Yiddish via
                              OpenRouter free models (same pattern as yt_make.py)
"""
import json, os, re, sys, time, urllib.request, urllib.error, datetime

from contextlib import nullcontext
import shared_news

UA = {'User-Agent': 'Mozilla/5.0 (compatible; shtetele-bot)'}
KEY = os.environ.get('OPENROUTER_API_KEY', '').strip()
MODELS = [
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3.5-super-vl:free',
]
NOW_MS = int(time.time() * 1000)
NOW = datetime.datetime.now(datetime.timezone.utc)
ET = 'America/New_York'
try:
    from zoneinfo import ZoneInfo
    NY = ZoneInfo('America/New_York')
except Exception:
    NY = datetime.timezone(datetime.timedelta(hours=-5))
def nynow():
    return datetime.datetime.now(NY)


def get(u, timeout=25):
    r = urllib.request.Request(u, headers=UA)
    return urllib.request.urlopen(r, timeout=timeout).read()


def getj(u, timeout=25):
    return json.loads(get(u, timeout))


def load(path, default):
    try:
        return json.load(open(path))
    except Exception:
        return default


def save(path, obj):
    json.dump(obj, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('wrote', path)


# ---------------- weather_zmanim ----------------

WCODE = {
    0: ('☀️', 'קלאר'), 1: ('🌤️', 'מערסטנס קלאר'), 2: ('⛅', 'טיילויז וואלקנדיג'),
    3: ('☁️', 'וואלקנדיג'), 45: ('🌫️', 'נעפל'), 48: ('🌫️', 'נעפל'),
    51: ('🌦️', 'שפריץ רעגן'), 53: ('🌦️', 'שפריץ רעגן'), 55: ('🌦️', 'שפריץ רעגן'),
    56: ('🌦️', 'אייזיקער שפריץ'), 57: ('🌦️', 'אייזיקער שפריץ'),
    61: ('🌧️', 'רעגן'), 63: ('🌧️', 'רעגן'), 65: ('🌧️', 'שטארקער רעגן'),
    66: ('🌧️', 'אייזיקער רעגן'), 67: ('🌧️', 'אייזיקער רעגן'),
    71: ('🌨️', 'שניי'), 73: ('🌨️', 'שניי'), 75: ('🌨️', 'שטארקער שניי'),
    77: ('🌨️', 'שניי'), 80: ('🌦️', 'פלוצלינג רעגן'), 81: ('🌦️', 'פלוצלינג רעגן'),
    82: ('🌦️', 'שטארקע פלוצלעניקע רעגן'), 85: ('🌨️', 'שניי שטורעם'), 86: ('🌨️', 'שניי שטורעם'),
    95: ('⛈️', 'דאנערוועטער'), 96: ('⛈️', 'דאנערוועטער מיט האגל'), 99: ('⛈️', 'דאנערוועטער מיט האגל'),
}
WDAY_YI = ['מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת', 'זונטאג']
ZMANIM = [
    ('alotHaShachar', 'alos', 'עלות השחר'), ('misheyakir', 'misheyakir', 'משיכיר'),
    ('sunrise', 'netz', 'הנץ החמה'), ('sofZmanShmaMGA', 'shma_mga', 'סוף זמן ק"ש מג"א'),
    ('sofZmanShma', 'shma_gra', 'סוף זמן ק"ש גר"א'), ('sofZmanTfillaMGA', 'tfila_mga', 'סוף זמן תפילה מג"א'),
    ('sofZmanTfilla', 'tfila_gra', 'סוף זמן תפילה גר"א'), ('chatzot', 'chatzos', 'חצות'),
    ('minchaGedola', 'mincha_g', 'מנחה גדולה'), ('plagHaMincha', 'plag', 'פלג המנחה'),
    ('sunset', 'shkia', 'שקיעה'), ('tzeit850deg', 'tzeis', 'צאת הכוכבים'),
    ('tzeit72min', 'tzeis_rt', 'ר"ת (72 מינוט)'),
]
NIKKUD = re.compile(r'[\u0591-\u05C7]')


def hm(iso):
    m = re.match(r'.*T(\d+):(\d+)', iso or '')
    if not m:
        return ''
    h = int(m.group(1)) % 12 or 12
    return '%d:%s' % (h, m.group(2))


def strip_nik(s):
    return NIKKUD.sub('', s or '')


def zmanim_for(lat, lon, date):
    j = getj('https://www.hebcal.com/zmanim?cfg=json&latitude=%s&longitude=%s&tzid=%s&date=%s'
             % (lat, lon, ET, date))
    times = j.get('times', {})
    out = []
    for hk, k, name in ZMANIM:
        t = times.get(hk)
        if not t and hk == 'tzeit850deg':
            t = times.get('tzeit7083deg')
        if t:
            out.append({'k': k, 'name': name, 't': hm(t)})
    return out


def shabbos_for(lat, lon):
    j = getj('https://www.hebcal.com/shabbat?cfg=json&latitude=%s&longitude=%s&tzid=%s&M=on&b=18&i18n=he'
             % (lat, lon, ET))
    out = {'candles': [], 'havdalah': '', 'parsha': '', 'holidays': [], 'havdalah_date': ''}
    for it in j.get('items', []):
        cat = it.get('category')
        if cat == 'candles':
            out['candles'].append({'date': (it.get('date') or '')[:10], 't': hm(it.get('date')),
                                   'memo': it.get('memo', '')})
        elif cat == 'parashat':
            out['parsha'] = strip_nik(it.get('hebrew', ''))
        elif cat == 'havdalah':
            out['havdalah'] = hm(it.get('date'))
            out['havdalah_date'] = (it.get('date') or '')[:10]
    return out


def holidays_near():
    start = nynow().date().isoformat()
    end = (nynow().date() + datetime.timedelta(days=7)).isoformat()
    try:
        j = getj('https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&mod=on&nx=on&ss=on&mf=on&c=off&i=off&s=on&i18n=he&start=%s&end=%s' % (start, end))
        out = []
        for it in j.get('items', []):
            he = strip_nik(it.get('hebrew', ''))
            if he:
                out.append({'date': (it.get('date') or '')[:10], 'name': he})
        return out
    except Exception:
        return []


def weather_town(town, holidays):
    lat, lon = town['lat'], town['lon']
    w = getj('https://api.open-meteo.com/v1/forecast?latitude=%s&longitude=%s'
             '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m'
             '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum,wind_speed_10m_max,weather_code'
             '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=%s&forecast_days=7'
             % (lat, lon, ET.replace('/', '%2F')))
    cur = w['current']
    code = int(cur.get('weather_code') or 3)
    icon, text = WCODE.get(code, WCODE[3])
    local_now = nynow().strftime('%Y-%m-%dT%H:%M')
    days = []
    dl = w['daily']
    for i in range(len(dl['time'])):
        dcode = int(dl['weather_code'][i] or 3)
        dicon, dtext = WCODE.get(dcode, WCODE[3])
        dt = datetime.date.fromisoformat(dl['time'][i])
        label = 'היינט' if i == 0 else ('מארגן' if i == 1 else WDAY_YI[dt.weekday()])
        days.append({'date': dl['time'][i], 'day': label,
                     'hi': round(dl['temperature_2m_max'][i]), 'lo': round(dl['temperature_2m_min'][i]),
                     'rain': int(dl['precipitation_probability_max'][i] or 0),
                     'snow_in': round(dl['snowfall_sum'][i] / 25.4, 1),
                     'wind': round(dl['wind_speed_10m_max'][i] or 0),
                     'icon': dicon, 'text': dtext})
    alerts = []
    if days and days[0]['rain'] >= 60:
        alerts.append({'lvl': 'info', 'icon': '🌧️', 'text': 'היינט רעגן (%d%%)' % days[0]['rain']})
    if len(days) > 1 and days[1]['rain'] >= 60:
        alerts.append({'lvl': 'info', 'icon': '🌧️', 'text': 'מארגן רעגן (%d%%)' % days[1]['rain']})
    for d in days[:2]:
        if d['snow_in'] >= 0.5:
            alerts.append({'lvl': 'info', 'icon': '🌨️', 'text': '%s שניי (~%s״)' % (d['day'], d['snow_in'])})
        if d['wind'] >= 30:
            alerts.append({'lvl': 'info', 'icon': '💨', 'text': '%s הילכע ווינטן (%d מפ״ש)' % (d['day'], d['wind'])})
    today = nynow().date().isoformat()
    tom = (nynow().date() + datetime.timedelta(days=1)).isoformat()
    shb = shabbos_for(lat, lon)
    if holidays:
        shb['holidays'] = holidays
    return {
        'key': town['key'], 'name': town['name'], 'lat': lat, 'lon': lon,
        'weather': {
            'now': {'temp': round(cur['temperature_2m']), 'feels': round(cur['apparent_temperature']),
                    'icon': icon, 'text': text, 'wind': round(cur.get('wind_speed_10m') or 0),
                    'as_of': local_now},
            'days': days,
        },
        'zmanim': zmanim_for(lat, lon, today),
        'zmanim_tomorrow': zmanim_for(lat, lon, tom),
        'shabbos': shb,
        'alerts': alerts,
    }


def do_weather():
    path = 'data/weather_zmanim.json'
    old = load(path, {})
    towns_old = old.get('towns') or []
    if not towns_old:
        print('weather: no town list in old file, skipping')
        return
    holidays = holidays_near()
    towns = []
    for t in towns_old:
        try:
            towns.append(weather_town(t, holidays))
        except Exception as e:
            print('weather town %s failed: %s' % (t.get('key'), str(e)[:80]))
            towns.append(t)  # keep old data for that town
    local_now = nynow()
    out = {
        'updated': NOW_MS,
        'updated_local': local_now.strftime('%Y-%m-%d %H:%M'),
        'date': nynow().date().isoformat(),
        'default': old.get('default', 'wburg'),
        'towns': towns,
        'units': old.get('units', {'temp': 'F', 'wind': 'mph'}),
        'credit': old.get('credit', 'וועטער: open-meteo.com · זמנים: hebcal.com (ליכט צינדן 18 מינוט)'),
    }
    save(path, out)


# ---------------- news_top ----------------

SN = {'ywn': 'ישיבה וועלט נייעס', 'vin': 'וואס איז נייעס', 'matzav': 'מצב',
      'monsey': 'מאנסי סקופ', 'lakewood': 'לייקוואד סקופ', 'bp24': 'בארו פארק 24'}


_T0 = __import__('time').time()

def llm_objects(system, items, tries_per_model=2, shared_ids=None):
    """items: list of str. Returns list of dicts {t, sum} or None."""
    payload = '\n'.join('[%d] %s' % (i + 1, t) for i, t in enumerate(items))
    body = {
        'max_tokens': 8192, 'temperature': 0.2,
        'messages': [{'role': 'system', 'content': system},
                     {'role': 'user', 'content': payload}],
    }
    for attempt in range(tries_per_model * len(MODELS)):
        if time.time() - _T0 > 200:
            print('  llm budget spent, skipping')
            return None
        timeout = shared_news.timeout_for(_T0 + 200) if shared_ids else 40
        if timeout <= 0: return None
        model = MODELS[attempt % len(MODELS)]
        body['model'] = model
        req = urllib.request.Request(
            'https://openrouter.ai/api/v1/chat/completions',
            data=json.dumps(body).encode(),
            headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
        try:
            with (shared_news.watchdog(timeout) if shared_ids else nullcontext()), urllib.request.urlopen(req, timeout=timeout) as r:
                if shared_ids:
                    raw = r.read(4 * shared_news.MAX_RESPONSE + 1)
                    if len(raw) > 4 * shared_news.MAX_RESPONSE: raise ValueError("oversized response")
                    j = json.loads(raw)
                else:
                    j = json.load(r)
            content = ((j.get('choices') or [{}])[0].get('message', {}).get('content') or '').strip()
            if shared_ids:
                if not shared_news.timeout_for(_T0 + 200): return None
                parsed = shared_news.parse(content, len(items), shared_ids)
                if parsed is not None: return parsed
                raise ValueError('invalid shared batch')
            m = re.search(r'\[.*\]', content, flags=re.S)
            arr = json.loads(m.group(0))
            if not isinstance(arr, list) or len(arr) != len(items):
                raise ValueError('bad len')
            out = []
            for x in arr:
                if isinstance(x, dict):
                    out.append({'t': str(x.get('t', '')).strip(), 'sum': str(x.get('sum', '')).strip()})
                else:
                    raise ValueError('not dict')
            return out
        except urllib.error.HTTPError as e:
            print('  llm %s HTTP %s' % (model, e.code))
            if shared_ids: shared_news.pause(20 if e.code == 429 else 5, _T0 + 200)
            else: time.sleep(20 if e.code == 429 else 5)
        except Exception as e:
            print('  llm %s err %s' % (model, str(e)[:80]))
            if shared_ids: shared_news.pause(5, _T0 + 200)
            else: time.sleep(5)
    return None


NEWS_TOP_SYS = (
    'You translate English Haredi-community news headlines into Yiddish (standard Hasidic Yiddish, Hebrew script). '
    'For each numbered item "TITLE || DESCRIPTION" return one JSON object: '
    '{"t": short Yiddish headline, "sum": one-or-two-sentence Yiddish summary of the description}. '
    'Return a JSON array with exactly one object per input item, same order. JSON only, no commentary.')


def do_news_top():
    sharing = shared_news.enabled()
    if sharing: shared_news.clear()
    path = 'data/news_top.json'
    old = load(path, {'items': []})
    news = load('api/c/news', {'items': []})
    fresh = [i for i in news.get('items', [])][:25]
    if not fresh:
        print('news_top: no news items')
        return
    if not KEY and sharing:
        print('news_top: OPENROUTER_API_KEY missing, skipping')
        return
    have = {i.get('u', '').split('?')[0] for i in old.get('items', [])}
    todo = [i for i in fresh if i['u'].split('?')[0] not in have]
    new_items = []
    if todo and not sharing:
        # same stories as the Yiddish round-up, so use its translation (saves the daily free quota)
        ru = load('data/roundup.json', {})
        byref = {y['ref'].split('?')[0]: y for y in ru.get('items_yi') or [] if y.get('ref')}
        for src in todo:
            y = byref.get(src['u'].split('?')[0])
            if y and y.get('h'):
                new_items.append({'s': src['s'], 'sn': SN.get(src['s'], ''), 'u': src['u'],
                                  'd': src['d'], 't': y['h'], 'h': src.get('t', ''), 'sum': y.get('t', '')})
    elif todo:
        lines = ['%s || %s' % (i.get('t', ''), (i.get('x') or '')[:300]) for i in todo]
        joined = shared_news.overlap(news['items'], todo, load('data/roundup.json', {}), NOW_MS) if sharing else set()
        ids = {n for n, item in enumerate(todo, 1) if shared_news.revision(item) in joined}
        tr = (llm_objects(shared_news.system_prompt(ids), lines, shared_ids=ids) if ids
              else llm_objects(NEWS_TOP_SYS, lines))
        if ids:
            print('shared-news: overlap=%d accepted_top=%d accepted_roundup=%d' % (len(ids), sum(bool(v) for v in (tr or [])), sum('roundup' in v for v in (tr or []))))
            if tr: shared_news.save_shared(todo, tr)
        if tr:
            for src, t in zip(todo, tr):
                if not t.get('t'):
                    continue
                new_items.append({'s': src['s'], 'sn': SN.get(src['s'], ''), 'u': src['u'],
                                  'd': src['d'], 't': t['t'], 'h': src.get('t', ''),
                                  'sum': t['sum']})
    items = new_items + [i for i in old.get('items', [])]
    cut = NOW_MS - 7 * 86400000
    seen = set()
    out_items = []
    for i in sorted(items, key=lambda x: -x.get('d', 0)):
        k = i.get('u', '').split('?')[0]
        if not k or k in seen or i.get('d', 0) < cut:
            continue
        seen.add(k)
        out_items.append(i)
        if len(out_items) >= 65:
            break
    if out_items:
        save(path, {'updated': NOW_MS, 'items': out_items})


for fn in (do_weather, do_news_top):
    try:
        fn()
    except Exception as e:
        print('%s failed: %s' % (fn.__name__, str(e)[:120]))
