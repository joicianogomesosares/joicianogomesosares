# Gênesis lido a partir do hebraico

Este repositório guarda um estudo do livro de Gênesis em português do Brasil e o site em que ele é lido. O `README.md` da raiz é a página de perfil: não o altere.

**Antes de criar ou mudar qualquer capítulo, leia `genesis/ROTEIRO.md` inteiro e rode `python3 site/tools/roteiro.py N`.** O roteiro é o norte do projeto; o condutor diz em que etapa o capítulo está e o que fazer em seguida. O capítulo 1 (`genesis/estudo/01.md`) é o modelo de profundidade, de estrutura e de linguagem.

- Converse em português do Brasil, com palavras simples.
- Escreva você mesmo os capítulos. Não os entregue a agentes.
- Nunca reduza conteúdo ao atualizar: aprofunde e ligue os versículos entre si.
- Textos em `genesis/estudo/`, site em `site/`, vídeos em `filmes/`. `site/dist/` é gerado por `python3 site/tools/build.py` e vai junto no commit. `trabalho/` não é guardado: refaz-se com `python3 site/tools/prepara.py`.
- O site da internet (`netlify.toml`, `netlify/`, `site/porta/`) só abre com convite. Nunca ponha `site/dist/` num endereço público, nem o segredo dos convites no repositório. Como atualizar: roteiro, parte 11.7.
- Antes de dar por pronto: `python3 site/tools/confere_tudo.py N`, e a leitura de todas as fotos do capítulo.
