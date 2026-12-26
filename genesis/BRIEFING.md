# Briefing do projeto "Gênesis lido a partir do hebraico"

*Documento para passar a outra pessoa ou a outra IA que vá continuar o projeto ou transformá-lo em produto. Ele explica o que existe, como foi feito, o que falta e quais cuidados tomar.*

> **Como escrever ou atualizar um capítulo está em [`ROTEIRO.md`](ROTEIRO.md).** Este documento conta de onde o projeto veio, o que existe e quais cuidados tomar antes de vender. Se os dois disserem coisas diferentes sobre o método ou o formato, vale o roteiro.

---

## 1. O que é o projeto

Um estudo completo do livro de **Gênesis** (50 capítulos), capítulo por capítulo, escrito em **português do Brasil** para um leitor **cristão ou interessado, não judeu, sem formação teológica**.

O pedido que deu origem ao projeto trazia estas exigências:

- usar sempre **os textos originais** (hebraico, aramaico e grego);
- fazer a exegese pela **filologia**: o que cada palavra significava **na época**, e não o que significa hoje;
- considerar o **contexto histórico e cultural**, a **tradição judaica**, a **tradição cristã** e a **fé**;
- explicar tudo o que um brasileiro não judeu não conhece (festas, costumes, nomes, rabinos, livros antigos);
- entregar uma **versão reescrita** do texto, de 10 em 10 capítulos.

### Como foi produzido

1. **Pesquisa inicial**: dez agentes de IA, cada um responsável por 5 capítulos, produziram uma exegese técnica e longa (análise do hebraico, variantes da Septuaginta, dos Targumim e de Qumran, paralelos do antigo Oriente Próximo, tradição rabínica, Pais da Igreja, Reformadores, debates acadêmicos).
2. **Primeira redação**: um único redator (Claude) leu essa pesquisa e reescreveu os capítulos 1 a 10 em linguagem acessível. Essa versão está em `versao-anterior/`.
3. **Refação**: os capítulos 1 a 20 foram escritos de novo, a partir do hebraico, versículo por versículo, com um site próprio, léxico dos 66 livros, passagens explicadas, achados arqueológicos, dossiês e vídeos.
4. **Aprofundamento**: os capítulos 1 a 10 ganharam comparação com todas as ocorrências das palavras na Bíblia. O capítulo 1 ganhou também a trilha que liga um versículo ao outro, e é hoje o modelo.

**O texto final não é o texto dos agentes.**

---

## 2. O que já existe

| Onde | O que é |
|---|---|
| `genesis/ROTEIRO.md` | O método, os formatos, as conferências: como fazer cada capítulo |
| `genesis/estudo/NN.md` | Tradução e comentário dos capítulos 1 a 20 |
| `genesis/estudo/NN-dossie.md` | Dossiês: vizinhos, arqueologia, manuscritos, judaísmo, cristianismo, islã, filosofia, ciência, arte, Brasil (`00` é "Origem do livro") |
| `genesis/estudo/texto.txt`, `escolhas/` | A leitura corrida, com o sentido dentro do texto, e o porquê de cada acréscimo |
| `genesis/estudo/lexico.txt`, `biblia/` | 920 palavras hebraicas comparadas nos 66 livros |
| `genesis/estudo/passagens/` | As passagens de outros livros citadas no estudo, explicadas |
| `genesis/estudo/achados.txt` | 52 peças arqueológicas, com fontes e o que cada uma não prova |
| `site/`, `filmes/` | O site e os 21 vídeos |
| `genesis/versao-anterior/` | A primeira versão dos capítulos 1 a 10. Não é mais o texto que vale |

**Situação:** 20 de 50 capítulos escritos. O 1 está completo e serve de modelo. Os capítulos 2 a 10 têm a comparação profunda, sem a trilha. Os capítulos 11 a 20 têm um comentário mais curto. `python3 site/tools/regua.py` mostra os números de hoje. **Nada foi revisado por especialista humano.**

A pesquisa inicial cobre cerca de 30 capítulos:

