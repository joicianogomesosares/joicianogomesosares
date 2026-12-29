/* Carregador do site na internet: confere a sessão, abre os arquivos cifrados na memória e entrega ao leitor (app.js).
   Nada daqui vira arquivo na página: textos vêm com as letras trocadas, imagens e vídeos só existem enquanto estão na tela. */
(function () {
'use strict';
var eu = document.currentScript, NO = eu.nonce || eu.getAttribute('nonce'), BASE = eu.getAttribute('data-b'), TAM = +eu.getAttribute('data-t'), MAN = {}, Q = 262144, AVISO = 'O conteúdo deste estudo é protegido.';
var $ = function (i) { return document.getElementById(i); }, tela = $('abre'), diz = $('abret'), fio = tela.querySelector('.fio b'), bt = tela.querySelector('button');

/* ---------- rede ---------- */
function pede(u, c) { return fetch(u, { method: c ? 'POST' : 'GET', credentials: 'same-origin', cache: c ? 'no-store' : 'default', headers: c ? { 'x-leitura': '1', 'content-type': 'application/json' } : { 'x-leitura': '1' }, body: c ? JSON.stringify(c) : undefined }); }
function cola(p, n) { var o = new Uint8Array(n), i = 0; p.forEach(function (x) { o.set(x, i); i += x.length; }); return o; }
function falha(r) { var e = Error('resposta ' + r.status); e.st = r.status; return e; }
function baixa(n, nota) {
  return pede('/b/' + n).then(function (r) {
    if (!r.ok) throw falha(r); if (!nota || !r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { return new Uint8Array(b); });
    var l = r.body.getReader(), p = [], t = 0; return (function mais() { return l.read().then(function (x) { if (x.done) return cola(p, t); p.push(x.value); t += x.value.length; nota(t); return mais(); }); })();
  });
}
/* a rede caiu ou o servidor tropeçou: tenta de novo daqui a pouco, até três vezes. O que o site recusou (404, 403…) não se repete. abrindo: sem internet, avisa logo */
function teima(f, abrindo, vez) { return f()['catch'](function (e) {
  if ((e && e.st && e.st < 500) || (abrindo && navigator.onLine === false) || (vez = (vez || 0) + 1) > 3) throw e;
  if (abrindo) diz.textContent = 'A internet falhou por um instante. Tentando de novo…';
  return new Promise(function (k) { setTimeout(k, vez * vez * 1000); }).then(function () { return teima(f, abrindo, vez); });
}); }
/* o site foi atualizado enquanto a página estava aberta: abre de novo, uma vez só */
function renova() { try { var q = +sessionStorage.getItem('renova') || 0; if (Date.now() - q < 60000) return false; sessionStorage.setItem('renova', Date.now()); } catch (e) { return false; } location.reload(); return true; }

/* ---------- cifra ---------- */
function un64(s) { var b = atob(s), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
function chave(k) { return crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, ['decrypt']); }
function quadro(k, b, i) { var iv = new Uint8Array(12); new DataView(iv.buffer).setUint32(8, i); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, k, b).then(function (x) { return new Uint8Array(x); }); }
function decifra(b, k) { return chave(k).then(function (c) { var p = []; for (var i = 0, o = 0; o < b.length; i++, o += Q + 16) p.push(quadro(c, b.subarray(o, o + Q + 16), i)); return Promise.all(p); }).then(function (q) { return cola(q, q.reduce(function (s, x) { return s + x.length; }, 0)); }); }
function infla(z, n) { if (window.DecompressionStream) try { var d = new DecompressionStream('deflate-raw'); return new Response(new Blob([z]).stream().pipeThrough(d)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); } catch (e) {} return Promise.resolve(inf(z, n)); }
function arquivo(p) { var m = MAN[p]; if (!m) return Promise.reject(Error('sem ' + p)); return teima(function () { return baixa(m[0]).then(function (b) { return decifra(b, m[1]); }); })['catch'](function (e) { if (e.st === 404) renova(); if (e.st === 401 || e.st === 403) sai(); throw e; }); }
function cabeca(b) { var n = new DataView(b.buffer, b.byteOffset).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), 4 + n]; }
function roda(t) { var s = document.createElement('script'); s.setAttribute('nonce', NO); s.nonce = NO; s.textContent = t; document.head.appendChild(s); s.remove(); }
function sai(m) { try { if (m) sessionStorage.setItem('saiu', m); } catch (e) {} location.replace('/'); }

