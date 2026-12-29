const V = 'shtetl-v393';
const SHELL = ['/', '/styles.css?v=228', '/look6.css?v=373', '/app.js?v=' + V.slice(8), '/vs.js?v=349', '/ytfast.js?v=1', '/tzdaf_typed.js?v=382', '/fonts/tz-frank-m.woff2', '/fonts/tz-frank-b.woff2', '/fonts/rashi-400.woff2', '/gemara_daf.js?v=349', '/siddur/index.json', '/tzscan.js?s=1', '/tzline.js?l=5', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
const LAZY = ['/know/know.js', '/know/know.css', '/seforim/seforim.js', '/seforim/seforim.css', '/seforim/tzpage.js', '/seforim/shelves.js', '/seforim/ytall.js', '/siddur/siddur.js', '/siddur/siddur.css', '/recipes/recipes.js', '/recipes/recipes.css', '/music/music.js', '/music/music.css', '/places/places.js', '/places/places.css', '/tools/tools.js', '/tools/tools.css', '/tools/tzyz.js', '/tools/tzyz.css', '/browse/browse.js', '/browse/browse.css', '/arbet/arbet.js', '/arbet/arbet.css'].map((p) => p + '?v=' + V.slice(8)); /*v275fx*/ // section code loaded on first use, kept for offline (best effort: one missing file never stops the install)
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL).then(() => Promise.allSettled(LAZY.map((u) => c.add(u))))).then(() => self.skipWaiting())); }); /*v275fx*/
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== 'kh-api' && k !== 'kh-tiles' && k !== 'kh-scan' /*v275s*/ && k !== 'kh-notif' && k !== 'kh-know' /*v275fx*/).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // v219 (map offline, the user Nov 4): every map tile/font/sprite from the map's tile server is kept in "kh-tiles" (cache first) so a downloaded region and the route corridor work with no service; the cache keeps up to ~6000 tiles
  if (e.request.method === 'GET' && u.hostname === 'tiles.openfreemap.org') {
    e.respondWith(caches.open('kh-tiles').then((ca) => ca.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') { ca.put(e.request, r.clone()); if (Math.random() < 0.01) ca.keys().then((ks) => { if (ks.length > 6000) ks.slice(0, ks.length - 6000).forEach((k) => ca.delete(k)); }); } return r; }))));
    return;
  }
  // v275s: 📷 the printed Vilna page scans (Sefaria) — cache first, only the last 20 opened are kept ("kh-scan"); a scan that failed to show is deleted by the page
  if (e.request.method === 'GET' && u.hostname === 'manuscripts.sefaria.org' && u.pathname.startsWith('/vilna-romm/')) {
    e.respondWith(caches.open('kh-scan').then((ca) => ca.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') { ca.put(e.request, r.clone()).then(() => ca.keys()).then((ks) => { if (ks.length > 20) ks.slice(0, ks.length - 20).forEach((k) => ca.delete(k)); }).catch(() => {}); } return r; }))));
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/audio/') || u.pathname.startsWith('/eaudio/') || u.pathname.startsWith('/data/roundup_audio/') || u.pathname === '/api/au' || u.pathname === '/km-audio' || u.pathname.startsWith('/owner')) return; // v166: the owner page never touches the app's cache
  if (u.pathname.startsWith('/know/data/')) { /*v275fx*/ // וויסן data: once opened online it stays for offline across app versions (own cache; a newer file replaces the older copy)
    e.respondWith(caches.open('kh-know').then((ca) => ca.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); ca.keys().then((ks) => Promise.all(ks.filter((k) => new URL(k.url).pathname === u.pathname).map((k) => ca.delete(k)))).then(() => ca.put(e.request, c)); } return r; }).catch(() => ca.match(e.request, { ignoreSearch: true }).then((o) => o || new Response('', { status: 504 }))))));
    return;
  }
  const keyed = (r) => { const c = r.clone(); return c; };
  // v176 (audit): only the app's own pages are cached as navigations (home and /map/); any other page under '/' goes straight to the network, uncached
  if (e.request.mode === 'navigate' && !(u.pathname === '/' || u.pathname === '/index.html' || u.pathname === '/map' || u.pathname.startsWith('/map/'))) return;
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/yt/') || u.pathname.startsWith('/tx/') || e.request.mode === 'navigate' || u.pathname === '/config.js' || u.pathname === '/manifest.webmanifest' || u.pathname === '/data/roundup.json' || u.pathname === '/data/km_text.json' || u.pathname === '/data/roundup_audio.json' || u.pathname.startsWith('/data/')) { // v144: per-person videos network-first · v166 (the user 12:58 PM "I don't see that"): EVERY /data/ file (video index, search files, news) network-first, one cached copy per file
    // network first (always the newest), last good copy when offline
    const navKey = (p) => p.startsWith('/map') ? '/map/' : (p === '/' || p === '/index.html') ? '/' : p; // v168: each page keeps its own cached copy (opening /map/ no longer overwrites home)
    const key = e.request.mode === 'navigate' ? navKey(u.pathname) : u.pathname.startsWith('/data/') ? u.origin + u.pathname : u.origin + u.pathname + u.search.replace(/[?&]t=\d+/, '');
    const store = e.request.mode === 'navigate' ? V : 'kh-api';
    const old = () => caches.open(store).then((ca) => ca.match(key));
    const net = (e.request.mode === 'navigate' ? fetch(u.origin + u.pathname + u.search, { cache: 'no-store', credentials: 'same-origin' }) : (u.pathname.startsWith('/data/') && /\.json$/.test(u.pathname) ? fetch(u.origin + '/live' + u.pathname + u.search, { cache: 'no-cache' }).then((r) => (r.ok ? r : fetch(e.request, { cache: 'no-cache' }))).catch(() => fetch(e.request, { cache: 'no-cache' })) : fetch(e.request, u.pathname.startsWith('/data/') ? { cache: 'no-cache' } : undefined))).then((r) => { if (r.ok) { const c = keyed(r); caches.open(store).then((ca) => ca.put(key, c)); } return r; });
    // v166: a slow network on a cold open never leaves the page blank — after 9 s the last good copy answers (the fresh one still lands in the cache)
    const slow = new Promise((res) => setTimeout(() => old().then((r) => r && res(r)), 9000));
    e.respondWith(Promise.race([net, slow]).catch(() => old().then((r) => r || (e.request.mode === 'navigate' ? caches.match('/') : null) || new Response('{"items":[]}', { headers: { 'Content-Type': 'application/json' } }))));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit0) => { let hit = hit0;
    // v107 (audit): a .js/.css/.json never gets an HTML page (cached or fallback); offline -> any older copy of the same file, else a plain error
    const asset = /\.(js|css|json)$/.test(u.pathname); const html = (r) => r && /text\/html/.test(r.headers.get('content-type') || '');
    if (hit && asset && html(hit)) hit = null;
    const net = fetch(e.request).then((r) => { if (r.ok && !(asset && html(r))) { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); } return r; })
      .catch(() => hit || caches.match(e.request, { ignoreSearch: true }).then((o) => (o && !(asset && html(o)) ? o : new Response('', { status: 504 }))));
    return hit || net;
  }));
});

