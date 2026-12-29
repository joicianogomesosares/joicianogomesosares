// Serve uma pasta em http://127.0.0.1, numa porta livre, só enquanto o programa que chamou estiver rodando.
const http = require('http'), fs = require('fs'), path = require('path');
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.json': 'application/json' };
exports.DIST = path.resolve(process.env.SITE_DIST || path.join(__dirname, '../dist'));
exports.serve = dir => new Promise(pronto => {
  const s = http.createServer((q, r) => { const f = path.join(dir, path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e || !f.startsWith(dir)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream', 'Content-Length': b.length }); r.end(b); }); });
  s.listen(0, '127.0.0.1', () => { s.unref(); pronto('http://127.0.0.1:' + s.address().port + '/index.html'); });
});
