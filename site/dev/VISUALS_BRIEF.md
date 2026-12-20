# Instruções comuns para quem cria visualizações

O site é um leitor de estudo bíblico (Gênesis), em português do Brasil. Cada capítulo tem uma aba
"Visual" com visualizações interativas: cenas 3D (three.js r159, global `THREE`), diagramas SVG e mapas.

## Regras de arquivo
- Escreva SOMENTE os arquivos que lhe foram atribuídos em `site/src/visuals/` (ex.: `ch06.js`).
- NÃO edite `_kit.js`, `_kit.css`, `basemap.js`, nem nada fora dos seus arquivos.
- JavaScript puro, sem módulos ES, sem `import`, sem bibliotecas externas, sem rede, sem fontes externas.
  Tudo dentro de uma IIFE: `(function(){ 'use strict'; ... })();`
- Sem imagens externas: desenhe com SVG, canvas ou three.js.

## Contrato
```js
VK.register(6, {
  id: 'arca-3d',                 // único, minúsculas-com-hífen
  title: 'A arca em escala real',// curto, em português
  caption: 'Uma frase dizendo o que o leitor vê e pode fazer.',
  kind: '3d',                    // '3d' | 'svg' | 'mapa'
  render: function (el, ctx) {   // el = <div> vazio. ctx.goToVerse(cap, vers) leva ao versículo.
    ...
    return function cleanup() { ... };   // obrigatório se houver animação, listeners globais ou 3D
  }
});
```
- Pode registrar vários por capítulo; a ordem de registro é a ordem de exibição.
- Para compartilhar código entre seus próprios arquivos, use `VK.lib.nomeDaFuncao = ...` no arquivo
  carregado primeiro (os arquivos carregam em ordem: ch01, ch02, ... ch10, covers.js).

## O kit (`VK`, leia `site/src/visuals/_kit.js` antes de começar)
- `VK.three(el, {height, distance, target, theta, phi, autoRotate, minDistance, maxDistance})`
  → `{THREE, scene, camera, onFrame(fn(dt,t)), label(texto,[x,y,z],cls), setLabels(bool), setView(theta,phi,r), setTarget(x,y,z), setAutoRotate(bool), dispose()}`.
  Já tem câmera orbital (arrastar/zoom), rótulos HTML, redimensionamento e pausa fora da tela.
  Você precisa adicionar as luzes. Devolva `v.dispose` (ou uma função que o chame) como cleanup.
- `VK.textSprite(texto, {height, color, bg, fontSize})` → sprite de texto 3D.
- `VK.svg(el, w, h, {label})` → `<svg>` responsivo. `VK.svgEl(tag, attrs, pai)` cria elementos SVG
  (`attrs.text` define o texto). `VK.html(tag, attrs, pai)` cria HTML.
- `VK.basemap(svg, [lonMin, latMin, lonMax, latMax])` → desenha o mapa real do Oriente Próximo
  (terra, mar, lagos, rios Tigre, Eufrates, Nilo, Jordão) e devolve `{g, project(lon,lat)->[x,y]}`.
  Cobertura: longitude 8–62 L, latitude 8–46 N. Ajusta o viewBox para o recorte pedido.
- `VK.controls(el, [{type:'button'|'toggle'|'range'|'select', id, label, value, min, max, step, options, format, onClick, onChange, onInput}])`.
- `VK.infoBox(el, html)` → `{set(html)}`: caixa de texto para mostrar explicações ao clicar.
- `VK.tooltip(el)` → `{show(html, clientX, clientY), hide()}`.
- `VK.colors` (paleta) e `VK.theme()` → `{dark, ink, muted, bg, card, line}`. Use `VK.theme()` para
  as cores de texto e fundo dos SVGs, para funcionar nos temas claro, sépia e escuro.
- Classes CSS prontas: `.heb` (fonte hebraica em texto SVG), `[data-click]` (cursor de clique).

## Qualidade
- Visual bonito e sóbrio: tons de pergaminho, dourado (#b07d2b), índigo (#2c3e66), terracota, verde-oliva.
- Interativo de verdade: clicar num elemento mostra a explicação no `infoBox`; botões mudam a cena.
- Responsivo: deve funcionar em 360 px de largura (celular) e em 1000 px. Texto SVG legível (≥ 12 px na tela).
- Todo texto visível em português do Brasil. Hebraico com letras hebraicas reais quando fizer sentido.
- **Fidelidade**: use SOMENTE fatos que estão no capítulo correspondente de
  `/home/user/joicianogomesosares/genesis/genesis_01-10.md` (leia-o). Não invente datas, números,
  nomes ou referências. Onde o texto diz que algo é hipótese ou interpretação, a visualização diz também.
- Sempre que fizer sentido, inclua no infoBox o versículo, com um link: `<a href="#" data-verse="6:15">Gn 6:15</a>`
  e trate o clique chamando `ctx.goToVerse(6, 15)` (adicione o listener no seu container).

## Teste obrigatório (repita até ficar bom)
```bash
cd /home/user/joicianogomesosares/site
node tools/shot_visuals.js ch06.js 6 /tmp/claude-0/s/088981108839/scratchpad/shots/ch06 claro 1000
node tools/shot_visuals.js ch06.js 6 /tmp/claude-0/s/088981108839/scratchpad/shots/ch06m escuro 380
```
(Para vários arquivos/capítulos: `ch01.js,ch07.js` e `1,7`.) O script imprime erros de JavaScript.
Abra os PNGs gerados com a ferramenta Read e OLHE: corrija sobreposição de texto, elementos cortados,
cenas escuras ou vazias, contraste ruim no tema escuro, layout quebrado no celular. Só termine quando
não houver erros e as imagens estiverem bonitas nos dois tamanhos e temas.

## Ao terminar
Responda com: arquivos criados, lista dos `id`/`title` registrados por capítulo, e qualquer limitação.
