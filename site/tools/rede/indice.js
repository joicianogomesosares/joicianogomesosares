// O índice da busca, que na internet fica só no servidor. Precisa dar os mesmos trechos que a função indice() de site/src/app.js.
const ENT = { nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"' }, abre = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] != null ? ENT[e] : m);
const SOLTAS = new Set(['img', 'br', 'hr', 'input', 'wbr']);
/* os elementos pedidos, na ordem da página, cada um com o seu texto e o versículo que ele comenta */
exports.textos = (html, quais) => {
  const q = new Set(quais.split(',')), pil = [], out = []; let p = 0; const texto = s => { if (!s) return; const t = abre(s); if (pil.some(x => x.vm)) return; for (const x of pil) if (x.o) x.o.t += t; };
  for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>/gi)) {
    texto(html.slice(p, m.index)); p = m.index + m[0].length; const n = m[2].toLowerCase();
    if (m[1]) { while (pil.length && pil.pop().n !== n); continue; } if (SOLTAS.has(n)) continue;
    const e = { n, o: null, vm: / class="vm"/.test(m[3]) }; if (e.vm) for (const x of pil) if (x.o && !x.o.v) x.o.v = (/ data-v="([^"]+)"/.exec(m[3]) || [])[1]; if (q.has(n)) { e.o = { n, t: '', v: '' }; out.push(e.o); } pil.push(e);
  } texto(html.slice(p)); return out;
};
const puro = h => abre(h.replace(/<\/(p|h\d|blockquote|figcaption)>/g, ' ').replace(/<[^>]*>/g, ''));
const nz = exports.nz = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').replace(/[’‘']/g, '');
exports.indice = D => {
  const IX = [], pag = {}, h = r => r.replace(':', '-'); D.caps.forEach(c => c.cenas.forEach(s => s.v.forEach(v => { pag[v[0]] = { n: c.n, t: v[1].join(' ').replace(/<\/?button[^>]*>/g, '') }; })));
  Object.keys(pag).forEach(r => IX.push(['Gênesis ' + r, '#g' + pag[r].n + '-' + h(r), puro(pag[r].t)]));
  D.caps.forEach(c => {
    const par = (x, rot, url, d) => exports.textos(x, 'p,h3,blockquote,figcaption').forEach(p => IX.push([rot, p.v && !d ? '#g' + c.n + '-' + h(p.v) : url, p.t, d || '']));
    par(c.intro, 'Capítulo ' + c.n + ', abertura', '#g' + c.n); c.cenas.forEach(s => par(s.h, 'Capítulo ' + c.n + ', ' + s.nome, '#g' + c.n + '-' + h(s.v[0][0]))); par(c.fecho, 'Capítulo ' + c.n + ', fecho', '#g' + c.n);
    c.dossie.forEach(d => par('<h3>' + d.t + '</h3>' + d.h, 'Capítulo ' + c.n + ', dossiê: ' + d.lente, '#g' + c.n + '-d-' + d.id, d.id));
  });
  D.origem.s.forEach(d => exports.textos('<h3>' + d.t + '</h3>' + d.h, 'p,h3').forEach(p => IX.push(['Origem do livro: ' + d.lente, '#origem-' + d.id, p.t, d.id])));
  D.tex.forEach(u => u.p.forEach(p => p.forEach(v => IX.push(['Leitura, ' + v[0], '#t' + u.n + '-' + h(v[0]), puro(v[1].join(' '))]))));
  return IX;
};
