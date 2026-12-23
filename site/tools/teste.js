// Teste de ponta a ponta. Uso: node site/tools/teste.js
const { chromium } = require('playwright'), path = require('path'), A = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 1280, height: 860 } }), p = await c.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); p.on('requestfailed', r => er.push('falhou ' + r.url()));
  const u = (process.env.SITE_URL || 'file://' + path.resolve(__dirname, '../dist/index.html')), T = (s) => p.textContent(s), ok = m => console.log('ok', m);
  await p.goto(u); await p.click('.friso a:nth-child(3)'); await p.waitForSelector('.capa'); A(/Onde estás/.test(await T('.capa h1'))); ok('friso abre o capítulo 3');
  await p.click('[data-w="3:1/1"]'); A(!(await p.isHidden('#pal'))); A(/arum|astut|ser/i.test(await T('#palc'))); ok('palavra hebraica abre o painel'); await p.keyboard.press('Escape');
  await p.click('#cena0 [data-il]'); A((await p.$$('#cena0 .il')).length === 5); ok('palavra por palavra nos 5 versículos');
  await p.evaluate(() => { location.hash = 'g1-1-26'; }); await p.waitForTimeout(500); A(/Um mundo/.test(await T('.capa h1'))); const y = await p.evaluate(() => document.querySelector('#v1-26').getBoundingClientRect().top); A(y > 0 && y < 860, 'y=' + y); ok('link leva ao versículo 1:26');
  await p.click('#bBusca'); await p.fill('#q', 'Gilgamesh'); await p.waitForTimeout(700); const n = (await p.$$('#qr a')).length; A(n > 10); ok('busca: ' + n + ' trechos'); await p.click('#qr a'); await p.waitForTimeout(300); A(await p.isHidden('#busca'));
  await p.evaluate(() => { location.hash = 'g7'; }); await p.waitForTimeout(500); for (const d of await p.$$('.dm button')) { await d.click(); A((await T('#dp')).length > 200); } ok('todas as lentes do dossiê 7 abrem');
  let tot = 0; for (let i = 1; i <= 10; i++) { await p.evaluate(i => { location.hash = 'g' + i; }, i); await p.waitForTimeout(250); tot += (await p.$$('.vs')).length; A((await p.$$('.fig .fg')).length === (await p.$$('.fig')).length, 'fig cap ' + i); } A.strictEqual(tot, 267); ok('267 versículos e todas as figuras');
  await p.evaluate(() => { location.hash = 'lexico'; }); await p.waitForTimeout(300); await p.fill('#lq', 'sopro'); ok('léxico filtra: ' + await p.evaluate(() => [...document.querySelectorAll('.lx button')].filter(b => !b.hidden).length));
  const cp = await p.evaluate(() => { const e = new ClipboardEvent('copy', { clipboardData: new DataTransfer(), cancelable: true, bubbles: true }); document.body.dispatchEvent(e); return [e.defaultPrevented, e.clipboardData.getData('text/plain')]; }); A(cp[0]); ok('cópia bloqueada: ' + cp[1]);
  const bruto = require('fs').readFileSync(path.resolve(process.env.SITE_DIST || path.join(__dirname, '../dist'), 'index.html'), 'utf8'); A(!bruto.includes('Deus não luta para criar')); ok('texto não aparece no código-fonte');
  A.deepStrictEqual(er, []); ok('sem erros'); await b.close();
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
