// Servidor local dos filmes. Uso: node servidor.mjs <pasta de materiais> <node_modules> [porta]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const [mat, nm, porta = 8123] = process.argv.slice(2), aqui = path.dirname(fileURLToPath(import.meta.url)); const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const R = [['/mat/', path.resolve(mat)], ['/nm/', path.resolve(nm)], ['/site/', path.join(aqui, '../site')], ['/', aqui]];
http.createServer((q, s) => { const p = decodeURIComponent(q.url.split('?')[0]), [a, d] = R.find(r => p.startsWith(r[0])), f = path.join(d, p.slice(a.length)); if (!f.startsWith(d) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s); }).listen(+porta, '127.0.0.1');
