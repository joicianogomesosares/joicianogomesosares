# Briefing do projeto "Gênesis lido a partir do hebraico"

*Documento para passar a outra pessoa ou a outra IA que vá continuar o projeto ou transformá-lo em produto. Ele explica o que existe, como foi feito, o que falta e quais cuidados tomar.*

> **Atualização:** os capítulos 1 a 10 foram reescritos, e os capítulos 11 a 20 já nasceram neste formato. O texto que vale é o de `genesis/estudo/` (tradução e comentário em `NN.md`, dossiês em `NN-dossie.md`). O arquivo descrito abaixo como `genesis_01-10.md` é a versão anterior e está em `genesis/versao-anterior/`. O formato novo: tradução colada ao hebraico, comentário versículo por versículo com uma tese por capítulo, e um dossiê com história, arqueologia, filosofia e religiões. O site está em `site/`. Cada palavra explicada é comparada nos 66 livros (`genesis/estudo/biblia/`), as explicações têm a cor da palavra, e `genesis/estudo/achados.txt` reúne 52 peças arqueológicas com fontes. Os cuidados da seção 5 continuam valendo. O site também tem o modo "Só o texto" (leitura corrida nas unidades do original), passagens de outros livros explicadas ao toque e um filme curto em 3D para o livro e para cada capítulo (como refazer: `filmes/README.md`).

---

## 1. O que é o projeto

Um estudo completo do livro de **Gênesis** (50 capítulos), capítulo por capítulo, escrito em **português do Brasil** para um leitor **cristão ou interessado, não judeu, sem formação teológica**.

O dono do projeto pediu, com estas exigências:

- usar sempre **os textos originais** (hebraico, aramaico e grego);
- fazer a exegese pela **filologia**: o que cada palavra significava **na época**, e não o que significa hoje;
- considerar o **contexto histórico e cultural**, a **tradição judaica**, a **tradição cristã** e a **fé**;
- explicar tudo o que um brasileiro não judeu não conhece (festas, costumes, nomes, rabinos, livros antigos);
- entregar uma **versão reescrita** do texto, de 10 em 10 capítulos.

### Como foi produzido

1. **Pesquisa**: dez agentes de IA, cada um responsável por 5 capítulos, produziram uma exegese técnica e longa (análise do hebraico, variantes da Septuaginta, dos Targumim e de Qumran, paralelos do antigo Oriente Próximo, tradição rabínica, Pais da Igreja, Reformadores, debates acadêmicos).
2. **Redação**: um único redator (Claude) leu essa pesquisa, conciliou as informações e **reescreveu tudo em linguagem acessível**, num formato fixo. **O texto final não é o texto dos agentes.**

---

## 2. O que já existe

| Arquivo | O que é | Situação |
|---|---|---|
| `genesis/genesis_01-10.md` | **Texto final** dos capítulos 1 a 10 (cerca de 42.600 palavras, 2.600 linhas) | **Pronto**, mas **não revisado por especialista humano** |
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

**Resumo**: 10 de 50 capítulos estão prontos (20%). A pesquisa bruta cobre cerca de 30 capítulos. Os arquivos de pesquisa bruta são **material de trabalho**, técnicos e repetitivos: **não são para o leitor final**.

---

## 3. O formato de cada capítulo (manter igual nos próximos)

Cada capítulo do texto final tem três partes, separadas por `---`:

### 3.1 "O texto"
- Tradução própria, versículo por versículo, com o número em negrito (**1**, **2**…).
- Quando a palavra hebraica tem um sentido que o português esconde, esse sentido entra na frase ou aparece entre colchetes: "os **filhos de Deus** [*benê ha'Elohim*]".
- Negrito nas palavras-chave que a interpretação vai explicar.
- Não copia nenhuma tradução publicada (Almeida, NVI etc.).

### 3.2 "As palavras do original"
Uma tabela com três colunas: **Palavra** (em hebraico, com as letras) | **Pronúncia** (transliteração simples, em itálico) | **O que significava na época**.

Regras de transliteração usadas: *h* para o ח (som de "rr" aspirado), apóstrofo para a pausa na garganta (א/ע), *sh* para o ש, sem sinais diacríticos complicados.

### 3.3 "A interpretação"
- Subtítulos `###` curtos e chamativos, muitas vezes uma citação do próprio versículo ("E o SENHOR fechou a porta atrás dele").
- Ordem típica: estrutura literária, filologia, contexto do antigo Oriente Próximo, tradição judaica, tradição cristã, pontos debatidos.
- Sempre termina com **"### Para a fé"**: uma lista numerada de 4 a 8 lições curtas.

