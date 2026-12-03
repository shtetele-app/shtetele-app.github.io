/* v234: drive time with traffic anywhere (live / usual / estimate) — see addTraffic. v227: traffic time (NYC DOT sensors, live or usual). v213 route.js — the user Nov 4 7:13 AM: route by what he picks in ⚙️ (fastest / shortest / avoid traffic where we can, avoid tolls, avoid highways,
   car / motorcycle / bus / truck / commercial / bike / walking, truck height-weight-length) and count the tolls on the way.
   Router: the public Valhalla server of FOSSGIS (OpenStreetMap data, light use, ≥1 s between requests). If it fails: the old OSRM servers (no options there).
   No Google/Waze data. "Avoid traffic" = steer around jams that OUR drivers' GPS and 🚩 reports show right now. */
(function () {
  var VAL = 'https://valhalla1.openstreetmap.de/route', lastAt = 0, chain = Promise.resolve();
  function lg(k, d) { var v = localStorage.getItem(k); return v == null || v === '' ? d : v; }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  var BIG = { truck: 1, bus: 1, comm: 1 };
  // defaults per vehicle (metres / metric tonnes); his own numbers from ⚙️ win
  var DEF = { truck: { h: 4.11, w: 36.3, l: 21.3 }, bus: { h: 3.66, w: 18.1, l: 13.7 }, comm: { h: 2.75, w: 4.5, l: 6.7 } };
  function dims(mode) { var d = DEF[mode] || DEF.truck, f = function (k, dv) { var v = parseFloat(lg('jm_v' + k + '_' + mode, '')); return isFinite(v) && v > 0 ? v : dv; };
    return { h: f('h', d.h), w: f('w', d.w), l: f('l', d.l), set: !!lg('jm_vh_' + mode, '') }; }
  function opts() { var m = lg('jm_tmode', 'car'); if (!/^(car|moto|bus|truck|comm|bike|foot)$/.test(m)) m = 'car';
    return { mode: m, pref: lg('jm_rpref', 'fast'), tolls: lg('jm_avtoll', '0') === '1', hw: lg('jm_avhw', '0') === '1', ferry: lg('jm_avferry', '0') === '1', big: !!BIG[m], dims: BIG[m] ? dims(m) : null }; }
  function costing(o) {
    var c = { car: 'auto', moto: 'motorcycle', bike: 'bicycle', foot: 'pedestrian', truck: 'truck', bus: 'truck', comm: 'truck' }[o.mode] || 'auto', co = {};
    if (c === 'auto' || c === 'motorcycle' || c === 'truck') {
      co.use_tolls = o.tolls ? 0 : 0.5; co.use_highways = o.hw ? 0 : 1; co.use_ferry = o.ferry ? 0 : 0.5;
      if (o.pref === 'short') co.shortest = true;
      if (c === 'truck' && o.dims) { co.height = +o.dims.h.toFixed(2); co.weight = +o.dims.w.toFixed(1); co.length = +o.dims.l.toFixed(1); if (o.mode !== 'truck') co.width = o.mode === 'comm' ? 2.1 : 2.6; }
    } else if (c === 'bicycle') { co.bicycle_type = 'Hybrid'; if (o.pref === 'short') co.shortest = true; }
    else if (o.pref === 'short') co.shortest = true;
    var r = {}; r[c] = co; return { c: c, co: r };
  }
  function dec(s) { var c = [], i = 0, lat = 0, lon = 0; while (i < s.length) { for (var k = 0; k < 2; k++) { var sh = 0, res = 0, b; do { b = s.charCodeAt(i++) - 63; res |= (b & 31) << sh; sh += 5; } while (b >= 32); var d = res & 1 ? ~(res >> 1) : res >> 1; if (k) lon += d; else lat += d; } c.push([lon / 1e6, lat / 1e6]); } return c; }
  var VT = { 1: ['depart', ''], 2: ['depart', 'right'], 3: ['depart', 'left'], 4: ['arrive', ''], 5: ['arrive', 'right'], 6: ['arrive', 'left'], 7: ['new name', 'straight'], 8: ['continue', 'straight'],
    9: ['turn', 'slight right'], 10: ['turn', 'right'], 11: ['turn', 'sharp right'], 12: ['turn', 'uturn'], 13: ['turn', 'uturn'], 14: ['turn', 'sharp left'], 15: ['turn', 'left'], 16: ['turn', 'slight left'],
    17: ['on ramp', 'straight'], 18: ['on ramp', 'right'], 19: ['on ramp', 'left'], 20: ['off ramp', 'right'], 21: ['off ramp', 'left'], 22: ['fork', 'straight'], 23: ['fork', 'right'], 24: ['fork', 'left'],
    25: ['merge', 'straight'], 26: ['roundabout', 'straight'], 27: ['exit roundabout', 'straight'], 28: ['notification', 'straight'], 29: ['notification', 'straight'], 37: ['merge', 'right'], 38: ['merge', 'left'] };
  function toward(m) { var s = m.sign || {}, a = (s.exit_toward_elements || []).map(function (x) { return x.text; }); if (!a.length) a = (s.exit_branch_elements || []).map(function (x) { return x.text; }); return a.slice(0, 2).join(', '); }
  function parseTrip(t) {
    var L = t.legs[0], pts = dec(L.shape), steps = [], tolls = 0, prev = false;
    L.maneuvers.forEach(function (m) { var v = VT[m.type] || ['continue', 'straight'], loc = pts[Math.min(pts.length - 1, m.begin_shape_index || 0)];
      if (m.toll && !prev) tolls++; prev = !!m.toll;
      steps.push({ bi: m.begin_shape_index || 0, ei: m.end_shape_index || 0, maneuver: { type: v[0], modifier: v[1], location: loc, exit: m.roundabout_exit_count || 0 }, name: (m.street_names || m.begin_street_names || [])[0] || '', ref: '', distance: (m.length || 0) * 1000, duration: m.time || 0, destinations: toward(m), toll: !!m.toll }); });
    return { s: t.summary.time, d: t.summary.length * 1000, g: pts, steps: steps, tolls: tolls, hasToll: !!t.summary.has_toll, hasHw: !!t.summary.has_highway, src: 'v' };
  }
  function vfetch(body) { // one request at a time, at least 1.1 s apart (the server's light-use rule)
    var p = chain.then(function () { var w = Math.max(0, lastAt + 1100 - Date.now()); return new Promise(function (r) { setTimeout(r, w); }); }).then(function () {
      lastAt = Date.now(); var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, 14000);
      return fetch(VAL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined }).then(function (r) { clearTimeout(to); return r.json().then(function (j) { if (!r.ok || !j.trip) { var e = new Error('val ' + r.status); e.j = j; throw e; } return j; }); }, function (e) { clearTimeout(to); throw e; }); });
    chain = p.catch(function () {}); return p;
  }
  /* jams right now along the way: 🚩 traffic / accident / closed reports and road pieces where our drivers crawled (GPS) — never a guess */
  function jams(a, b) {
    var api = window.MORE && MORE.api; if (!api) return Promise.resolve([]);
    var s = Math.min(a.lat, b.lat) - 0.02, n = Math.max(a.lat, b.lat) + 0.02, w = Math.min(a.lon, b.lon) - 0.025, e = Math.max(a.lon, b.lon) + 0.025;
    if (n - s > 1.2 || e - w > 1.5) return Promise.resolve([]);
    var bb = [s, w, n, e].map(function (x) { return x.toFixed(4); }).join(','), out = [];
    var j1 = api('/api/tr?b=' + bb).then(function (r) { return r.json(); }).then(function (j) { ((j && j.r) || []).forEach(function (x) { if (x.k === 'jam' || x.k === 'acc' || x.k === 'cls') out.push({ lat: x.lat, lon: x.lon, k: x.k }); }); }).catch(function () {});
    var j2 = api('/api/ts?b=' + bb).then(function (r) { return r.json(); }).then(function (j) { ((j && j.r) || []).forEach(function (x) { var r0 = x[5] ? x[4] / x[5] : null; if (r0 != null ? r0 < 0.3 : x[4] < 7) out.push({ lat: (x[0] + x[2]) / 2, lon: (x[1] + x[3]) / 2, k: 'gps' }); }); }).catch(function () {});
    return Promise.all([j1, j2]).then(function () { return out.filter(function (p) { return km(p.lat, p.lon, a.lat, a.lon) > 0.3 && km(p.lat, p.lon, b.lat, b.lon) > 0.3; }).slice(0, 30); });
  }
  function square(p) { var dl = 0.00027, dn = dl / Math.cos(p.lat * Math.PI / 180); return [[p.lon - dn, p.lat - dl], [p.lon + dn, p.lat - dl], [p.lon + dn, p.lat + dl], [p.lon - dn, p.lat + dl], [p.lon - dn, p.lat - dl]]; }
  function valhalla(a, b, o, alt) {
    var cs = costing(o), body = { locations: [{ lat: +a.lat, lon: +a.lon }, { lat: +b.lat, lon: +b.lon }], costing: cs.c, costing_options: cs.co, directions_options: { units: 'kilometers', language: 'en-US' } };
    if (a.hd != null && isFinite(a.hd)) { body.locations[0].heading = Math.round(a.hd); body.locations[0].heading_tolerance = 60; }
    if (alt) body.alternates = 1;
    var pre = o.pref === 'traffic' && cs.c !== 'pedestrian' && cs.c !== 'bicycle' ? jams(a, b) : Promise.resolve([]);
    /* v215: today's closed blocks (NYC DOT) are always left out of the route, even when they are not shown on the map */
    var clp = cs.c !== 'pedestrian' && window.ALR && ALR.avoid ? ALR.avoid(a, b) : Promise.resolve([]);
    return Promise.all([pre, clp]).then(function (PP) { var J = PP[0] || [], CL = PP[1] || [];
      CL = CL.slice(0, Math.max(0, 19 - J.length)); var polys = J.map(square).slice(0, 19).concat(CL), b2 = polys.length ? Object.assign({}, body, { exclude_polygons: polys }) : body;
      var go = vfetch(b2).catch(function (e) { if (J.length && CL.length) return vfetch(Object.assign({}, body, { exclude_polygons: CL })).then(function (j) { j._noav = 1; j._cl = 1; return j; }); throw e; })
        .catch(function (e) { if (polys.length) return vfetch(body).then(function (j) { j._noav = 1; return j; }); throw e; });
      return go.then(function (j) { var r = parseTrip(j.trip); r.av = J.length && !j._noav ? J.length : 0; r.cl = CL.length && (!j._noav || j._cl) ? CL.length : 0; r.alt = (j.alternates && j.alternates[0] && j.alternates[0].trip) ? parseTrip(j.alternates[0].trip) : null; r.o = o; return r; });
    });
  }
  function osrm(a, b, o, alt) {
    var prof = o.mode === 'bike' ? 'routed-bike' : o.mode === 'foot' ? 'routed-foot' : 'routed-car';
    var q = (+a.lon).toFixed(6) + ',' + (+a.lat).toFixed(6) + ';' + (+b.lon).toFixed(6) + ',' + (+b.lat).toFixed(6) + '?overview=full&geometries=geojson&steps=true' + (alt ? '&alternatives=true' : '');
    var urls = ['https://routing.openstreetmap.de/' + prof + '/route/v1/driving/' + q]; if (prof === 'routed-car') urls.push('https://router.project-osrm.org/route/v1/driving/' + q);
    var get = function (i) { return fetch(urls[i]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j.routes || !j.routes[0]) throw 0; return j; }).catch(function (e) { if (i + 1 < urls.length) return get(i + 1); throw e; }); };
    return get(0).then(function (j) { var mk = function (rt) { var st = rt.legs[0].steps, any = false, tolls = 0, prev = false;
        st.forEach(function (s) { var t = (s.intersections || []).some(function (x) { if (x.classes) any = true; return (x.classes || []).indexOf('toll') >= 0; }); if (t && !prev) tolls++; prev = t; });
        return { s: rt.duration, d: rt.distance, g: rt.geometry.coordinates, steps: st, tolls: any ? tolls : null, src: 'o', o: o }; };
      var r = mk(j.routes[0]); r.alt = j.routes[1] ? mk(j.routes[1]) : null; return r; });
  }

  /* v227 (the user Nov 6 2:34 PM: "it's supposed to take 40 minutes" — it said 18): the route servers we use (Valhalla, OSRM) have NO traffic, so their time is a
     drive on empty roads. TomTom is not used here: its terms (2.1) leave out "Navigation Functionality" (turn-by-turn) without a separate written deal.
     What we DO have, free and open: NYC DOT's speed sensors on the city's highways (NYC Open Data i4gi-tjb9) —
       live  = the sensor's reading from the last 20 minutes,
       usual = the median for this weekday and hour over the last 8 weeks (map/data/ny_typ.json, made on the box by ny_typical_make.py).
     Where the route runs on such a road, its time there = length / that speed. Everywhere else the router's time stays, and the screen says how much
     of the trip has traffic counted ("without traffic" when none). Never a made-up number. */
  var TYP = null, TYPP = null, LIVE = null, LIVEAT = 0, LIVEP = null;
  var NYB = { s: 40.45, n: 40.95, w: -74.30, e: -73.65 };
  function typ() { if (TYP) return Promise.resolve(TYP); if (TYPP) return TYPP;
    TYPP = fetch('/map/data/ny_typ.json?v=227').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { TYP = j; return j; }).catch(function () { TYPP = null; return null; }); return TYPP; }
  function nyMs(s) { var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)/.exec(s || ''); if (!m) return 0; // the city's clock is New York time without a zone
    var u = Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]), off = nyOff(new Date(u)); return u - off * 60000; }
  function nyParts(d) { try { var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: '2-digit', hour12: false }).formatToParts(d), o = {}; f.forEach(function (p) { o[p.type] = p.value; });
      return { dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), hh: (+o.hour) % 24 }; } catch (e) { return null; } }
  function nyOff(d) { try { var s = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).format(d), m = /GMT([+-]\d+)/.exec(s); return m ? +m[1] * 60 : -300; } catch (e) { return -300; } }
  function live() { if (LIVE && Date.now() - LIVEAT < 120000) return Promise.resolve(LIVE); if (LIVEP) return LIVEP;
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, 6000);
    LIVEP = fetch('https://data.cityofnewyork.us/resource/i4gi-tjb9.json?$select=link_id,speed,data_as_of&$order=data_as_of%20DESC&$limit=600', { signal: ac ? ac.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw 0; return r.json(); }).then(function (rows) { var o = {};
        (rows || []).forEach(function (x) { var t = nyMs(x.data_as_of), sp = +x.speed; if (o[x.link_id] || !t || Date.now() - t > 20 * 60000 || !(sp >= 3)) return; o[x.link_id] = sp; });
        LIVE = o; LIVEAT = Date.now(); LIVEP = null; return o; }).catch(function () { clearTimeout(to); LIVEP = null; LIVE = {}; LIVEAT = Date.now() - 90000; return LIVE; });
    return LIVEP; }
  /* metres east/north from a point (fine for a city) */
  function xy(lat, lon, la0) { return [lon * 111320 * Math.cos(la0 * Math.PI / 180), lat * 110540]; }
  function linkDir(n) { var m = /\s(N|S|E|W|NB|SB|EB|WB|NORTHBOUND|SOUTHBOUND|EASTBOUND|WESTBOUND)\s/.exec(' ' + String(n || '').toUpperCase().replace(/-/g, ' ') + ' '); return m ? m[1].charAt(0) : null; }
  function cover(g, links, la0) { /* -> list of {a, b, id}: route segments a..b (point indices) that run along a sensor link, in the link's direction */
    var P = g.map(function (c) { return xy(c[1], c[0], la0); }), out = [];
    var mnx = 1e18, mny = 1e18, mxx = -1e18, mxy = -1e18; P.forEach(function (p) { mnx = Math.min(mnx, p[0]); mxx = Math.max(mxx, p[0]); mny = Math.min(mny, p[1]); mxy = Math.max(mxy, p[1]); });
    links.forEach(function (L) {
      var Q = L.p.map(function (c) { return xy(c[0], c[1], la0); }), inb = Q.some(function (q) { return q[0] > mnx - 200 && q[0] < mxx + 200 && q[1] > mny - 200 && q[1] < mxy + 200; });
      if (!inb || Q.length < 2) return;
      var hits = [];
      Q.forEach(function (q) { var best = 1e9, bi = -1, bf = 0;
        for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, f = l2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2)) : 0;
          var ex = a[0] + f * dx - q[0], ey = a[1] + f * dy - q[1], d = ex * ex + ey * ey; if (d < best) { best = d; bi = i; bf = f; } }
        if (best < 80 * 80) hits.push(bi + bf); });
      if (hits.length < Math.max(2, Math.ceil(Q.length * 0.6))) return;
      /* the city lists a link's points in either order (30 of 86 are backwards), so the DIRECTION comes from its name (BQE S, LIE E, ... every link has one) */
      var up = 0, dn = 0; for (var k = 1; k < hits.length; k++) { if (hits[k] >= hits[k - 1]) up++; if (hits[k] <= hits[k - 1]) dn++; }
      if (up < (hits.length - 1) * 0.8 && dn < (hits.length - 1) * 0.8) return; // not one stretch of the route
      var a0 = Math.floor(Math.min.apply(null, hits)), b0 = Math.ceil(Math.max.apply(null, hits)); if (b0 <= a0) return; b0 = Math.min(b0, P.length - 1);
      var dir = linkDir(L.n), mx = P[b0][0] - P[a0][0], my = P[b0][1] - P[a0][1];
      if (!dir || !(dir === 'N' ? my > 0 : dir === 'S' ? my < 0 : dir === 'E' ? mx > 0 : mx < 0)) return; // the other side of the road (or no direction known)
      var ll = 0; for (var j = 1; j < Q.length; j++) ll += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]);
      var rl = 0; for (var i2 = a0; i2 < b0; i2++) rl += Math.hypot(P[i2 + 1][0] - P[i2][0], P[i2 + 1][1] - P[i2][1]);
      if (rl < ll * 0.5 || rl > ll * 1.6 + 300) return;
      out.push({ a: a0, b: b0, id: L.id, L: L });
    });
    return { segs: out, P: P };
  }
  /* v234 (the user Nov 7 2026 7:11 PM: "from anywhere on earth how long the way takes with the traffic"; Williamsburg -> Boro Park is ~40 min at busy times).
     Every piece of the route gets the best number we really have, in this order:
       LIVE  = a government road sensor read in the last 20 minutes: NYC DOT (as v227) + shtetl-traffic's /api/spd (NL NDW, Singapore LTA, France DIR,
               Hong Kong TD, Finland Digitraffic, Victoria DTP) — all free open data that allows reuse;
       USUAL = the usual speed for that weekday + hour: NYC DOT 8-week medians (ny_typ.json) and MTA bus segment speeds on Brooklyn streets
               (bk_bus.json: ~500 m cells, how much slower the buses there go than at night, by weekday + hour, Jul-Sep 2026, data.ny.gov kufs-yh3x;
               used on street pieces only);
       ESTIMATE = everywhere else: the router's empty-road time x a slow-down for that local weekday + hour and road type, from the same NYC numbers
               (streets: the MTA Brooklyn curve; highways: the NYC DOT curve), softened to 60% outside the New York area. It is labelled "estimate".
     A planned trip later (nav "other day/time") never uses live readings. */
  var WTB = window.WT_BASE || 'https://shtetl-traffic.sites.tab.bot';
  var SPDBOX = [[3.2, 50.7, 7.3, 53.7], [103.55, 1.15, 104.1, 1.5], [-5.3, 41.3, 9.7, 51.2], [113.8, 22.15, 114.45, 22.6], [19, 59.5, 32, 70.2], [144.3, -38.5, 145.7, -37.4]];
  var CST = [0.94, 1.0, 1.0, 1.0, 1.0, 1.0, 0.95, 0.88, 0.83, 0.79, 0.76, 0.75, 0.72, 0.7, 0.69, 0.69, 0.7, 0.7, 0.71, 0.72, 0.75, 0.79, 0.82, 0.88, 0.96, 1.0, 1.0, 1.0, 1.0, 0.94, 0.82, 0.7, 0.66, 0.69, 0.69, 0.67, 0.65, 0.65, 0.62, 0.61, 0.61, 0.61, 0.66, 0.71, 0.75, 0.8, 0.85, 0.9, 0.96, 1.0, 1.0, 1.0, 1.0, 0.94, 0.8, 0.68, 0.64, 0.67, 0.67, 0.65, 0.64, 0.63, 0.6, 0.6, 0.6, 0.61, 0.66, 0.71, 0.75, 0.8, 0.84, 0.89, 0.96, 1.0, 1.0, 1.0, 1.0, 0.94, 0.8, 0.68, 0.65, 0.67, 0.67, 0.65, 0.63, 0.62, 0.6, 0.59, 0.59, 0.6, 0.65, 0.7, 0.74, 0.79, 0.83, 0.89, 0.95, 1.0, 1.0, 1.0, 1.0, 0.93, 0.81, 0.68, 0.65, 0.66, 0.66, 0.65, 0.63, 0.62, 0.6, 0.59, 0.59, 0.6, 0.65, 0.69, 0.73, 0.78, 0.82, 0.88, 0.9, 0.99, 1.0, 1.0, 1.0, 0.94, 0.82, 0.69, 0.66, 0.67, 0.66, 0.65, 0.62, 0.61, 0.6, 0.59, 0.59, 0.61, 0.64, 0.69, 0.71, 0.76, 0.8, 0.84, 0.9, 0.97, 1.0, 1.0, 1.0, 1.0, 0.93, 0.85, 0.81, 0.76, 0.73, 0.7, 0.69, 0.68, 0.67, 0.67, 0.67, 0.68, 0.69, 0.7, 0.71, 0.76, 0.79, 0.82], CHW = [0.96, 0.99, 0.99, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.98, 0.94, 0.9, 0.89, 0.86, 0.84, 0.83, 0.82, 0.8, 0.82, 0.83, 0.88, 0.91, 0.95, 0.97, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.93, 0.84, 0.8, 0.84, 0.83, 0.89, 0.89, 0.9, 0.84, 0.79, 0.67, 0.66, 0.79, 0.88, 0.93, 0.95, 0.97, 0.98, 0.99, 1.0, 1.0, 1.0, 1.0, 1.0, 0.94, 0.87, 0.79, 0.8, 0.82, 0.85, 0.9, 0.89, 0.84, 0.7, 0.62, 0.58, 0.66, 0.8, 0.9, 0.93, 0.96, 0.96, 0.99, 0.99, 1.0, 1.0, 1.0, 1.0, 0.93, 0.83, 0.78, 0.81, 0.84, 0.88, 0.89, 0.9, 0.8, 0.63, 0.6, 0.64, 0.69, 0.81, 0.91, 0.93, 0.95, 0.95, 0.97, 0.98, 1.0, 1.0, 1.0, 0.99, 0.91, 0.82, 0.74, 0.81, 0.83, 0.81, 0.88, 0.84, 0.75, 0.63, 0.61, 0.6, 0.67, 0.76, 0.87, 0.91, 0.94, 0.95, 0.96, 0.98, 0.99, 1.0, 1.0, 1.0, 0.93, 0.85, 0.85, 0.86, 0.88, 0.87, 0.81, 0.76, 0.68, 0.51, 0.51, 0.53, 0.65, 0.7, 0.83, 0.91, 0.92, 0.93, 0.96, 0.97, 0.98, 1.0, 1.0, 1.0, 1.0, 1.0, 0.97, 0.94, 0.93, 0.91, 0.88, 0.89, 0.81, 0.86, 0.83, 0.81, 0.8, 0.8, 0.83, 0.86, 0.91, 0.94]; /* speed vs night speed, [dow*24+hour], dow 0 = Sunday — streets (MTA Brooklyn) / highways (NYC DOT) */
  var BKB = { s: 40.56, n: 40.74, w: -74.05, e: -73.83 }, BK = null, BKP = null;
  function bk() { if (BK) return Promise.resolve(BK); if (BKP) return BKP;
    BKP = fetch('/map/data/bk_bus.json?v=234').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { BK = j; return j; }).catch(function () { BKP = null; return null; }); return BKP; }
  function spdGet(bb) { /* one /api/spd call per <=3.5-degree chunk of the route */
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, 7000);
    return fetch(WTB + '/api/spd?b=' + bb.map(function (x) { return x.toFixed(3); }).join(','), { credentials: 'omit', signal: ac ? ac.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw 0; return r.json(); }).catch(function () { clearTimeout(to); return null; }); }
  function spdAll(g) {
    var ch = [], cur = null; g.forEach(function (c) { var x = c[0], y = c[1];
      if (cur && Math.max(x, cur[2]) - Math.min(x, cur[0]) < 3.5 && Math.max(y, cur[3]) - Math.min(y, cur[1]) < 3.5) { cur[0] = Math.min(cur[0], x); cur[1] = Math.min(cur[1], y); cur[2] = Math.max(cur[2], x); cur[3] = Math.max(cur[3], y); }
      else { cur = [x, y, x, y]; ch.push(cur); } });
    ch = ch.map(function (b) { return [b[0] - 0.01, b[1] - 0.01, b[2] + 0.01, b[3] + 0.01]; }).filter(function (b) { return SPDBOX.some(function (s) { return b[0] < s[2] && b[2] > s[0] && b[1] < s[3] && b[3] > s[1]; }); }).slice(0, 4);
    if (!ch.length) return Promise.resolve({ p: [], f: [] });
    return Promise.all(ch.map(spdGet)).then(function (A) { var p = [], f = [];
      A.forEach(function (j) { if (!j || !j.p) return; var off = f.length; (j.f || []).forEach(function (x) { f.push(x); }); j.p.forEach(function (q) { q[7] = (q[7] || 0) + off; p.push(q); }); }); return { p: p, f: f }; }); }
  /* a grid over the route's pieces, so thousands of road sensors can be matched fast on a phone */
  function grid(P) { var G = {}, C = 120; for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], x0 = Math.floor(Math.min(a[0], b[0]) / C), x1 = Math.floor(Math.max(a[0], b[0]) / C), y0 = Math.floor(Math.min(a[1], b[1]) / C), y1 = Math.floor(Math.max(a[1], b[1]) / C);
      for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) { var k = x + ':' + y; (G[k] || (G[k] = [])).push(i); } } return { G: G, C: C }; }
  function near(P, gr, q, tol) { /* -> {i, f, d} closest route piece to point q within tol metres */
    var cx = Math.floor(q[0] / gr.C), cy = Math.floor(q[1] / gr.C), best = null, seen = {};
    for (var x = cx - 1; x <= cx + 1; x++) for (var y = cy - 1; y <= cy + 1; y++) { var L = gr.G[x + ':' + y]; if (!L) continue;
      for (var j = 0; j < L.length; j++) { var i = L[j]; if (seen[i]) continue; seen[i] = 1; var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, f = l2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2)) : 0;
        var ex = a[0] + f * dx - q[0], ey = a[1] + f * dy - q[1], d = Math.sqrt(ex * ex + ey * ey); if (d <= tol && (!best || d < best.d)) best = { i: i, f: f, d: d }; } }
    return best; }
  function hdg(a, b) { return Math.atan2(b[0] - a[0], b[1] - a[1]); }
  function angOk(a1, a2, lim) { var d = Math.abs(a1 - a2) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; return d < lim; }
  function tzOf(lat, lon) { try { return window.tzlookup ? tzlookup(lat, lon) : null; } catch (e) { return null; } }
  var WKND = /^(Asia\/(Jerusalem|Tel_Aviv|Hebron|Gaza|Riyadh|Dubai|Qatar|Bahrain|Kuwait|Muscat|Baghdad|Amman|Aden)|Africa\/Cairo)$/; /* Friday-Saturday weekend */
  function localKey(t, tz) { try { var f = new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, weekday: 'short', hour: '2-digit', hour12: false }).formatToParts(new Date(t)), o = {}; f.forEach(function (p) { o[p.type] = p.value; });
      var dw = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), hh = (+o.hour) % 24; if (dw < 0) return null;
      if (tz && WKND.test(tz)) dw = dw === 5 ? 6 : dw === 6 ? 0 : dw === 0 ? 1 : dw; /* there Friday is like our Saturday, Saturday like our Sunday, Sunday a workday */
      return dw * 24 + hh; } catch (e) { return null; } }
  function estF(kmh, k, nyc) { /* slow-down for one piece: streets (<=45 km/h empty-road) use the street curve, highways (>=70) the highway curve, between = mix */
    if (k == null) return 1; var w = Math.max(0, Math.min(1, (kmh - 45) / 25)), r = (1 - w) * CST[k] + w * CHW[k], f = 1 / Math.max(0.35, Math.min(1, r));
    return Math.min(2.5, nyc ? f : 1 + (f - 1) * 0.6); }
  function addTraffic(r, at) {
    r.tr = { k: 'none', mi: 0, of: r.d / 1609.34 }; r.s0 = r.s;
    if (!r || !r.g || r.g.length < 2 || !r.steps || !r.steps.length) return Promise.resolve(r);
    var md = r.o && r.o.mode; if (md === 'bike' || md === 'foot') return Promise.resolve(r);
    var useLive = !at || Math.abs(+at - Date.now()) < 15 * 60000; /* a planned trip later: usual / estimate of THAT hour, never today's live reading */
    var inNy = r.g.some(function (c) { return c[1] > NYB.s && c[1] < NYB.n && c[0] > NYB.w && c[0] < NYB.e; });
    var inBk = r.g.some(function (c) { return c[1] > BKB.s && c[1] < BKB.n && c[0] > BKB.w && c[0] < BKB.e; });
    var g0 = r.g[0], tz = tzOf(g0[1], g0[0]);
    if (r.steps[0].ei == null || r.src !== 'v') { /* OSRM backup route (no shape indices): an estimate per step */
      var t1 = at ? +at : Date.now(), tot1 = 0; r.steps.forEach(function (st) { var v = st.duration > 0 ? st.distance / st.duration * 3.6 : 50, f = estF(v, localKey(t1, tz), inNy); st.d0 = st.duration; st.duration *= f; t1 += st.duration * 1000; tot1 += st.duration; });
      r.s = tot1; r.tr = { k: 'est', mi: r.d / 1609.34, live: 0, typ: 0, est: r.d / 1609.34, of: r.d / 1609.34, src: [] }; return Promise.resolve(r); }
    return Promise.all([inNy ? typ() : Promise.resolve(null), inNy && useLive ? live() : Promise.resolve({}), useLive ? spdAll(r.g) : Promise.resolve({ p: [], f: [] }), inBk ? bk() : Promise.resolve(null)]).then(function (X) {
      var T = X[0], LV = X[1] || {}, W = X[2] || { p: [], f: [] }, B = X[3];
      var la0 = g0[1], P = r.g.map(function (c) { return xy(c[1], c[0], la0); }), n = P.length;
      var segT = new Array(n - 1), segL = new Array(n - 1), segV = new Array(n - 1);
      for (var i = 0; i < n - 1; i++) { segL[i] = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); segT[i] = 0; segV[i] = 50; }
      r.steps.forEach(function (st) { var a = Math.max(0, st.bi), b = Math.min(n - 1, st.ei), L = 0; for (var i = a; i < b; i++) L += segL[i];
        if (b > a) for (var j = a; j < b; j++) { segT[j] += st.duration * (L ? segL[j] / L : 1 / (b - a)); segV[j] = st.duration > 0 ? L / st.duration * 3.6 : 50; } });
      /* per piece: lv = live speed m/s, ty = usual speed m/s (NYC DOT), tr = usual ratio vs night (MTA) */
      var lv = new Array(n - 1), ty = new Array(n - 1), tyr = new Array(n - 1), used = {};
      if (T && T.links) { var cv = cover(r.g, T.links, la0); cv.segs.forEach(function (sg) { var isLive = LV[sg.id] != null; for (var i = sg.a; i < sg.b; i++) { if (isLive) { lv[i] = LV[sg.id] * 0.44704; used['NYC DOT'] = 1; } ty[i] = sg.L; } }); }
      var gr = grid(P);
      (W.p || []).forEach(function (q) { var fd = W.f[q[7]] || {}, nm = fd.name || ''; if (!(q[5] >= 3)) return;
        if (q[2] == null) { /* a sensor with no known direction (both directions averaged): its slow-down ratio on 200 m of the route around it */
          var h = near(P, gr, xy(q[1], q[0], la0), 30); if (!h || !(q[6] > 0)) return; var rt = Math.min(1, q[5] / q[6]);
          var s0 = h.i, e0 = h.i, dd = 0; while (s0 > 0 && dd < 200) { dd += segL[s0 - 1]; s0--; } dd = 0; while (e0 < n - 2 && dd < 200) { dd += segL[e0 + 1]; e0++; }
          for (var i = s0; i <= e0; i++) if (lv[i] == null) { lv[i] = -rt; used[nm] = 1; } return; }
        var A = xy(q[1], q[0], la0), Bq = xy(q[3], q[2], la0), tol = q[4] < 300 ? 30 : 60, ha = near(P, gr, A, tol), hb = near(P, gr, Bq, tol); if (!ha || !hb) return;
        var ia = ha.i + ha.f, ib = hb.i + hb.f; if (ib <= ia) return; /* the other side of the road */
        var a0 = Math.floor(ia), b0 = Math.min(n - 1, Math.ceil(ib)), rl = 0; for (var k = a0; k < b0; k++) rl += segL[k];
        if (rl < q[4] * 0.6 - 30 || rl > q[4] * 1.6 + 200) return; /* not the same stretch */
        if (q[4] >= 300 && !angOk(hdg(A, Bq), hdg(P[a0], P[b0]), 1.0)) return;
        for (var k2 = a0; k2 < b0; k2++) { lv[k2] = q[5] / 3.6; } used[nm] = 1; });
      if (B && B.c) { var S5 = B.size || 0.005; for (var k3 = 0; k3 < n - 1; k3++) { if (segV[k3] > 50) continue; /* streets only (highways have NYC DOT or the estimate) */
          var c0 = r.g[k3], c1 = r.g[k3 + 1], cla = (c0[1] + c1[1]) / 2, clo = (c0[0] + c1[0]) / 2, R = B.c[Math.floor(cla / S5) + '_' + Math.floor(clo / S5)]; if (R) tyr[k3] = R; } }
      var t = at ? +at : Date.now(), newT = segT.slice(), mL = 0, mT = 0, mE = 0, kc = {};
      for (var k5 = 0; k5 < n - 1; k5++) { var hk = Math.floor(t / 3600000), key = kc[hk] != null ? kc[hk] : (kc[hk] = localKey(t, tz)), nt = null, kind = 'e';
        if (lv[k5] != null && lv[k5] > 0) { nt = Math.max(segL[k5] / lv[k5], segT[k5] * 0.8); kind = 'l'; }
        else if (lv[k5] != null && lv[k5] < 0) { nt = segT[k5] / Math.max(0.2, -lv[k5]); kind = 'l'; }
        if (nt == null && ty[k5]) { var pr = nyParts(new Date(t)), sp = pr && pr.dow >= 0 ? ty[k5].s[pr.dow * 24 + pr.hh] : null; if (sp != null && sp >= 3) { nt = segL[k5] / (sp * 0.44704); kind = 't'; used['NYC DOT'] = 1; } }
        if (nt == null && tyr[k5]) { var pr2 = nyParts(new Date(t)), rr = pr2 && pr2.dow >= 0 ? tyr[k5][pr2.dow * 24 + pr2.hh] : null; if (rr != null) { nt = segT[k5] * Math.max(1, Math.min(3, 100 / rr)); kind = 't'; used['MTA'] = 1; } }
        if (nt == null) nt = segT[k5] * estF(segV[k5], key, inNy);
        newT[k5] = nt; if (kind === 'l') mL += segL[k5]; else if (kind === 't') mT += segL[k5]; else mE += segL[k5]; t += nt * 1000; }
      r.steps.forEach(function (st) { var a = Math.max(0, st.bi), b = Math.min(n - 1, st.ei); if (b > a) { var s = 0; for (var i = a; i < b; i++) s += newT[i]; st.d0 = st.duration; st.duration = s; } });
      var tot = 0; r.steps.forEach(function (st) { tot += st.duration; }); r.s = tot;
      var M = 1609.34, k6 = mL > 0 && (mT + mE) > 0 ? 'mix' : mL > 0 ? 'live' : mT > 0 && mE > 0 ? 'mix' : mT > 0 ? 'typ' : 'est';
      var src = Object.keys(used); if (mE > 0) src.push('est');
      r.tr = { k: k6, mi: (mL + mT + mE) / M, live: mL / M, typ: mT / M, est: mE / M, of: r.d / M, src: src, feeds: W.f || [] };
      return r; }).catch(function () { return r; });
  }
  function route(a, b, x) { x = x || {}; var o = opts(); return valhalla(a, b, o, x.alt).catch(function () { return osrm(a, b, o, x.alt); })
    .then(function (r) { r.tr = { k: 'none', mi: 0, of: r.d / 1609.34 }; r.s0 = r.s; var al = r.alt; return addTraffic(r, x.at).then(function (r2) { return al ? addTraffic(al, x.at).then(function () { return r2; }) : r2; }); }); }
  /* v234: the words under the time — which kind of traffic was counted on how much of the trip.
     {k: live|mix|typ|est|none, a: short words, b: miles of each kind (only when mixed), t: both, s: the sources' credits} */
  var CRED = { 'NYC DOT': 'NYC DOT', 'MTA': 'MTA (data.ny.gov)', 'NDW (Netherlands)': 'NDW', 'LTA DataMall (Singapore)': 'LTA DataMall, Singapore Open Data Licence 1.0', 'Bison Futé / DIR (France)': 'DIR / Bison Futé, Licence Ouverte 2.0',
    'Transport Department, Hong Kong': 'Transport Department, Hong Kong', 'Fintraffic / Digitraffic (Finland)': 'Fintraffic / digitraffic.fi, CC BY 4.0', 'Department of Transport and Planning (Victoria, Australia)': 'Department of Transport and Planning, CC BY 4.0' };
  function trLabel(tr, en) { tr = tr || { k: 'none' }; var W = en ? { l: 'live traffic', t: 'usual traffic', e: 'estimated traffic', ls: 'live', ts: 'usual', es: 'estimate', mi: ' mi', n: 'without traffic' }
      : { l: 'לייוו טרעפיק', t: 'רעגולער טרעפיק', e: 'עסטימעיטעד טרעפיק', ls: 'לייוו', ts: 'געווענליך', es: 'געשאצט', mi: ' מייל', n: 'אן טרעפיק' };
    if (tr.k === 'none' || !(tr.mi > 0.05)) return { k: 'none', a: W.n, b: '', t: W.n, s: '' };
    var L = tr.live || 0, T = tr.typ || 0, E = tr.est || 0, kinds = [];
    if (L >= 0.05) kinds.push(['l', L]); if (T >= 0.05) kinds.push(['t', T]); if (E >= 0.05) kinds.push(['e', E]);
    if (!kinds.length) kinds.push([tr.k === 'live' ? 'l' : tr.k === 'typ' ? 't' : 'e', tr.mi]);
    var a = kinds.length === 1 ? W[kinds[0][0]] : kinds.map(function (x) { return W[x[0] + 's']; }).join(' + ');
    var b = kinds.length > 1 ? kinds.map(function (x) { return W[x[0] + 's'] + ' ' + x[1].toFixed(1); }).join(' · ') + W.mi : '';
    var s = (tr.src || []).filter(function (x) { return x !== 'est'; }).map(function (x) { return CRED[x] || x; }).join(' · ');
    var k = kinds.length > 1 ? 'mix' : kinds[0][0] === 'l' ? 'live' : kinds[0][0] === 't' ? 'typ' : 'est';
    return { k: k, a: a, b: b, t: a + (b ? ' (' + b + ')' : ''), s: s }; }
  function m2ft(m) { var i = Math.round(m / 0.0254), f = Math.floor(i / 12); return f + "'" + (i % 12 ? (i % 12) + '"' : ''); }
  window.RT = { route: route, trLabel: trLabel, opts: opts, dims: dims, DEF: DEF, m2ft: m2ft, big: function (m) { return !!BIG[m]; } };
})();
