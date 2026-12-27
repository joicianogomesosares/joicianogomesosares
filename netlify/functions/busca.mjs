// Busca: o texto legível só existe aqui. O que vai para a página já sai com as letras trocadas.
import { IX, LETRAS, LEX } from '../../site/porta/gerado/indice.mjs';
import { daCasa, json, leSessao, segredo } from '../../site/porta/sessao.mjs';

const nz = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').replace(/[’‘']/g, ''), troca = s => s.replace(/[A-Za-zªµºÀ-ÖØ-öø-ÿ]/g, c => String.fromCharCode(0xe000 + LETRAS[c]));
const html = s => s.replace(/<[^>]*>|&#?\w+;|[^<&]+|./g, m => m[0] === '<' || m[0] === '&' ? m : troca(m)); let NX; const NL = {};
export default async req => {
  if (req.method !== 'POST' || !daCasa(req)) return json({}, 404); if (!(await leSessao(segredo(), req))) return json({}, 401);
  let c; try { const t = await req.text(); c = t.length < 1000 ? JSON.parse(t) : null; } catch {} if (!c || typeof c !== 'object') return json({}, 400);
  if (typeof c.l === 'string') { const k = nz(c.l.slice(0, 80)), b = Object.hasOwn(LEX, String(c.b)) ? c.b : 'gn', n = NL[b] = NL[b] || LEX[b].map(x => nz(x[1])); return json({ k: LEX[b].filter((x, i) => n[i].includes(k)).map(x => x[0]) }); }
  const k = nz(String(c.q || '').slice(0, 80).trim()); if (k.length < 3) return json({ n: 0, r: [] }); NX = NX || IX.map(x => nz(x[2]));
  const r = []; let n = 0; for (let i = 0; i < IX.length; i++) { const p = NX[i].indexOf(k); if (p < 0) continue; n++; if (r.length >= 80) continue; const x = IX[i], a = Math.max(0, p - 70), t = x[2].slice(a, p + 150), j = nz(t).indexOf(k); r.push([html(x[0]), x[1], (a ? '…' : '') + troca(t.slice(0, j)), troca(t.slice(j, j + k.length)), troca(t.slice(j + k.length)) + '…', x[3] === undefined ? null : { d: x[3], t: troca(x[2].slice(0, 70)) }]); }
  return json({ n, r });
};
export const config = { path: '/busca', method: 'POST', rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 120 } };
