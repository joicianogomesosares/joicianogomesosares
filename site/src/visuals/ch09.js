/* Capítulo 9 — o arco nas nuvens, o espelho de Gênesis 9:6 e as sete leis de Noé.
   Fatos do capítulo 9 de genesis_01-10.md. */
(function () {
  'use strict';

  var GOLD = '#b07d2b', INDIGO = '#2c3e66';

  /* ---------- 1. O arco nas nuvens (3D) ---------- */
  var RAIN_INFO = '<b>O arco-íris</b> é apresentado como sinal da aliança: "ponho o meu arco nas nuvens, e ele será o sinal da aliança entre mim e a terra" (<a href="#" data-verse="9:13">Gn 9:13</a>). Quando ele aparecer, "eu me lembrarei da minha aliança" (<a href="#" data-verse="9:15">Gn 9:15</a>); "eu olharei para ele para me lembrar da aliança eterna" (<a href="#" data-verse="9:16">Gn 9:16</a>).<br><br><b>Ramban</b> (século XIII): o arco-íris é um fenômeno natural, que existia desde a criação. O que é novo é Deus tê-lo designado como sinal (<a href="#" data-verse="9:12">Gn 9:12–16</a>). Ele também observou que o arco não tem as pontas voltadas para a terra, em sinal de que não se atiram flechas do céu.<br><br>Toque no botão para ver outra leitura.';
  var BOW_INFO = '<b>Uma interpretação, não algo afirmado pelo versículo</b>: o hebraico usa <i>qeshet</i>, a palavra comum para o <b>arco de guerra</b> (Sl 7:12–13 fala de Deus que "armou o seu arco"). Por isso muitos leem que Deus <b>pendura o seu arco</b> nas nuvens, voltado para o céu, como um guerreiro que depõe as armas depois da batalha: o arco que disparou o juízo descansa, sinal de paz.<br><br>É uma leitura bonita e coerente com a linguagem bíblica, mas o texto não a diz explicitamente. Ele diz apenas "ponho o meu arco nas nuvens" (<a href="#" data-verse="9:13">Gn 9:13</a>).';

  VK.register(9, {
    id: 'arco-nas-nuvens',
    title: 'O arco nas nuvens',
    caption: 'Um arco-íris de sete cores sobre as colinas. O botão mostra o mesmo arco como um arco de guerra, com a corda voltada para o chão.',
    kind: '3d',
    render: function (el, ctx) {
      var th = VK.theme();
      var narrow = (el.clientWidth || 700) < 520;
      var bowOn = false;
      var pickBands = [], limbPick = null, stringPick = null;

      /* controles acima da cena */
      var lblRain, lblBow;
      VK.controls(el, [
        { type: 'toggle', id: 'arco', label: 'Ver como um arco de guerra', value: false, onChange: function (on) {
          bowOn = on;
          lblRain.visible = !on;
          lblBow.visible = on;
          info.set(on ? BOW_INFO : RAIN_INFO);
        } }
      ]);

      var v = VK.three(el, {
        height: narrow ? 340 : 420, distance: narrow ? 95 : 70, target: [0, 9, -45],
        theta: 0, phi: 1.42, minDistance: 20, maxDistance: 170,
        background: th.dark ? '#1f2c3b' : '#cfe6f3'
      });
      var T = v.THREE, S = v.scene;

      /* luz suave */
      S.add(new T.HemisphereLight(0xffffff, 0x6b7a3a, 1.0));
      var sun = new T.DirectionalLight(0xfff6e0, 0.6);
      sun.position.set(-60, 80, 60);
      S.add(sun);

      /* colinas: planas perto da câmera, sobem atrás do arco */
      function hill(x, z) {
        var back = Math.max(0, (-z - 30) / 70);
        return back * (4 + 3 * Math.sin(x * 0.045 + 1.2) + 1.5 * Math.cos(x * 0.13));
      }
      var geo = new T.PlaneGeometry(400, 260, 90, 60);
      geo.rotateX(-Math.PI / 2);
      geo.translate(0, 0, -100);
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        pos.setY(i, hill(pos.getX(i), pos.getZ(i)));
      }
      geo.computeVertexNormals();
      var meadow = new T.Mesh(geo, new T.MeshStandardMaterial({
        color: th.dark ? 0x3f5a3a : 0x8fae5a, roughness: 1, side: T.DoubleSide
      }));
      S.add(meadow);

      /* nuvens (atrás do arco) */
      var cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xdde7ef, emissiveIntensity: 0.3 });
      function cloud(x, y, z, s) {
        var g = new T.Group();
        [[0, 0, 0, 1], [2.4, 0.8, 0.6, 0.8], [-2.3, 0.4, -0.4, 0.85], [1, 1.6, 0.3, 0.7]].forEach(function (p) {
          var m = new T.Mesh(new T.SphereGeometry(3.2 * s * p[3], 18, 14), cloudMat);
          m.position.set(p[0] * 3.2 * s, p[1] * 2 * s, p[2] * 2 * s);
          g.add(m);
        });
        g.position.set(x, y, z);
        S.add(g);
      }
      cloud(-42, 22, -75, 1.2);
      cloud(38, 16, -70, 1.0);
      cloud(-8, 34, -105, 1.5);
      cloud(52, 30, -110, 1.3);
      cloud(-62, 30, -120, 1.2);

      /* arco-íris: sete faixas concêntricas */
      var baseY = hill(0, -45);
      var RB = new T.Group();
      RB.position.set(0, baseY, -45);
      S.add(RB);
      var rainMats = [];
      var COL = VK.colors.rainbow;
      for (var b = 0; b < 7; b++) {
        var mt = new T.MeshStandardMaterial({ color: COL[b], emissive: COL[b], emissiveIntensity: 0.25, roughness: 0.6, transparent: true });
        rainMats.push(mt);
        var band = new T.Mesh(new T.TorusGeometry(28 - b * 1.5, 0.72, 10, 120, Math.PI), mt);
        band.userData.key = 'arco';
        RB.add(band);
        pickBands.push(band);
      }

      /* arco de guerra: um arco de madeira com a corda */
      var BW = new T.Group();
      BW.position.copy(RB.position);
      S.add(BW);
      var woodMat = new T.MeshStandardMaterial({ color: 0x8a5a2e, roughness: 0.7, transparent: true, opacity: 0 });
      var stringMat = new T.MeshStandardMaterial({ color: 0xefe6d0, roughness: 0.5, transparent: true, opacity: 0 });
      var limb = new T.Mesh(new T.TorusGeometry(24, 1.3, 14, 120, Math.PI), woodMat);
      limb.userData.key = 'bow';
      BW.add(limb);
      var str = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 48, 6), stringMat);
      str.rotation.z = Math.PI / 2;
      str.userData.key = 'bow';
      BW.add(str);
      limbPick = limb; stringPick = str;
      BW.visible = false;

      /* rótulos */
      lblRain = v.label('arco-íris: sinal da aliança', [0, 33, -45], 'accent');
      lblBow = v.label('arco de guerra (qeshet), voltado para o céu', [0, 33, -45], 'accent');
      lblRain.visible = true;
      lblBow.visible = false;

      /* transição suave entre as duas leituras */
      var cur = 0;
      v.onFrame(function (dt) {
        var target = bowOn ? 1 : 0;
        cur += (target - cur) * Math.min(1, dt * 4);
        if (Math.abs(target - cur) < 0.002) cur = target;
        rainMats.forEach(function (m) { m.opacity = 1 - cur; });
        woodMat.opacity = cur;
        stringMat.opacity = cur;
        RB.visible = cur < 0.995;
        BW.visible = cur > 0.005;
      });

      /* explicação ao clicar */
      var info = VK.infoBox(el, RAIN_INFO);
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      var ray = new T.Raycaster(), ptr = new T.Vector2(), down = null;
      var dom = v.renderer.domElement;
      dom.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
      dom.addEventListener('click', function (e) {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
        var r = dom.getBoundingClientRect();
        ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ptr, v.camera);
        var candidates = bowOn ? [limbPick, stringPick] : pickBands;
        var hits = ray.intersectObjects(candidates, false);
        if (hits.length) info.set(bowOn ? BOW_INFO : RAIN_INFO);
      });

      return function cleanup() {
        v.dispose();
      };
    }
  });

  /* ---------- 2. Gênesis 9:6 em espelho (hebraico) ---------- */
  var WORDS = [
    { he: 'שֹׁפֵךְ', tr: 'shofekh', pt: 'quem derrama' },
    { he: 'דַּם', tr: 'dam', pt: 'o sangue' },
    { he: 'הָאָדָם', tr: "ha'adam", pt: 'do ser humano' },
    { he: 'בָּאָדָם', tr: "ba'adam", pt: 'pelo ser humano' },
    { he: 'דָּמוֹ', tr: 'damo', pt: 'o seu sangue' },
    { he: 'יִשָּׁפֵךְ', tr: 'yishafekh', pt: 'será derramado' }
  ];
  /* linhas: à direita a primeira metade (lida da direita para a esquerda), à esquerda o espelho */
  var MIRROR_INFO = [
    '<b>Derrama ↔ será derramado.</b> <i>Shofekh</i> (quem derrama) e <i>yishafekh</i> (será derramado) formam as pontas da frase. Quem derrama o sangue humano terá o seu sangue derramado: <b>a punição é o espelho do crime</b> (<a href="#" data-verse="9:6">Gn 9:6</a>).',
    '<b>Sangue ↔ o seu sangue.</b> <i>Dam</i> (sangue) está no centro do espelho, e <i>damo</i> (o seu sangue) responde a ele. Na Bíblia, "a vida da carne está no sangue" (Lv 17:11): por isso o sangue é tão grave.',
    '<b>Ser humano ↔ pelo ser humano.</b> <i>Ha\'adam</i> (o ser humano) e <i>ba\'adam</i> (pelo ser humano). A preposição <i>ba-</i> é ambígua: "pelo" ser humano (a justiça humana), "em troca" do ser humano, ou, no Talmude, "dentro" do ser humano.<br><br><b>Destaque:</b> <i>dam</i> (sangue) está <b>dentro</b> de <i>adam</i> (ser humano). Até no som, o sangue mora dentro do homem.'
  ];
  var MIRROR_START = 'Leia o hebraico da direita para a esquerda. Cada linha é um par espelhado: <b>à direita</b> a primeira metade, <b>à esquerda</b> o seu correspondente. Toque num par.';

  VK.register(9, {
    id: 'espelho-genesis-9-6',
    title: 'Um versículo em espelho: Gênesis 9:6',
    caption: 'Seis palavras hebraicas que se espelham. Cada par tem o mesmo sentido em ordem invertida: a punição é o espelho do crime.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var svg = VK.svg(el, 400, 390, { label: 'Gênesis 9:6 em hebraico, com pares espelhados: derrama e será derramado; sangue e o seu sangue; ser humano e pelo ser humano', maxHeight: '74vh' });
      svg.style.maxWidth = '520px';
      svg.style.margin = '0 auto';
      var info = VK.infoBox(el, MIRROR_START);
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      var rowY = [20, 140, 260];
      var CW = 170, CH = 90;
      var LX = 10, RX = 220;
      var cards = [], arcs = [];

      /* texto hebraico com "dam" em destaque dentro de "adam" */
      function heText(parent, s, cx, y, highlightDam, fillColor) {
        var t = VK.svgEl('text', { class: 'heb', x: cx, y: y, 'text-anchor': 'middle', 'font-size': 40, fill: fillColor }, parent);
        var i = highlightDam ? s.indexOf('\u05D3') : -1;
        if (i < 0) {
          t.textContent = s;
        } else {
          t.appendChild(document.createTextNode(s.slice(0, i)));
          VK.svgEl('tspan', { fill: GOLD, text: s.slice(i) }, t);
        }
        return t;
      }

      function wordCard(x, y, w, word, row, highlightDam) {
        var g = VK.svgEl('g', { 'data-click': '1' }, svg);
        var rect = VK.svgEl('rect', { x: x, y: y, width: w, height: CH, rx: 12, fill: th.card, stroke: INDIGO, 'stroke-width': 1.5 }, g);
        var cx = x + w / 2;
        heText(g, word.he, cx, y + 42, highlightDam, th.ink);
        VK.svgEl('text', { x: cx, y: y + 64, 'text-anchor': 'middle', fill: th.muted, 'font-style': 'italic', 'font-size': 15, text: word.tr }, g);
        VK.svgEl('text', { x: cx, y: y + 82, 'text-anchor': 'middle', fill: th.ink, 'font-size': 15, text: word.pt }, g);
        var c = { g: g, rect: rect, row: row, base: th.card };
        cards.push(c);
        g.addEventListener('click', function () { select(row); });
      }

      /* linha k: à direita a palavra k, à esquerda a palavra 5-k (espelho) */
      for (var k = 0; k < 3; k++) {
        var right = WORDS[k], left = WORDS[5 - k];
        var hl = (k === 2);
        wordCard(RX, rowY[k], CW, right, k, hl);
        wordCard(LX, rowY[k], CW, left, k, hl);
        var x1 = LX + CW / 2, x2 = RX + CW / 2, y = rowY[k] + CH;
        var arc = VK.svgEl('path', {
          d: 'M' + x1 + ' ' + y + ' Q200 ' + (y + 50) + ' ' + x2 + ' ' + y,
          fill: 'none', stroke: INDIGO, 'stroke-width': 2.5, 'data-click': '1'
        }, svg);
        arc.addEventListener('click', makeSelect(k));
        arcs.push({ el: arc, row: k });
      }

      function makeSelect(row) { return function () { select(row); }; }

      function select(row) {
        cards.forEach(function (c) {
          var on = c.row === row;
          c.g.setAttribute('opacity', on ? '1' : '.45');
          c.rect.setAttribute('fill', on ? '#f3e3bf' : c.base);
        });
        arcs.forEach(function (a) {
          var on = a.row === row;
          a.el.setAttribute('opacity', on ? '1' : '.3');
          a.el.setAttribute('stroke', on ? GOLD : INDIGO);
          a.el.setAttribute('stroke-width', on ? 4 : 2.5);
        });
        info.set(MIRROR_INFO[row]);
      }
    }
  });

  /* ---------- 3. As sete leis de Noé (cartões com ícones) ---------- */
  var LAWS = [
    { name: 'Tribunais de justiça', icon: 'balance',
      html: '<b>Estabelecer tribunais de justiça.</b> Liga-se a Gn 9:6, que a tradição cristã leu como base da autoridade civil: a punição do homicídio é confiada ao ser humano (<a href="#" data-verse="9:6">Gn 9:6</a>).<br><i>Origem: a lista aparece na Tosefta e é discutida no Talmude.</i>' },
    { name: 'Não blasfemar contra Deus', icon: 'bubble',
      html: '<b>Não blasfemar contra Deus.</b> A lista não aparece como mandamento em um único versículo: vem da tradição rabínica.<br><i>Origem: Tosefta e Talmude.</i>' },
    { name: 'Não praticar idolatria', icon: 'idol',
      html: '<b>Não praticar idolatria.</b> A lista não aparece como mandamento em um único versículo: vem da tradição rabínica.<br><i>Origem: Tosefta e Talmude.</i>' },
    { name: 'Não cometer relações sexuais proibidas', icon: 'rings',
      html: '<b>Não cometer relações sexuais proibidas</b> (incesto, adultério). A lista vem da tradição rabínica.<br><i>Origem: Tosefta e Talmude.</i>' },
    { name: 'Não cometer homicídio', icon: 'dagger',
      html: '<b>Não cometer homicídio.</b> Base bíblica próxima: "pedirei contas da vida do ser humano" (<a href="#" data-verse="9:5">Gn 9:5</a>), e "quem derramar o sangue do ser humano… porque à imagem de Deus Deus fez o ser humano" (<a href="#" data-verse="9:6">Gn 9:6</a>).<br><i>Origem: Talmude; Gn 9:4–6.</i>' },
    { name: 'Não roubar', icon: 'purse',
      html: '<b>Não roubar.</b> A lista não aparece como mandamento em um único versículo: vem da tradição rabínica.<br><i>Origem: Tosefta e Talmude.</i>' },
    { name: 'Não comer pedaço de animal vivo', icon: 'fish',
      html: '<b>Não comer um pedaço de animal vivo.</b> Base bíblica próxima: "somente não comam a carne com a sua vida, isto é, com o seu sangue" (<a href="#" data-verse="9:4">Gn 9:4</a>). A tradição rabínica leu aqui a proibição de cortar um pedaço de um animal ainda vivo, uma crueldade comum no mundo antigo.<br><i>Origem: Talmude; Gn 9:4–6.</i>' }
  ];
  var LAWS_START = 'Toque em cada cartão para ver a lei e sua origem. Para a tradição judaica, você, que não é judeu, é um "filho de Noé": a lei moral universal vale para toda a humanidade, antes de Israel.';

  var LAWS_CSS = '.ch09-laws{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:8px 0 0}' +
    '.ch09-law{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px;border-radius:12px;background:var(--surface,#fffaf0);border:1px solid var(--line,rgba(0,0,0,.14));text-align:center;font:600 13px/1.25 var(--font-ui,system-ui,sans-serif);color:var(--ink,#2a2420)}' +
    '.ch09-law[aria-pressed=true]{border-color:var(--accent,#b07d2b);box-shadow:0 0 0 2px var(--accent,#b07d2b) inset}' +
    '.ch09-law:focus-visible{outline:2px solid var(--accent,#b07d2b);outline-offset:2px}' +
    '.ch09-law svg{width:56px;height:56px}';

  function lawIcon(kind) {
    var NS = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 56 56');
    s.setAttribute('aria-hidden', 'true');
    function p(d, extra) {
      var e = document.createElementNS(NS, 'path');
      e.setAttribute('d', d);
      e.setAttribute('fill', 'none');
      e.setAttribute('stroke', 'currentColor');
      e.setAttribute('stroke-width', '2.4');
      e.setAttribute('stroke-linecap', 'round');
      e.setAttribute('stroke-linejoin', 'round');
      if (extra) for (var k in extra) e.setAttribute(k, extra[k]);
      s.appendChild(e);
    }
    function c(cx, cy, r, extra) {
      var e = document.createElementNS(NS, 'circle');
      e.setAttribute('cx', cx); e.setAttribute('cy', cy); e.setAttribute('r', r);
      e.setAttribute('fill', 'none'); e.setAttribute('stroke', 'currentColor'); e.setAttribute('stroke-width', '2.4');
      if (extra) for (var k in extra) e.setAttribute(k, extra[k]);
      s.appendChild(e);
    }
    function slash() { p('M10 46 L46 10', { stroke: GOLD, 'stroke-width': '3.2' }); }
    switch (kind) {
      case 'balance':
        p('M12 18 H44 M28 12 V46 M18 46 H38');
        p('M12 18 L6 32 M12 18 L18 32 M6 32 Q12 39 18 32');
        p('M44 18 L38 32 M44 18 L50 32 M38 32 Q44 39 50 32');
        break;
      case 'bubble':
        p('M10 12 H46 V36 H26 L16 44 V36 H10 Z');
        slash();
        break;
      case 'idol':
        c(28, 14, 5);
        p('M22 22 H34 L38 46 H18 Z');
        slash();
        break;
      case 'rings':
        c(21, 28, 10); c(35, 28, 10);
        slash();
        break;
      case 'dagger':
        p('M28 6 L33 34 H23 Z M17 36 H39 M28 38 V48');
        slash();
        break;
      case 'purse':
        p('M16 24 H40 L44 48 H12 Z M22 24 Q28 8 34 24');
        slash();
        break;
      case 'fish':
        p('M12 28 Q26 14 40 28 Q26 42 12 28 Z M40 28 L50 20 V36 Z');
        c(20, 26, 1.8, { fill: 'currentColor' });
        slash();
        break;
    }
    return s;
  }

  VK.register(9, {
    id: 'sete-leis-de-noe',
    title: 'As sete leis de Noé',
    caption: 'As sete leis universais da tradição judaica. Toque em cada cartão para ver a lei e a sua origem.',
    kind: 'svg',
    render: function (el, ctx) {
      if (!document.getElementById('ch09-laws-css')) {
        VK.html('style', { id: 'ch09-laws-css', text: LAWS_CSS }, document.head);
      }
      var info = VK.infoBox(el, LAWS_START);
      info.el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      var grid = VK.html('div', { class: 'ch09-laws' }, el);
      /* o grid vem antes da caixa de texto */
      el.insertBefore(grid, info.el);
      var buttons = LAWS.map(function (law, i) {
        var b = VK.html('button', { class: 'ch09-law', type: 'button', 'aria-pressed': 'false' }, grid);
        b.appendChild(lawIcon(law.icon));
        VK.html('span', { text: (i + 1) + '. ' + law.name }, b);
        b.addEventListener('click', function () { select(i); });
        return b;
      });

      function select(i) {
        buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        info.set(LAWS[i].html);
      }
    }
  });
})();