### 3.4 Regras de estilo (as mais importantes)
1. **Separar sempre três coisas**: o que **o texto diz**, o que **a tradição interpretou** e o que é **hipótese de estudiosos**. Usar expressões como "a tradição judaica leu", "muitos estudiosos pensam", "é uma interpretação, o texto não diz".
2. **Nunca inventar** fontes, citações, datas ou nomes de estudiosos.
3. **Explicar tudo**: quem foi Rashi, o que é o Talmude, o que é a Septuaginta. O leitor não sabe.
4. **Apresentar as posições, sem impor uma**, quando cristãos sérios discordam (os "dias" da criação, a extensão do dilúvio, quem são os "filhos de Deus").
5. **Tom**: respeitoso com judeus e cristãos de todas as tradições (católicos, protestantes, ortodoxos).
6. **Frases curtas, voz ativa, português do Brasil.**
7. **Alertas éticos quando o texto foi usado para oprimir.** Exemplo: no cap. 9 há uma seção inteira mostrando que a "maldição de Cam", usada para justificar a escravidão de africanos (inclusive no Brasil), é uma falsificação do texto.

---

## 4. Conteúdo dos capítulos 1 a 10 (para montar módulos, aulas e textos de venda)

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
O texto **não foi conferido nas fontes primárias**. Ele cita muitas referências específicas: tratados do Talmude, capítulos do Midrash, autores modernos com ano (Wenham 1978, Finkel 2014, Bergsma e Hahn 2005), datas arqueológicas e versículos. **A maioria deve estar certa, mas pode haver erros.** Um produto vendido como "exegese a partir dos originais" precisa da revisão de alguém que leia hebraico e conheça a literatura (um teólogo, professor de seminário ou hebraísta). Essa revisão também é um argumento de venda.

### 5.2 Direitos autorais
- **Traduções da Bíblia**: as traduções brasileiras modernas (NVI, ARA, NAA, NTLH) têm direitos autorais. O texto final usa tradução própria, mas convém confirmar que nenhuma citação longa ficou idêntica a uma tradução protegida.
- **Conteúdo feito com IA**: no Brasil, a Lei de Direitos Autorais (Lei 9.610/98) reconhece como autor a **pessoa física** que cria a obra. Conteúdo gerado essencialmente por IA tem **proteção autoral incerta**: pode ser difícil impedir que alguém copie. Uma contribuição humana real (edição, revisão, organização, comentários próprios, aulas em vídeo) fortalece a autoria e a proteção.
- **Termos de uso**: confira os termos do seu plano da Anthropic sobre uso comercial do que o Claude gera, e os da outra IA que você usar.

### 5.3 Transparência com o comprador
O Código de Defesa do Consumidor proíbe publicidade enganosa. **Não anuncie** o material como escrito por um doutor em teologia ou por um rabino, nem como "revisado por especialistas" se não foi. Uma descrição honesta, como "pesquisa assistida por inteligência artificial, revisada por [nome]", protege você e gera confiança.

### 5.4 Posicionamento teológico
O material é **ecumênico e acadêmico**: apresenta a crítica das fontes (J e P), a leitura do dilúvio regional e a interpretação não literal dos "dias" **ao lado** das leituras tradicionais. Isso agrada a um público e incomoda outro (por exemplo, leitores que só aceitam a leitura literal). **Defina o público antes** de mexer no conteúdo, e não esconda essa característica na venda.

---

## 6. Instruções para a IA que vai continuar o trabalho

**Faça:**
- Use `genesis_01-10.md` como **modelo exato** de formato, tom e profundidade.
- Para transformar em produto, **reorganize, recorte e reformate** (módulos, PDFs, roteiros de aula, posts), mas **preserve o conteúdo e as nuances** (as ressalvas "a tradição diz" e "é hipótese").
- Marque com **[VERIFICAR]** qualquer dado que você não consiga confirmar.

**Não faça:**
- **Não acrescente** fatos, citações, datas, nomes de estudiosos ou referências que não estejam no material ou que você não possa verificar. Ao reescrever, é fácil criar uma referência falsa que parece verdadeira.
- **Não transforme hipóteses em certezas** nem apague as posições divergentes para "simplificar".
- **Não remova** a seção sobre o uso racista da "maldição de Cam" (cap. 9).
- **Não publique** os arquivos de `exegese-bruta/` como produto: são notas técnicas de trabalho.

**Para continuar os capítulos 11 a 50:**
1. Completar a pesquisa que falta (ver a tabela da seção 2).
2. Para cada bloco de 10 capítulos, ler a pesquisa e reescrever **no mesmo formato** de `genesis_01-10.md`.
3. Nomear os arquivos `genesis_11-20.md`, `genesis_21-30.md` e assim por diante.

---

## 7. Ideias de produto (sugestões, não decisões)

- **E-book em 5 volumes** (um por bloco de 10 capítulos), ou um volume único no fim.
- **Curso em vídeo ou áudio**, com uma aula por capítulo, usando o texto como roteiro e material de apoio.
- **Plano de estudo para grupos** (células, escola bíblica, catequese de adultos): um capítulo por semana, com perguntas para discussão tiradas da seção "Para a fé".
- **Assinatura**: um capítulo novo por semana, por e-mail ou aplicativo.
- **Material complementar**: um glossário de palavras hebraicas, uma linha do tempo, mapas (Tabela das Nações) e tabelas comparativas com os relatos babilônicos.
- **Posicionamento sugerido**: "Gênesis como um israelita antigo ouvia, explicado para brasileiros".
