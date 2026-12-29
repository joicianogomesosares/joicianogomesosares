# Gênesis e Apocalipse, lidos a partir do original

Este repositório guarda um estudo da Bíblia em português do Brasil, a partir do hebraico e do grego, e o site em que ele é lido. Há dois livros: Gênesis 1 a 20 e Apocalipse 1. O `README.md` da raiz é a página de perfil: não o altere.

**Antes de criar ou mudar qualquer capítulo, leia `genesis/ROTEIRO.md` inteiro e rode `python3 site/tools/roteiro.py N`** (do Apocalipse, `ap1`; as diferenças estão na parte 19)**.** O roteiro é o norte do projeto; o condutor diz em que etapa o capítulo está e o que fazer em seguida. O capítulo 1 do Gênesis (`genesis/estudo/01.md`) é o modelo de profundidade, de estrutura e de linguagem, para os dois livros.

- Converse em português do Brasil, com palavras simples.
- Escreva você mesmo os capítulos. Não os entregue a agentes.
- Nunca reduza conteúdo ao atualizar: aprofunde e ligue os versículos entre si.
- Todo capítulo tem dois quizzes, um depois da leitura e um depois do estudo (roteiro, parte 20). Mudou o texto, releia o quiz.
- Textos em `genesis/estudo/` e `apocalipse/estudo/`, site em `site/`, vídeos em `filmes/`. `site/dist/` é gerado por `python3 site/tools/build.py` e vai junto no commit. `trabalho/` não é guardado: refaz-se com `python3 site/tools/prepara.py`.
- O site da internet (`netlify.toml`, `netlify/`, `site/porta/`) só abre com convite. Nunca ponha `site/dist/` num endereço público, nem o segredo dos convites no repositório. Como atualizar: roteiro, parte 11.7.
- Antes de dar por pronto: `python3 site/tools/confere_tudo.py N`, e a leitura de todas as fotos do capítulo.
