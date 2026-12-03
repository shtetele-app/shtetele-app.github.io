/* ytall.js — v281yt (the user, Nov 9 12:07 PM: "all seforim what we have on the app should have Yiddish taytsh … and the same when I'm changing it to English").
   The אידיש טייטש button on every piece of every sefer in the 📖 טעקסט view (Nach, Mishnah, Rambam, Mishnah Berurah, Kitzur, Tanya, Chassidus, Musar, Midrash,
   Chumash/SA/Tur in text mode with Rashi …) — the SAME server (/api/yt/ask + /api/yt) and the SAME box program as the Gemara mefarshim (dev_tzdaf/v4/taytsh_mf_worker.py).
   In English mode: Sefaria's own English where it exists (shown by the reader, or fetched here for Rashi / the Chumash and SA page pieces);
   where Sefaria has none, the same on-demand program makes an English one. Made only when someone taps, then kept on the app's server. Labeled as a machine translation.
   window.YtAll = { decorate(body, d, v), tz(btn, pnEl, getPs, onSize) -> true when it took the tap (English mode on the 📜 pages) } */
(function () {
  'use strict';
  if (window.YtAll) return;
  var API = 'https://www.sefaria.org';
  function isEn() { return (document.documentElement.lang || '') === 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(el) { var c = el.cloneNode(true); c.querySelectorAll('.sf-n,.sf-rl,button,sup,.yt-u,.yt-st,.yta-st').forEach(function (x) { x.remove(); }); return (c.textContent || '').replace(/[\u0591-\u05C7]/g, '').replace(/\s+/g, ' ').trim(); } // the server takes plain letters (no nikud / trop)
  function enClean(h) { var t = document.createElement('div'); t.innerHTML = String(h || ''); t.querySelectorAll('sup,i.footnote,.footnote').forEach(function (x) { x.remove(); }); return (t.textContent || '').replace(/\s+/g, ' ').trim(); }
  function flat(x, o) { o = o || []; if (Array.isArray(x)) x.forEach(function (y) { flat(y, o); }); else if (x) o.push(String(x)); return o; }
  function getJSON(u) { var S = window.ShtetlSeforim; return S && S.getJSON ? S.getJSON(u, 25000) : fetch(u).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }); }
  function hash(s) { var a = 2166136261, b = 5381, o = '', i; for (i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) + c) >>> 0; }
    for (i = 0; i < 6; i++) { o += String.fromCharCode(97 + a % 26); a = Math.floor(a / 26); } for (i = 0; i < 5; i++) { o += String.fromCharCode(97 + b % 26); b = Math.floor(b / 26); } return o; }
  // the server's key rule: mf.<k [a-z0-9]>.<Name [A-Z][A-Za-z_]>.<n 1-3 digits + a|b>
  function code(ref) {
    var m = /^(.*?)[\s,:]*(\d{1,3})([ab]?)$/.exec(ref || ''), pre = m ? m[1] : ref, n = m ? m[2] + (m[3] || 'a') : '1a';
    if (!m || !pre) { pre = ref; n = '1a'; }
    return { c: /^[A-Z][A-Za-z]{2,24}$/.test(pre) ? pre : 'Y' + hash(pre), n: n };
  }
  var NO = /Breslov|Moharan|Nachman|Yoel Roth|Kook/i; // the user: no Breslov / R' Yoel Roth Torah
  var CSS = "@font-face{font-family:'YT';src:url(/fonts/frank-400.woff2) format('woff2');font-weight:400;font-display:swap}@font-face{font-family:'YT';src:url(/fonts/frank-700.woff2) format('woff2');font-weight:700;font-display:swap}" +
    ".yta-b{display:inline-block;margin:0 6px;height:24px;font-size:12.5px;padding:0 9px;border-radius:13px;border:1px solid #9fb4cc;background:#f3f7fb;color:#123d6b;font-weight:700;cursor:pointer;vertical-align:.15em;font-family:system-ui,sans-serif;line-height:22px}" +
    ".yta-b.on{background:#123d6b;color:#fff;border-color:#123d6b}.sf-rashi>.yta-b{display:block;margin:4px auto 2px}" +
    ".sf-text .yt-st{text-align:center;font-size:13px;color:#555;margin:-2px 0 8px;font-family:system-ui,sans-serif}.sf-text .yt-st .yt-nt{font-size:12px;color:#7a6a45}" +
    ".sf-text .yt-u{margin:-2px 0 10px;padding:0 6px 2px;border-right:3px solid #c9d6e6;font-family:system-ui,sans-serif;font-size:14.5px;line-height:1.55}" +
    ".sf-text .yt-u .yt-yi{margin-top:6px;line-height:1.7;color:#123d6b;font-size:.97em}.sf-text .yt-u .yt-yi .w b{color:#1a1208;font-weight:700}" +
    ".sf-text .yt-u .yt-pt{font-family:'YT',serif;margin-top:5px;font-size:.95em;line-height:1.55;color:#3b3b3b;background:#f3f7fb;border-radius:8px;padding:5px 8px}" +
    ".yt-u.yt-en{direction:ltr;text-align:left;border-right:0;border-left:3px solid #c9d6e6}.yt-u.yt-en .yt-pt{font-family:Georgia,serif}" +
    ".yta-lb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0 6px;direction:ltr}.yta-l{height:32px;padding:0 12px;border-radius:16px;border:1px solid #9fb4cc;background:#f3f7fb;color:#123d6b;font-weight:700;font-size:14px;cursor:pointer}.yta-ln{font-size:12.5px;color:#555}" +
    "html[lang=en] .tzp-yb,html[lang=en] .tzp-yy{font-size:0!important}html[lang=en] .tzp-yb::after,html[lang=en] .tzp-yy::after{content:'English';font-size:13px;font-family:system-ui,sans-serif}";
  (function () { var s = document.createElement('style'); s.id = 'yta-css'; s.textContent = CSS; document.head.appendChild(s); })();

  var W = { yi: { wait: '⏳ מ׳גרייט צו דעם טייטש… עס קומט באלד אליין אריין.', sleep: '⏳ מ׳גרייט צו דעם טייטש… עס קען נעמען א שטיקל צייט; עס קומט אליין אריין.',
      err: 'דער טייטש פאר דעם איז נישט געראטן.', fail: 'דער טייטש ווערט נאך געטייטשט — עס קומט באלד. פרובירט ווידער אין אַ מינוט.', none: 'נישטא קיין טעקסט.', note: '🤖 געטייטשט מיט קאמפיוטער — נישט קיין הסכמה.' },
    en: { wait: '⏳ Translating into English… (about a minute, only the first time)', sleep: '😴 The translation cannot be made right now (the translating computer is resting). It keeps trying by itself.',
      err: 'The translation of this did not work.', fail: 'The Yiddish translation is not available right now.', none: 'No text.', note: '🤖 Machine translation — not reviewed.' } };

  // one tap: els = the pieces shown (each gets its taytsh right under it); key = the server key; sef = optional promise of Sefaria's English per piece (English mode)
  function run(btn, els, key, opt) {
    opt = opt || {}; var en = !!opt.en, w = en ? W.en : W.yi, host = opt.host || btn.parentNode, after = opt.after || function (i) { return els[i]; };
    if (host._yta) { host._yta = 0; btn.classList.remove('on'); (host._ytaEls || []).forEach(function (x) { x.remove(); }); host._ytaEls = []; if (opt.onSize) opt.onSize(); return; }
    var my = host._yta = Date.now(); btn.classList.add('on'); host._ytaEls = [];
    var st = document.createElement('div'); st.className = 'yt-st'; var anc = opt.stAfter ? opt.stAfter() : btn; anc.parentNode.insertBefore(st, anc.nextSibling); host._ytaEls.push(st);
    function alive() { return host._yta === my && st.isConnected; }
    function say(h) { st.innerHTML = h; if (opt.onSize) opt.onSize(); }
    var src = [], map = [], t0 = Date.now(), asked = 0;
    els.forEach(function (el, i) { var s = txt(el); while (s) { var cut = s.length <= 4500 ? s.length : Math.max(s.lastIndexOf('. ', 4500), s.lastIndexOf(': ', 4500), s.lastIndexOf(' ', 4500)); if (cut < 1000) cut = 4500; src.push(s.slice(0, cut).trim()); map.push(i); s = s.slice(cut).trim(); } });
    function put(i, html) { var a = after(i), last = a._ytaLast && a._ytaLast.isConnected && a._ytaLast._yta === my ? a._ytaLast : a, d = document.createElement('div'); d.className = 'yt-u' + (en ? ' yt-en' : ''); d.innerHTML = html; d._yta = my; last.parentNode.insertBefore(d, last.nextSibling); a._ytaLast = d; host._ytaEls.push(d); }
    function draw(j) {
      var by = {}; (j.segs || []).forEach(function (s) { if (s) { var i = map[s.it]; if (i == null) i = s.it; (by[i] = by[i] || []).push(s); } });
      els.forEach(function (el, i) { var L = by[i]; if (!L) return;
        put(i, L.map(function (y) { return (!en && y.tt && y.tt.length ? '<div class="yt-yi">' + y.tt.map(function (q) { return '<span class="w"><b>' + esc(q[0]) + '</b> ' + esc(q[1]) + '</span>'; }).join(y && y.w > 1 ? ' ' : ' · ') /*v2tt*/ + '</div>' : '') + (y.p ? '<div class="yt-pt"' + (en ? ' dir="ltr"' : '') + '>' + esc(y.p) + '</div>' : ''); }).join('')); });
      say('<span class="yt-nt">' + esc(w.note) + '</span>');
    }
    function got(j) {
      if (!alive()) return;
      if (j && j.st === 'done' && j.segs) { draw(j); return; }
      if (j && j.st === 'err') { say(esc(w.err)); return; }
      if (j && j.st === 'need') { ask(); return; }
      say(esc(j && j.st === 'sleep' ? w.sleep : w.wait));
      setTimeout(poll, j && j.st === 'sleep' ? 30000 : (Date.now() - t0 < 300000 ? 4000 : 20000));
    }
    function fail() { if (!alive()) return; say(esc(w.fail)); }
    function ask() { asked++; if (asked > 4) { fail(); return; } /*v361yt: one request per 24 pieces — the worker's own cap — so a whole page translates, not just its first 24*/
      var offs = []; for (var o = 0; o < src.length; o += 24) offs.push(o);
      var got2 = {}, left = offs.length, bad = 0;
      offs.forEach(function (off) {
        fetch('https://shtetele-ask.sechel-ai.workers.dev/yt', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: key + '.' + off, src: src.slice(off, off + 24) }) }).then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.st === 'done' && j.segs) j.segs.forEach(function (sg) { if (sg) got2[sg.it + off] = sg; }); else bad++;
          if (--left) return; var segs = []; Object.keys(got2).forEach(function (k) { var sg = got2[k]; sg.it = +k; segs.push(sg); });
          if (segs.length) draw({ st: 'done', segs: segs }); if (bad || !segs.length) { if (!segs.length) fail(); }
        }, function () { if (--left) return; bad++; if (!Object.keys(got2).length) fail(); });
      }); }
    function poll() { if (!alive()) return; fetch('/yt/' + encodeURIComponent(key) + '.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : { st: 'need' }; }).then(got, fail); } /*v361yt*/
    function machine() { if (!src.length) { say(esc(w.none)); return; } say('⏳ …'); poll(); }
    if (en && opt.sef) {
      say('⏳ …');
      opt.sef().then(function (r) {
        if (!alive()) return;
        if (!r || !r.list || !r.list.some(Boolean)) { machine(); return; }
        if (r.list.length === els.length) r.list.forEach(function (s, i) { if (s) put(i, '<div class="yt-pt" dir="ltr">' + esc(s) + '</div>'); });
        else put(els.length - 1, '<div class="yt-pt" dir="ltr">' + esc(r.list.filter(Boolean).join(' ')) + '</div>');
        say('<span class="yt-nt">English: Sefaria' + (r.vt ? ' — ' + esc(r.vt) : '') + '</span>');
      }, function () { if (alive()) machine(); });
    } else machine();
  }
  function sefEn(ref, idx) { // Sefaria's own English of one piece: the text at ref, element idx (or all)
    return getJSON(API + '/api/v3/texts/' + encodeURIComponent(ref) + '?version=english').then(function (j) {
      var v = (j.versions || []).filter(function (x) { return x.language === 'en'; })[0]; if (!v) return null;
      var t = v.text; if (idx != null) t = Array.isArray(t) ? t[idx] : (idx === 0 ? t : null);
      return { list: flat(t).map(enClean), vt: v.versionTitle || '' };
    });
  }


  // ---------- 🔊 Listen (English mode only; the user 12:12 PM "a button by English to listen to the shiur"): the phone's own voice, MEN's English voices only, never a Yiddish/Hebrew voice ----------
  function isMaleEn(v) { return !!v && /^en/i.test(v.lang) && /male|david|guy|james|daniel|george|alex|fred|aaron|arthur|gordon|reed|rishi|tom|mark|christopher|eric|roger/i.test(v.name) && !/female|samantha|karen|victoria|zira|susan|moira|tessa|fiona|ava|allison|kate|serena|martha|nicky|shelley|sandy|flo|grandma/i.test(v.name); } // the same rule as the app's English voice (app.js isMaleEn, v175)
  function maleVoice() { var vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : []; return vs.filter(function (v) { return /^en[-_]US/i.test(v.lang) && isMaleEn(v); })[0] || vs.filter(isMaleEn)[0] || null; }
  function sentences(t) { var out = [], buf = ''; String(t).replace(/\s+/g, ' ').split(/(?<=[.!?:;])\s+/).forEach(function (s) { while (s.length > 220) { var c = s.lastIndexOf(' ', 210) > 60 ? s.lastIndexOf(' ', 210) : 210; out.push((buf + ' ' + s.slice(0, c)).trim()); buf = ''; s = s.slice(c); } if ((buf + ' ' + s).length > 220) { if (buf) out.push(buf.trim()); buf = s; } else buf += ' ' + s; }); if (buf.trim()) out.push(buf.trim()); return out.map(function (x) { return x.replace(/[\u0590-\u05FF\u05F3\u05F4]+/g, ' ').replace(/\s+/g, ' ').trim(); }).filter(function (x) { return /[A-Za-z]/.test(x); }); } // Hebrew words are skipped, never read by a generated voice
  var LS = { gen: 0, list: [], i: 0, on: false, bar: null };
  function lsStop() { LS.gen++; LS.on = false; try { speechSynthesis.cancel(); } catch (e) {} if (LS.bar) lsDraw(LS.bar); }
  function lsSay() { var g = LS.gen; if (!LS.on || LS.i >= LS.list.length) { LS.on = false; LS.i = 0; if (LS.bar) lsDraw(LS.bar); return; }
    var u = new SpeechSynthesisUtterance(LS.list[LS.i].replace(/[\u0590-\u05FF\u05F3\u05F4]+/g, ' ')), v = maleVoice(); u.voice = v; u.lang = v ? v.lang : 'en-US'; u.rate = 0.95;
    u.onend = function () { if (g !== LS.gen) return; LS.i++; lsSay(); }; u.onerror = function () { if (g !== LS.gen) return; LS.i++; lsSay(); }; speechSynthesis.speak(u); }
  function lsDraw(bar) { if (!bar.isConnected) return; var on = LS.on && LS.bar === bar;
    bar.innerHTML = '<button class="yta-l" data-l="go">' + (on ? '⏸ Pause' : (LS.bar === bar && LS.i ? '▶ Continue' : '🔊 Listen')) + '</button>' + (on || (LS.bar === bar && LS.i) ? '<button class="yta-l" data-l="stop">⏹ Stop</button>' : '') + '<span class="yta-ln"></span>'; }
  function listenBar(body) {
    if (!isEn() || !('speechSynthesis' in window)) return; var sf = body.closest('.sf-text') || body; if (sf.previousElementSibling && sf.previousElementSibling.classList.contains('yta-lb')) return;
    var bar = document.createElement('div'); bar.className = 'yta-lb'; sf.parentNode.insertBefore(bar, sf); lsDraw(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (!b) return; var k = b.getAttribute('data-l'), note = function (t) { var n = bar.querySelector('.yta-ln'); if (n) n.textContent = t; };
      if (k === 'stop') { lsStop(); LS.i = 0; lsDraw(bar); return; }
      if (LS.on && LS.bar === bar) { LS.gen++; LS.on = false; try { speechSynthesis.cancel(); } catch (x) {} lsDraw(bar); return; } // pause = stop here, go on from this sentence
      if (!maleVoice()) { note("This phone has no man's English voice, so nothing is read."); return; }
      if (LS.bar !== bar || !LS.i) { var L = []; body.querySelectorAll('.sf-en, .yt-u.yt-en .yt-pt').forEach(function (x) { if (x.offsetParent !== null || x.isConnected) L = L.concat(sentences(x.textContent || '')); }); LS.list = L; LS.i = 0; }
      if (!LS.list.length) { note('No English here yet — tap "English" under a piece first.'); return; }
      try { speechSynthesis.cancel(); } catch (x) {} LS.bar = bar; LS.on = true; LS.gen++; lsDraw(bar); lsSay(); });
  }
  window.addEventListener('hashchange', function () { if (LS.on || LS.i) { lsStop(); LS.i = 0; } });
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = speechSynthesis.onvoiceschanged || function () {}; } catch (e) {} }

  // ---------- the 📖 טעקסט view of every sefer (called by seforim.js after each draw) ----------
  function decorate(body, d, v) {
    if (!body || !d) return; var cats = d.categories || [], sref = d.sectionRef || d.ref || (v && v.ref) || '';
    if (cats.indexOf('Bavli') >= 0 || NO.test(sref + ' ' + cats.join(' '))) return; // the Gemara amud has its own taytsh
    var en = isEn(), K = code(sref), book = d.indexTitle || d.book || '', chap = (d.sections || [])[0];
    var off = (d.sections && d.sections.length > 1 && d.ref && d.ref !== d.sectionRef) ? (parseInt(d.sections[1], 10) - 1 || 0) : 0;
    var lb = en ? 'English' : 'טייטש';
    body.querySelectorAll('p.sf-seg[data-i]').forEach(function (p) {
      var nx = p.nextElementSibling; if (en && nx && nx.classList.contains('sf-en') && nx.textContent.trim()) return; // Sefaria's English is already under it
      if (p.querySelector('.yta-b')) return;
      var i = +p.getAttribute('data-i') + off + 1, b = document.createElement('button'); b.className = 'yta-b'; b.textContent = lb;
      b.setAttribute('data-yk', 'mf.' + (en ? 'zen' : '') + 'tx' + i + '.' + K.c + '.' + K.n); b._els = function () { return [p]; }; p.appendChild(b);
    });
    body.querySelectorAll('.sf-rashi[data-i]').forEach(function (r) {
      if (r.querySelector(':scope > .yta-b')) return;
      var i = +r.getAttribute('data-i') + off + 1, b = document.createElement('button'); b.className = 'yta-b'; b.textContent = en ? 'English' : 'אידיש טייטש';
      b.setAttribute('data-yk', 'mf.' + (en ? 'zen' : '') + 'rx' + i + '.' + K.c + '.' + K.n); b._els = function () { return [].slice.call(r.querySelectorAll(':scope > p')); };
      if (en && book && chap) b._sef = function () { return sefEn('Rashi on ' + book + ' ' + chap + ':' + i, null); };
      r.appendChild(b);
    });
    listenBar(body);
    // v361yt: one toggle for the WHOLE page (the user Dec 3: whole paragraphs, show/hide on all texts) — the per-piece buttons stay too
    var sfT = body.closest('.sf-text') || body.parentNode;
    if (sfT && !sfT.querySelector(':scope > .yta-lb.yta-pg') && body.querySelector('p.sf-seg[data-i]')) {
      var pgbar = document.createElement('div'); pgbar.className = 'yta-lb yta-pg';
      var pgb = document.createElement('button'); pgb.className = 'yta-l'; pgb.setAttribute('data-pg', '1');
      pgb.textContent = isEn() ? '\u{1F916} English for the whole page' : '\u{1F916} אידיש טייטש פון דער גאנצער בלאט';
      pgbar.appendChild(pgb); sfT.insertBefore(pgbar, sfT.firstChild);
    }
    if (body._yta) return; body._yta = 1;
    body.addEventListener('click', function (e) { // v361yt: the whole-page toggle
      var pb = e.target.closest('[data-pg]'); if (!pb) return;
      e.preventDefault(); e.stopPropagation();
      var els = [].slice.call(body.querySelectorAll('p.sf-seg[data-i]')).filter(function (x) { return x.offsetParent !== null; });
      if (!els.length) return;
      var host = body.closest('.sf-text') || body;
      run(pb, els, 'mf.' + (isEn() ? 'zen' : '') + 'pg.' + K.c + '.' + K.n, { en: isEn(), host: host, stAfter: function () { return pb.closest('.yta-lb') || pb; }, after: function (i) { var x = els[i], s = x.nextElementSibling; while (s && (s.classList.contains('sf-en') || s.classList.contains('yt-u'))) { if (s.classList.contains('yt-u')) break; x = s; s = s.nextElementSibling; } return x; } });
    }, true);
    body.addEventListener('click', function (e) {
      var b = e.target.closest('.yta-b'); if (!b || !body.contains(b)) return; e.preventDefault(); e.stopPropagation();
      var els = b._els ? b._els() : []; var isR = b.parentNode.classList.contains('sf-rashi');
      run(b, els, b.getAttribute('data-yk'), { en: isEn(), sef: b._sef, host: b.parentNode, stAfter: isR ? function () { return b; } : function () { return els[els.length - 1]; },
        after: isR ? null : function () { var x = els[0], s = x.nextElementSibling; while (s && s.classList.contains('sf-en')) { x = s; s = s.nextElementSibling; } return x; } });
    }, true);
  }

  // ---------- the 📜 Chumash / SA / Tur pages (tzpage.js): in English mode the same buttons give English ----------
  var CHREF = { ps: '{b} {p}', ra: 'Rashi on {b} {p}', sc: 'Siftei Chakhamim, {b} {p}', rmb: 'Ramban on {b} {p}', ie: 'Ibn Ezra on {b} {p}', sf: 'Sforno on {b} {p}', oh: 'Or HaChaim on {b} {p}',
    bht: "Kitzur Ba'al HaTurim on {b} {p}", tyo: 'Targum Jonathan on {b} {p}', dz: "Da'at Zekenim on {b} {p}", ky: 'Kli Yakar on {b} {p}', rsb: 'Rashbam on {b} {p}' };
  var SAREF = { SA_OC: 'Shulchan Arukh, Orach Chayim {s}', SA_YD: "Shulchan Arukh, Yoreh De'ah {s}", SA_EH: 'Shulchan Arukh, Even HaEzer {s}', SA_CM: 'Shulchan Arukh, Choshen Mishpat {s}' };
  function tz(btn, pnEl, getPs, onSize) {
    var key = (pnEl && pnEl.getAttribute('data-yk')) || btn.getAttribute('data-yk'); if (!key || !/^mf\./.test(key)) return false;
    if (!isEn()) { // Yiddish: the page's own taytsh, except pieces with nikud / trop (the pasuk itself), which the server refuses unless they are sent as plain letters
      var ps0 = getPs(); if (!ps0.some(function (p) { return /[\u0591-\u05C7]/.test(p.textContent || ''); })) return false;
      run(btn, ps0, key, { en: false, host: pnEl || btn.parentNode, onSize: onSize, stAfter: function () { return btn; }, after: pnEl ? null : function (i) { return ps0[i]; } }); return true;
    }
    var m = /^mf\.([a-z]+?)(p|s)(\d+)\.([A-Za-z_]+)\.(\d+)a$/.exec(key), sef = null;
    if (m) { var k = m[1], u = +m[3], bk = m[4], pr = m[5];
      if (m[2] === 'p' && CHREF[k]) sef = function () { return sefEn(CHREF[k].replace('{b}', bk).replace('{p}', pr), u - 1); };
      else if (m[2] === 's' && k === 'sa' && SAREF[bk]) sef = function () { return sefEn(SAREF[bk].replace('{s}', pr), u - 1); }; }
    var host = pnEl || btn.parentNode, els = getPs();
    run(btn, els, 'mf.zen' + key.slice(3), { en: true, sef: sef, host: host, onSize: onSize, stAfter: function () { return btn; },
      after: pnEl ? null : function (i) { return els[i]; } });
    return true;
  }
  window.YtAll = { decorate: decorate, tz: tz, run: run, code: code };
})();
