/*
 * VK — kit comum das visualizações (3D, SVG, mapas).
 *
 * Cada arquivo site/src/visuals/chNN.js chama:
 *   VK.register(N, { id, title, caption, kind, render(el, ctx) { ...; return cleanupFn; } })
 *
 * ctx.goToVerse(cap, vers) leva o leitor ao versículo no texto.
 * Nada aqui depende de rede: three.js vem embutido como global THREE.
 */
(function () {
  'use strict';
  var registry = {};
  var VK = {
    lib: {},
    register: function (chapter, def) {
      if (!def || typeof def.render !== 'function') throw new Error('VK.register: render ausente');
      (registry[chapter] = registry[chapter] || []).push(def);
    },
    list: function (chapter) { return registry[chapter] || []; },
    covers: {},
    cover: function (chapter, fn) { VK.covers[chapter] = fn; }
  };

  /* ---------- paleta ---------- */
  VK.colors = {
    ink: '#2a2420', muted: '#6b5f52', paper: '#f6f1e7', card: '#fffaf0',
    gold: '#b07d2b', indigo: '#2c3e66', terracotta: '#a4502f', olive: '#6b7a3a',
    water: '#3f7fa8', deepWater: '#1f4f73', sky: '#9cc3dc', earth: '#b89a6a', stone: '#8c8273',
    japheth: '#3b6ea5', ham: '#b5652f', shem: '#5f8a3a',
    rainbow: ['#d64545', '#e8873a', '#e8c93a', '#5aa84a', '#3a7fc4', '#4b4fa8', '#7a4aa8']
  };
  VK.theme = function () {
    var t = document.documentElement.getAttribute('data-tema') || document.documentElement.getAttribute('data-theme') || 'claro';
    var dark = t === 'escuro';
    return {
      name: t, dark: dark,
      ink: dark ? '#e9e3d6' : (t === 'sepia' ? '#3b2f22' : '#2a2420'),
      muted: dark ? '#a69c8c' : '#6b5f52',
      bg: dark ? '#1b1e24' : (t === 'sepia' ? '#efe3c8' : '#fbf7ef'),
      card: dark ? '#23272f' : (t === 'sepia' ? '#f5ead2' : '#fffaf0'),
      line: dark ? 'rgba(233,227,214,.18)' : 'rgba(42,36,32,.16)'
    };
  };

  /* ---------- DOM helpers ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  VK.svgEl = function (tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  };
  VK.html = function (tag, attrs, parent) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'style' && typeof attrs[k] === 'object') Object.assign(e.style, attrs[k]);
      else if (k.slice(0, 2) === 'on' && typeof attrs[k] === 'function') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  };
  /* Cria um <svg> responsivo dentro de el. */
  VK.svg = function (el, w, h, opts) {
    opts = opts || {};
    var s = VK.svgEl('svg', {
      viewBox: '0 0 ' + w + ' ' + h, width: '100%', role: 'img',
      'aria-label': opts.label || '', class: 'vk-svg',
      preserveAspectRatio: opts.preserve || 'xMidYMid meet'
    }, el);
    s.style.display = 'block';
    s.style.maxHeight = opts.maxHeight || '72vh';
    return s;
  };

  /* Barra de controles: [{type:'button'|'toggle'|'range'|'select', label, ...}] */
  VK.controls = function (el, items) {
    var bar = VK.html('div', { class: 'vk-controls' }, el);
    var api = {};
    items.forEach(function (it) {
      if (it.type === 'button') {
        var b = VK.html('button', { class: 'vk-btn', text: it.label, type: 'button' }, bar);
        b.addEventListener('click', function () { it.onClick && it.onClick(b); });
        api[it.id || it.label] = b;
      } else if (it.type === 'toggle') {
        var t = VK.html('button', { class: 'vk-btn vk-toggle' + (it.value ? ' on' : ''), text: it.label, type: 'button', 'aria-pressed': it.value ? 'true' : 'false' }, bar);
        t.addEventListener('click', function () {
          var on = !t.classList.contains('on');
          t.classList.toggle('on', on); t.setAttribute('aria-pressed', on);
          it.onChange && it.onChange(on);
        });
        api[it.id || it.label] = t;
      } else if (it.type === 'range') {
        var wrap = VK.html('label', { class: 'vk-range' }, bar);
        VK.html('span', { text: it.label }, wrap);
        var r = VK.html('input', { type: 'range', min: it.min, max: it.max, step: it.step || 1, value: it.value }, wrap);
        var out = VK.html('output', { text: it.format ? it.format(+it.value) : it.value }, wrap);
        r.addEventListener('input', function () {
          out.textContent = it.format ? it.format(+r.value) : r.value;
          it.onInput && it.onInput(+r.value);
        });
        api[it.id || it.label] = r;
      } else if (it.type === 'select') {
        var sw = VK.html('label', { class: 'vk-range' }, bar);
        VK.html('span', { text: it.label }, sw);
        var sel = VK.html('select', {}, sw);
        it.options.forEach(function (o) { VK.html('option', { value: o.value, text: o.label }, sel); });
        sel.value = it.value;
        sel.addEventListener('change', function () { it.onChange && it.onChange(sel.value); });
        api[it.id || it.label] = sel;
      }
    });
    return api;
  };

  /* Caixa de informação abaixo da visualização (texto que muda com cliques). */
  VK.infoBox = function (el, initialHtml) {
    var box = VK.html('div', { class: 'vk-info', html: initialHtml || '' }, el);
    return { el: box, set: function (h) { box.innerHTML = h; } };
  };

  /* Tooltip posicionado dentro de el (que deve ter position:relative). */
  VK.tooltip = function (el) {
    el.style.position = el.style.position || 'relative';
    var tip = VK.html('div', { class: 'vk-tip' }, el);
    tip.style.display = 'none';
    return {
      show: function (html, clientX, clientY) {
        var r = el.getBoundingClientRect();
        tip.innerHTML = html; tip.style.display = 'block';
        var x = clientX - r.left + 12, y = clientY - r.top + 12;
        var tw = tip.offsetWidth, th = tip.offsetHeight;
        if (x + tw > r.width) x = Math.max(4, clientX - r.left - tw - 12);
        if (y + th > r.height) y = Math.max(4, clientY - r.top - th - 12);
        tip.style.left = x + 'px'; tip.style.top = y + 'px';
      },
      hide: function () { tip.style.display = 'none'; }
    };
  };

  /* ---------- Mapa-base (Natural Earth) ---------- */
  /* Desenha terra, lagos e rios num <g>; devolve {g, project(lon,lat)->[x,y]}.
     view = [lonMin, latMin, lonMax, latMax] ajusta o viewBox do svg. */
  VK.basemap = function (svg, view, opts) {
    opts = opts || {};
    var B = window.BASEMAP, th = VK.theme();
    var g = VK.svgEl('g', { class: 'vk-basemap' }, svg);
    var sea = th.dark ? '#1d3346' : '#cfe2ee', land = th.dark ? '#3a352c' : '#efe6d2', shore = th.dark ? '#6e6553' : '#b9a986';
    VK.svgEl('rect', { x: -2000, y: -2000, width: 6000, height: 6000, fill: sea }, g);
    VK.svgEl('path', { d: B.land, fill: land, stroke: shore, 'stroke-width': 0.6, 'fill-rule': 'evenodd' }, g);
    B.lakes.forEach(function (l) { VK.svgEl('path', { d: l.d, fill: sea, stroke: shore, 'stroke-width': 0.4 }, g); });
    if (opts.rivers !== false) B.rivers.forEach(function (r) {
      VK.svgEl('path', { d: r.d, fill: 'none', stroke: th.dark ? '#4d8fbf' : '#5a9cc6', 'stroke-width': opts.riverWidth || 1.3, 'stroke-linejoin': 'round', 'data-river': r.name }, g);
    });
    if (view) {
      var a = B.project(view[0], view[3]), b = B.project(view[2], view[1]);
      svg.setAttribute('viewBox', [a[0], a[1], b[0] - a[0], b[1] - a[1]].map(function (n) { return n.toFixed(1); }).join(' '));
    }
    return { g: g, project: B.project };
  };

  /* ---------- three.js ---------- */
  /*
   * VK.three(el, opts) cria cena com câmera orbital própria (arrastar = girar,
   * roda/pinça = zoom), rótulos HTML e pausa automática fora da tela.
   * opts: {height, fov, distance, minDistance, maxDistance, target:[x,y,z],
   *        theta, phi, autoRotate, background}
   * Retorna {THREE, scene, camera, renderer, onFrame(fn), label(text, [x,y,z], cls),
   *          setLabels(bool), setView(theta, phi, distance), dispose()}
   */
  VK.three = function (el, opts) {
    opts = opts || {};
    var T = window.THREE;
    var wrap = VK.html('div', { class: 'vk-3d' }, el);
    wrap.style.height = (opts.height || 420) + 'px';
    var th = VK.theme();
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    wrap.appendChild(renderer.domElement);
    var scene = new T.Scene();
    if (opts.background !== null) scene.background = new T.Color(opts.background || (th.dark ? '#14171c' : '#eef3f6'));
    var camera = new T.PerspectiveCamera(opts.fov || 45, 1, 0.1, opts.far || 5000);
    var target = new T.Vector3().fromArray(opts.target || [0, 0, 0]);
    var sph = { theta: opts.theta != null ? opts.theta : 0.8, phi: opts.phi != null ? opts.phi : 1.1, r: opts.distance || 20 };
    var minR = opts.minDistance || sph.r * 0.3, maxR = opts.maxDistance || sph.r * 3;
    var autoRotate = !!opts.autoRotate;
    function place() {
      sph.phi = Math.max(0.05, Math.min(Math.PI - 0.05, sph.phi));
      sph.r = Math.max(minR, Math.min(maxR, sph.r));
      camera.position.set(
        target.x + sph.r * Math.sin(sph.phi) * Math.sin(sph.theta),
        target.y + sph.r * Math.cos(sph.phi),
        target.z + sph.r * Math.sin(sph.phi) * Math.cos(sph.theta));
      camera.lookAt(target);
    }
    place();

    /* interação */
    var dom = renderer.domElement, pointers = {}, lastPinch = 0;
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', function (e) { pointers[e.pointerId] = { x: e.clientX, y: e.clientY }; dom.setPointerCapture(e.pointerId); autoRotate = false; });
    dom.addEventListener('pointermove', function (e) {
      var p = pointers[e.pointerId]; if (!p) return;
      var ids = Object.keys(pointers);
      if (ids.length === 1) {
        sph.theta -= (e.clientX - p.x) * 0.008;
        sph.phi -= (e.clientY - p.y) * 0.008;
      }
      p.x = e.clientX; p.y = e.clientY;
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastPinch) sph.r *= lastPinch / d;
        lastPinch = d;
      }
      place();
    });
    function up(e) { delete pointers[e.pointerId]; lastPinch = 0; }
    dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up);
    dom.addEventListener('wheel', function (e) { e.preventDefault(); sph.r *= e.deltaY > 0 ? 1.1 : 0.9; place(); autoRotate = false; }, { passive: false });

    /* rótulos */
    var labelLayer = VK.html('div', { class: 'vk-labels' }, wrap);
    var labels = [], labelsOn = true;
    function label(text, pos, cls) {
      var d = VK.html('div', { class: 'vk-label ' + (cls || ''), text: text }, labelLayer);
      var o = { el: d, pos: new T.Vector3().fromArray(pos), visible: true };
      labels.push(o);
      return o;
    }
    var v = new T.Vector3();
    function updateLabels(w, h) {
      labels.forEach(function (l) {
        if (!labelsOn || !l.visible) { l.el.style.display = 'none'; return; }
        v.copy(l.pos).project(camera);
        if (v.z > 1) { l.el.style.display = 'none'; return; }
        l.el.style.display = 'block';
        l.el.style.transform = 'translate(-50%,-50%) translate(' + ((v.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - v.y) / 2 * h).toFixed(1) + 'px)';
      });
    }

    /* laço */
    var frameFns = [], running = true, visible = true, raf = 0, clock = new T.Clock();
    function size() {
      var w = wrap.clientWidth || 600, h = wrap.clientHeight || 400;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix();
      return [w, h];
    }
    var dims = size();
    var ro = new ResizeObserver(function () { dims = size(); });
    ro.observe(wrap);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && running && !raf) loop(); });
    io.observe(wrap);
    function loop() {
      raf = 0;
      if (!running || !visible) return;
      var dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
      if (autoRotate) { sph.theta += dt * 0.15; place(); }
      frameFns.forEach(function (f) { f(dt, t); });
      renderer.render(scene, camera);
      updateLabels(dims[0], dims[1]);
      raf = requestAnimationFrame(loop);
    }
    loop();

    var hint = VK.html('div', { class: 'vk-hint', text: 'Arraste para girar · role ou use dois dedos para aproximar' }, wrap);
    setTimeout(function () { hint.classList.add('fade'); }, 3500);

    return {
      THREE: T, scene: scene, camera: camera, renderer: renderer, wrap: wrap,
      onFrame: function (f) { frameFns.push(f); },
      label: label,
      setLabels: function (on) { labelsOn = on; },
      setView: function (theta, phi, r) { if (theta != null) sph.theta = theta; if (phi != null) sph.phi = phi; if (r != null) sph.r = r; place(); },
      setTarget: function (x, y, z) { target.set(x, y, z); place(); },
      setAutoRotate: function (on) { autoRotate = on; },
      dispose: function () {
        running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
        });
        renderer.dispose();
        if (renderer.forceContextLoss) renderer.forceContextLoss();
        wrap.remove();
      }
    };
  };

  /* Textura de texto (para placas dentro da cena 3D). */
  VK.textSprite = function (text, opts) {
    opts = opts || {};
    var T = window.THREE, c = document.createElement('canvas'), x = c.getContext('2d');
    var fs = opts.fontSize || 48;
    x.font = (opts.weight || '600') + ' ' + fs + 'px Georgia, serif';
    var w = Math.ceil(x.measureText(text).width) + 24;
    c.width = w; c.height = fs + 24;
    x.font = (opts.weight || '600') + ' ' + fs + 'px Georgia, serif';
    if (opts.bg) { x.fillStyle = opts.bg; x.fillRect(0, 0, c.width, c.height); }
    x.fillStyle = opts.color || '#2a2420'; x.textBaseline = 'middle';
    x.fillText(text, 12, c.height / 2);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    var s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    var h = opts.height || 1;
    s.scale.set(h * c.width / c.height, h, 1);
    return s;
  };

  window.VK = VK;
})();
