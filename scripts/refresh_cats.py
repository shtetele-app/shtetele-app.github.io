#!/usr/bin/env python3
"""Refresh the static category feeds api/c/{pod,video,interview,history,tech,torah,sci}
from the public upstreams listed in api/sources (the registry the app itself loads):

  yt  -> YouTube channel/playlist Atom feed
  rss -> podcast/blog RSS (enclosure = audio item, no enclosure = article item)
  y24 -> yiddish24 listing pages; every card carries a data-item JSON blob
  bmz -> betzeilmoreinu.com/toirascha listing (one mp3 per daf)
  tg  -> teleground phone portal has no public listing: old items kept, labeled archive in the app

New items merge over the old file (dedupe by url), per-source caps preserved,
same-origin /km-audio links rewritten to the worker proxy (the CDN 403s foreign referers).
"""
import json, re, html, os, time, urllib.request, urllib.parse, concurrent.futures as cf, xml.etree.ElementTree as ET, email.utils
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
NY = ZoneInfo('America/New_York')
WORKER = 'https://shtetele-ask.sechel-ai.workers.dev'
CATS = ['pod', 'video', 'interview', 'history', 'tech', 'torah', 'sci']
NOW = int(time.time() * 1000)
PER_SRC_CAP = 20

def get(u, t=30):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read()

def strip_tags(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html.unescape(s or ''))).strip()

def dur_secs(s):
    s = (s or '').strip()
    if not s: return 0
    if s.isdigit(): return int(s)
    p = [int(x) for x in s.split(':') if x.strip().isdigit()]
    if not p: return 0
    v = 0
    for x in p: v = v * 60 + x
    return v

def km_a(mp3):
    return WORKER + '/km-audio?u=' + urllib.parse.quote(mp3, safe='')

def d_from_mp3(u, old_d=0, created_time=''):
    """yiddish24 stamps upload date into the mp3 filename; the HH can be 12-hour, so the
    blob's created_time ('1:45 pm') decides AM/PM when present. All times NY wall clock."""
    ymd = hms = ''
    m = re.search(r'_(\d{6})(\d{6})\.mp3', u)          # ..._261202123046.mp3
    if m: ymd, hms = '20' + m.group(1), m.group(2)
    if not ymd:
        m = re.search(r'/(\d{8})(\d{6})-\d+\.mp3', u)  # /20261202014634-175992.mp3
        if m: ymd, hms = m.group(1), m.group(2)
    if not ymd:
        m = re.search(r'_(\d{10})\.mp3', u)             # ..._1679599587.mp3 (epoch)
        if m: return int(m.group(1)) * 1000
        return old_d
    ct = re.match(r'\s*(\d{1,2}):(\d{2})\s*([ap])\.?m\.?', created_time or '', re.I)
    if ct:
        hh = int(ct.group(1)) % 12 + (12 if ct.group(3).lower() == 'p' else 0)
        hms = '%02d%s%s' % (hh, ct.group(2), hms[4:6] or '00')
    try: return int(datetime.strptime(ymd + hms, '%Y%m%d%H%M%S').replace(tzinfo=NY).timestamp() * 1000)
    except Exception: return old_d

# ---------- upstream fetchers ----------

def fetch_yt(s):
    root = ET.fromstring(get(s['url']))
    ns = {'a': 'http://www.w3.org/2005/Atom', 'y': 'http://www.youtube.com/xml/schemas/2015'}
    out = []
    for e in root.findall('a:entry', ns)[:PER_SRC_CAP]:
        v = e.findtext('y:videoId', '', ns); t = e.findtext('a:title', '', ns)
        try: d = int(datetime.fromisoformat(e.findtext('a:published', '', ns)).timestamp() * 1000)
        except Exception: continue
        if not v or not t: continue
        out.append({'s': s['k'], 't': t, 'v': v, 'u': 'https://www.youtube.com/watch?v=' + v,
                    'd': d, 'im': 'https://i.ytimg.com/vi/%s/mqdefault.jpg' % v, 'sh': False})
    return out

