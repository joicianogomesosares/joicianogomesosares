// Convites e sessões: assinaturas feitas com um segredo que só o servidor conhece (variável SEGREDO_CONVITES, no Netlify).
// O convite é "identidade.assinatura". A sessão, que fica num cookie fechado a qualquer programa da página, é "identidade.aparelho.validade.assinatura".
export const COOKIE = '__Host-leitura', DIAS = 180, ADM = 'adm';
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function assina(seg, t) { const k = await crypto.subtle.importKey('raw', enc.encode(seg), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
/* compara sem deixar o tempo de resposta contar onde está a diferença */
function igual(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
/* segredo ausente ou curto: o site fica fechado */
export function segredo() { const s = Netlify.env.get('SEGREDO_CONVITES') || ''; if (s.length < 32) throw Error('SEGREDO_CONVITES ausente ou curto'); return s; }
export function sorte(n) { const a = 'abcdefghijkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => a[x & 31]).join(''); }
export async function fazConvite(seg, id) { return id + '.' + (await assina(seg, 'convite|' + id)).slice(0, 32); }
export async function leConvite(seg, t) { const m = /^([a-z0-9]{2,16})\.([\w-]{32})$/.exec(typeof t === 'string' ? t : ''); return m && igual(t, await fazConvite(seg, m[1])) ? m[1] : null; }
export async function fazSessao(seg, id, ap) { const ate = Math.floor(Date.now() / 1000) + DIAS * 86400, t = id + '.' + ap + '.' + ate; return COOKIE + '=' + t + '.' + await assina(seg, 'sessao|' + t) + '; Path=/; Max-Age=' + DIAS * 86400 + '; HttpOnly; Secure; SameSite=Lax'; }
export const SAI = COOKIE + '=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
export async function leSessao(seg, req) {
  const c = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '=')); if (!c) return null;
  const m = /^(([a-z0-9]{2,16})\.([a-z0-9]{8,24})\.(\d{9,11}))\.([\w-]{43})$/.exec(c.slice(COOKIE.length + 1)); if (!m || !igual(m[5], await assina(seg, 'sessao|' + m[1])) || +m[4] * 1000 < Date.now()) return null;
  return { id: m[2], ap: m[3], ate: +m[4] };
}
const casa = u => { try { return new URL(u).host; } catch { return ''; } };
/* pedidos que mudam alguma coisa só valem quando saem da própria página */
export function daCasa(req) { const o = req.headers.get('origin'), s = req.headers.get('sec-fetch-site'); return req.headers.get('x-leitura') === '1' && (!s || s === 'same-origin') && (!o || [casa(req.url), req.headers.get('host'), req.headers.get('x-forwarded-host')].includes(casa(o))); }
export const json = (o, st = 200, h = {}) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
