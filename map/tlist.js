/* v233 tlist.js — ✈️ flights and 🏨 hotels as a LIST (the user Nov 7 2026 7:48 PM: "like googleflights.com or Expedia ... a list style, not like a map"; 7:49 PM: "in Yiddish").
   Flights (v234, the user Nov 7 2026 8:19 PM "should also be book it for me"): flights from the Travelpayouts / Aviasales Data API through this site's own /api/fl, with NO outside link.
   Their terms tie the prices to their own "Book" link (FAQ: "have a 'Book' button next to each flight variant"), so v234 shows NO price: airline, flight number, times, stops, and when it was seen.
   Each card has "🛎️ בוקט עס פאר מיר" (WhatsApp to Tab), like the hotels.
   No price is ever made up: no price from the source = no price on the card. No Google.
   Hotels: OpenStreetMap (name, kind, stars, area, kosher tag). No free source has hotel prices, so no prices; "book it for me" asks Tab (the user Nov 4: hotels stay inside the app).
   No pictures (tznius): icons only. */
(function () {
  var J = window.JM; if (!J) return;
  var EN = !!window.MAPEN;
  function T(yi, en) { return EN ? en : yi; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ltr(s) { return '<bdi dir="ltr">' + esc(s) + '</bdi>'; }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var WD = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shabbos'] : ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'];
  var MO = EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['יאנואר', 'פעברואר', 'מערץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אויגוסט', 'סעפטעמבער', 'אקטאבער', 'נאוועמבער', 'דעצעמבער'];
  function dayName(s) { var p = s.slice(0, 10).split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); return WD[d.getUTCDay()] + ', ' + p[2] + ' ' + MO[p[1] - 1]; }
  function hm(h, m) { var ap = h < 12 ? 'AM' : 'PM', hh = h % 12 || 12; return hh + ':' + String(m).padStart(2, '0') + ' ' + ap; }
  function durTxt(min) { var h = Math.floor(min / 60), m = min % 60; return EN ? (h ? h + ' h ' : '') + (m ? m + ' min' : '') : (h ? h + ' שעה ' : '') + (m ? m + ' מינוט' : ''); }
  function stopsTxt(n) { return n === 0 ? T('דירעקט', 'Nonstop') : n === 1 ? T('1 סטאפ', '1 stop') : n + ' ' + T('סטאפס', 'stops'); }

  /* ---------- places (Travelpayouts data files: cities + airports, with time zones) ---------- */
  var PL = null, PLp = null;
  function places() { if (PL) return Promise.resolve(PL); if (PLp) return PLp;
    PLp = fetch('./data/tl_places.json?v=233').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var by = {}; j.p.forEach(function (x) { if (!by[x[0]] || x[4] === 'c') by[x[0]] = x; if (x[4] === 'a') by['@' + x[0]] = x; }); PL = { list: j.p, by: by, al: j.al || {}, cn: j.cn || {} }; return PL; });
    PLp.catch(function () { PLp = null; }); return PLp; }
  /* simple Yiddish names for the places people from here fly to most */
  var YI = [['ניו יארק', 'NYC'], ['ברוקלין', 'NYC'], ['וויליאמסבורג', 'NYC'], ['בארא פארק', 'NYC'], ['קרית יואל', 'SWF'], ['מאנסי', 'NYC'], ['לייקוואוד', 'NYC'], ['ניו דזשערזי', 'EWR'], ['ארץ ישראל', 'TLV'], ['תל אביב', 'TLV'], ['ירושלים', 'TLV'], ['לאנדאן', 'LON'], ['אנטווערפן', 'BRU'], ['בריסל', 'BRU'], ['מאנטשעסטער', 'MAN'], ['מאנטרעאל', 'YMQ'], ['טאראנטא', 'YTO'], ['שיקאגא', 'CHI'], ['מיאמי', 'MIA'], ['לאס אנדזשעלעס', 'LAX'], ['באלטימאר', 'BWI'], ['וואשינגטאן', 'WAS'], ['פאריז', 'PAR'], ['ציריך', 'ZRH'], ['וויען', 'VIE'], ['בודאפעשט', 'BUD'], ['פראג', 'PRG'], ['קראקא', 'KRK'], ['ווארשע', 'WAW'], ['קיעוו', 'IEV'], ['מאסקווע', 'MOW'], ['אמסטערדאם', 'AMS'], ['פראנקפורט', 'FRA'], ['מינכען', 'MUC'], ['בערלין', 'BER'], ['ראם', 'ROM'], ['מילאן', 'MIL'], ['אורלאנדא', 'ORL'], ['לאס וועגאס', 'LAS'], ['באסטאן', 'BOS'], ['פילאדעלפיע', 'PHL'], ['קליוולאנד', 'CLE'], ['דעטראיט', 'DTT'], ['ארגענטינע', 'BUE'], ['מעקסיקא', 'MEX'], ['פאנאמא', 'PTY'], ['סאלאניקי', 'SKG'], ['איסטאנבול', 'IST'], ['אטונא', 'ATH'], ['קאזאבלאנקא', 'CAS'], ['דזשאהאנעסבורג', 'JNB']];
  function placeName(code) { var x = PL && PL.by[code]; if (!x) return code; var yi = null; if (!EN) YI.forEach(function (y) { if (!yi && y[1] === code) yi = y[0]; }); return (yi || x[1]) + (x[4] === 'c' && !yi ? '' : ''); }
  function suggest(q) { q = (q || '').trim().toLowerCase(); if (!q || !PL) return []; var out = [], seen = {};
    function add(code, label, sub) { if (seen[code + label]) return; seen[code + label] = 1; out.push({ c: code, l: label, s: sub }); }
    YI.forEach(function (y) { if (y[0].indexOf(q) === 0 || (q.length > 1 && y[0].indexOf(q) > 0) || (window.VS && q.length > 1 && VS.fold(y[0]).indexOf(VS.fold(q)) === 0)) { var x = PL.by[y[1]]; add(y[1], y[0], x ? x[1] + ' · ' + y[1] : y[1]); } });
    var up = q.toUpperCase();
    if (/^[a-z]{3}$/i.test(q) && PL.by[up]) { var x0 = PL.by[up]; add(up, x0[1], (PL.cn[x0[2]] || x0[2]) + ' · ' + up); }
    var c1 = [], c2 = [], q2 = (window.VS && /[\u05d0-\u05ea]/.test(q)) ? VS.other(q) : ''; // v236: a Yiddish name also by its English name (pairs from the app's data)
    PL.list.forEach(function (x) { var n = (x[1] || '').toLowerCase(); if (!n) return; if (n.indexOf(q) === 0 || (q2 && VS.fold(n).indexOf(q2) === 0)) c1.push(x); else if (q.length > 2 && n.indexOf(q) > 0) c2.push(x); });
    c1.concat(c2).sort(function (a, b) { return (a[4] === 'c' ? 0 : 1) - (b[4] === 'c' ? 0 : 1); }).slice(0, 12).forEach(function (x) {
      add(x[0], x[1] + (x[4] === 'c' ? ' ' + T('(אלע עירפארטס)', '(all airports)') : ' ✈'), (PL.cn[x[2]] || x[2]) + ' · ' + x[0]); });
    return out.slice(0, 8); }

  /* ---------- the full-screen page ---------- */
  var CSS = '#tl{position:fixed;inset:0;z-index:4000;background:#f1f3f6;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;font-size:16px;color:#1b1f24;box-sizing:border-box}' +
    '#tl *{box-sizing:border-box}#tl .qtlbar{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:6px;background:#0b3d75;color:#fff;padding:8px 8px}' +
    '#tl .qtlbar b{flex:1;font-size:18px}#tl .qtlx{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:10px;min-width:44px;height:40px;font-size:20px}' +
    '#tl .qtabs{display:flex;gap:6px;padding:8px 8px 0}#tl .qtabs button{flex:1;border:0;border-radius:12px 12px 0 0;padding:10px 4px;font-size:16px;font-weight:700;background:#dfe5ee;color:#334}#tl .qtabs button.on{background:#fff;color:#0b3d75}' +
    '#tl .qsc{background:#fff;margin:0 8px;border-radius:0 0 14px 14px;padding:10px;box-shadow:0 2px 6px rgba(0,0,0,.08)}' +
    '#tl label{display:block;font-size:13px;color:#556;margin:6px 0 2px}#tl input{width:100%;min-width:0;font-size:16px;padding:10px;border:1.5px solid #c9d2de;border-radius:10px;background:#fff;color:#111}' +
    '#tl .qtwo{display:flex;gap:8px}#tl .qtwo>div{flex:1;min-width:0}#tl .qfld{position:relative}#tl .qsug{position:absolute;inset-inline:0;top:100%;z-index:5;background:#fff;border:1px solid #c9d2de;border-radius:10px;box-shadow:0 6px 14px rgba(0,0,0,.15);max-height:260px;overflow-y:auto}' +
    '#tl .qsug button{display:block;width:100%;text-align:start;border:0;border-bottom:1px solid #eef;background:#fff;padding:9px 10px;font-size:15px}#tl .qsug small{display:block;color:#667;font-size:12px}' +
    '#tl .qswap{display:block;margin:4px auto 0;border:1px solid #c9d2de;background:#f6f8fb;border-radius:20px;padding:4px 14px;font-size:15px}' +
    '#tl .qppl{display:flex;align-items:center;gap:8px}#tl .qppl button{width:44px;height:40px;border-radius:10px;border:1.5px solid #c9d2de;background:#f6f8fb;font-size:20px}#tl .qppl span{min-width:30px;text-align:center;font-size:18px;font-weight:700}' +
    '#tl .qck{display:flex;align-items:center;gap:8px;font-size:15px;color:#223;margin:8px 0 0}#tl .qck input{width:22px;height:22px}' +
    '#tl .qgo{display:block;width:100%;margin-top:10px;border:0;border-radius:12px;background:#1a73e8;color:#fff;font-size:18px;font-weight:700;padding:12px}' +
    '#tl .qchips{display:flex;flex-wrap:wrap;gap:6px;padding:10px 8px 2px}#tl .qchips button{border:1.5px solid #b9c4d3;background:#fff;border-radius:18px;padding:6px 11px;font-size:14px;color:#223}#tl .qchips button.on{background:#0b3d75;border-color:#0b3d75;color:#fff}' +
    '#tl .qcnt{padding:6px 12px;color:#445;font-size:14px}#tl .qcard{background:#fff;margin:8px;border-radius:14px;padding:10px 12px;box-shadow:0 1px 4px rgba(0,0,0,.1)}' +
    '#tl .qal{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-size:15px}#tl .qal b{font-size:16px}#tl .qal small{color:#667}' +
    '#tl .qtm{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:8px 0 2px}#tl .qtm .qt{font-size:19px;font-weight:700;white-space:nowrap}#tl .qtm .qt sup{color:#c0392b;font-size:11px}' +
    '#tl .qtm .qln{flex:1;min-width:30px;text-align:center;font-size:12px;color:#556;border-bottom:2px solid #c9d2de;line-height:1.2;padding-bottom:2px}#tl .qap{display:flex;justify-content:space-between;color:#667;font-size:13px}' +
    '#tl .qleg{font-size:13px;color:#0b3d75;font-weight:700;margin-top:8px}#tl .qpr{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap}#tl .qpr b{font-size:22px;color:#137333}#tl .qpr small{color:#667;font-size:12px}' +
    '#tl .qnd{color:#137333;font-weight:700}#tl .qst1{color:#b06000}#tl .qbk{display:block;width:100%;margin-top:8px;border:0;border-radius:12px;background:#0b8043;color:#fff;font-size:17px;font-weight:700;padding:11px;text-align:center;text-decoration:none}' +
    '#tl .qbk2{display:block;width:100%;margin-top:8px;border:1.5px solid #0b3d75;border-radius:12px;background:#fff;color:#0b3d75;font-size:16px;font-weight:700;padding:10px;text-align:center}' +
    '#tl .qnote{margin:8px;padding:10px 12px;border-radius:12px;background:#fff7e0;color:#5a4300;font-size:14px;line-height:1.45}#tl .qsrc{margin:8px 12px 24px;color:#667;font-size:12px;line-height:1.5}' +
    '#tl h3{margin:14px 12px 2px;font-size:16px;color:#0b3d75}#tl .qld{padding:24px;text-align:center;color:#445}#tl .qhic{font-size:26px;width:44px;text-align:center;flex:none}#tl .qhrow{display:flex;gap:10px;align-items:flex-start}#tl .qhrow>div{flex:1;min-width:0}#tl .qhrow>.qhic{flex:none}' +
    '#tl .qhn{font-size:17px;font-weight:700;word-break:break-word}#tl .qhs{color:#556;font-size:14px;margin-top:2px}#tl .qkos{display:inline-block;background:#e6f4ea;color:#137333;border-radius:8px;padding:1px 7px;font-size:13px;font-weight:700}' +
    '#tl .qtwo2{display:flex;gap:8px}#tl .qtwo2>*{flex:1}';
  var S = { tab: 'fl', sort: 'early', f: {}, res: null, ppl: +(localStorage.getItem('tl_ppl') || 1) || 1, h: null, hsort: 'near', hf: {} };
  function page(html) { var el = document.getElementById('tl'); if (!el) { var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'tl'; el.setAttribute('dir', EN ? 'ltr' : 'rtl'); document.body.appendChild(el); el.addEventListener('click', onClick); el.addEventListener('input', onInput);
      try { history.pushState({ tl: 1 }, ''); } catch (e) {} }
    el.innerHTML = html; el.hidden = false; return el; }
  function close() { var el = document.getElementById('tl'); if (el) el.remove(); }
  window.addEventListener('popstate', function () { if (document.getElementById('tl')) close(); });
  function bar(title) { return '<div class="qtlbar"><button type="button" class="qtlx" data-tl="close" aria-label="' + T('צוריק', 'Back') + '">' + (EN ? '‹' : '›') + '</button><b>' + title + '</b></div>' +
    '<div class="qtabs"><button type="button" data-tl="tabfl" class="' + (S.tab === 'fl' ? 'on' : '') + '">✈️ ' + T('פלייטס', 'Flights') + '</button><button type="button" data-tl="tabht" class="' + (S.tab === 'ht' ? 'on' : '') + '">🏨 ' + T('האטעלן', 'Hotels') + '</button></div>'; }

  /* ---------- FLIGHTS ---------- */
  function flForm() { var f = S.form || {}, t0 = new Date(Date.now() + 7 * 864e5), t1 = new Date(Date.now() + 14 * 864e5);
    f.o = f.o || localStorage.getItem('tl_o') || 'NYC'; f.d = f.d || localStorage.getItem('tl_d') || ''; f.d1 = f.d1 || ymd(t0); f.d2 = f.d2 == null ? ymd(t1) : f.d2; f.ow = !!f.ow; S.form = f;
    return '<div class="qsc"><div class="qfld"><label>' + T('פון וואו', 'From') + '</label><input id="tlo" autocomplete="off" dir="auto" value="' + esc(f.o ? placeName(f.o) + ' (' + f.o + ')' : '') + '" placeholder="' + T('למשל: ניו יארק', 'e.g. New York') + '"><div class="qsug" id="tlos" hidden></div></div>' +
      '<button type="button" class="qswap" data-tl="swap">⇅ ' + T('טוישן', 'Swap') + '</button>' +
      '<div class="qfld"><label>' + T('וואוהין', 'To') + '</label><input id="tld" autocomplete="off" dir="auto" value="' + esc(f.d ? placeName(f.d) + ' (' + f.d + ')' : '') + '" placeholder="' + T('למשל: לאנדאן, ארץ ישראל', 'e.g. London') + '"><div class="qsug" id="tlds" hidden></div></div>' +
      '<div class="qtwo"><div><label>' + T('אהין', 'Depart') + '</label><input type="date" id="tld1" value="' + f.d1 + '"></div><div' + (f.ow ? ' hidden' : '') + ' id="tlrw"><label>' + T('צוריק', 'Return') + '</label><input type="date" id="tld2" value="' + (f.d2 || ymd(t1)) + '"></div></div>' +
      '<label class="qck"><input type="checkbox" id="tlow"' + (f.ow ? ' checked' : '') + '> ' + T('נאר אהין (נישט צוריק)', 'One way') + '</label>' +
      '<label>' + T('וויפיל מענטשן', 'Travellers') + '</label><div class="qppl"><button type="button" data-tl="pm">−</button><span id="tlp">' + S.ppl + '</span><button type="button" data-tl="pp">+</button></div>' +
      '<button type="button" class="qgo" data-tl="flgo">🔎 ' + T('זוכן פלייטס', 'Search flights') + '</button></div>'; }
  function flights() { S.tab = 'fl'; places().then(function () { draw(); }).catch(function () { draw(); }); draw(); }
  function draw() { if (S.tab === 'ht') return drawH(); var h = bar('✈️ ' + T('פלייטס', 'Flights')) + flForm() + '<div id="tlres">' + resHtml() + '</div>'; page(h); }
  function chips() { var C = [['fast', T('שנעלסטע', 'Fastest')], ['early', T('פריעסטע', 'Earliest')]], F = [['nd', T('נאר דירעקט', 'Nonstop only')], ['am', T('צופרי', 'Morning')], ['pm', T('נאכמיטאג', 'Afternoon')], ['ev', T('אוונט', 'Evening')], ['nt', T('ביינאכט', 'Night')]];
    return '<div class="qchips">' + C.map(function (c) { return '<button type="button" data-tls="' + c[0] + '" class="' + (S.sort === c[0] ? 'on' : '') + '">' + c[1] + '</button>'; }).join('') +
      F.map(function (c) { return '<button type="button" data-tlf="' + c[0] + '" class="' + (S.f[c[0]] ? 'on' : '') + '">' + (c[0] === 'nd' ? '✈︎ ' : '') + c[1] + '</button>'; }).join('') + '</div>'; }
  function hourOf(s) { var m = /T(\d{2}):(\d{2})/.exec(s || ''); return m ? [+m[1], +m[2]] : [0, 0]; }
  function bucket(h) { return h >= 5 && h < 12 ? 'am' : h >= 12 && h < 17 ? 'pm' : h >= 17 && h < 21 ? 'ev' : 'nt'; }
  function filt(L) { var tb = ['am', 'pm', 'ev', 'nt'].filter(function (k) { return S.f[k]; });
    L = L.filter(function (x) { if (S.f.nd && (x.tr > 0 || (x.rdep && x.rtr > 0))) return false; if (tb.length && tb.indexOf(bucket(hourOf(x.dep)[0])) < 0) return false; return true; });
    var k = S.sort; L.sort(function (a, b) { return k === 'fast' ? (a.dur + a.rdur) - (b.dur + b.rdur) || (a.dep < b.dep ? -1 : 1) : (a.dep < b.dep ? -1 : a.dep > b.dep ? 1 : a.dur - b.dur); }); return L; }
  function arrive(dep, dur, ap) { var t = Date.parse(dep); if (!isFinite(t) || !dur) return null; var a = new Date(t + dur * 60e3), tz = PL && (PL.by['@' + ap] || PL.by[ap] || [])[3];
    try { var p = new Intl.DateTimeFormat('en-US', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(a), o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { h: +o.hour % 24, m: +o.minute, day: o.year + '-' + o.month + '-' + o.day }; } catch (e) { return null; } }
  function legHtml(lab, dep, dur, tr, oa, da) { var hh = hourOf(dep), a = arrive(dep, dur, da), plus = a && a.day > dep.slice(0, 10) ? Math.round((Date.parse(a.day) - Date.parse(dep.slice(0, 10))) / 864e5) : 0;
    return (lab ? '<div class="qleg">' + lab + ' · ' + esc(dayName(dep)) + '</div>' : '<div class="qleg">' + esc(dayName(dep)) + '</div>') +
      '<div class="qtm"><span class="qt">' + ltr(hm(hh[0], hh[1])) + '</span><span class="qln">' + esc(dur ? durTxt(dur) : '') + '<br><span class="' + (tr ? 'qst1' : 'qnd') + '">' + stopsTxt(tr) + '</span></span><span class="qt">' + (a ? ltr(hm(a.h, a.m)) + (plus ? '<sup>' + ltr('+' + plus) + '</sup>' : '') : '—') + '</span></div>' +
      '<div class="qap"><span>' + esc(oa) + '</span><span>' + esc(da) + '</span></div>'; }
  function seenTxt(s) { if (!s) return ''; var p = s.split('-').map(Number); return T('געזען', 'Seen') + ' ' + p[2] + ' ' + MO[p[1] - 1]; }
  function card(x, i, grp) { var aln = (PL && PL.al[x.al]) || x.al;
    var h = '<div class="qcard"><div class="qal"><b dir="auto">' + esc(aln) + '</b><small>' + ltr(x.al + ' ' + x.fn) + '</small></div>';
    h += legHtml(x.rdep ? '🛫 ' + T('אהין', 'Out') : '', x.dep, x.dur, x.tr, x.oa, x.da);
    if (x.rdep) h += legHtml('🛬 ' + T('צוריק', 'Back'), x.rdep, x.rdur, x.rtr, x.da, x.oa);
    h += '<div class="qpr"><small>💲 ' + T('קיין פרייז', 'No price') + (x.rdep ? ' · ' + T('הין און צוריק', 'round trip') : '') + (x.seen ? ' · ' + seenTxt(x.seen) : '') + '</small></div>';
    h += '<button type="button" class="qbk" data-tlfb="' + grp + i + '">🛎️ ' + T('בוקט עס פאר מיר', 'Book it for me') + '</button>';
    return h + '</div>'; }
  /* v234: "book it for me" = a WhatsApp to Tab with the flight's details (no outside booking link, the user Nov 7 2026 8:19 PM) */
  function stopsWord(n) { return !n ? 'דירעקט' : n === 1 ? '1 סטאפ' : n + ' סטאפס'; }
  function flMsg(x) { var f = S.form || {}, m = 'שלום טאב! ביטע בוקט פאר מיר ' + (x ? 'דעם פלי' : 'א פלי') + ':\n' +
      'פון: ' + placeName(f.o) + ' (' + (x && x.oa || f.o) + ') · וואוהין: ' + placeName(f.d) + ' (' + (x && x.da || f.d) + ')\n' +
      'אהין: ' + (x ? x.dep.slice(0, 10) : f.d1) + (x ? (x.rdep ? ' · צוריק: ' + x.rdep.slice(0, 10) : ' · נאר אהין') : (f.ow ? ' · נאר אהין' : ' · צוריק: ' + (f.d2 || ''))) + '\n';
    if (x) { var hh = hourOf(x.dep), aln = (PL && PL.al[x.al]) || x.al;
      m += aln + ' ' + x.al + ' ' + x.fn + ' · ' + hm(hh[0], hh[1]) + ' · ' + stopsWord(x.tr) + (x.dur ? ' · ' + durTxt(x.dur) : '') + '\n';
      if (x.rdep) { var rh = hourOf(x.rdep); m += 'צוריק: ' + hm(rh[0], rh[1]) + ' · ' + stopsWord(x.rtr) + (x.rdur ? ' · ' + durTxt(x.rdur) : '') + '\n'; }
      if (x.seen) m += seenTxt(x.seen) + ' (אין דער ליסט אויף שטעטעלע)\n'; }
    return m + (S.ppl > 1 ? S.ppl + ' מענטשן' : '1 מענטש') + '\nטשעקט די ביליגסטע פרייז און פרעגט מיך פאר\'ן בוקן.'; }
  function flBook(x) { window.open('https://wa.me/12512765320?text=' + encodeURIComponent(flMsg(x)), '_blank', 'noopener'); }
  function resHtml() { var r = S.res; if (!r) return '<div class="qnote">ℹ️ ' + T('שרייבט פון וואו און וואוהין, און דריקט "זוכן".', 'Type from and to, then Search.') + '</div>';
    if (r.loading) return '<div class="qld">⏳ ' + T('זוכט…', 'Searching…') + '</div>';
    if (r.err) return '<div class="qnote">⚠️ ' + esc(r.err) + '</div>' + (S.form && S.form.o && S.form.d && S.form.o !== S.form.d ? '<button type="button" class="qbk2" data-tlfb="x">🛎️ ' + T('בוקט עס פאר מיר', 'Book it for me') + '</button>' : '');
    var L = filt(r.list.slice()), M = filt(r.month.slice()), h = chips(); S.shown = { l: L, m: M.slice(0, 20) };
    h += '<div class="qcnt">' + L.length + ' ' + T('פלייטס אויף', 'flights on') + ' ' + esc(dayName(S.form.d1)) + (r.list.length !== L.length ? ' (' + T('פון', 'of') + ' ' + r.list.length + ')' : '') + '</div>';
    h += L.map(function (x, i) { return card(x, i, 'l'); }).join('');
    if (!L.length) h += '<div class="qnote">' + (r.list.length ? T('קיין פלי פאסט נישט די פילטערס. דריקט נאכאמאל אויף א פילטער כדי אים אויסצומאכן.', 'No flight fits the filters. Tap a filter again to turn it off.') : T('פאר דעם טאג האב איך נישט קיין פלייטס אין דער ליסט. דאס הייסט נישט אז עס פליט נישט: דריקט אונטן "בוקט עס פאר מיר", און טאב וועט זוכן.', 'No flights in the list for this day. That does not mean there is no flight: tap "Book it for me" below and Tab will look.')) + '</div>';
    if (M.length) { h += '<h3>' + T('אנדערע טעג אין דעם חודש', 'Other days this month') + '</h3>' + M.slice(0, 20).map(function (x, i) { return card(x, i, 'm'); }).join(''); }
    h += '<button type="button" class="qbk2" data-tlfb="x">🛎️ ' + T('בוקט עס פאר מיר', 'Book it for me') + ' · ' + T('אן אנדער פלי', 'another flight') + '</button>';
    h += '<div class="qsrc">' + T('מקור', 'Source') + ': Aviasales (Travelpayouts Data API). ' + T('פלייטס וואס מענטשן האבן געזען די לעצטע טעג ("געזען" ווייזט ווען); זיי קענען זיך טוישן. מיר ווייזן נישט קיין פרייז. "בוקט עס פאר מיר" שיקט עס צו טאב; טאב טשעקט די פרייז און פרעגט אייך פאר\'ן בוקן. די צייטן זענען לויט די לאקאלע צייט.', 'Flights that people saw in the last few days ("Seen" shows when); they can change. We show no price. "Book it for me" sends it to Tab; Tab checks the price and asks you before booking. Times are local.') + '</div>';
    return h; }
  function flGo() { var f = S.form; if (!f.o || !f.d) { S.res = { err: T('קלייבט "פון וואו" און "וואוהין" פון דער ליסט.', 'Pick From and To from the list.'), list: [], month: [] }; return redraw(); }
    if (f.o === f.d) { S.res = { err: T('"פון וואו" און "וואוהין" זענען דאס זעלבע.', 'From and To are the same.'), list: [], month: [] }; return redraw(); }
    localStorage.setItem('tl_o', f.o); localStorage.setItem('tl_d', f.d); S.res = { loading: 1 }; redraw();
    var u = '/api/fl?o=' + f.o + '&d=' + f.d + '&d1=' + f.d1 + (f.ow ? '' : '&d2=' + f.d2);
    fetch(u).then(function (r) { return r.json().catch(function () { return { ok: false }; }); }).then(function (j) {
      if (!j || !j.ok) { S.res = { err: j && j.msg === 'no key' ? T('פרייזן-סערטש ארבעט נאך נישט אויף דעם וועבסייט.', 'The price search is not set up on this site yet.') : T('די פרייזן ענטפערן נישט יעצט. פרובירט נאכאמאל אין א מינוט.', 'Prices are not answering now. Try again in a minute.'), list: [], month: [] }; }
      else S.res = { list: j.list || [], month: j.month || [], at: j.at }; redraw(); }).catch(function () { S.res = { err: T('קיין קאנעקשן? פרובירט נאכאמאל.', 'No internet? Try again.'), list: [], month: [] }; redraw(); }); }
  function redraw() { var el = document.getElementById('tlres'); if (el) el.innerHTML = S.tab === 'ht' ? hResHtml() : resHtml(); else draw(); }

  /* ---------- HOTELS ---------- */
  var KIND = { hotel: ['🏨', 'האטעל', 'Hotel'], motel: ['🛏️', 'מאטעל', 'Motel'], guest_house: ['🏠', 'געסט-הויז', 'Guest house'], hostel: ['🛏️', 'האסטעל', 'Hostel'], apartment: ['🏢', 'דירה צו רענטן', 'Apartment'] };
  function hotels(lat, lon, where) { S.tab = 'ht'; var t0 = new Date(Date.now() + 864e5), t1 = new Date(Date.now() + 2 * 864e5);
    S.hform = S.hform || { w: where || '', d1: ymd(t0), d2: ymd(t1), lat: lat, lon: lon };
    if (lat != null && !S.hform.lat) { S.hform.lat = lat; S.hform.lon = lon; }
    drawH(); if (S.hform.lat != null && !S.h) hLoad(S.hform.lat, S.hform.lon); }
  function drawH() { var f = S.hform || {}; var h = bar('🏨 ' + T('האטעלן', 'Hotels')) + '<div class="qsc"><label>' + T('וואו', 'Where') + '</label><input id="thw" dir="auto" value="' + esc(f.w || '') + '" placeholder="' + T('א שטאט אדער א געגנט (ליידיג = נעבן מיר)', 'a city or area (empty = near me)') + '">' +
      '<div class="qtwo"><div><label>' + T('אריין', 'Check in') + '</label><input type="date" id="thd1" value="' + esc(f.d1 || '') + '"></div><div><label>' + T('ארויס', 'Check out') + '</label><input type="date" id="thd2" value="' + esc(f.d2 || '') + '"></div></div>' +
      '<label>' + T('וויפיל מענטשן', 'Guests') + '</label><div class="qppl"><button type="button" data-tl="pm">−</button><span id="tlp">' + S.ppl + '</span><button type="button" data-tl="pp">+</button></div>' +
      '<button type="button" class="qgo" data-tl="htgo">🔎 ' + T('זוכן האטעלן', 'Search hotels') + '</button></div><div id="tlres">' + hResHtml() + '</div>'; page(h); }
  function hChips() { var C = [['near', T('נאענטסטע', 'Nearest')], ['stars', T('מערסטע שטערן', 'Most stars')]], F = [['kos', T('כשר', 'Kosher')], ['s5', '5⭐'], ['s4', '4⭐'], ['s3', '3⭐'], ['hot', T('נאר האטעלן', 'Hotels only')]];
    return '<div class="qchips">' + C.map(function (c) { return '<button type="button" data-ths="' + c[0] + '" class="' + (S.hsort === c[0] ? 'on' : '') + '">' + c[1] + '</button>'; }).join('') + F.map(function (c) { return '<button type="button" data-thf="' + c[0] + '" class="' + (S.hf[c[0]] ? 'on' : '') + '">' + c[1] + '</button>'; }).join('') + '</div>'; }
  function starsOf(x) { return Math.min(5, parseInt(x.stars, 10) || 0); }
  function kosher(x) { var t = x.t || {}; return /^(yes|only)$/.test(t['diet:kosher'] || '') || /kosher|כשר/i.test(t.name || x.n || ''); }
  function hResHtml() { var r = S.h; if (!r) return '<div class="qnote">ℹ️ ' + T('שרייבט א שטאט און דריקט "זוכן", אדער לאזט ליידיג פאר נעבן אייך.', 'Type a city and tap Search, or leave it empty for near you.') + '</div>';
    if (r.loading) return '<div class="qld">⏳ ' + T('זוכט…', 'Searching…') + '</div>'; if (r.err) return '<div class="qnote">⚠️ ' + esc(r.err) + '</div>';
    var ss = ['s5', 's4', 's3'].filter(function (k) { return S.hf[k]; }).map(function (k) { return +k[1]; });
    var L = r.list.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { var x = o.x; if (S.hf.kos && !kosher(x)) return false; if (S.hf.hot && x.k !== 'hotel') return false; if (ss.length && ss.indexOf(starsOf(x)) < 0) return false; return true; });
    L.sort(function (a, b) { return S.hsort === 'stars' ? starsOf(b.x) - starsOf(a.x) || a.x.d - b.x.d : a.x.d - b.x.d; });
    var h = hChips() + '<div class="qcnt">' + L.length + ' ' + T('ערטער צו שלאפן', 'places to stay') + (r.where ? ' · ' + esc(r.where) : '') + '</div>';
    h += L.slice(0, 60).map(function (o) { var x = o.x, K = KIND[x.k] || KIND.hotel, t = x.t || {}, area = [t['addr:street'], t['addr:suburb'] || t['addr:city']].filter(Boolean).join(', ');
      return '<div class="qcard"><div class="qhrow"><div class="qhic">' + K[0] + '</div><div><div class="qhn" dir="auto">' + esc(x.n) + '</div><div class="qhs">' + T(K[1], K[2]) + (starsOf(x) ? ' · ' + '⭐'.repeat(starsOf(x)) : '') + (kosher(x) ? ' · <span class="qkos">' + T('כשר', 'Kosher') + '</span>' : '') + '</div>' +
        (area ? '<div class="qhs" dir="auto">📍 ' + esc(area) + '</div>' : '') + '<div class="qhs">' + (x.d < 1 ? Math.round(x.d * 1000) + ' ' + T('מעטער', 'm') : x.d.toFixed(1) + ' ' + T('ק"מ', 'km')) + ' ' + T('פון', 'from') + ' ' + esc(r.where || T('דא', 'here')) + '</div>' +
        '<div class="qhs">💲 ' + T('קיין פרייז (נישטא קיין אומזיסטע מקור)', 'No price (no free source)') + '</div></div></div>' +
        '<div class="qtwo2"><button type="button" class="qbk2" data-tlhp="' + o.i + '">' + T('מער', 'More') + '</button><button type="button" class="qbk" data-tlhb="' + o.i + '">🛎️ ' + T('בוקט עס פאר מיר', 'Book it for me') + '</button></div></div>'; }).join('');
    if (!L.length) h += '<div class="qnote">' + (r.list.length ? T('קיינס פאסט נישט די פילטערס.', 'Nothing fits the filters.') : T('קיין האטעלן נישט געפונען אויף די מעפ דא.', 'No hotels on the map here.')) + '</div>';
    h += '<div class="qsrc">' + T('מקור', 'Source') + ': © OpenStreetMap contributors (ODbL). ' + T('נעמען, שטערן און "כשר" ווי מענטשן האבן עס אריינגעשריבן אויף OpenStreetMap; נישטא קיין אומזיסטע מקור פאר האטעל-פרייזן, דערפאר ווייזן מיר נישט קיין פרייז. "בוקט עס פאר מיר" שיקט עס צו טאב; טאב טשעקט די פרייז און פרעגט אייך פאר\'ן בוקן.', 'Names, stars and "kosher" as people entered them on OpenStreetMap. There is no free source of hotel prices, so no prices are shown. "Book it for me" sends it to Tab; Tab checks the price and asks you before booking.') + '</div>';
    return h; }
  function hLoad(lat, lon, where) { S.h = { loading: 1 }; redraw(); var B = window.BOXES || {};
    var get = B.nomH ? B.nomH(lat, lon) : Promise.reject(0);
    get.catch(function () { if (!B.ov) throw 0; var q = '[out:json][timeout:25];nwr(around:3500,' + lat.toFixed(5) + ',' + lon.toFixed(5) + ')["tourism"~"^(hotel|motel|guest_house|hostel|apartment)$"]["name"];out center tags 80;';
      return B.ov(q).then(function (j) { return (j.elements || []).map(function (e) { var t = e.tags || {}, la = e.lat != null ? e.lat : e.center && e.center.lat, lo = e.lon != null ? e.lon : e.center && e.center.lon; return la == null ? null : { n: t.name, en: t['name:en'], k: t.tourism, stars: t.stars, t: t, lat: la, lon: lo, id: e.type + '/' + e.id }; }).filter(Boolean); }); })
      .then(function (L) { L.forEach(function (x) { x.d = km(lat, lon, x.lat, x.lon); }); S.h = { list: L, where: where || (S.hform && S.hform.w) || '' }; if (B.HT) { B.HT.list = L; B.HT.where = S.h.where; } redraw(); })
      .catch(function () { S.h = { err: T('די האטעל-ליסט ענטפערט נישט יעצט. פרובירט נאכאמאל אין א מינוט.', 'The hotel list is not answering now. Try again in a minute.') }; redraw(); }); }
  function htGo() { var f = S.hform, w = (f.w || '').trim(); if (!w) { (J.getPos ? J.getPos() : Promise.reject(0)).then(function (p) { hLoad(p.lat, p.lon, ''); }, function () { var c = J.eng && J.eng.center(); if (c) hLoad(c.lat, c.lng, ''); else hLoad(40.7081, -73.9571, T('וויליאמסבורג', 'Williamsburg')); }); return; }
    S.h = { loading: 1 }; redraw();
    fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=en&q=' + encodeURIComponent(w)).then(function (r) { return r.json(); }).then(function (a) {
      if (!a || !a[0]) { S.h = { err: T('דעם ארט האב איך נישט געפונען. פרובירט אויף ענגליש (למשל: London).', 'Place not found. Try in English (e.g. London).') }; return redraw(); }
      setTimeout(function () { hLoad(+a[0].lat, +a[0].lon, w); }, 1100); /* Nominatim's rule: max 1 request a second */ }).catch(function () { S.h = { err: T('קיין ענטפער. פרובירט נאכאמאל.', 'No answer. Try again.') }; redraw(); }); }

  /* ---------- events ---------- */
  function pickSug(inp, box, key) { var L = suggest(inp.value); box.hidden = !L.length; box.innerHTML = L.map(function (s) { return '<button type="button" data-tlpick="' + key + '" data-c="' + s.c + '" data-l="' + esc(s.l) + '">' + esc(s.l) + '<small>' + esc(s.s) + '</small></button>'; }).join(''); }
  function onInput(e) { var id = e.target.id;
    if (id === 'tlo' || id === 'tld') { var k = id === 'tlo' ? 'o' : 'd'; S.form[k] = ''; var m = /\(([A-Z]{3})\)\s*$/.exec(e.target.value); if (m) S.form[k] = m[1]; places().then(function () { pickSug(e.target, document.getElementById(id + 's'), k); }); }
    else if (id === 'tld1') S.form.d1 = e.target.value; else if (id === 'tld2') S.form.d2 = e.target.value;
    else if (id === 'thw') S.hform.w = e.target.value; else if (id === 'thd1') S.hform.d1 = e.target.value; else if (id === 'thd2') S.hform.d2 = e.target.value; }
  function onClick(e) { var b = e.target.closest('button,a,input'); if (!b) return; var d = b.dataset || {};
    if (b.id === 'tlow') { S.form.ow = b.checked; var rw = document.getElementById('tlrw'); if (rw) rw.hidden = b.checked; return; }
    if (d.tlpick) { S.form[d.tlpick] = d.c; var inp = document.getElementById(d.tlpick === 'o' ? 'tlo' : 'tld'); inp.value = d.l + ' (' + d.c + ')'; b.parentNode.hidden = true; return; }
    if (d.tlfb != null) { if (d.tlfb === 'x') return flBook(null); var g = S.shown && S.shown[d.tlfb[0]], fx = g && g[+d.tlfb.slice(1)]; if (fx) flBook(fx); return; }
    if (d.tls) { S.sort = d.tls; return redraw(); } if (d.tlf) { S.f[d.tlf] = !S.f[d.tlf]; return redraw(); }
    if (d.ths) { S.hsort = d.ths; return redraw(); } if (d.thf) { S.hf[d.thf] = !S.hf[d.thf]; return redraw(); }
    if (d.tlhp != null && window.BOXES && BOXES.hotelPage) { close(); BOXES.hotelPage(+d.tlhp); return; }
    if (d.tlhb != null) { var x = S.h && S.h.list[+d.tlhb]; if (!x) return; var f = S.hform || {}, t = x.t || {}, addr = [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', ');
      window.open('https://wa.me/12512765320?text=' + encodeURIComponent('שלום טאב! ביטע בוקט פאר מיר: ' + x.n + (addr ? ' (' + addr + ')' : '') + (S.h.where ? ', ' + S.h.where : '') + '. https://www.openstreetmap.org/' + x.id + '\nאריין: ' + (f.d1 || '') + ' · ארויס: ' + (f.d2 || '') + '\n' + S.ppl + ' מענטשן\nטשעקט די ביליגסטע פרייז און פרעגט מיך פאר\'ן בוקן.'), '_blank', 'noopener'); return; }
    var a = d.tl; if (!a) return;
    if (a === 'close') { if (history.state && history.state.tl) history.back(); else close(); }
    else if (a === 'tabfl') { S.tab = 'fl'; flights(); } else if (a === 'tabht') { S.tab = 'ht'; if (!S.hform) { var c = J.eng && J.eng.center(); return hotels(c ? c.lat : null, c ? c.lng : null, ''); } drawH(); }
    else if (a === 'swap') { var t2 = S.form.o; S.form.o = S.form.d; S.form.d = t2; draw(); }
    else if (a === 'pm' || a === 'pp') { S.ppl = Math.max(1, Math.min(9, S.ppl + (a === 'pp' ? 1 : -1))); localStorage.setItem('tl_ppl', S.ppl); var sp = document.getElementById('tlp'); if (sp) sp.textContent = S.ppl; }
    else if (a === 'flgo') flGo(); else if (a === 'htgo') htGo(); }
  window.TLIST = { flights: flights, hotels: hotels, close: close, _S: S };
})();
