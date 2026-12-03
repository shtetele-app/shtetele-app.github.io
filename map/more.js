/* v207 more.js — the user Nov 3 10:28–11:31 PM: 📷 NYC traffic cameras, 🚩 traffic reports from everyone using the app, ⚙️ settings (voice, units, auto-zoom, car, map, travel mode, text size). No Google/Waze data. */
(function () {
  var J = window.JM; if (!J) return;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  function ago(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m < 1 ? 'יעצט' : 'פאר ' + m + ' מינוט'; }
  /* v210: one shared list for all copies of the app — shtetl's store, straight from the phone (CORS); if that fails, this copy's own store */
  var APIB = /(^|\.)shtetl\.sites\.tab\.bot$|^127\.|^localhost$/.test(location.hostname) ? '' : 'https://shtetl.sites.tab.bot';
  function api(p, o) { if (!APIB) return fetch(p, o); return fetch(APIB + p, o).then(function (r) { if (r.ok || r.status === 429 || r.status === 400) return r; throw 0; }).catch(function () { return fetch(p, o); }); }
  function dev() { var d = localStorage.getItem('jm_dev'); if (!d || !/^[a-z0-9]{12,32}$/.test(d)) { d = ''; for (var i = 0; i < 20; i++) d += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; localStorage.setItem('jm_dev', d); } return d; }
  function viewBox() { var e = J.eng; if (!e) return null; var c = e.center(), z = e.zoom(), r = 78.27 * Math.cos(c.lat * Math.PI / 180) / Math.pow(2, z) * Math.max(innerWidth, innerHeight) * 0.75; var dl = r / 111, dn = r / (111 * Math.cos(c.lat * Math.PI / 180)); return { s: c.lat - dl, n: c.lat + dl, w: c.lng - dn, e: c.lng + dn, z: z }; }
  function chip(id, label, on, fn) { (function add() { var pc = $('pchips'); if (!pc) { setTimeout(add, 300); return; } if ($(id)) return; var b = document.createElement('button'); b.className = 'chip pchip' + (on ? ' on' : ''); b.type = 'button'; b.id = id; b.textContent = label; pc.appendChild(b); b.addEventListener('click', function () { fn(b); }); })(); }

  /* ---------- 📷 NYC DOT traffic cameras (public snapshots, a new picture every ~1–2 min) ---------- */
  var CAM = { on: localStorage.getItem('jm_cam') === '1', list: null, t: 0 };
  function camLoad() { if (CAM.list) return Promise.resolve(CAM.list); return fetch('./data/cams.json?v=207').then(function (r) { return r.json(); }).then(function (j) { CAM.list = j.c || []; return CAM.list; }); }
  function camDraw() { var e = J.eng; if (!e || !e.setMarks) return; var b = viewBox(); if (!CAM.on || !b || b.z < 12) { e.setMarks('cam', []); return; }
    camLoad().then(function (L) { var v = viewBox(); if (!CAM.on || !v) return; e.setMarks('cam', L.filter(function (x) { return x[1] > v.s && x[1] < v.n && x[0] > v.w && x[0] < v.e; }).slice(0, 150).map(function (x) { return { lat: x[1], lon: x[0], i: '📷', cls: 'camm', r: x }; }), camOpen); }); }
  function camOpen(x) { var u = 'https://webcams.nyctmc.org/api/cameras/' + x[4] + '/image', t0 = Date.now();
    J.sheet('<span class="cat" style="--c:#1c64b8">📷 טרעפיק-קאמערע · לייוו</span><h2><bdi>' + esc(J.yi(x[2], x[1], x[0])) + '</bdi></h2><div class="camw"><img id="camimg" src="' + u + '?t=' + t0 + '" alt=""></div><p class="camt"><span id="camt">יעצט אפגעדעיט</span> · <bdi dir="ltr">' + esc(x[2]) + '</bdi></p><p class="tripnote">NYC DOT. א נייע בילד יעדע 1–2 מינוט; דא ווערט עס אפגעדעיט יעדע 15 סעקונדעס.</p>');
    clearInterval(CAM.t); CAM.t = setInterval(function () { var im = $('camimg'); if (!im || $('sheet').hidden) { clearInterval(CAM.t); return; } im.src = u + '?t=' + Date.now(); var tt = $('camt'); if (tt) tt.textContent = 'אפגעדעיט ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }); }, 15000); }
  chip('camchip', '📷 קאמערעס', CAM.on, function (b) { CAM.on = !CAM.on; localStorage.setItem('jm_cam', CAM.on ? '1' : '0'); b.classList.toggle('on', CAM.on); camDraw(); if (CAM.on && J.eng && J.eng.zoom() < 12) J.note('זומט אריין אין ניו יארק צו זען די קאמערעס'); });

  /* ---------- 🚩 traffic reports from everyone using the app (kept 60 min; 👍 still there keeps it, 👎 gone removes it) ---------- */
  var RK = { jam: ['🚗', 'טרעפיק'], acc: ['💥', 'עקסידענט'], pol: ['👮', 'פאליס'], cls: ['⛔', 'פארמאכט'], con: ['🚧', 'קאנסטראקשאן'], haz: ['⚠️', 'סכנה אויפ\'ן וועג'] };
  var RE = { on: localStorage.getItem('jm_rep') !== '0', items: [], at: 0, bb: '', said: {}, t: 0 };
  function repLoad(b, force) { var key = [b.s, b.w, b.n, b.e].map(function (x) { return x.toFixed(2); }).join(','); if (!force && key === RE.bb && Date.now() - RE.at < 60000) return Promise.resolve(RE.items); RE.bb = key; RE.at = Date.now();
    return api('/api/tr?b=' + [b.s, b.w, b.n, b.e].map(function (x) { return x.toFixed(4); }).join(',')).then(function (r) { return r.json(); }).then(function (j) { RE.items = (j && j.r) || []; RE.now = j && j.now || Date.now(); RE.skew = Date.now() - RE.now; return RE.items; }).catch(function () { return RE.items; }); }
  function repDraw() { var e = J.eng; if (!e || !e.setMarks) return; var b = viewBox(); if (!RE.on || !b || b.z < 9) { e.setMarks('rep', []); return; }
    repLoad(b).then(function (L) { e.setMarks('rep', L.filter(function (x) { return RK[x.k]; }).map(function (x) { return { lat: x.lat, lon: x.lon, i: RK[x.k][0], cls: 'repm', r: x }; }), repOpen); }); }
  function repOpen(x) { var k = RK[x.k] || ['🚩', '']; J.sheet('<span class="cat" style="--c:#e8590c">🚩 ריפארטעד פון איינער מיט די אפ</span><h2>' + k[0] + ' ' + esc(k[1]) + '</h2><p class="rsub">' + ago(Date.now() - (RE.skew || 0) - x.at) + (x.up ? ' · 👍 ' + x.up : '') + '</p><div class="two"><button class="btn light" type="button" data-rv="up" data-rid="' + x.id + '">👍 נאך דא</button><button class="btn light" type="button" data-rv="dn" data-rid="' + x.id + '">👎 שוין נישט דא</button></div><p class="tripnote">יעדער וואס ניצט די אפ קען ריפארטן. א ריפארט בלייבט 60 מינוט (לענגער ווען מענטשן זאגן "נאך דא"). קיין נאמען, קיין טעלעפאן.</p>'); }
  function repSheet() { var h = '<h2>🚩 ריפארטן</h2><p class="rsub">וואס איז דא, וואו איר זענט יעצט?</p><div class="repg">' + Object.keys(RK).map(function (k) { return '<button type="button" data-rk="' + k + '"><span>' + RK[k][0] + '</span><small>' + esc(RK[k][1]) + '</small></button>'; }).join('') + '</div><p class="tripnote">עס ווערט געשטעלט וואו אייער GPS ווייזט. אלע וואס ניצן די אפ זען עס 60 מינוט.</p>';
    if (window.TRV && TRV.driving()) { var w = $('drepw'); if (w) { w.remove(); return; } w = document.createElement('div'); w.id = 'drepw'; w.className = 'dcolp drepw'; w.innerHTML = h; $('drive').appendChild(w); return; }
    J.sheet(h); }
  function here() { var d = window.TRV && TRV._dr && TRV._dr(); if (d && d.last) return Promise.resolve({ lat: d.last.lat, lon: d.last.lon }); return J.getPos(); }
  function repSend(k) { here().then(function (p) {
      return api('/api/tr', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: k, lat: +p.lat.toFixed(5), lon: +p.lon.toFixed(5), dev: dev() }) }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (o) { var w = $('drepw'); if (w) w.remove(); if (!$('sheet').hidden && !window.TRV.driving()) J.close(); J.note(o.ok ? (RK[k][0] + ' ריפארטעד, א דאנק!') : (o.j && o.j.msg === 'wait' ? 'ווארט א פאר מינוט פאר א נייעם ריפארט' : 'נישט געגאנגען, פרובירט נאכאמאל')); RE.at = 0; repDraw(); });
    }, function () { J.note('מ\'דארף די לאקעישן צו ריפארטן'); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rk],[data-rv],#rep,#drep'); if (!b) return;
    if (b.id === 'rep' || b.id === 'drep') { repSheet(); return; }
    if (b.dataset.rk) { repSend(b.dataset.rk); return; }
    if (b.dataset.rv) { api('/api/tr/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: +b.dataset.rid, v: b.dataset.rv, dev: dev() }) }).then(function () { J.close(); J.note(b.dataset.rv === 'up' ? '👍 א דאנק' : '👎 א דאנק'); RE.at = 0; repDraw(); }).catch(function () {}); }
  });
  chip('repchip', '🚩 ריפארטס', RE.on, function (b) { RE.on = !RE.on; localStorage.setItem('jm_rep', RE.on ? '1' : '0'); b.classList.toggle('on', RE.on); repDraw(); });
  // while driving: reports ~3 km around you, spoken once when one is ahead within ~400 m
  setInterval(function () { var d = window.TRV && TRV._dr && TRV._dr(); if (!d || !d.last || !RE.on) return; var p = d.last;
    repLoad({ s: p.lat - 0.03, n: p.lat + 0.03, w: p.lon - 0.04, e: p.lon + 0.04 }).then(function (L) { if (J.eng && J.eng.setMarks) J.eng.setMarks('rep', L.map(function (x) { return { lat: x.lat, lon: x.lon, i: (RK[x.k] || ['🚩'])[0], cls: 'repm', r: x }; }), repOpen);
      L.forEach(function (x) { if (RE.said[x.id] || !RK[x.k]) return; var dk = km(p.lat, p.lon, x.lat, x.lon); if (dk > 0.4) return; if (d.hd != null) { var r = Math.PI / 180, y = Math.sin((x.lon - p.lon) * r) * Math.cos(x.lat * r), xx = Math.cos(p.lat * r) * Math.sin(x.lat * r) - Math.sin(p.lat * r) * Math.cos(x.lat * r) * Math.cos((x.lon - p.lon) * r), bb = (Math.atan2(y, xx) / r + 360) % 360; if (Math.abs(((bb - d.hd) + 540) % 360 - 180) > 55) return; }
        RE.said[x.id] = 1; /* v220 (the user Nov 5: speak only turns, ETA, limit changes, cameras) — drivers' reports stay as icons, not spoken */ if (0) TRV.say({ jam: 'Traffic reported ahead', acc: 'Accident reported ahead', pol: 'Police reported ahead', cls: 'Road closed ahead, reported by a driver', con: 'Construction reported ahead', haz: 'Hazard reported ahead' }[x.k]); }); }); }, 20000);
  (function addDriveBtn() { var obs = new MutationObserver(function () { var t = document.querySelector('#drive .dtools'); if (t && !$('drep')) { var b = document.createElement('button'); b.type = 'button'; b.id = 'drep'; b.className = 'dbtn'; b.setAttribute('aria-label', 'ריפארטן'); b.textContent = '🚩'; t.insertBefore(b, t.firstChild); } }); obs.observe(document.body, { childList: true, subtree: true }); })();
  (function hook() { if (!J.eng) { setTimeout(hook, 400); return; } var t = 0; J.eng.onMove(function () { clearTimeout(t); t = setTimeout(function () { camDraw(); if (!(window.TRV && TRV.driving())) repDraw(); }, 700); }); setTimeout(function () { camDraw(); repDraw(); }, 1800); })();


  /* ---------- 🚦 v208 (the user Nov 3 11:47 PM "use GPS to find traffic"): while someone drives with 🚗 פארן, the phone sends short pieces of its path + speed (a random device code, no name, no number; not the first/last ~300 m of a trip). Everyone sees roads where our drivers went slow. ---------- */
  var GT = { on: localStorage.getItem('jm_gtv') !== '0', pts: [], start: null, at: 0, bb: '', segs: [], sent: 0 };
  function gpsSend() { return localStorage.getItem('jm_gps') !== '0'; }
  setInterval(function () { var d = window.TRV && TRV._dr && TRV._dr(); if (!d || !d.last || !TRV.driving()) { GT.pts = []; GT.start = null; return; }
    var p = d.last; if (!GT.start) GT.start = { lat: p.lat, lon: p.lon };
    var q = GT.pts[GT.pts.length - 1]; if (q && q.lat === p.lat && q.lon === p.lon) return;
    GT.pts.push({ lat: p.lat, lon: p.lon, t: Date.now(), lim: d.limV ? Math.round(d.us === false ? d.limV * 0.621371 : d.limV) : 0 }); if (GT.pts.length > 40) GT.pts.shift();
  }, 3000);
  setInterval(function () { if (!gpsSend() || GT.pts.length < 3 || Date.now() - GT.sent < 20000) return;
    var d = window.TRV && TRV._dr && TRV._dr(), dest = d && d.route && d.route.dest ? d.route.dest.split(',').map(Number) : null;
    var segs = [], P = GT.pts, a = P[0];
    for (var i = 1; i < P.length; i++) { var b = P[i], dt = (b.t - a.t) / 1000; if (dt < 8) continue; var dk = km(a.lat, a.lon, b.lat, b.lon);
      if (dt < 120 && dk < 1.5) { var mph = dk / dt * 3600 * 0.621371;
        var near = km(GT.start.lat, GT.start.lon, a.lat, a.lon) < 0.3 || (dest && km(dest[0], dest[1], b.lat, b.lon) < 0.3);
        if (!near && mph < 110 && (dk > 0.015 || dt >= 30)) segs.push([+a.lat.toFixed(5), +a.lon.toFixed(5), +b.lat.toFixed(5), +b.lon.toFixed(5), Math.round(mph * 10) / 10, b.lim || 0]); }
      a = b; }
    GT.pts = [P[P.length - 1]]; if (!segs.length) return; GT.sent = Date.now();
    api('/api/ts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: dev(), s: segs.slice(-12) }) }).catch(function () {});
  }, 5000);
  function gtColor(mph, lim) { var r = lim ? mph / lim : null; if (r != null ? r < 0.35 : mph < 8) return '#d6336c'; if (r != null ? r < 0.65 : mph < 18) return '#f08c00'; return '#2f9e44'; }
  function gtDraw(force) { var e = J.eng; if (!e || !e.setGTraf) return; var b = viewBox(); if (!GT.on || !b || b.z < 11) { e.setGTraf(null); return; }
    var key = [b.s, b.w, b.n, b.e].map(function (x) { return x.toFixed(2); }).join(','); if (!force && key === GT.bb && Date.now() - GT.at < 60000) return; GT.bb = key; GT.at = Date.now();
    api('/api/ts?b=' + [b.s, b.w, b.n, b.e].map(function (x) { return x.toFixed(4); }).join(',')).then(function (r) { return r.json(); }).then(function (j) {
      var L = (j && j.r) || [], g = {};
      L.forEach(function (x) { var mlat = (x[0] + x[2]) / 2, mlon = (x[1] + x[3]) / 2, hb = Math.round((Math.atan2(x[3] - x[1], x[2] - x[0]) * 180 / Math.PI + 360) % 360 / 45) % 8, k = Math.round(mlat * 700) + ':' + Math.round(mlon * 700) + ':' + hb;
        (g[k] = g[k] || []).push(x); });
      var feats = []; Object.keys(g).forEach(function (k) { var a = g[k], n = a.length, sp = a.reduce(function (s, x) { return s + x[4]; }, 0) / n, lims = a.filter(function (x) { return x[5]; }), lim = lims.length ? lims[0][5] : 0, c = gtColor(sp, lim);
        a.forEach(function (x) { feats.push({ type: 'Feature', properties: { c: c }, geometry: { type: 'LineString', coordinates: [[x[1], x[0]], [x[3], x[2]]] } }); }); });
      e.setGTraf({ type: 'FeatureCollection', features: feats }); }).catch(function () {}); }
  (function hook2() { if (!J.eng) { setTimeout(hook2, 500); return; } var t = 0; J.eng.onMove(function () { clearTimeout(t); t = setTimeout(function () { gtDraw(); }, 800); }); setTimeout(function () { gtDraw(true); }, 2200); setInterval(function () { gtDraw(true); }, 60000); })();

  /* ---------- ⚙️ settings ---------- */
  function seg(key, cur, opts, cls) { return '<div class="sseg' + (cls ? ' ' + cls : '') + '" data-key="' + key + '">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '" class="' + (String(cur) === String(o[0]) ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function lg(k, d) { var v = localStorage.getItem(k); return v == null ? d : v; }
  /* v213 (the user Nov 4 7:13 AM): settings with a lot more options — sound (3 ways), route (fastest / shortest / avoid traffic, tolls, highways, ferries),
     vehicle (car, motorcycle, bus, truck, commercial, bike, walking; height/weight/length for the big ones), how my car looks, screen and map. Opened from ⚙️ on the
     map start page and right on the driving screen. Everything stays on his phone. */
  function us() { var u = lg('jm_units', 'auto'); return u === 'km' ? false : true; }
  function dimRow(mode) { if (!window.RT || !RT.big(mode)) return ''; var d = RT.dims(mode), U = us();
    var hFt = d.h / 0.3048, ft = Math.floor(hFt + 1e-6), inch = Math.round((hFt - ft) * 12); if (inch === 12) { ft++; inch = 0; }
    var h = '<div class="srow col sdim"><b>📐 ' + (mode === 'truck' ? 'דער טראק' : mode === 'bus' ? 'דער באס' : 'דער קאמערשל קאר') + ' — הייך, וואג, לענג</b><div class="sdims">';
    if (U) h += '<label>הייך<span><input type="number" inputmode="numeric" min="5" max="16" step="1" data-dim="hft" value="' + ft + '"> פיס <input type="number" inputmode="numeric" min="0" max="11" step="1" data-dim="hin" value="' + inch + '"> אינטשעס</span></label>' +
      '<label>וואג<span><input type="number" inputmode="decimal" min="1" max="60" step="0.5" data-dim="wt" value="' + Math.round(d.w / 0.907185 * 2) / 2 + '"> טאן</span></label>' +
      '<label>לענג<span><input type="number" inputmode="numeric" min="10" max="90" step="1" data-dim="lft" value="' + Math.round(d.l / 0.3048) + '"> פיס</span></label>';
    else h += '<label>הייך<span><input type="number" inputmode="decimal" min="1.5" max="5" step="0.05" data-dim="hm" value="' + d.h.toFixed(2) + '"> מעטער</span></label>' +
      '<label>וואג<span><input type="number" inputmode="decimal" min="1" max="60" step="0.5" data-dim="wtm" value="' + d.w.toFixed(1) + '"> טאן</span></label>' +
      '<label>לענג<span><input type="number" inputmode="decimal" min="3" max="30" step="0.5" data-dim="lm" value="' + d.l.toFixed(1) + '"> מעטער</span></label>';
    h += '</div><small class="snote">' + (d.set ? '' : 'דאס איז א רעגולערע מאס — שטעלט אריין אייער אייגענע. ') + 'דער וועג גייט נישט אונטער בריקן וואס זענען צו נידעריג (ווען די מעפ ווייסט די הייך), און נישט אויף פארקוועיס און וועגן וואו טראקס/קאמערשל קארס טארן נישט פארן. קוקט שטענדיג אויף די סיינס.</small></div>';
    return h; }
  function settingsHtml(inDrive) {
    var tm = lg('jm_tmode', 'car'), h = inDrive ? '' : '<h2>⚙️ סעטינגס</h2>';
    /* v227: the Yiddish map speaks with Yoel's recorded clips (never English); his phrases are here to hear and download */
    if (window.MAPEN) h += '<h4 class="sh">🔊 קול <small>(אויף ענגליש)</small></h4>';
    else h += '<h4 class="sh">🔊 קול <small>(יואל, אויף אידיש)</small></h4>' +
      '<div class="srow"><b>🎙️ ניצט יואל\'ס קול פאר\'ן GPS</b>' + seg('jm_yoel', lg('jm_yoel', '1'), [['1', 'יא'], ['0', 'ניין']]) + '</div>' +
      '<details class="yvl"><summary>🎧 הערט אלע זאצן פון יואל</summary><div class="yvrows"></div><small class="snote">דאס קול איז "יואל" פון YiddishLabs, געמאכט איינמאל און געסעיווט אלס MP3. ווען ס\'איז נישטא קיין זאץ פאר א טורן (למשל א ראונדאבאוט אדער א נאמען פון א גאס), שווייגט ער און דער טעקסט ווייזט זיך.</small></details>';
    h += '<div class="srow col"><b>ווען זאל עס רעדן?</b>' + seg('jm_voxm', window.TRV && TRV.voxMode ? TRV.voxMode() : lg('jm_voxm', 'all'), [['all', '🔊 יעדע דריי<small>2 מייל, 1 מייל, ½ מייל, 200 פיס, יעצט</small>'], ['alerts', '🔉 קורץ<small>נאר פאר דער דריי + ווארנינגס</small>'], ['mute', '🔇 שטיל<small>גארנישט</small>']], 'big3') + '</div>';
    h += '<div class="srow"><b>🔉 ווי הויך</b><input type="range" id="svol" min="0.2" max="1" step="0.1" value="' + esc(lg('jm_vol', '1')) + '"></div>';
    h += '<div class="srow"><b>🚦 זאגן די ספיד לימיט</b>' + seg('jm_slv2', lg('jm_slv2', '0'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>⭐ א סאונד ביים אנקומען</b>' + seg('jm_arrsnd', lg('jm_arrsnd', '1'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<h4 class="sh">🛣️ דער וועג</h4>';
    h += '<div class="srow col"><b>וועלכער וועג?</b>' + seg('jm_rpref', lg('jm_rpref', 'fast'), [['fast', '⚡ שנעלסטע'], ['short', '📏 קורצסטע<small>ווייניגסטע מייל</small>'], ['traffic', '🚗 אויסמיידן טרעפיק<small>וואו מיר ווייסן</small>']], 'big3') + '</div>';
    h += '<div class="srow"><b>💲 אויסמיידן טאולס</b>' + seg('jm_avtoll', lg('jm_avtoll', '0'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>🛣️ אויסמיידן הייוועיס</b>' + seg('jm_avhw', lg('jm_avhw', '0'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>⛴️ אויסמיידן פערי שיפן</b>' + seg('jm_avferry', lg('jm_avferry', '0'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>🧾 ווייזן וויפיל טאולס אויפ\'ן וועג</b>' + seg('jm_tollc', lg('jm_tollc', '1'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<h4 class="sh">🚘 מיט וואס פארט איר?</h4>';
    h += '<div class="srow col"><div class="sseg veh" data-key="jm_tmode">' + [['car', '🚗', 'קאר'], ['moto', '🏍️', 'מאטארסייקל'], ['bus', '🚌', 'באס'], ['truck', '🚚', 'טראק'], ['comm', '🚐', 'קאמערשל'], ['bike', '🚲', 'בייסיקל'], ['foot', '🚶', 'צו פוס']].map(function (o) { return '<button type="button" data-v="' + o[0] + '" class="' + (tm === o[0] ? 'on' : '') + '"><span>' + o[1] + '</span><small>' + o[2] + '</small></button>'; }).join('') + '</div></div>';
    h += '<div id="sdimw">' + dimRow(tm) + '</div>';
    h += '<h4 class="sh">🎨 ווי מיין קאר זעט אויס</h4>';
    if (window.TRV && TRV.carPickHtml) h += '<div class="srow col"><div id="scar" class="scar">' + TRV.carPickHtml() + '</div></div>';
    h += '<h4 class="sh">📱 דער סקרין</h4>';
    h += '<div class="srow"><b>🌙 טאג / נאכט</b>' + seg('jm_night', lg('jm_night', 'auto'), [['auto', 'אויטאמאטיש'], ['day', '☀️ טאג'], ['night', '🌙 נאכט']]) + '</div>';
    h += '<div class="srow"><b>💡 האלטן דעם סקרין אן ביים פארן</b>' + seg('jm_wake', lg('jm_wake', '1'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>⏱️ ווייזן מיין ספיד</b>' + seg('jm_spdb', lg('jm_spdb', '1'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>🎵 קליינע מוזיק-קעסטל ביים פארן</b>' + seg('jm_np', lg('jm_np', '1'), [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>📏 מאס</b>' + seg('jm_units', lg('jm_units', 'auto'), [['auto', 'לויטן לאנד'], ['mi', 'מייל'], ['km', 'ק"מ']]) + '</div>';
    h += '<div class="srow"><b>🔍 אויטאמאטיש זומען ביים פארן</b>' + seg('jm_az', lg('jm_az', '1'), [['1', 'אן'], ['0', 'אויס']]) + '</div>';
    h += '<div class="srow"><b>🗺️ מעפ</b>' + seg('jm_sat', lg('jm_sat', '0'), [['0', 'געווענליך'], ['1', '🛰️ סאטעליט']]) + '</div>';
    h += '<h4 class="sh">🗂️ וואס צו ווייזן אויף דער מעפ</h4>';
    h += '<div class="srow"><b>🚦 לייטס, 🛑 סטאפ סיינס, 📷 קאמערעס</b>' + seg('jm_sig', lg('jm_sig', '1'), [['1', 'ווייזן'], ['0', 'נישט']]) + '</div>';
    h += '<div class="srow"><b>➡️ פיילן אויף איין-וועג גאסן</b>' + seg('jm_ow', lg('jm_ow', '1'), [['1', 'ווייזן'], ['0', 'נישט']]) + '</div>';
    h += '<div class="srow"><b>🚧 פארמאכטע גאסן <small>(דער וועג פארט זיי שטענדיג ארום)</small></b>' + seg('jm_alr', lg('jm_alr', '0'), [['1', 'ווייזן'], ['0', 'נישט']]) + '</div>';
    h += '<div class="srow"><b>🔠 גרייס פון די אותיות</b>' + seg('jm_fs', lg('jm_fs', 'm'), [['s', 'קליין'], ['m', 'מיטל'], ['l', 'גרויס']]) + '</div>';
    h += '<h4 class="sh">🚦 טרעפיק</h4>';
    h += '<div class="srow"><b>🚩 ריפארטס פון מענטשן אויף דער מעפ</b>' + seg('jm_rep', RE.on ? '1' : '0', [['1', 'ווייזן'], ['0', 'נישט']]) + '</div>';
    h += '<div class="srow"><b>🚦 טרעפיק לויט אונזערע דרייווערס (GPS)</b>' + seg('jm_gtv', GT.on ? '1' : '0', [['1', 'ווייזן'], ['0', 'נישט']]) + '</div>';
    h += '<div class="srow"><b>📡 שיקן מיין ספיד (אן נאמען) ווען איך פאר</b>' + seg('jm_gps', gpsSend() ? '1' : '0', [['1', 'יא'], ['0', 'ניין']]) + '</div>';
    h += '<div class="srow"><b>📷 טרעפיק-קאמערעס (ניו יארק)</b>' + seg('jm_cam', CAM.on ? '1' : '0', [['1', 'ווייזן'], ['0', 'נישט']]) + '</div>';
    if (inDrive) h += '<div class="srow col"><button type="button" class="btn light" data-gchk="1">🗺️ קוקן דעם טרעפיק אין גוגל</button></div>';
    h += '<p class="tripnote">אלעס בלייבט נאר אויף אייער טעלעפאן. דער וועג ווערט אויסגערעכנט מיט אפן-סטריט-מעפ (אומזיסטע סערווערס) און נאכאמאל געטשעקט יעדע 15 מינוט. "אויסמיידן טרעפיק" ניצט נאר וואס אונזערע דרייווערס און 🚩 ריפארטס ווייזן — נישט גוגל אדער וועיז.</p>';
    return h;
  }
  function settings(back) { var bk = back ? '<button type="button" class="btn go sback2" data-rre="1">✅ פארטיג — צוריק צום וועג</button>' : ''; J.sheet(bk + settingsHtml(false) + bk); }
  function applyFs() { var v = lg('jm_fs', 'm'); document.body.classList.toggle('fs-s', v === 's'); document.body.classList.toggle('fs-l', v === 'l'); }
  applyFs();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sseg [data-v]'); if (b) { var k = b.parentNode.dataset.key, v = b.dataset.v; localStorage.setItem(k, v);
      if (k === 'jm_vox' && window.TRV) TRV.voxOn(v === '1'); if (k === 'jm_voxm' && window.TRV && TRV.voxMode) TRV.voxMode(v);
      if (k === 'jm_tmode' || k === 'jm_units') { var dw = $('sdimw'); if (dw) dw.innerHTML = dimRow(lg('jm_tmode', 'car')); if (k === 'jm_tmode' && window.NAV && NAV.state && NAV.state()) { NAV.state().mode = v; } }
      if (k === 'jm_alr' && window.ALR && ALR.setOn) ALR.setOn(v === '1');
      if ((k === 'jm_ow' || k === 'jm_sig') && J.map && J.map.getLayer) { (k === 'jm_ow' ? ['oneway'] : ['signs', 'signs-cam']).forEach(function (id) { if (J.map.getLayer(id)) J.map.setLayoutProperty(id, 'visibility', v === '1' ? 'visible' : 'none'); }); }
      if (k === 'jm_night') applyNight(); if (window.TRV && TRV.settingsChanged) TRV.settingsChanged(k); if (k === 'jm_np' && window.NP) NP.tick(); if (k === 'jm_sat' && window.NAV) NAV.sat(v === '1'); if (k === 'jm_fs') applyFs(); if (k === 'jm_cam') { CAM.on = v === '1'; var cc = $('camchip'); if (cc) cc.classList.toggle('on', CAM.on); camDraw(); } if (k === 'jm_gtv') { GT.on = v === '1'; gtDraw(true); } if (k === 'jm_rep') { RE.on = v === '1'; var rc = $('repchip'); if (rc) rc.classList.toggle('on', RE.on); repDraw(); }
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); }); return; }
    var sc = e.target.closest && e.target.closest('#scar'); if (sc && window.TRV) TRV.carPickClick(e, sc);
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'svol') localStorage.setItem('jm_vol', e.target.value);
    var dd = e.target.dataset && e.target.dataset.dim; if (!dd) return; var mode = lg('jm_tmode', 'car'), box = e.target.closest('.sdims'); if (!box) return;
    var val = function (n) { var x = box.querySelector('[data-dim="' + n + '"]'); return x ? parseFloat(x.value) : NaN; }, hm, wt, lm;
    if (us()) { hm = ((val('hft') || 0) * 12 + (val('hin') || 0)) * 0.0254; wt = val('wt') * 0.907185; lm = val('lft') * 0.3048; } else { hm = val('hm'); wt = val('wtm'); lm = val('lm'); }
    if (hm > 1.4 && hm < 5.5) localStorage.setItem('jm_vh_' + mode, hm.toFixed(3)); if (wt > 0.5 && wt < 80) localStorage.setItem('jm_vw_' + mode, wt.toFixed(2)); if (lm > 2 && lm < 35) localStorage.setItem('jm_vl_' + mode, lm.toFixed(2));
    var sn = box.parentNode.querySelector('.snote'); if (sn) sn.textContent = '✅ געסעיווט. ' + sn.textContent.replace(/^.*?— שטעלט אריין אייער אייגענע\. /, '').replace(/^✅ געהיטן\. /, '');
    if (window.TRV && TRV.settingsChanged) TRV.settingsChanged('jm_vh_' + mode); });
  /* v213: 🗺️ Google check — the same on-demand link the 🚦 button had, now one line inside ⚙️ (opens only when he taps it) */
  document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('[data-gchk]'); if (!g) return; var d = window.TRV && TRV._dr && TRV._dr(), p = d && d.last, t = J.dest && J.dest(); if (!p) { J.note('ווארט אויף GPS…'); return; }
    window.open(t ? 'https://www.google.com/maps/dir/?api=1&origin=' + p.lat.toFixed(6) + ',' + p.lon.toFixed(6) + '&destination=' + (+t.lat).toFixed(6) + ',' + (+t.lon).toFixed(6) + '&travelmode=driving' : 'https://www.google.com/maps/@' + p.lat.toFixed(6) + ',' + p.lon.toFixed(6) + ',14z/data=!5m1!1e1', '_blank', 'noopener'); });
  /* v213: night look — automatic between sunset and sunrise where you are (computed here, no data sent), or always day / always night */
  function sunAlt(lat, lon, d) { var r = Math.PI / 180, n = d.getTime() / 864e5 - 10957.5, L = (280.46 + 0.9856474 * n) % 360, g = (357.528 + 0.9856003 * n) % 360, lam = L + 1.915 * Math.sin(g * r) + 0.02 * Math.sin(2 * g * r), eps = 23.439 - 4e-7 * n;
    var dec = Math.asin(Math.sin(eps * r) * Math.sin(lam * r)), ra = Math.atan2(Math.cos(eps * r) * Math.sin(lam * r), Math.cos(lam * r)) / r, gmst = (280.46061837 + 360.98564736629 * n) % 360, ha = (gmst + lon - ra) * r;
    return Math.asin(Math.sin(lat * r) * Math.sin(dec) + Math.cos(lat * r) * Math.cos(dec) * Math.cos(ha)) / r; }
  function applyNight() { var v = lg('jm_night', 'auto'), on = v === 'night';
    if (v === 'auto') { var d = window.TRV && TRV._dr && TRV._dr(), p = (d && d.last) || (J.myPos && J.myPos()) || null, c = !p && J.eng && J.eng.center ? J.eng.center() : null; var lat = p ? p.lat : c ? c.lat : 40.7, lon = p ? (p.lon != null ? p.lon : p.lng) : c ? c.lng : -73.95; on = sunAlt(lat, lon, new Date()) < -2; }
    document.body.classList.toggle('night', !!on); }
  applyNight(); setInterval(applyNight, 60000);
  window.MORE = { api: api, settingsHtml: settingsHtml, applyNight: applyNight, gtDraw: gtDraw, settings: settings, camDraw: camDraw, repDraw: repDraw };
})();
