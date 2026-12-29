(function () {
'use strict';
var f = document.getElementById('f'), c = document.getElementById('c'), e = document.getElementById('e'), b = f.querySelector('button');
function acha(t) { var m = /([a-z0-9]{2,16}\.[\w-]{20,60})\s*$/.exec(t || ''); return m && m[1]; }
function entra(x) {
  if (!x) { e.textContent = 'Isto não parece um convite. Copie o link inteiro, do jeito que você recebeu.'; return; }
  e.textContent = 'Conferindo o convite…'; b.disabled = true;
  fetch('/entrar', { method: 'POST', credentials: 'same-origin', headers: { 'x-leitura': '1', 'content-type': 'application/json' }, body: JSON.stringify({ c: x }) }).then(function (r) {
    if (r.ok) { try { sessionStorage.setItem('entrou', '1'); } catch (x) {} location.replace('/'); return; }
    return r.json().catch(function () { return {}; }).then(function (j) { e.textContent = j.erro || (r.status === 429 ? 'Muitas tentativas seguidas. Espere um minuto e tente de novo.' : 'Não foi possível conferir o convite agora. Tente de novo daqui a pouco.'); b.disabled = false; });
  }).catch(function () { e.textContent = 'Sem ligação com a internet. Tente de novo.'; b.disabled = false; });
}
f.addEventListener('submit', function (ev) { ev.preventDefault(); entra(acha(c.value)); });
function doEndereco() { var m = /^#convite=(.+)$/.exec(location.hash); if (!m) return; try { history.replaceState(null, '', '/'); } catch (x) {} entra(acha(m[1])); }
try { if (sessionStorage.getItem('entrou')) { e.textContent = 'O convite vale, mas o navegador não guardou a sua entrada. Ligue os cookies deste site e tente de novo.'; sessionStorage.removeItem('entrou'); } var s = sessionStorage.getItem('saiu'); if (s) { e.textContent = s; sessionStorage.removeItem('saiu'); } } catch (x) {}
addEventListener('hashchange', doEndereco); doEndereco();
})();
