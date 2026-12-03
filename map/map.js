/* אידישע מעפ · שטעטעלע — a Yiddish world map. Tiles: OpenFreeMap (OpenStreetMap). Names: Wikidata + OSM, each with its source id.
   Your location never leaves the phone: it is only used to move the map and draw the blue dot. */
(function () {
'use strict';
var V = window.MAPV || '1';
var D = './data/';
var CAT = {
  f: { yi: 'עסן', c: '#d9480f' }, g: { yi: 'גראסערי', c: '#2b8a3e' }, b: { yi: 'בעקעריי', c: '#b7791f' },
  m: { yi: 'רעסטאראן', c: '#c92a2a' }, s: { yi: 'שול', c: '#1c64b8' }, k: { yi: 'מקוה', c: '#0b8f8f' },
  c: { yi: 'בית החיים', c: '#5c5470' }, z: { yi: 'קברי צדיקים', c: '#7b2cbf' },
  u: { yi: 'נישט געטשעקט', c: '#9a94a8' }, h: { yi: 'הכנסת אורחים', c: '#e8590c' }
};
var FOOD = 'fgbmu';      // places with a hechsher question
var KZ = 6;               // kosher cells are z6 tiles
var SHOW_KOSHER_Z = 7;    // below this: count bubbles per cell
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var store = { get: function (k, d) { try { var v = localStorage.getItem('jm_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
              set: function (k, v) { try { localStorage.setItem('jm_' + k, JSON.stringify(v)); } catch (e) {} } };
function getJSON(u) { return fetch(u + (u.indexOf('?') < 0 ? '?v=' : '&v=') + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
function toast(t, ms) { var el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { el.hidden = true; }, ms || 3200); }

var activeCats = store.get('cats', { f: 1, g: 1, b: 1, m: 1, s: 0, k: 0, c: 0, z: 1, u: 0 });
if (activeCats.z == null) activeCats.z = 1;   // v187: new kevarim layer on by default; 'u' (not verified) stays off

/* ---------- engines: MapLibre (vector, Yiddish labels) or, if the phone can't run it, a light Leaflet map ---------- */
var E = null;
function globeZoom() { var w = window.innerWidth || 360, h = (window.innerHeight || 640) - 190, d = Math.max(200, Math.min(w, h)) * 0.84; return Math.log(d * Math.PI / 512) / Math.LN2; }   // the whole ball in one shot, a little smaller than the screen
var start = store.get('view201', null) || { c: [-25, 32], z: globeZoom() };   // v201: the first open shows the globe
var CATS_ALL = ['f', 'g', 'b', 'm', 's', 'k', 'c'];
function catColor(c) { return (CAT[c] || {}).c || '#555'; }
function fc(features) { return { type: 'FeatureCollection', features: features }; }
function pt(lon, lat, props) { return { type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] }, properties: props || {} }; }
function loading(on, txt) { var l = $('loading'); if (!l) return; l.hidden = !on; if (txt) $('ltxt').textContent = txt; }

/* v200: every tile's names -> Yiddish letters, in 2 helper threads so the phone stays smooth */
var yiW = null, yiWid = 0, yiWcb = {}, yiWn = 0;
function yiWorkers() {
  if (yiW !== null) return yiW;
  try { yiW = [0, 1].map(function () { var w = new Worker('./yiw.js?v=' + V); w.onmessage = function (e) { var cb = yiWcb[e.data.id]; if (cb) { delete yiWcb[e.data.id]; cb(e.data.buf); } }; w.onerror = function () { yiW = false; }; return w; }); }
  catch (e) { yiW = false; }
  return yiW;
}
function yiRewrite(buf, z, x, y) {
  if (window.MAPEN) return Promise.resolve(buf); /* v210: English mode keeps the map's own (local-language) names */
  var ws = yiWorkers();
  if (!ws) { try { return Promise.resolve(YiStreets.rewriteTile(buf, z, x, y)); } catch (e) { return Promise.resolve(buf); } }
  return new Promise(function (res) {
    var id = ++yiWid, copy = buf.slice(0), done = false;
    var tm = setTimeout(function () { if (done) return; done = true; delete yiWcb[id]; try { res(YiStreets.rewriteTile(buf, z, x, y)); } catch (e) { res(buf); } }, 7000);
    yiWcb[id] = function (b) { if (done) return; done = true; clearTimeout(tm); res(b); };
    try { ws[(yiWn++) % ws.length].postMessage({ id: id, buf: copy, z: z, x: x, y: y }, [copy]); } catch (e) { done = true; clearTimeout(tm); delete yiWcb[id]; res(buf); }
  });
}
function glEngine(onReady, onFail) {
  maplibregl.setRTLTextPlugin('./vendor/mapbox-gl-rtl-text.js?v=023', false);
  maplibregl.addProtocol('yi', function (params, ctl) {
    var url = 'https://' + params.url.replace(/^yi:\/\//, '');
    if (params.type === 'json') return fetch(url, { signal: ctl && ctl.signal }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.tiles) j.tiles = j.tiles.map(function (t) { return t.replace(/^https:\/\//, 'yi://'); }); return { data: j }; });
    return fetch(url, { signal: ctl && ctl.signal }).then(function (r) { if (!r.ok) throw new Error('tile ' + r.status); return r.arrayBuffer(); }).then(function (buf) {
      var mm = url.match(/\/(\d+)\/(\d+)\/(\d+)\.pbf/);
      if (!mm) return { data: buf };
      return yiRewrite(buf, +mm[1], +mm[2], +mm[3]).then(function (b) { return { data: b }; });
    });
  });
  var map, failed = false, ready = false;
  try {
    map = new maplibregl.Map({ container: 'map', style: './style.json?v=' + V, center: start.c, zoom: start.z,
      attributionControl: false, dragRotate: false, pitchWithRotate: false, maxPitch: 0, fadeDuration: 0 });
  } catch (e) { return onFail(e); }
  var fail = function (why) { if (failed || ready) return; failed = true; try { map.remove(); } catch (e) {} onFail(why); };
  map.on('error', function (ev) { var m = String(ev && ev.error && ev.error.message || ''); if (!ready && /webgl|context/i.test(m)) fail(m); });
  map.getCanvas().addEventListener('webglcontextlost', function () { if (!ready) fail('context lost'); });
  // fall back only if the map can't even read its style in 40 s (a dead or blocked GL), not when tiles are merely slow
  var watchdog = setTimeout(function () { if (!ready) fail('slow'); }, 40000);
  map.once('styledata', function () { clearTimeout(watchdog); setTimeout(function () { loading(false); }, 2500); });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap · Wikidata' }), 'bottom-right');
  var api = {
    kind: 'gl', map: map,
    zoom: function () { return map.getZoom(); },
    center: function () { var c = map.getCenter(); return { lng: c.lng, lat: c.lat }; },
    bounds: function () { var b = map.getBounds(); return { w: b.getWest(), s: b.getSouth(), e: b.getEast(), n: b.getNorth() }; },
    fly: function (lon, lat, z) { map.flyTo({ center: [lon, lat], zoom: z, speed: 1.6, essential: true }); },
    fit: function (w, s, e, n) { map.fitBounds([[w, s], [e, n]], { padding: { top: 200, bottom: 90, left: 40, right: 40 }, maxZoom: 17 }); },
    setPlaces: function (list, cats) {
      if (!map.getSource('k')) return;
      map.getSource('k').setData(fc(list.filter(function (p) { return cats[p.cat]; }).map(function (p) { return pt(p.lon, p.lat, { id: p.id, cat: p.cat, n: pnm(p) }); })));
    },
    setWorld: function (w) { if (map.getSource('kw')) map.getSource('kw').setData(fc(w.map(function (x) { return pt(x.lon, x.lat, { n: x.n }); }))); },
    setNames: function (rows) {
      if (!map.getSource('yi')) return;
      map.getSource('yi').setData(fc(rows.map(function (r) { return pt(r[0], r[1], { yi: r[2], cur: r[3] && r[3] !== r[2] ? r[3] : '', z: r[4] < 3 ? 3 : r[4], id: r[5] }); })));
    },
    setMe: function (lon, lat, acc) { if (map.getSource('me')) map.getSource('me').setData(fc([pt(lon, lat)]));
      if (map.getSource('meacc')) map.getSource('meacc').setData(acc && acc > 25 && acc < 5000 ? { type: 'Feature', geometry: { type: 'Polygon', coordinates: [circlePts(lon, lat, acc)] }, properties: {} } : fc([])); },
    flyMe: function (lon, lat) { var z = map.getZoom(); map.flyTo({ center: [lon, lat], zoom: z >= 15 && z <= 18 ? z : 16, speed: 1.15, curve: 1.6, maxDuration: 6000, essential: true }); },
    world: function () { map.flyTo({ center: [-25, 32], zoom: globeZoom(), speed: 1.1, curve: 1.42, maxDuration: 5000, essential: true }); },
    pan: function (lon, lat) { map.easeTo({ center: [lon, lat], duration: 700 }); },
    onUserMove: function (cb) { map.on('dragstart', cb); },
    onLongPress: function (cb) {
      var c = map.getCanvasContainer(), tm = null, sx = 0, sy = 0;
      var cancel = function () { clearTimeout(tm); tm = null; };
      c.addEventListener('touchstart', function (e) { cancel(); if (e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
        tm = setTimeout(function () { tm = null; var r = c.getBoundingClientRect(), ll = map.unproject([sx - r.left, sy - r.top]); if (navigator.vibrate) try { navigator.vibrate(25); } catch (er) {} cb(ll.lng, ll.lat); }, 650); }, { passive: true });
      c.addEventListener('touchmove', function (e) { if (tm && (e.touches.length > 1 || Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10)) cancel(); }, { passive: true });
      c.addEventListener('touchend', cancel, { passive: true }); c.addEventListener('touchcancel', cancel, { passive: true });
      map.on('contextmenu', function (e) { cb(e.lngLat.lng, e.lngLat.lat); });
    },
    setSaved: function (pts) {
      if (!map.getSource('saved')) return;
      map.getSource('saved').setData(fc(pts.map(function (x) { return pt(x.lon, x.lat, { k: x.k }); })));
    },
    setTrip: function (d) {
      if (!map.getSource('tripL')) return;
      if (!d) { map.getSource('tripL').setData(fc([])); map.getSource('tripS').setData(fc([])); return; }
      map.getSource('tripL').setData(fc(d.legs.map(function (l) { return { type: 'Feature', geometry: { type: 'LineString', coordinates: l.g }, properties: { m: l.m } }; })));
      map.getSource('tripS').setData(fc(d.stops.map(function (s) { return pt(s.lon, s.lat, { i: s.i }); })));
    },
    setPin: function (lon, lat) { if (map.getSource('pin')) map.getSource('pin').setData(fc([pt(lon, lat)])); },
    setPoi: function (list, onTap) { (this._pm || []).forEach(function (mk) { mk.remove(); }); this._pm = list.map(function (x) { var el = document.createElement('button'); el.type = 'button'; el.className = 'poim'; el.textContent = x.i; el.addEventListener('click', function (ev) { ev.stopPropagation(); onTap(x.r); }); return new maplibregl.Marker({ element: el }).setLngLat([x.lon, x.lat]).addTo(map); }); },
    /* v204: keyed icon layers, keyed dashed lines, the driving car */
    setMarks: function (key, list, onTap) { this._mk = this._mk || {}; (this._mk[key] || []).forEach(function (mk) { mk.remove(); }); this._mk[key] = (list || []).map(function (x) { var el = document.createElement('button'); el.type = 'button'; el.className = 'poim ' + (x.cls || ''); el.textContent = x.i; el.addEventListener('click', function (ev) { ev.stopPropagation(); onTap && onTap(x.r); }); return new maplibregl.Marker({ element: el }).setLngLat([x.lon, x.lat]).addTo(map); }); },
    setLines: function (key, g, color) { var id = 'ln_' + key; if (!map.getSource(id)) { if (!g) return; map.addSource(id, { type: 'geojson', data: g }); map.addLayer({ id: id, type: 'line', source: id, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color || '#e8590c', 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.5, 16, 8], 'line-opacity': 0.9, 'line-dasharray': [1.2, 0.8] } }, map.getLayer('me-halo') ? 'me-halo' : undefined); return; } map.getSource(id).setData(g || fc([])); },
    setCar: function (lon, lat, hd, html) { if (lon == null) { if (this._car) { this._car.remove(); this._car = null; this._carH = ''; } this.unfix(1); return; }
      if (!this._car) { var el = document.createElement('div'); el.className = 'carm'; this._car = new maplibregl.Marker({ element: el, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat([lon, lat]).addTo(map); }
      if (html && html !== this._carH) { this._car.getElement().innerHTML = html; this._carH = html; } this._car.setLngLat([lon, lat]); if (hd != null && isFinite(hd)) this._car.setRotation(hd);
      /* v214 (the user 9:29 AM: "the arrow is moving, only the map… make sure it stays stable"): while following, the car is a FIXED picture on the screen and only the map moves under it */
      this._car.getElement().style.visibility = this._dfix ? 'hidden' : ''; if (this._dfix) this._fixShow(); },
    _fixShow: function () { if (!this._carH) return; var f = this._fix; if (!f) { f = this._fix = document.createElement('div'); f.className = 'carfix'; f.setAttribute('aria-hidden', 'true'); map.getContainer().appendChild(f); }
      if (f._h !== this._carH) { f.innerHTML = this._carH; f._h = this._carH; } if (this._fixY) f.style.top = this._fixY + 'px'; f.style.display = ''; },
    _meVis: function (on) { ['me-halo', 'me', 'meacc', 'me-dot', 'me-arrow'].forEach(function (id) { if (map.getLayer(id)) try { map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); } catch (e) {} }); },
    unfix: function (gone) { this._dfix = 0; this._ft = 0; if (this._fix) { if (gone) { this._fix.remove(); this._fix = null; } else this._fix.style.display = 'none'; } if (this._car) this._car.getElement().style.visibility = ''; },
    setSat: function (on) { /* v206: satellite view — USGS/USDA orthoimagery (US, public domain) over Sentinel-2 cloudless 2016 by EOX (world, CC BY 4.0) */
      if (!map.getSource('sat_w')) { if (!on) return; var lys = map.getStyle().layers || [], first = null; for (var i = 0; i < lys.length; i++) { if (lys[i].type === 'symbol') { first = lys[i].id; break; } }
        map.addSource('sat_w', { type: 'raster', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'], tileSize: 256, maxzoom: 14, attribution: 'Sentinel-2 cloudless 2016 by EOX (CC BY 4.0)' });
        map.addSource('sat_us', { type: 'raster', tiles: ['https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 16, bounds: [-125, 24.3, -66.8, 49.5], attribution: 'USGS The National Map / USDA' });
        map.addLayer({ id: 'sat_w', type: 'raster', source: 'sat_w' }, first || undefined); map.addLayer({ id: 'sat_us', type: 'raster', source: 'sat_us', minzoom: 8 }, first || undefined); return; }
      ['sat_w', 'sat_us'].forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); }); },
    setGTraf: function (g) { /* v208: traffic from our own drivers' GPS speeds */ if (!map.getSource('gtraf')) { if (!g) return; var bl = map.getLayer('route-line') ? 'route-line' : undefined; map.addSource('gtraf', { type: 'geojson', data: g }); map.addLayer({ id: 'gtraf', type: 'line', source: 'gtraf', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2.5, 15, 7], 'line-opacity': 0.8 } }, bl); return; } map.getSource('gtraf').setData(g || fc([])); },
    setTraffic: function (g) { if (!map.getSource('traf')) { if (!g) return; var bl = map.getLayer('route-line') ? 'route-line' : undefined; map.addSource('traf', { type: 'geojson', data: g }); map.addLayer({ id: 'traf', type: 'line', source: 'traf', filter: ['!=', ['geometry-type'], 'Point'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 2, 14, 6], 'line-opacity': 0.85 } }, bl);
      /* v221 (the user Nov 6 1:06 AM, worldwide traffic): accidents / jams / roadworks / closures and sensor speeds as dots; tap = what it is */
      map.addLayer({ id: 'traf-pt', type: 'circle', source: 'traf', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-color': ['get', 'c'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, ['coalesce', ['get', 'r0'], 2.5], 12, ['coalesce', ['get', 'r1'], 7]], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 4, 0.5, 12, 1.5], 'circle-opacity': 0.92 } }, bl);
      map.on('click', 'traf-pt', function (e) { var f = e.features && e.features[0]; if (!f || !f.properties.t) return; new maplibregl.Popup({ closeButton: true, maxWidth: '260px' }).setLngLat(f.geometry.coordinates).setText(f.properties.t).addTo(map); });
      return; } map.getSource('traf').setData(g || fc([])); },
    follow: function (lon, lat, hd, o) { var bg = hd != null && isFinite(hd) ? hd : map.getBearing();
      if (o && o.drive) { var H = map.getContainer().clientHeight || 600, pad = { top: Math.round(H * 0.46), bottom: 0, left: 0, right: 0 }; /* v205: the arrow sits low on the screen, more road ahead */
        /* v214: heading-up, the car stays put (centre, lower third); each GPS fix glides the map for about as long as the gap between fixes, so it never jumps */
        this._fixY = Math.round(pad.top + (H - pad.top) / 2); if (!this._dfix) this._meVis(false); this._dfix = 1; if (this._car) this._car.getElement().style.visibility = 'hidden'; this._fixShow();
        var now = Date.now(), dt = this._ft ? now - this._ft : 1000; this._ft = now; var dur = Math.max(300, Math.min(1600, dt * 1.05));
        var zz = o.zoom || 16.8; if (!this._dcam) { this._dcam = 1; try { if (map.getMaxPitch() < 50) map.setMaxPitch(60); } catch (e) {} /* v220: tilt while driving */ map.jumpTo({ center: [lon, lat], zoom: zz, bearing: bg, pitch: 45, padding: pad }); } else map.easeTo({ center: [lon, lat], zoom: zz, bearing: bg, pitch: 45, padding: pad, duration: dur, easing: function (t) { return t; }, essential: true }); return; }
      if (map.getZoom() < 15) map.jumpTo({ center: [lon, lat], zoom: 16.5 }); else map.easeTo({ center: [lon, lat], duration: 900, bearing: bg }); },
    unfollow: function () { this._dcam = 0; this.unfix(1); this._meVis(true); map.easeTo({ pitch: 0, bearing: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 700 }); setTimeout(function () { try { if (map.getPitch() < 1) map.setMaxPitch(0); } catch (e) {} }, 900); },
    setCircle: function (c) {
      var data = c ? { type: 'Feature', geometry: { type: 'Polygon', coordinates: [circlePts(c.lon, c.lat, c.m)] }, properties: {} } : fc([]);
      if (!map.getSource('circ')) {
        map.addSource('circ', { type: 'geojson', data: data });
        var before = map.getLayer('k-dot') ? 'k-dot' : undefined;
        map.addLayer({ id: 'circ-f', type: 'fill', source: 'circ', paint: { 'fill-color': '#2b1d5e', 'fill-opacity': 0.07 } }, before);
        map.addLayer({ id: 'circ-l', type: 'line', source: 'circ', paint: { 'line-color': '#2b1d5e', 'line-width': 2.5, 'line-dasharray': [2, 1.5], 'line-opacity': 0.7 } }, before);
      } else map.getSource('circ').setData(data);
    },
    setRoute: function (coords) { if (map.getSource('route')) map.getSource('route').setData(coords ? { type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: {} } : fc([])); if (map.getSource('route-done')) map.getSource('route-done').setData(fc([])); },
    /* v215: split the route at the car — behind (light) and ahead (dark) */
    setRouteProg: function (g, i, pt) { var a = map.getSource('route'), b = map.getSource('route-done'); if (!a || !b) return; if (!g) { b.setData(fc([])); return; }
      var ln = function (c) { return c.length > 1 ? { type: 'Feature', geometry: { type: 'LineString', coordinates: c }, properties: {} } : fc([]); };
      a.setData(ln([pt].concat(g.slice(i + 1)))); b.setData(ln(g.slice(0, i + 1).concat([pt]))); },
    onMove: function (cb) { map.on('moveend', cb); }
  };
  map.on('style.load', function () {
    try { map.setProjection({ type: 'globe' }); } catch (e) {}
    try { map.setSky({ 'sky-color': '#0b1030', 'horizon-color': '#9fc4ff', 'fog-color': '#ffffff', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.8, 'fog-ground-blend': 0.9, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] }); } catch (e) {}
  });
  map.on('load', function () {
    ready = true; clearTimeout(watchdog);
    var a = document.querySelector('.maplibregl-ctrl-attrib'); if (a) { a.classList.remove('maplibregl-compact-show'); a.removeAttribute('open'); }
    map.addSource('yi', { type: 'geojson', data: fc([]) });
    [3, 5, 6, 7, 8, 9, 10, 11, 12].forEach(function (z) {
      map.addLayer({ id: 'yi-' + z, type: 'symbol', source: 'yi', minzoom: z - 0.01, filter: ['==', ['get', 'z'], z],
        layout: { 'text-field': ['get', 'yi'],
          'text-font': ['Noto Sans Bold'], 'text-size': z <= 5 ? 15 : z <= 8 ? 14 : 13, 'text-max-width': 9, 'text-padding': 3 },
        paint: { 'text-color': '#2b1d5e', 'text-halo-color': 'rgba(255,250,235,.95)', 'text-halo-width': 1.8 } });
      map.on('click', 'yi-' + z, function (e) { if (e.features && e.features[0]) openName(e.features[0].properties.id); });
    });
    map.addSource('route', { type: 'geojson', data: fc([]) });
    /* v215 (the user Nov 4 10:41 AM): the part already driven is light, the part still ahead is dark */
    map.addSource('route-done', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'route-done', type: 'line', source: 'route-done', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#9a92c4', 'line-width': 5, 'line-opacity': 0.45 } }); /* faded (also in the night look, which inverts the map's colours) */
    map.addLayer({ id: 'route-case', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f2c96e', 'line-width': 10 } });
    map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#24127a', 'line-width': 6 } });
    /* v215 (the user Nov 4 10:41 AM): one-way streets get small arrows in the driving direction (OpenStreetMap oneway tag, from the map tiles themselves) */
    try { var oc = document.createElement('canvas'); oc.width = 40; oc.height = 24; var ox = oc.getContext('2d'); ox.fillStyle = 'rgba(70,64,110,.85)'; ox.beginPath(); ox.moveTo(4, 9); ox.lineTo(24, 9); ox.lineTo(24, 3); ox.lineTo(37, 12); ox.lineTo(24, 21); ox.lineTo(24, 15); ox.lineTo(4, 15); ox.closePath(); ox.fill();
      map.addImage('ow-arrow', ox.getImageData(0, 0, 40, 24), { pixelRatio: 2 });
      map.addLayer({ id: 'oneway', type: 'symbol', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 15, filter: ['all', ['in', ['get', 'oneway'], ['literal', [1, -1]]], ['!', ['in', ['get', 'class'], ['literal', ['path', 'track', 'rail', 'transit', 'ferry']]]]],
        layout: { visibility: localStorage.getItem('jm_ow') === '0' ? 'none' : 'visible', 'symbol-placement': 'line', 'symbol-spacing': 90, 'icon-image': 'ow-arrow', 'icon-size': ['interpolate', ['linear'], ['zoom'], 15, 0.75, 18, 1.1], 'icon-rotate': ['case', ['==', ['get', 'oneway'], -1], 180, 0], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': false, 'icon-ignore-placement': true } }, 'route-done');
    } catch (e) {}
    map.addSource('k', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'k-dot', type: 'circle', source: 'k', minzoom: SHOW_KOSHER_Z,
      paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 7, 4.5, 12, 7.5, 16, 11],
        'circle-color': ['match', ['get', 'cat'], 'f', CAT.f.c, 'g', CAT.g.c, 'b', CAT.b.c, 'm', CAT.m.c, 's', CAT.s.c, 'k', CAT.k.c, 'c', CAT.c.c, 'z', CAT.z.c, 'u', CAT.u.c, 'h', CAT.h.c, '#555'],
        'circle-stroke-width': 2.2, 'circle-stroke-color': '#fff' } });
    map.addLayer({ id: 'k-lbl', type: 'symbol', source: 'k', minzoom: 14.5,
      layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-max-width': 9, 'text-optional': true },
      paint: { 'text-color': ['match', ['get', 'cat'], 'f', CAT.f.c, 'g', CAT.g.c, 'b', CAT.b.c, 'm', CAT.m.c, 's', CAT.s.c, 'k', CAT.k.c, 'c', CAT.c.c, 'z', CAT.z.c, 'u', CAT.u.c, 'h', CAT.h.c, '#1f1a3a'], 'text-halo-color': '#fff', 'text-halo-width': 1.8 } });
    map.addSource('kw', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'kw-c', type: 'circle', source: 'kw', minzoom: 3.2, maxzoom: SHOW_KOSHER_Z,
      paint: { 'circle-radius': ['interpolate', ['linear'], ['get', 'n'], 1, 11, 50, 17, 500, 25, 3000, 32], 'circle-color': 'rgba(217,72,15,.9)', 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' } });
    map.addLayer({ id: 'kw-t', type: 'symbol', source: 'kw', minzoom: 3.2, maxzoom: SHOW_KOSHER_Z,
      layout: { 'text-field': ['to-string', ['get', 'n']], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
    map.on('click', 'kw-c', function (e) { var f = e.features[0]; map.flyTo({ center: f.geometry.coordinates, zoom: SHOW_KOSHER_Z + 1.5 }); });
    map.on('click', 'k-dot', function (e) { var fs = e.features || [], seen = {}, ps = []; fs.forEach(function (f) { var id = f.properties.id; if (!seen[id] && placeById[id]) { seen[id] = 1; ps.push(placeById[id]); } }); if (ps.length > 1) openStack(ps); else if (ps[0]) openPlace(ps[0]); });
    map.addSource('tripL', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'tripL-case', type: 'line', source: 'tripL', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 8, 'line-opacity': 0.85 } });
    map.addLayer({ id: 'tripL-solid', type: 'line', source: 'tripL', filter: ['in', ['get', 'm'], ['literal', ['car', 'foot', 'transit']]], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['match', ['get', 'm'], 'foot', '#2b8a3e', 'transit', '#c92a2a', '#2b1d5e'], 'line-width': 5 } });
    map.addLayer({ id: 'tripL-dash', type: 'line', source: 'tripL', filter: ['in', ['get', 'm'], ['literal', ['air', 'wait']]], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['match', ['get', 'm'], 'air', '#7b2cbf', '#9a94a8'], 'line-width': 4, 'line-dasharray': [1.5, 1.5] } });
    map.addSource('meacc', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'meacc', type: 'fill', source: 'meacc', paint: { 'fill-color': '#1c64b8', 'fill-opacity': 0.12, 'fill-outline-color': 'rgba(28,100,184,.5)' } });
    map.addSource('me', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'me-halo', type: 'circle', source: 'me', paint: { 'circle-radius': 18, 'circle-color': 'rgba(28,100,184,.18)' } });
    map.addLayer({ id: 'me-dot', type: 'circle', source: 'me', paint: { 'circle-radius': 8, 'circle-color': '#1c64b8', 'circle-stroke-width': 3, 'circle-stroke-color': '#fff' } });
    map.addSource('pin', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'pin', type: 'circle', source: 'pin', paint: { 'circle-radius': 9, 'circle-color': '#f2c96e', 'circle-stroke-width': 3, 'circle-stroke-color': '#2b1d5e' } });
    map.addSource('saved', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'saved-c', type: 'circle', source: 'saved', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 5, 12, 8, 16, 10], 'circle-color': '#f2c96e', 'circle-stroke-width': 2.5, 'circle-stroke-color': '#1d1747' } });
    map.addLayer({ id: 'saved-d', type: 'circle', source: 'saved', minzoom: 9, paint: { 'circle-radius': 2.6, 'circle-color': '#1d1747' } });
    map.on('click', 'saved-c', function (e) { var k = e.features && e.features[0] && e.features[0].properties.k, x = null; lists.forEach(function (l) { l.items.forEach(function (y) { if (y.k === k) x = y; }); }); if (x) openSavedItem(x); });
    map.addSource('tripS', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'tripS-c', type: 'circle', source: 'tripS', paint: { 'circle-radius': 12, 'circle-color': '#f2c96e', 'circle-stroke-width': 2.5, 'circle-stroke-color': '#1d1747' } });
    map.addLayer({ id: 'tripS-t', type: 'symbol', source: 'tripS', layout: { 'text-field': ['to-string', ['get', 'i']], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#1d1747' } });
    map.on('click', 'tripS-c', function () { openTrip(); });
    if (window.MAPEN) { /* v210: English mode — the map's own English names, our Yiddish label layers off */
      try { map.getStyle().layers.forEach(function (l) { if (l.type !== 'symbol') return; var tf = JSON.stringify(map.getLayoutProperty(l.id, 'text-field') || ''), src = l.source;
        if (src === 'yi' || src === 'kw') { map.setLayoutProperty(l.id, 'visibility', 'none'); return; }
        if (tf.indexOf('name:yi') >= 0 || tf.indexOf('name:en') >= 0 || tf.indexOf('"yi"') >= 0) map.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:en'], ['get', 'name']]); }); } catch (e) {}
    }
    onReady(api);
  });
}

function leafletEngine(onReady) {
  // light fallback: plain OpenStreetMap picture tiles (labels in the local language), same pins, search and cards
  loadCss('./vendor/leaflet.css?v=194');
  loadScript('./vendor/leaflet.js?v=194', function () {
    $('map').innerHTML = '';
    var m = L.map('map', { zoomControl: false, attributionControl: true, preferCanvas: true }).setView([start.c[1], start.c[0]], Math.round(start.z));
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    m.attributionControl.setPrefix('');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    var kLayer = L.layerGroup().addTo(m), wLayer = L.layerGroup().addTo(m), nLayer = L.layerGroup().addTo(m), meL = L.layerGroup().addTo(m), pinL = L.layerGroup().addTo(m), rtL = L.layerGroup().addTo(m), trL = L.layerGroup().addTo(m), svL = L.layerGroup().addTo(m);
    var names = [];
    function drawNames() {
      nLayer.clearLayers(); var z = m.getZoom(), b = m.getBounds(), n = 0;
      for (var i = 0; i < names.length && n < 120; i++) { var r = names[i]; if (r[4] > z || !b.contains([r[1], r[0]])) continue; n++;
        nLayer.addLayer(L.marker([r[1], r[0]], { icon: L.divIcon({ className: 'lname', html: '<b>' + esc(r[2]) + '</b>', iconSize: null }), keyboard: false })
          .on('click', (function (id) { return function () { openName(id); }; })(r[5]))); }
    }
    var api = {
      kind: 'leaflet', map: m,
      zoom: function () { return m.getZoom(); },
      center: function () { var c = m.getCenter(); return { lng: c.lng, lat: c.lat }; },
      bounds: function () { var b = m.getBounds(); return { w: b.getWest(), s: b.getSouth(), e: b.getEast(), n: b.getNorth() }; },
      fly: function (lon, lat, z) { m.flyTo([lat, lon], Math.round(z)); },
      fit: function (w, s, e, n) { m.fitBounds([[s, w], [n, e]], { paddingTopLeft: [40, 200], paddingBottomRight: [40, 90], maxZoom: 17 }); },
      setPlaces: function (list, cats) {
        kLayer.clearLayers(); if (m.getZoom() < SHOW_KOSHER_Z) return; var b = m.getBounds().pad(0.3);
        list.forEach(function (p) { if (!cats[p.cat] || !b.contains([p.lat, p.lon])) return;
          kLayer.addLayer(L.circleMarker([p.lat, p.lon], { radius: m.getZoom() >= 15 ? 10 : 7, color: '#fff', weight: 2, fillColor: catColor(p.cat), fillOpacity: 1 }).on('click', function () { openPlace(p); })); });
      },
      setWorld: function (w) { this._w = w; wLayer.clearLayers(); if (m.getZoom() >= SHOW_KOSHER_Z) return;
        w.forEach(function (x) { wLayer.addLayer(L.marker([x.lat, x.lon], { icon: L.divIcon({ className: 'wbub', html: String(x.n), iconSize: [34, 34] }) }).on('click', function () { m.flyTo([x.lat, x.lon], SHOW_KOSHER_Z + 2); })); }); },
      setNames: function (rows) { names = rows; drawNames(); },
      setMe: function (lon, lat, acc) { meL.clearLayers(); if (acc && acc > 25 && acc < 5000) meL.addLayer(L.circle([lat, lon], { radius: acc, color: '#1c64b8', weight: 1, fillColor: '#1c64b8', fillOpacity: 0.12, interactive: false }));
        meL.addLayer(L.circleMarker([lat, lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1c64b8', fillOpacity: 1 })); },
      flyMe: function (lon, lat) { var z = m.getZoom(); m.flyTo([lat, lon], z >= 15 && z <= 18 ? z : 16, { duration: 2.6 }); },
      world: function () { m.flyTo([30, 15], 2, { duration: 2.2 }); },
      pan: function (lon, lat) { m.panTo([lat, lon], { animate: true }); },
      onUserMove: function (cb) { m.on('dragstart', cb); },
      onLongPress: function (cb) { m.on('contextmenu', function (e) { cb(e.latlng.lng, e.latlng.lat); }); },
      setSaved: function (pts) { svL.clearLayers(); pts.forEach(function (x) { svL.addLayer(L.circleMarker([x.lat, x.lon], { radius: 8, color: '#1d1747', weight: 2.5, fillColor: '#f2c96e', fillOpacity: 1 }).on('click', function () { openSavedItem(x); })); }); },
      setTrip: function (d) {
        trL.clearLayers(); if (!d) return;
        var COL = { car: '#2b1d5e', foot: '#2b8a3e', transit: '#c92a2a', air: '#7b2cbf', wait: '#9a94a8' };
        d.legs.forEach(function (l) { var ll = l.g.map(function (c) { return [c[1], c[0]]; }); trL.addLayer(L.polyline(ll, { color: '#fff', weight: 8, opacity: 0.85, interactive: false }));
          trL.addLayer(L.polyline(ll, { color: COL[l.m] || '#2b1d5e', weight: 5, dashArray: l.m === 'air' || l.m === 'wait' ? '6 7' : null, interactive: false })); });
        d.stops.forEach(function (s) { trL.addLayer(L.marker([s.lat, s.lon], { icon: L.divIcon({ className: 'tstop', html: String(s.i), iconSize: [26, 26] }) }).on('click', function () { openTrip(); })); });
      },
      setPoi: function (list, onTap) { if (!api._pl) api._pl = L.layerGroup().addTo(m); api._pl.clearLayers(); list.forEach(function (x) { var mk = L.marker([x.lat, x.lon], { icon: L.divIcon({ className: 'poim', html: x.i, iconSize: [30, 30] }) }); mk.on('click', function () { onTap(x.r); }); api._pl.addLayer(mk); }); },
    /* v204: keyed icon layers, keyed dashed lines, the driving car */
    setMarks: function (key, list, onTap) { api._mk = api._mk || {}; if (api._mk[key]) m.removeLayer(api._mk[key]); var g = L.layerGroup(); (list || []).forEach(function (x) { var mk = L.marker([x.lat, x.lon], { icon: L.divIcon({ className: 'poim ' + (x.cls || ''), html: x.i, iconSize: [30, 30] }) }); mk.on('click', function () { onTap && onTap(x.r); }); g.addLayer(mk); }); api._mk[key] = g.addTo(m); },
    setLines: function (key, g, color) { api._ln = api._ln || {}; if (api._ln[key]) { m.removeLayer(api._ln[key]); api._ln[key] = null; } if (g) api._ln[key] = L.geoJSON(g, { style: function () { return { color: color || '#e8590c', weight: 6, opacity: 0.9, dashArray: '8 6' }; }, interactive: false }).addTo(m); },
    setCar: function (lon, lat, hd, html) { if (lon == null) { if (api._car) { m.removeLayer(api._car); api._car = null; } return; } if (html) api._carH = html; if (hd != null && isFinite(hd)) api._carD = hd;
      var ic = L.divIcon({ className: 'carm', html: '<div style="transform:rotate(' + (api._carD || 0) + 'deg)">' + (api._carH || '') + '</div>', iconSize: [40, 40] });
      if (!api._car) api._car = L.marker([lat, lon], { icon: ic, interactive: false, zIndexOffset: 1000 }).addTo(m); else { api._car.setLatLng([lat, lon]); api._car.setIcon(ic); } },
    setSat: function (on) { if (!api._sat) { if (!on) return; api._sat = L.layerGroup([L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg', { maxNativeZoom: 14, maxZoom: 19 }), L.tileLayer('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, maxZoom: 19, minZoom: 8, bounds: [[24.3, -125], [49.5, -66.8]] })]); }
      if (on) api._sat.addTo(m); else m.removeLayer(api._sat); },
    setGTraf: function (g) { if (api._gl) { m.removeLayer(api._gl); api._gl = null; } if (g) api._gl = L.geoJSON(g, { style: function (f) { return { color: f.properties.c, weight: 6, opacity: 0.8 }; } }).addTo(m); },
    setTraffic: function (g) { if (api._tl) { m.removeLayer(api._tl); api._tl = null; } if (g) api._tl = L.geoJSON(g, { style: function (f) { return { color: f.properties.c, weight: 5, opacity: 0.85 }; }, pointToLayer: function (f, ll) { var c = L.circleMarker(ll, { radius: f.properties.r1 || 6, color: '#fff', weight: 1.5, fillColor: f.properties.c, fillOpacity: 0.92 }); if (f.properties.t) c.bindPopup(String(f.properties.t).replace(/</g, '&lt;')); return c; } }).addTo(m); },
    follow: function (lon, lat, hd, o) { if (o && o.drive && o.zoom) { m.setView([lat, lon], Math.round(o.zoom), { animate: true }); return; } if (m.getZoom() < 15) m.setView([lat, lon], 16); else m.panTo([lat, lon], { animate: true }); },
    unfollow: function () {}, unfix: function () {},
    setPin: function (lon, lat) { pinL.clearLayers(); pinL.addLayer(L.circleMarker([lat, lon], { radius: 9, color: '#2b1d5e', weight: 3, fillColor: '#f2c96e', fillOpacity: 1 })); },
      setCircle: function (c) { if (api._c) { m.removeLayer(api._c); api._c = null; } if (c) api._c = L.circle([c.lat, c.lon], { radius: c.m, color: '#2b1d5e', weight: 2.5, dashArray: '8 6', fillColor: '#2b1d5e', fillOpacity: 0.07, interactive: false }).addTo(m); },
      setRoute: function (coords) { rtL.clearLayers(); if (coords) { var ll = coords.map(function (c) { return [c[1], c[0]]; }); rtL.addLayer(L.polyline(ll, { color: '#f2c96e', weight: 9 })); rtL.addLayer(L.polyline(ll, { color: '#2b1d5e', weight: 5 })); } },
      onMove: function (cb) { m.on('moveend', function () { drawNames(); if (api._w) api.setWorld(api._w); api.setPlaces(visiblePlaces(), activeCats); cb(); }); }
    };
    onReady(api);
  }, function () { loading(true, 'מ\'קען נישט לאדן די מעפ. טשעקט די קאנעקשן און פרובירט נאכאמאל.'); });
}
function loadScript(src, ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }
function loadCss(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }

function engineReady(api) {
  E = api; window.JM.map = api.map; window.JM.engine = api.kind;
  loading(false);
  E.onMove(function () { var c = E.center(); store.set('view201', { c: [+c.lng.toFixed(5), +c.lat.toFixed(5)], z: +E.zoom().toFixed(2) }); refreshKosher(); });
  // names first (small), kosher after the map has drawn
  getJSON(D + 'places_yi.json').then(function (rows) { E.setNames(rows); }).catch(function () {});
  setTimeout(loadKosherIndex, 300);
  if (myPos) showMe();
  if (E.onUserMove) E.onUserMove(function () { setFollow(false); });
  if (E.onLongPress) E.onLongPress(openSpot);
  drawTrip(); drawSaved();
  if (pendingHash) { var ph = pendingHash; pendingHash = null; setTimeout(ph, 300); }
}
function startEngine() {
  var gl = false;
  try { var cv = document.createElement('canvas'); gl = !!window.maplibregl && !!(cv.getContext('webgl2') || cv.getContext('webgl')); } catch (e) { gl = false; }
  if (gl && !/[?&]light/.test(location.search)) {
    glEngine(engineReady, function (why) { try { console.warn('map fallback:', String(why && why.message || why)); } catch (e) {} loading(true, 'לאדט א לייכטערע מעפ…'); leafletEngine(engineReady); });
  } else leafletEngine(engineReady);
}
function catList() { return Object.keys(CAT).filter(function (c) { return activeCats[c]; }); }
var PLAIN = false; /* v207 (the user 11:23 PM): the 🗺️ box = ONLY a map (no category pins); the 🧳 box brings them back */
function applyCats() {
  if (E) E.setPlaces(PLAIN ? [] : visiblePlaces(), activeCats);
  store.set('cats', activeCats); updateWorld(); updateHint(); fdots();
}
function fdots() {
  var el = $('fdots'); if (!el) return;
  el.innerHTML = catList().map(function (c) { return '<i style="--c:' + CAT[c].c + '"></i>'; }).join('');
}
$('ftog').addEventListener('click', function () { $('top').classList.toggle('fopen'); setTopH(); });
setTimeout(fdots, 0);
document.querySelectorAll('.chip[data-c]').forEach(function (b) {
  b.classList.toggle('on', !!activeCats[b.dataset.c]);
  b.addEventListener('click', function () { var c = b.dataset.c; activeCats[c] = activeCats[c] ? 0 : 1; b.classList.toggle('on', !!activeCats[c]); applyCats(); if (c === 'k') mkChip(); if (c === 'h' && activeCats[c]) { FORCE_ORG = null; LST.cat = 'h'; LST.q = ''; LST.scroll = 0; LST.sortedFor = ''; openAllList(); } });
});

/* ---------- kosher data: prebuilt cells from OSM (diet:kosher), loaded per visible area ---------- */
var kIndex = null, cellsLoaded = {}, cellsLoading = {}, places = [], placeById = {};
function loadKosherIndex() {
  getJSON(D + 'k/index.json').then(function (ix) { kIndex = ix; updateWorld(); refreshKosher(); }).catch(function () { kIndex = { cells: {}, world: [] }; });
}
function updateWorld() {
  if (!kIndex || !E) return;
  var on = catList();
  E.setWorld((kIndex.world || []).map(function (w) {
    var n = 0; on.forEach(function (c) { n += (w[3] && w[3][c]) || 0; });
    return n ? { lon: w[0], lat: w[1], n: n } : null;
  }).filter(Boolean));
}
function lon2t(lon, z) { return Math.floor((lon + 180) / 360 * Math.pow(2, z)); }
function lat2t(lat, z) { lat = Math.max(-85, Math.min(85, lat)); var r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z)); }
function visibleCells() {
  var b = E.bounds(), out = [], n = Math.pow(2, KZ);
  var x0 = lon2t(b.w, KZ), x1 = lon2t(b.e, KZ), y0 = lat2t(b.n, KZ), y1 = lat2t(b.s, KZ);
  if (x1 - x0 > 8) x1 = x0 + 8; if (y1 - y0 > 8) y1 = y0 + 8;
  for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) out.push(KZ + '/' + ((x % n) + n) % n + '/' + y);
  return out;
}
function refreshKosher() {
  updateHint();
  if (!kIndex || !E || E.zoom() < SHOW_KOSHER_Z - 0.5) return;
  var cand = [];
  visibleCells().forEach(function (k) {
    if (!kIndex.cells[k]) return;
    var sp = kIndex.split && kIndex.split[k];
    if (!sp) { cand.push(k); return; }
    // dense area: load only the z8 parts in view
    var b = E.bounds();
    sp.forEach(function (sk) { var q = sk.split('/'), z = +q[0], x = +q[1], y = +q[2]; if (x >= lon2t(b.w, z) && x <= lon2t(b.e, z) && y >= lat2t(b.n, z) && y <= lat2t(b.s, z)) cand.push(sk); });
  });
  var todo = cand.filter(function (k) { return !cellsLoaded[k] && !cellsLoading[k]; });
  todo.slice(0, 24).forEach(function (k) {
    cellsLoading[k] = 1;
    getJSON(D + 'k/' + k + '.json').then(function (rows) { cellsLoaded[k] = 1; addPlaces(rows, 'cell'); }).catch(function () {}).then(function () { delete cellsLoading[k]; });
  });
  if (E.zoom() >= 14) liveTopUp();
}
function rowP(r) { return { lon: r[0], lat: r[1], cat: r[2], n: r[3], ny: r[4], addr: r[5], tel: r[6], web: r[7], hech: r[8], id: r[9], src: r[10] || 'OpenStreetMap', oh: r[11] || '', surl: r[12] || '', note: r[13] || '' }; }
function addPlaces(rows, isLive) {
  var added = 0;
  rows.forEach(function (r) {
    if (!r || r.length < 10) return;
    var p = rowP(r); if (isLive) p.live = 1;
    var old = placeById[p.id];
    if (old) {
      // the prebuilt row (checked against the kosher lists) wins over a live OpenStreetMap row
      if (old.live && !isLive) { for (var k in p) old[k] = p[k]; delete old.live; added++; }
      return;
    }
    placeById[p.id] = p; places.push(p); added++;
  });
  if (added) renderPlaces();
}
var renderT = 0;
function renderPlaces() {
  clearTimeout(renderT);
  renderT = setTimeout(function () {
    if (E) E.setPlaces(visiblePlaces(), activeCats);
    updateHint();
  }, 60);
}
// live top-up from Overpass for the visible street area (zoomed in only), cached on the phone for 7 days
var LIVE_TTL = 7 * 864e5, liveBusy = false;
function liveTopUp() {
  if (liveBusy) return;
  var c = E.center(), z = 12, key = 'ov2_' + lon2t(c.lng, z) + '_' + lat2t(c.lat, z);
  var cache = store.get(key, null);
  if (cache && Date.now() - cache.t < LIVE_TTL) { addPlaces(cache.rows, true); return; }
  var n = Math.pow(2, z), x = lon2t(c.lng, z), y = lat2t(c.lat, z);
  var w = x / n * 360 - 180, e = (x + 1) / n * 360 - 180;
  var lat = function (yy) { var t = Math.PI - 2 * Math.PI * yy / n; return 180 / Math.PI * Math.atan(0.5 * (Math.exp(t) - Math.exp(-t))); };
  var s = lat(y + 1), no = lat(y);
  var q = '[out:json][timeout:20][bbox:' + s.toFixed(4) + ',' + w.toFixed(4) + ',' + no.toFixed(4) + ',' + e.toFixed(4) + '];(nwr["diet:kosher"~"^(yes|only)$"];nwr["amenity"="place_of_worship"]["religion"="jewish"];nwr["amenity"="mikveh"];nwr["landuse"="cemetery"]["religion"="jewish"];nwr["amenity"="grave_yard"]["religion"="jewish"];);out center tags;';
  liveBusy = true;
  var ov = function (u) { return fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
  ov('https://overpass-api.de/api/interpreter').catch(function () { return ov('https://maps.mail.ru/osm/tools/overpass/api/interpreter'); })
    .then(function (j) { var rows = (j.elements || []).map(osmRow).filter(Boolean); store.set(key, { t: Date.now(), rows: rows }); addPlaces(rows, true); })
    .catch(function () {}).then(function () { setTimeout(function () { liveBusy = false; }, 4000); });
}
var NONORTH = /\b(temple|reform|conservative|messianic|reconstructionist|liberal|progressive|humanistic|renewal)\b|liberale|progressiv|massorti|masorti/i;
function osmCat(t) {
  var a = t.amenity, s = t.shop;
  if (t.landuse === 'cemetery' || a === 'grave_yard' || t.historic === 'cemetery') return t.religion === 'jewish' ? 'c' : '';
  if (a === 'place_of_worship') return (t.religion === 'jewish' && !NONORTH.test((t.name || '') + ' ' + (t.denomination || ''))) ? 's' : '';
  if (a === 'mikveh' || t['bath:type'] === 'mikveh') return 'k';
  if (!t['diet:kosher'] && !t.kosher) return '';
  // v187: diet:kosher=yes alone means "has some kosher items" (Wawa, Tesco, Subway): grey, not verified
  if (!(t['diet:kosher'] === 'only' || t.kosher === 'only' || osmHech(t))) return 'u';
  if (/^(bakery|pastry|confectionery)$/.test(s)) return 'b';
  if (s === 'butcher') return 'm';
  if (/^(restaurant|fast_food|cafe|food_court|ice_cream|pub|bar|biergarten)$/.test(a) || t.craft === 'caterer') return 'f';
  if (s) return 'g';
  return '';
}
function osmHech(t) {
  var h = t['kosher:certification'] || t['diet:kosher:certification'] || t['diet:kosher:certifier'] || t['certification:certifier'] || t['kashrut'] || '';
  return /^(yes|no|only|kosher|diet:kosher|unknown)$/i.test(h) ? '' : h;
}
function osmRow(e) {
  var t = e.tags || {}, cat = osmCat(t); if (!cat) return null;
  var lat = e.lat != null ? e.lat : e.center && e.center.lat, lon = e.lon != null ? e.lon : e.center && e.center.lon; if (lat == null) return null;
  var addr = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', ');
  return [+lon.toFixed(5), +lat.toFixed(5), cat, t.name || t['name:en'] || '', t['name:yi'] || t['name:he'] || '', addr, t.phone || t['contact:phone'] || '', t.website || t['contact:website'] || '', osmHech(t), e.type[0] + e.id, '', t.opening_hours || ''];
}
function inView(p) { var b = E.bounds(); return p.lon >= b.w && p.lon <= b.e && p.lat >= b.s && p.lat <= b.n; }
function updateHint() {
  if (!E) return;
  var h = $('hint'), z = E.zoom();
  h.hidden = true; return;   /* v200.1 (the user 3:5x PM "why is that coming up?"): no hint banners over the map */
}


/* ---------- hechsher ---------- */
var HECH = [
  [/hisachdus|hisachdut|hisachdus harabanim|hisachdus harabonim|התאחדות|הסתדרות|crc of ny|central rabbinical congress/i, 'התאחדות הרבנים (CRC)'],
  [/tarno?pol|tarnipol|טארנאפאל/i, 'טארנאפאל'], [/kiryas joel|kj kosher|קרית יואל/i, 'קרית יואל (KJ)'],
  [/satmar|סאטמאר|yetev lev/i, 'סאטמאר'], [/volov|וואלאוו/i, 'וואלאווער'], [/tartikov|טארטיקאוו/i, 'טארטיקאוו'],
  [/badatz|eid[ao]h|edah|eida|בד"ץ|בדץ|עדה/i, 'בד"ץ העדה החרדית'], [/machzik/i, 'מחזיקי הדת'], [/kedassia/i, 'קדושה (Kedassia)'],
  [/\bkaj\b|k'?hal adath/i, 'KAJ'], [/kof[- ]?k/i, 'Kof-K'], [/star[- ]?k/i, 'Star-K'], [/star[- ]?d\b/i, 'Star-K (Star-D)'], [/\bcrc\b|chicago rabbinical/i, 'cRc'],
  [/\bou\b|orthodox union/i, 'OU'], [/\bok\b|ok kosher/i, 'OK'], [/klbd|london beth din/i, 'KLBD'], [/manchester|\bmbd\b/i, 'MBD'],
  [/\bmk\b|montreal/i, 'MK'], [/\bcor\b/i, 'COR'], [/kehilla/i, 'Kehilla'], [/\brcc\b/i, 'RCC'], [/\bksa\b/i, 'KSA'], [/vaad|va'ad|ועד/i, null], [/rabbanut|רבנות/i, 'רבנות']
];
function canonHech(s) {
  if (!s) return '';
  s = String(s).trim();
  if (/^(yes|no|only|diet:kosher|kosher|unknown)$/i.test(s)) return '';
  for (var i = 0; i < HECH.length; i++) if (HECH[i][0].test(s)) return HECH[i][1] || s;
  return s.length > 40 ? s.slice(0, 40) + '…' : s;
}
var hechFilter = store.get('hech', '');
function inRadius(p) { return !distF || dist(distF.lat, distF.lon, p.lat, p.lon) * 0.621371 <= distF.r; }
/* v206 (the user 8:44 PM): mikvaos split men's / women's — ONLY where the source says so (the name built from the source carries מענער / ווייבער); everything else stays 'not stated' */
var MKF = store.get('mkf', '');
function mkG(p) { var n = String(p.n || ''); return /מענער/.test(n) ? 'm' : /ווייבער/.test(n) ? 'w' : 'u'; }
function visiblePlaces() {
  if (PLAIN) return [];
  if (!hechFilter && !distF && !MKF) return places;
  return places.filter(function (p) { return (!hechFilter || FOOD.indexOf(p.cat) < 0 || canonHech(p.hech) === hechFilter) && inRadius(p) && (!MKF || p.cat !== 'k' || mkG(p) === MKF); });
}
var MKL = { '': '💧 אלע ▾', w: '👩 ווייבער ✕', m: '👨 מענער ✕', u: '❔ נישט באקאנט ✕' };
function mkChip() { var c = $('mkchip'); if (!c) return; c.hidden = !activeCats.k; c.textContent = MKL[MKF] || MKL['']; c.classList.toggle('on', !!MKF); }
function setMk(v) { MKF = v || ''; store.set('mkf', MKF); mkChip(); if (E) E.setPlaces(visiblePlaces(), activeCats); updateHint(); }
if ($('mkchip')) $('mkchip').addEventListener('click', function () {
  if (MKF) { setMk(''); return; }
  var n = { w: 0, m: 0, u: 0 }; places.forEach(function (p) { if (p.cat === 'k') n[mkG(p)]++; });
  openSheet('<span class="cat" style="--c:#0b8f8f">💧 מקוואות</span><h2>וועלכע מקוואות?</h2><div class="btns mkpick">' +
    '<button class="btn light" type="button" data-mk="w">👩 ווייבער-מקוואות <small>(' + n.w + ' דא)</small></button>' +
    '<button class="btn light" type="button" data-mk="m">👨 מענער-מקוואות <small>(' + n.m + ' דא)</small></button>' +
    '<button class="btn light" type="button" data-mk="u">❔ נישט באקאנט <small>(' + n.u + ' דא)</small></button>' +
    '<button class="btn light" type="button" data-mk="">💧 אלע</button></div><p class="tripnote">מענער / ווייבער שטייט נאר ווען דער מקור זאגט עס קלאר. ביי די מערסטע זאגט דער מקור נישט, דערפאר זענען זיי "נישט באקאנט" — מ\'טוט נישט טרעפן.</p>'); });
$('sbody').addEventListener('click', function (e) { var b = e.target.closest('[data-mk]'); if (b) { setMk(b.dataset.mk); closeSheet(); } });
function setHech(h) {
  hechFilter = h || ''; store.set('hech', hechFilter);
  var c = $('hchip'); c.classList.toggle('on', !!hechFilter); c.textContent = hechFilter ? '✡ ' + hechFilter + ' ✕' : '✡ הכשר ▾';
  if (E) E.setPlaces(visiblePlaces(), activeCats); updateHint();
}
$('hchip').addEventListener('click', function () {
  if (hechFilter) { setHech(''); return; }
  if (!E || E.zoom() < 11) { toast('זומט אריין צו א שטאט, דערנאך קלייבט א הכשר.'); return; }
  var cnt = {}; places.forEach(function (p) { var h = canonHech(p.hech); if (h && FOOD.indexOf(p.cat) >= 0 && inView(p)) cnt[h] = (cnt[h] || 0) + 1; });
  var list = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
  var h = '<h2>וועלכן הכשר?</h2><div class="sub">ווייזט נאר ערטער מיט דעם הכשר (וואו מ\'ווייסט אים)</div>';
  if (!list.length) h += '<div class="empty">אין די געגנט ווייסט די מעפ נאך נישט קיין הכשרים. זומט אריין צו א שטאט.</div>';
  list.slice(0, 40).forEach(function (k) { h += '<button class="li" type="button" data-hech="' + esc(k) + '"><b dir="auto">' + esc(k) + '</b><small>' + cnt[k] + ' ערטער</small></button>'; });
  openSheet(h);
});
$('sbody').addEventListener('click', function (e) { var b = e.target.closest('[data-hech]'); if (b) { setHech(b.dataset.hech); closeSheet(); } });

/* ---------- place sheet ---------- */
function openSheet(html) { $('sheet').classList.remove('lst', 'tsheet', 'rsheet'); tripOpen = false; $('sbody').innerHTML = html; $('sheet').hidden = false; $('sheet').scrollTop = 0; }
function closeSheet() { $('sheet').hidden = true; tripOpen = false; FORCE_ORG = null; }
$('sclose').addEventListener('click', closeSheet);
function gmaps(p) { return 'https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lon; }
var DAYS = { Mo: 'מאנטאג', Tu: 'דינסטאג', We: 'מיטוואך', Th: 'דאנערשטאג', Fr: 'פרייטאג', Sa: 'שבת', Su: 'זונטאג', PH: 'יום טוב / חגא' };
var DORD = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
// OpenStreetMap opening_hours ("Mo-Th 10:00-22:00; Fr 09:00-14:00; Sa off") in Yiddish; anything unusual is shown as written
function hoursYi(oh) {
  oh = String(oh || '').trim(); if (!oh) return '';
  if (/^24\/7$/.test(oh)) return '<div>24 שעה, יעדן טאג</div>';
  var out = [], ok = true;
  oh.split(/\s*;\s*/).forEach(function (part) {
    if (!part) return;
    var m = part.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)\s*(.*)$/);
    var days, rest;
    if (m) { days = m[1].replace(/,\s*$/, '').split(/\s*,\s*/).map(function (d) { var x = d.trim().split(/\s*-\s*/); return x.length > 1 ? DAYS[x[0]] + '–' + DAYS[x[1]] : DAYS[x[0]]; }).join(', '); rest = m[2]; }
    else if (/^\d{1,2}:\d{2}/.test(part)) { days = 'יעדן טאג'; rest = part; }
    else { ok = false; return; }
    rest = rest.trim();
    var tm;
    if (/^(off|closed)$/i.test(rest)) tm = 'פארמאכט';
    else if (/^[\d:,\s+-]+$/.test(rest) && rest) tm = '<bdi dir="ltr">' + esc(rest.replace(/\s*,\s*/g, ', ').replace(/-/g, '–')) + '</bdi>';
    else { ok = false; return; }
    out.push('<div><b>' + esc(days) + ':</b> ' + tm + '</div>');
  });
  if (!ok || !out.length) return '<div dir="ltr" style="text-align:right">' + esc(oh) + '</div>';
  return out.join('');
}
function bd(s) { s = String(s || ''); return '<bdi dir="' + (/[\u0590-\u05ff\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr') + '">' + esc(s) + '</bdi>'; }
function placeSrcUrl(p) {
  var id = String(p.id || ''), m = id.match(/^([nwr])(\d+)$/);
  if (p.surl && /^https?:\/\//.test(p.surl)) return p.surl;
  if (m && (p.src || 'OpenStreetMap').indexOf('OpenStreetMap') === 0) return 'https://www.openstreetmap.org/' + ({ n: 'node', w: 'way', r: 'relation' })[m[1]] + '/' + m[2];
  if (/^Q\d+$/.test(id)) return 'https://www.wikidata.org/wiki/' + id;
  return '';
}
function telHref(t) { return 'tel:' + String(t).split(/[;,]/)[0].replace(/[^0-9+]/g, ''); }
function openPlace(p) {
  if (!p) return;
  var c = CAT[p.cat] || { yi: '', c: '#555' }, food = FOOD.indexOf(p.cat) >= 0;
  var h = '<span class="cat" style="--c:' + c.c + '">' + esc(c.yi) + '</span>' + (p.hech && canonHech(p.hech) ? ' <span class="hx hb">✡ ' + bd(canonHech(p.hech)) + '</span>' : '');
  h += '<h2>' + bd(pnm(p) || c.yi) + '</h2>';
  if (p.n && pnm(p) !== p.n) h += '<div class="sub">' + bd(p.n) + '</div>';
  if (p.note) h += '<div class="note">' + esc(p.note) + '</div>';
  var dref = myPos ? { lat: myPos.lat, lon: myPos.lon, t: 'פון אייך' } : (distF ? { lat: distF.lat, lon: distF.lon, t: 'פונעם צענטער' } : null);
  if (dref) h += '<div class="row"><span class="k">ווייט</span><span class="v"><b>📏 ' + fmtMi(dist(dref.lat, dref.lon, p.lat, p.lon)) + '</b> <small>' + dref.t + '</small></span></div>';
  if (p.addr) h += '<div class="row"><span class="k">אדרעס</span><span class="v"><a class="alink" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(((p.n || '') + ', ' + p.addr).replace(/^, /, '')) + '" target="_blank" rel="noopener">📍 ' + bd(p.addr) + '</a></span></div>';
  else h += '<div class="row"><span class="k">אדרעס</span><span class="v"><a class="alink" href="https://www.google.com/maps/search/?api=1&query=' + p.lat + ',' + p.lon + '" target="_blank" rel="noopener">📍 ווייזן אין גוגל מעפס</a></span></div>';
  if (p.tel) h += '<div class="row"><span class="k">' + (p.cat === 'c' ? 'טעלעפאן (שומר / חברה קדישא)' : 'טעלעפאן') + '</span><span class="v">' + String(p.tel).split(/\s*;\s*/).filter(Boolean).map(function (t1) { return '<a class="alink" href="' + esc(telHref(t1)) + '">📞 <bdi dir="ltr">' + esc(t1) + '</bdi></a>'; }).join('<br>') + '</span></div>';
  if (p.oh) h += '<div class="row"><span class="k">שעות</span><span class="v hrs">' + hoursYi(p.oh) + '<small class="hnote">לויט אפן-סטריט-מעפ — קען זיך טוישן; יום טוב אנדערש</small></span></div>';
  h += zmRow(p.lat, p.lon, pnm(p) || p.n || c.yi);
  if (p.hech && canonHech(p.hech) !== p.hech) h += '<div class="row"><span class="k">הכשר</span><span class="v"><small>' + bd(p.hech) + '</small></span></div>';
  else if (food) h += '<div class="row"><span class="k">הכשר</span><span class="v" style="color:#8a8399">נישט באקאנט — פרעגט ביים געשעפט</span></div>';
  h += '<div class="btns">';
  if (p.tel) h += '<a class="btn" href="' + esc(telHref(p.tel)) + '" data-tel="' + esc(String(p.tel).split(/[;,]/)[0]) + '">📞 רופן</a>';
  h += routeBtns(p);
  if (p.web) h += '<a class="btn light" href="' + esc(/^https?:/.test(p.web) ? p.web : 'https://' + p.web) + '" target="_blank" rel="noopener">🌐 וועבסייט</a>';
  curTripObj = tripFrom(p, 'place'); h += tripBtn(curTripObj);
  h += '</div>' + nearRow(p.lat, p.lon, pnm(p) || p.n || c.yi);
  if (p.cat === 'c' && !p.tel) h += '<div class="row"><span class="k">שומר</span><span class="v" style="color:#8a8399">קיין טעלעפאן נומער נישט ארויסגעגעבן</span></div>';
  if (p.cat === 'u') h += '<div class="warn bad">⚠️ <b>נישט געטשעקט.</b> אין אפן-סטריט-מעפ שטייט נאר אז מ\'פארקויפט דא <b>עפעס</b> כשר\'ס (א סופערמארקעט, א טשעין). דאס איז נישט קיין כשר\'ער געשעפט. פרעגט אליין.</div>';
  else if (food) h += '<div class="warn">⚠️ טשעקט אליין דעם הכשר.</div>';
  if (p.cat === 'z') h += '<div class="warn">ℹ️ דער ארט איז פון ' + esc(p.src || '') + '. פרעגט ביים שומר אדער ביי די וואס פירן דעם ארט, וואו גענוי דער אוהל איז און ווען מ\'קען אריין.</div>';
  var su = placeSrcUrl(p), st = (p.src || 'OpenStreetMap') === 'OpenStreetMap' ? '© OpenStreetMap' : String(p.src || '');
  h += '<div class="src">מקור: ' + (su ? '<a href="' + esc(su) + '" target="_blank" rel="noopener">' + bd(st) + ' ↗</a>' : bd(st)) + '</div>';
  openSheet(h);
  if (!p.addr) revAddr(p);
  if (p.cat === 'c') loadBur().then(function (j) { var n = j && j.byC[p.id] ? j.byC[p.id].length : 0; var bt = $('sbody').querySelector('.btns'); if (!n || !bt) return;
    if (n) bt.insertAdjacentHTML('afterbegin', '<button class="btn" type="button" data-cemp="' + esc(p.id) + '" data-t="' + esc(pnm(p) || 'בית החיים') + '">👥 ' + n.toLocaleString('en-US') + ' באקאנטע מענטשן באגראבן דא</button>'); });
  if (p.cat === 'c') loadBur().then(function (j) { var s = j && j.ls && j.ls[p.id], bt = $('sbody').querySelector('.btns'); if (!s || !bt) return;
    var f = '<form class="lsf" method="' + (s.m === 'POST' ? 'post' : 'get') + '" action="' + esc(s.u + (s.m === 'POST' ? (s.a || '') : '')) + '" target="_blank" rel="noopener">';
    f += '<div class="k">🔎 זוכן א נאמען אין דעם בית החיים\'ס אייגענע ליסט</div><input class="lq" name="' + esc(s.l) + '" placeholder="משפחה־נאמען (אויף ענגליש)" dir="ltr" required>';
    if (s.f) f += '<input type="hidden" name="' + esc(s.f) + '" value="">';
    Object.keys(s.x || {}).forEach(function (k) { f += '<input type="hidden" name="' + esc(k) + '" value="' + esc(s.x[k]) + '">'; });
    f += '<button class="btn light" type="submit">זוכן ↗</button><div class="src">עס עפנט זייער וועבסייט; דארט שטייט דער ארט (סעקשן / בלאק).</div></form>';
    bt.insertAdjacentHTML('afterend', f); });
}
var revCache = store.get('rev', {});
function revAddr(p) {
  var k = p.lat.toFixed(4) + ',' + p.lon.toFixed(4);
  var put = function (a) { if (!a) return; p.addr = a; var el = document.querySelector('#sbody .alink'); if (el && $('sheet').hidden === false) { el.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(((p.n || '') + ', ' + a).replace(/^, /, '')); el.innerHTML = '📍 <bdi>' + esc(a) + '</bdi> <small>(בערך)</small>'; } };
  if (revCache[k]) { put(revCache[k]); return; }
  fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en&lat=' + p.lat + '&lon=' + p.lon)
    .then(function (r) { return r.json(); }).then(function (j) {
      var ad = j.address || {}; var road = ad.road || ad.pedestrian || ad.footway || '';
      var a = [[ad.house_number, road].filter(Boolean).join(' '), ad.city || ad.town || ad.village || ad.municipality || '', ad.country || ''].filter(Boolean).join(', ');
      if (a) { revCache[k] = a; var ks = Object.keys(revCache); if (ks.length > 300) delete revCache[ks[0]]; store.set('rev', revCache); put(a); }
    }).catch(function () {});
}
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-tel]');
  if (a && !confirm('רופן ' + a.getAttribute('data-tel') + '?')) e.preventDefault();
});

/* ---------- in-app route (free OSRM servers of OpenStreetMap Germany) ---------- */
var myPos = null, curDest = null;
function routeBtns(p) {
  curDest = { lon: p.lon, lat: p.lat };
  return driveBtns(p) +
    '<button class="btn light dirto" type="button" data-dirto="1">🧭 דער וועג אהין <small>(פון וואו איך בין)</small></button>';
}
function getPos() {
  return new Promise(function (res, rej) {
    if (myPos && Date.now() - myPos.t < 120000) return res(myPos);
    if (!navigator.geolocation) return rej();
    navigator.geolocation.getCurrentPosition(function (pos) { myPos = { lon: pos.coords.longitude, lat: pos.coords.latitude, acc: pos.coords.accuracy, t: Date.now() }; showMe(); res(myPos); }, rej, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
}
function showMe() { if (myPos && E) E.setMe(myPos.lon, myPos.lat, myPos.acc); }
function fmtRoute(m, s, mode) {
  var mi = m / 1609.34, min = Math.max(1, Math.round(s / 60));
  var d = mi < 0.2 ? Math.round(m * 3.281 / 10) * 10 + ' פיס' : (mi < 10 ? mi.toFixed(1) : Math.round(mi)) + ' מייל';
  var t = min < 60 ? min + ' מינוט' : Math.floor(min / 60) + ' שעה ' + (min % 60 ? (min % 60) + ' מינוט' : '');
  return (mode === 'foot' ? '🚶 ' : '🚗 ') + d + ' · ' + t;
}
function doRoute(mode) {
  var dest = curDest; if (!dest) return;
  if (!store.get('routeOk', 0)) {
    if (!confirm('כדי צו ווייזן דעם וועג, שיקט די מעפ וואו איר הייבט אן און וואו איר גייט צו א פריי סערווער (אפן-סטריט-מעפ), אן אייער נאמען. אקעי?')) return;
    store.set('routeOk', 1);
  }
  toast('געפינט דעם וועג…', 2500);
  getPos().then(function (me) {
    var base = mode === 'foot' ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/' : 'https://routing.openstreetmap.de/routed-car/route/v1/driving/';
    var url = base + me.lon.toFixed(5) + ',' + me.lat.toFixed(5) + ';' + dest.lon.toFixed(5) + ',' + dest.lat.toFixed(5) + '?overview=full&geometries=geojson';
    var alt = mode === 'car' ? 'https://router.project-osrm.org/route/v1/driving/' + url.split('/driving/')[1] : null;
    var go = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j.routes || !j.routes[0]) throw 0; return j.routes[0]; }); };
    return go(url).catch(function () { if (alt) return go(alt); throw 0; }).then(function (rt) {
      E.setRoute(rt.geometry.coordinates);
      var w = 180, s = 90, e = -180, n = -90; rt.geometry.coordinates.forEach(function (c) { w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); n = Math.max(n, c[1]); });
      closeSheet(); E.fit(w, s, e, n);
      $('rtxt').textContent = fmtRoute(rt.distance, rt.duration, mode) + ' · אן טרעפיק'; $('rbar').hidden = false; delete $('rbar').dataset.trip;
    });
  }, function () { toast('מ\'דארף וויסן וואו איר זענט צו ווייזן דעם וועג. טשעקט אז "לאקעישן" איז אן.'); })
    .catch(function () { toast('דער סערווער ענטפערט נישט יעצט. פרובירט נאכאמאל שפעטער.'); });
}
$('sbody').addEventListener('click', function (e) { var b = e.target.closest('[data-route]'); if (b) doRoute(b.dataset.route); });
$('rx').addEventListener('click', function (e) { e.stopPropagation(); $('rbar').hidden = true; delete $('rbar').dataset.trip; tripShown = false; if (E) { E.setRoute(null); if (E.setTrip) E.setTrip(null); } });

/* ---------- names: Yiddish / old Jewish names ---------- */
var yiIdx = null, yiById = {}, heBuckets = {};
function loadYi() {
  if (yiIdx) return Promise.resolve(yiIdx);
  if (loadYi.p) return loadYi.p;
  return (loadYi.p = getJSON(D + 'search_yi.json').then(function (rows) {
    yiIdx = rows.map(function (r) { var e = { n: r[0], cur: r[1], lat: r[2], lon: r[3], z: r[4], id: r[5], alts: r[6] || [], kind: 'yi' }; e.keys = keysOf(e); yiById[e.id] = e; return e; });
    return yiIdx;
  }));
}
function srcLink(id) {
  if (/^Q\d+$/.test(id)) return 'וויקידאטא <a href="https://www.wikidata.org/wiki/' + id + '" target="_blank" rel="noopener">' + id + '</a>';
  if (/^n\d+$/.test(id)) return '© OpenStreetMap <a href="https://www.openstreetmap.org/node/' + id.slice(1) + '" target="_blank" rel="noopener">' + id + '</a>';
  return esc(id);
}
function openName(id) {
  loadYi().then(function () {
    var e = yiById[id]; if (!e) return;
    showName(e);
  });
}
function showName(e) {
  var heb = e.alts.filter(function (a) { return /[\u05d0-\u05ea]/.test(a); });
  var lat = e.alts.filter(function (a) { return !/[\u05d0-\u05ea]/.test(a); });
  var h = '<h2 dir="auto">' + esc(e.n) + '</h2>';
  if (e.cur) h += '<div class="row"><span class="k">היינט</span><span class="v"><bdi>' + esc(e.cur) + '</bdi></span></div>';
  if (heb.length) h += '<div class="row"><span class="k">אויך</span><span class="v"><div class="names">' + heb.slice(0, 14).map(function (a) { return '<span dir="auto">' + esc(a) + '</span>'; }).join('') + '</div></span></div>';
  if (lat.length) h += '<div class="row"><span class="k">אנדערע</span><span class="v"><div class="names">' + lat.slice(0, 14).map(function (a) { return '<span dir="auto">' + esc(a) + '</span>'; }).join('') + '</div></span></div>';
  curTripObj = tripFrom({ id: 'n' + e.id, n: e.n, cur: e.cur, lat: e.lat, lon: e.lon }, 'name');
  h += '<div class="btns">' + routeBtns(e) + tripBtn(curTripObj) + '</div>';
  h += '<div class="src">מקור פונעם נאמען: ' + srcLink(e.id) + '</div>';
  openSheet(h);
}

/* ---------- search ---------- */
var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
function normH(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/ײ/g, 'יי').replace(/װ/g, 'וו').replace(/ױ/g, 'וי').replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }).replace(/[^\u05d0-\u05eaa-z0-9]/gi, '').toLowerCase(); }
function fold(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/ß/g, 'ss').toLowerCase(); }
var HL = { 'א': 'a', 'ב': 'b', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ו': 'u', 'ז': 'z', 'ח': 'kh', 'ט': 't', 'י': 'i', 'כ': 'kh', 'ל': 'l', 'מ': 'm', 'נ': 'n', 'ס': 's', 'ע': 'e', 'פ': 'p', 'צ': 'ts', 'ק': 'k', 'ר': 'r', 'ש': 'sh', 'ת': 's' };
function heb2lat(s) {
  s = normH(s).replace(/^ו(?!ו)/, 'v').replace(/דזש/g, 'j').replace(/טש/g, 'tsh').replace(/זש/g, 'zh').replace(/וו/g, 'v').replace(/יי/g, 'ey').replace(/פ$/, 'f');
  return s.replace(/[\u05d0-\u05ea]/g, function (c) { return HL[c] || ''; });
}
function skel(s) { // loose consonant skeleton per word so "Satmar" ~ "סאטמאר", "Munkatch" ~ "מונקאטש"
  return fold(s).split(/[^a-z\u05d0-\u05ea]+/).map(skel1).filter(Boolean).join(' ');
}
function skel1(s) {
  s = s.replace(/[^a-z]/g, '');
  s = s.replace(/tsch|tch|tsh|tsz|cz|cs/g, 'C').replace(/sch|sh|sz/g, 'S').replace(/kh|ch/g, 'H').replace(/tz|ts/g, 'Z').replace(/h/g, '')
       .replace(/[bvw]/g, 'B').replace(/[pf]/g, 'P').replace(/[kq]/g, 'K').replace(/ck/g, 'K').replace(/[szS]/g, 'S').replace(/[aeiouyj]/g, '');
  return s;
}
function qskel(q) { return /[\u05d0-\u05ea]/.test(q) ? q.split(/[\s\-־]+/).map(function (w) { return skel1(heb2lat(w)); }).filter(Boolean).join(' ') : skel(q); }
function keysOf(e) {
  var names = [e.n, e.cur].concat(e.alts), k = [];
  names.forEach(function (x) { if (!x) return; var h = normH(x); if (h) k.push(h); if (/[\u05d0-\u05ea]/.test(x)) k.push('~' + x.split(/[\s\-־]+/).map(function (w) { return skel1(heb2lat(w)); }).filter(Boolean).join(' ')); else k.push('~' + skel(x)); });
  return k;
}
function score(e, qn, qs) {
  var best = 0;
  for (var i = 0; i < e.keys.length; i++) {
    var k = e.keys[i];
    if (k[0] === '~') { if (qs.replace(/ /g, '').length >= 3) { var s = k.slice(1); if (s === qs) best = Math.max(best, i < 2 ? 58 : 55); else if (s.indexOf(qs) === 0) best = Math.max(best, 40); } continue; }
    if (k === qn) return 100 - (i ? 1 : 0);
    if (k.indexOf(qn) === 0) best = Math.max(best, 80 - Math.min(10, k.length - qn.length) * 0.5);
    else if (qn.length >= 3 && k.indexOf(qn) > 0) best = Math.max(best, 62);
  }
  return best;
}
function rank(arrs, qn, qs) {
  var seen = {}, towns = [];
  arrs.forEach(function (arr) { arr.forEach(function (e) { if (seen[e.id]) return; var s = score(e, qn, qs); if (s) { seen[e.id] = 1; towns.push([s, s + (e.kind === 'yi' ? 5 : 0) + (e.z <= 10 ? 3 : 0), e]); } }); });
  if (towns.some(function (t) { return t[0] >= 80; })) towns = towns.filter(function (t) { return t[0] >= 61; });
  towns.sort(function (a, b) { return b[1] - a[1]; });
  return towns.map(function (t) { return t[2]; });
}
function heBucketKeys(q) {
  var ks = {};
  q.split(/[\s\-־]+/).forEach(function (w) {
    var h = normH(w).replace(/[^\u05d0-\u05ea]/g, ''); if (h) ks['h' + h[0]] = 1;
    var l = fold(w).replace(/[^a-z]/g, ''); if (l) ks['l' + l[0]] = 1;
  });
  return Object.keys(ks).slice(0, 2);
}
function loadHe(k) {
  if (heBuckets[k]) return Promise.resolve(heBuckets[k]);
  return getJSON(D + 'he/' + encodeURIComponent(k) + '.json').then(function (rows) {
    return (heBuckets[k] = rows.map(function (r) { var e = { n: r[0], cur: r[1], lat: r[2], lon: r[3], z: r[4], id: r[5], alts: r[6] || [], kind: 'he' }; e.keys = keysOf(e); return e; }));
  }).catch(function () { return (heBuckets[k] = []); });
}

/* ---------- v188: search every place (not only what is on the screen): name, city, address + words like כשר / שול / מקוה / קבר ---------- */
var KWP = [[/בית ה?חיים|בית עלמין|beis hachaim|beth hachaim/gi, ' @c '], [/בית ה?מדרש|ביהמ"ד|ביהמד|beis medrash/gi, ' @s '], [/קברי צדיקים|kivrei tzadikim/gi, ' @z ']];
var KW = [
  [/^(כשר|כשרע|כשר'ע|כשרה|כשרים|kosher|koscher|casher|cacher|food|eat|עסן|רעסטוראנט|רעסטוראנטן|רעסטאראן|רעסטאראנען|רעסטאראנט|restaurant|restaurants)$/i, 'fgbm'],
  [/^(שול|שולן|שוהל|shul|shuls|synagogue|synagogues|synagoge|minyan|מנין|מנינים|@s)$/i, 's'],
  [/^(מקווה|מקוה|מקוואות|mikveh|mikvah|mikva|mikvaos|@k)$/i, 'k'],
  [/^(קבר|קברים|קברות|קברי|ציון|אוהל|kever|kevarim|ohel|tomb|tzadik|tzaddik|צדיק|צדיקים|@z)$/i, 'z'],
  [/^(cemetery|cemeteries|@c)$/i, 'c'],
  [/^(בעקעריי|bakery|bakeries)$/i, 'b'], [/^(קצב|butcher|butchers)$/i, 'm'], [/^(גראסערי|grocery|supermarket|groceries)$/i, 'g']
];
var CATNAME = { f: 'עסן', h: 'הכנסת אורחים', fgbm: 'כשר\'ע ערטער', s: 'שולן', k: 'מקוואות', z: 'קברי צדיקים', c: 'בתי החיים', b: 'בעקעריי', m: 'רעסטאראנען', g: 'גראסעריס' };
function parseQ(q) {
  var t = ' ' + String(q || '') + ' ';
  KWP.forEach(function (k) { t = t.replace(k[0], k[1]); });
  var cats = '', rest = [];
  normQ(t).split(' ').forEach(function (w) {
    if (!w) return;
    for (var i = 0; i < KW.length; i++) if (KW[i][0].test(w)) { KW[i][1].split('').forEach(function (c) { if (cats.indexOf(c) < 0) cats += c; }); return; }
    rest.push(w);
  });
  return { cats: cats, rest: rest };
}
function placeKey(p) { if (p._s === null || p._s === undefined) p._s = normQ([p.ny, p.n, p.addr].join(' ')) + ' ' + normQ(fold(p.n + ' ' + p.addr)); return p._s; }
var allSearchBusy = 0;
function searchPlaces(q, deep) {
  var pq = parseQ(q), cats = pq.cats, restQ = pq.rest.join(' ');
  var need = cats || ('fgbmkzh' + (deep || restQ.length >= 4 ? 'sc' : ''));
  return Promise.all(need.split('').map(function (c) { return loadAll(c).catch(function () { return []; }); })).then(function (lists) {
    var pool = [].concat.apply([], lists);
    var toks = pq.rest.map(function (w) { return normQ(fold(w)); }).filter(Boolean);
    var text = !toks.length ? [] : pool.filter(function (p) { var k = placeKey(p); return toks.every(function (w) { return (' ' + k).indexOf(' ' + w) >= 0 || (w.length >= 4 && k.indexOf(w) >= 0); }) || !!(window.VS && restQ && VS.alt(k, restQ, true, true)); });
    return { cats: cats, rest: restQ, pool: pool, text: text };
  });
}
function nearSort(arr, lat, lon, km) {
  arr.forEach(function (p) { p._d = hav(lat, lon, p.lat, p.lon); });
  return arr.filter(function (p) { return km == null || p._d <= km; }).sort(function (a, b) { return a._d - b._d; });
}
var lastQ = '', results = [], areaHit = null;
function runSearch(q, deep) {
  lastQ = q;
  var pq = parseQ(q), tq = pq.rest.join(' ') || (pq.cats ? '' : q);
  var qn = normH(tq), qs = qskel(tq);
  if (!normH(q) && !pq.cats) { hideResults(); return Promise.resolve(null); }
  return Promise.all([loadYi()].concat(qn ? heBucketKeys(tq).map(loadHe) : [])).then(function (arrs) {
    if (q !== lastQ) return;
    var towns = qn ? rank(arrs, qn, qs) : [];
    return searchPlaces(q, deep).then(function (sr) {
      if (q !== lastQ) return;
      var area = null, shops = [];
      if (sr.cats) {
        // "Paris kosher", "קבר ליזשענסק", "שול": places of that kind around the town (or the map's middle when no town is named)
        var t = towns[0], c0 = E ? E.center() : { lat: 40.7, lng: -73.95 };
        var lat = t ? t.lat : c0.lat, lon = t ? t.lon : c0.lng, km = t ? (sr.cats === 'z' ? 60 : 30) : (sr.cats === 'z' ? 400 : 50);
        var near = nearSort(sr.pool.slice(), lat, lon, km);
        var seen = {}; near.forEach(function (p) { seen[p.id] = 1; });
        sr.text.forEach(function (p) { if (!seen[p.id]) { p._d = hav(lat, lon, p.lat, p.lon); near.push(p); seen[p.id] = 1; } });
        area = { cats: sr.cats, town: t || null, lat: lat, lon: lon, n: near.length, list: near };
        shops = near.slice(0, 12);
        towns = towns.slice(0, 2);
      } else {
        var c1 = E ? E.center() : { lat: 40.7, lng: -73.95 };
        shops = nearSort(sr.text.slice(), c1.lat, c1.lng).slice(0, 10);
        towns = towns.slice(0, 7);
      }
      showResults(towns, shops, null, area);
      if (!sr.cats && normQ(tq).length >= 3) burFind(tq, 12).then(function (ids) {
        if (q !== lastQ || !ids.length || $('results').hidden) return;
        var hh = '<h4>👥 באגראבן אין א בית החיים</h4>' + ids.map(function (i) { var r = BUR.r[i]; return '<button class="r" type="button" data-pp="' + i + '"><b>' + bd(burNm(r)) + '</b><small><span class="dot" style="--c:#5c5470"></span>' + bd(burCem(r)) + (r[3] ? ' · ' + bd(r[3]) : '') + (r[0] && r[0] !== burNm(r) ? ' · ' + bd(r[0]) : '') + '</small></button>'; }).join('');
        var g = $('results').querySelector('.gsearch'), emp = $('results').querySelector(':scope > .empty');
        if (emp) emp.remove();
        if (g) g.insertAdjacentHTML('beforebegin', hh); else $('results').insertAdjacentHTML('beforeend', hh);
      });
      return { towns: towns, shops: shops, area: area, cats: sr.cats };
    });
  });
}
function showResults(towns, shops, addrs, area) {
  var r = $('results'), h = '';
  results = [];
  function item(label, sub, obj, subHtml) { results.push(obj); return '<button class="r" type="button" data-i="' + (results.length - 1) + '"><b>' + bd(label) + '</b>' + (subHtml ? '<small>' + subHtml + '</small>' : sub ? '<small>' + bd(sub) + '</small>' : '') + '</button>'; }
  areaHit = area || null;
  if (!$('sheet').hidden) closeSheet();   // the card would cover the results
  if (area) {
    var lbl = CATNAME[area.cats] || area.cats.split('').map(function (c) { return (CAT[c] || {}).yi; }).join(', ');
    h += '<h4>' + esc(lbl) + (area.town ? ' אין ' + bd(area.town.n) : ' נעבן די מיטן פון דער מעפ') + ' · ' + area.n.toLocaleString('en-US') + '</h4>';
    if (area.n) h += '<button class="r rarea" type="button" data-area="1"><b>🗺 ווייזן אלע אויף דער מעפ</b><small>' + esc(lbl) + (area.town ? ' אין ' + esc(area.town.n) : '') + '</small></button>';
    else h += '<div class="empty">נישט געפונען קיין ' + esc(lbl) + (area.town ? ' אין ' + esc(area.town.n) : ' דא') + '. פרובירט אן אנדער שטאט אדער זומט ארויס.</div>';
  }
  var townsH = function () { if (towns.length) { h += '<h4>שטעט און ערטער</h4>'; towns.forEach(function (e) { h += item(e.n, e.cur && e.cur !== e.n ? e.cur : '', { t: 'name', e: e }); }); } };
  if (!area) townsH();
  if (shops.length) { if (!area) h += '<h4>ערטער אויף דער מעפ</h4>'; shops.forEach(function (p) { h += item(pnm(p) || (CAT[p.cat] || {}).yi, '', { t: 'place', p: p }, '<span class="dot" style="--c:' + ((CAT[p.cat] || {}).c || '#888') + '"></span>' + esc((CAT[p.cat] || {}).yi) + (p._d != null && (area || p._d < 5000) ? ' · ' + fmtMiL(p._d) : '') + (p.addr ? ' · ' + bd(p.addr) : '')); }); }
  if (area) townsH();
  if (addrs) { h += '<h4>אדרעסן</h4>'; if (addrs.length) addrs.forEach(function (a) { h += item(addrLabel(a), addrSub(a), { t: 'addr', a: a }); }); else h += '<div class="empty">קיין אדרעס נישט געפונען</div>'; }
  if (!towns.length && !shops.length && !addrs && !area) h += '<div class="empty">גארנישט געפונען. דריקט "זוכן" צו זוכן אן אדרעס.</div>';
  var gq = ($('q').value || '').trim();
  if (gq) h += '<a class="gsearch" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(gq) + '" target="_blank" rel="noopener">🔎 זוכן "<bdi>' + esc(gq) + '</bdi>" אין גוגל מעפס</a>';
  r.innerHTML = h; r.hidden = false;
}
function hideResults() { $('results').hidden = true; }
$('results').addEventListener('click', function (ev) {
  var b = ev.target.closest('.r'); if (!b) return;
  if (b.dataset.pp != null) { hideResults(); $('q').blur(); openPerson(+b.dataset.pp); return; }
  if (b.dataset.area && areaHit) {
    var A = areaHit; hideResults(); $('q').blur();
    A.cats.split('').forEach(function (c) { activeCats[c] = 1; var ch = document.querySelector('.chip[data-c="' + c + '"]'); if (ch) ch.classList.add('on'); });
    addPlaces(A.list.slice(0, 3000).map(function (p) { return p._r; }));
    applyCats();
    if (A.town) flyPin(A.lon, A.lat, A.cats === 'z' ? 9 : 13); else if (A.list[0]) E.fly(A.list[0].lon, A.list[0].lat, Math.max(E.zoom(), 12));
    toast(A.n + ' ' + (CATNAME[A.cats] || '') + (A.town ? ' אין ' + A.town.n : ''));
    return;
  }
  var o = results[+b.dataset.i]; hideResults(); $('q').blur();
  if (window.JM.pick && o) { var po = pickOf(o); if (po) { window.JM.pick(po); return; } } /* v205: directions (from / to) */
  if (addMode && o) { addFromResult(o); return; }
  if (o && o.t === 'place' && o.p && o.p._r) { addPlaces([o.p._r]); o = { t: 'place', p: placeById[o.p.id] || rowP(o.p._r) }; if (activeCats[o.p.cat] === 0 || !activeCats[o.p.cat]) { activeCats[o.p.cat] = 1; var ch2 = document.querySelector('.chip[data-c="' + o.p.cat + '"]'); if (ch2) ch2.classList.add('on'); applyCats(); } }
  if (o.t === 'name') { flyPin(o.e.lon, o.e.lat, o.e.z); if (o.e.kind === 'yi') showName(o.e); else showName(o.e); }
  else if (o.t === 'place') { flyPin(o.p.lon, o.p.lat, 17); openPlace(o.p); }
  else if (o.t === 'addr') { flyPin(+o.a.lon, +o.a.lat, 17); closeSheet(); }
});
function flyPin(lon, lat, z) { if (!E) return; E.setPin(lon, lat); E.fly(lon, lat, z || 12); }
var qT = 0;
$('q').addEventListener('input', function () { var v = this.value.trim(); $('qx').hidden = !v; clearTimeout(qT); qT = setTimeout(function () { runSearch(v); }, 160); });
$('q').addEventListener('focus', function () { loadYi(); if (this.value.trim()) runSearch(this.value.trim()); });
$('qx').addEventListener('click', function () { $('q').value = ''; $('qx').hidden = true; hideResults(); $('q').focus(); });
$('sform').addEventListener('submit', function (ev) {
  ev.preventDefault(); clearTimeout(qT); var q = $('q').value.trim(); if (!q) return;
  // every place first (all categories, the whole world); then, for plain words, an address search (OpenStreetMap Nominatim) — only the typed words are sent, never your location
  $('results').hidden = false; $('results').innerHTML = '<div class="empty">זוכט…</div>';
  runSearch(q, true).then(function (res) {
    if (!res || res.cats || $('q').value.trim() !== q) return;
    $('results').insertAdjacentHTML('beforeend', '<div class="empty" id="aload">זוכט אדרעסן…</div>');
    fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=yi,he,en&q=' + encodeURIComponent(q))
      .then(function (r) { return r.json(); }).then(function (a) { if ($('q').value.trim() === q) showResults(res.towns, res.shops, a || [], res.area); })
      .catch(function () { var el = $('aload'); if (el) el.textContent = 'די אדרעס-סערטש ענטפערט נישט יעצט.'; });
  });
});
document.addEventListener('click', function (e) { if (!e.target.closest('#top')) hideResults(); });


/* ---------- v201: several places on one spot (e.g. many kivrei tzadikim in one beis hachaim) ---------- */
var stackL = [];
function openStack(ps) {
  stackL = ps;
  var h = '<span class="cat" style="--c:#1d1747">' + ps.length + ' ערטער אויף דעם פלאץ</span><h2>וועלכער?</h2>';
  if (ps.length > 8) h += '<input id="stq" class="lq" type="search" placeholder="זוכט א נאמען…" autocomplete="off">';
  h += '<div id="stl">' + stackRows('') + '</div>';
  openSheet(h);
  var qi = $('stq'); if (qi) qi.addEventListener('input', function () { $('stl').innerHTML = stackRows(this.value); });
}
function stackRows(q) {
  var k = normQ(fold(q || ''));
  return stackL.map(function (p, i) { return { p: p, i: i }; }).filter(function (o) { return !k || placeKey(o.p).indexOf(k) >= 0 || !!(window.VS && VS.alt(placeKey(o.p), k, true)); }).slice(0, 300).map(function (o) {
    return '<button class="r" type="button" data-st="' + o.i + '"><b>' + bd(pnm(o.p) || (CAT[o.p.cat] || {}).yi) + '</b><small><span class="dot" style="--c:' + catColor(o.p.cat) + '"></span>' + esc((CAT[o.p.cat] || {}).yi || '') + '</small></button>'; }).join('') || '<div class="empty">גארנישט געפונען</div>';
}
$('sbody').addEventListener('click', function (ev) { var b = ev.target.closest('[data-st]'); if (b) { openPlace(stackL[+b.dataset.st]); } });

/* ---------- v201: people in a beis hachaim (public burial records only; each record keeps its source) ---------- */
var BUR = null, burP = null;
function loadBur() {
  if (BUR) return Promise.resolve(BUR);
  if (!burP) burP = getJSON(D + 'burials.json').then(function (j) {
    j.byC = {}; j.r.forEach(function (r, i) { (j.byC[r[2]] = j.byC[r[2]] || []).push(i); r._k = null; });
    BUR = j; return j; }).catch(function () { burP = null; return null; });
  return burP;
}
function burKey(r) { if (r._k == null) r._k = normQ(fold(r[0] + ' ' + (r[1] || ''))) + ' ' + normQ(fold(heb2lat(r[1] || ''))); return r._k; }
function burSk(r) { if (r._sk == null) { var w = []; String(r[0] || '').split(/[\s\-,.()]+/).forEach(function (x) { var s = skel1(fold(x)); if (s) w.push(s); }); String(r[1] || '').split(/[\s\-־,.()]+/).forEach(function (x) { var s = skel1(heb2lat(normH(x))); if (s) w.push(s); }); r._sk = w; } return r._sk; }
function burSkMatch(r, qs) { var w = burSk(r); return qs.every(function (t) { return w.some(function (x) { return x === t || (t.length >= 3 && x.indexOf(t) === 0); }); }); }
function burFind(q, max) {
  return loadBur().then(function (j) {
    if (!j) return [];
    var toks = normQ(fold(q)).split(' ').filter(function (w) { return w.length >= 2; }); if (!toks.length) return [];
    var out = [], qs = q.split(/[\s\-־,]+/).map(function (w) { return /[\u05d0-\u05ea]/.test(w) ? skel1(heb2lat(normH(w))) : skel1(fold(w)); }).filter(function (s) { return s.length >= 2; });
    for (var i = 0; i < j.r.length && out.length < (max || 30); i++) { var k = ' ' + burKey(j.r[i]); if (toks.every(function (w) { return k.indexOf(' ' + w) >= 0; })) out.push(i); }
    if (out.length < (max || 30) && qs.length) { var seen = {}; out.forEach(function (i) { seen[i] = 1; });
      for (var i2 = 0; i2 < j.r.length && out.length < (max || 30); i2++) if (!seen[i2] && burSkMatch(j.r[i2], qs)) out.push(i2); }
    return out;
  });
}
function burCem(r) { var c = BUR && BUR.c[r[2]]; if (!c) return yiTxt(r[7] || ''); if (c._y == null) c._y = cafeYi(c[1] || yiTxt(c[0], c[3], c[2])); return c._y; }
function burNm(r) { if (r._y == null) r._y = r[1] || yiTxt(r[0]); return r._y; }
function cemRow(osm) {
  return loadAll('c').then(function (list) { for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(osm)) return list[i]; return null; });
}
function openPerson(i) {
  var r = BUR.r[i], s = BUR.src[r[5]] || {};
  var h = '<span class="cat" style="--c:#5c5470">באגראבן אין ' + bd(burCem(r)) + '</span>';
  h += '<h2>' + bd(burNm(r)) + '</h2>';
  if (r[0] && r[0] !== burNm(r)) h += '<div class="sub">' + bd(r[0]) + '</div>';
  if (r[3]) h += '<div class="row"><span class="k">ארט אין בית החיים</span><span class="v"><b>' + bd(r[3]) + '</b></span></div>';
  if (r[4]) h += '<div class="row"><span class="k">נפטר</span><span class="v">' + bd(r[4]) + '</span></div>';
  h += '<div class="btns"><button class="btn" type="button" id="pgo">🗺️ ווייזן דעם בית החיים</button></div>';
  h += '<div class="src">מקור: ' + (r[6] || s.url ? '<a href="' + esc(r[6] || s.url) + '" target="_blank" rel="noopener">' + bd(s.name || '') + ' ↗</a>' : bd(s.name || '')) + '</div>';
  openSheet(h);
  $('pgo').addEventListener('click', function () { cemRow(r[2]).then(function (p) { if (!p) { toast('דער בית החיים איז נישט אויף דער מעפ'); return; } addPlaces([p._r]); if (!activeCats.c) { activeCats.c = 1; var ch = document.querySelector('.chip[data-c="c"]'); if (ch) ch.classList.add('on'); applyCats(); } flyPin(p.lon, p.lat, 16); openPlace(placeById[p.id] || p); }); });
}
function openCemPeople(osm, title) {
  loadBur().then(function (j) {
    var ids = (j && j.byC[osm]) || [];
    var h = '<span class="cat" style="--c:#5c5470">👥 ' + ids.length.toLocaleString('en-US') + ' מענטשן</span><h2>' + bd(title) + '</h2>';
    h += '<input id="cpq" class="lq" type="search" placeholder="זוכט א נאמען…" autocomplete="off"><div id="cpl"></div>';
    h += '<div class="src">נאר רעקארדס וואס זענען פאבליק. ' + esc(srcNames(ids)) + '</div>';
    openSheet(h);
    var draw = function (q) { var k = normQ(fold(q || '')); var qs = (q || '').split(/[\s\-־,]+/).map(function (w) { return /[\u05d0-\u05ea]/.test(w) ? skel1(heb2lat(normH(w))) : skel1(fold(w)); }).filter(function (s) { return s.length >= 2; }); var m = ids.filter(function (i) { return !k || (' ' + burKey(j.r[i])).indexOf(' ' + k) >= 0 || (qs.length && burSkMatch(j.r[i], qs)) || !!(window.VS && VS.alt(burKey(j.r[i]), k, true)); });
      $('cpl').innerHTML = m.slice(0, 400).map(function (i) { var r = j.r[i]; return '<button class="r" type="button" data-pp="' + i + '"><b>' + bd(burNm(r)) + '</b><small>' + bd([r[0] !== burNm(r) ? r[0] : '', r[3], r[4]].filter(Boolean).join(' · ')) + '</small></button>'; }).join('') + (m.length > 400 ? '<div class="empty">' + (m.length - 400) + ' נאך — שרייבט א נאמען</div>' : '') || '<div class="empty">גארנישט געפונען</div>'; };
    draw(''); $('cpq').addEventListener('input', function () { draw(this.value); });
  });
}
function srcNames(ids) { var s = {}; ids.forEach(function (i) { var x = BUR.src[BUR.r[i][5]]; if (x) s[x.name] = 1; }); var n = Object.keys(s); return n.length ? 'מקור: ' + n.join(', ') : ''; }
$('sbody').addEventListener('click', function (ev) { var b = ev.target.closest('[data-pp]'); if (b) openPerson(+b.dataset.pp); var c = ev.target.closest('[data-cemp]'); if (c) openCemPeople(c.dataset.cemp, c.dataset.t || ''); });
/* ---------- list of kosher places in view ---------- */
/* ---------- 📋 list (v14c): every place of a category, the whole world, nearest first ---------- */
var LST = { cat: store.get('lcat', 'f'), q: '', view: [], org: null, orgT: '', scroll: 0, a: -1, b: -1, busy: 0 };
var allCache = {}, RH = 64;
function hav(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))); }
function fmtMiL(km) { var mi = km * 0.621371; return (mi < 10 ? mi.toFixed(1) : Math.round(mi).toLocaleString('en-US')) + ' מייל'; }
function normQ(s) { if (window.VS) return VS.fold(s); return String(s || '').toLowerCase().replace(/[\u0591-\u05C7"'׳״`’.,\-–]/g, '').replace(/\s+/g, ' ').trim(); }
function loadAll(c) {
  if (allCache[c]) return Promise.resolve(allCache[c]);
  return getJSON(D + 'all/' + c + '.json').then(function (rows) {
    var a = rows.map(function (r) { return { lon: r[0], lat: r[1], cat: r[2], n: r[3], ny: r[4], addr: r[5], hech: r[8], id: r[9], _r: r, _s: null, _d: 0 }; });
    allCache[c] = a; return a;
  });
}
function lstOrigin() {
  if (FORCE_ORG) return FORCE_ORG;
  if (myPos) return { lat: myPos.lat, lon: myPos.lon, t: '📍 פון אייך', me: 1 };
  var c = E ? E.center() : { lat: 40.7081, lng: -73.9571 };
  return { lat: c.lat, lon: c.lng, t: 'פונעם צענטער פון דער מעפ', me: 0 };
}
function lstCompute() {
  var all = allCache[LST.cat]; if (!all) return;
  var o = LST.org, q = normQ(LST.q), useH = hechFilter && FOOD.indexOf(LST.cat) >= 0;
  var v = all.filter(function (p) {
    if (useH && canonHech(p.hech) !== hechFilter) return false;
    if (!q) return true;
    if (p._s === null) p._s = normQ([p.ny, p.n, p.addr, p.hech, canonHech(p.hech)].join(' '));
    return (' ' + p._s).indexOf(' ' + q) >= 0 || !!(window.VS && VS.alt(p._s, q, true, true));
  });
  if (LST.sortedFor !== LST.cat + '|' + o.lat + ',' + o.lon) { all.forEach(function (p) { p._d = hav(o.lat, o.lon, p.lat, p.lon); }); LST.sortedFor = LST.cat + '|' + o.lat + ',' + o.lon; all.sort(function (a, b) { return a._d - b._d; }); v.sort(function (a, b) { return a._d - b._d; }); }
  LST.view = v; LST.a = LST.b = -1;
  var n = $('lcnt'); if (n) n.innerHTML = '<b>' + v.length.toLocaleString('en-US') + '</b> ' + esc(CATNAME[LST.cat] || CAT[LST.cat].yi) + (v.length !== all.length ? ' <small>(פון ' + all.length.toLocaleString('en-US') + ')</small>' : ' <small>אויף דער גאנצער וועלט</small>');
  var vl = $('vl'); if (vl) vl.style.height = Math.max(v.length * RH, 1) + 'px';
  var em = $('lempty'); if (em) em.hidden = !!v.length;
  vrender(true);
}
function vrender(force) {
  var w = $('vlw'), vl = $('vl'); if (!w || !vl) return;
  var st = w.scrollTop, hh = w.clientHeight || 400, v = LST.view;
  var a = Math.max(0, Math.floor(st / RH) - 6), b = Math.min(v.length, Math.ceil((st + hh) / RH) + 6);
  if (!force && a === LST.a && b === LST.b) return;
  LST.a = a; LST.b = b;
  var h = '';
  for (var i = a; i < b; i++) {
    var p = v[i], cc = CAT[p.cat] || {}, hx = canonHech(p.hech);
    var nm = pnm(p) || cc.yi, ad = p.addr ? String(p.addr).replace(/,?\s*(USA|United States)$/i, '').replace(/\s+\d{5}(-\d{4})?$/, '') : '';
    h += '<button class="li vrow" type="button" style="top:' + (i * RH) + 'px" data-ai="' + i + '"><b class="vn"><span class="dot" style="--c:' + cc.c + '"></span><span class="nm" dir="' + (/[\u0590-\u05ff]/.test(nm) ? 'rtl' : 'ltr') + '">' + esc(nm) + '</span></b>' +
      '<small><span class="ld">' + fmtMiL(p._d) + '</span>' + (hx ? '<span class="hx">' + esc(hx) + '</span>' : '') + (ad ? '<span class="la" dir="' + (/[\u0590-\u05ff]/.test(ad) ? 'rtl' : 'ltr') + '">' + esc(ad) + '</span>' : '') + '</small></button>';
  }
  vl.innerHTML = h;
}
function lstOrgLine() {
  var o = LST.org, el = $('lorg'); if (!el) return;
  el.innerHTML = 'לויט ווי ווייט ' + esc(o.t) + (o.me ? '' : ' <button id="lme" type="button" class="lmebtn">📍 פון מיר</button>');
}
function openAllList(keepScroll) {
  var tabs = ['f', 'g', 'b', 'm', 's', 'k', 'z', 'h', 'c', 'u'].map(function (c) { return '<button type="button" class="ltab' + (c === LST.cat ? ' on' : '') + '" data-lc="' + c + '"><i style="--c:' + CAT[c].c + '"></i>' + esc(c === 's' ? 'שולן' : c === 'k' ? 'מקוואות' : c === 'm' ? 'רעסטאראנען' : CAT[c].yi) + '</button>'; }).join('');
  var hx = hechFilter && FOOD.indexOf(LST.cat) >= 0 ? '<button type="button" id="lhx" class="hx lhx">✡ ' + esc(hechFilter) + ' ✕</button>' : '';
  $('sbody').innerHTML = '<div class="lhead"><h2>📋 ליסט</h2><div class="ltabs" role="tablist">' + tabs + '</div>' +
    '<div class="lsrch"><input id="lq" type="search" dir="auto" enterkeyhint="search" autocomplete="off" placeholder="זוכט: נאמען, שטאט, הכשר…" value="' + esc(LST.q) + '"></div>' +
    '<div class="lmeta"><span id="lcnt">לאדט…</span>' + hx + '</div><div id="lorg" class="lorg"></div></div>' +
    '<div id="vlw"><div id="vl"></div><div id="lempty" class="empty" hidden>גארנישט געפונען.</div></div>';
  var sh = $('sheet'); sh.classList.add('lst'); sh.hidden = false;
  if (!keepScroll) LST.scroll = 0;
  LST.org = lstOrigin(); lstOrgLine();
  if (!myPos && navigator.permissions && navigator.permissions.query) {
    // only when the phone already allowed location: never asks by itself
    navigator.permissions.query({ name: 'geolocation' }).then(function (st) { if (st.state === 'granted') getPos().then(function () { if (!sh.classList.contains('lst') || FORCE_ORG) return; LST.org = lstOrigin(); lstOrgLine(); LST.sortedFor = ''; lstCompute(); $('vlw').scrollTop = 0; }).catch(function () {}); }).catch(function () {});
  }
  $('vlw').addEventListener('scroll', function () { if (!vrender._p) { vrender._p = 1; requestAnimationFrame(function () { vrender._p = 0; vrender(); }); } }, { passive: true });
  var qt = 0;
  $('lq').addEventListener('input', function () { var v = this.value; clearTimeout(qt); qt = setTimeout(function () { LST.q = v; lstCompute(); $('vlw').scrollTop = 0; }, 140); });
  $('lq').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
  lstLoadCat();
}
function lstLoadCat() {
  var c = LST.cat; $('lcnt').textContent = 'לאדט…';
  loadAll(c).then(function () {
    if (c !== LST.cat || !$('vl')) return;
    lstCompute();
    var w = $('vlw'); if (w) w.scrollTop = LST.scroll || 0; vrender(true);
  }).catch(function () { var n = $('lcnt'); if (n) n.textContent = 'מ\'קען נישט לאדן די ליסט. טשעקט די קאנעקשן.'; });
}
$('sbody').addEventListener('click', function (e) {
  var t = e.target.closest('[data-lc]');
  if (t) { LST.cat = t.dataset.lc; store.set('lcat', LST.cat); LST.scroll = 0; openAllList(); return; }
  if (e.target.closest('#lhx')) { setHech(''); openAllList(); return; }
  if (e.target.closest('#lme')) {
    var b = e.target.closest('#lme'); b.textContent = '📍 …';
    getPos().then(function () { LST.org = lstOrigin(); lstOrgLine(); LST.sortedFor = ''; lstCompute(); $('vlw').scrollTop = 0; })
      .catch(function () { toast('דער טעלעפאן האט נישט געלאזט וויסן וואו איר זענט. די ליסט בלייבט לויט דער מעפ.'); lstOrgLine(); });
    return;
  }
  var r = e.target.closest('.vrow[data-ai]');
  if (r) {
    var p = LST.view[+r.dataset.ai]; if (!p) return;
    LST.scroll = $('vlw').scrollTop;
    addPlaces([p._r]);
    var pp = placeById[p.id] || p;
    if (E) E.fly(pp.lon, pp.lat, Math.max(E.zoom(), 16));
    openPlace(pp);
    $('sbody').insertAdjacentHTML('afterbegin', '<button type="button" class="lback" data-lback="1">‹ צוריק צו די ליסט</button>');
    return;
  }
  if (e.target.closest('[data-lback]')) openAllList(true);
});

$('sbody').addEventListener('click', function (e) {
  var b = e.target.closest('.li[data-pid]'); if (!b) return;
  var p = placeById[b.dataset.pid]; if (!p) return;
  E.fly(p.lon, p.lat, Math.max(E.zoom(), 16)); openPlace(p);
});
function dist(a, b, c, d) { var r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; }



/* ---------- distance filter (ווי ווייט): from my location (stays on the phone) or from the map center ---------- */
var distF = null;
function fmtMi(km) { var mi = km * 0.621371; return (mi < 10 ? mi.toFixed(1) : Math.round(mi)) + ' מייל'; }
function circlePts(lon, lat, m) {
  var pts = [], R = 6371000, d = m / R, la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
  for (var i = 0; i <= 64; i++) {
    var b = i / 64 * 2 * Math.PI;
    var la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
    var lo2 = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
    pts.push([lo2 * 180 / Math.PI, la2 * 180 / Math.PI]);
  }
  return pts;
}
function fabHtml(i, l) { return '<span class="bi">' + i + '</span><span class="bl">' + l + '</span>'; }
function updDistFab() { $('dist').innerHTML = distF ? fabHtml('📏', distF.r + ' מייל ✕') : fabHtml('📏', 'ווי ווייט'); $('dist').classList.toggle('on', !!distF); }
function setDist(r, center) {
  distF = r ? { r: r, lat: center.lat, lon: center.lon, me: !!center.me } : null;
  updDistFab();
  if (!E) return;
  E.setCircle && E.setCircle(distF ? { lon: distF.lon, lat: distF.lat, m: r * 1609.34 } : null);
  if (distF) {
    var dLat = r * 1609.34 / 111320, dLon = dLat / Math.cos(distF.lat * Math.PI / 180);
    E.fit(distF.lon - dLon, distF.lat - dLat, distF.lon + dLon, distF.lat + dLat);
    if (!activeCats.f && !activeCats.g && !activeCats.b && !activeCats.m && !activeCats.s && !activeCats.k && !activeCats.c) { activeCats.f = 1; }
  }
  applyCats();
}
$('dist').addEventListener('click', function () {
  if (distF) { setDist(0); toast('ווייזט ווידער אלעס'); return; }
  var h = '<h2>📏 ווי ווייט צו זוכן?</h2><div class="tripnote">פון וואו איר זענט (דער ארט בלייבט נאר אויף אייער טעלעפאן). אויב דער טעלעפאן לאזט נישט — פון די מיטן פון דער מעפ.</div><div class="dgrid">';
  [1, 5, 10, 25, 50].forEach(function (r) { h += '<button class="btn light" type="button" data-dist="' + r + '">' + r + ' מייל</button>'; });
  h += '<button class="btn light" type="button" data-dist="0">אלעס</button></div>';
  openSheet(h);
});
$('sbody').addEventListener('click', function (e) {
  var b = e.target.closest('[data-dist]'); if (!b) return;
  var r = +b.dataset.dist; closeSheet();
  if (!r) { setDist(0); return; }
  var useCenter = function () { var c = E.center(); toast('📏 ' + r + ' מייל פון די מיטן פון דער מעפ'); setDist(r, { lat: c.lat, lon: c.lng }); };
  if (!navigator.geolocation) { useCenter(); return; }
  toast('געפינט וואו איר זענט…', 2000);
  getPos().then(function (p) { toast('📏 ' + r + ' מייל פון אייך'); setDist(r, { lat: p.lat, lon: p.lon, me: true }); }, useCenter);
});

/* ---------- v200: רייזע-פלאנער — many stops, travel time per leg, route line; saved only on this phone ---------- */
var MODES = { car: { i: '🚗', yi: 'קאר' }, foot: { i: '🚶', yi: 'צו פוס' }, transit: { i: '🚇', yi: 'טרעין/באס' }, air: { i: '✈️', yi: 'פליען' } };
var MODE_ORDER = ['car', 'foot', 'transit', 'air'];
var trips = store.get('trips', null), tripCur = store.get('tripCur', '');
if (!Array.isArray(trips)) {
  trips = []; var oldTrip = store.get('trip', []);
  if (oldTrip && oldTrip.length) trips.push({ id: 't1', name: 'מיין רייזע', mode: 'car', stops: oldTrip, lm: {} });
  store.set('trips', trips);
}
function saveTrips() { store.set('trips', trips); store.set('tripCur', tripCur); updTripFab(); }
function newTrip(name) {
  var t = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), name: name || ('רייזע ' + (trips.length + 1)), mode: 'car', stops: [], lm: {} };
  trips.push(t); tripCur = t.id; saveTrips(); return t;
}
function T() {
  var t = null; for (var i = 0; i < trips.length; i++) if (trips[i].id === tripCur) t = trips[i];
  if (!t) { t = trips[trips.length - 1] || null; if (!t) { t = { id: 't' + Date.now().toString(36), name: 'מיין רייזע', mode: 'car', stops: [], lm: {} }; trips.push(t); } tripCur = t.id; store.set('trips', trips); store.set('tripCur', tripCur); }
  if (!t.lm) t.lm = {}; if (!t.mode) t.mode = 'car'; if (!t.stops) t.stops = [];
  return t;
}
function tripKey(o) { return o.id ? String(o.id) : (o.lat.toFixed(5) + ',' + o.lon.toFixed(5)); }
function inTrip(o) { var k = tripKey(o); return T().stops.some(function (t) { return t.k === k; }); }
function tripBtn(o) {
  var on = inTrip(o);
  var sv = typeof lists !== 'undefined' && inAnyList(o);
  return '<div class="tb"><div class="two"><button class="btn light star' + (on ? ' on' : '') + '" type="button" data-trip="1">' + (on ? '🧳 אין די רייזע ✕' : '➕ צו די רייזע') + '</button>' +
    '<button class="btn light star' + (sv ? ' on' : '') + '" type="button" data-savepick="1">' + (sv ? '⭐ אין א ליסט' : '☆ ליסט') + '</button></div>' +
    '<button class="btn light" type="button" data-sharept="1">📤 שיקן דעם ארט צו א פריינד</button></div>';
}
var curTripObj = null;
function tripFrom(p, kind) {
  var yn = kind === 'name' ? (p.n || '') : pnm(p);
  return { k: tripKey(p), id: p.id || '', n: yn || p.n || '', n2: (p.n && yn !== p.n) ? p.n : (p.cur || ''), lat: +p.lat, lon: +p.lon, cat: kind === 'name' ? 'town' : (p.cat || kind || ''), addr: p.addr || '', tel: p.tel || '', hech: p.hech || '' };
}
function updTripFab() { T(); var n = rzShown().length; /*v307rz count = trips*/ $('trip').innerHTML = fabHtml('🧳', 'רייזע' + (n ? ' (' + n + ')' : '')); }
function addStop(o, quiet) {
  var t = T(); o.k = o.k || tripKey(o);
  if (t.stops.some(function (s) { return s.k === o.k; })) o.k = o.k + '~' + Date.now().toString(36);
  t.stops.push(o); saveTrips();
  if (!quiet) toast('✅ צוגעלייגט (' + t.stops.length + '): ' + (o.n || 'אן ארט'));
  drawTrip();
}
function toggleTrip() {
  if (!curTripObj) return;
  var t = T(), k = curTripObj.k;
  if (t.stops.some(function (s) { return s.k === k; })) { t.stops = t.stops.filter(function (s) { return s.k !== k; }); saveTrips(); toast('אראפגענומען פון דער רייזע'); drawTrip(); }
  else addStop(JSON.parse(JSON.stringify(curTripObj)));
  var b = document.querySelector('#sbody [data-trip]'); if (b) b.closest('.tb').outerHTML = tripBtn(curTripObj);
  if (addMode) { setAddMode(false); setTimeout(openTrip, 500); }
}
function tripCatLabel(t) { return t.cat === 'town' ? 'שטאט' : t.cat === 'c' ? 'בית החיים' : t.cat === 'me' ? 'וואו איך בין' : t.cat === 'addr' || t.cat === 'pt' ? 'אדרעס / ארט' : ((CAT[t.cat] || {}).yi || ''); }
function legMode(t, i) { var a = t.stops[i], b = t.stops[i + 1]; return (a && b && t.lm[a.k + '>' + b.k]) || t.mode; }

/* travel time per leg: free public route servers; nothing about the person is sent, only the two points */
var legMem = store.get('legc2', {});
function legKey(mode, a, b) { return mode + '|' + (+a.lat).toFixed(5) + ',' + (+a.lon).toFixed(5) + '|' + (+b.lat).toFixed(5) + ',' + (+b.lon).toFixed(5); }
function saveLegs() { var ks = Object.keys(legMem); if (ks.length > 160) ks.slice(0, ks.length - 160).forEach(function (k) { delete legMem[k]; }); store.set('legc2', legMem); }
function thin(coords, max) { if (coords.length <= max) return coords; var step = coords.length / max, out = []; for (var i = 0; i < coords.length; i += step) out.push(coords[Math.floor(i)]); out.push(coords[coords.length - 1]); return out.map(function (c) { return [+c[0].toFixed(5), +c[1].toFixed(5)]; }); }
function gcLine(a, b) {
  var r = Math.PI / 180, la1 = a.lat * r, lo1 = a.lon * r, la2 = b.lat * r, lo2 = b.lon * r, d = hav(a.lat, a.lon, b.lat, b.lon) / 6371, out = [];
  if (d < 1e-6) return [[a.lon, a.lat], [b.lon, b.lat]];
  for (var i = 0; i <= 48; i++) { var f = i / 48, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    var x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2), y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2), z = A * Math.sin(la1) + B * Math.sin(la2);
    var lon = Math.atan2(y, x) / r; if (out.length) { var pl = out[out.length - 1][0]; while (lon - pl > 180) lon -= 360; while (lon - pl < -180) lon += 360; }
    out.push([+lon.toFixed(4), +(Math.atan2(z, Math.sqrt(x * x + y * y)) / r).toFixed(4)]); }
  return out;
}
function airLeg(a, b, why) { var km = hav(a.lat, a.lon, b.lat, b.lon); return { mode: 'air', d: km * 1000, s: (km / 800 + 0.5) * 3600, g: gcLine(a, b), est: 1, why: why || '' }; }
function decodePoly(str, prec) {
  var idx = 0, lat = 0, lon = 0, out = [], f = Math.pow(10, prec || 6);
  while (idx < str.length) { var r = 0, sh = 0, b; do { b = str.charCodeAt(idx++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lat += (r & 1) ? ~(r >> 1) : (r >> 1);
    r = 0; sh = 0; do { b = str.charCodeAt(idx++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lon += (r & 1) ? ~(r >> 1) : (r >> 1); out.push([lon / f, lat / f]); }
  return out;
}
var legQ = Promise.resolve();
function queued(fn) { var p = legQ.then(fn, fn); legQ = p.then(function () { return new Promise(function (r) { setTimeout(r, 400); }); }, function () { return new Promise(function (r) { setTimeout(r, 400); }); }); return p; }
function fetchJ(u, ms) { var c = window.AbortController ? new AbortController() : null; var tm = setTimeout(function () { if (c) c.abort(); }, ms || 20000);
  return fetch(u, c ? { signal: c.signal } : undefined).then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }, function (e) { clearTimeout(tm); throw e; }); }
function osrmLeg(mode, a, b) {
  var pts = (+a.lon).toFixed(5) + ',' + (+a.lat).toFixed(5) + ';' + (+b.lon).toFixed(5) + ',' + (+b.lat).toFixed(5) + '?overview=full&geometries=geojson';
  var urls = mode === 'foot' ? ['https://routing.openstreetmap.de/routed-foot/route/v1/driving/' + pts] : ['https://routing.openstreetmap.de/routed-car/route/v1/driving/' + pts, 'https://router.project-osrm.org/route/v1/driving/' + pts];
  var go = function (i) { return fetchJ(urls[i], 25000).catch(function (e) { if (i + 1 < urls.length) return go(i + 1); throw e; }); };
  return go(0).then(function (j) {
    if (j.code === 'NoRoute' || !j.routes || !j.routes[0]) return airLeg(a, b, 'noroad');
    var w = j.waypoints || [];
    if (w.some(function (x) { return (x.distance || 0) > 3000; })) return airLeg(a, b, 'noroad');   // a point far from any road (other side of an ocean)
    var rt = j.routes[0];
    return { mode: mode, d: rt.distance, s: rt.duration, g: thin(rt.geometry.coordinates, 350) };
  });
}
function transitLeg(a, b) {
  var u = 'https://api.transitous.org/api/v5/plan?fromPlace=' + (+a.lat).toFixed(5) + ',' + (+a.lon).toFixed(5) + '&toPlace=' + (+b.lat).toFixed(5) + ',' + (+b.lon).toFixed(5) + '&time=' + encodeURIComponent((function () { var d = tripAt(T()); return d && d > new Date() ? d : new Date(); })().toISOString());
  return fetchJ(u, 30000).then(function (j) {
    var its = (j.itineraries || []).filter(function (x) { return x && x.legs && x.legs.length; });
    if (!its.length) {
      var dir = (j.direct || [])[0];
      if (dir && dir.legs) return { mode: 'transit', d: hav(a.lat, a.lon, b.lat, b.lon) * 1000, s: dir.duration, g: [[a.lon, a.lat], [b.lon, b.lat]], tr: [{ m: 'WALK', min: Math.round(dir.duration / 60) }], walkOnly: 1, at: Date.now() };
      return { mode: 'transit', none: 1, at: Date.now() };
    }
    its.sort(function (x, y) { return new Date(x.endTime) - new Date(y.endTime); });
    var it = its[0], g = [], tr = [], rt = false;
    it.legs.forEach(function (l) {
      if (l.legGeometry && l.legGeometry.points) { try { g = g.concat(decodePoly(l.legGeometry.points, l.legGeometry.precision || 6)); } catch (e) {} }
      if (l.realTime) rt = true;
      if (l.mode !== 'WALK' || l.duration > 240) tr.push({ m: l.mode, n: l.routeShortName || l.displayName || '', min: Math.round(l.duration / 60), from: l.from && l.from.name || '', to: l.to && l.to.name || '', col: l.routeColor || '' });
    });
    if (g.length < 2) g = [[a.lon, a.lat], [b.lon, b.lat]];
    return { mode: 'transit', d: hav(a.lat, a.lon, b.lat, b.lon) * 1000, s: it.duration, g: thin(g, 350), tr: tr, rt: rt ? 1 : 0, dep: it.startTime, arr: it.endTime, at: Date.now() };
  });
}
var legBusy = {};
function getLeg(mode, a, b) {
  var k = legKey(mode, a, b), c = legMem[k];
  if (c && !(c.mode === 'transit' && Date.now() - (c.at || 0) > 10 * 60000)) return Promise.resolve(c);
  if (legBusy[k]) return legBusy[k];
  var p = mode === 'air' ? Promise.resolve(airLeg(a, b)) : queued(function () { return mode === 'transit' ? transitLeg(a, b) : osrmLeg(mode, a, b); });
  legBusy[k] = p.then(function (L) { delete legBusy[k]; legMem[k] = L; saveLegs(); return L; }, function (e) { delete legBusy[k]; throw e; });
  return legBusy[k];
}
function cachedLeg(t, i) { var a = t.stops[i], b = t.stops[i + 1]; if (!a || !b) return null; var m = legMode(t, i), c = legMem[legKey(m, a, b)]; if (c && c.mode === 'transit' && Date.now() - (c.at || 0) > 10 * 60000) return null; return c || null; }
function fmtDur(s) {
  var min = Math.max(1, Math.round(s / 60));
  if (min < 60) return min + ' מינוט';
  var h = Math.floor(min / 60), m = min % 60;
  if (h >= 24) { var d = Math.floor(h / 24); h = h % 24; return d + (d === 1 ? ' טאג ' : ' טעג ') + (h ? h + ' שעה' : ''); }
  return h + ' שעה' + (m ? ' ' + m + ' מינוט' : '');
}
function fmtDist(m) { var mi = m / 1609.34; return mi < 0.2 ? Math.round(m * 3.281 / 10) * 10 + ' פיס' : (mi < 10 ? mi.toFixed(1) : Math.round(mi).toLocaleString('en-US')) + ' מייל'; }
function hhmm(iso) { var d = new Date(iso); if (isNaN(d)) return ''; var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m; }
var TRM = { SUBWAY: '🚇', METRO: '🚇', BUS: '🚌', COACH: '🚌', RAIL: '🚆', REGIONAL_RAIL: '🚆', REGIONAL_FAST_RAIL: '🚆', LONG_DISTANCE: '🚄', HIGHSPEED_RAIL: '🚄', NIGHT_RAIL: '🚆', TRAM: '🚋', FERRY: '⛴️', WALK: '🚶', AIRPLANE: '✈️', FUNICULAR: '🚡', AERIAL_LIFT: '🚡', OTHER: '🚍' };
function cafeYi(s) { return String(s || '').replace(/(^|[\s\-־"'])(בית[\s\-־]קפה|קפה|קאַפע|קאפע|קאַפֿע|קאפֿע)(?=$|[\s\-־,."'])/g, '$1רעסטאראן'); }   // v201 (the user): "קאפע" -> רעסטאראן
function pnm(p) { if (!p) return ''; if (window.MAPEN) return p.n || p.ny || ''; if (p._yn == null) p._yn = cafeYi(p.ny || (p.n ? yiTxt(p.n, p.lat, p.lon) : '')); return p._yn; }
function yiTxt(s, lat, lon) { s = String(s || ''); if (window.MAPEN) return s; if (!/[A-Za-z\u00c0-\u024f\u0400-\u04ff\u0370-\u03ff]/.test(s) || !window.YiStreets) return s; try { return (lat != null ? YiStreets.trAt(s, lat, lon) : YiStreets.tr(s, 'en')) || s; } catch (e) { return s; } }
function legGmaps(a, b, mode, at) {
  /* v205: with a date/time, Google's own 'Depart at' link (tested Nov 3 2026 on google.com/maps: shows 'Depart at <day>' and their typical-traffic range) */
  if (at && mode !== 'foot') { var lt = Math.round(Date.UTC(at.getFullYear(), at.getMonth(), at.getDate(), at.getHours(), at.getMinutes()) / 1000);
    return 'https://www.google.com/maps/dir/' + (+a.lat).toFixed(6) + ',' + (+a.lon).toFixed(6) + '/' + (+b.lat).toFixed(6) + ',' + (+b.lon).toFixed(6) + '/data=!4m6!4m5!2m3!6e0!7e2!8j' + lt + '!3e' + (mode === 'transit' ? 3 : 0); }
  return 'https://www.google.com/maps/dir/?api=1&origin=' + a.lat + ',' + a.lon + '&destination=' + b.lat + ',' + b.lon + '&travelmode=' + (mode === 'foot' ? 'walking' : mode === 'transit' ? 'transit' : 'driving'); }
function wazeLeg(b, at) { return 'https://waze.com/ul?ll=' + (+b.lat).toFixed(6) + ',' + (+b.lon).toFixed(6) + (at ? '' : '&navigate=yes'); }
var YDAY = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'];
function tripAt(t) { if (!t.when) return null; var d = new Date(t.when); return isNaN(d) ? null : d; }
function legAt(t, i) { var d = tripAt(t); if (!d) return null; var s = 0; for (var k = 0; k < i; k++) { var L = cachedLeg(t, k); if (!L || L.err || L.none || !L.s) return null; s += L.s; } return new Date(d.getTime() + s * 1000); }
function clk(d) { var h = d.getHours(), m = d.getMinutes(); return '\u2066' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM') + '\u2069'; }
function dayClk(d) { var n = new Date(), same = d.toDateString() === n.toDateString(); return (same ? 'היינט' : YDAY[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate()) + ' ' + clk(d); }
function legHtml(t, i) {
  var a = t.stops[i], b = t.stops[i + 1], m = legMode(t, i), L = cachedLeg(t, i), mm = MODES[m];
  var h = '<div class="leg" id="leg' + i + '"><button class="lmode" type="button" data-lm="' + i + '" aria-label="טוישן ווי מ\'פארט">' + mm.i + '<small>' + mm.yi + ' ▾</small></button><div class="lt">';
  if (!L) h += '<span class="lwait">רעכנט… ⏳</span>';
  else if (L.err) h += '<span class="lerr">דער סערווער ענטפערט נישט יעצט</span> <button type="button" class="lre" data-lre="' + i + '">🔄 נאכאמאל</button>';
  else if (L.none) h += '<span class="lerr">קיין טרעין/באס נישט געפונען דא</span><small>טאפט אויף 🚇 צו טוישן אויף 🚗</small>';
  else if (L.mode === 'air') h += '<b>✈️ ' + (L.why === 'noroad' && m !== 'air' ? 'קיין וועג אויף דער ערד — פליען: ' : '') + fmtDist(L.d) + '</b> · <span>בערך ' + fmtDur(L.s) + ' אין די לופט</span>';
  else {
    h += '<b>' + fmtDur(L.s) + '</b> · ' + fmtDist(L.d);
    if (L.mode === 'transit' && L.walkOnly) h += '<small>נאר צו פוס — קיין טרעין/באס איז נישט שנעלער</small>';
    if (L.mode === 'transit' && L.tr && !L.walkOnly) {
      h += '<div class="trl">' + L.tr.map(function (x) { return '<span class="trp"' + (x.col ? ' style="--tc:#' + esc(String(x.col).replace(/[^0-9a-f]/gi, '').slice(0, 6)) + '"' : '') + '>' + (TRM[x.m] || '🚍') + (x.n ? ' <bdi dir="ltr">' + esc(x.n) + '</bdi>' : '') + ' ' + x.min + '′</span>'; }).join('<i>‹</i>') + '</div>';
      if (L.dep) h += '<small>אוועק ' + hhmm(L.dep) + ' · אן ' + hhmm(L.arr) + (L.rt ? ' · <b class="live">● לייוו</b>' : ' · לויטן סקעדזשול') + '</small>';
      if (L.tr[0] && L.tr[0].from && L.tr.length) { var f0 = L.tr.filter(function (x) { return x.m !== 'WALK'; })[0]; if (f0) h += '<small>ארויפגיין ביי: <bdi>' + esc(yiTxt(f0.from, a.lat, a.lon)) + '</bdi></small>'; }
    }
  }
  h += '</div>';
  if (m !== 'air') { var at = legAt(t, i);
    if (at && L && !L.err && !L.none) h = h.replace(/<\/div>$/, '') + '<small class="lwhen">📅 ' + dayClk(at) + ' → ' + clk(new Date(at.getTime() + (L.s || 0) * 1000)) + ' <i>(אן טרעפיק)</i></small></div>';
    h += '<div class="lext"><a class="ltr" href="' + legGmaps(a, b, m, at) + '" target="_blank" rel="noopener" aria-label="גוגל מעפס">🗺️<small>גוגל</small></a>' + (m === 'car' ? '<a class="ltr wz" href="' + wazeLeg(b, at) + '" target="_blank" rel="noopener" aria-label="וועיז">🚙<small>וועיז</small></a>' : '') + '</div>'; }
  return h + '</div>';
}
function tripTotals(t) {
  var s = 0, d = 0, est = false, all = true;
  for (var i = 0; i + 1 < t.stops.length; i++) { var L = cachedLeg(t, i); if (!L || L.err || L.none) { all = false; continue; } s += L.s || 0; d += L.d || 0; if (L.est) est = true; }
  return { s: s, d: d, est: est, all: all };
}
function totalsHtml(t) {
  if (t.stops.length < 2) return '';
  var x = tripTotals(t);
  var at0 = tripAt(t), arr = at0 && x.all && x.s ? ' <span class="tarr">📅 אנקומען ' + dayClk(new Date(at0.getTime() + x.s * 1000)) + '</span>' : '';
  return '<div class="ttot" id="ttot">סך הכל: <b>' + (x.s ? fmtDur(x.s) : '…') + '</b> · ' + (x.d ? fmtDist(x.d) : '…') + (x.est ? ' <small>(בערך)</small>' : '') + (x.all ? '' : ' <small>(נאך רעכענען…)</small>') + arr + '</div>';
}
var tripOpen = false;
function openTrip() {
  var t = T(), n = t.stops.length;
  tripOpen = true;
  var h = '<div class="rzpg rzbar"><button type="button" class="rzback" data-rzback="1">› אלע רייזעס</button></div><div class="thead"><h2>🧳 ' + esc(t.name || 'רייזע') + '</h2></div>'; /*v307rz*/
  h += '<div class="tnrow"><input id="tname" class="tname" type="text" dir="auto" maxlength="60" value="' + esc(t.name || '') + '" placeholder="נאמען פון דער רייזע" aria-label="נאמען פון דער רייזע"><button class="tlist" type="button" data-tlist="1">📚 אלע' + (trips.length > 1 ? ' (' + trips.length + ')' : '') + '</button></div>';
  h += '<div class="tmodes" role="group" aria-label="ווי פארט מען">' + MODE_ORDER.map(function (m) { return '<button type="button" class="tm' + (t.mode === m ? ' on' : '') + '" data-tmode="' + m + '">' + MODES[m].i + ' ' + MODES[m].yi + '</button>'; }).join('') + '</div>';
  h += '<div class="twhen"><span class="twl">📅 ווען?</span><input id="twhen" type="datetime-local" value="' + esc(t.when || '') + '" aria-label="ווען פארט מען">' + (t.when ? '<button type="button" class="twnow" data-twnow="1">יעצט</button>' : '<small>יעצט</small>') + '</div>';
  h += '<button class="btn go addst" type="button" data-tadd="1">➕ צולייגן אן ארט</button>';
  if (!n) {
    h += '<div class="empty">נאך קיין ערטער נישט. דריקט <b>➕ צולייגן אן ארט</b> און זוכט א שטאט, א גאס, א שול, א האטעל… איינס נאך דאס אנדערע. אדער האלט דעם פינגער אויף דער מעפ אויף דעם ארט.</div>';
    h += '<div class="btns"><button class="btn light" type="button" data-tme="1">📍 אנהייבן פון וואו איך בין</button>';
    h += '<button class="btn light" type="button" data-timp="1">📂 עפענען א רייזע פון א פייל</button>' + (trips.length > 1 ? '<button class="btn light" type="button" data-tlist="1">📚 מיינע רייזעס (' + trips.length + ')</button>' : '') + '</div>';
    openSheet(h); $('sheet').classList.add('tsheet'); tripOpen = true; return;
  }
  h += totalsHtml(t);
  t.stops.forEach(function (s, i) {
    h += '<div class="tli"><button class="li" type="button" data-ti="' + i + '"><b><span class="num">' + (i + 1) + '</span><bdi>' + esc(s.n || tripCatLabel(s)) + '</bdi></b><small>' + esc(tripCatLabel(s)) + (s.addr ? ' · <bdi>' + esc(yiTxt(s.addr, s.lat, s.lon)) + '</bdi>' : '') + '</small></button>' +
      '<div class="tctl"><button type="button" data-tup="' + i + '" aria-label="ארויף"' + (i ? '' : ' disabled') + '>▲</button><button type="button" data-tdn="' + i + '" aria-label="אראפ"' + (i < n - 1 ? '' : ' disabled') + '>▼</button><button type="button" class="tdel" data-tdel="' + i + '" aria-label="אראפנעמען">✕</button></div></div>';
    if (i < n - 1) h += legHtml(t, i);
  });
  if (n >= 2) h += '<div class="tnote">🚦 <b>טרעפיק:</b> די צייטן דא זענען <b>אן טרעפיק</b>. דריקט 🗺️ <b>גוגל</b> ביי א שטיק וועג: עס עפנט זיך מיט דער צייט פון "📅 ווען" שוין אריינגעלייגט, און גוגל ווייזט ווי לאנג ס\'נעמט געווענליך אין יענע צייט. 🚙 <b>וועיז</b> עפנט דעם וועג; א שפעטערע צייט שטעלט מען דארט אין "Plan a drive".' + (t.stops.some(function (s, i) { return legMode(t, i) === 'transit'; }) ? '<br>🚇 טרעין/באס: פון יעצט אן, לויט די סקעדזשולס פון די קאמפאניס; "● לייוו" ווען ס\'קומען פרישע צייטן.' : '') + '<br>טאפט אויף 🚗 ביי א שטיק וועג צו טוישן נאר יענעם שטיק.</div>';
  h += '<div class="btns">';
  h += '<button class="btn light" type="button" data-tshow="1">🗺️ ווייזן די גאנצע רייזע אויף דער מעפ</button>';
  if (n >= 2) h += '<a class="btn light" href="' + tripGmaps() + '" target="_blank" rel="noopener">🧭 פארן מיט גוגל מעפס' + (n > 10 ? ' <small>(ערשטע 10)</small>' : '') + '</a>';
  h += '<div class="two"><button class="btn light" type="button" data-tshare="1">📤 שיקן</button><button class="btn light" type="button" data-texp="1">💾 דאונלאודן</button></div>';
  h += '<div class="two"><button class="btn light" type="button" data-tme="1">📍 פון מיר</button>' + (n >= 3 ? '<button class="btn light" type="button" data-topt="1">✨ קורצסטער סדר</button>' : '<button class="btn light" type="button" data-trev="1">🔃 פארקערט</button>') + '</div>';
  h += '<div class="two"><button class="btn light" type="button" data-timp="1">📂 עפענען פייל</button><button class="btn light" type="button" data-tclear="1">🗑️ אויסמעקן</button></div>';
  h += '</div><div class="tripnote">עס בלייבט נאר אויף אייער טעלעפאן. "📤 שיקן" מאכט א לינק פאר א פריינד; "💾 דאונלאודן" מאכט א פייל.</div>';
  openSheet(h); $('sheet').classList.add('tsheet'); tripOpen = true;
  tripShown = true; drawTrip(); computeLegs();
}
function refreshLegsUI() {
  if (!tripOpen || $('sheet').hidden) return;
  var t = T();
  for (var i = 0; i + 1 < t.stops.length; i++) { var el = $('leg' + i); if (el) el.outerHTML = legHtml(t, i); }
  var tt = $('ttot'); if (tt) tt.outerHTML = totalsHtml(t);
}
var computeGen = 0;
function computeLegs() {
  var t = T(), gen = ++computeGen;
  if (t.stops.length >= 2 && !store.get('routeOk', 0)) store.set('routeOk', 1);
  var jobs = [];
  for (var i = 0; i + 1 < t.stops.length; i++) (function (i) {
    var a = t.stops[i], b = t.stops[i + 1], m = legMode(t, i);
    if (cachedLeg(t, i)) return;
    jobs.push(getLeg(m, a, b).then(function () { if (gen === computeGen) { refreshLegsUI(); drawTrip(); } }, function () {
      legMem[legKey(m, a, b)] = { mode: m, err: 1 }; if (gen === computeGen) { refreshLegsUI(); } delete legMem[legKey(m, a, b)]; }));
  })(i);
  return Promise.all(jobs);
}
var tripShown = false;
function drawTrip(show) {
  if (show) tripShown = true;
  if (!E || !E.setTrip) return;
  var t = T();
  if (!tripShown || !t.stops.length) { E.setTrip(null); $('rbar').hidden = true; return; }
  var legs = [];
  for (var i = 0; i + 1 < t.stops.length; i++) { var L = cachedLeg(t, i); legs.push(L && L.g ? { g: L.g, m: L.mode } : { g: [[t.stops[i].lon, t.stops[i].lat], [t.stops[i + 1].lon, t.stops[i + 1].lat]], m: 'wait' }); }
  E.setTrip({ stops: t.stops.map(function (s, i) { return { lon: s.lon, lat: s.lat, i: i + 1 }; }), legs: legs });
  var x = tripTotals(t);
  $('rtxt').textContent = '🧳 ' + (t.name || 'רייזע') + ' · ' + t.stops.length + ' ערטער' + (x.s ? ' · ' + fmtDur(x.s) : ''); $('rbar').hidden = false; $('rbar').dataset.trip = '1';
}
function fitTrip() {
  var t = T(); if (!E || !t.stops.length) return;
  if (t.stops.length === 1) { E.fly(t.stops[0].lon, t.stops[0].lat, 14); return; }
  var w = 180, s = 90, ee = -180, n = -90;
  t.stops.forEach(function (p) { w = Math.min(w, p.lon); ee = Math.max(ee, p.lon); s = Math.min(s, p.lat); n = Math.max(n, p.lat); });
  var pw = (ee - w) * 0.12 + 0.004, ph = (n - s) * 0.12 + 0.004; E.fit(w - pw, s - ph, ee + pw, n + ph);
}
function tripGmaps() {
  var pts = T().stops.slice(0, 10), d = pts[pts.length - 1];
  var u = 'https://www.google.com/maps/dir/?api=1&origin=' + pts[0].lat + ',' + pts[0].lon + '&destination=' + d.lat + ',' + d.lon;
  if (pts.length > 2) u += '&waypoints=' + pts.slice(1, -1).map(function (s) { return s.lat + ',' + s.lon; }).join('%7C');
  return u + '&travelmode=' + (T().mode === 'foot' ? 'walking' : T().mode === 'transit' ? 'transit' : 'driving');
}
function optimizeOrder() {   // keeps the first stop; nearest next stop, then untangles crossings (straight-line distance)
  var t = T(), st = t.stops; if (st.length < 3) return;
  var rest = st.slice(1), out = [st[0]];
  while (rest.length) { var cur = out[out.length - 1], bi = 0, bd2 = 1e18; rest.forEach(function (p, i) { var dd = hav(cur.lat, cur.lon, p.lat, p.lon); if (dd < bd2) { bd2 = dd; bi = i; } }); out.push(rest.splice(bi, 1)[0]); }
  var D = function (a, b) { return hav(a.lat, a.lon, b.lat, b.lon); }, improved = true, guard = 0;
  while (improved && guard++ < 50) { improved = false;
    for (var i = 1; i < out.length - 2; i++) for (var k = i + 1; k < out.length - 1; k++) {
      if (D(out[i - 1], out[i]) + D(out[k], out[k + 1]) > D(out[i - 1], out[k]) + D(out[i], out[k + 1]) + 1e-9) { var seg = out.slice(i, k + 1).reverse(); out.splice.apply(out, [i, seg.length].concat(seg)); improved = true; } } }
  t.stops = out; saveTrips();
}
/* share a trip / a place by link — the trip rides inside the link itself (nothing is kept on a server) */
function b64u(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var bin = atob(s), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
function packTrip(t) {
  var lm = {}; for (var i = 0; i + 1 < t.stops.length; i++) { var m = t.lm[t.stops[i].k + '>' + t.stops[i + 1].k]; if (m) lm[i] = m; }
  return { n: t.name || '', m: t.mode || 'car', s: t.stops.slice(0, 120).map(function (s) { return [+(+s.lat).toFixed(5), +(+s.lon).toFixed(5), String(s.n || '').slice(0, 80), s.cat || '', String(s.addr || '').slice(0, 100), s.id && /^[A-Za-z0-9:_\-]{1,40}$/.test(s.id) ? s.id : '']; }), lm: lm };
}
function cleanTrip(o) {
  if (!o || !Array.isArray(o.s)) return null;
  var stops = o.s.slice(0, 150).map(function (r) {
    var lat = +r[0], lon = +r[1]; if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    var s = { lat: lat, lon: lon, n: String(r[2] || '').slice(0, 80), cat: /^[a-z]{1,6}$/.test(r[3] || '') ? r[3] : 'pt', addr: String(r[4] || '').slice(0, 100), id: /^[A-Za-z0-9:_\-]{1,40}$/.test(r[5] || '') ? r[5] : '' };
    s.k = tripKey(s); return s; }).filter(Boolean);
  if (!stops.length) return null;
  stops.forEach(function (s, i) { if (stops.slice(0, i).some(function (x) { return x.k === s.k; })) s.k += '~' + i; });
  var t = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), name: String(o.n || 'א רייזע').slice(0, 60), mode: MODES[o.m] ? o.m : 'car', stops: stops, lm: {} };
  if (o.lm) Object.keys(o.lm).forEach(function (i) { var a = stops[+i], b = stops[+i + 1]; if (a && b && MODES[o.lm[i]]) t.lm[a.k + '>' + b.k] = o.lm[i]; });
  return t;
}
function encodeTrip(t) {
  var bytes = new TextEncoder().encode(JSON.stringify(packTrip(t)));
  if (window.CompressionStream) {
    try { var cs = new CompressionStream('deflate-raw'); var w = cs.writable.getWriter(); w.write(bytes); w.close();
      return new Response(cs.readable).arrayBuffer().then(function (ab) { return 'z' + b64u(new Uint8Array(ab)); }).catch(function () { return 'j' + b64u(bytes); }); } catch (e) {}
  }
  return Promise.resolve('j' + b64u(bytes));
}
function decodeTrip(code) {
  var kind = code[0], bytes = unb64u(code.slice(1));
  if (kind === 'j') return Promise.resolve(JSON.parse(new TextDecoder().decode(bytes)));
  if (kind === 'z' && window.DecompressionStream) { var ds = new DecompressionStream('deflate-raw'); var w = ds.writable.getWriter(); w.write(bytes); w.close();
    return new Response(ds.readable).arrayBuffer().then(function (ab) { return JSON.parse(new TextDecoder().decode(ab)); }); }
  return Promise.reject(new Error('code'));
}
function shareOut(title, text, url) {
  if (navigator.share) return navigator.share({ title: title, text: text, url: url }).catch(function () {});
  var done = function () { toast('📋 דער לינק איז קאפירט — פעיסט אים אין א מעסעדזש'); };
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('קאפירט דעם לינק:', url); }); else prompt('קאפירט דעם לינק:', url);
}
function shareTrip() {
  var t = T(); if (!t.stops.length) return;
  encodeTrip(t).then(function (code) {
    var url = location.origin + '/map/#trip=' + code;
    shareOut('🧳 ' + (t.name || 'רייזע'), '🧳 ' + (t.name || 'א רייזע') + ' — ' + t.stops.length + ' ערטער אויף דער אידישער מעפ:', url);
  });
}
function sharePt(o) {
  var url = location.origin + '/map/#pt=' + (+o.lat).toFixed(5) + ',' + (+o.lon).toFixed(5) + ',' + encodeURIComponent(String(o.n || '').slice(0, 80));
  shareOut('📍 ' + (o.n || 'אן ארט'), '📍 ' + (o.n || 'אן ארט') + ' — אויף דער אידישער מעפ:', url);
}
function exportTrip() {
  var t = T(); if (!t.stops.length) return;
  var blob = new Blob([JSON.stringify({ app: 'shtetl-map', kind: 'trip', v: 1, trip: packTrip(t) }, null, 1)], { type: 'application/json' });
  var a = document.createElement('a'), d = new Date();
  a.href = URL.createObjectURL(blob); a.download = 'reize-' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '.json';
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  toast('💾 די רייזע איז געדאונלאודט ווי א פייל (אין "דאונלאודס")');
}
function importTrip() {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain';
  inp.onchange = function () {
    var f = inp.files && inp.files[0]; if (!f) return;
    if (f.size > 2e6) { toast('דער פייל איז צו גרויס'); return; }
    f.text().then(function (txt) {
      var o = null; try { o = JSON.parse(txt); } catch (e) {}
      var m = !o && String(txt).match(/#trip=([A-Za-z0-9_\-]+)/);
      if (m) return decodeTrip(m[1]).then(acceptTrip);
      acceptTrip(o && (o.trip || o));
    }).catch(function () { toast('מ\'קען נישט עפענען דעם פייל'); });
  };
  inp.click();
}
function acceptTrip(o) {
  var t = cleanTrip(o); if (!t) { toast('דאס איז נישט קיין טריפ-פייל'); return; }
  var same = trips.filter(function (x) { return JSON.stringify(packTrip(x).s) === JSON.stringify(packTrip(t).s); })[0];
  if (same) { tripCur = same.id; saveTrips(); } else { trips.push(t); tripCur = t.id; saveTrips(); }
  toast('🧳 אריינגעלייגט: ' + t.name + ' (' + t.stops.length + ' ערטער)', 4000);
  tripShown = true; openTrip(); fitTrip();
}
function openTripList() {
  return openReize(); /*v307rz*/
  tripOpen = false;
  var h = '<h2>📚 מיינע רייזעס</h2>';
  trips.forEach(function (t) {
    h += '<div class="tli"><button class="li" type="button" data-topen="' + esc(t.id) + '"><b>' + (t.id === tripCur ? '✅ ' : '') + '<bdi>' + esc(t.name || 'רייזע') + '</bdi></b><small>' + t.stops.length + ' ערטער' + (t.stops.length ? ' · ' + esc(t.stops[0].n || '') + (t.stops.length > 1 ? ' ← ' + esc(t.stops[t.stops.length - 1].n || '') : '') : '') + '</small></button>' +
      '<div class="tctl"><button type="button" class="tdel" data-tdrop="' + esc(t.id) + '" aria-label="אויסמעקן">🗑️</button></div></div>';
  });
  h += '<div class="btns"><button class="btn go" type="button" data-tnew="1">➕ נייע רייזע</button><button class="btn light" type="button" data-timp="1">📂 עפענען א רייזע פון א פייל</button></div>';
  openSheet(h);
}
/* v307rz רייזע = a LIST of my trips, full screen, no map (the user Nov 9 2026 9:19 PM: "it has to be a list, not a map" · "name is רייזע") */
function rzShown() { return trips.filter(function (t) { return (t.stops && t.stops.length) || !(t.name === 'מיין רייזע' || /^רייזע \d+$/.test(t.name || '')) || t.rz; }); }
function rzSub(t) {
  var n = (t.stops || []).length;
  if (!n) return 'נאך קיין ערטער נישט';
  return (n === 1 ? 'איין ארט' : n + ' ערטער') + ' · ' + esc(t.stops[0].n || '') + (n > 1 ? ' ← ' + esc(t.stops[n - 1].n || '') : '');
}
function openReize() {
  if (addMode) setAddMode(false);
  var ls = rzShown();
  var h = '<div class="rzpg rzhd"><h2>🧳 רייזע</h2><small>' + 'מיינע רייזעס' + (ls.length ? ' (' + ls.length + ')' : '') + '</small></div>';
  if (!ls.length) h += '<div class="rzempty">נאך קיין רייזעס נישט.<br>דריקט <b>➕ נייע רייזע</b> אנצוהייבן.</div>';
  else {
    h += '<div class="rzl">';
    ls.forEach(function (t) {
      h += '<div class="rzr"><button type="button" class="rzo" data-rzopen="' + esc(t.id) + '"><i>🧳</i><b><bdi>' + esc(t.name || 'רייזע') + '</bdi></b><small>' + rzSub(t) + '</small></button>' +
        '<button type="button" class="rzb" data-rzren="' + esc(t.id) + '" aria-label="טוישן דעם נאמען">✏️</button><button type="button" class="rzb" data-rzdel="' + esc(t.id) + '" aria-label="אויסמעקן">🗑️</button></div>';
    });
    h += '</div>';
  }
  h += '<div class="btns"><button class="btn go" type="button" data-rznew="1">➕ נייע רייזע</button><button class="btn light" type="button" data-timp="1">📂 עפענען א רייזע פון א פייל</button></div>';
  h += '<div class="rzsec">מער</div><div class="rzl"><div class="rzr"><button type="button" class="rzo" data-rzhub="1"><i>✈️</i><b>פליגער · האטעלן · וועטער</b><small>זוכן פליגער, האטעלן, הכנסת אורחים</small></button></div></div>';
  h += '<div class="tripnote">די רייזעס בלייבן נאר אויף אייער טעלעפאן.</div>';
  openSheet(h); tripOpen = false;
}
function rzFind(id) { return trips.filter(function (x) { return x.id === id; })[0]; }
$('sbody').addEventListener('click', function (e) {
  var b;
  if ((b = e.target.closest('[data-rzopen]'))) { tripCur = b.dataset.rzopen; saveTrips(); openTrip(); return; }
  if ((b = e.target.closest('[data-rzback]'))) { openReize(); return; }
  if ((b = e.target.closest('[data-rzhub]'))) { if (window.TRV) TRV.openHub(); return; }
  if ((b = e.target.closest('[data-rznew]'))) { var nm = prompt('נאמען פון דער נייער רייזע:', 'רייזע ' + (rzShown().length + 1)); if (nm === null) return; var t0 = newTrip(String(nm).trim().slice(0, 60) || undefined); t0.rz = 1; saveTrips(); openTrip(); return; }
  if ((b = e.target.closest('[data-rzren]'))) { var tr = rzFind(b.dataset.rzren); if (!tr) return; var nn = prompt('נייער נאמען פאר דער רייזע:', tr.name || ''); if (nn === null) return; nn = String(nn).trim().slice(0, 60); if (nn) { tr.name = nn; tr.rz = 1; saveTrips(); drawTrip(); } openReize(); return; }
  if ((b = e.target.closest('[data-rzdel]'))) { var td = rzFind(b.dataset.rzdel); if (td && confirm('אויסמעקן די רייזע "' + (td.name || '') + '"?')) { trips = trips.filter(function (x) { return x !== td; }); if (tripCur === td.id) tripCur = ''; T(); saveTrips(); drawTrip(); openReize(); } return; }
});
/* /v307rz */

/* v310rz2 (the user Nov 9 2026 10:28 PM "it's going again to the map — it has to be a list"): what took him to the map was the trip page: tapping a stop's row closed the list and flew the map to it. Now a stop's row stays in the list (it opens a small line: 🗺️ on the map / 🚗 drive); the map comes only from a button that says מעפ. */
(function () {
  var fix = false;
  if (!Array.isArray(trips)) { trips = []; fix = true; }
  var tt = trips.filter(function (x) { return x && typeof x === 'object'; }); if (tt.length !== trips.length) { trips = tt; fix = true; }
  trips.forEach(function (t, i) { if (!t.id) { t.id = 't' + i + Date.now().toString(36); fix = true; } if (!Array.isArray(t.stops)) { t.stops = []; fix = true; } var ss = t.stops.filter(function (s) { return s && typeof s === 'object'; }); if (ss.length !== t.stops.length) { t.stops = ss; fix = true; } });
  if (fix) try { store.set('trips', trips); } catch (e) {}
})();
var rzOpen0 = openReize;
openReize = function () {
  try { rzOpen0(); } catch (err) {
    var h = '<div class="rzpg rzhd"><h2>🧳 רייזע</h2><small>מיינע רייזעס</small></div><div class="rzl">' + trips.map(function (t) { return '<div class="rzr"><button type="button" class="rzo" data-rzopen="' + esc(t.id) + '"><i>🧳</i><b><bdi>' + esc(t.name || 'רייזע') + '</bdi></b><small>' + ((t.stops || []).length) + ' ערטער</small></button></div>'; }).join('') + '</div><div class="btns"><button class="btn go" type="button" data-rznew="1">➕ נייע רייזע</button></div>';
    openSheet(h); tripOpen = false;
  }
  try { /* mark the trip that is on the map now / being driven */
    var on = document.querySelector('#sbody [data-rzopen="' + String(tripCur).replace(/"/g, '') + '"] small');
    var drv = window.TRV && TRV.driving && TRV.driving();
    if (on && (tripShown || drv)) on.insertAdjacentHTML('afterbegin', '<em class="rznow">' + (drv ? '🚗 יעצט' : '🗺️ אויף דער מעפ') + '</em> ');
  } catch (e2) {}
};
window.RZ = { open: function () { openReize(); } };
$('sbody').addEventListener('click', function (e) {
  var b = e.target.closest('[data-ti]'); if (!b || !document.querySelector('#sbody .rzpg')) return;
  e.stopImmediatePropagation(); e.preventDefault();
  var i = +b.dataset.ti, s = T().stops[i], row = b.closest('.tli'); if (!s || !row) return;
  var nx = row.nextElementSibling; if (nx && nx.classList.contains('rzsx')) { nx.remove(); return; }
  document.querySelectorAll('#sbody .rzsx').forEach(function (x) { x.remove(); });
  var d = document.createElement('div'); d.className = 'rzsx';
  d.innerHTML = '<button type="button" class="btn light" data-rzsmap="' + i + '">🗺️ ווייזן אויף דער מעפ</button><a class="btn light" href="' + gmaps(s) + '" target="_blank" rel="noopener">🚗 פארן אהין</a>';
  row.insertAdjacentElement('afterend', d);
}, true);
$('sbody').addEventListener('click', function (e) {
  var b = e.target.closest('[data-rzsmap]'); if (!b) return;
  var s = T().stops[+b.dataset.rzsmap]; if (!s) return;
  closeSheet(); tripOpen = false; tripShown = true; drawTrip(); flyPin(s.lon, s.lat, s.cat === 'town' ? 12 : 16); var p = s.id && placeById[s.id]; if (p) openPlace(p);
});
(function () { /* full screen also on a Chrome without :has() — body.rzon while a רייזע page is open */
  var sh = $('sheet'), sb = $('sbody');
  function upd() { document.body.classList.toggle('rzon', !sh.hidden && !!sb.querySelector('.rzpg')); }
  new MutationObserver(upd).observe(sh, { attributes: true, attributeFilter: ['hidden'] }); new MutationObserver(upd).observe(sb, { childList: true });
})();
/* /v310rz2 */
/* add mode: search or hold a finger on the map; every pick lands in the trip */
var addMode = false;
function setAddMode(on) {
  addMode = !!on; var bar = $('addbar'); if (bar) bar.hidden = !on;
  $('q').placeholder = on ? 'זוכט דעם ארט צו צולייגן…' : 'שטאט, כשר, שול, קבר…';
  document.body.classList.toggle('adding', addMode);
  setTopH();
}
function startAdd() { closeSheet(); tripOpen = false; setAddMode(true); $('q').value = ''; $('qx').hidden = true; setTimeout(function () { $('q').focus(); }, 60); }
function addFromResult(o) {
  var s = null;
  if (o.t === 'name') s = tripFrom({ id: 'n' + o.e.id, n: o.e.n, cur: o.e.cur, lat: o.e.lat, lon: o.e.lon }, 'name');
  else if (o.t === 'place') s = tripFrom(o.p, 'place');
  else if (o.t === 'addr') s = { id: '', n: addrLabel(o.a), n2: '', lat: +o.a.lat, lon: +o.a.lon, cat: 'addr', addr: addrSub(o.a) };
  if (!s) return;
  s.k = tripKey(s); addStop(s); setAddMode(false); tripShown = true; $('q').value = ''; $('qx').hidden = true;
  flyPin(s.lon, s.lat, o.t === 'name' ? 11 : 15);
  setTimeout(openTrip, 700);
}
function pickOf(o) { /* v205: a search result as a plain point {n, lat, lon, sub} */
  if (o.t === 'name') return { n: o.e.n, lat: +o.e.lat, lon: +o.e.lon, sub: o.e.cur && o.e.cur !== o.e.n ? o.e.cur : '' };
  if (o.t === 'place' && o.p) return { n: pnm(o.p) || (CAT[o.p.cat] || {}).yi || '', lat: +o.p.lat, lon: +o.p.lon, sub: o.p.addr || '', id: o.p.id };
  if (o.t === 'addr') return { n: addrLabel(o.a), lat: +o.a.lat, lon: +o.a.lon, sub: addrSub(o.a) };
  return null; }
function addrLabel(a) { var p = String(a.display_name || '').split(','); return yiTxt(p.slice(0, 2).join(',').trim(), +a.lat, +a.lon); }
function addrSub(a) { var p = String(a.display_name || '').split(','); return yiTxt(p.slice(2, 5).join(',').trim(), +a.lat, +a.lon); }
/* hold a finger on the map: this spot */
function revName(lat, lon) {
  var k = lat.toFixed(4) + ',' + lon.toFixed(4);
  if (revCache['n' + k]) return Promise.resolve(revCache['n' + k]);
  return fetchJ('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=yi,he,en&lat=' + lat + '&lon=' + lon, 12000).then(function (j) {
    var ad = j.address || {}, road = ad.road || ad.pedestrian || ad.footway || ad.path || '';
    var nm = j.name && j.name !== road ? j.name : [ad.house_number, road].filter(Boolean).join(' ');
    var town = ad.city || ad.town || ad.village || ad.hamlet || ad.suburb || ad.municipality || ad.county || ad.state || '';
    var r = { n: yiTxt(nm || town || '', lat, lon), sub: yiTxt([nm ? town : '', ad.country || ''].filter(Boolean).join(', '), lat, lon) };
    revCache['n' + k] = r; store.set('rev', revCache); return r;
  });
}
var spotObj = null;
function openSpot(lon, lat) {
  if (!E) return;
  E.setPin(lon, lat);
  if (addMode) {
    var s0 = { id: '', n: 'אן ארט', lat: lat, lon: lon, cat: 'pt', addr: '' }; s0.k = tripKey(s0);
    revName(lat, lon).then(function (r) { if (r.n) s0.n = r.n; s0.addr = r.sub || ''; }).catch(function () {}).then(function () { addStop(s0); setAddMode(false); tripShown = true; setTimeout(openTrip, 400); });
    return;
  }
  spotObj = { k: lat.toFixed(5) + ',' + lon.toFixed(5), id: '', n: 'אן ארט אויף דער מעפ', lat: lat, lon: lon, cat: 'pt', addr: '' };
  curTripObj = spotObj; tripOpen = false;
  var h = '<span class="cat" style="--c:#2b1d5e">📍 דער ארט</span><h2 id="spn">זוכט דעם נאמען…</h2><div class="sub" id="sps"></div>';
  if (myPos) h += '<div class="row"><span class="k">ווייט</span><span class="v"><b>📏 ' + fmtMi(dist(myPos.lat, myPos.lon, lat, lon)) + '</b> <small>פון אייך (גראד)</small></span></div>';
  h += zmRow(lat, lon, '');
  h += '<div class="btns">' + driveBtns({ lat: lat, lon: lon }) + tripBtn(spotObj) + '</div>' + nearRow(lat, lon, '');
  openSheet(h);
  revName(lat, lon).then(function (r) { if (r.n) spotObj.n = r.n; spotObj.addr = r.sub || ''; var a = $('spn'); if (a) a.innerHTML = bd(spotObj.n); var b2 = $('sps'); if (b2) b2.innerHTML = bd(spotObj.addr); })
    .catch(function () { var a = $('spn'); if (a) a.textContent = 'אן ארט אויף דער מעפ'; });
}
$('trip').addEventListener('click', function () { if (addMode) setAddMode(false); openReize(); }); /*v307rz*/
$('addx').addEventListener('click', function () { setAddMode(false); hideResults(); openTrip(); });
$('rbar').addEventListener('click', function (e) { if (e.target.closest('#rx')) return; if ($('rbar').dataset.trip) openTrip(); });
$('sbody').addEventListener('change', function (e) { if (e.target.id === 'twhen') { var t0 = T(); t0.when = e.target.value || ''; Object.keys(legMem).forEach(function (k) { if (legMem[k] && legMem[k].mode === 'transit') delete legMem[k]; }); saveTrips(); openTrip(); return; } if (e.target.id === 'tname') { var t = T(); t.name = e.target.value.trim().slice(0, 60) || t.name; saveTrips(); drawTrip(); } });
$('sbody').addEventListener('click', function (e) {
  var b, t = T();
  if ((b = e.target.closest('[data-trip]'))) { toggleTrip(); return; }
  if ((b = e.target.closest('[data-sharept]'))) { if (curTripObj) sharePt(curTripObj); return; }
  if ((b = e.target.closest('[data-tadd]'))) { startAdd(); return; }
  if ((b = e.target.closest('[data-twnow]'))) { t.when = ''; saveTrips(); openTrip(); return; }
  if ((b = e.target.closest('[data-tmode]'))) { t.mode = b.dataset.tmode; t.lm = {}; saveTrips(); openTrip(); return; }
  if ((b = e.target.closest('[data-lm]'))) { var li = +b.dataset.lm, cur = legMode(t, li), nx = MODE_ORDER[(MODE_ORDER.indexOf(cur) + 1) % MODE_ORDER.length], key = t.stops[li].k + '>' + t.stops[li + 1].k;
    if (nx === t.mode) delete t.lm[key]; else t.lm[key] = nx; saveTrips(); var el = $('leg' + li); if (el) el.outerHTML = legHtml(t, li); computeLegs(); drawTrip(); var tt = $('ttot'); if (tt) tt.outerHTML = totalsHtml(t); return; }
  if ((b = e.target.closest('[data-lre]'))) { computeLegs(); return; }
  if ((b = e.target.closest('[data-ti]'))) { var s = t.stops[+b.dataset.ti]; if (!s) return; closeSheet(); tripOpen = false; tripShown = true; drawTrip(); flyPin(s.lon, s.lat, s.cat === 'town' ? 12 : 16); var p = s.id && placeById[s.id]; if (p) openPlace(p); return; }
  if ((b = e.target.closest('[data-tdel]'))) { t.stops.splice(+b.dataset.tdel, 1); saveTrips(); openTrip(); return; }
  if ((b = e.target.closest('[data-tup]'))) { var i = +b.dataset.tup; if (i > 0) { var x = t.stops[i]; t.stops[i] = t.stops[i - 1]; t.stops[i - 1] = x; saveTrips(); openTrip(); } return; }
  if ((b = e.target.closest('[data-tdn]'))) { var j = +b.dataset.tdn; if (j < t.stops.length - 1) { var y = t.stops[j]; t.stops[j] = t.stops[j + 1]; t.stops[j + 1] = y; saveTrips(); openTrip(); } return; }
  if ((b = e.target.closest('[data-tshow]'))) { closeSheet(); tripOpen = false; tripShown = true; drawTrip(); fitTrip(); return; }
  if ((b = e.target.closest('[data-tshare]'))) { shareTrip(); return; }
  if ((b = e.target.closest('[data-texp]'))) { exportTrip(); return; }
  if ((b = e.target.closest('[data-timp]'))) { importTrip(); return; }
  if ((b = e.target.closest('[data-topt]'))) { optimizeOrder(); toast('✨ די ערטער זענען אויסגעשטעלט אויפן קורצסטן וועג (דער ערשטער בלייבט ערשטער)', 4000); openTrip(); return; }
  if ((b = e.target.closest('[data-trev]'))) { t.stops.reverse(); saveTrips(); openTrip(); return; }
  if ((b = e.target.closest('[data-tme]'))) {
    toast('געפינט וואו איר זענט…', 2000);
    getPos().then(function (me) { var s1 = { id: '', n: 'וואו איך בין', lat: +me.lat.toFixed(5), lon: +me.lon.toFixed(5), cat: 'me', addr: '' }; s1.k = 'me' + Date.now().toString(36);
      t.stops.unshift(s1); saveTrips(); tripShown = true; openTrip(); }, function () { toast('מ\'קען נישט געפינען וואו איר זענט. טשעקט אז "לאקעישן" איז אן.'); });
    return;
  }
  if ((b = e.target.closest('[data-tclear]'))) { if (confirm('אויסמעקן די גאנצע רייזע "' + (t.name || '') + '"?')) { trips = trips.filter(function (x) { return x.id !== t.id; }); tripCur = ''; T(); saveTrips(); drawTrip(); openReize(); /*v307rz*/ } return; }
  if ((b = e.target.closest('[data-tlist]'))) { openTripList(); return; }
  if ((b = e.target.closest('[data-topen]'))) { tripCur = b.dataset.topen; saveTrips(); tripShown = true; openTrip(); fitTrip(); return; }
  if ((b = e.target.closest('[data-tnew]'))) { newTrip(); openTrip(); return; }
  if ((b = e.target.closest('[data-tdrop]'))) { var dt = trips.filter(function (x) { return x.id === b.dataset.tdrop; })[0]; if (dt && confirm('אויסמעקן "' + (dt.name || '') + '"?')) { trips = trips.filter(function (x) { return x !== dt; }); if (tripCur === dt.id) tripCur = ''; T(); saveTrips(); drawTrip(); openTripList(); } return; }
});
/* a link from a friend: #trip=… or #pt=lat,lon,name */
function readHash() {
  var h = location.hash || '';
  var ml = h.match(/[#&]list=([A-Za-z0-9_\-]+)/);
  if (ml) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} decodeTrip(ml[1]).then(acceptList).catch(function () { toast('דער ליסט-לינק איז נישט גאנץ'); }); return true; }
  var m = h.match(/[#&]trip=([A-Za-z0-9_\-]+)/), p = h.match(/[#&]pt=(-?[\d.]+),(-?[\d.]+)(?:,([^&]*))?/);
  if (m || p) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (m) { decodeTrip(m[1]).then(acceptTrip).catch(function () { toast('דער רייזע-לינק איז נישט גאנץ'); }); return true; }
  if (p) {
    var lat = +p[1], lon = +p[2], nm = ''; try { nm = decodeURIComponent(p[3] || ''); } catch (e) {}
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return false;
    nm = nm.replace(/[<>]/g, '').slice(0, 80);
    var go = function () { flyPin(lon, lat, 16); spotObj = { k: lat.toFixed(5) + ',' + lon.toFixed(5), id: '', n: nm || 'אן ארט', lat: lat, lon: lon, cat: 'pt', addr: '' }; curTripObj = spotObj;
      openSheet('<span class="cat" style="--c:#2b1d5e">📍 געשיקט פון א פריינד</span><h2>' + bd(spotObj.n) + '</h2><div class="btns">' + tripBtn(spotObj) + '<a class="btn go" href="' + gmaps(spotObj) + '" target="_blank" rel="noopener">🚗 פארן אהין <small>(גוגל מעפס)</small></a></div>'); };
    if (E) go(); else pendingHash = go;
    return true;
  }
  return false;
}
var pendingHash = null;
window.addEventListener('hashchange', readHash);


/* ---------- v201: ⭐ מיינע ליסטעס — named lists of places the user wants to go to; saved only on this phone ---------- */
var lists = store.get('lists', null);
if (!Array.isArray(lists)) { lists = [{ id: 'l1', name: 'ערטער וואו איך וויל גיין', items: [] }]; store.set('lists', lists); }
function saveLists() { store.set('lists', lists); drawSaved(); }
function listById(id) { return lists.filter(function (l) { return l.id === id; })[0]; }
function inAnyList(o) { var k = tripKey(o); return lists.some(function (l) { return l.items.some(function (x) { return x.k === k; }); }); }
function newList(name) { var l = { id: 'l' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), name: name || ('ליסט ' + (lists.length + 1)), items: [] }; lists.push(l); saveLists(); return l; }
function itemFrom(o) { var s = JSON.parse(JSON.stringify(o)); s.k = s.k || tripKey(s); return s; }
function openSavePick(o) {
  var obj = o || curTripObj; if (!obj) return; var k = tripKey(obj);
  var h = '<div class="slh"><h2>⭐ אריין אין א ליסט</h2></div><div class="sub">' + bd(obj.n || 'אן ארט') + '</div>';
  lists.forEach(function (l) { var on = l.items.some(function (x) { return x.k === k; });
    h += '<button type="button" class="slpick' + (on ? ' on' : '') + '" data-lpick="' + esc(l.id) + '"><span class="ck">' + (on ? '✓' : '') + '</span><span><bdi>' + esc(l.name) + '</bdi><small>' + l.items.length + ' ערטער</small></span></button>'; });
  h += '<input id="lnew" class="slname" type="text" dir="auto" maxlength="50" placeholder="נאמען פון א נייע ליסט (למשל: אומאן, ראש השנה)">';
  h += '<div class="btns"><button class="btn light" type="button" data-lnewpick="1">➕ מאכן די נייע ליסט און צולייגן</button><button class="btn go" type="button" data-ldone="1">✅ פארטיג</button></div>';
  openSheet(h); savePickObj = obj;
}
var savePickObj = null;
function openMyLists() {
  var h = '<div class="slh"><h2>⭐ מיינע ליסטס</h2></div>';
  lists.forEach(function (l) {
    h += '<div class="sll"><span class="slic">⭐</span><button class="slb" type="button" data-lopen="' + esc(l.id) + '"><b><bdi>' + esc(l.name) + '</bdi></b><small>' + l.items.length + ' ערטער' + (l.items.length ? ' · ' + l.items.slice(0, 3).map(function (x) { return esc(x.n || ''); }).join(', ') : '') + '</small></button></div>';
  });
  h += '<div class="btns"><button class="btn light" type="button" data-lnew="1">➕ נייע ליסט</button>';
  h += '<button class="btn go" type="button" data-lall="1">🌍 אלע ערטער אויף דער וועלט, לויט קאטעגאריע</button></div>';
  h += '<div class="tripnote">טאפט אויף אן ארט אויף דער מעפ ← "⭐ ליסט" צו אים צולייגן. עס בלייבט נאר אויף אייער טעלעפאן.</div>';
  openSheet(h);
}
function openList(id) {
  var l = listById(id); if (!l) return openMyLists();
  var h = '<div class="slh"><button class="sla" type="button" data-lback2="1" aria-label="צוריק">›</button><h2>⭐ ליסט</h2></div>';
  h += '<input id="lname" class="slname" type="text" dir="auto" maxlength="50" value="' + esc(l.name) + '" data-lid="' + esc(l.id) + '" aria-label="נאמען פון דער ליסט">';
  if (!l.items.length) h += '<div class="empty">נאך ליידיג. טאפט אויף אן ארט אויף דער מעפ (א שול, א קבר, א רעסטאראן, א שטאט…) און דריקט "⭐ ליסט".</div>';
  l.items.forEach(function (s, i) {
    h += '<div class="tli"><button class="li" type="button" data-lgo="' + i + '" data-lid="' + esc(l.id) + '"><b><span class="num">' + (i + 1) + '</span><bdi>' + esc(s.n || tripCatLabel(s)) + '</bdi></b><small>' + esc(tripCatLabel(s)) + (s.addr ? ' · <bdi>' + esc(yiTxt(s.addr, s.lat, s.lon)) + '</bdi>' : '') + (myPos ? ' · ' + fmtMi(dist(myPos.lat, myPos.lon, s.lat, s.lon)) : '') + '</small></button>' +
      '<div class="tctl"><button type="button" class="tdel" data-ldel="' + i + '" data-lid="' + esc(l.id) + '" aria-label="אראפנעמען">✕</button></div></div>';
  });
  h += '<div class="btns">';
  if (l.items.length) {
    h += '<button class="btn light" type="button" data-lshow="' + esc(l.id) + '">🗺️ ווייזן די ליסט אויף דער מעפ</button>';
    h += '<button class="btn light" type="button" data-ltrip="' + esc(l.id) + '">🧳 מאכן א רייזע פון די ליסט</button>';
    h += '<button class="btn light" type="button" data-lshare="' + esc(l.id) + '">📤 שיקן די ליסט</button>';
  }
  h += '<button class="btn light" type="button" data-ldrop="' + esc(l.id) + '">🗑️ אויסמעקן די ליסט</button></div>';
  openSheet(h);
}
function fitPts(pts) {
  if (!E || !pts.length) return; if (pts.length === 1) { E.fly(pts[0].lon, pts[0].lat, 15); return; }
  var w = 180, s = 90, ee = -180, n = -90; pts.forEach(function (p) { w = Math.min(w, p.lon); ee = Math.max(ee, p.lon); s = Math.min(s, p.lat); n = Math.max(n, p.lat); });
  var pw = (ee - w) * 0.12 + 0.004, ph = (n - s) * 0.12 + 0.004; E.fit(w - pw, s - ph, ee + pw, n + ph);
}
function drawSaved() {
  if (!E || !E.setSaved) return; var all = [], seen = {};
  lists.forEach(function (l) { l.items.forEach(function (x) { if (!seen[x.k]) { seen[x.k] = 1; all.push(x); } }); });
  E.setSaved(all);
}
function openSavedItem(x) {
  var p = x.id && placeById[x.id];
  if (p) { openPlace(p); return; }
  spotObj = itemFrom(x); curTripObj = spotObj;
  openSheet('<span class="cat" style="--c:#b8860b">⭐ ' + esc(tripCatLabel(x) || 'ארט') + '</span><h2>' + bd(x.n || 'אן ארט') + '</h2>' + (x.addr ? '<div class="sub">' + bd(yiTxt(x.addr, x.lat, x.lon)) + '</div>' : '') +
    '<div class="btns">' + tripBtn(spotObj) + '<a class="btn go" href="' + gmaps(x) + '" target="_blank" rel="noopener">🚗 פארן אהין <small>(גוגל מעפס)</small></a></div>');
}
function shareList(l) {
  encodeTrip({ name: l.name, mode: 'car', stops: l.items, lm: {} }).then(function (code) {
    shareOut('⭐ ' + l.name, '⭐ ' + l.name + ' — ' + l.items.length + ' ערטער אויף דער אידישער מעפ:', location.origin + '/map/#list=' + code);
  });
}
function acceptList(o) {
  var t = cleanTrip(o); if (!t) { toast('דאס איז נישט קיין ליסט'); return; }
  var l = newList(t.name); l.items = t.stops; saveLists();
  toast('⭐ צוגעלייגט: ' + l.name + ' (' + l.items.length + ' ערטער)', 4000); openList(l.id); fitPts(l.items);
}
$('list').addEventListener('click', function () { openMyLists(); });
$('sbody').addEventListener('change', function (e) {
  if (e.target.id === 'lname') { var l = listById(e.target.dataset.lid); if (l) { l.name = e.target.value.trim().slice(0, 50) || l.name; saveLists(); } }
});
$('sbody').addEventListener('click', function (e) {
  var b;
  if ((b = e.target.closest('[data-savepick]'))) { openSavePick(); return; }
  if ((b = e.target.closest('[data-lpick]'))) {
    var l = listById(b.dataset.lpick), o = savePickObj; if (!l || !o) return; var k = tripKey(o);
    if (l.items.some(function (x) { return x.k === k; })) l.items = l.items.filter(function (x) { return x.k !== k; }); else l.items.push(itemFrom(o));
    saveLists(); openSavePick(o); return;
  }
  if ((b = e.target.closest('[data-lnewpick]'))) { var nm = ($('lnew').value || '').trim(); var l2 = newList(nm); if (savePickObj) { l2.items.push(itemFrom(savePickObj)); saveLists(); } openSavePick(savePickObj); return; }
  if ((b = e.target.closest('[data-ldone]'))) { closeSheet(); if (savePickObj && inAnyList(savePickObj)) toast('⭐ אפגעהיטן'); return; }
  if ((b = e.target.closest('[data-lopen]'))) { openList(b.dataset.lopen); return; }
  if ((b = e.target.closest('[data-lback2]'))) { openMyLists(); return; }
  if ((b = e.target.closest('[data-lnew]'))) { var l3 = newList(); openList(l3.id); setTimeout(function () { var i = $('lname'); if (i) { i.focus(); i.select(); } }, 80); return; }
  if ((b = e.target.closest('[data-lall]'))) { FORCE_ORG = null; openAllList(); return; }
  if ((b = e.target.closest('[data-lgo]'))) { var l4 = listById(b.dataset.lid), x = l4 && l4.items[+b.dataset.lgo]; if (!x) return; closeSheet(); flyPin(x.lon, x.lat, x.cat === 'town' ? 12 : 16); setTimeout(function () { openSavedItem(x); }, 300); return; }
  if ((b = e.target.closest('[data-ldel]'))) { var l5 = listById(b.dataset.lid); if (l5) { l5.items.splice(+b.dataset.ldel, 1); saveLists(); openList(l5.id); } return; }
  if ((b = e.target.closest('[data-lshow]'))) { var l6 = listById(b.dataset.lshow); closeSheet(); if (l6) fitPts(l6.items); return; }
  if ((b = e.target.closest('[data-ltrip]'))) { var l7 = listById(b.dataset.ltrip); if (!l7) return; var t = newTrip(l7.name); t.stops = l7.items.map(itemFrom); saveTrips(); tripShown = true; openTrip(); fitTrip(); return; }
  if ((b = e.target.closest('[data-lshare]'))) { var l8 = listById(b.dataset.lshare); if (l8) shareList(l8); return; }
  if ((b = e.target.closest('[data-ldrop]'))) { var l9 = listById(b.dataset.ldrop); if (l9 && confirm('אויסמעקן די ליסט "' + l9.name + '"?')) { lists = lists.filter(function (x) { return x !== l9; }); if (!lists.length) lists.push({ id: 'l1', name: 'ערטער וואו איך וויל גיין', items: [] }); saveLists(); openMyLists(); } return; }
});

/* ---------- my location (v200): like Google's button — a smooth flight from anywhere, even the whole world, down to the blue dot; it stays on this phone ---------- */
var follow = false, watchId = null;
function startWatch() {
  if (watchId != null || !navigator.geolocation) return;
  try { watchId = navigator.geolocation.watchPosition(function (pos) {
    myPos = { lon: pos.coords.longitude, lat: pos.coords.latitude, acc: pos.coords.accuracy, t: Date.now() }; showMe();
    if (follow && E && E.pan) E.pan(myPos.lon, myPos.lat);
  }, function () {}, { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 }); } catch (e) { watchId = null; }
}
function stopWatch() { if (watchId != null) { try { navigator.geolocation.clearWatch(watchId); } catch (e) {} watchId = null; } }
document.addEventListener('visibilitychange', function () { if (document.hidden) stopWatch(); else if (follow) startWatch(); });
function setFollow(on) { follow = !!on; $('loc').classList.toggle('on', follow); }
$('loc').addEventListener('click', function () {
  if (!navigator.geolocation) { toast('דער טעלעפאן לאזט נישט געפינען דעם ארט.'); return; }
  if (myPos && Date.now() - myPos.t < 20000 && E) { E.flyMe(myPos.lon, myPos.lat); setFollow(true); startWatch(); return; }
  toast('געפינט וואו איר זענט… (דער ארט בלייבט נאר אויף אייער טעלעפאן)', 2500);
  $('loc').classList.add('busy');
  navigator.geolocation.getCurrentPosition(function (pos) {
    $('loc').classList.remove('busy');
    myPos = { lon: pos.coords.longitude, lat: pos.coords.latitude, acc: pos.coords.accuracy, t: Date.now() }; showMe();
    if (E) E.flyMe(myPos.lon, myPos.lat);
    setFollow(true); startWatch();
  }, function () { $('loc').classList.remove('busy'); toast('מ\'קען נישט געפינען וואו איר זענט. טשעקט אז "לאקעישן" איז אן פאר די אפ.'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 15000 });
});
$('world').addEventListener('click', function () { setFollow(false); if (E) E.world(); });


/* ---------- v200: שומרים / הצלה numbers — only numbers checked on each organization's own site ---------- */
var KINDYI = { shomrim: 'שומרים', shmira: 'שמירה', hatzolah: 'הצלה' };
function openShomrim() {
  getJSON(D + 'shomrim.json').then(function (j) {
    var rows = (j && j.verified) || [], by = {}, order = [];
    rows.forEach(function (r) { var a = r.area_yi || r.area_en || ''; if (!by[a]) { by[a] = []; order.push(a); } by[a].push(r); });
    var h = '<h2>🚨 שומרים און הצלה נומערן</h2><div class="warn bad">אין א סכנת נפשות — רופט <a href="tel:911" data-tel="911"><b>911</b></a> גלייך.</div>';
    if (!rows.length) h += '<div class="empty">נאך קיין געטשעקטע נומערן נישט.</div>';
    order.forEach(function (a) {
      h += '<h4 class="shh">' + esc(a) + '</h4>';
      by[a].forEach(function (r) {
        var tel = String(r.tel || r.phone || '').split(/[;,\/]| or /)[0].replace(/[^0-9+]/g, '');
        h += '<div class="shr"><div class="shn"><b><bdi>' + esc(r.org || KINDYI[r.kind] || '') + '</bdi></b>' + (r.note_yi ? ' <small>' + esc(r.note_yi) + '</small>' : '') + '</div>' +
          (tel ? '<a class="btn shtel" href="tel:' + esc(tel) + '" data-tel="' + esc(r.phone) + '">📞 <bdi dir="ltr">' + esc(r.phone) + '</bdi></a>' : '') +
          (r.url ? '<a class="shsrc" href="' + esc(r.url) + '" target="_blank" rel="noopener">מקור ↗</a>' : '') + '</div>';
      });
    });
    h += '<div class="tripnote">יעדער נומער איז געטשעקט אויף די ארגאניזאציע\'ס אייגענע וועבסייט' + (j.checked ? ' (' + esc(j.checked) + ')' : '') + '. א נומער וואס מ\'האט נישט געקענט טשעקן איז נישט דא.</div>';
    openSheet(h);
  }).catch(function () { toast('מ\'קען נישט לאדן די נומערן יעצט'); });
}
/* v200.1: the user 3:28 PM — he meant the shomer of a Beis HaChaim, not Shomrim; the list is off the map */

function setTopH() { var t = $('top'); if (t) document.documentElement.style.setProperty('--toph', t.offsetHeight + 'px'); }
setTopH(); window.addEventListener('resize', setTopH);
setHech(hechFilter);

/* ---------- v202: זמנים, נאענטסטע, וועיז ---------- */
var FORCE_ORG = null;
function wazeUrl(p) { return 'https://waze.com/ul?ll=' + (+p.lat).toFixed(6) + ',' + (+p.lon).toFixed(6) + '&navigate=yes'; }
function driveBtns(p) {
  return '<div class="two drv"><a class="btn go" href="' + wazeUrl(p) + '" target="_blank" rel="noopener">🚗 וועיז</a>' +
    '<a class="btn go gm" href="' + gmaps(p) + '" target="_blank" rel="noopener">🗺️ גוגל מעפס</a></div>';
}
function zmOk() { return !!(window.ZM && window.Intl); }
function zmRow(lat, lon, t) {
  if (!zmOk()) return '';
  try {
    var s = ZM.shabbos(lat, lon); if (!s.cand && !s.out) return '';
    return '<button type="button" class="row zrow" data-zm="' + lat + ',' + lon + '" data-zt="' + esc(t || '') + '"><span class="k">🕯 שבת</span><span class="v">ליכט <b>' + ZM.fmt(s.cand, s.tz, -1) + '</b> · אויס <b>' + ZM.fmt(s.out, s.tz, 1) + '</b> <span class="zgo">זמנים ‹</span></span></button>';
  } catch (e) { return ''; }
}
function nearRow(lat, lon, t) {
  var b = function (c, i, l) { return '<button type="button" class="nb" data-near="' + c + '" data-nll="' + lat + ',' + lon + '" data-nt="' + esc(t || '') + '"><span>' + i + '</span>' + l + '</button>'; };
  return '<div class="near"><div class="nk">דאס נאענטסטע פון דא:</div><div class="nbs">' + b('f', '🍽', 'עסן') + b('s', '🕍', 'שול') + b('k', '💧', 'מקוה') + '</div></div>';
}
function openNear(cat, lat, lon, t) {
  FORCE_ORG = { lat: lat, lon: lon, t: 'פון ' + (t ? '„' + t + '“' : 'דעם ארט'), me: 1 };
  LST.cat = cat; LST.q = ''; LST.scroll = 0; LST.sortedFor = '';
  openAllList();
}
var ZMN = [['alos', 'עלות השחר', 0], ['netz', 'נץ החמה', 0], ['shmaMA', 'סוף זמן ק"ש — מג"א', -1], ['shma', 'סוף זמן ק"ש — גר"א', -1], ['tefila', 'סוף זמן תפילה — גר"א', -1],
  ['chatzos', 'חצות', 0], ['minchaG', 'מנחה גדולה', 1], ['plag', 'פלג המנחה', 0], ['shkia', 'שקיעה', -1], ['tzeis', 'צאת הכוכבים', 1]];
var YIDAY = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'];
function gem(n) { var o = '', T = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
  if (n === 15) o = 'טו'; else if (n === 16) o = 'טז'; else T.forEach(function (t) { while (n >= t[0]) { o += t[1]; n -= t[0]; } });
  return o.length > 1 ? o.slice(0, -1) + '״' + o.slice(-1) : o + '׳'; }
var HMON = { 'תשרי': 'תשרי', 'חשוון': 'חשון', 'כסלו': 'כסלו', 'טבת': 'טבת', 'שבט': 'שבט', 'אדר': 'אדר', 'אדר א׳': 'אדר א׳', 'אדר ב׳': 'אדר ב׳', 'ניסן': 'ניסן', 'אייר': 'אייר', 'סיוון': 'סיון', 'תמוז': 'תמוז', 'אב': 'אב', 'אלול': 'אלול' };
function hebDate(y, m, d) { try { var o = {}; new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatToParts(new Date(Date.UTC(y, m - 1, d, 12))).forEach(function (p) { o[p.type] = (o[p.type] || '') + p.value; });
  var mn = String(o.month || '').replace(/^ב/, '').trim(); return gem(+o.day) + ' ' + (HMON[mn] || mn); } catch (e) { return ''; } }
function openZmanim(lat, lon, title) {
  if (!zmOk()) return;
  var s = ZM.shabbos(lat, lon), t = ZM.today(lat, lon), z = t.z;
  var h = '<span class="cat" style="--c:#2b1d5e">🕯 זמנים</span><h2 id="zmt">' + (title ? bd(title) : 'זוכט דעם ארט…') + '</h2>';
  h += '<div class="zsh"><div class="zsl">ערב שבת · ' + esc(hebDate(s.fri.y, s.fri.m, s.fri.d)) + '</div>' +
    '<div class="zsb"><div><small>ליכט צינדן</small><b>' + ZM.fmt(s.cand, s.tz, -1) + '</b></div><div><small>שבת אויס</small><b>' + ZM.fmt(s.out, s.tz, 1) + '</b></div><div><small>ר"ת</small><b>' + ZM.fmt(s.outRT, s.tz, 1) + '</b></div></div>' +
    '<div class="zsn">' + (s.jer ? '40 מינוט' : '18 מינוט') + ' פאר שקיעה</div></div>';
  h += '<div class="zd">היינט · ' + YIDAY[t.ymd.wd] + ' · ' + esc(hebDate(t.ymd.y, t.ymd.m, t.ymd.d)) + '</div><div class="zl">';
  ZMN.forEach(function (r) { h += '<div class="zr"><span>' + r[1] + '</span><b>' + ZM.fmt(z[r[0]], t.tz, r[2]) + '</b></div>'; });
  h += '</div>' + nearRow(lat, lon, title || '');
  h += '<div class="src">אויסגערעכנט אויפ\'ן טעלעפאן לויט די זון און די צייט פון דעם ארט (' + esc(t.tz || '') + '). א לוח פון דער קהילה גייט פאראויס.</div>';
  openSheet(h);
  if (!title && typeof revName === 'function') revName(lat, lon).then(function (r) { var a = $('zmt'); if (a) a.innerHTML = bd(r.n || 'דער ארט'); }).catch(function () { var a = $('zmt'); if (a) a.textContent = 'דער ארט'; });
}
$('sbody').addEventListener('click', function (e) {
  var b = e.target.closest('[data-zm]');
  if (b) { var ll = b.dataset.zm.split(','); openZmanim(+ll[0], +ll[1], b.dataset.zt || ''); return; }
  b = e.target.closest('[data-near]');
  if (b) { var q = b.dataset.nll.split(','); openNear(b.dataset.near, +q[0], +q[1], b.dataset.nt || ''); }
});
if ($('drv')) $('drv').addEventListener('click', function () { if (window.TRV) TRV.startDrive(); });
if ($('zmb')) $('zmb').addEventListener('click', function () {
  if (myPos) { openZmanim(myPos.lat, myPos.lon, ''); return; }
  var go = function () { if (E && E.zoom() >= 5) { var c = E.center(); openZmanim(c.lat, c.lng, ''); } else openZmanim(40.7081, -73.9571, 'וויליאמסבורג'); };
  getPos().then(function (p) { openZmanim(p.lat, p.lon, ''); }, go);
});

window.JM = { getPos: getPos, note: function (t) { if (t) toast(t, 2600); }, busy: function (on) { document.body.classList.toggle('pbusy', !!on); }, yi: yiTxt, myPos: function () { return myPos; }, driveBtns: driveBtns, nearRow: nearRow, sheet: openSheet, close: closeSheet, revName: revName, dest: function () { return curDest; }, tripBtnFor: function (o) { o.k = tripKey(o); curTripObj = o; return tripBtn(o); }, openZmanim: openZmanim, openNear: openNear, setDist: setDist, distF: function () { return distF; }, trip: function () { return T().stops; }, trips: function () { return trips; }, openTrip: openTrip, addFromResult: addFromResult, openSpot: openSpot, setAddMode: setAddMode, legs: function () { return legMem; }, places: function () { return places; }, search: runSearch, openName: openName, openPlace: function (id) { openPlace(placeById[id]); }, flyPin: flyPin };
Object.defineProperty(window.JM, 'eng', { get: function () { return E; } });
window.JM.follow = function (lon, lat, hd, o) { if (!E) return; if (E.setMe && !(o && o.drive)) E.setMe(lon, lat, 0); if (E.follow) E.follow(lon, lat, hd, o); };
window.JM.setDest = function (p) { curDest = p ? { lon: +p.lon, lat: +p.lat, n: p.n || '' } : null; };
window.JM.fmtDur = fmtDur; window.JM.fmtDist = fmtDist; window.JM.hideResults = hideResults; window.JM.addStopPt = function (s) { s = { id: s.id || '', n: s.n, n2: '', lat: s.lat, lon: s.lon, cat: 'addr', addr: s.sub || '' }; s.k = tripKey(s); addStop(s); tripShown = true; };
window.JM.plain = function (on) { PLAIN = !!on; document.body.classList.toggle('mapo', PLAIN); applyCats(); };
window.JM.addMode = function () { return addMode; }; window.JM.endAdd = function () { setAddMode(false); }; window.JM.legGmaps = legGmaps; window.JM.wazeLeg = wazeLeg; window.JM.dayClk = dayClk; window.JM.clk = clk;
updTripFab(); updDistFab(); mkChip();
readHash();
startEngine();
})();
