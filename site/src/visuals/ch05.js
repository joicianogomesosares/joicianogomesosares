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

  /* 1. Quem viveu ao mesmo tempo que quem? Linha do tempo de Adão a Noé (texto hebraico tradicional) */
  VK.register(5, {
    id: 'quem-viveu-com-quem',
    title: 'Quem viveu ao mesmo tempo que quem?',
    caption: 'Cada barra é uma vida, do nascimento à morte, em anos desde a criação. Passe o mouse ou toque numa barra.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var gold = th.dark ? '#d9a54e' : '#b07d2b';
      var rust = th.dark ? '#e0805a' : '#a4502f';

      /* b = nascimento, d = morte (anos desde a criação); f = idade ao gerar o filho; age = idade na morte */
      var P = [
        { n: 'Adão', b: 0, d: 930, f: 130, son: 'Sete', age: 930, ref: '5:3–5' },
        { n: 'Sete', b: 130, d: 1042, f: 105, son: 'Enos', age: 912, ref: '5:6–8' },
        { n: 'Enos', b: 235, d: 1140, f: 90, son: 'Cainã', age: 905, ref: '5:9–11' },
        { n: 'Cainã', b: 325, d: 1235, f: 70, son: 'Maalalel', age: 910, ref: '5:12–14' },
        { n: 'Maalalel', b: 395, d: 1290, f: 65, son: 'Jarede', age: 895, ref: '5:15–17' },
        { n: 'Jarede', b: 460, d: 1422, f: 162, son: 'Enoque', age: 962, ref: '5:18–20' },
        { n: 'Enoque', b: 622, d: 987, f: 65, son: 'Matusalém', age: 365, ref: '5:21–24', tomado: true },
        { n: 'Matusalém', b: 687, d: 1656, f: 187, son: 'Lameque', age: 969, ref: '5:25–27' },
        { n: 'Lameque', b: 874, d: 1651, f: 182, son: 'Noé', age: 777, ref: '5:28–31' },
        { n: 'Noé', b: 1056, d: 2006, f: 500, son: 'Sem, Cam e Jafé', age: 950, ref: '5:32', nota: 'A morte de Noé não está no cap. 5: a fórmula se interrompe e ela só aparece em 9:29.' }
      ];

      var W = 1000, ROW = 34, Y0 = 84, X0 = 170, X1 = 975, YEAR = 2050;
      var K = (X1 - X0) / YEAR;
      function X(y) { return X0 + y * K; }
      var H = Y0 + P.length * ROW + 46;

      var wrap = VK.html('div', { style: { overflowX: 'auto', WebkitOverflowScrolling: 'touch', position: 'relative' } }, el);
      var svg = VK.svg(wrap, W, H, { label: 'Linha do tempo das vidas de Adão a Noé, em anos desde a criação', maxHeight: 'none' });
      svg.style.minWidth = '860px';
      VK.svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: th.card }, svg);
      var tip = VK.tooltip(wrap);

      /* sobreposição: anos em que duas vidas coincidiram */
      function overlaps(p) {
        var out = [];
        P.forEach(function (q) {
          if (q === p) return;
          var from = Math.max(p.b, q.b), to = Math.min(p.d, q.d);
          if (from < to) out.push({ q: q, years: to - from });
        });
        return out;
      }

      var rowsEl = [];
      var info = null;

      function dim(p) {
        var ov = overlaps(p).map(function (o) { return o.q; });
        rowsEl.forEach(function (r, i) {
          var on = P[i] === p || ov.indexOf(P[i]) >= 0;
          r.setAttribute('opacity', (!p || on) ? 1 : 0.22);
        });
      }

      function desc(p) {
        var ov = overlaps(p).map(function (o) { return o.q.n + ' (' + o.years + ' anos)'; });
        var tomado = p.tomado ? ' Foi <b>tomado</b> por Deus, e não morreu (' + ver('5:24') + ').' : '';
        return '<b>' + p.n + '</b> (' + ver(p.ref.split('–')[0], 'Gn ' + p.ref) + '): nasceu no ano ' + p.b + ' e morreu no ano ' + p.d + '. Gerou ' + p.son + ' aos ' + p.f + ' anos. Viveu ' + p.age + ' anos.' + tomado +
          (p.nota ? '<br><i>' + p.nota + '</i>' : '') +
          '<br>Viveu ao mesmo tempo que: ' + (ov.length ? ov.join(', ') : 'ninguém') + '.';
      }

      var INTRO = '<b>Quem viveu ao mesmo tempo que quem?</b> Clique numa barra: ficam acesas as vidas que coincidiram com ela. <b>Destaques:</b> Enoque (365 anos) é “tomado” sem morrer (' + ver('5:24') + '); Matusalém (969 anos) morre no ano do dilúvio (1656).';

      /* eixo de anos */
      for (var yr = 0; yr <= 2000; yr += 250) {
        VK.svgEl('line', { x1: X(yr), y1: Y0 - 10, x2: X(yr), y2: Y0 + P.length * ROW, stroke: th.line, 'stroke-width': 1, 'stroke-dasharray': '2 4' }, svg);
        VK.svgEl('text', { x: X(yr), y: H - 14, 'text-anchor': 'middle', 'font-size': 13, fill: th.muted, text: String(yr) }, svg);
      }
      VK.svgEl('text', { x: X0, y: Y0 - 18, 'font-size': 13, fill: th.muted, text: 'anos desde a criação →' }, svg);

      /* dilúvio */
      var xf = X(1656);
      VK.svgEl('line', { x1: xf, y1: Y0 - 14, x2: xf, y2: Y0 + P.length * ROW + 4, stroke: rust, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, svg);
      VK.svgEl('text', { x: xf + 6, y: Y0 - 18, 'font-size': 14, 'font-weight': 700, fill: rust, text: 'Dilúvio · ano 1656' }, svg);

      P.forEach(function (p, i) {
        var y = Y0 + i * ROW;
        var g = VK.svgEl('g', { 'data-click': '' }, svg);
        VK.svgEl('text', { x: 158, y: y + 19, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: th.ink, text: p.n }, g);
        var w = (p.d - p.b) * K;
        var bar;
        if (p.tomado) {
          bar = VK.svgEl('rect', { x: X(p.b), y: y + 6, width: w, height: 18, rx: 4, fill: 'none', stroke: gold, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g);
          VK.svgEl('text', { x: X(p.d) + 8, y: y + 20, 'font-size': 13, 'font-weight': 700, fill: gold, text: '↑ tomado' }, g);
        } else {
          bar = VK.svgEl('rect', { x: X(p.b), y: y + 6, width: w, height: 18, rx: 4, fill: gold, 'fill-opacity': 0.85 }, g);
        }
        VK.svgEl('circle', { cx: X(p.b), cy: y + 15, r: 3.5, fill: th.ink }, g);
        rowsEl.push(g);

        function open(ev) {
          info.set(desc(p));
          dim(p);
          tip.show(desc(p), ev.clientX, ev.clientY);
        }
        g.addEventListener('pointerdown', open);
        g.addEventListener('pointerleave', function () { tip.hide(); });
      });

      info = VK.infoBox(el, INTRO);
      wireVerses(el, ctx);

      /* notas */
      VK.html('p', {
        style: { margin: '8px 2px 0', font: '13px/1.5 var(--font-ui, system-ui, sans-serif)', color: th.muted },
        text: 'Números do texto hebraico tradicional; a Septuaginta e o Pentateuco Samaritano têm números diferentes (o capítulo 5 explica isso). Em telas estreitas, deslize a linha do tempo para o lado para ver até Noé.'
      }, el);

      return function () {};
    }
  });
})();
