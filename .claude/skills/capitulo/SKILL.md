---
name: capitulo
description: Cria um capítulo novo do estudo de Gênesis ou de Apocalipse, ou atualiza um que já existe, com o mesmo rigor de Gênesis 1. Use sempre que pedirem "próximos", "faça o capítulo N", "atualize", "aprofunde", "faça nos outros o que fez no 1", ou qualquer mudança de texto em genesis/estudo ou apocalipse/estudo.
argument-hint: "[número do capítulo; do Apocalipse, com a sigla: ap2]"
---

# Um capítulo, do começo ao fim

O norte é `genesis/ROTEIRO.md`. Este arquivo só diz como usá-lo.

1. **Leia `genesis/ROTEIRO.md` inteiro**, agora, nesta conversa. Um resumo, ou a lembrança de outra conversa, não serve: é nele que estão os pedidos, o método, os formatos e os erros já cometidos.
2. **Prepare a bancada**, se for um computador novo: `python3 site/tools/prepara.py`.
3. **Pergunte ao condutor onde o capítulo está**: `python3 site/tools/roteiro.py N`. Do Apocalipse, `roteiro.py ap2`, e leia antes a parte 19 do roteiro. Ele lista as etapas e diz qual é a próxima, com o comando. Faça essa etapa e rode de novo. Repita até ele dizer "Tudo pronto".
4. **Olhe o modelo antes de planejar**: `python3 site/tools/roteiro.py 1 planta`, e depois `genesis/estudo/01.md` nos versículos parecidos com o que vai escrever.

O que não se negocia:

- O texto é escrito pelo redator principal. Não se entrega a agentes.
- Sem plano preenchido (`genesis/planos/NN.md`), não se começa a escrever. Foi a falta de um caminho entre os versículos que fez refazer o capítulo 1.
- Atualizar não é encurtar. `python3 site/tools/regua.py N antes` mostra o que saiu do texto.
- Nenhum fato sem fonte lida. Dúvida aparece como dúvida.
- Os dois quizzes, o da leitura e o do estudo, fazem parte do capítulo (roteiro, parte 20). Escrevem-se por último, e se releem sempre que o texto mudar.
- Um capítulo por vez, até o fim: régua, conferência completa, leitura de todas as fotos, commit, página, aviso.
- Se o método mudar, o roteiro muda no mesmo commit.

Se pedirem um bloco ("do 2 ao 5", "próximos"), faça um capítulo de cada vez, na ordem, e guarde cada um antes de abrir o seguinte.
