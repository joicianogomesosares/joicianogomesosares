// Prints do site. Uso: node site/tools/prints.js <pasta> <largura> <tema> <rota[@seletor|@y123|@f]> ...
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [out, w, tema, ...rs] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  await Promise.all(rs.map(async (r, i) => {
    const p = await b.newPage({ viewport: { width: +w, height: +w < 600 ? 800 : 860 } }), log = [];
    p.on('pageerror', e => log.push('ERRO ' + e.message)); p.on('console', m => { if (m.type() === 'error') log.push(m.text()); });
    await p.addInitScript(t => { if (!localStorage.getItem('genesis-estudo:v3')) localStorage.setItem('genesis-estudo:v3', JSON.stringify({ tema: t })); }, tema);
    const [h, a] = r.split('@'); await p.goto((process.env.SITE_URL || 'file://' + path.resolve(__dirname, '../dist/index.html')) + (h ? '#' + h : '')); await p.waitForTimeout(700);
    if (a && a[0] === 'y') await p.evaluate(y => scrollTo(0, y), +a.slice(1)); else if (a && a !== 'f') { const [s, cl] = a.split('>>'); await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), s); if (cl) { await p.waitForTimeout(500); await p.click(cl); } }
    await p.waitForTimeout(a && /fig/.test(a) ? +(process.env.ESPERA || 6000) : +(process.env.ESPERA || 700));
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: path.join(out, i + '.png'), fullPage: a === 'f' }); console.log(i, r, ov > 0 ? 'ESTOURO ' + ov : '', log.join(' | ')); await p.close();
  })); await b.close();
})();
