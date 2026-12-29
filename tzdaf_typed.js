/* tzdaf_typed.js — שטעטל v244: a TYPED tzuras hadaf (the user Nov 8 5:34 PM: "I don't want it to look like a picture … type it up, like a real tzuras hadaf")
 * and the אידיש טייטש view (the user 5:36 PM: "three options when I go into Gemara: Gemara, Tzuras HaDaf, and Yiddish taytsh").
 * Text: Sefaria's free API, per amud, on demand — the Gemara (Wikisource Talmud Bavli = the plain Vilna text, CC-BY-SA), Rashi on X and Tosafot on X
 * (Vilna Edition); Rashbam in Rashi's place where the Vilna has it (Pesachim 99b on, Bava Basra 29a on).
 * Fonts (already in /fonts, SIL Open Font License 1.1): Frank Ruhl Libre for the Gemara, Noto Rashi Hebrew for Rashi and Tosafos.
 * Layout: the page is set like a printed daf at a fixed page width (DW px) — Rashi on the inner side, Tosafos on the outer side, both wrapping the
 * Gemara (four lines over it at half width, beside it narrow, under it at half width again; where one ends the Gemara widens into that side) —
 * then the whole page is scaled to the phone's width, so at 100% it is the whole amud with no sideways scroll; pinch / double tap / − + to read.
 * window.TypedDaf = { inline(box, m, daf, amud, opt), open(m, daf, amud, opt), taytsh(box, m, daf, amud, opt), load(m, daf, amud) }
 */
