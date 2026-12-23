(function () {
'use strict';
/* No site com assinatura, defina window.LEITOR_LICENCA = 'Nome · e-mail' para a marca-d'água identificar o assinante. */
var AVISO = 'O conteúdo deste estudo é protegido.';
function dec(b, k) { var s = atob(b), n = s.length, o = new Uint8Array(n), q = new TextEncoder().encode(k); for (var i = 0; i < n; i++) o[i] = s.charCodeAt(i) ^ q[i % q.length] ^ ((i * 31) & 255); return JSON.parse(new TextDecoder().decode(o)); }
var D = dec(window.__P, window.__K); window.__P = window.__K = null;
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var html = document.documentElement, V = $('#v'), KEY = 'genesis-estudo:v2', S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
function salva() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
var cap = {}, verso = {};
D.caps.forEach(function (c) { cap[c.n] = c; c.cenas.forEach(function (s) { s.v.forEach(function (v) { verso[v[0]] = { n: c.n, t: v[1].join(' ') }; }); }); });

var ARTE = {
 1: ['c1_blake', 'retrato', '50% 24%', 'William Blake, O Ancião dos Dias, 1794'], 2: ['c2_cole', 'larga', '50% 40%', 'Thomas Cole, O jardim do Éden, 1828'],
 3: ['c3_cole', 'larga', '50% 45%', 'Thomas Cole, A expulsão do jardim do Éden, 1828'], 4: ['c4_main', 'larga', '60% 40%', 'Fernand Cormon, Caim, 1880'],
 5: ['c5_enoch', 'retrato', '50% 10%', 'Gerard Hoet, Deus toma Enoque, 1728'], 6: ['c6_main', 'larga', '50% 40%', 'John Linnell, Noé: a véspera do dilúvio, 1848'],
 7: ['c7_dore', 'retrato', '50% 40%', 'Gustave Doré, O dilúvio, 1866'], 8: ['c8_aiva', 'larga', '50% 60%', 'Ivan Aivazovsky, Noé desce do Ararate, 1889'],
 9: ['c9_main', 'larga', '50% 12%', 'Joseph Anton Koch, Paisagem heroica com arco-íris, 1824'], 10: ['c10_main', 'retrato', '40% 12%', 'Guardião alado do palácio de Calá (Nimrud), c. 883–859 a.C. Metropolitan Museum']
};
var LIVROS = [['Torá', 'Gênesis,Êxodo,Levítico,Números,Deuteronômio'], ['Históricos', 'Josué,Juízes,Rute,1 e 2 Samuel,1 e 2 Reis,1 e 2 Crônicas,Esdras,Neemias,Ester'], ['Sabedoria e poesia', 'Jó,Salmos,Provérbios,Eclesiastes,Cântico dos Cânticos'],
 ['Profetas', 'Isaías,Jeremias,Lamentações,Ezequiel,Daniel,Oseias,Joel,Amós,Obadias,Jonas,Miqueias,Naum,Habacuque,Sofonias,Ageu,Zacarias,Malaquias'], ['Evangelhos e Atos', 'Mateus,Marcos,Lucas,João,Atos'],
 ['Cartas e Apocalipse', 'Romanos,1 e 2 Coríntios,Gálatas,Efésios,Filipenses,Colossenses,1 e 2 Tessalonicenses,1 e 2 Timóteo,Tito,Filemom,Hebreus,Tiago,1 e 2 Pedro,1 a 3 João,Judas,Apocalipse']];

/* ---------- palavras ---------- */
function glosa(w) { return w[2].map(function (i) { return D.lex[i] ? D.lex[i][0].split(/[,;(|]/)[0].trim() || 'objeto' : (D.pre[i] || '').split(',')[0]; }).filter(Boolean).join(' + '); }
function botoes(ref) { return D.heb[ref].map(function (w, i) { return '<button data-w="' + ref + '/' + i + '">' + w[0] + '</button>' + (/־$/.test(w[0]) ? '' : ' '); }).join(''); }
function abrePalavra(lema, ref, i) {
  var L = D.lex[lema]; if (!L) return;
  var w = ref ? D.heb[ref][i] : null, h = '';
  h += '<span class="hb" lang="he">' + (w ? w[0].replace(/[־׃]/g, '') : L[2]) + '</span>';
  if (w) h += '<p class="tr">' + esc(w[1]) + '</p>';
  h += '<p class="sn">' + esc(L[0]) + '</p>' + (L[1] ? '<p class="so">' + esc(L[1]) + '</p>' : '');
  if (w) {
    if (w[2].length > 1) h += '<h4>Como a palavra se forma</h4><p>' + w[2].map(function (x) { return D.lex[x] ? '<b lang="he">' + D.lex[x][2] + '</b> ' + esc(D.lex[x][0].split(/[,;]/)[0]) : esc(D.pre[x] || ''); }).join(' + ') + '</p>';
    h += '<h4>Gramática em ' + ref + '</h4><p>' + esc(w[3]) + '</p>';
    if (L[2]) h += '<p class="so">Forma de dicionário: <b lang="he">' + L[2] + '</b></p>';
  }
  var oc = L[3], k = 0;
  h += '<h4>' + (oc.length === 1 ? 'Só aparece neste versículo de Gênesis 1–10' : 'Aparece em ' + oc.length + ' versículos de Gênesis 1–10') + '</h4>';
  oc.slice(0, 40).forEach(function (r) { k++; h += '<a class="oc" href="#g' + verso[r].n + '-' + r.replace(':', '-') + '"><b>' + r + '</b>' + verso[r].t + '</a>'; });
  if (oc.length > k) h += '<p class="so">e mais ' + (oc.length - k) + '.</p>';
  $('#palc').innerHTML = h; $('#pal').hidden = false; $('#pal').scrollTop = 0;
}
function fechaPalavra() { $('#pal').hidden = true; $$('.he .on').forEach(function (b) { b.classList.remove('on'); }); }

/* ---------- páginas ---------- */
function inicio() {
  html.removeAttribute('data-cap'); document.title = 'Gênesis lido a partir do hebraico';
  var at = S.ult && cap[S.ult] ? S.ult : 1;
  var h = '<section class="abre"><h1>Gênesis, lido a partir do hebraico</h1><p>O texto hebraico inteiro ao lado de uma tradução nova, que conserva o ritmo e as repetições do original. O comentário segue versículo por versículo, e cada capítulo tem um dossiê de história, arqueologia, filosofia e religião.</p></section>';
  h += '<nav class="friso" id="capitulos" aria-label="Capítulos">' + D.caps.map(function (c) { var a = ARTE[c.n]; return '<a href="#g' + c.n + '"' + (c.n === at ? ' class="on"' : '') + '><i style="background-image:url(img/' + a[0] + '_p.jpg);background-position:' + a[2] + '"></i><b>' + c.n + '</b><div><strong>' + c.title + '</strong><span>' + c.thesis + '</span></div></a>'; }).join('') + '</nav>';
  h += '<section class="faixa amostra"><div class="in"><h2>Toque numa palavra</h2><p class="sub">Esta é a primeira frase da Bíblia, da direita para a esquerda. As 3.400 palavras hebraicas de Gênesis 1 a 10 respondem assim: leitura, sentido, gramática e todos os outros lugares em que aparecem.</p><div class="vgr">' +
    D.heb['1:1'].map(function (w, i) { return '<button data-w="1:1/' + i + '"><span lang="he">' + w[0].replace('׃', '') + '</span><em>' + esc(w[1]) + '</em><small>' + esc(['no princípio', 'criou', 'Deus', '(objeto)', 'os céus', 'e (objeto)', 'a terra'][i]) + '</small></button>'; }).join('') + '</div></div></section>';
  h += '<section class="faixa"><div class="in duo"><div><h2>' + D.origem.title + '</h2><p class="sub">' + D.origem.thesis + ' Autoria e data, os rolos do mar Morto, as cidades desenterradas, os modos judaico, cristão, islâmico e crítico de ler.</p><a class="ir" href="#origem">Ler antes de começar</a></div><img loading="lazy" src="img/x_leningrad.jpg" alt="Detalhe do Códice de Leningrado, do ano 1008"></div></section>';
  V.innerHTML = h + livrosHtml() + pe();
  $$('.friso a').forEach(function (a) { var f = function () { $$('.friso a').forEach(function (x) { x.classList.toggle('on', x === a); }); }; a.addEventListener('mouseenter', f); a.addEventListener('focus', f); });
}
function livrosHtml() {
  return '<section class="faixa" id="livros" style="background:var(--tint)"><div class="in"><h2>Os livros</h2><p class="sub">Gênesis 1 a 10 está completo. Os demais entram na biblioteca à medida que ficam prontos.</p><div class="livros">' + LIVROS.map(function (g) { return '<div><h3>' + g[0] + '</h3><p>' + g[1].split(',').map(function (b) { return b === 'Gênesis' ? '<a href="#g1">Gênesis</a>' : b; }).join('<br>') + '</p></div>'; }).join('') + '</div></div></section>';
}
function pe() { return '<footer class="pe"><p>Texto hebraico: Westminster Leningrad Codex, com análise morfológica da Open Scriptures Hebrew Bible (CC BY 4.0). Mapas: Natural Earth. As obras de arte estão em domínio público ou em acesso aberto (CC0).</p><p>Pesquisa e redação assistidas por inteligência artificial. As referências dos dossiês devem ser conferidas nas obras citadas.</p></footer>'; }

function capitulo(n, alvo) {
  var c = cap[n], a = ARTE[n]; html.setAttribute('data-cap', n); document.title = 'Gênesis ' + n + ': ' + c.title;
  var img = '<img src="img/' + a[0] + '.jpg" alt="' + a[3] + '" style="object-position:' + a[2] + '">';
  var h = '<section class="capa ' + a[1] + '">' + (a[1] === 'retrato' ? '<div class="mo">' + img + '</div>' : img) + '<div class="tx"><p class="num">Gênesis ' + c.range + '</p><h1>' + c.title + '</h1><p class="te">' + c.thesis + '</p></div><div class="cr">' + a[3] + '</div></section>';
  h += '<nav class="cbar" aria-label="Partes do capítulo">' + c.cenas.map(function (s, i) { return '<a href="#" data-s="cena' + i + '">' + s.nome + '</a>'; }).join('') + '<a class="ds" href="#" data-s="dossie">Dossiê</a></nav>';
  h += '<div class="col intro">' + c.intro + '</div>';
  c.cenas.forEach(function (s, i) {
    h += '<section class="cena" id="cena' + i + '"><div class="in"><header><h2>' + s.nome + '</h2><button type="button" data-il="' + i + '" aria-pressed="false">Mostrar palavra por palavra</button></header>';
    s.v.forEach(function (v) {
      var r = v[0], p = r.split(':');
      h += '<div class="vs" id="v' + p[0] + '-' + p[1] + '"><a href="#c' + p[0] + '-' + p[1] + '" data-c="' + r + '" title="Ir ao comentário">' + (+p[0] !== n ? r : p[1]) + '</a><p class="pt">' + v[1].map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</p><p class="he" lang="he">' + botoes(r) + '</p></div>';
    });
    h += '</div></section><div class="col gr">' + s.h + '</div>';
  });
  h += '<div class="col fecho">' + c.fecho + '</div>';
  h += dossieHtml(c.dossie, 'Dossiê', 'O mesmo texto visto por quem escava, por quem pensa e por quem reza. Escolha por onde entrar.');
  var ant = cap[n - 1], pro = cap[n + 1];
  h += '<nav class="pg">' + (ant ? link(ant, 'Capítulo anterior') : '<a class="cp1" href="#origem"><span><small>Antes de tudo</small><b>Origem do livro</b></span></a>') + (pro ? link(pro, 'Próximo capítulo') : '<a class="cp1" href="#capitulos"><span><small>Fim do que está pronto</small><b>Voltar aos capítulos</b></span></a>') + '</nav>';
  V.innerHTML = h + pe(); figuras(); ligaDossie(c.dossie); espia(); S.ult = n; salva();
}
function link(c, t) { return '<a href="#g' + c.n + '" style="background-image:url(img/' + ARTE[c.n][0] + '_p.jpg)"><span><small>' + t + '</small><b>' + c.n + '. ' + c.title + '</b></span></a>'; }
function dossieHtml(ds, t, sub) {
  return '<section class="dos" id="dossie"><div class="in"><h2>' + t + '</h2><p class="sub">' + sub + '</p><div class="dgr"><div class="dm" role="tablist">' + ds.map(function (d, i) { return '<button type="button" role="tab" data-d="' + d.id + '" aria-selected="false">' + d.lente + '</button>'; }).join('') + '</div><article class="col dp" id="dp"></article></div></div></section>';
}
function ligaDossie(ds) { V._ds = ds; mostraLente(ds[0].id); }
function mostraLente(id, rola) {
  var d = (V._ds || []).filter(function (x) { return x.id === id; })[0]; if (!d) return;
  $$('.dm button').forEach(function (b) { var on = b.dataset.d === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on && rola && b.scrollIntoView && innerWidth < 1000) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  $('#dp').innerHTML = '<h3>' + d.t + '</h3>' + d.h;
  if (rola) { var y = $('.dgr').getBoundingClientRect().top + scrollY - 130; if (scrollY > y) scrollTo(0, y); }
}
function origem() { html.removeAttribute('data-cap'); document.title = D.origem.title; V.innerHTML = '<style>.dos{min-height:100vh}</style>' + dossieHtml(D.origem.s, D.origem.title, D.origem.thesis) + '<nav class="pg">' + '<a class="cp1" href="#"><span><small>Voltar</small><b>Início</b></span></a>' + link(cap[1], 'Começar a leitura') + '</nav>' + pe(); ligaDossie(D.origem.s); }
function lexico() {
  html.removeAttribute('data-cap'); document.title = 'Léxico hebraico';
  var ks = Object.keys(D.lex).filter(function (k) { return D.lex[k][2]; }).sort(function (a, b) { return D.lex[a][2].replace(/[\u0591-\u05C7]/g, '') < D.lex[b][2].replace(/[\u0591-\u05C7]/g, '') ? -1 : 1; });
  V.innerHTML = '<section class="faixa"><div class="in"><h2>Léxico</h2><p class="sub">As ' + ks.length + ' palavras de Gênesis 1 a 10, na ordem do alfabeto hebraico, com o sentido básico. Toque para ver onde cada uma aparece.</p><input class="cx" id="lq" type="search" placeholder="Filtrar: sopro, pó, aliança" aria-label="Filtrar o léxico"><div class="lx">' + ks.map(function (k) { return '<button type="button" data-l="' + k + '"><span>' + esc(D.lex[k][0]) + '</span><b lang="he">' + D.lex[k][2] + '</b></button>'; }).join('') + '</div></div></section>' + pe();
  $('#lq').addEventListener('input', function () { var q = nz(this.value); $$('.lx button').forEach(function (b) { b.hidden = q && nz(b.textContent).indexOf(q) < 0; }); });
}
function figuras() { $$('.fig').forEach(function (el) { var f = window.FIG[el.dataset.fig]; if (!f) return; try { var g = f(el); if (typeof g === 'function') limpa.push(g); } catch (e) { console.error(e); el.remove(); } }); }
var limpa = [], obs = null;
function espia() {
  if (obs) obs.disconnect(); var ls = $$('.cbar a'); if (!ls.length || !window.IntersectionObserver) return;
  var alvo = ls.map(function (a) { return $('#' + a.dataset.s); });
  var marca = function () { var k = 0; alvo.forEach(function (e, i) { if (e && e.getBoundingClientRect().top < 180) k = i + 1; }); ls.forEach(function (a, i) { var on = i === k - 1; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); if (on) { var b = a.parentNode; b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.clientWidth / 2 }); } } }); };
  obs = { disconnect: function () { removeEventListener('scroll', marca); } }; addEventListener('scroll', marca, { passive: true }); marca();
}
function vaiVerso(r) { var e = $('#v' + r.replace(':', '-')); if (!e) return; e.scrollIntoView({ block: 'center' }); e.classList.add('lz'); setTimeout(function () { e.classList.remove('lz'); }, 2400); }

