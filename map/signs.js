/* v214 signs.js — the user Nov 4 9:40 AM: show traffic lights 🚦, stop signs 🛑, red-light and speed cameras 📷 on the map, warn before a camera,
   count lights/stops in the ETA, keep them for no-service. Real data only: OpenStreetMap nodes highway=traffic_signals / highway=stop / highway=speed_camera
   and enforcement relations (type=enforcement, device members). Where nobody mapped a camera, the app cannot know it. */
(function () {
  var EN = !!window.MAPEN, OV = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  var S = { list: [], ids: {}, onRoute: { sig: 0, stop: 0 }, said: {}, src: '' };
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  function ov(q, i) { i = i || 0; var ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, 30000) : 0; return fetch(OV[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ac ? ac.signal : undefined }).then(function (r) { clearTimeout(tm); return r; }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function (e) { if (i + 1 < OV.length) return ov(q, i + 1); throw e; }); }
  function parse(j) { var L = [], dev = {};
    (j.elements || []).forEach(function (e) { if (e.type === 'relation') { var k = (e.tags || {}).enforcement || ''; (e.members || []).forEach(function (m) { if (m.role === 'device' && m.type === 'node') dev[m.ref] = /traffic_signals/.test(k) ? 'rcam' : /maxspeed|average_speed|mindistance/.test(k) ? 'scam' : 'cam'; }); } });
    (j.elements || []).forEach(function (e) { if (e.type !== 'node' || e.lat == null) return; var t = e.tags || {}, k = dev[e.id] || (t.highway === 'speed_camera' ? 'scam' : t.highway === 'traffic_signals' ? 'sig' : t.highway === 'stop' ? 'stop' : null); if (!k) return; L.push([k, +e.lat.toFixed(6), +e.lon.toFixed(6), e.id]); });
    return L; }
  function qFor(area) { return '[out:json][timeout:25];(node' + area + '[highway~"^(traffic_signals|stop|speed_camera)$"];rel' + area + '[type=enforcement];)->.a;.a out body;rel.a[type=enforcement];node(r:"device");out body;'; }
  function lineArea(g) { var pts = [], last = null; g.forEach(function (c, i) { if (last && km(last[1], last[0], c[1], c[0]) < 0.12 && i < g.length - 1) return; last = c; pts.push(c[1].toFixed(5) + ',' + c[0].toFixed(5)); }); return pts; }
  function setAll(L) { S.list = L; S.ids = {}; L.forEach(function (x) { S.ids[x[3]] = x; }); draw(); }
  function merge(L) { var a = S.list.slice(); L.forEach(function (x) { if (!S.ids[x[3]]) { S.ids[x[3]] = x; a.push(x); } }); S.list = a; draw(); }
  /* nodes on the route itself (within ~20 m of its line): counted for the ETA */
  function countOn(g) { var c = { sig: 0, stop: 0 }; if (!g || !g.length) return c; var seen = {};
    S.list.forEach(function (x) { if (x[0] !== 'sig' && x[0] !== 'stop') return; for (var i = 0; i < g.length; i += 1) { if (Math.abs(g[i][1] - x[1]) < 0.0004 && Math.abs(g[i][0] - x[2]) < 0.0005 && km(g[i][1], g[i][0], x[1], x[2]) < 0.025) { var k = Math.round(x[1] * 3000) + ',' + Math.round(x[2] * 3000); if (!seen[k]) { seen[k] = 1; c[x[0]]++; } break; } } });
    return c; }
  function route(g, R, fromCache, tries) { if (!g || !g.length) return; S.g = g; S.R = R; tries = tries || 0;
    try { var c = JSON.parse(localStorage.getItem('jm_sigtrip') || 'null'); if (c && c.k === R.dest) { setAll(c.L); S.onRoute = countOn(g); show(); } } catch (e) {}
    regionLoad().then(function (L) { if (L && L.length) { merge(L.filter(function (x) { return near(x, g); })); S.onRoute = countOn(g); show(); } });
    if (fromCache || !navigator.onLine) return;
    var pts = lineArea(g), chunks = []; for (var i = 0; i < pts.length; i += 220) chunks.push(pts.slice(i, i + 222));
    var L = [], p = Promise.resolve();
    chunks.slice(0, 8).forEach(function (ch) { p = p.then(function () { return ov(qFor('(around:35,' + ch.join(',') + ')')).then(function (j) { L = L.concat(parse(j)); }); }); });
    p.then(function () { if (S.R !== R) return; merge(L); S.onRoute = countOn(g); show(); try { localStorage.setItem('jm_sigtrip', JSON.stringify({ k: R.dest, L: L.slice(0, 6000) })); } catch (e) {} })
      .catch(function () { if (tries < 4) setTimeout(function () { if (S.R === R) route(g, R, 0, tries + 1); }, 60000 * (tries + 1)); });
  }
  function near(x, g) { for (var i = 0; i < g.length; i += 3) if (Math.abs(g[i][1] - x[1]) < 0.004 && Math.abs(g[i][0] - x[2]) < 0.005) return true; return false; }
  /* NYC download: kept in the app's tile cache as one file */
  var RK = 'https://tiles.openfreemap.org/__shtetl/signs-saved.json';
  function region(boxes) { var p = Promise.resolve(), L = [];
    boxes.forEach(function (b) { p = p.then(function () { return ov(qFor('(' + b[1] + ',' + b[0] + ',' + b[3] + ',' + b[2] + ')')).then(function (j) { L = L.concat(parse(j)); }); }); });
    return p.then(function () { if (!L.length) throw 0; return regionLoad().then(function (old) { var seen = {}, all = []; L.concat(old || []).forEach(function (x) { if (!seen[x[3]]) { seen[x[3]] = 1; all.push(x); } }); all = all.slice(0, 250000);
      return caches.open('kh-tiles').then(function (ca) { return ca.put(RK, new Response(JSON.stringify(all), { headers: { 'Content-Type': 'application/json' } })); }).then(function () { RL = null; return L.length; }); }); }); }
  var RL = null;
  function regionLoad() { if (RL) return Promise.resolve(RL); if (!window.caches) return Promise.resolve(null); return caches.open('kh-tiles').then(function (ca) { return ca.match(RK); }).then(function (r) { return r ? r.json() : null; }).then(function (L) { RL = L; return L; }).catch(function () { return null; }); }
  /* drawing: one small symbol layer, emoji pictures drawn once */
  var IC = { sig: '🚦', stop: '🛑', scam: '📷', rcam: '📷', cam: '📷' };
  function img(map, k) { var id = 'sg_' + k; if (map.hasImage(id)) return; var c = document.createElement('canvas'), s = 44; c.width = c.height = s; var x = c.getContext('2d');
    if (k !== 'sig' && k !== 'stop') { x.fillStyle = k === 'rcam' ? '#c92a2a' : '#e8590c'; x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 1, 0, 7); x.fill(); }
    x.font = (k === 'sig' || k === 'stop' ? 34 : 24) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(IC[k], s / 2, s / 2 + 2); map.addImage(id, x.getImageData(0, 0, s, s), { pixelRatio: 2 }); }
  function fc() { return { type: 'FeatureCollection', features: S.list.map(function (x) { return { type: 'Feature', properties: { k: x[0], i: 'sg_' + x[0] }, geometry: { type: 'Point', coordinates: [x[2], x[1]] } }; }) }; }
  function draw() { var map = window.JM && JM.map; if (!map || !map.addSource || !map.isStyleLoaded || !map.isStyleLoaded()) { clearTimeout(draw._t); draw._t = setTimeout(draw, 800); return; }
    if (!draw._h) { draw._h = 1; map.on('styledata', function () { if (S.list.length && !map.getSource('signs')) setTimeout(draw, 300); }); }
    try { ['sig', 'stop', 'scam', 'rcam', 'cam'].forEach(function (k) { img(map, k); });
      if (!map.getSource('signs')) { map.addSource('signs', { type: 'geojson', data: fc() });
        var vz = localStorage.getItem('jm_sig') === '0' ? 'none' : 'visible';
        map.addLayer({ id: 'signs', type: 'symbol', source: 'signs', minzoom: 14, filter: ['in', ['get', 'k'], ['literal', ['sig', 'stop']]], layout: { visibility: vz, 'icon-image': ['get', 'i'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 14, 0.55, 17, 0.9], 'icon-allow-overlap': true, 'icon-pitch-alignment': 'viewport' } });
        map.addLayer({ id: 'signs-cam', type: 'symbol', source: 'signs', minzoom: 11, filter: ['in', ['get', 'k'], ['literal', ['scam', 'rcam', 'cam']]], layout: { visibility: vz, 'icon-image': ['get', 'i'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 16, 1], 'icon-allow-overlap': true, 'icon-pitch-alignment': 'viewport' } }); }
      else map.getSource('signs').setData(fc()); } catch (e) {} }
  function show() { var d = document.getElementById('dside'); if (!d) return; var e = document.getElementById('dsig'); var c = S.onRoute;
    if (!c.sig && !c.stop) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.id = 'dsig'; e.className = 'dsig'; d.appendChild(e); }
    e.textContent = (c.sig ? '🚦' + c.sig : '') + (c.sig && c.stop ? ' ' : '') + (c.stop ? '🛑' + c.stop : ''); }
  /* the backup router (OSRM) does not count lights/stops: ~15 s a light, ~8 s a stop sign, for the part still ahead (an estimate) */
  function extra(kLeft) { var R = S.R, g = S.g; if (!R || !g) return 0; var tot = 0; (R.steps || []).forEach(function (s) { tot += s.distance || 0; }); var f = tot > 0 ? Math.min(1, kLeft * 1000 / tot) : 1; return (S.onRoute.sig * 15 + S.onRoute.stop * 8) * f; }
  /* spoken warning before a camera ahead (sound modes "every turn" and "short"; never when muted) */
  function tick(p, hd, mode, say) { if (!S.list.length || mode === 'mute') return; var r = Math.PI / 180;
    for (var i = 0; i < S.list.length; i++) { var x = S.list[i]; if (x[0] === 'sig' || x[0] === 'stop' || S.said[x[3]]) continue; if (Math.abs(x[1] - p.lat) > 0.006 || Math.abs(x[2] - p.lon) > 0.008) continue;
      var dk = km(p.lat, p.lon, x[1], x[2]); if (dk > 0.4) continue;
      if (hd != null && isFinite(hd)) { var y = Math.sin((x[2] - p.lon) * r) * Math.cos(x[1] * r), xx = Math.cos(p.lat * r) * Math.sin(x[1] * r) - Math.sin(p.lat * r) * Math.cos(x[1] * r) * Math.cos((x[2] - p.lon) * r), b = (Math.atan2(y, xx) / r + 360) % 360, df = Math.abs(((b - hd) + 540) % 360 - 180); if (df > 45) continue; }
      S.said[x[3]] = 1; var w = x[0] === 'rcam' ? 'Red light camera ahead' : x[0] === 'scam' ? 'Speed camera ahead' : 'Traffic camera ahead'; say(w, 'cam' + x[3]); if (window.JM && JM.note) JM.note('📷 ' + (EN ? w : x[0] === 'rcam' ? 'רעד-לייט קאמערע פאראויס' : 'ספיד קאמערע פאראויס')); break; } }
  function clear() { S.list = []; S.ids = {}; S.onRoute = { sig: 0, stop: 0 }; S.said = {}; S.R = null; S.g = null; draw(); }
  window.SIG = { route: route, region: region, tick: tick, extra: extra, clear: clear, _s: S, parse: parse };
})();
