/* seforim/tzpage.js — שטעטל v274: a printed-page view (📜 צורת הדף) for חומש מיט רש״י and for שולחן ערוך (the user, voice note Nov 9 8:31 AM:
 * "then we also need to do the tzuras hadaf by Chumash Rashi … and by the Shulchan Aruch"). The same look as the Gemara page (v272): Taamey Frank CLM
 * for the square letters, Noto Rashi Hebrew for Rashi script, no boxes, thin lines, more air, pan and zoom (down to 40%) with a corner map of the page,
 * a 🔍 קלאר stacked view one tap away (remembered), and the אידיש טייטש button on every piece (the same /api/yt/ask + /api/yt the Gemara mefarshim use).
 * Text: Sefaria's free API only, per perek / per siman, on demand, kept in the phone by the seforim cache (ShtetlSeforim.getJSON). Nothing is invented:
 * a mefaresh Sefaria does not have for a perek or siman is simply not on the page.
 * window.TzPage = { match(d) -> spec|null, inline(box, spec, opt) }   spec: {k:'ch', b:'Genesis', p:1} | {k:'sa', c:'OC', s:1}
 */
(function () {
  'use strict';
  var API = 'https://www.sefaria.org', DW = 600, CLR_MAX = 680, ZMIN = 0.4, ZMAX = 3, TGT = 8200;
  var NIK = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g, TAAM = /[\u0591-\u05AF\u05BD]/g;
  var BOOKS = { Genesis: 'בראשית', Exodus: 'שמות', Leviticus: 'ויקרא', Numbers: 'במדבר', Deuteronomy: 'דברים' };
  var CH = [ // [key, name, Sefaria ref ({b} book, {p} perek), on the page by default]
    ['ra', 'רש״י', 'Rashi on {b} {p}', 1], ['sc', 'שפתי חכמים', 'Siftei Chakhamim, {b} {p}', 1], ['rmb', 'רמב״ן', 'Ramban on {b} {p}', 1],
    ['ie', 'אבן עזרא', 'Ibn Ezra on {b} {p}', 1], ['sf', 'ספורנו', 'Sforno on {b} {p}', 1], ['oh', 'אור החיים', 'Or HaChaim on {b} {p}', 1],
    ['bht', 'בעל הטורים', "Kitzur Ba'al HaTurim on {b} {p}", 1], ['tyo', 'תרגום יונתן', 'Targum Jonathan on {b} {p}', 0],
    ['dz', 'דעת זקנים', "Da'at Zekenim on {b} {p}", 0], ['ky', 'כלי יקר', 'Kli Yakar on {b} {p}', 0], ['rsb', 'רשב״ם', 'Rashbam on {b} {p}', 0]];
  // שולחן ערוך: [key, name, the name in the text's markers (data-commentator), Sefaria ref ({s} siman), how a note finds its se'if]
  // mk = by the marker letters in the Mechaber/Rema text · sf = kept by se'if · sub:X = on note n of X
  var SA = {
    OC: { en: 'Orach Chayim', he: 'אורח חיים', two: ['ma', 'taz'], mg: 'bhg', L: [
      ['ma', 'מגן אברהם', 'Magen Avraham', 'Magen Avraham {s}', 'mk'], ['mhs', 'מחצית השקל', '', 'Machatzit HaShekel on Orach Chayim {s}', 'sub:ma'],
      ['taz', 'ט״ז', 'Turei Zahav', 'Turei Zahav on Shulchan Arukh, Orach Chayim {s}', 'mk'], ['bh', 'באר היטב', "Ba'er Hetev", "Ba'er Hetev on Shulchan Arukh, Orach Chayim {s}", 'mk'],
      ['st', 'שערי תשובה', "Sha'arei Teshuvah", "Sha'arei Teshuvah on Shulchan Arukh, Orach Chayim {s}", 'mk'], ['mb', 'משנה ברורה', 'Mishnah Berurah', 'Mishnah Berurah {s}', 'mk'],
      ['bhl', 'ביאור הלכה', '', 'Biur Halacha {s}', 'sf'], ['gra', 'ביאור הגר״א', '', 'Beur HaGra on Shulchan Arukh, Orach Chayim {s}', 'sf'],
      ['ea', 'אשל אברהם', 'Eshel Avraham', 'Eshel Avraham on Shulchan Arukh, Orach Chayim {s}', 'mk'], ['az', 'עטרת זקנים', 'Ateret Zekenim', 'Ateret Zekenim on Shulchan Arukh, Orach Chayim {s}', 'mk'],
      ['bhg', 'באר הגולה', "Be'er HaGolah", "Be'er HaGolah on Shulchan Arukh, Orach Chayim {s}", 'mk']] },
    YD: { en: "Yoreh De'ah", he: 'יורה דעה', two: ['shach', 'taz'], mg: 'bhg', L: [
      ['shach', 'ש״ך', 'Siftei Kohen', "Siftei Kohen on Shulchan Arukh, Yoreh De'ah {s}", 'mk'], ['taz', 'ט״ז', 'Turei Zahav', "Turei Zahav on Shulchan Arukh, Yoreh De'ah {s}", 'mk'],
      ['pt', 'פתחי תשובה', 'Pithei Teshuva', "Pithei Teshuva on Shulchan Arukh, Yoreh De'ah {s}", 'mk'], ['bh', 'באר היטב', "Ba'er Hetev", "Ba'er Hetev on Shulchan Arukh, Yoreh De'ah {s}", 'mk'],
      ['gra', 'ביאור הגר״א', 'Beur HaGra', "Beur HaGra on Shulchan Arukh, Yoreh De'ah {s}", 'mk'], ['kr', 'כרתי', 'Kereti', "Kereti on Shulchan Arukh, Yoreh De'ah {s}", 'mk'],
      ['pl', 'פלתי', 'Peleti', "Peleti on Shulchan Arukh, Yoreh De'ah {s}", 'mk'], ['bhg', 'באר הגולה', "Be'er HaGolah", "Be'er HaGolah on Shulchan Arukh, Yoreh De'ah {s}", 'mk']] },
    EH: { en: 'Even HaEzer', he: 'אבן העזר', two: ['chm', 'bs'], mg: 'bhg', L: [
      ['chm', 'חלקת מחוקק', 'Chelkat Mechokek', 'Chelkat Mechokek {s}', 'mk'], ['bs', 'בית שמואל', 'Beit Shmuel', 'Beit Shmuel {s}', 'mk'],
      ['taz', 'ט״ז', 'Turei Zahav', 'Turei Zahav on Shulchan Arukh, Even HaEzer {s}', 'mk'], ['pt', 'פתחי תשובה', 'Pithei Teshuva', 'Pithei Teshuva on Shulchan Arukh, Even HaEzer {s}', 'mk'],
      ['bh', 'באר היטב', "Ba'er Hetev", "Ba'er Hetev on Shulchan Arukh, Even HaEzer {s}", 'mk'], ['gra', 'ביאור הגר״א', 'Beur HaGra', 'Beur HaGra on Shulchan Arukh, Even HaEzer {s}', 'mk'],
      ['bhg', 'באר הגולה', "Be'er HaGolah", "Be'er HaGolah on Shulchan Arukh, Even HaEzer {s}", 'mk']] },
    CM: { en: 'Choshen Mishpat', he: 'חושן משפט', two: ['sma', 'shach'], mg: 'bhg', L: [
      ['sma', 'סמ״ע', "Me'irat Einayim", "Me'irat Einayim on Shulchan Arukh, Choshen Mishpat {s}", 'mk'], ['shach', 'ש״ך', 'Siftei Kohen', 'Siftei Kohen on Shulchan Arukh, Choshen Mishpat {s}', 'mk'],
      ['taz', 'ט״ז', 'Turei Zahav', 'Turei Zahav on Shulchan Arukh, Choshen Mishpat {s}', 'mk'], ['kh', 'קצות החושן', 'Ketzot HaChoshen', 'Ketzot HaChoshen on Shulchan Arukh, Choshen Mishpat {s}', 'mk'],
      ['nh', 'נתיבות המשפט · חידושים', 'Netivot HaMishpat, Hidushim', 'Netivot HaMishpat, Hidushim on Shulchan Arukh, Choshen Mishpat {s}', 'mk'],
      ['nb', 'נתיבות המשפט · ביאורים', 'Netivot HaMishpat, Beurim', 'Netivot HaMishpat, Beurim on Shulchan Arukh, Choshen Mishpat {s}', 'mk'],
      ['ur', 'אורים', 'Urim VeTumim, Urim', 'Urim VeTumim, Urim {s}', 'mk'], ['tu', 'תומים', 'Urim VeTumim, Tumim', 'Urim VeTumim, Tumim {s}', 'mk'],
      ['pt', 'פתחי תשובה', 'Pithei Teshuva', 'Pithei Teshuva on Shulchan Arukh, Choshen Mishpat {s}', 'mk'], ['bh', 'באר היטב', "Ba'er Hetev", "Ba'er Hetev on Shulchan Arukh, Choshen Mishpat {s}", 'mk'],
      ['gra', 'ביאור הגר״א', 'Beur HaGra', 'Beur HaGra on Shulchan Arukh, Choshen Mishpat {s}', 'mk'], ['bhg', 'באר הגולה', "Be'er HaGolah", "Be'er HaGolah on Shulchan Arukh, Choshen Mishpat {s}", 'mk']] }
  };
  var SAEN = { 'Shulchan Arukh, Orach Chayim': 'OC', "Shulchan Arukh, Yoreh De'ah": 'YD', 'Shulchan Arukh, Even HaEzer': 'EH', 'Shulchan Arukh, Choshen Mishpat': 'CM' };
  var SAK = { OC: 'SA_OC', YD: 'SA_YD', EH: 'SA_EH', CM: 'SA_CM', T_OC: 'TUR_OC', T_YD: 'TUR_YD', T_EH: 'TUR_EH', T_CM: 'TUR_CM' };
  var ALI = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'ששי', 'שביעי'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function heNum(n) {
    if (window.ShtetlSeforim && window.ShtetlSeforim._heNum) return window.ShtetlSeforim._heNum(n);
    var o = '', H = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    n = +n; if (n === 15) return 'טו'; if (n === 16) return 'טז';
    H.forEach(function (h) { while (n >= h[0]) { if (n === 15 || n === 16) { o += n === 15 ? 'טו' : 'טז'; n = 0; break; } o += h[1]; n -= h[0]; } }); return o;
  }
  function hebVal(s) { var v = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 }, n = 0; String(s || '').split('').forEach(function (c) { n += v[c] || 0; }); return n; }
  function getJSON(url) {
    if (window.ShtetlSeforim && window.ShtetlSeforim.getJSON) return window.ShtetlSeforim.getJSON(url, 25000);
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function text(ref) { // the same URL the seforim reader uses, so a perek already read is already in the phone
    return getJSON(API + '/api/v3/texts/' + encodeURIComponent(ref) + '?version=hebrew').then(function (j) {
      var v = (j && j.versions || [])[0]; return { j: j, t: v ? v.text : null, vt: v ? v.versionTitle : '' };
    });
  }
  function textC(ref) { // v277tz: a commentary through Sefaria's v1 texts API — the same Hebrew text, and a siman the commentary has nothing on answers 200 with an empty list instead of a 404 (no red error in the phone's console)
    return getJSON(API + '/api/texts/' + encodeURIComponent(ref) + '?context=0&commentary=0&pad=0').then(function (j) { var t = j && Array.isArray(j.he) && j.he.length ? j.he : null; return { j: j, t: t, vt: j && j.heVersionTitle || '' }; });
  }
  function soft(p) { return p.then(function (x) { return x; }, function () { return null; }); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function flat(x) { return Array.isArray(x) ? x.map(flat).filter(Boolean).join(' ') : (x == null ? '' : String(x)); }
  function items(x) { return Array.isArray(x) ? x.map(flat).filter(function (s) { return s && s.replace(/<[^>]*>|\s|&nbsp;/g, ''); }) : (flat(x) ? [flat(x)] : []); }

  // the Sefaria html -> our html: bold kept (dibbur hamaschil), footnotes dropped, marker tags of the Shulchan Aruch made into our letters
  function clean(html, o) {
    o = o || {}; var s = String(html == null ? '' : html).replace(/data-commentator=([^"'\s>][^">]*?)"/g, 'data-commentator="$1"');
    var t = document.createElement('template'); t.innerHTML = s;
    function walk(node) {
      var out = '';
      node.childNodes.forEach(function (ch) {
        if (ch.nodeType === 3) { var v = ch.nodeValue.replace(/\u00a0/g, ' '); if (o.nik) v = v.replace(NIK, ''); else if (o.taam) v = v.replace(TAAM, ''); out += esc(v); return; }
        if (ch.nodeType !== 1) return;
        var tg = ch.tagName.toLowerCase(), cl = ch.className || '';
        if (tg === 'i' && ch.hasAttribute('data-commentator')) { if (o.mk) out += o.mk(ch.getAttribute('data-commentator'), ch.getAttribute('data-label'), ch.getAttribute('data-order')); return; }
        if (tg === 'sup' || tg === 'script' || tg === 'style' || (tg === 'i' && /footnote/.test(cl))) return;
        if (tg === 'br') { out += o.br ? '<br>' : ' '; return; }
        if (tg === 'span' && /mam-spi/.test(cl)) { out += ' <span class="pp">' + esc((ch.textContent || '').replace(/[{}]/g, '')) + '</span> '; return; }
        var inner = walk(ch);
        if (tg === 'b' || tg === 'strong') out += '<b>' + inner + '</b>';
        else if (tg === 'big') out += o.big ? '<big>' + inner + '</big>' : inner;
        else if (tg === 'small' && o.rema) out += '<span class="rm">' + inner.replace(/^(\s*)הגה(\s*:?)/, '$1<b class="hg">הגה</b>$2') + '</span>';
        else if (tg === 'small') out += '<small>' + inner + '</small>';
        else out += inner;
      });
      return out;
    }
    return walk(t.content).replace(/\s{2,}/g, ' ').trim();
  }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }

  // ---------- which seforim get the page view ----------
  function match(d) {
    if (!d) return null; var t = d.indexTitle || d.book || '', sec = d.sections || [];
    var c = parseInt(sec[0], 10); if (!c) { var m = /(\d+)(?::\d+)?(?:-[\d:]+)?$/.exec(d.sectionRef || d.ref || ''); c = m ? +m[1] : 0; }
    if (!c) return null;
    if (BOOKS[t] && !d.isComplex) return { k: 'ch', b: t, p: c };
    if (SAEN[t]) return { k: 'sa', c: SAEN[t], s: c };
    return null;
  }

  // ---------- loading ----------
  var parP = {};
  function parsha(b) { // פרשה and עליות from the book's index (the reader keeps it in the phone)
    if (!parP[b]) parP[b] = soft(getJSON(API + '/api/v2/index/' + encodeURIComponent(b)).then(function (j) {
      var L = []; ((j.alts && j.alts.Parasha && j.alts.Parasha.nodes) || []).forEach(function (n) {
        (n.refs || []).forEach(function (r, i) { var m = /(\d+):(\d+)/.exec(r); if (m) L.push({ he: n.heTitle || '', c: +m[1], v: +m[2], al: i }); });
      });
      return L;
    }));
    return parP[b];
  }
  function loadCh(sp) {
    var b = sp.b, p = sp.p, on = mfOn('ch');
    var R = function (tpl) { return tpl.replace('{b}', b).replace('{p}', p); };
    var noTaam = !ls('kh_seftaam', false);
    return Promise.all([text(b + ' ' + p), soft(text('Onkelos ' + b + ' ' + p)), parsha(b)].concat(CH.map(function (c) { return on[c[0]] ? soft(text(R(c[2]))) : Promise.resolve(null); }))).then(function (r) {
      var M = r[0]; if (!M || !Array.isArray(M.t) || !M.t.length) throw new Error('no text');
      var D = { k: 'ch', b: b, bHe: BOOKS[b], p: p, n: M.t.length, next: M.j.next || null, prev: M.j.prev || null, mf: {}, have: {}, srcV: {} };
      D.ps = M.t.map(function (x) { return clean(flat(x), { taam: noTaam, big: 1 }); });
      D.onk = r[1] && Array.isArray(r[1].t) ? r[1].t.map(function (x) { return clean(flat(x), { taam: 1 }); }) : [];
      var PL = r[2] || [], cur = '', al = {}, parAt = [];
      PL.forEach(function (x) { if (x.c < p || (x.c === p && x.v === 1)) { if (x.al === 0 || !cur) cur = x.he; } });
      for (var v = 1; v <= D.n; v++) { PL.forEach(function (x) { if (x.c === p && x.v === v) { if (x.al === 0) cur = x.he; al[v] = ALI[x.al] || ''; if (x.al === 0) parAt.push(v); } }); (D.par = D.par || [])[v] = cur; }
      D.al = al; D.parAt = parAt;
      CH.forEach(function (c, i) { var x = r[3 + i]; if (!x || !Array.isArray(x.t)) return; var per = x.t.map(function (pv) { return items(pv).map(function (h) { return clean(h, { nik: 1 }); }); });
        if (per.some(function (a) { return a.length; })) { D.mf[c[0]] = per; D.have[c[0]] = 1; } });
      return D;
    });
  }
  function text2(ref) { // v275sa: one more try when Sefaria answers a burst with a refusal (not when the text is not there)
    return textC(ref).catch(function (e) { if (e && e.status && e.status < 500 && e.status !== 429) throw e; return new Promise(function (r) { setTimeout(r, 1200 + Math.random() * 1500); }).then(function () { return textC(ref); }); }); /*v277tz*/
  }
  function loadSa(sp) {
    var C = SA[sp.c], s = sp.s, on = mfOn('sa');
    var R = function (tpl) { return tpl.replace('{s}', s); };
    var mainT = C.main ? R(C.main).replace(/ \d+$/, '') : 'Shulchan Arukh, ' + C.en; /*tursa*/
    return Promise.all([text(C.main ? R(C.main) : 'Shulchan Arukh, ' + C.en + ' ' + s)].concat(C.L.map(function (c) { return on[c[0]] ? (c[4] === 'ln' ? soft(Promise.all([text2(R(c[3])), soft(getJSON(API + '/api/links/' + encodeURIComponent(R(c[3])) + '?with_text=0'))]).then(function (a) { if (a[0]) a[0].ln = a[1]; return a[0]; })) /*tursa*/ : soft(text2(R(c[3])))) : Promise.resolve(null); }))).then(function (r) {
      var M = r[0]; if (!M || !Array.isArray(M.t) || !M.t.length) throw new Error('no text');
      var D = { k: 'sa', c: sp.c, C: C, s: s, n: M.t.length, next: M.j.next || null, prev: M.j.prev || null, notes: {}, have: {}, title: '' };
      var byName = {}; C.L.forEach(function (c) { if (c[2]) byName[c[2]] = c[0]; });
      var posAt = {}, posN = 0, seen = {}; // the se'if where each note's letter stands: seen[k][n] = se'if
      D.sf = M.t.map(function (seg, i) {
        var raw = flat(seg);
        if (!i) { var tm = /^\s*<b>([^<]{2,140})<\/b>\s*(<br\s*\/?>)?/.exec(raw); if (tm) { D.title = clean(tm[1]).replace(/[.:\s]*ובו\s.*$/, '').replace(/[.:]\s*$/, ''); raw = raw.slice(tm[0].length); } }
        return clean(raw, { rema: 1, mk: function (name, lb, ord) {
          var k = byName[(name || '').trim()] || byName[(name || '').trim().split(' ')[0]]; if (!k) { var nm = (name || '').trim(); Object.keys(byName).forEach(function (q) { if (!k && q.indexOf(nm) === 0 && nm.length > 3) k = byName[q]; }); }
          if (!k) return ''; var n = ord ? parseInt(ord, 10) : hebVal(lb); if (!n) return '';
          (seen[k] = seen[k] || {}); if (!seen[k][n]) { seen[k][n] = i + 1; (posAt[k] = posAt[k] || {})[n] = ++posN; }
          var L = lb && lb !== '♦' ? lb : (lb === '♦' ? '♦' : heNum(n));
          return '<sup class="mk m-' + k + '" data-k="' + k + '" data-n="' + n + '">' + esc(L) + '</sup>';
        } });
      });
      C.L.forEach(function (c, i) {
        var x = r[1 + i], k = c[0]; if (!x || !Array.isArray(x.t)) return; var mode = c[4], L = [];
        x.t.forEach(function (it, j) {
          var hs = items(it); if (!hs.length) return; var html = hs.map(function (h) { return clean(h, { nik: 1 }); }).join(' ');
          L.push({ n: j + 1, html: html, sf: 0 });
        });
        if (!L.length) return;
        if (mode === 'sf') L.forEach(function (e) { e.sf = e.n; e.lb = 'סעיף ' + heNum(e.n); });
        else if (mode === 'ln') { var am = {}, lst = 1, ct = R(c[3]).replace(/ \d+$/, '') + ' '; /*tursa: the se'if Sefaria's links give each comment; one with no link stays with the one before it*/
          (Array.isArray(x.ln) ? x.ln : []).forEach(function (l) { var pa = String(l.anchorRef || ''), pb = String(l.ref || ''), cr = pa.indexOf(ct) === 0 ? pa : (pb.indexOf(ct) === 0 ? pb : ''), mr = cr === pa ? pb : pa;
            var m1 = /:(\d+)(?:-\d+)?$/.exec(cr), m2 = /^(.*) (\d+):(\d+)/.exec(mr); if (!cr || !m1 || !m2 || m2[1] !== mainT || +m2[2] !== +s) return; var nn = +m1[1], f = +m2[3]; if (f >= 1 && f <= D.n && (!am[nn] || f < am[nn])) am[nn] = f; });
          L.forEach(function (e) { var f = am[e.n]; if (f) lst = f; e.sf = f || lst; e.lb = heNum(e.n); e.loose = !f; }); } /*tursa*/
        else {
          var sk = mode.indexOf('sub:') === 0 ? mode.slice(4) : k, last = 1;
          L.forEach(function (e) { var at = seen[sk] && seen[sk][e.n]; if (at) last = at; e.sf = at || last; e.lb = heNum(e.n); e.loose = !at; if (at) e.pos = posAt[sk][e.n] + (sk !== k ? 0.5 : 0); });
          if (sk !== k) L.forEach(function (e) { e.lb = 'ס״ק ' + heNum(e.n); });
        }
        D.notes[k] = L; D.have[k] = 1;
      });
      return D;
    });
  }
  function mfOn(kind) { // which mefarshim are on the page (remembered); the default is the printed set
    var d = {}; if (kind === 'ch') CH.forEach(function (c) { d[c[0]] = !!c[3]; }); else Object.keys(SA).forEach(function (q) { SA[q].L.forEach(function (c) { d[c[0]] = true; }); });
    var s = ls(kind === 'ch' ? 'kh_tzp_ch' : 'kh_tzp_sa', null); if (s) Object.keys(s).forEach(function (k) { d[k] = !!s[k]; }); return d;
  }

  // ---------- pages: a perek / siman is cut into pages the way a printed page holds them ----------
  function pages(D) { // the pieces of the perek / siman (each pasuk or se'if, then each comment on it) flow onto pages of about one printed page each
    var on = mfOn(D.k), I = [], P = [], cur = null, w = 0, u;
    if (D.k === 'ch') for (u = 1; u <= D.n; u++) {
      I.push({ t: '_u', u: u, w: (D.ps[u - 1] || '').length + (D.onk[u - 1] || '').length + 60, par: D.parAt && D.parAt.indexOf(u) >= 0 && u > 1 });
      var cu = []; CH.forEach(function (c, ci) { if (on[c[0]] && D.mf[c[0]]) (D.mf[c[0]][u - 1] || []).forEach(function (h, j) { cu.push({ t: c[0], u: u, j: j, w: h.length + 20, o: c[0] === 'ra' ? j - 1000 : j * 100 + ci }); }); });
      cu.sort(function (a, b) { return a.o - b.o; }); I = I.concat(cu); // on each pasuk Rashi first, then the others side by side (the first comment of each, then the next …)
    } else for (u = 1; u <= D.n; u++) {
      I.push({ t: '_u', u: u, w: (D.sf[u - 1] || '').length + 40 });
      var cs = []; D.C.L.forEach(function (c, ci) { if (on[c[0]] && D.notes[c[0]]) D.notes[c[0]].forEach(function (e, j) { if (e.sf === u) cs.push({ t: c[0], u: u, j: j, w: e.html.length + 20, o: e.pos != null ? e.pos : 1e6 + ci * 1000 + j }); }); });
      cs.sort(function (a, b) { return a.o - b.o; }); I = I.concat(cs); // in the order their letters stand in the text, the way the page reads
    }
    I.forEach(function (it) {
      if (cur && (it.par || (w + it.w > TGT * 1.12 && w > TGT * 0.3))) { P.push(cur); cur = null; w = 0; }
      if (!cur) cur = { I: [] }; cur.I.push(it); w += it.w;
    });
    if (cur) P.push(cur);
    P.forEach(function (p) { var us = {}; p.I.forEach(function (it) { us[it.u] = 1; }); p.us = Object.keys(us).map(Number).sort(function (a, b) { return a - b; }); p.a = p.us[0]; p.z = p.us[p.us.length - 1];
      p.top = p.I.filter(function (it) { return it.t === '_u'; }).map(function (it) { return it.u; }); });
    return P;
  }
  function of(pg, k) { return pg.I.filter(function (it) { return it.t === k; }); }

  // ---------- the printed page ----------
  function hdHtml(D, pg) {
    if (D.k === 'ch') {
      var al = ''; for (var v = pg.a; v <= pg.z; v++) if (D.al[v]) { al = D.al[v]; break; }
      return '<div class="tzp-hd"><span class="a"><span>' + (D.par[pg.a] ? 'פרשת ' + esc(D.par[pg.a]) : '') + '</span>' + (al ? '<span class="sm">' + esc(al) + '</span>' : '') + '</span>' +
        '<span class="m">' + esc(D.bHe) + '</span><span class="b"><span>פרק ' + heNum(D.p) + '</span><span class="sm">' + (pg.a === pg.z ? 'פסוק ' + heNum(pg.a) : 'פסוקים ' + heNum(pg.a) + '–' + heNum(pg.z)) + '</span></span></div>';
    }
    return '<div class="tzp-hd"><span class="a"><span>' + esc(D.C.he) + '</span>' + (D.title ? '<span class="sm">' + esc(D.title) + '</span>' : '') + '</span>' +
      '<span class="m">סימן ' + heNum(D.s) + '</span><span class="b"><span>' + (D.C.bk || 'שולחן ערוך') + '</span><span class="sm">' + (D.C.noSl ? '' : pg.a === pg.z ? 'סעיף ' + heNum(pg.a) : 'סעיפים ' + heNum(pg.a) + '–' + heNum(pg.z)) + '</span></span></div>';
  }
  function sec(h, body, cls) { return body ? '<div class="sec' + (cls ? ' ' + cls : '') + '"><div class="h">' + h + '</div><div class="tx">' + body + '</div></div>' : ''; }
  function chMf(D, k, pg) { // a mefaresh's comments on this page, running on like the printed page
    var L = D.mf[k]; if (!L) return ''; var o = '', lastU = 0;
    of(pg, k).forEach(function (it) { o += (it.u !== lastU ? '<b class="pn">' + heNum(it.u) + '</b>' : '') + '<span class="cv">' + L[it.u - 1][it.j] + '</span> '; lastU = it.u; });
    return o;
  }
  function contLine(pg, w) { return '<div class="tzp-ct">' + w + ' · המשך אויף ' + (pg.a === pg.z ? heNum(pg.a) : heNum(pg.a) + '–' + heNum(pg.z)) + '</div>'; }
  function pageCh(D, pg) {
    var on = mfOn('ch'), ps = '', ok = '';
    pg.top.forEach(function (v) {
      ps += (D.al[v] ? '<span class="al">' + esc(D.al[v]) + '</span>' : '') + '<span class="pv"><b class="pn">' + heNum(v) + '</b>' + D.ps[v - 1] + '</span> ';
      if (D.onk[v - 1]) ok += '<span class="pv"><b class="pn">' + heNum(v) + '</b>' + D.onk[v - 1] + '</span> ';
    });
    var h = hdHtml(D, pg) + (ps ? '<div class="tzp-top"><div class="tzp-ps">' + ps + '</div>' + (ok ? '<div class="tzp-on"><div class="h">תרגום אונקלוס</div><div class="tx">' + ok + '</div></div>' : '') + '</div>' : contLine(pg, 'די מפרשים'));
    if (on.ra && D.mf.ra && of(pg, 'ra').length) h += '<div class="tzp-ra">' + sec('רש״י', chMf(D, 'ra', pg)) + '</div>';
    var rest = CH.filter(function (c) { return c[0] !== 'ra' && on[c[0]] && D.mf[c[0]] && of(pg, c[0]).length; }).map(function (c) { return sec(c[1], chMf(D, c[0], pg)); }).join('');
    if (rest) h += '<div class="tzp-mf">' + rest + '</div>';
    return h;
  }
  function saNotes(D, k, pg) {
    var L = D.notes[k]; if (!L) return ''; var o = '';
    of(pg, k).forEach(function (it) { var e = L[it.j]; o += '<span class="nt"><b class="nl">(' + esc(e.lb) + ')</b> ' + e.html + '</span> '; });
    return o;
  }
  function pageSa(D, pg) {
    if (pg.html) return pg.html; /*v275sa*/
    var on = mfOn('sa'), C = D.C, tx = '', mg = '';
    pg.top.forEach(function (i) { tx += '<p class="sf"><b class="sl">' + heNum(i) + '</b> ' + D.sf[i - 1] + '</p>'; });
    if (on[C.mg] && D.notes[C.mg]) of(pg, C.mg).forEach(function (it) { var e = D.notes[C.mg][it.j]; mg += '<span class="ln"><b>' + esc(e.lb) + '</b> ' + e.html + '</span>'; });
    var h = hdHtml(D, pg) + (tx ? '<div class="tzp-sat"><div class="tzp-mx">' + tx + '</div>' + (mg ? '<div class="tzp-mg"><div class="h">באר הגולה</div>' + mg + '</div>' : '') + '</div>' : contLine(pg, 'די נושאי כלים') + (mg ? sec('באר הגולה', mg) : ''));
    var two = C.two.filter(function (k) { return on[k] && of(pg, k).length; });
    if (two.length) h += '<div class="tzp-two' + (two.length === 1 ? ' one' : '') + '">' + two.map(function (k) { var c = C.L.filter(function (x) { return x[0] === k; })[0]; return '<div class="col">' + sec(c[1], saNotes(D, k, pg)) + '</div>'; }).join('') + '</div>';
    var rest = C.L.filter(function (c) { return two.indexOf(c[0]) < 0 && c[0] !== C.mg && on[c[0]] && of(pg, c[0]).length; }).map(function (c) { return sec(c[1], saNotes(D, c[0], pg)); }).join('');
    if (rest) h += '<div class="tzp-mf">' + rest + '</div>';
    return h;
  }


  // ---------- v275sa: the שולחן ערוך page set like a printed page (the user Nov 9 9:55 AM, a photo of a printed טור page: "the שלחן ערוך should be that layout") ----------
  // the מחבר + רמ״א in a block in the middle on top, the two main nosei keilim in tall columns on its two sides that wrap around under it, באר הגולה in the narrow outer margin,
  // then the others below across the page in two columns. Every piece runs on from page to page like a printed sefer; a note never comes before its letter in the text.
  var SAP = { OC: ['taz', 'ma'], YD: ['shach', 'taz'], EH: ['chm', 'bs'], CM: ['sma', 'shach'] }; // [right column, left column]
  SAP = { OC: ['ma', 'taz'], YD: ['shach', 'taz'], EH: ['bs', 'chm'], CM: ['shach', 'sma'] }; var SANAR = { OC: ['az', 'ea'] }; /*v277tz*/ // [outer, inner] as the printed שולחן ערוך sets them (the outer one next to the narrow באר הגולה column, the sides change from page to page); OC: עטרת זקנים, אשל אברהם under באר הגולה in the narrow column
  var SABD = { OC: ['mb', 'bhl', 'bh', 'st', 'mhs', 'ea', 'az', 'gra'], CM: ['kh', 'nh', 'nb', 'taz', 'ur', 'tu', 'pt', 'bh', 'gra'] };
  var SAPR = {}; // a pair of pieces side by side at the foot of the page (טור: פרישה | דרישה)

  // v275tur (the user Nov 9 9:58 AM "Yes add it"): the טור with its own nosei keilim, set like his photo of a printed טור page
  [['T_OC', 'Orach Chayim', 'אורח חיים'], ['T_YD', 'Yoreh Deah', 'יורה דעה'], ['T_EH', 'Even HaEzer', 'אבן העזר'], ['T_CM', 'Choshen Mishpat', 'חושן משפט']].forEach(function (q) {
    var e = q[1];
    SA[q[0]] = { en: e, he: q[2], main: 'Tur, ' + e + ' {s}', bk: 'טור', noSl: 1, two: ['by', 'bach'], mg: '', L: [
      ['by', 'בית יוסף', 'Beit Yosef', 'Beit Yosef, ' + e + ' {s}', 'mk'], ['bach', 'ב״ח', 'Bach', 'Bach, ' + e + ' {s}', 'mk'],
      ['dm', 'דרכי משה', 'Darkhei Moshe', 'Darkhei Moshe, ' + e + ' {s}', 'mk'], ['pr', 'פרישה', 'Prisha', 'Prisha, ' + e + ' {s}', 'mk'], ['dr', 'דרישה', 'Drisha', 'Drisha, ' + e + ' {s}', 'mk']] };
    SAP[q[0]] = ['by', 'bach']; SABD[q[0]] = ['dm']; SAPR[q[0]] = ['pr', 'dr'];
  });
  /*tursa*/ (function () { // tursa (the user Nov 10 11:39 AM: "איין ספר פאר טור און איין ספר פאר מחבר, ביידע האבן מפרשים"): more of the printed nosei keilim that Sefaria has free (all Public Domain, the Lemberg editions);
    // they have no letters in the text, so 'ln' puts each comment at the se'if Sefaria's own links point it to. Nothing of the טור goes on the שולחן ערוך page and nothing of the שולחן ערוך on the טור page.
    var oc = 'on Shulchan Arukh, Orach Chayim {s}', yd = "on Shulchan Arukh, Yoreh De'ah {s}", eh = 'on Shulchan Arukh, Even HaEzer {s}', cm = 'on Shulchan Arukh, Choshen Mishpat {s}';
    var ADD = { OC: [['ye', 'יד אפרים', '', 'Yad Ephraim ' + oc, 'ln'], ['rae', 'רבי עקיבא איגר', '', 'Rabbi Akiva Eiger ' + oc, 'ln'], ['dmr', 'דגול מרבבה', '', 'Dagul MeRevava ' + oc, 'ln'], ['cs', 'חתם סופר', '', 'Chatam Sofer ' + oc, 'ln'],
        ['lsr', 'לבושי שרד', '', 'Levushei Serad ' + oc, 'ln'], ['chs', 'חכמת שלמה', '', 'Chokhmat Shlomo ' + oc, 'ln'], ['nch', 'נתיב חיים', '', 'Netiv Chayim ' + oc, 'ln']],
      YD: [['nk', 'נקודות הכסף', '', 'Nekudot HaKesef ' + yd, 'ln'], ['rae', 'רבי עקיבא איגר', '', 'Rabbi Akiva Eiger ' + yd, 'ln'], ['ya', 'יד אברהם', '', 'Yad Avraham on Shulchan Arukh, Yoreh Deah {s}', 'ln'], ['ye', 'יד אפרים', '', 'Yad Ephraim ' + yd, 'ln']],
      EH: [['bm', 'בית מאיר', '', 'Beit Meir ' + eh, 'ln'], ['rae', 'רבי עקיבא איגר', '', 'Rabbi Akiva Eiger ' + eh, 'ln'], ['chs', 'חכמת שלמה', '', 'Chokhmat Shlomo ' + eh, 'ln'], ['emk', 'עזר מקודש', '', 'Ezer MiKodesh ' + eh, 'ln']],
      CM: [['rae', 'רבי עקיבא איגר', '', 'Rabbi Akiva Eiger ' + cm, 'ln']],
      T_CM: [['taz', 'ט״ז', '', 'Turei Zahav ' + cm, 'ln']] }; // Sefaria links the ט״ז on חושן משפט to the טור (where the print has it)
    Object.keys(ADD).forEach(function (q) { var C = SA[q]; ADD[q].forEach(function (c) { var at = C.L.length; C.L.forEach(function (x, i) { if (x[0] === 'bhg' && at === C.L.length) at = i; }); C.L.splice(at, 0, c); });
      if (SABD[q]) SABD[q] = SABD[q].concat(ADD[q].map(function (c) { return c[0]; })); });
    SA.CM.L.forEach(function (c) { if (c[0] === 'taz') c[4] = 'ln'; }); // no letters for the ט״ז in Sefaria's text of חושן משפט: place it by the links too
    var XT = { OC: 'Tur, Orach Chayim', YD: 'Tur, Yoreh Deah', EH: 'Tur, Even HaEzer', CM: 'Tur, Choshen Mishpat', T_OC: 'Shulchan Arukh, Orach Chayim', T_YD: "Shulchan Arukh, Yoreh De'ah", T_EH: 'Shulchan Arukh, Even HaEzer', T_CM: 'Shulchan Arukh, Choshen Mishpat' };
    Object.keys(XT).forEach(function (q) { SA[q].xr = XT[q]; }); // the same siman in the other sefer (a small link on the page)
  })(); /*tursa*/
  var PH = 880, BGW = 52, BGG = 9, CG = 16, MG = 10; /*v276sp*/
  PH = 1040; BGW = 80; BGG = 11; var MWS = 0.45, MWT = 0.47, TOPL = 62, CMXS = 0.46, CMXT = 0.5; /*v277tz*/ // measured on the printed pages (dev_tzsa4/RULES.md): page 1:1.73, narrow column 13%, main text window 45% (טור 47%) of the area beside it, 4 commentary lines above it
  function toks(html) { // the words of a piece, each carrying the tags it stands in, so a piece can be cut at any word
    var t = document.createElement('template'); t.innerHTML = html; var out = [], stack = [], glue = false, pend = '';
    function op(el) { var s = '<' + el.tagName.toLowerCase(); [].forEach.call(el.attributes, function (a) { s += ' ' + a.name + '="' + esc(a.value) + '"'; }); return s + '>'; }
    function wrap(w) { var o = '', c = ''; stack.forEach(function (x) { o += x[0]; c = x[1] + c; }); return o + w + c; }
    function walk(n) {
      n.childNodes.forEach(function (ch) {
        if (ch.nodeType === 3) { ch.nodeValue.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { glue = false; return; } if (glue && out.length) out[out.length - 1] += wrap(esc(w)); else { out.push(wrap(esc(w)) + pend); pend = ''; } glue = true; }); return; }
        if (ch.nodeType !== 1) return; var tg = ch.tagName.toLowerCase();
        if (tg === 'br') { glue = false; return; }
        if (tg === 'sup') { var s = wrap(ch.outerHTML); if (out.length) out[out.length - 1] += s; else pend += s; return; } // a letter before the first word stands after it, as printed
        stack.push([op(ch), '</' + tg + '>']); walk(ch); stack.pop();
      });
    }
    walk(t.content); if (pend) out.push(pend); return out;
  }
  function saStreams(D) {
    var on = mfOn('sa'), C = D.C, M = [], mSf = [], mpos = {}, sfAt = [], S = {};
    D.sf.forEach(function (h, i) {
      var tk = toks(h); if (!tk.length) return; sfAt[i + 1] = M.length;
      if (!i) { var cut = tk[0].indexOf('<sup'); tk[0] = cut > 0 ? '<big class="ow">' + tk[0].slice(0, cut) + '</big>' + tk[0].slice(cut) : '<big class="ow">' + tk[0] + '</big>'; }
      if (!C.noSl) tk[0] = '<b class="sl">' + heNum(i + 1) + '</b> ' + tk[0];
      tk.forEach(function (w) { var re = /data-k="([^"]+)" data-n="(\d+)"/g, m; while ((m = re.exec(w))) { var q = (mpos[m[1]] = mpos[m[1]] || {}); if (q[m[2]] == null) q[m[2]] = M.length; } M.push(w); mSf.push(i + 1); });
    });
    C.L.forEach(function (c) {
      var k = c[0], L = D.notes[k]; if (!on[k] || !L || !L.length) return; var sk = c[4].indexOf('sub:') === 0 ? c[4].slice(4) : k, T = [];
      L.forEach(function (e) {
        var g = c[4] === 'sf' ? sfAt[e.sf] : (mpos[sk] && mpos[sk][e.n] != null ? mpos[sk][e.n] : sfAt[e.sf]); if (g == null) g = 0;
        var tk = toks(e.html); if (!tk.length) return; tk[0] = '<b class="nl">(' + esc(e.lb) + ')</b> ' + tk[0];
        tk.forEach(function (w) { T.push({ h: w, g: g, u: e.sf }); });
      });
      if (T.length) S[k] = { k: k, name: c[1], t: T };
    });
    var two = SAP[D.c] || C.two, bd = (SABD[D.c] || C.L.map(function (c) { return c[0]; })).filter(function (k) { return S[k] && two.indexOf(k) < 0 && k !== C.mg; });
    C.L.forEach(function (c) { if (S[c[0]] && two.indexOf(c[0]) < 0 && c[0] !== C.mg && bd.indexOf(c[0]) < 0) bd.push(c[0]); });
    var pr = (SAPR[D.c] || []).filter(function (k) { return S[k]; }); bd = bd.filter(function (k) { return pr.indexOf(k) < 0; });
    var bgL = (C.mg ? [C.mg] : []).concat(SANAR[D.c] || []).filter(function (k) { return S[k]; }); bd = bd.filter(function (k) { return bgL.indexOf(k) < 0; }); /*v277tz*/
    return { M: M, mSf: mSf, S: S, R: S[two[0]] ? two[0] : null, L: S[two[1]] ? two[1] : null, O: S[two[0]] ? two[0] : null, I: S[two[1]] ? two[1] : null, bg: C.mg && S[C.mg] ? C.mg : null, bgL: bgL, bd: bd, pr: pr }; /*v277tz*/
  }
  var meas = null;
  function measEl() { if (meas && meas.isConnected) return meas; meas = document.createElement('div'); meas.className = 'tzp-pg sa tzs-ms'; meas.setAttribute('aria-hidden', 'true'); meas.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;transform:none;pointer-events:none;z-index:-1'; document.body.appendChild(meas); return meas; }
  function fitK(n, test, est) { // the most words (0…n) that still fit
    if (n <= 0) return 0; var lo = 0, hi = Math.min(n, Math.max(6, Math.ceil(est || n)));
    if (test(hi)) { lo = hi; if (hi === n) return n; hi = Math.min(n, hi * 2); while (test(hi)) { lo = hi; if (hi === n) return n; hi = Math.min(n, hi * 2); } }
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (test(mid)) lo = mid; else hi = mid; }
    return lo;
  }
  function allowed(X, st, k, lim) { var s = X.S[k]; if (!s) return 0; var p = st.p[k], i = p; while (i < s.t.length && s.t[i].g < lim) i++; return i - p; }
  function jn(s, a, b) { var o = ''; for (var i = a; i < b; i++) o += (i > a ? ' ' : '') + s.t[i].h; return o; }
  function saPage(D, X, st) { // one printed page from where the pieces stand (st), filled by measuring
    /*v277tz*/ var pi = st.pi = (st.pi || 0) + 1, rh = (pi & 1) === 1; X.R = rh ? X.O : X.I; X.L = rh ? X.I : X.O; // the printed rule (dev_tzsa4/RULES.md): pages alternate like a sefer — on the right-hand page the narrow באר הגולה column and the outer commentary stand on the right, on the next page on the left
    var bgL = (X.bgL || []).filter(function (k) { return st.p[k] < X.S[k].t.length; }), hasBg = bgL.length > 0; /*v277tz*/
    var ms = measEl(), CW = DW - (hasBg ? BGW + BGG : 0), SW = (CW - CG) / 2, MW = Math.round(CW * (D.C.main ? MWT : MWS)), ML = (CW - MW) / 2, SPW = MW / 2 + MG - CG / 2; /*v277tz*/
    ms.innerHTML = '<div class="tzs ' + (rh ? 'rh' : 'lh') + '"><div class="tzs-hd0">' + hdHtml(D, { a: 1, z: 1 }) + '</div><div class="tzs-ch"><div class="tzs-bg" style="width:' + BGW + 'px"></div>' + /*v277tz*/
      '<div class="tzs-cs" style="width:' + CW + 'px"><div class="tzs-mn" style="left:' + ML + 'px;width:' + MW + 'px"><div class="tzs-mx"></div></div>' +
      '<div class="tzs-c r" style="width:' + SW + 'px"><div class="tzs-s0"></div><div class="tzs-sp" style="width:' + SPW + 'px"></div><div class="h"></div><div class="tx"></div></div>' +
      '<div class="tzs-c l" style="width:' + SW + 'px"><div class="tzs-s0"></div><div class="tzs-sp" style="width:' + SPW + 'px"></div><div class="h"></div><div class="tx"></div></div></div></div><div class="tzs-wd"><div class="tx"></div></div><div class="tzs-bd' + (D.C.main ? ' one' : '') + '"></div><div class="tzs-pr"><div class="tzs-pc"><div class="h"></div><div class="tx"></div></div><div class="tzs-pc"><div class="h"></div><div class="tx"></div></div></div></div>';
    var hd = ms.querySelector('.tzs-hd0'), mx = ms.querySelector('.tzs-mx'), mn = ms.querySelector('.tzs-mn'), bgE = ms.querySelector('.tzs-bg'), bd = ms.querySelector('.tzs-bd'), wdE = ms.querySelector('.tzs-wd'), wdT = wdE.querySelector('.tx'); /*v277tz*/
    var cR = ms.querySelector('.tzs-c.r'), cL = ms.querySelector('.tzs-c.l'), HD = hd.offsetHeight + 12, AV = PH - HD, M = X.M, best = null;
    var title = st.m === 0 && M.length ? '<div class="ti">סימן ' + heNum(D.s) + (D.title ? ' · ' + esc(D.title) : '') + '</div>' : '';
    function mHtml(a, b) { return title + M.slice(a, b).join(' '); }
    function col(el, k, lim, maxH, spH, w, spw, t0) {
      var sp = el.querySelector('.tzs-sp'), s0 = el.querySelector('.tzs-s0'), h = el.querySelector('.h'), tx = el.querySelector('.tx'); el.style.width = w + 'px'; sp.style.width = spw + 'px'; sp.style.height = spH + 'px'; sp.style.display = spH ? '' : 'none'; s0.style.height = (spH && t0 ? t0 : 0) + 'px'; /*v277tz*/
      if (!k) { h.textContent = ''; tx.innerHTML = ''; el.style.display = 'none'; return { k: 0, h: 0, gated: false }; }
      var n = allowed(X, st, k, lim), s = X.S[k]; h.textContent = s.name; if (!n) { el.style.display = 'none'; return { k: 0, h: 0, gated: st.p[k] < s.t.length }; } el.style.display = '';
      var p = st.p[k], k2 = fitK(n, function (q) { tx.innerHTML = jn(s, p, p + q); return el.offsetHeight <= maxH; }, Math.max(8, (w * maxH - spw * spH) / 700));
      if (k2 < n && k2 < 5) k2 = 0; tx.innerHTML = jn(s, p, p + k2); if (!k2) { el.style.display = 'none'; return { k: 0, h: 0, gated: false }; }
      return { k: k2, h: el.offsetHeight, all: k2 === n, gated: k2 === n && p + n < s.t.length, w: w, spw: spw, t0: spH && t0 ? t0 : 0 }; /*v277tz*/
    }
    var hmMax = Math.round(AV * (D.C.main ? 0.15 : 0.17)); /*v277tz: the print keeps the main text window small (13–20% of the page) and grows it only when the commentaries run out*/
    for (var it = 0; it < 5; it++) {
      var r = { m: 0, hm: 0 }, lim, chH;
      if (st.m < M.length) {
        mn.style.display = ''; var nM = M.length - st.m;
        r.m = fitK(nM, function (q) { mx.innerHTML = mHtml(st.m, st.m + q); return mx.offsetHeight <= hmMax; }, 40);
        if (!r.m) r.m = 1; if (r.m < nM && nM - r.m < 6) { mx.innerHTML = mHtml(st.m, M.length); if (mx.offsetHeight <= hmMax * 1.18) r.m = nM; }
        mx.innerHTML = mHtml(st.m, st.m + r.m); r.hm = mx.offsetHeight; lim = st.m + r.m >= M.length ? 1e9 : st.m + r.m;
      } else { mn.style.display = 'none'; lim = 1e9; }
      var bdLeft = X.bd.concat(X.pr).some(function (k) { return allowed(X, st, k, lim) > 0; }), spH = r.hm ? r.hm + 8 : 0, nR = X.R ? allowed(X, st, X.R, lim) : 0, nL = X.L ? allowed(X, st, X.L, lim) : 0; /*v277tz*/
      r.mode = r.hm && (!nR) !== (!nL) ? (nR ? 'R' : 'L') : ''; // only one side has words on this page: the text block goes to the empty side and the other wraps around it
      r.t0 = r.hm && !r.mode && nR > 24 && nL > 24 ? TOPL : 0; // v277tz print rule: a few lines of the commentaries run across the top before the main text's window
      var cMax = Math.max(r.hm + r.t0 + 40, bdLeft ? Math.round(AV * (D.C.main ? CMXT : CMXS)) : AV); /*v277tz*/
      r.ML = r.mode === 'R' ? 0 : r.mode === 'L' ? CW - MW : ML; mn.style.left = r.ML + 'px'; mn.style.top = r.t0 + 'px'; /*v277tz*/
      if (r.mode) { r.R = col(cR, r.mode === 'R' ? X.R : null, lim, cMax, spH, CW, MW + MG, 0); r.L = col(cL, r.mode === 'L' ? X.L : null, lim, cMax, spH, CW, MW + MG, 0); }
      else {
        r.R = col(cR, X.R, lim, cMax, spH, SW, SPW, r.t0); r.L = col(cL, X.L, lim, cMax, spH, SW, SPW, r.t0);
        if ((bdLeft || D.C.main) && r.R.k && r.L.k) { // the two columns end together, like a printed page; the longer one goes on below (טור: across the page) or on the next page
          var sh = r.R.h <= r.L.h ? 'R' : 'L', lo = Math.min(r.R.h, r.L.h), hi = Math.max(r.R.h, r.L.h), tg = Math.max(lo, r.hm + r.t0 + 60);
          if (r[sh].all && hi > tg + 40) { if (sh === 'R') r.L = col(cL, X.L, lim, tg + 6, spH, SW, SPW, r.t0); else r.R = col(cR, X.R, lim, tg + 6, spH, SW, SPW, r.t0); }
        }
      }
      chH = Math.max(r.hm + r.t0, r.R.h, r.L.h); r.bgq = {}; r.bgs = []; /*v277tz*/
      if (hasBg) { var bMax = Math.max(chH, r.hm + r.t0 + 30, 120); bgE.style.height = 'auto'; // the narrow outer column: באר הגולה, then the small pieces the print sets under it
        bgL.forEach(function (k) { var n = allowed(X, st, k, lim); if (!n) return; var s = X.S[k], p = st.p[k], pre = r.bgs.join('');
          var q = fitK(n, function (q) { bgE.innerHTML = pre + '<div class="sec"><div class="h">' + s.name + '</div><div class="tx">' + jn(s, p, p + q) + '</div></div>'; return bgE.offsetHeight <= bMax; }, n);
          if (q < n && q < 4) q = 0; if (!q) return; r.bgq[k] = q; r.bgs.push('<div class="sec"><div class="h">' + s.name + '</div><div class="tx">' + jn(s, p, p + q) + '</div></div>'); });
        bgE.innerHTML = r.bgs.join(''); chH = Math.max(chH, r.bgs.length ? bgE.offsetHeight : 0); } /*v277tz*/
      r.ch = chH; var bH = AV - chH - (chH ? 12 : 0); r.bd = {}; var secs = [], used = 0;
      r.wd = 0; r.wdk = null; r.wdh = 0; wdE.style.display = 'none'; /*v277tz*/ if (D.C.main && !r.mode && bH > 70) { // טור: the longer of the two columns goes on across the whole page under them, as the Warsaw print sets the בית יוסף
        var wk = r.R.k && !r.R.all && r.R.h >= r.L.h ? 'R' : r.L.k && !r.L.all ? 'L' : null;
        if (wk) { var wkey = X[wk], ws = X.S[wkey], wp = st.p[wkey] + r[wk].k, wn = allowed(X, st, wkey, lim) - r[wk].k, wMax = bH - (bdLeft ? Math.round(AV * 0.16) : 0);
          if (wn > 0 && wMax > 60) { wdE.style.display = ''; var wq = fitK(wn, function (q) { wdT.innerHTML = jn(ws, wp, wp + q); return wdE.offsetHeight <= wMax; }, 80); if (wq < wn && wq < 6) wq = 0;
            if (wq) { wdT.innerHTML = jn(ws, wp, wp + wq); r.wd = wq; r.wdk = wkey; r.wdh = wdE.offsetHeight; bH -= r.wdh + 10; } else wdE.style.display = 'none'; } } } /*v277tz*/
      if (bH > 70) X.bd.forEach(function (k) {
        var n = allowed(X, st, k, lim); if (!n) return; var s = X.S[k], p = st.p[k], pre = secs.join('');
        var q = fitK(n, function (q) { bd.innerHTML = pre + '<div class="sec"><div class="h">' + s.name + '</div><div class="tx">' + jn(s, p, p + q) + '</div></div>'; return bd.offsetHeight <= bH; }, 60);
        if (q < n && q < 6) q = 0; if (!q) return; r.bd[k] = q; secs.push('<div class="sec"><div class="h">' + s.name + '</div><div class="tx">' + jn(s, p, p + q) + '</div></div>');
      });
      bd.innerHTML = secs.join(''); bd.style.display = secs.length ? '' : 'none'; r.bdh = secs.length ? bd.offsetHeight : 0; r.secs = secs;
      r.pr = {}; r.prh = 0; var prE = ms.querySelector('.tzs-pr'), bH2 = bH - (r.bdh ? r.bdh + 10 : 0); prE.style.display = 'none';
      if (X.pr.length && bH2 > 70) { prE.style.display = ''; var pcs = prE.querySelectorAll('.tzs-pc');
        X.pr.forEach(function (k, j) { var el = pcs[j], s = X.S[k], p = st.p[k], n = allowed(X, st, k, lim), tx = el.querySelector('.tx'); el.querySelector('.h').textContent = s.name;
          var q = fitK(n, function (q) { tx.innerHTML = jn(s, p, p + q); return el.offsetHeight <= bH2 - 8; }, 80); if (q < n && q < 6) q = 0; tx.innerHTML = q ? jn(s, p, p + q) : ''; if (q) r.pr[k] = q; });
        r.prh = Object.keys(r.pr).length ? prE.offsetHeight : 0; }
      r.fill = (chH + (r.wdh ? r.wdh + 10 : 0) + (r.bdh ? r.bdh + 12 : 0) + (r.prh ? r.prh + 10 : 0)) / AV; /*v277tz*/
      var gated = r.R.gated || r.L.gated || X.bd.concat(X.pr).some(function (k) { var q = r.bd[k] || r.pr[k] || 0; return X.S[k] && st.p[k] + q < X.S[k].t.length && allowed(X, st, k, lim) === q; });
      r.html = null; best = r;
      if (r.fill >= 0.9 || st.m + r.m >= M.length || !gated || hmMax >= AV - 60) break;
      hmMax = Math.min(AV - 60, hmMax + Math.round(AV * (it < 2 ? 0.1 : 0.18)));
    }
    var r = best, any = r.m || r.R.k || r.L.k || Object.keys(r.bgq).length || r.wd || Object.keys(r.bd).length || Object.keys(r.pr).length; /*v277tz*/
    if (!any) { var k0 = [X.R, X.L].concat(X.bd, X.pr, bgL).filter(function (k) { return k && st.p[k] < X.S[k].t.length; })[0]; if (k0) { var s0 = X.S[k0]; r.bd[k0] = Math.min(s0.t.length - st.p[k0], 400); r.secs = ['<div class="sec"><div class="h">' + s0.name + '</div><div class="tx">' + jn(s0, st.p[k0], st.p[k0] + r.bd[k0]) + '</div></div>']; } }
    // the page's html (the same boxes as measured), then move on
    var us = {}, top = {}, i; for (i = st.m; i < st.m + r.m; i++) { us[X.mSf[i]] = 1; top[X.mSf[i]] = 1; }
    function take(k, q) { if (!k || !q) return ''; var s = X.S[k], p = st.p[k], h = jn(s, p, p + q); for (var j = p; j < p + q; j++) us[s.t[j].u] = 1; st.p[k] = p + q; return h; }
    var mH = r.m ? mHtml(st.m, st.m + r.m) : '', spH2 = r.hm ? r.hm + 8 : 0;
    function colH(cls, k, res) { if (!k || !res.k) return ''; var nm = X.S[k].name, tx = take(k, res.k); return '<div class="tzs-c ' + cls + '" style="width:' + res.w + 'px"><div class="tzs-s0" style="height:' + (spH2 ? res.t0 || 0 : 0) + 'px"></div><div class="tzs-sp" style="width:' + res.spw + 'px;height:' + spH2 + 'px' + (spH2 ? '' : ';display:none') + '"></div><div class="h">' + nm + '</div><div class="tx">' + tx + '</div></div>'; } /*v277tz*/
    var ch = '';
    if (r.ch) ch = '<div class="tzs-ch" style="height:' + r.ch + 'px">' + (hasBg ? '<div class="tzs-bg" style="width:' + BGW + 'px">' + bgL.map(function (k) { return r.bgq[k] ? '<div class="sec"><div class="h">' + X.S[k].name + '</div><div class="tx">' + take(k, r.bgq[k]) + '</div></div>' : ''; }).join('') + '</div>' : '') +
      '<div class="tzs-cs" style="width:' + CW + 'px">' + (r.m ? '<div class="tzs-mn" style="left:' + r.ML + 'px;top:' + r.t0 + 'px;width:' + MW + 'px"><div class="tzs-mx">' + mH + '</div></div>' : '') + colH('r', X.R, r.R) + colH('l', X.L, r.L) + '</div></div>'; /*v277tz*/
    var wdh = r.wd ? '<div class="tzs-wd"><div class="tx">' + take(r.wdk, r.wd) + '</div></div>' : ''; /*v277tz*/
    var bdh = ''; X.bd.concat(Object.keys(r.bd).filter(function (k) { return X.bd.indexOf(k) < 0; })).forEach(function (k) { if (r.bd[k]) bdh += '<div class="sec"><div class="h">' + X.S[k].name + '</div><div class="tx">' + take(k, r.bd[k]) + '</div></div>'; });
    var prh = ''; if (Object.keys(r.pr).length) prh = '<div class="tzs-pr">' + X.pr.map(function (k) { return '<div class="tzs-pc">' + (r.pr[k] ? '<div class="h">' + X.S[k].name + '</div><div class="tx">' + take(k, r.pr[k]) + '</div>' : '') + '</div>'; }).join('') + '</div>';
    st.m += r.m;
    var U = Object.keys(us).map(Number).sort(function (a, b) { return a - b; }); if (!U.length) U = [st.lastU || 1]; st.lastU = U[U.length - 1];
    var pg = { us: U, a: U[0], z: U[U.length - 1], top: Object.keys(top).map(Number).sort(function (a, b) { return a - b; }), I: [] };
    var done = st.m >= M.length && Object.keys(X.S).every(function (k) { return st.p[k] >= X.S[k].t.length; });
    pg.html = '<div class="tzs ' + (rh ? 'rh' : 'lh') + '" style="height:' + (done ? 'auto' : PH + 'px') + '">' + hdHtml(D, pg) + ch + wdh + (bdh ? '<div class="tzs-bd' + (D.C.main ? ' one' : '') + '">' + bdh + '</div>' : '') + prh + '</div>'; /*v277tz*/
    pg.last = done; ms.innerHTML = '';
    return pg;
  }
  function saBook(D) { // the pages, made one at a time as they are needed (a long siman with all its nosei keilim is many pages)
    var X = saStreams(D), st = { m: 0, p: {} }; Object.keys(X.S).forEach(function (k) { st.p[k] = 0; });
    var P = [], done = !X.M.length && !Object.keys(X.S).length;
    return { P: P, get done() { return done; }, more: function () { if (done) return null; var pg = saPage(D, X, st); P.push(pg); if (pg.last || P.length > 400) done = true; return pg; },
      upTo: function (i) { while (P.length <= i && !done) this.more(); return P[Math.min(i, P.length - 1)]; },
      untilSf: function (v) { while (!done) { var pg = this.more(); if (pg && pg.top.indexOf(v) >= 0) return P.length - 1; } return P.length - 1; },
      all: function () { while (!done) this.more(); return P; } };
  }

  // ---------- the clear stacked view: one pasuk / se'if at a time, the mefarshim open in place ----------
  function ykCh(D, k, v) { return 'mf.' + k + 'p' + v + '.' + D.b + '.' + D.p + 'a'; }
  function ykSa(D, k, i) { return 'mf.' + k + 's' + i + '.' + SAK[D.c] + '.' + D.s + 'a'; }
  function pn(key, h, body, sq) { return '<div class="tzp-pn" data-yk="' + esc(key) + '"><div class="pt">' + h + '</div><div class="tzp-tx' + (sq ? ' sq' : '') + '">' + body + '</div><button class="tzp-yb">אידיש טייטש</button></div>'; }
  function clearCh(D) {
    var on = mfOn('ch'), h = hdHtml(D, { a: 1, z: D.n });
    for (var v = 1; v <= D.n; v++) {
      h += '<div class="tzc-u" data-v="' + v + '">' + (D.al[v] ? '<div class="tzc-al">' + esc(D.al[v]) + '</div>' : '') +
        '<div class="tzc-ps"><b class="pn">' + heNum(v) + '</b>' + D.ps[v - 1] + ' <button class="tzp-yy" data-yk="' + esc(ykCh(D, 'ps', v)) + '" data-p="ps">טייטש</button></div>' +
        (D.onk[v - 1] ? '<div class="tzc-on"><span class="lb">אונקלוס</span> ' + D.onk[v - 1] + '</div>' : '');
      if (on.ra && D.mf.ra && (D.mf.ra[v - 1] || []).length) h += pn(ykCh(D, 'ra', v), 'רש״י', D.mf.ra[v - 1].map(function (x) { return '<p>' + x + '</p>'; }).join(''));
      var cs = CH.filter(function (c) { return c[0] !== 'ra' && D.mf[c[0]] && (D.mf[c[0]][v - 1] || []).length; });
      if (cs.length) h += '<div class="tzc-cs">' + cs.map(function (c) { return '<button class="tzp-c" data-o="' + c[0] + ':' + v + '">' + c[1] + '</button>'; }).join('') + '</div><div class="tzc-op"></div>';
      h += '</div>';
    }
    return h;
  }
  function clearSa(D) {
    var h = hdHtml(D, { a: 1, z: D.n });
    for (var i = 1; i <= D.n; i++) {
      h += '<div class="tzc-u" data-sf="' + i + '"><div class="tzc-sf"><b class="sl">' + heNum(i) + '</b> ' + D.sf[i - 1] + '</div>' + '<button class="tzp-yy" data-yk="' + esc(ykSa(D, 'sa', i)) + '" data-p="sa">אידיש טייטש</button>';
      var cs = D.C.L.filter(function (c) { return (D.notes[c[0]] || []).some(function (e) { return e.sf === i; }); });
      if (cs.length) h += '<div class="tzc-cs">' + cs.map(function (c) { return '<button class="tzp-c" data-o="' + c[0] + ':' + i + '">' + c[1] + '</button>'; }).join('') + '</div><div class="tzc-op"></div>';
      h += '</div>';
    }
    return h;
  }
  function panelFor(D, k, u) { // the opened mefaresh on one pasuk / se'if, with its own טייטש
    if (D.k === 'ch') { var c = CH.filter(function (x) { return x[0] === k; })[0], L = (D.mf[k] || [])[u - 1] || []; return L.length ? pn(ykCh(D, k, u), c[1] + ' · פסוק ' + heNum(u), L.map(function (x) { return '<p>' + x + '</p>'; }).join(''), k === 'tyo') : ''; }
    var s = D.C.L.filter(function (x) { return x[0] === k; })[0], N = (D.notes[k] || []).filter(function (e) { return e.sf === u; });
    return N.length ? pn(ykSa(D, k, u), s[1] + ' · סעיף ' + heNum(u), N.map(function (e) { return '<p data-n="' + e.n + '"><b class="nl">(' + esc(e.lb) + ')</b> ' + e.html + '</p>'; }).join(''), k === 'bhg') : '';
  }

  // ---------- אידיש טייטש (the same server and the same program as the Gemara mefarshim; nothing here touches the loops) ----------
  function ytRun(btn, pnEl, getPs, onSize) {
    var key = (pnEl && pnEl.getAttribute('data-yk')) || btn.getAttribute('data-yk'); if (!key) return;
    if (window.YtAll && window.YtAll.tz(btn, pnEl, getPs, onSize)) return; /*v281yt*/ // English mode: the same button gives English (Sefaria's where it has one)
    var host = pnEl || btn.parentNode;
    if (host._yt) { host._yt = 0; btn.classList.remove('on'); host.querySelectorAll('.yt-u,.yt-st').forEach(function (x) { x.remove(); }); if (onSize) onSize(); return; }
    var my = host._yt = Date.now(); btn.classList.add('on');
    var ps = getPs(), src = ps.map(function (p) { return plain(p.innerHTML.replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<button[^>]*>.*?<\/button>/g, '')); }).filter(Boolean), t0 = Date.now(), asked = 0;
    var stEl = document.createElement('div'); stEl.className = 'yt-st'; (pnEl ? btn.parentNode.insertBefore(stEl, btn.nextSibling) : host.parentNode.insertBefore(stEl, host.nextSibling));
    function alive() { return host._yt === my && host.isConnected; }
    function say(h) { stEl.innerHTML = h; if (onSize) onSize(); }
    function draw(j) {
      var by = {}; (j.segs || []).forEach(function (s) { if (s) (by[s.it] = by[s.it] || []).push(s); });
      ps.forEach(function (p, i) { var L = by[i]; if (!L) return; var d = document.createElement('div'); d.className = 'yt-u';
        d.innerHTML = L.map(function (y) { return (y.tt && y.tt.length ? '<div class="yt-yi">' + y.tt.map(function (q) { return '<span class="w"><b>' + esc(q[0]) + '</b> ' + esc(q[1]) + '</span>'; }).join(y && y.w > 1 ? ' ' : ' · ') /*v2tt*/ + '</div>' : '') + (y.p ? '<div class="yt-pt">' + esc(y.p) + '</div>' : ''); }).join('');
        (p.parentNode === host || pnEl ? p.parentNode.insertBefore(d, p.nextSibling) : host.parentNode.insertBefore(d, stEl)); });
      say('<span class="yt-nt">🤖 געטייטשט מיט קאמפיוטער — נישט קיין הסכמה.</span>');
    }
    function got(j) {
      if (!alive()) return;
      if (j && j.st === 'done' && j.segs) { draw(j); return; }
      if (j && j.st === 'err') { say('דער טייטש ווערט נאך געטייטשט — עס קומט באלד. פרובירט ווידער אין אַ מינוט.'); return; }
      if (j && j.st === 'need') { ask(); return; }
      say(j && j.st === 'sleep' ? '⏳ מ׳גרייט צו דעם טייטש… עס קען נעמען א שטיקל צייט; עס קומט אליין אריין.' : '⏳ מ׳גרייט צו דעם טייטש… עס קומט באלד אליין אריין.');
      setTimeout(poll, j && j.st === 'sleep' ? 30000 : (Date.now() - t0 < 300000 ? 4000 : 20000));
    }
    function fail() { if (!alive()) return; if (window.__ytGone) { say(''); return; } window.__ytGone = 1; say('<div class="tzy-w">דער טייטש ווערט נאך געטייטשט — עס קומט באלד. פרובירט ווידער אין אַ מינוט.</div>'); var nt = box.querySelector('.yt-note'); if (nt) nt.textContent = 'דער טייטש ווערט נאך געטייטשט — דער טעקסט איז דא צו לייענען.'; }
    function ask() { asked++; if (asked > 4) { fail(); return; } fetch('https://shtetele-ask.sechel-ai.workers.dev/yt', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: key, src: src }) }).then(function (r) { return r.json(); }).then(got, fail); }
    function poll() { if (!alive()) return; fetch('/yt/' + encodeURIComponent(key) + '.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(got, fail); }
    if (!src.length) { say('נישטא קיין טעקסט.'); return; } say('⏳ …'); poll();
  }

  // ---------- styles (the Gemara page's look, copied — not shared — so the Gemara page's own work stays separate) ----------
  var CSS = "@font-face{font-family:'YT';src:url(/fonts/frank-400.woff2) format('woff2');font-weight:400;font-display:swap}@font-face{font-family:'YT';src:url(/fonts/frank-700.woff2) format('woff2');font-weight:700;font-display:swap}" +
    "@font-face{font-family:'TZP-g';src:url(/fonts/tz-frank-m.woff2) format('woff2');font-weight:100 649;font-display:swap;size-adjust:104%}" +
    "@font-face{font-family:'TZP-g';src:url(/fonts/tz-frank-b.woff2) format('woff2');font-weight:650 900;font-display:swap;size-adjust:104%}" +
    "@font-face{font-family:'TZP-r';src:url(/fonts/rashi-400.woff2) format('woff2');font-weight:300 900;font-display:swap}" +
    ".tzp{direction:rtl;max-width:100%;overflow:hidden}" +
    ".tzp-bar{display:flex;gap:4px;align-items:center;margin:6px 0;flex-wrap:wrap}" +
    ".tzp-b{min-width:40px;height:36px;border-radius:10px;border:1px solid #c9b88f;background:#fffaf0;color:#3a2a10;font-size:20px;font-weight:700;cursor:pointer}" +
    ".tzp-b.w{font-size:14px;padding:0 8px}.tzp-b:disabled{opacity:.4}" +
    ".tzp-z{min-width:44px;text-align:center;font-size:14px;color:#3a2a10}.tzp-sp{flex:1}" +
    ".tzp-st{position:relative;overflow:hidden;background:#fffefa;border:1px solid #b9a77a;border-radius:6px;touch-action:none;user-select:none;-webkit-user-select:none;min-height:120px}" +
    ".tzp-st.clr{touch-action:auto;user-select:text;-webkit-user-select:text;background:#fffdf8;border-color:#d8c9a3}" +
    ".tzp-pg{position:absolute;top:0;left:0;width:" + DW + "px;transform-origin:0 0;color:#000;padding:12px 12px 16px;box-sizing:content-box;font-family:'TZP-g',serif}" +
    ".tzp-st.clr .tzp-pg{position:static;width:auto;transform:none!important;padding:10px 10px 14px}" +
    ".tzp-msg{padding:40px 14px;text-align:center;color:#6b5a3a;font-size:16px;line-height:1.5}" +
    ".tzp-hd{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #000;padding:0 0 5px;margin-bottom:12px}" +
    ".tzp-hd>span{flex:1;display:flex;flex-direction:column;line-height:1.25}.tzp-hd .a{text-align:right}.tzp-hd .b{text-align:left}" +
    ".tzp-hd .a>span:first-child,.tzp-hd .b>span:first-child{font-size:16px;font-weight:800}.tzp-hd .sm{font-size:12.5px;font-weight:600;color:#222}" +
    ".tzp-hd .m{flex:0 0 auto;font-size:30px;font-weight:900;padding:0 12px;letter-spacing:.5px}" +
    ".tzp-pg .h{font-weight:800;font-size:13.5px;text-align:center;margin:0 0 4px;padding-bottom:2px;border-bottom:.6px solid #000;break-after:avoid;letter-spacing:.3px}" +
    ".tzp-pg .pn{font-weight:800;font-size:.62em;vertical-align:.45em;margin:0 1px 0 3px;color:#333;font-family:'TZP-g',serif}" +
    ".tzp-top{display:flex;gap:16px;align-items:flex-start}" +
    ".tzp-ps{flex:1 1 63%;font-size:21px;line-height:1.85;font-weight:560;text-align:justify}" +
    ".tzp-ps big{font-size:1.9em;font-weight:900;line-height:1;margin-left:2px}" +
    ".tzp-ps .pp,.tzc-ps .pp{font-size:.7em;font-weight:800;color:#555;margin:0 4px}" +
    ".tzp-ps .al{display:inline-block;font-size:11px;font-weight:800;border-bottom:.6px solid #000;margin:0 4px;vertical-align:.5em;line-height:1.1}" +
    ".tzp-on{flex:0 0 35%;font-size:14.5px;line-height:1.7;font-weight:500;text-align:justify;position:relative;padding-right:8px;border-right:.6px solid #000}" +
    ".tzp-ra{margin-top:12px;border-top:1px solid #000;padding-top:8px}" +
    ".tzp-ra .tx,.tzp-mf .tx,.tzp-two .tx{font-family:'TZP-r',serif;font-weight:440;font-size:13.4px;line-height:1.62;text-align:justify;color:#0b0b0b}" +
    ".tzp-ra .tx{columns:2;column-gap:18px;column-rule:.6px solid #000;font-size:14px}" +
    ".tzp-pg .tx b{font-family:'TZP-g',serif;font-weight:800;color:#000}" +
    ".tzp-mf{margin-top:12px;border-top:1px solid #000;padding-top:8px;columns:2;column-gap:18px;column-rule:.6px solid #000}" +
    ".tzp-mf .sec{margin-bottom:10px}.tzp-mf .sec .h{break-after:avoid}" +
    ".tzp-pg .cv,.tzp-pg .nt{display:inline}.tzp-ct{font-size:13px;font-weight:700;color:#333;text-align:center;margin:0 0 6px}" +
    ".tzp-sat{display:flex;gap:14px;align-items:flex-start}" +
    ".tzp-mx{flex:1;font-size:18px;line-height:1.78;font-weight:560;text-align:justify}" +
    ".tzp-mx .sf{margin:0 0 6px}.tzp-pg .sl,.tzc-sf .sl{font-weight:900;font-size:1.05em;margin-left:3px}" +
    ".tzp-pg .rm,.tzc-sf .rm{font-family:'TZP-r',serif;font-weight:460;font-size:.88em}.tzp-pg .rm b,.tzc-sf .rm b{font-family:'TZP-g',serif}.hg{font-family:'TZP-g',serif;font-weight:900!important;margin-left:2px}" +
    ".tzp-pg sup.mk,.tzc-sf sup.mk{font-family:'TZP-g',serif;font-size:.5em;font-weight:800;vertical-align:.9em;line-height:0;margin:0 1px;color:#222}" +
    "sup.m-taz::before{content:'('}sup.m-taz::after{content:')'}sup.m-mb::before,sup.m-sma::before,sup.m-chm::before{content:'('}sup.m-mb::after,sup.m-sma::after,sup.m-chm::after{content:')'}sup.m-bh::before,sup.m-pt::before{content:'['}sup.m-bh::after,sup.m-pt::after{content:']'}sup.m-st::before{content:'*'}" +
    ".tzp-mg{flex:0 0 76px;font-size:10.8px;line-height:1.45;border-right:.6px solid #000;padding-right:6px}.tzp-mg .ln{display:block;border-bottom:.6px dotted #aaa;padding-bottom:2px;margin-bottom:2px}.tzp-mg .h{font-size:10.5px}" +
    ".tzp-two{display:flex;gap:18px;margin-top:12px;border-top:1px solid #000;padding-top:8px}.tzp-two .col{flex:1;min-width:0}.tzp-two .col+.col{border-right:.6px solid #000;padding-right:9px}" +
    ".tzp-two .tx,.tzp-mf .tx{font-size:13px}" +
    ".tzp-pg .nl{font-family:'TZP-g',serif;font-weight:800;font-size:.86em}" +
    ".tzs{position:relative;width:" + DW + "px;overflow:hidden}.tzs .tzp-hd{margin-bottom:9px}" +
    ".tzs-ch{position:relative;margin-bottom:12px}.tzs-cs{position:absolute;top:0;right:0;height:100%}.tzs-mn{position:absolute;top:0}" +
    ".tzs-mx{font-family:'TZP-g',serif;font-size:16.5px;line-height:1.98;font-weight:540;letter-spacing:.3px;word-spacing:.1em;text-align:justify;text-align-last:right}/*v276sp*/" +
    ".tzs-mx .ti{text-align:center;font-weight:800;font-size:14px;line-height:1.35;margin:0 0 4px}" +
    ".tzs-mx big.ow{font-size:2.15em;font-weight:900;line-height:.9;margin-left:3px}.tzs-mx .sl{font-weight:900;margin-left:3px}" +
    ".tzs-c{position:absolute;top:0;display:flow-root;font-family:'TZP-r',serif;font-weight:420;font-size:12.8px;line-height:1.9;letter-spacing:.2px;word-spacing:.05em;text-align:justify;color:#0b0b0b}/*v276sp*/" +
    ".tzs-c.r{right:0}.tzs-c.l{left:0}.tzs-c.r .tzs-sp{float:left}.tzs-c.l .tzs-sp{float:right}.tzs-c .h,.tzs-bd .h,.tzs-bg .h{font-size:12.5px;margin-bottom:3px}" +
    ".tzs-bg{position:absolute;left:0;top:0;height:100%;font-family:'TZP-r',serif;font-weight:420;font-size:10.4px;line-height:1.75;letter-spacing:.15px;word-spacing:.04em;text-align:justify;border-right:.6px solid #000;padding-right:5px;/*v276sp*/box-sizing:border-box}.tzs-bg .h{font-size:9.6px;letter-spacing:0}" +
    ".tzs-bd{border-top:1px solid #000;padding-top:8px;columns:2;column-gap:22px;column-rule:.6px solid #000;column-fill:balance;font-family:'TZP-r',serif;font-weight:420;font-size:12.6px;line-height:1.9;letter-spacing:.25px;word-spacing:.08em;/*v276sp*/text-align:justify;color:#0b0b0b}" +
    ".tzs-bd .sec{margin-bottom:6px}.tzs-bd .h{break-after:avoid}" +
    ".tzs-c.r .tzs-s0{float:left;width:0}.tzs-c.l .tzs-s0{float:right;width:0}.tzs-c.r .tzs-sp{clear:left}.tzs-c.l .tzs-sp{clear:right}.tzs.rh .tzs-bg{left:auto;right:0;border-right:0;border-left:.6px solid #000;padding-right:0;padding-left:5px}.tzs.rh .tzs-cs{right:auto;left:0}.tzs-bg .sec+.sec{margin-top:7px}" +
    ".tzs-wd{margin:0 0 10px;font-family:'TZP-r',serif;font-weight:420;font-size:12.8px;line-height:1.9;letter-spacing:.2px;word-spacing:.05em;text-align:justify;color:#0b0b0b}.tzs-wd b{font-family:'TZP-g',serif;font-weight:800;color:#000}.tzs-bd.one{columns:1}.tzs .tzs-bg,.tzs.rh .tzs-bg{border:0}.tzs .tzs-bd{border-top:0;column-rule:0 none}.tzs .tzs-pr{border-top:0}.tzs .tzs-pc+.tzs-pc{border-right:0}/*v277tz no rules or boxes*/" +
    ".tzs-pr{display:flex;align-items:flex-start;gap:0;border-top:1px solid #000;padding-top:7px;margin-top:10px}.tzs-pc{flex:1 1 0;min-width:0;padding:0 0 0 11px;font-family:'TZP-r',serif;font-weight:420;font-size:12.6px;line-height:1.9;letter-spacing:.25px;word-spacing:.08em;/*v276sp*/text-align:justify;color:#0b0b0b}.tzs-pc+.tzs-pc{border-right:.6px solid #000;padding:0 11px 0 0}/*v276sp*/.tzs-pc .h{font-size:12.5px;margin-bottom:3px}.tzs-pc b{font-family:'TZP-g',serif;font-weight:800;color:#000}" +
    ".tzs-c b,.tzs-bd b,.tzs-bg b{font-family:'TZP-g',serif;font-weight:800;color:#000}.tzs .nl{font-size:.9em}.tzs .tzs-mx .rm{letter-spacing:.25px}.tzs .h{letter-spacing:.4px}.tzs .tzs-mx .ti{line-height:1.5;letter-spacing:.4px}/*v276sp*/" +
    ".tzp-pv{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:8px 0}.tzp-pv .pi{font-size:14px;color:#3a2a10;text-align:center;flex:1}" +
    ".tzp-mm{position:absolute;top:8px;left:5px;z-index:3;overflow:hidden;background:#fffefa;border:1.5px solid #161616;border-radius:3px;box-shadow:0 1px 5px rgba(0,0,0,.35);touch-action:none;cursor:pointer;opacity:.9}" +
    ".tzp-mm .mmi{position:absolute;top:0;left:0;transform-origin:0 0;pointer-events:none}.tzp-mm .mmi .tzp-pg{position:static}" +
    ".tzp-mm .mmv{position:absolute;border:2px solid #c0392b;background:rgba(192,57,43,.13);pointer-events:none;box-sizing:border-box}" +
    ".tzp-hint{font-size:13px;color:#7a6a4a;text-align:center;margin:4px 0 8px}.tzp-src{font-size:12px;color:#8a7a5a;text-align:center;margin:4px 0;line-height:1.5}" +
    ".tzp-xl{text-align:start;margin:2px 2px 6px}.tzp-xb{border:0;background:none;color:#8a5a1a;font:inherit;font-size:15px;padding:6px 4px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}" + /*tursa*/
    ".tzp-ch{margin-top:6px}.tzp-ch .gh{font-family:'TZP-g',serif;font-weight:800;font-size:13px;color:#6b5320;margin:10px 2px 5px;border-bottom:1px solid #e2d6b8;padding-bottom:2px}" +
    ".tzp-cs,.tzc-cs{display:flex;flex-wrap:wrap;gap:6px}" +
    ".tzp-c{font-family:'TZP-g',serif;font-weight:800;font-size:15px;line-height:1;height:34px;padding:0 11px;border-radius:17px;border:1px solid #b9a77a;background:#fffaf0;color:#1a1208;cursor:pointer}" +
    ".tzp-c.on{background:#2a1d08;color:#fff7e0;border-color:#2a1d08}.tzp-c.off{opacity:.55;text-decoration:line-through}" +
    ".tzp-pn{margin:8px 0 6px;border-top:1px solid #d8c9a3;padding:6px 2px 4px}.tzp-pn .pt{font-family:'TZP-g',serif;font-weight:800;font-size:14px;color:#3a2a10;margin-bottom:3px}" +
    ".tzp-tx{font-family:'TZP-r',serif;font-weight:460;font-size:15.5px;line-height:1.72;text-align:justify;color:#111}.tzp-tx p{margin:0 0 7px}" +
    ".tzp-tx b{font-family:'TZP-g',serif;font-weight:800}.tzp-tx.sq{font-family:'TZP-g',serif;font-weight:500;font-size:16px}" +
    ".tzp-yb,.tzp-yy{display:block;margin:2px auto 6px;font-family:'TZP-g',serif;font-weight:800;font-size:14px;height:30px;padding:0 14px;border-radius:15px;border:1px solid #9fb4cc;background:#f3f7fb;color:#123d6b;cursor:pointer}" +
    ".tzp-yy{display:inline-block;margin:0 6px;height:26px;font-size:12.5px;padding:0 10px;vertical-align:.15em}.tzc-u>.tzp-yy{display:block;margin:2px auto 6px}" +
    ".tzp-yb.on,.tzp-yy.on{background:#123d6b;color:#fff;border-color:#123d6b}" +
    ".tzc-u{padding:8px 0 10px;border-bottom:1px solid #e3d6b6}.tzc-al{font-family:'TZP-g',serif;font-weight:800;font-size:13px;color:#6b5320;margin-bottom:2px}" +
    ".tzc-ps{font-family:'TZP-g',serif;font-size:21px;line-height:1.8;font-weight:560;color:#000}.tzc-ps big{font-size:1.6em;font-weight:900}" +
    ".tzc-ps .pn,.tzc-sf .pn{font-size:.62em;font-weight:800;vertical-align:.45em;color:#555;margin-left:3px}" +
    ".tzc-on{font-family:'TZP-g',serif;font-size:16px;line-height:1.7;color:#3b2f1a;margin:2px 0 4px}.tzc-on .lb,.tzc-u .lb{font-size:12px;font-weight:800;color:#6b5320}" +
    ".tzc-sf{font-family:'TZP-g',serif;font-size:18.5px;line-height:1.8;font-weight:540;color:#000;text-align:justify}" +
    ".tzc-sf sup.mk{font-size:.62em;cursor:pointer;padding:0 1px;color:#123d6b}" +
    ".tzc-cs{margin:6px 0 2px}.tzc-op:empty{display:none}" +
    ".yt-st{text-align:center;font-size:13px;color:#555;margin:-2px 0 8px}.yt-st .yt-nt{font-size:12px;color:#7a6a45}" +
    ".yt-u{margin:-2px 0 10px;padding:0 4px 2px;border-right:3px solid #c9d6e6;font-family:system-ui,sans-serif;font-size:14.5px}" +
    ".yt-u .yt-yi{margin-top:6px;line-height:1.6;color:#123d6b;font-size:.97em}.yt-u .yt-yi .w b{color:#1a1208;font-weight:700}" +
    ".yt-u .yt-pt{font-family:'YT',serif;margin-top:5px;font-size:.92em;line-height:1.55;color:#3b3b3b;background:#f3f7fb;border-radius:8px;padding:5px 8px}";
  var cssOn = false;
  function css() { if (cssOn) return; cssOn = true; var s = document.createElement('style'); s.id = 'tzp-css'; s.textContent = CSS; document.head.appendChild(s); }
  function fontsReady() {
    try { if (!document.fonts || !document.fonts.load) return Promise.resolve();
      return Promise.race([Promise.all(["560 21px 'TZP-g'", "800 21px 'TZP-g'", "440 14px 'TZP-r'"].map(function (f) { return document.fonts.load(f, 'אבג'); })), new Promise(function (r) { setTimeout(r, 2500); })]); } catch (e) { return Promise.resolve(); }
  }
  function scrollRoot(el) { for (var n = el.parentElement; n && n !== document.body; n = n.parentElement) { var s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n; } return null; }

  // ---------- the view ----------
  function inline(box, sp, opt) {
    opt = opt || {}; if (!box || !sp) return null; css();
    var kind = sp.k, PK = 'kh_tzp_v';
    box.innerHTML = '<div class="tzp"><div class="tzp-bar"><button class="tzp-b" data-i="out" aria-label="קלענער">−</button><span class="tzp-z">100%</span><button class="tzp-b" data-i="in" aria-label="גרעסער">+</button><span class="tzp-sp"></span>' +
      '<button class="tzp-b w" data-i="vl"></button></div>' + (kind === 'sa' && SA[sp.c] && SA[sp.c].xr && !opt.noGo ? '<div class="tzp-xl"><button class="tzp-xb" data-i="xl">📖 דער זעלבער סימן אין ' + (SA[sp.c].main ? 'שו״ע' : 'טור') + ' ‹</button></div>' : '') /*tursa*/ + '<div class="tzp-pv tzp-pvt"></div>' +
      '<div class="tzp-st"><div class="tzp-msg">מען לאדט דעם בלאט…</div><div class="tzp-pg" style="visibility:hidden"></div></div><div class="tzp-pv tzp-pvb"></div><div class="tzp-ch" hidden></div>' +
      '<div class="tzp-hint"></div><div class="tzp-src">' + (kind === 'ch' ? 'פסוקים, אונקלוס, רש״י און די מפרשים: ספריא (Sefaria)' : (/^T_/.test(sp.c) ? 'טור' : 'מחבר, רמ״א') + ', ' + (SA[sp.c] ? SA[sp.c].L.map(function (c) { return c[1]; }).join(', ') : '') + ': ספריא (Sefaria)' /*tursa*/) + '</div></div>';
    var root = box.querySelector('.tzp'), stage = box.querySelector('.tzp-st'), pg = box.querySelector('.tzp-pg'), msg = box.querySelector('.tzp-msg'), zl = box.querySelector('.tzp-z');
    try { var bb = box.getBoundingClientRect(), vw = document.documentElement.clientWidth, gl = Math.min(26, Math.max(0, bb.left - 4)), gr = Math.min(26, Math.max(0, vw - bb.right - 4));
      if (vw < 480 && (gl || gr)) { root.style.maxWidth = 'none'; root.style.marginLeft = -gl + 'px'; root.style.marginRight = -gr + 'px'; } } catch (e) {}
    var B = null /*v275sa*/, D = null, P = [], pi = 0, clr = false, fr = false, ok = false, Z = 1, X = 0, Y = 0, natW = DW + 24, natH = 900, lw = 0;
    function W() { return stage.clientWidth || 300; }
    function FH() { return Math.max(380, (window.innerHeight || 640) - 110); }
    function whole() { return Math.min(W() / natW, (FH() - 4) / natH); } /*v275sa: the whole printed page on the screen*/
    function zmin() { return Math.min(ZMIN, W() / natW, kind === 'sa' ? whole() : 9); }
    function lay(keepPos) {
      var w = W(); lw = w; clr = ls(PK, 'v') === 'c'; fr = !clr && w < CLR_MAX;
      stage.classList.toggle('clr', clr); stage.classList.toggle('fr', fr);
      box.querySelector('[data-i="vl"]').textContent = clr ? '📜 בלאט' : '🔍 קלאר';
      ['out', 'in'].forEach(function (k) { box.querySelector('[data-i="' + k + '"]').style.visibility = clr ? 'hidden' : ''; }); zl.style.visibility = clr ? 'hidden' : '';
      box.querySelector('.tzp-hint').textContent = clr ? 'דריקט אויף א מפרש צו עפענען אים דא' : (fr ? 'מיט איין פינגער רוקן דעם בלאט · דער קליינער בלאט אין עק ווייזט וואו איר האלט — דריקט דארט צו שפרינגען · צוויי מאל דריקן — דער גאנצער בלאט' : 'צוויי פינגער אדער צוויי מאל דריקן — גרעסער');
      var p = P[pi]; pg.className = 'tzp-pg ' + kind + (clr ? ' clr' : '');
      pg.innerHTML = clr ? (kind === 'ch' ? clearCh(D) : clearSa(D)) : (kind === 'ch' ? pageCh(D, p) : pageSa(D, p));
      pg.style.transform = ''; natH = pg.offsetHeight; natW = pg.offsetWidth;
      nav(); chips(); mmBuild();
      if (clr) { stage.style.height = ''; }
      else fit();
      if (!keepPos) try { if (box.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' }); } catch (e) {}
    }
    function fit() {
      if (clr) return; var w = W();
      if (fr && kind === 'sa') { Z = whole(); X = (w - natW * Z) / 2; Y = 0; } /*v275sa*/
      else if (fr) { Z = 1; X = w - natW * Z; Y = 0; } else { Z = Math.min(1.3, w / natW); X = 0; Y = 0; }
      apply();
    }
    function clamp() { var w = W(), h = stage.clientHeight, iw = natW * Z, ih = natH * Z; X = iw <= w ? (w - iw) / 2 : Math.min(0, Math.max(w - iw, X)); Y = ih <= h ? 0 : Math.min(0, Math.max(h - ih, Y)); }
    function apply() {
      if (clr) return;
      stage.style.height = Math.ceil(fr ? Math.min(natH * Z, FH()) : natH * Z) + 'px'; clamp();
      pg.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + Z + ')'; zl.textContent = Math.round(Z * 100) + '%'; mmUp();
    }
    function zoomAt(nz, cx, cy) { nz = Math.max(zmin(), Math.min(ZMAX, nz)); var k = nz / Z; X = cx - (cx - X) * k; Y = cy - (cy - Y) * k; Z = nz; apply(); }
    var mm = null, mmK = 0;
    function mmBuild() {
      if (mm && mm.parentNode) mm.parentNode.removeChild(mm); mm = null; if (!fr) return;
      var nw = natW || 1, nh = natH || 1; mmK = Math.min((W() < 360 ? 54 : 66) / nw, Math.max(118, FH() * 0.25) / nh);
      mm = document.createElement('div'); mm.className = 'tzp-mm'; mm.style.width = Math.round(nw * mmK) + 'px'; mm.style.height = Math.ceil(nh * mmK) + 'px';
      mm.innerHTML = '<div class="mmi"></div><div class="mmv"></div>';
      var c = pg.cloneNode(true); c.style.transform = 'none'; c.style.visibility = 'visible'; var mi = mm.querySelector('.mmi'); mi.style.transform = 'scale(' + mmK + ')'; mi.appendChild(c); stage.appendChild(mm);
      mm.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); var b = mm.getBoundingClientRect(), px = (e.clientX - b.left) / mmK, py = (e.clientY - b.top) / mmK; X = W() / 2 - px * Z; Y = stage.clientHeight / 2 - py * Z; apply(); });
    }
    function mmUp() {
      if (!mm) return; var v = mm.querySelector('.mmv'), h = stage.clientHeight;
      v.style.left = (-X / Z * mmK) + 'px'; v.style.top = (-Y / Z * mmK) + 'px'; v.style.width = (W() / Z * mmK) + 'px'; v.style.height = (h / Z * mmK) + 'px';
      mm.style.display = natW * Z <= W() + 2 ? 'none' : '';
    }
    function nav() {
      var first = clr || pi === 0, last = clr || (pi === P.length - 1 && (!B || B.done)), unit = kind === 'ch' ? 'פרק' : 'סימן';
      var prevL = first ? (D.prev && !opt.noGo ? '▶ ' + unit + ' פריער' : '') : '▶ פריער', nextL = last ? (D.next && !opt.noGo ? unit + ' ווייטער ◀' : '') : 'ווייטער ◀';
      var h = (prevL ? '<button class="tzp-b w" data-i="pp">' + prevL + '</button>' : '<span></span>') + '<span class="pi">' + (clr ? (kind === 'ch' ? 'פרק ' + heNum(D.p) : 'סימן ' + heNum(D.s)) : 'בלאט ' + (pi + 1) + (B && !B.done ? '' : ' פון ' + P.length)) + '</span>' + (nextL ? '<button class="tzp-b w" data-i="np">' + nextL + '</button>' : '<span></span>');
      box.querySelectorAll('.tzp-pv').forEach(function (x) { x.innerHTML = (!clr && P.length > 1) || prevL || nextL ? h : ''; });
    }
    function chips() { // which mefarshim are on the page (tap to take one off / put it back; remembered), and the טייטש of each piece of this page
      var el = box.querySelector('.tzp-ch'), on = mfOn(kind), L = kind === 'ch' ? CH.map(function (c) { return [c[0], c[1]]; }) : D.C.L.map(function (c) { return [c[0], c[1]]; });
      var have = L.filter(function (c) { return D.have[c[0]] || !on[c[0]]; });
      var h = '<div class="gh">מפרשים אויפן בלאט — דריקט צו אוועקנעמען אדער צולייגן</div><div class="tzp-cs">' + have.map(function (c) { return '<button class="tzp-c' + (on[c[0]] ? ' on' : ' off') + '" data-t="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
      if (!clr) {
        var yl = kind === 'ch' ? [['ps', 'פסוקים']].concat(CH.filter(function (c) { return on[c[0]] && D.mf[c[0]]; }).map(function (c) { return [c[0], c[1]]; })) : [['sa', D.C.main ? (D.C.bk || 'טור') /*tursa*/ : 'מחבר און רמ״א']].concat(D.C.L.filter(function (c) { return on[c[0]] && D.notes[c[0]]; }).map(function (c) { return [c[0], c[1]]; }));
        h += '<div class="gh">🗣 אידיש טייטש פון דעם בלאט</div><div class="tzp-cs">' + yl.map(function (c) { return '<button class="tzp-c" data-y="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><div class="tzp-yo"></div>';
      }
      el.innerHTML = h; el.hidden = false;
    }
    function ytPanel(k) { // the piece's text on this page, pasuk by pasuk (se'if by se'if), each with its own טייטש
      var p = P[pi], o = '';
      p.us.forEach(function (u) {
        if (kind === 'ch') { if (k === 'ps') o += pn(ykCh(D, 'ps', u), 'פסוק ' + heNum(u), '<p>' + D.ps[u - 1] + '</p>', true); else o += panelFor(D, k, u); }
        else { if (k === 'sa') o += pn(ykSa(D, 'sa', u), 'סעיף ' + heNum(u), '<p>' + D.sf[u - 1] + '</p>', true); else o += panelFor(D, k, u); }
      });
      return o || '<div class="tzp-hint">נישטא אויף דעם בלאט.</div>';
    }
    function go(ref, hn) { if (opt.go) opt.go(ref, hn); }
    function load() {
      ok = false; msg.style.display = ''; msg.textContent = 'מען לאדט דעם בלאט…'; pg.style.visibility = 'hidden';
      return Promise.all([kind === 'ch' ? loadCh(sp) : loadSa(sp), fontsReady()]).then(function (r) {
        if (!box.isConnected) return; D = r[0]; B = kind === 'sa' ? saBook(D) : null; P = B ? B.P : pages(D); if (B) { if (opt.page === 'last') B.all(); else if (opt.page == null && sp.v > 1) pi = B.untilSf(sp.v); else B.upTo(0); } /*v275sa*/ if (opt.page === 'last') pi = P.length - 1; else if (opt.page == null && sp.v > 1 && !pi) { for (var q = 0; q < P.length; q++) if (P[q].z >= sp.v) { pi = q; break; } } if (pi >= P.length) pi = P.length - 1; if (pi < 0) pi = 0;
        msg.style.display = 'none'; pg.style.visibility = 'visible'; ok = true; lay(true);
      }, function () { msg.innerHTML = 'דער בלאט איז יעצט נישט צו באקומען.<br>פרובירט נאכאמאל שפעטער.<br><button class="tzp-b w" data-i="retry" style="margin-top:10px">🔄 נאכאמאל</button>'; });
    }
    // gestures: one finger moves the page, two fingers zoom, a double tap fits / opens
    var pts = {}, g = null, lastTap = 0;
    function list() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function rel(e) { var b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, cy: e.clientY }; }
    stage.addEventListener('pointerdown', function (e) {
      if (clr || !ok) return; try { stage.setPointerCapture && stage.setPointerCapture(e.pointerId); } catch (er) {}
      pts[e.pointerId] = rel(e); var L = list();
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, cy: L[0].cy, cy0: L[0].cy, X0: X, Y0: Y, t0: Date.now(), moved: 0, sr: scrollRoot(box) };
      else if (L.length === 2) g = { t: 'pinch', d0: Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) || 1, Z0: Z, cx: (L[0].x + L[1].x) / 2, cy: (L[0].y + L[1].y) / 2, X0: X, Y0: Y };
    });
    stage.addEventListener('pointermove', function (e) {
      if (clr || !pts[e.pointerId] || !g) return; var p = rel(e); pts[e.pointerId] = p; var L = list();
      if (g.t === 'pinch' && L.length >= 2) {
        var nz = Math.max(zmin(), Math.min(ZMAX, g.Z0 * Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) / g.d0)), cx = (L[0].x + L[1].x) / 2, cy = (L[0].y + L[1].y) / 2, k = nz / g.Z0;
        Z = nz; X = cx - (g.cx - g.X0) * k; Y = cy - (g.cy - g.Y0) * k; apply();
      } else if (g.t === 'pan' && L.length === 1) {
        var mx = L[0].x - g.x0; g.moved = Math.max(g.moved, Math.abs(mx) + Math.abs(L[0].y - g.y0));
        var wy = g.Y0 + (p.cy - g.cy0); X = g.X0 + mx; Y = wy; apply(); var ov = wy - Y, dv = ov - (g.ov || 0); g.ov = ov; // past the page's end the app scrolls on
        if (Math.abs(dv) > 0.5) { if (g.sr) g.sr.scrollTop -= dv; else window.scrollBy(0, -dv); }
      }
    });
    function up(e) {
      if (!pts[e.pointerId]) return; delete pts[e.pointerId]; var L = list();
      if (g && g.t === 'pan' && !L.length && g.moved < 10 && Date.now() - g.t0 < 320) { var now = Date.now(), p = rel(e); if (now - lastTap < 340) { var fz = kind === 'sa' && fr ? whole() : W() / natW; zoomAt(Z > fz * 1.05 ? fz : (fr ? 1 : Math.min(ZMAX, fz * 2)), p.x, p.y); lastTap = 0; } else lastTap = now; }
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, cy: L[0].cy, cy0: L[0].cy, X0: X, Y0: Y, t0: Date.now(), moved: 99, sr: scrollRoot(box) }; else if (!L.length) g = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) { if (clr || !e.ctrlKey) return; e.preventDefault(); var p = rel(e); zoomAt(Z * (e.deltaY < 0 ? 1.12 : 0.89), p.x, p.y); }, { passive: false });
    function rs() { if (!box.isConnected) { window.removeEventListener('resize', rs); return; } if (ok && Math.abs(W() - lw) > 2) lay(true); }
    window.addEventListener('resize', rs);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i],[data-t],[data-y],[data-o],.tzp-yb,.tzp-yy,sup.mk'); if (!b || !root.contains(b)) return;
      if (b.matches('sup.mk')) { if (!clr) return; var u0 = b.closest('.tzc-u'); if (!u0) return; var ob = u0.querySelector('[data-o="' + b.getAttribute('data-k') + ':' + u0.getAttribute('data-sf') + '"]'); if (ob && !ob.classList.contains('on')) ob.click(); var nn = u0.querySelector('.tzc-op p[data-n="' + b.getAttribute('data-n') + '"]'); if (nn) nn.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      if (b.classList.contains('tzp-yb')) { var host = b.closest('.tzp-pn'); ytRun(b, host, function () { return [].slice.call(host.querySelectorAll('.tzp-tx p')); }, null); return; }
      if (b.classList.contains('tzp-yy')) { var unit = b.closest('.tzc-ps') || b.closest('.tzc-u'); var el = b.closest('.tzc-ps') || (unit && unit.querySelector('.tzc-sf')); ytRun(b, null, function () { return [el]; }, null); return; }
      if (b.hasAttribute('data-t')) { var k = b.getAttribute('data-t'), key = kind === 'ch' ? 'kh_tzp_ch' : 'kh_tzp_sa', s = ls(key, {}) || {}, on = mfOn(kind); s[k] = !on[k]; lss(key, s); var keep = pi; load().then(function () { if (B) B.upTo(keep); pi = Math.min(keep, P.length - 1); if (ok) lay(true); }); return; }
      if (b.hasAttribute('data-y')) { var yo = box.querySelector('.tzp-yo'), was = b.classList.contains('on'); box.querySelectorAll('[data-y]').forEach(function (x) { x.classList.remove('on'); }); yo.innerHTML = was ? '' : ytPanel(b.getAttribute('data-y')); if (!was) b.classList.add('on'); return; }
      if (b.hasAttribute('data-o')) { var pr = b.getAttribute('data-o').split(':'), op = b.closest('.tzc-u').querySelector('.tzc-op'), on2 = b.classList.contains('on');
        b.parentNode.querySelectorAll('.tzp-c').forEach(function (x) { x.classList.remove('on'); }); op.innerHTML = on2 ? '' : panelFor(D, pr[0], +pr[1]); if (!on2) b.classList.add('on'); return; }
      var i = b.getAttribute('data-i'), w = W(), h = stage.clientHeight;
      var r = stage.getBoundingClientRect(), vy = Math.max(0, Math.min(h, (Math.min(window.innerHeight, r.bottom) + Math.max(0, r.top)) / 2 - r.top));
      if (i === 'in') zoomAt(Z * 1.5, w / 2, vy); else if (i === 'out') zoomAt(Z / 1.5, w / 2, vy);
      else if (i === 'vl' && ok) { lss(PK, clr ? 'v' : 'c'); lay(); }
      else if (i === 'retry') load();
      else if (i === 'xl' && SA[sp.c] && SA[sp.c].xr) go(SA[sp.c].xr + ' ' + sp.s); /*tursa*/
      else if (i === 'np' && ok) { if (B && !clr && pi >= P.length - 1) B.more(); if (!clr && pi < P.length - 1) { pi++; box.querySelector('.tzp-yo') && (box.querySelector('.tzp-yo').innerHTML = ''); lay(); } else if (D.next) go(D.next); }
      else if (i === 'pp' && ok) { if (!clr && pi > 0) { pi--; lay(); } else if (D.prev) go(D.prev, 'last'); }
    });
    load();
    return { el: box, get zoom() { return Z; }, get pages() { return P.length; } };
  }
  /*tursa3*/ // tursa3 (the user Nov 10 1:31 PM: "three options for both — Yiddish, regular, and צורת הדף — two separate boxes, one for the טור and one for the שולחן ערוך"):
  // the 🗣 אידיש view of one siman of the טור or the שולחן ערוך: every se'if (piece) in Taamey Frank, the רמ״א in Rashi letters, and right under it its Yiddish taytsh.
  // The taytsh is the SAME one the 📜 page's "אידיש טייטש" button makes (same server, same key mf.sas<n>.<SA_OC|TUR_OC…>.<siman>a, same text sent), so one made here is ready there too.
  // Made only for the se'ifim that come on the screen (one by one as one scrolls), kept on the server. The text is Sefaria's only.
  var tyCss = false;
  function taytsh(box, sp, opt) {
    opt = opt || {}; if (!box) return; if (!sp || !SA[sp.c]) { box.innerHTML = '<div style="padding:14px;color:#888;text-align:center">דער טעקסט איז יעצט נישט דא.</div>'; return; } css();
    if (!tyCss) { tyCss = true; var st = document.createElement('style'); st.id = 'tzy-css'; st.textContent =
      "@font-face{font-family:'YT';src:url(/fonts/frank-400.woff2) format('woff2');font-weight:400;font-display:swap}@font-face{font-family:'YT';src:url(/fonts/frank-700.woff2) format('woff2');font-weight:700;font-display:swap}" +
      ".tzy{direction:rtl;max-width:100%;overflow-wrap:anywhere}.tzy-t{font-family:'TZP-g',serif;font-weight:800;font-size:1.12em;margin:4px 0 10px;color:#1a1208}" +
      ".tzy .yt-p{margin:0 0 14px;padding:0 0 12px;border-bottom:1px solid #e3d6b6}.tzy .yt-lk{font-family:'TZP-g',serif;font-weight:560;font-size:1.06em;line-height:1.6;color:#1a1208}" +
      ".tzy .yt-lk .rm{font-family:'TZP-r',serif;font-weight:460;font-size:.9em}.tzy .yt-lk .hg{font-family:'TZP-g',serif;font-weight:900}.tzy .yt-lk .pp{font-weight:800}" +
      ".tzy .yt-n{display:inline-block;min-width:22px;color:#a08c5c;font-size:.8em;font-weight:700}.tzy .yt-yi{font-family:'YT',serif;margin-top:7px;line-height:1.65;color:#123d6b;font-size:.97em}.tzy .yt-yi .w b{color:#1a1208;font-weight:700}" +
      ".tzy .yt-pt{font-family:'YT',serif;margin-top:6px;font-size:.93em;line-height:1.55;color:#3b3b3b;background:#f3f7fb;border-radius:8px;padding:6px 9px}" +
      ".tzy .yt-note{font-size:13px;color:#7a5a20;background:#fff3d6;border:1px solid #ecd9a6;border-radius:9px;padding:6px 9px;margin:4px 0 12px;line-height:1.45}" +
      ".tzy .yt-wait,.tzy .tzy-w{font-size:14px;color:#666;padding:8px 2px 0;line-height:1.5}" +
      "html.dark .tzy .yt-lk,html.dark .tzy-t{color:#eee}html.dark .tzy .yt-yi{color:#9cc3ef}html.dark .tzy .yt-pt{background:#1d2630;color:#ddd}";
      document.head.appendChild(st); }
    var C = SA[sp.c], s = sp.s, K = SAK[sp.c], my = (box._tzy = (box._tzy || 0) + 1);
    var ref = C.main ? C.main.replace('{s}', s) : 'Shulchan Arukh, ' + C.en + ' ' + s;
    box.innerHTML = '<div class="tzy"><div class="yt-note">🤖 געטייטשט מיט קאמפיוטער — נישט קיין הסכמה. דער טייטש אויף גוט אידיש שטייט אונטער יעדן ' + /*v2tt*/(C.main ? 'שטיקל' : 'סעיף') + '.</div><div class="tzy-b"><div class="yt-wait">⏳ …</div></div></div>';
    var body = box.querySelector('.tzy-b');
    function alive() { return box._tzy === my && box.isConnected; }
    text(ref).then(function (M) {
      if (!alive()) return;
      if (!M || !Array.isArray(M.t) || !M.t.length) { body.innerHTML = '<div class="yt-wait">דער טעקסט איז יעצט נישט צו באקומען. פרובירט שפעטער.</div>'; return; }
      var title = '', out = '';
      M.t.forEach(function (seg, i) {
        var raw = flat(seg);
        if (!i) { var tm = /^\s*<b>([^<]{2,140})<\/b>\s*(<br\s*\/?>)?/.exec(raw); if (tm) { title = clean(tm[1]).replace(/[.:\s]*ובו\s.*$/, '').replace(/[.:]\s*$/, ''); raw = raw.slice(tm[0].length); } }
        var h = clean(raw, { rema: 1 }); if (!plain(h)) return;
        out += '<div class="yt-p" data-n="' + (i + 1) + '"><div class="yt-lk"><span class="yt-n">' + heNum(i + 1) + '</span> ' + h + '</div><div class="tzy-y"></div></div>';
      });
      body.innerHTML = (title ? '<div class="tzy-t">' + esc(title) + '</div>' : '') + (out || '<div class="yt-wait">נישטא קיין טעקסט.</div>');
      var units = [].slice.call(body.querySelectorAll('.yt-p')); try { if (window.YtFast) window.YtFast.sa(K, s, units.length); } catch (e) {} /*v2tt*/
      function start(u) {
        if (u._st) return; u._st = 1;
        var n = +u.getAttribute('data-n'), key = 'mf.sas' + n + '.' + K + '.' + s + 'a', lk = u.querySelector('.yt-lk'), yb = u.querySelector('.tzy-y');
        var src = [plain(lk.innerHTML.replace(/<span class="yt-n">.*?<\/span>/, ''))], t0 = Date.now(), asked = 0;
        function say(h) { if (alive()) yb.innerHTML = h; }
        function got(j) {
          if (!alive()) return;
          if (j && j.st === 'done' && j.segs) {
            say((j.segs || []).filter(Boolean).map(function (y) { return (y.tt && y.tt.length ? '<div class="yt-yi">' + y.tt.map(function (q) { return '<span class="w"><b>' + esc(q[0]) + '</b> ' + esc(q[1]) + '</span>'; }).join(y && y.w > 1 ? ' ' : ' · ') /*v2tt*/ + '</div>' : '') + (y.p ? '<div class="yt-pt">' + esc(y.p) + '</div>' : ''); }).join('') || '<div class="tzy-w">נישטא קיין טייטש.</div>');
            return; }
          if (j && j.st === 'err') { say('<div class="tzy-w">דער טייטש ווערט נאך געטייטשט — עס קומט באלד. פרובירט ווידער אין אַ מינוט.</div>'); return; }
          if (j && j.st === 'need') { ask(); return; }
          var sl = j && j.st === 'sleep';
          say('<div class="tzy-w">' + (sl ? '⏳ מ׳גרייט צו דעם טייטש… עס קען נעמען א שטיקל צייט; עס קומט אליין אריין.' : '⏳ מ׳גרייט צו דעם טייטש… עס קומט באלד אליין אריין.') + '</div>');
          setTimeout(poll, sl ? 30000 : (Date.now() - t0 < 300000 ? 4000 : 20000));
        }
        function fail() { if (!alive()) return; say('<div class="tzy-w">דער טייטש ווערט נאך געטייטשט — עס קומט באלד. פרובירט ווידער אין אַ מינוט.</div>'); }
        function ask() { asked++; if (asked > 4) { fail(); return; } fetch('https://shtetele-ask.sechel-ai.workers.dev/yt', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: key, src: src }) }).then(function (r) { return r.json(); }).then(got, fail); }
        function poll() { if (!alive()) return; fetch('/yt/' + encodeURIComponent(key) + '.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(got, fail); }
        if (!src[0]) { say(''); return; } say('<div class="tzy-w">⏳ …</div>'); poll();
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { if (!alive()) { io.disconnect(); return; } es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }); }, { rootMargin: '200px 0px' });
        units.forEach(function (u) { io.observe(u); });
      } else units.slice(0, 3).forEach(start);
    }, function () { if (alive()) body.innerHTML = '<div class="yt-wait">דער טעקסט איז יעצט נישט צו באקומען. פרובירט שפעטער.</div>'; });
  } /*tursa3*/
  window.TzPage = { taytsh: taytsh /*tursa3*/, match: match, inline: inline, pages: pages, _load: function (sp) { return sp.k === 'ch' ? loadCh(sp) : loadSa(sp); } };
})();
