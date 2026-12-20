/* Capítulo 8 — o palíndromo do dilúvio, o calendário e os montes de Ararat.
   Fatos do capítulo 8 de genesis_01-10.md. */
(function () {
  'use strict';

  var GOLD = '#b07d2b', INDIGO = '#2c3e66';

  /* ---------- 1. O relato em espelho ---------- */
  var ROWS = [
    { left: ['7 dias', '8:12'], right: ['7 dias', '7:4'], p: 0,
      info: '<b>Sete dias</b> de espera antes do dilúvio (<a href="#" data-verse="7:4">Gn 7:4</a>) e <b>sete dias</b> até soltar a pomba pela última vez (<a href="#" data-verse="8:12">Gn 8:12</a>). As duas pontas do relato marcam o mesmo intervalo de sete dias.' },
    { left: ['7 dias', '8:10'], right: ['7 dias', '7:10'], p: 1,
      info: '<b>Sete dias</b> até as águas chegarem (<a href="#" data-verse="7:10">Gn 7:10</a>) e <b>sete dias</b> até soltar de novo a pomba (<a href="#" data-verse="8:10">Gn 8:10</a>).' },
    { left: ['40 dias', '8:6'], right: ['40 dias', '7:17'], p: 2,
      info: '<b>Quarenta dias de chuva</b> (<a href="#" data-verse="7:17">Gn 7:17</a>) e <b>quarenta dias de espera</b>, até Noé abrir a janela e soltar o corvo (<a href="#" data-verse="8:6">Gn 8:6</a>).' },
    { left: ['150 dias', '8:3'], right: ['150 dias', '7:24'], p: 3,
      info: '<b>Cento e cinquenta dias</b> de águas prevalecendo (<a href="#" data-verse="7:24">Gn 7:24</a>) e <b>cento e cinquenta dias</b> de águas baixando (<a href="#" data-verse="8:3">Gn 8:3</a>). Os dois blocos ficam um de cada lado do centro.' }
  ];
  var CENTER_INFO = '<b>DEUS SE LEMBROU DE NOÉ</b> (<a href="#" data-verse="8:1">Gn 8:1</a>). "Então Deus se lembrou de Noé e de todos os animais selvagens e domésticos que estavam com ele na arca." O centro do relato é esta frase. O estudioso Gordon Wenham mostrou, em 1978, que a história de 6:10 a 9:19 é construída como um espelho, e a virada está no meio.<br><br>Na Bíblia, "lembrar" não quer dizer que Deus tinha esquecido: é <b>lembrar para agir</b>, cumprir um compromisso. "Deus ouviu o gemido deles e se lembrou da sua aliança" (Êx 2:24). E o ladrão na cruz pede: "Lembra-te de mim" (Lc 23:42).';

  VK.register(8, {
    id: 'espelho-diluvio',
    title: 'O relato em espelho',
    caption: 'As datas e os prazos do dilúvio formam um espelho. No centro está "Deus se lembrou de Noé". Toque num item.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var svg = VK.svg(el, 420, 412, { label: 'Espelho do dilúvio: sete dias, quarenta dias e cento e cinquenta dias dos dois lados; no centro, Deus se lembrou de Noé', maxHeight: '74vh' });
      svg.style.maxWidth = '520px';
      svg.style.margin = '0 auto';
      var info = VK.infoBox(el, 'Cada linha é um par espelhado: um item de um lado e o correspondente do outro. Toque num par, ou no centro. <b>Lembrar</b>, na Bíblia, é lembrar para agir.');
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      var rowY = [20, 100, 180, 260];
      var CW = 110, CH = 52;
      function leftX(k) { return 10 + 20 * k; }
      function rightX(k) { return 300 - 20 * k; }

      var cards = [], arcs = [];

      /* arms do V (ligam as colunas ao centro) */
      var arms = VK.svgEl('g', { opacity: '.45' }, svg);
      for (var k = 0; k < 3; k++) {
        VK.svgEl('line', { x1: leftX(k) + CW / 2, y1: rowY[k] + CH, x2: leftX(k + 1) + CW / 2, y2: rowY[k + 1], stroke: th.muted, 'stroke-width': 1.5 }, arms);
        VK.svgEl('line', { x1: rightX(k) + CW / 2, y1: rowY[k] + CH, x2: rightX(k + 1) + CW / 2, y2: rowY[k + 1], stroke: th.muted, 'stroke-width': 1.5 }, arms);
      }
      VK.svgEl('line', { x1: leftX(3) + CW / 2, y1: rowY[3] + CH, x2: 210, y2: 340, stroke: th.muted, 'stroke-width': 1.5 }, arms);
      VK.svgEl('line', { x1: rightX(3) + CW / 2, y1: rowY[3] + CH, x2: 210, y2: 340, stroke: th.muted, 'stroke-width': 1.5 }, arms);
      /* eixo do espelho */
      VK.svgEl('line', { x1: 210, y1: 0, x2: 210, y2: 340, stroke: th.muted, 'stroke-width': 1, 'stroke-dasharray': '4 5', opacity: '.5' }, svg);

      function card(x, y, w, h, lines, p, centerStyle) {
        var g = VK.svgEl('g', { 'data-click': '1' }, svg);
        var rect = VK.svgEl('rect', {
          x: x, y: y, width: w, height: h, rx: 12,
          fill: centerStyle ? GOLD : th.card, stroke: centerStyle ? GOLD : INDIGO, 'stroke-width': 1.5
        }, g);
        var ink = centerStyle ? '#fffaf0' : th.ink;
        var cx = x + w / 2;
        var t1 = VK.svgEl('text', { x: cx, y: y + (centerStyle ? 26 : 22), 'text-anchor': 'middle', fill: ink, 'font-weight': 700, 'font-size': 16, text: lines[0] }, g);
        var t2 = VK.svgEl('text', { x: cx, y: y + (centerStyle ? 46 : 40), 'text-anchor': 'middle', fill: centerStyle ? '#fffaf0' : th.muted, 'font-size': 15, text: lines[1] }, g);
        var c = { g: g, rect: rect, p: p, base: centerStyle ? GOLD : th.card };
        cards.push(c);
        g.addEventListener('click', function () { select(p); });
        return c;
      }

      ROWS.forEach(function (row, k) {
        card(leftX(k), rowY[k], CW, CH, row.left, k);
        card(rightX(k), rowY[k], CW, CH, row.right, k);
        var x1 = leftX(k) + CW, x2 = rightX(k), y = rowY[k] + CH / 2;
        var arc = VK.svgEl('path', {
          d: 'M' + x1 + ' ' + y + ' Q' + ((x1 + x2) / 2) + ' ' + (y + 70) + ' ' + x2 + ' ' + y,
          fill: 'none', stroke: INDIGO, 'stroke-width': 2, 'data-click': '1'
        }, svg);
        arc.addEventListener('click', function () { select(k); });
        arcs.push({ el: arc, p: k });
      });

      /* centro: DEUS SE LEMBROU DE NOÉ */
      card(110, 340, 200, 60, ['DEUS SE LEMBROU', 'DE NOÉ · 8:1'], 4, true);

      function select(p) {
        cards.forEach(function (c) {
          var on = c.p === p;
          c.g.setAttribute('opacity', on ? '1' : '.4');
          c.rect.setAttribute('fill', on && p !== 4 ? '#f3e3bf' : c.base);
        });
        arcs.forEach(function (a) {
          var on = a.p === p;
          a.el.setAttribute('opacity', on ? '1' : '.3');
          a.el.setAttribute('stroke', on ? GOLD : INDIGO);
          a.el.setAttribute('stroke-width', on ? 3.5 : 2);
        });
        if (p === 4) info.set(CENTER_INFO);
        else info.set(ROWS[p].info);
      }
    }
  });

  /* ---------- 2. O calendário do dilúvio ---------- */
  var EVENTS = [
    { date: 'Ano 600 · 2º mês · dia 17', lines: ['O dilúvio começa (7:11).', 'Depois, 40 dias de chuva (7:17).'],
      info: '<b>Ano 600 da vida de Noé, mês 2, dia 17</b>: o dilúvio começa (<a href="#" data-verse="7:11">Gn 7:11</a>). O texto conta 40 dias de chuva (<a href="#" data-verse="7:17">Gn 7:17</a>).' },
    { date: 'Mês 7 · dia 17', lines: ['A arca repousa sobre os montes', 'de Ararat (8:4).'],
      info: '<b>Mês 7, dia 17</b>: a arca repousa sobre os <b>montes de Ararat</b> (<a href="#" data-verse="8:4">Gn 8:4</a>). O texto diz "os montes", no plural: uma região. Veja a visualização "Os montes de Ararat".' },
    { date: 'Mês 10 · dia 1', lines: ['Aparecem os cumes dos montes (8:5).'],
      info: '<b>Mês 10, dia 1</b>: aparecem os cumes dos montes (<a href="#" data-verse="8:5">Gn 8:5</a>). As águas continuaram diminuindo até o décimo mês; a terra ainda não estava seca.' },
    { date: 'Ao fim de 40 dias', lines: ['Noé solta um corvo (8:6–7).', 'Ele vai e volta até as águas secarem.'],
      info: '<b>Quarenta dias depois</b> (<a href="#" data-verse="8:6">Gn 8:6</a>), Noé abre a janela que tinha feito e solta um corvo. O corvo é uma ave impura, que se alimenta de carniça. Ele "ficou indo e voltando" até que as águas secaram (<a href="#" data-verse="8:7">Gn 8:7</a>).' },
    { date: 'Depois do corvo', lines: ['Solta uma pomba (8:8–9): ela não', 'acha lugar de repouso e volta.'],
      info: '<b>A primeira pomba</b> (<a href="#" data-verse="8:8">Gn 8:8–9</a>): não encontra "lugar de repouso" para a planta do pé e volta à arca. Noé estende a mão, pega a pomba e a traz para dentro. A pomba é uma ave pura.' },
    { date: 'Mais 7 dias depois', lines: ['Solta a pomba de novo: ela volta', 'com uma folha de oliveira (8:10–11).'],
      info: '<b>Sete dias depois</b> (<a href="#" data-verse="8:10">Gn 8:10–11</a>): a pomba volta ao entardecer com uma folha de oliveira recém-arrancada. Noé sabe que as águas tinham baixado sobre a terra.' },
    { date: 'Mais 7 dias depois', lines: ['Solta a pomba pela última vez:', 'ela não volta mais (8:12).'],
      info: '<b>Mais sete dias</b> (<a href="#" data-verse="8:12">Gn 8:12</a>): a pomba não volta mais. Na terceira vez, a terra já é habitável.' },
    { date: 'Ano 601 · 1º mês · dia 1', lines: ['As águas tinham secado sobre a terra', '(8:13).'],
      info: '<b>Ano 601, mês 1, dia 1</b> (<a href="#" data-verse="8:13">Gn 8:13</a>): as águas tinham secado sobre a terra. Noé remove a cobertura da arca e olha. O texto repete "primeiro" duas vezes: a nova criação começa num dia de Ano Novo.' },
    { date: 'Ano 601 · 2º mês · dia 27', lines: ['A terra está firme e seca:', 'Deus manda Noé sair (8:14–16).'],
      info: '<b>Ano 601, mês 2, dia 27</b> (<a href="#" data-verse="8:14">Gn 8:14–16</a>): a terra está firme e seca. Noé já tinha visto isso, mas não saiu por conta própria: esperou a palavra de Deus. "Saia da arca."' }
  ];
  var DURATION_INFO = '<b>Um ano e onze dias</b>: do dia 17 do 2º mês do ano 600 (<a href="#" data-verse="7:11">Gn 7:11</a>) ao dia 27 do 2º mês do ano 601 (<a href="#" data-verse="8:14">Gn 8:14</a>). Uma explicação muito citada: um ano lunar tem 354 dias; somando 11, dá 365, um ano solar. Na Septuaginta, as datas fazem o dilúvio durar exatamente um ano, e o livro dos Jubileus calcula um ano de 364 dias.';

  VK.register(8, {
    id: 'calendario-diluvio',
    title: 'O calendário do dilúvio',
    caption: 'As datas que o texto dá, em ordem. Toque em cada evento para ver o versículo e a explicação.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var ROW = 74, TOP = 26;
      var H = TOP + (EVENTS.length - 1) * ROW + 62 + 48 + 22;
      var svg = VK.svg(el, 400, H, { label: 'Linha do tempo do dilúvio: começa no ano 600, mês 2, dia 17; as águas secam no ano 601; Noé sai no mês 2, dia 27', maxHeight: '80vh' });
      svg.style.maxWidth = '560px';
      svg.style.margin = '0 auto';
      var info = VK.infoBox(el, 'Toque num evento. A duração total do dilúvio aparece embaixo.');
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      var yEnd = TOP + (EVENTS.length - 1) * ROW;
      VK.svgEl('line', { x1: 24, y1: TOP, x2: 24, y2: yEnd, stroke: GOLD, 'stroke-width': 3, opacity: '.7' }, svg);

      var rows = EVENTS.map(function (ev, i) {
        var y = TOP + i * ROW;
        var g = VK.svgEl('g', { 'data-click': '1' }, svg);
        var hit = VK.svgEl('rect', { x: 0, y: y - 14, width: 400, height: ROW - 6, rx: 8, fill: GOLD, 'fill-opacity': 0 }, g);
        var dot = VK.svgEl('circle', { cx: 24, cy: y, r: 8, fill: '#fffaf0', stroke: GOLD, 'stroke-width': 3 }, g);
        VK.svgEl('text', { x: 44, y: y + 2, fill: GOLD, 'font-weight': 700, 'font-size': 15, text: ev.date }, g);
        ev.lines.forEach(function (ln, j) {
          VK.svgEl('text', { x: 44, y: y + 21 + j * 18, fill: th.ink, 'font-size': 15, text: ln }, g);
        });
        g.addEventListener('click', function () { select(i); });
        return { g: g, dot: dot, hit: hit };
      });

      var dy = yEnd + 62;
      var dur = VK.svgEl('g', { 'data-click': '1' }, svg);
      VK.svgEl('rect', { x: 10, y: dy, width: 380, height: 48, rx: 12, fill: th.card, stroke: GOLD, 'stroke-width': 1.5 }, dur);
      VK.svgEl('text', { x: 200, y: dy + 30, 'text-anchor': 'middle', fill: th.ink, 'font-weight': 700, 'font-size': 16, text: 'Duração: 1 ano e 11 dias' }, dur);
      dur.addEventListener('click', function () {
        rows.forEach(function (r) { r.dot.setAttribute('fill', '#fffaf0'); r.g.setAttribute('opacity', '.5'); });
        info.set(DURATION_INFO);
      });

      function select(i) {
        rows.forEach(function (r, j) {
          r.dot.setAttribute('fill', j === i ? GOLD : '#fffaf0');
          r.g.setAttribute('opacity', j === i ? '1' : '.6');
        });
        info.set(EVENTS[i].info);
      }
    }
  });

  /* ---------- 3. Os montes de Ararat (mapa) ---------- */
  VK.register(8, {
    id: 'montes-ararat',
    title: 'Os montes de Ararat',
    caption: 'Ararat é uma região montanhosa em volta do lago Van. Toque na área sombreada ou nos marcadores para ver cada tradição.',
    kind: 'mapa',
    render: function (el, ctx) {
      var th = VK.theme();
      var svg = VK.svg(el, 800, 560, { label: 'Mapa do Oriente Próximo com a região de Ararat, em volta do lago Van, e as tradições sobre o local do pouso', maxHeight: '72vh' });
      var bm = VK.basemap(svg, [34, 30, 52, 43]);
      var P = bm.project;
      var info = VK.infoBox(el, 'O texto diz "os <b>montes</b> de Ararat": uma região montanhosa, não um pico. Toque na área sombreada ou nos marcadores.');
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      /* tamanhos de texto e marcadores em pixels reais, qualquer que seja a largura da tela */
      var sized = [];
      function sizeText(node, px) { sized.push({ el: node, px: px, kind: 'font' }); return node; }
      function sizeDot(node, px) { sized.push({ el: node, px: px, kind: 'r' }); return node; }
      function fit() {
        var w = svg.getBoundingClientRect().width || 800;
        var k = svg.viewBox.baseVal.width / w;
        sized.forEach(function (s) {
          if (s.kind === 'font') s.el.setAttribute('font-size', (s.px * k).toFixed(2));
          else s.el.setAttribute('r', (s.px * k).toFixed(2));
          if (s.kind === 'font') s.el.setAttribute('stroke-width', (3 * k).toFixed(2));
        });
      }
      var ro = new ResizeObserver(fit);
      ro.observe(el);

      function xy(lon, lat) { return P(lon, lat); }

      /* região de Urartu / Ararat (área sombreada) */
      var pts = [];
      for (var i = 0; i < 72; i++) {
        var t = i / 72 * Math.PI * 2;
        var q = xy(43.4 + 2.0 * Math.cos(t), 38.9 + 1.3 * Math.sin(t));
        pts.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
      }
      var region = VK.svgEl('g', { 'data-click': '1' }, svg);
      VK.svgEl('polygon', { points: pts.join(' '), fill: GOLD, 'fill-opacity': 0.28, stroke: GOLD, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, region);
      var rl = xy(43.4, 41.2);
      var regionLabel = sizeText(VK.svgEl('text', { x: rl[0], y: rl[1], 'text-anchor': 'middle', fill: th.ink, 'font-weight': 700, 'paint-order': 'stroke', stroke: th.dark ? '#1b1e24' : '#fbf7ef', 'stroke-linejoin': 'round', text: 'Urartu / Ararat' }, region), 16);
      region.addEventListener('click', function () {
        info.set('<b>Urartu / Ararat</b>: o reino que os assírios chamavam Urartu, em volta do lago Van, na atual Turquia oriental, Armênia e noroeste do Irã. Na Bíblia, a "terra de Ararat" aparece em 2 Rs 19:37 e Jr 51:27. O texto de Gênesis diz "os <b>montes</b> de Ararat", no plural: uma região montanhosa, não um pico.');
      });

      function marker(lon, lat, label, color, html, labelDx, labelDy, anchorEnd) {
        var p = xy(lon, lat);
        var g = VK.svgEl('g', { 'data-click': '1' }, svg);
        /* área de toque maior que o ponto, para o dedo acertar no celular */
        sizeDot(VK.svgEl('circle', { cx: p[0], cy: p[1], r: 16, fill: color, 'fill-opacity': 0 }, g), 16);
        sizeDot(VK.svgEl('circle', { cx: p[0], cy: p[1], r: 6, fill: color, stroke: '#fffaf0', 'stroke-width': 1.5 }, g), 6);
        sizeText(VK.svgEl('text', {
          x: anchorEnd === 'top' ? p[0] : (anchorEnd === 'end' ? p[0] - (labelDx || 11) : p[0] + (labelDx || 11)),
          y: anchorEnd === 'top' ? p[1] - 12 : p[1] + (labelDy || 4), fill: th.ink, 'font-size': 14, 'font-weight': 600,
          'text-anchor': anchorEnd === 'top' ? 'middle' : (anchorEnd === 'end' ? 'end' : 'start'),
          stroke: th.dark ? '#1b1e24' : '#fbf7ef', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: label
        }, g), 14);
        g.addEventListener('click', function () { info.set(html); });
        return g;
      }

      marker(44.30, 39.70, 'Monte Ararat (Ağrı Dağı, 5.137 m)', '#a4502f',
        '<b>O pico chamado hoje Monte Ararat</b> (Ağrı Dağı, 5.137 m, na Turquia). O texto não diz "o monte Ararat", e sim "os montes de Ararat". O nome deste pico "só recebeu esse nome depois, por tradição" (<a href="#" data-verse="8:4">Gn 8:4</a>). Várias expedições modernas procuraram restos da arca, mas nenhuma produziu evidências aceitas pela arqueologia.', 11, -6, 'top');
      marker(42.90, 38.60, 'lago Van', '#3f7fa8',
        '<b>Lago Van</b>: em volta dele ficava Urartu, a região que dá nome a Ararat na Bíblia. Ararat é o nome hebraico dessa região.', 11, -8);
      marker(43.50, 37.70, 'montes de Qardu', '#6b7a3a',
        '<b>Os montes de Qardu</b> (localização aproximada, ao sul do lago Van): o Targum aramaico e a tradução siríaca (Peshitta) falam deles. São uma das tradições antigas que localizam o pouso em outro lugar, não no pico atual. O sacerdote babilônico Beroso também fala das montanhas dessa região.');
      marker(42.33, 37.37, 'monte al-Judi', '#b07d2b',
        '<b>O monte al-Judi</b>: a tradição islâmica, que fala dele no Alcorão, o localiza na mesma região, ao sul do lago Van. O marcador usa a posição aproximada do Cudi Dağı (37,37 N, 42,33 L).', 11, 14);
      marker(45.00, 35.90, 'Nimush (Gilgamesh)', '#8c8273',
        '<b>O monte Nimush</b>: no relato de Gilgamesh, depois do dilúvio, o barco pousa nele, nos montes Zagros. A posição marcada é uma localização provável, não certa. Ela fica ao sul de Ararat, nos Zagros, a leste da Mesopotâmia.', 11, 4, 'end');

      fit();
      return function cleanup() { ro.disconnect(); };
    }
  });

})();
