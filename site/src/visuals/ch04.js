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

  /* 1. Duas linhagens espelhadas: Caim (cap. 4) e Sete (cap. 5), com os pares da tabela do cap. 5 */
  VK.register(4, {
    id: 'duas-linhagens',
    title: 'Duas linhagens espelhadas',
    caption: 'As genealogias de Caim e de Sete, lado a lado. Clique num nome para ver quem foi e o contraste.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var gold = th.dark ? '#d9a54e' : '#b07d2b';
      var rust = th.dark ? '#e0805a' : '#a4502f';
      var olive = th.dark ? '#9bb36a' : '#6b7a3a';
      var fillCard = th.card;

      var W = 400, H = 404;
      var svg = VK.svg(el, W, H, { label: 'Linhagem de Caim e linhagem de Sete lado a lado, com nomes parecidos ligados', maxHeight: '72vh' });
      VK.svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: th.card }, svg);

      var LEFT = [
        { n: 'Caim', row: 0 }, { n: 'Enoque', row: 1 }, { n: 'Irade', row: 2 },
        { n: 'Meujael', row: 3 }, { n: 'Metusael', row: 4 }, { n: 'Lameque', row: 5 }
      ];
      var RIGHT = [
        { n: 'Cainã', row: 0 }, { n: 'Maalalel', row: 1 }, { n: 'Jarede', row: 2 },
        { n: 'Enoque', row: 3 }, { n: 'Matusalém', row: 4 }, { n: 'Lameque', row: 5 }
      ];

      var INFO = {
        'L0': '<b>Caim</b> (' + ver('4:1') + '): o primeiro filho, agricultor. Matou o irmão Abel e foi banido do solo; Deus pôs nele um sinal de proteção (' + ver('4:15') + ').<br><b>Contraste:</b> a linha de Sete começa com um filho dado “no lugar de Abel”, e Eva diz: “Deus me concedeu outra descendência” (' + ver('4:25') + ').',
        'L1': '<b>Enoque, filho de Caim</b> (' + ver('4:17') + '): Caim estava construindo uma cidade e deu-lhe o nome do filho.<br><b>Contraste:</b> o Enoque de Sete “andou com Deus” e “já não estava mais, porque Deus o tomou” (' + ver('5:24') + ').',
        'L2': '<b>Irade</b> (' + ver('4:18') + '): gerou Meujael. O texto não diz mais nada sobre ele.<br><b>Contraste:</b> na tabela do cap. 5, ao lado dele está Jarede, cujo nome, segundo o capítulo, significa “descida”.',
        'L3': '<b>Meujael</b> (' + ver('4:18') + '): gerou Metusael. Só o nome.<br><b>Contraste:</b> na tabela, ao lado dele está Enoque, o sétimo da linha de Sete (' + ver('5:21') + ').',
        'L4': '<b>Metusael</b> (' + ver('4:18') + '): gerou Lameque. Só o nome.<br><b>Contraste:</b> na tabela, ao lado dele está Matusalém, que viveu 969 anos (' + ver('5:27') + ').',
        'L5': '<b>Lameque, de Caim</b> (' + ver('4:18') + '): tomou duas mulheres, Ada e Zila (' + ver('4:19') + '). Canta sua vingança: “matei um homem porque me feriu”, e “se Caim é vingado sete vezes, Lameque o será setenta e sete vezes” (' + ver('4:23') + '–' + ver('4:24') + ').<br><b>Contraste:</b> o Lameque de Sete viveu 182 anos e deu a Noé um nome de esperança: “este nos trará alívio” (' + ver('5:29') + ').',
        'R0': '<b>Cainã</b> (' + ver('5:9') + '): viveu 70 anos ao gerar Maalalel e 910 anos ao todo (' + ver('5:12') + '–' + ver('5:14') + ').<br><b>Contraste:</b> o nome é parecido com o de Caim (a forma “Cainã” é parecida com “Caim”, segundo o cap. 5).',
        'R1': '<b>Maalalel</b> (' + ver('5:15') + '): viveu 65 anos ao gerar Jarede e 895 anos ao todo.<br><b>Contraste:</b> ao lado dele está Enoque, o primeiro da linha de Caim (' + ver('4:17') + '), que deu nome a uma cidade.',
        'R2': '<b>Jarede</b> (' + ver('5:18') + '): viveu 162 anos ao gerar Enoque e 962 anos ao todo. O capítulo diz que o nome significa “descida”.<br><b>Contraste:</b> ao lado dele está Irade, o terceiro da linha de Caim (' + ver('4:18') + ').',
        'R3': '<b>Enoque, de Sete</b> (' + ver('5:21') + '): viveu 65 anos ao gerar Matusalém; depois “andou com Deus” 300 anos. Viveu 365 anos, e “já não estava mais, porque Deus o tomou” (' + ver('5:24') + ').<br><b>Contraste:</b> o mesmo nome do Enoque de Caim (' + ver('4:17') + '). Um dá nome a uma cidade; o outro anda com Deus.',
        'R4': '<b>Matusalém</b> (' + ver('5:25') + '): 187 anos ao gerar Lameque. Viveu 969 anos, a vida mais longa da Bíblia, e morreu.<br><b>Contraste:</b> ao lado dele está Metusael, da linha de Caim. A longevidade não é virtude: o texto não diz nada sobre o caráter de Matusalém.',
        'R5': '<b>Lameque, de Sete</b> (' + ver('5:28') + '): viveu 182 anos ao gerar Noé. Ele deu ao filho o nome “Noé”, que soa como “alívio”.<br><b>Contraste:</b> o mesmo nome do Lameque de Caim, que canta vingança (' + ver('4:23') + '). Um canta a violência; o outro espera alívio.'
      };

      var INTRO = '<b>Duas linhagens, lado a lado.</b> À esquerda, a de Caim (cap. 4); à direita, a de Sete (cap. 5). Os pares são os da tabela do cap. 5. Clique num nome.';
      var info = VK.infoBox(el, INTRO);

      function show(key) { info.set(INFO[key]); }

      VK.svgEl('text', { x: 100, y: 26, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: rust, text: 'Caim (cap. 4)' }, svg);
      VK.svgEl('text', { x: 300, y: 26, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: olive, text: 'Sete (cap. 5)' }, svg);

      function rowY(r) { return 46 + r * 54; }

      /* linhas: pares da tabela (mesma linha) */
      LEFT.forEach(function (l, i) {
        var r = RIGHT[i];
        var y = rowY(l.row) + 17;
        var same = l.n === r.n;
        VK.svgEl('line', {
          x1: 170, y1: y, x2: 230, y2: y,
          stroke: same ? gold : (th.dark ? '#8c8273' : '#8c8273'),
          'stroke-width': same ? 3 : 1.5, 'stroke-opacity': same ? 1 : 0.7
        }, svg);
      });

      /* mesmo nome em posições diferentes: Enoque (linha 1 de Caim e linha 3 de Sete) */
      var yA = rowY(1) + 17, yB = rowY(3) + 17;
      VK.svgEl('path', {
        d: 'M170,' + yA + ' C190,' + yA + ' 210,' + yB + ' 230,' + yB,
        fill: 'none', stroke: gold, 'stroke-width': 2.5, 'stroke-dasharray': '6 4'
      }, svg);

      function pill(x, row, name, key, col) {
        var g = VK.svgEl('g', { 'data-click': '' }, svg);
        var y = rowY(row);
        VK.svgEl('rect', { x: x, y: y, width: 140, height: 34, rx: 17, fill: fillCard, stroke: col, 'stroke-width': 2 }, g);
        VK.svgEl('text', { x: x + 70, y: y + 22, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: th.ink, text: name }, g);
        g.addEventListener('click', function () { show(key); });
      }

      LEFT.forEach(function (l) { pill(30, l.row, l.n, 'L' + l.row, rust); });
      RIGHT.forEach(function (r) { pill(230, r.row, r.n, 'R' + r.row, olive); });

      /* legenda */
      VK.svgEl('line', { x1: 14, y1: H - 42, x2: 40, y2: H - 42, stroke: '#8c8273', 'stroke-width': 1.5 }, svg);
      VK.svgEl('text', { x: 46, y: H - 38, 'font-size': 12, fill: th.muted, text: 'pares da tabela do cap. 5' }, svg);
      VK.svgEl('line', { x1: 14, y1: H - 20, x2: 40, y2: H - 20, stroke: gold, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, svg);
      VK.svgEl('text', { x: 46, y: H - 16, 'font-size': 12, fill: th.muted, text: 'mesmo nome (Enoque)' }, svg);

      wireVerses(el, ctx);
      return function () {};
    }
  });

  /* 2. De sete vezes a setenta e sete, e a setenta vezes sete */
  VK.register(4, {
    id: 'sete-a-setenta-vezes-sete',
    title: 'De sete vezes a setenta e sete, e a setenta vezes sete',
    caption: 'A vingança cresce de Caim a Lameque; a resposta de Jesus inverte a conta. Clique numa barra para vê-la crescer.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var rust = th.dark ? '#e0805a' : '#a4502f';
      var olive = th.dark ? '#9bb36a' : '#6b7a3a';
      var W = 440, H = 300, X0 = 160, MAX = 490, BW = 250;

      var DATA = [
        { name: 'Caim', v: 7, label: '7 vezes', col: rust, key: 0 },
        { name: 'Lameque', v: 77, label: '77 vezes', col: rust, key: 1 },
        { name: 'Jesus a Pedro', v: 490, label: '70 × 7', col: olive, key: 2 }
      ];

      var INFO = [
        '<b>Caim: sete vezes.</b> “Quem matar Caim sofrerá vingança sete vezes.” O Senhor limita a vingança e põe um sinal de proteção em Caim (' + ver('4:15') + ').',
        '<b>Lameque: setenta e sete vezes.</b> Lameque canta: “matei um homem porque me feriu, um rapaz porque me machucou”. Se Caim é vingado sete vezes, ele será vingado setenta e sete vezes (' + ver('4:23') + '–' + ver('4:24') + '). É onze vezes a vingança de Caim.',
        '<b>Jesus: setenta vezes sete.</b> Pedro pergunta: “Até sete vezes?” Jesus responde: “Não até sete, mas até setenta vezes sete” (Mt 18:21–22). No grego, é a mesma expressão da Septuaginta em Gn 4:24, o “setenta e sete” de Lameque. Jesus inverte o canto: onde Lameque pede vingança sem limite, ele pede perdão sem limite. A barra de 490 (70 × 7) serve só para comparar: é uma forma de dizer “sem limite”, não uma conta.'
      ];

      var INTRO = '<b>De sete a setenta e sete.</b> A vingança cresce de Caim para Lameque; a resposta de Jesus inverte a conta. Clique numa barra para vê-la crescer, ou use o botão.';

      VK.controls(el, [
        { type: 'button', label: 'Ver crescer', onClick: function () { growAll(); } }
      ]);
      var svg = VK.svg(el, W, H, { label: 'Barras: vingança de Caim (7 vezes), de Lameque (77 vezes) e o perdão de Jesus (setenta vezes sete)', maxHeight: '60vh' });
      VK.svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: th.card }, svg);
      var info = VK.infoBox(el, INTRO);

      var bars = [];
      var timers = [];
      var raf = 0;

      function setWidth(i, p) {
        bars[i].setAttribute('width', (DATA[i].v / MAX * BW * p).toFixed(2));
      }

      function grow(i) {
        var t0 = null, D = 900;
        cancelAnimationFrame(raf);
        setWidth(i, 0);
        function step(ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / D);
          var e = 1 - Math.pow(1 - p, 3);
          setWidth(i, e);
          if (p < 1) raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      function growAll() {
        timers.forEach(clearTimeout);
        timers = [];
        DATA.forEach(function (d, i) {
          timers.push(setTimeout(function () { grow(i); }, i * 600));
        });
      }

      DATA.forEach(function (d, i) {
        var y = 70 + i * 74;
        var g = VK.svgEl('g', { 'data-click': '' }, svg);
        VK.svgEl('text', { x: 12, y: y + 20, 'font-size': 15, 'font-weight': 700, fill: th.ink, text: d.name }, g);
        VK.svgEl('rect', { x: X0, y: y, width: BW, height: 30, rx: 6, fill: th.dark ? '#2a2f38' : '#efe6d2' }, g);
        var bar = VK.svgEl('rect', { x: X0, y: y, width: d.v / MAX * BW, height: 30, rx: 6, fill: d.col }, g);
        bars.push(bar);
        VK.svgEl('text', { x: X0, y: y - 9, 'font-size': 13, 'font-weight': 700, fill: th.ink, text: d.label }, g);
        g.addEventListener('click', function () {
          grow(i);
          info.set(INFO[i]);
        });
      });

      wireVerses(el, ctx);
      return function () {
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
      };
    }
  });
})();
