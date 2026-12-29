# Roteiro: como fazer cada capítulo com o rigor do primeiro

Este é o norte do projeto. Vale para criar um capítulo novo e para atualizar um que já existe. Ele guarda o que foi pedido, tudo o que foi feito e alterado até o capítulo 1 chegar aonde chegou, o método, os formatos, os erros já cometidos e as conferências.

## Comece por aqui

Leia o roteiro inteiro uma vez antes de escrever a primeira linha. Depois, deixe o condutor guiar:

```
python3 site/tools/roteiro.py 2
```

Ele olha os arquivos, diz em que etapa o capítulo está e qual é o próximo passo, com o comando certo. Rode-o ao começar, ao voltar de uma pausa e sempre que houver dúvida.

O site tem dois livros: o Gênesis e o Apocalipse. O número sozinho é capítulo do Gênesis; com `ap` na frente, do Apocalipse: `python3 site/tools/roteiro.py ap1`. Vale para todas as ferramentas. Antes de trabalhar no Apocalipse, ou de abrir um livro novo, leia também a parte 19.

Cinco regras acima de todas:

1. **O modelo é o capítulo 1.** Na dúvida, abra `genesis/estudo/01.md` e veja como foi resolvido lá. `python3 site/tools/roteiro.py 1 planta` mostra o esqueleto dele.
2. **Quem escreve é um só.** O texto é do redator principal, e não de agentes. Foi pedido assim, com todas as letras.
3. **Nada encolhe.** Atualizar é aprofundar e ligar, nunca resumir. `python3 site/tools/regua.py 2 antes` mostra o que saiu do texto.
4. **Um capítulo por vez, até o fim.** Pesquisa, plano, texto, conferência, leitura com olhos de leitor, entrega. Só depois o seguinte.
5. **Nada se inventa.** O que não foi lido na fonte não entra como fato. O que é hipótese aparece com nome de hipótese.

| Parte | Assunto |
|---|---|
| 1 | O que foi pedido, nas palavras de quem pediu |
| 2 | Tudo o que foi feito e alterado até aqui |
| 3 | O modelo em números |
| 4 | Planejar a trilha, antes de escrever |
| 5 | Pesquisar cada versículo |
| 6 | Escrever cada versículo |
| 7 | Costurar: passos, pontes, chaves, lista, abertura e fecho |
| 8 | Em volta do estudo: tradução, leitura, porquês, palavras, passagens, achados, dossiê, figuras, vídeo |
| 9 | O jeito de escrever |
| 10 | Os formatos dos arquivos |
| 11 | Conferir e entregar |
| 12 | Caminho A: atualizar um capítulo que já existe |
| 13 | Caminho B: abrir um capítulo novo |
| 14 | Fontes: quais abrem, como citar, o que não afirmar |
| 15 | Erros que já aconteceram |
| 16 | Sementes: por onde a trilha pode começar, do 2 ao 20 |
| 17 | Situação dos capítulos, cenas e histórias já usadas |
| 18 | As ferramentas |
| 19 | Outro livro da Bíblia: o que muda (Apocalipse) |
| 20 | Os quizzes: um depois da leitura, outro depois do estudo |

---

## 1. O que foi pedido, nas palavras de quem pediu

Cada frase abaixo é um critério. Um capítulo só está pronto quando responde a todas.

| O pedido | O que ele exige na prática |
|---|---|
| "faça sempre o uso dos textos originais, seja em hebraico, aramaico ou grego… levando em consideração a filologia das palavras e seus significados de época" | O sentido de cada palavra sai do hebraico e do uso dela na própria Bíblia, e não de dicionário de hoje nem de tradução. |
| "existem uma infinidade de coisas que desconheço" | O leitor é brasileiro e não cresceu no judaísmo. Festa, costume, livro, rabino, império: tudo se explica na mesma frase em que aparece, com palavras comuns. |
| "me entregue uma versão reescrita por você… nao por seus agentes, por você" | Um redator só, com a mesma voz do começo ao fim. |
| "Eu quero conteúdo aprofundado, história, arqueologia, filosofia, tudo. Quero entender de fato em todas as perspectivas o texto antigo, sem deixar lacunas de informação" | Povos vizinhos, objetos, tradição judaica, tradição cristã, costume, vida de hoje e dúvida honesta entram no comentário. O que não couber na trilha vai para o dossiê. |
| "quando eu vou ler um versículo, eu pego todos os outros versículos existentes na versão original, entendo o significado deles e depois faço uma comparação com o versículo atual para tentar identificar o significado real dele" | É o coração do método (parte 5): ler todas as ocorrências da palavra antes de dizer o que ela quer dizer aqui. |
| "a ideia não é… pegar as explicações de cada versículo. É você fazer do jeito que está sendo feito, só que de forma mais profunda… construir um exegese baseado nisso. E em contexto histórico, cultural, tradição" | A comparação serve ao sentido. Lista de referências não é exegese. |
| "Eu quero ainda mais profundo. Só que em uma linguagem acessível… Tem que ser algo acessível a qualquer pessoa" | Profundidade em frases curtas, cenas e objetos. Nenhuma palavra de livro acadêmico sem explicação. |
| "Me referia à relação entre um texto e outro do mesmo capítulo… Nao parece ter uma trilha lógica sendo seguida, uma coisa aprendida aqui que me permite entender o que vem a seguir" | A trilha (partes 4 e 7): cada versículo recebe algo do anterior e entrega algo ao seguinte. |
| "deveria entender já enquanto lê a bíblia… e com isso não estou pedindo pra remover, quero uma solução pra isso sem minimizar ou reduzir o conteúdo" | A leitura com o sentido dentro do texto, e a frase que resume cada versículo (parte 8). |
| "explique porque escolheu cada um especificamente e não outros e o que quer dizer essa escolha" | Os porquês de cada acréscimo da leitura (parte 8). |
| A palavra original e a explicação dela com a mesma cor; pesquisa arqueológica; passagens de outros livros explicadas; vídeos em 3D em destaque antes da leitura | Já existem no site, e todo capítulo novo tem de trazê-los (parte 8). |
| Uma página que pareça livro e aplicativo, agradável, interativa, difícil de copiar, que possa virar assinatura | O site bloqueia seleção, cópia e impressão, e o texto não aparece legível no código da página. Nada do que for acrescentado pode desfazer isso. |
| "revisetudo que fizer e verifique como quem vai ler" | A última conferência é ler o capítulo inteiro na tela, no tamanho de um celular (parte 11). |
| "Crie um script contendo tudo que foi feito… para que nada se perca. Mantenha a profundidade e a estrutura" | Este documento, o condutor e a régua. |
| "Faca todos do mesmo jeito do 1, está excelente. Mas nao agora. Quero que escreva o capítulo 1 de Apocalipse do mesmo jeito, em todos os aspectos" (dezembro de 2026) | O capítulo 1 do Gênesis está aprovado como modelo. Os capítulos 2 a 20 vão ao mesmo nível quando o pedido vier, e não antes. O Apocalipse 1 nasceu completo (parte 19); só o vídeo dele ficou para depois, também a pedido. |
| "Eu quero que adicione um quiz após a leitura e um após o estudo, só que elabore bem" (dezembro de 2026) | Dois quizzes, escritos pelo redator depois de reler o texto. O da leitura pergunta o que está escrito; o do estudo, o que se entendeu. Toda resposta, certa ou errada, vem com o porquê e leva ao versículo (parte 20). |

---

## 2. Tudo o que foi feito e alterado até aqui

A ordem importa: cada camada nasceu de uma falta que alguém sentiu ao ler. Um capítulo novo precisa de todas desde o começo.

| Camada | O que faltava | O que foi feito | Onde está |
|---|---|---|---|
| 1. O original | Base segura | Hebraico completo, com a gramática de cada palavra, e a Bíblia inteira em hebraico e grego para comparar | `site/dados/`, `trabalho/biblia/` |
| 2. A tradução | A linguagem não combinava com a ideia dos textos | Tradução própria, colada ao hebraico: conserva os "e… e… e…", repete a palavra onde o original repete | linhas `1:1 …` de `NN.md` |
| 3. O comentário | Estava raso e solto | Comentário de cada versículo, com uma tese por capítulo | `NN.md` |
| 4. As cores | Não dava para ver o que explicava o quê | A palavra hebraica, a tradução dela e o trecho que a explica têm a mesma cor | `{palavra|raiz|n|tradução}` |
| 5. O léxico | Só valia para o Gênesis | 920 palavras comparadas nos 66 livros | `lexico.txt`, `biblia/` |
| 6. As passagens | As citações de outros livros ficavam no ar | Mil notas: o que o texto citado conta, por que está aqui e até onde a comparação vale | `passagens/` |
| 7. Os achados | Faltava arqueologia | 52 peças com data, lugar, o que provam, o que não provam e as fontes | `achados.txt` |
| 8. O dossiê | Faltavam perspectivas | De onze a treze seções por capítulo: vizinhos, manuscritos, judaísmo, cristianismo, islã, filosofia, ciência, arte, Brasil, perguntas, leituras | `NN-dossie.md` |
| 9. A leitura | Quem só quer ler a Bíblia se cansava | "Só o texto": leitura corrida, nas unidades do original, com o sentido dentro do texto em outra cor, e uma frase que resume cada versículo ao toque | `texto.txt` |
| 10. Os porquês | Por que essas palavras e não outras? | Cada acréscimo explicado: de onde veio, por que assim, o que foi descartado e o que a escolha quer dizer | `escolhas/NN.txt` |
| 11. A comparação | O comentário ainda explicava versículo por versículo sem usar o resto da Bíblia | Capítulo 1 reescrito a partir de todas as ocorrências das palavras, contadas como cenas | `01.md` |
| 12. A cena e a pergunta | A abertura não levava a lugar nenhum | Uma cena da época na abertura, uma pergunta em negrito, e o fecho que volta à cena e responde | abertura e fecho |
| 13. A trilha | Cada versículo parecia independente | Nove passos com perguntas que nascem uma da outra, treze chaves, a lista do que falta riscada passo a passo, a tabela da virada, a figura do molde, a ponte no fim de cada versículo. O capítulo 1 passou de 13.210 para 17.373 palavras | `01.md` |
| 14. A página | Visual fraco; letras juntas no celular | Tema claro e escuro, pintura com movimento, palavra de abertura, cenas em 3D, vídeos, mapa do caminho, cartão "O que você leva daqui", pontuação que não cai sozinha na linha de baixo, proteção contra cópia | `site/src/` |
| 15. O arquivo único | Não dava para compartilhar | O site inteiro em um HTML, e uma versão com menos de 10 MB para o WhatsApp | `site/tools/arquivo.py` |
| 16. As ferramentas | O método vivia na memória de quem fez | Bancada, ficha, fontes, régua, condutor, fotos e testes dentro do projeto | `site/tools/` |
| 17. O site na internet | Não dava para abrir o estudo a outras pessoas sem que ele pudesse ser copiado | Endereço no Netlify que só abre com convite. Os textos saem com as letras trocadas, as imagens e os vídeos saem cifrados, e a busca é feita no servidor | `netlify/`, `site/porta/`, `site/src/rede/`, `site/tools/hospeda.js` |
| 18. O segundo livro | O site só sabia ler um livro, em hebraico | Biblioteca com mais de um livro, cada um com a sua língua, a sua entrada, o seu léxico e as suas cores. Apocalipse 1 completo, a partir do grego | `apocalipse/`, `site/tools/comum.py` (tabela `LIVROS`), parte 19 |
| 19. Os quizzes | Quem terminava de ler não tinha como saber o que ficou, nem uma razão para voltar ao texto | Um quiz depois de cada texto da leitura e outro depois do estudo de cada capítulo: 40 quizzes, 291 perguntas, cinco jeitos de perguntar, e o porquê de cada resposta, inclusive das erradas | `quiz/`, `site/tools/quiz.py`, parte 20 |

