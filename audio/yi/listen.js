/* Yiddish listen buttons: ready-made audio files (/audio/yi/<id>.mp3, listed in index.json). A computer voice, made once.
   YA.mount(box, id) puts a play button inside box when a file exists for id; nothing is shown otherwise. */
(function () {
  var idx = null, loading = null, au = null, cur = null;
  function load() { if (idx) return Promise.resolve(idx); if (!loading) loading = fetch('/audio/yi/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { idx = j; return j; }).catch(function () { loading = null; return {}; }); return loading; }
  function label(b, on) { b.textContent = on ? '⏸ אפשטעלן' : '▶ הערט אויף אידיש'; }
  function stop() { if (au) au.pause(); if (cur) label(cur, false); }
  function mount(box, id) {
    if (!box) return; box.setAttribute('data-ya', id); box.textContent = '';
    if (cur && !cur.isConnected) stop();
    load().then(function (j) {
      if (box.getAttribute('data-ya') !== id || !j[id]) return;
      box.textContent = '';
      var b = document.createElement('button'); b.type = 'button'; label(b, false);
      b.style.cssText = 'display:block;width:100%;margin:8px 0 2px;padding:12px;border:0;border-radius:12px;background:#1f5fbf;color:#fff;font:700 17px/1.3 inherit;font-family:inherit;cursor:pointer';
      var n = document.createElement('small'); n.textContent = 'קאמפיוטער קול'; n.style.cssText = 'display:block;text-align:center;opacity:.65;margin-bottom:8px';
      b.onclick = function (e) {
        e.stopPropagation();
        if (cur === b && au && !au.paused) return stop();
        if (!au) { au = new Audio(); au.onended = function () { if (cur) label(cur, false); }; au.ontimeupdate = function () { if (cur && !cur.isConnected) stop(); }; }
        if (cur !== b) { stop(); au.src = '/audio/yi/' + encodeURIComponent(id) + '.mp3?v=' + j[id]; cur = b; }
        try { if (window.stopMedia) window.stopMedia(); } catch (x) {}
        label(b, true); au.play().catch(function () { label(b, false); });
      };
      box.appendChild(b); box.appendChild(n);
    });
  }
  window.addEventListener('hashchange', stop);
  window.YA = { mount: mount, stop: stop };
})();
