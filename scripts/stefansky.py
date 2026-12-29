#!/usr/bin/env python3
"""R' Eli Stefansky's Daf Yomi shiur (Mercaz Daf Yomi): data/stefansky.json maps "Masechta.daf" to YouTube ids.
   en/he = full shiur, ren/rhe = the short review. Newest video wins. Reads the channel's public feed; --list FILE backfills."""
import json, os, re, sys, urllib.request
ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(ROOT, 'data', 'stefansky.json')
FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCKwQa5DB_VR98ac_r-Wyl-g'
M = [('Berakhot','ברכות','berachos|berakhot|brachos|berachot'),('Shabbat','שבת','shabbos|shabbat|shabbas'),('Eruvin','עירובין','eruvin'),('Pesachim','פסחים','pesachim'),('Shekalim','שקלים','shekalim'),('Yoma','יומא','yoma'),('Sukkah','סוכה','sukk?ah?|succah?'),('Beitzah','ביצה','beitzah?|beitza'),('Rosh_Hashanah','ראש השנה','rosh hashanah?|rosh hashana'),('Taanit','תענית','taa?n[ie][st]h?'),('Megillah','מגילה','megill?ah?'),('Moed_Katan','מועד קטן','moed kat[ao]n'),('Chagigah','חגיגה','chagigah?'),('Yevamot','יבמות','yevam[ao][st]'),('Ketubot','כתובות','kesubos|kesuvos|ketubot|ksubos|kesubot'),('Nedarim','נדרים','nedarim'),('Nazir','נזיר','nazir'),('Sotah','סוטה','sotah?'),('Gittin','גיטין','gitt?in'),('Kiddushin','קידושין','kiddushin|kidushin'),('Bava_Kamma','בבא קמא','bava kamm?a|baba kamm?a'),('Bava_Metzia','בבא מציעא','bava metz?i?a|bava metsia|baba metzia'),('Bava_Batra','בבא בתרא','bava bas?ra|bava batra|baba basra'),('Sanhedrin','סנהדרין','sanhedrin'),('Makkot','מכות','makk?o[st]'),('Shevuot','שבועות','shevuo[st]|shavuos|shvuos'),('Avodah_Zarah','עבודה זרה','avodah? zarah?'),('Horayot','הוריות','horayo[st]|horiyos'),('Zevachim','זבחים','zevachim'),('Menachot','מנחות','menach?o[st]'),('Chullin','חולין','chull?in'),('Bekhorot','בכורות','bech?oro[st]|bekhorot'),('Arakhin','ערכין','arach?in|erchin|arakhin'),('Temurah','תמורה','temurah?'),('Keritot','כריתות','kerisus|keritot|krisus|kerisos'),('Meilah','מעילה','me.?ilah?'),('Niddah','נדה|נידה','nidd?ah?')]
V = dict(zip('אבגדהוזחטיכלמנסעפצקרשת', [1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400]))
def gem(s): return sum(V.get(c, 0) for c in s.translate(str.maketrans('ךםןףץ', 'כמנפצ')))
def key(t):
    he = re.search(r'[\u0590-\u05FF]', t)
    review = bool(re.search(r'chazarah|חזרה', t, re.I))
    for en, hb, tr in M:
        if he:
            m = re.search(r'(?:^|[ -])(?:%s)\s+דף\s+([א-ת"\'׳״]+)' % hb, t)
            n = gem(re.sub(r'[^א-ת]', '', m.group(1))) if m else 0
        else:
            m = re.search(r'(?:daf yomi|chazarah\s*-)\s*(?:maseches\s+)?(?:%s)\s*(?:daf\s*)?(\d+)' % tr, t, re.I)
            n = int(m.group(1)) if m else 0
        if 1 < n < 180:
            return '%s.%d' % (en, n), ('r' if review else '') + ('he' if he else 'en')
    return None
def main():
    old = json.load(open(OUT)) if os.path.exists(OUT) else {}
    if '--list' in sys.argv:
        rows = [l.rstrip('\n').split('|', 1) for l in open(sys.argv[-1])]
    else:
        x = urllib.request.urlopen(urllib.request.Request(FEED, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read().decode()
        rows = [(re.search(r'<yt:videoId>(.*?)<', e)[1], re.search(r'<title>(.*?)<', e)[1].replace('&quot;', '"').replace('&#39;', "'").replace('&amp;', '&')) for e in re.findall(r'<entry>.*?</entry>', x, re.S)]
    new = {}
    for vid, t in rows:  # newest first
        k = key(t)
        if k: new.setdefault(k[0], {}).setdefault(k[1], vid)
    for k, v in new.items(): old.setdefault(k, {}).update(v)
    s = json.dumps(old, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    if not os.path.exists(OUT) or open(OUT).read() != s: open(OUT, 'w').write(s)
    print('stefansky: dafim', len(old), 'matched now', len(new))
if __name__ == '__main__': main()
