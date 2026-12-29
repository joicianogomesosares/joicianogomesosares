#!/usr/bin/env node
/* Prepara o site para a internet, a partir do site pronto (site/dist):   node site/tools/hospeda.js
   É o mesmo site, fechado para cópia:
     site/rede/          o que fica público no endereço: só arquivos cifrados, com nomes sem sentido
     site/porta/gerado/  o que fica só no servidor: a chave dos arquivos, a tabela das letras, a busca e as páginas
   As duas pastas são refeitas a cada montagem e não vão para o repositório. Não precisa instalar nada além do Node. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const SITE = path.resolve(__dirname, '..'), DIST = path.resolve(process.env.SITE_DIST || path.join(SITE, 'dist')), REDE = path.join(SITE, 'rede'), GER = path.join(SITE, 'porta', 'gerado');
const { sorteia, troca, trocaHtml, legivel, fonte } = require('./rede/letras'), { embaralha, textos: nomes } = require('./rede/codigo'), { fatia } = require('./rede/filme'), { indice } = require('./rede/indice');
const le = (...f) => fs.readFileSync(path.join(...f), 'utf8'), sha = b => crypto.createHash('sha256').update(b).digest(), b64 = b => b.toString('base64');
const M = sorteia(), T = s => troca(s, M), H = s => s.split(/(\[\[[a-z]+\]\])/).map((x, i) => i % 2 ? x : trocaHtml(x, M)).join(''), QUADRO = 262144;

/* ---------- o site pronto: página, estilo, programas e dados ---------- */
const pag = le(DIST, 'index.html'), prog = [...pag.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1].replace(/<\\\/script/g, '</script'));
const [, , BASEMAP, LETRAS, CENAS, MUNDO, ATMOS, INICIO, FIG, DADOS, APP] = prog; if (prog.length !== 11 || !/__P=/.test(DADOS)) throw Error('site/dist/index.html mudou de feitio: rode python3 site/tools/build.py');
const css = /<style>([\s\S]*?)<\/style>/.exec(pag)[1], dm = /window\.__P="([^"]+)";window\.__K="([^"]+)"/.exec(DADOS), kk = Buffer.from(dm[2]), TUDO = JSON.parse(Buffer.from(dm[1], 'base64').map((b, i) => b ^ kk[i % kk.length] ^ ((i * 31) & 255)).toString());

/* ---------- imagens: tamanho, para a página não pular enquanto elas chegam ---------- */
function medida(b) {
  if (b[0] === 0xff) { for (let p = 2; p < b.length;) { const m = b[p + 1], t = b.readUInt16BE(p + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)]; p += 2 + t; } }
  const t = b.toString('latin1', 12, 16); if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (t === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + (v >> 14 & 0x3fff)]; }
  throw Error('imagem de outro tipo');
}
/* os comentários e os dados do programa que fez a imagem não vão para a internet */
function limpa(b) { if (b[0] !== 0xff) return b; const o = [b.subarray(0, 2)]; let p = 2; while (p < b.length) { const m = b[p + 1]; if (m === 0xda) { o.push(b.subarray(p)); break; } const t = 2 + b.readUInt16BE(p + 2); if (!(m === 0xfe || (m >= 0xe1 && m <= 0xef && m !== 0xee && m !== 0xe2))) o.push(b.subarray(p, p + t)); p += t; } return Buffer.concat(o); }

/* ---------- cifra: AES-256-GCM em quadros de 256 KB, para o vídeo abrir enquanto chega ---------- */
function cifra(b, k) { const o = []; for (let i = 0, p = 0; p < b.length || !i; i++, p += QUADRO) { const iv = Buffer.alloc(12); iv.writeUInt32BE(i, 8); const c = crypto.createCipheriv('aes-256-gcm', k, iv); o.push(c.update(b.subarray(p, p + QUADRO)), c.final(), c.getAuthTag()); } return Buffer.concat(o); }
const usados = new Set(); fs.mkdirSync(path.join(REDE, 'b'), { recursive: true }); fs.mkdirSync(GER, { recursive: true });
function guarda(b, k) { const c = cifra(b, k), n = sha(c).toString('hex').slice(0, 32) + '.bin', f = path.join(REDE, 'b', n); usados.add(n); if (!fs.existsSync(f) || fs.statSync(f).size !== c.length) fs.writeFileSync(f, c); return n; }
/* a chave de cada arquivo sai do conteúdo dele: arquivo igual dá nome igual, e o navegador não baixa de novo depois de uma atualização */
const MAN = {}, junta = (p, b, ...mais) => { const k = sha(Buffer.concat([Buffer.from('genesis:' + path.extname(p)), b])); MAN[p] = [guarda(b, k), b64(k), b.length, ...mais]; };
const espremido = b => zlib.deflateRawSync(b, { level: 9 }), pacote = (cab, partes) => { const h = Buffer.from(JSON.stringify(cab)), n = Buffer.alloc(4); n.writeUInt32LE(h.length); return Buffer.concat([n, h, ...partes]); };

