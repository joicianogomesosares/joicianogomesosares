// Convites: entrar, pegar a chave da leitura, sair, e a página de quem administra. Cada convite abre num número limitado de aparelhos.
import { getStore } from '@netlify/blobs';
import { CHAVE } from '../../site/porta/gerado/chave.mjs';
import { ADM, daCasa, fazConvite, fazSessao, json, leConvite, leSessao, SAI, segredo, sorte } from '../../site/porta/sessao.mjs';

const APARELHOS = 5, APARELHOS_ADM = 10;
const livro = () => getStore({ name: 'convites', consistency: 'strong' }), ficha = id => 'convite/' + id, vaga = (id, ap) => 'aparelho/' + id + '/' + ap;
async function aparelhos(l, id) { const { blobs } = await l.list({ prefix: 'aparelho/' + id + '/' }); return blobs.map(b => b.key); }
async function convidado(l, id) { const f = await l.get(ficha(id), { type: 'json' }); if (f || id !== ADM) return f; const n = { n: 'Administração', c: Date.now(), x: 0, m: APARELHOS_ADM }; await l.setJSON(ficha(ADM), n); return n; }

async function entrar(req, seg, l, c) {
  const id = await leConvite(seg, c.c); if (!id) return json({ erro: 'Este convite não é válido. Confira se o link está inteiro.' }, 403);
  const f = await convidado(l, id); if (!f || f.x) return json({ erro: 'Este convite foi encerrado. Fale com quem convidou você.' }, 403);
  /* quem já está dentro com este convite só renova a entrada; quem administra pode abrir o link de outra pessoa sem deixar de administrar */
  const s = await leSessao(seg, req); if (s && (s.id === id || s.id === ADM) && (await l.get(vaga(s.id, s.ap), { type: 'json' }))) return json({ ok: 1 }, 200, { 'set-cookie': await fazSessao(seg, s.id, s.ap) });
  if ((await aparelhos(l, id)).length >= f.m) return json({ erro: 'Este convite já foi aberto em ' + f.m + ' aparelhos, que é o limite. Peça outro a quem convidou você.' }, 403);
  const ap = sorte(16); await l.setJSON(vaga(id, ap), { c: Date.now(), u: Date.now() }); return json({ ok: 1 }, 200, { 'set-cookie': await fazSessao(seg, id, ap) });
}
async function chave(req, seg, l, context) {
  const s = await leSessao(seg, req); if (!s) return json({ erro: '' }, 401, { 'set-cookie': SAI });
  const [f, a] = await Promise.all([convidado(l, s.id), l.get(vaga(s.id, s.ap), { type: 'json' })]);
  if (!f || f.x) return json({ erro: 'Este convite foi encerrado. Fale com quem convidou você.' }, 403, { 'set-cookie': SAI });
  if (!a) return json({ erro: 'Este aparelho precisa do link do convite de novo. Toque no link que você recebeu.' }, 403, { 'set-cookie': SAI });
  if (Date.now() - a.u > 12 * 3600000) context.waitUntil(l.setJSON(vaga(s.id, s.ap), { ...a, u: Date.now() })); // a data da última leitura, sem escrever a cada visita
  return json({ k: CHAVE, n: f.n, a: s.id === ADM ? 1 : 0 }, 200, s.ate * 1000 - Date.now() < 90 * 86400000 ? { 'set-cookie': await fazSessao(seg, s.id, s.ap) } : {});
}
async function gerir(req, seg, l, c) {
  const s = await leSessao(seg, req); if (!s || s.id !== ADM || !(await l.get(vaga(ADM, s.ap), { type: 'json' }))) return json({ erro: '' }, 401);
  const id = typeof c.id === 'string' && /^[a-z0-9]{2,16}$/.test(c.id) ? c.id : ''; let novo = '';
  if (c.a === 'novo') { const n = String(c.n || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069]/g, '').trim().slice(0, 60); if (!n) return json({ erro: 'Escreva o nome de quem vai receber.' }, 400); novo = sorte(10); await l.setJSON(ficha(novo), { n, c: Date.now(), x: 0, m: APARELHOS }); }
  else if (c.a !== 'lista') {
    const f = id && (await l.get(ficha(id), { type: 'json' })); if (!f) return json({ erro: 'Este convite não existe mais.' }, 404);
    if (c.a === 'zera') for (const k of await aparelhos(l, id)) { if (k !== vaga(ADM, s.ap)) await l.delete(k); }
    else if (c.a === 'apaga' && f.x) { for (const k of await aparelhos(l, id)) await l.delete(k); await l.delete(ficha(id)); } // só depois de cortado
    else if ((c.a === 'corta' || c.a === 'volta') && id !== ADM) await l.setJSON(ficha(id), { ...f, x: c.a === 'corta' ? Date.now() : 0 }); else return json({ erro: 'Pedido desconhecido.' }, 400);
  }
  const { blobs } = await l.list(), ks = blobs.map(b => b.key), fs = ks.filter(k => k.startsWith('convite/')), as = ks.filter(k => k.startsWith('aparelho/')), dados = new Map(await Promise.all([...fs, ...as].map(async k => [k, await l.get(k, { type: 'json' })])));
  const lista = await Promise.all(fs.filter(k => dados.get(k)).map(async k => { const i = k.slice(8), f = dados.get(k); return { id: i, ...f, k: f.x ? '' : await fazConvite(seg, i), ap: as.filter(a => a.startsWith('aparelho/' + i + '/') && dados.get(a)).map(a => dados.get(a).u) }; }));
  return json({ id: novo, l: lista.sort((a, b) => (b.id === ADM) - (a.id === ADM) || b.c - a.c) });
}
async function sair(req, seg, l) { const s = await leSessao(seg, req); if (s) await l.delete(vaga(s.id, s.ap)); return json({ ok: 1 }, 200, { 'set-cookie': SAI }); }

export default async (req, context) => {
  if (req.method !== 'POST' || !daCasa(req)) return json({ erro: '' }, 404);
  let c; try { const t = await req.text(); c = t.length < 4000 ? JSON.parse(t) : null; } catch {} if (!c || typeof c !== 'object') return json({ erro: 'Pedido incompleto.' }, 400);
  const p = new URL(req.url).pathname, seg = segredo(), l = livro();
  try { if (p === '/entrar') return await entrar(req, seg, l, c); if (p === '/chave') return await chave(req, seg, l, context); if (p === '/sair') return await sair(req, seg, l); if (p === '/gerir') return await gerir(req, seg, l, c); }
  catch (e) { console.error(p, e); return json({ erro: 'O site está com uma dificuldade passageira. Tente de novo daqui a pouco.' }, 503); }
  return json({ erro: '' }, 404);
};
export const config = { path: ['/entrar', '/chave', '/sair', '/gerir'], method: 'POST', rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 120 } };
