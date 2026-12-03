/* v167 (the user 1:53 PM Nov 2): the app is CLOSED on Shabbos and Yom Tov — from candle-lighting (18 min before shkiah, Williamsburg) until motzei
   at 72 min after shkiah (the Satmar / Rabbeinu Tam time). Yom Tov: Rosh Hashana 2 days, Yom Kippur, Sukkos 1–2, Shmini Atzeres + Simchas Torah,
   Pesach 1–2 and 7–8, Shavuos 2 days. Chol Hamoed, Chanukah, Purim, Tisha B'Av stay open. Computed here (Hebrew calendar of the phone's own
   Intl + the NOAA sunset formula) — no network needed. A test clock: ?shabnow=2026-11-06T16:20 (New York time). */
(function () {
  const LAT = 40.7081, LON = -73.9571, TZ = 'America/New_York'; // v225: +5 min safety on both ends (this sunset formula ran ~1–2 min later than hebcal's on Nov 6, 2026)
  const YT = { Tishri: [1, 2, 10, 15, 16, 22, 23], Nisan: [15, 16, 21, 22], Sivan: [6, 7] };
  function nyParts(t) { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; }); return p; }
  function nyNoon(y, m, d) { let t = Date.UTC(y, m - 1, d, 17, 0); const h = +nyParts(t).hour; return t + (12 - h) * 36e5; } // 12:00 New York that civil day
  function sunset(y, m, d) { // NOAA, minutes → ms (UTC)
    const N = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5); const g = 2 * Math.PI / 365 * (N - 1 + (18 - 12) / 24);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dc = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const r = Math.PI / 180; const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(LAT * r) * Math.cos(dc)) - Math.tan(LAT * r) * Math.tan(dc)) / r;
    return Date.UTC(y, m - 1, d) + (720 - 4 * (LON - ha) - eq) * 60e3;
  }
  const hfmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { timeZone: TZ, day: 'numeric', month: 'long' });
  function dayInfo(noon) { const p = nyParts(noon); const y = +p.year, m = +p.month, d = +p.day; const hp = {}; hfmt.formatToParts(new Date(noon)).forEach((x) => { hp[x.type] = x.value; });
    const hm = String(hp.month || ''); const hd = +hp.day; const yt = Object.keys(YT).some((k) => hm.indexOf(k) === 0 && YT[k].includes(hd));
    return { y, m, d, holy: p.weekday === 'Sat' || yt, yt, ss: sunset(y, m, d), hm, hd }; }
  function state(now) {
    const p = nyParts(now); const noon = nyNoon(+p.year, +p.month, +p.day);
    const T = dayInfo(noon), M = dayInfo(noon + 864e5);
    let first;
    if (T.holy && now < T.ss + 77 * 60e3) first = 0; else if (M.holy && now >= T.ss - 23 * 60e3) first = 1; else return { closed: false };
    const days = []; for (let i = first; i < first + 6; i++) { const D = i === 0 ? T : i === 1 ? M : dayInfo(noon + i * 864e5); if (!D.holy) break; days.push(D); }
    const last = days[days.length - 1]; const yt = days.some((D) => D.yt); const sh = days.some((D) => D.holy && !D.yt);
    return { closed: true, until: last.ss + 77 * 60e3, yt, sh };
  }
  function now() { try { const q = (location.search.match(/[?&]shabnow=([^&]+)/) || [])[1]; if (q) { const m = decodeURIComponent(q).match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/); if (m) { const base = nyNoon(+m[1], +m[2], +m[3]); return base + ((+m[4] - 12) * 60 + +m[5]) * 60e3; } } } catch (e) {} return Date.now(); }
  function hhmm(t) { return new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(t)); }
  function wday(t) { return ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'מוצאי שבת'][new Date(new Date(t).toLocaleString('en-US', { timeZone: TZ })).getDay()]; }
  function screen(s) {
    const title = (s.yt && s.sh ? 'שבת קודש און יום טוב' : s.yt ? 'יום טוב' : 'שבת קודש') + ' — די אפ איז פארמאכט';
    const html = '<div id="shabx" dir="rtl" style="position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:linear-gradient(160deg,#1b1640,#0d0b22);color:#f4f1ff;font-family:system-ui,Arial,sans-serif;text-align:center;padding:24px">'
      + '<div style="font-size:54px">🕯️🕯️</div><div style="font-size:24px;font-weight:800;line-height:1.35">' + title + '</div>'
      + '<div style="font-size:17px;opacity:.9">מיר עפענען ווידער ' + (wday(s.until) === 'מוצאי שבת' ? 'מוצאי שבת' : wday(s.until) + ' צו נאכטס') + ' <b dir="ltr">' + hhmm(s.until) + '</b></div>'
      + '<div style="font-size:15px;opacity:.7">' + (s.yt ? 'א גוט יום טוב!' : 'א גוטן שבת!') + '</div></div>';
    try { document.querySelectorAll('audio,video').forEach((m) => { try { m.pause(); m.removeAttribute('src'); m.load(); } catch (e) {} }); document.querySelectorAll('iframe').forEach((f) => f.remove()); } catch (e) {}
    if (document.body) { document.body.innerHTML = html; document.title = 'שבת קודש'; } else document.write(html);
  }
  const SHAB = { state: () => state(now()), closed: () => state(now()).closed };
  window.SHAB = SHAB;
  const s0 = SHAB.state();
  if (s0.closed) { window.__SHAB_CLOSED = 1; const go = () => screen(s0); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
  setInterval(() => { const s = SHAB.state(); if (s.closed && !document.getElementById('shabx')) { window.__SHAB_CLOSED = 1; screen(s); } else if (!s.closed && window.__SHAB_CLOSED) location.reload(); }, 30e3);
})();
