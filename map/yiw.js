/* v200: the tile helper — turns every name in a map tile into Yiddish letters off the main thread */
importScripts('./yistreets.js?v=yi6');
self.onmessage = function (e) {
  var d = e.data, out = d.buf;
  try { out = self.YiStreets.rewriteTile(d.buf, d.z, d.x, d.y); } catch (err) { out = d.buf; }
  self.postMessage({ id: d.id, buf: out }, [out]);
};
