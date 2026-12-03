/* v203 רייזע: hotels/gas/parking/rest/monuments per view (OpenStreetMap via Overpass), weather (Open-Meteo), driving mode (GPS speed, OSM speed limit, OSRM next turn), flights/hotels search forms, NYC live traffic when the city's feed is fresh. No paid keys. */
(function () {
  var J = window.JM; if (!J) return;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bd(s) { s = String(s || ''); return '<bdi dir="' + (/[\u0590-\u05ff]/.test(s) ? 'rtl' : 'ltr') + '">' + esc(s) + '</bdi>'; }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))); }
  function mi(k) { var m = k * 0.621371; return (m < 0.1 ? Math.round(m * 5280 / 10) * 10 + ' פיס' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' מייל'); }
  var OVP = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  var ovpI = 0;
  function overpass(q, ms, maxTries) {
    var tries = 0, mt = maxTries || OVP.length;
    function go() {
      var u = OVP[(ovpI + tries) % OVP.length], ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 20000);
      return fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl ? ctl.signal : undefined })
        .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (j) { ovpI = (ovpI + tries) % OVP.length; return j; })
        .catch(function (e) { clearTimeout(t); tries++; if (tries < mt) return go(); throw e; });
    }
    return go();
  }

  /* ---------- POI chips: per visible area ---------- */
  var NQ = { ht: ['[hotel]', '[motel]', '[guest house]'], gs: ['[fuel]'], pk: ['[parking]'], rs: ['[rest area]', '[services]'], mn: ['[monument]', '[memorial]'] };
  var nomQ = Promise.resolve();
  function nomGet(u) { var p = nomQ.then(function () { return fetch(u, { headers: { 'Accept-Language': 'en' } }).then(function (r) { return r.json(); }); }); nomQ = p.catch(function () {}).then(function () { return new Promise(function (r) { setTimeout(r, 1100); }); }); return p; }
  function nominatimPoi(ks, b) {
    var vb = [b.w, b.n, b.e, b.s].map(function (x) { return x.toFixed(4); }).join(',');
    var jobs = []; ks.forEach(function (k) { NQ[k].forEach(function (q) { jobs.push(nomGet('https://nominatim.openstreetmap.org/search?format=jsonv2&extratags=1&addressdetails=1&bounded=1&limit=40&viewbox=' + vb + '&q=' + encodeURIComponent(q)).then(function (a) { return (a || []).map(function (x) { var t = Object.assign({}, x.extratags || {}); t.name = x.name || t.name; t[x.category] = x.type; var ad = x.address || {}; if (ad.road) t['addr:street'] = ad.road; if (ad.house_number) t['addr:housenumber'] = ad.house_number; t['addr:city'] = ad.city || ad.town || ad.village || ''; return { type: (x.osm_type || 'n')[0], id: x.osm_id, lat: +x.lat, lon: +x.lon, tags: t }; }); }).catch(function () { return []; })); }); });
    return Promise.all(jobs).then(function (ls) { var seen = {}, out = []; ls.forEach(function (l) { l.forEach(function (e) { var key = e.type + e.id; if (!seen[key]) { seen[key] = 1; out.push(e); } }); }); return { elements: out }; });
  }

  var PK = {
    ht: { i: '🏨', yi: 'האטעלן', q: 'nwr["tourism"~"^(hotel|motel|guest_house|hostel)$"]', one: function (t) { return { hotel: 'האטעל', motel: 'מאטעל', guest_house: 'געסט־הויז', hostel: 'האסטעל' }[t.tourism] || 'האטעל'; } },
    gs: { i: '⛽', yi: 'גאז', q: 'nwr["amenity"="fuel"]', one: function () { return 'גאז סטעישן'; } },
    pk: { i: '🅿️', yi: 'פארקינג', q: 'nwr["amenity"="parking"]["access"!~"private|customers"]', one: function (t) { return t.parking === 'multi-storey' || t.parking === 'underground' ? 'פארקינג גאראזש' : 'פארקינג'; } },
    rs: { i: '🛣️', yi: 'רעסט־סטאפ', q: 'nwr["highway"~"^(rest_area|services)$"]', one: function (t) { return t.highway === 'services' ? 'סערוויס־סטאפ' : 'רעסט־סטאפ'; } },
    mn: { i: '🏛️', yi: 'מאנומענטן', q: 'nwr["historic"~"^(monument|memorial|castle|fort|archaeological_site|ruins)$"]["name"]', one: function (t) { return { monument: 'מאנומענט', memorial: 'מעמאריעל', castle: 'קאסל', fort: 'פארטרעס', archaeological_site: 'אלטע חורבות', ruins: 'חורבות' }[t.historic] || 'מאנומענט'; } }
  };
  var poiOn = {}, poiData = {}, poiTimer = 0, poiSeq = 0;
  function poiChips() {
    var ch = $('chips'); if (!ch || $('pchips')) return;
    var h = '<span class="csep" aria-hidden="true"></span>';
    Object.keys(PK).forEach(function (k) { h += '<button class="chip pchip" type="button" data-pk="' + k + '">' + PK[k].i + ' ' + PK[k].yi + '</button>'; });
    var s = document.createElement('span'); s.id = 'pchips'; s.className = 'pchips'; s.innerHTML = h; ch.appendChild(s);
    s.addEventListener('click', function (e) { var b = e.target.closest('[data-pk]'); if (!b) return; var k = b.dataset.pk; poiOn[k] = !poiOn[k]; b.classList.toggle('on', !!poiOn[k]); if (poiOn[k]) loadPoi(true); else drawPoi(); });
  }
  function anyPoi() { return Object.keys(poiOn).some(function (k) { return poiOn[k]; }); }
  function loadPoi(user) {
    if (!anyPoi() || !J.eng) return;
    var z = J.eng.zoom();
    if (z < 11) { drawPoi(); if (user) J.note('זומט אריין צו א שטאט צו זען ' + Object.keys(poiOn).filter(function (k) { return poiOn[k]; }).map(function (k) { return PK[k].yi; }).join(', ')); return; }
    J.note('');
    var b = J.eng.bounds(), bb = [b.s, b.w, b.n, b.e].map(function (x) { return x.toFixed(4); }).join(',');
    var ks = Object.keys(poiOn).filter(function (k) { return poiOn[k]; });
    var need = ks.filter(function (k) { var d = poiData[k]; return !d || d.bb !== bb; });
    if (!need.length) { drawPoi(); return; }
    var q = '[out:json][timeout:20];(' + need.map(function (k) { return PK[k].q + '(' + bb + ');'; }).join('') + ');out center tags 400;';
    var my = ++poiSeq; J.busy(true);
    overpass(q, 9000, 1).catch(function () { return nominatimPoi(need, b); }).then(function (j) {
      if (my !== poiSeq) return;
      need.forEach(function (k) { poiData[k] = { bb: bb, rows: [] }; });
      (j.elements || []).forEach(function (el) {
        var t = el.tags || {}, lat = el.lat || (el.center && el.center.lat), lon = el.lon || (el.center && el.center.lon); if (lat == null) return;
        var k = t.tourism && /hotel|motel|guest_house|hostel/.test(t.tourism) ? 'ht' : t.amenity === 'fuel' ? 'gs' : t.amenity === 'parking' ? 'pk' : (t.highway === 'rest_area' || t.highway === 'services') ? 'rs' : t.historic ? 'mn' : null;
        if (!k || !poiData[k] || poiData[k].bb !== bb) return;
        poiData[k].rows.push({ k: k, lat: lat, lon: lon, t: t, id: el.type[0] + el.id });
      });
      J.busy(false); drawPoi();
    }).catch(function () { if (my !== poiSeq) return; J.busy(false); J.note('די מעפ־סערווערס זענען יעצט פארנומען. פרובירט נאכאמאל אין א מינוט.'); });
  }
  function poiName(r) { var t = r.t, n = t['name:yi'] || t['name:he'] || t.name || t.brand || t.operator || ''; return n; }
  function drawPoi() {
    var list = [];
    Object.keys(poiOn).forEach(function (k) { if (poiOn[k] && poiData[k]) list = list.concat(poiData[k].rows); });
    if (list.length > 350) { var c = J.eng.center(); list.forEach(function (r) { r._d = km(c.lat, c.lng, r.lat, r.lon); }); list.sort(function (a, b) { return a._d - b._d; }); list = list.slice(0, 350); }
    J.eng.setPoi && J.eng.setPoi(list.map(function (r) { return { lon: r.lon, lat: r.lat, i: PK[r.k].i, r: r }; }), openPoi);
  }
  function openPoi(r) {
    var t = r.t, P = PK[r.k], n = poiName(r), yn = n ? J.yi(n, r.lat, r.lon) : '';
    var h = '<span class="cat" style="--c:#2b1d5e">' + P.i + ' ' + esc(P.one(t)) + '</span><h2>' + bd(yn || n || P.one(t)) + '</h2>';
    if (n && yn && yn !== n) h += '<div class="sub">' + bd(n) + '</div>';
    var me = J.myPos(); if (me) h += '<div class="row"><span class="k">ווייט</span><span class="v"><b>📏 ' + mi(km(me.lat, me.lon, r.lat, r.lon)) + '</b> <small>פון אייך</small></span></div>';
    var ad = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', ');
    if (ad) h += '<div class="row"><span class="k">אדרעס</span><span class="v">' + bd(ad) + '</span></div>';
    if (t.stars) h += '<div class="row"><span class="k">שטערן</span><span class="v">' + '★'.repeat(Math.min(5, parseInt(t.stars, 10) || 0)) + '</span></div>';
    var tel = t.phone || t['contact:phone']; if (tel) h += '<div class="row"><span class="k">טעלעפאן</span><span class="v"><a class="alink" href="tel:' + esc(String(tel).split(/[;,]/)[0].replace(/[^0-9+]/g, '')) + '">📞 <bdi dir="ltr">' + esc(tel) + '</bdi></a></span></div>';
    if (t.opening_hours) h += '<div class="row"><span class="k">שעות</span><span class="v"><bdi dir="ltr">' + esc(t.opening_hours) + '</bdi></span></div>';
    if (r.k === 'pk' && t.fee) h += '<div class="row"><span class="k">באצאלן</span><span class="v">' + (t.fee === 'no' ? 'אומזיסט' : t.fee === 'yes' ? 'מ\'דארף באצאלן' : esc(t.fee)) + '</span></div>';
    if (r.k === 'gs' && (t.brand || t.operator)) h += '<div class="row"><span class="k">קאמפאני</span><span class="v">' + bd(t.brand || t.operator) + '</span></div>';
    h += '<div class="btns">' + J.driveBtns(r) + J.tripBtnFor({ id: 'poi:' + r.id, n: yn || n || P.one(t), lat: r.lat, lon: r.lon, cat: 'pt', addr: ad }) + '</div>';
    var web = t.website || t['contact:website']; if (web) h += '<a class="btn light" style="margin-top:8px" href="' + esc(/^https?:/.test(web) ? web : 'https://' + web) + '" target="_blank" rel="noopener">🌐 וועבסייט</a>';
    if (r.k === 'ht') h += '<div class="warn">ℹ️ א רעגולערער האטעל, נישט כשר. כשר\'ע ערטער צו שלאפן זענען אונטער 🏠 הכנסת אורחים.</div>';
    h += J.nearRow(r.lat, r.lon, yn || n || '');
    h += '<div class="src">מקור: <a href="https://www.openstreetmap.org/' + ({ n: 'node', w: 'way', r: 'relation' }[r.id[0]]) + '/' + r.id.slice(1) + '" target="_blank" rel="noopener">© OpenStreetMap ↗</a></div>';
    J.sheet(h);
  }

  /* ---------- weather (Open-Meteo, free, CC BY 4.0) ---------- */
  var WC = { 0: ['☀️', 'קלאר'], 1: ['🌤️', 'מערסטנס קלאר'], 2: ['⛅', 'א ביסל וואלקנס'], 3: ['☁️', 'וואלקנדיג'], 45: ['🌫️', 'נעפל'], 48: ['🌫️', 'נעפל'], 51: ['🌦️', 'א ביסל רעגן'], 53: ['🌦️', 'רעגן'], 55: ['🌧️', 'שטארקער רעגן'], 56: ['🧊', 'אייזיגער רעגן'], 57: ['🧊', 'אייזיגער רעגן'], 61: ['🌦️', 'א ביסל רעגן'], 63: ['🌧️', 'רעגן'], 65: ['🌧️', 'שטארקער רעגן'], 66: ['🧊', 'אייזיגער רעגן'], 67: ['🧊', 'אייזיגער רעגן'], 71: ['🌨️', 'א ביסל שניי'], 73: ['🌨️', 'שניי'], 75: ['❄️', 'שטארקער שניי'], 77: ['🌨️', 'שניי'], 80: ['🌦️', 'רעגן שאוערס'], 81: ['🌧️', 'רעגן שאוערס'], 82: ['⛈️', 'שטארקע שאוערס'], 85: ['🌨️', 'שניי שאוערס'], 86: ['❄️', 'שניי שאוערס'], 95: ['⛈️', 'דונער־שטורעם'], 96: ['⛈️', 'דונער מיט האגל'], 99: ['⛈️', 'דונער מיט האגל'] };
  function wc(c) { return WC[c] || ['🌡️', '']; }
  var DAYS = ['זונ.', 'מאנ.', 'דינ.', 'מיט.', 'דאנ.', 'פרייט.', 'שבת'];
  function openWeather(lat, lon, title) {
    var stops = (J.trip() || []).filter(function (s) { return s && s.lat != null; });
    J.sheet('<span class="cat" style="--c:#1c64b8">🌤️ וועטער</span><h2 id="wtt">' + (title ? bd(title) : '…') + '</h2><div id="wbody" class="empty">לאדט…</div>');
    if (!title) J.revName(lat, lon).then(function (r) { var a = $('wtt'); if (a) a.innerHTML = bd(r.n || 'דער ארט'); }).catch(function () { var a = $('wtt'); if (a) a.textContent = 'דער ארט'; });
    var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=7';
    fetch(u).then(function (r) { return r.json(); }).then(function (j) {
      var c = j.current || {}, d = j.daily || {}, w = wc(c.weather_code);
      var h = '<div class="wnow"><span class="wi">' + w[0] + '</span><b>' + Math.round(c.temperature_2m) + '°</b><div><div>' + esc(w[1]) + '</div><small>פילט זיך ווי ' + Math.round(c.apparent_temperature) + '° · ווינט ' + Math.round(c.wind_speed_10m) + ' מייל</small></div></div><div class="wdays">';
      (d.time || []).forEach(function (t, i) {
        var dt = new Date(t + 'T12:00:00Z'), x = wc(d.weather_code[i]);
        h += '<div class="wd"><span>' + (i === 0 ? 'היינט' : i === 1 ? 'מארגן' : DAYS[dt.getUTCDay()]) + '</span><span class="wi2">' + x[0] + '</span><small>' + (d.precipitation_probability_max && d.precipitation_probability_max[i] >= 20 ? '💧' + d.precipitation_probability_max[i] + '%' : '') + '</small><b>' + Math.round(d.temperature_2m_max[i]) + '° <small>' + Math.round(d.temperature_2m_min[i]) + '°</small></b></div>';
      });
      h += '</div>';
      if (stops.length > 1) h += '<div class="wtrip"><div class="nk">🧳 אויפ\'ן וועג (היינט):</div><div id="wtl" class="empty">לאדט…</div></div>';
      h += '<div class="src">וועטער: Open-Meteo (CC BY 4.0) · אפגעדעיט יעדע שעה</div>';
      var b = $('wbody'); if (!b) return; b.className = ''; b.innerHTML = h;
      if (stops.length > 1) {
        var ss = stops.slice(0, 20);
        fetch('https://api.open-meteo.com/v1/forecast?latitude=' + ss.map(function (s) { return (+s.lat).toFixed(3); }).join(',') + '&longitude=' + ss.map(function (s) { return (+s.lon).toFixed(3); }).join(',') + '&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=auto&forecast_days=1')
          .then(function (r) { return r.json(); }).then(function (a) {
            if (!Array.isArray(a)) a = [a];
            var o = ''; a.forEach(function (x, i) { var dd = x.daily || {}, y = wc((dd.weather_code || [])[0]); o += '<div class="zr"><span>' + (i + 1) + '. ' + bd(ss[i].n || '') + '</span><b>' + y[0] + ' ' + Math.round((dd.temperature_2m_max || [0])[0]) + '° <small>' + Math.round((dd.temperature_2m_min || [0])[0]) + '°</small></b></div>'; });
            var el = $('wtl'); if (el) { el.className = 'zl'; el.innerHTML = o; }
          }).catch(function () { var el = $('wtl'); if (el) el.textContent = 'נישט געקענט לאדן.'; });
      }
    }).catch(function () { var b = $('wbody'); if (b) b.textContent = 'נישט געקענט לאדן דאס וועטער. פרובירט נאכאמאל.'; });
  }

  /* ---------- live traffic (real open data only; v221 the user Nov 6 1:06 AM: worldwide where a free feed exists) ----------
     ניו יארק: NYC DOT real-time speeds (lines) · פינלאנד: Fintraffic Digitraffic sensors, live (dots, CC BY 4.0) + its traffic messages
     דייטשלאנד: Autobahn GmbH — accidents/jams/closures/roadworks on the autobahns (box-built every 15 min). Anywhere else: said plainly, nothing drawn. */
  var trOn = false, trTimer = 0, trInfo = '', trArea = '';
  function trColor(mph) { return mph < 10 ? '#c92a2a' : mph < 25 ? '#f59f00' : '#2b8a3e'; }
  function pctColor(p) { return p < 50 ? '#c92a2a' : p < 70 ? '#f76707' : p < 85 ? '#fcc419' : '#2b8a3e'; }
  var EVK = { acc: ['#c92a2a', '⚠️ עקסידענט / ווארנינג'], jam: ['#f76707', '🚗 טרעפיק שטייט'], work: ['#f59f00', '🚧 וועג-ארבעט'], close: ['#212529', '⛔ פארמאכט'] };
  var AREAS = {
    ny: { n: 'ניו יארק / ניו דזשערזי', box: [-75.6, 38.9, -73.0, 41.4] },
    fi: { n: 'פינלאנד', box: [19.0, 59.6, 31.7, 70.2] },
    de: { n: 'דייטשלאנד (הייוועיס)', box: [5.8, 47.2, 15.1, 55.1] },
    es: { n: 'שפאניע', box: [-9.6, 35.8, 4.5, 43.9] },
    es2: { n: 'שפאניע (קאנערי איילענדס)', box: [-18.4, 27.4, -13.2, 29.5] },
    hk: { n: 'האנג קאנג', box: [113.8, 22.15, 114.45, 22.57] },
    nz: { n: 'ניו זילאנד (הייוועיס)', box: [165.8, -47.6, 179, -34] }
  };
  function trAreaAt(c) { for (var k in AREAS) { var b = AREAS[k].box; if (c.lng > b[0] && c.lng < b[2] && c.lat > b[1] && c.lat < b[3]) return k; } return ''; }
  function evFeats(j) { var out = []; ((j && j.ev) || []).forEach(function (e) { var k = EVK[e[2]] || EVK.acc, t = k[1] + (e[3] ? ' · ' + e[3] : '');
      if (e[4] && e[4].length > 1 && e[2] !== 'work') out.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: e[4] }, properties: { c: k[0] } });
      out.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [e[0], e[1]] }, properties: { c: k[0], t: t, r0: e[2] === 'work' ? 1.6 : 3, r1: e[2] === 'work' ? 5 : 8 } }); });
    return out; }
  function evFile(a) { return fetch('/data/traffic/' + a + '.json?h=' + Math.floor(Date.now() / 3e5), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('no file'); return r.json(); })
    .then(function (j) { if (!(Date.now() - (j.updated || 0) < 3 * 36e5)) return []; return evFeats(j); }).catch(function () { return []; }); }
  var fiSt = null;
  function fiSpeeds() {
    var H = { headers: { 'Digitraffic-User': 'Shtetl/1.0' } };
    var st = fiSt ? Promise.resolve(fiSt) : fetch('https://tie.digitraffic.fi/api/tms/v1/stations', H).then(function (r) { return r.json(); }).then(function (j) { var m = {}; (j.features || []).forEach(function (f) { if (f.geometry && f.properties && f.properties.collectionStatus === 'GATHERING') m[f.id] = f.geometry.coordinates; }); fiSt = m; return m; });
    return st.then(function (m) { return fetch('https://tie.digitraffic.fi/api/tms/v1/stations/data', H).then(function (r) { return r.json(); }).then(function (j) {
      var out = [];
      (j.stations || []).forEach(function (s) { var c = m[s.id]; if (!c) return; var ps = [];
        (s.sensorValues || []).forEach(function (v) { if (/^KESKINOPEUS_5MIN_KIINTEA_SUUNTA[12]_VVAPAAS[12]$/.test(v.name) && v.value > 0 && Date.now() - new Date(v.measuredTime).getTime() < 20 * 6e4) ps.push(v.value); });
        if (!ps.length) return; var p = Math.min.apply(null, ps);
        out.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [c[0], c[1]] }, properties: { c: pctColor(p), t: '🚦 ' + Math.round(p) + '% פון די נארמאלע ספיד (די לעצטע 5 מינוט)', r0: 2.2, r1: 6.5 } }); });
      return out; }); }).catch(function () { return []; }); }
  /* v223: NYC DOT times are New York local time (EST or EDT), read with the phone's own time-zone tables */
  function nyMs(s) { var d = new Date(s + 'Z'); if (!isFinite(d)) return NaN; try { var l = new Date(d.toLocaleString('en-US', { timeZone: 'America/New_York' })), u = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' })); return d.getTime() + (u - l); } catch (x) { return d.getTime() + 5 * 36e5; } }
  var nyNote = {};
  function nySpeeds() {
    return fetch('https://data.cityofnewyork.us/resource/i4gi-tjb9.json?$select=speed,data_as_of,link_points,link_name&$order=data_as_of%20DESC&$limit=400')
      .then(function (r) { return r.json(); }).then(function (rows) {
        if (!rows.length) { nyNote.sp = 0; return []; }
        var age = (Date.now() - nyMs(rows[0].data_as_of)) / 60000;
        if (!(age < 20)) { nyNote.sp = 0; return []; }
        nyNote.sp = 1;
        var seen = {}, feats = [];
        rows.forEach(function (r) { if (seen[r.link_name]) return; seen[r.link_name] = 1; if ((Date.now() - nyMs(r.data_as_of)) / 60000 > 20) return; var pts = String(r.link_points || '').trim().split(/\s+/).map(function (p) { var a = p.split(','); return [+a[1], +a[0]]; }).filter(function (c) { return isFinite(c[0]) && isFinite(c[1]) && c[0] < -70 && c[0] > -75; });
          if (pts.length > 1) feats.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: pts }, properties: { c: trColor(+r.speed), s: Math.round(+r.speed) } }); });
        return feats; }).catch(function () { nyNote.sp = 0; return []; });
  }
  /* v223 (the user Nov 6 8:04 AM "I need also from New York"): read LIVE by the phone from 511NY's public map feed (NYSDOT, data from TRANSCOM; no key, open CORS):
     accidents/incidents and full road closures in force now, and the bridge & tunnel crossing times. Nothing older than 20 min is shown as live. */
  var C511 = 'https://api-511x-nysdot.carsprogram.org/events/map-features?eventClassifications=', ny511c = { at: 0, f: [] };
  function in511(c) { var b = AREAS.ny.box; return c && c[0] > b[0] && c[0] < b[2] && c[1] > b[1] && c[1] < b[3]; }
  function ev511(f, kind) { var p = f.properties || {}, g = f.geometry || {}, cs = g.coordinates || [];
    var pts = g.type === 'Point' ? [cs] : g.type === 'LineString' ? cs : g.type === 'MultiLineString' ? [].concat.apply([], cs) : [];
    if (!pts.length || p.active !== true) return null; var mid = pts[Math.floor(pts.length / 2)]; if (!in511(mid)) return null;
    return [mid[0], mid[1], kind, String(p.title || p.tooltip || '').slice(0, 110), pts.length > 1 ? pts : null]; }
  function ny511Live() {
    var get = function (q, kind) { return fetch(C511 + q, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var out = []; (j.features || []).forEach(function (f) { var e = ev511(f, kind); if (e) out.push(e); }); return out; }); };
    var inc = get('incidents', 'acc'), clo = Date.now() - ny511c.at < 5 * 6e4 ? Promise.resolve(ny511c.f) : get('closures&maxBeginDateOffset=300000', 'close').then(function (a) { ny511c = { at: Date.now(), f: a }; return a; });
    return Promise.all([inc.catch(function () { return null; }), clo.catch(function () { return null; })]).then(function (rs) { nyNote.ev = rs[0] !== null || rs[1] !== null ? 1 : 0; return evFeats({ ev: [].concat(rs[0] || [], rs[1] || []) }); });
  }
  var XST = { green: ['#2b8a3e', 'גייט גוט'], typical: ['#2b8a3e', 'נארמאל'], yellow: ['#fcc419', 'א ביסל פאמעלעך'], orange: ['#f76707', 'פאמעלעך'], red: ['#c92a2a', 'שטארק פאמעלעך'] };
  function nyCrossings() {
    return fetch('https://nysdot-special-layers.carsprogram.org/api/v1/travel-times/map-features', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var feats = []; (j.features || []).forEach(function (f) { var p = f.properties || {}, c = f.geometry && f.geometry.coordinates; if (!c || !in511(c)) return;
        var ok = (p.approaches || []).filter(function (a) { return a.minutes != null && a.updated && Date.now() - a.updated < 20 * 6e4 && XST[a.status]; });
        if (!ok.length) return; var worst = ok.reduce(function (w, a) { var o = ['green', 'typical', 'yellow', 'orange', 'red']; return o.indexOf(a.status) > o.indexOf(w) ? a.status : w; }, 'green');
        var t = '🌉 ' + (p.title || '') + ': ' + ok.map(function (a) { return a.description + ' = ' + a.minutes + ' מינוט (' + XST[a.status][1] + ')'; }).join(' · ');
        feats.push({ type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: { c: XST[worst][0], t: t.slice(0, 600), r0: 4, r1: 11 } }); });
      nyNote.x = feats.length ? 1 : 0; return feats; }).catch(function () { nyNote.x = 0; return []; });
  }
  function nyMiss() { var m = []; if (nyNote.x === 0) m.push('די בריקן־ און טונעלן־צייטן'); if (nyNote.sp === 0) m.push('די NYC גאסן־ספיד'); if (nyNote.ev === 0) m.push('די עקסידענטן און פארמאכטע וועגן'); return m.length ? '<div class="src">⚪ יעצט נישט פריש, דערפאר ווייזט מען עס נישט: ' + m.join(', ') + '.</div>' : ''; }
  /* v224 (the user's list Nov 6: data.gov.hk): Hong Kong Transport Department detectors, LIVE from the phone (30-second readings, CORS *).
     Only readings from the last 20 min are drawn; colour by the measured speed in km/h. Detector locations come from the box (hk_loc.json). */
  var hkLoc = null;
  function hkSpeeds() {
    var loc = hkLoc ? Promise.resolve(hkLoc) : fetch('/data/traffic/hk_loc.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { hkLoc = j.d || {}; return hkLoc; });
    return loc.then(function (L) { return fetch('https://resource.data.one.gov.hk/td/traffic-detectors/rawSpeedVol-all.xml', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (x) {
      var d = new DOMParser().parseFromString(x, 'text/xml'), day = (d.querySelector('date') || {}).textContent || '', out = [];
      var per = d.querySelectorAll('period'); if (!per.length || !day) return out;
      var last = per[per.length - 1], to = (last.querySelector('period_to') || {}).textContent || '';
      var ms = new Date(day.trim() + 'T' + to.trim() + '+08:00').getTime(); if (!(Date.now() - ms < 20 * 6e4)) return out;
      last.querySelectorAll('detector').forEach(function (de) { var id = (de.querySelector('detector_id') || {}).textContent, c = L[id]; if (!c) return; var s = [];
        de.querySelectorAll('lane').forEach(function (ln) { var v = ln.querySelector('valid'), sp = ln.querySelector('speed'); if (v && v.textContent === 'Y' && sp && +sp.textContent > 0) s.push(+sp.textContent); });
        if (!s.length) return; var k = Math.round(s.reduce(function (a, b) { return a + b; }, 0) / s.length);
        out.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [c[0], c[1]] }, properties: { c: k < 20 ? '#c92a2a' : k < 40 ? '#f76707' : k < 60 ? '#fcc419' : '#2b8a3e', t: '🚦 ' + k + ' קמ"ש · ' + (c[2] || '') + ' (לייוו, די לעצטע 30 סעקונדעס)', r0: 2.2, r1: 6.5 } }); });
      return out; }); }).catch(function () { return []; });
  }
  function loadTraffic() {
    var a = trAreaAt(J.eng.center()); trArea = a;
    if (!a) { J.eng.setTraffic && J.eng.setTraffic(null); trInfo = 'none'; return Promise.resolve('none'); }
    var ps = a === 'ny' ? [nySpeeds(), nyCrossings(), ny511Live(), evFile('nynj'), evFile('ny511')] : a === 'fi' ? [fiSpeeds(), evFile('fi')] : a === 'es' || a === 'es2' ? [evFile('es')] : a === 'hk' ? [hkSpeeds()] : a === 'nz' ? [evFile('nz')] : [evFile('de')];
    return Promise.all(ps).then(function (rs) { var feats = [].concat.apply([], rs);
      if (!feats.length) { J.eng.setTraffic && J.eng.setTraffic(null); trInfo = 'stale'; return 'stale'; }
      J.eng.setTraffic && J.eng.setTraffic({ type: 'FeatureCollection', features: feats }); trInfo = 'ok'; return 'ok'; });
  }
  var TRLEG0 = 0; var TRLEG = { ny: '🌉 בריקן און טונעלן מיט לייוו מינוט (🟢 גוט · 🟡 א ביסל פאמעלעך · 🔴 שטארק פאמעלעך) · ⚠️ עקסידענטן · ⛔ פארמאכט · 🚧 וועג-ארבעט. NYC גאסן: 🟢 גייט · 🟠 פאמעלעך · 🔴 שטייט. טאפט א פינטל.', fi: 'פינטלעך = לייוו ספיד: 🟢 נארמאל · 🟡 א ביסל פאמעלעך · 🟠 פאמעלעך · 🔴 שטייט. און: ⚠️ עקסידענטן · 🚧 וועג-ארבעט · ⛔ פארמאכט. טאפט א פינטל.', es: '🔴 עקסידענט/ווארנינג · 🟠 טרעפיק שטייט · 🟡 וועג-ארבעט · ⚫ פארמאכט. טאפט א פינטל. אפגעדעיט יעדע 15 מינוט.', hk: 'פינטלעך = לייוו ספיד אויף די הייוועיס (קילאמעטער א שעה): 🟢 60+ · 🟡 40–60 · 🟠 20–40 · 🔴 אונטער 20. טאפט א פינטל.', nz: 'נאר אויף די הייוועיס: ⚠️ ווארנינג · 🟠 דילעיס · 🚧 וועג-ארבעט · ⛔ פארמאכט. טאפט א פינטל. אפגעדעיט יעדע 15 מינוט.', de: 'נאר אויף די הייוועיס: 🔴 עקסידענט/ווארנינג · 🟠 טרעפיק שטייט · 🟡 וועג-ארבעט · ⚫ פארמאכט. טאפט א פינטל. אפגעדעיט יעדע 15 מינוט.' };
  var TRSRC = { ny: '511NY / NYSDOT (TRANSCOM) · NYC DOT (NYC Open Data) · NJIT Smart Work Zones / TRANSCOM (WZDx)', fi: 'Fintraffic / Digitraffic, CC BY 4.0', de: 'Autobahn GmbH des Bundes', es: 'DGT (Dirección General de Tráfico)', hk: 'Transport Department, HKSAR (DATA.GOV.HK)', nz: 'NZTA Waka Kotahi' };
  function openTraffic() { setTimeout(function () { if (window.WTR) WTR.sheet(); }, 0); /* v228: the world-traffic switch in this sheet */
    var c = J.eng.center(), a = trAreaAt(c);
    var h = '<span class="cat" style="--c:#c92a2a">🚦 טרעפיק</span><h2>טרעפיק</h2><div id="trs" class="empty">' + (a ? 'לאדט לייוו דאטא פאר ' + AREAS[a].n + '…' : '') + '</div>';
    h += '<div class="btns"><a class="btn go" href="https://www.waze.com/live-map/?ll=' + c.lat.toFixed(5) + ',' + c.lng.toFixed(5) + '&zoom=14" target="_blank" rel="noopener">🚗 טרעפיק אין וועיז</a>' +
      '<a class="btn light" href="https://www.google.com/maps/@' + c.lat.toFixed(5) + ',' + c.lng.toFixed(5) + ',14z/data=!5m1!1e1" target="_blank" rel="noopener">🗺️ טרעפיק אין גוגל מעפס</a></div>';
    h += '<div class="src">לייוו טרעפיק אינעווייניג אין דער מעפ, נאר פון אפענע גאווערמענט־דאטא: ניו יארק, ניו דזשערזי, פינלאנד, דייטשלאנד (הייוועיס), שפאניע, האנג קאנג, ניו זילאנד. מער לענדער קומען. וואו עס איז נישטא קיין דאטא, ווייזט די מעפ גארנישט און זאגט עס.</div>';
    J.sheet(h);
    if (!a) { var e0 = $('trs'); if (e0) e0.innerHTML = '⚪ דא איז נישטא קיין לייוו טרעפיק־דאטא. מיר האבן לייוו טרעפיק נאר אין: ניו יארק, ניו דזשערזי, פינלאנד, דייטשלאנד (הייוועיס), שפאניע, האנג קאנג, ניו זילאנד. דא עפנט וועיז אדער גוגל.'; J.eng.setTraffic && J.eng.setTraffic(null); return; }
    loadTraffic().then(function (st) {
      var e = $('trs'); if (!e) return;
      if (st === 'ok') { trOn = true; clearInterval(trTimer); trTimer = setInterval(function () { if (trOn) loadTraffic().then(function (s2) { var e3 = $('trs'); if (e3 && s2 === 'none') e3.textContent = 'דא איז נישטא קיין לייוו טרעפיק־דאטא.'; }).catch(function () {}); }, 60000);
        e.innerHTML = '✅ ' + AREAS[trArea].n + ': ' + TRLEG[trArea.replace('es2', 'es')] + (trArea === 'ny' ? nyMiss() : '') + ' <button type="button" class="lmebtn" id="troff">אויסמאכן</button><div class="src">' + TRSRC[trArea] + '</div>'; }
      else e.innerHTML = 'די טרעפיק־דאטא פאר ' + AREAS[a].n + ' איז יעצט נישט פריש, דערפאר ווייזט די מעפ עס נישט. ניצט וועיז אדער גוגל.';
    }).catch(function () { var e = $('trs'); if (e) e.textContent = 'נישט געקענט לאדן. ניצט וועיז אדער גוגל.'; });
  }

  /* ---------- flights & hotels: search forms that open the real sites ---------- */
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function openFlights() { if (window.TLIST) return TLIST.flights(); /* v233 list page (tlist.js) */
    var t0 = new Date(Date.now() + 7 * 864e5), t1 = new Date(Date.now() + 14 * 864e5);
    var h = '<span class="cat" style="--c:#1c64b8">✈️ פליגער</span><h2>זוכן א פלייט</h2><form id="flf" class="tf">' +
      '<label>פון<input name="f" dir="auto" value="' + esc(localStorage.getItem('jm_flf') || 'New York') + '" required></label>' +
      '<label>וואוהין<input name="t" dir="auto" placeholder="למשל: Tel Aviv, London, Krakow" value="' + esc(localStorage.getItem('jm_flt') || '') + '" required></label>' +
      '<div class="two"><label>אהין<input type="date" name="d1" value="' + ymd(t0) + '"></label><label>צוריק<input type="date" name="d2" value="' + ymd(t1) + '"></label></div>' +
      '<label class="ck"><input type="checkbox" name="ow"> נאר אהין</label>' +
      '<button class="btn go" type="submit">🔎 זוכן פלייטס</button></form>' +
      '<div class="src">עס עפנט Google Flights מיט אלעס אויסגעפילט; דארט זעט מען די פרייזן און מ\'בוקט. די מעפ בוקט נישט.</div>';
    J.sheet(h);
    $('flf').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, ow = f.ow.checked;
      localStorage.setItem('jm_flf', f.f.value); localStorage.setItem('jm_flt', f.t.value);
      var q = 'Flights from ' + f.f.value + ' to ' + f.t.value + ' on ' + f.d1.value + (ow ? ' one way' : ' through ' + f.d2.value);
      window.open('https://www.google.com/travel/flights?q=' + encodeURIComponent(q), '_blank', 'noopener');
    });
  }
  /* v215 (the user Nov 4 12:46 PM: hotels must NOT send him out to other sites): the list and each hotel's page are inside the app, in Yiddish; 'book it for me' asks Tab (boxes.js) */
  function openHotels(lat, lon, where) { if (window.TLIST) return TLIST.hotels(lat, lon, where || ''); /* v233 list page */ if (window.BOXES) { BOXES.hotels(lat, lon, where || ''); if (!where && J.revName) J.revName(lat, lon).then(function (r) { var w = r.city || r.n || ''; var h2 = document.querySelector('#sbody h2'); if (w && h2 && !h2.dataset.w) { h2.dataset.w = 1; } window.BOXES._where = w; }).catch(function () {}); } }

  /* where am I: phone location if allowed, else the map centre (zoomed in), else Williamsburg */
  function here(cb) {
    var fb = function () { var e = J.eng; if (e && e.zoom() >= 5) { var c = e.center(); cb(c.lat, c.lng, ''); } else cb(40.7081, -73.9571, 'וויליאמסבורג'); };
    var me = J.myPos(); if (me) { cb(me.lat, me.lon, ''); return; }
    if (J.getPos) J.getPos().then(function (p) { cb(p.lat, p.lon, ''); }, fb); else fb();
  }
  /* ---------- hub ---------- */
  /* v237t (the user Nov 8 12:22 AM: "update this look more like Expedia"): a travel-app look — header "וואו פארט איר?", one search card with tabs
     (✈️ פליגער · 🏨 האטעלן · 🚗 פארן) that opens the SAME screens as before (tlist.js flights/hotels list, NAV.dir, startDrive), recent searches,
     colorful category cards (same data-hub keys), the "ask Tab" plan card (same data-itin), and the near-here row. Old v234 hub is in dev_travel237/orig. */
  var XNM = {"NYC":["ניו יארק","New York"],"EWR":["ניו דזשערזי","Newark"],"TLV":["ארץ ישראל","Tel Aviv Yafo"],"LON":["לאנדאן","London"],"BRU":["בריסל","Brussels"],"MAN":["מאנטשעסטער","Manchester"],"YMQ":["מאנטרעאל","Montreal"],"YTO":["טאראנטא","Toronto"],"CHI":["שיקאגא","Chicago"],"MIA":["מיאמי","Miami"],"LAX":["לאס אנדזשעלעס","Los Angeles"],"BWI":["באלטימאר","Baltimore"],"WAS":["וואשינגטאן","Washington"],"PAR":["פאריז","Paris"],"ZRH":["ציריך","Zurich"],"VIE":["וויען","Vienna"],"BUD":["בודאפעשט","Budapest"],"PRG":["פראג","Prague"],"KRK":["קראקא","Krakow"],"WAW":["ווארשע","Warsaw"],"IEV":["קיעוו","Kyiv"],"MOW":["מאסקווע","Moscow"],"AMS":["אמסטערדאם","Amsterdam"],"FRA":["פראנקפורט","Frankfurt"],"MUC":["מינכען","Munich"],"BER":["בערלין","Berlin"],"ROM":["ראם","Rome"],"MIL":["מילאן","Milan"],"ORL":["אורלאנדא","Orlando"],"LAS":["לאס וועגאס","Las Vegas"],"BOS":["באסטאן","Boston"],"PHL":["פילאדעלפיע","Philadelphia"],"CLE":["קליוולאנד","Cleveland"],"DTT":["דעטראיט","Detroit"],"BUE":["ארגענטינע","Buenos Aires"],"MEX":["מעקסיקא","Mexico City"],"PTY":["פאנאמא","Panama City"],"SKG":["סאלאניקי","Thessaloniki"],"IST":["איסטאנבול","Istanbul"],"ATH":["אטונא","Athens"],"CAS":["קאזאבלאנקא","Casablanca"],"JNB":["דזשאהאנעסבורג","Johannesburg"]};
  function xName(c) { if (!c) return ''; var x = XNM[c]; return x ? (window.MAPEN ? x[1] : x[0]) : c; }
  function xRec() { try { var a = JSON.parse(localStorage.getItem('tv_rec') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function xRecAdd(r) { var a = xRec().filter(function (x) { return !(x.k === r.k && x.o === r.o && x.d === r.d && x.w === r.w); }); a.unshift(r); try { localStorage.setItem('tv_rec', JSON.stringify(a.slice(0, 4))); } catch (e) {} }
  function xVal(id) { var e = $(id); return e ? String(e.value || '') : ''; }
  var XOW = false, XREC = [], XT = function (y, e) { return window.MAPEN ? e : y; };
  function xFlForm() { var S = window.TLIST && TLIST._S, f = (S && S.form) || {}; return { o: f.o || localStorage.getItem('tl_o') || 'NYC', d: f.d || localStorage.getItem('tl_d') || '' }; }
  function xFly(focusId, pair) {
    if (!window.TLIST) return openFlights();
    var S = TLIST._S, f = S.form || {}, d1 = xVal('xd1'), d2 = xVal('xd2');
    if (pair) { f.o = pair.o; f.d = pair.d; }
    if (d1) f.d1 = d1; f.ow = !!XOW; if (!XOW && d2) f.d2 = d2;
    S.form = f; TLIST.flights();
    var g = S.form || {};
    if (!focusId && g.o && g.d) { xRecAdd({ k: 'fl', o: g.o, d: g.d }); var go = document.querySelector('#tl [data-tl=flgo]'); if (go) go.click(); return; }
    var fe = function () { var i = $(focusId || 'tld'); if (i && document.activeElement !== i) { i.focus(); try { i.select(); } catch (e) {} } };
    fe(); setTimeout(fe, 700);
  }
  function xHotel(w0) {
    var w = (w0 != null ? w0 : xVal('xhw')).trim(), d1 = xVal('xh1'), d2 = xVal('xh2');
    if (!window.TLIST) return here(function (lat, lon, t) { openHotels(lat, lon, w || t || ''); });
    var S = TLIST._S, t0 = new Date(Date.now() + 864e5), t1 = new Date(Date.now() + 2 * 864e5);
    d1 = d1 || ymd(t0); d2 = d2 || ymd(t1);
    if (!w) { here(function (lat, lon, t) { S.hform = { w: t || '', d1: d1, d2: d2, lat: lat, lon: lon }; S.h = null; openHotels(lat, lon, t || ''); }); return; }
    xRecAdd({ k: 'ht', w: w }); S.hform = { w: w, d1: d1, d2: d2, lat: null, lon: null }; S.h = null; TLIST.hotels(null, null, w);
    var go = document.querySelector('#tl [data-tl=htgo]'); if (go) go.click();
  }
  function openHub() {
    var c = J.eng.center(), me = J.myPos(), o = me ? { lat: me.lat, lon: me.lon } : { lat: c.lat, lon: c.lng }, n = (J.trip() || []).length;
    var S = window.TLIST && TLIST._S, ff = (S && S.form) || {}, hf = (S && S.hform) || {}, fl = xFlForm(), td = ymd(new Date());
    var fd1 = ff.d1 || ymd(new Date(Date.now() + 7 * 864e5)), fd2 = ff.d2 || ymd(new Date(Date.now() + 14 * 864e5));
    var hd1 = hf.d1 || ymd(new Date(Date.now() + 864e5)), hd2 = hf.d2 || ymd(new Date(Date.now() + 2 * 864e5));
    XOW = !!ff.ow;
    var tab = localStorage.getItem('tv_tab'); if (tab !== 'fl' && tab !== 'ht' && tab !== 'dr') tab = 'fl';
    if (localStorage.getItem('tl_o') && localStorage.getItem('tl_d') && !xRec().some(function (x) { return x.k === 'fl'; })) xRecAdd({ k: 'fl', o: localStorage.getItem('tl_o'), d: localStorage.getItem('tl_d') });
    var tb = function (k, i, l) { return '<button type="button" role="tab" class="' + (tab === k ? 'on' : '') + '" data-xv="' + k + '"><span>' + i + '</span>' + l + '</button>'; };
    var fld = function (attr, i, lab, val, ph) { return '<button type="button" class="xf" ' + attr + '><i>' + i + '</i><span><small>' + lab + '</small>' + (val ? '<b>' + esc(val) + '</b>' : '<b class="ph">' + ph + '</b>') + '</span></button>'; };
    var dte = function (id, i, lab, v, hid) { return '<label class="xf xd"' + (hid ? ' hidden' : '') + ' id="' + id + 'w"><span><small>' + lab + '</small><input type="date" id="' + id + '" min="' + td + '" value="' + v + '"></span></label>'; };
    var cat = function (k, cls, i, l, s) { return '<button type="button" class="xc ' + cls + '" data-hub="' + k + '"><i>' + i + '</i><b>' + l + '</b><small>' + s + '</small></button>'; };
    var h = '<div class="xhub' + (window.MAPEN ? ' en' : '') + '"><div class="xhd"><div class="xk">🧳 טריפ</div><h2>וואו פארט איר?</h2></div>' +
      '<div class="xs"><div class="xtabs" role="tablist">' + tb('fl', '✈️', 'פליגער') + tb('ht', '🏨', 'האטעלן') + tb('dr', '🚗', 'פארן') + '</div>' +
      '<div class="xp" data-xp="fl"' + (tab === 'fl' ? '' : ' hidden') + '>' +
        '<div class="xod">' + fld('data-xf="tlo"', '🛫', XT('פון וואו', 'From'), xName(fl.o), 'קלייבט א שטאט') + fld('data-xf="tld"', '🛬', XT('וואוהין', 'To'), xName(fl.d), 'קלייבט א שטאט') + '<button type="button" class="xsw" data-xsw="1" aria-label="אויסטוישן">⇅</button></div>' +
        '<div class="xow"><button type="button" data-xow="0" class="' + (XOW ? '' : 'on') + '">הין און צוריק</button><button type="button" data-xow="1" class="' + (XOW ? 'on' : '') + '">נאר אהין</button></div>' +
        '<div class="xdt">' + dte('xd1', '📅', XT('אהין', 'Depart'), fd1) + dte('xd2', '📅', XT('צוריק', 'Return'), fd2, XOW) + '</div>' +
        '<button type="button" class="xgo" data-xgo="fl">🔎 זוכן פלייטס</button></div>' +
      '<div class="xp" data-xp="ht"' + (tab === 'ht' ? '' : ' hidden') + '>' +
        '<label class="xf"><i>📍</i><span><small>' + XT('וואו', 'Where') + '</small><input type="search" id="xhw" dir="auto" enterkeyhint="search" value="' + esc(hf.w || '') + '" placeholder="א שטאט (ליידיג = נעבן מיר)"></span></label>' +
        '<div class="xdt">' + dte('xh1', '📅', XT('אריין', 'Check-in'), hd1) + dte('xh2', '📅', XT('ארויס', 'Check-out'), hd2) + '</div>' +
        '<button type="button" class="xgo" data-xgo="ht">🔎 זוכן האטעלן</button><div class="xnote">אלעס אין דער אפ · 🛎️ טאב קען אייך בוקן</div></div>' +
      '<div class="xp" data-xp="dr"' + (tab === 'dr' ? '' : ' hidden') + '>' +
        fld('data-hub="dir"', '📍', XT('וואוהין?', 'Where to?'), '', 'זוכט אן ארט — א וועג פון דא אהין') +
        '<button type="button" class="xgo" data-hub="drive">🚗 פארן · נעוויגעישן</button></div></div>';
    var rec = xRec().filter(function (r) { return r.k === 'fl' ? (r.o && r.d) : !!r.w; }).slice(0, 3);
    if (rec.length) h += '<div class="xsec">🕘 לעצטע סערטשעס</div><div class="xrec">' + rec.map(function (r, i) { return '<button type="button" data-xrec="' + i + '"><i>' + (r.k === 'fl' ? '✈️' : '🏨') + '</i><span>' + (r.k === 'fl' ? esc(xName(r.o)) + ' ← ' + esc(xName(r.d)) : esc(r.w)) + '</span></button>'; }).join('') + '</div>';
    h += '<div class="xsec">מער פאר די רייזע</div><div class="xcats">' + cat('trip', 'c1', '🗓️', 'רייזע-פלאנער', n ? n + ' סטאפס' : 'סטאפס, טאג און צייט') + cat('dir', 'c2', '🧭', 'א וועג', 'פון דא אהין') +
      cat('ho', 'c3', '🏠', 'הכנסת אורחים', 'די נאענטסטע') + cat('wx', 'c4', '🌤️', 'וועטער', 'די גאנצע וואך') + '</div>';
    h += '<button type="button" class="xtab" data-itin="1"><i>🗺️</i><span><b>א פולע רייזע-פלאן פון טאב</b><small>וואוהין און ווען — טאב מאכט דעם פלאן</small></span><em>פרעגט טאב</em></button>';
    h += '<div class="xsec">📍 נאענט צו דא</div><div class="near"><div class="nbs nb5">' + Object.keys(PK).map(function (k) { return '<button type="button" class="nb" data-hpk="' + k + '"><span>' + PK[k].i + '</span>' + PK[k].yi + '</button>'; }).join('') + '</div></div>';
    h += J.nearRow(o.lat, o.lon, me ? '' : '');
    h += '<button class="btn light xdist" type="button" data-hub="dist">📏 ווי ווייט (א ראדיוס)</button></div>';
    J.sheet(h); XREC = rec;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.xhub [data-xv],.xhub [data-xf],.xhub [data-xgo],.xhub [data-xow],.xhub [data-xrec],.xhub [data-xsw]');
    if (!b || b.hasAttribute('data-hub')) return;
    var d = b.dataset;
    if (d.xv) { localStorage.setItem('tv_tab', d.xv); document.querySelectorAll('.xhub [data-xv]').forEach(function (x) { x.classList.toggle('on', x === b); }); document.querySelectorAll('.xhub [data-xp]').forEach(function (p) { p.hidden = p.dataset.xp !== d.xv; }); return; }
    if (d.xow) { XOW = d.xow === '1'; document.querySelectorAll('.xhub [data-xow]').forEach(function (x) { x.classList.toggle('on', x === b); }); var w2 = $('xd2w'); if (w2) w2.hidden = XOW; return; }
    if (d.xsw) { if (!window.TLIST) return; var S = TLIST._S, cur = xFlForm(); S.form = S.form || {}; S.form.o = cur.d; S.form.d = cur.o; if (S.form.o) localStorage.setItem('tl_o', S.form.o); if (S.form.d) localStorage.setItem('tl_d', S.form.d);
      var bs = document.querySelectorAll('.xhub [data-xf] b'); if (bs.length === 2) { var t0 = bs[0].outerHTML; bs[0].outerHTML = bs[1].outerHTML; bs[1].outerHTML = t0; } return; }
    if (d.xf) { xFly(d.xf); return; }
    if (d.xgo === 'fl') { xFly(); return; }
    if (d.xgo === 'ht') { xHotel(); return; }
    if (d.xrec != null) { var r = XREC[+d.xrec]; if (!r) return; if (r.k === 'fl') xFly(null, r); else xHotel(r.w); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'xhw') { e.preventDefault(); xHotel(); } });
  document.addEventListener('search', function (e) { if (e.target && e.target.id === 'xhw' && e.target.value) xHotel(); }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hub]');
    if (b) {
      var k = b.dataset.hub;
      if (k === 'trip') J.openTrip(); else if (k === 'dir') { J.close(); if (window.NAV) NAV.dir(); } else if (k === 'drive') startDrive(); else if (k === 'fly') openFlights(); else if (k === 'tr') openTraffic(); else if (k === 'dist') { J.close(); var d0 = $('dist'); if (d0) d0.click(); }
      else if (k === 'ho') here(function (lat, lon, t) { if (J.openNear) J.openNear('h', lat, lon, t || ''); }); /* v215: the hachnosas orchim list, nearest first, worldwide */
      else here(function (lat, lon, t) { if (k === 'hotel') openHotels(lat, lon, t || ''); else if (k === 'wx') openWeather(lat, lon, t || ''); });
      return;
    }
    b = e.target.closest && e.target.closest('[data-hpk]');
    if (b) { var k2 = b.dataset.hpk; poiOn[k2] = true; var ch = document.querySelector('[data-pk=' + k2 + ']'); if (ch) ch.classList.add('on'); J.close();
      here(function (lat, lon) { var far = km(lat, lon, J.eng.center().lat, J.eng.center().lng) > 3; if (J.eng.zoom() < 12 || far) { J.eng.fly(lon, lat, 14); setTimeout(function () { loadPoi(true); }, 2200); } else loadPoi(true); }); return; }
    if (e.target.closest && e.target.closest('#troff')) { trOn = false; clearInterval(trTimer); J.eng.setTraffic && J.eng.setTraffic(null); var e2 = $('trs'); if (e2) e2.textContent = 'אויסגעמאכט.'; }
  });

  /* ---------- driving mode ---------- */
  /* spoken directions: English only, male voice only (the user's rule); silent when the phone has no male English voice */
  /* v213 (the user Nov 4 7:13 AM "the sound should have three options"): 'all' = every turn with a countdown like Google (2 miles, 1 mile, half a mile, 200 feet, now),
     'alerts' = short: one line right before each turn + warnings, 'mute' = quiet. English, male voice only (as before). */
  function voxMode() { var m = localStorage.getItem('jm_voxm'); if (m === 'all' || m === 'alerts' || m === 'mute') return m; return localStorage.getItem('jm_vox') === '0' ? 'mute' : 'all'; }
  var VOX = { mode: voxMode(), on: true, v: null, said: {} }; VOX.on = VOX.mode !== 'mute';
  function setVox(m) { VOX.mode = m; VOX.on = m !== 'mute'; localStorage.setItem('jm_voxm', m); localStorage.setItem('jm_vox', VOX.on ? '1' : '0'); var b = document.getElementById('dvox'); if (b) b.innerHTML = voxIcon(); if (!VOX.on) { if (window.speechSynthesis) speechSynthesis.cancel(); if (window.YV) YV.stop(); } }
  function voxIcon() { var m = VOX.mode; return '<span class="vi">' + (m === 'all' ? '🔊' : m === 'alerts' ? '🔉' : '🔇') + '</span><small>' + (m === 'all' ? 'אלעס' : m === 'alerts' ? 'קורץ' : 'שטיל') + '</small>'; }
  function pickVoice() {
    if (!window.speechSynthesis) return null; var vs = speechSynthesis.getVoices().filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    var FEM = /female|woman|zira|samantha|victoria|karen|moira|tessa|fiona|susan|allison|ava|kate|serena|veena|hazel|heera|aria|jenny|libby|sonia|natasha|clara|emma|olivia|x-sfg|x-tpc|x-tpf|x-iob|x-iog|x-ioc/i;
    var MALE = /\bmale\b|david|mark|guy|daniel|alex|fred|tom\b|aaron|arthur|gordon|oliver|james|ryan|christopher|eric|x-iol|x-iom|x-tpd|x-rjs|x-gbd|x-gbb|x-gbg/i;
    var m = vs.filter(function (v) { return MALE.test(v.name + ' ' + v.voiceURI) && !FEM.test(v.name + ' ' + v.voiceURI); });
    m.sort(function (a, b) { return (/en-US/i.test(b.lang) ? 1 : 0) - (/en-US/i.test(a.lang) ? 1 : 0); });
    if (m[0]) return m[0];
    /* v214 (the user 9:40 AM: the voice must speak even when the app is in Yiddish): Android names its voices without a gender, so when no voice is marked male we take the phone's English voice (never a voice marked female) */
    var o = vs.filter(function (v) { return !FEM.test(v.name + ' ' + v.voiceURI); }); o.sort(function (a, b) { return ((/en-US/i.test(b.lang) ? 2 : 0) + (b.localService ? 1 : 0)) - ((/en-US/i.test(a.lang) ? 2 : 0) + (a.localService ? 1 : 0)); });
    return o[0] || null;
  }
  if (window.speechSynthesis) { VOX.v = pickVoice(); speechSynthesis.onvoiceschanged = function () { VOX.v = pickVoice(); }; }
  /* v227 (the user Nov 6 2:34 PM, "still English"): on the YIDDISH map the voice is Yoel's recorded clips (yoel.js) — never the phone's English voice.
     say(text, key, clips): clips = Yoel clip ids for this moment; none -> quiet (the screen still shows the text). The English map (MAPEN) keeps the English voice. */
  function yi() { return !window.MAPEN; }
  function say(t, key, clips) {
    if (!VOX.on) return; if (key && VOX.said[key]) return;
    if (yi()) { if (!window.YV || !clips || !clips.length || localStorage.getItem('jm_yoel') === '0') { if (key) VOX.said[key] = 1; return; } if (key) VOX.said[key] = 1; YV.play(clips); return; }
    if (!window.speechSynthesis || !t) return; if (key) VOX.said[key] = 1;
    if (!VOX.v) VOX.v = pickVoice();
    try { var u = new SpeechSynthesisUtterance(t); if (VOX.v) { u.voice = VOX.v; u.lang = VOX.v.lang; } else u.lang = 'en-US'; u.rate = 0.95; /* v227 (the user 3:29 PM): a bit slower, less robotic */ u.volume = Math.max(0.1, Math.min(1, +(localStorage.getItem('jm_vol') || 1)));
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(function () { speechSynthesis.speak(u); }, 120); } else speechSynthesis.speak(u); } catch (e) {}
  }
  function voxBusy() { return (window.YV && YV.busy()) || !!(window.speechSynthesis && speechSynthesis.speaking); }
  function stepClips(s) { return window.YV ? YV.step(s) : []; }
  var EN_T = { 'turn': 'Turn', 'new name': 'Continue', 'depart': 'Head out', 'merge': 'Merge', 'on ramp': 'Take the ramp', 'off ramp': 'Take the exit', 'fork': 'Keep', 'end of road': 'At the end of the road, turn', 'continue': 'Continue', 'roundabout': 'At the roundabout', 'rotary': 'At the roundabout', 'roundabout turn': 'At the roundabout', 'exit roundabout': 'Exit the roundabout', 'exit rotary': 'Exit the roundabout', 'notification': 'Continue' };
  function ordEn(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  function stepEn(s) { /* v205: clearer English, like a professional navigator */
    var m = s.maneuver || {}, md = m.modifier || '', side = md.indexOf('left') >= 0 ? 'left' : md.indexOf('right') >= 0 ? 'right' : '', on = s.name ? ' onto ' + s.name : '';
    if (m.type === 'arrive') return 'You have arrived';
    if (m.type === 'roundabout' || m.type === 'rotary' || m.type === 'roundabout turn') return 'At the roundabout' + (m.exit ? ', take the ' + ordEn(m.exit) + ' exit' : '') + on;
    if (m.type === 'exit roundabout' || m.type === 'exit rotary') return 'Exit the roundabout' + on;
    if (m.type === 'off ramp') return 'Take the exit' + (side ? ' on the ' + side : '') + (s.destinations ? ' toward ' + String(s.destinations).split(/[,;:]/)[0] : on);
    if (m.type === 'on ramp') return 'Take the ramp' + (side ? ' on the ' + side : '') + on;
    if (m.type === 'fork') return 'Keep ' + (side || 'straight') + on;
    if (m.type === 'merge') return 'Merge' + (side ? ' ' + side : '') + on;
    if (md === 'uturn') return 'Make a U-turn' + on;
    if (m.type === 'depart') return 'Head out' + on;
    if (!side) return 'Continue straight' + on;
    if (m.type === 'end of road') return 'At the end of the road, turn ' + side + on;
    if (m.type === 'new name' || m.type === 'continue') return (md.indexOf('slight') === 0 ? 'Bear ' : 'Turn ') + side + on;
    return (md.indexOf('slight') === 0 ? 'Bear ' + side : md.indexOf('sharp') === 0 ? 'Make a sharp ' + side : 'Turn ' + side) + on; }
  function lcf(t) { return String(t).replace(/^./, function (c) { return c.toLowerCase(); }); }
  function nowLine(s) { var t = stepEn(s); return / onto /.test(t) ? t.replace(' onto ', ' now, onto ') : t + ' now'; }
  function ftEn(k) { var m = k * 0.621371; return m < 0.2 ? Math.round(m * 5280 / 50) * 50 + ' feet' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' miles'; }

  var DR = null;
  /* v220 (the user Nov 5: "not showing really everything"): while driving, the map's shops/places, house numbers, transit and far place names are hidden; street names, lights and cameras stay */
  var DCL = /^(poi_|airport|label_(other|village|state|country)|waterway_line_label|water_name)/, dclSaved = null;
  function declutter(on) { var m = J.map; if (!m || !m.getStyle) return; try {
    if (on) { if (dclSaved) return; dclSaved = {}; (m.getStyle().layers || []).forEach(function (l) { if (DCL.test(l.id) || /housenumber/.test(l.id)) { dclSaved[l.id] = m.getLayoutProperty(l.id, 'visibility') || 'visible'; m.setLayoutProperty(l.id, 'visibility', 'none'); } }); }
    else if (dclSaved) { Object.keys(dclSaved).forEach(function (id) { if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', dclSaved[id]); }); dclSaved = null; } } catch (e) {} }
  /* v205 (the user 8:44/8:53/8:54 PM): our own navigation screen. Arrow (in the colour he picks), camera low on the screen, side card with the next turn,
     time / miles / arrival on the right, speed-limit sign always shown (red only when over), his speed small beside it, X to end the route, minimize. */
  var CARC = [['#1c64b8', 'בלוי'], ['#111111', 'שווארץ'], ['#f4f4f4', 'ווייס'], ['#9aa3ad', 'זילבער'], ['#5c636b', 'גרוי'], ['#d0021b', 'רויט'], ['#2b8a3e', 'גרין'], ['#d4a017', 'גאלד']];
  function carCol() { var c = localStorage.getItem('jm_carc'); return CARC.some(function (x) { return x[0] === c; }) ? c : CARC[0][0]; }
  /* v207 (the user 10:3x PM): choose your car — our own simple top-down drawings, in your colour; the arrow stays the default */
  var CARS = [['arrow', 'פייל'], ['sedan', 'קאר'], ['suv', 'עס-יו-וי'], ['minivan', 'מיני-ווען'], ['pickup', 'פיקאפ'], ['van', 'ווען'], ['sprinter', 'ספרינטער'], ['truck', 'טראק'], ['moto', 'מאטארסייקל']];
  function carShape() { var s = localStorage.getItem('jm_cars'); return CARS.some(function (x) { return x[0] === s; }) ? s : 'arrow'; }
  function carSvg(c, shape) { var lt = c === '#f4f4f4' || c === '#d4a017' || c === '#9aa3ad', ed = lt ? '#1d1747' : '#ffffff', gl = '#cfe8ff', sh = shape || carShape();
    var halo = '<circle cx="28" cy="28" r="25" fill="' + c + '" opacity=".14"/>', body = '';
    if (sh === 'arrow') return '<svg class="narr" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">' + halo + '<circle cx="28" cy="28" r="17" fill="none" stroke="' + c + '" stroke-opacity=".45" stroke-width="1.5"/>' +
      '<path d="M28 6 L44 45 L28 36.5 L12 45 Z" fill="' + c + '" stroke="' + ed + '" stroke-width="3.2" stroke-linejoin="round"/><path d="M28 9.5 L28 36.5 L13.8 43.6 Z" fill="#fff" opacity="' + (lt ? '.0' : '.22') + '"/><path d="M28 9.5 L42.2 43.6 L28 36.5 Z" fill="#000" opacity=".16"/></svg>';
    var R = function (x, y, w, h, r, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; };
    var S = ' stroke="' + ed + '" stroke-width="2"';
    if (sh === 'sedan') body = '<rect x="19" y="8" width="18" height="40" rx="8" fill="' + c + '"' + S + '/>' + R(21.5, 16, 13, 7, 2.5, gl) + R(22, 24.5, 12, 11, 2, '#000', '.13') + R(22, 37, 12, 5, 2, gl, '.85');
    else if (sh === 'suv') body = '<rect x="18" y="7" width="20" height="42" rx="5" fill="' + c + '"' + S + '/>' + R(20.5, 14, 15, 7, 2, gl) + R(21, 22.5, 14, 17, 2, '#000', '.13') + '<path d="M22 25h12M22 30h12M22 35h12" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>' + R(21, 41, 14, 5, 1.5, gl, '.85');
    else if (sh === 'minivan') body = '<rect x="18.5" y="6" width="19" height="44" rx="7" fill="' + c + '"' + S + '/>' + R(20.5, 12, 15, 8, 3, gl) + R(21, 21.5, 14, 22, 2, '#000', '.12') + R(19.6, 23, 1.6, 8, .8, gl) + R(34.8, 23, 1.6, 8, .8, gl) + R(21, 44.5, 14, 3.5, 1.5, gl, '.85');
    else if (sh === 'pickup') body = '<rect x="18.5" y="6" width="19" height="25" rx="6" fill="' + c + '"' + S + '/>' + R(20.5, 12, 15, 6.5, 2, gl) + R(21, 19.5, 14, 8, 2, '#000', '.13') + '<rect x="18.5" y="30" width="19" height="20" rx="2" fill="' + c + '"' + S + '/>' + R(21, 32, 14, 16, 1, '#000', '.25');
    else if (sh === 'van') body = '<rect x="18" y="6" width="20" height="44" rx="5" fill="' + c + '"' + S + '/>' + R(20.5, 11, 15, 6.5, 2, gl) + R(20.5, 19, 15, 28, 1.5, '#000', '.1');
    else if (sh === 'sprinter') body = '<rect x="17.5" y="4" width="21" height="48" rx="4" fill="' + c + '"' + S + '/>' + R(20, 8, 16, 6, 2, gl) + R(20, 15.5, 16, 33, 1.5, '#000', '.1') + '<path d="M20 22h16M20 30h16M20 38h16" stroke="#fff" stroke-opacity=".3" stroke-width="1"/>';
    else if (sh === 'truck') body = '<rect x="19" y="3" width="18" height="13" rx="4" fill="' + c + '"' + S + '/>' + R(21, 6, 14, 5, 1.5, gl) + '<rect x="17.5" y="17.5" width="21" height="35" rx="2" fill="#e9ecef"' + S + '/>' + R(19.5, 19.5, 17, 31, 1, c, '.25');
    else if (sh === 'moto') body = '<rect x="26" y="5" width="4" height="9" rx="2" fill="#222"/><rect x="26" y="43" width="4" height="9" rx="2" fill="#222"/><path d="M19 17h18" stroke="' + ed + '" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="28" cy="28" rx="5.5" ry="15" fill="' + c + '"' + S + '/>' + '<circle cx="28" cy="25" r="3.6" fill="#222" opacity=".75"/>';
    return '<svg class="narr" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">' + halo + body + '</svg>'; }
  function carPickHtml() { var cur = carCol(), cs = carShape();
    return '<b>וועלכע קאר?</b><div class="dshp">' + CARS.map(function (x) { return '<button type="button" data-cs="' + x[0] + '" class="' + (x[0] === cs ? 'on' : '') + '">' + carSvg(cur, x[0]) + '<small>' + x[1] + '</small></button>'; }).join('') + '</div>' +
      '<b>קאליר</b><div class="dsw">' + CARC.map(function (x) { return '<button type="button" data-c="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '" style="--c:' + x[0] + '" aria-label="' + x[1] + '"><i></i><small>' + x[1] + '</small></button>'; }).join('') + '</div>'; }
  function carPickClick(e, box) { var b = e.target.closest('[data-c],[data-cs]'); if (!b) return false;
    if (b.dataset.c) { localStorage.setItem('jm_carc', b.dataset.c); var cb = $('dcol'); if (cb) cb.style.setProperty('--c', b.dataset.c); }
    if (b.dataset.cs) localStorage.setItem('jm_cars', b.dataset.cs);
    if (DR && DR.last && J.eng && J.eng.setCar) J.eng.setCar(DR.last.lon, DR.last.lat, DR.hd, carSvg(carCol()));
    box.innerHTML = carPickHtml(); return true; }
  function carPick() {
    var pk = $('dcolp'); if (pk) { pk.remove(); return; } pk = document.createElement('div'); pk.id = 'dcolp'; pk.className = 'dcolp'; pk.innerHTML = carPickHtml();
    pk.addEventListener('click', function (e) { carPickClick(e, pk); });
    $('drive').appendChild(pk);
  }
  var TURN = { 'turn': 'דרייט', 'new name': 'גייט ווייטער', 'depart': 'פארט אוועק', 'arrive': 'אנגעקומען', 'merge': 'גייט אריין', 'on ramp': 'נעמט די ראמפ', 'off ramp': 'נעמט דעם עקזיט', 'fork': 'האלט', 'end of road': 'ביים סוף פון וועג דרייט', 'continue': 'גייט ווייטער', 'roundabout': 'אין ראונדאבאוט', 'rotary': 'אין ראונדאבאוט', 'roundabout turn': 'אין ראונדאבאוט', 'notification': 'גייט ווייטער', 'exit roundabout': 'ארויס פון ראונדאבאוט', 'exit rotary': 'ארויס פון ראונדאבאוט' };
  var MOD = { 'left': 'לינקס', 'right': 'רעכטס', 'sharp left': 'שארף לינקס', 'sharp right': 'שארף רעכטס', 'slight left': 'א ביסל לינקס', 'slight right': 'א ביסל רעכטס', 'straight': 'גלייך', 'uturn': 'יו-טערן' };
  function stepWord(s) { var m = s.maneuver || {}; if (m.type === 'arrive') return 'אנגעקומען'; if (m.type === 'roundabout' || m.type === 'rotary') return 'אין ראונדאבאוט' + (m.exit ? ', נעמט די ' + m.exit + 'טע עקזיט' : ''); var t = TURN[m.type] || 'גייט ווייטער', md = MOD[m.modifier] || ''; if ((m.type === 'new name' || m.type === 'continue') && m.modifier === 'straight') md = ''; return t + (md ? ' ' + md : ''); }
  function stepStreet(s) { var m = s.maneuver || {}; if (m.type === 'arrive') return ''; var n = s.name || s.ref || ''; return n ? J.yi(n, m.location[1], m.location[0]) : ''; }
  function stepText(s) { var w = stepWord(s), n = stepStreet(s); return w + (n ? ' — ' + n : ''); }
  /* turn icon: one arrow drawn our way, turned by the maneuver */
  var ANG = { 'straight': 0, 'slight right': 40, 'right': 90, 'sharp right': 135, 'slight left': -40, 'left': -90, 'sharp left': -135 };
  function turnSvg(s) { var m = s.maneuver || {}, md = m.modifier || 'straight';
    if (m.type === 'arrive') return '<svg viewBox="0 0 48 48" width="44" height="44"><path d="M14 42V7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M15 8h22l-5 7 5 7H15z" fill="#f2c96e"/></svg>';
    if (m.type === 'roundabout' || m.type === 'rotary') return '<svg viewBox="0 0 48 48" width="44" height="44"><circle cx="24" cy="22" r="8" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 44V30" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M30 16l8-8M31 8h7v7" stroke="#f2c96e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (md === 'uturn') return '<svg viewBox="0 0 48 48" width="44" height="44"><path d="M32 44V20a8 8 0 0 0-16 0v12" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M9 26l7 9 7-9" fill="none" stroke="#f2c96e" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var a = ANG[md] || 0; if (m.type === 'merge' || m.type === 'fork' || m.type === 'on ramp' || m.type === 'off ramp') a = md.indexOf('left') >= 0 ? -35 : md.indexOf('right') >= 0 ? 35 : 0;
    return '<svg viewBox="0 0 48 48" width="44" height="44"><path d="M24 45V28" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g transform="rotate(' + a + ' 24 28)"><path d="M24 28V9" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M14 17L24 6l10 11" fill="none" stroke="#f2c96e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'; }
  function parseMax(v, us) { if (!v) return null; v = String(v).split(';')[0].trim(); var m = v.match(/^(\d+)\s*(mph)?$/i); if (!m) return null; var n = +m[1]; if (m[2]) return us ? n : Math.round(n * 1.609); return us ? Math.round(n / 1.609 / 5) * 5 : n; }
  function dist2(k) { if (DR && !DR.us) return k < 1 ? [Math.round(k * 1000 / 10) * 10, 'מעטער'] : [k < 10 ? k.toFixed(1) : Math.round(k), 'ק"מ']; var m = k * 0.621371; return m < 0.15 ? [Math.round(m * 5280 / 50) * 50, 'פיס'] : [m < 10 ? m.toFixed(1) : Math.round(m), 'מייל']; }
  function clock(d) { var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m; }

  /* v213: keep the screen on while driving (⚙️ can turn it off); the phone drops the lock when the app is hidden, so take it again when he comes back */
  function wake() { if (!DR || localStorage.getItem('jm_wake') === '0') return; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (DR) DR.lock = l; else l.release(); }).catch(function () {}); } catch (e) {} }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && DR) wake(); });
  /* v213 (the user 7:11 AM "another box on the page for settings"): ⚙️ right on the driving screen opens the settings over the map */
  function dSettings() { var w = $('dset'); if (w) { w.remove(); return; } if (!window.MORE || !MORE.settingsHtml) return;
    w = document.createElement('div'); w.id = 'dset'; w.className = 'dset'; w.innerHTML = '<div class="dseth"><b>⚙️ סעטינגס</b><button type="button" class="dsetx" aria-label="פארמאכן">✕</button></div><div class="dsetb2">' + MORE.settingsHtml(true) + '</div>';
    w.addEventListener('click', function (e) { if (e.target.closest('.dsetx')) w.remove(); });
    $('drive').appendChild(w); }
  function settingsChanged(k) { if (!DR) return; // route options changed while driving -> new route at once
    if (/^jm_(rpref|avtoll|avhw|avferry|tmode|v[hwl]_)/.test(k)) { DR.route = null; DR.rtAt = 0; DR.force = 1; var c = $('dchk'); if (c) c.textContent = 'רעכנט אויס…'; if (DR.last) onPos({ coords: { latitude: DR.last.lat, longitude: DR.last.lon, speed: DR.sp, heading: DR.hd }, timestamp: Date.now() }); }
    if (k === 'jm_spdb') { var sp = document.querySelector('#drive .dspd'); if (sp) sp.hidden = localStorage.getItem('jm_spdb') === '0'; }
    if (k === 'jm_wake') { if (localStorage.getItem('jm_wake') === '0') { try { DR.lock && DR.lock.release(); } catch (e) {} DR.lock = null; } else wake(); }
    if (k === 'jm_alr') { var on = localStorage.getItem('jm_alr') !== '0'; if (window.ALR) { if (on) ALR.start(); else ALR.stop(); } if (!on) { var we = $('dwarn'); if (we) we.hidden = true; } }
    if (k === 'jm_voxm') setVox(localStorage.getItem('jm_voxm'));
  }
  function tollShow(rt) { var b = $('dtl'); if (!b) return; var n = rt && rt.tolls; if (n == null || localStorage.getItem('jm_tollc') === '0') { b.hidden = true; return; } b.hidden = false; b.classList.toggle('z', !n); $('dtlv').textContent = n ? n : '0'; $('dtlu').textContent = n === 1 ? 'טאול' : 'טאולס'; }
  function trShow(rt) { var e = $('dtr'); if (!e || !window.RT || !RT.trLabel) return; var L = RT.trLabel(rt && rt.tr, !!window.MAPEN); e.className = 'dtr ' + L.k; e.textContent = L.k === 'mix' ? L.a : L.a + (L.b ? ' · ' + L.b : ''); e.title = L.t + (L.s ? ' — ' + L.s : ''); } /* v234 */
  function chkShow() { var c = $('dchk'); if (!c || !DR || !DR.route) return; var d = new Date(DR.route.at); c.textContent = '🔄 ' + clock(d); }
  function startDrive() {
    if (window.YV && !window.MAPEN) YV.unlock(); /* v227: the tap that starts driving lets Yoel speak later */
    J.close(); if (J.hideResults) J.hideResults(); if (J.eng && J.eng.setMarks) J.eng.setMarks('arr', []);
    if (!navigator.geolocation) { J.note('דער טעלעפאן לאזט נישט וויסן וואו מען איז.'); return; }
    var el = $('drive'); if (!el) { el = document.createElement('div'); el.id = 'drive'; document.body.appendChild(el); }
    var hasDest = !!J.dest();
    el.innerHTML = (hasDest ? '<div class="dtop"><div id="dturn" class="dturn"><div class="dti" id="dti"><span class="dspin"></span></div><div class="dtt"><b id="ddist">רעכנט דעם וועג…</b><span id="dstreet"></span></div></div><div id="dthen" class="dthen" hidden></div></div>'
        : '<div class="dtop"><button type="button" id="dturn" class="dwhere"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg><span>וואוהין? אן אדרעס אדער אן ארט…</span><span id="ddist" hidden></span><span id="dstreet" hidden></span></button></div>') +
      '<div id="dside" class="dside"' + (hasDest ? '' : ' hidden') + '><div class="dsv"><b id="dmin">–</b><small id="dminu">מינוט</small><small class="dtr" id="dtr"></small></div><div class="dsv"><b id="dmil">–</b><small id="dmilu">מייל</small></div><div class="dsv eta"><b id="deta">–</b><small>אנקומען</small></div><div class="dsv dtl" id="dtl" hidden><b id="dtlv">–</b><small id="dtlu">טאולס</small></div><div class="dchk" id="dchk"></div></div>' +
      '<div id="dwarn" class="dwarn" hidden></div>' +
      '<div class="dzoom"><button type="button" id="dzi" class="dbtn" aria-label="נענטער">+</button><button type="button" id="dzo" class="dbtn" aria-label="ווייטער">−</button><button type="button" id="drec" class="dbtn gps on" aria-label="GPS — פאלגט מיר"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 1.8v3.6M12 18.6v3.6M1.8 12h3.6M18.6 12h3.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><small>GPS</small></button></div>' +
      '<div class="dtools"><button type="button" id="dsrch" class="dbtn" aria-label="וואוהין"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><button type="button" id="dsetb" class="dbtn dsetb" aria-label="סעטינגס">⚙️</button><button type="button" id="dvox" class="dbtn dvox" aria-label="קול">' + voxIcon() + '</button><button type="button" id="dmini" class="dbtn" aria-label="קלענער / גרעסער">▾</button></div>' +
      '<div id="dnp" class="dnp" hidden></div><div class="dbot"><div class="dsl"><div id="dlim" class="dlim none"><small>ספיד<br>לימיט</small><b id="dlimv">–</b></div><div class="dspd"' + (localStorage.getItem('jm_spdb') === '0' ? ' hidden' : '') + '><b id="dspd">–</b><small id="dunit">מ"ש</small></div></div>' +
      '<button type="button" id="dx" class="dbtn dx" aria-label="ענדיגן דעם וועג">✕</button></div>';
    el.hidden = false; document.body.classList.add('driving'); declutter(true); document.body.classList.toggle('dmini', localStorage.getItem('jm_dmini') === '1');
    DR = { watch: 0, last: null, us: true, lim: { at: 0, lat: 0, lon: 0 }, route: null, si: 0, lock: null, free: false };
    wake();
    $('dx').addEventListener('click', function () { stopDrive(true); }); $('dsetb').addEventListener('click', function () { dSettings(); });
    $('dmini').addEventListener('click', function () { var on = !document.body.classList.contains('dmini'); document.body.classList.toggle('dmini', on); localStorage.setItem('jm_dmini', on ? '1' : '0'); this.textContent = on ? '▴' : '▾'; });
    $('dmini').textContent = document.body.classList.contains('dmini') ? '▴' : '▾';
    $('drec').addEventListener('click', function () { if (!DR) return; DR.free = false; DR.zo = 0; DR.z = null; this.classList.add('on'); if (DR.last) J.follow(DR.last.lon, DR.last.lat, DR.hd, { drive: true, zoom: zoomFor() }); else J.note('ווארט אויף GPS…'); });
    $('dzi').addEventListener('click', function () { if (!DR) return; DR.free = false; $('drec').classList.add('on'); DR.zo = Math.min(3, (DR.zo || 0) + 0.8); DR.z = null; if (DR.last) J.follow(DR.last.lon, DR.last.lat, DR.hd, { drive: true, zoom: zoomFor() }); });
    $('dzo').addEventListener('click', function () { if (!DR) return; DR.free = false; $('drec').classList.add('on'); DR.zo = Math.max(-4, (DR.zo || 0) - 0.8); DR.z = null; if (DR.last) J.follow(DR.last.lon, DR.last.lat, DR.hd, { drive: true, zoom: zoomFor() }); });
    /* v213: the 🚦 (Google) button is gone from the driving screen (the user 7:13 AM: "I don't know what this light is, take it off"); the same Google check is one line in ⚙️ */
    var srch = function () { stopDrive(false); if (window.NAV) NAV.dir(); }; $('dsrch').addEventListener('click', srch); if (!hasDest) $('dturn').addEventListener('click', srch);
    $('dvox').addEventListener('click', function () { var n = VOX.mode === 'all' ? 'alerts' : VOX.mode === 'alerts' ? 'mute' : 'all'; setVox(n); J.note(n === 'all' ? '🔊 זאגט יעדע דריי מיט א קאונטדאון' : n === 'alerts' ? '🔉 נאר קורץ פאר יעדע דריי און ווארנינגס' : '🔇 שטיל'); if (n === 'all') say('Voice on. I will say every turn.'); else if (n === 'alerts') say('Short alerts only.'); });
    VOX.said = {}; if (window.ALR && localStorage.getItem('jm_alr') !== '0') ALR.start();
    if (J.map && J.map.on && !DR.hooked) { var mp = J.map; DR.hooked = 1; if (!startDrive._h) { startDrive._h = 1; var goFree = function () { if (DR && !DR.free) { DR.free = true; var r = $('drec'); if (r) r.classList.remove('on'); if (J.eng && J.eng.unfix) J.eng.unfix(); } };
      mp.on('dragstart', goFree); mp.on('movestart', function (ev) { if (ev && ev.originalEvent) goFree(); }); } }
    /* v214: trip start — remember the place ("you were here"), cache the trip for no-service, the indicator, signs & cameras */
    if (window.HIST && J.dest()) HIST.pending(J.dest()); if (window.OFF) OFF.startDrive(); 
    DR.watch = navigator.geolocation.watchPosition(onPos, function () { if (DR) DR.gerr = 1; var n = $('dstreet'); if (n) n.textContent = 'דער טעלעפאן גיט נישט די לאקעישן. לאזט עס אין די סעטינגס.'; }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 });
  }
  window.addEventListener('online', function () { if (DR && DR.route) { DR.force = 1; DR.route.at = 0; } }); /* v214: service is back -> check the route again right away */
  function stopDrive(endRoute) {
    if (!DR) return; navigator.geolocation.clearWatch(DR.watch); try { DR.lock && DR.lock.release(); } catch (e) {}
    if (window.speechSynthesis) speechSynthesis.cancel();
    DR = null; var el = $('drive'); if (el) el.hidden = true; document.body.classList.remove('driving'); declutter(false); var pk = $('dcolp'); if (pk) pk.remove(); var ds = $('dset'); if (ds) ds.remove();
    if (J.eng && J.eng.setCar) J.eng.setCar(null); if (window.ALR) ALR.stop(); if (window.SIG) SIG.clear(); if (window.OFF) OFF.stopDrive();
    if (J.eng && J.eng.unfollow) J.eng.unfollow();
    if (endRoute) { if (J.setDest) J.setDest(null); if (J.eng && J.eng.setRoute) J.eng.setRoute(null); var rb = $('rbar'); if (rb && !rb.dataset.trip) rb.hidden = true; }
  }
  /* v205 (the user 9:22 PM): auto-zoom — out on a fast road far from the next turn, in when slow, near a turn or arriving; + / − shift it */
  function zoomFor() { var mph = DR.sp != null && isFinite(DR.sp) ? DR.sp * 2.23694 : 0, z = mph < 12 ? 18.3 : mph < 28 ? 17.9 : mph < 42 ? 17.2 : mph < 58 ? 16.5 : 15.9; /* v220 (the user Nov 5: "much more zoomed in"): about one step closer than v215, and the map tilts like a car navigator */
    if (DR.nk != null) { if (DR.nk < 0.25) z = Math.max(z, 18); else if (DR.nk < 0.6) z = Math.max(z, 17.4); }
    if (DR.ak != null && DR.ak < 0.4) z = Math.max(z, 18.2);
    z += DR.zo || 0; z = Math.max(12, Math.min(19, z)); DR.z = DR.z == null ? z : DR.z + (z - DR.z) * 0.35; return Math.round(DR.z * 100) / 100; }
  function remain(p) { /* seconds and km left along the route */
    var st = DR.route.steps, i = Math.min(DR.si, st.length - 1), s = 0, d = 0;
    for (var q = i; q < st.length; q++) { s += st[q].duration; d += st[q].distance; }
    // the step we are on now (the one before the next maneuver): only the part still ahead
    if (i > 0) { var pr = st[i - 1], ml = st[i].maneuver.location, dk = km(p.lat, p.lon, ml[1], ml[0]) * 1000, f = pr.distance > 0 ? Math.min(1, dk / pr.distance) : 0; s += pr.duration * f; d += Math.min(pr.distance, dk); }
    // the steps' own times count from each maneuver, so the step we're on is st[i-1]; remove double count of st[i..] start (OSRM: step i duration = driving from maneuver i to i+1)
    if (DR.route.src === 'o' && window.SIG) s += SIG.extra(d / 1000); /* v214: the backup router does not count lights/stop signs — we add an estimate */
    return { s: s, k: d / 1000 };
  }
  function onPos(pos) {
    if (!DR) return;
    if (DR.gerr) { DR.gerr = 0; }
    var c = pos.coords, p = { lat: c.latitude, lon: c.longitude, t: pos.timestamp || Date.now() }, sp = c.speed;
    if ((sp == null || isNaN(sp)) && DR.last) { var dt = (p.t - DR.last.t) / 1000; if (dt > 0.5) sp = km(DR.last.lat, DR.last.lon, p.lat, p.lon) * 1000 / dt; }
    var tz = (window.ZM && ZM.tzOf(p.lat, p.lon)) || '';
    DR.us = !/^(Europe|Asia|Africa|Australia)\//.test(tz) || /Europe\/London/.test(tz); var uu = localStorage.getItem('jm_units'); if (uu === 'mi') DR.us = true; else if (uu === 'km') DR.us = false;
    var v = sp != null && isFinite(sp) ? (DR.us ? sp * 2.23694 : sp * 3.6) : null;
    var se = $('dspd'); if (se) se.textContent = v == null ? '–' : Math.round(v < 1 ? 0 : v);
    var un = $('dunit'); if (un) un.textContent = DR.us ? 'מ"ש' : 'ק"מ/ש';
    var hd = c.heading; if ((hd == null || !isFinite(hd)) && DR.last && km(DR.last.lat, DR.last.lon, p.lat, p.lon) > 0.008) { var r0 = Math.PI / 180, y0 = Math.sin((p.lon - DR.last.lon) * r0) * Math.cos(p.lat * r0), x0 = Math.cos(DR.last.lat * r0) * Math.sin(p.lat * r0) - Math.sin(DR.last.lat * r0) * Math.cos(p.lat * r0) * Math.cos((p.lon - DR.last.lon) * r0); hd = (Math.atan2(y0, x0) / r0 + 360) % 360; }
    /* v215 (the user: "the car should stay stable, no jumping"): on the route, the car sits ON the road line (GPS drifts a few metres side to side), the heading follows the road and turns smoothly */
    var sn = DR.route && !DR.arr ? snapR(p) : null, pv = p;
    if (sn && sn.d < 0.03) { pv = { lat: sn.pt[1], lon: sn.pt[0], t: p.t }; if (v == null || v > 2) hd = sn.b; }
    if (hd != null && isFinite(hd) && (v == null || v > 3 || (sn && sn.d < 0.03 && v > 1))) DR.hd = DR.hd == null || !isFinite(DR.hd) ? hd : (DR.hd + (((hd - DR.hd) + 540) % 360 - 180) * (Math.abs(((hd - DR.hd) + 540) % 360 - 180) > 100 ? 0.25 : 0.55) + 360) % 360;
    if (sn && sn.d < 0.06 && J.eng && J.eng.setRouteProg) J.eng.setRouteProg(DR.route.geom, sn.i, sn.pt);
    DR.last = p;
    DR.sp = sp; if (!DR.free) J.follow(pv.lon, pv.lat, DR.hd, { drive: true, zoom: localStorage.getItem('jm_az') === '0' ? (16.8 + (DR.zo || 0)) : zoomFor() });
    if (J.eng && J.eng.setCar) J.eng.setCar(pv.lon, pv.lat, DR.hd, carSvg(carCol()));
    if (window.ALR) { ALR.onPos(p, DR.hd, v); var we = $('dwarn'); if (we) we.hidden = true; } /* v220 (the user Nov 5): no 🚧 closure card while driving — closures are only avoided by the route */
    // speed limit: OSM maxspeed of the road you're on, refreshed every ~12 s or 150 m. No limit in OSM -> blank sign (never guessed)
    if (Date.now() - DR.lim.at > 12000 || km(DR.lim.lat, DR.lim.lon, p.lat, p.lon) > 0.15) {
      DR.lim = { at: Date.now(), lat: p.lat, lon: p.lon };
      fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&extratags=1&lat=' + p.lat.toFixed(6) + '&lon=' + p.lon.toFixed(6)).then(function (r) { return r.json(); })
        .then(function (x) { var ms = x && x.category === 'highway' && x.extratags && x.extratags.maxspeed; if (ms) return { elements: [{ tags: { maxspeed: ms } }] };
          if (DR && DR.ovAt && Date.now() - DR.ovAt < 30000) return null; if (DR) DR.ovAt = Date.now();
          return overpass('[out:json][timeout:8];way(around:25,' + p.lat.toFixed(6) + ',' + p.lon.toFixed(6) + ')["highway"]["maxspeed"];out tags 3;', 9000, 2); })
        .then(function (j) {
        if (!DR || !j) return; var w = (j.elements || [])[0], lim = w ? parseMax(w.tags.maxspeed, DR.us) : null;
        var box = $('dlim'); if (!box) return; box.classList.toggle('none', !lim); $('dlimv').textContent = lim || '–'; box.classList.toggle('eu', !DR.us);
        /* v220 (the user Nov 5: "it's talking the whole time, like the speed limit"): say the limit only when it CHANGES — the new number must show twice in a row (no flapping at cross streets), never the first limit of the trip, never because a lookup came back empty */
        if (lim) { if (lim === DR.limCand) DR.limN = (DR.limN || 0) + 1; else { DR.limCand = lim; DR.limN = 1; }
          if (DR.limN >= 2 && lim !== DR.limKnown) { if (DR.limKnown && localStorage.getItem('jm_slv2') === '1') say('Speed limit ' + lim, 'lim' + lim + '_' + Date.now()); DR.limKnown = lim; } }
        DR.limV = lim || DR.limV;
      }).catch(function () {});
    }
    var box2 = $('dlim'); if (box2) box2.classList.toggle('over', !!(DR.limV && v && v > DR.limV + 2));
    // route + next turn
    var dest = J.dest();
    /* v213: route with the options from ⚙️ (Valhalla, fallback OSRM); checked again every 15 minutes (the user 7:11 AM), when he leaves the route, or when he changes an option */
    var stale = DR.route && !DR.arr && Date.now() - DR.route.at > 15 * 60000;
    if (dest && !DR.arr && (!DR.route || DR.route.dest !== dest.lat + ',' + dest.lon || offRoute(p) || stale)) {
      if (!DR.rting && (DR.force || !DR.rtAt || Date.now() - DR.rtAt > 15000)) { DR.rting = 1; DR.rtAt = Date.now(); DR.force = 0;
        var why = !DR.route ? 'new' : (DR.route.dest !== dest.lat + ',' + dest.lon || offRoute(p)) ? 'off' : 'check', oldLeft = DR.route ? remain(p).s : null;
        var go2 = window.RT ? RT.route({ lat: p.lat, lon: p.lon, hd: DR.sp > 3 ? DR.hd : null }, { lat: +dest.lat, lon: +dest.lon }) : Promise.reject(0);
        go2.then(function (rt) { DR && (DR.rting = 0); if (!DR) return; var re = !!DR.route;
            if (why === 'check' && oldLeft != null && rt.s > oldLeft - 120) { DR.route.at = Date.now(); chkShow(); return; } // nothing better: keep the route he's on
            DR.route = { dest: dest.lat + ',' + dest.lon, steps: rt.steps, geom: rt.g, at: Date.now(), tolls: rt.tolls, src: rt.src, av: rt.av || 0, tr: rt.tr }; DR.si = 0; DR.gi = 0; DR.rk = {}; DR.mx = {}; Object.keys(VOX.said).forEach(function (k) { if (!/^lim/.test(k)) delete VOX.said[k]; }); J.eng.setRoute(rt.g); tollShow(rt); chkShow(); if (window.OFF) OFF.saveTrip(DR.route, dest); if (window.SIG) SIG.route(rt.g, DR.route);
            if (!re && !DR.spoke) { DR.spoke = 1; say(startLine(rt, dest), 'go'); }
            if (re && why === 'off' && yi() && Date.now() - (DR.rrAt || 0) > 60000) { DR.rrAt = Date.now(); say(null, 'rr' + DR.rrAt, ['s16']); } /* v227: Yoel says "rerouting" when he left the route (at most once a minute) */
            trShow(rt);
            if (why === 'check' && J.note) J.note('⚡ ' + (window.MAPEN ? 'Faster way found, about ' + Math.round((oldLeft - rt.s) / 60) + ' min' : 'א שנעלערער וועג, בערך ' + Math.round((oldLeft - rt.s) / 60) + ' מינוט')); /* v220: the user wants only turns, ETA, limit changes and cameras spoken */
            if (DR.last) navTick(DR.last, DR.sp); })
          .catch(function () { if (window.OFF) OFF.netBad(); if (DR && !DR.route && window.OFF) { var sv = OFF.loadTrip(dest); if (sv) { DR.rting = 0; DR.route = sv; DR.route.at = Date.now(); DR.si = 0; DR.gi = 0; DR.rk = {}; DR.mx = {}; J.eng.setRoute(sv.geom); tollShow({ tolls: sv.tolls }); trShow(sv); chkShow(); if (window.SIG) SIG.route(sv.geom, DR.route, 1); if (DR.last) navTick(DR.last, DR.sp); return; } }
            if (DR) { DR.rting = 0; if (DR.route && why === 'check') { DR.route.at = Date.now() - 13 * 60000; return; } var n = $('ddist'); if (n && !DR.route) { n.textContent = 'דער וועג-סערווער ענטפערט נישט'; $('dstreet').textContent = 'פרובירט ווייטער…'; } } });
      }
    }
    DR.sp = sp; navTick(p, sp);
    try { if (window.HIST) HIST.onPos(p, dest); if (window.OFF) OFF.tick(p, c.accuracy); if (window.SIG) SIG.tick(p, DR.hd, VOX.mode, say); } catch (e) {}
  }
  /* v215 (the user: trip start like a real GPS): "Going to X, about N minutes". English only; a Yiddish name is not read by an English voice, so then the street name. Traffic words only when real reports changed the route. */
  function startLine(rt, dest) { var n = (dest && dest.n) || '', st = rt.steps || [], nm = '';
    if (n && /[A-Za-z]/.test(n) && !/[\u0590-\u05FF]/.test(n)) nm = n.split(',')[0];
    else { for (var i = st.length - 1; i >= 0; i--) { var x = st[i].name || ''; if (x && /[A-Za-z]/.test(x) && !/[\u0590-\u05FF]/.test(x)) { nm = x; break; } } }
    var m = Math.max(1, Math.round((rt.s || 0) / 60)), t = m < 60 ? m + (m === 1 ? ' minute' : ' minutes') : Math.floor(m / 60) + (m < 120 ? ' hour' : ' hours') + (m % 60 ? ' and ' + (m % 60) + ' minutes' : '');
    var at = new Date(Date.now() + (rt.s || 0) * 1000), ah = at.getHours() % 12 || 12, am = at.getMinutes();
    /* v220: the user wants the trip length AND the arrival time at the start, nothing else */
    return (nm ? 'Going to ' + nm : 'Starting the trip') + '. About ' + t + '. You should arrive around ' + ah + ':' + (am < 10 ? '0' : '') + am + '.'; }
  /* v215 (the user: "it should stop and say you have arrived"): stop guiding, a ⭐ where you are, a short sound (⚙️), and the drive closes by itself after 20 seconds */
  function chime() { if (localStorage.getItem('jm_arrsnd') === '0') return; try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; var ac = new C(), vol = Math.max(0.1, Math.min(1, +(localStorage.getItem('jm_vol') || 1))) * 0.25;
      [[784, 0], [988, 0.16], [1175, 0.32]].forEach(function (n) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0, ac.currentTime + n[1]); g.gain.linearRampToValueAtTime(vol, ac.currentTime + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + n[1] + 0.45); o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + n[1]); o.stop(ac.currentTime + n[1] + 0.5); });
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 1500); } catch (e) {} }
  function arrived() { var dest = J.dest(); if (!DR || !dest) return; DR.arr = 1; chime(); if (VOX.mode !== 'mute') say('You have arrived', 'arrived', ['s17']);
    if (J.eng && J.eng.setMarks) J.eng.setMarks('arr', [{ lat: +dest.lat, lon: +dest.lon, i: '⭐', cls: 'arrm' }], function () {});
    if (J.eng && J.eng.setRouteProg) J.eng.setRouteProg(null);
    var tp = document.querySelector('#drive .dtop'); if (tp) tp.innerHTML = '<div class="darr"><span class="darrs">⭐</span><div><b>' + (window.MAPEN ? 'You have arrived' : 'איר זענט אנגעקומען') + '</b>' + (dest.n ? '<small dir="auto">' + esc(dest.n) + '</small>' : '') + '</div><button type="button" class="darrx">' + (window.MAPEN ? 'Done' : 'פארטיג') + '</button></div>';
    var bx = tp && tp.querySelector('.darrx'); if (bx) bx.addEventListener('click', function () { stopDrive(true); });
    var sd = $('dside'); if (sd) sd.hidden = true; clearTimeout(DR.arrT); DR.arrT = setTimeout(function () { if (DR && DR.arr) stopDrive(true); }, 20000); }
  /* v215: the nearest point on the route line, looking a little behind and ahead of where we were (km, segment index, bearing) */
  function snapR(p) { var g = DR.route && DR.route.geom; if (!g || g.length < 2) return null; var i0 = Math.max(0, (DR.gi || 0) - 4), i1 = Math.min(g.length - 1, (DR.gi || 0) + 80), best = null, cl = Math.cos(p.lat * Math.PI / 180);
    for (var i = i0; i < i1; i++) { var a = g[i], b = g[i + 1], ax = (a[0] - p.lon) * cl, ay = a[1] - p.lat, bx = (b[0] - p.lon) * cl, by = b[1] - p.lat, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
      var qx = a[0] + (b[0] - a[0]) * t, qy = a[1] + (b[1] - a[1]) * t, d = km(p.lat, p.lon, qy, qx); if (!best || d < best.d - 0.002) best = { d: d, i: i, pt: [qx, qy], a: a, b: b }; }
    if (!best && (DR.gi || 0) > 0) { DR.gi = 0; return snapR(p); } if (!best) return null;
    if (best.d > 0.08 && (DR.gi || 0) > 0) { var sv = DR.gi; DR.gi = 0; var r2 = snapR(p); if (r2 && r2.d < best.d) return r2; DR.gi = sv; }
    DR.gi = best.i; var r0 = Math.PI / 180, a2 = best.a, b2 = best.b, y0 = Math.sin((b2[0] - a2[0]) * r0) * Math.cos(b2[1] * r0), x0 = Math.cos(a2[1] * r0) * Math.sin(b2[1] * r0) - Math.sin(a2[1] * r0) * Math.cos(b2[1] * r0) * Math.cos((b2[0] - a2[0]) * r0);
    best.b = (Math.atan2(y0, x0) / r0 + 360) % 360; return best; }
  function navTick(p, sp) {
    if (!DR || (DR.route && DR.arr)) return;
    if (DR.route) {
      var st = DR.route.steps;
      var best = DR.si, bd2 = 1e9; for (var k = DR.si; k < Math.min(st.length, DR.si + 6); k++) { var ml = st[k].maneuver.location, dd = km(p.lat, p.lon, ml[1], ml[0]); if (dd < bd2) { bd2 = dd; best = k; } }
      /* v227: a short step can be passed between two GPS fixes before its "now" line was said (seen in the 320px drive test at 14 m/s) — say it at the corner then */
      if (best === DR.si && bd2 < 0.03 && VOX.mode !== 'mute' && !VOX.said['n' + best] && st[best] && st[best].maneuver.type !== 'depart' && st[best].maneuver.type !== 'arrive' && best + 1 < st.length) say(nowLine(st[best]), 'n' + best, stepClips(st[best]));
      if (best >= DR.si && bd2 < 0.03) DR.si = best + 1 < st.length ? best + 1 : best; else if (DR.si === 0 && st.length > 1) DR.si = 1;
      var nx = st[Math.min(DR.si, st.length - 1)], ml2 = nx.maneuver.location, dk = km(p.lat, p.lon, ml2[1], ml2[0]);
      var d1 = dist2(dk), ti = $('dti'); if (ti && ti.dataset.si !== String(DR.si)) { ti.innerHTML = turnSvg(nx); ti.dataset.si = DR.si; }
      $('ddist').textContent = d1[0] + ' ' + d1[1]; $('dstreet').innerHTML = '<b>' + esc(stepWord(nx)) + '</b>' + (stepStreet(nx) ? ' <bdi>' + esc(stepStreet(nx)) + '</bdi>' : '');
      var nn = st[DR.si + 1], th = $('dthen'); if (th) { var close2 = nn && nx.maneuver.type !== 'arrive' && nx.distance < 250; th.hidden = !close2; if (close2) th.innerHTML = 'דערנאך <span class="thi">' + turnSvg(nn) + '</span>'; }
      /* v213 spoken turns. 'all' (like Google): in 2 miles · in 1 mile · in half a mile · in 200 feet (a quarter mile on fast roads) · now.
         'alerts': only the short line right before the turn. 'mute': nothing. Each line once per turn, only if the turn was still farther than that when we got there. */
      var mps = sp != null && isFinite(sp) ? sp : 10, nowK = Math.max(0.03, Math.min(0.12, mps * 3.5 / 1000)), low = nx.maneuver.type === 'arrive' ? 'You have arrived' : lcf(stepEn(nx));
      if (VOX.mode !== 'mute') {
        DR.mx = DR.mx || {}; DR.mx[DR.si] = Math.max(DR.mx[DR.si] || 0, dk); var far = DR.mx[DR.si];
        if (nx.maneuver.type === 'arrive') { if (dk < 0.04) {} else if (VOX.mode === 'all' && dk < 0.4 && far > 0.5) say('Your destination is ahead', 'd' + DR.si, (function (md) { md = md || ''; return md.indexOf('right') >= 0 ? ['dest_right'] : md.indexOf('left') >= 0 ? ['dest_left'] : []; })(nx.maneuver.modifier)); }
        else if (VOX.mode === 'alerts') { var nearA = Math.max(0.12, Math.min(0.4, mps * 12 / 1000)); if (dk < nearA) say(stepEn(nx), 'n' + DR.si, stepClips(nx)); }
        else {
          var CD = DR.us ? [[1.609, 'In 1 mile, '], [0.805, 'In half a mile, '], mps > 18 ? [0.402, 'In a quarter mile, '] : [0.061, 'In 200 feet, ']]
                         : [[1, 'In 1 kilometer, '], [0.5, 'In 500 meters, '], mps > 18 ? [0.3, 'In 300 meters, '] : [0.1, 'In 100 meters, ']];
          if (dk < nowK) say(nowLine(nx), 'n' + DR.si, stepClips(nx));
          else for (var ci = CD.length - 1; ci >= 0; ci--) { var th = CD[ci][0]; if (dk <= th + 0.04 && dk > nowK + 0.02 && far > th + 0.1) { if (!VOX.said['c' + ci + '_' + DR.si]) { for (var cj = 0; cj < ci; cj++) VOX.said['c' + cj + '_' + DR.si] = 1; say(CD[ci][1] + low, 'c' + ci + '_' + DR.si, (function (dc, sc) { return dc && sc.length ? [dc].concat(sc) : []; })(window.YV && YV.dist(th, DR.us), nx.maneuver.type === 'arrive' ? ((nx.maneuver.modifier || '').indexOf('right') >= 0 ? ['dest_right'] : (nx.maneuver.modifier || '').indexOf('left') >= 0 ? ['dest_left'] : []) : stepClips(nx))); } break; } }
          if (DR.si <= 1 && !VOX.said['f' + DR.si] && far < 0.2 && dk > nowK + 0.05) say(stepEn(nx), 'f' + DR.si, stepClips(nx)); // first turn right after the start
        }
      }
      var R = remain(p), e2 = new Date(Date.now() + R.s * 1000), dm = dist2(R.k); DR.nk = nx.maneuver.type === 'arrive' ? null : dk; DR.ak = R.k;
      var mn = Math.max(1, Math.round(R.s / 60)); $('dmin').textContent = mn < 60 ? mn : Math.floor(mn / 60) + ':' + String(mn % 60).padStart(2, '0'); $('dminu').textContent = mn < 60 ? 'מינוט' : 'שעה';
      $('dmil').textContent = dm[1] === 'פיס' || dm[1] === 'מעטער' ? (DR.us ? (R.k * 0.621371).toFixed(1) : R.k.toFixed(1)) : dm[0]; $('dmilu').textContent = DR.us ? 'מייל' : 'ק"מ';
      $('deta').textContent = clock(e2); var sd = $('dside'); if (sd) sd.hidden = false;
      if (nx.maneuver.type === 'arrive' && dk < 0.04 && !DR.arr) arrived();
    }
  }
  function offRoute(p) { /* v227: distance to the route LINE, not only to its points — on highways the route's points can be ~900 m apart (BQE),
       so the old point check thought he left the route in the middle of a long straight piece and rerouted for nothing */
    if (!DR.route) return false; var g = DR.route.geom, best = 1e9, cx = 111.32 * Math.cos(p.lat * Math.PI / 180), cy = 110.54;
    if (!g || !g.length) return false; if (g.length === 1) return km(p.lat, p.lon, g[0][1], g[0][0]) > 0.12;
    for (var i = 0; i < g.length - 1; i++) { var ax = (g[i][0] - p.lon) * cx, ay = (g[i][1] - p.lat) * cy, bx = (g[i + 1][0] - p.lon) * cx, by = (g[i + 1][1] - p.lat) * cy, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy,
        f = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0, ex = ax + f * dx, ey = ay + f * dy, d = Math.sqrt(ex * ex + ey * ey); if (d < best) { best = d; if (best < 0.05) break; } }
    return best > 0.12;
  }

  poiChips();
  (function hook() { if (!J.eng) { setTimeout(hook, 400); return; } J.eng.onMove(function () { if (!anyPoi()) return; clearTimeout(poiTimer); poiTimer = setTimeout(function () { loadPoi(false); }, 700); }); })();
  window.TRV = { busy: voxBusy, openHub: openHub, openWeather: openWeather, openFlights: openFlights, openHotels: openHotels, openTraffic: openTraffic, startDrive: startDrive, stopDrive: stopDrive, say: say, driving: function () { return !!DR; }, carPickHtml: carPickHtml, carPickClick: carPickClick, carSvg: carSvg, voxOn: function (v) { if (v != null) setVox(v ? 'all' : 'mute'); return VOX.on; }, voxMode: function (m) { if (m) setVox(m); return VOX.mode; }, settingsChanged: settingsChanged, dSettings: dSettings, follow: function () { var b = $('drec'); if (b) b.click(); }, _dr: function () { return DR; }, loadPoi: loadPoi, poiOn: poiOn };
})();
