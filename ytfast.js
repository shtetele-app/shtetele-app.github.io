/* ytfast.js — taytsh v2 (the user, Nov 10 2:56 PM: "I shouldn't have to wait a minute for it to download; it should already be downloaded, automatically").
   1) Every finished taytsh the app gets (/api/yt?ref=…, any sefer) is kept on the phone (CacheStorage "yt-v2", only the new v2 taytsh), so the next open is instant, even offline.
   2) When a page opens, the taytsh of THIS page and the NEXT pages is fetched quietly in one request (/api/yt/many) and kept, so paging forward never waits.
      Pages: the 🗣 אידיש view of טור / שולחן ערוך (TzPage.taytsh calls YtFast.sa), the Gemara's אידיש טייטש (TypedDaf.taytsh calls YtFast.gm),
      and every page whose buttons carry a taytsh key (data-yk: Chumash, Rashi, every sefer's טעקסט view, the 📜 pages) — seen by a MutationObserver.
   3) A page the server does not have yet is told to the server (/api/yt/many lists it), and Tab's computer makes it next (dev_taytsh2/premake.py).
   The app's own taytsh code is unchanged: it still asks /api/yt as before; this only answers faster. window.YtFast = { gm, sa, many, keys } */
(function () {
  'use strict';
  if (window.YtFast || !window.fetch) return;
  var CN = 'yt-v2', MEM = {}, of = window.fetch.bind(window), seen = {}, q = [], qt = 0;
  var cP = null; function cache() { if (!cP) cP = ('caches' in window) ? caches.open(CN).catch(function () { return null; }) : Promise.resolve(null); return cP; }
  function keyOf(u) { var i = u.indexOf('/api/yt?ref='); if (i < 0 || (i > 0 && u.slice(0, i) !== location.origin)) return null; var r = u.slice(i + 12).split('&')[0]; try { return decodeURIComponent(r); } catch (e) { return null; } }
  function mk(t) { return new Response(t, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Yt-Fast': '1' } }); }
  function cu(k) { return '/ytc/' + encodeURIComponent(k); }
  function good(t) { return typeof t === 'string' && t.length > 30 && /"st"\s*:\s*"done"/.test(t.slice(0, 120)) && /"v"\s*:\s*2/.test(t); }
  function getC(k) { if (MEM[k]) return Promise.resolve(MEM[k]); return cache().then(function (c) { return c ? c.match(cu(k)) : null; }).then(function (r) { return r ? r.text() : null; }).then(function (t) { if (good(t)) { MEM[k] = t; return t; } return null; }, function () { return null; }); }
  function putC(k, t) { if (!good(t)) return; MEM[k] = t; cache().then(function (c) { if (c) return c.put(cu(k), mk(t)); }).catch(function () {}); }
  window.fetch = function (input, init) {
    try {
      var u = typeof input === 'string' ? input : (input && input.url) || '', m = (init && init.method) || (input && input.method) || 'GET', k = m === 'GET' ? keyOf(u) : null;
      if (k) return getC(k).then(function (t) {
        if (t) return mk(t);
        return of(input, init).then(function (r) { if (!r.ok) return r; return r.clone().text().then(function (tx) { putC(k, tx); return r; }, function () { return r; }); });
      });
    } catch (e) {}
    return of(input, init);
  };
  // ---- quiet prefetch of this page + the next pages, in one request ----
  function many(refs) {
    refs = refs.filter(function (k) { return k && !MEM[k] && !seen[k]; }); if (!refs.length) return; refs.forEach(function (k) { seen[k] = 1; q.push(k); });
    if (qt) return; qt = setTimeout(flush, 350);
  }
  function flush() {
    qt = 0; var L = q.splice(0, 160); if (!L.length) return;
    of('/api/yt/many', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refs: L }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.d) Object.keys(j.d).forEach(function (k) { putC(k, j.d[k]); }); }, function () { L.forEach(function (k) { delete seen[k]; }); })
      .then(function () { if (q.length) qt = setTimeout(flush, 200); });
  }
  function nextAmud(d, a) { return a === 'a' ? [d, 'b'] : [d + 1, 'a']; }
  function gm(m, daf, amud) { // the Gemara amud + its Rashi/Tosafos taytsh, and the next 2 amudim
    var M = String(m || '').replace(/ /g, '_'), d = +daf, a = amud === 'b' ? 'b' : 'a', L = []; if (!M || !d) return;
    for (var i = 0; i < 3; i++) { var x = d + a; L.push(M + '.' + x, 'mf.ra.' + M + '.' + x, 'mf.to.' + M + '.' + x, 'mf.rsbm.' + M + '.' + x); var n = nextAmud(d, a); d = n[0]; a = n[1]; }
    many(L);
  }
  function sa(K, s, n) { // the 🗣 אידיש view of a siman: all its se'ifim, and the next siman
    s = +s; n = Math.max(+n || 0, 1); if (!K || !s) return; var L = [], i;
    for (i = 1; i <= Math.min(n, 120); i++) L.push('mf.sas' + i + '.' + K + '.' + s + 'a');
    for (i = 1; i <= Math.min(Math.max(n, 12), 40); i++) L.push('mf.sas' + i + '.' + K + '.' + (s + 1) + 'a');
    many(L);
  }
  // pages whose buttons carry the key (data-yk): this page's keys + the same keys one page on (+ a few more pieces)
  var RX = /^(mf\.(?:zen)?[a-z]+)(\d+)(\.[A-Za-z_]+\.)(\d+)a$/;
  function keys(root) {
    var L = [], by = {};
    (root || document).querySelectorAll('[data-yk]').forEach(function (b) { var k = b.getAttribute('data-yk'); if (!k) return; L.push(k);
      var m = RX.exec(k); if (m) { var g = m[1] + '|' + m[3] + '|' + m[4]; by[g] = Math.max(by[g] || 0, +m[2]); } });
    Object.keys(by).forEach(function (g) { var p = g.split('|'), mx = by[g] + 4; for (var i = 1; i <= Math.min(mx, 60); i++) L.push(p[0] + i + p[1] + (+p[2] + 1) + 'a'); });
    if (L.length) many(L);
  }
  var mt = 0;
  function watch() {
    if (!window.MutationObserver || !document.body) return;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes && ms[i].addedNodes.length) { if (!mt) mt = setTimeout(function () { mt = 0; keys(document); }, 600); return; } })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  window.YtFast = { gm: gm, sa: sa, many: many, keys: keys };
})();
