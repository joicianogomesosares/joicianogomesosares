// Usa um convite e devolve o cookie da sessão, no feitio que o Playwright espera. Só para os testes.
const abertas = [];
exports.entra = async (url, convite) => {
  const c = /([a-z0-9]{2,16}\.[\w-]{32})\s*$/.exec(convite)[1], r = await fetch(new URL('/entrar', url), { method: 'POST', headers: { 'x-leitura': '1', 'content-type': 'application/json' }, body: JSON.stringify({ c }) });
  if (!r.ok) throw Error('convite recusado: ' + r.status + ' ' + await r.text()); const m = /^([^=]+)=([^;]+)/.exec(r.headers.get('set-cookie'));
  abertas.push([url, m[1] + '=' + m[2]]); return { name: m[1], value: m[2], url: new URL('/', url).href.replace(/^http:\/\/localhost:\d+/, 'https://localhost'), httpOnly: true, secure: true, sameSite: 'Lax' };
};
/* devolve as vagas de aparelho que este programa ocupou, e só elas: quem lê não perde a entrada por causa de um teste */
exports.sai = () => Promise.all(abertas.splice(0).map(([u, cookie]) => fetch(new URL('/sair', u), { method: 'POST', headers: { cookie, 'x-leitura': '1', 'content-type': 'application/json' }, body: '{}' }).catch(() => {})));
/* O embaralhamento de um site que já está no ar: abre a base com a sessão e compara com o texto comum, letra por letra. Devolve também a lista de arquivos. */
exports.mapaDe = async (url, cookie, D) => {
  const zlib = require('zlib'), crypto = require('crypto'), h = { cookie: cookie.name + '=' + cookie.value, 'x-leitura': '1' }, Q = 262144 + 16, t = await (await fetch(url, { headers: h })).text(), base = /data-b="([^"]+)"/.exec(t)[1], k = Buffer.from((await (await fetch(new URL('/chave', url), { method: 'POST', headers: h, body: '{}' })).json()).k, 'base64');
  const b = Buffer.from(await (await fetch(new URL('/b/' + base, url), { headers: h })).arrayBuffer()), p = []; for (let i = 0; i * Q < b.length; i++) { const q = b.subarray(i * Q, i * Q + Q), iv = Buffer.alloc(12); iv.writeUInt32BE(i, 8); const d = crypto.createDecipheriv('aes-256-gcm', k, iv); d.setAuthTag(q.subarray(-16)); p.push(d.update(q.subarray(0, -16)), d.final()); }
  const z = zlib.inflateRawSync(Buffer.concat(p).subarray(4)), n = z.readUInt32LE(0), o = {}; let a = 4 + n; for (const [x, tam] of JSON.parse(z.subarray(4, a).toString())) { o[x] = z.subarray(a, a + tam); a += tam; }
  const E = JSON.parse(o.d.toString('latin1').replace(/[\x80-\xff]/g, c => String.fromCharCode(0xe000 + c.charCodeAt(0) - 128))), mapa = new Map();
  (function anda(e, d) { if (typeof e === 'string' && typeof d === 'string') { if (e.length === d.length) for (let i = 0; i < e.length; i++) { const c = e.charCodeAt(i); if (c >= 0xe000 && c < 0xe080) { const j = mapa.get(c & 127); if (j && j !== d[i]) throw Error('embaralhamento incoerente'); mapa.set(c & 127, d[i]); } } } else if (e && typeof e === 'object' && d) for (const k in e) anda(e[k], d[k]); })(E, D);
  return { mapa: [...mapa].map(([n, l]) => [l, n]), man: JSON.parse(o.m.toString()), base };
};
/* os textos do estudo, como estão no site comum */
exports.dados = dist => { const pag = require('fs').readFileSync(require('path').join(dist, 'index.html'), 'utf8'), dm = /window\.__P="([^"]+)";window\.__K="([^"]+)"/.exec(pag), kk = Buffer.from(dm[2]); return JSON.parse(Buffer.from(dm[1], 'base64').map((x, i) => x ^ kk[i % kk.length] ^ ((i * 31) & 255)).toString()); };