| Arquivo | O que é | Situação |
|---|---|---|
| `genesis/exegese-bruta/exegese_01-05.md` | Pesquisa técnica dos capítulos 1–5 | Completa |
| `genesis/exegese-bruta/exegese_06-10.md` | Pesquisa técnica dos capítulos 6–10 | Completa |
| `genesis/exegese-bruta/exegese_11-15.md` | Pesquisa dos capítulos 11–15 | **Parcial**: vai até o cap. 13. Faltam 14 e 15 |
| `genesis/exegese-bruta/exegese_16-20.md` | Pesquisa dos capítulos 16–20 | **Parcial**: vai até o cap. 19. Falta o 20 |
| `genesis/exegese-bruta/exegese_21-25.md` | Pesquisa dos capítulos 21–25 | **Parcial**: vai até o meio do cap. 23. Faltam 24 e 25 |
| `genesis/exegese-bruta/exegese_26-30.md` | Pesquisa dos capítulos 26–30 | **Parcial**: vai até o cap. 28. Faltam 29 e 30 |
| `genesis/exegese-bruta/exegese_31-35.md` | Pesquisa dos capítulos 31–35 | **Parcial**: vai até o cap. 32. Faltam 33 a 35 |
| `genesis/exegese-bruta/exegese_36-40.md` | Pesquisa dos capítulos 36–40 | **Parcial**: vai até o cap. 38. Faltam 39 e 40 |
| `genesis/exegese-bruta/exegese_41-45.md` | Pesquisa dos capítulos 41–45 | **Parcial**: só o cap. 41. Faltam 42 a 45 |
| `genesis/exegese-bruta/exegese_46-50.md` | Pesquisa dos capítulos 46–50 | **Parcial**: só o cap. 46. Faltam 47 a 50 |

Esses arquivos são **material de trabalho**, técnicos e repetitivos: **não são para o leitor final**, e tudo o que vem deles tem de ser conferido na fonte.

---

## 3. O formato de cada capítulo

Está em [`ROTEIRO.md`](ROTEIRO.md), partes 3 a 10, com o capítulo 1 como modelo: abertura com uma cena da época e uma pergunta, passos ligados entre si, tradução colada ao hebraico, comentário de cada versículo a partir de todas as ocorrências das palavras, chaves que voltam, fecho que responde à abertura, e em volta disso a leitura corrida, os porquês, o dossiê, os achados, as figuras e o vídeo.

---

## 4. Conteúdo dos capítulos 1 a 10 (para montar módulos, aulas e textos de venda)

*Resumo feito sobre a primeira versão. Os temas continuam no estudo atual; a organização mudou.*

- **Introdução "Antes de começar"**: as fontes (Texto Massorético, Septuaginta, Targumim, Pentateuco Samaritano, Manuscritos do Mar Morto), quem é quem na tradição judaica e cristã, como ler as transliterações.
- **Cap. 1, a criação**: o capítulo construído com o número sete; o contraste com os mitos babilônicos (Enuma Elish); por que o dia judaico começa ao anoitecer; "Façamos o ser humano"; a imagem de Deus como o versículo mais revolucionário; a criação como templo; como os cristãos entendem os "dias".
- **Cap. 2, o jardim**: o nome YHWH; o oleiro e o sopro; o Éden como primeiro santuário; o trabalho antes do pecado; o que é "conhecer o bem e o mal"; a costela (ou o lado); o primeiro poema humano.
- **Cap. 3, a queda**: quem é a serpente; a técnica da tentação; que fruto era; "Onde você está?"; Gênesis 3:15 como o "primeiro evangelho"; as túnicas de pele; como as tradições leram o pecado original.
- **Cap. 4, Caim e Abel**: por que Deus aceitou uma oferta e não a outra; "Sou eu o guarda do meu irmão?"; o sinal de Caim como sinal de graça; quem era a mulher de Caim; o canto de Lameque e a resposta de Jesus (setenta vezes sete).
- **Cap. 5, as genealogias**: Enoque, que andou com Deus; como entender as idades enormes; por que os números mudam entre os manuscritos; Matusalém.
- **Cap. 6, os "filhos de Deus" e a arca**: as três leituras sobre os "filhos de Deus" e os nefilins; o coração de Deus que sofre; "Noé encontrou graça"; a arca como "caixa"; a primeira aliança.
- **Cap. 7, o dilúvio**: a criação desfeita; Deus fecha a porta; os relatos babilônicos do dilúvio (Ziusudra, Atrahasis, Gilgamesh) com uma tabela de semelhanças e diferenças; as três posições sobre a extensão do dilúvio.
- **Cap. 8, "Deus se lembrou de Noé"**: a estrutura em espelho com o centro em 8:1; o corvo e a pomba; o primeiro altar; o paradoxo da mesma frase sobre o coração humano em 6:5 e 8:21; o poema das estações.
- **Cap. 9, a aliança e o arco**: o sangue e a vida; "à imagem de Deus" e os direitos humanos; as **sete leis de Noé** (o leitor não judeu é um "filho de Noé" para o judaísmo); o arco de guerra pendurado nas nuvens; a embriaguez de Noé; o combate ao uso racista do texto.
- **Cap. 10, a Tabela das Nações**: os 70 povos; por que Israel não aparece na lista; Ninrode; uma só família humana; a ligação com o Pentecostes e com Apocalipse 7:9.
- **Fechamento**: síntese em seis pontos dos capítulos 1 a 10.

