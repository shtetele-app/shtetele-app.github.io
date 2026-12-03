/* v282ch — 📚 ספרים לויט חסידות: each chassidus its own shelf (the user Nov 9 1:06 PM "collections divided by the chassidus").
   Only seforim whose text is free on Sefaria open; the rest are listed as "not available yet" (no invented text).
   window.SefShelves = { render(lib, v) }  — called from seforim.js vShelf (marked v282ch). */
(function () {
  'use strict';
  var S = [{"id": "satmar", "y": "סאטמאר", "e": "Satmar", "ny": "סיגעט · סאטמאר", "ne": "Sighet · Satmar", "b": [["Yismach Moshe", "ישמח משה"]], "na": [["ויואל משה", "Vayoel Moshe"], ["על הגאולה ועל התמורה", "Al HaGeulah VeAl HaTemurah"], ["דברי יואל", "Divrei Yoel"], ["ייטב לב", "Yetev Lev"], ["קדושת יום טוב", "Kedushas Yom Tov"], ["עצי חיים", "Atzei Chaim"]]}, {"id": "ger", "y": "גור", "e": "Ger", "ny": "", "ne": "", "b": [["Sefat Emet", "שפת אמת"], ["Chiddushei HaRim on Torah", "חידושי הרי\"מ על התורה"], ["Chiddushei HaRim on Bava Kamma", "חידושי הרי\"מ על בבא קמא"], ["Chiddushei HaRim on Bava Metzia", "חידושי הרי\"מ על בבא מציעא"], ["Chiddushei HaRim on Bava Batra", "חידושי הרי\"מ על בבא בתרא"], ["Chiddushei HaRim on Gittin", "חידושי הרי\"מ על גיטין"], ["Chiddushei HaRim on Ketubot", "חידושי הרי\"מ על כתובות"], ["Chiddushei HaRim on Kiddushin", "חידושי הרי\"מ על קידושין"], ["Chiddushei HaRim on Shevuot", "חידושי הרי\"מ על שבועות"], ["Chiddushei HaRim Responsa", "שו\"ת חידושי הרי\"מ"]], "na": [["אמרי אמת", "Imrei Emes"]]}, {"id": "vizhnitz", "y": "וויזשניץ", "e": "Vizhnitz", "ny": "קאסוב · וויזניץ", "ne": "Kosov · Vizhnitz", "b": [], "na": [["צמח צדיק", "Tzemach Tzaddik"], ["אהבת שלום (קאסוב)", "Ahavas Shalom (Kosov)"]]}, {"id": "belz", "y": "בעלזא", "e": "Belz", "ny": "", "ne": "", "b": [], "na": [["דובר שלום", "Dover Shalom"]]}, {"id": "bobov", "y": "באבאוו", "e": "Bobov", "ny": "", "ne": "", "b": [], "na": [["קדושת ציון", "Kedushas Tzion"]]}, {"id": "sanz", "y": "צאנז · קלויזנבורג", "e": "Sanz · Klausenburg", "ny": "", "ne": "", "b": [], "na": [["דברי חיים", "Divrei Chaim"], ["שפע חיים", "Shefa Chaim"], ["דברי יציב", "Divrei Yatziv"]]}, {"id": "spinka", "y": "ספינקא", "e": "Spinka", "ny": "", "ne": "", "b": [], "na": [["אמרי יוסף", "Imrei Yosef"]]}, {"id": "modzitz", "y": "מאדזשיץ", "e": "Modzitz", "ny": "", "ne": "", "b": [], "na": [["דברי ישראל", "Divrei Yisrael"]]}, {"id": "skulen", "y": "סקולען", "e": "Skulen", "ny": "", "ne": "", "b": [], "na": [["נועם אליעזר", "Noam Eliezer"]]}, {"id": "pupa", "y": "פאפא", "e": "Pupa", "ny": "", "ne": "", "b": [], "na": [["ויחי יוסף", "Vayechi Yosef"]]}, {"id": "chabad", "y": "חב״ד", "e": "Chabad", "ny": "", "ne": "", "b": [["Tanya", "תניא"], ["Likkutei Torah", "לקוטי תורה"], ["Torah Ohr", "תורה אור"], ["Derekh Mitzvotekha", "דרך מצותיך"], ["The Gate of Unity", "נר מצוה ותורה אור; שער היחוד"], ["Kuntres HaHitpa'alut", "קונטרס ההתפעלות"]], "na": []}, {"id": "chernobyl", "y": "טשערנאביל · סקווירא", "e": "Chernobyl · Skver", "ny": "סקווירא, ראחמיסטריווקא, טאלנא — צווייגן פון טשערנאביל", "ne": "Skver, Rachmastrivka, Talne — branches of Chernobyl", "b": [["Me'or Einayim", "מאור עינים"]], "na": []}, {"id": "ruzhin", "y": "רוזשין · סאדיגורא · באיאן", "e": "Ruzhin · Sadigura · Boyan", "ny": "", "ne": "", "b": [["Irin Kadishin", "עירין קדישין"], ["Irin Kadishin Tinyana", "עירין קדישין תניינא"], ["Irin Kadishin Tlita'a", "עירין קדישין תליתאה"], ["Beit Yisrael (Ruzhin)", "בית ישראל (רוז'ין)"]], "na": []}, {"id": "sochatchov", "y": "סאכאטשאוו", "e": "Sochatchov", "ny": "", "ne": "", "b": [["Shem MiShmuel", "שם משמואל"]], "na": [["אבני נזר", "Avnei Nezer"]]}, {"id": "dinov", "y": "דינאוו · מונקאטש", "e": "Dinov · Munkatch", "ny": "", "ne": "", "b": [["Bnei Yissaschar", "בני יששכר"], ["Agra DeKala", "אגרא דכלה"]], "na": []}, {"id": "karlin", "y": "קארלין", "e": "Karlin", "ny": "", "ne": "", "b": [["Beit Aharon", "בית אהרן"]], "na": []}, {"id": "radomsk", "y": "ראדאמסק", "e": "Radomsk", "ny": "", "ne": "", "b": [["Tiferet Shlomo", "תפארת שלמה"]], "na": []}, {"id": "ropshitz", "y": "ראפשיץ", "e": "Ropshitz", "ny": "", "ne": "", "b": [["Zera Kodesh", "זרע קודש"], ["Imrei Shefer", "אמרי שפר"]], "na": []}, {"id": "koznitz", "y": "קאזשניץ", "e": "Kozhnitz", "ny": "", "ne": "", "b": [["Avodat Yisrael", "עבודת ישראל"]], "na": []}, {"id": "apta", "y": "אפטא", "e": "Apta", "ny": "", "ne": "", "b": [["Ohev Yisrael", "אוהב ישראל"]], "na": []}, {"id": "berditchev", "y": "בארדיטשוב", "e": "Berditchev", "ny": "", "ne": "", "b": [["Kedushat Levi", "קדושת לוי"]], "na": []}, {"id": "lizhensk", "y": "ליזשענסק", "e": "Lizhensk", "ny": "", "ne": "", "b": [["Noam Elimelekh", "נועם אלימלך"]], "na": []}, {"id": "lublin", "y": "לובלין", "e": "Lublin", "ny": "דער חוזה · ר׳ צדוק הכהן", "ne": "The Chozeh · R' Tzadok HaKohen", "b": [["Divrei Emet", "דברי אמת"], ["Tzidkat HaTzadik", "צדקת הצדיק"], ["Peri Tzadik", "פרי צדיק"], ["Resisei Layla", "רסיסי לילה"], ["Yisrael Kedoshim", "ישראל קדושים"], ["Machshavot Charutz", "מחשבות חרוץ"], ["Takanat HaShavin", "תקנת השבין"], ["Likkutei Maamarim", "ספר ליקוטי מאמרים"], ["Divrei Soferim", "דברי סופרים"], ["Dover Tzedek", "דובר צדק"], ["Meshiv Tzedek", "משיב צדק"], ["Ohr Zarua LaTzadik", "אור זרוע לצדיק"], ["Kometz HaMinchah", "קומץ המנחה"], ["Sichat Malakhei HaSharet", "שיחת מלאכי השרת"]], "na": []}, {"id": "izhbitz", "y": "איזשביצא · ראדזין", "e": "Izhbitz · Radzin", "ny": "", "ne": "", "b": [["Mei HaShiloach", "מי השלוח"], ["Beit Yaakov on Torah", "בית יעקב על התורה"], ["Tiferet Yosef", "תפארת יוסף"], ["Sod Yesharim", "סוד ישרים"], ["Sha'ar HaEmunah VeYesod HaChasidut", "שער האמונה ויסוד החסידות"]], "na": []}, {"id": "piaseczno", "y": "פיאסעצנא", "e": "Piaseczno", "ny": "", "ne": "", "b": [["Esh Kodesh", "אש קודש"], ["Hakhsharat HaAvrekhim", "הכשרת האברכים"], ["Bnei Machshava Tova", "בני מחשבה טובה"], ["Derekh HaMelekh", "דרך המלך"], ["Mevo HaShearim", "מבוא השערים"], ["Tzav VeZeruz", "צו וזרוז"]], "na": []}, {"id": "besht", "y": "בעל שם טוב און זיינע תלמידים", "e": "Baal Shem Tov & students", "ny": "מעזשביזש · מעזריטש · פאלנאה", "ne": "Mezhibuzh · Mezritch · Polnoye", "b": [["Ba'al Shem Tov", "בעל שם טוב על התורה"], ["Keter Shem Tov", "כתר שם טוב"], ["Tzava'at HaRivash", "צוואת הריב\"ש"], ["Toldot Yaakov Yosef", "תולדות יעקב יוסף"], ["Ben Porat Yosef", "בן פורת יוסף"], ["Ketonet Pasim", "כתונת פסים"], ["Tzofnat Paneach", "צפנת פענח"], ["Maggid Devarav leYaakov", "מגיד דבריו ליעקב"], ["Degel Machaneh Ephraim", "דגל מחנה אפרים"], ["Ohr HaMeir", "אור המאיר"], ["Peri HaAretz", "פרי הארץ"], ["Chayyim VaChesed", "חיים וחסד"], ["Yosher Divrei Emet", "יושר דברי אמת"]], "na": []}];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  (function css() {
    if (document.getElementById('sfsh-css')) return;
    var st = document.createElement('style'); st.id = 'sfsh-css';
    st.textContent = '.sfsh-top{font-size:15px;color:var(--sfink3);margin:2px 2px 10px;line-height:1.4}' +
      '.sfsh-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
      '.sfsh-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:84px;border:1px solid var(--sfline);border-radius:var(--sfr,16px);background:var(--sfcard);padding:8px 6px;text-align:center;color:inherit;font:inherit}' +
      '.sfsh-tile b{font-size:19px;line-height:1.2;word-break:break-word}.sfsh-tile small{font-size:13px;color:var(--sfink3)}' +
      '.sfsh-tile.sfsh-sat{grid-column:1/-1;background:var(--sfacc2);border-color:transparent}.sfsh-tile.sfsh-sat b{font-size:23px;color:var(--sfacc)}' +
      '.sfsh-tile:active{background:var(--sfacc2)}' +
      '.sfsh-na{display:flex;align-items:center;gap:8px;width:100%;border:1px dashed var(--sfline);border-radius:14px;padding:10px 14px;min-height:52px;color:var(--sfink3);box-sizing:border-box}' +
      '.sfsh-na b{flex:1;font-size:20px;line-height:1.25;color:var(--sfink2)}.sfsh-na small{font-size:13px;white-space:nowrap}' +
      '.sfsh-note{font-size:14px;color:var(--sfink3);margin:2px 2px 8px}.sfsh-all{margin-top:14px;width:100%}';
    document.head.appendChild(st);
  })();
  function home(lib, yi) {
    lib.setTitle(yi ? 'ספרים לויט חסידות' : 'Seforim by Chassidus');
    var h = '<div class="sf-ctitle">🏛️ ' + esc(yi ? 'ספרים לויט חסידות' : 'Seforim by Chassidus') + '</div>' +
      '<div class="sfsh-top">' + esc(yi ? 'יעדע חסידות האט איר אייגענע שאנק. ספרים וואס זענען נאך נישט דא אומזיסט אויפ׳ן אינטערנעט האבן א ⏳.' : 'Each chassidus has its own shelf. Seforim not yet free online are marked ⏳.') + '</div><div class="sfsh-tiles">';
    h += S.map(function (s, i) {
      var n = s.b.length, m = s.na.length;
      var sub = n ? (n + ' ' + (yi ? (n === 1 ? 'ספר' : 'ספרים') : (n === 1 ? 'sefer' : 'seforim'))) : '';
      if (m) sub += (sub ? ' · ' : '') + '⏳ ' + m;
      return '<button class="sfsh-tile' + (i === 0 ? ' sfsh-sat' : '') + '" data-go="shelf" data-v="' + esc(s.id) + '"><b>' + esc(yi ? s.y : s.e) + '</b><small>' + esc(sub) + '</small></button>';
    }).join('');
    h += '</div><button class="sf-chip sf-qk sfsh-all" data-go="cat" data-v="' + esc(JSON.stringify(['Chasidut'])) + '">📂 ' + esc(yi ? 'אלע חסידות ספרים' : 'All Chasidus seforim') + '</button>';
    h += '<div class="sf-src">' + esc(yi ? 'טעקסט: ספריא (Sefaria.org)' : 'Text: Sefaria.org') + '</div>';
    lib.root.innerHTML = h;
  }
  function shelf(lib, yi, s) {
    lib.setTitle(yi ? s.y : s.e);
    var h = '<div class="sf-ctitle">🏛️ ' + esc(yi ? s.y : s.e) + '</div>';
    if (s.ny) h += '<div class="sfsh-note">' + esc(yi ? s.ny : s.ne) + '</div>';
    if (s.b.length) h += '<div class="sf-list">' + s.b.map(function (b) {
      return '<button class="sf-row" data-go="book" data-v="' + esc(b[0]) + '"><b class="sf-heb">' + esc(yi ? (b[1] || b[0]) : b[0]) + '</b>' + (yi ? '' : '<small class="sf-heb">' + esc(b[1] || '') + '</small>') + '<span class="sf-chev">‹</span></button>';
    }).join('') + '</div>';
    if (s.na.length) {
      h += '<div class="sf-h">⏳ ' + esc(yi ? 'נאך נישט דא' : 'Not available yet') + '</div><div class="sfsh-note">' + esc(yi ? 'דער טעקסט איז נאך נישט דא אומזיסט אויפ׳ן אינטערנעט; מיר שרייבן נישט אליין קיין טעקסט.' : 'The text is not yet free online; we never type in text ourselves.') + '</div><div class="sf-list">' +
        s.na.map(function (x) { return '<div class="sfsh-na"><b class="sf-heb">' + esc(yi ? x[0] : x[1]) + '</b><small>' + esc(yi ? 'נאך נישט דא' : 'not yet') + '</small></div>'; }).join('') + '</div>';
    }
    h += '<button class="sf-chip sf-qk sfsh-all" data-go="shelf" data-v="">🏛️ ' + esc(yi ? 'אלע חסידות שאנקן' : 'All chassidus shelves') + '</button>';
    lib.root.innerHTML = h;
  }
  window.SefShelves = {
    list: S,
    render: function (lib, v) {
      var yi = lib.yi(), s = v && v.id ? S.filter(function (x) { return x.id === v.id; })[0] : null;
      if (s) shelf(lib, yi, s); else home(lib, yi);
    }
  };
})();
