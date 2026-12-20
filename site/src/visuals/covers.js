(function () {
  'use strict';
  var C = VK.colors;

  function E(tag, attrs, parent) { return VK.svgEl(tag, attrs, parent); }

  function stopsOf(grad, stops) {
    stops.forEach(function (s) {
      E('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, grad);
    });
  }
  function lin(defs, id, stops) {
    var g = E('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    stopsOf(g, stops);
    return 'url(#' + id + ')';
  }
  function rad(defs, id, stops) {
    var g = E('radialGradient', { id: id, cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    stopsOf(g, stops);
    return 'url(#' + id + ')';
  }
  /* Linha de ondas: meia onda para cima e para baixo, repetida até w. */
  function wave(y, amp, per, w) {
    var d = 'M0 ' + y;
    for (var x = 0; x < w; x += per) {
      d += ' q ' + (per / 4) + ' ' + (-amp) + ' ' + (per / 2) + ' 0 q ' + (per / 4) + ' ' + amp + ' ' + (per / 2) + ' 0';
    }
    return d;
  }
  /* Ponto de uma curva quadrática em t. */
  function qpt(p0, p1, p2, t) {
    var u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  }
  function heb(svg, txt, x, y, size, fill, op) {
    return E('text', {
      x: x, y: y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'heb',
      'font-size': size, fill: fill, opacity: op == null ? 0.85 : op, text: txt
    }, svg);
  }
  /* Moldura comum: SVG 1200×420 com céu em gradiente, claro ou escuro. */
  function start(holder, n, label, sky) {
    var dk = VK.theme().dark;
    var svg = VK.svg(holder, 1200, 420, { label: label });
    svg.style.maxHeight = 'none';
    svg.style.borderRadius = '14px';
    var defs = E('defs', {}, svg);
    var id = 'cv' + n;
    var stops = sky || (dk
      ? [[0, '#141a27'], [0.6, '#22304b'], [1, '#3a3350']]
      : [[0, '#fbf5e6'], [0.6, '#f0e2c2'], [1, '#e3c994']]);
    E('rect', { x: 0, y: 0, width: 1200, height: 420, fill: lin(defs, id + '-sky', stops) }, svg);
    return { svg: svg, defs: defs, id: id, dk: dk, ink: dk ? '#efe6d2' : '#3a2e22', card: dk ? '#23272f' : '#fffaf0' };
  }
  var WOOD = [[0, '#c58f57'], [1, '#8a5a30']];

  /* 1 — A luz separando-se das trevas sobre as águas */
  VK.cover(1, function (holder) {
    var s = start(holder, 1, 'Luz separando-se das trevas sobre as águas');
    var svg = s.svg, d = s.defs, id = s.id;
    E('rect', { x: 0, y: 0, width: 600, height: 420, fill: '#1c2640', opacity: s.dk ? 0.55 : 0.28 }, svg);
    E('circle', { cx: 600, cy: 150, r: 420, fill: rad(d, id + '-halo', [[0, '#fff3c8', 1], [0.3, '#f5d98e', 0.6], [1, '#f5d98e', 0]]) }, svg);
    E('rect', { x: 597, y: 0, width: 6, height: 300, fill: '#fff8df', opacity: 0.9 }, svg);
    E('circle', { cx: 600, cy: 150, r: 26, fill: '#fff8df' }, svg);
    E('rect', { x: 0, y: 300, width: 1200, height: 120, fill: lin(d, id + '-water', [[0, '#3f7fa8', 0.7], [1, '#1f4f73', 0.95]]) }, svg);
    [312, 344, 378].forEach(function (y, i) {
      E('path', { d: wave(y, 5 + i * 2, 60, 1200), fill: 'none', stroke: '#dff0fa', 'stroke-opacity': 0.35 - i * 0.05, 'stroke-width': 2 }, svg);
    });
    heb(svg, 'בְּרֵאשִׁית', 300, 110, 52, s.dk ? '#f3d58a' : '#8a5f1c', 0.95);
  });

  /* 2 — Um jardim com uma árvore e quatro rios */
  VK.cover(2, function (holder) {
    var s = start(holder, 2, 'Um jardim com uma árvore e quatro rios');
    var svg = s.svg, d = s.defs, id = s.id;
    E('path', { d: 'M0 300 Q 300 270 600 300 T 1200 300 L1200 420 L0 420 Z', fill: lin(d, id + '-gr', [[0, '#7d8f4a'], [1, '#4d5d2a']]) }, svg);
    var water = s.dk ? '#4d8fbf' : '#3f7fa8';
    ['M600 318 C 460 310 300 270 90 226', 'M600 318 C 470 340 300 360 120 404',
      'M600 318 C 740 310 900 270 1110 226', 'M600 318 C 730 340 900 360 1080 404'].forEach(function (p) {
      E('path', { d: p, fill: 'none', stroke: water, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }, svg);
      E('path', { d: p, fill: 'none', stroke: '#bfe3f5', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.5 }, svg);
    });
    E('ellipse', { cx: 600, cy: 318, rx: 44, ry: 9, fill: water }, svg);
    function arvore(x, y, k) {
      E('path', { d: 'M' + (x - 8 * k) + ' ' + (y + 60 * k) + ' L' + (x - 4 * k) + ' ' + y + ' L' + (x + 4 * k) + ' ' + y + ' L' + (x + 8 * k) + ' ' + (y + 60 * k) + ' Z', fill: '#6b4a2b' }, svg);
      [[0, -40, 64], [-36, -14, 44], [36, -18, 46], [0, -84, 48]].forEach(function (c, i) {
        E('circle', { cx: x + c[0] * k, cy: y + c[1] * k, r: c[2] * k, fill: i % 2 ? '#7d8f4a' : '#6b7a3a' }, svg);
      });
    }
    arvore(250, 300, 0.6);
    arvore(950, 300, 0.6);
    arvore(600, 300, 1);
    [['#e2b24e', 540, 150], ['#e2b24e', 660, 176], ['#e2b24e', 600, 96], ['#f7f0d8', 500, 190], ['#f7f0d8', 706, 130]].forEach(function (f) {
      E('circle', { cx: f[1], cy: f[2], r: 6, fill: f[0], stroke: s.card, 'stroke-width': 1.5 }, svg);
    });
    for (var i = 0; i < 30; i++) {
      E('circle', { cx: 40 + i * 38, cy: 350 + (i % 3) * 22, r: 3, fill: ['#f3d9a4', '#e9a9a0', '#f7f0d8'][i % 3], opacity: 0.9 }, svg);
    }
    heb(svg, 'גַּן', 600, 60, 44, s.ink, 0.9);
  });

  /* 3 — A árvore com o fruto, a serpente discreta e a saída do jardim */
  VK.cover(3, function (holder) {
    var s = start(holder, 3, 'A árvore com o fruto, uma serpente discreta e a saída do jardim');
    var svg = s.svg, d = s.defs, id = s.id;
    E('path', { d: 'M0 300 Q 300 280 640 300 L 760 320 L 760 420 L0 420 Z', fill: lin(d, id + '-g', [[0, '#7d8f4a'], [1, '#44532a']]) }, svg);
    E('path', { d: 'M740 320 L1200 296 L1200 420 L740 420 Z', fill: lin(d, id + '-d', [[0, '#e2c592'], [1, '#b88e56']]) }, svg);
    E('path', { d: 'M412 300 L408 200 L432 200 L428 300 Z', fill: '#5b3f25' }, svg);
    [[420, 170, 70, '#4f6a35'], [380, 200, 44, '#4f6a35'], [462, 196, 46, '#4f6a35'], [420, 130, 50, '#5d7a3e'], [400, 150, 24, '#7f9a58']].forEach(function (c) {
      E('circle', { cx: c[0], cy: c[1], r: c[2], fill: c[3] }, svg);
    });
    E('circle', { cx: 452, cy: 178, r: 24, fill: '#a4502f', opacity: 0.25 }, svg);
    E('circle', { cx: 452, cy: 178, r: 11, fill: '#a4502f' }, svg);
    /* serpente discreta enrolada no tronco */
    E('path', { d: 'M420 300 q -14 -12 0 -24 t 0 -24 t 0 -24 t 0 -24 t 0 -24', fill: 'none', stroke: '#2f3d20', 'stroke-opacity': 0.4, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    /* saída: pilares, verga e a espada de fogo */
    E('rect', { x: 800, y: 200, width: 12, height: 110, fill: '#8c7a5e' }, svg);
    E('rect', { x: 880, y: 200, width: 12, height: 110, fill: '#8c7a5e' }, svg);
    E('rect', { x: 796, y: 192, width: 100, height: 10, fill: '#8c7a5e', rx: 3 }, svg);
    E('rect', { x: 838, y: 120, width: 4, height: 80, fill: '#d9b56a' }, svg);
    E('rect', { x: 826, y: 200, width: 28, height: 5, fill: '#d9b56a' }, svg);
    E('polygon', { points: '840,80 830,122 850,122', fill: '#e8873a', opacity: 0.9 }, svg);
    E('polygon', { points: '840,100 834,128 846,128', fill: '#f5c05a' }, svg);
    E('path', { d: 'M840 330 Q 900 360 980 390 T 1180 420', fill: 'none', stroke: '#e9d4a8', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.85 }, svg);
  });

  /* 4 — Dois altares, um com fumaça subindo, e uma cidade ao fundo */
  VK.cover(4, function (holder) {
    var s = start(holder, 4, 'Dois altares, um com fumaça subindo e outro sem fumaça, e uma cidade ao fundo');
    var svg = s.svg, d = s.defs, id = s.id;
    var cidade = s.dk ? '#2b3347' : '#8f8677';
    [[760, 46, 200], [812, 40, 160], [858, 54, 210], [918, 36, 130], [960, 46, 180], [1012, 50, 144], [1068, 40, 210], [1112, 44, 154], [1162, 38, 170]].forEach(function (b) {
      E('rect', { x: b[0], y: 330 - b[2], width: b[1], height: b[2], fill: cidade, opacity: 0.8 }, svg);
    });
    E('path', { d: 'M0 330 Q 300 310 600 330 T 1200 330 L1200 420 L0 420 Z', fill: lin(d, id + '-gr', [[0, '#8c8273', 0.9], [1, '#5c5448', 0.95]]) }, svg);
    function altar(x) {
      E('rect', { x: x - 50, y: 270, width: 100, height: 60, fill: lin(d, id + '-st' + x, [[0, '#b9ad98'], [1, '#7f7564']]), rx: 4 }, svg);
      E('rect', { x: x - 62, y: 258, width: 124, height: 16, fill: '#9d9283', rx: 3 }, svg);
    }
    altar(300);
    altar(560);
    /* altar com fogo e fumaça */
    E('path', { d: 'M300 258 C 288 240 306 232 300 214 C 318 226 322 238 312 258 Z', fill: '#e8873a' }, svg);
    E('path', { d: 'M300 258 C 294 246 306 240 303 226 C 314 238 316 248 308 258 Z', fill: '#f5d06a' }, svg);
    [0, 1, 2].forEach(function (i) {
      E('path', {
        d: 'M' + (300 + i * 4) + ' 210 C ' + (290 - i * 10) + ' 170 ' + (320 + i * 8) + ' 140 ' + (302 + i * 6) + ' 96 S ' + (296 + i * 6) + ' 60 ' + (312 + i * 4) + ' 34',
        fill: 'none', stroke: s.ink, 'stroke-opacity': 0.35 - i * 0.08, 'stroke-width': 6 - i, 'stroke-linecap': 'round'
      }, svg);
    });
    heb(svg, 'הֶבֶל', 600, 80, 40, s.ink, 0.85);
  });

  /* 5 — Uma longa sequência de gerações */
  VK.cover(5, function (holder) {
    var s = start(holder, 5, 'Uma longa sequência de gerações, ligadas por um fio');
    var svg = s.svg, d = s.defs, id = s.id;
    E('path', { d: 'M0 352 Q 600 330 1200 352 L1200 420 L0 420 Z', fill: lin(d, id + '-gr', [[0, '#a89a7c', 0.9], [1, '#6e6251', 0.95]]) }, svg);
    var n = 10, pts = [], fig = s.dk ? '#e9dcc0' : '#3a2e22';
    for (var i = 0; i < n; i++) {
      var x = 90 + i * (1020 / (n - 1)), h = 140 + (i % 3) * 8;
      pts.push([x, 352 - h]);
      var g = E('g', { transform: 'translate(' + x + ' 352)', opacity: 0.4 + i * 0.065 }, svg);
      E('circle', { cx: 0, cy: -h + 14, r: 14, fill: fig }, g);
      E('rect', { x: -20, y: -h + 32, width: 40, height: h * 0.55 - 32, rx: 14, fill: fig }, g);
      E('rect', { x: -14, y: -h * 0.45, width: 12, height: h * 0.45, rx: 6, fill: fig }, g);
      E('rect', { x: 2, y: -h * 0.45, width: 12, height: h * 0.45, rx: 6, fill: fig }, g);
    }
    /* o fio que une as gerações: uma guirlanda entre cada cabeça */
    var fio = 'M' + pts[0][0] + ' ' + (pts[0][1] + 14);
    for (var j = 1; j < n; j++) {
      var mx = (pts[j - 1][0] + pts[j][0]) / 2;
      var top = Math.min(pts[j - 1][1], pts[j][1]) - 26;
      fio += ' Q ' + mx + ' ' + top + ' ' + pts[j][0] + ' ' + (pts[j][1] + 14);
    }
    E('path', { d: fio, fill: 'none', stroke: '#b07d2b', 'stroke-width': 2.5, 'stroke-opacity': 0.85 }, svg);
    heb(svg, 'תּוֹלְדוֹת', 600, 70, 44, s.dk ? '#f3d58a' : '#8a5f1c', 0.95);
  });

  /* 6 — A arca em construção */
  VK.cover(6, function (holder) {
    var s = start(holder, 6, 'A arca em construção, com andaimes ao redor');
    var svg = s.svg, d = s.defs, id = s.id;
    E('rect', { x: 0, y: 340, width: 1200, height: 80, fill: lin(d, id + '-gr', [[0, '#b8a57e'], [1, '#7d6d4f']]) }, svg);
    /* tábuas empilhadas */
    E('rect', { x: 150, y: 320, width: 120, height: 14, fill: '#a06d3c', rx: 2 }, svg);
    E('rect', { x: 160, y: 334, width: 110, height: 12, fill: '#8a5a30', rx: 2 }, svg);
    /* a arca */
    E('rect', { x: 330, y: 170, width: 540, height: 170, fill: lin(d, id + '-wood', WOOD), rx: 4 }, svg);
    for (var k = 1; k < 9; k++) {
      E('line', { x1: 330, x2: 870, y1: 170 + k * 18.9, y2: 170 + k * 18.9, stroke: '#5a3a1c', 'stroke-opacity': 0.35, 'stroke-width': 1.5 }, svg);
    }
    E('rect', { x: 330, y: 162, width: 540, height: 12, fill: '#a06d3c', rx: 3 }, svg);
    E('rect', { x: 560, y: 190, width: 80, height: 22, fill: '#3a2614', rx: 3 }, svg);
    /* andaimes */
    E('path', { d: 'M250 340 L250 110 M300 340 L300 110 M900 340 L900 110 M950 340 L950 110', stroke: '#6b5a44', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
    E('path', { d: 'M250 300 L300 240 M300 300 L250 240 M250 240 L300 180 M300 240 L250 180 M900 300 L950 240 M950 300 L900 240 M900 240 L950 180 M950 240 L900 180', stroke: '#6b5a44', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    E('rect', { x: 236, y: 150, width: 78, height: 8, fill: '#a06d3c', rx: 2 }, svg);
    E('rect', { x: 886, y: 150, width: 78, height: 8, fill: '#a06d3c', rx: 2 }, svg);
    heb(svg, 'תֵּבָה', 600, 100, 44, s.ink, 0.9);
  });

  /* 7 — A arca sobre as águas, sob a chuva */
  VK.cover(7, function (holder) {
    var s = start(holder, 7, 'A arca sobre as águas, sob a chuva', [[0, '#2a3550'], [1, '#6f7f98']]);
    var svg = s.svg, d = s.defs, id = s.id;
    E('ellipse', { cx: 300, cy: 70, rx: 260, ry: 46, fill: '#4a5873', opacity: 0.6 }, svg);
    E('ellipse', { cx: 900, cy: 60, rx: 320, ry: 50, fill: '#3d4a66', opacity: 0.6 }, svg);
    for (var i = 0; i < 70; i++) {
      var x = (i * 37.7) % 1200, y = (i * 53.3) % 340;
      E('line', { x1: x, y1: y, x2: x - 10, y2: y + 26, stroke: '#d6e8f6', 'stroke-opacity': 0.3, 'stroke-width': 1.2 }, svg);
    }
    E('rect', { x: 0, y: 300, width: 1200, height: 120, fill: lin(d, id + '-sea', [[0, '#2b5a7d'], [1, '#122c42']]) }, svg);
    E('rect', { x: 420, y: 206, width: 360, height: 110, fill: lin(d, id + '-wood', WOOD), rx: 3 }, svg);
    for (var k = 1; k < 6; k++) {
      E('line', { x1: 420, x2: 780, y1: 206 + k * 18, y2: 206 + k * 18, stroke: '#5a3a1c', 'stroke-opacity': 0.35, 'stroke-width': 1.5 }, svg);
    }
    E('rect', { x: 560, y: 222, width: 60, height: 18, fill: '#3a2614', rx: 3 }, svg);
    /* a parte submersa, sob a água */
    E('rect', { x: 420, y: 296, width: 360, height: 26, fill: '#2b5a7d', opacity: 0.55 }, svg);
    E('path', { d: wave(300, 5, 50, 1200), fill: 'none', stroke: '#d6e8f6', 'stroke-opacity': 0.4, 'stroke-width': 2 }, svg);
    E('path', { d: wave(338, 6, 70, 1200), fill: 'none', stroke: '#d6e8f6', 'stroke-opacity': 0.25, 'stroke-width': 2 }, svg);
    heb(svg, 'מַבּוּל', 600, 90, 46, '#e6f1fa', 0.9);
  });

  /* 8 — A pomba com o ramo de oliveira e os montes emergindo */
  VK.cover(8, function (holder) {
    var s = start(holder, 8, 'A pomba com o ramo de oliveira e os montes emergindo das águas');
    var svg = s.svg, d = s.defs, id = s.id;
    E('circle', { cx: 960, cy: 90, r: 60, fill: '#fff3c8', opacity: 0.5 }, svg);
    E('path', { d: 'M0 300 Q 150 230 300 300 Q 420 250 600 320 L600 420 L0 420Z', fill: lin(d, id + '-h1', [[0, '#9a8a58'], [1, '#6f6240']]), opacity: 0.9 }, svg);
    E('path', { d: 'M380 340 Q 620 270 860 340 Q 980 312 1200 350 L1200 420 L380 420Z', fill: '#5e6e35' }, svg);
    E('rect', { x: 0, y: 372, width: 1200, height: 48, fill: '#3f7fa8', opacity: 0.5 }, svg);
    E('path', { d: wave(384, 4, 60, 1200), fill: 'none', stroke: '#dff0fa', 'stroke-opacity': 0.35, 'stroke-width': 2 }, svg);
    /* a pomba */
    var bird = '#fffdf6', edge = s.dk ? '#cbd5df' : '#6b5f52';
    E('path', { d: 'M 630 128 Q 596 74 548 84 Q 592 106 612 126 Z', fill: bird, stroke: edge, 'stroke-width': 1.2 }, svg);
    E('polygon', { points: '604,128 574,142 602,140', fill: bird, stroke: edge, 'stroke-width': 1.2 }, svg);
    E('ellipse', { cx: 640, cy: 128, rx: 38, ry: 17, fill: bird, stroke: edge, 'stroke-width': 1.2 }, svg);
    E('circle', { cx: 674, cy: 116, r: 12, fill: bird, stroke: edge, 'stroke-width': 1.2 }, svg);
    E('polygon', { points: '684,114 696,118 684,121', fill: '#e0a040' }, svg);
    /* o ramo de oliveira no bico */
    E('path', { d: 'M 694 118 Q 712 104 734 98', stroke: '#6b7a3a', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, svg);
    E('ellipse', { cx: 712, cy: 106, rx: 12, ry: 5, fill: '#6b7a3a', transform: 'rotate(-30 712 106)' }, svg);
    E('ellipse', { cx: 728, cy: 100, rx: 11, ry: 4.5, fill: '#7f9046', transform: 'rotate(-50 728 100)' }, svg);
  });

  /* 9 — O arco-íris sobre uma vinha */
  VK.cover(9, function (holder) {
    var s = start(holder, 9, 'Um arco-íris sobre uma vinha');
    var svg = s.svg, d = s.defs, id = s.id;
    C.rainbow.forEach(function (col, i) {
      var r = 340 - i * 14;
      E('path', { d: 'M ' + (600 - r) + ' 400 A ' + r + ' ' + r + ' 0 0 1 ' + (600 + r) + ' 400', fill: 'none', stroke: col, 'stroke-width': 14, opacity: 0.8 }, svg);
    });
    E('path', { d: 'M0 300 Q 300 250 600 290 T 1200 280 L1200 420 L0 420 Z', fill: lin(d, id + '-gr', [[0, '#8c9a52'], [1, '#4f5e2c']]) }, svg);
    for (var k = 0; k < 4; k++) {
      var y = 320 + k * 26 + k * k * 2;
      E('line', { x1: 0, y1: y, x2: 1200, y2: y - 6, stroke: '#3f4f22', 'stroke-opacity': 0.55, 'stroke-width': 2 }, svg);
      for (var x = 30 + (k % 2) * 20; x < 1200; x += 44) {
        E('circle', { cx: x, cy: y - 8, r: 5, fill: '#6f8c3a', opacity: 0.9 }, svg);
        if (k % 2 === 0) E('circle', { cx: x + 6, cy: y - 2, r: 4, fill: '#6a3f7a', opacity: 0.85 }, svg);
      }
    }
    heb(svg, 'בְּרִית', 150, 120, 40, s.dk ? '#f3d58a' : '#8a5f1c', 0.95);
  });

  /* 10 — O mundo com três ramos coloridos que se espalham */
  VK.cover(10, function (holder) {
    var s = start(holder, 10, 'O mundo com três ramos coloridos se espalhando');
    var svg = s.svg, d = s.defs, id = s.id;
    E('circle', {
      cx: 600, cy: 230, r: 150,
      fill: rad(d, id + '-globe', [[0, s.dk ? '#2e4a66' : '#ffffff', 1], [1, s.dk ? '#1b2b40' : '#e6d7b4', 1]]),
      stroke: '#b07d2b', 'stroke-width': 2, 'stroke-opacity': 0.7
    }, svg);
    [[50, 'x'], [100, 'x']].forEach(function (m) {
      E('ellipse', { cx: 600, cy: 230, rx: m[0], ry: 150, fill: 'none', stroke: s.ink, 'stroke-opacity': 0.18 }, svg);
    });
    [-100, -60, 60, 100].forEach(function (dy) {
      var rx = Math.sqrt(150 * 150 - dy * dy);
      E('line', { x1: 600 - rx, x2: 600 + rx, y1: 230 + dy, y2: 230 + dy, stroke: s.ink, 'stroke-opacity': 0.18 }, svg);
    });
    /* manchas de terra, sugeridas */
    E('path', { d: 'M520 160 q 40 -20 80 0 q 20 30 -10 50 q -40 20 -70 -10 z', fill: '#8a9a52', opacity: 0.35 }, svg);
    E('path', { d: 'M630 260 q 50 -10 60 25 q -10 30 -50 20 q -20 -20 -10 -45 z', fill: '#b5835a', opacity: 0.3 }, svg);

    function ramo(p1, p2, cor) {
      var base = [600, 400];
      var ctrl = [600 + (p2[0] - 600) * 0.15, (400 + p2[1]) / 2];
      E('path', { d: 'M600 400 Q ' + ctrl[0] + ' ' + ctrl[1] + ' ' + p2[0] + ' ' + p2[1], fill: 'none', stroke: cor, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, svg);
      [0.35, 0.6, 0.82].forEach(function (t, j) {
        var q = qpt(base, ctrl, p2, t);
        var end = [p2[0] + (j - 1) * 22, p2[1] + 18 - j * 10];
        E('path', { d: 'M' + q[0] + ' ' + q[1] + ' Q ' + q[0] + ' ' + ((q[1] + end[1]) / 2) + ' ' + end[0] + ' ' + end[1], fill: 'none', stroke: cor, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.9 }, svg);
        E('circle', { cx: end[0], cy: end[1], r: 6, fill: cor, stroke: s.card, 'stroke-width': 1.5 }, svg);
      });
      E('circle', { cx: p2[0], cy: p2[1], r: 7, fill: cor, stroke: s.card, 'stroke-width': 1.5 }, svg);
    }
    ramo(null, [210, 110], C.japheth);
    ramo(null, [990, 120], C.ham);
    ramo(null, [640, 52], C.shem);
    E('circle', { cx: 600, cy: 400, r: 5, fill: s.ink, opacity: 0.8 }, svg);
    heb(svg, 'מִשְׁפָּחָה', 1080, 360, 32, s.ink, 0.85);
  });
})();