---

## 3. O modelo em números

A régua mede o capítulo contra o 1 e diz o que falta, item por item e versículo por versículo:

```
python3 site/tools/regua.py 2
python3 site/tools/regua.py        (todos, numa tabela)
```

O capítulo 1 tem 34 versículos, 9 passos, 13 chaves e 17.373 palavras. Em média, por versículo: 486 palavras, 1,7 ideia separada, 1,5 palavra hebraica em cor, 5,1 passagens de outros livros. De cada 100 versículos, 94 terminam com uma ponte, 79 usam uma chave, 71 trazem os povos vizinhos, 65 a leitura judaica, 38 a cristã, 50 um costume, 29 a vida de hoje. São 36 livros da Bíblia citados, 47 usos de chave, 7 parágrafos de abertura, 442 palavras de fecho e 12 seções de dossiê. O quiz da leitura tem 7 perguntas, e o do estudo, 10.

A régua dá uma folga de cerca de um quinto. Ela conta, mas não lê. Duas advertências:

- **Não encha linguiça para agradar à régua.** Se versículos repetem uma fórmula, como as listas dos capítulos 5, 10 e 11, trate-os como bloco no cabeçalho: `blocos: 5:9-11; 5:12-14 | a mesma fórmula, com outro nome`.
- **Passar na régua não quer dizer que está bom.** Quer dizer que vale a pena ler em voz alta.

---

## 4. Planejar a trilha, antes de escrever

Foi a parte que mais mudou o capítulo 1, e é a que decide tudo. Crie o plano e preencha com a ficha e o hebraico abertos:

```
python3 site/tools/roteiro.py 2 plano      cria genesis/planos/02.md
```

**4.1 Ouça o capítulo.** Leia o hebraico em voz alta, pela leitura que está na ficha. O livro foi feito para o ouvido. Anote o que volta, em que ordem, o que falta no começo, quem fala e quem fica calado, e o que liga a primeira frase à última.

**4.2 Ache o molde e onde ele quebra.** O ouvido aprende depressa e passa a esperar. No capítulo 1, o primeiro dia ensina a forma (Deus diz, acontece, ele vê que é bom, separa, dá nome, tarde e manhã), e daí em diante cada peça que falta, sobra ou troca de lugar quer dizer alguma coisa. Todo capítulo tem o seu: uma palavra que volta, uma fórmula, a cena do capítulo anterior repetida com diferença.

**4.3 Ache a lista, se houver.** O capítulo 1 abre com quatro faltas (1:2) e as risca uma a uma. No fim, aparece uma quinta que não estava na lista, o descanso. Outros capítulos têm lista de perdas (3), de promessas ameaçadas (12), do que foi desfeito (7) ou devolvido (8). Se não houver lista natural, não force.

**4.4 Escolha a cena da abertura.** Gente de verdade, num lugar e num tempo que se possam datar, com uma dor que o capítulo responde. Com fonte. Nenhuma cena já usada (parte 17).

**4.5 Escolha a pergunta-guia.** Uma só, curta, que o leitor também faz na própria vida e que o texto de fato responde. Vai em negrito no fim da abertura. O fecho a responde.

**4.6 Divida em passos.** De dois a seis versículos cada um, cortados onde o texto muda de cena, de tempo ou de quem fala. Cada passo tem título curto e uma pergunta na voz de quem está lendo. O teste é ler só as perguntas, em sequência. No capítulo 1 elas soam assim:

> De quem é o mundo, e como ele estava quando tudo começou? · Por onde se começa a arrumar um lugar assim? · O que segura toda essa água? · Onde pisar, e o que comer? · E o sol, que os vencedores adoram? · E os monstros do mar? · Com quem vamos dividir a terra? · E nós, quem somos aqui? · Se já estava tudo muito bom, o que faltava?

Se uma pergunta puder trocar de lugar com outra, a trilha ainda não existe.

**4.7 Escolha as chaves.** Chave é uma ideia aprendida num versículo e necessária em outro. De uma a duas por passo. Uma boa chave:

- é ensinada no texto, com prova, antes de ser registrada;
- serve a pelo menos dois versículos depois dela, ou a um capítulo seguinte;
- tem nome em palavras de todo dia, com oito palavras no máximo ("Separar é dar lugar", "Governar é servir", "A criação trabalha junto");
- cabe em uma a três frases, que se entendem sozinhas.

Se só serve ali mesmo, não é chave: é um comentário do versículo.

**4.8 Reaproveite as chaves dos capítulos anteriores.** Pelo menos em metade dos passos. É assim que o livro vira um livro. A ficha lista todas, prontas para copiar: `{#1.bom|…}`.

**4.9 Ache a virada.** O ponto em que a música quebra merece a tabela "o que se esperava / o que está escrito" (`[[lado:…]]`). No capítulo 1, é 1:26: depois de dez vezes "segundo sua espécie", vem "em nossa imagem".

**4.10 Planeje o fecho.** Escreva numa linha a resposta à pergunta-guia, e em que versículo cada pedaço da cena da abertura é respondido. Se não conseguir, a pergunta está errada.

---

## 5. Pesquisar cada versículo

A ordem abaixo é a do pedido: primeiro todos os outros lugares, depois o sentido aqui.

1. **A ficha.** `python3 site/tools/ficha.py 2` dá, para cada versículo, o hebraico, a leitura, cada palavra com todos os lugares em que aparece e os versículos mais parecidos na Bíblia inteira. Leia inteira.
2. **A palavra.** `python3 site/tools/busca.py 8415` mostra cada ocorrência com um pedaço da frase. Leia **todas** quando forem até umas sessenta. Se forem centenas, restrinja pela forma do verbo (`1254:^HVq`) ou pelo par.
3. **O que há em comum?** Junte as ocorrências por cena, e não por gramática. Um deserto, um ídolo, um esforço perdido e uma calúnia são chamados de *tohu*: em nenhum deles dá para se apoiar. É dessa pergunta que sai o sentido.
4. **O par.** `python3 site/tools/busca.py e:8414+922` acha os versículos que juntam duas palavras. *Tohu* e *bohu* só andam juntos em Gn 1:2, Is 34:11 e Jr 4:23. É assim que se descobre que um profeta está citando este texto, e para quê: em Jeremias, a invasão do inimigo desfaz a criação.
5. **Dentro do Gênesis.** Onde o mesmo gesto volta? "Ver que é bom" e tomar está em 1:4, 3:6 e 6:2.
6. **A tradição judaica.** `python3 site/tools/fonte.py capitulo 2` baixa os comentários e o Midrash; `fonte.py liga 2:18` diz quem cita o versículo. Leia na fonte. Escolha a história que mostra o problema do versículo, conte-a em poucas linhas e diga o que vale dela.
7. **A leitura cristã.** O Novo Testamento quando cita o versículo; os Pais da Igreja e os reformadores quando viram algo que ajuda.
8. **O grego.** `python3 site/tools/fonte.py setenta "Gn 2" 18`, quando a tradução antiga muda ou ilumina o sentido.
9. **Os vizinhos.** O que a Babilônia, o Egito, Ugarit, a Assíria contavam ou faziam? Semelhança e diferença, as duas.
10. **Um objeto.** Existe uma peça que mostre isto? Museu, data, quem achou, o que ela não prova.
11. **Um costume.** Algo que ainda se faz por causa deste versículo, ou que se fazia na época.
12. **A vida de hoje.** Qual gesto de um dia comum no Brasil é parecido? Uma imagem, e não um sermão.
13. **O limite.** O que não se sabe, quem discorda, o que é só hipótese.

Anote no plano. Nem todo versículo precisa de tudo, e o que não serve à trilha vai para o dossiê. Antes de contar uma história da tradição, veja se ela já foi contada: `python3 site/tools/fonte.py usadas "raposa"`.

---

## 6. Escrever cada versículo

**A forma.** A primeira frase responde ao que o versículo anterior deixou no ar. Depois vêm de uma a cinco ideias, cada uma com o seu `###`. A última linha, com `→`, abre a necessidade do seguinte.

**Dentro de cada ideia**, a ordem que funciona: a palavra ou o detalhe estranho; o sentido concreto; três a seis lugares da Bíblia contados como cena, cada um com a sua referência; o que eles têm em comum; a volta ao versículo; o que o primeiro ouvinte ouvia; o que isso muda.

