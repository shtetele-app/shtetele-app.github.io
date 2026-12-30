/* 💼 ארבעט (Work) — v254 (the user Nov 8 2026 9:41 PM voice note): everything about work for people without college.
   Sub-boxes: 🇺🇸 English from Yiddish · 🇪🇸 Spanish (from Yiddish or English) · 🏗️ every trade/industry A to Z + business basics ·
   🔎 job board (looking for work / looking for a worker, text only, 30 days, word filter, report) · 📝 resume builder + "which job fits me" (v2 jq2: 13 questions each with "קיינס פון די", optional birth step per Shabbos 156a, 122 job kinds in data/jobs.json; v3 jq3 Nov 10: big "optional" line + big skip on the birth step, 324 job kinds incl. 🎓 professions, a page for every job in 🏗️ trades, job picker in the resume).
   Own module and data (site/arbet/), loaded on first use like the recipe book. Word audio: recorded MALE English/Spanish voice only; never a Yiddish voice. */
(function () {
  const BASE = '/arbet/';
  const JAPI = /(^|\.)shtetl\.sites\.tab\.bot$|^localhost$|^127\./.test(location.hostname) ? '' : 'https://shtetl.sites.tab.bot'; // one shared job board for every copy (finisher ddf5e006)
  const jfetch = (p, o) => fetch(JAPI + p, o).catch((e) => (JAPI ? fetch(p, o) : Promise.reject(e)));
  let C = null; const DATA = {}; const LOADING = {};
  const S = { get: (k, d) => { try { const v = JSON.parse(localStorage.getItem('arb_' + k)); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('arb_' + k, JSON.stringify(v)); } catch (e) {} } };
  const yi = () => C.lang !== 'en';
  const L = (a, b) => (yi() ? a : b);
  const E = (s) => C.esc(String(s == null ? '' : s));
  const V = () => window.REC_V || '1';
  function load(name) {
    if (DATA[name]) return Promise.resolve(DATA[name]);
    if (!LOADING[name]) LOADING[name] = fetch(BASE + 'data/' + name + '.json?v=' + V(), { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => { DATA[name] = j; return j; }).catch((e) => { LOADING[name] = null; throw e; });
    return LOADING[name];
  }
  const types = () => (DATA.types && DATA.types.types) || [];
  const typeOf = (id) => types().find((t) => t.id === id);
  const tName = (t) => (t ? L(t.yi, t.en) : '');
  const go = (p) => C.go(['arb'].concat(p));
  function skel() { C.view.innerHTML = '<div class="skel"></div>'.repeat(4); }
  function fail() { C.view.innerHTML = `<p class="ab-empty">${L('עס האט זיך נישט געלאדן, פרובירט נאכאמאל', 'Could not load, try again')}</p>`; }
  async function need(...names) { try { await Promise.all(names.map(load)); return true; } catch (e) { fail(); return false; } }
  // ---- the reading-language chip (Yiddish / English / both), remembered
  function rl() { return S.get('rl', yi() ? 'yi' : 'en'); }
  function rlBar() { const v = rl(); return `<div class="ab-rl" role="group">${[['yi', 'אידיש'], ['both', L('ביידע', 'Both')], ['en', 'English']].map((o) => `<button data-rl="${o[0]}" class="${v === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`; }
  function two(yiT, enT, tag) { // one text in the chosen reading language(s)
    tag = tag || 'p'; const v = rl(); const a = yiT ? `<${tag} class="ab-yi" dir="rtl">${E(yiT)}</${tag}>` : ''; const b = enT ? `<${tag} class="ab-en" dir="ltr">${E(enT)}</${tag}>` : '';
    return v === 'yi' ? (a || b) : v === 'en' ? (b || a) : a + b;
  }
  // ---- male voice only: recorded files first (data/audio_<course>.json), else the phone's English voice when it is a man's voice
  const AU = {}; let curAudio = null;
  function isMale(v, lng) { return !!v && new RegExp('^' + lng, 'i').test(v.lang) && /male|david|guy|james|daniel|george|alex|fred|aaron|arthur|gordon|reed|rishi|tom|mark|christopher|eric|roger|jorge|diego|juan|carlos|pablo|enrique|x-iom|x-tpd|x-iod|x-esd|x-eed|x-gbd|x-rjs/i.test(v.name) && !/female|samantha|karen|victoria|zira|susan|moira|tessa|fiona|ava|allison|kate|serena|martha|nicky|shelley|sandy|flo|grandma|monica|paulina|helena|laura|lucia|elvira|sabina|x-iol|x-iog|x-tpf|x-sfg|x-esf|x-eef|x-eea|x-eec|x-gbb|x-gba|x-gbc|x-gbg/i.test(v.name); }
  async function say(text, lng) {
    lng = lng || 'en'; text = String(text || '').trim(); if (!text) return;
    try { if (curAudio) { curAudio.pause(); curAudio = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    try { if (!AU[lng]) AU[lng] = await load('audio_' + lng).catch(() => ({ files: {} })); } catch (e) { AU[lng] = { files: {} }; }
    const f = (AU[lng].files || {})[text];
    if (f) { curAudio = new Audio(BASE + 'audio/' + f); curAudio.play().catch(() => {}); return; }
    const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    const v = vs.find((x) => isMale(x, lng === 'es' ? 'es' : 'en'));
    if (!v) { toast(L('פאר דעם איז נאך נישטא קיין רעקארדינג, לייענט די "זאג" שורה', 'No man\u2019s voice for this yet — read the sound line')); return; }
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.85; speechSynthesis.speak(u);
  }
  function toast(t) { let el = document.getElementById('abtoast'); if (!el) { el = document.createElement('div'); el.id = 'abtoast'; el.className = 'ab-toast'; document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }

  // ================= HOME
  const BOXES = [
    ['en', '🔤', 'ענגליש', 'English', 'פון ABC ביז ענגליש פאר ארבעט', 'From the ABC to work English'],
    ['es', '💬', 'שפאניש', 'Spanish', 'פון אידיש אדער ענגליש · שפאניש פאר ארבעט', 'From Yiddish or English · work Spanish'],
    ['ind', '🏗️', 'פאכן און ביזנעס', 'Trades and businesses', 'יעדע ארבעט פון א ביז ת — ווי עס ארבעט', 'Every kind of work A to Z — how it works'],
    ['jobs', '🔎', 'זוכן ארבעט · זוכן ארבעטער', 'Find work · find a worker', 'מודעות: איך זוך ארבעט / איך זוך אן ארבעטער', 'Posts: looking for work / looking for a worker'],
    ['cv', '📝', 'רעזומע · וועלכע ארבעט פאסט פאר מיר', 'Resume · which job fits me', 'שרייבט א רעזומע · א קורצער טעסט', 'Write a resume · a short quiz'],
  ];
  async function pHome() {
    C.setHead(L('💼 ארבעט', '💼 Work'));
    if (!(await need('types'))) return;
    C.view.innerHTML = `<div class="ab">
      <p class="ab-lead">${L('אלעס וועגן ארבעט — קלאר, שריט ביי שריט, פון א ביז ת. פאר יעדן, אויך אן קאלעדזש.', 'Everything about work — clear, step by step, A to Z. For everyone, also without college.')}</p>
      <div class="ab-boxes">${BOXES.map((b) => `<button class="ab-box" data-go="${b[0]}"><span class="ab-bi">${b[1]}</span><span class="ab-bt"><b>${L(b[2], b[3])}</b><small>${L(b[4], b[5])}</small></span><span class="ab-go">›</span></button>`).join('')}</div>
      <h3 class="ab-h">${L('32 סארטן ארבעט', 'The 32 kinds of work')}</h3>
      ${typeGrid()}
    </div>`;
  }
  function typeGrid(sel) { return `<div class="ab-types">${types().map((t) => `<button class="ab-type${sel === t.id ? ' on' : ''}" data-type="${t.id}"><i>${t.icon}</i><b>${E(tName(t))}</b><small>${t.n}</small></button>`).join('')}</div>`; }

  // ================= COURSES (English / Spanish / business basics)
  const CRS = { en: ['🔤', 'ענגליש', 'English'], es: ['💬', 'שפאניש', 'Spanish'], biz: ['📊', 'ווי א ביזנעס ארבעט', 'How a business works'] };
  const done = (c) => S.get('done_' + c, []);
  function allLessons(d) { const out = []; (d.units || []).forEach((u) => (u.lessons || []).forEach((l) => out.push([u, l]))); return out; }
  function fromEn() { return S.get('esfrom', yi() ? 'yi' : 'en') === 'en'; } // Spanish: from English instead of from Yiddish
  async function pCourse(c, lid) {
    const cr = CRS[c]; if (!cr) return pHome();
    C.setHead(cr[0] + ' ' + L(cr[1], cr[2]));
    if (!(await need(c))) return;
    const d = DATA[c]; const all = allLessons(d);
    if (lid) { const k = all.findIndex((x) => x[1].id === lid); if (k >= 0) return pLesson(c, all, k); }
    const dn = done(c);
    const esT = c === 'es' ? `<div class="ab-rl ab-from">${[['yi', 'פון אידיש'], ['en', 'From English']].map((o) => `<button data-esfrom="${o[0]}" class="${(fromEn() ? 'en' : 'yi') === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>` : '';
    const nxt = all.find((x) => !dn.includes(x[1].id));
    C.view.innerHTML = `<div class="ab">${esT}
      ${all.length ? `<p class="ab-note">${L('לעקציעס', 'Lessons')}: ${all.length} · ✅ ${dn.filter((x) => all.some((y) => y[1].id === x)).length}</p>` : `<p class="ab-empty">${L('די לעקציעס קומען באלד', 'The lessons are coming soon')}</p>`}
      ${nxt ? `<button class="ab-big" data-les="${nxt[1].id}">▶️ ${L('ווייטער לערנען', 'Continue')}: ${E(L(nxt[1].yi.title, nxt[1].en.title))}</button>` : ''}
      ${(d.units || []).map((u) => `<h3 class="ab-h">${u.icon || ''} ${E(L(u.yi, u.en))}</h3><div class="ab-list">${(u.lessons || []).map((l) => `<button class="ab-row" data-les="${l.id}"><span class="ab-ck">${dn.includes(l.id) ? '✅' : '○'}</span><span><b>${E(L(l.yi.title, l.en.title))}</b>${l.yi && l.yi.intro ? `<small>${E(L(l.yi.intro, l.en.intro))}</small>` : ''}</span></button>`).join('')}</div>`).join('')}
    </div>`;
    C.view.querySelectorAll('[data-les]').forEach((b) => (b.onclick = () => go([c, b.dataset.les])));
    C.view.querySelectorAll('[data-esfrom]').forEach((b) => (b.onclick = () => { S.set('esfrom', b.dataset.esfrom); pCourse(c); }));
  }
  function mean(it, c) { return c === 'es' && fromEn() ? (it.en || it.yi) : (it.yi || it.en); }
  function sound(it, c) { return c === 'es' && fromEn() ? (it.say_en || '') : (it.say || ''); }
  function lng(c) { return c === 'es' ? 'es' : 'en'; }
  function spk(c, w) { return c === 'biz' || !w ? '' : `<button class="ab-spk" data-say="${E(w)}" data-lng="${lng(c)}" aria-label="listen">🔊</button>`; }
  function noteT(b, c) { // notes: Yiddish, or English when the Spanish course runs "from English"; the reading chip decides in the business course
    if (c === 'biz') return two(b.yi, b.en);
    if (c === 'es' && fromEn()) return `<p dir="ltr" class="ab-en">${E(b.en || b.yi)}</p>`;
    const v = rl(); return v === 'en' ? `<p dir="ltr" class="ab-en">${E(b.en || b.yi)}</p>` : v === 'both' ? two(b.yi, b.en) : `<p dir="rtl" class="ab-yi">${E(b.yi || b.en)}</p>`;
  }
  function block(b, c) {
    const dr = c === 'biz' ? '' : ' dir="ltr"';
    if (b.t === 'note') return `<div class="ab-noteb">${noteT(b, c)}</div>`;
    if (b.t === 'letters') return `<div class="ab-lets">${(b.items || []).map((x) => `<div class="ab-let"><button class="ab-L" data-say="${E((x.L || '').split(' ')[0])}" data-lng="${lng(c)}" dir="ltr">${E(x.L)}</button><div class="ab-li"><span>${L('נאמען', 'Name')}: <b>${E(x.name)}</b></span><span>${L('סאונד', 'Sound')}: <b>${E(x.sound)}</b></span>${x.ex ? `<span dir="ltr" class="ab-ex">${E(x.ex)} ${spk(c, x.ex)}</span><span>${E(c === 'es' && fromEn() ? (x.ex_en || x.ex_yi) : x.ex_yi)}${x.ex_say ? ` · <i>${E(x.ex_say)}</i>` : ''}</span>` : ''}</div></div>`).join('')}</div>`;
    if (b.t === 'words' || b.t === 'sent') return `<div class="ab-words${b.t === 'sent' ? ' ab-sent' : ''}">${(b.items || []).map((x) => `<div class="ab-w"><div class="ab-wt"><b${dr}>${E(x.w)}</b>${spk(c, x.w)}</div><div class="ab-wm">${E(mean(x, c))}</div>${sound(x, c) ? `<div class="ab-ws">🗣️ ${E(sound(x, c))}</div>` : ''}</div>`).join('')}</div>`;
    if (b.t === 'dialog') return `<div class="ab-dlg">${(b.items || []).map((x, n) => `<div class="ab-d ${n % 2 ? 'r' : 'l'}"><small>${E(x.who || '')}</small><div class="ab-wt"><b${dr}>${E(x.w)}</b>${spk(c, x.w)}</div><div class="ab-wm">${E(mean(x, c))}</div></div>`).join('')}</div>`;
    if (b.t === 'table') return `<div class="ab-tw"><table class="ab-tab">${(b.rows || []).map((r, n) => `<tr>${r.map((x) => `<td${/[\u0590-\u05FF]/.test(x) ? ' dir="rtl"' : ' dir="ltr"'}>${n === 0 && b.head ? `<b>${E(x)}</b>` : E(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    return '';
  }
  function quizHTML(q, c) {
    if (!q || !q.length) return '';
    const qt = (x) => (c === 'es' && fromEn() ? x.en || x.yi : c === 'biz' ? L(x.yi, x.en) : rl() === 'en' ? x.en || x.yi : x.yi || x.en);
    return `<h3 class="ab-h">✏️ ${L('פרובירט אליין', 'Try it yourself')}</h3><div class="ab-quiz">${q.map((x, n) => `<div class="ab-q" data-a="${x.a}"><p>${n + 1}. ${E(qt(x))}</p>${(x.opts || []).map((o, k) => `<button data-o="${k}" dir="auto">${E(o)}</button>`).join('')}</div>`).join('')}<p class="ab-score" id="abscore"></p></div>`;
  }
  function wireQuiz(onAll) {
    const qs = [...C.view.querySelectorAll('.ab-q')]; let right = 0, answered = 0;
    qs.forEach((q) => q.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      if (q.dataset.done) return; q.dataset.done = 1; answered++;
      const ok = +b.dataset.o === +q.dataset.a; if (ok) right++;
      b.classList.add(ok ? 'ok' : 'no'); if (!ok) { const r = q.querySelector(`[data-o="${q.dataset.a}"]`); if (r) r.classList.add('ok'); }
      if (answered === qs.length) { const el = document.getElementById('abscore'); if (el) el.textContent = `${right === qs.length ? '🎉 ' : ''}${L('ריכטיג', 'Right')}: ${right} / ${qs.length}`; if (onAll) onAll(right, qs.length); }
    })));
  }
  function pLesson(c, all, k) {
    const [u, l] = all[k]; const T = (o) => (c === 'es' && fromEn() ? o.en : c === 'biz' ? L(o.yi, o.en) : rl() === 'en' ? o.en : o.yi) || o.yi || o.en;
    C.setHead(CRS[c][0] + ' ' + E(T({ yi: l.yi.title, en: l.en.title })));
    const nx = all[k + 1], pv = all[k - 1];
    C.view.innerHTML = `<div class="ab ab-les">${c === 'es' ? '' : rlBar()}
      <p class="ab-unit">${u.icon || ''} ${E(L(u.yi, u.en))} · ${k + 1}/${all.length}</p>
      <h2 class="ab-t">${E(T({ yi: l.yi.title, en: l.en.title }))}</h2>
      ${l.yi.intro || l.en.intro ? `<p class="ab-intro">${E(T({ yi: l.yi.intro, en: l.en.intro }))}</p>` : ''}
      ${(l.blocks || []).map((b) => block(b, c)).join('')}
      ${quizHTML(l.quiz, c)}
      <button class="ab-big" id="abdone">${done(c).includes(l.id) ? '✅ ' + L('געלערנט', 'Learned') : '☑️ ' + L('איך האב עס געלערנט', 'I learned it')}</button>
      ${nx ? `<button class="ab-next" data-les="${nx[1].id}">➡️ ${L('ווייטער', 'Next')}: ${E(T({ yi: nx[1].yi.title, en: nx[1].en.title }))}</button>` : `<button class="ab-next" data-back="1">🏁 ${L('פארטיג! צוריק צו די לעקציעס', 'Finished! Back to the lessons')}</button>`}
      ${pv ? `<button class="ab-prev" data-les="${pv[1].id}">⬅️ ${E(T({ yi: pv[1].yi.title, en: pv[1].en.title }))}</button>` : ''}
    </div>`;
    const mark = () => { const d = done(c); if (!d.includes(l.id)) { d.push(l.id); S.set('done_' + c, d); } const b = document.getElementById('abdone'); if (b) b.textContent = '✅ ' + L('געלערנט', 'Learned'); };
    document.getElementById('abdone').onclick = mark;
    wireQuiz((r, n) => { if (r >= Math.ceil(n * 0.6)) mark(); });
    C.view.querySelectorAll('[data-les]').forEach((b) => (b.onclick = () => go([c, b.dataset.les])));
    C.view.querySelectorAll('[data-back]').forEach((b) => (b.onclick = () => go([c])));
    window.scrollTo(0, 0);
  }

  // ================= INDUSTRIES
  const SEC = [['what', 'וואס איז די ארבעט', 'What the work is', '🧭'], ['day', 'א טאג ביי דער ארבעט', 'A day at work', '🕗'], ['skills', 'וואס מען דארף קענען', 'Skills you need', '🧠'], ['tools', 'טולס און פראגראמען', 'Tools and programs', '🧰'],
    ['learn', 'ווי לערנט מען עס (קורסן, לייסענס)', 'How you learn it (courses, licences)', '🎓'], ['pay', 'וויפיל צאלט עס', 'What it pays', '💵'], ['start', 'ווי הייבט מען אן', 'How to start', '🚀'], ['own', 'אייגענע ביזנעס', 'Your own business', '🏪']];
  let ALLI = null; /*jq3: every job kind in jobs.json gets a page here — the 47 full pages plus one generated from jobs.json for each job that has none */
  function allInds() {
    if (ALLI && ALLI.n === jobsL().length) return ALLI.a;
    const hide = new Set(DATA.jobs.hide_ind || []); // the user Nov 10 9:14 AM: no mohel job
    const base = (DATA.ind.industries || []).filter((x) => !hide.has(x.id)); const have = new Set(base.map((x) => x.id));
    const hi = new Set(jobsL().filter((j) => j.hi && j.ind).map((j) => j.ind));
    base.forEach((x) => { if (hi.has(x.id)) x.hi = 1; });
    jobsL().forEach((j) => { if (j.ind || have.has(j.id)) return; have.add(j.id);
      base.push({ id: j.id, type: j.t, icon: j.icon, gen: 1, hi: j.hi ? 1 : 0, rel: j.rel || '', yi: { title: j.yi, summary: j.d, skills: [j.sk], start: [j.nx] }, en: { title: j.en, summary: j.en_d, skills: [j.en_sk], start: [j.en_nx] } }); });
    const ord = types().map((t) => t.id); const pos = (x) => { const k = ord.indexOf(x.type); return k < 0 ? 99 : k; };
    base.sort((p, q) => pos(p) - pos(q) || (p.gen || 0) - (q.gen || 0)); // grouped by kind, full pages first
    ALLI = { n: jobsL().length, a: base }; return base;
  }
  async function pInd(a, b) {
    C.setHead(L('🏗️ פאכן און ביזנעס', '🏗️ Trades and businesses'));
    if (!(await need('types', 'ind', 'jobs'))) return;
    const inds = allInds();
    if (a === 't') return pType(b);
    if (a) { const k = inds.findIndex((x) => x.id === a); if (k >= 0) return pIndPage(inds, k); }
    const q = (S.get('indq', '') || '').trim();
    C.view.innerHTML = `<div class="ab">
      <button class="ab-box ab-wide" data-go="biz"><span class="ab-bi">📊</span><span class="ab-bt"><b>${L('ווי א ביזנעס ארבעט', 'How a business works')}</b><small>${L('געלט, פראפיט, אינוואיסעס, לייסענס, LLC, טאקסעס, אנשטעלן', 'Money, profit, invoices, licence, LLC, taxes, hiring')}</small></span><span class="ab-go">›</span></button>
      <input type="search" id="abq" placeholder="🔎 ${L('זוכט אן ארבעט…', 'Search a job…')}" value="${E(q)}">
      <div id="abres"></div>
      <h3 class="ab-h">${L('לויט די 32 סארטן', 'By the 32 kinds')}</h3>${typeGrid()}
      <p class="ab-note">${L('ארבעטן אין דעם באקס', 'Jobs in this box')}: ${inds.length}</p></div>`;
    const res = document.getElementById('abres'); const inp = document.getElementById('abq');
    const draw = () => { const s = inp.value.trim().toLowerCase(); S.set('indq', s); if (!s) { res.innerHTML = ''; return; } const hit = inds.filter((x) => (x.yi.title + ' ' + x.en.title + ' ' + (x.yi.summary || '') + ' ' + (x.en.summary || '') + ' ' + tName(typeOf(x.type))).toLowerCase().includes(s)); res.innerHTML = `<div class="ab-list">${hit.map(indRow).join('') || `<p class="ab-empty">${L('נישט געפונען', 'Nothing found')}</p>`}</div>`; };
    inp.oninput = draw; draw();
  }
  const indRow = (x) => `<button class="ab-row" data-ind="${x.id}"><span class="ab-ic">${x.icon || '💼'}</span><span><b>${E(L(x.yi.title, x.en.title))}${x.hi ? ' <em class="ab-hi">🎓</em>' : ''}</b><small>${E(L(x.yi.summary, x.en.summary))}</small></span></button>`;
  function pType(tid) {
    const t = typeOf(tid); if (!t) return go(['ind']);
    C.setHead(t.icon + ' ' + E(tName(t)));
    const inds = allInds().filter((x) => x.type === tid);
    C.view.innerHTML = `<div class="ab"><p class="ab-lead">${t.icon} <b>${E(tName(t))}</b> — ${E(L(t.yi_sub, t.en_sub))}</p>
      ${tid === 'biz' ? `<button class="ab-box ab-wide" data-go="biz"><span class="ab-bi">📊</span><span class="ab-bt"><b>${L('ווי א ביזנעס ארבעט', 'How a business works')}</b><small>${L('געלט, פראפיט, אינוואיסעס, לייסענס, LLC, טאקסעס, אנשטעלן', 'Money, profit, invoices, licence, LLC, taxes, hiring')}</small></span><span class="ab-go">›</span></button>` : ''}<div class="ab-list">${inds.map(indRow).join('') || (tid === 'biz' ? '' : `<p class="ab-empty">${L('די בלעטער פאר דעם סארט קומען באלד', 'Pages for this kind are coming soon')}</p>`)}</div>
      <button class="ab-big" data-jobs="${tid}">🔎 ${L('מודעות פאר', 'Job posts for')} ${E(tName(t))}</button>
      <h3 class="ab-h">${L('אנדערע סארטן', 'Other kinds')}</h3>${typeGrid(tid)}</div>`;
  }
  function pIndPage(inds, k) {
    const x = inds[k]; const t = typeOf(x.type); const nx = inds[k + 1]; const pv = inds[k - 1];
    C.setHead((x.icon || '💼') + ' ' + E(L(x.yi.title, x.en.title)));
    C.view.innerHTML = `<div class="ab ab-ind">${rlBar()}
      <h2 class="ab-t">${x.icon || ''} ${two(x.yi.title, x.en.title, 'span')}</h2>
      ${t ? `<button class="ab-chip" data-type="${t.id}">${t.icon} ${E(tName(t))}</button>` : ''}
      ${x.hi ? `<p class="ab-hitag">🎓 ${L('א פראפעסיע — דארף א דיגרי אדער לייסענס (יארן לערנען)', 'A profession — needs a degree or licence (years of study)')}</p>` : ''}
      <div class="ab-sum">${two(x.yi.summary, x.en.summary)}</div>
      ${SEC.map((s) => { const a = x.yi[s[0]] || [], b = x.en[s[0]] || []; if (!a.length && !b.length) return ''; const n = Math.max(a.length, b.length); let h = ''; for (let i = 0; i < n; i++) h += `<li>${two(a[i], b[i], 'div')}</li>`; return `<details class="ab-sec" ${['what', 'learn', 'start'].includes(s[0]) || x.gen ? 'open' : ''}><summary>${s[3]} ${L(s[1], s[2])}</summary><ul>${h}</ul></details>`; }).join('')}
      ${x.thin ? `<p class="ab-thin">⚠️ ${L('נישט אלעס האבן מיר געקענט טשעקן — פרעגט נאך', 'Not everything could be confirmed — check')}: ${E(x.thin)}</p>` : ''}
      ${(x.sources || []).length ? `<details class="ab-srcs"><summary>📚 ${L('מקורות', 'Sources')} (${x.sources.length})</summary>${x.sources.map((s) => { const m = String(s).match(/https?:\/\/\S+/); return `<p dir="ltr">${m ? `<a href="${E(m[0])}" target="_blank" rel="noopener">${E(String(s).replace(m[0], '').replace(/[\s—–-]+$/, '') || m[0])}</a>` : E(s)}</p>`; }).join('')}</details>` : ''}
      <p class="ab-note">${L('פרייזן, חוקים און לייסענסעס טוישן זיך — פרעגט אלעמאל נאך ביים אפיציעלן אפיס.', 'Pay, laws and licences change — always check with the official office.')}</p>
      ${(() => { const r = x.rel && inds.find((y) => y.id === x.rel); return r ? `<button class="ab-big" data-ind="${r.id}">📖 ${L('אויך לייענען', 'Also read')}: ${r.icon || ''} ${E(L(r.yi.title, r.en.title))}</button>` : ''; })()}
      <button class="ab-big" data-jobs="${x.type}">🔎 ${L('מודעות פאר דעם סארט ארבעט', 'Job posts for this kind of work')}</button>
      ${nx ? `<button class="ab-next" data-ind="${nx.id}">➡️ ${L('ווייטער', 'Next')}: ${E(L(nx.yi.title, nx.en.title))}</button>` : ''}
      ${pv ? `<button class="ab-prev" data-ind="${pv.id}">⬅️ ${E(L(pv.yi.title, pv.en.title))}</button>` : ''}
    </div>`;
    window.scrollTo(0, 0);
  }

  // ================= JOB BOARD
  const AREAS = [['bk', 'ברוקלין', 'Brooklyn'], ['mh', 'מאנהעטן', 'Manhattan'], ['qn', 'קווינס / סטעטן איילענד / בראנקס', 'Queens / Staten Island / Bronx'], ['rk', 'ראקלאנד קאונטי', 'Rockland County'], ['or', 'אראנדזש קאונטי', 'Orange County'], ['ny', 'אנדערע ניו יארק', 'Other New York'], ['nj', 'ניו דזשערזי', 'New Jersey'], ['us', 'אנדערש אין אמעריקע', 'Elsewhere in the US'], ['far', 'פון דער היים (רימאוט)', 'From home (remote)'], ['xx', 'אנדערש', 'Other']];
  const areaN = (id) => { const a = AREAS.find((x) => x[0] === id); return a ? L(a[1], a[2]) : ''; };
  const dev = () => { let d = S.get('dev', ''); if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(12))).map((b) => b.toString(16).padStart(2, '0')).join(''); S.set('dev', d); } return d; };
  // the same filter the server runs (the server is the real check): no links, no bad words
  const LINK = /(https?:|www\.|\b[a-z0-9-]+\.(com|net|org|info|biz|io|co|us|ly|me|app|xyz|site|online|shop)\b|t\.me\/|wa\.me\/|bit\.ly)/i;
  const BAD = /\b(fuck|shit|bitch|bastard|asshole|dick|pussy|cunt|whore|slut|porn|sex|xxx|nude|nazi|kill|casino|bet365|crypto ?pump|onlyfans)\w*/i;
  function badText(s) { return LINK.test(s) ? 'link' : BAD.test(s) ? 'word' : ''; }
  const fmtD = (t) => { try { return new Date(t).toLocaleDateString(yi() ? 'en-US' : 'en-US', { month: 'short', day: 'numeric' }); } catch (e) { return ''; } };
  async function pJobs(a) {
    C.setHead(L('🔎 זוכן ארבעט · זוכן ארבעטער', '🔎 Find work · find a worker'));
    if (!(await need('types'))) return;
    if (a === 'new') return pPost();
    const st = S.get('jf', { k: 'worker', t: '', ar: '' }); if (a && typeOf(a)) { st.t = a; S.set('jf', st); }
    C.view.innerHTML = `<div class="ab">
      <div class="ab-tabs"><button data-k="worker" class="${st.k === 'worker' ? 'on' : ''}">🧑‍🔧 ${L('זוכט אן ארבעטער', 'Looking for a worker')}</button><button data-k="work" class="${st.k === 'work' ? 'on' : ''}">🙋 ${L('זוכט ארבעט', 'Looking for work')}</button></div>
      <p class="ab-note">${st.k === 'worker' ? L('מודעות פון בעלי בתים / ביזנעסער וואס דארפן אן ארבעטער.', 'Posts from employers / businesses who need a worker.') : L('מודעות פון מענטשן וואס זוכן ארבעט.', 'Posts from people who are looking for work.')}</p>
      <div class="ab-filt"><select id="abft"><option value="">${L('אלע 32 סארטן', 'All 32 kinds')}</option>${types().map((t) => `<option value="${t.id}"${st.t === t.id ? ' selected' : ''}>${t.icon} ${E(tName(t))}</option>`).join('')}</select>
      <select id="abfa"><option value="">${L('אלע ערטער', 'All areas')}</option>${AREAS.map((x) => `<option value="${x[0]}"${st.ar === x[0] ? ' selected' : ''}>${E(L(x[1], x[2]))}</option>`).join('')}</select></div>
      <button class="ab-big" id="abpost">➕ ${L('לייגט אריין א מודעה', 'Add a post')}</button>
      <div id="abjl"><div class="skel"></div></div>
      <p class="ab-note">${L('א נייע מודעה גייט ארויף נאכדעם וואס זי ווערט אפראווט, און בלייבט 30 טעג. נאר טעקסט, קיין בילדער און קיין לינקס. זייט פארזיכטיג: גיט קיינמאל נישט קיין געלט פאראויס, קיין סאשעל סעקיוריטי אדער באנק נומער איבער טעלעפאן. זעט איר עפעס נישט שיין? דריקט 🚩.', 'A new post goes up after it is approved, and stays 30 days. Text only, no pictures and no links. Be careful: never pay money up front or give a Social Security or bank number on the phone. See something wrong — press 🚩.')}</p></div>`;
    C.view.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { st.k = b.dataset.k; S.set('jf', st); pJobs(); }));
    document.getElementById('abft').onchange = (e) => { st.t = e.target.value; S.set('jf', st); list(); };
    document.getElementById('abfa').onchange = (e) => { st.ar = e.target.value; S.set('jf', st); list(); };
    document.getElementById('abpost').onclick = () => go(['jobs', 'new']);
    async function list() {
      const el = document.getElementById('abjl'); if (!el) return;
      try {
        const r = await jfetch('/api/jobs?kind=' + st.k + (st.t ? '&type=' + st.t : '') + (st.ar ? '&area=' + st.ar : '') + '&dev=' + encodeURIComponent(dev()), { cache: 'no-store' }); const j = await r.json(); if (!j.ok) throw 0;
        const mine = S.get('mine', []); /*v270pend: this phone's own waiting posts first, marked ווארט*/
        el.innerHTML = (j.mine || []).concat(j.posts || []).map((p) => { const t = typeOf(p.type); return `<div class="ab-post${p.pend ? ' ab-pend' : ''}" data-id="${p.id}">${p.pend ? `<div class="ab-wait">⏳ ${L('ווארט אויף אפרואוועל — נאר איר זעט עס יעצט', 'Waiting for approval — only you see it now')}</div>` : ''}<div class="ab-ph"><b dir="auto">${E(p.title)}</b><small>${fmtD(p.at)}</small></div>
          <div class="ab-pm">${t ? `<span>${t.icon} ${E(tName(t))}</span>` : ''}${p.area ? `<span>📍 ${E(areaN(p.area))}${p.place ? ' · ' + E(p.place) : ''}</span>` : ''}</div>
          ${p.text ? `<p dir="auto">${E(p.text)}</p>` : ''}
          <div class="ab-pc">${p.phone ? `<a class="ab-call" href="tel:${E(p.phone.replace(/[^0-9+]/g, ''))}">📞 ${E(p.phone)}</a>` : ''}${p.email ? `<a class="ab-call" href="mailto:${E(p.email)}">✉️ ${E(p.email)}</a>` : ''}</div>
          <div class="ab-pa">${p.pend || mine.includes(p.id) ? `<button data-del="${p.id}">🗑️ ${L('אראפנעמען מיין מודעה', 'Remove my post')}</button>` : `<button data-rep="${p.id}">🚩 ${L('ריפארטן', 'Report')}</button>`}</div></div>`; }).join('') || `<p class="ab-empty">${L('נאך נישטא קיין מודעות דא. זייט דער ערשטער!', 'No posts here yet. Be the first!')}</p>`;
        el.querySelectorAll('[data-rep]').forEach((b) => (b.onclick = async () => { if (!confirm(L('ריפארטן די מודעה צום באלעבאס?', 'Report this post to the owner?'))) return; try { await jfetch('/api/jobs/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: +b.dataset.rep, dev: dev() }) }); } catch (e) {} b.disabled = true; b.textContent = '✅ ' + L('ריפארטעד, א דאנק', 'Reported, thank you'); }));
        el.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => { if (!confirm(L('אראפנעמען?', 'Remove it?'))) return; try { await jfetch('/api/jobs/mine-del', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: +b.dataset.del, dev: dev() }) }); } catch (e) {} list(); }));
      } catch (e) { el.innerHTML = `<p class="ab-empty">${L('די מודעות האבן זיך נישט געלאדן (אפשר שבת אדער קיין קאנעקשן). פרובירט שפעטער.', 'The posts did not load (maybe Shabbos or no internet). Try later.')}</p>`; }
    }
    list();
  }
  function pPost() {
    C.setHead(L('➕ א נייע מודעה', '➕ A new post'));
    const st = S.get('jf', { k: 'worker', t: '', ar: '' }); const dr = S.get('jdraft', {});
    C.view.innerHTML = `<div class="ab ab-form">
      <label>${L('וואס זוכט איר?', 'What are you looking for?')}</label>
      <div class="ab-tabs"><button type="button" data-k="worker" class="${(dr.kind || st.k) === 'worker' ? 'on' : ''}">🧑‍🔧 ${L('אן ארבעטער', 'A worker')}</button><button type="button" data-k="work" class="${(dr.kind || st.k) === 'work' ? 'on' : ''}">🙋 ${L('ארבעט', 'Work')}</button></div>
      <label for="abt">${L('קעפל (למשל: "דארף א בוקקיפער, 3 טעג א וואך")', 'Title (e.g. "Need a bookkeeper, 3 days a week")')}</label><input id="abt" maxlength="80" dir="auto" value="${E(dr.title || '')}">
      <label for="abty">${L('סארט ארבעט', 'Kind of work')}</label><select id="abty"><option value="">—</option>${types().map((t) => `<option value="${t.id}"${(dr.type || st.t) === t.id ? ' selected' : ''}>${t.n}. ${t.icon} ${E(tName(t))}</option>`).join('')}</select>
      <label for="abar">${L('ארט', 'Area')}</label><select id="abar"><option value="">—</option>${AREAS.map((x) => `<option value="${x[0]}"${(dr.area || st.ar) === x[0] ? ' selected' : ''}>${E(L(x[1], x[2]))}</option>`).join('')}</select>
      <input id="abpl" maxlength="40" dir="auto" placeholder="${L('גאס / שטאט (נישט מוז)', 'Street / town (optional)')}" value="${E(dr.place || '')}">
      <label for="abtx">${L('קורצע באשרייבונג (וואס, ווען, וויפיל שעה, וואס מען דארף קענען)', 'Short text (what, when, how many hours, what is needed)')}</label><textarea id="abtx" maxlength="600" rows="5" dir="auto">${E(dr.text || '')}</textarea>
      <label for="abph">📞 ${L('טעלעפאן', 'Phone')}</label><input id="abph" type="tel" inputmode="tel" maxlength="20" dir="ltr" value="${E(dr.phone || '')}">
      <label for="abem">✉️ ${L('אימעיל (נישט מוז)', 'Email (optional)')}</label><input id="abem" type="email" inputmode="email" maxlength="80" dir="ltr" value="${E(dr.email || '')}">
      <p class="ab-note">⚠️ ${L('דער טעלעפאן / אימעיל וועט יעדער קענען זען. נאר טעקסט — קיין לינקס, קיין שלעכטע ווערטער. די מודעה בלייבט 30 טעג.', 'Everyone will see the phone / email. Text only — no links, no bad words. The post stays 30 days.')}</p>
      <p class="ab-err" id="aberr"></p>
      <button class="ab-big" id="absend">📤 ${L('ארויפלייגן', 'Post it')}</button></div>`;
    let kind = dr.kind || st.k;
    C.view.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { kind = b.dataset.k; C.view.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', x === b)); }));
    const val = () => ({ kind, title: abt.value.trim(), type: abty.value, area: abar.value, place: abpl.value.trim(), text: abtx.value.trim(), phone: abph.value.trim(), email: abem.value.trim() });
    const abt = document.getElementById('abt'), abty = document.getElementById('abty'), abar = document.getElementById('abar'), abpl = document.getElementById('abpl'), abtx = document.getElementById('abtx'), abph = document.getElementById('abph'), abem = document.getElementById('abem');
    C.view.querySelectorAll('input,textarea,select').forEach((x) => (x.oninput = x.onchange = () => S.set('jdraft', val())));
    document.getElementById('absend').onclick = async () => {
      const v = val(); const er = document.getElementById('aberr'); er.textContent = '';
      if (v.title.length < 4) { er.textContent = L('שרייבט א קעפל', 'Write a title'); return; }
      if (!v.type) { er.textContent = L('קלייבט א סארט ארבעט', 'Choose a kind of work'); return; }
      if (!v.area) { er.textContent = L('קלייבט אן ארט', 'Choose an area'); return; }
      if (v.phone.replace(/\D/g, '').length < 7 && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v.email)) { er.textContent = L('שרייבט א טעלעפאן אדער אימעיל', 'Write a phone or an email'); return; }
      const bd = badText(v.title + ' ' + v.text + ' ' + v.place); if (bd) { er.textContent = bd === 'link' ? L('ביטע קיין לינקס / וועבסייטס', 'No links / websites please') : L('ביטע שרייבט שיין, קיין שלעכטע ווערטער', 'Please write nicely, no bad words'); return; }
      const btn = document.getElementById('absend'); btn.disabled = true;
      try {
        const r = await jfetch('/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: dev() }, v)) }); const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) { er.textContent = j.msg === 'link' ? L('קיין לינקס ביטע', 'No links please') : j.msg === 'word' ? L('ביטע קיין שלעכטע ווערטער', 'Please, no bad words') : j.msg === 'many' ? L('צו פיל מודעות היינט, פרובירט מארגן', 'Too many posts today, try tomorrow') : L('עס איז נישט אריין, פרובירט נאכאמאל', 'It did not go in, try again'); btn.disabled = false; return; }
        const m = S.get('mine', []); m.push(j.id); S.set('mine', m.slice(-50)); S.set('jdraft', {}); const f = S.get('jf', {}); f.k = v.kind; f.t = ''; f.ar = ''; S.set('jf', f);
        /*v270pend*/ C.view.innerHTML = `<div class="ab"><div class="ab-done" id="abdone"><div class="ab-done-i">✅</div><p><b>${L('א דאנק!', 'Thank you!')}</b></p><p>${L('די מודעה ווארט אויף אן אפרואוועל און וועט באלד ארויפגיין.', 'Your post is waiting for approval and will go up soon.')}</p><p class="ab-note">${L('ביז דאן זעט נאר איר עס, מיט ⏳ ווארט. איר קענט עס אראפנעמען פון דעם טעלעפאן.', 'Until then only you see it, marked ⏳ waiting. You can remove it from this phone.')}</p><button class="ab-big" id="abback">${L('צוריק צו די מודעות', 'Back to the posts')}</button></div></div>`; document.getElementById('abback').onclick = () => go(['jobs']);
      } catch (e) { er.textContent = L('קיין קאנעקשן? פרובירט נאכאמאל', 'No internet? Try again'); btn.disabled = false; }
    };
  }

  // ================= RESUME + QUIZ
  async function pCv(a, b) {
    C.setHead(L('📝 רעזומע · וועלכע ארבעט פאסט', '📝 Resume · which job fits'));
    if (!(await need('types'))) return;
    if (a === 'quiz') return pQuiz();
    if (a === 'res') return pRes();
    if (a === 'all') return pAll();
    if (a === 'job') return pJob(b);
    if (a === 'r') return pResume();
    await need('jobs');
    const last = S.get('quizres', null); const t = last && typeOf(last[0]); const lj = S.get('quizjobs', null); const j1 = lj && lj.res && lj.res[0] && jobOf(lj.res[0].id); const nJ = jobsL().length || 100; const nQ = (DATA.quiz && DATA.quiz.questions || []).length || 13;
    C.view.innerHTML = `<div class="ab"><div class="ab-boxes">
      <button class="ab-box" data-cv="r"><span class="ab-bi">📝</span><span class="ab-bt"><b>${L('שרייבן מיין רעזומע', 'Write my resume')}</b><small>${L('פשוטע פראגעס אויף אידיש → א שיינע ענגלישע רעזומע', 'Simple questions in Yiddish → a clean English resume')}</small></span><span class="ab-go">›</span></button>
      <button class="ab-box" data-cv="quiz"><span class="ab-bi">🧭</span><span class="ab-bt"><b>${L('וועלכע ארבעט פאסט פאר מיר?', 'Which job fits me?')}</b><small>${L('קורצע פראגעס → פון ' + nJ + ' סארטן ארבעט', 'Short questions → out of ' + nJ + ' kinds of work')}</small></span><span class="ab-go">›</span></button>
      <button class="ab-box" data-cv="all"><span class="ab-bi">📋</span><span class="ab-bt"><b>${L('אלע ' + nJ + ' ארבעטן', 'All ' + nJ + ' jobs')}</b><small>${L('וואס יעדע ארבעט איז, וואס מען דארף קענען, ווי אנצוהייבן', 'What each job is, the skills, how to start')}</small></span><span class="ab-go">›</span></button>
      </div>${j1 ? `<p class="ab-note">${L('לעצטע מאל איז אייך ארויסגעקומען', 'Last time you got')}: <a href="#" id="ablastres">${j1.icon} <b>${E(jName(j1))}</b></a></p>` : t ? `<p class="ab-note">${L('לעצטע מאל איז אייך ארויסגעקומען', 'Last time you got')}: ${t.icon} <b>${E(tName(t))}</b></p>` : ''}</div>`;
    C.view.querySelectorAll('[data-cv]').forEach((b) => (b.onclick = () => go(['cv', b.dataset.cv])));
    const lr = document.getElementById('ablastres'); if (lr) lr.onclick = (e) => { e.preventDefault(); go(['cv', 'res']); };
  }
  // ================= JOB QUIZ v2 (worker b46fb5f9, Nov 10 2026 — the user: "קיינס פון די" on every question, birth info, many more jobs) /*jq2*/
  const jobsL = () => (DATA.jobs && DATA.jobs.jobs) || [];
  const jobOf = (id) => jobsL().find((x) => x.id === id);
  const jName = (x) => (x ? L(x.yi, x.en) : '');
  const PLACES = [['bk', 'ברוקלין (וויליאמסבורג, בארא פארק)', 40.708, -73.957, 'America/New_York'], ['kj', 'קרית יואל / מאנרא', 41.341, -74.168, 'America/New_York'], ['monsey', 'מאנסי', 41.111, -74.069, 'America/New_York'], ['lkwd', 'לייקוואוד', 40.082, -74.21, 'America/New_York'], ['mtl', 'מאנטרעאל', 45.5, -73.57, 'America/Toronto'], ['ldn', 'לאנדאן', 51.565, -0.072, 'Europe/London'], ['antw', 'אנטווערפן', 51.211, 4.42, 'Europe/Brussels'], ['jlm', 'ירושלים', 31.78, 35.22, 'Asia/Jerusalem'], ['other', 'אנדערש (מיר רעכענען ווי ניו יארק)', 40.708, -73.957, 'America/New_York']];
  const WD = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת קודש'];
  const WDE = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbos'];
  const HM = { Tishri: 'תשרי', Heshvan: 'חשון', Kislev: 'כסלו', Tevet: 'טבת', Shevat: 'שבט', 'Adar I': 'אדר א׳', 'Adar II': 'אדר ב׳', Adar: 'אדר', Nisan: 'ניסן', Iyar: 'אייר', Sivan: 'סיון', Tamuz: 'תמוז', Av: 'אב', Elul: 'אלול' };
  function gem(n) { // 1..9999 -> Hebrew letters (thousands dropped for years)
    n = n % 1000; const H = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'], T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], O = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    let s = H[Math.floor(n / 100)]; const r = n % 100; s += r === 15 ? 'טו' : r === 16 ? 'טז' : T[Math.floor(r / 10)] + O[r % 10];
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }
  function hebDate(y, m, d) { // civil date -> "ט״ו כסלו תשמ״ה"
    try { const p = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(Date.UTC(y, m - 1, d, 12)));
      const g = (t) => (p.find((x) => x.type === t) || {}).value || ''; const mo = HM[g('month')] || g('month');
      return gem(+g('day')) + ' ' + mo + ' ' + gem(+g('year').replace(/\D/g, ''));
    } catch (e) { return ''; }
  }
  function sunUTC(y, m, d, lat, lon, rise) { // NOAA sunrise/sunset, minutes after 00:00 UTC of that date (zenith 90.833)
    const R = Math.PI / 180; const N = Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5);
    const lh = lon / 15; const t = N + ((rise ? 6 : 18) - lh) / 24; const M = 0.9856 * t - 3.289;
    let Lg = M + 1.916 * Math.sin(M * R) + 0.02 * Math.sin(2 * M * R) + 282.634; Lg = (Lg % 360 + 360) % 360;
    let RA = Math.atan(0.91764 * Math.tan(Lg * R)) / R; RA = (RA % 360 + 360) % 360; RA += Math.floor(Lg / 90) * 90 - Math.floor(RA / 90) * 90; RA /= 15;
    const sd = 0.39782 * Math.sin(Lg * R), cd = Math.cos(Math.asin(sd)); const ch = (Math.cos(90.833 * R) - sd * Math.sin(lat * R)) / (cd * Math.cos(lat * R));
    if (ch > 1 || ch < -1) return null; let H = Math.acos(ch) / R; H = (rise ? 360 - H : H) / 15;
    const T = H + RA - 0.06571 * t - 6.622; let UT = (T - lh) % 24; UT = (UT + 24) % 24; return UT * 60;
  }
  function tzOff(y, m, d, tz) { // minutes local - UTC at noon of that date
    try { const dt = new Date(Date.UTC(y, m - 1, d, 12)); const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(dt);
      const g = (t) => +((p.find((x) => x.type === t) || {}).value || 0); return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute')) - dt.getTime()) / 6e4);
    } catch (e) { return 0; }
  }
  function sunLocal(y, m, d, P, rise) { const u = sunUTC(y, m, d, P[2], P[3], rise); if (u == null) return null; let v = u + tzOff(y, m, d, P[4]); if (!rise && v < 600) v += 1440; if (rise && v > 1200) v -= 1440; return v; }
  function addDay(y, m, d, k) { const t = new Date(Date.UTC(y, m - 1, d + k)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; }
  // the Jewish day and the hour-planet (Rashi Berachos 59b: hours run שצ״ם חנכ״ל; 1st hour of each night by weekday) at local minute T
  function birthCalc(B) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(B.date || ''); if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3]; const P = PLACES.find((p) => p[0] === B.place) || PLACES[0]; const G = DATA.jobs.gemara;
    const civWd = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
    const ss = sunLocal(y, mo, d, P, false), sr = sunLocal(y, mo, d, P, true);
    const out = { civWd, P, hour: null, unsureDay: false, unsureHour: false };
    const tm = /^(\d\d):(\d\d)$/.exec(B.time || '');
    const at = (T) => { // -> {wd, planet}
      let jd = [y, mo, d], wd = civWd, h;
      if (ss == null || sr == null) return null;
      if (T >= ss) { jd = addDay(y, mo, d, 1); wd = (civWd + 1) % 7; const sr2 = sunLocal(jd[0], jd[1], jd[2], P, true); h = Math.floor((T - ss) / ((sr2 + 1440 - ss) / 12)); }
      else if (T < sr) { const p = addDay(y, mo, d, -1); const ss0 = sunLocal(p[0], p[1], p[2], P, false) - 1440; h = Math.floor((T - ss0) / ((sr - ss0) / 12)); }
      else h = 12 + Math.floor((T - sr) / ((ss - sr) / 12));
      h = Math.max(0, Math.min(23, h)); return { wd, jd, planet: G.cycle[(G.night1[wd] + h) % 7] };
    };
    if (tm) {
      const T = +tm[1] * 60 + +tm[2]; const a = at(T), b = at(T - 15), c = at(T + 15);
      if (a) { out.wd = a.wd; out.jd = a.jd; out.hour = a.planet; out.unsureDay = b.wd !== a.wd || c.wd !== a.wd; out.unsureHour = b.planet !== a.planet || c.planet !== a.planet;
        if (out.unsureHour) out.hours = Array.from(new Set([b.planet, a.planet, c.planet])); if (out.unsureDay) out.wds = Array.from(new Set([b.wd, a.wd, c.wd])); }
    }
    if (out.wd == null) { const night = !!B.night; out.wd = night ? (civWd + 1) % 7 : civWd; out.jd = night ? addDay(y, mo, d, 1) : [y, mo, d]; }
    out.heb = hebDate(out.jd[0], out.jd[1], out.jd[2]);
    out.ss = ss; return out;
  }
  const hhmm = (v) => { v = ((Math.round(v) % 1440) + 1440) % 1440; const h = Math.floor(v / 60), mi = v % 60; return (h % 12 || 12) + ':' + String(mi).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
  function gmNudge(bc) { // -> {day, hour} (each the Gemara entry, or null); jq3c (the user 10:19 AM): the birth trait is a real factor in the ranking, built into the main score
    const G = DATA.jobs.gemara;
    if (!bc) return { day: null, hour: null };
    return { day: !bc.unsureDay ? G.days[bc.wd] : null, hour: bc.hour && !bc.unsureHour ? G.hours[bc.hour] : null };
  }
  const birthOn = () => (S.get('birthuse', 1) ? S.get('birth', null) : null); // jq3b: skipped this time -> nothing birth-related, no boost
  function birthNote(bc, B) { // jq3c: one small line under the results (no separate box)
    if (!bc) return ''; const G = DATA.jobs.gemara; const gm = gmNudge(bc); const p = [];
    p.push(`${L('געבוירן', 'Born')} ${bc.unsureDay ? E(bc.wds.map((w) => WD[w]).join(' / ')) + ' (' + L('נאענט צו שקיעה — נישט גערעכנט', 'close to sunset — not counted') + ')' : E(L(WD[bc.wd], WDE[bc.wd]))}${bc.heb ? ' · ' + E(bc.heb) : ''}`);
    if (gm.hour) p.push(`${L('מזל שעה', 'hour')}: ${E(gm.hour.k)}`); else if (bc.unsureHour) p.push(L('די שעה איז נאענט צום סוף פון א מזל שעה — נישט גערעכנט', 'hour near a boundary — not counted'));
    if (B.hosp) p.push('🏥 ' + E(B.hosp));
    return `<p class="ab-gmw ab-gmline">🌟 ${p.join(' · ')}. ${E(L(G.warn1_yi, G.warn1_en))}</p>`;
  }
  function pBirth(onDone) { /*jqb: tap-only pickers (the user 12:18 PM Nov 10: native date/time inputs were stuck on his Android phone)*/
    const B = S.get('birth', {}); const P = PLACES;
    const MN = ['יאנואר', 'פעברואר', 'מערץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אויגוסט', 'סעפטעמבער', 'אקטאבער', 'נאוועמבער', 'דעצעמבער'];
    const MNE = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dm = /^(\d{4})-(\d\d)-(\d\d)$/.exec(B.date || ''); const by = dm ? +dm[1] : 0, bmo = dm ? +dm[2] : 0, bd = dm ? +dm[3] : 0;
    const tmm = /^(\d\d):(\d\d)$/.exec(B.time || ''); const th = tmm ? +tmm[1] : -1, tmi = tmm ? +tmm[2] : -1;
    let ap = tmm ? (th < 12 ? 'am' : 'pm') : (B.tu ? 'nk' : ''); // am | pm | nk (don't know) | '' (not picked)
    const h12 = tmm ? (th % 12 || 12) : 0;
    const Y0 = new Date().getFullYear(); const yrs = []; for (let y = Y0; y >= 1930; y--) yrs.push(y); if (by && by < 1930) yrs.push(by);
    const mins = []; for (let m = 0; m < 60; m += 5) mins.push(m); if (tmi >= 0 && tmi % 5) { mins.push(tmi); mins.sort((x, y) => x - y); }
    const opt = (v, t, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${E(t)}</option>`;
    const p2 = (n) => String(n).padStart(2, '0');
    C.view.innerHTML = `<div class="ab ab-form"><div class="ab-optbig" role="note">✋ ${L('נישט מוז — איר קענט עס סקיפן', 'Optional — you can skip it')}<button type="button" class="ab-optskip" id="abbskip0">⏭️ ${L('סקיפן', 'Skip')}</button></div><!--jq3-->
      <h2 class="ab-t">📅 ${L('וועגן מיר', 'About me')} <small class="ab-opt0">(${L('נישט מוז', 'optional')})</small></h2>
      <p class="ab-note">${L('אויב איר ווילט, לייגט אריין ווען און וואו איר זענט געבוירן. מיר ניצן עס נאר פאר וואס די גמרא (שבת קנ״ו.) זאגט וועגן דעם טאג און די שעה פון געבורט — נאר א קליינע הוספה, נישט קיין גאראנטי.', 'If you want, enter when and where you were born. We use it only for what the Gemara (Shabbos 156a) says about the day and hour of birth — a small addition, no guarantee.')}</p>
      <div class="ab-blab">${L('געבורטס־טאג — טאפט און קלייבט', 'Date of birth — tap and pick')}</div>
      <div class="ab-bsel ab-bsel3"><select id="abbdd" aria-label="${L('טאג', 'Day')}">${opt('', L('טאג', 'Day'), !bd)}${Array.from({ length: 31 }, (_, i) => opt(i + 1, i + 1, bd === i + 1)).join('')}</select><select id="abbdm" aria-label="${L('חודש', 'Month')}">${opt('', L('חודש', 'Month'), !bmo)}${MN.map((m, i) => opt(i + 1, L(m, MNE[i]), bmo === i + 1)).join('')}</select><select id="abbdy" aria-label="${L('יאר', 'Year')}">${opt('', L('יאר', 'Year'), !by)}${yrs.map((y) => opt(y, y, by === y)).join('')}</select></div>
      <p class="ab-bdi" id="abbdi"></p>
      <div class="ab-blab">${L('שעה פון געבורט (אויב איר ווייסט)', 'Time of birth (if you know)')}</div>
      <div class="ab-bsel ab-bsel2"><select id="abbth" aria-label="${L('שעה', 'Hour')}">${opt('', L('שעה', 'Hour'), !h12)}${Array.from({ length: 12 }, (_, i) => opt(i + 1, i + 1, h12 === i + 1)).join('')}</select><select id="abbtm" aria-label="${L('מינוט', 'Minute')}">${opt('', L('מינוט', 'Minute'), tmi < 0)}${mins.map((m) => opt(m, p2(m), tmi === m)).join('')}</select></div>
      <div class="ab-bap" role="group"><button type="button" data-bap="am"${ap === 'am' ? ' class="on"' : ''}>☀️ ${L('פארמיטאג', 'AM')}</button><button type="button" data-bap="pm"${ap === 'pm' ? ' class="on"' : ''}>🌙 ${L('נאכמיטאג', 'PM')}</button><button type="button" data-bap="nk"${ap === 'nk' ? ' class="on"' : ''}>🤷 ${L('ווייס נישט', 'Don\u2019t know')}</button></div>
      <p class="ab-bti" id="abbti"></p>
      <label class="ab-chk" id="abnightl"><input type="checkbox" id="abnight"${B.night ? ' checked' : ''}> ${L('איך ווייס נישט די שעה, אבער עס איז געווען ביינאכט נאך שקיעה', 'I do not know the time, but it was at night after sunset')}</label>
      <label for="abbp">${L('אין וועלכע שטאט', 'In which city')}</label><select id="abbp">${P.map((p) => `<option value="${p[0]}"${(B.place || 'bk') === p[0] ? ' selected' : ''}>${E(p[1])}</option>`).join('')}</select>
      <label for="abbh">${L('וועלכער שפיטאל (נישט מוז)', 'Which hospital (optional)')}</label><input id="abbh" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" value="${E(B.hosp || '')}" placeholder="${L('למשל: וואודהאל', 'e.g. Woodhull')}">
      <p class="ab-priv">🔒 ${L('דאס בלייבט נאר אויף אייער טעלעפאן — עס ווערט נישט געשיקט צו קיינעם.', 'This stays only on your phone — it is not sent anywhere.')}</p>
      <p class="ab-berr" id="abberr" role="alert"></p>
      <button type="button" class="ab-next" id="abbok">${L('ווייטער צו די פראגעס', 'On to the questions')} ›</button>
      <button type="button" class="ab-prev" id="abbskip">⏭ ${L('סקיפן', 'Skip')}</button>
      <button type="button" class="ab-skipbig" id="abbskip2">⏭️ ${L('סקיפן', 'Skip')}<small>${L('גלייך צו די פראגעס', 'straight to the questions')}</small></button>
      ${B.date || B.time || B.hosp ? `<button type="button" class="ab-prev" id="abbdel">🗑️ ${L('אויסמעקן מיינע געבורט פרטים', 'Delete my birth details')}</button>` : ''}</div>`;
    const $ = (id) => document.getElementById(id);
    const dParts = () => [+$('abbdd').value || 0, +$('abbdm').value || 0, +$('abbdy').value || 0];
    const dState = () => { const [d, m, y] = dParts(); const n = (d ? 1 : 0) + (m ? 1 : 0) + (y ? 1 : 0); if (!n) return { k: 'none' }; if (n < 3) return { k: 'part' };
      const t = new Date(Date.UTC(y, m - 1, d)); if (t.getUTCDate() !== d || t.getUTCMonth() !== m - 1) return { k: 'bad', d, m, y };
      if (t.getTime() > Date.now()) return { k: 'future' }; return { k: 'ok', v: y + '-' + p2(m) + '-' + p2(d) }; };
    const tVal = () => { const h = +$('abbth').value || 0; if (!h || (ap !== 'am' && ap !== 'pm')) return ''; const mi = +$('abbtm').value || 0; return p2((h % 12) + (ap === 'pm' ? 12 : 0)) + ':' + p2(mi); };
    const read = () => { const ds = dState(); return { date: ds.k === 'ok' ? ds.v : '', time: tVal(), tu: ap === 'nk' ? 1 : 0, night: $('abnight').checked, place: $('abbp').value, hosp: $('abbh').value.trim().slice(0, 60) }; };
    const info = () => { const b = read(); const ds = dState(); const bc = birthCalc(b);
      $('abnightl').style.setProperty('display', b.time ? 'none' : 'flex', 'important');
      $('abbdi').textContent = bc ? `✅ ${L(WD[bc.wd], WDE[bc.wd])}${bc.heb ? ' · ' + bc.heb : ''}${bc.unsureDay ? ' · ' + L('נאענט צו שקיעה', 'close to sunset') : ''}${bc.ss != null && !b.time ? ' · ' + L('שקיעה', 'sunset') + ' ' + hhmm(bc.ss) : ''}` : (ds.k === 'part' ? L('קלייבט טאג, חודש און יאר', 'Pick day, month and year') : '');
      const h = +$('abbth').value || 0; $('abbti').textContent = b.time ? '🕐 ' + hhmm(+b.time.slice(0, 2) * 60 + +b.time.slice(3)) : (h && ap !== 'nk' ? L('טאפט „פארמיטאג״ אדער „נאכמיטאג״', 'Tap AM or PM') : '');
      if (ds.k !== 'bad' && ds.k !== 'future') $('abberr').textContent = ''; };
    ['abbdd', 'abbdm', 'abbdy', 'abbth', 'abbtm', 'abnight', 'abbp'].forEach((id) => { $(id).onchange = info; $(id).oninput = info; });
    document.querySelectorAll('[data-bap]').forEach((bt) => { bt.onclick = () => { ap = bt.dataset.bap; if (ap === 'nk') { $('abbth').value = ''; $('abbtm').value = ''; } else if (!$('abbtm').value && $('abbth').value) $('abbtm').value = '0';
      document.querySelectorAll('[data-bap]').forEach((x) => x.classList.toggle('on', x.dataset.bap === ap)); info(); }; });
    $('abbth').addEventListener('change', () => { if ($('abbth').value && ap === 'nk') { ap = ''; document.querySelectorAll('[data-bap]').forEach((x) => x.classList.remove('on')); } if ($('abbth').value && !$('abbtm').value) $('abbtm').value = '0'; info(); });
    info();
    $('abbok').onclick = () => { const ds = dState();
      if (ds.k === 'bad') { $('abberr').textContent = '⚠️ ' + L(`${MN[ds.m - 1]}${ds.m === 2 && ds.d === 29 ? ' ' + ds.y : ''} האט נישט קיין ${ds.d} טעג — ביטע קלייבט נאכאמאל דעם טאג`, `${MNE[ds.m - 1]}${ds.m === 2 && ds.d === 29 ? ' ' + ds.y : ''} has no day ${ds.d} — please pick the day again`); $('abberr').scrollIntoView({ block: 'center' }); return; }
      if (ds.k === 'future') { $('abberr').textContent = '⚠️ ' + L('די דעיט איז נאך נישט געווען — ביטע קוקט נאכאמאל', 'That date has not come yet — please check again'); $('abberr').scrollIntoView({ block: 'center' }); return; }
      const b = read(); if (b.date || b.time || b.hosp) S.set('birth', b); S.set('birthuse', b.date ? 1 : 0); onDone(); };
    $('abbskip').onclick = $('abbskip0').onclick = $('abbskip2').onclick = () => { S.set('birthuse', 0); onDone(); }; /*jq3*/
    const dl = $('abbdel'); if (dl) dl.onclick = () => { try { localStorage.removeItem('arb_birth'); } catch (e) {} pBirth(onDone); };
  }
  async function pQuiz() {
    if (!(await need('quiz', 'jobs', 'types'))) return;
    pBirth(runQuiz);
  }
  function runQuiz() {
    const Q = DATA.quiz.questions || []; let i = 0; const ans = [];
    const step = () => {
      if (i >= Q.length) return finish(ans);
      const q = Q[i]; window.scrollTo(0, 0);
      C.view.innerHTML = `<div class="ab ab-qz"><div class="ab-prog"><i style="width:${Math.round(i * 100 / Q.length)}%"></i></div><p class="ab-unit">${i + 1} / ${Q.length}</p>
        <h2 class="ab-t">${E(L(q.yi, q.en))}</h2>${q.sub_yi ? `<p class="ab-note">${E(L(q.sub_yi, q.sub_en))}</p>` : ''}${q.opts.map((o, k) => `<button class="ab-opt${o.none ? ' ab-none' : ''}" data-k="${k}">${o.none ? '➖ ' : ''}${E(L(o.yi, o.en))}</button>`).join('')}
        <button class="ab-prev" id="abback">⬅️ ${L('צוריק', 'Back')}</button></div>`;
      C.view.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { ans[i] = +b.dataset.k; i++; step(); window.scrollTo(0, 0); }));
      document.getElementById('abback').onclick = () => { if (i) { i--; step(); } else pBirth(runQuiz); };
    };
    step();
  }
  function finish(ans) {
    const Q = DATA.quiz.questions || []; const sc = {}; const why = {};
    jobsL().forEach((j) => { sc[j.id] = 0; why[j.id] = []; });
    let hiM = 1; /*jq3: high-end (degree/licence) jobs get half of a kind-score unless the answer is about professions; "right away"/"practical" answers lower them */
    ans.forEach((k, qi) => { const o = Q[qi] && Q[qi].opts[k]; if (!o || o.none) return; if (o.hiM) hiM *= o.hiM;
      jobsL().forEach((j) => { const v = (o.s[j.t] || 0) * (j.hi && !o.hi ? 0.5 : 1) + ((o.j || {})[j.id] || 0); if (v > 0) { sc[j.id] += v; why[j.id].push([v, qi, k]); } }); });
    const B = birthOn(); const bc = B ? birthCalc(B) : null; const gm = gmNudge(bc);
    const answered = ans.some((k, qi) => Q[qi] && !Q[qi].opts[k].none);
    /*jq4 (the user 10:25 AM "be very very honest"): the answers decide. hiM first, then birth may only reorder/lift jobs the answers already support
      (answer score >= 35% of the top answer score). A job below that gets no birth boost, so it never reaches the top 5 because of birth.
      When no job the trait points to ends up in the top 5, one plain line says so (gx) and nothing is boosted for it. */
    if (hiM !== 1) jobsL().forEach((j) => { if (j.hi) sc[j.id] *= hiM; });
    const top = Math.max(0, ...Object.values(sc)); const thr = top * 0.35; const ok = (id) => (id in sc) && sc[id] > 0 && sc[id] >= thr; const gmj = {};
    const ansBest = Object.keys(sc).filter((id) => sc[id] > 0).sort((p, q) => sc[q] - sc[p]).slice(0, 2);
    const tr = []; if (answered) [['d', gm.day], ['h', gm.hour]].forEach(([w, x]) => { if (!x || !(x.j || []).length) return; tr.push([w, x]);
      [[x.j || [], 0.2], [x.jx || [], 0.1]].forEach(([ids, f]) => ids.forEach((id) => { if (!ok(id)) return; sc[id] += top * f; (gmj[id] = gmj[id] || {})[w] = 1; })); });
    const order = jobsL().map((j) => j.id); const per = {}; const best = [];
    Object.keys(sc).filter((id) => sc[id] > 0).sort((a, b) => sc[b] - sc[a] || order.indexOf(a) - order.indexOf(b)).forEach((id) => { const t = jobOf(id).t; if (best.length < 5 && (per[t] || 0) < 2) { best.push(id); per[t] = (per[t] || 0) + 1; } });
    const gx = tr.filter(([w]) => !best.some((id) => gmj[id] && gmj[id][w])).map(([w, x]) => ({ w, x: (x.j || []).slice(0, 3), y: ansBest }));
    const res = best.map((id) => ({ id, w: why[id].filter((x) => x[1] >= 0).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => [x[1], x[2]]), gd: gmj[id] && gmj[id].d ? 1 : 0, gh: gmj[id] && gmj[id].h ? 1 : 0, s: Math.round(sc[id] * 100) / 100 })); /*yi3: score kept so the result can say honestly when two are close*/
    S.set('quizjobs', { at: Date.now(), res, gx, sv: 4, ans: ans.slice(), qv: DATA.quiz.qv || 1 });
    if (best.length) S.set('quizres', Array.from(new Set(best.map((id) => jobOf(id).t))).slice(0, 3));
    go(['cv', 'res']);
  }
  async function pRes() {
    if (!(await need('quiz', 'jobs', 'types'))) return;
    const Q = DATA.quiz.questions || []; const R = S.get('quizjobs', null); const B = birthOn(); const bc = B ? birthCalc(B) : null;
    if (!R || !R.res || !R.res.length) {
      C.view.innerHTML = `<div class="ab"><p class="ab-lead">🧭 ${L('לויט אייערע תשובות קענען מיר נאך נישט זאגן — איר האט געענטפערט „קיינס פון די״ אויף אלעס.', 'From your answers we cannot tell yet — you answered "none of these" everywhere.')}</p>
        <button class="ab-next" id="abagain">🔁 ${L('נאכאמאל', 'Again')}</button><button class="ab-big" data-cv2="all">📋 ${L('קוקט די גאנצע ליסט פון ארבעטן', 'See the whole list of jobs')} (${jobsL().length})</button></div>`;
    } else {
      const qvOk = (R.qv || 1) === (DATA.quiz.qv || 1);
      const G = DATA.jobs.gemara; const gmN = gmNudge(bc);
      const natLine = (r) => { if (!bc) return ''; const p = []; // jq3c: one short line on the card when the birth trait helped rank it
        if (r.gd && gmN.day && gmN.day.tw) p.push(`${L('געבוירן', 'born')} ${E(L(WD[bc.wd], WDE[bc.wd]))} — ${E(L(gmN.day.tw, gmN.day.tw_en))}`);
        if (r.gh && gmN.hour && gmN.hour.tw) p.push(`${L('מזל שעה', 'hour')} ${E(gmN.hour.k)} — ${E(L(gmN.hour.tw, gmN.hour.tw_en))}`);
        return p.length ? `<span class="ab-why ab-whyg">🌟 ${L('אויך פאסט צו אייער נאטור', 'Also fits your nature')} (${p.join('; ')}, ${L('שבת קנ״ו.', 'Shabbos 156a')})</span>` : ''; };
      const sv4 = R.sv === 4; const oldB = !sv4 && R.res.some((r) => r.gd || r.gh); if (!sv4) R.res.forEach((r) => { r.gd = 0; r.gh = 0; }); /*jq4: results saved by the old scoring hide their birth lines*/
      const gxLine = () => { if (!bc || !sv4 || !(R.gx || []).length) return ''; const nm = (ids) => ids.map((id) => jobOf(id)).filter(Boolean).map((j) => jName(j)).join(', ');
        return R.gx.map((g) => { const t = g.w === 'd' ? gmN.day : gmN.hour; if (!t || !t.tw) return ''; const X = nm(g.x), Y = nm(g.y || []); if (!X || !Y) return '';
          const who = g.w === 'd' ? `${L('געבוירן', 'born')} ${E(L(WD[bc.wd], WDE[bc.wd]))}` : `${L('מזל שעה', 'hour')} ${E(t.k)}`;
          return `<p class="ab-gmdis">🧭 ${L('אייער נאטור', 'Your nature')} (${who} — ${E(L(t.tw, t.tw_en || t.tw))}) ${L('ווייזט אויף', 'points to')} ${E(X)}, ${L('אבער אייערע ענטפערס ווייזן אויף', 'but your answers point to')} ${E(Y)} — ${L('מיר גייען נאך די ענטפערס.', 'we go by the answers.')}</p>`; }).join(''); };
      const usedB = R.res.some((r) => r.gd || r.gh);
      const card = (r, n) => { const x = jobOf(r.id); if (!x) return ''; const w = (qvOk ? r.w : []).map((a) => { const o = Q[a[0]] && Q[a[0]].opts[a[1]]; return o ? `<span>„${E(L(o.yi, o.en))}״</span>` : ''; }).join('');
        return `<button class="ab-jr${n ? '' : ' ab-jr1'}" data-job="${x.id}"><i>${x.icon}</i><span class="ab-jrt"><b>${n ? (n + 1) + '. ' : ''}${E(jName(x))}${x.hi ? ' <em class="ab-hi">🎓</em>' : ''}</b><small>${E(L(x.d, x.en_d))}</small>${w ? `<span class="ab-why">${L('ווייל איר האט געזאגט', 'Because you said')}: ${w}</span>` : ''}${natLine(r)}</span><span class="ab-go">›</span></button>`; };
      C.view.innerHTML = `<div class="ab"><p class="ab-lead">🧭 ${bc && usedB ? L('לויט אייערע תשובות (און א ביסל ווען איר זענט געבוירן), פאסן אייך אמבעסטן', 'From your answers (and a little from when you were born), these fit you best') : L('לויט אייערע תשובות, פאסן אייך אמבעסטן', 'From your answers, these fit you best')}:</p>
        ${oldB ? `<p class="ab-gmdis">🔁 ${L('מיר רעכענען יעצט ערליכער — די ענטפערס באשליסן. מאכט נאכאמאל דעם קוויז.', 'We now count more honestly — the answers decide. Take the quiz again.')}</p>` : ''}
        ${(() => { /*yi3 best (the user 11:42 PM "in the end it should be only one job, or two, three")*/ const r0 = R.res[0], ru = R.res.slice(1, 3), rest = R.res.slice(3); const s0 = r0.s || 0, s1 = (ru[0] && ru[0].s) || 0, s2 = (ru[1] && ru[1].s) || 0;
          const cl = !s0 || !s1 ? '' : s2 >= s0 * 0.9 ? `<p class="ab-close">⚖️ ${L('די ערשטע דריי זענען כמעט גלייך — קוקט אריין אין אלע דריי און זעט וואס פאסט אייך מער.', 'The first three are almost equal — look at all three and see which fits you more.')}</p>` : s1 >= s0 * 0.9 ? `<p class="ab-close">⚖️ ${L('די ערשטע צוויי זענען כמעט גלייך — קוקט אריין אין ביידע און זעט וואס פאסט אייך מער.', 'The first two are almost equal — look at both and see which fits you more.')}</p>` : s1 < s0 * 0.75 ? `<p class="ab-close">✅ ${L('לויט אייערע תשובות פאסט דער ערשטער קלאר אמבעסטן.', 'By your answers the first one clearly fits best.')}</p>` : '';
          return `<p class="ab-besth">🏆 ${L('דער בעסטער דזשאב פאר אייך', 'The best job for you')}</p><div class="ab-jrs ab-best">${card(r0, 0)}</div>${cl}${ru.length ? `<p class="ab-ruh">${L('אויך גוט פאר אייך', 'Also good for you')}</p><div class="ab-jrs">${ru.map((r, i) => card(r, i + 1)).join('')}</div>` : ''}${rest.length ? `<details class="ab-more"><summary>${L('זען מער', 'See more')} (${rest.length})</summary><div class="ab-jrs">${rest.map((r, i) => card(r, i + 3)).join('')}</div></details>` : ''}`; })()}
        ${gxLine()}${birthNote(bc, B || {})}
        <p class="ab-note">${L('דאס איז נאר א הילף צו טראכטן — רעדט עס אויך איבער מיט איינעם וואס קען אייך.', 'This is only a help to think — also talk it over with someone who knows you.')}</p>
        <button class="ab-big" data-cv2="all">📋 ${L('אלע ארבעטן', 'All jobs')} (${jobsL().length})</button>
        <button class="ab-next" id="abagain">🔁 ${L('נאכאמאל', 'Again')}</button><button class="ab-next" data-cv2="r">📝 ${L('יעצט שרייבט א רעזומע', 'Now write a resume')}</button></div>`;
    }
    document.getElementById('abagain').onclick = () => go(['cv', 'quiz']);
    C.view.querySelectorAll('[data-cv2]').forEach((b) => (b.onclick = () => go(['cv', b.dataset.cv2])));
    C.view.querySelectorAll('[data-job]').forEach((b) => (b.onclick = () => go(['cv', 'job', b.dataset.job])));
  }
  const JCAT = [['all', '📋', 'אלע', 'All'], ['hi', '🎓', 'הויכע פראפעשנס', 'Professions'], ['hand', '🛠️', 'הענט־ארבעט און טרעידס', 'Hands-on and trades'], ['office', '💼', 'אפיס, ביזנעס, קאמפיוטער', 'Office, business, computers'], ['health', '🩺', 'געזונט', 'Health'], ['kodesh', '📖', 'קודש און חינוך', 'Kodesh and teaching']]; /*jq3*/
  const JCT = { hand: ['build', 'elec', 'plumb', 'fix', 'auto', 'truck', 'drive', 'warehouse', 'food', 'security', 'store', 'diamond'], office: ['realestate', 'property', 'it', 'code', 'office', 'books', 'tax', 'insur', 'sales', 'market', 'ecom', 'trade', 'print', 'biz', 'medoffice'], health: ['medhelp', 'medpro'], kodesh: ['teach', 'sofer', 'kashrus'] };
  const inCat = (j, c) => c === 'all' || (c === 'hi' ? !!j.hi : (JCT[c] || []).includes(j.t) && (c !== 'hand' || !j.hi));
  async function pAll() {
    if (!(await need('jobs', 'types'))) return;
    C.setHead(L('📋 אלע ארבעטן', '📋 All jobs'));
    const by = {}; jobsL().forEach((j) => (by[j.t] = by[j.t] || []).push(j));
    let cat = S.get('jcat', 'all'); if (!JCAT.some((c) => c[0] === cat)) cat = 'all';
    C.view.innerHTML = `<div class="ab"><p class="ab-lead">${jobsL().length} ${L('סארטן ארבעט, לויט גרופעס. דריקט אויף איינס צו זען וואס מען דארף קענען און ווי אנצוהייבן.', 'kinds of work, by group. Tap one to see the skills and how to start.')}</p>
      <div class="ab-jcats">${JCAT.map((c) => `<button type="button" class="ab-jcat${c[0] === cat ? ' on' : ''}" data-jcat="${c[0]}">${c[1]} ${L(c[2], c[3])} <small>${jobsL().filter((j) => inCat(j, c[0])).length}</small></button>`).join('')}</div>
      <input type="search" id="abjq" placeholder="🔎 ${L('זוכט אן ארבעט', 'Search a job')}">
      <div id="abjl">${types().filter((t) => by[t.id]).map((t) => `<div class="ab-jg"><h3 class="ab-h">${t.icon} ${E(tName(t))}</h3>${by[t.id].map((j) => `<button class="ab-jl" data-job="${j.id}" data-c="${JCAT.filter((c) => inCat(j, c[0])).map((c) => c[0]).join(' ')}" data-s="${E((j.yi + ' ' + j.en + ' ' + j.d + ' ' + j.en_d).toLowerCase())}"><i>${j.icon}</i><b>${E(jName(j))}${j.hi ? ' <em class="ab-hi">🎓</em>' : ''}</b><span class="ab-go">›</span></button>`).join('')}</div>`).join('')}</div>
      <p class="ab-note">🎓 = ${L('א פראפעשן וואס דארף א דיגרי אדער לייסענס (יארן לערנען)', 'a profession that needs a degree or licence (years of study)')}</p></div>`;
    C.view.querySelectorAll('[data-job]').forEach((b) => (b.onclick = () => go(['cv', 'job', b.dataset.job])));
    const q = document.getElementById('abjq');
    const draw = () => { const v = q.value.trim().toLowerCase(); C.view.querySelectorAll('.ab-jg').forEach((g) => { let any = 0; g.querySelectorAll('.ab-jl').forEach((b) => { const ok = (!v || b.dataset.s.includes(v)) && (v || b.dataset.c.split(' ').includes(cat)); b.style.display = ok ? '' : 'none'; any += ok; }); g.style.display = any ? '' : 'none'; }); };
    C.view.querySelectorAll('[data-jcat]').forEach((b) => (b.onclick = () => { cat = b.dataset.jcat; S.set('jcat', cat); C.view.querySelectorAll('[data-jcat]').forEach((x) => x.classList.toggle('on', x === b)); q.value = ''; draw(); }));
    q.oninput = draw; draw();
  }
  async function pJob(id) {
    if (!(await need('jobs', 'types'))) return;
    const x = jobOf(id); if (!x) return pAll(); const t = typeOf(x.t);
    C.setHead(`${x.icon} ${jName(x)}`);
    C.view.innerHTML = `<div class="ab"><div class="ab-res"><i>${x.icon}</i><b>${E(jName(x))}</b>${t ? `<small>${t.icon} ${E(tName(t))}</small>` : ''}</div>
      <div class="ab-noteb"><p><b>🧭 ${L('וואס איז די ארבעט', 'What the work is')}</b></p><p>${E(L(x.d, x.en_d))}</p></div>
      <div class="ab-noteb"><p><b>🧠 ${L('וואס מען דארף קענען', 'Skills you need')}</b></p><p>${E(L(x.sk, x.en_sk))}</p></div>
      <div class="ab-noteb"><p><b>🚀 ${L('דער ערשטער סטעפ', 'The first step')}</b></p><p>${E(L(x.nx, x.en_nx))}</p></div>
      ${x.hi ? `<p class="ab-hitag">🎓 ${L('א פראפעסיע — דארף א דיגרי אדער לייסענס (יארן לערנען)', 'A profession — needs a degree or licence (years of study)')}</p>` : ''}
      <button class="ab-big" data-ind="${x.ind || x.id}">📖 ${L('מער וועגן', 'More about')} ${E(jName(x))}</button>${t ? `<button class="ab-big" data-type="${t.id}">📂 ${L('אלע ארבעטן אין', 'All jobs in')} ${E(tName(t))}</button><button class="ab-big" data-jobs="${t.id}">🔎 ${L('מודעות פאר דעם', 'Job posts for it')}</button>` : ''}
      <button class="ab-prev" id="abjback">⬅️ ${L('צוריק', 'Back')}</button></div>`;
    document.getElementById('abjback').onclick = () => history.back();
  }
  // --- resume builder: questions in Yiddish, an English resume out (AI helper when it is awake, else the built-in template)
  const ENG = [['none', 'נאר א ביסל', 'A little'], ['basic', 'פשוט', 'Basic'], ['good', 'גוט', 'Good'], ['fluent', 'זייער גוט', 'Fluent']];
  const LANGS = [['yi', 'אידיש', 'Yiddish'], ['he', 'לשון קודש / עברית', 'Hebrew'], ['es', 'שפאניש', 'Spanish'], ['hu', 'אונגעריש', 'Hungarian'], ['ru', 'רוסיש', 'Russian'], ['fr', 'פראנצויזיש', 'French']];
  async function pResume() {
    C.setHead(L('📝 מיין רעזומע', '📝 My resume'));
    if (!(await need('cv', 'jobs', 'types'))) return;
    const K = DATA.cv; const R = S.get('cv', { name: '', phone: '', email: '', city: '', goal: (S.get('quizres', []) || [])[0] || '', jobs: [{}], skills: [], eng: 'basic', langs: ['yi'], learn: [{}], certs: '', more: '' });
    if (R.goalj === undefined) { const lq = S.get('quizjobs', null); const f = lq && lq.res && lq.res[0] && jobOf(lq.res[0].id); R.goalj = f && (!R.goal || R.goal === f.t) ? f.id : ''; } /*jq3*/
    const save = () => S.set('cv', R);
    const jobSel = () => { const by = {}; jobsL().forEach((j) => (by[j.t] = by[j.t] || []).push(j)); return `<option value="">— ${L('קלייבט', 'Choose')} (${jobsL().length}) —</option>` + types().filter((t) => by[t.id]).map((t) => `<optgroup label="${t.icon} ${E(tName(t))}">${by[t.id].map((j) => `<option value="${j.id}"${R.goalj === j.id ? ' selected' : ''}>${j.icon} ${E(jName(j))}${j.hi ? ' 🎓' : ''}</option>`).join('')}</optgroup>`).join(''); };
    const opt = (list, v) => list.map((o) => `<option value="${o[0]}"${v === o[0] ? ' selected' : ''}>${E(L(o[1], o[2]))}</option>`).join('');
    const sk = (K.skills || []);
    const draw = () => {
      C.view.innerHTML = `<div class="ab ab-form">
        <p class="ab-lead">${L('ענטפערט די פראגעס (אויף אידיש אדער ענגליש). נאכדעם דריקט "מאכט די רעזומע" — מיר שרייבן עס אויף ענגליש.', 'Answer the questions (Yiddish or English). Then press "Make the resume" — we write it in English.')}</p>
        <h3 class="ab-h">1. ${L('ווער זענט איר', 'About you')}</h3>
        <label>${L('נאמען אויף ענגליש (ווי אויף אייער ID)', 'Name in English (as on your ID)')}</label><input data-f="name" dir="ltr" maxlength="60" value="${E(R.name)}">
        <label>📞 ${L('טעלעפאן', 'Phone')}</label><input data-f="phone" type="tel" dir="ltr" maxlength="20" value="${E(R.phone)}">
        <label>✉️ ${L('אימעיל', 'Email')}</label><input data-f="email" type="email" dir="ltr" maxlength="80" value="${E(R.email)}">
        <label>📍 ${L('שטאט (אויף ענגליש, למשל Brooklyn, NY)', 'City (in English, e.g. Brooklyn, NY)')}</label><input data-f="city" dir="ltr" maxlength="50" value="${E(R.city)}">
        <h3 class="ab-h">2. ${L('וועלכע ארבעט זוכט איר', 'The job you want')}</h3>
        <label for="abgj">${L('די ארבעט', 'The job')} (${jobsL().length} ${L('סארטן', 'kinds')})</label><select id="abgj" data-gj="1">${jobSel()}</select>
        <label>${L('אדער נאר דער סארט', 'Or just the kind')}</label><select data-f="goal"><option value="">—</option>${types().map((t) => `<option value="${t.id}"${R.goal === t.id ? ' selected' : ''}>${t.icon} ${E(tName(t))}</option>`).join('')}</select>
        <h3 class="ab-h">3. ${L('וואו האט איר שוין געארבעט', 'Where you worked')}</h3>
        ${R.jobs.map((j, n) => `<div class="ab-card"><label>${L('די ארבעט (למשל: קאשיער, העלפער אין א סטאר)', 'The job (e.g. cashier, helper in a store)')}</label><input data-j="${n}" data-k="role" dir="auto" maxlength="60" value="${E(j.role || '')}">
          <label>${L('וואו (נאמען פון ביזנעס, שטאט)', 'Where (business name, city)')}</label><input data-j="${n}" data-k="where" dir="auto" maxlength="60" value="${E(j.where || '')}">
          <label>${L('פון ווען ביז ווען (למשל 2021–2024)', 'From when to when (e.g. 2021–2024)')}</label><input data-j="${n}" data-k="when" dir="ltr" maxlength="30" value="${E(j.when || '')}">
          <label>${L('וואס האט איר געטון (קורץ)', 'What you did (short)')}</label><textarea data-j="${n}" data-k="did" dir="auto" rows="3" maxlength="400">${E(j.did || '')}</textarea>
          ${R.jobs.length > 1 ? `<button class="ab-mini" data-jdel="${n}">🗑️ ${L('אראפנעמען', 'Remove')}</button>` : ''}</div>`).join('')}
        <button class="ab-mini" id="abjadd">➕ ${L('נאך אן ארבעט', 'Another job')}</button>
        <h3 class="ab-h">4. ${L('וואס קענט איר (טשעקט אן)', 'What you can do (tick)')}</h3>
        <div class="ab-checks">${sk.map((s) => `<label class="ab-chk"><input type="checkbox" data-sk="${s.id}"${R.skills.includes(s.id) ? ' checked' : ''}> ${E(L(s.yi, s.en))}</label>`).join('')}</div>
        <h3 class="ab-h">5. ${L('שפראכן', 'Languages')}</h3>
        <label>${L('ענגליש', 'English')}</label><select data-f="eng">${opt(ENG, R.eng)}</select>
        <div class="ab-checks">${LANGS.map((s) => `<label class="ab-chk"><input type="checkbox" data-lg="${s[0]}"${R.langs.includes(s[0]) ? ' checked' : ''}> ${E(L(s[1], s[2]))}</label>`).join('')}</div>
        <h3 class="ab-h">6. ${L('לערנען (ישיבה, קורסן)', 'Learning (yeshiva, courses)')}</h3>
        ${R.learn.map((j, n) => `<div class="ab-card"><label>${L('וואו (נאמען פון ישיבה / קורס)', 'Where (yeshiva / course name)')}</label><input data-l="${n}" data-k="where" dir="auto" maxlength="60" value="${E(j.where || '')}">
          <label>${L('ווען', 'When')}</label><input data-l="${n}" data-k="when" dir="ltr" maxlength="30" value="${E(j.when || '')}">
          <label>${L('סארט', 'Kind')}</label><select data-l="${n}" data-k="kind">${opt(K.learn_kinds || [], j.kind)}</select></div>`).join('')}
        <button class="ab-mini" id="abladd">➕ ${L('נאך איינס', 'Another one')}</button>
        <h3 class="ab-h">7. ${L('לייסענסעס, סערטיפיקאטן, נאך', 'Licences, certificates, more')}</h3>
        <textarea data-f="certs" dir="auto" rows="2" maxlength="300" placeholder="${L('למשל: דרייווער לייסענס, OSHA 10, CPR', 'e.g. driver licence, OSHA 10, CPR')}">${E(R.certs)}</textarea>
        <textarea data-f="more" dir="auto" rows="2" maxlength="300" placeholder="${L('נאך עפעס גוטס וועגן אייך (נישט מוז)', 'Anything else good about you (optional)')}">${E(R.more)}</textarea>
        <button class="ab-big" id="abmake">✨ ${L('מאכט די רעזומע', 'Make the resume')}</button><div id="abcvout"></div></div>`;
      C.view.querySelectorAll('[data-f]').forEach((x) => (x.oninput = x.onchange = () => { R[x.dataset.f] = x.value; if (x.dataset.f === 'goal') { const g = jobOf(R.goalj); if (g && g.t !== R.goal) { R.goalj = ''; const gs = document.getElementById('abgj'); if (gs) gs.value = ''; } } save(); }));
      { const gs = document.getElementById('abgj'); gs.onchange = () => { R.goalj = gs.value; const g = jobOf(R.goalj); if (g) { R.goal = g.t; const ts = C.view.querySelector('select[data-f="goal"]'); if (ts) ts.value = g.t; } save(); }; } /*jq3*/
      C.view.querySelectorAll('[data-j]').forEach((x) => (x.oninput = () => { R.jobs[+x.dataset.j][x.dataset.k] = x.value; save(); }));
      C.view.querySelectorAll('[data-l]').forEach((x) => (x.oninput = x.onchange = () => { R.learn[+x.dataset.l][x.dataset.k] = x.value; save(); }));
      C.view.querySelectorAll('[data-sk]').forEach((x) => (x.onchange = () => { R.skills = R.skills.filter((s) => s !== x.dataset.sk); if (x.checked) R.skills.push(x.dataset.sk); save(); }));
      C.view.querySelectorAll('[data-lg]').forEach((x) => (x.onchange = () => { R.langs = R.langs.filter((s) => s !== x.dataset.lg); if (x.checked) R.langs.push(x.dataset.lg); save(); }));
      C.view.querySelectorAll('[data-jdel]').forEach((x) => (x.onclick = () => { R.jobs.splice(+x.dataset.jdel, 1); save(); draw(); }));
      document.getElementById('abjadd').onclick = () => { R.jobs.push({}); save(); draw(); };
      document.getElementById('abladd').onclick = () => { R.learn.push({}); save(); draw(); };
      document.getElementById('abmake').onclick = make;
    };
    const heb = (s) => /[\u0590-\u05FF]/.test(s || '');
    function template() { // the built-in English resume (no AI): fixed English phrases + what was typed in English
      const t = typeOf(R.goal); const sks = sk.filter((s) => R.skills.includes(s.id));
      const langs = [R.eng !== 'none' ? 'English (' + ({ basic: 'basic', good: 'good', fluent: 'fluent' }[R.eng] || 'basic') + ')' : ''].concat(LANGS.filter((l) => R.langs.includes(l[0])).map((l) => l[2] + (l[0] === 'yi' ? ' (fluent)' : ''))).filter(Boolean);
      const left = [];
      const jobs = R.jobs.filter((j) => j.role || j.where).map((j) => { const o = { role: heb(j.role) ? '' : j.role, where: heb(j.where) ? '' : j.where, when: j.when || '', did: heb(j.did) ? [] : String(j.did || '').split(/\n|\. /).map((x) => x.trim()).filter(Boolean) }; if (heb(j.role) || heb(j.where) || heb(j.did)) left.push(1); return o; }).filter((j) => j.role || j.where);
      const learn = R.learn.filter((l) => l.where || l.kind).map((l) => { const k = (K.learn_kinds || []).find((x) => x[0] === l.kind); if (heb(l.where)) left.push(1); return { where: heb(l.where) ? '' : l.where, when: l.when || '', what: k ? k[3] : '' }; });
      const gj = jobOf(R.goalj);
      const sm = t ? (K.summary[t.id] || K.summary._) : K.summary._;
      return { summary: gj ? sm.replace(/looking for work in [^.]+\./, 'looking for a position as ' + gj.en + '.') : sm, goal: gj ? gj.en : t ? t.en : '', jobs, skills: sks.map((s) => s.cv), langs, learn, certs: heb(R.certs) ? '' : R.certs, more: heb(R.more) ? '' : R.more, left: left.length > 0 };
    }
    async function make() {
      const out = document.getElementById('abcvout'); out.innerHTML = `<p class="ab-note">⏳ ${L('שרייבט…', 'Writing…')}</p>`;
      let cv = null; let ai = false;
      try {
        const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 30000);
        const sks = sk.filter((s) => R.skills.includes(s.id)).map((s) => s.en);
        const r = await fetch('https://shtetele-helper.sechel-ai.workers.dev/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ mode: 'resume', lang: 'en', q: 'resume', cv: Object.assign({}, R, { name: '', phone: '', email: '', skills: sks, langs: template().langs, learn: R.learn.map((l) => ({ where: l.where, when: l.when, what: ((K.learn_kinds || []).find((x) => x[0] === l.kind) || [])[3] || '' })), goal: (jobOf(R.goalj) || typeOf(R.goal) || {}).en || '' }) }) });
        clearTimeout(tm); const j = await r.json().catch(() => ({}));
        if (r.ok && j.cv && j.cv.summary) { cv = j.cv; ai = true; }
      } catch (e) {}
      if (!cv) cv = template();
      S.set('cvout', cv); show(cv, ai);
    }
    function txt(cv) {
      const L2 = []; L2.push(R.name || 'Your Name'); L2.push([R.city, R.phone, R.email].filter(Boolean).join(' | ')); L2.push('');
      if (cv.summary) { L2.push('SUMMARY'); L2.push(cv.summary); L2.push(''); }
      if ((cv.jobs || []).length) { L2.push('EXPERIENCE'); cv.jobs.forEach((j) => { L2.push([j.role, j.where].filter(Boolean).join(' — ') + (j.when ? ' (' + j.when + ')' : '')); (j.did || []).forEach((d) => L2.push('• ' + d)); }); L2.push(''); }
      if ((cv.skills || []).length) { L2.push('SKILLS'); cv.skills.forEach((s) => L2.push('• ' + s)); L2.push(''); }
      if ((cv.langs || []).length) { L2.push('LANGUAGES'); L2.push(cv.langs.join(', ')); L2.push(''); }
      if ((cv.learn || []).length) { L2.push('EDUCATION'); cv.learn.forEach((l) => L2.push([l.what, l.where].filter(Boolean).join(', ') + (l.when ? ' (' + l.when + ')' : ''))); L2.push(''); }
      if (cv.certs) { L2.push('LICENCES AND CERTIFICATES'); L2.push(cv.certs); L2.push(''); }
      if (cv.more) { L2.push('MORE'); L2.push(cv.more); L2.push(''); }
      L2.push('References available on request.'); return L2.join('\n');
    }
    function show(cv, ai) {
      const out = document.getElementById('abcvout'); const T = txt(cv);
      out.innerHTML = `${cv.left ? `<p class="ab-err">⚠️ ${L('א פאר שורות אויף אידיש האבן מיר נישט געקענט איבערטייטשן (דער העלפער ארבעט נישט יעצט). שרייבט זיי אויף ענגליש אדער פרובירט שפעטער.', 'A few lines in Yiddish could not be translated (the helper is asleep now). Write them in English or try later.')}</p>` : ''}
        <p class="ab-note">${ai ? '✨ ' + L('געשריבן מיט דעם העלפער. לייענט עס איבער!', 'Written with the helper. Read it over!') : '📄 ' + L('געמאכט פון דעם מוסטער. לייענט עס איבער!', 'Made from the template. Read it over!')}</p>
        <div class="ab-cv" id="abcv" dir="ltr"><h1>${E(R.name || 'Your Name')}</h1><p class="ab-cvc">${E([R.city, R.phone, R.email].filter(Boolean).join(' | '))}</p>
        ${cv.summary ? `<h4>Summary</h4><p>${E(cv.summary)}</p>` : ''}
        ${(cv.jobs || []).length ? `<h4>Experience</h4>${cv.jobs.map((j) => `<p><b>${E([j.role, j.where].filter(Boolean).join(' — '))}</b>${j.when ? ` <span>(${E(j.when)})</span>` : ''}</p>${(j.did || []).length ? `<ul>${j.did.map((d) => `<li>${E(d)}</li>`).join('')}</ul>` : ''}`).join('')}` : ''}
        ${(cv.skills || []).length ? `<h4>Skills</h4><ul>${cv.skills.map((s) => `<li>${E(s)}</li>`).join('')}</ul>` : ''}
        ${(cv.langs || []).length ? `<h4>Languages</h4><p>${E(cv.langs.join(', '))}</p>` : ''}
        ${(cv.learn || []).length ? `<h4>Education</h4>${cv.learn.map((l) => `<p>${E([l.what, l.where].filter(Boolean).join(', '))}${l.when ? ` (${E(l.when)})` : ''}</p>`).join('')}` : ''}
        ${cv.certs ? `<h4>Licences and certificates</h4><p>${E(cv.certs)}</p>` : ''}${cv.more ? `<h4>More</h4><p>${E(cv.more)}</p>` : ''}
        <p class="ab-cvr">References available on request.</p></div>
        <div class="ab-two"><button class="ab-big" id="abprint">🖨️ ${L('פרינטן / PDF', 'Print / PDF')}</button><button class="ab-big" id="abshare">📤 ${L('שיקן', 'Share')}</button></div><button class="ab-big" id="abcopy">📋 ${L('קאפיען דעם טעקסט', 'Copy the text')}</button>`;
      document.getElementById('abprint').onclick = () => { document.body.classList.add('ab-printing'); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('ab-printing'), 800); }, 50); };
      document.getElementById('abcopy').onclick = () => { try { navigator.clipboard.writeText(T).then(() => toast('✅ ' + L('געקאפיעט', 'Copied'))); } catch (e) {} };
      document.getElementById('abshare').onclick = () => { if (navigator.share) navigator.share({ title: (R.name || '') + ' — Resume', text: T }).catch(() => {}); else { try { navigator.clipboard.writeText(T); toast('✅ ' + L('געקאפיעט', 'Copied')); } catch (e) {} } };
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    draw();
    const prev = S.get('cvout', null); if (prev) show(prev, false);
  }

  // ================= ROUTER + clicks
  function route(parts, ctx) {
    C = ctx; const [a, b, c] = parts || [];
    if (!a) return pHome();
    if (a === 'en' || a === 'es' || a === 'biz') return pCourse(a, b);
    if (a === 'ind') return pInd(b, c);
    if (a === 'jobs') return pJobs(b);
    if (a === 'cv') return pCv(b, c);
    return pHome();
  }
  document.addEventListener('click', (e) => {
    if (!C || !e.target.closest('.ab')) return;
    const t = e.target.closest('[data-go],[data-type],[data-ind],[data-jobs],[data-say],[data-rl]'); if (!t) return;
    if (t.dataset.say != null) { e.preventDefault(); say(t.dataset.say, t.dataset.lng); return; }
    if (t.dataset.rl) { S.set('rl', t.dataset.rl); route(location.hash.replace(/^#\/?/, '').split('/').slice(1), C); return; }
    if (t.dataset.go) return go(t.dataset.go === 'biz' ? ['biz'] : [t.dataset.go]);
    if (t.dataset.type) return go(['ind', 't', t.dataset.type]);
    if (t.dataset.ind) return go(['ind', t.dataset.ind]);
    if (t.dataset.jobs) return go(['jobs', t.dataset.jobs]);
  });
  window.ShtetlArbet = { route };
})();
