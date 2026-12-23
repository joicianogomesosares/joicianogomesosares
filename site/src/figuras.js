/* Figuras interativas. Cada função recebe o elemento e pode devolver uma função de limpeza. */
(function () {
'use strict';
var F = window.FIG = {}, NS = 'http://www.w3.org/2000/svg';
function H(t, a, p) { var e = document.createElement(t); for (var k in a || {}) { if (k === 'h') e.innerHTML = a[k]; else if (k === 'on') e.addEventListener('click', a[k]); else e.setAttribute(k, a[k]); } if (p) p.appendChild(e); return e; }
function G(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a || {}) { if (k === 'x_') e.textContent = a[k]; else e.setAttribute(k, a[k]); } if (p) p.appendChild(e); return e; }
function base(el, t, l, esc) { var b = H('div', { 'class': 'fg' + (esc ? ' esc' : '') }, el); H('h5', { h: t }, b); H('p', { 'class': 'lg', h: l }, b); return b; }
function nota(b, h) { var n = H('p', { 'class': 'nt', 'aria-live': 'polite', h: h }, b); return function (x) { n.innerHTML = x; }; }
var R = function (r) { var p = r.split(':'), n = p[0] === '2' && +p[1] < 4 ? 1 : +p[0]; return '<a class="r" href="#g' + n + '-' + p[0] + '-' + p[1] + '">' + r + '</a>'; };

/* ---- 1: os sete dias ---- */
F.dias = function (el) {
  var b = base(el, 'Formar e encher', 'Cada coluna é um par: o espaço que Deus abre e quem ele põe dentro.');
  var g = H('div', { 'class': 'dias' }, b), D = [['1', 'luz e escuridão', '#8c2f1b'], ['2', 'águas de cima e de baixo', '#1f5f86'], ['3', 'terra seca e plantas', '#4f6a1c'], ['4', 'sol, lua e estrelas', '#6d2315'], ['5', 'aves e peixes', '#16486a'], ['6', 'animais e ser humano', '#3a5012']];
  D.forEach(function (d) { H('div', { style: 'background:' + d[2], h: '<em>' + (d[0] < 4 ? 'forma' : 'enche') + '</em><b>' + d[0] + '</b><span>' + d[1] + '</span>' }, g); });
  H('div', { 'class': 's', h: '<b>7</b><span>Deus cessa. É o único dia sem par, e o único sem tarde.</span>' }, g);
};

/* ---- 4: a vingança e o perdão ---- */
F.sete = function (el) {
  var b = base(el, 'Sete, setenta e sete, setenta vezes sete', 'Um quadrado para cada vez.'), g = H('div', { 'class': 'pto' }, b);
  [['O limite posto por Deus à vingança por Caim (' + R('4:15') + ')', 7], ['Lameque multiplica a vingança (' + R('4:24') + ')', 77], ['Jesus, sobre o perdão (Mt 18:22)', 490]].forEach(function (x) { H('p', { h: x[0] }, g); H('div', { h: Array(x[1] + 1).join('<i></i>') }, g); });
  H('p', { 'class': 'nt', h: 'A frase grega de Mateus é a mesma da Septuaginta em 4:24, e pode ser entendida como 77 ou como 70 × 7. Nos dois casos quer dizer: pare de contar.' }, b);
};

/* ---- 5: vidas ---- */
F.vidas = function (el) {
  var b = base(el, 'Quem conheceu quem', 'As vidas em anos desde a criação, pelos números do texto hebraico. A linha azul é o dilúvio, no ano 1656. Toque num nome.');
  var L = [['Adão', 0, 930], ['Sete', 130, 1042], ['Enos', 235, 1140], ['Cainã', 325, 1235], ['Maalalel', 395, 1290], ['Jarede', 460, 1422], ['Enoque', 622, 987], ['Matusalém', 687, 1656], ['Lameque', 874, 1651], ['Noé', 1056, 2006]];
  var g = H('div', { 'class': 'lin' }, b), n = nota(b, 'Adão ainda vivia quando nasceu Lameque, pai de Noé. Por essas contas, uma só pessoa separa Noé da memória do jardim.');
  L.forEach(function (l, i) { var bt = H('button', { type: 'button', h: '<span>' + l[0] + '</span><i><u style="left:' + l[1] / 20.1 + '%;width:' + (l[2] - l[1]) / 20.1 + '%"></u><s style="left:' + 1656 / 20.1 + '%"></s></i>' }, g);
    bt.addEventListener('click', function () { var c = L.filter(function (m, j) { return j !== i && m[1] < l[2] && m[2] > l[1]; }); [].forEach.call(g.children, function (x, j) { x.querySelector('i').classList.toggle('of', j !== i && c.indexOf(L[j]) < 0); });
      n('<b>' + l[0] + '</b>: do ano ' + l[1] + ' ao ' + l[2] + ', ' + (l[2] - l[1]) + ' anos. ' + (l[0] === 'Enoque' ? 'É o único de quem não se diz “e morreu” (' + R('5:24') + '). ' : l[0] === 'Matusalém' ? 'Morre no ano do dilúvio. ' : '') + 'Viveu ao mesmo tempo que ' + c.map(function (m) { return m[0]; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '.'); }); });
};

/* ---- 8: espelho ---- */
F.espelho = function (el) {
  var b = base(el, 'O relato em espelho', 'À esquerda, as águas subindo; à direita, baixando. No centro, a virada.'), g = H('div', { 'class': 'esp' }, b);
  [['7 dias de espera', '7:4', '7 dias de espera', '8:12', 100, 14], ['7 dias até as águas', '7:10', '7 dias de espera', '8:10', 88, 26], ['40 dias de dilúvio', '7:17', '40 dias', '8:6', 76, 38], ['150 dias prevalecendo', '7:24', '150 dias minguando', '8:3', 64, 50]].forEach(function (x) {
    var d = H('div', { style: 'max-width:' + x[4] + '%' }, g); H('span', { style: '--k:' + x[5] + '%', h: x[0] + ' <em>' + R(x[1]) + '</em>' }, d); H('span', { style: '--k:' + x[5] + '%', h: x[2] + ' <em>' + R(x[3]) + '</em>' }, d); });
  H('div', { style: 'max-width:52%;display:block', h: '<div class="m" style="display:block">E lembrou-se Deus de Noé</div>' }, g);
};

/* ---- 9: 9:6 ---- */
F.sangue = function (el) {
  var b = base(el, 'Seis palavras em espelho', 'Da direita para a esquerda. A primeira responde à última, a segunda à quinta, a terceira à quarta.'), g = H('div', { 'class': 'sg' }, b);
  [['שֹׁפֵךְ', 'shofekh', 'quem derrama', 1], ['דַּם', 'dam', 'sangue', 2], ['הָאָדָם', 'ha’adam', 'do ser humano', 3], ['בָּאָדָם', 'ba’adam', 'pelo ser humano', 3], ['דָּמוֹ', 'damo', 'seu sangue', 2], ['יִשָּׁפֵךְ', 'yishafekh', 'será derramado', 1]].forEach(function (w) { H('div', { h: '<span class="h" lang="he">' + w[0] + '</span><em>' + w[1] + '</em><small>' + w[2] + '</small>' }, g); });
  var s = G('svg', { viewBox: '0 0 600 110', width: '100%', style: 'display:block;margin-top:8px', 'aria-hidden': 'true' }, b);
  [[50, 550, 100], [150, 450, 66], [250, 350, 32]].forEach(function (a) { G('path', { d: 'M' + a[0] + ',2 C' + a[0] + ',' + (a[2] * 1.3) + ' ' + a[1] + ',' + (a[2] * 1.3) + ' ' + a[1] + ',2', fill: 'none', stroke: 'var(--a)', 'stroke-width': 2.5 }, s); });
};

/* ---- mapas ---- */
function mapa(b, vw) {
  var B = window.BASEMAP, a = B.project(vw[0], vw[3]), z = B.project(vw[2], vw[1]), w = z[0] - a[0], h = z[1] - a[1];
  var s = G('svg', { viewBox: [a[0], a[1], w, h].join(' '), width: '100%', style: 'display:block;max-height:78vh;background:#0b2233', role: 'img' }, b);
  G('path', { d: B.land, fill: '#2c4a5e', 'fill-rule': 'evenodd' }, s);
  B.lakes.forEach(function (l) { G('path', { d: l.d, fill: '#0b2233' }, s); });
  B.rivers.forEach(function (r) { G('path', { d: r.d, fill: 'none', stroke: '#6fb0d6', 'stroke-width': w / 520, 'data-r': r.name }, s); });
  return { s: s, p: B.project, u: function () { var k = s.getScreenCTM(); return k && k.a ? 1 / k.a : w / 900; } };
}
F.rios = function (el) {
  var b = base(el, 'Dois rios no mapa, dois fora dele', 'O Tigre e o Eufrates são conhecidos. Do Pisom e do Giom só há hipóteses.', 1), m = mapa(b, [27, 12, 58, 41]);
  var n = nota(b, 'Escolha um rio.'), bt = H('div', { 'class': 'bt' }, b), u = m.u(), g = G('g', {}, m.s);
  var P = { Tigre: ['Tigre', 0, 'Hiddéqel em hebraico. Nasce na Turquia e passa por Nínive e Bagdá. O texto o situa “a leste de Assur” (' + R('2:14') + ').', [44.6, 35.4]], Eufrates: ['Eufrates', 0, 'Perat em hebraico. O texto não o descreve: todo mundo sabia onde ficava.', [39.6, 34.2]],
    Pisom: ['Pisom', [[39.5, 24.5], [42, 26], [44.5, 27.6], [46.5, 29], [48, 30]], 'Hipótese do leito seco que cruzava a Arábia, visto por satélite nos anos 1990. Passa perto de uma antiga mina de ouro. Não é possível provar.', [42.4, 24.6]],
    Giom: ['Giom', 0, 'Se Cuxe é a Núbia, o Giom seria o Nilo, como pensaram Josefo e muitos antigos. Outros procuram Cuxe na Mesopotâmia, na terra dos cassitas. Não há acordo.', [33.4, 21]] };
  function liga(k, bo) { [].forEach.call(bt.children, function (x) { x.classList.toggle('on', x === bo); }); g.textContent = ''; u = m.u();
    m.s.querySelectorAll('[data-r]').forEach(function (r) { var on = r.dataset.r === k || (k === 'Eufrates' || k === 'Tigre') && r.dataset.r === 'Chatt al-Arab' || k === 'Giom' && /^Nilo/.test(r.dataset.r); r.setAttribute('stroke', on ? '#ffb648' : '#6fb0d6'); r.setAttribute('stroke-width', on ? 4 * u : 1.6 * u); });
    var q = P[k]; if (q[1]) G('path', { d: 'M' + q[1].map(function (c) { return m.p(c[0], c[1]).join(','); }).join('L'), fill: 'none', stroke: '#ffb648', 'stroke-width': 4 * u, 'stroke-dasharray': 9 * u + ' ' + 6 * u }, g);
    var c = m.p(q[3][0], q[3][1]); G('text', { x: c[0], y: c[1], fill: '#fff', 'font-size': 19 * u, 'font-weight': 700, x_: q[0] }, g); n('<b>' + q[0] + '.</b> ' + q[2]); }
  Object.keys(P).forEach(function (k, i) { var x = H('button', { type: 'button', h: k }, bt); x.addEventListener('click', function () { liga(k, x); }); if (!i) setTimeout(function () { liga(k, x); }, 0); });
};
F.nacoes = function (el) {
  var b = base(el, 'O mapa das nações', 'Os povos de Gênesis 10 que se consegue localizar. Contorno vazado: identificação incerta. Toque num ponto.', 1), m = mapa(b, [18, 11, 56, 46.5]);
  var C = { j: '#5cb3f0', c: '#ff9b54', s: '#9ed45f' }, N = { j: 'Jafé', c: 'Cam', s: 'Sem' };
  var P = [['Gômer', 'j', 34, 45.4, 1, '10:2', 'Os cimérios, cavaleiros das estepes. Gimirrai nos textos assírios.', 0, -1], ['Asquenaz', 'j', 41, 44.4, 1, '10:3', 'Provavelmente os citas. Na Idade Média o nome passou à Alemanha.', 0, -1], ['Madai', 'j', 48.6, 34.9, 1, '10:2', 'Os medos, do noroeste do Irã.', 1, 0], ['Javã', 'j', 27, 38.5, 1, '10:2', 'Os jônios, isto é, os gregos.', 0, -1], ['Tubal', 'j', 36, 38.3, 1, '10:2', 'Tabal, reino da Anatólia citado pelos assírios.', 0, -1], ['Meseque', 'j', 31.5, 39.4, 1, '10:2', 'Os mushki, talvez os frígios.', 0, -1], ['Quitim', 'j', 33.5, 34.9, 1, '10:4', 'De Cítio, em Chipre. Mais tarde, nome dos povos do Ocidente.', 0, 1], ['Dodanim', 'j', 28, 36.2, 0, '10:4', 'Talvez Rodanim, os de Rodes: em hebraico d e r quase não se distinguem.', 0, 1],
    ['Mizraim', 'c', 31, 28, 1, '10:6', 'O Egito.', -1, 0], ['Cuxe', 'c', 32.6, 19.5, 1, '10:6', 'A Núbia, no atual Sudão.', 1, 0], ['Pute', 'c', 21, 31, 0, '10:6', 'Provavelmente a Líbia.', 0, 1], ['Canaã', 'c', 35.1, 32, 1, '10:6', 'A terra entre o Jordão e o mar, e a costa fenícia.', -1, 0], ['Caftor', 'c', 24.9, 35.2, 1, '10:14', 'Creta, de onde Amós 9:7 faz vir os filisteus.', 0, 1], ['Babel', 'c', 44.4, 32.5, 1, '10:10', 'A Babilônia, começo do reino de Ninrode.', -1, 0], ['Ereque', 'c', 45.6, 31.3, 1, '10:10', 'Uruk, onde nasceu a escrita.', -1, .6], ['Acade', 'c', 44.6, 33.6, 0, '10:10', 'Capital de Sargão. Nunca foi localizada.', 1, 0], ['Nínive', 'c', 43.15, 36.4, 1, '10:11', 'Capital da Assíria, diante da atual Mossul.', 0, -1],
    ['Assur', 's', 43.3, 35.4, 1, '10:22', 'A cidade que deu nome à Assíria.', -1, .3], ['Elão', 's', 48.4, 32, 1, '10:22', 'Reino do sudoeste do Irã, com capital em Susa.', 1, 0], ['Arã', 's', 38, 35.6, 1, '10:22', 'Os arameus, de cuja língua Jesus se serviu.', 0, -1], ['Lude', 's', 28.2, 38.2, 0, '10:22', 'Talvez a Lídia.', 1, .5], ['Sabá', 's', 45.3, 15.4, 1, '10:28', 'O reino da rainha que visitou Salomão, no Iêmen.', -1, 0], ['Hazarmavé', 's', 48.8, 15.9, 1, '10:26', 'O Hadramaute, que conserva o nome até hoje.', 0, -1]];
  var n = nota(b, 'Israel não está no mapa. Procure: também não está no texto.'), bt = H('div', { 'class': 'bt' }, b), of = {}, sel = null;
  function des() { var u = m.u(), pq = m.s.clientWidth < 560; m.s.querySelectorAll('.p').forEach(function (x) { x.remove(); });
    P.forEach(function (p) { if (of[p[1]]) return; var c = m.p(p[2], p[3]), g = G('g', { 'class': 'p', style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': p[0] }, m.s), r = (sel === p ? 9 : 6) * u; G('circle', { cx: c[0], cy: c[1], r: 17 * u, fill: 'transparent' }, g); G('circle', { cx: c[0], cy: c[1], r: r, fill: p[4] ? C[p[1]] : '#0b2233', stroke: C[p[1]], 'stroke-width': 2.4 * u }, g);
      if (!pq || sel === p) G('text', { x: c[0] + p[7] * 13 * u, y: c[1] + (p[8] ? p[8] * 17 * u : 0) + 5 * u, 'text-anchor': p[7] > 0 ? 'start' : p[7] < 0 ? 'end' : 'middle', fill: '#fff', 'font-size': 15 * u, 'font-weight': 600, stroke: '#0b2233', 'stroke-width': 3.5 * u, 'paint-order': 'stroke', x_: p[0] }, g);
      var f = function () { sel = p; des(); n('<b>' + p[0] + '</b>, de ' + N[p[1]] + ' (' + R(p[5]) + '). ' + p[6]); }; g.addEventListener('click', f); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); });
    m.s.querySelectorAll('[data-r]').forEach(function (r) { r.setAttribute('stroke-width', 1.4 * u); }); }
  ['j', 'c', 's'].forEach(function (k) { var x = H('button', { type: 'button', 'class': 'on', h: '<span style="color:' + C[k] + '">●</span> ' + N[k] }, bt); x.addEventListener('click', function () { of[k] = !of[k]; x.classList.toggle('on', !of[k]); des(); }); });
  setTimeout(des, 0); addEventListener('resize', des); return function () { removeEventListener('resize', des); };
};

/* ---- 3D ---- */
var T3 = null;
function tres() { return T3 || (T3 = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'three.min.js'; s.onload = function () { ok(window.THREE); }; s.onerror = no; document.head.appendChild(s); })); }
function palco(b, o, monta) {
  var w = H('div', { 'class': 'd3' }, b), vivo = true, sai = function () { vivo = false; };
  var io = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; io.disconnect(); tres().then(function (T) { if (vivo) inicia(T); }).catch(function () { w.innerHTML = '<p style="padding:28px">Este aparelho não conseguiu abrir o modelo 3D.</p>'; w.style.height = 'auto'; }); }, { rootMargin: '500px' }); io.observe(w);
  function inicia(T) {
    var r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.localClippingEnabled = true; w.appendChild(r.domElement);
    var c = new T.Scene(), cam = new T.PerspectiveCamera(o.fov || 34, 1, .1, 4000), a = { t: o.t, f: o.f, d: o.d, y: o.y || 0, x: 0 }, alvo = Object.assign({}, a), labs = [], fr = [], vis = true, raf = 0, last = 0, px = null;
    function tam() { var W = w.clientWidth, Ht = w.clientHeight; r.setSize(W, Ht, false); cam.aspect = W / Ht; cam.updateProjectionMatrix(); }
    tam(); var ro = new ResizeObserver(tam); ro.observe(w);
    w.addEventListener('pointerdown', function (e) { px = [e.clientX, e.clientY]; }); var mv = function (e) { if (!px) return; alvo.t -= (e.clientX - px[0]) * .006; if (e.pointerType === 'mouse') alvo.f = Math.max(.25, Math.min(1.5, alvo.f - (e.clientY - px[1]) * .005)); px = [e.clientX, e.clientY]; }, up = function () { px = null; };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    var v = new T.Vector3(), api = { T: T, c: c, r: r, alvo: alvo, fr: fr, rot: function (t, p) { var s = H('span', { h: t }, w); var l = { e: s, p: new T.Vector3(p[0], p[1], p[2]), on: true }; labs.push(l); return l; } };
    monta(api);
    var i2 = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(q); }); i2.observe(w);
    function q(t) { raf = 0; if (!vivo || !vis) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; for (var k in a) a[k] += (alvo[k] - a[k]) * Math.min(1, dt * 6); var est = Math.max(1, 1.15 / cam.aspect) * a.d;
      cam.position.set(a.x + est * Math.sin(a.f) * Math.sin(a.t), a.y + est * Math.cos(a.f), est * Math.sin(a.f) * Math.cos(a.t)); cam.lookAt(a.x, a.y, 0); fr.forEach(function (f) { f(dt, t / 1000); }); r.render(c, cam); var W = w.clientWidth, Ht = w.clientHeight;
      labs.forEach(function (l) { v.copy(l.p).project(cam); var x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Ht; l.e.style.display = l.on && v.z < 1 ? '' : 'none'; var hw = l.e.offsetWidth / 2 + 6; x = Math.max(hw, Math.min(W - hw, x)); l.e.style.transform = 'translate(' + (x - hw + 6) + 'px,' + (y - 9) + 'px)'; }); raf = requestAnimationFrame(q); }
    raf = requestAnimationFrame(q);
    sai = function () { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); i2.disconnect(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); c.traverse(function (m) { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach(function (x) { if (x.map) x.map.dispose(); x.dispose(); }); }); r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); };
  }
  return function () { io.disconnect(); sai(); };
}
function ruido(x, z) { return Math.sin(x * 1.7 + 1.3) * Math.cos(z * 1.9 - .4) * .5 + Math.sin(x * 3.9 - z * 2.7) * .25 + Math.cos(x * 7.1 + z * 6.3) * .1; }
function cosmos(A) {
  var T = A.T, c = A.c, o = {}, corte = new T.Plane(new T.Vector3(0, 0, -1), .02);
  c.add(new T.HemisphereLight('#cfe3ff', '#20303a', .9)); var sol = new T.DirectionalLight('#ffe2b0', 2.6); sol.position.set(6, 9, 7); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); ['left', 'bottom'].forEach(function (k) { sol.shadow.camera[k] = -8; }); ['right', 'top'].forEach(function (k) { sol.shadow.camera[k] = 8; }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .09; c.add(sol); o.sol = sol;
  /* terra */
  var nr = 70, ns = 160, pos = [], col = [], idx = [], K = function (h) { return new T.Color(h); }, areia = K('#b99a62'), verde = K('#56702f'), rocha = K('#6e6253'), neve = K('#e8e6df'), fundo = K('#3b3226');
  for (var i = 0; i <= nr; i++) for (var j = 0; j <= ns; j++) { var q = i / nr, an = j / ns * Math.PI * 2, rr = q * 5.2, x = rr * Math.cos(an), z = rr * Math.sin(an), n = ruido(x * .62, z * .62), borda = 1 - Math.pow(Math.min(1, rr / (4.5 + .5 * Math.sin(an * 3) + .25 * Math.cos(an * 7))), 7), h = (.28 + Math.max(0, n) * 1.9 * Math.exp(-Math.pow(rr - 2, 2) / 5) + n * .12) * borda - .75 * (1 - borda); pos.push(x, h, z); var k = h < .02 ? fundo.clone().lerp(areia, Math.max(0, (h + .5) / .5)) : h < .16 ? areia : h < .55 ? verde.clone().lerp(areia, .25 + .25 * n) : h < 1.05 ? rocha : neve; col.push(k.r, k.g, k.b); }
  for (i = 0; i < nr; i++) for (j = 0; j < ns; j++) { var p = i * (ns + 1) + j; idx.push(p, p + 1, p + ns + 1, p + 1, p + ns + 2, p + ns + 1); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); var ter = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide })); ter.castShadow = ter.receiveShadow = true; c.add(ter);
  var base = new T.Mesh(new T.CylinderGeometry(4.7, 2.6, 1.5, 64, 1, true), new T.MeshStandardMaterial({ color: '#4a3d2d', roughness: 1, side: T.DoubleSide })); base.position.y = -1.3; c.add(base);
  [[-1.8, 0], [1.8, 0], [0, 1.6], [0, -1.6]].forEach(function (v) { var m = new T.Mesh(new T.CylinderGeometry(.34, .44, 2.4, 20), new T.MeshStandardMaterial({ color: '#8d7a5e', roughness: .9 })); m.position.set(v[0], -3.1, v[1]); c.add(m); });
  /* águas */
  o.mar = new T.Mesh(new T.CircleGeometry(7, 96), new T.MeshStandardMaterial({ color: '#2f8fb8', transparent: true, opacity: .72, roughness: .12, metalness: .25, side: T.DoubleSide })); o.mar.rotation.x = -Math.PI / 2; c.add(o.mar);
  o.corpo = new T.Mesh(new T.CylinderGeometry(7, 7, 1, 96, 1, true), new T.MeshStandardMaterial({ color: '#17536f', transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false })); c.add(o.corpo);
  var fun = new T.Mesh(new T.CircleGeometry(7, 96), new T.MeshStandardMaterial({ color: '#0a2636', roughness: 1, side: T.DoubleSide })); fun.rotation.x = -Math.PI / 2; fun.position.y = -4.3; c.add(fun);
  /* abóbada, em corte */
  var dm = function (r, cor, op, e) { var m = new T.Mesh(new T.SphereGeometry(r, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: cor, transparent: true, opacity: op, side: T.DoubleSide, roughness: .3, metalness: e || 0, clippingPlanes: [corte], depthWrite: false })); m.renderOrder = r; c.add(m); return m; };
  dm(7, '#9fb9c9', .34, .7); o.cima = [7.15, 7.6, 8.1].map(function (r, i) { var m = new T.Mesh(new T.SphereGeometry(r, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#3f9fd0', transparent: true, opacity: [.3, .26, .22][i], side: T.BackSide, clippingPlanes: [corte], depthWrite: false })); m.renderOrder = r; c.add(m); return m; });
  var aro = function (r, cor, t) { var m = new T.Mesh(new T.TorusGeometry(r, t, 12, 96, Math.PI), new T.MeshStandardMaterial({ color: cor, roughness: .35, metalness: .5 })); c.add(m); }; aro(7, '#dfe9ee', .06); aro(8.1, '#57b4e0', .035);
  /* astros */
  var ast = function (r, cor, an, pr) { var m = new T.Mesh(new T.SphereGeometry(r, 32, 24), new T.MeshBasicMaterial({ color: cor })); m.position.set(6.3 * Math.cos(an) * Math.cos(pr), 6.3 * Math.sin(an), -Math.abs(6.3 * Math.cos(an) * Math.sin(pr))); c.add(m); return m; };
  o.s = ast(.42, '#ffd36b', .98, .75); o.l = ast(.27, '#e9eef2', 2.2, -.75); var es = []; for (i = 0; i < 260; i++) { var a = Math.random() * Math.PI, e = Math.acos(1 - Math.random()) ; es.push(6.85 * Math.sin(e) * Math.cos(a), 6.85 * Math.cos(e) * .98 + .05, -6.85 * Math.sin(e) * Math.sin(a)); }
  var eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(es, 3)); o.est = new T.Points(eg, new T.PointsMaterial({ color: '#fff', size: .055 })); c.add(o.est);
  o.nivel = function (y) { o.mar.position.y = y; o.corpo.scale.y = y + 4.3; o.corpo.position.y = (y - 4.3) / 2; }; o.nivel(0); return o;
}
F.cosmos = function (el) {
  var b = base(el, 'O mundo como os antigos o viam', 'Um corte do cosmos. Arraste para girar.', 1), n, bt;
  var lim = palco(b, { t: .28, f: 1.22, d: 27.5, y: 1.05 }, function (A) { cosmos(A); A.rot('águas de cima', [0, 7.9, 0]); A.rot('abóbada', [-5.3, 4.7, 0]); A.rot('luzeiros', [2.6, 6.1, -2.4]); A.rot('o seco', [0, 1.5, 1.4]); A.rot('mares', [5.9, .1, 1.8]); A.rot('abismo', [-4.6, -2.7, 2.6]); });
  bt = H('div', { 'class': 'bt' }, b); n = nota(b, 'Toque numa parte para ver onde ela aparece no texto.');
  [['Águas de cima', 'Ficam acima da abóbada (' + R('1:7') + '). No dilúvio cairão pelas janelas do céu (' + R('7:11') + ').'], ['Abóbada', 'Raqia’, de um verbo que significa bater metal. Mantém as águas separadas (' + R('1:6') + ').'], ['Luzeiros', 'Postos “na abóbada”, como lâmpadas (' + R('1:14') + ').'], ['O seco', 'Não é fabricado: aparece quando as águas recuam (' + R('1:9') + ').'], ['Abismo', 'Tehom, a água profunda que já estava lá (' + R('1:2') + '). As colunas da terra vêm de outros textos, como 1 Sm 2:8 e Jó 9:6.']].forEach(function (x) { var k = H('button', { type: 'button', h: x[0] }, bt); k.addEventListener('click', function () { [].forEach.call(bt.children, function (y) { y.classList.toggle('on', y === k); }); n('<b>' + x[0] + '.</b> ' + x[1]); }); });
  return lim;
};
F.diluvio = function (el) {
  var b = base(el, 'As águas voltam a se tocar', 'O mesmo mundo do capítulo 1. Arraste o tempo.', 1), dia = 0, O = null, tim = 0;
  var lim = palco(b, { t: .28, f: 1.24, d: 27.5, y: 1.05 }, function (A) {
    var T = A.T; O = cosmos(A); var N = 900, p = new Float32Array(N * 6), vel = []; for (var i = 0; i < N; i++) { var r = 6.4 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a), y = Math.random() * 6.5; p.set([x, y, z, x, y - .34, z], i * 6); vel.push(6 + Math.random() * 5); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); var ch = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#bfe2f5', transparent: true, opacity: .5 })); A.c.add(ch);
    var ar = new T.Group(), md = new T.MeshStandardMaterial({ color: '#8a5a2c', roughness: .8 }), cx = new T.Mesh(new T.BoxGeometry(.9, .26, .28), md); cx.castShadow = true; ar.add(cx); ar.position.set(.6, 1, 2.6); A.c.add(ar);
    A.rot('janelas do céu', [0, 6.7, 0]); A.rot('fontes do abismo', [-4.4, -2.4, 2.8]); var la = A.rot('a arca', [.6, 1.6, 2.6]);
    A.fr.push(function (dt, t) { var h = dia <= 40 ? 2.5 * Math.pow(dia / 40, .8) : 2.5, y = h; O.nivel(y); ch.visible = dia > 0 && dia < 41; O.sol.intensity = dia > 0 ? .55 : 2.6; O.s.visible = O.l.visible = O.est.visible = !(dia > 0 && dia < 41); O.cima.forEach(function (m, i) { m.material.opacity = [.3, .26, .22][i] * (1 - .8 * Math.min(1, dia / 40)); });
      var ay = Math.max(.42, y + .06); ar.position.y = ay + (y > .4 ? Math.sin(t * 1.4) * .05 : 0); ar.rotation.z = y > .4 ? Math.sin(t * 1.1) * .05 : 0; la.p.y = ay + .55;
      if (ch.visible) { for (var i = 0; i < N; i++) { var k = i * 6, d = vel[i] * dt; p[k + 1] -= d; p[k + 4] -= d; if (p[k + 4] < y) { var top = Math.sqrt(Math.max(0, 48 - p[k] * p[k] - p[k + 2] * p[k + 2])); p[k + 1] = top; p[k + 4] = top - .34; } } g.attributes.position.needsUpdate = true; } });
  });
  var ra = H('input', { type: 'range', min: 0, max: 150, value: 0, 'aria-label': 'Dia do dilúvio' }, b), bt = H('div', { 'class': 'bt' }, b), pl = H('button', { type: 'button', h: 'Fazer chover' }, bt), n = nota(b, '');
  function txt() { n(dia === 0 ? '<b>Antes.</b> As águas estão onde Deus as pôs nos dias dois e três. Noé espera sete dias (' + R('7:4') + ').' : dia <= 40 ? '<b>Dia ' + dia + '.</b> Rompem-se as fontes do abismo e abrem-se as janelas dos céus (' + R('7:11') + '). A água sobe dos dois lados.' : dia < 150 ? '<b>Dia ' + dia + '.</b> A chuva parou; as águas prevalecem (' + R('7:24') + '). É quase o segundo versículo da Bíblia.' : '<b>Dia 150.</b> E lembrou-se Deus de Noé (' + R('8:1') + ').'); }
  ra.addEventListener('input', function () { dia = +ra.value; txt(); });
  pl.addEventListener('click', function () { if (tim) { clearInterval(tim); tim = 0; pl.textContent = 'Fazer chover'; return; } if (dia >= 150) dia = 0; pl.textContent = 'Parar'; tim = setInterval(function () { dia++; ra.value = dia; txt(); if (dia >= 150) { clearInterval(tim); tim = 0; pl.textContent = 'Recomeçar'; } }, 110); });
  txt(); return function () { clearInterval(tim); lim(); };
};
F.arca = function (el) {
  var b = base(el, 'Três barcos para o mesmo dilúvio', 'Todos na mesma escala. A pessoa ao lado tem 1,70 m. Arraste para girar.', 1), go = null;
  function tab(T, a, c2, nx, ny) { var k = document.createElement('canvas'); k.width = 1024; k.height = 256; var x = k.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 1024, 256); for (var i = 0; i < 16; i++) { var y = i * 16; x.fillStyle = 'rgba(' + (i % 3 ? '0,0,0' : '255,220,170') + ',' + (.05 + Math.random() * .1) + ')'; x.fillRect(0, y, 1024, 16); x.fillStyle = c2; x.fillRect(0, y, 1024, 1.6); var o = Math.random() * 200; for (var q = o; q < 1024; q += 190 + Math.random() * 60) x.fillRect(q, y, 1.6, 16); } for (i = 0; i < 700; i++) { x.fillStyle = 'rgba(20,10,0,' + Math.random() * .12 + ')'; x.fillRect(Math.random() * 1024, Math.random() * 256, 30 + Math.random() * 90, 1); } var t = new T.CanvasTexture(k); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(nx, ny); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  var lim = palco(b, { t: .62, f: 1.2, d: 225, y: 6, fov: 30 }, function (A) {
    var T = A.T, c = A.c, M = function (p) { return new T.MeshStandardMaterial(Object.assign({ roughness: .85 }, p)); };
    c.add(new T.HemisphereLight('#c9d8ff', '#3a2a22', 1)); var s = new T.DirectionalLight('#ffd9a6', 3); s.position.set(120, 130, 110); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); var k = s.shadow.camera; k.left = k.bottom = -190; k.right = k.top = 190; k.far = 600; c.add(s);
    var ch = new T.Mesh(new T.CircleGeometry(900, 64), M({ color: '#5b3f42', roughness: 1 })); ch.rotation.x = -Math.PI / 2; ch.receiveShadow = true; c.add(ch); c.fog = new T.Fog('#24131b', 330, 760);
    var gr = new T.GridHelper(400, 40, '#8b6a6c', '#6d4d50'); gr.position.y = .05; gr.material.transparent = true; gr.material.opacity = .35; c.add(gr);
    /* arca 135 x 22 x 13 */
    var arca = new T.Group(), L = 135, W = 22.5, Al = 13.5, wd = tab(T, '#7d5230', '#2a170b', 3, 1), wi = M({ color: '#b98a55' }), add = function (g, w, h, d, x, y, z, m) { var q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; }, cas = M({ map: wd });
    add(arca, L, Al, .5, 0, Al / 2, -W / 2, cas); add(arca, .5, Al, W, -L / 2, Al / 2, 0, cas); add(arca, .5, Al, W, L / 2, Al / 2, 0, cas); add(arca, L, .5, W, 0, .25, 0, wi); [4.5, 9].forEach(function (y) { add(arca, L - 1, .35, W - 1, 0, y, 0, wi); });
    for (var i = -7; i <= 7; i++) for (var d = 0; d < 3; d++) add(arca, .3, 4, W - 1, i * 8.8 + (d % 2) * 2, d * 4.5 + 2.3, 0, wi);
    var fr = new T.Group(); add(fr, L, Al - 1, .5, 0, (Al - 1) / 2, W / 2, cas); add(fr, L + 1, .5, W + 1, 0, Al, 0, cas); add(fr, 5, 6.5, .3, -18, 3.4, W / 2 + .3, M({ color: '#1c0f08' })); arca.add(fr); c.add(arca);
    /* pessoa */
    var pe = new T.Group(), pm = M({ color: '#ffe0b8' }); var co = new T.Mesh(new T.CapsuleGeometry(.28, .9, 6, 14), pm); co.position.y = .75; var ca = new T.Mesh(new T.SphereGeometry(.17, 16, 12), pm); ca.position.y = 1.55; pe.add(co, ca); pe.position.set(-10, 0, W / 2 + 7); c.add(pe);
    /* cubo de Gilgamesh */
    var cb = new T.Group(); add(cb, 60, 60, 60, 0, 30, 0, M({ map: tab(T, '#8e6b45', '#30200f', 1.4, 3.4) })); for (i = 1; i < 7; i++) add(cb, 60.6, .7, 60.6, 0, i * 60 / 7, 0, M({ color: '#3b2716' })); cb.position.set(126, 0, -14); c.add(cb);
    /* barco redondo */
    var rd = new T.Group(), pr = []; for (i = 0; i <= 14; i++) { var q = i / 14; pr.push(new T.Vector2(27 + 7 * Math.sin(q * Math.PI / 2), q * 6)); } var ces = new T.Mesh(new T.LatheGeometry(pr, 90), M({ map: tab(T, '#5a4128', '#1d1208', 9, .7), side: T.DoubleSide })); ces.castShadow = ces.receiveShadow = true; rd.add(ces); var dk = new T.Mesh(new T.CircleGeometry(33, 72), M({ color: '#7a5c39' })); dk.rotation.x = -Math.PI / 2; dk.position.y = 5; dk.receiveShadow = true; rd.add(dk); rd.position.set(-128, 0, -8); c.add(rd);
    var l1 = A.rot('135 m', [0, 17, W / 2]), l2 = A.rot('1,70 m', [-10, 3.4, W / 2 + 7]), l3 = A.rot('cubo de 60 m', [126, 65, 16]), l4 = A.rot('cesto de 67 m', [-128, 10, 26]);
    go = function (m) { fr.visible = m !== 'corte'; cb.visible = l3.on = m === 'cubo'; rd.visible = l4.on = m === 'redondo'; l2.on = m !== 'cubo' && m !== 'redondo'; var u = { arca: [0, 200, 6, .62, 1.24], corte: [0, 185, 5, .28, 1.08], cubo: [48, 330, 22, .42, 1.26], redondo: [-52, 310, 6, -.3, 1.08], perto: [-14, 46, 5, .45, 1.4] }[m]; A.alvo.x = u[0]; A.alvo.d = u[1]; A.alvo.y = u[2]; A.alvo.t = u[3]; A.alvo.f = u[4]; };
    go(vista);
  });
  var vista = 'arca', bt = H('div', { 'class': 'bt' }, b), n = nota(b, '');
  [['A arca', 'arca', 'Trezentos côvados por cinquenta por trinta (' + R('6:15') + '): cerca de 135 × 22 × 13 metros. Uma caixa, sem proa, leme ou vela.'], ['Por dentro', 'corte', 'Três andares e “ninhos” (' + R('6:14') + ', ' + R('6:16') + '). O tamanho e o número dos compartimentos são ilustrativos: o texto não os dá.'], ['Ao lado de uma pessoa', 'perto', 'A porta fica no lado (' + R('6:16') + '). Quem a fechou foi Deus (' + R('7:16') + ').'], ['O cubo de Gilgamesh', 'cubo', 'Na tabuinha XI, dez varas de cada lado e sete andares: um cubo de cerca de 60 metros. A forma é a de um zigurate, não a de um barco.'], ['O cesto babilônico', 'redondo', 'Na tabuinha publicada por Irving Finkel em 2014, um barco redondo de corda e betume, com 3.600 m² de base.']].forEach(function (x, i) { var k = H('button', { type: 'button', h: x[0] }, bt), f = function () { [].forEach.call(bt.children, function (y) { y.classList.toggle('on', y === k); }); n(x[2]); vista = x[1]; if (go) go(x[1]); }; k.addEventListener('click', f); if (!i) f(); });
  return lim;
};
})();
