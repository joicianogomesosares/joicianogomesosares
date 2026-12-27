/* Motor 3D: UM só contexto WebGL para a página inteira. Cada cena tem um canvas 2D que recebe a cópia do quadro.
   Só desenha o que está na tela, para com a aba oculta, baixa a resolução sozinho em aparelho lento. */
window.CENA = (function () {
'use strict';
var T = null, R = null, GLW = 0, GLH = 0, vistas = [], raf = 0, ant = 0, pedido = null, morto = false, toque = 0;
var mq = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)'), pausado = false, calmo = !!(mq && mq.matches);
function acerta() { calmo = pausado || !!(mq && mq.matches); vistas.forEach(function (v) { v.suja = true; }); liga(); } if (mq && mq.addEventListener) mq.addEventListener('change', acerta);
var nav = navigator, fraco = (nav.deviceMemory && nav.deviceMemory <= 3) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 3) || (nav.connection && nav.connection.saveData), cel = innerWidth < 720;
['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, function () { toque = performance.now(); }, { passive: true }); });
function carrega() { return pedido || (pedido = new Promise(function (ok, no) { if (window.THREE) return ok(window.THREE); if (window.TRAZ) return TRAZ('three.min.js').then(function () { ok(window.THREE); }, function (e) { pedido = null; no(e); }); var s = document.createElement('script'); s.src = ARQ('three.min.js'); s.onload = function () { ok(window.THREE); }; s.onerror = function (e) { pedido = null; s.remove(); no(e); }; document.head.appendChild(s); }).then(function (t) {
  T = t; R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' }); R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = !fraco; R.shadowMap.autoUpdate = false; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.localClippingEnabled = true; R.setScissorTest(true); R.autoClear = true;
  R.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); morto = true; vistas.forEach(function (v) { v.host.classList.add('semgl'); }); }); R.domElement.addEventListener('webglcontextrestored', function () { morto = false; vistas.forEach(function (v) { v.host.classList.remove('semgl'); v.suja = true; }); liga(); });
  return T; })); }
