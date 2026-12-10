#!/usr/bin/env python3
"""Refresh data/weeklies.json for all 7 papers.

Sources:
- publuu papers (vizia_wb, vizia_bp, vizia_mon, balebusta_w, balebusta_bp):
  scrape the paper's issue page for a publuu flipbook embed, hotlink the
  CloudFront page images (no hotlink protection).
- pdf papers (heimshtut, kjweekly): find the latest PDF, rasterize pages
  with pdftoppm (poppler-utils, installed by the workflow) into
  data/weeklies/<key>/<id>/page-N.jpg and commit them.

Best-effort: on any failure the stored issues for that paper are kept and a
stale flag is set.
"""
import json, os, re, struct, subprocess, sys, urllib.request, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
WEEKLIES = os.path.join(DATA, 'weeklies.json')
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'}
PUB_CDN = 'https://d1uiew9hysv4w7.cloudfront.net'
PAGE_W, PAGE_H = 869, 1200
MAX_ISSUES = 3
MAX_ISSUES_PDF = 1  # committed jpg pages grow git history; keep only the latest


def fetch(url, range_bytes=None):
    h = dict(UA)
    if range_bytes:
        h['Range'] = 'bytes=%s' % range_bytes
    req = urllib.request.Request(url, headers=h)
    return urllib.request.urlopen(req, timeout=30).read()


def fetch_text(url):
    return fetch(url).decode('utf-8', 'replace')


def png_size(path):
    with open(path, 'rb') as f:
        d = f.read(33)
    if d[:8] == b'\x89PNG\r\n\x1a\n':
        w, h = struct.unpack('>II', d[16:24])
        return w, h
    return None, None



def rasterize_pdf(pdf_path, prefix):
    """Rasterize PDF pages to prefix-NNN.jpg at 1200px. Prefer pdftoppm
    (poppler); fall back to PyMuPDF on runner images without poppler."""
    try:
        subprocess.run(['pdftoppm', '-jpeg', '-jpegopt', 'quality=60,optimize=y',
                        '-scale-to', '1200', pdf_path, prefix], check=True)
        return
    except (subprocess.CalledProcessError, FileNotFoundError):
        print('pdftoppm unavailable/failed, using PyMuPDF')
    try:
        import fitz  # PyMuPDF, installed by the workflow when pdftoppm is missing
    except ImportError:
        import pymupdf as fitz
    doc = fitz.open(pdf_path)
    for i, page in enumerate(doc, 1):
        zoom = 1200.0 / page.rect.width
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
        pix.save('%s-%03d.jpg' % (prefix, i))
    doc.close()

def hebcal_parsha(for_date=None):
    """Parsha of the shabbat in the week containing for_date (default today)."""
    try:
        d = for_date or datetime.date.today()
        start = d.isoformat()
        end = (d + datetime.timedelta(days=6)).isoformat()
        j = json.loads(fetch_text(
            'https://www.hebcal.com/hebcal?v=1&cfg=json&s=on&maj=off&min=off&nx=off&start=%s&end=%s'
            % (start, end)))
        for it in j.get('items', []):
            if it.get('category') == 'parashat':
                return it.get('title', '').replace('Parashat ', '')
    except Exception:
        pass
    return None


def find_publuu(html):
    m = re.search(r'publuu\.com/flip-book/(\d+)/(\d+)', html)
    if m:
        return m.group(1), m.group(2)
    m = re.search(r'publuu\.com/flip-book/(\d+)/(\d+)', html.replace('\\/', '/'))
    return (m.group(1), m.group(2)) if m else (None, None)


def publuu_issue(pub, issue, title_src_url):
    pages_n, title = 0, ''
    try:
        fb = fetch_text('https://publuu.com/flip-book/%s/%s/page/1' % (pub, issue))
        m = re.search(r'"pages\\?":\s*(\d+)', fb)
        if m:
            pages_n = int(m.group(1))
        m = re.search(r'<title>\s*([^<]{1,80}?)\s*</title>', fb)
        if m:
            title = m.group(1)
    except Exception:
        pass
    if not pages_n:
        pages_n = 0
    m = re.search(r'(\d+)', title)
    if m:
        title = m.group(1).zfill(3)
    else:
        title = ''
    return {
        'id': issue,
        'title': ('גליון ' + title) if title else '',
        'cover': '%s/%s/%s/txt/%s_1_400.avif' % (PUB_CDN, pub, issue, issue),
        'n_pages': pages_n,
        'hidden_count': 0,
        'pages': [{'n': n,
                   'img': '%s/%s/%s/notxt/%s_%d_1200.avif' % (PUB_CDN, pub, issue, issue, n),
                   'hidden': False, 'w': PAGE_W, 'h': PAGE_H}
                  for n in range(1, pages_n + 1)],
    }


