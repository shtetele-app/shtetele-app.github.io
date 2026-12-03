/* שטעטעלע מוזיק — Shtetl Music: its own dark music-player app inside Shtetl.
   window.ShtetlMusic = { route(parts, ctx), hide(), stop(), isPlaying() }
   Routes (all under #/m): '' home · singers · singer/<k> · albums · album/<id> · coll · coll/<id> · radio · page/<k> · search · now */
(function () {
  'use strict';
  var ctx = { lang: 'yi', L: function (y) { return y; }, esc: null, back: function () { location.hash = '#/'; }, stopMain: function () {} };
  function L(y, e) { return ctx.lang === 'en' ? e : y; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function hue(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function ago(d) { if (!d || d > Date.now() + 6e4) return ''; /*audit13: a pre-release album dated Jan 2027 showed "-94608 מינוט"*/ var m = Math.max(0, Math.round((Date.now() - d) / 6e4)); if (m < 60) return L(m + ' מינוט', m + 'm ago'); var h = Math.round(m / 60); if (h < 48) return L(h + ' שעה', h + 'h ago'); var dd = Math.round(h / 24); return L(dd + ' טעג', dd + 'd ago'); }

  /* ---------------- data ---------------- */
  var meta = null, alb = null, latest = null, sCache = {}, albAt = 0, latAt = 0;
  function getJSON(u, noCache) { return fetch(u, noCache ? { cache: 'no-cache' } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadMeta() { if (meta) return Promise.resolve(meta); return getJSON('/data/music_meta.json').then(function (d) { meta = d; return d; }); }
  function loadAlb() {
    if (alb && Date.now() - albAt < 600000) return Promise.resolve(alb); // v101: 2 MB — fetched only when the music box opens, then kept 10 min
    return getJSON('/data/music_albums.json', true).then(function (d) { alb = d && d.singers ? d : { singers: {} }; albAt = Date.now(); return alb; })
      .catch(function () { alb = alb || { singers: {} }; albAt = Date.now() - 90000; return alb; });
  }
  function loadLatest() {
    if (latest && Date.now() - latAt < 300000) return Promise.resolve(latest);
    return getJSON('/api/music/latest').then(function (d) { latest = d; latAt = Date.now(); return d; }).catch(function () { return latest || { albums: [], singles: [], videos: [] }; });
  }
  function loadAll() { return Promise.all([loadMeta(), loadAlb()]); }
  // v184: catalog singers (the new men-singers list) keep their albums in their own small file, loaded the first time the singer is opened
  var lazyD = {};
  function loadSinger(k) {
    var A = alb && alb.singers && alb.singers[k];
    if (!A || !A.lazy) return Promise.resolve(A);
    var have = lazyD[k];
    var p = have && have.u === A.u ? Promise.resolve(have.d) : getJSON('/data/music_s/' + encodeURIComponent(k) + '.json?u=' + (A.u || '')).then(function (d) { lazyD[k] = { u: A.u, d: d }; return d; });
    return p.then(function (d) { A.albums = (d && d.albums) || []; A.singles = (d && d.singles) || []; delete A.lazy; shwMerge(k, A); /*a2*/ return A; }).catch(function () { return A; });
  }
  // a2 (DOUBTS #9): the old "Shwekey (audio)" Topic card is folded into the full Shwekey page; its extra albums and singles are added there so nothing is lost
  function shwMerge(k, A) { if (k !== 'mus_x_yaakov_shwekey' || !A) return; var T = alb && alb.singers && alb.singers.mus_shwekey_t; if (!T) return; var ia = {}, iv = {}; (A.albums || []).forEach(function (a) { ia[a.id] = 1; }); (A.singles || []).forEach(function (x) { iv[x.v || x.id] = 1; }); A.albums = (A.albums || []).concat((T.albums || []).filter(function (a) { return !ia[a.id]; })); A.singles = (A.singles || []).concat((T.singles || []).filter(function (x) { return !iv[x.v || x.id]; })); }
  function shwK(k) { return k === 'mus_shwekey_t' && alb && alb.singers && alb.singers.mus_x_yaakov_shwekey ? 'mus_x_yaakov_shwekey' : k; } /*a2*/
  function lazyFor(id) { var ks = Object.keys((alb && alb.singers) || {}).filter(function (k) { var A = alb.singers[k]; return A.lazy && (A.aids || []).indexOf(id) >= 0; }); return ks.length ? loadSinger(ks[0]) : Promise.resolve(null); }
  var direct = null;
  var fresh = null, frAt = 0; /*v283f*/ function loadFresh() { if (fresh && Date.now() - frAt < 300000) return Promise.resolve(fresh); return getJSON('/data/music_fresh.json', true).then(function (d) { fresh = d && d.updated ? d : { albums: [], singles: [], videos: [] }; frAt = Date.now(); return fresh; }).catch(function () { return fresh || { albums: [], singles: [], videos: [] }; }); } /*v283f*/
  function frBy(x) { return (x.by || '') + (x.d ? ' · ' + ago(x.d) : ''); } /*v283f*/
  function frTrack(x) { if (x.v) return { kind: 'yt', v: x.v, t: x.t, by: frBy(x), img: x.img || '', len: x.len || 0, d: x.d }; if (x.a) return { kind: 'au', a: x.a, t: x.t, by: frBy(x), img: x.img || '', len: 0, d: x.d }; return null; } /*v283f*/
  function frKey(t) { return String((t && t.t) || '').toLowerCase().replace(/[^0-9a-z\u05d0-\u05ea]+/g, '').slice(0, 24); } /*v283f*/
  function loadDirect() { if (direct) return Promise.resolve(direct); return getJSON('/data/music_direct.json').then(function (d) { direct = d || { albums: [] }; return direct; }).catch(function () { return { albums: [] }; }); }
  function src(k, more) {
    var c = sCache[k];
    if (c && !more) return Promise.resolve(c);
    var u = '/api/s/' + encodeURIComponent(k);
    if (more && c) { var last = c.items[c.items.length - 1]; var m = last && /(\d+)\/?$/.exec(last.u || ''); u += '?p=' + (c.p + 1) + (m && /^y24/.test(k) ? '&c=' + m[1] : ''); }
    return getJSON(u).then(function (d) {
      var items = (d.items || []);
      if (!c || !more) { c = sCache[k] = { items: [], seen: {}, p: 0, more: !!d.more }; } else { c.p++; c.more = !!d.more; }
      items.forEach(function (it) { if (!c.seen[it.u]) { c.seen[it.u] = 1; c.items.push(it); } });
      if (more && !items.length) c.more = false;
      return c;
    });
  }
  function singers() {
    var out = [], have = {};
    (meta.singers || []).forEach(function (s) { have[s.k] = 1; out.push(s); });
    Object.keys((alb && alb.singers) || {}).forEach(function (k) { if (!have[k] && shwK(k) === k) { /*a2*/ var a = alb.singers[k]; out.push({ k: k, n: a.name_en || k, y: a.name_yi || a.name_en || k, img: null, stream: null }); } });
    return out;
  }
  function singer(k) { k = shwK(k); /*a2*/ return singers().filter(function (s) { return s.k === k; })[0]; }
  function sName(s) { return s ? L(s.y || s.n, s.n || s.y) : ''; }
  function radio(k) { return (meta.radio || []).filter(function (r) { return r.k === k; })[0]; }
  function allAlbums() {
    var out = [];
    Object.keys((alb && alb.singers) || {}).forEach(function (k) { (alb.singers[k].albums || []).forEach(function (a) { if (a.tracks && a.tracks.length) out.push({ a: a, k: k }); }); });
    out.sort(function (x, y) { return (+y.a.year || 0) - (+x.a.year || 0); });
    return out;
  }
  function findAlbum(id) { return allAlbums().filter(function (x) { return x.a.id === id; })[0]; }

  /* ---------------- tracks ---------------- */
  function ytImg(v) { return 'https://i.ytimg.com/vi/' + v + '/mqdefault.jpg'; }
  function tAlbum(tr, a, k) { return { kind: 'yt', v: tr.v, t: tr.t, by: sName(singer(k)), img: a.img || '', len: tr.len || 0, al: a.id }; }
  function tSingle(s, k) { return { kind: 'yt', v: s.v, t: s.t, by: sName(singer(k)), img: s.img || ytImg(s.v), len: s.len || 0, vid: s.kind === 'video' }; }
  function tItem(it, by) {
    if (it.v) return { kind: 'yt', v: it.v, t: it.t, by: by || '', img: it.im || ytImg(it.v), len: it.len || 0, vid: true };
    if (it.a) return { kind: 'au', a: it.a, t: it.t, by: by || '', img: it.im || '', len: it.len || 0 };
    return null;
  }
  function tRadio(r) { return { kind: 'live', a: r.u, t: r.y, by: L('24 שעה סטרים', '24-hour stream'), img: '', rk: r.k }; }
  function sameT(a, b) { return a && b && a.kind === b.kind && (a.v || a.a) === (b.v || b.a); }

  /* ---------------- player state ---------------- */
  var saved = ls('smx_q', null) || {};
  var Q = Array.isArray(saved.q) ? saved.q : [], qi = saved.i | 0, orig = null, shuf = !!saved.sh, rep = saved.r || 'off';
  if (qi >= Q.length) qi = 0;
  try { var _yl = Q[Q.length - 1]; if (_yl && _yl.yc) setTimeout(function () { loadYTC(_yl.yc).catch(function () {}); }, 1200); } catch (e) {} /*v256y: a saved Shabbos/Yom Tov queue knows its next album after a reload*/
  var errRun = 0, userPaused = false, bgTries = 0, bgStopped = false, loaded = false, playing = false, aud = null, yt = null, ytReady = null, ytPending = null, tick = null, note = '';
  function cur() { return Q[qi] || null; }
  /*v335ao*/ var aoOn = ls('smx_ao', 1) !== 0; // 🎧 sound only (the user Nov 10 8:35 PM "only sound, not video, everything"): default on, remembered
  function aoSet(v) { /*v335ao*/ aoOn = !!v; lss('smx_ao', aoOn ? 1 : 0); if (npOn) renderNP(); lastMiniKey = ''; paint(); flash(aoOn ? L('🎧 נאר הערן — קיין ווידעא', '🎧 Sound only — no video') : L('📺 מיט ווידעא', '📺 With video')); }
  function aoBar() { /*v335ao*/ return '<div class="smx-ao" role="group"><button data-act="ao1" aria-pressed="' + aoOn + '">🎧 ' + L('נאר הערן', 'Sound only') + '</button><button data-act="ao0" aria-pressed="' + !aoOn + '">📺 ' + L('ווידעא', 'Video') + '</button></div>'; }
  /*v336sp*/ var spM = null, spP = null; // YouTube id -> Spotify track id (data/music_spotify.json, matched by title + singer on Spotify's own pages)
  function spLoad() { if (spP) return spP; spP = getJSON('/data/music_spotify.json').then(function (d) { spM = (d && d.m) || {}; if (npOn) { var c = cur(); if (c && spM[c.v]) renderNP(); } return spM; }).catch(function () { spM = {}; return spM; }); return spP; }
  /*v337spe*/ var spNow = null, spC = null, spApiP = null, spPos = 0, spDur = 0, spLast = 0, spPv = false, spLen = 0, spT0 = 0; // a matched song plays from Spotify's own player (embed) inside the app
  function spApi() { if (spApiP) return spApiP; spApiP = new Promise(function (res) { window.onSpotifyIframeApiReady = function (API) { res(API); }; var s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.head.appendChild(s); }); return spApiP; }
  function spUse(c) { return !!(c && c.kind === 'yt' && c.v && spM && spM[c.v] && /^[A-Za-z0-9]{22}$/.test(spM[c.v]) && !spPv); }
  function spHost() { var h = $('#smx-spe'); if (!h) { h = document.createElement('div'); h.id = 'smx-spe'; h.className = 'smx-spe'; h.innerHTML = '<div id="smx-spi"></div>'; document.body.appendChild(h); } return h; }
  function spPlace() {
    var h = $('#smx-spe'); if (!h) return;
    if (!spNow) { h.className = 'smx-spe off'; h.style.cssText = 'left:0;bottom:0;width:300px;height:80px;'; return; }
    var s = npOn && np && $('#smx-spslot', np), r = s && s.getBoundingClientRect();
    if (r && r.width) { h.className = 'smx-spe on'; h.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;'; }
    else { h.className = 'smx-spe off'; h.style.cssText = 'left:0;bottom:0;width:300px;height:80px;'; } // not on screen: tiny + see-through, keeps playing
  }
  function spUpd(e) {
    var d = (e && e.data) || {}; if (!spNow || (d.playingURI && d.playingURI !== 'spotify:track:' + spNow)) return;
    var c = cur(); spDur = d.duration || 0; spPos = d.position || 0;
    if (spDur && spDur < 31500 && (!spLen || spLen > 45)) { spPv = true; spFallback(c); return; } // only a 30 s preview (not logged in): play the whole song from YouTube instead
    var end = spLast > 0 && spDur && spLast > spDur - 2500 && (d.position >= spDur - 400 || (d.isPaused && d.position < 1500));
    spLast = spPos;
    if (end) { spLast = 0; if (rep === 'one') { try { spC.seek(0); spC.resume(); } catch (x) {} } else next(true); return; }
    if (!d.isBuffering) { var p = !d.isPaused; if (p !== playing) { playing = p; if (p) errRun = 0; paint(); } }
  }
  function spPlay(c) {
    var id = spM[c.v]; spNow = id; spPos = 0; spDur = 0; spLast = 0; spLen = c.len || 0; spT0 = Date.now(); spHost(); spPlace(); setTimeout(function () { if (spNow === id && !spDur && !userPaused) spFallback(cur()); }, 12000); // Spotify did not answer: play it from YouTube
    spApi().then(function (API) {
      if (spNow !== id) return;
      if (!spC) { API.createController($('#smx-spi'), { uri: 'spotify:track:' + id, width: '100%', height: 80 }, function (C) { spC = C; C.addListener('ready', function () { if (spNow && !userPaused) try { C.play(); } catch (x) {} }); C.addListener('playback_update', spUpd); C.addListener('error', function () { spFallback(cur()); }); }); }
      else { try { spC.loadUri('spotify:track:' + id); spC.play(); } catch (x) {} }
    });
  }
  function spStop() { if (spNow && spC) try { spC.pause(); } catch (x) {} spNow = null; spPlace(); }
  function spFallback(c) { /*v337spe*/ var was = spNow; spStop(); if (!c || c.kind !== 'yt') return; if (was) { lastMiniKey = ''; playYT(c.v); if (npOn) renderNP(); paint(); } }
  function spBox(c) { /*v336sp + v337spe*/
    if (!c || c.kind !== 'yt' || !c.v) return '';
    if (!spM) { spLoad(); return ''; }
    var id = spM[c.v]; if (!id || !/^[A-Za-z0-9]{22}$/.test(id)) return '';
    var w = 'https://open.spotify.com/track/' + id, and = /Android/i.test(navigator.userAgent);
    var href = and ? 'intent://open.spotify.com/track/' + id + '#Intent;scheme=https;package=com.spotify.music;S.browser_fallback_url=' + encodeURIComponent(w) + ';end' : w;
    var app = '<a class="smx-spb sm" href="' + esc(href) + '" data-sp="' + id + '"' + (and ? '' : ' target="_blank" rel="noopener"') + '>📱 ' + L('עפענען אין די Spotify אפ', 'Open in the Spotify app') + '</a>';
    if (spNow === id) return '<div class="smx-sp"><div class="smx-spt">🟢 ' + L('שפילט פון Spotify', 'Playing from Spotify') + '</div><div class="smx-spslot" id="smx-spslot"></div>' + app + '</div>';
    if (spPv) return '<div class="smx-sp"><small>🔑 ' + L('Spotify לאזט דא הערן נאר 30 סעקונדעס, ווייל מ׳איז נישט אריינגעלאגט אין Spotify אין Chrome. דערווייל שפילט עס פון YouTube.', 'Spotify only gives 30 seconds here when you are not logged in to Spotify in Chrome. Meanwhile it plays from YouTube.') + '</small><a class="smx-splog" href="https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F" target="_blank" rel="noopener">' + L('לאגט אריין אין Spotify איינמאל', 'Log in to Spotify once') + '</a>' + app + '</div>';
    return '<div class="smx-sp">' + app + '</div>';
  }
  function aoNote(c) { /*v335ao*/
    if (spNow && c && c.kind === 'yt') return ''; /*v337spe*/
    if (c.kind === 'yt' && !aoOn) return '';
    if (c.kind === 'yt') return '<div class="smx-aotip">' + L('🎧 נאר הערן, קיין ווידעא. א ליד פון YouTube שטעלט זיך אפ ווען מ׳גייט ארויס פון די אפ אדער מ׳מאכט צו די סקרין — YouTube לאזט עס נישט.<br>🎙️ חזנות און קלעזמער, און 📻 די סטרימס, שפילן ווייטער אויך מיט א פארמאכטע סקרין.', '🎧 Sound only, no video. A YouTube song stops when you leave the app or turn the screen off — YouTube does not allow it.<br>🎙️ Chazzanus & klezmer and 📻 the streams keep playing with the screen off.') + '</div><button class="smx-aorad" data-go="#/m/radio">📻 ' + L('הערן א 24-שעה סטרים', 'Hear a 24-hour stream') + '</button>';
    return '<div class="smx-aotip">' + L('🎧 שפילט ווייטער אויך מיט א פארמאכטע סקרין', '🎧 Keeps playing with the screen off') + '</div>';
  }
  function save() { lss('smx_q', { q: Q.slice(0, 400), i: qi, sh: shuf, r: rep, p: loaded ? Math.floor(pos()) : (saved.p || 0), pl: !!playing, t: Date.now() }); }
  var resumeP = (saved && saved.p && saved.t && Date.now() - saved.t < 8 * 3600e3) ? saved.p : 0; // v96: after Android drops the app, the song continues from where it was

  function getAud() {
    if (aud) return aud;
    aud = document.createElement('audio'); aud.preload = 'none'; aud.setAttribute('playsinline', ''); aud.className = 'smx-aud'; document.body.appendChild(aud);
    aud.addEventListener('ended', function () { onEnded(); });
    aud.addEventListener('playing', function () { playing = true; errRun = 0; paint(); });
    aud.addEventListener('pause', function () { var c = cur(); if (c && c.kind !== 'yt') { if (document.visibilityState === 'hidden' && !userPaused && !aud.ended && bgTries < 3) { bgTries++; bgStopped = true; setTimeout(function () { if (!userPaused) aud.play().catch(function () {}); }, 500); return; } playing = false; paint(); } });
    aud.addEventListener('timeupdate', progress);
    aud.addEventListener('error', function () { var c = cur(); if (!c || c.kind === 'yt' || !aud.getAttribute('src')) return; if (skipErr(c)) return; flash(L('⚠️ קען נישט שפילן — גייט צום נעקסטן', '⚠️ Could not play — skipping')); playing = false; paint(); setTimeout(function () { if (cur() === c) next(true); }, 1500); });
    return aud;
  }
  function loadYT() {
    if (!ytReady) ytReady = new Promise(function (res) {
      if (window.YT && window.YT.Player) return res();
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { try { if (prev) prev(); } catch (e) {} res(); };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) { var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
      else { var w = setInterval(function () { if (window.YT && window.YT.Player) { clearInterval(w); res(); } }, 200); }
    });
    return ytReady;
  }
  function ytHost() {
    var h = $('#smx-yt');
    if (!h) { h = document.createElement('div'); h.id = 'smx-yt'; h.className = 'smx-yt'; h.innerHTML = '<div id="smx-ytp"></div>'; document.body.appendChild(h); }
    return h;
  }
  function playYT(v) {
    ytHost(); placeYT();
    loadYT().then(function () {
      if (cur() && cur().v !== v) return;
      if (!yt) {
        yt = new YT.Player('smx-ytp', {
          videoId: v, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
          playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, controls: 1, fs: 1, iv_load_policy: 3 }, // v105: YouTube's own ⛶ (its fullscreen is what Android turns into the small window)
          events: {
            onReady: function (e) { try { var fr = e.target.getIframe(); var al = fr.getAttribute('allow') || ''; if (!/fullscreen/.test(al)) fr.setAttribute('allow', (al ? al + '; ' : '') + 'fullscreen'); if (!/picture-in-picture/.test(al)) fr.setAttribute('allow', fr.getAttribute('allow') + '; picture-in-picture'); fr.setAttribute('allowfullscreen', ''); } catch (x) {} e.target.playVideo(); },
            onStateChange: function (e) {
              if (e.data === 0) onEnded();
              else if (e.data === 1) { playing = true; errRun = 0; bgTries = 0; paint(); }
              else if (e.data === 2) {
                // Leaving the app: the YouTube player pauses itself when the page is hidden. Unless he pressed pause, ask it to keep going.
                if (document.visibilityState === 'hidden' && !userPaused && bgTries < 6) { bgTries++; bgStopped = true; setTimeout(function () { try { if (!userPaused) yt.playVideo(); } catch (x) {} }, 400 * bgTries); return; }
                playing = false; paint();
              }
            },
            onError: function (e) { var c = cur(); if (skipErr(c)) return; flash(L('⚠️ דאס ליד קען מען נישט שפילן דא — גייט צום נעקסטן', '⚠️ This track can\'t play here — skipping')); setTimeout(function () { if (cur() === c) next(true); }, 1200); }
          }
        });
      } else { try { yt.loadVideoById(v); } catch (e) {} }
    });
  }
  function skipErr(c) {
    errRun++;
    if (errRun < 3 && Q.length > 1) return false;
    errRun = 0; playing = false; paint();
    flash(L('⚠️ קען נישט שפילן יעצט — פרובירט שפעטער אדער אן אנדער ליד', '⚠️ Can\'t play right now — try later or another track'));
    return true;
  }
  function ytStop() { if (yt && yt.pauseVideo) try { yt.pauseVideo(); } catch (e) {} }
  function start() {
    var c = cur(); if (!c) return;
    try { ctx.stopMain(); } catch (e) {}
    loaded = true; note = ''; userPaused = false; bgTries = 0;
    var rp = resumeP; resumeP = 0;
    if (rp > 5) { if (c.kind === 'yt') setTimeout(function () { try { if (cur() === c && yt && yt.seekTo) yt.seekTo(rp, true); } catch (e) {} }, 2500); else if (c.kind !== 'live') { var A0 = getAud(); A0.addEventListener('loadedmetadata', function () { try { A0.currentTime = rp; } catch (e) {} }, { once: true }); } }
    if (c.kind === 'yt') { if (aud) { aud.pause(); aud.removeAttribute('src'); aud.load(); } if (spUse(c)) { ytStop(); spPlay(c); } else { spStop(); playYT(c.v); } } /*v337spe*/
    else { ytStop(); spStop(); var a = getAud(); a.src = c.a; var p = a.play(); if (p && p.catch) p.catch(function () { playing = false; paint(); }); }
    playing = true; save(); setMS(); paint(); if (npOn) renderNP(); refreshMarks(); placeYT();
  }
  function playList(list, i, shuffle) {
    list = list.filter(Boolean); if (!list.length) return; resumeP = 0;
    Q = list.slice(); orig = null; qi = Math.max(0, Math.min(i || 0, Q.length - 1)); shuf = false;
    if (shuffle) { qi = Math.floor(Math.random() * Q.length); toggleShuffle(true); qi = 0; }
    start();
  }
  function toggle() {
    var c = cur(); if (!c) return;
    if (!loaded) return start();
    if (spNow && c.kind === 'yt') { if (!spC) return start(); userPaused = !!playing; try { if (playing) spC.pause(); else { try { ctx.stopMain(); } catch (x) {} spC.resume(); } } catch (x) {} return; } /*v337spe*/
    if (c.kind === 'yt') { if (!yt || !yt.getPlayerState) return start(); userPaused = !!playing; if (playing) yt.pauseVideo(); else { try { ctx.stopMain(); } catch (e) {} yt.playVideo(); } }
    else { var a = getAud(); userPaused = !!playing; if (playing) a.pause(); else { try { ctx.stopMain(); } catch (e) {} if (c.kind === 'live') { a.src = c.a; } a.play().catch(function () {}); } }
  }
  function onEnded() { if (rep === 'one') { seek(0); var c = cur(); if (spNow && c.kind === 'yt') { try { spC.resume(); } catch (x) {} return; } /*v337spe*/ if (c.kind === 'yt') yt && yt.playVideo(); else getAud().play().catch(function () {}); return; } next(true); }
  function moreQ() { // v252 (the user: "always go to the next … not only five times"): the list is done — carry on with more music instead of stopping
    var c = cur(); if (!c || c.kind === 'live') return false;
    if (c.yc) return ytMore(); /*v256y: a Shabbos / Yom Tov collection goes on with its own next album*/
    var have = {}; Q.forEach(function (t) { if (t) have[t.v || t.a] = 1; }); var pool = [];
    if (c.kind === 'au') { Object.keys(lists).forEach(function (n) { if (/^dir\d+$/.test(n)) (lists[n] || []).forEach(function (t) { if (t && t.a && !have[t.a]) pool.push(t); }); }); }
    else { ['hnew', 'hsi', 'hvi', 'hal'].forEach(function (n) { (lists[n] || []).forEach(function (t) { if (t && t.kind === 'yt' && t.v && !have[t.v]) { have[t.v] = 1; pool.push(t); } }); });
      try { allAlbums().forEach(function (x) { (x.a.tracks || []).forEach(function (tr) { if (tr && tr.v && !have[tr.v]) { have[tr.v] = 1; pool.push(tAlbum(tr, x.a, x.k)); } }); }); } catch (e) {} }
    if (!pool.length) return false;
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var add = pool.slice(0, 40); Q = Q.concat(add); if (orig) orig = orig.concat(add); return true;
  }
  function next(auto) {
    if (!Q.length) return;
    if (qi < Q.length - 1) qi++; else if (rep === 'all') qi = 0; else if (moreQ()) qi++; else qi = 0; /*v252n: never stops at the end of a list*/
    start();
  }
  function prev() {
    if (!Q.length) return;
    if (pos() > 3 && cur().kind !== 'live') { seek(0); return; }
    if (qi > 0) qi--; else if (rep === 'all') qi = Q.length - 1;
    start();
  }
  function pos() { var c = cur(); if (!c || !loaded) return 0; if (spNow && c.kind === 'yt') return spPos / 1000; /*v337spe*/ if (c.kind === 'yt') return yt && yt.getCurrentTime ? yt.getCurrentTime() || 0 : 0; return aud ? aud.currentTime || 0 : 0; }
  function dur() { var c = cur(); if (!c) return 0; if (c.kind === 'live') return 0; if (spNow && c.kind === 'yt') return spDur / 1000 || c.len || 0; /*v337spe*/ if (c.kind === 'yt') return (yt && yt.getDuration && yt.getDuration()) || c.len || 0; return (aud && isFinite(aud.duration) && aud.duration) || c.len || 0; }
  function seek(t) { var c = cur(); if (!c) return; if (spNow && c.kind === 'yt') { try { spC.seek(t); } catch (x) {} return; } /*v337spe*/ if (c.kind === 'yt') { if (yt && yt.seekTo) yt.seekTo(t, true); } else if (aud && c.kind !== 'live') aud.currentTime = t; }
  function toggleShuffle(force) {
    if (!Q.length) { shuf = !shuf; save(); paint(); return; }
    var c = cur();
    if (force === true || !shuf) {
      orig = Q.slice(); var rest = Q.slice(0, qi).concat(Q.slice(qi + 1));
      for (var i = rest.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
      Q = [c].concat(rest); qi = 0; shuf = true;
    } else {
      if (orig && orig.length) { var k = orig.indexOf(c); if (k < 0) k = orig.findIndex(function (x) { return sameT(x, c); }); Q = orig; qi = Math.max(0, k); }
      orig = null; shuf = false;
    }
    save(); paint();
  }
  function cycleRepeat() { rep = rep === 'off' ? 'all' : rep === 'all' ? 'one' : 'off'; save(); paint(); }
  function addToQueue(t, nextUp) { if (!t) return; if (!Q.length) { Q = [t]; qi = 0; } else Q.splice(nextUp ? qi + 1 : Q.length, 0, t); if (orig) orig.push(t); save(); flash(L('✅ צוגעלייגט צו וואס קומט', '✅ Added to queue')); paint(); }
  function setMS() {
    if (!('mediaSession' in navigator)) return;
    var c = cur(); if (!c) return;
    try {
      var art = c.img ? [{ src: c.img, sizes: '512x512' }] : [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }];
      navigator.mediaSession.metadata = new MediaMetadata({ title: c.t || '', artist: c.by || '', album: L('שטעטעלע מוזיק', 'Shtetl Music'), artwork: art });
      navigator.mediaSession.setActionHandler('play', function () { if (!playing) toggle(); });
      navigator.mediaSession.setActionHandler('pause', function () { if (playing) toggle(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { next(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { prev(); });
      try { navigator.mediaSession.setActionHandler('seekto', function (d) { seek(d.seekTime); }); } catch (e) {}
      try { navigator.mediaSession.setActionHandler('seekbackward', function (d) { seek(Math.max(0, pos() - ((d && d.seekOffset) || 15))); }); navigator.mediaSession.setActionHandler('seekforward', function (d) { seek(pos() + ((d && d.seekOffset) || 30)); }); } catch (e) {}
      try { navigator.mediaSession.setActionHandler('stop', function () { userPaused = true; if (playing) toggle(); }); } catch (e) {}
    } catch (e) {}
  }
  function msState() {
    if (!('mediaSession' in navigator)) return;
    try { navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (e) {}
    try { var d = dur(), p = pos(); if (d && navigator.mediaSession.setPositionState) navigator.mediaSession.setPositionState({ duration: d, position: Math.min(p, d), playbackRate: 1 }); } catch (e) {}
  }
  // Coming back to the app: if the phone stopped a song while he was out (and he didn't press pause), carry on.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var c = cur(); if (!c || !loaded || userPaused || !bgStopped) return;
    bgStopped = false; bgTries = 0;
    if (c.kind === 'yt' && yt && yt.getPlayerState && yt.getPlayerState() !== 1) { try { yt.playVideo(); } catch (e) {} }
    else if (c.kind !== 'yt' && aud && aud.paused) aud.play().catch(function () {});
  });
  function flash(t) {
    var n = $('#smx-toast'); if (!n) { n = document.createElement('div'); n.id = 'smx-toast'; n.className = 'smx-toast'; document.body.appendChild(n); }
    n.textContent = t; n.classList.add('on'); clearTimeout(flash.t); flash.t = setTimeout(function () { n.classList.remove('on'); }, 2600);
  }

  /* ---------------- shell ---------------- */
  var root = null, view = null, np = null, mini = null, shown = false, npOn = false, curRoute = '';
  var TABS = [['', '🏠', 'היים', 'Home'], ['singers', '🎤', 'זינגער', 'Singers'], ['albums', '💿', 'אלבומען', 'Albums'], ['coll', '🎶', 'קאלעקשנס', 'Collections'], ['search', '🔍', 'זוכן', 'Search']];
  function build() {
    if (root) return;
    root = document.createElement('div'); root.className = 'smx'; root.id = 'smx';
    root.innerHTML =
      '<header class="smx-head"><div class="smx-logo"><span class="smx-logo-i">🎧</span><b class="smx-logo-t"></b></div><button class="smx-backbtn" data-act="exit"></button></header>' +
      '<main class="smx-view"></main>' +
      '<nav class="smx-tabs"></nav>' +
      '<section class="smx-np" hidden></section>';
    document.body.appendChild(root);
    view = $('.smx-view', root); np = $('.smx-np', root);
    mini = document.createElement('div'); mini.className = 'smx-mini'; mini.hidden = true; document.body.appendChild(mini);
    root.addEventListener('click', onClick); mini.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    np.addEventListener('scroll', placeYT, { passive: true });
    window.addEventListener('resize', placeYT);
    tick = setInterval(function () { if (playing && cur() && cur().kind === 'yt') progress(); }, 500);
  }
  function chrome() {
    root.dir = ctx.lang === 'en' ? 'ltr' : 'rtl'; mini.dir = root.dir;
    $('.smx-logo-t', root).textContent = L('שטעטעלע מוזיק', 'Shtetl Music');
    $('.smx-backbtn', root).innerHTML = L('<i>‹</i><span>צוריק צו<br>שטעטעלע</span>', '<i>‹</i><span>Back to<br>Shtetele</span>');
    var r0 = curRoute.split('/')[0];
    var map = { singer: 'singers', album: 'albums', coll: 'coll', radio: '', page: '' };
    var act = map.hasOwnProperty(r0) ? map[r0] : r0;
    $('.smx-tabs', root).innerHTML = TABS.map(function (t) { return '<button class="smx-tab' + (act === t[0] ? ' on' : '') + '" data-go="#/m' + (t[0] ? '/' + t[0] : '') + '"><i>' + t[1] + '</i><span>' + L(t[2], t[3]) + '</span></button>'; }).join('');
  }

  /* ---------------- pieces ---------------- */
  function art(img, key, cls, icon) {
    var h = hue(key);
    var fb = '<span class="smx-fb" style="background:linear-gradient(135deg,hsl(' + h + ',55%,32%),hsl(' + ((h + 50) % 360) + ',60%,14%))">' + (icon || '🎵') + '</span>';
    return '<span class="smx-art ' + (cls || '') + '">' + fb + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</span>';
  }
  function sec(title, more, body) { return '<section class="smx-sec"><div class="smx-sech"><h2>' + title + '</h2>' + (more ? '<button class="smx-more" data-go="' + more + '">' + L('אלעס ›', 'All ›') + '</button>' : '') + '</div>' + body + '</section>'; }
  function hrow(html) { return '<div class="smx-hrow">' + html + '</div>'; }
  function albTile(x) { return '<button class="smx-card" data-go="#/m/album/' + encodeURIComponent(x.a.id) + '">' + art(x.a.img, x.a.id, 'sq') + '<b dir="auto">' + esc(x.a.t) + '</b><small dir="auto">' + esc(sName(singer(x.k))) + (x.a.year ? ' · ' + esc(x.a.year) : '') + '</small></button>'; }
  function itemTile(t, list, i, icon) { return '<button class="smx-card" data-pl="' + list + '" data-i="' + i + '">' + art(t.img, t.v || t.a, 'sq' + (t.vid ? ' wide' : ''), icon) + '<b dir="auto">' + esc(t.t) + '</b><small dir="auto">' + esc(t.by || '') + '</small><em class="smx-pbadge">▶</em></button>'; }
  function singerTile(s) { return '<button class="smx-sing" data-go="#/m/singer/' + encodeURIComponent(s.k) + '">' + art(s.img, s.k, 'round', '🎤') + '<b dir="auto">' + esc(sName(s)) + '</b></button>'; }
  function radioTile(r, list, i) { return '<button class="smx-card smx-live" data-pl="' + list + '" data-i="' + i + '">' + art('', r.k, 'sq', '📻') + '<b dir="auto">' + esc(r.y) + '</b><small>' + L('24 שעה', '24 hours') + ' <span class="smx-dot"></span></small></button>'; }
  function collTile(c) { var h = hue(c.id); return '<button class="smx-coll" data-go="#/m/coll/' + c.id + '" style="background:linear-gradient(135deg,hsl(' + h + ',60%,38%),hsl(' + ((h + 40) % 360) + ',65%,18%))"><i>' + c.ic + '</i><b dir="auto">' + esc(L(c.y, c.n)) + '</b></button>'; }
  function trackRow(t, list, i, num) {
    var c = cur(), on = c && sameT(c, t);
    return '<div class="smx-tr' + (on ? ' on' : '') + '"><button class="smx-trm" data-pl="' + list + '" data-i="' + i + '">' + (num ? '<span class="smx-num">' + (on && playing ? '<span class="smx-eq"><i></i><i></i><i></i></span>' : (i + 1)) + '</span>' : art(t.img, t.v || t.a, 'sm' + (t.vid ? ' wide' : ''))) +
      '<span class="smx-trt"><b dir="auto">' + esc(t.t) + '</b><small dir="auto">' + esc(t.by || '') + (t.vid ? ' · ' + L('ווידעא', 'video') : '') + (t.d ? ' · ' + ago(t.d) : '') + '</small></span>' +
      (t.len ? '<span class="smx-len">' + fmt(t.len) + '</span>' : '') + '</button><button class="smx-add" data-add="' + list + '" data-i="' + i + '" aria-label="' + L('צולייגן', 'Add to queue') + '">＋</button></div>';
  }
  var lists = {};   // name → array of tracks (for data-pl)
  function playBtns(list, n) { return '<div class="smx-pbtns"><button class="smx-big" data-pl="' + list + '" data-i="0">▶ ' + L('שפילט אלעס', 'Play all') + '</button>' + (n > 1 ? '<button class="smx-big ghost" data-shuf="' + list + '">🔀 ' + L('מישן', 'Shuffle') + '</button>' : '') + '</div>'; }
  function loading() { return '<div class="smx-skel"></div><div class="smx-skel"></div><div class="smx-skel"></div>'; }
  function empty(t) { return '<div class="smx-empty">' + t + '</div>'; }

  /* ---------------- v256y: 🕯️ שבת און יום טוב — big collections, whole albums one after the other, endless ---------------- */
  var ytv = { idx: null, c: {} };
  function loadYTI() { if (ytv.idx) return Promise.resolve(ytv.idx); return getJSON('/data/yomtov/index.json').then(function (d) { ytv.idx = d; return d; }); }
  function loadYTC(id) { var b = String(id).split(':')[0]; if (ytv.c[b]) return Promise.resolve(ytv.c[b]); return getJSON('/data/yomtov/' + encodeURIComponent(b) + '.json').then(function (d) { ytv.c[b] = d; return d; }); }
  function ytHrs(s) { var h = Math.round((s || 0) / 3600); return h >= 1 ? h + ' ' + L('שעה', 'hours') : Math.round((s || 0) / 60) + ' ' + L('מינוט', 'min'); }
  function ytAlbs(id) { var p = String(id).split(':'), C = ytv.c[p[0]]; if (!C) return null; var A = C.albums || []; if (!p[1]) return A.map(function (a, i) { return i; }); return A.map(function (a, i) { return (a.g || '').indexOf(p[1]) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; }); }
  function ytTracks(id, ai) {
    var C = ytv.c[String(id).split(':')[0]], a = C && C.albums[ai]; if (!a) return [];
    var nm = a.mix ? L(a.t, a.te || a.t) : a.t, by = L(a.byy || a.by || '', a.by || a.byy || '');
    return (a.tr || []).map(function (r) { return { kind: 'yt', v: r[0], t: r[1], by: (a.mix ? (r[3] || '') : by) + (nm ? ' · ' + nm : ''), img: a.img || '', len: r[2] || 0, yc: id, ya: ai }; });
  }
  function ytFrom(id, ai, min) { // album ai, then the next albums of the collection in order (wraps), until about `min` tracks
    var ix = ytAlbs(id) || [], out = [], k = ix.indexOf(ai); if (k < 0) k = 0;
    for (var n = 0; n < ix.length && out.length < (min || 40); n++) out = out.concat(ytTracks(id, ix[(k + n) % ix.length]));
    return out;
  }
  function ytMore() { // the queue reached its end: go on with the NEXT album of the same collection (never random music, never stops)
    var last = Q[Q.length - 1]; if (!last || !last.yc) return false;
    if (!ytv.c[String(last.yc).split(':')[0]]) { loadYTC(last.yc).catch(function () {}); return false; }
    var ix = ytAlbs(last.yc) || []; if (!ix.length) return false;
    var k = ix.indexOf(last.ya), add = [];
    for (var n = 1; n <= ix.length && add.length < 30; n++) add = add.concat(ytTracks(last.yc, ix[(k + n) % ix.length]));
    if (!add.length) return false;
    if (!orig && qi > 150) { var cut = qi - 10; Q.splice(0, cut); qi -= cut; }
    Q = Q.concat(add); if (orig) orig = orig.concat(add); return true;
  }
  function ytPlay(spec) {
    var p = String(spec).split('|'), id = p[0];
    loadYTC(id).then(function () {
      var ix = ytAlbs(id) || []; if (!ix.length) return;
      var ai = p[1] === 'r' ? ix[Math.floor(Math.random() * ix.length)] : +p[1] || ix[0];
      if (p[1] === '0' || p[1] === '') ai = ix[0];
      playList(ytFrom(id, ai, 40), 0); refreshMarks();
      flash(L('▶ שפילט אלבום נאך אלבום — נאן־סטאפ', '▶ Album after album — non-stop'));
    }).catch(function () { flash(L('📶 קען נישט לאדן', '📶 Could not load')); });
  }
  function ytBanner() {
    return '<button class="smx-ytban" data-go="#/m/ytov"><i>🕯️</i><span><b>' + L('שבת און יום טוב', 'Shabbos & Yom Tov') + '</b><small>' + L('גרויסע קאלעקשנס · אלבום נאך אלבום, נאן־סטאפ', 'Big collections · album after album, non-stop') + '</small></span><em>›</em></button>';
  }
  function vYtov(id) {
    if (!id) return loadYTI().then(function (I) {
      var tot = 0; (I.colls || []).forEach(function (c) { tot += c.secs || 0; });
      return '<div class="smx-chero smx-ythero"><i>🕯️</i><h1>' + L('שבת און יום טוב', 'Shabbos & Yom Tov') + '</h1><small>' + L('דריקט אויף א קאלעקשן: עס שפילט איין גאנצן אלבום נאכן אנדערן, ביזן סוף, און נאכדעם נאכאמאל פון אנהייב.', 'Tap a collection: whole albums play one after the other, to the end, then again from the start.') + '</small></div>' +
        '<div class="smx-ytgrid">' + (I.colls || []).map(function (c) {
          var hh = hue('yt' + c.id);
          return '<button class="smx-ytc" data-go="#/m/ytov/' + c.id + '" style="background:linear-gradient(150deg,hsl(' + hh + ',55%,30%),hsl(' + ((hh + 40) % 360) + ',60%,13%))"><i>' + c.ic + '</i><b dir="auto">' + esc(L(c.y, c.e)) + '</b><small>⏱️ ' + ytHrs(c.secs) + ' · ' + (c.na || 0) + ' ' + L('אלבומען', 'albums') + '</small></button>';
        }).join('') + '</div>' +
        '<p class="smx-ytnote">' + L('די שעות זענען אמת: נאר ריינע, פאסיגע מוזיק פון אידישע זינגער (נאר מענער), יעדעס ליד נאר איינמאל. ', 'The hours are the real count: only clean, fitting music by Jewish singers (men only), every song once. ') + L('אינאיינעם', 'In all') + ' ' + ytHrs(tot) + '.</p>';
    });
    var p = String(id).split(':'), base = p[0];
    return Promise.all([loadYTC(base), loadMeta()]).then(function (r) {
      var C = r[0], A = C.albums || [], ix = ytAlbs(id) || [], secs = 0, na = 0;
      ix.forEach(function (i) { (A[i].tr || []).forEach(function (t) { secs += t[2] || 0; }); if (!A[i].mix) na++; });
      var rs = (C.radio || []).map(radio).filter(Boolean); lists.ytr = rs.map(tRadio);
      var h = '<div class="smx-chero" style="background:linear-gradient(160deg,hsl(' + hue('yt' + base) + ',60%,36%),transparent)"><i>' + C.ic + '</i><h1 dir="auto">' + esc(L(C.y, C.e)) + '</h1><small>⏱️ ' + ytHrs(secs) + ' · ' + na + ' ' + L('אלבומען', 'albums') + ' · ' + L('אלבום נאך אלבום, נאן־סטאפ', 'album after album, non-stop') + '</small></div>';
      h += '<div class="smx-ytbtns"><button class="smx-ytgo" data-ytp="' + esc(id) + '|0">▶ ' + L('שפילט אלעס פון אנהייב', 'Play all from the start') + '</button><button class="smx-ytgo2" data-ytp="' + esc(id) + '|r">🔀 ' + L('הייבט אן ביי אן אנדער אלבום', 'Start at another album') + '</button></div>';
      if (C.groups) {
        h += '<div class="smx-ytchips"><button class="smx-ytchip' + (p[1] ? '' : ' on') + '" data-go="#/m/ytov/' + base + '">' + L('אלעס', 'All') + '</button>' + C.groups.map(function (g) {
          return ytAlbs(base + ':' + g[0]).length ? '<button class="smx-ytchip' + (p[1] === g[0] ? ' on' : '') + '" data-go="#/m/ytov/' + base + ':' + g[0] + '">' + esc(L(g[1], g[2])) + '</button>' : ''; }).join('') + '</div>';
      }
      if (rs.length) h += rs.map(function (rr, i) { return '<div class="smx-tr"><button class="smx-trm" data-pl="ytr" data-i="' + i + '">' + art('', rr.k, 'sm', '📻') + '<span class="smx-trt"><b dir="auto">' + esc(rr.y) + '</b><small><span class="smx-dot"></span> ' + L('24 שעה סטרים (נאך דערצו)', '24-hour stream (extra)') + '</small></span><span class="smx-len">▶</span></button></div>'; }).join('');
      h += '<h2 class="smx-ytsub">💿 ' + L('די אלבומען, אין די ריי', 'The albums, in order') + '</h2>';
      h += ix.map(function (i, n) {
        var a = A[i], s = 0; (a.tr || []).forEach(function (t) { s += t[2] || 0; });
        var nm = a.mix ? L(a.t, a.te || a.t) : a.t, by = a.mix ? L('פון פארשידענע אלבומען', 'from many albums') : L(a.byy || a.by || '', a.by || a.byy || '');
        return '<div class="smx-tr"><button class="smx-trm" data-ytp="' + esc(id) + '|' + i + '">' + art(a.img || '', base + i, 'sm', a.mix ? '🎶' : C.ic) + '<span class="smx-trt"><b dir="auto">' + (n + 1) + '. ' + esc(nm) + '</b><small dir="auto">' + esc(by) + (a.yr ? ' · ' + esc(a.yr) : '') + ' · ' + (a.tr || []).length + ' ' + (a.u ? L(a.u[0], a.u[1]) : L('לידער', 'songs')) /*v264t*/ + '</small></span><span class="smx-len">' + fmt(s) + '</span></button></div>';
      }).join('');
      return h;
    });
  }
  /* ---------------- v282ch: 🏛️ music by chassidus (the user Nov 9 1:06 PM) — data/music_chas.json (dev_chassidus/music_chas_make.py) + newest albums matched by the chassidus name in the title ---------------- */
  var chs = null, chsAt = 0; /*v282ch*/
  function loadChs() { if (chs && Date.now() - chsAt < 600000) return Promise.resolve(chs); return getJSON('/data/music_chas.json', true).then(function (d) { chs = d || { shelves: [] }; chsAt = Date.now(); return chs; }).catch(function () { return chs || { shelves: [] }; }); } /*v282ch*/
  function chsRx(x) { if (!x.kw) return null; if (x._rx !== undefined) return x._rx; try { x._rx = new RegExp('(?<![A-Za-z\\u05d0-\\u05ea])(?:' + x.kw.replace(/\\w/g, '[\\w\\u05d0-\\u05ea]') + ')(?![a-z\\u05d0-\\u05ea])', 'i'); } catch (e) { x._rx = null; } return x._rx; } /*v282ch*/
  var CHSKIP = /rebbe|rebbi\b|אדמו"ר|אדמו״ר|האדמו|grand rabbi/i; /*v282ch*/
  function chasBanner() { return '<button class="smx-ytban smx-chban" data-go="#/m/chas"><i>🏛️</i><span><b>' + L('לויט חסידות', 'By Chassidus') + '</b><small>' + L('סאטמאר · בעלזא · באבוב · וויזניץ · גור …', 'Satmar · Belz · Bobov · Vizhnitz · Ger …') + '</small></span><em>›</em></button>'; } /*v282ch*/
  var chx = {}; /*v290cm*/
  function loadChx(id) { if (chx[id] && Date.now() - chx[id].at < 600000) return Promise.resolve(chx[id].d); return getJSON('/data/music_chas/' + id + '.json', true).then(function (d) { d = d || {}; chx[id] = { d: d, at: Date.now() }; return d; }).catch(function () { return (chx[id] && chx[id].d) || {}; }); } /*v290cm*/
  function chxTile(c, a, i) { return '<button class="smx-card" data-go="#/m/chas/' + c + '.' + i + '">' + art(a.img, a.id, 'sq', a.kind === 'pl' ? '🎶' : '💿') + '<b dir="auto">' + esc(a.t) + '</b><small dir="auto">' + esc(a.by || '') + (a.y ? ' · ' + esc(a.y) : '') + (a.n ? ' · ' + a.n : '') + '</small></button>'; } /*v290cm*/
  function chxTr(a, q) { return { kind: 'yt', v: q[0], t: q[1], by: q[3] || a.by || '', img: a.img || '', len: q[2] || 0 }; } /*v290cm*/
  function vChasAlb(id) { /*v290cm*/
    var c = id.split('.')[0], n = +id.split('.')[1];
    return Promise.all([loadChs(), loadChx(c)]).then(function (r) {
      var x = (r[0].shelves || []).filter(function (s) { return s.id === c; })[0] || { y: c, e: c }, a = ((r[1] || {}).xa || [])[n]; if (!a) return empty('—');
      var trs = (a.tr || []).map(function (q) { return chxTr(a, q); }); lists.chx = trs;
      var tot = trs.reduce(function (s, t) { return s + (t.len || 0); }, 0);
      var h = '<div class="smx-ahero">' + art(a.img, a.id, 'sq xl', a.kind === 'pl' ? '🎶' : '💿') + '<h1 dir="auto">' + esc(a.t) + '</h1><button class="smx-alink" data-go="#/m/chas/' + c + '" dir="auto">🏛️ ' + esc(L(x.y, x.e)) + '</button><small dir="auto">' + esc(a.by || '') + (a.y ? ' · ' + esc(a.y) : '') + ' · ' + trs.length + ' ' + L('לידער', 'songs') + (tot ? ' · ' + fmt(tot) : '') + '</small></div>';
      return h + playBtns('chx', trs.length) + '<div class="smx-tlist">' + trs.map(function (t, i) { return trackRow(t, 'chx', i, a.kind !== 'pl'); }).join('') + '</div>';
    });
  } /*v290cm*/
  function vChas(id) { /*v282ch*/
    if (id && id.indexOf('.') > 0) return vChasAlb(id); /*v290cm*/
    return Promise.all([loadChs(), loadAll(), id ? loadChx(id) : null /*v290cm*/]).then(function (r) {
      var D = r[0], S = D.shelves || [], X = r[2] || {}; /*v290cm*/
      if (!id) {
        return '<div class="smx-chero smx-ythero"><i>🏛️</i><h1>' + L('מוזיק לויט חסידות', 'Music by Chassidus') + '</h1><small>' + L('נאר וואס מען ווייסט זיכער: דעם הויף\'ס אייגענע ניגונים־אלבומען און קאנאלן, אידיש24׳ס סטרים, טישן, און לידער/אלבומען וואס טראגן דעם נאמען. אלע אנדערע — אין "אלגעמיין".', 'Only what is clearly known: the court\'s own niggunim albums and channels, Yiddish24\'s stream, tish recordings, and songs/albums named after it. Everything else is under "General".') /*v290cm*/ + '</small></div>' +
          '<div class="smx-ytgrid">' + S.map(function (x) {
            var hh = hue('ch' + x.id), n = (x.alb || []).length + (x.tish || []).length + (x.tr || []).length + (x.radio || []).length + (x.nx || 0); /*v290cm*/
            return '<button class="smx-ytc" data-go="#/m/chas/' + x.id + '" style="background:linear-gradient(150deg,hsl(' + hh + ',55%,30%),hsl(' + ((hh + 40) % 360) + ',60%,13%))"><i>🏛️</i><b dir="auto">' + esc(L(x.y, x.e)) + '</b><small>' + n + ' ' + L('שטיקער', 'items') + '</small></button>';
          }).join('') + '<button class="smx-ytc" data-go="#/m/albums" style="background:linear-gradient(150deg,hsl(210,20%,32%),hsl(230,25%,14%))"><i>🎶</i><b>' + L('אלגעמיין', 'General') + '</b><small>' + L('אלע אנדערע', 'all the rest') + '</small></button></div>';
      }
      var x = S.filter(function (s) { return s.id === id; })[0]; if (!x) return empty('—');
      var rx = chsRx(x), seen = {}, al = [];
      (x.alb || []).forEach(function (a) { seen[a.id] = 1; al.push({ a: { id: a.id, img: a.img, t: a.t, year: a.y, tracks: [] }, k: a.k }); });
      if (rx) allAlbums().forEach(function (y) { if (!seen[y.a.id] && rx.test(y.a.t || '') && !CHSKIP.test(y.a.t || '')) { seen[y.a.id] = 1; al.unshift(y); } }); // fresh albums since the last build
      var trs = [], tseen = {};
      if (rx) ((alb && alb.new && alb.new.items) || []).forEach(function (it) { if (it.v && !tseen[it.v] && rx.test(it.t || '') && !CHSKIP.test(it.t || '')) { tseen[it.v] = 1; trs.push({ kind: 'yt', v: it.v, t: it.t, by: sName(singer(it.s)), img: it.img || ytImg(it.v), len: it.len || 0 }); } });
      (x.tr || []).forEach(function (t) { if (!tseen[t.v]) { tseen[t.v] = 1; trs.push({ kind: 'yt', v: t.v, t: t.t, by: sName(singer(t.k)), img: t.img || ytImg(t.v), len: t.len || 0 }); } });
      (X.xs || []).forEach(function (t) { if (t.v && !tseen[t.v]) { tseen[t.v] = 1; trs.push({ kind: 'yt', v: t.v, t: t.t, by: t.by || '', img: t.img || '', len: t.len || 0 }); } }); /*v290cm*/
      lists.chs = trs; var rs = (x.radio || []).map(radio).filter(Boolean); lists.chr = rs.map(tRadio);
      var hh = hue('ch' + x.id), h = '<div class="smx-chero" style="background:linear-gradient(160deg,hsl(' + hh + ',60%,36%),transparent)"><i>🏛️</i><h1 dir="auto">' + esc(L(x.y, x.e)) + '</h1><small>' + L('מוזיק פון ', 'Music of ') + esc(L(x.y, x.e)) + '</small></div>';
      if (rs.length) h += sec('📻 ' + L('24 שעה סטרים', '24-hour stream'), '', hrow(rs.map(function (rr, i) { return radioTile(rr, 'chr', i); }).join('')));
      var xa = X.xa || [], xA = '', xP = ''; xa.forEach(function (a, i) { if (a.kind === 'pl') xP += chxTile(x.id, a, i); else xA += chxTile(x.id, a, i); }); /*v290cm*/
      if (xA) h += sec('💿 ' + L('ניגונים אלבומען', 'Niggunim albums') + ' <small>' + xa.filter(function (a) { return a.kind !== 'pl'; }).length + '</small>', '', hrow(xA)); /*v290cm*/
      if (xP) h += sec('🎶 ' + L('קאלעקשנס', 'Collections') + ' <small>' + xa.filter(function (a) { return a.kind === 'pl'; }).length + '</small>', '', hrow(xP)); /*v290cm*/
      if ((x.tish || []).length) h += sec('🕯️ ' + L('טישן', 'Tish recordings'), '', hrow(x.tish.map(function (t) { return '<button class="smx-card" data-ytp="' + esc(t.c + '|' + t.i) + '">' + art(t.img, t.c + t.i, 'sq', '🕯️') + '<b dir="auto">' + esc(L(t.t, t.te || t.t)) + '</b><small>' + t.n + ' ' + L('רעקארדינגס', 'recordings') + (t.yr ? ' · ' + esc(t.yr) : '') + '</small></button>'; }).join('')));
      if (al.length) h += sec('💿 ' + L('אלבומען', 'Albums'), '', hrow(al.map(albTile).join('')));
      (x.sing || []).forEach(function (k) { var s = singer(k); if (s) h += sec('🎤 ' + L('זינגער', 'Singer'), '', hrow(singerTile(s))); });
      if (trs.length) h += sec('🎵 ' + L('לידער', 'Songs') + ' <small>' + trs.length + '</small>', '', playBtns('chs', trs.length) + '<div class="smx-tlist">' + trs.map(function (t, i) { return trackRow(t, 'chs', i); }).join('') + '</div>');
      return h;
    });
  } /*v282ch*/
  /* ---------------- views ---------------- */
  function vHome() {
    return Promise.all([loadAll(), loadLatest(), loadDirect(), loadFresh() /*v283f*/]).then(function (r) {
      var lt = r[1] || {}, h = '';
      h += ytBanner(); /*v256y*/
      h += chasBanner(); /*v282ch*/
      var albs = allAlbums(), pick = [], seen = {};
      albs.forEach(function (x) { if (pick.length < 5 && !seen[x.k]) { seen[x.k] = 1; pick.push(x); } });
      albs.forEach(function (x) { if (pick.length < 5 && pick.indexOf(x) < 0) pick.push(x); });
      var aItems = (lt.albums || []).map(function (it) { return tItem(it, sName(singer(it.s))); }).filter(Boolean);
      lists.hal = aItems;
      var aHtml = pick.map(albTile).join('') + aItems.slice(0, Math.max(0, 5 - pick.length)).map(function (t, i) { return itemTile(t, 'hal', i, '💿'); }).join('');
      var frA = (r[3] && r[3].albums) || [], frH = ''; /*v283f*/ // newest albums by their real release date (Spotify + Yiddish24), then the catalog's
      frA.forEach(function (x, n) { var fx = x.al && findAlbum(x.al); if (fx) { frH += albTile(fx); return; } var tr = (x.tr || []).map(function (q) { return { kind: 'yt', v: q[0], t: q[1], by: frBy(x), img: x.img || '', len: q[2] || 0 }; }); if (!tr.length) { var one = frTrack(x); if (one) tr = [one]; } if (!tr.length) return; lists['fra' + n] = tr; frH += itemTile({ t: x.t, by: frBy(x), img: x.img || '', v: x.al || x.sp || x.a }, 'fra' + n, 0, '💿'); }); /*v283f*/
      if (frH) aHtml = frH + pick.slice(0, 3).map(albTile).join(''); /*v283f*/
      if (aHtml) h += sec('💿 ' + L('נייע אלבומען', 'New albums'), '#/m/albums', hrow(aHtml));
      // v101: newest-first "🆕 נייע מוזיק" (built by the hourly catalog run: new albums + singles of every singer)
      var nw = ((alb && alb.new && alb.new.items) || []).slice(0, 24); lists.hnew = [];
      var nHtml = nw.map(function (it) {
        if (it.kind === 'album' && it.id) { var fx = findAlbum(it.id); return fx ? albTile(fx) : ''; }
        if (it.v) { var t = { kind: 'yt', v: it.v, t: it.t, by: sName(singer(it.s)), img: it.img || ytImg(it.v), len: it.len || 0 }; lists.hnew.push(t); return itemTile(t, 'hnew', lists.hnew.length - 1); }
        return '';
      }).join('');
      if (nHtml) h += sec(L((alb.new.title_yi || '🆕 נייע מוזיק'), '🆕 New music'), '', hrow(nHtml));
      // v101: public-domain chazzanus + old klezmer (Library of Congress 78s) — plain audio, keeps playing when he leaves the app
      var dA = (r[2] && r[2].albums) || [];
      if (dA.length) {
        h += sec('🎙️ ' + L('חזנות און אלטע קלעזמער — שפילט אין באקגראונד', 'Chazzanus & old klezmer — plays in the background'), '', hrow(dA.map(function (a, n) {
          lists['dir' + n] = (a.tracks || []).map(function (tr) { return { kind: 'au', a: tr.a, t: tr.t + (tr.year ? ' (' + tr.year + ')' : ''), by: L(a.name_yi || a.t, a.name_en || a.t_en || ''), img: '', len: tr.len || 0 }; });
          return '<button class="smx-card" data-pl="dir' + n + '" data-i="0">' + art('', a.id, 'sq', '🎙️') + '<b dir="auto">' + esc(L(a.name_yi || a.t, a.name_en || a.t_en || a.t)) + '</b><small>' + (a.tracks || []).length + ' ' + L('רעקארדינגס', 'recordings') + ' · 🔊</small><em class="smx-pbadge">▶</em></button>';
        }).join('')));
      }
      lists.hsi = (lt.singles || []).map(function (it) { var s = singer(it.s); var p = (meta.pages || []).filter(function (x) { return x.k === it.s; })[0]; var t = tItem(it, s ? sName(s) : p ? p.y : ''); if (t) t.d = it.d; return t; }).filter(Boolean);
      (function () { var sS = {}; lists.hsi = ((r[3] && r[3].singles) || []).map(frTrack).filter(Boolean).concat(lists.hsi).filter(function (t) { var k2 = frKey(t); if (!k2 || sS[k2]) return !k2; sS[k2] = 1; return true; }).sort(function (a, b) { return (b.d || 0) - (a.d || 0); }); })(); /*v283f*/ // Yiddish24 סינגעלס + Spotify, newest first
      if (lists.hsi.length) h += sec('🎵 ' + L('נייע סינגלס', 'New singles'), '', hrow(lists.hsi.slice(0, 12 /*v283f*/).map(function (t, i) { return itemTile(t, 'hsi', i); }).join(''))); /*v252n*/
      lists.hvi = (lt.videos || []).map(function (it) { var t = tItem(it, sName(singer(it.s))); if (t) t.d = it.d; return t; }).filter(Boolean);
      (function () { var sV = {}; lists.hvi = ((r[3] && r[3].videos) || []).filter(function (x) { return x.v; }).map(function (x) { return { kind: 'yt', v: x.v, t: x.t, by: (x.sn || '') + (x.d ? ' · ' + ago(x.d) : ''), img: x.im || '', len: 0, vid: true, d: x.d }; }).concat(lists.hvi).filter(function (t) { if (sV[t.v]) return false; sV[t.v] = 1; return true; }).sort(function (a, b) { return (b.d || 0) - (a.d || 0); }); })(); /*v283f*/ // the singers' channels' newest videos (videos.json, pictures checked)
      if (lists.hvi.length) h += sec('🎬 ' + L('נייע ווידעאס', 'New music videos'), '', hrow(lists.hvi.slice(0, 12 /*v283f*/).map(function (t, i) { return itemTile(t, 'hvi', i, '🎬'); }).join(''))); /*v252n*/
      h += sec('🎶 ' + L('קאלעקשנס', 'Collections'), '#/m/coll', hrow((meta.collections || []).map(collTile).join('')));
      h += sec('🎤 ' + L('זינגער', 'Singers'), '#/m/singers', hrow(singers().map(singerTile).join('')));
      // v87 (the user 6:21 "put by Yiddish and by English both"): English-language Jewish singers in the same box (male singers only, no women on the album)
      var enS = singers().filter(function (x) { return x.lg === 'en' || x.k === 'mus_shwekey_t'; });
      if (enS.length) {
        var enA = albs.filter(function (x) { return x.k === 'mus_shwekey_t' /*a2*/ || enS.some(function (s) { return s.k === x.k; }); });
        h += sec('🇺🇸 ' + L('ענגלישע אידישע מוזיק', 'English Jewish music'), '#/m/singers', hrow(enS.map(singerTile).join('')));
        if (enA.length) h += sec('💿 ' + L('ענגלישע אלבומען', 'English albums'), '#/m/albums', hrow(enA.slice(0, 14).map(albTile).join('')));
      }
      lists.rad = (meta.radio || []).map(tRadio);
      h += sec('📻 ' + L('24 שעה סטרימס', '24-hour streams'), '#/m/radio', hrow((meta.radio || []).slice(0, 14).map(function (r, i) { return radioTile(r, 'rad', i); }).join('')));
      h += sec('🎙️ ' + L('מוזיק פראגראמען', 'Music programs'), '', '<div class="smx-chips">' + (meta.pages || []).map(function (p) { return '<button class="smx-chip" data-go="#/m/page/' + p.k + '" dir="auto">' + esc(p.y) + '</button>'; }).join('') + '</div>');
      return h;
    });
  }
  function vSingers() {
    return loadAll().then(function () {
      return '<h1 class="smx-h1">' + L('זינגער', 'Singers') + '</h1><div class="smx-grid3">' + singers().map(singerTile).join('') + '</div>';
    });
  }
  function vSinger(k) {
    return loadAll().then(function () { k = shwK(k); /*a2*/ return loadSinger(k); }).then(function () {
      var s = singer(k) || { k: k, y: k, n: k }, A = (alb.singers || {})[k] || null, h = '';
      var albums = A ? (A.albums || []).filter(function (a) { return a.tracks && a.tracks.length; }) : [];
      albums.sort(function (x, y) { return (+y.year || 0) - (+x.year || 0); });
      var sing = A ? (A.singles || []) : [];
      var au = sing.filter(function (x) { return x.kind !== 'video'; }).map(function (x) { return tSingle(x, k); });
      var vi = sing.filter(function (x) { return x.kind === 'video'; }).map(function (x) { return tSingle(x, k); });
      var all = []; albums.forEach(function (a) { a.tracks.forEach(function (t) { all.push(tAlbum(t, a, k)); }); }); all = all.concat(au);
      lists.sall = all; lists.ssi = au; lists.svi = vi;
      var st = s.stream && radio(s.stream);
      h += '<div class="smx-hero">' + art(s.img, s.k, 'round xl', '🎤') + '<h1 dir="auto">' + esc(sName(s)) + '</h1><small>' +
        (albums.length ? albums.length + ' ' + L('אלבומען', 'albums') + ' · ' : '') + (all.length ? all.length + ' ' + L('לידער', 'songs') : '') + '</small></div>';
      if (all.length) h += playBtns('sall', all.length);
      if (st) { lists.sst = [tRadio(st)]; h += '<button class="smx-stream" data-pl="sst" data-i="0"><span class="smx-dot"></span><span class="smx-stt">' + L('24 שעה סטרים פון ', '24-hour stream: ') + esc(sName(s)) + '</span> ▶</button>'; }
      if (albums.length) h += sec('💿 ' + L('אלבומען', 'Albums'), '', '<div class="smx-grid2">' + albums.map(function (a) { return albTile({ a: a, k: k }); }).join('') + '</div>');
      if (au.length) h += sec('🎵 ' + L('סינגלס', 'Singles'), '', au.map(function (t, i) { return trackRow(t, 'ssi', i); }).join(''));
      if (vi.length) h += sec('🎬 ' + L('ווידעאס', 'Videos'), '', vi.map(function (t, i) { return trackRow(t, 'svi', i); }).join(''));
      h += '<div class="smx-chan" data-chan="' + esc(k) + '">' + sec('📺 ' + L('לעצטע פון קאנאל', 'Latest from the channel'), '', loading()) + '</div>';
      return h;
    });
  }
  function fillChan(k, more) {
    var box = $('.smx-chan', view); if (!box || box.dataset.chan !== k) return;
    src(k, more).then(function (c) {
      if (curRoute !== 'singer/' + k) return;
      var by = sName(singer(k));
      var have = {}; ['ssi', 'svi', 'sall'].forEach(function (n) { (lists[n] || []).forEach(function (t) { if (t.v) have[t.v] = 1; }); });
      var ts = c.items.filter(function (it) { return !it.sh && !(it.v && have[it.v]); }).map(function (it) { var t = tItem(it, by); if (t) t.d = it.d; return t; }).filter(Boolean);
      lists.sch = ts;
      if (!ts.length && !c.more && lists.sall && lists.sall.length) { box.remove(); return; } /*vS9*/ // a 'Topic' channel (albums only) or a feed that answers nothing: the albums/songs above are the page, no empty 'No videos' box
      $('.smx-sec', box).innerHTML = '<div class="smx-sech"><h2>📺 ' + L('לעצטע פון קאנאל', 'Latest from the channel') + '</h2></div>' +
        (ts.length ? (lists.sall && lists.sall.length ? '' : playBtns('sch', ts.length)) + ts.map(function (t, i) { return trackRow(t, 'sch', i); }).join('') : empty(L('נישטא קיין ווידעאס', 'No videos'))) +
        (c.more ? '<button class="smx-loadmore" data-more="' + esc(k) + '">' + L('מער ⌄', 'More ⌄') + '</button>' : '');
    }).catch(function () { if (lists.sall && lists.sall.length && curRoute === 'singer/' + k) { box.remove(); return; } /*vS9*/ var s = $('.smx-sec', box); if (s) s.innerHTML = empty(L('📶 קען נישט לאדן יעצט', '📶 Could not load right now')); });
  }
  function vAlbums() {
    return loadAll().then(function () {
      var a = allAlbums();
      if (!a.length) return '<h1 class="smx-h1">' + L('אלבומען', 'Albums') + '</h1>' + empty(L('די אלבומען ווערן צוגעגרייט… פרובירט באלד נאכאמאל', 'Albums are being prepared… try again soon'));
      return '<h1 class="smx-h1">' + L('אלבומען', 'Albums') + ' <small>' + a.length + '</small></h1><div class="smx-grid2">' + a.map(albTile).join('') + '</div>';
    });
  }
  function vAlbum(id) {
    return loadAll().then(function () { return findAlbum(id) ? null : lazyFor(id); }).then(function () {
      var x = findAlbum(id); if (!x) return empty(L('מען האט נישט געפונען דעם אלבום', 'Album not found'));
      var a = x.a, s = singer(x.k), ts = a.tracks.map(function (t) { return tAlbum(t, a, x.k); });
      lists.alb = ts;
      var tot = ts.reduce(function (n, t) { return n + (t.len || 0); }, 0);
      return '<div class="smx-ahero">' + art(a.img, a.id, 'sq xl') + '<h1 dir="auto">' + esc(a.t) + '</h1><button class="smx-alink" data-go="#/m/singer/' + encodeURIComponent(x.k) + '" dir="auto">' + esc(sName(s)) + '</button><small>' + (a.year ? esc(a.year) + ' · ' : '') + ts.length + ' ' + L('לידער', 'songs') + (tot ? ' · ' + fmt(tot) : '') + '</small></div>' +
        playBtns('alb', ts.length) + '<div class="smx-tlist">' + ts.map(function (t, i) { return trackRow(t, 'alb', i, true); }).join('') + '</div>';
    });
  }
  function vColls() {
    return loadMeta().then(function () {
      return '<h1 class="smx-h1">' + L('קאלעקשנס', 'Collections') + '</h1>' + ytBanner() /*v256y*/ + chasBanner() /*v282ch*/ + '<div class="smx-grid2">' + (meta.collections || []).map(collTile).join('') + '</div>' +
        sec('📻 ' + L('אלע 24 שעה סטרימס', 'All 24-hour streams'), '#/m/radio', '');
    });
  }
  function vColl(id) {
    return loadMeta().then(function () {
      var c = (meta.collections || []).filter(function (x) { return x.id === id; })[0]; if (!c) return empty('—');
      var rs = (c.streams || []).map(radio).filter(Boolean);
      lists.col = rs.map(tRadio); var h = hue(c.id);
      return '<div class="smx-chero" style="background:linear-gradient(160deg,hsl(' + h + ',60%,38%),transparent)"><i>' + c.ic + '</i><h1 dir="auto">' + esc(L(c.y, c.n)) + '</h1><small>' + rs.length + ' ' + L('סטרימס · שפילט נאן־סטאפ', 'streams · non-stop') + '</small></div>' +
        playBtns('col', 1) + rs.map(function (r, i) { return '<div class="smx-tr"><button class="smx-trm" data-pl="col" data-i="' + i + '">' + art('', r.k, 'sm', '📻') + '<span class="smx-trt"><b dir="auto">' + esc(r.y) + '</b><small><span class="smx-dot"></span> ' + L('24 שעה', '24 hours') + '</small></span><span class="smx-len">▶</span></button></div>'; }).join('');
    });
  }
  function vRadio() {
    return loadMeta().then(function () {
      lists.rad = (meta.radio || []).map(tRadio);
      return '<h1 class="smx-h1">📻 ' + L('24 שעה סטרימס', '24-hour streams') + '</h1><div class="smx-grid2">' + (meta.radio || []).map(function (r, i) { return radioTile(r, 'rad', i); }).join('') + '</div>';
    });
  }
  function vPage(k) {
    return loadMeta().then(function () {
      var p = (meta.pages || []).filter(function (x) { return x.k === k; })[0];
      return '<h1 class="smx-h1" dir="auto">🎙️ ' + esc(p ? p.y : k) + '</h1><div class="smx-pagel" data-page="' + esc(k) + '">' + loading() + '</div>';
    });
  }
  function fillPage(k, more) {
    var box = $('.smx-pagel', view); if (!box) return;
    src(k, more).then(function (c) {
      if (curRoute !== 'page/' + k) return;
      var p = (meta.pages || []).filter(function (x) { return x.k === k; })[0];
      var ts = c.items.map(function (it) { var t = tItem(it, p ? p.y : ''); if (t) t.d = it.d; return t; }).filter(Boolean); lists.pg = ts;
      box.innerHTML = (ts.length ? playBtns('pg', ts.length) + ts.map(function (t, i) { return trackRow(t, 'pg', i); }).join('') : empty('—')) + (c.more ? '<button class="smx-loadmore" data-pmore="' + esc(k) + '">' + L('מער ⌄', 'More ⌄') + '</button>' : '');
    }).catch(function () { box.innerHTML = empty(L('📶 קען נישט לאדן יעצט', '📶 Could not load right now')); });
  }
  var lastQ = '';
  function vSearch() {
    return loadAll().then(function () {
      return '<div class="smx-sbox"><input id="smx-q" type="search" autocomplete="off" placeholder="' + L('זוכט א זינגער, אלבום, ליד…', 'Search a singer, album, song…') + '" value="' + esc(lastQ) + '"></div><div class="smx-sres"></div>';
    });
  }
  function norm(s) { if (window.VS) return VS.fold(s); return String(s || '').toLowerCase().replace(/[\u0591-\u05C7'"״׳\-–_.,|()]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function doSearch() {
    var box = $('.smx-sres', view); if (!box) return;
    var q = norm(lastQ);
    if (!q) { box.innerHTML = sec('🎤 ' + L('זינגער', 'Singers'), '', '<div class="smx-grid3">' + singers().map(singerTile).join('') + '</div>'); return; }
    var words = q.split(' '); function hit(s) { s = norm(s); return words.every(function (w) { return s.indexOf(w) >= 0; }) || !!(window.VS && VS.alt(s, q)); }
    var h = '', S = singers().filter(function (s) { return hit(s.y + ' ' + s.n); });
    if (S.length) h += sec('🎤 ' + L('זינגער', 'Singers'), '', '<div class="smx-grid3">' + S.map(singerTile).join('') + '</div>');
    var A = allAlbums().filter(function (x) { return hit(x.a.t + ' ' + sName(singer(x.k))); });
    if (A.length) h += sec('💿 ' + L('אלבומען', 'Albums'), '', '<div class="smx-grid2">' + A.slice(0, 20).map(albTile).join('') + '</div>');
    var T = [], seen = {};
    Object.keys(alb.singers || {}).forEach(function (k) {
      var a = alb.singers[k], nm = sName(singer(k)) + ' ' + (a.name_en || '');
      (a.albums || []).forEach(function (al) { (al.tracks || []).forEach(function (t) { if (!seen[t.v] && hit(t.t + ' ' + nm)) { seen[t.v] = 1; T.push(tAlbum(t, al, k)); } }); });
      (a.singles || []).forEach(function (s) { if (!seen[s.v] && hit(s.t + ' ' + nm)) { seen[s.v] = 1; T.push(tSingle(s, k)); } });
    });
    lists.sq = T.slice(0, 60);
    if (T.length) h += sec('🎵 ' + L('לידער', 'Songs') + ' <small>' + T.length + '</small>', '', lists.sq.map(function (t, i) { return trackRow(t, 'sq', i); }).join(''));
    var R = (meta.radio || []).filter(function (r) { return hit(r.y); }); lists.sr = R.map(tRadio);
    if (R.length) h += sec('📻 ' + L('24 שעה סטרימס', '24-hour streams'), '', hrow(R.map(function (r, i) { return radioTile(r, 'sr', i); }).join('')));
    var C = (meta.collections || []).filter(function (c) { return hit(c.y + ' ' + c.n); });
    if (C.length) h += sec('🎶 ' + L('קאלעקשנס', 'Collections'), '', hrow(C.map(collTile).join('')));
    box.innerHTML = h || empty(L('גארנישט געפונען', 'Nothing found'));
  }

  /* ---------------- now playing + mini ---------------- */
  function repIc() { return rep === 'one' ? '🔂' : '🔁'; }
  function renderNP() {
    var c = cur();
    if (!c) { np.innerHTML = '<div class="smx-nph"><button class="smx-ib" data-act="npclose">⌄</button></div>' + empty(L('גארנישט שפילט יעצט', 'Nothing playing')); return; }
    var isv = c.kind === 'yt' && !aoOn && !spNow, isao = c.kind === 'yt' && aoOn && !spNow; /*v335ao*/ /*v337spe: a Spotify song shows its cover, no YouTube box*/
    np.innerHTML = '<div class="smx-nph"><button class="smx-ib" data-act="npclose" aria-label="close">⌄</button><span>' + L('יעצט שפילט', 'Now playing') + '</span><button class="smx-ib" data-act="exit" aria-label="Shtetl">🏠</button></div>' +
      aoBar() + '<div class="smx-npc' + (isao ? ' ao' : '') + '">' + (isv ? '<div class="smx-npv" id="smx-npslot"></div>' : isao ? '<span class="smx-aow">' + art(c.img, c.v, 'sq npart', '🎧') + '<span class="smx-npv sm" id="smx-npslot"></span></span>' : art(c.img, c.a || c.v, 'sq npart', c.kind === 'live' ? '📻' : '🎵')) + '</div>' + /*v335ao*/
      (isv ? '<div class="smx-vbar"><button class="smx-vfs" data-act="vfs">⛶ ' + L('ווידעא אויף גאנצן סקרין', 'Full-screen video') + '</button></div><div class="smx-vtip">' + L('⚠ א ליד פון YouTube (מיט א בילד) ווערט נישט קליין און שטעלט זיך אפ ווען מען גייט ארויס פון די אפ — YouTube לאזט נישט אויף אן אנדראויד טעלעפאן (נאר מיט YouTube Premium). לידער אן א ווידעא (🎵) שפילן יא ווייטער, אויך מיט א פארמאכטע סקרין.', '⚠ A YouTube song (with video) cannot go small and stops when you leave the app — YouTube blocks it on Android (only with YouTube Premium). Songs without video (🎵) do keep playing, also with the screen off.') /*v292pip*/ + '</div>' : '') +
      '<div class="smx-npt"><b dir="auto" class="smx-npti"></b><small dir="auto" class="smx-npby"></small><div class="smx-note"></div></div>' +
      '<div class="smx-prog"><input type="range" class="smx-seek" min="0" max="1000" value="0" dir="ltr"><div class="smx-times" dir="ltr"><span class="smx-tc">0:00</span><span class="smx-td"></span></div></div>' +
      '<div class="smx-ctl" dir="ltr"><button class="smx-ib sm smx-shuf" data-act="shuf" aria-label="shuffle">🔀</button><button class="smx-ib" data-act="prev" aria-label="previous">⏮</button><button class="smx-playbig" data-act="toggle" aria-label="play">▶</button><button class="smx-ib" data-act="next" aria-label="next">⏭</button><button class="smx-ib sm smx-rep" data-act="rep" aria-label="repeat">🔁</button></div>' +
      spBox(c) + /*v336sp*/ aoNote(c) + /*v335ao*/ '<div class="smx-qh"><h2>' + L('וואס קומט', 'Up next') + '</h2><small>' + (qi + 1) + ' / ' + Q.length + '</small></div><div class="smx-q"></div>';
    renderQ(); paint();
  }
  function renderQ() {
    var box = $('.smx-q', np); if (!box) return;
    var h = '';
    for (var i = 0; i < Q.length && i < qi + 80; i++) {
      if (i < qi - 2) continue; var t = Q[i];
      h += '<div class="smx-tr' + (i === qi ? ' on' : '') + (i < qi ? ' past' : '') + '"><button class="smx-trm" data-qi="' + i + '">' + art(t.img, t.v || t.a, 'sm', t.kind === 'live' ? '📻' : '🎵') + '<span class="smx-trt"><b dir="auto">' + esc(t.t) + '</b><small dir="auto">' + esc(t.by || '') + '</small></span>' + (t.len ? '<span class="smx-len">' + fmt(t.len) + '</span>' : '') + '</button>' + (i !== qi ? '<button class="smx-add" data-qrm="' + i + '" aria-label="remove">✕</button>' : '') + '</div>';
    }
    box.innerHTML = h;
  }
  function renderMini() {
    var c = cur();
    document.documentElement.classList.toggle('smx-floating', !!c && !shown);
    if (!c || (!shown && !loaded)) { mini.hidden = true; document.documentElement.classList.remove('smx-floating'); return; }
    mini.hidden = false;
    mini.className = 'smx-mini' + (shown ? '' : ' float') + (npOn ? ' gone' : '');
    var isv = c.kind === 'yt' && loaded && !spNow; /*v337spe*/
    mini.innerHTML = '<div class="smx-mbar"><i></i></div><button class="smx-mmain" data-go="#/m/now">' + (isv ? '<span class="smx-mslot' + (aoOn ? ' ao' : '') + '" id="smx-mslot">' + (aoOn ? art(c.img, c.v, 'mini', '🎧') : '') /*v342ao2*/ + '</span>' /*v335ao*/ : art(c.img, c.v || c.a, 'mini', c.kind === 'live' ? '📻' : '🎵')) +
      '<span class="smx-mt"><b dir="auto"></b><small dir="auto"></small></span></button>' +
      (isv && !aoOn /*v335ao*/ ? '<button class="smx-ib sm" data-act="vfs" aria-label="full screen">⛶</button>' : '') + '<button class="smx-ib" data-act="toggle" aria-label="play">▶</button><button class="smx-ib sm" data-act="next" aria-label="next">⏭</button>';
    $('.smx-mt b', mini).textContent = c.t || ''; $('.smx-mt small', mini).textContent = c.by || '';
    paint();
  }
  var lastMiniKey = '';
  function paint() {
    var c = cur();
    var key = (c ? (c.v || c.a) : '') + '|' + loaded + '|' + shown + '|' + npOn + '|' + ctx.lang + '|' + aoOn; /*v335ao*/
    if (mini && key !== lastMiniKey) { lastMiniKey = key; renderMini(); return; }
    document.querySelectorAll('.smx-mini [data-act=toggle], .smx-np [data-act=toggle]').forEach(function (b) { b.textContent = playing ? '⏸' : '▶'; });
    if (npOn && np && c) {
      var ti = $('.smx-npti', np); if (ti) { ti.textContent = c.t || ''; $('.smx-npby', np).textContent = c.by || ''; }
      var sh = $('.smx-shuf', np); if (sh) sh.classList.toggle('on', shuf);
      var rp = $('.smx-rep', np); if (rp) { rp.classList.toggle('on', rep !== 'off'); rp.textContent = repIc(); }
      var n = $('.smx-note', np); if (n) n.textContent = c.kind === 'live' ? L('🔴 לייוו · שפילט נאן־סטאפ', '🔴 Live · non-stop') : '';
    }
    if (view) view.querySelectorAll('.smx-tr').forEach(function () {});
    progress(); placeYT();
  }
  function progress() {
    var c = cur(); if (!c) return; msState(); if (playing && Date.now() - (progress.ls || 0) > 5000) { progress.ls = Date.now(); save(); }
    var p = pos(), d = dur(), f = d ? Math.min(1, p / d) : (c.kind === 'live' && playing ? 1 : 0);
    var mb = mini && $('.smx-mbar i', mini); if (mb) mb.style.width = (f * 100) + '%';
    if (npOn && np) {
      var s = $('.smx-seek', np); if (s && !s.dragging) { s.value = Math.round(f * 1000); s.disabled = !d; }
      var tc = $('.smx-tc', np); if (tc) tc.textContent = c.kind === 'live' ? L('לייוו', 'LIVE') : fmt(p);
      var td = $('.smx-td', np); if (td) td.textContent = d ? fmt(d) : '';
    }
  }
  var hidePos = 'display:none;';
  // v100 (the user 7:25/7:31): a visible video he can make full screen; Android Chrome turns a playing full-screen video into its own small floating window when he presses Home
  function ytFull() { // v108 (the user 8:05 "not clicking to go to the full page"): our ⛶ = full page right away (iframe fullscreen); YouTube's own ⛶ inside the video is tappable too (for the small window on Home)
    var h = $('#smx-yt'); var fr = h && h.querySelector('iframe'); if (!h || !fr) return;
    try { var al = fr.getAttribute('allow') || ''; if (!/fullscreen/.test(al)) fr.setAttribute('allow', (al ? al + '; ' : '') + 'fullscreen; picture-in-picture; autoplay'); fr.setAttribute('allowfullscreen', ''); } catch (e) {}
    h.classList.add('fs'); h.style.cssText = 'left:0;top:0;width:100vw;height:100vh;';
    var el = fr, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!rq) { el = h; rq = h.requestFullscreen || h.webkitRequestFullscreen; }
    try { var pr = rq.call(el, { navigationUI: 'hide' }); if (pr && pr.then) pr.then(function () { try { screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} }).catch(function () { h.classList.remove('fs'); placeYT(); if (!npOn) location.hash = '#/m/now'; flash(L('📺 דריקט אויף דעם ⛶ אין די ווידעא אליין', '📺 Tap the ⛶ inside the video itself')); }); } catch (e) { h.classList.remove('fs'); placeYT(); }
    try { if (yt && yt.playVideo && !playing) yt.playVideo(); } catch (e) {}
  }


  document.addEventListener('fullscreenchange', function () { var h = $('#smx-yt'); if (h && !document.fullscreenElement && h.classList.contains('fs')) { h.classList.remove('fs'); try { screen.orientation.unlock(); } catch (e) {} placeYT(); } });
  function placeYT() {
    spPlace(); if (spNow) { var hh = $('#smx-yt'); if (hh) { hh.style.cssText = hidePos; hh.className = 'smx-yt'; } return; } /*v337spe*/
    var h = $('#smx-yt'); if (!h) return;
    if (h.classList.contains('fs') && document.fullscreenElement) return;
    var c = cur(), slot = null;
    if (c && c.kind === 'yt' && loaded) slot = (npOn && $('#smx-npslot', np)) || (mini && !mini.hidden && !mini.classList.contains('gone') && $('#smx-mslot', mini));
    if (!slot) { if (yt && playing && yt.pauseVideo && document.visibilityState === 'visible') { userPaused = true; try { yt.pauseVideo(); } catch (e) {} } h.style.cssText = hidePos; h.className = 'smx-yt'; return; } // v105: never an unseen YouTube player — off screen = paused
    var r = slot.getBoundingClientRect();
    h.className = 'smx-yt on' + (npOn ? ' big' : '') + (aoOn ? ' aoh' : ''); /*v342ao2*/ // sound only: the player keeps playing but is never seen
    h.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;' + (aoOn ? 'opacity:.01;pointer-events:none;background:transparent;box-shadow:none;' : ''); /*v342ao2*/
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    var sl = e.target.closest('a.smx-splog'); if (sl) { spPv = false; return; } /*v337spe: after logging in, the next song tries Spotify again*/
    var sa = e.target.closest('a.smx-spb'); if (sa) { if (playing) toggle(); return; } /*v336sp*/ // stop the YouTube song; the link opens Spotify
    var b = e.target.closest('button'); if (!b) return;
    var d = b.dataset;
    if (d.go) { if (location.hash !== d.go) location.hash = d.go; else if (d.go === '#/m/now') route(['now'], ctx); return; }
    if (d.ytp) { ytPlay(d.ytp); return; } /*v256y*/
    if (d.pl) { playList(lists[d.pl] || [], +d.i || 0); if (d.pl !== 'alb' && d.pl !== 'pg' && d.pl !== 'sall' && d.pl !== 'sch' && d.pl !== 'ssi' && d.pl !== 'svi') {} refreshMarks(); return; }
    if (d.shuf) { playList(lists[d.shuf] || [], 0, true); refreshMarks(); return; }
    if (d.add) { addToQueue((lists[d.add] || [])[+d.i]); return; }
    if (d.qi) { qi = +d.qi; start(); renderQ(); return; }
    if (d.qrm) { var i = +d.qrm; Q.splice(i, 1); if (i < qi) qi--; save(); renderQ(); return; }
    if (d.more) { b.disabled = true; b.textContent = '…'; fillChan(d.more, true); return; }
    if (d.pmore) { b.disabled = true; b.textContent = '…'; fillPage(d.pmore, true); return; }
    switch (d.act) {
      case 'exit': try { ctx.back(); } catch (x) { location.hash = '#/'; } break;
      case 'toggle': toggle(); break;
      case 'next': next(); if (npOn) renderNP(); break;
      case 'prev': prev(); if (npOn) renderNP(); break;
      case 'shuf': toggleShuffle(); if (npOn) renderQ(); break;
      case 'rep': cycleRepeat(); flash(rep === 'off' ? L('ריפיט: אויס', 'Repeat: off') : rep === 'all' ? L('ריפיט: אלעס', 'Repeat: all') : L('ריפיט: איין ליד', 'Repeat: one')); break;
      case 'vfs': ytFull(); break;
      case 'ao1': case 'ao0': aoSet(d.act === 'ao1'); break; /*v335ao*/
      case 'npclose': if (history.length > 1 && npFromIn) history.back(); else location.hash = '#/m'; break;
    }
  }
  function refreshMarks() { if (npOn || !view) return; var trs = view.querySelectorAll('.smx-tr'); if (!trs.length) return; setTimeout(function () { var c = cur(); trs.forEach(function (tr) { var m = tr.querySelector('[data-pl]'); if (!m) return; var t = (lists[m.dataset.pl] || [])[+m.dataset.i]; tr.classList.toggle('on', !!(t && sameT(t, c))); }); }, 0); }
  function onInput(e) {
    if (e.target.id === 'smx-q') { lastQ = e.target.value; clearTimeout(onInput.t); onInput.t = setTimeout(doSearch, 180); }
    if (e.target.classList.contains('smx-seek')) { var d = dur(); if (d) seek(e.target.value / 1000 * d); }
  }

  /* ---------------- router ---------------- */
  var seq = 0, npFromIn = false, viewKey = null;
  function route(parts, c) {
    try { spLoad(); } catch (x) {} /*v337spe: the Spotify matches are ready before the first song is tapped*/
    if (c) { ctx = c; if (!ctx.L) ctx.L = function (y, e) { return ctx.lang === 'en' ? e : y; }; }
    build();
    parts = (parts || []).map(String);
    var was = shown; shown = true; root.style.display = '';
    document.documentElement.classList.add('smx-open');
    if (parts[0] === 'now') {
      npFromIn = was; npOn = true; np.hidden = false; renderNP(); chrome();
      if (viewKey === null) { curRoute = ''; render([]); }
      lastMiniKey = ''; paint(); return;
    }
    if (npOn) { npOn = false; np.hidden = true; np.innerHTML = ''; }
    curRoute = parts.join('/'); chrome(); lastMiniKey = ''; paint();
    var vk = curRoute + '|' + ctx.lang;
    if (vk === viewKey && view.innerHTML) return;
    render(parts);
  }
  function render(parts) {
    var my = ++seq, p0 = parts[0] || '', p1 = parts[1] ? decodeURIComponent(parts[1]) : '';
    viewKey = curRoute + '|' + ctx.lang;
    view.innerHTML = loading(); view.scrollTop = 0;
    var pr = !p0 ? vHome() : p0 === 'singers' ? vSingers() : p0 === 'singer' ? vSinger(p1) : p0 === 'albums' ? vAlbums() : p0 === 'album' ? vAlbum(p1)
      : p0 === 'ytov' ? vYtov(p1) /*v256y*/ : p0 === 'chas' ? vChas(p1) /*v282ch*/ : p0 === 'coll' ? (p1 ? vColl(p1) : vColls()) : p0 === 'radio' ? vRadio() : p0 === 'page' ? vPage(p1) : p0 === 'search' ? vSearch() : vHome();
    pr.then(function (h) {
      if (my !== seq) return;
      view.innerHTML = h + '<div class="smx-pad"></div>';
      if (p0 === 'singer') fillChan(p1);
      if (p0 === 'page') fillPage(p1);
      if (p0 === 'search') { doSearch(); var q = $('#smx-q', view); if (q && !lastQ) setTimeout(function () { try { q.focus(); } catch (e) {} }, 50); }
      refreshMarks();
    }).catch(function () { if (my === seq) { view.innerHTML = empty(L('📶 קען נישט לאדן די מוזיק יעצט. פרובירט נאכאמאל.', '📶 Could not load the music right now.')); viewKey = null; } });
  }
  function hide() {
    if (!root) return;
    shown = false; npOn = false; root.style.display = 'none'; np.hidden = true;
    document.documentElement.classList.remove('smx-open');
    lastMiniKey = ''; paint();
  }
  function stop() {
    if (aud) aud.pause();
    ytStop(); spStop(); /*v337spe*/ playing = false; if (mini) paint();
  }
  // restore the last queue (paused) so the mini-player is there when he comes back
  window.ShtetlMusic = { route: route, hide: hide, stop: stop, isPlaying: function () { return !!playing; },
    _dbg: function () { return { Q: Q, qi: qi, shuf: shuf, rep: rep, playing: playing, loaded: loaded, aud: aud && { src: aud.src, t: aud.currentTime, paused: aud.paused }, yt: !!yt, pos: pos() }; },
    _ctl: { next: next, prev: prev, toggle: toggle, shuffle: toggleShuffle, repeat: cycleRepeat, seek: seek } };
})();
