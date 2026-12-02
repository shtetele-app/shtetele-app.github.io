/* v202 זמנים: computed on the phone (NOAA sun formulas), time zone from tz-lookup (CC0). No server. */
(function () {
  var R = Math.PI / 180;
  function jd(y, m, d) { if (m <= 2) { y--; m += 12; } var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function sunParams(t) { // t = julian centuries
    var L0 = (280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360, M = 357.52911 + t * (35999.05029 - 0.0001537 * t), e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    var C = Math.sin(M * R) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(2 * M * R) * (0.019993 - 0.000101 * t) + Math.sin(3 * M * R) * 0.000289;
    var lam = L0 + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * t) * R);
    var eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60, eps = eps0 + 0.00256 * Math.cos((125.04 - 1934.136 * t) * R);
    var decl = Math.asin(Math.sin(eps * R) * Math.sin(lam * R)) / R;
    var y = Math.tan(eps * R / 2); y *= y;
    var eqt = 4 * (y * Math.sin(2 * L0 * R) - 2 * e * Math.sin(M * R) + 4 * e * y * Math.sin(M * R) * Math.cos(2 * L0 * R) - 0.5 * y * y * Math.sin(4 * L0 * R) - 1.25 * e * e * Math.sin(2 * M * R)) / R;
    return { decl: decl, eqt: eqt };
  }
  // minutes after UTC midnight of (y,m,d) when the sun is `zen` degrees from zenith; rising or setting
  function evt(y, m, d, lat, lon, zen, rise) {
    var J = jd(y, m, d), tUTC = 720 - 4 * lon; // first guess: noon
    for (var i = 0; i < 3; i++) {
      var s = sunParams((J + tUTC / 1440 - 2451545) / 36525);
      var cosH = (Math.cos(zen * R) / (Math.cos(lat * R) * Math.cos(s.decl * R))) - Math.tan(lat * R) * Math.tan(s.decl * R);
      if (cosH > 1 || cosH < -1) return null;
      var H = Math.acos(cosH) / R * (rise ? 1 : -1);
      tUTC = 720 - 4 * (lon + H) - s.eqt;
    }
    return Date.UTC(y, m - 1, d) + tUTC * 60000;
  }
  function noon(y, m, d, lon) { var J = jd(y, m, d), t = 720 - 4 * lon; for (var i = 0; i < 2; i++) { var s = sunParams((J + t / 1440 - 2451545) / 36525); t = 720 - 4 * lon - s.eqt; } return Date.UTC(y, m - 1, d) + t * 60000; }
  function tzOf(lat, lon) { try { return window.tzlookup ? tzlookup(lat, lon) : null; } catch (e) { return null; } }
  // the place's own calendar date (y,m,d,weekday) for a moment
  function localYMD(ms, tz) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' });
    var o = {}; f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, m: +o.month, d: +o.day, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
  }
  function day(y, m, d, lat, lon) {
    var netz = evt(y, m, d, lat, lon, 90.833, true), shk = evt(y, m, d, lat, lon, 90.833, false);
    var o = { alos: evt(y, m, d, lat, lon, 106.1, true), mishy: evt(y, m, d, lat, lon, 101.5, true), netz: netz, shkia: shk, tzeis: evt(y, m, d, lat, lon, 98.5, false), chatzos: noon(y, m, d, lon) };
    if (netz && shk) {
      var sh = (shk - netz) / 12, ma = netz - 72 * 60000, mb = shk + 72 * 60000, msh = (mb - ma) / 12;
      o.shmaMA = ma + 3 * msh; o.shma = netz + 3 * sh; o.tefila = netz + 4 * sh; o.minchaG = o.chatzos + 0.5 * sh; o.plag = shk - 1.25 * sh;
      o.rt = shk + 72 * 60000;
    }
    return o;
  }
  function addDays(y, m, d, n) { var t = new Date(Date.UTC(y, m - 1, d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
  var JERU = /^Asia\/(Jerusalem|Tel_Aviv)$/;
  function fmt(ms, tz, mode) { // mode: -1 round down (earlier), +1 round up (later)
    if (!ms) return '—';
    var x = mode > 0 ? Math.ceil(ms / 60000) * 60000 : mode < 0 ? Math.floor(ms / 60000) * 60000 : Math.round(ms / 60000) * 60000;
    return new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(x)).replace(/\s?[AP]M$/, '');
  }
  function shabbos(lat, lon, now) {
    var tz = tzOf(lat, lon), t = localYMD(now || Date.now(), tz);
    var add = (5 - t.wd + 7) % 7; // days to Friday (0 on Friday; on Shabbos -> next week's Friday unless before nightfall)
    if (t.wd === 6) add = -1;
    var fr = addDays(t.y, t.m, t.d, add), sa = addDays(fr.y, fr.m, fr.d, 1);
    var f = day(fr.y, fr.m, fr.d, lat, lon), s = day(sa.y, sa.m, sa.d, lat, lon);
    var cand = f.shkia ? f.shkia - (JERU.test(tz || '') ? 40 : 18) * 60000 : null;
    if (t.wd === 6 && s.tzeis && (now || Date.now()) > s.rt + 3600000) return shabbos(lat, lon, (now || Date.now()) + 86400000); // after Shabbos: next week
    return { tz: tz, fri: fr, cand: cand, out: s.tzeis, outRT: s.rt, jer: JERU.test(tz || '') };
  }
  function today(lat, lon, now) { var tz = tzOf(lat, lon), t = localYMD(now || Date.now(), tz); return { tz: tz, ymd: t, z: day(t.y, t.m, t.d, lat, lon) }; }
  window.ZM = { shabbos: shabbos, today: today, fmt: fmt, tzOf: tzOf, day: day, localYMD: localYMD };
})();
