(function () {
'use strict';
/* Na internet, quem carrega este programa é site/src/rede/rede.js: ele entrega os dados em __D, com as letras trocadas, e dá as funções ARQ, TRAZ, FILME e BUSCA.
   window.LEITOR_LICENCA é o nome que a marca-d'água mostra. */
var AVISO = 'O conteúdo deste estudo é protegido.';
function dec(b, k) { var s = atob(b), n = s.length, o = new Uint8Array(n), q = new TextEncoder().encode(k); for (var i = 0; i < n; i++) o[i] = s.charCodeAt(i) ^ q[i % q.length] ^ ((i * 31) & 255); return JSON.parse(new TextDecoder().decode(o)); }
var TUDO = window.__D || dec(window.__P, window.__K); window.__D = window.__P = window.__K = null; /* os livros da biblioteca: {gn: {…}, ap: {…}} */
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var html = document.documentElement, V = $('#v'), KEY = 'genesis-estudo:v3', S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; if (!localStorage.getItem(KEY)) { var ant = JSON.parse(localStorage.getItem('genesis-estudo:v2')) || {}; S = { ult: ant.ult, tam: ant.tam, heb: ant.heb }; } } catch (e) {}
function salva() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- o livro aberto. D, cap, verso e o resto são sempre dele; os endereços do Gênesis são #g1, #t1…, e os dos outros levam a sigla: #ap/g1 ---------- */
var LINGUA = { he: { n: 'hebraico', N: 'Hebraico', fs: 'hebraicas', da: 'Palavra hebraica' }, el: { n: 'grego', N: 'Grego', fs: 'gregas', da: 'Palavra grega' } };
var D, B, PX, CP, LG, LI, E, cap, verso, vk, GEN, ONDE = {};
var NOMEB = {}; if (TUDO.gn) NOMEB['Gênesis'] = 'gn'; if (TUDO.ap) NOMEB['Apocalipse'] = 'ap';
Object.keys(TUDO).forEach(function (b) { var o = ONDE[TUDO[b].lv.sigla] = { b: b, v: {} }; TUDO[b].caps.forEach(function (c) { c.cenas.forEach(function (s) { s.v.forEach(function (v) { o.v[v[0]] = c.n; }); }); }); });
function px(b) { return b === 'gn' ? '' : b + '/'; }
function casa(b) { return '#' + px(b).slice(0, -1); }
function usaLivro(b) {
  if (b === B) return; B = b; D = TUDO[b]; PX = px(b); CP = b === 'gn' ? '' : b; LG = D.lv.lg; LI = LINGUA[LG]; cap = {}; verso = {}; vk = {}; atual = null;
  /* a pintura, a palavra de abertura e as cores de cada capítulo vêm do cabeçalho de NN.md, na pasta do livro */
  D.caps.forEach(function (c) { cap[c.n] = c; c.cenas.forEach(function (s) { s.v.forEach(function (v) { verso[v[0]] = { n: c.n, t: v[1].join(' ').replace(/<\/?button[^>]*>/g, '') }; vk[v[0]] = s.k.concat(c.k0); }); }); });
  GEN = D.lv.nome + ' 1' + (D.caps.length > 1 ? ' a ' + D.caps[D.caps.length - 1].n : '');
  if (b === 'gn') E = S; else { S.l = S.l || {}; E = S.l[b] = S.l[b] || {}; } /* onde o leitor parou em cada livro */
  html.setAttribute('data-livro', b); html.setAttribute('data-lg', LG); var m = $('.marca'); m.href = casa(b); m.innerHTML = D.lv.nome + '<span lang="' + LG + '">' + D.lv.letras + '</span>';
  $$('#nav a').forEach(function (a) { a.setAttribute('href', '#' + PX + a.dataset.k); }); $('#aHeb legend').textContent = LI.N; $('#pal').setAttribute('aria-label', LI.da); window.FIG.PX = PX; window.FIG.vl = vl;
  $('#lvs').innerHTML = Object.keys(TUDO).filter(function (x) { return x !== b; }).map(function (x) { return '<a href="' + casa(x) + '">' + TUDO[x].lv.nome + '</a>'; }).join('');
}
function pr(r) { return '#' + PX + 'g' + verso[r].n + '-' + r.replace(':', '-'); } /* endereço do versículo no estudo */
function semPonto(w) { return w.replace(/[־׃.,·;:]/g, ''); } /* a palavra sem a pontuação */
/* os 66 livros; os que já estão na biblioteca viram link */
var LIVROS = [['Torá', 'Gênesis,Êxodo,Levítico,Números,Deuteronômio'], ['Históricos', 'Josué,Juízes,Rute,1 e 2 Samuel,1 e 2 Reis,1 e 2 Crônicas,Esdras,Neemias,Ester'], ['Sabedoria e poesia', 'Jó,Salmos,Provérbios,Eclesiastes,Cântico dos Cânticos'],
 ['Profetas', 'Isaías,Jeremias,Lamentações,Ezequiel,Daniel,Oseias,Joel,Amós,Obadias,Jonas,Miqueias,Naum,Habacuque,Sofonias,Ageu,Zacarias,Malaquias'], ['Evangelhos e Atos', 'Mateus,Marcos,Lucas,João,Atos'],
 ['Cartas e Apocalipse', 'Romanos,1 e 2 Coríntios,Gálatas,Efésios,Filipenses,Colossenses,1 e 2 Tessalonicenses,1 e 2 Timóteo,Tito,Filemom,Hebreus,Tiago,1 e 2 Pedro,1 a 3 João,Judas,Apocalipse']];

/* ---------- cores: a palavra e o texto que a explica têm sempre a mesma ---------- */
function corDe(l) { var c = /^g(\d+)$/.exec(atual || ''); c = c && cap[+c[1]].cor[l]; return c != null ? c : (l * 7 + (l >> 3)) % 8; }
function colore(r) { $$('[data-k]', r).forEach(function (e) { e.classList.add('k' + corDe(e.dataset.k)); }); $$('.t[data-l]', r).forEach(function (e) { if (!e.closest('.ex')) e.classList.add('kt', 'k' + corDe(e.dataset.l)); }); }
/* aproxima: acende juntas a palavra, a tradução e a explicação */
function acende(l) { $$('.liga').forEach(function (e) { e.classList.remove('liga'); }); if (l) $$('#v [data-k="' + l + '"]').forEach(function (e) { e.classList.add('liga'); }); }

/* ---------- palavras ---------- */
function glosa(w) { return w[2].map(function (i) { return D.lex[i] ? D.lex[i][0].split(/[,;(|]/)[0].trim() || 'objeto' : (D.pre[i] || '').split(',')[0]; }).filter(Boolean).join(' + '); }
/* em grego, o acento da maiúscula (Ὃ, Ἔ) fica à esquerda da letra e invade o espaço da palavra de antes: ela ganha um respiro */
function respiro(w) { return /^[\u1f1a-\u1f1d\u1f2a-\u1f2f\u1f3a-\u1f3f\u1f4a-\u1f4d\u1f5b\u1f5d\u1f5f\u1f6a-\u1f6f]/.test(w) ? 'g2' : /^[\u1f0a-\u1f0f\u1f18\u1f19\u1f28\u1f29\u1f38\u1f39\u1f48\u1f49\u1f59\u1f68\u1f69\u1fec]/.test(w) ? 'g1' : ''; }
function folga(t) { return t.split(' ').map(function (w) { var g = respiro(w); return g ? '<span class="' + g + '">' + w + '</span>' : w; }).join(' '); }
function botoes(ref) { return D.heb[ref].map(function (w, i) { var k = w[2].filter(function (x) { return vk[ref].indexOf(x) >= 0; })[0], g = respiro(w[0]), cl = (k ? 'kh k' + cap[verso[ref].n].cor[k] : '') + (g ? (k ? ' ' : '') + g : ''); return '<button data-w="' + ref + '/' + i + '"' + (cl ? ' class="' + cl + '"' : '') + (k ? ' data-k="' + k + '"' : '') + '>' + w[0] + '</button>' + (/־$/.test(w[0]) ? '' : ' '); }).join(''); }
function abrePalavra(lema, ref, i, de) {
  var L = D.lex[lema]; if (!L) return;
  var w = ref ? D.heb[ref][i] : null, h = '';
  h += '<span class="hb" lang="' + LG + '">' + (w ? semPonto(w[0]) : L[2]) + '</span>';
  if (w) h += '<p class="tr">' + esc(w[1]) + '</p>';
  h += '<p class="sn">' + esc(L[0]) + '</p>' + (L[1] ? '<p class="so">' + esc(L[1]) + '</p>' : '');
  h += '<h4>Na Bíblia inteira</h4><p class="bs">' + L[4] + '</p>' + grafico(L);
  if (L[5].length) h += '<h4>A mesma palavra em outros textos</h4>' + L[5].map(function (c) { return '<div class="cp">' + (c[3] ? '<a class="cr2" href="' + pr(c[3]) + '">' + livro(c[0]) + '</a>' : '<b class="cr2">' + livro(c[0]) + '</b>') + '<q>' + c[1].replace(/^“|”$/g, '') + '</q><p>' + c[2] + '</p>' + contexto(c[0]) + '</div>'; }).join('');
  if (w) {
    if (w[2].length > 1) h += '<h4>Como a palavra se forma</h4><p>' + w[2].map(function (x) { return D.lex[x] ? '<b lang="' + LG + '">' + D.lex[x][2] + '</b> ' + esc(D.lex[x][0].split(/[,;]/)[0]) : esc(D.pre[x] || ''); }).join(' + ') + '</p>';
    h += '<h4>Gramática em ' + ref + '</h4><p>' + esc(w[3]) + '</p>';
    if (L[2]) h += '<p class="so">Forma de dicionário: <b lang="' + LG + '">' + L[2] + '</b></p>';
  }
  var oc = L[3], k = 0;
  h += '<h4>' + (oc.length === 1 ? 'Só aparece neste versículo de ' + GEN : 'Em ' + GEN + ': ' + oc.length + ' versículos') + '</h4>';
  var aqui = atual && /^g/.test(atual) ? $$('.vs .he [data-w]').filter(function (b) { return lemas(b).indexOf(lema) >= 0; }).length : 0;
  if (aqui > 1) h += '<button type="button" class="ir fio" data-fio="' + lema + '">Seguir esta palavra no capítulo (' + aqui + ')</button>';
  oc.slice(0, 40).forEach(function (r) { k++; h += '<a class="oc" data-lem="' + lema + '" href="' + pr(r) + '"><b>' + r + '</b>' + verso[r].t + '</a>'; });
  if (oc.length > k) h += '<p class="so">e mais ' + (oc.length - k) + '.</p>';
  acende(lema); mostraPainel(h, de, 'k' + corDe(lema));
}
/* passagem de outro livro: a ideia no original, por que está aqui e o que diz o texto inteiro */
function chave(r) { return r.replace(/^([1-3]) /, '$1'); }
function capDe(r) { return chave(r).split(':')[0]; }
function contexto(r) { var c = D.pas[capDe(r)]; return c ? '<details class="ctx"><summary>O que diz ' + livro(capDe(r)) + ' inteiro</summary><p>' + c + '</p></details>' : ''; }
function abrePassagem(k, de) {
  var c = D.pas[capDe(k)], v = D.pav[k], gr = v && /[\u0370-\u03ff\u1f00-\u1fff]/.test(v[2]), h = '<p class="pas">' + livro(k) + '</p>'; if (!c && !v) return;
  if (v) h += (v[2] ? '<p class="ori' + (gr ? ' ogr' : '') + '" lang="' + (gr ? 'el' : 'he') + '">' + (gr ? folga(v[2]) : v[2]) + '</p>' : '') + '<h4>A ideia no texto original</h4><p>' + v[0] + '</p><h4>Por que aparece aqui, e até onde vai</h4><p>' + v[1] + '</p>';
  h += '<h4>O texto inteiro: ' + livro(capDe(k)) + '</h4><p>' + c + '</p>';
  if (!v) { var ou = Object.keys(D.pav).filter(function (x) { return capDe(x) === capDe(k); }); if (ou.length) h += '<p class="ous">Neste capítulo, também estudados: ' + ou.map(function (x) { return '<button type="button" class="rx" data-p="' + x + '">' + (x.split(':')[1] ? 'versículo ' + x.split(':')[1] : 'o conjunto') + '</button>'; }).join(', ') + '</p>'; }
  var q = chave(k).split(' '), o = ONDE[q[0]], n = o && o.v[q[1]]; if (n) h += '<p><a class="ir" href="#' + px(o.b) + 'g' + n + '-' + q[1].replace(':', '-') + '">Estudar ' + livro(k) + ' a fundo</a></p>';
  mostraPainel(h, de, 'pas');
}
function mostraPainel(h, de, cl) {
  $('#palc').className = cl; var P = $('#pal'), novo = P.hidden; if (de && !de.closest('#pal')) P.dataset.q = de.closest('#quiz') ? 1 : ''; if (novo && de) ancora(function () { P.hidden = false; html.classList.add('compal'); }); $('#palc').innerHTML = h; P.hidden = false; P.scrollTop = 0;
  if (novo) { P.classList.remove('vem'); void P.offsetWidth; P.classList.add('vem'); $('.fx').focus({ preventScroll: true }); }
  if (de && de.isConnected && innerWidth <= 720) { var lim = innerHeight - P.offsetHeight - 24, y = de.getBoundingClientRect().bottom; if (y > lim) scrollBy({ top: y - lim, behavior: 'smooth' }); }
}
/* a trilha: o que se aprende num passo abre os seguintes */
function vl(r) { return verso[r] ? '<a class="r" href="' + pr(r) + '">' + r + '</a>' : D.pav[D.lv.sigla + ' ' + r] ? '<button type="button" class="rx" data-p="' + D.lv.sigla + ' ' + r + '">' + r + '</button>' : r; }
function vls(a) { return a.map(vl).join(', ').replace(/, ([^,]*)$/, ' e $1'); }
function falta(c, i) { /* a lista do que falta, como estava no fim do passo i */
  var e = c.cenas[i] && c.cenas[i].es; if (!e || !e.length) return ''; var tx = ['ainda falta', 'pela metade', 'resolvido', 'novo'];
  return '<div class="lf"><b>' + c.li.t + '</b><ul>' + e.map(function (x) { return '<li class="f' + x[1] + '"><span>' + x[0] + '</span><small>' + tx[x[1]] + '</small></li>'; }).join('') + '</ul></div>';
}
function abreChave(k, de) {
  var x = D.ch[k], n = +k.split('.')[0], c = cap[n], g = de.closest('.gr'), r = '';
  if (c.li && c.li.k === k) { /* quantos passos já foram vencidos: no último versículo do passo a lista já aparece riscada; antes dele, como o passo anterior a deixou */
    var cv = g ? $$('.cv', g) : [], u = cv[cv.length - 1], q = atual !== 'g' + n ? c.cenas.length : g ? $$('.gr').indexOf(g) + (u === de.closest('.cv') || u.compareDocumentPosition(de) & 4 ? 1 : 0) : de.closest('.jt') ? +de.closest('.jt').dataset.i : c.cenas.length;
    r = falta(c, Math.max(0, q - 1)); }
  mostraPainel('<p class="cho">Chave aprendida em ' + vl(x.v) + '</p><p class="pas">' + x.n + '</p><p>' + x.t + '</p>' + r + (x.u.length ? '<h4>Onde ela serve</h4><p>' + vls(x.u) + '.' + (x.m.length ? ' E, mais adiante no livro, em ' + vls(x.m) + '.' : '') + '</p>' : ''), de, 'pas cha');
}
function caminho(c) {
  if (!c.cenas.every(function (s) { return s.q; })) return '';
  return '<nav class="cam" aria-label="O caminho deste capítulo"><h2>O caminho deste capítulo</h2><p>Cada pergunta nasce da resposta anterior.</p><ol>' + c.cenas.map(function (s, i) { return '<li><a href="#" data-s="cena' + i + '"' + ((E.lidas || {})[c.n + '.' + i] ? ' class="lida"' : '') + '><i>' + (i + 1) + '</i><span>' + s.q + '</span><small>' + s.ref + '</small></a></li>'; }).join('') + '</ol>' + ((D.qz || {})['g' + c.n] ? '<p class="fq">Depois do último passo, <a href="#" data-s="quiz">um quiz com ' + D.qz['g' + c.n].length + ' perguntas</a>, para ver o que ficou.</p>' : '') + '</nav>';
}
function jaTem(s, i) { return s.us && s.us.length ? '<div class="col jt" data-i="' + i + '"><b>Para este passo, você já tem</b><ul>' + s.us.map(function (k) { return '<li><button type="button" data-ch="' + k + '">' + D.ch[k].n + '</button></li>'; }).join('') + '</ul></div>' : ''; }
function leva(c, i) {
  var s = c.cenas[i], aq = s.v.map(function (v) { return v[0]; });
  return '<div class="lv">' + (s.ap.length ? '<b class="lvt">O que você leva daqui</b>' + s.ap.map(function (k) { var x = D.ch[k], u = x.u.filter(function (r) { return aq.indexOf(r) < 0; }); return '<div class="lc"><h5>' + x.n + '</h5><p>' + x.t + '</p>' + (u.length + x.m.length ? '<small>Vai servir em ' + vls(u.concat(x.m)) + '</small>' : '') + '</div>'; }).join('') : '') + (s.mu ? falta(c, i) : '') + '</div>';
}
function chaveiro(c) {
  var ks = []; c.cenas.forEach(function (s) { ks = ks.concat(s.ap || []); }); if (!ks.length) return '';
  return '<details class="col chv"><summary>As ' + ks.length + ' chaves que você leva deste capítulo</summary><ul>' + ks.map(function (k) { return '<li><b>' + D.ch[k].n + '</b> ' + D.ch[k].t + ' <small>' + vl(D.ch[k].v) + '</small></li>'; }).join('') + '</ul></details>';
}
/* em que livros dos 66 a palavra aparece */
var NOMES = 'Gênesis,Êxodo,Levítico,Números,Deuteronômio,Josué,Juízes,Rute,1 Samuel,2 Samuel,1 Reis,2 Reis,1 Crônicas,2 Crônicas,Esdras,Neemias,Ester,Jó,Salmos,Provérbios,Eclesiastes,Cântico dos Cânticos,Isaías,Jeremias,Lamentações,Ezequiel,Daniel,Oseias,Joel,Amós,Obadias,Jonas,Miqueias,Naum,Habacuque,Sofonias,Ageu,Zacarias,Malaquias,Mateus,Marcos,Lucas,João,Atos,Romanos,1 Coríntios,2 Coríntios,Gálatas,Efésios,Filipenses,Colossenses,1 Tessalonicenses,2 Tessalonicenses,1 Timóteo,2 Timóteo,Tito,Filemom,Hebreus,Tiago,1 Pedro,2 Pedro,1 João,2 João,3 João,Judas,Apocalipse'.split(',');
function livro(r) { var p = chave(r).split(' '), i = D.liv.indexOf(p[0]); return (NOMES[i] || { Sb: 'Sabedoria', Br: 'Baruc', Eclo: 'Eclesiástico', Tb: 'Tobias', '2Mac': '2 Macabeus' }[p[0]] || p[0]) + ' ' + (p[0] === 'Jd' ? p[1].replace('1:', '') : p[1]); }
function mil(n) { return String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1.'); }
function grafico(L) { /* L[7]: a palavra, na língua do livro; L[6]: as que lhe correspondem na outra língua da Bíblia */
  var gre = LG === 'el', c = [], th = 0, tg = 0, nh = L[7].length, gs = L[6].filter(function (g) { return D.gr[g]; }); for (var i = 0; i < 66; i++) c[i] = 0;
  L[7].forEach(function (x) { c[x[0]] += x[1]; th += x[1]; }); gs.forEach(function (g) { D.gr[g][1].forEach(function (x) { c[x[0]] += x[1]; tg += x[1]; }); });
  if (!th) return ''; var ma = Math.max.apply(null, c.slice(0, 39)) || 1, mn = Math.max.apply(null, c.slice(39)) || 1, top = L[7].slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3).map(function (x) { return NOMES[x[0]] + ' (' + mil(x[1]) + ')'; });
  var bar = function (a, b, m, k) { return '<div class="gb ' + k + '" style="flex:' + (b - a) + '">' + c.slice(a, b).map(function (n, j) { return '<i data-n="' + NOMES[a + j] + ': ' + (n ? mil(n) + (n > 1 ? ' vezes' : ' vez') : 'não aparece') + '"><s style="height:' + (n ? Math.max(4, n / m * 100) : 0) + '%"></s></i>'; }).join('') + '</div>'; };
  var at = !gre || gs.length, nt = gre || gs.length, ol = gre ? 'he' : 'el';
  return '<figure class="gf"><div class="gx">' + (at ? bar(0, 39, ma, gre ? 'gg' : 'gh') : '') + (nt ? bar(39, 66, mn, gre ? 'gh' : 'gg') : '') + '</div><div class="gl">' + (at ? '<span style="flex:39">Antigo Testamento</span>' : '') + (nt ? '<span style="flex:27">Novo Testamento</span>' : '') + '</div><p class="gn" aria-live="polite">' +
    (th === 1 ? (gre ? 'Uma única vez em todo o Novo Testamento.' : 'Uma única vez em toda a Bíblia hebraica.') : mil(th) + (gre ? ' vezes no Novo Testamento, em ' : ' vezes na Bíblia hebraica, em ') + (nh > 1 ? nh + ' livros. ' + (nh > 3 ? 'Mais em ' : '') + top.join(', ') : '1 livro, ' + NOMES[L[7][0][0]]) + '.') + (gs.length ? (gre ? ' Em hebraico, no Antigo Testamento, corresponde a <em lang="' : ' Em grego, no Novo Testamento, corresponde a <em lang="') + ol + '">' + gs.map(function (g) { return D.gr[g][0]; }).join('</em> e <em lang="' + ol + '">') + '</em>, ' + mil(tg) + (tg > 1 ? ' vezes.' : ' vez.') : '') + '</p></figure>';
}
function lemas(b) { var p = b.dataset.w.split('/'); return D.heb[p[0]][+p[1]][2]; }
function fechaPalavra() { var P = $('#pal'); if (!P.hidden) ancora(function () { P.hidden = true; html.classList.remove('compal'); }); $$('.he .on').forEach(function (b) { b.classList.remove('on'); }); acende(null); }
/* mantém no lugar o trecho que está no meio da tela enquanto f() muda o tamanho da página */
function ancora(f) { var x = Math.min(innerWidth / 2, 400), e = null; [.45, .35, .55, .65, .25].some(function (k) { var q = document.elementFromPoint(x, innerHeight * k); q = q && q.closest && q.closest('#v p, #v .vt, #v h3, #v .vs, #v .fig, #v .obra, #v button'); if (q) e = q; return q; }); var a = e ? e.getBoundingClientRect().top : 0; f(); if (e && e.isConnected) { var d = e.getBoundingClientRect().top - a; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); } }

/* ---------- fios: seguir uma palavra pelo capítulo ---------- */
var fio = null;
function abreFio(l) {
  fechaFio(); fechaPalavra(); var b = $$('.vs .he [data-w]').filter(function (x) { return lemas(x).indexOf(l) >= 0; }); if (!b.length) return; if (html.getAttribute('data-heb') === 'nao') { S.heb = 'sim'; prefs(); }
  fio = { l: l, b: b, i: 0 }; html.classList.add('fiando'); b.forEach(function (x) { x.classList.add('fi'); x.closest('.vs').classList.add('tem'); }); var y = innerHeight / 2; for (var i = 0; i < b.length; i++) if (b[i].getBoundingClientRect().top < y) fio.i = i; if (b[0].getBoundingClientRect().top > y) fio.i = 0; $('#fio').hidden = false; passaFio(0);
}
function passaFio(d) { if (!fio) return; fio.i = (fio.i + d + fio.b.length) % fio.b.length; fio.b.forEach(function (x, j) { x.classList.toggle('ag', j === fio.i); }); var x = fio.b[fio.i], L = D.lex[fio.l]; $('#fiot').innerHTML = '<b lang="' + LG + '">' + L[2] + '</b> <span>' + esc(L[0].split(/[;(]/)[0]) + '</span> <em>' + (fio.i + 1) + ' de ' + fio.b.length + ' · ' + x.dataset.w.split('/')[0] + '</em>'; x.closest('.vs').scrollIntoView({ block: 'center', behavior: suave() }); }
function fechaFio() { if (!fio) return; fio.b.forEach(function (x) { x.classList.remove('fi', 'ag'); x.closest('.vs').classList.remove('tem'); }); fio = null; html.classList.remove('fiando'); $('#fio').hidden = true; }
function suave() { return CENA.calmo ? 'instant' : 'smooth'; }

/* ---------- páginas ---------- */
function cenaDe(r) { var c = cap[verso[r].n].cenas.filter(function (s) { return s.v.some(function (v) { return v[0] === r; }); })[0]; return c ? ', ' + c.nome : ''; }
function inicio() {
  html.removeAttribute('data-cap'); document.title = D.lv.aba;
  var at = E.ult && cap[E.ult] ? E.ult : 1, c0 = E.pos && verso[E.pos.r] && cap[E.pos.n], fk = (D.film || {}).livro ? 'livro' : D.caps.length === 1 ? 'c1' : 'livro', h = '';
  h += '<section class="abert"><div class="d3 mar" aria-hidden="true"></div><div class="at"><h1>' + D.lv.h1 + '</h1><p>' + D.lv.sub + '</p>' +
    (E.lei && verso[E.lei] ? '<a class="ir" href="#' + PX + 't' + uni(E.lei).n + '-' + E.lei.replace(':', '-') + '">Continuar a ler em ' + E.lei + '</a> <a class="ir vaz" href="#' + PX + (c0 ? 'g' + E.pos.n + '-' + E.pos.r.replace(':', '-') + '">Continuar o estudo em ' + E.pos.r : 'capitulos">Estudar a fundo') + '</a>' : c0 ? '<a class="ir" href="#' + PX + 'g' + E.pos.n + '-' + E.pos.r.replace(':', '-') + '">Continuar em ' + E.pos.r + cenaDe(E.pos.r) + '</a>' : '<a class="ir" href="#' + PX + 't1">Começar a ler</a> <a class="ir vaz" href="#' + PX + 'capitulos">Estudar a fundo</a>') + ((D.film || {})[fk] ? ' <a class="ir vaz" href="#' + PX + 'video">Ver o resumo em vídeo</a>' : '') + '</div><p class="pala" aria-live="polite"></p></section>';
  h += prontos() + filme(fk, '<p>' + D.lv.filme + '</p>');
  h += '<nav id="capitulos" class="frisos' + (D.caps.length > 10 ? ' mais' : '') + '" aria-label="Capítulos"><div class="friso">' + D.caps.map(function (c) { var a = c.art, li = c.cenas.filter(function (x, i) { return (E.lidas || {})[c.n + '.' + i]; }).length; return '<a href="#' + PX + 'g' + c.n + '" data-n="' + c.n + '"' + (c.n === at ? ' class="on"' : '') + '><i style="background-image:url(' + ARQ('img/' + a[0] + '_p.jpg') + ');background-position:' + a[2] + '"></i><b>' + c.n + '</b><div><strong>' + c.title + '</strong><span>' + c.thesis + '</span>' + (li ? '<span class="li">' + (li === c.cenas.length ? 'Lido' : li + ' de ' + c.cenas.length + ' cenas lidas') + '</span>' : '') + (selo('g' + c.n) ? '<span class="li">' + selo('g' + c.n) + '</span>' : '') + '</div></a>' + (c.n % 10 === 0 && c.n < D.caps.length ? '</div><div class="friso">' : ''); }).join('') + '</div></nav>';
  h += '<section class="faixa amostra"><div class="in"><h2>Toque numa palavra</h2><p class="sub">' + D.lv.toque.replace('@N', mil(Object.keys(D.heb).reduce(function (s, r) { return s + D.heb[r].length; }, 0))).replace('@GEN', GEN) + '</p><div class="vgr">' +
    D.lv.am[1].map(function (g, i) { var w = D.heb[D.lv.am[0]][i]; return '<button data-w="' + D.lv.am[0] + '/' + i + '"><span lang="' + LG + '">' + semPonto(w[0]) + '</span><em>' + esc(w[1]) + '</em><small>' + g + '</small></button>'; }).join('') + '</div></div></section>';
  h += '<section class="faixa"><div class="in duo"><div><h2>' + D.origem.title + '</h2><p class="sub">' + D.origem.thesis + ' ' + D.lv.origem + '</p><a class="ir" href="#' + PX + 'origem">Ler antes de começar</a></div><img loading="lazy" src="' + ARQ('img/' + D.lv.foto[0] + '.jpg') + '" alt="' + D.lv.foto[1] + '"></div></section>';
  V.innerHTML = h + listaTextos() + livrosHtml() + pe(); ligaFilme();
  $$('.friso a').forEach(function (a) { var f = function () { $$('.friso a').forEach(function (x) { x.classList.toggle('on', x === a); }); }; a.addEventListener('mouseenter', f); a.addEventListener('focus', f); });
  var mar = $('.mar'), ab = window.ABERTURA(mar, D.lv.pal.length ? D.lv.pal : D.caps.map(function (c) { return c.abre; }), D.lv.cena), pt = 0; limpa.push(function () { clearInterval(pt); ab.fim(); });
  mar.addEventListener('palavra', function (e) { var w = e.detail; $('.pala').innerHTML = '<b>' + w[1] + '</b> ' + w[2] + ' <a class="r" href="' + pr(w[3]) + '">' + w[3] + '</a>'; });
  ab.vai(0); var livre = true; pt = setInterval(function () { if (livre && !document.hidden && !CENA.calmo && scrollY < innerHeight * .8) { pal = (pal + 1) % ab.PAL.length; ab.vai(pal); } }, 8500); var pal = 0;
  $$('.friso a').forEach(function (a) { var f = function () { livre = false; pal = D.lv.pal.length ? Math.max(0, ab.PAL.map(function (w) { return verso[w[3]].n; }).indexOf(+a.dataset.n)) : a.dataset.n - 1; ab.vai(pal); }; a.addEventListener('mouseenter', f); a.addEventListener('focus', f); a.addEventListener('mouseleave', function () { livre = true; }); });
}
/* os livros que já estão na biblioteca, logo abaixo da abertura: é por aqui que se troca de livro */
function faixaDe(b) { var c = TUDO[b].caps; return TUDO[b].lv.nome + ' 1' + (c.length > 1 ? ' a ' + c[c.length - 1].n : ''); }
function prontos() {
  var bs = Object.keys(TUDO); if (bs.length < 2) return '';
  return '<nav class="lvp" aria-label="Livros prontos">' + bs.map(function (b) { var a = TUDO[b].caps[0].art; return '<a href="' + casa(b) + '"' + (b === B ? ' class="on" aria-current="page"' : '') + '><i style="background-image:url(' + ARQ('img/' + a[0] + '_p.jpg') + ');background-position:' + a[2] + '"></i><span><b>' + faixaDe(b) + '</b><small>' + (b === B ? 'Você está aqui' : 'Lido a partir do ' + LINGUA[TUDO[b].lv.lg].n) + '</small></span></a>'; }).join('') + '</nav>';
}
function livrosHtml() {
  var bs = Object.keys(TUDO);
  return '<section class="faixa" id="livros" style="background:var(--tint)"><div class="in"><h2>Os livros</h2><p class="sub">Já dá para ler e estudar ' + bs.map(faixaDe).join(' e ') + '. Os demais entram na biblioteca à medida que ficam prontos.</p><div class="livros">' + LIVROS.map(function (g) { return '<div><h3>' + g[0] + '</h3><p>' + g[1].split(',').map(function (n) { return NOMEB[n] ? '<a href="' + casa(NOMEB[n]) + '">' + TUDO[NOMEB[n]].lv.nome + '</a>' : n; }).join('<br>') + '</p></div>'; }).join('') + '</div></div></section>';
}
function pe() { return '<footer class="pe"><p>Texto hebraico: Westminster Leningrad Codex, com análise morfológica da <a href="https://github.com/openscriptures/morphhb" target="_blank" rel="noopener">Open Scriptures Hebrew Bible</a>, livre para qualquer pessoa usar (<a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>). Novo Testamento grego: Nestle 1904, texto de Diego Renato dos Santos, morfologia de Ulrik Sandborg-Petersen (CC0).' + (LG === 'el' ? ' Antigo Testamento em grego (a Septuaginta): edição de Henry Barclay Swete, em domínio público.' : '') + ' A contagem segue os números de Strong. Mapas: Natural Earth. As obras de arte estão em domínio público ou em acesso aberto (CC0).</p>' + (D.film ? '<p>Vídeos: animação 3D feita para este site. Céus, terrenos, árvores e pedras de Poly Haven (CC0), corpo humano de base do MakeHuman (CC0), narração com voz sintética Kokoro (Apache 2.0).</p>' : '') + '<p>Pesquisa e redação assistidas por inteligência artificial. As referências dos dossiês devem ser conferidas nas obras citadas.</p></footer>'; }

/* ---------- filmes: o resumo antes da leitura ---------- */
function mmss(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
function filme(k, dep) {
  var f = (D.film || {})[k]; if (!f) return '';
  return '<section class="filme" id="video" aria-label="Resumo em vídeo"><div class="tela"><video preload="none" playsinline controlslist="nodownload noremoteplayback" disablepictureinpicture poster="' + ARQ('video/' + (f.a || k) + '.jpg') + '" data-v="video/' + (f.a || k) + '.mp4" aria-label="' + esc(f.tp || f.t) + '"></video><button type="button" class="play" data-play><i aria-hidden="true"></i><span><b>' + esc(f.t) + '</b><small>Vídeo de ' + mmss(f.d) + ', com narração e legendas</small></span></button></div><div class="fbx"><details><summary>Ler a narração</summary><p>' + f.f.map(esc).join('</p><p>') + '</p></details>' + (dep || '') + '</div></section>';
}
function ligaFilme() {
  var v = $('.filme video'); if (!v) return; var b = $('.filme .play'), blob = 0, para = null;
  function falhou() { v.controls = false; b.hidden = false; $('small', b).textContent = 'O vídeo não abriu. Toque para tentar de novo.'; blob = 0; para = null; v.removeAttribute('src'); }
  function toca() { b.hidden = true; v.controls = true; if (window.FILME) para = para || FILME(v, v.dataset.v, falhou); else if (!v.src) v.src = ARQ(v.dataset.v); var q = v.play(); if (q && q.catch) q.catch(function () {}); }
  b.addEventListener('click', function () { toca(); v.focus(); });
  v.addEventListener('error', function () { if (window.FILME || blob || !v.src) return; blob = 1; fetch(ARQ(v.dataset.v)).then(function (x) { if (!x.ok) throw 0; return x.blob(); }).then(function (x) { v.src = URL.createObjectURL(new Blob([x], { type: 'video/mp4' })); v.play().catch(function () {}); }).catch(falhou); });
  function solta() { if (para) para(); para = null; v.removeAttribute('src'); v.load(); }
  v.addEventListener('ended', function () { v.controls = false; b.hidden = false; solta(); });
  limpa.push(function () { v.pause(); solta(); });
}

function capitulo(n, alvo) {
  var c = cap[n], a = c.art; html.setAttribute('data-cap', CP + n); document.title = D.lv.nome + ' ' + n + ': ' + (c.tp || c.title);
  var img = a[4] && innerWidth <= 720 ? '<img class="arte" src="' + ARQ('img/' + a[0] + '_c.webp') + '" alt="' + a[3] + '" style="object-position:50% 0">' : '<img class="arte" srcset="' + ARQ('img/' + a[0] + '_m.webp') + ' 1080w, ' + ARQ('img/' + a[0] + '.jpg') + ' 1920w" sizes="' + (a[1] === 'retrato' && innerWidth > 720 ? '48vw' : '100vw') + '" src="' + ARQ('img/' + a[0] + '.jpg') + '" alt="' + a[3] + '" style="object-position:' + a[2] + '">'; /* a[4]: a obra tem enquadramento só do celular */
  var h = '<section class="capa ' + a[1] + '">' + (a[1] === 'retrato' ? '<div class="mo">' + img + '</div>' : img) + '<div class="tx"><p class="num">' + D.lv.nome + ' ' + c.range + '</p><h1>' + c.title + '</h1><p class="te">' + c.thesis + '</p></div><div class="cr">' + a[3] + ' <button type="button" data-obra="' + a[0] + '">Ver a obra inteira</button></div></section>';
  var r0 = c.cenas[0].v[0][0]; h += '<div class="col mod">' + modo(false, n, r0) + '</div>';
  h += filme('c' + n);
  h += '<nav class="cbar" aria-label="Partes do capítulo">' + c.cenas.map(function (s, i) { return '<a href="#" data-s="cena' + i + '">' + s.nome + '</a>'; }).join('') + ((D.qz || {})['g' + n] ? '<a class="ds" href="#" data-s="quiz">Quiz</a>' : '') + '<a class="ds" href="#" data-s="dossie">Dossiê</a></nav>';
  h += '<div class="col intro">' + c.intro + '</div>' + caminho(c);
  c.cenas.forEach(function (s, i) {
    h += '<section class="cena" id="cena' + i + '"><div class="in">' + (s.q ? '<p class="psn">Passo ' + (i + 1) + ' de ' + c.cenas.length + '</p>' : '') + '<header><h2>' + s.nome + '</h2>' + (s.q ? '<p class="per">' + s.q + '</p>' : '') + '<span class="tp">' + minutos(s.h) + '</span><button type="button" data-il="' + i + '" aria-pressed="false">Mostrar palavra por palavra</button></header>';
    s.v.forEach(function (v) {
      var r = v[0], p = r.split(':');
      h += '<div class="vs" id="v' + p[0] + '-' + p[1] + '"><a href="#c' + p[0] + '-' + p[1] + '" data-c="' + r + '" title="Ir ao comentário">' + (+p[0] !== n ? r : p[1]) + '</a><p class="pt">' + v[1].map(function (l) { return '<span>' + (B === 'gn' && n === 5 ? l.replace(/E morreu\./, '<b class="sino">E morreu.</b>') : l) + '</span>'; }).join('') + '</p><p class="he" lang="' + LG + '">' + botoes(r) + '</p></div>';
    });
    h += '</div></section>' + jaTem(s, i) + '<div class="col gr">' + s.h.replace('[[leva]]', function () { return leva(c, i); }) + '</div>';
  });
  h += '<div class="col fecho">' + c.fecho + '</div>' + chaveiro(c) + quizHtml('g' + n);
  h += dossieHtml(c.dossie, 'Dossiê', 'O mesmo texto visto por quem escava, por quem pensa e por quem reza. Escolha por onde entrar.');
  var ant = cap[n - 1], pro = cap[n + 1];
  h += '<div class="fimt"><p>Terminou o estudo? Agora leia o texto inteiro, de uma vez.</p>' + modo(false, n, r0) + (uni(r0).x ? '<p><button type="button" class="lk" data-pq="u' + uni(r0).n + '">Por que a leitura usa estas palavras, e não outras</button></p>' : '') + '</div>';
  h += '<nav class="pg">' + (ant ? link(ant, 'Capítulo anterior') : '<a class="cp1" href="#' + PX + 'origem" style="background-image:url(' + ARQ('img/' + D.lv.foto[0] + '_p.jpg') + ')"><span><small>Antes de tudo</small><b>Origem do livro</b></span></a>') + (pro ? link(pro, 'Próximo capítulo') : fimPronto()) + '</nav>';
  V.innerHTML = h + pe(); ligaFilme(); colore(V); figuras(V).forEach(function (f) { limpa.push(f); }); ligaDossie(c.dossie); ligaQuiz('g' + n); espia(c); vida(n); E.ult = n; salva();
}
/* ---------- só o texto: leitura corrida pelas unidades do original ---------- */
function uni(r) { return D.tex.filter(function (u) { return u.p.some(function (p) { return p.some(function (v) { return v[0] === r; }); }); })[0]; }
function modo(txt, n, r) { var u = uni(r), v = r.replace(':', '-'), on = ' class="on" aria-current="page"'; return '<nav class="modo" aria-label="Ler ou estudar"><a href="#' + PX + 't' + u.n + '-' + v + '"' + (txt ? on : '') + '>Ler</a><a href="#' + PX + 'g' + n + (txt ? '-' + v : '') + '"' + (txt ? '' : on) + '>Estudar</a></nav>'; }
function textoCorrido(n) {
  var u = D.tex[n - 1], r0 = u.p[0][0][0], c0 = '', a = D.tex[n - 2], b = D.tex[n]; html.setAttribute('data-cap', CP + verso[r0].n); document.title = (u.tp || u.t) + ' (' + D.lv.nome + ' ' + u.r + ')';
  var h = '<article class="corr' + (S.nv === 'nao' ? ' semn' : '') + (S.ho === 'sim' ? ' comh' : '') + (S.se === 'nao' ? ' sems' : '') + '">' + modo(true, verso[r0].n, r0) + '<header><p class="num">' + D.lv.nome + ' ' + u.r + '</p><h1>' + u.t + '</h1></header>' + 
    (u.q ? '<p class="leg"><span class="ls">O que está <i class="glo">nesta cor</i> não foi escrito no ' + LI.n + '. É o sentido que ajuda a entender a frase. ' + (u.x ? '<button type="button" class="lk" data-pq="">Por que escolhi estas palavras, e não outras</button>. ' : '') + '</span>Toque num versículo para saber o que ele quer dizer.</p>' : '') + '<div class="opc">' + (u.q ? '<button type="button" data-op="se" aria-pressed="' + (S.se !== 'nao') + '">Sentido no texto</button>' : '') + '<button type="button" data-op="nv" aria-pressed="' + (S.nv !== 'nao') + '">Números</button><button type="button" data-op="ho" aria-pressed="' + (S.ho === 'sim') + '">' + LI.N + '</button></div>';
  u.p.forEach(function (p) {
    h += '<div class="pr"><p>' + p.map(function (v) { var q = v[0].split(':'), mk = q[0] !== c0 && c0 ? '<i class="corte">Nas Bíblias comuns, aqui começa o capítulo ' + q[0] + '</i>' : ''; c0 = q[0]; if (u.q) return mk + '<span class="vt vq" id="t' + q[0] + '-' + q[1] + '" data-q="' + v[0] + '">' + ('<button type="button" class="vn" aria-expanded="false" aria-label="O que quer dizer ' + v[0] + '">' + (q[1] === '1' ? v[0] : q[1]) + '</button>' + v[1].join('<br>')).replace(/^(<button.*?<\/button>[^\s<]*)/, '<span class="nw">$1</span>') + '</span>'; return mk + '<span class="vt" id="t' + q[0] + '-' + q[1] + '"><a href="' + pr(v[0]) + '" title="Abrir o estudo de ' + v[0] + '">' + (q[1] === '1' ? v[0] : q[1]) + '</a>' + v[1].join('<br>') + '</span>'; }).join(' ') + '</p><p class="hc" lang="' + LG + '">' + p.map(function (v) { return D.heb[v[0]].map(function (w, i) { return '<button type="button" data-w="' + v[0] + '/' + i + '">' + w[0] + '</button>' + (/־$/.test(w[0]) ? '' : ' '); }).join(''); }).join('') + '</p></div>';
  });
  h += '</article>' + quizHtml('t' + n) + porque(u);
  if (u.nota) h += '<section class="decs"><h2>Por que o texto começa e termina aqui</h2><p class="nt">' + u.nota + '</p></section>';
  if (u.d.length) h += '<section class="decs"><h2>Onde a tradução de costume engana</h2><p>O texto acima não é tradução literal. Ele diz, em português de hoje, o que a frase queria dizer no seu tempo. Estes são os pontos em que a palavra costumeira engana.</p><dl>' + u.d.map(function (d) { return '<div><dt><a class="r" href="#' + PX + 't' + n + '-' + d[0].replace(':', '-') + '">' + d[0] + '</a> ' + d[1] + '</dt><dd>' + d[2] + '</dd></div>'; }).join('') + '</dl></section>';
  h += '<div class="fimt">' + modo(true, verso[r0].n, r0) + '</div><nav class="pg">' + (a ? lt(a, 'Texto anterior') : '<a class="cp1" href="#' + PX + 'texto"><span><small>Voltar</small><b>Todos os textos</b></span></a>') + (b ? lt(b, 'Próximo texto') : fimPronto()) + '</nav>';
  V.innerHTML = h + pe(); ligaQuiz('t' + n);
  var sv, f = function () { clearTimeout(sv); sv = setTimeout(function () { var e = $$('.vt').filter(function (x) { return x.getBoundingClientRect().bottom > 90; })[0]; if (e && scrollY > 200) { E.lei = e.id.slice(1).replace('-', ':'); salva(); } guarda(); }, 350); };
  addEventListener('scroll', f, { passive: true }); limpa.push(function () { removeEventListener('scroll', f); clearTimeout(sv); });
}
/* por que cada acréscimo da leitura usa estas palavras, e não outras */
function porque(u) {
  if (!u.x) return ''; var nm = [['de', 'De onde veio'], ['por', 'Por que estas palavras'], ['nao', 'Por que não outras'], ['quer', 'O que essa escolha quer dizer']];
  return '<section class="decs pqs" id="porque"><h2>Por que estas palavras, e não outras</h2>' + u.x.a + '<p class="tg"><button type="button" data-pqt aria-pressed="false">Abrir todas</button></p>' + u.x.e.map(function (e, i) {
    return '<details class="pq" data-r="' + e.r + '"' + (i ? '' : ' open') + '><summary><b>' + e.r + '</b><span>' + e.t.map(function (t) { return e.g ? '<i class="glo">' + t + '</i>' : t; }).join(' e ') + '</span></summary><div>' + nm.map(function (k) { return '<h4>' + k[1] + '</h4><p>' + e[k[0]] + '</p>'; }).join('') + '<p class="vt0"><a href="#' + PX + 't' + u.n + '-' + e.r.replace(':', '-') + '">Voltar ao versículo ' + e.r + '</a></p></div></details>';
  }).join('') + '<div class="pqf">' + u.x.f + '</div></section>';
}
function vaiPorque(r) { if (!$('#porque')) { location.hash = PX + 't' + r.slice(1); setTimeout(function () { vaiPorque(''); }, 350); return; } var d = r ? $$('.pq[data-r="' + r + '"]') : []; d.forEach(function (x) { x.open = true; }); var e = d[0] || $('#porque'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 80, behavior: suave() }); if (d[0]) $('summary', d[0]).focus({ preventScroll: true }); }
/* toque no versículo: o que ele quer dizer, ali mesmo, e o caminho para o estudo */
function abreSentido(e) {
  var a = $('.qd', e), o = $('.vt.ab'); if (o) { $('.qd', o).remove(); o.classList.remove('ab'); $('.vn', o).setAttribute('aria-expanded', 'false'); } if (a) return;
  var r = e.dataset.q, s = document.createElement('span'); s.className = 'qd'; s.innerHTML = '<b>O que quer dizer</b><span>' + uni(r).q[r] + '</span>' + ($('.pq[data-r="' + r + '"]') ? '<button type="button" class="lk" data-pq="' + r + '">Por que estas palavras, e não outras</button>' : '') + '<a href="' + pr(r) + '">Estudar este versículo a fundo</a>';
  e.appendChild(s); e.classList.add('ab'); $('.vn', e).setAttribute('aria-expanded', 'true'); var b = s.getBoundingClientRect().bottom - innerHeight + 20; if (b > 0) scrollBy({ top: b, behavior: suave() });
}
function lt(u, s) { return '<a href="#' + PX + 't' + u.n + '" style="background-image:url(' + ARQ('img/' + cap[verso[u.p[0][0][0]].n].art[0] + '_p.jpg') + ')"><span><small>' + s + '</small><b>' + u.t + '</b></span></a>'; }
function listaTextos() { return '<section class="faixa so" id="texto"><div class="in"><h2>Ler</h2><p class="sub">' + D.lv.ler + '</p><ol>' + D.tex.map(function (u) { var q = 0; u.p.forEach(function (p) { q += p.length; }); return '<li><a href="#' + PX + 't' + u.n + '"><b>' + u.t + '</b><span>' + D.lv.nome + ' ' + u.r + ', ' + q + ' versículos' + (selo('t' + u.n) ? '<em>' + selo('t' + u.n) + '</em>' : '') + '</span></a></li>'; }).join('') + '</ol></div></section>'; }
function minutos(h) { var w = h.replace(/<[^>]+>/g, ' ').split(/\s+/).length; return 'cerca de ' + Math.max(1, Math.round(w / 190)) + ' min'; }
/* a pintura respira: clima, profundidade e escurecimento ao rolar */
function vida(n) {
  var cp = $('.capa'), im = $('.capa .arte'), host = document.createElement('div'); host.className = 'clima'; host.setAttribute('aria-hidden', 'true'); (im.parentNode).insertBefore(host, im.nextSibling); var v = window.ATMOS(host, cap[n].clima || CP + n), mx = 0, my = 0, x = 0, y = 0, raf = 0;
  function q() { raf = 0; x += (mx - x) * .08; y += (my - y) * .08; var k = Math.min(1, scrollY / Math.max(1, cp.offsetHeight)); if (!CENA.calmo) im.style.transform = 'scale(1.05) translate3d(' + (-x * 1.1).toFixed(3) + '%,' + (y * .9 + k * 5).toFixed(3) + '%,0)'; cp.style.setProperty('--k', k.toFixed(3)); if (Math.abs(mx - x) + Math.abs(my - y) > .004) raf = requestAnimationFrame(q); }
  var m = function (e) { if (e.pointerType !== 'mouse' || scrollY > cp.offsetHeight) return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (!raf) raf = requestAnimationFrame(q); }, s = function () { if (scrollY < cp.offsetHeight * 1.1 && !raf) raf = requestAnimationFrame(q); }; addEventListener('pointermove', m, { passive: true }); addEventListener('scroll', s, { passive: true }); q();
  var si = B === 'gn' && n === 5 ? new IntersectionObserver(function (e) { e.forEach(function (z) { if (z.isIntersecting) { z.target.classList.add('bate'); si.unobserve(z.target); } }); }, { rootMargin: '-35% 0px -40%' }) : null; if (si) $$('.sino').forEach(function (z) { si.observe(z); });
  limpa.push(function () { v.fim(); removeEventListener('pointermove', m); removeEventListener('scroll', s); cancelAnimationFrame(raf); if (si) si.disconnect(); });
}
/* depois do último capítulo pronto: o outro livro da biblioteca ou, se só há um, a lista dos capítulos */
function fimPronto() { var o = Object.keys(TUDO).filter(function (b) { return b !== B; })[0]; return o ? '<a href="' + casa(o) + '" style="background-image:url(' + ARQ('img/' + TUDO[o].caps[0].art[0] + '_p.jpg') + ');background-position:' + TUDO[o].caps[0].art[2] + '"><span><small>Fim do que está pronto. Outro livro para ler:</small><b>' + faixaDe(o) + '</b></span></a>' : '<a class="cp1" href="#' + PX + 'capitulos"><span><small>Fim do que está pronto</small><b>Voltar aos capítulos</b></span></a>'; }
function link(c, t) { return '<a href="#' + PX + 'g' + c.n + '" style="background-image:url(' + ARQ('img/' + c.art[0] + '_p.jpg') + ');background-position:' + c.art[2] + '"><span><small>' + t + '</small><b>' + c.n + '. ' + c.title + '</b></span></a>'; }
function dossieHtml(ds, t, sub) {
  return '<section class="dos" id="dossie"><div class="in"><h2>' + t + '</h2><p class="sub">' + sub + '</p><div class="dgr"><div class="dm" role="tablist">' + ds.map(function (d, i) { return '<button type="button" role="tab" data-d="' + d.id + '" aria-selected="false">' + d.lente + '</button>'; }).join('') + '</div><article class="col dp" id="dp"></article></div></div></section>';
}
function ligaDossie(ds) { V._ds = ds; V._ff = []; limpa.push(function () { V._ff.forEach(function (f) { f(); }); V._ff = []; }); mostraLente(ds[0].id); }
function mostraLente(id, rola) {
  var d = (V._ds || []).filter(function (x) { return x.id === id; })[0]; if (!d) return;
  $$('.dm button').forEach(function (b) { var on = b.dataset.d === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on && rola && b.scrollIntoView && innerWidth < 1000) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  var px = V._ds[(V._ds.indexOf(d) + 1) % V._ds.length]; $('#dp').innerHTML = '<h3>' + d.t + '</h3>' + d.h + '<button type="button" class="prox" data-d="' + px.id + '"><small>Próxima</small>' + px.lente + '</button>'; $('#dp').classList.remove('entra'); void $('#dp').offsetWidth; $('#dp').classList.add('entra');
  V._ff.forEach(function (f) { f(); }); V._ff = figuras($('#dp')); /* a figura da seção anterior desliga antes de a nova ligar */
  if (rola) endereco((atual === 'origem' ? 'origem-' : atual + '-d-') + id);
  if (rola) { var y = $('.dgr').getBoundingClientRect().top + scrollY - 130; if (scrollY > y) scrollTo(0, y); }
}
function endereco(h) { try { history.replaceState(history.state, '', '#' + PX + h); } catch (e) {} }
function origem() { html.removeAttribute('data-cap'); document.title = D.origem.tp || D.origem.title; V.innerHTML = '<style>.dos{min-height:100vh}</style>' + dossieHtml(D.origem.s, D.origem.title, D.origem.thesis) + '<nav class="pg">' + '<a class="cp1" href="' + casa(B) + '"><span><small>Voltar</small><b>Início</b></span></a>' + link(cap[1], 'Começar a leitura') + '</nav>' + pe(); ligaDossie(D.origem.s); }
function alfa(s) { return s.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').toLowerCase().replace(/ς/g, 'σ'); } /* as letras sem os sinais, para a ordem do alfabeto */
function lexico() {
  html.removeAttribute('data-cap'); document.title = 'Léxico ' + LI.n;
  var ks = Object.keys(D.lex).filter(function (k) { return D.lex[k][2]; }).sort(function (a, b) { return alfa(D.lex[a][2]) < alfa(D.lex[b][2]) ? -1 : 1; });
  V.innerHTML = '<section class="faixa"><div class="in"><h2>Léxico</h2><p class="sub">As ' + ks.length + ' palavras de ' + GEN + ', na ordem do alfabeto ' + LI.n + '. Toque numa delas para ver o que significa ao longo dos 66 livros da Bíblia, com comparações de outros textos.</p><input class="cx" id="lq" type="search" placeholder="' + D.lv.lexico + '" aria-label="Filtrar o léxico"><p class="vaz" hidden>Nenhuma palavra com esse sentido em ' + GEN + '.</p><div class="lx">' + ks.map(function (k) { return '<button type="button" class="k' + corDe(k) + '" data-l="' + k + '"><span>' + esc(D.lex[k][0]) + '</span><b lang="' + LG + '">' + D.lex[k][2] + '</b></button>'; }).join('') + '</div></div></section>' + pe();
  var tl, ul = 0; function filtra(f) { $$('.lx button').forEach(function (b) { b.hidden = !f(b); }); $('.vaz').hidden = $$('.lx button:not([hidden])').length > 0; }
  $('#lq').addEventListener('input', function () { var q = nz(this.value), n = ++ul; clearTimeout(tl); if (!q || !window.BUSCA) return filtra(function (b) { return !q || nz(b.textContent).indexOf(q) >= 0; });
    tl = setTimeout(function () { BUSCA({ l: q, b: B }).then(function (r) { if (n !== ul || atual !== 'lexico') return; var s = {}; r.k.forEach(function (k) { s[k] = 1; }); filtra(function (b) { return s[b.dataset.l]; }); }, function () {}); }, 180); });
}
/* ---------- os quizzes: um depois da leitura, outro depois do estudo ----------
   D.qz[k], com k = t1 (texto 1 da leitura) ou g1 (estudo do capítulo 1), é uma lista de {id, f, q pergunta, c citação, v versículos da resposta, o respostas, x explicação}.
   f: e escolha, t está no texto?, v de quem é a voz, o ordem, p pares. A ordem em que as respostas aparecem é sorteada, e nada na página diz qual é a certa antes de a pessoa responder.
   Fica guardado no aparelho, em E.qz[k]: r {id: o que respondeu}, n em que rodada está, p quantas acertou na primeira vez. */
var Q = null, RISCO = ['M4 4l8 8M12 4l-8 8', 'M2.8 9.2c1.7-2.6 3.5-2.6 5.2 0s3.5 2.6 5.2 0', 'M3 8.6l3.3 3.3L13 4.8'], JUIZO = ['errada', 'quase', 'certa'];
var PEDE = { e: 'Escolha uma resposta', t: 'Está no texto ou não está?', v: 'De quem é a voz?', o: 'Toque na ordem certa', p: 'Ligue os pares' };
var ROTULO = { t: [[1, 'Está no texto'], [0, 'Não está']], v: [[0, 'Texto'], [1, 'Tradição'], [2, 'Hipótese']] };
function risco(n) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + RISCO[n] + '"/></svg>'; }
function acertos(p, a) { var q = 0; if (p.f === 'e') return p.o[+a][2]; for (var i = 0; i < a.length; i++) q += +(+a[i] === (p.f === 'o' || p.f === 'p' ? i : p.o[i][2])); return q; }
function nota(p, a) { var c = acertos(p, a), n = p.f === 'e' ? 1 : p.o.length; return c === n ? 2 : c / n >= .6 ? 1 : 0; }
function placar(k) { var r = ((E.qz || {})[k] || {}).r || {}, s = { n: 0, f: 0, c: 0, q: 0 }; ((D.qz || {})[k] || []).forEach(function (p) { s.n++; if (r[p.id] == null) return; var x = nota(p, r[p.id]); s.f++; if (x === 2) s.c++; if (x === 1) s.q++; }); return s; }
function selo(k) { var s = placar(k); return !s.f ? '' : s.f < s.n ? 'Quiz: ' + s.f + ' de ' + s.n + ' respondidas' : 'Quiz: ' + s.c + ' de ' + s.n + ' certas'; }
/* onde cai a certa: ao longo do quiz ela passa por todas as letras, sem repetir a da pergunta anterior, para ninguém acertar pelo costume */
function lugar(p) {
  var s = (parseInt(Q.ps[0].id, 16) + (Q.s.n || 0) * 7919) % 2147483647 || 1, livres = [], ant = -1, n, i, c, cabe = function (y) { return y < n && y !== ant; }, outro = function (y) { return y !== ant; };
  for (i = 0; i < Q.ps.length; i++) if (Q.ps[i].f === 'e') { n = Q.ps[i].o.length; c = livres.filter(cabe); if (!c.length) { livres = [0, 1, 2, 3]; c = livres.filter(cabe); } s = s * 48271 % 2147483647; ant = c[s % c.length]; livres = livres.filter(outro); if (Q.ps[i] === p) return ant; }
}
/* a ordem sorteada: a mesma para a mesma pergunta e rodada, e nunca já resolvida */
function sorte(p) { var n = p.o.length, a = [], s = (parseInt(p.id, 16) + (Q.s.n || 0) * 7919) % 2147483647 || 1, i, j, x; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { s = s * 48271 % 2147483647; j = s % (i + 1); x = a[i]; a[i] = a[j]; a[j] = x; } if ((p.f === 'o' || p.f === 'p') && a.every(function (y, z) { return y === z; })) a.push(a.shift()); if (p.f === 'e') { j = lugar(p); for (i = 0; !p.o[a[i]][2]; i++); x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function quizHtml(k) {
  var ps = (D.qz || {})[k]; if (!ps) return ''; var le = k[0] === 't', tx = ps.map(function (p) { return p.q + ' ' + p.c + ' ' + p.x + ' ' + p.o.map(function (o) { return o[0] + ' ' + o[1] + ' ' + (p.f === 'p' ? o[2] : ''); }).join(' '); }).join(' ');
  return '<section class="quiz" id="quiz" aria-labelledby="qzt"><div class="in"><h2 id="qzt">' + (le ? 'Quiz da leitura' : 'Quiz do estudo') + '</h2><p class="sub">' + (le ? 'Para ver o que ficou do texto que você acabou de ler.' : 'Do primeiro ao último passo do capítulo, para ver o que ficou.') + ' São ' + ps.length + ' perguntas, ' + minutos(tx).replace('min', 'minutos').replace('de 1 minutos', 'de 1 minuto') + '. Errar também ensina: cada resposta vem com o porquê.</p><div class="qzc"><ol class="qzm" aria-label="Perguntas"></ol><div class="qzb"></div></div></div></section>';
}
function ligaQuiz(k) {
  Q = null; if (!$('#quiz')) return; var ps = D.qz[k], t = E.qz = E.qz || {}, s = t[k] || { r: {} }, r = {}; ps.forEach(function (p) { if (s.r[p.id] != null) r[p.id] = s.r[p.id]; }); s.r = r; /* pergunta que mudou de texto volta a ficar sem resposta */
  Q = { k: k, ps: ps, s: s, t: [] }; pintaQuiz(proxima(-1));
  var o = new IntersectionObserver(function (e) { var a = $('#vqz'); if (e[e.length - 1].isIntersecting) { a.hidden = true; if (a.dataset.f) voltaQuiz(''); } else if (a.dataset.k) { a.dataset.f = 1; a.hidden = false; } }, { rootMargin: '0px 0px -60% 0px' }); o.observe($('#quiz')); limpa.push(function () { o.disconnect(); Q = null; if ($('#vqz').dataset.k) $('#vqz').hidden = false; });
}
function guardaQuiz() { E.qz[Q.k] = Q.s; salva(); }
function proxima(i) { var n = Q.ps.length, j, k; for (k = 1; k <= n; k++) { j = (i + k) % n; if (Q.s.r[Q.ps[j].id] == null) return j; } return n; } /* a próxima sem resposta; se não há, o resultado */
function doVerso(r) { return '<a class="r" href="' + (Q.k[0] === 't' && verso[r] ? '#' + PX + 't' + uni(r).n + '-' + r.replace(':', '-') : pr(r)) + '">' + r + '</a>'; }
function lista(a) { return a.join(', ').replace(/, ([^,]*)$/, ' e $1'); }
function marcasQuiz() {
  $('.qzm').innerHTML = Q.ps.map(function (p, i) { var a = Q.s.r[p.id], n = a == null ? -1 : nota(p, a); return '<li><button type="button" data-qz="i' + i + '" class="' + (n < 0 ? '' : 'q' + n) + (i === Q.i ? ' on' : '') + '"' + (i === Q.i ? ' aria-current="step"' : '') + ' aria-label="Pergunta ' + (i + 1) + (n < 0 ? '' : ', ' + JUIZO[n]) + '"><i>' + (n < 0 ? i + 1 : risco(n)) + '</i></button></li>'; }).join('');
}
/* desenha a pergunta i, respondida ou não; depois da última, o resultado */
function pintaQuiz(i) {
  var n = Q.ps.length; Q.i = i; Q.t = []; Q.l = 0; marcasQuiz(); if (i >= n) return resultado(); var p = Q.ps[i], a = Q.s.r[p.id]; Q.o = sorte(p); if (p.f === 'p') Q.t = p.o.map(function () { return -1; }); corpoQuiz(p, a);
}
function corpoQuiz(p, a) {
  var h = '<p class="qzi">Pergunta ' + (Q.i + 1) + ' de ' + Q.ps.length + '<span>' + PEDE[p.f] + '</span></p><h3 class="qzq" tabindex="-1">' + p.q + '</h3>' + (p.c ? '<blockquote class="qza">' + p.c + '</blockquote>' : '') + (p.f === 'v' ? '<p class="qzx">Texto: está escrito no capítulo. Tradição: foi contado ou ensinado depois, por judeus ou cristãos. Hipótese: é proposta de estudiosos, e ainda se discute.</p>' : '');
  h += { e: telaEscolha, t: telaFrases, v: telaFrases, o: telaOrdem, p: telaPares }[p.f](p, a);
  if (a != null) { var x = nota(p, a), c = acertos(p, a), j = proxima(Q.i), nl = p.f === 'e' ? ['Não é essa.', '', 'Certo.'] : ['Ainda não: ' + c + ' de ' + p.o.length + '.', 'Quase: ' + c + ' de ' + p.o.length + '.', 'Certo, tudo no lugar.'];
    h += '<div class="qzr q' + x + '" tabindex="-1"><b class="qzv">' + risco(x) + nl[x] + '</b><p>' + p.x + '</p><p class="qzl">' + (Q.k[0] === 't' ? 'Leia de novo em ' : 'Está em ') + lista(p.v.map(doVerso)) + '.</p></div><p class="qzn"><button type="button" class="ir" data-qz="n">' + (j < Q.ps.length ? 'Próxima pergunta' : 'Ver o resultado') + '</button></p>'; }
  $('.qzb').innerHTML = h; colore($('.qzb')); if (p.f === 'e' && a != null) $$('.qzb .lac').forEach(function (l) { l.innerHTML = p.o.filter(function (o) { return o[2]; })[0][0]; l.classList.add('ch0'); });
}
function telaEscolha(p, a) {
  if (a == null) return '<ul class="qzo">' + Q.o.map(function (x, j) { return '<li><button type="button" data-qz="e' + j + '"><i>' + 'ABCD'[j] + '</i><span>' + p.o[x][0] + '</span></button></li>'; }).join('') + '</ul>';
  return '<ul class="qzo">' + Q.o.map(function (x, j) { var o = p.o[x], eu = +a === x; return '<li class="ja' + (o[2] ? ' q2' : eu ? ' q0' : '') + (eu ? ' eu' : '') + '"><i>' + (o[2] ? risco(2) : eu ? risco(0) : 'ABCD'[j]) + '</i><div><span>' + o[0] + '</span>' + (eu || o[2] ? '<small>' + (eu ? o[2] ? 'Você acertou' : 'Sua resposta' : 'A resposta certa') + '</small>' : '') + (o[1] ? '<p>' + o[1] + '</p>' : '') + '</div></li>'; }).join('') + '</ul>';
}
/* cada frase é julgada sozinha, e o comentário vem na hora */
function umaFrase(p, x, v) {
  var o = p.o[x], feito = v != null, bom = feito && +v === o[2]; return '<li data-x="' + Q.o.indexOf(x) + '"' + (feito ? ' class="' + (bom ? 'q2' : 'q0') + '"' : '') + '><p class="fr">' + o[0] + '</p><div class="qzg" role="group" aria-label="Sua resposta">' + ROTULO[p.f].map(function (l) { var eu = feito && +v === l[0], ce = feito && l[0] === o[2], cl = ce ? 'q2' : eu ? 'q0' : ''; return feito ? '<span class="' + cl + (eu ? ' eu' : '') + '">' + (ce ? risco(2) : eu ? risco(0) : '') + l[1] + '</span>' : '<button type="button" data-qz="f' + Q.o.indexOf(x) + '.' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div>' + (feito ? '<p class="co">' + o[1] + '</p>' : '') + '</li>';
}
function telaFrases(p, a) { return '<ul class="qzs">' + Q.o.map(function (x) { return umaFrase(p, x, a == null ? null : a[x]); }).join('') + '</ul>'; }
function confere(ok) { return '<p class="qzn"><button type="button" class="ir" data-qz="k"' + (ok ? '' : ' disabled') + '>Conferir</button>' + (Q.t.some(function (x) { return x >= 0; }) ? '<button type="button" class="lk" data-qz="d">Limpar</button>' : '') + '</p>'; }
function telaOrdem(p, a) {
  if (a == null) return '<ul class="qzo">' + Q.o.map(function (x, j) { var n = Q.t.indexOf(x) + 1; return '<li><button type="button" data-qz="o' + j + '" aria-pressed="' + (n > 0) + '"><i>' + (n || '') + '</i><span>' + p.o[x][0] + '</span></button></li>'; }).join('') + '</ul>' + confere(Q.t.length === p.o.length);
  return '<ol class="qzo">' + p.o.map(function (o, j) { var n = a.indexOf(j); return '<li class="ja ' + (n === j ? 'q2' : 'q0') + '"><i>' + (j + 1) + '</i><div><span>' + o[0] + '</span>' + (n === j ? '' : '<small>Você pôs em ' + (n + 1) + 'º lugar</small>') + (o[1] ? '<p>' + o[1] + '</p>' : '') + '</div></li>'; }).join('') + '</ol>';
}
function telaPares(p, a) {
  if (a != null) return '<ul class="qzo">' + p.o.map(function (o, j) { var b = +a[j] === j; return '<li class="ja ' + (b ? 'q2' : 'q0') + '"><i>' + risco(b ? 2 : 0) + '</i><div><b>' + o[0] + '</b><span>' + o[1] + '</span>' + (b ? '' : '<small>Você ligou a: ' + p.o[+a[j]][1] + '</small>') + (o[2] ? '<p>' + o[2] + '</p>' : '') + '</div></li>'; }).join('') + '</ul>';
  return '<div class="qzp"><ul>' + p.o.map(function (o, j) { return '<li><button type="button" data-qz="l' + j + '" class="c' + j + (Q.t[j] >= 0 ? ' tem' : '') + '" aria-pressed="' + (Q.l === j) + '"><i>' + (j + 1) + '</i><span>' + o[0] + '</span></button></li>'; }).join('') + '</ul><ul>' + Q.o.map(function (x, j) { var n = Q.t.indexOf(x); return '<li><button type="button" data-qz="p' + j + '"' + (n >= 0 ? ' class="tem c' + n + '"' : '') + '><i>' + (n >= 0 ? n + 1 : '') + '</i><span>' + p.o[x][1] + '</span></button></li>'; }).join('') + '</ul></div>' + confere(Q.t.every(function (x) { return x >= 0; }));
}
function resultado() {
  var s = Q.s, t = placar(Q.k), n = t.n, le = Q.k[0] === 't', m = +Q.k.slice(1), f = t.c / n, er = Q.ps.filter(function (p) { return nota(p, s.r[p.id]) < 2; }), h = '', r0 = le ? D.tex[m - 1].p[0][0][0] : 0;
  h += '<div class="qzf"><div class="qzz"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/>' + (t.c ? '<circle cx="60" cy="60" r="52" class="ar" pathLength="100" style="--p:' + (f * 100).toFixed(1) + '"/>' : '') + '</svg><b>' + t.c + '<small>de ' + n + '</small></b></div><div><h3 class="qzq" tabindex="-1">' + (f === 1 ? 'Você acertou todas' : t.c ? 'Você acertou ' + t.c + ' de ' + n : 'Desta vez, nenhuma') + '</h3><p>' + (f === 1 ? (le ? 'Você leu com atenção, e o texto ficou.' : 'Os passos do capítulo ficaram ligados na sua cabeça.') : f >= .7 ? 'Foi muito bem. Falta pouco para fechar.' : f >= .4 ? 'Uma boa parte já ficou. O resto está nos versículos abaixo.' : (le ? 'Este texto pede' : 'Este capítulo pede') + ' mais uma volta, e isso é normal. Comece pelos versículos abaixo.') + (t.q ? ' Em ' + (t.q === 1 ? 'uma pergunta' : t.q + ' perguntas') + ' você chegou perto.' : '') + '</p>' + (s.n && s.p != null && s.p !== t.c ? '<p>Na primeira vez foram ' + s.p + '. Agora, ' + t.c + '.</p>' : '') + '</div></div>';
  if (er.length) h += '<div class="qze"><h4>Vale reler</h4><ul>' + er.map(function (p) { return '<li><button type="button" class="lk" data-qz="i' + Q.ps.indexOf(p) + '">' + p.q + '</button><small>' + (le ? 'Leia de novo em ' : 'Está em ') + lista(p.v.map(doVerso)) + '</small></li>'; }).join('') + '</ul></div>';
  h += '<p class="qzn">' + (er.length ? '<button type="button" class="ir" data-qz="r">Refazer ' + (er.length === 1 ? 'a que errei' : 'as ' + er.length + ' que errei') + '</button>' : '') + '<button type="button" class="lk" data-qz="z">Começar de novo</button></p><p class="qzd">' + (le ? 'Agora que o texto está claro, dá para ir mais fundo. <a href="' + (r0.split(':')[1] === '1' ? '#' + PX + 'g' + verso[r0].n : pr(r0)) + '">Estudar esta parte a fundo</a>' : 'Agora é a sua vez de pensar. <a href="#' + PX + 'g' + m + '-d-perguntas">Perguntas para refletir, sozinho ou em grupo</a>') + '</p>';
  $('.qzb').innerHTML = h;
}
/* o que está na tela não pula: a resposta tocada fica onde o dedo está, e a explicação aparece logo abaixo */
function fechaPergunta(p, a, b) {
  var y = b.closest('li') && p.f !== 'o' && p.f !== 'p' ? b.closest('li').getBoundingClientRect().top : null, x = b.closest('li') && b.closest('li').dataset.x; Q.s.r[p.id] = a; var t = placar(Q.k); if (t.f === t.n && Q.s.p == null) Q.s.p = t.c; guardaQuiz(); marcasQuiz(); corpoQuiz(p, a);
  var e = p.f === 'e' ? $('.qzo .eu') : x != null ? $('.qzs [data-x="' + x + '"]') : null, r = $('.qzr'), d; r.focus({ preventScroll: true }); r.classList.add('vem');
  if (e && y != null) { d = e.getBoundingClientRect().top - y; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); d = Math.min(r.getBoundingClientRect().bottom - innerHeight + 90, e.getBoundingClientRect().top - 130); if (d > 0) desliza(d); } else topoQuiz();
}
function topoQuiz() { var y = $('.qzc').getBoundingClientRect().top - ($('.cbar') ? 122 : 74); if (y < 0 || y > innerHeight * .5) desliza(y); }
/* desliza a página até a explicação, e para na hora se a pessoa rolar ou tocar num link: o deslizar do navegador não para, e desfazia a ida ao versículo */
var dzl = 0;
function desliza(d) {
  if (suave() !== 'smooth') return scrollBy({ top: d, behavior: 'instant' });
  var y = scrollY, u = y, t0 = 0, id = ++dzl;
  requestAnimationFrame(function passo(t) { if (id !== dzl || Math.abs(scrollY - u) > 3) return; t0 = t0 || t; var f = Math.min(1, (t - t0) / 340); scrollTo({ top: y + d * (1 - Math.pow(1 - f, 3)), behavior: 'instant' }); u = scrollY; if (f < 1) requestAnimationFrame(passo); });
}
function refoca(b) { var s = b.dataset.qz, n = $('.qzb [data-qz="' + s + '"]') || $('.qzb .ir:not([disabled])'); if (n) n.focus({ preventScroll: true }); }
function responde(b) {
  var d = b.dataset.qz, c = d[0], v = d.slice(1), p = Q.ps[Q.i], x, i;
  if (c === 'i' || c === 'n') { pintaQuiz(c === 'i' ? +v : proxima(Q.i)); topoQuiz(); $('.qzq').focus({ preventScroll: true }); return; }
  if (c === 'r' || c === 'z') { Q.s.n = (Q.s.n || 0) + 1; Q.ps.forEach(function (q) { if (c === 'z' || nota(q, Q.s.r[q.id]) < 2) delete Q.s.r[q.id]; }); guardaQuiz(); pintaQuiz(proxima(-1)); topoQuiz(); $('.qzq').focus({ preventScroll: true }); return; }
  if (c === 'e') return fechaPergunta(p, '' + Q.o[+v], b);
  if (c === 'f') { v = v.split('.'); x = Q.o[+v[0]]; Q.t[x] = +v[1]; for (i = 0; i < p.o.length && Q.t[i] != null; i++); if (i === p.o.length) return fechaPergunta(p, Q.t.join(''), b); var li = b.closest('li'), t = document.createElement('ul'); t.innerHTML = umaFrase(p, x, Q.t[x]); t = t.firstChild; li.replaceWith(t); colore(t); t.classList.add('vem'); var s = $('button', t.nextElementSibling || t.parentNode); if (s) s.focus({ preventScroll: true }); return; }
  if (c === 'o') { x = Q.o[+v]; i = Q.t.indexOf(x); if (i >= 0) Q.t.splice(i, 1); else Q.t.push(x); }
  if (c === 'l') { Q.l = +v; Q.t[Q.l] = -1; }
  if (c === 'p') { x = Q.o[+v]; i = Q.t.indexOf(x); if (i >= 0) { Q.t[i] = -1; Q.l = i; } else { if (Q.l < 0) Q.l = Q.t.indexOf(-1); Q.t[Q.l] = x; i = Q.t.indexOf(-1, Q.l); Q.l = i < 0 ? Q.t.indexOf(-1) : i; } }
  if (c === 'd') { Q.t = p.f === 'p' ? p.o.map(function () { return -1; }) : []; Q.l = 0; }
  if (c === 'k') return fechaPergunta(p, Q.t.join(''), b);
  corpoQuiz(p, null); refoca(b);
}
/* quem sai do quiz para reler um versículo tem como voltar */
/* o caminho de volta: aparece quando o quiz sai da tela por causa de um link dele, e some quando ele volta */
function noQuiz() { var r = $('#quiz') && $('#quiz').getBoundingClientRect(); return !!r && r.bottom > 0 && r.top < innerHeight * .4; }
function voltaQuiz(k) { var a = $('#vqz'); a.hidden = !k || noQuiz(); a.dataset.k = k; a.dataset.f = ''; if (!k) return; a.href = '#' + PX + k + '-quiz'; setTimeout(function () { if (a.dataset.k === k && !noQuiz()) { a.dataset.f = 1; a.hidden = false; } }, 320); }
function vaiQuiz() { var e = $('#quiz'); if (e) e.scrollIntoView(); }

/* monta as figuras que estão dentro de "raiz" e devolve o que as desliga */
function figuras(raiz) { var o = []; $$('.fig', raiz).forEach(function (el) { var f = window.FIG[el.dataset.fig]; if (!f) return; try { var g = f(el); if (typeof g === 'function') o.push(g); } catch (e) { console.error(e); el.remove(); } }); return o; }
var limpa = [], obs = null;
function espia(c) {
  if (obs) obs.disconnect(); var ls = $$('.cbar a'); if (!ls.length) return;
  var alvo = ls.map(function (a) { return $('#' + a.dataset.s); }), cvs = $$('.gr .cv'), grs = $$('.gr'), mao = $('#mao'), ref = '', ty = scrollY, sv = 0, raf = 0, dos = $('#dossie');
  $$('.cbar a[data-s^=cena]').forEach(function (a, i) { a.classList.toggle('lida', !!(E.lidas || {})[c.n + '.' + i]); });
  function marca() { raf = 0; var y = scrollY, k = 0, H = document.documentElement.scrollHeight - innerHeight; $('#prog').style.transform = 'scaleX(' + (H > 0 ? y / H : 0) + ')';
    if (Math.abs(y - ty) > 6) { html.classList.toggle('desce', y > ty && y > 300 && $('#pal').hidden); ty = y; }
    alvo.forEach(function (e, i) { if (e && e.getBoundingClientRect().top < 180) k = i + 1; }); ls.forEach(function (a, i) { var on = i === k - 1; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); if (on) { var b = a.parentNode; b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.clientWidth / 2 }); } } });
    /* versículo comentado */
    var g = null, r = ''; grs.forEach(function (e) { var q = e.getBoundingClientRect(); if (q.top < 150 && q.bottom > 260) g = e; }); if (g) cvs.forEach(function (e) { if (g.contains(e) && e.getBoundingClientRect().top < 210) r = $('.vm', e).dataset.v; });
    var fg = g && $$('.fig,.obra', g).some(function (e) { var q = e.getBoundingClientRect(); return q.top < 190 && q.bottom > 130; }); if (r !== ref) { ref = r; if (r) { mao.innerHTML = '<button type="button" class="mv" aria-expanded="false" data-mao="' + r + '"><b>' + r + '</b><span>' + verso[r].t + '</span></button><p class="he" lang="' + LG + '">' + botoes(r) + '</p><a class="r" href="' + pr(r) + '">Ver na página</a>'; mao.classList.remove('ab'); } } mao.hidden = !r || !!fio; mao.classList.toggle('some', !!fg);
    /* cenas lidas e ponto de retomada */
    grs.forEach(function (e, i) { var id = c.n + '.' + i; if (e.getBoundingClientRect().bottom < innerHeight * .8 && e.offsetHeight && !(E.lidas || {})[id] && visto[i]) { (E.lidas = E.lidas || {})[id] = 1; ls[i].classList.add('lida'); var cm = $$('.cam a')[i]; if (cm) cm.classList.add('lida'); salva(); } if (g === e) visto[i] = 1; });
    clearTimeout(sv); sv = setTimeout(function () { var p = r; if (!p) $$('.vs').some(function (e) { var q = e.getBoundingClientRect(); if (q.top > 90 && q.top < innerHeight * .7) { p = e.id.slice(1).replace('-', ':'); return true; } }); if (p && (!dos || dos.getBoundingClientRect().top > 200)) { E.pos = { n: c.n, r: p }; salva(); } guarda(); }, 350);
  }
  var visto = {}, f = function () { if (!raf) raf = requestAnimationFrame(marca); }; obs = { disconnect: function () { removeEventListener('scroll', f); clearTimeout(sv); cancelAnimationFrame(raf); mao.hidden = true; html.classList.remove('desce'); $('#prog').style.transform = 'scaleX(0)'; } }; addEventListener('scroll', f, { passive: true }); marca();
}
function guarda() { try { history.replaceState({ y: scrollY, t: S.tam || 100, w: innerWidth }, ''); } catch (e) {} }
var lemaAlvo = null, buscaAlvo = null, achAlvo = null;
function vaiVerso(r) { if (achAlvo) { var q = $('.gr .ach[data-v="' + achAlvo + '"]'); achAlvo = null; if (q) { q.open = true; q.scrollIntoView({ block: innerWidth < 720 ? 'start' : 'center' }); return; } } var e = $('#v' + r.replace(':', '-')); if (!e) return; e.scrollIntoView({ block: 'center' }); if (lemaAlvo) { $$('[data-w]', e).forEach(function (b) { if (lemas(b).indexOf(lemaAlvo) >= 0) { b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 4000); } }); lemaAlvo = null; } e.classList.remove('lz'); void e.offsetWidth; e.classList.add('lz'); setTimeout(function () { e.classList.remove('lz'); }, 2400); }

var atual = null;
try { history.scrollRestoration = 'manual'; } catch (e) {}
function rota(ev) {
  var h = location.hash.slice(1), m, st = ev && ev.type === 'popstate' ? ev.state : ev === 'inicio' ? history.state : null, volta = st && st.y != null; if (ev && ev.type === 'popstate') { fechaPalavra(); }
  $('#ajustes').hidden = true; fechaBusca(); fechaFio(); fechaObra();
  var lm = /^([a-z]{2})(?:\/(.*))?$/.exec(h), bk = lm && lm[1] !== 'gn' && TUDO.hasOwnProperty(lm[1]) ? lm[1] : 'gn'; if (bk !== 'gn') h = lm[2] || ''; usaLivro(bk);
  if ((m = /^g(\d+)(?:-(\d+)-(\d+)|-d-([a-z]+)|-(quiz))?$/.exec(h)) && cap[+m[1]]) {
    var n = +m[1];
    if (atual !== 'g' + n) { troca('g' + n); capitulo(n); if (!m[2] && !m[4]) scrollTo(0, 0); }
    else if (!m[2] && !m[4] && !m[5] && !volta) scrollTo(0, 0);
    if (m[4]) mostraLente(m[4]);
    if (volta) retoma(st); else if (buscaAlvo) achaTrecho(); else if (m[5]) setTimeout(vaiQuiz, 40); else if (m[2]) setTimeout(function () { vaiVerso(m[2] + ':' + m[3]); }, 40); else if (m[4]) setTimeout(function () { $('#dossie').scrollIntoView(); }, 40);
  } else if ((m = /^t(\d+)(?:-(\d+)-(\d+)|-(quiz))?$/.exec(h)) && D.tex[m[1] - 1]) { if (atual !== 't' + m[1]) { troca('t' + m[1]); textoCorrido(+m[1]); if (!m[2]) scrollTo(0, 0); } if (volta) retoma(st); else if (m[4]) setTimeout(vaiQuiz, 40); else { var tv = m[2] && $('#t' + m[2] + '-' + m[3]); if (tv && tv !== $('.vt')) { tv.scrollIntoView({ block: 'center' }); tv.classList.remove('lz'); void tv.offsetWidth; tv.classList.add('lz'); } else scrollTo(0, 0); }
  } else if ((m = /^origem(?:-([a-z]+))?$/.exec(h))) { if (atual !== 'origem') { troca('origem'); origem(); } if (m[1]) mostraLente(m[1]); if (volta) retoma(st); else if (buscaAlvo) achaTrecho(); else scrollTo(0, 0); }
  else if (h === 'lexico') { if (atual !== h) { troca(h); lexico(); } if (volta) retoma(st); else scrollTo(0, 0); }
  else { if (atual !== 'inicio') { troca('inicio'); inicio(); } var e = h && document.getElementById(h); if (volta) retoma(st); else if (e) e.scrollIntoView(); else scrollTo(0, 0); }
  $$('#nav a').forEach(function (a) { var x = a.dataset.k; a.classList.toggle('on', x === h || (x === 'capitulos' && /^g\d/.test(h)) || (x === 'texto' && /^t\d/.test(h)) || (x === 'origem' && /^origem/.test(h))); });
}
function retoma(st) { scrollTo(0, st.y); requestAnimationFrame(function () { scrollTo(0, st.y); }); setTimeout(function () { if (Math.abs(scrollY - st.y) < 400) scrollTo(0, st.y); }, 160); }
/* resultado da busca: vai ao parágrafo exato e marca o trecho */
function sinais(t) { return window.BUSCA ? t.slice(0, 70).replace(/[\ue000-\ue3ff]/g, function (c) { return String.fromCharCode(0xe000 + (c.charCodeAt(0) & 127)); }) : t.slice(0, 70); } /* oito sinais desenham a mesma letra: aqui contam como um só */
function achaTrecho() { var b = buscaAlvo; buscaAlvo = null; if (b.d) mostraLente(b.d); setTimeout(function () { var k = sinais(b.t), e = $$('.gr p,.gr h3,.gr blockquote,.intro p,.fecho p,.fecho h3,#dp p,#dp h3,#dp figcaption').filter(function (p) { var c = p.cloneNode(true), v = $('.vm', c); if (v) v.remove(); return sinais(c.textContent) === k; })[0]; if (!e) return; if (e.closest('details')) e.closest('details').open = true; e.scrollIntoView({ block: 'center' }); e.classList.remove('lz'); void e.offsetWidth; e.classList.add('lz'); setTimeout(function () { e.classList.remove('lz'); }, 3200); }, 60); }
function troca(x) { atual = x; fechaPalavra(); limpa.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); if (obs) { obs.disconnect(); obs = null; } V.classList.remove('entra'); void V.offsetWidth; V.classList.add('entra'); }

