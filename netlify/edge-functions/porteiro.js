// O porteiro: todo pedido ao site passa por aqui. Sem convite, só se vê a tela de entrada. Endereço que não está na lista não existe.
import { CASCA, PORTA, GERIR } from '../../site/porta/gerado/paginas.mjs';
import { ADM, daCasa, leSessao, segredo } from '../../site/porta/sessao.mjs';

const FIXOS = {
  'x-robots-tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer',
  'strict-transport-security': 'max-age=31536000', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-resource-policy': 'same-origin',
  'permissions-policy': 'accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=()',
};
const FECHADO = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
function resposta(b, st, h) { return new Response(b, { status: st, headers: { ...FIXOS, 'content-security-policy': FECHADO, 'cache-control': 'no-store', ...h } }); }
function pagina(t, casca) {
  const n = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))), csp = "default-src 'none'; script-src 'nonce-" + n + "'; style-src 'unsafe-inline'; img-src data:" + (casca ? ' blob:; media-src blob:' : '') + "; font-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
  return resposta(t.replaceAll('@NONCE', n), 200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': csp });
}
const nada = () => resposta('Não encontrado.\n', 404, { 'content-type': 'text/plain; charset=utf-8' });
async function veste(r, h) { const n = new Headers(r.headers); for (const [k, v] of Object.entries({ ...FIXOS, 'content-security-policy': FECHADO, ...h })) n.set(k, v); return new Response(r.body, { status: r.status, headers: n }); }

export default async (req, context) => {
  const p = new URL(req.url).pathname, m = req.method;
  if (m === 'GET' && p === '/robots.txt') return resposta('User-agent: *\nDisallow: /\n', 200, { 'content-type': 'text/plain; charset=utf-8' });
  if (m === 'POST') {
    if (!['/entrar', '/chave', '/sair', '/gerir', '/busca'].includes(p) || !daCasa(req)) return nada();
    if (p !== '/entrar' && !(await leSessao(segredo(), req))) return resposta('{"erro":""}', 401, { 'content-type': 'application/json; charset=utf-8' });
    return veste(await context.next(), { 'cache-control': 'no-store' });
  }
  if (m !== 'GET' && m !== 'HEAD') return nada();
  if (p === '/' || p === '/convites') { const s = await leSessao(segredo(), req); if (p === '/') return pagina(s ? CASCA : PORTA, !!s); return s && s.id === ADM ? pagina(GERIR) : nada(); }
  if (/^\/b\/[0-9a-f]{32}\.bin$/.test(p) && daCasa(req) && (await leSessao(segredo(), req))) {
    const r = await context.next(); if (r.status !== 200 && r.status !== 304) return nada();
    /* o nome do arquivo muda quando o conteúdo muda: o navegador pode guardar a cópia cifrada, e só ele */
    return veste(r, { 'content-type': 'application/octet-stream', 'cache-control': 'private, max-age=31536000, immutable', 'content-disposition': 'attachment' });
  }
  return nada();
};
export const config = { path: '/*' };