var atual = null;
function rota() {
  var h = location.hash.slice(1), m;
  $('#ajustes').hidden = true; $('#busca').hidden = true;
  if ((m = /^g(\d+)(?:-(\d+)-(\d+)|-d-([a-z]+))?$/.exec(h)) && cap[+m[1]]) {
    var n = +m[1];
    if (atual !== 'g' + n) { troca('g' + n); capitulo(n); if (!m[2] && !m[4]) scrollTo(0, 0); }
    else if (!m[2] && !m[4]) scrollTo(0, 0);
    if (m[2]) { if (innerWidth < 1200) fechaPalavra(); setTimeout(function () { vaiVerso(m[2] + ':' + m[3]); }, 40); }
    if (m[4]) { mostraLente(m[4]); setTimeout(function () { $('#dossie').scrollIntoView(); }, 40); }
  } else if (h === 'origem') { troca(h); origem(); scrollTo(0, 0); }
  else if (h === 'lexico') { troca(h); lexico(); scrollTo(0, 0); }
  else { if (atual !== 'inicio') { troca('inicio'); inicio(); } var e = h && document.getElementById(h); if (e) e.scrollIntoView(); else scrollTo(0, 0); }
  $$('#nav a').forEach(function (a) { var x = a.getAttribute('href').slice(1); a.classList.toggle('on', x === h || (x === 'capitulos' && /^g\d/.test(h))); });
}
function troca(x) { atual = x; fechaPalavra(); limpa.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); if (obs) { obs.disconnect(); obs = null; } }