**Diferenciais do material**: profundidade filológica real (cada capítulo explica dezenas de palavras hebraicas); tradição judaica explicada para cristãos; paralelos arqueológicos do antigo Oriente Próximo; equilíbrio entre posições; linguagem acessível; pensado para o leitor brasileiro.

---

## 5. Cuidados obrigatórios antes de vender

### 5.1 Revisão por especialista humano
O texto foi conferido **só em parte**. As citações da Bíblia são comparadas com o original por programa, e muitas das citações rabínicas foram lidas na fonte. Mas ele traz muitas referências específicas: tratados do Talmude, capítulos do Midrash, autores modernos, datas arqueológicas. **A maioria deve estar certa, mas pode haver erros, e nenhum especialista humano leu o conjunto.** Um produto vendido como "exegese a partir dos originais" precisa da revisão de alguém que leia hebraico e conheça a literatura (um teólogo, professor de seminário ou hebraísta). Essa revisão também é um argumento de venda.

### 5.2 Direitos autorais
- **Traduções da Bíblia**: as traduções brasileiras modernas (NVI, ARA, NAA, NTLH) têm direitos autorais. O texto final usa tradução própria, mas convém confirmar que nenhuma citação longa ficou idêntica a uma tradução protegida.
- **Conteúdo feito com IA**: no Brasil, a Lei de Direitos Autorais (Lei 9.610/98) reconhece como autor a **pessoa física** que cria a obra. Conteúdo gerado essencialmente por IA tem **proteção autoral incerta**: pode ser difícil impedir que alguém copie. Uma contribuição humana real (edição, revisão, organização, comentários próprios, aulas em vídeo) fortalece a autoria e a proteção.
- **Termos de uso**: confira os termos do seu plano da Anthropic sobre uso comercial do que o Claude gera, e os da outra IA que você usar.

### 5.3 Transparência com o comprador
O Código de Defesa do Consumidor proíbe publicidade enganosa. **Não anuncie** o material como escrito por um doutor em teologia ou por um rabino, nem como "revisado por especialistas" se não foi. Uma descrição honesta, como "pesquisa assistida por inteligência artificial, revisada por [nome]", protege você e gera confiança.

### 5.4 Posicionamento teológico
O material é **ecumênico e acadêmico**: apresenta a crítica das fontes (J e P), a leitura do dilúvio regional e a interpretação não literal dos "dias" **ao lado** das leituras tradicionais. Isso agrada a um público e incomoda outro (por exemplo, leitores que só aceitam a leitura literal). **Defina o público antes** de mexer no conteúdo, e não esconda essa característica na venda.

---

## 6. Instruções para quem vai continuar o trabalho

**Para escrever ou atualizar capítulos:** siga [`ROTEIRO.md`](ROTEIRO.md) do começo ao fim, e use `python3 site/tools/roteiro.py N` para saber qual é a próxima etapa.

**Para transformar em produto:**
- **Reorganize, recorte e reformate** (módulos, PDFs, roteiros de aula, posts), mas **preserve o conteúdo e as nuances** (as ressalvas "a tradição diz" e "é hipótese").
- Marque com **[VERIFICAR]** qualquer dado que você não consiga confirmar.

**Não faça:**
- **Não acrescente** fatos, citações, datas, nomes de estudiosos ou referências que não estejam no material ou que você não possa verificar. Ao reescrever, é fácil criar uma referência falsa que parece verdadeira.
- **Não transforme hipóteses em certezas** nem apague as posições divergentes para "simplificar".
- **Não remova** a parte sobre o uso racista da "maldição de Cam" (cap. 9).
- **Não publique** os arquivos de `exegese-bruta/` como produto: são notas técnicas de trabalho.

---

## 7. Ideias de produto (sugestões, não decisões)

- **E-book em 5 volumes** (um por bloco de 10 capítulos), ou um volume único no fim.
- **Curso em vídeo ou áudio**, com uma aula por capítulo, usando o texto como roteiro e material de apoio.
- **Plano de estudo para grupos** (células, escola bíblica, catequese de adultos): um capítulo por semana, com perguntas para discussão tiradas da seção "Para a fé".
- **Assinatura**: um capítulo novo por semana, por e-mail ou aplicativo.
- **Material complementar**: um glossário de palavras hebraicas, uma linha do tempo, mapas (Tabela das Nações) e tabelas comparativas com os relatos babilônicos.
- **Posicionamento sugerido**: "Gênesis como um israelita antigo ouvia, explicado para brasileiros".
