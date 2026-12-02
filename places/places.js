/* Shtetl · places module (shuls + mikvaos) — self-contained.
   window.ShtetlPlaces.render(container, mode, opts)
   mode: 'shul' | 'mikveh_men' | 'mikveh_women'
   opts: { lang:'yi'|'en', lat, lon, onBack, units:'mi'|'km', mapsLink:true }
   Data: OpenStreetMap via Overpass (cached 1 day per rounded box). Map: Leaflet (local copy) + OSM tiles. */
(function () {
  'use strict';
  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    if (!s) { var all = document.getElementsByTagName('script'); for (var i = all.length - 1; i >= 0; i--) if (/places\.js/.test(all[i].src)) { s = all[i].src; break; } }
    return s ? s.replace(/[^\/]*$/, '') : '/places/';
  })();
  var OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
  var CACHE_PREFIX = 'shtetlPlaces:v1:';
  var CACHE_TTL = 24 * 3600 * 1000;
  var MAX_SHOW = 200;
  var LADDER = [5, 25, 100];           // km radius steps for "nearest"
  var MIN_RESULTS = 5;

  var T = {
    yi: {
      shul: 'שולן', mikveh_men: 'מקוואות פאר מענער', mikveh_women: 'מקוואות פאר פרויען',
      chip_shul: '🕍 שולן', chip_men: '💧 מענער', chip_women: '💧 פרויען',
      back: '→ צוריק', nearest: 'די נאענטסטע', search: 'זוכן', ph: 'שטאט, געגנט אדער אדרעס…',
      whereami: '📍 וואו בין איך', list: 'ליסט', map: 'מעפ', area: '🔄 זוכן דא אין דער געגנט',
      loading: 'זוכט… ביטע ווארט א רגע', loading2: 'זוכט נאך (צווייטער סערווער)…',
      err: 'דער סערווער ענטפערט נישט יעצט.', retry: '↻ פרובירט נאכאמאל',
      none: 'גארנישט געפונען אין דער געגנט.', showmap: '🗺️ ווייזן אויף דער מעפ', gmaps: 'Google Maps ↗',
      unknown: '? נישט באקאנט', men: 'מענער', women: 'פרויען', both: 'מענער און פרויען', keilim: 'מקוה כלים',
      unnamedShul: 'שול', unnamedMikveh: 'מקוה', shulWord: 'שול', mikvehWord: 'מקוה',
      around: 'ארום', nearYou: 'ארום אייך', me: 'דא בין איך', found: 'געפונען', mi: 'מייל', km: 'ק״מ',
      geoerr: 'מ׳קען נישט געפינען וואו איר זענט. מאכט אן "Location" פאר Chrome און פרובירט נאכאמאל.',
      geobusy: 'געפינט וואו איר זענט…', noplace: 'דער ארט איז נישט געפונען. פרובירט שרייבן אנדערש.',
      pick: 'וועלכן ארט מיינט איר?', zoomin: 'זומט אריין נענטער צו זוכן דא.',
      src: 'אינפא פון OpenStreetMap — נישט יעדע שול/מקוה איז דארט.',
      mnote: 'ביי ס׳רוב מקוואות שטייט נישט אויף דער מעפ אויב ס׳איז פאר מענער אדער פרויען — ביי די שטייט "? נישט באקאנט".',
      more: 'ווייזט די ערשטע', ofTotal: 'פון',
      updating: 'מ׳לאדט פון ניי פונעם סערווער…',
      seed: 'דער סערווער איז יעצט ביזי — מ׳ווייזט די געסעיווטע ליסט.'
    },
    en: {
      shul: 'Shuls', mikveh_men: "Men's mikvaos", mikveh_women: "Women's mikvaos",
      chip_shul: '🕍 Shuls', chip_men: '💧 Men', chip_women: '💧 Women',
      back: '← Back', nearest: 'Nearest', search: 'Search', ph: 'City, area or address…',
      whereami: '📍 Where am I', list: 'List', map: 'Map', area: '🔄 Search this area',
      loading: 'Searching… one moment', loading2: 'Still searching (second server)…',
      err: 'The map server is not answering right now.', retry: '↻ Try again',
      none: 'Nothing found in this area.', showmap: '🗺️ Show on map', gmaps: 'Google Maps ↗',
      unknown: '? not specified', men: 'men', women: 'women', both: 'men & women', keilim: 'keilim mikveh',
      unnamedShul: 'Shul', unnamedMikveh: 'Mikveh', shulWord: 'Shul', mikvehWord: 'Mikveh',
      around: 'Around', nearYou: 'around you', me: 'You are here', found: 'found', mi: 'mi', km: 'km',
      geoerr: 'Could not get your location. Allow "Location" for Chrome and try again.',
      geobusy: 'Finding your location…', noplace: 'Place not found. Try another spelling.',
      pick: 'Which place did you mean?', zoomin: 'Zoom in closer to search here.',
      src: 'Data from OpenStreetMap — not every shul/mikveh is listed.',
      mnote: 'Most mikvaos on the map do not say if they are for men or women — those are marked "? not specified".',
      more: 'Showing the first', ofTotal: 'of',
      updating: 'Updating from the map server…',
      seed: 'The map server is busy — showing the saved list.'
    }
  };

  /* ---------- helpers ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hav(a, b, c, d) { var R = 6371, p = Math.PI / 180; var x = Math.pow(Math.sin((c - a) * p / 2), 2) + Math.cos(a * p) * Math.cos(c * p) * Math.pow(Math.sin((d - b) * p / 2), 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  function boxAround(lat, lon, km) { var dl = km / 111.32, dn = km / (111.32 * Math.max(0.15, Math.cos(lat * Math.PI / 180))); return { s: lat - dl, w: lon - dn, n: lat + dl, e: lon + dn }; }
  function loadCss(href) { if (document.querySelector('link[href="' + href + '"]')) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  var leafletP = null;
  function loadLeaflet() {
    loadCss(BASE + 'leaflet/leaflet.css');
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (leafletP) return leafletP;
    leafletP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = BASE + 'leaflet/leaflet.js'; s.onload = function () { res(window.L); }; s.onerror = function () { leafletP = null; rej(new Error('leaflet')); }; document.head.appendChild(s); });
    return leafletP;
  }

  /* ---------- cache ---------- */
  function cacheGet(k) { try { var v = JSON.parse(localStorage.getItem(CACHE_PREFIX + k) || 'null'); if (v && Date.now() - v.t < CACHE_TTL) return v.d; } catch (e) {} return null; }
  function cachePut(k, d) {
    var val = JSON.stringify({ t: Date.now(), d: d });
    for (var tries = 0; tries < 2; tries++) {
      try { localStorage.setItem(CACHE_PREFIX + k, val); return; } catch (e) { cachePrune(true); }
    }
  }
  function cachePrune(all) {
    try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(CACHE_PREFIX) === 0) ks.push(k); }
      ks.forEach(function (k) { try { var v = JSON.parse(localStorage.getItem(k)); if (all || !v || Date.now() - v.t > CACHE_TTL) localStorage.removeItem(k); } catch (e) { localStorage.removeItem(k); } }); } catch (e) {}
  }

  /* ---------- Overpass ---------- */
  var MIKV_RE = /mikv|mikw|mikva|mikve|mickv|מקוה|מקווה|מקוואות|מקואות/i;
  function rnd(x, step) { return (Math.round(x / step) * step).toFixed(3); }
  function query(box) {
    var b = '(' + [box.s, box.w, box.n, box.e].map(function (x) { return x.toFixed(5); }).join(',') + ')';
    return '[out:json][timeout:25];(' +
      'nwr["amenity"="place_of_worship"]["religion"="jewish"]' + b + ';' +
      'nwr["building"="synagogue"]' + b + ';' +
      'nwr["amenity"="mikveh"]' + b + ';' +
      'nwr["religion"="jewish"]["name"~"mikv|mikw|מקו",i]' + b + ';' +
      ');out center tags 600;';
  }
  function slim(e) {
    var lat = e.lat != null ? e.lat : e.center && e.center.lat, lon = e.lon != null ? e.lon : e.center && e.center.lon;
    if (lat == null || lon == null) return null;
    var t = e.tags || {}, keep = {};
    ['name', 'name:en', 'name:he', 'name:yi', 'alt_name', 'description', 'amenity', 'building', 'religion', 'denomination', 'male', 'female', 'gender', 'mikveh:gender', 'mikveh:for', 'unisex',
      'addr:housenumber', 'addr:street', 'addr:city', 'addr:postcode', 'phone', 'contact:phone', 'website', 'opening_hours'].forEach(function (k) { if (t[k]) keep[k] = t[k]; });
    return { id: e.type[0] + e.id, lat: +lat.toFixed(6), lon: +lon.toFixed(6), t: keep };
  }
  // Built-in snapshot of key Jewish areas (places/seed.json, from OSM) — used instantly when present and as a fallback when Overpass is down.
  var seedP = null;
  function loadSeed() {
    if (!seedP) seedP = fetch(BASE + 'seed.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return seedP;
  }
  function seedFor(box) {
    return loadSeed().then(function (sd) {
      if (!sd || !sd.areas) return null;
      var hit = false, seen = {}, out = [];
      Object.keys(sd.areas).forEach(function (k) {
        var a = sd.areas[k], b = a.box; // [s,w,n,e]
        if (b[0] > box.n || b[2] < box.s || b[1] > box.e || b[3] < box.w) return;
        hit = true;
        a.items.forEach(function (it) { if (!seen[it.id] && it.lat >= box.s && it.lat <= box.n && it.lon >= box.w && it.lon <= box.e) { seen[it.id] = 1; out.push(it); } });
      });
      return hit ? out : null;
    });
  }
  var PLAN = [[0, 0], [1, 0], [0, 2500], [2, 0], [0, 6000]]; // [mirror index, wait ms before]
  function fetchBox(box, onSlow) {
    // round the box outward so nearby searches share a cache key (≈0.01°)
    var st = 0.01, rb = { s: Math.floor(box.s / st) * st, w: Math.floor(box.w / st) * st, n: Math.ceil(box.n / st) * st, e: Math.ceil(box.e / st) * st };
    var key = [rb.s, rb.w, rb.n, rb.e].map(function (x) { return x.toFixed(2); }).join(',');
    var hit = cacheGet(key); if (hit) return Promise.resolve({ items: hit, cached: true });
    var q = query(rb), i = 0, t0 = Date.now();
    function attempt() {
      if (i >= PLAN.length || Date.now() - t0 > 50000) return Promise.reject(new Error('overpass'));
      var step = PLAN[i++], url = OVERPASS[step[0]];
      if (i > 1 && onSlow) onSlow();
      return new Promise(function (r) { setTimeout(r, step[1]); }).then(function () {
        var ctl = window.AbortController ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctl) ctl.abort(); }, Math.max(8000, Math.min(30000, 60000 - (Date.now() - t0))));
        return fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl ? ctl.signal : undefined })
          .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
          .then(function (j) {
            clearTimeout(timer);
            if (j.remark && /runtime error|timed out|out of memory/i.test(j.remark) && !(j.elements || []).length) throw new Error(j.remark);
            var seen = {}, out = [];
            (j.elements || []).forEach(function (e) { var s = slim(e); if (s && !seen[s.id]) { seen[s.id] = 1; out.push(s); } });
            cachePut(key, out);
            return { items: out, cached: false };
          })
          .catch(function () { clearTimeout(timer); return attempt(); });
      });
    }
    return attempt().catch(function (err) {
      return seedFor(rb).then(function (s) { if (s) return { items: s, cached: true, seed: true }; throw err; });
    });
  }

  /* ---------- classification ---------- */
  function txt(t) { return [t.name, t['name:en'], t['name:he'], t['name:yi'], t.alt_name, t.description].filter(Boolean).join(' | '); }
  function isMikveh(t) { return t.amenity === 'mikveh' || t.building === 'mikveh' || MIKV_RE.test(txt(t)); }
  function isShul(t) { return !isMikveh(t) && ((t.amenity === 'place_of_worship' && t.religion === 'jewish') || t.building === 'synagogue'); }
  function yes(v) { return /^(yes|only|designated|true|1)$/i.test(String(v || '')); }
  function no(v) { return /^(no|false|0)$/i.test(String(v || '')); }
  // returns {g:'m'|'f'|'both'|'unknown'|'keilim', why:'tag'|'name'|''}
  function mikvehGender(t) {
    var s = txt(t);
    if (/keil|kelim|keilim|כלים/i.test(s)) return { g: 'keilim', why: 'name' };
    var g = String(t.gender || t['mikveh:gender'] || t['mikveh:for'] || '').toLowerCase();
    if (/^(male|men|man|boys)$/.test(g)) return { g: 'm', why: 'tag' };
    if (/^(female|women|woman|ladies)$/.test(g)) return { g: 'f', why: 'tag' };
    if (/^(unisex|mixed|both)$/.test(g) || yes(t.unisex)) return { g: 'both', why: 'tag' };
    var m = yes(t.male), f = yes(t.female);
    if (m && f) return { g: 'both', why: 'tag' };
    if (m || (f === false && no(t.female) && !no(t.male))) return { g: 'm', why: 'tag' };
    if (f || (no(t.male) && !no(t.female))) return { g: 'f', why: 'tag' };
    var men = /\b(men|men's|mens|male|gents|gentlemen)\b/i.test(s) || /מענער|אנשים|גברים|מאנסביל/.test(s);
    var wom = /\b(women|women's|womens|ladies|female)\b/i.test(s) || /נשים|פרויען|פרויען|טהרת/.test(s);
    if (men && wom) return { g: 'both', why: 'name' };
    if (men) return { g: 'm', why: 'name' };
    if (wom) return { g: 'f', why: 'name' };
    return { g: 'unknown', why: '' };
  }
  function filterMode(items, mode) {
    var out = [];
    items.forEach(function (it) {
      var t = it.t;
      if (mode === 'shul') { if (isShul(t)) out.push(it); return; }
      if (!isMikveh(t)) return;
      var gi = mikvehGender(t); it.g = gi.g; it.gwhy = gi.why;
      if (mode === 'mikveh_men' && gi.g !== 'f') out.push(it);
      if (mode === 'mikveh_women' && gi.g !== 'm') out.push(it);
    });
    return out;
  }
  function addr(t) { var a = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '); var c = t['addr:city']; return [a, c].filter(Boolean).join(', '); }
  function dispName(t, mode, L, lang) {
    var n = lang === 'yi' ? (t['name:yi'] || t.name || t['name:he'] || t['name:en']) : (t['name:en'] || t.name || t['name:yi'] || t['name:he']);
    if (n) return n;
    var a = addr(t);
    if (a) return (mode === 'shul' ? L.shulWord : L.mikvehWord) + ' · ' + a;
    return mode === 'shul' ? L.unnamedShul : L.unnamedMikveh;
  }

  /* ---------- UI ---------- */
  function render(container, mode, opts) {
    opts = opts || {};
    if (opts.overpass && opts.overpass.length) OVERPASS = opts.overpass.concat(OVERPASS).slice(0, 3);
    var lang = opts.lang === 'en' ? 'en' : 'yi', L = T[lang];
    var units = opts.units || 'mi';
    var mapsLink = opts.mapsLink !== false;
    // opts.extra: hand-checked places [{id,name,lat,lon,kind:'shul'|'mikveh',g:'m'|'f'|'both',addr}] merged into the OSM data
    var extra = (opts.extra || []).map(function (x, i) {
      var t = { name: x.name, 'addr:street': x.addr || '' };
      if (x.kind === 'mikveh') { t.amenity = 'mikveh'; if (x.g === 'm') t.gender = 'male'; if (x.g === 'f') t.gender = 'female'; if (x.g === 'both') t.unisex = 'yes'; }
      else { t.amenity = 'place_of_worship'; t.religion = 'jewish'; }
      return { id: 'x' + (x.id || i), lat: +x.lat, lon: +x.lon, t: t };
    });
    if (!/^(shul|mikveh_men|mikveh_women)$/.test(mode)) mode = 'shul';
    loadCss(BASE + 'places.css');
    loadCss(BASE + 'leaflet/leaflet.css');
    cachePrune(false);

    var st = {
      mode: mode, view: 'list',
      center: { lat: +opts.lat || 40.7081, lon: +opts.lon || -73.9571, label: opts.label || '' },
      me: null, items: [], shown: [], map: null, layer: null, meLayer: null, lineLayer: null, prog: false, busy: 0, lastLoad: null
    };
    try { var saved = JSON.parse(localStorage.getItem('shtetlPlaces:last') || 'null'); if (saved && opts.lat == null) st.center = saved; } catch (e) {}

    container.innerHTML = '';
    var root = el('div', 'sp-root'); root.setAttribute('dir', lang === 'yi' ? 'rtl' : 'ltr'); root.lang = lang === 'yi' ? 'yi' : 'en';
    container.appendChild(root);

    // header
    var head = el('div', 'sp-head'); if (opts.embedded) head.hidden = true;
    if (opts.onBack && !opts.embedded) { var bb = el('button', 'sp-back', L.back); bb.type = 'button'; bb.onclick = function () { destroy(); opts.onBack(); }; head.appendChild(bb); }
    var title = el('h2', 'sp-title'); head.appendChild(title);
    root.appendChild(head);

    // mode chips
    var chips = el('div', 'sp-chips');
    [['shul', L.chip_shul], ['mikveh_men', L.chip_men], ['mikveh_women', L.chip_women]].forEach(function (c) {
      var b = el('button', 'sp-chip', c[1]); b.type = 'button'; b.dataset.mode = c[0];
      b.onclick = function () { if (st.mode !== c[0]) { st.mode = c[0]; paintMode(); applyFilter(); } };
      chips.appendChild(b);
    });
    root.appendChild(chips);

    // search
    var form = el('form', 'sp-search'); form.setAttribute('role', 'search');
    var inp = el('input', 'sp-input'); inp.type = 'search'; inp.placeholder = L.ph; inp.setAttribute('enterkeyhint', 'search'); inp.autocomplete = 'off';
    var sb = el('button', 'sp-btn sp-primary', L.search); sb.type = 'submit';
    form.appendChild(inp); form.appendChild(sb); root.appendChild(form);
    var sugg = el('div', 'sp-sugg'); sugg.hidden = true; root.appendChild(sugg);
    var row = el('div', 'sp-row');
    var meBtn = el('button', 'sp-btn sp-me', L.whereami); meBtn.type = 'button'; row.appendChild(meBtn);
    var tabs = el('div', 'sp-tabs');
    var tList = el('button', 'sp-tab', '☰ ' + L.list), tMap = el('button', 'sp-tab', '🗺️ ' + L.map); tList.type = tMap.type = 'button';
    tabs.appendChild(tList); tabs.appendChild(tMap); row.appendChild(tabs); root.appendChild(row);

    var status = el('div', 'sp-status'); status.setAttribute('aria-live', 'polite'); root.appendChild(status);
    var listWrap = el('div', 'sp-listwrap'); root.appendChild(listWrap);
    var mapWrap = el('div', 'sp-mapwrap'); mapWrap.hidden = true;
    var mapDiv = el('div', 'sp-map'); mapDiv.setAttribute('dir', 'ltr'); mapWrap.appendChild(mapDiv);
    var areaBtn = el('button', 'sp-area', L.area); areaBtn.type = 'button'; areaBtn.hidden = true; mapWrap.appendChild(areaBtn);
    root.appendChild(mapWrap);
    var foot = el('div', 'sp-foot', L.src); root.appendChild(foot);

    function paintMode() {
      title.textContent = L[st.mode];
      [].forEach.call(chips.children, function (b) { b.classList.toggle('on', b.dataset.mode === st.mode); b.setAttribute('aria-pressed', b.dataset.mode === st.mode); });
    }
    function setView(v) {
      st.view = v; tList.classList.toggle('on', v === 'list'); tMap.classList.toggle('on', v === 'map');
      listWrap.hidden = v !== 'list'; mapWrap.hidden = v !== 'map';
      if (v === 'map') ensureMap().then(function () { st.map.invalidateSize(); drawMarkers(!st.fitted); st.fitted = true; });
    }
    tList.onclick = function () { setView('list'); };
    tMap.onclick = function () { setView('map'); };

    function setStatus(html, kind) { status.className = 'sp-status' + (kind ? ' sp-' + kind : ''); status.innerHTML = html; }
    function skeleton() { listWrap.innerHTML = ''; for (var i = 0; i < 4; i++) { var s = el('div', 'sp-item sp-skel'); s.appendChild(el('div', 'sp-sk1')); s.appendChild(el('div', 'sp-sk2')); listWrap.appendChild(s); } }
    function fmtDist(km) {
      if (units === 'km') return (km < 10 ? km.toFixed(1) : Math.round(km)) + ' ' + L.km;
      var mi = km * 0.621371; return (mi < 10 ? mi.toFixed(1) : Math.round(mi)) + ' ' + L.mi;
    }
    function origin() { return st.me || st.center; }

    // ---- loading ----
    function loadNearest(lat, lon) {
      var my = ++st.busy, k = 0;
      st.lastLoad = function () { loadNearest(lat, lon); };
      setStatus('<span class="sp-spin"></span> ' + esc(L.loading)); skeleton(); areaBtn.hidden = true;
      seedFor(boxAround(lat, lon, LADDER[1])).then(function (s) {
        if (!s || my !== st.busy || st.items.length && st.itemsFor === my) return;
        st.items = s.filter(function (it) { return hav(lat, lon, it.lat, it.lon) <= LADDER[1] * 1.42; }); st.itemsFor = my; st.fromSeed = true; st.updating = true; applyFilter(true);
      });
      function step() {
        var r = LADDER[k];
        return fetchBox(boxAround(lat, lon, r), function () { if (my === st.busy && st.itemsFor !== my) setStatus('<span class="sp-spin"></span> ' + esc(L.loading2)); })
          .then(function (res) {
            if (my !== st.busy) return;
            var inR = res.items.filter(function (it) { return hav(lat, lon, it.lat, it.lon) <= r * 1.42; });
            var n = filterMode(inR.slice(), st.mode).length;
            if (n < MIN_RESULTS && k < LADDER.length - 1 && !res.seed) { k++; return step(); }
            st.fitted = false; st.items = inR; st.itemsFor = my; st.updating = false; st.fromSeed = !!res.seed; applyFilter(true);
          });
      }
      step().catch(function () { if (my !== st.busy) return; if (st.itemsFor === my) { st.updating = false; applyFilter(false); } else showError(); });
    }
    function loadBox(b) {
      var my = ++st.busy;
      st.lastLoad = function () { loadBox(b); };
      setStatus('<span class="sp-spin"></span> ' + esc(L.loading)); areaBtn.hidden = true; if (st.view === 'list') skeleton();
      fetchBox(b, function () { if (my === st.busy) setStatus('<span class="sp-spin"></span> ' + esc(L.loading2)); })
        .then(function (res) { if (my !== st.busy) return; st.items = res.items; st.itemsFor = my; st.updating = false; st.fromSeed = !!res.seed; applyFilter(false); })
        .catch(function () { if (my === st.busy) showError(); });
    }
    function showError() {
      listWrap.innerHTML = ''; st.items = []; st.shown = []; st.total = 0; st.updating = false; if (st.layer) st.layer.clearLayers();
      setStatus('⚠️ ' + esc(L.err) + ' <button type="button" class="sp-btn sp-retry">' + esc(L.retry) + '</button>', 'err');
      var rb = status.querySelector('.sp-retry'); if (rb) rb.onclick = function () { st.lastLoad && st.lastLoad(); };
    }
    function withExtra(items) {
      if (!extra.length) return items;
      var seen = {}; items.forEach(function (i) { seen[i.id] = 1; });
      return items.concat(extra.filter(function (x) { return !seen[x.id]; }));
    }
    function applyFilter(fitNearest) {
      var o = origin();
      var arr = filterMode(withExtra(st.items).slice(), st.mode);
      arr.forEach(function (it) { it.d = hav(o.lat, o.lon, it.lat, it.lon); });
      arr.sort(function (a, b) { return a.d - b.d; });
      st.total = arr.length; st.shown = arr.slice(0, MAX_SHOW);
      paintList(); drawMarkers(fitNearest);
    }
    function paintList() {
      listWrap.innerHTML = '';
      var o = origin(), lbl = st.me ? L.nearYou : (st.center.label || '');
      var head = '<b>' + esc(L.nearest) + '</b>' + (st.me ? ' · ' + esc(L.nearYou) : lbl ? ' · ' + esc(L.around) + ' ' + esc(lbl) : '') + ' · ' + st.total + ' ' + esc(L.found);
      if (st.total > MAX_SHOW) head += ' (' + esc(L.more) + ' ' + MAX_SHOW + ')';
      if (st.updating) head += '<div class="sp-seed"><span class="sp-spin"></span> ' + esc(L.updating) + '</div>';
      else if (st.fromSeed) head += '<div class="sp-seed">' + esc(L.seed) + '</div>';
      setStatus(head);
      if (st.mode !== 'shul') { var n = el('div', 'sp-note', 'ℹ️ ' + L.mnote); listWrap.appendChild(n); }
      if (!st.shown.length) { listWrap.appendChild(el('div', 'sp-empty', L.none)); return; }
      var frag = document.createDocumentFragment();
      st.shown.forEach(function (it, idx) {
        var t = it.t, card = el('div', 'sp-item');
        var top = el('div', 'sp-itop');
        top.appendChild(el('span', 'sp-num', String(idx + 1)));
        var nm = el('span', 'sp-name', dispName(t, st.mode, L, lang)); nm.dir = 'auto'; top.appendChild(nm);
        top.appendChild(el('span', 'sp-dist', fmtDist(it.d)));
        card.appendChild(top);
        var a = addr(t); if (a && (t.name || t['name:en'] || t['name:yi'] || t['name:he'])) { var ad = el('div', 'sp-addr'); ad.appendChild(el('bdi', '', a)); ad.firstChild.dir = 'auto'; card.appendChild(ad); }
        if (st.mode !== 'shul') {
          var gl = it.g === 'm' ? L.men : it.g === 'f' ? L.women : it.g === 'both' ? L.both : it.g === 'keilim' ? L.keilim : L.unknown;
          card.appendChild(el('span', 'sp-tag sp-g-' + it.g, gl));
        }
        var acts = el('div', 'sp-acts');
        var sm = el('button', 'sp-btn sp-show', L.showmap); sm.type = 'button'; sm.onclick = function () { focusItem(it); };
        acts.appendChild(sm);
        if (mapsLink) { var g = el('a', 'sp-ext', L.gmaps); g.href = gmapsUrl(it, t); g.target = '_blank'; g.rel = 'noopener'; acts.appendChild(g); }
        card.appendChild(acts);
        frag.appendChild(card);
      });
      listWrap.appendChild(frag);
    }
    function gmapsUrl(it, t) {
      if (/Android/i.test(navigator.userAgent)) return 'geo:' + it.lat + ',' + it.lon + '?q=' + it.lat + ',' + it.lon + '(' + encodeURIComponent(t.name || '') + ')';
      return 'https://www.google.com/maps/search/?api=1&query=' + it.lat + ',' + it.lon;
    }

    // ---- map ----
    function ensureMap() {
      if (st.map) return Promise.resolve(st.map);
      return loadLeaflet().then(function (Lf) {
        if (st.map) return st.map;
        st.map = Lf.map(mapDiv, { zoomControl: true, attributionControl: true, tap: true }).setView([st.center.lat, st.center.lon], 14);
        Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(st.map);
        st.map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
        st.layer = Lf.layerGroup().addTo(st.map);
        st.map.on('moveend', function () { if (Date.now() < (st.progUntil || 0)) return; areaBtn.hidden = false; });
        return st.map;
      }).catch(function () { mapDiv.textContent = L.err; throw new Error('map'); });
    }
    function icon(kind) {
      var html = kind === 'me' ? '<span class="sp-pin sp-pin-me"></span>' : '<span class="sp-pin sp-pin-' + kind + '">' + (kind === 'shul' ? '🕍' : '💧') + '</span>';
      return window.L.divIcon({ className: 'sp-divicon', html: html, iconSize: kind === 'me' ? [18, 18] : [30, 30], iconAnchor: kind === 'me' ? [9, 9] : [15, 15], popupAnchor: [0, -14] });
    }
    function popupHtml(it) {
      var t = it.t, a = addr(t);
      var h = '<div class="sp-pop" dir="' + (lang === 'yi' ? 'rtl' : 'ltr') + '"><b>' + esc(dispName(t, st.mode, L, lang)) + '</b>';
      if (a) h += '<div><bdi dir="auto">' + esc(a) + '</bdi></div>';
      if (it.d != null) h += '<div class="sp-pd">' + esc(fmtDist(it.d)) + '</div>';
      if (st.mode !== 'shul') h += '<div>' + esc(it.g === 'm' ? L.men : it.g === 'f' ? L.women : it.g === 'both' ? L.both : it.g === 'keilim' ? L.keilim : L.unknown) + '</div>';
      if (mapsLink) h += '<a href="' + esc(gmapsUrl(it, t)) + '" target="_blank" rel="noopener">' + esc(L.gmaps) + '</a>';
      return h + '</div>';
    }
    function drawMarkers(fit) {
      if (!st.map || !window.L) return;
      var Lf = window.L; st.layer.clearLayers();
      var kind = st.mode === 'shul' ? 'shul' : 'mikveh';
      st.shown.forEach(function (it) {
        var m = Lf.marker([it.lat, it.lon], { icon: icon(kind), title: dispName(it.t, st.mode, L, lang) }).bindPopup(popupHtml(it), { maxWidth: 220, autoPanPadding: [12, 12] });
        it._m = m; st.layer.addLayer(m);
      });
      if (st.me) Lf.marker([st.me.lat, st.me.lon], { icon: icon('me'), zIndexOffset: 1000 }).bindPopup(esc(L.me)).addTo(st.layer);
      if (fit && st.shown.length) {
        var pts = st.shown.slice(0, 8).map(function (it) { return [it.lat, it.lon]; }); var o = origin(); pts.push([o.lat, o.lon]);
        st.progUntil = Date.now() + 1200; st.map.fitBounds(pts, { padding: [24, 24], maxZoom: 16 }); if (st.view === 'map') st.fitted = true;
      }
    }
    function focusItem(it) {
      st.fitted = true;
      setView('map');
      ensureMap().then(function () {
        st.map.invalidateSize();
        drawMarkers(false);
        st.progUntil = Date.now() + 1200; st.map.setView([it.lat, it.lon], 17, { animate: false });
        var mm = st.shown.filter(function (x) { return x.id === it.id; })[0];
        if (mm && mm._m) mm._m.openPopup();
        if (st.me) { st.layer.addLayer(window.L.polyline([[st.me.lat, st.me.lon], [it.lat, it.lon]], { color: '#1f5fbf', weight: 3, dashArray: '6 6' })); }
        mapWrap.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }
    areaBtn.onclick = function () {
      var b = st.map.getBounds(), c = st.map.getCenter();
      var box = { s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast() };
      if ((box.n - box.s) > 3 || (box.e - box.w) > 4) { setStatus('🔍 ' + esc(L.zoomin), 'err'); return; }
      st.center = { lat: c.lat, lon: c.lng, label: '' }; st.me = null; remember();
      loadBox(box);
    };

    // ---- where am I ----
    meBtn.onclick = function () {
      if (!navigator.geolocation) { setStatus(esc(L.geoerr), 'err'); return; }
      setStatus('<span class="sp-spin"></span> ' + esc(L.geobusy));
      navigator.geolocation.getCurrentPosition(function (p) {
        st.me = { lat: p.coords.latitude, lon: p.coords.longitude };
        st.center = { lat: st.me.lat, lon: st.me.lon, label: '' }; remember();
        if (st.map) { st.progUntil = Date.now() + 1200; st.map.setView([st.me.lat, st.me.lon], 15); }
        loadNearest(st.me.lat, st.me.lon);
      }, function () { setStatus('⚠️ ' + esc(L.geoerr), 'err'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    };

    // ---- search (geocode) ----
    var lastNomi = 0;
    function geocode(q) {
      var hasNum = /\d/.test(q);
      function om() {
        return fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=5&language=en&format=json')
          .then(function (r) { return r.json(); })
          .then(function (j) { return (j.results || []).map(function (x) { return { lat: x.latitude, lon: x.longitude, label: x.name, sub: [x.admin1, x.country].filter(Boolean).join(', ') }; }); });
      }
      function nomi() {
        var wait = Math.max(0, 1100 - (Date.now() - lastNomi));
        return new Promise(function (r) { setTimeout(r, wait); }).then(function () {
          lastNomi = Date.now();
          return fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=en&q=' + encodeURIComponent(q))
            .then(function (r) { return r.json(); })
            .then(function (j) { return (j || []).map(function (x) { var parts = String(x.display_name || '').split(', '); return { lat: +x.lat, lon: +x.lon, label: parts.slice(0, 2).join(', '), sub: parts.slice(2).join(', ') }; }); });
        });
      }
      var first = hasNum ? nomi : om, second = hasNum ? om : nomi;
      return first().catch(function () { return []; }).then(function (r) { return r.length ? r : second().catch(function () { return []; }); });
    }
    function goPlace(p) {
      sugg.hidden = true; sugg.innerHTML = '';
      st.me = null; st.center = { lat: p.lat, lon: p.lon, label: p.label }; remember();
      if (st.map) { st.progUntil = Date.now() + 1200; st.map.setView([p.lat, p.lon], 14); }
      loadNearest(p.lat, p.lon);
    }
    form.onsubmit = function (ev) {
      ev.preventDefault(); var q = inp.value.trim(); if (!q) return; inp.blur();
      setStatus('<span class="sp-spin"></span> ' + esc(L.loading));
      geocode(q).then(function (res) {
        if (!res.length) { setStatus('⚠️ ' + esc(L.noplace), 'err'); return; }
        if (res.length === 1) { goPlace(res[0]); return; }
        sugg.innerHTML = ''; sugg.appendChild(el('div', 'sp-sugg-h', L.pick));
        res.forEach(function (p) { var b = el('button', 'sp-sugg-i'); b.type = 'button'; b.innerHTML = '<b>' + esc(p.label) + '</b><small>' + esc(p.sub) + '</small>'; b.onclick = function () { goPlace(p); }; sugg.appendChild(b); });
        sugg.hidden = false; setStatus('');
      });
    };
    function remember() { try { localStorage.setItem('shtetlPlaces:last', JSON.stringify(st.center)); } catch (e) {} }

    function destroy() { st.busy++; if (st.map) { try { st.map.remove(); } catch (e) {} st.map = null; } }

    paintMode(); setView('list');
    loadNearest(st.center.lat, st.center.lon);
    return { destroy: destroy, setMode: function (m) { st.mode = m; paintMode(); applyFilter(); }, _state: st };
  }

  window.ShtetlPlaces = { render: render, _classify: { isShul: isShul, isMikveh: isMikveh, mikvehGender: mikvehGender }, version: '1.0' };
})();