/* ---------- busca ---------- */
var IX = null;
function nz(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').replace(/[’‘']/g, ''); }
function tx(h) { var d = document.createElement('div'); d.innerHTML = h.replace(/<\/(p|h\d|blockquote|figcaption)>/g, ' '); return d.textContent; }
function indice() {
  IX = [];
  Object.keys(verso).forEach(function (r) { IX.push(['Gênesis ' + r, '#g' + verso[r].n + '-' + r.replace(':', '-'), tx(verso[r].t)]); });
  D.caps.forEach(function (c) {
    c.cenas.forEach(function (s) { var d = document.createElement('div'); d.innerHTML = s.h; $$('p,h3,blockquote', d).forEach(function (p) { var a = $('.vm', p), r = a ? a.dataset.v : s.v[0][0]; if (a) a.remove(); IX.push(['Capítulo ' + c.n + ', comentário', '#g' + c.n + '-' + r.replace(':', '-'), p.textContent]); }); });
    c.dossie.forEach(function (d) { IX.push(['Capítulo ' + c.n + ', dossiê: ' + d.lente, '#g' + c.n + '-d-' + d.id, tx(d.t + '. ' + d.h)]); });
  });
  D.origem.s.forEach(function (d) { IX.push(['Origem do livro: ' + d.lente, '#origem', tx(d.t + '. ' + d.h)]); });
  IX.forEach(function (x) { x[3] = nz(x[2]); });
}
function busca(q) {
  var o = $('#qr'), k = nz(q.trim()); if (k.length < 3) { o.innerHTML = '<p>Escreva ao menos três letras.</p>'; return; }
  if (!IX) indice();
  var re = IX.filter(function (x) { return x[3].indexOf(k) >= 0; });
  o.innerHTML = re.length ? '<p>' + re.length + (re.length > 1 ? ' trechos' : ' trecho') + '</p>' + re.slice(0, 80).map(function (x) { var i = x[3].indexOf(k), a = Math.max(0, i - 70), t = x[2].slice(a, i + 150); var j = nz(t).indexOf(k); return '<a href="' + x[1] + '"><b>' + x[0] + '</b>' + (a ? '…' : '') + esc(t.slice(0, j)) + '<mark>' + esc(t.slice(j, j + k.length)) + '</mark>' + esc(t.slice(j + k.length)) + '…</a>'; }).join('') : '<p>Nada encontrado para “' + esc(q) + '”.</p>';
}

