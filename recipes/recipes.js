/* v241 cook (the user Nov 8 2026 11:39 AM): 👨‍🍳 the cook in the app, ❤️ favorites, dish categories, search filters, ×½/×2/×3, recipe → shopping list, 🔠 bigger text. */
/* שטעטעלע קאכבוך — v216 (the user Nov 4 6:44 PM – 10:25 PM): a full, ORGANIZED kosher recipe book.
   Boxes: פליישיגס · מילכיגס · פארעוו · פסח · יום טוב (general + one sub-box per Yom Tov); inside each: קאכן / באקן, by day & meal.
   Recipe page: big picture (computer-made pictures are labeled), servings scaling, spicy toggle, step timers with alarm, English listen (male voice),
   real ratings only (1–5 from app users; nothing shown until someone rated), "ask the cook" (WhatsApp to Tab), add to the meal plan.
   Meal plan: next 3 weeks (Shabbos + Yom Tov marked), dishes per day, people per day -> one combined shopping list. Saved on the phone. */
(function () {
  const BASE = '/recipes/';
  let C = null, D = null, loading = null;
  const S = { get: (k, d) => { try { const v = JSON.parse(localStorage.getItem('rec_' + k)); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('rec_' + k, JSON.stringify(v)); } catch (e) {} } };
  const yi = () => C.lang !== 'en';
  const T = (r) => (yi() ? r.yi : r.en) || r.en || r.yi;
  const E = (s) => C.esc(String(s == null ? '' : s));
  const KIND = { fleishig: ['🥩', 'פליישיג', 'Fleishig', '#b3261e'], milchig: ['🥛', 'מילכיג', 'Milchig', '#1f5fbf'], pareve: ['🌿', 'פארעוו', 'Pareve', '#1e7d4f'] };
  const ALL_ALG = [['nuts', 'ניס', 'Nuts'], ['peanuts', 'פינאטס', 'Peanuts'], ['gluten', 'גלוטן', 'Gluten'], ['eggs', 'אייער', 'Eggs'], ['dairy', 'מילכיגס', 'Dairy'], ['sesame', 'סומסום', 'Sesame'], ['fish', 'פיש', 'Fish'], ['soy', 'סויע', 'Soy']];
  const DIETS = [['quick', '⚡ שנעל (אונטער 30 מינוט)', '⚡ Quick (under 30 min)'], ['easy', '👌 גרינג', '👌 Easy'], ['kid_friendly', '🧒 קינדער האבן ליב', '🧒 Kid friendly'], ['budget', '💲 ביליג', '💲 Budget'], ['gluten_free', '🌾 אן גלוטן', '🌾 Gluten free'], ['diabetic_ok', '🩸 ווייניג צוקער', '🩸 Low sugar / diabetic'], ['low_salt', '🧂 ווייניג זאלץ', '🧂 Low salt']];
  // v241 cook: dish categories (every category 15+ recipes), picture fallback, favorites
  const DISH = [['soup', '🍲', 'זופן', 'Soups'], ['salad', '🥗', 'סאלאטן', 'Salads'], ['fish', '🐟', 'פיש', 'Fish'], ['chicken', '🍗', 'הינדל', 'Chicken'], ['meat', '🥩', 'פלייש', 'Meat'], ['kugel', '🥔', 'קוגלען', 'Kugels'], ['side', '🍚', 'צולייגן', 'Side dishes'], ['dairy', '🧀', 'מילכיגע מאכלים', 'Dairy dishes'], ['bread', '🍞', 'חלה און ברויט', 'Challah & bread'], ['cake', '🍰', 'קעיקס', 'Cakes'], ['cookies', '🍪', 'קיכלעך', 'Cookies'], ['dessert', '🍮', 'דעזערטן', 'Desserts'], ['dip', '🥚', 'דיפס און ספרעדס', 'Dips & spreads']];
  const dishOf = (id) => DISH.find((d) => d[0] === id);
  const imgBg = (r) => (r.img ? `background-image:url('${BASE + E(r.img)}')` : '');
  const noPic = (r) => (r.img ? '' : `<i class="rc-nopic">${(dishOf(r.dish) || [0, '🍽️'])[1]}</i>`);
  const favs = () => S.get('fav', []); const isFav = (id) => favs().includes(id);
  const xshop = () => S.get('xshop', {});
  async function load() {
    if (D) return D;
    if (!loading) loading = fetch(BASE + 'data/recipes.json?v=' + (window.REC_V || '1'), { cache: 'no-cache' }).then((r) => r.json()).then((j) => { D = j; D.by = {}; (D.recipes || []).forEach((r) => { D.by[r.id] = r; }); return D; }).catch((e) => { loading = null; throw e; });
    return loading;
  }
  function lbl(list, id) { const x = (D[list] || []).find((b) => b.id === id); return x ? (yi() ? x.yi : x.en) : id; }
  function hidden(r) {
    const alg = S.get('alg', []); if (alg.some((a) => (r.allergens || []).includes(a))) return true;
    const di = S.get('diet', []); for (const d of di) { if (d === 'quick' && !(r.time_total_min <= 30 || (r.tags || []).includes('quick'))) return true; if (d === 'easy' && r.difficulty !== 'easy') return true; if (!['quick', 'easy'].includes(d) && !(r.tags || []).includes(d)) return true; }
    return false;
  }
  const list = (f) => (D.recipes || []).filter((r) => !hidden(r) && (!f || f(r)));
  function card(r) {
    const t = T(r); const k = KIND[r.kind] || ['', '', '', '#666'];
    return `<button class="rc-card" data-rec="${E(r.id)}"><span class="rc-img${r.img ? '' : ' none'}" style="${imgBg(r)}">${noPic(r)}${r.img_source && r.img_source.kind === 'generated' ? '<i class="rc-gen">🖥️</i>' : ''}${r.tab_pick ? '<i class="rc-pick">⭐</i>' : ''}${isFav(r.id) ? '<i class="rc-fv">❤️</i>' : ''}</span><span class="rc-t">${E(t.title)}</span><span class="rc-m"><b style="color:${k[3]}">${k[0]} ${E(yi() ? k[1] : k[2])}</b>${r.pesach ? ' · 🍷 ' + (yi() ? 'פסח' : 'Pesach') : ''} · ⏱ ${mins(r.time_total_min)}</span></button>`;
  }
  const grid = (rs) => rs.length ? `<div class="rc-grid">${rs.map(card).join('')}</div>` : `<p class="rc-empty">${yi() ? 'קיין רעצעפטן נישטא (טשעקט די פילטערס ⚙️)' : 'No recipes (check the filters ⚙️)'}</p>`;
  function mins(m) { m = +m || 0; if (m < 60) return m + (yi() ? ' מינ׳' : ' min'); const h = Math.floor(m / 60), r = m % 60; return h + (yi() ? ' שעה' : ' h') + (r ? ' ' + r + (yi() ? ' מינ׳' : ' min') : ''); }
  function top(title) { C.setHead(title); }
  function bar() {
    const nAlg = S.get('alg', []).length + S.get('diet', []).length;
    return `<div class="rc-bar"><input id="rcq" type="search" placeholder="${yi() ? '🔎 זוכט א רעצעפט…' : '🔎 Search a recipe…'}" value="${E(S.get('q', ''))}"><button class="rc-ib" data-rgo="cook" title="cook">👨‍🍳</button><button class="rc-ib" data-rgo="fav" title="favorites">❤️${favs().length ? `<sup>${favs().length}</sup>` : ''}</button><button class="rc-ib" data-rgo="plan" title="plan">📅</button><button class="rc-ib" data-rgo="shop" title="shop">🛒</button><button class="rc-ib" data-rgo="set" title="settings">⚙️${nAlg ? `<sup>${nAlg}</sup>` : ''}</button></div>`;
  }
  // ---------- pages ----------
  function pHome() {
    top(yi() ? '🍲 קאכבוך' : '🍲 Recipe book');
    const boxes = (D.boxes || []).map((b) => { const rs = list((r) => (r.box || []).includes(b.id)); const pic = (rs.find((r) => r.tab_pick) || rs[0]); const ic = { fleishig: '🥩', milchig: '🥛', pareve: '🌿', pesach: '🍷', yomtov: '🕯️' }[b.id] || '🍽️';
      return `<button class="rc-box rc-${b.id}" data-rgo="b/${b.id}" style="${pic ? `background-image:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.65)),url('${BASE + E(pic.img)}')` : ''}"><b>${ic} ${E(yi() ? b.yi : b.en)}</b><small>${rs.length} ${yi() ? 'רעצעפטן' : 'recipes'}</small></button>`; }).join('');
    const days = [['weekday', '🗓️'], ['shabbos', '🕯️']].map(([d, ic]) => `<button class="chip" data-rgo="d/${d}">${ic} ${E(lbl('days', d))}</button>`).join('');
    const meals = (D.meals || []).map((m) => `<button class="chip" data-rgo="m/${m.id}">${E(yi() ? m.yi : m.en)}</button>`).join('');
    const picks = list((r) => r.tab_pick).slice(0, 12);
    const dishes = DISH.map(([id, ic, y, e]) => { const n = list((r) => r.dish === id).length; return n ? `<button class="chip" data-rgo="k/${id}">${ic} ${E(yi() ? y : e)} <small>${n}</small></button>` : ''; }).join('');
    C.view.innerHTML = `<div class="rc">${bar()}<button class="rc-cookbig" data-rgo="cook"><i>👨‍🍳</i><span><b>${yi() ? 'פרעגט דעם קעכער' : 'Ask the cook'}</b><small>${yi() ? 'וואס צו מאכן, אנשטאט וואס, ווי לאנג, פאר וויפיל מענטשן' : 'what to make, substitutes, how long, how many people'}</small></span></button>${menuHtml()}<div class="rc-boxes">${boxes}</div>
      <h3 class="rc-h">${yi() ? 'לויט מאכל' : 'By dish'}</h3><div class="chips">${dishes}</div>
      <button class="rc-big" data-rgo="q/">📖 ${yi() ? 'אלע רעצעפטן' : 'All recipes'} (${list().length}) · ${yi() ? 'זוכן און פילטערן' : 'search & filter'}</button>
      <h3 class="rc-h">${yi() ? 'לויט טאג' : 'By day'}</h3><div class="chips">${days}</div>
      <h3 class="rc-h">${yi() ? 'לויט סעודה / מאלצייט' : 'By meal'}</h3><div class="chips">${meals}</div>
      <div class="rc-two"><button class="rc-big" data-rgo="plan">📅 ${yi() ? 'מאלצייט פלאן (שבת / יום טוב)' : 'Meal plan (Shabbos / Yom Tov)'}</button><button class="rc-big" data-rgo="shop">🛒 ${yi() ? 'שאפינג ליסט' : 'Shopping list'}</button></div>
      <h3 class="rc-h">⭐ ${yi() ? 'Tab׳ס אויסגעקליבענע' : "Tab's picks"}</h3>${grid(picks)}
      <p class="rc-note">${yi() ? 'אלע רעצעפטן זענען כשר: קיין פלייש מיט מילך. ⭐ שטערן קומען נאר פון לייענער וואס האבן עס געמאכט. 🖥️ = בילד געמאכט מיט קאמפיוטער.' : 'All recipes are kosher: never meat with milk. ⭐ ratings come only from readers who made it. 🖥️ = computer-made picture.'}</p></div>`;
  }
  // v367 daily menu (the user Dec 3 11:10 AM): every day its own menu from the recipes we have; Shabbos menu on Fri/Sat
  function dailyMenu() {
    const now = new Date(); const day = now.getDay();
    const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
    const seed = now.getFullYear() * 1000 + doy;
    const pick = (meal, off) => { let rs = list((r) => (r.meals || []).includes(meal) && r.img); if (!rs.length) rs = list((r) => (r.meals || []).includes(meal)); return rs.length ? rs[(seed * 7 + off * 13) % rs.length] : null; };
    const slots = day === 5 ? [['breakfast', 0], ['friday_night', 1], ['shabbos_day', 2], ['shalosh_seudos', 3]]
      : day === 6 ? [['shabbos_day', 0], ['shalosh_seudos', 1], ['melave_malka', 2]]
      : [['breakfast', 0], ['lunch', 1], ['supper', 2]];
    const out = []; const seen = new Set();
    for (const [m, off] of slots) { let r = pick(m, off); let n = 0; while (r && seen.has(r.id) && n < 6) { n++; r = pick(m, off + n); } if (r && !seen.has(r.id)) { seen.add(r.id); out.push([m, r]); } }
    return out;
  }
  function menuHtml() {
    const ms = dailyMenu(); if (!ms.length) return '';
    const shab = new Date().getDay() >= 5;
    return `<h3 class="rc-h">🍽️ ${shab ? (yi() ? 'תפריט פאר שבת' : 'Shabbos menu') : (yi() ? 'תפריט פון היינט' : "Today's menu")}</h3><div class="rc-menu">` +
      ms.map(([m, r]) => `<div class="rc-mrow"><span class="rc-mname">${E(lbl('meals', m))}</span><button class="rc-mdish" data-rec="${E(r.id)}"><span class="rc-mimg${r.img ? '' : ' none'}" style="${imgBg(r)}">${noPic(r)}</span><span><b>${E(T(r).title)}</b><small>⏱ ${mins(r.time_total_min)}</small></span></button></div>`).join('') + '</div>';
  }
  function typeTabs(cur, base) { return `<div class="rc-tabs">${[['', yi() ? 'אלעס' : 'All'], ['cooking', '🍳 ' + lbl('types', 'cooking')], ['baking', '🧁 ' + lbl('types', 'baking')]].map(([k, n]) => `<button class="${(cur || '') === k ? 'on' : ''}" data-rgo="${base}${k ? '/' + k : ''}">${E(n)}</button>`).join('')}</div>`; }
  function pBox(box, type) {
    const b = (D.boxes || []).find((x) => x.id === box); top('🍲 ' + (b ? (yi() ? b.yi : b.en) : box));
    const inBox = (r) => (r.box || []).includes(box) && (!type || r.type === type);
    let h = bar() + typeTabs(type, 'b/' + box);
    if (box === 'yomtov') {
      const gen = list((r) => inBox(r) && (r.yomtov || []).includes('general'));
      h += `<h3 class="rc-h">🕯️ ${yi() ? 'פאר יעדן יום טוב' : 'For every Yom Tov'}</h3>${grid(gen)}<h3 class="rc-h">${yi() ? 'יעדער יום טוב באזונדער' : 'Each Yom Tov'}</h3><div class="rc-ytg">`;
      h += (D.yomtov || []).filter((y) => y.id !== 'general').map((y) => { const n = y.id === 'pesach' ? list((r) => (r.box || []).includes('pesach')).length : list((r) => inBox(r) && (r.yomtov || []).includes(y.id)).length; return `<button class="rc-yt" data-rgo="${y.id === 'pesach' ? 'b/pesach' : 'y/' + y.id}"><b>${E(yi() ? y.yi : y.en)}</b><small>${n}</small></button>`; }).join('') + '</div>';
    } else {
      const order = ['friday_night', 'shabbos_day', 'shalosh_seudos', 'melave_malka', 'breakfast', 'lunch', 'supper'];
      const rs = list(inBox); const seen = new Set();
      for (const m of order) { const g = rs.filter((r) => !seen.has(r.id) && (r.meals || []).includes(m)); if (!g.length) continue; g.forEach((r) => seen.add(r.id)); h += `<h3 class="rc-h">${E(lbl('meals', m))}</h3>${grid(g)}`; }
      const rest = rs.filter((r) => !seen.has(r.id)); if (rest.length) h += `<h3 class="rc-h">${yi() ? 'מער' : 'More'}</h3>${grid(rest)}`;
      if (!rs.length) h += grid([]);
    }
    C.view.innerHTML = `<div class="rc">${h}</div>`;
  }
  function pYT(y, type) { top('🕯️ ' + lbl('yomtov', y)); C.view.innerHTML = `<div class="rc">${bar()}${typeTabs(type, 'y/' + y)}${grid(list((r) => (r.yomtov || []).includes(y) && (!type || r.type === type)))}</div>`; }
  function pFilter(kind, v) { top('🍲 ' + (kind === 'd' ? lbl('days', v) : lbl('meals', v))); C.view.innerHTML = `<div class="rc">${bar()}${grid(list((r) => (kind === 'd' ? r.days || [] : r.meals || []).includes(v)))}</div>`; }
  function pSearch(q) {
    top(yi() ? '🔎 זוכן' : '🔎 Search'); const n = (s) => String(s || '').toLowerCase(); q = String(q || '').trim();
    const fk = S.get('fk', ''), fw = S.get('fw', '');
    const okF = (r) => (!fk || r.kind === fk) && (!fw || (fw === 'yomtov' ? (r.yomtov || []).length > 0 : (r.days || []).includes(fw)));
    const rs = list((r) => okF(r) && (!q || [r.yi && r.yi.title, r.en && r.en.title, r.yi && r.yi.intro, r.en && r.en.intro, r.yi && (r.yi.ingredients || []).map((i) => i.item).join(' '), r.en && (r.en.ingredients || []).map((i) => i.item).join(' ')].some((s) => (window.VS ? VS.hit(s, q) : n(s).includes(n(q))))));
    const chip = (key, v, label, cur) => `<button class="chip${cur === v ? ' on' : ''}" data-fset="${key}:${v}">${label}</button>`;
    const fbar = `<div class="chips rc-f">${chip('fk', '', yi() ? 'אלעס' : 'All', fk)}${chip('fk', 'fleishig', '🥩 ' + (yi() ? 'פליישיג' : 'Fleishig'), fk)}${chip('fk', 'milchig', '🥛 ' + (yi() ? 'מילכיג' : 'Milchig'), fk)}${chip('fk', 'pareve', '🌿 ' + (yi() ? 'פארעוו' : 'Pareve'), fk)}</div><div class="chips rc-f">${chip('fw', '', yi() ? 'יעדן טאג' : 'Any day', fw)}${chip('fw', 'weekday', '🗓️ ' + (yi() ? 'וואכעדיג' : 'Weekday'), fw)}${chip('fw', 'shabbos', '🕯️ ' + (yi() ? 'שבת' : 'Shabbos'), fw)}${chip('fw', 'yomtov', '🍷 ' + (yi() ? 'יום טוב' : 'Yom Tov'), fw)}</div>`;
    C.view.innerHTML = `<div class="rc">${bar()}${fbar}<p class="rc-cnt">${rs.length} ${yi() ? 'רעצעפטן' : 'recipes'}</p>${grid(rs)}</div>`; const i = C.view.querySelector('#rcq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  // ---------- one recipe ----------
  const FR = [[0.125, '⅛'], [0.25, '¼'], [0.333, '⅓'], [0.5, '½'], [0.667, '⅔'], [0.75, '¾']];
  function qty(q) { if (q == null) return ''; if (q >= 10) return String(Math.round(q)); const w = Math.floor(q); const f = q - w; let best = ''; let bd = 0.06; for (const [v, s] of FR) { if (Math.abs(f - v) < bd) { bd = Math.abs(f - v); best = s; } } if (f < 0.06) return String(w || (q > 0 ? '⅛' : '0')); if (f > 0.94) return String(w + 1); return best ? (w ? w + best : best) : (Math.round(q * 10) / 10).toString(); }
  const ingHTML = (t, f) => (t.ingredients || []).map((i) => `<li><b>${i.q == null ? '' : `<bdi dir=ltr>${E(qty(i.q * f))}</bdi>`} ${E(i.unit || '')}</b> ${E(i.item)}</li>`).join('');
  const PPLMAX = 200;
  let rate = {};
  async function loadRates(ids) { try { const j = await (await fetch('/api/rate?ids=' + encodeURIComponent(ids.join(',')), { cache: 'no-store' })).json(); Object.assign(rate, j.r || {}); } catch (e) {} }
  function devId() { let d = localStorage.getItem('rec_dev'); if (!d) { d = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('rec_dev', d); } return d; }
  function pRec(id) {
    const r = D.by[id]; if (!r) { C.view.innerHTML = '<p class="rc-empty">—</p>'; return; }
    const t = T(r); const k = KIND[r.kind] || ['', '', '', '#666'];
    const ppl = S.get('ppl_' + id, r.servings || 4); const f = ppl / (r.servings || 4); const spicy = S.get('spicy_' + id, S.get('spicy', false));
    const mine = S.get('myrate', {})[id] || 0; const rr = rate[id];
    top('🍲 ' + t.title);
    const gen = r.img_source && r.img_source.kind === 'generated';
    const ings = ingHTML(t, f);
    const steps = (t.steps || []).map((s, n) => `<li><span>${E(s.text)}</span>${s.minutes > 0 ? `<button class="rc-tm" data-tm="${s.minutes}" data-tn="${n + 1}">⏱ ${mins(s.minutes)}</button>` : ''}</li>`).join('');
    const sv = r.spicy && (yi() ? r.spicy.spicy_variant_yi : r.spicy.spicy_variant_en);
    C.view.innerHTML = `<div class="rc rc-one${S.get('big', false) ? ' rc-bigtxt' : ''}">
      ${r.img ? `<div class="rc-hero" style="${imgBg(r)}">${gen ? `<i class="rc-genl">🖥️ ${E(yi() ? D.notes.img_generated_label_yi : D.notes.img_generated_label_en)}</i>` : ''}</div>` : ''}
      <h2 class="rc-title">${E(t.title)}</h2>
      <div class="rc-badges"><b style="background:${k[3]}">${k[0]} ${E(yi() ? k[1] : k[2])}</b>${r.pesach ? `<b class="rc-pes">🍷 ${yi() ? 'כשר פאר פסח' : 'Kosher for Pesach'}${r.gebrokts === false ? (yi() ? ' · נישט געבראקטס' : ' · non-gebrokts') : r.gebrokts ? (yi() ? ' · געבראקטס' : ' · gebrokts') : ''}</b>` : ''}<span>⏱ ${mins(r.time_total_min)}</span><span>${E({ easy: yi() ? '👌 גרינג' : '👌 Easy', medium: yi() ? '👍 מיטל' : '👍 Medium', hard: yi() ? '💪 שווער' : '💪 Hard' }[r.difficulty] || '')}</span>${r.tab_pick ? `<span>⭐ ${yi() ? 'Tab׳ס אויסגעקליבענע' : "Tab's pick"}</span>` : ''}</div>
      <p class="rc-intro">${E(t.intro)}</p>${r.dish && dishOf(r.dish) ? `<p class="rc-dish"><button class="chip" data-rgo="k/${E(r.dish)}">${dishOf(r.dish)[1]} ${E(yi() ? dishOf(r.dish)[2] : dishOf(r.dish)[3])}</button></p>` : ''}
      <div class="rc-acts"><button class="rc-act${isFav(r.id) ? ' on' : ''}" data-rfav="${E(r.id)}">${isFav(r.id) ? '❤️' : '🤍'} ${yi() ? 'פעיווארעט' : 'Favorite'}</button><button class="rc-act" data-cook="${E(r.id)}">👨‍🍳 ${yi() ? 'פרעגט דעם קעכער' : 'Ask the cook'}</button><button class="rc-act" data-addplan="${E(r.id)}">📅 ${yi() ? 'צום פלאן' : 'Add to plan'}</button>${r.audio_en ? `<button class="rc-act" data-listen="${E(r.id)}">🔊 ${yi() ? 'הערן (ענגליש)' : 'Listen'}</button>` : ''}<button class="rc-act${xshop()[r.id] ? ' on' : ''}" data-xshop="${E(r.id)}">🛒 ${xshop()[r.id] ? (yi() ? 'אין ליסט ✓' : 'On the list ✓') : (yi() ? 'צום ליסט' : 'To shopping list')}</button><button class="rc-act" data-big="1">🔠 ${S.get('big', false) ? (yi() ? 'קלענער' : 'Smaller') : (yi() ? 'גרעסער' : 'Bigger')}</button></div>
      <audio id="rcaud" preload="none"></audio>
      <div class="rc-sec"><div class="rc-sh"><b>🧾 ${yi() ? 'וואס מען דארף' : 'Ingredients'}</b></div><div class="rc-pplrow"><label for="rcppl">👨‍👩‍👧‍👦 ${yi() ? 'פאר וויפיל מענטשן:' : 'For how many people:'}</label><span class="rc-ppl rc-pplone"><input id="rcppl" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="9" enterkeyhint="done" autocomplete="off" value="${ppl}" aria-label="${yi() ? 'פאר וויפיל מענטשן' : 'For how many people'}"></span></div><p class="rc-pplhint">${yi() ? 'דריקט אויף דער צאל און שרייבט וויפיל מענטשן' : 'Tap the number and type how many people'}</p><ul class="rc-ing">${ings}</ul></div>
      ${sv ? `<label class="rc-spicy"><input type="checkbox" id="rcspicy" ${spicy ? 'checked' : ''}> 🌶️ ${yi() ? 'שארף' : 'Spicy'}</label>${spicy ? `<p class="rc-sv">🌶️ ${E(sv)}</p>` : ''}` : ''}
      <div class="rc-sec"><div class="rc-sh"><b>👣 ${yi() ? 'ווי אזוי צו מאכן' : 'How to make it'}</b></div><ol class="rc-steps">${steps}</ol></div>
      ${(t.tips || []).length ? `<div class="rc-sec"><div class="rc-sh"><b>💡 ${yi() ? 'עצות' : 'Tips'}</b></div><ul class="rc-tips">${t.tips.map((x) => `<li>${E(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="rc-sec rc-rate"><div class="rc-sh"><b>⭐ ${yi() ? 'האט איר עס געמאכט? גיט שטערן' : 'Made it? Rate it'}</b></div><div class="rc-stars">${[1, 2, 3, 4, 5].map((n) => `<button data-star="${n}" class="${n <= mine ? 'on' : ''}">★</button>`).join('')}</div><small id="rcrate">${rr && rr.n ? `${(Math.round(rr.avg * 10) / 10)} ★ · ${rr.n} ${yi() ? 'לייענער' : 'readers'}` : (yi() ? 'נאך קיין שטערן נישט' : 'No ratings yet')}</small></div>
      ${r.img_source ? `<p class="rc-src">${gen ? '🖥️ ' + E(yi() ? D.notes.img_generated_label_yi : D.notes.img_generated_label_en) : '📷 ' + E(r.img_source.author || '') + ' · ' + E(r.img_source.license || '') + ' · Wikimedia Commons'}</p>` : ''}
    </div>`;
    if (!rr) loadRates([id]).then(() => { const el = C.view.querySelector('#rcrate'); const x = rate[id]; if (el && x && x.n) el.textContent = `${Math.round(x.avg * 10) / 10} ★ · ${x.n} ${yi() ? 'לייענער' : 'readers'}`; });
  }
  // ---------- timers ----------
  const timers = [];
  function beep() { try { const ac = new (window.AudioContext || window.webkitAudioContext)(); for (let i = 0; i < 6; i++) { const o = ac.createOscillator(); const g = ac.createGain(); o.frequency.value = i % 2 ? 660 : 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(0.0001, ac.currentTime + i * 0.45); g.gain.exponentialRampToValueAtTime(0.5, ac.currentTime + i * 0.45 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + i * 0.45 + 0.35); o.start(ac.currentTime + i * 0.45); o.stop(ac.currentTime + i * 0.45 + 0.4); } } catch (e) {} try { navigator.vibrate && navigator.vibrate([400, 200, 400, 200, 400]); } catch (e) {} }
  function drawTimers() {
    let el = document.getElementById('rctimers'); if (!timers.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'rctimers'; document.body.appendChild(el); }
    const now = Date.now();
    el.innerHTML = timers.map((t, i) => { const left = Math.max(0, Math.round((t.end - now) / 1000)); const mm = Math.floor(left / 60), ss = left % 60; return `<div class="rct${left ? '' : ' done'}"><span>${E(t.name)}</span><b>${left ? mm + ':' + String(ss).padStart(2, '0') : (yi() ? 'פארטיג!' : 'Done!')}</b><button data-tx="${i}">✕</button></div>`; }).join('');
  }
  setInterval(() => { if (!timers.length) return; const now = Date.now(); timers.forEach((t) => { if (!t.rang && now >= t.end) { t.rang = 1; beep(); } }); drawTimers(); }, 1000);
  // ---------- settings ----------
  function pSet() {
    top(yi() ? '⚙️ קאכבוך סעטינגס' : '⚙️ Recipe settings');
    const alg = S.get('alg', []), di = S.get('diet', []);
    C.view.innerHTML = `<div class="rc rc-set"><h3 class="rc-h">${yi() ? '🚫 אלערגיס — נישט ווייזן רעצעפטן מיט:' : '🚫 Allergies — hide recipes with:'}</h3><div class="rc-checks">${ALL_ALG.map(([k, a, b]) => `<label><input type="checkbox" data-alg="${k}" ${alg.includes(k) ? 'checked' : ''}> ${E(yi() ? a : b)}</label>`).join('')}</div>
      <h3 class="rc-h">${yi() ? '🥗 ווייזן נאר:' : '🥗 Show only:'}</h3><div class="rc-checks">${DIETS.map(([k, a, b]) => `<label><input type="checkbox" data-diet="${k}" ${di.includes(k) ? 'checked' : ''}> ${E(yi() ? a : b)}</label>`).join('')}</div>
      <h3 class="rc-h">🌶️ ${yi() ? 'שארף' : 'Spicy'}</h3><label class="rc-spicy"><input type="checkbox" id="rcspdef" ${S.get('spicy', false) ? 'checked' : ''}> ${yi() ? 'ווייזן אלעמאל די שארפע ווערזשן' : 'Always show the spicy version'}</label>
      <h3 class="rc-h">👨‍👩‍👧‍👦 ${yi() ? 'וויפיל מענטשן רעגולער' : 'Usual number of people'}</h3><div class="rc-ppl big"><button data-dppl="-1">−</button><b>${S.get('ppl', 6)}</b><button data-dppl="1">+</button></div>
      <p class="rc-note">${yi() ? 'די סעטינגס בלייבן אויף אייער טעלעפאן.' : 'These settings stay on your phone.'}</p></div>`;
  }
  // ---------- meal plan + shopping list ----------
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let hol = null;
  async function holidays() {
    if (hol) return hol; const s = new Date(); const e = new Date(Date.now() + 60 * 864e5);
    try { const j = await (await fetch(`https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&mod=off&nx=off&ss=off&mf=off&c=off&s=off&lg=${yi() ? 'he' : 's'}&start=${ymd(s)}&end=${ymd(e)}`)).json(); hol = {}; (j.items || []).forEach((i) => { const d = (i.date || '').slice(0, 10); (hol[d] = hol[d] || []).push(yi() ? (i.hebrew || i.title) : i.title); }); } catch (x) { hol = {}; }
    return hol;
  }
  const plan = () => S.get('plan', {}); const setPlan = (p) => S.set('plan', p);
  function pPlan(day) {
    top(yi() ? '📅 מיל פלאן' : '📅 Meal plan'); const p = plan();
    if (day) return pPlanDay(day);
    const days = []; for (let i = 0; i < 21; i++) days.push(new Date(Date.now() + i * 864e5));
    const WD = yi() ? ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת קודש'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shabbos'];
    const row = (d) => { const k = ymd(d); const x = p[k] || { items: [] }; const h = (hol || {})[k] || []; const sh = d.getDay() === 6 || d.getDay() === 5;
      return `<button class="rc-day${sh ? ' sh' : ''}${h.length ? ' yt' : ''}" data-rgo="plan/${k}"><span class="rc-dn"><b>${E(WD[d.getDay()])}</b><small>${E(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</small></span><span class="rc-dh">${h.map(E).join(' · ')}</span><span class="rc-dc">${x.items.length ? `<b>${x.items.length}</b> ${yi() ? 'מאכלים' : 'dishes'}` : '＋'}</span></button>`; };
    C.view.innerHTML = `<div class="rc"><p class="rc-note">${yi() ? 'קלייבט א טאג, לייגט צו מאכלים. אונטן: אלע זאכן צו קויפן.' : 'Pick a day, add dishes. Below: everything to buy.'}</p><div class="rc-days">${days.map(row).join('')}</div><button class="rc-big" data-rgo="shop">🛒 ${yi() ? 'שאפינג ליסט פאר אלע טעג' : 'Shopping list for all days'}</button></div>`;
    if (!hol) holidays().then(() => { if (curRoute()[0] === 'plan' && !curRoute()[1]) pPlan(); });
  }
  function pPlanDay(k) {
    const p = plan(); const x = p[k] || { items: [], ppl: S.get('ppl', 6) }; const d = new Date(k + 'T12:00');
    top('📅 ' + (yi() ? ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'][d.getDay()] + ', ' + d.getDate() + ' ' + ['יאנואר', 'פעברואר', 'מערץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אויגוסט', 'סעפטעמבער', 'אקטאבער', 'נאוועמבער', 'דעצעמבער'][d.getMonth()] : d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }))); /*yi3*/
    const order = (D.meals || []).map((m) => m.id);
    const items = x.items.map((it, i) => ({ ...it, i })).sort((a, b) => order.indexOf(a.meal) - order.indexOf(b.meal));
    C.view.innerHTML = `<div class="rc"><div class="rc-sh"><b>👨‍👩‍👧‍👦 ${yi() ? 'מענטשן' : 'People'}</b><span class="rc-ppl"><button data-pppl="-1">−</button><b>${x.ppl || S.get('ppl', 6)}</b><button data-pppl="1">+</button></span></div>
      <h3 class="rc-h">${items.length} ${yi() ? 'מאכלים צו מאכן' : 'dishes to make'}</h3>
      <div class="rc-pl">${items.map((it) => { const r = D.by[it.id]; if (!r) return ''; return `<div class="rc-pli"><button data-rec="${E(it.id)}"><img src="${BASE + E(r.img)}" alt=""><span><b>${E(T(r).title)}</b><small>${E(lbl('meals', it.meal))}</small></span></button><button class="rc-x" data-pdel="${it.i}">✕</button></div>`; }).join('') || `<p class="rc-empty">${yi() ? 'נאך גארנישט' : 'Nothing yet'}</p>`}</div>
      <h3 class="rc-h">＋ ${yi() ? 'צולייגן' : 'Add'}</h3><div class="chips">${(D.meals || []).map((m) => `<button class="chip${S.get('pmeal', 'supper') === m.id ? ' on' : ''}" data-pmeal="${m.id}">${E(yi() ? m.yi : m.en)}</button>`).join('')}</div>
      <input id="rcpq" type="search" placeholder="${yi() ? '🔎 זוכט א מאכל צוצולייגן' : '🔎 Find a dish to add'}"><div id="rcpres" class="rc-pres"></div></div>`;
    window.__rcDay = k; drawPick('');
  }
  function drawPick(q) { const el = document.getElementById('rcpres'); if (!el) return; const n = (s) => String(s || '').toLowerCase(); const rs = list((r) => !q || [r.yi.title, r.en.title].some((s) => (window.VS ? VS.hit(s, q) : n(s).includes(n(q))))).slice(0, 30); el.innerHTML = rs.map((r) => `<button data-padd="${E(r.id)}"><img src="${BASE + E(r.img)}" alt="" loading="lazy"><span>${E(T(r).title)}</span><b>＋</b></button>`).join(''); }
  function shopItems() {
    const p = plan(); const today = ymd(new Date()); const tot = {};
    const src = Object.entries(p).filter(([k]) => k >= today).map(([k, x]) => x);
    const xs = xshop(); const xi = Object.entries(xs).filter(([id]) => D.by[id]).map(([id, ppl]) => ({ id, ppl })); if (xi.length) src.push({ items: xi.map((y) => ({ id: y.id, ppl: y.ppl })), ppl: 0 });
    for (const x of src) { for (const it of x.items || []) { const r = D.by[it.id]; if (!r) continue; const f = (it.ppl || x.ppl || S.get('ppl', 6)) / (r.servings || 4);
      (T(r).ingredients || []).forEach((g) => { const key = (g.unit_key || g.unit || '') + '|' + String(g.item).replace(/,.*$/, '').trim(); const o = tot[key] = tot[key] || { item: String(g.item).replace(/,.*$/, '').trim(), unit: g.unit || '', q: 0, taste: false, from: new Set() }; if (g.q == null) o.taste = true; else o.q += g.q * f; o.from.add(T(r).title); }); } }
    return Object.entries(tot).sort((a, b) => a[1].item.localeCompare(b[1].item));
  }
  function pShop() {
    top(yi() ? '🛒 שאפינג ליסט' : '🛒 Shopping list'); const got = S.get('got', {}); const its = shopItems();
    const xs = xshop(); const xl = Object.entries(xs).filter(([id]) => D.by[id]);
    C.view.innerHTML = `<div class="rc"><p class="rc-note">${yi() ? 'פון אלע מאכלים אין אייער פלאן (פון היינט און ווייטער), און פון רעצעפטן וואס איר האט צוגעלייגט מיט 🛒, אויסגערעכנט לויט וויפיל מענטשן.' : 'From every dish in your plan (today on) and the recipes you added with 🛒, added up by the number of people.'}</p>${xl.length ? `<div class="rc-xl">${xl.map(([id, ppl]) => `<span><button data-rec="${E(id)}">${E(T(D.by[id]).title)} · ${ppl} ${yi() ? 'מענטשן' : 'people'}</button><button class="rc-x" data-xdel="${E(id)}">✕</button></span>`).join('')}</div>` : ''}
      ${its.length ? `<ul class="rc-shop">${its.map(([k, o]) => `<li class="${got[k] ? 'got' : ''}"><label><input type="checkbox" data-got="${E(k)}" ${got[k] ? 'checked' : ''}> <b>${o.q ? E(qty(o.q)) + ' ' + E(o.unit) : ''}</b> ${E(o.item)}${o.taste && !o.q ? ` <small>(${yi() ? 'לויט טעם' : 'to taste'})</small>` : ''}</label></li>`).join('')}</ul><button class="rc-act" data-shopclear="1">🧹 ${yi() ? 'אויסמעקן די ✓' : 'Clear checkmarks'}</button> <button class="rc-act" data-shopshare="1">📤 ${yi() ? 'שיקן' : 'Share'}</button>` : `<p class="rc-empty">${yi() ? 'לייגט צו מאכלים אין 📅 פלאן, דערנאך קומט דא די ליסט.' : 'Add dishes in 📅 the plan, then the list shows here.'}</p><button class="rc-big" data-rgo="plan">📅 ${yi() ? 'צום פלאן' : 'Go to the plan'}</button>`}</div>`;
  }
  // ---------- routing ----------
  let curParts = [];
  const curRoute = () => curParts;
  async function route(parts, ctx) {
    C = ctx; curParts = parts || [];
    if (!D) { C.view.innerHTML = '<div class="skel"></div>'.repeat(4); try { await load(); } catch (e) { C.view.innerHTML = `<p class="rc-empty">${yi() ? 'עס האט זיך נישט געלאדן, פרובירט נאכאמאל' : 'Could not load, try again'}</p>`; return; } }
    const [a, b, c] = curParts;
    if (!a) return pHome(); if (a === 'b') return pBox(b, c); if (a === 'y') return pYT(b, c); if (a === 'd' || a === 'm') return pFilter(a, b);
    if (a === 'r') return pRec(b); if (a === 'set') return pSet(); if (a === 'plan') return pPlan(b); if (a === 'shop') return pShop(); if (a === 'q') return pSearch(b ? decodeURIComponent(b) : ''); if (a === 'fav') return pFav(); if (a === 'k') return pDish(b); if (a === 'cook') return pCook(b);
    return pHome();
  }
  // ---------- events (once) ----------
  document.addEventListener('click', (e) => {
    if (!C || !document.body.classList.contains('r-rec')) { const tx = e.target.closest('[data-tx]'); if (tx) { timers.splice(+tx.dataset.tx, 1); drawTimers(); } return; }
    const g = e.target.closest('[data-rgo]'); if (g) { C.go('rec/' + g.dataset.rgo); return; }
    const fv = e.target.closest('[data-rfav]'); if (fv) { const id = fv.dataset.rfav; const a = favs(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.unshift(id); S.set('fav', a); const y = window.scrollY; pRec(id); window.scrollTo(0, y); return; }
    const xb = e.target.closest('[data-xshop]'); if (xb) { const id = xb.dataset.xshop; const r = D.by[id]; const x = xshop(); if (x[id]) delete x[id]; else x[id] = S.get('ppl_' + id, r.servings || 4); S.set('xshop', x); const y = window.scrollY; pRec(id); window.scrollTo(0, y); return; }
    const xd = e.target.closest('[data-xdel]'); if (xd) { const x = xshop(); delete x[xd.dataset.xdel]; S.set('xshop', x); pShop(); return; }
    const mu = e.target.closest('[data-mult]'); if (mu) { const id = curParts[1]; const r = D.by[id]; S.set('ppl_' + id, Math.max(1, Math.round((r.servings || 4) * +mu.dataset.mult))); const y = window.scrollY; pRec(id); window.scrollTo(0, y); return; }
    const bg = e.target.closest('[data-big]'); if (bg) { S.set('big', !S.get('big', false)); const y = window.scrollY; if (curParts[0] === 'r') pRec(curParts[1]); else if (curParts[0] === 'cook') pCook(curParts[1]); window.scrollTo(0, y); return; }
    const fs = e.target.closest('[data-fset]'); if (fs) { const [k, v] = fs.dataset.fset.split(':'); S.set(k, v); pSearch(curParts[1] ? decodeURIComponent(curParts[1]) : ''); return; }
    const cq = e.target.closest('[data-cq]'); if (cq) { cookAsk(cq.dataset.cq); return; }
    if (e.target.closest('#rcckgo')) { const i = document.getElementById('rcckq'); if (i && i.value.trim()) { cookAsk(i.value.trim()); i.value = ''; } return; }
    const cw = e.target.closest('[data-cwa]'); if (cw) { const t = '[' + (yi() ? 'קאכבוך · דער קעכער' : 'Recipe book · the cook') + '] ' + cw.dataset.cwa; window.open('https://wa.me/12512765320?text=' + encodeURIComponent(t), '_blank'); return; }
    const cc = e.target.closest('[data-cclear]'); if (cc) { cookLog.length = 0; S.set('cooklog', []); pCook(curParts[1]); return; }
    const rc = e.target.closest('[data-rec]'); if (rc) { if (rc.dataset.sppl) S.set('ppl_' + rc.dataset.rec, +rc.dataset.sppl); C.go('rec/r/' + rc.dataset.rec); return; }
    const tm = e.target.closest('[data-tm]'); if (tm) { const r = D.by[curParts[1]]; timers.push({ name: (r ? T(r).title.slice(0, 18) : '') + ' · ' + (yi() ? 'שריט ' : 'step ') + tm.dataset.tn, end: Date.now() + tm.dataset.tm * 60000 }); try { (new (window.AudioContext || window.webkitAudioContext)()).resume(); } catch (x) {} drawTimers(); return; }
    const tx = e.target.closest('[data-tx]'); if (tx) { timers.splice(+tx.dataset.tx, 1); drawTimers(); return; }
    const pp = e.target.closest('[data-ppl]'); if (pp) { const id = curParts[1]; const r = D.by[id]; S.set('ppl_' + id, Math.max(1, Math.min(PPLMAX, S.get('ppl_' + id, r.servings || 4) + +pp.dataset.ppl))); const y = window.scrollY; pRec(id); window.scrollTo(0, y); return; }
    const dp = e.target.closest('[data-dppl]'); if (dp) { S.set('ppl', Math.max(1, Math.min(60, S.get('ppl', 6) + +dp.dataset.dppl))); pSet(); return; }
    const ls = e.target.closest('[data-listen]'); if (ls) { const a = document.getElementById('rcaud'); const r = D.by[ls.dataset.listen]; if (a && r && r.audio_en) { if (!a.src) a.src = BASE + r.audio_en; if (a.paused) { a.play().catch(() => {}); ls.classList.add('on'); } else { a.pause(); ls.classList.remove('on'); } } return; }
    const ck = e.target.closest('[data-cook]'); if (ck) { C.go('rec/cook/' + ck.dataset.cook); return; }
    const ap = e.target.closest('[data-addplan]'); if (ap) { C.go('rec/plan'); S.set('pending_add', ap.dataset.addplan); return; }
    const st = e.target.closest('[data-star]'); if (st) { const id = curParts[1]; const n = +st.dataset.star; const m = S.get('myrate', {}); m[id] = n; S.set('myrate', m); C.view.querySelectorAll('[data-star]').forEach((b) => b.classList.toggle('on', +b.dataset.star <= n));
      fetch('/api/rate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, s: n, dev: devId() }) }).then((r) => r.json()).then((j) => { if (j && j.r) { rate[id] = j.r; const el = C.view.querySelector('#rcrate'); if (el) el.textContent = `${Math.round(j.r.avg * 10) / 10} ★ · ${j.r.n} ${yi() ? 'לייענער' : 'readers'}`; } }).catch(() => {}); return; }
    const pm = e.target.closest('[data-pmeal]'); if (pm) { S.set('pmeal', pm.dataset.pmeal); C.view.querySelectorAll('[data-pmeal]').forEach((b) => b.classList.toggle('on', b === pm)); return; }
    const pa = e.target.closest('[data-padd]'); if (pa) { const k = window.__rcDay; const p = plan(); const x = p[k] = p[k] || { items: [], ppl: S.get('ppl', 6) }; x.items.push({ id: pa.dataset.padd, meal: S.get('pmeal', 'supper') }); setPlan(p); pPlanDay(k); return; }
    const pd = e.target.closest('[data-pdel]'); if (pd) { const k = window.__rcDay; const p = plan(); p[k].items.splice(+pd.dataset.pdel, 1); setPlan(p); pPlanDay(k); return; }
    const pq = e.target.closest('[data-pppl]'); if (pq) { const k = window.__rcDay; const p = plan(); const x = p[k] = p[k] || { items: [] }; x.ppl = Math.max(1, Math.min(80, (x.ppl || S.get('ppl', 6)) + +pq.dataset.pppl)); setPlan(p); pPlanDay(k); return; }
    const sc = e.target.closest('[data-shopclear]'); if (sc) { S.set('got', {}); pShop(); return; }
    const ss = e.target.closest('[data-shopshare]'); if (ss) { const txt = shopItems().map(([k, o]) => '• ' + (o.q ? qty(o.q) + ' ' + o.unit + ' ' : '') + o.item).join('\n'); if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank'); return; }
  });
  document.addEventListener('change', (e) => {
    if (!C || !document.body.classList.contains('r-rec')) return;
    const t = e.target;
    if (t.id === 'rcspicy') { S.set('spicy_' + curParts[1], t.checked); const y = window.scrollY; pRec(curParts[1]); window.scrollTo(0, y); return; }
    if (t.id === 'rcspdef') { S.set('spicy', t.checked); return; }
    if (t.dataset.alg) { const a = new Set(S.get('alg', [])); t.checked ? a.add(t.dataset.alg) : a.delete(t.dataset.alg); S.set('alg', [...a]); return; }
    if (t.dataset.diet) { const a = new Set(S.get('diet', [])); t.checked ? a.add(t.dataset.diet) : a.delete(t.dataset.diet); S.set('diet', [...a]); return; }
    if (t.dataset.got) { const g = S.get('got', {}); g[t.dataset.got] = t.checked; S.set('got', g); t.closest('li').classList.toggle('got', t.checked); }
  });
  let qT = 0;
  document.addEventListener('input', (e) => {
    if (!C || !document.body.classList.contains('r-rec')) return;
    if (e.target.id === 'rcq') { const v = e.target.value; S.set('q', v); clearTimeout(qT); qT = setTimeout(() => { if (v.trim()) C.go('rec/q/' + encodeURIComponent(v.trim())); else C.go('rec'); }, 450); }
    if (e.target.id === 'rcpq') drawPick(e.target.value);
    if (e.target.id === 'rcppl') { const el = e.target; const id = curParts[1]; const r = D.by[id]; if (!r) return; let v = el.value.replace(/[^0-9]/g, '').replace(/^0+/, ''); if (v !== el.value) el.value = v; let n = parseInt(v, 10); if (!(n >= 1)) return; /*unlim*/ S.set('ppl_' + id, n); const f = n / (r.servings || 4); const ul = document.querySelector('.rc-one .rc-ing'); if (ul) ul.innerHTML = ingHTML(T(r), f); document.querySelectorAll('.rc-one .rc-xs button').forEach((b) => b.classList.toggle('on', Math.abs(f - +b.dataset.mult) < 0.01)); }
  });
  document.addEventListener('focusout', (e) => { if (e.target && e.target.id === 'rcppl') { const r = D.by[curParts[1]]; if (r) e.target.value = String(S.get('ppl_' + curParts[1], r.servings || 4)); } });
  document.addEventListener('focusin', (e) => { if (e.target && e.target.id === 'rcppl') { try { e.target.select(); } catch (x) {} } });
  document.addEventListener('keydown', (e) => { if (e.target && e.target.id === 'rcppl' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); return; } if (e.target && e.target.id === 'rcckq' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = e.target.value.trim(); if (v) { cookAsk(v); e.target.value = ''; } } });
  // ---------- v241: favorites, dish pages, the cook ----------
  function pFav() { top(yi() ? '❤️ מיינע פעיווארעטס' : '❤️ My favorites'); const rs = favs().map((id) => D.by[id]).filter(Boolean); C.view.innerHTML = `<div class="rc">${bar()}${rs.length ? grid(rs) : `<p class="rc-empty">${yi() ? 'נאך נישטא. עפנט א רעצעפט און דריקט 🤍 — עס בלייבט דא אויף אייער טעלעפאן.' : 'None yet. Open a recipe and tap 🤍 — it stays here on your phone.'}</p>`}</div>`; }
  function pDish(id) { const d = dishOf(id); top((d ? d[1] + ' ' + (yi() ? d[2] : d[3]) : '🍲')); const rs = list((r) => r.dish === id); const k = ['fleishig', 'milchig', 'pareve']; let h = bar(); for (const kk of k) { const g = rs.filter((r) => r.kind === kk); if (g.length) h += `<h3 class="rc-h">${KIND[kk][0]} ${E(yi() ? KIND[kk][1] : KIND[kk][2])} · ${g.length}</h3>${grid(g)}`; } if (!rs.length) h += grid([]); C.view.innerHTML = `<div class="rc">${h}</div>`; }
  let KBP = null; const cookLog = [];
  function loadCook() { if (KBP) return KBP; KBP = Promise.all([window.ShtetlCook ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = BASE + 'cook.js?v=' + (window.REC_V || '1'); s.onload = res; s.onerror = rej; document.head.appendChild(s); }), fetch(BASE + 'data/cook_kb.json?v=' + (window.REC_V || '1')).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))]).then(([, kb]) => kb).catch((e) => { KBP = null; throw e; }); return KBP; }
  function cookHTML(m) {
    if (m.q) return `<div class="ck-q" dir="auto">${E(m.q)}</div>`;
    const a = m.a; let h = (a.text || []).map((t) => `<p>${E(t)}</p>`).join('');
    if (a.ings) { const r = D.by[a.ings.id]; if (r) h += `<ul class="rc-ing">${(T(r).ingredients || []).map((i) => `<li><b>${i.q == null ? '' : E(qty(i.q * a.ings.f))} ${E(i.unit || '')}</b> ${E(i.item)}</li>`).join('')}</ul>`; }
    if ((a.recs || []).length) h += `<div class="ck-recs">${a.recs.map((id) => D.by[id]).filter(Boolean).map((r) => `<button data-rec="${E(r.id)}"${a.kind === 'scale' ? ` data-sppl="${a.scalePpl}"` : ''}><span class="ck-im" style="${imgBg(r)}">${noPic(r)}</span><span><b>${E(T(r).title)}</b><small style="color:${KIND[r.kind][3]}">${KIND[r.kind][0]} ${E(yi() ? KIND[r.kind][1] : KIND[r.kind][2])} · ⏱ ${mins(r.time_total_min)}</small></span></button>`).join('')}</div>`;
    const f = a.facets; const more = f ? (f.dish ? 'k/' + f.dish : f.yt ? (f.yt === 'pesach' ? 'b/pesach' : f.yt === 'general' ? 'b/yomtov' : 'y/' + f.yt) : f.meal ? 'm/' + f.meal : f.day ? 'd/' + f.day : f.kind ? 'b/' + f.kind : '') : '';
    if (more) h += `<button class="ck-more" data-rgo="${more}">${yi() ? 'ווייזט אלע ›' : 'Show all ›'}</button>`;
    if (a.link === 'set') h += `<button class="ck-more" data-rgo="set">⚙️ ${yi() ? 'סעטינגס' : 'Settings'}</button>`;
    if (a.wa) h += `<button class="ck-wa" data-cwa="${E(m.from || '')}">💬 ${yi() ? 'פרעגט טאב אויף וואטסעפ' : 'Ask Tab on WhatsApp'}</button>`;
    return `<div class="ck-a${a.ai ? ' ck-ai' : ''}">${h}</div>`;
  }
  const SUG = { yi: ['וואס קען איך מאכן מיט הינדל און קארטאפל?', 'א פארעוו דעזערט פאר שבת', 'וואס נעמט מען אנשטאט פוטער?', 'ווי לאנג באקט מען א חלה?', 'טשאלנט פאר 20 מענטשן', 'אידעען פאר ראש השנה', 'א שנעלע נאכטמאל'], en: ['What can I make with chicken and potatoes?', 'A pareve dessert for Shabbos', 'What can I use instead of butter?', 'How long do I bake challah?', 'Cholent for 20 people', 'Ideas for Rosh Hashana', 'A quick supper'] };
  function pCook(rid) {
    top(yi() ? '👨‍🍳 דער קעכער' : '👨‍🍳 The cook'); const r = rid && D.by[rid];
    if (!cookLog.length) S.get('cooklog', []).forEach((m) => cookLog.push(m));
    const sug = (r ? (yi() ? ['ווי לאנג נעמט עס?', 'פאר 12 מענטשן', 'איז עס פליישיג אדער מילכיג?', 'וואס קען איך נעמען אנשטאט אייער?'] : ['How long does it take?', 'For 12 people', 'Is it fleishig or milchig?', 'What can I use instead of eggs?']) : SUG[yi() ? 'yi' : 'en']);
    C.view.innerHTML = `<div class="rc rc-cook${S.get('big', false) ? ' rc-bigtxt' : ''}"><div class="ck-head"><i>👨‍🍳</i><p>${yi() ? 'שלום! איך בין דער קעכער פון שטעטעלע. פרעגט מיך וועגן רעצעפטן: וואס צו מאכן, אנשטאט וואס, ווי לאנג, פאר וויפיל מענטשן. אלעס כשר.' : "Hi! I'm Shtetele's cook. Ask me about recipes: what to make, what to use instead, how long, how many people. All kosher."}</p></div>
      ${r ? `<button class="ck-ctx" data-rec="${E(r.id)}">🍲 ${E(T(r).title)}</button>` : ''}
      <div id="ckl" class="ck-l">${cookLog.slice(-16).map(cookHTML).join('')}</div>
      <div class="ck-in"><textarea id="rcckq" dir="auto" rows="2" placeholder="${yi() ? 'שרייבט א שאלה…' : 'Type a question…'}"></textarea><button id="rcckgo">${yi() ? 'פרעגן' : 'Ask'}</button></div>
      <div class="chips ck-sug">${sug.map((s) => `<button class="chip" data-cq="${E(s)}">${E(s)}</button>`).join('')}</div>
      <p class="rc-note">${yi() ? 'דער קעכער ענטפערט פון אונזער קאכבוך. כשר: קיינמאל נישט פלייש מיט מילך, נישט פיש מיט פלייש אדער מילך. פאר הלכה — פרעגט אייער רב; פאר געזונט — א דאקטער.' : 'The cook answers from our recipe book. Kosher: never meat with milk, never fish with meat or milk. For halacha ask your rav; for health, a doctor.'}</p>
      ${cookLog.length ? `<button class="ck-more" data-cclear="1">🧹 ${yi() ? 'אויסמעקן' : 'Clear'}</button>` : ''}</div>`;
    const l = document.getElementById('ckl'); if (l && cookLog.length) l.lastElementChild && l.lastElementChild.scrollIntoView({ block: 'nearest' });
    loadCook().catch(() => {});
  }
  // v241b (root steer 17:1x): the 👨‍🍳 cook = the recipe book's instant answer first, then — for anything the book's rules can't answer clearly
  // (free-form, "what can I make with X, Y and Z", combining or adapting recipes) — the AI cook on Tab's computer (shtetl-cook relay; same
  // model the news loops use; kosher / ask-your-rav / no-medical rules + the matching recipes as context). Asleep / Shabbos / slow = the book's answer stands.
  const COOK_AI = 'https://shtetl-cook.sites.tab.bot/ask';
  const wc = (q) => q.trim().split(/\s+/).length;
  function needsAI(a, q) {
    if (!a || ['tref', 'mix', 'med', 'sub', 'time', 'serve', 'kindq'].includes(a.kind)) return false;
    if (a.kind === 'scale') return /(und|and| און |\+|צוזאמען|together|combine|mix)/i.test(q) && wc(q) > 6;
    if (a.kind === 'faq') return (!!a.weak || ['recipe_from', 'leftovers', 'quick_supper', 'kids_ideas', 'double_recipe', 'kiddush_amounts', 'seudah_amounts'].includes(a.faq)) && wc(q) > 5;
    if (a.kind === 'ideas') return wc(q) > 6 || (a.text || []).some((t) => /נישט אלעס|Not everything/.test(t));
    if (a.kind === 'named') return wc(q) > 5;
    return true; // with / search / none
  }
  function saveLog() { try { S.set('cooklog', cookLog.slice(-12).map((m) => (m.a ? { a: { text: m.a.text, recs: m.a.recs, ings: m.a.ings, wa: m.a.wa, kind: m.a.kind, scalePpl: m.a.scalePpl, facets: m.a.facets, link: m.a.link, ai: m.a.ai }, from: m.from } : m))); } catch (e) {} }
  async function cookAI(q, a, rid) {
    const hist = []; for (let i = cookLog.length - 1; i >= 0 && hist.length < 2; i--) { const m = cookLog[i]; if (m.a && m.a.ai && m.from) hist.unshift({ q: m.from, a: (m.a.text || []).join(' ').slice(0, 500) }); }
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 30000);
    try {
      const r = await fetch(COOK_AI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, lang: yi() ? 'yi' : 'en', rid: rid || '', cand: (a && a.recs) || [], hist }), signal: ac.signal });
      if (!r.ok) return null; const j = await r.json(); if (!j || !(j.text || []).length) return null;
      return { text: j.text.map(String), recs: (j.recs || []).filter((id) => D.by[id]).slice(0, 4), ai: true, kind: 'ai' };
    } catch (e) { return null; } finally { clearTimeout(tm); }
  }
  async function cookAsk(q) {
    const rid = curParts[0] === 'cook' ? curParts[1] : null; let kb = {};
    try { kb = await loadCook(); } catch (e) { kb = {}; }
    let a; try { a = window.ShtetlCook.answer(q, { D, KB: kb, lang: yi() ? 'yi' : 'en', recId: rid || null }); } catch (e) { a = { text: [yi() ? 'עפעס האט נישט געארבעט. פרובירט נאכאמאל.' : 'Something went wrong. Try again.'], recs: [], wa: true }; }
    const ai = needsAI(a, q); const quiet = ai && (a.kind === 'none' || (a.kind === 'search' && !(a.recs || []).length)); // the book has nothing: show only "thinking"
    cookLog.push({ q }); if (!quiet) cookLog.push({ a, from: q }); while (cookLog.length > 30) cookLog.shift(); saveLog();
    if (curParts[0] !== 'cook') { C.go('rec/cook'); }
    let l = document.getElementById('ckl');
    if (l && curParts[0] === 'cook') { l.insertAdjacentHTML('beforeend', cookHTML({ q }) + (quiet ? '' : cookHTML(cookLog[cookLog.length - 1]))); const last = l.lastElementChild; if (last) last.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    if (!ai) return;
    const th = document.createElement('div'); th.className = 'ck-a ck-think'; th.innerHTML = `<p>👨‍🍳 ${yi() ? 'דער קעכער טראכט…' : 'The cook is thinking…'}</p>`;
    l = document.getElementById('ckl'); if (l) { l.appendChild(th); th.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    const b = await cookAI(q, a, rid); th.remove();
    const m = b ? { a: b, from: q } : (quiet ? { a, from: q } : null);
    if (!m) return;
    cookLog.push(m); while (cookLog.length > 30) cookLog.shift(); saveLog();
    l = document.getElementById('ckl'); if (l && curParts[0] === 'cook') { l.insertAdjacentHTML('beforeend', cookHTML(m)); const last = l.lastElementChild; if (last) last.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  // the floating 👨‍🍳 circle on every recipe page (like the ⚖️ Dayan circle on Torah pages)
  (function () { const b = document.createElement('button'); b.id = 'rccookf'; b.hidden = true; b.innerHTML = '<i>👨‍🍳</i><span></span>'; document.body.appendChild(b);
    b.addEventListener('click', () => { if (!C) return; const id = curParts[0] === 'r' ? curParts[1] : ''; C.go('rec/cook' + (id ? '/' + id : '')); });
    const busy = () => [...document.querySelectorAll('#view button')].some((x) => { const r = x.getBoundingClientRect(); return r.width && r.bottom > innerHeight - 150 && r.top < innerHeight - 70 && r.left < 80; }); // v241b: never over a button (its own row has 👨‍🍳 too)
    setInterval(() => { const on = !!C && document.body.classList.contains('r-rec') && curParts[0] !== 'cook' && !busy(); b.hidden = !on; if (on) { const sp = b.querySelector('span'); const t = yi() ? 'קעכער' : 'Cook'; if (sp.textContent !== t) sp.textContent = t; } }, 700); })();
  // a dish chosen with "📅 add to plan": the next tapped day gets it
  const _pp = pPlanDay; pPlanDay = function (k) { const pend = S.get('pending_add', ''); if (pend) { S.set('pending_add', ''); const p = plan(); const x = p[k] = p[k] || { items: [], ppl: S.get('ppl', 6) }; const r = D.by[pend]; x.items.push({ id: pend, meal: (r && (r.meals || [])[0]) || S.get('pmeal', 'supper') }); setPlan(p); } return _pp(k); };
  window.ShtetlRecipes = { route };
})();
