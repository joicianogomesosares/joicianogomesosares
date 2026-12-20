/* Capítulo 7 (o dilúvio como criação desfeita): cena 3D animada e comparação com a Mesopotâmia.
 * Fatos: somente os de genesis_01-10.md, capítulo 7 (e a ordem da criação do capítulo 1, reutilizada no cosmos).
 */
(function () {
  'use strict';

  var PARK = -999;          /* posição de partículas "guardadas" fora da cena */
  var DIAS_CHUVA = 40;      /* 7:12 — chuva de quarenta dias e quarenta noites */
  var DIAS_TOTAL = 150;     /* 7:24 — as águas prevaleceram cento e cinquenta dias */

  function L(ref, texto) { return '<a href="#" data-verse="' + ref + '">' + texto + '</a>'; }

  /* Nível da água (y da superfície): sobe de -2 (superfície do abismo) até 6 no dia 40, e fica. */
  function nivelDe(d) {
    var f = Math.min(Math.max(d, 0), DIAS_CHUVA) / DIAS_CHUVA;
    f = f * f * (3 - 2 * f);
    return -2 + 8 * f;
  }

  function fraseFase(d) {
    if (d <= 0) {
      return '<strong>Dia 0 · 7:11.</strong> No dia 17 do segundo mês, “todas as fontes do grande abismo se romperam e as comportas do céu se abriram”.';
    }
    if (d < DIAS_CHUVA) {
      return '<strong>Dias 1 a 39 · 7:12 e 7:17.</strong> “A chuva caiu sobre a terra por quarenta dias e quarenta noites”. As águas crescem e “levantaram a arca”.';
    }
    if (d === DIAS_CHUVA) {
      return '<strong>Dia 40 · 7:19–20.</strong> Fim dos quarenta dias de chuva. As águas “prevaleceram muito, muitíssimo” e subiram quinze côvados (cerca de 7 metros) acima dos montes.';
    }
    return '<strong>Dias 41 a 150 · 7:22–24.</strong> Morreu tudo o que estava em terra seca, e “restou somente Noé” (7:23). As águas “prevaleceram por cento e cinquenta dias” (7:24).';
  }

  var BASE_7 = '<p style="margin:0 0 8px">Em Gênesis 1, Deus separou as águas de cima das de baixo (' + L('1:6', 'Gn 1:6–7') +
    ') e depois juntou as de baixo para aparecer a terra seca (' + L('1:9', 'Gn 1:9') + '). Aqui, em um só dia, as duas águas se reencontram: ' +
    '<em>a criação andando para trás</em>, até o estado de 1:2.</p>';
  var RESSALVA_7 = '<p style="margin:8px 0 0"><em>Ressalva: a terra sobre as águas e a cúpula sobre a terra são a visão de mundo do antigo Oriente Próximo. ' +
    'A Bíblia usa essa linguagem para ensinar que as águas obedecem a Deus.</em></p>';

  VK.register(7, {
    id: 'criacao-desfeita',
    title: 'A criação desfeita',
    caption: 'Arraste o controle deslizante ou toque em “Animar”. As fontes do abismo se abrem, a chuva cai da cúpula e a água sobe até cobrir a terra e os montes.',
    kind: '3d',
    render: function (el, ctx) {
      var v = VK.three(el, { height: 440, distance: 42, theta: 0.6, phi: 1.05, target: [0, 3, 0], minDistance: 18, maxDistance: 95 });
      var T = v.THREE;
      var c = VK.lib.buildCosmos(v, { montes: true });

      /* Água que sobe: cilindro translúcido dentro da cúpula, de -2 até o nível. */
      var cheia = new T.Mesh(
        new T.CylinderGeometry(13.4, 13.4, 1, 72, 1, false),
        new T.MeshLambertMaterial({ color: 0x3f86b8, transparent: true, opacity: 0.6, depthWrite: false }));
      cheia.visible = false;
      v.scene.add(cheia);

      function particulas(n, cor, tam) {
        var arr = new Float32Array(n * 3);
        for (var i = 0; i < n; i++) arr[i * 3 + 1] = PARK;
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(arr, 3));
        var p = new T.Points(g, new T.PointsMaterial({ color: cor, size: tam, transparent: true, opacity: 0.85, depthWrite: false }));
        p.frustumCulled = false;
        v.scene.add(p);
        return { arr: arr, g: g, n: n };
      }
      /* Chuva: 900 gotas; fontes: 500 jatos. Total 1400 (limite leve). */
      var NC = 900, NF = 500;
      var chuva = particulas(NC, 0x9fd3f2, 0.16), fonte = particulas(NF, 0xdff3ff, 0.14);
      var vChuva = new Float32Array(NC), vFonte = new Float32Array(NF);

      function soltaChuva(i) {
        var a = Math.random() * Math.PI * 2, r = 8 * Math.sqrt(Math.random()), k = i * 3;
        chuva.arr[k] = Math.cos(a) * r;
        chuva.arr[k + 1] = 8 + Math.random() * 2;
        chuva.arr[k + 2] = Math.sin(a) * r;
        vChuva[i] = 12 + Math.random() * 6;
      }
      function soltaFonte(i, nivel) {
        /* jatos na faixa entre a borda da terra e a base da cúpula */
        var a = Math.random() * Math.PI * 2, r = 10.8 + 2.8 * Math.random(), k = i * 3;
        fonte.arr[k] = Math.cos(a) * r;
        fonte.arr[k + 1] = nivel;
        fonte.arr[k + 2] = Math.sin(a) * r;
        vFonte[i] = 10 + Math.random() * 7;
      }

      function atualizaChuva(dt, alvo, ativa) {
        var arr = chuva.arr;
        for (var i = 0; i < NC; i++) {
          var k = i * 3, y = arr[k + 1];
          if (y < -500) { if (ativa) soltaChuva(i); continue; }
          y -= vChuva[i] * dt;
          if (y <= alvo) {
            if (ativa) soltaChuva(i); else arr[k + 1] = PARK;
            continue;
          }
          arr[k + 1] = y;
        }
        chuva.g.attributes.position.needsUpdate = true;
      }
      function atualizaFontes(dt, nivel, ativa) {
        var arr = fonte.arr;
        for (var i = 0; i < NF; i++) {
          var k = i * 3, y = arr[k + 1];
          if (y < -500) { if (ativa) soltaFonte(i, nivel); continue; }
          vFonte[i] -= 20 * dt;
          y += vFonte[i] * dt;
          if (vFonte[i] < 0 && y <= nivel) {
            if (ativa) soltaFonte(i, nivel); else arr[k + 1] = PARK;
            continue;
          }
          arr[k + 1] = y;
        }
        fonte.g.attributes.position.needsUpdate = true;
      }

      /* Rótulos */
      var rotuloNivel = v.label('Nível da água', [0, 6, 0], 'small');
      v.label('Comportas do céu', [7.5, 9.6, 5.5], 'small');
      v.label('Fontes do grande abismo', [-2.5, -1.4, -7], 'small');

      /* Estado da animação */
      var dia = 0, tocando = false, ultimoDia = -1, api, box;

      function atualizaInfo() {
        var d = Math.round(dia);
        box.set(fraseFase(d) + BASE_7 + RESSALVA_7);
      }
      function ajustaDia(valor) {
        dia = valor;
        tocando = false;
        if (api && api.animar) api.animar.textContent = 'Animar';
      }

      api = VK.controls(el, [
        { type: 'range', id: 'dia', label: 'Dia do dilúvio', min: 0, max: DIAS_TOTAL, step: 1, value: 0,
          format: function (n) { return 'Dia ' + n; }, onInput: function (n) { ajustaDia(n); } },
        { type: 'button', id: 'animar', label: 'Animar', onClick: function (b) {
          if (tocando) { tocando = false; b.textContent = 'Animar'; return; }
          if (dia >= DIAS_TOTAL) dia = 0;
          tocando = true; b.textContent = 'Pausar';
        } }
      ]);
      var saida = api.dia.parentNode.querySelector('output');

      box = VK.infoBox(el, '');
      atualizaInfo();

      v.onFrame(function (dt) {
        if (tocando) {
          dia += dt * DIAS_TOTAL / 16;
          if (dia >= DIAS_TOTAL) { dia = DIAS_TOTAL; tocando = false; api.animar.textContent = 'Animar'; }
        }
        var d = Math.round(dia);
        var nv = nivelDe(dia);

        var h = nv + 2;
        cheia.visible = h > 0.05;
        if (cheia.visible) { cheia.scale.y = h; cheia.position.y = -2 + h / 2; }
        rotuloNivel.pos.set(0, nv + 1.4, 0);

        var ativa = dia < DIAS_CHUVA;
        atualizaChuva(dt, Math.max(nv, 0.2), ativa);
        atualizaFontes(dt, nv, ativa);

        if (d !== ultimoDia) {
          ultimoDia = d;
          api.dia.value = d;
          saida.textContent = 'Dia ' + d;
          atualizaInfo();
        }
      });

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

  /* ---------- Mesopotâmia × Gênesis (cartões que viram) ---------- */
  var TEMAS = [
    { t: 'Deuses', m: 'Muitos, em conflito', g: 'Um só Deus, que julga e salva' },
    { t: 'Motivo do dilúvio', m: 'O “barulho” humano, o capricho de um deus', g: 'O mal moral e a violência' },
    { t: 'Por que o herói é salvo', m: 'Um deus trai o segredo dos outros', g: 'A graça de Deus e a justiça de Noé' },
    { t: 'Os deuses na tempestade', m: 'Medo, arrependimento, fome', g: 'Soberania serena: Deus “se lembra” (' + L('8:1', '8:1') + ')' },
    { t: 'O sacrifício', m: 'Deuses famintos se juntam “como moscas”', g: 'Deus não precisa de comida; aceita a oferta e promete graça' },
    { t: 'O herói depois do dilúvio', m: 'Torna-se imortal, como um deus', g: 'Noé continua mortal, se embriaga e morre (' + L('9:29', '9:29') + ')' },
    { t: 'A população', m: 'Os deuses limitam os nascimentos', g: 'Deus renova a bênção: “sejam fecundos e multipliquem-se” (' + L('9:1', '9:1') + ')' },
    { t: 'O ser humano', m: 'Criado como mão de obra para os deuses', g: 'Criado à imagem de Deus (' + L('9:6', '9:6') + ')' }
  ];

  var ESTILO_ID = 'ch7-estilo';
  function garanteEstilo() {
    if (document.getElementById(ESTILO_ID)) return;
    var s = document.createElement('style');
    s.id = ESTILO_ID;
    s.textContent =
      '.ch7-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:10px}' +
      '.ch7-card{position:relative;perspective:1000px;min-height:210px;cursor:pointer;outline:none;border-radius:12px}' +
      '.ch7-card:focus-visible{box-shadow:0 0 0 3px var(--accent,#b07d2b)}' +
      '.ch7-in{position:absolute;inset:0;transition:transform .6s;transform-style:preserve-3d}' +
      '.ch7-card.virado .ch7-in{transform:rotateY(180deg)}' +
      '.ch7-face{position:absolute;inset:0;box-sizing:border-box;border-radius:12px;padding:14px 16px;border:1px solid var(--line,rgba(0,0,0,.16));' +
      'backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:auto;font:15px/1.45 var(--font-text,Georgia,serif);color:var(--ink,#2a2420)}' +
      '.ch7-front{background:var(--surface,#fffaf0);display:flex;flex-direction:column;justify-content:space-between}' +
      '.ch7-back{background:var(--surface-2,#f5ecd9);transform:rotateY(180deg)}' +
      '.ch7-n{font:600 12px var(--font-ui,system-ui,sans-serif);color:var(--muted,#6b5f52)}' +
      '.ch7-tema{font-size:18px;line-height:1.25;font-weight:700;color:var(--accent-strong,#8a5f1c)}' +
      '.ch7-dica{font:13px var(--font-ui,system-ui,sans-serif);color:var(--muted,#6b5f52)}' +
      '.ch7-back p{margin:2px 0 10px;font-size:14px}' +
      '.ch7-rot{display:block;font:700 12px var(--font-ui,system-ui,sans-serif);letter-spacing:.05em;text-transform:uppercase;color:var(--muted,#6b5f52)}' +
      '.ch7-rot.g{color:var(--accent,#b07d2b)}' +
      '.ch7-fonte{font-size:13px;color:var(--muted,#6b5f52);margin:10px 0 0}';
    document.head.appendChild(s);
  }

  VK.register(7, {
    id: 'mesopotamia-genesis',
    title: 'Mesopotâmia × Gênesis',
    caption: 'Toque em cada cartão para ver, lado a lado, o que os relatos mesopotâmicos dizem e o que diz Gênesis.',
    kind: 'svg',
    render: function (el, ctx) {
      garanteEstilo();
      var grade = VK.html('div', { class: 'ch7-grid' }, el);
      var cartoes = [];

      TEMAS.forEach(function (tema, i) {
        var cartao = VK.html('div', { class: 'ch7-card', role: 'button', tabindex: '0', 'aria-pressed': 'false' }, grade);
        var dentro = VK.html('div', { class: 'ch7-in' }, cartao);
        var frente = VK.html('div', { class: 'ch7-face ch7-front' }, dentro);
        VK.html('span', { class: 'ch7-n', text: (i + 1) + ' de ' + TEMAS.length }, frente);
        VK.html('span', { class: 'ch7-tema', text: tema.t }, frente);
        VK.html('span', { class: 'ch7-dica', text: 'Toque para comparar' }, frente);
        var verso = VK.html('div', { class: 'ch7-face ch7-back' }, dentro);
        VK.html('span', { class: 'ch7-rot', text: 'Mesopotâmia' }, verso);
        VK.html('p', { html: tema.m }, verso);
        VK.html('span', { class: 'ch7-rot g', text: 'Gênesis' }, verso);
        VK.html('p', { html: tema.g }, verso);
        cartoes.push(cartao);
      });

      function alterna(cartao) {
        var on = !cartao.classList.contains('virado');
        cartao.classList.toggle('virado', on);
        cartao.setAttribute('aria-pressed', on ? 'true' : 'false');
      }

      grade.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-verse]');
        if (a) {
          e.preventDefault();
          e.stopPropagation();
          var p = a.getAttribute('data-verse').split(':');
          ctx.goToVerse(+p[0], +p[1]);
          return;
        }
        var cartao = e.target.closest && e.target.closest('.ch7-card');
        if (cartao) alterna(cartao);
      });
      grade.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ch7-card')) {
          e.preventDefault();
          alterna(e.target);
        }
      });

      var api = VK.controls(el, [
        { type: 'button', id: 'todos', label: 'Virar todos', onClick: function (b) {
          var ainda = cartoes.some(function (c) { return !c.classList.contains('virado'); });
          cartoes.forEach(function (c) {
            c.classList.toggle('virado', ainda);
            c.setAttribute('aria-pressed', ainda ? 'true' : 'false');
          });
          b.textContent = ainda ? 'Voltar todos' : 'Virar todos';
        } }
      ]);
      VK.html('p', {
        class: 'ch7-fonte',
        html: 'Relatos citados: Atrahasis (cópia de por volta de 1640 a.C.) e Gilgamesh, tabuinha XI (cópia de Nínive, século VII a.C.), entre outros. Temas da tabela “As diferenças são decisivas” do capítulo 7.'
      }, el);
      return function () {};
    }
  });
})();