/* ---------- ajustes ---------- */
function prefs() {
  if (!S.tema) S.tema = html.getAttribute('data-theme') === 'dark' ? 'escuro' : 'claro';
  html.setAttribute('data-tema', S.tema); html.setAttribute('data-heb', S.heb || 'sim');
  html.style.setProperty('--fs', Math.round((innerWidth <= 720 ? 17 : 18) * (S.tam || 100) / 100) + 'px');
  $$('#aTema button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === S.tema); }); $$('#aHeb button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === (S.heb || 'sim')); });
}
$('#ajustes').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var g = b.parentNode.id; if (g === 'aTema') S.tema = b.dataset.k; if (g === 'aHeb') S.heb = b.dataset.k; if (g === 'aTam') S.tam = Math.max(80, Math.min(150, (S.tam || 100) + 10 * b.dataset.k)); salva(); prefs(); });
$('#bAjustes').addEventListener('click', function () { var a = $('#ajustes'); a.hidden = !a.hidden; this.setAttribute('aria-expanded', !a.hidden); });
$('#bBusca').addEventListener('click', function () { $('#busca').hidden = false; $('#q').focus(); });
$('#qx').addEventListener('click', function () { $('#busca').hidden = true; });
var tq; $('#q').addEventListener('input', function () { var v = this.value; clearTimeout(tq); tq = setTimeout(function () { busca(v); }, 140); });
$('#qr').addEventListener('click', function (e) { if (e.target.closest('a')) $('#busca').hidden = true; });
$('.fx').addEventListener('click', fechaPalavra);

