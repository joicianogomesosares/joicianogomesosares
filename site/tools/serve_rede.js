// Servidor local do site da internet: roda o porteiro e as funções de verdade (as mesmas que vão para o Netlify) contra os arquivos de site/rede.
//   node site/tools/serve_rede.js [porta]     escreve no terminal o endereço e o convite de quem administra
// Em testes: const { serveRede } = require('./serve_rede'); const { url, adm, fecha } = await serveRede();
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const RAIZ = path.resolve(__dirname, '../..'), REDE = path.join(RAIZ, 'site/rede');
exports.serveRede = async (porta = 0, segredo) => {
  const env = { SEGREDO_CONVITES: segredo === undefined ? crypto.randomBytes(32).toString('hex') : segredo }; globalThis.Netlify = { env: { get: k => env[k], has: k => k in env } };
  // o armazenamento dos convites, numa pasta temporária
  const { BlobsServer } = await import('@netlify/blobs/server'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'convites-')), token = crypto.randomBytes(8).toString('hex'), bs = new BlobsServer({ directory: dir, token, logger: () => {} }), end = await bs.start(), bu = 'http://localhost:' + end.port;
  globalThis.netlifyBlobsContext = Buffer.from(JSON.stringify({ edgeURL: bu, uncachedEdgeURL: bu, siteID: 'local', deployID: 'local', token })).toString('base64');
  const porteiro = (await import(path.join(RAIZ, 'netlify/edge-functions/porteiro.js'))).default, funs = await Promise.all(['convite', 'busca'].map(n => import(path.join(RAIZ, 'netlify/functions', n + '.mjs'))));
  const estatico = async u => { const f = path.join(REDE, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); if (!f.startsWith(REDE + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return new Response('não há', { status: 404 }); return new Response(fs.readFileSync(f), { status: 200, headers: { 'content-type': 'application/octet-stream', etag: '"x"' } }); };
  const seguinte = (req, u) => async () => { const m = funs.find(f => [].concat(f.config.path).includes(u.pathname) && f.config.method === req.method); return m ? m.default(req, { waitUntil: p => p }) : estatico(u); };
  const s = http.createServer(async (q, r) => {
    try {
      const u = new URL(q.url, 'http://' + q.headers.host), corpo = ['GET', 'HEAD'].includes(q.method) ? undefined : await new Promise(ok => { const p = []; q.on('data', d => p.push(d)); q.on('end', () => ok(Buffer.concat(p))); });
      const req = new Request(u, { method: q.method, headers: Object.entries(q.headers).filter(([k]) => !k.startsWith(':')).map(([k, v]) => [k, [].concat(v).join(', ')]), body: corpo }), res = await porteiro(req, { next: seguinte(req, u) });
      r.writeHead(res.status, Object.fromEntries(res.headers)); if (q.method === 'HEAD' || !res.body) return r.end(); r.end(Buffer.from(await res.arrayBuffer()));
    } catch (e) { console.error(q.method, q.url, e); r.writeHead(500); r.end(); }
  });
  s.keepAliveTimeout = 120000;   // com o computador ocupado, a pausa entre dois pedidos passa dos 5 segundos do padrão, e o teste cairia por nada
  await new Promise(ok => s.listen(porta, '127.0.0.1', ok)); const url = 'http://localhost:' + s.address().port + '/';
  const { fazConvite, ADM } = await import(path.join(RAIZ, 'site/porta/sessao.mjs')), adm = segredo === '' ? '' : url + '#convite=' + await fazConvite(env.SEGREDO_CONVITES, ADM);
  return { url, adm, env, fecha: async () => { s.close(); await bs.stop().catch(() => {}); fs.rmSync(dir, { recursive: true, force: true }); } };
};
if (require.main === module) exports.serveRede(+process.argv[2] || 0).then(({ url, adm }) => console.log('site em ' + url + '\nconvite de quem administra: ' + adm));
