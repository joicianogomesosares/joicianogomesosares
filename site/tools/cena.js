// Fotografa uma figura depois de uma sequência de ações.
// Uso: SITE_URL=http://localhost:8099/index.html node tools/cena.js saida.png <largura> <tema> <rota> <figura> [ação ...]
// Ações: b0 = clicar no botão 0 · h0:2500 = segurar o botão 0 · m0.5,0.4 = mover o ponteiro na cena · r40 = controle deslizante · w2000 = esperar · f = foto intermediária
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const [out, w, tema, rota, fig, ...ac] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +w < 600 ? 800 : 860 } }), log = []; let k = 0;
  p.on('pageerror', e => log.push('ERRO ' + e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) log.push(m.text().slice(0, 600)); });
  await p.addInitScript(t => localStorage.setItem('genesis-estudo:v3', JSON.stringify({ tema: t })), tema);
  await p.goto((process.env.SITE_URL || 'file://' + path.resolve(__dirname, '../dist/index.html')) + '#' + rota); await p.waitForTimeout(500);
  const S = fig === '-' ? '.abert' : `.fig[data-fig=${fig}]`, el = p.locator(S).first(); const cen = () => p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), S);
  await cen(); await p.waitForSelector(S + ' .viva', { timeout: 15000 }).catch(() => log.push('cena não ficou viva')); await cen(); await p.waitForTimeout(1500);
  const foto = async () => { await el.screenshot({ path: k ? out.replace('.png', '_' + k + '.png') : out, timeout: 20000 }); k++; };
  for (const a of ac) { const v = a.slice(1), bt = i => el.locator('.bt button').nth(+i);
    if (a[0] === 'b') await bt(v).click({ timeout: 5000 }); else if (a[0] === 'h') { const [i, t] = v.split(':'); await bt(i).hover(); await p.mouse.down(); await p.waitForTimeout(+t); await p.mouse.up(); }
    else if (a[0] === 'm') { const [x, y] = v.split(','), r = await el.locator('.d3').boundingBox(); await p.mouse.move(r.x + r.width * x, r.y + r.height * y, { steps: 6 }); }
    else if (a[0] === 'r') await el.locator('input[type=range]').evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input')); }, v); else if (a[0] === 'w') await p.waitForTimeout(+v); else if (a === 'f') await foto(); }
  await foto(); console.log(path.basename(out), log.join(' | ') || 'ok'); await b.close();
})().catch(e => { console.log('FALHOU', process.argv[2], e.message.slice(0, 200)); process.exit(1); });
