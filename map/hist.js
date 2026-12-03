/* v214 hist.js — the user Nov 4 9:29 AM: "when I'm putting in an address it's coming up that I was there already, like a picture".
   Every place he drives to is kept ON HIS PHONE only (localStorage jm_hist: name, address, spot, first/last visit). Typing an address shows those first,
   "📍 You were here — Nov 4" with a small picture: a photo only where the place itself has one on OpenStreetMap / Wikimedia Commons (credited),
   else a small aerial map of the spot (USGS, public domain, US only). No Google, nothing sent anywhere about where he went. */
(function () {
  var K = 'jm_hist', EN = !!window.MAPEN, $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  function get() { try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function put(a) { try { localStorage.setItem(K, JSON.stringify(a.slice(0, 80))); } catch (e) {} }
  function day(t) { return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function near(p, m) { if (!p || p.lat == null) return null; var a = get(); for (var i = 0; i < a.length; i++) if (km(+p.lat, +p.lon, a[i].lat, a[i].lon) * 1000 < (m || 90)) return a[i]; return null; }
  function wasTxt(x) { return (EN ? 'You were here — ' : 'איר זענט דא געווען — ') + day(x.t) + (x.c > 1 ? ' · ' + x.c + '×' : ''); }
  var P = null; try { P = JSON.parse(localStorage.getItem('jm_hist_p') || 'null'); } catch (e) {}
  function pending(d) { if (!d || d.me || d.lat == null) return; P = { n: d.n || '', sub: d.sub || '', lat: +d.lat, lon: +d.lon }; try { localStorage.setItem('jm_hist_p', JSON.stringify(P)); } catch (e) {} }
  function visit(d) { var a = get(), now = Date.now(), x = null;
    for (var i = 0; i < a.length; i++) if (km(d.lat, d.lon, a[i].lat, a[i].lon) < 0.09) { x = a.splice(i, 1)[0]; break; }
    if (!x) x = { n: d.n || '', sub: d.sub || '', lat: +(+d.lat).toFixed(6), lon: +(+d.lon).toFixed(6), t0: now, c: 0 };
    if (x.t && now - x.t < 3 * 3600e3) { a.unshift(x); put(a); return x; } // same visit
    x.t = now; x.c = (x.c || 0) + 1; if (d.n) x.n = d.n; if (d.sub) x.sub = d.sub; a.unshift(x); put(a); if (!x.imgTried) look(x); return x; }
  var lastK = '';
  function onPos(p, dest) { var d = dest || P; if (!d || d.lat == null) return; var k = (+d.lat).toFixed(5) + ',' + (+d.lon).toFixed(5); if (k === lastK) return;
    if (km(p.lat, p.lon, +d.lat, +d.lon) < 0.12) { lastK = k; var src = P && km(+P.lat, +P.lon, +d.lat, +d.lon) < 0.05 ? P : d; visit({ n: src.n || d.n, sub: src.sub || d.sub, lat: +d.lat, lon: +d.lon }); } }
  /* a real photo of the place itself, only when OpenStreetMap links one (image / wikimedia_commons tag) */
  function look(x) { x.imgTried = 1; if (!navigator.onLine) { x.imgTried = 0; return; }
    var q = '[out:json][timeout:8];nwr(around:45,' + x.lat + ',' + x.lon + ')[~"^(image|wikimedia_commons)$"~"."];out tags 6;';
    var OV = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
    var one = function (i) { return fetch(OV[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { if (i + 1 < OV.length) return one(i + 1); throw e; }); };
    one(0).then(function (j) {
      var got = null; (j.elements || []).some(function (e) { var tg = e.tags || {}, w = tg.wikimedia_commons, im = tg.image;
        if (w && /^File:/i.test(w)) { got = { u: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(w.replace(/^File:/i, '')) + '?width=200', by: 'Wikimedia Commons' }; return true; }
        if (im && /^https:\/\//.test(im)) { var cm = im.match(/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/i); if (cm) { got = { u: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(decodeURIComponent(cm[1]).replace(/^File:/i, '')) + '?width=200', by: 'Wikimedia Commons' }; return true; }
          if (/\.(jpe?g|png|webp)(\?|$)/i.test(im)) { got = { u: im, by: im.split('/')[2] }; return true; } }
        return false; });
      var a = get(); a.forEach(function (y) { if (km(y.lat, y.lon, x.lat, x.lon) < 0.01) { y.imgTried = 1; if (got) { y.img = got.u; y.imgBy = got.by; } } }); put(a);
    }).catch(function () { var a = get(); a.forEach(function (y) { if (km(y.lat, y.lon, x.lat, x.lon) < 0.01) y.imgTried = 0; }); put(a); });
  }
  /* small aerial map of the spot: USGS The National Map orthoimagery (public domain), US only */
  function thumb(x) {
    if (x.img) return '<span class="hth"><img src="' + esc(x.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add(\'nop\')"><i>📷 ' + esc(x.imgBy || '') + '</i></span>';
    if (x.lat < 24.3 || x.lat > 49.5 || x.lon < -125 || x.lon > -66.8) return '<span class="hth nop"></span>';
    var z = 16, n = Math.pow(2, z), fx = (x.lon + 180) / 360 * n, r = x.lat * Math.PI / 180, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n, tx = Math.floor(fx), ty = Math.floor(fy);
    var S = 2, px = Math.round((fx - tx) * 256 * S), py = Math.round((fy - ty) * 256 * S);
    return '<span class="hth map" style="background-image:url(https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/' + z + '/' + ty + '/' + tx + ');background-size:' + 256 * S + 'px;background-position:' + (29 - px) + 'px ' + (29 - py) + 'px"><b></b><i>USGS</i></span>';
  }
  function norm(s) { if (window.VS) return VS.fold(s); return String(s || '').toLowerCase().replace(/[.,#\-–'"]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function match(qs) { var qn = norm(qs); if (qn.length < 1) return []; var tk = qn.split(' ');
    return get().filter(function (x) { var h = ' ' + norm(x.n + ' ' + x.sub); return tk.every(function (w) { return h.indexOf(w) >= 0; }) || !!(window.VS && VS.alt(h, qn)); }).slice(0, 4); }
  var SH = [];
  function row(x) { SH.push(x); return '<button type="button" class="r hpa" data-hi="' + (SH.length - 1) + '">' + thumb(x) + '<span class="pat"><b dir="auto">' + esc(x.n || x.sub) + '</b>' + (x.sub && x.n ? '<small dir="auto">' + esc(x.sub) + '</small>' : '') + '<em class="hwas">📍 ' + esc(wasTxt(x)) + '</em></span></button>'; }
  function panelHtml() { var a = get(); SH = []; if (!a.length) return '';
    return '<h4 class="hh4">📍 ' + (EN ? 'Places you\'ve been' : 'ערטער וואו איר זענט שוין געווען') + '<button type="button" class="hclr">' + (EN ? 'Clear history' : 'אויסמעקן') + '</button></h4>' + a.slice(0, 8).map(row).join(''); }
  function badge(p) { var x = near(p); return x ? '<em class="hwas">📍 ' + esc(wasTxt(x)) + '</em>' : ''; }
  /* typing: past places first, on top of the address results */
  var q = $('q'), res = $('results');
  function inject() { if (!q || !res || res.hidden) return; var v = q.value.trim(); var old = res.querySelector('.hsec');
    if (!v) { if (old) old.remove(); return; } var L = match(v); var key = v + '|' + L.length; if (old && old.dataset.k === key) return; if (old) old.remove(); if (!L.length) return;
    SH = []; var d = document.createElement('div'); d.className = 'hsec'; d.dataset.k = key; d.innerHTML = L.map(row).join(''); res.insertBefore(d, res.firstChild); }
  if (q && res) { q.addEventListener('input', function () { setTimeout(inject, 0); setTimeout(inject, 400); });
    new MutationObserver(function () { if (!res.querySelector('.hsec') && q.value.trim()) inject(); }).observe(res, { childList: true });
    res.addEventListener('click', function (e) { var c = e.target.closest('.hclr'); if (c) { e.preventDefault(); e.stopPropagation(); if (!confirm(EN ? 'Clear the places you\'ve been and recent searches?' : 'אויסמעקן די היסטארי (ערטער און לעצטע)?')) return; localStorage.removeItem(K); localStorage.removeItem('jm_recent'); localStorage.removeItem('jm_hist_p'); P = null; if (window.NAV && NAV.saved) NAV.saved(); return; }
      var b = e.target.closest('.hpa'); if (!b) return; e.preventDefault(); e.stopPropagation(); var x = SH[+b.dataset.hi]; if (x && window.NAV && NAV.pick) NAV.pick({ n: x.n || x.sub, sub: x.n ? x.sub : '', lat: x.lat, lon: x.lon }); }, true); }
  /* places visited before v214 had no picture lookup when offline: retry quietly */
  setTimeout(function () { var a = get(); for (var i = 0; i < a.length; i++) if (!a[i].imgTried) { look(a[i]); break; } }, 8000);
  window.HIST = { pending: pending, onPos: onPos, visit: visit, near: near, badge: badge, panelHtml: panelHtml, list: get, match: match };
})();
