// Prints do leitor (dist/index.html) para conferência.
// Uso: node site/tools/shot_app.js <pasta_saida> <largura> <tema> <rota1> [rota2 ...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const [outDir, width, theme, ...routes] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: +width, height: +width < 600 ? 800 : 900 }, deviceScaleFactor: 1 });
  const logs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const base = 'file://' + path.resolve(__dirname, '../dist/index.html');
  await page.addInitScript(t => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('estudo-escrituras:v1', JSON.stringify({ theme: t })); } }, theme);
  await page.goto(base);
  let i = 0;
  for (const r of routes) {
    const [route, action] = r.split('@');
    await page.goto(base + '#' + route);
    await page.reload();
    await page.waitForTimeout(1200);
    if (action === 'search') { await page.click('#searchBtn'); await page.fill('#searchInput', 'aliança'); await page.waitForTimeout(500); }
    if (action === 'term') { const t = await page.$('em.term'); if (t) { await t.scrollIntoViewIfNeeded(); await t.click(); await page.waitForTimeout(300); } }
    if (action === 'menu') { await page.click('#menuBtn'); await page.waitForTimeout(400); }
    if (action === 'settings') { await page.click('#settingsBtn'); await page.waitForTimeout(300); }
    if (action === 'full') { await page.screenshot({ path: path.join(outDir, `${String(i++).padStart(2, '0')}.png`), fullPage: true }); continue; }
    if (action && action.startsWith('scroll')) { await page.evaluate(y => window.scrollBy(0, y), +action.slice(6)); await page.waitForTimeout(800); }
    await page.screenshot({ path: path.join(outDir, `${String(i++).padStart(2, '0')}.png`) });
  }
  console.log(logs.filter(l => !/deprecated|GPU stall|GL Driver/.test(l)).join('\n') || '(sem erros)');
  await browser.close();
})();
