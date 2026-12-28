(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, L = [];
function cria(t, x, c) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }
function pede(c) { $('e').textContent = ''; return fetch('/gerir', { method: 'POST', credentials: 'same-origin', headers: { 'x-leitura': '1', 'content-type': 'application/json' }, body: JSON.stringify(c) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.status === 401) { location.replace('/'); throw 0; } if (!r.ok) throw Error(j.erro || 'Não deu certo agora. Tente de novo daqui a pouco.'); L = j.l; mostra(); return j; }); }).catch(function (e) { if (e) $('e').textContent = e.message && !/fetch/i.test(e.message) ? e.message : 'Sem ligação com a internet. Tente de novo.'; throw e; }); }
function dia(t) { return new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }); }
function link(x) { return location.origin + '/#convite=' + x.k; }
function cartao(x) {
  var o = $('novo'), u = link(x), eu = x.id === 'adm'; o.textContent = ''; o.appendChild(cria('p', eu ? 'Este é o seu link, o de quem administra. Guarde-o bem: ele abre o estudo e esta página em outro aparelho seu. Não mande a ninguém.' : 'Este é o link de ' + x.n + ':')); o.appendChild(cria('code', u));
  var c = cria('button', 'Copiar o link'), w = cria('a', 'Mandar pelo WhatsApp', 'bt'); c.type = 'button'; c.addEventListener('click', function () { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { c.textContent = 'Copiado'; }, function () { c.textContent = 'Selecione o link acima e copie'; }); });
  w.href = 'https://wa.me/?text=' + encodeURIComponent('Um convite para você ler o primeiro e o último livro da Bíblia já entendendo, a partir do hebraico e do grego. O link é só seu: ' + u); w.target = '_blank'; w.rel = 'noopener noreferrer'; o.appendChild(c); if (!eu) o.appendChild(w); o.hidden = false; o.scrollIntoView({ block: 'nearest' });
}
function mostra() {
  var ul = $('l'); ul.textContent = ''; $('t').textContent = L.length > 1 ? 'Convites criados' : 'Você ainda não criou nenhum convite';
  L.forEach(function (x) {
    var li = cria('li', null, x.x ? 'cortado' : ''), d = cria('div'), u = x.ap.reduce(function (a, b) { return Math.max(a, b); }, 0), q = x.ap.length; d.appendChild(cria('strong', x.n));
    d.appendChild(cria('small', (x.x ? 'Cortado em ' + dia(x.x) + '. ' : '') + (q ? 'Aberto em ' + q + ' de ' + x.m + (x.m > 1 ? ' aparelhos' : ' aparelho') + '. Última leitura: ' + dia(u) + '.' : 'Ainda não foi aberto.'))); li.appendChild(d);
    var b = function (t, f) { var e = cria('button', t); e.type = 'button'; e.addEventListener('click', f); li.appendChild(e); };
    if (!x.x) b('Ver o link', function () { cartao(x); }); if (q && !x.x) b('Liberar outros aparelhos', function () { if (confirm('Os aparelhos em que ' + x.n + ' já entrou vão pedir o link de novo. Continuar?')) pede({ a: 'zera', id: x.id }).catch(function () {}); });
    if (x.id !== 'adm') b(x.x ? 'Devolver o acesso' : 'Cortar o acesso', function () { if (x.x || confirm('Cortar o acesso de ' + x.n + '? A pessoa deixa de entrar na próxima vez que abrir o site.')) pede({ a: x.x ? 'volta' : 'corta', id: x.id }).catch(function () {}); });
    if (x.x) b('Apagar da lista', function () { if (confirm('Apagar o convite de ' + x.n + ' para sempre? O link dessa pessoa não volta a funcionar.')) pede({ a: 'apaga', id: x.id }).catch(function () {}); }); ul.appendChild(li);
  });
}
$('f').addEventListener('submit', function (e) { e.preventDefault(); var n = $('n').value.trim(); if (!n) { $('e').textContent = 'Escreva o nome de quem vai receber.'; $('n').focus(); return; } pede({ a: 'novo', n: n }).then(function (j) { $('n').value = ''; cartao(j.l.filter(function (x) { return x.id === j.id; })[0]); }).catch(function () {}); });
pede({ a: 'lista' }).catch(function () {});
})();
