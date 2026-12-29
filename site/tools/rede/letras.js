// Letras trocadas: cada letra vira um sinal sem sentido (área de uso particular do Unicode), e só a letra do site
// sabe desenhá-lo. Quem copia o texto da página leva só os sinais. A troca é sorteada de novo a cada montagem.
const { randomInt } = require('crypto');
const TODAS = []; for (const [a, b] of [[0x41, 0x5a], [0x61, 0x7a], [0xaa, 0xaa], [0xb5, 0xb5], [0xba, 0xba], [0xc0, 0xd6], [0xd8, 0xf6], [0xf8, 0xff]]) for (let c = a; c <= b; c++) TODAS.push(c);
const L = /[A-Za-zªµºÀ-ÖØ-öø-ÿ]/g, BASE = 0xe000, VOLTAS = 8; // VOLTAS: quantos sinais diferentes desenham a mesma letra
exports.sorteia = () => { const v = Array.from({ length: 128 }, (_, i) => i); for (let i = 127; i > 0; i--) { const j = randomInt(i + 1); [v[i], v[j]] = [v[j], v[i]]; } return new Map(TODAS.map((c, i) => [String.fromCharCode(c), v[i]])); };
exports.TODAS = TODAS; exports.BASE = BASE; exports.VOLTAS = VOLTAS;
const troca = exports.troca = (s, M, volta = () => 0) => s.replace(L, c => String.fromCharCode(BASE + M.get(c) + 128 * volta()));
/* troca só o que se lê: as etiquetas e as entidades (&nbsp;) ficam como estão. `e` guarda se o trecho parou dentro de uma etiqueta */
exports.trocaHtml = (s, M, e = { et: 0, asp: '' }, volta) => {
  let o = ''; for (let i = 0; i < s.length;) {
    if (e.et) { const c = s[i++]; o += c; if (e.asp) { if (c === e.asp) e.asp = ''; } else if (c === '"' || c === "'") e.asp = c; else if (c === '>') e.et = 0; continue; }
    if (s[i] === '<' && /[a-z/!]/i.test(s[i + 1] || '')) { e.et = 1; o += s[i++]; continue; }
    if (s[i] === '&') { const m = /^&#?\w+;/.exec(s.slice(i, i + 12)); if (m) { o += m[0]; i += m[0].length; continue; } }
    let j = i + 1; while (j < s.length && s[j] !== '<' && s[j] !== '&') j++; o += troca(s.slice(i, j), M, volta); i = j;
  } return o;
};
/* o que sobra para ler num pedaço de HTML */
exports.legivel = s => s.replace(/<[^>]*>/g, ' ').replace(/&#?\w+;/g, ' ');

/* ---------- a letra (TrueType) com os sinais no lugar das letras ---------- */
const soma = b => { let s = 0; for (let i = 0; i + 3 < b.length; i += 4) s = (s + b.readUInt32BE(i)) >>> 0; return s; };
function le(cm) { // código -> desenho, da tabela cmap
  const n = cm.readUInt16BE(2); let t4 = 0; for (let i = 0; i < n; i++) { const o = cm.readUInt32BE(8 + i * 8); if (cm.readUInt16BE(o) === 4) t4 = o; } if (!t4) throw Error('letra sem cmap 4');
  const c = new Map(), sg = cm.readUInt16BE(t4 + 6) / 2, fim = t4 + 14, ini = fim + sg * 2 + 2, del = ini + sg * 2, ro = del + sg * 2;
  for (let i = 0; i < sg; i++) { const a = cm.readUInt16BE(ini + i * 2), b = cm.readUInt16BE(fim + i * 2), d = cm.readInt16BE(del + i * 2), r = cm.readUInt16BE(ro + i * 2);
    for (let x = a; x <= b && x < 0xffff; x++) { let g; if (!r) g = (x + d) & 0xffff; else { g = cm.readUInt16BE(ro + i * 2 + r + (x - a) * 2); if (g) g = (g + d) & 0xffff; } if (g) c.set(x, g); } }
  return c;
}
function escreve(c) { // cmap novo, formato 4
  const k = [...c.keys()].sort((a, b) => a - b), sg = []; for (const x of k) { const u = sg[sg.length - 1]; if (u && x - u[1] <= 8) u[1] = x; else sg.push([x, x]); } sg.push([0xffff, 0xffff]);
  const n = sg.length, ids = [], pot = 2 ** Math.floor(Math.log2(n)), cb = 14 + n * 8 + 2, H = Buffer.alloc(cb);
  sg.forEach(([a, b], i) => { const f = 14 + i * 2, s = 16 + n * 2 + i * 2, d = 16 + n * 4 + i * 2, r = 16 + n * 6 + i * 2; H.writeUInt16BE(b, f); H.writeUInt16BE(a, s); if (a === 0xffff) { H.writeInt16BE(1, d); return; } H.writeUInt16BE(cb + ids.length * 2 - r, r); for (let x = a; x <= b; x++) ids.push(c.get(x) || 0); });
  const t = Buffer.alloc(cb + ids.length * 2); H.copy(t); ids.forEach((g, i) => t.writeUInt16BE(g, cb + i * 2));
  t.writeUInt16BE(4, 0); t.writeUInt16BE(t.length, 2); t.writeUInt16BE(n * 2, 6); t.writeUInt16BE(pot * 2, 8); t.writeUInt16BE(Math.log2(pot), 10); t.writeUInt16BE((n - pot) * 2, 12);
  const h = Buffer.alloc(20); h.writeUInt16BE(2, 2); h.writeUInt16BE(0, 4); h.writeUInt16BE(3, 6); h.writeUInt32BE(20, 8); h.writeUInt16BE(3, 12); h.writeUInt16BE(1, 14); h.writeUInt32BE(20, 16); return Buffer.concat([h, t]);
}
exports.fonte = (f, M) => {
  const n = f.readUInt16BE(4), T = []; for (let i = 0; i < n; i++) { const p = 12 + i * 16; T.push([f.toString('latin1', p, p + 4), Buffer.from(f.subarray(f.readUInt32BE(p + 8), f.readUInt32BE(p + 8) + f.readUInt32BE(p + 12)))]); }
  const cm = T.find(t => t[0] === 'cmap'), v = le(cm[1]), c = new Map(), set = new Set(TODAS); for (const [x, g] of v) if (!set.has(x)) c.set(x, g);
  for (const x of TODAS) { const g = v.get(x); if (!g) continue; for (let r = 0; r < VOLTAS; r++) c.set(BASE + 128 * r + M.get(String.fromCharCode(x)), g); }
  cm[1] = escreve(c); T.find(t => t[0] === 'head')[1].writeUInt32BE(0, 8);
  let p = 12 + n * 16; const dir = Buffer.alloc(p); f.copy(dir, 0, 0, 12); const cor = []; T.forEach(([t, b], i) => { const x = Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); dir.write(t, 12 + i * 16, 'latin1'); dir.writeUInt32BE(soma(x), 16 + i * 16); dir.writeUInt32BE(p, 20 + i * 16); dir.writeUInt32BE(b.length, 24 + i * 16); if (t === 'head') cor.pos = p + 8; p += x.length; cor.push(x); });
  const r = Buffer.concat([dir, ...cor]); r.writeUInt32BE((0xb1b0afba - soma(r)) >>> 0, cor.pos); return r;
};
