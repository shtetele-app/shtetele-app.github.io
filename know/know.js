/* v238 (the user Nov 8 2026 2:34 PM voice "every five years ... the other history ... technology ... everything should be everything"): world_* and tech_* sections, period tiles count 📜/🌍/⚙️, period page grouped, 📅 back-to-period button. */
/* v237 (the user Nov 8 2026 12:22 PM voice): history by five-year periods (know/p, know/p/<id>; home toggle 📅 every 5 years | 📚 chapters, five-year is the default), long stories (subheads, step lists, spread pictures, reading time), 🩺 first aid section (911/Hatzolah banner, big steps), 🔬 science group. */
/* v235 (the user Nov 7 9:07 PM "every time you talk about a Rabbi write also his name in small"): a "(ר' …)" / "(R' …)" name after a Rav's title shows small (RN).
   v231 (the user Nov 7 7:05–7:10 PM): new history — ~120 stories in Rabbi Berel Wein's way, Bayis Rishon to right after the war; the galus journey map (know/j); imgs[1] now shown; videos only once cleared; Hebrew-letter years in Yiddish.
   שטעטעלע וויסן — v216 (the user Nov 4 1:33, 1:39, 4:07 PM): history from the first Beis HaMikdash to today, how things work, science.
   Every article in Yiddish (text only) and English (text + male English listen button). Real pictures (free-licensed, checked), a little map of where it happened, sources. */