**Um exemplo aberto: 1:4, "E viu Deus a luz, que era boa".**

| Trecho | O que ele faz |
|---|---|
| "Parece uma frase de passagem. Não é." | Pega a ponte de 1:3 ("a primeira coisa que se faz com a luz acesa é olhar") e cria interesse |
| "*Tov* é 'bom' como dizemos 'uma boa faca', 'uma boa terra', 'gente boa'" | Sentido concreto, com coisas de casa |
| "Ponha a palavra ao lado da lista… bom é o que está pronto e serve à vida" | Usa uma chave antiga e ensina a chave nova |
| A mãe de Moisés "viu que era *tov*" e escondeu o filho | Outra ocorrência, contada como cena |
| "E viu a mulher que a árvore era *tov*…, e tomou" (3:6); os filhos de Deus "viram… e tomaram" (6:2) | O mesmo gesto dentro do Gênesis, com a diferença: Deus vê e dá, nós vemos e pegamos |
| "a matéria é boa… A primeira coisa que Deus faz diante dele é gostar" | Consequência de fé e de filosofia, em uma frase |
| O segundo assunto, "Separar": o que Marduk faria, o verbo dos sacerdotes, o véu, a mesa do judeu, o bebê que aprende separando, a separação que adoece (Is 59:2; 56:3), a vela do sábado à noite | Vizinhos, lei, objeto, vida, crítica e costume vivo, em torno de uma palavra só |
| "→ Cada uma tem agora o seu lugar. Falta dizer a cada uma o que fazer nele, e é para isso que servem os nomes." | A ponte: cria a necessidade de 1:5 |

**Tamanho.** Versículo que traz ideia nova: de 400 a 900 palavras. Os dois ou três que sustentam o capítulo: até 1.500. Versículo de ligação ou de fórmula: de 100 a 250. A medida é o assunto, e não a conta.

**Assim não, assim sim.**

| Assim não | Assim sim |
|---|---|
| "O termo *tov* denota bondade em sentido funcional." | "É 'bom' como dizemos 'uma boa faca'." |
| "Cf. Êx 2:2; Gn 3:6; 6:2." | "A mãe de Moisés olha o filho recém-nascido, condenado pela lei do faraó, 'e viu que era *tov*' (Êx 2:2). Por causa desse olhar ela o esconde." |
| "No próximo versículo veremos os nomes." | "Falta dizer a cada uma o que fazer nele, e é para isso que servem os nomes." |
| "Lembre-se do que aprendemos em 1:4." | "{#bom\|Está pronto e serve à vida}: já se pode comer." (1:12) |
| "Isso nos ensina que devemos descansar." | "Quase todos nós vivemos na ordem contrária: primeiro provar que valemos, depois, se der tempo, parar." |
| "Os rabinos dizem que a terra desobedeceu." | "O Midrash prefere uma história. Deus queria que a madeira fosse tão gostosa quanto a fruta… Outro rabino, na mesma página, diz o contrário… Os dois exageram, e os dois ensinam a ler devagar." |
| "Está provado que o número sete estrutura o texto." | "Contas assim pedem cuidado, porque quem procura sete acha sete em muita coisa. Mas estas são tantas, e estão tão no lugar, que é difícil não ver a mão de alguém." |

---

## 7. Costurar

**A ponte (`→`).** Uma ou duas frases no fim de cada versículo. Levanta a necessidade que o próximo vai atender. Nunca "a seguir veremos". A última ponte do passo leva à pergunta do passo seguinte.

**A primeira frase** do versículo seguinte responde à ponte, na hora. É esse encaixe que faz a trilha. No capítulo 1:

| Um versículo termina assim | e o outro começa assim |
|---|---|
| "Você entra de noite numa casa que não conhece, com água pelos tornozelos. O que procura primeiro?" (1:2) | "Pela luz. É o que qualquer pessoa faria, e é o primeiro item da lista." (1:3) |
| "A luz está acesa. E a primeira coisa que se faz com a luz acesa é olhar." (1:3) | "'E viu Deus a luz, que era boa.'" (1:4) |
| "O escuro já tem hora para ir embora. A água, não. Ela ainda cobre tudo, e contra ela não adianta acender a luz." (1:5) | "Água que cobre tudo, a família sabia o que era." (1:6) |
| "No primeiro dia, dizer bastou. Hoje não vai bastar." (1:6) | "'E fez Deus a abóbada.' É a primeira novidade no molde." (1:7) |
| "A terra tem nome, e nome é função. Para que ela serve?" (1:10) | "A resposta vem na fala seguinte: serve para produzir." (1:11) |
| "'Faça sair a terra o ser humano, segundo sua espécie.' Agora ouça o que vem." (1:25) | "A música quebra." (1:26) |
| "E os que ficaram sem bênção no versículo 25? Haverá lugar para eles?" (1:29) | "Há." (1:30) |
| "Deus parou. Mas ainda tem dois gestos a fazer, e você conhece os dois." (2:2) | "O primeiro é abençoar." (2:3) |

**A chave.** Primeiro o texto ensina, com prova. No fim do passo ela é registrada. Depois é usada dentro de frases naturais, com palavras que façam sentido para quem não tocar nela. Não use uma chave antes de ensiná-la: a montagem recusa. Uma chave só vale a pena quando muda o que se vê nos versículos seguintes. A do "bom", aprendida em 1:4 ("bom é o que está pronto e serve à vida"), abre cinco:

- em 1:8, explica um silêncio: o segundo dia é o único sem "bom", porque a obra parou no meio da água;
- em 1:10, a frase que ontem não podia ser dita hoje pode: há onde pisar;
- em 1:12, o "bom" vem outra vez no mesmo dia: já se pode comer;
- em 1:23, o mundo já era bom antes de haver gente;
- em 1:31, explica o "muito": cada coisa já era boa sozinha, e agora uma serve à outra.

**A lista.** Aberta no versículo em que as faltas aparecem, e riscada no passo em que cada uma se resolve. "Pela metade" existe (`=meio`): no segundo dia a água ganhou teto, mas ainda não tem praia. O item que não estava na lista (`=novo`) é a surpresa do fim.

**A tabela.** Uma por capítulo, na virada. Duas colunas, três linhas curtas, com palavras do próprio texto. Em 1:26: "Faça sair a terra / o ser humano / segundo sua espécie" de um lado, "Façamos / um ser humano / em nossa imagem" do outro.

**A abertura.** Perto de 380 palavras. Os sete parágrafos do capítulo 1, e o que cada um faz:

1. A cena: uma família de Judá na Babilônia ouve, no ano-novo, a história do deus que venceu.
2. A dor, numa linha só: "então o nosso Deus perdeu?"
3. A data, dita com honestidade, e o convite para ler sentado ao lado dessa família.
4. Como o capítulo soava ao ser ouvido: a batida que volta, no lugar da guerra.
5. O que a tradução conserva, e por quê: os "e… e… e…".
6. Como o caminho anda: cada versículo amarrado ao anterior, nove passos, as chaves.
7. A pergunta-guia, em negrito.

A explicação de como usar as chaves já foi dada no capítulo 1. Nos outros basta uma frase, e no lugar dela entra o que o leitor traz do capítulo anterior.

**O fecho.** Perto de 440 palavras, com um título que diga algo. Os sete parágrafos do capítulo 1:

1. Volta à pergunta-guia, responde, e mostra a surpresa: nada mais faltava no sexto dia, então por que houve um sétimo?
2. Uma imagem de casa: a casa pronta, com a despensa cheia, onde ninguém nunca se senta.
3. O que isso muda para quem lê, sem sermão: o descanso vem antes do serviço.
4. A questão em que gente séria discorda, com o melhor de cada lado: que "dias" são esses?
5. As perguntas que são do próprio capítulo, cada uma respondida numa linha.
6. A cena da abertura respondida ponto por ponto, com os versículos: não houve guerra (1:3), a enchente tem margem (1:9), os deuses são lâmpadas (1:16)…
7. O leitor volta ao começo e o vê de outro jeito. Termina com uma passagem da Bíblia (Is 51:16), ou com uma imagem que abra o capítulo seguinte.

**A prova da trilha.** Quando os rascunhos estiverem prontos, rode `python3 site/tools/roteiro.py 2 planta` e leia só o que ele mostra: a pergunta-guia, as perguntas dos passos e as pontes, na ordem. Se isso, sozinho, já contar o capítulo para uma pessoa que nunca o leu, a trilha está de pé. Se duas pontes puderem trocar de lugar, ainda não está.

---

## 8. Em volta do estudo

Tudo isto faz parte do capítulo. Nos capítulos 2 a 20 já existe: ao atualizar, confira se ainda combina com o texto novo.

**A tradução.** Colada ao hebraico. Conserva o "e" que abre as frases. A mesma palavra hebraica recebe a mesma tradução, sempre que o português aguentar, para que a repetição se ouça. YHWH é "o SENHOR". Verso poético quebra a linha com " / ". Não copia Almeida, NVI nem outra tradução com direitos.

**A leitura (`texto.txt`).** O texto de quem só quer ler. Português corrente, com o sentido dentro da frase. O que não está no hebraico fica entre ‹ ›, em outra cor. Quatro regras para os acréscimos:

1. Só entra o que o próprio texto sustenta: a palavra, o capítulo ou outro lugar da Bíblia que use a mesma palavra.
2. Só entra o que o primeiro ouvinte já entendia. Nada de ciência de hoje nem de doutrina posterior.
3. Onde a fé de uns e de outros se divide, não se escolhe dentro do versículo. Isso vai para a explicação, com o nome de cada lado.
4. Nunca se acrescenta nada dentro da fala de alguém. A montagem recusa.

A divisão segue as unidades do original, e não os capítulos da Idade Média. Cada unidade explica por que começa e termina ali (`? `). Cada versículo tem uma frase `~`, de duas a quatro orações curtas, que diz o que ele quer dizer. Ela aparece ao toque na leitura e fecha o versículo no estudo.