document.addEventListener('click', function (e) {
  var b;
  if ((b = e.target.closest('[data-w]'))) { var p = b.dataset.w.split('/'), w = D.heb[p[0]][+p[1]], m = w[2].filter(function (i) { return D.lex[i]; }); fechaPalavra(); if (b.closest('.he')) b.classList.add('on'); abrePalavra(m[m.length - 1], p[0], +p[1]); return; }
  if ((b = e.target.closest('[data-l]'))) { abrePalavra(b.dataset.l); return; }
  if ((b = e.target.closest('[data-d]'))) { mostraLente(b.dataset.d, true); return; }
  if ((b = e.target.closest('[data-s]'))) { e.preventDefault(); $('#' + b.dataset.s).scrollIntoView(); return; }
  if ((b = e.target.closest('[data-c]'))) { e.preventDefault(); var c = b.dataset.c.split(':'), el = null, k = +c[1]; while (k > 0 && !el) el = $('#c' + c[0] + '-' + k--); if (el) el.scrollIntoView({ block: 'center' }); return; }
  if ((b = e.target.closest('[data-il]'))) { var sec = b.closest('.cena'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Ocultar palavra por palavra' : 'Mostrar palavra por palavra';
    $$('.il', sec).forEach(function (x) { x.remove(); });
    if (on) $$('.vs', sec).forEach(function (v) { var r = v.id.slice(1).replace('-', ':'), d = document.createElement('div'); d.className = 'il'; d.innerHTML = D.heb[r].map(function (w, i) { return '<button type="button" data-w="' + r + '/' + i + '"><span lang="he">' + w[0] + '</span><em>' + esc(w[1]) + '</em><small>' + esc(glosa(w)) + '</small></button>'; }).join(''); v.appendChild(d); }); return; }
  if (!e.target.closest('#ajustes,#bAjustes')) $('#ajustes').hidden = true;
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fechaPalavra(); $('#busca').hidden = true; $('#ajustes').hidden = true; } if (e.key === '/' && e.target.tagName !== 'INPUT') { e.preventDefault(); $('#bBusca').click(); } });

