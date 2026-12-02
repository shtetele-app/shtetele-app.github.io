/* world/near.js — worldwide "לעבן מיר" tiles for shuls + mikvaos (built weekly by world_make.py).
   The phone picks its own tiles from static files; its position is never sent anywhere (only tile file names are fetched,
   and a tile is 5°×5° — or 1°×1° in the dense cells listed in index.split — so the request reveals only a rough region,
   the same as any static file; nothing about the exact spot).
   Usage:  ShtetlWorld.load(lat, lon, km) → Promise<{s:[shul items], m:[mikveh items]}>  (items already deduped against data/shuls.json)
   Records follow data/shuls.json items: id,k,a("w"),yi,en,addr,lat,lon,ph,src,chk,g,conf,nu + cc, city, o; empty fields are omitted. */
window.ShtetlWorld = (function () {
  var BASE = '/data/world/tiles/', idx = null, tiles = {};
  function getJSON(u) { return fetch(u, { cache: 'default' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function index() { return idx ? Promise.resolve(idx) : getJSON(BASE + 'index.json').then(function (j) { idx = j || { split: [], t5: {}, t1: {} }; return idx; }); }
  function tile(u) { if (!tiles[u]) tiles[u] = getJSON(u); return tiles[u]; }
  function urls(ix, lat, lon, km) {
    var dLat = km / 111, dLon = km / (111 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
    var la0 = lat - dLat, la1 = lat + dLat, lo0 = lon - dLon, lo1 = lon + dLon, out = [], split = {};
    (ix.split || []).forEach(function (k) { split[k] = 1; });
    for (var a = Math.floor(la0 / 5) * 5; a <= la1; a += 5) for (var b = Math.floor(lo0 / 5) * 5; b <= lo1; b += 5) {
      var bb = ((b + 180) % 360 + 360) % 360 - 180, k5 = a + '_' + bb;
      if (split[k5]) {
        for (var c = Math.max(a, Math.floor(la0)); c <= Math.min(a + 4, la1); c++) for (var d = Math.max(b, Math.floor(lo0)); d <= Math.min(b + 4, lo1); d++) {
          var dd = ((d + 180) % 360 + 360) % 360 - 180, k1 = c + '_' + dd;
          if (ix.t1 && ix.t1[k1]) out.push(BASE + '1/' + k1 + '.json');
        }
      } else if (ix.t5 && ix.t5[k5]) out.push(BASE + '5/' + k5 + '.json');
    }
    return out;
  }
  function load(lat, lon, km) {
    km = km || 80;
    return index().then(function (ix) {
      return Promise.all(urls(ix, lat, lon, km).map(tile)).then(function (ts) {
        var s = [], m = [];
        ts.forEach(function (t) { if (t) { s = s.concat(t.s || []); m = m.concat(t.m || []); } });
        return { s: s, m: m };
      });
    });
  }
  return { load: load, _urls: function (lat, lon, km) { return index().then(function (ix) { return urls(ix, lat, lon, km || 80); }); } };
})();
