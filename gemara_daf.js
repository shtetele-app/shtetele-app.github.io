/* gemara_daf.js — שטעטל: the real Vilna Shas page (צורת הדף) for every amud, plus a full-screen reader.
 * Source: Vilna Shas scans (e-daf.com, mirrored at www.dafyomi.org/edafnew), served same-origin through the
 * app's Worker route /api/tz (already live). 40 masechtos, 5,407 amudim, JPEG 1024 px wide, ~190-270 KB each.
 *
 * API (window.GemaraDaf):
 *   SHAS                       [[sefariaName, hebrew, sourceFolder, firstAmud, lastAmud], ...] in Shas order
 *   urlFor(m, daf, amud, opt)  -> '/api/tz?m=Berakhot&d=2&a=a'  (opt.direct=true -> the source URL itself)
 *   inRange(m, daf, amud)      -> true/false
 *   step(m, daf, amud, dir)    -> {m, daf, amud} next (dir=+1) / previous (dir=-1), crossing masechtos; null at the ends
 *   label(m, daf, amud)        -> 'ברכות ב. ' style label: 'ברכות דף ב ע״א'
 *   heNum(n)                   -> 'ב', 'טו', 'קנז'
 *   open(m, daf, amud, opt)    -> opens the full-screen reader; opt: {direct, history:false (skip its own pushState), onClose(pos), onChange(pos)}; returns {close, go, pos}
 * The reader: RTL, pinch-zoom (own gesture code — works even with user-scalable=no), double-tap zoom, pan when zoomed,
 * swipe to next/previous amud at normal size (Hebrew book direction: finger moves to the RIGHT = next amud),
 * buttons for amud / daf / masechta, preloads the neighbours, Yiddish error text, Back button closes it.
 */
