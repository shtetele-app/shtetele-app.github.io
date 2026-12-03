/* v232 wtraffic.js — the world traffic layer INSIDE Shtetele's own map (the user 3:27 PM Nov 6 2026: "not a different website").
   v232 (the user 6:53 PM Nov 7 2026: no commercial traffic provider): government feeds only. The commercial road colours, incident dots,
   their attribution and their tap-a-road lookups are removed; nothing is requested from any commercial traffic service.
   What stays: the world coverage colours (zoom < 6), the small source bar, "no live traffic here", and tap-a-road speed where a
   government feed gives one (NYC DOT speed lines drawn by travel.js); elsewhere a tap shows nothing. The gov layers stay in travel.js.
   Shabbos: shtetl-traffic answers 403 to everything (/api/cfg, /countries.json), and then this layer simply shows nothing (no retry loop, no spinner). */
(function () {
  'use strict';
  var BASE = window.WT_BASE || 'https://shtetl-traffic.sites.tab.bot';
  var EN = !!window.MAPEN, K = 'jm_wtr';
  var GOV_SPEED = ['FI', 'HK'], GOV_INC = ['US', 'DE', 'ES', 'NZ']; // what Shtetele's own government layers (travel.js) already give
  var GOVA = { ny: [-75.6, 38.9, -73.0, 41.4, 'ניו יארק / ניו דזשערזי', 'New York / New Jersey', '511NY · NYC DOT'], fi: [19.0, 59.6, 31.7, 70.2, 'פינלאנד', 'Finland', 'Fintraffic'], de: [5.8, 47.2, 15.1, 55.1, 'דייטשלאנד (אויטאבאנען)', 'Germany (Autobahns)', 'Autobahn GmbH'], es: [-9.6, 35.8, 4.5, 43.9, 'שפאניע', 'Spain', 'DGT'], es2: [-18.4, 27.4, -13.2, 29.5, 'שפאניע', 'Spain', 'DGT'], hk: [113.8, 22.15, 114.45, 22.57, 'האנג קאנג', 'Hong Kong', 'HK Transport Dept'], nz: [165.8, -47.6, 179, -34, 'ניו זילאנד', 'New Zealand', 'NZTA'] };
  var ETA_CREDIT = 'NYC DOT · MTA (data.ny.gov) · NDW (CC0) · DIR / Bison Futé (Licence Ouverte 2.0) · Transport Department, Hong Kong · Fintraffic / digitraffic.fi, CC BY 4.0 · Department of Transport and Planning, CC BY 4.0 · Contains information from LTA DataMall which is made available under the terms of the Singapore Open Data Licence version 1.0 (https://beta.data.gov.sg/open-data-license)'; /* v234 */
  var S = { on: false, cfg: null, closed: false, countries: null, cfgT: 0, ready: false, busy: false };
  function T(yi, en) { return EN ? en : yi; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hm(t) { if (!t) return '?'; return new Date(t).toLocaleTimeString(EN ? 'en-US' : 'en-US', { hour: 'numeric', minute: '2-digit' }); }
  function M() { var J = window.JM; return J && J.engine === 'gl' && J.map && J.map.getStyle ? J.map : null; }
  function get(path) { return fetch(BASE + path, { cache: 'no-store', credentials: 'omit' }).then(function (r) { if (r.status === 403) { S.closed = true; throw new Error('closed'); } if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  var YN = { US: 'אמעריקע', CA: 'קאנאדע', MX: 'מעקסיקע', GB: 'ענגלאנד', IE: 'אירלאנד', IL: 'ארץ ישראל', FR: 'פראנקרייך', BE: 'בעלגיע', NL: 'האלאנד', DE: 'דייטשלאנד', AT: 'עסטרייך', CH: 'שווייץ', IT: 'איטאליע', ES: 'שפאניע', PT: 'פארטוגאל', PL: 'פוילן', CZ: 'טשעכיי', SK: 'סלאוואקיי', HU: 'אונגארן', RO: 'רומעניע', UA: 'אוקראינע', RU: 'רוסלאנד', BY: 'ווייסרוסלאנד', LT: 'ליטע', LV: 'לעטלאנד', EE: 'עסטלאנד', DK: 'דענמארק', SE: 'שוועדן', NO: 'נארוועגיע', FI: 'פינלאנד', GR: 'גריכנלאנד', TR: 'טערקיי', MA: 'מאראקא', EG: 'עגיפטן', ZA: 'דרום אפריקע', AR: 'ארגענטינע', BR: 'בראזיל', AU: 'אויסטראליע', NZ: 'ניו זילאנד', HK: 'האנג קאנג', IN: 'אינדיע', CN: 'כינע', JP: 'יאפאן', AE: 'דובאי (עמיראטן)', BG: 'בולגאריע', RS: 'סערביע', HR: 'קראאטיע', LU: 'לוקסעמבורג', MC: 'מאנאקא', IS: 'איסלאנד', SI: 'סלאווועניע', UY: 'אורוגוויי', CL: 'טשילע', PA: 'פאנאמא' };
  function cname(c) { if (!c) return ''; return (!EN && YN[c.iso]) || (c.iso === 'US' ? 'United States' : c.name); }
  function govAt(ll) { for (var k in GOVA) { var b = GOVA[k]; if (ll.lng > b[0] && ll.lng < b[2] && ll.lat > b[1] && ll.lat < b[3]) return b; } return null; }
  function pip(x, y, ring) { var ins = false; for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) { var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins; } return ins; }
  function countryAt(ll) { if (ll.lng > 113.82 && ll.lng < 114.45 && ll.lat > 22.15 && ll.lat < 22.57) return { iso: 'HK', name: 'Hong Kong' }; if (!S.countries) return null;
    for (var k = 0; k < S.countries.features.length; k++) { var f = S.countries.features[k], g = f.geometry; if (!g) continue; var polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      for (var p = 0; p < polys.length; p++) if (pip(ll.lng, ll.lat, polys[p][0])) return f.properties; } return null; }
  function countryNear(ll) { var c = countryAt(ll); if (c) return c; var d = [0.15, 0.4, 0.8]; // the world outlines are coarse at the coast (NYC, the Brooklyn waterfront)
    for (var i = 0; i < d.length; i++) for (var a = 0; a < 8; a++) { var r = a * Math.PI / 4; c = countryAt({ lng: ll.lng + d[i] * Math.cos(r), lat: ll.lat + d[i] * Math.sin(r) }); if (c) return c; } return null; }
  function covExpr() { return ['case', ['in', ['get', 'iso'], ['literal', GOV_SPEED]], '#2f9e44', ['in', ['get', 'iso'], ['literal', GOV_INC]], '#f08c00', '#868e96']; }
  function firstSymbol(m) { var Ls = m.getStyle().layers || []; for (var j = 0; j < Ls.length; j++) if (Ls[j].type === 'symbol') return Ls[j].id; return undefined; }
  function addCov(m) { if (!S.countries || m.getSource('wtr-cov')) { if (m.getLayer('wtr-cov')) m.setPaintProperty('wtr-cov', 'fill-color', covExpr()); return; }
    m.addSource('wtr-cov', { type: 'geojson', data: S.countries }); m.addLayer({ id: 'wtr-cov', type: 'fill', source: 'wtr-cov', maxzoom: 6, paint: { 'fill-color': covExpr(), 'fill-opacity': 0.38, 'fill-outline-color': '#ffffff' } }, firstSymbol(m)); }
  function rmCov(m) { try { if (m.getLayer('wtr-cov')) m.removeLayer('wtr-cov'); if (m.getSource('wtr-cov')) m.removeSource('wtr-cov'); } catch (e) {} }
  function draw() { var m = M(); if (!m) return; if (!S.on || S.closed) { rmCov(m); bar(); return; } addCov(m); bar(); }
  function loadCfg() { S.cfgT = Date.now(); return get('/api/cfg').then(function (j) { S.closed = false; S.cfg = j; }).catch(function () { if (!S.closed) S.cfg = S.cfg || {}; }); }
  function loadCountries() { if (S.countries || S.closed) return Promise.resolve(); return get('/countries.json').then(function (j) { S.countries = j; }).catch(function () {}); }
  function on() { if (S.busy) return; S.on = true; try { localStorage.setItem(K, '1'); } catch (e) {} S.busy = true;
    whenMap(function () { loadCfg().then(loadCountries).then(function () { S.busy = false; draw(); sheetStatus(); }); }); }
  function off() { S.on = false; try { localStorage.setItem(K, '0'); } catch (e) {} draw(); sheetStatus(); }
  var waited = 0; function whenMap(cb) { var m = M(); if (m && m.isStyleLoaded && m.isStyleLoaded()) { hook(m); return cb(); } if (window.JM && window.JM.engine && window.JM.engine !== 'gl') { S.busy = false; return; } if ((waited += 500) > 90000) { S.busy = false; return; } setTimeout(function () { whenMap(cb); }, 500); }
  // ---------- the bottom source bar ----------
  var barEl = null;
  function barShow() { if (!barEl) return; var sh = document.getElementById('sheet'), st = document.getElementById('start');
    var hide = !S.on || S.closed || !M() || (sh && !sh.hidden) || (st && !st.hidden) || (window.TRV && TRV.driving && TRV.driving()) || document.body.classList.contains('adding');
    barEl.hidden = !!hide;
  }
  function bar() {
    if (!barEl) { barEl = document.createElement('div'); barEl.id = 'wtrbar'; barEl.hidden = true; barEl.setAttribute('role', 'status'); barEl.setAttribute('dir', EN ? 'ltr' : 'rtl'); document.body.appendChild(barEl);
      barEl.addEventListener('click', function () { if (window.TRV && TRV.openTraffic) TRV.openTraffic(); }); }
    var m = M(); if (!m || !S.on || S.closed) { barShow(); return; }
    var z = m.getZoom(), ll = m.getCenter(), h;
    if (z < 6) h = T('🟢 לייוו ספיד · 🟠 נאר עקסידענטן און פארמאכטע וועגן · ⚪ קיין לייוו טרעפיק · זומט אריין צו זען די וועגן', '🟢 live road speeds · 🟠 accidents and closures only · ⚪ no live traffic · zoom in to see roads');
    else { var c = countryNear(ll), g = govAt(ll), parts = [];
      if (g) parts.push(T('גאווערמענט: ', 'government: ') + g[6]);
      var nm = g && !c ? T(g[4], g[5]) : cname(c);
      h = '<b>' + esc(nm || T('דא', 'Here')) + '</b>: ' + (parts.length ? esc(parts.join(' · ')) : '<span class="wtrno">⚪ ' + T('דא איז נישטא קיין לייוו טרעפיק אינפא', 'No live traffic feed here') + '</span>'); }
    barEl.innerHTML = h; barShow();
  }
  // ---------- tap a road: government speeds only (v232) ----------
  // NYC DOT real-time speed lines (travel.js, layer 'traf', property s = mph, only readings under 20 minutes old are drawn). Anywhere else: nothing.
  var pop = null;
  function showPop(m, ll, html) { if (!pop) pop = new maplibregl.Popup({ closeButton: true, maxWidth: '250px', className: 'wtrpop' }); pop.setLngLat(ll).setHTML('<div dir="' + (EN ? 'ltr' : 'rtl') + '">' + html + '</div>'); if (!pop.isOpen()) pop.addTo(m); }
  function onClick(e) {
    var m = M(); if (!m || !S.on || S.closed || !m.getLayer('traf')) return; if (window.TRV && TRV.driving && TRV.driving()) return;
    var box = [[e.point.x - 8, e.point.y - 8], [e.point.x + 8, e.point.y + 8]];
    var other = ['k-dot', 'traf-pt', 'saved-c', 'tripS-c', 'kw-c'].filter(function (l) { return m.getLayer(l); });
    if (other.length && m.queryRenderedFeatures(box, { layers: other }).length) return; // a place / a government dot answers that tap, not us
    var fs = m.queryRenderedFeatures(box, { layers: ['traf'] }).filter(function (f) { return f.properties && f.properties.s != null && isFinite(+f.properties.s); });
    if (!fs.length || !govAt(e.lngLat) || govAt(e.lngLat)[6] !== GOVA.ny[6]) return;
    showPop(m, e.lngLat, '<div class="wtrbig">' + Math.round(+fs[0].properties.s) + ' ' + T('מ"ש', 'mph') + T(' יעצט', ' now') + '</div><div class="wtrsrc">' + T('מקור: ', 'Source: ') + 'NYC DOT · ' + T('לייוו', 'live') + '</div>');
  }
  var hooked = null;
  function hook(m) { if (hooked === m) return; hooked = m; m.on('click', onClick); var t = 0; m.on('moveend', function () { clearTimeout(t); t = setTimeout(bar, 150); });
    m.on('styledata', function () { if (S.on && !S.closed && S.ready) setTimeout(draw, 0); }); S.ready = true; }
  // every minute while on: the server's Shabbos state every 5 min (one small request), the bar's visibility
  setInterval(function () { if (!S.on || document.hidden) return; var m = M(); if (!m) return;
    if (Date.now() - S.cfgT > 299000) { loadCfg().then(function () { if (!S.closed) return loadCountries(); }).then(draw); return; } }, 60000);
  setInterval(barShow, 1200);
  // ---------- the switch inside the traffic sheet (travel.js openTraffic calls WTR.sheet) ----------
  function sheetStatus() { var st = document.getElementById('wtrst'), b = document.getElementById('wtrtog'); if (!st) return;
    if (b) b.textContent = S.on ? T('אויסמאכן', 'Turn off') : T('אנשטעלן', 'Turn on');
    if (!S.on) { st.textContent = T('אויסגעמאכט.', 'Off.'); return; }
    if (S.closed) { st.textContent = T('יעצט פארמאכט (שבת קודש).', 'Closed now (Shabbos).'); return; }
    if (!M()) { st.textContent = T('די מעפ קען דאס נישט ווייזן אויף דעם טעלעפאן.', 'This phone\'s map can\'t show it.'); return; }
    if (!S.cfg) { st.textContent = '…'; return; }
    var srcs = []; for (var k in GOVA) if (srcs.indexOf(GOVA[k][6]) < 0) srcs.push(GOVA[k][6]);
    st.textContent = T('🟢 לייוו ספיד · 🟠 נאר עקסידענטן און פארמאכטע וועגן · ⚪ קיין לייוו טרעפיק', '🟢 live road speeds · 🟠 accidents and closures only · ⚪ no live traffic') + ' · ' + T('גאווערמענט: ', 'government: ') + srcs.join(' · ') + ' · ' + T('⏱ פארן-צייט: ', '⏱ drive time: ') + ETA_CREDIT; }
  function sheet() {
    var sb = document.getElementById('sbody'); if (!sb || document.getElementById('wtrbox') || !sb.querySelector('#trs')) return;
    var d = document.createElement('div'); d.id = 'wtrbox'; d.className = 'wtrbox';
    d.innerHTML = '<div class="wtrh"><b>🌍 ' + T('טרעפיק אויף דער גאנצער וועלט', 'Traffic around the world') + '</b><button type="button" class="lmebtn" id="wtrtog"></button></div><div class="src" id="wtrst"></div>';
    var h2 = sb.querySelector('h2'); if (h2 && h2.nextSibling) sb.insertBefore(d, h2.nextSibling); else sb.appendChild(d);
    d.querySelector('#wtrtog').addEventListener('click', function () { if (S.on) off(); else on(); });
    var first = null; try { first = localStorage.getItem(K); } catch (e) {}
    if (first === null && !S.on) on(); // the first time he opens 🚦 traffic, the world layer comes on (his switch is kept after that)
    sheetStatus();
  }
  var css = document.createElement('style');
  css.textContent = '#wtrbar{position:fixed;right:10px;left:62px;bottom:calc(80px + env(safe-area-inset-bottom));z-index:5;background:rgba(255,255,255,.94);color:#1d1747;border:1px solid #e3dff0;border-radius:12px;padding:5px 9px;font-size:12px;line-height:1.35;box-shadow:0 2px 10px rgba(10,5,40,.18);max-height:3.3em;overflow:hidden;cursor:pointer;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'
    + '#wtrbar[hidden]{display:none}#wtrbar .wtrno{color:#5c5470;font-weight:700}'
    + '.wtrbox{margin:8px 0 10px;padding:9px 11px;border:1px solid #e3dff0;border-radius:14px;background:#faf9ff}.wtrh{display:flex;align-items:center;justify-content:space-between;gap:8px}.wtrbox .src{margin-top:4px}'
    + '.wtrpop .maplibregl-popup-content{padding:9px 26px 9px 11px;border-radius:12px;font-size:13px;line-height:1.4;color:#1d1747}.wtrpop .wtrbig{font-size:16px;font-weight:800}.wtrpop .wtrsrc{margin-top:4px;font-size:11.5px;color:#5c5470}';
  document.head.appendChild(css);
  window.WTR = { sheet: sheet, on: on, off: off, state: function () { return { on: S.on, closed: S.closed, countries: !!S.countries, layers: (function () { var m = M(); return m ? ['wtr-cov'].filter(function (l) { return m.getLayer(l); }) : []; })() }; }, _bar: bar };
  var saved = null; try { saved = localStorage.getItem(K); } catch (e) {}
  if (saved === '1') on();
})();