/* ---------- busca ---------- */
var IX = null, RS = [], nb = 0;
function nz(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').replace(/[’‘']/g, ''); }
function tx(h) { var d = document.createElement('div'); d.innerHTML = h.replace(/<\/(p|h\d|blockquote|figcaption)>/g, ' '); return d.textContent; }
function indice() {
  IX = [];
  Object.keys(TUDO).forEach(function (b) {
    var D = TUDO[b], N = D.lv.nome + ' ', u0 = '#' + px(b);
    D.caps.forEach(function (c) { c.cenas.forEach(function (s) { s.v.forEach(function (v) { IX.push([N + v[0], u0 + 'g' + c.n + '-' + v[0].replace(':', '-'), tx(v[1].join(' ').replace(/<\/?button[^>]*>/g, ''))]); }); }); });
    D.caps.forEach(function (c) {
      var g = u0 + 'g' + c.n, par = function (h, rot, url, d) { var q = document.createElement('div'); q.innerHTML = h; $$('p,h3,blockquote,figcaption', q).forEach(function (p) { var a = $('.vm', p), u = url; if (a) { if (!d) u = g + '-' + a.dataset.v.replace(':', '-'); a.remove(); } IX.push([rot, u, p.textContent, 0, { d: d, t: p.textContent }]); }); };
      par(c.intro, N + c.n + ', abertura', g); c.cenas.forEach(function (s) { par(s.h, N + c.n + ', ' + s.nome, g + '-' + s.v[0][0].replace(':', '-')); }); par(c.fecho, N + c.n + ', fecho', g);
      c.dossie.forEach(function (d) { par('<h3>' + d.t + '</h3>' + d.h, N + c.n + ', dossiê: ' + d.lente, g + '-d-' + d.id, d.id); });
    });
    D.origem.s.forEach(function (d) { var q = document.createElement('div'); q.innerHTML = '<h3>' + d.t + '</h3>' + d.h; $$('p,h3', q).forEach(function (p) { IX.push(['Origem do livro, ' + N.trim() + ': ' + d.lente, u0 + 'origem-' + d.id, p.textContent, 0, { d: d.id, t: p.textContent }]); }); });
    D.tex.forEach(function (u) { u.p.forEach(function (p) { p.forEach(function (v) { IX.push(['Leitura, ' + N + v[0], u0 + 't' + u.n + '-' + v[0].replace(':', '-'), tx(v[1].join(' '))]); }); }); });
  });
  IX.forEach(function (x) { x[3] = nz(x[2]); });
}
function busca(q) {
  var o = $('#qr'), k = nz(q.trim()); if (k.length < 3) { o.innerHTML = '<p>Escreva ao menos três letras.</p>'; return; }
  if (window.BUSCA) { var n = ++nb; BUSCA({ q: q }).then(function (r) { if (n !== nb) return; RS = r.r.map(function (x) { return x[5]; }); o.innerHTML = r.n ? '<p>' + r.n + (r.n > 1 ? ' trechos' : ' trecho') + '</p>' + r.r.map(function (x, i) { return '<a href="' + x[1] + '" data-ix="' + i + '"><b>' + x[0] + '</b>' + esc(x[2]) + '<mark>' + esc(x[3]) + '</mark>' + esc(x[4]) + '</a>'; }).join('') : '<p>Nada encontrado para “' + esc(q) + '”.</p>'; }, function () { if (n === nb) o.innerHTML = '<p>A busca não respondeu. Tente de novo.</p>'; }); return; }
  if (!IX) indice();
  var re = IX.filter(function (x) { return x[3].indexOf(k) >= 0; });
  o.innerHTML = re.length ? '<p>' + re.length + (re.length > 1 ? ' trechos' : ' trecho') + '</p>' + re.slice(0, 80).map(function (x) { var i = x[3].indexOf(k), a = Math.max(0, i - 70), t = x[2].slice(a, i + 150); var j = nz(t).indexOf(k); return '<a href="' + x[1] + '" data-ix="' + IX.indexOf(x) + '"><b>' + x[0] + '</b>' + (a ? '…' : '') + esc(t.slice(0, j)) + '<mark>' + esc(t.slice(j, j + k.length)) + '</mark>' + esc(t.slice(j + k.length)) + '…</a>'; }).join('') : '<p>Nada encontrado para “' + esc(q) + '”.</p>';
}

