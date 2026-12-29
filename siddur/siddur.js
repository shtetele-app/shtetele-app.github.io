// שטעטל · סידור module: נוסח chooser (ספרד · אשכנז · סאטמאר) + the luach logic that marks what is said today.
(function () {
  const NUS = [['satmar', 'סאטמאר']]; // the user 7:18 PM Nov 1: Satmar only
  // v282ch (the user Nov 9 1:06 PM "collections by chassidus … all three"): a נוסח per chassidus/kehilla. Default stays סאטמאר. Each one maps to a FREE base text:
  // satmar = the Satmar siddur (c4c2da04's text, unchanged) · sf = נוסח ספרד, סידור מצודה (Sefaria, CC-BY) as printed · ash = נוסח אשכנז, סידור מצודה. No tefillah text is typed in. /*v282ch*/
  const NCH = [['satmar', 'סאטמאר', 'satmar'], ['belz', 'בעלזא', 'sf'], ['bobov', 'באבוב', 'sf'], ['vizhnitz', 'וויזניץ', 'sf'], ['ger', 'גור', 'sf'], ['skver', 'סקווירא', 'sf'], ['klausenburg', 'צאנז-קלויזנבורג', 'sf'], ['pupa', 'פאפא', 'sf'], ['toldos', 'תולדות אהרן', 'sf'], ['chabad', 'חב״ד', 'sf'], ['sefard', 'נוסח ספרד (רעגולער)', 'sf'], ['ashkenaz', 'נוסח אשכנז · ליטוויש', 'ash']]; /*v282ch*/
  const nchGet = () => { try { const v = localStorage.getItem('kh_nchas'); if (NCH.some((x) => x[0] === v)) return v; } catch (e) {} return 'satmar'; }; /*v282ch*/
  const nchRow = () => NCH.find((x) => x[0] === nchGet()) || NCH[0]; /*v282ch*/
  try { localStorage.setItem('kh_nusach', nchRow()[2]); } catch (e) {} /*v282ch*/
  const ASH = ['shachris', 'mincha', 'maariv', 'shema', 'levana', 'bentshen', 'brachos', 'rc', 'shabbosshachris' /*sd5c*/, 'yomtov' /*sd5c*/, 'shabbosmincha' /*sd5d*/, 'erevshabbos' /*sd5d*/];
  const getN = () => nchRow()[2]; /*v282ch*/
  const setN = (n, ch) => { const r = NCH.find((x) => x[0] === ch) || NCH.find((x) => x[2] === n) || NCH[0]; try { localStorage.setItem('kh_nchas', r[0]); localStorage.setItem('kh_nusach', r[2]); } catch (e) {} }; /*v282ch*/
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ---------- Hebrew calendar (device's own engine, offline) ----------
  const HF = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  const MI = { Tishri: 1, Heshvan: 2, Kislev: 3, Tevet: 4, Shevat: 5, Adar: 6, 'Adar I': 6, 'Adar II': 7, Nisan: 8, Iyar: 9, Sivan: 10, Tamuz: 11, Av: 12, Elul: 13 };
  function H(dt) {
    const p = HF.formatToParts(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12)); const o = {};
    p.forEach((x) => { o[x.type] = x.value; });
    let mn = o.month; if (mn === 'Adar II') mn = 'Adar2'; if (mn === 'Adar I') mn = 'Adar1';
    return { d: +o.day, m: mn, y: +o.year, dow: dt.getDay(), dt };
  }
  const add = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n, 12);
  const isLeap = (y) => ((7 * y + 1) % 19) < 7;
  const adarP = (h) => (isLeap(h.y) ? h.m === 'Adar2' : h.m === 'Adar'); // the Purim Adar
  function chanuka(dt) { for (let k = 0; k < 8; k++) { const h = H(add(dt, -k)); if (h.m === 'Kislev' && h.d === 25) return k + 1; } return 0; }
  function rc(h) { return (h.d === 30) || (h.d === 1 && h.m !== 'Tishri'); }
  function fast(h) {
    const { m, d, dow } = h;
    if (m === 'Tishri' && ((d === 3 && dow !== 6) || (d === 4 && dow === 0))) return 'צום גדליה';
    if (m === 'Tevet' && d === 10) return 'עשרה בטבת';
    if (adarP(h) && ((d === 13 && dow !== 6) || (d === 11 && dow === 4))) return 'תענית אסתר';
    if (m === 'Tamuz' && ((d === 17 && dow !== 6) || (d === 18 && dow === 0))) return 'שבעה עשר בתמוז';
    if (m === 'Av' && ((d === 9 && dow !== 6) || (d === 10 && dow === 0))) return 'תשעה באב';
    return '';
  }
  function cholHamoed(h) { return (h.m === 'Tishri' && h.d >= 17 && h.d <= 21) ? 'sukkos' : (h.m === 'Nisan' && h.d >= 17 && h.d <= 20) ? 'pesach' : ''; }
  function yomTov(h) { const { m, d } = h; return (m === 'Tishri' && [1, 2, 10, 15, 16, 22, 23].includes(d)) || (m === 'Nisan' && [15, 16, 21, 22].includes(d)) || (m === 'Sivan' && [6, 7].includes(d)); }
  function purim(h) { return adarP(h) && (h.d === 14 || h.d === 15) ? h.d : 0; }
  // days with no tachanun (chassidish / Sefard custom; Ashkenaz the same list except where noted)
  function noTach(dt, nus) {
    const h = H(dt); const { m, d } = h; const why = [];
    if (h.dow === 6) why.push('שבת');
    if (rc(h)) why.push('ראש חודש');
    if (m === 'Nisan') why.push('חודש ניסן');
    if (m === 'Iyar' && d === 14) why.push('פסח שני');
    if (m === 'Iyar' && d === 18) why.push('ל"ג בעומר');
    if (m === 'Sivan' && d <= 12) why.push('ימי התשלומין פון שבועות');
    if (m === 'Av' && (d === 9 || d === 15)) why.push(d === 9 ? 'תשעה באב' : 'ט"ו באב');
    if (m === 'Elul' && d === 29) why.push('ערב ראש השנה');
    if (m === 'Tishri' && (d <= 2 || d >= 9)) why.push(d <= 2 ? 'ראש השנה' : d === 9 ? 'ערב יום כיפור' : 'יום כיפור ביז ראש חודש חשון');
    if (chanuka(dt)) why.push('חנוכה');
    if (m === 'Shevat' && d === 15) why.push('ט"ו בשבט');
    if (purim(h)) why.push(h.d === 14 ? 'פורים' : 'שושן פורים');
    if (isLeap(h.y) && h.m === 'Adar1' && (d === 14 || d === 15)) why.push('פורים קטן');
    if (nus === 'satmar' && m === 'Kislev' && d === 21) why.push('כ"א כסלו (סאטמאר)');
    if (nus === 'satmar' && m === 'Av' && d === 26) why.push('כ"ו מנחם אב, יארצייט פונעם סאטמארער רבי\'ן');
    return why;
  }
  function sunsetMs(now) { try { const t = typeof zt === 'function' ? zt() : null; if (t && t.sunset) { const s = Date.parse(t.sunset); if (new Date(s).toDateString() === now.toDateString()) return s; } } catch (e) {} return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 30).getTime(); }
  const NIGHT = ['maariv', 'shema', 'levana'];
  // ---------- everything about "today" for one tefila ----------
  function today(gid, nus, nowArg) {
    const now = nowArg || new Date(); const civ = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const afterShkia = now.getTime() >= sunsetMs(now);
    const night = afterShkia || now.getHours() < 4;
    // the halachic day this tefila belongs to
    let dt = civ;
    const isNightTefila = NIGHT.includes(gid) || (!gid && afterShkia);
    if (isNightTefila && afterShkia) dt = add(civ, 1);
    if (gid === 'bentshen' || gid === 'brachos') dt = afterShkia ? add(civ, 1) : civ; // a meal after shkia: approximate
    const h = H(dt); const { m, d } = h;
    const F = {};
    F.rc = rc(h); F.chm = cholHamoed(h); F.yt = yomTov(h);
    F.yv = F.rc || !!F.chm || F.yt;
    F.chanuka = !!chanuka(dt); F.chanukaDay = chanuka(dt);
    F.purim = !!purim(h);
    F.alh = F.chanuka || F.purim;
    F.fast = fast(h); F.tb = F.fast === 'תשעה באב';
    F.shabbos = h.dow === 6; F.motzash = isNightTefila && afterShkia && now.getDay() === 6;
    F.ayt = m === 'Tishri' && d <= 10;
    F.winter = (m === 'Tishri' && d >= 22) || ['Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar1', 'Adar2'].includes(m) || (m === 'Nisan' && d < 15);
    F.summer = !F.winter;
    // V'sein tal umatar outside Eretz Yisroel: from Maariv of Dec 4 (Dec 5 before a civil leap year) until Pesach
    const y = civ.getMonth() >= 8 ? civ.getFullYear() : civ.getFullYear() - 1;
    const start = new Date(y, 11, ((y + 1) % 4 === 0) ? 5 : 4, 12); // civil evening when it starts
    const ref = isNightTefila && afterShkia ? civ : add(civ, -1); // daytime tefilos start the day after
    F.tal = ref >= start && F.winter && !(m === 'Tishri');
    const nt = noTach(dt, nus); F.noTachWhy = nt;
    F.tach = !nt.length && !F.yt;
    if (gid === 'mincha') {
      const tom = noTach(add(civ, 1), nus); const ht = H(add(civ, 1));
      if (now.getDay() === 5) nt.push('ערב שבת');
      else if (tom.length && !(tom.length === 1 && tom[0] === 'שבת')) nt.push('ערב ' + tom[0]);
      else if (yomTov(ht)) nt.push('ערב יום טוב');
      F.tach = !nt.length && !F.yt;
    }
    if (NIGHT.includes(gid)) F.tach = false;
    F.mondayThursday = h.dow === 1 || h.dow === 4;
    F.avinu = (F.ayt && d >= 3 && d !== 10 && !F.shabbos && !(gid === 'mincha' && (now.getDay() === 5 || d === 9))) || (!!F.fast && !F.tb);
    F.hallel = F.chanuka || (F.chm === 'sukkos') ? 'full' : (F.rc || F.chm === 'pesach') ? 'half' : '';
    if (F.ayt && d <= 2) F.hallel = '';
    F.elul = m === 'Elul' || (m === 'Tishri' && d <= (nus === 'ash' ? 22 : 21));
    F.lamen = !F.rc && !F.chanuka && !F.purim && !F.chm && !F.tb && !(m === 'Nisan' && d === 14) && !(m === 'Tishri' && d === 9) && !F.yt;
    F.sodah = !F.chm || F.chm !== 'pesach'; if (m === 'Nisan' && d === 14) F.sodah = false; if (m === 'Tishri' && d === 9) F.sodah = false;
    // Sefiras HaOmer: tonight's count
    F.omer = 0;
    if (m === 'Nisan' && d >= 16) F.omer = d - 15; else if (m === 'Iyar') F.omer = d + 15; else if (m === 'Sivan' && d <= 5) F.omer = d + 44;
    // Kiddush Levana: from 3 days after the molad (chassidim: 7) until the 15th
    const lvFrom = nus === 'ash' ? 3 : 7;
    F.levana = d >= lvFrom && d <= 14 && !(m === 'Av' && d < 10) && !(m === 'Tishri' && d < 10);
    F.dow = h.dow; F.h = h; F.night = night; F.afterShkia = afterShkia; F.nus = nus;
    return F;
  }
  const DOWN = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const HMN = { Tishri: 'תשרי', Heshvan: 'חשון', Kislev: 'כסלו', Tevet: 'טבת', Shevat: 'שבט', Adar: 'אדר', Adar1: 'אדר א׳', Adar2: 'אדר ב׳', Nisan: 'ניסן', Iyar: 'אייר', Sivan: 'סיון', Tamuz: 'תמוז', Av: 'מנחם אב', Elul: 'אלול' };
  function hn(n) { const o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט']; const t = ['', 'י', 'כ', 'ל', 'מ']; if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז'; const s = t[Math.floor(n / 10)] + o[n % 10]; return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳'; }
  // the one line on top: what is added / skipped today
  function line(F, gid) {
    const add = [], skip = [];
    if (F.yv) add.push('יעלה ויבא');
    if (F.alh) add.push('על הנסים');
    if (F.hallel && (gid === 'shachris' || !gid)) add.push(F.hallel === 'full' ? 'גאנץ הלל' : 'האלב הלל');
    if (F.fast) add.push('עננו' + (F.tb ? '' : ', אבינו מלכנו') + ' (' + F.fast + ')');
    else if (F.avinu) add.push('אבינו מלכנו');
    if (F.ayt) add.push('המלך הקדוש, זכרנו');
    if (F.elul) add.push("לדוד ה' אורי");
    if (F.omer) add.push('ספירה: ' + hn(F.omer) + ' טאג');
    if (F.rc && (gid === 'shachris' || !gid)) add.push('ברכי נפשי');
    if (gid !== 'shema' && gid !== 'bentshen' && gid !== 'brachos') {
      add.push(F.winter ? 'משיב הרוח' : (F.nus === 'ash' ? '(נישט קיין משיב הרוח)' : 'מוריד הטל'));
      add.push(F.tal ? 'ותן טל ומטר' : (F.nus === 'satmar' ? 'ברכנו' : 'ותן ברכה')); /*sd5*/
    }
    if (!F.tach && !NIGHT.includes(gid)) skip.push('תחנון' + (F.noTachWhy.length ? ' (' + F.noTachWhy.join(', ') + ')' : ''));
    if (!F.lamen && (gid === 'shachris' || !gid)) skip.push('למנצח');
    const day = `${['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת קודש'][F.dow]}, ${hn(F.h.d)} ${HMN[F.h.m] || ''}`; /*yi4*/
    return { day, add, skip };
  }
  function topHTML(gid, nus) {
    const F = today(gid, nus); const L = line(F, gid);
    
    const extra = [];
    if (F.hallel && (gid === 'shachris' || !gid)) extra.push(`<button class="sdgo" data-sid="rc">📖 ${F.hallel === 'full' ? 'גאנץ הלל' : 'האלב הלל'} — דריקט דא</button>`);
    if (F.levana && (!gid || gid === 'maariv') && F.afterShkia) extra.push(`<button class="sdgo" data-sid="levana">🌙 היינט ביינאכט קען מען מקדש זיין די לבנה</button>`);
    if (F.omer && (!gid || gid === 'maariv') && F.afterShkia) extra.push(`<div class="sdomer">🌾 היינט ביינאכט ציילט מען: <b>היום ${F.omer} ${F.omer === 1 ? 'יום' : 'ימים'} לעומר</b></div>`);
    return `<div class="sdtop">${nchHTML() /*v282ch*/}
      <div class="sdday">📅 ${esc(L.day)}${NIGHT.includes(gid) && F.afterShkia ? ' (ביינאכט)' : ''}</div>
      ${L.add.length ? `<div class="sdline"><b>היינט:</b> ➕ ${esc(L.add.join(' · '))}</div>` : ''}${extra.join('')}</div>`;
  }
  // ---------- tag the paragraphs of one rendered group ----------
  const NK = /[\u0591-\u05C7]/g;
  const plain = (el) => el.textContent.replace(NK, '').replace(/־/g, ' ').replace(/\s+/g, ' ').trim();
  const NAMES = { yv: 'יעלה ויבא', alh: 'על הנסים', chanuka: 'חנוכה', purim: 'פורים', shabbos: 'שבת', ayt: 'עשרת ימי תשובה', summer: 'זומער (מוריד הטל)', winter: 'ווינטער (משיב הרוח)', tal: 'טל ומטר', notal: 'ותן ברכה', notal2: 'ברכנו' /*sd5*/, fast: 'תענית', tach: 'תחנון', mt: 'מאנטאג/דאנערשטאג', avinu: 'אבינו מלכנו', rc: 'ראש חודש', elul: "לדוד ה' אורי (אלול)", omer: 'ספירת העומר', motzash: 'מוצאי שבת', lamen: 'למנצח', sodah: 'מזמור לתודה', yt: 'יום טוב', rh: 'ראש השנה', sukkos: 'סוכות', pesach: 'פסח', shavuos: 'שבועות', shmini: 'שמיני עצרת', never: 'אנדערע טעג', tb: 'תשעה באב', note: 'הלכה' };
  function val(c, F, extra) {
    switch (c) {
      case 'summer': return F.summer && F.nus !== 'ash';
      case 'notal': return !F.tal; case 'notal2': return !F.tal; /*sd5*/
      case 'tach': return F.tach;
      case 'mt': return F.tach && F.mondayThursday;
      case 'fast': return !!F.fast;
      case 'sukkos': return F.chm === 'sukkos' || (F.h.m === 'Tishri' && [15, 16].includes(F.h.d));
      case 'pesach': return F.chm === 'pesach' || (F.h.m === 'Nisan' && [15, 16, 21, 22].includes(F.h.d));
      case 'shavuos': return F.h.m === 'Sivan' && [6, 7].includes(F.h.d);
      case 'shmini': return F.h.m === 'Tishri' && [22, 23].includes(F.h.d);
      case 'rh': return F.h.m === 'Tishri' && F.h.d <= 2;
      case 'omer': return !!F.omer;
      case 'dow': return extra === F.dow;
      case 'tb': return F.h.m === 'Av' && F.h.d === 9;
      case 'never': return false;
      default: return !!F[c];
    }
  }
  const PARA = [ // [regex on the paragraph's plain text, condition]
    [/^(בחנוכה( אומרים)?:? )?בימי מתתיהו/, 'chanuka'], [/^(בפורים( אומרים)?:? )?בימי מרדכי/, 'purim'],
    [/^ו?על הנסים ועל הפרקן/, 'alh'], [/^רצה והחליצנו/, 'shabbos'],
    [/^(אלהינו ואלהי אבותינו )?יעלה ויבא/, 'yv'], [/^זכרנו יהוה אלהינו בו לטובה/, 'yv'],
    [/^לר"ח:/, 'rc'], [/^לפסח:/, 'pesach'], [/^(לסכות|בסוכות):/, 'sukkos'], [/^(בשבועות|לשבועות):/, 'shavuos'], [/^לש"ע/, 'shmini'], [/^לר"ה:/, 'rh'],
    [/^(בעשי"ת:? )?(זכרנו לחיים|מי כמוך אב הרחמ|וכתוב לחיים|בספר חיים)/, 'ayt'], [/^בעשי"ת/, 'ayt'], [/^ברוך אתה יהוה המלך (הקדוש|המשפט)/, 'ayt'], [/^נחם יהוה אלהינו/, 'tb'], [/^\(?אתה חוננתנו/, 'motzash'],
    [/^מוריד הטל:?$/, 'summer'], [/^משיב הרוח ומוריד הגשם/, 'winter'],
    [/^(ותן )?טל ומטר לברכה:?$/, 'tal'], [/^(ותן )?ברכה:?$/, 'notal'], [/^ברך עלינו יהוה אלהינו את.{0,70}ותן טל ומטר לברכה/, 'tal'], [/^ברכנו יהוה אלהינו במעשה ידינו/, 'notal2'] /*sd5 תפלה ישרה*/,
    [/^הרחמן הוא ינחילנו יום שכלו שבת/, 'shabbos'], [/^הרחמן הוא יחדש עלינו את ?החדש/, 'rc'], [/^הרחמן הוא ינחילנו יום שכלו טוב/, 'yt'],
    [/^הרחמן הוא יחדש עלינו את ?השנה/, 'rh'], [/^הרחמן הוא יקים לנו את ?סכת/, 'sukkos'],
    [/^עננו /, 'fast'], [/^בתענית ציבור:? ?אבינו/, 'fast'],
    [/^מזמור לתודה/, 'sodah'], [/^למנצח מזמור לדוד יענך/, 'lamen'],
  ];
  const PART = [[/תחנון|נפילת אפי|שומר ישראל|וידוי/, 'tach'], [/לשני וחמישי/, 'mt'], [/אבינו מלכנו/, 'avinu'], [/ברכי נפשי/, 'rc'], [/^לדוד( ה')?$/, 'elul'], [/מוצאי שבת/, 'motzash'], [/ספירת העומר/, 'omer'], [/^למנצח$/, 'lamen'], [/^מזמור לתודה$/, 'sodah']];
  const DOWRX = /^ב(ראשון|שני|שלישי|רביעי|חמישי|שישי) בשבת:?$/; const DOWI = { ראשון: 0, שני: 1, שלישי: 2, רביעי: 3, חמישי: 4, שישי: 5 };
  function mark(el, on, c) {
    el.classList.add(on ? 'sd-on' : 'sd-off'); el.dataset.sdc = NAMES[c] || c;
  }
  function apply(view, gid, nus) {
    nus = nus || getN();
    const F = today(gid, nus); const heb = view.querySelector('.heb'); if (!heb) return F;
    let cur = null; let curC = null; let dowC = null; let omerN = 0; const omerEls = [];
    [...heb.children].forEach((el) => {
      if (el.tagName === 'H2') {
        const t = plain(el); curC = null; dowC = null;
        for (const [rx, c] of PART) if (rx.test(t)) { curC = c; break; }
        if (curC) { const on = val(curC, F); mark(el, on, curC); }
        cur = t; return;
      }
      const t = plain(el); if (!t) return;
      // the 7 days of shir shel yom
      const dm = t.match(DOWRX); if (dm && /שיר של יום/.test(cur || '')) dowC = DOWI[dm[1]];
      if (/שיר של יום/.test(cur || '') && dowC !== null && !/^הושיענו אלהי/.test(t)) { mark(el, val('dow', F, dowC), 'dow'); el.dataset.sdc = 'שיר של יום ' + ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'][dowC]; return; }
      if (curC) { const on = val(curC, F); mark(el, on, curC); if (curC === 'omer' && /^היום/.test(t)) omerEls.push(el); return; }
      for (const [rx, c] of PARA) if (rx.test(t)) { mark(el, val(c, F), c); break; }
    });
    // instruction lines ("בקיץ:", "בחנוכה:", "בראש חדש ובחול המועד אומרים זה:") follow the paragraph they introduce
    const kids = [...heb.children];
    kids.forEach((el, i) => {
      if (el.classList.contains('sd-on') || el.classList.contains('sd-off') || el.tagName === 'H2') return;
      const t = plain(el); if (t.length > 70 || !/:\s*$|אומרים|אומר$/.test(t) || /^ברוך אתה/.test(t)) return; /*sd5d: a ברכה ending (e.g. ברוך אתה ה' האל הקדוש:) is text, not an instruction line — it was hidden before בעשי"ת lines*/
      const nx = kids[i + 1]; if (nx && (nx.classList.contains('sd-on') || nx.classList.contains('sd-off'))) { el.classList.add(nx.classList.contains('sd-on') ? 'sd-on' : 'sd-off', 'sd-ins'); el.dataset.sdc = nx.dataset.sdc; }
    });
    // v147 (the user 8:2x "removed completely, not grey and not small"): inline "(בעשי"ת …)" alternatives inside a line, and the long halacha notes in small print, also go
    const ayt = val('ayt', F);
    heb.querySelectorAll('p, div').forEach((el) => {
      if (el.classList.contains('sd-off')) return;
      el.querySelectorAll('small').forEach((sm) => {
        const st = plain(sm);
        if (/^בעשי"ת:?$/.test(st)) { // "(בעשי"ת וּלְעֵלָּא מִכָּל)" / "עֹשֶׂה (בעשי"ת הַשָּׁלוֹם)"
          const nx = sm.nextSibling; const pv = sm.previousSibling;
          if (pv && pv.nodeType === 3 && /\(\s*$/.test(pv.textContent) && nx && nx.nodeType === 3 && /\)/.test(nx.textContent)) {
            const k = nx.textContent.indexOf(')'); const inner = nx.textContent.slice(0, k);
            pv.textContent = pv.textContent.replace(/\(\s*$/, ''); nx.textContent = (ayt ? inner.trim() + ' ' : '') + nx.textContent.slice(k + 1).replace(/^\s+/, ayt ? '' : ' ');
            sm.remove();
          }
          return;
        }
      });
      const t = plain(el); const sm1 = el.children.length === 1 && el.firstElementChild.tagName === 'SMALL' && plain(el.firstElementChild) === t;
      const noNk = !/[\u0591-\u05C7]/.test(el.textContent);
      if (sm1 && !el.firstElementChild.classList.contains('ty') /*sd5i: תפלה ישרה rubrics show*/ && ((noNk && t.length > 45) || /^(אם |שכח|טעה|הטועה|ברכה זו|עצה זו)/.test(t))) { el.classList.add('sd-off'); el.dataset.sdc = NAMES.note; return; } // halacha notes: not said
      if (sm1 && noNk && /^(בחורף|בקיץ|בימות החמה|בימות הגשמים|בעשי"ת)[^א-ת]*:?$/.test(t)) { el.classList.add('sd-off'); el.dataset.sdc = NAMES.note; return; } // season labels: the right words show without a label
      if (sm1 && noNk && /^בשבת וביו"ט/.test(t) && !val('shabbos', F) && !val('yt', F)) { el.classList.add('sd-off'); el.dataset.sdc = NAMES.shabbos; return; }
      if (sm1 && noNk && /^בתענית ציבור/.test(t) && !val('fast', F)) { el.classList.add('sd-off'); el.dataset.sdc = NAMES.fast; }
    });
    if (F.omer && omerEls[F.omer - 1]) { omerEls.forEach((e, i) => { if (i !== F.omer - 1) { e.classList.remove('sd-on'); e.classList.add('sd-off'); e.dataset.sdc = 'אנדערע טעג'; } }); omerEls[F.omer - 1].classList.add('sd-tonight'); }
    // collapse what is not said today; tap to open
    heb.querySelectorAll('.sd-off').forEach((el) => { el.setAttribute('role', 'button'); });
    // top bar
    const old = view.querySelector('.sdtop'); if (old) old.remove();
    view.insertAdjacentHTML('afterbegin', topHTML(gid, nus));
    const note = view.querySelector('.srcnote:not(.krins .srcnote)'); if (note) note.textContent = srcNote(gid, nus);
    try { kriasInSiddur(view, gid); } catch (e) {}
    return F;
  }
  function nchHTML() { /*v282ch*/
    const r = nchRow(), cur = r[0];
    const note = r[0] === 'chabad' ? 'נוסח האר״י איז נאך נישט דא אומזיסט אויפ׳ן אינטערנעט; דא שטייט נוסח ספרד, וואס איז די נאענטסטע.' : r[2] === 'sf' && r[0] !== 'sefard' ? r[1] + ' דאווענט נוסח ספרד. דער אייגענער סידור פון ' + r[1] + ' איז נאך נישט דא אומזיסט — דא שטייט דער רעגולערער נוסח ספרד; אין עטליכע ערטער קען זיין קליינע חילוקים.' : r[2] === 'ash' ? 'נוסח אשכנז איז דא פאר שחרית, מנחה, מעריב, קריאת שמע, ברכות, בענטשן, ר״ח און קידוש לבנה; די אנדערע — נוסח ספרד.' : '';
    return `<details class="nchips sdnch"><summary>נוסח: <b>${esc(r[1])}</b>${r[2] === 'sf' && r[0] !== 'sefard' ? ' <small>· נוסח ספרד</small>' : ''} <small>▾ טוישן</small></summary><div class="sdnchl">${NCH.map((x) => `<button class="sdnchb${x[0] === cur ? ' on' : ''}" data-nus="${x[2]}" data-nch="${x[0]}">${esc(x[1])}</button>`).join('')}</div>${note ? `<p class="sdnchn">${esc(note)}</p>` : ''}</details>`;
  } /*v282ch*/
  function srcNote(gid, nus) {
    if (nus === 'sf') return 'נוסח ספרד · סידור מצודה (1981), CC-BY, דורך ספריא' + (nchGet() !== 'sefard' ? ' · ' + nchRow()[1] : ''); /*v282ch*/
    if (nus === 'ash' && ASH.includes(gid)) return 'נוסח אשכנז · סידור מצודה (1981), CC-BY, דורך ספריא';
    if (nus === 'ash') return 'דא איז נאר דא נוסח ספרד · סידור מצודה, CC-BY, דורך ספריא';
    if (nus === 'satmar') return 'נוסח סאטמאר: נוסח ספרד (סידור מצודה, CC-BY, דורך ספריא) מיט די סאטמארער מנהגים: לוח, און במעריב שלום רב';
    return 'נוסח ספרד · סידור מצודה (1981), CC-BY, דורך ספריא';
  }
  function url(gid) { const n = getN(); if (n === 'sf' && SFX.includes(gid)) return '/siddur/sf/' + gid + '.json'; /*v282ch*/ return n === 'ash' && ASH.includes(gid) ? '/siddur/ash/' + gid + '.json' : '/siddur/' + gid + '.json'; }
  function key(gid) { const n = getN(); if (n === 'sf' && SFX.includes(gid)) return 'sfg:' + gid; /*v282ch*/ return (n === 'ash' && ASH.includes(gid) ? 'ash:' : 'sf:') + gid; }
  const SFX = ['maariv', 'mincha' /*sd4*/, 'shachris' /*sd5*/, 'erevshabbos' /*sd5*/, 'shabbosshachris' /*sd5*/, 'rc' /*sd5*/, 'yomtov' /*sd5*/, 'shabbosmincha' /*sd5*/, 'brachos' /*sd5*/, 'shema' /*sd5*/, 'bentshen' /*sd5*/]; /*v282ch: the general נוסח ספרד keeps the Metsudah Sefard text as printed where the Satmar siddur differs (weekday Maariv שלום רב; Mincha Tachanun — sd4) */
  function top(view, nus) { const old = view.querySelector('.sdtop'); if (old) old.remove(); view.insertAdjacentHTML('afterbegin', topHTML('', nus || getN())); const note = view.querySelector('.srcnote'); if (note) note.textContent = srcNote('', nus || getN()); }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-nus]');
    if (c) { setN(c.dataset.nus, c.dataset.nch /*v282ch*/); try { const dt = c.closest('details'); if (dt) dt.open = false; window.dispatchEvent(new HashChangeEvent('hashchange')); /*v282ch: re-draw the same screen in the new nusach (render() lives inside app.js) */ } catch (er) { location.reload(); } return; }
    const off = e.target.closest('.heb .sd-off'); if (off) { off.classList.toggle('sd-open'); }
  });
  // "make sure it's updating": when the day (or day/night) changes while the app stays open, mark the siddur again
  let lastKey = '';
  const dayKey = () => { const n = new Date(); return n.toDateString() + (n.getTime() >= sunsetMs(n) ? 'N' : 'D'); };
  function recheck() {
    const k = dayKey(); if (!lastKey) { lastKey = k; return; }
    if (k !== lastKey) { lastKey = k; try { if (typeof route !== 'undefined' && route[0] === 'siddur') render(true); } catch (e) {} }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') recheck(); });
  setInterval(recheck, 60000); recheck();

  // ---------- 📜 קריאת התורה (the user 7:18 PM Nov 1): today's leining by date, diaspora, text with nekudos + taamim ----------
  const YDOW = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת קודש'];
  const KTYPE = { weekday: 'מאנטאג/דאנערשטאג', shabbat: 'שבת', holiday: '' };
  const iso = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  const plainN = (s) => String(s || '').replace(NK, '');
  let KD = null;
  async function kData() {
    if (KD) return KD;
    const ok = (j) => j && j.days && Object.keys(j.days).some((d) => d >= iso(new Date()));
    let j = null;
    try { j = await (await fetch('/siddur/krias.json')).json(); } catch (e) {}
    if (!ok(j)) { try { j = await (await fetch('/siddur/krias.json?t=' + Date.now())).json(); } catch (e) {} }
    if (ok(j)) { try { localStorage.setItem('kh_krias', JSON.stringify(j)); } catch (e) {} }
    else { try { const c = JSON.parse(localStorage.getItem('kh_krias') || 'null'); if (c && c.days) j = c; } catch (e) {} }
    KD = j; return j;
  }
  function kDay() { const n = new Date(); return n.getTime() >= sunsetMs(n) ? add(n, 1) : n; } // after shkia: tomorrow's leining
  function kLabel(ds) { const [y, m, d] = ds.split('-').map(Number); const dt = new Date(y, m - 1, d, 12); const h = H(dt); return YDOW[dt.getDay()] + ', ' + hn(h.d) + ' ' + (HMN[h.m] || ''); }
  function kPick(j) { const all = Object.keys(j.days || {}).sort(); const t = iso(kDay()); const today = all.includes(t) ? t : ''; const next = all.find((d) => d > t) || ''; return { all: all.filter((d) => d >= iso(new Date())), today, next, t }; }
  function kName(rs) { return rs.map((r) => plainN(r.name) + (r.type === 'weekday' ? ' (' + (KTYPE.weekday) + ')' : '')).join(' · '); }
  async function kriasLine() {
    const j = await kData(); if (!j) return 'דריקט דא — לייענען לויט היינט';
    const p = kPick(j);
    if (p.today) return (p.t !== iso(new Date()) ? 'מארגן אינדערפרי: ' : 'היינט: ') + kName(j.days[p.today]);
    if (p.next) return kLabel(p.next) + ': ' + kName(j.days[p.next]);
    return 'לייענען לויט היינט';
  }
  async function kriasTile(el) { if (!el) return; el.innerHTML = `<button class="nowbtn krbtn" data-sid="krias"><span class="ic">📜</span><span><small>קריאת התורה</small><b>…</b></span></button>`; const t = await kriasLine(); const b = el.querySelector('b'); if (b) b.textContent = t; }
  const BR = `<div class="krbr"><div class="sh">פאר דער עליה</div><p><small>העולה:</small> בָּרְכוּ אֶת יְהֹוָה הַמְבֹרָךְ:</p><p><small>הקהל והעולה:</small> בָּרוּךְ יְהֹוָה הַמְבֹרָךְ לְעוֹלָם וָעֶד:</p><p>בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר בָּחַר בָּנוּ מִכָּל הָעַמִּים, וְנָתַן לָנוּ אֶת תּוֹרָתוֹ. בָּרוּךְ אַתָּה יְהֹוָה, נוֹתֵן הַתּוֹרָה:</p><div class="sh">נאך דער עליה</div><p>בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר נָתַן לָנוּ תּוֹרַת אֱמֶת, וְחַיֵּי עוֹלָם נָטַע בְּתוֹכֵנוּ. בָּרוּךְ אַתָּה יְהֹוָה, נוֹתֵן הַתּוֹרָה:</p></div>`;
  const vHTML = (v) => v.map((x) => `<span class="krv"><sup>${hn(x[1])}</sup> ${esc(x[2])}</span>`).join(' ');
  function alHTML(a) { return `<h2>${esc(a.l)} <small>· ${esc(a.ref)}</small></h2><p class="krp">${vHTML(a.v)}</p>`; }
  function readHTML(r) {
    let h = `<div class="sech krh">${esc(plainN(r.name))}${r.type === 'weekday' ? ' — ' + KTYPE.weekday : r.type === 'shabbat' ? ' — שבת שחרית' : ''}</div>`;
    h += (r.al || []).map(alHTML).join('');
    if (r.haft && r.haft.length) h += `<h2>📖 הפטרה <small>· ${esc(r.haft.map((x) => x.ref).join(', '))}</small></h2>` + r.haft.map((x) => `<p class="krp">${vHTML(x.v)}</p>`).join('');
    if (r.mincha) h += `<div class="sech krh">שבת מנחה — ${esc(plainN(r.mincha.name))}</div>` + r.mincha.al.map(alHTML).join('');
    return h;
  }
  async function krias(view, want) {
    const j = await kData();
    if (!j || !j.days) { view.innerHTML = `<div class="empty">📶 ס'איז נישט דא קיין קאנעקשן — עפנט עס איינמאל מיט אינטערנעט, דערנאך גייט עס אויך אן אינטערנעט</div>`; return; }
    const p = kPick(j); const sel = (want && j.days[want]) ? want : (p.today || p.next || p.all[0]);
    if (!sel || !j.days[sel]) { view.innerHTML = `<div class="empty">📶 קריאת התורה איז נישט דערהיינטיקט נאך — פרובירט א ביסל שפעטער</div>`; return; } // v366: stale krias.json no longer crashes the page
    const chips = p.all.slice(0, 8).map((d) => `<button class="nchip${d === sel ? ' on' : ''}" data-krd="${d}">${d === p.t ? (p.t !== iso(new Date()) ? 'מארגן' : 'היינט') : esc(kLabel(d).split(',')[0])}<br><small>${esc(kLabel(d).split(', ')[1] || '')}</small></button>`).join('');
    const head = p.today ? (p.t !== iso(new Date()) ? 'מארגן אינדערפרי: ' : 'היינט: ') + kName(j.days[p.today]) : (p.next ? kLabel(p.next) + ': ' + kName(j.days[p.next]) : '');
    view.innerHTML = `<div class="sdtop krtop"><div class="sdday">📅 ${esc(kLabel(sel))}</div><div class="sdline">${esc(head)}</div><div class="krchips">${chips}</div></div>
      <details class="krdet"><summary>🙏 ברכות התורה</summary><div class="heb">${BR}</div></details>
      <div class="heb">${(j.days[sel] || []).map(readHTML).join('')}</div>
      <p class="srcnote">${esc(j.src || '')} · חוץ לארץ</p>`;
  }
  document.addEventListener('click', (e) => { const c = e.target.closest('[data-krd]'); if (!c) return; const v = c.closest('#view') || document.getElementById('view'); if (v) { krias(v, c.dataset.krd); window.scrollTo(0, 0); } });

  // v152 (the user 8:25 AM Nov 2): קריאת התורה INSIDE the tefillah, at its place, only on days it is read (Mon/Thu, Shabbos, Rosh Chodesh, fast days, Yom Tov, Chanuka, Purim, Chol Hamoed); other days the whole Torah-reading part is gone
  const KRPART = { shachris: /^קריאת התורה$/, shabbosshachris: /^(סדר קריאת התורה בשבת|ברכת התורה)$/, rc: /^קריאת התורה לראש חדש$/ };
  async function kriasInSiddur(view, gid) {
    const rx = KRPART[gid]; if (!rx) return; const heb = view.querySelector('.heb'); if (!heb) return;
    heb.querySelectorAll('.krins').forEach((e) => e.remove());
    const kids = [...heb.children]; const hs = kids.filter((e) => e.tagName === 'H2' && rx.test(plain(e))); if (!hs.length) return;
    const j = await kData(); if (!view.isConnected) return;
    const ds = iso(kDay()); const all = (j && j.days && j.days[ds]) || [];
    const rs = all.filter((r) => (gid === 'shabbosshachris' ? r.type !== 'weekday' : r.type !== 'shabbat') && (r.al || []).length);
    const partEls = (h) => { const out = [h]; let e = h.nextElementSibling; while (e && e.tagName !== 'H2') { out.push(e); e = e.nextElementSibling; } return out; };
    if (!rs.length) { // nothing is read today -> the Torah reading part is not shown at all (weekday siddur only; Shabbos/RC always read)
      if (gid === 'shachris' && j && j.days) hs.forEach((h) => partEls(h).forEach((e) => { e.classList.remove('sd-on'); e.classList.add('sd-off'); e.dataset.sdc = 'קריאת התורה'; }));
      /*v394: a page that is only the Torah reading would be blank: say why, with the show button */
      if (gid === 'shachris' && !heb.querySelector('.sdnot') && ![...heb.children].some((e) => e.tagName !== 'H2' && e.offsetParent !== null && e.textContent.trim())) {
        let en = false; try { en = /en/.test(localStorage.getItem('kh_lang') || ''); } catch (x) {}
        heb.insertAdjacentHTML('beforeend', `<div class="sdnot">⛔ ${en ? 'This is not said today.' : 'דאס זאגט מען נישט היינט.'}<button class="sdshow">${en ? 'Show it anyway' : 'ווייזט סיי ווי'}</button></div>`);
      }
      return;
    }
    const h = hs[hs.length - 1]; const els = partEls(h);
    // the reading goes right after the oleh's first bracha ("...נותן התורה" of אשר בחר בנו), before "לאחר הקריאה"; else at the end of the part
    let at = els.find((e) => /אשר בחר בנו מכל העמים/.test(plain(e))); if (!at) at = els[els.length - 1];
    const body = rs.map((r) => `<div class="sech krh">📜 ${esc(plainN(r.name))}${r.type === 'weekday' ? ' — ' + KTYPE.weekday : ''}</div>` + (r.al || []).map(alHTML).join('')
      + (gid === 'shabbosshachris' && r.haft && r.haft.length ? `<h3 class="krh3">📖 הפטרה <small>· ${esc(r.haft.map((x) => x.ref).join(', '))}</small></h3>` + r.haft.map((x) => `<p class="krp">${vHTML(x.v)}</p>`).join('') : '')).join('');
    at.insertAdjacentHTML('afterend', `<div class="krins">${body}<p class="srcnote">${esc((j && j.src) || '')} · חוץ לארץ</p></div>`);
  }
  window.ShtetlSiddur = { krias, kriasTile, kriasLine, today, apply, top, url, key, getN, setN, line, noTach, H };
})();
