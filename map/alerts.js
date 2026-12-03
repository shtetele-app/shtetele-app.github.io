/* v204 road alerts: New York City street closures for construction, from NYC DOT's open data (data.cityofnewyork.us, no key, no login).
   Shown as 🚧 icons + dashed lines (chip "פארמאכטע גאסן", and always around you in 🚗 driving mode); in driving mode an English warning (male voice, same code as the directions) when you get near one.
   Only today's closures (start <= today <= end, New York date). If the city's list hasn't been updated for 7 days, nothing is shown. */
(function () {
  var J = window.JM; if (!J) return;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bd(s) { s = String(s || ''); return '<bdi dir="' + (/[\u0590-\u05ff]/.test(s) ? 'rtl' : 'ltr') + '">' + esc(s) + '</bdi>'; }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))); }
  var DS = { b: 'i6b5-j7bu', i: '478a-yykk' }, API = 'https://data.cityofnewyork.us/resource/';
  var NYC = { s: 40.47, w: -74.27, n: 40.93, e: -73.68 };
  var SKIP = /SIDEWALK|PEDESTRIAN WALK/i;
  var MON = ['יאנואר', 'פעברואר', 'מערץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אויגוסט', 'סעפטעמבער', 'אקטאבער', 'נאוועמבער', 'דעצעמבער'];
  function today() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function dYi(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] : ''; }
  function title(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); }
  function ord(n) { n = +n; var t = n % 100, u = n % 10; return n + (t > 10 && t < 14 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'); }
  function spoken(s) { return title(s).replace(/\b(\d+)\s+(Street|Avenue|Place|Road|Drive|Terrace|Court|Lane)\b/g, function (m, n, w) { return ord(n) + ' ' + w; }).replace(/\bAve\b/g, 'Avenue').replace(/\bSt\b/g, 'Street'); }
  function whyYi(p) { p = p || '';
    return /PAVING|PAVE STREET/.test(p) ? 'מ\'לייגט נייעם אספאלט' : /MILLING/.test(p) ? 'מ\'שאבט אפ דעם אספאלט' : /CRANE/.test(p) ? 'א קרעין אויפ\'ן גאס' : /GAS/.test(p) ? 'גאז ארבעט' : /WATER|SEWER/.test(p) ? 'וואסער / סוער ארבעט' :
      /ELECTRIC|VOLTAGE|CONDUIT|COMMUNICATION/.test(p) ? 'עלעקטריק ארבעט' : /RAPID TRANSIT/.test(p) ? 'סאבוועי ארבעט' : /POLES/.test(p) ? 'מ\'טוישט סלופעס' : /RECONSTRUCTION/.test(p) ? 'מ\'בויט איבער דעם גאס' :
      /EQUIPMENT|MATERIAL|CONTAINER/.test(p) ? 'מאשינען / מאטעריאל אויפ\'ן גאס' : /SIGNS|MARKINGS/.test(p) ? 'מ\'מאלט / שטעלט סיינס' : 'קאנסטראקשאן'; }
  function whyEn(p) { p = p || ''; return /PAVING|PAVE STREET/.test(p) ? 'paving' : /MILLING/.test(p) ? 'road milling' : /CRANE/.test(p) ? 'a crane on the street' : 'construction'; }

  var A = { meta: null, on: localStorage.getItem('jm_alr') === '1', items: [], bb: '', seq: 0, drv: null, said: {} };
  function fresh() { // the city's own "rows updated" time; null = unknown yet
    if (A.meta) return A.meta;
    A.meta = Promise.all(['b', 'i'].map(function (k) { return fetch('https://data.cityofnewyork.us/api/views/' + DS[k] + '.json').then(function (r) { return r.json(); }).then(function (j) { return (j.rowsUpdatedAt || 0) * 1000; }).catch(function () { return 0; }); }))
      .then(function (t) { var newest = Math.max(t[0], t[1]); return { ok: !newest || Date.now() - newest < 7 * 864e5, at: newest }; });
    A.meta.then(function (m) { if (!m.at) A.meta = null; }); // retry later when unknown
    return A.meta;
  }
  function inNyc(b) { return !(b.n < NYC.s || b.s > NYC.n || b.e < NYC.w || b.w > NYC.e); }
  function fetchBox(b) {
    var d = today(), poly = 'POLYGON((' + [[b.w, b.s], [b.e, b.s], [b.e, b.n], [b.w, b.n], [b.w, b.s]].map(function (p) { return p[0].toFixed(5) + ' ' + p[1].toFixed(5); }).join(',') + '))';
    var wh = "intersects(the_geom,'" + poly + "') AND work_start_date<='" + d + "T23:59:59' AND work_end_date>='" + d + "T00:00:00'";
    return Promise.all(['b', 'i'].map(function (k) {
      var sel = (k === 'b' ? 'segmentid,tostreetname,' : 'nodeid,') + 'onstreetname,fromstreetname,purpose,work_start_date,work_end_date,the_geom';
      return fetch(API + DS[k] + '.json?$limit=1500&$select=' + encodeURIComponent(sel) + '&$where=' + encodeURIComponent(wh)).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (rows) { return rows.map(function (x) { x.k = k; return x; }); });
    })).then(function (ls) {
      var g = {}; ls[0].concat(ls[1]).forEach(function (x) {
        if (SKIP.test(x.purpose || '') || !x.the_geom) return;
        var id = x.k + (x.segmentid || x.nodeid || (x.onstreetname + x.fromstreetname)), o = g[id];
        if (!o) { o = g[id] = { id: id, k: x.k, on: x.onstreetname, fr: x.fromstreetname, to: x.tostreetname, p: [], s: x.work_start_date, e: x.work_end_date, geo: x.the_geom }; }
        if (o.p.indexOf(x.purpose) < 0) o.p.push(x.purpose); if (x.work_start_date < o.s) o.s = x.work_start_date; if (x.work_end_date > o.e) o.e = x.work_end_date;
      });
      return Object.keys(g).map(function (k) { var o = g[k], gm = o.geo, c;
        if (gm.type === 'Point') { c = gm.coordinates; o.pts = [c]; } else { var ln = gm.type === 'MultiLineString' ? [].concat.apply([], gm.coordinates) : gm.coordinates; o.pts = ln; var a = ln[0], z = ln[ln.length - 1]; c = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]; }
        o.lon = c[0]; o.lat = c[1]; return o; });
    });
  }
  function draw() {
    if (!J.eng || !J.eng.setMarks) return;
    var show = A.on && !A.drv, it = show ? A.items : []; /* v220 (the user Nov 5): never drawn while driving — only taken into account by the router */ /* v215 (the user): closures are hidden unless he turns them on — the route always goes around them anyway */
    J.eng.setMarks('alr', it.map(function (o) { return { lat: o.lat, lon: o.lon, i: '🚧', cls: 'alm', r: o }; }), card);
    if (J.eng.setLines) J.eng.setLines('alr', it.length ? { type: 'FeatureCollection', features: it.filter(function (o) { return o.geo.type !== 'Point'; }).map(function (o) { return { type: 'Feature', geometry: o.geo, properties: {} }; }) } : null, '#e8590c');
  }
  function load(b, force) {
    var bb = [b.s, b.w, b.n, b.e].map(function (x) { return x.toFixed(3); }).join(',');
    if (!force && bb === A.bb) { draw(); return Promise.resolve(); }
    var my = ++A.seq;
    return fresh().then(function (m) {
      if (!m.ok) { A.items = []; A.bb = bb; draw(); return; }
      return fetchBox(b).then(function (it) { if (my !== A.seq) return; A.items = it; A.bb = bb; A.at = Date.now(); draw(); });
    }).catch(function () {});
  }
  function onView(user) {
    if (A.drv || !A.on || !J.eng) { draw(); return; }
    var b = J.eng.bounds();
    if (!inNyc(b)) { A.items = []; draw(); if (user) J.note('🚧 פארמאכטע גאסן ווייזט מען נאר אין ניו יארק סיטי'); return; }
    if (J.eng.zoom() < 13) { A.items = []; draw(); if (user) J.note('זומט אריין צו זען פארמאכטע גאסן'); return; }
    load(b, user);
  }
  function card(o) {
    var on = title(o.on), yn = J.yi(on, o.lat, o.lon);
    var h = '<span class="cat" style="--c:#e8590c">🚧 ' + (o.k === 'b' ? 'גאס פארמאכט' : 'פארמאכט ביים קארנער') + '</span><h2>' + bd(yn || on) + '</h2>';
    if (yn && yn !== on) h += '<div class="sub">' + bd(on) + '</div>';
    var me = J.myPos(); if (me) { var mm = km(me.lat, me.lon, o.lat, o.lon) * 0.621371; h += '<div class="row"><span class="k">ווייט</span><span class="v"><b>📏 ' + (mm < 10 ? mm.toFixed(1) : Math.round(mm)) + ' מייל</b></span></div>'; }
    function sy(x) { x = title(x); return J.yi(x, o.lat, o.lon) || x; }
    if (o.k === 'b') h += '<div class="row"><span class="k">צווישן</span><span class="v">' + bd(sy(o.fr)) + ' און ' + bd(sy(o.to)) + '</span></div>';
    else h += '<div class="row"><span class="k">ביים קארנער</span><span class="v">' + bd(sy(o.fr)) + '</span></div>';
    var w = []; o.p.forEach(function (p) { var y = whyYi(p); if (w.indexOf(y) < 0) w.push(y); });
    h += '<div class="row"><span class="k">פארוואס</span><span class="v">' + esc(w.join(' · ')) + '</span></div>';
    h += '<div class="row"><span class="k">ווען</span><span class="v">' + esc(dYi(o.s)) + ' ביז ' + esc(dYi(o.e)) + '</span></div>';
    h += '<div class="warn">ℹ️ די סיטי גיט נאר די טעג, נישט די שעות. אמאל איז נאר א טייל פונעם גאס פארמאכט.</div>';
    h += '<div class="src">מקור: <a href="https://data.cityofnewyork.us/d/' + DS[o.k] + '" target="_blank" rel="noopener">NYC DOT, Street Closures ↗</a></div>';
    J.sheet(h);
  }
  // distance (km) from p to the closure, and the point on it that is closest
  function near(p, o) { var best = 1e9, bp = null, pts = o.pts, cl = Math.cos(p.lat * Math.PI / 180);
    if (pts.length === 1) return { d: km(p.lat, p.lon, pts[0][1], pts[0][0]), lat: pts[0][1], lon: pts[0][0] };
    for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], ax = (a[0] - p.lon) * cl, ay = a[1] - p.lat, bx = (b[0] - p.lon) * cl, by = b[1] - p.lat, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      var t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0, qx = a[0] + (b[0] - a[0]) * t, qy = a[1] + (b[1] - a[1]) * t, d = km(p.lat, p.lon, qy, qx); if (d < best) { best = d; bp = [qx, qy]; } }
    return { d: best, lat: bp[1], lon: bp[0] }; }
  function brg(a, b) { var r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r); return (Math.atan2(y, x) / r + 360) % 360; }
  function alertText(o) { var w = whyEn(o.p.join(' '));
    return o.k === 'b' ? 'Caution. Street closure ahead on ' + spoken(o.on) + ', between ' + spoken(o.fr) + ' and ' + spoken(o.to) + '. ' + w.charAt(0).toUpperCase() + w.slice(1) + '.'
      : 'Caution. Street closure ahead at ' + spoken(o.on) + ' and ' + spoken(o.fr) + '. ' + w.charAt(0).toUpperCase() + w.slice(1) + '.'; }
  var ALR = {
    start: function () { A.drv = { at: 0, lat: 0, lon: 0 }; A.said = {}; },
    stop: function () { A.drv = null; A.bb = ''; if (A.on) onView(false); else { A.items = []; draw(); } },
    onPos: function (p, hd) {
      if (!A.drv) return;
      var b = { s: p.lat - 0.027, n: p.lat + 0.027, w: p.lon - 0.036, e: p.lon + 0.036 }; // ~3 km around you
      if (inNyc(b) && (Date.now() - A.drv.at > 180000 || km(A.drv.lat, A.drv.lon, p.lat, p.lon) > 1.5)) { A.drv = { at: Date.now(), lat: p.lat, lon: p.lon }; load(b, true); }
      return; /* v220 (the user Nov 5): closures are not announced or shown while driving; the route already goes around them */
      for (var i = 0; i < A.items.length; i++) { var o = A.items[i]; if (A.said[o.id]) continue;
        var n = near(p, o); if (n.d > 0.25) continue;
        if (n.d > 0.06 && hd != null && isFinite(hd)) { var df = Math.abs(((brg(p, n) - hd) + 540) % 360 - 180); if (df > 60) continue; } // only ahead of you
        if (window.TRV && TRV.busy ? TRV.busy() : (window.speechSynthesis && speechSynthesis.speaking)) return; // don't cut off a direction (v227: Yoel's clips too); try on the next GPS fix
        A.said[o.id] = 1; if (A.lastOn === o.on && Date.now() - (A.lastAt || 0) < 150000) continue; /* v205: one warning per street, not one per block */
        A.lastOn = o.on; A.lastAt = Date.now(); TRV.say(alertText(o), null, ['s15']); return; } /* v227: Yiddish map = Yoel "the road ahead is closed" */
    },
    ahead: function (p, hd) { /* v205: the nearest closure ahead of you within ~0.5 km, for the warning card in driving mode */
      return null; var best = null; /* v220: no closure card while driving */ for (var i = 0; i < A.items.length; i++) { var o = A.items[i], n = near(p, o); if (n.d > 0.5) continue;
        if (n.d > 0.04 && hd != null && isFinite(hd)) { var df = Math.abs(((brg(p, n) - hd) + 540) % 360 - 180); if (df > 50) continue; }
        if (!best || n.d < best.d) best = { d: n.d, on: (window.JM && JM.yi) ? JM.yi(o.on || '', n.lat, n.lon) : (o.on || ''), id: o.id }; }
      return best; },
    setOn: function (on) { A.on = !!on; localStorage.setItem('jm_alr', on ? '1' : '0'); var c = $('alrchip'); if (c) c.classList.toggle('on', A.on); A.bb = ''; if (!A.drv) onView(false); else draw(); },
    items: function () { return A.items; }, text: alertText,
    /* v215 (the user: "closures hidden, but always avoided"): small boxes around today's closed blocks between a and b, for the router to stay out of. NYC DOT data only; elsewhere nothing. */
    avoid: function (a, b) { var bx = { s: Math.min(a.lat, b.lat) - 0.01, n: Math.max(a.lat, b.lat) + 0.01, w: Math.min(a.lon, b.lon) - 0.013, e: Math.max(a.lon, b.lon) + 0.013 };
      if (!inNyc(bx) || bx.n - bx.s > 0.35 || bx.e - bx.w > 0.45) return Promise.resolve([]);
      var tm = new Promise(function (r) { setTimeout(function () { r(null); }, 6000); });
      return Promise.race([fresh().then(function (m) { if (!m.ok) return []; return fetchBox(bx); }), tm]).then(function (it) { if (!it) return [];
        var mx = (a.lon + b.lon) / 2, my = (a.lat + b.lat) / 2, out = [];
        it.filter(function (o) { return o.k === 'b' && o.pts && o.pts.length > 1 && km(a.lat, a.lon, o.lat, o.lon) > 0.08 && km(b.lat, b.lon, o.lat, o.lon) > 0.08; })
          .map(function (o) { var cl = Math.cos(o.lat * Math.PI / 180), ax = (a.lon - o.lon) * cl, ay = a.lat - o.lat, bx = (b.lon - o.lon) * cl, by = b.lat - o.lat, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0; o._sd = Math.pow(ax + dx * t, 2) + Math.pow(ay + dy * t, 2); return o; })
          .sort(function (x, y) { return x._sd - y._sd; }).slice(0, 18) /* the router takes at most 100 corner points in all = 20 small boxes; the ones closest to the way between a and b first */
          .forEach(function (o) { var d = 0.00011, dn = d / Math.cos(o.lat * Math.PI / 180); out.push([[o.lon - dn, o.lat - d], [o.lon + dn, o.lat - d], [o.lon + dn, o.lat + d], [o.lon - dn, o.lat + d], [o.lon - dn, o.lat - d]]); });
        return out; }).catch(function () { return []; }); }
  };
  window.ALR = ALR;
  // the chip, next to the other "what's around" chips
  (function chip() { var pc = $('pchips'); if (!pc) { setTimeout(chip, 300); return; }
    var b = document.createElement('button'); b.className = 'chip pchip' + (A.on ? ' on' : ''); b.type = 'button'; b.id = 'alrchip'; b.textContent = '🚧 פארמאכטע גאסן'; pc.appendChild(b);
    b.addEventListener('click', function () { A.on = !A.on; localStorage.setItem('jm_alr', A.on ? '1' : '0'); b.classList.toggle('on', A.on); A.bb = ''; onView(true); });
  })();
  (function hook() { if (!J.eng) { setTimeout(hook, 400); return; } var t = 0; J.eng.onMove(function () { if (!A.on || A.drv) return; clearTimeout(t); t = setTimeout(function () { onView(false); }, 800); }); if (A.on) setTimeout(function () { onView(false); }, 1500); })();
})();
