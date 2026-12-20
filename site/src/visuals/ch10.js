(function () {
  'use strict';
  var C = VK.colors;
  var RAMO = {
    jafe: { nome: 'Jafé', cor: C.japheth, desc: 'povos do norte e das ilhas' },
    cam: { nome: 'Cam', cor: C.ham, desc: 'Egito, Cuxe, Canaã e as cidades da Mesopotâmia' },
    sem: { nome: 'Sem', cor: C.shem, desc: 'Elão, Assíria, Arã e a linhagem de Héber' }
  };
  var CERT = { alta: 'Alta', media: 'Média', baixa: 'Baixa', incerta: 'Local desconhecido' };
  /* Controles e caixa de texto usam variáveis CSS: fixamos as do tema atual neste visual. */
  function temaEl(el, th) {
    el.style.setProperty('--ink', th.ink);
    el.style.setProperty('--surface', th.card);
    el.style.setProperty('--line', th.line);
    el.style.setProperty('--accent', C.gold);
    el.style.setProperty('--muted', th.muted);
  }
  var HEB_FONT = "'Frank Ruhl Libre','SBL Hebrew','Noto Serif Hebrew','Times New Roman',serif";
  var VISTAS = {
    todo: { nome: 'Mapa completo', v: [10, 10, 60, 46] },
    mesop: { nome: 'Mesopotâmia e Irã', v: [36, 28, 52, 40] },
    anat: { nome: 'Anatólia e Mediterrâneo', v: [12, 30, 46, 47] },
    arabia: { nome: 'Arábia e Nilo', v: [18, 10, 54, 32] }
  };

  /* ---------- Mapa ---------- */
  function pt(nome, heb, ramo, lon, lat, certeza, vref, ident, dx, dy, anc) {
    return { nome: nome, heb: heb, ramo: ramo, lon: lon, lat: lat, certeza: certeza, vref: vref, ident: ident, dx: dx || 0, dy: dy || 0, anc: anc || 'start' };
  }
  var PONTOS = [
    pt('Gômer', 'גֹּמֶר', 'jafe', 34, 45, 'alta', '10:2', 'Os cimérios, nômades das estepes ao norte do mar Negro. Identificação segura: o nome aparece em textos assírios.', 0, -12, 'middle'),
    pt('Madai', 'מָדַי', 'jafe', 48.5, 35, 'alta', '10:2', 'Os medos, no noroeste do Irã.', 10, 0, 'start'),
    pt('Javã', 'יָוָן', 'jafe', 27.1, 38.4, 'alta', '10:4', 'Os jônios, ou seja, os gregos. Em hebraico moderno, Yavan ainda quer dizer "Grécia".', -10, -3, 'end'),
    pt('Tubal', 'תֻּבַל', 'jafe', 35, 38.5, 'media', '10:2', 'Povo da Anatólia (o texto não dá mais detalhes).', 4, -12, 'middle'),
    pt('Meseque', 'מֶשֶׁךְ', 'jafe', 32, 39, 'media', '10:2', 'Povo da Anatólia (o texto não dá mais detalhes).', -6, -12, 'end'),
    pt('Asquenaz', 'אַשְׁכְּנַז', 'jafe', 40, 44, 'media', '10:3', 'Provavelmente os citas. Na Idade Média, os judeus aplicaram o nome à Alemanha.', 8, -6, 'start'),
    pt('Quitim', 'כִּתִּים', 'jafe', 33.6, 34.9, 'alta', '10:4', 'A cidade de Cítio, em Chipre. Depois o nome passou a designar os povos do ocidente.', 8, 4, 'start'),
    pt('Dodanim', 'דֹּדָנִים', 'jafe', 28, 36.2, 'media', '10:4', 'Provavelmente os habitantes de Rodes. Em hebraico, d e r são quase iguais, e um copista podia trocá-las.', -8, -4, 'end'),
    pt('Cuxe', 'כּוּשׁ', 'cam', 33, 19, 'alta', '10:6', 'A Núbia (atual Sudão), ao sul do Egito.', 12, 0, 'start'),
    pt('Mizraim', 'מִצְרַיִם', 'cam', 31, 27, 'alta', '10:6', 'O Egito. A forma parece um dual: "os dois Egitos".', -12, 0, 'end'),
    pt('Pute', 'פּוּט', 'cam', 20, 31, 'media', '10:6', 'Provavelmente a Líbia.', 0, 14, 'middle'),
    pt('Caftor', 'כַּפְתֹּר', 'cam', 24.9, 35.2, 'alta', '10:14', 'O povo de Caftor, que é Creta. Os caftoreus são filhos de Mizraim.', -10, -6, 'end'),
    pt('Canaã', 'כְּנַעַן', 'cam', 35, 32, 'alta', '10:6', 'A terra de Israel e da Fenícia antes da chegada de Israel.', 10, 12, 'start'),
    pt('Sidom', 'צִידוֹן', 'cam', 35.37, 33.56, 'alta', '10:15', 'Cidade fenícia; o primogênito de Canaã.', 10, -6, 'start'),
    pt('Babel', 'בָּבֶל', 'cam', 44.42, 32.54, 'alta', '10:10', 'Babilônia. Em acadiano, Bab-ili quer dizer "porta de deus".', 10, 4, 'start'),
    pt('Ereque', 'אֶרֶךְ', 'cam', 45.64, 31.32, 'alta', '10:10', 'Uruk, no sul do Iraque: uma das primeiras grandes cidades, onde surgiu a escrita cuneiforme.', 10, 12, 'start'),
    pt('Acade', 'אַכַּד', 'cam', 43.6, 34.3, 'incerta', '10:10', 'Capital do império de Sargão. Os arqueólogos ainda não a encontraram. A posição no mapa é só aproximada, no centro do Iraque.', -10, -6, 'end'),
    pt('Nínive', 'נִינְוֵה', 'cam', 43.15, 36.36, 'alta', '10:11', 'A grande capital da Assíria, em frente à atual Mossul.', -12, -10, 'end'),
    pt('Calá', 'כָּלַח', 'cam', 43.33, 36.1, 'alta', '10:11', 'Hoje chamada Nimrud, por causa da tradição sobre Ninrode.', 12, -3, 'start'),
    pt('Elão', 'עֵילָם', 'sem', 48.5, 32, 'alta', '10:22', 'No sudoeste do atual Irã. Os elamitas falavam língua não semítica, mas estão sob Sem.', 12, 0, 'start'),
    pt('Assur', 'אַשּׁוּר', 'sem', 43.26, 35.46, 'alta', '10:22', 'A Assíria. Suas cidades, porém, foram construídas por Ninrode, que é de Cam.', 12, 12, 'start'),
    pt('Arã', 'אֲרָם', 'sem', 38, 35, 'alta', '10:22', 'Os arameus. O aramaico, a língua deles, foi a língua que Jesus falava.', -10, -3, 'end'),
    pt('Lude', 'לוּד', 'sem', 28, 38.5, 'baixa', '10:22', 'Talvez a Lídia, na Anatólia.', 12, -8, 'start'),
    pt('Sabá', 'שְׁבָא', 'sem', 45.3, 15.4, 'alta', '10:28', 'O reino do sul da Arábia cuja rainha visitou Salomão (1 Rs 10). Aparece também sob Cam (10:7).', -10, 0, 'end'),
    pt('Hazarmavé', 'חֲצַרְמָוֶת', 'sem', 48.8, 15.9, 'alta', '10:26', 'O Hadramaute, região do Iêmen que tem esse nome até hoje.', 10, -2, 'start'),
    pt('Ofir', 'אוֹפִיר', 'sem', 52, 17, 'incerta', '10:29', 'Localização debatida: o texto não diz onde ficava. Aqui o marcador é só uma referência, não uma identificação.', 0, -12, 'middle')
  ];
  var TARSIS = { nome: 'Társis', heb: 'תַּרְשִׁישׁ', ramo: 'jafe', lat: 37, certeza: 'baixa', vref: '10:4',
    ident: 'Talvez Tartessos, no sul da Espanha: fica fora deste mapa, a oeste. Foi para lá que Jonas quis fugir (Jn 1:3).' };

  function detalhePonto(p) {
    var heb = '<span lang="he" style="font-family:' + HEB_FONT + ';font-size:1.1em">' + p.heb + '</span>';
    return '<strong>' + p.nome + '</strong> ' + heb + ' · ramo de ' + RAMO[p.ramo].nome +
      '<br>' + p.ident +
      '<br><em>Certeza:</em> ' + CERT[p.certeza] + ' · <a href="#" data-verse="' + p.vref + '">Gn ' + p.vref + '</a>';
  }

  VK.register(10, {
    id: 'mapa-das-nacoes',
    title: 'O mapa das nações',
    caption: 'Onde ficavam os povos que Gênesis 10 identifica, coloridos pelos três ramos. Toque num marcador para ver o que o texto diz.',
    kind: 'mapa',
    render: function (el, ctx) {
      var th = VK.theme();
      temaEl(el, th);
      var svg = VK.svg(el, 1000, 700, { label: 'Mapa dos povos de Gênesis 10' });
      var bm = VK.basemap(svg, null);
      var layers = {};
      Object.keys(RAMO).forEach(function (r) { layers[r] = VK.svgEl('g', { 'data-ramo': r }, svg); });
      var items = [];
      var vb = [0, 0, 1000, 700], cur = 'todo', labelsOn = (svg.clientWidth || window.innerWidth) >= 560;
      var info;

      /* Társis: seta na borda oeste, porque fica fora do recorte */
      var arrowG = VK.svgEl('g', { 'data-click': '1' }, layers.jafe);
      var arrow = {
        line: VK.svgEl('line', { stroke: RAMO.jafe.cor, 'stroke-width': 2, 'stroke-linecap': 'round' }, arrowG),
        head: VK.svgEl('polygon', { fill: RAMO.jafe.cor }, arrowG),
        t1: VK.svgEl('text', { 'dominant-baseline': 'middle', fill: th.ink, stroke: th.card, 'stroke-width': 3, 'paint-order': 'stroke', 'stroke-linejoin': 'round', text: 'Társis (talvez Tartessos)' }, arrowG),
        t2: VK.svgEl('text', { 'dominant-baseline': 'middle', fill: th.muted, stroke: th.card, 'stroke-width': 3, 'paint-order': 'stroke', 'stroke-linejoin': 'round', text: 'no sul da Espanha, fora do mapa' }, arrowG)
      };
      arrowG.addEventListener('click', function () { info.set(detalhePonto(TARSIS)); });

      PONTOS.forEach(function (p) {
        var xy = bm.project(p.lon, p.lat);
        var g = VK.svgEl('g', { 'data-click': '1' }, layers[p.ramo]);
        var cor = RAMO[p.ramo].cor;
        var c = VK.svgEl('circle', {
          cx: xy[0], cy: xy[1], r: 5, stroke: cor, 'stroke-width': 2, 'pointer-events': 'all',
          fill: (p.certeza === 'baixa' || p.certeza === 'incerta') ? 'none' : cor,
          'fill-opacity': p.certeza === 'media' ? 0.5 : 1
        }, g);
        var t = VK.svgEl('text', {
          x: xy[0], y: xy[1], 'text-anchor': p.anc, 'dominant-baseline': 'middle', fill: th.ink,
          stroke: th.card, 'stroke-width': 3, 'paint-order': 'stroke', 'stroke-linejoin': 'round', text: p.nome
        }, g);
        items.push({ p: p, x: xy[0], y: xy[1], c: c, t: t });
        g.addEventListener('click', function () { info.set(detalhePonto(p)); });
      });

      function fit() {
        var w = svg.clientWidth;
        if (!w) return;
        var s = w / vb[2];
        items.forEach(function (it) {
          var dash = it.p.certeza === 'baixa' || it.p.certeza === 'incerta';
          it.c.setAttribute('r', (5.5 / s).toFixed(2));
          it.c.setAttribute('stroke-width', (2 / s).toFixed(2));
          it.c.setAttribute('stroke-dasharray', dash ? ((3 / s).toFixed(2) + ' ' + (2 / s).toFixed(2)) : 'none');
          it.t.setAttribute('x', (it.x + it.p.dx / s).toFixed(2));
          it.t.setAttribute('y', (it.y + it.p.dy / s).toFixed(2));
          it.t.setAttribute('font-size', (12.5 / s).toFixed(2));
          it.t.setAttribute('stroke-width', (3 / s).toFixed(2));
          it.t.style.display = labelsOn ? '' : 'none';
        });
        var ay = bm.project(10, TARSIS.lat)[1], ax = vb[0];
        arrowG.style.display = VISTAS[cur].v[0] <= 12 ? '' : 'none';
        arrow.line.setAttribute('x1', (ax + 16 / s).toFixed(2)); arrow.line.setAttribute('y1', ay.toFixed(2));
        arrow.line.setAttribute('x2', (ax + 44 / s).toFixed(2)); arrow.line.setAttribute('y2', ay.toFixed(2));
        arrow.head.setAttribute('points', [
          (ax + 3 / s).toFixed(2) + ',' + ay.toFixed(2),
          (ax + 16 / s).toFixed(2) + ',' + (ay - 6 / s).toFixed(2),
          (ax + 16 / s).toFixed(2) + ',' + (ay + 6 / s).toFixed(2)
        ].join(' '));
        arrow.t1.setAttribute('x', (ax + 50 / s).toFixed(2)); arrow.t1.setAttribute('y', (ay - 5 / s).toFixed(2));
        arrow.t2.setAttribute('x', (ax + 50 / s).toFixed(2)); arrow.t2.setAttribute('y', (ay + 9 / s).toFixed(2));
        [arrow.t1, arrow.t2].forEach(function (t) {
          t.setAttribute('font-size', (12 / s).toFixed(2));
          t.setAttribute('stroke-width', (3 / s).toFixed(2));
          t.style.display = labelsOn ? '' : 'none';
        });
      }

      function setView(key) {
        cur = key;
        var v = VISTAS[key].v;
        var a = bm.project(v[0], v[3]), b = bm.project(v[2], v[1]);
        vb = [a[0], a[1], b[0] - a[0], b[1] - a[1]];
        svg.setAttribute('viewBox', vb.map(function (n) { return n.toFixed(1); }).join(' '));
        fit();
      }

      VK.controls(el, [
        { type: 'toggle', id: 'jafe', label: 'Jafé (azul)', value: true, onChange: function (on) { layers.jafe.style.display = on ? '' : 'none'; } },
        { type: 'toggle', id: 'cam', label: 'Cam (terracota)', value: true, onChange: function (on) { layers.cam.style.display = on ? '' : 'none'; } },
        { type: 'toggle', id: 'sem', label: 'Sem (verde)', value: true, onChange: function (on) { layers.sem.style.display = on ? '' : 'none'; } },
        { type: 'toggle', id: 'nomes', label: 'Nomes', value: labelsOn, onChange: function (on) { labelsOn = on; fit(); } },
        {
          type: 'select', id: 'vista', label: 'Vista', value: 'todo',
          options: Object.keys(VISTAS).map(function (k) { return { value: k, label: VISTAS[k].nome }; }),
          onChange: setView
        }
      ]);

      var legenda = VK.html('p', { class: 'vk-hint-legenda' }, el);
      legenda.style.cssText = 'margin:6px 0 0;font:13px/1.5 var(--font-ui, system-ui, sans-serif);color:' + th.muted;
      legenda.innerHTML =
        '<span style="color:' + RAMO.jafe.cor + '">●</span> Jafé: povos do norte e das ilhas &nbsp; ' +
        '<span style="color:' + RAMO.cam.cor + '">●</span> Cam: Egito, Cuxe, Canaã, Mesopotâmia &nbsp; ' +
        '<span style="color:' + RAMO.sem.cor + '">●</span> Sem: Elão, Assíria, Arã, Arábia<br>' +
        'Cheio: identificação segura · mais claro: provável · tracejado: incerta ou local desconhecido';

      info = VK.infoBox(el, '<strong>Esta tabela não é uma classificação de "raças".</strong> Ela organiza os povos por <b>famílias</b>, <b>línguas</b>, <b>terras</b> e <b>nações</b> (<a href="#" data-verse="10:5">Gn 10:5</a>, 20 e 31). Toque num marcador para ver o nome hebraico, a identificação e o grau de certeza.');
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var parts = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+parts[0], +parts[1]);
      });

      var ro = new ResizeObserver(function () { fit(); });
      ro.observe(svg);
      setView('todo');
      return function () { ro.disconnect(); };
    }
  });

  /* ---------- Árvore ---------- */
  function P(n, r, v, d, kids) { return { n: n, r: r, t: 'p', v: v, vt: 'Gn ' + v, d: d || '', kids: kids || [], open: false }; }
  function L(n, r, v, d, kids) { return { n: n, r: r, t: 'c', v: v, vt: 'Gn ' + v, d: d || '', kids: kids || [], open: false }; }
  function R(n, r, vt, v, d, kids) { return { n: n, r: r, t: 'ramo', v: v, vt: vt, d: d, kids: kids, open: false }; }
  function H(node) { node.hl = true; return node; }

  function construirArvore() {
    var sem = R('Sem', 'sem', 'Gn 10:21–31', '10:21', 'Elão, Assíria, Arã e a linhagem de Héber, de quem virá Abraão (26 nomes).', [
      P('Elão', 'sem', '10:22', 'No sudoeste do atual Irã. Língua não semítica, mas está sob Sem.'),
      P('Assur', 'sem', '10:22', 'A Assíria. Suas cidades foram construídas por Ninrode, que é de Cam (10:11).'),
      P('Arfaxade', 'sem', '10:22', 'Antepassado de Abraão (identificação incerta).', [
        P('Salá', 'sem', '10:24', '', [
          H(P('Héber', 'sem', '10:24', 'Bisneto de Sem. O nome dá origem a "hebreu" (ivri): a raiz quer dizer "atravessar", talvez "o que veio do outro lado" do rio (Gn 14:13).', [
            H(P('Pelegue', 'sem', '10:25', '"Divisão": "nos seus dias a terra foi dividida". Provavelmente a dispersão de Babel (11:1–9). Outras leituras: canais de irrigação.')),
            P('Joctã', 'sem', '10:25', 'Irmão de Pelegue. Gerou 13 filhos, ancestrais de povos do sul da Arábia (10:26–29).', [
              P('Almodá', 'sem', '10:26'),
              P('Selefe', 'sem', '10:26'),
              P('Hazarmavé', 'sem', '10:26', 'O Hadramaute, região do Iêmen que tem esse nome até hoje.'),
              P('Jerá', 'sem', '10:26'),
              P('Adorão', 'sem', '10:27'),
              P('Uzal', 'sem', '10:27'),
              P('Dicla', 'sem', '10:27'),
              P('Obal', 'sem', '10:28'),
              P('Abimael', 'sem', '10:28'),
              P('Sabá', 'sem', '10:28', 'Reino cuja rainha visitou Salomão (1 Rs 10). Também aparece sob Cam (10:7).'),
              P('Ofir', 'sem', '10:29', 'Terra famosa pelo seu ouro (1 Rs 9:28). Localização debatida.'),
              P('Havilá', 'sem', '10:29', 'Também aparece sob Cam (10:7).'),
              P('Jobabe', 'sem', '10:29'),
              L('Messa', 'sem', '10:30', 'Início da região onde viviam (10:30).'),
              L('Sefar', 'sem', '10:30', 'Na direção de Sefar.'),
              L('Montanhas do oriente', 'sem', '10:30', 'Até a região montanhosa do oriente.')
            ])
          ]))
        ])
      ]),
      P('Lude', 'sem', '10:22', 'Talvez a Lídia, na Anatólia.'),
      P('Arã', 'sem', '10:22', 'Os arameus. O aramaico, a língua deles, se tornou a língua internacional do Oriente Próximo e foi a língua que Jesus falava.', [
        P('Uz', 'sem', '10:23'), P('Hul', 'sem', '10:23'), P('Geter', 'sem', '10:23'), P('Más', 'sem', '10:23')
      ])
    ]);

    var cam = R('Cam', 'cam', 'Gn 10:6–20', '10:6', 'Egito, Cuxe, Canaã e os impérios da Mesopotâmia (30 nomes).', [
      P('Cuxe', 'cam', '10:6', 'A Núbia (atual Sudão). Como Cuxe gerou Ninrode, ligado à Mesopotâmia, alguns estudiosos pensam num outro "Cuxe", ligado aos cassitas.', [
        P('Sebá', 'cam', '10:7'),
        P('Havilá', 'cam', '10:7', 'Também aparece sob Sem (10:29).'),
        P('Sabtá', 'cam', '10:7'),
        P('Raamá', 'cam', '10:7', '', [
          P('Sabá', 'cam', '10:7', 'Também aparece sob Sem (10:28).'),
          P('Dedã', 'cam', '10:7')
        ]),
        P('Sabtecá', 'cam', '10:7'),
        H(P('Ninrode', 'cam', '10:8', 'O primeiro "valente" (gibbor) na terra (10:8). Caçador "diante do SENHOR" (10:9): pode ser elogio ou "contra o SENHOR". O nome soa como "vamos nos rebelar". Não há um rei identificado com certeza.', [
          L('Babel', 'cam', '10:10', 'Babilônia. Em acadiano, "porta de deus".'),
          L('Ereque', 'cam', '10:10', 'Uruk, no sul do Iraque.'),
          L('Acade', 'cam', '10:10', 'Capital de Sargão; ainda não encontrada.'),
          L('Calné', 'cam', '10:10', 'Cidade desconhecida. Muitos estudiosos leem as consoantes como "e todas elas".'),
          L('Terra de Sinar', 'cam', '10:10', 'O sul da Mesopotâmia.'),
          L('Nínive', 'cam', '10:11', 'A grande capital da Assíria.'),
          L('Reobote-Ir', 'cam', '10:11'),
          L('Calá', 'cam', '10:11', 'Hoje Nimrud.'),
          L('Resém', 'cam', '10:12', 'Entre Nínive e Calá: "essa é a grande cidade".')
        ]))
      ]),
      P('Mizraim', 'cam', '10:6', 'O Egito.', [
        P('Ludeus', 'cam', '10:13'),
        P('Anameus', 'cam', '10:13'),
        P('Leabeus', 'cam', '10:13'),
        P('Naftueus', 'cam', '10:13'),
        P('Patruseus', 'cam', '10:14'),
        P('Casluítas', 'cam', '10:14', 'De onde, segundo o texto, saíram os filisteus.', [
          L('Filisteus', 'cam', '10:14', 'Povos do mar, instalados na costa sul de Canaã por volta de 1175 a.C.')
        ]),
        P('Caftoreus', 'cam', '10:14', 'O povo de Caftor, que é Creta.')
      ]),
      P('Pute', 'cam', '10:6', 'Provavelmente a Líbia.'),
      P('Canaã', 'cam', '10:6', 'A terra de Israel e da Fenícia antes da chegada de Israel. Falavam língua semítica, mas estão sob Cam, provavelmente por causa do domínio político do Egito.', [
        P('Sidom', 'cam', '10:15', 'O primogênito de Canaã: a cidade fenícia.'),
        P('Hete', 'cam', '10:15', 'Os hititas (Gn 23).'),
        P('Jebuseus', 'cam', '10:16', 'Os habitantes de Jerusalém.'),
        P('Amorreus', 'cam', '10:16'),
        P('Girgaseus', 'cam', '10:16'),
        P('Heveus', 'cam', '10:17'),
        P('Arqueus', 'cam', '10:17'),
        P('Sineus', 'cam', '10:17'),
        P('Arvadeus', 'cam', '10:18'),
        P('Zemareus', 'cam', '10:18'),
        P('Hamateus', 'cam', '10:18'),
        L('Limites de Canaã', 'cam', '10:19', 'De Sidom, na direção de Gerar, até Gaza; e, na direção de Sodoma, Gomorra, Admá e Zeboim, até Lasa. O narrador desenha o mapa da terra prometida.', [
          L('Gerar', 'cam', '10:19'), L('Gaza', 'cam', '10:19'), L('Sodoma', 'cam', '10:19'),
          L('Gomorra', 'cam', '10:19'), L('Admá', 'cam', '10:19'), L('Zeboim', 'cam', '10:19'), L('Lasa', 'cam', '10:19')
        ])
      ])
    ]);

    var jafe = R('Jafé', 'jafe', 'Gn 10:2–5', '10:2', 'Os povos do norte e das ilhas (14 nomes). Gômer, Madai e Javã têm identificação segura.', [
      P('Gômer', 'jafe', '10:2', 'Os cimérios, nômades das estepes ao norte do mar Negro.', [
        P('Asquenaz', 'jafe', '10:3', 'Provavelmente os citas.'),
        P('Rifate', 'jafe', '10:3'),
        P('Togarma', 'jafe', '10:3')
      ]),
      P('Magogue', 'jafe', '10:2', 'Incerto. Reaparece em Ezequiel 38–39 e em Apocalipse 20:8.'),
      P('Madai', 'jafe', '10:2', 'Os medos, no noroeste do Irã.'),
      P('Javã', 'jafe', '10:2', 'Os jônios, ou seja, os gregos.', [
        P('Elisá', 'jafe', '10:4'),
        P('Társis', 'jafe', '10:4', 'Talvez Tartessos, no sul da Espanha. Foi para lá que Jonas quis fugir (Jn 1:3).'),
        P('Quitim', 'jafe', '10:4', 'A cidade de Cítio, em Chipre.'),
        P('Dodanim', 'jafe', '10:4', 'Provavelmente os habitantes de Rodes.')
      ]),
      P('Tubal', 'jafe', '10:2', 'Povo da Anatólia.'),
      P('Meseque', 'jafe', '10:2', 'Povo da Anatólia.'),
      P('Tirás', 'jafe', '10:2')
    ]);

    return {
      n: 'Noé', r: 'raiz', t: 'raiz', v: '10:1', vt: 'Gn 10:1', open: true, kids: [jafe, cam, sem],
      d: 'Esta é a história dos descendentes dos filhos de Noé: Sem, Cam e Jafé. Depois do dilúvio, nasceram-lhes filhos.'
    };
  }

  /* Conta os nomes de povo ou pessoa (t 'p') abaixo de um nó. */
  function contar(node) {
    var c = node.t === 'p' ? 1 : 0;
    node.kids.forEach(function (k) { c += contar(k); });
    return c;
  }
  function setAll(node, open) {
    if (node.kids.length) node.open = open;
    node.kids.forEach(function (k) { setAll(k, open); });
  }
  function rotulo(n) {
    var s = (n.hl ? '★ ' : '') + n.n;
    if (n.t === 'ramo') s += ' · ' + contar(n);
    if (n.kids.length && !n.open) s += '  ▸';
    return s;
  }
  function detalheNo(n) {
    var h = '<strong>' + (n.hl ? '★ ' : '') + n.n + '</strong>';
    if (n.t !== 'ramo' && n.r && RAMO[n.r]) h += ' · ramo de ' + RAMO[n.r].nome;
    if (n.t === 'c') h += ' · <em>lugar ou cidade, não um descendente</em>';
    if (n.d) h += '<br>' + n.d;
    if (n.v) h += '<br><a href="#" data-verse="' + n.v + '">' + n.vt + '</a>';
    if (n.t === 'ramo') h += '<br><em>' + contar(n) + ' nomes abaixo deste ramo.</em> ' + (n.open ? 'Toque para fechar.' : 'Toque para abrir.');
    return h;
  }

  VK.register(10, {
    id: 'arvore-dos-setenta',
    title: 'A árvore dos setenta',
    caption: 'Os descendentes de Noé, como Gênesis 10 os lista. Toque num ramo para abrir ou fechar. Os destaques (★) são Ninrode, Héber e Pelegue.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      temaEl(el, th);
      var ARVORE = construirArvore();
      var contagemEl = VK.html('p', {}, el);
      contagemEl.style.cssText = 'margin:0 0 8px;font:14px/1.5 var(--font-ui, system-ui, sans-serif);color:' + th.ink;
      contagemEl.innerHTML = 'Contagem dos nomes: <b>' + contar(ARVORE.kids[0]) + '</b> de Jafé + <b>' +
        contar(ARVORE.kids[1]) + '</b> de Cam + <b>' + contar(ARVORE.kids[2]) + '</b> de Sem = <b>' +
        contar(ARVORE) + '</b> ("setenta", 7 × 10: a totalidade). Havilá e Sabá aparecem duas vezes, sob Cam e sob Sem.';

      VK.controls(el, [
        { type: 'button', label: 'Abrir tudo', onClick: function () { setAll(ARVORE, true); draw(); } },
        { type: 'button', label: 'Fechar ramos', onClick: function () { setAll(ARVORE, false); ARVORE.open = true; draw(); } }
      ]);

      var box = VK.html('div', {}, el);
      box.style.maxWidth = '640px';
      var info = VK.infoBox(el, 'Toque no <b>Noé</b> ou num ramo para ver o que o texto diz. Os ramos começam fechados para caber no celular.');
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var parts = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+parts[0], +parts[1]);
      });

      var ROW = 30, IND = 22, PAD = 10, BOX_H = 24;
      var lastW = -1;

      function flatten(node, depth, parent, out) {
        var row = { node: node, depth: depth, parent: parent, idx: out.length };
        out.push(row);
        if (node.open && node.kids.length) {
          node.kids.forEach(function (k) { flatten(k, depth + 1, row, out); });
        }
        return out;
      }

      function draw() {
        var W = box.clientWidth || 320;
        lastW = W;
        var list = flatten(ARVORE, 0, null, []);
        var H = PAD * 2 + list.length * ROW;
        box.innerHTML = '';
        var svg = VK.svg(box, W, H, { label: 'Árvore dos descendentes de Noé em Gênesis 10' });
        svg.style.maxHeight = 'none';

        var yOf = function (i) { return PAD + i * ROW; };
        list.forEach(function (r) {
          var n = r.node, d = r.depth, y = yOf(r.idx);
          var xBox = 10 + d * IND;
          if (r.parent) {
            var stem = xBox - 13;
            var yParentBottom = yOf(r.parent.idx) + BOX_H + 3;
            VK.svgEl('path', {
              d: 'M' + stem + ' ' + yParentBottom + ' V ' + (y + BOX_H / 2 + 3) + ' H ' + xBox,
              fill: 'none', stroke: th.muted, 'stroke-opacity': 0.55, 'stroke-width': 1.3
            }, svg);
          }
          var label = rotulo(n);
          var bold = n.t === 'ramo' || n.t === 'raiz' || n.hl;
          var boxW = Math.round(label.length * (bold ? 8 : 7.4)) + 18;
          var fill, stroke, txt, sw = 1.5, dash = 'none';
          if (n.t === 'raiz') { fill = C.gold; stroke = C.gold; txt = '#ffffff'; }
          else if (n.t === 'ramo') { fill = RAMO[n.r].cor; stroke = fill; txt = '#ffffff'; }
          else { fill = th.card; stroke = RAMO[n.r].cor; txt = th.ink; }
          if (n.t === 'c') { dash = '4 3'; }
          if (n.hl) { stroke = C.gold; sw = 3; }
          var g = VK.svgEl('g', { 'data-click': n.kids.length || n.d || n.v ? '1' : null }, svg);
          VK.svgEl('rect', { x: xBox, y: y + 3, width: boxW, height: BOX_H, rx: 8, fill: fill, stroke: stroke, 'stroke-width': sw, 'stroke-dasharray': dash }, g);
          VK.svgEl('text', {
            x: xBox + 9, y: y + 3 + BOX_H / 2, 'dominant-baseline': 'middle', fill: txt,
            'font-size': 13, 'font-style': n.t === 'c' ? 'italic' : 'normal', 'font-weight': bold ? '700' : '400',
            text: label
          }, g);
          g.addEventListener('click', function () {
            info.set(detalheNo(n));
            if (n.kids.length) { n.open = !n.open; draw(); }
          });
        });
      }

      draw();
      var ro = new ResizeObserver(function () {
        if (box.clientWidth && box.clientWidth !== lastW) draw();
      });
      ro.observe(box);
      return function () { ro.disconnect(); };
    }
  });
})();
