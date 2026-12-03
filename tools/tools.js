/* שטעטל · "מער" tools module — window.ShtetlTools.route(parts, ctx). Owns /tools/tools.js + /tools/tools.css only. */
(function () {
  'use strict';
  let C = null; // the latest ctx from app.js
  const L = (y, e) => (C ? C.L(y, e) : y);
  const E = (s) => (C ? C.esc(s == null ? '' : String(s)) : String(s == null ? '' : s));
  const st = { get: (k, d) => (C ? C.store.get(k, d) : d), set: (k, v) => C && C.store.set(k, v) };
  const DAY = 864e5;
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dd = (a, b) => Math.round((b - a) / DAY);
  const nik = (s) => String(s || '').replace(/[\u0591-\u05C7]/g, '');
  const ptz = () => { try { const p = C.zman().place; return (p && p.tz) || undefined; } catch (e) { return undefined; } };
  const hm = (ms) => { try { const s = new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ptz() }); return '\u2066' + (C.lang === 'en' ? s : s.replace(/\s?[AP]M$/, '')) + '\u2069'; } catch (e) { return ''; } };
  const civil = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
  const WD = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'];
  const wd = (d) => L(WD[d.getDay()], d.toLocaleDateString('en-US', { weekday: 'long' }));
  const inDays = (n) => n === 0 ? L('היינט', 'today') : n === 1 ? L('מארגן', 'tomorrow') : L(`אין ${n} טעג`, `in ${n} days`);

  // ---------- Hebrew calendar (device's own calendar engine, works offline) ----------
  const HF = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  const hcache = new Map();
  function heb(d) {
    const k = ymd(d); if (hcache.has(k)) return hcache.get(k);
    const p = HF.formatToParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
    const v = { d: +p.find((x) => x.type === 'day').value, m: p.find((x) => x.type === 'month').value, y: +p.find((x) => x.type === 'year').value };
    hcache.set(k, v); return v;
  }
  const MONTHS = [['Tishri', 'תשרי', 'Tishrei'], ['Heshvan', 'חשון', 'Cheshvan'], ['Kislev', 'כסלו', 'Kislev'], ['Tevet', 'טבת', 'Teves'], ['Shevat', 'שבט', 'Shvat'], ['Adar', 'אדר', 'Adar'], ['Adar I', 'אדר א׳', 'Adar I'], ['Adar II', 'אדר ב׳', 'Adar II'], ['Nisan', 'ניסן', 'Nissan'], ['Iyar', 'אייר', 'Iyar'], ['Sivan', 'סיון', 'Sivan'], ['Tamuz', 'תמוז', 'Tammuz'], ['Av', 'אב', 'Av'], ['Elul', 'אלול', 'Elul']];
  const mName = (m) => { const x = MONTHS.find((z) => z[0] === m); return x ? L(x[1], x[2]) : m; };
  function gem(n) {
    const U = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], H = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
    const r = n % 100; let s = H[Math.floor(n / 100) % 10] + (r === 15 ? 'טו' : r === 16 ? 'טז' : T[Math.floor(r / 10)] + U[r % 10]);
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }
  const hebStr = (h, noYear) => C.lang === 'en' ? `${h.d} ${mName(h.m)}${noYear ? '' : ' ' + h.y}` : `${gem(h.d)} ${mName(h.m)}${noYear ? '' : ' ' + gem(h.y % 1000)}`;
  // map "month|day" → first civil date from today on (≈ 13 months ahead)
  let hmapDay = '', hmap = null;
  function hebMap() {
    const t = today0(); if (hmapDay === ymd(t) && hmap) return hmap;
    hmap = new Map(); for (let i = 0; i < 400; i++) { const d = addD(t, i); const h = heb(d); const k = h.m + '|' + h.d; if (!hmap.has(k)) hmap.set(k, d); }
    hmapDay = ymd(t); return hmap;
  }
  function nextHeb(m, d) {
    const mp = hebMap(); const tries = [[m, d]];
    if (m === 'Adar') tries.push(['Adar I', d], ['Adar II', d]);
    if (m === 'Adar I' || m === 'Adar II') tries.push(['Adar', d]);
    for (const [mm, x] of tries) { const r = mp.get(mm + '|' + x); if (r) return r; }
    if (d === 30) return nextHeb(m === 'Adar I' ? 'Adar II' : m, 29) && addD(nextHeb(m === 'Adar I' ? 'Adar II' : m, 29), 1);
    return null;
  }
  function findBack(m, d, max) { const t = today0(); for (let i = 0; i < (max || 400); i++) { const x = addD(t, -i); const h = heb(x); if (h.m === m && h.d === d) return x; } return null; }

  // ---------- hebcal (events, parsha, daf) — cached per day ----------
  let hc = null, hcP = null;
  function hcLoad() {
    const t = ymd(today0());
    if (!hc) hc = st.get('hc', null);
    if (hc && hc.day === t) return Promise.resolve(hc);
    if (hcP) return hcP;
    const end = ymd(addD(today0(), 220));
    hcP = fetch(`https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&mod=off&nx=on&ss=on&mf=on&c=off&geo=none&i=off&s=on&o=on&start=${t}&end=${end}`)
      .then((r) => r.json()).then((j) => { hc = { day: t, items: (j.items || []).map((i) => ({ t: i.title, d: i.date.slice(0, 10), c: i.category, s: i.subcat || '', h: i.hebrew || '' })) }; st.set('hc', hc); hcP = null; return hc; })
      .catch(() => { hcP = null; return hc; });
    return hcP;
  }
  const hcItems = () => (hc && hc.items) || [];
  const evName = (i) => L(nik(i.h) || i.t, i.t);
  const isYT = (i) => i.c === 'holiday' && !/^Erev /.test(i.t) && (i.s === 'major' || /Chanukah|Purim|Lag BaOmer|Tu BiShvat/.test(i.t)) && !/Shushan|Chol ha|CH''M|day [2-8]|: [2-8] Candles|Rosh Hashana II|II$/.test(i.t);
  function nextYT() {
    const t = ymd(today0()); const seen = new Set();
    for (const i of hcItems()) { if (i.d < t || !isYT(i)) continue; const base = i.t.replace(/:.*$/, '').replace(/ [IV]+$/, '').replace(/ \d.*$/, ''); if (seen.has(base)) continue; seen.add(base); const nm = L(nik(i.h).replace(/:.*$/, '').replace(/ [א-ת]׳$/, '').trim(), base); return { n: nm, days: dd(today0(), parseYmd(i.d)), d: i.d }; }
    return null;
  }
  const parsha = () => { const t = ymd(today0()); const p = hcItems().find((i) => i.c === 'parashat' && i.d >= t); return p ? { n: L(nik(p.h), p.t), d: p.d } : null; };
  const dafToday = () => null; /*ndy*/ const dafToday0 = () => { const t = ymd(today0()); const p = hcItems().find((i) => i.c === 'dafyomi' && i.d === t); return p ? L(nik(p.h), p.t) : null; };
  function cdText(y) { if (!y) return ''; return y.days === 0 ? L(`היינט איז ${y.n}`, `${y.n} is today`) : y.days === 1 ? L(`מארגן איז ${y.n}`, `${y.n} is tomorrow`) : L(`נאך ${y.days} טעג ביז ${y.n}`, `${y.days} days until ${y.n}`); }

  // ---------- notifications while the app is open ----------
  const timers = {};
  function arm(key, at, title, body, url) {
    clearTimeout(timers[key]); delete timers[key];
    const ms = at - Date.now(); if (!(ms > 0) || ms > 26 * 3600e3) return;
    timers[key] = setTimeout(() => { delete timers[key]; try { C.notify(title, body, url); } catch (e) {} try { if (document.visibilityState === 'visible') C.toast('🔔 ' + title + (body ? ' — ' + body : '')); } catch (e) {} }, ms);
  }
  function disarm(prefix) { Object.keys(timers).forEach((k) => { if (k.startsWith(prefix)) { clearTimeout(timers[k]); delete timers[k]; } }); }
  const permOK = () => 'Notification' in window && Notification.permission === 'granted';

  // ---------- zmanim reminders ----------
  const candleMin = () => { try { const v = JSON.parse(localStorage.getItem('kh_candlemin')); return v || 15; } catch (e) { return 15; } };
  const ZR = [
    ['sofZmanShmaMGA', 'סוף זמן קריאת שמע — מג״א', 'Latest Shema — Magen Avraham'],
    ['sofZmanShma', 'סוף זמן קריאת שמע — גר״א', 'Latest Shema — GRA'],
    ['sofZmanTfillaMGA', 'סוף זמן תפלה — מג״א', 'Latest Shacharis — Magen Avraham'],
    ['sofZmanTfilla', 'סוף זמן תפלה — גר״א', 'Latest Shacharis — GRA'],
    ['chatzot', 'חצות היום', 'Chatzos'],
    ['minchaKetana', 'מנחה קטנה', 'Mincha ketana'],
    ['sunset', 'שקיעה', 'Shkia (sunset)'],
    ['candles', 'הדלקת נרות (פרייטאג)', 'Candle lighting (Friday)'],
  ];
  function zTime(k) {
    const z = C.zman(); const t = z && z.times; if (!t) return null;
    if (k === 'candles') { if (new Date().getDay() !== 5 || !t.sunset) return null; return Date.parse(t.sunset) - candleMin() * 60000; }
    return t[k] ? Date.parse(t[k]) : null;
  }
  function armZ() {
    disarm('z_'); const cfg = st.get('zrem', { on: {}, min: 10 }); const min = cfg.min || 10;
    for (const z of ZR) { if (!cfg.on[z[0]]) continue; const at = zTime(z[0]); if (!at) continue; arm('z_' + z[0], at - min * 60000, '⏰ ' + L(z[1], z[2]), L(`אין ${min} מינוט · ${hm(at)}`, `in ${min} minutes · ${hm(at)}`), '/#/zman'); }
    const om = st.get('omerRem', false); if (om) armOmer();
  }
  // re-arm after midnight (new day's zmanim)
  let midT = null;
  function armMidnight() { clearTimeout(midT); const n = addD(today0(), 1).getTime() + 5 * 60000; midT = setTimeout(async () => { try { await C.zman().load(); } catch (e) {} armAll(); }, n - Date.now()); }

  // ---------- yahrzeits ----------
  const yzList = () => st.get('yz', []);
  function yzNext(y) { const d = nextHeb(y.m, y.d); return d ? { date: d, days: dd(today0(), d) } : null; }
  function yzSorted() { return yzList().map((y) => ({ ...y, nx: yzNext(y) })).sort((a, b) => (a.nx ? a.nx.days : 999) - (b.nx ? b.nx.days : 999)); }
  function yzCheck() {
    const sent = st.get('yzsent', {}); const now = new Date();
    for (const y of yzSorted()) {
      if (!y.nx || y.nx.days > 1) continue;
      const key = y.id + '|' + ymd(y.nx.date);
      const title = L(`🕯 יארצייט: ${y.n}`, `🕯 Yahrzeit: ${y.n}`);
      const body = y.nx.days === 0 ? L('היינט', 'today') : L('היינט ביינאכט הייבט זיך אן (מארגן)', 'begins tonight (tomorrow)') + ' · ' + hebStr({ d: y.d, m: y.m, y: heb(y.nx.date).y }, true);
      if (y.nx.days === 1) {
        const eve = new Date(now); eve.setHours(17, 0, 0, 0);
        if (now >= eve) { if (!sent[key]) { sent[key] = 1; C.notify(title, body, '/#/t/yz'); } } else arm('yz_' + y.id, eve.getTime(), title, body, '/#/t/yz');
      } else if (!sent[key] && y.nx.days === 0 && !sent[key + 'd']) { sent[key + 'd'] = 1; C.notify(title, body, '/#/t/yz'); }
    }
    st.set('yzsent', sent);
  }
  function yzBanner() {
    const s = yzSorted().filter((y) => y.nx && y.nx.days <= 1); if (!s.length) return '';
    return s.map((y) => `<button class="tl-banner" data-tl-go="t/yz"><span class="ic">🕯</span><span><b>${E(y.n)}</b><small>${y.nx.days === 0 ? L('יארצייט היינט', 'Yahrzeit today') : L('יארצייט מארגן — הייבט זיך אן היינט ביינאכט', 'Yahrzeit tomorrow — begins tonight')} · ${E(hebStr({ d: y.d, m: y.m, y: heb(y.nx.date).y }, true))}</small></span></button>`).join('');
  }

  // ---------- learning tracker ----------
  const LDEF = [
    /*ndy daf tracker item*/
    { id: 'teh', yi: 'תהלים', en: 'Tehillim', ic: '📜' },
    { id: 'chu', yi: 'חומש — שנים מקרא', en: 'Chumash — shnayim mikra', ic: '📖' },
    { id: 'mb', yi: 'משנה ברורה', en: 'Mishna Berura', ic: '📗' },
  ];
  const TEH_M = [[1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59], [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103], [104, 105], [106, 107], [108, 112], [113, 118], ['119:1', '119:96'], ['119:97', '119:176'], [120, 134], [135, 139], [140, 144], [145, 150]];
  const TEH_W = [[1, 29], [30, 50], [51, 72], [73, 89], [90, 106], [107, 119], [120, 150]];
  const TEH_B = [[1, 41], [42, 72], [73, 89], [90, 106], [107, 150]];
  const chap = (x) => (typeof x === 'number' ? (C.lang === 'en' ? x : gem(x).replace(/[״׳]/g, '')) : (C.lang === 'en' ? x : 'קיט:' + gem(+x.split(':')[1]).replace(/[״׳]/g, '')));
  function tehToday() {
    const mode = st.get('tehmode', 'm'); const t = today0();
    if (mode === 'w') { const r = TEH_W[t.getDay()]; return L(`היינט (${WD[t.getDay()]}): ${chap(r[0])}–${chap(r[1])}`, `Today: ${r[0]}–${r[1]}`); }
    if (mode === 'b') { const b = st.get('tehbook', 0); const r = TEH_B[b]; return L(`ספר ${gem(b + 1).replace(/[״׳]/g, '')}: ${chap(r[0])}–${chap(r[1])}`, `Book ${b + 1}: ${r[0]}–${r[1]}`); }
    const h = heb(t); let r = TEH_M[h.d - 1]; let extra = '';
    if (h.d === 29 && heb(addD(t, 1)).d === 1) extra = L(' + ', ' + ') + `${chap(145)}–${chap(150)}`;
    return L(`${gem(h.d)} ${mName(h.m)}: ${chap(r[0])}–${chap(r[1])}`, `${h.d} ${mName(h.m)}: ${r[0]}–${r[1]}`) + extra;
  }
  const AL = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'];
  function lItems() { const custom = st.get('lcustom', []); return LDEF.concat(custom.map((c) => ({ id: c.id, yi: c.n, en: c.n, ic: '✏️', custom: 1 }))); }
  function lSub(it) {
    if (it.id === 'daf') return dafToday() || L('דף יומי', 'Daf Yomi');
    if (it.id === 'teh') return tehToday();
    if (it.id === 'chu') { const p = parsha(); return (p ? p.n : '') + ' · ' + L('היינט: ' + AL[today0().getDay()], 'today: aliyah ' + (today0().getDay() + 1)); }
    const pl = st.get('lplace', {})[it.id]; return pl || '';
  }
  const lDone = () => st.get('ldone', {});
  function streak(id) {
    const s = new Set(lDone()[id] || []); let d = today0(); if (!s.has(ymd(d))) d = addD(d, -1); let n = 0;
    while (s.has(ymd(d))) { n++; d = addD(d, -1); } return n;
  }
  const bestStreak = () => Math.max(0, ...lItems().map((i) => streak(i.id)));

  // ---------- short tefilos (from the app's own siddur files, same origin) ----------
  const TEF = [
    { id: 'bentshen', yi: 'ברכת המזון', en: 'Birkas Hamazon', ic: '🍞', f: 'bentshen', p: [1] },
    { id: 'meeinshalosh', yi: 'ברכה אחרונה מעין שלש', en: 'Al Hamichya', ic: '🍇', f: 'brachos', p: [0] },
    { id: 'nefashos', yi: 'בורא נפשות', en: 'Borei Nefashos', ic: '💧', f: 'brachos', p: [4] },
    { id: 'derech', yi: 'תפילת הדרך', en: 'Tefilas Haderech', ic: '🚗', f: 'brachos', p: [20, 21] },
    { id: 'asheryatzar', yi: 'אשר יצר', en: 'Asher Yatzar', ic: '🤲', f: 'shachris', p: [5], pick: (arr) => arr.filter((x) => x.includes('יָצַר אֶת הָאָדָם')) },
    { id: 'birchos', yi: 'ברכות השחר', en: 'Birchos Hashachar', ic: '🌅', f: 'shachris', p: [5, 6, 7] },
    { id: 'ksm', yi: 'קריאת שמע על המטה', en: 'Krias Shema al hamita', ic: '🛏', f: 'shema', p: [0] },
  ];
  const sidCache = {};
  async function sid(f) { if (!sidCache[f]) sidCache[f] = fetch('/siddur/' + f + '.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete sidCache[f]; throw e; }); return sidCache[f]; }
  const clean = (h) => String(h).replace(/<(?!\/?(b|small|br)\b)[^>]*>/gi, '').replace(/<(b|small|br)\b[^>]*>/gi, '<$1>');
  async function tefText(t) {
    const k = 'tef_' + t.id; const c = st.get(k, null); if (c && c.v === 2) return c.h;
    const j = await sid(t.f); let html = '';
    // v239 (the user Nov 8 3:50 PM voice: "by the Torah, it should also be all seforim") — the page title already names the tefilla — leading header lines that only repeat it ("ברכה אחרונה", "תְּפִלַת הַדֶּרֶךְ") are not shown again
    const tn = (s) => String(s).replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '').replace(/[^א-ת]/g, '').replace(/[יו]/g, ''); const tt = tn(t.yi);
    const rep = (x) => { const s = tn(x); const pl = String(x).replace(/<[^>]+>/g, '').trim(); return s.length > 1 && pl.length < 40 && (tt.includes(s) || s.includes(tt) || tn(j.parts[t.p[0]] ? j.parts[t.p[0]].t : '') === s); };
    t.p.forEach((pi, n) => { const part = j.parts[pi]; if (!part) return; let arr = part.p; if (t.pick) arr = t.pick(arr); if (n === 0) { let q = 0; while (q < 2 && arr.length > 1 && rep(arr[0])) { arr = arr.slice(1); q++; } } if ((t.p.length > 1 || n > 0) && !(n === 0 && rep(part.t))) html += `<div class="sh">${E(part.t)}</div>`; html += arr.map((x) => `<p>${clean(x)}</p>`).join(''); });
    st.set(k, { v: 2, h: html }); return html;
  }

  // ---------- sefiras haomer ----------
  function omerState() {
    const t = today0(); const h = heb(t);
    const inSeason = (h.m === 'Nisan' && h.d >= 15) || h.m === 'Iyar' || (h.m === 'Sivan' && h.d <= 5);
    if (inSeason) { const c15 = findBack('Nisan', 15, 60); const n = dd(c15, t) + 1; return { on: true, tonight: n <= 49 ? n : 0, last: n - 1 }; }
    const c15 = nextHeb('Nisan', 15); return { on: false, until: c15 ? dd(t, c15) : null };
  }
  let omerLines = null;
  async function omerText() {
    if (omerLines) return omerLines; const j = await sid('maariv'); const part = j.parts.find((p) => p.t.includes('ספירת')); const p = part.p;
    const days = {}; let firstDay = -1, lastDay = -1;
    p.forEach((x, i) => { const m = x.match(/<br>\s*(\d+)\.\s/); if (m) { days[+m[1]] = x.replace(/^<small>[^<]*<\/small><br>/, '').replace(/^\s*\d+\.\s*/, ''); if (firstDay < 0) firstDay = i; lastDay = i; } });
    omerLines = { pre: p.slice(1, firstDay).filter((x) => !/^<small>/.test(x) || true), days, post: p.slice(lastDay + 1) }; return omerLines;
  }
  function tzeis() { const z = C.zman(); const t = z && z.times; if (!t) return null; const v = t.tzeit7083deg || t.tzeit85deg || t.tzeit42min; return v ? Date.parse(v) : null; }
  function armOmer() { disarm('om_'); const s = omerState(); const tz = tzeis(); if (!s.on || !s.tonight || !tz) return; arm('om_t', tz, L('🌙 ספירת העומר', '🌙 Sefiras Haomer'), L(`היינט ביינאכט: ${gem(s.tonight)} לעומר`, `Tonight: day ${s.tonight}`), '/#/t/omer'); }

  // ---------- notes ----------
  const notes = () => st.get('notes', []);

  // ================= pages =================
  const wrap = (h) => `<div class="tl">${h}</div>`;
  function setV(h) { C.view.innerHTML = wrap(h); }
  function tile(go, ic, tint, n, sub, id) { return `<button class="tl-tile" data-tl-go="${go}" style="--tint:${tint}"><span class="tl-ti">${ic}</span><b>${n}</b><small${id ? ` id="${id}"` : ''}>${sub}</small></button>`; }

  function pHome() {
    C.setHead(L('מער', 'More'));
    const t = today0(); const h = heb(t);
    const ny = yzSorted().find((y) => y.nx); const stk = bestStreak(); const om = omerState(); const zc = Object.values(st.get('zrem', { on: {} }).on || {}).filter(Boolean).length; const nn = notes().length;
    const p = parsha(); const y = nextYT();
    setV(`${yzBanner()}
      <div class="tl-today"><div><b class="tl-hd">${E(hebStr(h))}</b><small>${E(wd(t))} · ${E(civil(t))}${p ? ' · ' + E(p.n) : ''}</small></div>${y ? `<span class="tl-cd">${E(cdText(y))}</span>` : ''}</div>
      <div class="tl-grid">
        ${tile('t/luach', '📅', '#cfe0ff', L('לוח חודש', 'Month calendar'), E(y ? cdText(y) : L('יום טוב, ראש חודש, תעניתים', 'Yom Tov, Rosh Chodesh, fasts')), 'tl-sub-luach')}
        ${tile('t/zmanim', '⏰', '#c9f2ea', L('זמנים', 'Zmanim'), (() => { try { const r = zRows(C.zman().times).find((x) => x.at > Date.now()); return r ? E(r.n) + ' ' + hm(r.at) : L('היינטיגע זמנים', "Today's zmanim"); } catch (e) { return ''; } })())}
        ${tile('t/yz', '🕯️', '#ffe3b8', L('יארצייטן', 'Yahrzeits'), ny ? E(ny.n) + ' · ' + E(inDays(ny.nx.days)) : L('צדיקים היינט · אייערע אייגענע', 'Tzaddikim today · your own'))/*v304yz*/}
        ${tile('t/learn', '📖', '#d8f3dc', L('מיין לערנען', 'My learning'), stk ? `🔥 ${stk} ${L('טעג נאכאנאנד', 'days in a row')}` : L('תהלים, חומש, משנה ברורה…', 'Tehillim, Chumash, Mishna Berura…'))}
        ${tile('siddur', '🙏', '#f3dcf7', L('תפילה ›', 'Tefillah ›'), L('קורצע תפילות, ספירה און סידור זענען יעצט אין די תפילה קעסטל', 'Short tefillos, sefira & siddur are now in the Tefillah box'))}
        ${tile('t/zrem', '🔔', '#ffd9d9', L('זמנים רימיינדערס', 'Zmanim reminders'), zc ? L(`${zc} אנגעשטעלט`, `${zc} on`) : L('א נאטיפיקעישן פאר סוף זמן', 'A heads-up before the zman'))}
        ${tile('t/notes', '📝', '#fff1b8', L('נאטיצן', 'Notes'), nn ? L(`${nn} נאטיצן`, `${nn} notes`) : L('שרייבט אייך אן', 'Write yourself a note'))}
      </div>`);
    if (!hc || hc.day !== ymd(t)) hcLoad().then(() => { if (cur === 'home') pHome(); });
  }

  // ================= v5 luach: month grid like "לוח עברי" + full-screen day sheet =================
  const lmCache = {}; const lmP = {};
  const cMin = () => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/candlemin$/.test(k)) { const v = +JSON.parse(localStorage.getItem(k)); if (v > 0 && v < 60) return v; } } } catch (e) {} return 15; };
  const plc = () => { try { return C.zman().place || null; } catch (e) { return null; } };
  const BAD = /Chag HaBanot|Sigd|Yom HaAliyah|Yom HaAtzma|Yom HaZikaron|Yom Yerushalayim|Yom HaShoah|Herzl|Jabotinsky|Ben-Gurion|Rabin|Family Day|Hebrew Language|Leil Selichot/;
  function monthGrid(y, m) { const first = new Date(y, m, 1); const start = addD(first, -first.getDay()); const last = new Date(y, m + 1, 0); const end = addD(last, 6 - last.getDay()); return { first, last, start, end }; }
  function lmLoad(y, m) {
    const key = y + '-' + pad(m + 1); const p = plc(); const pk = key + (p ? '|' + p.lat + ',' + p.lon : '');
    if (lmCache[pk]) return Promise.resolve(lmCache[pk]);
    const s = st.get('lm', {}); if (s[pk] && s[pk].at > Date.now() - 3 * DAY) { lmCache[pk] = s[pk]; return Promise.resolve(s[pk]); }
    if (lmP[pk]) return lmP[pk];
    const g = monthGrid(y, m);
    const geo = p && p.lat != null ? `geo=pos&latitude=${p.lat}&longitude=${p.lon}&tzid=${encodeURIComponent(p.tz || 'America/New_York')}&c=on&b=${cMin()}&m=72` : 'geo=none&c=off';
    lmP[pk] = fetch(`https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&mod=off&nx=on&ss=on&mf=on&i=off&s=on&leyning=off&${geo}&start=${ymd(g.start)}&end=${ymd(g.end)}`)
      .then((r) => r.json()).then((j) => {
        const v = { at: Date.now(), items: (j.items || []).filter((i) => !BAD.test(i.title) && i.subcat !== 'modern').map((i) => ({ t: i.title, d: i.date.slice(0, 10), tm: i.date.length > 10 ? i.date : '', c: i.category, s: i.subcat || '', h: nik(i.hebrew || '') })) };
        lmCache[pk] = v; const s2 = st.get('lm', {}); const ks = Object.keys(s2); if (ks.length > 8) delete s2[ks[0]]; s2[pk] = v; st.set('lm', s2); delete lmP[pk]; return v;
      }).catch(() => { delete lmP[pk]; return null; });
    return lmP[pk];
  }
  const tmOf = (iso) => { const m = /T(\d\d):(\d\d)/.exec(iso || ''); if (!m) return ''; let h = +m[1]; const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + m[2] + (C.lang === 'en' ? ap : ''); };
  function cellLabels(items) { // short coloured labels for a grid cell
    const out = []; const seen = new Set();
    const add = (cls, yi, en) => { const k = cls + yi; if (seen.has(k)) return; seen.add(k); out.push(`<i class="${cls}">${E(L(yi, en))}</i>`); };
    for (const i of items) {
      if (i.c === 'holiday') {
        if (/Chanukah/.test(i.t)) { const n = /: (\d)/.exec(i.t); const d8 = /8th Day/.test(i.t); add('ch', d8 ? 'זאת חנוכה' : 'חנוכה ' + (n ? gem(+n[1]) : ''), d8 ? 'Chanukah 8' : 'Chanukah ' + (n ? n[1] : '')); continue; }
        const cls = i.s === 'fast' ? 'fa' : i.s === 'shabbat' ? 'ss' : i.s === 'major' ? 'yt' : 'mi';
        add(cls, i.h.replace(/ תשפ.*$/, '').replace(/^ערב /, 'ערב ').trim(), i.t.replace(/ \d{4}$/, ''));
      } else if (i.c === 'roshchodesh') add('rc', 'ר״ח', 'R"Ch');
      else if (i.c === 'mevarchim') add('mv', 'מברכים', 'Mevarchim');
    }
    return out.join('');
  }
  let lmY = null, lmM = null, lmData = null;
  function lmHead(y, m) {
    const g = monthGrid(y, m); const a = heb(g.first), b = heb(g.last);
    const hm2 = a.m === b.m ? mName(a.m) : mName(a.m) + '-' + mName(b.m);
    const yr = C.lang === 'en' ? b.y : "ה'" + gem(b.y % 1000).replace('׳', '');
    return { civ: new Date(y, m, 1).toLocaleDateString(C.lang === 'en' ? 'en-US' : 'en-US', { month: 'long', year: 'numeric' }), heb: hm2 + ' ' + yr };
  }
  function gridHTML(y, m, data) {
    const g = monthGrid(y, m); const t0 = ymd(today0()); const by = {};
    (data ? data.items : []).forEach((i) => { (by[i.d] = by[i.d] || []).push(i); });
    const WH = C.lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['זונ׳', 'מאנ׳', 'דינ׳', 'מיט׳', 'דאנ׳', 'פרייט׳', 'שבת'];
    let h = `<div class="lu-wk">${WH.map((w, i) => `<span${i === 6 ? ' class="sh"' : ''}>${w}</span>`).join('')}</div><div class="lu-g${C.lang === 'en' ? ' en' : ''}">`;
    for (let d = new Date(g.start); d <= g.end; d = addD(d, 1)) {
      const k = ymd(d); const hx = heb(d); const it = by[k] || []; const other = d.getMonth() !== m;
      const par = it.find((i) => i.c === 'parashat'); const cnd = it.find((i) => i.c === 'candles');
      const yt = it.some((i) => i.c === 'holiday' && i.s === 'major' && !/Chanukah|Erev/.test(i.t));
      const cls = ['lu-c', d.getDay() === 6 ? 'sh' : '', other ? 'ot' : '', k === t0 ? 'td' : '', yt ? 'yt' : ''].join(' ');
      h += `<button class="${cls}" data-lu-day="${k}"><span class="lu-n">${d.getDate()}</span>${par ? `<span class="lu-p">${E(L(par.h.replace(/^פרשת /, ''), par.t.replace(/^Parashat /, '')))}</span>` : ''}<span class="lu-l">${cellLabels(it)}${cnd ? `<i class="cn">🕯${E(tmOf(cnd.tm).replace(/[ap]m$/, ''))}</i>` : ''}</span><b class="lu-h">${C.lang === 'en' ? hx.d : E(gem(hx.d).replace(/[׳״]/g, ''))}</b></button>`;
    }
    return h + '</div>';
  }
  function drawGrid() {
    const box = C.view.querySelector('#lu-cal'); if (!box) return;
    const hd = lmHead(lmY, lmM);
    box.querySelector('.lu-civ').textContent = hd.civ; box.querySelector('.lu-hm').textContent = hd.heb;
    const cur0 = lmY + '-' + lmM;
    box.querySelector('.lu-body').innerHTML = gridHTML(lmY, lmM, lmData);
    if (!lmData) lmLoad(lmY, lmM).then((v) => { if (v && cur === 'luach' && cur0 === lmY + '-' + lmM) { lmData = v; box.querySelector('.lu-body').innerHTML = gridHTML(lmY, lmM, lmData); } });
  }
  function lmMove(n) { let m = lmM + n, y = lmY; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } lmY = y; lmM = m; lmData = null; const k = y + '-' + pad(m + 1); const p = plc(); const pk = k + (p ? '|' + p.lat + ',' + p.lon : ''); if (lmCache[pk]) lmData = lmCache[pk]; drawGrid(); lmLoad(y, m + 1 > 11 ? 0 : m + 1); }
  function pLuach(dayKey) {
    C.setHead(L('לוח', 'Calendar'));
    const t = today0(); const h = heb(t);
    if (lmY == null || dayKey) { const b = dayKey ? parseYmd(dayKey) : t; if (lmY == null || dayKey) { lmY = b.getFullYear(); lmM = b.getMonth(); } }
    const p0 = plc(); const pk = lmY + '-' + pad(lmM + 1) + (p0 ? '|' + p0.lat + ',' + p0.lon : ''); lmData = lmCache[pk] || null;
    const hd = lmHead(lmY, lmM);
    const below = luachBelow(t, h);
    setV(`<div id="lu-cal" class="lu"><div class="lu-top"><button class="lu-ar" data-lu-mv="-1" aria-label="prev">‹</button><div class="lu-tt"><b class="lu-civ">${E(hd.civ)}</b><span class="lu-hm">${E(hd.heb)}</span></div><button class="lu-ar" data-lu-mv="1" aria-label="next">›</button></div><div class="lu-body"></div><div class="lu-btm"><button class="lu-tdb" data-lu-today>${L('היינט', 'Today')} · ${E(hebStr(h))}</button></div></div>${below}`);
    drawGrid();
    const box = C.view.querySelector('#lu-cal'); let sx = null, sy = null;
    box.addEventListener('touchstart', (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (sx == null) return; const p = e.changedTouches[0]; const dx = p.clientX - sx, dy = p.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) lmMove(dx < 0 ? 1 : -1); }, { passive: true });
    if (!hc || hc.day !== ymd(t)) hcLoad().then((x) => { if (cur.startsWith('luach') && x) { const el = C.view.querySelector('#lu-below'); if (el) el.outerHTML = luachBelow(today0(), heb(today0())); } });
    if (dayKey) openSheet(dayKey); else closeSheet(true);
  }
  function luachBelow(t, h) {
    if (!hc || hc.day !== ymd(t)) return `<div id="lu-below"><div class="skel"></div></div>`;
    const p = parsha(); const daf = dafToday(); const y = nextYT();
    const h2 = heb(t); let endD = t; let mCount = 0; let lastM = h2.m;
    for (let i = 1; i < 70; i++) { const x = addD(t, i); const hx = heb(x); if (hx.m !== lastM) { mCount++; lastM = hx.m; } if (mCount >= 2) break; endD = x; }
    const end = ymd(endD); const t0 = ymd(t);
    const ev = hcItems().filter((i) => i.d >= t0 && i.d <= end && !BAD.test(i.t) && (i.c === 'holiday' || i.c === 'roshchodesh' || i.c === 'mevarchim' || i.c === 'parashat'));
    const byDay = {}; ev.forEach((i) => { (byDay[i.d] = byDay[i.d] || []).push(i); });
    let curM = ''; const rows = Object.keys(byDay).sort().map((d) => {
      const dt = parseYmd(d); const hx = heb(dt); let head = '';
      if (hx.m !== curM) { curM = hx.m; head = `<div class="tl-mh">${E(mName(hx.m))} ${C.lang === 'en' ? hx.y : E(gem(hx.y % 1000))}</div>`; }
      const items = byDay[d]; const big = items.some((i) => i.c === 'holiday' && (i.s === 'major' || i.s === 'fast') || i.c === 'roshchodesh');
      const icon = items.some((i) => i.s === 'fast') ? '🍂' : items.some((i) => i.c === 'roshchodesh') ? '🌒' : items.some((i) => /Chanukah/.test(i.t)) ? '🕎' : items.some((i) => i.c === 'holiday') ? '✨' : items.some((i) => i.c === 'parashat') ? '📜' : '•';
      return head + `<div class="tl-ev${big ? ' big' : ''}${d === t0 ? ' now' : ''}" data-lu-day="${d}"><span class="tl-evd"><b>${C.lang === 'en' ? hx.d : E(gem(hx.d))}</b><small>${E(wd(dt).slice(0, C.lang === 'en' ? 3 : 9))}<br>${E(dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</small></span><span class="tl-evt">${icon} ${items.map((i) => E(evName(i))).join(' · ')}</span><span class="tl-evn">${E(inDays(dd(t, dt)))}</span></div>`;
    }).join('');
    return `<div id="lu-below">${y ? `<div class="tl-count"><span class="n">${y.days}</span><span>${y.days === 0 ? E(L('היינט איז', 'Today is')) + ' ' + E(y.n) : E(L(`טעג ביז ${y.n}`, `days until ${y.n}`))}</span></div>` : ''}
      <div class="tl-card"><div class="tl-kv"><span>${L('פרשת השבוע', 'Parsha of the week')}</span><b>${E(p ? p.n : '—')}</b></div>${''/*ndy kv*/}<div class="tl-kv"><span>${L('ספירת העומר', 'Omer')}</span><b>${(() => { const o = omerState(); return o.on && o.tonight ? L(`היינט ביינאכט ${gem(o.tonight)}`, `tonight ${o.tonight}`) : o.until != null ? E(inDays(o.until)) : '—'; })()}</b></div></div>
      <h3 class="tl-h">${L('יום טוב, ראש חודש, תעניתים', 'Yom Tov, Rosh Chodesh, fasts')}</h3>
      <div class="tl-card tl-evs">${rows || `<div class="empty">—</div>`}</div>
      <p class="tl-foot">${L('חוץ לארץ. לוח פון Hebcal.', 'Diaspora. Calendar from Hebcal.')}</p></div>`;
  }
  // ---- zmanim for any date (hebcal zmanim API, the app's place) ----
  const zdCache = {};
  function zDay(k) {
    const p = plc(); if (!p || p.lat == null) return Promise.resolve(null);
    if (k === ymd(today0())) { const z = C.zman(); if (z && z.times) return Promise.resolve(z.times); }
    const ck = k + '|' + p.lat + ',' + p.lon; if (zdCache[ck]) return zdCache[ck];
    zdCache[ck] = fetch(`https://www.hebcal.com/zmanim?cfg=json&latitude=${p.lat}&longitude=${p.lon}&tzid=${encodeURIComponent(p.tz || 'America/New_York')}&date=${k}`).then((r) => r.json()).then((j) => { const t = j.times || null; if (t && t.sunrise && !t.alos72) t.alos72 = new Date(Date.parse(t.sunrise) - 72 * 60000).toISOString(); return t; }).catch(() => { delete zdCache[ck]; return null; });
    return zdCache[ck];
  }
  const ZS = { alos72: ['עלות השחר', 'Alos hashachar', '72 מינוט', '72 min'], misheyakir: ['טלית און תפילין', 'Tallis & tefillin', 'משיכיר', 'Misheyakir'], sunrise: ['הנץ החמה', 'Netz', 'זון אויפגאנג', 'Sunrise'], sofZmanShmaMGA: ['סוף זמן ק״ש', 'Latest Shema', 'מג״א', 'MGA'], sofZmanTfillaMGA: ['סוף זמן תפילה', 'Latest Shacharis', 'מג״א', 'MGA'], chatzot: ['חצות', 'Chatzos', 'מיטאג', 'Midday'], minchaGedola: ['מנחה גדולה', 'Mincha gedola', '', ''], minchaKetana: ['מנחה קטנה', 'Mincha ketana', '', ''], plagHaMincha: ['פלג המנחה', 'Plag hamincha', '', ''], sunset: ['שקיעה', 'Shkia', 'זון אונטערגאנג', 'Sunset'], tzeit85deg: ['צאת הכוכבים', 'Tzais', '8.5°', '8.5°'], tzeit72min: ['רבינו תם', 'Rabbeinu Tam', '72 מינוט', '72 min'] };
  function zRows(times) { // [{k, n, sub, at, gra}]
    if (!times) return []; let list = []; try { list = C.zman().list || []; } catch (e) {}
    if (!list.length) list = Object.keys(ZS).map((k) => [k]);
    return list.map((z) => { const k = z[0]; const at = times[k] ? Date.parse(times[k]) : null; if (!at) return null; const s = ZS[k]; const gra = z[3] && times[z[3]] ? Date.parse(times[z[3]]) : null; return { k, n: s ? L(s[0], s[1]) : L(z[1], z[2]), sub: s ? L(s[2], s[3]) : '', at, gra }; }).filter(Boolean);
  }
  let sheetEl = null, sheetKey = null, sheetFromIn = false;
  function closeSheet(silent) { if (sheetEl) { sheetEl.remove(); sheetEl = null; sheetKey = null; document.documentElement.classList.remove('lu-noscroll'); } }
  function openSheet(k) {
    sheetKey = k; const d = parseYmd(k); const hx = heb(d);
    if (!sheetEl) { sheetEl = document.createElement('div'); sheetEl.className = 'lu-sheet'; document.body.appendChild(sheetEl); document.documentElement.classList.add('lu-noscroll'); sheetEl.addEventListener('click', sheetMyClick);
      sheetEl.addEventListener('click', (e) => { if (e.target.closest('[data-lu-x]')) { if (sheetFromIn) history.back(); else C.go('t/luach'); return; } const n = e.target.closest('[data-lu-dn]'); if (n) { const nk = ymd(addD(parseYmd(sheetKey), +n.dataset.luDn)); sheetFromIn = true; location.replace('#/t/luach/' + nk); } });
      let sx = null, sy = null; sheetEl.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true }); sheetEl.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { const fw = C.lang === 'en' ? dx < 0 : dx > 0; const nk = ymd(addD(parseYmd(sheetKey), fw ? 1 : -1)); location.replace('#/t/luach/' + nk); } }, { passive: true }); }
    sheetEl.setAttribute('dir', C.lang === 'en' ? 'ltr' : 'rtl'); sheetEl.classList.toggle('lu-dark', lxDark()); sheetEl.classList.toggle('lx-lt', !lxDark());
    const civ = d.toLocaleDateString('en-US', { weekday: C.lang === 'en' ? 'long' : undefined, month: 'long', day: 'numeric', year: 'numeric' });
    sheetEl.innerHTML = `<div class="lu-sh-top"><button class="lu-x" data-lu-x aria-label="close">✕</button><button class="lu-ar" data-lu-dn="-1">‹</button><button class="lu-ar" data-lu-dn="1">›</button></div>
      <div class="lu-sh-hero${k === ymd(today0()) ? ' td' : ''}"><small>${E(wd(d))}${k === ymd(today0()) ? ' · ' + L('היינט', 'today') : ''}</small><b class="lu-sh-hd">${E(hebStr(hx))}</b><span>${E(civ)}</span></div>
      <div id="lu-sh-my"></div>
      <div class="lu-sh-ev" id="lu-sh-ev"><div class="skel"></div></div>
      <h3 class="lu-sh-h">${L('זמנים', 'Zmanim')} <small>${E((plc() || {}).n || '')}</small></h3><div class="lu-sh-z" id="lu-sh-z"><div class="skel"></div></div>`;
    sheetEl.scrollTop = 0;
    const kk = k; drawMy(k);
    lmLoad(d.getFullYear(), d.getMonth()).then((v) => {
      if (sheetKey !== kk || !sheetEl) return; const box = sheetEl.querySelector('#lu-sh-ev'); const it = v ? v.items.filter((i) => i.d === kk) : [];
      const icon = (i) => i.c === 'parashat' ? '📜' : i.c === 'candles' ? '🕯' : i.c === 'havdalah' ? '🍷' : i.c === 'dafyomi' ? '📖' : i.c === 'roshchodesh' ? '🌒' : i.c === 'mevarchim' ? '🌙' : i.s === 'fast' || /Fast/.test(i.t) ? '🍂' : /Chanukah/.test(i.t) ? '🕎' : i.c === 'zmanim' ? '⏱' : '✨';
      const ord = { parashat: 0, holiday: 1, roshchodesh: 2, mevarchim: 3, candles: 4, havdalah: 5, zmanim: 6 }; /*ndy*/
      const rows = it.filter((i) => ord[i.c] != null && !(i.c === 'zmanim' && i.s !== 'fast')).sort((a, b) => ord[a.c] - ord[b.c]).map((i) => {
        const nm = i.c === 'candles' ? L('הדלקת נרות', 'Candle lighting') : i.c === 'havdalah' ? (d.getDay() === 6 ? L('מוצאי שבת (ר״ת)', 'Motzei Shabbos (R"T)') : L('מוצאי יום טוב (ר״ת)', 'Motzei Yom Tov (R"T)')) : i.c === 'dafyomi' ? L('דף יומי: ', 'Daf Yomi: ') + L(i.h.replace(' דף', ''), i.t) : L(i.h || i.t, i.t.replace(/: \d+:\d+.*$/, ''));
        const tm = (i.c === 'candles' || i.c === 'havdalah' || i.c === 'zmanim') ? tmOf(i.tm) : '';
        return `<div class="lu-row c-${i.c}${i.s ? ' s-' + i.s : ''}"><span class="ic">${icon(i)}</span><span class="nm">${E(nm)}</span>${tm ? `<b class="tm">\u2066${E(tm)}\u2069</b>` : ''}</div>`;
      }).join('');
      box.innerHTML = rows || `<div class="lu-row"><span class="ic">📅</span><span class="nm">${L('א נארמאלער טאג', 'A regular day')}</span></div>`;
    });
    zDay(k).then((times) => {
      if (sheetKey !== kk || !sheetEl) return; const box = sheetEl.querySelector('#lu-sh-z'); const rs = zRows(times);
      box.innerHTML = rs.length ? rs.map((r) => `<div class="lu-row"><span class="nm">${E(r.n)}${r.sub ? ` <small>${E(r.sub)}</small>` : ''}</span>${r.gra ? `<small class="gra">${L('גר״א', 'GRA')} ${hm(r.gra)}</small>` : ''}<b class="tm">${hm(r.at)}</b></div>`).join('') : `<div class="empty">${L('📍 קלייבט אן ארט אין סעטינגס', '📍 Choose a place in Settings')}</div>`;
    });
  }

  // ================= v5 zmanim page — styled like the Zman app =================
  let zmDay = 0, zmTick = null;
  function pZmanim() {
    C.setHead(L('זמנים', 'Zmanim'));
    const d = addD(today0(), zmDay); const k = ymd(d); const hx = heb(d); const p = plc() || {};
    const isT = zmDay === 0;
    setV(`<div class="zm${document.body.classList.contains('dark') ? ' zm-dark' : ''}">
      <div class="zm-loc">📍 <b>${E(L(p.n || '', p.e || p.n || ''))}</b></div>
      <div class="zm-date"><button class="zm-ar" data-zm-dn="-1">‹</button><div class="zm-dt"><b>${E(hebStr(hx))}</b><small>${E(wd(d))} · ${E(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}</small><span class="zm-chips" id="zm-chips"></span></div><button class="zm-ar" data-zm-dn="1">›</button></div>
      ${isT ? '' : `<button class="zm-back" data-zm-dn="0">${L('↩ צוריק צו היינט', '↩ Back to today')}</button>`}
      <div id="zm-next"></div>
      <div id="zm-tl"></div>
      <div id="zm-shab"></div>
      <div id="zm-list"><div class="skel"></div><div class="skel"></div></div>
      <p class="tl-foot">${L('זמנים פון Hebcal, לויט דעם ארט אין סעטינגס. עלות 72 מינוט, ר״ת 72 מינוט.', 'Zmanim from Hebcal for the place in Settings. Alos 72 min, R"T 72 min.')}</p></div>`);
    lmLoad(d.getFullYear(), d.getMonth()).then((v) => {
      if (cur !== 'zmanim' || !v) return; const el = C.view.querySelector('#zm-chips'); const it = v.items.filter((i) => i.d === k);
      const ch = []; const par = it.find((i) => i.c === 'parashat'); if (par) ch.push(L(par.h, par.t));
      it.filter((i) => i.c === 'holiday' || i.c === 'roshchodesh').forEach((i) => ch.push(L(i.h, i.t)));
      if (el) el.innerHTML = ch.slice(0, 3).map((c) => `<i>${E(c)}</i>`).join('');
      // the coming Friday's candles + motzei Shabbos
      const fri = addD(d, (5 - d.getDay() + 7) % 7); const fk = ymd(fri); const sk = ymd(addD(fri, 1));
      const go2 = (v2) => { if (cur !== 'zmanim') return; const all = (v2 ? v2.items : []).concat(v.items); const cn = all.find((i) => i.c === 'candles' && i.d === fk); const hv = all.find((i) => i.c === 'havdalah' && i.d === sk); const box = C.view.querySelector('#zm-shab'); if (box && (cn || hv)) box.innerHTML = `<div class="zm-h">${d.getDay() === 6 ? L('שבת קודש', 'Shabbos') : d.getDay() === 5 ? L('ערב שבת', 'Erev Shabbos') : L('דעם שבת', 'This Shabbos')}</div><div class="zm-shab">${cn ? `<div><span>🕯 ${L('הדלקת נרות', 'Candle lighting')}</span><b>\u2066${E(tmOf(cn.tm))}\u2069</b><small>${E(L(wd(fri), wd(fri)))} · ${E(civil(fri))}</small></div>` : ''}${hv ? `<div><span>🍷 ${L('מוצאי שבת', 'Motzei Shabbos')}</span><b>\u2066${E(tmOf(hv.tm))}\u2069</b><small>${L('ר״ת 72 מינוט', 'R"T 72 min')}</small></div>` : ''}</div>`; };
      if (fri.getMonth() !== d.getMonth() || addD(fri, 1).getMonth() !== d.getMonth()) lmLoad(addD(fri, 1).getFullYear(), addD(fri, 1).getMonth()).then(go2); else go2(null);
    });
    zDay(k).then((times) => {
      if (cur !== 'zmanim') return; const rs = zRows(times); const box = C.view.querySelector('#zm-list');
      if (!rs.length) { box.innerHTML = `<div class="empty">${L('📶 קען נישט לאדן די זמנים', '📶 Could not load zmanim')}</div>`; return; }
      const draw = () => {
        if (cur !== 'zmanim' || !C.view.querySelector('.zm')) { clearInterval(zmTick); zmTick = null; return; }
        const now = Date.now(); const ni = isT ? rs.findIndex((r) => r.at > now) : -1; const nx = ni >= 0 ? rs[ni] : null;
        const nb = C.view.querySelector('#zm-next');
        if (isT && nx) {
          const prevAt = ni > 0 ? rs[ni - 1].at : (times.sunrise ? Date.parse(times.sunrise) - 3 * 3600e3 : now - 3600e3);
          const pct = Math.max(0, Math.min(100, ((now - prevAt) / (nx.at - prevAt)) * 100));
          const left = Math.max(0, Math.round((nx.at - now) / 1000)); const hh = Math.floor(left / 3600), mm = Math.floor((left % 3600) / 60), ss = left % 60;
          const cd = (hh ? hh + ':' + pad(mm) : mm) + ':' + pad(ss);
          nb.innerHTML = `<div class="zm-next"><small>${L('דער קומענדיגער זמן', 'Next zman')}</small><b class="zm-nn">${E(nx.n)}${nx.sub ? ` <span>${E(nx.sub)}</span>` : ''}</b><div class="zm-nt">${hm(nx.at)}</div><div class="zm-cd">${L('נאך', 'in')} <b>\u2066${cd}\u2069</b></div><div class="zm-bar"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
        } else nb.innerHTML = isT ? `<div class="zm-next done"><small>${L('היינט', 'Today')}</small><b class="zm-nn">${L('אלע זמנים פון היינט זענען שוין פארביי', "All of today's zmanim have passed")}</b><button class="zm-back" data-zm-dn="1">${L('זעט מארגן ›', 'See tomorrow ›')}</button></div>` : '';
        // day timeline: alos → tzeis
        const a = rs[0].at, b = rs[rs.length - 1].at; const tl = C.view.querySelector('#zm-tl');
        const marks = rs.filter((r) => ['sunrise', 'chatzot', 'sunset'].includes(r.k)).map((r) => `<i class="mk" style="inset-inline-start:${(((r.at - a) / (b - a)) * 100).toFixed(1)}%"><s></s><em>${E(r.n)}</em></i>`).join('');
        const np = isT && now > a && now < b ? `<i class="now" style="inset-inline-start:${(((now - a) / (b - a)) * 100).toFixed(1)}%"></i>` : '';
        const fill = isT ? Math.max(0, Math.min(100, ((now - a) / (b - a)) * 100)) : 0;
        tl.innerHTML = `<div class="zm-tl"><div class="zm-tlb"><i class="fill" style="width:${fill.toFixed(1)}%"></i>${marks}${np}</div><div class="zm-tle"><span>${hm(a)}</span><span>${hm(b)}</span></div></div>`;
        const row = (r, past) => `<div class="zm-row${past ? ' past' : ''}${r === nx ? ' nx' : ''}"><span class="zm-rn"><b>${E(r.n)}</b>${r.sub || r.gra ? `<small>${E(r.sub)}${r.gra ? ` · ${L('גר״א', 'GRA')} ${hm(r.gra)}` : ''}</small>` : ''}</span><span class="zm-rt">${hm(r.at)}${past ? '<i>✓</i>' : ''}</span></div>`;
        const up = isT ? rs.filter((r) => r.at > now) : rs; const past = isT ? rs.filter((r) => r.at <= now) : [];
        box.innerHTML = (up.length ? `<div class="zm-h">${isT ? L('קומענדיגע זמנים', 'Upcoming') : L('זמנים', 'Zmanim')}</div><div class="zm-card">${up.map((r) => row(r, false)).join('')}</div>` : '') + (past.length ? `<div class="zm-h">${L('שוין פארביי', 'Passed')}</div><div class="zm-card">${past.map((r) => row(r, true)).join('')}</div>` : '');
      };
      draw(); clearInterval(zmTick); zmTick = isT ? setInterval(() => { const nb = C.view.querySelector('.zm-cd b'); if (!nb || cur !== 'zmanim') { clearInterval(zmTick); zmTick = null; return; } const nx = rs.find((r) => r.at > Date.now()); if (!nx) return draw(); const left = Math.max(0, Math.round((nx.at - Date.now()) / 1000)); if (left === 0) return draw(); const hh = Math.floor(left / 3600), mm = Math.floor((left % 3600) / 60), ss = left % 60; nb.textContent = '\u2066' + (hh ? hh + ':' + pad(mm) : mm) + ':' + pad(ss) + '\u2069'; if (ss === 0) draw(); }, 1000) : null;
    });
  }

  /*v304yz*/ function yzTabs(t) { if (!document.getElementById('tzyz-css')) { const c = document.createElement('link'); c.id = 'tzyz-css'; c.rel = 'stylesheet'; c.href = '/tools/tzyz.css?v=' + (typeof APPV !== 'undefined' ? APPV : ''); document.head.appendChild(c); } return `<div class="tl-seg tz-tabs">${[['tz', '🕯️', 'היינט', 'Today'], ['up', '📅', 'קומענדיגע', 'Upcoming'], ['q', '🔍', 'זוכן', 'Search'], ['mine', '👤', 'מיינע', 'Mine']].map((x) => `<button data-tl-yzt="${x[0]}" aria-pressed="${t === x[0]}"><span>${x[1]}</span><span>${L(x[2], x[3])}</span></button>`).join('')}</div>`; }
  /*v304yz*/ let tzP = null;
  /*v304yz*/ function tzLoad(which) { const el = document.getElementById('tzyz'); if (!el) return; const v = (typeof APPV !== 'undefined' ? APPV : ''); if (!tzP) tzP = new Promise((res, rej) => { if (window.TzYz) return res(); const s = document.createElement('script'); s.src = '/tools/tzyz.js?v=' + v; s.onload = res; s.onerror = () => { tzP = null; rej(); }; document.head.appendChild(s); }); tzP.then(() => { if (el.isConnected) window.TzYz.render(el, { C, L, E, st, heb, gem, today0, addD, wd, civil, hm, go: (t) => { st.set('yztab', t); pYz(); } }, which); }).catch(() => { if (el.isConnected) el.innerHTML = `<div class="empty">${L('עס האט זיך נישט געלאדן — פרובירט נאכאמאל', 'Did not load — try again')}</div>`; }); }
  function pYz() {
    C.setHead(L('יארצייטן', 'Yahrzeits'));
    /*v304yz*/ const yzt = st.get('yztab', 'tz'); if (yzt !== 'mine') { setV(`${yzBanner()}${yzTabs(yzt)}<div id="tzyz"></div>`); tzLoad(yzt); return; }
    const s = yzSorted();
    const rows = s.map((y) => `<button class="tl-row" data-tl-go="t/yz/${y.id}"><span class="tl-ri">🕯️</span><span class="tl-rt"><b>${E(y.n)}</b><small>${E(hebStr({ d: y.d, m: y.m, y: 0 }, true))}${y.nx ? ' · ' + E(wd(y.nx.date)) + ' ' + E(civil(y.nx.date)) : ''}</small></span><span class="tl-pill${y.nx && y.nx.days <= 1 ? ' hot' : ''}">${y.nx ? E(inDays(y.nx.days)) : '?'}</span></button>`).join('');
    setV(`${yzBanner()}${yzTabs('mine')}<button class="tl-btn pri wide" data-tl-go="t/yz/new">＋ ${L('צולייגן א יארצייט', 'Add a yahrzeit')}</button>
      <div class="tl-list">${rows || `<div class="empty">${L('נאך קיין יארצייטן נישטא. לייגט צו א נאמען מיט די אידישע דעיט — מ׳וועט אייך רימיינדן יעדעס יאר.', 'No yahrzeits yet. Add a name with the Hebrew date — it will remind you every year.')}</div>`}</div>
      <p class="tl-foot">${L('א יארצייט הייבט זיך אן ביינאכט פארדעם. א נאטיפיקעישן קומט דעם אוונט פארדעם (ווען שטעטעלע איז אפן), און עס ווייזט זיך אויף די היים סקרין.', 'A yahrzeit begins the night before. A reminder comes that evening (while Shtetl is open), and a banner shows on the More page.')}</p>`);
  }
  function pYzEdit(id) {
    const y = id === 'new' ? null : yzList().find((x) => x.id === id);
    C.setHead(y ? L('טוישן יארצייט', 'Edit yahrzeit') : L('נייער יארצייט', 'New yahrzeit'));
    const ms = MONTHS.filter((m) => m[0] !== 'Adar I' || true).map((m) => `<option value="${m[0]}"${y && y.m === m[0] ? ' selected' : ''}>${E(L(m[1], m[2]))}</option>`).join('');
    const ds = Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}"${y && y.d === i + 1 ? ' selected' : ''}>${C.lang === 'en' ? i + 1 : gem(i + 1)}</option>`).join('');
    setV(`<div class="tl-card tl-form" data-tl-yzid="${y ? y.id : ''}">
      <label>${L('נאמען', 'Name')}<input class="tl-in" id="tl-yzn" maxlength="80" value="${y ? E(y.n) : ''}" placeholder="${L('למשל: ר׳ משה בן ר׳ אברהם ז״ל', "e.g. R' Moshe ben R' Avraham z\"l")}"></label>
      <div class="tl-two"><label>${L('טאג', 'Day')}<select class="tl-in" id="tl-yzd">${ds}</select></label><label>${L('חודש', 'Month')}<select class="tl-in" id="tl-yzm">${ms}</select></label></div>
      <details class="tl-det"><summary>${L('אדער: רעכנט אויס פון אן ענגלישע דעיט', 'Or: work it out from an English date')}</summary>
        <div class="tl-two"><input class="tl-in" type="date" id="tl-yzc"><label class="tl-chk"><input type="checkbox" id="tl-yzs"> ${L('נאך שקיעה', 'after sunset')}</label></div>
        <button class="tl-btn" data-tl-act="yzconv">${L('אויסרעכענען', 'Convert')}</button><small id="tl-yzcv" class="tl-note"></small></details>
      <div class="tl-note" id="tl-yzprev"></div>
      <div class="tl-acts"><button class="tl-btn pri" data-tl-act="yzsave">${L('אפהיטן', 'Save')}</button>${y ? `<button class="tl-btn del" data-tl-act="yzdel">${L('אויסמעקן', 'Delete')}</button>` : ''}<button class="tl-btn" data-tl-go="t/yz">${L('צוריק', 'Back')}</button></div></div>`);
    yzPrev();
  }
  function yzPrev() { const d = +document.getElementById('tl-yzd').value, m = document.getElementById('tl-yzm').value; const nx = nextHeb(m, d); const el = document.getElementById('tl-yzprev'); if (el) el.textContent = nx ? L(`קומענדיג: ${wd(nx)} ${civil(nx)} (${inDays(dd(today0(), nx))}) — הייבט זיך אן ביינאכט פארדעם`, `Next: ${wd(nx)} ${civil(nx)} (${inDays(dd(today0(), nx))}) — begins the night before`) : ''; }

  // ---- learning ----
  function cal30(id) {
    const s = new Set(lDone()[id] || []); const t = today0(); let h = '';
    for (let i = 29; i >= 0; i--) { const d = addD(t, -i); h += `<i class="${s.has(ymd(d)) ? 'on' : ''}${i === 0 ? ' td' : ''}" title="${ymd(d)}">${d.getDate()}</i>`; }
    return `<div class="tl-cal">${h}</div>`;
  }
  function pLearn() {
    C.setHead(L('מיין לערנען', 'My learning'));
    if (!hc || hc.day !== ymd(today0())) hcLoad().then(() => { if (cur === 'learn') pLearn(); });
    const done = lDone(); const t = ymd(today0()); const pl = st.get('lplace', {}); const tm = st.get('tehmode', 'm');
    const cards = lItems().map((it) => {
      const isDone = (done[it.id] || []).includes(t); const sk = streak(it.id);
      return `<div class="tl-card tl-lc${isDone ? ' done' : ''}"><div class="tl-lh"><span class="tl-ri">${it.ic}</span><span class="tl-rt"><b>${E(L(it.yi, it.en))}</b><small>${E(lSub(it))}</small></span><span class="tl-fire">${sk ? `🔥 ${sk}` : ''}</span></div>
        ${it.id === 'teh' ? `<div class="tl-seg">${[['m', 'לויט׳ן חודש', 'By month'], ['w', 'לויט די וואך', 'By week'], ['b', 'א ספר א טאג', 'A book a day']].map((x) => `<button data-tl-teh="${x[0]}" aria-pressed="${tm === x[0]}">${L(x[1], x[2])}</button>`).join('')}</div>${tm === 'b' ? `<div class="tl-seg">${[0, 1, 2, 3, 4].map((b) => `<button data-tl-tehb="${b}" aria-pressed="${st.get('tehbook', 0) === b}">${L('ספר ' + gem(b + 1).replace(/[״׳]/g, ''), 'Book ' + (b + 1))}</button>`).join('')}</div>` : ''}` : ''}
        ${it.id === 'mb' || it.custom ? `<input class="tl-in sm" data-tl-place="${it.id}" value="${E(pl[it.id] || '')}" placeholder="${L('וואו האלט איך (סימן, בלאט…)', 'Where am I up to (siman, page…)')}">` : ''}
        <button class="tl-btn wide ${isDone ? 'ok' : 'pri'}" data-tl-done="${it.id}">${isDone ? '✓ ' + L('געלערנט היינט', 'Learned today') : L('✓ געלערנט היינט', '✓ Learned today')}</button>
        ${cal30(it.id)}
        ${it.custom ? `<button class="tl-link" data-tl-ldel="${it.id}">${L('אראפנעמען', 'Remove')}</button>` : ''}</div>`;
    }).join('');
    setV(`${cards}<div class="tl-card tl-two"><input class="tl-in" id="tl-lnew" maxlength="40" placeholder="${L('אנדערע לערנען (למשל: משניות)', 'Other learning (e.g. Mishnayos)')}"><button class="tl-btn pri" data-tl-act="lnew">＋</button></div>
      <p class="tl-foot">${L('דריקט נאכאמאל אויף „געלערנט היינט“ כדי עס אויסצומעקן. די לעצטע 30 טעג: גרין = געלערנט.', 'Tap "Learned today" again to undo. Last 30 days: green = learned.')}</p>`);
  }

  // ---- tefilos ----
  function pTef(id) {
    if (!id) {
      C.setHead(L('קורצע תפילות', 'Short tefilos'));
      setV(`<div class="tl-list">${TEF.map((t) => `<button class="tl-row" data-tl-go="t/tefila/${t.id}"><span class="tl-ri">${t.ic}</span><span class="tl-rt"><b class="tl-hebn">${E(L(t.yi, t.en))}</b>${C.lang === 'en' ? `<small>${E(t.yi)}</small>` : ''}</span><span class="tl-chev">‹</span></button>`).join('')}</div><p class="tl-foot">${L('נוסח ספרד. דער טעקסט ווערט אפגעהיטן אויפ׳ן טעלעפאן — ארבעט אויך אן קאנעקשן.', 'Nusach Sefard. Saved on the phone — works offline too.')}</p>`);
      return;
    }
    const t = TEF.find((x) => x.id === id); if (!t) { C.go('t/tefila'); return; }
    C.setHead(L(t.yi, t.en));
    setV(`<div class="tl-tefh"><span>${t.ic}</span><b>${E(t.yi)}</b><span class="tl-sz"><button data-tl-sz="-1" aria-label="smaller">א−</button><button data-tl-sz="1" aria-label="bigger">א+</button></span></div><div class="skel"></div><div class="skel"></div>`);
    tefText(t).then((html) => { if (cur !== 'tefila/' + id) return; const z = st.get('tefsz', 0); C.view.querySelector('.tl').innerHTML = `<div class="tl-tefh"><span>${t.ic}</span><b>${E(t.yi)}</b><span class="tl-sz"><button data-tl-sz="-1">א−</button><button data-tl-sz="1">א+</button></span></div><div class="heb tl-heb" style="font-size:calc(var(--sfs) * ${1 + z * 0.12})">${html}</div>`; })
      .catch(() => { if (cur === 'tefila/' + id) C.view.querySelector('.tl').insertAdjacentHTML('beforeend', `<div class="empty">${L("📶 ס'דא נישט קיין קאנעקשן — פרובירט נאכאמאל", '📶 No connection — try again')}</div>`); });
  }

  // ---- omer ----
  function pOmer() {
    C.setHead(L('ספירת העומר', 'Sefiras Haomer'));
    const s = omerState(); const rem = st.get('omerRem', false); const tz = tzeis();
    if (!s.on || !s.tonight) {
      setV(`<div class="tl-count"><span class="n">${s.until != null ? s.until : '—'}</span><span>${s.on ? L('ספירה איז שוין פארטיג פאר היי יאר', 'Sefira is over for this year') : L('טעג ביז ספירה הייבט זיך אן (צווייטע נאכט פסח)', 'days until Sefira starts (2nd night of Pesach)')}</span></div>
        <p class="tl-foot">${L(`ספירה הייבט זיך אן אין ${s.until} טעג. אין די צייט וועט דא שטיין די ספירה פון יעדע נאכט מיט׳ן גאנצן נוסח, און א רימיינדער נאך צאת הכוכבים.`, `Sefira starts in ${s.until} days. Then each night's count will be here with the full nusach, and a reminder after tzeis.`)}</p>`);
      return;
    }
    setV(`<div class="tl-count"><span class="n">${C.lang === 'en' ? s.tonight : gem(s.tonight)}</span><span>${L('היינט ביינאכט', 'Tonight')}${tz ? ' · ' + L('צאת', 'tzeis') + ' ' + hm(tz) : ''}</span></div>
      ${s.last > 0 ? `<p class="tl-note">${L(`נעכטן ביינאכט: ${gem(s.last)} — ווער ס׳האט פארגעסן ביינאכט, ציילט ביי טאג אן א ברכה.`, `Last night: day ${s.last} — if forgotten at night, count by day without a bracha.`)}</p>` : ''}
      <label class="tl-tog"><input type="checkbox" data-tl-act="omerrem"${rem ? ' checked' : ''}><span></span>${L('רימיינדט מיר נאך צאת הכוכבים', 'Remind me after tzeis')}</label>
      <div class="heb tl-heb" id="tl-omt"><div class="skel"></div></div>`);
    omerText().then((o) => { const el = document.getElementById('tl-omt'); if (!el) return; el.innerHTML = o.pre.map((x) => `<p>${clean(x)}</p>`).join('') + `<p class="tl-omday">${clean(o.days[s.tonight] || '')}</p>` + o.post.map((x) => `<p>${clean(x)}</p>`).join(''); }).catch(() => { const el = document.getElementById('tl-omt'); if (el) el.innerHTML = `<div class="empty">📶</div>`; });
  }

  // ---- zmanim reminders ----
  function pZrem() {
    C.setHead(L('זמנים רימיינדערס', 'Zmanim reminders'));
    const cfg = st.get('zrem', { on: {}, min: 10 }); const z = C.zman();
    if (!z.times) { setV('<div class="skel"></div><div class="skel"></div>'); Promise.resolve(z.load()).then(() => { if (cur === 'zrem') pZrem(); }); return; }
    const rows = ZR.map((r) => { const at = zTime(r[0]); const past = at && at < Date.now(); return `<label class="tl-tog${past ? ' past' : ''}"><input type="checkbox" data-tl-z="${r[0]}"${cfg.on[r[0]] ? ' checked' : ''}><span></span><em>${E(L(r[1], r[2]))}</em><b>${at ? hm(at) : r[0] === 'candles' ? L('פרייטאג', 'Fri') : '—'}</b></label>`; }).join('');
    const next = Object.keys(timers).filter((k) => k.startsWith('z_')).length;
    setV(`<div class="tl-card"><div class="tl-sub">${L('וויפיל מינוט פריער', 'How many minutes before')}</div><div class="tl-seg">${[5, 10, 15, 30].map((m) => `<button data-tl-zmin="${m}" aria-pressed="${(cfg.min || 10) === m}">${m}</button>`).join('')}</div></div>
      <div class="tl-card">${rows}</div>
      <p class="tl-note">${next ? L(`✓ ${next} רימיינדערס פאר היינט זענען גרייט`, `✓ ${next} reminders set for today`) : ''}</p>
      <p class="tl-foot">⚠️ ${L('די רימיינדערס ארבעטן ווען שטעטעלע איז אפן (אדער אין באקגראונד אויפ׳ן טעלעפאן). א טעלעפאן לאזט נישט א וועבסייט זיך אליינס אויפוועקן, דערפאר לאזט שטעטעלע אפן אדער קוקט אויף די זמנים.', "Reminders work while Shtetl is open (or in the background). Phones don't reliably let a web app wake itself, so keep Shtetl open or check the zmanim.")} ${permOK() ? '' : '<br>' + L('נאטיפיקעישנס האבן נאך נישט קיין פערמישן — ווען איר מאכט איינס אן, וועט דער טעלעפאן פרעגן.', "Notifications aren't allowed yet — turning one on will ask.")}</p>
      <button class="tl-btn wide" data-tl-act="ztest">🔔 ${L('פרובירן א נאטיפיקעישן', 'Test a notification')}</button>`);
  }

  // ---- notes ----
  function pNotes(id) {
    if (id) return pNoteEdit(id);
    C.setHead(L('נאטיצן', 'Notes'));
    setV(`<div class="tl-two"><input class="tl-in" id="tl-nq" type="search" placeholder="${L('זוכט אין די נאטיצן…', 'Search notes…')}" value="${E(nq)}"><button class="tl-btn pri" data-tl-go="t/notes/new">＋ ${L('נייע', 'New')}</button></div><div class="tl-list" id="tl-nl"></div>`);
    drawNotes();
  }
  let nq = '';
  function drawNotes() {
    const el = document.getElementById('tl-nl'); if (!el) return; const q = nq.trim().toLowerCase();
    const list = notes().filter((n) => !q || (n.t + ' ' + n.x).toLowerCase().includes(q) || !!(window.VS && VS.hit(n.t + ' ' + n.x, q))).sort((a, b) => b.u - a.u);
    el.innerHTML = list.map((n) => `<button class="tl-row" data-tl-go="t/notes/${n.id}"><span class="tl-ri">📝</span><span class="tl-rt"><b>${E(n.t || L('(אן א נאמען)', '(untitled)'))}</b><small>${E((n.x || '').slice(0, 90))}</small></span><span class="tl-dt">${E(new Date(n.u).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</span></button>`).join('') || `<div class="empty">${q ? L('גארנישט געפונען', 'Nothing found') : L('נאך קיין נאטיצן נישטא. דריקט ＋ צו שרייבן.', 'No notes yet. Tap ＋ to write one.')}</div>`;
  }
  function pNoteEdit(id) {
    const n = id === 'new' ? null : notes().find((x) => x.id === id);
    C.setHead(n ? L('נאטיץ', 'Note') : L('נייע נאטיץ', 'New note'));
    setV(`<div class="tl-card tl-form" data-tl-nid="${n ? n.id : ''}"><input class="tl-in" id="tl-nt" maxlength="120" placeholder="${L('קעפל', 'Title')}" value="${n ? E(n.t) : ''}"><textarea class="tl-in tl-ta" id="tl-nx" placeholder="${L('שרייבט דא…', 'Write here…')}">${n ? E(n.x) : ''}</textarea>
      <div class="tl-acts"><button class="tl-btn pri" data-tl-act="nsave">${L('היטן', 'Save')}</button>${n ? `<button class="tl-btn del" data-tl-act="ndel">${L('אויסמעקן', 'Delete')}</button>` : ''}<button class="tl-btn" data-tl-go="t/notes">${L('צוריק', 'Back')}</button></div></div>`);
  }

  // ================= events =================
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function bind(view) {
    if (view.__tl) return; view.__tl = 1;
    view.addEventListener('click', async (e) => {
      if (!e.target.closest('.tl')) return;
      const g = e.target.closest('[data-tl-go]'); if (g) { C.go(g.dataset.tlGo); return; }
      const lmv = e.target.closest('[data-lu-mv]'); if (lmv) { lmMove(+lmv.dataset.luMv); return; }
      if (e.target.closest('[data-lu-today]')) { const t = today0(); lmY = t.getFullYear(); lmM = t.getMonth(); lmData = null; drawGrid(); return; }
      const lday = e.target.closest('[data-lu-day]'); if (lday) { sheetFromIn = true; C.go('t/luach/' + lday.dataset.luDay); return; }
      const zdn = e.target.closest('[data-zm-dn]'); if (zdn) { const n = +zdn.dataset.zmDn; zmDay = n === 0 ? 0 : zmDay + n; pZmanim(); return; }
      const dn = e.target.closest('[data-tl-done]'); if (dn) { const id = dn.dataset.tlDone; const d = lDone(); const t = ymd(today0()); const a = new Set(d[id] || []); if (a.has(t)) a.delete(t); else { a.add(t); try { navigator.vibrate && navigator.vibrate(20); } catch (x) {} } d[id] = [...a].sort().slice(-400); st.set('ldone', d); const sk = streak(id); if (a.has(t) && sk > 1) C.toast(`🔥 ${sk} ${L('טעג נאכאנאנד!', 'days in a row!')}`); pLearn(); return; }
      const th = e.target.closest('[data-tl-teh]'); if (th) { st.set('tehmode', th.dataset.tlTeh); pLearn(); return; }
      const tb = e.target.closest('[data-tl-tehb]'); if (tb) { st.set('tehbook', +tb.dataset.tlTehb); pLearn(); return; }
      const ld = e.target.closest('[data-tl-ldel]'); if (ld) { if (!confirm(L('אראפנעמען?', 'Remove?'))) return; st.set('lcustom', st.get('lcustom', []).filter((c) => c.id !== ld.dataset.tlLdel)); pLearn(); return; }
      const zm = e.target.closest('[data-tl-zmin]'); if (zm) { const c = st.get('zrem', { on: {}, min: 10 }); c.min = +zm.dataset.tlZmin; st.set('zrem', c); armZ(); pZrem(); return; }
      const sz = e.target.closest('[data-tl-sz]'); if (sz) { const z = Math.max(-3, Math.min(6, st.get('tefsz', 0) + +sz.dataset.tlSz)); st.set('tefsz', z); const h = C.view.querySelector('.tl-heb'); if (h) h.style.fontSize = `calc(var(--sfs) * ${1 + z * 0.12})`; return; }
      const yzt = e.target.closest('[data-tl-yzt]'); if (yzt) { st.set('yztab', yzt.dataset.tlYzt); pYz(); return; } /*v304yz*/
      const a = e.target.closest('[data-tl-act]'); if (!a || a.tagName === 'INPUT') return; const act = a.dataset.tlAct;
      if (act === 'yzconv') { const v = document.getElementById('tl-yzc').value; if (!v) return; let d = parseYmd(v); if (document.getElementById('tl-yzs').checked) d = addD(d, 1); const h = heb(d); document.getElementById('tl-yzd').value = String(h.d); document.getElementById('tl-yzm').value = h.m; document.getElementById('tl-yzcv').textContent = '= ' + hebStr(h); yzPrev(); return; }
      if (act === 'yzsave') { const n = document.getElementById('tl-yzn').value.trim(); if (!n) { C.toast(L('שרייבט א נאמען', 'Write a name')); return; } const id = a.closest('[data-tl-yzid]').dataset.tlYzid || uid(); const list = yzList().filter((x) => x.id !== id); list.push({ id, n, d: +document.getElementById('tl-yzd').value, m: document.getElementById('tl-yzm').value }); st.set('yz', list); C.toast('✓ ' + L('געהיטן', 'Saved')); yzCheck(); C.go('t/yz'); return; }
      if (act === 'yzdel') { if (!confirm(L('אויסמעקן דעם יארצייט?', 'Delete this yahrzeit?'))) return; const id = a.closest('[data-tl-yzid]').dataset.tlYzid; st.set('yz', yzList().filter((x) => x.id !== id)); disarm('yz_' + id); C.go('t/yz'); return; }
      if (act === 'lnew') { const i = document.getElementById('tl-lnew'); const n = i.value.trim(); if (!n) return; const c = st.get('lcustom', []); c.push({ id: 'c' + uid(), n }); st.set('lcustom', c); pLearn(); return; }
      if (act === 'nsave' || act === 'ndel') {
        const f = a.closest('[data-tl-nid]'); let id = f.dataset.tlNid; const list = notes();
        if (act === 'ndel') { if (!confirm(L('אויסמעקן די נאטיץ?', 'Delete this note?'))) return; st.set('notes', list.filter((x) => x.id !== id)); C.go('t/notes'); return; }
        saveNote(f, true); C.toast('✓ ' + L('געהיטן', 'Saved')); C.go('t/notes'); return;
      }
      if (act === 'ztest') { if (await C.askNotif()) { C.notify(L('🔔 שטעטעלע', '🔔 Shtetele'), L('אזוי וועט אויסזען א זמן רימיינדער ✓', 'This is how a zman reminder looks ✓'), '/#/t/zrem'); C.toast('✓'); } return; }
    });
    view.addEventListener('change', async (e) => {
      if (!e.target.closest('.tl')) return; const el = e.target;
      if (el.dataset.tlZ) { const k = el.dataset.tlZ; const on = el.checked; if (on && !permOK()) { const ok = await C.askNotif(); if (!ok) { C.toast(L('ווען נאטיפיקעישנס זענען נישט אן, וועט עס זיך ווייזן נאר ווען שטעטעלע איז אויפ׳ן סקרין', 'Without notifications it will only show while Shtetl is on screen')); } } const c = st.get('zrem', { on: {}, min: 10 }); c.on[k] = on; st.set('zrem', c); armZ(); return; }
      if (el.dataset.tlAct === 'omerrem') { const on = el.checked; if (on && !permOK()) await C.askNotif(); st.set('omerRem', on); if (on) armOmer(); else disarm('om_'); C.toast(on ? '✓' : L('אפגעשטעלט', 'Off')); return; }
      if (el.id === 'tl-yzd' || el.id === 'tl-yzm') yzPrev();
      if (el.dataset.tlPlace) { const p = st.get('lplace', {}); p[el.dataset.tlPlace] = el.value.trim(); st.set('lplace', p); }
    });
    view.addEventListener('input', (e) => {
      if (!e.target.closest('.tl')) return;
      if (e.target.id === 'tl-nq') { nq = e.target.value; drawNotes(); return; }
      if (e.target.id === 'tl-nt' || e.target.id === 'tl-nx') { clearTimeout(nTimer); const f = e.target.closest('[data-tl-nid]'); nTimer = setTimeout(() => saveNote(f, false), 800); }
    });
  }
  let nTimer = null;
  function saveNote(f, final) {
    if (!f || !f.isConnected && !final) return; clearTimeout(nTimer);
    const t = (document.getElementById('tl-nt') || {}).value || ''; const x = (document.getElementById('tl-nx') || {}).value || '';
    if (!t.trim() && !x.trim()) return;
    let id = f.dataset.tlNid; const list = notes();
    if (!id) { id = uid(); f.dataset.tlNid = id; }
    const i = list.findIndex((n) => n.id === id); const rec = { id, t: t.trim(), x, u: Date.now() };
    if (i >= 0) list[i] = rec; else list.push(rec); st.set('notes', list);
  }


  // ================= v7 luach: the whole "לוח עברי" app — header, grid, side drawer, own entries =================
  const CM_YI = ['יאנואר', 'פעברואר', 'מערץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אויגוסט', 'סעפטעמבער', 'אקטאבער', 'נאוועמבער', 'דעצעמבער'];
  const LXD = { il: false, par: true, yt: true, daf: false, cnd: true, ent: true, rc: true, white: true };
  const lxDark = () => document.body.classList.contains('dark') && !lxs().white;
  const lxs = () => Object.assign({}, LXD, st.get('luset', {}));
  const hyStr = (y) => C.lang === 'en' ? String(y) : gem(y % 1000);
  // ---- daf yomi, computed from the cycle (cycle 14 began Jan 5 2020, Berachos 2) ----
  const SHAS = [['ברכות', 'Berachos', 64], ['שבת', 'Shabbos', 157], ['עירובין', 'Eruvin', 105], ['פסחים', 'Pesachim', 121], ['שקלים', 'Shekalim', 22], ['יומא', 'Yoma', 88], ['סוכה', 'Sukkah', 56], ['ביצה', 'Beitzah', 40], ['ראש השנה', 'Rosh Hashanah', 35], ['תענית', 'Taanis', 31], ['מגילה', 'Megillah', 32], ['מועד קטן', 'Moed Katan', 29], ['חגיגה', 'Chagigah', 27], ['יבמות', 'Yevamos', 122], ['כתובות', 'Kesubos', 112], ['נדרים', 'Nedarim', 91], ['נזיר', 'Nazir', 66], ['סוטה', 'Sotah', 49], ['גיטין', 'Gittin', 90], ['קידושין', 'Kiddushin', 82], ['בבא קמא', 'Bava Kamma', 119], ['בבא מציעא', 'Bava Metzia', 119], ['בבא בתרא', 'Bava Basra', 176], ['סנהדרין', 'Sanhedrin', 113], ['מכות', 'Makkos', 24], ['שבועות', 'Shevuos', 49], ['עבודה זרה', 'Avodah Zarah', 76], ['הוריות', 'Horayos', 14], ['זבחים', 'Zevachim', 120], ['מנחות', 'Menachos', 110], ['חולין', 'Chullin', 142], ['בכורות', 'Bechoros', 61], ['ערכין', 'Arachin', 34], ['תמורה', 'Temurah', 34], ['כריתות', 'Kerisos', 28], ['מעילה', 'Meilah', 22], ['קינים', 'Kinnim', 4], ['תמיד', 'Tamid', 10], ['מדות', 'Middos', 4], ['נדה', 'Niddah', 73]];
  const SHAS_DAYS = SHAS.reduce((a, s) => a + s[2] - 1, 0);
  function dafOf(d) {
    const base = Date.UTC(2020, 0, 5); let n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - base) / DAY);
    n = ((n % SHAS_DAYS) + SHAS_DAYS) % SHAS_DAYS;
    for (let j = 0; j < SHAS.length; j++) { const c = SHAS[j][2] - 1; if (n < c) { let b = n + 2; if (j === 36) b += 21; else if (j === 37) b += 24; else if (j === 38) b += 32; return { yi: SHAS[j][0] + ' ' + gem(b).replace(/[׳״]/g, ''), en: SHAS[j][1] + ' ' + b }; } n -= c; }
    return { yi: '', en: '' };
  }
  const dafStr = (d) => { const x = dafOf(d); return L(x.yi, x.en); };
  // ---- own entries ----
  const KINDS = { note: ['📝', 'נאטיץ', 'Note', '#f5a524'], event: ['📅', 'איווענט', 'Event', '#2f63d1'], rem: ['🔔', 'רימיינדער', 'Reminder', '#e0464e'] };
  const KCOL = (k) => k === 'yz' ? '#8e44ad' : (KINDS[k] || KINDS.note)[3];
  const RP = { none: ['איינמאל', 'Once'], hy: ['יעדעס יאר (אידישע דעיט)', 'Yearly (Hebrew date)'], cy: ['יעדעס יאר (ענגלישע דעיט)', 'Yearly (civil date)'], wk: ['יעדע וואך', 'Weekly'] };
  const ents = () => st.get('lent', []);
  const sameM = (a, b) => a === b || (a === 'Adar' && b === 'Adar II') || (a === 'Adar II' && b === 'Adar');
  function entOn(e, d) {
    const k = ymd(d); if (k < e.d) return false;
    if (!e.rp || e.rp === 'none') return k === e.d;
    if (e.rp === 'wk') return d.getDay() === parseYmd(e.d).getDay();
    if (e.rp === 'cy') { const o = parseYmd(e.d); return d.getMonth() === o.getMonth() && d.getDate() === o.getDate(); }
    if (e.rp === 'hy') { const h = heb(d); return h.d === e.hd && sameM(h.m, e.hm); }
    return false;
  }
  const entsOn = (d) => ents().filter((e) => entOn(e, d)).sort((a, b) => (a.tm || '99').localeCompare(b.tm || '99'));
  function entNext(e) { const t = today0(); for (let i = 0; i < 400; i++) { const x = addD(t, i); if (entOn(e, x)) return x; } return null; }
  function armEnt() {
    disarm('en_'); const t = today0();
    for (const x of [t, addD(t, 1)]) for (const e of entsOn(x)) {
      if (!e.tm || e.k === 'note') continue; const [hh, mm] = e.tm.split(':').map(Number); const at = new Date(x.getFullYear(), x.getMonth(), x.getDate(), hh, mm).getTime();
      arm('en_' + e.id + ymd(x), at, (KINDS[e.k] || KINDS.rem)[0] + ' ' + e.t, (e.x ? e.x + ' · ' : '') + e.tm, '/#/t/luach/' + ymd(x));
    }
  }
  // ---- month data (hebcal, cached; Israel / chutz l'aretz from the luach settings) ----
  const lxCache = {}; const lxP = {};
  function lxLoad(y, m) {
    const S = lxs(); const p = plc(); const key = y + '-' + pad(m + 1) + (S.il ? 'i' : '') + (p ? '|' + p.lat + ',' + p.lon : '');
    if (lxCache[key]) return Promise.resolve(lxCache[key]);
    const s = st.get('lx', {}); if (s[key] && s[key].at > Date.now() - 3 * DAY) { lxCache[key] = s[key]; return Promise.resolve(s[key]); }
    if (lxP[key]) return lxP[key];
    const g = monthGrid(y, m);
    const geo = p && p.lat != null ? `geo=pos&latitude=${p.lat}&longitude=${p.lon}&tzid=${encodeURIComponent(p.tz || 'America/New_York')}&c=on&b=${cMin()}&m=72` : 'geo=none&c=off';
    lxP[key] = fetch(`https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&mod=off&nx=on&ss=on&mf=on&i=${S.il ? 'on' : 'off'}&s=on&F=off&leyning=off&${geo}&start=${ymd(g.start)}&end=${ymd(g.end)}`)
      .then((r) => r.json()).then((j) => {
        const v = { at: Date.now(), items: (j.items || []).filter((i) => !BAD.test(i.title) && i.subcat !== 'modern').map((i) => ({ t: i.title, d: i.date.slice(0, 10), tm: i.date.length > 10 ? i.date : '', c: i.category, s: i.subcat || '', h: nik(i.hebrew || '') })) };
        lxCache[key] = v; const s2 = st.get('lx', {}); const ks = Object.keys(s2); if (ks.length > 10) delete s2[ks[0]]; s2[key] = v; st.set('lx', s2); delete lxP[key]; return v;
      }).catch(() => { delete lxP[key]; return null; });
    return lxP[key];
  }
  const ytShort = (i) => {
    if (/Chanukah/.test(i.t)) { const n = /: (\d)/.exec(i.t); const d8 = /8th Day/.test(i.t); const c = n ? +n[1] - 1 : 0; if (!d8 && c < 1) return L('ערב חנוכה', 'Erev Chanukah'); return L(d8 ? 'זאת חנוכה' : 'חנוכה ' + gem(c).replace(/[׳״]/g, ''), d8 ? 'Chanukah 8' : 'Chanukah ' + c); }
    return L(i.h.replace(/ תש[א-ת"״׳]*$/, '').replace(/ \d+$/, '').trim(), i.t.replace(/ \d{4}$/, ''));
  };
  let lxY = null, lxM = null, lxData = null, lxOn = false;
  function lxHead(y, m) {
    const g = monthGrid(y, m); const a = heb(g.first), b = heb(g.last);
    const hm2 = a.m === b.m ? mName(a.m) : mName(a.m) + '-' + mName(b.m);
    return { civ: C.lang === 'en' ? new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : CM_YI[m] + ' ' + y, heb: hm2 + ' ' + (a.y === b.y ? hyStr(b.y) : hyStr(a.y) + '-' + hyStr(b.y)) };
  }
  function lxGrid(y, m, data) {
    const S = lxs(); const g = monthGrid(y, m); const t0 = ymd(today0()); const by = {};
    (data ? data.items : []).forEach((i) => { (by[i.d] = by[i.d] || []).push(i); });
    const WH = C.lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shab'] : ['זונט׳', 'מאנט׳', 'דינסט׳', 'מיטוו׳', 'דאנ׳', 'פרייט׳', 'שבת'];
    let h = `<div class="lx-wk">${WH.map((w, i) => `<span${i === 6 ? ' class="sh"' : ''}>${w}</span>`).join('')}</div><div class="lx-g">`;
    let end = g.end; if (dd(g.start, end) < 41) end = addD(g.start, 41);
    const all = ents();
    for (let d = new Date(g.start); d <= end; d = addD(d, 1)) {
      const k = ymd(d); const hx = heb(d); const it = by[k] || []; const other = d.getMonth() !== m;
      const par = S.par && it.find((i) => i.c === 'parashat');
      const hol = S.yt ? it.filter((i) => i.c === 'holiday') : [];
      const rc = it.some((i) => i.c === 'roshchodesh');
      const big = it.some((i) => i.c === 'holiday' && i.s === 'major' && !/Erev|Chanukah/.test(i.t));
      const cnd = S.cnd && (it.some((i) => i.c === 'candles') || (d.getDay() === 5 && !data));
      const mine = S.ent ? all.filter((e) => entOn(e, d)) : []; if (S.ent) yzList().forEach((y) => { if (y.d === hx.d && sameM(hx.m, y.m)) mine.push({ k: 'yz' }); });
      let mid = '';
      if (hol.length) mid += `<i class="yt">${E(ytShort(hol[0]))}</i>`;
      else if (rc && S.rc) mid += `<i class="rc">${L('ר״ח', 'R"Ch')}</i>`;
      if (par) mid += `<i class="pr">${E(L(par.h.replace(/^פרשת /, ''), par.t.replace(/^Parashat /, '')))}</i>`;
      if (0 && S.daf && !other) /*ndy*/ mid += `<i class="df">${E(dafStr(d))}</i>`;
      const cls = ['lx-c', d.getDay() === 6 ? 'sh' : '', other ? 'ot' : '', k === t0 ? 'td' : '', big ? 'big' : '', rc ? 'rch' : ''].join(' ');
      h += `<button class="${cls}" data-lx-day="${k}"><span class="lx-n">${d.getDate()}</span><span class="lx-m">${mid}</span>${mine.length ? `<span class="lx-dots">${mine.slice(0, 3).map((e) => `<b style="background:${KCOL(e.k)}"></b>`).join('')}</span>` : ''}${cnd ? '<span class="lx-cn">🕯</span>' : ''}<span class="lx-h">${C.lang === 'en' ? hx.d : E(gem(hx.d).replace(/[׳״]/g, ''))}</span></button>`;
    }
    return h + '</div>';
  }
  function lxDraw() {
    const box = C.view.querySelector('#lx'); if (!box) return;
    const hd = lxHead(lxY, lxM); box.querySelector('.lx-civ').textContent = hd.civ; box.querySelector('.lx-hm').textContent = hd.heb;
    const y = lxY, m = lxM; const S = lxs(); const p = plc(); const key = y + '-' + pad(m + 1) + (S.il ? 'i' : '') + (p ? '|' + p.lat + ',' + p.lon : '');
    lxData = lxCache[key] || null;
    box.querySelector('.lx-body').innerHTML = lxGrid(y, m, lxData);
    if (!lxData) lxLoad(y, m).then((v) => { if (v && lxY === y && lxM === m && C.view.querySelector('#lx')) { lxData = v; C.view.querySelector('#lx .lx-body').innerHTML = lxGrid(y, m, v); } });
  }
  function lxMove(n) { let m = lxM + n, y = lxY; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } lxY = y; lxM = m; lxDraw(); const b = C.view.querySelector('.lx-body'); if (b) { b.classList.remove('sl', 'sr'); void b.offsetWidth; b.classList.add(n > 0 ? 'sl' : 'sr'); } lxLoad(m === 11 ? y + 1 : y, (m + 1) % 12); }
  function lxGo(d) { lxY = d.getFullYear(); lxM = d.getMonth(); lxDraw(); }
  function lxSetOn(on) { lxOn = on; document.documentElement.classList.toggle('lx-on', on); }
  function pLx(dayKey) {
    C.setHead(L('לוח', 'Calendar')); lxSetOn(true);
    const t = today0();
    if (lxY == null || dayKey) { const b = dayKey ? parseYmd(dayKey) : t; lxY = b.getFullYear(); lxM = b.getMonth(); }
    setV(`<div id="lx" class="lx${lxDark() ? ' dk' : ''}" dir="${C.lang === 'en' ? 'ltr' : 'rtl'}">
      <div class="lx-top"><button class="lx-ib lx-burg" data-lx-menu aria-label="menu">☰</button><div class="lx-tt"><b class="lx-civ"></b><span class="lx-hm"></span></div>
        <button class="lx-ib lx-cal" data-lx-today aria-label="today"><span>${t.getDate()}</span></button><button class="lx-ib lx-dots3" data-lx-more aria-label="more">⋮</button></div>
      <div class="lx-body"></div></div>`);
    lxDraw();
    const box = C.view.querySelector('#lx'); let sx = null, sy = null;
    box.addEventListener('touchstart', (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (sx == null) return; const p = e.changedTouches[0]; const dx = p.clientX - sx, dy = p.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) lxMove(dx < 0 ? 1 : -1); }, { passive: true });
    box.addEventListener('click', lxClick);
    if (dayKey) openSheet(dayKey); else closeSheet(true);
  }
  function lxClick(e) {
    if (e.target.closest('[data-lx-menu]')) { C.go('t/luach/menu'); return; }
    if (e.target.closest('[data-lx-today]')) { lxGo(today0()); return; }
    if (e.target.closest('[data-lx-more]')) { lxMore(); return; }
    const d = e.target.closest('[data-lx-day]'); if (d) { sheetFromIn = true; C.go('t/luach/' + d.dataset.lxDay); }
  }
  function lxMore() {
    let m = document.getElementById('lx-pop'); if (m) { m.remove(); return; }
    m = document.createElement('div'); m.id = 'lx-pop'; m.className = 'lx-pop' + (lxDark() ? ' dk' : ''); m.setAttribute('dir', C.lang === 'en' ? 'ltr' : 'rtl');
    m.innerHTML = `<button data-p="t/luach/menu/goto">${L('גיין צו א דעיט', 'Go to date')}</button><button data-p="t/luach/menu/conv">${L('דעיט קאנווערטער', 'Date converter')}</button><button data-p="t/luach/menu/set">${L('סעטינגס', 'Settings')}</button><button data-p="refresh">${L('ריפרעש', 'Refresh')}</button>`;
    document.body.appendChild(m);
    const off = (e) => { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', off, true); } };
    setTimeout(() => document.addEventListener('click', off, true), 0);
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; m.remove(); document.removeEventListener('click', off, true); if (b.dataset.p === 'refresh') { Object.keys(lxCache).forEach((k) => delete lxCache[k]); st.set('lx', {}); lxDraw(); C.toast('✓'); return; } C.go(b.dataset.p); });
  }
  // ---- the side drawer ----
  let drEl = null;
  function closeDrawer() { if (drEl) { drEl.remove(); drEl = null; document.documentElement.classList.remove('lu-noscroll'); } }
  const DR = [
    ['today', '📅', 'היינט', 'Today'], ['goto', '🔎', 'גיין צו א דעיט', 'Go to date'], ['zm', '⏰', 'זמנים', 'Zmanim'], ['yt', '✨', 'יום טוב׳ים', 'Yom Tov'], ['par', '📜', 'פרשה', 'Parsha'] /*ndy daf drawer*/,
    ['omer', '🌾', 'ספירת העומר', 'Sefiras Haomer'], ['mine', '📝', 'מיינע אייגענע', 'My entries'], ['yz', '🕯️', 'יארצייטן', 'Yahrzeits'], ['conv', '🔁', 'דעיט קאנווערטער', 'Date converter'], ['set', '⚙️', 'סעטינגס', 'Settings'], ['back', '⬅️', 'צוריק צו שטעטעלע', 'Back to Shtetele']];
  function openDrawer(page) {
    if (!drEl) {
      drEl = document.createElement('div'); drEl.className = 'lx-dr'; document.body.appendChild(drEl); document.documentElement.classList.add('lu-noscroll');
      drEl.addEventListener('click', drClick); drEl.addEventListener('change', drChange);
    }
    drEl.setAttribute('dir', C.lang === 'en' ? 'ltr' : 'rtl'); drEl.classList.toggle('dk', lxDark());
    const t = today0(); const h = heb(t);
    const it = DR.find((x) => x[0] === page);
    const head = `<div class="lx-dr-top"><button class="lx-ib" data-dr-x aria-label="close">${page ? '‹' : '✕'}</button><b>${page && it ? E(L(it[2], it[3])) : L('לוח עברי', 'Hebrew calendar')}</b></div>`;
    let body = '';
    if (!page) {
      body = `<div class="lx-dr-hero"><b>${E(wd(t))} ${E(hebStr(h))}</b><span>${E(t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }))}</span></div>` +
        DR.map((x) => { if (x[0] === 'omer' && !omerState().on) return ''; const sub = x[0] === 'daf' ? dafStr(t) : x[0] === 'mine' ? String(ents().length || '') : x[0] === 'today' ? hebStr(h, true) : ''; return `<button class="lx-dr-i" data-dr="${x[0]}"><span class="ic">${x[1]}</span><span class="nm">${E(L(x[2], x[3]))}</span>${sub ? `<small>${E(sub)}</small>` : ''}</button>`; }).join('');
    } else body = drPage(page);
    drEl.innerHTML = head + `<div class="lx-dr-b">${body}</div>`; drEl.scrollTop = 0;
    if (page === 'yt' || page === 'par') drYear(page);
  }
  function hySel(id, y) { let o = ''; for (let i = y - 3; i <= y + 5; i++) o += `<option value="${i}"${i === y ? ' selected' : ''}>${E(hyStr(i))}</option>`; return `<select id="${id}" class="lx-in">${o}</select>`; }
  const HM_ORDER = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
  function hebToCivil(hy, hm, hd) {
    let d = new Date(hy - 3761, 7, 15); // ~ Elul of the year before
    for (let i = 0; i < 420; i++, d = addD(d, 1)) { const x = heb(d); if (x.y === hy && x.d === hd && (x.m === hm || (hm === 'Adar' && x.m === 'Adar II') || (hm === 'Adar II' && x.m === 'Adar') || (hm === 'Adar I' && x.m === 'Adar'))) return d; }
    return null;
  }
  function drPage(p) {
    const t = today0(); const h = heb(t);
    if (p === 'goto' || p === 'conv') {
      const dsel = `<select id="dr-hd" class="lx-in">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}"${i + 1 === h.d ? ' selected' : ''}>${C.lang === 'en' ? i + 1 : gem(i + 1)}</option>`).join('')}</select>`;
      const msel = `<select id="dr-hm" class="lx-in">${HM_ORDER.map((m) => `<option value="${m}"${m === h.m ? ' selected' : ''}>${E(mName(m))}</option>`).join('')}</select>`;
      return `<div class="lx-card"><h4>${L('ענגלישע דעיט', 'Civil date')}</h4><input type="date" id="dr-cd" class="lx-in" value="${ymd(t)}"><div class="lx-res" id="dr-cr">= ${E(hebStr(h))}</div>${p === 'goto' ? `<button class="lx-btn" data-dr-act="gociv">${L('גיין', 'Go')}</button>` : ''}</div>
        <div class="lx-card"><h4>${L('אידישע דעיט', 'Hebrew date')}</h4><div class="lx-row3">${dsel}${msel}${hySel('dr-hy', h.y)}</div><div class="lx-res" id="dr-hr"></div><button class="lx-btn" data-dr-act="${p === 'goto' ? 'goheb' : 'conv'}">${p === 'goto' ? L('גיין', 'Go') : L('קאנווערטן', 'Convert')}</button></div>`;
    }
    if (p === 'daf') {
      let rows = ''; for (let i = 0; i < 8; i++) { const x = addD(t, i); rows += `<div class="lx-li${i === 0 ? ' now' : ''}"><span class="d">${E(wd(x))}<small>${E(hebStr(heb(x), true))}</small></span><b>${E(dafStr(x))}</b></div>`; }
      return `<div class="lx-big"><small>${L('היינט', 'Today')}</small><b>${E(dafStr(t))}</b></div><div class="lx-card"><h4>${L('לויט א דעיט', 'By date')}</h4><input type="date" id="dr-dd" class="lx-in" value="${ymd(t)}"><div class="lx-res" id="dr-dr">${E(dafStr(t))}</div></div><div class="lx-card">${rows}</div>`;
    }
    if (p === 'omer') { const o = omerState(); return `<div class="lx-big"><small>${L('היינט ביינאכט', 'Tonight')}</small><b>${o.on && o.tonight ? E(L(`${gem(o.tonight)} לעומר`, `Day ${o.tonight} of the Omer`)) : '—'}</b></div><button class="lx-btn" data-dr-go="t/omer">${L('ספירת העומר, מיט א רימיינדער', 'Sefira page with reminder')}</button>`; }
    if (p === 'mine') {
      const list = ents().map((e) => ({ e, nx: entNext(e) })).sort((a, b) => (a.nx ? a.nx - 0 : 9e15) - (b.nx ? b.nx - 0 : 9e15));
      return `<p class="lx-hint">${L('דריקט אויף א טאג אין לוח און דערנאך „+ צולייגן“.', 'Tap a day in the calendar, then “+ Add”.')}</p><button class="lx-btn" data-dr-act="addtoday">＋ ${L('צולייגן פאר היינט', 'Add for today')}</button><div class="lx-card">` + (list.length ? list.map(({ e, nx }) => `<button class="lx-li" data-dr-day="${nx ? ymd(nx) : e.d}"><span class="dot" style="background:${(KINDS[e.k] || KINDS.note)[3]}"></span><span class="d"><b>${E(e.t)}</b><small>${E(L(RP[e.rp || 'none'][0], RP[e.rp || 'none'][1]))}${e.tm ? ' · ' + E(e.tm) : ''}</small></span><small>${nx ? E(civil(nx)) + '<br>' + E(inDays(dd(t, nx))) : '—'}</small></button>`).join('') : `<div class="lx-empty">${L('נאך גארנישט. לייגט צו נאוטס, איווענטס און רימיינדערס לויט׳ן טאג.', 'Nothing yet. Add notes, events and reminders by the day.')}</div>`) + '</div>';
    }
    if (p === 'set') {
      const S = lxs(); const tg = (k, yi, en) => `<label class="lx-tg"><span>${L(yi, en)}</span><input type="checkbox" data-dr-set="${k}"${S[k] ? ' checked' : ''}></label>`;
      return `<div class="lx-card"><h4>${L('וואו', 'Where')}</h4><label class="lx-tg"><span>${L('חוץ לארץ', 'Diaspora')}</span><input type="radio" name="dril" data-dr-il="0"${S.il ? '' : ' checked'}></label><label class="lx-tg"><span>${L('ארץ ישראל', 'Eretz Yisroel')}</span><input type="radio" name="dril" data-dr-il="1"${S.il ? ' checked' : ''}></label></div>
        <div class="lx-card"><h4>${L('ווייזן אין לוח', 'Show in calendar')}</h4>${tg('par', 'פרשה', 'Parsha')}${tg('yt', 'יום טוב׳ים', 'Yom Tov')}${tg('rc', 'ראש חודש', 'Rosh Chodesh')}${''/*ndy tg*/}${tg('cnd', 'ליכט צינדן 🕯', 'Candles 🕯')}${tg('ent', 'מיינע אייגענע', 'My entries')}</div>
        <div class="lx-card"><h4>${L('אויסזען', 'Look')}</h4>${tg('white', 'ווייסער לוח (ווי די לוח עברי אפ)', 'White calendar (like the Luach app)')}</div>`;
    }
    if (p === 'yt' || p === 'par') return `<div class="lx-yr"><button class="lx-ib" data-dr-yr="-1">‹</button><b id="dr-yrl">${E(hyStr(drYr || heb(today0()).y))}</b><button class="lx-ib" data-dr-yr="1">›</button></div><div class="lx-card" id="dr-yl"><div class="skel"></div></div>`;
    return '';
  }
  let drYr = null; const yrCache = {};
  function drYear(page) {
    const y = drYr || heb(today0()).y; const S = lxs(); const k = y + (S.il ? 'i' : '');
    const box = () => drEl && drEl.querySelector('#dr-yl');
    const go = (j) => {
      const b = box(); if (!b) return; const t0 = ymd(today0());
      const items = (j || []).filter((i) => page === 'par' ? i.c === 'parashat' : (i.c === 'holiday' || i.c === 'roshchodesh') && !BAD.test(i.t) && i.s !== 'modern');
      const seen = new Set();
      b.innerHTML = items.map((i) => { const d = parseYmd(i.d); const nm = page === 'par' ? L(i.h.replace(/^פרשת /, ''), i.t.replace(/^Parashat /, '')) : L(i.h || i.t, i.t); const kk = i.d + nm; if (seen.has(kk)) return ''; seen.add(kk); let mark = ''; if (i.d >= t0 && !seen.has('next')) { seen.add('next'); mark = ' now'; } return `<button class="lx-li${mark}${i.s === 'major' ? ' big' : ''}${i.s === 'fast' ? ' fast' : ''}" data-dr-day="${i.d}"><span class="d"><b>${E(nm)}</b><small>${E(wd(d))}</small></span><small>${E(hebStr(heb(d), true))}<br>${E(civil(d))}</small></button>`; }).join('') || `<div class="lx-empty">—</div>`;
      const n = b.querySelector('.now'); if (n) setTimeout(() => n.scrollIntoView({ block: 'center' }), 50);
    };
    if (yrCache[k]) return go(yrCache[k]);
    fetch(`https://www.hebcal.com/hebcal?v=1&cfg=json&year=${y}&yt=H&maj=on&min=on&mod=off&nx=on&ss=on&mf=on&i=${S.il ? 'on' : 'off'}&s=on&geo=none&c=off`).then((r) => r.json()).then((j) => { yrCache[k] = (j.items || []).map((i) => ({ t: i.title, d: i.date.slice(0, 10), c: i.category, s: i.subcat || '', h: nik(i.hebrew || '') })); go(yrCache[k]); }).catch(() => { const b = box(); if (b) b.innerHTML = `<div class="lx-empty">${L('קיין קאנעקשן', 'No connection')}</div>`; });
  }
  function drClick(e) {
    if (e.target.closest('[data-dr-x]')) { history.back(); return; }
    const it = e.target.closest('[data-dr]');
    if (it) { const p = it.dataset.dr;
      if (p === 'today') { lxGo(today0()); history.back(); return; }
      if (p === 'zm') { C.go('t/zmanim'); return; } if (p === 'yz') { C.go('t/yz'); return; } if (p === 'back') { C.go(''); return; }
      if (p === 'yt' || p === 'par') drYr = null;
      C.go('t/luach/menu/' + p); return; }
    const g = e.target.closest('[data-dr-go]'); if (g) { C.go(g.dataset.drGo); return; }
    const dy = e.target.closest('[data-dr-day]'); if (dy) { const d = parseYmd(dy.dataset.drDay); lxGo(d); sheetFromIn = true; location.replace('#/t/luach/' + dy.dataset.drDay); return; }
    const yr = e.target.closest('[data-dr-yr]'); if (yr) { drYr = (drYr || heb(today0()).y) + +yr.dataset.drYr; openDrawer(e.target.closest('.lx-dr') && location.hash.split('/').pop()); return; }
    const a = e.target.closest('[data-dr-act]'); if (!a) return; const act = a.dataset.drAct;
    if (act === 'gociv') { const v = drEl.querySelector('#dr-cd').value; if (!v) return; lxGo(parseYmd(v)); location.replace('#/t/luach/' + v); sheetFromIn = false; return; }
    if (act === 'goheb' || act === 'conv') { const d = hebToCivil(+drEl.querySelector('#dr-hy').value, drEl.querySelector('#dr-hm').value, +drEl.querySelector('#dr-hd').value); const r = drEl.querySelector('#dr-hr'); if (!d) { r.textContent = L('אזא טאג איז נישטא', 'No such day'); return; } r.textContent = '= ' + wd(d) + ', ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); if (act === 'goheb') { lxGo(d); location.replace('#/t/luach/' + ymd(d)); } return; }
    if (act === 'addtoday') { sheetFromIn = false; location.replace('#/t/luach/' + ymd(today0())); setTimeout(() => entForm(ymd(today0())), 60); }
  }
  function drChange(e) {
    const el = e.target;
    if (el.id === 'dr-cd') { const r = drEl.querySelector('#dr-cr'); if (el.value) r.textContent = '= ' + hebStr(heb(parseYmd(el.value))); return; }
    if (el.id === 'dr-dd') { const r = drEl.querySelector('#dr-dr'); if (el.value) r.textContent = dafStr(parseYmd(el.value)); return; }
    if (el.dataset.drSet) { const s = st.get('luset', {}); s[el.dataset.drSet] = el.checked; st.set('luset', s); const bx = C.view.querySelector('#lx'); if (bx) bx.classList.toggle('dk', lxDark()); drEl.classList.toggle('dk', lxDark()); lxDraw(); return; }
    if (el.dataset.drIl != null) { const s = st.get('luset', {}); s.il = el.dataset.drIl === '1'; st.set('luset', s); lxDraw(); return; }
  }
  // ---- own entries inside the day sheet ----
  function drawMy(k) {
    if (!sheetEl) return; const box = sheetEl.querySelector('#lu-sh-my'); if (!box) return; const d = parseYmd(k);
    const list = entsOn(d);
    box.innerHTML = `<div class="lx-myh"><h3 class="lu-sh-h">${L('מיינע אייגענע', 'My entries')}</h3><button class="lx-add" data-en-add>＋ ${L('צולייגן', 'Add')}</button></div>` +
      (list.length ? list.map((e) => `<div class="lx-en" style="--k:${(KINDS[e.k] || KINDS.note)[3]}"><span class="ic">${(KINDS[e.k] || KINDS.note)[0]}</span><span class="nm"><b>${E(e.t)}</b>${e.x ? `<small>${E(e.x)}</small>` : ''}<small>${E(L(RP[e.rp || 'none'][0], RP[e.rp || 'none'][1]))}</small></span>${e.tm ? `<b class="tm">\u2066${E(e.tm)}\u2069</b>` : ''}<button class="lx-eb" data-en-ed="${e.id}" aria-label="edit">✏️</button><button class="lx-eb" data-en-del="${e.id}" aria-label="delete">🗑</button></div>`).join('') : '');
  }
  function entForm(k, id) {
    if (!sheetEl) return; const box = sheetEl.querySelector('#lu-sh-my'); if (!box) return;
    const e = id ? ents().find((x) => x.id === id) : null; const kind = e ? e.k : 'note'; const rp = e ? e.rp || 'none' : 'none';
    box.innerHTML = `<div class="lx-form" data-en-k="${k}" data-en-id="${e ? e.id : ''}"><h3 class="lu-sh-h">${e ? L('טוישן', 'Edit') : L('צולייגן', 'Add')}</h3>
      <div class="lx-seg">${Object.keys(KINDS).map((x) => `<button data-en-kind="${x}" class="${x === kind ? 'on' : ''}">${KINDS[x][0]} ${L(KINDS[x][1], KINDS[x][2])}</button>`).join('')}</div>
      <input id="en-t" class="lx-in" placeholder="${L('וואס?', 'What?')}" value="${e ? E(e.t) : ''}" maxlength="80">
      <textarea id="en-x" class="lx-in" rows="2" placeholder="${L('מער פרטים (נישט מוז)', 'More details (optional)')}">${e ? E(e.x || '') : ''}</textarea>
      <label class="lx-fl"><span>${L('צייט (נישט מוז)', 'Time (optional)')}</span><input id="en-tm" type="time" class="lx-in" value="${e ? E(e.tm || '') : ''}"></label>
      <label class="lx-fl"><span>${L('ווידערהאלן', 'Repeat')}</span><select id="en-rp" class="lx-in">${Object.keys(RP).map((x) => `<option value="${x}"${x === rp ? ' selected' : ''}>${E(L(RP[x][0], RP[x][1]))}</option>`).join('')}</select></label>
      <div class="lx-fb"><button class="lx-btn" data-en-save>${L('סעיוו', 'Save')}</button><button class="lx-btn ghost" data-en-cancel>${L('קענסלען', 'Cancel')}</button></div></div>`;
    setTimeout(() => { const i = box.querySelector('#en-t'); if (i && !e) i.focus(); box.scrollIntoView({ block: 'start' }); }, 30);
  }
  async function sheetMyClick(e) {
    if (!sheetEl || !sheetKey) return; const k = sheetKey;
    if (e.target.closest('[data-en-add]')) { entForm(k); return; }
    const kb = e.target.closest('[data-en-kind]'); if (kb) { kb.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === kb)); return; }
    const ed = e.target.closest('[data-en-ed]'); if (ed) { entForm(k, ed.dataset.enEd); return; }
    const del = e.target.closest('[data-en-del]'); if (del) { if (!confirm(L('אויסמעקן?', 'Delete?'))) return; st.set('lent', ents().filter((x) => x.id !== del.dataset.enDel)); armEnt(); drawMy(k); lxDraw(); return; }
    if (e.target.closest('[data-en-cancel]')) { drawMy(k); return; }
    if (e.target.closest('[data-en-save]')) {
      const f = sheetEl.querySelector('.lx-form'); const t = f.querySelector('#en-t').value.trim(); if (!t) { C.toast(L('שרייבט וואס', 'Write something')); return; }
      const kind = (f.querySelector('[data-en-kind].on') || {}).dataset.enKind || 'note'; const tm = f.querySelector('#en-tm').value; const rp = f.querySelector('#en-rp').value;
      const id = f.dataset.enId || uid(); const old = ents().find((x) => x.id === id); const d0 = old ? old.d : f.dataset.enK; const h0 = heb(parseYmd(d0));
      const rec = { id, d: d0, hd: h0.d, hm: h0.m, k: kind, t, x: f.querySelector('#en-x').value.trim(), tm, rp };
      st.set('lent', ents().filter((x) => x.id !== id).concat([rec]));
      if (kind !== 'note' && tm && !permOK()) { try { await C.askNotif(); } catch (x) {} }
      armEnt(); drawMy(k); lxDraw(); C.toast('✓ ' + L('געהיטן', 'Saved')); return;
    }
  }

  // ================= router =================
  let cur = ''; let booted = false; let hashHook = 0;
  function armAll() { try { armZ(); yzCheck(); armMidnight(); } catch (e) {} try { armEnt(); } catch (e) {} }
  function boot(ctx) {
    if (ctx) C = ctx; if (!C || booted) return; booted = true;
    hcLoad();
    const z = C.zman(); if (z && !z.times && z.load) Promise.resolve(z.load()).then(armAll, armAll); else armAll();
  }
  function route(parts, ctx) {
    C = ctx; bind(ctx.view); boot();
    const [a, b] = parts || [];
    if (cur.startsWith('notes/')) { const f = C.view.querySelector('[data-tl-nid]'); if (f) saveNote(f, false); }
    const was = cur;
    cur = a ? a + (b ? '/' + b : '') : 'home';
    if (!(a === 'luach' && b)) closeSheet();
    if (a !== 'zmanim') { clearInterval(zmTick); zmTick = null; }
    if (a !== 'luach') { lxSetOn(false); closeDrawer(); try { const pp = document.getElementById('lx-pop'); if (pp) pp.remove(); } catch (e) {} }
    if (a === 'luach' && b === 'menu') { closeSheet(); if (!C.view.querySelector('#lx')) pLx(null); cur = 'luach'; lxSetOn(true); openDrawer(parts[2] || ''); return; }
    if (a === 'luach') closeDrawer();
    if (a === 'luach' && was.startsWith('luach') && C.view.querySelector('#lx')) { cur = 'luach'; lxSetOn(true); if (b) openSheet(b); else lxDraw(); return; }
    if (!hashHook) { hashHook = 1; window.addEventListener('hashchange', () => { if (!/^#\/t\/luach\/\d/.test(location.hash)) closeSheet(); if (!/^#\/t\/luach\/menu/.test(location.hash)) closeDrawer(); if (!/^#\/t\/luach/.test(location.hash)) lxSetOn(false); if (!/^#\/t\/zmanim/.test(location.hash)) { clearInterval(zmTick); zmTick = null; } }); }
    if (!sheetEl) sheetFromIn = false;
    try { window.scrollTo(0, 0); } catch (e) {}
    if (!a) return pHome();
    if (a === 'luach') { cur = 'luach'; return pLx(/^\d{4}-\d\d-\d\d$/.test(b || '') ? b : null); }
    if (a === 'zmanim') { cur = 'zmanim'; if (!b) zmDay = 0; return pZmanim(); }
    if (a === 'yz') { cur = b ? 'yz/' + b : 'yz'; return b ? pYzEdit(b) : pYz(); }
    if (a === 'learn') { cur = 'learn'; return pLearn(); }
    if (a === 'tefila') return pTef(b);
    if (a === 'omer') { cur = 'omer'; return pOmer(); }
    if (a === 'zrem') { cur = 'zrem'; return pZrem(); }
    if (a === 'notes') { cur = b ? 'notes/' + b : 'notes'; return pNotes(b); }
    cur = 'home'; return pHome();
  }
  // called by app.js on start (optional): arms today's reminders even if the More tab was never opened
  window.ShtetlTools = { route, boot, armAll };
})();
