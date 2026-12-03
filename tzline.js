/* tzline.js — שטעטל v276w (v276v + even line setting, margins filled, page height as printed: dev_tzline/s5/README.md) / v276v (page set by the measured Romm Vilna rules, dev_tzline/s4/RULES.md) / v276l: the Gemara page with the SAME LINES as the printed Vilna daf (the user 9:17 AM Nov 9: "the lines must be the same lines like Oz Vehadar, Rashi in the same place").
 * Text with the printed line breaks: HebrewBooks' typed Shas (one line per printed Vilna line, Gemara / Rashi / Tosafos), per amud via our own /api/tzl
 * (which asks talmud.dev and keeps only the Hebrew). Each printed line is ONE line here: never wrapped, fitted into its column (word spacing, or
 * a slight squeeze), so the page has the Vilna shape — Rashi on the inner side, Tosafos on the outer side, the Gemara in the middle.
 * The shape of each column (wide over the Gemara / narrow beside it / wide or full under it) is read from the length of its printed lines.
 * window.TzLine = { get(m, daf, amud) -> Promise<data|null>, render(pg, D, L) -> info }
 */
(function () {
  'use strict';
  var FG = 16.5, FC = 11.5, LGM = 18, LCM = 13.4, GAP = 9, HEAD = 30, CW = 13, RATIO = 1.62; // RATIO: height / width of the printed Vilna page (the Romm scans are 1.60–1.63) // Gemara / commentary font px, least line heights, column gap, header, catchword row
  var mem = {};
  function get(m, daf, amud) {
    var k = m + '|' + daf + amud; if (mem[k] !== undefined) return Promise.resolve(mem[k]);
    var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 8000);
    return fetch('/api/tzl?m=' + encodeURIComponent(m) + '&d=' + daf + amud, ac ? { signal: ac.signal } : undefined).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { clearTimeout(tm); var d = j && j.g ? prep(j) : null; mem[k] = d; return d; }, function () { clearTimeout(tm); return null; });
  }
  var ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
  function unent(s) { return s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, function (a, n) { if (ENT[n] !== undefined) return ENT[n]; if (n[0] === '#') return String.fromCharCode(n[1] === 'x' || n[1] === 'X' ? parseInt(n.slice(2), 16) : parseInt(n.slice(1), 10)); return a; }); }
  // the HebrewBooks markup -> lines of runs [{t, c}], c: '' plain, b = dibbur hamaschil, h = first words, g = גמ׳/מתני׳, d = the big opening word, m = מראה מקום
  function lines(html) {
    var out = [], cur = [], st = [], re = /<\s*(\/?)\s*([a-z0-9]+)([^>]*)>|\r?\n|[^<\r\n]+/gi, x;
    function cls() { for (var i = st.length - 1; i >= 0; i--) if (st[i]) return st[i]; return ''; }
    while ((x = re.exec(html))) {
      var s = x[0];
      if (s === '\n' || s === '\r\n') { out.push(cur); cur = []; continue; }
      if (x[2]) { var tg = x[2].toLowerCase(); if (tg === 'br') { out.push(cur); cur = []; continue; } if (tg !== 'span' && tg !== 'b' && tg !== 'strong') continue;
        if (x[1]) st.pop(); else { var c = (x[3].match(/class\s*=\s*"([^"]*)"/i) || [])[1] || '';
          st.push(/gdropcap/.test(c) ? 'd' : /shastitle7/.test(c) ? 'h' : /shastitle4/.test(c) ? 'g' : /mareimakom/.test(c) ? 'm' : /five/.test(c) || tg !== 'span' ? 'b' : ''); }
        continue; }
      var t = unent(s); if (!t) continue; var c2 = cls(), lr = cur[cur.length - 1];
      if (lr && lr.c === c2) lr.t += t; else cur.push({ t: t, c: c2 });
    }
    out.push(cur);
    return out.map(function (l) { var n = l.filter(function (r) { return r.t.replace(/\s+/g, ''); }); if (n.length) { n[0].t = n[0].t.replace(/^\s+/, ''); n[n.length - 1].t = n[n.length - 1].t.replace(/\s+$/, ''); } return n; })
      .filter(function (l) { return l.length; });
  }
  // v276m (the user 12:11 PM: "just on the side, add all mefarshim what Oz Vehadar added"): the marks of the side pieces (מסורת הש״ס, עין משפט, [א] *א ‹א›) set into the printed
  // lines at the same words as in Sefaria's text — each mark is found by the words next to it; a mark whose words are not found is left out (never a guess)
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function nw(w) { return String(w).replace(/[^\u05D0-\u05EA]/g, '').replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function sTok(segs) { // Sefaria html pieces -> [{w}] words and [{m: html, st: at the start of a piece}]
    var o = []; (segs || []).forEach(function (h) { var st = true, re = /<sup\b[^>]*>[\s\S]*?<\/sup>|<[^>]*>|[^<]+/gi, x;
      while ((x = re.exec(String(h || '')))) { var s = x[0]; if (/^<sup/i.test(s)) { o.push({ m: s, st: st }); continue; } if (s[0] === '<') continue;
        s.replace(/&[a-z#0-9]+;/gi, ' ').split(/[\s\u05BE\-]+/).forEach(function (w) { var n = nw(w); if (n) { o.push({ w: n }); st = false; } }); } });
    return o; }
  function hTok(lns) { // the printed lines -> words with their place (line, run, end offset)
    var o = []; lns.forEach(function (l, li) { l.forEach(function (r, ri) { if (r.c === 'k') return; var re = /[^\s\u05BE]+/g, x; while ((x = re.exec(r.t))) { var n = nw(x[0]); if (n) o.push({ w: n, li: li, ri: ri, a: x.index, e: x.index + x[0].length }); } }); });
    return o; }
  var MISS = [];
  function setMarks(lns, segs) { // -> number of marks placed / left out
    var S = sTok(segs), H = hTok(lns), ins = [], ptr = 0, sp = 0, got = 0, miss = 0, sw = 0;
    var eq = function (a, b) { return a === b || (a.length > 3 && b.length > 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)); };
    var at = function (q, est) { // the HB index of the word sequence q (match nearest the expected place, never behind the last mark)
      var best = -1, bd = 1e9, lo = Math.max(ptr, est - 60), hi = Math.min(H.length - q.length, est + 60);
      for (var j = lo; j <= hi; j++) { var ok = true; for (var i = 0; i < q.length && ok; i++) ok = eq(H[j + i].w, q[i]); if (ok && Math.abs(j - est) < bd) { bd = Math.abs(j - est); best = j; } }
      return best; };
    for (var i = 0; i < S.length; i++) {
      if (S[i].w) { sw++; continue; }
      var est = ptr + (sw - sp), pos = -1, after = false, q, j;
      if (!S[i].st) { // after the words before it
        for (var n = 3; n >= 1 && pos < 0; n--) { q = []; for (j = i - 1; j >= 0 && q.length < n; j--) if (S[j].w) q.unshift(S[j].w); if (q.length < n || (n === 1 && q[0].length < 4)) continue; var f = at(q, est - n); if (f >= 0) { pos = f + n - 1; after = true; } } }
      if (pos < 0) { // before the words after it (a piece's first word may be the big opening word, so try one word further too)
        for (var sk = 0; sk < 3 && pos < 0; sk++) for (var n2 = 3; n2 >= 2 && pos < 0; n2--) { q = []; var c = 0; for (j = i + 1; j < S.length && q.length < n2; j++) if (S[j].w) { if (c++ >= sk) q.push(S[j].w); } if (q.length < n2) continue; var f2 = at(q, est + sk); if (f2 >= 0) pos = f2; } }
      if (pos < 0) { miss++; if (MISS.length < 6) MISS.push(S[i].m.replace(/<[^>]*>/g, '') + '@' + sw); continue; }
      ins.push({ h: H[pos], after: after, m: S[i].m }); got++; ptr = pos; sp = sw;
    }
    // insert, last first, so the offsets stay right
    ins.sort(function (a, b) { return b.h.li - a.h.li || b.h.ri - a.h.ri || (b.after ? b.h.e : b.h.a) - (a.after ? a.h.e : a.h.a); });
    ins.forEach(function (x) { var l = lns[x.h.li], r = l[x.h.ri], o = x.after ? x.h.e : x.h.a;
      var mk = { t: '', c: 'k', h: x.m }, A = { t: r.t.slice(0, o), c: r.c }, B = { t: r.t.slice(o), c: r.c };
      l.splice.apply(l, [x.h.ri, 1].concat([A, mk, B].filter(function (z) { return z.c === 'k' || z.t; }))); });
    return { got: got, miss: miss }; }
  function marked(L, D) { // a copy of the lines with the marks in them
    var cp = function (a) { return (a || []).map(function (l) { return l.map(function (r) { return { t: r.t, c: r.c, h: r.h }; }); }); };
    var o = {}; for (var k in L) o[k] = L[k]; o.g = cp(L.g); o.r = cp(L.r); o.t = cp(L.t);
    var sd = D.sd, st = { g: setMarks(o.g, sd ? sd.gem : D.gem) };
    if (sd) { st.r = setMarks(o.r, sd.ra); st.t = setMarks(o.t, sd.to); }
    o.mk = st; return o; }
  function len(l) { return l.reduce(function (a, r) { return a + r.t.length; }, 0); }
  function prep(j) {
    var g = lines(j.g), r = lines(j.r || ''), t = lines(j.t || '');
    if (g.length < 3) return null;
    var cw = function (a) { var l = a[a.length - 1]; if (a.length > 1 && l && len(l) <= 14 && l.length === 1) { a.pop(); return l; } return null; }; // the catchword (first word of the next amud)
    var o = { g: g, r: r, t: t, cg: cw(g), cr: cw(r), ct: cw(t), drop: null };
    if (g[0].length === 1 && g[0][0].c === 'd') o.drop = g.shift();
    return o;
  }
  // which printed lines are wide over the Gemara (H, or F = whole width), narrow beside it (N), wide under it (H) or whole width under it (F): read from their lengths
  function shape(L, n0) {
    var n = L.length, cap = { N: n0 * 1.24, H: n0 * 2.12, F: n0 * 4.3 };
    var cost = function (i, k) { var x = len(L[i]), c = cap[k], ov = Math.max(0, x - c * 1.06), un = Math.max(0, c * 0.86 - x); return ov * ov * 4 + un * 0.35; };
    var pre = {}; ['N', 'H', 'F'].forEach(function (k) { var a = [0]; for (var i = 0; i < n; i++) a.push(a[i] + cost(i, k)); pre[k] = a; });
    var S = function (k, a, b) { return pre[k][b] - pre[k][a]; }, best = null;
    for (var tk = 0; tk < 2; tk++) { var T = tk ? 'F' : 'H';
      for (var a = 0; a <= Math.min(n, 12); a++) for (var b = a; b <= n; b++) { var c0 = S(T, 0, a) + S('N', a, b); if (best && c0 >= best.c) continue;
        for (var c = b; c <= n; c++) { var cc = c0 + S('H', b, c) + S('F', c, n); if (!best || cc < best.c) best = { c: cc, top: T, a: a, b: b, d: c }; } } }
    var cl = []; for (var i = 0; i < n; i++) cl.push(i < best.a ? best.top : i < best.b ? 'N' : i < best.d ? 'H' : 'F');
    return cl;
  }
  function gshape(G, g0) { // Gemara: narrow between both commentaries (N), widened into one side (W), the whole width (F)
    var n = G.length, cap = { N: g0 * 1.2, W: g0 * 1.95, F: g0 * 3.2 };
    var cost = function (i, k) { var x = len(G[i]), c = cap[k], ov = Math.max(0, x - c * 1.06), un = Math.max(0, c * 0.86 - x); return ov * ov * 4 + un * 0.35; };
    var pre = {}; ['N', 'W', 'F'].forEach(function (k) { var a = [0]; for (var i = 0; i < n; i++) a.push(a[i] + cost(i, k)); pre[k] = a; });
    var best = null; for (var a = 0; a <= n; a++) for (var b = a; b <= n; b++) { var cc = pre.N[a] + pre.W[b] - pre.W[a] + pre.F[n] - pre.F[b]; if (!best || cc < best.c) best = { c: cc, a: a, b: b }; }
    var cl = []; for (var i = 0; i < n; i++) cl.push(i < best.a ? 'N' : i < best.b ? 'W' : 'F'); return cl;
  }
  function med(a, lo, hi, dv) { var b = a.filter(function (x) { return x >= lo && x <= hi; }).sort(function (x, y) { return x - y; }); return b.length ? b[b.length >> 1] : dv; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function runs(l) { return l.map(function (r) { return r.c === 'k' ? r.h : r.c ? '<span class="q' + r.c + '">' + esc(r.t) + '</span>' : esc(r.t); }).join(''); } // v276m: classes q*, a mark run (k) is its own html
  // v276v (the user 1:51/1:55 PM Nov 9: "rebuild, make it very exact like the Vilna page … find the rules"): the page is set by the measured rules of the Romm Vilna page
  // (dev_tzline/s4/RULES.md). All sizes are parts of T, the width of the three main columns (Tosafos + Gemara + Rashi), measured on the Sefaria Romm scans:
  // narrow Rashi / Tosafos .266 T, narrow Gemara .415 T, the gutters between them .0265 T, the two half columns over / under the Gemara (T - .029 T) / 2;
  // inner margin (מסורת הש״ס …) .079 T, outer margin (עין משפט …) .137 T, margin gutters .011 T; line pitch: Rashi / Tosafos .026 T, Gemara .0295 T, margin notes .0185 T.
  var GEO = { cw: 0.266, gw: 0.415, hg: 0.029, mi: 0.079, mo: 0.137, mg: 0.011, pc: 0.026, pg: 0.0295, pm: 0.0185, hd: 0.052 };
  try { window.TZ_MM = 0; } catch (e) {} // v276v (the user 1:52 PM "take away the glass"): no small page picture in the corner of the Gemara page
  var css0 = false;
  function css() {
    if (css0) return; css0 = true; var s = document.createElement('style'); s.id = 'tzl-css';
    s.textContent = '.tzd-pg.tzl{padding:12px 10px 14px;background:#fffefa}.tzl .tzl-i{position:relative}' +
      '.tzl .l{position:absolute;white-space:nowrap;direction:rtl;text-align:right;overflow:visible}.tzl .l>span.x{display:inline-block;height:100%;vertical-align:top;transform-origin:100% 50%;white-space:nowrap}' +
      ".tzl .lg{font-family:'TZ-g','Taamey Frank CLM',serif;font-size:calc(" + FG + "px * var(--kg,1));color:#14100a}.tzl .lc{font-family:'TZ-r','Noto Rashi Hebrew',serif;font-size:calc(" + FC + "px * var(--kc,1));color:#1d160c}" +
      '.tzl .qb,.tzl .qg{font-weight:700}.tzl .lc .qb{font-family:\'TZ-g\',serif;font-size:1.04em}.tzl .qh{font-family:\'TZ-g\',serif;font-weight:800;font-size:1.32em}.tzl .qm{font-size:.86em;color:#5a4a30}.tzl .lg .qg{font-size:1.08em}' +
      ".tzl .l sup{font-family:'TZ-g',serif;font-weight:800;line-height:0;margin:0 1px;color:#111;vertical-align:.95em}.tzl .lg sup.em{font-size:.5em;font-weight:900}.tzl .lg sup.ms{font-size:.46em;font-weight:700;color:#333}.tzl .lg sup.sk{font-size:.5em}.tzl .lc sup.sk{font-size:.66em}" +
      '.tzl .tzl-w{position:relative}.tzl .tzl-w>.tzl-i{position:absolute;top:0}.tzl .tzd-m{position:absolute}' +
      ".tzl .dr{position:absolute;text-align:center;font-family:'TZ-g',serif;font-weight:800;line-height:1;color:#0d0904;white-space:nowrap}" +
      ".tzl .cw{position:absolute;white-space:nowrap;font-family:'TZ-r',serif;color:#4a3c26;text-align:left;direction:rtl}.tzl .cw.g{font-family:'TZ-g',serif;font-weight:400}" +
      ".tzl .hd{position:absolute;top:0;display:flex;align-items:baseline;justify-content:center;gap:.9em;direction:rtl;font-family:'TZ-g',serif;color:#1a1208;white-space:nowrap}" +
      '.tzl .hd .m{font-weight:800}.tzl .hd .p{font-weight:700}.tzl .hd .d{font-weight:800}.tzl .mh{position:absolute;top:0;text-align:center;font-family:\'TZ-g\',serif;font-weight:800;line-height:1.05;color:#1a1208}' +
      // the margins and the bottom band in the print's own small type, no rules, no frames
      '.tzl .tzd-m,.tzl .tzd-bt{line-height:var(--pm,1.3);text-align:justify}.tzl .tzd-m .bx,.tzl .tzd-bt .bx{margin:0 0 .45em;border:0!important;background:none!important;padding:0!important;box-shadow:none!important}' +
      'body.r-sf:has(.sf-page:not([style*="display: none"]) .tzd-pg.tzl) #findbtn{display:none!important}' +
    '.tzl .tzd-m .h,.tzl .tzd-bt .h{border:0!important;font-size:1.08em;margin:0 0 .15em;padding:0}.tzl .tzd-bt .h{display:inline!important;margin:0 0 0 .5em!important;text-align:right}.tzl .tzd-bt .bb,.tzl .tzd-bt .bx>div{display:inline}.tzl .tzd-bt .bx{display:block}.tzl .tzd-m .ln,.tzl .tzd-bt .ln{border:0!important;margin:0;padding:0}.tzl .ln .lt{border:0!important;border-radius:0!important;min-width:0;margin-left:.2em}' +
      '.tzl.ov .tzd-m::after,.tzl .tzd-m::after{display:none!important;content:none!important}.tzl .tzd-bt{position:absolute;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;columns:auto!important}';
    document.head.appendChild(s);
  }
  function render(pg, D, L, M) { // v276m: M = the side pieces {I, O, bot, MI, MO, MG, FM, ph} -> in the two margins as the print has them, what does not fit under the page
    css(); var L2 = L; try { L2 = marked(L, D); } catch (e) { L2 = L; }
    var a = render0(pg, D, L2); a.mk = L2.mk; try { pg.setAttribute('data-mk', JSON.stringify(L2.mk) + (MISS.length ? ' ' + MISS.join(',') : '')); } catch (e) {} MISS = [];
    if (M) try { side(pg, D, a, M); } catch (e) { a.sideErr = String(e); }
    return a; }
  function side(pg, D, a, M) { // v276w: the margins of the Romm page: inner (beside Rashi) .079 T — מסורת הש״ס, תורה אור, גליון הש״ס …; outer (beside Tosafos) .137 T — עין משפט נר מצוה, רבינו חננאל / רבינו נסים גאון …
    // v276w (the user 4:15 PM Nov 9 "fix a few things": nothing pushed under the page that the page can hold; the page as tall as the print):
    // 1) the print's own pieces go where the print has them; what the margins cannot hold runs on at the foot (as printed) — that sets the page height;
    // 2) the Oz Vehadar pieces fill every free place left in either margin (split at a word when only part fits) and the rest of the foot; only what is left goes in its chip under the page.
    var inner = D.amud === 'b' ? 'left' : 'right', outer = inner === 'right' ? 'left' : 'right', T = a.PW, k = a.k;
    pg.classList.add('ov'); pg.classList.toggle('ab', D.amud === 'b'); if (M.ph) pg.classList.add('ph');
    var pm = GEO.pm * T, fm = Math.max(8.6, Math.min(11, pm / 1.27)), lhm = Math.max(fm * 1.1, Math.min(pm, fm * 1.13)), CX = 0.93; // margin type: the print's pitch, set a little closer; letters 6% narrower (as the print's margin type)
    var toEl = function (h) { var d = document.createElement('div'); d.innerHTML = h || ''; return [].slice.call(d.children); };
    var isPr = function (b) { return !b.classList.contains('sd') || /גליון הש|הגהות הב/.test((b.querySelector('.h') || {}).textContent || ''); }; // גליון הש״ס / הגהות הב״ח are the print's own
    var pI = [], pO = [], xI = [], xO = [], rest = [];
    toEl(M.I).forEach(function (b) { (isPr(b) ? pI : xI).push(b); }); toEl(M.O).forEach(function (b) { (isPr(b) ? pO : xO).push(b); });
    toEl(M.bot).forEach(function (b) { var hh = (b.querySelector('.h') || {}).textContent || ''; if (!isPr(b)) xO.push(b); else if (/גליון|הגהות/.test(hh)) pI.push(b); else if (/רבינו נסים גאון|רבינו חננאל|רבינו גרשום/.test(hh)) { var s = 0; while (s < pO.length && /עין משפט|רבינו חננאל|רבינו גרשום/.test((pO[s].querySelector('.h') || {}).textContent || '')) s++; pO.splice(s, 0, b); } else pO.push(b); });
    var hOf = function (b) { return b ? (((b.querySelector && b.querySelector('.h')) || {}).textContent || (b.getAttribute && b.getAttribute('data-h')) || '') : ''; };
    var tor = function (b) { return b.classList.contains('to') || /תורה אור/.test((b.querySelector('.h') || {}).textContent || ''); };
    pI = pI.filter(function (b) { return !tor(b); }).concat(pI.filter(tor)); // v276w: תורה אור last in its margin (the print keeps it short; ours is the full verses), so גליון הש״ס stays beside the page
    var noSide = !M.I && !M.O && !M.MI && !M.MO; // the narrow phone page without margins: everything runs on under it, as before
    var mi = !noSide && (pI.length || xI.length) ? Math.round(GEO.mi * T) : 0, mo = !noSide && (pO.length || xO.length) ? Math.round(GEO.mo * T) : 0, mg = Math.round(GEO.mg * T);
    if (!noSide && !mi && xO.length > 1) mi = Math.round(GEO.mi * T); if (!noSide && !mo && xI.length > 1) mo = Math.round(GEO.mo * T); // a free margin takes the other one's Oz Vehadar pieces
    var offI = mi ? mi + mg : 0, offO = mo ? mo + mg : 0, top = a.top0, W = T + offI + offO;
    var core = pg.querySelector('.tzl-i'), w = document.createElement('div');
    w.className = 'tzl-w'; w.style.width = W + 'px'; pg.insertBefore(w, core); w.appendChild(core); core.style[inner] = offI + 'px';
    var st = 'font-size:' + fm.toFixed(2) + 'px;--pm:' + lhm.toFixed(2) + 'px;transform:scaleX(' + CX + ');';
    if (mi) w.insertAdjacentHTML('beforeend', '<div class="tzd-m mi" style="' + st + 'transform-origin:' + inner + ' top;top:' + top + 'px;' + inner + ':0;width:' + (mi / CX).toFixed(1) + 'px"></div>');
    if (mo) w.insertAdjacentHTML('beforeend', '<div class="tzd-m mo" style="' + st + 'transform-origin:' + outer + ' top;top:' + top + 'px;' + outer + ':0;width:' + (mo / CX).toFixed(1) + 'px"></div>');
    pg.style.width = W + 'px';
    var H = a.H - top, MIe = w.querySelector('.tzd-m.mi'), MOe = w.querySelector('.tzd-m.mo'), EE = { I: MIe, O: MOe };
    var fits = function (E) { return E.offsetHeight <= H + 3; };
    var addTo = function (E, b, mayCut) { if (!E) return b; E.appendChild(b); if (fits(E)) return null; var r = mayCut ? splitFit(b, E, H + 3) : ''; if (r) return toEl(r)[0]; E.removeChild(b); return b; };
    // the margin headings sit in the header row, over their margins, as printed (מסורת הש״ס / עין משפט נר מצוה) — set before the margins are filled, so their room is used
    [['mi', mi, inner, pI], ['mo', mo, outer, pO]].forEach(function (q) { if (!q[1] || !q[3].length) return; var b0 = q[3][0], h = b0.querySelector('.h'); if (!h || b0.firstElementChild !== h || !/\b(ms|em)\b/.test(b0.className)) return;
      w.insertAdjacentHTML('beforeend', '<div class="mh" style="font-size:' + (fm * 1.06).toFixed(2) + 'px;' + q[2] + ':0;width:' + q[1] + 'px">' + h.innerHTML + '</div>'); h.style.display = 'none'; });
    // 1) the print's pieces, each in its own margin, in the print's order; a piece too long runs on at the foot; a later one that cannot follow tries the other margin
    var runP = [], loose = [];
    [['I', pI], ['O', pO]].forEach(function (q) { var E = EE[q[0]], full = false; q[1].forEach(function (b) { if (!E) { loose.push(b); return; } if (full) { loose.push(b); return; } var r = addTo(E, b, true); if (r === b) { loose.push(b); full = true; } else if (r) { runP.push(r); full = true; } }); });
    loose.forEach(function (b) { var r = b; [MIe, MOe].forEach(function (E) { if (r && E) r = addTo(E, r, false); }); if (r) runP.push(r); });
    runP = runP.filter(function (b) { return !tor(b); }).concat(runP.filter(tor));
    // 2) the Oz Vehadar pieces: in their own margin while there is room, else the other margin; split at a word where only part fits (at least 4 lines)
    var xs = xI.map(function (b) { return ['I', b]; }).concat(xO.map(function (b) { return ['O', b]; })), xRest = [];
    xs.forEach(function (q, i) { q[1].setAttribute('data-ix', i); }); xs = xs.slice().sort(function (p, q) { return p[1].textContent.length - q[1].textContent.length; }); // v276w: the small pieces first, so as many as can be stand whole beside the page
    xs.forEach(function (q) { var b = q[1], order = q[0] === 'I' ? [MIe, MOe] : [MOe, MIe], r = b;
      if (b.classList.contains('sd-emf')) { var E0 = order[0]; if (E0) { E0.appendChild(b); if (!fits(E0)) E0.removeChild(b); } return; } // עין משפט המלא: only whole, beside the page, else in its chip (it is long)
      order.forEach(function (E) { if (r === b && E) r = addTo(E, b, false); });
      if (r) order.forEach(function (E) { if (r === b && E && H - E.offsetHeight > 4 * lhm + 8) r = addTo(E, b, true); });
      if (r) xRest.push(r); });
    [MIe, MOe].forEach(function (E) { if (!E) return; var sd = [].slice.call(E.children).filter(function (b) { return b.hasAttribute('data-ix'); }); sd.sort(function (p, q) { return (+p.getAttribute('data-ix')) - (+q.getAttribute('data-ix')) || (p.classList.contains('cont') ? 1 : 0) - (q.classList.contains('cont') ? 1 : 0); }); sd.forEach(function (b) { E.appendChild(b); }); }); // back in their own order
    // a side piece is set beside the line of its first mark when there is room (the print keeps each note next to its place)
    var kk = (pg.getBoundingClientRect().width / pg.offsetWidth) || 1, wt = w.getBoundingClientRect().top;
    [MIe, MOe].forEach(function (E) { if (!E) return; var bud = H - E.offsetHeight; [].forEach.call(E.querySelectorAll('.bx.sd'), function (b) { if (bud < 8) return; var f = b.querySelector('.sn[data-n]'), s = f && pg.querySelector('sup.sk[data-n="' + f.getAttribute('data-n') + '"]'); if (!s) return;
      var want = (s.getBoundingClientRect().top - wt) / kk - top - 4, cur = b.offsetTop; if (want > cur + 8) { var add = Math.min(want - cur, bud); b.style.marginTop = Math.round(add) + 'px'; bud -= add; } }); });
    var wH = Math.ceil(Math.max(a.H, MIe ? top + MIe.offsetHeight : 0, MOe ? top + MOe.offsetHeight : 0)); w.style.height = wH + 'px';
    // 3) the foot: under the page, across the whole width, in the margin type — the print's run-on first (it sets how tall the page is, at most 1.74 × its width),
    // then the Oz Vehadar pieces, down to 0.12 × the width under the main text at most (whole pieces first, the smallest first; then the rest of a split one); what does not fit stays in its chip below
    a.left = [];
    if (runP.length || xRest.length) { var BT = document.createElement('div'); BT.className = 'tzd-bt'; BT.style.cssText = st + 'transform-origin:left top;left:0;width:' + (W / CX).toFixed(1) + 'px;top:' + (wH + Math.round(0.6 * pm)) + 'px'; w.appendChild(BT);
      var cap0 = Math.max(0, 1.74 * W - wH - Math.round(0.6 * pm)), capP = 0;
      runP.forEach(function (c) { var cp = tor(c) ? cap0 : cap0 + 0.04 * W; BT.appendChild(c); if (BT.offsetHeight <= cp) return; var r = splitFit(c, BT, cp); if (!r) BT.removeChild(c); a.left.push(hOf(c) + (r ? ' (סוף)' : '')); }); // the print's own run-on may go 0.04 × the width further than the full-verse תורה אור
      capP = BT.offsetHeight; var cap1 = Math.min(cap0, Math.max(capP + lhm, a.H + 0.12 * W - wH - Math.round(0.6 * pm))); // the Oz Vehadar pieces may take the foot down to 0.12 × the width under the main text (a print page's foot), no further
      xRest.sort(function (p, q) { return (p.classList.contains('cont') ? 1 : 0) - (q.classList.contains('cont') ? 1 : 0) || p.textContent.length - q.textContent.length; });
    xRest.forEach(function (c) { BT.appendChild(c); if (BT.offsetHeight <= cap1) return; var r = (cap1 - capP > 3 * lhm) ? splitFit(c, BT, cap1) : ''; if (!r) BT.removeChild(c); else capP = cap1;
        a.left.push(hOf(c) + (r ? ' (סוף)' : '')); });
      if (!BT.children.length) w.removeChild(BT); else w.style.height = (wH + Math.round(0.6 * pm) + BT.offsetHeight) + 'px'; }
    a.W = W; a.side = { mi: MIe ? MIe.offsetHeight : 0, mo: MOe ? MOe.offsetHeight : 0, H: H, left: a.left }; try { pg.setAttribute('data-left', a.left.join('|')); } catch (e) {} return a; }
  function splitFit(b, E, maxH) { // -> html of the part of piece b that does not fit in margin E (b keeps the part that fits), or '' when b cannot be split sensibly
    var bb = b.querySelector('.bb'); if (!bb || b.classList.contains('sd-emf')) return '';
    var tw = document.createTreeWalker(bb, NodeFilter.SHOW_TEXT, null), tn, pos = []; while ((tn = tw.nextNode())) { var re = /\s+/g, m; while ((m = re.exec(tn.data))) pos.push([tn, m.index]); }
    if (pos.length < 8) return '';
    var cut = function (i) { var r = document.createRange(); r.setStart(pos[i][0], pos[i][1]); r.setEnd(bb, bb.childNodes.length); return r; };
    var lo = 0, hi = pos.length - 1, best = -1, html0 = bb.innerHTML;
    while (lo <= hi) { var mid = (lo + hi) >> 1; bb.innerHTML = html0; pos = []; tw = document.createTreeWalker(bb, NodeFilter.SHOW_TEXT, null); while ((tn = tw.nextNode())) { var re2 = /\s+/g, m2; while ((m2 = re2.exec(tn.data))) pos.push([tn, m2.index]); }
      cut(mid).deleteContents(); if (E.offsetHeight <= maxH) { best = mid; lo = mid + 1; } else hi = mid - 1; }
    bb.innerHTML = html0; if (best < 4) return '';
    pos = []; tw = document.createTreeWalker(bb, NodeFilter.SHOW_TEXT, null); while ((tn = tw.nextNode())) { var re3 = /\s+/g, m3; while ((m3 = re3.exec(tn.data))) pos.push([tn, m3.index]); }
    var frag = cut(best).extractContents(), d = document.createElement('div'); d.className = b.className + ' cont'; d.setAttribute('data-h', ((b.querySelector('.h') || {}).textContent || b.getAttribute('data-h') || '').replace(/\s+/g, ' ')); var d2 = document.createElement('div'); d2.className = 'bb'; d2.appendChild(frag); d.appendChild(d2);
    bb.insertAdjacentHTML('beforeend', ''); return d.outerHTML; }
  function render0(pg, D, L) { css(); return pass(pg, D, L); }
  function pct(a, p, dv) { var b = a.slice().sort(function (x, y) { return x - y; }); return b.length ? b[Math.min(b.length - 1, Math.floor(b.length * p))] : dv; }
  function pass(pg, D, L) {
    var inner = D.amud === 'b' ? 'L' : 'R'; // Rashi on the inner side: amud a = right, amud b = left
    // 1) measure every printed line at its natural width (base sizes)
    pg.className = 'tzd-pg tzl'; pg.style.width = '2400px'; pg.style.setProperty('--kg', '1'); pg.style.setProperty('--kc', '1');
    var all = [], mk = function (l, k, col) { var e = { l: l, k: k, col: col }; all.push(e); return e; };
    var G = L.g.map(function (l) { return mk(l, 'g', 'g'); }), R = L.r.map(function (l) { return mk(l, 'c', 'r'); }), T = L.t.map(function (l) { return mk(l, 'c', 't'); });
    pg.innerHTML = '<div class="tzl-i">' + all.map(function (e, i) { return '<div class="l l' + e.k + '" style="top:' + (i * 3) + 'px;right:0"><span class="x">' + runs(e.l) + '</span></div>'; }).join('') + '</div>';
    var sp = pg.querySelectorAll('.l>span.x'); for (var i = 0; i < all.length; i++) all[i].w = sp[i].getBoundingClientRect().width;
    // 2) the shape of each column, from the line lengths (wide over the Gemara / narrow beside it / half or whole width under it)
    var cl = R.concat(T).map(function (e) { return len(e.l); }), n0 = med(cl, 16, 44, 30), g0 = med(G.map(function (e) { return len(e.l); }), 20, 46, 34);
    var sr = shape(L.r, n0), st = shape(L.t, n0), sg = gshape(L.g, g0);
    R.forEach(function (e, i) { e.s = sr[i]; }); T.forEach(function (e, i) { e.s = st[i]; }); G.forEach(function (e, i) { e.s = sg[i]; });
    // 3) the width T of the three columns and the two type sizes, so that the typical narrow line fills its printed column (65th percentile: few lines need a squeeze)
    var nat = function (a, s, n) { return a.filter(function (e) { return e.s === s && len(e.l) > 0.8 * n; }).map(function (e) { return e.w; }); };
    var wc = pct(nat(R.concat(T), 'N', n0), 0.65, 150), wgN = pct(nat(G, 'N', g0), 0.65, 270);
    var Tc = wc / GEO.cw, Tg = wgN / GEO.gw, TW = Math.round(Math.max(480, Math.min(760, Math.sqrt(Tc * Tg))));
    var kc = Math.max(0.88, Math.min(1.22, TW * GEO.cw / wc)), kg = Math.max(0.8, Math.min(1.1, TW * GEO.gw / wgN));
    pg.style.setProperty('--kc', kc.toFixed(4)); pg.style.setProperty('--kg', kg.toFixed(4));
    for (i = 0; i < all.length; i++) all[i].w = sp[i].getBoundingClientRect().width; // measured again in the page's own sizes
    var cw = GEO.cw * TW, gw = GEO.gw * TW, gap = (TW - 2 * cw - gw) / 2, half = (TW - GEO.hg * TW) / 2;
    var pc = GEO.pc * TW, pgm = GEO.pg * TW, HEAD_ = Math.round(GEO.hd * TW);
    // x ranges [left, right]
    var xs = { R: inner === 'R' ? [TW - cw, TW] : [0, cw], T: inner === 'R' ? [0, cw] : [TW - cw, TW] };
    var xg = [cw + gap, cw + gap + gw], xh = { R: inner === 'R' ? [TW - half, TW] : [0, half], T: inner === 'R' ? [0, half] : [TW - half, TW] }, xf = [0, TW];
    // 4) vertical: every column on its own fixed line pitch, as printed — top band (wide over the Gemara), beside it (narrow), under it (half / whole width)
    var pick = function (a, s) { return a.filter(function (e) { return e.s === s; }); };
    var topOf = function (a) { var o = []; for (var i = 0; i < a.length && a[i].s !== 'N'; i++) { if (a.slice(i).some(function (e) { return e.s === 'N'; })) o.push(a[i]); else break; } return o; };
    var tR = topOf(R), tT = topOf(T); if (!R.some(function (e) { return e.s === 'N'; })) tR = []; if (!T.some(function (e) { return e.s === 'N'; })) tT = [];
    var nR = pick(R, 'N'), nT = pick(T, 'N'), bR = R.filter(function (e) { return tR.indexOf(e) < 0 && e.s !== 'N'; }), bT = T.filter(function (e) { return tT.indexOf(e) < 0 && e.s !== 'N'; });
    var out = [], put = function (e, x0, x1, yy, h) { e.x0 = x0; e.x1 = x1; e.y = yy; e.h = h; out.push(e); };
    var y0 = HEAD_, y = y0;
    [tR, tT].forEach(function (a) { a.filter(function (e) { return e.s === 'F'; }).forEach(function (e) { put(e, 0, TW, y, pc); y += pc; }); });
    var hR = tR.filter(function (e) { return e.s !== 'F'; }), hT = tT.filter(function (e) { return e.s !== 'F'; });
    hR.forEach(function (e, i) { put(e, xh.R[0], xh.R[1], y + i * pc, pc); }); hT.forEach(function (e, i) { put(e, xh.T[0], xh.T[1], y + i * pc, pc); });
    var yR0 = y + hR.length * pc, yT0 = y + hT.length * pc, yG0 = y + Math.max(hR.length, hT.length) * pc + (hR.length || hT.length ? 0.3 * pc : 0);
    var gN = pick(G, 'N'), gW = pick(G, 'W'), gF = pick(G, 'F');
    var first = D.daf == 2 && D.amud !== 'b', dropH = L.drop ? (first ? 8.4 : 3.4) * pgm : 0, dropF = L.drop ? (first ? 2.35 : 1.7) * pgm : 0;
    var sSide = nR.length <= nT.length ? 'R' : 'T', oSide = sSide === 'R' ? 'T' : 'R', nS = sSide === 'R' ? nR : nT, nO = sSide === 'R' ? nT : nR;
    var yS0 = sSide === 'R' ? yR0 : yT0, yO0 = sSide === 'R' ? yT0 : yR0, bS = sSide === 'R' ? bR : bT, bO = sSide === 'R' ? bT : bR;
    // the Gemara pitch: the Gemara block ends where the commentaries turn (print rule); within 12% of the measured pitch
    var eq = []; if (gW.length) { eq.push([gN.length, yS0 + nS.length * pc - yG0 - dropH]); if (bO.length) eq.push([gN.length + gW.length, yO0 + nO.length * pc - yG0 - dropH]); }
    else { if (bS.length) eq.push([gN.length, yS0 + nS.length * pc - yG0 - dropH]); if (bO.length) eq.push([gN.length, yO0 + nO.length * pc - yG0 - dropH]); }
    var num = 0, den = 0; eq.forEach(function (q) { if (q[0] > 0) { num += q[0] * q[1]; den += q[0] * q[0]; } });
    var pG = den ? num / den : pgm; pG = Math.max(0.88 * pgm, Math.min(1.12 * pgm, pG));
    var lhG = Math.min(pgm, pG), yGe = yG0 + dropH + gN.length * pG; // end of the narrow Gemara
    // each commentary beside the Gemara: its own pitch, stretched a little (≤ 5%) to meet the Gemara where it goes on under it
    var colN = function (a, ya, end) { var p = pc; if (end && a.length) p = Math.max(0.96 * pc, Math.min(1.05 * pc, (end - ya) / a.length)); a.forEach(function (e, i) { put(e, 0, 0, ya + i * p, Math.min(pc, p)); }); return a.length ? ya + a.length * p : ya; };
    var eS = colN(nS, yS0, bS.length ? yGe + (gW.length ? 0 : 0) : 0), xsS = xs[sSide], xsO = xs[oSide];
    nS.forEach(function (e) { e.x0 = xsS[0]; e.x1 = xsS[1]; });
    var gWy = Math.max(yGe, gW.length ? eS + 0.25 * pc : yGe), yGw = gWy + gW.length * pG;
    var eO = colN(nO, yO0, bO.length ? (gW.length ? yGw : yGe) : 0); nO.forEach(function (e) { e.x0 = xsO[0]; e.x1 = xsO[1]; });
    if (L.drop) { var dd = { l: L.drop, k: 'd', fs: dropF }; dd.x0 = xg[0]; dd.x1 = xg[1]; dd.y = yG0 + (dropH - dropF * 1.05) / 2; dd.h = dropH; out.push(dd); }
    gN.forEach(function (e, i) { put(e, xg[0], xg[1], yG0 + dropH + i * pG, lhG); });
    var xw = sSide === 'R' ? (inner === 'R' ? [xg[0], TW] : [0, xg[1]]) : (inner === 'R' ? [0, xg[1]] : [xg[0], TW]);
    gW.forEach(function (e, i) { put(e, xw[0], xw[1], gWy + i * pG, lhG); });
    var gEnd = gW.length ? yGw : yGe, yF = Math.max(gEnd, eS, eO) + (gF.length ? 0.25 * pc : 0);
    gF.forEach(function (e, i) { put(e, 0, TW, yF + i * pG, lhG); }); if (gF.length) gEnd = yF + gF.length * pG;
    // under the Gemara: the half columns side by side, then the whole-width lines
    var gap2 = 0.3 * pc, yB = Math.max(gEnd + gap2, Math.min(eS, eO)), yBR, yBT;
    var bhR = bR.filter(function (e) { return e.s === 'H'; }), bhT = bT.filter(function (e) { return e.s === 'H'; }), bfR = bR.filter(function (e) { return e.s === 'F'; }), bfT = bT.filter(function (e) { return e.s === 'F'; });
    var eR_ = sSide === 'R' ? eS : eO, eT_ = sSide === 'R' ? eO : eS;
    yBR = Math.max(gEnd + gap2, eR_); yBT = Math.max(gEnd + gap2, eT_);
    bhR.forEach(function (e, i) { put(e, xh.R[0], xh.R[1], yBR + i * pc, pc); }); bhT.forEach(function (e, i) { put(e, xh.T[0], xh.T[1], yBT + i * pc, pc); });
    y = Math.max(gEnd, eS, eO, yBR + bhR.length * pc, yBT + bhT.length * pc) + (bfR.length || bfT.length ? 0.1 * pc : 0);
    bfR.concat(bfT).forEach(function (e) { put(e, 0, TW, y, pc); y += pc; });
    // catchwords: under the last line of each column, at its left end
    // catchwords (the first word of the next amud): one row at the foot of the page, each under its own column, at the column's left end — as printed
    var cws = [], lastE = function (col) { var a = out.filter(function (e) { return e.col === col; }); return a.length ? a[a.length - 1] : null; };
    [['g', L.cg], ['r', L.cr], ['t', L.ct]].forEach(function (q) { if (!q[1]) return; var le = lastE(q[0]); if (!le) return; cws.push({ l: q[1], x0: le.x0, x1: le.x1, y: y + 0.05 * pc, k: q[0] === 'g' ? 'g' : 'c' }); });
    if (cws.length) { cws.sort(function (a, b) { return a.x0 - b.x0; }); for (var ci = 1; ci < cws.length; ci++) if (cws[ci].x0 < cws[ci - 1].x0 + 60) cws[ci].x0 = Math.min(cws[ci - 1].x0 + 60, cws[ci].x1 - 40); }
    var H = Math.ceil(y + (cws.length ? pc * 1.1 : 0) + 2);
    // 5) draw: each printed line fitted into its column — word spacing to fill, a slight squeeze if it is longer; never wrapped
    var hs = Math.round(pc * 1.05), hd = '<span class="p" style="font-size:' + hs + 'px">' + esc(D.per && D.per.he ? D.per.he : '') + '</span><span class="m" style="font-size:' + Math.round(hs * 1.1) + 'px">' + esc(D.he || '') + '</span><span class="d" style="font-size:' + Math.round(hs * 1.15) + 'px">' + esc(dafT(D)) + '</span>';
    var html = '<div class="hd" style="left:0;width:' + TW + 'px;height:' + HEAD_ + 'px;line-height:' + HEAD_ + 'px">' + (inner === 'R' ? hd : hd) + '</div>';
    // v276w: the word space of each column: the median of what its full lines need (in em), so all its lines get the same space
    var EXS = { g: 0, r: 0, t: 0 };
    out.forEach(function (e) { if (e.k !== 'd') e.n = e.l.reduce(function (a, r) { return a + (r.c === 'k' ? 0 : (r.t.match(/ /g) || []).length); }, 0); });
    ['g', 'r', 't'].forEach(function (c) { var fz = c === 'g' ? FG * kg : FC * kc, v = out.filter(function (e) { return e.col === c && e.k !== 'd' && e.n && e.w > 0.72 * (e.x1 - e.x0) && e.w <= (e.x1 - e.x0) && e !== lastOf(e, out); })
      .map(function (e) { return ((e.x1 - e.x0) - e.w) / e.n / fz; }).sort(function (a, b) { return a - b; }); EXS[c] = v.length ? Math.max(0, Math.min(0.03, v[v.length >> 1])) : 0.12; });
    var fits = [];
    out.forEach(function (e) {
      var W = e.x1 - e.x0;
      if (e.k === 'd') { html += '<div class="dr" style="left:' + e.x0.toFixed(1) + 'px;width:' + W.toFixed(1) + 'px;top:' + e.y.toFixed(1) + 'px;font-size:' + e.fs.toFixed(1) + 'px">' + runs(e.l) + '</div>'; return; }
      var fz = e.k === 'g' ? FG * kg : FC * kc, n = e.n, last = e === lastOf(e, out), sc = 1, ws = 0;
      // v276w (the user 4:15 PM "fix a few things"): every printed line set evenly, as in print — the same word space all down a column (its median), the line's own
      // difference taken by a slight horizontal scale of the letters (0.93–1.05, a little more for a short line); a line that is longer is squeezed (never wrapped)
      if (n && !last && e.w > 0.62 * W) { var s1 = W / (e.w + n * EXS[e.col] * fz); s1 = Math.max(0.9, Math.min(1.1, s1)); ws = (W / s1 - e.w) / n;
        if (ws > 0.3 * fz) { ws = 0.3 * fz; s1 = Math.min(1.12, W / (e.w + n * ws)); }
        if (ws < -0.1 * fz) { ws = -0.1 * fz; s1 = W / (e.w + n * ws); }
        sc = s1; }
      else if (e.w > W) sc = W / e.w;
      fits.push(sc);
      html += '<div class="l l' + e.k + '" style="left:' + e.x0.toFixed(1) + 'px;width:' + W.toFixed(1) + 'px;top:' + e.y.toFixed(1) + 'px;height:' + e.h.toFixed(1) + 'px;line-height:' + e.h.toFixed(1) + 'px' + (ws ? ';word-spacing:' + ws.toFixed(2) + 'px' : '') + '"><span class="x"' + (sc !== 1 ? ' style="transform:scaleX(' + sc.toFixed(4) + ')"' : '') + '>' + runs(e.l) + '</span></div>';
    });
    cws.forEach(function (c) { html += '<div class="cw ' + c.k + '" style="left:' + c.x0.toFixed(1) + 'px;width:' + (c.x1 - c.x0).toFixed(1) + 'px;top:' + c.y.toFixed(1) + 'px;font-size:' + ((c.k === 'g' ? FG * kg * 0.8 : FC * kc)).toFixed(1) + 'px"><span>' + runs(c.l) + '</span></div>'; });
    pg.style.width = TW + 'px';
    var bdT = yG0, bdH = Math.max(10, gEnd - yG0);
    pg.innerHTML = '<div class="tzl-i" style="width:' + TW + 'px;height:' + H + 'px">' + html + '<div class="tzd-bd" style="position:absolute;left:' + xg[0] + 'px;width:' + gw + 'px;top:' + bdT + 'px;height:' + bdH + 'px;pointer-events:none"></div></div>';
    fits.sort(function (a, b) { return a - b; });
    return { lines: out.length, minScale: fits.length ? +fits[0].toFixed(3) : 1, PW: TW, H: H, k: kc, kg: kg, top0: HEAD_, pG: +(pG / pgm).toFixed(3), exs: EXS, shape: { r: sr.join(''), t: st.join(''), g: sg.join('') } };
  }
  function lastOf(e, out) { var a = out.filter(function (x) { return x.col === e.col; }); return a[a.length - 1]; }
  function dafT(D) { return heb(D.daf) + (D.amud === 'b' ? ':' : '.'); }
  function heb(n) { var o = '', h = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    n = +n; for (var i = 0; i < h.length; i++) { while (n >= h[i][0]) { if (n === 15) { o += 'טו'; n = 0; break; } if (n === 16) { o += 'טז'; n = 0; break; } o += h[i][1]; n -= h[i][0]; } } return o; }
  window.TzLine = { get: get, render: render, prep: prep, lines: lines };
})();
