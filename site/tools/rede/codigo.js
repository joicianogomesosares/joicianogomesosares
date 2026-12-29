// Embaralha as letras das frases que estão dentro do código das figuras, e tira os comentários.
const acorn = require('../../vendor/acorn.js'), { trocaHtml, legivel } = require('./letras');
const PROGRAMA = /gl_|void main|varying |precision |uniform |\bvec[234]\b|float [a-z]|^use strict$|url\(|center\/contain|https?:|no-repeat|^\s*[a-z-]+:[^ ]|px [A-Z][a-z]+$|^rgba?\(|^\.[a-z0-9]+$/;
const CHAVES = new Set(['class', 'type', 'id', 'style', 'role', 'lang', 'd', 'vertexShader', 'fragmentShader', 'aria-label', 'aria-live', 'viewBox', 'href', 'fill', 'stroke', 'data-r', 'img', 'tex']);
const CHAMADAS = new Set(['RP', 'querySelector', 'querySelectorAll', 'closest', 'matches', 'getElementById', 'addEventListener', 'removeEventListener', 'createElement', 'setAttribute', 'getAttribute', 'getContext', 'split', 'join', 'indexOf', 'matchMedia', 'load', 'fetch', 'aviso', 'setProperty']);
/* o pedaço de texto é frase para ler? `longa`: só as de quatro palavras ou mais */
function frase(v, e, longa) {
  if (PROGRAMA.test(v)) return false; let t = v; if (e.et) { const i = t.indexOf('>'); if (i < 0) return false; t = t.slice(i + 1); } t = legivel(t).replace(/<[^>]*$/, ' ');
  const p = t.match(/[A-Za-zªºÀ-ÖØ-öø-ÿ]{2,}/g) || []; if (longa) return p.length >= 4 && p.join('').length >= 22 && !/^\s*[a-z-]+="/.test(v) && (t.match(/,\S/g) || []).length < 3; return p.length > 0 && (/\s/.test(t.trim()) || /[À-ÖØ-öø-ÿ]/.test(t) || /^\s|\s$|[.,:;!?“”]/.test(v) && p[0].length > 1);
}
exports.embaralha = (src, M, { longa = false, fora = new Set(), nota = () => {} } = {}) => {
  const com = [], ast = acorn.parse(src, { ecmaVersion: 2022, onComment: (b, t, a, e) => com.push([a, e, ' ']) }), sub = [];
  const salto = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => { h = (h * 1103515245 + 12345) >>> 0; return h >>> 16 & 7; }; }; // a mesma frase dá sempre os mesmos sinais: as comparações do programa continuam valendo
  const novo = () => ({ et: 0, asp: '' });
  const v = (n, e, plano) => { // devolve o estado (dentro ou fora de uma etiqueta) depois do pedaço
    if (!n || typeof n.type !== 'string') return e;
    if (n.type === 'Literal') { if (typeof n.value !== 'string') return e; const f = !plano && !fora.has(n.value) && frase(n.value, e, longa), e2 = { ...e }, t = trocaHtml(n.value, M, e2, salto(n.value)); nota(n.value, f); if (f && t !== n.value) sub.push([n.start, n.end, JSON.stringify(t)]); return e2; }
    if (n.type === 'TemplateLiteral') throw Error('texto com crase no código: ' + src.slice(n.start, n.start + 60));
    if (n.type === 'BinaryExpression' && n.operator === '+') return v(n.right, v(n.left, e, plano), plano);
    if (n.type === 'ConditionalExpression') { v(n.test, novo()); const a = v(n.consequent, { ...e }, plano), b = v(n.alternate, { ...e }, plano); return n.consequent.type === 'Literal' && !n.consequent.value ? b : a; }
    if (n.type === 'LogicalExpression') { const a = v(n.left, { ...e }, plano); v(n.right, { ...e }, plano); return a; }
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && n.left.property.name === 'title') { v(n.right, novo(), true); return e; }
    if (n.type === 'Property') { const k = n.key.name || n.key.value; if (n.computed) v(n.key, novo()); v(n.value, novo(), plano || CHAVES.has(k)); return e; }
    if (n.type === 'CallExpression') { v(n.callee, novo()); const c = n.callee, k = c.type === 'MemberExpression' ? c.property.name : c.name; n.arguments.forEach(a => v(a, novo(), CHAMADAS.has(k))); return e; }
    if (n.type === 'MemberExpression') { v(n.object, novo()); if (n.computed) v(n.property, novo(), true); return e; }
    if (n.type === 'SwitchCase') { v(n.test, novo(), true); n.consequent.forEach(x => v(x, novo())); return e; }
    for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const x = n[k]; if (Array.isArray(x)) x.forEach(y => v(y, novo())); else if (x && typeof x.type === 'string') v(x, novo()); }
    return e;
  };
  v(ast, novo()); const c = [...sub, ...com].sort((a, b) => b[0] - a[0]); for (const [a, e, t] of c) src = src.slice(0, a) + t + src.slice(e);
  acorn.parse(src, { ecmaVersion: 2022 }); return src.replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n');
};
/* os textos que outro código usa como nome (de rio, de povo) não podem mudar aqui */
exports.textos = src => { const s = new Set(); (function a(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(a); if (n.type === 'Literal' && typeof n.value === 'string') s.add(n.value); if (n.type === 'Property' && !n.computed) s.add(n.key.name || n.key.value); for (const k in n) if (k !== 'type') a(n[k]); })(acorn.parse(src, { ecmaVersion: 2022 })); return s; };