function fechaBusca() { if ($('#busca').hidden) return; $('#busca').hidden = true; V.inert = $('#top').inert = false; }
/* ---------- ajustes ---------- */
function temaReal() { var t = S.tema || 'escuro'; if (t !== 'auto') return t; var h = new Date().getHours(); return h >= 6 && h < 18 ? 'claro' : 'escuro'; }
function prefs() {
  var t = temaReal(), mudou = html.getAttribute('data-tema') !== t;
  html.setAttribute('data-tema', t); html.setAttribute('data-heb', S.heb || 'sim');
  $('#bTema span').textContent = t === 'escuro' ? 'Claro' : 'Escuro'; $('#bTema').setAttribute('aria-label', 'Mudar para o tema ' + (t === 'escuro' ? 'claro' : 'escuro'));
  if (mudou) dispatchEvent(new Event('tema'));
  html.style.setProperty('--fs', Math.round((innerWidth <= 720 ? 17 : 18) * (S.tam || 100) / 100) + 'px');
  $$('#aTema button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === (S.tema || 'escuro')); }); CENA.pausa(S.mov === 'nao'); html.classList.toggle('parado', S.mov === 'nao'); $$('#aMov button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === (S.mov || 'sim')); }); $$('#aHeb button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === (S.heb || 'sim')); });
}
$('#ajustes').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var g = b.parentNode.id; if (g === 'aTema') S.tema = b.dataset.k; if (g === 'aHeb') S.heb = b.dataset.k; if (g === 'aMov') S.mov = b.dataset.k; if (g === 'aTam') S.tam = Math.max(80, Math.min(150, (S.tam || 100) + 10 * b.dataset.k)); salva(); ancora(prefs); });
$('#bTema').addEventListener('click', function () { S.tema = temaReal() === 'escuro' ? 'claro' : 'escuro'; salva(); prefs(); });
setInterval(function () { if (S.tema === 'auto') prefs(); }, 60000);
$('#bAjustes').addEventListener('click', function () { var a = $('#ajustes'); a.hidden = !a.hidden; this.setAttribute('aria-expanded', !a.hidden); });
$('#bBusca').addEventListener('click', function () { $('#busca').hidden = false; V.inert = $('#top').inert = true; $('#q').focus(); });
$('#qx').addEventListener('click', function () { fechaBusca(); });
var tq; $('#q').addEventListener('input', function () { var v = this.value; clearTimeout(tq); tq = setTimeout(function () { busca(v); }, window.BUSCA ? 260 : 140); });
$('#qr').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; fechaBusca(); buscaAlvo = (window.BUSCA ? RS[+a.dataset.ix] : IX[+a.dataset.ix][4]) || null; });
$('.fx').addEventListener('click', fechaPalavra);