(function () {
  'use strict';
  var API = 'https://www.sefaria.org';
  var CG = 19, CC = 15, CLR_MAX = 680; // v253: 680 (was 760) so a desktop / tablet column gets the Vilna page // v248 clear daf: Gemara / Rashi-Tosafos px at 100%; at or over CLR_MAX px the stage shows the Vilna page
  var DW = 560, GAP = 12, FG = 16.5, LHG = 1.42, FC = 11.6, LHC = 1.36, TOPL = 4, WM = 0.42, MI = 58, MO = 78, MG = 9, FM = 8.6;
  // v246 (the user 5:39 PM "mefarshim on the sides … the same like the oisgabe"): Rabbeinu Chananel exists on Sefaria for these masechtos only
  var RCM = { Shabbat: 1, Eruvin: 1, Pesachim: 1, Yoma: 1, Sukkah: 1, Beitzah: 1, 'Rosh Hashanah': 1, Taanit: 1, Megillah: 1, 'Moed Katan': 1, Chagigah: 1, 'Bava Kamma': 1, 'Bava Metzia': 1, Sanhedrin: 1, Makkot: 1, Shevuot: 1, 'Avodah Zarah': 1, Horayot: 1 };
  var TNK = 'Genesis Exodus Leviticus Numbers Deuteronomy Joshua Judges I_Samuel II_Samuel I_Kings II_Kings Isaiah Jeremiah Ezekiel Hosea Joel Amos Obadiah Jonah Micah Nahum Habakkuk Zephaniah Haggai Zechariah Malachi Psalms Proverbs Job Song_of_Songs Ruth Lamentations Ecclesiastes Esther Daniel Ezra Nehemiah I_Chronicles II_Chronicles'.split(' ').reduce(function (o, k) { o[k.replace(/_/g, ' ')] = 1; return o; }, {});
  var CSS = "@font-face{font-family:'YT';src:url(/fonts/frank-400.woff2) format('woff2');font-weight:400;font-display:swap}@font-face{font-family:'YT';src:url(/fonts/frank-700.woff2) format('woff2');font-weight:700;font-display:swap}" +
    "@font-face{font-family:'TZ-g';src:url(/fonts/tz-frank-m.woff2) format('woff2');font-weight:100 649;font-display:swap;size-adjust:104%}@font-face{font-family:'TZ-g';src:url(/fonts/tz-frank-b.woff2) format('woff2');font-weight:650 900;font-display:swap;size-adjust:104%}" + /* v272 (the user 7:20 AM Nov 9 "the shape from the oisios … like Oz Vehadar"): Taamey Frank CLM, the classic sefarim square letters, in place of Frank Ruhl Libre */ "" +
    "@font-face{font-family:'TZ-r';src:url(/fonts/rashi-400.woff2) format('woff2');font-weight:300 900;font-display:swap}" +
    ".tzd{direction:rtl;max-width:100%;overflow:hidden}.tzd-bar{display:flex;gap:6px;align-items:center;margin:6px 0}.tzd-b{min-width:40px;height:36px;border-radius:10px;border:1px solid #c9b88f;background:#fffaf0;color:#3a2a10;font-size:20px;font-weight:700}" +
    ".tzd-b.w{font-size:15px;padding:0 10px}.tzd-b.vl{padding:0 7px;font-size:14px}@media (max-width:360px){.tzd-b.w{padding:0 7px;font-size:14px}.tzd-bar{gap:4px}}.tzd-z{min-width:46px;text-align:center;font-size:14px;color:#6b5a3a}.tzd-sp{flex:1}" +
    ".tzd-st{position:relative;overflow:hidden;background:#fbf6ea;border:1px solid #d9caa6;border-radius:6px;touch-action:none;user-select:none;-webkit-user-select:none;min-height:120px}" +
    ".tzd-pg{position:absolute;top:0;left:0;width:" + DW + "px;transform-origin:0 0;color:#17110a;padding:10px 12px 14px;box-sizing:content-box}" +
    ".tzd-hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:1.5px solid #3a2a10;padding:0 2px 3px;margin-bottom:7px;font-family:'TZ-g',serif}" +
    ".tzd-hd span{color:#17110a}.tzd-hd .p{font-size:12.5px;font-weight:600;flex:1}.tzd-hd .m{font-size:22px;font-weight:800;flex:0 0 auto;padding:0 10px}.tzd-hd .d{font-size:20px;font-weight:800;flex:1}" +
    ".tzd-bd{position:relative}.tzd-l{position:absolute;top:0;text-align:justify;text-justify:inter-word;hyphens:none;overflow-wrap:break-word}" +
    ".tzd-g{font-family:'TZ-g',serif;font-weight:560;font-size:" + FG + "px;line-height:" + LHG + "}" +
    ".tzd-g big{font-size:2.1em;font-weight:900;line-height:1;vertical-align:-.1em}.tzd-g strong,.tzd-g b{font-weight:800}.tzd-g .hd{font-weight:800;letter-spacing:.3px}" +
    ".tzd-c{font-family:'TZ-r',serif;font-weight:420;font-size:" + FC + "px;line-height:" + LHC + "}.tzd-c b,.tzd-c strong{font-family:'TZ-g',serif;font-weight:800;font-size:1.04em}" +
    ".tzd-c big{font-size:1em}.tzd-sp0{float:left}.tzd-nm{font-family:'TZ-g',serif;font-weight:800;font-size:10.5px;display:block;text-align:center;color:#5a4520;margin-bottom:1px}" +
    ".tzd-m{position:absolute;top:0;font-size:" + FM + "px;line-height:1.3;text-align:justify}.tzd-m .h,.tzd-bt .h{display:block;font-family:'TZ-g',serif;font-weight:800;font-size:9.6px;text-align:center;margin:0 0 2px;border-bottom:.6px solid #5a4520;padding-bottom:1px}" +
    ".tzd-m .bx{margin-bottom:9px}.tzd-m .ln{display:block;font-family:'TZ-g',serif;font-weight:500;margin-bottom:2px}.tzd-m .ln b{font-weight:800}.tzd-m .r,.tzd-bt .r{font-family:'TZ-r',serif;font-weight:420}" +
    ".tzd-m .r b,.tzd-bt .r b{font-family:'TZ-g',serif;font-weight:800}.tzd-bt{border-top:1px solid #3a2a10;margin-top:8px;padding-top:4px;font-size:9.4px;line-height:1.32;text-align:justify;columns:2;column-gap:14px}.tzd-bt .bx{margin-bottom:6px}" +
    ".tzd-g sup.em{font-family:'TZ-g',serif;font-size:.5em;font-weight:800;vertical-align:.9em;line-height:0;margin:0 1px;color:#3a2a10}" +
    ".tzd-msg{padding:40px 14px;text-align:center;color:#6b5a3a;font-size:16px;line-height:1.5}.tzd-hint{font-size:13px;color:#7a6a4a;text-align:center;margin:4px 0 8px}" +
    ".tzd-src{font-size:12px;color:#8a7a5a;text-align:center;margin:4px 0}" +
    ".tzd-fs{position:fixed;inset:0;z-index:9000;background:#efe6d0;display:flex;flex-direction:column}.tzd-fs .tzd-top{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#3a2a10;color:#fff7e0;direction:rtl}" +
    ".tzd-fs .tzd-top button{height:36px;border-radius:9px;border:0;background:#5b4520;color:#fff7e0;font-size:16px;font-weight:700;padding:0 10px}.tzd-fs .tzd-t{flex:1;text-align:center;font-weight:800;font-size:17px}" +
    ".tzd-fs .tzd-body{flex:1;overflow-y:auto;overflow-x:hidden;padding:6px;-webkit-overflow-scrolling:touch}" +
    ".sf-pv3{gap:4px}.sf-pv3 .sf-pvb{flex:1 1 auto;padding:0 4px;font-size:14px;text-overflow:clip}.sf-pv3 .sf-pvb .ic{margin-left:3px}@media (max-width:380px){.sf-pv3 .sf-pvb .ic{display:none}}" +
    ".yt{direction:rtl}.yt-p{margin:0 0 14px;padding:0 0 12px;border-bottom:1px solid #e3d6b6}.yt-lk{font-family:'TZ-g',serif;font-weight:600;font-size:1.06em;line-height:1.55;color:#1a1208}" +
    ".yt-lk big{font-size:1.25em;font-weight:900}.yt-yi{margin-top:6px;line-height:1.6;color:#123d6b;font-size:.97em}.yt-yi .w{white-space:normal}.yt-yi .w b{color:#1a1208;font-weight:700}" +
    ".yt-pt{font-family:'YT',serif;margin-top:5px;font-size:.92em;line-height:1.55;color:#3b3b3b;background:#f3f7fb;border-radius:8px;padding:5px 8px}.yt-n{display:inline-block;min-width:22px;color:#a08c5c;font-size:.8em;font-weight:700}" +
    ".yt-note{font-size:13px;color:#7a5a20;background:#fff3d6;border:1px solid #ecd9a6;border-radius:9px;padding:6px 9px;margin:6px 0 12px;line-height:1.45}.yt-wait{font-size:15px;color:#555;padding:14px 4px;text-align:center;line-height:1.55}" +
    ".yt-btn{margin-top:8px;height:38px;border-radius:10px;border:1px solid #c9b88f;background:#fffaf0;font-size:15px;font-weight:700;padding:0 14px}" +
    // v248 clear daf (the user 6:57 PM "still not so clear … more like the Oz Vehadar, very clear, but type it up"): real reading sizes, no shrinking
    ".tzd-st.clr{background:#fffdf8;border-color:#d8c9a3}.tzd-pg.clr{color:#111;padding:12px 12px 16px}" +
    ".tzc-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;border-bottom:3px double #2a1d08;padding:0 0 6px;margin:0 0 12px;font-family:'TZ-g',serif;color:#111}" +
    ".tzc-hd span{color:#111}.tzc-hd .tm{font-size:28px;font-weight:900;line-height:1.1;text-align:center;flex:0 0 auto}.tzc-hd .tp{font-size:14px;font-weight:700;line-height:1.25;flex:1 1 0;min-width:0;color:#3a2a10}.tzc-hd .td{font-size:25px;font-weight:800;flex:1 1 0;min-width:0}" +
    ".tzc-blk{margin:0 0 14px}.tzc-blk+.tzc-blk{border-top:1px solid #e2d6b8;padding-top:12px}" +
    ".tzc-g{font-family:'TZ-g',serif;font-weight:600;font-size:" + CG + "px;line-height:1.72;text-align:justify;text-justify:inter-word;color:#111;overflow-wrap:break-word}" +
    ".tzc-g big{font-size:1.75em;font-weight:900;line-height:1;vertical-align:-.08em}.tzc-g strong,.tzc-g b{font-weight:800}.tzc-g .hd{font-weight:900;letter-spacing:.3px}" +
    ".tzc-g sup.em{font-size:.55em;font-weight:800;vertical-align:.8em;line-height:0;margin:0 1px;color:#5a3d10}" +
    ".tzc-cm{display:flex;gap:10px;margin-top:9px}.tzc-cm.st{flex-direction:column;gap:8px}" +
    ".tzc-c{flex:1 1 0;min-width:0;font-family:'TZ-r',serif;font-weight:470;font-size:" + CC + "px;line-height:1.62;color:#111;text-align:justify;text-justify:inter-word;overflow-wrap:break-word;background:#f6f0e2;border-radius:8px;padding:6px 9px 7px}" +
    ".tzc-cm.cl .tzc-c{background:none;border-radius:0;padding:0}.tzc-cm.cl .tzc-c+.tzc-c{border-right:1px solid #cdbb90;padding-right:9px}" +
    ".tzc-c .lb{display:inline-block;font-family:'TZ-g',serif;font-weight:800;font-size:15px;line-height:1.3;color:#fff;background:#4a3510;border-radius:6px;padding:1px 8px 2px;margin:0 0 4px}" +
    ".tzc-c .lb.t{background:#244a66}.tzc-c p{margin:0 0 5px}.tzc-c p:last-child{margin:0}.tzc-c b,.tzc-c strong{font-family:'TZ-g',serif;font-weight:800;font-size:1.03em}" +
    ".tzc-mg{margin-top:14px;border-top:3px double #2a1d08;padding-top:8px}.tzc-mh{display:flex;justify-content:space-between;align-items:center;font-family:'TZ-g',serif;font-weight:800;font-size:16px;color:#3a2a10;padding:7px 4px;border-bottom:1px solid #e2d6b8;cursor:pointer}" +
    ".tzc-mh .a{font-size:13px;color:#7a6a4a}.tzc-mb{display:none;font-size:14px;line-height:1.6;padding:6px 4px 10px;color:#111}.tzc-mx.op .tzc-mb{display:block}.tzc-mb .ln{display:block;font-family:'TZ-g',serif;font-weight:500;margin-bottom:3px}" +
    ".tzc-mb .ln b{font-weight:800}.tzc-mb .r{font-family:'TZ-r',serif;font-weight:470;font-size:15px}.tzc-mb .r b{font-family:'TZ-g',serif;font-weight:800}" +
    ".tzd .tzd-pg{box-sizing:content-box}" +
    ".tzd-pg.ph .tzd-m .h,.tzd-pg.ph .tzd-bt .h{font-size:12.5px;margin-bottom:3px}.tzd-pg.ph .tzd-hd .m{font-size:27px}.tzd-pg.ph .tzd-hd .d{font-size:25px}.tzd-pg.ph .tzd-hd .p{font-size:15px}" +
    ".tzd-pg.ph .tzd-g{line-height:1.5}.tzd-pg.ph .tzd-bt{line-height:1.45}.tzd-pg.ph .tzd-m{line-height:1.38}.tzd-st.fr{border-color:#b9a77a;box-shadow:inset 0 0 0 1px #efe3c4}" + // v253b: the seforim screen's '.sf *{box-sizing:border-box}' squeezed the Vilna page 24px, so Tosafos ran into the outer margin
    // v253 the look of the printed oisgabe on the clear daf: plain paper, the mefarshim names as printed headings (no coloured pills), a thin column rule
    ".tzc-c,.tzc-cm.cl .tzc-c{background:none;border-radius:0;padding:0 10px 0 0;border-right:2px solid #b9a77a}.tzc-cm.cl .tzc-c+.tzc-c{border-right:2px solid #b9a77a;padding-right:10px}" +
    ".tzc-c .lb,.tzc-c .lb.t{background:none;color:#1a1208;border-radius:0;border-bottom:1.5px solid #1a1208;padding:0 1px 1px;margin:0 0 5px;font-size:14.5px;letter-spacing:.4px}" +
    ".tzc-g .hd{font-size:1.18em}.tzc-hd .tm{letter-spacing:.5px}" +
    ".tzm{direction:rtl;margin:10px 0 6px;background:#fffdf8;border:1px solid #d8c9a3;border-radius:6px;padding:6px 8px 8px;overflow-wrap:break-word}.tzm-t{border-bottom:3px double #2a1d08;padding-bottom:4px}.tzm[hidden],.tzm-g[hidden],.tzm-c[hidden]{display:none}" +
    ".tzm-t{font-family:'TZ-g',serif;font-weight:900;font-size:17px;text-align:center;color:#1a1208;margin:2px 0 4px}" +
    ".tzm-gh{font-family:'TZ-g',serif;font-weight:800;font-size:13px;color:#6b5320;margin:10px 2px 5px;border-bottom:1px solid #e2d6b8;padding-bottom:2px}" +
    ".tzm-yb{display:block;margin:-2px auto 8px;font-family:'TZ-g',serif;font-weight:800;font-size:14px;height:30px;padding:0 14px;border-radius:15px;border:1px solid #9fb4cc;background:#f3f7fb;color:#123d6b;cursor:pointer}.tzm-yb.on{background:#123d6b;color:#fff;border-color:#123d6b}" +
    ".yt-st{text-align:center;font-size:13px;color:#555;margin:-4px 0 8px}.yt-st .yt-nt{font-size:12px;color:#7a6a45}.yt-u{margin:-2px 0 10px;padding:0 4px 2px;border-right:3px solid #c9d6e6;font-family:system-ui,sans-serif;font-size:14.5px}" +
    ".tzm-cs{display:flex;flex-wrap:wrap;gap:6px}.tzm-c{font-family:'TZ-g',serif;font-weight:800;font-size:15.5px;line-height:1;height:36px;padding:0 12px;border-radius:18px;border:1px solid #b9a77a;background:#fffaf0;color:#1a1208;cursor:pointer}" +
    ".tzm-c.on{background:#2a1d08;color:#fff7e0;border-color:#2a1d08}" +
    ".tzm-pn{margin:8px 0 4px;background:#fffdf8;border:1px solid #d8c9a3;border-radius:8px;padding:8px 10px 9px}" +
    ".tzm-ph{font-family:'TZ-g',serif;font-weight:900;font-size:18px;text-align:center;border-bottom:1.5px solid #1a1208;padding-bottom:3px;margin-bottom:7px;color:#111}" +
    ".tzm-sub{font-family:'TZ-g',serif;font-weight:800;font-size:15px;color:#3a2a10;margin:8px 0 4px}" +
    ".tzm-tx{font-family:'TZ-r',serif;font-weight:470;font-size:15px;line-height:1.62;text-align:justify;text-justify:inter-word;color:#111}.tzm-tx p{margin:0 0 6px}" +
    ".tzm-tx b,.tzm-tx strong{font-family:'TZ-g',serif;font-weight:800;font-size:1.03em}.tzm-tx.sq{font-family:'TZ-g',serif;font-weight:500;font-size:16px}.tzm-tx .ln{display:block;margin-bottom:3px}" +
    ".tzm-tx big{font-size:1.2em;font-weight:900}.tzm-src{font-size:12px;color:#7a6a4a;margin-top:4px}.tzm-wt{font-size:14px;color:#6b5a3a;text-align:center;padding:6px 0}" +
    // v268 the Oz Vehadar look on the page (and the little page map)
    ".tzd-st.fr{background:#fffefa}.tzd-pg.ov{color:#000;background:#fffefa}.tzd-pg.ov .tzd-g{font-weight:620;color:#000;letter-spacing:.1px}.tzd-pg.ov .tzd-g .hd{font-weight:900}.tzd-pg.ov .tzd-c{font-weight:470;color:#0b0b0b}.tzd-pg.ov .tzd-c b,.tzd-pg.ov .tzd-c strong{font-weight:800;color:#000}.tzd-pg.ov .tzd-g big{display:inline-block;font-size:2.1em;font-weight:900;line-height:1.08;border:1.5px solid #000;box-shadow:0 0 0 2px #fffefa,0 0 0 3.2px #000;padding:2px 7px 0;margin:5px 3px 5px 9px;vertical-align:middle;background:#fff}.tzd-pg.ov .tzd-g sup.em{color:#000;font-weight:900}.tzd-pg.ov .tzd-g sup.ms{font-family:'TZ-g',serif;font-size:.46em;font-weight:700;vertical-align:.95em;line-height:0;margin:0 1px;color:#333}.tzd-cl{display:inline-block;font-family:'TZ-g',serif;font-weight:900;font-size:.88em;line-height:1.2;border:1px solid #000;background:#fff;padding:0 4px;margin:0 0 0 4px;letter-spacing:.3px;color:#000}.tzd-pg.ov .tzd-hd{align-items:center;border-bottom:0;padding:0 0 5px;margin-bottom:11px;box-shadow:0 2px 0 #000,0 4px 0 #fffefa,0 5px 0 #000}.tzd-pg.ov .tzd-hd span{color:#000}.tzd-pg.ov .tzd-hd .p span,.tzd-pg.ov .tzd-hd .d span{display:block}.tzd-pg.ov .tzd-hd .p{line-height:1.2}.tzd-pg.ov .tzd-hd .pn{font-weight:900}.tzd-pg.ov .tzd-hd .ph{font-weight:600;font-size:.88em}.tzd-pg.ov .tzd-hd .m{border:1.6px solid #000;box-shadow:0 0 0 2px #fffefa,0 0 0 3px #000;padding:3px 14px 1px;margin:4px 0;font-weight:900;line-height:1.15;letter-spacing:.5px}.tzd-pg.ov .tzd-hd .mk{font-size:.52em;font-weight:700;vertical-align:.3em}.tzd-pg.ov .tzd-hd .d{line-height:1.05}.tzd-pg.ov .tzd-hd .dn{font-size:1.35em;font-weight:900}.tzd-pg.ov .tzd-hd .da{font-size:.5em;font-weight:700;color:#333;margin-top:2px}.tzd-pg.ov .tzd-m .bx,.tzd-pg.ov .tzd-bt .bx{border:1px solid #000;background:#fff;padding:0 0 3px;margin:0 0 8px;break-inside:avoid}.tzd-pg.ov .tzd-m .h,.tzd-pg.ov .tzd-bt .h{background:#161616;color:#fff;border:0;margin:0 0 3px;padding:2px 2px 1px;letter-spacing:.3px;font-weight:800;line-height:1.2}.tzd-pg.ov .bx .bb{padding:0 4px}.tzd-pg.ov .tzd-m .ln,.tzd-pg.ov .tzd-bt .ln{display:block;font-family:'TZ-g',serif;font-weight:560;color:#000;border-bottom:.6px dotted #aaa;padding-bottom:2px;margin-bottom:2px}.tzd-pg.ov .tzd-m .ln:last-child,.tzd-pg.ov .tzd-bt .ln:last-child{border-bottom:0;margin-bottom:0}.tzd-pg.ov .ln .lt{display:inline-block;min-width:1.25em;text-align:center;font-weight:900;border:1px solid #000;border-radius:50%;line-height:1.2;margin-left:2px}.tzd-pg.ov .tzd-m .ln{text-align:right;hyphens:none}.tzd-pg.ov .ln .ml{font-weight:900}.tzd-pg.ov .ln .ps{font-weight:500}.tzd-pg.ov .ln .rf{font-weight:800;font-size:.92em}.tzd-pg.ov .tzd-m .r,.tzd-pg.ov .tzd-bt .r{color:#000}.tzd-pg.ov .tzd-bt{border-top:0;box-shadow:0 -2px 0 #000;padding-top:9px;margin-top:12px}.tzd-pg.ov:not(.ab) .tzd-m.mi::after,.tzd-pg.ov.ab .tzd-m.mo::after{content:'';position:absolute;top:0;bottom:0;left:-5px;width:1px;background:#000}.tzd-pg.ov.ab .tzd-m.mi::after,.tzd-pg.ov:not(.ab) .tzd-m.mo::after{content:'';position:absolute;top:0;bottom:0;right:-5px;width:1px;background:#000}.tzd-pg.ph.ov .tzd-m .h,.tzd-pg.ph.ov .tzd-bt .h{font-size:12.5px}.tzd-pg.ph.ov .tzd-hd .m{font-size:25px}.tzd-pg.ph.ov .tzd-hd .d{font-size:24px}.tzd-pg.ph.ov .tzd-hd .p{font-size:15px}.tzd-mm{position:absolute;top:64px;left:5px;z-index:3;overflow:hidden;background:#fffefa;border:1.5px solid #161616;border-radius:3px;box-shadow:0 1px 5px rgba(0,0,0,.35);touch-action:none;cursor:pointer;opacity:.9}.tzd-mm .mmi{position:absolute;top:0;left:0;transform-origin:0 0;pointer-events:none}.tzd-mm .mmi .tzd-pg{position:static}.tzd-mm .mmv{position:absolute;border:2px solid #c0392b;background:rgba(192,57,43,.13);pointer-events:none;box-sizing:border-box}" +
    ".tzd-pg.ov .tzd-m .bx,.tzd-pg.ov .tzd-bt .bx{border:0;background:none;padding:0;margin:0 0 13px}.tzd-pg.ov .tzd-m .h,.tzd-pg.ov .tzd-bt .h{background:none;color:#000;font-weight:900;border:0;border-bottom:1px solid #000;margin:0 0 5px;padding:0 0 2px;letter-spacing:.2px}.tzd-pg.ov .bx .bb{padding:0}.tzd-pg.ov .tzd-m .ln,.tzd-pg.ov .tzd-bt .ln{font-weight:500;border-bottom:.6px solid #e4e4e4;padding-bottom:3px;margin-bottom:3px;line-height:1.5}.tzd-pg.ov .tzd-m .r,.tzd-pg.ov .tzd-bt .r{line-height:1.5}.tzd-pg.ov .ln .lt{border:0;border-radius:0;min-width:0;margin-left:3px}.tzd-pg.ov .tzd-cl{border:0;background:none;padding:0;margin:0 0 0 5px;font-size:1.06em}.tzd-pg.ov .tzd-hd{box-shadow:none;border-bottom:1.4px solid #000;padding:0 0 6px;margin-bottom:15px}.tzd-pg.ov .tzd-hd .m{border:0;box-shadow:none;padding:2px 0;margin:2px 0}.tzd-pg.ov .tzd-g{font-weight:500;line-height:1.62;word-spacing:.05em;-webkit-text-stroke:.2px #000}.tzd-pg.ov .tzd-g big{border:0;box-shadow:none;background:none;padding:0;margin:3px 0 3px 7px;font-size:2.25em}.tzd-pg.ov .tzd-c{font-weight:440;line-height:1.55}.tzd-pg.ov .tzd-bt{box-shadow:none;border-top:1px solid #000;padding-top:11px;margin-top:14px}.tzd-pg.ov sup.sk{font-family:'TZ-g',serif;font-size:.5em;font-weight:800;vertical-align:.95em;line-height:0;margin:0 1px;color:#1a1a1a;cursor:pointer}.tzd-pg.ov .tzd-c sup.sk{font-size:.66em}.tzd-pg.ov .sn .ml{font-weight:900;margin-left:2px}.tzd-pg.ov .ln .rf{font-family:'TZ-g',serif}.tzd-pg.ov .sdm{color:#555;padding:0 3px;cursor:pointer}.tzd-pg .sdhl{background:#ffe48a!important;box-shadow:0 0 0 2px #ffe48a;border-radius:2px}.tzd-pg.ov .h[data-mf]{cursor:pointer}.tzd-pg.ov .tzd-bt{columns:3;column-gap:16px}.tzd-pg.ov .tzd-bt .bx{break-inside:auto}.tzd-pg.ov .tzd-bt .h{break-after:avoid}.tzd-pg.ov .tzd-bt .ln{break-inside:avoid}.tzd-st,.tzd-st.fr{border:0;border-radius:0;box-shadow:none;border-top:1px solid #e3dccb;border-bottom:1px solid #e3dccb}.tzm,.tzm-pn{border:0;border-radius:0;background:none;border-top:1px solid #e3dccb;padding-left:2px;padding-right:2px}.tzm-ph{border-bottom:1px solid #1a1208}.tzm-t{border-bottom:1px solid #2a1d08}.tzc-hd{border-bottom:1.4px solid #2a1d08}.tzc-mg{border-top:1.4px solid #2a1d08}.tzm-tx{line-height:1.75}.tzm-tx p{margin:0 0 9px}.tzm-sub{margin:12px 0 5px}.tzc-g,.tzc-blk{line-height:1.7}" + /* v272 (the user 7:20 AM Nov 9 "take off all the boxes … much more kids-friendly"): no boxes, plain titles over a thin line, more air between the lines */ "" +
    "";
  function css() { if (!document.getElementById('tzd-css')) { var s = document.createElement('style'); s.id = 'tzd-css'; s.textContent = CSS; document.head.appendChild(s); } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function heNum(n) {
    var o = '', H = ['', 'ק', 'ר', 'ש', 'ת'], T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], U = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    while (n >= 400) { o += 'ת'; n -= 400; } if (n >= 100) { o += H[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) return o + 'טו'; if (n === 16) return o + 'טז'; o += T[Math.floor(n / 10)] + U[n % 10]; return o;
  }
  var ORD = ['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'ששי', 'שביעי', 'שמיני', 'תשיעי', 'עשירי'];
  // ---- Sefaria: the seforim library's own cached fetch when it is loaded, else a plain one with the same Cache Storage ----
  var mem = {};
  function getJSON(url) {
    if (window.ShtetlSeforim && window.ShtetlSeforim.getJSON) return window.ShtetlSeforim.getJSON(url, 25000);
    if (mem[url]) return mem[url];
    var p = new Promise(function (res, rej) {
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); rej(new Error('timeout')); }, 25000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (j) { clearTimeout(tm); res(j); }, function (e) { clearTimeout(tm); rej(e); });
    });
    mem[url] = p; p.catch(function () { delete mem[url]; }); return p;
  }
  function txt(ref, ver) { return getJSON(API + '/api/v3/texts/' + encodeURIComponent(ref) + '?version=' + encodeURIComponent(ver || 'hebrew')); }
  function ctx1(ref) { return getJSON(API + '/api/texts/' + encodeURIComponent(ref) + '?context=0&commentary=0&pad=0'); } // a commentary: 200 with an empty list where an amud has none (no 404s)
  function soft(p) { return p.then(function (j) { return j && !j.error ? j : null; }, function () { return null; }); }
  function flat(t) { var o = []; (function w(x) { if (Array.isArray(x)) x.forEach(w); else if (x) o.push(String(x)); })(t); return o; }
  function clean(s) {
    s = String(s || '').replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '').replace(/<i class="footnote"[^>]*>[\s\S]*?<\/i>/gi, '').replace(/<br\s*\/?>/gi, ' ');
    s = s.replace(/<(?!\/?(b|strong|big|small|i)\b)[^>]*>/gi, '').replace(/<(\/?)(b|strong|big|small|i)\b[^>]*>/gi, '<$1$2>');
    return s.replace(/\s+/g, ' ').trim();
  }
  function dh(s) { // Rashi / Tosafos: the dibbur hamaschil in bold, then the words
    s = clean(s); if (!s) return ''; if (/^<b>|^<strong>/.test(s)) return s;
    var m = /^(.{1,160}?)\s[–\-]\s([\s\S]*)$/.exec(s);
    return m ? '<b>' + m[1].replace(/[.:]$/, '') + '.</b> ' + m[2] : s;
  }
  var cache = {};
  function load(m, daf, amud) {
    var ref = m + ' ' + daf + amud, key = ref;
    if (cache[key]) return cache[key];
    var nocom = { Tamid: 1, Kinnim: 1, Middot: 1, Shekalim: 1 }[m]; // Sefaria has no Rashi or Tosafot on these: the Gemara alone
    var rashbam = (m === 'Pesachim' && (daf * 2 + (amud === 'b' ? 1 : 0)) >= 199) || (m === 'Bava Batra' && daf >= 29);
    var P = Promise.all([
      txt(ref, 'hebrew|Wikisource Talmud Bavli').then(function (j) { if (j && j.error) throw new Error(j.error); return j; }),
      nocom ? null : soft(ctx1((rashbam ? 'Rashbam on ' : 'Rashi on ') + ref)), nocom ? null : soft(ctx1('Tosafot on ' + ref)),
      soft(getJSON(API + '/api/v2/index/' + encodeURIComponent(m))),
      nocom ? null : soft(getJSON(API + '/api/links/' + encodeURIComponent(ref) + '?with_text=0')),
      RCM[m] ? soft(ctx1('Rabbeinu Chananel on ' + ref)) : null,
      nocom ? null : soft(ctx1('Gilyon HaShas on ' + ref))
    ]).then(function (r) {
      var g = r[0], gv = (g.versions || [])[0];
      if (!gv || !flat(gv.text).length) return soft(txt(ref)).then(function (g2) { return build(g2 || g, r); });
      return build(g, r);
    });
    function build(g, r) {
      var gv = (g.versions || [])[0] || {}, alts = g.alts || [];
      var per = null, me = daf * 2 + (amud === 'b' ? 1 : 0);
      try { // the perek this amud opens in (the index's chapter list)
        (((r[3] || {}).alts || {}).Chapters || {}).nodes.forEach(function (c, i) {
          var x = /(\d+)([ab])(?::\d+)?-(\d+)([ab])/.exec(c.wholeRef || ''); if (!x || per) return;
          var a0 = +x[1] * 2 + (x[2] === 'b' ? 1 : 0), a1 = +x[3] * 2 + (x[4] === 'b' ? 1 : 0);
          if (me >= a0 && me <= a1) per = { n: i + 1, he: c.heTitle || '' };
        });
      } catch (e) {}
      if (!per) { var al = alts.filter(Boolean)[0]; if (al) { var en = (al.en || [''])[0]; per = { n: +((/Chapter (\d+)/.exec(en) || [])[1] || 0), he: (al.he || [''])[0] }; } }
      var cvS = function (j) { // per Gemara segment (index i = segment i+1); a commentary with no segment nesting goes on the last piece
        if (!j) return []; var t = j.he !== undefined ? j.he : ((j.versions || [])[0] || {}).text; if (!Array.isArray(t)) t = [t];
        if (!t.some(Array.isArray)) return [flat(t).map(dh).filter(Boolean)].map(function (a) { a.flatAt = 1; return a; });
        return t.map(function (x) { return flat(x).map(dh).filter(Boolean); });
      };
      var cv = function (j) { if (!j) return []; var t = j.he !== undefined ? j.he : ((j.versions || [])[0] || {}).text; return flat(t).map(dh).filter(Boolean); };
      // the side mefarshim from Sefaria's links for this amud: עין משפט נר מצוה, מסורת הש״ס, תורה אור (each with the Gemara piece it belongs to)
      var L = Array.isArray(r[4]) ? r[4] : [], segOf = function (l) { var x = /:(\d+)/.exec(l.anchorRef || ''); return x ? +x[1] : 0; };
      var short = function (h) {
        return String(h || '').replace(/^משנה תורה, הלכות /, 'רמב״ם הל׳ ').replace(/^ספר מצוות גדול, עשין/, 'סמ״ג עשין').replace(/^ספר מצוות גדול, לאוין/, 'סמ״ג לאוין').replace(/^ספר מצוות גדול/, 'סמ״ג')
          .replace(/^שולחן ערוך, /, 'שו״ע ').replace(/^טור, /, 'טור ').replace(/אורח חיים/, 'או״ח').replace(/יורה דעה/, 'יו״ד').replace(/אבן העזר/, 'אה״ע').replace(/חושן משפט/, 'חו״מ');
      };
      var emBy = {}, emR = {}, ms = [], toh = [], seen = {};
      L.forEach(function (l) {
        var k = segOf(l), he = l.sourceHeRef || ''; if (!he) return;
        if (/^ein mishpat/.test(l.type || '')) { var a = emBy[k] = emBy[k] || []; (emR[k] = emR[k] || []).push(l.ref); he = short(he); if (a.indexOf(he) < 0) a.push(he); }
        else if (l.type === 'mesorat hashas' && l.category === 'Talmud') { if (!seen['m' + he]) { seen['m' + he] = 1; ms.push({ k: k, he: he }); } }
        else if (l.category === 'Tanakh' && TNK[l.index_title] && (!l.type || l.type === 'quotation')) { if (!seen['t' + he]) { seen['t' + he] = 1; toh.push({ k: k, he: he, ref: l.ref || '', one: !/-/.test(l.ref || '') && !/-/.test(String(l.anchorRef || '').split(':').pop()), wide: /-/.test(String(l.anchorRef || '').split(':').pop()) }); } }
      });
      ms.sort(function (a, b) { return a.k - b.k; }); toh.sort(function (a, b) { return a.k - b.k; });
      var em = [], mark = {}, msm = {}; ms.forEach(function (x, i) { x.lt = heNum(i + 1); (msm[x.k] = msm[x.k] || []).push(x.lt); }); // v268 OV: the מסורת הש״ס letters in the Gemara
      Object.keys(emBy).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k, i) { var lt = heNum(i + 1); mark[k] = lt; em.push({ lt: lt, src: emBy[k], rf: emR[k] || [] }); });
      var gem = flat(gv.text).map(function (x, i) {
        x = clean(x); if (!x) return '';
        x = x.replace(/^(מתני['׳]|גמ['׳]|מתניתין|גמרא)(?=\s)/, '<span class="hd">$1</span>');
        return (mark[i + 1] ? '<sup class="em">' + mark[i + 1] + '</sup>' : '') + (msm[i + 1] ? '<sup class="ms">' + msm[i + 1].map(function (q) { return '(' + q + ')'; }).join('') + '</sup>' : '') + x;
      }).filter(Boolean);
      var gemS = flat(gv.text).map(function (x, i) {
        x = clean(x); if (!x) return '';
        x = x.replace(/^(מתני['׳]|גמ['׳]|מתניתין|גמרא)(?=\s)/, '<span class="hd">$1</span>');
        return (mark[i + 1] ? '<sup class="em">' + mark[i + 1] + '</sup>' : '') + x;
      });
      return { m: m, daf: daf, amud: amud, he: g.heIndexTitle || g.heTitle || m, per: per, gem: gem, gemS: gemS, raS: cvS(r[1]), toS: cvS(r[2]), ra: cv(r[1]), to: cv(r[2]), raName: rashbam ? 'רשב״ם' : 'רש״י',
        em: em, ms: ms, toh: toh, rc: cv(r[5]), gh: cv(r[6]), links: L.map(function (l) { return { i: l.index_title, r: l.ref }; }) };
    }
    cache[key] = P; P.catch(function () { delete cache[key]; });
    return P;
  }
  // ---- the daf layout (natural size: DW px wide) ----
  function layout(pg, D) {
    var inner = D.amud === 'b' ? 'left' : 'right', outer = inner === 'right' ? 'left' : 'right';
    var perTxt = D.per && D.per.n ? 'פרק ' + (ORD[D.per.n] || heNum(D.per.n)) + (D.per.he ? ' — ' + esc(D.per.he) : '') : '';
    var dafTxt = heNum(D.daf) + (D.amud === 'b' ? ':' : '.');
    var hd = '<div class="tzd-hd">' + (inner === 'right'
      ? '<span class="p" style="text-align:right">' + perTxt + '</span><span class="m">' + esc(D.he) + '</span><span class="d" style="text-align:left">' + dafTxt + '</span>'
      : '<span class="d" style="text-align:right">' + dafTxt + '</span><span class="m">' + esc(D.he) + '</span><span class="p" style="text-align:left">' + perTxt + '</span>') + '</div>';
    var hasR = D.ra.length > 0, hasT = D.to.length > 0;
    var wh = (DW - GAP) / 2, wm = Math.round(DW * WM), ws = (DW - wm - 2 * GAP) / 2;
    var mrg = function (h, body) { return '<div class="bx"><span class="h">' + h + '</span>' + body + '</div>'; };
    var miH = (D.ms && D.ms.length ? mrg('מסורת הש״ס', D.ms.map(function (x) { return '<span class="ln">' + esc(x.he) + '</span>'; }).join('')) : '') +
      (D.toh && D.toh.length ? mrg('תורה אור', D.toh.map(function (x) { return '<span class="ln">' + esc(x.he) + '</span>'; }).join('')) : '');
    var emH = D.em && D.em.length ? mrg('עין משפט<br>נר מצוה', D.em.map(function (x) { return '<span class="ln"><b>' + x.lt + '</b> ' + x.src.map(esc).join(' · ') + '</span>'; }).join('')) : '';
    var rcH = D.rc && D.rc.length ? mrg('רבינו חננאל', '<span class="r">' + D.rc.join(' ') + '</span>') : '';
    var ghH = D.gh && D.gh.length ? mrg('גליון הש״ס', '<span class="r">' + D.gh.join(' ') + '</span>') : '';
    var mi = miH ? MI : 0, mo = (emH || rcH) ? MO : 0, offI = mi ? mi + MG : 0, offO = mo ? mo + MG : 0;
    pg.style.width = (DW + offI + offO) + 'px';
    hd = hd.replace('<div class="tzd-hd">', '<div class="tzd-hd" style="margin-' + inner + ':' + offI + 'px;margin-' + outer + ':' + offO + 'px">');
    var html = hd + '<div class="tzd-wr" style="position:relative">' + (mi ? '<div class="tzd-m mi" style="' + inner + ':0;width:' + mi + 'px">' + miH + '</div>' : '') +
      (mo ? '<div class="tzd-m mo" style="' + outer + ':0;width:' + mo + 'px">' + emH + '<div class="rcw">' + rcH + '</div></div>' : '') +
      '<div class="tzd-bd" style="width:' + DW + 'px;margin-' + inner + ':' + offI + 'px;margin-' + outer + ':' + offO + 'px">' +
      '<div class="tzd-l tzd-g" style="right:0;width:' + DW + 'px"><div class="f1i"></div><div class="f1o"></div><div class="f2i"></div><div class="f2o"></div>' + D.gem.join(' ') + '<span class="e"></span></div>' +
      (hasR ? '<div class="tzd-l tzd-c cr" style="' + inner + ':0;width:' + wh + 'px"><div class="s1"></div><div class="s2"></div>' + D.ra.join(' ') + '<span class="e"></span></div>' : '') +
      (hasT ? '<div class="tzd-l tzd-c ct" style="' + outer + ':0;width:' + wh + 'px"><div class="s1"></div><div class="s2"></div>' + D.to.join(' ') + '<span class="e"></span></div>' : '') + '</div></div>' +
      '<div class="tzd-bt" style="margin-' + inner + ':' + offI + 'px;margin-' + outer + ':' + offO + 'px;display:none"></div>';
    pg.innerHTML = html;
    var bd = pg.querySelector('.tzd-bd'), G = bd.querySelector('.tzd-g'), R = bd.querySelector('.cr'), T = bd.querySelector('.ct');
    var lc = FC * LHC, ht = (hasR || hasT) ? Math.round(TOPL * lc) : 0;
    function endOf(L) { if (!L) return 0; var e = L.querySelector('.e'); return e.offsetTop + e.offsetHeight; }
    function setF(el, side, w, h, clr) { el.style.cssText = 'float:' + side + ';width:' + Math.max(0, w) + 'px;height:' + Math.max(0, h) + 'px' + (clr ? ';clear:' + side : ''); }
    function comm(L, side, yG) { // a commentary column: half width over the Gemara, narrow beside it, half width again under it
      if (!L) return 0; var toward = side === 'right' ? 'left' : 'right';
      setF(L.querySelector('.s1'), toward, 0.01, ht, false); setF(L.querySelector('.s2'), toward, wh - ws, Math.max(0, yG - ht), true);
      return endOf(L);
    }
    function gem(eI, eO) { // the Gemara: nothing over it where both commentaries stand, narrow between them, wider where one has ended
      var half = DW / 2;
      setF(G.querySelector('.f1i'), inner, hasR ? Math.floor(half) : 0, hasR ? Math.min(ht, eI) : 0, false);
      setF(G.querySelector('.f2i'), inner, hasR ? ws + GAP : 0, hasR ? Math.max(0, eI - ht) : 0, true);
      setF(G.querySelector('.f1o'), outer, hasT ? DW - Math.floor(half) : 0, hasT ? Math.min(ht, eO) : 0, false);
      setF(G.querySelector('.f2o'), outer, hasT ? ws + GAP : 0, hasT ? Math.max(0, eO - ht) : 0, true);
      return endOf(G);
    }
    var yG = gem(1e5, 1e5), eI = 0, eO = 0, it = 0;
    for (; it < 16; it++) {
      eI = comm(R, inner, yG); eO = comm(T, outer, yG);
      var y2 = gem(eI, eO);
      if (Math.abs(y2 - yG) < 1) { yG = y2; break; }
      yG = y2;
    }
    // when a commentary is shorter than the band over the Gemara, the band shrinks to it
    var H = Math.max(yG, eI, eO);
    bd.style.height = Math.ceil(H) + 'px';
    // the margins: when Rabbeinu Chananel does not fit beside the page it goes under it, with גליון הש״ס, the way the printed daf runs on at the bottom
    var MIe = pg.querySelector('.tzd-m.mi'), MOe = pg.querySelector('.tzd-m.mo'), BT = pg.querySelector('.tzd-bt'), bot = ghH;
    if (MOe && rcH && MOe.offsetHeight > H + 24) { MOe.querySelector('.rcw').innerHTML = ''; bot = rcH + bot; }
    if (bot) { BT.innerHTML = bot; BT.style.display = ''; }
    pg.querySelector('.tzd-wr').style.height = Math.ceil(Math.max(H, MIe ? MIe.offsetHeight : 0, MOe ? MOe.offsetHeight : 0)) + 'px';
    return { h: pg.offsetHeight, w: pg.offsetWidth, it: it, yG: yG, eI: eI, eO: eO, mi: MIe ? MIe.offsetHeight : 0, mo: MOe ? MOe.offsetHeight : 0, bot: !!bot };
  }

  function layoutP(pg, D, P) { // v254: the same Vilna page with its own sizes (P) — the phone gets readable letters
    var inner = D.amud === 'b' ? 'left' : 'right', outer = inner === 'right' ? 'left' : 'right';
    var perTxt = D.per && D.per.n ? 'פרק ' + (ORD[D.per.n] || heNum(D.per.n)) + (D.per.he ? ' — ' + esc(D.per.he) : '') : '';
    var dafTxt = heNum(D.daf) + (D.amud === 'b' ? ':' : '.');
    var hd = '<div class="tzd-hd">' + (inner === 'right'
      ? '<span class="p" style="text-align:right">' + perTxt + '</span><span class="m">' + esc(D.he) + '</span><span class="d" style="text-align:left">' + dafTxt + '</span>'
      : '<span class="d" style="text-align:right">' + dafTxt + '</span><span class="m">' + esc(D.he) + '</span><span class="p" style="text-align:left">' + perTxt + '</span>') + '</div>';
    var hasR = D.ra.length > 0, hasT = D.to.length > 0;
    var wh = (P.DW - P.GAP) / 2, wm = Math.round(P.DW * P.WM), ws = (P.DW - wm - 2 * P.GAP) / 2;
    var mrg = function (h, body) { return '<div class="bx"><span class="h">' + h + '</span>' + body + '</div>'; };
    var miH = (D.ms && D.ms.length ? mrg('מסורת הש״ס', D.ms.map(function (x) { return '<span class="ln">' + esc(x.he) + '</span>'; }).join('')) : '') +
      (D.toh && D.toh.length ? mrg('תורה אור', D.toh.map(function (x) { return '<span class="ln">' + esc(x.he) + '</span>'; }).join('')) : '');
    var emH = D.em && D.em.length ? mrg('עין משפט<br>נר מצוה', D.em.map(function (x) { return '<span class="ln"><b>' + x.lt + '</b> ' + x.src.map(esc).join(' · ') + '</span>'; }).join('')) : '';
    var rcH = D.rc && D.rc.length ? mrg('רבינו חננאל', '<span class="r">' + D.rc.join(' ') + '</span>') : '';
    var ghH = D.gh && D.gh.length ? mrg('גליון הש״ס', '<span class="r">' + D.gh.join(' ') + '</span>') : '';
    // v254 (the user 10:54 PM "all mefarshim, all things"): what the printed page carries beside / under the Gemara where Sefaria has it
    var EX = D.ex || {}, exH = function (h, L) { return L && L.length ? mrg(h, '<span class="r">' + L.join(' ') + '</span>') : ''; };
    rcH += exH('רבינו גרשום', EX.rg); ghH += exH('תוספות ישנים', EX.ty) + exH('רבינו נסים גאון', EX.rng) + exH('ר״ן', EX.rann);
    if (window.TZ_OV !== 0) { // v268 (the user 11:32 PM Nov 8: "make it similar to the daf from Oz Vehadar … much more things on the side … much more clear")
      pg.classList.add('ov'); pg.classList.toggle('ab', D.amud === 'b');
      var ovB = function (h, body, c) { return '<div class="bx' + (c ? ' ' + c : '') + '"><span class="h">' + h + '</span><div class="bb">' + body + '</div></div>'; };
      var ovX = function (h, L) { return L && L.length ? ovB(h, '<span class="r">' + L.join(' ') + '</span>') : ''; };
      miH = (D.ms && D.ms.length ? ovB('מסורת הש״ס', D.ms.map(function (x) { return '<span class="ln"><b class="ml">' + (x.lt || '') + ')</b> ' + esc(x.he) + '</span>'; }).join(''), 'ms') : '') +
        (D.toh && D.toh.filter(function (x) { return !x.wide; }).length ? ovB('תורה אור השלם', D.toh.filter(function (x) { return !x.wide; }).map(function (x) { return '<span class="ln' + (x.tn && D.sd ? ' sn" data-n="' + x.tn : '') + '">' + (x.tl && D.sd ? '<b class="ml">' + x.tl + '</b> ' : '') + (x.tx ? '<span class="ps">' + esc(x.tx) + '</span> ' : '') + '<b class="rf">(' + esc(x.he) + ')</b></span>'; }).join(''), 'to') : '');
      emH = D.em && D.em.length ? ovB('עין משפט<br>נר מצוה', D.em.map(function (x) { return '<span class="ln"><b class="lt">' + x.lt + '</b> ' + x.src.map(esc).join(', ') + '</span>'; }).join(''), 'em') : '';
      rcH = ovX('רבינו חננאל', D.rc) + ovX('רבינו גרשום', EX.rg);
      ghH = (D.sd && D.sd.gh && window.TZ_SD !== 0 ? '' : ovX('גליון הש״ס', D.gh)) + ovX('תוספות ישנים', EX.ty) + ovX('רבינו נסים גאון', EX.rng) + ovX('ר״ן', EX.rann);
      var oP = '<span class="p" style="text-align:' + inner + '"><span class="pn">' + (D.per && D.per.n ? 'פרק ' + (ORD[D.per.n] || heNum(D.per.n)) : '') + '</span><span class="ph">' + (D.per && D.per.he ? esc(D.per.he) : '') + '</span></span>';
      var oM = '<span class="m"><span class="mk">מסכת</span> ' + esc(D.he) + '</span>';
      var oD = '<span class="d" style="text-align:' + outer + '"><span class="dn">' + heNum(D.daf) + (D.amud === 'b' ? ':' : '.') + '</span><span class="da">דף ' + heNum(D.daf) + ' עמוד ' + (D.amud === 'b' ? 'ב' : 'א') + '</span></span>';
      hd = '<div class="tzd-hd">' + (inner === 'right' ? oP + oM + oD : oD + oM + oP) + '</div>';
    }
    var sdOn = !!(D.sd && pg.classList.contains('ov')), sdIH = sdOn ? D.sd.I : '', sdOH = sdOn ? D.sd.O : ''; // v274 the side pieces
    var mi = (miH || sdIH) && P.side ? P.MI : 0, mo = (emH || rcH || sdOH) && P.side ? P.MO : 0, offI = mi ? mi + P.MG : 0, offO = mo ? mo + P.MG : 0;
    pg.style.width = (P.DW + offI + offO) + 'px';
    hd = hd.replace('<div class="tzd-hd">', '<div class="tzd-hd" style="margin-' + inner + ':' + offI + 'px;margin-' + outer + ':' + offO + 'px">');
    var html = hd + '<div class="tzd-wr" style="position:relative">' + (mi ? '<div class="tzd-m mi" style="font-size:' + P.FM + 'px;' + inner + ':0;width:' + mi + 'px">' + miH + sdIH + '</div>' : '') +
      (mo ? '<div class="tzd-m mo" style="font-size:' + P.FM + 'px;' + outer + ':0;width:' + mo + 'px">' + emH + '<div class="rcw">' + rcH + '</div>' + sdOH + '</div>' : '') +
      '<div class="tzd-bd" style="width:' + P.DW + 'px;margin-' + inner + ':' + offI + 'px;margin-' + outer + ':' + offO + 'px">' +
      '<div class="tzd-l tzd-g" style="font-size:' + P.FG + 'px;right:0;width:' + P.DW + 'px"><div class="f1i"></div><div class="f1o"></div><div class="f2i"></div><div class="f2o"></div>' + (sdOn ? D.sd.gem : D.gem).join(' ') + '<span class="e"></span></div>' +
      (hasR ? '<div class="tzd-l tzd-c cr" style="font-size:' + P.FC + 'px;' + inner + ':0;width:' + wh + 'px"><div class="s1"></div><div class="s2"></div>' + (sdOn ? D.sd.ra : D.ra).join(' ') + '<span class="e"></span></div>' : '') +
      (hasT ? '<div class="tzd-l tzd-c ct" style="font-size:' + P.FC + 'px;' + outer + ':0;width:' + wh + 'px"><div class="s1"></div><div class="s2"></div>' + (sdOn ? D.sd.to : D.to).join(' ') + '<span class="e"></span></div>' : '') + '</div></div>' +
      '<div class="tzd-bt" style="font-size:' + P.FM + 'px;margin-' + inner + ':' + offI + 'px;margin-' + outer + ':' + offO + 'px;display:none"></div>';
    pg.innerHTML = html;
    var bd = pg.querySelector('.tzd-bd'), G = bd.querySelector('.tzd-g'), R = bd.querySelector('.cr'), T = bd.querySelector('.ct');
    if (pg.classList.contains('ov')) [[R, D.raName], [T, 'תוספות']].forEach(function (q) { var s = q[0] && q[0].querySelector('.s2'); if (s) s.insertAdjacentHTML('afterend', '<span class="tzd-cl">' + q[1] + '</span> '); }); // v268
    var lc = P.FC * (pg.classList.contains('ov') ? 1.55 : P.LHC), ht = (hasR || hasT) ? Math.round(P.TOPL * lc) : 0; // v272 more air
    function endOf(L) { if (!L) return 0; var e = L.querySelector('.e'); return e.offsetTop + e.offsetHeight; }
    function setF(el, side, w, h, clr) { el.style.cssText = 'float:' + side + ';width:' + Math.max(0, w) + 'px;height:' + Math.max(0, h) + 'px' + (clr ? ';clear:' + side : ''); }
    function comm(L, side, yG) { // a commentary column: half width over the Gemara, narrow beside it, half width again under it
      if (!L) return 0; var toward = side === 'right' ? 'left' : 'right';
      setF(L.querySelector('.s1'), toward, 0.01, ht, false); setF(L.querySelector('.s2'), toward, wh - ws, Math.max(0, yG - ht), true);
      return endOf(L);
    }
    function gem(eI, eO) { // the Gemara: nothing over it where both commentaries stand, narrow between them, wider where one has ended
      var half = P.DW / 2;
      setF(G.querySelector('.f1i'), inner, hasR ? Math.floor(half) : 0, hasR ? Math.min(ht, eI) : 0, false);
      setF(G.querySelector('.f2i'), inner, hasR ? ws + P.GAP : 0, hasR ? Math.max(0, eI - ht) : 0, true);
      setF(G.querySelector('.f1o'), outer, hasT ? P.DW - Math.floor(half) : 0, hasT ? Math.min(ht, eO) : 0, false);
      setF(G.querySelector('.f2o'), outer, hasT ? ws + P.GAP : 0, hasT ? Math.max(0, eO - ht) : 0, true);
      return endOf(G);
    }
    var yG = gem(1e5, 1e5), eI = 0, eO = 0, it = 0;
    for (; it < 16; it++) {
      eI = comm(R, inner, yG); eO = comm(T, outer, yG);
      var y2 = gem(eI, eO);
      if (Math.abs(y2 - yG) < 1) { yG = y2; break; }
      yG = y2;
    }
    // when a commentary is shorter than the band over the Gemara, the band shrinks to it
    var H = Math.max(yG, eI, eO);
    bd.style.height = Math.ceil(H) + 'px';
    // the margins: when Rabbeinu Chananel does not fit beside the page it goes under it, with גליון הש״ס, the way the printed daf runs on at the bottom
    var MIe = pg.querySelector('.tzd-m.mi'), MOe = pg.querySelector('.tzd-m.mo'), BT = pg.querySelector('.tzd-bt'), bot = ghH;
    var sdB = ''; if (sdOn) [MIe, MOe].forEach(function (M) { if (!M) return; var bs = [].slice.call(M.querySelectorAll('.bx.sd')); while (bs.length && M.offsetHeight > H + 24) { var b = bs.pop(); if (!b.classList.contains('sd-emf')) sdB = b.outerHTML + sdB; b.parentNode.removeChild(b); } }); bot += sdB; // v274 what does not fit beside the page runs on at the bottom
    if (MOe && rcH && MOe.offsetHeight > H + 24) { MOe.querySelector('.rcw').innerHTML = ''; bot = rcH + bot; }
    if (MIe && pg.classList.contains('ov') && MIe.offsetHeight > H + 24) { var tb = MIe.querySelector('.bx.to'); if (tb) { bot = tb.outerHTML + bot; tb.parentNode.removeChild(tb); } } // v268
    if (sdOn && P.side) try { var kk = (pg.getBoundingClientRect().width / pg.offsetWidth) || 1, wt = pg.querySelector('.tzd-wr').getBoundingClientRect().top; [MIe, MOe].forEach(function (M) { if (!M) return; var bud = H - M.offsetHeight; [].forEach.call(M.querySelectorAll('.bx.sd'), function (b) { if (bud < 8) return; var f = b.querySelector('.sn[data-n]'), s = f && pg.querySelector('sup.sk[data-n="' + f.getAttribute('data-n') + '"]'); if (!s) return; var want = (s.getBoundingClientRect().top - wt) / kk - 4, cur = b.offsetTop; if (want > cur + 8) { var add = Math.min(want - cur, bud); b.style.marginTop = Math.round(add) + 'px'; bud -= add; } }); }); } catch (er) {} // v274 each side piece beside its place
    if (!P.side) bot = emH + miH + rcH + bot + sdIH + sdOH; // v254 narrow page: the margins run on at the bottom
    if (bot) { BT.innerHTML = bot; BT.style.display = ''; }
    pg.querySelector('.tzd-wr').style.height = Math.ceil(Math.max(H, MIe ? MIe.offsetHeight : 0, MOe ? MOe.offsetHeight : 0)) + 'px';
    return { h: pg.offsetHeight, w: pg.offsetWidth, it: it, yG: yG, eI: eI, eO: eO, mi: MIe ? MIe.offsetHeight : 0, mo: MOe ? MOe.offsetHeight : 0, bot: !!bot };
  }

  // v254 (the user 10:51 PM "make the צורת הדף look the same like the ווילנער ש״ס"): the Vilna page on the phone at READABLE letters — Gemara 17px, Rashi/Tosafos
  // 13.4px, margins 11.5px — wider than the screen inside its own frame: it opens at real size on the right edge (where the amud starts), one finger moves the
  // page (and the app scrolls on when the page ends), two fingers / − + / double tap zoom out to the whole page. TZ_PH='b' = the other test: fit to the width.
  var PDESK = { DW: DW, GAP: GAP + 4, FG: FG, FC: FC, LHC: LHC, TOPL: TOPL, WM: WM, MI: MI + 8, MO: MO + 6, MG: MG, FM: FM, side: 1 };
  var PPHA = { DW: 500, GAP: 16, FG: 17, FC: 13.4, LHC: 1.4, TOPL: 4, WM: 0.44, MI: 92, MO: 108, MG: 10, FM: 11.5, side: 1 };
  function pphB(w) { return { DW: Math.max(260, w - 26), GAP: 8, FG: 16, FC: 13, LHC: 1.38, TOPL: 3, WM: 0.5, MI: 0, MO: 0, MG: 0, FM: 11.5, side: 0 }; }
  function extras(D) { return Promise.all([extras0(D), ovPes(D), sideP(D)]).then(function (r) { return r[0]; }); } // v274 + sideP
  // v274 (the user 8:30 AM Nov 9: "add more mefarshim from the side … like the Piskei from the side, the comments in the Gemara … make it the same type"): the short
  // margin pieces ON THE SIDE of the page, next to their place, as Oz Vehadar prints them — inner margin: גליון הש״ס, הגהות יעב״ץ, רש״ש, חידושי רע״א (one series of
  // marks [א] [ב] … in the Gemara / Rashi / Tosafos where each note belongs); outer margin, the piskei: פסקי תוספות and פסקי הרא״ש (marks *א *ב …) and עין משפט המלא
  // (the words of the רמב״ם / שו״ע under the עין משפט letters). Only Sefaria's own text, placed by Sefaria's own links; what does not fit beside the page runs on at the bottom.
  var SDI = [['Gilyon HaShas', 'gh', 'גליון הש״ס', 'ygh'], ["Haggahot Ya'avetz", 'yvz', 'הגהות יעב״ץ', 'yvz'], ['Rashash', 'rsh', 'רש״ש', 'rsh'], ['Chiddushei Rabbi Akiva Eiger', 'rae', 'חידושי רע״א', 'rae']];
  var SDO = [['Piskei Tosafot', 'ptos', 'פסקי תוספות', 'ptos'], ['Rosh', 'prosh', 'פסקי הרא״ש', 'rosh']];
  function sdNorm(s) { return String(s).replace(/[״"]/g, '"').replace(/[׳']/g, "'"); }
  function sdPlain(h) { var t = '', ix = []; for (var i = 0, inT = false; i < h.length; i++) { var c = h[i]; if (c === '<') inT = true; if (!inT) { t += c; ix.push(i); } if (c === '>') inT = false; } return { t: sdNorm(t), ix: ix }; }
  function sdIns(h, phrase, mk) { // the mark right after the words the note begins with (else at the start of the piece)
    var w = sdNorm(phrase).replace(/(^|\s)(?:ו?כו'|וגו')(?=\s|$)/g, ' ').replace(/[.,:;()\[\]]/g, ' ').split(/\s+/).filter(function (x) { return x.length > 1; }).slice(0, 3);
    if (w.length) { var p = sdPlain(h);
      for (var n = Math.min(w.length, 2); n >= 1; n--) { var q = w.slice(0, n).join(' '); if (n === 1 && q.length < 3) break; var at = p.t.indexOf(q);
        if (at >= 0) { var e = p.ix[at + q.length - 1] + 1; while (h.slice(e, e + 16) === '<sup class="sk" ') { var z = h.indexOf('</sup>', e); if (z < 0) break; e = z + 6; } return h.slice(0, e) + mk + h.slice(e); } } }
    return mk + h;
  }
  function sdQuote(h, w, mk) { // the mark after the words of a pasuk the Gemara quotes
    var p = sdPlain(h), first = -1, best = -1; for (var i = 0; i < w.length - 1; i++) { var q = w[i] + ' ' + w[i + 1], at = p.t.indexOf(q); if (at < 0) continue; if (first < 0) first = at; if (at >= first && at - first < 90) best = Math.max(best, at + q.length); }
    if (best < 0) return null; var e = p.ix[best - 1] + 1; while (h.slice(e, e + 16) === '<sup class="sk" ') { var z = h.indexOf('</sup>', e); if (z < 0) break; e = z + 6; } return h.slice(0, e) + mk + h.slice(e);
  }
  function sdShort(h) {
    return String(h || '').replace(/^משנה תורה, הלכות /, 'רמב״ם הל׳ ').replace(/^שולחן ערוך, /, 'שו״ע ').replace(/אורח חיים/, 'או״ח').replace(/יורה דעה/, 'יו״ד').replace(/אבן העזר/, 'אה״ע').replace(/חושן משפט/, 'חו״מ');
  }
  function sdDh(x) { x = clean(x); if (!x || /^<b>|^<strong>/.test(x)) return x; var q = /^([^.:<]{2,80}?)[.:]\s([\s\S]+)$/.exec(x); return q ? '<b>' + q[1] + '.</b> ' + q[2] : x; }
  function sideP(D) {
    if (D.sd || window.TZ_SD === 0 || !D.gem) return Promise.resolve();
    var ref = D.m + ' ' + D.daf + D.amud, P = linksOf(ref).then(function (LK) {
      var jobs = [], segOf = function (l) { var x = /:(\d+)/.exec(String(l.anchorRef || '').split(' ').pop()); return x ? +x[1] : 0; };
      SDI.concat(SDO).forEach(function (w, wi) { var t = w[0] + ' on ' + D.m, seen = {};
        LK.forEach(function (l) { if (l.index_title !== t || seen[l.ref] || jobs.length > 40) return; seen[l.ref] = 1; var k = segOf(l); if (k) jobs.push({ w: w, wi: wi, k: k, ref: l.ref, out: wi >= SDI.length }); }); });
      var emJ = []; (D.em || []).forEach(function (x) { (x.rf || []).forEach(function (r) { if (/\d+:\d+$/.test(r) && !/^(Tur|Sefer Mitzvot Gadol)\b/.test(r) && emJ.length < 14) emJ.push({ lt: x.lt, ref: r }); }); });
      return Promise.all(jobs.map(function (j) { return soft(ctx1(j.ref)).then(function (r) { j.it = flat(heOf(r)).map(clean).filter(Boolean); }); }).concat(
        (D.toh || []).filter(function (x) { return x.one && x.ref && !x.wide; }).slice(0, 12).map(function (x) { return soft(getJSON(API + '/api/v3/texts/' + encodeURIComponent(x.ref) + '?version=hebrew')).then(function (j) { var v = j && j.versions && j.versions[0], t = v ? flat(v.text).join(' ') : ''; t = String(t).replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\{[^}]*\}/g, ' ').replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '').replace(/[\u05BE\-]/g, ' ').replace(/[^\u05D0-\u05EA ]/g, ' '); x._w = t.split(/\s+/).filter(Boolean); }); })).concat(
        emJ.map(function (j) { return soft(ctx1(j.ref)).then(function (r) { j.it = flat(heOf(r)).map(clean).filter(Boolean); j.he = sdShort(r && r.heRef); }); }))).then(function () {
        jobs = jobs.filter(function (j) { return j.it && j.it.length; }); jobs.sort(function (a, b) { return a.k - b.k || a.wi - b.wi; });
        var PRE = {}, LST = {}, pre = function (k, h) { (PRE[k] = PRE[k] || []).push(h); }, gem = D.gem.slice(), ra = (D.ra || []).slice(), to = (D.to || []).slice(), raS = D.raS || [], toS = D.toS || [], nI = 0, nO = 0, by = {};
        var find = function (L, S, k, ph) { var w = sdNorm(ph).split(/\s+/)[0] || '', c = [], i; if (w.length < 2) return -1;
          (S[k - 1] || []).forEach(function (x) { var i2 = L.indexOf(x); if (i2 >= 0) c.push(i2); }); for (i = 0; i < L.length; i++) c.push(i);
          for (i = 0; i < c.length; i++) { var dhp = sdPlain(L[c[i]].replace(/<sup[\s\S]*?<\/sup>/g, '')).t.replace(/^\s+/, ''); if (dhp.indexOf(w) === 0) return c[i]; } return -1; };
        jobs.forEach(function (j) {
          var id = 'sd' + (j.out ? 'o' : 'i') + (j.out ? ++nO : ++nI), mk = j.out ? '*' + heNum(nO) : '[' + heNum(nI) + ']', sup = '<sup class="sk" data-n="' + id + '">' + mk + '</sup>';
          var first = sdNorm(j.it[0].replace(/<[^>]+>/g, '')), m, done = false;
          if (!j.out) {
            if ((m = /^ב?(?:רש"י|פירש"י|רשב"ם|ר"ש|רד"ה)(?:\s*ד"ה)?\s*([^.:]+)/.exec(first))) { var ri = find(ra, raS, j.k, m[1]); if (ri >= 0) { ra[ri] = sup + ra[ri]; done = true; } }
            else if ((m = /^ב?(?:תוס'|תוספות|תד"ה|תוד"ה)(?:\s*ד"ה)?\s*([^.:]+)/.exec(first))) { var ti = find(to, toS, j.k, m[1]); if (ti >= 0) { to[ti] = sup + to[ti]; done = true; } }
            if (!done) { m = /^(?:ב?גמ(?:רא|')|ב?מתני(?:תין|')|ב?משנה|שם)?\s*([^.:]+)/.exec(first); if (gem[j.k - 1]) { var g1 = sdIns(gem[j.k - 1], m ? m[1] : '', sup); if (g1 === sup + gem[j.k - 1]) { if (LST[j.k]) gem[j.k - 1] = gem[j.k - 1].replace(LST[j.k], LST[j.k] + sup); else pre(j.k, sup); } else gem[j.k - 1] = g1; LST[j.k] = sup; } }
          } else pre(j.k, sup);
          var body;
          if (j.w[1] === 'prosh') { var pp = /(\d+):(\d+)/.exec(j.ref.split(' on ' + D.m).pop() || ''), tx0 = j.it.join(' ').replace(/<[^>]+>/g, ''), cut = tx0.length > 110 ? tx0.slice(0, 110).replace(/\s\S*$/, '') + ' …' : tx0;
            body = '<b class="rf">' + (pp ? 'פרק ' + heNum(+pp[1]) + ' סימן ' + heNum(+pp[2]) : '') + '</b> <span class="r">' + esc(cut) + '</span>' + (tx0.length > 110 ? ' <span class="sdm" data-mf="rosh">▾</span>' : ''); }
          else if (j.w[1] === 'ptos') { var pn = /(\d+):\d+$/.exec(j.ref); body = (pn ? '<b class="rf">סי׳ ' + heNum(+pn[1]) + '</b> ' : '') + '<span class="r">' + j.it.map(sdDh).join(' ') + '</span>'; }
          else body = '<span class="r">' + j.it.map(sdDh).join(' ') + '</span>';
          var b = by[j.w[1]] = by[j.w[1]] || { k: j.w[1], h: j.w[2], ck: j.w[3], out: j.out, wi: j.wi, n: [] };
          b.n.push('<span class="ln sn" data-n="' + id + '"><b class="ml">' + mk + '</b> ' + body + '</span>');
        });
        var T = (D.toh || []).filter(function (x) { return !x.wide; }), nT = 0; // תורה אור השלם: a mark ‹א› where the pasuk is quoted
        T.forEach(function (x) { if (!x.k || !gem[x.k - 1] || !x._w) return; var tl = '‹' + heNum(nT + 1) + '›', tn = 'sdt' + (nT + 1), gq = sdQuote(gem[x.k - 1], x._w, '<sup class="sk" data-n="' + tn + '">' + tl + '</sup>'); if (!gq) return; gem[x.k - 1] = gq; nT++; x.tl = tl; x.tn = tn; }); // only where the words of the pasuk are found in the Gemara
        Object.keys(PRE).forEach(function (k) { var g0 = gem[k - 1]; if (!g0) return; var mm = /^(?:\s*<sup[^>]*>[\s\S]*?<\/sup>)*\s*(?:<span class="hd">[^<]*<\/span>\s*)?(?:<big>[\s\S]*?<\/big>\s*)?/.exec(g0), e0 = mm ? mm[0].length : 0; gem[k - 1] = g0.slice(0, e0) + PRE[k].join('') + g0.slice(e0); }); // after מתני׳ / גמ׳ and the big first word
        var emS = {}, emL = []; emJ.forEach(function (j) { if (!j.it || !j.it.length) return; var tx1 = j.it.join(' ');
          emL.push('<span class="ln sn" data-em="' + j.lt + '"><b class="lt">' + j.lt + '</b> <b class="rf">' + esc(j.he || '') + '</b> ' + (emS[j.ref] ? '<span class="r">(זעט אויבן, אות ' + emS[j.ref] + ')</span>' : '<span class="r">' + tx1 + '</span>') + '</span>'); if (!emS[j.ref]) emS[j.ref] = j.lt; });
        var blk = function (b) { return '<div class="bx sd sd-' + b.k + '"><span class="h" data-mf="' + b.ck + '">' + b.h + '</span><div class="bb">' + b.n.join('') + '</div></div>'; };
        var L2 = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.wi - b.wi; });
        D.sd = { gh: !!by.gh, gem: gem, ra: ra, to: to,
          I: L2.filter(function (b) { return !b.out; }).map(blk).join(''),
          O: L2.filter(function (b) { return b.out; }).map(blk).join('') + (emL.length ? '<div class="bx sd sd-emf"><span class="h" data-mf="emf">עין משפט המלא</span><div class="bb">' + emL.join('') + '</div></div>' : '') };
      });
    }).catch(function () {});
    return Promise.race([P, new Promise(function (r) { setTimeout(r, 4500); })]);
  }
  function ovPes(D) { // v268 תורה אור השלם (Oz Vehadar prints the whole pasuk): Sefaria's Tanakh text, only for one pasuk quoted at one piece; at most 4 s
    if (D.pes || !D.toh || !D.toh.length) return Promise.resolve();
    var L = D.toh.filter(function (x) { return x.one && x.ref; }).slice(0, 10);
    var P = Promise.all(L.map(function (x) {
      return soft(getJSON(API + '/api/v3/texts/' + encodeURIComponent(x.ref) + '?version=hebrew')).then(function (j) {
        var v = j && j.versions && j.versions[0], t = v ? flat(v.text).join(' ') : '';
        t = String(t).replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\{[^}]*\}/g, ' ').replace(/[\u0591-\u05AF\u05BD\u05C0\u05C3\u05C5\u05C6]/g, '').replace(/\s+/g, ' ').trim();
        if (t && t.length < 700) x.tx = t;
      });
    })).then(function () { D.pes = 1; });
    return Promise.race([P, new Promise(function (r) { setTimeout(r, 4000); })]);
  }
  function extras0(D) { // רבינו גרשום, תוספות ישנים, רבינו נסים גאון, ר״ן (Nedarim) — printed on the page: fetched before the page is set (at most 4 s)
    if (D.ex) return Promise.resolve(D.ex);
    var E = mfFor(D.m).filter(function (e) { return e.g === 'pg'; }); if (!E.length) { D.ex = {}; return Promise.resolve(D.ex); }
    var P = Promise.all(E.map(function (e) { return probe(D, e, []); })).then(function (rs) {
      var ex = {}; rs.forEach(function (r, i) { if (r.length) ex[E[i].k] = [].concat.apply([], r.map(function (p) { return p.items; })); }); D.ex = ex; return ex; });
    return Promise.race([P, new Promise(function (r) { setTimeout(function () { r(D.ex || {}); }, 4000); })]);
  }
  // ---- v248 the CLEAR daf (the user 6:57 PM: "still not so clear … more like the Oz Vehadar — very clear, but type it up"): on a phone the page is set at
  // its real reading size (Gemara CG px, Rashi/Tosafos CC px), never shrunk. Each piece of Gemara, bold and square, then right under it the Rashi and
  // Tosafos on that piece, each labelled; the opening word large; the header on top; the side mefarshim folded at the bottom. A wide screen keeps the Vilna page.
  function layoutClear(pg, D, w, vr) {
    vr = vr || window.TZ_CLR_V || (w >= 420 ? 'lines' : 'stack');
    var perTxt = D.per && D.per.n ? 'פרק ' + (ORD[D.per.n] || heNum(D.per.n)) + (D.per.he ? '<br>' + esc(D.per.he) : '') : '';
    var dafTxt = heNum(D.daf) + (D.amud === 'b' ? ':' : '.');
    var h = '<div class="tzc-hd"><span class="tp" style="text-align:right">' + perTxt + '</span><span class="tm"' + (String(D.he).length > 6 ? ' style="font-size:23px"' : '') + '>' + esc(D.he) + '</span><span class="td" style="text-align:left">דף ' + dafTxt + '</span></div>';
    var G = D.gemS || [], RA = D.raS || [], TO = D.toS || [], n = Math.max(G.length, RA.length, TO.length);
    var at = function (L, i) { return L[i] && L[i].length ? L[i] : []; };
    var lastG = 0; for (var k = 0; k < G.length; k++) if (G[k]) lastG = k;
    // a run of Gemara pieces ends where a piece has Rashi or Tosafos on it (a short piece with none joins the next one)
    var blocks = [], cur = { g: [], r: [], t: [] };
    for (var i = 0; i < n; i++) {
      if (G[i]) cur.g.push(G[i]);
      var ri = at(RA, i), ti = at(TO, i);
      if (ri.flatAt) ri = i === lastG ? ri : []; if (ti.flatAt) ti = i === lastG ? ti : [];
      cur.r = cur.r.concat(ri); cur.t = cur.t.concat(ti);
      if ((cur.r.length || cur.t.length || i === n - 1) && cur.g.length) { blocks.push(cur); cur = { g: [], r: [], t: [] }; }
      else if (!cur.g.length && (cur.r.length || cur.t.length) && blocks.length) { var b0 = blocks[blocks.length - 1]; b0.r = b0.r.concat(cur.r); b0.t = b0.t.concat(cur.t); cur.r = []; cur.t = []; }
    }
    if (cur.g.length || cur.r.length || cur.t.length) { if (cur.g.length || !blocks.length) blocks.push(cur); else { var b1 = blocks[blocks.length - 1]; b1.r = b1.r.concat(cur.r); b1.t = b1.t.concat(cur.t); } }
    var col = function (cls, lb, L) { return '<div class="tzc-c ' + cls + '"><span class="lb' + (cls === 'ct' ? ' t' : '') + '">' + lb + '</span>' + L.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>'; };
    var body = blocks.map(function (b) {
      var cm = (b.r.length ? col('cr', D.raName, b.r) : '') + (b.t.length ? col('ct', 'תוספות', b.t) : '');
      var two = b.r.length && b.t.length && vr !== 'stack';
      return '<div class="tzc-blk"><div class="tzc-g">' + b.g.join(' ') + '</div>' + (cm ? '<div class="tzc-cm' + (two ? (vr === 'lines' ? ' cl' : '') : ' st') + '">' + cm + '</div>' : '') + '</div>';
    }).join('');
    // the side mefarshim, folded (one tap opens each)
    var mx = function (t, inner, cnt) { return inner ? '<div class="tzc-mx"><div class="tzc-mh" data-i="mx"><span>' + t + '</span><span class="a">' + (cnt ? cnt + ' ' : '') + '▾</span></div><div class="tzc-mb">' + inner + '</div></div>' : ''; };
    var ln = function (L) { return L.map(function (x) { return '<span class="ln">' + esc(x.he) + '</span>'; }).join(''); };
    var mg = mx('עין משפט נר מצוה', (D.em || []).map(function (x) { return '<span class="ln"><b>' + x.lt + '</b> ' + x.src.map(esc).join(' · ') + '</span>'; }).join(''), (D.em || []).length) +
      mx('מסורת הש״ס', ln(D.ms || []), (D.ms || []).length) + mx('תורה אור', ln(D.toh || []), (D.toh || []).length) +
      mx('רבינו חננאל', D.rc && D.rc.length ? '<span class="r">' + D.rc.join(' ') + '</span>' : '', 0) + mx('גליון הש״ס', D.gh && D.gh.length ? '<span class="r">' + D.gh.join(' ') + '</span>' : '', 0);
    pg.className = 'tzd-pg clr'; pg.style.width = Math.max(200, w - 24) + 'px';
    pg.innerHTML = h + body + (mg && window.TZ_OLD_MG ? '<div class="tzc-mg">' + mg + '</div>' : ''); // v253: the margins are chips under the amud now
    return { clear: vr, blocks: blocks.length, h: pg.offsetHeight, w: pg.offsetWidth };
  }
  // ---- v253 all the mefarshim (the user Nov 8 9:29 PM: "should have all mefarshim, all things what the oisgabe there has on the tzuras hadaf"): a row of chips under
  // each amud, by group as the printed Gemara has them (on the page · the acharonim printed at the back · Rif / Rosh / Mordechai with their nosei keilim ·
  // rishonim · more). Each chip is a sefer Sefaria really has for THIS masechta (exact titles below, read from Sefaria's index on Nov 9 2026); the text of this
  // amud is fetched only when needed (probed in the background, cached by the seforim library's Cache Storage), and a chip with nothing on this amud is not shown.
  // Not on Sefaria (so not here): הגהות הב״ח and הגהות הגר״א on the Gemara itself (the Bach exists only on the Rif — it is under the Rif group).
  var MAS = ["Berakhot", "Shabbat", "Eruvin", "Pesachim", "Rosh Hashanah", "Yoma", "Sukkah", "Beitzah", "Taanit", "Megillah", "Moed Katan", "Chagigah", "Yevamot", "Ketubot", "Nedarim", "Nazir", "Sotah", "Gittin", "Kiddushin", "Bava Kamma", "Bava Metzia", "Bava Batra", "Sanhedrin", "Makkot", "Shevuot", "Avodah Zarah", "Horayot", "Zevachim", "Menachot", "Chullin", "Bekhorot", "Arakhin", "Temurah", "Keritot", "Meilah", "Tamid", "Niddah"];
  var MF = [["rg","רבינו גרשום","pg","d","Rabbeinu Gershom on %","8 21 23 28 29 30 31 32 33 34 35"],["ty","תוספות ישנים","pg","d","Tosafot Yeshanim on %","5 12 33"],["rng","רבינו נסים גאון","pg","d","Rav Nissim Gaon on %","0 1 2"],["rann","ר״ן","pg","d","Ran on %","14"],["mhrsa","מהרש״א","ac","d2","Chidushei Halachot on %|Chidushei Agadot on %","0.3 1.3 2.3 3.3 4.3 5.3 6.3 7.3 8.3 9.3 10.3 11.3 12.3 13.3 14.3 15.2 16.3 17.3 18.3 19.3 20.3 21.3 22.3 23.3 24.3 25.3 26.3 27.2 28.3 29.3 30.3 31.2 32.2 33.2 34.2 35.2 36.3"],["mhrm","מהר״ם","ac","d","Maharam on %","1 2 3 6 7 12 13 17 18 19 20 21 22 23 25 29 36"],["mhrsl","מהרש״ל","ac","d","Chokhmat Shlomo on %","0 1 2 3 6 7 12 13 16 17 18 19 20 21 22 23 24 29 36"],["mhrsf","מהר״ם שיף","ac","d","Maharam Schiff on %","1 2 4 7 13 17 19 20 21 22 27 29"],["pny","פני יהושע","ac","d","Penei Yehoshua on %","0 1 3 4 5 6 7 9 13 17 18 19 20 23 24 29"],["rsh","רש״ש","ac","d","Rashash on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 36"],["rae","רע״א","ac","d","Chiddushei Rabbi Akiva Eiger on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 17 18 19 20 21 23 24 25 27 29 32"],["yvz","יעב״ץ","ac","d","Haggahot Ya'avetz on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36"],["chs","חתם סופר","ac","d","Chidushei Chatam Sofer on %","1 3 6 7 9 13 14 17 19 20 21 22 24 25 29 36"],["tzl","צל״ח","ac","d","Tziyyun LeNefesh Chayyah on %","0 11 29 2 9 28 4 1 8 27"],["yss","ים של שלמה","ac","l","Yam shel Shelomoh on %","7 13 17 18 29"],["rif","רי״ף","rf","l","Rif %","0 1 2 3 4 5 6 7 9 10 12 13 14 17 18 19 20 21 22 23 24 25 29",{"8":"Rif Ta'anit","28":"Rif Halakhot Ketanot (Menachot)"}],["ran","ר״ן","rf","c:rif","Ran on %","5 25 24 4 17 7 18 9 29 6 1 8 3 13"],["ny","נמוקי יוסף","rf","c:rif","Nimukei Yosef on %","28 20 10 21 19 22 23 14 12"],["ry","רבינו יונה","rf","c:rif","Rabbeinu Yonah on %","0"],["bach","הגהות הב״ח","rf","c:rif","Hagahot HaBach on Rif %","7 9 2 23 6 22 18 17 28 20 3 8 21 24 5 0 19 29 4 25 1 10 13 12"],["maork","המאור הקטן","rf","c:rif","HaMaor HaKatan on %","7 0 11 29 2 9 10 3 4 1 6 8 5"],["maorg","המאור הגדול","rf","c:rif","HaMaor HaGadol on %","25 21 19 20 17 13 18 23 22 24 16 12"],["milch","מלחמות ה׳","rf","c:rif","Milchemet Hashem on %","25 21 19 20 7 0 29 2 17 13 18 23 9 10 3 4 22 1 24 6 8 12 5"],["raav","השגות הראב״ד","rf","c:rif","Hasagot HaRa'avad %","19 17 13 21 23 24"],["shg","שלטי הגבורים","rf","c:rif","Shiltei HaGiborim on %","22 24 6 4 1 12 8 2 13 7 25 23 18 21 3 19 0 29 17 28 5 9 20 10"],["raahr","רא״ה","rf","c:rif","Chiddushei HaRa'ah on %","0"],["rosh","רא״ש","rf","l","Rosh on %","0 1 2 3 4 5 6 7 8 9 10 12 13 14 17 18 19 20 21 22 23 24 25 28 29 30 36"],["knt","קרבן נתנאל","rf","c:rosh","Korban Netanel on %","2 3 4 6 7 8 9 5 12 13 14 17 18"],["pch","פלפולא חריפתא","rf","c:rosh","Pilpula Charifta on %","20 21 22 23 24 25"],["myt","מעדני יום טוב","rf","c:rosh","Maadaney Yom Tov on %","0 28 36"],["dch","דברי חמודות","rf","c:rosh","Divrey Chamudot on %","0 28 36"],["tsh","תפארת שמואל","rf","c:rosh","Tiferet Shmuel on %","3 6 5 17 18 12 14 24"],["mrd","מרדכי","rf","l","Mordechai on %","21"],["rmbn","רמב״ן","rs","d","Chiddushei Ramban on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 15 16 17 18 20 21 22 23 24 25 29 36",{"14":"Hilkhot HaRamban on Nedarim"}],["rsba","רשב״א","rs","d","Rashba on %","0 1 2 4 7 9 12 13 14 17 18 19 20 21 24 25 28 29 36"],["rtva","ריטב״א","rs","d","Ritva on %","0 2 3 4 5 6 8 9 10 12 13 14 18 23 24 25 29 36"],["mri","מאירי","rs","d","Meiri on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 29 35 36"],["shm","שיטה מקובצת","rs","d","Shita Mekubetzet on %","0 7 13 16 19 20 21",{"14":"Shita Mekubbetzet on Nedarim","15":"Shita Mekubbetzet on Nazir"}],["trid","תוספות רי״ד","rs","d","Tosafot Rid on %","1 3 4 5 6 7 8 10 11 12 13 14 15 17 18 19 20 21 36"],["trsh","תוספות הרא״ש","rs","d","Tosafot HaRosh on %","26 36 0 18"],["prsh","פירוש הרא״ש","rs","d","Commentary of the Rosh on %","14 15 35"],["ptos","פסקי תוספות","rs","l","Piskei Tosafot on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 16 17 18 19 20 21 22 23 24 25 27 28 29 30 31 32 33 34 35 36"],["yrm","יד רמה","rs","d","Yad Ramah on %","22 21"],["rim","ר״י מיגאש","rs","d","Ri Migash on %","21 24"],["raah","רא״ה","rs","d","Chiddushei HaRa'ah on %","13"],["tshz","תוספות שאנץ","rs","d","Tosafot Shantz on %","16"],["trhz","תוספות ר״י הזקן","rs","d","Tosafot Ri HaZaken on %","18"],["rmbm","חידושי הרמב״ם","rs","d","Chiddushei HaRambam on %","4"],["tcm","תוספות חד מקמאי","rs","d","Tosafot Chad Mikamei on %","12"],["mfr","מפרש","rs","d","Mefaresh on %","35"],["emf","עין משפט המלא","emg","emf","",""],["ashem","חידושי אנשי שם","rf","rd","Chiddushei Anshei Shem on %","0 1 2 3 4 5 6 7 8 9 10 12 13 17 18 19 20 21 22 23 24 25 28 29"],["alfy","הגהות מאלפס ישן","rf","c:rif","Hagahot MeAlfas Yashan on %","0 1 2 3 4 5 6 7 8 9 10 19 20 21 22 23 24 25 28"],["chy","הגהות חוות יאיר","rf","c:rif","Hagahot Chavot Yair on %","0 1 2 3 4 5 6 7 8 9 10 12 13 17 18 19 20 21 22 23 24 25 28 29"],["ktsh","כתוב שם (ראב״ד)","rf","rd","Katuv Sham on %","0 3 6 7 8 9 10"],["zkhut","ספר הזכות (רמב״ן)","rf","rd","Sefer HaZekhut on %","12 13 17"],["refr","רבינו אפרים","rf","rd","Rabbeinu Efrayim on %","19"],["ryl","רבינו יהונתן מלוניל","rf","rd","Rabbeinu Yehonatan of Lunel on %","2"],["byd","בן יהוידע","mo","d","Ben Yehoyada on %","20 30 29 2 13 18 23 9 28 10 15 3 4 22 1 24 12 27 31 5 6 7 8 11 14 16 17 19 21 25 26 36 0"],["bny","בניהו","mo","d","Benayahu on %","0 1 2 3 4 5 6 7 8 9 10 11"],["mra","מראית העין","mo","d","Marit HaAyin on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36"],["pte","פתח עינים","mo","d","Petach Einayim on %","0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36"],["bsh","באר שבע","mo","d","Be'er Sheva on %","29 26 33 22 16 35"],["rim2","חידושי הרי״מ","mo","d","Chiddushei HaRim on %","19 21 20 17 13 18 24"],["gva","גבורת ארי","mo","d","Gevurat Ari on %","5 7 8 15 23"],["aln","ערוך לנר","mo","d","Arukh LaNer on %","4 22"],["hfl","הפלאה","mo","d","Haflaah on %","13"],["drv","דור רביעי","mo","d","Dor Revi'i on %","29"]];
  var GRP = [['yt', 'מיט אידיש טייטש'], ['pg', 'אויפן בלאט'], ['emg', 'עין משפט המלא — רמב״ם · סמ״ג · טור · שו״ע'], ['ac', 'אחרונים — וואס שטייען הינטן אין דער גמרא'], ['rf', 'רי״ף · רא״ש · מרדכי'], ['rs', 'ראשונים'], ['mo', 'נאך מפרשים']];
  function mfFor(m) {
    var i = String(MAS.indexOf(m)), out = []; if (i === '-1') return out;
    MF.forEach(function (e) {
      var k = e[0], md = e[3], pat = e[4], has = (' ' + e[5] + ' '), exc = e[6] || {};
      if (md === 'emf') { out.push({ k: k, h: e[1], g: e[2], md: md, ts: [['', '']] }); return; } // v272
      if (md === 'd2') {
        var mm = new RegExp('(?:^| )' + i + '\\.(\\d)(?: |$)').exec(e[5]); if (!mm) return; var f = +mm[1], ps = pat.split('|'), ts = [];
        if (f & 1) ts.push([ps[0].replace('%', m), 'חידושי הלכות']); if (f & 2) ts.push([ps[1].replace('%', m), 'חידושי אגדות']);
        out.push({ k: k, h: e[1], g: e[2], md: 'd', ts: ts }); return;
      }
      var t = exc[i] || (has.indexOf(' ' + i + ' ') >= 0 ? pat.replace('%', m) : ''); if (!t) return;
      out.push({ k: k, h: e[1], g: e[2], md: md, ts: [[t, '']] });
    });
    return out;
  }
  function parseRef(ref) { // "Rif Bava Batra 15a:2-4" -> [{s:"Rif Bava Batra 15a", a:2, b:4}]
    ref = String(ref || ''); var sp = ref.lastIndexOf(' '); if (sp < 0) return [];
    var base = ref.slice(0, sp), ad = ref.slice(sp + 1).split('-'), s0 = ad[0].split(':'), e0 = ad[1] ? ad[1].split(':') : null;
    if (s0.length < 2) return [{ s: base + ' ' + s0[0], a: 1, b: 999 }];
    var sec = base + ' ' + s0.slice(0, -1).join(':'), a = +s0[s0.length - 1];
    if (!e0) return [{ s: sec, a: a, b: a }];
    if (e0.length === 1) return [{ s: sec, a: a, b: +e0[0] }];
    var e1 = s0.slice(0, s0.length - e0.length).concat(e0), sec2 = base + ' ' + e1.slice(0, -1).join(':');
    return sec2 === sec ? [{ s: sec, a: a, b: +e1[e1.length - 1] }] : [{ s: sec, a: a, b: 999 }, { s: sec2, a: 1, b: +e1[e1.length - 1] }];
  }
  function segsOf(refs) { var o = {}; refs.forEach(function (r) { parseRef(r).forEach(function (x) { for (var n = x.a; n <= Math.min(x.b, x.a + 80); n++) o[x.s + ':' + n] = 1; }); }); return o; }
  function heOf(j) { return j ? (j.he !== undefined ? j.he : ((j.versions || [])[0] || {}).text) : null; }
  function textOfRefs(refs, sq) { // fetch whole sections once, pick the pieces
    var by = {}, order = [];
    refs.forEach(function (r) { parseRef(r).forEach(function (x) { if (!by[x.s]) { by[x.s] = {}; order.push(x.s); } for (var n = x.a; n <= Math.min(x.b, x.a + 80); n++) by[x.s][n] = 1; }); });
    order.sort(function (p, q) { return p.localeCompare(q, 'en', { numeric: true }); });
    return Promise.all(order.map(function (s) { return soft(ctx1(s)); })).then(function (js) {
      var items = [], heRefs = [];
      js.forEach(function (j, ix) {
        var he = heOf(j); if (!Array.isArray(he)) return; var want = by[order[ix]];
        he.forEach(function (x, n) { if (want[n + 1] || want[0]) flat(x).forEach(function (y) { var h = sq ? clean(y) : dh(y); if (h) items.push(h); }); });
        if (j.heRef) heRefs.push(j.heRef);
      });
      return { items: items, src: heRefs.join(' · ') };
    });
  }
  // v272 (the user 7:20 AM Nov 9 "all mefarshim what Oz Vehadar has"): עין משפט המלא — the words of the Rambam / סמ״ג / טור / שו״ע under each עין משפט letter
  // (Sefaria's own text of each linked place), and the Rif's nosei keilim that Sefaria keeps by the Rif's daf (חידושי אנשי שם, כתוב שם, ספר הזכות …)
  function emFull(D) {
    var E = (D.em || []).filter(function (x) { return x.rf && x.rf.length; }); if (!E.length) return Promise.resolve([]);
    return Promise.all(E.map(function (x) {
      return textOfRefs(x.rf, true).then(function (t) { return t.items.length ? { sub: x.lt + ' — ' + x.src.join(', '), items: t.items, src: t.src } : null; }, function () { return null; });
    }));
  }
  function rifDaf(D, e, all) {
    var LK = D.links || [], par = (all || []).filter(function (x) { return x.k === 'rif'; })[0]; if (!par) return Promise.resolve([]);
    var dafs = []; LK.forEach(function (l) { if (l.i !== par.ts[0][0]) return; var m = / (\d+[ab])(?::|$)/.exec(String(l.r)); if (m && dafs.indexOf(m[1]) < 0) dafs.push(m[1]); });
    return Promise.all(dafs.map(function (d) {
      return soft(ctx1(e.ts[0][0] + ' ' + d)).then(function (j) { var it = flat(heOf(j)).map(dh).filter(Boolean);
        return it.length ? { sub: 'אויפן רי״ף דף ' + heNum(parseInt(d, 10)) + (/b$/.test(d) ? ':' : '.'), items: it, src: (j && j.heRef) || '' } : null; });
    }));
  }
  function linksOf(ref) { return soft(getJSON(API + '/api/links/' + encodeURIComponent(ref) + '?with_text=0')).then(function (L) { return Array.isArray(L) ? L : []; }); }
  function probe(D, e, all) { // -> Promise<[{sub, items, src}]> (empty = nothing on this amud)
    D._mf = D._mf || {}; if (D._mf[e.k]) return D._mf[e.k];
    var amudRef = D.daf + D.amud, LK = D.links || [], sq = e.k === 'rif' || e.k === 'rosh' || e.k === 'mrd';
    var P;
    if (e.md === 'emf') P = emFull(D); // v272
    else if (e.md === 'rd') P = rifDaf(D, e, all); // v272
    else if (e.md === 'd') P = Promise.all(e.ts.map(function (t) {
      return soft(ctx1(t[0] + ' ' + amudRef)).then(function (j) { var it = flat(heOf(j)).map(dh).filter(Boolean);
        if (!it.some(function (x) { return /<b>|<strong>/.test(x); })) it = it.map(function (x) { var q = /^([^.:<]{2,70}?)\.\s([\s\S]+)$/.exec(x); return q ? '<b>' + q[1] + '.</b> ' + q[2] : x; }); // the dibbur hamaschil in bold, as printed
        return it.length ? { sub: t[1], items: it, src: (j && j.heRef) || '' } : null; });
    }));
    else if (e.md === 'l') { var rs = LK.filter(function (l) { return l.i === e.ts[0][0]; }).map(function (l) { return l.r; });
      P = rs.length ? textOfRefs(rs, sq).then(function (x) { return [x.items.length ? { sub: '', items: x.items, src: x.src } : null]; }) : Promise.resolve([]); }
    else { // c:rif / c:rosh — the nosei keilim of the Rif or the Rosh: only the pieces linked to the Rif / Rosh pieces of this amud
      var par = (all || []).filter(function (x) { return x.k === e.md.slice(2); })[0];
      var pr = par ? LK.filter(function (l) { return l.i === par.ts[0][0]; }).map(function (l) { return l.r; }) : [];
      var dr = LK.filter(function (l) { return l.i === e.ts[0][0]; }).map(function (l) { return l.r; });
      if (!pr.length) P = dr.length ? textOfRefs(dr, false).then(function (x) { return [x.items.length ? { sub: '', items: x.items, src: x.src } : null]; }) : Promise.resolve([]);
      else { var want = segsOf(pr), secs = {}; Object.keys(want).forEach(function (s) { secs[s.replace(/:\d+$/, '')] = 1; });
        P = Promise.all(Object.keys(secs).map(linksOf)).then(function (Ls) {
          var cr = LK.filter(function (l) { return l.i === e.ts[0][0]; }).map(function (l) { return l.r; }); Ls.forEach(function (L) { L.forEach(function (l) { if (l.index_title === e.ts[0][0] && Object.keys(segsOf([l.anchorRef])).some(function (s) { return want[s]; }) && cr.indexOf(l.ref) < 0) cr.push(l.ref); }); });
          return cr.length ? textOfRefs(cr, false).then(function (x) { return [x.items.length ? { sub: e.md === 'c:rif' ? 'אויפן רי״ף' : 'אויפן רא״ש', items: x.items, src: x.src } : null]; }) : [];
        }); }
    }
    P = P.then(function (r) { return (r || []).filter(Boolean); }, function () { return []; });
    D._mf[e.k] = P; return P;
  }
  function onPage(D) { // the margins of the printed page, for the clear view (the Vilna page already shows them in place)
    var ln = function (L) { return L.map(function (x) { return '<span class="ln">' + esc(x.he) + '</span>'; }).join(''); }, o = [];
    if (D.em && D.em.length) o.push({ k: 'em', h: 'עין משפט נר מצוה', html: D.em.map(function (x) { return '<span class="ln"><b>' + x.lt + '</b> ' + x.src.map(esc).join(' · ') + '</span>'; }).join(''), sq: 1 });
    if (D.ms && D.ms.length) o.push({ k: 'ms', h: 'מסורת הש״ס', html: ln(D.ms), sq: 1 });
    if (D.toh && D.toh.length) o.push({ k: 'toh', h: 'תורה אור', html: ln(D.toh), sq: 1 });
    if (D.rc && D.rc.length) o.push({ k: 'rc', h: 'רבינו חננאל', html: D.rc.map(function (x) { return '<p>' + x + '</p>'; }).join('') });
    if (D.gh && D.gh.length) o.push({ k: 'gh', h: 'גליון הש״ס', html: D.gh.map(function (x) { return '<p>' + x + '</p>'; }).join('') });
    return o;
  }
  // v255 (the user 10:54 PM "make all the mefarshim and all the things also have the taytsh"): a טייטש button on every mefaresh panel — the machine Yiddish taytsh
  // under each piece, made by the box with the same taytsh program as the Gemara, on the first open only, then kept on the app's server (/api/yt/ask + /api/yt).
  function ytPage(D, clr) { // רש״י / רשב״ם, תוספות, and on the Vilna view also the margins (רבינו חננאל, גליון הש״ס, רבינו גרשום, תוספות ישנים, רבינו נסים גאון, ר״ן) — as chips WITH taytsh
    var o = [], P = function (k, tk, h, L) { if (L && L.length) o.push({ k: k, tk: tk, h: h, html: L.map(function (x) { return '<p>' + x + '</p>'; }).join(''), yt: 1 }); };
    P('yra', D.raName === 'רש״י' ? 'ra' : 'rsbm', D.raName, D.ra); P('yto', 'to', 'תוספות', D.to);
    if (!clr) { P('yrc', 'rc', 'רבינו חננאל', D.rc); P('ygh', 'gh', 'גליון הש״ס', D.gh); var EX = D.ex || {}, nm = { rg: 'רבינו גרשום', ty: 'תוספות ישנים', rng: 'רבינו נסים גאון', rann: 'ר״ן' };
      Object.keys(nm).forEach(function (k) { P('y' + k, k, nm[k], EX[k]); }); }
    return o;
  }
  function ytBtn(tk) { return '<button class="tzm-yb" data-tk="' + tk + '">אידיש טייטש</button>'; }
  function ytOn(btn, D, onSize, auto) {
    var pn = btn.closest('.tzm-pn'); if (!pn) return; var tk = btn.getAttribute('data-tk');
    if (pn._yt && !auto) { pn._yt = 0; btn.classList.remove('on'); pn.querySelectorAll('.yt-u,.yt-st').forEach(function (x) { x.remove(); }); try { localStorage.setItem('kh_tzyt', ''); } catch (e) {} if (onSize) onSize(); return; }
    if (pn._yt) return; var my = pn._yt = Date.now(); btn.classList.add('on'); if (!auto) try { localStorage.setItem('kh_tzyt', '1'); } catch (e) {}
    var ps = [].slice.call(pn.querySelectorAll('.tzm-tx p')), src = ps.map(function (p) { return (p.textContent || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var key = 'mf.' + tk + '.' + D.m.replace(/ /g, '_') + '.' + D.daf + D.amud, t0 = Date.now(), asked = 0;
    var stEl = document.createElement('div'); stEl.className = 'yt-st'; btn.parentNode.insertBefore(stEl, btn.nextSibling);
    function alive() { return pn._yt === my && pn.isConnected; }
    function say(h) { stEl.innerHTML = h; if (onSize) onSize(); }
    function draw(j) {
      var by = {}; (j.segs || []).forEach(function (s) { if (s) (by[s.it] = by[s.it] || []).push(s); });
      ps.forEach(function (p, i) { var L = by[i]; if (!L) return; var d = document.createElement('div'); d.className = 'yt-u';
        d.innerHTML = L.map(function (y) { return (y.tt && y.tt.length ? '<div class="yt-yi">' + y.tt.map(function (q) { return '<span class="w"><b>' + esc(q[0]) + '</b> ' + esc(q[1]) + '</span>'; }).join(y && y.w > 1 ? ' ' : ' · ') /*v2tt*/ + '</div>' : '') + (y.p ? '<div class="yt-pt">' + esc(y.p) + '</div>' : ''); }).join('');
        p.parentNode.insertBefore(d, p.nextSibling); });
      say('<span class="yt-nt">🤖 געטייטשט מיט קאמפיוטער — נישט קיין הסכמה.</span>');
    }
    function got(j) {
      if (!alive()) return;
      if (j && j.st === 'done' && j.segs) { draw(j); return; }
      if (j && j.st === 'err') { say('דער טייטש איז נאך נישט גרייט. פרובירט שפעטער.'); return; }
      if (j && j.st === 'need') { ask(); return; }
      say(j && j.st === 'sleep' ? '⏳ מ׳גרייט צו דעם טייטש… עס קען נעמען א שטיקל צייט; עס קומט אליין אריין.' : '⏳ מ׳גרייט צו דעם טייטש… עס קומט באלד אליין אריין.');
      var dt = Date.now() - t0; setTimeout(poll, j && j.st === 'sleep' ? 30000 : (dt < 300000 ? 4000 : 20000));
    }
    function fail() { if (!alive()) return; say('דער טייטש איז נאך נישט גרייט. פרובירט שפעטער.'); }
    function ask() { asked++; if (asked > 4) { fail(); return; } fetch('https://shtetele-ask.sechel-ai.workers.dev/yt', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: key, src: src }) }).then(function (r) { return r.json(); }).then(got, fail); }
    function poll() { if (!alive()) return; fetch('/yt/' + encodeURIComponent(key) + '.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : { st: 'need' }; }).then(got, fail); }
    if (!src.length) { say('נישטא קיין טעקסט.'); return; } say('⏳ …'); poll();
  }
  function ytAuto(op, D, onSize, force) { var b = op.querySelector('.tzm-yb'); if (!b) return; var on = force; try { on = on || localStorage.getItem('kh_tzyt') === '1'; } catch (e) {} if (on) ytOn(b, D, onSize, true); }
  function chips(el, D, clr, onSize) {
    if (!el || !D) return; var all = mfFor(D.m).filter(function (e) { return clr || e.g !== 'pg'; }), st = {}, pg = clr ? onPage(D) : [], yp = ytPage(D, clr), seq = (el._seq = (el._seq || 0) + 1);
    var rem = ''; try { rem = localStorage.getItem('kh_tzmf') || ''; } catch (er) {}
    var html = '<div class="tzm-t">מפרשים אויף דעם עמוד</div>';
    GRP.forEach(function (g) {
      var a = g[0] === 'yt' ? yp : pg.filter(function () { return g[0] === 'pg'; }), b = all.filter(function (e) { return e.g === g[0]; }); if (!a.length && !b.length) return;
      html += '<div class="tzm-g" data-g="' + g[0] + '"' + (a.length ? '' : ' hidden') + '><div class="tzm-gh">' + g[1] + '</div><div class="tzm-cs">' +
        a.map(function (x) { return '<button class="tzm-c" data-mf="' + x.k + '">' + x.h + '</button>'; }).join('') +
        b.map(function (e) { return '<button class="tzm-c" data-mf="' + e.k + '" hidden>' + e.h + '</button>'; }).join('') + '</div><div class="tzm-op"></div></div>';
    });
    html += '<div class="tzm-wt">מען זוכט די מפרשים…</div>';
    el.innerHTML = html; el.hidden = false;
    var byK = {}; pg.concat(yp).forEach(function (x) { byK[x.k] = { pg: x }; }); all.forEach(function (e) { byK[e.k] = { e: e }; });
    function panel(k, r) {
      var x = byK[k]; if (!x) return '';
      if (x.pg) return '<div class="tzm-pn"><div class="tzm-ph">' + x.pg.h + '</div>' + (x.pg.sq ? '' : ytBtn(x.pg.tk || x.pg.k)) + '<div class="tzm-tx' + (x.pg.sq ? ' sq' : '') + '">' + x.pg.html + '</div></div>';
      var e = x.e, sq = e.k === 'rif' || e.k === 'rosh' || e.k === 'mrd' || e.k === 'emf';
      return '<div class="tzm-pn"><div class="tzm-ph">' + e.h + '</div>' + ytBtn(e.k) + r.map(function (p) {
        return (p.sub ? '<div class="tzm-sub">' + p.sub + '</div>' : '') + '<div class="tzm-tx' + (sq ? ' sq' : '') + '">' + p.items.map(function (y) { return '<p>' + y + '</p>'; }).join('') + '</div>' +
          (p.src ? '<div class="tzm-src">' + esc(p.src) + '</div>' : '');
      }).join('') + '</div>';
    }
    function openK(k, keep) {
      el.querySelectorAll('.tzm-c.on').forEach(function (c) { c.classList.remove('on'); }); el.querySelectorAll('.tzm-op').forEach(function (o) { o.innerHTML = ''; });
      if (!k) { if (!keep) try { localStorage.setItem('kh_tzmf', ''); } catch (er) {} if (onSize) onSize(); return; }
      var c = el.querySelector('.tzm-c[data-mf="' + k + '"]'); if (!c) return; c.classList.add('on');
      var op = c.closest('.tzm-g').querySelector('.tzm-op'), x = byK[k];
      if (!keep) try { localStorage.setItem('kh_tzmf', k); } catch (er) {}
      if (x.pg) { op.innerHTML = panel(k); if (onSize) onSize(); ytAuto(op, D, onSize, x.pg.yt); return; }
      op.innerHTML = '<div class="tzm-pn"><div class="tzm-wt">מען לאדט…</div></div>';
      probe(D, x.e, all).then(function (r) { if (el._seq !== seq || !c.classList.contains('on')) return; op.innerHTML = r.length ? panel(k, r) : '<div class="tzm-pn"><div class="tzm-wt">אויף דעם עמוד איז נישטא.</div></div>'; if (onSize) onSize(); if (r.length) ytAuto(op, D, onSize); });
    }
    el.onclick = function (ev) { var yb = ev.target.closest('.tzm-yb'); if (yb) { ytOn(yb, D, onSize); return; } var c = ev.target.closest('.tzm-c'); if (!c) return; var k = c.getAttribute('data-mf'); openK(c.classList.contains('on') ? '' : k); };
    if (rem && byK[rem] && byK[rem].pg) openK(rem, true);
    // probe in the background, three at a time; a chip appears when its sefer has something on this amud
    var q = all.slice(), run = 0, left = q.length;
    function done() { if (--left <= 0 && el._seq === seq) { var w = el.querySelector('.tzm-wt'); if (w) w.remove(); if (!el.querySelector('.tzm-c:not([hidden])')) el.hidden = true; } }
    function next() {
      if (el._seq !== seq || !el.isConnected) return; var e = q.shift(); if (!e) return; run++;
      probe(D, e, all).then(function (r) {
        run--; if (el._seq !== seq) return;
        if (r.length) { var c = el.querySelector('.tzm-c[data-mf="' + e.k + '"]'); if (c) { c.hidden = false; c.closest('.tzm-g').hidden = false; if (e.k === rem) openK(rem, true); } }
        done(); next();
      });
    }
    if (!left) done();
    setTimeout(function () { for (var n = 0; n < 3; n++) next(); }, 300);
  }
  function scrollRoot(el) {
    for (var n = el && el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      var s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return null;
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = new Promise(function (r) { setTimeout(r, 2500); });
    return Promise.race([Promise.all([document.fonts.load("560 16px 'TZ-g'", 'אבג'), document.fonts.load("800 16px 'TZ-g'", 'אבג'), document.fonts.load("420 12px 'TZ-r'", 'אבג')]), t]).catch(function () {});
  }
  // ---- the page on the screen: fits the width, pinch / double tap / − + to zoom, one finger scrolls at 100% and moves the page when zoomed ----
  function inline(box, m, daf, amud, opt) {
    opt = opt || {}; if (!box) return null; css();
    amud = amud === 'b' ? 'b' : 'a'; daf = parseInt(daf, 10);
    box.innerHTML = '<div class="tzd"><div class="tzd-bar"><button class="tzd-b" data-i="out" aria-label="קלענער">−</button><span class="tzd-z">100%</span><button class="tzd-b" data-i="in" aria-label="גרעסער">+</button><span class="tzd-sp"></span>' +
      '<button class="tzd-b w sc" data-i="scan" aria-label="דער געדרוקטער בלאט">📷 בלאט</button>' /* v275s scan */ + '<button class="tzd-b w vl" data-i="vl"></button>' + (opt.noFull ? '' : '<button class="tzd-b w" data-i="full">⛶ גרויס</button>') + '</div>' +
      '<div class="tzd-st"><div class="tzd-msg">מען לאדט דעם בלאט…</div><div class="tzd-pg" style="visibility:hidden"></div></div><div class="tzm" hidden></div>' +
      '<div class="tzd-hint">צוויי פינגער אדער צוויי מאל דריקן — גרעסער</div><div class="tzd-src">גמרא, רש״י, תוספות און די מפרשים: ספריא (Sefaria), ווילנער ש״ס</div></div>';
    var stage = box.querySelector('.tzd-st'), pg = box.querySelector('.tzd-pg'), msg = box.querySelector('.tzd-msg'), zl = box.querySelector('.tzd-z');
    // on a narrow phone the page may use the screen's side padding too (never past the screen edge: no sideways scroll)
    if (!opt.noFull) try { var bb = box.getBoundingClientRect(), vw = document.documentElement.clientWidth, gl = Math.min(26, Math.max(0, bb.left - 4)), gr = Math.min(26, Math.max(0, vw - bb.right - 4));
      if (vw < 480 && (gl || gr)) { var tz = box.querySelector('.tzd'); tz.style.maxWidth = 'none'; tz.style.marginLeft = -gl + 'px'; tz.style.marginRight = -gr + 'px'; } } catch (e) {}
    var S = 1, X = 0, Y = 0, base = 1, natW = DW + 24, natH = 900, ok = false, DD = null, clr = false, lw = 0, PK = opt.noFull ? 'kh_tzvf' : 'kh_tzv2', fr = false, S0 = 1, PP = PDESK; // v254: Vilna is the default (new key kh_tzv2)
    function W() { return stage.clientWidth || 300; }
    function lay() { // v248: a phone gets the clear daf at reading size; a wide screen (CLR_MAX px and over) the Vilna page
      var w = W(), pref = ''; try { pref = localStorage.getItem(PK) || ''; } catch (e) {}
      lw = w; clr = pref ? pref === 'c' : false; // v254: the Vilna page by default, the clear stacked view one tap away (remembered)
      var ph = !clr && w < CLR_MAX; PP = ph ? (window.TZ_PH === 'b' ? pphB(w) : PPHA) : PDESK; fr = ph && window.TZ_PH !== 'b'; stage.classList.toggle('fr', fr);
      var hn = box.querySelector('.tzd-hint'); if (hn) hn.textContent = fr ? 'מיט איין פינגער רוקן דעם בלאט · דער קליינער בלאט אין ווינקל ווייזט וואו איר האלט — דריקט דארט צו שפרינגען · צוויי מאל דריקן — דער גאנצער בלאט' : 'צוויי פינגער אדער צוויי מאל דריקן — גרעסער'; stage.classList.toggle('clr', clr);
      var vb = box.querySelector('.tzd-bar .vl'); if (vb) vb.textContent = clr ? '📜 ווילנע' : '🔍 קלאר';
      pg.style.width = ''; if (clr) { res.info = layoutClear(pg, DD, w, opt.clearV); } else if (tlOn(box, DD)) { res.info = window.TzLine.render(pg, DD, box._tl, tlMarg(DD, PP)); } else { /* v276l */ pg.className = 'tzd-pg' + (PP !== PDESK ? ' ph' : ''); res.info = layoutP(pg, DD, PP); }
      natH = pg.offsetHeight; natW = pg.offsetWidth + (clr ? 24 : 0); if (clr) natW = w;
      chips(box.querySelector('.tzm'), DD, clr); tlBar(box, clr, function () { lay(); fit(); }, DD); // v276l
      mmBuild();
    }
    var mm = null, mmK = 0; // v268: a small picture of the whole page in the corner — the Oz Vehadar page at a glance, a red frame shows where you are; tap it to go there
    function mmBuild() {
      if (mm && mm.parentNode) mm.parentNode.removeChild(mm); mm = null;
      if (!fr || window.TZ_MM === 0) return;
      var nw = pg.offsetWidth || 1, nh = pg.offsetHeight || 1; mmK = Math.min((W() < 360 ? 54 : 66) / nw, Math.max(118, FH() * 0.25) / nh); var mw = Math.round(nw * mmK);
      mm = document.createElement('div'); mm.className = 'tzd-mm'; mm.style.width = mw + 'px'; mm.style.height = Math.ceil(nh * mmK) + 'px';
      mm.innerHTML = '<div class="mmi"></div><div class="mmv"></div>';
      var c = pg.cloneNode(true); c.style.transform = 'none'; c.style.visibility = 'visible'; c.removeAttribute('id');
      var mi = mm.querySelector('.mmi'); mi.style.transform = 'scale(' + mmK + ')'; mi.appendChild(c); stage.appendChild(mm);
      mm.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault(); var b = mm.getBoundingClientRect(), k = base * S;
        var px = (e.clientX - b.left) / mmK, py = (e.clientY - b.top) / mmK; X = W() / 2 - px * k; Y = stage.clientHeight / 2 - py * k; apply();
      });
    }
    function mmUp() {
      if (!mm) return; var v = mm.querySelector('.mmv'), k = base * S, h = stage.clientHeight;
      v.style.left = (-X / k * mmK) + 'px'; v.style.top = (-Y / k * mmK) + 'px'; v.style.width = (W() / k * mmK) + 'px'; v.style.height = (h / k * mmK) + 'px';
      var full = natW * k <= W() + 2 && natH * k <= h + 2; mm.style.display = full ? 'none' : ''; // v273: also shown while the page is taller than its frame (zoomed out to 40%)
    }
    function FH() { var bh = 48; try { bh = Math.max(30, Math.min(220, stage.getBoundingClientRect().top - box.querySelector('.tzd-bar').getBoundingClientRect().top + 6)); } catch (e) {} return Math.max(320, (window.innerHeight || 640) - hdrB() - bh - 6); } // v254: the frame the phone Vilna page moves in — v274: the whole screen under the app's top bar and the zoom buttons
    function fit() { base = W() / natW; S = 1; X = 0; Y = 0; S0 = 1; if (fr) { S0 = Math.min(6, Math.max(1, 1 / base)); S = S0; X = W() - natW * base * S; }
      stage.style.height = Math.ceil(fr ? Math.min(natH * base * S, FH()) : natH * base) + 'px'; apply();
      if (fr) try { var bd = pg.querySelector('.tzd-bd').getBoundingClientRect(), pr = pg.getBoundingClientRect(), k = base * S; X = W() / 2 - ((bd.left + bd.right) / 2 - pr.left) / k * k; apply(); } catch (e) {} } // opens on the Gemara, Rashi and Tosafos on both sides
    function clamp() { var w = W(), h = stage.clientHeight, iw = natW * base * S, ih = natH * base * S; X = iw <= w ? (w - iw) / 2 : Math.min(0, Math.max(w - iw, X)); Y = ih <= h ? 0 : Math.min(0, Math.max(h - ih, Y)); }
    function apply() { if (fr) stage.style.height = Math.ceil(Math.min(natH * base * S, FH())) + 'px'; clamp(); pg.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + (base * S) + ')'; zl.textContent = Math.round(S * base * 100) + '%'; mmUp(); }
    function zfit() { return Math.min(1, FH() / Math.max(1, natH * base)); } // v274 (the user 9:17 AM Nov 9: "when I zoom out to 40 I should be able to see the whole blatt"): the zoom at which the WHOLE amud fits the frame
    function zmin() { return fr && !clr ? Math.min(1, 0.4 / base, zfit()) : 1; } // v273 (the user 7:20 AM Nov 9 "zoom out till 40"): the phone page zooms out to 40% — v274: lower only when that is what it takes to show the whole page
    function hdrB() { try { var fs = box.closest('.tzd-fs'), h = fs ? fs.querySelector('.tzd-top') : document.querySelector('header.top'); if (!h || (!fs && getComputedStyle(h).position === 'static')) return 0; return Math.max(0, Math.min(140, h.getBoundingClientRect().height + (fs ? 0 : 6))); } catch (e) { return 60; } }
    function wholeV() { try { var bar = box.querySelector('.tzd-bar').getBoundingClientRect(), fs = box.closest('.tzd-fs'), top = fs ? hdrB() + fs.getBoundingClientRect().top : hdrB(), d = bar.top - top - 2; if (Math.abs(d) > 2) { var sr = scrollRoot(box); if (sr) sr.scrollTop += d; else window.scrollBy(0, d); } } catch (e) {} } // v274: the frame and its buttons fully on the screen
    function zoomAt(ns, cx, cy) { ns = Math.max(zmin(), Math.min(6, ns)); var k = ns / S; X = cx - (cx - X) * k; Y = cy - (cy - Y) * k; S = ns; apply(); }
    function tapMk(e) { // v274: tap a mark in the Gemara → its note on the side lights up and the page moves to it; tap a note → back to its mark; tap a side title → that sefer opens below
      try {
        if (S * base < 0.34) return false; var t = null, es = document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [document.elementFromPoint(e.clientX, e.clientY)];
        for (var ei = 0; ei < es.length && !t; ei++) if (es[ei] && pg.contains(es[ei])) t = es[ei].closest('sup.sk,.sn,sup.em,sup.ms,.sdm,.tzd-m .h[data-mf],.tzd-bt .h[data-mf]'); if (!t) return false;
        var mf = t.getAttribute('data-mf'), go = null, also = null;
        if (mf) { var c = box.querySelector('.tzm-c[data-mf="' + mf + '"]'); if (!c) return false; c.hidden = false; var gq = c.closest('.tzm-g'); if (gq) gq.hidden = false; if (!c.classList.contains('on')) c.click(); setTimeout(function () { try { c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (er) {} }, 60); return true; }
        var n = t.getAttribute('data-n'), lt = (t.textContent || '').replace(/[()\s]/g, '');
        if (t.matches('sup.sk')) go = pg.querySelector('.sn[data-n="' + n + '"]');
        else if (t.matches('.sn[data-n]')) go = pg.querySelector('sup.sk[data-n="' + n + '"]');
        else if (t.matches('.sn[data-em]')) go = [].filter.call(pg.querySelectorAll('.tzd-g sup.em,.tzl .lg sup.em'), function (s) { return s.textContent.trim() === t.getAttribute('data-em'); })[0];
        else if (t.matches('sup.em')) { go = [].filter.call(pg.querySelectorAll('.bx.em .ln'), function (s) { var b = s.querySelector('.lt'); return b && b.textContent.trim() === lt; })[0]; also = [].filter.call(pg.querySelectorAll('.sn[data-em]'), function (s) { return s.getAttribute('data-em') === lt; }); }
        else if (t.matches('sup.ms')) { var l1 = lt.charAt(0); go = [].filter.call(pg.querySelectorAll('.bx.ms .ln'), function (s) { var b = s.querySelector('.ml'); return b && b.textContent.replace(/[)\s]/g, '') === l1; })[0]; }
        if (!go) return false;
        [t, go].concat(also || []).forEach(function (x) { x.classList.add('sdhl'); setTimeout(function () { x.classList.remove('sdhl'); }, 1800); });
        var pr = pg.getBoundingClientRect(), gr = go.getBoundingClientRect();
        if (fr) { X = W() / 2 - ((gr.left + gr.right) / 2 - pr.left); Y = stage.clientHeight / 3 - (gr.top - pr.top); apply(); } else go.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return true;
      } catch (er) { return false; }
    }
    var res = { el: box, zoom: function (z) { zoomAt(z, W() / 2, 0); }, get scale() { return S; }, info: null };
    Promise.all([load(m, daf, amud).then(function (D) { return extras(D).then(function () { return D; }); }), fontsReady(), tlGet(m, daf, amud)]).then(function (r) { // v276l + the printed lines
      if (!box.isConnected && !opt.detached) return;
      DD = r[0]; box._tl = r[2] || null; lay(); ok = true; msg.style.display = 'none'; pg.style.visibility = 'visible'; fit();
      if (opt.onReady) try { opt.onReady(res); } catch (e) {}
    }, function () { msg.innerHTML = 'דער בלאט איז יעצט נישט צו באקומען.<br>פרובירט נאכאמאל שפעטער.<br><button class="tzd-b w" data-i="retry" style="margin-top:10px">🔄 נאכאמאל</button>'; });
    var pts = {}, g = null, lastTap = 0;
    function list() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function rel(e) { var b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, cy: e.clientY }; }
    stage.addEventListener('pointerdown', function (e) {
      try { stage.setPointerCapture && stage.setPointerCapture(e.pointerId); } catch (er) {}
      pts[e.pointerId] = rel(e); var L = list();
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, cy: L[0].cy, cy0: L[0].cy, X0: X, Y0: Y, t0: Date.now(), moved: 0, sr: scrollRoot(box) };
      else if (L.length === 2) { var dx = L[0].x - L[1].x, dy = L[0].y - L[1].y; g = { t: 'pinch', d0: Math.hypot(dx, dy) || 1, S0: S, cx: (L[0].x + L[1].x) / 2, cy: (L[0].y + L[1].y) / 2, X0: X, Y0: Y }; }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g) return; var p = rel(e); pts[e.pointerId] = p; var L = list();
      if (g.t === 'pinch' && L.length >= 2) {
        var dx = L[0].x - L[1].x, dy = L[0].y - L[1].y, ns = Math.max(zmin(), Math.min(6, g.S0 * Math.hypot(dx, dy) / g.d0)), cx = (L[0].x + L[1].x) / 2, cy = (L[0].y + L[1].y) / 2, k = ns / g.S0;
        S = ns; X = cx - (g.cx - g.X0) * k; Y = cy - (g.cy - g.Y0) * k; apply();
      } else if (g.t === 'pan' && L.length === 1) {
        var mx = L[0].x - g.x0, my = L[0].y - g.y0; g.moved = Math.max(g.moved, Math.abs(mx) + Math.abs(my));
        if (S > 1.01 || (fr && natH * base * S > stage.clientHeight + 2)) { var wy = g.Y0 + (p.cy - g.cy0); X = g.X0 + mx; Y = wy; apply(); var ov = wy - Y, dv = ov - (g.ov || 0); g.ov = ov; // v254: past the page's end the app scrolls on
          if (fr && Math.abs(dv) > 0.5) { if (g.sr) g.sr.scrollTop -= dv; else window.scrollBy(0, -dv); } }
        else { var dyv = p.cy - g.cy; g.cy = p.cy; if (dyv) { if (g.sr) g.sr.scrollTop -= dyv; else window.scrollBy(0, -dyv); } }
      }
    });
    function up(e) {
      if (!pts[e.pointerId]) return; delete pts[e.pointerId]; var L = list();
      if (g && g.t === 'pan' && L.length === 0) {
        var dt = Date.now() - g.t0;
        if (g.moved < 10 && dt < 320 && tapMk(e)) lastTap = 0; else if (g.moved < 10 && dt < 320) { var now = Date.now(), p = rel(e); if (now - lastTap < 340) { zoomAt(fr ? (S > zfit() + 0.01 ? zfit() : S0) : (S > 1.5 ? 1 : 3), p.x, p.y); if (fr && S <= zfit() + 0.01) wholeV(); lastTap = 0; } else lastTap = now; }
      }
      if (L.length === 1) g = { t: 'pan', x0: L[0].x, y0: L[0].y, cy: L[0].cy, cy0: L[0].cy, X0: X, Y0: Y, t0: Date.now(), moved: 99, sr: scrollRoot(box) }; else if (!L.length) g = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); var p = rel(e); zoomAt(S * (e.deltaY < 0 ? 1.12 : 0.89), p.x, p.y); }, { passive: false });
    function rs() { if (!box.isConnected) { window.removeEventListener('resize', rs); return; } if (ok) { if (Math.abs(W() - lw) > 2) lay(); fit(); } }
    window.addEventListener('resize', rs);
    box.querySelector('.tzd').addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return; var k = b.getAttribute('data-i'), w = W(), h = stage.clientHeight;
      var r = stage.getBoundingClientRect(), vy = Math.max(0, Math.min(h, (Math.min(window.innerHeight, r.bottom) + Math.max(0, r.top)) / 2 - r.top));
      if (k === 'in') zoomAt(S * 1.5, w / 2, vy); else if (k === 'out') { var zf = fr && !clr ? zfit() : 0, ns2 = S / 1.5, lim = Math.max(zf, Math.min(1, 0.4 / base)); zoomAt(zf && S > zf + 0.01 && ns2 < lim - 0.001 ? zf : ns2, w / 2, vy); if (zf && S <= zf + 0.01) wholeV(); } // v274: under 40% − goes straight to the whole page
      else if (k === 'full') open(m, daf, amud, opt.full || {});
      else if (k === 'retry') inline(box, m, daf, amud, opt);
      else if (k === 'scan') scanOpen(m, daf, amud); // v275s: 📷 the printed Vilna page of this amud
      else if (k === 'vl' && ok) { try { localStorage.setItem(PK, clr ? 'v' : 'c'); } catch (e) {} lay(); fit(); }
      else if (k === 'mx') { var x = b.parentNode; x.classList.toggle('op'); var s0 = S, x0 = X, y0 = Y; natH = pg.offsetHeight; base = 1; stage.style.height = Math.ceil(natH) + 'px'; S = s0; X = x0; Y = y0; apply(); }
    });
    return res;
  }
  // ---- ⛶ גרויס: the same typed page over the whole screen, with amud forward / back; the phone's Back closes it ----
  // v275s (the user 9:17 AM Nov 9 "see the whole blatt … the same lines like Oz Vehadar"): 📷 the real printed Vilna page (Sefaria's scan), whole page on open — site/tzscan.js, loaded only when asked
  function scanOpen(m, daf, amud) { if (window.TzScan) return window.TzScan.open(m, daf, amud); var s = document.createElement('script'); s.src = '/tzscan.js?s=1'; s.onload = function () { if (window.TzScan) window.TzScan.open(m, daf, amud); }; document.head.appendChild(s); }
  // v276l (the user 9:17 AM Nov 9 \"the lines must be the same lines like Oz Vehadar, Rashi in the same place\"): the page with the printed Vilna LINES (site/tzline.js + /api/tzl) — the default look when the lines exist; else the page as before
  function tlGet(m, daf, amud) { if (window.TZ_TL === 0) return Promise.resolve(null);
    var p = window.TzLine ? Promise.resolve() : new Promise(function (ok) { var s = document.createElement('script'); s.src = '/tzline.js?l=5'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
    return p.then(function () { return window.TzLine ? window.TzLine.get(m, daf, amud === 'b' ? 'b' : 'a') : null; }).catch(function () { return null; }); }
  function tlMarg(D, P) { // v276m: the side pieces of the Vilna / Oz Vehadar page (the same pieces and words as layoutP) for the same-lines page
    if (window.TZ_OV === 0) return null;
    var ovB = function (h, body, c) { return '<div class="bx' + (c ? ' ' + c : '') + '"><span class="h">' + h + '</span><div class="bb">' + body + '</div></div>'; };
    var ovX = function (h, L) { return L && L.length ? ovB(h, '<span class="r">' + L.join(' ') + '</span>') : ''; }, EX = D.ex || {}, sdOn = !!(D.sd && window.TZ_SD !== 0);
    var miH = (D.ms && D.ms.length ? ovB('מסורת הש״ס', D.ms.map(function (x) { return '<span class="ln"><b class="ml">' + (x.lt || '') + ')</b> ' + esc(x.he) + '</span>'; }).join(''), 'ms') : '') +
      (D.toh && D.toh.filter(function (x) { return !x.wide; }).length ? ovB('תורה אור השלם', D.toh.filter(function (x) { return !x.wide; }).map(function (x) { return '<span class="ln' + (x.tn && D.sd ? ' sn" data-n="' + x.tn : '') + '">' + (x.tl && D.sd ? '<b class="ml">' + x.tl + '</b> ' : '') + (x.tx ? '<span class="ps">' + esc(x.tx) + '</span> ' : '') + '<b class="rf">(' + esc(x.he) + ')</b></span>'; }).join(''), 'to') : '');
    var emH = D.em && D.em.length ? ovB('עין משפט<br>נר מצוה', D.em.map(function (x) { return '<span class="ln"><b class="lt">' + x.lt + '</b> ' + x.src.map(esc).join(', ') + '</span>'; }).join(''), 'em') : '';
    var rcH = ovX('רבינו חננאל', D.rc) + ovX('רבינו גרשום', EX.rg);
    var ghH = (D.sd && D.sd.gh && window.TZ_SD !== 0 ? '' : ovX('גליון הש״ס', D.gh)) + ovX('תוספות ישנים', EX.ty) + ovX('רבינו נסים גאון', EX.rng) + ovX('ר״ן', EX.rann);
    var I = miH + (sdOn ? D.sd.I : ''), O = emH + rcH + (sdOn ? D.sd.O : '');
    if (!P.side) return { I: '', O: '', bot: emH + I + rcH + ghH + (sdOn ? D.sd.O : ''), MI: 0, MO: 0, MG: 0, FM: P.FM, ph: P !== PDESK };
    return { I: I, O: O, bot: ghH, MI: P.MI, MO: P.MO, MG: P.MG, FM: P.FM, ph: P !== PDESK };
  }
  function tlOk(box, D) { var L = box._tl; return !!(L && window.TzLine && D && (L.r.length || !(D.ra || []).length) && (L.t.length || !(D.to || []).length)); } // only when the lines have every column the page has
  function tlOn(box, D) { var p = ''; try { p = localStorage.getItem('kh_tzln') || ''; } catch (e) {} return tlOk(box, D) && p !== '0'; }
  function tlBar(box, clr, re, D) { var st = box.querySelector('.tzd-st'), b = box.querySelector('.tzd-lnb'); if (!st) return;
    if (!tlOk(box, D) || clr) { if (b) b.style.display = 'none'; return; }
    if (!b) { b = document.createElement('div'); b.className = 'tzd-lnb'; b.style.cssText = 'text-align:center;margin:5px 0 2px'; st.parentNode.insertBefore(b, st.nextSibling);
      b.addEventListener('click', function (e) { if (!e.target.closest('button')) return; try { localStorage.setItem('kh_tzln', tlOn(box, D) ? '0' : '1'); } catch (er) {} re(); }); }
    b.style.display = ''; var on = tlOn(box, D);
    b.innerHTML = '<button style="border:0;background:none;color:#6b4e1a;font-size:13.5px;text-decoration:underline;padding:4px 6px">' + (on ? '📐 שורות ווי אינעם ש״ס ✓ · ⇄ טוישן' : '📐 ווייזן די שורות ווי אינעם ש״ס') + '</button>'; }
  function open(m, daf, amud, opt) {
    opt = opt || {}; css();
    var GD = window.GemaraDaf, pos = { m: m, daf: +daf, amud: amud === 'b' ? 'b' : 'a' };
    var el = document.createElement('div'); el.className = 'tzd-fs'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="tzd-top"><button data-f="x">‹ צוריק</button><button data-f="prev" aria-label="פריערדיגער עמוד">›</button><div class="tzd-t"></div><button data-f="next" aria-label="נעקסטער עמוד">‹</button></div><div class="tzd-body"></div>';
    document.body.appendChild(el);
    var body = el.querySelector('.tzd-body'), title = el.querySelector('.tzd-t');
    var prevOv = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var pushed = false; if (opt.history !== false) try { history.pushState({ tzd: 1 }, ''); pushed = true; } catch (e) {}
    function onPop(e) { if (e && e.state && e.state.tzd) return; close(true); } // v275s: back from the 📷 page (over this one) lands on this page's own entry — stay open
    window.addEventListener('popstate', onPop);
    function show() {
      var r = GD && GD.SHAS ? GD.SHAS.filter(function (x) { return x[0] === pos.m; })[0] : null;
      title.textContent = (r ? r[1] : pos.m) + ' ' + heNum(pos.daf) + (pos.amud === 'b' ? ':' : '.');
      body.scrollTop = 0; inline(body, pos.m, pos.daf, pos.amud, { noFull: true });
      if (opt.onChange) try { opt.onChange(pos); } catch (e) {}
    }
    function go(dir) { if (!GD || !GD.step) return; var n = GD.step(pos.m, pos.daf, pos.amud, dir); if (n) { pos = { m: n.m, daf: n.daf, amud: n.amud }; show(); } }
    function close(fromPop) {
      window.removeEventListener('popstate', onPop); document.body.style.overflow = prevOv; if (el.parentNode) el.parentNode.removeChild(el);
      if (!fromPop && pushed) try { history.back(); } catch (e) {}
      if (opt.onClose) try { opt.onClose(pos); } catch (e) {}
    }
    el.querySelector('.tzd-top').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]'); if (!b) return; var k = b.getAttribute('data-f');
      if (k === 'x') close(false); else if (k === 'next') go(1); else if (k === 'prev') go(-1);
    });
    show();
    return { close: function () { close(false); }, go: function (m2, d2, a2) { pos = { m: m2, daf: +d2, amud: a2 === 'b' ? 'b' : 'a' }; show(); }, get pos() { return pos; } };
  }
  // ---- 🗣 אידיש טייטש: each piece of the Gemara in Loshon Kodesh with its Yiddish under it (machine translation made once per amud on Tab's computer, kept on the server) ----
  function taytsh(box, m, daf, amud, opt) {
    opt = opt || {}; if (!box) return; css();
    amud = amud === 'b' ? 'b' : 'a'; daf = parseInt(daf, 10);
    var ref = m + ' ' + daf + amud, key = m.replace(/ /g, '_') + '.' + daf + amud, my = (box._yt = (box._yt || 0) + 1);
    box.innerHTML = '<div class="yt"><div class="yt-note">🤖 געטייטשט מיט קאמפיוטער — נישט קיין הסכמה. דער טייטש אויף גוט אידיש, שטיקל ביי שטיקל, אונטער דער גמרא.</div><!--v2tt--><div class="yt-body"><div class="yt-wait">מען לאדט די גמרא…</div></div></div>';
    var bodyEl = box.querySelector('.yt-body');
    function alive() { return box._yt === my && box.isConnected; }
    var lkP = soft(txt(ref)).then(function (j) { var v = j && (j.versions || [])[0]; return v ? flat(v.text) : []; });
    var tries = 0, t0 = Date.now(); try { if (window.YtFast) window.YtFast.gm(m, daf, amud); } catch (e) {} /*v2tt*/
    function draw(lk, yt) {
      var out = '';
      lk.forEach(function (s, i) {
        var y = yt && yt.segs ? yt.segs[i] : null, yi = '';
        if (y) {
          if (y.tt && y.tt.length) yi += '<div class="yt-yi">' + y.tt.map(function (p) { return '<span class="w"><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + '</span>'; }).join(y && y.w > 1 ? ' ' : ' · ') /*v2tt*/ + '</div>';
          if (y.p) yi += '<div class="yt-pt">' + esc(y.p) + '</div>';
        }
        out += '<div class="yt-p"><div class="yt-lk"><span class="yt-n">' + heNum(i + 1) + '</span> ' + clean(s) + '</div>' + yi + '</div>';
      });
      return out;
    }
    function askAmud(lk) { // v382: a page with no ready file is asked from the server (it was only ever waited for)
      var src = lk.map(function (x) { return String(x).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || '.'; }), jobs = [];
      for (var o = 0; o < src.length; o += 24) jobs.push((function (off) { return fetch('https://shtetele-ask.sechel-ai.workers.dev/yt', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: key + '.' + off, src: src.slice(off, off + 24) }) }).then(function (r) { return r.json(); }).then(function (j) { return { off: off, j: j }; }); })(o));
      return Promise.all(jobs).then(function (all) { var segs = [], n = 0; all.forEach(function (x) { if (x.j && x.j.st === 'done' && x.j.segs) x.j.segs.forEach(function (g) { if (g) { segs[g.it + x.off] = g; n++; } }); }); return n ? { st: 'done', segs: segs } : { st: 'err' }; });
    }
    function poll(lk) {
      if (!alive()) return;
      fetch('/yt/' + encodeURIComponent(key) + '.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : askAmud(lk); }).then(function (j) {
        if (!alive()) return; tries++;
        if (j && j.st === 'done' && j.segs) {
          bodyEl.innerHTML = draw(lk, j);
          try { var nx = window.GemaraDaf && window.GemaraDaf.step(m, daf, amud, 1); if (nx && nx.m === m) fetch('/yt/' + encodeURIComponent(m.replace(/ /g, '_') + '.' + nx.daf + nx.amud) + '.json', { cache: 'no-store' }).catch(function () {}); } catch (e) {}
          return;
        }
        if (j && j.st === 'err') { bodyEl.innerHTML = '<div class="yt-wait">דער טייטש פון דעם עמוד איז נאך נישט גרייט. די גמרא איז אונטן.</div>' + draw(lk, null); return; }
        var sleeping = j && j.st === 'sleep';
        var wait = '<div class="yt-wait">' + (sleeping ? '⏳ מ׳גרייט צו דעם טייטש פון דעם עמוד… עס קען נעמען א שטיקל צייט; עס קומט אליין אריין.<br>די גמרא איז אונטן.' :
          '⏳ מ׳גרייט צו דעם טייטש פון דעם עמוד… עס קומט באלד אליין אריין; די גמרא איז אונטן.') + '</div>';
        bodyEl.innerHTML = wait + draw(lk, null);
        var dt = Date.now() - t0;
        setTimeout(function () { poll(lk); }, sleeping ? 30000 : (dt < 240000 ? 5000 : 20000));
      }, function () {
        if (!alive()) return; tries++;
        bodyEl.innerHTML = '<div class="yt-wait">דער טייטש איז נאך נישט גרייט. פרובירט שפעטער. די גמרא איז אונטן.</div>' + draw(lk, null);
      });
    }
    lkP.then(function (lk) {
      if (!alive()) return;
      if (!lk.length) { bodyEl.innerHTML = '<div class="yt-wait">די גמרא איז יעצט נישט צו באקומען. פרובירט שפעטער.</div>'; return; }
      bodyEl.innerHTML = draw(lk, null); poll(lk);
    });
  }
  try { css(); } catch (e) {}
  window.TypedDaf = { inline: inline, open: open, taytsh: taytsh, load: load, layout: layout, DW: DW };
})();
