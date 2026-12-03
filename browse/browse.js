/* שטעטל · browse module (v1) — music-style Home / People / Search for the boxes news · int · vid · tor.
   Contract: window.ShtetlBrowse.route(parts, ctx); renders into ctx.view; navigation by location.hash (#/b/<hub>/...). */
(function () {
  'use strict';
  var C = null;            // current ctx
  var feeds = {};          // hub -> {items, at}
  var srcCache = {};       // key -> items
  var qMem = {};           // hub -> last search text
  var reg = [];            // registry of clickable items for this render: [item, list]
  var seq = 0;
  var bulH = ''; var scnV = null; var topN = null;             // render sequence (stale async guard)
  var IMG = {};            // source key -> photo/logo (browse/img.json: TorahAnytime speaker photos, YouTube channel pictures, podcast covers, show pictures)
  var imgP = fetch('/browse/img.json?v=' + ((document.querySelector('script[src*="browse.js"]') || {}).src || '').split('v=')[1]).then(function (r) { return r.json(); }).then(function (j) { IMG = j || {}; }).catch(function () {});

  function L(y, e) { return C.L(y, e); }
  function esc(s) { return C.esc(s == null ? '' : String(s)); }
  function hue(s) { s = String(s || ''); var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 360; }
  function grad(k, a, b) { var h = hue(k); return 'linear-gradient(135deg,hsl(' + h + ',' + (a || 58) + '%,40%),hsl(' + ((h + 45) % 360) + ',62%,' + (b || 17) + '%))'; }
  function norm(s) { if (window.VS) return VS.fold(s); return String(s || '').toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/[׳'"״`.,:;!?()\-–—]/g, ' ').replace(/\s+/g, ' ').trim(); }
  var HON = /^(ר|ר׳|ר'|הרב|הגה"צ|הגה״צ|הרה"ג|הרה״ג|רבי|הר"ר|הר״ר|r|r'|rabbi|rav|reb|the)$/i;
  function initials(name) {
    var nm0 = String(name || '').replace(/\([^)]*\)/g, ' ').trim();
    if (/^[A-Za-z0-9]{2,4}$/.test(nm0)) return nm0.toUpperCase();
    var w = nm0.replace(/[()"״·|\-–—\/]/g, ' ').split(/\s+/).filter(function (x) { return x && !HON.test(x) && /[\u05D0-\u05EAA-Za-z0-9]/.test(x); });
    if (!w.length) return '•';
    var a = w[0].replace(/^[^\u05D0-\u05EAA-Za-z0-9]+/, '').charAt(0), b = w[1] ? w[1].replace(/^[^\u05D0-\u05EAA-Za-z0-9]+/, '').charAt(0) : '';
    return (a + b).toUpperCase();
  }
  function tabWord() { return { news: ['מקורות', 'Sources'], vid: ['טשענעלס', 'Channels'], tor: ['מגידי שיעורים', 'Speakers'], sip: ['דערציילער', 'People'], sim: ['מקורות', 'Sources'] }[C.hub] || ['מענטשן', 'People']; }

  /* ---------- data ---------- */
  function getFeed(force) {
    var f = feeds[C.hub];
    if (!force && f && Date.now() - f.at < 4 * 60e3) return Promise.resolve(f.items);
    var hub = C.hub;
    return Promise.all([C.feed(!!force), Promise.race([imgP, new Promise(function (r) { setTimeout(r, 1500); })])]).then(function (rr) { var items = rr[0]; items = (items || []).filter(function (i) { return i && i.T; }); feeds[hub] = { items: items, at: Date.now() }; return items; }).catch(function () { return (f && f.items) || []; });
  }
  function tileList() { try { return C.tiles() || []; } catch (e) { return []; } }
  function personImg(k) { var u = ''; try { u = C.img(k) || ''; } catch (e) {} if (!u) { try { var inf = C.srcInfo(k) || {}; if (typeof inf.img === 'string') u = inf.img; } catch (e) {} } return u || IMG[k] || ''; }
  function pName(k, tile) { if (tile) return C.lang === 'en' ? (tile.en || tile.yi) : (tile.yi || tile.en); try { return C.srcName(k) || k; } catch (e) { return k; } }
  // every person/channel/site of this box: the tiles first (in their order), then any other source that has items in the feed
  function subOf(k, name) { var full = ''; try { full = C.srcName(k) || ''; } catch (e) {} var m = /[–—|]\s*(.+)$/.exec(full); var sub = m ? m[1].trim() : ''; return sub && name.indexOf(sub) < 0 ? sub : ''; }
  var BRAND = /^(yiddish ?24|אידיש ?24|kol mevaser|קול מבשר|torahanytime)$/i;
  function split(o) {
    for (var n = 0; n < 2; n++) {
      var m = /^(.{2,40}?)\s+[–—-]\s+(.+)$/.exec(o.name || ''); if (!m) break;
      if (BRAND.test(m[1].trim())) { o.name = m[2]; if (!o.sub) o.sub = m[1]; }
      else { o.name = m[1]; o.sub = m[2]; break; }
    }
    return o;
  }
  function people(items) {
    var out = [], seen = {};
    tileList().forEach(function (t) {
      if (!t.t) return; var m = /^(src|chu):(.+)$/.exec(t.t); if (!m) return;
      if (seen[m[2]]) return; seen[m[2]] = 1;
      out.push({ k: m[2], t: t.t, name: pName(m[2], t), img: t.img || personImg(m[2]), ic: t.ic, sub: subOf(m[2], pName(m[2], t)) });
    });
    var cnt = {}, sn = {}; (items || []).forEach(function (i) { if (i.s) { cnt[i.s] = (cnt[i.s] || 0) + 1; if (i.sn && !sn[i.s]) sn[i.s] = i.sn; } });
    Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).forEach(function (k) {
      if (seen[k] || k === 'km') return; seen[k] = 1;
      var nm = pName(k); if ((!nm || nm === k) && sn[k]) nm = sn[k] + (/^tr_/.test(k) ? L(' (איבערגעזעצט)', '') : '');
      out.push({ k: k, t: 'src:' + k, name: nm, img: personImg(k), n: cnt[k] });
    });
    return out.map(split);
  }

  /* ---------- pieces ---------- */
  function R(item, list) { reg.push([item, list]); return reg.length - 1; }
  function art(i, cls) {
    var cat = ''; try { cat = C.catCard(i) || ''; } catch (e) {}
    var pic = i.im || (C.hub !== 'news' && IMG[i.s]) || '';
    var im = pic ? '<img loading="lazy" alt="" src="' + esc(pic) + '" onerror="this.remove()"' + (!i.im ? ' class="bx-sp"' : '') + '>' : '';
    var badge = '';
    try { if (C.isVid(i)) badge = '<em class="bx-bd">▶' + (i.len ? ' ' + esc(C.mmss(i.len)) : '') + '</em>'; else if (i.a) badge = '<em class="bx-bd">🎧' + (i.len ? ' ' + esc(C.mmss(i.len)) : '') + '</em>'; } catch (e) {}
    var og = !i.im && window.OGOK && window.OGOK.test && window.OGOK.test(i.u || '');
    return '<span class="bx-art ' + (cls || '') + '">' + '<span class="bx-cat' + (og ? ' th" data-og="' + esc(i.u) : '') + '">' + cat + '</span>' + im + badge + '</span>';
  }
  function meta(i) { var a = ''; try { a = C.ago(i.d); } catch (e) {} var s = ''; try { s = C.srcName(i.s); } catch (e) {} if ((!s || s === i.s) && i.sn) s = i.sn; return esc(s) + (s && a ? ' · ' : '') + esc(a); }
  function heroCard(i, list) { return '<button class="bx-hc" data-i="' + R(i, list) + '">' + art(i, 'wide') + '<b dir="auto">' + esc(i.T) + '</b><small dir="auto">' + meta(i) + '</small></button>'; }
  function smallCard(i, list) { return '<button class="bx-sc" data-i="' + R(i, list) + '">' + art(i, 'wide') + '<b dir="auto">' + esc(i.T) + '</b><small dir="auto">' + meta(i) + '</small></button>'; }
  function row(i, list) { return '<button class="bx-row" data-i="' + R(i, list) + '">' + art(i, 'thumb') + '<span class="bx-rt"><b dir="auto">' + esc(i.T) + '</b><small dir="auto">' + meta(i) + '</small></span></button>'; }
  function face(p, size) {
    var inner = p.img ? '<img loading="lazy" alt="" src="' + esc(p.img) + '" onerror="this.remove()">' : '';
    return '<span class="bx-face ' + (size || '') + '" style="background:' + grad(p.k) + '"><i>' + esc(initials(p.name)) + '</i>' + inner + '</span>';
  }
  function personBtn(p) { return '<button class="bx-pp" ' + (/^src:tr_/.test(p.t) ? 'data-h="#/b/' + C.hub + '/p/' + esc(encodeURIComponent(p.k)) + '"' : 'data-t="' + esc(p.t) + '"') + '>' + face(p) + '<b dir="auto">' + esc(p.name) + '</b>' + (p.sub ? '<small dir="auto">' + esc(p.sub) + '</small>' : '') + '</button>'; }
  function tileCard(t) {
    var name = C.lang === 'en' ? (t.en || t.yi) : (t.yi || t.en);
    var m = /^(src|chu):(.+)$/.exec(t.t || '');
    if (m) return personBtn({ k: m[2], t: t.t, name: name, img: t.img || personImg(m[2]) });
    var img = t.img ? '<img loading="lazy" alt="" src="' + esc(t.img) + '" onerror="this.remove()">' : '';
    return '<button class="bx-tile" data-t="' + esc(t.t) + '" style="background:' + grad(t.t, 60, 16) + '"><i>' + esc(t.ic || '•') + '</i>' + img + '<b dir="auto">' + esc(name) + '</b></button>';
  }
  function shelf(title, inner, more, cls) {
    return '<section class="bx-sh ' + (cls || '') + '"><div class="bx-shh"><h2 dir="auto">' + title + '</h2>' + (more ? '<button class="bx-more" data-h="' + esc(more) + '">' + L('אלע', 'All') + ' ›</button>' : '') + '</div><div class="bx-scroll">' + inner + '</div></section>';
  }
  function skel(n, cls) { var s = ''; for (var i = 0; i < n; i++) s += '<span class="bx-sk ' + (cls || '') + '"></span>'; return s; }

  /* ---------- shell ---------- */
  function shell(tab) {
    var tw = tabWord();
    var tabs = [['', L('היים', 'Home')], ['people', L(tw[0], tw[1])], ['search', L('זוכן', 'Search')]];
    var h = '<div class="bx" dir="' + (C.lang === 'yi' ? 'rtl' : 'ltr') + '"><div class="bx-ptr" aria-hidden="true">↻</div><nav class="bx-tabs">' +
      tabs.map(function (t) { return '<button class="bx-tab' + ((tab === (t[0] || 'home')) ? ' on' : '') + '" data-h="#/b/' + C.hub + (t[0] ? '/' + t[0] : '') + '">' + esc(t[1]) + '</button>'; }).join('') +
      '<button class="bx-rf" data-rf="1" aria-label="' + L('פריש', 'Refresh') + '">↻</button></nav><div class="bx-body"></div></div>';
    C.view.innerHTML = h;
    return C.view.querySelector('.bx-body');
  }

  /* ---------- home ---------- */
  function home(force) {
    var my = ++seq; reg = [];
    var body = shell('home');
    if (C.hub === 'sim' && C.simchas) { // v66 (the user 5:26): simchas are their own box — today's, organized by kind
      body.innerHTML = shelf('🎉 ' + L('שמחות היינט', "Today's simchas"), skel(3, 'small'), '');
      Promise.resolve(C.simchas(!!force)).then(function (r) {
        if (my !== seq || !r) return; reg = [];
        var h = '<div class="bx-simtop"><b>🎉 ' + esc(C.simDay(r)) + '</b><small>' + r.items.length + ' ' + L('שמחות', 'simchas') + '</small></div>';
        h += '<div class="bx-simk">' + r.groups.map(function (g) { return '<button class="bx-chip" data-h="#/simchas/' + g.k + '">' + g.ic + ' ' + esc(L(g.yi, g.en)) + ' <b>' + g.items.length + '</b></button>'; }).join('') + '</div>';
        if (!r.items.length) h += '<p class="bx-empty">' + L('היינט נאך נישטא קיין שמחות — קוקט שפעטער', 'No simchas yet today — check later') + '</p>';
        var tod = r.groups.reduce(function (a, g) { return a.concat(g.items); }, []);
        r.groups.forEach(function (g) { h += shelf(g.ic + ' ' + esc(L(g.yi, g.en)) + ' <small class="bx-n">' + g.items.length + '</small>', g.items.map(function (i) { return smallCard(i, tod); }).join(''), '#/simchas/' + g.k); });
        var seen = {}; tod.forEach(function (i) { seen[i.u] = 1; });
        var older = (r.all || []).filter(function (i) { return !seen[i.u]; });
        if (older.length) h += '<section class="bx-sh"><div class="bx-shh"><h2>' + L('פון פריערדיגע טעג', 'Earlier days') + '</h2></div><div class="bx-list" data-off="0"></div><button class="bx-mbtn" data-mo="1">' + L('ווייזט מער', 'Show more') + '</button></section>';
        body.innerHTML = h;
        if (older.length) moreRows(body, older, older);
      });
      return;
    }
    var isNews = C.hub === 'news' && C.bulletins && C.lang === 'yi';
    // v89 (the user 6:36 "more seder"): on top ONE merged list of the latest news, in our own short Yiddish (headline + 1–2 lines), one checked picture each
    var topHTML = function () {
      if (!topN || !topN.length) return '';
      var rows = topN.map(function (i, n) { var pic = i.im ? '<img loading="lazy" alt="" src="' + esc(i.im) + '" onerror="this.remove()">' : ''; return '<button class="bx-tn' + (n >= 12 ? ' bx-tnx' : '') + '" data-i="' + R(i, topN) + '"><span class="bx-tnp">' + art({ s: i.s, u: '', T: i.T, im: '' }, 'thumb') + pic + '</span><span class="bx-tnt"><b dir="rtl">' + esc(i.T) + '</b><span dir="rtl">' + esc(i.sum || '') + '</span><small dir="auto">' + meta(i) + '</small></span></button>'; }).join('');
      return '<section class="bx-sh bx-top"><div class="bx-shh"><h2>🗞️ ' + L('לעצטע נייעס', 'Latest news') + '</h2></div><div class="bx-tnl">' + rows + '</div>' + (topN.length > 12 ? '<button class="bx-mbtn bx-tnm">' + L('ווייזט מער נייעס', 'More news') + ' (' + (topN.length - 12) + ')</button>' : '') + '</section>';
    };
    var kmHead = function () { return bulH ? '<section class="bx-sh bx-km"><div class="bx-shh"><h2>🔊 ' + L('קול מבשר — נייעס בולעטין', 'Kol Mevaser bulletins') + '</h2></div>' + bulH + '</section>' : ''; };
    body.innerHTML = (isNews ? '<div class="bx-bulw">' + kmHead() + '</div><div class="bx-topw">' + topHTML() + '</div>' : '') + shelf(L('נייסטע', 'Newest'), skel(3, 'hero'), '', 'bx-hero') + shelf(L(tabWord()[0], tabWord()[1]), skel(5, 'face'), '#/b/' + C.hub + '/people');
    if (isNews && C.topNews) Promise.resolve(C.topNews(!!force)).then(function (v) { if (my !== seq || !v || !v.length) return; topN = v; var w = body.querySelector('.bx-topw'); if (w) w.innerHTML = topHTML(); var hh = body.querySelector('.bx-hero.bx-new'); if (hh) hh.remove(); });
    var scnShelf = function () { return scnV && scnV.length ? shelf('🎥 ' + L('ווידעאס פון דארט', 'Videos from the scene'), scnV.map(function (i) { return heroCard(i, scnV); }).join(''), '', 'bx-hero bx-scn') : ''; };
    if (isNews && C.sceneVids) Promise.resolve(C.sceneVids(!!force)).then(function (v) { if (my !== seq || !v) return; scnV = v; var w = body.querySelector('.bx-scnw'); if (w) w.innerHTML = scnShelf(); });
    if (isNews) Promise.resolve(C.bulletins()).then(function (x) { if (my !== seq || !x) return; bulH = x; var w = body.querySelector('.bx-bulw'); if (w) w.innerHTML = kmHead(); });
    (isNews && C.topNews ? Promise.resolve(C.topNews(!!force)).then(function (v) { if (v && v.length) topN = v; }).catch(function () {}).then(function () { return getFeed(force); }) : getFeed(force)).then(function (items) {
      if (my !== seq) return; reg = [];
      if (C.hub === 'tor' || C.hub === 'vid' || C.hub === 'int') { // v107 (the user 7:58 / 8:01 "like the music"): 🆕 row of the newest on top, then ONE box per speaker / show — tap a box = all of his, newest first
        var ppl0 = people(items);
        body.innerHTML = (items.length ? shelf('🆕 ' + L('נייע', 'New'), items.slice(0, 14).map(function (i) { return heroCard(i, items); }).join(''), '', 'bx-hero bx-new') : '<p class="bx-empty">' + L('נאך נישטא קיין זאך — דריקט ↻', 'Nothing yet — tap ↻') + '</p>') +
          (ppl0.length ? '<section class="bx-sh"><div class="bx-shh"><h2>' + esc(L(tabWord()[0], tabWord()[1])) + ' <small class="bx-n">' + ppl0.length + '</small></h2></div><div class="bx-grid bx-pbox">' + ppl0.map(personBtn).join('') + '</div></section>' : '');
        return;
      }
      var h = isNews ? '<div class="bx-bulw">' + kmHead() + '</div><div class="bx-topw">' + topHTML() + '</div>' : ''; // v104 (the user 7:47): Kol Mevaser on top, then ONE merged list, then the sources — nothing else
      var top = items.slice(0, 14);
      if (!(isNews && topN && topN.length)) h += top.length ? shelf(L('נייסטע', 'Newest'), top.map(function (i) { return heroCard(i, items); }).join(''), '', 'bx-hero bx-new') : '<p class="bx-empty">' + L('נאך נישטא קיין זאך — דריקט ↻', 'Nothing yet — tap ↻') + '</p>';
      var tl = tileList(), groups = [], g = null;
      tl.forEach(function (t) { if (t.h) { g = { h: L(t.h[0], t.h[1]), tiles: [] }; groups.push(g); } else if (t.t) { if (!g) { g = { h: L('ליסטס', 'Lists'), tiles: [] }; groups.push(g); } g.tiles.push(t); } });
      groups = groups.filter(function (x) { return x.tiles.length; });
      var ppl = people(items);
      var pplHTML = ppl.length ? shelf(L(tabWord()[0], tabWord()[1]), ppl.slice(0, 16).map(personBtn).join(''), '#/b/' + C.hub + '/people', 'bx-faces') : '';
      if (isNews && topN && topN.length) { body.innerHTML = h + pplHTML; return; } // v104: news box = Kol Mevaser + one list + the sources (no mixed shelves)
      // news: the quick boxes (all news / rebbishe / local …) come right after the newest, then the sites
      if (C.hub === 'news' && groups.length) { var f0 = groups.shift(); h += shelf(esc(f0.h), f0.tiles.map(tileCard).join(''), '', 'bx-tiles'); }
      // v66 (the user 5:11): today's simchas — their own organized section in the news box, never mixed into the news
      var simG = null; groups = groups.filter(function (x) { if (x.tiles.some(function (t) { return /^go:simchas/.test(t.t); })) { simG = x; return false; } return true; });
      if (C.hub === 'news' && simG && C.simchas && !isNews) h += '<section class="bx-sh bx-sim"><div class="bx-shh"><h2 dir="auto">🎉 ' + L('שמחות היינט', "Today's simchas") + '</h2><button class="bx-more" data-h="#/simchas">' + L('אלע', 'All') + ' ›</button></div><div class="bx-simk"></div><div class="bx-scroll">' + skel(3, 'small') + '</div></section>';
      var mine = null; try { mine = C.mine ? C.mine() : null; } catch (e) {}
      if (mine && (mine.people.length || mine.items.length)) {
        var mp = mine.people.map(function (k) { return { k: k, t: 'src:' + k, name: pName(k), img: personImg(k) }; });
        h += shelf('⭐ ' + L('מיינס', 'Mine'), mp.map(personBtn).join('') + mine.items.slice(0, 20).map(function (i) { return smallCard(i, mine.items); }).join(''), '#/mine', 'bx-mine');
      }
      h += pplHTML;
      if (C.hub === 'sip') groups = groups.filter(function (gr) { return !gr.tiles.every(function (t) { return /^(src|chu):/.test(t.t); }); });
      groups.forEach(function (gr) {
        var allPeople = gr.tiles.every(function (t) { return /^(src|chu):/.test(t.t); });
        h += shelf(esc(gr.h), gr.tiles.map(tileCard).join(''), '', allPeople ? 'bx-faces' : 'bx-tiles');
      });
      // per-person latest shelves (lazy)
      (isNews ? [] : ppl.slice(0, 4)).forEach(function (p) { h += '<section class="bx-sh bx-lazy" data-k="' + esc(p.k) + '" data-tt="' + esc(p.t) + '"><div class="bx-shh"><h2 dir="auto">' + face(p, 'xs') + esc(p.name) + '</h2><button class="bx-more" data-t="' + esc(p.t) + '">' + L('אלע', 'All') + ' ›</button></div><div class="bx-scroll">' + skel(3, 'small') + '</div></section>'; });
      // everything else, newest first, as a list
      var rest = items.slice(14);
      if (rest.length) h += '<section class="bx-sh"><div class="bx-shh"><h2>' + L('נאך נייע זאכן', 'More new') + '</h2></div><div class="bx-list" data-off="0"></div><button class="bx-mbtn" data-mo="1">' + L('ווייזט מער', 'Show more') + '</button></section>';
      body.innerHTML = h;
      if (rest.length) moreRows(body, rest, items);
      lazyShelves(body, my, force);
      var ss = body.querySelector('.bx-sim');
      if (ss) Promise.resolve(C.simchas(!!force)).then(function (r) {
        if (my !== seq || !r) return;
        var hh = ss.querySelector('h2'); if (hh) hh.textContent = '🎉 ' + L('שמחות', 'Simchas') + ' · ' + C.simDay(r) + (r.items.length ? ' (' + r.items.length + ')' : '');
        ss.querySelector('.bx-simk').innerHTML = r.groups.map(function (g) { return '<button class="bx-chip" data-h="#/simchas/' + g.k + '">' + g.ic + ' ' + esc(L(g.yi, g.en)) + ' <b>' + g.items.length + '</b></button>'; }).join('');
        var its = r.groups.reduce(function (a, g) { return a.concat(g.items); }, []);
        ss.querySelector('.bx-scroll').innerHTML = its.length ? its.slice(0, 14).map(function (i) { return smallCard(i, its); }).join('') : '<p class="bx-empty">' + L('היינט נאך נישטא קיין שמחות', 'No simchas yet today') + '</p>';
      }).catch(function () { ss.remove(); });
    });
  }
  function moreRows(body, rest, items) {
    var box = body.querySelector('.bx-list'); if (!box) return;
    var off = +box.dataset.off || 0, chunk = rest.slice(off, off + 20);
    box.insertAdjacentHTML('beforeend', chunk.map(function (i) { return row(i, items); }).join(''));
    box.dataset.off = off + chunk.length;
    var b = body.querySelector('.bx-mbtn'); if (b && off + chunk.length >= rest.length) b.remove();
    if (b) b.onclick = function () { moreRows(body, rest, items); };
  }
  function lazyShelves(body, my, force) {
    var secs = [].slice.call(body.querySelectorAll('.bx-lazy'));
    function load(sec) {
      if (sec.dataset.done) return; sec.dataset.done = 1;
      var k = sec.dataset.k;
      var p = srcCache[k] && !force ? Promise.resolve(srcCache[k]) : Promise.resolve(C.source(k, !!force)).then(function (r) { srcCache[k] = (r && r.items) || []; return srcCache[k]; }).catch(function () { return []; });
      p.then(function (its) {
        if (my !== seq) return;
        its = its.slice(0, 12);
        if (!its.length) { sec.remove(); return; }
        sec.querySelector('.bx-scroll').innerHTML = its.map(function (i) { return smallCard(i, its); }).join('');
      });
    }
    if (!('IntersectionObserver' in window)) { secs.forEach(load); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }); }, { rootMargin: '400px 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }


  /* ---------- v80: ⭐ mine tab (bottom bar) — the people he follows + liked / my-list items of this box ---------- */
  function minePage() {
    var my = ++seq; reg = [];
    var body = shell('mine');
    var m = null; try { m = C.mine ? C.mine() : null; } catch (e) {}
    m = m || { people: [], items: [] };
    var h = '';
    if (m.people.length) h += '<h3 class="bx-sub">❤️ ' + L('וועמען איך פאלאו', 'Who I follow') + '</h3><div class="bx-grid">' + m.people.map(function (k) { return personBtn({ k: k, t: 'src:' + k, name: pName(k), img: personImg(k) }); }).join('') + '</div>';
    if (m.items.length) h += '<h3 class="bx-sub">📋 ' + L('וואס איך האב ליב / מיין ליסט', 'Liked / my list') + '</h3><div class="bx-list">' + m.items.map(function (i) { return row(i, m.items); }).join('') + '</div>';
    if (!h) h = '<p class="bx-empty">' + L('נאך גארנישט. דריקט ⋮ ביי א שיעור אדער א מענטש און ❤️ / פאלאו — עס וועט זיך ווייזן דא.', 'Nothing yet. Tap ⋮ on an item or a person and ❤️ / follow — it shows up here.') + '</p>';
    if (my === seq) body.innerHTML = h;
  }

  /* ---------- people ---------- */
  function peoplePage(force) {
    var my = ++seq; reg = [];
    var body = shell('people');
    body.innerHTML = '<div class="bx-grid">' + skel(9, 'face') + '</div>';
    getFeed(force).then(function (items) {
      if (my !== seq) return;
      var ppl = people(items);
      body.innerHTML = '<p class="bx-count">' + ppl.length + ' ' + esc(L(tabWord()[0], tabWord()[1])) + '</p><div class="bx-grid">' + ppl.map(personBtn).join('') + '</div>';
    });
  }

  /* ---------- one source's own page (translated world-news sites have no archive page in the app) ---------- */
  function personPage(k) {
    var my = ++seq; reg = [];
    var body = shell('people');
    getFeed(false).then(function (items) {
      if (my !== seq) return;
      var p = people(items).filter(function (x) { return x.k === k; })[0] || { k: k, name: k };
      var mine = items.filter(function (i) { return i.s === k; });
      body.innerHTML = '<div class="bx-phead">' + face(p, 'big') + '<h1 dir="auto">' + esc(p.name) + '</h1><small>' + mine.length + ' ' + L('ארטיקלען', 'articles') + '</small></div><div class="bx-list">' + mine.map(function (i) { return row(i, mine); }).join('') + '</div>';
    });
  }

  /* ---------- search ---------- */
  function searchPage() {
    var my = ++seq; reg = [];
    var body = shell('search');
    var q0 = qMem[C.hub] || '';
    body.innerHTML = '<div class="bx-sbox"><span>🔍</span><input type="search" enterkeyhint="search" dir="auto" placeholder="' + esc(L('זוכט א נאמען אדער א נושא…', 'Search a name or topic…')) + '" value="' + esc(q0) + '"><button class="bx-sx" aria-label="x">✕</button></div><div class="bx-res"></div>';
    var inp = body.querySelector('input'), res = body.querySelector('.bx-res'), t = 0;
    var items = [], ppl = [], tiles = tileList().filter(function (x) { return x.t && !/^(src|chu):/.test(x.t); });
    function run() {
      var q = norm(inp.value); qMem[C.hub] = inp.value; reg = [];
      if (!q) { res.innerHTML = ppl.length ? '<h3 class="bx-sub">' + esc(L(tabWord()[0], tabWord()[1])) + '</h3><div class="bx-grid">' + ppl.slice(0, 12).map(personBtn).join('') + '</div>' : ''; return; }
      var words = q.split(' ');
      function hit(s) { s = norm(s); return words.every(function (w) { return s.indexOf(w) >= 0; }) || !!(window.VS && VS.alt(s, q)); }
      var P = ppl.filter(function (p) { var inf = {}; try { inf = C.srcInfo(p.k) || {}; } catch (e) {} return hit(p.name + ' ' + (p.sub || '') + ' ' + (inf.n || '') + ' ' + (inf.y || '') + ' ' + p.k); });
      var T = tiles.filter(function (x) { return hit((x.yi || '') + ' ' + (x.en || '')); });
      var I = items.filter(function (i) { var sn = ''; try { sn = C.srcName(i.s); } catch (e) {} return hit((i.T || '') + ' ' + (i.x || '') + ' ' + sn); }).slice(0, 80);
      var h = '';
      if (P.length) h += '<h3 class="bx-sub">' + esc(L(tabWord()[0], tabWord()[1])) + '</h3><div class="bx-scroll bx-faces">' + P.slice(0, 20).map(personBtn).join('') + '</div>';
      if (T.length) h += '<div class="bx-scroll bx-tiles">' + T.map(tileCard).join('') + '</div>';
      if (I.length) h += '<h3 class="bx-sub">' + esc(L({ news: 'נייעס', vid: 'ווידעאס און שמועסן', tor: 'שיעורים', sip: 'סיפורים', sim: 'שמחות', int: 'אינטערעסאנטע זאכן' }[C.hub] || 'זאכן', { news: 'News', vid: 'Videos & talks', tor: 'Shiurim', sip: 'Stories', sim: 'Simchas', int: 'Items' }[C.hub] || 'Items')) + ' · ' + I.length + '</h3><div class="bx-list">' + I.map(function (i) { return row(i, I); }).join('') + '</div>';
      res.innerHTML = h || '<p class="bx-empty">' + L('קיין זאך נישט געפונען', 'Nothing found') + '</p>';
    }
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(run, 160); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { inp.blur(); run(); } });
    body.querySelector('.bx-sx').onclick = function () { inp.value = ''; run(); inp.focus(); };
    getFeed(false).then(function (its) {
      if (my !== seq) return; ppl = people(its);
      // also search what was already loaded from each person's own archive (no duplicates)
      var seen = {}; items = [];
      its.concat.apply(its, Object.keys(srcCache).map(function (k) { return srcCache[k]; })).forEach(function (i) { var id = i.u || i.T; if (!seen[id]) { seen[id] = 1; items.push(i); } });
      run();
    });
    if (!q0) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }

  /* ---------- clicks + pull to refresh ---------- */
  var bound = false;
  function bind() {
    if (bound) return; bound = true;
    document.addEventListener('click', function (e) {
      var root = e.target.closest && e.target.closest('.bx'); if (!root || !C) return;
      var b = e.target.closest('[data-i],[data-t],[data-h],[data-rf]'); if (!b || !root.contains(b)) return;
      if (b.dataset.i != null) { var r = reg[+b.dataset.i]; if (r) C.open(r[0], r[1]); return; }
      if (b.dataset.t) { C.openTile(b.dataset.t); return; }
      if (b.dataset.h) { if (location.hash !== b.dataset.h) location.hash = b.dataset.h; return; }
      if (b.dataset.rf) refresh();
    });
    var y0 = null, dy = 0;
    window.addEventListener('touchstart', function (e) { y0 = (document.querySelector('.bx') && window.scrollY <= 0 && !e.target.closest('input')) ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    window.addEventListener('touchmove', function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; var p = document.querySelector('.bx-ptr'); if (p) { var d = Math.max(0, Math.min(90, dy)); p.style.height = (d * .7) + 'px'; p.style.opacity = d / 90; p.classList.toggle('go', dy > 80); } }, { passive: true });
    window.addEventListener('touchend', function () { var p = document.querySelector('.bx-ptr'); if (p) { p.style.height = ''; p.style.opacity = ''; p.classList.remove('go'); } if (y0 != null && dy > 80) refresh(); y0 = null; dy = 0; }, { passive: true });
  }
  var curTab = 'home';
  function refresh() {
    if (!C) return; srcCache = {};
    var rf = C.view.querySelector('.bx-rf'); if (rf) rf.classList.add('spin');
    try { C.toast(L('מ׳ברענגט פרישע זאכן…', 'Refreshing…')); } catch (e) {}
    if (curTab === 'people') peoplePage(true); else if (curTab === 'search') { getFeed(true).then(function () { searchPage(); }); } else home(true);
  }

  window.ShtetlBrowse = {
    route: function (parts, ctx) {
      C = ctx; bind();
      parts = parts || [];
      var tab = parts[0] || 'home';
      try { ctx.setHead(ctx.name || ''); } catch (e) {}
      document.body.classList.add('bx-on');
      curTab = tab;
      if (tab === 'people') peoplePage(false);
      else if (tab === 'p' && parts[1]) personPage(decodeURIComponent(parts[1]));
      else if (tab === 'search') searchPage();
      else if (tab === 'mine') minePage();
      else home(false);
    },
  };
  // drop the body flag when the app leaves #/b
  window.addEventListener('hashchange', function () { if (!/^#\/b\//.test(location.hash)) document.body.classList.remove('bx-on'); });
})();
