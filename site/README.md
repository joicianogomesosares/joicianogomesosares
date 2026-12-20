# Leitor de estudo: Gênesis lido a partir do hebraico

Um site de leitura em **um único arquivo HTML** (`dist/index.html`), que funciona offline:
basta abrir o arquivo no navegador. Ele reúne os capítulos já escritos (hoje, Gênesis 1 a 10),
organizados como um livro ou um aplicativo.

## O que o leitor tem

- **Biblioteca**: os livros da Bíblia agrupados (Pentateuco, Históricos, Poéticos, Profetas, Evangelhos e Atos, Cartas).
  Os que ainda não têm estudo aparecem como "Em breve".
- **Livro → blocos de 10 capítulos → capítulo → versículo.** Cada capítulo tem quatro abas:
  - **Texto**: a tradução comentada, versículo por versículo, com um seletor "Ir para o versículo".
    As palavras hebraicas destacadas abrem uma explicação ao toque.
  - **Palavras do original**: os cartões de cada palavra hebraica, com um filtro.
  - **Estudo**: a interpretação em seções que abrem e fecham; "Para a fé" fica destacada.
  - **Visual**: cenas 3D, mapas reais e diagramas interativos sobre o capítulo.
- **Introdução** ("Antes de começar"), **síntese** de cada bloco e **glossário hebraico** com todas as palavras.
- **Busca** em todo o conteúdo (tecla `/`), **temas** claro, sépia e escuro, **tamanho da letra**,
  marcação de "capítulo lido" e "continuar de onde parou" (salvos no próprio navegador).
- Links internos: toda referência a Gênesis no estudo (ex.: "6:9") leva ao versículo.

## Proteção do conteúdo (e os seus limites)

O leitor dificulta a cópia por vários meios:
- o texto não pode ser selecionado nem arrastado, e o menu do botão direito fica desativado;
- Ctrl/Cmd + C, X, A, S, P e U, e os atalhos das ferramentas do desenvolvedor são bloqueados;
- quem tentar copiar recebe no lugar um aviso de conteúdo protegido;
- a impressão é desativada (sai uma página com aviso);
- o conteúdo fica **embaralhado** dentro do arquivo: não aparece legível no código-fonte;
- só a página aberta é montada na tela;
- uma **marca-d'água** discreta cobre a tela (no site com assinatura, ela pode mostrar o nome ou o e-mail do assinante).

**Importante:** nenhuma proteção feita só no navegador é absoluta. Quem é determinado pode fotografar
a tela ou usar ferramentas técnicas. Para o produto com assinatura, a proteção real vem do servidor:
login, entrega de um capítulo por vez só para assinantes ativos, e marca-d'água com os dados de cada
assinante (isso desencoraja o vazamento, porque identifica quem vazou). Este leitor já está pronto
para essa marca-d'água: basta definir `window.LEITOR_LICENCA = 'Nome · e-mail'` antes do script do app.

## Estrutura dos arquivos

```
site/
  dist/index.html        ← o site pronto (gerado; não editar à mão)
  src/app.html           ← esqueleto da página
  src/app.css            ← visual do leitor
  src/app.js             ← navegação, abas, busca, proteção
  src/basemap.js         ← mapa real do Oriente Próximo (Natural Earth, domínio público)
  src/visuals/_kit.js    ← kit comum das visualizações (3D, SVG, mapas)
  src/visuals/chNN.js    ← visualizações de cada capítulo
  src/visuals/covers.js  ← ilustrações de capa dos capítulos
  vendor/three.min.js    ← three.js r159 (licença MIT)
  tools/build.py         ← monta o dist/index.html
  tools/make_basemap.py  ← gera o basemap.js
  tools/shot_*.js        ← prints automáticos para conferência
  dev/visual-test.html   ← página para testar visualizações isoladas
```

## Como atualizar

1. Escreva o novo bloco em `genesis/genesis_11-20.md`, no mesmo formato de `genesis/genesis_01-10.md`.
2. (Opcional) Crie as visualizações em `site/src/visuals/ch11.js` etc.
3. Rode:
   ```bash
   pip install markdown      # uma vez
   python3 site/tools/build.py
   ```
4. O `site/dist/index.html` sai atualizado, com os capítulos novos liberados na biblioteca.

## Para virar um site com assinatura

O conteúdo já sai estruturado (livro → bloco → capítulo → versículo, palavras e seções de estudo).
No site definitivo, o mesmo `app.js` pode buscar os dados de cada capítulo numa API protegida por login,
em vez de levar tudo embutido. A interface, as abas, as visualizações e a proteção continuam as mesmas.
