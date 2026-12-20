/* Capítulo 1 (a criação): cosmos como os antigos imaginavam (3D) e os sete dias (SVG).
 * Fatos: somente os de genesis_01-10.md, capítulo 1.
 * Este arquivo também define VK.lib.buildCosmos, reutilizada no capítulo 7.
 */
(function () {
  'use strict';

  var COR_TERRA = 0xb89a6a, COR_OLIVA = 0x6b7a3a, COR_PEDRA = 0x8c8273;
  var ABISMO_TOPO = 0x1d4a6e, ABISMO_LADO = 0x123553;
  var DESTAQUE = 0x3d2a06;

  function esfera(r, elevGraus, az) {
    var el = elevGraus * Math.PI / 180, h = r * Math.cos(el);
    return [h * Math.cos(az), r * Math.sin(el), h * Math.sin(az)];
  }
  function ponto(obj, p) { obj.position.set(p[0], p[1], p[2]); }

  function gauss(x, z, cx, cz, amp, s) {
    var dx = x - cx, dz = z - cz;
    return amp * Math.exp(-(dx * dx + dz * dz) / (2 * s * s));
  }
  /* Relevo da terra. Com montes = true, acrescenta montes altos (capítulo 7). */
  function relevo(x, z, montes) {
    var h = 0.16 + 0.22 * Math.sin(x * 0.7 + 0.3) * Math.cos(z * 0.6) + 0.12 * Math.sin(z * 1.3 + x * 0.4);
    if (montes) {
      h += gauss(x, z, -3.6, -2.6, 2.4, 1.5) + gauss(x, z, 3.8, 3.0, 2.0, 1.4) +
           gauss(x, z, 0.8, -5.6, 1.7, 1.2) + gauss(x, z, -5.0, 4.2, 1.5, 1.3);
    }
    return h;
  }

  function anel(T, r, y, cor, opac) {
    var pts = [];
    for (var k = 0; k <= 96; k++) {
      var a = k / 96 * Math.PI * 2;
      pts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return new T.Line(new T.BufferGeometry().setFromPoints(pts),
      new T.LineBasicMaterial({ color: cor, transparent: true, opacity: opac }));
  }

  /* Brilho suave (halo) do sol, desenhado em canvas. */
  function texBrilho(T) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,224,130,1)');
    g.addColorStop(0.35, 'rgba(246,201,78,0.45)');
    g.addColorStop(1, 'rgba(246,201,78,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }

  /*
   * VK.lib.buildCosmos(v, opts): monta na cena v (de VK.three) a visão de mundo antiga.
   * opts: { montes: bool (montes altos sobre a terra), onPick: fn(chave) }
   * Chaves de clique: 'terra', 'abismo', 'firmamento', 'aguasCima', 'luminares'.
   * Devolve { root, terra, aguasCima, aguasBaixo, cupula, luminares, sol, lua, destacar(chave) }.
   */
  VK.lib.buildCosmos = function (v, opts) {
    opts = opts || {};
    var T = v.THREE, cena = v.scene;
    var raiz = new T.Group();
    cena.add(raiz);
    var pick = [];

    cena.add(new T.AmbientLight(0xffffff, 0.8));
    var luz = new T.DirectionalLight(0xfff3dc, 0.7);
    luz.position.set(10, 22, 14);
    cena.add(luz);

    function lamb(cor, extra) {
      var o = { color: cor };
      if (extra) for (var k in extra) o[k] = extra[k];
      return new T.MeshLambertMaterial(o);
    }

    /* Águas de baixo: o abismo, com superfície e volume escuros, embaixo e em volta da terra. */
    var aguasBaixo = new T.Group();
    raiz.add(aguasBaixo);
    var matLado = lamb(ABISMO_LADO, { transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false });
    var topo = new T.Mesh(new T.CircleGeometry(24, 96), lamb(ABISMO_TOPO));
    topo.rotation.x = -Math.PI / 2;
    topo.position.y = -2;
    var lado = new T.Mesh(new T.CylinderGeometry(24, 19, 12, 96, 1, true), matLado);
    lado.position.y = -8;
    var fundo = new T.Mesh(new T.CircleGeometry(19, 96), matLado);
    fundo.rotation.x = Math.PI / 2;
    fundo.position.y = -14;
    aguasBaixo.add(topo, lado, fundo);
    aguasBaixo.add(anel(T, 16, -1.9, 0x8ec3e6, 0.45), anel(T, 21, -1.9, 0x8ec3e6, 0.3));
    pick.push({ mesh: topo, key: 'abismo' }, { mesh: lado, key: 'abismo' });

    /* Terra: disco com relevo suave, verde e marrom, apoiado sobre as águas de baixo. */
    var geoT = new T.CylinderGeometry(10, 10.4, 2, 72, 8, false);
    var pos = geoT.attributes.position, n = pos.count, cores = new Float32Array(n * 3);
    var cA = new T.Color(COR_TERRA), cB = new T.Color(COR_OLIVA), cP = new T.Color(COR_PEDRA), tmp = new T.Color();
    for (var i = 0; i < n; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var w = Math.min(1, Math.max(0, (y + 1) / 2));      /* 0 na base, 1 no topo */
      var h = relevo(x, z, opts.montes);
      pos.setY(i, y + h * w);
      tmp.copy(cA).lerp(cB, Math.min(1, Math.max(0, h / 0.5)));
      if (h > 1) tmp.lerp(cP, Math.min(1, (h - 1) / 0.8));
      cores[i * 3] = tmp.r; cores[i * 3 + 1] = tmp.g; cores[i * 3 + 2] = tmp.b;
    }
    geoT.setAttribute('color', new T.BufferAttribute(cores, 3));
    geoT.computeVertexNormals();
    var terra = new T.Mesh(geoT, new T.MeshLambertMaterial({ vertexColors: true }));
    terra.position.y = -1;
    raiz.add(terra);
    pick.push({ mesh: terra, key: 'terra' });

    /* Firmamento: cúpula transparente sobre a terra, com a base na superfície das águas. */
    var cupula = new T.Mesh(
      new T.SphereGeometry(14, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2),
      lamb(0xe6f0f6, { transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }));
    cupula.position.y = -2;
    raiz.add(cupula);
    raiz.add(anel(T, 14, -1.95, 0xf4f8fb, 0.7));
    pick.push({ mesh: cupula, key: 'firmamento' });

    /* Águas de cima: camada azul translúcida sobre a cúpula. */
    var aguasCima = new T.Mesh(
      new T.SphereGeometry(15.6, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2),
      lamb(0x5fa8d6, { transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false }));
    aguasCima.position.y = -2;
    raiz.add(aguasCima);
    raiz.add(anel(T, 15.6, -1.95, 0x5fa8d6, 0.5));
    pick.push({ mesh: aguasCima, key: 'aguasCima' });

    /* Luminares presos na face interna da cúpula; o grupo gira devagar. */
    var luminares = new T.Group();
    luminares.position.y = -2;
    raiz.add(luminares);
    var sol = new T.Mesh(new T.SphereGeometry(0.85, 28, 18), new T.MeshBasicMaterial({ color: 0xf6c94e }));
    ponto(sol, esfera(12.5, 50, 0));
    var halo = new T.Sprite(new T.SpriteMaterial({
      map: texBrilho(T), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    halo.scale.set(4.4, 4.4, 1);
    sol.add(halo);
    var lua = new T.Mesh(new T.SphereGeometry(0.6, 24, 16), new T.MeshBasicMaterial({ color: 0xdfe7ef }));
    ponto(lua, esfera(12.5, 34, 2.6));
    luminares.add(sol, lua);
    pick.push({ mesh: sol, key: 'luminares' }, { mesh: lua, key: 'luminares' });

    var semente = 11;
    function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
    var sp = new Float32Array(170 * 3);
    for (var s = 0; s < 170; s++) {
      var p = esfera(13.2, 12 + rnd() * 73, rnd() * Math.PI * 2);
      sp[s * 3] = p[0]; sp[s * 3 + 1] = p[1]; sp[s * 3 + 2] = p[2];
    }
    var gEstrelas = new T.BufferGeometry();
    gEstrelas.setAttribute('position', new T.BufferAttribute(sp, 3));
    luminares.add(new T.Points(gEstrelas, new T.PointsMaterial({
      color: 0xfff8e6, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false })));
    v.onFrame(function (dt) { luminares.rotation.y += dt * 0.05; });

    /* Destaque da parte selecionada (brilho dourado nos materiais que têm emissão). */
    function destacar(chave) {
      pick.forEach(function (q) {
        var m = q.mesh.material;
        if (m && m.emissive) m.emissive.setHex(q.key === chave ? DESTAQUE : 0);
      });
      var f = chave === 'luminares' ? 1.35 : 1;
      sol.scale.setScalar(f);
      lua.scale.setScalar(f);
    }

    /* Clique (sem arrastar) numa parte da cena. */
    var dom = v.renderer.domElement, ray = new T.Raycaster(), ndc = new T.Vector2(), baixo = null;
    dom.addEventListener('pointerdown', function (e) { baixo = [e.clientX, e.clientY]; });
    dom.addEventListener('pointerup', function (e) {
      if (!baixo || !opts.onPick) return;
      if (Math.hypot(e.clientX - baixo[0], e.clientY - baixo[1]) > 6) return;
      var r = dom.getBoundingClientRect();
      ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(ndc, v.camera);
      var hits = ray.intersectObjects(pick.map(function (q) { return q.mesh; }), false);
      if (!hits.length) return;
      for (var k = 0; k < pick.length; k++) {
        if (pick[k].mesh === hits[0].object) { opts.onPick(pick[k].key); return; }
      }
    });

    return {
      root: raiz, terra: terra, aguasCima: aguasCima, aguasBaixo: aguasBaixo,
      cupula: cupula, luminares: luminares, sol: sol, lua: lua, destacar: destacar
    };
  };

  /* ---------- Textos da visualização 3D ---------- */
  function L(ref, texto) { return '<a href="#" data-verse="' + ref + '">' + texto + '</a>'; }

  var INICIAL_3D = 'Toque numa parte da cena ou num botão. Arraste para girar a cena; use dois dedos (ou a roda do mouse) para aproximar.';

  var INFO_3D = {
    aguasCima: '<strong>Águas de cima.</strong> Deus põe a abóbada “no meio das águas, para separar águas de águas” (' +
      L('1:6', 'Gn 1:6–8') + '). Ela separa as águas que ficam debaixo dela das que ficam acima dela (' + L('1:7', 'Gn 1:7') +
      '). A camada azul representa essas águas de cima, presas pela cúpula.<br>' +
      '<em>Ressalva: a Bíblia usa a linguagem do seu tempo. O que ela ensina é que tudo obedece a Deus, inclusive as águas de cima.</em>',
    firmamento: '<strong>Firmamento (raqia’).</strong> A palavra vem de um verbo que significa “martelar metal até virar chapa”. ' +
      'O céu era imaginado como uma cúpula sólida que segurava as águas de cima. Deus deu à abóbada o nome de Céus (' +
      L('1:8', 'Gn 1:6–8') + ').<br>' +
      '<em>Ressalva: a cúpula é a linguagem do tempo, não uma descrição científica do céu. O ponto do texto é quem governa as águas.</em>',
    terra: '<strong>Terra seca.</strong> “Que as águas que estão debaixo do céu se ajuntem num só lugar, e apareça o chão seco” (' +
      L('1:9', 'Gn 1:9–10') + '). Deus deu ao chão seco o nome de Terra, e ao ajuntamento das águas o nome de Mares. E Deus viu que era bom.<br>' +
      '<em>O relevo da cena é apenas ilustração: o texto não descreve montanhas nem vales.</em>',
    abismo: '<strong>Abismo (tehom).</strong> “As trevas cobriam a superfície do abismo das águas” (' + L('1:2', 'Gn 1:2') +
      '). É o oceano profundo do começo. A palavra é parente de Tiamat, a deusa-mar dos mitos babilônicos, mas em Gênesis o abismo não é deusa nenhuma: é só água, sob o comando de Deus.<br>' +
      '<em>A cena mostra o abismo embaixo e em volta da terra, como era imaginado no mundo antigo.</em>',
    luminares: '<strong>Luminares.</strong> Deus faz “lâmpadas na abóbada do céu” (' + L('1:14', 'Gn 1:14–18') +
      '): a maior governa o dia, a menor governa a noite, e Deus fez também as estrelas (1:16). Elas “marcam os tempos fixados” (<em>mo’adim</em>, as datas das festas), os dias e os anos. ' +
      'O texto não usa os nomes “sol” e “lua”: chama essas lâmpadas pelo que fazem.<br>' +
      '<em>Ressalva: são lâmpadas que servem ao tempo e à luz, não deuses.</em>'
  };

  /* ---------- Os sete dias (SVG) ---------- */
  var DIAS = [
    { n: 1, nome: 'Luz e trevas', linhas: ['Luz separada das trevas'], heb: 'יְהִי אוֹר' },
    { n: 2, nome: 'Abóbada, o céu', linhas: ['Separa as águas', 'de cima das de baixo'], heb: 'רָקִיעַ' },
    { n: 3, nome: 'Terra seca e plantas', linhas: ['Chão seco, mares,', 'plantas e árvores'], heb: '' },
    { n: 4, nome: 'Luminares', linhas: ['Lâmpada maior (dia),', 'menor (noite), estrelas'], heb: 'מְאֹרֹת' },
    { n: 5, nome: 'Aves e peixes', linhas: ['Aves no céu e seres', 'vivos nas águas'], heb: 'תַּנִּינִם' },
    { n: 6, nome: 'Animais e humanos', linhas: ['Animais da terra e', 'o ser humano, imagem', 'de Deus'], heb: 'צֶלֶם' },
    { n: 7, nome: 'Descanso (shabat)', linhas: ['Deus cessa e repousa. Não há', '“tarde e manhã” neste dia.'], heb: 'שָׁבַת' }
  ];

  var INFO_DIA = {
    1: '<strong>Dia 1 · luz e trevas.</strong> Deus diz “Haja luz”, e houve luz. Ele separa a luz das trevas e chama a luz de Dia e as trevas de Noite (' +
      L('1:3', 'Gn 1:3–5') + '). Hebraico: <em>yehi ’or</em>, “haja luz, e houve luz”: são só quatro palavras, sem intervalo entre a ordem e a realidade.<br>' +
      '<em>Par: o dia 4 põe as lâmpadas que governam o dia e a noite (1:18), e o dia 1 é o da luz que elas governam.</em>',
    2: '<strong>Dia 2 · a abóbada.</strong> Deus faz a abóbada (<em>raqia’</em>, “uma superfície estendida, como metal batido”) “no meio das águas, para separar águas de águas” (' +
      L('1:6', 'Gn 1:6–7') + '), e a chama de Céus (' + L('1:8', '1:8') + ').<br>' +
      '<em>Par: o dia 5 povoa esse espaço, com aves no céu e seres vivos nas águas.</em>',
    3: '<strong>Dia 3 · terra seca e plantas.</strong> “Que as águas que estão debaixo do céu se ajuntem num só lugar, e apareça o chão seco” (' +
      L('1:9', 'Gn 1:9–10') + '). Depois, a terra faz brotar plantas que dão semente e árvores que dão fruto, cada uma conforme a sua espécie (' +
      L('1:11', 'Gn 1:11–13') + ').<br>' +
      '<em>Par: o dia 6 povoa a terra com animais e com o ser humano, que recebe as plantas como alimento (1:29).</em>',
    4: '<strong>Dia 4 · luminares.</strong> “Haja lâmpadas na abóbada do céu, para separar o dia da noite” (' +
      L('1:14', 'Gn 1:14–15') + '). A lâmpada maior governa o dia, a menor governa a noite, e há as estrelas (1:16). ' +
      'Hebraico: <em>me’orot</em>, “lâmpadas”, a mesma palavra do candelabro do Tabernáculo; <em>mo’adim</em>, “tempos fixados”, as festas do calendário (' +
      L('1:14', '1:14') + ').<br>' +
      '<em>Par: o dia 1 criou a luz; o dia 4 põe as lâmpadas para governá-la (1:18). O texto não usa os nomes “sol” e “lua”.</em>',
    5: '<strong>Dia 5 · aves e seres das águas.</strong> “Que as águas fervilhem de enxames de seres vivos, e que criaturas aladas voem sobre a terra, diante da abóbada do céu” (' +
      L('1:20', 'Gn 1:20') + '). Deus cria os grandes monstros do mar (hebraico <em>tanninim</em>). Nos mitos cananeus, o <em>tannin</em> era um dragão do caos; aqui é só uma criatura, e Deus a declara “boa” (' +
      L('1:21', '1:21') + '). Deus os abençoa: “Sejam fecundos e multipliquem-se” (' + L('1:22', '1:22') + ').<br>' +
      '<em>Par: o dia 2 fez o espaço do céu e das águas; o dia 5 o enche de vida.</em>',
    6: '<strong>Dia 6 · animais e o ser humano.</strong> Deus faz animais domésticos, animais selvagens e os que rastejam (' +
      L('1:24', 'Gn 1:24–25') + '). Então diz: “Façamos o ser humano à nossa imagem, conforme a nossa semelhança” (' + L('1:26', '1:26') +
      '). Hebraico: <em>tselem</em>, “imagem”, que é uma estátua; <em>demut</em>, “semelhança”. Deus cria o ser humano, homem e mulher, à sua imagem (' +
      L('1:27', '1:27') + ') e lhe dá as plantas como alimento (' + L('1:29', '1:29–30') + ').<br>' +
      '<em>Par: o dia 3 preparou a terra seca e as plantas; o dia 6 põe o ser humano para governar em nome de Deus (1:28).</em>',
    7: '<strong>Dia 7 · descanso.</strong> “Deus deu por concluída a obra que tinha feito”, e no sétimo dia “cessou” (<em>shavat</em>, de onde vem <em>shabat</em>, sábado) (' +
      L('2:2', 'Gn 2:2') + '). Deus “abençoou o sétimo dia e o tornou santo” (' + L('2:3', '2:3') + '): <em>vaykadesh</em>, “santificou”. A primeira coisa santificada na Bíblia é um tempo, não um lugar.<br>' +
      '<em>O dia 7 é o único sem “tarde e manhã”. O descanso é um presente de Deus para o ser humano.</em>'
  };

  var INICIAL_DIAS = 'Toque em um dia para ver o que foi criado, a palavra hebraica e o versículo. As linhas ligam os pares 1↔4, 2↔5 e 3↔6: cada dia que “forma” tem o dia que “preenche” correspondente.';

  VK.register(1, {
    id: 'cosmos-antigo',
    title: 'O cosmos como os antigos imaginavam',
    caption: 'Gire a cena e toque em cada parte: a terra fica sobre as águas de baixo, sob uma cúpula que segura as águas de cima.',
    kind: '3d',
    render: function (el, ctx) {
      var v = VK.three(el, { height: 420, distance: 40, theta: 0.7, phi: 1.1, target: [0, 3, 0], minDistance: 16, maxDistance: 90 });
      var T = v.THREE;
      var atual = null, api, box, c;

      function select(chave) {
        if (chave === atual) chave = null;
        atual = chave;
        c.destacar(chave);
        ['aguasCima', 'firmamento', 'terra', 'abismo', 'luminares'].forEach(function (k) {
          var b = api[k];
          if (!b) return;
          var on = k === chave;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        box.set(chave ? INFO_3D[chave] : INICIAL_3D);
      }

      c = VK.lib.buildCosmos(v, { onPick: function (k) { select(k); } });

      var partes = [
        { chave: 'aguasCima', texto: 'Águas de cima', pos: [0, 14.9, 0] },
        { chave: 'firmamento', texto: "Firmamento (raqia')", pos: [-10.4, 8.4, -10.4] },
        { chave: 'terra', texto: 'Terra seca', pos: [5.5, 1.3, -4.5] },
        { chave: 'abismo', texto: 'Abismo (tehom)', pos: [-18, -0.4, 11] }
      ];
      var rotuloLum = null;
      partes.forEach(function (p) { p.lbl = v.label(p.texto, p.pos, 'small'); });
      rotuloLum = v.label('Luminares', [0, 0, 0], 'accent');
      var tmpV = new T.Vector3();
      v.onFrame(function () {
        c.sol.getWorldPosition(tmpV);
        rotuloLum.pos.set(tmpV.x, tmpV.y + 1.5, tmpV.z);
      });

      api = VK.controls(el, [
        { type: 'button', id: 'aguasCima', label: 'Águas de cima', onClick: function () { select('aguasCima'); } },
        { type: 'button', id: 'firmamento', label: "Firmamento (raqia')", onClick: function () { select('firmamento'); } },
        { type: 'button', id: 'terra', label: 'Terra seca', onClick: function () { select('terra'); } },
        { type: 'button', id: 'abismo', label: 'Abismo (tehom)', onClick: function () { select('abismo'); } },
        { type: 'button', id: 'luminares', label: 'Luminares', onClick: function () { select('luminares'); } },
        { type: 'toggle', id: 'rotulos', label: 'Rótulos', value: true, onChange: function (on) { v.setLabels(on); } },
        { type: 'button', id: 'topo', label: 'Vista de cima', onClick: function () { v.setView(0.7, 0.15, 55); } }
      ]);

      box = VK.infoBox(el, INICIAL_3D);
      el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });

      return v.dispose;
    }
  });

  VK.register(1, {
    id: 'sete-dias',
    title: 'Os sete dias: formar e preencher',
    caption: 'Toque em um dia. Os dias 1 a 3 dão forma; os dias 4 a 6 preenchem essas formas; o dia 7 é o descanso.',
    kind: 'svg',
    render: function (el, ctx) {
      var th = VK.theme();
      var W = 380, H = 480;
      var svg = VK.svg(el, W, H, { label: 'Diagrama dos sete dias: dias 1 a 3 formam, dias 4 a 6 preenchem, dia 7 é o descanso' });
      svg.style.maxWidth = '560px';
      svg.style.margin = '0 auto';
      /* no tema escuro, cores mais claras para ter contraste sobre o cartão */
      var cores = th.dark ? ['#8fa3d6', '#e08a66', '#a9c07a'] : [VK.colors.indigo, VK.colors.terracotta, VK.colors.olive];
      var grupos = {}, retangulos = {}, sel = 0;

      VK.svgEl('text', { x: 90, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: th.muted, text: 'Formar: dias 1 a 3' }, svg);
      VK.svgEl('text', { x: 290, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: th.muted, text: 'Preencher: dias 4 a 6' }, svg);

      function caixa(d, x, y, w, h) {
        var cor = d.n === 7 ? VK.colors.gold : cores[(d.n - 1) % 3];
        var g = VK.svgEl('g', { 'data-click': '1', tabindex: '0', role: 'button', 'aria-label': 'Dia ' + d.n + ': ' + d.nome }, svg);
        var r = VK.svgEl('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: th.card, stroke: cor, 'stroke-width': 1.6 }, g);
        VK.svgEl('text', { x: x + 10, y: y + 20, 'font-size': 14, 'font-weight': 700, fill: cor, text: 'Dia ' + d.n }, g);
        if (d.heb) VK.svgEl('text', { x: x + w - 10, y: y + 21, 'font-size': 16, 'text-anchor': 'end', 'class': 'heb', fill: th.ink, text: d.heb }, g);
        VK.svgEl('text', { x: x + 10, y: y + 40, 'font-size': 13, 'font-weight': 700, fill: th.ink, text: d.nome }, g);
        d.linhas.forEach(function (linha, k) {
          VK.svgEl('text', { x: x + 10, y: y + 58 + k * 16, 'font-size': 13, fill: th.muted, text: linha }, g);
        });
        g.addEventListener('click', function () { marcar(d.n); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); marcar(d.n); } });
        grupos[d.n] = g;
        retangulos[d.n] = r;
      }

      function marcar(n) {
        sel = sel === n ? 0 : n;
        DIAS.forEach(function (d) {
          var par = sel && sel !== 7 && d.n !== 7 && ((d.n - 1) % 3 === (sel - 1) % 3);
          var ligado = !sel || d.n === sel || par;
          grupos[d.n].style.opacity = ligado ? 1 : 0.4;
          retangulos[d.n].setAttribute('stroke-width', d.n === sel ? 3.2 : 1.6);
        });
        box.set(sel ? INFO_DIA[sel] : INICIAL_DIAS);
      }

      /* Linhas dos pares 1↔4, 2↔5, 3↔6 (desenhadas antes das caixas) */
      var geo = [[40, 0], [152, 1], [264, 2]];
      geo.forEach(function (g, i) {
        var y = g[0] + 50, cor = cores[i];
        VK.svgEl('line', { x1: 168, y1: y, x2: 212, y2: y, stroke: cor, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);
        VK.svgEl('circle', { cx: 168, cy: y, r: 3, fill: cor }, svg);
        VK.svgEl('circle', { cx: 212, cy: y, r: 3, fill: cor }, svg);
        VK.svgEl('text', { x: 190, y: y - 6, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: cor, text: (i + 1) + '↔' + (i + 4) }, svg);
      });
      VK.svgEl('line', { x1: 190, y1: 364, x2: 190, y2: 382, stroke: VK.colors.gold, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);

      DIAS.forEach(function (d) {
        if (d.n === 7) return;
        var linha = Math.floor((d.n - 1) % 3);
        var x = d.n <= 3 ? 4 : 212;
        caixa(d, x, 40 + linha * 112, 164, 100);
      });
      caixa(DIAS[6], 4, 382, 372, 84);

      var box = VK.infoBox(el, INICIAL_DIAS);
      el.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (!a) return;
        e.preventDefault();
        var p = a.getAttribute('data-verse').split(':');
        ctx.goToVerse(+p[0], +p[1]);
      });
      return function () {};
    }
  });
})();