/* ---------- proteção ---------- */
var ta; function aviso(t) { var a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(ta); ta = setTimeout(function () { a.classList.remove('on'); }, 2400); }
var ent = function (e) { return e.target && e.target.tagName === 'INPUT'; };
['copy', 'cut'].forEach(function (x) { document.addEventListener(x, function (e) { if (ent(e)) return; e.preventDefault(); try { e.clipboardData.setData('text/plain', AVISO); } catch (_) {} aviso(AVISO); }); });
['contextmenu', 'selectstart', 'dragstart'].forEach(function (x) { document.addEventListener(x, function (e) { if (!ent(e)) e.preventDefault(); }); });
document.addEventListener('keydown', function (e) { var k = (e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey; if (ent(e) && 'cxav'.indexOf(k) >= 0) return; if ((m && 'cxaspu'.indexOf(k) >= 0 && k.length === 1) || (m && e.shiftKey && 'ijc'.indexOf(k) >= 0) || k === 'f12') { e.preventDefault(); aviso(AVISO); } }, true);
if (window.LEITOR_LICENCA) { var s = '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300"><text x="20" y="170" transform="rotate(-24 260 150)" font-family="sans-serif" font-size="17" fill="#888">' + esc(window.LEITOR_LICENCA) + '</text></svg>'; $('#marca').style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }

prefs(); addEventListener('hashchange', rota); addEventListener('resize', prefs); rota();
})();