**Os porquês (`escolhas/NN.txt`).** Para cada acréscimo: `de:` de onde veio o sentido; `por:` por que essas palavras; `nao:` que outras foram pensadas e por que ficaram de fora; `quer:` o que a escolha quer dizer. No fim, o que as escolhas dizem juntas.

**As palavras.** Toda raiz do capítulo tem entrada em `lexico.txt` e um estudo em `biblia/`: um parágrafo de síntese e de quatro a seis comparações, com pelo menos uma do Novo Testamento quando a palavra grega corresponde. `confere.py` verifica se cada versículo citado tem mesmo a palavra.

**As passagens.** Todo capítulo citado de outro livro tem uma nota do que ele conta por inteiro. Todo versículo citado tem uma nota: a frase, por que está aqui e até onde a comparação vale. Uma nota por versículo serve ao site inteiro. A montagem recusa citação sem nota.

**Os achados.** De dois a cinco por capítulo, ligados ao versículo que ajudam a ler. Sempre com o que a peça não prova e com duas fontes abertas (onze dos 52 atuais ainda têm uma só: complete ao passar pelo capítulo). Grau: Bem estabelecido, Leitura discutida ou Sem comprovação.

**O dossiê.** De doze a treze seções: vizinhos, arqueologia, manuscritos, judaismo, cristianismo, isla, filosofia, ciencia, recepcao, brasil, perguntas (cinco) e fontes, mais as que o capítulo pedir (mulher, relatos, racismo, direito…). Não repete o comentário: acrescenta.

**As figuras.** De duas a quatro por capítulo: uma cena em 3D ou desenho que o leitor mexe, um mapa ou uma tabela viva, e no máximo duas pinturas no meio do texto. Cada figura é uma função em `site/src/figuras.js` e entra no texto com `[[fig:nome]]`. No capítulo 1: `cosmos`, `dias` e `molde`.

**A entrada.** Pintura em domínio público ou CC0, de museu (Met, Cleveland, Art Institute of Chicago, Rijksmuseum), preparada com `imagens.py`; uma palavra hebraica do capítulo; quatro cores; um movimento leve por cima da pintura em `site/src/atmos.js`. Tudo no cabeçalho do capítulo.

**Os quizzes (`quiz/`).** Um para cada texto da leitura e um para o estudo de cada capítulo. Escrevem-se por último, com tudo o mais pronto, porque perguntam pelo que está no texto. Regras e formato na parte 20.

**O vídeo.** De sete a nove cenas, uma frase por cena, em `filmes/roteiro.json`. O passo a passo está em `filmes/README.md`. Pode ficar por último.

---

## 9. O jeito de escrever

- **Como quem conversa com alguém inteligente que nunca abriu uma Bíblia.** Frases de doze palavras em média. Parágrafos de até seis linhas no celular.
- **Coisas, e não conceitos.** Faca, enchente, lamparina, fila, figueira. O conceito vem depois da coisa, se vier.
- **Explique na mesma frase.** "Rashi, o comentarista judeu mais lido da história"; "o Targum, a tradução que se lia em aramaico nas sinagogas".
- **Separe três vozes:** o que o texto diz, o que a tradição leu e o que é hipótese de estudioso. O leitor nunca pode confundi-las.
- **Quando gente séria discorda,** apresente cada lado com respeito e diga, se for o caso, com qual fica e por quê.
- **Diga o que não sabe.** "Se há parentesco entre as duas coisas, não se sabe."
- **Alerta quando o texto foi usado para oprimir** (Cam e a escravidão, a mulher, Sodoma, o "dominem"). Com fatos.
- **Respeito igual** por judeus, católicos, evangélicos, ortodoxos, muçulmanos, espíritas, religiões de matriz africana e quem não crê.

Evite, porque cansam ou soam falso:

- travessão no meio da frase (use vírgula, ponto ou dois-pontos);
- "Repare", "Veja", "Note", "Observe", "Preste atenção", "Guarde": no máximo três por capítulo;
- "não é X, é Y" como cacoete; frase de efeito no fim de todo parágrafo; três adjetivos em fila;
- "o texto não diz" mais de uma vez por passo;
- "fascinante", "profundo", "poderoso", "crucial";
- hermenêutica, perícope, paradigma, escatológico, semântica e parentes;
- qualquer menção a rascunho, versão anterior ou correção: o leitor só conhece o texto final;
- a mesma imagem ou a mesma história duas vezes no livro.

Convenções:

- referência a outro versículo do Gênesis: só o número (`7:11`). Outros livros: sigla (`Êx 2:2`, `1Rs 19:12`, `Sl 51:10`), com a numeração das Bíblias brasileiras;
- títulos rabínicos em itálico, colados ao número: *Bereshit Rabbah* 8:9, *Sanhedrin* 4:5, *Pirkei Avot* 5:1. Senão o número vira link para o Gênesis;
- citação da Bíblia dentro do estudo usa a tradução literal deste projeto;
- transliteração simples: h para ח, sh para ש, apóstrofo para א e ע (*'adam*, *'asah*, *hoshekh*);
- "antes de Cristo" por extenso no comentário; "a.C." só em dossiê e achados. Jerusalém cai em 586;
- cada nome com uma grafia só: Marduk, Tiamat, Ugarit, Sippar, Hamurábi, Assurbanipal, Mamre, Héber, Agar, rabi Yohanan, Resh Laqish, Shimon bar Yohai, *Pirkei de-Rabbi Eliezer*, *Tanhuma*. A régua acusa as outras.

---

## 10. Os formatos dos arquivos

Tudo em `genesis/estudo/` (ou `apocalipse/estudo/`, com os mesmos nomes e formatos). A montagem recusa o que estiver errado e diz a linha.

**`NN.md`, o capítulo**

```
n: 13
title: O que cada um viu
range: 13:1–18
art: c13_main | larga | 60% 60% | David Roberts, Hebrom, 1839. Cleveland Museum of Art
abre: וראה | ur'eh | e olha | 13:14
cor: #4f6a1f | #b2cb7a | #1a2010 | #b9d3a2
thesis: Uma ou duas frases.

Abertura, em parágrafos, com a **pergunta em negrito?** no fim.

# Título do passo | 13:1-4 | A pergunta do passo?
13:1 Tradução do versículo.
13:2 Tradução. / Quebra de verso com barra.
~~~
[13:1] Comentário do versículo.

### Uma ideia

Mais comentário.

→ A ponte para o versículo seguinte.

[13:2] …

=> id 13:2 | Nome da chave | Uma a três frases. | 18:3; 22:5
=lista Título da lista | item; item; item
=risca item
=meio item
=novo item

→ A ponte para o passo seguinte.

## Título do fecho

Fecho.
```

- `art`: arquivo em `site/img`, larga ou retrato, o ponto da imagem que nunca é cortado, legenda. `abre`: letras, leitura, tradução, versículo. `cor`: tema claro, tema escuro, fundo da capa, brilho da palavra. Opcionais: `clima: 12` (empresta o movimento de outra pintura), `blocos:` (parte 3) e `preparo: sim` (enquanto o capítulo está sendo escrito: fica guardado, mas fora do site).
- As linhas da trilha ficam juntas, no fim do passo, logo antes da última ponte. Passo com lista precisa ter também uma chave. O quarto campo da chave é opcional: versículos de outros capítulos em que ela vai servir.

**Marcas dentro do comentário**

| Marca | Para quê |
|---|---|
| `{tohu\|8414\|2\|deserto/sem forma}` | Palavra em cor: palavra, raiz, quantas frases da explicação ganham a cor, como ela aparece traduzida no versículo (alternativas com `/`). No rascunho, a raiz pode vir em hebraico |
| `{#bom\|está pronto}` · `{#1.bom\|está pronto}` | Uso de uma chave deste capítulo ou de outro |
| `[[fig:cosmos]]` · `[[img:c1_bosch\|legenda]]` | Figura viva; pintura |
| `[[lado:Título A\|linha / linha\|Título B\|linha / linha]]` | Tabela de comparação |
| `> texto / texto` | Citação destacada, com quebra de verso |
| `*itálico*` · `**negrito**` | Hebraico e títulos; palavra que carrega a comparação |

**Rascunhos, `trabalho/rascunho/02a.txt`, `02b.txt`…** `@abertura` e o texto; `@ Título | 2:4-7 | Pergunta?` e o texto, com `[2:4]` no começo de cada comentário. `monta_estudo.py 2` leva para `02.md`, guarda cabeçalho e tradução, e troca só os passos que estiverem nos rascunhos.

**`NN-dossie.md`** `title:`, `thesis:`, linha em branco, e seções `# vizinhos | Título da seção`. Os nomes possíveis estão em `LENTES`, no `build.py`.

**`texto.txt`**

```
@1 | 1:1–2:3 | O começo de tudo
? Por que a unidade começa e termina ali.

1:1 No princípio, ‹quando nada ainda tinha começado,› Deus criou…
= 1:5 | "o primeiro dia" | O hebraico diz "dia um".
~ 1:1 | O que o versículo quer dizer, em duas a quatro frases curtas.
```

**`escolhas/NN.txt`** abertura; `+ 1:1` (o próximo acréscimo do versículo), `+ 1:2 *2` (os dois próximos juntos), `+ 1:1 | frase` (frase que é tradução, mas não literal); as linhas `de:`, `por:`, `nao:`, `quer:`; um `## ` final.

**`lexico.txt`** `7225|princípio, começo, primícia|De "cabeça"`

**`biblia/*.txt`** `@7225 | 746` (hebraico e, se houver, grego); um parágrafo de síntese; `> Jr 26:1 | "citação" | o que ela mostra`.

**`passagens/*.txt`** `Êx 2 | O que o capítulo conta, quem fala, a quem.` e `> Êx 2:3 | "a frase, traduzida do original" | por que está aqui, e até onde vale`.

**`originais.txt`** `Sb 11:17 | texto grego` para o que não está na Bíblia hebraica nem no Novo Testamento. Depois rode `originais.py`.

**`achados.txt`**

