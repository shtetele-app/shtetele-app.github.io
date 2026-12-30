/* static-host shim: former /api queries answered from static snapshots */
(function(){const PSH=[['בראשית', 'bereshit bereishis bereishit'], ['נח', 'noach noah'], ['לך לך', 'lechlecha lechlecho lech'], ['וירא', 'vayera vayeira vayeiro'], ['חיי שרה', 'chayeisarah chayeisara chayesarah'], ['תולדות', 'toldot toldos toledot'], ['ויצא', 'vayetzei vayeitzei vayetze'], ['וישלח', 'vayishlach'], ['וישב', 'vayeshev vayeishev'], ['מקץ', 'miketz mikeitz'], ['ויגש', 'vayigash'], ['ויחי', 'vayechi vayechei'], ['שמות', 'shemot shemos'], ['וארא', 'vaera vaeira'], ['בא', 'bo'], ['בשלח', 'beshalach beshalach'], ['יתרו', 'yitro yisro'], ['משפטים', 'mishpatim'], ['תרומה', 'terumah truma terumah'], ['תצוה', 'tetzaveh tetzave'], ['כי תשא', 'kitisa kisisa kitissa'], ['ויקהל', 'vayakhel'], ['פקודי', 'pekudei pekudei'], ['ויקרא', 'vayikra'], ['צו', 'tzav'], ['שמיני', 'shmini shemini'], ['תזריע', 'tazria'], ['מצורע', 'metzora metzorah'], ['אחרי מות', 'achreimot acharei achareimos'], ['קדושים', 'kedoshim'], ['אמור', 'emor'], ['בהר', 'behar'], ['בחוקותי', 'bechukotai bechukosai'], ['במדבר', 'bamidbar'], ['נשא', 'nasso naso'], ['בהעלותך', 'behaalotcha behaaloscha behaalotecha'], ['שלח', 'shlach shelach'], ['קורח', 'korach'], ['חוקת', 'chukat chukas'], ['בלק', 'balak'], ['פינחס', 'pinchas'], ['מטות', 'matot matos'], ['מסעי', 'masei maasei'], ['דברים', 'devarim'], ['ואתחנן', 'vaetchanan'], ['עקב', 'eikev ekev'], ['ראה', 'reeh reei'], ['שופטים', 'shoftim'], ['כי תצא', 'kiteitzei kiseitzei kitetze'], ['כי תבוא', 'kitavo kisavo'], ['נצבים', 'nitzavim'], ['וילך', 'vayeilech vayelech'], ['האזינו', 'haazinu'], ['וזאת הברכה', 'vezothaberakhah vezoshabracha']];const of=window.fetch.bind(window);window.fetch=function(u,o){try{const s=typeof u==='string'?u:(u&&u.url)||'';if(s.startsWith('/api/chok?')){const q=new URLSearchParams(s.split('?')[1]);let i=q.get('i');if(i===null){const p=(q.get('p')||'').toLowerCase().replace(/[^a-z]/g,'');i=PSH.findIndex(x=>x[1].split(' ').some(w=>w===p||(p&&w.replace(/[^a-z]/g,'')===p)));if(i<0)i=0}return of('/api/chok/'+i+'-'+q.get('d')+'.json',o)}
if(s.startsWith('/api/gemara?')){return of('/api/gemara/list',o)}
if(/^\/api\/s\//.test(s)){const k=s.split('?')[0];return of(k,o).then(r=>r.ok?r:new Response('{"items":[]}',{headers:{'Content-Type':'application/json'}}))}}catch(e){}return of(u,o)}})();
/* v167 shab guard */ if (window.__SHAB_CLOSED) throw new Error('Shabbos / Yom Tov: the app is closed'); // shab.js shows the closed screen; nothing of the app starts
// v118 (the user 9:04 "I close everything"): a cold start always begins on home — before anything else runs
try { if (location.hash && location.hash !== '#/' && location.hash !== '#') history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) {}
(() => {
'use strict';
// =====================================================================================
// שטעטעלע · Shtetl — a simple, clear heimish app: boxes on the home page, a box opens a list or more boxes.
// Yiddish mode shows ONLY Yiddish content; English mode shows ONLY English content.
// =====================================================================================
const $ = (s) => document.querySelector(s);
const store = {
  get(k, d) { try { const v = localStorage.getItem('kh_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kh_' + k, JSON.stringify(v)); } catch (e) {} },
};
let lang = store.get('lang', 'yi');
const L = (yi, en) => (lang === 'en' ? en : yi);
const APP = window.APP_NAME || { yi: 'שטעטעלע', en: 'Shtetele' };
const OPT_DEF = { tfont: 'frank', ufont: '', tt: '', bg: '', colorful: true, font: 'sys', lh: 'n', bold: false, card: 'm', tcols: 3, contrast: false, motion: true, theme: '', homeKm: true, homeWx: true, homeDate: true, start: 'home',
  geoOnOpen: true, wind: '', clock: '12', wxHours: 13, feels: true, zsec: false, zhide: [], zcount: true, srcOff: [], catOff: [], tapPlay: true, summ: true, tstyle: 'ago', newFirst: true,
  kmSound: false, skipB: 15, skipF: 15, autoplay: true, wakePlay: false, bgplay: true, tx: true, txBig: true, notif: { km: false, shiur: false, news: false }, notifSound: true, confirmExit: false };
let opt = Object.assign({}, OPT_DEF, store.get('opts', {}));
if (!store.get('v195skip')) { opt.skipB = 15; opt.skipF = 15; store.set('opts', opt); store.set('v195skip', 1); store.set('v193skip', 1); } /* v195 (the user 12:55 screenshot still 60/30): −15 / +15 for everyone, once */ if (!store.get('v193skip')) { if (opt.skipF === 30) opt.skipF = 15; store.set('opts', opt); store.set('v193skip', 1); } // v193: +15 like −15 (the user 11:43 AM)
if (!store.get('bg90')) { opt.bgplay = true; store.set('opts', opt); store.set('bg90', 1); } // keep playing in the background, like Spotify (the user, Nov 1)
if (!store.get('v5dark', false)) { store.set('v5dark', true); opt.theme = 'dark'; store.set('opts', opt); store.set('dark2', true); } // v5: the new YouTube/Spotify look starts dark (light stays one tap away in Settings)
if (!store.get('v121light', false)) { store.set('v121light', true); opt.theme = 'light'; store.set('opts', opt); store.set('dark2', false); } // v121 (the user 8:55 "it's very dark"): the new look is light (dark stays in Settings)
let showImg = store.get('img', true); let artImg = store.get('artimg', false); let showShorts = store.get('shorts', true);
let vspeed = store.get('vspeed', 1); let aspeed = store.get('aspeed', 1);
let fs = store.get('fs', 17); let sfs = store.get('sfs', 24);
let dark = store.get('dark2', false); let accent = store.get('accent', 'blue');
let dataSaver = store.get('saver', false); let refreshMin = store.get('refmin', 2); let autoNext = store.get('autonext', true); if (!store.get('an252', false)) { autoNext = true; store.set('autonext', true); store.set('an252', true); } /*v252n*/ // v252: "always go to the next" is on for everyone once
const BANNED = /ברסלב|ברסלוב|ברעסלעוו|ברעסלאוו|ברסלאוו|breslov|breslev|bratslav|braslav|נחמן מ?אומן|נחמן מברסלב|רבי נחמן|רבינו נחמן|rebbe nachman|rabbi nachman|reb nachman|nachman of|(?:^|[^א-ת])נ[ ־-]?נח[ ־-]?נחמ|(?:^|[^א-ת])נ[ ־-]נח(?![א-ת])|(?:^|[^א-ת])(?:אומאן|באומן|לאומן)(?![א-ת])|קיבוץ אומן|ציון באומן|in uman\b|to uman\b|uman rosh|kibbutz uman|יואל ראטה|יואל רוטה|יואל ראט(?![א-ת])|yoel roth/i;
// v53 (the user 4:41 "take off everything about Breslov"): every list the app reads (news, videos, shiurim, music, papers, search) is filtered as it arrives
(function () {
  const LISTY = /^\/(api\/(c|s|music|find|search|sources|papers|yt|ta|y24|pl)\b|data\/(news_yi|music_|numbers|phonebooks|papers|local))/;
  const KEYS = ['t', 'T', 'x', 'n', 'y', 'sn', 'title', 'name_yi', 'name_en', 'b', 't0'];
  const bad = (o) => o && typeof o === 'object' && !Array.isArray(o) && KEYS.some((k) => typeof o[k] === 'string' && BANNED.test(o[k]));
  const clean = (v, d) => { if (d > 8 || !v || typeof v !== 'object') return v; if (Array.isArray(v)) { const out = []; for (const x of v) if (!bad(x)) out.push(clean(x, d + 1)); return out; } for (const k in v) v[k] = clean(v[k], d + 1); return v; };
  const orig = Response.prototype.json;
  Response.prototype.json = function () { let p = ''; try { const u = new URL(this.url); if (u.origin === location.origin) p = u.pathname; } catch (e) {} return orig.call(this).then((j) => (LISTY.test(p) ? clean(j, 0) : j)).then((j) => { try { return typeof simTakeOut === 'function' && /^\/api\//.test(p) ? simTakeOut(p, j) : j; } catch (e) { return j; } }); };
})();
// ndy (the user Nov 10 2:59 PM "take off everything of Daf Yomi — it's not the Satmar shitah"): Daf Yomi is gone from every list the app reads —
// news, shiurim, videos (the Daf Yomi channels), search, וויסן stories, music bylines, yahrzeit lines. Dirshu's "דף היומי בהלכה" (halacha) is not the Gemara Daf Yomi and stays.
const NODY = /(?:דף[ ־-]?ה?יומי|daf[ _-]?(?:ha)?[ _-]?yomi|dafyomi)(?![ ־-]*(?:בהלכה|b'?\s?halach))/i; window.NODY = NODY; /*ndy*/
(function () { /*ndy*/
  const NODYG = new RegExp(NODY.source, 'gi');
  const HIDE = new Set(["p_UC-1wZOjB396c6cPxGke5eeQ", "p_UC2tTKCJBqZssKT_Csau_5Iw", "p_UC4r6A_EIgeGCbWYDSOxQd9A", "p_UC56Rj4Bligs0FFt4VsL-0gg", "p_UC5SfuCAOtyhk9n91U8szk0g", "p_UC99FM3oQqN9Y-RlvDkTK-zw", "p_UCAZR_HjeVisEu5mpiiSpTZg", "p_UCBiuf-iCwmPO2dNvwN1rbWw", "p_UCDP7I75_sdkgHn9dkK4fTAg", "p_UCEAMzqsuem5edo16v7EdN2g", "p_UCG-OZrhM3povFJHzTtQhQaQ", "p_UCHcZ5IrpgAYjyxidwu8O3iA", "p_UCIG2owXTtX2q7FRfwLkax_Q", "p_UCJKLA7Ewdwikspmk4db4qdQ", "p_UCLUz-ovexcSqyW1xjShqZ7A", "p_UCLoDzajmDYWY7FWaU8UICIg", "p_UCNdWycHtm7AaiQcrAIlthJA", "p_UCOOoaWWBo19f_C9F-Aw3r0Q", "p_UCPBn0qInDUzjvh0sOxmzDgQ", "p_UCQHDIgJAYpgabv-GScJzkeA", "p_UCTLnsnvMXn8ZdSVUj7OMQ0A", "p_UCUqmX8GfsxCMktgcyDaZbkw", "p_UCVD7f_Rvewtc6Ki4euD62zw", "p_UCYZ0IYNeA_aCqlM9KIC_8DQ", "p_UCZXJB8boce4dlTV9Iav4-lg", "p_UC_fCrJ01a0m4mSAFLRnJiUw", "p_UCaXp-uxyICz3zaSAMjuWG6w", "p_UCbNqnZJ0bG-ynCE07nU8qIA", "p_UCec7lu4gx79jczkrOtb2AvA", "p_UCiCgqE1UGrZIa2QN2_-W2jg", "p_UCkvwTJjR9aX5YC7oBScM8QQ", "p_UCn6zUGSmpRLwSl7_IG0csuw", "p_UCnjUCmaozcvVul1H8R92KDQ", "p_UCoxP2n85UhqohyAxSjX1kvQ", "p_UCqyczq15ZZdQ2nVt470Xv3Q", "p_UCs0FBjqDXO0s3Xi_YgiKEYg", "p_UCsSzNmL9LPF_o0g6_igjzmA", "p_UCuWYGfrfiBhhAdIJbvUnmjg", "p_UCwMNRlsC-TK_T-Lq_YkSHVg", "p_UCyArkboXVk0ClAE2-MZIZ7A", "p_UCyk5Q9nuhwqJC_-zrP2Ojcg", "p_beis_medrash_minchas_chinuch", "p_daf_hayomi_today", "p_daf_tube", "p_daf_yomi_clear_concise_by_r_", "p_daf_yomi_yad_yosef", "p_harav_naftali_wasserman", "p_mercaz_daf_yomi_by_r_eli", "p_r_eli_classics", "p_rabbi_polak_shiurim", "p_yehoshua_s_daf_yomi_shiur", "p_yerushalmi_talk", "pc_clear_concise_shiurim_daf_yomi", "pc_daf_hayomi_shiurim_in_english_", "pc_daf_yomi_in_yiddish", "pc_daf_yomi_with_r_eli_stefansky_", "pc_daf_yomi_yiddish_rabbi_yonason", "pc_daily_gemara_podcast_daf_yomi_", "pc_gemara_give_and_take_shakla_v_", "sp_033KdpK6J7p788sLr8OdEW", "sp_07UHNWJ6wdX0FlErcvIKqf", "sp_0f90r74PbGgimBGIdI5Rq3", "sp_1BpvwFy0QkWvI0JTspaU5o", "sp_1hXWgeRPY5oNdcNf9DidFW", "sp_3Jc3klKnBX09bnVuHsx9lH", "sp_3sfSQ2hlgM2OSObYGhWGe1", "sp_3vs2Be3UkSZKbD8oj1JNXU", "sp_5N5rhHHkB4bJL8yurQhQNR", "sp_5oESbPJbb6R4exm925pfk0", "sp_6yJ3dVE5JLnAUm3whYPKqV"]); // video people who are Daf Yomi channels (the name says so, or 60%+ of their videos are daf yomi; Nov 10 data)
  const DYBOX = new Set(['po13', 'jhf14', 'jhg03', 'jhg11', 'jhg15']); // וויסן stories about the Daf Yomi itself / the Siyum HaShas
  const FIX = [["וואו ער האט פארגעלייגט דעם דף היומי, ", ''], [' where he proposed the Daf Yomi', ''], ['האט געזאגט דף יומי מיט פופצן', 'האט געזאגט א שיעור גמרא מיט פופצן'], ['א דף יומי שיעור', 'א גמרא שיעור'], ['said Daf Yomi at fifteen and gave a shiur', 'gave a Gemara shiur at fifteen and a shiur'], ['a Daf Yomi shiur', 'a Gemara shiur'], ['a daf yomi shiur', 'a Gemara shiur'], ['איבערן דף יומי', 'איבער א בלאט גמרא'], ['over the daf yomi', 'over a blatt of Gemara'], ['וואס לערנען דעם דף יומי', 'וואס לערנען גמרא'], ['who learn the Daf Yomi', 'who learn Gemara'], [', דער טאטע פון דף היומי', ''], [', the father of the Daf Yomi', ''], ['אין 2004 האט דרשו אנגעהויבן מאכן טעסטס יעדן חודש אויפן דף יומי פון גמרא. דערנאך, ', ''], ['In 2004 Dirshu began testing on the Daf Yomi of Gemara every month. Then, in', 'In']];
  const LISTP = /^\/(api\/(c|s|music|find|search|sources|papers|yt|ta|y24|pl)\b|data\/(news_yi|news_top|news_media|music_|numbers|phonebooks|papers|local|vp\/|roundup|km_|videos|ahblick_news|ahblick_videos|w365|zemelvin|dmonroe|weeklies|ivelt))/;
  const KEYS = ['t', 'T', 'x', 'n', 'y', 'en', 'sn', 'sy', 'title', 'name_yi', 'name_en', 'b', 't0', 'h', 'sum'];
  const DYSRC = new Set(['dafen', 'dafen2', 'dafkarp', 'marton']); // the Daf Yomi shiur feeds (taken out of the server too)
  const bad = (o) => o && typeof o === 'object' && !Array.isArray(o) && o.k !== 'gemara' && o.s !== 'gemara' && ((typeof o.k === 'string' && HIDE.has(o.k)) || (typeof o.s === 'string' && DYSRC.has(o.s)) || KEYS.some((k) => typeof o[k] === 'string' && NODY.test(o[k])));
  const clean = (v, d) => { if (d > 8 || !v || typeof v !== 'object') return v; if (Array.isArray(v)) { const out = []; for (const x of v) if (!bad(x)) out.push(clean(x, d + 1)); return out; } if (typeof v.by === 'string' && NODY.test(v.by)) v.by = ''; if (v.k === 'gemara' && typeof v.n === 'string') v.n = v.n.replace(/\s*[–-]\s*Daf Yomi/i, ''); /* the Kol Halashon Gemara shiur stays (plain Gemara, by daf) */ for (const k in v) v[k] = clean(v[k], d + 1); return v; };
  const sent = (s) => { if (typeof s !== 'string' || !NODY.test(s)) return s; FIX.forEach((f) => { s = s.split(f[0]).join(f[1]); }); return NODY.test(s) ? s.split(/(?<=[.!?])\s+/).filter((x) => !NODY.test(x)).join(' ') : s; };
  const deep = (v, d) => { if (d > 12 || !v || typeof v !== 'object') return v; if (Array.isArray(v)) { const out = []; v.forEach((x) => { const y = typeof x === 'string' ? sent(x) : deep(x, d + 1); if (!(typeof x === 'string' && x && !y)) out.push(y); }); return out; } for (const k in v) v[k] = typeof v[k] === 'string' ? sent(v[k]) : deep(v[k], d + 1); return v; };
  let SVH = new Set();
  const ndy = (p, j) => {
    if (!p || !j || typeof j !== 'object') return j;
    if (/^\/data\/search_vid(_\d+)?\.json$/.test(p)) {
      if (Array.isArray(j.p)) { SVH = new Set(); j.p.forEach((e, i) => { if (Array.isArray(e) && (HIDE.has(e[0]) || NODY.test((e[1] || '') + ' ' + (e[2] || '')))) { SVH.add(i); j.p[i] = [e[0], '', '']; } }); }
      if (Array.isArray(j.i)) j.i = j.i.filter((e) => !(Array.isArray(e) && (SVH.has(e[0]) || NODY.test(String(e[2] || '')))));
      return j;
    }
    if (p === '/data/search_know.json') { if (Array.isArray(j.k)) j.k = j.k.filter((e) => !(Array.isArray(e) && (DYBOX.has(e[0]) || NODY.test(String(e[2] || '') + ' ' + String(e[3] || ''))))).map((e) => { if (Array.isArray(e) && typeof e[4] === 'string') e[4] = e[4].replace(NODYG, ' '); return e; }); return j; }
    if (/^\/know\/data\/knowledge\.json$/.test(p)) {
      const gone = new Set();
      (j.sections || []).forEach((s) => { if (Array.isArray(s.boxes)) s.boxes = s.boxes.filter((b) => { const x = b && (DYBOX.has(b.id) || ['yi', 'en'].some((l) => b[l] && NODY.test(String(b[l].title || '')))); if (x) gone.add(b.id); return !x; }); deep(s.boxes, 0); });
      (j.periods || []).concat(j.periods_unplaced || []).forEach((q) => { if (q && Array.isArray(q.ids)) q.ids = q.ids.filter((id) => !gone.has(id)); });
      if (Array.isArray(j.journey)) j.journey = j.journey.filter((e) => !(e && gone.has(e.art)) && !(e && NODY.test(String(e.t_yi || '') + ' ' + String(e.t_en || ''))));
      return j;
    }
    if (p === '/data/yahrzeits.json') { const fx = (v, d) => { if (d > 8 || !v || typeof v !== 'object') return; for (const k in v) { if (typeof v[k] === 'string' && NODY.test(v[k])) v[k] = v[k].split(/\s*[,;]\s*/).filter((x) => !NODY.test(x)).join(', '); else fx(v[k], d + 1); } }; fx(j, 0); return j; }
    return LISTP.test(p) ? clean(j, 0) : j;
  };
  const orig = Response.prototype.json;
  Response.prototype.json = function () { let p = ''; try { const u = new URL(this.url); if (u.origin === location.origin) p = u.pathname; } catch (e) {} return orig.call(this).then((j) => { try { return ndy(p, j); } catch (e) { return j; } }); };
})();
const badYT = new Set(store.get('badyt', [])); const EMPTYU = new Set(store.get('emptyu', []));

function esc(s) { return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// v180 (the user Nov 2 10:09 PM "the spelling you have to be very careful"): text the app shows in plain heimish letters.
// yenc = safe for ANY text (also a source's own words): the ligatures ײ װ ױ and Hebrew presentation forms become plain letters, stray direction marks go.
// yfix = only for OUR OWN generated / translated Yiddish (roundup, translations, bulletin headlines): + no vowel points + a few fixed heimish spellings.
function yenc(s) { s = String(s == null ? '' : s); if (!/[\u05f0-\u05f2\ufb1d-\ufb4f\u200e\u200f\u202a-\u202e]/.test(s)) return s; return s.replace(/\u05f0/g, 'וו').replace(/\u05f1/g, 'וי').replace(/\u05f2/g, 'יי').replace(/[\ufb1d-\ufb4f]/g, (c) => c.normalize('NFKD')).replace(/[\u200e\u200f\u202a-\u202e]/g, ''); }
const YFIXW = [['מאנטיק', 'מאנטאג'], ['דינסטיק', 'דינסטאג'], ['דאנערשטיק', 'דאנערשטאג'], ['פרייטיק', 'פרייטאג'], ['זונטיק', 'זונטאג'], ['ניט', 'נישט'], ['ייד', 'איד'], ['יידן', 'אידן'], ['יידיש', 'אידיש'], ['יידישע', 'אידישע'], ['יידישער', 'אידישער'], ['יידישן', 'אידישן'], ['יידישקייט', 'אידישקייט'], ['בירגערמייסטער', 'מעיאר'], ['בירגער מייער', 'מעיאר'], ['פאליציי', 'פאליס'], ['ברא נקס', 'בראנקס'], ['אקצידענט', 'עקסידענט'], ['זיינען', 'זענען'], ['נוצט', 'ניצט'], ['נוצן', 'ניצן'], ['געטראפן', 'געפונען'], ['אקסידענט', 'עקסידענט'], ['ינואר', 'יאנואר'], ['פברואר', 'פעברואר'], ['מארץ', 'מערץ'], ['מרץ', 'מערץ'], ['מיי', 'מאי'], ['אוגוסט', 'אויגוסט'], ['ספטמבר', 'סעפטעמבער'], ['אקטובר', 'אקטאבער'], ['נובמבר', 'נאוועמבער'], ['דצמבר', 'דעצעמבער']] /*a2 heimish glossary + yi3 months*/
  .map(([w, r]) => [new RegExp('(^|[^\u0590-\u05ff\'"])' + w + '(?=$|[^\u0590-\u05ff\'"])', 'g'), '$1' + r]);
function yfix(s) { s = yenc(s); if (!/[\u0590-\u05ff]/.test(s)) return s; s = s.replace(/[\u05b0-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/g, ''); YFIXW.forEach(([re, r]) => { s = s.replace(re, r); }); s = s.replace(/(^|[\s(“"'])א (?=א(?!יד))/g, '$1אן '); /*a2: 'אן' before a vowel word (אן אינוועסטיגעישאן), 'א איד' stays*/ return s.replace(/[ \t]{2,}/g, ' '); }
function cutW(s, n) { s = String(s || ''); if (s.length <= n) return s; const c = s.slice(0, n); const sp = c.lastIndexOf(' '); return (sp > n * 0.6 ? c.slice(0, sp) : c).replace(/[\s,.:;\-–—]+$/, '') + '…'; } // v180: never cut a word in half
/*yi3*/ const YMON = ['יאנואר', 'פעברואר', 'מערץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אויגוסט', 'סעפטעמבער', 'אקטאבער', 'נאוועמבער', 'דעצעמבער'];
function yDate(d, yr) { const x = new Date(d); return x.getDate() + ' ' + YMON[x.getMonth()] + (yr ? ' ' + x.getFullYear() : ''); }
function yWday(d, tz) { try { const w = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: tz || undefined }).format(new Date(d)); return HDAYS[['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(w)] || ''; } catch (e) { return HDAYS[new Date(d).getDay()]; } }
function ago(d) {
  if (!d) return '';
  const m = Math.max(1, Math.round((Date.now() - d) / 60000));
  if (m < 60) return L('פאר ' + m + ' מינוט', m + ' min ago');
  const h = Math.round(m / 60); if (h < 24) return L('פאר ' + h + ' שעה', h + ' h ago');
  const days = Math.round(h / 24); if (days < 30) return L('פאר ' + days + (days === 1 ? ' טאג' : ' טעג'), days + (days === 1 ? ' day ago' : ' days ago'));
  return lang === 'en' ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : yDate(d, 1);
}
function mmss(s) { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
// a2 (audit2): a YouTube picture whose small size is missing (i.ytimg mqdefault 404 — YouTube then sends its grey 120×90 stand-in, e.g. Ym6Bi6oWuqw) tries the bigger hqdefault once before any card falls back to its icon
function ytFix(im) { if (!im || im.tagName !== 'IMG' || im.dataset.ytf || !/i\.ytimg\.com\/vi\/[^/]+\/mqdefault\.jpg/.test(im.src || '')) return false; im.dataset.ytf = '1'; im.src = im.src.replace('/mqdefault.jpg', '/hqdefault.jpg'); return true; }
document.addEventListener('error', (ev) => { if (ytFix(ev.target)) ev.stopImmediatePropagation(); }, true);
document.addEventListener('load', (ev) => { const im = ev.target; if (im && im.tagName === 'IMG' && im.naturalWidth === 120 && im.naturalHeight === 90) ytFix(im); }, true);
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

// ---------- language purity ----------
const HE = /[\u05D0-\u05EA]/g; const LA = /[A-Za-z]/g;
const hebDominant = (t) => ((t || '').match(HE) || []).length > ((t || '').match(LA) || []).length;
function cleanYi(t) { // drop English words from a Yiddish title ("כ"א חשון - Bechoros Daf 44 בכורות דף מ"ד" → "כ"א חשון - בכורות דף מ"ד")
  return String(t).replace(/#\w+/g, '').replace(/[A-Za-z][A-Za-z'’.&]*(?:[\s\-:]+[A-Za-z][A-Za-z'’.&]*)*/g, ' ')
    .replace(/\(\s*\)|\[\s*\]/g, '').replace(/\s*([|\-–:])\s*(?=[|\-–:]|$)/g, ' ').replace(/^[\s|\-–:,.]+|[\s|\-–:,]+$/g, '').replace(/\s{2,}/g, ' ').trim();
}
const PARSHIOS = [['בראשית', 'bereshit bereishis bereishit'], ['נח', 'noach noah'], ['לך לך', 'lechlecha lechlecho lech'], ['וירא', 'vayera vayeira vayeiro'], ['חיי שרה', 'chayeisarah chayeisara chayesarah'], ['תולדות', 'toldot toldos toledot'], ['ויצא', 'vayetzei vayeitzei vayetze'], ['וישלח', 'vayishlach'], ['וישב', 'vayeshev vayeishev'], ['מקץ', 'miketz mikeitz'], ['ויגש', 'vayigash'], ['ויחי', 'vayechi vayechei'], ['שמות', 'shemot shemos'], ['וארא', 'vaera vaeira'], ['בא', 'bo'], ['בשלח', 'beshalach beshalach'], ['יתרו', 'yitro yisro'], ['משפטים', 'mishpatim'], ['תרומה', 'terumah truma terumah'], ['תצוה', 'tetzaveh tetzave'], ['כי תשא', 'kitisa kisisa kitissa'], ['ויקהל', 'vayakhel'], ['פקודי', 'pekudei pekudei'], ['ויקרא', 'vayikra'], ['צו', 'tzav'], ['שמיני', 'shmini shemini'], ['תזריע', 'tazria'], ['מצורע', 'metzora metzorah'], ['אחרי מות', 'achreimot acharei achareimos'], ['קדושים', 'kedoshim'], ['אמור', 'emor'], ['בהר', 'behar'], ['בחוקותי', 'bechukotai bechukosai'], ['במדבר', 'bamidbar'], ['נשא', 'nasso naso'], ['בהעלותך', 'behaalotcha behaaloscha behaalotecha'], ['שלח', 'shlach shelach'], ['קורח', 'korach'], ['חוקת', 'chukat chukas'], ['בלק', 'balak'], ['פינחס', 'pinchas'], ['מטות', 'matot matos'], ['מסעי', 'masei maasei'], ['דברים', 'devarim'], ['ואתחנן', 'vaetchanan'], ['עקב', 'eikev ekev'], ['ראה', 'reeh reei'], ['שופטים', 'shoftim'], ['כי תצא', 'kiteitzei kiseitzei kitetze'], ['כי תבוא', 'kitavo kisavo'], ['נצבים', 'nitzavim'], ['וילך', 'vayeilech vayelech'], ['האזינו', 'haazinu'], ['וזאת הברכה', 'vezothaberakhah vezoshabracha']];
const normP = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
function parshaIdx(en) { const n = normP(en); if (!n) return -1; return PARSHIOS.findIndex(([, v]) => v.split(' ').some((x) => x === n || (x.length > 4 && n.startsWith(x)))); }
const DAYL = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳'];
function chokTitle(t) { // "Chok L'Yisroel: Chayei Sarah, Day 1 | R' Yoel Lebovits" → "חק לישראל – חיי שרה, יום א׳"
  const m = String(t).match(/Chok\s+L.?Yisr[oa]el:?\s*([A-Za-z'\- ]+?),?\s*Day\s*(\d)/i);
  if (!m) return null; const p = parshaIdx(m[1]); if (p < 0) return null;
  return { p, d: +m[2] - 1, t: 'חק לישראל – ' + PARSHIOS[p][0] + ', יום ' + (DAYL[+m[2] - 1] || m[2]) };
}
let sources = {};
const SRC = (k) => sources[k] || {};
function srcName(k) { const s = SRC(k); return lang === 'en' ? (s.n || k || '') : (s.y || s.n || k || ''); }
// the title to show in the current language, or null = this item is not in this language
const YIDW = /(^|[\s"'(])(און|פון|דער|דאס|איז|מיט|אויף|וואס|ווי|זיך|נישט|האט|זענען|ביי|אז|א|צו|געווען|ווען|אלע|וועגן|נאך|פאר|איך|מיר|דו|ער|זיי|אונז|ס'|כ')(?=[\s,.:!?"')]|$)|יי|ײ|וו|ױ|ע[ן]/;
// v5: Yiddish translations of English/world news, made on our side (data/news_yi.json)
let YTR = {}; let YTRX = {}; let YTB = {}; let YNOB = new Set(); let newsYi = null;
async function loadNewsYi() {
  try { const r = await fetch('/data/news_yi.json?t=' + Math.floor(Date.now() / 300e3)); if (!r.ok) return; const j = await r.json(); j.items = (j.items || []).filter((x) => Date.now() - (x.d || 0) < 3 * 86400e3); newsYi = j; (j.items || []).forEach((x) => { if (x.nobody) YNOB.add(x.u); if (x.u && x.b) YTB[x.u] = x.b; if (x.u && x.t) { YTR[x.u] = x.t; if (x.x) YTRX[x.u] = x.x; } (x.also || []).forEach((o) => { if (o.u && x.t) YTR[o.u] = x.t; }); }); } catch (e) {}
}
// v298fb (the user Nov 9 5:51 PM "a lot of empty boxes in אינטערעסאנט"): channels with English titles that mark their Yiddish episodes — use the channel's own Yiddish words
function mixYi(i) {
  const t = String(i.t || ''); if (/\brebbe\b|אדמו"?ר|\bMK\b|knesset|כנסת/i.test(t)) return null;
  const m = t.match(/אידיש\s*[:：]\s*(.+)$/); if (m && hebDominant(m[1])) { const ep = (t.match(/^#?(\d{1,4})\s*:/) || [])[1]; return (ep ? '#' + ep + ' · ' : '') + m[1].trim(); }
  if (/\|\s*yiddish\b/i.test(t)) { const s = t.replace(/\s*\|\s*yiddish\b.*$/i, '').replace(/#(?=[A-Za-z])\w+/g, '').replace(/\s+/g, ' ').trim(); return s ? (SRC(i.s).y || '') + ' – ' + s : null; }
  return null;
}
function title(i) {
  const lg = SRC(i.s).lg || (hebDominant(i.t) ? 'yi' : 'en');
  if (lg === 'mus' || lg === 'raw' || lg === 'any') return i.t; // music box / named creators: titles as they publish them
  if (lg === 'vid') return lang === 'yi' ? (YTR[i.u] || SRC(i.s).y) : i.t; // heimish news videos: Yiddish title when translated
  if (lang === 'yi' && YTR[i.u] && lg !== 'yi') return YTR[i.u]; // world/English news, translated into Yiddish on our side
  if (lang === 'yi') {
    if (lg === 'yi') return hebDominant(i.t) ? cleanYi(i.t) || i.t : (SRC(i.s).y || i.t);
    if (lg === 'mix') return hebDominant(i.t) && YIDW.test(i.t) ? cleanYi(i.t) : mixYi(i); // only items that are really in Yiddish (not Ivrit, not English) /*v298fb*/
    if (lg === 'yisp') { // Yiddish shows with English titles: show them with a Yiddish title
      const c = chokTitle(i.t); if (c) return c.t;
      const ep = (i.t.match(/(?:#|Ep\.?\s*|EP\.?\s*)(\d{1,4})/) || [])[1];
      return SRC(i.s).y + (ep ? ' – #' + ep : '') + (i.v || i.vu ? ' · ווידעא' : '');
    }
    return null;
  }
  if (lg === 'en') return i.t;
  if (lg === 'mix') return hebDominant(i.t) ? null : i.t;
  return null;
}

// ---------- the boxes ----------
// [key, Yiddish, English, icon, soft colour, yi-mode only?, en-mode only?]
const BOXES = [
  ['news', 'נייעס', 'News', '📰', '#e3ecfb', 0, 0, 'n'],
  ['km', 'נייעס בולעטין', 'News bulletin', '🔊', '#fdeccf', 1, 0, 'n'],
  ['rebbe', 'רבי׳שע נייעס', 'Rebbishe news', '🕍', '#efe4fb', 1, 0, 'n'],
  ['local', 'היימישע נייעס', 'Local Jewish news', '🏘️', '#dcf3e6', 0, 0, 'n'],
  ['nvideo', 'נייעס ווידעאס', 'News videos', '📺', '#e3ecfb', 0, 0, 'n'],
  ['interview', 'אינטערוויוס', 'Interviews', '🎤', '#efe4fb', 0, 0, 'm'],
  ['ennews', 'ענגלישע נייעס', 'English news', '🇺🇸', '#e3ecfb', 1, 0, 'n'],
  ['pod', 'שמועסן', 'Podcasts', '🎙️', '#dcf3e6', 0, 0, 'm'],
  ['video', 'ווידעאס', 'Videos', '🎬', '#fbe3e3', 0, 0, 'm'],
  ['history', 'היסטאריע', 'History', '🏛️', '#efe4fb', 0, 0, 'm'],
  ['tech', 'טעכנאלאגיע', 'Tech', '💻', '#e3ecfb', 0, 0, 'm'],
  ['sci', 'וויסנשאפט', 'How it works', '✈️', '#dcf3e6', 0, 0, 'm'],
  ['torah', 'שיעורים', 'Shiurim', '🕯️', '#fdeccf', 0, 0, 't'],
  ['daf', 'גמרא', 'Gemara', '📚', '#efe4fb', 0, 0, 't'],
  ['siddur', 'תפילה', 'Tefillah', '🙏', '#fbe3e3', 0, 0, 't'],
  ['zman', 'זמנים', 'Zmanim', '🕐', '#e3ecfb', 0, 0, 't'],
  ['wx', 'וועטער', 'Weather', '🌤️', '#e3ecfb', 0, 0, 'x'],
  ['settings', 'סעטינגס', 'Settings', '⚙️', '#eceef3', 0, 0, 'x'],
];
const GROUPS = { n: ['נייעס', 'News'], m: ['הערן און זען', 'Listen & watch'], t: ['תורה און תפילה', 'Torah & davening'], x: ['מער', 'More'] };
let groupOrder = store.get('gorder', ['n', 'm', 't', 'x']); let homeHide = new Set(store.get('hhide', []));
const LISTS = ['ennews', 'news', 'local', 'rebbe', 'nvideo', 'interview', 'pod', 'video', 'torah', 'history', 'sci', 'tech'];
const API = { ennews: 'news', local: 'news', news: 'news', nvideo: 'news', rebbe: 'news', interview: 'interview', pod: 'pod', video: 'video', torah: 'torah', history: 'history', sci: 'sci', tech: 'tech', km: 'listen' };
const BOXOF = (k) => BOXES.find((b) => b[0] === k);
// Yiddish24's own news columns, as sub-boxes inside "נייעס"
// v176 (audit Nov 2, the user's hard rule): NEVER Kol Mevaser cat 260 'הכל בכל', NEVER cat 12 interviews, NEVER 'אידישע נייעס און קרישקעלעך' — in every list.
// To drop more categories everywhere (e.g. 302 רשות הרבים, 138 וועטער, if the user decides), just add them here, e.g. ['260', '12', '302', '138'] (and the same list in _worker.js NEWS_DROP_CATS).
const NEWS_DROP_CATS = ['260', '12'];
const DROPCAT_RE = new RegExp('yiddish24\\.com/news/(?:' + NEWS_DROP_CATS.join('|') + ')/');
function dropCat(x) { if (!x) return false; if (DROPCAT_RE.test((x.u || '') + ' ' + (x.na || '') + ' ' + (x.a || ''))) return true; if (x.c != null && NEWS_DROP_CATS.includes(String(x.c))) return true; if (/^y24n\d+$/.test(x.s || '') && NEWS_DROP_CATS.includes(String(x.s).slice(4))) return true; return /קרישקעלעך|הכל בכל|הכל-בכל/.test((x.t || '') + ' ' + (x.T || '')); }
const YSUB = [['all', 'אלע נייעס'], ['57', 'בולעטין'], ['58', 'אידישע נייעס'], ['61', 'פאליטיק'], ['59', 'אלגעמיין'], ['97', 'ביזנעס'], ['153', 'טרעפיק'], ['138', 'וועטער'], ['302', 'רשות הרבים'], ['311', 'בליצן']];
// places for "היימישע נייעס" — matched in the headline and summary
const PLACES_Y = [['all', 'אלע ערטער'], ['wb', 'וויליאמסבורג', /וויליאמסבורג|ווילאמסבורג|וויליאמסבורגער|בעדפארד|לי עוו|ברוקלין/], ['bp', 'בארא פארק', /בארא\s?פארק|באָראָ\s?פּאַרק/], ['monsey', 'מאנסי', /מאנסי|ראקלענד|ספרינג וואלי|וועסלי הילס|ניו סקווער|סקווירא/], ['kj', 'קרית יואל', /קרית\s?יואל|ק"י|ק״י|מאנרא|פאלם טרי|קאונטי אראנזש|אראנזש קאונטי/], ['lkwd', 'לייקוואוד', /לייקוואוד|לעיקוואוד/], ['ny', 'ניו יארק', /ניו יארק|ניו-יארק|אלבאני|מאנהעטן|קווינס|סטעטן איילענד|ניו דזשערזי|ניו דזשוירזי/], ['london', 'לאנדאן', /לאנדאן|סטאמפארד\s?היל|ענגלאנד/], ['antwerp', 'אנטווערפן', /אנטווערפן|בעלגיע/], ['montreal', 'מאנטרעאל', /מאנטרעאל|קאנאדע|באבוב-מאנטרעאל/], ['aus', 'אויסטראליע', /אויסטראליע|מעלבורן|סידני/], ['ey', 'ארץ ישראל', /ירושלים|בני\s?ברק|בית\s?שמש|ביתר|אלעד|מודיעין עילית|ארץ ישראל|אה"ק|אה״ק|צפת|טבריה|אשדוד|חיפה/], ['ch', 'קראון הייטס', /קראון[ -]?הייטס|קרוין הייטס/], ['flatbush', 'פלעטבוש', /פלעטבוש|פלעטבוּש|מידוואוד/], ['5t', 'פייוו טאונס', /פייוו[ -]?טאונס|פאר[ -]?ראקאוו?עי/], ['si', 'סטעטן איילענד', /סטעטן[ -]?איילענד/], ['bburg', 'בלומינגבורג', /בלומינג?בורג/], ['mtns', 'די מאונטענס', /קעטסקילס|קאטסקילס|וואודרידזש|פאלסבורג|מאנטיסעלא|סאליוואן קאונטי/], ['passaic', 'פאסעיק', /פאסעיק|פאסייק/], ['lakefront', 'לעיקפראנט (פלארידע)', /לעיק-?פראנט|לייק-?פראנט|אקיטשאבי|אקיטשאובי|אוקיטשאובי/], ['fla', 'פלארידע (אידיש)', /סורפסייד|באקא ראטאן|מייאמי ביטש|מיאמי ביטש|לעיק-?פראנט|אקיטשאבי|אוקיטשאובי/], ['bal', 'באלטימאר', /באלטימאר/], ['chi', 'שיקאגא', /שיקאגא|שיקאגו/], ['la', 'לאס אנדזשעלעס', /לאס אנד?ז?שעלע?ס|לוס אנג׳לס/], ['cle', 'קליוולענד', /קליוו?ל(?:ע|א)נד/], ['phl', 'פילאדעלפיע', /פילאדעלפיע|פילאדעלפיא/], ['tor', 'טאראנטא', /טאראנטא|טורונטו/], ['tosh', 'קרית טאהש', /טאהש|באוסבריאנד/], ['man', 'מאנטשעסטער', /מאנטשעסטער|מענטשעסטער/], ['gh', 'גייטסהעד', /גייטסהעד/], ['jlm', 'ירושלים', /ירושלים|עיה"ק|עיה״ק/], ['bb', 'בני ברק', /בני\s?ברק/], ['bs', 'בית שמש', /בית\s?שמש/], ['beitar', 'ביתר עילית', /ביתר/], ['mi', 'מודיעין עילית', /מודיעין עילית|קרית ספר/], ['elad', 'אלעד', /(?:^|\s)(?:ב|מ|עיר )אלעד(?=$|[\s,.])/], ['kgat', 'קרית גת', /קרי?ית גת/], ['harish', 'חריש', /(?:^|\s)(?:ב|מ)?חריש(?=$|[\s,.])/], ['ashdod', 'אשדוד', /אשדוד/], ['tzfas', 'צפת', /צפת/], ['tveria', 'טבריה', /טבריה/]]; /*v336ar*/
const ESUB = [['all', 'All news'], ['wb', 'Williamsburg', /williamsburg/i], ['bp', 'Boro Park', /boro\s?park|borough park/i], ['flatbush', 'Flatbush / Midwood', /flatbush|midwood/i], ['ch', 'Crown Heights', /crown heights/i], ['5t', 'Five Towns / Far Rockaway', /five towns|5 towns|far rockaway|cedarhurst|woodmere|lawrence,? ny/i], ['si', 'Staten Island', /staten island/i], ['queens', 'Queens', /queens|kew gardens/i], ['monsey', 'Monsey', /monsey|rockland|spring valley|new square|pomona|wesley hills/i], ['kj', 'KJ / Monroe', /kiryas\s?jo?el|monroe|palm tree/i], ['mtns', 'Catskills / Bloomingburg', /catskills|sullivan county|fallsburg|monticello|woodridge|bloomingburg/i], ['lkwd', 'Lakewood', /lakewood/i], ['tr', 'Toms River / Jackson / Howell', /toms river|jackson township|howell/i], ['passaic', 'Passaic', /passaic/i], ['teaneck', 'Teaneck', /teaneck|bergenfield|englewood/i], ['lakefront', 'Lakefront (Okeechobee)', /lakefront estates|okeechobee|glades county/i], ['fla', 'Florida (frum)', /surfside|boca raton|miami beach|lakefront estates|okeechobee/i], ['bal', 'Baltimore', /baltimore|pikesville/i], ['chi', 'Chicago', /chicago|skokie/i], ['la', 'Los Angeles', /los angeles/i], ['cle', 'Cleveland', /cleveland/i], ['det', 'Detroit', /detroit|southfield/i], ['phl', 'Philadelphia', /philadelphia/i], ['tor', 'Toronto', /toronto|thornhill/i], ['mtl', 'Montreal / Boisbriand', /montr[eé]al|outremont|boisbriand|kiryas tosh/i], ['uk', 'London / UK', /london|stamford hill|golders green|manchester|gateshead/i], ['antwerp', 'Antwerp', /antwerp/i], ['israel', 'Israel', /israel|jerusalem|bnei brak|beit shemesh|beitar|modiin illit/i]]; /*v336ar*/
const REB = /אדמו"?ר|אדמו״ר|הרה"ק|הרה״ק|כ"ק|כ״ק|זי"ע|זי״ע|זצ"ל|זצ״ל|שליט"א|שליט״א|(?:^|[\s\"'(])(?:רבי|טיש|גור)(?=[\s,.:\"')]|$)|רבינו|רבי'ס|ראש ישיבה|הילולא|יארצייט|טישן|חסידים|חסידות|חצר|ביהמ"ד|בית המדרש|סאטמאר|בעלזא|וויזשניץ|ויזניץ|באבוב|צאנז|קלויזנבורג|סקווירא|ספינקא|פאפא|פופא|נאדווארנא|מונקאטש|ליזענסק|טאהש|קרעסטיר|ראחמיסטריווקא|דושינסקי|תולדות אהרן|ליובאוויטש|חב"ד|לעלוב|ריזשין|סטאלין|קאשוי|מאקאווא|שומרי אמונים/;

// ---------- data ----------
// the user 8:14 PM (Nov 1): Kol Mevaser traffic reports never show (also filtered on the server and in the data steps)
const TRAFFIC = /טרא?פיק[\s\-־:]*(ריפארט|רעפארט|אפדעיט|אפדעיטס|באריכט)|טרעפיק[\s\-־:]*(ריפארט|רעפארט|אפדעיט|אפדעיטס|באריכט)|^\W*(טרא?פיק|טרעפיק)\s*[:\-–]|traffic\s*(update|report|alert)/i;
const unTag = (s) => typeof s === 'string' && /<|&lt;|https?:\/\/wa\.link/i.test(s) ? s.replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/<[^>]*>?/g, ' ').replace(/https?:\/\/wa\.link\/\S+/gi, '').replace(/\s+/g, ' ').trim() : s; // v110: never show raw link code (audit: a wa.link <a href> showed as text)
const cleanItem = (i) => { if (i) { for (const f of ['t', 'x', 'sum', 'sn']) if (i[f]) i[f] = unTag(i[f]); if (i.h && typeof i.h === 'string' && i.h.length < 300 && !/<\/?p>/.test(i.h)) i.h = unTag(i.h); } return i; };
const noTraffic = (arr) => (arr || []).map(cleanItem).filter((i) => !(i && TRAFFIC.test((i.t || '') + ' ' + (i.h && i.h.length < 120 ? i.h : ''))));
function bulDropTraffic(P) { ((data.listen && data.listen.items) || []).forEach((kl) => { if (!kl.km || !kl.parts) return; const p2 = kl.parts.filter((p) => { const q = P[txKeyOf(p)]; return !(q && (q.tr || TRAFFIC.test(q.h || ''))); }); if (p2.length && p2.length !== kl.parts.length) { kl.parts = p2; kl.n = p2.length; kl.a = p2[0]; } }); }
const data = {}; // api category → {items, updated}
const loading = {};
async function getApi(ac, force) {
  if (data[ac] && !force && Date.now() - data[ac].at < 55e3) return data[ac].items;
  if (loading[ac] && !force) return loading[ac];
  loading[ac] = (async () => {
    try { const r = await fetch('/api/c/' + ac + (force ? '?t=' + Date.now() : '')); const j = await r.json(); if (j.items) { j.items = noTraffic(j.items).filter((x) => !(x && krisk((x.t || '') + ' ' + (x.T || '') + ' ' + (x.x || '')))); if (ac === 'listen') j.items = j.items.filter((x) => !(x && (x.show || /_58_/.test(String(x.a || '')) || (/news\/310/.test(x.u || '') && +x.len > 360)))); // v198 (the user 2:02 PM): no 'קריסקעלער' anywhere; the bulletin line = Kol Mevaser's short bulletins only
 if (bulPaper && ac === 'listen') setTimeout(() => bulDropTraffic(bulPaper)); data[ac] = { items: j.items, at: Date.now(), failed: j.failed || [] }; if (ac === 'news' || ac === 'listen') { try { store.set('api_' + ac, { items: j.items.slice(0, 80), at: Date.now() }); } catch (x) {} } } } catch (e) {}
    if (!data[ac]) data[ac] = { items: [], at: Date.now(), failed: [] }; loading[ac] = null; return data[ac] ? data[ac].items : null;
  })();
  return loading[ac];
}
const isVid = (i) => !!(i.v || i.vu);
['news', 'listen'].forEach((ac) => { const c = store.get('api_' + ac, null); if (c && c.items && Date.now() - c.at < 6 * 3600e3) data[ac] = { items: noTraffic(c.items), at: 0, failed: [], cached: c.at }; }); // show the last news at once, then refresh
let nyMerged = null; let nyKey = null;
function withNewsYi(items) { // Yiddish mode: add the world/English news we translated into Yiddish (text only, no pictures unless the outlet is heimish)
  if (lang !== 'yi' || !newsYi || !newsYi.items || !items) return items;
  if (nyKey && nyKey[0] === items && nyKey[1] === newsYi) return nyMerged;
  const have = new Set(items.map((i) => i.u));
  const add = newsYi.items.filter((x) => x.u && x.t && !x.nobody && !have.has(x.u) && !TRAFFIC.test(x.t)).map((x) => ({ s: 'tr_' + x.s, sn: x.sn, t: x.t, x: x.x || '', b: x.b || '', u: x.u, d: x.d, im: x.im || '', tr: 1 }));
  nyMerged = items.filter((i) => !YNOB.has(i.u)).concat(add); nyKey = [items, newsYi]; return nyMerged;
}
const SIMHIDE = ['news', 'ennews', 'local', 'nvideo', 'rebbe', 'interview', 'video'];
function itemsFor(k, sub) {
  const ac = API[k]; let items = data[ac] ? data[ac].items : null;
  if (ac === 'news' && k !== 'ennews') items = withNewsYi(items);
  if (k === 'rebbe') { const all = ['news', 'video', 'interview'].flatMap((a) => (data[a] ? data[a].items : [])); items = all.length ? all : null; }
  if (!items) return null;
  let out = k === 'ennews' ? items.filter((i) => SRC(i.s).lg === 'en' || (SRC(i.s).lg === 'mix' && !hebDominant(i.t))).map((i) => ({ ...i, T: i.t })) : items.map((i) => { const t = title(i); return t ? { ...i, T: t, ...(lang === 'yi' && !i.tr && YTR[i.u] && SRC(i.s).lg !== 'yi' ? { tr: 1, x: YTRX[i.u] || '' } : {}) } : null; }).filter(Boolean);
  out = out.filter((i) => !dropCat(i) && !EMPTYU.has(i.u) && !(i.v && badYT.has(i.v)) && !BANNED.test(i.t + ' ' + (i.x || '')) && !(SIMHIDE.includes(k) && simKind(i) && (i.u && (SIMPOOL[i.u] = SIMPOOL[i.u] || { ...i, sk: simKind(i) }))) && !opt.srcOff.includes(i.s) && !(opt.catOff.length && opt.catOff.includes(newsCat(i))));
  if (!showShorts) out = out.filter((i) => !i.sh);
  if ((k === 'torah' || k === 'history') && sub !== 'story') out = out.filter((i) => !isStory(i));
  if (k === 'news' || k === 'ennews') out = out.filter((i) => !isVid(i));
  if (opt.newFirst && (k === 'news' || k === 'nvideo' || k === 'interview')) out.sort((a, b) => (b.d || 0) - (a.d || 0));
  if (k === 'history') out = out.filter((i) => !isVid(i) || i.a).map((i) => (isVid(i) ? (({ v, vu, ...x }) => x)(i) : i)); // the user: history = audio and text only, no videos /*v298fb: their audio stays*/
  if (k === 'nvideo') out = out.filter((i) => isVid(i) || i.mv);
  if (k === 'rebbe') { const seen = new Set(); out = out.filter((i) => REB.test(i.T) && !seen.has(i.u) && seen.add(i.u)); out.sort((a, b) => b.d - a.d); }
  if (k === 'local') {
    const P = lang === 'yi' ? PLACES_Y : ESUB; const ok = (i, A) => (SRC(i.s).area === A[0]) || (i.pl || []).includes(A[0]) || (A[2] && A[2].test(i.T + ' ' + (i.x || '')));
    out = out.filter((i) => !isVid(i) && (i.sc === '58' || P.some((A) => A[2] && ok(i, A))));
    if (sub && sub !== 'all') { const A = P.find((x) => x[0] === sub); if (A) out = out.filter((i) => ok(i, A)); }
    return out;
  }
  { const seen = new Set(); out = out.filter((i) => { const sy = norm(SRC(i.s).y || ''); const key = (sy.length > 3 && norm(i.T).startsWith(sy.slice(0, 14))) ? 'u:' + (i.u || i.v || i.T) : norm(i.T).slice(0, 70); if (key.length > 12 && seen.has(key)) return false; seen.add(key); return true; }); } // each item only once /*v298fb: episodes titled only with the show's name are different episodes*/
  if (k === 'news' && sub && sub !== 'all' && sub !== 'rec') {
    if (lang === 'yi') out = out.filter((i) => i.sc === sub);
    else { const A = ESUB.find((x) => x[0] === sub); out = out.filter((i) => (SRC(i.s).area === sub) || (A && A[2] && A[2].test(i.T))); }
  }
  return out;
}

// ---------- router: every screen has its own address, so the phone's Back button always works ----------
const view = $('#view');
let route = []; let navs = 0; let subSel = {};
function go(p) { navs++; location.hash = '#/' + p; }
$('#back').addEventListener('click', () => { if (route[0] === 'sf' && window.ShtetlSeforim && window.ShtetlSeforim.back && window.ShtetlSeforim.back()) return; if (navs > 0) { navs--; history.back(); } else if (route[0] === 'siddur') { location.hash = route[2] !== undefined ? '#/siddur/' + route[1] : route[1] ? '#/siddur' : '#/torah'; } else location.hash = '#/'; });
$('#gear').addEventListener('click', () => go('settings'));
// v5: a bottom tab bar (like YouTube / Spotify) and a search button in the header
(function () {
  const g = $('#gear'); const sb = document.createElement('button'); sb.className = 'iconbtn'; sb.id = 'findbtn'; sb.textContent = '🔍'; sb.setAttribute('aria-label', 'Search'); g.parentNode.insertBefore(sb, g); sb.addEventListener('click', () => go('find'));
  const nav = document.createElement('nav'); nav.id = 'tabbar'; document.body.appendChild(nav); document.body.classList.add('hastab');
  nav.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; const t = b.dataset.tab; if (location.hash.replace(/^#\/?/, '') === t) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } go(t); });
})();
(function () { const ap = $('#aplay'); if (ap && !$('#asleep')) { const b = document.createElement('button'); b.id = 'asleep'; b.className = 'pbtn'; b.textContent = '⏲'; b.setAttribute('aria-label', L('שלאף-צייט', 'Sleep timer')); ap.parentNode.appendChild(b); } })();
// arm the More-box reminders (zmanim / yahrzeits / sefira) at app start, so they work without opening that tab
setTimeout(() => { try { if (['kh_t_zrem', 'kh_t_yz', 'kh_t_omerRem'].some((k) => localStorage.getItem(k))) loadTools().then((T) => T.boot && T.boot(toolCtx())).catch(() => {}); } catch (e) {} }, 4000);
const SHEET_ROUTES = ['msg', 'nums', 'books', 'read', 'bul', 's', 'sf', 'daf', 'chok', 'siddur', 'pdf', 'km', 'pl', 'shuln', 'place', 'mizrach', 'zman', 'papers', 'c', 'find', 'settings'];
(function () { const top = $('#top'); if (!top || $('#sheetx')) return; const b = document.createElement('button'); b.id = 'sheetx'; b.className = 'iconbtn'; b.textContent = '⌄'; b.setAttribute('aria-label', L('צומאכן', 'Close')); top.insertBefore(b, top.firstChild); b.addEventListener('click', () => { if (route[0] === 'sf' && window.ShtetlSeforim && window.ShtetlSeforim.back && window.ShtetlSeforim.back()) return; if (navs > 0) { navs--; history.back(); } else if (route[0] === 'siddur') { location.hash = route[2] !== undefined ? '#/siddur/' + route[1] : route[1] ? '#/siddur' : '#/torah'; } else location.hash = '#/'; }); })();
const TABS = [['', '🏠', 'היים', 'Home'], ['b/news', '📰', 'נייעס', 'News'], ['torah', '📖', 'תורה', 'Torah'], ['m', '🎵', 'מוזיק', 'Music'], ['mine', '⭐', 'מיינע', 'Mine'], ['t', '🧰', 'מער', 'More']];
// v80 (the user 5:46, circled the music box's bottom bar): every box gets its OWN bottom bar like the music box, plus a "‹ צוריק צו שטעטעלע" pill and the box's title on top
const BOXTABS = {
  news: [['b/news', '🏠', 'היים', 'Home'], ['b/news/hear', '🎧', 'הערן', 'Listen'], ['b/news/read', '📝', 'לייענען', 'Read'], ['b/news/search', '🔍', 'זוכן', 'Search']],
  int: [['b/int', '🏠', 'היים', 'Home'], ['b/int/people', '🏛️', 'מקורות', 'Sources'], ['b/int/mine', '⭐', 'מיינס', 'Mine'], ['b/int/search', '🔍', 'זוכן', 'Search']],
  vid: [['b/vid', '📰', 'נייעס', 'News'], ['b/vid/mus', '🎵', 'מוזיק', 'Music'], ['b/vid/sim', '🎉', 'שמחות', 'Simchas'], ['b/vid/shiur', '📖', 'שיעורים', 'Shiurim'], ['b/vid/int', '🏛️', 'אינטערעסאנט', 'Interesting']], // v142 (the user 1:13 AM): videos = all Jewish videos, by kind
  tor: [['b/tor', '🏠', 'היים', 'Home'], ['b/tor/people', '🎤', 'מגידי שיעורים', 'Speakers'], ['b/tor/mine', '⭐', 'מיינס', 'Mine'], ['b/tor/search', '🔍', 'זוכן', 'Search']],
  sef: [['sef', '🏠', 'היים', 'Home'], ['sf/chumash', '📜', 'פרשה', 'Parsha'], ['sf', '📚', 'לייברערי', 'Library'], ['sef/q', '🔍', 'זוכן', 'Search']],
  sim: [['simchas', '🎉', 'אלע', 'All'], ['simchas/chas', '💍', 'חתונות', 'Weddings'], ['simchas/sb', '🍷', 'שבע ברכות', 'Sheva brachos'], ['simchas/bm', '📜', 'בר מצוות', 'Bar mitzvahs'], ['simchas/br', '👶', 'בריתן', 'Brissen']],
};
function boxOf(h) { if (/^b\/ivid(?:\/|$)/.test(h)) return 'int'; const m = /^b\/(news|int|vid|tor)(?:\/|$)/.exec(h); if (m) return m[1]; if (h === 'sef' || h.startsWith('sef/')) return 'sef'; if (h === 'simchas' || h.startsWith('simchas/')) return 'sim'; return ''; }
function boxHead(bx) {
  let el = $('#bxhead'); if (!el) { el = document.createElement('div'); el.id = 'bxhead'; view.parentNode.insertBefore(el, view); el.addEventListener('click', (e) => { if (e.target.closest('.bxh-back')) { navs = 0; const b0 = boxOf(decodeURIComponent(location.hash.replace(/^#\/?/, ''))); location.hash = (b0 === 'tor' || b0 === 'sef') ? '#/torah' : '#/'; } }); }
  const hb = HUBS.find((x) => x[0] === bx) || ['', '', '', ''];
  el.innerHTML = bx ? `<div class="bxh-t"><span class="bxh-i">${hb[3]}</span><b>${esc(L(hb[1], hb[2]))}</b></div><button class="bxh-back">${(bx === 'tor' || bx === 'sef') ? L('<i>‹</i><span>צוריק צו<br>📖 תורה</span>', '<i>‹</i><span>Back to<br>📖 Torah</span>') : L('<i>‹</i><span>צוריק צו<br>שטעטעלע</span>', '<i>‹</i><span>Back to<br>Shtetele</span>')}</button>` : '';
  document.body.classList.toggle('boxmode', !!bx);
}
function drawTabs() { const nav = $('#tabbar'); if (!nav) return; const h0 = location.hash.replace(/^#\/?/, ''); const bx = boxOf(decodeURIComponent(h0)); boxHead(bx);
  if (bx) { const T = BOXTABS[bx]; const hh = decodeURIComponent(h0); const best = T.map((t) => t[0]).filter((t) => hh === t || (hh.startsWith(t + '/') && !T.some((u) => u[0] !== t && u[0].startsWith(t + '/') && (hh === u[0] || hh.startsWith(u[0] + '/'))))).sort((a, b) => b.length - a.length)[0] || T[0][0];
    const act = /^b\/\w+\/p\//.test(hh) ? T[1][0] : best;
    nav.innerHTML = T.map((t) => `<button data-tab="${t[0]}" aria-current="${t[0] === act}"><i>${t[1]}</i><span>${L(t[2], t[3])}</span></button>`).join(''); nav.classList.add('boxtabs'); return; }
  nav.classList.remove('boxtabs');
  const h = h0; const on = (t) => (t === '' ? h === '' : h === t || h.startsWith(t + '/')); nav.innerHTML = TABS.map((t) => `<button data-tab="${t[0]}" aria-current="${on(t[0])}"><i>${t[1]}</i><span>${L(t[2], t[3])}</span></button>`).join(''); }
window.addEventListener('hashchange', () => render());
window.addEventListener('popstate', (e) => {
  const p = $('#player');
  if (!p.hidden && !p.classList.contains('mini') && !(e.state && e.state.player)) miniPlayer();
});
function setHead(t) {
  const home = !t;
  $('#brand').hidden = !home; $('#back').hidden = home; $('#vtitle').hidden = home;
  $('#vtitle').textContent = t || ''; $('#backtxt').textContent = L('צוריק', 'Back');
  $('#vtitle').classList.toggle('long', (t || '').length > 22);
  document.title = (t ? t + ' · ' : '') + L(APP.yi, APP.en);
}
let lastRoute = '';
// v158: the sefer auto-scroll ▶ button is removed whenever the page is not a sefer (also catches a sefer that finished loading after he left)
function asOff() { try { if (window.ShtetlAutoScroll) window.ShtetlAutoScroll.detach(); } catch (e) {} document.querySelectorAll('.sf-as').forEach((n) => n.remove()); }
setInterval(() => { if (route[0] !== 'sf' && document.querySelector('.sf-as')) asOff(); }, 700);
function render(keepScroll) {
  const h = location.hash.replace(/^#\/?/, ''); route = h.split('/').filter(Boolean).map(decodeURIComponent);
  const r = route[0] || '';
  if (h !== lastRoute) { if (!keepScroll) window.scrollTo(0, 0); lastRoute = h; releaseWake(); if (typeof npRender === 'function' && npOpen) { npOpen = false; npRender(); } }
  setTimeout(aaShow, 50); setTimeout(aaShow, 1500); drawTabs();
  if (r !== 'sf') asOff(); // v158 (the user 10:36 AM): the round ▶ auto-scroll button belongs only to a sefer page; leaving it takes the button away
  document.body.className = document.body.className.replace(/\br-[\w-]*/g, '').trim(); document.body.classList.add('r-' + (r || 'home'));
  // v5 (the user 4:29): everything he opens comes up as a full-screen sheet (slide up), ⌄ closes it back to where he was
  const isSheet = SHEET_ROUTES.includes(r) || (r === 't' && route.length > 1);
  const wasSheet = document.body.classList.contains('sheet');
  document.body.classList.toggle('sheet', isSheet);
  if (isSheet && !wasSheet) { document.body.classList.add('sheet-in'); setTimeout(() => document.body.classList.remove('sheet-in'), 400); }
  curNewSince = 0;
  if (r !== 'm' && window.ShtetlMusic) try { ShtetlMusic.hide(); } catch (e) {} /*a2: leaving 🎧 for tools/recipes/know/arbet/simchas/papers… hides the music screen too (it stayed on top, e.g. after the phone's back button)*/
  if (r === 'm') return openMusic(route.slice(1));
  if (r === 't') return openTools(route.slice(1));
  if (r === 'rec') return openRecipes(route.slice(1)); // v216 recipe book
  if (r === 'know') return openKnow(route.slice(1)); // v217 knowledge
  if (r === 'arb') return openArbet(route.slice(1)); /*v254arb*/
  if (r === 'today') { if (window.ShtetlMusic) try { ShtetlMusic.hide(); } catch (e) {} return renderToday(); } // v217 Today screen
  if (r === 'mine') return renderMine();
  if (r === 'pdf') return renderPdf();
  if (r === 'papers') return renderPapers();
  if (r === 'simchas') return renderSimchas();
  if (r === 'find') return renderFind();
  if (window.ShtetlMusic) try { ShtetlMusic.hide(); } catch (e) {}
  if (!r) return renderHome();
  if (r === 'c' && route[1] === 'torah') return route[2] ? renderSpeaker(route[2]) : renderShiurim();
  if (r === 'c' && LISTS.includes(route[1])) return renderList(route[1]);
  if (r === 'b' && route[1] === 'sim') { location.replace('#/simchas'); return; }
  if ((r === 'h' || r === 'b') && route[1] === 'sid') { location.replace('#/siddur'); return; } // v-siddur: the old תפילה box link
  if (r === 'b' && route[1] === 'news' && lang === 'en' && (!route[2] || route[2] === 'roundup' || route[2] === 'rday' || route[2] === 'rweek')) { if (ruLang !== 'en') ruLang = 'en'; return renderNewsBox(route[2] || ''); } // v146 (the user 8:0x): English = same tiles, only our own news
  if (r === 'b' && route[1] === 'news' && lang === 'yi' && (!route[2] || route[2] === 'roundup' || route[2] === 'kmtx' || route[2] === 'all' || route[2] === 'kmall' || route[2] === 'kmday' || route[2] === 'media' || route[2] === 'ivelt' || route[2] === 'w365' || route[2] === 'dmonroe' || route[2] === 'zemelvin' || route[2] === 'rday' || route[2] === 'rweek' || /^km\d+$/.test(route[2]) || NBOX.some((b) => b[0] === route[2]))) return renderNewsBox(route[2] || '');
  if (r === 'b' && route[1] === 'vid' && route[2] === 'p' && route[3]) return renderVPerson(decodeURIComponent(route[3]));
  if (r === 'b' && route[1] === 'vid' && (!route[2] || VTABS.some((t) => t[0] === route[2]))) return renderVideos(route[2] || 'ppl');
  if (r === 'b' && route[1] === 'vid') { location.replace('#/b/ivid/' + route.slice(2).join('/')); return; } // v142: the old videos box (channels / mine / search) lives on as 'ivid' inside אינטערעסאנט
  if (r === 'b' && route[1]) return openBrowse(route[1], route.slice(2));
  if (r === 'h' && route[1] === 'more') { location.replace('#/t'); return; } // v109 (audit): the empty old מער page
  if (r === 'h') return renderHub(route[1]);
  if (r === 's' && route[1]) return renderSrc(route[1]);
  if (r === 'pl' && route[1] === 'mikveh_women') { location.replace('#/shuln/mk'); return; }
  if (r === 'pl' && route[1]) return renderPl(route[1]);
  if (r === 'shuln') return renderShuln(route[1] || '');
  if (r === 'torah') return renderTorahChoice();
  if (r === 'sef' && route[1] === 'c') return renderSefCat(route[2] || ''); // v239 📚 אלע ספרים category page
  if (r === 'sef') return renderSefHome();
  if (r === 'sf') return renderSf(route[1] ? route.slice(1).join('/') : '');
  if (r === 'place') return renderPlace();
  if (r === 'daf') return renderDaf();
  if (r === 'shas') return renderShas();
  if (r === 'km') return renderKM();
  if (r === 'bul') return renderBul(route[1]);
  if (r === 'read') return renderRead();
  if (r === 'siddur') return route[1] ? renderSiddurGroup(route[1]) : renderSiddur();
  if (r === 'chok') return renderChok();
  if (r === 'zman') return renderZman();
  if (r === 'wx') return renderWx();
  if (r === 'lev') return renderLev();
  if (r === 'bus') return renderBus();
  if (r === 'zw') return renderZW();
  if (r === 'mizrach') return renderMizrach();
  if (r === 'nums') return renderNums();
  if (r === 'books') return renderBooks();
  if (r === 'msg') return renderMsg(); // v180: ideas & comments box
  if (r === 'settings') { const pr = renderSettings(); Promise.resolve(pr).then(() => { if (route[0] === 'settings' && !view.querySelector('.ver')) view.insertAdjacentHTML('beforeend', `<p class="ver">שטעטעלע v${APPV}</p>`); }); return; }
  location.replace('#/');
}
function openBox(k) {
  if (LISTS.includes(k)) return go('c/' + k);
  if (k === 'zman') return go('t/zmanim');
  if (k === 'settings' || k === 'siddur' || k === 'chok' || k === 'zman' || k === 'wx' || k === 'km' || k === 'daf' || k === 'mizrach') return go(k);
}

// ---------- home: a grid of big boxes ----------
const HDAYS = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת קודש'];
function hebDate() { try { return new Intl.DateTimeFormat(lang === 'en' ? 'en-u-ca-hebrew' : 'he-u-ca-hebrew', { day: 'numeric', month: 'long' }).format(new Date()); } catch (e) { return ''; } }
function boxSub(k) {
  if (k === 'siddur') { const n = nowTefila(); return L('יעצט: ', 'Now: ') + L(n.yi, n.en); }
  if (k === 'torah') return L('חק לישראל · גמרא · שיעורים', "Chok · Gemara · Shiurim");
  if (k === 'daf') { const g = store.get('gempick', null); return g && g.he ? L('ווייטער: ', 'Continue: ') + (lang === 'en' ? String(g.ref || '').replace('.', ' ') : g.he) : L('קלייבט א מסכת און א דף', 'Pick a masechta and a daf'); } /*ndy*/
  if (k === 'chok') { const c = chokToday(); return c ? (lang === 'en' ? 'Parshas ' + c.en : 'פרשת ' + c.he) + ' · ' + L(CHOKDAYS[c.d], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Thu night', 'Fri'][c.d]) : L('דער היינטיגער חק', "Today's Chok"); }
  if (k === 'zman') { const z = nextZman(); return z ? L(z[1], z[2]) + ' ' + z[3] : L('היינטיגע זמנים', "Today's zmanim"); }
  if (k === 'wx') { const w = wx1 && wx1.current; return w ? WX(w.weather_code) + ' ' + Math.round(w.temperature_2m) + '°' + tunit() + ' · ' + L(ZP().n, ZP().e) : L('שעה ביי שעה, 7 טעג', 'Hourly, 7 days'); }
  if (k === 'settings') return L('שפראך, קאלירן, גרייס', 'Language, colours, size');
  if (k === 'km') { const it = data.listen && data.listen.items[0]; return it ? L('בולעטין ', 'Bulletin ') + ago(it.d) : L('הערט די נייעס', 'Hear the news'); }
  const it = itemsFor(k); if (it === null) return '…'; if (!it.length) return '';
  return it[0].T;
}
function boxVisible(b) {
  if (b[5] && lang !== 'yi') return false;
  if (b[0] === 'sci' && lang === 'yi') return false;
  if (homeHide.has(b[0]) && b[0] !== 'settings') return false;
  if (LISTS.includes(b[0]) && b[0] !== 'torah') { const it = itemsFor(b[0]); if (it !== null && !it.length) return false; }
  return true;
}
function wxStrip() { // hour by hour, at the very top of home
  const h = wxHours(+opt.wxHours || 13); const P = ZP();
  if (!h.length) return `<button class="wxstrip" data-box="wx"><span class="wxs-h">🌤️ ${L('וועטער', 'Weather')} · ${esc(L(P.n, P.e))}</span><span class="wxs-row"><span class="skel" style="height:54px;flex:1"></span></span></button>`;
  return `<button class="wxstrip" data-box="wx"><span class="wxs-h">📍 ${esc(L(P.n, P.e))} <b>${Math.round(wx1.current.temperature_2m)}°${tunit()}</b> ${WX(wx1.current.weather_code)} <small>${esc(wxWord(wx1.current.weather_code))}</small><span class="wxs-go">${L('מער ›', 'More ›')}</span></span><span class="wxs-row">${h.map((x, n) => `<span class="wxh${n === 0 ? ' now' : ''}"><small>${n === 0 ? L('יעצט', 'Now') : hhm(x.t)}</small><i>${WX(x.c)}</i><b>${Math.round(x.temp)}°</b>${x.p >= 20 ? `<em>💧${x.p}%</em>` : '<em></em>'}</span>`).join('')}</span></button>`;
}
// v81 (the user 5:52, "emergency"): no separate ספרים box — the תורה box opens a choice: hear shiurim, or the seforim themselves
// shi1 (the user Nov 10 5:31 PM "try to find the shiur … otherwise take off these three"): of the three Satmar chaburos only "תורתך שעשועי" has a running shiur online —
// betzeilmoreinu.com/toirascha (ר׳ הירצקא גרינפעלד, a shiur on each daf in the chaburah's order). Its card plays the newest ones in our player; יסודי התורה and זכרו are off
// (no daily shiur online — dev_nodafyomi/SHIUR.md). The source is 'toirascha' in _worker.js (cats torah), so new shiurim come by themselves.
let tshItems = null, tshAt = 0; /*shi1*/
async function tshLoad() {
  if (tshItems && Date.now() - tshAt < 10 * 60e3) return tshItems;
  try { const j = await (await fetch('/api/s/toirascha')).json(); const it = (j.items || []).filter((x) => x && x.a && x.t); if (it.length) { tshItems = it; tshAt = Date.now(); try { store.set('tsh_items', it.slice(0, 6)); } catch (e) {} } } catch (e) {}
  if (!tshItems) { try { const c = store.get('tsh_items', null); if (c && c.length) tshItems = c; } catch (e) {} }
  return tshItems;
}
function tshRows(n) { return (tshItems || []).slice(0, n).map((x, k) => `<button class="tshr" data-tshp="${k}"><span class="tshp">▶</span><span class="tsht">${esc(x.t)}${x.len ? ` <small>${Math.round(x.len / 60)} ${L('מינוט', 'min')}</small>` : ''}</span></button>`).join(''); }
function tshFill() { tshLoad().then(() => { document.querySelectorAll('[data-tshbox]').forEach((el) => { const h = tshRows(+el.dataset.tshbox || 3); if (h) { el.innerHTML = h; el.hidden = false; } }); }); }
function tshStyle() { if (document.getElementById('tshst')) return; const st = document.createElement('style'); st.id = 'tshst'; st.textContent = '.chab{background:var(--card,#fff);border-radius:16px;padding:12px 14px;margin:8px 0;box-shadow:0 1px 3px rgba(0,0,0,.08)}.chab b{font-size:1.15rem}.chab p{margin:4px 0 8px;font-size:.98rem;line-height:1.45}.chab .chb{display:flex;gap:8px;flex-wrap:wrap}.chab .chb button{min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:#efe6d4;color:#3a2a10;font-size:1rem;font-weight:600}.tshl{margin:4px 0 8px}.tshr{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:6px 10px;margin:4px 0;border:0;border-radius:12px;background:#f6efe0;color:#2a2010;font-size:1rem;text-align:start;box-sizing:border-box}.tshp{flex:0 0 32px;width:32px;height:32px;border-radius:50%;background:#1f5d45;color:#fff;display:flex;align-items:center;justify-content:center;font-size:.85rem}.tsht{flex:1;min-width:0;overflow-wrap:anywhere}.tsht small{opacity:.75;margin-inline-start:6px;font-size:.85rem}body.dark .chab{background:#1e2430}body.dark .chab .chb button{background:#3a3326;color:#f4ead6}body.dark .tshr{background:#2a2f3a;color:#f4ead6}'; document.head.appendChild(st); }
function ndyChab() {
  tshStyle(); setTimeout(tshFill, 0);
  return `<div class="tchoice-h2">🏛️ ${L('סאטמארער חבורה', 'Satmar chaburah')}</div><div class="chab"><b>📗 ${L('תורתך שעשועי', "Toras'cha Sha'ashu'ai")}</b><p>${L('א שיעור אויף יעדן דף, לויטן סדר פון דער חבורה — ר׳ הירצקא גרינפעלד', "A shiur on each daf, in the chaburah's order — R' Hirtzka Grinfeld")}</p><div class="tshl" data-tshbox="3"${tshItems ? '' : ' hidden'}>${tshRows(3)}</div><div class="chb"><button data-tgo="s/toirascha">🎧 ${L('אלע שיעורים', 'All shiurim')}</button><button data-tgo="daf">📖 ${L('גמרא', 'Gemara')}</button></div></div>`;
}
view.addEventListener('click', (e) => { const b = e.target.closest('[data-tshp]'); if (!b || !tshItems) return; const k = +b.dataset.tshp; const it = tshItems[k]; if (!it) return; e.stopPropagation(); playAudio({ ...it, T: it.t }, undefined, tshItems.slice(0, k).reverse().map((x) => ({ ...x, T: x.t }))); });
function renderTorahChoice() { // v248torah (the user Nov 8 8:36 PM): ONE Torah area — every Torah thing of the app, old and new, in one list
  setHead(L('📖 תורה', '📖 Torah'));
  if (!document.getElementById('tchsm')) { const st = document.createElement('style'); st.id = 'tchsm'; st.textContent = '.hubbox.tchoice.sm{min-height:0;padding:14px 14px}.hubbox.tchoice.sm .hi{width:52px;height:52px;font-size:1.8rem;border-radius:15px}.hubbox.tchoice.sm b{font-size:1.25rem}.hubbox.tchoice.sm small{font-size:.86rem}.tchoice-h2{font-size:.98rem;font-weight:700;margin:16px 4px 8px;color:var(--ink2,#555)}'; document.head.appendChild(st); }
  const ch = (to, ic, t, sub, tint, sm) => `<button class="hubbox tchoice${sm ? ' sm' : ''}" ${to.indexOf(':') > 0 ? `data-tile="${to}"` : `data-tgo="${to}"`} style="--tint:${tint}"><span class="hi">${ic}</span><span class="ht"><b>${t}</b><small>${sub}</small></span><span class="hgo">›</span></button>`;
  view.innerHTML = `<div class="tchoice-h">${L('וואס ווילט איר?', 'What would you like?')}</div>` +
    ch('b/tor', '🎧', L('שיעורים', 'Shiurim'), L('הערן די מגידי שיעורים — פרשה, חומש רש״י, גמרא, הלכה', 'Listen to the maggidei shiur — parsha, Chumash, Gemara, halacha'), '#fdeccf') +
    ch('siddur', '🙏', L('תפילה', 'Tefillah'), L('סידור · 📜 קריאת התורה · 🎶 זמירות · 📿 קורצע תפילות · ברכות', 'Siddur · Krias HaTorah · Zemiros · Short tefillos · Brachos'), '#e3ecfb') +
    ch('sef', '📚', L('ספרים', 'Seforim'), L('אלע ספרים — חומש, תהלים, נ״ך, משניות, ש״ס, רמב״ם, שולחן ערוך, חסידות, מוסר, מדרש', 'All the seforim — Chumash, Tehillim, Nach, Mishnayos, Shas, Rambam, Shulchan Aruch, Chassidus, Mussar, Midrash'), '#efe6d4') +
    ch('daf', '📕', L('גמרא', 'Gemara'), L('קלייבט א מסכת און א דף — גמרא, צורת הדף, אידיש טייטש, שיעור', 'Pick a masechta and a daf — Gemara, page, Yiddish, shiur'), '#f3e0dc') + /*ndy*/
    `<div class="tchoice-h2">📅 ${L('היינט לערנען', 'Learn today')}</div>` +
    ch('chok', '📜', L('חק לישראל', "Chok L'Yisroel"), L('דער חק פון היינט — טעקסט און שיעור', "Today's Chok — text and shiur"), '#f6e7c8', 1) +
    /*ndy: daf chip moved up*/
    ch('c/torah', '🕯️', L('היינטיגע שיעורים', "Today's shiurim"), L('חק לישראל, גמרא און די נייסטע שיעורים אויף איין בלאט', 'Chok, Gemara and the newest shiurim on one page'), '#f1ead9', 1) + ndyChab(); /*ndych*/  // the ⚖️ דיין button floats on every Torah page already
}
view.addEventListener('click', (e) => { const b = e.target.closest('[data-tgo]'); if (b) go(b.dataset.tgo); });

// ---------- v114 (the user 8:28 PM): 🕯️ לוויות · 🚌 באסן · ☀️ זמנים און וועטער (data: levayos.json, buses.json, weather_zmanim.json, made in the refresh) ----------
const xJ = {}; async function xLoad(f) { const c = xJ[f]; if (c && Date.now() - c.at < 300e3) return c.j; try { const j = await (await fetch('/data/' + f + '?t=' + Math.floor(Date.now() / 300e3))).json(); xJ[f] = { j, at: Date.now() }; return j; } catch (e) { return c ? c.j : null; } }

// v214 (the user Nov 4 2:47 PM): front page TOP line — Yiddish (Hebrew) date + English date + short weather; tap → זמנים און וועטער
function todayLineText(w) {   // returns HTML (escaped parts); bdi keeps the English date whole in RTL
  let he = '';
  try { const p = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(new Date()); const dn = +((p.find((x) => x.type === 'day') || {}).value || 0); const mn = ((p.find((x) => x.type === 'month') || {}).value || '').replace('חשוון', 'חשון').replace('סיוון', 'סיון').replace(/^ב/, '');
    const o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], t = ['', 'י', 'כ', 'ל']; const G = (n) => { if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז'; const s = t[Math.floor(n / 10)] + o[n % 10]; return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳'; };
    he = dn ? G(dn) + ' ' + mn : ''; } catch (e) {}
  const en = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date());
  return [he ? `<b>${esc(he)}</b>` : '', `<bdi dir="ltr">${esc(en)}</bdi>`, w ? `<bdi dir="ltr">${w}</bdi>` : ''].filter(Boolean).join(' <i>·</i> ');
}
function wxShortOf(j) { const tw = (j && j.towns || []).find((x) => x.key === (j && j.default)) || (j && j.towns || [])[0]; const n = tw && tw.weather && tw.weather.now; if (!n) return ''; const td = new Date(); const ts = td.getFullYear() + '-' + String(td.getMonth() + 1).padStart(2, '0') + '-' + String(td.getDate()).padStart(2, '0'); const d = (tw.weather.days || []).find((x) => x.date === ts); return `${esc(n.icon || '')} ${Math.round(n.temp)}°${d ? ' <small>' + Math.round(d.hi) + '° / ' + Math.round(d.lo) + '°</small>' : ''}`; }
(function todayWx() {
  const fill = async () => { const el = document.getElementById('todayline'); if (!el) return; try { const w = wxShortOf(await xLoad('weather_zmanim.json')); if (w) el.innerHTML = todayLineText(w); } catch (e) {} };
  window.ShtetlTodayWx = fill; window.addEventListener('hashchange', () => setTimeout(fill, 300)); setTimeout(fill, 600); setInterval(fill, 600e3);
})();
// v217 (the user picked "Today screen" 2:43 PM Nov 4; Tab's suggestion F): one ⭐ היינט page — date, weather, the next zmanim (72-min R"T),
// Daf Yomi, top news, levayos and shiva today, quick links. Tap the date line on the front page to open it.
let dafCache = null;
async function dafToday() {
  const d = new Date().toLocaleDateString('en-CA'); if (dafCache && dafCache.d === d) return dafCache.t;
  try { const c = store.get('daf_today', null); if (c && c.d === d) { dafCache = c; return c.t; } } catch (e) {}
  try { const j = await (await fetch(`https://www.hebcal.com/hebcal?v=1&cfg=json&F=on&maj=off&min=off&mod=off&nx=off&ss=off&mf=off&c=off&s=off&start=${d}&end=${d}`)).json(); const it = (j.items || []).find((x) => x.category === 'dafyomi'); if (it) { dafCache = { d, t: { he: it.hebrew || it.title, en: it.title } }; store.set('daf_today', dafCache); return dafCache.t; } } catch (e) {}
  return null;
}
async function renderToday() {
  setHead(L('⭐ היינט', '⭐ Today'));
  const now = Date.now(); const td = new Date().toLocaleDateString('en-CA'); const tm = new Date(now + 864e5).toLocaleDateString('en-CA');
  const paint = (daf, lev, wx) => {
    if (route[0] !== 'today') return;
    const t = zt(); let zr = '';
    if (t) { const up = ZL.filter((z) => t[z[0]] && Date.parse(t[z[0]]) > now - 60e3).slice(0, 4); zr = up.map((z) => `<div class="tdz"><span>${L(z[1], z[2])}</span><b>${hm(t[z[0]])}</b></div>`).join('') || `<div class="tdz"><span>${L('ר"ת — 72 מינוט', 'Rabbeinu Tam — 72 min')}</span><b>${t.tzeit72min ? hm(t.tzeit72min) : ''}</b></div>`; }
    const news = (itemsFor('news') || []).filter((x) => !BANNED.test(x.T || '')).slice(0, 5);
    const levs = ((lev && lev.items) || []).filter((x) => x.levaya && (x.levaya.date === td || x.levaya.date === tm));
    const shiva = ((lev && lev.items) || []).filter((x) => x.shiva && (x.shiva.addr || x.shiva.hours) && (!x.shiva.until || x.shiva.until >= td));
    view.innerHTML = `<div class="tdy">
      <button class="tdy-date" data-tgo="zw">${todayLineText(wx)}</button>
      <div class="tdy-card"><div class="tdy-h"><b>☀️ ${L('זמנים', 'Zmanim')}</b><button data-tgo="zw">${L('אלע ›', 'All ›')}</button></div>${zr || `<p class="tdy-mute">${L('לאדט…', 'Loading…')}</p>`}</div>
      <div class="tdy-card"><div class="tdy-h"><b>📗 ${L('תורתך שעשועי', "Toras'cha Sha'ashu'ai")}</b><button data-tgo="s/toirascha">${L('אלע ›', 'All ›')}</button></div><div data-tshbox="1">${tshRows(1) || `<p class="tdy-mute">${L('א שיעור אויף יעדן דף', 'A shiur on each daf')}</p>`}</div></div>${(tshStyle(), setTimeout(tshFill, 0), '')/*shi1*/}
      <div class="tdy-card"><div class="tdy-h"><b>📰 ${L('נייעס', 'News')}</b><button data-tgo="${HUB_API.news ? 'b/news' : 'h/news'}">${L('מער ›', 'More ›')}</button></div>${news.map((x) => `<button class="tdy-n" data-tgo="${HUB_API.news ? 'b/news' : 'h/news'}">${esc(x.T)}</button>`).join('') || `<p class="tdy-mute">—</p>`}</div>
      <div class="tdy-card"><div class="tdy-h"><b>🕯️ ${L('לוויות היינט און מארגן', 'Levayos today & tomorrow')}</b><button data-tgo="lev">${L('אלע ›', 'All ›')}</button></div>${levs.slice(0, 6).map((x) => `<div class="tdy-l" dir="rtl">${esc(x.name)}${x.town ? ` · <small>${esc(lang === 'en' ? x.town_en || x.town : x.town)}</small>` : ''}</div>`).join('') || `<p class="tdy-mute">${L('קיין לוויות נישט געמעלדעט', 'None reported')}</p>`}${shiva.length ? `<button class="tdy-n" data-tgo="lev/nichum">🏠 ${L('ניחום אבלים', 'Nichum aveilim')}: ${shiva.length}</button>` : ''}</div>
      <div class="tdy-links"><button data-tgo="simchas">🎉 ${L('מזל טוב', 'Mazel Tov')}</button><button data-tgo="t">📅 ${L('יארצייטן · לוח', 'Yahrzeits · Luach')}</button><button data-tgo="nums">📞 ${L('נומערן', 'Numbers')}</button><button data-tgo="rec">🍲 ${L('קאכבוך', 'Recipes')}</button></div>
    </div>`;
  };
  let wx = ''; try { wx = wxShortOf(await xLoad('weather_zmanim.json')); } catch (e) {}
  paint(dafCache && dafCache.t, null, wx);
  const [daf, lev] = await Promise.all([null /*ndy*/, xLoad('levayos.json').catch(() => null), loadZmanim().catch(() => {}), getApi('news').catch(() => {})]);
  paint(daf, lev, wx);
}
const xBack = () => `<button class="nb-back" data-xgo=""><i>‹</i> ${L('צוריק', 'Back')}</button>`;
const xTel = (p) => p ? `<a class="xtel" href="tel:${esc(String(p).replace(/[^\d+]/g, ''))}" data-tel="${esc(p)}">📞 ${esc(p)}</a>` : '';
const LEV_TOWN_YI = { yerushalayim: 'ירושלים', jerusalem: 'ירושלים', 'bnei brak': 'בני ברק', 'boro park': 'בארא פארק', 'borough park': 'בארא פארק', williamsburg: 'וויליאמסבורג', monsey: 'מאנסי', 'kiryas joel': 'קרית יואל', 'kiryas yoel': 'קרית יואל', lakewood: 'לייקוואוד', flatbush: 'פלעטבוש', 'new square': 'סקווירא', 'spring valley': 'ספרינג וואלי', 'beit shemesh': 'בית שמש', 'beitar illit': 'ביתר עילית', 'modiin illit': 'מודיעין עילית', 'crown heights': 'קראון הייטס', 'far rockaway': 'פאר ראקעוועי', 'staten island': 'סטעטן איילענד', 'five towns': 'פייוו טאונס', passaic: 'פסעיק', monroe: 'מאנרא', airmont: 'עירמאנט', toronto: 'טאראנטא', montreal: 'מאנטרעאל', london: 'לאנדאן', antwerp: 'אנטווערפן', manchester: 'מאנטשעסטער', 'stamford hill': 'סטאמפארד היל', chicago: 'שיקאגא', baltimore: 'באלטימאר', cleveland: 'קליוולאנד', 'los angeles': 'לאס אנדזשעלעס', miami: 'מייאמי' };
let LEVA = ''; /*v336ar*/
function levTownYi(t) { const k = String(t || '').trim().toLowerCase(); return LEV_TOWN_YI[k] || t; }
async function renderLev() {
  // v178 (the user 6:33 PM): ניחום אבלים is its own section next to לוויות — shiva notices from our levayos sources + א בליק (ahblick_nichum.json)
  const tab = route[1] === 'nichum' ? 'nichum' : 'lev';
  setHead(tab === 'nichum' ? L('🏠 ניחום אבלים', '🏠 Nichum aveilim') : L('🕯️ לוויות', '🕯️ Levayos')); view.innerHTML = '<div class="xbox"><div class="skel"></div></div>';
  const [j, ab] = await Promise.all([xLoad('levayos.json'), xLoad('ahblick_nichum.json').catch(() => null)]); if (route[0] !== 'lev') return;
  const it = (j && j.items) || [];
  const row = (k, v) => v ? `<div class="xr"><span>${k}</span><b dir="rtl">${esc(v)}</b></div>` : '';
  const shivaTxt = (x) => x.shiva && (x.shiva.addr || x.shiva.hours) ? [x.shiva.addr ? '\u2066' + x.shiva.addr + '\u2069' : '', lang === 'en' ? x.shiva.town : levTownYi(x.shiva.town), x.shiva.hours, x.shiva.until ? L('ביז ', 'until ') + x.shiva.until : ''].filter(Boolean).join(' · ') : '';
  const abIt = ((ab && ab.items) || []).filter((x) => x && (x.niftar || x.name || x.T || x.t));
  const nich = it.filter((x) => shivaTxt(x));
  const nN = nich.length + abIt.length;
  const tabs = `<div class="levtabs"><button class="${tab === 'lev' ? 'on' : ''}" data-levtab="lev">🕯️ ${L('לוויות', 'Levayos')}${it.length ? ` <small>${it.length}</small>` : ''}</button><button class="${tab === 'nichum' ? 'on' : ''}" data-levtab="nichum">🏠 ${L('ניחום אבלים', 'Nichum aveilim')}${nN ? ` <small>${nN}</small>` : ''}</button></div>`;
  if (tab === 'nichum') {
    const abCard = (x) => { const nm = x.niftar || x.name || x.T || x.t; const ad = [x.addr || (x.shiva && x.shiva.addr) || '', x.shiva && x.shiva.town ? (lang === 'en' ? x.shiva.town : levTownYi(x.shiva.town)) : ''].filter(Boolean).join(', '); const hh = (x.shiva && x.shiva.hours) || x.hours || ''; const hr = typeof hh === 'object' ? [hh.shacharis ? L('שחרית ', 'Shacharis ') + hh.shacharis : '', hh.mincha ? L('מנחה ', 'Mincha ') + hh.mincha : '', hh.maariv ? L('מעריב ', 'Maariv ') + hh.maariv : '', hh.visit ? L('באזוכן ', 'Visiting ') + hh.visit : ''].filter(Boolean).join(' · ') : hh; const un = x.until || (x.shiva && x.shiva.until) || '';
      return `<div class="xcard lev"><div class="xn" dir="rtl">${esc(nm)}</div>${x.title || x.kehilla ? `<div class="xs" dir="rtl">${esc(x.title || x.kehilla)}</div>` : ''}${(x.aveilim || []).length ? row('👥 ' + L('אבלים', 'Aveilim'), x.aveilim.join(' · ')) : ''}${row('🏠 ' + L('שבעה', 'Shiva'), [ad ? '\u2066' + ad + '\u2069' : '', hr, un ? L('ביז ', 'until ') + un : ''].filter(Boolean).join(' · '))}${(x.x || x.text) ? `<p class="xp" dir="rtl">${esc(String(x.x || x.text).slice(0, 400))}</p>` : ''}<div class="xm">${esc((ab && ab.credit) || 'מקור: א בליק')}</div></div>`; };
    const levCard = (x) => `<div class="xcard lev"><div class="xn" dir="rtl">${esc(x.name)}</div>${x.title ? `<div class="xs" dir="rtl">${esc(x.title)}</div>` : ''}${row('🏠 ' + L('שבעה', 'Shiva'), shivaTxt(x))}<div class="xm">${L('מקור', 'Source')}: ${esc(x.source || '')}</div></div>`;
    view.innerHTML = `<div class="xbox">${tabs}${nN ? nich.map(levCard).join('') + abIt.map(abCard).join('') : `<p class="empty">${L('קיין נייע הודעות', 'No new notices')}</p>`}</div>`;
    return;
  }
  const lvT = (x) => (lang === 'en' ? (x.town_en || x.town) : x.town) || L('אנדערע', 'Other'); const lvN = {}; it.forEach((x) => { const t = lvT(x); lvN[t] = (lvN[t] || 0) + 1; }); if (LEVA && !lvN[LEVA]) LEVA = ''; const lvO = L('אנדערע', 'Other'); const lvK = Object.keys(lvN).sort((a, b) => (a === lvO) - (b === lvO) || lvN[b] - lvN[a]); const lvChips = lvK.length > 1 ? '<div class="chips simachips">' + `<button class="chip" data-leva=""${!LEVA ? ' aria-pressed="true"' : ''}>📍 ${L('אלע ערטער', 'All areas')} <b>${it.length}</b></button>` + lvK.map((t) => `<button class="chip" data-leva="${esc(t)}"${LEVA === t ? ' aria-pressed="true"' : ''}>${esc(t)} <b>${lvN[t]}</b></button>`).join('') + '</div>' : ''; const itS = LEVA ? it.filter((x) => lvT(x) === LEVA) : it; /*v336ar: town chips on levayos, only towns that have one*/
  view.innerHTML = `<div class="xbox">${tabs}${lvChips}${itS.length ? itS.map((x) => `<div class="xcard lev"><div class="xn" dir="rtl">${esc(x.name)}${x.age ? ` <small>(${esc(x.age)})</small>` : ''}</div>${x.title ? `<div class="xs" dir="rtl">${esc(x.title)}</div>` : ''}${x.town ? `<div class="xs">📍 ${esc(x.town)}</div>` : ''}
    ${row('🕯️ ' + L('לוויה', 'Levaya'), [x.levaya && x.levaya.date, x.levaya && x.levaya.time, x.levaya && x.levaya.place].filter(Boolean).join(' · '))}${row('⚱ ' + L('קבורה', 'Kevura'), typeof x.kevura === 'object' && x.kevura ? [x.kevura.date, x.kevura.time, x.kevura.place, x.kevura.addr].filter(Boolean).join(' · ') : x.kevura)}
    ${shivaTxt(x) ? row('🏠 ' + L('שבעה', 'Shiva'), shivaTxt(x)) : ''}
    ${x.summary ? `<p class="xp" dir="rtl">${esc(x.summary)}</p>` : ''}<div class="xm">${L('מקור', 'Source')}: ${esc(x.source || '')}</div></div>`).join('') : `<p class="empty">${L('יעצט נישטא קיין לוויות', 'No levayos right now')}</p>`}</div>`;
}
view.addEventListener('click', (e) => { const c = e.target.closest('[data-leva]'); if (!c || route[0] !== 'lev') return; LEVA = c.dataset.leva; renderLev(); }); /*v336ar*/
view.addEventListener('click', (e) => { const b = e.target.closest('[data-levtab]'); if (!b || route[0] !== 'lev') return; location.replace(b.dataset.levtab === 'nichum' ? '#/lev/nichum' : '#/lev'); });
let busFrom = store.get('busfrom', 'וויליאמסבורג'); let busTo = store.get('busto', ''); let busDay = '';
function busDayKey() { const d = new Date(); const w = d.getDay(); return w === 0 ? 'sun' : w === 4 ? 'thu' : w === 5 ? 'fri' : w === 6 ? 'motzei' : 'weekday'; }
async function renderBus() {
  setHead('🚌 טראנספארטאציע · Transportation'); /* v166 (the user 1:38 PM): renamed from באסן, Yiddish + English both */ if (!view.querySelector('.xbox')) view.innerHTML = '<div class="xbox"><div class="skel"></div></div>';
  const j = await xLoad('buses.json'); if (route[0] !== 'bus') return;
  const lines = (j && j.lines) || []; const DK = (j && j.day_keys) || {};
  const froms = [...new Set(lines.map((l) => l.from))]; if (!froms.includes(busFrom)) busFrom = froms[0] || '';
  const tos = [...new Set(lines.filter((l) => l.from === busFrom).map((l) => l.to))]; if (!tos.includes(busTo)) busTo = tos[0] || '';
  const day = busDay || busDayKey(); const today = new Date().toISOString().slice(0, 10);
  const ls = lines.filter((l) => l.from === busFrom && l.to === busTo);
  const nowHM = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()); // v166: New York clock (standard time since Nov 1), whatever the phone's zone
  const chips = (arr, cur, attr) => arr.map((v) => `<button class="chip${v === cur ? ' on' : ''}" data-${attr}="${esc(v)}">${esc(v)}</button>`).join('');
  const body = ls.map((l) => { const ts = (day === busDayKey() && l.dates && l.dates[today]) || (l.days && l.days[day]) || []; const nx = day === busDayKey() ? ts.find((t) => /^\d\d:\d\d$/.test(t.t) && t.t >= nowHM) : null;
    return `<div class="xcard"><div class="xn">${esc(l.op_yi || l.op)}${l.line ? ' · <small>' + esc(lang === 'yi' && l.line_yi ? l.line_yi : l.line) + '</small>' : ''}</div>${nx ? `<div class="xnext">${L('נעקסטע באס', 'Next bus')}: <b>${esc(nx.l)}</b></div>` : ''}
      <div class="xtimes">${ts.length ? ts.map((t) => `<span class="${nx && t === nx ? 'on' : (day === busDayKey() && /^\d\d:\d\d$/.test(t.t) && t.t < nowHM ? 'past' : '')}">${esc(t.l)}</span>`).join('') : `<i>${L('קיין באס נישט אין דעם טאג', 'No buses that day')}</i>`}</div>
      ${l.notes && l.notes.length ? `<p class="xp" dir="auto" style="white-space:pre-line">${esc((lang === 'yi' && l.notes_yi ? l.notes_yi : l.notes).join(' · '))}</p>` : ''}<div class="xm">${xTel(l.phone)} · ${L('מקור', 'Source')}: ${esc(l.op_yi || l.op)} · ${L('רופט אן אויב איר זענט נישט זיכער', 'Call if unsure')}</div></div>`; }).join('');
  view.innerHTML = `<div class="xbox"><div class="xl">${L('פון', 'From')}</div><div class="chips">${chips(froms, busFrom, 'bfrom')}</div><div class="xl">${L('קיין', 'To')}</div><div class="chips">${chips(tos, busTo, 'bto')}</div>
    <div class="chips">${['weekday', 'thu', 'fri', 'motzei', 'sun'].map((k) => `<button class="chip${k === day ? ' on' : ''}" data-bday="${k}">${esc(DK[k] || k)}</button>`).join('')}</div>${body || `<p class="empty">${L('קיין ליין נישט', 'No line')}</p>`}</div>`;
}
let zwTown = store.get('zwtown', '');
async function renderZW() {
  setHead(L('☀️ זמנים און וועטער', '☀️ Zmanim & weather')); if (!view.querySelector('.xbox')) view.innerHTML = '<div class="xbox"><div class="skel"></div></div>';
  const j = await xLoad('weather_zmanim.json'); if (route[0] !== 'zw') return;
  const towns = (j && j.towns) || []; const t = towns.find((x) => x.key === zwTown) || towns.find((x) => x.key === (j && j.default)) || towns[0];
  if (!t) { view.innerHTML = `<div class="xbox"><p class="empty">${L('נישט גרייט', 'Not ready')}</p></div>`; return; }
  const w = t.weather || {}; const n = w.now || {}; const nowHM = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()); // v166: New York clock (standard time since Nov 1), whatever the phone's zone
  const zs = t.zmanim || []; let pm = 0, prev = -1; const z24 = zs.map((z) => { const m = /^(\d+):(\d\d)/.exec(z.t || ''); if (!m) return ''; let mins = (+m[1] % 12) * 60 + +m[2] + pm; if (mins < prev) { pm += 720; mins += 720; } prev = mins; return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); }); const nxt = zs.find((z, n) => z24[n] && z24[n] >= nowHM); // the list is in day order: a smaller time means afternoon
  const sh = t.shabbos || {};
  view.innerHTML = `<div class="xbox"><div class="chips">${towns.map((x) => `<button class="chip${x === t ? ' on' : ''}" data-zwt="${x.key}">${esc(x.name)}</button>`).join('')}</div>
    <div class="xcard zw"><div class="zw-now"><span class="zw-i">${esc(n.icon || '')}</span><b>${n.temp != null ? esc(n.temp) + '°' : ''}</b><span dir="rtl">${esc(n.text || '')}</span></div>
      <div class="zw-days">${(w.days || []).map((d) => `<div><small>${esc(d.day)}</small><span>${esc(d.icon || '')}</span><b>${esc(d.hi)}° / ${esc(d.lo)}°</b>${d.rain ? `<small>☔ ${esc(d.rain)}%</small>` : ''}</div>`).join('')}</div></div>
    ${(t.alerts || []).map((a) => `<div class="zw-al ${esc(a.lvl)}" dir="rtl">${esc(a.icon || '')} ${esc(a.text)}</div>`).join('')}
    ${sh.candles && sh.candles.length ? `<div class="xcard"><div class="xn">🕯️ ${L('שבת', 'Shabbos')} ${esc(sh.parsha || '')}</div>${sh.candles.map((c) => `<div class="xr"><span>${L('ליכט צינדן', 'Candles')} ${esc(c.date ? L(['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'][new Date(c.date + 'T12:00').getDay()], new Date(c.date + 'T12:00').toDateString().slice(0, 10)) : '')}</span><b>${esc(c.t)}</b></div>`).join('')}${sh.havdalah ? `<div class="xr"><span>${L('הבדלה', 'Havdalah')}</span><b>${esc(sh.havdalah)}</b></div>` : ''}</div>` : ''}
    <div class="xcard"><div class="xn">⏰ ${L('זמנים היינט', "Today's zmanim")}</div>${zs.map((z) => `<div class="xr${z === nxt ? ' on' : ''}"><span>${esc(z.name)}</span><b>${esc(z.t)}</b></div>`).join('')}</div>
    <div class="xm">${esc(j.credit || '')}</div></div>`;
}
view.addEventListener('click', (e) => {
  const tl = e.target.closest('a[data-tel]'); if (tl) { if (!confirm(L('רופן ', 'Call ') + tl.dataset.tel + '?')) e.preventDefault(); return; }
  const f = e.target.closest('[data-bfrom]'); if (f) { busFrom = f.dataset.bfrom; store.set('busfrom', busFrom); busTo = ''; renderBus(); return; }
  const t = e.target.closest('[data-bto]'); if (t) { busTo = t.dataset.bto; store.set('busto', busTo); renderBus(); return; }
  const d = e.target.closest('[data-bday]'); if (d) { busDay = d.dataset.bday; renderBus(); return; }
  const z = e.target.closest('[data-zwt]'); if (z) { zwTown = z.dataset.zwt; store.set('zwtown', zwTown); renderZW(); return; }
  const x = e.target.closest('[data-xgo]'); if (x) { go(''); }
});

function renderHome() { // v5: four big boxes; everything else lives inside them as small tiles
  setHead('');
  if (lang === 'yi' && !data.listen && !loading.listen) getApi('listen').then(() => { if (!route[0]) renderHome(); });
  const kl = data.listen && data.listen.items && data.listen.items[0];
  const isNew = kl && kl.d > kmSeen;
  const big = (h) => { if (homeHide.has('hub:' + h[0])) return ''; const hs = lang === 'yi' && HUBSUB[h[0]] ? `<small class="hs">${HUBSUB[h[0]]}</small>` : ''; return `<button class="hubbox hb2" data-hub="${h[0]}"><span class="hi">${h[3]}</span><span class="ht"><b>${L(h[1], h[2])}</b>${hs}</span></button>`; };
  // v104 (the user 7:47 "the whole app should only have boxes … nothing on top … the cleanest, most simple app"): home = ONLY the boxes, נייעס first
  try { // v131 (B3): a gold date line under the gold wordmark — the day and the Hebrew date in letters
    const br = $('#brand'); let hd = $('#hdate'); if (br && !hd) { hd = document.createElement('small'); hd.id = 'hdate'; br.appendChild(hd); }
    if (hd) { const p = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(new Date()); const dn = +((p.find((x) => x.type === 'day') || {}).value || 0); let mn = ((p.find((x) => x.type === 'month') || {}).value || '').replace('חשוון', 'חשון').replace('סיוון', 'סיון').replace(/^ב/, '');
      const G = (n) => { const o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], t = ['', 'י', 'כ', 'ל']; if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז'; const w = t[Math.floor(n / 10)] + o[n % 10]; return w.length > 1 ? w.slice(0, -1) + '״' + w.slice(-1) : w + '׳'; };
      hd.textContent = lang === 'en' ? new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date()) : (HDAYS[new Date().getDay()] + (dn ? ' · ' + G(dn) + ' ' + mn : '')); }
  } catch (e) {}
  const ord = ['news', ...hubOrder.filter((k) => k !== 'sef' && k !== 'sid' && k !== 'news')]; // v-siddur (the user Nov 8): no extra תפילה box — it is inside 📖 תורה
  const frInst = window.SHTETL_FRIEND && !(matchMedia('(display-mode: standalone)').matches || navigator.standalone) ? `<button class="frinst" id="frinst">📲 ${L('דאונלאודן די אפ', 'Install the app')}</button>` : ''; // v135 (the user 11:24 PM): friends can install like him
  // v180 (the user Nov 2 10:09 + 10:14 PM "put in big, by the boxes … simple, friendly, much shorter"): one big banner among the boxes that opens the message box
  const fb = `<button class="fbban" data-fbopen="1"><span class="fb-ic" aria-hidden="true">💡${ofUnread().length ? '<i class="ofdot" aria-hidden="true"></i>' : ''}</span><b>${L('האט איר א געדאנק? שרייבט אונז! 😊', 'Have an idea? Write to us! 😊')}</b><span class="fb-btn">✍️ ${L('שרייבט אונז', 'Write to us')}</span></button>`; // v353: wired to the shtetele-ask worker
  const boxes = ord.filter((k) => !HUB_OFF.includes(k)).map((k) => HUBS.find((h) => h[0] === k)).filter(Boolean).map((h) => big(h)).filter(Boolean); boxes.unshift(fb); // v181 (the user Nov 2 11:01 PM "make it on top"): the ideas banner is the first thing on home
  view.innerHTML = frInst + `<button class="todayline" id="todayline" data-tgo="today">${todayLineText()}</button><div id="ofrepslot">${ofHomeCard()}</div><div class="hgrid">${boxes.join('')}</div><p class="ver">שטעטעלע v${APPV}</p>`; setTimeout(() => window.ShtetlTodayWx && window.ShtetlTodayWx(), 30); // v137 (the user 11:54 PM): the roundup box moved inside the נייעס page
}
view.addEventListener('click', (e) => { if (e.target.closest('[data-fbopen]')) { go('msg'); } });
view.addEventListener('click', (e) => { const h = e.target.closest('[data-hub]'); if (h && h.dataset.hub === 'map') { openMap(); return; } if (h && h.dataset.hub === 'st') { location.href = '/statuses/'; return; } if (h && h.dataset.hub === 'all') { location.href = '/all/'; return; } if (h) go(['lev', 'bus', 'zw'].includes(h.dataset.hub) ? h.dataset.hub : h.dataset.hub === 'mus' ? 'm' : h.dataset.hub === 'more' ? 't' : h.dataset.hub === 'nums' ? 'nums' : h.dataset.hub === 'sef' ? 'sef' : h.dataset.hub === 'tor' ? 'torah' : h.dataset.hub === 'sim' ? 'simchas' : h.dataset.hub === 'sid' ? 'siddur' : h.dataset.hub === 'rec' ? 'rec' : h.dataset.hub === 'know' ? 'know' : h.dataset.hub === 'arb' ? 'arb' /*v254arb*/ : (HUB_API[h.dataset.hub] ? 'b/' : 'h/') + h.dataset.hub); });
view.addEventListener('click', (e) => {
  const b = e.target.closest('[data-box]'); if (b) { openBox(b.dataset.box); return; }
  if (e.target.closest('#kmplay') || e.target.closest('#kmplay2')) { playKM(); return; }
});


const APPV = 398;
// ---------- v142 (the user 1:13 AM Nov 2): ווידעאס = all Jewish videos (Kol Mevaser + Jewish YouTube channels + sites + music videos), by kind — data/videos.json (videos_make.py, every half hour; every picture vision-checked) ----------
const VTABS = [['ppl', '👤', 'לויט מענטשן', 'By person'], ['news', '📰', 'נייעס', 'News'], ['mus', '🎵', 'מוזיק', 'Music'], ['sim', '🎉', 'שמחות', 'Simchas'], ['shiur', '📖', 'שיעורים', 'Shiurim'], ['int', '🏛️', 'אינטערעסאנט', 'Interesting']];
let VD = null; let VDat = 0; let vdList = [];
function vdLoad(force) {
  if (VD && !force && Date.now() - VDat < 300e3) return Promise.resolve(VD);
  return fetch('/data/videos.json?t=' + Math.floor(Date.now() / 300e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.cats) { VD = j; VDat = Date.now(); } return VD; }).catch(() => VD);
}
function vdItems(cat) { return ((VD && VD.cats && VD.cats[cat]) || []).filter((x) => x && x.t && !BANNED.test(x.t) && !(x.v && badYT.has(x.v))); }
function vdCard(x, n) {
  const pic = showImg && x.im ? `<img loading="lazy" decoding="async" alt="" src="${esc(x.im)}" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'🎬'}))">` : '<i>🎬</i>';
  return `<button class="vdc" data-vdi="${n}"><span class="vdc-p">${pic}<span class="nc-pl">▶</span></span><span class="vdc-t"><b dir="auto">${esc(x.t)}</b><small>${esc(x.sn || x.en || '')} · ${esc(ago(x.d))}</small></span></button>`;
}
async function renderVideos(tab) {
  setHead(L('🎬 ווידיאוס', '🎬 Videos'));
  const chips = `<div class="vd-tabs">${VTABS.map((t) => `<button class="vd-tab${t[0] === tab ? ' on' : ''}" data-vdtab="${t[0]}">${t[1]} ${L(t[2], t[3])}</button>`).join('')}</div>`;
  if (!VD) view.innerHTML = `<div class="vdx">${chips}<div class="skel"></div><div class="skel"></div></div>`;
  if (tab !== 'ppl') await vdLoad();
  if (route[0] !== 'b' || route[1] !== 'vid' || (route[2] || 'ppl') !== tab) return;
  if (tab === 'ppl') return renderVPeople(chips);
  vdList = vdItems(tab);
  const T = VTABS.find((t) => t[0] === tab) || VTABS[0];
  const body = vdList.length ? `<div class="vd-grid">${vdList.map(vdCard).join('')}</div>` : `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>`;
  const extra = tab === 'int' ? `<button class="vd-old" data-vdold="1">🎙️ ${L('אלע שמועסן און שאוס (אינטערעסאנט)', 'All talks & shows (Interesting)')} ›</button>` : '';
  view.innerHTML = `<div class="vdx">${chips}<div class="vd-h">${T[1]} ${L(T[2], T[3])} <small>${vdList.length}</small></div>${extra}${body}<p class="vd-cr">${L('קול מבשר · אידישע יוטוב קאנאלן · אידישע וועבסייטס · שפילט אין די אפ', 'Kol Mevaser · Jewish YouTube channels · Jewish sites · plays in the app')}</p></div>`;
}
view.addEventListener('click', (e) => {
  if (!(route[0] === 'b' && route[1] === 'vid')) return;
  const t = e.target.closest('[data-vdtab]'); if (t) { e.preventDefault(); go('b/vid' + (t.dataset.vdtab === 'ppl' ? '' : '/' + t.dataset.vdtab)); return; }
  if (e.target.closest('[data-vdold]')) { go('b/int'); return; }
  const c = e.target.closest('[data-vdi]'); if (!c) return; e.preventDefault(); e.stopPropagation();
  const x = vdList[+c.dataset.vdi]; if (!x) return;
  const vq = vdList.slice(+c.dataset.vdi + 1).filter((y) => y && (y.vu || y.v)).map((y) => (y.vu ? { s: y.s, t: y.t, T: y.t, vu: y.vu, im: y.im } : { s: y.s, t: y.t, T: y.t, v: y.v, im: y.im })); /*v252n*/
  if (x.vu) playVideo({ s: x.s, t: x.t, T: x.t, vu: x.vu, im: x.im }, vq); else playVideo({ s: x.s, t: x.t, T: x.t, v: x.v, im: x.im }, vq);
}, true);
// ---------- v144 (the user 7:28 AM Nov 2 "much more videos … all Jewish, Yiddish videos … make it per guy, his old videos too"): ווידעאס לויט מענטשן ----------
// data: /data/vp/index.json (the people, small) + /data/vp/p/<k>.json (one person's whole channel, fetched only when opened) — made once a day by videos_people_make.py
// pictures: only thumbnails the vision check answered a plain NO (it.p); everything else is a drawn title card. Plays only through YouTube's official nocookie embed.
let VP = null; let VPat = 0; let vpCat = store.get('vpcat', 'all'); let vpLg = store.get('vplg', ''); /* v153 (the user 8:54 AM): Yiddish ⇄ English videos both reachable from either app language */ let vpQ = ''; const VPC = {}; let vpCur = null; let vpShow = 60; let vpPQ = '';
const VPMUS = ['mus', 'chz']; // v166: what counts as 🎵 music on the Videos page
function vpLoad() { if (VP && Date.now() - VPat < 30 * 60e3) return Promise.resolve(VP); return fetch('/data/vp/index.json?h=' + Math.floor(Date.now() / 36e5)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.people) { VP = j; VPat = Date.now(); } return VP; }).catch(() => VP); }
function vpPerson(k) { if (VPC[k]) return Promise.resolve(VPC[k]); return Promise.all([fetch('/data/vp/p/' + encodeURIComponent(k) + '.json?h=' + Math.floor(Date.now() / 36e5)).then((r) => (r.ok ? r.json() : null)), fetch('/data/vp/a/' + encodeURIComponent(k) + '.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)]).then(([j, o]) => { if (j && o && o.items) { const have = new Set((j.items || []).map((x) => x.v)); j.items = (j.items || []).concat(o.items.filter((x) => !have.has(x.v))).sort((x, y) => y.d - x.d); } if (j && j.items) { j.items = j.items.filter((x) => x && x.t && !BANNED.test(x.t) && !badYT.has(x.v)); VPC[k] = j; } return VPC[k] || null; }).catch(() => null); }
const vpName = (p) => (lang === 'en' ? (p.en || p.n) : (p.n || p.en));
const vpCatOf = (c) => ((VP && VP.cats) || []).find((x) => x[0] === c) || ['', '🎬', '', ''];
function vpPeopleHTML() {
  const q = norm(vpQ || '').trim();
  const lg = vpLg || (lang === 'en' ? 'en' : 'yi');
  const list = ((VP && VP.people) || []).filter((p) => (vpCat === 'all' || p.c === vpCat || (vpCat === 'music' && VPMUS.includes(p.c))) && (lg === 'all' || (p.lang || 'yi') === lg) && (!q || QH(p.n + ' ' + p.en, q)));
  const FEAT = ['p_ezra', 'p_zionce']; const feat = (!q && (vpCat === 'all' || vpCat === 'trv')) ? FEAT.map((k) => ((VP && VP.people) || []).find((p) => p.k === k)).filter(Boolean) : [];
  const featH = feat.length ? `<div class="vp-feat"><div class="sech">🌍 ${L('רייזעס ארום די וועלט', 'Travels around the world')}</div>${feat.map((p) => `<button class="vpp vpp-f" data-vpk="${esc(p.k)}"><span class="vpp-p">${showImg && p.pv ? `<img loading="lazy" decoding="async" alt="" src="https://i.ytimg.com/vi/${esc(p.pv)}/mqdefault.jpg">` : '<i>✈️</i>'}</span><span class="vpp-t"><b dir="auto">${esc(vpName(p))}</b><small>${p.cnt} ${L('ווידעאס', 'videos')}</small></span><span class="vpp-a">‹</span></button>`).join('')}</div>` : '';
  return featH + (list.length ? list.map((p) => { const c = vpCatOf(p.c); const pic = showImg && p.pv ? `<img loading="lazy" decoding="async" alt="" src="https://i.ytimg.com/vi/${esc(p.pv)}/mqdefault.jpg" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'${c[1]}'}))">` : `<i>${c[1]}</i>`;
    if (p.sp) { const sp = showImg && p.im ? `<img loading="lazy" decoding="async" alt="" src="${esc(p.im)}" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'🟢'}))">` : '<i>🟢</i>'; return `<button class="vpp" data-vpk="${esc(p.k)}"><span class="vpp-p">${sp}</span><span class="vpp-t"><b dir="auto">${esc(vpName(p))}</b><small>🟢 ${L('ספאטיפיי פאדקאסט', 'Spotify podcast')}</small></span><span class="vpp-a">‹</span></button>`; } // v158: Spotify shows (official embed)
    return `<button class="vpp" data-vpk="${esc(p.k)}"><span class="vpp-p">${pic}</span><span class="vpp-t"><b dir="auto">${esc(vpName(p))}</b><small>${p.cnt} ${p.c === 'pcs' ? L('פרקים', 'episodes') : L('ווידיאוס', 'videos')} · ${esc(L(c[2], c[3]))}</small></span><span class="vpp-a">‹</span></button>`; }).join('') : `<p class="empty">${L('קיינער נישט געפונען', 'Nobody found')}</p>`);
}
let vpChips = '';
async function renderVPeople(chips) {
  vpChips = chips;
  if (!VP) view.innerHTML = `<div class="vdx">${chips}<div class="skel"></div><div class="skel"></div></div>`;
  await vpLoad(); if (!(route[0] === 'b' && route[1] === 'vid' && (route[2] || 'ppl') === 'ppl')) return;
  if (!VP) { view.innerHTML = `<div class="vdx">${chips}<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p></div>`; return; }
  const cats = [['all', '🎬', 'אלע', 'All'], ...(VP.cats || []).filter((c) => VP.people.some((p) => p.c === c[0]))];
  // v166 (the user 12:58 PM "I don't see that"): the whole count big at the top, a count on every language tab, and 🎵 music first and easy to find
  const fmt = (n) => (n || 0).toLocaleString('en-US'); const vsum = (ps) => ps.reduce((s, p) => s + (p.cnt || 0), 0);
  const lgNow = vpLg || (lang === 'en' ? 'en' : 'yi'); const inLg = (p) => lgNow === 'all' || (p.lang || 'yi') === lgNow;
  const musAll = VP.people.filter((p) => VPMUS.includes(p.c)); const musLg = musAll.filter(inLg);
  view.innerHTML = `<div class="vdx vpx">${chips}<div class="vp-total"><b>${fmt(VP.total)}</b> ${L('ווידעאס', 'videos')} · <b>${fmt(VP.people.length)}</b> ${L('קאנאלן', 'channels')}</div>
    <button class="vp-mus${vpCat === 'music' ? ' on' : ''}" data-vpcat="music"><i>🎵</i><span><b>${L('מוזיק ווידעאס', 'Music videos')}</b><small>${fmt(vsum(musAll))} ${L('ווידעאס', 'videos')} · ${fmt(musAll.length)} ${L('זינגער, באנדס, כארן, חזנים', 'singers, bands, choirs, chazonim')}</small></span></button>
    <div class="vd-tabs vp-lgs">${[['yi', 'אידיש'], ['en', 'English'], ['he', 'עברית'], ['all', L('אלע', 'All')]].filter((g) => g[0] !== 'he' || VP.people.some((p) => p.lang === 'he')).map((g) => { const ps = g[0] === 'all' ? VP.people : VP.people.filter((p) => (p.lang || 'yi') === g[0]); return `<button class="vd-tab${g[0] === lgNow ? ' on' : ''}" data-vplg="${g[0]}">${g[1]} <small>${fmt(vsum(ps))} ${L('ווידעאס', 'videos')} · ${ps.length}</small></button>`; }).join('')}</div>
    <div class="vd-tabs vp-cats">${[['music', '🎵', 'מוזיק', 'Music'], ...cats].map((c) => { const ps = c[0] === 'all' ? VP.people.filter(inLg) : c[0] === 'music' ? musLg : VP.people.filter((p) => p.c === c[0] && inLg(p)); return `<button class="vd-tab${c[0] === vpCat ? ' on' : ''}${c[0] === 'music' ? ' vp-mtab' : ''}" data-vpcat="${c[0]}">${c[1]} ${L(c[2], c[3])} <small>${c[0] === 'spt' ? ps.length : fmt(vsum(ps))}</small></button>`; }).join('')}</div>
    <div class="vd-h">👤 ${L('ווידיאוס לויט מענטשן', 'Videos by person')} <small>${fmt(VP.people.length)} ${L('קאנאלן', 'channels')}</small></div>
    <input id="vpq" class="vp-q" type="search" dir="auto" placeholder="🔍 ${L('זוכט א נאמען', 'Search a name')}" value="${esc(vpQ)}" autocomplete="off">
    <div id="vplist" class="vp-list">${vpPeopleHTML()}</div><p class="vd-cr">${L('יעדער זיין אייגענע קאנאל · אלטע ווידיאוס אויך · שפילט אין די אפ', 'Each one his own channel · old videos too · plays in the app')}</p></div>`;
}
function vpItemsShown() { const q = norm(vpPQ || '').trim(); return (vpCur ? vpCur.items : []).filter((x) => !q || QH(x.t, q)); }
function vpCard(x, n) { const pic = showImg && x.p && !x.vu ? `<img loading="lazy" decoding="async" alt="" src="https://i.ytimg.com/vi/${esc(x.v)}/mqdefault.jpg" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'🎬'}))">` : `<i>${x.a ? '🎧' : x.vu ? '📺' : '🎬'}</i>`;
  return `<button class="vdc" data-vpi="${n}"><span class="vdc-p">${pic}<span class="nc-pl">▶</span>${x.len ? `<span class="vp-len">${mmss(x.len)}</span>` : ''}</span><span class="vdc-t"><b dir="auto">${esc(x.t)}</b>${x.d ? `<small>${esc(ago(x.d))}</small>` : ''}</span></button>`; }
function vpGridHTML() { const all = vpItemsShown(); return `<div class="vd-grid">${all.slice(0, vpShow).map(vpCard).join('')}</div>` + (all.length > vpShow ? `<button class="vp-more" data-vpmore="1">${L('מער ווידיאוס', 'More videos')} (${all.length - vpShow}) ▾</button>` : ''); }
function vpVid(x) { return x.vu ? { s: 'y24v', t: x.t, T: x.t, vu: x.vu } : { s: '', t: x.t, T: x.t, v: x.v, im: x.p ? 'https://i.ytimg.com/vi/' + x.v + '/mqdefault.jpg' : '' }; } /*v262 person page: the rest of this person's list is the auto-next queue*/
function vpOpen(x) { if (!x) return; const L0 = vpItemsShown(); const n0 = L0.indexOf(x); const rest = n0 >= 0 ? L0.slice(n0 + 1) : []; if (x.a) { playAudio({ s: '', t: x.t, T: x.t, a: x.a }, undefined, rest.filter((y) => y && y.a).map((y) => ({ s: '', t: y.t, T: y.t, a: y.a }))); return; } playVideo(vpVid(x), rest.filter((y) => y && !y.a && (y.v || y.vu)).map(vpVid)); } /*v262*/
async function renderVPerson(k) {
  setHead(L('🎬 ווידיאוס', '🎬 Videos'));
  const back = `<button class="nb-back" data-vpback="1"><i>‹</i> ${L('אלע מענטשן', 'All people')}</button>`;
  if (!vpCur || vpCur.k !== k) { vpShow = 60; vpPQ = ''; view.innerHTML = `<div class="vdx">${back}<div class="skel"></div><div class="skel"></div></div>`; }
  const [, j] = await Promise.all([vpLoad(), vpPerson(k)]); if (!(route[0] === 'b' && route[1] === 'vid' && route[2] === 'p' && decodeURIComponent(route[3] || '') === k)) return;
  if (!j) { view.innerHTML = `<div class="vdx">${back}<p class="empty">${L('נישט געקענט עפענען — פרובירט נאכאמאל', "Couldn't open — try again")}</p></div>`; return; }
  vpCur = j; const c = vpCatOf(j.c);
  if (j.sp && /^[A-Za-z0-9]{22}$/.test(j.sp)) { // v158: a Spotify show = Spotify's own official embed (its episode list + player), nothing copied
    view.innerHTML = `<div class="vdx vpx">${back}<div class="vp-head"><b dir="auto">${esc(vpName(j))}</b><small>🟢 ${L('ספאטיפיי פאדקאסט', 'Spotify podcast')}</small></div><iframe class="vp-sp" src="https://open.spotify.com/embed/show/${j.sp}?utm_source=generator" width="100%" height="560" frameborder="0" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Spotify"></iframe></div>`;
    return;
  }
  view.innerHTML = `<div class="vdx vpx">${back}<div class="vp-head"><b dir="auto">${esc(vpName(j))}</b><small>${c[1]} ${esc(L(c[2], c[3]))} · ${j.items.length} ${L('ווידעאס', 'videos')}</small><button class="vp-play" data-vpi="0">▶ ${L('שפילט די נייסטע', 'Play the newest')}</button></div>
    ${j.items.length > 40 ? `<input id="vppq" class="vp-q" type="search" dir="auto" placeholder="🔍 ${L('זוכט ביי אים', 'Search his videos')}" value="${esc(vpPQ)}" autocomplete="off">` : ''}<div id="vpgrid">${vpGridHTML()}</div></div>`;
}
view.addEventListener('input', (e) => {
  if (e.target.id === 'vpq') { vpQ = e.target.value; const l = document.getElementById('vplist'); if (l) l.innerHTML = vpPeopleHTML(); }
  if (e.target.id === 'vppq') { vpPQ = e.target.value; vpShow = 60; const g = document.getElementById('vpgrid'); if (g) g.innerHTML = vpGridHTML(); }
});
view.addEventListener('click', (e) => {
  if (!(route[0] === 'b' && route[1] === 'vid')) return;
  const lgb = e.target.closest('[data-vplg]'); if (lgb) { e.preventDefault(); e.stopPropagation(); vpLg = lgb.dataset.vplg; store.set('vplg', vpLg); const sy = window.scrollY; renderVPeople(vpChips).then(() => window.scrollTo(0, sy)); return; } // v166: re-draw so every count follows the language
  const ct = e.target.closest('[data-vpcat]'); if (ct) { e.preventDefault(); e.stopPropagation(); vpCat = ct.dataset.vpcat; store.set('vpcat', vpCat); document.querySelectorAll('[data-vpcat]').forEach((b) => b.classList.toggle('on', b.dataset.vpcat === vpCat)); const l = document.getElementById('vplist'); if (l) l.innerHTML = vpPeopleHTML(); return; }
  const pk = e.target.closest('[data-vpk]'); if (pk) { e.preventDefault(); e.stopPropagation(); go('b/vid/p/' + encodeURIComponent(pk.dataset.vpk)); return; }
  if (e.target.closest('[data-vpback]')) { e.preventDefault(); e.stopPropagation(); if (history.length > 1 && navs) history.back(); else go('b/vid'); return; }
  if (e.target.closest('[data-vpmore]')) { e.preventDefault(); e.stopPropagation(); vpShow += 60; const g = document.getElementById('vpgrid'); if (g) g.innerHTML = vpGridHTML(); return; }
  const vi = e.target.closest('[data-vpi]'); if (vi && vpCur) { e.preventDefault(); e.stopPropagation(); const L0 = vpItemsShown(); const n0 = +vi.dataset.vpi; const x = L0[n0]; if (x) { navSet(L0, n0, vpOpen); vpOpen(x); } }
}, true);
// ---------- v142 (the user 1:22 AM): "אלע נייעס" — every news item from all our sources in ONE list by time (roundup, Kol Mevaser written + voice + clips, stations, news videos), newest first, with its source ----------
async function nbAllList0(D) {
  await Promise.all([ruLoad(), kmTxLoad(), vdLoad()]);
  const out = [];
  ((RU && RU.items_yi) || []).forEach((b) => { if (b && b.t && !BANNED.test(b.t)) out.push({ T: ruHead(b), sum: b.t, d: Date.parse(b.d || RU.updated) || 0, _k: 'ru', _src: L('נייעס איבערבליק', 'News Roundup') + (b.s && b.s.length ? ' · ' + b.s.slice(0, 2).join(', ') : '') }); });
  ((kmTx && kmTx.items) || []).slice(0, 30).forEach((x) => { if (x && x.t && !BANNED.test(x.t)) out.push({ T: x.t, d: +x.d || Date.parse(x.d) || 0, _k: 'kmt', _src: 'קול מבשר · ' + L('געשריבן', 'written') }); });
  (D.bul || []).forEach((x) => out.push({ ...x, _src: 'קול מבשר · ' + L('בולעטין', 'bulletin') }));
  (D.hear || []).forEach((x) => out.push({ ...x, _src: (SRC(x.s).y || SRC(x.s).n) ? srcName(x.s) : 'קול מבשר' }));
  (D.read || []).forEach((x) => out.push({ ...x, _src: ((k) => (SRC(k).y || SRC(k).n) ? srcName(k) : '')(String(x.s || '').replace(/^tr_/, '')) || (/[\u0590-\u05ff]/.test(x.sn || '') ? x.sn : '') || L('נייעס', 'News') }));
  vdItems('news').forEach((x) => out.push({ T: x.t, d: x.d, _k: 'vid2', v: x.v, vu: x.vu, im: x.im, s: x.s, _src: (x.sn || x.en || '') + ' · ' + L('ווידעא', 'video') }));
  const now = Date.now() + 10 * 60e3;
  return nbDedupe(out.filter((x) => x.T && x.d && x.d < now).sort((a, b) => (b.d || 0) - (a.d || 0))).slice(0, 160);
}
const NBALLIC = { ru: '🗞️', kmt: '📰', bul: '🔊', aud: '🎧', vid: '🎬', vid2: '🎬', read: '📝' };
function nbAllHTML(list) { list.forEach((i) => yItem(i)); return `<div class="nb-all">${list.map((i, n) => `<button class="nu na" data-ni="${n}"><span class="nu-p">${nbPic(i)}</span><small dir="ltr">${hhm(i.d)}</small><b dir="rtl">${NBALLIC[i._k] || '📝'} ${esc(String(i.T).replace(/^🔊\s*/, ''))}</b><i class="na-s">${L('מקור', 'Source')}: ${esc(i._src || '')}</i></button>`).join('')}</div>`; }
// ---------- v135 (the user 11:07 + 11:09 PM): "נייעס איבערבליק" — every half hour one box with all stations' news, Yiddish main + English toggle, one story once (all its sources), checked pictures only ----------
let RU = null; let ruLang = store.get('rulang', lang === 'en' ? 'en' : 'yi'); let ruAll = false;
const RUCAT = { world: ['וועלט · אמעריקע', 'World · US'], israel: ['ארץ ישראל', 'Israel'], jewish: ['אידישע וועלט', 'Jewish world'], ny: ['ניו יארק · לאקאל', 'New York · local'] };
function ruTime(iso) { try { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date(iso)); } catch (e) { return ''; } }
function ruDay(iso) { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(iso ? new Date(iso) : new Date()); } catch (e) { return ''; } }
function ruLoad(force) {
  if (RU && !force && Date.now() - RU._t < 120e3) return Promise.resolve(RU);
  return fetch('/data/roundup.json?t=' + Math.floor(Date.now() / 60e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && (j.items_yi || j.items_en)) { j._t = Date.now(); RU = j; } return RU; }).catch(() => RU);
}
function ruHead(b) { if (b.h) return yfix(b.h); const m = yfix(String(b.t || '').split(/(?<=[.!?])\s/)[0]); return cutW(m, 70); } // v180: our own spelling pass, and no word cut in half
function firstLine(t, head) { // v149 (the user 8:38 AM): under every headline ONE short opening sentence, like the Yiddish24 site
  let x = String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); if (!x) return '';
  const h = String(head || '').replace(/\s+/g, ' ').trim(); if (h && x.startsWith(h)) x = x.slice(h.length).replace(/^[\s:.\-–—]+/, '');
  const m = x.match(/^(.{25,}?[.!?։׃])(\s|$)/); let f = m ? m[1] : x;
  if (f.length > 130) { f = f.slice(0, 125); f = f.slice(0, Math.max(f.lastIndexOf(' '), 80)) + '…'; }
  return f.length >= 12 && f !== h ? f : '';
}
function ruList(r, lim) { // v142 (the user 1:10 AM "set it up the same way like Kol Mevaser, like a bulletin"): short numbered headlines, each with its time; tap = its sentences
  const en = ruLang === 'en'; const arr = ((en ? r.items_en : r.items_yi) || []).filter((b) => b && b.t && !(typeof BANNED !== 'undefined' && BANNED.test(b.t)));
  return arr.slice(0, lim || arr.length).map((b, n) => {
    const src = (b.s || []).join(', '); const cat = RUCAT[b.c] ? RUCAT[b.c][en ? 1 : 0] : '';
    const thS0 = b.img && showImg ? b.img : (showImg ? picFor((b.h || '') + ' ' + b.t) : '');
    const pic = showImg ? picImg(thS0, RUCAT[b.c] ? b.c : 'news', '', 'ru-im', topicPhoto((b.h || '') + ' ' + (b.t || ''))) : ''; // v149: opened = the same picture as the line (real, matched or the drawn tile)
    const acts = [b.ref ? `<button class="ru-a" data-ruref="${esc(b.ref)}">📰 ${en ? 'Read more' : 'לייענט מער'}</button>` : '', b.video ? `<button class="ru-a" data-ruvid="${esc(b.video)}" data-rut="${esc(b.t.slice(0, 80))}">▶ ${en ? 'Video' : 'ווידעא'}</button>` : '', b.km ? `<button class="ru-a" data-rukm="1">🎧 ${en ? 'Hear the bulletin' : 'הערט דעם בולעטין'}</button>` : '', en && lang === 'en' && b.ref && storyAudio[b.ref] && storyAudio[b.ref].en ? `<button class="ru-a" data-ruen="${esc(b.ref)}" data-rut="${esc((b.h || b.t || '').slice(0, 120))}">🎧 Listen</button>` : ''].join('');
    const tm = ruTime(b.d || r.updated);
    const thS = b.img && showImg ? b.img : (showImg ? picFor((b.h || '') + ' ' + b.t) : ''); // v147: every item with a picture
    return `<li class="ru-b ru-k"><details><summary>${picImg(thS, RUCAT[b.c] ? b.c : 'news', '', 'ru-th', topicPhoto((b.h || '') + ' ' + (b.t || '')))}<span class="ru-n">${n + 1}</span><b dir="${en ? 'ltr' : 'rtl'}">${esc(ruHead(b))}</b>${((fl) => fl ? `<small class="ru-fl" dir="${en ? 'ltr' : 'rtl'}">${esc(fl)}</small>` : '')(firstLine(yfix(b.t), ruHead(b)))}${tm ? `<bdi class="ru-tm" dir="ltr">${esc(tm)}</bdi>` : ''}</summary><div class="ru-body">${cat ? `<span class="ru-c">${esc(cat)}</span>` : ''}<p dir="${en ? 'ltr' : 'rtl'}">${esc(yfix(b.t))}</p>${pic}${src ? `<small class="ru-s">${en ? 'Source' : 'מקור'}: ${(b.s || []).map((s) => `<bdi>${esc(s)}</bdi>`).join(' · ')}</small>` : ''}${acts ? `<span class="ru-acts">${acts}</span>` : ''}</div></details></li>`;
  }).join('');
}
let RUA = null; // v142: the spoken bulletin of this roundup (data/roundup_audio.json — a man's voice reading our own Yiddish); no audio = no button
function ruaLoad() { return fetch('/data/roundup_audio.json?t=' + Math.floor(Date.now() / 60e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { RUA = j && j.u ? j : null; return RUA; }).catch(() => RUA); }
function ruaOk() { return !!(RU && RUA && RUA.u && RUA.lang === 'en' && ruLang === 'en'); } // v176 (audit): no version match needed — the last good English readout plays until the new one is made (it is made before publish now) // v175 (the user 4:39 PM): NO generated Yiddish speech — only the English readout (two male anchors), only on the English roundup
function ruaBtn() { return ruaOk() ? `<button class="ru-hear" data-ruhear="1">🎧 Listen${RUA.dur ? ` <small>${mmss(RUA.dur)}</small>` : ''}</button>` : ''; }
function ruHear() { if (!ruaOk()) return; playAudio({ s: 'ru', k: 1, t: 'News roundup · ' + ruTime(RUA.for || RU.updated), a: RUA.u }, -1); try { $('#asrc').textContent = 'Shtetl · News roundup'; } catch (e) {} }
function ruRender() {
  const box = document.getElementById('rubox'); if (!box) return;
  const r = RU; const en = ruLang === 'en';
  const tg = `<span class="ru-tg" role="group"><button data-rulang="yi" class="${en ? '' : 'on'}">אידיש</button><button data-rulang="en" class="${en ? 'on' : ''}">English</button></span>`;
  const head = `<div class="ru-h"><b>${en ? 'News Roundup' : 'נייעס איבערבליק'}</b>${tg}</div>`;
  if (!r) { box.innerHTML = head + `<p class="ru-empty">${en ? 'Loading…' : 'לאדט…'}</p>`; return; }
  const n = ((en ? r.items_en : r.items_yi) || []).length; const lim = 0; // v142: a bulletin shows every headline (short), tap opens
  const today = ruDay(); const earlier = (r.rounds || []).filter((x) => x && x.updated && x.updated !== r.updated && ruDay(x.updated) === today);
  box.innerHTML = head + `<div class="ru-when" dir="${en ? 'ltr' : 'rtl'}">🕒 <bdi dir="ltr">${esc(ruTime(r.updated))}</bdi> · ${en ? 'all stations, the last ' + (r.window_min || 60) + ' min' : 'פון אלע סטעישנס, די לעצטע ' + (r.window_min || 60) + ' מינוט'}</div><div class="ru-hw" id="ruhw">${ruaBtn()}</div>`
    + `<ul class="ru-l" dir="${en ? 'ltr' : 'rtl'}">${ruList(r, lim)}</ul>`
    + (!ruAll && n > 5 ? `<button class="ru-more" data-rumore="1">${en ? 'Show all ' + n : 'ווייזט אלע ' + n}</button>` : '')
    + (earlier.length ? `<div class="ru-e"><div class="ru-eh">${en ? 'Earlier today' : 'פריער היינט'}</div>${earlier.map((x) => `<details dir="${en ? 'ltr' : 'rtl'}"><summary>🕒 <bdi dir="ltr">${esc(ruTime(x.updated))}</bdi> · ${((en ? x.items_en : x.items_yi) || []).length} ${en ? 'items' : 'נייעס'}</summary><ul class="ru-l">${ruList(x)}</ul></details>`).join('')}</div>` : '')
    + `<p class="ru-cr" dir="${en ? 'ltr' : 'rtl'}">${en ? 'In our own words, from the sources listed · every half hour' : 'אין אונזערע אייגענע ווערטער · לויט די מקורות · יעדע האלבע שעה'}</p>`;
}
function ruBadge() { const r = RU; if (!r) return ''; const n = ((ruLang === 'en' ? r.items_en : r.items_yi) || []).length; const t = ruTime(r.updated); return (n ? n + ' ' + (ruLang === 'en' ? 'items' : 'נייעס') : '') + (t ? ' · \u2066' + t + '\u2069' : ''); }
function ruHomeHTML() { return homeHide.has('hub:ru') ? '' : '<section id="rubox" class="rubox"></section>'; }
function ruMount() { if (!document.getElementById('rubox')) return; ruRender(); Promise.all([ruLoad(), ruaLoad()]).then(() => ruRender()); }
view.addEventListener('click', async (e) => {
  if (e.target.closest('#frinst')) { doInstall(); return; }
  const t = e.target.closest('[data-rulang]'); if (t) { ruLang = t.dataset.rulang; store.set('rulang', ruLang); ruRender(); return; }
  if (e.target.closest('[data-rumore]')) { ruAll = true; ruRender(); return; }
  if (e.target.closest('[data-rukm]')) { playKM(); return; }
  if (e.target.closest('[data-ruhear]')) { ruHear(); return; }
  const v = e.target.closest('[data-ruvid]'); if (v) { playVideo({ vu: v.dataset.ruvid, t: v.dataset.rut, T: v.dataset.rut, s: 'ru' }); return; }
  const f = e.target.closest('[data-ruref]'); if (f) {
    const u = f.dataset.ruref; if (!newsYi) await loadNewsYi();
    const x = ((newsYi && newsYi.items) || []).find((y) => y.u === u || (y.also || []).some((o) => o.u === u));
    if (x) { openItem({ s: 'tr_' + x.s, sn: x.sn, t: x.t, T: x.t, x: x.x || '', b: x.b || '', u: x.u, d: x.d, im: x.im || '', tr: 1 }); return; }
    const y = ((data.news && data.news.items) || []).find((z) => z.u === u); if (y) { openItem(y); return; }
    f.remove();
  }
});
setInterval(() => { if (document.visibilityState === 'visible' && document.getElementById('rubox')) ruLoad(true).then(() => ruRender()); }, 5 * 60 * 1000);

// ---------- v5: home = 4 big boxes; each opens a page of small tiles (our own names everywhere) ----------
const HUBSUB = {"st": "היימישע סטאטוסן · קריעיטארס", "news": "בולעטין · לייענען · הערן", "map": "כשר׳ע ערטער · שולן · וועגן", "sim": "שידוכים · חתונות · בר מצוה", "int": "היסטאריע · ווידעאס · שמועסן", "vid": "נייעס · מוזיק · שמחות · שיעורים", "tor": "שיעורים · מעשיות", "sid": "סידור · תהלים", "sef": "ספרים צום לערנען", "mus": "ראדיא · זינגער · לידער", "nums": "וויכטיגע נומערן", "zw": "היינט · שבת", "lev": "לוויות · ניחום אבלים", "rec": "קאכן · באקן · שבת · יום טוב", "arb": "ענגליש · שפאניש · פראפעשנס · זוכן ארבעט · רעזומע", /*v254arb*/ "know": "היסטאריע · ווי אזוי עס ארבעט · סייענס", "bus": "צייטן · ראוטס", "map": "שולן · מקוואות · געשעפטן", "more": "כלים · לוח · סעטינגס"}; // v121: a small line under each box name
const HUBS = [
  ['news', 'נייעס', 'News', '📰', '#e3ecfb'],
  ['map', 'אידישע מעפ', 'Jewish Map', '🗺️', '#e3f6ef'], // v171: short title (was cut off) · v168 (the user asked 3 times): opens /map/
  ['sim', 'מזל טוב', 'Mazel Tov', '🎉', '#fdf1d0'],
  ['int', 'אינטערעסאנט', 'Interesting', '🏛️', '#efe4fb'],
  ['know', 'וויסן', 'Knowledge', '🧠', '#e3ecfb'], // v217 (the user Nov 4 1:33/1:39/4:07 PM): history + how it works + science
  ['vid', 'ווידעאס', 'Videos', '🎬', '#fbe3e3'],
  ['tor', 'תורה', 'Torah', '📖', '#fdeccf'],
  ['sid', 'תפילה', 'Tefillah', '🙏', '#e3ecfb'],
  ['sef', 'ספרים', 'Seforim', '📚', '#efe6d4'],
  ['mus', 'מוזיק', 'Music', '🎵', '#e3f6ef'],
  ['rec', 'קאכבוך', 'Recipe book', '🍲', '#fde9d9'], // v216 (the user Nov 4 6:44 PM): the kosher recipe book
  ['arb', 'ארבעט', 'Work', '💼', '#e3ecfb'], /*v254arb*/ // v254 (the user Nov 8 9:41 PM): everything about work
  ['nums', 'נומערן', 'Numbers', '📞', '#fde2e2'],
  ['zw', 'זמנים און וועטער', 'Zmanim & weather', '☀️', '#fdf1d0'],
  ['lev', 'ניחום אבלים', 'Nichum aveilim', '🕯️', '#ece9f3'],
  ['bus', 'טראנספארטאציע · Transportation', 'Transportation · טראנספארטאציע', '🚌', '#e3ecfb'],
  ['st', 'סטאטוסן', 'Statuses', '📱', '#e3f6ef'],
  ['all', 'זוכן אלעס', 'Find anything', '🔎', '#efe6fb'],
  ['more', 'מער', 'More', '🧰', '#e2f5e9'],
];
// each singer's own picture (his channel's official avatar; checked: men only)
const SINGER_IMG = {"mus_en_shapiro": "https://lh3.googleusercontent.com/cKDB4Ojfyc-v4cQQBBSK9EUFNJa7IO3FBBRLaENJ6u_0-3TODSDA20QlBC8gnFnDXaW-366VnN_3O3Fv=w1920-h800-p-l90-rj","mus_en_gabay": "https://yt3.googleusercontent.com/FvnkKSkxixLovnONvpg04_QrDejfofHVyph-oEWlb7eCdpFqnBbAcLrQlFywTJ-DNo0f8k5rzgNBGJg=w2880-h1200-p-l90-rj","mus_en_goldwag": "https://lh3.googleusercontent.com/YlqXvHh00vX4GXvbjyRfn2KTjyk09x6UZw1xLWF9dq2XS2BlAKJR7Hv2UVyhdYdboj6yHnnVFFeIvvk=w2880-h1200-p-l90-rj","mus_en_weber": "https://lh3.googleusercontent.com/8NA6aDRqgiO8rYfu95M6yEc9TTjfeK8adpjfBTpEVcwtuev6CjPGq8lqKQGJVmyIrUkL7AmObOhyJOcM=w2880-h1200-p-l90-rj","mus_en_newcomb": "https://yt3.googleusercontent.com/cTU89sHl6gJu_VcsQhUfxKkVMbIeLpAlmVOnMv0QM2tPdsdpDw6aRBCKSW-vfU160mvqrcFoiU6VMAg=w2880-h1200-p-l90-rj","mus_en_rotenberg": "https://yt3.ggpht.com/ytc/AIdro_nUXRKBadMWsWAh1tE7bjdsJTL0FpvOBs93W2Tt8VU=w720-h300-l90-rj-dcoWSCrSkI","mus_en_pruzansky": "https://yt3.googleusercontent.com/VqR2DjLiyAdPj1-JaNwdlbQvmWsNag6SVsr1lwtgHzp8_EaLkE7pQZu2oKkDcbC884ONUt6vAQAmK0w=w2880-h1200-p-l90-rj","mus_en_gertner": "https://yt3.googleusercontent.com/rxOCbM7EGwXsIC8oxbXQfv7NcA9HC0B1gxjSrzgMTKoAp62UUDpYLf-_pyjOvGAxGx0njqZP=w682-h284-l90-rj-dcIYaSC64H","mus_en_yeedle": "https://yt3.googleusercontent.com/OeW_bTaWJI7xwzNqKB64ocYbjwQjmmhqjH_Ycy6yRlzgQAjshxbZ9Jojq_UUk48Qqirw00ZNseFEyA=w2880-h1200-p-l90-rj","mus_en_marcus": "https://yt3.googleusercontent.com/iMxRjA1WmCCoUk21bQH5H6hkc4bLvQAY2lxypabuCWKC29zR9WcxfHexH48LWpEBoyIZelol6-JCy-Uk=w2880-h1200-p-l90-rj", "mus_motty": "https://yt3.googleusercontent.com/fO474SI9aOCPz1TzVe6ja3ER9vP4s8qp7Ng4pvbDnQFpxZnMc_ZwUiHz9RLvoj3uZuRP_tFBYw=s176-c-k-c0x00ffffff-no-rj", "mus_lemmer": "https://yt3.googleusercontent.com/-Wu908QVOnto8AzTiUM7351wGSiAcfnc9jN_9peCUt9iUdeWesbJCSfeFRGY9UfPywKoj0ZTtA=s176-c-k-c0x00ffffff-no-rj", "mus_mbd": "https://yt3.googleusercontent.com/UJL9fa-heAnpDVOMuoGOQVwpbIL7bXoAksRZkM1zQTMbM8ujOVhvRK30fmjCsmBHTOD-KdXtgg=s176-c-k-c0x00ffffff-no-rj", "mus_taussig": "https://yt3.googleusercontent.com/DHn7I3Qfg92IsplQcBTR5F4r6kyvQbFuAy6GB-NY4GYVtv4vHjkWTVg44FylMu0eJcV3Q9G8fgc=s176-c-k-c0x00ffffff-no-rj", "mus_taussig_t": "https://yt3.googleusercontent.com/8LOP7W1pxluQVKFuYOkShg-kSvCAS41bpaF7ebb5TnGILVs_kNBDWie9UdKeAPX8Jglj8JrHWzQ=s176-c-k-c0x00ffffff-no-rj", "mus_ygreen": "https://yt3.googleusercontent.com/ytc/AIdro_kw4M1tNiTo4ZorPI30dY2HOS8qp-hnupHB5EkkCzzOug=s176-c-k-c0x00ffffff-no-rj", "mus_freilach": "https://yt3.googleusercontent.com/ytc/AIdro_koE3BVo4ppZCS0XzuPAGUvw3yO6QBOD28mJPx6R_KBWFA=s176-c-k-c0x00ffffff-no-rj", "mus_shira": "https://yt3.googleusercontent.com/R_iFlg5qsajM50gD40O4pUzJa5bH672Y7IQfRigfIHlfb4FvqIaEelFucJCCtB6YHISMcLIrY88=s176-c-k-c0x00ffffff-no-rj", "mus_malchus": "https://yt3.googleusercontent.com/h0NaFcWAXUjjuWe8KUEWS2OlLX-VOxBqCl-9ABhSNBgxzH8GBQNOd47B2P1_X3RKnwgg1lOIaZk=s176-c-k-c0x00ffffff-no-rj", "mus_yedidim": "https://yt3.googleusercontent.com/7B6u2TCjra17GVpZD8AqYWQ8ftjW_u5Wcv54aDe5UY4gGJrOKCyTLapTuv1V4GHm1rMK-_XKQw=s176-c-k-c0x00ffffff-no-rj", "mus_pinny": "https://yt3.googleusercontent.com/ytc/AIdro_n0HFZ7DfsjOGxkZ54W7U_bGriiLkB3t594bqZYlhoNH6M=s176-c-k-c0x00ffffff-no-rj", "mus_ungar": "https://yt3.googleusercontent.com/ahXhP_ND6w3CeL_YuYy7-IvhuAVggKPDd24Hzp8f8EBKA6H24OoVySpJ7snocIDKxSRcVIE=s176-c-k-c0x00ffffff-no-rj", "mus_yklein": "https://yt3.googleusercontent.com/HPLrUm_cUOTOpsjxoCivbuppWuhRZRKz-fNXOLaaUEwgEwxkGrVXh-9lJjmdJ3Fut7MeLFXj5A=s176-c-k-c0x00ffffff-no-rj", "mus_honig": "https://yt3.googleusercontent.com/otYhKENsYxT0-TApnYT-13zY543bJWlliQnRYeN4Kl8J8OXqgna2DR_ta3BQnah_d0EZPzb24g=s176-c-k-c0x00ffffff-no-rj", "mus_blevine": "https://yt3.googleusercontent.com/-rBBu01TdMwfzwUNxmRkqKLYtWeXcoH6RVbuYqv22zoBjxvwAONsmg6zy9fiGAIP2kUejHEwtA=s176-c-k-c0x00ffffff-no-rj", "mus_kalish": "https://yt3.googleusercontent.com/5FPMN7iO0aOga1VA7xtgIOIzr3mo1_D-7OzOmzcge801XpKlL608hQGdFxRC8YHgOscijbrhIg=s176-c-k-c0x00ffffff-no-rj", "mus_schnitzler": "https://yt3.googleusercontent.com/pR_wk0CW-vLcPPBLsKaDFwEkTcC94P-jj03OlofyA7h4MssbdmtI05wKU1NqUO3f41NTcb4YSQ=s176-c-k-c0x00ffffff-no-rj", "mus_leiner": "https://yt3.googleusercontent.com/1bUGvzC9Hy3iMjMWoQdC8_P8zkQhCUEp8e3pz59d4w5HFbJNBHfC0OL-I0qrLX5vjicLcEZ5tfE=s176-c-k-c0x00ffffff-no-rj", "mus_ohad": "https://yt3.googleusercontent.com/ARrp5li3qQHgS2_l4kwDPi4GdN86l10HoXCNi-uD69lzc0GVs3_IUyylMHJV5rFu8QWmrwJk=s176-c-k-c0x00ffffff-no-rj", "mus_falkowitz": "https://yt3.googleusercontent.com/lqfEFc1_gL5on1GMaTnYwgTlfBhavfZXmVS4bI_lv7lTBrKr8uSUagN0Cc4MtT-aTI31Q0YHukE=s176-c-k-c0x00ffffff-no-rj", "mus_amschwartz": "https://yt3.googleusercontent.com/lL6peXPXnDJuwTn9lXCrhz7yx7oLV9pXQ0ztfZCvNjzSu9PslWSdbksuC1EgJmKyg-oQPMNI=s176-c-k-c0x00ffffff-no-rj", "mus_ilowitz": "https://yt3.googleusercontent.com/zBEi5MmgXiwLR38YJd2y2XJxR9DXS6Iw9YWgOgN1TOo3_LbJm9iKWMGd56S8ShATR0yqHgHKPw=s176-c-k-c0x00ffffff-no-rj", "mus_shtendig": "https://yt3.googleusercontent.com/K0-DC0ebrpBaafoHdlQsYUF1s5DmzuNh6f7yOdO4OZJZwodT2dNbPZUSLQO3OglLAoyyNIqq=s176-c-k-c0x00ffffff-no-rj", "mus_daskal": "https://yt3.googleusercontent.com/XqFTRsqqFBi5sANbRhZc1Q6SXGovGiI6fOCBTajGH-JKRRkyf17k20V5LkkpHQdWzONLLPlW=s176-c-k-c0x00ffffff-no-rj", "mus_ssimcha": "https://yt3.googleusercontent.com/9fFBORtiK2emPAOmNl4Sn13Wi7Xmq4GIHNb34W0wM0_mSPDwABAAoLT9UMdKg8J4UTXQmSWfPA=s176-c-k-c0x00ffffff-no-rj", "mus_lev": "https://yt3.googleusercontent.com/rYI6WxMdth9yZmj7vZY6e3fTWXoqj13R68USrDcv_0-CWIwAEEVu6OkI-Yq4LskflbpYh75oow=s176-c-k-c0x00ffffff-no-rj", "mus_mezamrim": "https://yt3.googleusercontent.com/wgXYTm2_x1TzXEaTkZ1nJYQ7bI_sOAtOcUcOlimyaxcMBrt5K0qEvuQM556BV3l2PEyuE3SHZh8=s176-c-k-c0x00ffffff-no-rj", "mus_pirchei_ldn": "https://yt3.googleusercontent.com/WR7xQmFXpYZaTfXNfH4wgba7_Iq_FG1d6QOLxkV2BsBgiILPJpHFtOCOcCboZxn0h4Kb7CCa=s176-c-k-c0x00ffffff-no-rj", "mus_mbc": "https://yt3.googleusercontent.com/fPukId8TrC9ltem75SkMPkCuw3XQ6XNxhNG1vMrByOM3LWir86dfqTiqcWeg--1vOfA4bstL=s176-c-k-c0x00ffffff-no-rj"};
// 24-hour music streams (free public mp3 streams from Kol Mevaser / Yiddish24's music service)
const RADIO = [{"k": "y24live1", "y": "אלגעמיינע קאלעקשאן", "u": "https://music.y24.app/1"}, {"k": "y24live7", "y": "אידישע ניגונים קאלעקשאן", "u": "https://music.y24.app/7"}, {"k": "y24live9", "y": "קומזיץ קאלעקשאן", "u": "https://music.y24.app/9"}, {"k": "y24live37", "y": "לעבעדיג קאלעקשאן", "u": "https://music2.y24.app/37"}, {"k": "y24live8", "y": "חתונה פרייליך קאלעקשאן", "u": "https://music.y24.app/8"}, {"k": "y24live10", "y": "חתונה צווייטע טאנץ קאלעקשאן", "u": "https://music.y24.app/10"}, {"k": "y24live55", "y": "טאנץ קאלעקשאן", "u": "https://music2.y24.app/55"}, {"k": "y24live54", "y": "מארש קאלעקשאן", "u": "https://music2.y24.app/54"}, {"k": "y24live11", "y": "רואיגע / שטילע מוזיק", "u": "https://music.y24.app/11"}, {"k": "y24live2", "y": "שבת קאלעקשאן", "u": "https://music.y24.app/2"}, {"k": "y24live6", "y": "מוצאי שבת קאלעקשאן", "u": "https://music.y24.app/6"}, {"k": "y24live3", "y": "נגינה אן מוזיק", "u": "https://music.y24.app/3"}, {"k": "y24live5", "y": "חזנות קאלעקשאן", "u": "https://music.y24.app/5"}, {"k": "y24live16", "y": "ימים נוראים", "u": "https://music.y24.app/16"}, {"k": "y24live17", "y": "סוכות", "u": "https://music.y24.app/17"}, {"k": "y24live4", "y": "חנוכה קאלעקשאן", "u": "https://music.y24.app/4"}, {"k": "y24live12", "y": "פורים קאלעקשאן", "u": "https://music.y24.app/12"}, {"k": "y24live13", "y": "פסח קאלעקשאן", "u": "https://music.y24.app/13"}, {"k": "y24live14", "y": "ל״ג בעומר", "u": "https://music.y24.app/14"}, {"k": "y24live19", "y": "שבועות", "u": "https://music.y24.app/19"}, {"k": "y24live31", "y": "באבוב", "u": "https://music2.y24.app/31"}, {"k": "y24live28", "y": "בעלזא", "u": "https://music2.y24.app/28"}, {"k": "y24live29", "y": "וויזניץ", "u": "https://music2.y24.app/29"}, {"k": "y24live33", "y": "מוד׳זיץ", "u": "https://music2.y24.app/33"}, {"k": "y24live35", "y": "סאטמאר", "u": "https://music2.y24.app/35"}, {"k": "y24live30", "y": "סקולען", "u": "https://music2.y24.app/30"}, {"k": "y24live27", "y": "לחיים", "u": "https://music2.y24.app/27"}, {"k": "y24live41", "y": "אביש בראדט", "u": "https://music2.y24.app/41"}, {"k": "y24live21", "y": "אברהם פריעד", "u": "https://music.y24.app/21"}, {"k": "y24live47", "y": "אהר'לה סאמעט", "u": "https://music2.y24.app/47"}, {"k": "y24live25", "y": "אייזיק האניג", "u": "https://music.y24.app/25"}, {"k": "y24live32", "y": "בנציון שענקער", "u": "https://music2.y24.app/32"}, {"k": "y24live42", "y": "בערי וועבער", "u": "https://music2.y24.app/42"}, {"k": "y24live43", "y": "ברוך לוין", "u": "https://music2.y24.app/43"}, {"k": "y24live48", "y": "דודי קאליש", "u": "https://music2.y24.app/48"}, {"k": "y24live53", "y": "זאנוויל וויינבערגער", "u": "https://music2.y24.app/53"}, {"k": "y24live49", "y": "יהודה גרין", "u": "https://music2.y24.app/49"}, {"k": "y24live56", "y": "יואלי קליין", "u": "https://music2.y24.app/56"}, {"k": "y24live50", "y": "יעקב דאסקאל", "u": "https://music2.y24.app/50"}, {"k": "y24live1054", "y": "יעקב שוואקי", "u": "https://music.y24.app/1054"}, {"k": "y24live44", "y": "ישראל ווערדיגער", "u": "https://music2.y24.app/44"}, {"k": "y24live57", "y": "לוי פאלקאוויטש", "u": "https://music2.y24.app/57"}, {"k": "y24live34", "y": "מאטי אילאוויטש", "u": "https://music2.y24.app/34"}, {"k": "y24live51", "y": "מוטי שטיינמעץ", "u": "https://music2.y24.app/51"}, {"k": "y24live23", "y": "מיכאל שניצלער", "u": "https://music.y24.app/23"}, {"k": "y24live20", "y": "מרדכי בן דוד", "u": "https://music.y24.app/20"}, {"k": "y24live24", "y": "משה גאלדמאן", "u": "https://music.y24.app/24"}, {"k": "y24live45", "y": "שלומי גערטנער", "u": "https://music2.y24.app/45"}, {"k": "y24live52", "y": "שלומי דאסקאל", "u": "https://music2.y24.app/52"}, {"k": "y24live46", "y": "שמחה ליינר", "u": "https://music2.y24.app/46"}, {"k": "y24live58", "y": "שמילי אונגר", "u": "https://music2.y24.app/58"}, {"k": "y24live1058", "y": "וואקאליש", "u": "https://music.y24.app/1058"}, {"k": "y24live1057", "y": "מארש וואלס", "u": "https://music.y24.app/1057"}, {"k": "y24live1056", "y": "ווארעם", "u": "https://music.y24.app/1056"}, {"k": "y24live1055", "y": "לעבעדיג", "u": "https://music.y24.app/1055"}];
// v218 (the user 1:41 PM Nov 4): boxes the owner turned off on the owner page are hidden from home (kept on the phone for offline)
let HUB_OFF = store.get('huboff', []);
setTimeout(() => { fetch('/api/flags', { cache: 'no-cache' }).then((r) => r.json()).then((j) => { if (!j || !Array.isArray(j.hide)) return; const ch = JSON.stringify(j.hide) !== JSON.stringify(HUB_OFF); HUB_OFF = j.hide; store.set('huboff', HUB_OFF); if (ch && !route[0]) render(true); }).catch(() => {}); }, 1200);
let hubOrder = store.get('hubord', HUBS.map((h) => h[0])); ['st','all'].forEach((x) => { if (!hubOrder.includes(x)) { const m = hubOrder.indexOf('more'); hubOrder.splice(m < 0 ? hubOrder.length : m, 0, x); } }); if (!hubOrder.includes('rec')) hubOrder.splice(Math.max(0, hubOrder.indexOf('mus') + 1), 0, 'rec'); if (!hubOrder.includes('know')) hubOrder.splice(Math.max(0, hubOrder.indexOf('int') + 1), 0, 'know'); if (!hubOrder.includes('arb')) hubOrder.splice(Math.max(0, hubOrder.indexOf('know') + 1), 0, 'arb'); /*v254arb*/ // v216/v217 if (!hubOrder.includes('map')) hubOrder.splice(Math.max(0, hubOrder.indexOf('news') + 1), 0, 'map'); // v168: the map high up for everyone if (!hubOrder.includes('sim')) { const ni = hubOrder.indexOf('news'); hubOrder.splice(ni >= 0 ? ni + 1 : 0, 0, 'sim'); } hubOrder = hubOrder.filter((k) => k !== 'sip'); if (!hubOrder.includes('sid')) { const ti = hubOrder.indexOf('tor'); hubOrder.splice(ti >= 0 ? ti + 1 : hubOrder.length, 0, 'sid'); } if (!hubOrder.includes('sef')) { const ti = hubOrder.indexOf('tor'); hubOrder.splice(ti >= 0 ? ti + 1 : hubOrder.length, 0, 'sef'); } HUBS.forEach((h) => { if (!hubOrder.includes(h[0])) { const mi = hubOrder.indexOf('more'); hubOrder.splice(mi >= 0 ? mi : hubOrder.length, 0, h[0]); } });
// v66 (the user 5:15 "one box for shiurim and one box for sipurim"): stories / maasos get their own box; the Torah box keeps shiurim only
const SIPKEYS = ['kmtaam', 'kmzichr', 'y24s163', 'y24s204', 'tae977'];
const STORYRX = /מעשה|מעשי(?:ות|ה)|מעשיות|סיפור|ספורי|סיפורי|ערציילונג|דערציילונג|זכרונות|\bstor(?:y|ies)\b|\btales?\b|maaseh|maasos|sipur/i;
const isSipSrc = (k) => false; // v77: stories are back in תורה/אינטערעסאנט (the user meant ספרים, not סיפורים)
const isSipSrc0 = (k) => { if (SIPKEYS.includes(k)) return true; const s = (typeof sources !== 'undefined' && sources[k]) || {}; return !!(s.n || s.y) && STORYRX.test((s.n || '') + ' ' + (s.y || '')) && !/^(abl|simcha)$/.test(k); };
const isStory = (i) => false;
const isStory0 = (i) => isSipSrc(i.s) || (STORYRX.test((i.T || '') + ' ' + (i.t || '')) && !/שיעור|shiur|הלכה|halach|דף |daf /i.test((i.T || '') + ' ' + (i.t || '')));
let tileHide = new Set(store.get('thide', []));
// Torah speakers / series: [source key, Yiddish name, English name, icon, slot]  — a slot shows only once its source is live
const TORAH_SRC = [
  ['dirshu', 'הלכה יומית', 'Daily halacha', '⚖️', 'Mishnah Berurah'],
  ['ksoc', 'שולחן ערוך', 'Shulchan Aruch', '📗', 'Shulchan Arukh, Orach Chayim'],
  ['kmspitz', 'פרשה', 'Parsha', '📜', ''],
  ['halbparsha', 'פרשת השבוע (ווידעא)', 'Parsha (video)', '📜', ''],
  ['ksrashi', 'חומש רש״י', 'Chumash Rashi', '📘', 'chumash'],
  ['toirascha', 'תורתך שעשועי', "Toras'cha Sha'ashu'ai", '📗', ''], /*shi1*/
  ['kmbid', "ר' אלימלך בידערמאן", "R' Elimelech Biderman", '🕯️', ''],
  ['ta987', "ר' שמעון שפיצער", "R' Shimon Spitzer", '🎙️', ''],
  ['chovos', 'חובות הלבבות', 'Chovos HaLevavos', '❤️', 'Chovot HaLevavot'],
  ['miller', "ר' אביגדור מילער", "R' Avigdor Miller", '🎙️', ''],
  /*ndy dafkarp*/
  /*ndy dafen*/
  /*ndy dafen2*/
  ['chumen', '', "Chumash & Rashi – R' C. Wolosow", '📘', 'chumash'],
  ['chumen2', '', "Chumash – R' S. Bornstein", '📘', 'chumash'],
];
const srcLive = (k) => !!sources[k];
const SRCMEDIA = (k) => { const s = SRC(k); return s.media || (s.type === 'yt' ? 'v' : s.type === 'rss' ? 'a' : 'av'); };
const isYiSrc = (k) => { const s = SRC(k); return s.lg && s.lg !== 'en'; };
const FB_HIDE = ['y24s272', 'y24t166']; const FB_HIDE_YI = ['vinkel']; /*v298fb: tiles whose source has nothing (Meron live 5786 = 0 items; a 'how to send shiurim' info page = 0 items); vinkel = 1 Yiddish item of 15, the rest English Israel politics*/
const ARCH = (k) => SRC(k).type === 'tg'; /* v370: teleground phone lines have no public listing - their feeds are frozen, so their tiles say ארכיוו */
const archT = (k, yi, en) => ARCH(k) ? { yi: (yi || '') + ' · ארכיוו', en: (en || '') + ' · archive' } : { yi, en };
function srcTiles(cats, excl) { // one small tile per show / speaker in these sections
  return Object.values(sources).filter((s) => (s.cats || []).some((c) => cats.includes(c)) && !(excl || []).includes(s.k) && (lang === 'en' ? true : isYiSrc(s.k)) && !/^y24n|^y24$|^km$/.test(s.k) && !FB_HIDE.includes(s.k) && !(lang === 'yi' && FB_HIDE_YI.includes(s.k))) /*v298fb*/
    .map((s) => ({ t: 'src:' + s.k, ...archT(s.k, s.y || s.n, s.n), ic: (s.cats || []).includes('history') ? '🏛️' : (s.cats || []).includes('pod') ? '🎙️' : '🎬' }));
}
function hubTiles(h) { let r = hubTiles0(h); if (h === 'tor' || h === 'int') r = r.filter((x) => !(x.t && /^(src|chu):/.test(x.t) && isSipSrc(x.t.slice(4)))); if (h === 'tor') { const seen = new Set(); r = r.filter((x) => { if (!x.t || !/^src:/.test(x.t)) return true; const m = spkMain(x.t.slice(4)); if (seen.has(m)) return false; seen.add(m); if (m !== x.t.slice(4)) Object.assign(x, { t: 'src:' + m }); return true; }); } return r; }
function hubTiles0(h) {
  const T = (t, yi, en, ic) => ({ t, yi, en, ic });
  if (h === 'news') return [
    { h: ['הערן און לייענען', 'Listen & read'] },
    T('box:news', 'אלע נייעס', 'All news', '📰'), T('box:rebbe', 'רבי׳שע נייעס', 'Rebbishe news', '🕍'), T('box:local', 'היימישע נייעס לויט ארט', 'Local by place', '🏘️'),
    T('box:nvideo', 'נייעס ווידעאס', 'News videos', '📺'),
    { h: ['🗞️ היימישע צייטונגען (אומזיסט)', '🗞️ Heimish papers (free)'] }, T('go:papers', 'אלע צייטונגען לויט ארט', 'All papers by place', '🗞️'), ...['gitmorgen', 'luachbp', 'luachmon', 'kjweekly', 'luachlkwd'].filter(srcLive).map((k) => T('src:' + k, SRC(k).y, SRC(k).n, k === 'deryidd' ? '📰' : '🗞️')),
    { h: ['📰 מער', '📰 More'] }, T('box:interview', 'אינטערוויוס', 'Interviews', '🎤'), T('box:wx', 'וועטער', 'Weather', '🌤️'), ...(lang === 'yi' ? [T('box:ennews', 'ענגלישע נייעס', 'English news', '🇺🇸')] : []),
    ...(lang === 'yi' ? [{ h: ['נייעס לויט נושא', 'By topic'] }, ...YSUB.filter((s) => s[0] !== 'all' && !NEWS_DROP_CATS.includes(s[0])).map((s) => T('nsub:' + s[0], s[0] === '57' ? 'קורצע נייעס' : s[0] === '138' ? 'וועטער נייעס' : s[1], s[1], '🗞️'))] : []),
  ];
  if (h === 'int') return [
    T('box:history', 'אלע היסטאריע', 'All history', '🏛️'),
    ...srcTiles(['history']).filter((x) => SRC(x.t.slice(4)).type !== 'yt' && !/v/.test(SRC(x.t.slice(4)).media || '')).map((x) => ({ ...x, ic: SRC(x.t.slice(4)).type === 'rss' ? '🎧' : '🏛️' })),
    { h: ['אינטערעסאנט', 'Interesting'] },
    T('box:tech', 'טעכנאלאגיע', 'Tech', '💻'), ...(lang === 'en' ? [T('box:sci', 'וויסנשאפט', 'How it works', '✈️')] : []),
    // v142 (the user 1:13 AM "everything that is in videos now, put it in אינטערעסאנט"): the old videos box, whole
    { h: ['🎬 ווידעאס און שמועסן', '🎬 Videos & podcasts'] },
    T('box:video', 'אלע ווידעאס', 'All videos', '🎬'), T('box:pod', 'אלע שמועסן', 'All podcasts', '🎙️'), T('go:b/ivid/people', 'אלע טשענעלס', 'All channels', '📺'),
    T('src:y24s', 'קול מבשר · שמועסן און אינטערוויוס', 'Kol Mevaser · talks & interviews', '🎙️'), // v144: moved off the news page
    ...srcTiles(['video', 'pod'], ['onedge', 'avremel', 'y24s', 'y24v', 'ltpod']),
  ];
  if (h === 'ivid') return [
    T('box:video', 'אלע ווידעאס', 'All videos', '🎬'), T('box:pod', 'אלע שמועסן', 'All podcasts', '🎙️'),
    { h: ['יעדע שאו באזונדער', 'Each show'] },
    ...srcTiles(['video', 'pod'], ['onedge', 'avremel', 'y24s', 'y24v', 'ltpod']),
  ];
  if (h === 'mus') return [
    { h: ['🎤 זינגער און כארן', '🎤 Singers & choirs'] },
    ...srcTiles(['music']).filter((x) => SRC(x.t.slice(4)).type === 'yt').map((x) => ({ ...x, ic: '🎤', img: SINGER_IMG[x.t.slice(4)] || '' })),
    { h: ['📻 מוזיק א גאנצן טאג (לייוו)', '📻 24-hour music (live)'] },
    ...RADIO.map((r) => T('rad:' + r.k, r.y, r.y, '📻')),
    { h: ['🎶 ניגונים און אלבומען', '🎶 Niggunim & albums'] },
    ...srcTiles(['music']).filter((x) => SRC(x.t.slice(4)).type !== 'yt').map((x) => ({ ...x, ic: '🎶' })),
  ];
  if (h === 'vid') return [
    T('box:video', 'אלע ווידעאס', 'All videos', '🎬'), T('box:pod', 'אלע שמועסן', 'All podcasts', '🎙️'),
    { h: ['יעדע שאו באזונדער', 'Each show'] },
    ...srcTiles(['video', 'pod'], ['onedge', 'avremel', 'y24s', 'y24v', 'ltpod']),
  ];
  if (h === 'sim') return [{ h: ['🎉 לויט סארט', '🎉 By kind'] }, T('go:simchas', 'אלע שמחות היינט', "All of today's simchas", '🎉'), ...SIM_KINDS.map((k) => T('go:simchas/' + k[0], k[1], k[2], k[3]))];
  if (h === 'sip') {
    const st = Object.values(sources).filter((x) => isSipSrc(x.k) && (lang === 'en' ? true : isYiSrc(x.k))).map((x) => ({ t: 'src:' + x.k, yi: x.y || x.n, en: x.n, ic: '📖' }));
    return [{ h: ['📖 מעשיות דערציילער', '📖 Storytellers'] }, ...st];
  }
  if (h === 'tor') {
    const sp = TORAH_SRC.filter((s) => srcLive(s[0]) && !isSipSrc(s[0]) && (SRC(s[0]).lg === 'any' || (lang === 'en' ? SRC(s[0]).lg === 'en' : SRC(s[0]).lg !== 'en')));
    const md = (m) => sp.filter((s) => SRCMEDIA(s[0]).includes(m)).map((s) => T('src:' + s[0], ...(() => { const a = archT(s[0], s[1] || SRC(s[0]).y || SRC(s[0]).n, s[2] || SRC(s[0]).n); return [a.yi, a.en]; })(), s[3]));
    return [
      { h: ['🎧 שיעורים צום הערן', '🎧 Shiurim to listen'] },
      T('box:daf', 'גמרא · ר׳ אברהם שלמה יאווא', "Gemara · R' A. S. Yavo", '📚'), T('box:chok', 'חק לישראל', "Chok L'Yisroel", '📜'), T('src:chokpod', "חק לר' יואל", "Chok L'Reb Yoel", '🎙️'), ...md('a'),
      ...(lang === 'yi' ? [{ h: ['📘 חומש מיט רש״י — שיעורים אויף די פרשה (' + (curParsha() || '') + ')', '📘 Chumash & Rashi shiurim'] }, ...CHUMASH_TA.filter((x) => srcLive(x[0])).map((x) => T('chu:' + x[0], x[1], x[2], '📘'))] : []),
      { h: ['⚖️ דיין', '⚖️ Dayan'] }, T('ask:', 'דיין — פרעגט א שאלה', 'Dayan — ask a question', '⚖️'),   // v214: the דיין box (the user Nov 4)
      { h: ['🎬 שיעורים צום זען', '🎬 Shiurim to watch'] },
      T('box:chok', 'חק לישראל (ווידעא)', "Chok (video)", '📜'), ...md('v'),
      { h: ['📚 ספרים', '📚 Seforim'] },
      T('sf:', 'אלע ספרים', 'All seforim', '📚'), T('sf:Psalms', 'תהלים', 'Tehillim', '📖'), T('sf:chumash', 'חומש מיט רש״י', 'Chumash with Rashi', '📘'), T('sf:Mishnah Berurah', 'משנה ברורה', 'Mishna Berura', '📗'),
      { h: ['תפילה און מער', 'Davening & more'] },
      T('box:siddur', 'תפילה — סידור, קורצע תפילות', 'Tefillah — siddur, short tefillos', '🙏'), T('box:zman', 'זמנים', 'Zmanim', '🕐'), T('box:mizrach', 'מזרח – וואו צו דאווענען', 'Mizrach – which way to daven', '🧭'), T('box:torah', 'אלע שיעורים', 'All shiurim', '🕯️'),
      T('pl:shul', 'שולן', 'Shuls', '🕍'), T('tel:13518887117', 'קול סאטמאר — רוף אן (לייוו)', 'Kol Satmar — call (live)', '📞'), T('pl:mikveh_men', 'מקוואות פאר מענער', "Men's mikvaos", '💧'), T('pl:mikveh_women', 'מקוואות פאר פרויען', "Women's mikvaos", '💧'),
      { h: ['🎙 אלע רבנים און שיעורים פון קול מבשר', '🎙 All Kol Mevaser speakers'] },
      ...srcTiles(['torah']).filter((x) => /^y24t\d/.test(x.t.slice(4)) && !TORAH_SRC.some((s) => s[0] === x.t.slice(4))).map((x) => ({ ...x, ic: '🎙️' })),
      { h: lang === 'yi' ? ['🎙 נאך רבנים — שיעורים אויף אידיש', ''] : ['', '🎙 More speakers (English)'] },
      ...srcTiles(['torah']).filter((x) => (lang === 'yi' ? /^ta\d/ : /^tae\d/).test(x.t.slice(4))).map((x) => ({ ...x, ic: '🎙️' })),
    ];
  }
  return [];
}
function hubSub(h) {
  if (h === 'sid') { try { const n = nowTefila(); return L('יעצט: ', 'Now: ') + L(n.yi, n.en) + L(' · 📜 קריאת התורה', ' · Krias HaTorah'); } catch (e) { return L('שחרית · מנחה · מעריב · קריאת התורה', 'Shacharis · Mincha · Maariv · Krias HaTorah'); } }
  if (h === 'sef') return L('חומש מיט רש״י, נ״ך, גמרא, משניות, שולחן ערוך, תהלים', 'Chumash & Rashi, Nach, Gemara, Mishnayos, Shulchan Aruch, Tehillim');
  if (h === 'nums') return L('הצלה, שומרים, שולן, טעלעפאן בוך', 'Hatzolah, Shomrim, shuls, phone book');
  if (h === 'more') return L('לוח · יארצייטן · מיין לערנען · תפילות · ספירה · רימיינדערס · נאוטס', 'Luach · Yahrzeits · Learning · Tefilos · Sefira · Reminders · Notes');
  if (h === 'news') { const it = itemsFor('news'); return it && it[0] ? it[0].T : L('בולעטין, נייעס, אינטערוויוס, וועטער', 'Bulletin, news, interviews, weather'); }
  if (h === 'int') return L('אידישע היסטאריע, אינטערעסאנטע זאכן', 'Jewish history, interesting things');
  if (h === 'vid') return L('ווידעאס, שמועסן, יעדע שאו באזונדער', 'Videos, podcasts, each show');
  if (h === 'tor') return L('🎧 שיעורים צו הערן · 📚 ספרים צו לערנען', '🎧 Shiurim to hear · 📚 Seforim to learn');
  if (h === 'sim') return L('חתונות · שבע ברכות · תנאים · בר מצוות · בריתן — היינט', 'Weddings · sheva brachos · vorts · bar mitzvahs · brissen — today');
  if (h === 'sip') return L('מעשיות, סיפורי צדיקים, זכרונות פון עלטערע אידן', 'Stories, tales of tzaddikim, memories');
  if (h === 'mus') return L('לייוו מוזיק · ניגונים · זינגער און כארן', 'Live music · Niggunim · Singers & choirs');
  return '';
}
function tileHTML(x) {
  if (x.h) return `<h3 class="tileh">${esc(L(x.h[0], x.h[1]))}</h3>`;
  if (tileHide.has(x.t)) return '';
  if (x.t === 'ask:') return `<button class="tile asktile" data-tile="ask:"><i>❓</i><b>${L('פרעגט א שאלה', 'Ask a question')}</b><small>${L('פאר א פסק הלכה פרעגט א רב', 'For a psak halacha, ask a rav')}</small></button>`;
  return `<button class="tile${x.img ? ' ptile' : ''}" data-tile="${esc(x.t)}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" onerror="this.outerHTML='<i>🎤</i>'">` : `<i>${x.ic}</i>`}<b dir="auto">${esc(L(x.yi, x.en))}</b></button>`;
}
let musLatest = null;
// v5: the music box is its own app ("שטעטעלע מוזיק") — a module loaded on first use, like the seforim
let musMod = null;
function loadMusic() {
  if (!musMod) musMod = new Promise((res, rej) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/music/music.css?v=' + APPV; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = '/music/music.js?v=' + APPV; s.onload = () => (window.ShtetlMusic ? res(window.ShtetlMusic) : rej(new Error('no module'))); s.onerror = (e) => { musMod = null; rej(e); }; document.head.appendChild(s);
  });
  return musMod;
}
// v5: the "מער" tools box — its own module (luach, yahrzeits, trackers, short tefilos, sefira, zmanim reminders, notes)
let toolMod = null;
function loadTools() {
  if (!toolMod) toolMod = new Promise((res, rej) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/tools/tools.css?v=' + APPV; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = '/tools/tools.js?v=' + APPV; s.onload = () => (window.ShtetlTools ? res(window.ShtetlTools) : rej(new Error('no module'))); s.onerror = (e) => { toolMod = null; rej(e); }; document.head.appendChild(s);
  });
  return toolMod;
}
function toolCtx() { return { view, lang, L, esc, setHead, go: (p) => go(p), store: { get: (k, d) => store.get('t_' + k, d), set: (k, v) => store.set('t_' + k, v) }, zman: () => ({ times: zt(), place: ZP(), list: ZL, load: () => loadZmanim(true) }), notify: (title, body, url) => { try { if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker.ready.then((r) => r.showNotification(title, { body, icon: '/icons/icon-192.png?v=134', tag: 'shtetl-tool', data: { url: url || '/' } })); } catch (e) {} }, askNotif, toast }; }
let knowMod = null; function loadKnow() { if (knowMod) return knowMod; knowMod = new Promise((res, rej) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/know/know.css?v=' + APPV; document.head.appendChild(c); const s = document.createElement('script'); s.src = '/know/know.js?v=' + APPV; s.onload = () => (window.ShtetlKnow ? res(window.ShtetlKnow) : rej(new Error('no module'))); s.onerror = (e) => { knowMod = null; rej(e); }; document.head.appendChild(s); }); return knowMod; }
function openKnow(parts) { // v217: the knowledge section (history, how it works, science) — its own module
  setHead(L('🧠 וויסן', '🧠 Knowledge')); if (!window.ShtetlKnow) view.innerHTML = '<div class="skel"></div>'.repeat(4);
  window.REC_V = APPV; loadKnow().then((K) => { if (route[0] === 'know') K.route(parts, { view, lang, L, esc, setHead, go: (p) => go(p) }); }).catch(() => { view.innerHTML = `<div class="empty">${L('עס האט זיך נישט געלאדן, פרובירט נאכאמאל', 'Could not load, try again')}</div>`; });
}
let recMod = null; function loadRecipes() { if (recMod) return recMod; recMod = new Promise((res, rej) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/recipes/recipes.css?v=' + APPV; document.head.appendChild(c); const s = document.createElement('script'); s.src = '/recipes/recipes.js?v=' + APPV; s.onload = () => (window.ShtetlRecipes ? res(window.ShtetlRecipes) : rej(new Error('no module'))); s.onerror = (e) => { recMod = null; rej(e); }; document.head.appendChild(s); }); return recMod; }
function openRecipes(parts) { // v216 (the user Nov 4 6:44–10:25 PM): the kosher recipe book — its own module, loaded on first use
  setHead(L('🍲 קאכבוך', '🍲 Recipe book')); if (!window.ShtetlRecipes) view.innerHTML = '<div class="skel"></div>'.repeat(4);
  window.REC_V = APPV; loadRecipes().then((R) => { if (route[0] === 'rec') R.route(parts, { view, lang, L, esc, setHead, go: (p) => go(p) }); }).catch(() => { view.innerHTML = `<div class="empty">${L('עס האט זיך נישט געלאדן, פרובירט נאכאמאל', 'Could not load, try again')}</div>`; });
}
let arbMod = null; function loadArbet() { if (arbMod) return arbMod; arbMod = new Promise((res, rej) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/arbet/arbet.css?v=' + APPV; document.head.appendChild(c); const s = document.createElement('script'); s.src = '/arbet/arbet.js?v=' + APPV; s.onload = () => (window.ShtetlArbet ? res(window.ShtetlArbet) : rej(new Error('no module'))); s.onerror = (e) => { arbMod = null; rej(e); }; document.head.appendChild(s); }); return arbMod; } /*v254arb*/
function openArbet(parts) { /*v254arb*/ // v254 (the user Nov 8 9:41 PM): 💼 ארבעט — English, Spanish, every trade A to Z, job board, resume + which job fits (own module, loaded on first use)
  setHead(L('💼 ארבעט', '💼 Work')); if (!window.ShtetlArbet) view.innerHTML = '<div class="skel"></div>'.repeat(4);
  window.REC_V = APPV; loadArbet().then((A) => { if (route[0] === 'arb') A.route(parts, { view, lang, L, esc, setHead, go: (p) => go(p.join('/')) }); }).catch(() => { view.innerHTML = `<div class="empty">${L('עס האט זיך נישט געלאדן, פרובירט נאכאמאל', 'Could not load, try again')}</div>`; });
}
function openTools(parts) {
  setHead(L('מער', 'More'));
  if (!window.ShtetlTools) view.innerHTML = '<div class="skel"></div>'.repeat(4);
  loadTools().then((T) => { if (route[0] === 't') T.route(parts, toolCtx()); }).catch(() => { view.innerHTML = `<div class="empty">${L('עס האט זיך נישט געלאדן, פרובירט נאכאמאל', 'Could not load, try again')}</div>`; });
}
function musCtx() { return { lang, L, esc, back: () => { location.hash = '#/'; }, stopMain: () => { if (hearing) { hearing = false; hearToken++; } aud.pause(); if (!$('#player').hidden) { if (yt && yt.pauseVideo) yt.pauseVideo(); hv.pause(); } } }; }
function openMusic(parts) {
  setHead(L('שטעטעלע מוזיק', 'Shtetele Music'));
  if (!window.ShtetlMusic) view.innerHTML = '<div class="skel"></div>'.repeat(4);
  loadMusic().then((M) => { if (route[0] === 'm') M.route(parts, musCtx()); }).catch(() => { if (route[0] === 'm') location.replace('#/h/mus'); });
}
function renderHub(h) {
  const H = HUBS.find((x) => x[0] === h); if (!H) { location.replace('#/'); return; }
  setHead(L(H[1], H[2]));
  const tiles = hubTiles(h); const blocks = []; let curB = null;
  tiles.forEach((x) => { if (x.h) { curB = { h: x, t: [] }; blocks.push(curB); } else { if (!curB) { curB = { h: null, t: [] }; blocks.push(curB); } curB.t.push(x); } });
  let top = ''; let after = '';
  if (h === 'mus') {
    top = `<div id="muslatest"></div>`;
    const fillM = (j) => { const el = $('#muslatest'); if (!el || route[1] !== 'mus') return; const row = (ttl, arr) => arr && arr.length ? `<div class="sech">${ttl}</div><div class="items">${arr.map((i, n) => rowHTML({ ...i, T: i.t }, n + (cur.length || 0))).join('')}</div>` : ''; const all = [...(j.albums || []), ...(j.singles || []), ...(j.videos || [])].map((i) => ({ ...i, T: i.t })); cur = all; let n0 = 0; const r = (ttl, arr) => { const h2 = arr && arr.length ? `<div class="sech">${ttl}</div><div class="items">${arr.map((i, n) => rowHTML({ ...i, T: i.t }, n0 + n)).join('')}</div>` : ''; n0 += (arr || []).length; return h2; }; el.innerHTML = r(L('💿 לעצטע 5 אלבומען', '💿 Latest 5 albums'), j.albums) + r(L('🎵 לעצטע 5 סינגלס', '🎵 Latest 5 singles'), j.singles) + r(L('🎬 לעצטע 5 מוזיק ווידעאס', '🎬 Latest 5 music videos'), j.videos); };
    if (musLatest) setTimeout(() => fillM(musLatest), 0); else fetch('/api/music/latest').then((r) => r.json()).then((j) => { musLatest = j; fillM(j); }).catch(() => {});
  }
  if (h === 'news') {
    const kl = data.listen && data.listen.items && data.listen.items[0]; const isNew = kl && kl.d > kmSeen;
    top = `<div id="hubnews"></div>` + (homeHide.has('wx') ? '' : wxStrip());
  }
  top = searchBox('hubq', L('זוכט דא…', 'Search here…'), '') + top;
  view.innerHTML = top + blocks.map((b) => { const inner = b.t.map(tileHTML).join(''); return inner ? (b.h ? tileHTML(b.h) : '') + `<div class="tiles">${inner}</div>` : ''; }).join('') + after;
  if (h === 'news') { if (lang === 'yi' && !data.listen) getApi('listen').then(() => route[0] === 'h' && route[1] === 'news' && renderHub('news')); const fill = () => { const it = (itemsFor('news') || []).slice(0, 6); cur = it; const el = $('#hubnews'); if (el && route[0] === 'h') el.innerHTML = it.length ? `<div class="sech">📰 ${L('די נייסטע נייעס', 'Latest news')}</div><div class="items">${bulCard()}${it.map(rowHTML).join('')}</div><button class="more2" data-tile="box:news">${L('אלע נייעס ›', 'All news ›')}</button>` : '<div class="skel"></div>'.repeat(3); }; fill(); if (!data.news || !data.news.at) getApi('news').then(fill); }
  if (h === 'tor' && !Object.keys(sources).length) setTimeout(() => route[0] === 'h' && renderHub(h), 800);
}
document.addEventListener('input', (e) => { if (e.target.id !== 'hubq') return; const q = norm(e.target.value); document.querySelectorAll('.tiles .tile').forEach((t) => { t.hidden = !!q && !QH(t.textContent, q); }); document.querySelectorAll('.tiles').forEach((g) => { const any = [...g.children].some((t) => !t.hidden); g.hidden = !any; const h = g.previousElementSibling; if (h && h.classList.contains('tileh')) h.hidden = !any; }); });
function openTile(t) {
  const [kind, k] = [t.slice(0, t.indexOf(':')), t.slice(t.indexOf(':') + 1)];
  if (kind === 'box') return openBox(k);
  if (kind === 'ask') { if (window.ShtetlAsk && window.ShtetlAsk.open) { window.ShtetlAsk.open(); return; } return; }
  if (kind === 'chu') { const p = curParsha(); if (p) srcChip[k] = 'p:' + p; return go('s/' + k); }
  if (kind === 'hub') return go(k === 'mus' ? 'm' : k === 'more' ? 't' : (HUB_API[k] ? 'b/' : 'h/') + k);
  if (kind === 'go') return go(k);
  if (kind === 'rad') { const r = RADIO.find((x) => x.k === k); if (r) playAudio({ s: 'radio', t: '📻 ' + r.y, a: r.u }); return; }
  if (kind === 'nsub') { subSel.news = k; listMax = 40; return go('c/news'); }
  if (kind === 'src') return go('s/' + k);
  if (kind === 'pl') return go(k === 'shul' ? 'shuln' : k === 'mikveh_men' ? 'shuln/mk' : 'pl/' + k); // v128: the tiles open the new שולן/מקוואות pages
  if (kind === 'tel') { confirmCall('+' + k, L('קול סאטמאר', 'Kol Satmar')); return; }
  if (kind === 'sf') return go('sf' + (k ? '/' + encodeURIComponent(k) : ''));
}
document.addEventListener('click', (e) => { const t = e.target.closest('[data-tile]'); if (t && view.contains(t)) { e.stopPropagation(); openTile(t.dataset.tile); } }, true);
view.addEventListener('click', (e) => { if (route[0] !== 'h') return; const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]); });

// one show / speaker on its own, split into 🎧 listen and 🎬 watch when it has both
const srcData = {}; const srcTab = {};
// v66 (the user 5:20 "every speaker / channel page like the singer page in music, with the options"): big round photo, name, count, ▶ play all, 🔀 shuffle, ❤️ follow; every row gets ⋮ (like, my list, play next, add to queue, go to him)
let PIMG = null; fetch('/browse/img.json?v=' + APPV).then((r) => r.json()).then((j) => { PIMG = j || {}; if (route[0] === 's') { const h = document.querySelector('.phd img.phimg'); if (!h) render(true); } }).catch(() => { PIMG = {}; });
const personImgUrl = (k) => { for (const x of [k, ...(SPK_MORE[k] || [])]) { const u = (typeof SINGER_IMG !== 'undefined' && SINGER_IMG[x]) || (PIMG && PIMG[x]); if (u) return u; } return ''; };
const follows = () => store.get('follow', []);
function followToggle(k) { let f = follows(); const on = f.includes(k); f = on ? f.filter((x) => x !== k) : [k, ...f]; store.set('follow', f); toast(on ? L('🤍 נישט מער געפאלאוט', '🤍 Unfollowed') : L('❤️ געפאלאוט — ער וועט זיין אין "מיינס"', '❤️ Following — he shows in "Mine"')); }
function initialsOf(nm) { const w = String(nm || '').replace(/^(הרה"ג|הגה"צ|הרב|ר'|רבי|R'|Rabbi)\s+/g, '').replace(/[–—|(].*$/, '').trim().split(/\s+/).filter(Boolean); return (w[0] ? w[0][0] : '') + (w[1] ? w[1][0] : ''); }
function personHead(k, items) {
  const nm = srcName(k); const im = personImgUrl(k); const h = [...String(k)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0) % 360;
  const media = items.filter((i) => isVid(i) || i.a).length; const on = follows().includes(k);
  const face = im ? `<img class="phimg" src="${esc(im)}" alt="" onerror="this.remove()">` : '';
  return `<div class="phd" style="--ph1:hsl(${h},55%,38%);--ph2:hsl(${(h + 45) % 360},60%,16%)"><span class="phface"><i>${esc(initialsOf(nm))}</i>${face}</span><h1 dir="auto">${esc(nm)}</h1><small>${srcData[k] ? srcData[k].items.length + (srcData[k].more ? '+' : '') : items.length} ${L('זאכן', 'items')}${(SRC(k).cats || []).length ? ' · ' + esc(L({ torah: 'שיעורים', news: 'נייעס', video: 'ווידעאס', pod: 'שמועסן', history: 'היסטאריע', interview: 'אינטערוויוס', local: 'לאקאל', music: 'מוזיק' }[SRC(k).cats[0]] || '', SRC(k).cats[0])) : ''}</small>
    <div class="phbtns">${media ? `<button class="phplay" data-pall="0">▶ ${L('שפילט אלעס', 'Play all')}</button><button class="phbtn" data-pall="1" aria-label="${L('געמישט', 'Shuffle')}">🔀</button>` : ''}<button class="phbtn${on ? ' on' : ''}" data-follow="${esc(k)}" aria-label="${L('פאלאו', 'Follow')}">${on ? '❤️' : '🤍'}</button></div></div>`;
}
function playAll(list, shuffle) {
  let q = list.filter((i) => isVid(i) || i.a); if (!q.length) { toast(L('נישטא דא גארנישט צו הערן אדער זען', 'Nothing to play here')); return; }
  if (shuffle) q = q.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const au = q.filter((i) => i.a && !isVid(i));
  if (au.length) { cur = au; playAudio(au[0], 0, au.slice(1)); } else { cur = q; openItem(q[0]); }
}
function dotsSheet(i) {
  if (!i) return; const old = document.getElementById('dots'); if (old) old.remove();
  const media = isVid(i) || i.a; const inList = store.get('mylist', []).some((x) => x.k === itemKey(i));
  const el = document.createElement('div'); el.id = 'dots'; el.className = 'dots';
  el.innerHTML = `<div class="dotsbg" data-dx="1"></div><div class="dotsp" dir="${lang === 'yi' ? 'rtl' : 'ltr'}"><div class="dotsh"><b dir="auto">${esc(i.T || i.t || '')}</b><small dir="auto">${esc(srcName(i.s))}</small></div>
    <button data-dact="like">${favHas(i) ? '❤️ ' + L('אראפנעמען פון די לייקס', 'Remove from liked') : '🤍 ' + L('לייקט עס (❤️)', 'Like (❤️)')}</button>
    <button data-dact="list">${inList ? '✔️ ' + L('אראפנעמען פון מיין ליסטע', 'Remove from my list') : '➕ ' + L('צולייגן צו מיין ליסטע', 'Add to my list')}</button>
    ${media ? `<button data-dact="next">⏭ ${L('שפילט דאס נעקסטע', 'Play next')}</button><button data-dact="queue">📥 ${L('צולייגן צום סוף פון די ליסט', 'Add to queue')}</button>` : ''}
    ${route[0] !== 's' || route[1] !== i.s ? `<button data-dact="go">👤 ${L('גייט צו', 'Go to')} ${esc(srcName(i.s))}</button>` : ''}
    <button data-dact="follow">${follows().includes(i.s) ? '❤️ ' + L('אנפאלאו', 'Unfollow') : '🤍 ' + L('פאלאו', 'Follow')} ${esc(srcName(i.s))}</button>
    <button data-dx="1" class="dotsx">${L('צומאכן', 'Close')}</button></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-dx]')) { el.remove(); return; }
    const b = e.target.closest('[data-dact]'); if (!b) return; const a = b.dataset.dact; el.remove();
    if (a === 'like') { favToggle(i); }
    if (a === 'list') { const k = itemKey(i); let l = store.get('mylist', []); const on = l.some((x) => x.k === k); l = on ? l.filter((x) => x.k !== k) : [...l, { k, at: Date.now(), i: slim(i) }]; store.set('mylist', l.slice(-500)); toast(on ? L('אראפגענומען', 'Removed') : L('➕ צוגעלייגט צו מיין ליסט (⭐ מיינע)', '➕ Added to my list (⭐ Mine)')); }
    if (a === 'next' || a === 'queue') { const playingNow = typeof aud !== 'undefined' && aud && !aud.paused && aud.src; if (!playingNow) { openItem(i); return; } if (a === 'next') aQueue.unshift(i); else aQueue.push(i); toast(a === 'next' ? L('⏭ קומט נעקסט', '⏭ Plays next') : L('📥 צוגעלייגט צו די רייע', '📥 Added to queue')); }
    if (a === 'go') go('s/' + i.s);
    if (a === 'follow') followToggle(i.s);
    if (route[0] === 's') renderSrc(route[1]);
  });
}
document.addEventListener('click', (e) => {
  const d = e.target.closest('[data-dots]'); if (d) { e.preventDefault(); e.stopPropagation(); dotsSheet(cur[+d.dataset.dots]); return; }
  if (route[0] !== 's') return;
  const p = e.target.closest('[data-pall]'); if (p) { playAll(cur, p.dataset.pall === '1'); return; }
  const f = e.target.closest('[data-follow]'); if (f) { followToggle(f.dataset.follow); renderSrc(route[1]); }
}, true);
// v66: one speaker = one tile — his series from several places (TorahAnytime archive + Kol Mevaser / Yiddish24) merged on one page
const SPK_GROUPS = [['ta451', 'kmbid'], ['ta1148', 'y24t230'], ['ta1460', 'y24t253'], ['ta753', 'y24t238'], ['ta1173', 'y24t173'], ['ta905', 'y24t237'], ['ta496', 'y24t254'], ['ta987', 'y24t167'], ['ta1293', 'y24t301'], ['ta810', 'y24t107'], ['ta1328', 'ta1319'], ['ta807', 'miller']];
const SPK_PRIMARY = {}; const SPK_MORE = {}; SPK_GROUPS.forEach((g) => { SPK_MORE[g[0]] = g.slice(1); g.slice(1).forEach((k) => { SPK_PRIMARY[k] = g[0]; }); });
const spkMain = (k) => (SPK_PRIMARY[k] && srcLive(SPK_PRIMARY[k]) ? SPK_PRIMARY[k] : k);
async function renderSrc(k) {
  if (spkMain(k) !== k) { location.replace('#/s/' + encodeURIComponent(spkMain(k))); return; }
  setHead(srcName(k) || '…'); markVisit('s:' + k);
  if (!srcData[k] || Date.now() - srcData[k].at > 5 * 60e3) {
    if (!srcData[k]) view.innerHTML = '<div class="skel"></div>'.repeat(5);
    try { const j = await (await fetch('/api/s/' + encodeURIComponent(k))).json(); srcData[k] = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; } catch (e) { srcData[k] = srcData[k] || { items: [], at: 0 }; }
    if (route[0] !== 's' || route[1] !== k) return;
  }
  setHead(srcName(k));
  const more = (SPK_MORE[k] || []).filter(srcLive);
  if (more.some((sk) => !srcData[sk])) Promise.all(more.filter((sk) => !srcData[sk]).map(async (sk) => { try { const j = await (await fetch('/api/s/' + encodeURIComponent(sk))).json(); srcData[sk] = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; } catch (e) { srcData[sk] = { items: [], at: Date.now() }; } })).then(() => { if (route[0] === 's' && route[1] === k) renderSrc(k); });
  let raw = srcData[k].items;
  if (more.length) { const seenU = new Set(raw.map((i) => i.u)); const ex = more.flatMap((sk) => ((srcData[sk] || {}).items || []).map((i) => { const t = title(i) || (lang === 'yi' && isYiSrc(sk) ? i.t : null); return t ? { ...i, T: t } : null; }).filter(Boolean)).filter((i) => !seenU.has(i.u) && seenU.add(i.u)); if (ex.length) raw = raw.concat(ex).sort((a, b) => (b.d || 0) - (a.d || 0)); }
  let items = raw.map((i) => { if (i.T) return i; const t = title(i) || (lang === 'yi' && isYiSrc(k) && SRC(k).lg === 'yi' ? i.t : null); return t ? { ...i, T: t } : null; }).filter(Boolean).filter((i) => !BANNED.test(i.T + ' ' + (i.x || '')));
  if ((SRC(k).cats || []).includes('history')) { const au = items.filter((i) => !isVid(i) || i.a).map((i) => (isVid(i) ? (({ v, vu, ...x }) => x)(i) : i)); if (au.length || !items.length) items = au; } /*v298fb: history = audio (a show whose episodes also have audio plays as audio); a show that has ONLY videos keeps them on its own page (was an empty box)*/
  const vids = items.filter(isVid); const auds = items.filter((i) => i.a && !i.v).map(({ vu, ...x }) => x);
  const both = vids.length && auds.length; const tab = srcTab[k] || (auds.length ? 'a' : 'v');
  if (both) items = tab === 'v' ? vids : auds;
  // v5: topic / year chips over the whole archive (TorahAnytime topics, parsha names, years)
  const chipSel = srcChip[k] || '';
  const chipList = srcChips(srcData[k].items);
  if (chipSel) items = items.filter((i) => chipMatch(i, chipSel));
  items = qFilter(items, listQ['s:' + k]); cur = items;
  if (SRC(k).type === 'ta' && !srcData[k].bg) taLoadAll(k);
  const tabs = both ? `<div class="segtabs"><button data-stab="a" aria-pressed="${tab === 'a'}">🎧 ${L('הערן', 'Listen')} (${auds.length})</button><button data-stab="v" aria-pressed="${tab === 'v'}">🎬 ${L('זען', 'Watch')} (${vids.length})</button></div>` : '';
  const nShow = srcData[k].show || 60;
  const loadingMore = srcData[k].bg && srcData[k].more;
  const body = (items.length ? `<div class="items">${items.slice(0, nShow).map(rowHTML).join('')}</div>` : (loadingMore ? `<div class="empty">${L('זוכט אין דעם גאנצן ארכיוו… ', 'Searching the whole archive… ') + srcData[k].items.length + (srcData[k].total ? ' / ' + srcData[k].total : '')}</div>` : `<div class="empty">${L("ס'נישטא יעצט קיין זאך דא.", 'Nothing here right now.')}</div>`)) +
    (items.length > nShow || srcData[k].more ? `<button class="more2" id="srcmore">${srcData[k].loading ? '…' : L('ווייזט עלטערע ⌄', 'Show older ⌄')}</button>` : '') + `<p class="srcnote">${L('אלע ', 'All ') + srcData[k].items.length + L(' וואס זענען שוין געלאדן', ' loaded so far')}</p>`;
  if ($('#sq') && document.activeElement === $('#sq')) { $('#srcbody').innerHTML = body; return; }
  const tsx = (TORAH_SRC.find((s) => s[0] === k) || [])[4];
  const chipsH = chipList.length > 1 ? `<div class="segtabs chips">${[['', L('אלעס', 'All') + ' (' + srcData[k].items.length + (srcData[k].total ? '/' + srcData[k].total : '') + ')'], ...chipList].map((c) => `<button data-schip="${esc(c[0])}" aria-pressed="${chipSel === c[0]}">${esc(c[1])}</button>`).join('')}</div>` : '';
  view.innerHTML = personHead(k, items) + searchBox('sq', L('זוכט…', 'Search…'), listQ['s:' + k]) + tabs + chipsH + `<div id="srcbody">${body}</div>` + (tsx ? `<div class="sech">📖 ${L('דער טעקסט צום לייענען', 'The text to read')}</div><div id="srctext" class="card"></div>` : '') + `<p class="srcnote">${esc(L('מקור: ', 'Source: ') + srcName(k))}</p>`;
  if (tsx) renderSf(tsx, $('#srctext'), true);
  $('#sq').addEventListener('input', (e) => { listQ['s:' + k] = e.target.value; renderSrc(k); });
}
const srcChip = {};
// Chumash-Rashi: speakers with hundreds of Yiddish Chumash/Rashi shiurim — opened straight on this week's parsha
const CHUMASH_TA = [["ta496", "ר' אליעזר ניסן רובין", "R' E. N. Rubin"], ["ta987", "ר' שמעון שפיצער", "R' Shimon Spitzer"], ["ta832", "ר' שמואל ניימאן", "R' Shmuel Neiman"], ["ta1209", "פרדס שלמה", "Pardes Shlomo"], ["ta484", "ר' אליעזר האלבערשטאם", "R' E. Halberstam"], ["ta1249", "ר' מרדכי נוימאן", "R' Mordechai Neuman"], ["ta1457", "ר' מענדל ווייס", "R' Mendel Weiss"], ["ta608", "ר' יוסף שיינבערגער", "R' Yosef Scheinberger"], ["ta906", "ר' ישי פארגעס", "R' Yishai Porges"], ["ta1155", "ר' שמעון אפמאן", "R' Shimon Opman"], ["ta1328", "ר' שלום אהרן ערנפעלד", "R' S. A. Ehrenfeld"], ["ta1153", "ר' אשר דרוק", "R' Asher Druk"], ["ta121", "ר' שאול אלטער", "R' Shaul Alter"], ["ta904", "ר' שמעון גרין", "R' Shimon Gruen"]];
function curParsha() { try { const p = (zshab || []).find((x) => x.category === 'parashat'); const h = p && p.hebrew ? p.hebrew.replace(/^פרשת\s*/, '').replace(/[\u0591-\u05C7]/g, '') : ''; const m = PARSHIOS.find(([he]) => h.startsWith(he)); return m ? m[0] : ''; } catch (e) { return ''; } }
// "נייע" badge: anything newer than his previous visit to the same page
let curNewSince = 0; const visitPrev = {};
function markVisit(key) { if (!(key in visitPrev)) { const all = store.get('seen', {}); visitPrev[key] = all[key] || 0; all[key] = Date.now(); store.set('seen', all); } curNewSince = visitPrev[key]; }
const TOPIC_YI = { 'Daf Yomi/Daily Talmud': 'גמרא', Shabbat: 'שבת', 'Jewish Understanding': 'אידישקייט', "Chovot Ha'Levavot": 'חובות הלבבות', Chassidut: 'חסידות', 'Pesach/Passover': 'פסח', 'Tefillah/Prayer': 'תפילה', 'Rosh Hashanah': 'ראש השנה', 'Mussar/Self Improvement': 'מוסר', 'Parsha/Torah Portion': 'פרשה', Parashah: 'פרשה', 'Sukkot': 'סוכות', 'Shavuot': 'שבועות', 'Halacha/Jewish Law': 'הלכה', 'Emunah/Faith': 'אמונה', 'Yom Kippur': 'יום כיפור', 'Tisha B\'Av': 'תשעה באב', 'Purim': 'פורים', 'Chanukah': 'חנוכה', Parsha: 'פרשה', 'Parshas Hashavua': 'פרשה', Halacha: 'הלכה', Gemara: 'גמרא', 'Daf Yomi': 'גמרא', Tehillim: 'תהלים', Mussar: 'מוסר', Emunah: 'אמונה', Emuna: 'אמונה', 'Chofetz Chaim': 'חפץ חיים', 'Yomim Tovim': 'ימים טובים', Holidays: 'ימים טובים', Chassidus: 'חסידות', Tefillah: 'תפילה', 'Seforim/Books': 'ספרים', Shabbos: 'שבת', 'Mishna Berura': 'משנה ברורה', Mishnayos: 'משניות', Chumash: 'חומש', Rashi: 'רש״י', 'Shulchan Aruch': 'שולחן ערוך', Hashkafa: 'השקפה', Bitachon: 'בטחון', 'Shmiras Halashon': 'שמירת הלשון', Pesach: 'פסח', Sukkos: 'סוכות', Chanukah: 'חנוכה', Purim: 'פורים', Shavuos: 'שבועות', Elul: 'אלול', 'Rosh Hashana': 'ראש השנה', 'Yom Kippur': 'יום כיפור' };
function parshaOf(t) { t = String(t || ''); const h = PARSHIOS.find(([he]) => t.includes(he)); if (h) return h[0]; const words = t.toLowerCase().replace(/[’'`]/g, '').split(/[^a-z]+/).filter(Boolean); for (let n = 0; n < words.length; n++) { const w1 = words[n]; const w2 = w1 + (words[n + 1] || ''); const m = PARSHIOS.find(([, v]) => v.split(' ').some((x) => x.length > 2 && (x === w1 || x === w2))); if (m) return m[0]; } return ''; }
function chipMatch(i, c) { if (c.startsWith('y:')) return new Date(i.d).getFullYear() === +c.slice(2); if (c.startsWith('g:')) return i.g === c.slice(2); if (c.startsWith('p:')) return parshaOf(i.t) === c.slice(2); return true; }
function srcChips(items) {
  if (!items || items.length < 25) return [];
  const g = {}; const y = {}; const p = {};
  items.forEach((i) => { if (i.g) g[i.g] = (g[i.g] || 0) + 1; if (i.d) { const yr = new Date(i.d).getFullYear(); if (yr > 1990) y[yr] = (y[yr] || 0) + 1; } const pp = parshaOf(i.t); if (pp) p[pp] = (p[pp] || 0) + 1; });
  const out = [];
  Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, n]) => { if (n >= 3) out.push(['g:' + k, (lang === 'yi' ? TOPIC_YI[k] || k : k) + ' (' + n + ')']); });
  PARSHIOS.forEach(([he]) => { if (p[he] >= 2) out.push(['p:' + he, he + ' (' + p[he] + ')']); });
  const ys = Object.keys(y).sort((a, b) => b - a); if (ys.length > 1) ys.forEach((yr) => out.push(['y:' + yr, yr + ' (' + y[yr] + ')']));
  return out;
}
// TorahAnytime: bring the WHOLE archive in the background, 200 at a time, so the full list is there to scroll and filter
async function taLoadAll(k) {
  const d = srcData[k]; if (!d || d.bg) return; d.bg = true;
  for (let guard = 0; guard < 40; guard++) {
    try {
      const j = await (await fetch('/api/s/' + encodeURIComponent(k) + '?p=1&n=200&o=' + d.items.length)).json();
      const have = new Set(d.items.map((i) => i.u)); const add = (j.items || []).filter((i) => !have.has(i.u)); d.items = d.items.concat(add); d.total = j.total || d.total; d.more = !!j.more;
      if (route[0] === 's' && route[1] === k && !(document.activeElement && document.activeElement.id === 'sq')) { const y = window.scrollY; renderSrc(k); window.scrollTo(0, y); }
      if (!j.more || !add.length) break;
    } catch (e) { break; }
  }
}
view.addEventListener('click', (e) => { if (route[0] !== 's') return; const b = e.target.closest('[data-schip]'); if (b) { srcChip[route[1]] = b.dataset.schip; if (srcData[route[1]]) srcData[route[1]].show = 60; renderSrc(route[1]); } });
async function srcMore(k) {
  const d = srcData[k]; if (!d || d.loading) return;
  d.show = (d.show || 60) + 60;
  if (d.more && d.items.length < d.show) {
    d.loading = true; renderSrc(k);
    try { const last = d.items[d.items.length - 1]; const cid = last ? (String(last.u || '').match(/(\d+)\/?(?:#.*)?$/) || [])[1] || '' : ''; const j = await (await fetch('/api/s/' + encodeURIComponent(k) + '?p=' + (d.p + 1) + '&c=' + cid)).json(); d.p++; const have = new Set(d.items.map((i) => i.u)); d.items = d.items.concat((j.items || []).filter((i) => !have.has(i.u))); d.more = !!j.more && (j.items || []).length > 0; } catch (e) {}
    d.loading = false;
  }
  if (route[0] === 's' && route[1] === k) renderSrc(k);
}
// endless scroll on a speaker's page: near the bottom, load the next older page by itself
addEventListener('scroll', () => { if (route[0] !== 's' || !srcData[route[1]]) return; if (window.innerHeight + window.scrollY > document.body.scrollHeight - 600) { const b = $('#srcmore'); if (b && !srcData[route[1]].loading) srcMore(route[1]); } }, { passive: true });
view.addEventListener('click', (e) => { if (route[0] === 's' && e.target.closest('#srcmore')) { srcMore(route[1]); return; } });
view.addEventListener('click', (e) => { if (route[0] !== 's') return; const b = e.target.closest('[data-stab]'); if (b) { srcTab[route[1]] = b.dataset.stab; renderSrc(route[1]); return; } const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]); });


// seforim library (Sefaria texts, read inside the app) + auto-scroll — its own module, loaded on first use
let sefMod = null;
function loadSef() {
  if (!sefMod) sefMod = new Promise((res, rej) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/seforim/seforim.css?v=' + APPV; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = '/seforim/seforim.js?v=' + APPV; s.onload = () => res(window.ShtetlSeforim); s.onerror = (e) => { sefMod = null; rej(e); }; document.head.appendChild(s);
  });
  return sefMod;
}
async function parshaRef() { const d = dafData && dafData.parsha ? dafData : await loadDaf(true); const p = d && d.parsha; if (!p || !p.ref) return null; return p.ref.split('-')[0].replace(/:\d+$/, ''); }
async function renderSf(which, box, compact) {
  const el = box || view;
  if (!box) { asOff(); setHead(L('ספרים', 'Seforim')); el.innerHTML = '<div class="skel"></div>'.repeat(4); }
  try {
    const S = await loadSef(); if (!box && route[0] !== 'sf') return;
    const o = { lang, fontPx: sfs, compact: !!compact, active: () => !box && route[0] === 'sf', onTitle: (t) => { if (!box && route[0] === 'sf') setHead(t); } };
    if (!which) { el.innerHTML = ''; S.render(el, o); }
    else if (which === 'chumash') { const r = await parshaRef(); el.innerHTML = ''; S.openRef(el, r || 'Genesis 1', { ...o, rashi: true }); }
    else { el.innerHTML = ''; S.openRef(el, which, o); }
  } catch (e) { el.innerHTML = `<div class="empty">${L('📶 קען נישט לאדן די ספרים יעצט. פרובירט נאכאמאל.', '📶 Could not load the seforim right now.')}</div>`; }
}

// shuls & mikvaos (map + nearest), its own module loaded on first use
let placesMod = null;
async function renderPl(mode) {
  const nm = { shul: ['שולן', 'Shuls'], mikveh_men: ['מקוואות פאר מענער', "Men's mikvaos"], mikveh_women: ['מקוואות פאר פרויען', "Women's mikvaos"] }[mode];
  if (!nm) { location.replace('#/'); return; }
  setHead(L(nm[0], nm[1]));
  view.innerHTML = '<div class="skel"></div>'.repeat(4);
  if (!placesMod) placesMod = new Promise((res, rej) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/places/places.css?v=' + APPV; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = '/places/places.js?v=' + APPV; s.onload = () => res(window.ShtetlPlaces); s.onerror = rej; document.head.appendChild(s);
  });
  try { const P = await placesMod; if (route[0] !== 'pl' || route[1] !== mode) return; const z = ZP(); view.innerHTML = '<div id="plwrap"></div>'; let extra = []; try { extra = await (await fetch('/places/extra.json?v=' + APPV)).json(); } catch (x) {} if (route[0] !== 'pl' || route[1] !== mode) return; P.render($('#plwrap'), mode, { lang, lat: z.lat || 40.7081, lon: z.lon || -73.9571, onBack: () => history.back(), embedded: true, overpass: ['/api/overpass'], extra: Array.isArray(extra) ? extra : [] }); }
  catch (e) { placesMod = null; view.innerHTML = `<div class="empty">${L('📶 קען נישט לאדן די מעפ יעצט. פרובירט נאכאמאל.', '📶 Could not load the map right now.')}</div>`; }
}

// ---------- a list (news, videos, shiurim …) ----------
let cur = []; // what the open list shows, in order
// v5 (the user 4:31): every item gets a picture — a drawn category card (gradient + icon + label, no people) when it has no photo of its own
const CATC = { world: ['🌍', 'וועלט נייעס', 'World', '#1e3a8a', '#0ea5e9'], local: ['🏘️', 'היימישע נייעס', 'Local', '#7c2d12', '#f59e0b'], rebbe: ['🕍', 'רבי׳שע נייעס', 'Rebbishe', '#4c1d95', '#a78bfa'], us: ['🇺🇸', 'אמעריקע', 'America', '#7f1d1d', '#3b82f6'], israel: ['🏛️', 'ארץ ישראל', 'Eretz Yisroel', '#065f46', '#34d399'], weather: ['🌦️', 'וועטער', 'Weather', '#0c4a6e', '#38bdf8'], tech: ['💡', 'וויסנשאפט', 'Science', '#312e81', '#22d3ee'], shiur: ['🎧', 'שיעור', 'Shiur', '#3f2a14', '#d4a373'], video: ['🎬', 'ווידעא', 'Video', '#111827', '#ef4444'], audio: ['🎧', 'צום הערן', 'Listen', '#1f2937', '#10b981'], simcha: ['🎉', 'שמחות', 'Simchas', '#701a75', '#f472b6'], paper: ['🗞️', 'צייטונג', 'Paper', '#292524', '#a8a29e'], news: ['📰', 'נייעס', 'News', '#1f2937', '#6366f1'] };
function catOf(i, vid, aud) {
  const s = SRC(i.s) || {}; const cats = s.cats || []; const t = String((i.T || i.t || '') + ' ' + (i.x || ''));
  if (s.paper) return 'paper'; if (cats.includes('simcha')) return 'simcha'; if (vid) return 'video'; if (cats.includes('torah')) return 'shiur'; if (aud) return 'audio';
  if (/וועטער|weather|שטורעם|storm|שניי|snow/i.test(t)) return 'weather';
  if (cats.includes('rebbe') || /רבי|אדמו"ר|אדמו״ר|rebbe/i.test(t)) return 'rebbe';
  if (/ישראל|ירושלים|israel|jerusalem|בני ברק/i.test(t)) return 'israel';
  if (String(i.s || '').startsWith('tr_') || i.tr) return /trump|טראמפ|ניו יארק|new york|america|אמעריקע|congress|קאנגרעס|election|וואלן/i.test(t) ? 'us' : 'world';
  if (s.area && s.area !== 'yid' && s.area !== 'en') return 'local'; if (cats.includes('tech') || cats.includes('sci')) return 'tech';
  return 'news';
}
function catCard(i, vid, aud) { const c = CATC[catOf(i, vid, aud)] || CATC.news; const area = (SRC(i.s) || {}).area; const place = { wb: 'וויליאמסבורג', bp: 'בארא פארק', monsey: 'מאנסי', kj: 'קרית יואל', lkwd: 'לייקוואוד' }[area]; return `<span class="ph catc" style="--c1:${c[3]};--c2:${c[4]}"><i>${c[0]}</i><small>${esc(lang === 'yi' ? (catOf(i, vid, aud) === 'local' && place ? place : c[1]) : c[2])}</small></span>`; }
function rowHTML(i, n) {
  const vid = isVid(i); const aud = !vid && i.a; const txt = !vid && !aud;
  if (i.im && /yiddish24/i.test(i.im)) i.im = ''; // v197 (the user 1:53 PM): never a Yiddish24 picture
  if (!i.im && OGIMG[i.u] && !/yiddish24/i.test(OGIMG[i.u])) { i.im = OGIMG[i.u]; i._og = 1; }
  const pic = showImg && i.im && (SRC(i.s).img !== false || i._og);
  i._pic = pic ? i.im : ''; i._pcard = pic ? '' : 'cat'; // v149: the detail view shows exactly this picture
  const B = BOXOF(route[1]) || BOXOF('news');
  const ogw = !pic && showImg && txt && !i.tr && OGOK.test(i.u || '') && OGIMG[i.u] !== '';
  const th = `<span class="th"${ogw ? ` data-og="${esc(i.u)}"` : ''}>${pic ? `<img loading="lazy" decoding="async" src="${esc(i.im)}" alt="" onerror="this.insertAdjacentHTML('afterend', this.dataset.ph); this.remove()" data-ph="${esc(catCard(i, vid, aud))}">` : catCard(i, vid, aud)}${i.len ? `<span class="len">${txt && i.na ? '🎙 ' : ''}${mmss(i.len)}</span>` : (vid ? '<span class="len">▶</span>' : '')}${txt && i.mv ? `<span class="vbadge">▶ ${L('ווידעא', 'video')}</span>` : ''}${txt && i.na && lang === 'yi' ? '<span class="recb">🔊</span>' : ''}</span>`;
  const also = '';
  const canHear = txt && (lang === 'en' || i.na || storyAudio[i.u]);
  const playing = hearing && hearList[hearIdx] && hearList[hearIdx].u === i.u ? ' playing' : '';
  const sum = opt.summ && txt && i.x && hebDominant(i.x) === (lang === 'yi') ? `<span class="x" dir="auto">${esc(lang === 'yi' ? cleanYi(i.x) : i.x)}</span>` : '';
  const meta = `<span class="m" dir="auto">${i.nd ? '' : esc(opt.tstyle === 'clock' ? whenTxt(i.d) : ago(i.d))}${i.tr ? ' · <span class="trm">' + L('איבערגעזעצט', 'translated') + '</span>' : ''}</span>`;
  const isNew = curNewSince && i.d && i.d > curNewSince && !i.nd ? '<span class="newb">' + L('נייע', 'NEW') + '</span>' : '';
  const fav = `<button class="favb${favHas(i) ? ' on' : ''}" data-fav="${n}" aria-label="${L('סעיוו', 'Save')}">${favHas(i) ? '★' : '☆'}</button>`;
  return `<div class="it${txt ? ' news' : ''}${playing}" data-n="${n}">${fav}<button class="dotb" data-dots="${n}" aria-label="${L('אפשאנס', 'Options')}">⋮</button><button class="open" data-open="${n}">${th}<span class="tx"><span class="t" dir="auto">${isNew}${esc(i.T)}</span>${sum}${txt ? '' : meta}</span></button>${txt ? `<div class="bot">${meta}${canHear ? `<button class="hear" data-hear="${n}"><span>▶</span> ${L('הערן', 'Listen')}${i.na ? ' 🎙' : ''}</button>` : ''}</div>` : ''}</div>`;
}

// v66 (the user 5:17 "add pictures for the Kol Mevaser bulletin"): each bulletin gets the photo of a heimish story from its own hour (Kol Mevaser's own recorded stories first), else a drawn card with its time — never a person we didn't take from a heimish site
const bulArtCache = {};
function bulSvg(d) {
  const h = Math.floor((d / 36e5) * 47) % 360; const t = hhm(d).replace(/[\u2066\u2069]/g, ''); const dt = new Date(d);
  const day = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'][dt.getDay()];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,42%)"/><stop offset="1" stop-color="hsl(${(h + 50) % 360},75%,18%)"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/><circle cx="410" cy="100" r="150" fill="#fff" opacity=".07"/><circle cx="80" cy="460" r="120" fill="#fff" opacity=".06"/><text x="256" y="215" font-size="150" text-anchor="middle">🔊</text><text x="256" y="335" font-size="78" font-weight="800" fill="#fff" text-anchor="middle" font-family="sans-serif">${t}</text><text x="256" y="405" font-size="40" fill="#fff" opacity=".85" text-anchor="middle" font-family="sans-serif" direction="rtl">${day} · ${dt.getDate()}/${dt.getMonth() + 1}</text><text x="256" y="465" font-size="34" fill="#fff" opacity=".7" text-anchor="middle" font-family="sans-serif" direction="rtl">נייעס בולעטין</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function kmWide(d) { // v195: the big player's picture for a Kol Mevaser recording — a clean wide KM graphic (name, time), no photo
  const t = hhm(d).replace(/[\u2066\u2069]/g, ''); const dt = new Date(d); const day = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'][dt.getDay()];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="500" viewBox="0 0 1000 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#25508f"/><stop offset="1" stop-color="#0c1a33"/></linearGradient></defs><rect width="1000" height="500" fill="url(#g)"/><circle cx="880" cy="70" r="210" fill="#fff" opacity=".06"/><circle cx="90" cy="470" r="170" fill="#fff" opacity=".05"/><rect x="0" y="0" width="1000" height="10" fill="#f5c518"/><text x="500" y="92" font-size="68" text-anchor="middle">🔊</text><text x="500" y="168" font-size="66" font-weight="800" fill="#fff" text-anchor="middle" font-family="sans-serif" direction="rtl">קול מבשר</text><text x="500" y="218" font-size="32" fill="#f5c518" text-anchor="middle" font-family="sans-serif" direction="rtl">נייעס בולעטין · ${t} · ${day}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function bulArt(kl) { // v196 (the user 1:34 PM): a bulletin's picture = the real photo of its first story that has one (bul_paper: matched to a news article's own photo), else none
  if (!kl) return { url: '', real: false };
  const P = bulPaper || {}; let url = '';
  try { for (const k of bulKeys(kl)) { const e = P[k]; if (e && e.im && !e.tr && !/yiddish24/i.test(e.im)) { url = e.im; break; } } } catch (e) {}
  return { url, real: !!url, d: kl.d };
}
function bulImg(kl, cls) { const a = bulArt(kl); return a.url ? `<img class="${cls || ''}" loading="lazy" src="${esc(a.url)}" alt="" onerror="this.remove()">` : ''; }
// v5: the news bulletin is simply the first card of the news feed (no separate button)
function bulCard() {
  if (lang !== 'yi') return '';
  const kl = data.listen && data.listen.items && data.listen.items[0]; if (!kl) return ''; if (Date.now() - kl.d > 24 * 36e5) return ''; // v370: stale bulletin hides itself
  const isNew = kl.d > kmSeen; const n = (kl.parts || []).length || 1;
  return `<div class="it news bul${isNew ? ' new' : ''}" data-bul="1"><button class="open" data-bul="1">${((bi) => bi ? `<span class="th"><span class="ph bulph">${bi}</span><span class="len">${n > 1 ? n + L(' טיילן', ' parts') : '▶'}</span></span>` : '')(showImg ? bulImg(kl, 'bulimg') : '')}<span class="tx"><span class="t">${isNew ? '<span class="newb">🆕</span> ' : ''}נייעס בולעטין · ${esc(hhm(kl.d))}</span><span class="x">${esc(kl.t && kl.t !== 'נייעס בולעטין' ? kl.t : 'דריקט און הערט די לעצטע נייעס')}</span></span></button><div class="bot"><span class="m">${esc(ago(kl.d))}</span><button class="hear" data-bul="1"><span>▶</span> הערן</button></div></div>`;
}
// v85 (the user 6:32 "put back the bulletin … on top and big, and put actual pictures from the scenes"): each bulletin gets a REAL photo from a heimish news story of its own hour (the article's own picture), else the drawn card
const BULPH = {}; const BULPH_P = {}; const bulUsed = new Set();
const BULOK = /^https:\/\/(www\.)?(theyeshivaworld\.com|thelakewoodscoop\.com|bechatzros\.com)\//; // sites that never print women's pictures (Kikar HaShabbat comes first, already with its picture)
const BULNOW = /פאסאזשירינ|פרוי|פרויען|מיידל|מיידלעך|מאמע|ווייב|ווייבער|אשה|נשים|כלה|רביצין|טאכטער|woman|women|girl|mother|wife|wives|daughter|bride|hochul|harris|kamala|queen|princess|actress|singer|model\b|\bshe\b|\bher\b|\bms\.|\bmrs\.|lady|ladies|sister|niece|haley|stefanik|pelosi|aoc|ocasio|meloni|von der leyen/i;
function bulPool(kl) {
  const ok = (x) => x && x.u && x.d && x.d <= kl.d + 20 * 60e3 && x.d >= kl.d - 4 * 36e5 && !BANNED.test((x.t || '') + ' ' + (x.x || '')) && !BULNOW.test((x.t || '') + ' ' + (x.t0 || '') + ' ' + (x.x || '').slice(0, 300)) && !isVid(x);
  const near = (a, b) => Math.abs(a.d - kl.d) - Math.abs(b.d - kl.d);
  const kik = ((typeof newsYi !== 'undefined' && newsYi && newsYi.items) || []).filter((x) => x.s === 'kikar' && x.im && ok(x)).sort(near);
  const site = ((data.news && data.news.items) || []).filter((x) => ok(x) && BULOK.test(x.u)).sort(near);
  return kik.slice(0, 6).concat(site.slice(0, 6));
}
function bulPhoto(kl) {
  if (!kl) return Promise.resolve(null);
  if (BULPH[kl.d] !== undefined) return Promise.resolve(BULPH[kl.d]);
  if (BULPH_P[kl.d]) return BULPH_P[kl.d];
  BULPH_P[kl.d] = (async () => {
    if (!data.news) await getApi('news');
    if (!newsYi) { try { await loadNewsYi(); } catch (e) {} }
    for (const x of bulPool(kl)) {
      let im = x.im || OGIMG[x.u];
      if (im === undefined) { try { im = (await (await fetch('/api/og?u=' + encodeURIComponent(x.u))).json()).im || ''; } catch (e) { im = ''; } OGIMG[x.u] = im; }
      if (im && !bulUsed.has(im)) { bulUsed.add(im); const tt = x.s === 'kikar' ? x.t : (title(x) || ''); const r = { im, t: /[\u05d0-\u05ea]/.test(tt) ? tt : '', s: x.s }; BULPH[kl.d] = r; return r; }
    }
    delete BULPH_P[kl.d]; return null;
  })();
  return BULPH_P[kl.d];
}
function bulFill(root) { // swap the drawn card for the scene photo once it is found
  (root || document).querySelectorAll('img[data-bulph]').forEach((img) => { const d = +img.dataset.bulph; const kl = ((data.listen && data.listen.items) || []).find((x) => x.d === d); if (!kl) return; img.removeAttribute('data-bulph'); if (!showImg) return; bulPhoto(kl).then((p) => { if (!p) return; img.onerror = () => { img.src = bulSvg(d); }; img.src = p.im; const c = img.closest('[data-kmn]'); const cap = c && c.querySelector('.bulcap'); if (cap && p.t) { cap.textContent = '📍 ' + p.t; cap.hidden = false; } }); });
}
// v139 (the user 12:21 AM Nov 2 "Kol Mevaser updated since 8:59"): Kol Mevaser's WRITTEN bulletin (Yiddish24 news/57, made by km_text_make.py → /data/km_text.json).
// When it is newer than the newest audio bulletin, it shows ON TOP of the bulletin card: time + headlines, tap a headline for its few sentences.
let kmTx = null, kmTxAt = 0;
function kmTxLoad() { if (kmTx && Date.now() - kmTxAt < 120e3) return Promise.resolve(kmTx); kmTxAt = Date.now(); return fetch('/data/km_text.json?t=' + Math.floor(Date.now() / 120e3)).then((r) => r.json()).then((j) => { kmTx = j; kmTxFill(); return j; }).catch(() => kmTx); }
function kmTxGroup() { const it = (kmTx && kmTx.items) || []; if (!it.length) return []; const top = it[0].d; return it.filter((x) => top - x.d < 40 * 60e3).slice(0, 12); }
function kmTxHTML() {
  const its = (data.listen && data.listen.items) || []; const kl = its[0]; const g = kmTxGroup();
  if (!g.length || (kl && g[0].d <= kl.d + 60e3)) return '';
  const nw = g[0].d > kmSeen;
  return `<div class="kmtx${nw ? ' new' : ''}"><div class="kmtxh"><b>${nw ? '🆕 ' : ''}📰 קול מבשר · נייעס בולעטין · ${hhm(g[0].d)}</b><small>${esc(ago(g[0].d))} · ${g.length} נייעס · ${L('געשריבן', 'written')}</small></div>` +
    g.slice(0, 4).map(kmTxRow).join('') + (g.length > 4 ? `<details class="kmtxmore"><summary>${L('ווייזט נאך', 'Show more')} ${g.length - 4} ▾</summary>${g.slice(4).map(kmTxRow).join('')}</details>` : '') +
    `<p class="srcnote">מקור: קול מבשר</p></div>`;
}
function kmTxRow(x) { return `<details class="kmtxi"><summary dir="auto">${esc(x.t)}</summary>${x.x ? `<p dir="auto">${esc(x.x).replace(/\n/g, '<br>')}</p>` : ''}</details>`; }
// v141 (the user 12:49 AM Nov 2 "these two should also have separate boxes"): the written bulletin is a TILE on the news page (badge time · N) → its own screen #/b/news/kmtx
function kmTxBadge() { const g = kmTxGroup(); return g.length ? hhm(g[0].d) : ''; }
function kmTxSub() { const g = kmTxGroup(); return g.length ? L('לייענען', 'Read') + ' · ' + g.length + ' נייעס' + '<br>' + esc(ago(g[0].d)) : L('נייעס בולעטין · געשריבן', 'Bulletin · written'); }
function kmTxPageHTML() {
  const it = (kmTx && kmTx.items) || []; const g = kmTxGroup(); if (!g.length) return `<p class="empty">${kmTx ? L('נאך נישטא קיין געשריבענער בולעטין', 'No written bulletin yet') : L('לאדט…', 'Loading…')}</p>`;
  const rest = it.filter((x) => !g.includes(x)).slice(0, 20);
  const full = (x) => `<div class="kmtxf">${showImg && x.im && !/yiddish24/i.test(x.im) ? `<img class="kmtx-im" loading="lazy" alt="" src="${esc(x.im)}" onerror="this.remove()">` : ''}<b dir="rtl">${esc(x.t)}</b><small dir="ltr">${hhm(x.d)}</small>${x.x ? `<p dir="rtl">${esc(x.x).replace(/\n/g, '<br>')}</p>` : ''}</div>`;
  return `<div class="kmtx kmtxpg"><div class="kmtxh"><b>📰 ${L('בולעטין · אידיש24', 'Bulletin · Yiddish24')} · ${hhm(g[0].d)}</b><small>${esc(ago(g[0].d))} · ${g.length} נייעס · ${L('געשריבן', 'written')}</small></div>${g.map(full).join('')}` +
    (rest.length ? `<details class="kmtxmore"><summary>🕐 ${L('פריערדיגע', 'Earlier')} · ${rest.length} ▾</summary>${rest.map(full).join('')}</details>` : '') + `<p class="srcnote">מקור: אידיש24</p></div>`;
}
function kmTxFill() { const bd = document.getElementById('kmtxbadge'); if (bd) { bd.textContent = kmTxBadge(); const sb = document.getElementById('kmtxsub'); if (sb) sb.innerHTML = kmTxSub(); } const pg = document.getElementById('kmtxpage'); if (pg) { const h = kmTxPageHTML(); if (pg.dataset.h !== h) { pg.dataset.h = h; pg.innerHTML = h; } }
  document.querySelectorAll('.kmtxph').forEach((el) => { const h = kmTxHTML(); if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } }); }
setInterval(() => { if (document.querySelector('.kmtxph, #kmtxbadge, #kmtxpage')) { kmTxAt = 0; kmTxLoad(); } }, 150e3);
function bulBigHTML(onlyBig) { // the big card (latest) + the recent ones, for the top of home and of the news box
  if (lang !== 'yi') return '';
  if (!kmTx) setTimeout(kmTxLoad, 0); else setTimeout(kmTxFill, 0);
  return `<div class="kmtxph"></div>` + bulBigHTML0(onlyBig);
}
function bulBigHTML0(onlyBig) {
  const its = (data.listen && data.listen.items) || []; const kl = its[0]; if (!kl) return '';
  const isNew = kl.d > kmSeen;
  const img = (x, cls) => `<img class="${cls}" alt="" src="${bulSvg(x.d)}" data-bulph="${x.d}">`;
  return `<section class="bulbig"><button class="bulhero${isNew ? ' new' : ''}" data-kmn="0">${img(kl, 'bulheroimg')}<span class="bulplay">▶</span><span class="bulht"><b>${isNew ? '🆕 ' : ''}🔊 נייעס בולעטין · ${hhm(kl.d)}</b><small>קול מבשר · ${esc(ago(kl.d))} · ${kl.n || (kl.parts || []).length || 1} נייעס</small><small>📰 דריקט — הערט און זעט ווי א צייטונג</small><small class="bulcap" hidden></small></span></button>` +
    (its.length > 1 && !onlyBig ? `<div class="bulrow">${its.slice(1, 8).map((x, n) => `<button class="bulsm" data-kmn="${n + 1}">${img(x, 'bulsmimg')}<span class="bulplay sm">▶</span><b>${hhm(x.d)}</b><small>${esc(ago(x.d))}</small><small class="bulcap" hidden></small></button>`).join('')}</div>` : '') + `</section>`;
}
document.addEventListener('click', (e) => { const m = e.target.closest('.bx-tnm'); if (m) { const sc = m.closest('.bx-top'); if (sc) sc.classList.add('open'); m.remove(); } });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-kmn]'); if (b) { e.stopPropagation(); e.preventDefault(); const it = data.listen && data.listen.items && data.listen.items[+b.dataset.kmn]; playKM(it); if (it) go('bul/' + it.d); } }, true); // v93 (the user 7:04): every bulletin opens its own full page
new MutationObserver(() => { if (document.querySelector('img[data-bulph]')) bulFill(); }).observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-bul]'); if (b) { e.stopPropagation(); e.preventDefault(); playKM(); } }, true);

// v5: news is switched on/off by kind, never by website name
const NEWSCATS = [['yi', 'היימישע נייעס אויף אידיש', 'Heimish news in Yiddish', 'פון די היימישע אידישע וועבסייטס', 'From heimish Yiddish outlets'], ['en', 'אידישע נייעס אויף ענגליש', 'Jewish news in English', 'אין "ענגלישע נייעס"', 'In "English news"'], ['tr', 'וועלט נייעס (איבערגעזעצט)', 'World news (translated)', 'איבערגעזעצט אויף אידיש, נאר טעקסט', 'Translated to Yiddish, text only'], ['loc', 'לאקאלע נייעס', 'Local news', 'וויליאמסבורג, בארא פארק, מאנסי, קרית יואל…', 'Williamsburg, Boro Park, Monsey, KJ…'], ['vid', 'נייעס ווידעאס', 'News videos', 'קורצע ווידעאס פון היימישע מקורות', 'Short clips from heimish outlets']];
function newsCat(i) { const s = SRC(i.s) || {}; if (i.tr) return 'tr'; if (isVid(i)) return 'vid'; if (s.area && s.area !== 'yid' && s.area !== 'world') return 'loc'; return s.lg === 'en' ? 'en' : 'yi'; }
let listMax = 40; const listQ = {};
const norm = (s) => (window.VS ? VS.fold(s) : String(s || '').toLowerCase().replace(/[\u0591-\u05C7"'״׳\-–:.,!?()]/g, '').replace(/\s+/g, ' ')); // v236: one loose matcher (vs.js)
const QH = (h, q) => (window.VS ? VS.hit(h, q) : norm(h).indexOf(q) >= 0); // v236: also the other language (pairs from the app's data) + names by sound
function qFilter(items, q) { q = norm(q).trim(); if (!q) return items; const w = q.split(' '); return items.filter((i) => { const h = norm((i.T || i.t) + ' ' + (i.x || '') + ' ' + srcName(i.s)); return w.every((x) => h.includes(x)) || (window.VS && VS.alt(h, q)); }); }
function searchBox(id, ph, val) { return `<div class="search"><input id="${id}" type="search" inputmode="search" autocomplete="off" enterkeyhint="search" placeholder="🔍 ${esc(ph)}" value="${esc(val || '')}" dir="auto"></div>`; }
async function renderList(k, quiet) {
  markVisit('c:' + k);
  const B = BOXOF(k); setHead(L(B[1], B[2]));
  const sub = subSel[k] || 'all';
  let items = itemsFor(k, sub);
  if (items === null) {
    if (!quiet) view.innerHTML = '<div class="skel"></div>'.repeat(6);
    await Promise.all((k === 'rebbe' ? ['news', 'video', 'interview'] : [API[k]]).map((a) => getApi(a)));
    if (route[1] !== k) return;
    items = itemsFor(k, sub) || [];
  }
  if (data[API[k]] && !data[API[k]].at && !loading[API[k]]) getApi(API[k]).then(() => { if (route[1] === k) renderList(k, true); });
  const textual = k === 'news' || k === 'rebbe' || k === 'local';
  const subs = k === 'news' && lang === 'yi' ? YSUB.filter((s) => s[0] === 'all' || (itemsFor('news', s[0]) || []).length) : k === 'local' ? (lang === 'yi' ? PLACES_Y : ESUB).filter((s) => s[0] === 'all' || (itemsFor('local', s[0]) || []).length) : [];
  const keep = document.activeElement && document.activeElement.id === 'lq' && $('#listbody');
  if (keep) { drawList(k, items, textual); return; }
  view.innerHTML = searchBox('lq', L('זוכט… (שרייבט א ווארט)', 'Search… (type a word)'), listQ[k]) + (textual || k === 'nvideo' || k === 'interview' ? newsTabs(k) + updLine(k) : '') + `<div id="hearwrap"></div>` + (subs.length > 1 ? `<div class="subgrid">${subs.map((s) => `<button class="sub" data-sub="${s[0]}" aria-pressed="${s[0] === sub}">${esc(s[1])}</button>`).join('')}</div>` : '') + '<div id="listbody"></div>';
  $('#lq').addEventListener('input', (e) => { listQ[k] = e.target.value; listMax = 40; drawList(k, itemsFor(k, subSel[k] || 'all') || [], textual); });
  drawList(k, items, textual);
}
function newsTabs(k) { // the news sections, always one tap away from each other
  const T = [['news', 'אלע', 'All'], ...(lang === 'yi' ? [['newsrec', '🔊 צום הערן', '🔊 To listen']] : []), ['rebbe', 'רבי׳שע', 'Rebbishe'], ['local', 'לויט ארט', 'By place'], ['nvideo', 'ווידעאס', 'Videos'], ['interview', 'אינטערוויוס', 'Interviews']].filter((t) => lang === 'yi' || t[0] !== 'rebbe');
  return `<div class="ntabs">${T.map((t) => `<button data-ntab="${t[0]}" aria-pressed="${t[0] === 'newsrec' ? k === 'news' && subSel.news === 'rec' : t[0] === k && !(k === 'news' && subSel.news === 'rec')}">${L(t[1], t[2])}</button>`).join('')}</div>`;
}
function updLine(k) { const d = data[API[k]]; let at = 0; (d && d.items || []).forEach((x) => { const t = +x.d || 0; if (t > at && t < Date.now() + 6e5) at = t; }); if (API[k] === 'news' && lang === 'yi' && newsYi && newsYi.updated) { const t = Date.parse(newsYi.updated) || 0; if (t > at) at = t; } if (!at) at = d && (d.at || d.cached); return `<div class="updl"><span>${at ? L('אפגעדעיט ', 'Updated ') + esc(ago(at)) : ''}</span><button class="pbtn" id="lrefresh">🔄 ${L('רעפרעש', 'Refresh')}</button></div>`; }
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-ntab]'); if (t) { const nk = t.dataset.ntab === 'newsrec' ? 'news' : t.dataset.ntab; if (nk === 'news') subSel.news = t.dataset.ntab === 'newsrec' ? 'rec' : 'all'; if (route[1] === nk) renderList(nk); else location.replace('#/c/' + nk); return; }
  if (e.target.closest('#lrefresh')) { pullRefresh(); }
});
async function pullRefresh() {
  if (route[0] === 's' && route[1]) { toast(L('🔄 לאדט די נייסטע…', '🔄 Loading the newest…')); const k0 = route[1]; if (srcData[k0]) srcData[k0].at = 0; renderSrc(k0); return; }
  if (route[0] === 'b') { toast(L('🔄 לאדט די נייסטע…', '🔄 Loading the newest…')); await Promise.all((HUB_API[route[1]] || []).map((a) => getApi(a, true))); render(true); return; }
  const k = route[1]; const acs = route[0] === 'h' ? ['news', 'listen'] : k === 'rebbe' ? ['news', 'video', 'interview'] : [API[k] || 'news'];
  toast(L('🔄 לאדט די נייסטע…', '🔄 Loading the newest…'));
  await Promise.all(acs.map((a) => getApi(a, true))); render(true);
}
// pull down at the top of a list to refresh
(() => { let y0 = null; let pulled = false; const ind = document.createElement('div'); ind.className = 'ptr'; ind.textContent = '🔄'; document.body.appendChild(ind);
  addEventListener('touchstart', (e) => { y0 = window.scrollY <= 0 && (route[0] === 'c' || route[0] === 'h' || route[0] === 'km' || route[0] === 's' || route[0] === 'b' || route[0] === 'papers' || !route[0]) ? e.touches[0].clientY : null; pulled = false; }, { passive: true });
  addEventListener('touchmove', (e) => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 10 && window.scrollY <= 0) { ind.style.transform = `translate(-50%, ${Math.min(dy, 110) - 50}px) rotate(${dy * 3}deg)`; ind.classList.add('show'); pulled = dy > 85; } }, { passive: true });
  addEventListener('touchend', () => { if (y0 === null) return; ind.classList.remove('show'); ind.style.transform = ''; if (pulled) pullRefresh(); y0 = null; pulled = false; }, { passive: true });
})();
function drawList(k, items, textual) {
  items = qFilter(items, listQ[k]); if (k === 'news' && subSel.news === 'rec') items = items.filter((i) => i.na || storyAudio[i.u]); cur = items;
  const hw = $('#hearwrap'); if (hw) hw.innerHTML = textual && hearable(items).length ? `<button class="hearall${hearing ? ' stop' : ''}" id="hearall">${hearing ? '⏹ ' + L('אפשטעלן', 'Stop') : '▶ ' + L('הערט אלע נייעס', 'Listen to all the news') + ' (' + (hearable(items).length + (lang === 'yi' && k === 'news' && data.listen ? 1 : 0)) + ')'}</button>` : '';
  const lb = $('#listbody'); if (!lb) return;
  lb.innerHTML = items.length ? `<div class="items">${k === 'news' && !listQ[k] && ['all', 'rec'].includes(subSel[k] || 'all') ? bulCard() : ''}${items.slice(0, listMax).map(rowHTML).join('')}</div>${items.length > listMax ? `<button class="more2" id="more2">${L('ווייזט נאך', 'Show more')} (${items.length - listMax})</button>` : ''}`
    : `<div class="empty">${listQ[k] ? L('גארנישט געפונען מיט די ווערטער.', 'Nothing found for those words.') : L("ס'נישטא יעצט קיין זאך דא.", 'Nothing here right now.')}</div>`;
}
view.addEventListener('click', (e) => {
  if (route[0] !== 'c' && route[0] !== 'km') return;
  const s = e.target.closest('[data-sub]'); if (s) { subSel[route[1]] = s.dataset.sub; listMax = 40; renderList(route[1]); return; }
  if (e.target.closest('#more2')) { listMax += 40; renderList(route[1], true); return; }
  if (e.target.closest('#hearall')) { if (hearing) stopHear(); else hearStart(withBulletin(hearable(cur)), 0); renderList(route[1], true); return; }
  const h = e.target.closest('[data-hear]'); if (h) { const i = cur[+h.dataset.hear]; const list = hearable(cur); hearStart(list, Math.max(0, list.indexOf(i))); return; }
  const o = e.target.closest('[data-open]'); if (o) { openItem(cur[+o.dataset.open]); }
});
// v158 (the user 11:05–11:17 AM): ◀ פריערדיגע / קומענדיגע ▶ in every detail/player view — moves through the list the item came from (news, KM, videos, papers,
// podcasts, shiurim…). One slim strip with two pills at the screen edges, above the bottom bar/player; swipe left/right on a news story does the same.
let NAV = null;
function navSet(list, i, open) { NAV = Array.isArray(list) && list.length > 1 && i >= 0 && i < list.length ? { list: list.slice(), i, open, h: location.hash || '#/' } : null; setTimeout(navPaint, 60); }
function navGo(d) { if (!NAV) return; const j = NAV.i + d; if (d > 0 && j >= NAV.list.length) { const mo = anMore(NAV.list[NAV.list.length - 1], NAV.list, (x) => !x.km); if (mo.length) NAV.list = NAV.list.concat(mo); } /*v252n*/ if (j < 0 || j >= NAV.list.length) { toast(d > 0 ? L('דאס איז די לעצטע', 'That was the last one') : L('דאס איז די ערשטע', 'That is the first one')); return; } NAV.i = j; try { NAV.open(NAV.list[j], j, true); } catch (e) { console.error(e); } setTimeout(navPaint, 80); }
function navWanted() {
  if (!NAV) return false; const h = location.hash || '#/';
  const bigP = !$('#player').hidden && !$('#player').classList.contains('mini');
  if (bigP) return true;
  if (h !== NAV.h && /^#\/(read|pdf|bul)/.test(h)) return true;
  if (!$('#audio').hidden && aNow && (npOpen || /^#\/(read|bul|km)/.test(h)) && NAV.list.some((x) => x && (x.a === aNow.a || x.na === aNow.a || (x.a && aNow.a && String(aNow.a).includes(encodeURIComponent(x.a))))) && h !== NAV.h) return true;
  return false;
}
function navPaint() {
  let s = document.getElementById('navpn');
  if (!s) { s = document.createElement('div'); s.id = 'navpn'; s.innerHTML = `<button id="navnext" aria-label="Next">◀ ${L('קומענדיגע', 'Next')}</button><span id="navpos"></span><button id="navprev" aria-label="Previous">${L('פריערדיגע', 'Previous')} ▶</button>`; document.body.appendChild(s);
    s.querySelector('#navnext').addEventListener('click', (e) => { e.stopPropagation(); navGo(1); }); s.querySelector('#navprev').addEventListener('click', (e) => { e.stopPropagation(); navGo(-1); }); }
  const on = navWanted(); s.hidden = !on; if (!on) return;
  s.querySelector('#navpos').textContent = (NAV.i + 1) + ' / ' + NAV.list.length;
  s.querySelector('#navprev').disabled = NAV.i <= 0; s.querySelector('#navnext').disabled = NAV.i >= NAV.list.length - 1;
  const bigP = !$('#player').hidden && !$('#player').classList.contains('mini'); let b = 8;
  if (bigP) b = 8; else { const ab = $('#audio'); const tb = $('#tabbar'); const pm = $('#player');
    if (!ab.hidden) b = Math.max(b, window.innerHeight - ab.getBoundingClientRect().top + 6);
    if (!pm.hidden && pm.classList.contains('mini')) b = Math.max(b, window.innerHeight - pm.getBoundingClientRect().top + 6);
    if (tb && getComputedStyle(tb).display !== 'none') b = Math.max(b, tb.getBoundingClientRect().height + 6); }
  s.style.bottom = b + 'px';
  document.body.classList.toggle('hasnav', true);
}
setInterval(navPaint, 700); window.addEventListener('hashchange', () => setTimeout(navPaint, 120));
{ let x0 = 0, y0 = 0, t0 = 0; document.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) { t0 = 0; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
  document.addEventListener('touchend', (e) => { if (!t0 || !NAV || route[0] !== 'read') return; const t = e.changedTouches[0]; const dx = t.clientX - x0, dy = t.clientY - y0; if (Date.now() - t0 < 700 && Math.abs(dx) > 70 && Math.abs(dy) < 45) navGo(dx < 0 ? 1 : -1); t0 = 0; }, { passive: true }); }
function openItemNav(i) { const viaRead = route[0] === 'read'; if (viaRead && !i.pdf && !i.km && !isVid(i) && !i.a && !i.na) { histAdd(i); readItem = i; window.scrollTo(0, 0); render(); return; } openItem(i, 0, true); }
function openItem(i, _n, viaNav) { if (!i) return; if (!viaNav) { const L0 = Array.isArray(cur) ? cur : []; const n = L0.indexOf(i); if (n >= 0) navSet(L0, n, openItemNav); else if (NAV && !NAV.list.includes(i)) NAV = null; } histAdd(i); if (i.pdf) { pdfItem = i; go('pdf'); return; } if (i.mv && route[1] === 'nvideo') { playVideo({ ...i, vu: i.mv }); return; } if (!i.km && !isVid(i) && !i.a && i.na && lang === 'yi' && opt.tapPlay !== false) { const list = hearable(cur); const ix = list.indexOf(i); if (ix >= 0) hearStart(list, ix); else playAudio({ s: i.s, t: '🎙 ' + (i.T || i.t), a: i.na }); readItem = i; go('read'); return; } if (i.km) playKM(i); else if (isVid(i)) playVideo(i, anRest(i, (x) => isVid(x) && !x.pdf)); else if (i.a) playAudio(i, undefined, anRest(i, (x) => x.a && !isVid(x) && !x.km && !x.pdf)); else { readItem = i; go('read'); } } /*v252n*/

// ---------- Kol Mevaser page ----------
async function renderKM() {
  setHead('נייעס בולעטין');
  const its = (data.listen && data.listen.items) || (await getApi('listen')) || [];
  if (route[0] !== 'km') return;
  if (!data.news) { getApi('news').then(() => { if (route[0] === 'km') renderKM(); }); }
  const iv = (itemsFor('interview') || []).filter((i) => i.s === 'y24s').slice(0, 15);
  const vid = (itemsFor('nvideo') || []).filter((i) => i.s === 'y24v').slice(0, 10);
  const rec = (data.news ? data.news.items : []).filter((x) => x.na && title(x) && !BANNED.test(x.t)).slice(0, 24).map((x) => ({ ...x, T: title(x) }));
  cur = [...iv, ...vid]; kmRec = rec;
  const nf = newsAudio && newsAudio.yi; const kl = its[0]; const isNew = kl && kl.d > kmSeen; const nw = newerStories(kl);
  const pic = (x) => '<span class="ph kmart">' + (showImg ? bulImg(x, 'bulimg') : '<img src="/icons/icon-192.png" alt="">') + '<i>🔊</i></span>';
  const story = (x, n) => `<div class="kmst"><button class="kmpic" data-kmrec="${n}">${showImg && x.im ? `<img loading="lazy" src="${esc(x.im)}" alt="" onerror="this.remove()">` : ''}<span class="kmov"><b dir="auto">${esc(x.T)}</b><small>🎙 ${L('דריקט צו הערן', 'Tap to listen')}${x.len ? ' · ' + mmss(x.len) : ''} · ${esc(ago(x.d))}</small></span><span class="kmplayic">▶</span></button>${x.mv ? `<button class="kmvid" data-kmvid="${n}">🎬 ${L('ווידעא פון דעם', 'Video of this')}</button>` : ''}</div>`;
  view.innerHTML = `${kl && showImg ? `<button class="kmhero" id="kmplay2">${bulImg(kl, 'kmheroimg')}<span class="kmherot"><b>🔊 נייעס בולעטין · ${hhm(kl.d)}</b><small>${esc(ago(kl.d))} · ${L('דריקט צו הערן', 'Tap to listen')}</small></span><span class="kmplayic">▶</span></button>` : ''}<button class="kmbig${isNew ? ' new' : ''}" id="kmplay"><span class="ic">🔊</span><span class="tx"><b>${isNew ? '🆕 ' : ''}הערט דעם לעצטן בולעטין</b><small>${kl ? hhm(kl.d) + ' · ' + esc(ago(kl.d)) + ' · ' + kl.n + (kl.n === 1 ? L(' טייל', ' part') : L(' טיילן', ' parts')) + (nw.length ? ' · דערנאך ' + nw.length + ' נייעס 🎙' : '') : '…'}</small></span><span class="go">▶</span></button>
    ${rec.length ? `<div class="sech">🎙 ${L('נייעס צום הערן — דריקט אויף א נייעס', 'News to hear — tap a story')}</div><div class="kmgrid">${rec.map(story).join('')}</div>` : (data.news ? '' : '<div class="skel"></div>'.repeat(3))}
    ${nf ? `<button class="kmbig" id="newsaudio" style="background:var(--gold)"><span class="ic">🎙</span><span class="tx"><b>${esc(nf.title || 'היינטיגע נייעס')}</b><small>${esc(ago(Date.parse(newsAudio.updated)))}${nf.dur ? ' · ' + mmss(nf.dur) : ''}</small></span><span class="go">▶</span></button>` : ''}
    ${its.length > 1 ? `<div class="sech">פריערדיגע בולעטינס</div><div class="items">${its.slice(1, 12).map((x, n) => `<div class="it"><button class="open" data-km="${n + 1}"><span class="th">${pic(x)}<span class="len">▶</span></span><span class="tx"><span class="t">נייעס בולעטין · ${hhm(x.d)}</span><span class="m">${esc(ago(x.d))} · ${x.n} ${x.n === 1 ? 'טייל' : 'טיילן'}</span></span></button></div>`).join('')}</div>` : ''}
    ${iv.length ? `<div class="sech">🎤 אינטערוויוס און שמועסן</div><div class="items">${iv.map((i, n) => rowHTML(i, n)).join('')}</div>` : ''}
    ${vid.length ? `<div class="sech">📺 ווידעאס</div><div class="items">${vid.map((i, n) => rowHTML(i, n + iv.length)).join('')}</div>` : ''}
    <p class="znote">א נייער בולעטין קומט ארויף עטליכע מאל א טאג (בערך יעדע 1–3 שעה). די אפ טשעקט יעדע ${refreshMin} מינוט און ווייזט 🆕 ווען א נייער קומט אן.</p>
    <p class="srcnote">מקור פון די רעקארדינגס: קול מבשר</p>`;
}

// ---------- v93 (the user 7:04 "when I go into a bulletin … open it on the full page … also videos from the scene"): one bulletin's own full page ----------
let bulStories = [], bulVids = [];
// v104 (the user 7:47 "Kol Mevaser like a paper"): the bulletin full page — while he talks, the story he is on NOW: its picture,
// headline and every word he says (timed transcript from tx_make.py, picture from bul_paper_make.py), highlighted and scrolling with the audio
// v175 (the user 4:04 PM, karaoke): words grouped in sentences (end mark, a pause > 0.9 s, or 28 words); the sentence being said is highlighted, a tap on it plays from there
function txSents(w) { const s = []; let c = 0; let n = 0; for (let i = 0; i < (w || []).length; i++) { s.push(c); n++; if (/[.?!:׃]["'״]?$/.test(w[i][2] || '') || (w[i + 1] && w[i + 1][0] - w[i][1] > 0.9) || n >= 28) { c++; n = 0; } } return s; }
let bulSent = []; let bulLastS = -1; let npSent = []; let npLastS = -1;
let bulPaper = null; let bulPaperAt = 0; const bulTx = {}; let bulKl = null; let bulCur = 0; let bulCurD = 0; let bulWords = []; let bulLastW = -1; let bulLineTop = -1;
async function bulPaperLoad() { if (bulPaper && Date.now() - bulPaperAt < 300e3) return bulPaper; try { bulPaper = (await (await fetch('/data/bul_paper.json?t=' + Math.floor(Date.now() / 300e3))).json()).k || {}; bulPaperAt = Date.now(); bulDropTraffic(bulPaper); } catch (e) { bulPaper = bulPaper || {}; } return bulPaper; }
async function bulTxGet(k) { const c = bulTx[k]; if (c && (c.t || Date.now() - c.at < 120e3)) return c.t; let t = null; if (bulPaper && !bulPaper[k]) { await bulPaperLoad(); if (!bulPaper[k]) { bulTx[k] = { t, at: Date.now() }; return t; } } /* v112: no 404 for a story whose text isn't made yet */ try { const r = await fetch('/tx/' + k + '.json?t=' + Math.floor(Date.now() / 300e3)); if (r.ok) t = await r.json(); } catch (e) {} bulTx[k] = { t, at: Date.now() }; return t; }
const bulKeys = (kl) => (kl.parts || [kl.a]).map((p) => txKeyOf(p));
function bulPlayingIdx(kl) { if (!kl || !aNow || aNow.s !== 'km') return -1; return bulKeys(kl).indexOf(txKeyOf(aud.currentSrc || aud.getAttribute('src') || '')); }
function bulHead(kl, n) { const k = bulKeys(kl)[n]; const P = bulPaper || {}; const t = bulTx[k] && bulTx[k].t; return (P[k] && P[k].h) || (t && t.headline) || ''; } // v108: never a made-up "נייעס N" title
function bulPlayFrom(kl, n) { const parts = kl.parts || [kl.a]; const nm = 'נייעס בולעטין · ' + hhm(kl.d).replace(/[\u2066\u2069]/g, ''); const bim = bulArt(kl).url; playAudio({ s: 'km', t: nm + ' · ' + (n + 1) + '/' + parts.length, a: parts[n], im: bim, _og: 1, d: kl.d, _bd: kl.d }, 0, parts.slice(n + 1).map((p, k) => ({ s: 'km', t: nm + ' · ' + (n + k + 2) + '/' + parts.length, a: p, im: bim, _og: 1, d: kl.d, _bd: kl.d }))); if (kl === (data.listen.items || [])[0]) { kmSeen = kl.d; store.set('kmseen', kmSeen); } }
async function renderBul(dd) {
  setHead('📰 קול מבשר');
  const its = (data.listen && data.listen.items) || (await getApi('listen')) || [];
  if (route[0] !== 'bul') return;
  const kl = its.find((x) => String(x.d) === String(dd)) || its[0];
  if (!kl) { view.innerHTML = `<div class="skel"></div><p class="empty">${L('לאדט…', 'Loading…')}</p>`; return; }
  await bulPaperLoad(); if (route[0] !== 'bul') return;
  const parts = kl.parts || [kl.a]; const keys = bulKeys(kl);
  const pi = bulPlayingIdx(kl); if (pi >= 0) bulCur = pi; else if (bulCurD !== kl.d) bulCur = 0; bulCurD = kl.d; bulKl = kl;
  const P = bulPaper || {};
  const thumb = (n) => { const im = showImg && P[keys[n]] && P[keys[n]].im; return im ? `<img loading="lazy" alt="" src="${esc(im)}" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'📰'}))">` : '<i>📰</i>'; };
  const older = its.filter((x) => x !== kl).slice(0, 6);
  view.innerHTML = `<div class="bpaper" data-d="${kl.d}">
    <div class="bp-top"><button class="bp-back" id="bulback"><i>‹</i> ${L('צוריק', 'Back')}</button><b>📰 ${L('קול מבשר', 'Kol Mevaser')} ${hhm(kl.d)}</b><button class="bp-x" id="bulx" aria-label="${L('צומאכן', 'Close')}">✕</button></div>
    <div class="bp-pl"><button class="bp-nav" data-bpn="1" aria-label="${L('פריער', 'Previous')}">⏮</button><button class="bulpp" id="bulpp">▶</button><button class="bp-nav" data-bpn="-1" aria-label="${L('ווייטער', 'Next')}">⏭</button><div class="bulsk"><input type="range" id="bulseek" dir="ltr" min="0" max="1000" value="0" aria-label="Position"><small id="bultime" dir="ltr"></small></div></div>
    <article class="bp-story" id="bpstory"></article>
    ${parts.length > 1 ? `<div class="bp-h" id="bplh"${parts.some((p, n) => bulHead(kl, n)) ? '' : ' hidden'}>🗞️ ${L('אלע נייעס אין דעם בולעטין', 'All the stories in this bulletin')} · ${parts.length}</div><div class="bp-list">${parts.map((p, n) => `<button class="bp-it" data-bpit="${n}" aria-current="${n === bulCur}"${bulHead(kl, n) ? '' : ' hidden'}><span class="bp-th">${thumb(n)}</span><span class="bp-itt"><small>${n + 1}</small><b dir="rtl">${esc(bulHead(kl, n))}</b></span></button>`).join('')}</div>` : ''}
    ${older.length ? `<div class="bp-h">🕐 ${L('פריערדיגע בולעטינס', 'Earlier bulletins')}</div><div class="bp-old">${older.map((x) => `<button class="chip" data-bpold="${x.d}">${hhm(x.d)} · ${esc(ago(x.d))}</button>`).join('')}</div>` : ''}
    <p class="srcnote">מקור: קול מבשר · ${L('דער טעקסט איז אויסגעשריבן אויטאמאטיש, ס׳קען זיין טעותים', 'Text written out automatically, may have mistakes')}</p></div>`;
  bulStory(); bulSync();
  // fetch the other stories' transcripts in the background, so their headlines fill in
  keys.forEach((k, n) => { if (!(P[k] && P[k].h)) bulTxGet(k).then((t) => { const bt = view.querySelector(`[data-bpit="${n}"]`); if (bt && t && t.headline) { bt.querySelector('b').textContent = t.headline; bt.hidden = false; const h = $('#bplh'); if (h) h.hidden = false; } }); });
}
async function bulStory() {
  const box = $('#bpstory'); const kl = bulKl; if (!box || !kl) return;
  const n = bulCur; const keys = bulKeys(kl); const k = keys[n]; const parts = kl.parts || [kl.a]; const P = bulPaper || {};
  view.querySelectorAll('[data-bpit]').forEach((b) => b.setAttribute('aria-current', String(+b.dataset.bpit === n)));
  const im = showImg && P[k] && P[k].im;
  const hd = bulHead(kl, n); const pic = im ? `<img class="bp-img" alt="" src="${esc(im)}" onerror="this.remove()">` : (hd ? `<div class="bp-card bp-c${n % 4}"><span dir="rtl">${esc(hd)}</span></div>` : '');
  box.innerHTML = `${pic}<div class="bp-n">${L('נייעס', 'Story')} ${n + 1} ${L('פון', 'of')} ${parts.length}${bulPlayingIdx(kl) === n && !aud.paused ? ' · <b class="bp-live">🔊 ' + L('יעצט', 'Now') + '</b>' : ''}</div>${hd && !im ? '' : `<h2 class="bp-hl" dir="rtl">${esc(hd)}</h2>`}<div class="bp-tx" id="bptx" dir="rtl"><div class="skel"></div></div>`;
  bulWords = []; bulLastW = -1; bulLineTop = -1; bulSent = []; bulLastS = -1;
  const t = await bulTxGet(k); if (bulKl !== kl || bulCur !== n || !$('#bptx')) return;
  const tx = $('#bptx');
  if (!t || !(t.w || []).length) { tx.innerHTML = `<p class="bp-none">📝 ${L('דער טעקסט פון דעם בולעטין ווערט יעצט אויסגעשריבן — אין עטליכע מינוט איז ער דא. מען קען שוין הערן.', 'The text of this bulletin is being written out now — it will be here in a few minutes. You can already listen.')}</p>`; return; }
  if (t.headline && !(P[k] && P[k].h)) { const hl = box.querySelector('.bp-hl'); if (hl) hl.textContent = t.headline; if (!im && !box.querySelector('.bp-card')) box.insertAdjacentHTML('afterbegin', `<div class="bp-card bp-c${n % 4}"><span dir="rtl">${esc(t.headline)}</span></div>`); if (!im) { const h2 = box.querySelector('.bp-hl'); if (h2 && box.querySelector('.bp-card')) h2.remove(); } }
  bulWords = t.w; bulSent = txSents(bulWords); tx.innerHTML = bulWords.map((w, i) => `<span data-bw="${i}" data-s="${bulSent[i]}">${esc(w[2])}</span>`).join(' '); // v175: sentence groups (tap = play from there)
  bulTick();
}
function bulTick() {
  if (route[0] !== 'bul' || !bulKl) return;
  const pi = bulPlayingIdx(bulKl);
  if (pi >= 0 && pi !== bulCur) { bulCur = pi; bulStory(); return; }
  if (pi !== bulCur || !bulWords.length) return;
  const tx = $('#bptx'); if (!tx) return;
  const t = aud.currentTime; let lo = 0; let hi = bulWords.length - 1; let k = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (bulWords[m][0] <= t + 0.05) { k = m; lo = m + 1; } else hi = m - 1; }
  if (k === bulLastW) return;
  tx.querySelectorAll('.on').forEach((e) => e.classList.remove('on'));
  if (k > bulLastW) for (let i = Math.max(0, bulLastW); i <= k; i++) { const e = tx.children[i]; if (e) e.classList.add('past'); } else tx.querySelectorAll('.past').forEach((e, i) => { if (+e.dataset.bw > k) e.classList.remove('past'); });
  bulLastW = k; if (k < 0) return;
  const el = tx.children[k]; if (!el) return; el.classList.add('on');
  if (bulSent[k] !== bulLastS) { tx.querySelectorAll('.son').forEach((e) => e.classList.remove('son')); tx.querySelectorAll(`[data-s="${bulSent[k]}"]`).forEach((e) => e.classList.add('son')); bulLastS = bulSent[k]; } // v175: the sentence being said
  if (el.offsetTop !== bulLineTop) { bulLineTop = el.offsetTop; tx.scrollTo({ top: Math.max(0, el.offsetTop - tx.offsetTop - tx.clientHeight / 3), behavior: 'smooth' }); }
}
setTimeout(() => ['timeupdate', 'play', 'pause', 'loadedmetadata'].forEach((ev) => aud.addEventListener(ev, bulTick)), 0);
view.addEventListener('click', (e) => { const b = e.target.closest('[data-ruen]'); if (!b) return; e.preventDefault(); e.stopPropagation(); // v178: English story audio from the roundup — this one, then every following one
  const all = [...document.querySelectorAll('[data-ruen]')]; const n = all.indexOf(b); const list = all.map((x) => ({ u: x.dataset.ruen, T: x.dataset.rut, t: x.dataset.rut, s: '' })); hearStart(list, Math.max(0, n)); }, true);
window.shNav = { clear: () => { NAV = null; }, open: (n) => { const x = (nbList || [])[n]; if (x) openItem(x, 0, true); } }; window.shNb = () => ({ list: (nbList || []).map((x) => ({ s: x.s, u: x.u, d: x.d, T: x.T, k: x._k, xs: x._xs, pic: x._pic })), nav: NAV ? NAV.i : -1 }); window.shRua = () => RUA; window.picErr = picErr; // for tests
window.shBul = () => ({ cur: bulCur, t: aud.currentTime, paused: aud.paused, src: String(aud.currentSrc || '').slice(-36) }); // for tests

// v106 (the user 7:54 "don't separate by WHERE it comes from — only by WHAT it is"; 7:58 "lots of boxes, on top a line of all the new things"):
// the news box = a 🆕 row of the newest, then big boxes by TYPE; each box = one merged list from all sources, newest first, no duplicates
const NBOX = [['bul', '📻', 'קול מבשר בולעטין', 'Kol Mevaser bulletins'], ['hear', '🎧', 'הערן', 'Listen'], ['read', '📝', 'לייענען', 'Read'], ['upd', '⚡', 'לעצטע אפדעיטס', 'Latest updates'], ['papers', '🗞️', 'צייטונגען', 'Papers'], ['week', '📰', 'וואכנבלעטער', 'Weekly papers'], ['pics', '📸', 'בילדער', 'Pictures'], ['vids', '🎬', 'ווידעאס', 'Videos']];
let nbList = []; let nbTop = []; window.__nbList = () => nbList; // v161: QA hook (read-only)
// v120 (the user 8:50 + 9:08 PM "the weekly free papers from the street … a separate box in the news, from all areas"): 📰 וואכנבלעטער — cover grid by area → full-screen page reader (swipe, pinch-zoom); hidden pages = gray box
let WKD = null; let wkArea = store.get('wkarea', '');
async function wkLoad() { if (WKD && Date.now() - WKD._t < 15 * 60e3) return WKD; try { const j = await (await fetch('/data/weeklies.json?h=' + Math.floor(Date.now() / 9e5), { cache: 'no-cache' })).json(); j._t = Date.now(); WKD = j; } catch (e) { WKD = WKD || { papers: [] }; } return WKD; }
const wkUrl = (D, p) => (p ? (/^https?:/.test(p) ? p : (D.base || '/') + p) : '');
const wkFmtDate = (s) => { try { const d = new Date(s + 'T12:00:00'); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); } catch (e) { return s || ''; } };
async function renderWeeklies() {
  setHead(L('וואכנבלעטער', 'Weekly papers'));
  const D = await wkLoad(); if (!(route[0] === 'b' && route[1] === 'news' && route[2] === 'week')) return;
  if (route[3]) return wkReader(D, route[3], +(route[4] || 1));
  const papers = (D.papers || []).filter((p) => p.issues && p.issues.length);
  const areas = [...new Set(papers.map((p) => p.area).filter(Boolean))];
  const shown = papers.filter((p) => !wkArea || p.area === wkArea);
  const card = (p) => { const i = p.issues[0]; const cv = wkUrl(D, i.cover); return `<button class="wk-c" data-wkp="${esc(p.key)}"><span class="wk-cv" style="aspect-ratio:${(i.pages[0] && i.pages[0].w) || 720}/${(i.pages[0] && i.pages[0].h) || 990}">${cv ? `<img loading="lazy" alt="" src="${esc(cv)}">` : '<span class="wk-hid">' + L('בילד באהאלטן', 'Image hidden') + '</span>'}${Date.now() - new Date(i.date + 'T12:00:00') < 3 * 864e5 ? '<em class="wk-new">' + L('נייע', 'New') + '</em>' : ''}</span><b dir="rtl">${esc(p.name)}</b><small>${esc(i.parsha || '')}${i.parsha ? ' · ' : ''}${esc(wkFmtDate(i.date))}</small><small class="wk-m">${esc(p.area || '')} · ${i.n_pages || i.pages.length} ${L('זייטן', 'pages')}</small></button>`; };
  view.innerHTML = `<div class="nbx wkx"><button class="nb-back" data-nbgo=""><i>‹</i> ${L('צוריק', 'Back')}</button>
    <div class="nb-h">${L('וואכנבלעטער', 'Weekly papers')} <small>${shown.length}</small></div>
    <div class="chips wk-chips"><button class="chip${!wkArea ? ' on' : ''}" data-wka="">${L('אלע', 'All')}</button>${areas.map((a) => `<button class="chip${wkArea === a ? ' on' : ''}" data-wka="${esc(a)}">${esc(a)}</button>`).join('')}</div>
    ${shown.length ? `<div class="wk-grid">${shown.map(card).join('')}</div>` : `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>`}
    <p class="srcnote">${esc(D.credit || '')}</p></div>`;
}
function wkReader(D, key, start) {
  const p = (D.papers || []).find((x) => x.key === key); const i = p && p.issues[0]; if (!i) { location.replace('#/b/news/week'); return; }
  setHead(p.name);
  const pg = (x) => `<div class="wk-pg" data-n="${x.n}">${x.hidden || !x.img ? `<div class="wk-hid" style="aspect-ratio:${x.w || 720}/${x.h || 990}">${L('בילד באהאלטן', 'Image hidden')}</div>` : `<div class="wk-zm"><img loading="lazy" decoding="async" alt="" width="${x.w || 720}" height="${x.h || 990}" src="${esc(wkUrl(D, x.img))}"></div>`}</div>`;
  view.innerHTML = `<div class="wk-rd"><div class="wk-bar"><button class="nb-back" data-wkback="1"><i>‹</i> ${L('צוריק', 'Back')}</button><b dir="rtl">${esc(p.name)}</b><small>${esc(i.parsha || '')}</small><span class="wk-cnt" id="wkcnt">1 / ${i.pages.length}</span></div>
    <div class="wk-strip" id="wkstrip" dir="rtl">${i.pages.map(pg).join('')}</div><p class="wk-tip">${L('סווייפט צו בלעטערן · צוויי פינגער צו מאכן גרעסער', 'Swipe to turn · pinch to zoom')}</p></div>`;
  const st = $('#wkstrip'); const n = i.pages.length;
  const idx = () => Math.min(n - 1, Math.max(0, Math.round(Math.abs(st.scrollLeft) / Math.max(1, st.clientWidth))));
  st.addEventListener('scroll', () => { const c = $('#wkcnt'); if (c) c.textContent = (idx() + 1) + ' / ' + n; }, { passive: true });
  if (start > 1) setTimeout(() => { st.scrollLeft = -(start - 1) * st.clientWidth; }, 50);
  // pinch-zoom on a page: two fingers scale the page (1×–4×); zoomed, one finger pans; double-tap toggles 2×
  let z = null;
  const setZ = (box, s) => { s = Math.max(1, Math.min(4, s)); box.style.width = (s * 100) + '%'; box.parentNode.classList.toggle('zoomed', s > 1.02); box._s = s; st.classList.toggle('locked', s > 1.02); };
  st.addEventListener('touchstart', (e) => { const box = e.target.closest('.wk-zm'); if (!box || e.touches.length !== 2) return; const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); z = { box, d, s: box._s || 1 }; }, { passive: true });
  st.addEventListener('touchmove', (e) => { if (!z || e.touches.length !== 2) return; e.preventDefault(); const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); setZ(z.box, z.s * d / z.d); }, { passive: false });
  st.addEventListener('touchend', () => { z = null; }, { passive: true });
  let lastTap = 0; st.addEventListener('click', (e) => { const box = e.target.closest('.wk-zm'); if (!box) return; const t = Date.now(); if (t - lastTap < 320) { setZ(box, (box._s || 1) > 1.02 ? 1 : 2); lastTap = 0; } else lastTap = t; });
}
view.addEventListener('click', (e) => {
  if (!(route[0] === 'b' && route[1] === 'news' && route[2] === 'week')) return;
  const a = e.target.closest('[data-wka]'); if (a) { wkArea = a.dataset.wka; store.set('wkarea', wkArea); renderWeeklies(); return; }
  const c = e.target.closest('[data-wkp]'); if (c) { go('b/news/week/' + c.dataset.wkp); return; }
  if (e.target.closest('[data-wkback]')) { if (history.length > 1) history.back(); else location.hash = '#/b/news/week'; }
});

const nbWords = (t) => new Set(norm(t).split(' ').filter((w) => w.length > 2));
function nbDedupe(arr) { const seen = []; const ims = new Map(); const us = new Set(); // v176: a merged copy keeps the station/Ivelt credit of the copy it swallowed ("מקור: וויליאמסבורג 365 · NY Post")
  const keepXs = (k, x) => { try { if (k && x && x.s && x.s !== k.s && (XSTN[x.s] || (x._xs || []).length)) { k._xs = [...new Set([...(k._xs || []), ...(XSTN[x.s] ? [x.s] : []), ...(x._xs || [])])].filter((s) => s !== k.s); } } catch (e) {} };
  return arr.filter((x) => { if (!x || !x.T || (x.u && us.has(x.u))) return false; if (x.im && ims.has(x.im)) { keepXs(ims.get(x.im), x); return false; } const w = nbWords(x.T); for (const v of seen) { let c = 0; w.forEach((y) => { if (v.w.has(y)) c++; }); if (c >= 3 && c / Math.max(1, Math.min(w.size, v.w.size)) >= 0.5) { keepXs(v.x, x); return false; } } seen.push({ w, x }); if (x.im) ims.set(x.im, x); if (x.u) us.add(x.u); return true; }); }
function xsCredit(i) { try { return ((i && i._xs) || []).filter((s) => XSTN[s] && s !== i.s).map((s) => L(XSTN[s][1], XSTN[s][2])).join(' · '); } catch (e) { return ''; } }
// v147 (the user 8:2x "EVERY news item must have a picture"): a vision-checked photo when one exists — its own, or the same story's photo from
// another station (matched by words) — else a neutral drawn tile per category/source (no people). Made here as SVG, nothing to download.
const FBC = { world: ['🌍', '#1f6fa8', '#173a63', 'וועלט', 'World'], israel: ['🕍', '#2a7a6a', '#14403a', 'ארץ ישראל', 'Eretz Yisroel'], jewish: ['✡️', '#6a4ab0', '#2d1d63', 'אידישע וועלט', 'Jewish world'], ny: ['🗽', '#a8661a', '#4a2a08', 'ניו יארק', 'New York'], km: ['🔊', '#1f3f73', '#0e1d38', 'קול מבשר', 'Kol Mevaser'] /* v195: a clean Kol Mevaser news graphic, never someone else's photo */, news: ['📰', '#3a4a6a', '#1a2236', 'נייעס', 'News'] };
const FBCACHE = {};
function newsFallback(cat, label) {
  const c = FBC[cat] || FBC.news; const lb = label || L(c[3], c[4]); const k = (cat || 'news') + '|' + lb; if (FBCACHE[k]) return FBCACHE[k];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs><rect width="320" height="240" fill="url(#g)"/><circle cx="270" cy="40" r="70" fill="#fff" opacity=".07"/><circle cx="40" cy="220" r="90" fill="#fff" opacity=".06"/><text x="160" y="120" font-size="92" text-anchor="middle" dominant-baseline="middle">${c[0]}</text><text x="160" y="210" font-size="26" font-weight="700" fill="#fff" fill-opacity=".9" text-anchor="middle" font-family="Arial, sans-serif">${esc(lb)}</text></svg>`;
  return (FBCACHE[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
const PICW = /(^|\s)(און|פון|דער|די|דאס|איז|מיט|אויף|וואס|ווי|זיך|נישט|האט|זענען|ביי|אז|א|צו|נאך|פאר|ער|זיי|מען|היינט|גייט|זאגט|the|a|an|of|to|in|on|and|for|is|was|with|at|by|from|as|that|after|says|said)(?=\s|$)/g;
function picWords(s) { return new Set(String(s || '').toLowerCase().replace(/[^\w\u0590-\u05ff\s]/g, ' ').replace(PICW, ' ').split(/\s+/).filter((w) => w.length > 2)); }
let nbDataCache = null; let PICPOOL = null; let PICPOOLat = 0;
function picPool() { // vision-checked photos we already hold: roundup bullets (today/week/now) + the photo-checked top stories
  if (PICPOOL && Date.now() - PICPOOLat < 60e3) return PICPOOL; const out = [];
  const addB = (b) => { if (b && b.img && b.t) out.push({ w: picWords((b.h || '') + ' ' + b.t), im: b.img }); };
  [RU, RUX.day, RUX.week].forEach((r) => { if (r) { (r.items_yi || []).forEach(addB); (r.items_en || []).forEach(addB); } });
  try { const top = (nbDataCache && nbDataCache.top) || []; top.forEach((x) => { if (x.im) out.push({ w: picWords((title(x) || x.t || '') + ' ' + (x.x || '')), im: x.im }); }); } catch (e) {}
  PICPOOL = out; PICPOOLat = Date.now(); return out;
}
function picFor(text) { return ''; /* v195 (the user Nov 3 12:23 PM "the actual picture"): never another story's photo */ } function picFor0(text) { const w = picWords(text); if (w.size < 2) return ''; let best = null; let bs = 0;
  for (const p of picPool()) { let c = 0; w.forEach((x) => { if (p.w.has(x)) c++; }); const s = c / Math.max(3, Math.min(w.size, p.w.size)); if (c >= 2 && s > bs) { bs = s; best = p; } }
  return best && bs >= 0.34 ? best.im : ''; }
function picImg(src, cat, label, cls, topic) { if (src && /yiddish24/i.test(src)) src = ''; /* v197: never a Yiddish24 picture */ if (!src && cat === 'km') return ''; /* v196 (the user 1:34 PM "take away this symbol"): no KM graphic — a real photo or nothing */ const fb = newsFallback(cat, label); const tp = topic && topic !== src ? topic : ''; return `<img class="${cls || ''}" loading="lazy" decoding="async" alt="" src="${esc(src || tp || fb)}" ${tp ? `data-tp="${esc(tp)}" ` : ''}onerror="picErr(this,'${fb}')">`; } // v176: a failed outside picture → the Commons topic photo, and only then the neutral card
function picErr(im, fb) { try { const tp = im.getAttribute('data-tp'); if (tp && !im.dataset.tpt) { im.dataset.tpt = 1; im.src = tp; return; } im.onerror = null; im.src = fb; } catch (e) {} }
// v167 (the user 2:27 PM "the picture by Kol Mevaser should not be the Kol Mevaser logo; it should be a picture from the scene"): first a vision-checked photo we hold for the
// SAME story (km_text / news_top / translated news, incl. scene photos found on other sites by scene_pics.py), then the topic match, and the last resort is a neutral TOPIC card — never the station card.
let PBU = null; let PBUAt = 0; function pbuLoad() { if (PBU && Date.now() - PBUAt < 300e3) return Promise.resolve(PBU); PBUAt = Date.now(); return fetch('/data/pics_by_url.json?t=' + Math.floor(Date.now() / 300e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && typeof j === 'object') PBU = j.items || j; return PBU; }).catch(() => PBU); } // v176: checked pictures by story URL (scene_pics.py) for the live lists
function chkIm(i) { try { const u = i.u || ''; if (u && PBU && PBU[u]) return PBU[u]; const id = (u.match(/yiddish24\.com\/news\/\d+\/(\d+)/) || [])[1] || i.id;
  const a = (kmTx && kmTx.items) || []; for (const x of a) if (x.im && id && String(x.id) === String(id)) return x.im;
  const b = (nbDataCache && nbDataCache.top) || []; for (const x of b) if (x.im && u && x.u === u) return x.im;
  const c = (typeof newsYi !== 'undefined' && newsYi && newsYi.items) || []; for (const x of c) if (x.im && u && x.u === u) return x.im; } catch (e) {} return ''; }
const TOPC = [['israel', /ישראל|ירושלים|בני ברק|תל אביב|נתניהו|עזה|חמאס|כנסת|ממשלה|צה"ל|israel|jerusalem|gaza/i], ['ny', /ניו יארק|ברוקלין|וויליאמסבורג|בארא פארק|מאנסי|לעיקוואוד|מאמדאני|סיטי|new york|brooklyn|williamsburg/i], ['jewish', /רבי|אידן|אידיש|חסיד|ישיבה|שול|ביהמ"ד|ת"ת|כולל|גבאי|שליט"א|זצ"ל|rebbe|jewish/i], ['world', /רוסלאנד|אוקריינע|איראן|אייראפע|כינע|ענגלאנד|פראנקרייך|דייטשלאנד|russia|ukraine|iran|europe|china/i]];
function topicCat(t) { for (const [k, r] of TOPC) if (r.test(t || '')) return k; return 'news'; }
// v174 (the user 4:04 PM "a real picture, not the Shtetele logo"): the last fallback is a REAL topic/place photo (site/img/topic, Wikimedia Commons, vision-checked: no people)
const TOPIX = /*TOPIX*/{"wburg":["wburg-1.webp","wburg-2.webp","wburg-3.webp"],"kj":["kj-1.webp","kj-2.webp","kj-3.webp"],"monsey":["monsey-1.webp"],"lakewood":["lakewood-2.webp"],"brooklyn":["brooklyn-1.webp","brooklyn-2.webp","brooklyn-3.webp"],"nyc":["nyc-1.webp","nyc-2.webp","nyc-3.webp"],"cityhall":["cityhall-1.webp","cityhall-2.webp"],"court":["court-2.webp","court-3.webp"],"police":["police-1.webp"],"subway":["subway-1.webp","subway-2.webp","subway-3.webp"],"whitehouse":["whitehouse-1.webp","whitehouse-2.webp","whitehouse-3.webp"],"capitol":["capitol-1.webp"],"vote":["vote-1.webp","vote-2.webp","vote-3.webp"],"jerusalem":["jerusalem-1.webp","jerusalem-2.webp"],"knesset":["knesset-1.webp","knesset-2.webp"],"israel":["israel-1.webp","israel-2.webp","israel-3.webp"],"russia":["russia-1.webp"],"iran":["iran-1.webp","iran-2.webp"],"europe":["europe-1.webp"],"snow":["snow-1.webp","snow-2.webp","snow-3.webp"],"rain":["rain-1.webp"],"storm":["storm-1.webp","storm-2.webp","storm-3.webp"],"ambulance":["ambulance-1.webp"],"hospital":["hospital-1.webp","hospital-2.webp"],"plane":["plane-1.webp","plane-2.webp"],"stocks":["stocks-1.webp","stocks-2.webp","stocks-3.webp"],"highway":["highway-1.webp","highway-2.webp","highway-3.webp"],"shul":["shul-1.webp","shul-2.webp"],"tech":["tech-1.webp","tech-2.webp"],"news":["news-2.webp"]}/*TOPIX*/;
const TOPH = [['snow', /שניי|snow|blizzard/i], ['storm', /שטורעם|הוריקעין|טארנאדא|ווינטן|storm|hurricane|tornado/i], ['rain', /רעגן|פארפלייצ|flood|rain/i],
  ['firetruck', /פייער|פייערמאן|fdny|fire\b|blaze/i], ['ambulance', /הצלה|אמבולאנס|פארוואונדעט|אקסידענט|צונויפשטויס|ambulance|hatzolah|injured|crash/i], ['hospital', /שפיטאל|דאקטאר|מעדיצינ|hospital|doctor|medical|health/i],
  ['wburg', /וויליאמסבורג|williamsburg/i], ['boropark', /בארא ?פארק|boro ?park|borough park/i], ['kj', /קרית יואל|מאנרא|kiryas joel|monroe/i], ['monsey', /מאנסי|ראקלאנד|monsey|rockland/i], ['lakewood', /לעיקוואוד|לייקוואוד|lakewood/i],
  ['vote', /וואלן|אילעקשן|שטימען|באלאט|מידטערם|election|vote|ballot|midterm/i], ['scotus', /סופרים קאורט|העכסטע געריכט|supreme court/i], ['court', /געריכט|ריכטער|קאורט|פראצעס|אנקלאג|judge|court|trial|lawsuit|indict/i],
  ['police', /פאליס|ארעסט|nypd|police|arrest/i], ['cityhall', /מעיאר|סיטי האל|סיטי קאונסיל|מאמדאני|mayor|city hall|city council|mamdani/i], ['subway', /סאבוועי|mta|subway/i], ['highway', /טראפיק|הייוועי|ראוט \d|traffic|highway|expressway/i],
  ['plane', /עראפלאן|פליגער|לופטפעלד|פלי |airport|flight|plane|airline/i], ['capitol', /קאנגרעס|סענאט|קאפיטאל|congress|senate|capitol/i], ['whitehouse', /ווייסע הויז|טראמפ|פרעזידענט|white house|trump|president/i],
  ['stocks', /בערזע|סטאק|וואל סטריט|עקאנאמיע|ביזנעס|stock|wall street|economy|business|market/i], ['money', /געלט|דאלער|טעקס|שטייער|בודזשעט|tax|budget|dollar|price/i], ['tech', /טעכנאלאג|אינטערנעט|קאמפיוטער|tech|internet|computer|\bai\b/i],
  ['bneibrak', /בני ברק|bnei brak/i], ['jerusalem', /ירושלים|כותל|jerusalem|kotel/i], ['knesset', /כנסת|נתניהו|ממשלה|knesset|netanyahu/i], ['israel', /ארץ ישראל|ישראל|תל אביב|israel|tel aviv/i],
  ['ukraine', /אוקריינ|אוקראינ|קיעוו|ukrain|kyiv|kiev/i], ['russia', /רוסלאנד|מאסקווע|פוטין|russia|moscow|putin|kremlin/i], ['iran', /איראן|iran|tehran/i], ['europe', /אייראפע|ענגלאנד|לאנדאן|פראנקרייך|דייטשלאנד|europe|london|britain|france|germany/i],
  ['brooklyn', /ברוקלין|brooklyn/i], ['nyc', /ניו יארק|new york|nyc|manhattan/i], ['shul', /שול|בית המדרש|ביהמ"ד|רבי |אדמו"ר|חסיד|rebbe|synagogue/i], ['seforim', /ספר|ספרים|ישיבה|כולל|תלמוד|yeshiva|torah/i]];
function topicPhoto(t) { return ''; } /* v195 (the user Nov 3): no generic topic photos — the story's own picture or the neutral card */ // TDZ-safe (the first render can run before these consts)
function topicPhoto0(t) { t = String(t || ''); const pick = (k) => { const a = TOPIX[k] || []; if (!a.length) return ''; let h = 0; for (let n = 0; n < t.length; n++) h = (h * 31 + t.charCodeAt(n)) | 0; return '/img/topic/' + a[Math.abs(h) % a.length]; };
  for (const [k, r] of TOPH) if (r.test(t)) { const p = pick(k); if (p) return p; } return pick('news'); }
const LOGO_RE = /logo|favicon|icon[-_.]|avatar|placeholder|default[-_.]|no[-_]?image|site[-_]?image|\.svg(\?|$)/i; // v178: never a source/station logo as a story picture
let IMUSE = {}; // v178: a picture used by 3+ different stories is a station/category card (e.g. Yiddish24's 'רשות הרבים · נייעס' card), never a story photo
function imGeneric(u) { return !!u && (IMUSE[u] || 0) >= 3; }
function imFix(u) { return typeof u === 'string' ? u.replace(/\/ace\/branded_news\/\d+\//, '/ace/standard/1024/') : u; } // v178: BBC's 'branded' picture carries a BBC NEWS logo strip — the plain one
function nbPicSrc(i) { if (i.im && /yiddish24/i.test(i.im)) i.im = ''; if (i.im && /branded_news/.test(i.im)) i.im = imFix(i.im); const ok = showImg && i.im && !LOGO_RE.test(i.im) && !imGeneric(i.im) && !((XSTN[i.s] || /^y24|^km/.test(String(i.s || ''))) && !i._chk) && (i._chk || (sources[i.s] && sources[i.s].img === true)); if (ok) return { src: i.im, cat: 'news' }; const txt = (i.T || '') + ' ' + (i.x || i.sum || ''); const c0 = showImg ? chkIm(i) : ''; const c = c0 && !/yiddish24/i.test(c0) ? c0 : ''; if (c) return { src: c, cat: 'news' }; return { src: '', cat: (i._kmb || i._k === 'bul' || i._k === 'kmclip') ? 'km' : (i._cat || topicCat(txt)) }; } // v195: own picture only, else the neutral card
function nbPic(i) { if (i._k === 'bul' && showImg) { const b = bulImg(i, ''); if (b) { i._pic = bulArt(i).url; i._pcat = 'km'; return b; } } const p = nbPicSrc(i); i._pic = p.src; i._pcat = p.cat; i._pcard = ''; return picImg(p.src, p.cat, undefined, undefined, showImg ? topicPhoto((i.T || '') + ' ' + (i.x || i.sum || '')) : ''); } // v147: never an empty box · v149: the detail view reuses i._pic / i._pcat
function yItem(i) { if (!i || i._yf) return i; i._yf = 1; const ours = i.tr || /^tr_/.test(String(i.s || '')) || i.s === 'ru' || (i._k === 'kmclip' && /^KM_/.test(String(i.key || ''))); const f = ours ? yfix : yenc; if (i.T) i.T = f(i.T); if (i.t && typeof i.t === 'string') i.t = f(i.t); if (i.sum) i.sum = f(i.sum); if (i.x) i.x = f(i.x); if (i.b && typeof i.b === 'string') i.b = f(i.b); return i; } // v180: spelling pass on what a row shows
function nbCard(i, n) { yItem(i); return `<button class="nc" data-ni="${n}"><span class="nc-p">${nbPic(i)}${i._k === 'vid' || i._k === 'aud' || i._k === 'bul' || i._k === 'kmclip' ? '<span class="nc-pl">▶</span>' : ''}</span><span class="nc-t"><b dir="rtl">${esc(i.T)}</b>${((fl) => fl ? `<small class="nc-fl" dir="${/[\u0590-\u05ff]/.test(fl) ? 'rtl' : 'ltr'}">${esc(fl)}</small>` : '')(firstLine(i.sum || i.x || '', i.T))}<small class="m">${esc(ago(i.d))}${i._k === 'kmclip' ? ' · 🔊 ' + L('מקור: קול מבשר', 'Source: Kol Mevaser') : ''}${i.s && i._k !== 'bul' && i._k !== 'kmclip' ? ' · ' + L('מקור: ', 'Source: ') + esc(xsCredit(i) ? xsCredit(i) + ' · ' : '') + esc(((x) => (SRC(x).y || SRC(x).n) ? srcName(x) : '')(String(i.s).replace(/^tr_/, '')) || (/[\u0590-\u05ff]/.test(i.sn || '') ? i.sn : '') || L('וועלט נייעס', 'World news')) : ''}</small></span></button>`; }
// v144 (the user 7:28 AM Nov 2): every Kol Mevaser news type = its own box on the news page. [category on yiddish24.com/news/N, icon, yi, en, sub yi, sub en, preview rows]
// (news/310 = the half-hourly voice bulletin and news/57 = the written one have their own boxes; news/58 = the once-a-day show; news/153 traffic stays out per the user v110; news/260 הכל בכל + shmuesn → אינטערעסאנט; news/311 scene clips → the pictures+videos box)
const KMTY = [['59', '📋', 'סך הכל פון די נייעס', "The day's news summary", 'יעדן אוונט · הערן', 'every evening · listen', 2], ['302', '🏘️', 'רשות הרבים', 'Reshus Harabim', 'היימישע נייעס · הערן', 'local news · listen', 3], ['61', '🏛️', 'פאליטישע נייעס', 'Political news', 'יואל פעלזן · הערן', 'Yoel Felsen · listen', 2], ['97', '💼', 'ביזנעס נייעס', 'Business news', 'האנדל מיט הענדל · הערן', 'listen', 2], ['138', '🌦️', 'וועטער בליצן', 'Weather flashes', 'הערן', 'listen', 2], ['271', '🎙️', 'אן-עדזש נייעס', 'On Edge news', 'גערשי שווארץ · הערן', 'Gershy Schwarcz · listen', 2]];
let KMTYD = store.get('kmty', {}) || {}; let kmTyDone = false; let kmTyP = null; let kmTyAt = 0;
function kmTyLoad() {
  if (kmTyP) return kmTyP; if (kmTyDone && Date.now() - kmTyAt < 4 * 60e3) return Promise.resolve(false);
  kmTyP = Promise.all(KMTY.map(async (t) => { try { const r = await fetch('/api/s/y24n' + t[0]); const j = await r.json(); const its = noTraffic(j.items || j || []).filter((x) => x && x.t && !BANNED.test(x.t + ' ' + (x.x || ''))).slice(0, 30); const old = JSON.stringify((KMTYD[t[0]] || []).map((x) => x.u)); KMTYD[t[0]] = its; return old !== JSON.stringify(its.map((x) => x.u)); } catch (e) { return false; } }))
    .then((ch) => { kmTyDone = true; kmTyAt = Date.now(); kmTyP = null; try { store.set('kmty', KMTYD); } catch (e) {} return ch.some(Boolean); });
  return kmTyP;
}
function kmAudioUrl(p) { const m = String(p || '').match(/^\/api\/au\?u=(.+)$/); return m && /cloudfront\.yiddish24\.com/.test(decodeURIComponent(m[1])) ? '/km-audio?u=' + m[1] : p; } // v149: KM sound through our own streaming route
function kmClipKey(p) { let u = String(p || ''); if (u.includes('u=')) u = decodeURIComponent(u.split('u=')[1]); const b = u.split('?')[0].split('/').pop().replace(/\.(mp3|mp4|m4a|wav)$/i, ''); return b.replace(/[^A-Za-z0-9_-]/g, '_'); }
function kmAllAudio0(D) { // v149 (the user 8:32 + 8:51 AM, hotline 113): Kol Mevaser = ONLY the voice bulletin (news/310, the ~15-min updates) — one row per story (one clip each), headline + first line + the story's own picture
  const seen = new Set(); const out = []; const bp = bulPaper || {};
  (D.bul || []).filter((x) => !x.show && /news\/310/.test(x.u || '')).forEach((x) => {
    const parts = x.parts || [x.a]; const nm = L('קול מבשר בולעטין', 'Kol Mevaser bulletin') + ' · ' + hhm(x.d).replace(/[\u2066\u2069]/g, '');
    parts.forEach((p, n) => { const k = kmClipKey(p); if (!k || seen.has(k)) return; seen.add(k); const e = bp[k] || {}; if (e.tr) return; // traffic reports out (the user Nov 1)
      if (krisk((e.h || '') + ' ' + (e.s || ''))) return; // v198: never 'קריסקעלער'
      if (/^וועטער/.test(e.h || '')) return; // weather is not news
      const ep = +(k.match(/_(\d{10})$/) || [])[1]; const d = ep ? ep * 1000 : x.d;
      const T = e.h || (nm + (parts.length > 1 ? ' · ' + (n + 1) + '/' + parts.length : ''));
      out.push({ s: 'km', t: T, T, sum: e.s || '', a: kmAudioUrl(p), u: (x.u || '') + '#' + k, d, _bd: x.d, _n: n, key: k, _k: 'kmclip', _kmb: 1, km: 1, _chk: e.im && !/yiddish24/i.test(e.im) ? 1 : 0, im: e.im && !/yiddish24/i.test(e.im) ? e.im : '', x: e.s || '' }); // v196: the photo of the same story from a news article's own picture (bul_paper), else no picture
    });
  });
  // v154 (the user 9:20 AM "it should be the same" as their app): their WRITTEN בולעטין (news/57) too — picture (vision-checked) + our first line, tap = read
  ((kmTx && kmTx.items) || []).forEach((x) => { if (!x || !x.t || BANNED.test(x.t + ' ' + (x.x || ''))) return; const u = 'https://www.yiddish24.com/news/57/' + x.id; if (seen.has(u)) return; seen.add(u);
    out.push({ s: 'y24n57', sn: 'קול מבשר', t: x.t, T: x.t, x: x.x || '', b: x.x || '', u, d: +x.d, _bd: +x.d, _n: 0, sum: x.s || '', im: x.im || '', _chk: x.im ? 1 : 0, _k: 'kmt1', _kmb: 1 }); });
  // v155 (the user 9:34 AM "On Kol Mevaser I hear the audio … make sure it's in order"): their other audio news (58 אידישע נייעס, 12 interviews, 260 הכל בכל) by real time
  ((kmNa && kmNa.items) || []).forEach((x) => { if (!x || !x.a || !x.t || dropCat(x) || BANNED.test(x.t) || krisk(x.t + ' ' + (x.show || '')) || String(x.c) === '58') return; /* v158: not the daily show 'נייעס און קרישקעלעך' */ const u = 'https://www.yiddish24.com/news/' + x.c + '/' + x.id; if (seen.has(u)) return; seen.add(u);
    const mins = x.len ? Math.max(1, Math.round(x.len / 60)) : 0;
    out.push({ s: 'km', t: x.t, T: x.t, sum: '🔊 ' + x.show + (mins ? ' · ' + mins + ' ' + L('מינוט', 'min') : ''), x: '', a: kmAudioUrl('/api/au?u=' + encodeURIComponent(x.a)), u, d: +x.d, _bd: +x.d, _n: 0, key: 'na' + x.id, _k: 'kmclip', _kmb: 1, km: 1, _chk: 0, im: '' }); });
  return out.sort((a, b) => (b._bd - a._bd) || (a._n - b._n));
}
let kmNa = null; let kmNaAt = 0;
function kmNaLoad() { if (kmNa && Date.now() - kmNaAt < 120e3) return Promise.resolve(kmNa); kmNaAt = Date.now(); return fetch('/data/km_newsaud.json?t=' + Math.floor(Date.now() / 120e3)).then((r) => r.json()).then((j) => { kmNa = j; return j; }).catch(() => kmNa); }
function kmTyItems(cat) { const seen = new Set(); return (KMTYD[cat] || []).filter((x) => x.u && !seen.has(x.u) && seen.add(x.u)).map((x) => { let T = String(title(x) || x.t || '').trim(); const m = T.match(/^([^:]{2,30}):\s*(.{6,})$/); if (m) T = m[2]; T = T.replace(/…$/, ''); const a = x.na || x.a; return { ...x, T, na: a, _k: a ? 'aud' : (isVid(x) ? 'vid' : 'read') }; }).sort((a, b) => (b.d || 0) - (a.d || 0)); }
function kmDayWord(d) { try { const f = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(t)); const k = f(d); if (k === f(Date.now())) return L('היינט', 'today'); if (k === f(Date.now() - 864e5)) return L('נעכטן', 'yesterday'); const n = new Date(new Date(d).toLocaleString('en-US', { timeZone: 'America/New_York' })).getDay(); return L(['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'][n], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][n]); } catch (e) { return ''; } }
const ZEML = /זעמל|זמל|zeml|zemel|zembl|y24v267|video\/items\/267/i; // v158 (the user 10:35 + 10:47 AM): no Zeml videos anywhere in the news
// v166 (the user 12:55 PM "add Williamsburg 365"; 1:47 PM ZemelVIN Telegram): two more news stations, made on our side (w365_make.py, tg_make.py) — Yiddish headline + first lines, checked photos only, 48 h
const XST = {}; function xsLoad(k, force) { const s = XST[k]; if (s && !force && Date.now() - s.at < 5 * 60e3) return Promise.resolve(s.j); return fetch('/data/' + k + '.json?t=' + Math.floor(Date.now() / 120e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.items) XST[k] = { j, at: Date.now() }; return XST[k] ? XST[k].j : null; }).catch(() => (XST[k] ? XST[k].j : null)); }
const XSTN = { ahblick: ['📰', 'א בליק', 'Ah Blick', 'ahblick', 'מקור: א בליק', 'linear-gradient(135deg,#7a4b2a,#3d2414)'], ivelt: ['💬', 'אייוועלט', 'Ivelt', 'ivelt', 'מקור: אייוועלט', 'linear-gradient(135deg,#3b6e8f,#1b3347)'], w365: ['🏙️', 'וויליאמסבורג 365', 'Williamsburg 365', 'w365', 'מקור: Williamsburg 365 (williamsburg365.com) · איבערגעזעצט אויף אידיש', 'linear-gradient(135deg,#b0302a,#4a1512)'], zemelvin: ['📣', 'זעמל VIN', 'Zemel VIN', 'zemelvin', 'מקור: ZemelVIN (טעלעגראם)', 'linear-gradient(135deg,#2a8ac0,#123c5a)'], dmonroe: ['📰', 'דעילי מאנרא · Daily Monroe', 'Daily Monroe · דעילי מאנרא', 'dmonroe', 'מקור: Daily Monroe · איבערגעזעצט אויף אידיש', 'linear-gradient(135deg,#2f8a4a,#123a20)'] }; // v169 (the user 3:07 PM): Daily Monroe, same company as W365
function xsItems(k) { const j = XST[k] && XST[k].j; const m = XSTN[k]; return ((j && j.items) || []).filter((x) => x.T && fresh48(x) && !BANNED.test(x.T + ' ' + (x.x || ''))).map((x) => ({ T: x.T, t: x.T, sum: x.x || '', x: x.x || '', b: x.b || '', u: x.u, d: x.d, s: m[3], sn: k === 'zemelvin' ? 'ZemelVIN (טעלעגראם)' : k === 'dmonroe' ? 'Daily Monroe' : 'וויליאמסבורג 365', im: x.im || '', _chk: 0 /* v178 (the user 6:31 PM: a W365 'W' logo as the story picture): a station's own picture shows only once the photo check passed it (pics_by_url / news_top) */, _k: 'read', ...(k === 'w365' || k === 'dmonroe' ? { tr: 1 } : {}), ...(x.tv ? { _tgv: 1 } : {}) })); }
let IVD = null; let IVat = 0;
function ivLoad(force) { if (IVD && !force && Date.now() - IVat < 5 * 60e3) return Promise.resolve(IVD); return fetch('/data/ivelt.json?t=' + Math.floor(Date.now() / 120e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.items) { IVD = j; IVat = Date.now(); } return IVD; }).catch(() => IVD); }
async function nbMedia0(D) { // v151 (the user 8:53 AM "only scene videos … like NBC News … not a podcast"): ONLY real news footage (data/news_media.json — model-checked titles, vision-checked thumbnails) + vision-checked news photos
  let nm = null; try { nm = await (await fetch('/data/news_media.json?t=' + Math.floor(Date.now() / 120e3))).json(); } catch (e) {}
  let vids = [];
  if (nm && nm.items) { vids = nm.items.filter((x) => (x.vu || x.v) && x.T && !BANNED.test(x.T) && !ZEML.test(x.T + ' ' + (x.u || '') + ' ' + (x.s || ''))).map((x) => ({ T: x.T, t: x.T, ...(x.v ? { v: x.v } : { vu: x.vu }), d: x.d, s: x.s === 'yt' ? '' : x.s, u: x.u, im: x.im || '', _chk: x.im ? 1 : 0, _k: 'vid', ...(x.ch ? { sum: x.ch } : {}) })); } // v158: + heimish news channels' clips (YouTube, plays in our player); Zeml never
  else { let sv = []; try { sv = await browseCtx('news').sceneVids(); } catch (e) {} vids = sv.map((x) => ({ ...x, T: x.T || x.t, _k: 'vid', im: '' })); }
  const pics = (D.top || []).filter((x) => x.im && x.T).map((x) => ({ ...x, _k: 'read', _chk: 1 }));
  const seen = new Set();
  const byD = (a, b) => (b.d || 0) - (a.d || 0); const ok = (x) => x.T && !BANNED.test(x.T) && !(x.u && seen.has(x.u)) && (!x.u || seen.add(x.u)); return [...vids.filter(ok).sort(byD), ...pics.filter(ok).sort(byD)].slice(0, 150); // v158: videos first (the user 10:47 AM "a lot of news videos"), then pictures
}
function nbMediaTile(x, n) { const vid = x._k === 'vid' || x._k === 'vid2'; const pic = showImg ? nbPic(x) : `<i>${vid ? '🎬' : '📰'}</i>`; /* v151: same picture rule as every news line (checked photo, matched photo, or the drawn tile) */ return `<button class="nb3-mt" data-ni="${n}"><span class="nb3-mp">${pic}${vid ? '<span class="nc-pl">▶</span>' : ''}</span><small dir="rtl">${esc(x.T)}</small><small class="nb3-ma">${esc(ago(x.d))}</small></button>`; }
// v144b (the user 7:57 AM Nov 2): "היינטיגע נייעס" + "די וואך'ס נייעס" — data/roundup_day.json / roundup_week.json from roundup_archive.py (every half-hour roundup kept, one story once)
const RUX = { day: null, week: null }; const RUXat = {};
function ruxLoad(k, force) { if (RUX[k] && !force && Date.now() - (RUXat[k] || 0) < 5 * 60e3) return Promise.resolve(RUX[k]); return fetch('/data/roundup_' + k + '.json?t=' + Math.floor(Date.now() / 60e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.items_yi) { RUX[k] = j; RUXat[k] = Date.now(); } return RUX[k]; }).catch(() => RUX[k]); }
/* v240 rs */ // v240 (the user 11:38 AM Nov 8 2026: "only once a day ... only the main news from the day ... all together, not separate by the sources — only one box ... the same with the week")
const RSYI = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת']; const RSEN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function rsDay(iso, en, wd) { try { const t = new Date(iso + 'T12:00:00Z'); const md = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(t); return (wd ? (en ? RSEN : RSYI)[t.getUTCDay()] + ' · ' : '') + `<bdi dir="ltr">${md}</bdi>`; } catch (e) { return esc(iso); } }
function rsWhen(span, k, en) { const sp = String(span || '').split('/'); return k === 'day' ? rsDay(sp[0], en, true) : rsDay(sp[0], en, false) + ' – ' + rsDay(sp[sp.length - 1], en, false); }
function rsBody(rec, en) { const s = (en ? rec.story_en : rec.story_yi) || rec.story_yi || {}; const bad = (t) => typeof BANNED !== 'undefined' && BANNED.test(t || '');
  const ps = (s.paras || []).filter((t) => t && !bad(t)).map((t) => `<p>${esc(t)}</p>`).join('');
  const im = rec.img && showImg ? `<img class="rs-im" src="${esc(rec.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  const src = (s.src || []).length ? `<div class="rs-src">${en ? 'Sources' : 'מקורות'}: ${esc((s.src || []).join(' · '))}</div>` : '';
  return (s.h && !bad(s.h) ? `<h3 class="rs-h">${esc(s.h)}</h3>` : '') + im + `<div class="rs-t">${ps}</div>` + src; }
function rsBox(r, k, en) { const when = rsWhen(r.span, k, en);
  const note = k === 'day' ? (en ? 'A new one every evening at 9 PM' : 'א נייער יעדן אוונט 9 אזייגער') : (en ? 'A new one every Friday at 12 noon, before Shabbos' : 'א נייער יעדן פרייטאג 12 אזייגער, פאר שבת');
  return `<article class="rs-box" dir="${en ? 'ltr' : 'rtl'}"><div class="rs-d">${k === 'day' ? '📅' : '🗓️'} ${when}</div>${rsBody(r, en)}<div class="rs-up">${en ? 'Written' : 'געשריבן'} <bdi dir="ltr">${esc(ruTime(r.updated))}</bdi> · ${note}</div></article>`; }
const RSA = {};
function rsArch(k, cur) { const draw = () => { const el = document.getElementById('rsarch'); const a = RSA[k]; if (!el || !a) return; const en = ruLang === 'en';
    const old = (a.items || []).filter((x) => x && x.span !== cur && x.story_yi); if (!old.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="rs-ah" dir="${en ? 'ltr' : 'rtl'}">${k === 'day' ? (en ? 'Earlier days' : 'פריערדיגע טעג') : (en ? 'Earlier weeks' : 'פריערדיגע וואכן')}</div>` + old.map((x) => `<details class="rs-old" dir="${en ? 'ltr' : 'rtl'}"><summary>${k === 'day' ? '📅' : '🗓️'} ${rsWhen(x.span, k, en)}</summary><div class="rs-box rs-in">${rsBody(x, en)}</div></details>`).join(''); };
  if (RSA[k]) draw();
  fetch('/data/roundup_' + k + '_arch.json?t=' + Math.floor(Date.now() / 600e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.items) { RSA[k] = j; draw(); } }).catch(() => {}); }
function rsCss() { if (document.getElementById('rscss')) return; const st = document.createElement('style'); st.id = 'rscss';
  st.textContent = '.rs-box{background:#fff;border-radius:14px;padding:14px 14px 10px;margin:10px 0;box-shadow:0 1px 4px rgba(0,0,0,.08);overflow-wrap:anywhere;max-width:100%;box-sizing:border-box;color:#1d2433;text-align:start}'
    + '.rs-d{font-size:13px;color:#5a6575;margin-bottom:6px}.rs-h{font-size:19px;line-height:1.35;margin:0 0 10px;font-weight:800}'
    + '.rs-im{display:block;width:100%;max-height:220px;object-fit:cover;border-radius:10px;margin:0 0 12px}'
    + '.rs-t p{font-size:17px;line-height:1.6;margin:0 0 12px}.rs-src{font-size:12px;color:#6a7484;border-top:1px solid #e6e9ee;padding-top:8px;margin-top:4px}'
    + '.rs-up{font-size:12px;color:#8a93a1;margin-top:6px}.rs-ah{font-weight:800;font-size:15px;margin:18px 4px 6px;color:#3a4454}'
    + '.rs-old{text-align:start;background:#fff;border-radius:12px;margin:8px 0;box-shadow:0 1px 3px rgba(0,0,0,.06);overflow:hidden}.rs-old summary{padding:12px 14px;font-weight:700;cursor:pointer;list-style-position:inside}'
    + '.rs-old .rs-in{box-shadow:none;margin:0;border-top:1px solid #eef0f3;border-radius:0}'
    + 'body.dark .rs-box,body.dark .rs-old{background:#1e2430;color:#e8ecf2}';
  document.head.appendChild(st); }
function ruxRender(k) {
  const box = document.getElementById('ruxbox'); if (!box) return; const r = RUX[k]; const en = ruLang === 'en';
  const tg = `<span class="ru-tg" role="group"><button data-rulang="yi" class="${en ? '' : 'on'}">אידיש</button><button data-rulang="en" class="${en ? 'on' : ''}">English</button></span>`;
  const ttl = k === 'day' ? (en ? "Today's news" : 'היינטיגע נייעס') : (en ? "This week's news" : "די וואך'ס נייעס");
  const head = `<div class="ru-h"><b>${ttl}</b>${tg}</div>`;
  if (!r) { box.innerHTML = head + `<p class="ru-empty">${en ? 'Loading…' : 'לאדט…'}</p>`; return; }
  if (r.story && r.story_yi) { rsCss(); box.innerHTML = head + rsBox(r, k, en) + `<div id="rsarch" class="rs-arch"></div>`; rsArch(k, r.span); return; } /* v240 rs */
  const its = (en ? r.items_en : r.items_yi) || []; const yi = r.items_yi || []; const enl = r.items_en || [];
  const pick = (i) => (en && enl[i] && enl[i].t ? enl[i] : yi[i]);
  let body = '';
  if (r.digest) { // v147: ONE summary of the day (built 9 PM) / of the week (built Friday) — grouped by part
    const parts = [['world', '🌍'], ['israel', '🕍'], ['jewish', '✡️'], ['ny', '🗽']];
    body = parts.map(([c, ic]) => { const idx = yi.map((x, i) => (x.c === c ? i : -1)).filter((i) => i >= 0); if (!idx.length) return '';
      const r2 = { items_yi: idx.map((i) => yi[i]), items_en: idx.map((i) => pick(i)) }; return `<div class="ru-eh">${ic} ${esc(RUCAT[c] ? RUCAT[c][en ? 1 : 0] : c)}</div><ul class="ru-l" dir="${en ? 'ltr' : 'rtl'}">${ruList(r2)}</ul>`; }).join('');
    const sp = String(r.span || ''); const d0 = Date.parse((sp.split('/').pop() || '') + 'T12:00:00-05:00');
    box.innerHTML = head + `<div class="ru-when" dir="${en ? 'ltr' : 'rtl'}">🕒 ${k === 'day' ? (en ? 'Summary of ' : 'סך הכל פון ') + esc(kmDayWord(d0)) : (en ? 'Summary of the week' : "סך הכל פון די וואך")} · ${its.length} ${en ? 'stories' : 'נייעס'} · ${en ? 'made' : 'געמאכט'} <bdi dir="ltr">${esc(ruTime(r.updated))}</bdi></div>` + body
      + `<p class="ru-cr" dir="${en ? 'ltr' : 'rtl'}">${en ? 'In our own words, from all the day\'s roundups · every story once' : 'אין אונזערע אייגענע ווערטער · פון אלע איבערבליקן · יעדע נייעס איינמאל'}</p>`;
    return;
  }
  if (k === 'week') { // grouped by day, newest first
    const days = []; yi.forEach((x, i) => { const dk = ruDay(x.d); let g = days.find((y) => y.k === dk); if (!g) { g = { k: dk, idx: [] }; days.push(g); } g.idx.push(i); });
    body = days.map((g, n) => { const r2 = { items_yi: g.idx.map((i) => yi[i]), items_en: g.idx.map((i) => pick(i)) }; const lbl = kmDayWord(Date.parse(g.k + 'T12:00:00-05:00')); return `<details${n === 0 ? ' open' : ''} dir="${en ? 'ltr' : 'rtl'}"><summary>📅 ${esc(lbl)} · ${g.idx.length} ${en ? 'items' : 'נייעס'}</summary><ul class="ru-l">${ruList(r2)}</ul></details>`; }).join('');
  } else body = `<ul class="ru-l" dir="${en ? 'ltr' : 'rtl'}">${ruList({ items_yi: yi, items_en: yi.map((x, i) => pick(i)) })}</ul>`;
  box.innerHTML = head + `<div class="ru-when" dir="${en ? 'ltr' : 'rtl'}">🕒 ${its.length} ${en ? 'stories' : 'נייעס'} · ${k === 'day' ? (en ? 'everything from today, all stations' : 'אלעס פון היינט, פון אלע סטעישנס') : (en ? 'the last 7 days, all stations' : 'די לעצטע 7 טעג, פון אלע סטעישנס')}</div>` + (its.length ? body : `<p class="ru-empty">${en ? 'Nothing yet' : 'נאך נישטא'}</p>`)
    + `<p class="ru-cr" dir="${en ? 'ltr' : 'rtl'}">${en ? 'In our own words, from the half-hourly roundups' : 'אין אונזערע אייגענע ווערטער · פון די איבערבליקן יעדע האלבע שעה'}</p>`;
}
view.addEventListener('click', (e) => { if (e.target.closest('[data-rulang]') && document.getElementById('ruxbox')) setTimeout(() => ruxRender(route[2] === 'rweek' ? 'week' : 'day'), 0); });
// v161 (the user 12:46 PM "the news has to be updated, the corona news is way too old"): every news list shows only the last 48 h, newest first; no dateless items
const msOf = (d) => { let n = typeof d === 'string' && !/^\d+$/.test(d) ? Date.parse(d) : +d; if (!n || isNaN(n)) return 0; if (n < 1e12) n *= 1000; return n; };
const fresh48 = (x) => { const n = msOf(x && x.d); return n > 0 && Date.now() - n <= 48 * 36e5 && n <= Date.now() + 36e5; };
async function nbAllList(D) { return ((await nbAllList0(D)) || []).filter(fresh48).sort((p, q) => msOf(q.d) - msOf(p.d)); }
async function nbMedia(D) { return ((await nbMedia0(D)) || []).filter(fresh48).sort((p, q) => msOf(q.d) - msOf(p.d)); }
function kmAllAudio(D) { const L0 = (kmAllAudio0(D) || []).filter(fresh48).sort((p, q) => msOf(q.d) - msOf(p.d));
  // v180 (the user Nov 2 10:14 PM: a bulletin part showed only a big logo): a part with no headline / picture of its own yet shows the checked scene photo of its
  // bulletin's lead story (the first part of the same bulletin that has one); with none, the neutral topic photo — never a logo
  const lead = {}; L0.forEach((x) => { if (x._k === 'kmclip' && x.im && x._chk && x._bd && !(x._bd in lead)) lead[x._bd] = x.im; });
  L0.forEach((x) => { if (x._k === 'kmclip' && !x.im && x._bd && lead[x._bd] && /^(קול מבשר בולעטין|Kol Mevaser bulletin)/.test(x.T || '')) x._mpic = lead[x._bd]; });
  // v182 (the user Nov 2 11:03 PM "for everything picture"): a bulletin not transcribed yet (e.g. the 3:02 clips) has no lead of its own — it gets the checked
  // scene photo of the top story of that hour: Kol Mevaser's own WRITTEN bulletin first (same newsroom, photo vision-checked by km_text/scene_pics),
  // else our checked top list (news_top), the newest story from up to 2½ h before the bulletin to 20 min after. Never a logo; with none, the topic photo.
  const KMW = /פרוי|פרויען|מיידל|ווייב|אשה|נשים|שוועסטער|מאמע|טאכטער|רביצין|woman|women|girl|wife|sister|daughter|mother|queen|princess|lady/i; // a story about a woman never lends its picture
  const pool = [...((kmTx && kmTx.items) || []).filter((y) => y && y.im && !BANNED.test((y.t || '') + ' ' + (y.x || '')) && !KMW.test((y.t || '') + ' ' + (y.x || ''))).map((y) => ({ im: y.im, d: msOf(y.d), w: 0 })),
    ...(((nbDataCache && nbDataCache.top) || []).filter((y) => y && y.im && !KMW.test((y.h || y.t || '') + ' ' + (y.sum || ''))).map((y) => ({ im: y.im, d: msOf(y.d), w: 1 })))];
  const byTime = {}; const pick = (bd) => { if (bd in byTime) return byTime[bd]; const c = pool.filter((y) => y.d && y.d >= bd - 150 * 60e3 && y.d <= bd + 20 * 60e3).sort((p, q) => (p.w - q.w) || (q.d - p.d)); return (byTime[bd] = c[0] ? c[0].im : ''); };
  L0.forEach((x) => { if (x._k === 'kmclip' && x.key && !/^na/.test(x.key) && !x.im && !x._mpic && x._bd && /^(קול מבשר בולעטין|Kol Mevaser bulletin)/.test(x.T || '')) { const p = pick(x._bd); if (p) x._mpic = p; } });
  return L0; }
const READ_KEEP24 = new Set(['w365', 'zemelvin', 'dmonroe', 'ivelt', 'ahblick']);
async function nbData() {
  const C = browseCtx('news');
  const [top] = await Promise.all([C.topNews().catch(() => []), getApi('news'), getApi('listen'), pbuLoad()]);
  nbDataCache = { top: top || [] }; // v147: the photo pool for matching pictures
  const news = (itemsFor('news') || []).filter((x) => !dropCat(x) && !BANNED.test(x.t || '') && !BULNOW.test((x.T || x.t || '') + ' ' + (x.x || '')));
  const readAll = nbDedupe([...(top || []).map((x) => ({ ...x, _k: 'read', _chk: 1 })), ...news.filter((x) => !isVid(x) && !x.km && x.s !== 'km' && !/yiddish24\.com\/(news\/260\/|shmisen\/|video\/|music\/|torah\/)/.test(x.u || '') && !/בולעטין/.test((x.T || title(x) || '') + ' ' + (x.t || '')) && (x.T || title(x))).map((x) => ({ ...x, T: x.T || title(x), sum: x.sum || (x.x && hebDominant(x.x) ? x.x : ''), _k: 'read' }))].sort((a, b) => (b.d || 0) - (a.d || 0))); const read = readAll.slice(0, 90).concat(readAll.slice(90).filter((x) => READ_KEEP24.has(x.s) && Date.now() - msOf(x.d) <= 24 * 36e5)); // v176 (audit): the stations + Ivelt stay in the list 24 h, newest first
  const bul = ((data.listen && data.listen.items) || []).map((x) => ({ ...x, T: '🔊 ' + L('נייעס בולעטין · קול מבשר · ', 'News bulletin · Kol Mevaser · ') + hhm(x.d).replace(/[\u2066\u2069]/g, ''), sum: L('הערט און זעט די נייעס ווי א צייטונג', 'Hear and see the news like a paper'), _k: 'bul' }));
  const aud = nbDedupe(news.filter((x) => x.na && (x.T || title(x))).map((x) => ({ ...x, T: x.T || title(x), _k: 'aud' })));
  { const seenU = {}; IMUSE = {}; [...(top || []), ...news].forEach((x) => { if (!x || !x.im || !x.u) return; const k = x.im + '|' + x.u; if (seenU[k]) return; seenU[k] = 1; IMUSE[x.im] = (IMUSE[x.im] || 0) + 1; }); }
  return { top: (top || []).filter(fresh48), read: read.filter(fresh48), bul: bul.filter((x) => x.km).filter(fresh48).sort((a, b) => (b.d || 0) - (a.d || 0)), hear: aud.filter(fresh48).sort((a, b) => (b.d || 0) - (a.d || 0)), news: news.filter(fresh48) }; // v112: bulletins have their own box (the user 8:32). v161: news lists = last 48 h only
}
// ---------- v180 (the user Nov 2 10:09 PM "most people look on the news … make it the most advanced and most nicest … much more professional"):
// a real news FRONT above the section tiles — a lead story with a big checked photo, the top stories by section, time-ago, source credit,
// "just in" / "new" badges, a live "updated" line, skeleton loading. Stories = our own roundup bullets (the current round first, in its order of
// importance, then the earlier rounds of the last 48 h, newest first; one story once). Pictures = the bullet's own checked photo or a checked photo
// of the same story (picFor), else the Commons topic photo — never a logo. Tap = the full story (our translation) when we have it, else our text.
let nfCat = ''; let nfAll = false; let nfHTMLlast = ''; const NFSEEN0 = +store.get('nfseen', 0) || 0;
const NFCAT = { world: ['וועלט', 'World', '#1f5f9e'], israel: ['ארץ ישראל', 'Israel', '#1d7a52'], jewish: ['אידישע וועלט', 'Jewish world', '#6a3fb0'], ny: ['ניו יארק', 'New York', '#b0302a'] };
function nfWords(s) { return new Set(String(s || '').replace(/[^\u0590-\u05ffA-Za-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2)); }
function nfStories() {
  const en = lang === 'en'; const out = []; const seenRef = new Set(); const sets = [];
  const take = (r, b, n, upd) => {
    if (!b || !b.t || (typeof BANNED !== 'undefined' && BANNED.test(b.t + ' ' + (b.h || '')))) return;
    const e = en ? ((r.items_en || [])[n] || null) : null; const B = en && e && e.t ? { ...b, t: e.t, h: e.h || '', s: e.s || b.s } : b;
    if (en && !(e && e.t)) return;
    const ms = msOf(b.d || upd); if (!ms || Date.now() - ms > 48 * 36e5) return;
    if (b.ref && seenRef.has(b.ref)) return;
    const head = en ? (B.h || ruHead(B)) : ruHead(B); const w = nfWords(head + ' ' + B.t);
    if (sets.some((s) => { let c = 0; w.forEach((x) => { if (s.has(x)) c++; }); return c / Math.max(4, Math.min(w.size, s.size)) >= 0.5; })) return;
    if (b.ref) seenRef.add(b.ref); sets.push(w);
    const txt = en ? B.t : yfix(B.t);
    out.push({ h: head, t: txt, fl: firstLine(txt, head), c: NFCAT[b.c] ? b.c : '', ms, ref: b.ref || '', img: b.img || '', src: (B.s || []).join(', '), video: b.video || '' });
  };
  if (RU) { (RU.items_yi || []).forEach((b, n) => take(RU, b, n, RU.updated)); }
  const more = [];
  if (RU) (RU.rounds || []).forEach((x) => { if (x && x.updated !== RU.updated) (x.items_yi || []).forEach((b, n) => more.push([x, b, n, x.updated])); });
  if (RUX.day && !RUX.day.digest) (RUX.day.items_yi || []).forEach((b, n) => more.push([RUX.day, b, n, RUX.day.updated]));
  more.sort((p, q) => msOf(q[1].d || q[3]) - msOf(p[1].d || p[3])).forEach((m) => take(...m));
  return out.slice(0, 40);
}
function nfPic(x, cls) { const src = showImg ? (x.img || picFor(x.h + ' ' + x.t)) : ''; return showImg ? picImg(src, x.c || 'news', '', cls, topicPhoto(x.h + ' ' + x.t)) : ''; }
function nfBadge(x) { const age = Date.now() - x.ms; if (age < 20 * 60e3) return `<i class="nf-bdg nf-now">${L('יעצט', 'JUST IN')}</i>`; if (NFSEEN0 && x.ms > NFSEEN0) return `<i class="nf-bdg nf-new">${L('נייע', 'NEW')}</i>`; return ''; }
function nfMeta(x) { const c = NFCAT[x.c]; return `<span class="nf-meta">${c ? `<b class="nf-c" style="--c:${c[2]}">${L(c[0], c[1])}</b>` : ''}<bdi class="nf-ago">${esc(ago(x.ms))}</bdi>${nfBadge(x)}</span>`; }
function nfSrc(x) { return x.src ? `<small class="nf-src">${L('מקור', 'Source')}: ${x.src.split(', ').map((s) => `<bdi>${esc(s)}</bdi>`).join(' · ')}</small>` : ''; } // v180: each source isolated, so Latin + Yiddish names never jumble
// v189 (the user Nov 3 7:4x AM): renamed to "קרעמל". v183 (the user Nov 3 12:03 AM "the old name … make it into the news"): the user's own news recording, pinned on top of the news front and the 🎙 latest-news list.
// Hand-made here in the code (no generator rewrites it); the file lives under /audio/ (never cached by the service worker, so seeking works)
const ELI_NEWS = []; // v194 (the user 12:2x PM): the old recording "קרעמל" is taken out completely — the yellow box is only the newest Kol Mevaser bulletin (file moved to _removed/)
// v192 (the user Nov 3 10:51 + 11:02 AM "this box needs an update"; audit): the yellow box on top = the NEWEST real Kol Mevaser voice bulletin (news/310, from the
// listen API, updates by itself); the user's own recording "קרעמל" stays as the second row
function krisk(s) { return /קר[יעא]?[סש]ק[עא]?ל|kri?sh?kel/i.test(String(s || '')); } // v198 (the user 2:02 PM): anything 'קריסקעלער' goes in the garbage
function kmBulOk(x) { return x && x.km && !x.show && /news\/(310|57)/.test(x.u || '') && (x.parts || x.a) && !krisk((x.t || '') + ' ' + (x.T || '')) && !(+x.len > 360) && !/_58_/.test(String(x.a || '')); } // v370: Kol Mevaser moved its voice bulletin to news/57 (one clip per story) on Nov 18, 2026 - news/310 is retired
function kmNewestBul() { const its = (data.listen && data.listen.items) || []; return its.filter(kmBulOk).sort((p, q) => (q.d || 0) - (p.d || 0))[0] || null; }
function kmNowHTML() { const b = kmNewestBul(); if (!b) return ''; if (Date.now() - b.d > 24 * 36e5) return ''; /* v370: hide the card when the bulletin is over a day old (pipeline broke) instead of showing ancient news */ const n = (b.parts || [b.a]).length;
  return `<button class="kmbig eli-news" data-kmnow="1" style="background:var(--gold)" dir="rtl"><span class="ic">🔊</span><span class="tx"><b>${L('קול מבשר בולעטין', 'Kol Mevaser bulletin')} · ${esc(hhm(b.d))}</b><small>${esc(ago(b.d))}${n > 1 ? ' · ' + n + ' ' + L('טיילן', 'parts') : ''} · ${L('הערט זיך צו', 'Listen')}</small>${((at) => at && Date.now() - b.d > 40 * 60e3 ? `<small class="kmchk" style="display:block;font-size:.8em;opacity:.8">✓ ${L('געטשעקט', 'Checked')} ${esc(hhm(at))} · ${L('נאך נישטא קיין נייערע', 'nothing newer yet')}</small>` : '')(data.listen && data.listen.at) /*v310km*/}</span><span class="go">▶</span></button>`; }
function kmNowFill() { document.querySelectorAll('.kmnow-w').forEach((el) => { el.innerHTML = kmNowHTML(); }); }
function kmNowWrap() { setTimeout(() => getApi('listen').then(kmNowFill).catch(() => {}), 0); return `<div class="kmnow-w">${kmNowHTML()}</div>`; } // getApi answers from memory when <55 s old, else fetches (shared with any fetch in flight)
document.addEventListener('click', (e) => { const btn = e.target.closest('[data-kmnow]'); if (!btn) return; e.preventDefault(); e.stopPropagation(); const b = kmNewestBul(); if (!b) return;
  const parts = b.parts || [b.a]; const nm = L('קול מבשר בולעטין', 'Kol Mevaser bulletin') + ' · ' + hhm(b.d).replace(/[\u2066\u2069]/g, '');
  const q = parts.map((p, n) => ({ s: 'km', t: nm + (parts.length > 1 ? ' · ' + (n + 1) + '/' + parts.length : ''), T: nm + (parts.length > 1 ? ' · ' + (n + 1) + '/' + parts.length : ''), a: kmAudioUrl(p), u: (b.u || '') + '#' + kmClipKey(p), d: b.d, km: 1, _k: 'kmclip' }));
  playAudio(q[0], -1, q.slice(1)); }, true);
function eliNewsHTML() { return kmNowWrap() + ELI_NEWS.map((x, n) => `<button class="kmbig eli-news" data-elinews="${n}" style="background:var(--gold)" dir="rtl"><span class="ic">🎙</span><span class="tx"><b>${esc(x.T)}</b><small>${L('הערט זיך צו', 'Listen')} · ${mmss(x.dur)}</small></span><span class="go">▶</span></button>`).join(''); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-elinews]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const x = ELI_NEWS[+b.dataset.elinews]; if (x) { playAudio({ ...x }, -1); try { $('#asrc').textContent = 'שטעטעלע'; } catch (er) {} } }, true); // v192: the user's own recording — not credited to Kol Mevaser
function nfHTML(all) {
  const en = lang === 'en'; const dir = en ? 'ltr' : 'rtl';
  if (!RU) return `<div class="nf-skel"><div class="nf-sk1"></div><div class="nf-sk2"></div><div class="nf-sk3"></div><div class="nf-sk3"></div></div>`;
  if (!all.length) return '';
  const cats = Object.keys(NFCAT).filter((c) => all.some((x) => x.c === c));
  const list = nfCat ? all.filter((x) => x.c === nfCat) : all;
  const lead = list.slice(0, 4).find((x) => x.img) || list[0]; const rest = list.filter((x) => x !== lead); const shown = rest.slice(0, nfAll ? 30 : 6);
  const upd = RU && RU.updated ? Date.parse(RU.updated) : 0;
  const chips = cats.length > 1 ? `<div class="nf-cats" role="tablist"><button class="nf-chip${nfCat ? '' : ' on'}" data-nfcat="">${L('אלעס', 'All')}</button>${cats.map((c) => `<button class="nf-chip${nfCat === c ? ' on' : ''}" data-nfcat="${c}" style="--c:${NFCAT[c][2]}">${L(NFCAT[c][0], NFCAT[c][1])}</button>`).join('')}</div>` : '';
  const leadH = lead ? `<button class="nf-lead" data-nfi="${all.indexOf(lead)}" dir="${dir}"><span class="nf-limg">${nfPic(lead, 'nf-im')}${lead.video ? '<span class="nf-play">▶</span>' : ''}</span><span class="nf-lbody">${nfMeta(lead)}<b class="nf-lh">${esc(lead.h)}</b>${lead.fl ? `<span class="nf-lfl">${esc(lead.fl)}</span>` : ''}${nfSrc(lead)}</span></button>` : '';
  const rows = shown.map((x) => `<button class="nf-r" data-nfi="${all.indexOf(x)}" dir="${dir}"><span class="nf-th">${nfPic(x, 'nf-im')}</span><span class="nf-rb">${nfMeta(x)}<b class="nf-rh">${esc(x.h)}</b>${nfSrc(x)}</span></button>`).join('');
  const moreB = !nfAll && rest.length > shown.length ? `<button class="nf-more" data-nfmore="1">${L('מער נייעס', 'More news')} <small>${rest.length - shown.length}</small> ‹</button>` : '';
  return `<div class="nf-mast" dir="${dir}"><b>${L('די נייעס', 'Top news')}</b><span class="nf-live"><i></i>${upd ? L('אפגעדעיט ', 'Updated ') + esc(ago(upd)) : ''}</span></div>${chips}${leadH}<div class="nf-list">${rows}</div>${moreB}<p class="nf-cr" dir="${dir}">${L('אין אונזערע אייגענע ווערטער · יעדע נייעס מיט איר מקור', 'In our own words · every story with its source')}</p>`;
}
let NF = [];
async function nfOpen(x) {
  if (!x) return;
  if (x.ref) {
    try { if (!newsYi) await loadNewsYi(); } catch (e) {}
    const y = ((newsYi && newsYi.items) || []).find((z) => z.u === x.ref || (z.also || []).some((o) => o.u === x.ref));
    if (y && lang !== 'en') { openItem({ s: 'tr_' + y.s, sn: y.sn, t: y.t, T: y.t, x: y.x || '', b: y.b || '', u: y.u, d: y.d, im: x.img || y.im || '', _chk: x.img ? 1 : 0, ...(x.img ? { _pic: x.img } : {}), tr: 1 }); return; }
  }
  openItem({ s: 'ru', sn: x.src, t: x.h, T: x.h, x: x.t, b: x.t, u: x.ref || ('ru:' + x.ms + ':' + x.h.length), d: x.ms, im: x.img || '', _chk: x.img ? 1 : 0, _pic: x.img || topicPhoto(x.h + ' ' + x.t), tr: 1, nolink: 1 });
}
view.addEventListener('click', (e) => {
  if (!(route[0] === 'b' && route[1] === 'news' && !route[2])) return;
  const c = e.target.closest('[data-nfcat]'); if (c) { e.preventDefault(); nfCat = c.dataset.nfcat; nfAll = false; const w = document.getElementById('nfwrap'); if (w) { w.innerHTML = nfHTML(NF); } return; }
  if (e.target.closest('[data-nfmore]')) { e.preventDefault(); nfAll = true; const w = document.getElementById('nfwrap'); if (w) w.innerHTML = nfHTML(NF); return; }
  const r = e.target.closest('[data-nfi]'); if (r) { e.preventDefault(); e.stopPropagation(); nfOpen(NF[+r.dataset.nfi]); }
});
async function renderNewsBox(sub) {
  setHead(L('📰 נייעס', '📰 News'));
  if (!view.querySelector('.nbx')) view.innerHTML = '<div class="nbx"><div class="skel"></div><div class="skel"></div></div>';
  if (sub === 'papers') { location.replace('#/papers'); return; }
  if (sub === 'week') return renderWeeklies();
  const D = await nbData(); if (route[0] !== 'b' || route[1] !== 'news' || (route[2] || '') !== (sub || '')) return;
  const back = `<button class="nb-back" data-nbgo=""><i>‹</i> ${L('נייעס', 'News')}</button>`;
  if (sub === 'roundup') { // v138 (the user 12:04 AM "I still want they should be like a box"): the roundup opens as its own screen from its tile
    view.innerHTML = `<div class="nbx"><button class="nb-back" data-nbgo=""><i>‹</i> ${L('צוריק', 'Back')}</button><section id="rubox" class="rubox nb-ru"></section></div>`; ruMount(); return;
  }
  if (sub === 'all') { const list = await nbAllList(D); if (route[2] !== 'all') return; nbList = list;
    view.innerHTML = `<div class="nbx"><button class="nb-back" data-nbgo=""><i>‹</i> ${L('צוריק', 'Back')}</button><div class="nb-h">🗂️ ${L('אלע נייעס', 'All news')} <small>${list.length}</small></div><p class="na-sub">${L('אלע נייעס פון אלע מקורות צוזאמען, די נייסטע אויבן', 'All news from all sources together, newest on top')}</p>${list.length ? nbAllHTML(list) : `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>`}</div>`; return;
  }
  if (sub === 'kmtx') { // v141 (the user 12:49 AM): the Kol Mevaser WRITTEN bulletin opens as its own screen from its tile
    view.innerHTML = `<div class="nbx"><button class="nb-back" data-nbgo=""><i>‹</i> ${L('צוריק', 'Back')}</button><div id="kmtxpage"></div></div>`; kmTxFill(); kmTxAt = 0; kmTxLoad(); return;
  }
  if (!sub) { // v144b (the user 7:57 AM Nov 2 "exactly like the music page"): an even grid of CLOSED square tiles, music-card style; each opens its own list. News only.
    if (!WKD) wkLoad().then(() => { if (route[0] === 'b' && route[1] === 'news' && !route[2]) renderNewsBox(''); });
    const kmGot = Promise.resolve(false); ruxLoad('day'); ruxLoad('week'); // v147b: the other KM types are off the news page
    await Promise.race([kmGot, new Promise((r) => setTimeout(r, 1500))]); if (route[0] !== 'b' || route[1] !== 'news' || route[2]) return;
    const tile = (k, ic, yi, en, sub2, g, isNew) => `<button class="nb4" data-nbgo="${k}"><span class="nb4-art" style="background:${g}"><span class="nb4-ic">${ic}</span>${isNew ? '<i class="nb4-new">🆕</i>' : ''}</span><b>${L(yi, en)}</b><small>${sub2 || ''}</small></button>`;
    const G = { ru: 'linear-gradient(135deg,#1f6fa8,#173a63)', km: 'linear-gradient(135deg,#a8202a,#4a0f2a)', md: 'linear-gradient(135deg,#a8661a,#4a2a08)', all: 'linear-gradient(135deg,#2c7a4a,#173a26)', pp: 'linear-gradient(135deg,#6a4ab0,#2d1d63)' };
    const out = [];
    const ruN = ((RU && RU.items_yi) || []).length;
    if (!homeHide.has('hub:ru')) out.push(tile('roundup', '🗞️', 'נייעס איבערבליק', 'News Roundup', `<span id="rutbadge">${ruBadge()}</span>`, G.ru));
    const RD = RUX.day; const RW = RUX.week;
    out.push(tile('rday', '📅', 'היינטיגע נייעס', "Today's news", RD ? (RD.story ? L('די הויפט נייעס · ', 'The main news · ') + kmDayWord(Date.parse(String(RD.span).split('/').pop() + 'T12:00:00-05:00')) : RD.digest ? L('סך הכל · ', 'Summary · ') + kmDayWord(Date.parse(String(RD.span).split('/').pop() + 'T12:00:00-05:00')) + ' · ' + (RD.n || (RD.items_yi || []).length) : (RD.n || (RD.items_yi || []).length) + ' ' + L('נייעס', 'stories')) : L('סך הכל פון טאג', 'the day in summary'), 'linear-gradient(135deg,#2a8a9a,#174a63)'));
    out.push(tile('rweek', '🗓️', "די וואך'ס נייעס", "This week's news", RW ? (RW.story ? L('די הויפט נייעס פון די וואך', "The week's main news") : RW.digest ? L('סך הכל פון די וואך · ', 'Week summary · ') + (RW.n || (RW.items_yi || []).length) : (RW.n || (RW.items_yi || []).length) + ' ' + L('נייעס', 'stories')) : L('סך הכל פון די וואך', 'the week in summary'), 'linear-gradient(135deg,#3a5ab0,#1d2763)'));
    if (lang !== 'en') { // v146 (the user 8:03 AM): ours first, then all stations, then Kol Mevaser last; English mode = only our own tiles
    out.push(tile('read', '🗂️', 'אלע נייעס', 'All news', (D.read || []).length + ' ' + L('נייעס · אלע סטעישנס', 'stories · all stations'), G.all));
    // v172 (the user 4:04 PM): no Ivelt tile — Ivelt is only a source (its news goes into the main list and the roundup in our own words; never linked)
    // v171 (the user 3:15 PM "a little bit emergency"): Williamsburg 365 / ZemelVIN / Daily Monroe are NOT separate tiles — their stories only feed the roundup (די צייטונג, today/week) and the main news list, credited per item
    out.push(tile('papers', '🗞️', 'צייטונגען', 'Papers', L('לויט ארט', 'by place'), G.pp));
    const wk = (WKD && WKD.papers) ? WKD.papers.filter((p) => p.issues && p.issues[0] && Date.now() - new Date(p.issues[0].date + 'T12:00:00') < 7 * 864e5).length : 0;
    out.push(tile('week', '📰', 'וואכנבלעטער', 'Weeklies', wk ? wk + ' ' + L('נייע', 'new') : '', G.pp));
    out.push(tile('media', '📸', 'נייעס בילדער און ווידעאס', 'News pictures & videos', L('ווידעאס · בילדער', 'videos · pictures'), G.md));
    // v147b (the user 8:32 AM): Kol Mevaser = ONE tile, only their בולעטין (voice bulletins + the short written bulletin items), newest first
    if (!bulPaper || !kmTx || !kmNa) Promise.all([bulPaperLoad(), kmTxLoad(), kmNaLoad()]).then(() => { if (route[0] === 'b' && route[1] === 'news' && !route[2]) renderNewsBox(''); });
    const ka = kmAllAudio(D); const kl = ka[0];
    out.push(tile('kmall', '🎙️', 'לעצטע נייעס', 'Latest news', /* v158 (the user 11:05 AM): renamed from 'קול מבשר בולעטין' */ kl ? esc(hhm(kl.d)) + ' · ' + esc(ago(kl.d)) + ' · ' + ka.length + ' ' + L('נייעס', 'items') : L('הערן', 'listen'), G.km, kl && kl.d > kmSeen));
    }
    nbList = []; nbTop = [];
    NF = nfStories(); const nfh = nfHTML(NF); try { store.set('nfseen', Date.now()); } catch (e) {}
    const html = `<div class="nbx nbx4 nbx5">${eliNewsHTML()}<div id="nfwrap">${nfh}</div><div class="nf-sh" dir="${lang === 'en' ? 'ltr' : 'rtl'}"><b>${L('קאטעגאריעס', 'Sections')}</b></div><div class="nb4-g">${out.join('')}</div><a class="pbtn wide" href="https://yidstatus.com/" target="_blank" rel="noopener" style="display:block;text-align:center;margin:12px 0;text-decoration:none">${L('נאך ווידעאס און נייעס ביי YidStatus ›', 'More videos and news on YidStatus ›')}</a></div>`;
    if (html !== nfHTMLlast || !view.querySelector('.nbx5')) { const y = window.scrollY; view.innerHTML = html; nfHTMLlast = html; if (y) window.scrollTo(0, y); } // v180: no flash when the same page is drawn again as data lands
    if (!RU) ruLoad().then(() => { if (route[0] === 'b' && route[1] === 'news' && !route[2] && RU) renderNewsBox(''); });
    else ruLoad().then(() => { const e = document.getElementById('rutbadge'); if (e) e.textContent = ruBadge(); });
    if (!kmTx) { kmTxAt = 0; kmTxLoad().then(() => { if (route[0] === 'b' && route[1] === 'news' && !route[2] && kmTx) renderNewsBox(''); }); } else { kmTxAt = 0; kmTxLoad(); }
    if (!kmTyDone) kmGot.then((ch) => { if (ch && route[0] === 'b' && route[1] === 'news' && !route[2]) renderNewsBox(''); });
    if (!RUX.day || !RUX.week) Promise.all([ruxLoad('day'), ruxLoad('week')]).then(() => { if (route[0] === 'b' && route[1] === 'news' && !route[2] && RUX.day) renderNewsBox(''); });
    return;
  }
  if (sub === 'rday' || sub === 'rweek') { // v144b: today's / this week's roundup (all half-hour roundups of the day/week, one story once) — same look as the roundup
    view.innerHTML = `<div class="nbx"><button class="nb-back" data-nbgo=""><i>‹</i> ${L('צוריק', 'Back')}</button><section id="ruxbox" class="rubox nb-ru"></section></div>`;
    const k = sub === 'rday' ? 'day' : 'week'; ruxRender(k); await ruxLoad(k, true); if (route[2] === sub) ruxRender(k); return;
  }
  if (sub === 'w365' || sub === 'dmonroe' || sub === 'zemelvin') { location.replace('#/b/news'); return; } // v171: no station lists any more (old links go to the news box)
  if (sub === 'w365' || sub === 'dmonroe' || sub === 'zemelvin') { // v166: Williamsburg 365 / ZemelVIN — own list, newest first, last 48 h; tap = our page (Zemel video posts open the Telegram post)
    await xsLoad(sub, true); if (route[2] !== sub) return;
    const m = XSTN[sub]; const list = xsItems(sub); nbList = list;
    view.innerHTML = `<div class="nbx">${back}<div class="nb-h">${m[0]} ${L(m[1], m[2])} <small>${list.length}</small></div>${list.length ? `<div class="nb-list">${list.map(nbCard).join('')}</div>` : `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>`}<p class="srcnote">${m[4]}</p></div>`;
    return;
  }
  if (sub === 'ivelt') { location.replace('#/b/news'); return; } // v172: Ivelt is a source only
  if (sub === 'ivelt') { // v158: Ivelt's public forums — newest activity, title + a short piece of the newest post; tap = the thread on Ivelt. v161 (the user 11:35 AM "scroll down to the end"): all fitting sections, with chips
    const j = await ivLoad(true); if (route[2] !== sub) return;
    const g = route[3] === 'n' || route[3] === 'i' ? route[3] : '';
    const all = ((j && j.items) || []).filter((x) => x.T && !BANNED.test(x.T + ' ' + (x.x || '')));
    const list = all.filter(fresh48).filter((x) => !g || (x.g || 'n') === g).map((x) => ({ T: x.T, t: x.T, sum: (x.f ? x.f + ' · ' : '') + (x.x || ''), x: x.x || '', u: x.u, d: x.d, s: 'ivelt', sn: 'אייוועלט', im: x.im || '', _chk: 0 /* v178 (the user 6:31 PM: a W365 'W' logo as the story picture): a station's own picture shows only once the photo check passed it (pics_by_url / news_top) */, _k: 'read', _ivelt: 1 }));
    nbList = list;
    const chip = (k, yi, en) => `<a class="chip${g === k ? ' on' : ''}" href="#/b/news/ivelt${k ? '/' + k : ''}" ${g === k ? 'aria-current="true"' : ''}>${L(yi, en)} <small>${k ? all.filter((x) => (x.g || 'n') === k).length : all.length}</small></a>`;
    view.innerHTML = `<div class="nbx">${back}<div class="nb-h">💬 ${L('אייוועלט', 'Ivelt')} <small>${list.length}</small></div><div class="chips iv-chips">${chip('', 'אלע', 'All')}${chip('n', 'נייעס', 'News')}${chip('i', 'אינטערעסאנט · היסטאריע · צדיקים', 'Interesting · history')}</div>${list.length ? `<div class="nb-list">${list.map(nbCard).join('')}</div>` : `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>`}<p class="srcnote">מקור: אייוועלט (ivelt.com)</p></div>`;
    return;
  }
  if (sub === 'kmall' || sub === 'kmday' || sub === 'media' || /^km\d+$/.test(sub)) { // v144: one Kol Mevaser news type / the pictures+videos box, as its own screen
    let list = []; let hd = '';
    if (sub === 'kmall') { await Promise.all([bulPaperLoad(), kmTxLoad(), kmNaLoad()]); list = kmAllAudio(D); hd = '🔊 ' + L('לעצטע נייעס', 'Latest news'); }
    else if (sub === 'kmday') { list = D.bul.filter((x) => x.show).map((x) => ({ ...x, T: L('אידישע נייעס', 'Yiddish news') + ' · ' + kmDayWord(x.d) + ' · ' + hhm(x.d).replace(/[\u2066\u2069]/g, '') })); hd = '📻 ' + L('אידישע נייעס · איינמאל א טאג', 'Yiddish news · once a day'); }
    else if (sub === 'media') { list = await nbMedia(D); hd = '📸 ' + L('נייעס בילדער און ווידעאס', 'News pictures & videos'); }
    else { await kmTyLoad(); const t = KMTY.find((y) => 'km' + y[0] === sub) || KMTY[0]; list = kmTyItems(t[0]); hd = t[1] + ' ' + L(t[2], t[3]); }
    if (route[2] !== sub) return; nbList = list;
    const body = !list.length ? `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>` : sub === 'media' ? `<div class="nb3-mg">${list.map((x, n) => nbMediaTile(x, n)).join('')}</div>` : `<div class="nb-list">${list.map(nbCard).join('')}</div>`;
    view.innerHTML = `<div class="nbx">${back}${sub === 'kmall' ? eliNewsHTML() : ''}<div class="nb-h">${hd} <small>${list.length}</small></div>${body}${sub !== 'media' ? '<p class="srcnote">מקור: קול מבשר</p>' : ''}</div>`;
    return;
  }
  const B = NBOX.find((b) => b[0] === sub) || NBOX[1];
  let list = [];
  if (sub === 'read') list = D.read;
  else if (sub === 'hear') list = D.hear;
  else if (sub === 'bul') list = D.bul.filter((x) => !x.show);
  else if (sub === 'upd') list = nbDedupe(D.news.filter((x) => Date.now() - x.d < 8 * 36e5).map((x) => ({ ...x, T: x.T || title(x), _k: isVid(x) ? 'vid' : 'read' }))).slice(0, 60);
  else if (sub === 'pics') list = [...(D.top || []).filter((x) => x.im).map((x) => ({ ...x, _k: 'read', _chk: 1 }))];
  else if (sub === 'vids') { let sv = []; try { sv = await browseCtx('news').sceneVids(); } catch (e) {} list = nbDedupe([...sv, ...(itemsFor('nvideo') || [])].filter((x) => isVid(x) || x.vu || x.mv).map((x) => ({ ...x, T: x.T || title(x) || x.t, _k: 'vid' }))).sort((a, b) => (b.d || 0) - (a.d || 0)).slice(0, 40); }
  list = (list || []).filter(fresh48).sort((p, q) => msOf(q.d) - msOf(p.d)); // v161: last 48 h, newest first
  if (route[2] !== sub) return;
  nbList = list;
  const body = !list.length ? `<p class="empty">${L('נאך נישטא — קוקט שפעטער', 'Nothing yet — check later')}</p>`
    : sub === 'upd' ? `<div class="nb-upd">${list.map((i, n) => `<button class="nu" data-ni="${n}"><span class="nu-p">${nbPic(i)}</span><small dir="ltr">${hhm(i.d)}</small><b dir="rtl">${esc(i.T)}</b></button>`).join('')}</div>`
    : sub === 'pics' ? `<div class="nb-pics">${list.map((i, n) => `<button class="np2" data-ni="${n}"><img loading="lazy" alt="" src="${esc(i.im)}" onerror="this.parentNode.remove()"><small dir="rtl">${esc(i.T)}</small></button>`).join('')}</div>`
    : `<div class="nb-list">${list.map(nbCard).join('')}</div>`;
  view.innerHTML = `<div class="nbx">${back}<div class="nb-h">${B[1]} ${L(B[2], B[3])} <small>${list.length}</small></div>${body}</div>`;
}
view.addEventListener('click', (e) => {
  if (!(route[0] === 'b' && route[1] === 'news')) return;
  const gh = e.target.closest('[data-gohash]'); if (gh) { e.preventDefault(); e.stopPropagation(); go(gh.dataset.gohash); return; }
  const g = e.target.closest('[data-nbgo]'); if (g) { e.preventDefault(); e.stopPropagation(); if (g.dataset.nbgo === 'papers') go('papers'); else go('b/news' + (g.dataset.nbgo ? '/' + g.dataset.nbgo : '')); return; }
  const c = e.target.closest('[data-ni]'); if (!c) return; e.preventDefault(); e.stopPropagation();
  const n0 = +c.dataset.ni; const i = nbList[n0]; if (!i) return;
  navSet(nbList, n0, nbOpen); nbOpen(i, n0);
}, true);

// v176 (the user 5:54 PM "go from one news to the next without pressing a button"): at the end of a story, the next one — it opens by itself after 5 s
// (only when "auto next" is on in Settings; ✕ or scrolling back up stops it; swipe left/right moves between stories too)
let rdNextT = 0; let rdNextObs = null;
function rdNextStop() { clearTimeout(rdNextT); rdNextT = 0; const b = document.getElementById('rdnext'); if (b) b.classList.remove('run'); }
function rdNextMount() { try {
  rdNextStop(); if (rdNextObs) { rdNextObs.disconnect(); rdNextObs = null; }
  if (NAV && NAV.i + 1 >= NAV.list.length) { const mo = anMore(NAV.list[NAV.list.length - 1], NAV.list, (x) => !x.km); if (mo.length) NAV.list = NAV.list.concat(mo); } /*v252n*/ const art = view.querySelector('.art'); if (!art || route[0] !== 'read' || !NAV || NAV.i + 1 >= NAV.list.length) return;
  const nx = NAV.list[NAV.i + 1]; const t = (nx && (nx.T || nx.t)) || ''; if (!t) return;
  art.insertAdjacentHTML('beforeend', `<div class="rd-next" id="rdnext"><small>⏭ ${L('קומענדיגע נייעס', 'Next story')} · ${NAV.i + 2}/${NAV.list.length}</small><b dir="auto">${esc(String(t).replace(/^🔊\s*/, ''))}</b><span class="rd-bar"><i></i></span><span class="rd-btns"><button data-rdn="go">${L('ווייטער ◀', 'Next ▶')}</button>${autoNext ? `<button data-rdn="x" aria-label="${L('אפשטעלן', 'Stop')}">✕</button>` : ''}</span></div>`);
  const el = document.getElementById('rdnext'); if (!autoNext || !('IntersectionObserver' in window)) return;
  rdNextObs = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.85) { if (!rdNextT && !el.dataset.stopped) { el.classList.add('run'); rdNextT = setTimeout(() => { rdNextT = 0; if (route[0] === 'read' && document.getElementById('rdnext') === el) navGo(1); }, 5000); } } else rdNextStop(); }); }, { threshold: [0, 0.85, 1] });
  rdNextObs.observe(el);
} catch (e) {} }
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-rdn]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.rdn === 'go') { rdNextStop(); navGo(1); } else { const el = document.getElementById('rdnext'); if (el) { el.dataset.stopped = 1; el.classList.add('stopped'); } rdNextStop(); } }, true);
window.addEventListener('hashchange', rdNextStop);
function nbPlayable(x) { return x._k === 'aud' ? { ...x, t: x.T || x.t, a: x.na, s: x.s || 'km', _k: 'aud' } : { ...x, t: x.T || x.t }; }
function nbOpen(i, n, viaNav) { // v158: one opener for a news-box row, also used by ◀ ▶ (viaNav = replace instead of a new history step)
  const goR = (h) => { if (viaNav) { window.scrollTo(0, 0); if (location.hash === '#/' + h) render(); else location.replace('#/' + h); } else go(h); };
  if (i._ivelt) return; // v172: never open Ivelt itself
  if (i._tgv) { window.open(i.u, '_blank', 'noopener'); return; } // v166: a ZemelVIN video post plays on Telegram's own page (nothing downloaded) // v158: Ivelt thread on Ivelt itself
  if (i._k === 'bul') { playKM(i); goR('bul/' + i.d); return; }
  if (i._k === 'kmclip' || i._k === 'aud') { playAudio(nbPlayable(i), undefined, nbList.slice(n + 1).filter((x) => x._k === 'kmclip' || (x._k === 'aud' && x.na)).map(nbPlayable)); return; } // v149: tap a story = hear it, then the next stories · v176 (the user 5:54 PM "go from one news to the next without pressing"): every recording in the list, one after the other
  const nbVq = () => nbList.slice(n + 1).filter((x) => x && ((x._k === 'vid' && (x.vu || x.mv)) || (x._k === 'vid2' && (x.vu || x.v)))).map((x) => (x._k === 'vid' ? { ...x, vu: x.vu || x.mv } : x.vu ? { s: x.s, t: x.T, T: x.T, vu: x.vu } : { s: x.s, t: x.T, T: x.T, v: x.v })); /*v252n*/
  if (i._k === 'vid') { playVideo({ ...i, vu: i.vu || i.mv }, nbVq()); return; }
  if (i._k === 'vid2') { playVideo(i.vu ? { s: i.s, t: i.T, T: i.T, vu: i.vu } : { s: i.s, t: i.T, T: i.T, v: i.v }, nbVq()); return; } // v142 'אלע נייעס'
  if (i._k === 'ru') { goR('b/news/roundup'); return; }
  if (i._k === 'kmt') { goR('b/news/kmtx'); return; }
  if (i._k === 'kmt1') { readItem = { ...i, x: i.x || i.sum || '', tr: 1 }; histAdd(readItem); goR('read'); return; } // v147b: one written bulletin item
  histAdd(i); readItem = i; goR('read');
}
// v175: restored — the bulletin paper's player (bulSync, ▶/seek/⏮⏭/story list/earlier bulletins) had been lost since ~v158 (page threw 'bulSync is not defined')
function bulSync() { const pg = route[0] === 'bul' && view.querySelector('.bpaper'); if (!pg) return; const mine0 = bulPlayingIdx(bulKl) >= 0; const pp = $('#bulpp'); if (pp) pp.textContent = (mine0 && !aud.paused) ? '❚❚' : '▶'; const sk = $('#bulseek'); if (sk && mine0 && aud.duration && !sk.dragging) sk.value = Math.round(aud.currentTime / aud.duration * 1000); const t = $('#bultime'); if (t) t.textContent = mine0 && aud.duration ? mmss(aud.currentTime) + ' / ' + mmss(aud.duration) : ''; }
setTimeout(() => ['timeupdate', 'play', 'pause'].forEach((ev) => aud.addEventListener(ev, bulSync)), 0); // after the player element is set up below
view.addEventListener('input', (e) => { if (e.target.id === 'bulseek' && aNow && aNow.s === 'km' && aud.duration) aud.currentTime = e.target.value / 1000 * aud.duration; });
view.addEventListener('click', (e) => {
  if (route[0] !== 'bul') return;
  const kl = bulKl; if (!kl) return; const parts = kl.parts || [kl.a];
  if (e.target.closest('#bulback') || e.target.closest('#bulx')) { navs = 0; location.hash = '#/b/news'; return; } // the audio keeps playing in the bar below
  if (e.target.closest('#bulpp')) { if (bulPlayingIdx(kl) >= 0) togglePlay(); else bulPlayFrom(kl, bulCur); setTimeout(bulSync, 200); return; }
  const nv = e.target.closest('[data-bpn]'); if (nv) { const n = Math.min(parts.length - 1, Math.max(0, bulCur - +nv.dataset.bpn)); if (n !== bulCur || bulPlayingIdx(kl) < 0) { bulCur = n; bulPlayFrom(kl, n); bulStory(); } return; }
  const it = e.target.closest('[data-bpit]'); if (it) { bulCur = +it.dataset.bpit; bulPlayFrom(kl, bulCur); bulStory(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const od = e.target.closest('[data-bpold]'); if (od) { location.replace('#/bul/' + od.dataset.bpold); return; }
});
// v94 (the user 7:08 "turn on everything from the phone, put it in the app"): real web permission requests + their state
async function permPaint() {
  const set = (k, ok) => { const el = document.querySelector(`[data-permst="${k}"]`); if (el) { el.textContent = ok === true ? '✓' : ok === false ? '✕' : '?'; el.className = 'permst ' + (ok === true ? 'ok' : ok === false ? 'no' : ''); } };
  try { set('notifications', 'Notification' in window ? (Notification.permission === 'granted' ? true : Notification.permission === 'denied' ? false : null) : false); } catch (e) {}
  try { if (navigator.permissions) { const g = await navigator.permissions.query({ name: 'geolocation' }); set('geolocation', g.state === 'granted' ? true : g.state === 'denied' ? false : null); } } catch (e) {}
  set('play', !!opt.bgplay);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-perm]'); if (!b) return;
  const k = b.dataset.perm;
  if (k === 'notifications') { if (!('Notification' in window)) { toast(L('דער טעלעפאן לאזט נישט', 'Not supported here')); return; } const r = await Notification.requestPermission(); if (r === 'denied') toast(L('פארמאכט — עפנט Chrome ← Site settings ← Notifications צו געבן פערמישן', 'Blocked — allow it in Chrome → Site settings → Notifications')); }
  if (k === 'geolocation') { if (!navigator.geolocation) return; navigator.geolocation.getCurrentPosition(() => { toast(L('✓ לאקעישן פערמישן', '✓ Location allowed')); permPaint(); }, () => { toast(L('נישט קיין פערמישן — עפנט Chrome ← Site settings ← Location', 'Not allowed — Chrome → Site settings → Location')); permPaint(); }, { timeout: 15000 }); }
  if (k === 'play') { opt.bgplay = true; store.set('opts', opt); toast(L('✓ שפילט ווייטער ווען מען גייט ארויס', '✓ Keeps playing when you leave')); }
  setTimeout(permPaint, 300);
});
let kmRec = [];
view.addEventListener('click', (e) => {
  if (route[0] !== 'km') return;
  const r = e.target.closest('[data-kmrec]'); if (r) { const x = kmRec[+r.dataset.kmrec]; if (x) playAudio({ ...x, a: x.na }); return; }
  const v = e.target.closest('[data-kmvid]'); if (v) { const x = kmRec[+v.dataset.kmvid]; if (x) playVideo({ ...x, vu: x.mv }); return; }
});
view.addEventListener('click', (e) => {
  if (route[0] !== 'km') return;
  const k = e.target.closest('[data-km]'); if (k) { const it = data.listen.items[+k.dataset.km]; playKM(it); if (it) go('bul/' + it.d); return; }
  if (e.target.closest('#newsaudio')) playNewsAudio();
});
let kmSeen = store.get('kmseen', 0); let kmTop = 0; let kmAlert = store.get('kmalert', true);
function newerStories(kl) { // Kol Mevaser's own recordings of stories that came in AFTER the newest bulletin
  if (!kl || !data.news) return [];
  return data.news.items.filter((x) => x.na && x.d > kl.d && title(x)).slice(0, 12);
}
function kmCheck() { // a new bulletin landed: say so once
  const kl = data.listen && data.listen.items && data.listen.items[0]; if (!kl) return;
  if (kmTop && kl.d > kmTop && kmAlert && lang === 'yi') { toast('🆕 נייער נייעס בולעטין · ' + hhm(kl.d).replace(/[\u2066\u2069]/g, '')); if (opt.kmSound) beep(); }
  if (kmTop && kl.d > kmTop) notify('km', '🆕 נייער נייעס בולעטין', hhm(kl.d).replace(/[\u2066\u2069]/g, '') + ' · ' + L('דריקט צו הערן', 'tap to listen'), '/#/km');
  kmTop = kl.d;
}
function playKM(it) {
  const top = data.listen && data.listen.items && data.listen.items[0];
  it = it || top;
  if (!it) { toast(L('לאדט… פרובירט נאכאמאל', 'Loading… try again')); getApi('listen', true); return; }
  if (it === top) { kmSeen = it.d; store.set('kmseen', kmSeen); }
  const parts = (it.parts || [it.a]).map(kmAudioUrl); const nm = 'נייעס בולעטין · ' + hhm(it.d).replace(/[\u2066\u2069]/g, '');
  const after = it === top ? newerStories(it).reverse().map((x) => ({ s: x.s, t: '🎙 ' + (title(x) || x.t), a: x.na })) : [];
  const bim = bulArt(it).url; playAudio({ s: 'km', t: nm, a: parts[0], im: bim, _og: 1, d: it.d, _bd: it.d }, 0, parts.slice(1).map((p, n) => ({ s: 'km', t: nm + ' · ' + (n + 2) + '/' + parts.length, a: p, im: bim, _og: 1, d: it.d, _bd: it.d })).concat(after));
  if (!route[0] || route[0] === 'km' || route[0] === 'bul') setTimeout(() => render(true), 50);
}
let newsAudio = null;
async function loadNewsAudio() {
  try { const r = await fetch('/audio/news.json', { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); if (j && j.updated && Date.now() - Date.parse(j.updated) < 36 * 3600e3) newsAudio = j; } catch (e) {}
}
function playNewsAudio() { const f = newsAudio.yi; playAudio({ s: 'km', t: f.title || 'היינטיגע נייעס', a: f.file + '?v=' + encodeURIComponent(newsAudio.updated) }); }

// ---------- reader: the story inside the app ----------
let readItem = null; const textCache = {};
async function storyHTML(i) {
  if (textCache[i.u]) return textCache[i.u];
  let a = null; try { a = await (await fetch('/api/a?s=' + encodeURIComponent(i.s) + '&u=' + encodeURIComponent(i.u))).json(); } catch (e) {}
  const ok = showImg && SRC(i.s).img !== false; // real pictures & videos only from heimish sources (same rule as the cards)
  const tmp = document.createElement('div'); tmp.innerHTML = (a && a.h) || '';
  const pics = []; const vids = [];
  const mv = i.mv || (a && a.mv); if (mv) vids.push({ k: 'mp4', u: mv });
  tmp.querySelectorAll('img').forEach((im) => { const s = im.dataset.src; if (ok && s && !pics.includes(s) && s !== i.im) pics.push(s); im.remove(); });
  tmp.querySelectorAll('a[data-mp4]').forEach((x) => { if (ok && !vids.some((v) => v.u === x.dataset.mp4)) vids.push({ k: 'mp4', u: x.dataset.mp4, po: x.dataset.poster || '' }); (x.closest('p') || x).remove(); });
  tmp.querySelectorAll('a[data-yt]').forEach((x) => { if (ok && !vids.some((v) => v.u === x.dataset.yt) && !badYT.has(x.dataset.yt)) vids.push({ k: 'yt', u: x.dataset.yt }); (x.closest('p') || x).remove(); });
  tmp.querySelectorAll('script,style,iframe').forEach((x) => x.remove());
  tmp.querySelectorAll('a').forEach((x) => { if (!x.textContent.trim()) x.remove(); });
  tmp.querySelectorAll('figure').forEach((f) => { if (!f.textContent.trim()) f.remove(); });
  tmp.querySelectorAll('p').forEach((p) => { if (!p.textContent.trim() && !p.querySelector('img')) p.remove(); });
  const out = { h: tmp.innerHTML.trim(), text: tmp.textContent.replace(/\s+/g, ' ').trim(), full: a && a.rd === 'f', pics, vids };
  textCache[i.u] = out; return out;
}
function mediaHTML(i, a) {
  const ok = showImg && SRC(i.s).img !== false;
  const v = (a.vids || []).map((x, n) => x.k === 'mp4'
    ? `<div class="mvid"><video controls playsinline preload="metadata" ${ok && (x.po || i.im) ? `poster="${esc(x.po || i.im)}"` : ''} src="${esc(y24Src(x.u))}"></video><button class="mbig" data-mvid="${n}">⛶ ${L('גרויס', 'Big')}</button></div>`
    : `<button class="mvid yt" data-ytv="${esc(x.u)}"><img src="https://i.ytimg.com/vi/${esc(x.u)}/hqdefault.jpg" alt="" onerror="this.remove()"><span class="mplay">▶</span></button>`).join('');
  const hero = ok && i.im ? `<img class="hero" src="${esc(i.im)}" alt="" onerror="this.remove()">` : '';
  const more = (a.pics || []).filter((p) => !LOGO_RE.test(p) && p !== OGIMG[i.u]).map((p) => `<img src="${esc(p)}" alt="" loading="lazy" onerror="this.remove()">`).join('');
  return { top: '', ok, gal: (v ? `<div class="sech">🎬 ${L('ווידעא פון דער נייעס', 'Video from the story')}</div>${v}` : '') + (more ? `<div class="gal">${more}</div>` : '') };
}
async function renderRead() {
  const i = readItem; if (!i) { location.replace('#/'); return; }
  yItem(i); // v180: spelling pass (our own translations get the heimish spelling; a source's own words only lose encoding glitches)
  // v178 (the user 6:31 PM: "no previous/next on the story page"): a story opened from anywhere (home, אלע נייעס, roundup, a link) gets ⏮/⏭ through the main news list
  if ((!NAV || !NAV.list.includes(i)) && !i.pdf) nbData().then((D) => { if (readItem !== i || (NAV && NAV.list.includes(i))) return; const L0 = (D && D.read) || []; let n = L0.findIndex((x) => x.u && x.u === i.u); const list = n >= 0 ? L0 : [i, ...L0]; if (n < 0) n = 0; navSet(list, n, nbOpen); if (NAV) NAV.h = '#/b/news/read'; }).catch(() => {});
  setHead(L('נייעס', 'News'));
  const hb = lang === 'en' || i.na || storyAudio[i.u] ? `<button class="hearall" id="hearone">▶ ${L('הערט די נייעס 🎙', 'Listen to this story')}</button>` : '';
  view.innerHTML = `<article class="art">${hb}<h1 dir="auto">${esc(i.T || i.t)}</h1><div class="am">${i.d ? esc(ago(i.d)) : ''}</div><div class="skel"></div><div class="skel"></div></article>`;
  const yb = lang === 'yi' || i.nolink ? (i.b || YTB[i.u] || '') : ''; // v172: nolink (Ivelt) = only our own text, never fetched
  let a = yb ? { h: yb.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean).map((p) => '<p>' + esc(p) + '</p>').join(''), text: yb, full: 1, vids: [], pics: [] } : lang === 'yi' && i.tr ? { h: i.x ? '<p>' + esc(i.x) + '</p>' : '', text: 1, full: 0, vids: [], pics: [] } : await storyHTML(i); if (readItem !== i || route[0] !== 'read') return;
  // v123 (QA P1-1/2/3, the user 9:00 "only a small line"): never an English article body in Yiddish mode, never an empty page, never banned words in the body
  if (lang === 'yi' && !yb) {
    const ysum = [i.x, i.sum].filter((s) => s && hebDominant(s)).sort((p, q) => q.length - p.length)[0] || '';
    const at = a && typeof a.text === 'string' ? a.text : '';
    if ((at && !hebDominant(at)) || (!at && !(a && a.h)) || (i.tr && ysum.length > String(i.x || '').length)) {
      if (ysum) a = { h: ysum.split(/\n+/).map((p) => '<p>' + esc(p.trim()) + '</p>').join(''), text: ysum, full: 0, vids: (a && a.vids) || [], pics: [], _sum: 1 };
      else if (at && !hebDominant(at)) a = { h: '', text: '', full: 1, vids: (a && a.vids) || [], pics: [], _sum: 1 };
    }
    if (BANNED.test((a && typeof a.text === 'string' ? a.text : '') + ' ' + (i.x || '') + ' ' + (i.sum || ''))) { EMPTYU.add(i.u); try { store.set('emptyu', [...EMPTYU].slice(-400)); } catch (e) {} toast(L('די נייעס איז באהאלטן', 'This story is hidden')); history.back(); return; }
  }
  if (!a._sum && !i.tr && !hb && !(a.pics || []).length && !(a.vids || []).length && (a.text && typeof a.text === 'string' ? a.text : '').length < 200 && String(i.x || '').length < 200) { // v61: never open an empty story
    EMPTYU.add(i.u); try { store.set('emptyu', [...EMPTYU].slice(-400)); } catch (e) {}
    toast(L('די נייעס האט נישט קיין טעקסט — באהאלטן', 'This story has no text — hidden')); history.back(); return;
  }
  const m = mediaHTML(i, a);
  const others = (i.also || []).filter((o) => title({ ...o }) !== null).map((o) => `<button class="alsob" data-s="${esc(o.s)}" data-u="${esc(o.u)}">📰 <small dir="auto">${esc(o.t)}</small></button>`).join('');
  // v149 (the user 8:48 AM "when I open the news the picture disappears"): the SAME picture the list showed — its real photo, the matched photo, or the same drawn tile
  let heroSrc = ''; let altCat = /^y24|^km/.test(String(i.s || '')) || i._kmb ? 'km' : (i._cat || 'news'); let useCard = false;
  if (showImg) {
    if (i._pic !== undefined) { heroSrc = i._pic || (OGIMG[i.u] && i._pcard ? OGIMG[i.u] : ''); if (i._pcat) altCat = i._pcat; useCard = !heroSrc && i._pcard === 'cat'; }
    else { const p = nbPicSrc(i); heroSrc = p.src || ((m.ok && i.im) ? i.im : '') || OGIMG[i.u] || ''; altCat = p.cat; }
  }
  heroSrc = imFix(heroSrc); if (/yiddish24/i.test(heroSrc || '')) heroSrc = ''; // v197
  if (heroSrc && (LOGO_RE.test(heroSrc) || imGeneric(heroSrc) || ((XSTN[i.s] || /^y24|^km/.test(String(i.s || ''))) && heroSrc === OGIMG[i.u]))) heroSrc = ''; // v178: no logos / station page images as the hero
  if (showImg && !heroSrc && !useCard) heroSrc = topicPhoto((i.T || i.t || '') + ' ' + (i.x || i.sum || '')); // v176: never the drawn card — a real topic photo
  const heroTp = showImg ? topicPhoto((i.T || i.t || '') + ' ' + (i.x || i.sum || '')) : '';
  const heroOk = !!heroSrc; const altPic = '';
  view.querySelector('.art').innerHTML = (heroOk ? `<div class="hero2"><img src="${esc(heroSrc)}" alt="" ${heroTp && heroTp !== heroSrc ? `data-tp="${esc(heroTp)}" ` : ''}onerror="picErr(this,'${newsFallback(altCat)}')"><div class="hov"><h1 dir="auto">${esc(i.T || i.t)}</h1><span class="am">${i.d ? esc(ago(i.d)) : ''}</span></div></div>${hb}` : (altCat === 'km' && !useCard ? '' : `<div class="hero2${useCard || !showImg ? ' catc' : ''}">${showImg && !useCard ? picImg('', altCat) : catCard(i)}</div>`) + `${hb}<h1 dir="auto">${esc(i.T || i.t)}</h1><div class="am">${i.d ? esc(ago(i.d)) : ''}</div>`) + `
    <div class="abody" dir="auto">${a.h || `<p class="note">${L("ס'דא נישט קיין טעקסט פאר די נייעס.", 'This site has no text for this item.')}</p>`}</div>
    ${m.gal}
    ${!a.full && a.text ? `<div class="sumnote">${L("מער שטייט נישט אויפ'ן וועבסייט.", 'This is all the site publishes for this item.')}</div>` : ''}
    ${others ? `<div class="sech">${L('מער וועגן דעם:', 'More on this:')}</div>${others}` : ''}
    <div class="credit">${L('מקור', 'Source')}: ${esc(xsCredit(i) ? xsCredit(i) + ' · ' : '')}${esc(XSTN[i.s] ? L(XSTN[i.s][1], XSTN[i.s][2]) + (i.via ? ' · ' + i.via : '') : (lang === 'en' ? SRC(i.s).n : (SRC(i.s).y || (/^[\x00-\x7f]+$/.test(i.sn || '') ? '' : i.sn))) || SRC(i.s).n || i.sn || '')}${i.tr && i.s !== 'zemelvin' ? ' · ' + L('איבערגעזעצט אויף אידיש', 'translated') : ''}</div>`;
  readItem._a = a;
  rdNextMount();
}
view.addEventListener('click', (e) => {
  if (route[0] !== 'read') return;
  const yb = e.target.closest('[data-ytv]'); if (yb) { playVideo({ v: yb.dataset.ytv, t: readItem.T || readItem.t, T: readItem.T || readItem.t, s: readItem.s }); return; }
  const mb = e.target.closest('[data-mvid]'); if (mb) { const v = mb.parentNode.querySelector('video'); if (v) v.pause(); playVideo({ vu: readItem._a.vids[+mb.dataset.mvid].u, t: readItem.T || readItem.t, T: readItem.T || readItem.t, s: readItem.s }); }
});
view.addEventListener('click', (e) => {
  if (route[0] !== 'read') return;
  if (e.target.closest('#hearone')) { const list = hearable(NAV && NAV.list.includes(readItem) ? NAV.list : cur); /* v178: keep reading the next stories of the list it came from */ let n = list.findIndex((x) => x.u === readItem.u); if (n < 0) { list.unshift(readItem); n = 0; } hearStart(list, n); return; }
  const ab = e.target.closest('.alsob'); if (ab) { readItem = { s: ab.dataset.s, u: ab.dataset.u, t: ab.querySelector('small').textContent, T: ab.querySelector('small').textContent }; renderRead(); return; }
  const a = e.target.closest('a'); if (!a) return;
  e.preventDefault(); const href = a.getAttribute('href') || '';
  const y = (href.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/) || [])[1];
  if (y) { playVideo({ v: y, t: a.textContent.length > 3 ? a.textContent : 'YouTube', T: a.textContent, s: '' }); return; }
  toast(L('דער לינק עפנט זיך נישט — אלעס בלייבט אין די אפ', 'Links stay inside the app'));
});

// ---------- "press the news and hear it": a good pre-made voice when there is one, else the phone's own voice ----------
// /audio/stories.json: {"updated":"<ISO>","items":[{"u":"<the story's address exactly as the app lists it>","file":"/audio/s/<name>.mp3","dur":<seconds>}]}
let storyAudio = {};
async function loadStoryAudio() {
  try { const r = await fetch('/audio/stories.json', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); storyAudio = {}; (j.items || []).forEach((x) => { if (x.u && x.file) storyAudio[x.u] = x; }); } } catch (e) {}
  // v178 (the user 6:54 PM "in English read every news story"): pre-made English story audio, two men (Chris + the user's own voice), words light up
  if (lang === 'en') try { const r = await fetch('/data/en_audio.json?t=' + Math.floor(Date.now() / 300e3)); if (r.ok) { const j = await r.json(); Object.entries((j && j.items) || {}).forEach(([u, x]) => { if (u && x && x.a && !/[\u0590-\u05FF]/.test(x.t || '')) storyAudio[u] = { u, file: x.a, dur: x.dur, v: x.v, en: 1 }; }); } } catch (e) {}
}
setInterval(() => { if (lang === 'en') loadStoryAudio(); }, 300e3);

// what can be heard: Yiddish → only real recordings (Kol Mevaser's own voice); English → the phone's English voice is fine
function hearable(list) { return list.filter((x) => !isVid(x) && !x.a && (lang === 'en' || x.na || (storyAudio[x.u] && !storyAudio[x.u].en))); }
function withBulletin(list) {
  const km = lang === 'yi' && data.listen && data.listen.items[0];
  if (!km) return list;
  const parts = km.parts || [km.a];
  return parts.map((p, n) => ({ s: 'km', u: 'km:' + n, T: 'נייעס בולעטין' + (parts.length > 1 ? ' · ' + (n + 1) + '/' + parts.length : ''), na: p })).concat(list);
}
let uttGen = 0; let hearing = false; let hearList = []; let hearIdx = 0; let chunks = []; let chunkIdx = 0; let ttsPaused = false; let hearToken = 0;
function isMaleEn(v) { return !!v && /^en/i.test(v.lang) && /male|david|guy|james|daniel|george|alex|fred|aaron|arthur|gordon|reed|rishi|tom|mark|christopher|eric|roger/i.test(v.name) && !/female|samantha|karen|victoria|zira|susan|moira|tessa|fiona|ava|allison|kate|serena|martha|nicky|shelley|sandy|flo|grandma/i.test(v.name); } // v175: English phone voice = men only
function voiceFor(text) {
  const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
  if (/[\u0590-\u05FF]/.test(text)) return null; // v175 (the user 4:39 PM): never a generated Yiddish/Hebrew voice
  const male = isMaleEn;
  return { lang: 'en-US', v: vs.find((v) => /^en[-_]US/i.test(v.lang) && male(v)) || vs.find(male) || null }; // English: men's voices only
}
function split(text) {
  const out = []; let buf = '';
  String(text).replace(/\s+/g, ' ').split(/(?<=[.!?:;׃])\s+/).forEach((s) => {
    while (s.length > 230) { const cut = s.lastIndexOf(' ', 220) > 80 ? s.lastIndexOf(' ', 220) : 220; out.push((buf + ' ' + s.slice(0, cut)).trim()); buf = ''; s = s.slice(cut); }
    if ((buf + ' ' + s).length > 230) { if (buf) out.push(buf.trim()); buf = s; } else buf += ' ' + s;
  });
  if (buf.trim()) out.push(buf.trim());
  return out.filter(Boolean);
}
async function hearStart(list, n) {
  if (!list.length) return;
  stopMedia();
  hearing = true; hearList = list; hearIdx = n;
  showBar(true);
  hearPlay();
}
async function hearPlay() {
  const tok = ++hearToken; const i = hearList[hearIdx]; if (!i) { stopHear(); return; }
  ttsPaused = false; uttGen++; if ('speechSynthesis' in window) speechSynthesis.cancel();
  $('#atitle').textContent = i.T || i.t; $('#asrc').textContent = srcName(i.s) + ' · ' + (hearIdx + 1) + '/' + hearList.length;
  $('#atime').textContent = (hearIdx + 1) + ' / ' + hearList.length; $('#aplay').textContent = '❚❚';
  document.querySelectorAll('.it.playing').forEach((x) => x.classList.remove('playing'));
  const row = [...document.querySelectorAll('.it')].find((x) => cur[+x.dataset.n] && cur[+x.dataset.n].u === i.u); if (row) { row.classList.add('playing'); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  mediaMeta(i.T || i.t, srcName(i.s));
  const pre = (storyAudio[i.u] && !(storyAudio[i.u].en && lang !== 'en') ? storyAudio[i.u] : null) || (i.na ? { file: i.na } : null);
  if (pre) { aMode = 'story'; aud.src = pre.file; aud.playbackRate = aspeed; aud.play().catch(() => {}); npShow(i, pre.file); return; }
  if (lang !== 'en') { hearNext(); return; } // no Hebrew/Ivrit phone voice for Yiddish
  aMode = 'tts';
  const a = await storyHTML(i);
  if (tok !== hearToken) return;
  chunks = split((i.T || i.t) + '. ' + (a.text || '')); chunkIdx = 0;
  if (!('speechSynthesis' in window)) { toast(L('דער טעלעפאן קען נישט פארלייענען', 'This phone cannot read aloud')); return; }
  speakChunk(tok);
}
function speakChunk(tok) {
  if (tok !== hearToken || ttsPaused) return;
  if (chunkIdx >= chunks.length) { hearNext(); return; }
  const g = ++uttGen; const t = chunks[chunkIdx]; const vf = voiceFor(t); if (!vf || !vf.v) { chunkIdx++; if (!vf) { speakChunk(tok); } else { stopHear(); toast(L('', 'No male English voice on this phone')); } return; } const u = new SpeechSynthesisUtterance(t);
  u.lang = vf.lang; if (vf.v) u.voice = vf.v; u.rate = aspeed;
  const stale = () => g !== uttGen || tok !== hearToken || ttsPaused;
  u.onend = () => { if (stale()) return; chunkIdx++; speakChunk(tok); };
  u.onerror = (e) => { if (stale() || e.error === 'interrupted' || e.error === 'canceled') return; chunkIdx++; speakChunk(tok); };
  speechSynthesis.speak(u);
  if (chunks.length) $('#aseek').value = Math.round(chunkIdx / chunks.length * 1000);
}
// v252 (the user Nov 8 9:22 PM: "always go to the next … not only five times, always. Anything on the app"): a list goes on past the rows shown — the rest of the whole list the item came from
function anKey(x) { return x ? String(x.u || x.a || x.v || x.vu || x.na || '') + '|' + String(x.t || '') : ''; }
function anMore(last, have, ok) { if (!last) return []; const hk = new Set((have || []).map(anKey)); const lk = anKey(last); const P = [];
  try { P.push([itemsFor('news') || [], 0]); } catch (e) {} try { P.push([nbList || [], 0]); } catch (e) {} try { P.push([(data.torah && data.torah.items) || [], 1]); } catch (e) {}
  for (const [L0, same] of P) { const j = L0.findIndex((x) => x && (anKey(x) === lk || (last.u && x.u === last.u && String(x.t || '') === String(last.t || '')))); if (j >= 0) return L0.slice(j + 1).filter((x) => x && !hk.has(anKey(x)) && (!same || x.s === last.s) && ok(x)); }
  return []; }
function anRest(i, ok) { const L0 = Array.isArray(cur) ? cur : []; const n = L0.indexOf(i); const r = n >= 0 ? L0.slice(n + 1).filter((x) => x && ok(x)) : []; return r.concat(anMore(r.length ? r[r.length - 1] : i, [i, ...r], ok)); }
function anAudio(x) { return x.a ? x : { ...x, a: x.na, t: x.T || x.t }; }
function anNextAudio() { if (!autoNext || !aNow || aNow.s === 'radio' || aNow.s === 'km') return false; const mo = anMore(aNow, [aNow], (x) => (x.a || x.na) && !isVid(x) && !x.km && !x.pdf).map(anAudio); if (!mo.length) return false; playAudio(mo[0], 0, mo.slice(1)); return true; }
function hearNext() { if (hearIdx + 1 >= hearList.length) { const mo = hearable(anMore(hearList[hearList.length - 1], hearList, (x) => !x.km && !x.pdf)); if (mo.length) hearList = hearList.concat(mo); } /*v252n*/ if (hearIdx + 1 < hearList.length) { hearIdx++; hearPlay(); } else { stopHear(); toast(L('✓ דאס איז געווען די גאנצע נייעס', '✓ That was all the news')); } }
function hearPrev() { if (hearIdx > 0) hearIdx--; hearPlay(); }
function stopHear() {
  hearing = false; hearToken++; if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (aMode === 'tts' || aMode === 'story') { aud.pause(); hideBar(); }
  document.querySelectorAll('.it.playing').forEach((x) => x.classList.remove('playing'));
  const b = $('#hearall'); if (b && route[0] === 'c') renderList(route[1], true);
}

// ---------- bottom player (Kol Mevaser, shmuesn, stories) ----------
const aud = $('#aud'); let aQueue = []; let aMode = 'audio'; let aHist = []; // v194: parts already played (⏮)
const ASPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.75];
function showBar(tts) {
  $('#audio').hidden = false; document.body.classList.add('hasaudio');
  $('#aback').textContent = tts ? '⏮' : '↺' + opt.skipB; $('#afwd').textContent = tts ? '⏭' : opt.skipF + '↻'; $('#aseek').disabled = !!tts;
  $('#aback').setAttribute('aria-label', tts ? L('פריערדיגע', 'Previous') : L('15 סעקונדעס צוריק', 'Back 15 s'));
  $('#afwd').setAttribute('aria-label', tts ? L('נעקסטע', 'Next') : L(opt.skipF + ' סעקונדעס פאראויס', 'Forward ' + opt.skipF + ' s'));
  $('#aspeed').textContent = aspeed + 'x';
}
function hideBar() { $('#audio').hidden = true; document.body.classList.remove('hasaudio'); }
function stopMedia() {
  if (window.ShtetlMusic) try { ShtetlMusic.stop(); } catch (e) {}
  if (hearing) { hearing = false; hearToken++; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  aud.pause();
  if (!$('#player').hidden) { if (yt && yt.pauseVideo) yt.pauseVideo(); hv.pause(); }
}
function mediaMeta(t, a) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: t, artist: a || '', album: L(APP.yi, APP.en), artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
  const ms = navigator.mediaSession;
  ms.setActionHandler('play', () => togglePlay(true)); ms.setActionHandler('pause', () => togglePlay(false));
  ms.setActionHandler('previoustrack', hearing ? hearPrev : null); ms.setActionHandler('nexttrack', hearing ? hearNext : () => $('#anext').click()); /*v252n*/ if (!hearing) { try { ms.setActionHandler('previoustrack', () => $('#aprev').click()); } catch (e) {} }
  try { ms.setActionHandler('seekbackward', hearing ? null : () => { aud.currentTime -= opt.skipB; }); ms.setActionHandler('seekforward', hearing ? null : () => { aud.currentTime += opt.skipF; }); } catch (e) {}
  try { ms.setActionHandler('seekto', hearing ? null : (d) => { if (d && isFinite(d.seekTime)) aud.currentTime = d.seekTime; }); } catch (e) {}
}
function playAudio(i, at, queue) {
  stopMedia(); if (!$('#player').hidden) miniPlayer();
  aMode = 'audio'; aQueue = queue || [];
  showBar(false);
  $('#atitle').textContent = i.T || i.t; $('#asrc').textContent = i.s === 'km' ? 'מקור: קול מבשר' : XSTN[i.s] ? XSTN[i.s][4] : srcName(i.s);
  if (aNow && aNow.s === 'km' && i.s === 'km' && aNow.a !== i.a && !i._prev) { aHist.push(aNow); if (aHist.length > 40) aHist.shift(); } else if (i.s !== 'km') aHist = []; // v194: ⏮ goes back through the bulletin parts
  aud.src = i.a; aud.playbackRate = aspeed; aNow = i; trkBtns();
  if (at === undefined) { const p = posGet(i); if (p) { at = p; toast(L('▶ ווייטער פון ', '▶ Continuing from ') + mmss(Math.round(p))); } }
  if (at) aud.addEventListener('loadedmetadata', () => { try { aud.currentTime = at; } catch (e) {} }, { once: true });
  if (opt.autoplay || at === -1) aud.play().catch(() => {}); else $('#aplay').textContent = '▶';
  mediaMeta(i.T || i.t, i.s === 'km' ? 'שטעטעלע נייעס' : srcName(i.s));
  npShow(i, i.a);
}
// v5: ⭐ favourites, 🕘 history, ▶ continue where I stopped, ⏲ sleep timer
let aNow = null;
const itemKey = (i) => (i && (i.v ? 'v:' + i.v : i.a ? 'a:' + i.a : 'u:' + i.u)) || '';
const slim = (i) => { const o = {}; ['s', 't', 'T', 'u', 'v', 'a', 'im', 'len', 'd', 'na', 'x', 'vu', 'mv', 'km'].forEach((k) => { if (i[k] !== undefined && i[k] !== '') o[k] = i[k]; }); if (o.x) o.x = String(o.x).slice(0, 300); return o; };
function histAdd(i) { try { if (i.km) return; const k = itemKey(i); let h = store.get('hist', []).filter((x) => x.k !== k); h.unshift({ k, at: Date.now(), i: slim(i) }); store.set('hist', h.slice(0, 120)); } catch (e) {} }
function favHas(i) { const k = itemKey(i); return store.get('favs', []).some((x) => x.k === k); }
function favToggle(i) { const k = itemKey(i); let f = store.get('favs', []); const on = f.some((x) => x.k === k); f = on ? f.filter((x) => x.k !== k) : [{ k, at: Date.now(), i: slim(i) }, ...f]; store.set('favs', f.slice(0, 500)); toast(on ? L('☆ אראפגענומען פון מיינע', '☆ Removed from saved') : L('⭐ געהיטן אין "מיינע"', '⭐ Saved to "Mine"')); return !on; }
function posGet(i) { const p = store.get('pos', {})[itemKey(i)]; return p && p.t > 20 && (!p.d || p.t < p.d - 20) ? p.t : 0; }
function posSave(i, t, d) { if (!i || !t || !d || d < 120) return; const all = store.get('pos', {}); const k = itemKey(i); if (t > d - 20) delete all[k]; else all[k] = { t, d, at: Date.now(), i: slim(i) }; const ks = Object.keys(all).sort((a, b) => all[b].at - all[a].at); ks.slice(60).forEach((x) => delete all[x]); store.set('pos', all); }
setInterval(() => {
  try { if (aMode === 'audio' && aNow && !aud.paused && isFinite(aud.duration)) posSave(aNow, aud.currentTime, aud.duration); } catch (e) {}
  try { if (vNow && yt && yt.getPlayerState && yt.getPlayerState() === 1) { const d = yt.getDuration(); if (!vNow._res) { vNow._res = 1; const p = posGet(vNow); if (p && yt.getCurrentTime() < 15) { yt.seekTo(p, true); toast(L('▶ ווייטער פון ', '▶ Continuing from ') + mmss(Math.round(p))); return; } } posSave(vNow, yt.getCurrentTime(), d); } } catch (e) {}
}, 5000);
let sleepT = null; let sleepEnd = 0;
function sleepSet(min) { clearTimeout(sleepT); sleepEnd = 0; if (min > 0) { sleepEnd = Date.now() + min * 60e3; sleepT = setTimeout(() => { stopMedia(); sleepEnd = 0; toast(L('⏲ סליפ טיימער: אפגעשטעלט', '⏲ Sleep timer: stopped')); }, min * 60e3); toast(L('⏲ שטעלט זיך אפ אין ', '⏲ Stops in ') + min + L(' מינוט', ' min')); } else toast(L('⏲ אפגעשטעלט', '⏲ Timer off')); }
document.addEventListener('click', (e) => {
  const fv = e.target.closest('[data-fav]'); if (fv) { e.stopPropagation(); const it = cur[+fv.dataset.fav]; if (it) { const on = favToggle(it); fv.textContent = on ? '★' : '☆'; fv.classList.toggle('on', on); } return; }
  const sl = e.target.closest('#asleep, [data-sleep]'); if (sl) { const opts = [0, 10, 15, 30, 45, 60, 90]; const curM = sleepEnd ? Math.round((sleepEnd - Date.now()) / 60e3) : 0; const nx = opts.find((m) => m > curM) || 0; sleepSet(nx); const b = $('#asleep'); if (b) b.textContent = nx ? '⏲' + nx : '⏲'; return; }
}, true);
// v5: the local papers (Git Morgen, Luach Hatzibur, KJ Weekly…) read inside the app — pages drawn by pdf.js, zoom with −/+
let pdfItem = null; let pdfZoom = 1; let pdfLib = null;
function loadPdfJs() { if (!pdfLib) pdfLib = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'; s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; res(window.pdfjsLib); }; s.onerror = (e) => { pdfLib = null; rej(e); }; document.head.appendChild(s); }); return pdfLib; }
async function renderPdf() {
  const i = pdfItem || store.get('lastpdf', null); if (!i) { location.replace('#/'); return; } store.set('lastpdf', slim({ ...i, pdf: i.pdf }));
  setHead(srcName(i.s) || L('צייטונג', 'Paper'));
  view.innerHTML = `<div class="pdfbar"><b dir="auto">${esc(i.T || i.t)}</b><span class="seg"><button data-pz="-1">−</button><button data-pz="1">+</button></span></div><div id="pdfpages"><div class="skel"></div><div class="skel"></div></div>`;
  try {
    const lib = await loadPdfJs(); const doc = await lib.getDocument({ url: 'https://shtetele-ask.sechel-ai.workers.dev/pdf?u=' + encodeURIComponent(i.pdf || i.u) }).promise;
    if (route[0] !== 'pdf') return;
    const box = $('#pdfpages'); box.innerHTML = Array.from({ length: doc.numPages }, (_, n) => `<div class="pdfpg" data-pg="${n + 1}"><span class="pgno">${n + 1}</span></div>`).join('');
    const draw = async (el) => { if (el.dataset.done === String(pdfZoom)) return; el.dataset.done = String(pdfZoom); const pg = await doc.getPage(+el.dataset.pg); const w = box.clientWidth * pdfZoom; const vp0 = pg.getViewport({ scale: 1 }); const sc = (w / vp0.width) * Math.min(2, window.devicePixelRatio || 1); const vp = pg.getViewport({ scale: sc }); const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; cv.style.width = w + 'px'; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; el.querySelectorAll('canvas').forEach((c) => c.remove()); el.appendChild(cv); el.style.minHeight = ''; };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) draw(e.target).catch(() => {}); }), { rootMargin: '600px' });
    box.querySelectorAll('.pdfpg').forEach((el) => { el.style.minHeight = Math.round(box.clientWidth * 1.4) + 'px'; io.observe(el); });
    view.onclick = (e) => { const z = e.target.closest('[data-pz]'); if (!z || route[0] !== 'pdf') return; pdfZoom = Math.min(3, Math.max(1, pdfZoom + (+z.dataset.pz) * 0.5)); box.style.overflowX = pdfZoom > 1 ? 'auto' : ''; box.querySelectorAll('.pdfpg').forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom > -800 && r.top < innerHeight + 800) draw(el).catch(() => {}); else el.dataset.done = ''; }); };
  } catch (e) { const b = $('#pdfpages'); if (b) b.innerHTML = `<div class="empty">${L('די צייטונג האט זיך נישט געעפנט. פרובירט שפעטער.', 'The paper did not open. Try later.')}</div>`; }
}
// v66 (the user 5:11 "take the simchas off all that stuff, just the simchas of the day, organized in the box"): every simcha item is taken OUT of every list as it arrives and kept here; #/simchas shows today's, grouped by kind
const SIM_KINDS = [
  ['chas', 'חתונות', 'Weddings', '💍', /חתונ|נישואי|wedding|chasuna/i],
  ['sb', 'שבע ברכות', 'Sheva brachos', '🍷', /שבע[ -]ברכות|sheva brach/i],
  ['tn', 'תנאים און ווארטן', 'Tenaim & vorts', '🥂', /שמחת התנאים|תנאים[ -]שמח|ווארט[ -]שמח|שמחת הווארט|ביים ווארט|אויפ'?ן ווארט|ווארט פון (?:זיין|זיינע|דעם|א)? ?(?:זון|טאכטער|אייניקל|בן|בת|נכד)|אירוסי|קשרי שידוכין|תנאים פון (?:זיין|זיינע|דעם|א)? ?(?:זון|טאכטער|אייניקל|בן|בת|נכד)|engage|\bvort\b|l'?chaim/i],
  ['sd', 'שידוכים', 'Engagements', '🤝', /(?!)/], // v88: engagements from the papers (שידוכים) and the feeds; תנאים stays its own kind
  ['bm', 'בר מצוות', 'Bar mitzvahs', '📜', /בר[ -]?מצו|bar[ -]?mitzv/i],
  ['br', 'בריתן · וואך נאכט', 'Bris · Shalom zachar', '👶', /ברית מילה|שמחת הברית|ביי (?:די|דער|א) ברית|(?:^|[^א-ת])ברית(?![א-ת])(?! בין| המועצות| שלום)|פדיון הבן|שלום זכר|וואך ?נאכט|ווא?כנאכט|\bbris\b|shalom zachar|pidyon/i],
  ['ap', 'אפשערן', 'Upsherin', '✂️', /אפשער|חלאקע|upsherin/i],
  ['bb', 'געבורטן', 'Births', '🍼', /(?!)/], // v83: only from the simcha feeds (simchas.json), never matched in news
  ['ot', 'אנדערע שמחות', 'Other simchas', '🎉', /מזל[ -]?טוב|אויפרופן|קידושא רבה|mazel ?tov/i],
];
const SIM_NO = /cancel|אפגערופן|ארעסט|arrest|פראטעסט|protest|prison|jail|תפיסה|טורמע|sentenc|court|געריכט|נפטר|לוי'?ה|levaya|טראגיש|tragic|killed|נהרג|אקצידענט|accident|crash|שיסעריי|attack|פאליציי|police|זיצט אין|outrage|shock|מוזיק|ניגון|שמחה ביט|music|song|היסטאריש|שיעור|shiur|הלכה|halacha|פרשת|parsha|דף יומי|daf yomi|גט |divorce|scam|fraud|אפגענארט|fire\b|פייער/i;
function simKind(i) {
  const s = (i.T || '') + ' ' + (i.t || '');
  if (!s.trim() || SIM_NO.test(s)) return '';
  for (const k of SIM_KINDS) if (k[4].test(s)) return k[0];
  return '';
}
const SIMPOOL = {}; // u → item (with .sk kind)
// v102 (the user: "all names, both sides"): each side on its own line; grandparents / shadchan as a lighter sub-line
function simWho(w) { return String(w || '').split(/\s+–\s+/).map((side) => { const ps = side.split(/\s+·\s+/); return '<span class="simside">' + esc(ps[0]) + ps.slice(1).map((q) => '<span class="simsub">' + esc(q) + '</span>').join('') + '</span>'; }).join(''); }
var SIMEXT = { items: [], at: 0 }; // v83: ordinary simchas from the free simcha feeds (data/simchas.json, made by simchas_make.py): {k,w,p,d,g}
const SIMCAT = /^\/api\/(c\/(news|video|interview|listen)\b|find|search)/;
function simTakeOut(p, j) { // called from the list hook below: pull the simchas out, keep them in the pool
  if (!j || !Array.isArray(j.items)) return j;
  let ok = SIMCAT.test(p);
  const m = /^\/api\/s\/([^/?]+)/.exec(p);
  if (m) { const k = decodeURIComponent(m[1]); if (k === 'simcha') { j.items.forEach((i) => { if (i.u) SIMPOOL[i.u] = { ...i, sk: simKind(i) || 'ot' }; }); return j; } try { const c = (sources[k] || {}).cats || []; ok = c.some((x) => /news|video|interview|local/.test(x)) && !c.includes('torah') && !c.includes('music'); } catch (e) { ok = false; } }
  if (!ok) return j;
  j.items = j.items.filter((i) => { const k = simKind(i); if (!k) return true; if (i.u) SIMPOOL[i.u] = { ...i, sk: k }; return false; });
  return j;
}
const dayKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate(); };
async function getSimchas(force, fast) { // v176 (audit: blank at 6 s on a cold open): fast = only our own simchas file (static, quick); the live lists come after
  await Promise.all([...(fast ? [] : [getApi('news', force), getApi('video', force), getApi('interview', force)]),
    (async () => { if (force || !SIMEXT.at || Date.now() - SIMEXT.at > 10 * 60e3) { try { const j = await (await fetch('/data/simchas.json?h=' + Math.floor(Date.now() / 6e5))).json(); SIMEXT.file = Array.isArray(j.items) ? j.items : []; SIMEXT.upd = +j.updated || 0; SIMEXT.at = Date.now(); } catch (e) {} } })(),
    (async () => { if (fast) return; if (force || !SIMEXT.lat || Date.now() - SIMEXT.lat > 10 * 60e3) { try { const ac = new AbortController(); const tmo = setTimeout(() => ac.abort(), 7000); const j = await (await fetch('/api/simx', { signal: ac.signal })).json(); clearTimeout(tmo); if (Array.isArray(j.items)) { SIMEXT.live = j.items; SIMEXT.lat = Date.now(); } } catch (e) {} } })(),
    (async () => { if (fast) return; if (force || !srcData.simcha || Date.now() - srcData.simcha.at > 5 * 60e3) { try { const j = await (await fetch('/api/s/simcha' + (force ? '?t=' + Date.now() : ''))).json(); srcData.simcha = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; } catch (e) {} } })()]);
  // v225 (the user 11:52 AM Nov 6 "everything live by itself"): the site reads the same simcha feeds live (/api/simx); a row the box has not written up yet shows in the feed's own words until the box's Yiddish row (same id) takes its place. No live answer = the box file alone, as before.
  { const f = SIMEXT.file || []; const ids = new Set(f.map((x) => x && x.id)); const since = (SIMEXT.upd || 0) - 30 * 60e3;
    const nw = (SIMEXT.upd && Array.isArray(SIMEXT.live)) ? SIMEXT.live.filter((x) => x && x.id && x.w && !ids.has(x.id) && x.d > since && !BANNED.test(x.w + ' ' + (x.p || ''))) : [];
    if (SIMEXT.file) SIMEXT.items = nw.length ? f.concat(nw) : f; }
  // anything still sitting in an older cached list
  ['news', 'video', 'interview'].forEach((a) => { if (data[a]) data[a].items.forEach((i) => { const k = simKind(i); if (k && i.u) SIMPOOL[i.u] = { ...i, sk: k }; }); });
  let all = Object.values(SIMPOOL).map((i) => { const T = title(i) || (lang === 'yi' && isYiSrc(i.s) ? i.t : null); return T ? { ...i, T, im: isYiSrc(i.s) ? i.im : '' } : null; }).filter(Boolean)
    .filter((i) => !BANNED.test(i.T) && !opt.srcOff.includes(i.s));
  { const seen = new Set(); all = all.sort((a, b) => (b.d || 0) - (a.d || 0)).filter((i) => { const k = norm(i.T).slice(0, 60); if (seen.has(k)) return false; seen.add(k); return true; }); }
  const today = dayKey(Date.now()); let day = 'today';
  let list = all.filter((i) => i.d && dayKey(i.d) === today);
  if (!list.length && all.length) { const k0 = dayKey(all[0].d || 0); list = all.filter((i) => dayKey(i.d || 0) === k0); day = k0 === dayKey(Date.now() - 864e5) ? 'yesterday' : 'last'; }
  const groups = SIM_KINDS.map((k) => ({ k: k[0], yi: k[1], en: k[2], ic: k[3], items: list.filter((i) => i.sk === k[0]) })).filter((g) => g.items.length);
  return { day, items: list, groups, d: list[0] ? list[0].d : 0, all };
}
function simDayWord(r) { return r.day === 'today' ? L('היינט', 'Today') : r.day === 'yesterday' ? L('נעכטן — היינט נאך נישטא', 'Yesterday — none yet today') : L('לעצטע שמחות', 'Latest simchas'); }
// v79 (the user 5:42 "only the actual simchas… write it by your own, not from them… one big list"): our own plain list — kind, who, where — grouped by day, today first; no articles, no pictures, no links

// v92 (the user 6:59): the hall's full name + street address. Checked against public listings (maps / venue pages) Nov 1, 2026. a = how papers/feeds write it.
const HALLS = [
  { a: /עטרת\s*חנ?י?קא|ateres chynka/i, n: 'אולם עטרת חנקא', q: 'Ateres Chynka Hall, 129 Elmwood Ave, Brooklyn, NY 11230', ad: '129 Elmwood Ave, בארא פארק' },
  { a: /עטרת\s*גאלדא|ateres golda/i, n: 'אולם עטרת גאלדא', q: 'Ateres Golda Hall, 1362 50th St, Brooklyn, NY', ad: '1362 50th St, בארא פארק' },
  { a: /טשארנא|ateres charna/i, n: 'אולם עטרת טשארנא', q: 'Ateres Charna Hall, 790 N Main St, Spring Valley, NY', ad: '790 N Main St, ספרינג וואלי (מאנסי)' },
  { a: /אימפעריאל|imperial/i, n: 'אולם אימפעריאל', q: 'Imperial Hall, 712 Bedford Ave, Brooklyn, NY 11206', ad: '712 Bedford Ave, וויליאמסבורג' },
  { a: /כתר\s*(?:צבי|רייזל)|^כתר$|^באולם כתר$|kesser tzvi|keser reizel/i, n: 'אולמי כתר צבי · כתר רייזל', q: 'Kesser Tzvi Hall, 220 Wilson St, Brooklyn, NY', ad: '220 Wilson St, וויליאמסבורג' },
  { a: /קאנטינענטאל|continental/i, n: 'די קאנטינענטאל האל', q: 'The Continental Hall, 75 Rutledge St, Brooklyn, NY 11249', ad: '75 Rutledge St, וויליאמסבורג' },
  { a: /עטרת\s*אברהם|ateres avr/i, n: 'אולם עטרת אברהם', q: 'Ateres Avrohom Hall, 75 Ross St, Brooklyn, NY 11211', ad: '75 Ross St, וויליאמסבורג' },
  { a: /עדן\s*פאלעס|eden palace/i, n: 'אולם עדן פאלעס', q: 'Eden Palace Hall, 420 Flushing Ave, Brooklyn, NY', ad: '420 Flushing Ave, וויליאמסבורג' },
  { a: /עטרת\s*חי[יה]|ateres chaya/i, n: 'אולם עטרת חיה', q: 'Ateres Chaya Hall, 1415 54th St, Brooklyn, NY', ad: '1415 54th St, בארא פארק' },
  { a: /פאראדייס|paradise/i, n: 'אולם בית רחל פאראדייס', q: 'Bais Rochel Paradise Hall, 5 Israel Zupnick Dr, Monroe, NY 10950', ad: '5 Israel Zupnick Dr, קרית יואל' },
  { a: /^(?:דער |the )?פאלעס$|^the palace$/i, n: 'דער פאלעס', q: 'The Palace, 780 McDonald Ave, Brooklyn, NY', ad: '780 McDonald Ave, בארא פארק' },
];
function hallFix(p) {
  if (!p) return p;
  const segs = String(p).split(/\s*·\s*/); const head = segs[0].replace(/^ב?(?:אולם|היכל)\s+/, '');
  const h = HALLS.find((x) => x.a.test(head) || x.a.test(head.split(/[,،]/)[0].trim()));
  if (!h) return p;
  return ['🏛️ ' + h.n + ' — ' + h.ad].concat(segs.slice(1)).join(' · ');
}
// v93 (the user 7:05 "Google Maps links for everything" — his own ask, the one exception to nothing-links-out): the map search for a row's place
const SIMTOWN = { frumtoronto: ['טאראנטא', 'Toronto, ON'], luachlkwd: ['לייקוואוד', 'Lakewood, NJ'], /*v336ar*/ gitmorgen: ['וויליאמסבורג', 'Williamsburg, Brooklyn, NY'], dvaryoim: ['וויליאמסבורג', 'Williamsburg, Brooklyn, NY'], luachbp: ['בארא פארק', 'Boro Park, Brooklyn, NY'], luachmon: ['מאנסי', 'Monsey, NY'], kjweekly: ['קרית יואל', 'Kiryas Joel, NY'] };
function simMap(p, s) {
  if (!p) return '';
  const segs = String(p).split(/\s*·\s*/); const head = segs[0].replace(/^ב?(?:אולם|היכל)\s+/, '');
  const h = HALLS.find((x) => x.a.test(head) || x.a.test(head.split(/[,،]/)[0].trim()));
  if (h) return h.q;
  const town = SIMTOWN[s]; const q = segs[0].replace(/^ב(?=ביהמ"ד|בית|אולם|היכל)/, '').replace(/^בבית מו"ח$/, '');
  if (!q || /^(?:אולם|באולם הכלה|הכלה)$/.test(q) || /^ב?בית (?:מו"ח|אביו|החתן|הכלה|הורי)/.test(q)) return town ? town[1] : '';
  return q + (town && !q.includes(town[0]) ? ', ' + town[1] : '');
}
const TOWNS_YI = { 'מאנסי': 'Monsey, NY', 'ווילאמסבורג': 'Williamsburg, Brooklyn, NY', 'וומ"ס': 'Williamsburg, Brooklyn, NY', 'ב"פ': 'Boro Park, Brooklyn, NY', 'בארא פארק': 'Boro Park, Brooklyn, NY', 'ק"י': 'Kiryas Joel, NY', 'קרית יואל': 'Kiryas Joel, NY', 'לעיקוואד': 'Lakewood, NJ', 'לייקוואד': 'Lakewood, NJ', 'מאנטריאל': 'Montreal, QC', 'לאנדאן': 'London, UK', 'לונדון': 'London, UK', 'פלעטבוש': 'Flatbush, Brooklyn, NY', 'אנטווערפן': 'Antwerp, Belgium', 'בני ברק': 'Bnei Brak', 'ירושלים': 'Jerusalem', 'בית שמש': 'Beit Shemesh', 'קרית טאהש': 'Kiryas Tosh, QC', 'טאהש': 'Kiryas Tosh, QC', 'ספרינג וועלי': 'Spring Valley, NY', 'מאנרא': 'Monroe, NY', 'ניו סקווער': 'New Square, NY', 'סקווירא': 'New Square, NY' };
function simMapRow(i, x) { // a real place first; else the first town printed beside the names; else the paper's own town; else the feed's places
  const s = i.s || i.src; const q = simMap(x.place, s);
  if (q) { const h = HALLS.find((y) => y.q === q); return { q, t: h ? '' : '' }; }
  const tm = /\(([^()]{2,25})\)/.exec(x.who || ''); if (tm) { const tw = tm[1].trim(); const en = TOWNS_YI[tw]; if (en) return { q: en, t: tw }; }
  if (SIMTOWN[s]) return { q: SIMTOWN[s][1], t: SIMTOWN[s][0] };
  const ext = (SIMEXT.items || []).find((y) => y.w === x.who && y.p_en); if (ext) { const p0 = ext.p_en.split(/\s*·\s*/)[0]; return { q: p0, t: p0 }; }
  return null;
}
// v99 (the user 7:12 PM Nov 1: "all Jewish areas should be separate"): every simcha gets one area — the hall's town, else the place/town printed with the names, else the paper's own town
const SIM_AREAS = [ /*v336ar (the user Nov 10 9:28 PM "add all Jewish areas"): every area that has simchas shows; the first match wins, so a neighborhood comes before its city; 4th = region*/
  ['וויליאמסבורג', 'Williamsburg', /וו?יל(?:י)?אמסבורג|וומ"ס|williamsburg|1121[16]|11249/i, 'ny'],
  ['בארא פארק', 'Boro Park', /בארא ?פארק|(?:^|[\s(])ב"פ(?:$|[\s),])|boro(?:ugh)? ?park|11219|11204|11218/i, 'ny'],
  ['קראון הייטס', 'Crown Heights', /קראון[ -]?הייטס|קרוין הייטס|crown heights|11213|11225/i, 'ny'],
  ['פלעטבוש', 'Flatbush', /פלעטבוש|flatbush|midwood|marine park|11230|11210/i, 'ny'],
  ['סטעטן איילענד', 'Staten Island', /סטעטן[ -]?איילענד|staten island/i, 'ny'],
  ['קווינס', 'Queens', /קווינס|קיו גארדענס|פארעסט הילס|queens|kew gardens|forest hills/i, 'ny'],
  ['פייוו טאונס', 'Five Towns / Far Rockaway', /פייוו[ -]?טאונס|פאר[ -]?ראקאוו?עי|סידערהורסט|וואודמיר|five towns|5 towns|far rockaway|cedarhurst|woodmere|lawrence,? ny|inwood,? ny/i, 'ny'],
  ['קרית יואל', 'Kiryas Joel', /קרית יואל|(?:^|[\s(])ק"י(?:$|[\s),])|kiryas joel|monroe|מאנרא/i, 'up'],
  ['מאנסי', 'Monsey', /מאנסי|ספרינג ?וועלי|ניו סקווער|סקווירא|monsey|spring valley|new square|pomona|wesley hills|airmont/i, 'up'],
  ['בלומינגבורג', 'Bloomingburg', /בלומינג?בורג|bloomingburg/i, 'up'],
  ['וואודרידזש', 'Woodridge', /וואודרידזש|וואודרידש|woodridge/i, 'up'],
  ['קעטסקילס', 'Catskills', /קעטסקילס|קאטסקילס|פאלסבורג|מאנטיסעלא|catskills|fallsburg|monticello/i, 'up'],
  ['לייקוואוד', 'Lakewood', /ל(?:יי|עי)קוואו?ד|lakewood|toms river|jackson,? nj/i, 'nj'],
  ['פאסעיק', 'Passaic', /פאסעיק|פאסייק|passaic|clifton,? nj/i, 'nj'],
  ['טינעק', 'Teaneck', /טינעק|טיינעק|teaneck|bergenfield|englewood/i, 'nj'],
  ['היילענד פארק', 'Highland Park / Edison', /היילענד פארק|עדיסאן|highland park,? nj|edison,? nj/i, 'nj'],
  ['באלטימאר', 'Baltimore', /באלטימאר|באלטימאָר|baltimore|pikesville/i, 'us'],
  ['סילווער ספרינג', 'Silver Spring / Washington', /סילווער ספרינג|silver spring|washington,? d\.?c/i, 'us'],
  ['פילאדעלפיע', 'Philadelphia', /פילאדעלפיע|פילאדעלפיא|philadelphia|bala cynwyd/i, 'us'],
  ['סקרענטאן', 'Scranton', /סקרענטאן|סקראנטאן|scranton/i, 'us'],
  ['וואטערבורי', 'Waterbury', /וואטערבורי|waterbury/i, 'us'],
  ['באסטאן', 'Boston', /באסטאן|boston|brookline/i, 'us'],
  ['קליוולענד', 'Cleveland', /קליוו?ל(?:ע|א)נד|קליווילאנד|cleveland|university heights/i, 'us'],
  ['פיטסבורג', 'Pittsburgh', /פיטסבורג|pittsburgh/i, 'us'],
  ['סינסינאטי', 'Cincinnati', /סינסינאטי|cincinnati/i, 'us'],
  ['דעטראיט', 'Detroit', /דעטראיט|דעטרויט|detroit|southfield|oak park,? mi/i, 'us'],
  ['שיקאגא', 'Chicago', /שיקאגא|שיקאגו|שיקאגע|chicago|skokie|west rogers park/i, 'us'],
  ['מילוואקי', 'Milwaukee', /מילוואקי|milwaukee/i, 'us'],
  ['מיניאפאליס', 'Minneapolis', /מיניאפאליס|minneapolis|st\.? louis park/i, 'us'],
  ['סיינט לואיס', 'St. Louis', /סיינט לואיס|st\.? louis(?! park)/i, 'us'],
  ['מעמפיס', 'Memphis', /מעמפיס|memphis/i, 'us'],
  ['אטלאנטא', 'Atlanta', /אטלאנטא|atlanta/i, 'us'],
  ['דאלאס', 'Dallas', /דאלאס|dallas/i, 'us'],
  ['יוסטאן', 'Houston', /יוסטאן|היוסטאן|houston/i, 'us'],
  ['דענווער', 'Denver', /דענווער|denver/i, 'us'],
  ['פיניקס', 'Phoenix', /פיניקס|phoenix/i, 'us'],
  ['לאס וועגאס', 'Las Vegas', /לאס וועגאס|las vegas/i, 'us'],
  ['לאס אנדזשעלעס', 'Los Angeles', /לאס אנד?ז?שעלע?ס|לאס אנזשעלעס|לאס אנג׳לס|לוס אנג׳לס|לוס אנגלס|los angeles|valley village|hancock park/i, 'us'],
  ['סאן דיעגא', 'San Diego', /סאן דיעגא|san diego/i, 'us'],
  ['סאן פראנסיסקא', 'San Francisco', /סאן פראנסיסקא|san francisco/i, 'us'],
  ['סיעטל', 'Seattle', /סיעטל|seattle/i, 'us'],
  ['מייאמי', 'Miami', /מייאמי|מיאמי|סורפסייד|miami|surfside|aventura|bal harbour/i, 'us'],
  ['האליוואוד', 'Hollywood FL', /האליוואוד|hollywood,? fl/i, 'us'],
  ['באקא ראטאן', 'Boca Raton', /באקא ראטאן|בוקה רטון|boca raton/i, 'us'],
  ['ארלאנדא', 'Orlando', /ארלאנדא|orlando/i, 'us'],
  ['לעיקפראנט', 'Lakefront (Okeechobee)', /לעיק-?פראנט|לייק-?פראנט|אקיטשאבי|אקיטשאובי|אוקיטשאובי|lakefront estates|okeechobee/i, 'us'],
  ['קרית טאהש', 'Kiryas Tosh', /טאהש|באוסבריאנד|tosh|boisbriand/i, 'ca'],
  ['מאנטרעאל', 'Montreal', /מאנטר(?:ע|י)?אל|אוטרעמאנט|montr[eé]al|outremont/i, 'ca'],
  ['טאראנטא', 'Toronto', /טאראנטא|טורונטו|טה?ארנהיל|toronto|thornhill/i, 'ca'],
  ['אטאווע', 'Ottawa', /אטאווע|ottawa/i, 'ca'],
  ['ווינעפעג', 'Winnipeg', /ווינעפעג|winnipeg/i, 'ca'],
  ['וואנקאווער', 'Vancouver', /וואנקאווער|vancouver/i, 'ca'],
  ['גאלדערס גרין', 'Golders Green', /גאלדערס גרין|העדאן|golders green|hendon/i, 'uk'],
  ['לאנדאן', 'London', /לאנדאן|לונדון|london|stamford hill|סטעמפארד/i, 'uk'],
  ['מאנטשעסטער', 'Manchester', /מאנטשעסטער|מענטשעסטער|מנצ׳סטר|manchester|salford|prestwich/i, 'uk'],
  ['גייטסהעד', 'Gateshead', /גייטסהעד|גיטסהעד|gateshead/i, 'uk'],
  ['קענוועי איילענד', 'Canvey Island', /קענוועי|קאנוועי|canvey/i, 'uk'],
  ['לידס', 'Leeds', /לידס|leeds/i, 'uk'],
  ['אנטווערפן', 'Antwerp', /אנטווערפן|אנטוורפן|antwerp|anvers/i, 'eu'],
  ['בריסל', 'Brussels', /בריסל|brussels/i, 'eu'],
  ['אמסטערדאם', 'Amsterdam', /אמסטערדאם|amsterdam/i, 'eu'],
  ['פאריז', 'Paris', /פאריז|פאריס|paris/i, 'eu'],
  ['שטראסבורג', 'Strasbourg', /שטראסבורג|סטראסבורג|strasbourg/i, 'eu'],
  ['ציריך', 'Zurich', /ציריך|z[uü]rich/i, 'eu'],
  ['באזל', 'Basel', /באזל|באזעל|basel/i, 'eu'],
  ['זשענעווע', 'Geneva', /זשענעווע|geneva/i, 'eu'],
  ['לוגאנא', 'Lugano', /לוגאנא|lugano/i, 'eu'],
  ['וויען', 'Vienna', /וויען|vienna/i, 'eu'],
  ['מיילאנד', 'Milan', /מיילאנד|milan/i, 'eu'],
  ['בערלין', 'Berlin', /בערלין|berlin/i, 'eu'],
  ['פראנקפורט', 'Frankfurt', /פראנקפורט|frankfurt/i, 'eu'],
  ['מינכן', 'Munich', /מינכן|munich/i, 'eu'],
  ['פראג', 'Prague', /פראג|prague/i, 'eu'],
  ['בודאפעשט', 'Budapest', /בודאפעשט|בודפשט|budapest/i, 'eu'],
  ['ווארשע', 'Warsaw', /ווארשע|warsaw/i, 'eu'],
  ['מאסקווע', 'Moscow', /מאסקווע|moscow/i, 'eu'],
  ['קיעוו', 'Kyiv', /קיעוו|kyiv|kiev/i, 'eu'],
  ['אדעס', 'Odessa', /אדעס|odessa|odesa/i, 'eu'],
  ['גיבראלטאר', 'Gibraltar', /גיבראלטאר|gibraltar/i, 'eu'],
  ['ירושלים', 'Yerushalayim', /ירושלים|ירושלם|עיה"ק|עיה״ק|מאה שערים|הר נוף|רמת שלמה|jerusalem|yerushalayim|har nof|ramat shlomo/i, 'ey'],
  ['בני ברק', 'Bnei Brak', /בני\s?ברק|bnei brak/i, 'ey'],
  ['בית שמש', 'Beit Shemesh / RBS', /בית\s?שמש|רמב"ש|רמב״ש|beit shemesh|bet shemesh|\brbs\b/i, 'ey'],
  ['מודיעין עילית', 'Modiin Illit', /מודיעין עילית|קרית ספר|modiin illit|kiryat sefer/i, 'ey'],
  ['ביתר עילית', 'Beitar Illit', /ביתר|beitar/i, 'ey'],
  ['אלעד', 'Elad', /(?:^|[\s(,·])(?:ב|מ)אלעד(?=$|[\s),·])|\(אלעד\)|,\s*אלעד(?=$|[\s),·])|^אלעד$|\belad\b/i, 'ey'],
  ['אשדוד', 'Ashdod', /אשדוד|ashdod/i, 'ey'],
  ['קרית גת', 'Kiryat Gat', /קרי?ית גת|kiryat gat/i, 'ey'],
  ['חריש', 'Charish', /(?:^|[\s(])(?:ב|מ)?חריש(?=$|[\s),])|harish|charish/i, 'ey'],
  ['נתניה', 'Netanya', /נתניה|קרית צאנז|netanya/i, 'ey'],
  ['חיפה', 'Haifa', /חיפה|haifa/i, 'ey'],
  ['רכסים', 'Rechasim', /רכסים|rechasim|rekhasim/i, 'ey'],
  ['פתח תקוה', 'Petach Tikva', /פתח תקו?וה|petah? tikva/i, 'ey'],
  ['רחובות', 'Rechovot', /רחובות|rehovot/i, 'ey'],
  ['באר שבע', 'Beer Sheva', /באר שבע|beer sheva|beersheba/i, 'ey'],
  ['צפת', 'Tzfas', /צפת|safed|tzfat|tzfas/i, 'ey'],
  ['טבריה', 'Teveria', /טבריה|tiberias|tveria/i, 'ey'],
  ['חצור', 'Chatzor HaGlilit', /חצור הגלילית|hatzor/i, 'ey'],
  ['טלז סטון', 'Telz Stone', /טלז סטון|קרית יערים|telz stone|kiryat ye.?arim/i, 'ey'],
  ['ארץ ישראל', 'Eretz Yisroel', /ארה"ק|אה"ק|אה״ק|ארץ ישראל|אשקלון|תל אביב|עמנואל(?= |$)|eretz yisroel|israel/i, 'ey'],
  ['מעלבורן', 'Melbourne', /מעלבורן|מעלבארן|melbourne/i, 'world'],
  ['סידני', 'Sydney', /סידני|sydney/i, 'world'],
  ['יאהאנעסבורג', 'Johannesburg', /יאהאנעסבורג|יוהנסבורג|johannesburg/i, 'world'],
  ['קאפשטאט', 'Cape Town', /קאפשטאט|cape town/i, 'world'],
  ['מעקסיקא', 'Mexico City', /מעקסיקא|מקסיקו|mexico/i, 'world'],
  ['בוענאס איירעס', 'Buenos Aires', /בוענאס איירעס|בואנוס איירס|buenos aires/i, 'world'],
  ['סאו פאולא', 'São Paulo', /סאו פאולא|סאו פאולו|s[aã]o paulo/i, 'world'],
  ['פאנאמא', 'Panama', /פאנאמא|פנמה|panama/i, 'world'],
];
const SIM_REG = [['us', '🇺🇸 אמעריקע', '🇺🇸 USA'], ['ca', '🇨🇦 קאנאדע', '🇨🇦 Canada'], ['uk', '🇬🇧 ענגלאנד', '🇬🇧 England'], ['eu', '🇪🇺 אייראפע', '🇪🇺 Europe'], ['ey', '🇮🇱 ארץ ישראל', '🇮🇱 Eretz Yisroel'], ['world', '🌍 די וועלט', '🌍 World']]; const SIM_FLAT = ['ny', 'up', 'nj']; const SIM_LBL = { 'ארץ ישראל': ['כלל ארץ ישראל', 'All of EY'] }; /*v336ar*/
function simAreaIn(rg, s) { s = String(s || ''); if (!s) return ''; const a = SIM_AREAS.find((x) => x[3] === rg && x[2].test(s)); return a ? a[0] : ''; } /*v336ar*/
const SIM_OTHER = ['אנדערע', 'Others'];
function simAreaTest(s) { s = String(s || ''); if (!s) return ''; const a = SIM_AREAS.find((x) => x[2].test(s)); return a ? a[0] : ''; }
function simAreaOf(i, x) {
  if (i._a) return i._a;
  const s = i.s || i.src; let ar = '';
  if (i.a && SIM_AREAS.some((q) => q[0] === i.a)) ar = i.a;
  if (ar && ['ארץ ישראל', 'לאנדאן', 'מאנטרעאל'].includes(ar)) { const g = SIM_AREAS.find((q) => q[0] === ar)[3]; const t = simAreaIn(g, [x.place, x.who, i.w, i.w_en, i.p, i.p_en].join(' ')); if (t) ar = t; } /*v336ar: the box's broad area → the city inside it*/
  if (!ar && x.place) { const segs = String(x.place).split(/\s*·\s*/); const head = segs[0].replace(/^ב?(?:אולם|היכל)\s+/, ''); const h = HALLS.find((y) => y.a.test(head) || y.a.test(head.split(/[,،]/)[0].trim())); ar = h ? simAreaTest(h.ad) : simAreaTest(x.place); }
  if (!ar && i.a === 'אנדערע') { /*v336ar: 'others' rows get their own town when it is printed (FrumToronto → Toronto, a town in brackets, the hall's place)*/ if (s === 'frumtoronto') ar = 'טאראנטא'; if (!ar) String(x.who || i.w || '').replace(/\(([^()]{2,25})\)/g, (m, g) => { if (!ar) ar = simAreaTest(g); return m; }); if (!ar && x.place) ar = simAreaTest(x.place); if (!ar) ar = SIM_OTHER[0]; }
  if (!ar) { const tm = /\(([^()]{2,25})\)/.exec(x.who || ''); if (tm) ar = simAreaTest(tm[1]); }
  if (!ar && SIMTOWN[s]) ar = simAreaTest(SIMTOWN[s][0]);
  if (!ar && i.pen) ar = simAreaTest(i.pen);
  if (!ar && !i.ext) ar = simAreaTest((i.T || '') + ' ' + (i.t || '') + ' ' + (i.x || ''));
  if (!ar && i.wen) ar = simAreaTest(i.wen);
  i._a = ar || SIM_OTHER[0];
  // v190 (the user Nov 3): a simcha shows under EVERY town printed in it (chosson side or kallah side), not only the first one
  const aa = new Set([i._a]); (Array.isArray(i.aa) ? i.aa : []).forEach((q) => { if (SIM_AREAS.some((z) => z[0] === q)) aa.add(q); });
  String((x && x.who) || i.w || '').replace(/\(([^()]{2,25})\)/g, (m, g) => { const t = simAreaTest(g); if (t) aa.add(t); return m; });
  i._aa = [...aa];
  return i._a;
}
function mapsUrl(q) { // v124 (QA P2-9): no "וואך נאכט:" kind prefix and no Yiddish hall words in the address Google gets — street + town
  let s = String(q || '').replace(/^\s*[^:\d,]{1,25}:\s*/, '').trim();
  const seg = s.split(/\s*,\s*/).filter(Boolean); if (seg.some((x) => /[A-Za-z]/.test(x))) s = seg.filter((x) => /[A-Za-z0-9]/.test(x) && !/[\u05d0-\u05ea]{2}/.test(x)).join(', ') || s;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s); }
function simOne(k) { return ({ chas: ['חתונה', 'Wedding'], sb: ['שבע ברכות', 'Sheva brachos'], tn: ['תנאים / ווארט', 'Tenaim / vort'], sd: ['שידוך', 'Engagement'], bm: ['בר מצוה', 'Bar mitzvah'], br: ['ברית', 'Bris'], ap: ['אפשערן', 'Upsherin'], bb: ['געבורט', 'Birth'], ot: ['שמחה', 'Simcha'] })[k] || ['שמחה', 'Simcha']; }
function simParse(i) {
  let t = String(i.T || i.t || '').replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
  t = t.replace(/^(?:ווידעא|ווידעאו|בילדער|פאטאס|גאלעריע|לייוו|video|photos|watch|live)\s*[:\-–|]\s*/i, '').replace(/^(?:נאך |מער |עקסקלוסיוו[:]? )?(?:בילדער|פאטאס) (?:פון(?:עם| די| דער)?|ביי) /, '');
  const he = /[א-ת]/.test(t);
  let who = '', rel = '', place = '';
  if (he) {
    const nm = '[א-ת"\'״׳\\-]+';
    const W = new RegExp('((?:כ"ק |כ״ק )?(?:ה?אדמו"?ר|הגה"[צק]|הרה"[צק]|ה?רבי|ה?גאון(?: ה?צדיק)?(?: רבי)?|ה?רה"?[גח](?: ר\')?|ר\'|אב"ד|ה?רב(?:ה"ג)?|הנגיד(?: ר\')?|מר)\\s+' + nm + '(?:\\s+(?!שליט|זצ|ז"ל|ני"ו|הי"ו|מיט|אין|ביי|האט|איז|פון|לרגל|לרפו|נעכטן|היינט|ווי|וואס|געפייערט|פייערט|פארגעקומען)' + nm + '){0,3}(?:\\s+שליט"?א)?)');
    const m = W.exec(t); if (m) who = m[1].replace(/\s+שליט"?א$/, ' שליט"א').trim();
    if (m) { // v81: a title + role words only ("הגה"צ ראש ישיבת") is no name — take the whole phrase up to the next stop ("הגה"צ ראש ישיבת וויזניץ שליט"א")
      const ROLE = /^(?:כ"ק|כ״ק|ה?אדמו"?ר|הגה"[צק]|הרה"[צק]|ה?רבי|ה?גאון|ה?צדיק|ה?רה"?[גח]|ר'|אב"ד|גאב"ד|ראב"ד|ה?רב|רבה|ראש|ישיבת|ישיבה|ישיבות|דקהל|דק"ק|קהל|דומ"ץ|מו"ץ|מגיד|משגיח|מנהל|הנגיד|מר|ד|של)$/;
      const toks = who.split(' ').filter((w) => !/^שליט"?א$/.test(w));
      if (!toks.some((w) => !ROLE.test(w)) || ROLE.test(toks[toks.length - 1])) {
        const tail = t.slice(m.index).split(/\s*[,:;|–—]\s*|\s+-\s+/)[0].split(' ');
        const STOP = /^(?:מיט|אין|ביי|האט|איז|לרגל|לרפו"?ש|נעכטן|היינט|ווי|וואס|געפייערט|פייערט|פארגעקומען|ווען|אום|וועגן)$/;
        const out = []; for (const w of tail) { if (out.length && STOP.test(w)) break; out.push(w); if (/^שליט"?א$/.test(w) || out.length >= 9) break; }
        if (out.length > who.split(' ').length) who = out.join(' ');
      }
    }
    if (!who) { const m2 = /(?:בית|חצר|חצרות הקודש)\s+(מ?[א-ת"']+)/.exec(t); if (m2) who = m2[0]; }
    const r = /(?:^|\s)(בת|בן|בנו|בתו|נכד|נכדת|נכדו|נכדתו|אייניקל|אייניקלעך|זון|טאכטער|אור נכדו|נין)(?:\s|$)/.exec(m ? t.slice(0, m.index + 3) : t); if (r) rel = { 'בת': 'טאכטער', 'בתו': 'טאכטער', 'טאכטער': 'טאכטער', 'בן': 'זון', 'בנו': 'זון', 'זון': 'זון', 'נכד': 'אייניקל', 'נכדו': 'אייניקל', 'נכדת': 'אייניקל', 'נכדתו': 'אייניקל', 'אייניקל': 'אייניקל', 'אייניקלעך': 'אייניקלעך', 'אור נכדו': 'אייניקל', 'נין': 'אור-אייניקל' }[r[1]] || '';
    const p1 = /(?:^|\s)אין\s+((?!דער |די |דעם |א |אן )[א-ת"' ]{2,40}?)(?=\s+(?:מיט|ביי|לרגל|נעכטן|היינט|פון|וואו|אום|ווי|וואס|ווען)|$|[,.:])/.exec(t);
    const p2 = /(?:בחצרות הקודש|בהיכל|באולם|אין זאל|אין האל|אין שוהל|אין בית המדרש)\s+(מ?[א-ת"']+(?:\s+(?!מיט|ביי|לרגל|נעכטן|היינט|פון|ווי|וואס)[א-ת"']+)?)/.exec(t);
    if (m && /השתתפות(?: פון)?\s*$|מיט\s*$/.test(t.slice(0, m.index))) rel = 'mit';
    place = p2 ? p2[0].replace(/^בחצרות הקודש\s+/, 'חצר ').replace(/^ב(היכל|אולם)/, '$1') : (p1 ? p1[1].trim() : '');
  }
  if (place && who.includes(place.replace(/^חצר /, ''))) place = '';
  const named = !!who;
  if (!who) { // no clear name: our own short line from the headline, without the fancy words
    who = t.replace(/(?:^|\s)(?:הערליכע?|גייטרייכע?|פרייליכע?|ערהויבענע?|גלענצנדע?|מרהיבה|שמחת|העליכן|הערליכן|פרעכטיגע?)(?=\s)/g, ' ').replace(/\s+/g, ' ').trim();
    who = who.replace(/^(?:אינטערוויו|exclusive|interview)\s*[:\-–|]\s*/i, ''); // v81: the whole headline phrase, not a cut title
    if (who.length > 140) who = who.slice(0, 138).replace(/\s\S*$/, '') + '…';
  }
  return { who, rel, place, named };
}
function simDayHead(d) {
  const x = new Date(d); const k = dayKey(d);
  if (k === dayKey(Date.now())) return L('היינט', 'Today');
  if (k === dayKey(Date.now() - 864e5)) return L('נעכטן', 'Yesterday');
  return lang === 'en' ? x.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : HDAYS[x.getDay()] + ' · ' + x.toLocaleDateString('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long' }).replace(/\s*\d{4}$/, '');
}
let SIM_FULL_AT = 0; let SIM_TOK = 0;
let SIMA = ''; try { localStorage.removeItem('kh_sima'); } catch (e) {} window.addEventListener('hashchange', () => { if (!/^#\/simchas/.test(location.hash)) SIMA = ''; }); // v190
async function renderSimchas(force) {
  setHead(L('🎉 מזל טוב · שמחות', '🎉 Mazel Tov · Simchas'));
  if (!view.querySelector('.simp')) view.innerHTML = '<div class="simp"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>';
  let r; // v176: first paint from our own simchas file within ~1-2 s, then the live news simchas fill in
  if (!force && Date.now() - SIM_FULL_AT > 5 * 60e3) { r = await getSimchas(false, true); const tk = ++SIM_TOK; getSimchas(false).then(() => { SIM_FULL_AT = Date.now(); if (route[0] === 'simchas' && tk === SIM_TOK) renderSimchas(); }).catch(() => {}); }
  else r = await getSimchas(force);
  if (route[0] !== 'simchas') return;
  cur = [];
  const want = route[1] || '';
  const wk = Date.now() - 8 * 864e5; const wk14 = Date.now() - 14 * 864e5; // v114: KJ weeklies print shidduchim ~a week late
  let all = (r.all || []).filter((i) => i.d && i.d > ((i.k || i.sk || i.kind) === 'sd' ? wk14 : wk) && i.d <= Date.now() + 36e5);
  all = all.filter((i) => !SIM_NO.test((i.T || '') + ' ' + (i.t || '')) && !/^(?:אינטערוויו|interview|ראיון|שמועס)/i.test(i.T || ''));
  { const seen = new Set(); const nk = (x) => x.replace(/[\s"'״׳ויא]/g, ''); all = all.filter((i) => { const x = simParse(i); i._p = x; if (lang === 'yi' && !x.named) return false; const k = i.sk + '|' + nk(x.who); if (seen.has(k)) return false; seen.add(k); return true; }); }
  all.forEach((i) => { i.g = 'h'; }); // the heimish/Rebbishe news simchas
  { const seen = new Set(all.map((i) => i.sk + '|' + i._p.who)); (SIMEXT.items || []).forEach((x) => { if (!x || !x.w || !x.d || x.d <= (x.k === 'sd' ? wk14 : wk) || x.d > Date.now() + 36e5) return; const k = (SIM_KINDS.some((q) => q[0] === x.k) ? x.k : 'ot'); if (seen.has(k + '|' + x.w)) return; seen.add(k + '|' + x.w); all.push({ d: x.d, sk: k, g: x.g === 'h' ? 'h' : 'o', ext: 1, src: x.s, a: x.a || '', pen: x.p_en || '', wen: x.w_en || '', _p: { who: x.w, rel: '', place: (lang === 'en' && x.p_en) ? x.p_en : (x.p || ''), named: true } }); }); }
  all.sort((a, b) => (b.d || 0) - (a.d || 0));
  const grp = (() => { try { return localStorage.getItem('kh_simg') || ''; } catch (e) { return ''; } })();
  const gN = { '': all.length, h: all.filter((i) => i.g === 'h').length, o: all.filter((i) => i.g !== 'h').length };
  const gchips = gN.o && gN.h ? '<div class="chips simgchips">' + [['', L('אלע', 'All')], ['h', L('היימיש', 'Heimish')], ['o', L('אנדערע קרייזן', 'Others')]].map((g) => `<button class="chip" data-simg="${g[0]}"${grp === g[0] ? ' aria-pressed="true"' : ''}>${esc(g[1])} <b>${gN[g[0]]}</b></button>`).join('') + '</div>' : '';
  if (grp === 'h') all = all.filter((i) => i.g === 'h'); else if (grp === 'o') all = all.filter((i) => i.g !== 'h');
  const allK = all;
  if (want && SIM_KINDS.some((k) => k[0] === want)) all = all.filter((i) => i.sk === want);
  const kinds = SIM_KINDS.map((k) => ({ k: k[0], ic: k[3], n: allK.filter((i) => i.sk === k[0]).length, yi: k[1], en: k[2] })).filter((k) => k.n || k.k === 'tn' || k.k === 'br'); // v99: תנאים and וואך נאכט always have their chip (the user)
  const chips = kinds.length > 1 ? '<div class="chips simchips"><button class="chip" data-simf=""' + (!want ? ' aria-pressed="true"' : '') + '>' + L('אלע', 'All') + '</button>' + kinds.map((g) => `<button class="chip" data-simf="${g.k}"${want === g.k ? ' aria-pressed="true"' : ''}>${g.ic} ${esc(L(g.yi, g.en))} <b>${g.n}</b></button>`).join('') + '</div>' : '';
  // v92 (the user 6:59): everyone's simchas first; the Rebbishe ones (from the news) in their own section at the bottom, same full-row format
  const mkDays = (arr) => { const ds = []; arr.forEach((i) => { const k = dayKey(i.d); let g = ds.find((x) => x.k === k); if (!g) { g = { k, d: i.d, its: [] }; ds.push(g); } g.its.push(i); }); return ds; };
  const kic = (k) => (SIM_KINDS.find((x) => x[0] === k) || SIM_KINDS[SIM_KINDS.length - 1])[3];
  const kLabel = (i, x) => { const w = String(x.who || ''); if (i.sk === 'br') { if (/^וואך ?נאכט/.test(w)) return ['וואך נאכט', 'Vach nacht']; if (/^שלום זכר/.test(w)) return ['שלום זכר', 'Shalom zachar']; if (/^פדיון הבן/.test(w)) return ['פדיון הבן', 'Pidyon haben']; } if (i.sk === 'tn' && /תנאים/.test(w)) return ['תנאים', 'Tenaim']; return simOne(i.sk); };
  const rowsHTML = (ds) => ds.map((g) => `<div class="simday">${esc(simDayHead(g.d))} <small>${g.its.length}</small></div><ul class="simlist">` + g.its.map((i) => {
    const x = i._p || simParse(i); const kw = kLabel(i, x); const pl = lang === 'en' ? x.place : hallFix(x.place);
    const tm = new Date(i.d).toLocaleTimeString(lang === 'en' ? 'en-US' : 'he-IL', { hour: 'numeric', minute: '2-digit' });
    return `<li class="simrow"><span class="simic">${kic(i.sk)}</span><span class="simtx"><span class="simk">${esc(L(kw[0], kw[1]))}${i._a && (!i.ext || area) ? ' · ' + esc(i._a) : ''}</span><b dir="auto">${x.rel === 'mit' ? L('מיט ', 'with ') : x.rel ? esc(x.rel) + L(' פון ', ' of ') : ''}${lang === 'en' && i.wen ? esc(i.wen) : simWho(x.who)}</b>${pl ? `<small dir="auto">${/^🏛️/.test(pl) ? '' : '📍 '}${esc(pl)}</small>` : ''}${(() => { const m = simMapRow(i, x); return m ? `<a class="simmap" href="${esc(mapsUrl(m.q))}" target="_blank" rel="noopener">📍 ${L('מעפ', 'Map')}${m.t ? ' · ' + esc(m.t) : ''}</a>` : ''; })()}${i.src === 'dvaryoim' ? `<small class="simcred">${L('מקור: דבר יום ביומו', 'Source: Dvar Yoim')}</small>` : ''}</span><span class="simtm" dir="ltr">${esc(tm)}</span></li>`;
  }).join('') + '</ul>').join('');
  // v99: area chips on top + one section per area (the user 7:12 PM)
  const ANAMES = SIM_AREAS.map((q) => [q[0], q[1]]).concat([SIM_OTHER]);
  allK.forEach((i) => simAreaOf(i, i._p || simParse(i)));
  let area = SIMA; // v190 (the user Nov 3: kept getting stuck on one town): the town filter always opens on אלע ערטער; a chosen town lasts only while you stay on the page
  const aN = {}; all.forEach((i) => { (i._aa || [i._a]).forEach((q) => { aN[q] = (aN[q] || 0) + 1; }); }); // v190: every town in the row counts
  /*v336ar: NY / upstate / NJ towns each a chip; the rest under a region chip (🇮🇱 ארץ ישראל ›) that opens its cities below — only places that have simchas*/
  const rgOf = (a) => { const q = SIM_AREAS.find((z) => z[0] === a); return q ? q[3] : ''; };
  const rN = {}; all.forEach((i) => { new Set((i._aa || [i._a]).map(rgOf).filter((g) => g && !SIM_FLAT.includes(g))).forEach((g) => { rN[g] = (rN[g] || 0) + 1; }); });
  if (area && (area.startsWith('R:') ? !rN[area.slice(2)] : !aN[area])) area = '';
  const selR = area.startsWith('R:') ? area.slice(2) : (rgOf(area) && !SIM_FLAT.includes(rgOf(area)) ? rgOf(area) : '');
  const schip = (v, lbl, n, on) => `<button class="chip" data-sima="${esc(v)}"${on ? ' aria-pressed="true"' : ''}>${esc(lbl)} <b>${n}</b></button>`;
  const snm = (q) => SIM_LBL[q[0]] ? L(SIM_LBL[q[0]][0], SIM_LBL[q[0]][1]) : L(q[0], q[1]);
  const achips = '<div class="chips simachips">' + schip('', '📍 ' + L('אלע ערטער', 'All areas'), all.length, !area) + SIM_AREAS.filter((q) => SIM_FLAT.includes(q[3]) && aN[q[0]]).map((q) => schip(q[0], snm(q), aN[q[0]], area === q[0])).join('') + SIM_REG.filter((r) => rN[r[0]]).map((r) => schip('R:' + r[0], L(r[1], r[2]) + (selR === r[0] ? ' ▾' : ' ›'), rN[r[0]], selR === r[0])).join('') + (aN[SIM_OTHER[0]] ? schip(SIM_OTHER[0], L(SIM_OTHER[0], SIM_OTHER[1]), aN[SIM_OTHER[0]], area === SIM_OTHER[0]) : '') + '</div>' + (selR ? '<div class="chips simachips simsub" style="margin-top:6px">' + SIM_AREAS.filter((q) => q[3] === selR && aN[q[0]]).map((q) => schip(q[0], snm(q), aN[q[0]], area === q[0])).join('') + '</div>' : ''); /*v336ar*/
  const shown = !area ? all : area.startsWith('R:') ? all.filter((i) => (i._aa || [i._a]).some((q) => rgOf(q) === area.slice(2))) : all.filter((i) => i._a === area || (i._aa && i._aa.includes(area))); /*v336ar*/
  const regular = shown.filter((i) => i.ext), rebb = shown.filter((i) => !i.ext);
  const aHead = (q, n) => `<div class="simarea" id="sima-${esc(q[0])}">📍 ${esc(L(q[0], q[1]))} <small>${n}</small></div>`;
  const regHTML = rowsHTML(mkDays(regular)); // v191 (the user Nov 3 11:02: under אלע ערטער the town sections looked like a stuck Williamsburg filter): one list by day, all towns mixed; each card already shows its town
  const body = regHTML + (rebb.length ? `<div class="simtop simrebb"><b>👑 ${L('ביי רביים און רבנים', 'Rebbes & rabbonim')}</b><small>${rebb.length}</small></div>` + rowsHTML(mkDays(rebb)) : '');
  if (!want) { // v122 (the user: "lots of boxes, on top a line of all the new things" — same as news): 🆕 newest simchas, then one box per kind
    const SC = { chas: ['#c2416b', '#8a1f45'], sb: ['#7b4bc4', '#4f2d8c'], tn: ['#b8790e', '#875706'], sd: ['#2f5bd3', '#1b3891'], bm: ['#1e8a63', '#0e5e43'], br: ['#12938f', '#0a6663'], ap: ['#cf5139', '#972f1d'], bb: ['#2a7fb8', '#175785'], ot: ['#5b7a3a', '#3d5524'] };
    const SUB = { chas: 'וואו, ווען, ביי וועמען', sb: 'יעדן אוונט פון דער וואך', tn: 'תנאים · ווארט', sd: 'נייע שידוכים', bm: 'בר מצוה בחורים', br: 'ברית · שלום זכר · וואך נאכט', ap: 'אפשערן', bb: 'מזל טוב צום קינד', ot: 'אנדערע שמחות' };
    const newest = allK.slice().sort((a, b) => (b._t || b.d || 0) - (a._t || a.d || 0)).slice(0, 12);
    const nrow = '' && newest.length ? `<div class="sim-new"><div class="nb-h">${L('נייע שמחות', 'Newest')} <small>${newest.length}</small></div><div class="sim-newrow">${newest.map((i) => { const x = i._p || simParse(i); const k = SIM_KINDS.find((q) => q[0] === i.sk) || SIM_KINDS[SIM_KINDS.length - 1]; return `<button class="sim-nc" data-simgo="${i.sk}" style="--c1:${(SC[i.sk] || SC.ot)[0]}"><span class="sim-nk">${k[3]} ${esc(L(k[1], k[2]))}</span><b dir="auto">${esc(String(x.who || i.T || '').slice(0, 70))}</b><small>${esc(i._a || '')}</small></button>`; }).join('')}</div></div>` : '';
    const boxes = SIM_KINDS.map((k) => ({ k, n: allK.filter((i) => i.sk === k[0]).length })).filter((o) => o.n || o.k[0] === 'tn' || o.k[0] === 'br' || o.k[0] === 'sb');
    view.innerHTML = `<div class="simp simp3">${nrow}<div class="nb-h">${L('שמחות לויט סארט', 'By kind')}</div><div class="hgrid">${boxes.map((o) => `<button class="hubbox hb2" data-simgo="${o.k[0]}" style="--c1:${(SC[o.k[0]] || SC.ot)[0]};--c2:${(SC[o.k[0]] || SC.ot)[1]}"><span class="hi">${o.k[3]}</span><span class="ht"><b>${esc(L(o.k[1], o.k[2]))}</b><small class="hs">${SUB[o.k[0]] || ''}</small></span>${o.n ? `<small>${o.n}</small>` : ''}</button>`).join('')}<button class="hubbox hb2" data-simgo="all" style="--c1:#4a5568;--c2:#2b3444"><span class="hi">🎉</span><span class="ht"><b>${L('אלע שמחות', 'All simchas')}</b><small class="hs">${L('לויט ארט', 'by area')}</small></span><small>${allK.length}</small></button></div><p class="srcnote">${L('פון די היימישע צייטונגען און שמחה וועבסייטס · לעצטע וואך', 'From the heimish papers and simcha sites · past week')}</p></div>`;
    return;
  }
  const simBack = `<button class="nb-back" data-simgo=""><i>‹</i> ${L('צוריק', 'Back')}</button>`;
  const wantK = want ? SIM_KINDS.find((k) => k[0] === want) : null; // v128 (the user 10:26 PM "the title at the simchas is a mess"): one clean title = the kind, no third chip row
  view.innerHTML = `<div class="simp simp2"><div class="simtop">${simBack}<b>${wantK ? wantK[3] + ' ' + esc(L(wantK[1], wantK[2])) : '🎉 ' + L('אלע שמחות', 'All simchas')}</b><small>${shown.length}</small></div>` + achips + gchips + (want ? '' : chips) + (body || `<p class="empty">${want ? L('די צייטונגען האבן די וואך נאך נישט געדרוקט קיין ', 'The papers have not printed any ') + esc(L((SIM_KINDS.find((k) => k[0] === want) || ['', 'שמחות', 'simchas'])[1], (SIM_KINDS.find((k) => k[0] === want) || ['', '', 'simchas'])[2])) + L(' — מען קוקט יעדע האלבע שעה', ' yet — checked every half hour') : L('נאך נישטא קיין שמחות — קוקט שפעטער', 'No simchas yet — check later')}</p>`) + '</div>';
}
view.addEventListener('click', (e) => { if (route[0] !== 'simchas') return; const sg = e.target.closest('[data-simgo]'); if (sg) { go('simchas' + (sg.dataset.simgo ? '/' + sg.dataset.simgo : '')); return; } const ca = e.target.closest('[data-sima]'); if (ca) { SIMA = ca.dataset.sima; renderSimchas(); window.scrollTo(0, 0); return; } const cg = e.target.closest('[data-simg]'); if (cg) { try { localStorage.setItem('kh_simg', cg.dataset.simg); } catch (er) {} renderSimchas(); return; } const c = e.target.closest('[data-simf]'); if (c) { location.replace('#/simchas' + (c.dataset.simf ? '/' + c.dataset.simf : '')); } });
view.addEventListener('click', (e) => { if (route[0] !== 'simchas' || true) return; const c = e.target.closest('[data-simk]'); if (c) { const el = document.getElementById('sim-' + c.dataset.simk); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]); });
const PAPERS = [['wb', 'וויליאמסבורג', 'Williamsburg', ['gitmorgen', 'dvaryoim']], ['bp', 'בארא פארק', 'Boro Park', ['luachbp']], ['monsey', 'מאנסי', 'Monsey', ['luachmon']], ['kj', 'קרית יואל', 'Kiryas Joel', ['kjweekly']], ['lkwd', 'לייקוואוד', 'Lakewood', ['luachlkwd']]]; /*v336ar*/
// v158 (the user: "דבר יום ביומו … with all the old issues, pick any date"): every issue back to 2009 — a date picker + month list; opens in our own PDF viewer
const DV_FIRST = '2009-07-31';
function dvNY() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()); }
function dvUrl(iso) { const [y, m, d] = iso.split('-').map(Number); return `https://dvaryoim.com/images/Dvar_Yoim_${m}_${d}_${String(y).slice(2)}.pdf`; }
function dvPicker() { const t = dvNY(); return `<div class="dvpick" dir="rtl"><b>📅 ${L('דבר יום ביומו · אלטע נומערן ביז 2009', 'Dvar Yoim · back issues to 2009')}</b><label>${L('קלייבט א טאג:', 'Pick a day:')} <input type="date" id="dvdate" min="${DV_FIRST}" max="${t}" value="${t}"></label><button class="pbtn" id="dvgo">${L('עפענען', 'Open')} ›</button><button class="pbtn" id="dvmon">🗓️ ${L('לויט חודש', 'By month')}</button><div id="dvmonths"></div><small id="dvmsg"></small></div>`; }
function dvOpen(iso) { const dt = new Date(iso + 'T12:00:00'); const msg = $('#dvmsg'); if (dt.getDay() === 6) { if (msg) msg.textContent = L('שבת קומט עס נישט ארויס — קלייבט אן אנדערן טאג', 'No issue on Shabbos — pick another day'); return; } if (iso < DV_FIRST || iso > dvNY()) return; const u = dvUrl(iso); pdfItem = { s: 'dvaryoim', t: L('דבר יום ביומו', 'Dvar Yoim') + ' · ' + (lang === 'en' ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : yDate(dt, 1)), T: '', u, pdf: u, d: dt.getTime(), im: '' }; pdfItem.T = pdfItem.t; histAdd(pdfItem); go('pdf'); }
function dvMonths(y) { const t = dvNY(); const ty = +t.slice(0, 4); y = Math.max(2009, Math.min(ty, y || ty)); const MN = lang === 'yi' ? YMON : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const yrs = `<div class="dvyrs">${y > 2009 ? `<button class="pbtn" data-dvy="${y - 1}">‹ ${y - 1}</button>` : ''}<b>${y}</b>${y < ty ? `<button class="pbtn" data-dvy="${y + 1}">${y + 1} ›</button>` : ''}</div>`;
  const ms = MN.map((m, i) => { const k = `${y}-${String(i + 1).padStart(2, '0')}`; return (k < DV_FIRST.slice(0, 7) || k > t.slice(0, 7)) ? '' : `<button class="pbtn" data-dvm="${k}">${m}</button>`; }).join('');
  return yrs + `<div class="dvms">${ms}</div>`; }
function dvDays(k) { const [y, m] = k.split('-').map(Number); const n = new Date(y, m, 0).getDate(); const t = dvNY(); let h = ''; for (let d = 1; d <= n; d++) { const iso = `${k}-${String(d).padStart(2, '0')}`; if (iso < DV_FIRST || iso > t) continue; const sat = new Date(iso + 'T12:00:00').getDay() === 6; h += sat ? `<span class="dvd sat">${d}</span>` : `<button class="dvd" data-dvd="${iso}">${d}</button>`; } return `<div class="dvdays">${h}</div>`; }
view.addEventListener('click', (e) => {
  if (!e.target.closest('.dvpick')) return;
  const b = e.target.closest('#dvgo, #dvmon, [data-dvy], [data-dvm], [data-dvd]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const box = $('#dvmonths');
  if (b.id === 'dvgo') { const v = ($('#dvdate') || {}).value; if (v) dvOpen(v); }
  else if (b.id === 'dvmon') { if (box) box.innerHTML = box.innerHTML ? '' : dvMonths(); }
  else if (b.dataset.dvy) { if (box) box.innerHTML = dvMonths(+b.dataset.dvy); }
  else if (b.dataset.dvm) { if (box) box.innerHTML = dvMonths(+b.dataset.dvm.slice(0, 4)) + dvDays(b.dataset.dvm); }
  else if (b.dataset.dvd) dvOpen(b.dataset.dvd);
}, true);
view.addEventListener('change', (e) => { if (e.target && e.target.id === 'dvdate' && e.target.value) dvOpen(e.target.value); });
async function renderPapers() { // v124 (QA P2-7): draw at once from what is cached, then again as each paper arrives — the slowest source no longer holds the page
  setHead(L('צייטונגען', 'Papers'));
  if (!view.querySelector('.papers')) view.innerHTML = '<div class="papers"><div class="skel"></div><div class="skel"></div></div>';
  const keys = PAPERS.flatMap((p) => p[3]);
  let drawT = 0; const draw = () => { if (route[0] !== 'papers') return;
  cur = []; let n = 0;
  view.innerHTML = '<div class="papers">' + PAPERS.map((p) => { const its = p[3].flatMap((k) => ((srcData[k] || {}).items || []).slice(0, k === 'deryidd' ? 3 : 2).map((i) => ({ ...i, T: i.t }))); cur = cur.concat(its); const h = its.map((i) => rowHTML(i, n++)).join(''); return h ? `<div class="sech">📍 ${L(p[1], p[2])}</div><div class="items">${h}</div>` + p[3].map((k) => `<button class="more2" data-tile="src:${k}">${esc(L(SRC(k).y, SRC(k).n))} ›</button>` + (k === 'dvaryoim' ? dvPicker() : '')).join('') : ''; }).join('') + '</div>';
  }; const soon = () => { clearTimeout(drawT); drawT = setTimeout(draw, 120); };
  if (keys.some((k) => srcData[k] && (srcData[k].items || []).length)) draw();
  await Promise.all(keys.map(async (k) => { if (!srcData[k] || Date.now() - srcData[k].at > 5 * 60e3) { try { const j = await (await fetch('/api/s/' + k)).json(); srcData[k] = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; soon(); } catch (e) {} } }));
  clearTimeout(drawT); draw();
}
view.addEventListener('click', (e) => { if (route[0] !== 'papers') return; const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]); });
function renderMine() {
  setHead(L('מיינע', 'Mine'));
  const pos = Object.values(store.get('pos', {})).sort((a, b) => b.at - a.at).map((p) => ({ ...p.i, T: p.i.T || p.i.t, _p: p }));
  const fav = store.get('favs', []).map((x) => ({ ...x.i, T: x.i.T || x.i.t }));
  const his = store.get('hist', []).map((x) => ({ ...x.i, T: x.i.T || x.i.t }));
  const myl = store.get('mylist', []).map((x) => ({ ...x.i, T: x.i.T || x.i.t }));
  cur = [...pos, ...myl, ...fav, ...his]; let n = 0;
  const sec = (ttl, arr, extra) => { const h = arr.length ? `<div class="sech">${ttl}</div><div class="items">${arr.map((i) => { const r = rowHTML(i, n++); return extra ? r.replace('<span class="tx">', `<span class="tx"><span class="prog"><i style="width:${Math.round(100 * i._p.t / i._p.d)}%"></i></span>`) : r; }).join('')}</div>` : ''; if (!arr.length) n += 0; return h; };
  view.innerHTML = (cur.length || follows().length ? '' : `<div class="empty">${L('נאך גארנישט. דריקט ☆ ביי יעדע זאך צו היטן, און דא וועט איר זען וואס איר האט געהערט.', 'Nothing yet. Tap ☆ on anything to save it; what you watch and hear shows up here.')}</div>`) +
    (follows().length ? `<div class="sech">❤️ ${L('וועמען איך פאלאו', 'Following')}</div><div class="folrow">${follows().map((k) => { const im = personImgUrl(k); return `<button class="folp" data-tile="src:${esc(k)}"><span class="phface sm"><i>${esc(initialsOf(srcName(k)))}</i>${im ? `<img src="${esc(im)}" alt="" onerror="this.remove()">` : ''}</span><b dir="auto">${esc(srcName(k))}</b></button>`; }).join('')}</div>` : '') +
    sec('▶ ' + L('ווייטער הערן / זען', 'Continue'), pos, true) + sec('📋 ' + L('מיין ליסט', 'My list'), myl) + sec('⭐ ' + L('געהיטענע', 'Saved'), fav) + sec('🕘 ' + L('לעצטנס', 'Recently'), his.slice(0, 40)) +
    (his.length ? `<button class="more2" id="clrhist">🗑 ${L('אויסמעקן די היסטארי', 'Clear history')}</button>` : '');
  const c = $('#clrhist'); if (c) c.addEventListener('click', () => { store.set('hist', []); store.set('pos', {}); renderMine(); });
}
view.addEventListener('click', (e) => { if (route[0] !== 'mine' && route[0] !== 'find') return; const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]); });
// 🔍 one search across everything: boxes, tiles, speakers, shows, singers, seforim, and what's loaded
function renderFind() {
  setHead(L('זוכט אין גאנץ שטעטעלע', 'Search everything'));
  const q0 = route[1] ? decodeURIComponent(route[1]) : (findQ || '');
  if (!$('#fq')) view.innerHTML = searchBox('fq', L('זוכט: נייעס, שיעורים, זינגער, ספרים…', 'Search: news, shiurim, singers, seforim…'), q0) + '<div id="fbody"></div>';
  const q = norm(q0); const body = $('#fbody'); if (!q || q.length < 2) { body.innerHTML = `<div class="empty">${L('שרייבט א ווארט צו זוכן', 'Type a word to search')}</div>`; return; }
  const tiles = []; HUBS.map((h) => [h, (hubTiles(h[0]) || []).filter((x) => !x.h)]).forEach(([h, ts]) => ts.forEach((x) => { if (QH(L(x.yi, x.en) + ' ' + x.yi + ' ' + x.en, q)) tiles.push({ ...x, hub: h }); }));
  HUBS.forEach((h) => { if (QH(h[1] + ' ' + h[2] + (h[0] === 'map' ? ' מעפ מעפס מעפס map' : ''), q)) tiles.unshift({ t: 'hub:' + h[0], yi: h[1], en: h[2], ic: h[3] }); }); const sn = new Set(); for (let k = tiles.length - 1; k >= 0; k--) { if (sn.has(tiles[k].t)) tiles.splice(k, 1); else sn.add(tiles[k].t); }
  Object.entries(sources).forEach(([k, s]) => { if (!tiles.some((x) => x.t === 'src:' + k) && QH((s.y || '') + ' ' + (s.n || ''), q) && srcLive(k)) tiles.push({ t: 'src:' + k, yi: s.y || s.n, en: s.n, ic: '🎧' }); });
  const seen = new Set(); const items = [];
  const pool = [...Object.values(data).flatMap((d) => (d && d.items) || []), ...Object.values(srcData).flatMap((d) => d.items || []), ...store.get('favs', []).map((x) => x.i), ...store.get('hist', []).map((x) => x.i)];
  pool.forEach((i) => { const t = title(i) || i.T || i.t; if (!t || seen.has(i.u)) return; if (QH(t + ' ' + (i.x || ''), q)) { seen.add(i.u); items.push({ ...i, T: t }); } });
  cur = items.slice(0, 80);
  body.innerHTML = (tiles.length ? `<div class="sech">🔲 ${L('קעסטלעך', 'Boxes')} (${tiles.length})</div><div class="tiles">${tiles.slice(0, 60).map(tileHTML).join('')}</div>` : '') +
    (cur.length ? `<div class="sech">📰 ${L('תוכן', 'Content')} (${cur.length})</div><div class="items">${cur.map(rowHTML).join('')}</div>` : '') +
    '<div id="fsim"></div><div id="fmore"></div>' +
    `<button class="more2" data-sefq="${esc(q0)}">📚 ${L('זוכט דאס אין די ספרים', 'Search this in the seforim')}</button>` + (!tiles.length && !cur.length ? `<div class="empty" id="fnone">${L('נישט געפונען', 'Nothing found')}</div>` : '');
  findSimLev(q, q0); findMore(q, q0);
}
// v146 (the user 8:0x AM Nov 2 "everything searchable"): more sections in the one search — our roundups, all-stations news, videos (every person + every title),
// music (singers, albums, songs) and the siddur. Big catalogs come from data/search_vid.json + data/search_mus.json, fetched only on the first search.
const SRCH = {}; const SRCHp = {};
function srchLoad(k, url) { if (SRCH[k]) return Promise.resolve(SRCH[k]); if (!SRCHp[k]) SRCHp[k] = fetch(url).then((r) => (r.ok ? r.json() : null)).then((j) => { SRCH[k] = j; return j; }).catch(() => { SRCHp[k] = null; return null; }); return SRCHp[k]; }
let findMoreT = 0;
function findMore(q, q0) { clearTimeout(findMoreT); findMoreT = setTimeout(() => findMore2(q, q0), 250); }
function findMore2(q, q0) {
  const same = () => route[0] === 'find' && norm(findQ || q0) === q && document.getElementById('fmore');
  if (!same()) return; const box = $('#fmore'); const parts = {};
  const draw = () => { if (!same()) return; box.innerHTML = ['ru', 'news', 'rec', 'kn', 'vp', 'vv', 'ms', 'ma', 'mt', 'sid'].map((k) => parts[k] || '').join(''); /*v262 + recipes, וויסן*/ if (box.innerHTML.trim()) { const nn = $('#fnone'); if (nn) nn.remove(); } };
  const hit = (s) => QH(s || '', q);
  const fr = (attrs, ic, t, sub) => `<button class="frow" ${attrs}><span class="fic">${ic}</span><span class="ftx"><b dir="auto">${esc(t)}</b>${sub ? `<small dir="auto">${esc(sub)}</small>` : ''}</span></button>`;
  const sec = (ic, yi, en, n, rows, more) => (n ? `<div class="sech">${ic} ${L(yi, en)} (${n}${more ? '+' : ''})</div><div class="frows">${rows}</div>` : '');
  ruxLoad('week').then((w) => { if (!same() || !w) return; const yi = w.items_yi || []; const en = w.items_en || []; const m = [];
    yi.forEach((b, i) => { const e = en[i] || {}; if (hit([b.h, b.t, e.h, e.t].join(' '))) m.push(lang === 'en' && e.t ? { ...e, d: b.d } : b); });
    parts.ru = sec('🗞️', 'אונזער נייעס איבערבליק', 'Our news roundup', m.length, m.slice(0, 15).map((b) => fr('data-fh="#/b/news/rweek"', '🗞️', ruHead(b), ruTime(b.d) + ' · ' + kmDayWord(Date.parse(b.d)))).join('')); draw(); });
  if (lang === 'yi') nbData().then((D) => { if (!same()) return; const m = (D.read || []).filter((i) => hit((title(i) || i.T || i.t || '') + ' ' + (i.x || ''))).filter((i) => !cur.some((c) => c.u === i.u)).slice(0, 25);
    const rows = m.map((i) => { cur.push({ ...i, T: title(i) || i.T || i.t }); return rowHTML(cur[cur.length - 1], cur.length - 1); }).join('');
    parts.news = m.length ? `<div class="sech">📰 ${L('נייעס · אלע סטעישנס', 'News · all stations')} (${m.length})</div><div class="items">${rows}</div>` : ''; draw(); }).catch(() => {});
  srchLoad('vid', '/data/search_vid.json').then((V) => { if (!V || !same()) return; const P = V.p || []; const pm = P.filter((p) => hit(p[1] + ' ' + p[2]));
    const vm = []; let more = false; for (const x of V.i || []) { if (hit(x[2] + ' ' + ((P[x[0]] || [])[1] || '') + ' ' + ((P[x[0]] || [])[2] || ''))) { if (vm.length >= 40) { more = true; break; } vm.push(x); } }
    const nm = (p) => (p ? (lang === 'en' && p[2] ? p[2] : p[1]) : '');
    parts.vp = sec('👤', 'ווידעאס · מענטשן', 'Videos · people', pm.length, pm.slice(0, 20).map((p) => fr(`data-fh="#/b/vid/p/${esc(p[0])}"`, '👤', nm(p), '')).join(''));
    const drawV = () => { parts.vv = sec('🎬', 'ווידעאס', 'Videos', vm.length, vm.map((x) => fr(`data-fv="${esc(x[1])}" data-ft="${esc(x[2])}"`, '▶', x[2], nm(P[x[0]]))).join(''), more); draw(); };
    drawV();
    // v161 (100k+ videos): the deep history sits in extra shards — searched after the first results are on the screen
    (async () => { for (const f of V.x || []) { if (more || !same()) return; const S = await srchLoad('vid_' + f, '/data/' + f).catch(() => null); if (!S || !same()) return;
      let add = 0; for (const x of S.i || []) { if (hit(x[2] + ' ' + ((P[x[0]] || [])[1] || '') + ' ' + ((P[x[0]] || [])[2] || ''))) { if (vm.length >= 40) { more = true; break; } vm.push(x); add++; } }
      if (add || more) drawV(); } })(); });
  srchLoad('mus', '/data/search_mus.json').then((M) => { if (!M || !same()) return; const S2 = M.s || []; const A2 = M.a || []; const nm = (s) => (s ? (lang === 'en' && s[2] ? s[2] : s[1] || s[2]) : '');
    const sm = S2.filter((s) => hit(s[1] + ' ' + s[2])); const am = A2.filter((a) => hit(a[1])).slice(0, 20); const tm = []; for (const t of M.t || []) { if (hit(t[1])) { tm.push(t); if (tm.length >= 30) break; } }
    parts.ms = sec('🎤', 'זינגער', 'Singers', sm.length, sm.slice(0, 20).map((s) => fr(`data-fh="#/m/singer/${encodeURIComponent(s[0])}"`, '🎤', nm(s), '')).join(''));
    parts.ma = sec('💿', 'אלבומס', 'Albums', am.length, am.map((a) => fr(`data-fh="#/m/album/${encodeURIComponent(a[0])}"`, '💿', a[1], nm(S2[a[2]]))).join(''));
    parts.mt = sec('🎵', 'לידער', 'Songs', tm.length, tm.map((t) => { const a = A2[t[2]] || []; return fr(`data-fh="#/m/album/${encodeURIComponent(a[0] || '')}"`, '🎵', t[1], [a[1], nm(S2[a[2]])].filter(Boolean).join(' · ')); }).join('')); draw(); });
  // v262 (QA Nov 9): recipes (title + ingredients) and וויסן (chapters, pieces, people) from one small prebuilt index (search_know_make.py), loaded once on the first search
  srchLoad('kn', '/data/search_know.json?h=' + Math.floor(Date.now() / 36e5)).then((X) => { if (!X || !same()) return; const tf = (a, b) => hit(a) || hit(b);
    const rt = [], ri = []; for (const r of X.r || []) { if (tf(r[1], r[2])) rt.push(r); else if (hit(r[3])) ri.push(r); } const rm = rt.concat(ri);
    parts.rec = sec('🍲', 'רעצעפטן', 'Recipes', rm.length, rm.slice(0, 25).map((r) => fr(`data-fh="#/rec/r/${encodeURIComponent(r[0])}"`, '🍲', L(r[1] || r[2], r[2] || r[1]), L(r[2], r[1]))).join(''), rm.length > 25);
    const SS = X.s || []; const sm = SS.filter((s) => tf(s[1], s[2])); const kt = [], kh = []; for (const k of X.k || []) { if (tf(k[2], k[3])) kt.push(k); else if (hit(k[4]) || (sm.length && sm.includes(SS[k[1]]) && kh.length < 15)) kh.push(k); } const km = kt.concat(kh);
    const kr = sm.slice(0, 8).map((s) => fr(`data-fh="#/know/s/${encodeURIComponent(s[0])}"`, s[3] || '📚', L(s[1], s[2]), L('א גאנצע סעקשן', 'A whole chapter'))).concat(km.slice(0, 30).map((k) => { const s = SS[k[1]] || []; return fr(`data-fh="#/know/a/${encodeURIComponent(k[0])}"`, s[3] || '📚', L(k[2] || k[3], k[3] || k[2]), L(s[1], s[2])); }));
    parts.kn = sec('📚', 'וויסן', 'Knowledge', sm.length + km.length, kr.join(''), km.length > 30); draw(); }); /*v262*/
  srchLoad('sid', '/siddur/index.json').then((G) => { if (!G || !same()) return; const rows = [];
    (Array.isArray(G) ? G : []).forEach((g) => { const gm = hit(g.yi + ' ' + g.en); const pm = (g.parts || []).filter((p) => hit(p)); if (gm || pm.length) rows.push(fr(`data-fh="#/siddur/${esc(g.id)}"`, g.ic || '🙏', L(g.yi, g.en), pm.slice(0, 4).join(' · '))); Object.keys(g.pc || {}).forEach((n) => (g.pc[n] || []).forEach((x, k) => { if (rows.length < 40 && hit(x[1] + ' ' + (x[2] || ''))) rows.push(fr(`data-fh="#/siddur/${esc(g.id)}/${n}/${k}"`, '🎶', x[1] + (x[2] ? ' · ' + x[2] : ''), L(g.yi, g.en) + ' · ' + (g.parts[n] || ''))); })); });
    parts.sid = sec('🙏', 'סידור', 'Siddur', rows.length, rows.join('')); draw(); });
}
document.addEventListener('click', (e) => {
  if (route[0] !== 'find') return;
  const h = e.target.closest('[data-fh]'); if (h) { location.hash = h.dataset.fh; return; }
  const v = e.target.closest('[data-fv]'); if (v && /^https?:/.test(v.dataset.fv)) { playAudio({ s: '', t: v.dataset.ft, T: v.dataset.ft, a: v.dataset.fv }); return; } if (v) playVideo(v.dataset.fv.startsWith('/') ? { vu: v.dataset.fv, t: v.dataset.ft, T: v.dataset.ft, s: 'y24v' } : { v: v.dataset.fv, t: v.dataset.ft, T: v.dataset.ft, s: 'vp' });
});
// v124 (QA P2-10): search also covers simchas (all kinds, e.g. "חתונה") and levayos
async function findSimLev(q, q0) {
  const [sj, lj] = await Promise.all([xLoad('simchas.json'), xLoad('levayos.json')]);
  if (route[0] !== 'find' || norm(findQ || q0) !== q) return; const box = $('#fsim'); if (!box) return;
  const kind = (k) => SIM_KINDS.find((x) => x[0] === k) || ['', '', '', '🎉'];
  const kq = SIM_KINDS.filter((x) => QH(x[1], q) || q.includes(norm(x[1]).slice(0, 4)) || x[4].test(q0)).map((x) => x[0]);
  const sims = ((sj && sj.items) || []).filter((i) => kq.includes(i.k) || QH([i.w, i.p, i.w_en, i.p_en].filter(Boolean).join(' '), q)).sort((a, b) => (b.d || 0) - (a.d || 0));
  const levs = ((lj && lj.items) || []).filter((x) => QH([x.name, x.name_en, x.title, x.town, x.town_en, x.summary].filter(Boolean).join(' '), q));
  if (!sims.length && !levs.length) return; const nn = $('#fnone'); if (nn) nn.remove();
  box.innerHTML = (sims.length ? `<div class="sech">🎉 ${L('מזל טוב', 'Simchas')} (${sims.length})</div><ul class="simlist">${sims.slice(0, 40).map((i) => { const k = kind(i.k); return `<li class="simrow" data-fgo="sim"><span class="simic">${k[3]}</span><span class="simtx"><span class="simk">${esc(L(k[1], k[2]))}</span><b dir="auto">${esc(lang === 'en' && i.w_en ? i.w_en : i.w || '')}</b>${i.p || i.p_en ? `<small dir="auto">${esc(lang === 'en' ? (i.p_en || i.p) : (i.p || i.p_en))}</small>` : ''}</span></li>`; }).join('')}</ul>${sims.length > 40 ? `<button class="more2" data-fgo="sim">${L('אלע שמחות', 'All simchas')} ›</button>` : ''}` : '') +
    (levs.length ? `<div class="sech">🕯️ ${L('לוויות', 'Levayos')} (${levs.length})</div>${levs.slice(0, 20).map((x) => `<button class="xcard lev" data-fgo="lev" style="display:block;width:100%;text-align:right"><div class="xn" dir="rtl">${esc(x.name)}</div>${x.town ? `<div class="xs">📍 ${esc(x.town)}</div>` : ''}</button>`).join('')}` : '');
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-fgo]'); if (b && route[0] === 'find') go(b.dataset.fgo); });
let findQ = '';
document.addEventListener('input', (e) => { if (e.target.id === 'fq') { findQ = e.target.value; renderFind(); } });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-sefq]'); if (b) go('sf/' + encodeURIComponent('?' + b.dataset.sefq)); });
function togglePlay(want) {
  if (aMode === 'tts') {
    const play = want === undefined ? ttsPaused : want;
    if (play) { ttsPaused = false; $('#aplay').textContent = '❚❚'; speakChunk(hearToken); } else { ttsPaused = true; uttGen++; speechSynthesis.cancel(); $('#aplay').textContent = '▶'; }
    return;
  }
  const play = want === undefined ? aud.paused : want; if (play) aud.play().catch(() => {}); else aud.pause();
}
aud.addEventListener('play', () => { $('#aplay').textContent = '❚❚'; aud.playbackRate = aspeed; if (opt.wakePlay) keepAwake(); });
aud.addEventListener('pause', () => { $('#aplay').textContent = '▶'; try { navigator.mediaSession.playbackState = 'paused'; } catch (e) {} });
aud.addEventListener('playing', () => { try { navigator.mediaSession.playbackState = 'playing'; } catch (e) {} });
aud.addEventListener('ended', () => {
  if (aMode === 'story') { if (autoNext) hearNext(); return; }
  if (!autoNext) aQueue = aQueue.filter((x) => x.s === 'km'); // the parts of one bulletin always continue
  const n = aQueue.shift(); if (n) { const q = aQueue; playAudio(n, 0, q); }
  else if (aMode === 'audio' && aNow && aNow.s === 'km') kmJump(1); else if (aMode === 'audio') anNextAudio(); /*v252n*/ // v195 (the user 12:55 "it has to go automatically to the next news"): the next (earlier) Kol Mevaser bulletin plays by itself
});
// v195: Kol Mevaser bulletins as one playlist (newest first) — ⏭ / the end of a bulletin = the next earlier one, ⏮ = back
function kmBulList() { return (((data.listen && data.listen.items) || []).filter((x) => x && x.d && kmBulOk(x))).slice().sort((a, b) => b.d - a.d); } // v198: only Kol Mevaser's short bulletins (news/310), never the long show
function kmBulQueue(b) { const parts = b.parts || [b.a]; const nm = L('קול מבשר בולעטין', 'Kol Mevaser bulletin') + ' · ' + hhm(b.d).replace(/[\u2066\u2069]/g, ''); return parts.map((p, n) => ({ s: 'km', t: nm + (parts.length > 1 ? ' · ' + (n + 1) + '/' + parts.length : ''), T: nm + (parts.length > 1 ? ' · ' + (n + 1) + '/' + parts.length : ''), a: kmAudioUrl(p), u: (b.u || '') + '#' + kmClipKey(p), d: b.d, _bd: b.d, km: 1, _k: 'kmclip' })); }
function kmCurBd() { const i = aNow || {}; return +(i._bd || (i.s === 'km' ? i.d : 0) || 0); }
function kmJump(dir) { try { const all = kmBulList(); if (!all.length) return false; const bd = kmCurBd(); let b = null;
  if (!bd) b = all[0]; else if (dir > 0) b = all.find((x) => x.d < bd - 1000) || null; else { const nw = all.filter((x) => x.d > bd + 1000); b = nw.length ? nw[nw.length - 1] : null; }
  if (!b) { if (dir > 0) toast(L('דאס איז געווען דער לעצטער בולעטין', 'That was the last bulletin')); return false; }
  const q = kmBulQueue(b); playAudio(q[0], -1, q.slice(1)); return true; } catch (e) { return false; } }
aud.addEventListener('error', () => { if (aud.getAttribute('src') && aMode !== 'tts') { if (aMode === 'story') { const it = hearList[hearIdx]; if (it) { delete storyAudio[it.u]; it.na = ''; } aMode = 'tts'; hearPlay(); return; } toast(L("⚠ ס'שפילט נישט יעצט — פרובירט נאכאמאל", '⚠ Could not play right now — try again')); } });
aud.addEventListener('timeupdate', () => {
  if (aMode === 'tts') return;
  $('#atime').textContent = mmss(aud.currentTime) + ' / ' + mmss(aud.duration);
  if (aud.duration) $('#aseek').value = Math.round(aud.currentTime / aud.duration * 1000);
  if ('mediaSession' in navigator && aud.duration && navigator.mediaSession.setPositionState) { try { navigator.mediaSession.setPositionState({ duration: aud.duration, position: aud.currentTime, playbackRate: aud.playbackRate }); } catch (e) {} }
});
$('#aseek').addEventListener('input', (e) => { if (aMode !== 'tts' && aud.duration) aud.currentTime = e.target.value / 1000 * aud.duration; });
$('#aplay').addEventListener('click', () => togglePlay());
$('#aback').addEventListener('click', () => { if (hearing) hearPrev(); else aud.currentTime = Math.max(0, aud.currentTime - opt.skipB); });
$('#afwd').addEventListener('click', () => { if (hearing) hearNext(); else aud.currentTime += opt.skipF; });
// v194 (the user 12:23 PM: "go to the previous part"): ⏮ / ⏭ move through the parts of a bulletin (and the clips queued after it); shown only when there is one
function trkBtns() { try { const p = $('#aprev'), n = $('#anext'); const km = aMode === 'audio' && aNow && aNow.s === 'km'; if (p) { p.hidden = aMode !== 'audio'; p.disabled = false; } if (n) { n.hidden = aMode !== 'audio'; n.disabled = !(aQueue.length || km || (aNow && aNow.s !== 'radio')); /*v252n*/ } } catch (e) {} } // v195: ⏮ / ⏭ always in the player
$('#aprev').addEventListener('click', () => { if (hearing) { hearPrev(); return; } if (aud.currentTime > 5 && aNow && aNow.s !== 'km') { aud.currentTime = 0; return; } const p = aHist.pop(); if (!p) { if (!(aNow && aNow.s === 'km' && kmJump(-1))) { try { aud.currentTime = 0; } catch (e) {} } return; } if (aNow) aQueue.unshift(aNow); const q = aQueue; playAudio({ ...p, _prev: 1 }, 0, q); });
$('#anext').addEventListener('click', () => { if (hearing) { hearNext(); return; } const n = aQueue.shift(); if (n) { const q = aQueue; playAudio(n, 0, q); } else if (aNow && aNow.s === 'km') kmJump(1); else anNextAudio(); }); /*v252n*/
$('#aspeed').addEventListener('click', () => {
  aspeed = ASPEEDS[(ASPEEDS.indexOf(aspeed) + 1) % ASPEEDS.length]; store.set('aspeed', aspeed);
  aud.playbackRate = aspeed; $('#aspeed').textContent = aspeed + 'x';
  if (aMode === 'tts' && hearing && !ttsPaused) { uttGen++; speechSynthesis.cancel(); setTimeout(() => speakChunk(hearToken), 60); }
});
$('#aclose').addEventListener('click', () => { if (hearing) stopHear(); aud.pause(); aud.removeAttribute('src'); hideBar(); });

// ---------- video: our own player for Yiddish24 videos (real small box), YouTube player for the rest ----------
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
let yt = null; let ytReady = null; let vNow = null; let twin = null; let vQ = []; /*v252n*/ // v252: the videos that come next in the list
function vNext() { if (!autoNext || !vQ.length || $('#player').hidden) return false; const n = vQ.shift(); const q = vQ; setTimeout(() => { if (!$('#player').hidden) playVideo(n, q); }, 500); return true; }
const hv = $('#hv');
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise((res) => { window.onYouTubeIframeAPIReady = res; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); });
  return ytReady;
}
function vLabels() {
  pipBox(null); /*v292pip*/ $('#vpip').innerHTML = vNow && !vNow.vu ? L('<b>▣ קליינע קעסטל</b><small>א YouTube ווידעא — דריקט צו זען ווי</small>', '<b>▣ Small box</b><small>a YouTube video — tap to see how</small>') : L('<b>▣ קליינע קעסטל</b><small>קוקט ווייטער ווען איר גייט ארויס פון די אפ</small>', '<b>▣ Small box</b><small>keep watching outside the app</small>');
  $('#vfull').innerHTML = L('<b>⛶ גאנצע סקרין</b><small>גרויס</small>', '<b>⛶ Full screen</b><small>big</small>');
  $('#vmini').innerHTML = L('<b>⬇ קליין אונטן</b><small>זוכט ווייטער אין די אפ</small>', '<b>⬇ Small below</b><small>keep browsing the app</small>');
  $('#vaudio').innerHTML = L('<b>🎧 נאר הערן</b><small>שפילט מיט א פארמאכטע סקרין</small>', '<b>🎧 Audio only</b><small>plays with the screen off</small>');
  $('#vclose').innerHTML = L('<b>✕ פארמאכן</b><small>שטעלט אפ דעם ווידעא</small>', '<b>✕ Close</b><small>stop the video</small>');
  $('#vspeedlbl').textContent = L('ספיד', 'Speed');
  $('#piphint').textContent = vNow && !vNow.vu ? L('💡 א ווידעא פון YouTube ווערט נישט קליין און שטעלט זיך אפ ווען מען גייט ארויס פון די אפ — YouTube לאזט נישט (נאר מיט YouTube Premium). דריקט ▣ פאר אנדערע וועגן.', '💡 A YouTube video cannot go small and stops when you leave the app — YouTube blocks it (only YouTube Premium). Tap ▣ for other ways.') : L('💡 קליינע קעסטל: דריקט ▣, דערנאך גייט ארויס (Home) — דער ווידעא שפילט ווייטער אין א קליינע קעסטל. (אדער: ⛶ גאנצע סקרין, און דערנאך Home.)', '💡 Small box: tap ▣, then swipe Home — the video keeps playing in a small box. (Or: ⛶ full screen, then Home.)'); /*v292pip*/
}
function drawSpeeds() { $('#vspeeds').innerHTML = SPEEDS.map((s) => `<button class="sp" data-s="${s}" aria-pressed="${s === vspeed}">${s}x</button>`).join(''); }
$('#vspeeds').addEventListener('click', (e) => {
  const b = e.target.closest('[data-s]'); if (!b) return; vspeed = +b.dataset.s; store.set('vspeed', vspeed); drawSpeeds();
  if (yt && yt.setPlaybackRate) yt.setPlaybackRate(vspeed); hv.playbackRate = vspeed;
});
function bigPlayer() { const p = $('#player'); p.classList.remove('mini'); document.body.classList.remove('hasmini'); document.body.classList.add('noscroll'); if (!history.state || !history.state.player) history.pushState({ player: 1 }, '', location.href); }
function miniPlayer() { $('#player').classList.add('mini'); document.body.classList.add('hasmini'); document.body.classList.remove('noscroll'); }
function vErr(msg) { let d = $('#pframe .verr'); if (!d) { d = document.createElement('div'); d.className = 'verr'; $('#pframe').appendChild(d); } d.innerHTML = msg; d.hidden = !msg; }
// Yiddish24 video files play through our worker (their CDN only answers with their own Referer)
function y24Src(u) { return /^https:\/\/videos\.yiddish24\.com\/[\w-]+\.mp4$/i.test(u || '') ? 'https://shtetele-ask.sechel-ai.workers.dev/y24-video?u=' + encodeURIComponent(u) : u; }
async function playVideo(i, vq) {
  vQ = Array.isArray(vq) ? vq.filter(Boolean) : []; /*v252n*/ if (hearing) stopHear(); aud.pause();
  vNow = i; twin = null; $('#vaudio').hidden = true; vErr('');
  const p = $('#player'); p.hidden = false; vLabels(); bigPlayer();
  $('#ptitle').textContent = i.T || i.t; drawSpeeds();
  if (i.vu) {
    $('#pframe').classList.add('native');
    if (yt && yt.stopVideo) yt.stopVideo();
    hv.src = y24Src(i.vu); hv.playbackRate = vspeed; hv.play().catch(() => {});
    if (i.a) { twin = { s: i.s, t: i.T || i.t, a: i.a }; $('#vaudio').hidden = false; }
    mediaMeta(i.T || i.t, srcName(i.s)); vidMS(); /*v292pip*/
    return;
  }
  $('#pframe').classList.remove('native'); hv.pause(); hv.removeAttribute('src'); hv.load();
  if (i.s && SRC(i.s).tw) {
    fetch('/api/twin?s=' + encodeURIComponent(i.s) + '&t=' + encodeURIComponent(i.t)).then((r) => r.json()).then((j) => { if (vNow === i && j.item) { twin = j.item; $('#vaudio').hidden = false; } }).catch(() => {});
  }
  await loadYT();
  if (!yt) {
    yt = new YT.Player('yt', {
      videoId: i.v, host: 'https://www.youtube-nocookie.com',
      playerVars: { playsinline: 1, rel: 0, autoplay: 1, modestbranding: 1, controls: 1, fs: 1, iv_load_policy: 3, cc_load_policy: 0, origin: location.origin, widget_referrer: location.origin }, // v110 (like music v105): YouTube's own controls + its own ⛶ — the finger reaches the player; its fullscreen is what Android turns into the small window
      events: {
        onReady: (ev) => { ev.target.setPlaybackRate(vspeed); ev.target.playVideo(); },
        onStateChange: (ev) => { if (ev.data === 1 && yt.getPlaybackRate() !== vspeed) yt.setPlaybackRate(vspeed); if (dataSaver && ev.data === 1 && yt.setPlaybackQuality) yt.setPlaybackQuality('small'); $('#ytplay').textContent = ev.data === 1 || ev.data === 3 ? '❚❚' : '▶'; if (ev.data === 0) { $('#ytplay').textContent = '↻'; vNext(); } /*v252n*/ },
        onError: (ev) => { // this video refuses to play inside other apps — say so, remember it, and never list it again
          const id = vNow && vNow.v; const hard = [100, 101, 150].includes(ev.data); if (id && hard) { badYT.add(id); store.set('badyt', [...badYT].slice(-300)); }
          vErr((hard ? L("⚠ דער ווידעא לאזט זיך נישט שפילן אין די אפ.<br>מ'האט אים אראפגענומען פון די ליסט.", '⚠ This video refuses to play inside the app.<br>It has been removed from the list.') : L('⚠ דער ווידעא שפילט יעצט נישט. פרובירט נאכאמאל שפעטער.', '⚠ This video is not playing right now. Try again later.')) + (twin ? '<br><br>' + L('🎧 דריקט "נאר הערן" אונטן', '🎧 Tap "Audio only" below') : ''));
        },
      },
    });
  } else { yt.loadVideoById(i.v); setTimeout(() => yt.setPlaybackRate && yt.setPlaybackRate(vspeed), 800); }
}
const native = () => $('#pframe').classList.contains('native');
// our own controls for YouTube videos (YouTube's own buttons are hidden and covered — nothing opens YouTube)
$('#ytshield').addEventListener('click', () => { if (!yt || !yt.getPlayerState) return; const s = yt.getPlayerState(); if (s === 1 || s === 3) yt.pauseVideo(); else yt.playVideo(); });
$('#ytplay').addEventListener('click', () => { if (!yt || !yt.getPlayerState) return; const s = yt.getPlayerState(); if (s === 1 || s === 3) yt.pauseVideo(); else { if (s === 0) yt.seekTo(0, true); yt.playVideo(); } });
$('#ytback').addEventListener('click', () => { if (yt && yt.getCurrentTime) yt.seekTo(Math.max(0, yt.getCurrentTime() - 15), true); });
$('#ytfwd').addEventListener('click', () => { if (yt && yt.getCurrentTime) yt.seekTo(yt.getCurrentTime() + 15, true); });
$('#ytseek').addEventListener('input', (e) => { if (yt && yt.getDuration) yt.seekTo(e.target.value / 1000 * yt.getDuration(), true); });
setInterval(() => { if (!yt || !yt.getCurrentTime || native() || $('#player').hidden) return; const d = yt.getDuration() || 0; const t = yt.getCurrentTime() || 0; $('#yttime').textContent = mmss(t) + (d ? ' / ' + mmss(d) : ''); if (d && document.activeElement !== $('#ytseek')) $('#ytseek').value = Math.round(t / d * 1000); }, 500);
function closeVideo() {
  if (yt && yt.stopVideo) yt.stopVideo(); hv.pause();
  const p = $('#player'); p.hidden = true; p.classList.remove('mini'); document.body.classList.remove('noscroll', 'hasmini');
  if (history.state && history.state.player) history.back();
}
$('#vclose').addEventListener('click', closeVideo);
$('#vminiclose').addEventListener('click', closeVideo);
$('#vmini').addEventListener('click', () => { miniPlayer(); if (history.state && history.state.player) history.back(); });
$('#vexpand').addEventListener('click', bigPlayer);
async function goFull(lock) {
  const f = native() ? hv : $('#pframe');
  try { await (f.requestFullscreen ? f.requestFullscreen({ navigationUI: 'hide' }) : f.webkitRequestFullscreen()); if (lock) { try { await screen.orientation.lock('landscape'); } catch (e) {} } return true; } catch (e) { return false; }
}
$('#vfull').addEventListener('click', async () => { $('#pfhint').hidden = true; if (!(await goFull(true))) toast(L('גאנצע סקרין ארבעט נישט', 'Full screen not available')); });
// v292pip (the user Nov 9 4:29 PM "why can't I make it small"): native video = the phone's own small window; YouTube blocks it on Android Chrome (uniplayer_block_pip, dev_pip/DIAG.md) — say so plainly and offer the ways that do work
function vidMS() { if (!('mediaSession' in navigator)) return; const ms = navigator.mediaSession; const set = (a, f) => { try { ms.setActionHandler(a, f); } catch (e) {} };
  set('play', () => { hv.play().catch(() => {}); }); set('pause', () => hv.pause()); set('stop', () => hv.pause());
  set('seekbackward', () => { hv.currentTime = Math.max(0, hv.currentTime - 15); }); set('seekforward', () => { hv.currentTime += 15; });
  set('seekto', (d) => { if (d && isFinite(d.seekTime)) hv.currentTime = d.seekTime; });
  set('previoustrack', null); set('nexttrack', vQ.length ? () => { const n = vQ.shift(); const q = vQ; if (n) playVideo(n, q); } : null);
  set('enterpictureinpicture', () => { if (native() && !hv.paused && document.pictureInPictureEnabled && !document.pictureInPictureElement) hv.requestPictureInPicture().catch(() => {}); });
}
hv.addEventListener('play', () => { if (native() && !$('#player').hidden) vidMS(); });
function pipBox(kind) {
  let b = $('#pipbox');
  if (!b) { if (!kind) return; b = document.createElement('div'); b.id = 'pipbox'; b.className = 'pipbox'; $('#piphint').after(b);
    if (!$('#pipcss')) { const st = document.createElement('style'); st.id = 'pipcss'; st.textContent = '.pipbox{margin:10px 0 0;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--card);font-size:.88rem;line-height:1.45;overflow-wrap:anywhere}.pipbox .vb{margin-top:8px;width:100%;box-sizing:border-box;text-decoration:none;color:inherit}.pipbox span[dir=ltr]{display:inline-block;font-size:.8rem;direction:ltr}.player.mini .pipbox{display:none}'; document.head.appendChild(st); }
    b.addEventListener('click', (e) => { if (e.target.closest('#pipyt')) { try { if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (x) {} } else if (e.target.closest('#piphear')) { e.preventDefault(); $('#vaudio').click(); } }); }
  if (!kind) { b.hidden = true; b.innerHTML = ''; return; }
  const set = '<span dir="ltr">Settings › Apps › Chrome › Picture-in-picture › Allowed</span>';
  if (kind === 'yt') {
    const id = (vNow && vNow.v) || ''; let t = 0; try { t = Math.floor((yt && yt.getCurrentTime && yt.getCurrentTime()) || 0); } catch (e) {}
    const q = 'watch?v=' + encodeURIComponent(id) + (t > 5 ? '&t=' + t + 's' : ''); const w = 'https://www.youtube.com/' + q;
    const and = /Android/i.test(navigator.userAgent);
    const href = and ? 'intent://www.youtube.com/' + q + '#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=' + encodeURIComponent(w) + ';end' : w;
    b.innerHTML = L('<b>⚠ דער ווידעא איז פון YouTube.</b> אויף אן אנדראויד טעלעפאן לאזט YouTube נישט מאכן זיינע ווידעאס קליין, און שטעלט זיי אפ ווען מען גייט ארויס פון די אפ (נאר מיט YouTube Premium). דאס קענען מיר נישט טוישן.', '<b>⚠ This video is from YouTube.</b> On an Android phone YouTube does not let its videos go small, and stops them when you leave the app (only with YouTube Premium). We cannot change that.')
      + `<a class="vb" id="pipyt" href="${esc(href)}"${and ? '' : ' target="_blank" rel="noopener"'}>${L('<b>📺 עפנט אין די YouTube אפ</b><small>דארט קען ער ווערן קליין ווען איר גייט ארויס (ווען די אפ איז אויפן טעלעפאן)</small>', '<b>📺 Open in the YouTube app</b><small>there it can go small when you leave (if the app is on the phone)</small>')}</a>`
      + (twin ? `<button class="vb" id="piphear">${L('<b>🎧 נאר הערן</b><small>שפילט ווייטער ווען איר גייט ארויס</small>', '<b>🎧 Audio only</b><small>keeps playing when you leave</small>')}</button>` : '');
  } else {
    b.innerHTML = L(`<b>⚠ דער טעלעפאן לאזט יעצט נישט מאכן קליין.</b> איינמאל אין די טעלעפאן סעטינגס: ${set}. דערנאך דריקט ▣ נאכאמאל. (אדער: ⛶ גאנצע סקרין, און דערנאך Home.)`, `<b>⚠ The phone does not allow the small window right now.</b> Once in the phone settings: ${set}. Then tap ▣ again. (Or: ⛶ full screen, then Home.)`);
  }
  b.hidden = false;
  try { b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
}
$('#vpip').addEventListener('click', async () => {
  if (native()) {
    if (!document.pictureInPictureEnabled || hv.disablePictureInPicture) { pipBox('nopip'); return; }
    try { if (hv.paused) await hv.play(); await hv.requestPictureInPicture(); pipBox(null); toast(L("▣ יעצט קענט איר ארויסגיין — ס'שפילט ווייטער", '▣ Now you can leave the app — it keeps playing')); return; } catch (e) { pipBox('nopip'); return; }
  }
  if ('documentPictureInPicture' in window && yt && yt.getCurrentTime && !native() && !/Android|Mobile/i.test(navigator.userAgent)) { // desktop only
    try {
      const t = Math.floor(yt.getCurrentTime() || 0); yt.pauseVideo();
      const pip = await documentPictureInPicture.requestWindow({ width: 400, height: 225 });
      pip.document.body.style.margin = '0'; pip.document.body.style.background = '#000';
      const f = pip.document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${vNow.v}?autoplay=1&start=${t}&playsinline=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.style.cssText = 'border:0;width:100vw;height:100vh';
      pip.document.body.appendChild(f); return;
    } catch (e) {}
  }
  pipBox('yt');
});
// v105: no PiP request on visibilitychange (Chrome needs a tap; the user's own ⛶ + Home does it)
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { $('#pfhint').hidden = true; try { screen.orientation.unlock(); } catch (e) {} } });
$('#vaudio').addEventListener('click', () => {
  if (!twin) return;
  const t = native() ? hv.currentTime : (yt && yt.getCurrentTime ? yt.getCurrentTime() : 0); const same = native();
  closeVideo(); playAudio(twin, same ? t : (t > 20 ? t : 0));
  toast(L('🎧 נאר הערן — שפילט ווייטער אויך מיט א פארמאכטע סקרין', '🎧 Audio only — keeps playing with the screen off'));
});
hv.addEventListener('ended', () => vNext()); /*v252n*/
hv.addEventListener('error', () => { if (!hv.getAttribute('src')) return;
  // a yiddish24 video that fails here still has its own page
  const pg = vNow && /^https:\/\/(www\.)?yiddish24\.com\//.test(vNow.u || '') ? vNow.u : /videos\.yiddish24\.com/.test(decodeURIComponent(hv.getAttribute('src'))) ? 'https://www.yiddish24.com/' : '';
  vErr(pg ? `${L('⚠ דער ווידעא שפילט יעצט נישט דא.', '⚠ This video is not playing here right now.')}<br><a class="pbtn" href="${esc(pg)}" target="_blank" rel="noopener">${L('קוקט ביי יידיש24 ›', 'Watch on Yiddish24 ›')}</a>` : L('⚠ דער ווידעא קען יעצט נישט שפילן. פרובירט שפעטער.', '⚠ This video cannot play right now. Try later.')); });

// ---------- places: where I am now, the Jewish areas, or any place in the world (search) — one choice for zmanim AND weather ----------
const PLACES = [ /*v336ar: every Jewish area (dev_areas/AREAS.md); the first 24 stay first (weather list)*/
  ['וויליאמסבורג', 'Williamsburg', 40.7081, -73.9571, 'America/New_York', 'ny'],
  ['בארא פארק', 'Boro Park', 40.6339, -73.9967, 'America/New_York', 'ny'],
  ['קראון הייטס', 'Crown Heights', 40.6694, -73.9422, 'America/New_York', 'ny'],
  ['פלעטבוש', 'Flatbush', 40.6415, -73.9594, 'America/New_York', 'ny'],
  ['מאנסי', 'Monsey', 41.1112, -74.0685, 'America/New_York', 'up'],
  ['ניו סקווער', 'New Square', 41.1395, -74.0293, 'America/New_York', 'up'],
  ['קרית יואל', 'Kiryas Joel', 41.342, -74.1676, 'America/New_York', 'up'],
  ['לייקוואוד', 'Lakewood', 40.0821, -74.2097, 'America/New_York', 'nj'],
  ['פייוו טאונס', 'Five Towns', 40.6157, -73.7296, 'America/New_York', 'ny'],
  ['מייאמי ביטש', 'Miami Beach', 25.7907, -80.13, 'America/New_York', 'us'],
  ['באלטימאר', 'Baltimore', 39.356, -76.7, 'America/New_York', 'us'],
  ['שיקאגא', 'Chicago', 42.017, -87.69, 'America/Chicago', 'us'],
  ['לאס אנדזשעלעס', 'Los Angeles', 34.0736, -118.35, 'America/Los_Angeles', 'us'],
  ['מאנטרעאל', 'Montreal', 45.5167, -73.6075, 'America/Toronto', 'ca'],
  ['טאראנטא', 'Toronto', 43.7315, -79.4294, 'America/Toronto', 'ca'],
  ['לאנדאן (סטאמפארד היל)', 'London (Stamford Hill)', 51.5705, -0.0726, 'Europe/London', 'uk'],
  ['מאנטשעסטער', 'Manchester', 53.5106, -2.2523, 'Europe/London', 'uk'],
  ['אנטווערפן', 'Antwerp', 51.2105, 4.4232, 'Europe/Brussels', 'eu'],
  ['ציריך', 'Zurich', 47.3769, 8.5417, 'Europe/Zurich', 'eu'],
  ['ירושלים', 'Yerushalayim', 31.7683, 35.2137, 'Asia/Jerusalem', 'ey'],
  ['בני ברק', 'Bnei Brak', 32.0807, 34.8338, 'Asia/Jerusalem', 'ey'],
  ['בית שמש', 'Beit Shemesh', 31.747, 34.988, 'Asia/Jerusalem', 'ey'],
  ['מעלבורן', 'Melbourne', -37.877, 145.023, 'Australia/Melbourne', 'world'],
  ['סידני', 'Sydney', -33.8915, 151.2767, 'Australia/Sydney', 'world'],
  ['קיו גארדענס הילס', 'Kew Gardens Hills (Queens)', 40.7275, -73.8217, 'America/New_York', 'ny'],
  ['סטעטן איילענד', 'Staten Island', 40.6032, -74.1385, 'America/New_York', 'ny'],
  ['מידוואוד', 'Midwood', 40.6189, -73.9655, 'America/New_York', 'ny'],
  ['קענסינגטאן', 'Kensington (Brooklyn)', 40.6462, -73.9707, 'America/New_York', 'ny'],
  ['קווינס', 'Queens', 40.7214, -73.8438, 'America/New_York', 'ny'],
  ['ספרינג וועלי', 'Spring Valley', 41.113, -74.0438, 'America/New_York', 'up'],
  ['וועסלי הילס', 'Wesley Hills', 41.1594, -74.07, 'America/New_York', 'up'],
  ['בלומינגבורג', 'Bloomingburg', 41.5543, -74.4396, 'America/New_York', 'up'],
  ['וואודרידזש', 'Woodridge', 41.71, -74.5734, 'America/New_York', 'up'],
  ['קעטסקילס (די מאונטענס)', 'Catskills (South Fallsburg / Monticello)', 41.7045, -74.6334, 'America/New_York', 'up'],
  ['מאנרא', 'Monroe', 41.3305, -74.1866, 'America/New_York', 'up'],
  ['פאמאנא', 'Pomona', 41.1892, -74.0542, 'America/New_York', 'up'],
  ['טאמס ריווער', 'Toms River', 39.9528, -74.1967, 'America/New_York', 'nj'],
  ['דזשעקסאן', 'Jackson NJ', 40.1152, -74.3648, 'America/New_York', 'nj'],
  ['פאסעיק', 'Passaic / Clifton', 40.8567, -74.1286, 'America/New_York', 'nj'],
  ['טינעק', 'Teaneck / Bergen County', 40.886, -74.0073, 'America/New_York', 'nj'],
  ['היילענד פארק / עדיסאן', 'Highland Park / Edison', 40.4997, -74.4262, 'America/New_York', 'nj'],
  ['האוועל', 'Howell NJ', 40.1413, -74.2237, 'America/New_York', 'nj'],
  ['פילאדעלפיע', 'Philadelphia', 40.0086, -75.2356, 'America/New_York', 'us'],
  ['וואטערבורי', 'Waterbury CT', 41.5541, -73.0436, 'America/New_York', 'us'],
  ['קליוולענד', 'Cleveland', 41.5201, -81.5562, 'America/New_York', 'us'],
  ['דעטראיט', 'Detroit (Oak Park / Southfield)', 42.4595, -83.1821, 'America/Detroit', 'us'],
  ['באקא ראטאן', 'Boca Raton', 26.3587, -80.0831, 'America/New_York', 'us'],
  ['לעיקפראנט (אקיטשאבי)', 'Lakefront Estates (Okeechobee FL)', 27.1277648, -80.9074055, 'America/New_York', 'us'],
  ['סילווער ספרינג / וואשינגטאן', 'Silver Spring / Washington', 38.9998, -77.024, 'America/New_York', 'us'],
  ['באסטאן', 'Boston', 42.3329, -71.1188, 'America/New_York', 'us'],
  ['פיטסבורג', 'Pittsburgh', 40.4381, -79.9192, 'America/New_York', 'us'],
  ['סינסינאטי', 'Cincinnati', 39.1013, -84.5127, 'America/New_York', 'us'],
  ['סיינט לואיס', 'St. Louis', 38.6569, -90.3103, 'America/Chicago', 'us'],
  ['מילוואקי', 'Milwaukee', 43.0386, -87.9091, 'America/Chicago', 'us'],
  ['מיניאפאליס', 'Minneapolis', 44.9476, -93.3569, 'America/Chicago', 'us'],
  ['מעמפיס', 'Memphis', 35.146, -90.0518, 'America/Chicago', 'us'],
  ['אטלאנטא', 'Atlanta', 33.7545, -84.3898, 'America/New_York', 'us'],
  ['דאלאס', 'Dallas', 32.7763, -96.7969, 'America/Chicago', 'us'],
  ['יוסטאן', 'Houston', 29.7589, -95.3677, 'America/Chicago', 'us'],
  ['דענווער', 'Denver', 39.7392, -104.9849, 'America/Denver', 'us'],
  ['פיניקס', 'Phoenix', 33.4484, -112.0741, 'America/Phoenix', 'us'],
  ['לאס וועגאס', 'Las Vegas', 36.1674, -115.1484, 'America/Los_Angeles', 'us'],
  ['סאן דיעגא', 'San Diego', 32.7157, -117.1638, 'America/Los_Angeles', 'us'],
  ['סאן פראנסיסקא', 'San Francisco', 37.7879, -122.4075, 'America/Los_Angeles', 'us'],
  ['סיעטל', 'Seattle', 47.6038, -122.3301, 'America/Los_Angeles', 'us'],
  ['סקרענטאן', 'Scranton', 41.4087, -75.6621, 'America/New_York', 'us'],
  ['אלבאני', 'Albany', 42.6512, -73.755, 'America/New_York', 'us'],
  ['האליוואוד (פלארידע)', 'Hollywood FL', 26.0112, -80.1495, 'America/New_York', 'us'],
  ['ארלאנדא', 'Orlando', 28.5421, -81.379, 'America/New_York', 'us'],
  ['קרית טאהש (באוסבריאנד)', 'Kiryas Tosh (Boisbriand)', 45.613, -73.8386, 'America/Toronto', 'ca'],
  ['אטאווע', 'Ottawa', 45.4209, -75.6901, 'America/Toronto', 'ca'],
  ['ווינעפעג', 'Winnipeg', 49.8955, -97.1385, 'America/Winnipeg', 'ca'],
  ['וואנקאווער', 'Vancouver', 49.2609, -123.114, 'America/Vancouver', 'ca'],
  ['העמילטאן', 'Hamilton ON', 43.2561, -79.8729, 'America/Toronto', 'ca'],
  ['גאלדערס גרין', 'Golders Green (London)', 51.5719, -0.1955, 'Europe/London', 'uk'],
  ['גייטסהעד', 'Gateshead', 54.9626, -1.6019, 'Europe/London', 'uk'],
  ['קענוועי איילענד', 'Canvey Island', 51.5242, 0.6085, 'Europe/London', 'uk'],
  ['לידס', 'Leeds', 53.7974, -1.5438, 'Europe/London', 'uk'],
  ['פאריז', 'Paris', 48.8589, 2.32, 'Europe/Paris', 'eu'],
  ['וויען', 'Vienna', 48.2006, 16.4269, 'Europe/Vienna', 'eu'],
  ['באזל', 'Basel', 47.5581, 7.5878, 'Europe/Zurich', 'eu'],
  ['שטראסבורג', 'Strasbourg', 48.5846, 7.7507, 'Europe/Paris', 'eu'],
  ['דובלין', 'Dublin', 53.3494, -6.2606, 'Europe/Dublin', 'eu'],
  ['אמסטערדאם', 'Amsterdam', 52.3731, 4.8925, 'Europe/Amsterdam', 'eu'],
  ['בריסל', 'Brussels', 50.8467, 4.3525, 'Europe/Brussels', 'eu'],
  ['בערלין', 'Berlin', 52.5174, 13.3951, 'Europe/Berlin', 'eu'],
  ['מינכן', 'Munich', 48.1371, 11.5754, 'Europe/Berlin', 'eu'],
  ['פראנקפורט', 'Frankfurt', 50.1106, 8.6821, 'Europe/Berlin', 'eu'],
  ['זשענעווע', 'Geneva', 46.2018, 6.1466, 'Europe/Zurich', 'eu'],
  ['לוגאנא', 'Lugano', 46.0038, 8.9512, 'Europe/Zurich', 'eu'],
  ['ליאן', 'Lyon', 45.7578, 4.832, 'Europe/Paris', 'eu'],
  ['מארסעי', 'Marseille', 43.2964, 5.3778, 'Europe/Paris', 'eu'],
  ['ניס', 'Nice', 43.7009, 7.2684, 'Europe/Paris', 'eu'],
  ['מיילאנד', 'Milan', 45.4642, 9.1896, 'Europe/Rome', 'eu'],
  ['רוים', 'Rome', 41.8933, 12.4829, 'Europe/Rome', 'eu'],
  ['מאדריד', 'Madrid', 40.4168, -3.7035, 'Europe/Madrid', 'eu'],
  ['בארצעלאנא', 'Barcelona', 41.3826, 2.1771, 'Europe/Madrid', 'eu'],
  ['גיבראלטאר', 'Gibraltar', 36.1286, -5.3475, 'Europe/Gibraltar', 'eu'],
  ['קאפנהאגן', 'Copenhagen', 55.6867, 12.5701, 'Europe/Copenhagen', 'eu'],
  ['סטאקהאלם', 'Stockholm', 59.3251, 18.0711, 'Europe/Stockholm', 'eu'],
  ['פראג', 'Prague', 50.0875, 14.4213, 'Europe/Prague', 'eu'],
  ['בודאפעשט', 'Budapest', 47.4818, 19.1449, 'Europe/Budapest', 'eu'],
  ['פרעשבורג (בראטיסלאווע)', 'Pressburg (Bratislava)', 48.1435, 17.1083, 'Europe/Bratislava', 'eu'],
  ['ווארשע', 'Warsaw', 52.2334, 21.0711, 'Europe/Warsaw', 'eu'],
  ['בוקארעשט', 'Bucharest', 44.4361, 26.1027, 'Europe/Bucharest', 'eu'],
  ['קיעוו', 'Kyiv', 50.45, 30.5241, 'Europe/Kyiv', 'eu'],
  ['אדעס', 'Odessa', 46.4843, 30.7323, 'Europe/Kyiv', 'eu'],
  ['דניעפער', 'Dnipro', 48.468, 35.0418, 'Europe/Kyiv', 'eu'],
  ['מאסקווע', 'Moscow', 55.7516, 37.6181, 'Europe/Moscow', 'eu'],
  ['איסטאנבול', 'Istanbul', 41.0064, 28.9759, 'Europe/Istanbul', 'eu'],
  ['אטען', 'Athens', 37.9756, 23.7348, 'Europe/Athens', 'eu'],
  ['מודיעין עילית (קרית ספר)', 'Modiin Illit', 31.9324, 35.0433, 'Asia/Jerusalem', 'ey'],
  ['ביתר עילית', 'Beitar Illit', 31.6992, 35.1039, 'Asia/Jerusalem', 'ey'],
  ['אלעד', 'Elad', 32.0501, 34.9522, 'Asia/Jerusalem', 'ey'],
  ['אשדוד', 'Ashdod', 31.7977, 34.653, 'Asia/Jerusalem', 'ey'],
  ['קרית גת', 'Kiryat Gat', 31.6079, 34.7691, 'Asia/Jerusalem', 'ey'],
  ['חריש', 'Charish', 32.4596, 35.0511, 'Asia/Jerusalem', 'ey'],
  ['צפת', 'Tzfas', 32.9646, 35.5025, 'Asia/Jerusalem', 'ey'],
  ['טבריה', 'Teveria', 32.7939, 35.5329, 'Asia/Jerusalem', 'ey'],
  ['נתניה (קרית צאנז)', 'Netanya (Kiryat Sanz)', 32.3427, 34.8616, 'Asia/Jerusalem', 'ey'],
  ['חיפה', 'Haifa', 32.8191, 34.9984, 'Asia/Jerusalem', 'ey'],
  ['רכסים', 'Rechasim', 32.751, 35.1014, 'Asia/Jerusalem', 'ey'],
  ['עמנואל', 'Emanuel', 32.1619, 35.1361, 'Asia/Jerusalem', 'ey'],
  ['קרית יערים (טלז סטון)', 'Kiryat Yearim (Telz Stone)', 31.8035, 35.1013, 'Asia/Jerusalem', 'ey'],
  ['חצור הגלילית', 'Chatzor HaGlilit', 32.9792, 35.5433, 'Asia/Jerusalem', 'ey'],
  ['רמות', 'Ramot (Yerushalayim)', 31.8156, 35.1955, 'Asia/Jerusalem', 'ey'],
  ['גאולה / מאה שערים', 'Geula / Meah Shearim', 31.7885, 35.2188, 'Asia/Jerusalem', 'ey'],
  ['הר נוף', 'Har Nof', 31.7858, 35.1742, 'Asia/Jerusalem', 'ey'],
  ['רמת שלמה', 'Ramat Shlomo', 31.8111, 35.2175, 'Asia/Jerusalem', 'ey'],
  ['פתח תקוה', 'Petach Tikva', 32.0878, 34.886, 'Asia/Jerusalem', 'ey'],
  ['רחובות', 'Rechovot', 31.8953, 34.8106, 'Asia/Jerusalem', 'ey'],
  ['ערד', 'Arad', 31.2612, 35.2146, 'Asia/Jerusalem', 'ey'],
  ['באר שבע', 'Beer Sheva', 31.2457, 34.7925, 'Asia/Jerusalem', 'ey'],
  ['תל אביב', 'Tel Aviv', 32.0853, 34.7818, 'Asia/Jerusalem', 'ey'],
  ['מירון', 'Meron', 32.9886, 35.4403, 'Asia/Jerusalem', 'ey'],
  ['יאהאנעסבורג', 'Johannesburg', -26.14, 28.1008, 'Africa/Johannesburg', 'world'],
  ['מעקסיקא סיטי', 'Mexico City', 19.4336, -99.191, 'America/Mexico_City', 'world'],
  ['בוענאס איירעס', 'Buenos Aires', -34.6092, -58.406, 'America/Argentina/Buenos_Aires', 'world'],
  ['פערט', 'Perth', -31.9559, 115.8606, 'Australia/Perth', 'world'],
  ['אקלאנד', 'Auckland', -36.8521, 174.7632, 'Pacific/Auckland', 'world'],
  ['קאפשטאט', 'Cape Town', -33.9288, 18.4172, 'Africa/Johannesburg', 'world'],
  ['סאו פאולא', 'São Paulo', -23.5443, -46.6544, 'America/Sao_Paulo', 'world'],
  ['ריא', 'Rio de Janeiro', -22.911, -43.2094, 'America/Sao_Paulo', 'world'],
  ['סאנטיאגא', 'Santiago (Chile)', -33.4377, -70.6511, 'America/Santiago', 'world'],
  ['מאנטעווידעא', 'Montevideo', -34.9059, -56.1913, 'America/Montevideo', 'world'],
  ['פאנאמא', 'Panama City', 8.9714, -79.5342, 'America/Panama', 'world'],
  ['קאראקאס', 'Caracas', 10.5061, -66.9146, 'America/Caracas', 'world'],
  ['באגאטא', 'Bogotá', 4.6534, -74.0836, 'America/Bogota', 'world'],
  ['לימא', 'Lima', -12.046, -77.0306, 'America/Lima', 'world'],
  ['האנג קאנג', 'Hong Kong', 22.2818, 114.1583, 'Asia/Hong_Kong', 'world'],
  ['סינגאפור', 'Singapore', 1.3571, 103.8195, 'Asia/Singapore', 'world'],
  ['באנגקאק', 'Bangkok', 13.7525, 100.4935, 'Asia/Bangkok', 'world'],
  ['שאנכיי', 'Shanghai', 31.2313, 121.47, 'Asia/Shanghai', 'world'],
  ['טאקיא', 'Tokyo', 35.6769, 139.7639, 'Asia/Tokyo', 'world'],
  ['מומביי', 'Mumbai', 19.055, 72.8692, 'Asia/Kolkata', 'world'],
  ['דובאי', 'Dubai', 25.0743, 55.1886, 'Asia/Dubai', 'world'],
  ['ליזענסק', 'Lizhensk (Leżajsk)', 50.2622, 22.4189, 'Europe/Warsaw', 'kever'],
  ['ראפשיץ', 'Ropshitz (Ropczyce)', 50.0529, 21.6116, 'Europe/Warsaw', 'kever'],
  ['דינאוו', 'Dinov (Dynów)', 49.8138, 22.2381, 'Europe/Warsaw', 'kever'],
  ['לאנצוט', 'Lantzut (Łańcut)', 50.0691, 22.2321, 'Europe/Warsaw', 'kever'],
  ['רימאנוב', 'Rimanov (Rymanów)', 49.5761, 21.8676, 'Europe/Warsaw', 'kever'],
  ['צאנז', 'Sanz (Nowy Sącz)', 49.6249, 20.6913, 'Europe/Warsaw', 'kever'],
  ['באבוב', 'Bobov (Bobowa)', 49.7081, 20.942, 'Europe/Warsaw', 'kever'],
  ['קראקא', 'Krakow', 50.0469, 19.9972, 'Europe/Warsaw', 'kever'],
  ['לובלין', 'Lublin', 51.2506, 22.5701, 'Europe/Warsaw', 'kever'],
  ['לעלוב', 'Lelov (Lelów)', 50.6861, 19.6262, 'Europe/Warsaw', 'kever'],
  ['גור', 'Ger (Góra Kalwaria)', 51.9844, 21.214, 'Europe/Warsaw', 'kever'],
  ['קאצק', 'Kotzk (Kock)', 51.6384, 22.4478, 'Europe/Warsaw', 'kever'],
  ['אפטא', 'Apt (Opatów)', 50.8018, 21.4238, 'Europe/Warsaw', 'kever'],
  ['דזשיקוב', 'Dzhikov (Tarnobrzeg)', 50.5838, 21.7118, 'Europe/Warsaw', 'kever'],
  ['פרעמישלאן', 'Premishlan (Peremyshliany)', 49.6694, 24.5584, 'Europe/Kyiv', 'kever'],
  ['בעלז', 'Belz', 50.3824, 24.0128, 'Europe/Kyiv', 'kever'],
  ['מעזיבוז', 'Mezhbizh (Medzhybizh)', 49.4367, 27.4041, 'Europe/Kyiv', 'kever'],
  ['בארדיטשוב', 'Berditchev', 49.894, 28.5815, 'Europe/Kyiv', 'kever'],
  ['זלאטשוב', 'Zlotchov (Zolochiv)', 49.8057, 24.8989, 'Europe/Kyiv', 'kever'],
  ['מעזריטש', 'Mezritch (Velyki Mezhyrichi)', 50.6598, 26.8631, 'Europe/Kyiv', 'kever'],
  ['סאדיגורא', 'Sadigura (Sadhora)', 48.3433, 25.9497, 'Europe/Kyiv', 'kever'],
  ['קאסוב', 'Kosov (Kosiv)', 48.3158, 25.0983, 'Europe/Kyiv', 'kever'],
  ['וויזשניץ', 'Vizhnitz (Vyzhnytsia)', 48.2484, 25.1894, 'Europe/Kyiv', 'kever'],
  ['מונקאטש', 'Munkatch (Mukachevo)', 48.4421, 22.7185, 'Europe/Kyiv', 'kever'],
  ['חוסט', 'Chust (Khust)', 48.1765, 23.2912, 'Europe/Kyiv', 'kever'],
  ['לעמבערג', 'Lemberg (Lviv)', 49.842, 24.0316, 'Europe/Kyiv', 'kever'],
  ['זשיטאמיר', 'Zhitomir', 50.2601, 28.6696, 'Europe/Kyiv', 'kever'],
  ['אניפאלי', 'Anipoli (Hannopil)', 50.4526, 26.8975, 'Europe/Kyiv', 'kever'],
  ['טשערנאביל (הארנאסטייפל)', 'Chernobyl (Hornostaipil)', 51.0717, 30.2618, 'Europe/Kyiv', 'kever'],
  ['סאטמאר', 'Satmar (Satu Mare)', 47.7892, 22.8726, 'Europe/Bucharest', 'kever'],
  ['סיגעט', 'Sighet', 47.9283, 23.8916, 'Europe/Bucharest', 'kever'],
  ['וויזשעווע (וויסעו)', 'Vishiva (Vișeu de Sus)', 47.71, 24.4312, 'Europe/Bucharest', 'kever'],
  ['אוהעל', 'Ujhel (Sátoraljaújhely)', 48.3961, 21.6561, 'Europe/Budapest', 'kever'],
  ['טאקאי', 'Tokay (Tokaj)', 48.1236, 21.4114, 'Europe/Budapest', 'kever'],
  ['קערעסטיר', 'Kerestir (Bodrogkeresztúr)', 48.1588, 21.3607, 'Europe/Budapest', 'kever'],
  ['ליסקא', 'Liska (Olaszliszka)', 48.2467, 21.4284, 'Europe/Budapest', 'kever'],
  ['קאליב', 'Kaliv (Nagykálló)', 47.8743, 21.8435, 'Europe/Budapest', 'kever'],
  ['ניקאלשבורג', 'Nikolsburg (Mikulov)', 48.8069, 16.6384, 'Europe/Prague', 'kever'],
];
const PLACE_RG = [['ny', 'ניו יארק סיטי', 'New York City', '🏙️'], ['up', 'אפסטעיט ניו יארק', 'Upstate New York', '🏘️'], ['nj', 'ניו דזשערזי', 'New Jersey', '🏘️'], ['us', 'אנדערע שטעט אין אמעריקע', 'Rest of the USA', '🇺🇸'], ['ca', 'קאנאדע', 'Canada', '🇨🇦'], ['uk', 'ענגלאנד', 'England', '🇬🇧'], ['eu', 'אייראפע', 'Europe', '🇪🇺'], ['ey', 'ארץ ישראל', 'Eretz Yisroel', '🇮🇱'], ['world', 'די גאנצע וועלט', 'Rest of the world', '🌍'], ['kever', 'קברי צדיקים · רייזעס', 'Kivrei tzaddikim trips', '🕯️']]; /*v336ar*/
let zplace = store.get('zplace', null); let zdata = store.get('zdata', null); let zshab = store.get('zshab', null);
let recentPl = store.get('recentpl', []);
const plOf = (x) => ({ n: x[0], e: x[1], lat: x[2], lon: x[3], tz: x[4] });
const ZP = () => zplace || plOf(PLACES[0]);
function setPlace(p) {
  zplace = p; store.set('zplace', p);
  if (!p.gps && !PLACES.some((x) => x[1] === p.e)) { recentPl = [p, ...recentPl.filter((r) => r.e !== p.e || r.lat !== p.lat)].slice(0, 6); store.set('recentpl', recentPl); }
  zdata = null; wx1 = null; loadZmanim(true); loadWeather(true);
}
function placeChip() { const p = ZP(); return `<button class="plchip" data-goplace="1"><span>📍 ${esc(L(p.n, p.e))}${p.gps ? ' <small>(' + L('וואו איך בין', 'where I am') + ')</small>' : ''}</span><b>${L('טוישן ארט / זוכן ›', 'Change / search ›')}</b></button>`; }
let plTimer = null; let plRes = []; let plBack = 'wx';
function renderPlace() {
  setHead(L('וועלכע לאקעישן?', 'Which place?'));
  const cur = ZP();
  const row = (p, i, ic) => `<button class="plrow${cur.e === p.e && cur.lat === p.lat ? ' on' : ''}" data-pl="${i}"><span>${ic} ${esc(L(p.n, p.e))}</span>${p.sub ? `<small dir="auto">${esc(p.sub)}</small>` : ''}</button>`;
  const all = []; const add = (p) => { all.push(p); return all.length - 1; };
  view.innerHTML = `<div class="search"><input id="plq" type="search" inputmode="search" autocomplete="off" placeholder="🔍 ${L('שרייבט א שטאט, א געגנט, א לאנד…', 'Type any city or area…')}" dir="auto"></div>
    <div id="plres"></div>
    <button class="plrow gps" id="plgps"><span>📍 ${L('וואו איך בין יעצט', 'Where I am now')}</span><small>${L('ניצט דעם טעלעפאן׳ס לאקעישן', "uses the phone's location")}</small></button>
    ${recentPl.length ? `<div class="sech">${L('לעצטנס געזוכט', 'Recent')}</div>${recentPl.map((p) => row(p, add(p), '🕘')).join('')}` : ''}
    <div class="sech">${L('אידישע געגנטער', 'Jewish areas')}</div>${PLACE_RG.map((g) => { const xs = PLACES.filter((x) => (x[5] || 'ny') === g[0]); if (!xs.length) return ''; const open = g[0] === 'ny' || xs.some((x) => x[1] === cur.e && x[2] === cur.lat); return `<details class="plrg"${open ? ' open' : ''}><summary class="plrow" style="font-weight:700"><span>${g[3]} ${L(g[1], g[2])}</span><small>${xs.length}</small></summary>${xs.map((x) => row(plOf(x), add(plOf(x)), '🏘️')).join('')}</details>`; }).join('')}`; /*v336ar*/
  renderPlace.all = all;
  const q = $('#plq'); q.addEventListener('input', () => { clearTimeout(plTimer); plTimer = setTimeout(() => plSearch(q.value), 350); });
}
async function plSearch(q) {
  q = q.trim(); const box = $('#plres'); if (!box) return;
  if (q.length < 2) { box.innerHTML = ''; return; }
  // the Jewish areas first, when the words match
  const loc = PLACES.filter((x) => x[0].includes(q) || x[1].toLowerCase().includes(q.toLowerCase()) || (window.VS && VS.alt(x[0] + ' ' + x[1], q))).map(plOf);
  box.innerHTML = '<div class="skel"></div>';
  let res = [];
  try {
    const he = /[\u0590-\u05FF]/.test(q);
    const j = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&format=json&language=' + (he ? 'he' : 'en') + '&name=' + encodeURIComponent(q))).json();
    res = (j.results || []).map((r) => ({ n: r.name, e: r.name, lat: +r.latitude.toFixed(4), lon: +r.longitude.toFixed(4), tz: r.timezone || 'UTC', sub: [r.admin1, r.country].filter(Boolean).join(', ') }));
    const q2 = window.VS ? VS.other(q) : ''; // v236: a Yiddish name also searched by its English name from the app's data (and back)
    if (q2) { try { const j2 = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&format=json&language=' + (/[\u0590-\u05FF]/.test(q2) ? 'he' : 'en') + '&name=' + encodeURIComponent(q2))).json(); const seen = new Set(res.map((r) => r.lat + ',' + r.lon)); (j2.results || []).forEach((r) => { const o = { n: r.name, e: r.name, lat: +r.latitude.toFixed(4), lon: +r.longitude.toFixed(4), tz: r.timezone || 'UTC', sub: [r.admin1, r.country].filter(Boolean).join(', ') }; if (!seen.has(o.lat + ',' + o.lon)) res.push(o); }); } catch (e) {} }
  } catch (e) {}
  if (!$('#plres')) return;
  plRes = [...loc, ...res];
  box.innerHTML = plRes.length ? `<div class="sech">${L('געפונען', 'Found')}</div>` + plRes.map((p, i) => `<button class="plrow" data-plr="${i}"><span>🔎 ${esc(L(p.n, p.e))}</span>${p.sub ? `<small dir="auto">${esc(p.sub)}</small>` : ''}</button>`).join('') : `<div class="empty">${L('נישט געפונען. פרובירט שרייבן אויף ענגליש (למשל Antwerp).', 'Nothing found. Try another spelling.')}</div>`;
}
view.addEventListener('click', (e) => {
  if (e.target.closest('[data-goplace]')) { plBack = route[0] || 'wx'; go('place'); return; }
  if (route[0] !== 'place') return;
  const r = e.target.closest('[data-plr]'); if (r) { setPlace(plRes[+r.dataset.plr]); history.back(); return; }
  const p = e.target.closest('[data-pl]'); if (p) { setPlace(renderPlace.all[+p.dataset.pl]); history.back(); return; }
  if (e.target.closest('#plgps')) { askGeo(true, () => history.back()); }
});

// ---------- zmanim (Hebcal, free) — Satmar shitos: alos 72, Shema & tefila Magen Avraham, candles 15 min, Motzei Shabbos R"T 72 ----------
let candleMin = store.get('candlemin', 15); let showGra = store.get('showgra', true);
const ZL = [
  ['alos72', 'עלות השחר (72 מינוט)', 'Alos hashachar (72 min)'],
  ['misheyakir', 'זמן טלית ותפילין', 'Earliest tallis & tefillin'],
  ['sunrise', 'הנץ החמה', 'Netz (sunrise)'],
  ['sofZmanShmaMGA', 'סוף זמן קריאת שמע — מג"א', 'Latest Shema — Magen Avraham', 'sofZmanShma', 'גר"א', 'GRA'],
  ['sofZmanTfillaMGA', 'סוף זמן תפלה — מג"א', 'Latest Shacharis — Magen Avraham', 'sofZmanTfilla', 'גר"א', 'GRA'],
  ['chatzot', 'חצות היום', 'Chatzos (midday)'],
  ['minchaGedola', 'מנחה גדולה', 'Mincha gedola'],
  ['minchaKetana', 'מנחה קטנה', 'Mincha ketana'],
  ['plagHaMincha', 'פלג המנחה', 'Plag hamincha'],
  ['sunset', 'שקיעת החמה', 'Shkia (sunset)'],
  ['tzeit85deg', 'צאת הכוכבים', 'Tzais (nightfall)'],
  ['tzeit72min', 'ר"ת — 72 מינוט', 'Rabbeinu Tam — 72 min'],
];
function zt() { const t = zdata && zdata.times; if (!t) return null; if (t.sunrise && !t.alos72) t.alos72 = new Date(Date.parse(t.sunrise) - 72 * 60000).toISOString(); return t; }
function hm(iso, tz) { try { const s = new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', ...(opt.zsec ? { second: '2-digit' } : {}), hour12: opt.clock !== '24', timeZone: tz || ZP().tz }); return '\u2066' + (lang === 'en' ? s : s.replace(/\s?[AP]M$/, '')) + '\u2069'; } catch (e) { return ''; } }
function hhm(ms, tz) { try { const s = new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: opt.clock !== '24', timeZone: tz || undefined }); return '\u2066' + (lang === 'en' ? s : s.replace(/\s?[AP]M$/, '')) + '\u2069'; } catch (e) { return ''; } }
async function loadZmanim(force) {
  const p = ZP(); const today = new Date().toLocaleDateString('en-CA', { timeZone: p.tz });
  if (!force && zdata && zdata.date === today && zdata.key === p.lat + ',' + p.lon + ',' + candleMin && zshab && zshab.length) return;
  try {
    const q = `latitude=${p.lat}&longitude=${p.lon}&tzid=${encodeURIComponent(p.tz)}`;
    const [z, s] = await Promise.all([
      fetch(`https://www.hebcal.com/zmanim?cfg=json&${q}&date=${today}`).then((r) => r.json()),
      fetch(`https://www.hebcal.com/shabbat?cfg=json&${q}&b=${candleMin}&m=72&leyning=off`).then((r) => r.json()),
    ]);
    zdata = { date: today, key: p.lat + ',' + p.lon + ',' + candleMin, times: z.times }; zshab = s.items || [];
    store.set('zdata', zdata); store.set('zshab', zshab);
  } catch (e) {}
  if (!route[0] || route[0] === 'zman' || route[0] === 'siddur' || route[0] === 'chok') render(true);
}
function nextZman() {
  const t = zt(); if (!t) return null; const now = Date.now();
  const z = ZL.find((x) => t[x[0]] && Date.parse(t[x[0]]) > now); return z ? [z[0], z[1], z[2], hm(t[z[0]])] : null;
}
function renderZman() {
  setHead(L('זמנים', 'Zmanim'));
  const p = ZP();
  if (!zdata || !zdata.times) { view.innerHTML = placeChip() + '<div class="skel"></div>'.repeat(5); loadZmanim(); return; }
  const t = zt(); const now = Date.now(); let nextShown = false;
  const lines = ZL.filter((z) => t[z[0]] && !opt.zhide.includes(z[0])).map((z) => {
    const d = Date.parse(t[z[0]]); const isNext = !nextShown && d > now; if (isNext) nextShown = true;
    const sec = showGra && z[3] && t[z[3]] ? `<small class="zs">${L(z[4], z[5])}: ${hm(t[z[3]], p.tz)}</small>` : '';
    return `<div class="zl${isNext ? ' next' : ''}${d < now ? ' past' : ''}"><span>${L(z[1], z[2])}${sec}</span><b>${hm(t[z[0]], p.tz)}</b></div>`;
  }).join('');
  const shab = (zshab || []).filter((i) => i.category === 'candles' || i.category === 'havdalah').slice(0, 2).map((i) =>
    `<div class="zl"><span>${i.category === 'candles' ? L(`הדלקת נרות (${candleMin} מינוט)`, `Candle lighting (${candleMin} min)`) : L('מוצאי שבת — ר"ת 72', 'Motzei Shabbos — R"T 72')} <small class="zs">${lang === 'en' ? new Date(i.date).toLocaleDateString('en-US', { weekday: 'long', timeZone: p.tz }) : yWday(i.date, p.tz)}</small></span><b>${hm(i.date, p.tz)}</b></div>`).join('');
  view.innerHTML = placeChip() + (shab ? `<div class="card">${shab}</div>` : '') + `<div class="card">${lines}</div>
    <div class="card"><b>${L('תפילות', 'Davening')}</b>
      <div class="zl"><span>${L('שחרית', 'Shacharis')}</span><b>${hm(t.sunrise)} – ${hm(t.sofZmanTfillaMGA)}</b></div>
      <div class="zl"><span>${L('מנחה', 'Mincha')}</span><b>${hm(t.minchaGedola)} – ${hm(t.sunset)}</b></div>
      <div class="zl"><span>${L('מעריב', 'Maariv')}</span><b>${L('פון', 'from')} ${hm(t.tzeit85deg)}</b></div></div>
    <p class="znote">${L(`לויט סאטמאר שיטות: עלות 72 מינוט, ק"ש און תפלה מג"א, נרות ${candleMin} מינוט, מוצ"ש ר"ת. זמנים פון Hebcal.`, `Satmar shitos: alos 72 min, Shema & tefila Magen Avraham, candles ${candleMin} min, Motzei Shabbos R"T. Times from Hebcal.`)}</p>`;
}

// ---------- weather (Open-Meteo, free, no key): hour by hour for 48 hours + 7 days, for the chosen place ----------
const WX = (c) => c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 57 ? '🌦️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌧️' : c <= 86 ? '🌨️' : '⛈️';
function wxWord(c) { return c === 0 ? L('קלאר', 'Clear') : c <= 2 ? L('א ביסל וואלקנס', 'Partly cloudy') : c === 3 ? L('וואלקנדיג', 'Cloudy') : c <= 48 ? L('נעפל', 'Fog') : c <= 57 ? L('שוואכער רעגן', 'Drizzle') : c <= 67 ? L('רעגן', 'Rain') : c <= 77 ? L('שניי', 'Snow') : c <= 82 ? L('רעגן שאוערס', 'Showers') : c <= 86 ? L('שניי שאוערס', 'Snow showers') : L('דונער שטורעם', 'Thunderstorm'); }
let tempC = store.get('tempc', false); const tunit = () => (tempC ? 'C' : 'F');
let wx1 = store.get('wx1', null); let wxList = null;
const WDAYS = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'];
async function loadWeather(force) {
  const p = ZP(); const key = p.lat + ',' + p.lon + ',' + tunit();
  if (!force && wx1 && wx1.key === key && Date.now() - wx1.at < 15 * 60e3) return;
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7&temperature_unit=${tempC ? 'celsius' : 'fahrenheit'}&wind_speed_unit=${windU()}`;
  try { const j = await (await fetch(u)).json(); if (j.current) { wx1 = { ...j, key, at: Date.now() }; store.set('wx1', wx1); } } catch (e) {}
  if (!route[0] || route[0] === 'wx') render(true);
}
const wxT = (s) => Date.parse(s + ':00Z') - (wx1.utc_offset_seconds || 0) * 1000; // the forecast's local time → a real moment
function wxHours(n) {
  if (!wx1 || !wx1.hourly) return [];
  const H = wx1.hourly; const now = Date.now(); const out = [];
  for (let i = 0; i < H.time.length && out.length < n; i++) { const t = wxT(H.time[i]); if (t + 3600e3 <= now) continue; out.push({ t, temp: H.temperature_2m[i], c: H.weather_code[i], p: H.precipitation_probability ? H.precipitation_probability[i] || 0 : 0 }); }
  return out;
}
async function loadWxList() {
  const P = PLACES.slice(0, 24);
  try { const j = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + P.map((p) => p[2]).join(',') + '&longitude=' + P.map((p) => p[3]).join(',') + `&current=temperature_2m,weather_code&timezone=auto&forecast_days=1&temperature_unit=${tempC ? 'celsius' : 'fahrenheit'}`)).json(); wxList = Array.isArray(j) ? j : [j]; } catch (e) { wxList = []; }
  if (route[0] === 'wx') render(true);
}
function renderWx() {
  setHead(L('וועטער', 'Weather'));
  if (!wx1 || wx1.key !== ZP().lat + ',' + ZP().lon + ',' + tunit()) { view.innerHTML = placeChip() + '<div class="skel"></div>'.repeat(4); loadWeather(true); return; }
  const c = wx1.current; const D = wx1.daily; const tz = wx1.timezone;
  const hours = wxHours(48); let lastDay = '';
  const hrow = hours.map((x, n) => { const dk = new Date(x.t).toLocaleDateString('en-CA', { timeZone: tz }); const lab = dk !== lastDay && n ? `<span class="wxday">${L(WDAYS[new Date(dk + 'T12:00').getDay()], new Date(dk + 'T12:00').toLocaleDateString('en-US', { weekday: 'short' }))}</span>` : ''; lastDay = dk; return `${lab}<span class="wxh${n === 0 ? ' now' : ''}"><small>${n === 0 ? L('יעצט', 'Now') : hhm(x.t, tz)}</small><i>${WX(x.c)}</i><b>${Math.round(x.temp)}°</b><em>${x.p >= 10 ? '💧' + x.p + '%' : ''}</em></span>`; }).join('');
  const lo = Math.min(...D.temperature_2m_min); const hi = Math.max(...D.temperature_2m_max);
  const days = D.time.map((d, i) => { const wd = new Date(d + 'T12:00').getDay(); const a1 = (D.temperature_2m_min[i] - lo) / (hi - lo || 1) * 100; const a2 = (D.temperature_2m_max[i] - lo) / (hi - lo || 1) * 100; return `<div class="wxd"><b>${i === 0 ? L('היינט', 'Today') : i === 1 ? L('מארגן', 'Tomorrow') : L(WDAYS[wd], new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'long' }))}</b><i>${WX(D.weather_code[i])}</i><em>${D.precipitation_probability_max && D.precipitation_probability_max[i] >= 10 ? '💧' + D.precipitation_probability_max[i] + '%' : ''}</em><span class="wxlo">${Math.round(D.temperature_2m_min[i])}°</span><span class="wxbar"><span style="inset-inline-start:${a1}%;width:${Math.max(4, a2 - a1)}%"></span></span><span class="wxhi">${Math.round(D.temperature_2m_max[i])}°</span></div>`; }).join('');
  const list = wxList ? PLACES.slice(0, 24).map((p, n) => { const d = wxList[n]; if (!d || !d.current) return ''; return `<button class="wxc" data-wxp="${n}"><b>${esc(L(p[0], p[1]))}</b><span class="wi">${WX(d.current.weather_code)}</span><span class="wt">${Math.round(d.current.temperature_2m)}°</span></button>`; }).join('') : '';
  view.innerHTML = placeChip() + `<div class="card wxnow"><div class="wxbig">${WX(c.weather_code)} <b>${Math.round(c.temperature_2m)}°${tunit()}</b></div><div class="wxw">${esc(wxWord(c.weather_code))}</div>
      <div class="wxmeta">${opt.feels ? `<span>${L('פילט זיך ווי', 'Feels like')} <b>${Math.round(c.apparent_temperature)}°</b></span>` : ''}<span>${L('ווינט', 'Wind')} <b>${Math.round(c.wind_speed_10m)} ${{ kmh: 'km/h', mph: 'mph', ms: 'm/s' }[windU()]}</b></span><span>${L('הומידיטי', 'Humidity')} <b>${c.relative_humidity_2m}%</b></span>
      <span>${L('הנץ', 'Sunrise')} <b>${hhm(wxT(D.sunrise[0]), tz)}</b></span><span>${L('שקיעה', 'Sunset')} <b>${hhm(wxT(D.sunset[0]), tz)}</b></span></div></div>
    <div class="sech">🕐 ${L('שעה ביי שעה (48 שעה)', 'Hour by hour (48 h)')}</div><div class="wxhours">${hrow}</div>
    <div class="sech">📅 ${L('7 טעג', '7 days')}</div><div class="card wxdays">${days}</div>
    <div class="sech">🏘️ ${L('אידישע געגנטער — דריקט צו זען', 'Jewish areas — tap to see')}</div><div class="wxg">${list || '<div class="skel"></div>'}</div>`;
  if (!wxList) loadWxList();
}
view.addEventListener('click', (e) => { if (route[0] !== 'wx') return; const b = e.target.closest('[data-wxp]'); if (b) { setPlace(plOf(PLACES[+b.dataset.wxp])); window.scrollTo(0, 0); } });

// ---------- siddur (Nusach Sefard — the Metsudah siddur text, CC-BY, via Sefaria) ----------
let sidIndex = null; const sidCache = {};
let sidM = null; function sidMod() { // נוסח chooser + today's luach marks live in /siddur/siddur.js
  if (!sidM) sidM = new Promise((res, rej) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/siddur/siddur.css?v=' + APPV; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = '/siddur/siddur.js?v=' + APPV; s.onload = () => (window.ShtetlSiddur ? res(window.ShtetlSiddur) : rej(new Error('no module'))); s.onerror = (e) => { sidM = null; rej(e); }; document.head.appendChild(s);
  });
  return sidM;
}
async function sidIdx() { if (!sidIndex) { try { sidIndex = await (await fetch('/siddur/index.json')).json(); } catch (e) { sidIndex = []; } } return sidIndex; }
function nowTefila() { // which tefila is it now, by today's zmanim
  const t = zt(); const now = new Date(); const ms = now.getTime(); const dow = now.getDay();
  const P = (k, h) => (t && t[k] ? Date.parse(t[k]) : new Date(now.getFullYear(), now.getMonth(), now.getDate(), h).getTime());
  const alos = P('alos72', 5), chatzos = P('chatzot', 12), shkia = P('sunset', 18), tzeis = P('tzeit85deg', 19);
  const candles = (zshab || []).find((i) => i.category === 'candles'); const cl = candles ? Date.parse(candles.date) : 0;
  const late = now.getHours() >= 22 || ms < alos;
  if (dow === 5 && cl && ms >= cl - 20 * 60000) return { id: 'erevshabbos', yi: 'קבלת שבת', en: 'Kabbalas Shabbos' };
  if (dow === 6 && ms < chatzos && ms >= alos) return { id: 'shabbosshachris', yi: 'שבת שחרית', en: 'Shabbos Shacharis' };
  if (dow === 6 && ms >= chatzos && ms < tzeis) return { id: 'shabbosmincha', yi: 'שבת מנחה', en: 'Shabbos Mincha' };
  if (ms >= alos && ms < chatzos) return { id: 'shachris', yi: 'שחרית', en: 'Shacharis' };
  if (ms >= chatzos && ms < shkia) return { id: 'mincha', yi: 'מנחה', en: 'Mincha' };
  if (late && now.getHours() >= 22) return { id: 'maariv', yi: 'מעריב', en: 'Maariv', alt: { id: 'shema', yi: 'קריאת שמע על המטה', en: 'Shema at bedtime' } };
  if (ms < alos) return { id: 'shema', yi: 'קריאת שמע על המטה', en: 'Shema at bedtime', alt: { id: 'maariv', yi: 'מעריב', en: 'Maariv' } };
  return { id: 'maariv', yi: 'מעריב', en: 'Maariv', alt: ms < tzeis ? { id: 'mincha', yi: 'מנחה', en: 'Mincha' } : null };
}
// v102 (the user 7:43 PM: "all the short tefillos under מער — put everything in the siddur… everything about tefillah"): the short tefillos live in the תפילה box now (their pages are the tools module's t/tefila/*)
const SHORT_TEF = [['t/tefila/bentshen', '🍞', 'ברכת המזון', 'Birkas Hamazon', 'בענטשן', 'Bentshen'], ['t/tefila/meeinshalosh', '🍇', 'על המחיה', 'Al Hamichya', 'מעין שלש', 'Me\'ein shalosh'], ['t/tefila/nefashos', '💧', 'בורא נפשות', 'Borei Nefashos', 'ברכה אחרונה', 'After-bracha'], ['t/tefila/derech', '🚗', 'תפילת הדרך', 'Tefilas Haderech', 'אויפ\'ן וועג', 'On the road'], ['t/tefila/asheryatzar', '🤲', 'אשר יצר', 'Asher Yatzar', 'ברכה', 'Bracha'], ['t/tefila/birchos', '🌅', 'ברכות השחר', 'Birchos Hashachar', 'אינדערפרי', 'Morning'], ['t/tefila/ksm', '🛏', 'קריאת שמע על המטה', 'Shema at bedtime', 'ביינאכט', 'At night'], ['t/omer', '🌙', 'ספירת העומר', 'Sefiras Haomer', 'מיט׳ן נוסח', 'With the nusach'], ['zman', '🕐', 'זמני תפילה', 'Zmanim', 'סוף זמן ק״ש / תפילה', 'Latest Shema / Tefillah'], ['mizrach', '🧭', 'מזרח', 'Mizrach', 'וואו צו דאווענען', 'Which way to daven']];
const MAIN = ['shachris', 'mincha', 'maariv', 'shema', 'bentshen', 'brachos'];
async function renderSiddur() {
  setHead(L('תפילה', 'Tefillah'));
  const idx = await sidIdx(); if (route[0] !== 'siddur' || route[1]) return;
  const n = nowTefila();
  const box = (g) => `<button class="box${g.id === n.id ? ' now' : ''}" data-sid="${g.id}"><span class="bi">${g.ic}</span><b>${esc(L(g.yi, g.en))}</b><small>${g.parts.length} ${g.parts.length === 1 ? L('טייל', 'part') : L('טיילן', 'parts')}</small></button>`;
  view.innerHTML = searchBox('sq', L('זוכט א תפילה… (למשל: אשרי, עלינו, בענטשן)', 'Search a prayer… (e.g. Ashrei, Aleinu)'), '') + `<div id="sres" class="sres"></div><button class="nowbtn" data-sid="${n.id}"><span class="ic">🙏</span><span><small>${L('יעצט איז די צייט פאר', "It's time for")}</small><b>${esc(L(n.yi, n.en))}</b></span></button>
    ${n.alt ? `<button class="more2" data-sid="${n.alt.id}" style="margin:-4px 0 14px">${esc(L(n.alt.yi, n.alt.en))}</button>` : ''}
    <div id="krtile"></div>
    <div class="grid">${idx.filter((g) => MAIN.includes(g.id)).map(box).join('')}</div>
    <div class="sech">📍 ${L('שולן און מקוואות', 'Shuls & mikvaos')}</div><div class="grid"><button class="box" data-tgo="shuln"><span class="bi">🕍</span><b>${L('שולן', 'Shuls')}</b><small>${L('מנינים · שחרית מנחה מעריב', 'Minyanim · times')}</small></button><button class="box" data-tgo="shuln/mk"><span class="bi">💧</span><b>${L('מקוואות', 'Mikvaos')}</b><small>${L('מענער · ווייבער', 'Men · women')}</small></button></div>
    <div class="sech">${L('שבת', 'Shabbos')}</div><div class="grid">${idx.filter((g) => /shabbos/.test(g.id)).map(box).join('')}</div>
    <div class="sech">🎶 ${L('זמירות שבת', 'Shabbos zemiros')}</div><div class="grid">${[[5, '🕯️', 'זמירות ליל שבת', 'Friday night'], [8, '☀️', 'זמירות שבת צופרי', 'Shabbos day'], [9, '🌄', 'שלש סעודות', 'Shalosh Seudos'], [14, '🌙', 'מלוה מלכה', 'Melave Malka']].map((z) => { const sg = idx.find((x) => x.id === 'shabbosseudos'); const n = sg && sg.pc && sg.pc[z[0]] ? sg.pc[z[0]].length : 0; return sg ? `<button class="box" data-sidp="shabbosseudos/${z[0]}"><span class="bi">${z[1]}</span><b>${esc(L(z[2], z[3]))}</b><small>${n ? n + ' ' + L('זמירות', 'zemiros') : ''}</small></button>` : ''; }).join('')}</div>
    <div class="sech">📿 ${L('קורצע תפילות', 'Short tefillos')}</div><div class="grid">${SHORT_TEF.map((t) => `<button class="box" data-tgo="${t[0]}"><span class="bi">${t[1]}</span><b>${esc(L(t[2], t[3]))}</b><small>${esc(L(t[4], t[5]))}</small></button>`).join('')}</div>
    <div class="sech">📖 ${L('נאך תפילות', 'More tefillos')}</div><div class="grid">${idx.filter((g) => !MAIN.includes(g.id) && !/shabbos/.test(g.id)).map(box).join('')}</div>
    <p class="srcnote">${L('נוסח סאטמאר. טעקסט: סידור מצודה (1981), CC-BY, דורך ספריא.', 'Nusach Satmar. Text: The Metsudah Siddur (1981), CC-BY, via Sefaria.')}</p>`;
  sidMod().then((m) => { if (route[0] === 'siddur' && !route[1]) { m.top(view); if (m.kriasTile) m.kriasTile($('#krtile')); } }).catch(() => {});
}
view.addEventListener('click', (e) => { const p = e.target.closest('[data-sidp]'); if (p) { go('siddur/' + p.dataset.sidp); return; } const b = e.target.closest('[data-sid]'); if (b) go('siddur/' + b.dataset.sid); });
view.addEventListener('input', (e) => {
  if (e.target.id !== 'sq') return; const q = norm(e.target.value).trim(); const box = $('#sres'); if (!box) return;
  if (!q) { box.innerHTML = ''; return; }
  const hits = []; (sidIndex || []).forEach((g) => { if (QH(g.yi + ' ' + g.en, q)) hits.push([g.id, g.ic + ' ' + L(g.yi, g.en), '']); g.parts.forEach((pt, n) => { if (QH(pt, q)) hits.push([g.id + '/' + n, pt, L(g.yi, g.en)]); ((g.pc || {})[n] || []).forEach((x, k) => { if (QH(x[1] + ' ' + (x[2] || ''), q)) hits.push([g.id + '/' + n + '/' + k, x[1] + (x[2] ? ' · ' + x[2] : ''), L(g.yi, g.en) + ' · ' + pt]); }); }); });
  box.innerHTML = hits.length ? `<div class="items">${hits.slice(0, 30).map((h) => `<button class="plrow" data-sidp="${esc(h[0])}"><span>📖 ${esc(h[1])}</span>${h[2] ? `<small>${esc(h[2])}</small>` : ''}</button>`).join('')}</div>` : `<div class="empty">${L('נישט געפונען', 'Not found')}</div>`;
});
// v128 (the user 10:10 PM Nov 1: "in the mikvahs, in the shuls … by the tefillas"): שולן + מקוואות (men only) inside תפילה — data/shuls.json from shuls_make.py (godaven public shul pages + hand-checked men's mikvaos)
const SHA = [['wb', 'וויליאמסבורג', 'Williamsburg'], ['kj', 'קרית יואל', 'Kiryas Joel'], ['bp', 'בארא פארק', 'Boro Park'], ['monsey', 'מאנסי', 'Monsey']];
let shulData = null, shulMore = 60;
// v130 (the user 10:38 PM Nov 1: "make it near me"): first chip לעבן מיר (default) sorts every area by distance from the phone. The position stays in this page's memory only — never stored, never sent.
let shulPos = null, shulPosT = 0, shulGeo = '', shulGeoT = 0; const SH_WB = [40.7081, -73.9571];
function shulAr() { let a = 'near'; try { a = localStorage.getItem('kh_shla2') || 'near'; } catch (e) {} return a === 'near' || SHA.some((x) => x[0] === a) ? a : 'near'; }
function shulMi(a, b) { const R = 3958.8, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); }
function shulMiTx(m) { const v = m < 0.1 ? '0.1' : m < 10 ? m.toFixed(1) : String(Math.round(m)); return lang === 'en' ? v + ' mi' : v + ' מייל'; }
function shulLocate(force) {
  if (shulGeo === 'wait' || (!force && ((shulPos && Date.now() - shulPosT < 300000) || shulGeo === 'no'))) return;
  if (!navigator.geolocation) { shulGeo = 'no'; shulList(); return; }
  shulGeo = 'wait'; const t0 = ++shulGeoT;
  try {
    navigator.geolocation.getCurrentPosition((p) => { if (t0 !== shulGeoT) return; shulPos = [p.coords.latitude, p.coords.longitude]; shulPosT = Date.now(); shulGeo = 'ok'; shulWorldLoad(); if (route[0] === 'shuln') shulList(); },
      () => { if (t0 !== shulGeoT) return; shulGeo = shulPos ? 'ok' : 'no'; if (route[0] === 'shuln') shulList(); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  } catch (e) { shulGeo = 'no'; }
}
// v133 (the user 10:46 PM: "near me … everywhere in the whole world"): worldwide tiles (data/world, built weekly by world_make.py) merged into לעבן מיר.
// Only tile files for a ~5° region are fetched (static files); the exact position never leaves the phone.
let shulWorld = null, shulWorldK = '';
function shulWorldLoad() {
  if (!shulPos) return; const k = shulPos[0].toFixed(2) + ',' + shulPos[1].toFixed(2); if (shulWorldK === k) return; shulWorldK = k;
  const run = () => window.ShtetlWorld.load(shulPos[0], shulPos[1], 80).then((w) => {
    const n = (w.s || []).filter((x) => x.o !== 0).length + (w.m || []).length;
    return n < 10 ? window.ShtetlWorld.load(shulPos[0], shulPos[1], 400) : w;
  }).then((w) => { if (shulWorldK !== k) return; shulWorld = w || null; if (route[0] === 'shuln') shulList(); }).catch(() => {});
  if (window.ShtetlWorld) { run(); return; }
  const sc = document.createElement('script'); sc.src = '/data/world/near.js?v=' + APPV; sc.onload = run; sc.onerror = () => { shulWorldK = ''; }; document.head.appendChild(sc);
}
function shulNext(x, dow) {
  const d = x.d && x.d[dow]; if (!d) return '';
  let now = 0; try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':'); now = (+p[0] % 24) * 60 + +p[1]; } catch (e) { const t = new Date(); now = t.getHours() * 60 + t.getMinutes(); }
  let best = null; [['s', 'שחרית', 'Shachris'], ['m', 'מנחה', 'Mincha'], ['a', 'מעריב', 'Maariv']].forEach((t) => (d[t[0]] || []).forEach((hm) => { const m = /^(\d\d):(\d\d)/.exec(hm || ''); if (!m) return; const v = +m[1] * 60 + +m[2]; if (v >= now && (!best || v < best[0])) best = [v, t, hm]; }));
  return best ? `<span class="shnext">${L('נעקסטע מנין', 'Next minyan')}: <b>${L(best[1][1], best[1][2])} <span dir="ltr">${shulHm(best[2])}</span></b></span>` : '';
}
const NUSACH_YI = { sefard: 'ספרד', ashkenaz: 'אשכנז', 'edot hamizrach': 'עדות המזרח', sefardi: 'ספרדי', chabad: 'חב״ד' };
function shulHm(t) { const m = /^(\d\d):(\d\d)/.exec(t || ''); if (!m) return ''; let h = +m[1] % 12; if (!h) h = 12; return h + ':' + m[2]; }
function nyDow() { try { const w = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' }).format(new Date()); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(w); } catch (e) { return new Date().getDay(); } }
function shulDate(s) { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? (+m[3]) + '.' + (+m[2]) + '.' + m[1].slice(2) : ''; }
async function renderShuln(mode) {
  const mk = mode === 'mk';
  setHead(mk ? L('מקוואות', 'Mikvaos') : L('שולן', 'Shuls'));
  if (!shulData) { view.innerHTML = '<div class="skel"></div>'.repeat(5); try { shulData = await (await fetch('/data/shuls.json?v=' + APPV)).json(); } catch (e) { view.innerHTML = `<div class="empty">${L("📶 ס'דא נישט קיין אינטערנעט", '📶 No connection')}</div>`; return; } }
  if (route[0] !== 'shuln' || (route[1] || '') !== (mode || '')) return;
  const ar = shulAr();
  const kind = mk ? 'mikveh' : 'shul';
  let mg = (() => { try { return localStorage.getItem('kh_shmg') || 'm'; } catch (e) { return 'm'; } })(); if (mg !== 'f') mg = 'm';
  const all = (shulData.items || []).filter((x) => x.k === kind && (!mk || (x.g || 'm') === mg));
  const n = {}; all.forEach((x) => { n[x.a] = (n[x.a] || 0) + 1; });
  shulMore = 60;
  view.innerHTML = `<div class="shp"><div class="shtabs"><button class="shtab${mk ? '' : ' on'}" data-shmode="">🕍 ${L('שולן', 'Shuls')}</button><button class="shtab${mk ? ' on' : ''}" data-shmode="mk">💧 ${L('מקוואות', 'Mikvaos')}</button></div>
    ${mk ? `<div class="shtabs shg"><button class="shtab${mg === 'm' ? ' on' : ''}" data-shmg="m">${L('מענער מקוואות', "Men's mikvaos")}</button><button class="shtab${mg === 'f' ? ' on' : ''}" data-shmg="f">${L('ווייבער מקוואות', "Women's mikvaos")}</button></div>` : ''}
    <div class="chips shchips"><button class="chip" data-shla="near"${ar === 'near' ? ' aria-pressed="true"' : ''}>📍 ${L('לעבן מיר', 'Near me')} <b>${all.length}</b></button>${SHA.map((a) => `<button class="chip" data-shla="${a[0]}"${a[0] === ar ? ' aria-pressed="true"' : ''}>${esc(L(a[1], a[2]))} <b>${n[a[0]] || 0}</b></button>`).join('')}</div>
    ${searchBox('shq', mk ? L('זוכט א מקוה…', 'Search a mikveh…') : L('זוכט א שול… (נאמען, גאס)', 'Search a shul… (name, street)'), '')}<div id="shgeo"></div><div id="shlist"></div>
    <p class="srcnote">${mk ? (mg === 'f' ? L('ווייבער מקוואות: נאמען, אדרעס, טעלעפאן — פון mikvah.org. פרעגט נאך די צייטן ביי דער מקוה. ', "Women's mikvaos: name, address, phone — from mikvah.org. Check the hours with the mikvah. ") : L('מענער מקוואות. די מיט ✓ זענען געטשעקט; ביי די אנדערע (ביי א שול) — פרעגט נאך די צייטן. ', "Men's mikvaos. ✓ = confirmed; for the others (at a shul) check the hours. ")) : L('דאווען-צייטן פון godaven.com. די צייטן טוישן זיך מיט די זמנים — פרעגט נאך פאר׳ן ערשטן מאל. ', 'Minyan times from godaven.com (public). Times change with the zmanim — verify before your first time. ')}${L('לעצט געטשעקט', 'Last checked')} ${esc(shulDate(shulData.generated))}</p></div>`;
  if (ar === 'near') shulLocate(false);
  shulList();
}
function shulList() {
  const box = $('#shlist'); if (!box || !shulData) return;
  const mk = route[1] === 'mk'; const kind = mk ? 'mikveh' : 'shul';
  const ar = shulAr(); const near = ar === 'near';
  const gb = $('#shgeo'); if (gb) gb.innerHTML = !near || shulGeo === 'ok' || shulPos ? '' : shulGeo === 'no' ? `<div class="shgeo"><span>${L('לאזט צו אייער לאקעישן צו זען די נאענטסטע', 'Allow your location to see the nearest')}</span><button class="shgeob" id="shgeor">📍 ${L('פרובירן נאכאמאל', 'Try again')}</button></div>` : `<div class="shgeo"><span>${L('מ׳זוכט אייער לאקעישן…', 'Finding your location…')}</span></div>`;
  const qi = $('#shq'); const q = qi ? norm(qi.value).trim() : '';
  let mg = (() => { try { return localStorage.getItem('kh_shmg') || 'm'; } catch (e) { return 'm'; } })(); if (mg !== 'f') mg = 'm';
  let its = (shulData.items || []).filter((x) => x.k === kind && (near || x.a === ar) && (!mk || (x.g || 'm') === mg));
  if (q) its = its.filter((x) => QH([x.yi, x.en, x.addr, NUSACH_YI[x.nu] || x.nu].join(' '), q));
  const dow = nyDow(); const dist = new Map();
  let wN = 0;
  if (near && shulPos && shulWorld) { const seenW = new Set(its.map((x) => x.id)); let w = (mk ? (shulWorld.m || []).filter((x) => (x.g || 'm') === mg) : (shulWorld.s || []).filter((x) => x.o !== 0)).filter((x) => !seenW.has(x.id));
    const BIZ = /\b(LLC|Inc|Corp|P\.?C\.?|Associates|Management|Realty|Insurance|Services|Office|Supply|Wholesale|Law|CPA|Bank|Group)\b/i;
    if (!mk) w = w.filter((x) => !BIZ.test(x.en || '') && !BIZ.test(x.yi || ''));
    const loc = its.filter((y) => typeof y.lat === 'number'); w = w.filter((x) => !loc.some((y) => (!mk || (y.g || 'm') === (x.g || 'm')) && Math.abs(y.lat - x.lat) < 0.0006 && Math.abs(y.lon - x.lon) < 0.0008)); // ~60 m: the same place already listed
    if (q) w = w.filter((x) => QH([x.yi, x.en, x.addr, NUSACH_YI[x.nu] || x.nu].join(' '), q)); wN = w.length; its = its.concat(w); }
  if (near) { const o = shulPos || SH_WB; const ok = (x) => typeof x.lat === 'number' && typeof x.lon === 'number'; its.forEach((x) => dist.set(x, ok(x) ? shulMi(o, [x.lat, x.lon]) : 9999)); its = its.slice().sort((a, b) => dist.get(a) - dist.get(b)); if (shulPos) its = its.filter((x) => dist.get(x) <= 250); }
  else if (!mk) { const hasT = (x) => { const d = x.d && x.d[dow]; return d && d.s ? 0 : d && (d.m || d.a) ? 1 : 2; }; its = its.map((x, i) => [x, i]).sort((a, b) => hasT(a[0]) - hasT(b[0]) || a[1] - b[1]).map((a) => a[0]); }
  const DN = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת'];
  const row = (x) => {
    const W = x.a === 'w'; const st = String(x.addr || '').split(',')[0].trim();
    const nm = W && mk && x.g === 'f' ? L('מקוה', 'Mikvah') + (st ? ' – ' + st : '') : (lang === 'en' ? x.en : (x.yi || x.en));
    const sub = W ? (lang !== 'en' && x.yi && x.en && x.yi !== x.en && !(mk && x.g === 'f') ? x.en : '') : (lang === 'en' ? '' : (x.yi && x.en ? x.en : ''));
    let times = '';
    if (!mk) {
      const d = x.d && x.d[dow];
      if (d && (d.s || d.m || d.a)) times = `<div class="shtimes">${[['s', 'שחרית', 'Shachris'], ['m', 'מנחה', 'Mincha'], ['a', 'מעריב', 'Maariv']].filter((t) => d[t[0]]).map((t) => `<span><i>${L(t[1], t[2])}</i> <b dir="ltr">${d[t[0]].map(shulHm).join(' · ')}</b></span>`).join('')}</div><small class="shsrc">${L('היינט', 'Today')} (${L(DN[dow], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shabbos'][dow])}) · godaven · ${L('געקוקט', 'checked')} ${esc(shulDate(x.chk))}</small>`;
      else times = `<small class="shsrc">${x.d ? L('היינט שטייט נישט קיין מנין', 'No minyan listed today') : L('קיין צייטן שטייען נישט', 'No times listed')} · godaven · ${L('געקוקט', 'checked')} ${esc(shulDate(x.chk))}</small>`;
    } else {
      if (x.g === 'f') times = `${x.hrs_yi ? `<div class="shtimes"><span><i>${L('צייטן', 'Hours')}</i> <b>${esc(x.hrs_yi)}</b></span></div>` : ''}<small class="shsrc">mikvah.org · ${L('געקוקט', 'checked')} ${esc(shulDate(x.chk))}</small>`;
      else times = `<small class="shsrc">${x.conf ? '✓ ' + L('מקוה פאר מענער', "Men's mikveh") + (x.hrs ? ' · ' + L('אפן 24 שעה', 'open 24 h') : '') : L('ביי א שול — פרעגט נאך די צייטן', 'At a shul — check the hours')} · ${esc(x.src || '')} · ${L('געקוקט', 'checked')} ${esc(shulDate(x.chk))}</small>`;
    }
    if (W) { const sn = /^godaven/.test(x.src || '') ? 'godaven' : /^Google/.test(x.src || '') ? 'Google Maps' : (x.src || 'OpenStreetMap');
      times = `${mk && x.g !== 'f' ? `<small class="shsrc">${x.conf ? '✓ ' + L('מקוה פאר מענער', "Men's mikveh") : L('פרעגט נאך די צייטן', 'Check the hours')}</small>` : ''}<small class="shsrc">${esc(sn)} · ${L('געקוקט', 'checked')} ${esc(shulDate(x.chk))}</small>`; }
    const dm = near && shulPos && dist.get(x) < 9999 ? `<span class="shdist">📍 ${shulMiTx(dist.get(x))}</span>` : '';
    const nx = !mk && near && shulPos ? shulNext(x, dow) : '';
    const nu = !mk && x.nu ? `<span class="shnu">${esc(L(NUSACH_YI[x.nu] || x.nu, x.nu))}</span>` : '';
    return `<li class="shrow"><div class="shtx">${dm || nx ? `<div class="shtop">${dm}${nx}</div>` : ''}<b dir="auto">${esc(nm)}</b>${nu}${sub ? `<small class="shen" dir="ltr">${esc(sub)}</small>` : ''}${x.addr ? `<small class="shad" dir="ltr">📍 ${esc(x.addr)}</small>` : ''}${times}</div><div class="shbtns"><a class="simmap" href="${esc(x.addr ? mapsUrl(x.addr) : 'https://www.google.com/maps/search/?api=1&query=' + x.lat + ',' + x.lon)}" target="_blank" rel="noopener">📍 ${L('מעפ', 'Map')}</a>${x.ph ? `<a class="shtel" href="tel:${esc(x.ph.replace(/[^\d+]/g, ''))}"><b hidden>${esc(nm)}</b><span class="nph" dir="ltr">${esc(x.ph)}</span> 📞</a>` : ''}</div></li>`;
  };
  box.innerHTML = its.length ? `<ul class="shlistul">${its.slice(0, shulMore).map(row).join('')}</ul>${its.length > shulMore ? `<button class="more2" id="shmore">${L('נאך', 'More')} (${its.length - shulMore})</button>` : ''}` : `<div class="empty">${L('נישט געפונען', 'Not found')}</div>`
  if (wN && its.length) box.insertAdjacentHTML('beforeend', `<p class="srcnote">${L('אויף דער גאנצער וועלט', 'Worldwide')}: © OpenStreetMap · godaven · mikvah.org</p>`);
}
view.addEventListener('click', (e) => {
  if (route[0] !== 'shuln') return;
  const t = e.target.closest('[data-shmode]'); if (t) { location.replace('#/shuln' + (t.dataset.shmode ? '/' + t.dataset.shmode : '')); return; }
  const g = e.target.closest('[data-shmg]'); if (g) { try { localStorage.setItem('kh_shmg', g.dataset.shmg); } catch (er) {} renderShuln('mk'); return; }
  if (e.target.closest('#shgeor')) { shulLocate(true); shulList(); return; }
  const c = e.target.closest('[data-shla]'); if (c) { try { localStorage.setItem('kh_shla2', c.dataset.shla); } catch (er) {} view.querySelectorAll('[data-shla]').forEach((b) => b.setAttribute('aria-pressed', b === c ? 'true' : 'false')); shulMore = 60; if (c.dataset.shla === 'near') shulLocate(false); shulList(); return; }
  if (e.target.closest('#shmore')) { shulMore += 80; shulList(); }
});
view.addEventListener('input', (e) => { if (e.target.id === 'shq' && route[0] === 'shuln') { shulMore = 60; shulList(); } });
const nikud = /[\u0591-\u05C7]/;
function hebPara(x) {
  const plainT = x.replace(/<[^>]+>/g, '').trim();
  if (plainT.length < 30 && !nikud.test(plainT)) return `<div class="sh">${x}</div>`;
  return `<p>${x}</p>`;
}
function sizeBar(extra) { return extra ? `<div class="sizebar">${extra}</div>` : ''; } // v5: text size lives only in Settings now
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sfs]'); if (!b) return;
  sfs = Math.min(44, Math.max(16, sfs + +b.dataset.sfs)); store.set('sfs', sfs); document.documentElement.style.setProperty('--sfs', sfs + 'px');
});
let wake = null;
async function keepAwake() { try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) {} }
function releaseWake() { if (wake) { try { wake.release(); } catch (e) {} wake = null; } }
// v-siddur (the user Nov 8 2:56 PM "the tefillos and the zmiros, like zmiros Shabbos, is one big thing — divide it more"): a group opens as a LIST of its parts;
// long parts are split into pieces (index.json "pc": each zemer, each mizmor, each section on its own) and "sec" groups them (Friday night · Shabbos day · Shalosh Seudos · Motzei Shabbos);
// one tap opens just that piece, ⬅ goes on to the next one; "all on one page" keeps the old long page. Text and nusach are the same files as before.
const sidOffC = {};
const sidEl = (x, k) => hebPara(x).replace(/^<(p|div)/, `<$1 data-k="${k}"`);
function sidOff(gid, d, SM, g) { // what the luach hides today (same marks as the long page): parts and pieces
  const ok = SM && SM.key ? SM.key(gid) : gid; /*v282ch: one cache per nusach */ const c = sidOffC[ok]; if (c && Date.now() - c.at < 10 * 60e3) return c;
  const o = { at: Date.now(), parts: new Set(), pcs: new Set() };
  if (SM) { try {
    const box = document.createElement('div'); box.innerHTML = `<div class="heb">${d.parts.map((p, n) => `<h2 data-pt="${n}">${esc(p.t)}</h2>${p.p.map(sidEl).join('')}`).join('')}</div>`;
    SM.apply(box, gid);
    let pt = -1; const vis = {}; [...box.querySelector('.heb').children].forEach((el) => { if (el.tagName === 'H2') { pt = +el.dataset.pt; vis[pt] = el.classList.contains('sd-off') ? null : []; return; } if (vis[pt] && el.dataset.k !== undefined && !el.classList.contains('sd-off')) vis[pt].push(+el.dataset.k); });
    d.parts.forEach((p, n) => { const v = vis[n]; if (!v || !v.length) { o.parts.add(n); return; } const pc = (g.pc || {})[n]; if (pc) pc.forEach((x, k) => { const e = k + 1 < pc.length ? pc[k + 1][0] : p.p.length; if (!v.some((i) => i >= x[0] && i < e)) o.pcs.add(n + '/' + k); }); });
  } catch (e) { console.warn('siddur off', e); } }
  sidOffC[ok] = o; return o; /*v282ch*/
}
function sidUnits(g, d, off) { // the order ⬅ goes through: every piece (or whole part) that is said today
  const u = []; d.parts.forEach((p, n) => { if (off.parts.has(n)) return; const pc = (g.pc || {})[n]; if (pc) pc.forEach((x, k) => { if (!off.pcs.has(n + '/' + k)) u.push([n, k, x[1], x[2]]); }); else u.push([n, null, p.t, '']); }); return u;
}
const sidT = (yi, en) => (lang === 'en' && en ? en : yi);
async function renderSiddurGroup(gid) {
  if (gid === 'krias') { setHead('📜 קריאת התורה'); view.innerHTML = '<div class="skel"></div>'.repeat(4); try { const m = await sidMod(); if (route[1] === 'krias') await m.krias(view, route[2]); } catch (e) { console.warn('krias', e); view.innerHTML = `<div class="empty">${L("📶 ס'דא נישט קיין אינטערנעט", '📶 No connection')}</div>`; } return; }
  const idx = await sidIdx(); const g = idx.find((x) => x.id === gid); if (!g) { location.replace('#/siddur'); return; }
  setHead(L(g.yi, g.en));
  const rk = route.join('/');
  view.innerHTML = '<div class="skel"></div>'.repeat(5);
  let SM = null; try { SM = await sidMod(); } catch (e) {}
  const ck = SM ? SM.key(gid) : gid;
  if (!sidCache[ck]) { try { sidCache[ck] = await (await fetch(SM ? SM.url(gid) : '/siddur/' + gid + '.json')).json(); } catch (e) { view.innerHTML = `<div class="empty">${L("📶 ס'דא נישט קיין אינטערנעט", '📶 No connection')}</div>`; return; } }
  if (route.join('/') !== rk) return;
  const d = sidCache[ck];
  const src = `<p class="srcnote">${L('סידור מצודה, נוסח ספרד (CC-BY) דורך ספריא', 'Metsudah Siddur, Nusach Sefard (CC-BY) via Sefaria')}</p>`;
  const krt = () => { if (SM && SM.kriasTile && /shachris|taanis|rc|chanuka/.test(gid)) { SM.kriasLine().then((t) => { if (route.join('/') !== rk || !/^(היינט|מארגן אינדערפרי):/.test(t)) return; const top = view.querySelector('.sdtop, .sdl-all'); const x = document.createElement('div'); x.id = 'krtile'; if (top) top.after(x); else view.prepend(x); SM.kriasTile(x); }).catch(() => {}); } };
  // ---- the old long page (everything one after the other) ----
  if (route[2] === 'all' || !d.parts.length) {
    const jump = d.parts.length > 1 ? `<select id="sidjump" aria-label="${L('גייט צו', 'Go to')}">${d.parts.map((p, n) => `<option value="${n}">${esc(p.t)}</option>`).join('')}</select>` : '';
    view.innerHTML = `<button class="sdcrumb" data-sidp="${esc(gid)}">☰ ${L('צוריק צו דער ליסט', 'Back to the list')}</button><button class="sdytt" data-sidyt="${esc(gid)}">🤖 ${L('אידיש טייטש', 'Yiddish')}</button>` + sizeBar(jump) + `<div class="heb">${d.parts.map((p, n) => `<h2 id="sp${n}">${esc(p.t)}</h2>${p.p.map((x, j) => sidEl(x, j)).join('')}`).join('')}</div>` + src; /*v360yt*/
    if (SM) { try { SM.apply(view, gid); } catch (e) { console.warn('siddur marks', e); } } try { const sjp = document.getElementById('sidjump'); if (sjp) [...sjp.options].forEach((op) => { const h = document.getElementById('sp' + op.value); if (h && h.classList.contains('sd-off')) op.remove(); }); } catch (e) {}
    krt(); if (route[3] !== undefined) { const h = document.getElementById('sp' + (+route[3])); if (h) setTimeout(() => h.scrollIntoView({ block: 'start' }), 60); }
    keepAwake(); return;
  }
  const off = sidOff(gid, d, SM, g);
  // ---- the list: every part, its pieces as buttons ----
  if (route[2] === undefined) {
    const card = (p, n) => { const pc = (g.pc || {})[n]; const pcs = pc ? pc.map((x, k) => [x, k]).filter((y) => !off.pcs.has(n + '/' + y[1])) : [];
      return pc && pcs.length > 1 ? `<div class="sdcard"><button class="sdrow sdrow-h" data-sidp="${esc(gid)}/${n}"><b>${esc(p.t)}</b><small>${pcs.length} ${L('שטיקער', 'pieces')}</small><i>›</i></button><div class="sdpcs">${pcs.map((y) => `<button class="sdpc" data-sidp="${esc(gid)}/${n}/${y[1]}"><b>${esc(sidT(y[0][1], y[0][2]))}</b>${lang === 'en' || !y[0][2] ? '' : `<small dir="ltr">${esc(y[0][2])}</small>`}</button>`).join('')}</div></div>`
        : `<button class="sdrow" data-sidp="${esc(gid)}/${n}"><b>${esc(p.t)}</b><i>›</i></button>`; };
    const secs = g.sec || []; let html = ''; const offL = [];
    d.parts.forEach((p, n) => { const sc = secs.find((x) => x[0] === n); if (sc) html += `<div class="sech sdsec">${esc(L(sc[1], sc[2]))}</div>`; if (off.parts.has(n)) { offL.push(n); return; } html += card(p, n); });
    view.innerHTML = `<button class="sdl-all" data-sidp="${esc(gid)}/all">📜 ${L('אלעס אויף איין בלאט — פון אנהייב ביז סוף', 'Everything on one page — start to end')}</button><div class="sdl">${html}</div>` +
      (offL.length ? `<details class="sdoffl"><summary>⛔ ${offL.length} ${L("טיילן זאגט מען נישט היינט — דריקט צו זען", 'parts not said today — tap to see')}</summary>${offL.map((n) => `<button class="sdrow" data-sidp="${esc(gid)}/${n}"><b>${esc(d.parts[n].t)}</b><i>›</i></button>`).join('')}</details>` : '') + src;
    krt(); return;
  }
  // ---- one part, or one piece of it ----
  const n = +route[2]; const p = d.parts[n]; if (!p || !/^\d+$/.test(route[2])) { location.replace('#/siddur/' + gid); return; }
  const pc = (g.pc || {})[n]; let k = route[3] !== undefined && pc ? +route[3] : null; if (k !== null && !(k >= 0 && k < pc.length)) k = null;
  const a = k === null ? 0 : pc[k][0]; const e = k === null ? p.p.length : (k + 1 < pc.length ? pc[k + 1][0] : p.p.length);
  const units = sidUnits(g, d, off); const ui = units.findIndex((u) => u[0] === n && (u[1] === k || (k === null && u[1] === 0)));
  const uHref = (u) => `${gid}/${u[0]}` + (u[1] === null ? '' : '/' + u[1]);
  const nx = ui >= 0 ? units.find((u, j) => j > ui && (k !== null || u[0] !== n)) : units.find((u) => u[0] > n); const pv = ui > 0 ? units[ui - 1] : (ui < 0 ? [...units].reverse().find((u) => u[0] < n) : null);
  const pcT = k !== null ? sidT(pc[k][1], pc[k][2]) : '';
  const nav = `<div class="sdnav">${nx ? `<button class="sdnext" data-sidp="${esc(uHref(nx))}"><small>${L('ווייטער', 'Next')}</small><b>${esc(sidT(nx[2], nx[3]))}</b><i>${L('⬅', '➡')}</i></button>` : ''}${pv ? `<button class="sdprev" data-sidp="${esc(uHref(pv))}"><i>${L('➡', '⬅')}</i><small>${L('פריער', 'Back')}</small><b>${esc(sidT(pv[2], pv[3]))}</b></button>` : ''}${nx ? '' : `<div class="sdend">🏁 ${L('דאס איז דער סוף', 'This is the end')} · ${esc(L(g.yi, g.en))}</div>`}<button class="sdlist" data-sidp="${esc(gid)}">☰ ${L('די גאנצע ליסט', 'The whole list')} · ${esc(L(g.yi, g.en))}</button></div>`;
  view.innerHTML = `<button class="sdcrumb" data-sidp="${esc(gid)}">☰ ${esc(L(g.yi, g.en))} › ${esc(p.t)}</button><button class="sdytt" data-sidyt="${esc(gid)}" data-sidpt="${n}">🤖 ${L('אידיש טייטש', 'Yiddish')}</button>` /*v360yt*/ + (pcT ? `<h3 class="sdpt">${esc(pcT)}${pc ? `<small>${k + 1} ${L('פון', 'of')} ${pc.length}</small>` : ''}</h3>` : '') +
    (k === null && pc ? `<div class="sdpcs sdpcs-in">${pc.map((x, j) => `<button class="sdpc" data-sidp="${esc(gid)}/${n}/${j}"><b>${esc(sidT(x[1], x[2]))}</b></button>`).join('')}</div>` : '') +
    `<div class="heb"><h2 id="sp0"${k !== null ? ' class="sdh2"' : ''}>${esc(p.t)}</h2>${p.p.slice(a, e).map((x, j) => sidEl(x, a + j)).join('')}</div>` + nav + src;
  if (SM) { try { SM.apply(view, gid); } catch (er) { console.warn('siddur marks', er); } }
  const heb = view.querySelector('.heb'); const shown = [...heb.children].filter((el) => el.tagName !== 'H2' && el.offsetParent !== null && el.textContent.trim());
  if (!shown.length) heb.insertAdjacentHTML('beforeend', `<div class="sdnot">⛔ ${L('דאס זאגט מען נישט היינט.', 'This is not said today.')}<button class="sdshow">${L('ווייזט סיי ווי', 'Show it anyway')}</button></div>`);
  if (k === null && /שיר של יום/.test(p.t) === false) krt();
  keepAwake();
}
// v360yt: 🤖 taytsh on the siddur (the user Dec 3 9 AM: a taytsh option for the siddur and all tefillos) — the static /yt files the Action fills first, then the worker translates what is missing once and keeps it
async function sidYtRun(heb, gid, partOne) {
  let part = partOne; const jobs = [];
  [...heb.children].forEach((el) => {
    if (el.tagName === 'H2') { if (partOne == null) { const m = /^sp(\d+)$/.exec(el.id); if (m) part = +m[1]; } return; } // v360fix: on the one-part page the h2 is always sp0
    if (el.dataset.k === undefined || part == null || part < 0 || (el.classList.contains('sd-off') && !heb.classList.contains('sdall'))) return; /*v394*/
    const t = (el.textContent || '').replace(/[\u0591-\u05C7]/g, '').replace(/\s+/g, ' ').trim();
    if (t.length < 3 || !/[\u0590-\u05FF]/.test(t)) return;
    jobs.push({ el, key: 'sid.' + gid + '.' + part + '.' + el.dataset.k, t });
  });
  if (!jobs.length) return;
  jobs.forEach((j) => { const d = document.createElement('div'); d.className = 'sidyt'; d.textContent = '⏳ …'; j.el.after(d); j.d = d; });
  const nt = document.createElement('div'); nt.className = 'sidyt sidyt-note'; nt.textContent = L('🤖 געטייטשט מיט קאמפיוטער — נישט קיין הסכמה.', '🤖 Machine translation — not reviewed.');
  const miss = [];
  await Promise.all(jobs.map((j) => fetch('/yt/' + encodeURIComponent(j.key) + '.json').then((r) => (r.ok ? r.json() : null)).then((a) => {
    if (a && a.st === 'done' && a.segs && a.segs[0] && a.segs[0].p) j.d.textContent = a.segs[0].p; else miss.push(j);
  }).catch(() => miss.push(j))));
  for (let i = 0; i < miss.length; i += 24) { // the worker takes up to 24 at a time
    const chunk = miss.slice(i, i + 24);
    try {
      const r = await fetch('https://shtetele-ask.sechel-ai.workers.dev/yt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: 'sid.' + gid + '.' + (partOne != null ? partOne : 'all') + '.' + i, src: chunk.map((j) => j.t) }) });
      const a = await r.json();
      if (a && a.st === 'done' && a.segs) { a.segs.forEach((sg) => { if (sg && chunk[sg.it]) chunk[sg.it].d.textContent = sg.p; }); chunk.forEach((j, k2) => { if (!a.segs.some((sg) => sg && sg.it === k2)) j.d.textContent = L('דער טייטש איז נאך נישט גרייט. פרובירט שפעטער.', 'The translation is not ready yet. Try later.'); }); }
      else chunk.forEach((j) => { j.d.textContent = L('דער טייטש איז נאך נישט גרייט. פרובירט שפעטער.', 'The translation is not ready yet. Try later.'); });
    } catch (e) { chunk.forEach((j) => { j.d.textContent = L('דער טייטש איז נאך נישט גרייט. פרובירט שפעטער.', 'The translation is not ready yet. Try later.'); }); }
  }
  heb.appendChild(nt);
}
document.addEventListener('click', (e) => { // v360yt
  const b = e.target.closest('[data-sidyt]'); if (!b) return;
  const heb = (b.closest('#view') || document).querySelector('.heb'); if (!heb) return;
  if (heb._sidyt) { heb._sidyt = 0; b.classList.remove('on'); heb.querySelectorAll('.sidyt').forEach((x) => x.remove()); return; }
  heb._sidyt = 1; b.classList.add('on');
  sidYtRun(heb, b.dataset.sidyt, b.dataset.sidpt !== undefined ? +b.dataset.sidpt : null).catch(() => {});
});
view.addEventListener('click', (e) => { const b = e.target.closest('.sdshow'); if (b) { const h = b.closest('.heb'); if (h) h.classList.add('sdall'); b.parentNode.remove(); } });
document.addEventListener('change', (e) => { if (e.target.id === 'sidjump') { const el = document.getElementById('sp' + e.target.value); if (el) el.scrollIntoView({ behavior: 'smooth' }); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && route[0] === 'siddur' && route[1]) keepAwake(); });

// ---------- שיעורים: the Chok-style page — the Chok, the Gemara (Daf Yomi) and the user's speakers; one clear shiur each ----------
const SPK = [['bid', "ר' אלימלך בידערמאן", "R' Elimelech Biderman", ['kmbid'], '🕯️']]; // speakers the user confirmed (more get added here when he sends them)
let dafData = store.get('daf2', null); let shQ = '';
async function loadDaf(force) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  if (!force && dafData && dafData.date === today) return dafData;
  // v392: today's daf comes from Hebcal (the old static /api/daf answer was one frozen day)
  try { const t = await dafToday(); if (t) { const ref = t.en.replace('Berachot', 'Berakhot').replace(/^Baba /, 'Bava ').replace('Gitin', 'Gittin').replace('Bechorot', 'Bekhorot').replace('Arachin', 'Arakhin').replace(/Rosh Hashana\b/, 'Rosh Hashanah').replace('Nidah', 'Niddah'); const he = t.he.replace(' דף ', ' '); const url = ref.replace(/ (\d+)$/, '.$1'); dafData = { ref, he, url, date: today }; store.set('daf2', { ref, he, url, date: '' + today, a: null }); } } catch (e) {}
  return dafData;
}
// the Gemara: ONE speaker (GEMARA_SHIUR in _worker.js) — today: R' Avrohom Shlomo Yavo zt"l, his shiur on every daf (Kol Halashon)
const gemCache = {}; let gemList = null; let gemPick = null;
const GEMK = { full: ['גאנצער דף', 'Full daf'], amud: ['עמוד', 'Amud'], amud_summary: ['קורצע חזרה', 'Short review'], short: ['קורץ', 'Short'], full2011: ['גאנצער דף (תשע"ב)', 'Full daf (2011)'], video: ['ווידעא', 'Video'] };
async function loadGem(ref) { if (!ref) return []; if (!gemCache[ref]) { try { const j = await (await fetch('/api/gemara?ref=' + encodeURIComponent(ref))).json(); gemCache[ref] = j.items || []; } catch (e) { return []; } } return gemCache[ref]; }
function gemRows(ref, he) { return (gemCache[ref] || []).map((x) => ({ ...x, t: (he || '') + ' — ' + L(GEMK[x.k] ? GEMK[x.k][0] : '', GEMK[x.k] ? GEMK[x.k][1] : '') + (x.amud ? ' ' + (x.amud === 'a' ? 'ע״א' : 'ע״ב') : ''), T: (he || '') + ' — ' + L(GEMK[x.k] ? GEMK[x.k][0] : '', GEMK[x.k] ? GEMK[x.k][1] : '') + (x.amud ? ' ' + (x.amud === 'a' ? 'ע״א' : 'ע״ב') : ''), im: '', nd: 1 })); }
function dafShiur(d) { // today's main shiur (the full daf) from the Gemara speaker, once loaded
  if (!d || !d.url) return null; const r = gemRows(d.url, d.he); if (!r.length) { loadGem(d.url).then((x) => { if (x.length && route[0] === 'c' && route[1] === 'torah' && !route[2]) renderShiurim(); }); return null; }
  return r.find((x) => x.k === 'full') || r[0];
}
const dafRow = (x) => x ? { ...x, T: x.T + ' · ' + srcName('gemara') } : null;
function shCard(ic, h, sub, row, btn) {
  return `<div class="shcard"><div class="shh"><span class="shic">${ic}</span><span><b>${h}</b>${sub ? `<small>${sub}</small>` : ''}</span></div>${row}${btn || ''}</div>`;
}
// v391: R' Eli Stefansky's Daf Yomi shiur (Mercaz Daf Yomi on YouTube) — data/stefansky.json, filled by scripts/stefansky.py
let stf = null;
async function loadStf() { if (!stf) { try { stf = await (await fetch('/data/stefansky.json')).json(); } catch (e) {} } return stf; }
function stfBtns(ref, he) {
  const v = stf && stf[String(ref || '').replace(/ /g, '_')]; if (!v) return '';
  const all = [['he', 'דער שיעור (לשון קודש)', 'Full shiur (Hebrew)'], ['en', 'דער שיעור (ענגליש)', 'Full shiur (English)'], ['rhe', 'קורצע חזרה (לשון קודש)', 'Short review (Hebrew)'], ['ren', 'קורצע חזרה (ענגליש)', 'Short review (English)']];
  if (lang === 'en') all.sort((a, b) => /en$/.test(b[0]) - /en$/.test(a[0]));
  return all.filter((x) => v[x[0]]).map((x) => `<button class="shgo" style="margin:0 0 8px" data-stf="${esc(v[x[0]])}" data-stft="${esc((he || String(ref).replace(/[._]/g, ' ')) + ' · ' + L("ר' אלי סטפנסקי", "R' Eli Stefansky"))}">▶ ${L(x[1], x[2])}</button>`).join('');
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-stf]'); if (b) playVideo({ v: b.dataset.stf, t: b.dataset.stft, T: b.dataset.stft }); });
async function renderShiurim() {
  setHead(L('שיעורים', 'Shiurim'));
  if (!data.torah || !zshab || !dafData || !stf) {
    if (!$('#shbody')) view.innerHTML = '<div class="skel"></div>'.repeat(5);
    await Promise.all([getApi('torah'), zshab ? 0 : loadZmanim(), dafData ? 0 : loadDaf(), loadStf()]);
    if (route[0] !== 'c' || route[1] !== 'torah' || route[2]) return;
  }
  const tor = (data.torah && data.torah.items) || [];
  const rows = []; const add = (i) => { rows.push(i); return rowHTML(i, rows.length - 1); };
  const td = chokToday();
  const chok = tor.filter((i) => i.s === 'lebovits' || i.s === 'chokpod').find((i) => { const m = chokTitle(i.t); return td && m && m.p === parshaIdx(td.en) && m.d === Math.min(td.d, 5); }) || tor.find((i) => i.s === 'lebovits');
  const ds = null; /*ndy*/
  let body = '';
  if (shQ.trim()) {
    const all = qFilter(tor.filter((i) => i.s === 'lebovits' || i.s === 'gemara' || SPK.some((s) => s[3].includes(i.s))).map((i) => ({ ...i, T: title(i) || i.t })), shQ);
    body = all.length ? `<div class="items">${all.slice(0, 60).map(add).join('')}</div>` : `<div class="empty">${L('גארנישט געפונען.', 'Nothing found.')}</div>`;
  } else {
    body = shCard('📜', L('חק לישראל', "Chok L'Yisroel"), td ? (lang === 'en' ? 'Parshas ' + td.en : 'פרשת ' + td.he) + ' · ' + L(CHOKDAYS[td.d], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Thu night', 'Fri'][td.d]) + ' · ' + L("ר' יואל לעבאוויטש", "R' Yoel Lebovits") : '',
        chok ? `<div class="items">${add({ ...chok, T: title(chok) || chok.t })}</div>` : '', `<button class="shgo" data-box="chok">📜 ${L('לערנט דעם היינטיגן חק — טעקסט', "Learn today's Chok — text")} ›</button>`) +
      (stfBtns(dafData && dafData.url, dafData && dafData.he) ? shCard('🎬', L("ר' אלי סטפנסקי", "R' Eli Stefansky"), L('דף היומי', 'Daf Yomi') + ' · ' + esc((dafData && dafData.he) || ''), '', stfBtns(dafData.url, dafData.he)) : '') +
      shCard('📚', L('גמרא', 'Gemara'), L("ר' אברהם שלמה יאווא זצ״ל — א שיעור אויף יעדן דף", "R' A. S. Yavo zt\"l — a shiur on every daf"), '', `<button class="shgo" data-box="daf">📖 ${L('קלייבט א מסכת און א דף', 'Pick a masechta and a daf')} ›</button>`) + /*ndy*/
      SPK.map((s) => { const its = tor.filter((i) => s[3].includes(i.s)); const l = its[0]; return shCard(s[4], L(s[1], s[2]), l ? esc(ago(l.d)) : '', l ? `<div class="items">${add({ ...l, T: title(l) || l.t })}</div>` : `<div class="empty">${L('לאדט…', 'Loading…')}</div>`, its.length > 1 ? `<button class="shgo" data-spk="${s[0]}">🎧 ${L('אלע שיעורים', 'All shiurim')} (${its.length}) ›</button>` : ''); }).join('');
  }
  cur = rows;
  if ($('#shq') && document.activeElement === $('#shq')) { $('#shbody').innerHTML = body; return; }
  view.innerHTML = searchBox('shq', L('זוכט א שיעור… (פרשה, דף, נאמען)', 'Search a shiur… (parsha, daf, name)'), shQ) + `<div id="shbody">${body}</div>`;
  $('#shq').addEventListener('input', (e) => { shQ = e.target.value; renderShiurim(); });
}
async function renderSpeaker(id) {
  const s = SPK.find((x) => x[0] === id); if (!s) { location.replace('#/c/torah'); return; }
  setHead(L(s[1], s[2]));
  if (!data.torah) { view.innerHTML = '<div class="skel"></div>'.repeat(5); await getApi('torah'); if (route[2] !== id) return; }
  const its = (data.torah.items || []).filter((i) => s[3].includes(i.s)).map((i) => ({ ...i, T: title(i) || i.t }));
  cur = its;
  view.innerHTML = `<div class="items">${its.map(rowHTML).join('')}</div>`;
}
view.addEventListener('click', (e) => { if (route[0] !== 'c' || route[1] !== 'torah') return; const b = e.target.closest('[data-spk]'); if (b) go('c/torah/' + b.dataset.spk); });

// ---------- Gemara: pick a masechta and a daf — the Kol Halashon shiur, צורת הדף, טייטש and the Gemara text (ndy, the user Nov 10 2:59 PM: no "today's Daf Yomi") ----------
const gem0 = () => ({ ref: 'Berakhot.2', he: 'ברכות ' + hebNum(2) }); /*ndy*/
const gemText = {}; /*ndy*/
const gemClean = (h) => { h = String(h || '').replace(/<br\s*\/?>/gi, '<br>').replace(/<\/(p|div)>/gi, '</p>').replace(/<(p|div)(\s[^>]*)?>/gi, '<p>'); h = h.replace(/<(?!\/?(p|br|b|small|i|strong)\b)[^>]*>/gi, ''); h = h.replace(/<(p|b|small|i|strong)\s[^>]*>/gi, '<$1>'); return h.replace(/(<p>\s*<\/p>)+/g, '').trim(); }; /*ndy*/
async function loadGemText(ref) { // the daf by ref from our server (Sefaria, William Davidson); straight from Sefaria if the server can't
  if (gemText[ref]) return gemText[ref];
  const ok = (j) => j && ((j.a && j.a.length) || (j.b && j.b.length));
  try { const j = await (await fetch('/api/daf?ref=' + encodeURIComponent(ref))).json(); if (ok(j) && j.url === ref) gemText[ref] = j; } catch (e) {}
  if (!gemText[ref]) { try { const fl = (x) => (Array.isArray(x) ? x.flatMap(fl) : [x]); const am = async (s) => { try { const t = await (await fetch('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(ref + s))).json(); const v = (t.versions || [])[0]; return v ? fl(v.text).map((x) => gemClean(String(x))).filter(Boolean) : []; } catch (e) { return []; } }; const [a, b] = await Promise.all([am('a'), am('b')]); const j = { ref, url: ref, a, b }; if (ok(j)) gemText[ref] = j; } catch (e) {} }
  return gemText[ref] || null;
}
async function renderDaf() { /*ndy*/
  setHead(L('גמרא', 'Gemara'));
  if (!gemPick) { const g = store.get('gempick', null); gemPick = g && g.ref ? g : gem0(); }
  const pick = gemPick;
  if (!gemText[pick.ref]) view.innerHTML = '<div class="skel"></div>'.repeat(5);
  if (!gemList) { try { const j = await (await fetch('/api/gemara?list=1')).json(); gemList = (j && j.list) || null; } catch (e) { gemList = null; } }
  const [d] = await Promise.all([loadGemText(pick.ref), loadGem(pick.ref), loadStf()]);
  if (route[0] !== 'daf' || gemPick !== pick) return;
  const rows = gemRows(pick.ref, pick.he); cur = rows;
  const spk = srcLive('gemara') ? srcName('gemara') : '';
  const gm = gemList && gemList.length ? (gemList.find((m) => pick.ref.startsWith(m.en + '.')) || gemList[0]) : null;
  const masSel = gm ? `<div class="gempick"><select id="gemmas" aria-label="${L('מסכת', 'Masechta')}">${gemList.map((m) => `<option value="${esc(m.en)}"${m === gm ? ' selected' : ''}>${esc(lang === 'en' ? m.en : m.he)}</option>`).join('')}</select><select id="gemdaf" aria-label="${L('דף', 'Daf')}">${gm.dapim.map((n) => `<option value="${n}"${pick.ref === gm.en + '.' + n ? ' selected' : ''}>${L('דף ', 'Daf ')}${lang === 'en' ? n : hebNum(n)}</option>`).join('')}</select></div>` : '';
  const amud = (arr, n) => arr && arr.length ? `<h2>${esc(pick.he)} ${n}</h2>${arr.map((x) => `<div>${x}</div>`).join('')}` : '';
  view.innerHTML = `<div class="card" style="text-align:center"><b style="font-size:1.25rem">${L('מסכת ', 'Maseches ')}${esc(lang === 'en' ? String(pick.ref).replace('.', ' ') : pick.he)}</b><br><small>${L('קלייבט א מסכת און א דף', 'Pick a masechta and a daf')}</small></div>
    ${masSel}
    ${spk ? `<div class="sech">🎧 ${esc(spk)} — ${esc(pick.he)}</div>${rows.length ? `<div class="items">${rows.map(rowHTML).join('')}</div>` : `<div class="empty">${L('אויף דעם דף איז נישטא קיין שיעור.', 'No shiur on this daf.')}</div>`}` : ''}
    ${stfBtns(pick.ref, pick.he) ? `<div class="sech">🎬 ${L("ר' אלי סטפנסקי — דף היומי שיעור", "R' Eli Stefansky — Daf Yomi shiur")}</div>${stfBtns(pick.ref, pick.he)}` : ''}
    ${tzBlock(pick)}
    ${dafPV() !== 't' ? '' : sizeBar('')}
    <div class="heb gem"${dafPV() !== 't' ? ' style="display:none"' : ''}>${d ? amud(d.a, 'ע״א') + amud(d.b, 'ע״ב') : `<div class="empty">${L('📶 קען נישט לאדן דעם דף יעצט. פרובירט נאכאמאל.', '📶 Could not load the daf right now. Try again.')}</div>`}</div>
    <p class="srcnote">${L('גמרא טעקסט: ספריא (William Davidson, מנוקד).', 'Gemara text: Sefaria (William Davidson, vocalized).')}${spk ? ' ' + L('שיעור: ', 'Shiur: ') + esc(spk) + L(' (קול הלשון)', '') : ''}</p>`;
  if (dafPV() !== 't') tzMount();
  keepAwake();
}


// v5: English mode — English maggidei shiur on the same daf (R' the user Stefansky; R' Sruly Bornstein as backup)
let enDaf = null; const TZN = {"Berakhot": "Berachos", "Shabbat": "Shabbos", "Eruvin": "Eruvin", "Pesachim": "Pesachim", "Shekalim": "Shekalim", "Yoma": "Yoma", "Sukkah": "Sukah", "Beitzah": "Beitzah", "Rosh Hashanah": "Rosh Hashanah", "Taanit": "Ta'anis", "Megillah": "Megilah", "Moed Katan": "Moed Katan", "Chagigah": "Chagigah", "Yevamot": "Yevamos", "Ketubot": "Kesuvos", "Nedarim": "Nedarim", "Nazir": "Nazir", "Sotah": "Sotah", "Gittin": "Gitin", "Kiddushin": "Kidushin", "Bava Kamma": "Bava Kama", "Bava Metzia": "Bava Metzia", "Bava Batra": "Bava Basra", "Sanhedrin": "Sanhedrin", "Makkot": "Makos", "Shevuot": "Shevuos", "Avodah Zarah": "Avodah Zarah", "Horayot": "Horayos", "Zevachim": "Zevachim", "Menachot": "Menachos", "Chullin": "Chulin", "Bekhorot": "Bechoros", "Arakhin": "Erchin", "Temurah": "Temurah", "Keritot": "Kerisus", "Meilah": "Me'ilah etc", "Kinnim": "Me'ilah etc", "Tamid": "Me'ilah etc", "Middot": "Me'ilah etc", "Niddah": "Nidah"};
function enDafRows(pick) {
  const m = String(pick.ref || '').match(/^(.+)\.(\d+)$/); if (!m) return '';
  const nm = (TZN[m[1]] || m[1]).replace(/'/g, '').toLowerCase().split(' ')[0]; const dn = +m[2];
  const hit = (enDaf || []).filter((i) => { const t = String(i.t || '').toLowerCase().replace(/'/g, ''); return t.includes(nm) && new RegExp('\\b' + dn + '\\b').test(t); });
  const rows = (hit.length ? hit : (enDaf || []).slice(0, 4)).map((i) => ({ ...i, T: i.t }));
  const base = cur.length; cur = cur.concat(rows);
  return `<div class="sech">🎧 English shiur${hit.length ? '' : ' (latest)'}</div><div class="items">${rows.map((r, n) => rowHTML(r, base + n)).join('') || '<div class="skel"></div>'}</div>`;
}
// v5: tzuras hadaf — the real Vilna page (Gemara, Rashi, Tosfos) for the daf being learned; zoom with − / + (pinch is locked app-wide)
let tzAmud = 'a'; let tzZoom = 100;
function tzBlock(pick) {
  // v241 (the user Nov 8 3:56 PM "put it in one box"): the daf's text and its tzuras hadaf share one switch; the page is zoomable right here
  const m = String(pick.ref || '').match(/^(.+)\.(\d+)$/); if (!m) return '';
  // v244 (the user Nov 8 5:36 PM): three views — גמרא / צורת הדף (typed) / אידיש טייטש
  const v = dafPV(), B = (k, ic, y, e) => `<button class="sf-pvb${v === k ? ' on' : ''}" data-dpv="${k}"><span class="ic">${ic}</span>${L(y, e)}</button>`;
  return `<div class="sf-pv sf-pv3">${B('t', '📖', 'גמרא', 'Gemara')}${B('p', '📜', 'צורת הדף', 'Page view')}${window.TypedDaf ? B('y', '🗣', 'אידיש טייטש', 'Yiddish') : ''}</div>` +
    (v !== 't' ? `<div class="tzbar"><button class="pbtn" data-tza="a" aria-pressed="${tzAmud === 'a'}">ע״א</button><button class="pbtn" data-tza="b" aria-pressed="${tzAmud === 'b'}">ע״ב</button></div><div id="${v === 'y' ? 'ytinline' : 'tzinline'}" data-m="${esc(m[1])}" data-d="${m[2]}"></div>` : '');
}
function dafPV() { const v = store.get('sefpv', 't'); return v === 'p' || (v === 'y' && window.TypedDaf) ? v : 't'; }
function tzMount() {
  const b = $('#tzinline'); if (b && window.GemaraDaf && window.GemaraDaf.inline) window.GemaraDaf.inline(b, b.dataset.m, +b.dataset.d, tzAmud);
  const y = $('#ytinline'); if (y && window.TypedDaf) window.TypedDaf.taytsh(y, y.dataset.m, +y.dataset.d, tzAmud);
}
// v124 (the user 9:20 "the whole Shas, every blatt"): full-screen Vilna page reader for every amud — #/shas/<Masechta>/<daf><a|b>
let gdvH = null; let gdvQuiet = false;
function gdvClose() { if (gdvH) { gdvQuiet = true; try { gdvH.close(); } catch (e) {} gdvH = null; gdvQuiet = false; } }
window.gdvClose = gdvClose;
function renderShas() {
  setHead(L('צורת הדף', 'Tzuras hadaf'));
  view.innerHTML = '<div class="empty" style="padding:40px 10px">' + L('צורת הדף', 'Tzuras hadaf') + '</div>';
  if (!window.GemaraDaf) { setTimeout(() => { if (route[0] === 'shas') renderShas(); }, 300); return; }
  let m = route[1], d = 0, a = 'a'; const mm = /^(\d+)([ab])?$/.exec(route[2] || '');
  if (mm) { d = +mm[1]; a = mm[2] || 'a'; }
  if (!m) { const p = store.get('gdvpos', null); if (p && p.m) { m = p.m; d = p.daf; a = p.amud; } else { m = 'Berakhot'; d = 2; a = 'a'; } }
  if (!d) d = 2;
  // v241: the old separate page reader now opens the one Gemara screen (text + tzuras hadaf), on the page view
  if (window.GemaraDaf.inRange(m, d, a)) { store.set('sefpv', 'p'); location.replace('#/sf/' + encodeURIComponent(m + ' ' + d + a)); return; }
  gdvClose();
  gdvH = window.GemaraDaf.open(m, d, a, {
    history: false,
    onChange: (p) => { store.set('gdvpos', p); try { if (route[0] === 'shas') history.replaceState(history.state, '', '#/shas/' + encodeURIComponent(p.m) + '/' + p.daf + p.amud); } catch (e) {} },
    onClose: () => { gdvH = null; if (!gdvQuiet && location.hash.indexOf('#/shas') === 0) { if (navs > 0) { navs--; history.back(); } else location.hash = '#/sef'; } },
  });
}
window.addEventListener('hashchange', () => { if (location.hash.indexOf('#/shas') !== 0) gdvClose(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-shas]'); if (!b) return; go('shas/' + b.dataset.shas.split('/').map(encodeURIComponent).join('/')); });
document.addEventListener('click', (e) => {
  if (route[0] !== 'daf') return;
  const pv = e.target.closest('[data-dpv]'); if (pv) { store.set('sefpv', /^[py]$/.test(pv.dataset.dpv) ? pv.dataset.dpv : 't'); renderDaf(); return; }
  const a = e.target.closest('[data-tza]'); if (a) { tzAmud = a.dataset.tza; renderDaf(); return; }
  if (e.target.id === 'tzimg') { const q = /[?&]m=([^&]+)&d=(\d+)&a=([ab])/.exec(e.target.getAttribute('src') || ''); if (q) { go('shas/' + q[1] + '/' + q[2] + q[3]); return; } }
  const z = e.target.closest('[data-tzz]'); if (z) { tzZoom = Math.max(100, Math.min(400, tzZoom + 50 * +z.dataset.tzz)); const im = $('#tzimg'); if (im) { im.style.width = tzZoom + '%'; } const b = z.parentNode.querySelector('b'); if (b) b.textContent = tzZoom + '%'; }
});

// v5: Mizrach — which way to daven: great-circle bearing to Har Habayis, rotated by the phone's compass
const KOSEL = [31.7767, 35.2345];
function bearingTo(lat, lon) { const r = Math.PI / 180; const p1 = lat * r; const p2 = KOSEL[0] * r; const dl = (KOSEL[1] - lon) * r; const y = Math.sin(dl) * Math.cos(p2); const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl); return (Math.atan2(y, x) / r + 360) % 360; }
let mzHead = null; let mzAcc = null; let mzOn = false;
function mzOrient(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number') { h = e.webkitCompassHeading; mzAcc = e.webkitCompassAccuracy; }
  else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
  if (h === null) return; mzHead = h; mzDraw();
}
function mzDraw() {
  if (route[0] !== 'mizrach') return;
  const P = ZP(); const b = bearingTo(P.lat, P.lon);
  const ar = $('#mzarrow'); const tx = $('#mztx'); if (!ar || !tx) return;
  if (mzHead === null) { ar.style.transform = `rotate(${b}deg)`; tx.innerHTML = L(`דרייט אייך <b>${Math.round(b)}°</b> פון נארד (צפון)`, `Turn to <b>${Math.round(b)}°</b> from north`); $('#mzdial').classList.add('nocomp'); return; }
  const rel = (b - mzHead + 360) % 360; ar.style.transform = `rotate(${rel}deg)`; $('#mzdial').classList.remove('nocomp');
  const ok = rel < 8 || rel > 352;
  $('#mzdial').classList.toggle('ok', ok);
  tx.innerHTML = ok ? L('✓ דאס איז מזרח — אהער צו ירושלים', '✓ You are facing Yerushalayim') : L(`דרייט אייך ${rel <= 180 ? 'רעכטס' : 'לינקס'} <b>${Math.round(rel <= 180 ? rel : 360 - rel)}°</b>`, `Turn ${rel <= 180 ? 'right' : 'left'} <b>${Math.round(rel <= 180 ? rel : 360 - rel)}°</b>`);
  const cal = $('#mzcal'); if (cal) cal.hidden = !(mzAcc && mzAcc > 25);
}
async function mzStart() {
  try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') return; } } catch (e) {}
  if (mzOn) return; mzOn = true;
  if ('ondeviceorientationabsolute' in window) addEventListener('deviceorientationabsolute', mzOrient); else addEventListener('deviceorientation', mzOrient);
  setTimeout(() => { if (mzHead === null) mzDraw(); }, 1500);
}
function renderMizrach() {
  setHead(L('מזרח', 'Mizrach'));
  const P = ZP(); const b = bearingTo(P.lat, P.lon);
  view.innerHTML = `<div class="mz card">
    <div class="mzplace">📍 ${esc(L(P.n, P.e))} <button class="pbtn" data-box="place">${L('טוישן', 'Change')}</button></div>
    <div id="mzdial" class="mzdial"><span class="mzn">N</span><div id="mzarrow" class="mzarrow" style="transform:rotate(${b}deg)"><i>▲</i><small>ירושלים</small></div></div>
    <div id="mztx" class="mztx">${L(`דרייט אייך <b>${Math.round(b)}°</b> פון נארד (צפון)`, `Turn to <b>${Math.round(b)}°</b> from north`)}</div>
    <button class="hearall" id="mzgo">🧭 ${L('ניצט דעם קאמפאס פונעם טעלעפאן', "Use the phone's compass")}</button>
    <p id="mzcal" class="note" hidden>${L('דער קאמפאס איז נישט אקוראט — דרייט דעם טעלעפאן אין די לופט ווי אן "8" עטליכע מאל.', 'The compass is not accurate — wave the phone in a figure 8 a few times.')}</p>
    <p class="note">${L('אכטונג: מעטאל, מאגנעטן און עלעקטרישע זאכן לעבן דעם טעלעפאן קענען פארדרייען דעם קאמפאס. ווען מען ווייסט נישט — פרעגט דעם גבאי.', 'Note: metal, magnets and electronics near the phone can throw the compass off.')}</p>
    <p class="srcnote">${L('ריכטונג צום הר הבית לויט דעם גרויסן קרייז (great circle).', 'Direction to Har Habayis along the great circle.')}</p></div>`;
  mzDraw();
}
document.addEventListener('click', (e) => { if (e.target.closest('#mzgo')) { mzStart(); keepAwake(); } });
function hebNum(n) { const o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט']; const t = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ']; const h = ['', 'ק', 'ר', 'ש', 'ת']; let s = h[Math.floor(n / 100)] || ''; const r = n % 100; if (r === 15) s += 'טו'; else if (r === 16) s += 'טז'; else s += t[Math.floor(r / 10)] + o[r % 10]; return s; }
document.addEventListener('change', (e) => {
  if (route[0] !== 'daf' || !gemList) return;
  if (e.target.id === 'gemmas') { const m = gemList.find((x) => x.en === e.target.value); if (m) { gemPick = { ref: m.en + '.' + m.dapim[0], he: m.he + ' ' + hebNum(m.dapim[0]) }; store.set('gempick', gemPick); renderDaf(); /*ndy*/ } }
  if (e.target.id === 'gemdaf') { const m = gemList.find((x) => x.en === $('#gemmas').value); if (m) { gemPick = { ref: m.en + '.' + e.target.value, he: m.he + ' ' + hebNum(+e.target.value) }; store.set('gempick', gemPick); renderDaf(); /*ndy*/ } }
});
document.addEventListener('click', (e) => { if (route[0] === 'daf' && e.target.closest('#gemtoday')) { gemPick = null; renderDaf(); } });
view.addEventListener('click', (e) => { if (route[0] !== 'daf') return; const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]); });

// ---------- Chok L'Yisroel: the day's text (Sefaria's public "חק לישראל" sheets) + R' Yoel Lebovits' shiur ----------
const CHOKDAYS = ['יום א׳', 'יום ב׳', 'יום ג׳', 'יום ד׳', 'יום ה׳', 'ליל ו׳', 'יום ו׳'];
function chokToday() {
  const par = (zshab || []).find((i) => i.category === 'parashat'); if (!par) return null;
  const now = new Date(); const dow = now.getDay(); const t = zt();
  let d = dow <= 4 ? dow : 6;
  if (dow === 4 && t && t.tzeit85deg && Date.now() > Date.parse(t.tzeit85deg)) d = 5; // Thursday night = ליל שישי
  return { en: par.title.replace(/^Parashat\s+/, ''), he: (par.hebrew || '').replace(/^פרשת\s+/, ''), d };
}
let chokSel = null; const chokCache = {};
async function renderChok() {
  if (!data.torah) getApi('torah').then(() => { if (route[0] === 'chok') renderChok(); });
  setHead(L('חק לישראל', "Chok L'Yisroel"));
  if (!zshab) await loadZmanim();
  const td = chokToday();
  const sel = chokSel || (td ? { p: td.en, d: td.d } : { i: 4, d: 0 });
  const key = (sel.i !== undefined ? 'i=' + sel.i : 'p=' + encodeURIComponent(sel.p)) + '&d=' + sel.d;
  view.innerHTML = '<div class="skel"></div>'.repeat(5);
  if (!chokCache[key]) { try { chokCache[key] = await (await fetch('/api/chok?' + key)).json(); } catch (e) { chokCache[key] = { error: 'net' }; } }
  if (route[0] !== 'chok') return;
  const c = chokCache[key];
  if (c.error) { view.innerHTML = `<div class="empty">${L('📶 קען נישט לאדן דעם חק יעצט. פרובירט נאכאמאל.', '📶 Could not load the Chok right now. Try again.')}</div>`; return; }
  const psel = `<select id="chokp" aria-label="${L('פרשה', 'Parsha')}">${PARSHIOS.map((p, n) => `<option value="${n}"${n === c.i ? ' selected' : ''}>${L('פרשת ', 'Parshas ') + p[0]}</option>`).join('')}</select>`;
  const days = `<div class="chokdays">${CHOKDAYS.map((x, n) => `<button class="sub" data-chokd="${n}" aria-pressed="${n === c.d}">${x}</button>`).join('')}</div>`;
  // the matching audio/video shiur (R' Yoel Lebovits), when it is in the shiurim list
  const tor = (data.torah && data.torah.items) || [];
  const shiurim = tor.filter((i) => i.s === 'lebovits' || i.s === 'chokpod'); // v144: + his podcast feed (YouTube RSS is dead) // ONE shiur a day, only from R' Yoel Lebovits' own Chok channel
  const match = shiurim.find((i) => { const m = chokTitle(i.t); return m && m.p === c.i && m.d === Math.min(c.d, 5); });
  const sh = (match ? [match] : (sel === chokSel ? [] : shiurim.slice(0, 1))).map((i) => ({ ...i, T: title(i) || i.t }));
  cur = sh;
  view.innerHTML = `<div class="card" style="text-align:center"><b style="font-size:1.2rem">${L('פרשת ', 'Parshas ') + esc(c.ph)} · ${esc(c.dh)}</b>${td && (c.i !== parshaIdx(td.en) || c.d !== td.d) ? `<br><button class="sub" id="choktoday" style="margin-top:8px">${L('↩ צוריק צו היינט', '↩ Back to today')}</button>` : ''}</div>
    ${days}${sizeBar(psel)}
    ${sh.length ? `<div class="sech">🎧 ${L("דער שיעור אויפ'ן חק — ר' יואל לעבאוויטש", "The shiur on the Chok — R' Yoel Lebovits")}</div><div class="items">${sh.map(rowHTML).join('')}</div>` : (data.torah ? '' : '<div class="skel"></div>')}
    <div class="heb">${c.sec.map((s) => `${s.h ? `<h2>${esc(s.h)}</h2>` : ''}${s.p.map((p) => (p.r ? `<span class="ref">${esc(p.r)}</span>` : '') + `<div>${p.x}</div>`).join('')}`).join('')}</div>
    <p class="srcnote">${L('טעקסט: "חק לישראל" אויף ספריא', 'Text: "Chok LeYisrael" collection on Sefaria')} (sefaria.org/sheets/${c.sheet})</p>`;
  keepAwake();
}
view.addEventListener('click', (e) => {
  if (route[0] !== 'chok') return;
  const d = e.target.closest('[data-chokd]'); if (d) { chokSel = { i: curChok().i, d: +d.dataset.chokd }; renderChok(); return; }
  if (e.target.closest('#choktoday')) { chokSel = null; renderChok(); return; }
  const o = e.target.closest('[data-open]'); if (o) openItem(cur[+o.dataset.open]);
});
function curChok() { const v = document.getElementById('chokp'); return { i: v ? +v.value : 4 }; }
document.addEventListener('change', (e) => { if (e.target.id === 'chokp') { chokSel = { i: +e.target.value, d: 0 }; renderChok(); } });

// ---------- looks ----------
const ACCENTS = [['blue', '#1f5fbf', 'בלוי', 'Blue'], ['green', '#157347', 'גרין', 'Green'], ['wine', '#9b2335', 'בורגונדי', 'Wine'], ['brown', '#8a5a2b', 'ברוין', 'Brown'], ['navy', '#1e3a5f', 'טונקל בלוי', 'Navy'], ['gold', '#a16207', 'גאלד', 'Gold'], ['teal', '#0f766e', 'טערקיז', 'Teal'],
  ['purple', '#6d28d9', 'לילא', 'Purple'], ['orange', '#c2410c', 'ארענדזש', 'Orange'], ['red', '#b91c1c', 'רויט', 'Red'], ['pink', '#be185d', 'פינק', 'Pink'], ['sky', '#0369a1', 'הימל בלוי', 'Sky'], ['olive', '#4d7c0f', 'אליוו', 'Olive'], ['indigo', '#4338ca', 'אינדיגא', 'Indigo'], ['slate', '#334155', 'גרוי', 'Slate'], ['emerald', '#047857', 'עמעראלד', 'Emerald'], ['copper', '#9a3412', 'קופער', 'Copper'], ['black', '#111827', 'שווארץ', 'Black']];
// v5: fonts for the holy texts and the app, text-page colours, backgrounds
function refreshLook() { if ($('#aasheet')) aaSheet(true); else if (route[0] === 'settings') render(true); }
document.addEventListener('change', (e) => { if (e.target.id === 'ownbgf' && e.target.files && e.target.files[0]) pickOwnBg(e.target.files[0]); });
// the quick "Aa" button on every text page: font, size, spacing, page colour
const AA_ROUTES = ['sf', 'siddur', 'chok', 'daf', 'read', 'km'];
function aaShow() {
  let b = $('#aabtn'); const on = false; // v5 (the user 4:27): no setting controls on content pages — fonts/size/colours live only in Settings
  if (!b && on) { b = document.createElement('button'); b.id = 'aabtn'; b.textContent = 'Aa'; b.setAttribute('aria-label', L('פאנט', 'Font')); b.addEventListener('click', () => aaSheet()); document.body.appendChild(b); }
  if (b) b.hidden = !on; if (!on && $('#aasheet')) $('#aasheet').remove();
}
function aaSheet(re) {
  let s = $('#aasheet'); if (s && !re) { s.remove(); return; }
  if (!s) { s = document.createElement('div'); s.id = 'aasheet'; document.body.appendChild(s); }
  const sc = s.scrollTop;
  s.innerHTML = `<button class="x" onclick="this.parentNode.remove()" aria-label="close">✕</button>
    <h4>${L('גרייס', 'Size')}</h4><div class="row2"><div class="seg"><button data-aa="sfs-">א−</button><span class="fsv">${sfs}</span><button data-aa="sfs+">א+</button></div>
    <div class="seg">${[['n', L('ענג', 'Tight')], ['w', L('ברייט', 'Wide')], ['x', L('גאר ברייט', 'Extra')]].map((x) => `<button data-aa="lh:${x[0]}" aria-pressed="${opt.lh === x[0]}">${x[1]}</button>`).join('')}</div></div>
    <h4>${L('קאליר פון דער זייט', 'Page colour')}</h4><div class="ttgrid">${ttHTML()}</div>
    <h4>${L('פאנט', 'Font')}</h4><div class="fontgrid">${fontHTML(route[0] === 'read' ? 'afont' : 'tfont', route[0] === 'read' ? (opt.afont || '') : (opt.tfont || 'frank'))}</div>`;
  s.scrollTop = sc;
}
const FONTS = [["frank", "פראנק רוהל", "Frank Ruhl"], ["notoserif", "נאטא ספר", "Noto Serif"], ["david", "דוד", "David"], ["rashi", "רש״י כתב", "Rashi script"], ["miriam", "מרים", "Miriam"], ["tinos", "טינאס", "Tinos"], ["bellefair", "בעלפער", "Bellefair"], ["suez", "סועץ", "Suez One"], ["secular", "סעקולאר", "Secular One"], ["heebo", "העבא", "Heebo"], ["assistant", "אסיסטענט", "Assistant"], ["rubik", "רוביק", "Rubik"], ["alef", "אלף", "Alef"], ["notosans", "נאטא סאנס", "Noto Sans"], ["varela", "ווארעלא", "Varela Round"], ["karantina", "קאראנטינא", "Karantina"], ["amatic", "אמאטיק", "Amatic"]];
const TTHEMES = [['', '—', '#fff', '#222'], ['parch', 'פערגאמענט', '#f3e7c9', '#3b2a12'], ['cream', 'קרעם', '#fbf6ea', '#2a2418'], ['blue', 'בלוי', '#e6f0fb', '#10294a'], ['green', 'גרין', '#e7f4ea', '#123d22'], ['rose', 'פינק', '#f7ece6', '#3e1f14'], ['sky', 'הימל', '#e9f7fb', '#0b3440'], ['night', 'נאכט', '#12161d', '#e9e3d3']];
const GRADS = [["g1", "linear-gradient(160deg,#fbe9d7,#f6d5f7)"], ["g2", "linear-gradient(160deg,#d4fc79,#96e6a1)"], ["g3", "linear-gradient(160deg,#a1c4fd,#c2e9fb)"], ["g4", "linear-gradient(160deg,#fddb92,#d1fdff)"], ["g5", "linear-gradient(160deg,#e0c3fc,#8ec5fc)"], ["g6", "linear-gradient(160deg,#f6d365,#fda085)"], ["g7", "linear-gradient(160deg,#89f7fe,#66a6ff)"], ["g8", "linear-gradient(160deg,#fff1eb,#ace0f9)"], ["g9", "linear-gradient(160deg,#c1dfc4,#deecdd)"], ["g10", "linear-gradient(160deg,#30cfd0,#330867)"], ["g11", "linear-gradient(160deg,#0f2027,#2c5364)"], ["g12", "linear-gradient(160deg,#3a1c71,#d76d77,#ffaf7b)"]];
let BGPICS = null; function loadBgPics() { if (BGPICS) return Promise.resolve(BGPICS); return fetch('/bg/index.json?v=' + APPV).then((r) => (r.ok ? r.json() : [])).then((j) => (BGPICS = Array.isArray(j) ? j : [])).catch(() => (BGPICS = [])); }
function fontHTML(k, on) { return FONTS.map((f) => `<button data-tfont="${f[0]}" data-fk="${k}" aria-pressed="${on === f[0]}" style="font-family:'F-${f[0]}',serif">${L(f[1], f[2])} אבג<small>${f[2]}</small></button>`).join(''); }
function ttHTML() { return TTHEMES.map((t) => `<button data-tt="${t[0]}" aria-pressed="${(opt.tt || '') === t[0]}" style="background:${t[2]};color:${t[3]}" aria-label="${t[1]}">א</button>`).join(''); }
function bgHTML() {
  const cur = opt.bg || '';
  return `<div class="bggrid"><button data-bg="" aria-pressed="${!cur}" style="background:var(--bg);color:var(--ink);text-shadow:none">${L('קיינס', 'None')}</button>` +
    GRADS.map((g) => `<button data-bg="grad:${g[0]}" aria-pressed="${cur === 'grad:' + g[0]}" style="background:${g[1]}"></button>`).join('') +
    (BGPICS || []).map((p) => `<button data-bg="img:${esc(p.key)}" aria-pressed="${cur === 'img:' + p.key}" style="background-image:url('/bg/${esc(p.key)}_t.webp')">${esc(L(p.name_yi, p.name_en))}</button>`).join('') +
    `<button data-bg="own" aria-pressed="${cur === 'own'}" style="${store.get('ownbg', '') ? `background-image:url('${store.get('ownbg', '')}')` : 'background:#888'}">📷 ${L('מיין בילד', 'My photo')}</button></div><input type="file" id="ownbgf" accept="image/*" hidden>`;
}
function applyBg() {
  const b = document.body; const v = opt.bg || ''; let img = '';
  if (v.startsWith('grad:')) { const g = GRADS.find((x) => 'grad:' + x[0] === v); if (g) img = g[1]; }
  else if (v.startsWith('img:')) img = `url('/bg/${v.slice(4)}.webp')`;
  else if (v === 'own' && store.get('ownbg', '')) img = `url('${store.get('ownbg', '')}')`;
  b.classList.toggle('hasbg', !!img); if (img) document.documentElement.style.setProperty('--bgimg', img);
}
function pickOwnBg(file) {
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 900 / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); try { store.set('ownbg', cv.toDataURL('image/jpeg', 0.72)); setOpt('bg', 'own'); applyBg(); render(true); toast(L('✓ אייער בילד איז אריינגעשטעלט', '✓ Your photo is set')); } catch (e) { toast(L('דאס בילד איז צו גרויס', 'That photo is too big')); } }; im.src = r.result; }; r.readAsDataURL(file);
}
function applyTheme() {
  const a = ACCENTS.find((x) => x[0] === accent) || ACCENTS[0];
  const r = document.documentElement.style; r.setProperty('--acc', dark ? lighten(a[1]) : a[1]);
  document.body.classList.toggle('dark', dark);
  r.setProperty('--fs', fs + 'px'); r.setProperty('--sfs', sfs + 'px');
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#1a1f29' : '#ffffff';
}
function lighten(hex) { const n = parseInt(hex.slice(1), 16); const f = (c) => Math.min(255, Math.round(c + (255 - c) * 0.35)); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
function applyLang() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'yi'; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  $('#appname').textContent = L(APP.yi, APP.en); instText();
}

// ---------- settings (v5): many options, neatly grouped, searchable; everything saved on the phone ----------
function setOpt(k, v) { opt[k] = v; store.set('opts', opt); applyOpts(); }
function applyOpts() {
  const b = document.body; if (!b) return;
  b.classList.toggle('f-serif', opt.font === 'serif'); b.classList.toggle('f-arial', opt.font === 'arial');
  ['n', 'w', 'x'].forEach((x) => b.classList.toggle('lh-' + x, opt.lh === x));
  b.classList.toggle('boldtxt', !!opt.bold); b.classList.toggle('hc', !!opt.contrast); b.classList.toggle('nomo', !opt.motion);
  ['s', 'm', 'l'].forEach((x) => b.classList.toggle('card-' + x, opt.card === x));
  document.documentElement.style.setProperty('--tcols', String(opt.tcols || 3));
  const de = document.documentElement.style; de.setProperty('--tfont', `'F-${opt.tfont || 'frank'}'`);
  b.classList.toggle('uf', !!opt.ufont); if (opt.ufont) de.setProperty('--ufont', `'F-${opt.ufont}'`);
  if (opt.afont) de.setProperty('--afont', `'F-${opt.afont}'`); else de.removeProperty('--afont');
  TTHEMES.forEach((t) => t[0] && b.classList.toggle('tt-' + t[0], opt.tt === t[0])); b.classList.toggle('tt', !!opt.tt);
  b.classList.toggle('colorful', opt.colorful !== false); applyBg();
}
function themeMode() { return opt.theme || (dark ? 'dark' : 'light'); }
const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyMode() { const m = themeMode(); const d = m === 'auto' ? !!(darkMQ && darkMQ.matches) : m === 'dark'; if (d !== dark) { dark = d; applyTheme(); } }
if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', () => { if (themeMode() === 'auto') { applyMode(); } });
function beep() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(); const g = c.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.18); setTimeout(() => c.close(), 400); } catch (e) {} }

// notifications: new bulletin / new shiur / new news — shown by the phone while the app (or its tab) is alive; see sw.js for background checks
async function notify(kind, title, body, url) {
  if (!opt.notif[kind] || !('Notification' in window) || Notification.permission !== 'granted') return;
  try { const r = await navigator.serviceWorker.ready; r.showNotification(title, { body, icon: '/icons/icon-192.png?v=134', badge: '/icons/icon-192.png?v=134', tag: 'shtetl-' + kind, data: { url: url || '/' }, silent: !opt.notifSound }); }
  catch (e) { try { new Notification(title, { body, icon: '/icons/icon-192.png?v=134' }); } catch (x) {} }
}
async function askNotif() { if (!('Notification' in window)) { toast(L('דער טעלעפאן לאזט נישט קיין נאטיפיקעישנס', 'Notifications are not available here')); return false; } const p = await Notification.requestPermission(); if (p !== 'granted') toast(L('נאטיפיקעישנס זענען אפגעשטעלט אין Chrome', 'Notifications are blocked in Chrome')); else regPeriodic(); return p === 'granted'; }
async function regPeriodic() { // Android Chrome, installed app: the phone may wake the app now and then to check (its own schedule, not ours)
  try { const r = await navigator.serviceWorker.ready; const want = opt.notif.km || opt.notif.shiur || opt.notif.news; if (!('periodicSync' in r)) return; if (want) await r.periodicSync.register('shtetl-check', { minInterval: 30 * 60 * 1000 }); else await r.periodicSync.unregister('shtetl-check'); } catch (e) {}
  try { const c = await caches.open('kh-notif'); await c.put('/notif-opts', new Response(JSON.stringify({ ...opt.notif, lang, kmSeen }))); } catch (e) {}
}
let lastNews = 0; let lastShiur = store.get('lastshiur', 0);
function notifCheck() {
  const n = data.news && data.news.items && data.news.items[0];
  if (n && lastNews && n.d > lastNews) notify('news', L('🆕 נייע נייעס', '🆕 New news'), (title(n) || n.t), '/#/c/news');
  if (n) lastNews = Math.max(lastNews, n.d);
}
async function shiurCheck() {
  const keys = ['gemara', ...TORAH_SRC.map((s) => s[0])].filter((k) => srcLive(k) && !tileHide.has('src:' + k));
  for (const k of keys) { try { const j = await (await fetch('/api/s/' + k)).json(); const i = (j.items || [])[0]; if (i && lastShiur && i.d > lastShiur) notify('shiur', L('🆕 נייער שיעור', '🆕 New shiur'), srcName(k) + ' — ' + (title(i) || i.t), '/#/s/' + k); if (i) lastShiur = Math.max(lastShiur, i.d); } catch (e) {} }
  store.set('lastshiur', lastShiur);
}

const SETSECS = []; // filled by renderSettings, for the search box
let bgAsked = false;
const OFFICE_URL = ''; // v150 (the user 8:37 AM): no phone number anywhere — the office is a message box inside the app (sent to our own server, Tab forwards it to the user)
function officeDev() { let d = store.get('ofdev', ''); if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, '0')).join(''); store.set('ofdev', d); } return d; }
// v182 (the user Nov 2 11:07–11:11 PM "I should be able to see the names from the people and phone number"): an optional phone field; the message
// goes to the same /api/office (Tab still forwards it) and shows at once in the owner's private inbox (/owner). sd = the anonymous stats number
// of this phone, so the owner page can show the name the writer gave next to their visits. Nothing else is sent.
function ofPhone() { return String((document.getElementById('ofphone') || {}).value || '').replace(/[^0-9+\-() .]/g, '').trim().slice(0, 25); }
function ofStDev() { try { return ST_DEV || ''; } catch (e) { return ''; } }
function officeForm() { return `<div class="officebox" id="officebox"><b>💡 ${L('געדאנקען און הערות', 'Ideas & comments')}</b>
  <label class="oflbl" for="ofname">${L('נאמען', 'Name')} <small>${L('(נישט מוז)', '(optional)')}</small></label><input id="ofname" maxlength="40" dir="auto" autocomplete="name" placeholder="${L('אייער נאמען', 'Your name')}">
  <label class="oflbl" for="ofphone">${L('טעלעפאן נומער', 'Phone number')} <small>${L('(אויב איר ווילט מען זאל אייך צוריקרופן)', '(if you want a call back)')}</small></label><input id="ofphone" type="tel" inputmode="tel" maxlength="25" dir="ltr" autocomplete="tel" placeholder="718-000-0000">
  <textarea id="ofmsg" maxlength="1000" rows="4" dir="auto" placeholder="${L('אייער געדאנק, הערה אדער פארלייג…', 'Your idea, comment or suggestion…')}"></textarea><small class="hint ofto">✉️ ${L('גייט גלייך צו אונז', 'Goes straight to us')}</small>
  <div class="ofrow"><small id="ofcnt" class="hint" dir="ltr">0 / 1000</small><button class="permbtn ofsend" data-ofsend="1">📨 ${L('שיקן', 'Send')}</button></div><small id="ofst" class="hint"></small></div>`; }
document.addEventListener('input', (e) => { if (e.target.id === 'ofmsg') { const c = document.getElementById('ofcnt'); if (c) c.textContent = e.target.value.length + ' / 1000'; } });
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-office]')) { const b = document.getElementById('officebox'); if (b) { b.hidden = !b.hidden; if (!b.hidden && ofUnread().length) { ofMarkRead(); document.querySelectorAll('.officebtn .ofdot').forEach((d) => d.remove()); } if (!b.hidden) { const m = document.getElementById('ofmsg'); if (m) m.focus(); } } return; }
  const sb = e.target.closest('[data-ofsend]'); if (!sb) return;
  const msg = (document.getElementById('ofmsg') || {}).value || ''; const name = (document.getElementById('ofname') || {}).value || ''; const st = document.getElementById('ofst');
  if (msg.trim().length < 2) { if (st) st.textContent = L('שרייבט א מעסעדזש', 'Please write a message'); return; }
  sb.disabled = true; if (st) st.textContent = L('שיקט…', 'Sending…');
  try { const r = await fetch('https://shtetele-ask.sechel-ai.workers.dev/office', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim(), phone: ofPhone(), msg: msg.trim().slice(0, 1000), dev: officeDev(), sd: ofStDev() }) });
    if (r.ok) { document.getElementById('ofmsg').value = ''; document.getElementById('ofcnt').textContent = '0 / 1000'; if (st) st.textContent = '✅ ' + L('געשיקט! א גרויסן דאנק — מיר לייענען יעדע מעסעדזש.', 'Sent! Thank you — we read every message.'); }
    else if (r.status === 429) { if (st) st.textContent = L('צופיל מעסעדזשעס — פרובירט נאכאמאל אין א שעה', 'Too many messages — try again in an hour'); }
    else { if (st) st.textContent = L("ס'איז נישט געגאנגען — פרובירט נאכאמאל", "Didn't go through — try again"); }
  } catch (x) { if (st) st.textContent = L('קיין אינטערנעט — פרובירט נאכאמאל', 'No connection — try again'); }
  sb.disabled = false;
});
 // v147 (the user 8:2x: his own number, owner + friends copies; allowed exit like the shayla button). v146: e.g. 'tel:+17185550000' or 'https://wa.me/17185550000' — empty = button hidden
// v189 (the user Nov 3 7:35 AM "I want to be able to text back to the people"): the owner answers a message on /owner; the person who wrote it sees the
// answer here, in their own app. Matched ONLY by this phone's random message-box number (ofdev, made when they first sent a message) — the app asks
// for answers only if it ever sent a message. Nothing else is sent; no name, no phone. A red dot on the ideas banner/button until it was opened.
function ofReps() { return store.get('ofrep', []) || []; }
function ofUnread() { const s = store.get('ofrseen', 0) || 0; return ofReps().filter((r) => r && r.reply_at > s); }
function ofCard(r, home) { return `<div class="ofrep${home ? ' ofrep-home' : ''}" ${home ? 'data-ofrepgo="1"' : ''}><b class="ofrep-h">📩 ${L('תשובה פון', 'Reply from')} ${esc(L(APP.yi, APP.en))}</b>
  <small class="ofrep-k">${L('איר האט געשריבן:', 'You wrote:')}</small><div class="ofrep-q" dir="auto">${esc(String(r.msg || '').slice(0, home ? 140 : 1000))}${home && String(r.msg || '').length > 140 ? '…' : ''}</div>
  <small class="ofrep-k">${L('דער ענטפער:', 'The answer:')}</small><div class="ofrep-a" dir="auto">${esc(r.reply || '')}</div>${home ? `<div class="ofrep-row"><button class="ofrep-ok" data-ofrepok="1">👍 ${L('געלייענט', 'Got it')}</button></div>` : ''}</div>`; }
function ofHomeCard() { const u = ofUnread(); return u.length ? ofCard(u[0], true) + (u.length > 1 ? `<button class="ofrep-more" data-ofrepgo="1">📩 ${L('נאך ' + (u.length - 1) + ' תשובות', (u.length - 1) + ' more replies')}</button>` : '') : ''; }
function ofAllCards() { const R = ofReps().slice(0, 10); return R.length ? `<div class="ofreps"><b class="ofreps-h">📩 ${L('תשובות אויף אייערע מעסעדזשעס', 'Replies to your messages')}</b>${R.map((r) => ofCard(r, false)).join('')}</div>` : ''; }
function ofMarkRead() { const u = ofUnread(); if (!u.length) return; store.set('ofrseen', Math.max(...ofReps().map((r) => r.reply_at || 0))); }
function ofPaint() { const s = document.getElementById('ofrepslot'); if (s) s.innerHTML = ofHomeCard(); const n = ofUnread().length;
  document.querySelectorAll('.fbban .fb-ic, .officebtn').forEach((el) => { const d = el.querySelector('.ofdot'); if (n && !d) el.insertAdjacentHTML('beforeend', '<i class="ofdot" aria-hidden="true"></i>'); else if (!n && d) d.remove(); });
  const all = document.getElementById('ofrepall'); if (all) all.innerHTML = ofAllCards(); }
let ofLastFetch = 0;
async function ofFetchReplies(force) { const dev = store.get('ofdev', ''); if (!dev || !navigator.onLine) return; if (!force && Date.now() - ofLastFetch < 120e3) return; ofLastFetch = Date.now();
  try { const r = await fetch('https://shtetele-ask.sechel-ai.workers.dev/mine?dev=' + encodeURIComponent(dev), { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); if (!j || !j.ok || !Array.isArray(j.replies)) return;
    const R = j.replies.map((x) => ({ id: x.id, at: x.at, msg: x.msg, reply: x.reply, reply_at: x.reply_at })); const before = JSON.stringify(ofReps()); if (JSON.stringify(R) === before) return;
    store.set('ofrep', R); if (route[0] === 'msg') ofMarkRead(); ofPaint(); } catch (e) {} }
view.addEventListener('click', (e) => { if (e.target.closest('[data-ofrepok]')) { e.stopPropagation(); ofMarkRead(); ofPaint(); return; } if (e.target.closest('[data-ofrepgo]')) { go('msg'); } });
setTimeout(() => ofFetchReplies(true), 2500);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ofFetchReplies(false); });
// v180 (the user Nov 2 10:09 + 10:14 PM): the big front-page banner "האט איר א געדאנק? שרייבט אונז!" opens this screen — the same message box
// (same /api/office backend, office_poll.py forwards it to the user). Never a phone number or an outside link here.
function renderMsg() {
  setHead(L('געדאנקען און הערות', 'Ideas & comments'));
  view.innerHTML = `<div class="msgpg"><div class="msg-hero"><span class="msg-ic">💡</span><b>${L('האט איר א געדאנק? שרייבט אונז! 😊', 'Have an idea? Write to us! 😊')}</b></div><div id="ofrepall">${ofAllCards()}</div>${officeForm()}</div>`;
  ofMarkRead(); ofFetchReplies(true);
  setTimeout(() => { const m = document.getElementById('ofmsg'); if (m && route[0] === 'msg') try { m.focus({ preventScroll: true }); } catch (e) {} }, 450);
}
function renderSettings() {
  setHead(L('סעטינגס', 'Settings'));
  if (!bgAsked) { bgAsked = true; loadBgPics().then((p) => { if (p.length && route[0] === 'settings') render(true); }); }
  const on = (b) => (b ? ' checked' : '');
  const seg = (k, opts, val, attr) => `<div class="seg">${opts.map((o) => `<button data-${attr || 'opt'}="${attr ? o[0] : k + ':' + o[0]}" aria-pressed="${String(o[0]) === String(val)}">${o[1]}</button>`).join('')}</div>`;
  const row = (label, ctl, hint) => `<div class="set srow"><b>${label}</b>${ctl}${hint ? `<small class="hint">${hint}</small>` : ''}</div>`;
  const chk = (label, k, val, extra) => `<label class="set srow"><span>${label}</span><input type="checkbox" ${extra || `data-ochk="${k}"`}${on(val)}></label>`;
  const sec = (id, ic, yi, en, body) => `<section class="sset" id="ss-${id}"><div class="sech">${ic} ${L(yi, en)}</div><div class="card">${body}</div></section>`;
  const hubName = (k) => { const h = HUBS.find((x) => x[0] === k); return L(h[1], h[2]); };
  const allTiles = () => HUBS.map((h) => [h, hubTiles(h[0]).filter((x) => !x.h).filter((x, n, a) => a.findIndex((y) => y.t === x.t) === n)]);
  const ago2 = L('צייט צוריק (פאר 5 מינוט)', 'Time ago (5 min ago)');
  const newsSrc = Object.values(sources).filter((s) => (s.cats || []).includes('news') && (lang === 'yi' ? s.lg !== 'en' : true));
  const shiurSrc = [['gemara', L('גמרא', 'Gemara')], ...TORAH_SRC.map((s) => [s[0], L(s[1], s[2])])].filter((s) => srcLive(s[0]));
  const nPerm = 'Notification' in window ? Notification.permission : 'no';
  // v146 (the user 8:0x): "צו קאנטאקטן דעם אפיס" — hidden until OFFICE_URL is set (tel:… / https://wa.me/…; root will send the number)
  const officeBtn = `<button class="permbtn officebtn" data-office="1">💡 ${L('געדאנקען און הערות', 'Ideas & comments')}${ofUnread().length ? '<i class="ofdot" aria-hidden="true"></i>' : ''}</button>` + officeForm().replace('<div class="officebox" id="officebox">', `<div class="officebox" id="officebox" hidden>${ofAllCards()}`); // v353: wired to the shtetele-ask worker
  view.innerHTML = `<div class="permcard srow" id="permcard">${officeBtn}<b>⚙️ ${L('פערמישנס פאר די אפ', 'App permissions')}</b><small class="hint">${L('דריקט אויף יעדעס איינס צו געבן פערמישן — דער טעלעפאן וועט פרעגן.', 'Tap each one to allow — the phone will ask.')}</small>
    <button class="permbtn" data-perm="notifications">🔔 ${L('נאטיפיקעישנס (נייע בולעטינס, שיעורים)', 'Notifications')} <span class="permst" data-permst="notifications">…</span></button>
    <button class="permbtn" data-perm="geolocation">📍 ${L('לאקעישן — פאר זמנים, די נאענטסטע שול, מעפ', 'Location — zmanim, nearest shul, maps')} <span class="permst" data-permst="geolocation">…</span></button>
    <button class="permbtn" data-perm="play">🔊 ${L('שפילן ווייטער אין באקגראונד', 'Keep playing in the background')} <span class="permst" data-permst="play">${opt.bgplay ? '✓' : '✕'}</span></button>
    <div class="permtip">${L('💡 כדי די מוזיק/שיעורים זאלן נישט אפשטעלן ווען דער סקרין איז אויס: Settings ← Apps ← Chrome ← Battery ← <b>Unrestricted</b>. (דאס זעלבע פאר "שטעטעלע" אויב עס שטייט דארט.) יוטוב לידער שטעלן זיך אפ אין באקגראונד — דאס קען קיין פערמישן נישט טוישן; 📻 ראדיא, שיעורים און קול מבשר שפילן יא ווייטער.', '💡 So audio keeps going with the screen off: Settings → Apps → Chrome → Battery → <b>Unrestricted</b>. YouTube songs stop in the background — no permission can change that; radio, shiurim and Kol Mevaser keep playing.')}</div></div>` + searchBox('setq', L('זוכט א סעטינג… (למשל: גרייס, טונקל, זמנים)', 'Search settings… (e.g. size, dark, zmanim)'), '') + `<div id="setnone" class="empty" hidden>${L('קיין סעטינג נישט געפונען.', 'No setting found.')}</div>` +
  sec('lang', '🗣️', 'שפראך', 'Language',
    row(L('שפראך פון די אפ', 'App language'), `<div class="seg"><button data-lang="yi" aria-pressed="${lang === 'yi'}">אידיש</button><button data-lang="en" aria-pressed="${lang === 'en'}">English</button></div>`, L('אידיש = נאר אידישע נייעס, ווידעאס און שיעורים (נאר אידיש-רעדנער). English = נאר ענגליש.', 'English = only English content. אידיש = only Yiddish content.')) +
    row(L('דאטום אויבן', 'Date on top'), seg('homeDate', [[true, L('ווייזן', 'Show')], [false, L('נישט', 'Hide')]], opt.homeDate))) +
  sec('look', '🎨', 'ווי עס זעט אויס', 'Display',
    row(L('אותיות גרייס', 'Text size'), `<div class="seg"><button data-fs="-1">A−</button><span class="fsv">${fs}</span><button data-fs="1">A+</button></div>`) +
    row(L('סידור / חק / גמרא גרייס', 'Siddur / Chok / Gemara size'), `<div class="seg"><button data-sfs="-2">א−</button><span class="fsv">${sfs}</span><button data-sfs="2">א+</button></div>`) +
    row(L('פאנט פון די ספרים (תהלים, סידור, חומש, גמרא)', 'Font for seforim (Tehillim, siddur, Chumash, Gemara)'), `<div class="fontgrid">${fontHTML('tfont', opt.tfont || 'frank')}</div>`) +
    row(L('פאנט פון נייעס און ארטיקלען', 'Font for news & articles'), `<div class="fontgrid"><button data-tfont="" data-fk="afont" aria-pressed="${!opt.afont}">${L('ווי די אפ', 'Same as app')}</button>${fontHTML('afont', opt.afont || '')}</div>`) +
    row(L('פאנט פון די גאנצע אפ', 'Font for the whole app'), `<div class="fontgrid"><button data-tfont="" data-fk="ufont" aria-pressed="${!opt.ufont}">${L('געווענליך', 'Normal')}</button>${fontHTML('ufont', opt.ufont || '')}</div>`) +
    row(L('קאליר פון די ספר-זייטן', 'Colour of text pages'), `<div class="ttgrid">${ttHTML()}</div>`) +
    chk(L('🌈 קאלירפול (יעדע קעסטל אן אנדער קאליר)', '🌈 Colourful (each box its own colour)'), 'colorful', opt.colorful !== false) +
    row(L('באקגראונד בילד', 'Background picture'), bgHTML()) +
    row(L('פלאץ צווישן די שורות', 'Line spacing'), seg('lh', [['n', L('געווענליך', 'Normal')], ['w', L('ברייט', 'Wide')], ['x', L('גאר ברייט', 'Extra')]], opt.lh)) +
    chk(L('דיקע אותיות', 'Bold text'), 'bold', opt.bold) +
    chk(L('שטארקער קאנטראסט', 'High contrast'), 'contrast', opt.contrast) +
    row(L('ליכטיג / טונקל', 'Theme'), seg('theme', [['light', '☀️ ' + L('ליכטיג', 'Light')], ['dark', '🌙 ' + L('טונקל', 'Dark')], ['auto', '🌗 ' + L('אויטאמאטיש', 'Auto')]], themeMode())) +
    row(L('קאליר', 'Accent colour'), `<div class="seg">${ACCENTS.map((x) => `<button class="sw" data-acc="${x[0]}" aria-pressed="${x[0] === accent}" style="background:${x[1]}" aria-label="${L(x[2], x[3])}"></button>`).join('')}</div>`) +
    row(L('גרייס פון די קארטלעך', 'Card size'), seg('card', [['s', L('קליין', 'Small')], ['m', L('מיטל', 'Medium')], ['l', L('גרויס', 'Large')]], opt.card)) +
    row(L('קעסטלעך אין א רייע', 'Tiles per row'), seg('tcols', [[2, '2'], [3, '3'], [4, '4']], opt.tcols)) +
    chk(L('בילדער', 'Pictures'), '', showImg, 'id="optimg"') +
    chk(L('אנימעישנס', 'Animations'), 'motion', opt.motion)) +
  sec('home', '🏠', 'די היים סקרין', 'Home',
    row(L('סדר פון די 4 גרויסע קעסטלעך', 'Order of the 4 big boxes'), hubOrder.map((k, n) => k === 'sid' ? '' : `<div class="setrow"><span>${hubOrder.slice(0, n).filter((x) => x !== 'sid').length + 1}. ${hubName(k)}</span><span class="mv"><button data-hup="${n}" aria-label="up">▲</button><button data-hdn="${n}" aria-label="down">▼</button></span></div>`).join('')) +
    HUBS.filter((h) => h[0] !== 'sid').map((h) => chk(h[3] + ' ' + L('ווייזן', 'Show') + ' "' + L(h[1], h[2]) + '"', '', !homeHide.has('hub:' + h[0]), `data-hbox="hub:${h[0]}"`)).join('') +
    chk('🌤️ ' + L('וועטער אויבן אין נייעס', 'Weather strip in News'), '', !homeHide.has('wx'), 'data-hbox="wx"') ) +
  sec('tiles', '🔲', 'די קליינע קעסטלעך', 'Small tiles', allTiles().map(([h, ts]) => `<div class="lbl srow"><b>${h[3]} ${L(h[1], h[2])}</b></div>` + ts.map((x) => chk(x.ic + ' ' + L(x.yi, x.en), '', !tileHide.has(x.t), `data-thide="${esc(x.t)}"`)).join('')).join('')) +
  sec('place', '📍', 'ערטער', 'Places',
    `<div class="srow">${placeChip()}</div><button class="pbtn wide srow" id="geobtn">📍 ${L('נעמען וואו איך בין יעצט', 'Use where I am now')}</button>` +
    chk(L('געפינען אויטאמאטיש וואו איך בין, יעדעס מאל ווען די אפ עפנט זיך', 'Find where I am every time the app opens'), 'geoOnOpen', opt.geoOnOpen) +
    row(L('געזוכטע ערטער', 'Saved places'), recentPl.length ? recentPl.map((p) => `<span class="chip">${esc(L(p.n || p.e, p.e))}</span>`).join(' ') + ` <button class="pbtn" id="clrrecent">🗑 ${L('אויסמעקן', 'Clear')}</button>` : `<small class="hint">${L('נאך גארנישט', 'None yet')}</small>`)) +
  sec('wx', '🌤️', 'וועטער', 'Weather',
    row(L('גראד', 'Degrees'), seg('', [['F', '°F'], ['C', '°C']], tunit(), 'tunit')) +
    row(L('ווינט', 'Wind'), seg('wind', [['', L('אויטאמאטיש', 'Auto')], ['mph', 'mph'], ['kmh', 'km/h'], ['ms', 'm/s']], opt.wind)) +
    row(L('שעה', 'Clock'), seg('clock', [['12', '12 ' + L('שעה', 'h')], ['24', '24 ' + L('שעה', 'h')]], opt.clock)) +
    row(L('וויפיל שעות אין די וועטער-ליניע', 'Hours in the weather strip'), seg('wxHours', [[7, '6'], [13, '12'], [25, '24']], opt.wxHours)) +
    chk(L('ווייזן "פילט זיך ווי"', 'Show "feels like"'), 'feels', opt.feels)) +
  sec('zman', '🕐', 'זמנים', 'Zmanim',
    `<p class="znote srow" style="margin:0 0 6px">${L('סאטמאר: עלות 72 מינוט, ק"ש און תפלה מג"א, צאה"כ, מוצ"ש ר"ת 72.', 'Satmar: alos 72 min, Shema & tefila Magen Avraham, tzais, Motzei Shabbos R"T 72.')}</p>` +
    ZL.map((z) => chk(L(z[1], z[2]), '', !opt.zhide.includes(z[0]), `data-zhide="${z[0]}"`)).join('') +
    chk(L('ווייזן אויך גר"א (ק"ש/תפלה)', 'Also show GRA (Shema/tefila)'), '', showGra, 'id="optgra"') +
    chk(L('ווייזן סעקונדעס', 'Show seconds'), 'zsec', opt.zsec) +
    chk(L('ווייזן וויפיל צייט נאך ביז דעם נעקסטן זמן', 'Show time left until the next zman'), 'zcount', opt.zcount) +
    row(L('הדלקת נרות פאר שקיעה (מינוט)', 'Candles before sunset (min)'), seg('', [[15, '15'], [18, '18'], [20, '20'], [30, '30'], [40, '40']], candleMin, 'cmin'))) +
  sec('news', '📰', 'נייעס', 'News',
    row(L('אפדעיטן יעדע (מינוט)', 'Refresh every (min)'), seg('', [[1, '1'], [2, '2'], [5, '5'], [10, '10'], [30, '30']], refreshMin, 'refm')) +
    chk(L('זאגט מיר ווען א נייער בולעטין קומט אן', 'Tell me when a new bulletin lands'), '', kmAlert, 'id="optkm"') +
    chk(L('מיט א קליינעם קלאנג', 'With a small sound'), 'kmSound', opt.kmSound) +
    chk(L('שפילן אויטאמאטיש די נעקסטע', 'Play the next one automatically'), '', autoNext, 'id="optnext"') +
    chk(L('ווייזן א קורצן תוכן אונטער יעדע נייעס', 'Show a short summary under each story'), 'summ', opt.summ) +
    row(L('צייט ביי יעדע נייעס', 'Time on each story'), seg('tstyle', [['ago', ago2], ['clock', L('די שעה', 'The hour')]], opt.tstyle)) +
    `<div class="lbl srow"><b>${L('סארטן נייעס', 'Kinds of news')}</b></div>` + NEWSCATS.map((g) => chk(L(g[1], g[2]), L(g[3], g[4]), !opt.catOff.includes(g[0]), `data-catoff="${g[0]}"`)).join('') +
    chk(L('שארטס (קורצע ווידעאס)', 'Short videos (Shorts)'), '', showShorts, 'id="optshorts"')) +
  sec('play', '▶', 'הערן און זען', 'Audio & video',
    chk(L('ווען מען דריקט אויף א נייעס מיט א רעקארדינג, שפילט עס גלייך', 'Tapping a news story with a recording plays it'), 'tapPlay', opt.tapPlay !== false) +
    chk(L('אנהייבן שפילן גלייך ווען מען עפנט', 'Start playing as soon as I open it'), 'autoplay', opt.autoplay) +
    row(L('ספיד פון הערן', 'Audio speed'), seg('', [[0.75, '0.75'], [1, '1x'], [1.25, '1.25'], [1.5, '1.5'], [2, '2x']], aspeed, 'aspd')) +
    row(L('ספיד פון ווידעאס', 'Video speed'), seg('', [[0.75, '0.75'], [1, '1x'], [1.25, '1.25'], [1.5, '1.5'], [2, '2x']], vspeed, 'vspd')) +
    row(L('שפרינגען צוריק (סעקונדעס)', 'Skip back (seconds)'), seg('skipB', [[5, '5'], [10, '10'], [15, '15'], [30, '30']], opt.skipB)) +
    row(L('שפרינגען פאראויס (סעקונדעס)', 'Skip forward (seconds)'), seg('skipF', [[10, '10'], [15, '15'], [30, '30']], opt.skipF)) +
    chk(L('האלטן דעם סקרין אן בשעת עס שפילט', 'Keep the screen on while playing'), 'wakePlay', opt.wakePlay) +
    chk(L('שפילן ווייטער ווען איך גיי ארויס פון די אפ', 'Keep playing when I leave the app'), 'bgplay', opt.bgplay) +
    chk(L('ווייזן די ווערטער אונטן (וואס ער זאגט)', 'Show the words underneath (transcript)'), 'tx', opt.tx) +
    chk(L('די הויפט זאך גרויס אויבן', 'Main topic in big on top'), 'txBig', opt.txBig) +
    chk(L('שפארן דאטא (קיין בילדער, קליינע ווידעאס)', 'Data saver (no pictures, small video)'), '', dataSaver, 'id="optsaver"')) +
  sec('shiur', '🕯️', 'שיעורים', 'Shiurim',
    shiurSrc.map((s) => chk(esc(s[1]), '', !tileHide.has(s[0] === 'gemara' ? 'box:daf' : 'src:' + s[0]), `data-thide="${s[0] === 'gemara' ? 'box:daf' : 'src:' + s[0]}"`)).join('') +
    chk(L('חק לישראל', "Chok L'Yisroel"), '', !tileHide.has('box:chok'), 'data-thide="box:chok"')) +
  sec('notif', '🔔', 'נאטיפיקעישנס', 'Notifications',
    `<p class="znote srow" style="margin:0 0 6px">${nPerm === 'granted' ? L('✅ נאטיפיקעישנס האבן פערמישן.', '✅ Notifications are allowed.') : nPerm === 'denied' ? L('⛔ Chrome האט פארמאכט די נאטיפיקעישנס. מען קען עס עפענען אין Chrome ⋮ ← Settings ← Site settings.', '⛔ Chrome blocked notifications; allow them in Chrome ⋮ → Settings → Site settings.') : L('דריקט אויף א קעסטל און נאכדעם "Allow".', 'Turn one on and tap "Allow".')}</p>` +
    chk(L('🔊 נייע נייעס בולעטין', '🔊 New news bulletin'), '', opt.notif.km, 'data-notif="km"') +
    chk(L('🕯️ נייער שיעור פון מיינע רבנים', '🕯️ New shiur from my speakers'), '', opt.notif.shiur, 'data-notif="shiur"') +
    chk(L('📰 נייע נייעס', '📰 New news'), '', opt.notif.news, 'data-notif="news"') +
    chk(L('מיט קלאנג', 'With sound'), 'notifSound', opt.notifSound) +
    `<button class="pbtn wide srow" id="testnotif">🔔 ${L('שיקן א טעסט נאטיפיקעישן', 'Send a test notification')}</button>` +
    `<p class="znote srow" style="margin:6px 0 0">${L('ווען די אפ איז אפן (אדער נאר אראפגעלייגט) קומען די נאטיפיקעישנס גלייך. ווען די אפ איז אינגאנצן פארמאכט, קען Chrome נאר אמאל אין א צייט קוקן (ווען די אפ איז אריינגעלייגט אויפ\'ן טעלעפאן).', 'While the app is open (or in the background) notifications come right away. When it is fully closed, Chrome only checks now and then (installed app only).')}</p>`) +
  sec('store', '🧹', 'פרייוואסי און סטארעדזש', 'Privacy & storage',
    `<div class="srow" id="stuse"><small class="hint">…</small></div>` +
    `<button class="pbtn wide srow" id="clrcache">🧹 ${L('קלירן די קעש און לאדן פון ניי', 'Clear cache & reload')}</button>` +
    (badYT.size ? `<button class="pbtn wide srow" id="clrbad" style="margin-top:8px">${L('ווייזן נאכאמאל ווידעאס וואס האבן נישט געשפילט', 'Show videos that did not play again')} (${badYT.size})</button>` : '') +
    `<button class="pbtn wide srow" id="clrsearch" style="margin-top:8px">🔎 ${L('אויסמעקן געזוכטע ערטער', 'Clear searched places')}</button>` +
    `<button class="pbtn wide srow danger" id="resetall" style="margin-top:8px">↩️ ${L('צוריק צו די ערשטע סעטינגס (אלעס)', 'Reset all settings')}</button>` +
    (standalone ? '' : `<button class="pbtn wide srow" id="installbtn" style="margin-top:8px">📲 ${L("דאונלאודן די אפ אויפ'ן טעלעפאן", 'Install the app')}</button>`)) +
  sec('about', 'ℹ️', 'וועגן די אפ', 'About',
    `<p class="srow"><b>${esc(L(APP.yi, APP.en))}</b> · ${L('ווערזשן', 'version')} 5.${APPV}</p>` +
    `<p class="srclist srow">${Object.entries(sources).filter(([k, s]) => !(ZEML.test((s.y || '') + ' ' + (s.n || '') + ' ' + k) && !/vin/i.test((s.n || '') + k)) && !BANNED.test((s.y || '') + ' ' + (s.n || ''))).filter(([, s]) => (lang === 'yi' ? s.lg !== 'en' : s.lg === 'en' || s.lg === 'mix') && s.cats && s.cats.length).map(([, s]) => esc(lang === 'yi' ? s.y || s.n : s.n)).filter((x, n, arr) => arr.indexOf(x) === n).join(' · ')}</p>` + `<p class="srcnote">${L('בילדער: יעדע נייעס ווייזט נאר איר אייגענעם בילד פון איר מקור; אויב עס האט נישט קיין אייגענע — קיין בילד', 'Pictures: each story shows only its own picture from its source; without one, no picture')}</p>` +
    `<p class="znote srow">${L('נאר אומזיסטע, אפענע מקורות. אלעס שפילט אין די אפ — קיין לינקס ארויס. סידור: סידור מצודה (נוסח סאטמאר). חק לישראל און גמרא טעקסט: ספריא. מעפ: OpenStreetMap. וועטער: Open-Meteo.', 'Only free public sources. Everything plays inside the app. No music. Siddur: Metsudah (Nusach Sefard). Chok & Gemara text: Sefaria. Map: OpenStreetMap. Weather: Open-Meteo.')}</p>`);
  $('#setq').addEventListener('input', (e) => {
    const q = norm(e.target.value).trim(); let any = false;
    view.querySelectorAll('.sset').forEach((s) => { let vis = 0; s.querySelectorAll('.srow').forEach((r) => { const ok = !q || QH(r.textContent + ' ' + s.querySelector('.sech').textContent, q); r.hidden = !ok; if (ok) vis++; }); s.hidden = !vis; if (vis) any = true; });
    $('#setnone').hidden = any;
  });
  if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((e) => { const el = $('#stuse'); if (el) el.innerHTML = `<small class="hint">${L('די אפ ניצט יעצט בערך ', 'The app uses about ')}${Math.round((e.usage || 0) / 1048576 * 10) / 10} MB ${L('אויפ\'ן טעלעפאן', 'on the phone')}</small>`; });
  setTimeout(permPaint, 50);
}
document.addEventListener('click', (e) => {
  const lb = e.target.closest('[data-lang]'); if (lb) { lang = lb.dataset.lang; store.set('lang', lang); applyLang(); subSel = {}; render(true); return; }
  const ab = e.target.closest('[data-acc]'); if (ab) { accent = ab.dataset.acc; store.set('accent', accent); applyTheme(); render(true); return; }
  const fb = e.target.closest('[data-fs]'); if (fb) { fs = Math.min(26, Math.max(13, fs + +fb.dataset.fs)); store.set('fs', fs); applyTheme(); if (route[0] === 'settings') view.querySelectorAll('.fsv')[0].textContent = fs; return; }
  const tf = e.target.closest('[data-tfont]'); if (tf) { setOpt(tf.dataset.fk || 'tfont', tf.dataset.tfont); refreshLook(); return; }
  const tt = e.target.closest('[data-tt]'); if (tt) { setOpt('tt', tt.dataset.tt); refreshLook(); return; }
  const bg = e.target.closest('[data-bg]'); if (bg) { if (bg.dataset.bg === 'own') { const f = $('#ownbgf'); if (f) f.click(); return; } setOpt('bg', bg.dataset.bg); refreshLook(); return; }
  const aa = e.target.closest('[data-aa]'); if (aa) { const k = aa.dataset.aa; if (k === 'sfs+' || k === 'sfs-') { sfs = Math.min(44, Math.max(14, sfs + (k === 'sfs+' ? 2 : -2))); store.set('sfs', sfs); applyTheme(); } else if (k.startsWith('lh:')) setOpt('lh', k.slice(3)); refreshLook(); return; }
  if (route[0] !== 'settings') return;
  const ob = e.target.closest('[data-opt]'); if (ob) { const [k, ...v] = ob.dataset.opt.split(':'); let val = v.join(':'); if (typeof OPT_DEF[k] === 'number') val = +val; if (typeof OPT_DEF[k] === 'boolean') val = val === 'true';
    if (k === 'theme') { opt.theme = val; store.set('opts', opt); if (val !== 'auto') { dark = val === 'dark'; store.set('dark2', dark); } applyMode(); applyTheme(); render(true); return; }
    setOpt(k, val); if (k === 'clock' || k === 'wind') { wxList = null; loadWeather(true); } if (k === 'skipB' || k === 'skipF') skipLabels(); render(true); return; }
  const cm = e.target.closest('[data-cmin]'); if (cm) { candleMin = +cm.dataset.cmin; store.set('candlemin', candleMin); loadZmanim(true); render(true); return; }
  const tu = e.target.closest('[data-tunit]'); if (tu) { tempC = tu.dataset.tunit === 'C'; store.set('tempc', tempC); wxList = null; loadWeather(true); render(true); return; }
  const as = e.target.closest('[data-aspd]'); if (as) { aspeed = +as.dataset.aspd; store.set('aspeed', aspeed); aud.playbackRate = aspeed; render(true); return; }
  const vs = e.target.closest('[data-vspd]'); if (vs) { vspeed = +vs.dataset.vspd; store.set('vspeed', vspeed); render(true); return; }
  const rm = e.target.closest('[data-refm]'); if (rm) { refreshMin = +rm.dataset.refm; store.set('refmin', refreshMin); startRefresh(); render(true); return; }
  const hu = e.target.closest('[data-hup],[data-hdn]'); if (hu) { const n = +(hu.dataset.hup ?? hu.dataset.hdn); const m = hu.dataset.hup !== undefined ? n - 1 : n + 1; if (m >= 0 && m < hubOrder.length) { [hubOrder[n], hubOrder[m]] = [hubOrder[m], hubOrder[n]]; store.set('hubord', hubOrder); } render(true); return; }
  if (e.target.closest('#geobtn')) { askGeo(true); return; }
  if (e.target.closest('#installbtn')) { doInstall(); return; }
  if (e.target.closest('#clrbad')) { badYT.clear(); store.set('badyt', []); render(true); return; }
  if (e.target.closest('#clrrecent') || e.target.closest('#clrsearch')) { recentPl = []; store.set('recentpl', []); toast(L('✓ אויסגעמעקט', '✓ Cleared')); render(true); return; }
  if (e.target.closest('#testnotif')) { (async () => { if (await askNotif()) { const o = opt.notif; opt.notif = { km: true, shiur: true, news: true }; await notify('km', L(APP.yi, APP.en), L('אזוי וועט אויסזען א נאטיפיקעישן ✓', 'This is how a notification looks ✓'), '/#/settings'); opt.notif = o; } })(); return; }
  if (e.target.closest('#resetall')) { if (!confirm(L('צוריק צו די ערשטע סעטינגס? (די אפ וועט זיך לאדן פון נייעם)', 'Reset all settings? (the app reloads)'))) return; Object.keys(localStorage).filter((k) => k.startsWith('kh_')).forEach((k) => localStorage.removeItem(k)); location.hash = '#/'; location.reload(); return; }
  if (e.target.closest('#clrcache')) { (async () => { ['zdata', 'zshab', 'wx1', 'daf', 'wx'].forEach((k) => localStorage.removeItem('kh_' + k)); try { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch (x) {} try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); } catch (x) {} location.reload(); })(); }
});
document.addEventListener('change', (e) => {
  const d = e.target.dataset || {};
  if (d.hbox) { if (e.target.checked) homeHide.delete(d.hbox); else homeHide.add(d.hbox); store.set('hhide', [...homeHide]); return; }
  if (d.thide) { if (e.target.checked) tileHide.delete(d.thide); else tileHide.add(d.thide); store.set('thide', [...tileHide]); return; }
  if (d.ochk) { setOpt(d.ochk, e.target.checked); return; }
  if (d.zhide) { const s = new Set(opt.zhide); if (e.target.checked) s.delete(d.zhide); else s.add(d.zhide); setOpt('zhide', [...s]); return; }
  if (d.catoff) { const s = new Set(opt.catOff); if (e.target.checked) s.delete(d.catoff); else s.add(d.catoff); setOpt('catOff', [...s]); return; }
  if (d.srcoff) { const s = new Set(opt.srcOff); if (e.target.checked) s.delete(d.srcoff); else s.add(d.srcoff); setOpt('srcOff', [...s]); return; }
  if (d.notif) { (async () => { const want = e.target.checked; if (want && !(await askNotif())) { e.target.checked = false; return; } opt.notif = { ...opt.notif, [d.notif]: want }; store.set('opts', opt); regPeriodic(); })(); return; }
  if (e.target.id === 'optimg') { showImg = e.target.checked; store.set('img', showImg); Object.keys(textCache).forEach((k) => delete textCache[k]); }
  if (e.target.id === 'optsaver') { dataSaver = e.target.checked; store.set('saver', dataSaver); if (dataSaver) { showImg = false; store.set('img', false); } render(true); }
  if (e.target.id === 'optshorts') { showShorts = e.target.checked; store.set('shorts', showShorts); }
  if (e.target.id === 'optgra') { showGra = e.target.checked; store.set('showgra', showGra); }
  if (e.target.id === 'optnext') { autoNext = e.target.checked; store.set('autonext', autoNext); }
  if (e.target.id === 'optkm') { kmAlert = e.target.checked; store.set('kmalert', kmAlert); }
});
function skipLabels() { try { if (!$('#aback') || $('#aback').textContent === '⏮') return; $('#aback').textContent = '↺' + opt.skipB; $('#afwd').textContent = opt.skipF + '↻'; } catch (e) {} }

// ---------- install ----------
let deferred = null; let deferredOK = false;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function instText() { const it = $('#insttext'); if (it) it.innerHTML = deferredOK ? L('📲 דאונלאודן <b>שטעטעלע</b> אויפן טעלעפאן', '📲 Install <b>Shtetl</b> on your phone') : L('📲 <b>דאונלאודן:</b> Chrome ⋮ ← "Install app"', '📲 <b>Install:</b> Chrome ⋮ → "Install app"'); }
if (!standalone && !store.get('instx2', false)) $('#instbar').hidden = false;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; deferredOK = true; $('#instgo').hidden = false; instText(); if (!store.get('instx2', false)) $('#instbar').hidden = false; });
window.addEventListener('appinstalled', () => { $('#instbar').hidden = true; const fi = document.getElementById('frinst'); if (fi) fi.remove(); });
async function doInstall() { if (!deferred) { toast(L('Chrome ⋮ ← Install app', 'Chrome ⋮ → Install app / Add to Home screen')); return; } deferred.prompt(); await deferred.userChoice; deferred = null; $('#instbar').hidden = true; }
$('#instgo').addEventListener('click', doInstall);
$('#instx').addEventListener('click', () => { $('#instbar').hidden = true; store.set('instx2', true); });

function whenTxt(d) { const x = new Date(d); const today = new Date().toDateString() === x.toDateString(); return (today ? '' : x.toLocaleDateString(lang === 'en' ? 'en-US' : 'he-IL', { day: 'numeric', month: 'numeric' }) + ' ') + hhm(d); }
const windU = () => opt.wind || (tempC ? 'kmh' : 'mph');
let autoGeoAt = 0;
function autoGeo() { // "where I am" refreshes on its own each time the app opens (Settings → Places can turn it off)
  if (!navigator.geolocation || Date.now() - autoGeoAt < 5 * 60e3) return; autoGeoAt = Date.now();
  if (zplace && !zplace.gps) return; // he picked a fixed place: keep it
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = +pos.coords.latitude.toFixed(4); const lon = +pos.coords.longitude.toFixed(4); const o = ZP();
    if (o && o.gps && Math.abs(o.lat - lat) < 0.005 && Math.abs(o.lon - lon) < 0.005) return;
    setPlace({ n: 'וואו איך בין', e: 'My location', lat, lon, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York', gps: 1 });
  }, () => {}, { timeout: 15000, maximumAge: 5 * 60e3 });
}
// ---------- location: asked once, used for zmanim + weather ----------
function askGeo(force, cb) {
  if (!navigator.geolocation) return;
  if (!force && store.get('geoasked', false)) return;
  store.set('geoasked', true);
  $('#geoh').textContent = L('וואו זענט איר?', 'Where are you?'); $('#geop').textContent = L('כדי מען זאל קענען ווייזן די ריכטיגע זמנים און וועטער פאר וואו איר זענט. דריקט "Allow" אויף דעם קעסטל וואס קומט ארויס.', 'To show the right zmanim and weather for your place. Tap "Allow" on the box that comes up.');
  $('#geono').textContent = L('נעמען וויליאמסבורג', 'Use Williamsburg');
  $('#geoask').hidden = false;
  navigator.geolocation.getCurrentPosition((pos) => {
    $('#geoask').hidden = true;
    setPlace({ n: 'וואו איך בין', e: 'My location', lat: +pos.coords.latitude.toFixed(4), lon: +pos.coords.longitude.toFixed(4), tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York', gps: 1 }); toast(L('📍 די לאקעישן איז געסעיווט', '📍 Location saved')); if (cb) cb();
  }, () => { $('#geoask').hidden = true; if (force) toast(L('מען קען נישט באקומען די לאקעישן', 'Could not get your location')); }, { timeout: 20000, maximumAge: 6 * 3600e3 });
}
$('#geono').addEventListener('click', () => { $('#geoask').hidden = true; });


// ---------- now playing: a picture, the main topic in big, and the words written out as he talks (word by word) ----------
const npEl = document.createElement('section'); npEl.id = 'np'; npEl.className = 'np'; npEl.hidden = true;
npEl.innerHTML = `<div class="nptop"><button class="pbtn" id="npclose" aria-label="Smaller">⌄</button><span id="npsrc" dir="auto"></span></div><div class="nppic" id="nppic"><img id="npimg" alt=""><div class="npov"><b id="nphl" dir="auto"></b></div></div><div class="nptx" id="nptx" dir="rtl"></div>`;
document.body.appendChild(npEl);
let npItem = null; let npTx = null; let npKey = ''; let npWords = []; let npLast = -1; let npOpen = false; let txIdx = null;
const txBtn = document.createElement('button'); txBtn.className = 'pbtn'; txBtn.id = 'atxbtn'; txBtn.textContent = '📝'; txBtn.setAttribute('aria-label', 'Words'); $('#aclose').before(txBtn);
txBtn.addEventListener('click', () => { npOpen = !npOpen; npRender(); });
// v184 (the user Nov 3 12:12 AM "I'm going in to hear the news and making it big"): ⤢ on the player bar (or a tap on its title) opens the full-screen
// listen page — big picture, big title, big buttons (±30/60 s, speed, play) and the words scrolling along; ⌄ makes it small again
const bigBtn = document.createElement('button'); bigBtn.className = 'pbtn'; bigBtn.id = 'abig'; bigBtn.textContent = '⤢'; bigBtn.setAttribute('aria-label', 'Big'); $('#aclose').before(bigBtn);
const npBig = () => { npOpen = true; npRender(); };
bigBtn.addEventListener('click', npBig);
$('#audio .ameta').addEventListener('click', () => { if (!npOpen) npBig(); }); try { const th = document.getElementById('athumb'); if (th) th.addEventListener('click', () => { if (!npOpen) npBig(); }); } catch (e) {}
const mkSkip = (id, txt, s, before) => { const b = document.createElement('button'); b.className = 'pbtn npx'; b.id = id; b.textContent = txt; b.setAttribute('aria-label', (s > 0 ? '+' : '') + s + ' s'); b.addEventListener('click', () => { if (hearing) { if (s < 0) hearPrev(); else hearNext(); return; } try { aud.currentTime = Math.max(0, Math.min((aud.duration || 1e9) - 1, aud.currentTime + s)); } catch (e) {} }); before.parentNode.insertBefore(b, before); return b; };
// v193 (the user 11:43 AM screenshot "messy"): the extra ±60 buttons are gone — one clean row: −15 / play / +15, speed, timer
$('#npclose').addEventListener('click', () => { npOpen = false; npRender(); });
function txKeyOf(src) {
  try { let u = src || ''; const m = u.match(/[?&]u=([^&]+)/); if (m) u = decodeURIComponent(m[1]); if (/^\/api\/kh/.test(u)) return ''; u = u.split('?')[0]; if (/\/data\/en_audio\//.test(u)) return 'enst_' + u.split('/').pop().replace(/\.mp3$/i, ''); /* v178: per-story English audio */ let b = u.split('/').pop().replace(/\.(mp3|mp4|m4a|wav)$/i, ''); if (b.length < 8) b = u.split('/').slice(-3).join('_').replace(/\.(mp3|mp4|m4a|wav)$/i, ''); /*v3tx*/ return b.replace(/[^A-Za-z0-9_-]/g, '_'); } catch (e) { return ''; }
}
async function txLoad(key) {
  if (!key) return null;
  if (!txIdx || (!txIdx.has(key) && Date.now() - (txIdx._at || 0) > 120e3)) { try { const s = new Set(((await (await fetch('/tx/index.json', { cache: 'no-cache' })).json()).keys) || []); s._at = Date.now(); txIdx = s; } catch (e) { txIdx = txIdx || new Set(); } } // v176: re-read the index (new transcripts land every few minutes)
  if (!txIdx.has(key) && txIdx.has(key + '_wav')) key = key + '_wav'; // v176: .wav recordings are stored under …_wav (they had no karaoke)
  if (!txIdx.has(key) && !/^(ruen|enst)_/.test(key)) { /*v3tx2: shiur words made on the box are kept gzipped: /tx/z/<key>.json.gz, listed in /tx/z/index.json */
    try { if (!txLoad._z || (!txLoad._z.has(key) && Date.now() - txLoad._z._at > 120e3)) { const z = new Set(((await (await fetch('/tx/z/index.json', { cache: 'no-cache' })).json()).keys) || []); z._at = Date.now(); txLoad._z = z; } } catch (e) { txLoad._z = txLoad._z || Object.assign(new Set(), { _at: Date.now() }); }
    if (!txLoad._z.has(key)) return null;
    try { const b = new Uint8Array(await (await fetch('/tx/z/' + key + '.json.gz')).arrayBuffer()); const txt = (b[0] === 0x1f && b[1] === 0x8b) ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b); return JSON.parse(txt); } catch (e) { return null; } }
  try { return await (await fetch('/tx/' + key + '.json')).json(); } catch (e) { return null; }
}
// v195 (the user 12:55 "it's not typed up, I can't see what he is talking"): while a bulletin has no word-by-word text yet, show this part's headline + first line and Kol Mevaser's written news from the same hour
function kmWritten(i) { try {
  if (!kmTx && !kmWritten._lt) { kmWritten._lt = 1; kmTxLoad().then(() => { if (npItem === i) npRender(); }).catch(() => {}); }
  if (!bulPaper && !kmWritten._ld) { kmWritten._ld = 1; bulPaperLoad().then(() => { if (npItem === i) npRender(); }); }
  const bd = +(i._bd || i.d) || 0; const P = bulPaper || {}; const k = txKeyOf(i.a || ''); const e = P[k] || {};
  const own = (e.h || e.s) ? `<div class="npkm1">${e.h ? `<b>${esc(e.h)}</b>` : ''}${e.s ? `<p>${esc(e.s)}</p>` : ''}</div>` : '';
  const its = ((typeof kmTx !== 'undefined' && kmTx && kmTx.items) || []).filter((x) => x && x.t && bd && Math.abs(+x.d - bd) < 3 * 36e5 && !BANNED.test(x.t + ' ' + (x.x || ''))).sort((a, b) => Math.abs(+a.d - bd) - Math.abs(+b.d - bd)).slice(0, 8).sort((a, b) => +b.d - +a.d);
  if (!own && !its.length) return '';
  return `<div class="npkm">${own}${its.length ? `<div class="npkmh">📰 ${L('קול מבשר — געשריבענע נייעס פון יענער צייט', 'Kol Mevaser — written news from that time')}</div>` + its.map((x) => `<div class="npkmi"><small dir="ltr">${hhm(+x.d)}</small><b>${esc(x.t)}</b>${(x.s || x.x) ? `<p>${esc(x.s || String(x.x).split('\n')[0])}</p>` : ''}</div>`).join('') : ''}<p class="npnote">${L('מקור: קול מבשר', 'Source: Kol Mevaser')}${own ? '' : ' · ' + L('די ווערטער פון דער רעקארדינג ווערן נאך אויסגעשריבן', 'the recording\'s own words are still being written out')}</p></div>`;
} catch (e) { return ''; } }
function npShow(i, src) { npItem = i || npItem; if (opt.tx && (npItem && (npItem.s === 'km' || npItem.na || npItem.k || (storyAudio[npItem.u] && storyAudio[npItem.u].en) || SRC(npItem.s).cats && SRC(npItem.s).cats.includes('torah')))) npOpen = true; npSet(src); }
async function npSet(src) {
  const key = txKeyOf(src || aud.currentSrc || aud.getAttribute('src')); if (key === npKey && npTx) { npRender(); return; }
  npKey = key; npTx = null; npWords = []; npLast = -1; npRender();
  const t = await txLoad(key); if (key !== npKey) return;
  npTx = t; npRender();
}
aud.addEventListener('loadedmetadata', () => { const k = txKeyOf(aud.currentSrc); if (k && k !== npKey) npSet(aud.currentSrc); });
function npRender() {
  const showBarNow = !$('#audio').hidden;
  npEl.hidden = !(npOpen && showBarNow); document.body.classList.toggle('npopen', !npEl.hidden);
  txBtn.hidden = !opt.tx; txBtn.setAttribute('aria-pressed', String(npOpen));
  if (npEl.hidden) return;
  const i = npItem || {};
  const im0 = (i.s === 'km' && /^data:image\/svg/.test(i.im || '')) ? '' : (i.im || OGIMG[i.u] || (readItem && readItem.u === i.u && readItem.im) || ''); const pim = (typeof personImgUrl === 'function' && personImgUrl(i.s)) || ''; const kmE = i.s === 'km' ? ((bulPaper || {})[txKeyOf(i.a || aud.currentSrc || '')] || {}) : {}; let kmP0 = i.s === 'km' ? (kmE.im || (/^data:image\/svg/.test(i.im || '') ? '' : i.im) || '') : '';
  if (i.s === 'km' && !kmP0) { try { const bd = +(i._bd || i.d) || 0; const kl = kmBulList().find((x) => Math.abs(+x.d - bd) < 1000); if (kl) kmP0 = bulArt(kl).url || ''; } catch (e) {} } /* v199 (the user 2:24 PM): no photo of this part's own story → the bulletin's lead-story photo */ const kmP = /yiddish24/i.test(kmP0) ? '' : kmP0;
  const img0 = i.s === 'km' ? (showImg ? kmP : '') : (showImg && im0 && (SRC(i.s).img !== false || i._og || OGIMG[i.u]) ? im0 : (showImg && pim ? pim : (showImg && i._pic) || '/icons/icon-512.png')); // v196 (the user 1:34 PM): a Kol Mevaser recording = its story's real photo, else no picture (no symbol)
  const img = /yiddish24/i.test(img0 || '') ? '' : img0; // v197: never a Yiddish24 picture
  try { let cr = document.getElementById('npcr'); if (!cr) { cr = document.createElement('small'); cr.id = 'npcr'; cr.className = 'npcr'; $('#nppic .npov').appendChild(cr); } const crE = i.s === 'km' && img ? (Object.values(bulPaper || {}).find((e) => e && e.im === kmP) || {}) : {}; cr.textContent = (img && i.s === 'km' && crE.ps) ? '📷 ' + crE.ps : ''; } catch (e) {} // v197: the photo's news site, credited
  if (i.s === 'km' && !bulPaper && !npRender._bl) { npRender._bl = 1; bulPaperLoad().then(() => npRender()).catch(() => {}); }
  $('#nppic').classList.toggle('noimg', !img); if (!img) $('#npimg').removeAttribute('src'); // v184 (the user 12:12 AM: the app's own logo as the story picture): the story's list picture / topic photo before the logo
  if (img) $('#npimg').src = img; $('#nppic').classList.toggle('art', !!img && img.startsWith('/icons'));
  $('#nphl').textContent = (opt.txBig && npTx && npTx.headline) ? npTx.headline : ($('#atitle').textContent || i.T || i.t || '');
  $('#npsrc').textContent = $('#atitle').textContent || '';
  const box = $('#nptx');
  if (!opt.tx) { box.innerHTML = ''; return; }
  if (!npTx && i.s === 'km') { clearTimeout(npRender._rt); npRender._rt = setTimeout(() => { if (npItem === i && !npTx) { try { if (txIdx) txIdx._at = 0; } catch (e) {} const k = npKey; npKey = ''; npSet(aud.currentSrc || i.a); } }, 45e3); // v199: the spoken words appear by themselves as soon as they are written out
    const w = kmWritten(i); box.innerHTML = `<p class="npnone">${L('📝 די ווערטער פון דער רעקארדינג ווערן יעצט אויסגעשריבן — זיי קומען דא אין עטליכע מינוט, און די ווערטער ווערן געהיילייט ווען ער רעדט.', '📝 The words of this recording are being written out now — they appear here in a few minutes, highlighted as he speaks.')}</p>` + (w || ''); return; }
  if (!npTx && npKey && SRC(i.s).cats && SRC(i.s).cats.includes('torah')) { clearTimeout(npRender._rt); npRender._rt = setTimeout(() => { if (npItem === i && !npTx) { try { if (txIdx) txIdx._at = 0; } catch (e) {} npKey = ''; npSet(aud.currentSrc || i.a); } }, 90e3); /*v3tx: a shiur's words are written out by the box one after another; this one comes by itself */
    box.innerHTML = `<p class="npnone">📄 ${L('די ווערטער פון דעם שיעור ווערן יעצט אויסגעשריבן… זיי קומען דא אליין ווען זיי זענען גרייט.', 'The words of this shiur are being written out now… they will show up here by themselves when ready.')}${i.x && hebDominant(i.x) === (lang === 'yi') ? `<br><br><span class="npsum">${esc(cleanYi(i.x))}</span>` : ''}</p>`; return; }
  if (!npTx) { box.innerHTML = `<p class="npnone">${npKey ? L('📝 די ווערטער פון דעם זענען נאך נישט אויסגעשריבן.', '📝 No transcript for this one yet.') : L('📝 די ווערטער פון דעם זענען נאך נישט אויסגעשריבן.', '📝 No transcript for this one yet.')}${i.x && hebDominant(i.x) === (lang === 'yi') ? `<br><br><span class="npsum">${esc(cleanYi(i.x))}</span>` : ''}</p>`; return; }
  npWords = npTx.w || [];
  npSent = txSents(npWords); npLastS = -1; box.innerHTML = npWords.map((w, n) => `<span data-w="${n}" data-s="${npSent[n]}">${esc(w[2])}</span>`).join(' ') + `<p class="npnote">${L('אויסגעשריבן אויטאמאטיש — ס׳קען זיין טעותים.', 'Written out automatically — may have mistakes.')}</p>`;
  npLast = -1; npTick();
}
function npTick() {
  if (npEl.hidden || !npWords.length) return;
  const t = aud.currentTime; let lo = 0; let hi = npWords.length - 1; let k = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (npWords[m][0] <= t) { k = m; lo = m + 1; } else hi = m - 1; }
  if (k === npLast) return;
  const box = $('#nptx'); const prev = box.querySelector('.on'); if (prev) prev.classList.remove('on');
  if (k >= 0 && npSent[k] !== npLastS) { box.querySelectorAll('.son').forEach((e) => e.classList.remove('son')); box.querySelectorAll(`[data-s="${npSent[k]}"]`).forEach((e) => e.classList.add('son')); npLastS = npSent[k]; }
  box.querySelectorAll('.past').length; if (k >= 0) { const el = box.querySelector(`[data-w="${k}"]`); if (el) { el.classList.add('on'); if (npLast === -1 || Math.abs(k - npLast) > 0) { const r = el.getBoundingClientRect(); const br = box.getBoundingClientRect(); if (r.top < br.top + 20 || r.bottom > br.bottom - 40) box.scrollTop += r.top - br.top - box.clientHeight / 3; } } }
  npLast = k;
}
aud.addEventListener('timeupdate', npTick);
document.addEventListener('click', (e) => { // v175: tap a sentence of the transcript = play from there
  const sp = e.target.closest && e.target.closest('#nptx [data-s], #bptx [data-s]'); if (!sp) return;
  const inNp = !!sp.closest('#nptx'); const W = inNp ? npWords : bulWords; const S = inNp ? npSent : bulSent; const i = S.indexOf(+sp.dataset.s); if (i < 0 || !W[i]) return;
  const go = () => { try { aud.currentTime = Math.max(0, W[i][0] - 0.15); if (aud.paused) aud.play().catch(() => {}); } catch (x) {} };
  if (!inNp && bulKl && bulPlayingIdx(bulKl) !== bulCur) { bulPlayFrom(bulKl, bulCur); aud.addEventListener('loadedmetadata', go, { once: true }); } else go();
});
$('#aclose').addEventListener('click', () => { npOpen = false; npRender(); });


// v5: a locked, professional app feel — no text selection, no long-press menus, no zoom (search boxes stay editable)
(() => {
  const ed = (t) => t && t.closest && t.closest('input, textarea, [contenteditable="true"]');
  document.addEventListener('contextmenu', (e) => { if (!ed(e.target)) e.preventDefault(); });
  document.addEventListener('selectstart', (e) => { if (!ed(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (!ed(e.target)) e.preventDefault(); });
  document.addEventListener('copy', (e) => { if (!ed(e.target)) e.preventDefault(); });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1 && !(e.target.closest && e.target.closest('.leaflet-container'))) e.preventDefault(); }, { passive: false });
  let lastT = 0; document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastT < 300 && !ed(e.target) && !(e.target.closest && e.target.closest('.leaflet-container, button, a, input, label, select'))) e.preventDefault(); lastT = n; }, { passive: false });
})();
// ---------- boot ----------
applyLang(); applyOpts(); applyMode(); applyTheme();
loadNewsYi().then(() => { if (newsYi && (route[0] === 'c' || route[0] === 'h')) render(true); }); setInterval(() => loadNewsYi(), 10 * 60e3);
// v96 (the user 7:09/7:11 "the app keeps closing" — Android drops the page while he's out, and it came back on home): remember where he was and come back exactly there
const RESUME = (() => { const r = store.get('resume', null); return r && r.t && Date.now() - r.t < 8 * 3600e3 ? r : null; })();
const slimItem = (i) => { if (!i) return null; const o = {}; ['s', 'u', 't', 'T', 'd', 'im', 'na', 'a', 'h', 'sum', 'mv', 'vu', 'km', '_og'].forEach((k) => { if (i[k] !== undefined && i[k] !== null && i[k] !== '') o[k] = i[k]; }); if (typeof i.x === 'string') o.x = i.x.slice(0, 4000); return o; };
function saveResume() {
  try {
    const h = location.hash || '#/';
    const playing = aNow && aud.getAttribute('src') && aMode !== 'tts';
    store.set('resume', { t: Date.now(), h, y: Math.round(window.scrollY || 0), ri: route[0] === 'read' ? slimItem(readItem) : null,
      a: playing ? { i: slimItem(aNow), at: Math.floor(aud.currentTime || 0), pl: !aud.paused, q: (aQueue || []).slice(0, 40).map(slimItem) } : null });
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveResume(); });
window.addEventListener('pagehide', saveResume);
window.addEventListener('hashchange', () => setTimeout(saveResume, 300));
{ let st = 0; window.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(saveResume, 800); }, { passive: true }); }
setInterval(() => { if (aNow && !aud.paused) saveResume(); }, 5000);
if (false && RESUME && RESUME.h && RESUME.h !== '#/' && RESUME.h !== '#' && (!location.hash || location.hash === '#/' || location.hash === RESUME.h)) {
  if (RESUME.ri) readItem = RESUME.ri;
  if (location.hash !== RESUME.h) location.replace(RESUME.h);
  const y = RESUME.y || 0; if (y > 0) [600, 1500, 3000].forEach((ms) => setTimeout(() => { if ((location.hash || '#/') === RESUME.h && Math.abs(window.scrollY - y) > 40 && document.body.scrollHeight > y) window.scrollTo(0, y); }, ms));
}
if (RESUME && RESUME.a && RESUME.a.i && RESUME.a.i.a) setTimeout(() => { // the bar comes back where it was; one tap continues (the phone may not let it start by itself)
  try { if (aud.getAttribute('src')) return; const keepAuto = opt.autoplay; opt.autoplay = !!RESUME.a.pl; playAudio(RESUME.a.i, RESUME.a.at || -0, (RESUME.a.q || []).filter((x) => x && x.a)); opt.autoplay = keepAuto; } catch (e) {}
}, 900);
// v112 (the user 8:30 PM): every fresh open of the app starts on the home page — never the last screen. A quiet reload inside the same session (our auto-update) keeps its place.
try { if (location.hash && location.hash !== '#/') history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) {} // v116 (the user 8:49): EVERY load — reload, refresh, reopen — starts on home
window.addEventListener('hashchange', () => store.set('lastroute', location.hash.replace(/^#\/?/, '')));
// v117 (the user 8:54 PM "why is it opening to the last thing where I was"): on his phone, going back into the app is usually a RESUME of the live page (or a back-forward restore), not a load. After 20 s away it goes home — unless something is playing (audio, music, Kol Mevaser, a video or picture-in-picture), then it stays as it was.
function anyPlaying() {
  try {
    if (document.getElementById('mapov')) return true; // v213: the map is open over the app (maybe driving) — never reload under it
    if (aud && aud.getAttribute('src') && !aud.paused) return true;
    if (window.ShtetlMusic && window.ShtetlMusic.isPlaying && window.ShtetlMusic.isPlaying()) return true;
    if (hv && !hv.paused && !hv.ended) return true;
    if (yt && yt.getPlayerState) { const s = yt.getPlayerState(); if (s === 1 || s === 3) return true; }
    if (document.pictureInPictureElement) return true;
    if ('speechSynthesis' in window && speechSynthesis.speaking && !speechSynthesis.paused) return true;
    for (const m of document.querySelectorAll('audio,video')) if (!m.paused && !m.ended && m.currentSrc) return true;
  } catch (e) {}
  return false;
}
function goHomeFresh() {
  if (anyPlaying()) return false;
  try { const cc = document.getElementById('callconf'); if (cc) cc.remove(); } catch (e) {}
  try { gdvClose(); if (window.ShtetlAsk) window.ShtetlAsk.close(); } catch (e) {}
  try { const p = $('#player'); if (p && !p.hidden) { if (yt && yt.stopVideo) yt.stopVideo(); hv.pause(); p.hidden = true; p.classList.remove('mini'); } } catch (e) {}
  try { document.querySelectorAll('.overlay').forEach((o) => { if (o.id !== 'player') o.hidden = true; }); document.body.classList.remove('noscroll', 'hasmini'); } catch (e) {}
  try { if (location.hash && location.hash !== '#/' && location.hash !== '#') history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) {}
  try { render(true); } catch (e) {}
  window.scrollTo(0, 0); setTimeout(() => window.scrollTo(0, 0), 60);
  return true;
}
window.goHomeFresh = goHomeFresh;
{ let hidAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hidAt = Date.now(); return; }
    const away = hidAt ? Date.now() - hidAt : 0; hidAt = 0;
    if (away >= 20000) { goHomeFresh(); verCheck(); }
    if (away >= 10 * 60e3) { try { loadZmanim(); loadWeather(); } catch (e) {} } // v225: back after 10+ min: zmanim + weather fresh too (news/simchas already refresh on return)
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { goHomeFresh(); verCheck(); } });
}
// a stale old version can't hang on: on every return, ask the server which version is current; if it is newer and nothing plays, load it (a load always starts on home)
function verCheck() {
  fetch('/sw.js?vc=' + Date.now(), { cache: 'no-store' }).then((r) => r.text()).then((t) => {
    const m = /shtetl-v(\d+)/.exec(t || ''); const v = m ? +m[1] : 0;
    if (v > APPV && !anyPlaying() && Date.now() - (+sessionStorage.getItem('vcrl') || 0) > 60000) {
      sessionStorage.setItem('vcrl', String(Date.now()));
      try { navigator.serviceWorker && navigator.serviceWorker.getRegistration().then((r) => r && r.update()).catch(() => {}); } catch (e) {}
      setTimeout(() => location.reload(), 400);
    }
  }).catch(() => {});
}
setTimeout(verCheck, 4000);

fetch('/api/sources').then((r) => r.json()).then((j) => { j.sources.forEach((s) => { sources[s.k] = s; }); render(true); }).catch(() => {});
render();
setTimeout(() => { if (opt.geoOnOpen && store.get('geoasked', false) && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted') autoGeo(); }).catch(() => {}); else askGeo(false); }, 1200);
setInterval(() => { if (document.visibilityState === 'visible' && (opt.notif.shiur)) shiurCheck(); }, 30 * 60 * 1000); setTimeout(() => { if (opt.notif.shiur) shiurCheck(); }, 20000);
loadZmanim(); loadWeather(); loadNewsAudio(); loadStoryAudio();
const HOMELOAD = ['listen', 'news', 'interview', 'pod', 'video', 'torah', 'history', 'sci', 'tech'];
async function refresh(force) {
  await Promise.all(HOMELOAD.map((a) => getApi(a, force)));
  kmCheck(); notifCheck(); kmNowFill(); /*v310km*/
  if (document.activeElement && (document.activeElement.tagName === 'SELECT' || document.activeElement.tagName === 'INPUT')) return;
  if (!route[0] || (route[0] === 'c' && !hearing) || route[0] === 'km') render(true);
}
refresh();
loadDaf();
let refTimer = null;
function startRefresh() { clearInterval(refTimer); refTimer = setInterval(() => { if (document.visibilityState === 'visible') refresh(true); }, refreshMin * 60 * 1000); }
startRefresh();
// the Kol Mevaser bulletin is checked on its own every 2 minutes (it is small), so a new one shows up fast
setInterval(() => { if (document.visibilityState === 'visible') getApi('listen', true).then(() => { const before = kmTop; kmCheck(); kmNowFill(); /*v310km*/ if (kmTop !== before && (!route[0] || route[0] === 'km')) render(true); }); }, 2 * 60 * 1000);
setInterval(() => { loadZmanim(); loadWeather(); loadStoryAudio(); loadNewsAudio(); loadDaf(); }, 20 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refresh(); if (opt.geoOnOpen && ZP().gps) autoGeo(); } else if (!opt.bgplay) { try { hv.pause(); if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (e) {} } }); // v90: audio (music, shiurim, Kol Mevaser) never stops when he leaves the app
if ('speechSynthesis' in window) speechSynthesis.getVoices();
if ('serviceWorker' in navigator) { // v108: an installed app gets the new version right away (check on open + on return; one quiet reload only right after start, never mid-play)
  const T0 = Date.now(); const hadCtl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((r) => { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && r) r.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { try { if (hadCtl && aud.paused && !document.getElementById('mapov') && Date.now() - (+sessionStorage.getItem('swrl') || 0) > 30000) { sessionStorage.setItem('swrl', String(Date.now())); location.reload(); } /* v116: a new version takes over at once whenever nothing is playing */ } catch (e) {} });
}
// v57 (the user 4:50 "make everything like the music"): the boxes news / int / vid / tor open the browse module (site/browse/) — music-style home, people, search
var HUB_API = { news: ['news'], int: ['history', 'video', 'interview', 'pod'], ivid: ['video', 'interview', 'pod'], vid: ['video', 'interview', 'pod'], tor: ['torah'], sip: ['history', 'torah', 'pod'], sim: ['news', 'video', 'interview'] };
var browseMod = null;
function loadBrowse() {
  if (!browseMod) browseMod = new Promise((res, rej) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/browse/browse.css?v=' + APPV; document.head.appendChild(c);
    const sc = document.createElement('script'); sc.src = '/browse/browse.js?v=' + APPV; sc.onload = () => (window.ShtetlBrowse ? res(window.ShtetlBrowse) : rej(new Error('no module'))); sc.onerror = (e) => { browseMod = null; rej(e); }; document.head.appendChild(sc);
  });
  return browseMod;
}
function srcTitled(k, items) { return (items || []).map((i) => { const t = title(i) || (lang === 'yi' && isYiSrc(k) && SRC(k).lg === 'yi' ? i.t : null); return t ? { ...i, T: t } : null; }).filter(Boolean).filter((i) => !BANNED.test(i.T + ' ' + (i.x || ''))); }
function browseCtx(hub) {
  const H = HUBS.find((x) => x[0] === hub) || [];
  return {
    view, lang, L, esc, hub, name: L(H[1] || '', H[2] || ''), icon: H[3] || '',
    setHead, go: (p) => go(p), back: () => { location.hash = '#/'; }, toast,
    tiles: () => hubTiles(hub),
    feed: async (force) => { const acs = HUB_API[hub] || []; await Promise.all(acs.map((a) => getApi(a, force)));
      if (hub === 'sim') return (await getSimchas(force)).all;
      if (hub === 'sip') { // stories: every storyteller's own first page + any story found in the shiurim / history / podcast feeds
        const ks = Object.keys(sources).filter((k) => isSipSrc(k) && (lang === 'en' || isYiSrc(k)));
        await Promise.all(ks.map(async (k) => { if (force || !srcData[k] || Date.now() - srcData[k].at > 5 * 60e3) { try { const j = await (await fetch('/api/s/' + encodeURIComponent(k))).json(); srcData[k] = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; } catch (e) {} } }));
        const seen = new Set(); const all = ['history', 'torah', 'pod'].flatMap((k) => itemsFor(k, 'story') || []).filter(isStory).concat(ks.flatMap((k) => srcTitled(k, (srcData[k] || {}).items)));
        return all.filter((i) => i.u && !seen.has(i.u) && seen.add(i.u) && !opt.srcOff.includes(i.s)).sort((a, b) => (b.d || 0) - (a.d || 0));
      }
      const keys = hub === 'vid' || hub === 'ivid' ? ['video', 'interview', 'pod'] : hub === 'int' ? ['history', 'video', 'interview', 'pod'] : hub === 'tor' ? ['torah'] : ['news']; return keys.flatMap((k) => itemsFor(k) || []).filter((i) => !((hub === 'tor' || hub === 'int') && isStory(i))).map((i) => (hub === 'tor' && spkMain(i.s) !== i.s ? { ...i, s: spkMain(i.s) } : i)).sort((a, b) => (b.d || 0) - (a.d || 0)); },
    source: async (k, force) => { if (force || !srcData[k] || Date.now() - srcData[k].at > 5 * 60e3) { try { const j = await (await fetch('/api/s/' + encodeURIComponent(k))).json(); srcData[k] = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; } catch (e) { srcData[k] = srcData[k] || { items: [], at: 0 }; } } return { items: srcTitled(k, srcData[k].items), more: !!srcData[k].more }; },
    srcName: (k) => srcName(k), srcInfo: (k) => ({ ...SRC(k) }),
    img: (k) => (typeof SINGER_IMG !== 'undefined' && SINGER_IMG[k]) || (hubTiles(hub).find((x) => x.t === 'src:' + k) || {}).img || (PIMG && (SPK_MORE[k] || []).map((x) => PIMG[x]).find(Boolean)) || '',
    open: (i, list) => { if (list) cur = list; openItem(i); },
    openTile: (t) => openTile(t),
    cardHTML: (i, n) => rowHTML(i, n), // the app's own card, if the module wants it
    isVid: (i) => isVid(i), ago: (d) => ago(d), mmss: (x) => mmss(x),
    catCard: (i) => catCard(i, isVid(i), !isVid(i) && i.a),
    simchas: (force) => getSimchas(force), simDay: (r) => simDayWord(r),
    sceneVids: async (force) => { // v86 (the user 6:32 "random videos from the scenes"): Yiddish24's scene clips (flash news category 311) + "Zemel on the scene", newest first, streamed in-app
      const ks = ['y24n311']; /* v158: Zeml (y24v267) out of the news */ await Promise.all(ks.map(async (k) => { if (force || !srcData[k] || Date.now() - srcData[k].at > 5 * 60e3) { try { const j = await (await fetch('/api/s/' + k)).json(); srcData[k] = { items: j.items || [], at: Date.now(), more: !!j.more, p: 0 }; } catch (e) {} } }));
      const seen = new Set();
      return ks.flatMap((k) => ((srcData[k] || {}).items || []).map((x) => ({ ...x, vu: x.vu || x.mv, T: String(x.t || '').replace(/^\s*ווידיאו:\s*/, '') || 'ווידעא פון דארט' })))
        .filter((x) => x.vu && x.u && !seen.has(x.u) && seen.add(x.u) && !BANNED.test(x.t || '') && !BULNOW.test(x.t || '') && (!x.len || +x.len < 20 * 60))
        .sort((a, b) => (b.d || 0) - (a.d || 0)).slice(0, 16);
    },
    topNews: async (force) => { // v89: data/news_top.json (news_top_make.py, hourly): our own Yiddish headline + summary, checked picture
      try { const j = await (await fetch('/data/news_top.json?t=' + Math.floor(Date.now() / (force ? 1 : 300e3)))).json(); if (j && j.items) j.items = noTraffic(j.items); const seenIm = new Set(); const seenW = []; const wd = (t) => new Set(norm(t).split(' ').filter((w) => w.length > 2)); // v104: no duplicate stories across sources
      return (j.items || []).filter((x) => x.h && !BANNED.test(x.h + ' ' + (x.sum || '')) && !opt.srcOff.includes(x.s)).filter((x) => { if (x.im && seenIm.has(x.im)) return false; const w = wd(x.h); for (const v of seenW) { let c = 0; w.forEach((y) => { if (v.has(y)) c++; }); if (c >= 3 && c / Math.min(w.size, v.size) >= 0.5) return false; } if (x.im) seenIm.add(x.im); seenW.push(w); return true; }).map((x) => ({ ...x, T: x.h, im: x.im || '' })); } catch (e) { return []; }
    },
    bulletins: async () => { if (lang !== 'yi') return ''; if (!data.listen) await getApi('listen'); return bulBigHTML(true); },
    mine: () => { // v66: followed people + liked / my-list items that belong to this box
      const inHub = (k) => { if (!k) return false; if (hub === 'sip') return isSipSrc(k); if (hub === 'sim') return false; const c = SRC(k).cats || []; const want = { news: ['news', 'local'], vid: ['video', 'pod', 'interview'], ivid: ['video', 'pod', 'interview'], tor: ['torah'], int: ['history', 'video', 'pod', 'interview'] }[hub] || []; return c.some((x) => want.includes(x)) && !((hub === 'tor' || hub === 'int') && isSipSrc(k)); };
      const seen = new Set(); const its = [...store.get('favs', []), ...store.get('mylist', [])].map((x) => ({ ...x.i, T: x.i.T || x.i.t })).filter((i) => inHub(i.s) && i.u && !seen.has(i.u) && seen.add(i.u));
      return { people: follows().filter(inHub), items: its };
    },
  };
}
function openBrowse(hub, parts) {
  if (!window.ShtetlBrowse) view.innerHTML = '<div class="skel"></div>'.repeat(4);
  loadBrowse().then((B) => { if (route[0] === 'b' && route[1] === hub) B.route(parts, browseCtx(hub)); }).catch(() => { if (route[0] === 'b') location.replace('#/h/' + hub); });
}

// v56 (the user 4:45): a news card with no picture gets the article's own picture (heimish sites only; secular/translated news keeps the drawn category card)
var OGIMG = {}; try { OGIMG = JSON.parse(sessionStorage.getItem('kh_og') || '{}'); } catch (e) {}
var OGOK = /^https:\/\/(www\.)?(theyeshivaworld\.com|thelakewoodscoop\.com|monseyscoop\.com|matzav\.com|bechatzros\.com|yiddish24\.com|kolmevaser\.com)\//;
var ogBusy = 0; var ogQ = [];
function ogApply(u, im) {
  document.querySelectorAll('.th[data-og]').forEach((th) => { if (th.dataset.og !== u) return; th.removeAttribute('data-og'); if (!im) return; const ph = th.querySelector('.ph.catc'); if (!ph) return; const img = document.createElement('img'); img.loading = 'lazy'; img.alt = ''; img.src = im; img.onerror = () => { img.remove(); ph.hidden = false; }; ph.hidden = true; th.insertBefore(img, th.firstChild); });
  [cur, ...(Object.values(srcData || {}).map((d) => d.items || []))].forEach((l) => (l || []).forEach((x) => { if (x && x.u === u && im && !x.im) { x.im = im; x._og = 1; } }));
  if (route[0] === 'read' && readItem && readItem.u === u && im) { const h = view.querySelector('.hero2.catc'); if (h) { h.classList.remove('catc'); h.innerHTML = `<img src="${esc(im)}" alt="" onerror="this.remove()">`; h.style.cssText = 'min-height:0;height:auto'; } }
}
function ogPump() {
  while (ogBusy < 4 && ogQ.length) {
    const u = ogQ.shift(); if (u in OGIMG) { ogApply(u, OGIMG[u]); continue; } ogBusy++;
    fetch('/api/og?u=' + encodeURIComponent(u)).then((r) => r.json()).then((j) => { OGIMG[u] = j.im || ''; try { sessionStorage.setItem('kh_og', JSON.stringify(OGIMG)); } catch (e) {} ogApply(u, OGIMG[u]); }).catch(() => {}).finally(() => { ogBusy--; ogPump(); });
  }
}
var ogT = 0;
function ogScan() { clearTimeout(ogT); ogT = setTimeout(() => { if (!showImg) return; view.querySelectorAll('.th[data-og]:not([data-ogq])').forEach((th) => { const r = th.getBoundingClientRect(); if (r.top > innerHeight * 3) return; th.setAttribute('data-ogq', '1'); ogQ.push(th.dataset.og); }); if (route[0] === 'read' && readItem && !readItem.im && OGOK.test(readItem.u || '') && !(readItem.u in OGIMG)) ogQ.push(readItem.u); else if (route[0] === 'read' && readItem && OGIMG[readItem.u]) ogApply(readItem.u, OGIMG[readItem.u]); ogPump(); }, 250); }
new MutationObserver(ogScan).observe(view, { childList: true, subtree: true }); window.addEventListener('scroll', ogScan, { passive: true });

// ---------- v54: important numbers (tap to call) + phone books (the user 4:37) ----------
var NUMS = null; var BOOKS = null; var numPlace = store.get('numplace', 'wburg');
function loadNums() { if (NUMS) return Promise.resolve(NUMS); return fetch('/data/numbers.json?v=' + APPV).then((r) => r.json()).then((j) => (NUMS = j)).catch(() => (NUMS = { cats: [], places: [], items: [] })); }
function loadBooks() { if (BOOKS) return Promise.resolve(BOOKS); return fetch('/data/phonebooks.json?v=' + APPV).then((r) => r.json()).then((j) => (BOOKS = j)).catch(() => (BOOKS = { books: [] })); }
function numHit(n) { if (n.place === numPlace || n.place === 'nyc') return true; const p = (NUMS.places || []).find((x) => x.k === numPlace); return !!(p && n.em && (n.name_en || '').includes(p.en)); }
function numRow(n) { const nm = lang === 'en' ? n.name_en : n.name_yi; return `<a class="numrow${n.em ? ' em' : ''}" href="tel:${esc(n.tel || n.phone)}" aria-label="${L('רופן', 'Call')} ${esc(n.phone)}"><span class="nmt"><b dir="auto">${esc(nm)}</b><span class="nph" dir="ltr">${esc(n.phone)}</span>${n.note && lang === 'yi' ? `<small dir="auto">${esc(n.note)}</small>` : ''}</span><span class="callb">📞</span></a>`; }
function numPlaces() { return (NUMS.places || []).filter((p) => p.k !== 'nyc'); }
function homeNums() { // the strip at the bottom of home
  if (!NUMS) { loadNums().then(() => { if (!route[0]) { const x = $('#homenums'); if (x) x.outerHTML = homeNums(); } }); return '<div id="homenums"></div>'; }
  const its = NUMS.items.filter((n) => numHit(n) && (n.em || ['medical', 'shomrim', 'chaverim'].includes(n.cat))).sort((a, b) => (b.em || 0) - (a.em || 0)).filter((n, k, arr) => n.em || k < arr.filter((x) => x.em).length + 2);
  return `<div id="homenums" class="homenums"><div class="tileh">☎️ ${L('וויכטיגע נומערן', 'Important numbers')}</div>
    <div class="segtabs numtabs">${numPlaces().map((p) => `<button data-nplace="${p.k}" aria-pressed="${p.k === numPlace}">${esc(L(p.yi, p.en))}</button>`).join('')}</div>
    ${its.map(numRow).join('')}
    <div class="numbtns"><button class="pbtn" data-go="nums">☎️ ${L('אלע נומערן', 'All numbers')} ›</button><button class="pbtn" data-go="books">📒 ${L('טעלעפאן ביכער', 'Phone books')} ›</button></div></div>`;
}
async function renderNums() {
  setHead(L('וויכטיגע נומערן', 'Important numbers'));
  if (!NUMS) { view.innerHTML = '<div class="skel"></div><div class="skel"></div>'; await loadNums(); if (route[0] !== 'nums') return; }
  const its = NUMS.items.filter(numHit);
  view.innerHTML = (its.some((n) => n.em) ? `<div class="tileh">🚨 ${L('עמערדזשענסי', 'Emergency')}</div>${its.filter((n) => n.em).map(numRow).join('')}` : '') +
    `<button class="pbtn wide numsearchb" data-go="books" style="margin:12px 0">🔎 ${L('זוכט אין טעלעפאן בוך — א נאמען אדער ביזנעס', 'Search the phone book — a name or business')} ›</button>` +
    `<div class="segtabs numtabs">${numPlaces().map((p) => `<button data-nplace="${p.k}" aria-pressed="${p.k === numPlace}">${esc(L(p.yi, p.en))}</button>`).join('')}</div>` +
    (NUMS.cats || []).map((c) => { const r = its.filter((n) => n.cat === c.k && !n.em); return r.length ? `<div class="tileh">${c.ic} ${esc(L(c.yi, c.en))}</div>${r.map(numRow).join('')}` : ''; }).join('') +
    `<button class="pbtn wide" data-go="books" style="margin:14px 0">📒 ${L('טעלעפאן ביכער', 'Phone books')} ›</button><p class="foot">${L('יעדער נומער איז געטשעקט ביים מקור', 'Every number was checked on its source page')} · ${esc(NUMS.updated || '')}</p>`;
}
var jbdQ = ''; var jbdRes = null; var jbdT = 0;
async function renderBooks() {
  setHead(L('טעלעפאן ביכער', 'Phone books'));
  if (!BOOKS) { view.innerHTML = '<div class="skel"></div>'; await loadBooks(); await loadNums(); if (route[0] !== 'books') return; }
  if (route[1]) { // one book, open inside the app
    const b = BOOKS.books.find((x) => x.key === route[1]); if (!b) { location.replace('#/books'); return; }
    setHead(L(b.name_yi, b.name_en).split('–')[0].split('(')[0].trim());
    view.innerHTML = `<div class="bookwrap"><iframe class="bookfr" src="${esc(b.url)}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms"></iframe></div>`;
    return;
  }
  const inapp = BOOKS.books.filter((b) => b.key !== 'jbd' && /iframe/i.test(b.inapp || '') && /^https:/.test(b.url));
  view.innerHTML = `<div class="tileh">🔎 ${L('זוכט א נאמען אדער ביזנעס', 'Search a name or business')}</div>
    <div class="search"><input id="jbdq" type="search" dir="auto" value="${esc(jbdQ)}" placeholder="${L('למשל: ווייס, פיצא, הצלה…', 'e.g. Weiss, pizza, Hatzolah…')}"></div>
    <div class="segtabs numtabs">${numPlaces().map((p) => `<button data-nplace="${p.k}" aria-pressed="${p.k === numPlace}">${esc(L(p.yi, p.en))}</button>`).join('')}</div>
    <div id="jbdres">${jbdHTML()}</div>
    <div class="tileh">📒 ${L('ביכער', 'Books')}</div>
    ${inapp.map((b) => `<button class="bookb" data-go="books/${esc(b.key)}"><span class="bi">${b.kind === 'pdf' ? '📕' : '📒'}</span><span class="bt"><b dir="auto">${esc(L(b.name_yi, b.name_en))}</b>${b.note && lang === 'yi' ? `<small dir="auto">${esc(b.note.replace(/https?:\/\/\S+/g, ''))}</small>` : ''}</span><span class="hgo">›</span></button>`).join('')}
    <p class="foot">${L('די סערטש גייט גלייך דורך JBD; מיר סעיוון נישט זייערע ליסטס', 'Search runs live on JBD; nothing is stored')}</p>`;
}
function jbdHTML() {
  if (!jbdQ) return '';
  const ql = jbdQ.toLowerCase(); const dg = jbdQ.replace(/\D/g, '');
  const loc = NUMS ? NUMS.items.filter((n) => [n.name_yi, n.name_en, n.addr, n.note].some((x) => (x || '').toLowerCase().includes(ql)) || (window.VS && VS.hit([n.name_yi, n.name_en, n.addr, n.note].join(' '), jbdQ)) || (dg.length >= 3 && (n.phone || '').replace(/\D/g, '').includes(dg))) : [];
  const locH = loc.map(numRow).join('');
  if (jbdRes === null) return locH + '<div class="skel"></div>';
  if (!jbdRes.length && !loc.length) return `<p class="empty">${L('גארנישט געפונען', 'Nothing found')}</p>`;
  return locH + jbdList();
}
function jbdList() {
  return (jbdRes || []).slice(0, 40).map((x) => x.loc.filter((l) => l.tel).slice(0, 2).map((l) => `<a class="numrow" href="tel:${esc(l.tel)}"><span class="nmt"><b dir="auto">${esc(x.n)}</b><span class="nph" dir="ltr">${esc(l.tel)}</span><small dir="auto">${esc([l.p, l.a, x.cat].filter(Boolean).join(' · '))}</small></span><span class="callb">📞</span></a>`).join('')).join('');
}
var JBDLOC = { wburg: 5, bp: 1, monsey: 4, kj: 13 };
function jbdSearch() {
  const q = jbdQ; if (q.length < 2) { jbdRes = null; const r = $('#jbdres'); if (r) r.innerHTML = ''; return; }
  jbdRes = null; const r0 = $('#jbdres'); if (r0) r0.innerHTML = jbdHTML();
  const q2 = window.VS ? VS.other(q) : ''; // v236: also the other language (e.g. ווייס -> weisz)
  const one = (x) => fetch('/api/jbd?q=' + encodeURIComponent(x) + '&loc=' + (JBDLOC[numPlace] || '')).then((r) => r.json()).catch(() => ({ items: [] }));
  Promise.all([one(q), q2 ? one(q2) : Promise.resolve({ items: [] })]).then(([a, b]) => { const seen = new Set(); return { items: [].concat(a.items || [], b.items || []).filter((x) => { const k = (x.n || '') + '|' + ((x.loc && x.loc[0] && x.loc[0].tel) || ''); if (seen.has(k)) return false; seen.add(k); return true; }) }; }).then((j) => { if (q !== jbdQ) return; jbdRes = j.items || []; const r = $('#jbdres'); if (r) r.innerHTML = jbdHTML(); }).catch(() => { jbdRes = []; const r = $('#jbdres'); if (r) r.innerHTML = jbdHTML(); });
}
document.addEventListener('input', (e) => { if (e.target.id !== 'jbdq') return; jbdQ = e.target.value.trim(); clearTimeout(jbdT); jbdT = setTimeout(jbdSearch, 450); });
view.addEventListener('click', (e) => {
  const np = e.target.closest('[data-nplace]'); if (np) { numPlace = np.dataset.nplace; store.set('numplace', numPlace); if (!route[0]) { const x = $('#homenums'); if (x) x.outerHTML = homeNums(); } else if (route[0] === 'books') { renderBooks(); if (jbdQ) jbdSearch(); } else render(true); return; }
  const g = e.target.closest('[data-go]'); if (g && (route[0] === 'nums' || route[0] === 'books' || !route[0])) { go(g.dataset.go); }
});

// v57: while a story's own recording plays, its text on the reader page follows along (scrolls with the playback position)
var rdUserT = 0; window.addEventListener('touchmove', () => { rdUserT = Date.now(); }, { passive: true });
aud.addEventListener('timeupdate', () => {
  if (route[0] !== 'read' || !readItem || !aud.duration || !isFinite(aud.duration) || aud.paused || Date.now() - rdUserT < 5000 || document.body.classList.contains('npopen')) return;
  const cu = hearing && hearList[hearIdx] ? hearList[hearIdx].u : (npItem && npItem.u); if (cu !== readItem.u) return;
  const ab = view.querySelector('.abody'); if (!ab) return;
  const top = ab.getBoundingClientRect().top + window.scrollY; const span = Math.max(0, ab.scrollHeight - innerHeight * 0.5);
  window.scrollTo({ top: Math.max(0, top - 120 + span * (aud.currentTime / aud.duration)), behavior: 'smooth' });
});
// v51: English mode — the phone reads any text page aloud (Yiddish mode never uses the phone voice)
const EN_READ_ROUTES = ['read', 'b', 'c', 'bul', 'know', 'lev', 't', 'settings', 'chok', 'zman', 'wx', 'place', 'mizrach', 'papers'];
let enUtt = null; let enRate = +store.get('enrate', 1) || 1;
function enReadStop() { try { speechSynthesis.cancel(); } catch (e) {} enUtt = null; document.querySelectorAll('.enspk').forEach((x) => x.classList.remove('enspk')); const b = $('#enrgo'); if (b) b.textContent = '🔊'; const w0 = $('#enread'); if (w0) w0.classList.remove('on'); }
function enReadText() { const v = view.cloneNode(true); v.querySelectorAll('button,input,select,textarea,script,style,.skel,svg').forEach((x) => x.remove()); return (v.innerText || '').replace(/\s+\n/g, '\n').trim(); }
function enReadShow() {
  let w = $('#enread'); const on = lang === 'en' && 'speechSynthesis' in window && EN_READ_ROUTES.includes(route[0] || '') && !(route[0] === 'b' && !['news', 'tor'].includes(route[1])) && !(route[0] === 't' && !route[1]);
  if (!on) { if (w) { w.remove(); enReadStop(); } return; }
  if (w) return;
  w = document.createElement('div'); w.id = 'enread';
  w.innerHTML = '<button id="enrgo" aria-label="Read aloud">🔊</button><button class="sec" id="enrsp">' + enRate + '×</button><button class="sec" id="enrx" aria-label="Stop">■</button>';
  document.body.appendChild(w);
  w.addEventListener('click', (e) => {
    if (e.target.id === 'enrx') { enReadStop(); return; }
    if (e.target.id === 'enrsp') { enRate = enRate >= 2 ? 0.75 : enRate === 0.75 ? 1 : enRate + 0.25; store.set('enrate', enRate); e.target.textContent = enRate + '×'; if (enUtt) { enReadStop(); } return; }
    if (e.target.id !== 'enrgo') return;
    if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); e.target.textContent = '▶'; return; }
    if (speechSynthesis.paused) { speechSynthesis.resume(); e.target.textContent = '❚❚'; return; }
    try { stopMedia(); } catch (x) {}
    const SEL = 'h1,h2,h3,h4,summary,p,li,blockquote,.tileh,.numrow,.t,.x,.heb,.tl-heb,.card';
    let els = [...view.querySelectorAll(SEL)].filter((el) => !el.closest('button') && !el.querySelector(SEL) && (el.innerText || '').replace(/[\u0590-\u05FF]+/g, ' ').trim().length > 1);
    if (!els.length) els = [view];
    const queue = []; els.forEach((el) => split((el.innerText || '').replace(/[\u0590-\u05FF]+/g, ' ')).forEach((t) => queue.push([el, t]))); let k = 0;
    const vs = speechSynthesis.getVoices(); const male = vs.find((v) => isMaleEn(v)); if (!male) { toast('No male English voice on this phone'); return; } // v175: men's voices only, never a fallback
    const mark = (el) => { view.querySelectorAll('.enspk').forEach((x) => x.classList.remove('enspk')); if (el && el !== view) { el.classList.add('enspk'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
    const next = () => { if (k >= queue.length) { mark(null); enReadStop(); return; } const [el, t] = queue[k++]; const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; if (male) u.voice = male; u.rate = enRate; u.onstart = () => mark(el); u.onend = () => { if (enUtt === u) next(); }; enUtt = u; speechSynthesis.speak(u); };
    e.target.textContent = '❚❚'; w.classList.add('on'); next();
  });
}
window.addEventListener('hashchange', () => { enReadStop(); setTimeout(enReadShow, 60); });
setTimeout(enReadShow, 800);

// v66 (the user 5:20 "the player at the bottom like in music"): the audio bar is a music-style mini player — picture, title, ▶, ✕ on one row with a thin progress line; tap it for the full now-playing screen (all the buttons are there)
(function () {
  const a = $('#audio'); if (!a || document.getElementById('athumb')) return;
  const im = document.createElement('img'); im.id = 'athumb'; im.alt = ''; a.insertBefore(im, a.firstChild);
  const setThumb = () => { try { const i = npItem || {}; let u = i.im || OGIMG[i.u] || ''; if (i.s === 'km') { u = (((bulPaper || {})[txKeyOf(i.a || '')] || {}).im) || (/^data:image\/svg/.test(u) ? '' : u); if (/yiddish24/i.test(u || '')) u = ''; im.hidden = !u; if (!u) return; im.src = u; im.classList.remove('art'); return; } im.hidden = false; if (!u) u = personImgUrl(i.s) || ''; im.src = u || '/icons/icon-192.png?v=134'; im.classList.toggle('art', !u); } catch (e) {} };
  new MutationObserver(setThumb).observe($('#atitle'), { childList: true, characterData: true, subtree: true });
  const openNp = () => { if (!opt.tx) { opt.tx = true; try { store.set('opts', opt); } catch (e) {} } npOpen = true; npRender(); };
  a.querySelector('.ameta').addEventListener('click', openNp); im.addEventListener('click', openNp);
})();

// v76: a number is never dialled by one tap — first a confirm sheet (the user 5:43 PM: "not safe, I could press it by mistake")
function confirmCall(num, name) {
  const old = document.getElementById('callconf'); if (old) old.remove();
  const d = document.createElement('div'); d.id = 'callconf'; d.className = 'callconf'; d.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
  d.innerHTML = `<div class="ccbg" data-ccno></div><div class="ccsheet" role="dialog" aria-modal="true"><div class="cct">📞 ${L('רופן', 'Call')} <b dir="auto">${esc(name || '')}</b>?</div><div class="ccn" dir="ltr">${esc(num)}</div><div class="ccbtns"><button class="ccyes">✓ ${L('רופן', 'Call')}</button><button class="ccno" data-ccno>✕ ${L('נישט', 'No')}</button></div></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', (e) => {
    if (e.target.closest('.ccyes')) { d.remove(); location.href = 'tel:' + String(num).replace(/[^\d+*#]/g, ''); return; }
    if (e.target.closest('[data-ccno]')) d.remove();
  });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="tel:"]'); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  const nm = a.querySelector('b'); const ph = a.querySelector('.nph');
  confirmCall(ph ? ph.textContent.trim() : a.getAttribute('href').slice(4), nm ? nm.textContent.trim() : '');
}, true);


// v77 (the user 5:41 PM "the Torah, the Chumash, the Gemara — actual books"): 📚 ספרים box, music-style home — a shelf per category, every sefer opens inside the app
var SEF_SHELVES = [
  ['chumash', '📜 חומש מיט רש״י', 'Chumash with Rashi', '#7a4b2a', [['Genesis', 'בראשית'], ['Exodus', 'שמות'], ['Leviticus', 'ויקרא'], ['Numbers', 'במדבר'], ['Deuteronomy', 'דברים']]],
  ['tehillim', '🕊️ תהלים', 'Tehillim', '#2f5d8a', [['Psalms', 'תהלים'], ['Psalms 119', 'קאפיטל קי״ט'], ['Psalms 1', 'ספר ראשון'], ['Psalms 42', 'ספר שני'], ['Psalms 73', 'ספר שלישי'], ['Psalms 90', 'ספר רביעי'], ['Psalms 107', 'ספר חמישי']]],
  ['neviim', '📖 נביאים', 'Neviim', '#5b4a8a', [['Joshua', 'יהושע'], ['Judges', 'שופטים'], ['I Samuel', 'שמואל א'], ['II Samuel', 'שמואל ב'], ['I Kings', 'מלכים א'], ['II Kings', 'מלכים ב'], ['Isaiah', 'ישעיה'], ['Jeremiah', 'ירמיה'], ['Ezekiel', 'יחזקאל'], ['Hosea', 'הושע'], ['Joel', 'יואל'], ['Amos', 'עמוס'], ['Obadiah', 'עובדיה'], ['Jonah', 'יונה'], ['Micah', 'מיכה'], ['Nahum', 'נחום'], ['Habakkuk', 'חבקוק'], ['Zephaniah', 'צפניה'], ['Haggai', 'חגי'], ['Zechariah', 'זכריה'], ['Malachi', 'מלאכי']]],
  ['ksuvim', '📖 כתובים', 'Kesuvim', '#3d6b55', [['Proverbs', 'משלי'], ['Job', 'איוב'], ['Song of Songs', 'שיר השירים'], ['Ruth', 'רות'], ['Lamentations', 'איכה'], ['Ecclesiastes', 'קהלת'], ['Esther', 'אסתר'], ['Daniel', 'דניאל'], ['Ezra', 'עזרא'], ['Nehemiah', 'נחמיה'], ['I Chronicles', 'דברי הימים א'], ['II Chronicles', 'דברי הימים ב']]],
  ['bavli', '📚 גמרא (בבלי)', 'Gemara (Bavli)', '#6b2f2f', [['Berakhot', 'ברכות'], ['Shabbat', 'שבת'], ['Eruvin', 'עירובין'], ['Pesachim', 'פסחים'], ['Yoma', 'יומא'], ['Sukkah', 'סוכה'], ['Beitzah', 'ביצה'], ['Rosh Hashanah', 'ראש השנה'], ['Taanit', 'תענית'], ['Megillah', 'מגילה'], ['Moed Katan', 'מועד קטן'], ['Chagigah', 'חגיגה'], ['Yevamot', 'יבמות'], ['Ketubot', 'כתובות'], ['Nedarim', 'נדרים'], ['Nazir', 'נזיר'], ['Sotah', 'סוטה'], ['Gittin', 'גיטין'], ['Kiddushin', 'קידושין'], ['Bava Kamma', 'בבא קמא'], ['Bava Metzia', 'בבא מציעא'], ['Bava Batra', 'בבא בתרא'], ['Sanhedrin', 'סנהדרין'], ['Makkot', 'מכות'], ['Shevuot', 'שבועות'], ['Avodah Zarah', 'עבודה זרה'], ['Horayot', 'הוריות'], ['Zevachim', 'זבחים'], ['Menachot', 'מנחות'], ['Chullin', 'חולין'], ['Bekhorot', 'בכורות'], ['Arakhin', 'ערכין'], ['Temurah', 'תמורה'], ['Keritot', 'כריתות'], ['Meilah', 'מעילה'], ['Tamid', 'תמיד'], ['Niddah', 'נדה']]],
  ['mishna', '📗 משניות', 'Mishnayos', '#2f6b6b', [['Mishnah Berakhot', 'ברכות'], ['Mishnah Peah', 'פאה'], ['Mishnah Demai', 'דמאי'], ['Mishnah Kilayim', 'כלאים'], ['Mishnah Sheviit', 'שביעית'], ['Mishnah Terumot', 'תרומות'], ['Mishnah Maasrot', 'מעשרות'], ['Mishnah Maaser Sheni', 'מעשר שני'], ['Mishnah Challah', 'חלה'], ['Mishnah Orlah', 'ערלה'], ['Mishnah Bikkurim', 'ביכורים'], ['Mishnah Shabbat', 'שבת'], ['Mishnah Eruvin', 'עירובין'], ['Mishnah Pesachim', 'פסחים'], ['Mishnah Shekalim', 'שקלים'], ['Mishnah Yoma', 'יומא'], ['Mishnah Sukkah', 'סוכה'], ['Mishnah Beitzah', 'ביצה'], ['Mishnah Rosh Hashanah', 'ראש השנה'], ['Mishnah Taanit', 'תענית'], ['Mishnah Megillah', 'מגילה'], ['Mishnah Moed Katan', 'מועד קטן'], ['Mishnah Chagigah', 'חגיגה'], ['Mishnah Yevamot', 'יבמות'], ['Mishnah Ketubot', 'כתובות'], ['Mishnah Nedarim', 'נדרים'], ['Mishnah Nazir', 'נזיר'], ['Mishnah Sotah', 'סוטה'], ['Mishnah Gittin', 'גיטין'], ['Mishnah Kiddushin', 'קידושין'], ['Mishnah Bava Kamma', 'בבא קמא'], ['Mishnah Bava Metzia', 'בבא מציעא'], ['Mishnah Bava Batra', 'בבא בתרא'], ['Mishnah Sanhedrin', 'סנהדרין'], ['Mishnah Makkot', 'מכות'], ['Mishnah Shevuot', 'שבועות'], ['Mishnah Eduyot', 'עדיות'], ['Mishnah Avodah Zarah', 'עבודה זרה'], ['Pirkei Avot', 'אבות'], ['Mishnah Horayot', 'הוריות'], ['Mishnah Zevachim', 'זבחים'], ['Mishnah Menachot', 'מנחות'], ['Mishnah Chullin', 'חולין'], ['Mishnah Bekhorot', 'בכורות'], ['Mishnah Arakhin', 'ערכין'], ['Mishnah Temurah', 'תמורה'], ['Mishnah Keritot', 'כריתות'], ['Mishnah Meilah', 'מעילה'], ['Mishnah Tamid', 'תמיד'], ['Mishnah Middot', 'מדות'], ['Mishnah Kinnim', 'קינים'], ['Mishnah Kelim', 'כלים'], ['Mishnah Oholot', 'אהלות'], ['Mishnah Negaim', 'נגעים'], ['Mishnah Parah', 'פרה'], ['Mishnah Tahorot', 'טהרות'], ['Mishnah Mikvaot', 'מקואות'], ['Mishnah Niddah', 'נדה'], ['Mishnah Makhshirin', 'מכשירין'], ['Mishnah Zavim', 'זבים'], ['Mishnah Tevul Yom', 'טבול יום'], ['Mishnah Yadayim', 'ידים'], ['Mishnah Oktzin', 'עוקצין']]],
  ['halacha', '⚖️ שולחן ערוך און הלכה', 'Shulchan Aruch & halacha', '#4a5560', [['Kitzur Shulchan Arukh', 'קיצור שולחן ערוך'], ['Shulchan Arukh, Orach Chayim', 'שו״ע אורח חיים'], ['Mishnah Berurah', 'משנה ברורה'], ['Shulchan Arukh, Yoreh De\'ah', 'שו״ע יורה דעה'], ['Shulchan Arukh, Even HaEzer', 'שו״ע אבן העזר'], ['Shulchan Arukh, Choshen Mishpat', 'שו״ע חושן משפט'], ['Chayyei Adam', 'חיי אדם'], ['Chafetz Chaim', 'חפץ חיים']]],
  ['musar', '💡 מוסר און מדרש', 'Musar & Midrash', '#7a6a2a', [['Mesillat Yesharim', 'מסילת ישרים'], ['Duties of the Heart', 'חובות הלבבות'], ['Orchot Tzadikim', 'ארחות צדיקים'], ['Shemirat HaLashon', 'שמירת הלשון'], ['Kav HaYashar', 'קב הישר'], ['Bereshit Rabbah', 'מדרש רבה'], ['Midrash Tanchuma', 'מדרש תנחומא']]],
];
var TEH_DAY = [0, [1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59], [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103], [104, 105], [106, 107], [108, 112], [113, 118], [119, 119], [119, 119], [120, 134], [135, 139], [140, 144], [145, 150]];
function hebDayNum() { try { return +new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' }).format(new Date()); } catch (e) { return 1; } }
var SEF_HE = {}; SEF_SHELVES.forEach((sh) => sh[4].forEach((b) => { SEF_HE[b[0]] = b[1]; }));
function sefCard(ref, title, sub, col, extra) { return `<button class="sfh-card" data-sfopen="${esc(ref)}"${extra || ''} style="--c:${col}"><span class="sfh-cov"><b dir="rtl">${esc(title)}</b></span>${sub ? `<small dir="auto">${esc(sub)}</small>` : ''}</button>`; }
function sefMini(ref, title, sub, col, extra) { return `<button class="sfh-mini" data-sfopen="${esc(ref)}"${extra || ''} style="--c:${col}"><i></i><b dir="rtl">${esc(title)}</b>${sub ? `<small dir="auto">${esc(sub)}</small>` : ''}</button>`; } /*v358: compact rows on the sef home top (the user Dec 3 8:54 AM: not large covers)*/
async function renderSefHome() {
  if (!SEF_SHELVES || !TEH_DAY) { setTimeout(() => { if (route[0] === 'sef') renderSefHome(); }, 0); return; }
  setHead(L('ספרים', 'Seforim'));
  const recent = store.get('sefrecent', null) || (() => { try { return JSON.parse(localStorage.getItem('kh_sefrecent') || '[]'); } catch (e) { return []; } })();
  const hd = hebDayNum(); const td = TEH_DAY[hd] || TEH_DAY[1];
  const dref = dafData && dafData.ref ? dafData.ref : '';
  const today = sefMini('chumash', L('פרשת השבוע', 'This week\'s parsha'), L('חומש מיט רש״י', 'with Rashi'), '#7a4b2a', ' data-rashi="1"') +
    ''/*ndy*/ +
    sefMini('Psalms ' + td[0], L('תהלים פון היינט', "Today's Tehillim"), hd === 25 ? 'קי״ט א–צ״ו' : hd === 26 ? 'קי״ט צ״ז–קע״ו' : L('קאפיטל ', 'Ch. ') + td[0] + '–' + td[1], '#2f5d8a') +
    sefMini('Pirkei Avot', L('פרקי אבות', 'Pirkei Avos'), '', '#2f6b6b');
  const rec = (recent || []).filter((x) => x && x.ref).slice(0, 8);
  view.innerHTML = `<div class="sfh">
    <form class="sfh-search" id="sfhq"><input type="search" dir="auto" placeholder="${L('🔎 זוכט א ספר אדער א פסוק…', '🔎 Find a sefer or a passuk…')}"><button type="submit">${L('זוכן', 'Go')}</button></form><div id="sfcatres"></div>
    ${rec.length ? `<div class="sfh-sh"><div class="sfh-h">⏱️ ${L('ווייטער לערנען', 'Continue learning')}</div><div class="sfh-list">${rec.map((x) => sefMini(x.ref, SEF_HE[x.book] || x.he || x.book || x.ref, x.he && SEF_HE[x.book] ? x.he : '', '#555')).join('')}</div></div>` : ''}
    <div class="sfh-sh"><div class="sfh-h">📅 ${L('היינט', 'Today')}</div><div class="sfh-list">${today}</div></div>
    ${tsBoxes()/*tursa3*/}
    ${sefCatHome()}
    ${''/* v248torah (the user Nov 8 8:36 PM 'combine the old Torah with the new, doubles in garbage'): the old v77 shelves + the extra תפילה shelf are gone — the same seforim are in 📚 אלע ספרים above, the tefillos in 📖 תורה → 🙏 תפילה */}
    <button class="pbtn wide" data-sfopen="" style="margin:14px 0">📚 ${L('די גאנצע לייברערי', 'The whole library')} ›</button>
    ${''}<p class="foot">${L('דער טעקסט קומט פון ספריא (sefaria.org), מען לערנט גלייך אין די אפ', 'Texts from Sefaria, read inside the app')}</p></div>`;
  if (route[1] === 'q') { const inp = view.querySelector('#sfhq input'); if (inp) setTimeout(() => inp.focus(), 60); }
}
view.addEventListener('submit', (e) => { if (e.target.id !== 'sfhq') return; e.preventDefault(); const q = (e.target.querySelector('input').value || '').trim(); if (q) go('sf/' + encodeURIComponent('?' + q)); });
view.addEventListener('click', (e) => {
  if (route[0] !== 'sef') return; const c = e.target.closest('[data-sfopen]'); if (!c) return;
  if (c.dataset.rashi) { try { localStorage.setItem('kh_sefrashi', 'true'); } catch (er) {} }
  const r = c.dataset.sfopen; go(r ? 'sf/' + encodeURIComponent(r) : 'sf');
});


// ===== v124: friends copy (window.SHTETL_FRIEND, set by the server on shtetl-chaverim) + Torah "ask Tab" bubble (owner copy only) =====
(function () {
  const FR = !!window.SHTETL_FRIEND;
  if (FR) {
    document.documentElement.classList.add('friend');
    const st = document.createElement('style'); st.textContent = '.friend .owneronly{display:none!important}'; document.head.appendChild(st);
    // a friend can sign out from Settings
    window.addEventListener('hashchange', () => setTimeout(() => {
      if (location.hash.indexOf('#/settings') !== 0 || document.getElementById('frout')) return;
      const v = document.getElementById('view'); if (!v) return;
      v.insertAdjacentHTML('beforeend', '<p class="srow" style="text-align:center"><button class="chip" id="frout">' + L('ארויסגיין פון די אפ', 'Sign out') + '</button></p>');
      document.getElementById('frout').onclick = () => { if (confirm(L('ארויסגיין? מען דארף נאכדעם נאכאמאל אריינלייגן אימעיל און קאד.', 'Sign out?'))) location.href = '/auth/logout'; };
    }, 400));
    // v214 (the user Nov 4 12:59/1:11 PM 'it disappeared'): the דיין ask-circle shows on the friends copy too (the user's own copy)
  }
  const TORAH = ['sf', 'sef', 'daf', 'siddur', 'chok', 'torah', 'shas'];
  const isTorah = () => { const r = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); return TORAH.includes(r[0]) || (r[0] === 'c' && r[1] === 'torah') || ((r[0] === 'h' || r[0] === 'b') && r[1] === 'tor') || (r[0] === 's' && typeof TORAH_SRC !== 'undefined' && TORAH_SRC.some((x) => x[0] === r[1])) || r[0] === 'chu'; };
  const ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.4 7.6C8.4 4.3 9.9 2.8 12 2.8s3.6 1.5 3.6 4.8z" fill="currentColor"/><path d="M4.6 8.4c0-.9 3.3-1.2 7.4-1.2s7.4.3 7.4 1.2-3.3 1.1-7.4 1.1-7.4-.2-7.4-1.1z" fill="currentColor"/><path d="M8.9 9.7c-.3 1.2-.3 2.4.1 3.5M15.1 9.7c.3 1.2.3 2.4-.1 3.5"/><path d="M9 13.1c-.1 3.3 1 6 3 7.5 2-1.5 3.1-4.2 3-7.5-.9.7-1.9 1-3 1s-2.1-.3-3-1z"/><path d="M10.7 15.3c.1 1.4.5 2.6 1.3 3.5.8-.9 1.2-2.1 1.3-3.5"/><path d="M7.9 9.8c-.8 1-.9 2.3-.3 3.3.5.8-.2 1.5-.8 1.1M16.1 9.8c.8 1 .9 2.3.3 3.3-.5.8.2 1.5.8 1.1"/><path d="M3.8 22.4c.7-2.6 2.6-4.1 5.3-4.6M20.2 22.4c-.7-2.6-2.6-4.1-5.3-4.6"/></svg>'; // v128 (the user 10:15 PM): a heimish rov — hat, beard, peyos; no face details
  const css = document.createElement('style');
  css.textContent = '#tabask{position:fixed;right:10px;bottom:78px;z-index:10000;width:58px;height:58px;opacity:.92;border-radius:50%;border:1.5px solid #e2b860;background:rgba(30,20,72,.58);color:#ffd77a;box-shadow:0 6px 18px rgba(10,5,40,.4),0 0 12px -4px rgba(255,210,120,.5);display:flex;align-items:center;justify-content:center;padding:0;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#tabask[hidden]{display:none}html.dark #tabask{background:rgba(30,34,48,.94);color:#cfd8ff;border-color:rgba(255,255,255,.15)}' +
    'body.hasask #view{padding-bottom:112px}body.hasask #view>*:last-child{margin-bottom:24px}#tabask svg{width:34px;height:34px;stroke-width:1.4}#tabasks{position:fixed;inset:0;z-index:10001;background:rgba(10,14,30,.42);display:flex;align-items:flex-end}#tabasks[hidden]{display:none}#tabasks .sh{width:100%;background:#fff;color:#141a2e;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -6px 30px rgba(0,0,0,.18)}#tabasks .ctx{font-size:12.5px;color:#5b6275;margin:2px 0 10px}#tabasks textarea{width:100%;min-height:96px;font:inherit;font-size:16px;padding:10px;border:1px solid #d6d9e2;border-radius:12px;resize:vertical;box-sizing:border-box}#tabasks .bb{display:flex;gap:8px;margin-top:10px}#tabasks .bb button{flex:1;padding:12px;border-radius:12px;font:inherit;font-weight:700;border:1px solid #d6d9e2;background:#fff;color:#141a2e}#tabasks .bb .snd{background:#1f3a8a;color:#fff;border-color:#1f3a8a}html.dark #tabasks .sh{background:#1c2030;color:#eef}html.dark #tabasks textarea{background:#11141f;color:#eef;border-color:#333a50}';
  document.head.appendChild(css);
  const css2 = document.createElement('style'); css2.textContent = '#tabask{flex-direction:column;gap:0}#tabask svg{width:28px!important;height:28px!important}#tabask .tabask-l{font:700 11px/1 system-ui,sans-serif;margin-top:1px;color:#ffd77a}#tabasks .tabask-n{margin:4px 0 8px;font-size:13px;color:#5a6075}#tabasks .log{max-height:36vh;overflow-y:auto;margin:6px 0;display:flex;flex-direction:column;gap:6px}#tabasks .log:empty{display:none}#tabasks .qa{padding:8px 10px;border-radius:12px;font-size:15px;line-height:1.45;white-space:pre-wrap}#tabasks .qa.q{background:#1f3a8a;color:#fff;align-self:flex-start;max-width:88%}#tabasks .qa.a{background:#f0e9d8;color:#1c1c1c;align-self:flex-end;max-width:94%}#tabasks .qa.wait{opacity:.55;font-style:italic}html.dark #tabasks .qa.a{background:#2a3040;color:#eef}body.hasask #view{padding-right:56px}'; document.head.appendChild(css2);
  const b = document.createElement('button'); b.id = 'tabask'; b.hidden = true; b.setAttribute('aria-label', L('דיין — פרעגט א שאלה', 'Dayan — ask a question')); b.innerHTML = ICON + '<span class="tabask-l">' + L('דיין', 'Dayan') + '</span>'; document.body.appendChild(b);
  const sh = document.createElement('div'); sh.id = 'tabasks'; sh.hidden = true;
  sh.innerHTML = '<div class="sh" role="dialog"><b>⚖️ ' + L('דיין — פרעגט א שאלה', 'Dayan — ask a question') + '</b><p class="tabask-n">' + L('איר באקומט א תשובה מיט מקורות. פאר א פסק הלכה למעשה — פרעגט א רב.', 'You get an answer with sources. For a real psak — ask a rav.') + '</p><div class="ctx" id="tabaskctx"></div><div class="log" id="tabasklog"></div><textarea id="tabaskq" dir="auto" placeholder="' + L('פרעגט א שאלה…', 'Ask a question…') + '"></textarea><div class="bb"><button class="snd" id="tabaskgo">' + L('שיקן', 'Send') + '</button><button id="tabaskx">' + L('צומאכן', 'Cancel') + '</button></div></div>';
  document.body.appendChild(sh);
  function where() {
    const gt = document.querySelector('.gdv .gdv-t'); if (gt) { const sm = gt.querySelector('small'); const mname = (gt.firstChild && gt.firstChild.nodeType === 3 ? gt.firstChild.textContent : '').replace(/\s*\S+[.:]\s*$/, '').trim(); return ('גמרא ' + mname + ' ' + (sm ? sm.textContent : '')).replace(/\s+/g, ' ').trim(); }
    const parts = []; const vt = document.getElementById('vtitle'); if (vt && !vt.hidden && vt.textContent.trim()) parts.push(vt.textContent.trim());
    const v = document.getElementById('view');
    const hd = v && v.querySelector('.sfr-title, .rtitle, .sftitle, .dafhead, h2, h3'); if (hd && hd.textContent.trim() && !parts.includes(hd.textContent.trim())) parts.push(hd.textContent.trim());
    let s = parts.join(' · ').replace(/\s+/g, ' ').slice(0, 90);
    if (!s) s = L('תורה', 'Torah');
    return s;
  }
  function place() {
    let bot = 0; ['#audio', '#player', '.tabbar', '#tabbar', 'nav.tabs', '.botnav', '.gdv-bot'].forEach((q) => { const e = document.querySelector(q); if (!e || e.hidden) return; const cs = getComputedStyle(e); if (cs.display === 'none' || (cs.position !== 'fixed' && q !== '.gdv-bot')) return; const r = e.getBoundingClientRect(); if (r.height && r.bottom >= innerHeight - 4) bot = Math.max(bot, innerHeight - r.top); });
    b.style.bottom = (bot + 12) + 'px';
  }
  function upd() { const on = isTorah() && sh.hidden; b.hidden = !on; document.body.classList.toggle('hasask', isTorah()); if (on) place(); }
  window.addEventListener('hashchange', () => setTimeout(upd, 120)); setInterval(() => { if (!b.hidden) place(); }, 1500); setTimeout(upd, 300);
  b.addEventListener('click', () => { document.getElementById('tabaskctx').textContent = where(); sh.hidden = false; b.hidden = true; setTimeout(() => document.getElementById('tabaskq').focus(), 50); });
  const close = () => { sh.hidden = true; upd(); };
  document.getElementById('tabaskx').addEventListener('click', close);
  sh.addEventListener('click', (e) => { if (e.target === sh) close(); });
  const ASK_URL = 'https://shtetele-ask.sechel-ai.workers.dev/ask'; // v353: the dayan answers inside the sheet (free worker), no more WhatsApp link
  document.getElementById('tabaskgo').addEventListener('click', async () => {
    const qEl = document.getElementById('tabaskq'); const q = qEl.value.trim(); if (!q) { qEl.focus(); return; }
    const log = document.getElementById('tabasklog'); const btn = document.getElementById('tabaskgo');
    log.insertAdjacentHTML('beforeend', '<div class="qa q" dir="auto">' + esc(q) + '</div>');
    const w = document.createElement('div'); w.className = 'qa a wait'; w.textContent = L('א מעמענט…', 'One moment…'); log.appendChild(w); log.scrollTop = log.scrollHeight;
    qEl.value = ''; btn.disabled = true;
    try {
      const r = await fetch(ASK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, ctx: document.getElementById('tabaskctx').textContent }) });
      const j = await r.json().catch(() => null);
      w.classList.remove('wait');
      w.textContent = (j && j.a) ? j.a : (j && j.error) ? j.error : L("ס'איז נישט געגאנגען — פרובירט נאכאמאל", "Didn't go through — try again");
    } catch (x) { w.classList.remove('wait'); w.textContent = L('קיין אינטערנעט — פרובירט נאכאמאל', 'No connection — try again'); }
    btn.disabled = false; log.scrollTop = log.scrollHeight;
  });
  const open = () => { document.getElementById('tabaskctx').textContent = where(); sh.hidden = false; b.hidden = true; setTimeout(() => document.getElementById('tabaskq').focus(), 50); };
  window.ShtetlAsk = { close, upd, open };
})();


// v124 (QA P1-4): pictures the photo check turned down (data/img_bad.json, made by news_top_make.py) never show, wherever they appear
(function () {
  let BAD = new Set();
  const key = (s) => { try { const u = new URL(s, location.href); const q = u.searchParams.get('u') || u.searchParams.get('url'); return q || u.href; } catch (e) { return s; } };
  const scan = (root) => { if (!BAD.size || !root || !root.querySelectorAll) return; root.querySelectorAll('img').forEach((im) => { const s = im.getAttribute('src'); if (s && (BAD.has(s) || BAD.has(key(s)))) { const tp = im.getAttribute('data-tp'); if (tp && tp !== s && !BAD.has(tp)) { im.setAttribute('data-bad', '1'); im.dataset.tpt = 1; im.src = tp; return; } im.style.display = 'none'; im.setAttribute('data-bad', '1'); } }); }; // v176 (audit: 6 blank squares): a turned-down picture becomes the item's topic photo, never a blank box
  fetch('/data/img_bad.json?t=' + Math.floor(Date.now() / 600e3)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && Array.isArray(j.bad)) { BAD = new Set(j.bad); scan(document.body); } }).catch(() => {});
  new MutationObserver((ms) => { if (!BAD.size) return; ms.forEach((m) => { if (m.type === 'attributes') scan(m.target.parentNode); else m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.tagName === 'IMG') scan(n.parentNode); else scan(n); } }); }); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
})();
// v213 (the user Nov 4 7:16 AM "one small box for the music what I'm hearing on the app"): the map opens OVER the app instead of leaving it, so what plays keeps
// playing while he drives, and the map's 🎵 box controls it through SHTETL_NP. Back (the map's › or the phone's back) closes it; while driving, back is ignored.
function openMap() {
  let f = document.getElementById('mapov'); if (f) { f.hidden = false; return; }
  f = document.createElement('iframe'); f.id = 'mapov'; f.title = 'Map'; f.src = '/map/?ov=1'; f.allow = 'geolocation; screen-wake-lock; fullscreen; autoplay';
  f.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#0b1030');
  document.body.appendChild(f); document.documentElement.style.overflow = 'hidden';
  try { history.pushState({ mapov: 1 }, '', location.href); } catch (e) {}
}
window.openMap = openMap;
window.closeMapOverlay = function (fromPop) {
  const f = document.getElementById('mapov'); if (!f) return; f.remove(); document.documentElement.style.overflow = '';
  if (!fromPop && history.state && history.state.mapov) { try { history.back(); } catch (e) {} }
};
window.addEventListener('popstate', () => { const f = document.getElementById('mapov'); if (!f) return;
  try { const w = f.contentWindow; if (w && w.TRV && w.TRV.driving && w.TRV.driving()) { history.pushState({ mapov: 1 }, '', location.href); return; } } catch (e) {}
  window.closeMapOverlay(true); });
// ===== v239 (the user Nov 8 3:50 PM voice: "by the Torah, it should also be all seforim"): 📚 אלע ספרים — category → sefer → the sefer's own perek/daf grid (Sefaria, loaded per perek/daf, kept in the phone); instant search by name =====
var SEFCAT = [
  ["chumash", "📜", "חומש מיט רש״י", "Chumash with Rashi", "#7a4b2a", [["","",[["Genesis","בראשית"],["Exodus","שמות"],["Leviticus","ויקרא"],["Numbers","במדבר"],["Deuteronomy","דברים"]]],["תרגום אונקלוס", "Targum Onkelos", [["Onkelos Genesis", "בראשית"], ["Onkelos Exodus", "שמות"], ["Onkelos Leviticus", "ויקרא"], ["Onkelos Numbers", "במדבר"], ["Onkelos Deuteronomy", "דברים"]]]], 1, "חומש תורה רש\"י רשי פרשה"],
  ["mefarshim", "✒️", "מפרשים אויף חומש", "Commentaries on Chumash", "#6b4a2f", [["רש״י","Rashi",[["Rashi on Genesis","בראשית"],["Rashi on Exodus","שמות"],["Rashi on Leviticus","ויקרא"],["Rashi on Numbers","במדבר"],["Rashi on Deuteronomy","דברים"]]],["רמב״ן","Ramban",[["Ramban on Genesis","בראשית"],["Ramban on Exodus","שמות"],["Ramban on Leviticus","ויקרא"],["Ramban on Numbers","במדבר"],["Ramban on Deuteronomy","דברים"]]],["אור החיים","Ohr Hachaim",[["Or HaChaim on Genesis","בראשית"],["Or HaChaim on Exodus","שמות"],["Or HaChaim on Leviticus","ויקרא"],["Or HaChaim on Numbers","במדבר"],["Or HaChaim on Deuteronomy","דברים"]]],["כלי יקר","Kli Yakar",[["Kli Yakar on Genesis","בראשית"],["Kli Yakar on Exodus","שמות"],["Kli Yakar on Leviticus","ויקרא"],["Kli Yakar on Numbers","במדבר"],["Kli Yakar on Deuteronomy","דברים"]]],["ספורנו","Sforno",[["Sforno on Genesis","בראשית"],["Sforno on Exodus","שמות"],["Sforno on Leviticus","ויקרא"],["Sforno on Numbers","במדבר"],["Sforno on Deuteronomy","דברים"]]],["איבן עזרא", "Ibn Ezra", [["Ibn Ezra on Genesis", "בראשית"], ["Ibn Ezra on Exodus", "שמות"], ["Ibn Ezra on Leviticus", "ויקרא"], ["Ibn Ezra on Numbers", "במדבר"], ["Ibn Ezra on Deuteronomy", "דברים"]]],["רשב״ם", "Rashbam", [["Rashbam on Genesis", "בראשית"], ["Rashbam on Exodus", "שמות"], ["Rashbam on Leviticus", "ויקרא"], ["Rashbam on Numbers", "במדבר"], ["Rashbam on Deuteronomy", "דברים"]]],["חזקוני", "Chizkuni", [["Chizkuni, Genesis", "בראשית"], ["Chizkuni, Exodus", "שמות"], ["Chizkuni, Leviticus", "ויקרא"], ["Chizkuni, Numbers", "במדבר"], ["Chizkuni, Deuteronomy", "דברים"]]],["דעת זקנים", "Daas Zekeinim", [["Daat Zkenim on Genesis", "בראשית"], ["Daat Zkenim on Exodus", "שמות"], ["Daat Zkenim on Leviticus", "ויקרא"], ["Daat Zkenim on Numbers", "במדבר"], ["Daat Zkenim on Deuteronomy", "דברים"]]],["רבינו בחיי", "Rabbeinu Bahya", [["Rabbeinu Bahya, Genesis", "בראשית"], ["Rabbeinu Bahya, Exodus", "שמות"], ["Rabbeinu Bahya, Leviticus", "ויקרא"], ["Rabbeinu Bahya, Numbers", "במדבר"], ["Rabbeinu Bahya, Deuteronomy", "דברים"]]],["ספסי חכמים", "Sifsei Chachamim", [["Siftei Chakhamim, Genesis", "בראשית"], ["Siftei Chakhamim, Exodus", "שמות"], ["Siftei Chakhamim, Leviticus", "ויקרא"], ["Siftei Chakhamim, Numbers", "במדבר"], ["Siftei Chakhamim, Deuteronomy", "דברים"]]],["גור אריה", "Gur Aryeh", [["Gur Aryeh on Bereishit", "בראשית"], ["Gur Aryeh on Shemot", "שמות"], ["Gur Aryeh on Vayikra", "ויקרא"], ["Gur Aryeh on Bamidbar", "במדבר"], ["Gur Aryeh on Devarim", "דברים"]]],["העמק דבר", "Haamek Davar", [["Haamek Davar on Genesis", "בראשית"], ["Haamek Davar on Exodus", "שמות"], ["Haamek Davar on Leviticus", "ויקרא"], ["Haamek Davar on Numbers", "במדבר"], ["Haamek Davar on Deuteronomy", "דברים"]]]], 0, "מפרשים רמב\"ן רמבן אור החיים כלי יקר ספורנו"],
  ["nachcomm", "🖋", "מפרשים אויף נ״ך", "Commentaries on Nach", "#476b5e", [["רש״י — נביאים", "Rashi — Neviim", [["Rashi on Joshua", "יהושע"], ["Rashi on Judges", "שופטים"], ["Rashi on I Samuel", "שמואל א"], ["Rashi on II Samuel", "שמואל ב"], ["Rashi on I Kings", "מלכים א"], ["Rashi on II Kings", "מלכים ב"], ["Rashi on Isaiah", "ישעיהו"], ["Rashi on Jeremiah", "ירמיהו"], ["Rashi on Ezekiel", "יחזקאל"], ["Rashi on Hosea", "הושע"], ["Rashi on Joel", "יואל"], ["Rashi on Amos", "עמוס"], ["Rashi on Obadiah", "עובדיה"], ["Rashi on Jonah", "יונה"], ["Rashi on Micah", "מיכה"], ["Rashi on Nahum", "נחום"], ["Rashi on Habakkuk", "חבקוק"], ["Rashi on Zephaniah", "צפניה"], ["Rashi on Haggai", "חגי"], ["Rashi on Zechariah", "זכריה"], ["Rashi on Malachi", "מלאכי"]]], ["רש״י — כתובים", "Rashi — Kesuvim", [["Rashi on Psalms", "תהילים"], ["Rashi on Proverbs", "משלי"], ["Rashi on Job", "איוב"], ["Rashi on Song of Songs", "שיר השירים"], ["Rashi on Ruth", "רות"], ["Rashi on Lamentations", "איכה"], ["Rashi on Ecclesiastes", "קהלת"], ["Rashi on Esther", "אסתר"], ["Rashi on Daniel", "דניאל"], ["Rashi on Ezra", "עזרא"], ["Rashi on Nehemiah", "נחמיה"], ["Rashi on I Chronicles", "דברי הימים א"], ["Rashi on II Chronicles", "דברי הימים ב"]]], ["רד״ק", "Radak", [["Radak on Joshua", "יהושע"], ["Radak on Judges", "שופטים"], ["Radak on I Samuel", "שמואל א"], ["Radak on I Kings", "מלכים א"], ["Radak on Isaiah", "ישעיהו"], ["Radak on Jeremiah", "ירמיהו"], ["Radak on Ezekiel", "יחזקאל"], ["Radak on Hosea", "הושע"], ["Radak on Joel", "יואל"], ["Radak on Amos", "עמוס"], ["Radak on Obadiah", "עובדיה"], ["Radak on Jonah", "יונה"], ["Radak on Micah", "מיכה"], ["Radak on Nahum", "נחום"], ["Radak on Habakkuk", "חבקוק"], ["Radak on Zephaniah", "צפניה"], ["Radak on Haggai", "חגי"], ["Radak on Zechariah", "זכריה"], ["Radak on Malachi", "מלאכי"], ["Radak on Psalms", "תהילים"], ["Radak on I Chronicles", "דברי הימים א"], ["Radak on II Chronicles", "דברי הימים ב"]]], ["מצודת דוד", "Metzudas David", [["Metzudat David on Joshua", "יהושע"], ["Metzudat David on Judges", "שופטים"], ["Metzudat David on I Samuel", "שמואל א"], ["Metzudat David on II Samuel", "שמואל ב"], ["Metzudat David on I Kings", "מלכים א"], ["Metzudat David on II Kings", "מלכים ב"], ["Metzudat David on Isaiah", "ישעיהו"], ["Metzudat David on Jeremiah", "ירמיהו"], ["Metzudat David on Ezekiel", "יחזקאל"], ["Metzudat David on Hosea", "הושע"], ["Metzudat David on Joel", "יואל"], ["Metzudat David on Amos", "עמוס"], ["Metzudat David on Obadiah", "עובדיה"], ["Metzudat David on Jonah", "יונה"], ["Metzudat David on Micah", "מיכה"], ["Metzudat David on Nahum", "נחום"], ["Metzudat David on Habakkuk", "חבקוק"], ["Metzudat David on Zephaniah", "צפניה"], ["Metzudat David on Haggai", "חגי"], ["Metzudat David on Zechariah", "זכריה"], ["Metzudat David on Malachi", "מלאכי"], ["Metzudat David on Psalms", "תהילים"], ["Metzudat David on Proverbs", "משלי"], ["Metzudat David on Job", "איוב"], ["Metzudat David on Song of Songs", "שיר השירים"], ["Metzudat David on Ecclesiastes", "קהלת"], ["Metzudat David on Daniel", "דניאל"], ["Metzudat David on Ezra", "עזרא"], ["Metzudat David on Nehemiah", "נחמיה"], ["Metzudat David on I Chronicles", "דברי הימים א"], ["Metzudat David on II Chronicles", "דברי הימים ב"]]], ["מלבי״ם", "Malbim", [["Malbim on Isaiah", "ישעיהו"], ["Malbim on Jeremiah", "ירמיהו"], ["Malbim on Psalms", "תהילים"], ["Malbim on Proverbs", "משלי"], ["Malbim on Job", "איוב"], ["Malbim on Song of Songs", "שיר השירים"], ["Malbim on Esther", "אסתר"]]]], 0, "מפרשים נביאים כתובים נ״ך רשי רדק מצודת דוד מצודות מלבים"],
  ["neviim", "📖", "נביאים", "Neviim", "#5b4a8a", [["","",[["Joshua","יהושע"],["Judges","שופטים"],["I Samuel","שמואל א"],["II Samuel","שמואל ב"],["I Kings","מלכים א"],["II Kings","מלכים ב"],["Isaiah","ישעיהו"],["Jeremiah","ירמיהו"],["Ezekiel","יחזקאל"],["Hosea","הושע"],["Joel","יואל"],["Amos","עמוס"],["Obadiah","עובדיה"],["Jonah","יונה"],["Micah","מיכה"],["Nahum","נחום"],["Habakkuk","חבקוק"],["Zephaniah","צפניה"],["Haggai","חגי"],["Zechariah","זכריה"],["Malachi","מלאכי"]]]], 0, "נביאים תנ\"ך תנך"],
  ["ksuvim", "📖", "כתובים", "Kesuvim", "#3d6b55",[["","",[["Psalms","תהילים"],["Proverbs","משלי"],["Job","איוב"],["Song of Songs","שיר השירים"],["Ruth","רות"],["Lamentations","איכה"],["Ecclesiastes","קהלת"],["Esther","אסתר"],["Daniel","דניאל"],["Ezra","עזרא"],["Nehemiah","נחמיה"],["I Chronicles","דברי הימים א"],["II Chronicles","דברי הימים ב"]]],["תהלים — די פינף ספרים","Tehillim — the five books",[["Psalms 1","ספר ראשון (א׳–מ״א)"],["Psalms 42","ספר שני (מ״ב–ע״ב)"],["Psalms 73","ספר שלישי (ע״ג–פ״ט)"],["Psalms 90","ספר רביעי (צ׳–ק״ו)"],["Psalms 107","ספר חמישי (ק״ז–ק״נ)"],["Psalms 119","קאפיטל קי״ט"]]]],0,"כתובים תנ\"ך תנך תהלים"],
  ["mishna", "📘", "משניות", "Mishnayos", "#2f5d8a", [["סדר זרעים","Seder Zeraim",[["Mishnah Berakhot","ברכות"],["Mishnah Peah","פאה"],["Mishnah Demai","דמאי"],["Mishnah Kilayim","כלאים"],["Mishnah Sheviit","שביעית"],["Mishnah Terumot","תרומות"],["Mishnah Maasrot","מעשרות"],["Mishnah Maaser Sheni","מעשר שני"],["Mishnah Challah","חלה"],["Mishnah Orlah","ערלה"],["Mishnah Bikkurim","ביכורים"]]],["סדר מועד","Seder Moed",[["Mishnah Shabbat","שבת"],["Mishnah Eruvin","עירובין"],["Mishnah Pesachim","פסחים"],["Mishnah Shekalim","שקלים"],["Mishnah Yoma","יומא"],["Mishnah Sukkah","סוכה"],["Mishnah Beitzah","ביצה"],["Mishnah Rosh Hashanah","ראש השנה"],["Mishnah Ta'anit","תענית"],["Mishnah Megillah","מגילה"],["Mishnah Moed Katan","מועד קטן"],["Mishnah Chagigah","חגיגה"]]],["סדר נשים","Seder Nashim",[["Mishnah Yevamot","יבמות"],["Mishnah Ketubot","כתובות"],["Mishnah Nedarim","נדרים"],["Mishnah Nazir","נזיר"],["Mishnah Sotah","סוטה"],["Mishnah Gittin","גיטין"],["Mishnah Kiddushin","קידושין"]]],["סדר נזיקין","Seder Nezikin",[["Mishnah Bava Kamma","בבא קמא"],["Mishnah Bava Metzia","בבא מציעא"],["Mishnah Bava Batra","בבא בתרא"],["Mishnah Sanhedrin","סנהדרין"],["Mishnah Makkot","מכות"],["Mishnah Shevuot","שבועות"],["Mishnah Eduyot","עדיות"],["Mishnah Avodah Zarah","עבודה זרה"],["Pirkei Avot","אבות"],["Mishnah Horayot","הוריות"]]],["סדר קדשים","Seder Kodashim",[["Mishnah Zevachim","זבחים"],["Mishnah Menachot","מנחות"],["Mishnah Chullin","חולין"],["Mishnah Bekhorot","בכורות"],["Mishnah Arakhin","ערכין"],["Mishnah Temurah","תמורה"],["Mishnah Keritot","כריתות"],["Mishnah Meilah","מעילה"],["Mishnah Tamid","תמיד"],["Mishnah Middot","מדות"],["Mishnah Kinnim","קינים"]]],["סדר טהרות","Seder Tahorot",[["Mishnah Kelim","כלים"],["Mishnah Oholot","אהלות"],["Mishnah Negaim","נגעים"],["Mishnah Parah","פרה"],["Mishnah Tahorot","טהרות"],["Mishnah Mikvaot","מקואות"],["Mishnah Niddah","נדה"],["Mishnah Makhshirin","מכשירין"],["Mishnah Zavim","זבים"],["Mishnah Tevul Yom","טבול יום"],["Mishnah Yadayim","ידים"],["Mishnah Oktzin","עוקצים"]]]], 0, "משניות משנה"],
  ["shas", "📕", "גמרא — ש״ס בבלי · טעקסט און צורת הדף", "Gemara (Bavli) · text and page", "#6b2f2f", [["סדר זרעים","Seder Zeraim",[["Berakhot","ברכות"]]],["סדר מועד","Seder Moed",[["Shabbat","שבת"],["Eruvin","עירובין"],["Pesachim","פסחים"],["Rosh Hashanah","ראש השנה"],["Yoma","יומא"],["Sukkah","סוכה"],["Beitzah","ביצה"],["Taanit","תענית"],["Megillah","מגילה"],["Moed Katan","מועד קטן"],["Chagigah","חגיגה"]]],["סדר נשים","Seder Nashim",[["Yevamot","יבמות"],["Ketubot","כתובות"],["Nedarim","נדרים"],["Nazir","נזיר"],["Sotah","סוטה"],["Gittin","גיטין"],["Kiddushin","קידושין"]]],["סדר נזיקין","Seder Nezikin",[["Bava Kamma","בבא קמא"],["Bava Metzia","בבא מציעא"],["Bava Batra","בבא בתרא"],["Sanhedrin","סנהדרין"],["Makkot","מכות"],["Shevuot","שבועות"],["Avodah Zarah","עבודה זרה"],["Horayot","הוריות"]]],["סדר קדשים","Seder Kodashim",[["Zevachim","זבחים"],["Menachot","מנחות"],["Chullin","חולין"],["Bekhorot","בכורות"],["Arakhin","ערכין"],["Temurah","תמורה"],["Keritot","כריתות"],["Meilah","מעילה"],["Tamid","תמיד"]]],["סדר טהרות","Seder Tahorot",[["Niddah","נדה"]]]], 0, "גמרא ש\"ס שס תלמוד בבלי דף"],
  ["yerushalmi", "📗", "תלמוד ירושלמי", "Yerushalmi (Jerusalem Talmud)", "#4d6b3a", [["סדר זרעים", "Seder Zeraim", [["Jerusalem Talmud Berakhot", "ברכות"], ["Jerusalem Talmud Peah", "פאה"], ["Jerusalem Talmud Demai", "דמאי"], ["Jerusalem Talmud Kilayim", "כלאים"], ["Jerusalem Talmud Sheviit", "שביעית"], ["Jerusalem Talmud Terumot", "תרומות"], ["Jerusalem Talmud Maasrot", "מעשרות"], ["Jerusalem Talmud Maaser Sheni", "מעשר שני"], ["Jerusalem Talmud Challah", "חלה"], ["Jerusalem Talmud Orlah", "ערלה"], ["Jerusalem Talmud Bikkurim", "ביכורים"]]], ["סדר מועד", "Seder Moed", [["Jerusalem Talmud Shabbat", "שבת"], ["Jerusalem Talmud Eruvin", "עירובין"], ["Jerusalem Talmud Pesachim", "פסחים"], ["Jerusalem Talmud Shekalim", "שקלים"], ["Jerusalem Talmud Yoma", "יומא"], ["Jerusalem Talmud Sukkah", "סוכה"], ["Jerusalem Talmud Beitzah", "ביצה"], ["Jerusalem Talmud Rosh Hashanah", "ראש השנה"], ["Jerusalem Talmud Taanit", "תענית"], ["Jerusalem Talmud Megillah", "מגילה"], ["Jerusalem Talmud Moed Katan", "מועד קטן"], ["Jerusalem Talmud Chagigah", "חגיגה"]]], ["סדר נשים", "Seder Nashim", [["Jerusalem Talmud Yevamot", "יבמות"], ["Jerusalem Talmud Ketubot", "כתובות"], ["Jerusalem Talmud Nedarim", "נדרים"], ["Jerusalem Talmud Nazir", "נזיר"], ["Jerusalem Talmud Sotah", "סוטה"], ["Jerusalem Talmud Gittin", "גיטין"], ["Jerusalem Talmud Kiddushin", "קידושין"]]], ["סדר נזיקין", "Seder Nezikin", [["Jerusalem Talmud Bava Kamma", "בבא קמא"], ["Jerusalem Talmud Bava Metzia", "בבא מציעא"], ["Jerusalem Talmud Bava Batra", "בבא בתרא"], ["Jerusalem Talmud Sanhedrin", "סנהדרין"], ["Jerusalem Talmud Makkot", "מכות"], ["Jerusalem Talmud Shevuot", "שבועות"], ["Jerusalem Talmud Avodah Zarah", "עבודה זרה"], ["Jerusalem Talmud Horayot", "הוריות"]]], ["סדר טהרות", "Seder Tahorot", [["Jerusalem Talmud Niddah", "נדה"]]]], 0, "ירושלמי תלמוד ירושלמי"],
  ["rambam", "⚖️", "רמב״ם — משנה תורה", "Rambam (Mishneh Torah)", "#4a5560", [["ספר המדע","Sefer Madda",[["Mishneh Torah, Foundations of the Torah","הלכות יסודי התורה"],["Mishneh Torah, Human Dispositions","הלכות דעות"],["Mishneh Torah, Torah Study","הלכות תלמוד תורה"],["Mishneh Torah, Foreign Worship and Customs of the Nations","הלכות עבודה זרה וחוקות הגויים"],["Mishneh Torah, Repentance","הלכות תשובה"]]],["ספר אהבה","Sefer Ahavah",[["Mishneh Torah, Reading the Shema","הלכות קריאת שמע"],["Mishneh Torah, Prayer and the Priestly Blessing","הלכות תפילה וברכת כהנים"],["Mishneh Torah, Tefillin, Mezuzah and the Torah Scroll","הלכות תפילין ומזוזה וספר תורה"],["Mishneh Torah, Fringes","הלכות ציצית"],["Mishneh Torah, Blessings","הלכות ברכות"],["Mishneh Torah, Circumcision","הלכות מילה"],["Mishneh Torah, The Order of Prayer","סדר התפילה"]]],["ספר זמנים","Sefer Zemanim",[["Mishneh Torah, Sabbath","הלכות שבת"],["Mishneh Torah, Eruvin","הלכות עירובין"],["Mishneh Torah, Rest on the Tenth of Tishrei","הלכות שביתת עשור"],["Mishneh Torah, Rest on a Holiday","הלכות שביתת יום טוב"],["Mishneh Torah, Leavened and Unleavened Bread","הלכות חמץ ומצה"],["Mishneh Torah, Shofar, Sukkah and Lulav","הלכות שופר וסוכה ולולב"],["Mishneh Torah, Sheqel Dues","הלכות שקלים"],["Mishneh Torah, Sanctification of the New Month","הלכות קידוש החודש"],["Mishneh Torah, Fasts","הלכות תעניות"],["Mishneh Torah, Scroll of Esther and Hanukkah","הלכות מגילה וחנוכה"]]],["ספר נשים","Sefer Nashim",[["Mishneh Torah, Marriage","הלכות אישות"],["Mishneh Torah, Divorce","הלכות גירושין"],["Mishneh Torah, Levirate Marriage and Release","הלכות יבום וחליצה"],["Mishneh Torah, Virgin Maiden","הלכות נערה בתולה"],["Mishneh Torah, Woman Suspected of Infidelity","הלכות סוטה"]]],["ספר קדושה","Sefer Kedushah",[["Mishneh Torah, Forbidden Intercourse","הלכות איסורי ביאה"],["Mishneh Torah, Forbidden Foods","הלכות מאכלות אסורות"],["Mishneh Torah, Ritual Slaughter","הלכות שחיטה"]]],["ספר הפלאה","Sefer Haflaah",[["Mishneh Torah, Oaths","הלכות שבועות"],["Mishneh Torah, Vows","הלכות נדרים"],["Mishneh Torah, Nazariteship","הלכות נזירות"],["Mishneh Torah, Appraisals and Devoted Property","הלכות ערכים וחרמין"]]],["ספר זרעים","Sefer Zeraim",[["Mishneh Torah, Diverse Species","הלכות כלאים"],["Mishneh Torah, Gifts to the Poor","הלכות מתנות עניים"],["Mishneh Torah, Heave Offerings","הלכות תרומות"],["Mishneh Torah, Tithes","הלכות מעשרות"],["Mishneh Torah, Second Tithes and Fourth Year's Fruit","הלכות מעשר שני ונטע רבעי"],["Mishneh Torah, First Fruits and other Gifts to Priests Outside the Sanctuary","הלכות ביכורים ושאר מתנות כהונה שבגבולין"],["Mishneh Torah, Sabbatical Year and the Jubilee","הלכות שמיטה ויובל"]]],["ספר עבודה","Sefer Avodah",[["Mishneh Torah, The Chosen Temple","הלכות בית הבחירה"],["Mishneh Torah, Vessels of the Sanctuary and Those Who Serve Therein","הלכות כלי המקדש והעובדין בו"],["Mishneh Torah, Admission into the Sanctuary","הלכות ביאת מקדש"],["Mishneh Torah, Things Forbidden on the Altar","הלכות איסורי המזבח"],["Mishneh Torah, Sacrificial Procedure","הלכות מעשה הקרבנות"],["Mishneh Torah, Daily Offerings and Additional Offerings","הלכות תמידים ומוספין"],["Mishneh Torah, Sacrifices Rendered Unfit","הלכות פסולי המוקדשין"],["Mishneh Torah, Service on the Day of Atonement","הלכות עבודת יום הכפורים"],["Mishneh Torah, Trespass","הלכות מעילה"]]],["ספר קרבנות","Sefer Korbanot",[["Mishneh Torah, Paschal Offering","הלכות קרבן פסח"],["Mishneh Torah, Festival Offering","הלכות חגיגה"],["Mishneh Torah, Firstlings","הלכות בכורות"],["Mishneh Torah, Offerings for Unintentional Transgressions","הלכות שגגות"],["Mishneh Torah, Offerings for Those with Incomplete Atonement","הלכות מחוסרי כפרה"],["Mishneh Torah, Substitution","הלכות תמורה"]]],["ספר טהרה","Sefer Taharah",[["Mishneh Torah, Defilement by a Corpse","הלכות טומאת מת"],["Mishneh Torah, Red Heifer","הלכות פרה אדומה"],["Mishneh Torah, Defilement by Leprosy","הלכות טומאת צרעת"],["Mishneh Torah, Those Who Defile Bed or Seat","הלכות מטמאי משכב ומושב"],["Mishneh Torah, Other Sources of Defilement","הלכות שאר אבות הטומאות"],["Mishneh Torah, Defilement of Foods","הלכות טומאת אוכלים"],["Mishneh Torah, Vessels","הלכות כלים"],["Mishneh Torah, Immersion Pools","הלכות מקואות"]]],["ספר נזיקין","Sefer Nezikim",[["Mishneh Torah, Damages to Property","הלכות נזקי ממון"],["Mishneh Torah, Theft","הלכות גניבה"],["Mishneh Torah, Robbery and Lost Property","הלכות גזילה ואבידה"],["Mishneh Torah, One Who Injures a Person or Property","הלכות חובל ומזיק"],["Mishneh Torah, Murderer and the Preservation of Life","הלכות רוצח ושמירת נפש"]]],["ספר קנין","Sefer Kinyan",[["Mishneh Torah, Sales","הלכות מכירה"],["Mishneh Torah, Ownerless Property and Gifts","הלכות זכייה ומתנה"],["Mishneh Torah, Neighbors","הלכות שכנים"],["Mishneh Torah, Agents and Partners","הלכות שלוחין ושותפין"],["Mishneh Torah, Slaves","הלכות עבדים"]]],["ספר משפטים","Sefer Mishpatim",[["Mishneh Torah, Hiring","הלכות שכירות"],["Mishneh Torah, Borrowing and Deposit","הלכות שאלה ופיקדון"],["Mishneh Torah, Creditor and Debtor","הלכות מלווה ולווה"],["Mishneh Torah, Plaintiff and Defendant","הלכות טוען ונטען"],["Mishneh Torah, Inheritances","הלכות נחלות"]]],["ספר שופטים","Sefer Shoftim",[["Mishneh Torah, The Sanhedrin and the Penalties within Their Jurisdiction","הלכות סנהדרין והעונשין המסורין להם"],["Mishneh Torah, Testimony","הלכות עדות"],["Mishneh Torah, Rebels","הלכות ממרים"],["Mishneh Torah, Mourning","הלכות אבל"],["Mishneh Torah, Kings and Wars","הלכות מלכים ומלחמות"]]],["הקדמה","Introduction",[["Mishneh Torah, Transmission of the Oral Law","מסירת תורה שבעל פה"],["Mishneh Torah, Positive Mitzvot","מצוות עשה"],["Mishneh Torah, Negative Mitzvot","מצוות לא תעשה"],["Mishneh Torah, Overview of Mishneh Torah Contents","תוכן החיבור"]]]], 0, "רמב\"ם רמבם משנה תורה יד החזקה"],
  ["halacha", "⚖️", "שולחן ערוך און הלכה", "Shulchan Aruch & halacha", "#3f4f5f",[["שולחן ערוך (מחבר)","Shulchan Aruch (Mechaber)",[["Shulchan Arukh, Orach Chayim","אורח חיים"],["Shulchan Arukh, Yoreh De'ah","יורה דעה"],["Shulchan Arukh, Even HaEzer","אבן העזר"],["Shulchan Arukh, Choshen Mishpat","חושן משפט"]]],["טור","Tur",[["Tur, Orach Chayim","אורח חיים"],["Tur, Yoreh Deah","יורה דעה"],["Tur, Even HaEzer","אבן העזר"],["Tur, Choshen Mishpat","חושן משפט"]]],["בית יוסף", "Beis Yosef", [["Beit Yosef, Orach Chayim", "אורח חיים"], ["Beit Yosef, Yoreh Deah", "יורה דעה"], ["Beit Yosef, Even HaEzer", "אבן העזר"], ["Beit Yosef, Choshen Mishpat", "חושן משפט"]]],["ערוך השולחן", "Aruch HaShulchan", [["Arukh HaShulchan", "אורח חיים"], ["Arukh HaShulchan, Yoreh De'ah", "יורה דעה"], ["Arukh HaShulchan, Even HaEzer", "אבן העזר"], ["Arukh HaShulchan, Choshen Mishpat", "חושן משפט"]]],["","More",[["Mishnah Berurah","משנה ברורה"],["Kitzur Shulchan Arukh","קיצור שולחן ערוך"],["Shulchan Arukh HaRav","שולחן ערוך הרב"],["Sefer HaChinukh","ספר החינוך"],["Chafetz Chaim","חפץ חיים"],["Sefer Chasidim","ספר חסידים"],["Chayyei Adam","חיי אדם"],["Beur Halacha", "באור הלכה"],["Magen Avraham", "מגן אברהם"],["Turei Zahav on Shulchan Arukh, Orach Chayim", "ט״ז — אורח חיים"],["Turei Zahav on Shulchan Arukh, Yoreh De'ah", "ט״ז — יורה דעה"],["Turei Zahav on Shulchan Arukh, Even HaEzer", "ט״ז — אבן העזר"],["Siftei Kohen on Shulchan Arukh, Yoreh De'ah", "ש״ך — יורה דעה"],["Siftei Kohen on Shulchan Arukh, Choshen Mishpat", "ש״ך — חושן משפט"],["Sha'arei Teshuvah on Shulchan Arukh, Orach Chayim", "שערי תשובה"],["Minchat Chinukh", "מנחת חינוך"]]]],0,"שולחן ערוך שו\"ע שוע הלכה משנה ברורה קיצור טור מחבר"],
  ["chasidus", "🔥", "חסידות", "Chassidus", "#7a3b5a", [["","",[["Tanya","תניא"],["Noam Elimelekh","נועם אלימלך"],["Kedushat Levi","קדושת לוי"],["Me'or Einayim","מאור עינים"],["Degel Machaneh Ephraim","דגל מחנה אפרים"],["Toldot Yaakov Yosef","תולדות יעקב יוסף"],["Yismach Moshe","ישמח משה"],["Bnei Yissaschar","בני יששכר"],["Avodat Yisrael","עבודת ישראל"],["Maor VaShemesh","מאור ושמש"],["Tiferet Shlomo","תפארת שלמה"],["Sefat Emet","שפת אמת"],["Shem MiShmuel","שם משמואל"],["Likutei Moharan", "ליקוטי מוהר״ן"],["Sichot HaRan", "שיחות הר״ן"],["Mei HaShiloach", "מי השילוח"],["Pri Tzadik", "פרי צדיק"]]]], 0, "חסידות חסידיש"],
  ["musar", "💡", "מוסר און השקפה", "Mussar & hashkafa", "#7a6a2a", [["","",[["Mesillat Yesharim","מסילת ישרים"],["Duties of the Heart","חובות הלבבות"],["Orchot Tzadikim","אורחות צדיקים"],["Sha'arei Teshuvah","שערי תשובה"],["Shemirat HaLashon","שמירת הלשון"],["Tomer Devorah","תומר דבורה"],["Iggeret HaRamban","אגרת הרמב״ן"],["Reshit Chokhmah","ראשית חכמה"],["Shevet Musar","שבט מוסר"],["Kav HaYashar","קב הישר"],["Pele Yoetz","פלא יועץ"],["Derekh Hashem","דרך השם"],["Kuzari","הכוזרי"],["Nefesh HaChaim","נפש החיים"]]]], 0, "מוסר השקפה"],
  ["midrash", "🕯️", "מדרש און זוהר", "Midrash & Zohar", "#5a4a3a", [["מדרש רבה","Midrash Rabbah",[["Bereshit Rabbah","בראשית רבה"],["Shemot Rabbah","שמות רבה"],["Vayikra Rabbah","ויקרא רבה"],["Bamidbar Rabbah","במדבר רבה"],["Devarim Rabbah","דברים רבה"],["Shir HaShirim Rabbah","שיר השירים רבה"],["Ruth Rabbah","רות רבה"],["Esther Rabbah","אסתר רבה"],["Kohelet Rabbah","קוהלת רבה"],["Eikhah Rabbah","איכה רבה"]]],["","More",[["Midrash Tanchuma","מדרש תנחומא"],["Ein Yaakov","עין יעקב"],["Pirkei DeRabbi Eliezer","פרקי דרבי אליעזר"],["Mekhilta DeRabbi Yishmael","מכילתא"],["Sifra","ספרא"],["Sifrei Bamidbar","ספרי במדבר"],["Sifrei Devarim","ספרי דברים"],["Yalkut Shimoni on Torah","ילקוט שמעוני — תורה"],["Yalkut Shimoni on Nach","ילקוט שמעוני — נ״ך"],["Midrash Tehillim","מדרש תהלים"],["Zohar","זוהר"]]]], 0, "מדרש זוהר זהר"]
];
function sefN(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/[״"׳'`]/g, '').replace(/[.,:;()\-–—]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
function sefCatCount(c) { return c[5].reduce((n, g) => n + g[2].length, 0); }
function sefCatRow(b, c, g, withCat) {
  const nm = lang === 'en' ? b[0] : b[1];
  const sub = withCat ? [L(c[2], c[3]), g[0] ? L(g[0], g[1]) : ''].filter(Boolean).join(' · ') : (c[0] === 'mefarshim' && g[0] ? L(g[0], g[1]) : '');
  return `<button class="sfc-r" data-sfopen="${esc(b[0])}"${c[6] ? ' data-rashi="1"' : ''}><span class="sfc-n"><b>${esc(nm)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><i>${lang === 'en' ? '›' : '‹'}</i></button>`;
}
function sefCatHome() {
  if (!SEFCAT) return '';
  return `<div class="sfh-sh sfc-home"><div class="sfh-h">📚 ${L('אלע ספרים', 'All the seforim')}</div><div class="sfc-grid">${SEFCAT.map((c) => `<button class="sfc-t" data-sfcat="${c[0]}" style="--c:${c[4]}"><span class="sfc-i">${c[1]}</span><b>${esc(L(c[2], c[3]))}</b><small>${sefCatCount(c)} ${L('ספרים', 'seforim')}</small></button>`).join('')}</div></div>`;
}
function renderSefCat(id) {
  if (!SEFCAT) { setTimeout(() => { if (route[0] === 'sef') renderSefCat(id); }, 0); return; }
  const c = SEFCAT.find((x) => x[0] === id); if (!c) { location.replace('#/sef'); return; }
  setHead(L(c[2], c[3]));
  const many = c[5].length > 2;
  const grp = (g, gi) => { const rows = g[2].map((b) => sefCatRow(b, c, g, false)).join('');
    if (!g[0] && !many) return `<div class="sfc-list">${rows}</div>`;
    if (!many) return `<div class="sfc-gh">${esc(L(g[0], g[1]))}</div><div class="sfc-list">${rows}</div>`;
    return `<details class="sfc-g"${gi === 0 && c[5].length <= 6 ? ' open' : ''}><summary><b>${esc(g[0] ? L(g[0], g[1]) : L('נאך', 'More'))}</b><small>${g[2].length}</small></summary><div class="sfc-list">${rows}</div></details>`; };
  view.innerHTML = `<div class="sfh sfc-page"><div class="sfc-title">${c[1]} ${esc(L(c[2], c[3]))} <small>${sefCatCount(c)}</small></div><form class="sfh-search" id="sfcq"><input type="search" dir="auto" placeholder="${L('🔎 זוכט א ספר…', '🔎 Find a sefer…')}"></form><div id="sfcatres"></div>
    <div id="sfcbody">${c[0] === 'halacha' /*tursa3*/ ? tsBoxes() + c[5].filter((g) => g[0] !== 'שולחן ערוך (מחבר)' && g[0] !== 'טור').map(grp).join('') : c[5].map(grp).join('')}</div>
    <p class="foot">${L('דריקט אויף א ספר — נאכדעם קלייבט מען א פרק אדער א דף. דער טעקסט קומט פון ספריא (sefaria.org) און ווערט געסעיווט אויפן טעלעפאן.', 'Tap a sefer, then pick a perek or daf. Texts from Sefaria, kept on the phone after the first time.')}</p></div>`;
}
function sefCatFind(q) {
  const n = sefN(q); if (!n) return [];
  const out = []; const words = n.split(' ');
  SEFCAT.forEach((c) => { const cn = sefN(c[2] + ' ' + c[3] + ' ' + c[7]);
    if (words.every((w) => cn.includes(w))) out.push(['cat', c]);
    c[5].forEach((g) => g[2].forEach((b) => { const hay = sefN(b[1] + ' ' + b[0] + ' ' + g[0] + ' ' + g[1] + ' ' + c[2]); if (words.every((w) => hay.includes(w))) out.push(['b', b, c, g, sefN(b[1]).startsWith(n) || sefN(b[0]).startsWith(n) ? 0 : 1]); })); });
  return out.sort((a, b) => (a[0] === 'cat' ? -1 : a[4]) - (b[0] === 'cat' ? -1 : b[4]));
}
function sefCatShow(q) {
  const box = document.getElementById('sfcatres'); if (!box) return;
  const hits = sefCatFind(q).slice(0, 30);
  box.innerHTML = !sefN(q) ? '' : hits.length ? `<div class="sfc-list sfc-res">${hits.map((h) => h[0] === 'cat' ? `<button class="sfc-r sfc-rc" data-sfcat="${h[1][0]}"><span class="sfc-n"><b>${h[1][1]} ${esc(L(h[1][2], h[1][3]))}</b><small>${sefCatCount(h[1])} ${L('ספרים', 'seforim')}</small></span><i>${lang === 'en' ? '›' : '‹'}</i></button>` : sefCatRow(h[1], h[2], h[3], true)).join('')}</div>` : `<div class="sfc-none">${L('נישט געפונען אין די ליסט — דריקט „זוכן“ צו זוכן אין גאנץ ספריא', 'Not in the list — press Go to search all of Sefaria')}</div>`;
}
view.addEventListener('input', (e) => { if (route[0] !== 'sef' || !e.target.closest('#sfhq, #sfcq')) return; sefCatShow(e.target.value || ''); });
view.addEventListener('submit', (e) => { if (e.target.id !== 'sfcq') return; e.preventDefault(); const q = (e.target.querySelector('input').value || '').trim(); const h = q ? sefCatFind(q).find((x) => x[0] === 'b') : null; if (h) { if (h[2][6]) { try { localStorage.setItem('kh_sefrashi', 'true'); } catch (er) {} } go('sf/' + encodeURIComponent(h[1][0])); } else if (q) go('sf/' + encodeURIComponent('?' + q)); });
view.addEventListener('click', (e) => { if (route[0] !== 'sef') return; const t = e.target.closest('[data-sfcat]'); if (t) go('sef/c/' + t.dataset.sfcat); });
(function () { if (document.getElementById('sfc-css')) return; const st = document.createElement('style'); st.id = 'sfc-css'; st.textContent = `
.sfc-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0 8px}
.sfc-t{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:4px;min-height:108px;padding:16px 14px 12px;border:0;border-radius:6px 14px 14px 6px;background:linear-gradient(to left,rgba(0,0,0,.30) 0,rgba(0,0,0,.30) 10px,transparent 10px),linear-gradient(155deg,color-mix(in srgb,var(--c) 88%,#fff),color-mix(in srgb,var(--c) 58%,#000));box-shadow:0 5px 12px rgba(20,10,0,.30);text-align:start;min-width:0;cursor:pointer;overflow:hidden}
.sfc-t::after{content:'';position:absolute;top:6px;bottom:6px;left:6px;right:15px;border:1.2px solid rgba(242,206,120,.55);border-radius:4px 10px 10px 4px;pointer-events:none}
.sfc-t:active{transform:scale(.98)}
.sfc-t b{font-family:"Frank Ruhl Libre","David",serif;font-size:18px;line-height:1.25;color:#f8ecc6;text-shadow:0 1px 3px rgba(0,0,0,.5);overflow-wrap:anywhere}
.sfc-t small{font-size:12px;color:rgba(248,236,198,.85)}
.sfc-i{position:absolute;top:10px;inset-inline-start:12px;font-size:26px;line-height:1;filter:sepia(1) saturate(3) brightness(1.1);opacity:.9}
.sfc-list{display:flex;flex-direction:column;gap:6px;margin:6px 0}
.sfc-r{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px;padding:8px 12px;border-radius:12px;border:1px solid rgba(0,0,0,.08);background:#fff;text-align:start;width:100%;min-width:0;cursor:pointer}
.sfc-n{display:flex;flex-direction:column;min-width:0}.sfc-n b{font-size:17px;line-height:1.3;color:#222;overflow-wrap:anywhere}.sfc-n small{font-size:12px;color:#777;overflow-wrap:anywhere}
.sfc-r i{font-style:normal;font-size:20px;color:#999;flex:none}
.sfc-gh{margin:14px 2px 2px;font-weight:700;color:#555;font-size:14px}
.sfc-g{margin:8px 0;border-radius:14px;background:rgba(0,0,0,.03);padding:2px 8px}
.sfc-g>summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;cursor:pointer;list-style:none;font-size:17px}
.sfc-g>summary::-webkit-details-marker{display:none}.sfc-g>summary small{background:#fff;border-radius:10px;padding:1px 8px;font-size:12px;color:#666}
.sfc-g>summary::after{content:'⌄';color:#999;font-size:18px;margin-inline-start:8px}.sfc-g[open]>summary::after{content:'⌃'}
.sfc-res{margin:4px 0 10px}.sfc-none{padding:10px 4px;color:#777;font-size:14px}
@media (max-width:560px){
.sfc-grid{grid-template-columns:1fr;gap:7px}
.sfc-t{flex-direction:row;align-items:center;justify-content:flex-start;gap:10px;min-height:0;height:56px;padding:6px 16px 6px 14px;border-radius:10px}
.sfc-t::after{display:none}
.sfc-i{position:static;font-size:20px;flex:none}
.sfc-t b{font-size:16.5px;line-height:1.2}
.sfc-t small{margin-inline-start:auto;font-size:12.5px;flex:none}
}
.sfc-page .foot{margin-top:16px}
.sfc-title{font-size:20px;font-weight:800;margin:2px 2px 8px}.sfc-title small{font-size:13px;color:#777;font-weight:400}
.sdend{width:100%;text-align:center;padding:10px;margin:4px 0;border-radius:12px;background:rgba(0,128,0,.07);color:#2d5a2d;font-weight:700}
html.dark .sfc-r{background:#1f1f1f;border-color:#333}html.dark .sfc-n b{color:#eee}html.dark .sfc-t{box-shadow:0 5px 12px rgba(0,0,0,.6)}
`; document.head.appendChild(st); })();
// tursa3 (the user Nov 10 1:31 PM: "make it two different seforim … each one should have an option for Yiddish, regular, and צורת הדף — three options for both … two separate boxes, one for the טור and one for the שולחן ערוך"):
// two big boxes, each with its 4 חלקים and its own 3 ways to learn (remembered per sefer in kh_sefpv3 = {tur, sa}; the siman page shows the same 3 big buttons).
const TSB = [['tur', '📘', 'טור', 'Tur', 'מיט בית יוסף, ב״ח, דרכי משה, פרישה און דרישה', 'with Beis Yosef, Bach, Darkhei Moshe, Prisha, Drisha', '#2f4f7a', [['Tur, Orach Chayim', 'אורח חיים', 'Orach Chayim'], ['Tur, Yoreh Deah', 'יורה דעה', 'Yoreh De\'ah'], ['Tur, Even HaEzer', 'אבן העזר', 'Even HaEzer'], ['Tur, Choshen Mishpat', 'חושן משפט', 'Choshen Mishpat']]],
  ['sa', '📗', 'שולחן ערוך (מחבר)', 'Shulchan Aruch (Mechaber)', 'מחבר און רמ״א, מיט די נושאי כלים', 'Mechaber and Rema, with the nosei keilim', '#3d6b46', [['Shulchan Arukh, Orach Chayim', 'אורח חיים', 'Orach Chayim'], ["Shulchan Arukh, Yoreh De'ah", 'יורה דעה', 'Yoreh De\'ah'], ['Shulchan Arukh, Even HaEzer', 'אבן העזר', 'Even HaEzer'], ['Shulchan Arukh, Choshen Mishpat', 'חושן משפט', 'Choshen Mishpat']]]];
const TSB_M = [['y', '🗣', 'אידיש', 'Yiddish'], ['t', '📄', 'רעגולער', 'Text'], ['p', '📜', 'צורת הדף', 'Page view']];
function tsbModes() { let m = {}; try { m = JSON.parse(localStorage.getItem('kh_sefpv3') || '{}') || {}; } catch (e) {} return m; }
function tsbMode(k) { const m = tsbModes()[k]; if (/^[ytp]$/.test(m || '')) return m; let o = 't'; try { o = JSON.parse(localStorage.getItem('kh_sefpv2') || '"t"') === 'p' ? 'p' : 't'; } catch (e) {} return o; }
function tsBoxes() {
  const md = tsbMode('sa'); // v356 (the user Dec 3 8:29 AM "This is not organized. I want everything to be very good organized"): ONE shared אידיש/רעגולער/צורת הדף toggle for both books — no more two big repeated boxes
  return `<div class="tsb2">
    <div class="tsb2-mrow"><span class="tsb2-l">${L('ווי צו לערנען:', 'How to learn:')}</span><div class="tsb2-m">${TSB_M.map((m) => `<button class="tsb2-mb${md === m[0] ? ' on' : ''}" data-tsm="both:${m[0]}">${m[1]} ${esc(L(m[2], m[3]))}</button>`).join('')}</div></div>
    ${TSB.map((b) => `<div class="tsb2-b" style="--c:${b[6]}">
      <div class="tsb2-bh"><span class="tsb2-i">${b[1]}</span><span class="tsb2-n"><b>${esc(L(b[2], b[3]))}</b><small>${esc(L(b[4], b[5]))}</small></span></div>
      <div class="tsb2-c">${b[7].map((c) => `<button class="tsb2-cb" data-tsopen="${esc(c[0])}" data-tsk="${b[0]}">${esc(L(c[1], c[2]))}</button>`).join('')}</div></div>`).join('')}
  </div>`;
}
window.TsBoxes = tsBoxes;
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-tsm]');
  if (m) { e.preventDefault(); const [k, v] = m.dataset.tsm.split(':'); const all = tsbModes(); if (k === 'both') { all.tur = v; all.sa = v; } else all[k] = v; try { localStorage.setItem('kh_sefpv3', JSON.stringify(all)); } catch (er) {}
    document.querySelectorAll(`[data-tsm^="${k}:"]`).forEach((x) => x.classList.toggle('on', x.dataset.tsm === m.dataset.tsm)); return; }
  const c = e.target.closest('[data-tsopen]'); if (c) { e.preventDefault(); e.stopPropagation(); go('sf/' + encodeURIComponent(c.dataset.tsopen)); }
}, true);
(function () { if (document.getElementById('tsb-css')) return; const st = document.createElement('style'); st.id = 'tsb-css'; st.textContent = `
.tsb-wrap{display:flex;flex-direction:column;gap:12px;margin:10px 0 14px}
.tsb{border-radius:16px;padding:12px 10px 12px;background:linear-gradient(170deg,color-mix(in srgb,var(--c) 13%,#fff),#fff 70%);border:1.5px solid color-mix(in srgb,var(--c) 35%,#fff);min-width:0}
.tsb-h{display:flex;align-items:center;gap:10px;margin:0 2px 8px}.tsb-i{font-size:30px;line-height:1;flex:none}.tsb-n{display:flex;flex-direction:column;min-width:0}
.tsb-n b{font-size:21px;line-height:1.25;color:#1d2433;overflow-wrap:anywhere}.tsb-n small{font-size:13px;color:#555;line-height:1.35;overflow-wrap:anywhere}
.tsb-l{font-size:14px;font-weight:700;color:#555;margin:8px 2px 5px}
.tsb-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.tsb-mb{min-height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:12px;border:1.5px solid #cfd6df;background:#fff;color:#1d2433;font-weight:700;font-size:16px;padding:4px 2px;min-width:0;white-space:nowrap;cursor:pointer}
.tsb-mb .ic{font-size:22px;line-height:1}.tsb-mb.on{background:var(--c);border-color:var(--c);color:#fff}
.tsb-c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.tsb-cb{min-height:56px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--c) 40%,#fff);background:#fff;color:#1d2433;font-weight:800;font-size:18px;padding:6px 4px;min-width:0;cursor:pointer}
.tsb-cb:active,.tsb-mb:active{transform:scale(.97)}
.tsx-hd{display:flex;align-items:center;gap:6px;margin:6px 2px 2px;font-weight:800;font-size:16px;color:#1d2433}
.sf-pv.tsx-pv{gap:6px;margin:6px 0 4px}.sf-pv.tsx-pv .sf-pvb{flex:1 1 0;height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:16px;padding:0 2px;border-width:1.5px;text-overflow:clip}
.sf-pv.tsx-pv .sf-pvb .ic{display:block!important;font-size:22px;line-height:1;margin:0!important}
.tsx-xl{margin:2px 2px 8px}.tsx-xb{border:0;background:none;color:#8a5a1a;font:inherit;font-size:15px;padding:8px 4px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
html.dark .tsb{background:#1f1f1f;border-color:#3a3a3a}html.dark .tsb-n b,html.dark .tsx-hd{color:#eee}html.dark .tsb-mb,html.dark .tsb-cb{background:#2a2a2a;color:#eee;border-color:#444}html.dark .tsb-mb.on{background:var(--c);color:#fff}
.tsb2{margin:10px 0 14px;border-radius:16px;padding:12px 10px;background:linear-gradient(170deg,#f6efe1,#fdfbf6);border:1.5px solid #e2d5b6}
.tsb2-mrow{display:flex;align-items:center;gap:8px;margin:0 2px 4px;flex-wrap:wrap}
.tsb2-l{font-size:14px;font-weight:700;color:#555;flex:none}
.tsb2-m{display:flex;gap:6px;flex:1;min-width:200px}
.tsb2-mb{flex:1;min-height:38px;border-radius:10px;border:1.5px solid #d3c9b2;background:#fff;color:#1d2433;font-weight:700;font-size:14px;padding:2px 4px;cursor:pointer;white-space:nowrap;font-family:inherit}
.tsb2-mb.on{background:#6b4a2f;border-color:#6b4a2f;color:#f8ecc6}
.tsb2-b{padding:10px 0 2px;border-top:1px solid rgba(90,70,40,.14)}
.tsb2-b:first-of-type{border-top:0;padding-top:2px}
.tsb2-bh{display:flex;align-items:center;gap:8px;margin:2px 2px 7px}
.tsb2-i{font-size:22px;line-height:1;flex:none}
.tsb2-n{display:flex;align-items:baseline;gap:8px;min-width:0;flex-wrap:wrap}
.tsb2-n b{font-size:18px;color:#1d2433}
.tsb2-n small{font-size:12px;color:#6a6250;line-height:1.3}
.tsb2-c{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.tsb2-cb{min-height:44px;border-radius:10px;border:1.5px solid color-mix(in srgb,var(--c) 40%,#fff);background:#fff;color:#1d2433;font-weight:800;font-size:14px;padding:4px 2px;min-width:0;cursor:pointer;font-family:inherit}
.tsb2-cb:active,.tsb2-mb:active{transform:scale(.97)}
@media (max-width:380px){.tsb2-c{grid-template-columns:repeat(2,1fr)}}
html.dark .tsb2{background:#1f1f1f;border-color:#3a3a3a}html.dark .tsb2-n b{color:#eee}html.dark .tsb2-n small{color:#aaa}html.dark .tsb2-mb,html.dark .tsb2-cb{background:#2a2a2a;color:#eee;border-color:#444}html.dark .tsb2-mb.on{background:#8a5a2e;border-color:#8a5a2e;color:#f8ecc6}html.dark .tsb2-b{border-color:#333}
`; document.head.appendChild(st); })(); /*tursa3*/
window.SHTETL_NP = {
  state() {
    try {
      const mu = window.ShtetlMusic && window.ShtetlMusic._dbg ? window.ShtetlMusic._dbg() : null, mc = mu && mu.Q && mu.Q[mu.qi];
      const appOn = !!(aNow && aud.getAttribute('src') && aMode !== 'tts'), appPl = appOn && !aud.paused;
      if (mc && (mu.playing || (!appOn && mu.loaded))) return { k: 'm', t: mc.t || '', by: mc.by || '', pl: !!mu.playing, nx: mu.Q.length > 1 };
      if (appOn) return { k: 'a', t: aNow.T || aNow.t || '', by: aNow.s === 'km' ? 'קול מבשר' : srcName(aNow.s), pl: appPl, nx: !!((aQueue && aQueue.length) || aNow.s === 'km') };
      if (mc) return { k: 'm', t: mc.t || '', by: mc.by || '', pl: false, nx: mu.Q.length > 1 };
    } catch (e) { window.__npErr = String(e); }
    return null;
  },
  toggle() { const s = this.state(); if (!s) return; if (s.k === 'm') window.ShtetlMusic._ctl.toggle(); else togglePlay(); },
  next() { const s = this.state(); if (!s) return; if (s.k === 'm') window.ShtetlMusic._ctl.next(); else { const n = document.getElementById('anext'); if (n) n.click(); } }
};
})();

// v166 (the user 1:42 PM "how many people are on the app, which boxes are active"): anonymous use counts for the owner page (/owner). Sends only a random
// device number made here, the box name and the site — no name, no location, no tracker. One beacon on each open/resume and on each box change.
const ST_DEV = (() => { try { let d = localStorage.getItem('stdev'); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^A-Za-z0-9]/g, '').slice(0, 32); localStorage.setItem('stdev', d); } return d; } catch (e) { return ''; } })();
let stLast = ''; let stLastAt = 0;
// v182 (the user Nov 2 11:34 PM "the most information I can", owner page only): on each OPEN beacon also the screen size, the phone's language, installed
// app or browser, the site that sent them (referrer host only) and the phone model the browser itself reports (Chrome's own model hint). Still no
// name, no contacts, no location request, no tracker; the stats number stays random.
let stModel = ''; try { if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then((v) => { stModel = String((v && v.model) || '').slice(0, 30); }).catch(() => {}); } catch (e) {}
function stCtx() { const o = {}; try { o.s = Math.round(screen.width) + 'x' + Math.round(screen.height); o.l = String(navigator.language || '').slice(0, 12); o.p = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? 1 : 0; const r = document.referrer ? new URL(document.referrer).hostname : ''; if (r && r !== location.hostname) o.r = r.slice(0, 60); if (stModel) o.m = stModel; } catch (e) {} return o; }
function stSend(box) { try { if (!ST_DEV || !box) return; box = String(box).toLowerCase().replace(/[^a-z0-9_:\-\/]/g, '').slice(0, 40) || 'home'; const now = Date.now(); if (box === stLast && now - stLastAt < 60e3) return; stLast = box; stLastAt = now; const body = JSON.stringify(box === 'open' ? { d: ST_DEV, b: box, ...stCtx() } : { d: ST_DEV, b: box }); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/st', new Blob([body], { type: 'application/json' })))) fetch('/api/st', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {}); } catch (e) {} }
function stBox() { const h = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); if (!h.length) return 'home'; if ((h[0] === 'b' || h[0] === 'c') && h[1]) return h[0] + '/' + h[1] + (h[0] === 'b' && h[1] === 'news' && h[2] && !/^\d/.test(h[2]) ? '/' + h[2] : ''); return h[0]; }
setTimeout(() => { stSend('open'); stLast = ''; stSend(stBox()); }, 1500);
window.addEventListener('hashchange', () => setTimeout(() => stSend(stBox()), 300));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { stLast = ''; stSend('open'); stLast = ''; stSend(stBox()); } });


// v367 (the user Dec 3 11:10 AM): live refresh — while a page is open, poll the data behind it every 60s and re-render only when it actually changed (ETag compare, so a quiet page never flickers)
(function () {
  const WATCH = [
    [/^#\/b\/news/, ['/api/c/news']],
    [/^#\/b\/upd/, ['/api/c/news']],
    [/^#\/km/, ['/data/km_text.json', '/data/km_newsaud.json']],
    [/^#\/lev/, ['/data/levayos.json']],
    [/^#\/bul/, ['/data/bul_paper.json']],
    [/^#\/simchas/, ['/data/simchas.json']],
    [/^#\/b\/vid/, ['/data/videos.json']],
    [/^#\/?$/, ['/data/news_top.json', '/api/c/news']],
  ];
  const sig = {};
  async function tag(u) { try { const r = await fetch(u, { method: 'HEAD', cache: 'no-cache' }); return (r.headers.get('etag') || r.headers.get('last-modified') || ''); } catch (e) { return null; } }
  async function tick() {
    if (document.visibilityState !== 'visible') return;
    const h = location.hash || '#/';
    for (const w of WATCH) {
      if (!w[0].test(h)) continue;
      let changed = false;
      for (const u of w[1]) { const e = await tag(u); if (e === null) continue; if (!(u in sig)) sig[u] = e; else if (sig[u] !== e) { sig[u] = e; changed = true; } }
      if (changed) { try { render(true); } catch (x) {} }
      break;
    }
  }
  window.addEventListener('hashchange', () => setTimeout(tick, 2000));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(tick, 800); });
  setInterval(tick, 60e3);
})();
