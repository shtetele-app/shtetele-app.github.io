/* v213 drive2.js — the user Nov 4 7:16 AM: "one small box for the music what I'm hearing on the app". A small 🎵 player on the driving screen: title, ▶/⏸, ⏭.
   When the map is opened from the app it sits over the app (same page), so the app's own player keeps playing and this box controls it.
   Opened on its own (/map/ directly) it continues the last thing the app played, when that is a plain audio file (YouTube songs can only play inside the app). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function par() { try { if (window.parent && window.parent !== window && window.parent.SHTETL_NP) return window.parent.SHTETL_NP; } catch (e) {} return null; }
  /* back arrows: inside the app they close the map and show the app again (the music keeps going) */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="/"]'); if (!a || e.defaultPrevented) return;
    try { if (window.parent !== window && window.parent.closeMapOverlay) { e.preventDefault(); window.parent.closeMapOverlay(); } } catch (x) {} });
  if (par()) document.documentElement.classList.add('inapp');
  // --- standalone: our own little player from what the app saved ---
  var OWN = { a: null, list: [], i: 0, at: 0 };
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ownLoad() { if (OWN.list.length) return;
    var r = jget('kh_resume'), m = jget('smx_q'), L = [], at = 0, rt = r && r.a && r.a.i ? r.t || 0 : -1, mt = m && m.q && m.q.length ? m.t || 0 : -1;
    if (mt > rt) { var q = m.q.slice(m.i || 0).concat(m.q.slice(0, m.i || 0)); q.forEach(function (x) { if (x && x.a && x.kind !== 'yt') L.push({ t: x.t, by: x.by || '', a: x.a }); }); if (m.q[m.i || 0] && m.q[m.i || 0].a && m.q[m.i || 0].kind !== 'yt') at = m.p || 0; }
    else if (rt >= 0) { [r.a.i].concat(r.a.q || []).forEach(function (x) { if (x && x.a) L.push({ t: x.T || x.t, by: '', a: x.a }); }); at = r.a.at || 0; }
    OWN.list = L.slice(0, 60); OWN.i = 0; OWN.at = at; }
  function ownAud() { if (OWN.a) return OWN.a; var a = OWN.a = new Audio(); a.preload = 'none'; a.addEventListener('ended', function () { ownNext(); }); a.addEventListener('play', tick); a.addEventListener('pause', tick); return a; }
  function ownPlay() { var it = OWN.list[OWN.i]; if (!it) return; var a = ownAud(); if (a.getAttribute('src') !== it.a) { a.src = it.a; if (OWN.at > 5) { var t0 = OWN.at; a.addEventListener('loadedmetadata', function () { try { a.currentTime = t0; } catch (e) {} }, { once: true }); } OWN.at = 0; } a.play().catch(function () {}); }
  function ownNext() { if (!OWN.list.length) return; OWN.i = (OWN.i + 1) % OWN.list.length; OWN.at = 0; if (OWN.a) OWN.a.removeAttribute('src'); ownPlay(); }
  function state() { var p = par(); if (p) { try { return p.state(); } catch (e) { return null; } }
    ownLoad(); var it = OWN.list[OWN.i]; if (!it) return null; return { k: 'own', t: it.t, by: it.by, pl: !!(OWN.a && !OWN.a.paused), nx: OWN.list.length > 1 }; }
  var lastKey = '';
  function tick() { var el = $('dnp'); if (!el) return; var st = document.body.classList.contains('driving') && localStorage.getItem('jm_np') !== '0' ? state() : null;
    if (!st || !st.t) { if (!el.hidden) el.hidden = true; lastKey = ''; return; }
    var key = st.k + '|' + st.t + '|' + st.pl + '|' + st.nx; if (key === lastKey && !el.hidden) return; lastKey = key; el.hidden = false;
    el.innerHTML = '<button type="button" class="npb" data-np="t" aria-label="' + (st.pl ? 'פאוז' : 'שפילן') + '">' + (st.pl ? '<svg viewBox="0 0 24 24" width="20" height="20"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>') + '</button>' +
      '<span class="npt"><b dir="auto">🎵 ' + esc(st.t) + (st.by && String(st.t).length < 22 ? ' · ' + esc(st.by) : '') + '</b></span>' +
      (st.nx ? '<button type="button" class="npb n" data-np="n" aria-label="נעקסט"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 6v12l9-6zM15 6h3v12h-3z" fill="currentColor"/></svg></button>' : '');
    el.classList.toggle('pl', !!st.pl); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#dnp [data-np]'); if (!b) return; var p = par();
    try { if (b.dataset.np === 't') { if (p) p.toggle(); else { var a = OWN.a; if (a && !a.paused) a.pause(); else ownPlay(); } } else { if (p) p.next(); else ownNext(); } } catch (x) {}
    lastKey = ''; setTimeout(tick, 250); setTimeout(tick, 900); });
  setInterval(tick, 1000);
  window.NP = { tick: function () { lastKey = ''; tick(); } };
})();