function cabe(w, h) { if (w <= GLW && h <= GLH) return; GLW = Math.max(w, GLW); GLH = Math.max(h, GLH); R.setSize(GLW, GLH, false); }
function liga() { if (!raf && !morto) { ant = performance.now(); raf = requestAnimationFrame(quadro); } }
function quadro(t) {
  raf = 0; if (morto || document.hidden) return; ant = t; var viva = false, perto = null, md = 1e9;
  /* só a cena mais perto do centro da tela se move; a atmosfera da capa conta como fundo */
  vistas.forEach(function (v) { if (!v.pronta || !v.vis) return; var b = v.host.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - innerHeight / 2); v.fora = b.bottom < 0 || b.top > innerHeight; if (!v.fora && !v.o.fundo && d < md) { md = d; perto = v; } });
  vistas.forEach(function (v) { if (!v.pronta || !v.vis) return; if (v.fora) { viva = viva || !calmo; return; } if (calmo ? !v.suja : (!v.o.fundo && v !== perto && !v.suja)) return;
    var qps = v.o.qps || 62; if (v.o.fundo && t - toque > 20000) qps = 15; if (v.ult && t - v.ult < 1000 / qps - 3) { viva = true; return; } var dt = v.ult ? Math.min(.05, (t - v.ult) / 1000) : .016, br = v.ult ? t - v.ult : 0; v.ult = t; var t0 = performance.now(); desenha(v, dt, t / 1000); v.suja = calmo ? v.mexendo() : false; if (!calmo || v.suja) viva = true;
    if (br && br < 400 && !v.o.fundo) { v.am.push(br); if (v.am.length >= 30) { var m = v.am.sort(function (a, b) { return a - b; })[15]; v.am = []; if (m > 45 && v.q > .5) { v.q = Math.max(.5, v.q - .2); v.med = 1; } else if (m < 24 && v.q < 1 && ++v.boa > 6) { v.boa = 0; v.q = Math.min(1, v.q + .1); v.med = 1; } } } });
  if (viva) raf = requestAnimationFrame(quadro);
}
function desenha(v, dt, t) {
  if (v.med) mede(v); var w = v.pw, h = v.ph; if (!w || !h) return; cabe(w, h);
  v.passo(dt, t); R.toneMappingExposure = v.o.exposicao || 1; R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setClearColor(0, 0); R.shadowMap.needsUpdate = v.o.sombra !== false && (v.sq = (v.sq || 0) + 1) % (v.o.sombra || 1) === 0 || v.sq < 3; R.render(v.c, v.cam);
  v.cx.clearRect(0, 0, w, h); v.cx.drawImage(R.domElement, 0, GLH - h, w, h, 0, 0, w, h);
}
function mede(v) { v.med = 0; var W = v.host.clientWidth, H = v.host.clientHeight, d = Math.min(devicePixelRatio || 1, v.o.dpr || (cel ? 1.5 : 2)) * v.q; if (fraco) d = Math.min(d, 1); if (W * H * d * d > 1.3e6) d = Math.sqrt(1.3e6 / (W * H)); v.W = W; v.H = H; v.pw = Math.max(2, Math.round(W * d)); v.ph = Math.max(2, Math.round(H * d)); v.cv.width = v.pw; v.cv.height = v.ph; if (v.cam.isPerspectiveCamera) { v.cam.aspect = W / Math.max(1, H); v.cam.updateProjectionMatrix(); } v.host._dpr = v.pw / Math.max(1, W); (v.redins || []).forEach(function (f) { f(W, H); }); }
/* o: {fov, t, f, d, y, x, monta(api), dpr, gira:true|false, exposicao, plano:true (shader de tela cheia)} */
function vista(host, o) {
  var v = { host: host, o: o, pronta: false, vis: false, suja: true, med: 1, q: 1, am: [], boa: 0 }, cv = v.cv = document.createElement('canvas'), fim = false, labs = [], fr = [], alvos = [], px = null, andou = 0;
  v.cx = cv.getContext('2d'); host.appendChild(cv);
  var a = { t: o.t || 0, f: o.f || 1.3, d: o.d || 10, y: o.y || 0, x: o.x || 0 }, alvo = Object.assign({}, a), pt = { x: 0, y: 0, sx: 0, sy: 0, on: false };
  v.mexendo = function () { for (var k in a) if (Math.abs(a[k] - alvo[k]) > .002) return true; return false; };
  var acorda = function () { v.suja = true; liga(); };
  var io = new IntersectionObserver(function (e) { v.vis = e[e.length - 1].isIntersecting; if (v.vis) { if (!v.pronta && !v.indo) { v.indo = 1; carrega().then(monta).catch(function (e) { console.error(e); host.classList.add('semgl'); v.indo = 0; if (o.falha) o.falha(); }); } acorda(); } }, { rootMargin: '220px' });
  io.observe(host); var ro = new ResizeObserver(function () { v.med = 1; acorda(); }); ro.observe(host);
  function monta() {
    if (fim) return; v.c = new T.Scene(); v.cam = o.plano ? new T.OrthographicCamera(-1, 1, 1, -1, 0, 2) : new T.PerspectiveCamera(o.fov || 34, 1, .1, 4000);
    var p3 = new T.Vector3(), ray = new T.Raycaster(), nd = new T.Vector2();
    var api = { T: T, c: v.c, cam: v.cam, alvo: alvo, a: a, fr: fr, pt: pt, host: host, get calmo() { return calmo; }, acorda: acorda,
      rot: function (t, p, cl) { var s = document.createElement('span'); s.innerHTML = t; if (cl) s.className = cl; host.appendChild(s); var l = { e: s, p: new T.Vector3(p[0], p[1], p[2]), on: true }; labs.push(l); return l; },
      clica: function (m, f, nome) { alvos.push([m, f]); }, redim: function (f) { (v.redins = v.redins || []).push(f); } };
    v.passo = function (dt, t) {
      var k = calmo ? 1 : Math.min(1, dt * 5.5); for (var i in a) a[i] += (alvo[i] - a[i]) * k; pt.sx += (pt.x - pt.sx) * Math.min(1, dt * 4); pt.sy += (pt.y - pt.sy) * Math.min(1, dt * 4);
      if (!o.plano) { var est = Math.max(1, (o.asp || 1.15) / v.cam.aspect) * a.d; v.cam.position.set(a.x + est * Math.sin(a.f) * Math.sin(a.t), a.y + est * Math.cos(a.f), est * Math.sin(a.f) * Math.cos(a.t)); v.cam.lookAt(a.x, a.y, 0); v.cam.updateMatrixWorld(); }
      for (i = 0; i < fr.length; i++) fr[i](calmo ? 0 : dt, calmo ? 2 : t);
      for (i = 0; i < labs.length; i++) { var l = labs[i]; p3.copy(l.p).project(v.cam); var x = (p3.x + 1) / 2 * v.W, y = (1 - p3.y) / 2 * v.H, m = l.e.offsetWidth / 2 + 6; l.e.style.visibility = l.on && p3.z < 1 ? 'visible' : 'hidden'; x = Math.max(m, Math.min(v.W - m, x)); l.e.style.transform = 'translate(' + (x - m + 6).toFixed(1) + 'px,' + (y - 9).toFixed(1) + 'px)'; } };
    v.pega = function (e) { var r = host.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(nd, v.cam); for (var i = 0, b = null, bd = 1e9; i < alvos.length; i++) { var h = ray.intersectObject(alvos[i][0], true); if (h.length && h[0].distance < bd) { bd = h[0].distance; b = alvos[i]; } } return b; };
    o.monta(api); v.med = 1; v.pronta = true; host.classList.add('viva'); acorda();
  }
  var dn = function (e) { px = [e.clientX, e.clientY]; andou = 0; }, mv = function (e) {
    var r = host.getBoundingClientRect(); pt.x = (e.clientX - r.left) / r.width * 2 - 1; pt.y = 1 - (e.clientY - r.top) / r.height * 2; pt.on = true; if (calmo && !px) return; acorda();
    if (!px || o.gira === false) { if (!px && alvos.length && v.pronta && e.pointerType === 'mouse' && host.contains(e.target)) host.style.cursor = v.pega(e) ? 'pointer' : ''; return; }
    var dx = e.clientX - px[0], dy = e.clientY - px[1]; andou += Math.abs(dx) + Math.abs(dy); alvo.t -= dx * .006; if (e.pointerType === 'mouse') alvo.f = Math.max(o.fmin || .25, Math.min(o.fmax || 1.52, alvo.f - dy * .005)); px = [e.clientX, e.clientY]; },
    up = function (e) { if (px && andou < 8 && v.pronta && alvos.length && host.contains(e.target)) { var b = v.pega(e); if (b) b[1](); } px = null; };
  host.addEventListener('pointerdown', dn); addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  vistas.push(v);
  v.fim = function () { fim = true; io.disconnect(); ro.disconnect(); host.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); cv.width = cv.height = 0; cv.remove(); var i = vistas.indexOf(v); if (i >= 0) vistas.splice(i, 1);
    if (v.c) v.c.traverse(function (m) { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach(function (x) { for (var k in x) if (x[k] && x[k].isTexture) x[k].dispose(); x.dispose(); }); }); };
  v.alvo = alvo; v.acorda = acorda; return v;
}
document.addEventListener('visibilitychange', function () { if (!document.hidden) { vistas.forEach(function (v) { v.suja = true; }); liga(); } });

