/* v214 offline.js — the user Nov 4 7:34 AM: "make sure it should work with GPS. Not with service, with GPS… like a real GPS system".
   GPS itself needs no service (watchPosition, high accuracy). At trip start the route, every turn and the map tiles along the way are saved on the phone,
   so turns, voice and speed keep going with no service; when service comes back the route is checked again. A small sign shows "GPS ✓" / "no service — offline route".
   ⚙️ "⬇️ Download" saves any area on the screen (anywhere on earth, up to ~150 MB) or the 5 boroughs + Kiryas Joel/Monroe (about 100 MB, measured Nov 4), with lights/stop signs/cameras. the user 10:01 AM: "anywhere on earth". */
(function () {
  var EN = !!window.MAPEN, $ = function (id) { return document.getElementById(id); };
  var TJ = 'https://tiles.openfreemap.org/planet', tmpl = null, ST = { bad: 0, badAt: 0, fixAt: 0, acc: null };
  function T(yi, en) { return EN ? en : yi; }
  function tmplP() { if (tmpl) return Promise.resolve(tmpl);
    return fetch(TJ).then(function (r) { return r.json(); }).then(function (j) { tmpl = j.tiles[0]; try { localStorage.setItem('jm_tiletmpl', tmpl); } catch (e) {} return tmpl; })
      .catch(function () { tmpl = localStorage.getItem('jm_tiletmpl'); if (!tmpl) throw 0; return tmpl; }); }
  function t2(lon, lat, z) { var n = Math.pow(2, z), r = lat * Math.PI / 180; return [Math.floor((lon + 180) / 360 * n), Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n)]; }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  /* tiles along the route: z14 (the most detailed the map has) with one tile either side, plus the zoomed-out ones */
  function corridor(g) { var S = {}, out = [], last = null;
    function add(z, x, y) { var k = z + '/' + x + '/' + y; if (!S[k]) { S[k] = 1; out.push(k); } }
    (g || []).forEach(function (c, i) { if (last && km(last[1], last[0], c[1], c[0]) < 0.25 && i < g.length - 1) return; last = c;
      var a = t2(c[0], c[1], 14); for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) add(14, a[0] + dx, a[1] + dy);
      for (var z = 9; z <= 13; z++) { var b = t2(c[0], c[1], z); add(z, b[0], b[1]); } });
    return out; }
  function region(boxes) { var out = []; boxes.forEach(function (b) { for (var z = 8; z <= 14; z++) { var a = t2(b[0], b[3], z), c = t2(b[2], b[1], z); for (var x = a[0]; x <= c[0]; x++) for (var y = a[1]; y <= c[1]; y++) out.push(z + '/' + x + '/' + y); } }); return out; }
  var FONTS = ['Noto Sans Regular', 'Noto Sans Bold', 'Noto Sans Italic'], RANGES = ['0-255', '256-511', '1280-1535', '8192-8447'];
  function extras() { var L = []; FONTS.forEach(function (f) { RANGES.forEach(function (r) { L.push('https://tiles.openfreemap.org/fonts/' + encodeURIComponent(f) + '/' + r + '.pbf'); }); });
    ['', '@2x'].forEach(function (s) { L.push('https://tiles.openfreemap.org/sprites/ofm_f384/ofm' + s + '.json', 'https://tiles.openfreemap.org/sprites/ofm_f384/ofm' + s + '.png'); }); L.push(TJ); return L; }
  /* fetch through the app's service worker, which keeps every map tile it sees (cache "kh-tiles") */
  function grab(urls, onProg, maxB) { var i = 0, done = 0, bytes = 0, stop = false, N = urls.length;
    return new Promise(function (res) { var run = 0;
      function next() { if (stop || i >= N) { if (!run) res({ n: done, b: bytes, all: N }); return; } var u = urls[i++]; run++;
        fetch(u, { mode: 'cors' }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { if (b) bytes += b.size; }).catch(function () {}).then(function () { run--; done++; if (onProg) onProg(done, N, bytes); if (maxB && bytes > maxB) stop = true; next(); }); }
      for (var k = 0; k < 4; k++) next(); }); }
  function tileUrls(keys) { return tmplP().then(function (tp) { return keys.map(function (k) { return tp.replace('{z}/{x}/{y}', k); }); }); }
  /* ---- the trip ---- */
  function saveTrip(r, dest) { if (!r || !dest) return; try { localStorage.setItem('jm_trip', JSON.stringify({ dest: r.dest, steps: r.steps, geom: r.geom, at: Date.now(), tolls: r.tolls, src: r.src, av: r.av || 0 })); } catch (e) {}
    ST.bad = 0; var key = r.dest + '|' + (r.geom || []).length; if (saveTrip._k === key) return; saveTrip._k = key;
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
    tileUrls(corridor(r.geom)).then(function (L) { return grab(extras().concat(L), null, 60e6); }).then(function (o) { ST.cached = o.n; ST.cachedB = o.b; }).catch(function () {}); }
  function loadTrip(dest) { try { var s = JSON.parse(localStorage.getItem('jm_trip') || 'null'); if (!s || !dest || s.dest !== dest.lat + ',' + dest.lon || Date.now() - s.at > 36 * 3600e3) return null; return s; } catch (e) { return null; } }
  function netBad() { ST.bad = 1; ST.badAt = Date.now(); paint(); }
  function offline() { return !navigator.onLine || (ST.bad && Date.now() - ST.badAt < 90000); }
  function paint() { var d = $('drive'), c = $('dnet'); if (!d || d.hidden) return; var sdv = $('dside'); if (!c) { c = document.createElement('div'); c.id = 'dnet'; c.className = 'dnet'; } if (sdv && c.parentNode !== sdv) sdv.appendChild(c); else if (!sdv && !c.parentNode) d.appendChild(c); /* v215: inside the side panel, so it never covers a button */
    var gpsOk = ST.fixAt && Date.now() - ST.fixAt < 8000, off = offline(), h = gpsOk ? 'GPS ✓' : 'GPS …';
    if (off) h = (gpsOk ? 'GPS ✓ ' : '') + T('📵 אן סערוויס', '📵 offline');
    c.textContent = h; c.className = 'dnet' + (off ? ' off' : '') + (gpsOk ? '' : ' wait'); }
  var pt = 0;
  function tick(p, acc) { ST.fixAt = Date.now(); ST.acc = acc; paint(); }
  function startDrive() { clearInterval(pt); pt = setInterval(paint, 3000); setTimeout(paint, 50); }
  function stopDrive() { clearInterval(pt); var c = $('dnet'); if (c) c.remove(); }
  window.addEventListener('online', function () { ST.bad = 0; paint(); }); window.addEventListener('offline', paint);
  /* ---- ⬇️ NYC area ---- */
  var NYC = [[-74.26, 40.49, -73.69, 40.92], [-74.24, 41.29, -74.10, 41.37]];
  function regs() { try { var a = JSON.parse(localStorage.getItem('jm_offreg') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function dlHtml() { var a = regs();
    return '<div class="offdl" id="offdl"><b>⬇️ ' + T('דאונלאודן די מעפ פאר אן סערוויס', 'Download map for no service') + '</b><small>' + T('א וועג וואס איר פארט ווערט שוין אליינס געסעיווט. דא קענט איר סעיוון א גאנצע געגנט, וואו נאר אויף דער וועלט: מעפ, לייטס, סטאפ סיינס, קאמערעס.', 'A route you drive is saved by itself. Here you can save a whole area, anywhere in the world: map, lights, stop signs, cameras.') + '</small>' +
      a.slice(0, 4).map(function (s) { return '<small class="offok">✓ ' + esc(s.name) + ' · ' + new Date(s.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + Math.round(s.b / 1e6) + ' MB</small>'; }).join('') +
      '<button type="button" class="offgo" data-offdl="view">⬇️ ' + T('וואס מען זעט יעצט אויף דער מעפ', 'The area on the screen now') + '</button>' +
      '<button type="button" class="offgo b2" data-offdl="nyc">⬇️ ' + T('ניו יארק (5 בעראס) + קרית יואל — בערך 100 MB', 'New York (5 boroughs) + Kiryas Joel — about 100 MB') + '</button>' +
      '<small>' + T('ביז 150 MB אויף איינמאל, ניצט Wi-Fi.', 'Up to 150 MB at a time; use Wi-Fi.') + '</small><div class="offp" id="offp" hidden></div></div>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function est(keys) { var b = 0; keys.forEach(function (k) { b += k.charAt(0) === '1' && k.charAt(1) === '4' ? 110e3 : 65e3; }); return b; }
  var dl = 0;
  function download(kind) { if (dl) return;
    var boxes = NYC, name = 'New York + KJ';
    if (kind === 'view') { var m = window.JM && JM.map; if (!m || !m.getBounds) return; var bb = m.getBounds(), w = bb.getWest(), s = bb.getSouth(), e = bb.getEast(), n = bb.getNorth(), dx = (e - w) * 0.15, dy = (n - s) * 0.15; boxes = [[w - dx, s - dy, e + dx, n + dy]]; var c = m.getCenter(); name = c.lat.toFixed(3) + ', ' + c.lng.toFixed(3); }
    var keys0 = region(boxes), z14 = keys0.filter(function (k) { return k.indexOf('14/') === 0; }).length, mb = Math.round(est(keys0) / 1e6);
    if (z14 > 1400) { alert(T('צו גרויס (בערך ' + mb + ' MB). זומט אריין און פרובירט נאכאמאל — ביז 150 MB.', 'Too big (about ' + mb + ' MB). Zoom in and try again — up to 150 MB.')); return; }
    if (!confirm(T('דאונלאודן בערך ' + mb + ' MB? (בעסער מיט Wi-Fi)', 'Download about ' + mb + ' MB? (better on Wi-Fi)'))) return; if (!navigator.serviceWorker || !navigator.serviceWorker.controller) { alert(T('מאכט צו און עפנט נאכאמאל די אפ, דערנאך פרובירט נאכאמאל.', 'Close and reopen the app once, then try again.')); return; }
    if (!navigator.onLine) { alert(T('מ\'דארף סערוויס אדער Wi-Fi צום דאונלאודן.', 'You need service or Wi-Fi to download.')); return; }
    dl = 1; var pr = function (t) { var e = $('offp'); if (e) { e.hidden = false; e.textContent = t; } };
    pr('…'); var keys = keys0;
    tileUrls(keys).then(function (L) { return grab(extras().concat(L), function (d, n, b) { if (d % 5 === 0 || d === n) pr(T('מעפ ', 'Map ') + Math.round(d / n * 100) + '% · ' + Math.round(b / 1e6) + ' MB'); }, 160e6); })
      .then(function (o) { pr(T('לייטס, סטאפ סיינס, קאמערעס…', 'Lights, stop signs, cameras…')); return (window.SIG ? SIG.region(boxes) : Promise.resolve(0)).then(function (k) { return { o: o, k: k }; }, function () { return { o: o, k: -1 }; }); })
      .then(function (r) { dl = 0; try { var a = regs().filter(function (x) { return x.name !== name; }); a.unshift({ name: name, t: Date.now(), b: r.o.b, n: r.o.n }); localStorage.setItem('jm_offreg', JSON.stringify(a.slice(0, 10))); } catch (e) {}
        pr('✓ ' + Math.round(r.o.b / 1e6) + ' MB · ' + r.o.n + T(' שטיקער', ' pieces') + (r.k > 0 ? ' · ' + r.k + T(' סיינס/קאמערעס', ' signs/cameras') : r.k < 0 ? T(' · סיינס נישט געגאנגען, פרובירט שפעטער', ' · signs failed, try later') : '')); })
      .catch(function () { dl = 0; pr(T('נישט געגאנגען — פרובירט נאכאמאל', 'Did not work — try again')); }); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-offdl]'); if (!b) return; e.preventDefault(); e.stopPropagation(); download(b.dataset.offdl); }, true);
  (function wrap(n) { if (window.MORE && MORE.settingsHtml && !MORE.settingsHtml._off) { var o = MORE.settingsHtml; MORE.settingsHtml = function () { return o.apply(this, arguments) + dlHtml(); }; MORE.settingsHtml._off = 1; return; } if (n < 40) setTimeout(function () { wrap(n + 1); }, 250); })(0);
  window.OFF = { saveTrip: saveTrip, loadTrip: loadTrip, netBad: netBad, offline: offline, tick: tick, startDrive: startDrive, stopDrive: stopDrive, corridor: corridor, region: region, download: download, _st: ST };
})();
