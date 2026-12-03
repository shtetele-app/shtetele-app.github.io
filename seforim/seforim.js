/* Shtetl seforim library — Sefaria public API, no build step.
   window.ShtetlSeforim = { render(container, opts), openRef(container, ref, opts), back() }
   window.ShtetlAutoScroll = { attach(scrollRootOrWindow), detach(), running() }  */
(function () {
  'use strict';
  var API = 'https://www.sefaria.org';
  var TOC_KEY = 'kh_seftoc', POS_KEY = 'kh_sefpos', RECENT_KEY = 'kh_sefrecent';
  var DAY = 864e5;

  /* ---------- css auto-load (if the page did not include seforim.css) ---------- */
  (function () {
    try {
      var me = document.currentScript && document.currentScript.src;
      if (!me) return;
      var href = me.replace(/seforim\.js(\?.*)?$/, 'seforim.css$1');
      var has = [].some.call(document.querySelectorAll('link[rel=stylesheet]'), function (l) { return /seforim\.css/.test(l.href); });
      if (!has) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
    } catch (e) {}
  })();

  /* ---------- small utils ---------- */
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function enc(ref) { return encodeURIComponent(ref).replace(/%20/g, '%20'); }
  function heNum(n) {
    n = +n; if (!(n > 0)) return String(n);
    var s = '', th = Math.floor(n / 1000); n %= 1000;
    [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק']].forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } });
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז';
    else { if (n >= 10) { s += 'יכלמנסעפצ'[Math.floor(n / 10) - 1]; n %= 10; } if (n > 0) s += 'אבגדהוזחט'[n - 1]; }
    return (th ? heNum(th) + "'" : '') + s;
  }
  function heNumG(n) { var s = heNum(n); return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1); }

  /* ---------- fetch with in-memory cache ---------- */
  var mem = new Map();
  function netJSON(url, timeout) {
    return new Promise(function (res, rej) {
      var ctl = window.AbortController ? new AbortController() : null;
      var tm = setTimeout(function () { if (ctl) ctl.abort(); rej(Object.assign(new Error('timeout'), { net: true })); }, timeout || 20000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
        if (!r.ok) throw Object.assign(new Error('http ' + r.status), { net: r.status >= 500 || r.status === 429, status: r.status });
        return r.json();
      }).then(function (j) { clearTimeout(tm); res(j); }, function (e) { clearTimeout(tm); if (e && e.status === undefined && e.net === undefined) e.net = true; rej(e); });
    });
  }
  /* v239 (the user Nov 8 3:50 PM voice: "by the Torah, it should also be all seforim") — a perek / daf / book index, once opened, is kept in the phone (Cache Storage, newest 800 kept) — opens again at once and without internet */
  var SC = 'kh-sefaria-v1', SCMAX = 800, SCTTL = { t: 180 * DAY, s: 14 * DAY, i: 14 * DAY }, scN = 0;
  function scKind(url) { return /\/api\/v3\/texts\//.test(url) ? 't' : /\/api\/shape\//.test(url) ? 's' : /\/api\/v2\/index\//.test(url) ? 'i' : /\/api\/name\/[^?]*\?limit=0$/.test(url) ? 'n' : ''; } SCTTL.n = 30 * DAY; /*v275fx*/ // offline: the name lookup of an opened sefer is kept too (QA274)
  function scTrim() { if (++scN % 25) return; caches.open(SC).then(function (c) { return c.keys().then(function (ks) { for (var i = 0; i < ks.length - SCMAX; i++) c.delete(ks[i]); }); }).catch(function () {}); }
  function getJSON(url, timeout) {
    if (mem.has(url)) return mem.get(url);
    var k = scKind(url), p;
    if (!k || !window.caches) p = netJSON(url, timeout);
    else p = caches.open(SC).then(function (c) {
      return c.match(url).then(function (hit) {
        var at = hit ? +(hit.headers.get('x-kh-at') || 0) : 0;
        var net = function () { return netJSON(url, timeout).then(function (j) { if (j && !j.error) { try { c.put(url, new Response(JSON.stringify(j), { headers: { 'content-type': 'application/json', 'x-kh-at': String(Date.now()) } })).then(scTrim, function () {}); } catch (e) {} } return j; }); };
        if (hit && Date.now() - at < SCTTL[k]) return hit.json().catch(net);
        return net().catch(function (e) { if (hit) return hit.json(); throw e; });
      });
    }, function () { return netJSON(url, timeout); });
    mem.set(url, p);
    p.catch(function () { mem.delete(url); });
    return p;
  }
  function apiText(ref, en) { return getJSON(API + '/api/v3/texts/' + enc(ref) + '?version=hebrew' + (en ? '&version=english' : '') ); }
  function apiIndex(title) { return getJSON(API + '/api/v2/index/' + enc(title)); }
  function apiShape(ref) { return getJSON(API + '/api/shape/' + enc(ref)); }
  function apiName(q, limit) { return getJSON(API + '/api/name/' + enc(q) + '?limit=' + (limit == null ? 14 : limit)); }

  /* ---------- table of contents (stripped, cached 1 day) ---------- */
  var HIDE_CATS = /^(Modern|Second Temple|Breslov|Reference)/i;
  var tocP = null;
  function strip(n) {
    if (n.contents) {
      if (HIDE_CATS.test(n.category || '')) return null;
      var k = n.contents.map(strip).filter(Boolean);
      return k.length ? { c: n.category, h: n.heCategory || n.category, k: k } : null;
    }
    if (n.title) {
      if (/Breslov|Moharan|Rabbi Nachman|Kook/i.test(n.title)) return null;
      return { t: n.title, h: n.heTitle || n.title };
    }
    return null;
  }
  function getToc() {
    if (tocP) return tocP;
    var c = ls(TOC_KEY, null);
    if (c && c.at && Date.now() - c.at < DAY && c.v === 2 && c.d) { tocP = Promise.resolve(c.d); return tocP; }
    tocP = getJSON(API + '/api/index', 30000).then(function (j) {
      var d = j.map(strip).filter(Boolean);
      if (!lss(TOC_KEY, { at: Date.now(), v: 2, d: d })) { try { localStorage.removeItem(TOC_KEY); } catch (e) {} }
      return d;
    }, function (e) { tocP = null; if (c && c.d) return c.d; throw e; });
    return tocP;
  }
  function findCat(toc, path) {
    var cur = { k: toc };
    for (var i = 0; i < path.length; i++) {
      var nx = (cur.k || []).filter(function (x) { return x.c === path[i]; })[0];
      if (!nx) return null; cur = nx;
    }
    return cur;
  }

  /* ---------- labels ---------- */
  var T = {
    yi: { all: 'אלע ספרים', search: 'זוכט א ספר…', cont: '📖 ווייטער לייענען', recent: 'לעצטנס געלערנט', cats: 'קאטעגאריעס', prev: 'פריער', next: 'ווייטער',
      err: 'ס׳האט זיך נישט געלאדן. טשעקט די קאנעקשן.', retry: '🔄 פרובירט נאכאמאל', none: 'גארנישט געפונען', noText: 'דער טעקסט איז נישט דא',
      rashi: 'רש״י', taam: 'טעמים', open: 'עפענען', go: 'גיין', jump: 'גייט צו', books: 'ספרים', sub: 'חלקים', notFound: 'נישט געפונען אין די לייברערי', searching: 'זוכט…',
      notOn: 'דער ספר איז נישט דא אין די לייברערי', autoscroll: 'גייט אליין', speed: 'ספיד', src: 'טעקסט: ספריא (Sefaria)' },
    en: { all: 'All Seforim', search: 'Search a sefer…', cont: '📖 Continue reading', recent: 'Recently learned', cats: 'Categories', prev: 'Previous', next: 'Next',
      err: 'Could not load. Check your internet connection.', retry: '🔄 Try again', none: 'Nothing found', noText: 'This text is not available',
      rashi: 'Rashi', taam: 'Trop', open: 'Open', go: 'Go', jump: 'Go to', books: 'Seforim', sub: 'Sections', notFound: 'Not found in the library', searching: 'Searching…',
      notOn: 'This sefer is not in the library', autoscroll: 'Auto-scroll', speed: 'Speed', src: 'Text: Sefaria' }
  };
  var YI_CAT = { 'Tanakh': 'תנ״ך', 'Mishnah': 'משנה', 'Talmud': 'גמרא', 'Bavli': 'גמרא בבלי', 'Yerushalmi': 'ירושלמי', 'Midrash': 'מדרש', 'Halakhah': 'הלכה',
    'Kabbalah': 'קבלה', 'Liturgy': 'תפילה און סידור', 'Siddur': 'סידור', 'Jewish Thought': 'השקפה / מחשבה', 'Tosefta': 'תוספתא', 'Chasidut': 'חסידות', 'Musar': 'מוסר',
    'Responsa': 'שאלות ותשובות', 'Torah': 'חומש', 'Prophets': 'נביאים', 'Writings': 'כתובים', 'Shulchan Arukh': 'שולחן ערוך', 'Mishneh Torah': 'רמב״ם', 'Zohar': 'זוהר',
    'Commentary': 'מפרשים', 'Rishonim on Tanakh': 'ראשונים אויף תנ״ך', 'Acharonim on Tanakh': 'אחרונים אויף תנ״ך', 'Haggadah': 'הגדה של פסח', 'High Holidays': 'ימים נוראים' };
  var YI_BOOK = { 'Psalms': 'תהלים', 'Mishnah Berurah': 'משנה ברורה' };
  var ICON = { 'Tanakh': '📜', 'Mishnah': '📘', 'Talmud': '📖', 'Midrash': '📕', 'Halakhah': '⚖️', 'Kabbalah': '✨', 'Liturgy': '🙏', 'Jewish Thought': '💡',
    'Tosefta': '📗', 'Chasidut': '🔥', 'Musar': '🕯️', 'Responsa': '❓', 'Reference': '🔎' };
  var QUICK = [
    { yi: 'תהלים', en: 'Tehillim', book: 'Psalms' },
    { yi: 'חומש', en: 'Chumash', cat: ['Tanakh', 'Torah'] },
    { yi: 'גמרא', en: 'Gemara', cat: ['Talmud', 'Bavli'] },
    { yi: 'משנה', en: 'Mishnah', cat: ['Mishnah'] },
    { yi: 'שולחן ערוך', en: 'Shulchan Aruch', cat: ['Halakhah', 'Shulchan Arukh'] },
    { yi: 'טור', en: 'Tur', book: 'Tur' }, /*v275tur*/
    { yi: 'משנה ברורה', en: 'Mishnah Berurah', book: 'Mishnah Berurah' },
    { yi: 'רמב״ם', en: 'Rambam', cat: ['Halakhah', 'Mishneh Torah'] },
    { yi: 'סידור', en: 'Siddur', cat: ['Liturgy', 'Siddur'] },
    { yi: 'זוהר', en: 'Zohar', cat: ['Kabbalah', 'Zohar'] },
    { yi: 'חסידות', en: 'Chasidus', cat: ['Chasidut'] }
  ];

  /* ---------- sanitize Sefaria html: keep b / i / br only ---------- */
  var TAAM = /[\u0591-\u05AF]/g;
  function clean(html, noTaam) {
    var t = document.createElement('template'); t.innerHTML = String(html == null ? '' : html);
    function walk(node) {
      var out = '';
      node.childNodes.forEach(function (ch) {
        if (ch.nodeType === 3) { var s = ch.nodeValue; if (noTaam) s = s.replace(TAAM, ''); out += esc(s); return; }
        if (ch.nodeType !== 1) return;
        var tg = ch.tagName.toLowerCase(), cl = ch.className || '';
        if ((tg === 'sup' && /footnote/.test(cl)) || (tg === 'i' && /footnote/.test(cl)) || tg === 'script' || tg === 'style') return;
        if (tg === 'sup') return;
        if (tg === 'br') { out += '<br>'; return; }
        var inner = walk(ch);
        if (tg === 'b' || tg === 'strong' || tg === 'big') out += '<b>' + inner + '</b>';
        else if (tg === 'i' || tg === 'em') out += '<i>' + inner + '</i>';
        else out += inner;
      });
      return out;
    }
    return walk(t.content).replace(/\{([פס])\}/g, '<span class="sf-ps">$1</span>').trim();
  }

  /* ---------- position + recent ---------- */
  function savePos(ref, he, book) {
    var p = { ref: ref, he: he, book: book, at: Date.now() };
    lss(POS_KEY, p);
    var r = ls(RECENT_KEY, []).filter(function (x) { return x && x.book !== book; });
    r.unshift(p); lss(RECENT_KEY, r.slice(0, 8));
  }

  /* ================================================================
     Instance
     ================================================================ */
  var main = null;
  function Lib(container, opts) {
    this.c = container; this.o = Object.assign({ lang: 'yi', fontPx: 24 }, opts || {});
    this.stack = []; this.seq = 0;
    container.classList.add('sf-host');
    this.root = document.createElement('div');
    this.root.className = 'sf' + (this.o.compact ? ' sf-compact' : '');
    this.root.dir = this.o.lang === 'en' ? 'ltr' : 'rtl';
    container.innerHTML = ''; container.appendChild(this.root);
    var self = this;
    this.root.addEventListener('click', function (e) { self.onClick(e); });
  }
  Lib.prototype.t = function (k) { return (T[this.o.lang] || T.yi)[k] || T.yi[k]; };
  Lib.prototype.yi = function () { return this.o.lang !== 'en'; };
  Lib.prototype.setTitle = function (s) { if (!this.o.compact && typeof this.o.onTitle === 'function') { try { this.o.onTitle(s); } catch (e) {} } };
  Lib.prototype.push = function (v) { this.stack.push(v); this.show(); };
  Lib.prototype.replace = function (v) { this.stack[this.stack.length - 1] = v; this.show(); };
  Lib.prototype.back = function () {
    if (this.stack.length > 1) { this.stack.pop(); this.show(true); return true; }
    return false;
  };
  Lib.prototype.top = function () { return this.stack[this.stack.length - 1]; };
  Lib.prototype.show = function (isBack) {
    var v = this.top(), self = this, my = ++this.seq;
    if (window.ShtetlAutoScroll && this._as) { window.ShtetlAutoScroll.detach(); this._as = false; }
    this.root.innerHTML = '';
    this.root.scrollTop = 0;
    var scroller = scrollParent(this.c);
    var y = isBack && v._y ? v._y : 0;
    var fn = { home: this.vHome, cat: this.vCat, book: this.vBook, text: this.vText, open: this.vOpen, shelf: this.vShelf /*v282ch*/ }[v.v];
    var done = function () { if (my !== self.seq) return; setScroll(scroller, y); };
    try { var r = fn.call(this, v, function () { return my === self.seq; }); if (r && r.then) r.then(done); else done(); } catch (e) { console.error(e); }
  };
  Lib.prototype.remember = function () { var v = this.top(); if (v) v._y = getScroll(scrollParent(this.c)); };
  Lib.prototype.el = function (html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  Lib.prototype.skel = function (kind) {
    var h = '<div class="sf-skel">';
    if (kind === 'tiles') { h += '<div class="sf-tiles">'; for (var i = 0; i < 8; i++) h += '<div class="sf-sk sf-sk-tile"></div>'; h += '</div>'; }
    else if (kind === 'grid') { h += '<div class="sf-sk sf-sk-line" style="width:50%"></div><div class="sf-grid">'; for (var j = 0; j < 30; j++) h += '<div class="sf-sk sf-sk-cell"></div>'; h += '</div>'; }
    else { for (var k = 0; k < 9; k++) h += '<div class="sf-sk sf-sk-line" style="width:' + (60 + (k * 37) % 40) + '%"></div>'; }
    return h + '</div>';
  };
  Lib.prototype.errBox = function (where, e, retry) {
    var self = this, notFound = e && e.notFound;
    var box = this.el('<div class="sf-err"><div class="sf-err-ic">' + (notFound ? '📕' : '📡') + '</div><div>' + esc(notFound ? this.t('notOn') : this.t('err')) + '</div>' +
      (notFound ? '' : '<button class="sf-btn sf-retry">' + esc(this.t('retry')) + '</button>') + '</div>');
    var b = box.querySelector('.sf-retry'); if (b) b.onclick = function () { retry ? retry() : self.show(); };
    where.innerHTML = ''; where.appendChild(box);
  };
  Lib.prototype.catName = function (n) { return this.yi() ? (YI_CAT[n.c] || n.h || n.c) : n.c; };
  Lib.prototype.bookName = function (t, h) { return this.yi() ? (YI_BOOK[t] || h || t) : t; };

  /* ---------- click delegation ---------- */
  Lib.prototype.onClick = function (e) {
    var a = e.target.closest('[data-go]'); if (!a || !this.root.contains(a)) return;
    e.preventDefault();
    var go = a.getAttribute('data-go'), val = a.getAttribute('data-v');
    this.remember();
    if (go === 'cat') this.push({ v: 'cat', path: JSON.parse(val) });
    else if (go === 'book') this.push({ v: 'book', title: val, node: a.getAttribute('data-node') || '' });
    else if (go === 'text') this.push({ v: 'text', ref: val });
    else if (go === 'shelf') this.push({ v: 'shelf', id: val || '' }); /*v282ch*/
    else if (go === 'resolve') this.resolve(val);
  };
  Lib.prototype.resolve = function (ref) {
    var self = this;
    apiName(ref, 0).then(function (n) {
      if (!n || !n.is_ref) { self.push({ v: 'text', ref: ref }); return; }
      if (n.is_book) self.push({ v: 'book', title: n.index || n.book });
      else if (n.is_node && !n.is_section && !n.is_segment && !n.is_range) self.push({ v: 'book', title: n.index || n.book, node: n.ref });
      else self.push({ v: 'text', ref: n.ref || ref });
    }, function () { self.push({ v: 'text', ref: ref }); });
  };

  /* ---------- HOME ---------- */
  Lib.prototype.vHome = function (v, alive) {
    var self = this;
    this.setTitle(this.t('all'));
    var pos = ls(POS_KEY, null), recent = ls(RECENT_KEY, []);
    var h = '<div class="sf-search"><input type="search" class="sf-q" dir="auto" enterkeyhint="search" autocomplete="off" placeholder="🔍 ' + esc(this.t('search')) + '"><div class="sf-res"></div></div>';
    if (pos && pos.ref) h += '<button class="sf-cont" data-go="text" data-v="' + esc(pos.ref) + '"><span>' + esc(this.t('cont')) + '</span><b class="sf-heb">' + esc(this.yi() ? (pos.he || pos.ref) : pos.ref) + '</b></button>';
    var rec = recent.filter(function (r) { return r && r.ref && (!pos || r.ref !== pos.ref); }).slice(0, 5);
    if (rec.length) {
      h += '<div class="sf-h">' + esc(this.t('recent')) + '</div><div class="sf-chips">' + rec.map(function (r) { return '<button class="sf-chip sf-heb" data-go="text" data-v="' + esc(r.ref) + '">' + esc(self.yi() ? (r.he || r.ref) : r.ref) + '</button>'; }).join('') + '</div>';
    }
    h += '<div class="sf-chips sf-quick">' + QUICK.map(function (q) {
      return q.book ? '<button class="sf-chip sf-qk" data-go="book" data-v="' + esc(q.book) + '">' + esc(self.yi() ? q.yi : q.en) + '</button>'
        : '<button class="sf-chip sf-qk" data-go="cat" data-v="' + esc(JSON.stringify(q.cat)) + '">' + esc(self.yi() ? q.yi : q.en) + '</button>';
    }).join('') + '</div>';
    if (window.TsBoxes && !this.o.compact) h += window.TsBoxes(); /*tursa3*/
    h += '<div class="sf-list"><button class="sf-row sf-chasrow" data-go="shelf" data-v=""><b>🏛️ ' + esc(this.yi() ? 'ספרים לויט חסידות' : 'Seforim by Chassidus') + '<br><small>' + esc(this.yi() ? 'סאטמאר · גור · חב״ד · וויזניץ · בעלזא …' : 'Satmar · Ger · Chabad · Vizhnitz · Belz …') + '</small></b><span class="sf-chev">‹</span></button></div>'; /*v282ch*/
    h += '<div class="sf-h">' + esc(this.t('all')) + '</div><div class="sf-catwrap">' + this.skel('tiles') + '</div><div class="sf-src">' + esc(this.t('src')) + '</div>';
    this.root.innerHTML = h;
    this.wireSearch(this.root.querySelector('.sf-q'), this.root.querySelector('.sf-res'), v);
    var wrap = this.root.querySelector('.sf-catwrap');
    var load = function () {
      wrap.innerHTML = self.skel('tiles');
      return getToc().then(function (toc) {
        if (!alive()) return;
        var CAT_ORDER = ['Tanakh', 'Mishnah', 'Talmud', 'Halakhah', 'Liturgy', 'Midrash', 'Chasidut', 'Kabbalah', 'Musar', 'Jewish Thought', 'Responsa', 'Tosefta']; /*v359torahgrid (the user Dec 3 8:58 AM: organize the Torah tab tiles by type)*/
        var sorted = toc.slice().sort(function (a, b) { var ia = CAT_ORDER.indexOf(a.c), ib = CAT_ORDER.indexOf(b.c); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
        wrap.innerHTML = '<div class="sf-tiles">' + sorted.map(function (n) {
          return '<button class="sf-tile" data-go="cat" data-v="' + esc(JSON.stringify([n.c])) + '"><span class="sf-ti">' + (ICON[n.c] || '📖') + '</span><b>' + esc(self.catName(n)) + '</b>' + (self.yi() ? '' : '<small class="sf-heb">' + esc(n.h) + '</small>') + '</button>';
        }).join('') + '</div>';
      }, function (e) { if (alive()) self.errBox(wrap, e, load); });
    };
    return load();
  };
  Lib.prototype.wireSearch = function (inp, res, v) {
    var self = this, tm = null, last = '';
    if (v.q) { inp.value = v.q; }
    var run = function () {
      var q = inp.value.trim(); v.q = q;
      if (q === last) return; last = q;
      if (!q) { res.innerHTML = ''; return; }
      res.innerHTML = '<div class="sf-resline sf-dim">' + esc(self.t('searching')) + '</div>';
      apiName(q, 14).then(function (n) {
        if (inp.value.trim() !== q) return;
        var items = [], seen = {};
        if (n.is_ref && !n.is_book && n.ref) items.push({ go: 'resolve', v: n.ref, label: '📖 ' + (/[\u0590-\u05FF]/.test(q) ? q : n.ref), strong: true });
        (n.completion_objects || []).forEach(function (o) {
          if (o.type === 'ref') { var k = 'r' + o.key; if (seen[k]) return; seen[k] = 1; items.push({ go: 'resolve', v: o.key, label: self.yi() ? o.title : o.key, sub: self.yi() ? '' : o.title }); }
          else if (o.type === 'TocCategory' && Array.isArray(o.key)) { var kk = 'c' + o.key.join('/'); if (seen[kk] || o.key.some(function (x) { return HIDE_CATS.test(x); })) return; seen[kk] = 1; items.push({ go: 'cat', v: JSON.stringify(o.key), label: '📂 ' + o.title }); }
        });
        items = items.filter(function (it) { return !/Breslov|Moharan|Kook/i.test(it.v); }).slice(0, 12);
        res.innerHTML = items.length ? items.map(function (it) {
          return '<button class="sf-resline' + (it.strong ? ' sf-strong' : '') + '" data-go="' + it.go + '" data-v="' + esc(it.v) + '"><span class="sf-heb">' + esc(it.label) + '</span>' + (it.sub ? '<small class="sf-heb">' + esc(it.sub) + '</small>' : '') + '</button>';
        }).join('') : '<div class="sf-resline sf-dim">' + esc(self.t('none')) + '</div>';
      }, function () { if (inp.value.trim() === q) { last = ''; res.innerHTML = '<div class="sf-resline sf-dim">' + esc(self.t('err')) + '</div>'; } });
    };
    inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(run, 280); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); run(); var f = res.querySelector('[data-go]'); if (f && inp.value.trim() === last) { /* open first once results are in */ setTimeout(function () { var g = res.querySelector('[data-go]'); if (g) g.click(); }, 0); } } });
    if (v.q) { last = ''; run(); }
  };

  /* ---------- CATEGORY ---------- */
  Lib.prototype.vCat = function (v, alive) {
    var self = this;
    this.root.innerHTML = this.skel('tiles');
    var load = function () {
      return getToc().then(function (toc) {
        if (!alive()) return;
        var n = findCat(toc, v.path);
        if (!n) { self.errBox(self.root, { notFound: true }); return; }
        self.setTitle(self.catName(n));
        var subs = n.k.filter(function (x) { return x.k; }), books = n.k.filter(function (x) { return x.t; });
        var h = '';
        if (subs.length) h += '<div class="sf-tiles">' + subs.map(function (s) {
          return '<button class="sf-tile sf-tile-s" data-go="cat" data-v="' + esc(JSON.stringify(v.path.concat([s.c]))) + '"><b>' + esc(self.catName(s)) + '</b>' + (self.yi() ? '' : '<small class="sf-heb">' + esc(s.h) + '</small>') + '</button>';
        }).join('') + '</div>';
        if (books.length) h += (subs.length ? '<div class="sf-h">' + esc(self.t('books')) + '</div>' : '') + '<div class="sf-list">' + books.map(function (b) {
          return '<button class="sf-row" data-go="book" data-v="' + esc(b.t) + '"><b class="sf-heb">' + esc(self.bookName(b.t, b.h)) + '</b>' + (self.yi() ? '' : '<small>' + esc(b.t) + '</small>') + '<span class="sf-chev">‹</span></button>';
        }).join('') + '</div>';
        self.root.innerHTML = h;
      }, function (e) { if (alive()) self.errBox(self.root, e, load); });
    };
    return load();
  };

  /* ---------- BOOK / NODE ---------- */
  function nodeTree(schema, title) {
    function walk(n, ref, he) {
      var o = { n: n, ref: ref, he: he, kids: [] };
      (n.nodes || []).forEach(function (c) {
        var cref = c.default ? ref : ref + ', ' + (c.title || c.key);
        var che = c.default ? he : he + ', ' + (c.heTitle || c.title || c.key);
        o.kids.push(walk(c, cref, che));
      });
      return o;
    }
    return walk(schema, title, schema.heTitle || title);
  }
  function findNode(tree, ref) {
    if (!ref || tree.ref === ref) return tree;
    for (var i = 0; i < tree.kids.length; i++) { var f = findNode(tree.kids[i], ref); if (f) return f; }
    return null;
  }
  Lib.prototype.vBook = function (v, alive) {
    var self = this;
    this.root.innerHTML = this.skel('grid');
    var load = function () {
      return apiIndex(v.title).then(function (ix) {
        if (!alive()) return;
        if (!ix || ix.error || !ix.schema) { self.errBox(self.root, { notFound: true }); return; }
        var tree = nodeTree(ix.schema, ix.title || v.title);
        var node = findNode(tree, v.node) || tree;
        var isTanakh = (ix.categories || [])[0] === 'Tanakh';
        var bookHe = self.bookName(ix.title, ix.schema.heTitle || ix.heTitle);
        var title = self.yi() ? (node === tree ? bookHe : node.he.replace(ix.schema.heTitle, bookHe)) : node.ref;
        self.setTitle(title);
        self.root.innerHTML = (self.o.compact ? '<div class="sf-ctitle sf-heb">' + esc(title) + '</div>' : '');
        return self.renderNode(node, ix, alive, isTanakh);
      }, function (e) { if (alive()) self.errBox(self.root, e, load); });
    };
    return load();
  };
  Lib.prototype.renderNode = function (node, ix, alive, isTanakh) {
    var self = this, n = node.n;
    if (!n.nodes) {
      if ((n.depth || 1) <= 1) { this.replace({ v: 'text', ref: node.ref }); return; }
      var gw = document.createElement('div'); gw.innerHTML = this.skel('grid'); this.root.appendChild(gw);
      return this.renderGrid(gw, node, alive);
    }
    var list = document.createElement('div'); list.className = 'sf-list'; this.root.appendChild(list);
    var h = '';
    node.kids.forEach(function (k) {
      if (k.n.default) return;
      var label = self.yi() ? (k.n.heTitle || k.n.title || k.n.key) : (k.n.title || k.n.key);
      h += '<button class="sf-row" data-go="book" data-v="' + esc(ix.title) + '" data-node="' + esc(k.ref) + '"><b class="sf-heb">' + esc(label) + '</b><span class="sf-chev">‹</span></button>';
    });
    list.innerHTML = h;
    var def = node.kids.filter(function (k) { return k.n.default; })[0];
    if (def) {
      if ((def.n.depth || 1) <= 1) { list.insertAdjacentHTML('afterbegin', '<button class="sf-row" data-go="text" data-v="' + esc(def.ref) + '"><b class="sf-heb">' + esc(self.t('open')) + '</b><span class="sf-chev">‹</span></button>'); return; }
      var gw2 = document.createElement('div'); gw2.innerHTML = this.skel('grid'); this.root.insertBefore(gw2, list);
      return this.renderGrid(gw2, def, alive);
    }
  };
  Lib.prototype.renderGrid = function (wrap, node, alive) {
    var self = this, n = node.n;
    var talmud = (n.addressTypes || [])[0] === 'Talmud';
    var secName = self.yi() ? ((n.heSectionNames || [])[0] || '') : ((n.sectionNames || [])[0] || '');
    if (talmud && self.yi()) secName = 'דף';
    var load = function () {
      return apiShape(node.ref).then(function (sh) {
        if (!alive()) return;
        var s = Array.isArray(sh) ? (sh.filter(function (x) { return x.title === node.ref; })[0] || sh[0]) : sh;
        var ch = s && s.chapters;
        if (!Array.isArray(ch)) { var cnt = (s && s.length) || 0; ch = []; for (var q = 0; q < cnt; q++) ch.push(1); }
        var cells = [];
        ch.forEach(function (c, i) {
          var len = Array.isArray(c) ? c.length : +c;
          if (!len) return;
          var lab, ref;
          if (talmud) { var daf = Math.floor(i / 2) + 1, b = i % 2; lab = self.yi() ? heNum(daf) + (b ? ':' : '.') : daf + (b ? 'b' : 'a'); ref = node.ref + ' ' + daf + (b ? 'b' : 'a'); }
          else { lab = self.yi() ? heNum(i + 1) : String(i + 1); ref = node.ref + ' ' + (i + 1); }
          cells.push('<button class="sf-cell sf-heb" data-go="text" data-v="' + esc(ref) + '">' + esc(lab) + '</button>');
        });
        var h = '<div class="sf-gridhead"><span class="sf-secname">' + esc(secName) + '</span>' +
          (cells.length > 40 ? '<form class="sf-jump"><input inputmode="numeric" class="sf-jumpin" placeholder="' + esc(self.t('jump') + ' ' + (secName || '')) + '"><button class="sf-btn">' + esc(self.t('go')) + '</button></form>' : '') +
          '</div><div class="sf-grid">' + cells.join('') + '</div>';
        wrap.innerHTML = h;
        var f = wrap.querySelector('.sf-jump');
        if (f) f.onsubmit = function (e) {
          e.preventDefault();
          var raw = f.querySelector('input').value.trim(); if (!raw) return;
          var m = raw.match(/^(\d+)\s*([ab:.]?)$/i), num = m ? +m[1] : hebToNum(raw.replace(/[׳״'":.]/g, ''));
          if (!num) return;
          var side = m && /b|:/i.test(m[2]) ? 'b' : (/[:]$/.test(raw) ? 'b' : 'a');
          self.remember();
          self.push({ v: 'text', ref: node.ref + ' ' + num + (talmud ? side : '') });
        };
      }, function (e) { if (alive()) self.errBox(wrap, e, load); });
    };
    return load();
  };
  function hebToNum(s) {
    var V = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 };
    var t = 0; for (var i = 0; i < s.length; i++) t += V[s[i]] || 0; return t;
  }

  /* ---------- OPEN (any ref or book title) ---------- */
  Lib.prototype.vOpen = function (v, alive) {
    var self = this;
    this.root.innerHTML = this.skel('text');
    this.setTitle(this.t('all'));
    var load = function () {
      return apiName(v.ref, 0).then(function (n) {
        if (!alive()) return;
        if (n && n.is_ref && n.is_book) self.replace({ v: 'book', title: n.index || n.book });
        else if (n && n.is_ref && n.is_node && !n.is_section && !n.is_segment && !n.is_range) self.replace({ v: 'book', title: n.index || n.book, node: n.ref });
        else self.replace({ v: 'text', ref: (n && n.ref) || v.ref, rashi: v.rashi });
      }, function (e) { if (!alive()) return; if (e && e.net) self.replace({ v: 'text', ref: v.ref, rashi: v.rashi }); else self.errBox(self.root, e, load); }); /*v275fx*/ // no internet for the name lookup -> open the saved text
    };
    return load();
  };

  /* ---------- TEXT ---------- */
  Lib.prototype.vText = function (v, alive) {
    var self = this, en = !this.yi();
    this.root.innerHTML = (this.o.compact ? '' : '') + this.skel('text');
    var load = function () {
      return apiText(v.ref, en).then(function (d) {
        if (!alive()) return;
        if (d && d.error) {
          // maybe a book or a node: hand over to the book view
          return apiName(v.ref, 0).then(function (n) {
            if (!alive()) return;
            if (n && n.is_ref && (n.is_book || (n.is_node && !n.is_section && !n.is_segment))) self.replace({ v: 'book', title: n.index || n.book, node: n.is_book ? '' : n.ref });
            else self.errBox(self.root, { notFound: true });
          }, function (e) { if (alive()) self.errBox(self.root, e, load); });
        }
        return self.drawText(v, d, alive);
      }, function (e) { if (alive()) self.errBox(self.root, e, load); });
    };
    return load();
  };
  Lib.prototype.drawText = function (v, d, alive) {
    var self = this, en = !this.yi();
    var vers = d.versions || [];
    var he = vers.filter(function (x) { return (x.actualLanguage || x.language) === 'he' || x.language === 'he'; })[0] || vers.filter(function (x) { return x.direction === 'rtl'; })[0];
    var env = en ? vers.filter(function (x) { return x.language === 'en'; })[0] : null;
    var cats = d.categories || [];
    var tanakhBook = cats[0] === 'Tanakh' && /^(Torah|Prophets|Writings)$/.test(cats[1] || '') && !d.isComplex;
    var isTorah = tanakhBook && cats[1] === 'Torah';
    var bookHe = this.bookName(d.indexTitle || d.book, d.heIndexTitle || d.heTitle);
    var title = this.yi() ? (d.heRef || v.ref).replace(d.heIndexTitle || '@@', bookHe) : (d.ref || v.ref);
    this.setTitle(title);
    if (!this.o.compact && d.ref) savePos(d.sectionRef || d.ref, d.heSectionRef ? d.heSectionRef.replace(d.heIndexTitle || '@@', bookHe) : title, d.indexTitle || d.book);
    if (v.rashi === undefined) v.rashi = this.o.rashi === true ? true : (this.o.rashi === false ? false : (isTorah && ls('kh_sefrashi', false)));
    var noTaam = tanakhBook ? !ls('kh_seftaam', false) : false;
    var delta = ls('kh_seffsd', 0), fs = Math.max(14, Math.min(56, (+this.o.fontPx || 24) + delta));

    var nav = function (cls) {
      return '<div class="sf-nav ' + cls + '">' +
        (d.prev ? '<button class="sf-btn sf-navb" data-nav="' + esc(d.prev) + '">' + (self.yi() ? '▶ ' : '◀ ') + esc(self.t('prev')) + '</button>' : '<span></span>') +
        (d.next ? '<button class="sf-btn sf-navb sf-next" data-nav="' + esc(d.next) + '">' + esc(self.t('next')) + (self.yi() ? ' ◀' : ' ▶') + '</button>' : '<span></span>') + '</div>';
    };
    var tools = '<div class="sf-tools">' +
      (tanakhBook ? '<button class="sf-tb' + (!noTaam ? ' on' : '') + '" data-tg="taam">' + esc(this.t('taam')) + '</button>' : '') +
      (tanakhBook ? '<button class="sf-tb' + (v.rashi ? ' on' : '') + '" data-tg="rashi">' + esc(this.t('rashi')) + '</button>' : '') + '</div>';
    // v241 (the user Nov 8 3:56 PM): Gemara text and its tzuras hadaf in one screen — a טעקסט / צורת הדף switch on every amud
    var tzM = null;
    if (!this.o.compact && window.GemaraDaf && cats.indexOf('Bavli') >= 0) {
      var tzm = /(\d+)([ab])$/.exec(d.sectionRef || d.ref || v.ref || ''), tzMas = d.indexTitle || d.book;
      if (tzm && window.GemaraDaf.inRange(tzMas, +tzm[1], tzm[2])) tzM = { m: tzMas, d: +tzm[1], a: tzm[2] };
    }
    var tzP = null; /*v274cs*/ if (!tzM && !this.o.compact && window.TZP_OFF !== 1) { var tzT = d.indexTitle || d.book || '', tzC = parseInt((d.sections || [])[0], 10); // v274 (the user Nov 9 8:31 AM "the tzuras hadaf by Chumash Rashi … and by the Shulchan Aruch")
      var tzSA = { 'Shulchan Arukh, Orach Chayim': 'OC', "Shulchan Arukh, Yoreh De'ah": 'YD', 'Shulchan Arukh, Even HaEzer': 'EH', 'Shulchan Arukh, Choshen Mishpat': 'CM' };
      if (tzC && isTorah) tzP = { k: 'ch', b: tzT, p: tzC, v: parseInt((d.sections || [])[1], 10) || 1 }; else if (tzC && tzSA[tzT]) tzP = { k: 'sa', c: tzSA[tzT], s: tzC }; /*v275tur*/ else if (tzC && tzT === 'Tur') { var tzTu = { 'Tur, Orach Chayim': 'T_OC', 'Tur, Yoreh Deah': 'T_YD', "Tur, Yoreh De'ah": 'T_YD', 'Tur, Even HaEzer': 'T_EH', 'Tur, Choshen Mishpat': 'T_CM' }[d.book]; if (tzTu) tzP = { k: 'sa', c: tzTu, s: tzC }; } /*v275tur*/ } /*v274cs*/
    // v244 (the user Nov 8 5:36 PM "three options when I go into Gemara: Gemara, Tzuras HaDaf, and Yiddish taytsh"): גמרא / צורת הדף (typed) / אידיש טייטש
    var pvk = tzM ? ls('kh_sefpv', 't') : 't'; if (pvk !== 'p' && !(pvk === 'y' && window.TypedDaf)) pvk = 't';
    var pv = pvk === 'p', yv = pvk === 'y', yi_ = this.yi();
    var pvB = function (k, ic, y, e) { return '<button class="sf-pvb' + (pvk === k ? ' on' : '') + '" data-pv="' + k + '"><span class="ic">' + ic + '</span>' + (yi_ ? y : e) + '</button>'; };
    var pvBar = tzM ? '<div class="sf-pv sf-pv3">' + pvB('t', '📖', 'גמרא', 'Gemara') + pvB('p', '📜', 'צורת הדף', 'Page view') + (window.TypedDaf ? pvB('y', '🗣', 'אידיש טייטש', 'Yiddish') : '') + '</div><div class="sf-page"' + (pv ? '' : ' style="display:none"') + '></div><div class="sf-yt" style="font-size:' + Math.round(fs * 0.86) + 'px' + (yv ? '' : ';display:none') + '"></div>' : '';
    if (tzP) { /*v274cs*/ pvk = ls('kh_sefpv2', 't') === 'p' ? 'p' : 't'; pv = pvk === 'p'; yv = false;
      pvBar = '<div class="sf-pv">' + pvB('t', '📖', 'טעקסט', 'Text') + pvB('p', '📜', 'צורת הדף', 'Page view') + '</div><div class="sf-page"' + (pv ? '' : ' style="display:none"') + '></div>'; } /*v274cs*/
    /*tursa3*/ var tsK = tzP && tzP.k === 'sa' ? (/^T_/.test(tzP.c) ? 'tur' : 'sa') : '', tsX = null; // tursa3 (the user Nov 10 1:31 PM "three options for both"): 🗣 אידיש / 📄 רעגולער / 📜 צורת הדף on every siman of the טור and of the שולחן ערוך
    if (tsK) { var tsM = ls('kh_sefpv3', {}) || {}; pvk = v.pv || tsM[tsK] || (ls('kh_sefpv2', 't') === 'p' ? 'p' : 't'); if (!/^[ytp]$/.test(pvk)) pvk = 't'; if (v.pv) { tsM[tsK] = pvk; lss('kh_sefpv3', tsM); delete v.pv; }
      pv = pvk === 'p'; yv = pvk === 'y'; var tsC = tzP.c.replace(/^T_/, ''), tsCh = { OC: 'אורח חיים', YD: 'יורה דעה', EH: 'אבן העזר', CM: 'חושן משפט' }[tsC] || '';
      tsX = tsK === 'sa' ? { OC: 'Tur, Orach Chayim', YD: 'Tur, Yoreh Deah', EH: 'Tur, Even HaEzer', CM: 'Tur, Choshen Mishpat' }[tsC] : { OC: 'Shulchan Arukh, Orach Chayim', YD: "Shulchan Arukh, Yoreh De'ah", EH: 'Shulchan Arukh, Even HaEzer', CM: 'Shulchan Arukh, Choshen Mishpat' }[tsC];
      pvBar = '<div class="tsx-hd">' + (tsK === 'tur' ? '📘 ' + (yi_ ? 'טור' : 'Tur') : '📗 ' + (yi_ ? 'שולחן ערוך (מחבר)' : 'Shulchan Aruch')) + (yi_ && tsCh ? ' · ' + tsCh : '') + '</div>' +
        '<div class="sf-pv sf-pv3 tsx-pv">' + pvB('y', '🗣', 'אידיש', 'Yiddish') + pvB('t', '📄', 'רעגולער', 'Text') + pvB('p', '📜', 'צורת הדף', 'Page view') + '</div>' +
        (tsX ? '<div class="tsx-xl"' + (pv ? ' style="display:none"' : '') + '><button class="tsx-xb" data-tsx="1">📖 ' + (yi_ ? 'זעלבע סימן אין ' + (tsK === 'sa' ? 'טור' : 'שו״ע') : 'Same siman in the ' + (tsK === 'sa' ? 'Tur' : 'Shulchan Aruch')) + ' ‹</button></div>' : '') +
        '<div class="sf-page"' + (pv ? '' : ' style="display:none"') + '></div><div class="sf-yt tsx-yt" style="font-size:' + Math.round(fs * 0.86) + 'px' + (yv ? '' : ';display:none') + '"></div>'; } /*tursa3*/
    var h = (this.o.compact ? '<div class="sf-ctitle sf-heb">' + esc(title) + '</div>' : '') + nav('sf-navtop') + pvBar + tools +
      '<div class="sf-text" style="font-size:' + fs + 'px' + (pv || yv ? ';display:none' : '') + '"><div class="sf-body"></div></div>' + nav('sf-navbot') + '<div class="sf-src">' + esc(this.t('src')) + (tzM ? (this.yi() ? ' · צורת הדף: גמרא, רש״י און תוספות פון ספריא' : ' · Page: Gemara, Rashi and Tosafos from Sefaria') : '') + '</div>';
    this.root.innerHTML = h;
    var tzpGo = function (box) { /*v274cs*/ var hint = self._tzpHint; self._tzpHint = null; loadTzp().then(function (T) { if (box.isConnected) T.inline(box, tzP, { page: hint, go: function (ref, hn) { self._tzpHint = hn || null; self.replace({ v: 'text', ref: ref, rashi: v.rashi, pv: tsK ? 'p' : undefined /*tursa3*/ }); } }); }, function () { box.innerHTML = '<div class="sf-empty">' + esc(self.t('err')) + '</div>'; }); }; /*v274cs*/
    if (pv && tzP) tzpGo(this.root.querySelector('.sf-page')); else /*v274cs*/
    if (pv) window.GemaraDaf.inline(this.root.querySelector('.sf-page'), tzM.m, tzM.d, tzM.a);
    if (yv && tzM /*tursa3*/) window.TypedDaf.taytsh(this.root.querySelector('.sf-yt'), tzM.m, tzM.d, tzM.a);
    var body = this.root.querySelector('.sf-body');
    var heText = he ? he.text : null, enText = env ? env.text : null;
    if (heText == null || (Array.isArray(heText) && !heText.length) || heText === '') {
      body.innerHTML = '<div class="sf-empty">' + esc(this.t('noText')) + '</div>';
    }
    var talmud = (d.addressTypes || [])[0] === 'Talmud';
    var draw = function (rashi) {
      if (heText == null) return;
      var segs = Array.isArray(heText) ? heText : [heText];
      var ens = Array.isArray(enText) ? enText : (enText ? [enText] : []);
      var out = '';
      segs.forEach(function (s, i) {
        var num = self.yi() ? heNum(i + 1) : String(i + 1);
        var inner = Array.isArray(s)
          ? s.map(function (x) { return Array.isArray(x) ? x.map(function (y) { return clean(y, noTaam); }).join(' ') : clean(x, noTaam); }).filter(Boolean).map(function (x) { return '<span class="sf-sub">' + x + '</span>'; }).join('')
          : clean(s, noTaam);
        if (!inner) return;
        out += '<p class="sf-seg' + (talmud ? ' sf-tal' : '') + '" data-i="' + i + '"' /*v281yt*/ + '><span class="sf-n">' + esc(num) + '</span> ' + inner + '</p>';
        if (ens[i]) out += '<p class="sf-en" dir="ltr">' + (Array.isArray(ens[i]) ? ens[i].map(function (x) { return clean(x); }).join(' ') : clean(ens[i])) + '</p>';
        if (rashi && rashi[i] && rashi[i].length) {
          var rs = Array.isArray(rashi[i]) ? rashi[i] : [rashi[i]];
          out += '<div class="sf-rashi" data-i="' + i + '"' /*v281yt*/ + '><span class="sf-rl">' + esc(self.t('rashi')) + '</span>' + rs.map(function (x) { return '<p>' + clean(x) + '</p>'; }).join('') + '</div>';
        }
      });
      body.innerHTML = out || '<div class="sf-empty">' + esc(self.t('noText')) + '</div>';
      if (out && !tzM && !self.o.compact && window.YTALL_OFF !== 1) loadYta().then(function (Y) { if (body.isConnected) Y.decorate(body, d, v); }, function () {}); /*v281yt*/
    };
    var loadRashi = function () {
      var chap = (d.sections || [])[0];
      var rref = 'Rashi on ' + (d.indexTitle || d.book) + ' ' + chap;
      body.insertAdjacentHTML('afterbegin', '<div class="sf-rload sf-dim">' + esc(self.t('rashi')) + '…</div>');
      return apiText(rref, false).then(function (r) {
        if (!alive() || !v.rashi) return;
        var rv = (r.versions || [])[0]; var rt = rv && rv.text;
        if (Array.isArray(rt) && d.sections && d.sections.length > 1) { var from = (d.sections[1] || 1) - 1; rt = rt.slice(from, from + (Array.isArray(heText) ? heText.length : 1)); }
        draw(Array.isArray(rt) ? rt : null);
      }, function () { if (alive()) { draw(null); body.insertAdjacentHTML('afterbegin', '<div class="sf-rload sf-dim">' + esc(self.t('err')) + '</div>'); } });
    };
    draw(null);
    var p = v.rashi && tanakhBook ? loadRashi() : null;

    var self2 = this;
    this.root.querySelectorAll('[data-nav]').forEach(function (b) { b.onclick = function () { self2.replace({ v: 'text', ref: b.getAttribute('data-nav'), rashi: v.rashi }); }; });
    this.root.querySelectorAll('[data-fs]').forEach(function (b) {
      b.onclick = function () { var dd = ls('kh_seffsd', 0) + 2 * (+b.getAttribute('data-fs')); var nf = (+self.o.fontPx || 24) + dd; if (nf < 14 || nf > 56) return; lss('kh_seffsd', dd); self.root.querySelector('.sf-text').style.fontSize = nf + 'px'; };
    });
    this.root.querySelectorAll('[data-tg]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-tg');
        if (k === 'taam') { lss('kh_seftaam', !ls('kh_seftaam', false)); self.remember(); self.show(true); return; }
        v.rashi = !v.rashi; if (isTorah) lss('kh_sefrashi', v.rashi); b.classList.toggle('on', v.rashi);
        if (v.rashi) loadRashi(); else draw(null);
      };
    });
    if (tsK) { var tzyGo = function (box) { loadTzp().then(function (T) { if (box.isConnected && T.taytsh) T.taytsh(box, tzP); else if (box.isConnected) box.innerHTML = '<div class="sf-empty">דער טייטש ווערט נאך געטייטשט — עס קומט באלד.</div>'; }, function () { box.innerHTML = '<div class="sf-empty">' + esc(self.t('err')) + '</div>'; }); }; /*tursa3*/
      if (yv) tzyGo(this.root.querySelector('.sf-yt'));
      this.root.querySelectorAll('[data-pv]').forEach(function (b) {
        b.onclick = function () { var k = b.getAttribute('data-pv'); if (!/^[ytp]$/.test(k)) k = 't'; var M = ls('kh_sefpv3', {}) || {}; M[tsK] = k; lss('kh_sefpv3', M);
          var pg = self.root.querySelector('.sf-page'), tx = self.root.querySelector('.sf-text'), yt = self.root.querySelector('.sf-yt'), xl = self.root.querySelector('.tsx-xl');
          self.root.querySelectorAll('[data-pv]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-pv') === k); });
          if (pg) pg.style.display = k === 'p' ? '' : 'none'; if (tx) tx.style.display = k === 't' ? '' : 'none'; if (yt) yt.style.display = k === 'y' ? '' : 'none'; if (xl) xl.style.display = k === 'p' ? 'none' : '';
          if (k === 'p' && pg && !pg.firstChild) tzpGo(pg); if (k === 'y' && yt && !yt.firstChild) tzyGo(yt); };
      });
      var tsxb = this.root.querySelector('[data-tsx]'); if (tsxb && tsX) tsxb.onclick = function () { var on = self.root.querySelector('[data-pv].on'), cur = on ? on.getAttribute('data-pv') : 't'; self.replace({ v: 'text', ref: tsX + ' ' + tzP.s, pv: cur }); };
    } else /*tursa3*/
    if (tzP) this.root.querySelectorAll('[data-pv]').forEach(function (b) { /*v274cs*/
      b.onclick = function () { var k = b.getAttribute('data-pv') === 'p' ? 'p' : 't'; lss('kh_sefpv2', k); var pg = self.root.querySelector('.sf-page'), tx = self.root.querySelector('.sf-text');
        self.root.querySelectorAll('[data-pv]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-pv') === k); }); if (pg) pg.style.display = k === 'p' ? '' : 'none'; if (tx) tx.style.display = k === 't' ? '' : 'none';
        if (k === 'p' && pg && !pg.firstChild) tzpGo(pg); };
    }); /*v274cs*/
    if (tzM) this.root.querySelectorAll('[data-pv]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-pv'); if (k !== 'p' && k !== 'y') k = 't'; lss('kh_sefpv', k);
        var pg = self.root.querySelector('.sf-page'), tx = self.root.querySelector('.sf-text'), yt = self.root.querySelector('.sf-yt');
        self.root.querySelectorAll('[data-pv]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-pv') === k); });
        if (pg) pg.style.display = k === 'p' ? '' : 'none'; if (tx) tx.style.display = k === 't' ? '' : 'none'; if (yt) yt.style.display = k === 'y' ? '' : 'none';
        if (k === 'p' && pg && !pg.firstChild) window.GemaraDaf.inline(pg, tzM.m, tzM.d, tzM.a);
        if (k === 'y' && yt && !yt.firstChild && window.TypedDaf) window.TypedDaf.taytsh(yt, tzM.m, tzM.d, tzM.a);
      };
    });
    if (!this.o.compact && window.ShtetlAutoScroll && this.o.autoscroll !== false && this.c.isConnected && (typeof this.o.active !== 'function' || this.o.active())) { window.ShtetlAutoScroll.attach(scrollParent(this.c)); this._as = true; } // v158: only while this sefer is really on screen
    return p;
  };

  var ytaP = null; /*v281yt*/ function loadYta() { if (window.YtAll) return Promise.resolve(window.YtAll); if (ytaP) return ytaP; var me = document.querySelector('script[src*="seforim/seforim.js"]'), q = me ? (/\?v=([^&]+)/.exec(me.getAttribute('src')) || [])[1] : ''; ytaP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = '/seforim/ytall.js' + (q ? '?v=' + q : ''); s.onload = function () { window.YtAll ? res(window.YtAll) : rej(new Error('yta')); }; s.onerror = function (e) { ytaP = null; rej(e); }; document.head.appendChild(s); }); return ytaP; } /*v281yt*/
  Lib.prototype.vShelf = function (v, alive) { /*v282ch*/
    var self = this; this.root.innerHTML = this.skel('tiles');
    return loadShelves().then(function (S) { if (alive()) S.render(self, v); }, function (e) { if (alive()) self.errBox(self.root, e, function () { self.show(); }); });
  }; /*v282ch*/
  var shP = null; function loadShelves() { if (window.SefShelves) return Promise.resolve(window.SefShelves); if (shP) return shP; var me = document.querySelector('script[src*="seforim/seforim.js"]'), q = me ? (/\?v=([^&]+)/.exec(me.getAttribute('src')) || [])[1] : ''; /*v282ch*/
    shP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = '/seforim/shelves.js' + (q ? '?v=' + q : ''); s.onload = function () { window.SefShelves ? res(window.SefShelves) : rej(new Error('shelves')); }; s.onerror = function (e) { shP = null; rej(e); }; document.head.appendChild(s); });
    return shP; } /*v282ch*/
  var tzpP = null; /*v274cs*/
  function loadTzp() { if (window.TzPage) return Promise.resolve(window.TzPage); if (tzpP) return tzpP; var me = document.querySelector('script[src*="seforim/seforim.js"]'), q = me ? (/\?v=([^&]+)/.exec(me.getAttribute('src')) || [])[1] : '';
    tzpP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = '/seforim/tzpage.js' + (q ? '?v=' + q : ''); s.onload = function () { window.TzPage ? res(window.TzPage) : rej(new Error('tzp')); }; s.onerror = function (e) { tzpP = null; rej(e); }; document.head.appendChild(s); });
    return tzpP; } /*v274cs*/
  /* ---------- scroll helpers ---------- */
  function scrollParent(el) {
    for (var n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      var s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return window;
  }
  function getScroll(sc) { return sc === window ? (window.scrollY || document.documentElement.scrollTop) : sc.scrollTop; }
  function setScroll(sc, y) { if (sc === window) window.scrollTo(0, y || 0); else sc.scrollTop = y || 0; }

  /* ================================================================
     Auto-scroll (shared control)
     ================================================================ */
  var AS = (function () {
    var root = null, ui = null, on = false, raf = 0, lastT = 0, acc = 0, lock = null, touching = false, stuck = 0; var contAt = 0; /*v252n*/
    var STEPS = [6, 10, 15, 21, 28, 37, 48, 62, 80, 105];
    function val() { var v = +ls('kh_ascroll', 30); return isFinite(v) && v >= 1 && v <= 100 ? v : 30; }
    function pxs() { var v = val(); var i = Math.min(9, Math.floor((v - 1) / 10)), f = ((v - 1) % 10) / 10; return STEPS[i] + (STEPS[Math.min(9, i + 1)] - STEPS[i]) * f; }
    function lab() { return String(Math.min(10, Math.floor((val() - 1) / 10) + 1)); }
    function wake() { try { if (navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener && l.addEventListener('release', function () { lock = null; }); }, function () {}); } catch (e) {} }
    function unwake() { try { if (lock) lock.release(); } catch (e) {} lock = null; }
    function vis() { if (document.visibilityState === 'visible' && on) wake(); }
    function frame(t) {
      if (!on) return;
      var dt = lastT ? Math.min(100, t - lastT) : 16; lastT = t;
      if (!touching) {
        acc += pxs() * dt / 1000;
        if (acc >= 1) {
          var step = Math.floor(acc); acc -= step;
          var before = getScroll(root);
          if (root === window) window.scrollBy(0, step); else root.scrollTop += step;
          if (getScroll(root) === before) { if (++stuck > 90) { var nx = document.querySelector('.sf-navbot .sf-next'); if (nx && nx.isConnected && nx.offsetParent !== null) { stuck = 0; contAt = Date.now(); pause(); nx.click(); } else pause(); } } else stuck = 0; /*v252n: at the end of a chapter / amud the auto-scroll goes on to the next one*/
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function play() { if (on || !root) return; on = true; lastT = 0; acc = 0; stuck = 0; wake(); raf = requestAnimationFrame(frame); paint(); }
    function pause() { on = false; cancelAnimationFrame(raf); unwake(); paint(); }
    function paint() {
      if (!ui) return;
      ui.classList.toggle('sf-as-on', on);
      ui.querySelector('.sf-as-pp').textContent = on ? '⏸' : '▶';
      ui.querySelector('.sf-as-n').textContent = lab();
      ui.querySelector('.sf-as-r').value = val();
    }
    function setv(v) { v = Math.max(1, Math.min(100, Math.round(v))); lss('kh_ascroll', v); paint(); }
    function tapText(e) {
      return; // v5: words never react to a tap (the user 4:27) — only the real buttons do
      if (!ui || !ui.classList.contains('sf-as-open')) return;
      if (e.target.closest('button, a, input, select, textarea, label, .sf-as, [data-go], [data-nav]')) return;
      on ? pause() : play();
    }
    function ts() { touching = true; } function te() { touching = false; lastT = 0; }
    function build() {
      ui = document.createElement('div');
      ui.className = 'sf-as'; ui.dir = 'ltr';
      ui.innerHTML = '<button class="sf-as-pp" aria-label="auto scroll">▶</button>' +
        '<div class="sf-as-panel"><button class="sf-as-m" aria-label="slower">−</button><span class="sf-as-n">3</span><button class="sf-as-p" aria-label="faster">+</button>' +
        '<input class="sf-as-r" type="range" min="1" max="100" step="1"><button class="sf-as-x" aria-label="close">✕</button></div>';
      ui.querySelector('.sf-as-pp').onclick = function (e) { e.stopPropagation(); ui.classList.add('sf-as-open'); on ? pause() : play(); };
      ui.querySelector('.sf-as-m').onclick = function (e) { e.stopPropagation(); setv(val() - 10); };
      ui.querySelector('.sf-as-p').onclick = function (e) { e.stopPropagation(); setv(val() + 10); };
      ui.querySelector('.sf-as-r').oninput = function (e) { setv(+e.target.value); };
      ui.querySelector('.sf-as-x').onclick = function (e) { e.stopPropagation(); pause(); ui.classList.remove('sf-as-open'); };
      document.body.appendChild(ui); paint();
    }
    return {
      attach: function (r) {
        this.detach();
        root = r && r !== document && r !== document.body && r !== document.documentElement ? r : window;
        build();
        if (contAt && Date.now() - contAt < 20000) { contAt = 0; setTimeout(function () { if (ui && root) { ui.classList.add('sf-as-open'); play(); } }, 1200); } /*v252n*/
        document.addEventListener('click', tapText, true);
        document.addEventListener('touchstart', ts, { passive: true }); document.addEventListener('touchend', te, { passive: true });
        document.addEventListener('visibilitychange', vis);
      },
      detach: function () {
        pause();
        if (ui && ui.parentNode) ui.parentNode.removeChild(ui);
        ui = null; root = null;
        document.removeEventListener('click', tapText, true);
        document.removeEventListener('touchstart', ts); document.removeEventListener('touchend', te);
        document.removeEventListener('visibilitychange', vis);
      },
      running: function () { return on; },
      play: play, pause: pause
    };
  })();
  window.ShtetlAutoScroll = AS;

  /* ================================================================
     Public API
     ================================================================ */
  window.ShtetlSeforim = {
    getJSON: getJSON, // v244: the typed tzuras hadaf (tzdaf_typed.js) reads Sefaria through the same cache
    render: function (container, opts) {
      var lib = new Lib(container, opts);
      if (!lib.o.compact) main = lib;
      lib.stack = [{ v: 'home' }]; lib.show();
      return lib;
    },
    openRef: function (container, ref, opts) {
      var lib = new Lib(container, opts);
      if (!lib.o.compact) main = lib;
      lib.stack = [{ v: 'open', ref: String(ref || '').trim(), rashi: (opts && opts.rashi === true) ? true : undefined }];
      lib.show();
      return lib;
    },
    back: function () { if (!main || !main.c.isConnected) return false; return main.back(); },
    close: function () { AS.detach(); },
    _heNum: heNum
  };
})();
