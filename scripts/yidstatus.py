"""Videos listed on yidstatus.com (the user says YidStatus gave permission, 2026-12-29).
Only chosen channels. Every video there is a YouTube upload, so it plays in the normal YouTube player;
nothing is re-hosted. The list is read at most once an hour and each video page only once."""
import json, os, re, time, datetime, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'data', 'yidstatus.json')
BASE = 'https://yidstatus.com'
UA = {'User-Agent': 'ShtetleVideos/1.0 (+https://shtetele-app.github.io/)'}
CHANNELS = {  # slug -> (category, name)
    'klal-live': ('news', 'קלל לייוו'), 'yiddishe-vinkel': ('news', 'אידישע ווינקל'),
    'shiezoli': ('sim', 'שיעזאלי'),
    'abba-lefkowitz': ('mus', 'אבא לעפקאוויטש'), 'oneg-voices': ('mus', 'עונג וואויסעס'), 'shtele-voice-choir': ('mus', 'שטעלע קאר'),
    'yitzy-waldner': ('mus', 'איציק וואלדנער'), 'mendy-roth': ('mus', 'מענדי ראטה'), 'chaim-green': ('mus', 'חיים גרין'),
    'shulem-lemmer': ('mus', 'שלום לעמער'), 'avrumi-danziger': ('mus', 'אברומי דאנציגער'), 'shea-kaller-band-status': ('mus', 'שעה קאלער בענד'),
    'choklryoel': ('shiur', 'חק לר\' יואל'), 'mercaz-daf-yomi-by-r-eli-stefansky': ('shiur', 'מרכז דף יומי'),
    'mota-frank': ('shiur', 'מוטא פראנק'), 'dirshu-global': ('shiur', 'דרשו'), 'vayimaen': ('shiur', 'וימאן'),
    'chaim-ekstein-git-gelt-podcast': ('int', 'גוט געלט · חיים עקשטיין'), 'feferkorn-uk': ('int', 'פעפערקארן'),
}
PER_CHANNEL, DAYS, EVERY = 8, 10, 3600

def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25).read().decode('utf8', 'replace')

def video(url, slug):
    for block in re.findall(r'ld\+json">(.*?)</script>', get(url), re.S):
        j = json.loads(block)
        if isinstance(j, dict) and j.get('@type') == 'VideoObject':
            m = re.search(r'youtube(?:-nocookie)?\.com/embed/([\w-]{11})', j.get('embedUrl') or '')
            if not m: return {}
            v = m.group(1)
            d = int(datetime.datetime.fromisoformat(j['uploadDate']).timestamp() * 1000)
            return {'s': 'ys_' + slug, 'sn': CHANNELS[slug][1], 't': j['name'].strip(), 'd': d, 'v': v,
                    'im': 'https://i.ytimg.com/vi/%s/mqdefault.jpg' % v}
    return {}

def load():
    """Returns (sources, items) for refresh_videos.py. Never raises: on trouble the old list stays."""
    try: c = json.load(open(CACHE))
    except Exception: c = {'at': 0, 'pages': {}}
    if time.time() - c['at'] >= EVERY:
        try:
            xml = get(BASE + '/sitemap-videos.xml')
            since = (datetime.date.today() - datetime.timedelta(days=DAYS)).isoformat()
            want, n = {}, {}
            for url, slug, day in re.findall(r'<loc>(https://yidstatus\.com/watch/([^/]+)/[^<]+)</loc><lastmod>([^<]+)', xml):
                if slug in CHANNELS and day >= since and n.get(slug, 0) < PER_CHANNEL:
                    want[url] = slug; n[slug] = n.get(slug, 0) + 1
            pages, fetched = {u: c['pages'][u] for u in want if u in c['pages']}, 0
            for url, slug in want.items():
                if url in pages or fetched >= 80: continue
                try: pages[url] = video(url, slug)
                except Exception: continue
                fetched += 1
                time.sleep(0.5)
            if want:
                c = {'at': int(time.time()), 'pages': pages}
                json.dump(c, open(CACHE, 'w'), ensure_ascii=False, separators=(',', ':'))
            print('yidstatus: listed %d, new pages %d' % (len(want), fetched))
        except Exception as e:
            print('yidstatus: skipped', type(e).__name__, str(e)[:80])
    sources = {'ys_' + k: {'n': n, 'c': cat} for k, (cat, n) in CHANNELS.items()}
    return sources, [x for x in c['pages'].values() if x]
