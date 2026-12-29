# Site: Gênesis e Apocalipse, lidos a partir do original

`dist/` é o site pronto (gerado). Abra `dist/index.html` no navegador; funciona sem internet. **Não envie essa pasta para a internet:** ela não tem proteção. Para isso existe a versão protegida, explicada em “Na internet”.

**Para escrever ou atualizar um capítulo, siga `genesis/ROTEIRO.md`.** Este arquivo explica só o site.

São dois livros: Gênesis 1 a 20, do hebraico, e Apocalipse 1, do grego. Os arquivos do Apocalipse têm os mesmos nomes, em `apocalipse/estudo/`, e nos comandos o capítulo leva a sigla: `ap1`. A tabela dos livros está em `site/tools/comum.py`.

## O que tem
- Texto hebraico completo de Gn 1–20 (6.760 palavras) e grego de Ap 1 ao lado da tradução. Cada palavra abre leitura, sentido, gramática e todas as ocorrências.
- Comentário versículo por versículo, com uma tese por capítulo.
- Uma trilha dentro do capítulo: mapa do caminho, passos com pergunta, chaves que se aprendem num versículo e abrem outro, a lista do que falta e o cartão "O que você leva daqui". Por enquanto em Gênesis 1 e em Apocalipse 1.
- Palavras explicadas em cores: a palavra hebraica, a tradução dela e o trecho que a explica têm sempre a mesma cor.
- Um léxico por livro, com 920 palavras hebraicas e 163 gregas, comparadas nos 66 livros da Bíblia, com gráfico por livro.
- 57 achados arqueológicos ligados aos versículos, com data, lugar, o que cada um não prova e as fontes.
- Dossiê por capítulo: povos vizinhos, arqueologia, manuscritos, judaísmo, cristianismo, islã, filosofia, ciência, arte.
- Um filme curto em 3D, com narração e legendas, para o Gênesis (na página inicial) e para cada um dos seus capítulos (antes da leitura). O do Apocalipse está por gravar.
- "Só o texto": a leitura corrida nas unidades do original, sem os cortes de capítulo, com número e hebraico opcionais. O sentido entra dentro do texto, em outra cor; ao tocar num versículo, aparece o que ele quer dizer; no fim, o porquê de cada acréscimo.
- Dois quizzes por capítulo, 40 ao todo: um depois da leitura, sobre o que está escrito, e outro depois do estudo, sobre o que se entendeu. São 291 perguntas, em cinco formatos, e cada resposta, certa ou errada, vem com o porquê e com o versículo.
- Passagens de outros livros citadas no estudo abrem explicadas, com o original e o trecho inteiro.
- "Origem do livro", léxico, busca, mapas, modelos 3D, tema claro e escuro.

## Onde mexer
| Para mudar | Arquivo |
|---|---|
| Tradução, comentário e trilha; e, no cabeçalho, a pintura, a palavra de abertura e as cores do capítulo | `genesis/estudo/NN.md` |
| A leitura corrida, a frase de cada versículo e os porquês | `genesis/estudo/texto.txt` e `genesis/estudo/escolhas/NN.txt` |
| Passagens de outros livros, explicadas | `genesis/estudo/passagens/*.txt` (depois rode `python3 site/tools/originais.py`) |
| Quizzes | `genesis/estudo/quiz/leitura-NN.txt` e `estudo-NN.txt` (formato e regras na parte 20 do roteiro; confira com `python3 site/tools/quiz.py N`) |
| Dossiês | `genesis/estudo/NN-dossie.md` (`00` é "Origem do livro") |
| Os dizeres da entrada de cada livro | `livro.txt`, na pasta `estudo` do livro |
| Sentido das palavras do original | `genesis/estudo/lexico.txt` |
| Comparação de cada palavra na Bíblia inteira | `genesis/estudo/biblia/*.txt` (confira com `python3 site/tools/confere.py`) |
| Achados arqueológicos | `genesis/estudo/achados.txt` (formato explicado no topo do arquivo) |
| Visual e funcionamento | `site/src/app.css`, `site/src/app.js` |
| Filmes (cenas, roteiro, narração) | `filmes/` (passo a passo em `filmes/README.md`); os prontos ficam em `site/video/` |
| Mapas, 3D e diagramas | `site/src/figuras.js` |
| Movimento sobre a pintura de abertura | `site/src/atmos.js` |
| Pinturas | `python3 site/tools/imagens.py obra.jpg c21_main` |
| Tela de entrada, página dos convites e carregamento na internet | `site/src/rede/` |
| Regras de quem entra | `site/porta/sessao.mjs`, `netlify/edge-functions/porteiro.js`, `netlify/functions/convite.mjs` |