/* letras hebraicas em relevo; devolve um grupo com a palavra centrada, altura ~1 */
function palavra(txt, o) {
  o = o || {}; var g = new T.Group(), x = 0, L = window.LETRAS; g.userData.letras = [];
  [].slice.call(txt).forEach(function (ch) { var l = L[ch]; if (!l) { x -= 260; return; } x -= l[0]; var sp = new T.ShapePath();
    l[1].forEach(function (c) { if (c[0] === 'M') sp.moveTo(c[1], c[2]); else if (c[0] === 'L') sp.lineTo(c[1], c[2]); else if (c[0] === 'Q') sp.quadraticCurveTo(c[1], c[2], c[3], c[4]); else sp.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]); });
    var geo = new T.ExtrudeGeometry(sp.toShapes(false), { depth: o.fundo || 160, bevelEnabled: true, bevelThickness: o.chanfro || 14, bevelSize: (o.chanfro || 14) * .7, bevelSegments: 3, curveSegments: 8 }); geo.scale(.0015, .0015, .0015);
    var m = new T.Mesh(geo, o.material); m.position.x = x * .0015; m.castShadow = true; m.receiveShadow = true; g.add(m); g.userData.letras.push(m); });
  var w = -x * .0015; g.children.forEach(function (m) { m.position.x += w / 2; m.userData.x0 = m.position.x; }); g.userData.w = w; return g;
}
return { vista: vista, carrega: carrega, palavra: palavra, get calmo() { return calmo; }, pausa: function (x) { pausado = !!x; acerta(); }, fraco: fraco, n: function () { return vistas.length; } };
})();
