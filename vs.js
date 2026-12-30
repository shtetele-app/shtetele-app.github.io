/* vs.js v236 — Shtetele search helper (the user, Nov 7 2026: "anywhere where there's a search button, I want to be able to search it by text or by voice note, in Yiddish and English").
   1) VS.fold / VS.hit / VS.alt: one loose matcher for every search box — with or without nekudos, ײ/יי, װ/וו, ױ/וי, ײַ, final letters (ם/מ…), quotes/geresh (רמ"א = רמא),
      plus Yiddish<->English pairs taken from the app's own data (vs_pairs.json: place names, people, shuls, songs, recipes, history tags …) and the map's sound-skeleton for names (ווייס ~ Weiss).
   2) A 🎤 button beside every search box: Yiddish = our own free server (open Yiddish Whisper model, shtetl-stt), English = the phone's built-in speech (or the same server). */
(function () {
  if (window.VS) return;
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var FC = new Map();
  function fold(s) {
    s = s == null ? '' : String(s);
    if (s.length < 400) { var c = FC.get(s); if (c !== undefined) return c; }
    var o = s.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').replace(/ײ/g, 'יי').replace(/װ/g, 'וו').replace(/ױ/g, 'וי')
      .replace(/[ךםןףץ]/g, function (x) { return FIN[x]; }).replace(/ł/g, 'l').replace(/ß/g, 'ss').toLowerCase()
      .replace(/["'״׳`’‘“”]/g, '').replace(/[.,:;!?()\[\]{}\-–—_|\/\\־+*#&~<>]/g, ' ').replace(/\s+/g, ' ').trim();
    if (s.length < 400) { if (FC.size > 60000) FC.clear(); FC.set(s, o); }
    return o;
  }
  var HEB = /[\u05d0-\u05ea]/, LAT = /[a-z]/;
  // sound skeleton — the same method the map already uses for town names (map.js heb2lat/skel1)
  var HL = { 'א': 'a', 'ב': 'b', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ו': 'u', 'ז': 'z', 'ח': 'kh', 'ט': 't', 'י': 'i', 'כ': 'kh', 'ל': 'l', 'מ': 'm', 'נ': 'n', 'ס': 's', 'ע': 'e', 'פ': 'p', 'צ': 'ts', 'ק': 'k', 'ר': 'r', 'ש': 'sh', 'ת': 's' };
  function heb2lat(w) {
    w = w.replace(/^ו(?!ו)/, 'v').replace(/דזש/g, 'j').replace(/טש/g, 'tsh').replace(/זש/g, 'zh').replace(/וו/g, 'v').replace(/יי/g, 'ey').replace(/פ$/, 'f');
    return w.replace(/[\u05d0-\u05ea]/g, function (c) { return HL[c] || ''; });
  }
  function skel1(s) {
    s = s.replace(/[^a-z]/g, '');
    return s.replace(/tsch|tch|tsh|tsz|cz|cs/g, 'C').replace(/sch|sh|sz/g, 'S').replace(/kh|ch/g, 'H').replace(/tz|ts/g, 'Z').replace(/h/g, '')
      .replace(/[bvw]/g, 'B').replace(/[pf]/g, 'P').replace(/[kq]/g, 'K').replace(/ck/g, 'K').replace(/[szS]/g, 'S').replace(/[aeiouyj]/g, '');
  }
  function wsk(w) { return HEB.test(w) ? skel1(heb2lat(w)) : skel1(w); }
  var SKC = new Map();
  function hsk(h) { // skeletons of the hay's words, split by script
    var c = SKC.get(h); if (c) return c;
    var he = [], la = [];
    h.split(' ').forEach(function (w) { if (w.length < 2) return; if (HEB.test(w)) he.push(skel1(heb2lat(w))); else if (LAT.test(w)) la.push(skel1(w)); });
    c = { he: he, la: la }; if (SKC.size > 30000) SKC.clear(); SKC.set(h, c); return c;
  }
  function skHit(w, h) { // one query word against the other script's words, by sound (only for words of 3+ sounds)
    if (w.length < 3) return false;
    var s = wsk(w); if (s.length < 3) return false;
    var hs = hsk(h), arr = HEB.test(w) ? hs.la : hs.he;
    for (var i = 0; i < arr.length; i++) { var a = arr[i]; if (a === s || (s.length >= 4 && a.indexOf(s) === 0)) return true; }
    return false;
  }
  // ---- Yiddish <-> English pairs from the app's own data ----
  var P = null, KEYS = null, AC = new Map(), loading = null;
  function load() {
    if (P || loading) return loading;
    loading = fetch('/vs_pairs.json?v=236').then(function (r) { return r.json(); }).then(function (j) {
      var m = new Map();
      function put(a, b) { a = fold(a); b = fold(b); if (!a || !b || a === b) return; var x = m.get(a); if (!x) m.set(a, x = []); if (x.indexOf(b) < 0) x.push(b); }
      (j.p || []).forEach(function (r) { put(r[0], r[1]); put(r[1], r[0]); });
      P = m; KEYS = Array.from(m.keys()).sort(); AC.clear();
      try { document.dispatchEvent(new CustomEvent('vs-pairs')); var a = document.activeElement; if (a && a._vsb && a.value) a.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    }).catch(function () { loading = null; });
    return loading;
  }
  function alts(q) {
    q = fold(q); if (!q || !P) return [];
    var c = AC.get(q); if (c) return c;
    var out = [], add = function (a) { (a || []).forEach(function (x) { if (out.indexOf(x) < 0 && x !== q) out.push(x); }); };
    add(P.get(q));
    if (q.length >= 3) { // the start of a name while typing: "וויליאמ" -> williamsburg
      var lo = 0, hi = KEYS.length; while (lo < hi) { var mid = (lo + hi) >> 1; if (KEYS[mid] < q) lo = mid + 1; else hi = mid; }
      for (var i = lo, n = 0; i < KEYS.length && n < 6 && KEYS[i].indexOf(q) === 0; i++, n++) if (KEYS[i] !== q) add(P.get(KEYS[i]));
    }
    if (out.length > 24) out.length = 24;
    if (AC.size > 5000) AC.clear(); AC.set(q, out); return out;
  }
  function inH(h, x, ws) { return ws ? (' ' + h).indexOf(' ' + x) >= 0 : h.indexOf(x) >= 0; }
  // VS.alt: only the OTHER-language ways (pairs + sound); for code that already did its own direct check
  function alt(h, q, ws) {
    if (!P) load();
    h = fold(h); q = fold(q); if (!q || !h) return false;
    var A = alts(q), i;
    for (i = 0; i < A.length; i++) if (inH(h, A[i], ws)) return true;
    var w = q.split(' ');
    if (w.length > 1) return w.every(function (x) { if (inH(h, x, ws)) return true; var a = alts(x); for (var k = 0; k < a.length; k++) if (inH(h, a[k], ws)) return true; return skHit(x, h); });
    return skHit(q, h);
  }
  function hit(h, q, ws) {
    var fh = fold(h), fq = fold(q); if (!fq) return true;
    if (inH(fh, fq, ws)) return true;
    var w = fq.split(' '); if (w.length > 1 && w.every(function (x) { return inH(fh, x, ws); })) return true;
    return alt(fh, fq, ws);
  }
  function other(q) { // the best other-language text for a query (for searches done by an outside server), or ''
    var a = alts(q); if (a.length) return a[0];
    var w = fold(q).split(' '); if (w.length < 2) return '';
    var o = w.map(function (x) { var b = alts(x); return b.length ? b[0] : x; }).join(' ');
    return o !== fold(q) ? o : '';
  }
  window.VS = { fold: fold, hit: hit, alt: alt, alts: alts, other: other, load: load, ready: function () { return !!P; } };

  // ================= 🎤 voice =================
  var STT = 'https://shtetele-helper.sechel-ai.workers.dev/stt';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var EXTRA = '#tlo,#tld,#thw,input[data-vs]';
  var SKIP = 'input[data-novs],input[type=hidden]';
  var css = 'button.vs-mic.vs-mic{position:absolute!important;z-index:5;width:34px;height:34px;min-width:0!important;min-height:0!important;max-height:none;border:0!important;border-radius:50%!important;background:rgba(127,127,127,.14)!important;color:inherit!important;font-size:17px;line-height:1!important;padding:0!important;margin:0!important;cursor:pointer;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;box-shadow:none!important;flex:none!important;transform:none;opacity:1;text-indent:0!important;letter-spacing:0!important}' +
    'button.vs-mic.vs-mic:active{transform:scale(.92)}button.vs-mic[hidden]{display:none!important}' +
    '.vs-sheet{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#fff;color:#222;border-radius:18px 18px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.25);padding:14px 14px calc(16px + env(safe-area-inset-bottom));direction:rtl;font-family:inherit;text-align:center;max-width:560px;margin:0 auto;box-sizing:border-box}' +
    '.vs-bg{position:fixed;inset:0;z-index:2147482999;background:rgba(0,0,0,.25)}' +
    '.vs-big{width:74px;height:74px;border-radius:50%;margin:6px auto 8px;display:flex;align-items:center;justify-content:center;font-size:34px;background:#e8f0fe;border:0}' +
    '.vs-on .vs-big{background:#fde2e1;animation:vsp 1.1s infinite}@keyframes vsp{0%{box-shadow:0 0 0 0 rgba(220,60,50,.45)}100%{box-shadow:0 0 0 18px rgba(220,60,50,0)}}' +
    '.vs-t{font-size:18px;font-weight:700;margin:2px 0 4px}.vs-s{font-size:15px;line-height:1.45;color:#555;margin:0 0 10px;min-height:1.4em;overflow-wrap:anywhere}' +
    '.vs-lg{display:flex;gap:8px;justify-content:center;margin:4px 0 10px}.vs-lg button{flex:1;max-width:150px;padding:9px 6px;border-radius:20px;border:1.5px solid #c9c9c9;background:#fff;color:#222;font-size:15px;font-family:inherit}' +
    '.vs-lg button[aria-pressed=true]{border-color:#1a73e8;background:#1a73e8;color:#fff}' +
    '.vs-row{display:flex;gap:8px}.vs-row button{flex:1;padding:12px 6px;border-radius:12px;border:0;font-size:16px;font-family:inherit;background:#eee;color:#222}.vs-row .vs-go{background:#1a73e8;color:#fff;font-weight:700}' +
    '@media (prefers-color-scheme:dark){.vs-sheet{background:#1f1f1f;color:#eee}.vs-s{color:#bbb}.vs-lg button{background:#2a2a2a;color:#eee;border-color:#555}.vs-row button{background:#333;color:#eee}.vs-big{background:#22324a}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  function lang() { var l = localStorage.getItem('vs_lang2'); if (l === 'en' || l === 'yi') return l; return 'en'; } // v237: English is the default (the user); the toggle choice is remembered
  var T = {
    yi: { title: '🎤 זוכן מיטן קול', listen: 'הערט זיך צו…', say: 'זאגט וואס איר זוכט', work: 'שרייבט עס אויס…', done: '✓ פארטיג', cancel: 'צוריק', again: 'נאכאמאל', start: 'לאמיר אנהייבן', notnow: 'נישט יעצט',
      soon: 'זוכן מיטן קול אויף אידיש קומט באלד. דערווייל שרייבט ביטע, אדער קלייבט English.', type: 'איך וועל שרייבן',
      ask: 'רעדט אריין וואס איר זוכט — אויף ענגליש (אידיש קומט באלד). דער טעלעפאן וועט פרעגן צו ניצן דעם מייק — דריקט „Allow“. מען הערט נאר ווען איר דריקט 🎤.',
      blocked: 'דער מייק איז אויסגעמאכט פאר די אפ. מאכט אים אן: דריקט אויף 🔒 נעבן די אדרעס ← „Permissions“ ← „Microphone“ ← „Allow“, און פרובירט נאכאמאל. אדער שרייבט מיט די האנט.',
      nomic: 'מען געפינט נישט קיין מייק אויף דעם טעלעפאן. שרייבט ביטע.', nosup: 'דער בראוזער לאזט נישט רעדן דא. שרייבט ביטע.',
      none: 'איך האב גארנישט געהערט. דריקט „נאכאמאל“ און רעדט נענטער צום טעלעפאן.', down: 'דער סיסטעם ענטפערט יעצט נישט. פרובירט נאכאמאל אין א מינוט, אדער שרייבט.',
      busy: 'דער סיסטעם איז יעצט ביזי — פרובירט נאכאמאל.', shab: 'שבת — די אפ איז פארמאכט.', offline: 'קיין קאנעקשן יעצט. שרייבט ביטע.', slow: 'עס נעמט א ביסל לענגער…' },
    en: { title: '🎤 Search by voice', listen: 'Listening…', say: 'Say what you are looking for', work: 'Writing it out…', done: '✓ Done', cancel: 'Back', again: 'Again', start: "Let's start", notnow: 'Not now',
      soon: 'Yiddish voice search is coming soon. For now please type, or pick English.', type: 'I will type',
      ask: 'Say what you are looking for in English (Yiddish is coming soon). Your phone will ask to allow the microphone — tap "Allow". It only listens when you tap 🎤.',
      blocked: 'The microphone is blocked for this app. Tap 🔒 next to the address → Permissions → Microphone → Allow, then try again. Or type it.',
      nomic: 'No microphone found on this phone. Please type.', nosup: 'This browser cannot listen here. Please type.',
      none: 'I did not hear anything. Tap "Again" and speak closer to the phone.', down: 'The listener is not answering right now. Try again in a minute, or type.',
      busy: 'The listener is busy — try again.', shab: 'Shabbos — the app is closed.', offline: 'No internet right now. Please type.', slow: 'Taking a little longer…' }
  };
  function W(k) { return (T[document.documentElement.dir === 'ltr' ? 'en' : 'yi'] || T.yi)[k]; }

  var sheet = null, bg = null, cur = null; // cur = {inp, lang, rec, sr, stream, ac, timer, gen}
  function close() { stopAll(true); if (sheet) sheet.remove(); if (bg) bg.remove(); sheet = bg = null; }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  function E(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show(state, msg, extra) {
    if (!sheet) {
      bg = el('<div class="vs-bg"></div>'); bg.onclick = close;
      sheet = el('<div class="vs-sheet" role="dialog" aria-live="polite"></div>');
      document.body.appendChild(bg); document.body.appendChild(sheet);
    }
    var l = cur ? cur.lang : lang();
    sheet.className = 'vs-sheet' + (state === 'on' ? ' vs-on' : '');
    sheet.innerHTML = '<div class="vs-t">' + E(W('title')) + '</div>' +
      '<button class="vs-big" type="button" data-vs="big" aria-label="mic">' + (state === 'work' ? '⏳' : '🎤') + '</button>' +
      '<p class="vs-s">' + E(msg || '') + '</p>' +
      (state === 'ask' ? '' : '<div class="vs-lg"><button type="button" data-vsl="en" aria-pressed="' + (l === 'en') + '">English</button><button type="button" data-vsl="yi" aria-pressed="' + (l === 'yi') + '">אידיש</button></div>') +
      '<div class="vs-row">' + (extra || '') + '</div>';
    sheet.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.vsl) { localStorage.setItem('vs_lang2', b.dataset.vsl); if (cur) { cur.lang = b.dataset.vsl; stopAll(true); begin(cur.inp); } else show(state, msg, extra); return; }
      var a = b.dataset.vsa;
      if (a === 'cancel') return close();
      if (a === 'done') return finish();
      if (a === 'again' || (b.dataset.vs === 'big' && state !== 'on' && state !== 'work')) { var i = cur && cur.inp; stopAll(true); if (i) begin(i); return; }
      if (b.dataset.vs === 'big' && state === 'on') return finish();
      if (a === 'start') { localStorage.setItem('vs_ok', '1'); var ii = sheet._inp; begin(ii); return; }
    };
  }
  var BTN_STOP = function () { return '<button type="button" data-vsa="cancel">' + E(W('cancel')) + '</button><button type="button" class="vs-go" data-vsa="done">' + E(W('done')) + '</button>'; };
  var BTN_ERR = function () { return '<button type="button" data-vsa="cancel">' + E(W('cancel')) + '</button><button type="button" class="vs-go" data-vsa="again">' + E(W('again')) + '</button>'; };
  function fail(k) { stopAll(true); show('err', W(k), BTN_ERR()); }

  function stopAll(drop) {
    if (!cur) return;
    cur.gen++;
    try { if (cur.sr) { cur.sr.onresult = cur.sr.onerror = cur.sr.onend = null; cur.sr.abort(); } } catch (e) {}
    try { if (cur.rec && cur.rec.state !== 'inactive') { if (drop) cur.rec.ondataavailable = cur.rec.onstop = null; cur.rec.stop(); } } catch (e) {}
    try { if (cur.stream) cur.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { if (cur.ac) cur.ac.close(); } catch (e) {}
    clearInterval(cur.timer); clearTimeout(cur.max);
    cur.sr = cur.rec = cur.stream = cur.ac = null;
  }
  function fill(inp, text) {
    text = String(text || '').replace(/[.?!,،]+$/g, '').replace(/^[.?!,\s]+/, '').trim();
    if (!text) return fail('none');
    close();
    if (inp && !inp.isConnected) { // the screen was drawn again while listening: find the same box again
      var id = inp.id, ph = inp.placeholder;
      inp = (id && document.getElementById(id)) || Array.prototype.find.call(document.querySelectorAll('input[type=search],' + EXTRA), function (x) { return x.placeholder === ph && x.offsetWidth; }) || null;
    }
    if (!inp || !inp.isConnected) return;
    try { inp.focus({ preventScroll: true }); } catch (e) {}
    var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(inp, text);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    if (inp.type === 'search') {
      if (inp.form) { try { inp.form.requestSubmit ? inp.form.requestSubmit() : inp.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); } catch (e) {} }
      else inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
      try { inp.dispatchEvent(new Event('search', { bubbles: true })); } catch (e) {}
    }
    try { inp.blur(); } catch (e) {}
  }
  function finish() {
    if (!cur) return close();
    if (cur.sending) return; // already writing it out
    if (cur.sr) { try { cur.sr.stop(); } catch (e) {} return; }
    if (cur.rec && cur.rec.state !== 'inactive') { try { cur.rec.stop(); } catch (e) {} return; }
    close();
  }
  function micErr(e) {
    var n = (e && (e.name || e.error)) || '';
    if (/NotAllowed|not-allowed|service-not-allowed|Security/i.test(n)) return fail('blocked');
    if (/NotFound|audio-capture|NotReadable|Overconstrained/i.test(n)) return fail('nomic');
    if (/network/i.test(n)) return fail(navigator.onLine === false ? 'offline' : 'down');
    if (/no-speech/i.test(n)) return fail('none');
    if (/aborted/i.test(n)) return;
    return fail('nosup');
  }
  function begin(inp) {
    if (navigator.onLine === false) { cur = { inp: inp, lang: lang(), gen: 0 }; return fail('offline'); }
    var l = lang();
    cur = { inp: inp, lang: l, gen: (cur && cur.gen || 0) + 1 };
    // Yiddish voice is not ready yet: say so and let the person type (English still works)
    if (l === 'yi') return show('err', W('soon'), '<button type="button" class="vs-go" data-vsa="cancel">' + E(W('type')) + '</button>');
    if (l === 'en' && SR) return useSR(inp);
    return useRec(inp, l);
  }
  function useSR(inp) {
    var g = cur.gen, r = new SR(); cur.sr = r;
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
    var best = '';
    r.onresult = function (e) { if (g !== cur.gen) return; var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; best = t; var s = sheet && sheet.querySelector('.vs-s'); if (s) s.textContent = t; };
    r.onerror = function (e) { if (g !== cur.gen) return; if (e.error === 'language-not-supported' || e.error === 'network') { cur.sr = null; return useRec(inp, 'en'); } micErr(e); };
    r.onend = function () { if (g !== cur.gen) return; cur.sr = null; if (best) fill(inp, best); else fail('none'); };
    show('on', W('listen'), BTN_STOP());
    try { r.start(); } catch (e) { cur.sr = null; useRec(inp, 'en'); }
  }
  function pickType() {
    var ts = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm'];
    for (var i = 0; i < ts.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(ts[i])) return ts[i];
    return '';
  }
  function useRec(inp, l) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return fail('nosup');
    var g = cur.gen;
    show('on', W('listen'), BTN_STOP());
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (stream) {
      if (g !== cur.gen) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      cur.stream = stream;
      var type = pickType(), rec;
      try { rec = type ? new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream); } catch (e) { return fail('nosup'); }
      cur.rec = rec; var parts = [], t0 = Date.now(), heard = 0, quiet = 0;
      rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
      rec.onstop = function () {
        if (g !== cur.gen) return;
        clearInterval(cur.timer); clearTimeout(cur.max); try { if (cur.ac) cur.ac.close(); } catch (e) {} cur.ac = null; cur.sending = true;
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        var blob = new Blob(parts, { type: rec.mimeType || type || 'audio/webm' });
        if (blob.size < 1200 || Date.now() - t0 < 500) return fail('none');
        send(inp, blob, cur.lang, g);
      };
      rec.start(250);
      // stop by itself after ~1.4 s of quiet once speech was heard (max 12 s)
      try {
        var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); cur.ac = ac;
        var an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
        var buf = new Uint8Array(an.fftSize);
        cur.timer = setInterval(function () {
          an.getByteTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; s += v * v; }
          var rms = Math.sqrt(s / buf.length);
          if (rms > 0.045) { heard++; quiet = 0; } else if (heard > 3) quiet++;
          if (heard > 3 && quiet > 14) finish();
          if (!heard && Date.now() - t0 > 7000) finish();
        }, 100);
      } catch (e) {}
      cur.max = setTimeout(finish, 12000);
    }).catch(function (e) { if (g === cur.gen) micErr(e); });
  }
  function send(inp, blob, l, g) {
    show('work', W('work'), '<button type="button" data-vsa="cancel">' + E(W('cancel')) + '</button>');
    var slow = setTimeout(function () { var s = sheet && sheet.querySelector('.vs-s'); if (s && g === cur.gen) s.textContent = W('slow'); }, 6000);
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    fetch(STT + '?lang=' + (l === 'en' ? 'en' : 'yi'), { method: 'POST', body: blob, headers: { 'Content-Type': blob.type || 'application/octet-stream' }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        clearTimeout(slow); clearTimeout(to); if (!cur || g !== cur.gen) return;
        if (x.s === 200) return fill(inp, x.j.text);
        if (x.j && x.j.closed) return fail('shab');
        if (x.s === 429 || (x.j && x.j.error === 'busy')) return fail('busy');
        return fail('down');
      }).catch(function () { clearTimeout(slow); clearTimeout(to); if (cur && g === cur.gen) fail(navigator.onLine === false ? 'offline' : 'down'); });
  }
  function press(inp) {
    if (!localStorage.getItem('vs_ok')) {
      cur = null; show('ask', W('ask'), '<button type="button" data-vsa="cancel">' + E(W('notnow')) + '</button><button type="button" class="vs-go" data-vsa="start">' + E(W('start')) + '</button>');
      sheet._inp = inp; return;
    }
    var go = function () { begin(inp); };
    try {
      navigator.permissions.query({ name: 'microphone' }).then(function (p) { if (p.state === 'denied') { cur = { inp: inp, lang: lang(), gen: 0 }; fail('blocked'); } else go(); }, go);
    } catch (e) { go(); }
  }

  // ---- put a 🎤 beside every search box (also the ones drawn later) ----
  var RO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { var b = e.target._vsb; if (b) place(e.target, b); }); }) : null;
  function place(inp, b) {
    if (!inp.isConnected) { b.remove(); if (RO) RO.unobserve(inp); return; }
    var w = inp.offsetWidth, h = inp.offsetHeight;
    if (!w || !h || getComputedStyle(inp).visibility === 'hidden') { b.hidden = true; return; }
    b.hidden = false;
    var sz = Math.max(26, Math.min(36, h - 6)); ['width', 'height'].forEach(function (k) { b.style.setProperty(k, sz + 'px', 'important'); }); b.style.setProperty('font-size', Math.round(sz * 0.5) + 'px', 'important');
    var par = b.offsetParent || inp.parentNode, ir = inp.getBoundingClientRect(), pr = par.getBoundingClientRect();
    b.style.setProperty('left', (ir.left - pr.left - (par.clientLeft || 0) + par.scrollLeft + 4) + 'px', 'important'); b.style.setProperty('right', 'auto', 'important');
    b.style.setProperty('top', (ir.top - pr.top - (par.clientTop || 0) + par.scrollTop + (h - sz) / 2) + 'px', 'important'); b.style.setProperty('bottom', 'auto', 'important');
  }
  function attach(inp) {
    if (inp._vsb || inp.matches(SKIP) || inp.closest('[data-novs]')) return;
    var par = inp.parentNode; if (!par || par.nodeType !== 1) return;
    if (getComputedStyle(par).position === 'static') par.style.position = 'relative';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'vs-mic'; b.textContent = '🎤'; b.tabIndex = -1;
    b.setAttribute('aria-label', document.documentElement.dir === 'ltr' ? 'Search by voice' : 'זוכן מיטן קול'); b.title = b.getAttribute('aria-label');
    b.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep the keyboard/focus as it is
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); press(inp); });
    inp._vsb = b; inp.dataset.vsOn = '1';
    var pl = parseFloat(getComputedStyle(inp).paddingLeft) || 0; if (pl < 40) inp.style.paddingLeft = '40px';
    par.insertBefore(b, inp.nextSibling);
    place(inp, b); if (RO) RO.observe(inp);
    inp.addEventListener('focus', function () { if (!P) load(); place(inp, b); });
  }
  function scan(root) {
    (root || document).querySelectorAll('input[type=search],' + EXTRA).forEach(attach);
  }
  var pend = 0;
  function later() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; scan(); document.querySelectorAll('.vs-mic').forEach(function (b) { var i = b.previousElementSibling; if (!i || !i._vsb) { b.remove(); return; } place(i, b); }); }); }
  function boot() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); window.addEventListener('resize', later); document.addEventListener('scroll', function (e) { if (e.target !== document && e.target.querySelector && e.target.querySelector('.vs-mic')) later(); }, true); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  setTimeout(load, 2500);
})();