(function () {
  const BASE = '/know/'; let C = null, D = null, loading = null;
  const yi = () => C.lang !== 'en'; const E = (s) => C.esc(String(s == null ? '' : s));
  const T = (x) => (yi() ? x.yi : x.en) || x.en || x.yi;
  // v235 RN: the user 9:07 PM Nov 7 — a Rav's real name, written in the text as "(ר' שמואל דוד אונגאר)" right after his title, shows in small letters
  const RNX = /\(((?:ר'|רבי|רבינו|רב|הרב|R'|Rabbeinu|Rabbi|Rav|Reb) [^()<>,;:0-9]{1,40})\)/g;
  const RN = (v) => { const t = String(v == null ? '' : v); let o = '', i = 0; t.replace(RNX, (m, n, at) => { o += E(t.slice(i, at)).replace(/\s+$/, '') + ' <small class="rn">(' + E(n) + ')</small>'; i = at + m.length; return m; }); return o + E(t.slice(i)); };
  const ST = (v) => String(v == null ? '' : v).replace(RNX, '').replace(/\s{2,}/g, ' ').replace(/\s+([:,.?!])/g, '$1').trim();
  function applyEdits(j, x) { // v231: the user's own changes from the boss editor (server-side, /api/know/edits) — replace / delete / add / reorder
    if (!x || !x.v) return; const secs = {}; (j.sections || []).forEach((s) => { secs[s.id] = s; });
    const ed = x.edits || {}; (j.sections || []).forEach((s) => { s.boxes = s.boxes.filter((b) => !(ed[b.id] && ed[b.id].deleted)).map((b) => (ed[b.id] && !ed[b.id].deleted && ed[b.id].yi ? ed[b.id] : b)); });
    (x.added || []).forEach((a) => { const s = secs[a.sec]; if (!s || !a.story || !a.story.id || !a.story.yi) return; if (s.boxes.some((b) => b.id === a.story.id)) return; const k = a.after ? s.boxes.findIndex((b) => b.id === a.after) : -1; s.boxes.splice(k + 1, 0, a.story); });
    Object.keys(x.order || {}).forEach((sid) => { const s = secs[sid]; if (!s) return; const o = x.order[sid]; s.boxes.sort((p, q) => { const a = o.indexOf(p.id), c = o.indexOf(q.id); return (a < 0 ? 1e6 : a) - (c < 0 ? 1e6 : c); }); });
  }
  function load() { if (D) return Promise.resolve(D); if (!loading) loading = fetch(BASE + 'data/knowledge.json?v=' + (window.REC_V || '1'), { cache: 'no-cache' }).then((r) => r.json()).then((j) => { const ac = typeof AbortController !== 'undefined' ? new AbortController() : null; const t = setTimeout(() => ac && ac.abort(), 4000); return fetch('/api/know/edits', { cache: 'no-store', signal: ac ? ac.signal : undefined }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((x) => { clearTimeout(t); try { applyEdits(j, x); } catch (e) {} return j; }); }).then((j) => { D = j; D.by = {}; (D.sections || []).forEach((s) => s.boxes.forEach((b) => { b._sec = s; D.by[b.id] = b; })); return D; }).catch((e) => { loading = null; throw e; }); return loading; }
  const yr = (b) => { const j = (b.years && b.years.jewish) || ''; if (yi() && b.years && b.years.jewish_he) return b.years.jewish_he; if (!yi()) return j; const m = j.match(/\d{4}s?(?:\s*[–-]\s*\d{4}s?)?/); return m ? (/around|c\.|about/i.test(j) ? 'בערך ' : '') + m[0].replace(/s/g, '') : ''; };
  const SRC = (s) => (/^https?:|^data:/.test(s || '') ? s : BASE + s); const pic = (b) => (b.imgs && b.imgs[0] ? SRC(b.imgs[0].src) : ''); const TH = (b) => { const p = pic(b); const v = (b.videos || []).some((x) => x.cleared === true) ? '<i class="kn-thv">▶</i>' : ''; return p ? `<span class="kn-th" style="background-image:url('${p}')">${v}</span>` : `<span class="kn-th kn-thf">${E((b._sec && b._sec.icon) || '📜')}${v}</span>`; }; /* v238b cover */
  function pHome() {
    C.setHead(yi() ? '🧠 וויסן' : '🧠 Knowledge');
    const all = D.sections || []; const MED = (s) => s.id === 'aid' || s.id === 'sci_body' || /^med_/.test(s.id); const hist = all.filter((s) => s.id.startsWith('hist_')), aid = all.filter((s) => s.id === 'aid'), sci = all.filter((s) => s.id.startsWith('sci_') && !MED(s)), how = all.filter((s) => !/^(hist_|sci_|world_|tech_|fly_|mind_)/.test(s.id) && !MED(s)), wld = all.filter((s) => s.id.startsWith('world_')), tec = all.filter((s) => s.id.startsWith('tech_')), fly = all.filter((s) => s.id.startsWith('fly_')), mind = all.filter((s) => s.id.startsWith('mind_')), med = all.filter((s) => MED(s) && s.id !== 'aid'); /* v238; v248 groups: medical LAST */ const AIDB = aid.length ? `<button class="kn-aidbtn" data-kgo="s/aid">🩺 ${yi() ? 'ערשטע הילף — CPR, טשאוקינג, בלוטן, ברענען…' : 'First aid — CPR, choking, bleeding, burns…'}<small>${aid[0].boxes.length} ${yi() ? 'זייטן · אין א נויט: רופט 911 / הצלה' : 'pages · in an emergency: call 911 / Hatzolah'}</small></button>` : '';
    const tile = (s) => { const p = s.boxes.find((b) => b.imgs && b.imgs.length); return `<button class="kn-sec" data-kgo="s/${E(s.id)}" style="${p ? `background-image:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.7)),url('${pic(p)}')` : ''}"><b>${E(s.icon || '')} ${E(yi() ? s.yi : s.en)}</b><small>${s.boxes.length} ${yi() ? 'ארטיקלען' : 'articles'}</small></button>`; };
    let hv = 'p'; try { hv = localStorage.getItem('kn_hv') || 'p'; } catch (e) {} if (!PER().length) hv = 'c';
    C.view.innerHTML = `<div class="kn"><input id="knq" type="search" placeholder="${yi() ? '🔎 זוכט…' : '🔎 Search…'}">
      
      ${hist.length ? `<h3 class="kn-h">📜 ${yi() ? 'היסטאריע — פון בית ראשון ביז היינט' : 'History — from the first Beis HaMikdash to today'}</h3>
      ${PER().length ? `<div class="kn-hv"><button class="${hv === 'p' ? 'on' : ''}" data-khv="p">📅 ${yi() ? 'יעדע 5 יאר' : 'Every 5 years'}</button><button class="${hv === 'c' ? 'on' : ''}" data-khv="c">📚 ${yi() ? 'קאפיטלען' : 'Chapters'}</button></div>` : ''}
      ${hv === 'p' ? perGrid() : `<div class="kn-grid">${hist.map(tile).join('')}</div>`}
      ${(D.journey || []).length ? `<button class="kn-jbtn" data-kgo="j">🗺️ ${yi() ? 'וואו אידן זענען געווען — די מעפ פון גלות' : 'Where the Jews were — the map of the galus'}<small>${D.journey.length} ${yi() ? 'סטעישנס' : 'stops'}</small></button>` : ''}<button class="kn-jbtn kn-xbtn" data-kgo="x/y">🔎 ${yi() ? 'קלייבט א יאר, א נאמען אדער אן ארט' : 'Pick a year, a name or a place'}<small>${yi() ? 'מעפ · תקופה · ספר · זוכן' : 'map · era · sefer · search'}</small></button>` : ''}
      ${wld.length ? `<h3 class="kn-h">🌍 ${yi() ? 'די וועלט — וואס איז געשען' : 'The world — what happened'}</h3><div class="kn-grid">${wld.map(tile).join('')}</div>` : ''}${tec.length ? `<h3 class="kn-h">🚂 ${yi() ? 'טעכנאלאגיע — המצאות לויט די יארן' : 'Technology — inventions by year'}</h3><div class="kn-grid">${tec.map(tile).join('')}</div>` : ''}
      ${sci.length ? `<h3 class="kn-h">🔬 ${yi() ? 'סייענס' : 'Science'}</h3><div class="kn-grid">${sci.map(tile).join('')}</div>` : ''}
      ${how.length ? `<h3 class="kn-h">⚙️ ${yi() ? 'ווי אזוי עס ארבעט' : 'How it works'}</h3><div class="kn-grid">${how.map(tile).join('')}</div>` : ''}
      ${fly.length ? `<h3 class="kn-h">✈️ ${yi() ? 'דער עראפלעין — פון אנהייב ביז ער פליט' : 'The airplane — from scratch to flying'}</h3><div class="kn-grid">${fly.map(tile).join('')}</div>` : ''}
      ${mind.length ? `<h3 class="kn-h">🧠 ${yi() ? 'דער מוח און די געפילן' : 'The mind and the feelings'}</h3><div class="kn-grid">${mind.map(tile).join('')}</div>` : ''}
      ${med.length || aid.length ? `<h3 class="kn-h">🩺 ${yi() ? 'געזונט — מעדיצין, דער קערפער, ערשטע הילף' : 'Health — medicine, the body, first aid'}</h3>${AIDB}<div class="kn-grid">${med.map(tile).join('')}</div>` : ''}
      <p class="kn-note">${yi() ? 'אויף ענגליש קען מען הערן יעדן ארטיקל (🔊). די יארן לויט דעם אידישן חשבון.' : 'Every English article has a 🔊 listen button. Years by the Jewish count.'}</p></div>`;
  }
  function row(b) { const t = T(b); return `<button class="kn-row" data-kgo="a/${E(b.id)}">${TH(b)}<span><b>${RN(t.title)}</b><small>${E(yr(b))}</small></span></button>`; }
  function pSec(id) { /* merge_ww2 alias */ id = ({ hist_churban_europe: 'hist_ww2', hist_after_war: 'hist_rebuild' })[id] || id; const s = (D.sections || []).find((x) => x.id === id); if (!s) return pHome(); C.setHead(s.icon + ' ' + (yi() ? s.yi : s.en)); C.view.innerHTML = `<div class="kn"><div class="kn-list">${s.boxes.map(row).join('')}</div></div>`; }
  function miniMap(p, more) { // a small OpenStreetMap picture with the story's places pinned (no Google); v231: every tagged place
    const P = [p].concat((more || []).filter((q) => q && q.lat != null && !(Math.abs(q.lat - p.lat) < 1e-4 && Math.abs(q.lon - p.lon) < 1e-4)));
    const mx = (q, z) => (q.lon + 180) / 360 * 2 ** z, my = (q, z) => { const lr = q.lat * Math.PI / 180; return (1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * 2 ** z; };
    let z = 7; while (z > 2) { const xs = P.map((q) => mx(q, z)), ys = P.map((q) => my(q, z)); if ((Math.max(...xs) - Math.min(...xs)) * 256 < 260 && (Math.max(...ys) - Math.min(...ys)) * 256 < 120) break; z--; }
    const n = 2 ** z, cxw = P.reduce((a, q) => a + mx(q, z), 0) / P.length, cyw = P.reduce((a, q) => a + my(q, z), 0) / P.length;
    const tx = Math.floor(cxw), ty = Math.floor(cyw), px = (cxw - tx) * 256, py = (cyw - ty) * 256; let h = '';
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) h += `<img src="https://tile.openstreetmap.org/${z}/${(tx + dx + n) % n}/${ty + dy}.png" style="left:${(dx + 1) * 256}px;top:${(dy + 1) * 256}px" alt="" loading="lazy">`;
    const pins = P.map((q, i) => `<i class="kn-pin${i ? ' kn-pin2' : ''}" style="left:calc(50% + ${((mx(q, z) - cxw) * 256).toFixed(1)}px);top:${(80 + (my(q, z) - cyw) * 256).toFixed(1)}px" title="${E(yi() ? q.name_yi || q.yi : q.name_en || q.en || q.yi)}">📍</i>`).join('');
    return `<div class="kn-map"><div class="kn-tiles" style="transform:translate(calc(50% - ${256 + px}px), calc(80px - ${256 + py}px))">${h}</div>${pins}<small>${P.map((q) => E(yi() ? q.name_yi || q.yi : q.name_en || q.en || q.yi)).join(' · ')} · © OpenStreetMap</small></div>`;
  }

  // v237 (the user Nov 8 12:22 PM "divide it more like every five years ... much more long stories ... first aid ... much more science"):
  // BODY: '## ' subheads, '1. ' step lists, '⚠️ ' warnings, '[[img:N]]' picture markers; long stories spread their pictures; RT = reading time.
  const RT = (t) => { const w = (t.body || []).join(' ').split(/\s+/).filter(Boolean).length; if (w < 120) return ''; const m = Math.max(1, Math.round(w / (yi() ? 160 : 200))); return `<span class="kn-rt">⏱️ ${m} ${yi() ? (m === 1 ? 'מינוט' : 'מינוט') + ' צו לייענען' : 'min read'} · ${w.toLocaleString('en-US')} ${yi() ? 'ווערטער' : 'words'}</span>`; };
  function BODY(b, t, imgs, cap) {
    const P = (t.body || []).slice(); const aid = b._sec && b._sec.id === 'aid'; if (aid && P.length && /^📞/.test(P[0])) P.shift();
    const fig = (im) => im ? `<figure><img src="${E(SRC(im.src))}" alt="" loading="lazy"><figcaption>${RN(cap(im))}</figcaption></figure>` : '';
    const marked = P.some((p) => /^\s*\[\[img:\d+\]\]\s*$/.test(p)); const used = {};
    const fancy = P.some((p) => /^(## |\d+\. |⚠️)/.test(p)) || marked || P.length > 12;
    if (!fancy) return P.map((p, i) => `<p>${RN(p)}</p>${i % 2 === 1 && imgs[(i + 1) / 2] ? fig(imgs[(i + 1) / 2]) : ''}`).join(''); // the old way, unchanged
    const after = {}; // paragraph index -> picture index (long story without markers: spread evenly)
    if (!marked && imgs.length > 1) { const tx = P.map((p, i) => i).filter((i) => !/^(## |\d+\. )/.test(P[i])); for (let k = 1; k < imgs.length; k++) { const at = tx[Math.min(tx.length - 1, Math.round(k * tx.length / imgs.length) - 1)]; if (at != null && after[at] == null) after[at] = k; } }
    let h = '', ol = false;
    P.forEach((p, i) => {
      const m = p.match(/^(\d+)\.\s+(.*)$/s);
      if (!m && ol) { h += '</ol>'; ol = false; }
      const mk = p.match(/^\s*\[\[img:(\d+)\]\]\s*$/);
      if (mk) { const k = +mk[1]; if (imgs[k] && !used[k]) { used[k] = 1; h += fig(imgs[k]); } return; }
      if (/^## /.test(p)) h += `<h3 class="kn-sub">${RN(p.slice(3))}</h3>`;
      else if (m) { if (!ol) { h += `<ol class="kn-steps" start="${+m[1]}" style="counter-reset:st ${+m[1] - 1}">`; ol = true; } h += `<li>${RN(m[2])}</li>`; }
      else if (/^⚠️/.test(p)) h += `<p class="kn-warn">${RN(p)}</p>`;
      else if (/^ℹ️/.test(p)) h += `<p class="kn-info">${RN(p)}</p>`;
      else h += `<p>${RN(p)}</p>`;
      if (after[i] != null && !m) h += fig(imgs[after[i]]);
    });
    if (ol) h += '</ol>';
    const placed = new Set(Object.values(after).concat(Object.keys(used).map(Number))); if (!marked) for (let k = 1; k < imgs.length; k++) if (!placed.has(k)) h += fig(imgs[k]);
    return h;
  }
  const AID911 = () => `<a class="kn-911" href="tel:911">📞 ${yi() ? 'רופט 911 / הצלה ערשט' : 'Call 911 / Hatzolah first'}<small>${yi() ? 'אדער לאזט איינעם רופן — און דערנאך טוט די סטעפס' : 'or have someone call — then do these steps'}</small></a>`;
  // five-year periods (precomputed in knowledge.json "periods" by build237.py from each story's year; a story with no clear year stays only in its chapter)
  const PER = () => (D.periods || []).filter((p) => (p.ids || []).some((i) => D.by[i]));
  const PLAB = (p) => { if (p.a >= 5460) return { big: '\u2066' + p.s + '–' + p.e + '\u2069', small: GEM(p.a) + '–' + GEM(p.b) }; return yi() ? { big: GEM(p.a) + '–' + GEM(p.b), small: SEC(p.a) + ' – ' + SEC(p.b) } : { big: SEC(p.a) + ' – ' + SEC(p.b), small: GEM(p.a) + '–' + GEM(p.b) }; };
  const PGRP = (p) => (p.a >= 5660 ? 0 : p.a >= 5560 ? 1 : p.a >= 5460 ? 2 : 3);
  const PGRPN = () => (yi() ? ['📅 1900 און ווייטער — יעדע 5 יאר', '📅 1800–1899 — יעדע 5 יאר', '📅 1700–1799 — יעדע 5 יאר', '📜 פריער — יעדע 100 יאר (לויט דעם אידישן חשבון)'] : ['📅 1900 on — every 5 years', '📅 1800–1899 — every 5 years', '📅 1700–1799 — every 5 years', '📜 Earlier — every 100 years (by the Jewish count)']);
  function perGrid() { const ps = PER().slice().sort((x, y) => PGRP(x) - PGRP(y) || x.a - y.a); let h = '', g = -1; ps.forEach((p) => { const gg = PGRP(p); if (gg !== g) { if (g >= 0) h += '</div>'; h += `<h4 class="kn-pg">${E(PGRPN()[gg])}</h4><div class="kn-pgrid">`; g = gg; } const l = PLAB(p); const ids = p.ids.filter((i) => D.by[i]); const KD = (i) => D.by[i]._sec.id.slice(0, 5); const n = ids.filter((i) => KD(i) === 'hist_').length, nw = ids.filter((i) => KD(i) === 'world').length, nt = ids.filter((i) => KD(i) === 'tech_').length; const cn = [n ? n + ' ' + (yi() ? 'מעשיות' : (n === 1 ? 'story' : 'stories')) : '', nw ? '🌍' : '', nt ? '⚙️ ' + nt : ''].filter(Boolean).join(' · '); h += `<button class="kn-per" data-kgo="p/${E(p.id)}"><b>${E(l.big)}</b><small>${E(l.small)} · ${cn}</small></button>`; }); if (g >= 0) h += '</div>';
    const un = (D.periods_unplaced || []).filter((i) => D.by[i]).length; if (un) h += `<p class="kn-note">${yi() ? un + ' מעשיות האבן נישט קיין קלארן יאר — זיי זענען אין די 📚 קאפיטלען.' : un + ' stories have no clear year — they are in the 📚 chapters.'}</p>`; return h; }
  function pPeriod(id) { const ps = PER(); const k = ps.findIndex((p) => p.id === id);
    if (k < 0) { C.setHead(yi() ? '📅 יעדע 5 יאר' : '📅 Every 5 years'); C.view.innerHTML = `<div class="kn">${perGrid()}</div>`; return; }
    const p = ps[k], l = PLAB(p); C.setHead('📅 ' + l.big);
    const bs = p.ids.map((i) => D.by[i]).filter(Boolean);
    const nav = `<div class="kn-nav kn-pnav">${k > 0 ? `<button data-kgo="p/${E(ps[k - 1].id)}">‹ ${E(PLAB(ps[k - 1]).big)}</button>` : '<span></span>'}<button data-kgo="p">📅 ${yi() ? 'אלע' : 'All'}</button>${k < ps.length - 1 ? `<button data-kgo="p/${E(ps[k + 1].id)}">${E(PLAB(ps[k + 1]).big)} ›</button>` : '<span></span>'}</div>`;
    C.view.innerHTML = `<div class="kn"><div class="kn-phead"><b>${E(l.big)}</b><small>${E(l.small)} · ${bs.length} ${yi() ? 'מעשיות' : 'stories'}</small></div>${nav}${GRP(bs).map((g) => `${g.h ? `<h4 class="kn-pg">${E(g.h)}</h4>` : ''}<div class="kn-list">${g.bs.map((b) => { const t = T(b); const w = (t.body || []).join(' ').split(/\s+/).length; return `<button class="kn-row" data-kgo="a/${E(b.id)}">${TH(b)}<span><b>${RN(t.title)}</b><small>${E(yr(b))} · ${E(b._sec.icon || '')} ${E(yi() ? b._sec.yi : b._sec.en)}${w > 1400 ? ' · 📖 ' + (yi() ? 'לאנגע מעשה' : 'long read') : ''}</small></span></button>`; }).join('')}</div>`).join('')}${nav}</div>`; }
  const GRP = (bs) => { const g = [[], [], []]; bs.forEach((b) => g[/^world_/.test(b._sec.id) ? 1 : /^(tech_|med_)/.test(b._sec.id) ? 2 : 0].push(b)); const hd = yi() ? ['', '🌍 אין דער וועלט', '⚙️ טעכנאלאגיע'] : ['', '🌍 In the world', '⚙️ Technology']; if (g[0].length && (g[1].length || g[2].length)) hd[0] = yi() ? '📜 אידישע היסטאריע' : '📜 Jewish history'; return g.map((x, i) => ({ h: hd[i], bs: x })).filter((x) => x.bs.length); };
  const PBTN = (b) => { const p = PER().find((q) => (q.ids || []).indexOf(b.id) >= 0); return p ? `<button class="kn-pbtn" data-kgo="p/${E(p.id)}">📅 ${E(PLAB(p).big)} · ${yi() ? 'וואס נאך איז געשען' : 'what else happened'}</button>` : ''; };

  function pArt(id) {
    const b = D.by[id]; if (!b) return pHome(); const t = T(b); C.setHead((b._sec.icon || '') + ' ' + ST(t.title));
    const imgs = b.imgs || []; const cap = (im) => (yi() ? im.caption_yi || im.caption_en : im.caption_en);
    const body = BODY(b, t, imgs, cap);
    let sib = b._sec.boxes; if (b._sec.id.startsWith('hist_')) sib = IX().st.map((r) => r.b); const k = sib.indexOf(b); // v231: history goes on in TIME order, across chapters
    const nxb = k >= 0 && k < sib.length - 1 ? sib[k + 1] : (() => { const all = D.sections || []; let j = all.indexOf(b._sec); for (j++; j < all.length; j++) { if (all[j].boxes && all[j].boxes.length && !all[j].id.startsWith('hist_')) return all[j].boxes[0]; } return null; })(); /*v252n: the next piece, also across chapters*/
    C.view.innerHTML = `<div class="kn kn-art${b._sec.id === 'aid' ? ' kn-aid' : ''}">${b._sec.id === 'aid' ? AID911() : ''}${imgs[0] ? `<figure class="kn-hero"><img src="${E(SRC(imgs[0].src))}" alt=""><figcaption>${RN(cap(imgs[0]))}</figcaption></figure>` : ''}
      <h2>${RN(t.title)}</h2>${PBTN(b)}<div class="kn-ya"></div>
      <div class="kn-meta">${b.years && yr(b) ? `<span>🗓️ ${yi() ? 'יאר ' : ''}${E(yr(b))}</span>${b.years.secular && !yi() ? `<span>${E(b.years.secular)}</span>` : ''}` : ''}${RT(t)}</div>
      ${b.audio_en ? `<button class="kn-listen" data-klisten="${E(b.id)}">🔊 ${yi() ? 'הערן אויף ענגליש' : 'Listen'}</button><audio id="knaud" preload="none"></audio>` : ''}
      <p class="kn-sum">${RN(t.summary)}</p><div class="kn-body">${body}</div>
      ${b.place && b.place.lat != null ? miniMap(b.place, (b.tags && b.tags.places) || []) : ''}
      ${b.clip ? `<div class="kn-clip"><video src="${/^https?:|^data:/.test(b.clip) ? E(b.clip) : BASE + E(b.clip)}" ${b.clip_poster ? `poster="${/^https?:/.test(b.clip_poster) ? E(b.clip_poster) : BASE + E(b.clip_poster)}"` : ''} controls playsinline preload="none" muted></video><small>🎬 ${yi() ? 'א קורצער פילם: די בילדער און די מעפ פון דער מעשה' : 'A short film: the pictures and the map of this story'}</small></div>` : ''}
      ${(b.videos || []).filter((v) => v.cleared === true).map((v) => `<div class="kn-vid"><iframe src="https://www.youtube-nocookie.com/embed/${E(v.id)}" allowfullscreen loading="lazy"></iframe></div>`).join('')}
      ${(b.sources || []).length ? `<details class="kn-src"><summary>📚 ${yi() ? 'מקורות' : 'Sources'}</summary><ul>${b.sources.map((s) => `<li>${E(typeof s === 'string' ? s : s.title || s.url || '')}</li>`).join('')}</ul></details>` : ''}
      ${imgs.length ? `<p class="kn-cred">📷 ${imgs.map((im) => `<a href="${E(im.source_url || '#')}" target="_blank" rel="noopener">${E((im.author || '').replace(/<[^>]*>/g, '') + ' · ' + (im.license || ''))}</a>`).join(' | ')}${imgs.some((im) => /(^|\.)wikimedia\.org\//.test((im.source_url || '').replace(/^https?:\/\//, '')) || /^https?:\/\/upload\.wikimedia\.org\//.test(im.src || '')) ? ' · Wikimedia Commons' : ''}</p>` : ''}
      ${b._sec.id.startsWith('hist_') && b.tags ? `<div class="kn-tags">${(b.tags.people || []).map((p) => `<button data-kgo="x/p/${encodeURIComponent(p.yi)}">👤 ${RN(yi() ? p.yi : p.en || p.yi)}</button>`).join('')}${(b.tags.places || []).map((p) => `<button data-kgo="x/l/${encodeURIComponent(p.yi)}">📍 ${E(yi() ? p.yi : p.en || p.yi)}</button>`).join('')}${b.tags.year_from ? `<button data-kgo="x/y/${b.tags.year_from}">📅 ${E(yi() ? GEM(b.tags.year_from) : b.tags.year_from)}</button>` : ''}</div>` : ''}
      <div class="kn-nav">${k > 0 ? `<button data-kgo="a/${E(sib[k - 1].id)}">‹ ${RN(T(sib[k - 1]).title)}</button>` : '<span></span>'}${k < sib.length - 1 ? `<button data-kgo="a/${E(sib[k + 1].id)}">${RN(T(sib[k + 1]).title)} ›</button>` : ''}</div>${nxb ? `<button class="kn-nextbig" data-kgo="a/${E(nxb.id)}"><b>${yi() ? 'ווייטער ◀' : 'Next ▶'}</b><small>${RN(T(nxb).title)}</small></button>` : ''}</div>`; /*v252n*/
    if (yi() && window.YA) YA.mount(C.view.querySelector('.kn-ya'), b.id);
    try { if (b.audio_en && sessionStorage.getItem('kn_al') === b.id) { sessionStorage.removeItem('kn_al'); setTimeout(() => { const l = C.view.querySelector('[data-klisten]'); if (l && !l.classList.contains('on')) l.click(); }, 500); } } catch (e) {}
  }

  let mlP = null; function loadML() { if (window.maplibregl) return Promise.resolve(); if (!mlP) mlP = new Promise((res, rej) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/map/vendor/maplibre-gl.css'; document.head.appendChild(c); const s = document.createElement('script'); s.src = '/map/vendor/maplibre5.js?v=524'; s.onload = () => res(); s.onerror = (e) => { mlP = null; rej(e); }; document.head.appendChild(s); }); return mlP; }
  function pJourney(start) {
    const S = D.journey || []; if (!S.length) return pHome(); C.setHead(yi() ? '🗺️ וואו אידן זענען געווען' : '🗺️ Where the Jews were');
    C.view.innerHTML = `<div class="kn kn-jr"><div id="knjmap"></div><div class="kn-jcard"><span class="kn-jyr" id="knjyr"></span><h3 id="knjpl"></h3><p id="knjtx"></p><small id="knjsr"></small>
      <div class="kn-jrow"><button id="knjnx">‹ ${yi() ? 'ווייטער' : 'Next'}</button><span id="knjct"></span><button class="kn-jrd" id="knjrd">${yi() ? 'לייענען' : 'Read'}</button><button id="knjpv">${yi() ? 'צוריק' : 'Back'} ›</button></div></div></div>`;
    let k = Math.max(0, Math.min(S.length - 1, +start || 0)), map = null, mk = [], ready = false;
    const $ = (id) => C.view.querySelector('#' + id);
    const arc = (a, b) => { const o = []; for (let i = 0; i <= 24; i++) { const t = i / 24; o.push([a.lon + (b.lon - a.lon) * t, a.lat + (b.lat - a.lat) * t + Math.sin(Math.PI * t) * Math.min(8, Math.hypot(b.lon - a.lon, b.lat - a.lat) * 0.15)]); } return o; };
    function show(i) {
      k = Math.max(0, Math.min(S.length - 1, i)); const s = S[k];
      $('knjyr').textContent = yi() ? (s.yr_yi || s.yr) : (s.yr_en || s.yr); $('knjpl').textContent = (k + 1) + '. ' + (yi() ? s.place_yi : (s.place_en || s.place_yi)); $('knjtx').innerHTML = RN(yi() ? s.t_yi : (s.t_en || s.t_yi)); $('knjsr').textContent = '📚 ' + (s.src || ''); $('knjct').textContent = (k + 1) + ' / ' + S.length;
      if (!map) return; mk.forEach((m, j) => m.getElement().firstChild.classList.toggle('on', j === k));
      const f = []; for (let j = 1; j < S.length; j++) f.push({ type: 'Feature', properties: { done: j <= k ? 1 : 0 }, geometry: { type: 'LineString', coordinates: arc(S[j - 1], S[j]) } });
      if (map.getSource('rt')) map.getSource('rt').setData({ type: 'FeatureCollection', features: f });
      const p = k > 0 ? S[k - 1] : s; const bb = new maplibregl.LngLatBounds([s.lon, s.lat], [s.lon, s.lat]); bb.extend([p.lon, p.lat]);
      map.fitBounds(bb, { padding: { top: 30, bottom: 30, left: 30, right: 30 }, maxZoom: 4, duration: ready ? 900 : 0 });
    }
    $('knjnx').onclick = () => show(k + 1); $('knjpv').onclick = () => show(k - 1); $('knjrd').onclick = () => { const a = S[k].art; if (a && D.by[a]) C.go('know/a/' + a); };
    show(k);
    loadML().then(() => {
      if (!document.body.contains($('knjmap'))) return;
      map = new maplibregl.Map({ container: $('knjmap'), attributionControl: { compact: true }, style: { version: 8, sources: { ne: { type: 'raster', tiles: ['https://tiles.openfreemap.org/natural_earth/ne2sr/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 6, attribution: 'Natural Earth · OpenFreeMap' } }, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#bcd3e6' } }, { id: 'ne', type: 'raster', source: 'ne' }] }, center: [20, 40], zoom: 1.6, maxZoom: 6 });
      map.on('load', () => {
        map.addSource('rt', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'rt-all', type: 'line', source: 'rt', filter: ['==', ['get', 'done'], 0], paint: { 'line-color': '#2b2160', 'line-width': 1.5, 'line-opacity': 0.35, 'line-dasharray': [2, 2] } });
        map.addLayer({ id: 'rt-done', type: 'line', source: 'rt', filter: ['==', ['get', 'done'], 1], paint: { 'line-color': '#c9a24a', 'line-width': 3 } });
        S.forEach((s, i) => { const el = document.createElement('div'); el.className = 'kn-jpinw'; el.innerHTML = `<div class="kn-jpin">${i + 1}</div>`; el.onclick = () => show(i); mk.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([s.lon, s.lat]).addTo(map)); });
        show(k); ready = true; window.__knj = true;
      });
    }).catch(() => { $('knjmap').innerHTML = `<p class="kn-note">${yi() ? 'די מעפ האט זיך נישט געלאדן' : 'The map did not load'}</p>`; });
  }

  // v231 (the user 7:30 PM Nov 7): pick a year, a name or a place — the history explorer (know/x/<mode>/<value>)
  const GEM = (y) => { y = +y; if (!(y > 0)) return ''; const th = Math.floor(y / 1000), r = y % 1000; const U = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], TN = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], HN = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
    let s = HN[Math.floor(r / 100)]; const t = r % 100; s += t === 15 ? 'טו' : t === 16 ? 'טז' : TN[Math.floor(t / 10)] + U[t % 10];
    const F = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }; if (s.length > 1 && F[s.slice(-1)]) s = s.slice(0, -1) + F[s.slice(-1)];
    const out = s.length > 1 ? s.slice(0, -1) + '"' + s.slice(-1) : s ? s + "'" : ''; return (th ? U[th] + "'" : '') + out; };
  const SEC = (y) => { const c = y - 3760; return c > 0 ? (yi() ? c + '' : c + ' CE') : (yi() ? (1 - c) + ' פאר די ציילונג' : (1 - c) + ' BCE'); };
  const YL = (y) => (yi() ? GEM(y) + ' · ' + SEC(y) : y + ' · ' + SEC(y));
  function IX() { if (D._ix) return D._ix; const st = [], people = {}, places = {}, srcs = {}, secs = [];
    (D.sections || []).filter((s) => s.id.startsWith('hist_')).forEach((s) => { secs.push(s); s.boxes.forEach((b) => { const tg = b.tags || {}; const y0 = +tg.year_from || parseInt((b.years || {}).jewish, 10) || 0, y1 = +tg.year_to || y0;
      const pl = (tg.places && tg.places.length ? tg.places : (b.place && b.place.lat != null ? [{ yi: b.place.name_yi, en: b.place.name_en, lat: b.place.lat, lon: b.place.lon }] : [])).filter((p) => p && p.lat != null);
      const r = { b, y0, y1, pe: (tg.people || []).map((p) => p.yi), pl: pl.map((p) => p.yi), so: tg.sources || [] }; st.push(r);
      (tg.people || []).forEach((p) => { const k = p.yi; (people[k] = people[k] || { yi: p.yi, en: p.en, y: y0, n: 0 }).n++; people[k].y = Math.min(people[k].y, y0); });
      pl.forEach((p) => { const k = p.yi; (places[k] = places[k] || { yi: p.yi, en: p.en, lat: p.lat, lon: p.lon, n: 0, y: y0 }).n++; places[k].y = Math.min(places[k].y, y0); });
      r.so.forEach((x) => { srcs[x] = (srcs[x] || 0) + 1; }); }); });
    st.sort((a, c) => a.y0 - c.y0 || a.y1 - c.y1); st.forEach((r, i) => { r.i = i; r.b._ti = i; });
    const ys = st.map((r) => r.y0).filter((y) => y > 0);
    return (D._ix = { st, people: Object.values(people).sort((a, c) => a.y - c.y), places: Object.values(places).sort((a, c) => a.y - c.y), srcs: Object.keys(srcs).sort((a, c) => srcs[c] - srcs[a]), secs, ymin: Math.min(...ys), ymax: Math.max(...ys) }); }
  function pExplore(mode, val) { if (mode === 'e') val = ({ hist_churban_europe: 'hist_ww2', hist_after_war: 'hist_rebuild' })[val] || val;
    const X = IX(); mode = mode || 'y'; val = val == null ? '' : decodeURIComponent(val);
    if (mode === 'y' && !val) val = String(X.ymin);
    C.setHead(yi() ? '🔎 היסטאריע: יאר · נאמען · ארט' : '🔎 History: year · name · place');
    const tabs = [['y', '📅', 'יאר', 'Year'], ['p', '👤', 'נאמען', 'Name'], ['l', '📍', 'ארט', 'Place'], ['e', '🗂️', 'תקופה', 'Era'], ['s', '📚', 'ספר', 'Sefer'], ['q', '🔎', 'זוכן', 'Search']];
    const opt = (v, t, sel) => `<option value="${E(v)}"${sel ? ' selected' : ''}>${E(t)}</option>`;
    let ctl = '';
    if (mode === 'y') ctl = `<div class="kn-xy"><b id="knxyl">${E(YL(+val))}</b><input id="knxy" type="range" min="${X.ymin}" max="${X.ymax}" step="1" value="${E(val)}"><div class="kn-xyb"><button data-xy="-100">‹‹ 100</button><button data-xy="-10">‹ 10</button><button data-xy="10">10 ›</button><button data-xy="100">100 ››</button></div></div>`;
    else if (mode === 'p') ctl = `<select id="knxs">${opt('', yi() ? '— קלייבט א נאמען —' : '— pick a name —', !val)}${X.people.map((p) => opt(p.yi, (yi() ? p.yi : p.en || p.yi) + ' (' + p.n + ')', p.yi === val)).join('')}</select>`;
    else if (mode === 'l') ctl = `<select id="knxs">${opt('', yi() ? '— קלייבט אן ארט (אדער דריקט אויף דער מעפ) —' : '— pick a place (or tap the map) —', !val)}${X.places.map((p) => opt(p.yi, (yi() ? p.yi : p.en || p.yi) + ' (' + p.n + ')', p.yi === val)).join('')}</select>`;
    else if (mode === 'e') ctl = `<select id="knxs">${opt('', yi() ? '— קלייבט א תקופה —' : '— pick an era —', !val)}${X.secs.map((s) => opt(s.id, (s.icon || '') + ' ' + (yi() ? s.yi : s.en), s.id === val)).join('')}</select>`;
    else if (mode === 's') ctl = `<select id="knxs">${opt('', yi() ? '— קלייבט א ספר —' : '— pick a sefer —', !val)}${X.srcs.map((s) => opt(s, s, s === val)).join('')}</select>`;
    else ctl = `<input id="knxq" type="search" value="${E(val)}" placeholder="${yi() ? 'א נאמען, אן ארט, א ווארט…' : 'a name, a place, a word…'}">`;
    const n = (s) => String(s || '').toLowerCase();
    let rs;
    if (mode === 'y') { const Y = +val; rs = X.st.filter((r) => r.y0 <= Y + 30 && r.y1 >= Y - 30); if (!rs.length) rs = X.st.slice().sort((a, c) => Math.abs(a.y0 - Y) - Math.abs(c.y0 - Y)).slice(0, 4).sort((a, c) => a.i - c.i); }
    else if (mode === 'p') rs = val ? X.st.filter((r) => r.pe.includes(val)) : [];
    else if (mode === 'l') rs = val ? X.st.filter((r) => r.pl.includes(val)) : [];
    else if (mode === 'e') rs = val ? X.st.filter((r) => r.b._sec.id === val) : [];
    else if (mode === 's') rs = val ? X.st.filter((r) => r.so.includes(val)) : [];
    else rs = val.length > 1 ? X.st.filter((r) => [r.b.yi.title, r.b.en.title, r.b.yi.summary, r.b.en.summary].concat(r.pe, r.pl, r.b.yi.body || [], r.b.en.body || []).some((s) => (window.VS ? VS.hit(s, val) : n(s).includes(n(val))))) : [];
    const pins = {}; (rs.length ? rs : (mode === 'l' || mode === 'p' || mode === 's' || mode === 'e' || mode === 'q') && !val ? X.st : []).forEach((r) => { const tg = r.b.tags || {}; const pl = (tg.places && tg.places.length ? tg.places : [r.b.place]).filter((p) => p && p.lat != null); pl.forEach((p) => { (pins[p.yi] = pins[p.yi] || { p, n: 0 }).n++; }); });
    C.view.innerHTML = `<div class="kn kn-x"><div class="kn-xt">${tabs.map((t) => `<button class="${t[0] === mode ? 'on' : ''}" data-kgo="x/${t[0]}">${t[1]} ${yi() ? t[2] : t[3]}</button>`).join('')}</div>
      <div class="kn-xc">${ctl}</div><div id="knxmap"></div>
      <p class="kn-xn">${rs.length ? rs.length + (yi() ? ' מעשיות' : ' stories') : (val ? (yi() ? 'קיין מעשיות נישטא' : 'No stories') : (yi() ? 'דריקט אויף אן ארט אויף דער מעפ, אדער קלייבט אויבן' : 'Tap a place on the map, or pick above'))}</p>
      <div class="kn-list">${rs.map((r) => `<button class="kn-row" data-kgo="a/${E(r.b.id)}">${TH(r.b)}<span><b>${RN(T(r.b).title)}</b><small>${E(yi() ? GEM(r.y0) : r.y0)} · ${E(SEC(r.y0))}${r.pl[0] ? ' · ' + E(r.pl[0]) : ''}</small></span></button>`).join('')}</div></div>`;
    const go = (m, v) => C.go('know/x/' + m + (v !== '' && v != null ? '/' + encodeURIComponent(v) : ''));
    const s = C.view.querySelector('#knxs'); if (s) s.onchange = () => go(mode, s.value);
    const q = C.view.querySelector('#knxq'); if (q) { let t = 0; q.oninput = () => { clearTimeout(t); t = setTimeout(() => go('q', q.value.trim()), 600); }; if (val) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
    const y = C.view.querySelector('#knxy'); if (y) { const lab = C.view.querySelector('#knxyl'); y.oninput = () => { lab.textContent = YL(+y.value); }; y.onchange = () => go('y', y.value); C.view.querySelectorAll('[data-xy]').forEach((bt) => { bt.onclick = () => go('y', Math.max(X.ymin, Math.min(X.ymax, +val + +bt.dataset.xy))); }); }
    loadML().then(() => {
      const el = C.view.querySelector('#knxmap'); if (!el) return;
      const map = new maplibregl.Map({ container: el, attributionControl: { compact: true }, style: { version: 8, sources: { ne: { type: 'raster', tiles: ['https://tiles.openfreemap.org/natural_earth/ne2sr/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 6, attribution: 'Natural Earth · OpenFreeMap' } }, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#bcd3e6' } }, { id: 'ne', type: 'raster', source: 'ne' }] }, center: [25, 40], zoom: 1.4, maxZoom: 7 });
      const P = Object.values(pins); const bb = new maplibregl.LngLatBounds();
      P.forEach((x) => { const m = document.createElement('div'); m.className = 'kn-xpin' + (mode === 'l' && x.p.yi === val ? ' on' : ''); m.innerHTML = `<i>${x.n}</i><span>${E(yi() ? x.p.yi : x.p.en || x.p.yi)}</span>`; m.onclick = (ev) => { ev.stopPropagation(); go('l', x.p.yi); }; new maplibregl.Marker({ element: m, anchor: 'bottom' }).setLngLat([x.p.lon, x.p.lat]).addTo(map); bb.extend([x.p.lon, x.p.lat]); });
      map.on('load', () => { if (P.length) map.fitBounds(bb, { padding: 40, maxZoom: P.length === 1 ? 5 : 5, duration: 0 }); window.__knx = true; });
    }).catch(() => {});
  }
  function pSearch(q) { C.setHead(yi() ? '🔎 זוכן' : '🔎 Search'); const n = (s) => String(s || '').toLowerCase(); const rs = Object.values(D.by).filter((b) => [b.yi.title, b.en.title, b.yi.summary, b.en.summary].some((s) => (window.VS ? VS.hit(s, q) : n(s).includes(n(q))))); C.view.innerHTML = `<div class="kn"><input id="knq" type="search" value="${E(q)}"><div class="kn-list">${rs.map(row).join('') || '<p class="kn-note">—</p>'}</div></div>`; const i = C.view.querySelector('#knq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  async function route(parts, ctx) {
    C = ctx; if (!D) { C.view.innerHTML = '<div class="skel"></div>'.repeat(4); try { await load(); } catch (e) { C.view.innerHTML = `<p class="kn-note">${yi() ? 'עס האט זיך נישט געלאדן, פרובירט נאכאמאל' : 'Could not load, try again'}</p>`; return; } }
    const [a, b] = parts || []; if (a === 's') return pSec(b); if (a === 'a') return pArt(b); if (a === 'q') return pSearch(b || ''); if (a === 'j') return pJourney(b); if (a === 'x') return pExplore(b, (parts || [])[2]); if (a === 'p') return pPeriod(b); return pHome();
  }
  document.addEventListener('click', (e) => {
    if (!C || !document.body.classList.contains('r-know')) return;
    const hv = e.target.closest('[data-khv]'); if (hv) { try { localStorage.setItem('kn_hv', hv.dataset.khv); } catch (x) {} pHome(); return; }
    const g = e.target.closest('[data-kgo]'); if (g) { C.go('know/' + g.dataset.kgo); return; }
    const l = e.target.closest('[data-klisten]'); if (l) { const a = document.getElementById('knaud'); const b = D.by[l.dataset.klisten]; if (a && b) { if (!a.src) a.src = BASE + b.audio_en; a.onended = () => { const nb = C.view.querySelector('.kn-nextbig'); const id = nb && nb.dataset.kgo ? nb.dataset.kgo.slice(2) : ''; l.classList.remove('on'); if (id && D.by[id] && D.by[id].audio_en) { try { sessionStorage.setItem('kn_al', id); } catch (er) {} C.go('know/a/' + id); } }; /*v252n: heard to the end = the next piece*/ if (a.paused) { a.play().catch(() => {}); l.classList.add('on'); } else { a.pause(); l.classList.remove('on'); } } }
  });
  let qT = 0; document.addEventListener('input', (e) => { if (!C || e.target.id !== 'knq') return; const v = e.target.value.trim(); clearTimeout(qT); qT = setTimeout(() => C.go(v ? 'know/q/' + encodeURIComponent(v) : 'know'), 450); });
  window.ShtetlKnow = { route };
})();
