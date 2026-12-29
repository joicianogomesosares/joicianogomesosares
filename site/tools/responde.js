// Responde aos quizzes como quem lê: acha na tela o texto de cada resposta e toca nele. Serve ao teste (teste.js) e às fotos (olha.js quiz).
const dec = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' }, plano = h => h.replace(/<[^>]+>/g, '').replace(/&(\w+);/g, (m, e) => dec[e] || m).replace(/\s+/g, ' ').trim();
/* o que tocar para sair a nota pedida (2 certa, 1 quase, 0 errada), e a nota que vai sair de verdade: com poucos itens não existe "quase" */
const plano_de = (q, alvo) => {
  const n = q.o.length; let a;
  if (q.f === 'e') a = [q.o.findIndex(o => !!o[2] === (alvo === 2))];
  else if (q.f === 't' || q.f === 'v') a = q.o.map((o, i) => alvo === 2 || (alvo === 1 && i) ? o[2] : q.f === 't' ? 1 - o[2] : (o[2] + 1) % 3);
  else { a = q.o.map((_, i) => i); if (alvo === 1) [a[0], a[1]] = [a[1], a[0]]; if (!alvo) a.push(a.shift()); }
  const c = q.f === 'e' ? q.o[a[0]][2] : a.filter((x, i) => x === (q.f === 't' || q.f === 'v' ? q.o[i][2] : i)).length, t = q.f === 'e' ? 1 : n; return { a, nota: c === t ? 2 : c / t >= .6 ? 1 : 0 };
};
/* responde à pergunta que está na tela e devolve {nota, pos}: a nota que devia sair e, na escolha, em que lugar estava a resposta certa. meio: para antes do último toque, para a foto */
exports.responde = async (p, q, alvo, meio) => {
  const { a, nota } = plano_de(q, alvo), pos = await p.evaluate(({ f, a, o, par, ce, meio }) => {
    const le = window.__le || (s => s), lim = e => le(e.textContent).replace(/\s+/g, ' ').trim(), acha = (s, t, d) => { const e = [...document.querySelectorAll('.qzb ' + s)].find(x => lim(d ? x.querySelector(d) : x) === t); if (!e) throw Error('não achei na tela: ' + t); return e; };
    if (f === 'e') { const l = [...document.querySelectorAll('.qzo button')], z = l.findIndex(b => lim(b.querySelector('span')) === o[ce]); if (!meio) acha('.qzo button', o[a[0]], 'span').click(); return z; }
    if (f === 't' || f === 'v') a.forEach((v, i) => { if (!meio || i < a.length - 1) acha('.qzs li', o[i], '.fr').querySelector('[data-qz$=".' + v + '"]').click(); });
    if (f === 'o') a.forEach((x, i) => { if (!meio || i < a.length - 1) acha('.qzo button', o[x], 'span').click(); });
    if (f === 'p') a.forEach((x, i) => { if (meio && i === a.length - 1) return; document.querySelector('.qzp [data-qz=l' + i + ']').click(); acha('.qzp [data-qz^=p]', par[x], 'span').click(); });
    if ((f === 'o' || f === 'p') && !meio) { const k = document.querySelector('.qzb [data-qz=k]'); if (k.disabled) throw Error('Conferir continua apagado'); k.click(); }
    return -1;
  }, { f: q.f, a, o: q.o.map(o => plano(o[0])), par: q.f === 'p' ? q.o.map(o => plano(o[1])) : [], ce: q.f === 'e' ? q.o.findIndex(o => o[2]) : 0, meio });
  return { nota, pos };
};
exports.plano = plano;
