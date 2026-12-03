/* v205 nav.js — the user's Nov 3 voice notes: Maps opens with two big boxes (🧳 Travel / 🗺️ Map); directions like Google (from = my location, to = search);
   a route card with time, miles and arrival, start driving, and Google/Waze links with a date/time already filled in. Our own design, no Google/Waze data copied. */
(function () {
  var J = window.JM; if (!J) return;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bd(s) { s = String(s || ''); return '<bdi dir="' + (/[\u0590-\u05ff]/.test(s) ? 'rtl' : 'ltr') + '">' + esc(s) + '</bdi>'; }

  /* ---------- the start screen: two boxes ---------- */
  var st = $('start');
  function hideStart() { if (!st || st.hidden) return; st.classList.add('out'); setTimeout(function () { st.hidden = true; st.classList.remove('out'); }, 260); }
  function showStart() { if (!st) return; J.close(); st.hidden = false; }
  if (st) {
    st.addEventListener('click', function (e) {
      var b = e.target.closest('[data-st]'); if (!b) return; var k = b.dataset.st;
      if (k === 'map') { if (J.plain) J.plain(true); hideStart(); }
      else if (k === 'travel') { if (J.plain) J.plain(false); hideStart(); setTimeout(function () { if (window.RZ) RZ.open(); else if (window.TRV) TRV.openHub(); }, 120); } /*v310rz2 the start-screen רייזע box = the list too*/
      else if (k === 'set') { if (J.plain) J.plain(true); hideStart(); setTimeout(function () { if (window.MORE) MORE.settings(); }, 150); }
      else if (k === 'dir') { if (J.plain) J.plain(true); hideStart(); setTimeout(function () { openDir(); }, 150); }
      else if (k === 'dirab') { if (J.plain) J.plain(true); hideStart(); setTimeout(function () { openDir(); setTarget('from'); drawRow(); }, 150); } /* ab1: the start-screen A-to-B box opens directions asking "from where" first */
    });
  }
  /* the ‹ in the search bar goes back to the two boxes first (then the ‹ there goes to the app's home) */
  var bk = $('back2'); if (bk) bk.addEventListener('click', function (e) { if (st && st.hidden && !(window.TRV && TRV.driving())) { e.preventDefault(); if (D.on) closeDir(); showStart(); } });

  /* ---------- directions: from (my location) → to (search) ---------- */
  var D = { on: false, from: null, to: null, target: 'to', mode: localStorage.getItem('jm_tmode') || 'car', rt: null, when: '' };
  var TM = { car: ['🚗', 'קאר', 'routed-car'], moto: ['🏍️', 'מאטאר', 'routed-car'], bus: ['🚌', 'באס', 'routed-car'], truck: ['🚚', 'טראק', 'routed-car'], comm: ['🚐', 'קאמערשל', 'routed-car'], bike: ['🚲', 'בייסיקל', 'routed-bike'], foot: ['🚶', 'צו פוס', 'routed-foot'] };
  if (!TM[D.mode]) D.mode = 'car';
  var q = $('q'), ph0 = q ? q.placeholder : '';
  function setTarget(t) { D.target = t; q.placeholder = t === 'from' ? 'פון וואו? זוכט אן ארט אדער אדרעס…' : 'וואו אהין? זוכט אן ארט, אדרעס, שול…'; }
  function fromLabel() { return D.from ? D.from.n : 'וואו איך בין'; }
  function drawRow() {
    var r = $('dirrow'); if (!r) return;
    r.innerHTML = '<button type="button" id="dirx" class="dirx" aria-label="פארמאכן">✕</button>' +
      '<div class="dirf"><button type="button" id="dfrom" class="dfrom' + (D.target === 'from' ? ' on' : '') + '"><i class="dme"></i><span>' + (D.from ? bd(D.from.n) : '📍 ' + fromLabel()) + '</span></button>' +
      (D.from ? '<button type="button" id="dmeb" class="dmeb" aria-label="פון וואו איך בין">📍</button>' : '') + '</div>' +
      '<button type="button" id="dswap" class="dswap" aria-label="איבערדרייען">⇅</button>';
  }
  function openDir(to) {
    if (D.on && !to) { q.focus(); return; }
    D.on = true; D.rt = null; document.body.classList.add('dirm');
    var r = $('dirrow'); if (!r) { r = document.createElement('div'); r.id = 'dirrow'; r.className = 'dirrow'; $('sform').parentNode.insertBefore(r, $('sform')); }
    J.pick = onPick; setTarget('to'); drawRow();
    if (to) { D.to = to; q.value = to.n; $('qx').hidden = false; addRecent(to); route(); }
    else { D.to = null; q.value = ''; setTimeout(function () { q.focus(); }, 60); }
  }
  function closeDir() {
    D.on = false; D.rt = null; D.to = null; D.from = null; document.body.classList.remove('dirm'); J.pick = null;
    var r = $('dirrow'); if (r) r.remove(); q.placeholder = ph0; q.value = ''; $('qx').hidden = true; saveMode = null;
    if (J.eng) J.eng.setRoute(null); J.close(); if (J.hideResults) J.hideResults();
  }
  function onPick(p) {
    if (D.target === 'from') { D.from = p; setTarget('to'); q.value = D.to ? D.to.n : ''; }
    else { D.to = p; q.value = p.n; }
    $('qx').hidden = !q.value; drawRow();
    if (D.to) { addRecent(D.to); route(); } else setTimeout(function () { q.focus(); }, 60);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#dirx, #dfrom, #dswap, #dmeb, #dirbtn, [data-dirto]'); if (!b) return;
    if (b.id === 'dirbtn') { e.preventDefault(); openDir(); return; }
    if (b.dataset.dirto) { var h2 = document.querySelector('#sbody h2'), dd = J.dest(); if (!dd) return; openDir({ n: h2 ? h2.textContent.trim().slice(0, 80) : 'דער ארט', lat: dd.lat, lon: dd.lon }); return; }
    if (b.id === 'dirx') { closeDir(); return; }
    if (b.id === 'dfrom') { setTarget('from'); drawRow(); q.value = ''; $('qx').hidden = true; q.focus(); return; }
    if (b.id === 'dmeb') { D.from = null; setTarget('to'); drawRow(); if (D.to) { q.value = D.to.n; route(); } return; }
    if (b.id === 'dswap') { if (!D.to) return; var f = D.from; D.from = D.to; D.to = f;
      if (!D.to) { J.getPos().then(function (me) { D.to = { n: 'וואו איך בין', lat: me.lat, lon: me.lon, me: 1 }; q.value = D.to.n; drawRow(); route(); }, function () { J.note('מ\'דארף די לאקעישן.'); }); return; }
      q.value = D.to.n; drawRow(); route(); }
  });
  function fromPt() { return D.from ? Promise.resolve(D.from) : J.getPos().then(function (me) { return { n: 'וואו איך בין', lat: me.lat, lon: me.lon, me: 1 }; }); }
  var rGen = 0;
  function route() {
    var g = ++rGen; J.sheet('<div class="rcard"><div class="rload"><span class="dspin"></span> רעכנט דעם וועג…</div></div>'); $('sheet').classList.add('rsheet');
    fromPt().then(function (a) {
      var b = D.to; localStorage.setItem('jm_tmode', D.mode);
      var go = window.RT ? RT.route(a, b, { alt: true, at: atDate() }) : Promise.reject(0); /* v227: a later trip gets the usual traffic of that hour */
      return go.then(function (rt) {
        if (g !== rGen || !D.on) return;
        D.rt = { a: a, b: b, s: rt.s, d: rt.d, g: rt.g, alt: rt.alt, tolls: rt.tolls, src: rt.src, av: rt.av || 0, o: rt.o, tr: rt.tr };
        var rt0 = { geometry: { coordinates: rt.g } };
        J.eng.setRoute(rt.g);
        var w = 180, s = 90, e = -180, n = -90; rt.g.forEach(function (c) { w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); n = Math.max(n, c[1]); });
        J.eng.fit(w, s, e, n); card();
      });
    }, function () { if (g === rGen) J.sheet('<div class="rcard"><p class="rerr">מ\'דארף וויסן וואו איר זענט. טשעקט אז "לאקעישן" איז אן, אדער קלייבט "פון" אויבן.</p></div>'); })
      .catch(function () { if (g === rGen) J.sheet('<div class="rcard"><p class="rerr">דער סערווער ענטפערט נישט יעצט.</p><button type="button" class="btn light" data-rre="1">🔄 נאכאמאל</button></div>'); });
  }
  function atDate() { if (!D.when) return null; var d = new Date(D.when); return isNaN(d) ? null : d; }
  function card() {
    var R = D.rt; if (!R) return; var at = atDate(), dep = at || new Date(), arr = new Date(dep.getTime() + R.s * 1000);
    var h = '<div class="rcard">';
    h += '<div class="rmodes">' + Object.keys(TM).map(function (k) { return '<button type="button" data-rm="' + k + '" class="' + (D.mode === k ? 'on' : '') + '"><span>' + TM[k][0] + '</span><small>' + TM[k][1] + '</small></button>'; }).join('') + '</div>';
    h += '<div class="rbig"><b>' + esc(J.fmtDur(R.s)) + '</b><span>' + esc(J.fmtDist(R.d)) + '</span></div>';
    h += '<div class="rsub">' + (at ? 'אוועק ' + esc(J.dayClk(at)) + ' · ' : '') + 'אנקומען <b>' + esc(J.clk(arr)) + '</b> · <span class="nt tr-' + (window.RT && RT.trLabel ? RT.trLabel(R.tr, !!window.MAPEN).k : 'none') + '">' + esc(window.RT && RT.trLabel ? RT.trLabel(R.tr, !!window.MAPEN).t : 'אן טרעפיק') + '</span></div>' + (window.RT && RT.trLabel && RT.trLabel(R.tr, !!window.MAPEN).s ? '<div class="rsrc">' + (window.MAPEN ? 'Traffic data: ' : 'טרעפיק פון: ') + esc(RT.trLabel(R.tr, !!window.MAPEN).s) + '</div>' : ''); /* v234: credits of the open data used */ /* v227: traffic counted (NYC sensors) or "without traffic" */
    h += '<div class="rft"><span class="ra"></span>' + bd(R.a.n) + '<i>←</i><span class="rb"></span>' + bd(R.b.n) + '</div>';
    /* v213: tolls on this route (count), the options in use, and what the big-vehicle route respects */
    var o = R.o || (window.RT ? RT.opts() : {}), tags = [];
    if (o.pref === 'short') tags.push('📏 קורצסטע'); else if (o.pref === 'traffic') tags.push('🚗 אויסמיידן טרעפיק' + (R.av ? ' (' + R.av + ')' : '')); else tags.push('⚡ שנעלסטע');
    if (o.tolls) tags.push('אן טאולס'); if (o.hw) tags.push('אן הייוועיס'); if (o.ferry) tags.push('אן פערי');
    if (R.tolls != null && localStorage.getItem('jm_tollc') !== '0' && D.mode !== 'foot' && D.mode !== 'bike') h += '<div class="rtoll' + (R.tolls ? '' : ' z') + '">💲 ' + (R.tolls ? '<b>' + R.tolls + '</b> ' + (R.tolls === 1 ? 'טאול' : 'טאולס') + ' אויפ\'ן וועג' : 'קיין טאולס אויפ\'ן וועג') + '</div>';
    h += '<button type="button" class="ropts" data-ropts="1">⚙️ ' + tags.map(esc).join(' · ') + '</button>';
    if (window.RT && RT.big(D.mode)) { var dm = RT.dims(D.mode), us0 = localStorage.getItem('jm_units') !== 'km';
      h += '<p class="rhint">' + TM[D.mode][0] + ' ' + (R.src === 'v' ? 'דער וועג איז פאר א ' + (D.mode === 'truck' ? 'טראק' : D.mode === 'bus' ? 'באס' : 'קאמערשל קאר') + ': הייך ' + (us0 ? RT.m2ft(dm.h) : dm.h.toFixed(2) + ' מעטער') + ', ' + (us0 ? Math.round(dm.w / 0.907185) + ' טאן' : dm.w.toFixed(1) + ' טאן') + ', נישט אויף פארקוועיס. ווען די מעפ ווייסט נישט א בריק\'ס הייך, ווייסט דער וועג אויך נישט — קוקט אויף די סיינס.' : 'דער וועג-סערווער פאר טראקס ענטפערט נישט יעצט; דער וועג איז לויט די קאר-וועגן. קוקט אויף די סיינס.') + '</p>'; }
    else if (R.src === 'o' && (o.tolls || o.hw || o.pref !== 'fast')) h += '<p class="rhint">דער הויפט סערווער ענטפערט נישט יעצט; דער וועג איז פונעם צווייטן, אן די אפשאנס.</p>';
    if (D.mode !== 'foot') h += '<button type="button" class="btn go rgo" data-rgo="1">' + TM[D.mode][0] + ' אנהייבן פארן</button>';
    var mode = D.mode === 'foot' || D.mode === 'bike' ? 'foot' : 'car';
    h += '<div class="two rext"><a class="btn light" target="_blank" rel="noopener" href="' + J.legGmaps(R.a, R.b, mode, at) + '">🗺️ גוגל' + (mode === 'car' ? ' <small>(טרעפיק)</small>' : '') + '</a>' + (mode === 'car' ? '<a class="btn light" target="_blank" rel="noopener" href="' + J.wazeLeg(R.b, at) + '">🚙 וועיז</a>' : '') + '</div>';
    if (mode === 'car') h += '<div class="rwhen"><label for="dwhen">📅 אן אנדער טאג / צייט</label><input id="dwhen" type="datetime-local" value="' + esc(D.when) + '">' + (D.when ? '<button type="button" class="twnow" data-rnow="1">יעצט</button>' : '') + '</div>' +
      (at ? '<p class="rhint">גוגל עפנט זיך מיט ' + esc(J.dayClk(at)) + ' שוין אריינגעלייגט און ווייזט ווי לאנג ס\'נעמט געווענליך יענע צייט. אין וועיז שטעלט מען די צייט אין "Plan a drive".</p>' : '');
    h += '<div class="rsave"><button type="button" data-rsv="home">🏠 היים</button><button type="button" data-rsv="work">💼 ארבעט</button><button type="button" data-rsv="star">⭐ סעיוון</button><button type="button" data-rtrip="1">🗓️ טריפ</button></div></div>';
    J.sheet(h); $('sheet').classList.add('rsheet');
  }
  $('sbody').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm],[data-rgo],[data-rtrip],[data-rre],[data-rnow],[data-rsv],[data-ropts]'); if (!b) return;
    if (b.dataset.rsv && D.rt) { if (savePlace(b.dataset.rsv, D.rt.b)) { b.classList.add('done'); b.textContent = '✓ ' + b.textContent.replace(/^\S+\s/, ''); } return; }
    if (b.dataset.rm) { D.mode = b.dataset.rm; localStorage.setItem('jm_tmode', D.mode); if (window.RT && RT.big(D.mode) && !localStorage.getItem('jm_vh_' + D.mode)) J.note('📐 שטעלט אריין די הייך אין ⚙️'); route(); return; }
    if (b.dataset.ropts) { if (window.MORE) MORE.settings(true); return; }
    if (b.dataset.rre) { route(); return; }
    if (b.dataset.rnow) { D.when = ''; card(); return; }
    if (b.dataset.rgo && D.rt) { var to = D.rt.b; J.setDest({ lat: to.lat, lon: to.lon, n: to.n }); J.pick = null; document.body.classList.remove('dirm'); var r = $('dirrow'); if (r) r.remove(); D.on = false; q.placeholder = ph0; q.value = ''; $('qx').hidden = true; if (window.TRV) TRV.startDrive(); return; }
    if (b.dataset.rtrip && D.rt) { var t0 = J.trip(); if (!D.rt.a.me || !t0.length) J.addStopPt(D.rt.a); J.addStopPt(D.rt.b); closeDir(); J.openTrip(); }
  });
  $('sbody').addEventListener('change', function (e) { if (e.target.id === 'dwhen') { D.when = e.target.value || ''; card(); } });
  // closing the card in directions mode keeps the route; ✕ in the top row ends directions

  /* ---------- v206 (the user 10:21 PM): ANY address, as you type (Photon, OpenStreetMap data) + saved places 🏠 💼 ⭐ + recent ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function saved() { var s = lsGet('jm_saved', null) || {}; s.list = s.list || []; return s; }
  function addRecent(p) { if (!p || p.me) return; var r = lsGet('jm_recent', []).filter(function (x) { return !(Math.abs(x.lat - p.lat) < 1e-4 && Math.abs(x.lon - p.lon) < 1e-4); }); r.unshift({ n: p.n, lat: +p.lat, lon: +p.lon, sub: p.sub || '' }); lsSet('jm_recent', r.slice(0, 8)); }
  function savePlace(kind, p) { var s = saved(), o = { n: p.n, lat: +p.lat, lon: +p.lon, sub: p.sub || '' };
    if (kind === 'home' || kind === 'work') { if (s[kind] && !confirm((kind === 'home' ? '🏠 היים' : '💼 ארבעט') + ' איז שוין: ' + s[kind].n + '. טוישן?')) return false; s[kind] = o; }
    else { var nm = prompt('נאמען פאר דעם ארט (למשל: באבע, שול, דאקטער):', p.n || ''); if (nm == null) return false; o.name = nm.trim().slice(0, 40) || p.n; o.id = 's' + Date.now().toString(36); s.list.unshift(o); }
    lsSet('jm_saved', s); return true; }
  var PA = [];   // the points behind the rows this panel drew
  function paRow(p, icon, title, sub, del) { PA.push(p); return '<div class="parow"><button type="button" class="r pa" data-pa="' + (PA.length - 1) + '"><span class="pai">' + icon + '</span><span class="pat"><b>' + bd(title) + '</b>' + (sub ? '<small>' + bd(sub) + '</small>' : '') + '</span></button>' + (del ? '<button type="button" class="padel" data-padel="' + del + '" aria-label="אויסמעקן">✕</button>' : '') + '</div>'; }
  function savedPanel() {
    PA = []; var s = saved(), h = '<h4>📍 מיינע אדרעסן</h4>';
    h += s.home ? paRow(s.home, '🏠', 'היים', s.home.n, 'home') : '<button type="button" class="r paadd" data-paadd="home"><span class="pai">🏠</span><span class="pat"><b>היים</b><small>טאפט צו שטעלן</small></span></button>';
    h += s.work ? paRow(s.work, '💼', 'ארבעט', s.work.n, 'work') : '<button type="button" class="r paadd" data-paadd="work"><span class="pai">💼</span><span class="pat"><b>ארבעט</b><small>טאפט צו שטעלן</small></span></button>';
    s.list.forEach(function (x) { h += paRow(x, '⭐', x.name || x.n, x.name && x.name !== x.n ? x.n : x.sub, x.id); });
    h += '<button type="button" class="r paadd" data-paadd="star"><span class="pai">➕</span><span class="pat"><b>צולייגן אן אדרעס</b><small>⭐ מיט אן אייגענעם נאמען</small></span></button>';
    var rc = lsGet('jm_recent', []); if (rc.length) { h += '<h4>🕘 לעצטע</h4>'; rc.forEach(function (x) { h += paRow(x, '🕘', x.n, x.sub, ''); }); }
    if (window.HIST) h += HIST.panelHtml(); /* v214: 📍 places he has been, with a clear button */
    return h; }
  var saveMode = null;   // 'home' | 'work' | 'star' while picking an address to save
  function showSaved() { var r = $('results'); r.innerHTML = savedPanel(); r.hidden = false; }
  q.addEventListener('focus', function () { if (!q.value.trim()) setTimeout(function () { if (!q.value.trim() && document.activeElement === q) showSaved(); }, 30); });
  q.addEventListener('input', function () { if (!q.value.trim()) setTimeout(function () { if (!q.value.trim()) showSaved(); }, 0); else photonSoon(); });
  // address suggestions as you type (debounced; one request at a time; only the typed words + the map's middle are sent)
  var phT = 0, phQ = '', phRes = null, phBusy = false;
  function biasPt() { /* where to look first: my position, else the map if zoomed in, else 🏠, else Williamsburg */
    var me = J.myPos(); if (me) { lsSet('jm_lastpos', { lat: me.lat, lon: me.lon }); return { lat: me.lat, lon: me.lon }; }
    var e = J.eng; if (e && e.zoom() >= 8) { var c = e.center(); return { lat: c.lat, lon: c.lng }; }
    var h = saved().home || lsGet('jm_lastpos', null); return h ? { lat: +h.lat, lon: +h.lon } : { lat: 40.7081, lon: -73.9571 }; }
  q.addEventListener('focus', function () { if (!J.myPos() && J.getPos && !biasPt._asked) { biasPt._asked = 1; J.getPos().catch(function () {}); } });
  function photonSoon() { clearTimeout(phT); var v = q.value.trim(); if (v.length < 3) { phRes = null; return; } phT = setTimeout(function () { photon(v); }, 450); }
  function tcase(x) { return String(x || '').toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); }
  var jpN = 0;
  function jsonp(u, ms) { return new Promise(function (res, rej) { var cb = '__jp' + (++jpN), sc = document.createElement('script'), t = setTimeout(function () { clean(); rej(0); }, ms || 8000);
    function clean() { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } sc.remove(); }
    window[cb] = function (j) { clean(); res(j); }; sc.onerror = function () { clean(); rej(0); }; sc.src = u + '&callback=' + cb; document.head.appendChild(sc); }); }
  function census(v) { /* US house numbers: the U.S. Census Bureau geocoder (public domain), finds addresses OpenStreetMap doesn't have */
    if (!/^\s*\d+[a-z]?\s+\S+\s+\S+/i.test(v)) return Promise.resolve([]);
    return jsonp('https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=jsonp&address=' + encodeURIComponent(v), 8000).then(function (j) {
      return ((j && j.result && j.result.addressMatches) || []).slice(0, 3).map(function (m) { var a = String(m.matchedAddress || '').split(','), c = m.coordinates || {};
        if (!isFinite(c.x) || !isFinite(c.y)) return null; var line = tcase(a[0]), st2 = ((a[2] || '').trim() + ' ' + (a[3] || '').trim()).trim();
        return { n: J.yi(line, c.y, c.x), sub: [J.yi(tcase(a[1]).trim(), c.y, c.x), st2].filter(Boolean).join(', '), lat: c.y, lon: c.x, ad: 1 }; }).filter(Boolean); }, function () { return []; }); }
  function photon(v) {
    if (phBusy) { phT = setTimeout(function () { photon(q.value.trim()); }, 600); return; }
    var bp = biasPt(), lat = bp.lat, lon = bp.lon; phBusy = true;
    var ph = fetch('https://photon.komoot.io/api/?limit=6&lang=en&q=' + encodeURIComponent(v) + '&lat=' + lat.toFixed(3) + '&lon=' + lon.toFixed(3)).then(function (r) { return r.json(); })
      .then(function (j) { return (j.features || []).map(function (f) { var p = f.properties || {}, g = f.geometry && f.geometry.coordinates; if (!g) return null;
        var line = p.housenumber && p.street ? p.housenumber + ' ' + p.street : (p.name || p.street || ''), sub = [p.housenumber && p.street && p.name && p.name !== line ? p.name : '', p.district || p.locality || '', p.city || p.county || ''].filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 2).join(', ');
        if (!line) return null; return { n: J.yi(line, g[1], g[0]), sub: [J.yi(sub, g[1], g[0]), p.countrycode === 'US' ? [p.state === 'New York' ? 'NY' : p.state === 'New Jersey' ? 'NJ' : (p.state || ''), p.postcode || ''].join(' ').trim() : (p.country || '')].filter(Boolean).join(', '), lat: g[1], lon: g[0], ad: 1 }; }).filter(Boolean); }, function () { return []; });
    Promise.all([census(v), ph]).then(function (rs) { phBusy = false; if (q.value.trim() !== v) return; var out = rs[0].slice();
      rs[1].forEach(function (p) { if (!out.some(function (o) { return Math.abs(o.lat - p.lat) < 5e-4 && Math.abs(o.lon - p.lon) < 5e-4; })) out.push(p); });
      // a typed house number that only matched other numbers far away: the Census match first, Photon's guesses after
      var dk = function (o) { var r = Math.PI / 180, x = Math.sin((o.lat - lat) * r / 2), y = Math.sin((o.lon - lon) * r / 2); return x * x + Math.cos(lat * r) * Math.cos(o.lat * r) * y * y; };
      out.sort(function (a, b) { return dk(a) - dk(b); }); if (out.length && dk(out[0]) < 5.5e-4) out = out.filter(function (o) { return dk(o) < 1.4e-2; });   // a close match exists: drop the far-away look-alikes   // nearest first: 70 Lee Ave in Brooklyn before one in Mississippi
      phQ = v; phRes = out.slice(0, 7); var r0 = $('results').querySelector('.phsec'); if (r0) r0.remove(); injectPh(); });
  }
  function injectPh() {
    var r = $('results'); if (!phRes || !phRes.length || q.value.trim() !== phQ) return; if (r.querySelector('.phsec')) return;
    var base = PA.length, h = '<div class="phsec"><h4>📍 אדרעסן</h4>' + phRes.map(function (p) { PA.push(p); return '<button type="button" class="r pa" data-pa="' + (PA.length - 1) + '"><span class="pai">📍</span><span class="pat"><b>' + bd(p.n) + '</b>' + (p.sub ? '<small>' + bd(p.sub) + '</small>' : '') + '</span></button>'; }).join('') + '</div>';
    r.insertAdjacentHTML('afterbegin', h); r.hidden = false; }
  // map.js redraws #results on every keystroke; put the address rows back on top each time
  new MutationObserver(function () { if (!$('results').hidden && q.value.trim() && !$('results').querySelector('.phsec')) { PA = PA.slice(0, 0); injectPh(); } }).observe($('results'), { childList: true });
  function usePt(p) {
    $('results').hidden = true; q.blur();
    if (saveMode) { var k = saveMode; saveMode = null; q.value = ''; if (savePlace(k, p)) { J.note(k === 'home' ? '🏠 געסעיווט' : k === 'work' ? '💼 געסעיווט' : '⭐ געסעיווט'); } setTimeout(function () { q.focus(); }, 80); return; }
    if (J.pick) { J.pick(p); return; }
    if (J.addMode && J.addMode()) { J.addStopPt(p); J.endAdd(); q.value = ''; $('qx').hidden = true; setTimeout(J.openTrip, 300); return; }
    openDir(p);   // one tap: the route from where I am, with 🚗 start
  }
  $('results').addEventListener('click', function (e) {
    var b = e.target.closest('.pa, .padel, .paadd'); if (!b) return; e.stopPropagation(); e.preventDefault();
    if (b.classList.contains('padel')) { var s = saved(), k = b.dataset.padel; if (!confirm('אויסמעקן?')) return; if (k === 'home' || k === 'work') delete s[k]; else s.list = s.list.filter(function (x) { return x.id !== k; }); lsSet('jm_saved', s); showSaved(); return; }
    if (b.classList.contains('paadd')) { saveMode = b.dataset.paadd; q.value = ''; q.placeholder = (saveMode === 'home' ? '🏠 די היים-אדרעס…' : saveMode === 'work' ? '💼 די ארבעט-אדרעס…' : '⭐ וועלכע אדרעס?') + ' (נומער, גאס, שטאט)'; $('results').hidden = true; q.focus(); return; }
    var p = PA[+b.dataset.pa]; if (p) usePt(p);
  }, true);

  /* v206: satellite view toggle (saved on the phone) */
  var satOn = localStorage.getItem('jm_sat') === '1';
  function applySat() { var e = J.eng; if (!e || !e.setSat) return false; try { e.setSat(satOn); } catch (x) { return false; } var b = $('sat'); if (b) b.classList.toggle('on', satOn); var a = $('satattr'); if (a) a.hidden = !satOn; document.body.classList.toggle('satv', satOn); return true; }
  var sb = $('sat'); if (sb) sb.addEventListener('click', function () { satOn = !satOn; localStorage.setItem('jm_sat', satOn ? '1' : '0'); applySat(); });
  if (satOn) (function wait(n) { var m = J.map; if (J.eng && (!m || !m.isStyleLoaded || m.isStyleLoaded()) && applySat()) return; if (n < 60) setTimeout(function () { wait(n + 1); }, 500); })(0);
  window.NAV = { pick: function (p) { usePt(p); }, saved: function () { showSaved(); }, sat: function (v) { if (v != null) { satOn = !!v; localStorage.setItem('jm_sat', satOn ? '1' : '0'); applySat(); } return satOn; }, dir: openDir, close: closeDir, start: showStart, state: function () { return D; } };
})();
