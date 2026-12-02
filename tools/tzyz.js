/* שטעטל · tzaddikim yahrzeiten (v304yz, worker 1c5c221d) — window.TzYz.render(el, api). Own file; data /data/yahrzeits.json (static, built by dev_yahrzeit/build_yz.py). No pictures. */
(function () {
  'use strict';
  let A = null, data = null, dataP = null, tab = 'tz', grp = '', qText = '', qD = 0, qM = '', idxY = {};
  const L = (y, e) => A.L(y, e), E = (s) => A.E(s);
  // ---- Hebrew calendar arithmetic (Reingold) — year lengths for the 30 Cheshvan / 30 Kislev rule
  function elapsed(y) { const m = Math.floor((235 * y - 234) / 19); const p = 12084 + 13753 * m; let d = m * 29 + Math.floor(p / 25920); if ((3 * (d + 1)) % 7 < 3) d++; return d; }
  function newYear(y) { const a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1); return b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0); }
  const yLen = (y) => newYear(y + 1) - newYear(y);
  const longChesh = (y) => yLen(y) % 10 === 5, shortKis = (y) => yLen(y) % 10 === 3;
  const isLeap = (y) => ((7 * y + 1) % 19) < 7;
  // data month names -> the phone's calendar names (Intl hebrew)
  const MI = { Tishrei: 'Tishri', Cheshvan: 'Heshvan', Kislev: 'Kislev', Teves: 'Tevet', Shevat: 'Shevat', Adar: 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II', Nissan: 'Nisan', Iyar: 'Iyar', Sivan: 'Sivan', Tammuz: 'Tamuz', Av: 'Av', Elul: 'Elul' };
  const MY = { Tishri: 'תשרי', Heshvan: 'חשון', Kislev: 'כסלו', Tevet: 'טבת', Shevat: 'שבט', Adar: 'אדר', 'Adar I': 'אדר א׳', 'Adar II': 'אדר ב׳', Nisan: 'ניסן', Iyar: 'אייר', Sivan: 'סיון', Tamuz: 'תמוז', Av: 'אב', Elul: 'אלול' };
  const MORDER = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
  const mY = (m) => (A.C.lang === 'en' ? m : (MY[m] || m));
  const dStr = (d, m) => (A.C.lang === 'en' ? d + ' ' + m : A.gem(d) + ' ' + (MY[m] || m));
  const yStr = (y) => !y ? '' : A.C.lang === 'en' ? String(y) : (y >= 5000 ? A.gem(y % 1000) : A.gem(Math.floor(y / 1000)) + A.gem(y % 1000));
  // where an entry falls in Hebrew year hy -> list of [month, day] (Adar of a plain year: both Adars in a leap year)
  function observed(e, hy) {
    let m = MI[e.m] || e.m, d = e.d; const lp = isLeap(hy);
    if (m === 'Adar') return lp ? [['Adar I', d], ['Adar II', d]].map(fix30) : [fix30(['Adar', d])];
    if (m === 'Adar I' || m === 'Adar II') { if (!lp) { if (m === 'Adar I' && d === 30) return [['Shevat', 30]]; m = 'Adar'; } return [fix30([m, d])]; }
    if (m === 'Heshvan' && d === 30) { if (e.y && !longChesh(e.y + 1)) return [longChesh(hy) ? ['Heshvan', 30] : ['Heshvan', 29]]; return [longChesh(hy) ? ['Heshvan', 30] : ['Kislev', 1]]; }
    if (m === 'Kislev' && d === 30) { if (e.y && shortKis(e.y + 1)) return [shortKis(hy) ? ['Kislev', 29] : ['Kislev', 30]]; return [shortKis(hy) ? ['Tevet', 1] : ['Kislev', 30]]; }
    return [[m, d]];
    function fix30(x) { return (x[0] === 'Adar' && x[1] === 30) ? ['Adar', 29] : x; }
  }
  function index(hy) {
    if (idxY[hy]) return idxY[hy];
    const mp = new Map();
    for (const e of data.list) for (const [m, d] of observed(e, hy)) { const k = m + '|' + d; if (!mp.has(k)) mp.set(k, []); mp.get(k).push(e); }
    for (const v of mp.values()) v.sort((a, b) => (b.v - a.v) || ((a.y || 9999) - (b.y || 9999)));
    idxY[hy] = mp; return mp;
  }
  const onDay = (h) => index(h.y).get(h.m + '|' + h.d) || [];
  // the Jewish day now: after shkiah it is already tomorrow's Hebrew date
  function sunsetMs() { try { const t = A.C.zman().times; if (t && t.sunset) { const s = Date.parse(t.sunset); if (Math.abs(s - Date.now()) < 20 * 3600e3 && new Date(s).toDateString() === new Date().toDateString()) return s; } } catch (x) {} const d = new Date(); d.setHours(17, 0, 0, 0); return null; }
  function jday() { const t = A.today0(); const ss = sunsetMs(); const fallback = new Date(); fallback.setHours(18, 0, 0, 0); const after = Date.now() >= (ss || fallback.getTime()); return { civil: after ? A.addD(t, 1) : t, after, ss }; }
  // ---- view
  const GL = { chas: ['חסידישע צדיקים', 'Chassidic'], tan: ['תנאים, אמוראים, נביאים', 'Tannaim & Amoraim'], rish: ['ראשונים און גאונים', 'Rishonim & Geonim'], rab: ['רבנים און פוסקים', 'Rabbonim'], yesh: ['ראשי ישיבות', 'Roshei Yeshiva'], mek: ['מקובלים', 'Mekubalim'] };
  function row(e) {
    const bits = [];
    if (e.dy) bits.push(e.dy.join(' · ')); else if (GL[e.g] && e.g !== 'rab') bits.push(L(GL[e.g][0], GL[e.g][1]));
    if (e.y) bits.push(L('נפטר ', 'passed ') + yStr(e.y));
    const det = [];
    det.push(`<div><b>${L('דאטום', 'Date')}:</b> ${E(dStr(e.d, MI[e.m] || e.m))}${e.y ? ' ' + E(yStr(e.y)) : ''}</div>`);
    if (e.k) det.push(`<div><b>${L('באקאנט ווי', 'Known as')}:</b> <span dir="ltr">${E(e.k)}</span></div>`);
    if (e.p) det.push(`<div><b>${L('קבר', 'Kever')}:</b> <span dir="ltr">${E(e.p)}</span></div>`);
    det.push(`<div class="tz-en" dir="ltr">${E(e.e)}</div>`);
    const s = (e.s || []).map((x) => x.split(':')[0]);
    const src = [s.includes('nt') || s.includes('zx') ? 'NerTzaddik / Zechusam' : '', e.v === 2 && s.includes('hw') ? L('ויקיפעדיע לוח', 'Wikipedia calendar') : '', e.v === 2 && s.includes('wd') ? 'Wikidata' : ''].filter(Boolean).join(' + ');
    det.push(`<div class="tz-src">${e.v === 2 ? '✓ ' + L('באשטעטיגט פון 2 מקורות', 'confirmed by 2 sources') : '? ' + L('נאך נישט באשטעטיגט פון א צווייטן מקור', 'not yet confirmed by a second source')}${src ? ': ' + E(src) : ''}</div>`);
    if (e.x) det.push(`<div class="tz-x">⚠ ${L('אן אנדער מקור שרייבט אנדערש', 'another source differs')}: <span dir="ltr">${E(e.x)}</span></div>`);
    if (/^Adar$/.test(e.m)) det.push(`<div class="tz-src">${L('נפטר אין א פשוט׳ן יאר אין אדר — אין אן עיבור-יאר האלט מען לויט׳ן מנהג אין אדר א׳ אדער אדר ב׳', 'Passed in Adar of a plain year — in a leap year, by custom in Adar I or Adar II')}</div>`);
    return `<details class="tz-row${e.v === 2 ? '' : ' q'}"><summary><span class="tz-ic">🕯️</span><span class="tz-t"><b>${E(e.n)}${e.sx ? ' ' + E(e.sx) : ''}</b>${bits.length ? `<small>${E(bits.join(' · '))}</small>` : ''}</span>${e.v === 2 ? '' : '<span class="tz-q" title="?">?</span>'}</summary><div class="tz-det">${det.join('')}</div></details>`;
  }
  const byGrp = (list) => grp ? list.filter((e) => e.g === grp) : list;
  function chips() { return `<div class="tl-seg tz-g">${[['', 'אלע', 'All']].concat(Object.entries(GL).map(([k, v]) => [k, v[0], v[1]])).map((x) => `<button data-tz-g="${x[0]}" aria-pressed="${grp === x[0]}">${E(L(x[1], x[2]))}</button>`).join('')}</div>`; }
  function vToday(el) {
    const j = jday(); const h = A.heb(j.civil); const list = byGrp(onDay(h));
    const tm = A.heb(A.addD(j.civil, 1)); const nTm = byGrp(onDay(tm)).length;
    const ssTxt = j.ss ? A.hm(j.ss) : '';
    el.innerHTML = `<div class="tz-top"><div class="tz-k">${L('היינט׳ס יארצייט', "Today's yahrzeit")}</div><div class="tz-d">${E(dStr(h.d, h.m))} ${E(yStr(h.y))}</div><small>${j.after ? L('שוין נאך שקיעה — דער אידישער טאג האט זיך אנגעהויבן', 'after shkiah — the Jewish day has begun') : (ssTxt ? L('ביז שקיעה ' + ssTxt + ' — דערנאך: ', 'until shkiah ' + ssTxt + ' — then: ') + E(dStr(tm.d, tm.m)) : '')}</small></div>
      ${chips()}<div class="tz-list">${list.length ? list.map(row).join('') : `<div class="empty">${L('היינט איז נישטא קיין יארצייט אין דער רשימה' + (grp ? ' אין דער גרופע' : ''), 'No yahrzeit on the list today' + (grp ? ' in this group' : ''))}</div>`}</div>
      <button class="tl-btn wide" data-tz-tab="up">📅 ${L('מארגן', 'Tomorrow')}: ${nTm} · ${L('זעט די קומענדיגע 30 טעג', 'see the next 30 days')}</button>
      <p class="tl-foot">${L('דער דאטום ווערט אויסגערעכנט אויפ׳ן טעלעפאן לויט׳ן אידישן לוח און טוישט זיך ביי שקיעה. ✓ = באשטעטיגט פון 2 מקורות; ? = נאך נישט באשטעטיגט. דריקט אויף א נאמען פאר מער אינפא.', 'The date is worked out on the phone from the Jewish calendar and changes at shkiah. ✓ = confirmed by 2 sources; ? = not yet confirmed. Tap a name for more.')}</p>`;
  }
  function vUp(el) {
    const j = jday(); let html = '';
    for (let i = 0; i <= 30; i++) {
      const c = A.addD(j.civil, i); const h = A.heb(c); const list = byGrp(onDay(h)); if (!list.length) continue;
      const eve = A.addD(c, -1);
      html += `<div class="tz-day"><b>${E(dStr(h.d, h.m))}</b><small>${i === 0 ? L('היינט', 'today') : i === 1 ? L('מארגן', 'tomorrow') : E(A.wd(c))} · ${E(A.civil(c))} (${L('הייבט זיך אן ביינאכט ', 'from the evening of ')}${E(A.civil(eve))})</small></div>${list.map(row).join('')}`;
    }
    el.innerHTML = `${chips()}<div class="tz-list">${html || `<div class="empty">${L('קיינע', 'None')}</div>`}</div>`;
  }
  const norm = (s) => String(s || '').toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/ײ/g, 'יי').replace(/װ/g, 'וו').replace(/ױ/g, 'וי').replace(/[״"׳'`.,()\-–]/g, ' ').replace(/\s+/g, ' ').trim();
  const skel = (s) => norm(s).replace(/[אעויה ]/g, '').replace(/[ךםןףץ]/g, (c) => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' })[c]);
  function search(q) {
    const n = norm(q); if (n.length < 2) return [];
    const words = n.split(' ').filter((w) => w.length > 1); const sk = words.map(skel).filter((w) => w.length > 1);
    const out = [];
    for (const e of data.list) {
      if (!e._h) { e._h = norm([e.n, (e.dy || []).join(' '), (e.k || ''), e.e].join(' ')); e._s = skel([e.n, (e.dy || []).join(' ')].join(' ')); }
      let score = 0;
      if (words.every((w) => e._h.includes(w))) score = 2; else if (sk.length && sk.every((w) => e._s.includes(w))) score = 1;
      if (score) out.push([score, e]);
    }
    return out.sort((a, b) => b[0] - a[0] || (b[1].v - a[1].v)).slice(0, 120).map((x) => x[1]);
  }
  function vSearch(el, keep) {
    const mOpts = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'].map((m) => `<option value="${m}"${qM === m ? ' selected' : ''}>${E(mY(m))}</option>`).join('');
    const dOpts = Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}"${qD === i + 1 ? ' selected' : ''}>${A.C.lang === 'en' ? i + 1 : A.gem(i + 1)}</option>`).join('');
    if (!keep) el.innerHTML = `<div class="tl-card"><input class="tl-in" id="tz-q" type="search" placeholder="${L('זוכט א נאמען (למשל: טייטלבוים, דברי חיים, סאטמאר)', 'Search a name (e.g. Teitelbaum, Divrei Chaim, Satmar)')}" value="${E(qText)}" autocomplete="off">
      <div class="tz-two"><label>${L('אדער לויט׳ן דאטום', 'Or by date')}</label><select class="tl-in" id="tz-qd"><option value="0">${L('טאג', 'Day')}</option>${dOpts}</select><select class="tl-in" id="tz-qm"><option value="">${L('חודש', 'Month')}</option>${mOpts}</select></div></div><div class="tz-list" id="tz-res"></div>`;
    const res = el.querySelector('#tz-res'); let list = [], head = '';
    if (qText.trim().length >= 2) { list = search(qText); if (qM || qD) list = list.filter((e) => (!qM || (MI[e.m] || e.m) === qM || ((qM === 'Adar' || /^Adar /.test(qM)) && /^Adar/.test(e.m))) && (!qD || e.d === qD)); head = list.length ? '' : L('נישט געפונען', 'Not found'); }
    else if (qM) { list = data.list.filter((e) => ((MI[e.m] || e.m) === qM || (/^Adar/.test(qM) && /^Adar/.test(e.m) && (qM === 'Adar' || e.m === 'Adar' || (MI[e.m] === qM)))) && (!qD || e.d === qD)); list.sort((a, b) => a.d - b.d || b.v - a.v); head = list.length ? '' : L('קיינע', 'None'); }
    else head = L('שרייבט א נאמען אדער קלייבט א דאטום', 'Type a name or pick a date');
    res.innerHTML = (head ? `<div class="empty">${E(head)}</div>` : '') + list.slice(0, 200).map((e) => `<div class="tz-sd">${E(dStr(e.d, MI[e.m] || e.m))}</div>` + row(e)).join('');
  }
  function draw() {
    const el = A.el; if (!el || !el.isConnected) return;
    if (!data) { el.innerHTML = `<div class="empty">${L('לאדט…', 'Loading…')}</div>`; return; }
    if (tab === 'up') vUp(el); else if (tab === 'q') vSearch(el); else vToday(el);
  }
  function load() {
    if (data) return Promise.resolve(data);
    if (!dataP) dataP = fetch('/data/yahrzeits.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => { data = j; idxY = {}; return j; }).catch((e) => { dataP = null; throw e; });
    return dataP;
  }
  let bound = null, qT = null, tick = null;
  function render(el, api, which) {
    A = Object.assign({}, api, { el }); tab = which || 'tz';
    if (bound !== el) {
      bound = el;
      el.addEventListener('click', (e) => { const g = e.target.closest('[data-tz-g]'); if (g) { grp = g.dataset.tzG; draw(); return; } const t = e.target.closest('[data-tz-tab]'); if (t && A.go) { A.go(t.dataset.tzTab); } });
      el.addEventListener('input', (e) => { if (e.target.id === 'tz-q') { qText = e.target.value; clearTimeout(qT); qT = setTimeout(() => vSearch(el, true), 200); } });
      el.addEventListener('change', (e) => { if (e.target.id === 'tz-qd') { qD = +e.target.value; vSearch(el, true); } if (e.target.id === 'tz-qm') { qM = e.target.value; vSearch(el, true); } });
    }
    draw();
    load().then(draw).catch(() => { if (el.isConnected) el.innerHTML = `<div class="empty">${L('די רשימה האט זיך נישט געלאדנט — פרובירט נאכאמאל שפעטער', 'The list did not load — try again later')}</div>`; });
    // the Jewish day turns at shkiah: redraw then (and every minute while the page is open)
    clearInterval(tick); let last = ''; tick = setInterval(() => { if (!el.isConnected) { clearInterval(tick); return; } if (!data || tab === 'q') return; const h = A.heb(jday().civil); const k = h.y + h.m + h.d; if (last && k !== last) draw(); last = k; }, 60000);
  }
  window.TzYz = { render, _t: { observed, longChesh, shortKis, isLeap, yLen, search: (q) => (data ? search(q) : []), load } };
})();