def fetch_rss(s):
    root = ET.fromstring(get(s['url']))
    it = '{http://www.itunes.com/dtds/podcast-1.0.dtd}'
    chan_img = ''
    ch = root.find('channel')
    if ch is not None:
        ie = ch.find(it + 'image')
        if ie is not None: chan_img = ie.get('href', '')
        items = ch.findall('item')
    else:  # atom
        items = root.findall('{http://www.w3.org/2005/Atom}entry')
    out = []
    for e in items[:PER_SRC_CAP]:
        t = e.findtext('title', '')
        if ch is not None:
            link = e.findtext('link', '')
            pub = e.findtext('pubDate', '')
            try: d = int(email.utils.parsedate_to_datetime(pub).timestamp() * 1000)
            except Exception: continue
            enc = e.find('enclosure')
            a = enc.get('url', '') if enc is not None else ''
            if not link: link = a or e.findtext('guid', '')
            dur = dur_secs(e.findtext(it + 'duration', ''))
            ie = e.find(it + 'image')
            im = (ie.get('href', '') if ie is not None else '') or chan_img
            desc = strip_tags(e.findtext('description', ''))
        else:
            le = e.find('{http://www.w3.org/2005/Atom}link')
            link = le.get('href', '') if le is not None else ''
            try: d = int(datetime.fromisoformat(e.findtext('{http://www.w3.org/2005/Atom}published', '')).timestamp() * 1000)
            except Exception: continue
            a, dur, im, desc = '', 0, chan_img, strip_tags(e.findtext('{http://www.w3.org/2005/Atom}summary', ''))
        if not t or not link: continue
        if a: out.append({'s': s['k'], 't': t, 'u': link, 'd': d, 'a': a, 'len': dur, 'im': im})
        else: out.append({'s': s['k'], 't': t, 'u': link, 'd': d, 'a': '', 'len': 0, 'im': '', 'x': desc[:600], 'rd': 's'})
    return out

Y24_RX = re.compile(r"data-item='(\{.*?\})'", re.S)

def y24_items(page_html, key, cat, old_d_by_u):
    out = []
    for m in Y24_RX.finditer(page_html):
        try: j = json.loads(html.unescape(m.group(1)))
        except Exception: continue
        u = j.get('url', ''); mp3 = j.get('musicpath', '')
        if not u or not mp3: continue
        d = d_from_mp3(mp3, old_d_by_u.get(u, 0), j.get('created_time', ''))
        if not d: continue
        it = {'s': key, 't': j.get('title', ''), 'u': u, 'd': d,
              'im': j.get('image') or '', 'x': re.sub(r'\s+', ' ', j.get('subtitle') or '').strip(),
              'len': dur_secs(j.get('duration', '')), 'sc': cat if cat and '/torah/' in u else '',
              'pl': [], 'iv': 0, 'a': km_a(mp3)}
        if j.get('videoUrl'): it['vu'] = j['videoUrl']
        out.append(it)
    return out

def fetch_y24(s, catmap, old_d_by_u, feed_keys):
    """catmap: y24 category id -> owning source key, used to reassign items off the main pages,
    but only to sources that already appear in this feed (keeps each feed's source set as built)."""
    url = s['url'].rstrip('/')
    key = s['k']
    if key == 'y24s': url = 'https://www.yiddish24.com/shmisen'
    if key == 'y24v': url = 'https://www.yiddish24.com/video'
    page = get(url).decode('utf8', 'replace')
    m = re.search(r'/(?:items|torah)/(\d+)', url)
    own_cat = m.group(1) if m else ''
    raw = y24_items(page, key, own_cat, old_d_by_u)
    out = []
    for it in raw:
        cm = re.search(r'/(?:items|torah)/(\d+)/\d+', it['u'])
        icat = cm.group(1) if cm else ''
        owner = catmap.get(icat)
        if owner and owner in feed_keys: it['s'] = owner
        out.append(it)
    return out