(function () {
  'use strict';
  var SHAS = [["Berakhot", "ברכות", "Berachos", "2a", "64a"],
    ["Shabbat", "שבת", "Shabbos", "2a", "157b"],
    ["Eruvin", "עירובין", "Eruvin", "2a", "105a"],
    ["Pesachim", "פסחים", "Pesachim", "2a", "121b"],
    ["Shekalim", "שקלים", "Shekalim", "2a", "22b"],
    ["Yoma", "יומא", "Yoma", "2a", "88a"],
    ["Sukkah", "סוכה", "Sukah", "2a", "56b"],
    ["Beitzah", "ביצה", "Beitzah", "2a", "40b"],
    ["Rosh Hashanah", "ראש השנה", "Rosh Hashanah", "2a", "35a"],
    ["Taanit", "תענית", "Ta'anis", "2a", "31a"],
    ["Megillah", "מגילה", "Megilah", "2a", "32a"],
    ["Moed Katan", "מועד קטן", "Moed Katan", "2a", "29a"],
    ["Chagigah", "חגיגה", "Chagigah", "2a", "27a"],
    ["Yevamot", "יבמות", "Yevamos", "2a", "122b"],
    ["Ketubot", "כתובות", "Kesuvos", "2a", "112b"],
    ["Nedarim", "נדרים", "Nedarim", "2a", "91b"],
    ["Nazir", "נזיר", "Nazir", "2a", "66b"],
    ["Sotah", "סוטה", "Sotah", "2a", "49b"],
    ["Gittin", "גיטין", "Gitin", "2a", "90b"],
    ["Kiddushin", "קידושין", "Kidushin", "2a", "82b"],
    ["Bava Kamma", "בבא קמא", "Bava Kama", "2a", "119b"],
    ["Bava Metzia", "בבא מציעא", "Bava Metzia", "2a", "119a"],
    ["Bava Batra", "בבא בתרא", "Bava Basra", "2a", "176b"],
    ["Sanhedrin", "סנהדרין", "Sanhedrin", "2a", "113b"],
    ["Makkot", "מכות", "Makos", "2a", "24b"],
    ["Shevuot", "שבועות", "Shevuos", "2a", "49b"],
    ["Avodah Zarah", "עבודה זרה", "Avodah Zarah", "2a", "76b"],
    ["Horayot", "הוריות", "Horayos", "2a", "14a"],
    ["Zevachim", "זבחים", "Zevachim", "2a", "120b"],
    ["Menachot", "מנחות", "Menachos", "2a", "110a"],
    ["Chullin", "חולין", "Chulin", "2a", "142a"],
    ["Bekhorot", "בכורות", "Bechoros", "2a", "61a"],
    ["Arakhin", "ערכין", "Erchin", "2a", "34a"],
    ["Temurah", "תמורה", "Temurah", "2a", "34a"],
    ["Keritot", "כריתות", "Kerisus", "2a", "28b"],
    ["Meilah", "מעילה", "Me'ilah etc", "2a", "22a"],
    ["Kinnim", "קינים", "Me'ilah etc", "22a", "25a"],
    ["Tamid", "תמיד", "Me'ilah etc", "25b", "33b"],
    ["Middot", "מדות", "Me'ilah etc", "34a", "37b"],
    ["Niddah", "נדה", "Nidah", "2a", "73a"]];
  var BY = {}; SHAS.forEach(function (r) { BY[r[0]] = r; });
  // v244 (the user Nov 8 5:34 PM "I don't want it to look like a picture … type it up"): צורת הדף and ⛶ גרויס show the TYPED daf (tzdaf_typed.js). false = the old scan picture again.
  var TYPED = true;
  var SRC = 'https://www.dafyomi.org/edafnew/';
  function idx(ref) { var d = parseInt(ref, 10), a = /b$/.test(ref) ? 1 : 0; return d * 2 + a; }
  function ref2(i) { return { daf: i >> 1, amud: (i & 1) ? 'b' : 'a' }; }
  function inRange(m, daf, amud) { var r = BY[m]; if (!r) return false; var i = daf * 2 + (amud === 'b' ? 1 : 0); return i >= idx(r[3]) && i <= idx(r[4]); }
  // v241 (the user Nov 8 3:56 PM "a more updated version"): the clear Romm Vilna page from Sefaria (1530 px, public domain) first; the old e-daf scan only where Sefaria has none
  var SEF = 'https://manuscripts.sefaria.org/vilna-romm/';
  var NOSEF = { Shekalim: 1, Kinnim: 1, Middot: 1, Niddah: 1 };
  // these few Sefaria scans are 4000+ px / 2-3 MB: the phone gets them made smaller (1600 px) by the free wsrv.nl image cache; the full scan is next in line
  var BIG = { Bekhorot: 1, Makkot: 1, 'Shabbat 59a': 1, 'Shabbat 59b': 1, 'Shabbat 60a': 1, 'Shabbat 60b': 1, 'Sanhedrin 2a': 1, 'Sanhedrin 2b': 1 };
  function urlFor(m, daf, amud, opt) {
    amud = amud === 'b' ? 'b' : 'a'; daf = parseInt(daf, 10);
    if (!inRange(m, daf, amud)) return null;
    if (opt && opt.direct) return SRC + encodeURIComponent(BY[m][2]) + '/' + daf + amud + '.jpg';
    if (!(opt && opt.old) && !NOSEF[m]) {
      var s = SEF + m.replace(/ /g, '_') + '_' + daf + amud + '.jpg';
      if (!(opt && opt.full) && (BIG[m] || BIG[m + ' ' + daf + amud])) return 'https://wsrv.nl/?url=' + encodeURIComponent(s.replace('https://', '')) + '&w=1600&q=78';
      return s;
    }
    return '/api/tz?m=' + encodeURIComponent(m) + '&d=' + daf + '&a=' + amud;
  }
  function chain(m, daf, amud) { var o = []; [null, { full: 1 }, { old: 1 }].forEach(function (x) { var u = urlFor(m, daf, amud, x); if (u && o.indexOf(u) < 0) o.push(u); }); return o; }
  function step(m, daf, amud, dir) {
    var r = BY[m]; if (!r) return null; var i = daf * 2 + (amud === 'b' ? 1 : 0) + dir;
    if (i >= idx(r[3]) && i <= idx(r[4])) { var p = ref2(i); return { m: m, daf: p.daf, amud: p.amud }; }
    var k = SHAS.indexOf(r) + dir; if (k < 0 || k >= SHAS.length) return null;
    var n = SHAS[k], q = ref2(idx(dir > 0 ? n[3] : n[4])); return { m: n[0], daf: q.daf, amud: q.amud };
  }
  function heNum(n) {
    var o = '', H = ['', 'ק', 'ר', 'ש', 'ת'], T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], U = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    while (n >= 400) { o += 'ת'; n -= 400; } if (n >= 100) { o += H[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) return o + 'טו'; if (n === 16) return o + 'טז';
    return o + T[Math.floor(n / 10)] + U[n % 10];
  }
  function label(m, daf, amud) { var r = BY[m]; return (r ? r[1] : m) + ' דף ' + heNum(daf) + ' ' + (amud === 'b' ? 'ע״ב' : 'ע״א'); }
  function count() { return SHAS.reduce(function (s, r) { return s + idx(r[4]) - idx(r[3]) + 1; }, 0); }

  var CSS = '.gdv{position:fixed;inset:0;z-index:9999;background:#f4f1ea;display:flex;flex-direction:column;direction:rtl;font-family:Heebo,Assistant,system-ui,sans-serif;color:#1d2433;-webkit-user-select:none;user-select:none}' +
    '.gdv-top{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#fff;border-bottom:1px solid #e3ddd0;box-shadow:0 1px 6px rgba(0,0,0,.05)}' +
    '.gdv-x{border:1px solid #d9d2c3;background:#fff;border-radius:10px;padding:7px 10px;font:600 14px Heebo,sans-serif;color:#1d2433}' +
    '.gdv-t{flex:1;text-align:center;font:700 18px "Frank Ruhl Libre",serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.gdv-t small{display:block;font:500 11px Heebo,sans-serif;color:#7a7263;margin-top:1px}' +
    '.gdv-stage{flex:1;position:relative;overflow:hidden;touch-action:none;background:#e9e4d8}' +
    '.gdv-img{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;max-width:none;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.18)}' +
    '.gdv-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;font-size:15px;color:#6b6457}' +
    '.gdv-spin{width:34px;height:34px;border:3px solid #d8d0bf;border-top-color:#1f3a68;border-radius:50%;animation:gdvs .8s linear infinite}@keyframes gdvs{to{transform:rotate(360deg)}}' +
    '.gdv-bot{display:flex;align-items:center;gap:6px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e3ddd0}' +
    '.gdv-b{flex:0 0 auto;border:1px solid #d9d2c3;background:#fff;border-radius:10px;min-width:42px;height:40px;font:600 15px Heebo,sans-serif;color:#1d2433}' +
    '.gdv-b:active{background:#f0ebe0}.gdv-b[disabled]{opacity:.35}' +
    '.gdv-sel{flex:1;min-width:0;height:40px;border:1px solid #d9d2c3;border-radius:10px;background:#fff;font:600 14px Heebo,sans-serif;color:#1d2433;padding:0 6px;direction:rtl}' +
    '.gdv-am{display:flex;border:1px solid #d9d2c3;border-radius:10px;overflow:hidden}.gdv-am button{border:0;background:#fff;height:38px;padding:0 10px;font:600 14px Heebo,sans-serif;color:#1d2433}.gdv-am button.on{background:#1f3a68;color:#fff}' +
    '.gdv-hint{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(29,36,51,.82);color:#fff;font-size:12px;padding:6px 12px;border-radius:20px;pointer-events:none;transition:opacity .6s;white-space:nowrap}';

  function open(m, daf, amud, opt) {
    opt = opt || {};
    if (TYPED && window.TypedDaf && inRange(m, daf, amud)) return window.TypedDaf.open(m, daf, amud, opt);
    if (!document.getElementById('gdv-css')) { var st = document.createElement('style'); st.id = 'gdv-css'; st.textContent = CSS; document.head.appendChild(st); }
    if (!inRange(m, daf, amud)) { var r0 = BY[m] || SHAS[0]; m = r0[0]; var p0 = ref2(idx(r0[3])); daf = p0.daf; amud = p0.amud; }
    var pos = { m: m, daf: +daf, amud: amud === 'b' ? 'b' : 'a' };
    var el = document.createElement('div'); el.className = 'gdv'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="gdv-top"><button class="gdv-x" data-g="x">‹ צוריק</button><div class="gdv-t"></div><select class="gdv-sel" data-g="m" style="flex:0 0 108px"></select></div>' +
      '<div class="gdv-stage"><div class="gdv-msg"><div class="gdv-spin"></div></div><img class="gdv-img" alt="" draggable="false"><div class="gdv-hint">צוויי פינגער — גרעסער · סווייפט — ווייטער</div></div>' +
      '<div class="gdv-bot"><button class="gdv-b" data-g="prev" aria-label="פריערדיגער עמוד">›</button><div class="gdv-am"><button data-g="a">ע״א</button><button data-g="b">ע״ב</button></div><select class="gdv-sel" data-g="d"></select><button class="gdv-b" data-g="next" aria-label="נעקסטער עמוד">‹</button></div>';
    document.body.appendChild(el);
    var stage = el.querySelector('.gdv-stage'), img = el.querySelector('.gdv-img'), msg = el.querySelector('.gdv-msg'), title = el.querySelector('.gdv-t');
    var selM = el.querySelector('[data-g=m]'), selD = el.querySelector('[data-g=d]'), hint = el.querySelector('.gdv-hint');
    selM.innerHTML = SHAS.map(function (r) { return '<option value="' + r[0] + '">' + r[1] + '</option>'; }).join('');
    setTimeout(function () { hint.style.opacity = '0'; }, 2600);
    var prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    // history: the phone's Back closes the reader
    var pushed = false; if (opt.history !== false) try { history.pushState({ gdv: 1 }, ''); pushed = true; } catch (e) {}
    function onPop() { close(true); }
    window.addEventListener('popstate', onPop);

    // ---- view transform ----
    var S = 1, X = 0, Y = 0, base = 1, natW = 1024, natH = 1600;
    function fit() { var w = stage.clientWidth, h = stage.clientHeight; base = w / natW; S = 1; X = 0; Y = 0; apply(); }
    function clamp() {
      var w = stage.clientWidth, h = stage.clientHeight, iw = natW * base * S, ih = natH * base * S;
      X = iw <= w ? (w - iw) / 2 : Math.min(0, Math.max(w - iw, X));
      Y = ih <= h ? 0 : Math.min(0, Math.max(h - ih, Y));
    }
    function apply() { clamp(); img.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + (base * S) + ')'; }
    function zoomAt(ns, cx, cy) { ns = Math.max(1, Math.min(6, ns)); var k = ns / S; X = cx - (cx - X) * k; Y = cy - (cy - Y) * k; S = ns; apply(); }

    // ---- loading ----
    var seq = 0;
    function show() {
      var my = ++seq, r = BY[pos.m];
      title.innerHTML = r[1] + ' ' + heNum(pos.daf) + (pos.amud === 'b' ? ':' : '.') + '<small>דף ' + heNum(pos.daf) + ' ' + (pos.amud === 'b' ? 'עמוד ב' : 'עמוד א') + '</small>';
      selM.value = pos.m;
      var a = idx(r[3]), b = idx(r[4]), opts = '';
      for (var d = a >> 1; d <= b >> 1; d++) opts += '<option value="' + d + '">דף ' + heNum(d) + '</option>';
      selD.innerHTML = opts; selD.value = pos.daf;
      el.querySelector('[data-g=a]').className = pos.amud === 'a' ? 'on' : ''; el.querySelector('[data-g=b]').className = pos.amud === 'b' ? 'on' : '';
      el.querySelector('[data-g=a]').disabled = !inRange(pos.m, pos.daf, 'a'); el.querySelector('[data-g=b]').disabled = !inRange(pos.m, pos.daf, 'b');
      el.querySelector('[data-g=next]').disabled = !step(pos.m, pos.daf, pos.amud, 1); el.querySelector('[data-g=prev]').disabled = !step(pos.m, pos.daf, pos.amud, -1);
      msg.innerHTML = '<div class="gdv-spin"></div>'; msg.style.display = ''; img.style.visibility = 'hidden';
      var u = urlFor(pos.m, pos.daf, pos.amud, opt), pre = new Image();
      pre.onload = function () { if (my !== seq) return; natW = pre.naturalWidth || 1024; natH = pre.naturalHeight || 1600; img.src = u; img.style.width = natW + 'px'; img.style.height = natH + 'px'; fit(); img.style.visibility = ''; msg.style.display = 'none'; preload(); };
      pre.onerror = function () { if (my !== seq) return; var C = chain(pos.m, pos.daf, pos.amud), k = C.indexOf(u); if (k >= 0 && k + 1 < C.length) { u = C[k + 1]; pre.src = u; return; } msg.innerHTML = 'דער בלאט איז יעצט נישט צו באקומען.<br>פרובירט נאכאמאל שפעטער.'; };
      pre.src = u;
      if (opt.onChange) try { opt.onChange({ m: pos.m, daf: pos.daf, amud: pos.amud }); } catch (e) {}
    }
    function preload() { [1, -1, 2].forEach(function (d) { var p = step(pos.m, pos.daf, pos.amud, d > 1 ? 1 : d); if (d === 2 && p) p = step(p.m, p.daf, p.amud, 1); if (p) { var i = new Image(); i.src = urlFor(p.m, p.daf, p.amud, opt); } }); }
    function go(m2, d2, a2) { if (!inRange(m2, d2, a2)) { a2 = a2 === 'a' ? 'b' : 'a'; if (!inRange(m2, d2, a2)) return; } pos = { m: m2, daf: +d2, amud: a2 }; show(); }
    function move(dir) { var p = step(pos.m, pos.daf, pos.amud, dir); if (p) go(p.m, p.daf, p.amud); }

    // ---- gestures: pinch, pan, double-tap, swipe ----
    var pts = {}, g = null, lastTap = 0;
    function list() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function rel(e) { var b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    stage.addEventListener('pointerdown', function (e) {
      stage.setPointerCapture && stage.setPointerCapture(e.pointerId); pts[e.pointerId] = rel(e); var L = list();
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, X0: X, Y0: Y, t0: Date.now(), moved: 0 };
      else if (L.length === 2) { var dx = L[0].x - L[1].x, dy = L[0].y - L[1].y; g = { t: 'pinch', d0: Math.hypot(dx, dy) || 1, S0: S, cx: (L[0].x + L[1].x) / 2, cy: (L[0].y + L[1].y) / 2, X0: X, Y0: Y }; }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g) return; pts[e.pointerId] = rel(e); var L = list();
      if (g.t === 'pinch' && L.length >= 2) {
        var dx = L[0].x - L[1].x, dy = L[0].y - L[1].y, ns = Math.max(1, Math.min(6, g.S0 * Math.hypot(dx, dy) / g.d0)), cx = (L[0].x + L[1].x) / 2, cy = (L[0].y + L[1].y) / 2, k = ns / g.S0;
        S = ns; X = cx - (g.cx - g.X0) * k; Y = cy - (g.cy - g.Y0) * k; apply();
      } else if (g.t === 'pan' && L.length === 1) {
        var mx = L[0].x - g.x0, my = L[0].y - g.y0; g.moved = Math.max(g.moved, Math.abs(mx) + Math.abs(my));
        if (S > 1.01) { X = g.X0 + mx; Y = g.Y0 + my; apply(); }
        else { Y = g.Y0 + my; X = g.X0; apply(); img.style.transform += ' translateX(' + (mx / (base * S)) * 0.35 + 'px)'; g.mx = mx; g.my = my; }
      }
    });
    function up(e) {
      if (!pts[e.pointerId]) return; delete pts[e.pointerId]; var L = list();
      if (g && g.t === 'pan' && L.length === 0) {
        var dt = Date.now() - g.t0;
        if (S <= 1.01 && g.mx && Math.abs(g.mx) > 60 && Math.abs(g.mx) > Math.abs(g.my || 0) * 1.4) { move(g.mx > 0 ? 1 : -1); g = null; return; }
        apply();
        if (g.moved < 10 && dt < 300) { var now = Date.now(), p = rel(e); if (now - lastTap < 320) { zoomAt(S > 1.5 ? 1 : 2.6, p.x, p.y); lastTap = 0; } else lastTap = now; }
      }
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, X0: X, Y0: Y, t0: Date.now(), moved: 99 }; else if (!L.length) g = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) { e.preventDefault(); var p = rel(e); if (e.ctrlKey) zoomAt(S * (e.deltaY < 0 ? 1.12 : 0.89), p.x, p.y); else { Y -= e.deltaY; X -= e.deltaX; apply(); } }, { passive: false });
    window.addEventListener('resize', fit);
    function key(e) { if (e.key === 'ArrowLeft') move(1); else if (e.key === 'ArrowRight') move(-1); else if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);

    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g]'); if (!b) return; var k = b.dataset.g;
      if (k === 'x') close(); else if (k === 'next') move(1); else if (k === 'prev') move(-1);
      else if (k === 'a' || k === 'b') go(pos.m, pos.daf, k);
    });
    selM.addEventListener('change', function () { var r = BY[selM.value], p = ref2(idx(r[3])); go(r[0], p.daf, p.amud); });
    selD.addEventListener('change', function () { go(pos.m, +selD.value, 'a'); });

    var closed = false;
    function close(fromPop) {
      if (closed) return; closed = true; window.removeEventListener('popstate', onPop); window.removeEventListener('resize', fit); document.removeEventListener('keydown', key);
      document.body.style.overflow = prevOverflow; el.remove();
      if (!fromPop && pushed) try { history.back(); } catch (e) {}
      if (opt.onClose) try { opt.onClose({ m: pos.m, daf: pos.daf, amud: pos.amud }); } catch (e) {}
    }
    show();
    return { close: function () { close(); }, go: go, el: el, get pos() { return { m: pos.m, daf: pos.daf, amud: pos.amud }; } };
  }

  // v241 (the user Nov 8 3:56 PM "put it in one box … zoom in"): the page inside the Gemara screen itself — pinch, double-tap, − / +, one finger scrolls on
  var ICSS = '.sf-pv{display:flex;gap:6px;margin:8px 0;direction:rtl}.sf-pvb{flex:1;min-width:0;height:42px;border:1px solid #d9d2c3;background:#fff;border-radius:12px;font:700 15px Heebo,Assistant,system-ui,sans-serif;color:#1d2433;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sf-pvb.on{background:#1f3a68;border-color:#1f3a68;color:#fff}' +
    '.gdi{direction:rtl}.gdi-bar{display:flex;align-items:center;gap:5px;margin:0 0 6px;min-width:0;max-width:100%}.gdi-b{flex:0 0 auto;border:1px solid #d9d2c3;background:#fff;border-radius:10px;min-width:42px;height:42px;font:700 17px Heebo,sans-serif;color:#1d2433;padding:0 8px}.gdi-b.w{font-size:14px}.gdi-b:active{background:#f0ebe0}' +
    '.gdi-z{min-width:46px;text-align:center;font:600 13px Heebo,sans-serif;color:#555}.gdi-sp{flex:1;min-width:0}' +
    '.gdi-st{position:relative;overflow:hidden;touch-action:none;background:#e9e4d8;border-radius:8px;width:100%;height:120vw;max-height:none;-webkit-user-select:none;user-select:none}' +
    '.gdi-st img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;background:#fff;-webkit-user-drag:none;visibility:hidden}' +
    '.gdi-st .gdv-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;font-size:15px;color:#6b6457}' +
    '.gdi-st .gdv-spin{width:34px;height:34px;border:3px solid #d8d0bf;border-top-color:#1f3a68;border-radius:50%;animation:gdvs .8s linear infinite}@keyframes gdvs{to{transform:rotate(360deg)}}' +
    '.gdi-hint{font-size:12.5px;color:#6b6457;text-align:center;margin:6px 0 0}';
  (function () { try { if (!document.getElementById('gdi-css')) { var st = document.createElement('style'); st.id = 'gdi-css'; st.textContent = ICSS; (document.head || document.documentElement).appendChild(st); } } catch (e) {} })();
  function scrollRoot(el) {
    for (var n = el && el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      var s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return null;
  }
  function inline(box, m, daf, amud, opt) {
    opt = opt || {}; if (!box) return null;
    if (TYPED && window.TypedDaf) return window.TypedDaf.inline(box, m, daf, amud, opt);
    amud = amud === 'b' ? 'b' : 'a'; daf = parseInt(daf, 10);
    if (!inRange(m, daf, amud)) { box.innerHTML = ''; return null; }
    box.innerHTML = '<div class="gdi"><div class="gdi-bar"><button class="gdi-b" data-i="out" aria-label="קלענער">−</button><span class="gdi-z">100%</span><button class="gdi-b" data-i="in" aria-label="גרעסער">+</button><span class="gdi-sp"></span><button class="gdi-b w" data-i="full">⛶ ' + 'גרויס' + '</button></div>' +
      '<div class="gdi-st"><div class="gdv-msg"><div class="gdv-spin"></div></div><img alt="" draggable="false"></div>' +
      '<div class="gdi-hint">' + 'צוויי פינגער אדער צוויי מאל טאפן — גרעסער' + '</div></div>';
    var stage = box.querySelector('.gdi-st'), img = stage.querySelector('img'), msg = stage.querySelector('.gdv-msg'), zl = box.querySelector('.gdi-z');
    var S = 1, X = 0, Y = 0, base = 1, natW = 1530, natH = 2450, ok = false;
    function W() { return stage.clientWidth || 300; }
    function fit() { base = W() / natW; stage.style.height = Math.round(natH * base) + 'px'; S = 1; X = 0; Y = 0; apply(); }
    function clamp() {
      var w = W(), h = stage.clientHeight, iw = natW * base * S, ih = natH * base * S;
      X = iw <= w ? (w - iw) / 2 : Math.min(0, Math.max(w - iw, X));
      Y = ih <= h ? 0 : Math.min(0, Math.max(h - ih, Y));
    }
    function apply() { clamp(); img.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + (base * S) + ')'; zl.textContent = Math.round(S * 100) + '%'; }
    function zoomAt(ns, cx, cy) { ns = Math.max(1, Math.min(6, ns)); var k = ns / S; X = cx - (cx - X) * k; Y = cy - (cy - Y) * k; S = ns; apply(); }
    var C = chain(m, daf, amud), ci = 0, u = C[0];
    img.onload = function () { natW = img.naturalWidth || 1530; natH = img.naturalHeight || 2450; img.style.width = natW + 'px'; img.style.height = natH + 'px'; ok = true; fit(); img.style.visibility = 'visible'; msg.style.display = 'none'; };
    img.onerror = function () { if (++ci < C.length) { u = C[ci]; img.src = u; return; } msg.innerHTML = 'דער בלאט איז יעצט נישט צו באקומען.<br>פרובירט נאכאמאל שפעטער.'; stage.style.height = '160px'; };
    img.src = u;
    // gestures: two fingers = zoom, double tap = zoom in / back, one finger = move the zoomed page (or scroll on at 100%)
    var pts = {}, g = null, lastTap = 0;
    function list() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function rel(e) { var b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, cy: e.clientY }; }
    stage.addEventListener('pointerdown', function (e) {
      try { stage.setPointerCapture && stage.setPointerCapture(e.pointerId); } catch (er) {}
      pts[e.pointerId] = rel(e); var L = list();
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, cy: L[0].cy, X0: X, Y0: Y, t0: Date.now(), moved: 0, sr: scrollRoot(box) };
      else if (L.length === 2) { var dx = L[0].x - L[1].x, dy = L[0].y - L[1].y; g = { t: 'pinch', d0: Math.hypot(dx, dy) || 1, S0: S, cx: (L[0].x + L[1].x) / 2, cy: (L[0].y + L[1].y) / 2, X0: X, Y0: Y }; }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g) return; var p = rel(e); pts[e.pointerId] = p; var L = list();
      if (g.t === 'pinch' && L.length >= 2) {
        var dx = L[0].x - L[1].x, dy = L[0].y - L[1].y, ns = Math.max(1, Math.min(6, g.S0 * Math.hypot(dx, dy) / g.d0)), cx = (L[0].x + L[1].x) / 2, cy = (L[0].y + L[1].y) / 2, k = ns / g.S0;
        S = ns; X = cx - (g.cx - g.X0) * k; Y = cy - (g.cy - g.Y0) * k; apply();
      } else if (g.t === 'pan' && L.length === 1) {
        var mx = L[0].x - g.x0, my = L[0].y - g.y0; g.moved = Math.max(g.moved, Math.abs(mx) + Math.abs(my));
        if (S > 1.01) { X = g.X0 + mx; Y = g.Y0 + my; apply(); }
        else { var dyv = p.cy - g.cy; g.cy = p.cy; if (dyv) { if (g.sr) g.sr.scrollTop -= dyv; else window.scrollBy(0, -dyv); } }
      }
    });
    function up(e) {
      if (!pts[e.pointerId]) return; delete pts[e.pointerId]; var L = list();
      if (g && g.t === 'pan' && L.length === 0) {
        var dt = Date.now() - g.t0;
        if (g.moved < 10 && dt < 320) { var now = Date.now(), p = rel(e); if (now - lastTap < 340) { zoomAt(S > 1.5 ? 1 : 2.6, p.x, p.y); lastTap = 0; } else lastTap = now; }
      }
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, cy: L[0].cy, X0: X, Y0: Y, t0: Date.now(), moved: 99, sr: scrollRoot(box) }; else if (!L.length) g = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); var p = rel(e); zoomAt(S * (e.deltaY < 0 ? 1.12 : 0.89), p.x, p.y); }, { passive: false });
    function rs() { if (!box.isConnected) { window.removeEventListener('resize', rs); return; } if (ok) fit(); }
    window.addEventListener('resize', rs);
    box.querySelector('.gdi-bar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return; var k = b.getAttribute('data-i'), w = W(), h = stage.clientHeight;
      var r = stage.getBoundingClientRect(), vy = Math.max(0, Math.min(h, (Math.min(window.innerHeight, r.bottom) + Math.max(0, r.top)) / 2 - r.top));
      if (k === 'in') zoomAt(S * 1.5, w / 2, vy); else if (k === 'out') zoomAt(S / 1.5, w / 2, vy);
      else if (k === 'full') open(m, daf, amud, opt.full || {});
    });
    return { el: box, zoom: function (z) { zoomAt(z, W() / 2, 0); }, get scale() { return S; } };
  }

  window.GemaraDaf = { SHAS: SHAS, urlFor: urlFor, inRange: inRange, step: step, label: label, heNum: heNum, count: count, open: open, inline: inline };
})();