document.addEventListener('click', function (e) {
  var b;
  if ((b = e.target.closest('[data-qz]'))) { fechaPalavra(); responde(b); return; }
  if ((b = e.target.closest('[data-w]'))) { var p = b.dataset.w.split('/'), w = D.heb[p[0]][+p[1]], m = w[2].filter(function (i) { return D.lex[i]; }); fechaPalavra(); if (b.closest('.he')) b.classList.add('on'); abrePalavra(m[m.length - 1], p[0], +p[1], b); return; }
  if ((b = e.target.closest('[data-op]'))) { var op = b.dataset.op, li2 = b.getAttribute('aria-pressed') !== 'true'; S[op] = li2 ? 'sim' : 'nao'; salva(); b.setAttribute('aria-pressed', li2); ancora(function () { $('.corr').classList.toggle({ nv: 'semn', ho: 'comh', se: 'sems' }[op], op === 'ho' ? li2 : !li2); }); return; }
  if ((b = e.target.closest('[data-ch]'))) { e.preventDefault(); fechaPalavra(); abreChave(b.dataset.ch, b); return; }
  if ((b = e.target.closest('[data-pq]'))) { vaiPorque(b.dataset.pq); return; }
  if ((b = e.target.closest('[data-pqt]'))) { var ab = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', ab); b.textContent = ab ? 'Fechar todas' : 'Abrir todas'; $$('.pq').forEach(function (x) { x.open = ab; }); return; }
  if ((b = e.target.closest('.vq')) && !e.target.closest('.qd')) { abreSentido(b); return; }
  if ((b = e.target.closest('[data-fio]'))) { abreFio(b.dataset.fio); return; }
  if ((b = e.target.closest('[data-mao]'))) { var ab = $('#mao').classList.toggle('ab'); b.setAttribute('aria-expanded', ab); return; }
  if ((b = e.target.closest('[data-obra]')) || (b = e.target.closest('.obra img'))) { abreObra(b.dataset.obra ? ARQ('img/' + b.dataset.obra + '.jpg') : b.dataset.arq ? ARQ(b.dataset.arq) : b.getAttribute('src'), b.alt || ($('.capa .arte') || {}).alt); return; }
  if ((b = e.target.closest('a[href^="#"]')) && !b.dataset.s && !b.dataset.c) { var dq = Q && (b.closest('#quiz') || b.closest('#pal') && $('#pal').dataset.q); if (dq && b.closest('.qzd')) dq = 0; voltaQuiz(dq ? Q.k : ''); if (b.dataset.lem) lemaAlvo = b.dataset.lem; if (b.dataset.ach) achAlvo = b.dataset.ach; if (!b.closest('#pal') || innerWidth < 1200) fechaPalavra(); guarda(); if (b.getAttribute('href') === (location.hash || '#')) { e.preventDefault(); rota(); } return; }
  if ((b = e.target.closest('.gx i'))) { mostraLivro(b); return; }
  if ((b = e.target.closest('[data-p]'))) { if (!b.closest('#pal')) fechaPalavra(); abrePassagem(b.dataset.p, b); return; }
  if ((b = e.target.closest('[data-l]'))) { abrePalavra(b.dataset.l, null, null, b); return; }
  if ((b = e.target.closest('[data-d]'))) { mostraLente(b.dataset.d, true); return; }
  if ((b = e.target.closest('[data-s]'))) { e.preventDefault(); $('#' + b.dataset.s).scrollIntoView(); return; }
  if ((b = e.target.closest('[data-c]'))) { e.preventDefault(); var c = b.dataset.c.split(':'), el = null, k = +c[1]; while (k > 0 && !el) el = $('#c' + c[0] + '-' + k--); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.remove('lz'); void el.offsetWidth; el.classList.add('lz'); setTimeout(function () { el.classList.remove('lz'); }, 2400); if (k + 1 !== +c[1]) aviso('Comentado junto com ' + c[0] + ':' + (k + 1)); } return; }
  if ((b = e.target.closest('[data-il]'))) { var sec = b.closest('.cena'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Ocultar palavra por palavra' : 'Mostrar palavra por palavra';
    $$('.il', sec).forEach(function (x) { x.remove(); });
    if (on) $$('.vs', sec).forEach(function (v) { var r = v.id.slice(1).replace('-', ':'), d = document.createElement('div'); d.className = 'il'; d.innerHTML = D.heb[r].map(function (w, i) { return '<button type="button" data-w="' + r + '/' + i + '"><span lang="' + LG + '">' + w[0] + '</span><em>' + esc(w[1]) + '</em><small>' + esc(glosa(w)) + '</small></button>'; }).join(''); v.appendChild(d); }); return; }
  if (!e.target.closest('#ajustes,#bAjustes')) $('#ajustes').hidden = true;
  if (!e.target.closest('#pal,.bt,#top')) fechaPalavra();
});
document.addEventListener('keydown', function (e) { if (fio && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); passaFio(e.key === 'ArrowRight' ? 1 : -1); } if (e.key === 'Escape') { fechaObra(); fechaFio(); fechaPalavra(); fechaBusca(); $('#ajustes').hidden = true; } if (e.key === '/' && e.target.tagName !== 'INPUT') { e.preventDefault(); $('#bBusca').click(); } });