/* ---------- imagens: a página pede pelo nome, e recebe um desenho vazio do mesmo tamanho até a imagem chegar ---------- */
var RE = /#((?:img|video)\/[a-z0-9_]+\.(?:jpg|webp))/, FUNDO = {}, IO = window.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { IO.unobserve(x.target); var f = espera.get(x.target); espera['delete'](x.target); if (f) f(); } }); }, { rootMargin: '500px 300px' }) : null, espera = new WeakMap();
function nova(p) { return arquivo(p).then(function (b) { return URL.createObjectURL(new Blob([b], { type: /webp$/.test(p) ? 'image/webp' : 'image/jpeg' })); }); }
function fundo(p) { return FUNDO[p] || (FUNDO[p] = nova(p)['catch'](function (e) { delete FUNDO[p]; throw e; })); }
function perto(e, f) { if (!IO) return f(); espera.set(e, f); IO.observe(e); }
function nada() {}
function trata(e) {
  var c, p; if (!e || e.nodeType !== 1) return;
  if (e.tagName === 'IMG') {
    if (!(c = RE.exec(e.getAttribute('src') || ''))) return; p = c[1]; var s = /#(img\/[a-z0-9_]+_m\.webp)/.exec(e.getAttribute('srcset') || ''), l = innerWidth * (parseFloat(e.getAttribute('sizes')) || 100) / 100 * Math.min(devicePixelRatio || 1, 2);
    e.setAttribute('data-arq', p); if (s && l <= 1200) p = s[1]; if (e.hasAttribute('srcset')) e.removeAttribute('srcset');
    var de = e.getAttribute('data-arq'), poe = function () { nova(p).then(function (u) { if (e.getAttribute('data-arq') !== de) return URL.revokeObjectURL(u); var fim = function () { if (e.src !== u) return; URL.revokeObjectURL(u); e.removeEventListener('load', fim); e.removeEventListener('error', fim); }; e.addEventListener('load', fim); e.addEventListener('error', fim); e.src = u; })['catch'](nada); };
    if (e.getAttribute('loading') === 'lazy') perto(e, poe); else poe();
  } else if (e.tagName === 'VIDEO') { if ((c = RE.exec(e.getAttribute('poster') || ''))) { p = c[1]; e.removeAttribute('poster'); perto(e, function () { fundo(p).then(function (u) { e.poster = u; })['catch'](nada); }); } }
  else if (e.style && (c = RE.exec(e.style.backgroundImage || ''))) { p = c[1]; e.style.backgroundImage = 'none'; perto(e, function () { fundo(p).then(function (u) { e.style.backgroundImage = 'url("' + u + '")'; })['catch'](nada); }); }
}
new MutationObserver(function (L) { L.forEach(function (m) {
  if (m.type !== 'childList') { if (m.attributeName !== 'style' || (m.target.style.backgroundImage || '').indexOf('#img/') > 0) trata(m.target); return; }
  [].forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; trata(n); [].forEach.call(n.querySelectorAll('img,video,[style*="#img/"]'), trata); });
}); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'poster', 'style'] });
window.ARQ = function (p) { var m = MAN[p]; return m && m[3] ? 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="' + m[3] + '" height="' + m[4] + '"/>') + '#' + p : p; };
/* programas grandes, só quando uma cena 3D pede */
window.TRAZ = function (p) { return arquivo(p).then(function (z) { return infla(z, MAN[p][3]); }).then(function (b) { roda(new TextDecoder().decode(b)); }); };

/* ---------- vídeo: entra aos pedaços (MediaSource); onde isso não existe, inteiro e só na memória ---------- */
window.FILME = function (v, p, falhou) {
  var m = MAN[p], vivo = true, ct = window.AbortController ? new AbortController() : null, D = null, tem = 0, cab = null, sg = 0, ms = null, sb = null, url = '', modo = window.MediaSource && !/apple/i.test(navigator.vendor || '') ? 1 : 0, cheio = false, av = null;
  function acaba() { vivo = false; if (ct) ct.abort(); if (url) URL.revokeObjectURL(url); if (av) av.remove(); D = null; }
  function erro() { if (!vivo) return; acaba(); falhou(); }
  function conta() { if (modo || !vivo) return; if (!av) { av = document.createElement('p'); av.setAttribute('role', 'status'); av.style.cssText = 'position:absolute;left:0;right:0;top:50%;margin:-1em 0 0;text-align:center;color:#fff;font:600 17px Fig,sans-serif;text-shadow:0 0 12px #000,0 0 4px #000;pointer-events:none'; v.parentNode.appendChild(av); } av.textContent = 'Preparando o vídeo… ' + Math.min(99, Math.round(tem / m[2] * 100)) + '%'; }
  function inteiro() { if (!vivo || !cheio) return; if (av) { av.remove(); av = null; } url = URL.createObjectURL(new Blob([D.subarray(cab.o)], { type: 'video/mp4' })); v.src = url; var q = v.play(); if (q && q.catch) q.catch(nada); }
  function abreMs() { ms = new MediaSource(); url = URL.createObjectURL(ms); ms.addEventListener('sourceopen', function () { URL.revokeObjectURL(url); url = ''; anda(); }, { once: true }); v.src = url; }
  function troca() { if (!modo || !vivo) return; modo = 0; sb = ms = null; v.removeAttribute('src'); conta(); inteiro(); }
  function anda() { /* junta ao vídeo o próximo pedaço que já chegou */
    if (!vivo || !modo || !cab || !cab.x || !ms || ms.readyState !== 'open') return;
    try {
      if (!sb) { if (!MediaSource.isTypeSupported(cab.m)) return troca(); sb = ms.addSourceBuffer(cab.m); ms.duration = cab.d; sb.addEventListener('updateend', anda); sb.appendBuffer(cab.x.subarray(0, cab.i)); return; }
      if (sb.updating) return; var s = cab.s[sg]; if (!s) { if (ms.readyState === 'open') ms.endOfStream(); return; } if (cab.o + s[2] > tem) return;
      var n = s[2] - s[1], b = new Uint8Array(s[0] + 8 + n); b.set(cab.x.subarray(cab.p, cab.p + s[0])); new DataView(b.buffer).setUint32(s[0], n + 8); b.set([109, 100, 97, 116], s[0] + 4); b.set(D.subarray(cab.o + s[1], cab.o + s[2]), s[0] + 8); sb.appendBuffer(b); sg++; cab.p += s[0];
    } catch (e) { if (e && e.name === 'QuotaExceededError') { var a = v.currentTime - 6; if (a > 1 && !sb.updating) sb.remove(0, a); else setTimeout(anda, 700); } else troca(); }
  }
  function chegou(b) { D.set(b, tem); tem += b.length; if (!cab && tem > 4) { var h = cabeca(D); cab = h[0]; cab.o = h[1] + cab.z; cab.p = cab.i; infla(D.slice(h[1], cab.o), cab.t).then(function (x) { cab.x = x; anda(); })['catch'](erro); } conta(); anda(); }
  v.disableRemotePlayback = true; v.addEventListener('error', function () { if (!vivo || !v.getAttribute('src')) return; if (modo) troca(); else erro(); });
  if (modo) abreMs(); else conta(); D = new Uint8Array(m[2]);
  Promise.all([chave(m[1]), fetch('/b/' + m[0], { credentials: 'same-origin', headers: { 'x-leitura': '1' }, signal: ct ? ct.signal : undefined })]).then(function (r) {
    var k = r[0]; r = r[1]; if (!r.ok) { if (r.status === 404) renova(); throw falha(r); } var res = new Uint8Array(0), i = 0, fila = Promise.resolve();
    var come = function (x, ult) { if (x && x.length) { var y = new Uint8Array(res.length + x.length); y.set(res); y.set(x, res.length); res = y; } while (res.length >= Q + 16 || (ult && res.length)) { (function (c, j) { fila = fila.then(function () { return quadro(k, c, j); }).then(function (b) { if (vivo) chegou(b); }); })(res.slice(0, Q + 16), i++); res = res.slice(Q + 16); } };
    if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { come(new Uint8Array(b), true); return fila; });
    var l = r.body.getReader(); return (function mais() { return l.read().then(function (x) { if (!vivo) return; if (x.done) { come(null, true); return fila; } come(x.value); return mais(); }); })();
  }).then(function () { cheio = true; if (!modo) inteiro(); else anda(); })['catch'](erro);
  return function () { if (!vivo) return; acaba(); };
};

