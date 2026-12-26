# Site: Gênesis lido a partir do hebraico

`dist/` é o site pronto (gerado). Abra `dist/index.html` no navegador; funciona sem internet. Para hospedar, envie a pasta `dist/` inteira.

**Para escrever ou atualizar um capítulo, siga `genesis/ROTEIRO.md`.** Este arquivo explica só o site.

## O que tem
- Texto hebraico completo de Gn 1–20 (6.760 palavras) ao lado da tradução. Cada palavra abre leitura, sentido, gramática e todas as ocorrências.
- Comentário versículo por versículo, com uma tese por capítulo.
- Uma trilha dentro do capítulo: mapa do caminho, passos com pergunta, chaves que se aprendem num versículo e abrem outro, a lista do que falta e o cartão "O que você leva daqui". Por enquanto no capítulo 1.
- Palavras explicadas em cores: a palavra hebraica, a tradução dela e o trecho que a explica têm sempre a mesma cor.
- Léxico de 920 palavras comparadas nos 66 livros da Bíblia (inclusive a palavra grega correspondente no Novo Testamento), com gráfico por livro.
- 52 achados arqueológicos ligados aos versículos, com data, lugar, o que cada um não prova e as fontes.
- Dossiê por capítulo: povos vizinhos, arqueologia, manuscritos, judaísmo, cristianismo, islã, filosofia, ciência, arte.
- Um filme curto em 3D, com narração e legendas, para o livro (na página inicial) e para cada capítulo (antes da leitura).
- "Só o texto": a leitura corrida nas unidades do original, sem os cortes de capítulo, com número e hebraico opcionais. O sentido entra dentro do texto, em outra cor; ao tocar num versículo, aparece o que ele quer dizer; no fim, o porquê de cada acréscimo.
- Passagens de outros livros citadas no estudo abrem explicadas, com o original e o trecho inteiro.
- "Origem do livro", léxico, busca, mapas, modelos 3D, tema claro e escuro.

## Onde mexer
| Para mudar | Arquivo |
|---|---|
| Tradução, comentário e trilha; e, no cabeçalho, a pintura, a palavra de abertura e as cores do capítulo | `genesis/estudo/NN.md` |
| A leitura corrida, a frase de cada versículo e os porquês | `genesis/estudo/texto.txt` e `genesis/estudo/escolhas/NN.txt` |
| Passagens de outros livros, explicadas | `genesis/estudo/passagens/*.txt` (depois rode `python3 site/tools/originais.py`) |
| Dossiês | `genesis/estudo/NN-dossie.md` (`00` é "Origem do livro") |
| Sentido das palavras hebraicas | `genesis/estudo/lexico.txt` |
| Comparação de cada palavra na Bíblia inteira | `genesis/estudo/biblia/*.txt` (confira com `python3 site/tools/confere.py`) |
| Achados arqueológicos | `genesis/estudo/achados.txt` (formato explicado no topo do arquivo) |
| Visual e funcionamento | `site/src/app.css`, `site/src/app.js` |
| Filmes (cenas, roteiro, narração) | `filmes/` (passo a passo em `filmes/README.md`); os prontos ficam em `site/video/` |
| Mapas, 3D e diagramas | `site/src/figuras.js` |
| Movimento sobre a pintura de abertura | `site/src/atmos.js` |
| Pinturas | `python3 site/tools/imagens.py obra.jpg c21_main` |

**Capítulo em preparo.** Com a linha `preparo: sim` no cabeçalho, o capítulo fica guardado no projeto e fora do site, sem atrapalhar os outros. Tirando a linha, ele entra.

**Cores.** No comentário, `{palavra|número Strong|n|tradução}` colore as *n* frases da explicação e marca `tradução` nos versículos daquela cena. Alternativas separadas por `/`.

## Montar e testar
```
python3 site/tools/prepara.py          uma vez, num computador novo: os textos originais, para conferir
python3 site/tools/build.py            monta o site; recusa versículo faltando, passagem sem explicação, imagem ausente…
python3 site/tools/build.py --confere  só diz o que falta (com --confere 21, conta também o capítulo 21, se estiver em preparo)
node site/tools/teste.js               abre o site e usa como um leitor usaria
python3 site/tools/confere_tudo.py 1   tudo isso e mais as fotos do capítulo, em menos de um minuto
python3 site/tools/arquivo.py          o site inteiro em um HTML só, para compartilhar
python3 site/tools/arquivo.py --leve   a versão com menos de 10 MB, que abre no WhatsApp
```
A lista completa das ferramentas está no fim de `genesis/ROTEIRO.md`.

## Proteção
Bloqueia seleção, cópia, impressão e menu de contexto, e o texto não aparece legível no código. Nada disso impede uma foto da tela. Na versão por assinatura, a proteção real é login no servidor, entrega de um capítulo por vez e marca-d'água com o nome do assinante: defina `window.LEITOR_LICENCA = 'Nome · e-mail'` antes do app.

## Licenças
- Texto hebraico: Westminster Leningrad Codex; morfologia da Open Scriptures Hebrew Bible, **CC BY 4.0** (exige manter o crédito que está no rodapé).
- Novo Testamento grego (contagem de palavras): Nestle 1904, texto preparado por Diego Renato dos Santos; morfologia de Ulrik Sandborg-Petersen (CC0). O crédito está no rodapé.
- Mapas: Natural Earth (domínio público). three.js: MIT. Fontes Frank Ruhl Libre, Literata e Figtree: SIL OFL.
- Filmes: céus, terrenos, árvores e pedras de Poly Haven (CC0); corpo humano de base do MakeHuman (CC0); voz sintética Kokoro (Apache 2.0).
- Obras de arte: domínio público ou CC0 (Met, Rijksmuseum, Cleveland Museum of Art, Art Institute of Chicago, Project Gutenberg, Wikimedia Commons).