```
@1:22 ~ -600 | Os amuletos de prata de Ketef Hinnom | fim do século VII a.C. | Jerusalém, 1979 | Museu de Israel | Bem estabelecido
O que a peça mostra.
- O que ela não prova.
= Museu de Israel > https://… ; Outro nome > https://…
```

**`quiz/leitura-NN.txt`** (NN é o número do texto em `texto.txt`) e **`quiz/estudo-NN.txt`** (NN é o capítulo): o formato está em 20.6.

---

## 11. Conferir e entregar

**11.1 A régua.** `python3 site/tools/regua.py 2`. Leia o que falta, versículo por versículo. Resolva com conteúdo, e não com palavras. `regua.py 2 antes` mostra o que saiu do texto: para cada linha, pergunte se foi trocado por coisa melhor. Se não, devolva.

**11.2 A conferência completa.** `python3 site/tools/confere_tudo.py 2`. Cerca de um minuto: originais, citações, régua, montagem, a medida dos quizzes, os testes das duas versões do site (a comum e a da internet) e as fotos, inclusive as dos quizzes. Tudo tem de dar certo.

**11.3 A leitura.** Abra todas as folhas de fotos do capítulo, na ordem, e leia do começo ao fim como quem nunca ouviu falar do assunto. Pergunte a cada versículo:

- Entendi sem saber hebraico, judaísmo nem história?
- Sei por que este versículo vem depois do anterior?
- Alguma frase me fez parar e voltar? Alguma soa a máquina?
- Alguma afirmação me fez pensar "será?" Ela está provada ou marcada como dúvida?
- A cor, a chave, o link, a figura e a quebra de linha estão certos, no celular?

Corrija e refaça a conferência. Depois, `node site/tools/olha.js notas 2 "Êx 1:14|Is 64:8"` para ler as notas novas como o leitor as abre. Nas fotos dos quizzes, todas as respostas estão erradas de propósito: leia cada porquê como quem escolheu aquela resposta (20.7).

**11.4 Os fatos.** Toda data, nome de museu, número de versículo, citação antiga e conta de ocorrências é relida contra a fonte. Conta de palavra sai do `busca.py`, e não da memória.

**11.5 Guardar.** Commit com uma mensagem que diga o que mudou para o leitor, push no ramo de trabalho, pull request em rascunho se ainda não houver um aberto. O site pronto (`site/dist/`) vai junto.

**11.6 A página.** Se quem pediu acompanha o estudo por uma página do Claude, atualize-a: ache-a na lista de artefatos, confirme que ninguém mexeu nela, envie `site/dist/index.html` e os arquivos novos de imagem ou vídeo, se houver. A página é privada e continua privada.

**11.7 O site na internet.** Fica em `https://genesis-do-hebraico.netlify.app` e só abre com convite. É o mesmo site, montado a partir de `site/dist/` por `node site/tools/hospeda.js`, que troca as letras dos textos e cifra os arquivos.

- **Nunca envie `site/dist/` para um endereço público.** Essa pasta não tem proteção: só a versão feita pelo `hospeda.js` pode ir para a internet.
- **Como atualizar.** Com o repositório ligado ao projeto do Netlify, o push no ramo principal atualiza o site sozinho. Sem essa ligação, `bash site/tools/envio.sh PASTA` separa o que é preciso, e a pasta vai pela ferramenta de envio do Netlify. Cada atualização gasta crédito do plano: junte as mudanças e envie uma vez.
- **Depois, confira no endereço de verdade,** com o convite de quem administra: `SITE_URL=… CONVITE=… LEVE=1 node site/tools/teste.js` e `SITE_URL=… CONVITE=… node site/tools/teste_porta.js`. Cada teste devolve sozinho a vaga de aparelho que ocupou. Não libere todos os aparelhos de um convite depois de testar: quem lê com ele teria de abrir o link de novo.
- **O segredo dos convites** (`SEGREDO_CONVITES`) mora só nas variáveis do projeto no Netlify. Não entra no repositório, nem em mensagem de commit. Se for trocado, todos os convites deixam de valer.
- **Texto novo que o programa não reconheça** faz a montagem parar e dizer onde está. É de propósito: nada sai legível por descuido.

**11.8 O arquivo para compartilhar.** Quando pedirem, ou ao fechar um bloco de capítulos: `python3 site/tools/arquivo.py` e `python3 site/tools/arquivo.py --leve` (menos de 10 MB, para o WhatsApp). Num computador novo o primeiro leva uns dois minutos e meio, porque refaz os vídeos menores. O pequeno já está perto do limite, e o texto vai crescer: se ele recusar, diminua as imagens dentro do `arquivo.py`, e não o texto. Abra os dois com `node site/tools/olha.js arquivo …` antes de mandar.

**11.9 O aviso.** Curto e em português simples: o que mudou para quem lê, o que ficou em dúvida e o que vem a seguir. Sem nomes de ferramentas.

---

## 12. Caminho A: atualizar um capítulo que já existe

Serve para levar a trilha e a profundidade do 1 aos capítulos 2 a 20.

1. `python3 site/tools/roteiro.py 2`: onde está.
2. `python3 site/tools/regua.py 2` e `python3 site/tools/roteiro.py 2 planta`: o que falta e o que já existe.
3. Leia o capítulo inteiro como está, o dossiê dele, e o fecho do capítulo anterior. Marque o que é bom: isso fica.
4. `ficha.py 2` e `fonte.py capitulo 2`: a pesquisa.
5. `roteiro.py 2 plano`: a trilha (parte 4). Comece pela semente da parte 16 e confira tudo no hebraico.
6. Escreva os rascunhos, um passo por arquivo. O texto antigo entra inteiro, na ordem nova, ligado e aprofundado. O que for trocado, seja trocado por coisa melhor.
7. `monta_estudo.py 2`, e as notas das passagens novas.
8. Releia a leitura, os sentidos `~`, os porquês e o dossiê: ainda dizem a mesma coisa que o estudo? Alguma chave merece uma figura nova?
9. Refaça o quiz do estudo sobre a trilha nova, e releia o da leitura (20.9).
10. Parte 11, inteira.

O trabalho rende mais quando três ou quatro passos são escritos seguidos, sem parar para conferir, e depois lidos juntos.

**Guarde cada passo pronto no projeto** (commit e push), mesmo com o capítulo pela metade. O computador em que se trabalha pode ser desligado, e o que não foi guardado se perde. O site aguenta: enquanto algum passo estiver sem pergunta, o mapa do caminho simplesmente não aparece, e o leitor vê o capítulo como antes. Só atualize a página de quem acompanha quando o capítulo estiver inteiro.

## 13. Caminho B: abrir um capítulo novo

Do 21 em diante, já nasce com tudo. Nesta ordem:

1. `capitulo_novo.py 21`: hebraico na base, lista de raízes novas, arquivos vazios, ficha. O capítulo nasce com a linha `preparo: sim` no cabeçalho: fica guardado, mas fora do site.
2. Leia o hebraico inteiro, a ficha, `fonte.py capitulo 21` e, se houver, a pesquisa antiga em `genesis/exegese-bruta/` (vai até perto do 23, 28, 32, 38, 41 e 46). Ela é material de trabalho: tem de ser conferida, e nada dela se copia.
3. Plano da trilha (parte 4).
4. A tradução.
5. Os rascunhos do estudo, a abertura e o fecho. `monta_estudo.py 21`.
6. Léxico das raízes novas e o estudo de cada uma em `biblia/`. `concordancia.py` e `confere.py`.
7. `python3 site/tools/build.py --confere 21` lista as passagens sem nota e tudo o que ainda não bate. Escreva as notas e rode `originais.py`.
8. A unidade em `texto.txt`, as frases `~`, as decisões `=`, os porquês.
9. O dossiê.
10. Os achados.
11. As figuras.
12. A pintura, as cores, a palavra de abertura, o movimento.
13. Os dois quizzes: o da leitura e o do estudo (parte 20).
14. O vídeo.
15. Quando `--confere 21` disser que nada falta e a régua passar, apague a linha `preparo: sim`. O capítulo entra no site.
16. Parte 11, inteira.

Guarde no projeto ao fim de cada etapa. Um capítulo em preparo não atrapalha o resto do site.

---

## 14. Fontes

**Abrem bem daqui:** Sefaria (textos e ligações, pela `fonte.py`), Elpenor (Septuaginta em grego), New Advent e CCEL (Pais da Igreja), COJS, Biblical Archaeology Society Library, Jewish Virtual Library, Perseus, Gutenberg, Archive.org, Wikipédia em inglês, Quran.com, e as interfaces de dados do Met, do Art Institute of Chicago e do Cleveland. Para o mundo do Novo Testamento, também abriram: CCEL (inclusive as *Cartas às Sete Igrejas*, de Ramsay), theoi.com (Pausânias e os poetas), faculty.georgetown.edu/jod (Vitorino, os textos sobre Patmos e o Apocalipse), earlychristianwritings.com, classics.mit.edu, thelatinlibrary.com, internationalstandardbible.com, orthochristian.com, holylandphotos.org, bible-researcher.com, catholic-resources.org, wildwinds e coinweek (moedas).

**Costumam recusar:** sacred-texts, Livius, World History Encyclopedia, Museu Britânico, Museu de Israel, Domínio Público, ETCSL, ORACC, Etana, Chabad, Academia, penelope.uchicago.edu, numismatics.org, epigraphy.packhum.org, bibliaonline.com.br, wikiwand. Quando recusarem, use outra fonte. Não insista e não cite de memória.

**Como citar.** Autor antigo com obra e número. Autor moderno com nome e livro, no dossiê. Objeto com museu e data. Duas fontes abertas para cada achado. O que veio de conhecimento geral e não foi aberto entra como "conta-se", "muitos estudiosos pensam", ou não entra.

**Sempre que citar um rabino ou um Pai da Igreja,** leia o parágrafo inteiro na fonte. Muitas frases famosas não estão onde se diz que estão.