for (const f of fs.readdirSync(path.join(DIST, 'img')).sort()) { const b = limpa(fs.readFileSync(path.join(DIST, 'img', f))); junta('img/' + f, b, ...medida(b)); }
for (const f of fs.readdirSync(path.join(DIST, 'video')).sort()) {
  const b = fs.readFileSync(path.join(DIST, 'video', f)); if (f.endsWith('.jpg')) { const x = limpa(b); junta('video/' + f, x, ...medida(x)); continue; }
  const v = fatia(b), z = espremido(Buffer.concat([v.ini, ...v.seg.map(s => s[0])])); junta('video/' + f, Buffer.concat([pacote({ m: v.mime, d: v.dur, i: v.ini.length, s: v.seg.map(s => [s[0].length, s[1], s[2]]), z: z.length, t: v.ini.length + v.seg.reduce((a, s) => a + s[0].length, 0), n: b.length }, [z]), b]));
}
for (const f of ['three.min.js', ...fs.readdirSync(DIST).filter(f => /^tex\w*\.js$/.test(f)).sort()]) { const b = fs.readFileSync(path.join(DIST, f)); junta(f, espremido(b), b.length); }

/* ---------- textos: a letra trocada em tudo o que se lê ---------- */
const imagens = s => s.replace(/<img\b[^>]*>/g, m => m.replace(/ src="(img\/[^"]+)"/, (_, p) => ' src="' + marca(p) + '"').replace(/ alt="([^"]*)"/, (_, a) => ' alt="' + H(a) + '"'));
const marca = p => { const [w, h] = MAN[p].slice(3); return 'data:image/svg+xml;base64,' + b64(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"/>')) + '#' + p; };
const X = s => imagens(H(s)), mapa = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const dossie = d => ({ ...d, lente: X(d.lente), t: X(d.t), h: X(d.h) });
const semMarca = s => s.split(/(@GEN|@N)/).map((x, i) => i % 2 ? x : X(x)).join('');
const livro = (D, b) => ({
  lv: { ...D.lv, loja: '', h1: X(D.lv.h1), sub: X(D.lv.sub), filme: X(D.lv.filme), toque: semMarca(D.lv.toque), origem: X(D.lv.origem), ler: X(D.lv.ler), am: [D.lv.am[0], D.lv.am[1].map(X)], foto: [D.lv.foto[0], H(D.lv.foto[1])], pal: D.lv.pal.map(w => [w[0], X(w[1]), X(w[2]), w[3], w[4]]) },
  caps: D.caps.map(c => ({ ...c, tp: legivel(c.title), title: X(c.title), thesis: X(c.thesis), intro: X(c.intro), fecho: X(c.fecho), art: [c.art[0], c.art[1], c.art[2], X(c.art[3]), ...c.art.slice(4)], abre: [c.abre[0], X(c.abre[1]), X(c.abre[2]), c.abre[3], c.abre[4]], dossie: c.dossie.map(dossie), li: c.li.t ? { ...c.li, t: X(c.li.t) } : c.li,
    cenas: c.cenas.map(s => ({ ...s, nome: X(s.nome), h: X(s.h), ...(s.q ? { q: X(s.q) } : {}), ...(s.es ? { es: s.es.map(e => [X(e[0]), e[1]]) } : {}), v: s.v.map(v => [v[0], v[1].map(l => X(b === 'gn' && c.n === 5 ? l.replace(/E morreu\./, '<b class="sino">E morreu.</b>') : l))]) })) })),
  origem: { ...D.origem, tp: legivel(D.origem.title), title: X(D.origem.title), thesis: X(D.origem.thesis), s: D.origem.s.map(dossie) },
  heb: mapa(D.heb, v => v.map(w => [w[0], X(w[1]), w[2], X(w[3])])), lex: mapa(D.lex, l => [X(l[0]), X(l[1]), l[2], l[3], X(l[4]), l[5].map(c => [c[0], X(c[1]), X(c[2]), c[3]]), l[6], l[7]]),
  pre: mapa(D.pre, X), liv: D.liv, gr: D.gr, pas: mapa(D.pas, X), pav: mapa(D.pav, v => [X(v[0]), X(v[1]), ...v.slice(2)]), ch: mapa(D.ch, c => ({ ...c, n: X(c.n), t: X(c.t) })), qz: mapa(D.qz || {}, l => l.map(q => ({ ...q, q: X(q.q), c: X(q.c), x: X(q.x), o: q.o.map(r => r.map(y => typeof y === 'string' ? X(y) : y)) }))), film: mapa(D.film || {}, f => ({ ...f, tp: f.t, t: X(f.t), f: f.f.map(X) })),
  tex: D.tex.map(u => ({ ...u, tp: legivel(u.t), t: X(u.t), nota: X(u.nota), p: u.p.map(p => p.map(v => [v[0], v[1].map(X)])), d: u.d.map(d => [d[0], X(d[1]), X(d[2])]), ...(u.q ? { q: mapa(u.q, X) } : {}), ...(u.x ? { x: { a: X(u.x.a), f: X(u.x.f), e: u.x.e.map(e => ({ ...e, t: e.t.map(X), de: X(e.de), por: X(e.por), nao: X(e.nao), quer: X(e.quer) })) } } : {}) })) });
const E = Object.fromEntries(Object.entries(TUDO).map(([b, D]) => [b, livro(D, b)]));
/* nos dados, cada sinal ocupa um byte só (de 128 a 255); o resto que não é ASCII vai por extenso (\u05d0) */
const letraUnica = j => Buffer.from(j.replace(/[^\x00-\x7f\ue000-\ue07f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/[\ue000-\ue07f]/g, c => String.fromCharCode(128 + (c.charCodeAt(0) & 127))), 'latin1');
/* nenhum texto novo passa sem ser notado: se sobrar uma frase legível nos dados, a montagem para aqui */
(function vigia(o, c) { if (typeof o === 'string') { if (!/\.(tp|liv|k|id|lv\.(aba|lexico))\b/.test(c) && /[A-Za-zÀ-ÿ]{3,}[ ,]+[A-Za-zÀ-ÿ]{2,}/.test(legivel(o).replace(/[\u0370-\u03ff\u1f00-\u1fff\u0300-\u036f]+/g, ' '))) throw Error('texto sem proteção em ' + c + ': ' + o.slice(0, 90)); } else if (o && typeof o === 'object') for (const k in o) vigia(o[k], c + '.' + (Array.isArray(o) ? '' : k)); })(E, 'D');

const fora = new Set([...nomes(BASEMAP), ...nomes(LETRAS), 'O conteúdo deste estudo é protegido.']), cod = [BASEMAP, LETRAS, CENAS, MUNDO, ATMOS, INICIO].map(s => embaralha(s, M, { longa: true, fora })).concat(embaralha(FIG.replace(/\bRP\('([^']+)'\)/g, (_, r) => "RP('" + r + "','" + T(r) + "')"), M, { fora }), embaralha(APP, M, { longa: true, fora }));

/* ---------- letras: as do texto, com os sinais; e as comuns, só para os botões e o hebraico ---------- */
const SINAIS = 'U+20-40,U+5B-60,U+7B-A9,U+AB-B4,U+B6-B9,U+BB-BF,U+D7,U+F7,U+131,U+152-153,U+2000-206F,U+20AC,U+2122,U+2212,U+E000-E3FF', COMUNS = 'U+41-5A,U+61-7A,U+AA,U+B5,U+BA,U+C0-D6,U+D8-F6,U+F8-FF';
const comum = {}, faces = []; const cabe = (fam, arq, uso, d) => { faces.push([fam, arq, uso, d]); };
for (const m of css.matchAll(/@font-face\{([^}]*)\}/g)) {
  const g = r => (r.exec(m[1]) || [])[1], fam = g(/font-family:([^;}]+)/), arq = g(/url\(fonts\/([^)]+)\)/), uso = g(/unicode-range:([^;}]+)/), d = { weight: g(/font-weight:([^;}]+)/) || 'normal', style: g(/font-style:([^;}]+)/) || 'normal' }; comum[arq] = 1;
  const nova = { 'frank-ruhl-libre-latin-wght-normal.woff2': 'titulo', 'literata-latin-opsz-normal.woff2': 'texto', 'literata-latin-opsz-italic.woff2': 'texto-italico', 'figtree-latin-wght-normal.woff2': 'legenda' }[arq];
  cabe(fam, arq, nova ? COMUNS + (uso ? ',U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2191,U+2193,U+2215' : ',U+100-130,U+132-151,U+154-1FFF,U+2070-20AB,U+20AD-2121,U+2123-2211,U+2213-DFFF') : uso, d); if (nova) cabe(fam, nova, SINAIS, d);
}
for (const f in comum) junta('fonts/' + f, fs.readFileSync(path.join(DIST, 'fonts', f)));
const estilo = css.replace(/@font-face\{[^}]*\}\s*/g, ''); if (/url\(/.test(estilo.replace(/url\("?data:/g, ''))) throw Error('o estilo pede um arquivo de fora');

/* ---------- a base: tudo o que a página precisa para abrir, num arquivo só ---------- */
const novas = ['titulo', 'texto', 'texto-italico', 'legenda'].map(n => [n, fonte(fs.readFileSync(path.join(SITE, 'letras', n + '.ttf')), M)]), partes = [['css', Buffer.from(estilo)], ['js', Buffer.from(JSON.stringify(cod))], ['d', letraUnica(JSON.stringify(E))], ['m', Buffer.from(JSON.stringify(MAN))], ['f', Buffer.from(JSON.stringify(faces))], ...novas];
const cru = pacote(partes.map(([n, b]) => [n, b.length]), partes.map(p => p[1])), K = crypto.randomBytes(32), z = espremido(cru), nb = Buffer.alloc(4); nb.writeUInt32LE(cru.length); const base = guarda(Buffer.concat([nb, z]), K);
for (const f of fs.readdirSync(path.join(REDE, 'b'))) if (!usados.has(f)) fs.rmSync(path.join(REDE, 'b', f));

/* ---------- páginas ---------- */
const corpo = /<body>([\s\S]*?)<script>/.exec(pag)[1].replace(/<noscript>[\s\S]*?<\/noscript>\s*/, ''), src = f => le(SITE, 'src', 'rede', f), porta = n => b64(fs.readFileSync(path.join(SITE, 'letras', n + '.woff2')));
const veste = (t, r) => Object.entries(r).reduce((t, [a, b]) => { if (!t.includes(a)) throw Error('falta ' + a); return t.split(a).join(b); }, t), semNota = s => embaralha(s, M, { longa: true, fora: new Set([...nomes(s)]) }).trim();
const comumPag = { '/*@FONTE*/': veste(src('paginas.css').trim(), { '@LATINA': porta('porta-latina'), '@HEBRAICA': porta('porta-hebraica') }) };
const CASCA = veste(src('casca.html'), { ...comumPag, '<!--@CORPO-->': corpo.trim(), '@BASE': base, '@TAM': String(z.length), '/*@INF*/': semNota(le(SITE, 'src', 'inf.js')), '/*@REDE*/': semNota(src('rede.js')), '/*@TEMA*/': prog[0] }), PORTA = veste(src('porta.html'), { ...comumPag, '/*@PORTA*/': semNota(src('porta.js')) }), GERIR = veste(src('convites.html'), { ...comumPag, '/*@CONVITES*/': semNota(src('convites.js')) });
const grava = (f, t) => fs.writeFileSync(path.join(GER, f), t), mod = o => '// gerado por site/tools/hospeda.js\n' + Object.entries(o).map(([k, v]) => 'export const ' + k + ' = ' + JSON.stringify(v) + ';').join('\n') + '\n';
grava('paginas.mjs', mod({ CASCA, PORTA, GERIR })); grava('chave.mjs', mod({ CHAVE: b64(K) })); grava('indice.mjs', mod({ LETRAS: Object.fromEntries(M), IX: indice(TUDO), LEX: Object.fromEntries(Object.entries(TUDO).map(([b, D]) => [b, Object.entries(D.lex).filter(([, l]) => l[2]).map(([k, l]) => [k, l[0] + l[2]])])) }));
grava('mapa.json', JSON.stringify([...M]));
fs.writeFileSync(path.join(REDE, 'index.html'), '<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Fechado</title><p>Este site só abre com convite.</p></html>\n');
fs.writeFileSync(path.join(REDE, '_headers'), "/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  X-Content-Type-Options: nosniff\n  Content-Security-Policy: default-src 'none'; frame-ancestors 'none'\n  Referrer-Policy: no-referrer\n");
const tot = [...usados].reduce((s, f) => s + fs.statSync(path.join(REDE, 'b', f)).size, 0); console.log('ok', usados.size, 'arquivos cifrados,', (tot / 1e6).toFixed(1), 'MB; base', (z.length / 1e6).toFixed(2), 'MB;', Object.values(TUDO).map(D => D.lv.nome + ': ' + D.caps.length + ' capítulo' + (D.caps.length > 1 ? 's' : '') + ', ' + Object.keys(D.heb).length + ' versículos').join('; '));
