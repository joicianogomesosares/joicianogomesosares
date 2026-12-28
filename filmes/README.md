# Filmes de resumo

Vinte e um filmes curtos (o livro e os capítulos 1 a 20), em 3D, feitos quadro a quadro com three.js no Chromium e montados com ffmpeg.

1. `baixa.py` baixa céus, texturas e modelos do Poly Haven (CC0).
2. `gente.py` esculpe pessoas, a partir do corpo de base do MakeHuman (CC0), e animais.
3. `servidor.mjs <materiais> <node_modules>` serve tudo em `127.0.0.1:8123`.
4. `foto.mjs` tira fotos de prova: `node foto.mjs saida 640 jardim@4`.
5. `vozes.py 0 1 <trabalho> <kokoro>` gera a narração de `roteiro.json` (Kokoro, Apache 2.0, voz `pm_alex`).
6. `monta.py fila <trabalho>` calcula a duração de cada plano; `grava.mjs` grava os quadros.
7. `monta.py legendas <trabalho>` e `legendas.mjs <trabalho>` desenham as legendas.
8. `monta.py filme <trabalho> c1 c1.mp4` junta imagem, voz, som ambiente e legendas; `monta.py dados <trabalho> ../site/video` escreve a lista que o site usa.

`motor.js` tem céu, relevo, mar, chuva, fogo, névoa, figuras e correção de cor. `planos.js` tem os 72 planos do livro e dos capítulos 1 a 10; `planos2.js`, os 62 dos capítulos 11 a 20; `planos3.js`, os 9 de Apocalipse 1. Som ambiente e música são sintetizados em `monta.py`.

**Por gravar: Apocalipse 1 (`apc1`).** Adiado a pedido, em dezembro de 2026. O roteiro, as figuras e os cenários estão prontos; `asia.py` prepara o relevo do último plano. O que falta está em `genesis/ROTEIRO.md`, parte 19.9.