**Capítulo em preparo.** Com a linha `preparo: sim` no cabeçalho, o capítulo fica guardado no projeto e fora do site, sem atrapalhar os outros. Tirando a linha, ele entra.

**Cores.** No comentário, `{palavra|número Strong|n|tradução}` colore as *n* frases da explicação e marca `tradução` nos versículos daquela cena. Alternativas separadas por `/`.

## Montar e testar
```
python3 site/tools/prepara.py          uma vez, num computador novo: os textos originais, para conferir
python3 site/tools/build.py            monta o site; recusa versículo faltando, passagem sem explicação, imagem ausente…
python3 site/tools/build.py --confere  só diz o que falta (com --confere 21, conta também o capítulo 21, se estiver em preparo)
node site/tools/teste.js               abre o site e usa como um leitor usaria
node site/tools/hospeda.js             monta a versão protegida, que vai para a internet
REDE=1 node site/tools/teste.js        usa essa versão como um leitor usaria
node site/tools/teste_porta.js         tenta entrar sem convite, tenta copiar e faz a internet falhar na abertura
node site/tools/serve_rede.js          abre essa versão neste computador e mostra um convite para entrar
python3 site/tools/confere_tudo.py 1   tudo isso e mais as fotos do capítulo, em cerca de um minuto
python3 site/tools/arquivo.py          o site inteiro em um HTML só, para compartilhar
python3 site/tools/arquivo.py --leve   a versão com menos de 10 MB, que abre no WhatsApp
```
A lista completa das ferramentas está no fim de `genesis/ROTEIRO.md`.

## Na internet
O site fica no Netlify, em `https://genesis-do-hebraico.netlify.app`, e só abre com convite. O arquivo `netlify.toml` diz como ele é montado: `node site/tools/hospeda.js` lê `site/dist/` e gera duas pastas, que não vão para o git.

| Pasta | O que tem | Quem alcança |
|---|---|---|
| `site/rede/` | Arquivos cifrados, com nomes sem sentido | Quem tem convite, e mesmo assim só cifrados |
| `site/porta/gerado/` | A chave dos arquivos, a tabela das letras, a busca e as páginas | Só o servidor |

**Como entra quem lê.** Cada pessoa recebe um link só seu. O link leva uma assinatura que só o servidor sabe fazer, com o segredo guardado na variável `SEGREDO_CONVITES`. Cada convite abre em até 5 aparelhos. O nome de quem recebeu aparece bem de leve sobre as páginas.

**Como administrar.** Quem abre o link de administração vê, em Ajustes, o botão “Convites”. Ali cria convites, manda pelo WhatsApp, corta e devolve o acesso.

**Se o segredo sumir,** o site se fecha. **Se for trocado,** todos os convites deixam de valer, inclusive o de administração.

## Proteção
Na versão da internet:
- sem convite, nenhum endereço entrega texto, imagem, vídeo ou busca;
- os textos da página usam sinais no lugar das letras, sorteados de novo a cada montagem, e só a letra do próprio site sabe desenhá-los: copiar, salvar a página ou ler o código leva só os sinais;
- imagens e vídeos chegam cifrados, abrem só na memória e não têm endereço para baixar;
- seleção, cópia, impressão, arraste e menu de contexto estão bloqueados;
- o navegador recebe ordem de não rodar nenhum programa que não seja o do site, e de não aceitar o site dentro de outra página.

O que nenhuma proteção impede: foto ou gravação da tela, e uma pessoa especialista, com convite e tempo, refazendo o caminho que o próprio navegador faz. Por isso o nome aparece sobre as páginas, e o acesso pode ser cortado. Há também um custo: os leitores de tela usados por pessoas cegas não conseguem ler as letras trocadas.

## Licenças
- Texto hebraico: Westminster Leningrad Codex; morfologia da Open Scriptures Hebrew Bible, **CC BY 4.0** (exige manter o crédito que está no rodapé).
- Novo Testamento grego (o texto do Apocalipse e a contagem de palavras): Nestle 1904, texto preparado por Diego Renato dos Santos; morfologia de Ulrik Sandborg-Petersen (CC0). O crédito está no rodapé.
- Mapas: Natural Earth (domínio público). Relevo da província da Ásia: ETOPO 2022, da NOAA (domínio público). three.js e acorn: MIT. Fontes Frank Ruhl Libre, Literata e Figtree: SIL OFL; as de `site/letras/` são versões modificadas delas, com outro nome, como a licença pede.
- Filmes: céus, terrenos, árvores e pedras de Poly Haven (CC0); corpo humano de base do MakeHuman (CC0); voz sintética Kokoro (Apache 2.0).
- Obras de arte: domínio público ou CC0 (Met, Rijksmuseum, Cleveland Museum of Art, Art Institute of Chicago, Project Gutenberg, Wikimedia Commons).
