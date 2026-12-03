/* v215 boxes.js — the user Nov 4 12:23 PM: the map opens with 3 boxes — (1) the REAL MAP, (2) TRAVEL, (3) HISTORY (maps across time).
   Also: Chabad houses on the map (N, real OpenStreetMap data only), hotels shown INSIDE the app in Yiddish with a "book it for me" request to Tab
   (no prices, no booking sites), and "ask Tab for a full itinerary". Ask buttons open WhatsApp to Tab with the text filled in, like the app's other ask buttons. */
(function () {
  var J = window.JM; if (!J) return;
  var EN = !!window.MAPEN, $ = function (id) { return document.getElementById(id); }, D = './data/';
  var TAB_WA = 'https://wa.me/12512765320?text=';
  function T(yi, en) { return EN ? en : yi; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  function askTab(text) { window.open(TAB_WA + encodeURIComponent(text), '_blank', 'noopener'); }
  function arr(right) { return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="' + (right ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7') + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function yrs(y) { var a = y[0], b = y[1], s = function (n) { return n > 3760 ? n - 3760 : 3761 - n; }, bce = b <= 3760, mix = a <= 3760 && b > 3760;
    var heb = T('יאר ', 'Year ') + '<bdi dir="ltr">' + a + ' – ' + b + '</bdi>';
    var sec = mix ? '<bdi dir="ltr">' + s(a) + ' BCE – ' + s(b) + ' CE</bdi>' : '<bdi dir="ltr">' + s(a) + ' – ' + s(b) + '</bdi>' + (bce ? T(' פאר למספרם', ' BCE') : T(' למספרם', ' CE'));
    return heb + '<br>' + sec; }

  /* ---------- the start screen: 3 boxes ---------- */
  var st = $('start');
  if (st) st.addEventListener('click', function (e) { var b = e.target.closest('[data-st]'); if (!b) return; if (b.dataset.st === 'hist') { e.stopPropagation(); if (J.plain) J.plain(true); st.hidden = true; TL.open(); } }, true);

  /* ---------- HISTORY: the world across time, with a timeline slider ---------- */
  var TL = { data: null, i: 0, on: false };
  function tlLoad() { if (TL.data) return Promise.resolve(TL.data); return fetch(D + 'timeline.json?v=215').then(function (r) { return r.json(); }).then(function (j) { TL.data = j.eras; return TL.data; }); }
  function tlDraw() { var E = TL.data[TL.i], p = $('tlp'); if (!p) return;
    p.querySelector('.tlt').innerHTML = '<b>' + esc(T(E.yi, E.en)) + '</b><small>' + yrs(E.y) + '</small>';
    p.querySelector('.tlx').textContent = T(E.tx_yi, E.tx_en);
    p.querySelector('.tlpl').innerHTML = E.pl.length ? E.pl.map(function (x, k) { return '<button type="button" class="tlpb" data-tlp="' + k + '">📍 ' + esc(T(x.yi, x.en)) + '</button>'; }).join('') : '<span class="tlno">' + T('קיין זיכערע ערטער — נאר וואס די תורה זאגט.', 'No certain places — only what the Torah tells.') + '</span>';
    var r = $('tlr'); if (r && +r.value !== TL.i) r.value = TL.i; $('tlprev').disabled = TL.i === 0; $('tlnext').disabled = TL.i === TL.data.length - 1;
    if (J.eng && J.eng.setMarks) J.eng.setMarks('tl', E.pl.map(function (x) { return { lat: x.lat, lon: x.lon, i: '📜', cls: 'tlm', r: x }; }), tlCard);
    if (E.pl.length && J.map) { var w = 180, s = 90, ea = -180, n = -90; E.pl.forEach(function (x) { w = Math.min(w, x.lon); ea = Math.max(ea, x.lon); s = Math.min(s, x.lat); n = Math.max(n, x.lat); });
      var pad = { top: 70, bottom: Math.round(window.innerHeight * 0.48), left: 40, right: 40 };
      /* fit all the places of this time between the top and the panel (own math: web-mercator, works the same on the globe) */
      var W = window.innerWidth - 80, Hh = Math.max(120, window.innerHeight - pad.top - pad.bottom), my = function (la) { var r = la * Math.PI / 180; return Math.log(Math.tan(Math.PI / 4 + r / 2)); };
      var dx = Math.max(0.02, ea - w) / 360, dy = Math.max(0.0002, (my(n) - my(s)) / (2 * Math.PI)), z = Math.min(9, Math.log2(Math.min(W / (dx * 512), Hh / (dy * 512))));
      if (E.pl.length === 1) z = 8;
      var cy = (my(n) + my(s)) / 2, clat = Math.atan(Math.sinh(cy)) * 180 / Math.PI;
      J.map.flyTo({ center: [(w + ea) / 2, clat], zoom: Math.max(1.5, z - 0.6), padding: pad, bearing: 0, pitch: 0, speed: 1.3, essential: true }); }
    else if (J.map) J.map.flyTo({ center: [35.2, 31.8], zoom: 2.2, padding: { top: 0, bottom: Math.round(window.innerHeight * 0.4), left: 0, right: 0 }, speed: 1.2, essential: true }); }
  function tlCard(x) { var h = '<span class="cat" style="--c:#8a5a00">📜 ' + T('היסטאריע', 'History') + '</span><h2>' + esc(T(x.yi, x.en)) + '</h2>' + (x.note_yi ? '<div class="sub">' + esc(T(x.note_yi, x.note_en)) + '</div>' : '') +
      '<div class="src">' + T('ארט לויט', 'Location from') + ' <a href="https://www.wikidata.org/wiki/' + esc(x.wd) + '" target="_blank" rel="noopener">Wikidata ' + esc(x.wd) + ' ↗</a></div>';
    J.sheet(h); }
  /* calm history map: today's pins (kosher, shuls, clusters…) are hidden while the timeline is open, and come back after */
  function calm(on) { var m = J.map; if (!m || !m.getStyle) return; try { var keep = { yi: 1, openmaptiles: 1, ne2_shaded: 1 };
      m.getStyle().layers.forEach(function (l) { if (!l.source || keep[l.source] || /^yi-/.test(l.id)) return; if (on) { var v = m.getLayoutProperty(l.id, 'visibility') || 'visible'; if (v !== 'none') { TL.hid = TL.hid || []; TL.hid.push(l.id); m.setLayoutProperty(l.id, 'visibility', 'none'); } } });
      if (!on) { (TL.hid || []).forEach(function (id) { if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', 'visible'); }); TL.hid = []; } } catch (e) {}
    document.querySelectorAll('.maplibregl-marker:not(.tlm)').forEach(function (el) { if (el.classList.contains('tlm')) return; el.style.visibility = on ? 'hidden' : ''; }); }
  TL.open = function () { tlLoad().then(function () { TL.on = true; document.body.classList.add('tlmode'); calm(true); var p = $('tlp');
      if (!p) { p = document.createElement('div'); p.id = 'tlp'; p.className = 'tlp'; p.innerHTML = '<div class="tlh"><button type="button" class="tlclose" aria-label="' + T('צוריק', 'Back') + '">✕</button><span class="tlt"></span></div>' +
          '<div class="tlbar"><button type="button" id="tlprev" aria-label="' + T('פריער', 'Earlier') + '">' + arr(!EN) + '</button><input type="range" id="tlr" min="0" max="' + (TL.data.length - 1) + '" step="1" value="0" aria-label="' + T('צייט', 'Time') + '"><button type="button" id="tlnext" aria-label="' + T('שפעטער', 'Later') + '">' + arr(EN) + '</button></div>' +
          '<div class="tlends"><span>' + T('אדם הראשון', 'Adam') + '</span><span>' + T('היינט', 'Today') + '</span></div><div class="tlx"></div><div class="tlpl"></div>';
        document.body.appendChild(p);
        $('tlr').addEventListener('input', function () { TL.i = +this.value; tlDraw(); });
        $('tlprev').addEventListener('click', function () { if (TL.i > 0) { TL.i--; tlDraw(); } });
        $('tlnext').addEventListener('click', function () { if (TL.i < TL.data.length - 1) { TL.i++; tlDraw(); } });
        p.querySelector('.tlclose').addEventListener('click', TL.close);
        p.addEventListener('click', function (e) { var b = e.target.closest('[data-tlp]'); if (!b) return; var x = TL.data[TL.i].pl[+b.dataset.tlp]; if (J.map) J.map.flyTo({ center: [x.lon, x.lat], zoom: 12, padding: { top: 60, bottom: Math.round(window.innerHeight * 0.48), left: 0, right: 0 }, essential: true }); tlCard(x); }); }
      p.hidden = false; tlDraw(); }).catch(function () { J.note(T('מ\'קען נישט לאדן די היסטאריע. פרובירט נאכאמאל.', 'Could not load the history. Try again.')); if (st) st.hidden = false; }); };
  TL.close = function () { TL.on = false; document.body.classList.remove('tlmode'); calm(false); var p = $('tlp'); if (p) p.hidden = true; if (J.eng && J.eng.setMarks) J.eng.setMarks('tl', []); J.close(); if (window.NAV && NAV.start) NAV.start(); };
  window.TL = TL;

  /* ---------- CHABAD HOUSES (the user 2:58 PM): real OpenStreetMap data only ---------- */
  var CB = { rows: null, on: localStorage.getItem('jm_chabad') === '1' };
  function cbLoad() { if (CB.rows) return Promise.resolve(CB.rows); return fetch(D + 'chabad.json?v=215').then(function (r) { return r.json(); }).then(function (j) { CB.rows = j.rows; return CB.rows; }); }
  function cbDraw() { var map = J.map; if (!map || !map.getSource) return; if (!map.isStyleLoaded || !map.isStyleLoaded()) { setTimeout(cbDraw, 600); return; }
    var fc = { type: 'FeatureCollection', features: CB.on && CB.rows ? CB.rows.map(function (r, i) { return { type: 'Feature', properties: { i: i, n: r[2] }, geometry: { type: 'Point', coordinates: [r[1], r[0]] } }; }) : [] };
    if (!map.getSource('chabad')) { map.addSource('chabad', { type: 'geojson', data: fc });
      map.addLayer({ id: 'chabad', type: 'circle', source: 'chabad', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 3.5, 10, 7, 15, 10], 'circle-color': '#1864ab', 'circle-stroke-width': 2, 'circle-stroke-color': '#ffd43b' } });
      map.addLayer({ id: 'chabad-l', type: 'symbol', source: 'chabad', minzoom: 12, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-optional': true }, paint: { 'text-color': '#1864ab', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } });
      map.on('click', 'chabad', function (e) { var f = e.features && e.features[0]; if (f) cbCard(CB.rows[f.properties.i]); }); }
    else map.getSource('chabad').setData(fc); }
  function cbCard(r) { var h = '<span class="cat" style="--c:#1864ab">🕍 ' + T('בית חב"ד', 'Chabad house') + '</span><h2 dir="auto">' + esc(r[2]) + '</h2>' + (r[3] ? '<div class="sub" dir="auto">' + esc(r[3]) + '</div>' : '');
    if (r[4] || r[5]) h += '<div class="row"><span class="k">' + T('אדרעס', 'Address') + '</span><span class="v" dir="auto">' + esc([r[4], r[5]].filter(Boolean).join(', ')) + '</span></div>';
    if (r[6]) h += '<div class="row"><span class="k">' + T('טעלעפאן', 'Phone') + '</span><span class="v"><a href="tel:' + esc(r[6].replace(/[^+\d]/g, '')) + '" dir="ltr">' + esc(r[6]) + '</a></span></div>';
    if (r[7]) h += '<div class="row"><span class="k">' + T('וועבסייט', 'Website') + '</span><span class="v"><a href="' + esc(/^https?:/.test(r[7]) ? r[7] : 'https://' + r[7]) + '" target="_blank" rel="noopener" dir="ltr">' + esc(r[7].replace(/^https?:\/\//, '').slice(0, 40)) + '</a></span></div>';
    h += '<button type="button" class="btn go" data-cbgo="' + r[0] + ',' + r[1] + ',' + esc(r[2]) + '">🚗 ' + T('פארן אהין', 'Drive there') + '</button>';
    h += '<div class="src">' + T('מקור', 'Source') + ': <a href="https://www.openstreetmap.org/' + ({ n: 'node', w: 'way', r: 'relation' }[r[8][0]]) + '/' + r[8].slice(1) + '" target="_blank" rel="noopener">OpenStreetMap ↗</a> · ' + T('נאר וואס איז אויף דער מעפ; נישט יעדער בית חב"ד איז דארט.', 'only what is mapped; not every Chabad house is there.') + '</div>';
    J.sheet(h); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cbgo]'); if (!b) return; var a = b.dataset.cbgo.split(','); if (J.setDest) J.setDest({ lat: +a[0], lon: +a[1], n: a.slice(2).join(',') }); J.close(); if (window.TRV) TRV.startDrive(); });
  function cbSet(on) { CB.on = on; localStorage.setItem('jm_chabad', on ? '1' : '0'); var c = $('cbchip'); if (c) c.classList.toggle('on', on); if (on) cbLoad().then(function () { cbDraw(); if (J.eng && J.eng.zoom && J.eng.zoom() > 6) { var n = CB.rows.filter(function (r) { var b = J.eng.bounds(); return r[0] > b.s && r[0] < b.n && r[1] > b.w && r[1] < b.e; }).length; J.note(n ? '🕍 ' + n + T(' בתי חב"ד אויף דעם סקרין', ' Chabad houses on screen') : T('🕍 קיין בית חב"ד דא אויף דער מעפ — זומט ארויס', '🕍 none on screen — zoom out')); } }).catch(function () {}); else cbDraw(); }
  (function chip() { var ch = $('chips'); if (!ch) return; var b = document.createElement('button'); b.type = 'button'; b.id = 'cbchip'; b.className = 'chip' + (CB.on ? ' on' : ''); b.style.setProperty('--c', '#1864ab'); b.innerHTML = '<span class="ci">🕍</span>' + T('בתי חב"ד', 'Chabad');
    var after = ch.querySelector('[data-c=s]'); if (after && after.nextSibling) ch.insertBefore(b, after.nextSibling); else ch.appendChild(b);
    b.addEventListener('click', function (e) { e.stopPropagation(); cbSet(!CB.on); }); if (CB.on) { var w = function () { if (J.map && J.map.isStyleLoaded && J.map.isStyleLoaded()) cbSet(true); else setTimeout(w, 700); }; w(); } })();
  window.CHABAD = { set: cbSet, rows: function () { return CB.rows; }, load: cbLoad };

  /* ---------- TRAVEL: hotels inside the app (Yiddish page) + "book it for me" + "ask Tab for a full itinerary" ---------- */
  var OV = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter'];
  /* the free OpenStreetMap servers are sometimes busy: each one gets ~15 s, then the next one */
  function ov(q, i) { i = i || 0; var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 15000);
    return fetch(OV[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ac ? ac.signal : undefined }).then(function (r) { clearTimeout(tm); if (!r.ok) throw 0; return r.json(); })
      .catch(function (e) { clearTimeout(tm); if (i + 1 < OV.length) return new Promise(function (res) { setTimeout(res, i ? 800 : 300); }).then(function () { return ov(q, i + 1); }); throw e; }); }
  var KIND = { hotel: ['🏨', 'האטעל', 'Hotel'], motel: ['🛏️', 'מאטעל', 'Motel'], guest_house: ['🏠', 'געסט-הויז', 'Guest house'], hostel: ['🛏️', 'האסטעל', 'Hostel'], apartment: ['🏢', 'דירה צו רענטן', 'Apartment'] };
  var HT = { list: [] };
  function hotels(lat, lon, where) {
    J.sheet('<span class="cat" style="--c:#7b2cbf">🏨 ' + T('האטעלן', 'Hotels') + '</span><h2>' + T('האטעלן נעבן', 'Hotels near') + ' ' + esc(where || T('דא', 'here')) + '</h2><div class="hload"><span class="dspin"></span> ' + T('זוכט…', 'Searching…') + '</div>');
    nomH(lat, lon).catch(function () { var q = '[out:json][timeout:25];nwr(around:3500,' + lat.toFixed(5) + ',' + lon.toFixed(5) + ')["tourism"~"^(hotel|motel|guest_house|hostel|apartment)$"]["name"];out center tags 80;';
      return ov(q).then(function (j) { return (j.elements || []).map(function (e) { var t = e.tags || {}, la = e.lat != null ? e.lat : e.center && e.center.lat, lo = e.lon != null ? e.lon : e.center && e.center.lon; return la == null ? null : { n: t.name, en: t['name:en'], k: t.tourism, stars: t.stars, t: t, lat: la, lon: lo, id: e.type + '/' + e.id }; }).filter(Boolean); }); })
    .then(function (L) { L.forEach(function (x) { x.d = km(lat, lon, x.lat, x.lon); });
      L.sort(function (a, b) { return a.d - b.d; }); HT.list = L; HT.where = where;
      var h = '<span class="cat" style="--c:#7b2cbf">🏨 ' + T('האטעלן', 'Hotels') + '</span><h2>' + L.length + ' ' + T('ערטער צו שלאפן נעבן', 'places to stay near') + ' ' + esc(where || T('דא', 'here')) + '</h2>';
      h += '<div class="warn">ℹ️ ' + T('אלעס דא אין דער אפ, פון אפן-סטריט-מעפ. קיין פרייזן — דריקט "בוקט עס פאר מיר" און טאב טשעקט די ביליגסטע פרייז און פרעגט אייך פאר\'ן בוקן. כשר\'ע ערטער: 🏠 הכנסת אורחים.', 'All inside the app, from OpenStreetMap. No prices — tap "book it for me" and Tab checks the cheapest price and asks you before booking. Kosher stays: 🏠 Hachnosas Orchim.') + '</div>';
      h += L.slice(0, 40).map(function (x, i) { var K = KIND[x.k] || KIND.hotel; return '<button type="button" class="r htr" data-hti="' + i + '"><b dir="auto">' + K[0] + ' ' + esc(x.n) + '</b><small>' + T(K[1], K[2]) + (x.stars ? ' · ' + '⭐'.repeat(Math.min(5, parseInt(x.stars, 10) || 0)) : '') + ' · ' + (x.d < 1 ? Math.round(x.d * 1000) + ' ' + T('מעטער', 'm') : x.d.toFixed(1) + ' ' + T('ק"מ', 'km')) + '</small></button>'; }).join('') || '<div class="empty">' + T('קיין האטעלן נישט געפונען אויף דער מעפ דא.', 'No hotels on the map here.') + '</div>';
      J.sheet(h); if (J.eng && J.eng.setMarks) J.eng.setMarks('ht', L.slice(0, 40).map(function (x, i) { return { lat: x.lat, lon: x.lon, i: '🏨', cls: 'htm', r: i }; }), hotelPage);
    }).catch(function () { J.sheet('<h2>🏨</h2><div class="empty">' + T('די האטעל-ליסט ענטפערט נישט יעצט. פרובירט נאכאמאל אין א מינוט.', 'The hotel list is not answering now. Try again in a minute.') + '</div>'); });
  }
  /* OpenStreetMap's own search (Nominatim): hotels, hostels, motels, guest houses in a box around the place — one request (their rule: max 1 a second) */
  function nomH(lat, lon) { var d = 0.032, dn = d / Math.cos(lat * Math.PI / 180), u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=50&extratags=1&addressdetails=1&accept-language=en&q=hotel&viewbox=' + [(lon - dn).toFixed(4), (lat + d).toFixed(4), (lon + dn).toFixed(4), (lat - d).toFixed(4)].join(',');
    return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) { if (!Array.isArray(a)) throw 0;
      var L = a.filter(function (x) { return x.category === 'tourism' && /^(hotel|motel|guest_house|hostel|apartment)$/.test(x.type) && x.name; }).map(function (x) { var ad = x.address || {}, t = Object.assign({}, x.extratags || {});
        t['addr:housenumber'] = ad.house_number; t['addr:street'] = ad.road; t['addr:city'] = ad.city || ad.town || ad.village || ad.suburb; t['addr:postcode'] = ad.postcode;
        return { n: x.name, en: '', k: x.type, stars: t.stars, t: t, lat: +x.lat, lon: +x.lon, id: x.osm_type + '/' + x.osm_id }; });
      if (!L.length && !a.length) throw 0; return L; }); }
  function usImg(lat, lon) { if (lat < 24.3 || lat > 49.5 || lon < -125 || lon > -66.8) return ''; var z = 16, n = Math.pow(2, z), fx = (lon + 180) / 360 * n, r = lat * Math.PI / 180, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n;
    return '<div class="htimg" style="background-image:url(https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/' + z + '/' + Math.floor(fy) + '/' + Math.floor(fx) + ')"><i>' + T('פון אויבן · USGS', 'from above · USGS') + '</i></div>'; }
  function hotelPage(i) { var x = HT.list[i]; if (!x) return; var t = x.t, K = KIND[x.k] || KIND.hotel;
    var addr = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city'], t['addr:postcode']].filter(Boolean).join(', ');
    var h = '<span class="cat" style="--c:#7b2cbf">' + K[0] + ' ' + T(K[1], K[2]) + '</span><h2 dir="auto">' + esc(x.n) + '</h2>' + (x.en && x.en !== x.n ? '<div class="sub" dir="auto">' + esc(x.en) + '</div>' : '');
    h += usImg(x.lat, x.lon);
    if (x.stars) h += '<div class="row"><span class="k">' + T('שטערן', 'Stars') + '</span><span class="v">' + '⭐'.repeat(Math.min(5, parseInt(x.stars, 10) || 0)) + '</span></div>';
    if (addr) h += '<div class="row"><span class="k">' + T('אדרעס', 'Address') + '</span><span class="v" dir="auto">' + esc(addr) + '</span></div>';
    if (t.rooms) h += '<div class="row"><span class="k">' + T('צימערן', 'Rooms') + '</span><span class="v">' + esc(t.rooms) + '</span></div>';
    if (t.wheelchair === 'yes') h += '<div class="row"><span class="k">♿</span><span class="v">' + T('מען קען אריין מיט א ווילטשעיר', 'wheelchair access') + '</span></div>';
    h += '<button type="button" class="btn go" data-htbook="' + i + '">🛎️ ' + T('בוקט עס פאר מיר', 'Book it for me') + '</button>';
    h += '<button type="button" class="btn light" data-htmap="' + i + '" style="margin-top:8px">📍 ' + T('ווייזן אויף דער מעפ', 'Show on the map') + '</button>';
    if (J.nearRow) h += J.nearRow(x.lat, x.lon, x.n);
    h += '<div class="src">' + T('מקור', 'Source') + ': <a href="https://www.openstreetmap.org/' + esc(x.id) + '" target="_blank" rel="noopener">OpenStreetMap ↗</a></div>';
    J.sheet(h); }
  function bookForm(i) { var x = HT.list[i]; if (!x) return; var d0 = new Date(Date.now() + 864e5), d1 = new Date(Date.now() + 2 * 864e5), ymd = function (d) { return d.toISOString().slice(0, 10); };
    J.sheet('<span class="cat" style="--c:#7b2cbf">🛎️ ' + T('בוקט עס פאר מיר', 'Book it for me') + '</span><h2 dir="auto">' + esc(x.n) + '</h2><form id="hbf" class="tf">' +
      '<div class="two"><label>' + T('אריין', 'Check in') + '<input type="date" name="d1" value="' + ymd(d0) + '"></label><label>' + T('ארויס', 'Check out') + '<input type="date" name="d2" value="' + ymd(d1) + '"></label></div>' +
      '<div class="two"><label>' + T('גרויסע', 'Adults') + '<input type="number" name="a" min="1" max="20" value="2"></label><label>' + T('קינדער', 'Children') + '<input type="number" name="c" min="0" max="20" value="0"></label></div>' +
      '<label>' + T('צימערן', 'Rooms') + '<input type="number" name="r" min="1" max="10" value="1"></label><label>' + T('נאך עפעס? (למשל: נאענט צו שול, קיין טרעפ)', 'Anything else?') + '<input name="n" dir="auto"></label>' +
      '<button class="btn go" type="submit">📩 ' + T('שיקן צו טאב', 'Send to Tab') + '</button></form><div class="src">' + T('עס עפנט וואטסעפ צו טאב מיט אלעס אויסגעפילט. טאב טשעקט די ביליגסטע פרייז אויף אלע וועבסייטס און פרעגט אייך "יא" פאר\'ן בוקן. קיין געלט גייט נישט ארויס אן אייער יא.', 'Opens WhatsApp to Tab with everything filled in. Tab checks the cheapest price and asks your yes before booking. No money is spent without your yes.') + '</div>');
    $('hbf').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target, t = x.t, addr = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', ');
      askTab('שלום טאב! זייט אזוי גוט בוקט פאר מיר: ' + x.n + (addr ? ' (' + addr + ')' : '') + (HT.where ? ', ' + HT.where : '') + '. https://www.openstreetmap.org/' + x.id + '\nאריין: ' + f.d1.value + ' · ארויס: ' + f.d2.value + '\n' + f.a.value + ' גרויסע, ' + f.c.value + ' קינדער, ' + f.r.value + ' צימער' + (f.n.value ? '\n' + f.n.value : '') + '\nטשעקט די ביליגסטע פרייז און פרעגט מיך פאר\'ן בוקן.'); }); }
  document.addEventListener('click', function (e) { if (!e.target.closest) return; var b = e.target.closest('[data-hti]'); if (b) { hotelPage(+b.dataset.hti); return; }
    b = e.target.closest('[data-htbook]'); if (b) { bookForm(+b.dataset.htbook); return; }
    b = e.target.closest('[data-htmap]'); if (b) { var x = HT.list[+b.dataset.htmap]; if (x) { J.close(); J.eng.fly(x.lon, x.lat, 16.5); } return; }
    b = e.target.closest('[data-itin]'); if (b) { itinForm(); return; } });
  function itinForm() { var stops = (J.trip && J.trip()) || [], d0 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    J.sheet('<span class="cat" style="--c:#e8590c">🗺️ ' + T('א פולע טריפ-פלאן פון טאב', 'A full itinerary from Tab') + '</span><h2>' + T('וואו פארט איר?', 'Where are you going?') + '</h2><form id="itf" class="tf">' +
      '<label>' + T('וואוהין', 'Where') + '<input name="w" dir="auto" required value="' + esc(stops.map(function (s) { return s.n; }).filter(Boolean).join(', ')) + '"></label>' +
      '<div class="two"><label>' + T('פון', 'From') + '<input type="date" name="d1" value="' + d0 + '"></label><label>' + T('ביז', 'To') + '<input type="date" name="d2"></label></div>' +
      '<div class="two"><label>' + T('גרויסע', 'Adults') + '<input type="number" name="a" min="1" value="2"></label><label>' + T('קינדער', 'Children') + '<input type="number" name="c" min="0" value="0"></label></div>' +
      '<label>' + T('וואס דארפט איר? (שלאפן, כשר עסן, שול, מקוה, פליגער, קאר…)', 'What do you need?') + '<input name="n" dir="auto"></label>' +
      '<button class="btn go" type="submit">📩 ' + T('פרעגן טאב', 'Ask Tab') + '</button></form><div class="src">' + T('טאב מאכט א פולן פלאן: וואו צו שלאפן, כשר עסן, שולן, מקוואות, זמנים, פליגער — און פרעגט אייך פאר יעדע בוקינג.', 'Tab makes a full plan and asks you before any booking.') + '</div>');
    $('itf').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target;
      askTab('שלום טאב! מאכט מיר א פולן טריפ-פלאן.\nוואוהין: ' + f.w.value + '\nפון ' + f.d1.value + (f.d2.value ? ' ביז ' + f.d2.value : '') + '\n' + f.a.value + ' גרויסע, ' + f.c.value + ' קינדער' + (f.n.value ? '\nאיך דארף: ' + f.n.value : '') + '\nכשר, נעבן א שול. פרעגט מיך פאר יעדע בוקינג.'); }); }

  /* ---------- search: "kosher food near me", "shul", "מקוה נאענט", "chabad near me" (the user: search anything, English + Yiddish) ---------- */
  var INT = [['f', /^(food|eat|eating|essen|עסן|צו עסן|takeout|take ?out|pizza|פיצא)$/i], ['m', /^(restaurants?|רעסטאראנ\S*|ריסטוראנט\S*)$/i], ['g', /^(grocer(y|ies)|supermarkets?|גראסערי\S*|גראסעריס)$/i], ['b', /^(baker(y|ies)|בעקעריי\S*|בעקערי\S*)$/i],
    ['s', /^(shuls?|synagogues?|minyan\S*|daven\S*|שול|שולן|מנין|מנינים|בית ?מדרש|ביהמ"ד|בתי ?מדרשים)$/i], ['k', /^(mikv\S*|mikveh\S*|מקווה|מקוואות)$/i], ['h', /^(hachnas\S* ?orchim|הכנסת ?אורחים)$/i], ['z', /^(kever|kivrei ?tzadikim|קבר|קברים|קברי ?צדיקים|ציון)$/i],
    ['chabad', /^(chabad( houses?)?|בית ?חב"ד|בתי ?חב"ד|חב"ד|חבד)$/i], ['hotel', /^(hotels?|motels?|האטעל\S*|מאטעל\S*)$/i]];
  var NEAR = /\b(near ?me|nearby|around ?me|close ?to ?me|near ?here|around ?here)\b|נאענט( צו)?( מיר| דא)?|לעבן מיר|ביי מיר|ארום מיר/gi, FILL = /^(kosher|a|the|find|any|best|open|כשר(ע|ן)?|א|די|דער|וואו|ווו|איז|ס'איז|עפעס)$/i;
  function intent(q) { var near = NEAR.test(q); NEAR.lastIndex = 0; var t = q.replace(NEAR, ' ').replace(/[?!.,]/g, ' ').trim().split(/\s+/).filter(function (w) { return w && !FILL.test(w); }).join(' ');
    if (!t && near) return 'f'; for (var i = 0; i < INT.length; i++) if (INT[i][1].test(t)) return INT[i][0]; return null; }
  function hereP(cb) { var me = J.myPos && J.myPos(); if (me) return cb(me.lat, me.lon, '');
    var fb = function () { var e = J.eng; if (e && e.zoom() >= 5) { var c = e.center(); cb(c.lat, c.lng, ''); } else cb(40.7081, -73.9571, 'וויליאמסבורג'); };
    if (J.getPos) J.getPos().then(function (p) { cb(p.lat, p.lon, ''); }, fb); else fb(); }
  function chabadNear(lat, lon) { cbLoad().then(function (R) { cbSet(true); var L = R.map(function (r, i) { return { r: r, d: km(lat, lon, r[0], r[1]) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 25);
      J.sheet('<span class="cat" style="--c:#1864ab">🕍 ' + T('בתי חב"ד', 'Chabad houses') + '</span><h2>' + T('די נאענטסטע', 'Nearest') + '</h2>' + L.map(function (x, i) { return '<button type="button" class="r" data-cbi="' + R.indexOf(x.r) + '"><b dir="auto">' + esc(x.r[2]) + '</b><small>' + esc([x.r[5], x.d < 10 ? x.d.toFixed(1) + ' ' + T('ק"מ', 'km') : Math.round(x.d) + ' ' + T('ק"מ', 'km')].filter(Boolean).join(' · ')) + '</small></button>'; }).join('') + '<div class="src">OpenStreetMap</div>'); }); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cbi]'); if (!b) return; var r = CB.rows[+b.dataset.cbi]; if (!r) return; J.close(); J.eng.fly(r[1], r[0], 15); setTimeout(function () { cbCard(r); }, 900); });
  var sf = $('sform');
  if (sf) sf.addEventListener('submit', function (e) { var q = ($('q') || {}).value || '', k = intent(q.trim()); if (!k) return; e.preventDefault(); e.stopImmediatePropagation(); if (J.hideResults) J.hideResults(); try { document.activeElement.blur(); } catch (x) {}
    /* the typing search runs ~160 ms after the last key and would close our list — so we start just after it */
    setTimeout(function () { if (J.hideResults) J.hideResults(); hereP(function (lat, lon, t) { if (J.hideResults) J.hideResults(); if (k === 'chabad') chabadNear(lat, lon); else if (k === 'hotel') hotels(lat, lon, t); else if (J.openNear) J.openNear(k, lat, lon, t); }); }, 450); }, true);
  window.SEARCHI = intent;
  window.BOXES = { HT: HT, nomH: nomH, ov: ov, hotels: hotels, hotelPage: hotelPage, itin: itinForm, askTab: askTab };
})();
