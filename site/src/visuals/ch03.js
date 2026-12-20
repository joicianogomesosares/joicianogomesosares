(function () {
  'use strict';

  function ver(v, txt) {
    return '<a href="#" data-verse="' + v + '">' + (txt || 'Gn ' + v) + '</a>';
  }

  function wireVerses(el, ctx) {
    el.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-verse]') : null;
      if (!a || !el.contains(a)) return;
      e.preventDefault();
      var p = a.getAttribute('data-verse').split(':');
      ctx.goToVerse(+p[0], +p[1]);
    });
  }

  /* 1. A arquitetura da queda: estrutura em espelho (quiasmo) */
  VK.register(3, {
    id: 'arquitetura-da-queda',
    title: 'A arquitetura da queda',
    caption: 'Os capítulos 2 e 3 se respondem em espelho, e o centro é o ato de comer. Clique num par de blocos.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var gold = th.dark ? '#d9a54e' : '#b07d2b';
      var centerFill = th.dark ? '#4d3f22' : '#f1dfb4';
      var cardFill = th.card;
      var edge = th.dark ? '#5a5f69' : '#b9ab90';

      var svg = VK.svg(el, 400, 320, { label: 'Estrutura em espelho dos capítulos 2 e 3, com o ato de comer no centro', maxHeight: '70vh' });
      VK.svgEl('rect', { x: 0, y: 0, width: 400, height: 320, rx: 14, fill: th.card }, svg);

      var INTRO = '<b>Uma história em espelho.</b> Os capítulos 2 e 3 formam uma só história: cada bloco responde ao bloco do outro lado, e o centro é o ato de comer (3:6). Clique num par de blocos.';

      var INFO = [
        '<b>A e A′: começo e fim no jardim.</b> Deus coloca o homem no jardim (' + ver('2:4', 'Gn 2:4–17') + ') e, no fim, veste o casal com “túnicas de pele” e o tira do jardim (' + ver('3:21') + ', ' + ver('3:23') + ').',
        '<b>B e B′: harmonia, depois desfeita.</b> A mulher é criada, e o homem a recebe com “osso dos meus ossos” (' + ver('2:18', 'Gn 2:18–25') + '). Depois, as sentenças desfazem essa harmonia: dor no parto, desejo que se volta para o marido, domínio e trabalho no solo (' + ver('3:14', 'Gn 3:14–19') + ').',
        '<b>C e C′: a fala e a pergunta.</b> A serpente fala com a mulher (' + ver('3:1', 'Gn 3:1–5') + '). Depois, Deus interroga o homem e a mulher (' + ver('3:9', 'Gn 3:9–13') + '). A culpa vai passando de um para outro: o homem culpa a mulher, e a mulher culpa a serpente.',
        '<b>D: o centro, o ato de comer (3:6–8).</b> “Tomou do fruto e comeu. Deu também ao marido, que estava com ela, e ele comeu” (' + ver('3:6') + '). Os olhos se abrem, e eles percebem que estão nus (' + ver('3:7') + '). O texto não diz a palavra “pecado”: ela só aparece em 4:7.'
      ];

      var info = VK.infoBox(el, INTRO);
      var groups = [[], [], [], []];

      function select(i) {
        groups.forEach(function (arr, k) {
          arr.forEach(function (e) { e.setAttribute('opacity', (i < 0 || k === i) ? 1 : 0.4); });
        });
        info.set(i < 0 ? INTRO : INFO[i]);
      }

      function box(x, y, w, h, key, ref, l1, l2, fill, stroke) {
        var g = VK.svgEl('g', { 'data-click': '' }, svg);
        VK.svgEl('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, 'stroke-width': 1.5 }, g);
        VK.svgEl('text', { x: x + 10, y: y + 18, text: key, 'font-size': 13, 'font-weight': 700, fill: th.ink }, g);
        VK.svgEl('text', { x: x + w - 10, y: y + 18, text: ref, 'text-anchor': 'end', 'font-size': 11.5, fill: th.muted }, g);
        VK.svgEl('text', { x: x + 10, y: y + 36, text: l1, 'font-size': 12.5, fill: th.ink }, g);
        VK.svgEl('text', { x: x + 10, y: y + 51, text: l2, 'font-size': 12.5, fill: th.ink }, g);
        return g;
      }

      var ROWS = [
        { L: ['A', '2:4–17', 'Deus coloca o homem', 'no jardim'], R: ["A′", '3:20–24', 'Deus veste o casal e', 'o tira do jardim'] },
        { L: ['B', '2:18–25', 'A mulher é criada;', 'harmonia'], R: ["B′", '3:14–19', 'Sentenças: harmonia', 'desfeita'] },
        { L: ['C', '3:1–5', 'A serpente fala', 'com a mulher'], R: ["C′", '3:9–13', 'Deus interroga o', 'homem e a mulher'] }
      ];

      ROWS.forEach(function (r, i) {
        var y = 14 + i * 74;
        var w = 178 - 22 * i;
        var xL = 6 + 22 * i;
        var R = 394 - 22 * i;
        var xR = R - w;
        var gL = box(xL, y, w, 62, r.L[0], r.L[1], r.L[2], r.L[3], cardFill, edge);
        var gR = box(xR, y, w, 62, r.R[0], r.R[1], r.R[2], r.R[3], cardFill, edge);
        var line = VK.svgEl('line', { x1: xL + w, y1: y + 31, x2: xR, y2: y + 31, stroke: edge, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg);
        groups[i] = [gL, gR, line];
        gL.addEventListener('click', function () { select(i); });
        gR.addEventListener('click', function () { select(i); });
      });

      var yC = 236;
      var gC = box(110, yC, 180, 62, 'D', '3:6–8', 'O ato de comer:', 'o centro', centerFill, gold);
      var stem = VK.svgEl('line', { x1: 200, y1: 224, x2: 200, y2: yC, stroke: edge, 'stroke-width': 1.5 }, svg);
      groups[3] = [gC, stem];
      gC.addEventListener('click', function () { select(3); });

      wireVerses(el, ctx);
      return function () {};
    }
  });

  /* 2. Três pequenas mudanças: a palavra de Deus e a repetição da mulher */
  VK.register(3, {
    id: 'tres-pequenas-mudancas',
    title: 'Três pequenas mudanças',
    caption: 'O que Deus disse e como a mulher repetiu. As partes destacadas são as três mudanças; clique numa delas.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var COL = th.dark
        ? { 1: '#e0805a', 2: '#9bb36a', 3: '#8fa6d6' }
        : { 1: '#a4502f', 2: '#6b7a3a', 3: '#2c3e66' };

      var svg = VK.svg(el, 400, 322, { label: 'Comparação entre a ordem de Deus e a fala da mulher, com três mudanças destacadas', maxHeight: '70vh' });
      VK.svgEl('rect', { x: 0, y: 0, width: 400, height: 322, rx: 14, fill: th.card }, svg);
      var marks = { 1: [], 2: [], 3: [] };

      var INTRO = '<b>Três pequenas mudanças.</b> Compare a ordem de Deus com a repetição da mulher. As partes destacadas são as mudanças; clique numa delas ou num dos três quadros de baixo.';

      var INFO = {
        1: '<b>1 · Diminui a generosidade de Deus.</b> Deus tinha dito: “De todas as árvores do jardim você pode comer à vontade” (' + ver('2:16') + '). A mulher diz só: “Do fruto das árvores do jardim podemos comer” (' + ver('3:2') + '). Saem o “todas” e o “à vontade”.',
        2: '<b>2 · Acrescenta uma proibição.</b> “Nem toquem nele” não aparece na ordem de Deus (' + ver('2:17') + '). Os rabinos tiraram daqui: “quem acrescenta, diminui”. O Midrash conta que a serpente empurrou a mulher contra a árvore e disse: “Viu? Você tocou e não morreu” (' + ver('3:3') + ').',
        3: '<b>3 · Suaviza a ameaça.</b> Deus disse: “certamente morrerá” (' + ver('2:17') + '). A mulher diz: “para que não morram” (' + ver('3:3') + '). A sentença perde força e fica mais branda.'
      };

      var info = VK.infoBox(el, INTRO);
      var chips = {};

      function select(m) {
        [1, 2, 3].forEach(function (k) {
          marks[k].forEach(function (t) { t.setAttribute('opacity', (m == null || k === m) ? 1 : 0.35); });
          if (chips[k]) chips[k].setAttribute('stroke-width', k === m ? 3 : 1.5);
        });
        info.set(m == null ? INTRO : INFO[m]);
      }

      function line(y, segs) {
        var t = VK.svgEl('text', { x: 14, y: y, 'font-size': 13, fill: th.ink }, svg);
        segs.forEach(function (s) {
          if (typeof s === 'string') {
            VK.svgEl('tspan', { text: s }, t);
          } else {
            var ts = VK.svgEl('tspan', { text: s[0], fill: COL[s[1]], 'font-weight': 700, 'data-click': '' }, t);
            marks[s[1]].push(ts);
            ts.addEventListener('click', function () { select(s[1]); });
          }
        });
        return t;
      }

      VK.svgEl('text', { x: 14, y: 26, text: 'Deus disse (2:16–17)', 'font-size': 14, 'font-weight': 700, fill: th.ink }, svg);
      line(50, ['“De ', ['todas', 1], ' as árvores do jardim você pode']);
      line(69, ['comer ', ['à vontade', 1], '. Mas da árvore do conhecimento']);
      line(88, ['do bem e do mal você não comerá, porque,']);
      line(107, ['no dia em que dela comer, ', ['certamente morrerá', 3], '.”']);

      VK.svgEl('line', { x1: 14, y1: 128, x2: 386, y2: 128, stroke: th.dark ? '#5a5f69' : '#c9bca2', 'stroke-width': 1 }, svg);

      VK.svgEl('text', { x: 14, y: 152, text: 'A mulher repetiu (3:2–3)', 'font-size': 14, 'font-weight': 700, fill: th.ink }, svg);
      line(176, ['“Do fruto das árvores do jardim ', ['podemos comer', 1], '.']);
      line(195, ['Mas do fruto da árvore que está no meio']);
      line(214, ['do jardim, Deus disse: “Não comam dele,']);
      line(233, [['nem toquem nele', 2], ', ', ['para que não morram', 3], '.”']);

      var CHIPS = [
        { k: 1, a: '1 · Diminui a', b: 'generosidade', x: 12 },
        { k: 2, a: '2 · Acrescenta', b: 'uma proibição', x: 140 },
        { k: 3, a: '3 · Suaviza a', b: 'ameaça', x: 268 }
      ];
      CHIPS.forEach(function (c) {
        var g = VK.svgEl('g', { 'data-click': '' }, svg);
        var r = VK.svgEl('rect', { x: c.x, y: 262, width: 120, height: 48, rx: 10, fill: COL[c.k], 'fill-opacity': 0.14, stroke: COL[c.k], 'stroke-width': 1.5 }, g);
        VK.svgEl('text', { x: c.x + 60, y: 282, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: COL[c.k], text: c.a }, g);
        VK.svgEl('text', { x: c.x + 60, y: 300, 'text-anchor': 'middle', 'font-size': 12.5, fill: th.ink, text: c.b }, g);
        chips[c.k] = r;
        g.addEventListener('click', function () { select(c.k); });
      });

      wireVerses(el, ctx);
      return function () {};
    }
  });
})();
