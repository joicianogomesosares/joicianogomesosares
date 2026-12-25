// Teste de ponta a ponta. Uso: node site/tools/teste.js  (SITE_URL=http://… testa o site servido; CALMO=1 testa como no celular de quem pediu menos movimento)
const { chromium } = require('playwright'), path = require('path'), A = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), er = [];
  const nova = async (h = 860) => { const c = await b.newContext({ viewport: { width: 1280, height: h }, reducedMotion: process.env.CALMO ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.on('pageerror', e => er.push(e.message)); p.on('requestfailed', r => { const m = (r.failure() || {}).errorText; if (/\.mp4$|^blob:/.test(r.url()) && m === 'net::ERR_ABORTED') return; er.push('falhou ' + r.url() + ' ' + m); }); return p; }; // sair da página interrompe o vídeo
  const u = (process.env.SITE_URL || 'file://' + path.resolve(__dirname, '../dist/index.html')), ok = m => console.log('ok', m);
  // os percursos andam ao mesmo tempo, cada um na sua página, e nenhum depende do outro; os que só contam elementos usam uma janela baixa, mais leve de desenhar
  const percurso = async (f, h) => { const p = await nova(h); await p.goto(u); await f(p); await p.context().close(); };
  const longos = Promise.all([
    percurso(async p => { let tot = 0; for (let i = 1; i <= 20; i++) { await p.evaluate(i => { location.hash = 'g' + i; }, i); await p.waitForTimeout(250); tot += (await p.$$('.vs')).length; A((await p.$$('.fig .fg')).length === (await p.$$('.fig')).length, 'fig cap ' + i); } A.strictEqual(tot, 514); ok('514 versículos e todas as figuras'); }, 400),
    // os filmes andam em três fatias, cada uma na sua página
    ...[0, 1, 2].map(z => percurso(async p => { const FJ = require('fs').existsSync(path.join(__dirname, '../video/filmes.json')) ? JSON.parse(require('fs').readFileSync(path.join(__dirname, '../video/filmes.json'), 'utf8')) : {};
      if (process.env.LEVE) for (const k in FJ) if (k !== 'livro') delete FJ[k]; // o arquivo pequeno só tem o vídeo do livro
      const meus = Object.keys(FJ).filter((_, i) => i % 3 === z);
      for (const k of meus) { await p.evaluate(h => { location.hash = h; }, k === 'livro' ? 'video' : 'g' + k.slice(1)); await p.waitForTimeout(350); A((await p.$$('.filme')).length === 1, 'filme ' + k); await p.click('.filme .play'); await p.waitForFunction(() => { const v = document.querySelector('.filme video'); return v.error || v.readyState >= 2; }, null, { timeout: 15000 }); const d = await p.evaluate(() => { const v = document.querySelector('.filme video'); return v.error ? v.error.message : v.duration; }); A(Math.abs(d - FJ[k].d) < 1.5, 'duração ' + k + ' ' + d); } ok('filmes abrem e têm a duração certa: ' + meus.length + ' de ' + Object.keys(FJ).length); }, 400)),
    percurso(async p => { let vt = 0, na = 0; for (let i = 1; i <= 17; i++) { await p.evaluate(i => { location.hash = 't' + i; }, i); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const q = s => document.querySelectorAll(s).length, lit = document.querySelectorAll('.pq summary span'); return { v: q('.corr .vq'), g: q('.corr .vq .glo'), e: q('.pq summary .glo'), c: q('.pq h4'), n: lit.length, rg: q('.rg') }; });
      vt += r.v; na += r.g; A(r.g > 0 && r.g === r.e, 'unidade ' + i + ': ' + r.g + ' acréscimos, ' + r.e + ' explicados'); A.strictEqual(r.c, r.n * 4); A.strictEqual(r.rg, i > 1 ? 1 : 0);
      await p.click('.corr .vq:last-of-type .vn'); A((await p.textContent('.qd > span')).length > 10); }
      A.strictEqual(vt, 514); ok('leitura: ' + vt + ' versículos com o que querem dizer, ' + na + ' acréscimos, todos explicados'); }, 400),
    // o estudo: friso, palavras, links, busca e dossiê
    percurso(async p => { const T = s => p.textContent(s);
      await p.click('.friso a:nth-child(3)'); await p.waitForSelector('.capa'); A(/Onde estás/.test(await T('.capa h1'))); ok('friso abre o capítulo 3');
      await p.click('[data-w="3:1/1"]'); A(!(await p.isHidden('#pal'))); A(/arum|astut|ser/i.test(await T('#palc'))); ok('palavra hebraica abre o painel'); await p.keyboard.press('Escape');
      await p.click('#cena0 [data-il]'); A((await p.$$('#cena0 .il')).length === 5); ok('palavra por palavra nos 5 versículos');
      await p.evaluate(() => { location.hash = 'g1-1-26'; }); await p.waitForTimeout(500); A(/Um mundo/.test(await T('.capa h1'))); const y = await p.evaluate(() => document.querySelector('#v1-26').getBoundingClientRect().top); A(y > 0 && y < 860, 'y=' + y); ok('link leva ao versículo 1:26');
      await p.click('#bBusca'); await p.fill('#q', 'Gilgamesh'); await p.waitForTimeout(700); const n = (await p.$$('#qr a')).length; A(n > 10); ok('busca: ' + n + ' trechos'); await p.click('#qr a'); await p.waitForTimeout(300); A(await p.isHidden('#busca'));
      await p.evaluate(() => { location.hash = 'g7'; }); await p.waitForTimeout(500); for (const d of await p.$$('.dm button')) { await d.click(); A((await T('#dp')).length > 200); } ok('todas as lentes do dossiê 7 abrem'); }),
    // as cores, o painel da palavra e o tema
    percurso(async p => { const T = s => p.textContent(s);
      await p.evaluate(() => { location.hash = 'g1'; }); await p.waitForTimeout(400); const cor = s => p.evaluate(s => getComputedStyle(document.querySelector(s)).color, s);
      A.strictEqual(await cor('#v1-2 .kp[data-k="8414"]'), await cor('#v1-2 .he [data-k="8414"]')); A.strictEqual(await cor('#v1-2 .kp[data-k="8414"]'), await cor('.gr .ex[data-k="8414"]')); A.notStrictEqual(await cor('.gr .ex[data-k="8414"]'), await cor('.gr .ex[data-k="922"]')); ok('tradução, hebraico e explicação na mesma cor, e cores diferentes entre palavras');
      await p.click('#v1-2 .kp[data-k="8414"]'); A((await p.$$('#palc .cp')).length >= 2 && (await p.$$('#palc .gx i')).length >= 39); A.strictEqual(await cor('#palc .bs'), await cor('.gr .ex[data-k="8414"]')); ok('painel: Bíblia inteira, comparações e gráfico, na cor da palavra'); await p.keyboard.press('Escape');
      const tema = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor), t0 = await tema(); await p.click('#bTema'); await p.waitForFunction(c => getComputedStyle(document.body).backgroundColor !== c, t0, { timeout: 5000 }); await p.waitForTimeout(400); const t1 = await tema(); A.notStrictEqual(t0, t1); await p.click('#bTema'); ok('tema claro e escuro: ' + t0 + ' / ' + t1); }),
    // achados, léxico e a leitura
    percurso(async p => { const T = s => p.textContent(s);
      await p.evaluate(() => { location.hash = 'origem-arqueologia'; }); await p.waitForTimeout(400); const na = (await p.$$('.lt li')).length; A.strictEqual(na, 52); await p.click('.lt a[data-ach="8:21"]'); await p.waitForTimeout(600); A(await p.evaluate(() => { const d = document.querySelector('.gr .ach[data-v="8:21"]'), r = d.getBoundingClientRect(); return d.open && r.top < innerHeight && r.bottom > 0; })); ok(na + ' achados, com link até a peça');
      await p.evaluate(() => { location.hash = 'lexico'; }); await p.waitForTimeout(300); await p.fill('#lq', 'sopro'); ok('léxico filtra: ' + await p.evaluate(() => [...document.querySelectorAll('.lx button')].filter(b => !b.hidden).length));
      await p.evaluate(() => { location.hash = 't1-1-31'; }); await p.waitForTimeout(400); A(await p.$('#t2-3')); ok('a primeira unidade vai até 2:3');
      const vis = s => p.evaluate(s => getComputedStyle(document.querySelector(s)).display, s); A.strictEqual(await vis('#t1-3 .glo'), 'inline'); await p.click('[data-op=se]'); A.strictEqual(await vis('#t1-3 .glo'), 'none'); A(!(await p.evaluate(() => document.querySelector('#t1-3').innerText)).includes('Bastou')); await p.click('[data-op=se]'); ok('sentido no texto liga e desliga');
      { const nu = await p.evaluate(() => document.querySelectorAll('.corr .glo').length - 1), ex = await p.evaluate(() => document.querySelectorAll('.pq summary .glo').length); A(nu > 20); A.strictEqual(ex, nu); await p.click('#t1-6 .vn'); await p.click('#t1-6 [data-pq]'); await p.waitForTimeout(300); A(await p.evaluate(() => document.querySelector('.pq[data-r="1:6"]').open && document.querySelectorAll('.pq[data-r="1:6"] h4').length === 4)); await p.click('.pq[data-r="1:6"] .vt0 a'); await p.waitForTimeout(300); A.strictEqual(await p.evaluate(() => location.hash), '#t1-1-6'); await p.click('#t1-6 .vn'); ok('cada acréscimo da leitura tem o seu porquê: ' + ex); }
      await p.click('#t1-3 .vn'); A((await T('.qd')).length > 100); await p.click('#t1-4 .vn'); A.strictEqual((await p.$$('.qd')).length, 1); A.strictEqual((await p.$$('.vq')).length, 34); await p.click('.qd a'); await p.waitForTimeout(500); A.strictEqual(await p.evaluate(() => location.hash), '#g1-1-4'); A.strictEqual((await p.$$('.gr .qdv')).length, 34); ok('toque no versículo abre o sentido e leva ao estudo; os 34 versículos têm conclusão');
      await p.evaluate(() => { location.hash = 'g1'; }); await p.waitForTimeout(400); await p.click('.gr [data-p]'); await p.waitForTimeout(200); A(!(await p.isHidden('#pal')) && (await T('#palc')).length > 200); ok('passagem de outro livro abre explicada'); await p.keyboard.press('Escape'); }),
  ]); longos.catch(() => {});
  const p = await nova(); await p.goto(u); await p.waitForSelector('.friso');
  const cp = await p.evaluate(() => { const e = new ClipboardEvent('copy', { clipboardData: new DataTransfer(), cancelable: true, bubbles: true }); document.body.dispatchEvent(e); return [e.defaultPrevented, e.clipboardData.getData('text/plain')]; }); A(cp[0]); ok('cópia bloqueada: ' + cp[1]);
  const bruto = require('fs').readFileSync(path.resolve(process.env.SITE_DIST || path.join(__dirname, '../dist'), 'index.html'), 'utf8'); A(!bruto.includes('Deus não luta para criar')); ok('texto não aparece no código-fonte');
  await longos;
  A.deepStrictEqual(er, []); ok('sem erros'); await b.close();
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
