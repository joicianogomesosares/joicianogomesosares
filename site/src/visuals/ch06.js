/* Capítulo 6 — A arca (tevah) em escala. Fatos do capítulo 6 de genesis_01-10.md. */
(function () {
  'use strict';

  var INFO = {
    arca: '<b>A arca (<i>tevah</i>)</b>: 300 × 50 × 30 côvados, cerca de 135 × 22 × 13 metros (<a href="#" data-verse="6:15">Gn 6:15</a>). Um côvado é a medida do cotovelo à ponta do dedo, cerca de 45 cm. A palavra <i>tevah</i> significa "caixa" e só aparece aqui e no cesto de Moisés (Êx 2:3). É uma <b>caixa</b>, não um navio: não tem leme, nem vela, nem remos. Noé não navega; ele é levado. A madeira é de <i>gofer</i>, que ninguém sabe identificar, coberta de betume por dentro e por fora (<a href="#" data-verse="6:14">Gn 6:14</a>). As proporções (comprimento seis vezes a largura, e dez vezes a altura) são as de uma embarcação estável.',
    porta: '<b>A porta</b>: fica na lateral da arca (<a href="#" data-verse="6:16">Gn 6:16</a>). O texto não dá o tamanho nem a posição exata da porta; no modelo ela é ilustrativa.',
    luz: '<b>A abertura para a luz</b>: fica um côvado (cerca de 45 cm) abaixo do alto (<a href="#" data-verse="6:16">Gn 6:16</a>). O texto não diz o tamanho dela; no modelo, a faixa é ilustrativa.',
    andar: '<b>Os três andares</b>: "o de baixo, o do meio e o de cima" (<a href="#" data-verse="6:16">Gn 6:16</a>). O texto não diz a altura de cada um; no modelo, os 13 metros foram divididos em três partes iguais.',
    qinnim: '<b>Os compartimentos (<i>qinnim</i>)</b>: literalmente "ninhos" (<a href="#" data-verse="6:14">Gn 6:14</a>). O texto não diz quantos são; no modelo, as divisórias são ilustrativas.',
    gilgamesh: '<b>Barco de Gilgamesh</b>: no relato babilônico, um <b>cubo</b> de uns 60 m de lado, com sete andares. Está na mesma escala da arca. Um cubo seria muito instável na água; a arca bíblica tem a proporção de uma embarcação estável (<a href="#" data-verse="6:15">Gn 6:15</a>).',
    atrahasis: '<b>Barco de Atrahasis</b>: forma descrita na tabuinha; tamanho ilustrativo. A tabuinha foi publicada por Irving Finkel em 2014 e descreve um enorme barco redondo de junco revestido de betume. O capítulo não dá medidas para ele, então o modelo não as usa.',
    pessoa: '<b>Escala: uma pessoa de 1,7 m</b>. Não é citada no texto; serve só para dar a noção de tamanho. Use a vista "pessoa (escala)" para vê-la de perto.',
    campo: '<b>Escala: um campo de futebol</b>, com cerca de 105 m de comprimento. Também não é citado no texto; serve para comparar a arca com algo conhecido.'
  };

  var START = 'Arraste para girar. Clique em uma parte do modelo para ver a explicação. Unidade do modelo: 1 metro.';

  VK.register(6, {
    id: 'arca-3d',
    title: 'A arca em escala real',
    caption: 'Gire o modelo e clique nas partes da arca. Compare com outros barcos, todos na mesma escala.',
    kind: '3d',
    render: function (el, ctx) {
      var narrow = (el.clientWidth || 700) < 520;
      var VIEW = {
        geral: { t: [-5, 5, 0], r: narrow ? 310 : 200, th: 0.55, ph: 1.12 },
        comparar: { t: [40, 6, 0], r: narrow ? 480 : 300, th: 0.55, ph: 1.12 },
        pessoa: { t: [-100, 1.2, 12], r: 9, th: 0.5, ph: 1.3 },
        porta: { t: [-20, 4, 11], r: 42, th: 0.2, ph: 1.35 },
        corte: { t: [-18, 6, 0], r: narrow ? 250 : 170, th: 0.3, ph: 1.2 }
      };
      var X2 = 137.5;                 // posição dos barcos de comparação
      var mode = 'arca', cut = false;
      var arkG = null, cmpG = null;
      var staticPick = [], dynPick = [], matsCreated = [];
      var cmpLabels = {};

      /* controles (acima do 3D) */
      VK.controls(el, [
        { type: 'select', id: 'cmp', label: 'Comparar com', value: 'arca', options: [
          { value: 'arca', label: 'só a arca' },
          { value: 'gilgamesh', label: 'barco de Gilgamesh' },
          { value: 'atrahasis', label: 'barco de Atrahasis' }
        ], onChange: function (val) { mode = val; rebuild(); } },
        { type: 'toggle', id: 'corte', label: 'Mostrar corte', value: false, onChange: function (on) { cut = on; rebuild(); } },
        { type: 'select', id: 'vista', label: 'Vista', value: 'geral', options: [
          { value: 'geral', label: 'geral' },
          { value: 'pessoa', label: 'pessoa (escala)' },
          { value: 'porta', label: 'porta' }
        ], onChange: function (val) { setView(val === 'geral' && mode !== 'arca' ? 'comparar' : val); } }
      ]);

      var v = VK.three(el, {
        height: narrow ? 380 : 460, distance: VIEW.geral.r, target: VIEW.geral.t,
        theta: VIEW.geral.th, phi: VIEW.geral.ph, minDistance: 8, maxDistance: 900, far: 4000
      });
      var T = v.THREE, S = v.scene;
      var th = VK.theme();

      function setView(name) {
        var q = VIEW[name];
        v.setTarget(q.t[0], q.t[1], q.t[2]);
        v.setView(q.th, q.ph, q.r);
      }

      /* luz e chão */
      S.add(new T.HemisphereLight(0xfff8ea, 0x7b6a4c, 0.85));
      var sun = new T.DirectionalLight(0xffffff, 1.0);
      sun.position.set(90, 160, 110);
      S.add(sun);
      var ground = new T.Mesh(new T.PlaneGeometry(8000, 8000),
        new T.MeshStandardMaterial({ color: th.dark ? 0x3b3830 : 0xd8c9a3, roughness: 1 }));
      ground.rotation.x = -Math.PI / 2;
      S.add(ground);

      /* campo de futebol (referência) */
      var field = new T.Mesh(new T.PlaneGeometry(105, 68), new T.MeshStandardMaterial({ color: 0x5f8f45, roughness: 1 }));
      field.rotation.x = -Math.PI / 2;
      field.position.set(0, 0.05, -120);
      field.userData.key = 'campo';
      S.add(field);
      staticPick.push(field);
      var fieldLines = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(105, 68)), new T.LineBasicMaterial({ color: 0xffffff }));
      fieldLines.rotation.x = -Math.PI / 2;
      fieldLines.position.set(0, 0.08, -120);
      S.add(fieldLines);
      v.label('campo de futebol: 105 m', [0, 3, -120], 'small');

      /* pessoa de 1,7 m (referência) */
      var personMat = new T.MeshStandardMaterial({ color: 0xb5652f, roughness: 0.7 });
      var person = new T.Group();
      var legs = new T.Mesh(new T.CylinderGeometry(0.2, 0.18, 0.7, 12), personMat);
      legs.position.y = 0.35;
      var torso = new T.Mesh(new T.CylinderGeometry(0.24, 0.22, 0.75, 12), personMat);
      torso.position.y = 1.07;
      var head = new T.Mesh(new T.SphereGeometry(0.17, 16, 12), new T.MeshStandardMaterial({ color: 0xe0b48f }));
      head.position.y = 1.56;
      [legs, torso, head].forEach(function (m) { m.userData.key = 'pessoa'; person.add(m); staticPick.push(m); });
      person.position.set(-100, 0, 12);
      S.add(person);
      v.label('pessoa: 1,7 m', [-100, 3.4, 12], 'small');

      /* material de madeira (textura de tábuas) */
      function makeWood() {
        var c = document.createElement('canvas');
        c.width = 256; c.height = 256;
        var x = c.getContext('2d');
        for (var i = 0; i < 8; i++) {
          x.fillStyle = i % 2 ? '#7a5532' : '#6a4726';
          x.fillRect(0, i * 32, 256, 32);
          x.fillStyle = 'rgba(25,14,6,.7)';
          x.fillRect(0, i * 32, 256, 3);
        }
        x.strokeStyle = 'rgba(30,18,8,.18)';
        for (var j = 0; j < 40; j++) {
          var y = (j * 97) % 256;
          x.beginPath(); x.moveTo(0, y); x.lineTo(256, y + ((j * 31) % 7) - 3); x.stroke();
        }
        var tex = new T.CanvasTexture(c);
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.colorSpace = T.SRGBColorSpace;
        return tex;
      }
      var woodTex = makeWood();
      function mat(params) {
        var m = new T.MeshStandardMaterial(params);
        matsCreated.push(m);
        return m;
      }
      function wood() { return mat({ map: woodTex, color: 0xffffff, roughness: 0.9 }); }

      function slab(g, w, h, d, x, y, z, key, m) {
        var mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m);
        mesh.position.set(x, y, z);
        if (key) { mesh.userData.key = key; dynPick.push(mesh); }
        g.add(mesh);
        return mesh;
      }

      /* a arca: 135 × 22 × 13 m; corte mostra os andares e os compartimentos */
      function buildArk(cutView) {
        var g = new T.Group();
        var L = 135, W = 22, H = 13, t = 0.6, m = wood();
        slab(g, L, t, W, 0, t / 2, 0, 'arca', m);                    // assoalho
        slab(g, L, t, W, 0, H - t / 2, 0, 'arca', m);                // teto
        slab(g, L, H, t, 0, H / 2, -W / 2 + t / 2, 'arca', m);       // parede de trás
        slab(g, t, H, W, -L / 2 + t / 2, H / 2, 0, 'arca', m);       // popa
        slab(g, t, H, W, L / 2 - t / 2, H / 2, 0, 'arca', m);        // proa
        if (!cutView) {
          slab(g, L, H, t, 0, H / 2, W / 2 - t / 2, 'arca', m);      // parede da frente (fechada)
          var dark = mat({ color: 0x2a1b10, roughness: 1 });
          slab(g, 6, 6, 0.3, -20, 3, W / 2 + 0.15, 'porta', dark);   // porta
          slab(g, 30, 0.9, 0.3, 0, H - 0.9, W / 2 + 0.15, 'luz', dark); // abertura para a luz, ~1 côvado do alto
        } else {
          var decks = [H / 3, 2 * H / 3];
          decks.forEach(function (yy) {
            slab(g, L - 2 * t, 0.4, W - 2 * t, 0, yy, 0, 'andar', m);     // andares
          });
          [-45, -15, 15, 45].forEach(function (xx) {
            slab(g, 0.4, H - 2 * t, W - 2 * t, xx, H / 2, 0, 'qinnim', m); // compartimentos
          });
        }
        return g;
      }

      /* Gilgamesh: cubo de 60 m com sete andares */
      function buildCubo() {
        var g = new T.Group();
        var stone = mat({ color: 0xc2a77a, roughness: 1 });
        var band = mat({ color: 0x6f5a3a, roughness: 1 });
        var cube = new T.Mesh(new T.BoxGeometry(60, 60, 60), stone);
        cube.position.set(X2, 30, 0);
        cube.userData.key = 'gilgamesh';
        g.add(cube); dynPick.push(cube);
        for (var i = 1; i < 7; i++) {
          var b = new T.Mesh(new T.BoxGeometry(60.4, 0.5, 60.4), band);
          b.position.set(X2, i * 60 / 7, 0);
          b.userData.key = 'gilgamesh';
          g.add(b); dynPick.push(b);
        }
        return g;
      }

      /* Atrahasis: barco redondo (tamanho ilustrativo) */
      function buildRedondo() {
        var g = new T.Group();
        var reed = mat({ color: 0xc9b070, roughness: 1 });
        var tar = mat({ color: 0x2e2015, roughness: 0.8 });
        var bowl = new T.Mesh(new T.SphereGeometry(30, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), reed);
        bowl.scale.set(1, 0.45, 1);
        bowl.position.set(X2, 0, 0);
        bowl.userData.key = 'atrahasis';
        g.add(bowl); dynPick.push(bowl);
        var rim = new T.Mesh(new T.TorusGeometry(30, 0.9, 8, 56), tar);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(X2, 0.4, 0);
        rim.userData.key = 'atrahasis';
        g.add(rim); dynPick.push(rim);
        return g;
      }

      /* rótulos de medidas */
      v.label('300 côvados ≈ 135 m', [0, 19, 0], 'accent');
      v.label('altura 30 côvados ≈ 13 m', [-72, 15.5, -6], 'small');
      v.label('largura 50 côvados ≈ 22 m', [0, 1, 18], 'small');
      cmpLabels.gilgamesh = v.label('Gilgamesh: cubo de ~60 m, 7 andares', [X2, 64, 0], 'small');
      cmpLabels.atrahasis = v.label('Atrahasis: forma redonda (tamanho ilustrativo)', [X2, 18, 0], 'small');

      function disposeGroup(g) {
        if (!g) return;
        S.remove(g);
        g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
      }

      function rebuild() {
        disposeGroup(arkG); disposeGroup(cmpG);
        matsCreated.splice(0).forEach(function (m) { m.dispose(); });
        dynPick.length = 0;
        arkG = buildArk(cut);
        S.add(arkG);
        cmpG = mode === 'gilgamesh' ? buildCubo() : (mode === 'atrahasis' ? buildRedondo() : null);
        if (cmpG) S.add(cmpG);
        setView(cut ? 'corte' : (mode === 'arca' ? 'geral' : 'comparar'));
        cmpLabels.gilgamesh.visible = mode === 'gilgamesh';
        cmpLabels.atrahasis.visible = mode === 'atrahasis';
      }

      /* explicação ao clicar */
      var info = VK.infoBox(el, START);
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
        var hits = ray.intersectObjects(staticPick.concat(dynPick), false);
        if (hits.length && INFO[hits[0].object.userData.key]) info.set(INFO[hits[0].object.userData.key]);
      });

      rebuild();

      return function cleanup() {
        matsCreated.splice(0).forEach(function (m) { m.dispose(); });
        woodTex.dispose();
        v.dispose();
      };
    }
  });
})();
