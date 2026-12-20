// Tira prints das visualizações para conferência.
// Uso: node site/tools/shot_visuals.js "<arquivos separados por vírgula>" "<capítulos>" <pasta_saida> [tema] [largura]
// Exemplo: node site/tools/shot_visuals.js ch06.js 6 /tmp/prints claro 1000
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const [files, chs, outDir, theme = 'claro', width = '1000'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: +width, height: 900 }, deviceScaleFactor: 1 });
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const url = 'file://' + path.resolve(__dirname, '../dev/visual-test.html') + `?files=${files}&ch=${chs}&theme=${theme}`;
  await page.goto(url);
  await page.waitForSelector('body[data-ready="1"]', { timeout: 20000 });
  await page.waitForTimeout(2500);
  const err = await page.textContent('#err');
  const cards = await page.$$('.card');
  let i = 0;
  for (const c of cards) {
    const id = (await c.getAttribute('data-id')) || ('capa' + i);
    await c.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await c.screenshot({ path: path.join(outDir, `${String(i).padStart(2, '0')}_${id}.png`) });
    i++;
  }
  console.log('cards:', cards.length);
  console.log('erros na página:', err || '(nenhum)');
  console.log(logs.filter(l => !l.startsWith('log: goToVerse')).join('\n') || '(sem logs)');
  await browser.close();
})();