def publuu_paper(paper):
    src = paper['source_url']
    if 'balebusta' in src:
        arch = fetch_text(src)
        m = re.search(r'href="(https://%s/pdf-books/issue-\d+/)"' %
                      re.escape(urllib.request.urlparse(src).hostname), arch)
        if not m:
            return None
        src = m.group(1)
    html = fetch_text(src)
    pub, issue = find_publuu(html)
    if not issue:
        return None
    iss = publuu_issue(pub, issue, src)
    m = re.search(r'Published on ([A-Z][a-z]+ \d{1,2}, \d{4})', html)
    if m:
        try:
            iss['date'] = datetime.datetime.strptime(m.group(1), '%B %d, %Y').date().isoformat()
        except Exception:
            pass
    m = re.search(r'Issue\s+0*(\d+)', html, re.I)
    if m and not iss['title']:
        iss['title'] = 'גליון ' + m.group(1).zfill(3)
    if 'date' not in iss:
        m = re.search(r'datePublished"?\s*[:=]\s*["\'](\d{4}-\d{2}-\d{2})', html)
        if m:
            iss['date'] = m.group(1)
        else:
            # no publish date on the page: issues come out midweek, so assume
            # 4 days ago to land in the right parsha week
            iss['date'] = (datetime.date.today() - datetime.timedelta(days=4)).isoformat()
    return iss


def pdf_paper(paper):
    src = paper['source_url']
    pdf_url, issue_id = None, None
    if 'heimshtut' in src:
        home = fetch_text(src)
        m = re.search(r'href="(issues/(\d+)-([a-z\-]+)/)"', home)
        if not m:
            return None
        rel, num, parsha = m.group(1), m.group(2), m.group(3)
        page = fetch_text('https://www.heimshtut.com/' + rel)
        m2 = re.search(r'href="([^"]+\.pdf)"', page)
        if not m2:
            return None
        pdf_url = 'https://www.heimshtut.com/' + rel + m2.group(1)
        issue_id = '%s-%s' % (num, parsha)
        title = 'גליון ' + num
        iss_parsha = parsha
    else:  # kyweekly
        home = fetch_text(src)
        m = re.search(r'href="(https://kyweekly\.com/wp-content/uploads/dlm_uploads/[^"]+?/KJ-Weekly-(\d+)\.pdf)"', home)
        if not m:
            return None
        pdf_url, num = m.group(1), m.group(2)
        issue_id = 'KJ-Weekly-' + num
        title = 'גליון ' + num
        iss_parsha = None
    out_dir = os.path.join(DATA, 'weeklies', paper['key'], issue_id)
    os.makedirs(out_dir, exist_ok=True)
    pdf_path = os.path.join(out_dir, 'issue.pdf')
    with open(pdf_path, 'wb') as f:
        f.write(fetch(pdf_url))
    prefix = os.path.join(out_dir, 'page')
    for old in os.listdir(out_dir):
        if old.startswith('page-'):
            os.remove(os.path.join(out_dir, old))
    rasterize_pdf(pdf_path, prefix)
    pages = []
    files = sorted((f for f in os.listdir(out_dir) if f.startswith('page-') and f.endswith('.jpg')),
                   key=lambda f: int(re.search(r'(\d+)', f).group(1)))
    for i, fn in enumerate(files, 1):
        w, h = png_size(os.path.join(out_dir, fn))
        pages.append({'n': i, 'img': 'data/weeklies/%s/%s/%s' % (paper['key'], issue_id, fn),
                      'hidden': False, 'w': w or 0, 'h': h or 0})
    os.remove(pdf_path)
    if not pages:
        return None
    return {'id': issue_id, 'title': title,
            'date': (datetime.date.today() - datetime.timedelta(days=4)).isoformat(),
            'parsha': iss_parsha,
            'cover': pages[0]['img'], 'n_pages': len(pages), 'hidden_count': 0, 'pages': pages}


def main():
    data = json.load(open(WEEKLIES))
    parsha = hebcal_parsha()
    changed = False
    for paper in data['papers']:
        key = paper['key']
        try:
            if key.startswith('vizia_') or key.startswith('balebusta_'):
                iss = publuu_paper(paper)
            elif 'heimshtut' in paper.get('source_url', '') or 'kyweekly' in paper.get('source_url', ''):
                iss = pdf_paper(paper)
            else:
                iss = None
        except Exception as e:
            print('FAIL', key, repr(e))
            paper['stale'] = True
            continue
        if not iss:
            paper['stale'] = True
            print('no new issue parsed for', key)
            continue
        have = [i.get('id') for i in paper.get('issues', [])]
        if iss['id'] in have:
            paper['stale'] = False
            continue
        if not iss.get('parsha'):
            d = None
            try:
                d = datetime.date.fromisoformat(iss.get('date', ''))
            except Exception:
                pass
            iss['parsha'] = hebcal_parsha(d) or parsha
        pdf_backlog = key in ('heimshtut', 'kjweekly')
        cap = (MAX_ISSUES_PDF if pdf_backlog else MAX_ISSUES) - 1
        paper['issues'] = [iss] + [i for i in paper.get('issues', [])][:cap]
        paper['stale'] = False
        changed = True
        print('new issue for', key, iss['id'], iss['n_pages'], 'pages')
    # drop on-disk dirs for issues no longer listed
    wk_root = os.path.join(DATA, 'weeklies')
    for paper in data['papers']:
        kd = os.path.join(wk_root, paper['key'])
        if not os.path.isdir(kd):
            continue
        keep = {i.get('id') for i in paper.get('issues', [])}
        for d in os.listdir(kd):
            if d not in keep:
                import shutil
                shutil.rmtree(os.path.join(kd, d))
    data['updated'] = int(datetime.datetime.now(datetime.timezone.utc).timestamp() * 1000)
    data['date'] = datetime.date.today().isoformat()
    if changed:
        json.dump(data, open(WEEKLIES, 'w'), ensure_ascii=False, separators=(',', ':'))
        print('weeklies.json written')
    else:
        print('nothing new')


if __name__ == '__main__':
    main()
