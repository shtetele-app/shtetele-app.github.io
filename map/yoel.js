/* v227 yoel.js — spoken directions in YIDDISH with Yoel's recorded clips (YiddishLabs voice, gps_pack + gps_pack_v2).
   the user Nov 6 2:34 PM ("still English"): the Yiddish map must never speak English. When no clip fits a moment, we stay quiet and the
   text on the screen still shows it. Clips live in /map/voice/<id>.mp3 (list: /map/voice/clips.json).
   YV.step(s) -> clip ids for one route step; YV.dist(km, us) -> the "in X" clip (US units only; Yoel has no metric or number clips). */
(function () {
  var BASE = '/map/voice/', V = '227', Q = [], cur = null, el = null, gen = 0, warm = {};
  var DIST_US = [[3.219, 'd_2_miles'], [1.609, 'd_1_mile'], [0.805, 'd_half_mile'], [0.402, 'd_quarter_mile'], [0.152, 'd_500ft'], [0.061, 'd_200ft']];
  function url(id) { return BASE + id + '.mp3?v=' + V; }
  function vol() { var v = +(localStorage.getItem('jm_vol') || 1); return isFinite(v) ? Math.max(0.1, Math.min(1, v)) : 1; }
  function audio() { if (!el) { el = new Audio(); el.preload = 'auto'; } return el; }
  function next(g) {
    if (g !== gen) return; var id = Q.shift(); if (!id || window.__SHAB_CLOSED) { cur = null; Q = []; return; }
    var a = audio(); cur = id; a.src = url(id); a.volume = vol();
    a.onended = function () { setTimeout(function () { next(g); }, 90); };
    a.onerror = function () { next(g); };
    var p = a.play(); if (p && p.catch) p.catch(function () { cur = null; Q = []; });
  }
  /* play these clips one after the other; a new message cuts off the old one (like the old voice did) */
  var NOCUT = { s16: 1 }; // "rerouting" is short and is said right before the new route's first instruction: let it finish, then the next one
  function shab() { try { return !!(window.__SHAB_CLOSED || (window.SHAB && SHAB.closed())); } catch (e) { return false; } } // closed for Shabbos/Yom Tov: never a sound
  function play(ids) { ids = (ids || []).filter(function (x) { return !!x; }); if (!ids.length || shab()) { if (shab()) stop(); return false; }
    if (cur && NOCUT[cur] && el && !el.paused) { Q = ids.slice(); return true; }
    stop(); Q = ids.slice(); gen++; next(gen); return true; }
  function stop() { gen++; Q = []; cur = null; if (el) { try { el.pause(); } catch (e) {} } }
  function busy() { return !!cur; }
  /* on the user's tap that starts driving: lets the phone play sound later without a tap, and fetches the clips once (for no-signal spots) */
  function unlock() { try { var a = audio(); a.muted = true; a.src = url('s05'); var p = a.play(); var un = function () { try { a.pause(); } catch (e) {} a.muted = false; }; if (p && p.then) p.then(un, un); else un(); } catch (e) {}
    ['s03', 's04', 's05', 's06', 's07', 's16', 's17', 'arrived_on_right', 'dest_left', 'dest_right', 'a_take_exit', 'a_uturn', 's10', 's15', 'd_2_miles', 'd_1_mile', 'd_half_mile', 'd_quarter_mile', 'd_500ft', 'd_200ft']
      .forEach(function (id) { if (warm[id]) return; warm[id] = 1; try { fetch(url(id)).catch(function () {}); } catch (e) {} }); }
  function side(md) { md = md || ''; return md.indexOf('left') >= 0 ? 'left' : md.indexOf('right') >= 0 ? 'right' : ''; }
  /* the closest clip(s) for one maneuver. Street names, exit numbers and roundabout exits have no clip: the screen shows them. */
  function step(s) {
    var m = (s && s.maneuver) || {}, t = m.type || '', md = m.modifier || '', sd = side(md);
    if (t === 'arrive') return sd === 'right' ? ['arrived_on_right'] : sd === 'left' ? ['s17', 'dest_left'] : ['s17'];
    if (t === 'roundabout' || t === 'rotary' || t === 'roundabout turn' || t === 'exit roundabout' || t === 'exit rotary') return [];
    if (t === 'depart') return [];
    if (md === 'uturn') return ['a_uturn'];
    if (t === 'off ramp') return ['a_take_exit'];
    if (t === 'on ramp') return sd === 'left' ? ['s06'] : sd === 'right' ? ['s07'] : [];
    if (t === 'merge') return ['s10'];
    if (t === 'fork') return sd === 'left' ? ['s06'] : sd === 'right' ? ['s07'] : ['s05'];
    if (!sd) return ['s05'];
    if (md.indexOf('slight') === 0) return [sd === 'left' ? 's06' : 's07'];
    return [sd === 'left' ? 's03' : 's04'];
  }
  /* "in X" — only the US distances Yoel recorded; metric gets no distance clip (the action clip alone is still said near the turn) */
  function dist(k, us) { if (!us) return null; for (var i = DIST_US.length - 1; i >= 0; i--) if (Math.abs(k - DIST_US[i][0]) <= DIST_US[i][0] * 0.25 + 0.03) return DIST_US[i][1]; return null; }
  /* v227 (the user 3:27 PM: Yoel's voice page goes INSIDE the map): ⚙️ settings -> "🎧 all of Yoel's phrases" — ▶ plays one, ⬇ downloads it */
  var GR = [['sentence', 'זאצן'], ['distance', 'ווי ווייט'], ['action', 'טורנס'], ['destination', 'אנקומען'], ['warning', 'ווארנינגס']], LIST = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(box) { if (!box) return; var draw = function (J) { var C = (J && J.clips) || {}, h = '';
      GR.forEach(function (g) { var ids = Object.keys(C).filter(function (k) { return C[k].g === g[0]; }); if (!ids.length) return; h += '<div class="yvg">' + g[1] + '</div>';
        ids.forEach(function (k) { h += '<div class="yvr"><button type="button" class="yvp" data-yv="' + esc(k) + '" aria-label="▶">▶</button><span class="yvt" dir="rtl">' + esc(C[k].yi) + '</span><a class="yvd" href="' + url(k) + '" download="yoel_' + esc(k) + '.mp3" aria-label="⬇">⬇</a></div>'; }); });
      box.innerHTML = h || '—'; box.dataset.ok = '1'; };
    if (LIST) return draw(LIST); box.textContent = 'עס לאדט זיך...';
    fetch(BASE + 'clips.json?v=' + V).then(function (r) { return r.json(); }).then(function (j) { LIST = j; draw(j); }).catch(function () { box.textContent = 'עס האט נישט געארבעט.'; }); }
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.classList && d.classList.contains('yvl') && d.open) { var b = d.querySelector('.yvrows'); if (b && !b.dataset.ok) fill(b); } }, true);
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-yv]'); if (!b) return; e.preventDefault(); stop(); play([b.dataset.yv]); });
  window.YV = { play: play, stop: stop, busy: busy, unlock: unlock, step: step, dist: dist, url: url };
})();