def fetch_bmz(s, old_by_id):
    page = get(s['url']).decode('utf8', 'replace')
    # the chabura uploads in weekly batches and the page carries no dates: keep recorded dates
    # for known items and extrapolate new ones from the measured ms-per-daf cadence (stable
    # across runs, monotonic with the daf order the page lists)
    gap = 1.75 * 86400000
    if old_by_id:
        ks = sorted(old_by_id)
        gaps = [(old_by_id[b] - old_by_id[a]) / (b - a) for a, b in zip(ks, ks[1:]) if b > a and old_by_id[b] > old_by_id[a]]
        if gaps: gap = sorted(gaps)[len(gaps) // 2]
        anchor_id = max(old_by_id); anchor_d = old_by_id[anchor_id]
    else:
        anchor_id, anchor_d = 0, NOW
    out = []
    for m in re.finditer(r'<li class="sh-it" id="p-(\d+)">(.*?)(?=<li class="sh-it"|$)', page, re.S):
        i = int(m.group(1)); blk = m.group(2)
        nm = re.search(r'<div class="sh-n">([^<]+)</div>', blk)
        sm = re.search(r'data-src="(/tz/\d+\.mp3)"[^>]*data-dur="(\d+)"[^>]*data-title="([^"]*)"|data-src="(/tz/\d+\.mp3)"[^>]*data-title="([^"]*)"', blk)
        if not sm: continue
        mp3 = sm.group(1) or sm.group(4)
        dur = int(sm.group(2) or 0)
        t = (nm.group(1).strip() if nm else '') or sm.group(3) or sm.group(5) or ''
        d = old_by_id.get(i) or int(anchor_d + (i - anchor_id) * gap)
        out.append({'s': s['k'], 't': t, 'u': 'https://betzeilmoreinu.com/toirascha?i=%d#p-%d' % (i, i),
                    'a': 'https://betzeilmoreinu.com' + mp3, 'd': d, 'len': dur, 'im': ''})
    return out

# ---------- main ----------

def main():
    reg = {s['k']: s for s in json.load(open(os.path.join(ROOT, 'api', 'sources')))['sources']}
    # y24 category id -> owning source key (from each y24 source's own listing url)
    catmap = {}
    for s in reg.values():
        if s.get('type') == 'y24':
            m = re.search(r'/(?:items|torah)/(\d+)', s.get('url', ''))
            if m: catmap[m.group(1)] = s['k']
    for cat in CATS:
        path = os.path.join(ROOT, 'api', 'c', cat)
        old = json.load(open(path))['items']
        old_d_by_u = {i['u']: i.get('d', 0) for i in old if i.get('u')}
        keys = []
        for i in old:
            if i.get('s') and i['s'] not in keys: keys.append(i['s'])
        jobs = {}
        with cf.ThreadPoolExecutor(10) as ex:
            for k in keys:
                s = reg.get(k)
                if not s: continue
                t = s.get('type')
                try:
                    if t == 'yt': jobs[ex.submit(fetch_yt, s)] = k
                    elif t == 'rss': jobs[ex.submit(fetch_rss, s)] = k
                    elif t == 'y24': jobs[ex.submit(fetch_y24, s, catmap, old_d_by_u, set(keys))] = k
                    elif t == 'bmz':
                        old_ids = {}
                        for i in old:
                            if i['s'] != k: continue
                            m = re.search(r'i=(\d+)', i.get('u', ''))
                            if m: old_ids[int(m.group(1))] = i.get('d', 0)
                        jobs[ex.submit(fetch_bmz, s, old_ids)] = k
                    # tg: no public listing - old items stay as archive
                except Exception:
                    pass
            fresh = {}
            failed = []
            for fut in cf.as_completed(jobs):
                k = jobs[fut]
                try:
                    got = fut.result()
                    if got: fresh[k] = got
                    else: failed.append(k)
                except Exception:
                    failed.append(k)
        merged = {}
        for k, its in fresh.items():
            for i in its: merged[i['u']] = i
        for i in old:  # old items stay as fallback/archive; fresh copy wins on same url
            if i.get('u') and i['u'] not in merged:
                if isinstance(i.get('a'), str) and i['a'].startswith('/km-audio'):
                    i['a'] = WORKER + i['a']
                if isinstance(i.get('parts'), list):
                    i['parts'] = [WORKER + p if isinstance(p, str) and p.startswith('/km-audio') else p for p in i['parts']]
                merged[i['u']] = i
        # per-source cap, then global cap = old size (min 120)
        by_src = {}
        for i in merged.values(): by_src.setdefault(i.get('s', '?'), []).append(i)
        out = []
        for k, its in by_src.items():
            its.sort(key=lambda x: -(x.get('d') or 0))
            out.extend(its[:PER_SRC_CAP])
        out.sort(key=lambda x: -(x.get('d') or 0))
        out = out[:max(len(old), 120)]
        tmp = path + '.tmp'
        json.dump({'updated': datetime.now(ZoneInfo('UTC')).isoformat(), 'items': out}, open(tmp, 'w'), ensure_ascii=False, separators=(',', ':'))
        os.replace(tmp, path)
        newest = max((i.get('d', 0) for i in out), default=0)
        print('%s: %d items (%d fresh sources, %d failed: %s), newest %s' % (
            cat, len(out), len(fresh), len(failed), ','.join(sorted(failed)) or '-',
            datetime.utcfromtimestamp(newest / 1000).strftime('%Y-%m-%d %H:%M') if newest else '-'))

if __name__ == '__main__':
    main()