**Não afirmar como fato** (já procurado, sem confirmação): uma tabuinha do dilúvio na Morgan Library; um deus assírio que segura o arco frouxo em sinal de paz; Judá jurando o tratado assírio de 672; uma nota de Robert Alter sobre 9:12; um sarcófago com "Juliana" no lugar de Noé; a "Harpa Cristã nº 1" ligada ao dilúvio. As contas por número de Strong podem juntar homônimos: confira a lista antes de escrever "só aparece tantas vezes".

---

## 15. Erros que já aconteceram

| O erro | Como não repetir |
|---|---|
| Entender "falta algo" como falta de profundidade, quando era falta de ligação entre os versículos | Perguntar a cada versículo o que ele recebe do anterior e o que entrega ao seguinte |
| Comentário que virava lista de referências | Cada passagem vira cena, ou sai |
| Citar versículo que não tem a palavra | `confere.py` compara com o original |
| Numeração dos Salmos e do fim de capítulos diferente no hebraico | As ferramentas já convertem; escreva sempre a brasileira |
| Título de tratado longe do número, e o número virando link para o Gênesis | *Título* colado ao número |
| 8:17 com a forma escrita em vez da lida, sem vogais | `capitulo_novo.py` já traz a forma que se lê |
| Pontuação sozinha na linha de baixo, no celular | `olha.js soltas` e a montagem cuidam; se aparecer, corrija a regra, e não o texto |
| Mapa dos passos e lista de capítulos amontoados no celular | Olhar as fotos em 360 e 390 px, sempre |
| Pintura clara demais no tema escuro | Regra em `app.css` para os capítulos 2, 4, 5 e 8; confira a pintura nova nos dois temas |
| Um mesmo nome escrito de dois jeitos | A lista da parte 9 e a régua |
| Contar duas vezes a mesma história | `fonte.py usadas` |
| Citar de memória o que está escrito num arquivo, e errar | Abrir o arquivo e copiar. Vale para a Bíblia, para as fontes e para o próprio estudo |
| Perder trabalho que ficou só na pasta temporária | Tudo o que presta vai para o projeto e é guardado no mesmo dia |
| Falar de versão anterior dentro do texto | O leitor só conhece o texto final |
| Dizer "publiquei" de uma página que é privada | Diga "atualizei" |
| Mandar para o WhatsApp um arquivo grande demais | `arquivo.py --leve` |
| Um recado do programa no meio do texto (`[[leva]]`) teve as letras trocadas na versão da internet, e o quadro sumiu | Recado novo vai entre `[[ ]]`, só com letras minúsculas; o teste com `REDE=1` mostra se algo sumiu |
| Deixar os textos num repositório aberto, onde qualquer pessoa copia | O repositório do estudo é privado |
| "7:13" depois de "Dn 7:9", na mesma frase, virou Daniel sem que se quisesse | O número sozinho herda o livro da referência anterior. `herda.py` lista todos os casos: leia um por um |
| Uma figura não aparecia dentro do dossiê, e outra ficava ilegível no tema claro | Figura também pode entrar no dossiê; olhe `olha.js dossie ap1` nos dois temas e em 360 px |
| Um botão de referência dentro de uma figura parou de abrir a nota na versão da internet | Referência em figura se escreve com `RA('Êx 28:4')` ou `RP('Êx 28:4')`, nunca à mão, e se testa com `REDE=1` |
| A cena da entrada mostrava quadrados escuros em volta das luzes | Luz sobre fundo transparente usa `MUNDO.soma(T)` |
| A página prometia um vídeo que ainda não existia | O que a `loja:` do `livro.txt` promete tem de estar no site |
| O quiz contradizia o texto em miúdos: "de manhã" onde é meio-dia (18:1), "atrás da porta" onde é a entrada da tenda (18:10), "não era irmã" onde ele diz que é meia-irmã (20:12) | Cada frase do quiz, inclusive a das respostas erradas, se confere no versículo aberto, e não na lembrança |
| As letras do original numa forma e a leitura ao lado em outra | O terceiro campo da palavra, no quiz: `{hithalekh\|1980\|הִתְהַלֵּךְ}` |
| A resposta certa era sempre a mais comprida, ou quatro perguntas seguidas tinham o mesmo jeito | `quiz.py N mede` |
| O sorteio punha a certa quatro vezes seguidas na letra A | A página distribui as letras, e o `teste.js` recusa a mesma letra duas vezes seguidas |
| Tocava-se num versículo do quiz, e a página parava no meio do caminho: a rolagem suave do navegador desfazia o salto | Na página, rolagem suave só pela função `desliza` |
| Uma foto saiu com um pedaço em branco, e parecia erro da página | A foto foi tirada durante a rolagem. Nas ferramentas de foto, role de uma vez (`behavior: 'instant'`) e só depois fotografe |
| No site da internet, um arquivo falhou no caminho e a abertura parou, à espera de um toque em "Tentar de novo" | A página tenta sozinha até três vezes e avisa na tela (`teima`, em `site/src/rede/rede.js`). Se um teste do endereço de verdade parar por demora, veja primeiro quem respondeu com erro: o Netlify ou a saída de rede do computador |

---

## 16. Sementes: por onde a trilha pode começar

São pontos de partida, vistos no hebraico, e não planos prontos. Os números são versículos em que a palavra ou o gesto aparece. Confira tudo na ficha antes de usar, e troque se achar coisa melhor.

**Fios que atravessam capítulos** (candidatos a chave que passa de um para outro): servir e guardar o solo (2:5, 2:15, 3:23–24, 4:2, 4:9, 4:12); "onde está" (3:9, 4:9); amaldiçoar (3:14, 3:17, 4:11, 5:29, 9:25); governar (1:18, 3:16, 4:7); a dor e o consolo (3:16–17, 5:29, 6:6–7); ver, achar bom e tomar (1:4, 3:6, 6:2, 12:15, 13:10); lembrar (8:1, 9:15–16, 19:29); o sono profundo (2:21, 15:12); "no osso daquele dia" (7:13, 17:23, 17:26); o clamor (4:10, 18:20–21, 19:13); a nudez coberta (2:25, 3:7, 3:21, 9:22–23); andar com Deus (3:8, 5:22, 5:24, 6:9, 17:1).

| Cap. | O molde e onde quebra | A lista | Chaves de antes que servem |
|---|---|---|---|
| 2 | O "bom" do capítulo 1 vira "não é bom" (2:18). *'Adam* e *'adamah*, o ser humano e o solo, se chamam o capítulo inteiro | As faltas de 2:5: planta, chuva, quem sirva o solo. A que não estava na lista: alguém diante dele | bom, nome (2:19–23), faltas, fazer, ajuda, imagem |
| 3 | A ordem dos culpados (homem, mulher, serpente) e das sentenças (serpente, mulher, homem). Eles fazem cintos (3:7), Deus faz túnicas (3:21): o mesmo verbo | Os laços do capítulo 2 que se desfazem, um a um: com o outro, com Deus, com o solo, com o jardim. O que não se desfez: ele procura e veste | bom (3:6), governar (3:16), fazer, e as do 2: solo, servir e guardar |
| 4 | É o capítulo 3 outra vez, um degrau abaixo: "onde está", "que fizeste", "maldito", expulso, a leste do Éden. "Irmão" sete vezes até 4:11 | O que Caim perde, e o sinal que recebe | governar (4:7), guardar (4:9), nome |
| 5 | A fórmula da vida, e "e morreu" oito vezes. Quebra em Enoque (5:24) e na fala sobre Noé (5:29) | O que fica de cada um: nome, filhos, anos | imagem (5:1–3), bencao (5:2), nome. Use `blocos:` nas fórmulas |
| 6 | "Viu" três vezes (6:2, 6:5, 6:12), contra o "viu… muito bom" de 1:31. O coração humano e o de Deus (6:5–6). As três raízes de 5:29 voltam em 6:6 | O que entra na caixa | bom, fazer, a dor (3 e 5) |
| 7 | O capítulo 1 de trás para a frente: as águas se juntam (7:11), o chão some (7:19–20), os vivos morrem (7:21–23), o fôlego de 2:7 se apaga (7:22) | A lista de 1:2 volta, item por item: água por todo lado, nenhum chão, ninguém. O que fica: uma porta fechada por fora (7:16) | faltas, separar, especie |
| 8 | A criação de novo: vento (8:1), águas contidas (8:2), cumes (8:5), folha (8:11), chão seco (8:14), "frutifiquem" (8:17) | A mesma lista, agora devolvida | faltas, descanso (8:22), bencao |
| 9 | "Aliança" sete vezes (9:9–17). Deus vê o arco e lembra; Cam vê e conta; os irmãos cobrem sem ver | O que mudou e o que não mudou desde 1:28 | imagem (9:6), bencao, governar (9:2), separar |
| 10 | O refrão das famílias, línguas, terras e nações (10:5, 10:20, 10:31). Quebra em Ninrode (10:8–12) e Pelegue (10:25) | Não force | especie (gente não vem "segundo a espécie"), nome |
| 11 | "Venham" dos homens (11:3–4) contra "venham" de Deus (11:7). Vinte e sete vezes "gerar", e então "não tinha filho" (11:30) | Nome, cidade, torre, língua: o que cada um vira | nome, bencao, a fórmula do 5 |
| 12 | Cinco vezes a bênção (12:2–3). O que Deus mostra e o que os egípcios veem (12:1, 12:14–15) | Terra, povo, nome, bênção: cada promessa ameaçada logo depois | bencao, nome, ver e tomar |
| 13 | Dois olhares: Ló ergue os olhos (13:10), Deus manda Abrão erguer (13:14). Separar-se três vezes | Não force | ver e tomar, o jardim do 2 |
| 14 | "Rei" vinte e sete vezes, e um rei que traz pão (14:18). Quem toma e quem não toma | O que cada rei quer | criar e o "céu e a terra" de 1:1 (14:19, 14:22), bencao |
| 15 | Duas perguntas (15:2, 15:8), duas respostas. Dar e herdar, cinco vezes cada | A promessa do 12: o que ainda falta | sono (2:21), sozinho (15:17) |
| 16 | Ver e ouvir: os olhos da senhora (16:4–5), o Deus que ouve (16:11) e vê (16:13). "De onde vens?" (16:8) | O que tiram de Agar, o que ela recebe | nome, "onde", bencao |
| 17 | "Aliança" treze vezes, cinco falas, um riso (17:17) | Os nomes que mudam | nome, o "osso do dia" (7:13), sinal (9:12) |
| 18 | Primeiro, tudo é pressa: correr, apressar-se (18:2, 18:6–7). Depois, Abraão fica de pé diante de Deus (18:22) e insiste: "talvez" seis vezes, e o número que desce (18:24–32) | De cinquenta a dez | clamor (4:10), hospitalidade |
| 19 | O 18 no espelho: sentado à entrada, curva-se, oferece pão. A porta | Quem sai e quem fica | o 18, lembrar (19:29), vinho e nudez (9) |
| 20 | O 12 outra vez, com o estrangeiro como justo | O que mudou em Abraão desde o 12, e o que não | o 12, temor, "que fizeste" |

