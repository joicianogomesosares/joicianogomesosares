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

  /* 1. Mapa: onde ficava o Éden? */
  VK.register(2, {
    id: 'onde-era-o-eden',
    title: 'Onde ficava o Éden?',
    caption: 'Tigre e Eufrates são rios reais; o resto é hipótese. Clique nos rios, nos pontos ou nos botões.',
    kind: 'mapa',
    render: function (el, ctx) {
      var th = VK.theme();
      var gold = th.dark ? '#d9a54e' : '#b07d2b';
      var rust = th.dark ? '#e0805a' : '#a4502f';
      var hyp = [];
      var K = 1;

      VK.controls(el, [
        { type: 'button', label: 'Tigre', onClick: function () { show('tigre'); } },
        { type: 'button', label: 'Eufrates', onClick: function () { show('eufrates'); } },
        { type: 'button', label: 'Pisom', onClick: function () { show('pisom'); } },
        { type: 'button', label: 'Giom', onClick: function () { show('giom'); } },
        { type: 'button', label: 'Havilá', onClick: function () { show('havila'); } },
        { type: 'button', label: 'Cuxe', onClick: function () { show('cuxe'); } },
        { type: 'button', label: 'Éden', onClick: function () { show('eden'); } },
        { type: 'toggle', label: 'Hipóteses', value: true, onChange: function (on) {
          hyp.forEach(function (n) { n.style.display = on ? '' : 'none'; });
        } }
      ]);

      var svg = VK.svg(el, 600, 400, { label: 'Mapa do Oriente Próximo com os rios do jardim do Éden', maxHeight: '62vh' });
      var m = VK.basemap(svg, [28, 22, 56, 42]);
      var P = m.project;
      var vb = svg.viewBox.baseVal;

      var riv = {};
      svg.querySelectorAll('[data-river]').forEach(function (p) { riv[p.getAttribute('data-river')] = p; });
      ['Tigre', 'Eufrates'].forEach(function (n) {
        if (!riv[n]) return;
        riv[n].setAttribute('stroke', gold);
        riv[n].setAttribute('stroke-width', 3.4);
      });
      if (riv.Nilo) {
        riv.Nilo.setAttribute('stroke', rust);
        riv.Nilo.setAttribute('stroke-width', 2.6);
        riv.Nilo.setAttribute('stroke-dasharray', '7 5');
      }

      /* ponto do rio mais próximo de uma coordenada (para pôr marcadores sobre a linha) */
      function nearest(path, lon, lat) {
        var t = P(lon, lat), L = path.getTotalLength(), best = [t[0], t[1]], bd = Infinity;
        for (var s = 0; s <= L; s += L / 500) {
          var q = path.getPointAtLength(s);
          var d = (q.x - t[0]) * (q.x - t[0]) + (q.y - t[1]) * (q.y - t[1]);
          if (d < bd) { bd = d; best = [q.x, q.y]; }
        }
        return best;
      }

      var pTig = riv.Tigre ? nearest(riv.Tigre, 43.1, 36.3) : P(43.1, 36.3);
      var pEuf = riv.Eufrates ? nearest(riv.Eufrates, 40.1, 35.3) : P(40.1, 35.3);
      var pNilo = riv.Nilo ? nearest(riv.Nilo, 32.5, 25.5) : P(32.5, 25.5);
      var pEden = P(45, 33.5);
      var rx = Math.abs(P(49, 33.5)[0] - P(41, 33.5)[0]) / 2;
      var ry = Math.abs(P(45, 29.5)[1] - P(45, 37.5)[1]) / 2;

      /* hipótese do Éden: área tracejada entre os dois rios reais */
      var gHyp = VK.svgEl('g', {}, svg);
      var ell = VK.svgEl('ellipse', {
        cx: pEden[0], cy: pEden[1], rx: rx, ry: ry, fill: gold, 'fill-opacity': 0.14,
        stroke: gold, 'stroke-width': 2, 'stroke-dasharray': '6 5', 'data-click': ''
      }, gHyp);
      ell.addEventListener('click', function () { show('eden'); });
      hyp.push(ell);

      var gMk = VK.svgEl('g', {}, svg);

      function mapText(x, y, s, anchor, click) {
        var t = VK.svgEl('text', {
          x: x, y: y, text: s, fill: th.ink, 'text-anchor': anchor || 'start', 'font-weight': 600,
          stroke: th.bg, 'stroke-width': 3, 'paint-order': 'stroke', 'stroke-linejoin': 'round',
          'class': 'vk-map-txt', 'data-click': ''
        }, gMk);
        if (click) t.addEventListener('click', function () { show(click); });
        return t;
      }
      function dotAt(p, fill, click) {
        var c = VK.svgEl('circle', { cx: p[0], cy: p[1], r: 6, fill: fill, stroke: th.bg, 'stroke-width': 2, 'class': 'vk-map-dot', 'data-click': '' }, gMk);
        if (click) c.addEventListener('click', function () { show(click); });
        return c;
      }

      dotAt(pTig, gold, 'tigre');
      mapText(pTig[0] + 10, pTig[1] - 8, 'Tigre', 'start', 'tigre');
      dotAt(pEuf, gold, 'eufrates');
      mapText(pEuf[0] - 10, pEuf[1] + 20, 'Eufrates', 'end', 'eufrates');
      hyp.push(dotAt(pNilo, rust, 'giom'));
      hyp.push(mapText(pNilo[0] + 10, pNilo[1] + 4, 'Giom? (Nilo)', 'start', 'giom'));
      hyp.push(dotAt(pEden, gold, 'eden'));
      hyp.push(mapText(pEden[0], pEden[1] + ry + 18, 'Éden? (hipótese)', 'middle', 'eden'));

      var sel = VK.svgEl('circle', { cx: 0, cy: 0, r: 13, fill: 'none', stroke: th.ink, 'stroke-width': 2, 'stroke-dasharray': '3 3', 'pointer-events': 'none' }, gMk);
      sel.style.display = 'none';

      var INTRO = '<b>Onde ficava o Éden?</b> O texto não dá um ponto exato. Dos quatro rios, só o Tigre e o Eufrates são reconhecidos com segurança; o que está tracejado é hipótese. Clique num rio, num ponto ou num botão.';

      var T = {
        tigre: { pt: pTig, html: '<b>Tigre</b>: rio real. O capítulo diz que ele “corre a leste da Assíria” (Gn 2:14). ' + ver('2:14') + '.<br>Ele é um dos quatro braços do rio que sai do Éden para regar o jardim (2:10). ' + ver('2:10') },
        eufrates: { pt: pEuf, html: '<b>Eufrates</b>: rio real, o quarto braço (2:14). ' + ver('2:14') + '.' },
        pisom: { pt: null, html: '<b>Pisom</b>: o primeiro braço. Rodeia “toda a terra de Havilá, onde há ouro” (2:11). <b>O capítulo diz que não é possível identificá-lo com certeza.</b> ' + ver('2:11') },
        giom: { pt: pNilo, html: '<b>Giom</b>: o segundo braço. Rodeia “toda a terra de Cuxe” (2:13). <b>Hipótese</b> (tracejado): o historiador judeu Josefo achava que o Giom era o Nilo. O capítulo diz que o Giom não pode ser identificado com certeza. Um detalhe para quem lia em Israel: Giom também é o nome da fonte de Jerusalém, onde Salomão foi ungido rei (1 Rs 1:33). ' + ver('2:13') },
        havila: { pt: null, html: '<b>Havilá</b>: a terra do ouro. O ouro “é bom”, e ali há também resina perfumada (bdélio) e pedra de ônix (2:11–12). O capítulo não diz onde ficava Havilá. ' + ver('2:11', 'Gn 2:11–12') },
        cuxe: { pt: null, html: '<b>Cuxe</b>: a terra que o Giom rodeia (2:13). “Cuxe” costuma ser a Etiópia, mas também havia um povo chamado Cuxe na Mesopotâmia. Por isso a localização fica em aberto. ' + ver('2:13') },
        eden: { pt: pEden, html: '<b>Éden</b>: o jardim foi plantado “no Éden [na terra das delícias], no oriente” (2:8). O nome pode vir do sumério <i>edin</i>, “planície”, ou da raiz hebraica para “delícia, abundância” (cap. 2). O capítulo não põe o Éden num ponto do mapa.<br><b>Hipótese</b> (área tracejada): uma leitura comum põe o Éden na região dos dois grandes rios, Tigre e Eufrates. O próprio capítulo diz que a geografia é provavelmente <i>simbólica</i>: o Éden está na fonte de todo o mundo conhecido. ' + ver('2:8') }
      };

      var info = VK.infoBox(el, INTRO);

      function show(k) {
        var t = T[k];
        info.set(t.html);
        if (t.pt) {
          sel.setAttribute('cx', t.pt[0]);
          sel.setAttribute('cy', t.pt[1]);
          sel.setAttribute('r', (13 * K).toFixed(2));
          sel.style.display = '';
        } else {
          sel.style.display = 'none';
        }
      }

      /* textos e marcadores acompanham o tamanho da tela (legíveis em 360 px) */
      function fit() {
        var w = svg.getBoundingClientRect().width;
        if (!w || !vb.width) return;
        K = vb.width / w;
        svg.querySelectorAll('.vk-map-txt').forEach(function (t) {
          var fs = 13 * K;
          t.setAttribute('font-size', fs.toFixed(2));
          t.setAttribute('stroke-width', (fs * 0.28).toFixed(2));
        });
        svg.querySelectorAll('.vk-map-dot').forEach(function (c) { c.setAttribute('r', (6.5 * K).toFixed(2)); });
        sel.setAttribute('r', (13 * K).toFixed(2));
      }

      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      if (ro) ro.observe(svg);
      fit();
      wireVerses(el, ctx);
      return function () { if (ro) ro.disconnect(); };
    }
  });

  /* 2. O jardim como santuário: camadas concêntricas */
  VK.register(2, {
    id: 'jardim-santuario',
    title: 'O jardim como santuário',
    caption: 'Em cima, o jardim do Éden; embaixo, o santuário. Clique numa camada ou na porta voltada para o oriente.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var gold = th.dark ? '#d9a54e' : '#b07d2b';
      var fills = th.dark ? ['#323b2c', '#41402c', '#4d3f22'] : ['#e3e6cc', '#eee1bd', '#e6c98a'];
      var edge = '#8c8273';
      var cx = 215, W = 470, H = 700;

      var svg = VK.svg(el, W, H, { label: 'Camadas do jardim do Éden e do santuário, com a entrada voltada para o oriente', maxHeight: '80vh' });
      VK.svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: th.card }, svg);
      var G = [[], [], [], []];

      var INTRO = '<b>O jardim como santuário.</b> O capítulo diz que o Éden é descrito com o vocabulário do santuário de Israel. A divisão em camadas é um recurso didático: o capítulo compara os elementos citados (rios, ouro e ônix, árvores, querubins, verbos de serviço), não camada por camada. Clique numa camada.';

      var TXT = [
        '<b>Mundo (Éden) · Átrio (santuário).</b> “Um rio saía do Éden para regar o jardim, e dali se dividia em quatro braços” (' + ver('2:10') + '). Os rios cercam terras com ouro, resina e ônix (' + ver('2:11', 'Gn 2:11–12') + '). O capítulo não fala de átrio. O paralelo que ele traça para esta camada é o rio: o rio do Éden lembra o rio que sai do Templo em Ezequiel 47 e o rio da água da vida em Apocalipse 22.',
        '<b>Jardim cercado · Santo.</b> O jardim era “cercado” e irrigado (' + ver('2:8') + '). Nele o ser humano foi posto “para o cultivar e guardar” (' + ver('2:15') + '): são as mesmas palavras do serviço dos sacerdotes no santuário, os verbos do serviço dos levitas (Nm 3:7–8). O ouro e o ônix de Havilá são materiais do Tabernáculo e das vestes do sumo sacerdote (Êx 28:9, 20).',
        '<b>Árvores no centro · Santo dos Santos.</b> “No meio do jardim estavam a árvore da vida e a árvore do conhecimento do bem e do mal” (' + ver('2:9') + '). O capítulo aproxima a árvore da vida ao candelabro de sete braços, que tinha forma de árvore (Êx 25:31–36). E Deus “passeia” no jardim (' + ver('3:8') + '), o mesmo verbo da presença de Deus no Tabernáculo (Lv 26:12). No santuário, o centro é o Santo dos Santos, onde estão os querubins da arca.',
        '<b>A entrada voltada para o oriente.</b> A entrada do jardim fica ao oriente e é guardada por querubins (' + ver('3:24') + '). A entrada do Tabernáculo e do Templo também dava para o oriente, e querubins eram bordados no véu e esculpidos sobre a arca.'
      ];

      function show(i) {
        G.forEach(function (arr, k) {
          arr.forEach(function (e) { e.setAttribute('opacity', (i < 0 || k === i) ? 1 : 0.45); });
        });
        info.set(i < 0 ? INTRO : TXT[i]);
      }

      var blocks = [
        { cy: 200, title: 'O jardim do Éden', lab: ['O mundo', 'O jardim', ['Árvores', 'da vida']] },
        { cy: 540, title: 'O santuário (Tabernáculo e Templo)', lab: ['Átrio', 'Santo', ['Santo dos', 'Santos']] }
      ];

      blocks.forEach(function (b) {
        var cy = b.cy;
        VK.svgEl('text', { x: 14, y: cy - 176, text: b.title, 'font-size': 16, 'font-weight': 700, fill: th.ink }, svg);

        [150, 100, 50].forEach(function (r, i) {
          var c = VK.svgEl('circle', {
            cx: cx, cy: cy, r: r, fill: fills[i], stroke: i === 2 ? gold : edge,
            'stroke-width': i === 2 ? 2 : 1.4, 'data-click': ''
          }, svg);
          c.addEventListener('click', function () { show(i); });
          G[i].push(c);
        });

        [0, 1].forEach(function (i) {
          var t = VK.svgEl('text', {
            x: cx, y: (i === 0 ? cy - 120 : cy - 70), 'text-anchor': 'middle', 'font-size': 14,
            'font-weight': 700, fill: th.ink, text: b.lab[i], 'data-click': ''
          }, svg);
          t.addEventListener('click', function () { show(i); });
          G[i].push(t);
        });

        var c3 = b.lab[2];
        c3.forEach(function (s, j) {
          var t = VK.svgEl('text', {
            x: cx, y: cy - 2 + j * 17, 'text-anchor': 'middle', 'font-size': 13.5,
            'font-weight': 700, fill: th.ink, text: s, 'data-click': ''
          }, svg);
          t.addEventListener('click', function () { show(2); });
          G[2].push(t);
        });

        var door = VK.svgEl('rect', { x: cx + 142, y: cy - 10, width: 16, height: 20, rx: 3, fill: gold, 'data-click': '' }, svg);
        var d1 = VK.svgEl('text', { x: cx + 166, y: cy - 1, 'font-size': 13, fill: th.ink, text: 'oriente', 'data-click': '' }, svg);
        var d2 = VK.svgEl('text', { x: cx + 166, y: cy + 15, 'font-size': 13, 'font-weight': 700, fill: th.ink, text: 'querubins', 'data-click': '' }, svg);
        [door, d1, d2].forEach(function (e) {
          e.addEventListener('click', function () { show(3); });
          G[3].push(e);
        });
      });

      var info = VK.infoBox(el, INTRO);
      wireVerses(el, ctx);
      return function () {};
    }
  });
})();
