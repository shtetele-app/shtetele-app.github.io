/* tzscan.js — שטעטל v275s: 📷 דער געדרוקטער בלאט (the user 9:17 AM Nov 9: "when I zoom out … I should see the whole blatt … the same lines like Oz Vehadar, the Rashi in the same place").
 * The real Vilna Romm page (1880–86, public domain; scan: National Library of Israel via Sefaria) of the current amud:
 *   the romm entry of https://www.sefaria.org/api/manuscripts/<Name>.<daf><amud> (= https://manuscripts.sefaria.org/vilna-romm/<Sefaria_Name>_<daf><a|b>.jpg, spaces -> "_");
 *   no answer from Sefaria (offline) -> that usual file name straight (the service worker may have it).
 * Opens with the WHOLE page fitted to the screen; pinch / − + / ctrl-wheel up to 600%, one finger pans, double tap = whole page <-> zoomed.
 * Loaded on demand only; the service worker keeps the last ~20 scans opened (cache "kh-scan"). A missing scan shows a plain Yiddish note.
 * window.TzScan = { open(m, daf, amud) }
 */
(function () {
  'use strict';
  var MAXZ = 6, ST = null;
  function css() {
    if (document.getElementById('tzs-css')) return;
    var s = document.createElement('style'); s.id = 'tzs-css';
    s.textContent = '.tzs{position:fixed;inset:0;z-index:2147483100;background:#e9e1cc;display:flex;flex-direction:column;direction:rtl;touch-action:none}' +
      '.tzs-top{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#3a2a10;color:#fff7e0}' +
      '.tzs-top button,.tzs-bar button{height:36px;border-radius:9px;border:0;background:#5b4520;color:#fff7e0;font-size:16px;font-weight:700;padding:0 10px;min-width:38px}' +
      '.tzs-t{flex:1;text-align:center;font-weight:800;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.tzs-bar{display:flex;align-items:center;gap:6px;padding:5px 8px;background:#efe6d0;border-bottom:1px solid #c9b88f}.tzs-bar button{background:#fffaf0;color:#3a2a10;border:1px solid #c9b88f;font-size:20px}' +
      '.tzs-bar .w{font-size:14px}.tzs-z{min-width:48px;text-align:center;font-size:14px;color:#6b5a3a}.tzs-sp{flex:1}' +
      '.tzs-st{flex:1;position:relative;overflow:hidden;touch-action:none;background:#e9e1cc}' +
      '.tzs-st img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;user-select:none;-webkit-user-drag:none;box-shadow:0 1px 6px rgba(0,0,0,.25);background:#fff;visibility:hidden}' +
      '.tzs-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-size:17px;line-height:1.6;color:#3a2a10}' +
      '.tzs-src{font-size:11.5px;color:#6b5a3a;text-align:center;padding:3px 8px 5px;background:#efe6d0}';
    document.head.appendChild(s);
  }
  function heNum(n) {
    var o = '', h = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    n = +n; for (var i = 0; i < h.length; i++) { while (n >= h[i][0]) { if (n === 15) { o += 'טו'; n = 0; break; } if (n === 16) { o += 'טז'; n = 0; break; } o += h[i][1]; n -= h[i][0]; } }
    return o;
  }
  function url(m, daf, amud) { return 'https://manuscripts.sefaria.org/vilna-romm/' + String(m).replace(/ /g, '_') + '_' + daf + amud + '.jpg'; }
  function forget(u) { try { if (window.caches) caches.open('kh-scan').then(function (c) { c.delete(u); }); } catch (e) {} } // a scan that did not load is never kept
  function alt(m, daf, amud) { // the scan list Sefaria gives for this amud (it also says when there is none)
    return fetch('https://www.sefaria.org/api/manuscripts/' + encodeURIComponent(String(m).replace(/ /g, '_') + '.' + daf + amud)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (!Array.isArray(j)) return false; var x = j.filter(function (v) { return /vilna-romm/.test(v.image_url || '') || /romm/i.test((v.manuscript || {}).slug || ''); })[0]; return x && /^https:\/\//.test(x.image_url) ? x.image_url : null;
    }).catch(function () { return false; }); // false = no answer (offline / Sefaria down), null = Sefaria has no printed-page scan of this amud
  }
  function open(m, daf, amud) {
    if (ST) ST.close(true); css();
    var GD = window.GemaraDaf, pos = { m: m, daf: +daf, amud: amud === 'b' ? 'b' : 'a' };
    var el = document.createElement('div'); el.className = 'tzs'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="tzs-top"><button data-s="x">‹ צוריק</button><button data-s="prev" aria-label="פריערדיגער עמוד">›</button><div class="tzs-t"></div><button data-s="next" aria-label="נעקסטער עמוד">‹</button></div>' +
      '<div class="tzs-bar"><button data-s="out" aria-label="קלענער">−</button><span class="tzs-z">100%</span><button data-s="in" aria-label="גרעסער">+</button><span class="tzs-sp"></span><button class="w" data-s="fit">⤢ גאנצער בלאט</button></div>' +
      '<div class="tzs-st"><img alt="" draggable="false"><div class="tzs-msg">מען לאדט דעם געדרוקטן בלאט…</div></div>' +
      '<div class="tzs-src">📷 ווילנער ש״ס (ראם, תר״מ) · בילד: נאשאנאל לייברערי / ספריא · צוויי מאל טאפן — גרעסער</div>';
    document.body.appendChild(el);
    var stage = el.querySelector('.tzs-st'), img = stage.querySelector('img'), msg = stage.querySelector('.tzs-msg'), zl = el.querySelector('.tzs-z'), title = el.querySelector('.tzs-t');
    var prevOv = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var pushed = false; try { history.pushState({ tzs: 1 }, ''); pushed = true; } catch (e) {}
    function onPop(e) { if (e && e.state && e.state.tzs) return; close(true); } // only this page closes; the ⛶ page under it sees its own entry and stays
    window.addEventListener('popstate', onPop);
    var iw = 1530, ih = 2450, fitK = 1, S = 1, X = 0, Y = 0, ok = false, my = 0;
    function W() { return stage.clientWidth || 300; } function H() { return stage.clientHeight || 400; }
    function clamp() { var w = W(), h = H(), pw = iw * fitK * S, ph = ih * fitK * S; X = pw <= w ? (w - pw) / 2 : Math.min(0, Math.max(w - pw, X)); Y = ph <= h ? (h - ph) / 2 : Math.min(0, Math.max(h - ph, Y)); }
    function apply() { clamp(); img.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + (fitK * S) + ')'; zl.textContent = Math.round(S * 100) + '%'; }
    function fit() { fitK = Math.min((W() - 8) / iw, (H() - 8) / ih); S = 1; X = 0; Y = 0; apply(); } // the WHOLE amud, top to bottom, on the screen
    function zoomAt(ns, cx, cy) { ns = Math.max(1, Math.min(MAXZ, ns)); var k = ns / S; X = cx - (cx - X) * k; Y = cy - (cy - Y) * k; S = ns; apply(); }
    function fail(missing) {
      ok = false; img.style.visibility = 'hidden'; msg.style.display = '';
      msg.innerHTML = missing ? 'דער געדרוקטער בלאט פון דעם עמוד איז נישטא ביי ספריא׳ס בילדער.<br>דער געשריבענער צורת הדף איז דא ווי פריער.' :
        'דער געדרוקטער בלאט איז יעצט נישט צו באקומען' + (navigator.onLine === false ? ' (קיין קאנעקשן).' : '.') + '<br><button data-s="retry" style="margin-top:12px;height:38px;border-radius:9px;border:1px solid #c9b88f;background:#fffaf0;font-size:16px;font-weight:700;padding:0 14px">🔄 נאכאמאל</button>';
    }
    function show() {
      var r = GD && GD.SHAS ? GD.SHAS.filter(function (x) { return x[0] === pos.m; })[0] : null, t = ++my;
      title.textContent = '📷 ' + (r ? r[1] : pos.m) + ' ' + heNum(pos.daf) + (pos.amud === 'b' ? ':' : '.');
      ok = false; img.style.visibility = 'hidden'; msg.style.display = ''; msg.textContent = 'מען לאדט דעם געדרוקטן בלאט…';
      var u = url(pos.m, pos.daf, pos.amud), tried = false;
      img.onload = function () { if (t !== my) return; iw = img.naturalWidth || iw; ih = img.naturalHeight || ih; img.style.width = iw + 'px'; img.style.height = ih + 'px'; ok = true; msg.style.display = 'none'; fit(); img.style.visibility = 'visible'; };
      img.onerror = function () { if (t !== my) return; forget(img.src); setTimeout(function () { forget(u); }, 2000); if (!tried && navigator.onLine !== false) { tried = true; img.src = u; return; } fail(false); };
      // Sefaria's own scan list for this amud first (tells us when there is no printed-page scan, so no broken picture); without an answer (offline) the usual file name
      var done = false, tm = setTimeout(function () { if (!done) { done = true; tried = true; img.src = u; } }, 5000);
      alt(pos.m, pos.daf, pos.amud).then(function (a) {
        if (done || t !== my) return; done = true; clearTimeout(tm);
        if (a === false) { tried = true; img.src = u; } else if (a) { tried = a === u; img.src = a; } else fail(true);
      });
    }
    function go(dir) { if (!GD || !GD.step) return; var n = GD.step(pos.m, pos.daf, pos.amud, dir); if (n) { pos = { m: n.m, daf: n.daf, amud: n.amud }; show(); } }
    function close(fromPop) {
      window.removeEventListener('popstate', onPop); window.removeEventListener('resize', rs); document.body.style.overflow = prevOv; if (el.parentNode) el.parentNode.removeChild(el); ST = null;
      if (!fromPop && pushed) try { history.back(); } catch (e) {}
    }
    function rs() { if (ok) { var s0 = S; fit(); if (s0 > 1) zoomAt(s0, W() / 2, H() / 2); } }
    window.addEventListener('resize', rs);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return; var k = b.getAttribute('data-s');
      if (k === 'x') close(false); else if (k === 'next') go(1); else if (k === 'prev') go(-1); else if (k === 'retry') show();
      else if (!ok) return; else if (k === 'in') zoomAt(S * 1.5, W() / 2, H() / 2); else if (k === 'out') zoomAt(S / 1.5, W() / 2, H() / 2); else if (k === 'fit') fit();
    });
    var pts = {}, g = null, lastTap = 0;
    function list() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function rel(e) { var b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('[data-s]')) return; try { stage.setPointerCapture(e.pointerId); } catch (er) {}
      pts[e.pointerId] = rel(e); var L = list();
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, X0: X, Y0: Y, t0: Date.now(), moved: 0 };
      else if (L.length === 2) g = { t: 'pinch', d0: Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) || 1, S0: S, cx: (L[0].x + L[1].x) / 2, cy: (L[0].y + L[1].y) / 2, X0: X, Y0: Y };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g || !ok) return; pts[e.pointerId] = rel(e); var L = list();
      if (g.t === 'pinch' && L.length >= 2) {
        var ns = Math.max(1, Math.min(MAXZ, g.S0 * Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) / g.d0)), cx = (L[0].x + L[1].x) / 2, cy = (L[0].y + L[1].y) / 2, k = ns / g.S0;
        S = ns; X = cx - (g.cx - g.X0) * k; Y = cy - (g.cy - g.Y0) * k; apply();
      } else if (g.t === 'pan' && L.length === 1) { var mx = L[0].x - g.x0, my2 = L[0].y - g.y0; g.moved = Math.max(g.moved, Math.abs(mx) + Math.abs(my2)); X = g.X0 + mx; Y = g.Y0 + my2; apply(); }
    });
    function up(e) {
      if (!pts[e.pointerId]) return; var p = rel(e); delete pts[e.pointerId]; var L = list();
      if (g && g.t === 'pan' && !L.length && g.moved < 10 && Date.now() - g.t0 < 320 && ok) { var now = Date.now(); if (now - lastTap < 340) { if (S > 1.05) fit(); else zoomAt(3, p.x, p.y); lastTap = 0; } else lastTap = now; }
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, X0: X, Y0: Y, t0: Date.now(), moved: 99 }; else if (!L.length) g = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) { if (!ok) return; e.preventDefault(); var p = rel(e); if (e.ctrlKey) zoomAt(S * (e.deltaY < 0 ? 1.12 : 0.89), p.x, p.y); else { X -= e.deltaX; Y -= e.deltaY; apply(); } }, { passive: false });
    show();
    ST = { close: function (fromPop) { close(!!fromPop); }, get pos() { return pos; } };
    return ST;
  }
  window.TzScan = { open: open, url: url };
})();