function mostraLivro(b) { var f = b.closest('.gf'), n = $('.gn', f); if (!f._t) f._t = n.innerHTML; $$('.on', f).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); n.textContent = b.dataset.n; }
document.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse') return; var b = e.target.closest('.gx i'); if (b) { mostraLivro(b); return; } var f = $('.gf'); if (f && f._t) { $('.gn', f).innerHTML = f._t; f._t = null; $$('.on', f).forEach(function (x) { x.classList.remove('on'); }); } if (!$('#pal').hidden) return; b = e.target.closest('.kp,.kh,.t'); var k = b && (b.dataset.k || b.dataset.l) || null; if (k !== lig) { lig = k; acende(k); } });
var lig = null;

/* ---------- proteção ---------- */
var ta; function aviso(t) { var a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(ta); ta = setTimeout(function () { a.classList.remove('on'); }, 2400); }
var ent = function (e) { return e.target && e.target.tagName === 'INPUT'; };
['copy', 'cut'].forEach(function (x) { document.addEventListener(x, function (e) { if (ent(e)) return; e.preventDefault(); try { e.clipboardData.setData('text/plain', AVISO); } catch (_) {} aviso(AVISO); }); });
['contextmenu', 'selectstart', 'dragstart'].forEach(function (x) { document.addEventListener(x, function (e) { if (!ent(e)) e.preventDefault(); }); });
document.addEventListener('keydown', function (e) { var k = (e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey; if (ent(e) && 'cxav'.indexOf(k) >= 0) return; if ((m && 'cxaspu'.indexOf(k) >= 0 && k.length === 1) || (m && e.shiftKey && 'ijc'.indexOf(k) >= 0) || k === 'f12') { e.preventDefault(); aviso(AVISO); } }, true);
if (window.LEITOR_LICENCA) { var s = '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300"><text x="20" y="170" transform="rotate(-24 260 150)" font-family="sans-serif" font-size="17" fill="#888">' + esc(window.LEITOR_LICENCA) + '</text></svg>'; $('#marca').style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }

$('#fioa').addEventListener('click', function () { passaFio(-1); }); $('#fiop').addEventListener('click', function () { passaFio(1); }); $('#fiox').addEventListener('click', fechaFio);
/* ---------- a obra de perto ---------- */
var ob = null;
function abreObra(src, alt) { var o = $('#obra'), im = $('#obra img'), z = 1, x = 0, y = 0, p = {}, d0 = 0; o.hidden = false; im.src = src; im.alt = alt || ''; $('#obrat').textContent = alt || ''; html.style.overflow = 'hidden'; $('#obrax').focus({ preventScroll: true });
  function ap() { z = Math.max(1, Math.min(6, z)); var mx = im.clientWidth * (z - 1) / 2, my = im.clientHeight * (z - 1) / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); im.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')'; o.classList.toggle('zo', z > 1); } ap();
  ob = { z: function (k, cx, cy) { var a = z; z = Math.max(1, Math.min(6, z * k)); var r = o.getBoundingClientRect(), ux = (cx == null ? r.width / 2 : cx) - r.width / 2, uy = (cy == null ? r.height / 2 : cy) - r.height / 2; x = ux - (ux - x) * z / a; y = uy - (uy - y) * z / a; ap(); }, dn: function (e) { p[e.pointerId] = [e.clientX, e.clientY]; d0 = 0; }, mv: function (e) { var q = p[e.pointerId]; if (!q) return; var ids = Object.keys(p); if (ids.length === 1) { x += e.clientX - q[0]; y += e.clientY - q[1]; } p[e.pointerId] = [e.clientX, e.clientY]; if (ids.length === 2) { var a = p[ids[0]], b = p[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) ob.z(d / d0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); d0 = d; } ap(); }, up: function (e) { delete p[e.pointerId]; d0 = 0; } }; }
function fechaObra() { if (!ob) return; ob = null; $('#obra').hidden = true; html.style.overflow = ''; }
(function () { var o = $('#obra'); o.addEventListener('pointerdown', function (e) { if (ob && !e.target.closest('button')) ob.dn(e); }); o.addEventListener('pointermove', function (e) { ob && ob.mv(e); }); ['pointerup', 'pointercancel'].forEach(function (t) { o.addEventListener(t, function (e) { ob && ob.up(e); }); }); o.addEventListener('wheel', function (e) { e.preventDefault(); ob && ob.z(e.deltaY < 0 ? 1.18 : .85, e.clientX, e.clientY); }, { passive: false }); o.addEventListener('dblclick', function (e) { ob && ob.z(o.classList.contains('zo') ? .01 : 2.6, e.clientX, e.clientY); }); $('#obrax').addEventListener('click', fechaObra); $('#obram').addEventListener('click', function () { ob.z(1.6); }); $('#obran').addEventListener('click', function () { ob.z(.6); }); })();

prefs(); addEventListener('popstate', rota); var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; prefs(); } }); rota('inicio');
})();