---

## 17. Situação dos capítulos, cenas e histórias já usadas

| Capítulos | Situação |
|---|---|
| 1 | Completo: é o modelo |
| 2 a 10 | Comentário profundo, sem trilha. Pela régua, faltam sobretudo passos com pergunta, chaves, pontes e memória entre versículos; nos capítulos 5, 7 e 8, também profundidade |
| 11 a 20 | Comentário curto, sem comparação com a Bíblia inteira. Precisam do estudo completo |
| 21 a 50 | Por fazer |
| Apocalipse 1 | Completo, no nível do modelo. Falta só o vídeo, adiado a pedido (parte 19) |
| Apocalipse 2 a 22 | Por fazer |

Os quizzes estão em todos os capítulos prontos: 19 da leitura e 21 do estudo. Os do estudo de Gênesis 2 a 20 foram escritos sobre o comentário de hoje, ainda sem trilha. Quando um capítulo for aprofundado, o quiz do estudo dele se refaz (20.9).

`python3 site/tools/regua.py` mostra os números de hoje.

**Cenas de abertura já usadas:** uma família de Judá na Babilônia, no ano-novo (1); um lavrador na beira do campo seco, no fim de setembro (2); uma história contada à noite numa aldeia (3); o ceifeiro que ditou uma queixa num caco de pote (4); a gruta de uma família perto de Jerusalém (5); o aprendiz de escriba que copiava o dilúvio em Sippar (6); as catacumbas de Roma (7); os exilados na "Cidade de Judá" (8); o fim da colheita da uva numa aldeia da serra (9); a fila do óleo no palácio de Nabucodonosor (10). Os capítulos 11 a 20 ainda não têm cena. Apocalipse 1: uma casa em Pérgamo, antes de o sol nascer, com o lugar vazio de Antipas.

**Histórias já contadas.** `python3 site/tools/fonte.py usadas` lista todas as fontes, com o versículo; `fonte.py usadas "palavra"` procura uma história. Se ela já apareceu, volte a ela com uma frase e a referência, e não a conte de novo.

---

## 18. As ferramentas

Tudo roda na raiz do projeto. Onde se lê N, vale o número do Gênesis ou a sigla com o número (`ap1`); as que servem ao livro inteiro levam só a sigla (`originais.py ap`). Num computador novo, comece por `python3 site/tools/prepara.py` (baixa os textos originais; menos de meio minuto). O que vai para `trabalho/` não é guardado no git, porque se refaz.

| Comando | Para quê |
|---|---|
| `roteiro.py N` · `N planta` · `N plano` | O condutor; o esqueleto do capítulo; o plano a preencher |
| `prepara.py` | A bancada: hebraico, grego, dicionário, concordância |
| `ficha.py N` · `ficha_grega.py ap1` | A ficha de pesquisa do capítulo, em hebraico ou em grego |
| `busca.py …` | Todas as ocorrências de uma raiz, pares de palavras, um versículo no original |
| `fonte.py …` | Comentários judaicos, Midrash, Talmude, Septuaginta, páginas da internet; o que já foi usado |
| `capitulo_novo.py N` | Abre um capítulo que não existe |
| `monta_estudo.py N` | Leva os rascunhos para o estudo |
| `concordancia.py`, `confere.py`, `originais.py` | Palavras na Bíblia inteira; conferência das citações; texto original das passagens |
| `herda.py` | As referências sem sigla que o site vai ler como sendo de outro livro |
| `regua.py`, `N`, `N antes` | A medida contra o capítulo 1; o que saiu do texto |
| `quiz.py N` · `N mede` | Os quizzes do capítulo em texto, para reler, e a medida deles. Sem número, uma tabela com todos |
| `build.py`, `--confere`, `--confere 21` | Monta o site em `site/dist/`; ou só diz o que falta; ou diz o que falta contando também um capítulo em preparo |
| `confere_tudo.py N` | Todas as conferências, de uma vez |
| `node site/tools/teste.js` | O site inteiro, como o leitor usa. Com `REDE=1`, a versão da internet |
| `node site/tools/hospeda.js` | Monta a versão protegida, a única que vai para a internet, em `site/rede/` |
| `node site/tools/serve_rede.js` | Abre a versão da internet neste computador, com a entrada por convite |
| `node site/tools/teste_porta.js` | Tenta entrar sem convite e tenta copiar: tudo tem de falhar |
| `envio.sh PASTA` · `letras_rede.py` | A pasta enxuta para o Netlify; as letras da versão da internet, se as de `site/fonts/` mudarem |
| `node site/tools/olha.js …` | Fotos do capítulo, da trilha, do dossiê, dos porquês, dos quizzes, das notas e da entrada |
| `imagens.py`, `arquivo.py` | Pinturas (com `--celular`, o enquadramento só para o celular); o site em um arquivo só |
| `make_basemap.py`, `make_relevo.py`, `texturas.py` | Os mapas, o relevo da província da Ásia e as texturas das cenas em 3D |

Todos ficam em `site/tools/`. Quem é programa explica o próprio uso quando roda sem argumento ou no começo do arquivo.

**Quando algo mudar no método,** mude aqui também, no mesmo commit. Um roteiro velho engana mais do que ajuda.

---

## 19. Outro livro da Bíblia: o que muda

O segundo livro é o Apocalipse, escrito em grego. Tudo o que está neste roteiro vale para ele: a trilha, as chaves, a leitura com o sentido dentro do texto, os porquês, as notas, os achados, o dossiê, as conferências. O modelo continua a ser Gênesis 1, e `apocalipse/estudo/01.md` é o exemplo do mesmo método em grego. Muda o que segue.

**19.1 Onde fica.** Textos em `apocalipse/estudo/`, planos em `apocalipse/planos/`, com os mesmos nomes de arquivo do Gênesis. Nos comandos, o capítulo leva a sigla: `ap1`, `ap2`. A tabela `LIVROS`, em `site/tools/comum.py`, diz a pasta, a língua e os arquivos de cada livro. Um livro só entra no site quando tem `lexico.txt`.

**19.2 O cartão do livro, `livro.txt`.** Os dizeres da entrada, da leitura e do léxico, uma linha para cada: `marca`, `aba`, `h1`, `sub`, `filme`, `amostra`, `toque`, `origem`, `foto`, `ler`, `lexico`, `loja`. Todas obrigatórias. Duas opcionais: `abre:`, as palavras que giram na entrada (`letras | leitura | tradução | versículo | cor`, separadas por ` ; `), e `cena:`, a cena em 3D atrás delas. No Apocalipse, `cena: chamas`: cada palavra acende uma luz sobre o mar, até sete. A `foto` precisa ter também a versão `_p.jpg`.

**19.3 O original.** Grego do Novo Testamento: Nestle 1904, em `trabalho/biblia/nt.csv`. A comparação de uma palavra grega passa por três lugares, nesta ordem:

1. o Novo Testamento inteiro: `busca.py g:3087`;
2. a tradução grega antiga do Antigo, que era a Bíblia de quem ouvia: `busca.py s:λυχνι` e `busca.py "vs:Dn 7:13"` (nos Salmos, o `vs:` usa a numeração do hebraico);
3. o hebraico por trás dela. Em `biblia/`, `@3087 | 4501 ~ λυχνι` liga a raiz grega, a hebraica e o começo da palavra na tradução antiga. `confere.py ap` verifica as três.

A Septuaginta usada é a de Swete, e fica só na bancada. Das edições com direito autoral não se copia nada.

**19.4 Quem cita sem avisar.** O Apocalipse fala com frases da Bíblia hebraica e quase nunca diz de onde são. Em cada versículo, a primeira pergunta é: isto já foi dito onde? Diga ao leitor o que o primeiro ouvinte reconhecia, e o que mudou na citação. O que muda é onde mora o sentido.

**19.5 Referências.** `1:7` sozinho é do livro que se lê. De outro livro, com sigla: `Dn 7:13`. Na mesma frase, o número sozinho depois de uma sigla herda aquele livro: confira com `herda.py ap`. Versículo do próprio Apocalipse que ainda não está no site (2:13, 21:3) precisa de nota em `passagens/`, como se fosse de outro livro. Referência dentro de figura: `RA(…)` ou `RP(…)`.

**19.6 Onde as leituras se dividem.** O livro é lido de quatro maneiras: já se cumpriu no século I; vem se cumprindo na história; vai se cumprir no fim; fala de todas as épocas. Diga o melhor de cada uma, com quem a defende, e não escolha dentro do versículo. O mesmo vale para quem é o João do livro, a data, o "dia do Senhor" (1:10) e os "anjos" das igrejas (1:20). Ninguém é chamado de Babilônia, de besta ou de culpado: igreja, povo, governo ou religião de hoje não entram nesses papéis. Quando um versículo já foi usado contra alguém (1:7 contra os judeus), conte o fato e mostre o que o texto diz.

**19.7 Lendas que se repetem como fato.** Patmos não era uma ilha deserta: tinha gente, ginásio e templo. As minas de Patmos aparecem pela primeira vez em Vitorino, quase duzentos anos depois, e nas pedras da ilha não há sinal delas. João diz só que esteve lá, e por quê (1:9); que tenha sido desterro por ordem de Roma é o mais provável, e não está escrito. O lugar exato do templo de Augusto em Pérgamo nunca foi achado. Dê cada coisa com a sua idade e a sua fonte.