// ---- notifications (v5) ----
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { for (const c of cs) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } } return self.clients.openWindow(url); }));
});
// Android Chrome may wake an INSTALLED app now and then (its own schedule, often hours apart) — check for a new bulletin / news then
self.addEventListener('periodicsync', (e) => {
  if (e.tag !== 'shtetl-check') return;
  e.waitUntil((async () => {
    try {
      const c = await caches.open('kh-notif'); const r = await c.match('/notif-opts'); const o = r ? await r.json() : {}; const st = (await c.match('/notif-seen')) ? await (await c.match('/notif-seen')).json() : {};
      const yi = o.lang !== 'en';
      if (o.km) { const j = await (await fetch('/api/c/listen')).json(); const k = j.items && j.items[0]; if (k && k.d > Math.max(st.km || 0, o.kmSeen || 0)) { await self.registration.showNotification(yi ? '🆕 נייע נייעס בולעטין' : '🆕 New news bulletin', { body: yi ? 'דריקט צו הערן' : 'Tap to listen', icon: '/icons/icon-192.png', tag: 'shtetl-km', data: { url: '/#/km' } }); st.km = k.d; } }
      if (o.news) { const j = await (await fetch('/api/c/news')).json(); const n = j.items && j.items[0]; if (n && n.d > (st.news || 0)) { if (st.news) await self.registration.showNotification(yi ? '🆕 נייע נייעס' : '🆕 New news', { body: n.t, icon: '/icons/icon-192.png', tag: 'shtetl-news', data: { url: '/#/c/news' } }); st.news = n.d; } }
      await c.put('/notif-seen', new Response(JSON.stringify(st)));
    } catch (x) {}
  })());
});