/* ---------- busca: o texto legível só existe no servidor ---------- */
window.BUSCA = function (c) { return pede('/busca', c).then(function (r) { if (r.status === 401 || r.status === 403) sai(); if (!r.ok) throw falha(r); return r.json(); }); };

/* ---------- abertura ---------- */
function convite() { var m = /^#convite=([a-z0-9]{2,16}\.[\w-]{20,60})$/.exec(location.hash); if (!m) return Promise.resolve(); try { history.replaceState(null, '', '/'); } catch (e) {} return pede('/entrar', { c: m[1] })['catch'](nada); }
function abre() {
  bt.hidden = true; diz.textContent = 'Abrindo…'; fio.style.transform = 'scaleX(.04)';
  if (!window.crypto || !crypto.subtle || !window.FontFace) { diz.textContent = 'Este navegador é antigo demais para abrir o estudo. Atualize-o ou use o Chrome, o Safari, o Edge ou o Firefox.'; return; }
  convite().then(function () { return Promise.all([teima(function () { return pede('/chave', {}).then(function (r) { if (r.status === 401 || r.status === 403) return r.json()['catch'](function () { return {}; }).then(function (j) { sai(j.erro); return new Promise(nada); }); if (!r.ok) throw falha(r); return r.json(); }); }, 1), teima(function () { return baixa(BASE, function (t) { fio.style.transform = 'scaleX(' + (.04 + .9 * Math.min(1, t / TAM)) + ')'; }); }, 1)]); })
    .then(function (r) { return decifra(r[1], r[0].k).then(function (b) { return infla(b.subarray(4), new DataView(b.buffer, b.byteOffset).getUint32(0, true)); }).then(function (b) { return monta(b, r[0]); }); })
    ['catch'](function (e) { if (e && e.st === 404 && renova()) return; if (window.console) console.error(e); tela.hidden = false; document.body.classList.add('espera'); diz.textContent = navigator.onLine === false ? 'Sem ligação com a internet.' : 'Não foi possível abrir agora.'; bt.hidden = false; });
}
function monta(b, s) {
  var h = cabeca(b), o = {}, p = h[1], t = new TextDecoder(); h[0].forEach(function (x) { o[x[0]] = b.subarray(p, p + x[1]); p += x[1]; });
  MAN = JSON.parse(t.decode(o.m));
  /* cada letra trocada ganha, por sorteio, um entre oito sinais que têm o mesmo desenho */
  var d = o.d, n = d.length, u = new Uint16Array(n), z = crypto.getRandomValues(new Uint8Array(65536)); for (var i = 0; i < n; i++) { var c = d[i]; u[i] = c < 128 ? c : 0xe000 + (c & 127) + ((z[(i * 7919) & 65535] & 7) << 7); }
  var D = JSON.parse(new TextDecoder('utf-16le').decode(u)), cod = JSON.parse(t.decode(o.js)); u = null;
  return Promise.all(JSON.parse(t.decode(o.f)).map(function (f) { return (o[f[1]] ? Promise.resolve(o[f[1]]) : arquivo('fonts/' + f[1])).then(function (b) { var q = { weight: f[3].weight, style: f[3].style, display: 'block' }; if (f[2]) q.unicodeRange = f[2]; return new FontFace(f[0], b, q).load(); }); })).then(function (fs) {
    fs.forEach(function (f) { document.fonts.add(f); }); var st = document.createElement('style'); st.textContent = t.decode(o.css); $('espera').replaceWith(st); document.body.classList.remove('espera'); tela.remove();
    window.__D = D; D = null; window.LEITOR_LICENCA = s.a ? '' : s.n; cod.forEach(roda); conta(s); try { sessionStorage.removeItem('renova'); sessionStorage.removeItem('entrou'); } catch (e) {}
  });
}
/* em Ajustes: de quem é o convite, e a saída */
function conta(s) {
  var a = $('ajustes'), f = document.createElement('fieldset'), l = document.createElement('legend'); f.id = 'aConta'; l.textContent = s.a ? 'Acesso' : 'Convite'; f.appendChild(l);
  var g = document.createElement(s.a ? 'a' : 'span'); if (s.a) { g.href = '/convites'; g.textContent = 'Convites'; } else g.textContent = s.n; f.appendChild(g); var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Sair'; b.addEventListener('click', function () { pede('/sair', {}).then(function () { sai('Você saiu deste aparelho. Para voltar, toque no link que você recebeu.'); }, function () { sai(); }); }); f.appendChild(b); a.appendChild(f);
}
addEventListener('keyup', function (e) { if (e.key === 'PrintScreen' && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(AVISO)['catch'](nada); });
addEventListener('hashchange', function () { if (/^#convite=/.test(location.hash)) convite().then(function (r) { if (r && r.ok) location.reload(); }); }); /* outro convite aberto na mesma aba */
bt.addEventListener('click', abre); eu.remove(); abre();
})();