**19.8 O que o Apocalipse trouxe para o site, e já serve aos outros capítulos.** Figura dentro do dossiê; enquadramento de pintura só para o celular (`imagens.py --celular`); relevo de verdade feito das alturas da NOAA (`make_relevo.py` gera `tex_ap.js`); movimento da pintura com a chave `ap1` em `atmos.js`; fotos do dossiê, dos porquês e da entrada (`olha.js dossie ap1`, `porques ap1`, `inicio ap`).

**19.9 O vídeo de Apocalipse 1, adiado a pedido.** Está pronto e guardado em `filmes/`: o roteiro de nove cenas (`apc1`, em `roteiro.json`), as figuras (em `gente.py`, no bloco "Apocalipse 1"), os cenários (`planos3.js`) e o relevo do último plano (`asia.py`). Falta: ver nas fotos de prova a segunda versão dos cenários; dar a `monta.py` os sons dos nove planos e uma fila só com este filme; gerar a voz de novo (`vozes.py`), gravar, montar e escrever `filmes.json`. Quando ele existir, a página o mostra sozinha, e a frase da `loja:` volta a falar dele. Só retomar quando o pedido vier.

**19.10 Para abrir um terceiro livro.** Uma linha em `LIVROS`; `livro.txt`; o texto original em `site/dados/`; `capitulo_novo.py` com a sigla; a "Origem do livro" (`00-dossie.md`) antes de entrar no site; e os testes, que já leem quantos livros houver.

---

## 20. Os quizzes: um depois da leitura, outro depois do estudo

**20.1 Para que servem.** O da leitura fica no fim de cada texto de "Ler" e pergunta **o que está escrito**. Quem leu com atenção responde tudo, sem ter aberto o estudo. O do estudo fica no fim do capítulo, antes do dossiê, e pergunta **o que se entendeu**: por que a palavra é essa, o que liga um versículo ao outro, o que o primeiro ouvinte percebia. Nenhum dos dois é prova de memória. Errar tem de valer a pena, porque é quando se lê o porquê.

Os modelos são `genesis/estudo/quiz/leitura-01.txt` e `genesis/estudo/quiz/estudo-01.txt`.

**20.2 Quando escrever.** Por último, com a leitura e o estudo prontos, e depois de reler os dois no mesmo dia. O quiz se apoia em frases do estudo: se o estudo muda, uma pergunta pode ficar errada sem que ninguém perceba. O condutor avisa quando o estudo mudou depois do quiz.

**20.3 As medidas.** Quem confere é `quiz.py`.

| | Da leitura | Do estudo, com trilha | Do estudo, sem trilha |
|---|---|---|---|
| Perguntas | 4 a 8 | 8 a 12 | 6 a 9 |
| Jeitos de perguntar | 2 ou mais | 3 ou mais | 3 ou mais |
| Passos da trilha | | todos perguntados | |
| Chaves lembradas nas respostas | | 5 ou mais | |

Em todos: no máximo sete em cada dez são de múltipla escolha; nunca quatro seguidas do mesmo jeito; na múltipla escolha, quatro respostas (três, só às vezes); a certa não pode ser quase sempre a mais comprida. Pergunta com até 42 palavras, resposta com até 18, cada porquê com até 34, explicação de 12 a 80.

**20.4 Os cinco jeitos de perguntar.**

| No arquivo | Na tela | Serve para |
|---|---|---|
| `escolha` | Escolha uma resposta | O sentido de uma palavra, o motivo de um gesto, a frase que muda. Pode ter uma citação com lacuna |
| `texto` | Está no texto ou não está? | Separar o que a Bíblia diz do que a gente ouviu dizer |
| `vozes` | De quem é a voz? | Separar o texto, a tradição e a hipótese |
| `ordem` | Toque na ordem certa | Uma história, um argumento, um molde |
| `pares` | Ligue os pares | Palavra e sentido, falta e resposta, cena e eco |

**20.5 Como se escreve uma boa pergunta.**

1. **Ela ensina antes de perguntar.** Uma ou duas frases põem a cena na frente da pessoa. Quem leu ontem e já esqueceu entende do que se trata.
2. **Pergunta o que importa.** Quantos anos, quantos côvados, o nome do terceiro filho: só quando o número ou o nome é o recado.
3. **As respostas erradas são enganos de gente de verdade:** o que se ouve na rua, no filme, no sermão apressado; a história do povo vizinho; o versículo ao lado. Nunca uma bobagem para completar quatro.
4. **O porquê da errada é curto e gentil.** Diz de onde vem a confusão e mostra o versículo. Sem ironia e sem bronca.
5. **A certa não se entrega,** nem pelo tamanho, nem por ser a única escrita com cuidado.
6. **A explicação acrescenta alguma coisa:** um eco em outro versículo, um costume, uma chave. Não repete a resposta com outras palavras.
7. **No quiz do estudo, as perguntas andam.** Seguem a ordem do capítulo, cada uma se apoia na anterior, e a última amarra o capítulo inteiro, de volta à pergunta-guia.
8. **"Não está no texto" não quer dizer mentira.** O porquê diz de onde a frase vem: da tradição, de uma pintura, de outro livro da Bíblia.
9. **Tradição e hipótese têm nome:** o livro, o autor, o século.
10. **Onde as religiões discordam,** pergunta-se o que cada uma diz, e nunca quem tem razão.
11. **O estudo não repete a pergunta da leitura.** Se o assunto é o mesmo, a leitura pergunta o quê, e o estudo pergunta por quê.
12. **Nada de fato novo sem fonte.** O que o quiz conta já está na leitura, no estudo ou no dossiê. Se não estiver, vale a parte 5.

O jeito de escrever é o da parte 9, inteiro.

**20.6 O formato.** Linha que começa com `#` é recado para quem escreve. Uma linha em branco separa as perguntas.

```
? escolha | 1:2, 1:3
A pergunta, em uma ou mais linhas.
> uma citação, se ajudar; _____ vira a lacuna, que a resposta certa preenche
+ a resposta certa | um comentário, se quiser
- uma resposta errada | por que não
- outra resposta errada | por que não
- mais uma | por que não
= A explicação, com as marcas do estudo.

? texto | 2:9, 3:6
Quais destas frases estão no texto?
+ Esta está. | onde
- Esta não está. | de onde ela vem

? vozes | 4:15
De quem é cada frase?
texto: Está escrito. | onde
tradição: Foi contado depois. | por quem
hipótese: É proposta de estudiosos. | de quem, e por quê

? ordem | 7:1, 8:18
Ponha em ordem.
1. O que vem primeiro | um comentário, se quiser
2. O que vem depois

? pares | 1:2
Ligue cada palavra ao sentido.
* {tohu|8414} = Não há onde se apoiar | um comentário, se quiser
```

- Toda pergunta termina com a explicação (`= `), como a primeira do exemplo.
- Depois do tipo vêm os versículos em que está a resposta. O primeiro tem de ser deste texto, ou deste capítulo. Todos têm de estar no site.
- Em `texto` e em `vozes` cabem de quatro a seis frases, sempre com ponto final. Em `ordem`, de quatro a seis itens. Em `pares`, de três a cinco. Resposta curta não leva ponto.
- `{bara|1254}` na pergunta ou na resposta mostra as letras do original com a leitura ao lado. Quando a forma lida não é a do dicionário, as letras vão no terceiro campo: `{hithalekh|1980|הִתְהַלֵּךְ}`.
- Nos porquês e na explicação valem as marcas do estudo (parte 10): versículo que vira link, `{#chave|…}`, palavra em cor, itálico. Citar outro livro da Bíblia pede uma nota em `passagens/`, como sempre.
- No Apocalipse, a pasta é `apocalipse/estudo/quiz/`, e o formato é o mesmo.

**20.7 Medir e ler.**

```
python3 site/tools/quiz.py 2          os quizzes do capítulo 2, em texto, e as medidas
python3 site/tools/quiz.py 2 mede     só as medidas
node site/tools/olha.js quiz 2        fotos do quiz do estudo, com todas as respostas erradas
node site/tools/olha.js quiz t2       o mesmo, para o texto 2 da leitura (do Apocalipse: quiz ap1, quiz ap/t2)
```

Leia as fotos como quem errou. Em cada pergunta: entendi o que se pede sem voltar ao texto? O porquê responde a quem escolheu esta resposta, ou responde a outra coisa? O versículo indicado diz mesmo isto? Alguma resposta errada também estaria certa, se a pessoa pensasse de outro jeito? Foi nessa leitura, e não na medida, que apareceram quase todos os enganos.

**20.8 Como funciona na página.** O código está em `site/src/app.js`, no bloco "os quizzes".

- A ordem das respostas é sorteada, e muda a cada rodada. A certa passa por todas as letras e nunca cai duas vezes seguidas na mesma, para ninguém acertar pelo costume. Antes da resposta, nada na tela diz qual é a certa, nem para quem olhar os elementos da página.
- Nos formatos com vários itens, seis acertos em cada dez já valem "quase".
- O fim mostra o que vale reler, com os versículos, e deixa refazer só as que a pessoa errou. O da leitura convida para o estudo; o do estudo, para as perguntas de refletir.
- Tocar num versículo leva ao texto, e um botão, "Voltar ao quiz", traz de volta ao mesmo lugar.
- As respostas ficam guardadas no aparelho. Pergunta reescrita é pergunta nova: a resposta antiga deixa de valer só para ela.
- `teste.js` responde todos os quizzes, com respostas certas, quase certas e erradas, e confere a conta.
- Endereço direto: `#g2-quiz`, `#t2-quiz`, `#ap/g1-quiz`.

**20.9 Quando um capítulo for aprofundado.** O quiz do estudo se refaz junto: com a trilha, ele passa a ter de 8 a 12 perguntas, uma ao menos para cada passo, e lembra cinco chaves ou mais. As perguntas boas de hoje ficam. O quiz da leitura só muda se a leitura mudar. A régua acusa o que faltar.
