# Site: Gênesis lido a partir do hebraico

`dist/` é o site pronto (gerado). Abra `dist/index.html` no navegador; funciona sem internet. Para hospedar, envie a pasta `dist/` inteira.

## O que tem
- Texto hebraico completo de Gn 1–10 (3.400 palavras) ao lado da tradução. Cada palavra abre leitura, sentido, gramática e todas as ocorrências.
- Comentário versículo por versículo, com uma tese por capítulo.
- Dossiê por capítulo: povos vizinhos, arqueologia, manuscritos, judaísmo, cristianismo, islã, filosofia, ciência, arte.
- "Origem do livro", léxico, busca, mapas, modelos 3D, tema claro e escuro.

## Onde mexer
| Para mudar | Arquivo |
|---|---|
| Tradução e comentário | `genesis/estudo/NN.md` |
| Dossiês | `genesis/estudo/NN-dossie.md` (`00` é "Origem do livro") |
| Sentido das palavras hebraicas | `genesis/estudo/lexico.txt` |
| Visual e funcionamento | `site/src/app.css`, `site/src/app.js` |
| Mapas, 3D e diagramas | `site/src/figuras.js` |

Depois: `python3 site/tools/build.py` (o script recusa versículo faltando, palavra hebraica inexistente ou imagem ausente) e `node site/tools/teste.js`.

## Proteção
Bloqueia seleção, cópia, impressão e menu de contexto, e o texto não aparece legível no código. Nada disso impede uma foto da tela. Na versão por assinatura, a proteção real é login no servidor, entrega de um capítulo por vez e marca-d'água com o nome do assinante: defina `window.LEITOR_LICENCA = 'Nome · e-mail'` antes do app.

## Licenças
- Texto hebraico: Westminster Leningrad Codex; morfologia da Open Scriptures Hebrew Bible, **CC BY 4.0** (exige manter o crédito que está no rodapé).
- Mapas: Natural Earth (domínio público). three.js: MIT. Fontes Frank Ruhl Libre, Literata e Figtree: SIL OFL.
- Obras de arte: domínio público ou CC0 (Met, Cleveland Museum of Art, Art Institute of Chicago, Project Gutenberg, Wikimedia Commons).
