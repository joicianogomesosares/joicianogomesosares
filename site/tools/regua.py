"""A régua: mede um capítulo contra o capítulo 1 do Gênesis, que é o modelo, e diz o que falta, versículo por versículo.
Uso: python3 site/tools/regua.py 2      o capítulo 2, item por item (ap1: o capítulo 1 do Apocalipse)
     python3 site/tools/regua.py        todos os capítulos, numa tabela
     python3 site/tools/regua.py 2 antes [commit]   o que o capítulo tinha na versão guardada no git e não tem mais: passagens, palavras, fontes, nomes, ideias

Os limites não são números inventados: saem do próprio capítulo 1, com uma folga. A régua conta; ela não lê. Um capítulo pode passar em tudo e ser ruim.
Por isso ela vem antes da leitura em voz alta e das fotos, e não no lugar delas. E nunca se enche linguiça para agradar à régua:
se um versículo repete uma fórmula (as listas do capítulo 5, por exemplo), junte-o ao bloco no cabeçalho do arquivo:
  blocos: 5:9-11; 5:12-14 | a mesma fórmula, com outro nome"""
import collections, json, os, re, statistics, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import LIVRO as BK, LIVROS, LV, PRE, ROOT, SITE, achados, capitulo, capitulos, limpo, pasta, rd

FOLGA = .8   # quanto do capítulo 1 já basta, nas médias
OUTROS = r'(?:%sÊx|Lv|Nm|Dt|Js|Jz|Rt|[12] ?Sm|[12] ?Rs|[12] ?Cr|Ed|Ne|Et|Jó|Sl|Pv|Ec|Ct|Is|Jr|Lm|Ez|Dn|Os|Jl|Am|Ob|Jn|Mq|Na|Hc|Sf|Ag|Zc|Ml|Mt|Mc|Lc|Jo|At|Rm|[12] ?Co|Gl|Ef|Fp|Cl|[12] ?Ts|[12] ?Tm|Tt|Fm|Hb|Tg|[12] ?Pe|[123] ?Jo|Jd|%sSb|Br|Eclo|2 ?Mac)' % (('', 'Ap|') if BK == 'gn' else ('Gn|', ''))   # os livros que não são o do capítulo
PASSA = re.compile(r'(?<!\w)(%s) (\d+)(?::(\d+))?((?:, \d+:\d+| e \d+:\d+|; \d+:\d+)*)' % OUTROS)
NOSSA = re.compile(r'(?<![\w:.,]) ?\(?(?<!\d)(\d{1,2}):(\d{1,2})(?!\d)')
LENTES = [('vizinhos', 'os povos vizinhos', r'[Bb]abil[ôo]ni|Egito|egípci|Enuma|Marduque|Marduk|Ugarit|[Aa]cádi|[Ss]umér|Mesopotâmia|[Cc]anane|[Aa]ssíri|hitit|Gilgamesh|Atrahasis|Hamurabi|Nuzi|faraó|fenício|persa' if BK == 'gn' else r'Roma\b|romano|romana|C[ée]sar|imperador|império|Nero|Domiciano|Augusto|Vespasiano|\bTito\b|Trajano|Plínio|Tácito|Suetônio|grego d|gregos|Grécia|Éfeso|efési|Ártemis|Zeus|Apolo|Hécate|Pausânias|Heródoto|[Bb]abil[ôo]ni|Egito|egípci|persa'),
          ('achado', 'arqueologia e objetos da época', r'arque[óo]log|escava|desenterr|museu|tabuinha|inscriç|estela|túmulo|ruína|óstraco|carimbo|achad' + ('' if BK == 'gn' else r'|moeda|papiro|relevo|estátua|fragmento|manuscrito|mosaico')),
          ('judaica', 'a leitura judaica', r'Rashi|Rashbam|Ibn Ezra|Nahmânides|Radak|Sforno|[Mm]idrash|Bereshit Rabbah|Talmud|\brabi|rabin|sábios|sinagoga|jud(?:eu|ia|aic)|Targum|Mishná|\*(?:Sanhedrin|Berakhot|Pirkei|Shabbat|Hagigah|Hullin|Yevamot|Eruvin|Sotah)' + ('' if BK == 'gn' else r'|Josefo|Fílon|Qumran|mar Morto|Enoque|Esdras|menorá|Menorá|Israel')),
          ('crista', 'a leitura cristã', r'Agostinho|Jerônimo|Crisóstomo|Basílio|Orígenes|Ambrósio|Lutero|Calvino|[Ii]greja|crist(?:ã|ão|ãos)|Paulo|evangel|Jesus' if BK == 'gn' else r'Agostinho|Jerônimo|Crisóstomo|Basílio|Orígenes|Ambrósio|Lutero|Calvino|Vitorino|Ireneu|Tertuliano|Eusébio|André de Cesareia|Papias|Policarpo|Justino|Beda|Ticônio|Primásio|Ecumênio|Joaquim de Fiore|liturgia|missa|círio|hino'),
          ('costume', 'costume vivo ou da época', r'costume|até hoje|na mesa|casamento|festa|oração|reza|rito'),
          ('hoje', 'a vida de hoje, o Brasil', r'Brasil|brasileir|[Hh]oje|São Paulo|[Nn]ordest|sertão'),
          ('limites', 'o que não se sabe, dito com honestidade', r'não se sabe|não sabemos|ninguém sabe|discut|hipótese|provavelmente|talvez|não há como|não prova|não dá para|incert|dúvida|é possível')]
VICIOS = [('travessão', r'—', 0), ('"Repare", "Veja", "Note", "Observe"…', r'\b(?:Repare|Repara|Veja|Note|Observe|Preste atenção|Guarde|Perceba)\b', None), ('"Quem já…"', r'\bQuem já\b', None),
          ('"não é X, é Y"', r'\b[Nn]ão (?:é|era|foi|são) [^.;:!?\n]{2,60}[,.] (?:[Ee]ra|É|é|[Ff]oi|[Ss]ão)\b', None), ('"o texto não diz"', r'\b[Oo] texto não (?:diz|conta|explica)', None),
          ('conversa sobre rascunho ou versão anterior', r'versão anterior|primeira versão|nesta edição eu|rascunho|corrigi\b|antes eu ', 0),
          ('palavra de livro acadêmico (troque ou explique)', r'\b(?:hermenêutic|exeg[ée]|perícope|paradigma|ontológic|epistemol|semântic|sintátic|intertextual|escatológic|soteriol|cosmogon|etiológic|anafóric|quiasm|merisma|diacrôn|sincrôn|aporia|kerigma|Sitz im)\w*', 0)]

# cada nome tem uma grafia só no estudo inteiro: à esquerda, as que já apareceram e foram trocadas
GRAFIA = {r'\*Shabat\*': '*Shabbat* (o tratado)', r'\*Avot\*': '*Pirkei Avot*', r'Pirqê': '*Pirkei*', r'Zevachim': '*Zevahim*', r'Bava Kamma': '*Bava Qamma*', r'Tanchuma': '*Tanhuma*', r'Yochai': 'Yohai', r'Yochanan|Iohanan': 'Yohanan', r'Laquish|Lakish': 'Resh Laqish',
          r'\bHagar\b(?!\|)(?!, Sarah)(?!\*)': 'Agar', r'Eliézer': 'Eliezer', r'Bersebá': 'Berseba', r'\bSipar\b': 'Sippar', r'Ugarite': 'Ugarit', r'Marduque': 'Marduk', r'Assurbanípal': 'Assurbanipal', r'Hammurabi(?!\*)': 'Hamurábi', r'Asherá': 'Aserá', r'\bArade\b': 'Arad',
          r'\bÉber\b': 'Héber', r'Shaddai': 'Shadday', r'Sedecias': 'Zedequias', r'Mambré|\bManre\b': 'Mamre', r'Aricute|Aricoute': 'Ariconte', r'Tamendonare\b': 'Tamendonaré', r'Hadramaut\b': 'Hadramaute', r'Septuagint\b': 'Septuaginta', r'Rabino Shimon': 'rabi Shimon'}


def frases(t): return [x for y in t.split('\n\n') for x in re.split(r'(?<=[.!?])["”)]*\s+(?=["“(]*[A-ZÀ-Ú0-9])', y) if x.strip()]


def mede(n, b=BK):
    C = capitulo(n, None, b); m = {'n': n, 'C': C, 'v': collections.OrderedDict()}; ordem = [v for p in C['passos'] for v, _ in p['trad']]
    bl = C['meta'].get('blocos', '').split('|')[0]; bloco = {}
    for a, z in re.findall(r'(\d+:\d+)[-–](\d+:?\d*)', bl):
        z = z if ':' in z else a.split(':')[0] + ':' + z
        for v in ordem[ordem.index(a):ordem.index(z) + 1]: bloco[v] = a
    for i, p in enumerate(C['passos']):
        for v, ps in p['v'].items():
            t = '\n\n'.join(ps); L = limpo(t); k = bloco.get(v, v); d = m['v'].setdefault(k, collections.defaultdict(int)); d['passo'] = i + 1; d['fim'] = v
            pas = [(b.replace(' ', ''), c, x) for b, c, x, _ in PASSA.findall(t)] + [(b.replace(' ', ''), *y.split(':')) for b, _, _, r in PASSA.findall(t) for y in re.findall(r'\d+:\d+', r)]
            d['pal'] += len(L.split()); d['ideias'] += sum(x.startswith('### ') for x in ps); d['cores'] += len(re.findall(r'\{[^|{}#]+\|\d+\|\d+\|', t)); d['passagens'] += len(pas); d['livros'] = (d['livros'] or set()) | {x[0] for x in pas}
            ks = re.findall(r'\{#([^|{}]+)\|', t); d['chaves'] += len(ks); d['de fora'] += sum('.' in x and x.split('.')[0] != str(n) for x in ks); d['ponte'] = int(any(x.startswith('→ ') for x in ps))
            sem = PASSA.sub(' ', re.sub(r'\*[^*\n]+\* \d+:\d+', ' ', t)); d['volta'] += sum(1 for a, b in NOSSA.findall(sem) if '%s:%s' % (a, b) in ordem and ordem.index('%s:%s' % (a, b)) < ordem.index(v))
            for nome, _, rx in LENTES: d[nome] += bool(re.search(rx, L))
    tudo = '\n\n'.join('\n\n'.join(sum(p['v'].values(), [])) for p in C['passos']); m['txt'] = limpo(C['intro'] + '\n\n' + tudo + '\n\n' + C['fecho']); m['pal'] = len(m['txt'].split()); m['nv'] = len(m['v'])
    m['chaves'] = [[x.strip() for x in l[3:].split('|')] for p in C['passos'] for l in p['trilha'] if l.startswith('=> ')]; m['lista'] = [l for p in C['passos'] for l in p['trilha'] if not l.startswith('=>')]
    m['visual'] = len(re.findall(r'\[\[(?:fig|img|lado):', C['tudo'])); m['achados'] = sum(1 for v in achados(b) if v in ordem); m['ordem'] = ordem
    dp = os.path.join(pasta(b), '%02d-dossie.md' % n); ds = rd(dp) if os.path.exists(dp) else ''; m['b'] = b; m['dos'] = re.findall(r'^# ([a-z]+) \|', ds, re.M); m['dpal'] = len(limpo(ds).split()); return m


def media(m, k): return sum(d[k] for d in m['v'].values()) / m['nv']
def parte(m, f): return sum(1 for d in m['v'].values() if f(d)) / m['nv']


def confere(m, M):
    """lista de (grupo, item, no capítulo 1, aqui, 1 passou / 0 falta / None só olhar)"""
    n, C, P = m['n'], m['C'], m['C']['passos']; out = []; pct = lambda x: '%d%%' % round(x * 100)
    def ao_menos(g, item, a, b, fmt=lambda x: '%.1f' % x, folga=FOLGA): out.append((g, item, fmt(a), fmt(b), int(b >= a * folga - 1e-9)))
    def item(g, i, a, b, ok): out.append((g, i, a, b, ok))
    T, F, E, S = 'A TRILHA', 'A PROFUNDIDADE', 'O JEITO DE ESCREVER', 'EM VOLTA DO TEXTO'
    # ---- trilha
    semq = [p['nome'] for p in P if not p['q'].endswith('?')]; item(T, 'todo passo tem a sua pergunta', 'sim', 'sim' if not semq else 'faltam %d: %s' % (len(semq), '; '.join(semq)), int(not semq))
    lon = [p['q'] for p in P if len(p['q'].split()) > 14]; item(T, 'perguntas curtas, de quem está lendo', 'sim', 'sim' if not lon else 'longas: ' + ' / '.join(lon), int(not lon))
    vp = m['nv'] / len(P); item(T, 'versículos por passo', '%.1f' % (M['nv'] / len(M['C']['passos'])), '%.1f' % vp, int(vp <= 6.5))
    ao_menos(T, 'versículos que acabam com a ponte → para o seguinte', parte(M, lambda d: d['ponte']), parte(m, lambda d: d['ponte']), pct, .95)
    ao_menos(T, 'chaves ensinadas por passo', len(M['chaves']) / len(M['C']['passos']), len(m['chaves']) / len(P), folga=.7)
    usos = collections.Counter(k for p in P for t in [' '.join(sum(p['v'].values(), []))] for k in re.findall(r'\{#([^|{}]+)\|', t)); par = [c[0].split()[0] for c in m['chaves'] if not usos[c[0].split()[0]] and not usos['%d.%s' % (n, c[0].split()[0])] and len(c) < 4]   # a do último passo serve a outro capítulo: diga onde, no 4º campo
    item(T, 'toda chave serve a algum versículo depois', 'sim', 'sim' if not par else 'paradas: ' + ', '.join(par) + ' (se servem a outro capítulo, diga os versículos no 4º campo)', int(not par))
    gr = ['%s (%d frases)' % (c[1], len(frases(c[2]))) for c in m['chaves'] if len(frases(c[2])) > 4 or len(c[1].split()) > 8]; item(T, 'chaves curtas, em palavras de todo dia', 'sim', 'sim' if not gr else 'longas: ' + '; '.join(gr), int(not gr))
    ao_menos(T, 'vezes que uma chave é usada, por versículo', media(M, 'chaves'), media(m, 'chaves')); ao_menos(T, 'versículos que usam uma chave', parte(M, lambda d: d['chaves']), parte(m, lambda d: d['chaves']), pct)
    if n > 1: fora = sum(any(d['de fora'] for d in m['v'].values() if d['passo'] == i + 1) for i in range(len(P))); item(T, 'passos que usam chave de capítulo anterior', 'metade', '%d de %d' % (fora, len(P)), int(fora >= len(P) / 2))
    ao_menos(T, 'versículos que lembram outro já lido (chave ou referência)', parte(M, lambda d: d['chaves'] or d['volta']), parte(m, lambda d: d['chaves'] or d['volta']), pct)
    ls = m['lista']; item(T, 'lista do que falta, riscada até o fim', 'sim', 'sim' if ls else 'não tem: só faz falta se o capítulo abre com algo por resolver', 1 if ls else None)
    # ---- profundidade
    ao_menos(F, 'palavras por versículo, em média', media(M, 'pal'), media(m, 'pal'), lambda x: '%d' % x); md = lambda q: statistics.median(d['pal'] for d in q['v'].values()); ao_menos(F, 'palavras por versículo, na metade do caminho (mediana)', md(M), md(m), lambda x: '%d' % x)
    piso = min(d['pal'] for d in M['v'].values()); cur = [k for k, d in m['v'].items() if d['pal'] < piso * .95]; item(F, 'nenhum versículo com menos de %d palavras' % piso, 'sim', 'sim' if not cur else '%d: %s' % (len(cur), ', '.join(cur)), int(not cur))
    ao_menos(F, 'ideias separadas (###) por versículo', media(M, 'ideias'), media(m, 'ideias')); ao_menos(F, 'palavras do original explicadas em cor, por versículo', media(M, 'cores'), media(m, 'cores'))
    ao_menos(F, 'passagens de outros livros, por versículo', media(M, 'passagens'), media(m, 'passagens')); ao_menos(F, 'versículos comparados com duas passagens ou mais', parte(M, lambda d: d['passagens'] > 1), parte(m, lambda d: d['passagens'] > 1), pct)
    lv = lambda q: len(set().union(*(d['livros'] or set() for d in q['v'].values()))); ao_menos(F, 'livros da Bíblia citados', lv(M), lv(m), lambda x: '%d' % x, .7)
    for k, nome, _ in LENTES: ao_menos(F, 'versículos com ' + nome, parte(M, lambda d: d[k]), parte(m, lambda d: d[k]), pct, .7)
    # ---- em volta
    pi = [len(x.split('\n\n')) for x in (M['C']['intro'], C['intro'])]; wi = [len(limpo(x).split()) for x in (M['C']['intro'], C['intro'])]; item(S, 'abertura: parágrafos e palavras', '%d, %d' % (pi[0], wi[0]), '%d, %d' % (pi[1], wi[1]), int(wi[1] >= wi[0] * .7 and pi[1] >= 5))
    q = re.search(r'\*\*[^*]+\?\*\*', C['intro']); item(S, 'a pergunta-guia, em negrito, na abertura', 'sim', 'sim' if q else 'não', int(bool(q)))
    wf = [len(limpo(x).split()) for x in (M['C']['fecho'], C['fecho'])]; ao_menos(S, 'palavras do fecho', wf[0], wf[1], lambda x: '%d' % x, .7); rf = [len({y for y in ('%s:%s' % z for z in NOSSA.findall(PASSA.sub(' ', q['C']['fecho']))) if y in q['ordem']}) for q in (M, m)]; item(S, 'o fecho volta aos versículos do capítulo', rf[0], rf[1], int(rf[1] >= 3))
    ao_menos(S, 'figuras, imagens e tabelas de comparação', M['visual'], m['visual'], lambda x: '%d' % x, .5); ao_menos(S, 'achados arqueológicos ligados ao capítulo', M['achados'], m['achados'], lambda x: '%d' % x, .5)
    ao_menos(S, 'seções do dossiê', len(M['dos']), len(m['dos']), lambda x: '%d' % x, .7); ao_menos(S, 'palavras do dossiê', M['dpal'], m['dpal'], lambda x: '%d' % x, .7)
    fj = os.path.join(SITE, 'video', 'filmes.json'); tem = os.path.exists(fj) and PRE + 'c%d' % n in json.loads(rd(fj)); item(S, 'vídeo do capítulo', 'sim', 'sim' if tem else 'não', 1 if tem else None)
    cl = re.search(r'^%s%d: ' % (PRE, n), rd(os.path.join(SITE, 'src', 'atmos.js')), re.M) or C['meta'].get('clima'); item(S, 'movimento próprio na pintura de abertura', 'sim', 'sim' if cl else 'usa o geral', 1 if cl else None)
    # ---- os quizzes (ROTEIRO, parte 20): quem mede é o quiz.py
    from quiz import do_capitulo
    for nome, _, Q, R in do_capitulo(n): f = ['%s: %s' % (i, a) for i, a, o in R if not o]; item('OS QUIZZES', nome, 'sim', 'ainda não existe' if not Q else '; '.join(f) or '%d perguntas, dentro da medida' % len(Q), int(bool(Q) and not f))
    # ---- escrita: aqui o capítulo 1 é o teto
    for nome, rx, teto in VICIOS:
        a, b = (re.findall(rx, q['txt']) for q in (M, m)); lim = teto if teto is not None else max(1, round(len(a) * m['pal'] / M['pal'] * 1.25)); item(E, nome, len(a), '%d%s' % (len(b), '' if len(b) <= lim else ' (até %d): %s' % (lim, '; '.join(dict.fromkeys(str(x)[:60].replace('\n', ' ') for x in b)))), int(len(b) <= lim))
    fs = ''.join(rd(p) for p in (os.path.join(pasta(), '%02d%s.md' % (n, x)) for x in ('', '-dossie')) if os.path.exists(p)); g = sorted({'%s → %s' % (x, b) for a, b in GRAFIA.items() for x in re.findall(a, fs)}); item(E, 'nomes com a grafia de sempre', 'sim', 'sim' if not g else 'troque ' + '; '.join(g), int(not g))
    ff = [frases(q['txt']) for q in (M, m)]; mf = [sum(len(x.split()) for x in f) / len(f) for f in ff]; item(E, 'palavras por frase, em média', '%.1f' % mf[0], '%.1f' % mf[1], int(mf[1] <= mf[0] * 1.15))
    lg = [[x for x in f if len(x.split()) > 40] for f in ff]; lim = max(1, round(len(lg[0]) * m['pal'] / M['pal'] * 1.25)); item(E, 'frases com mais de 40 palavras', len(lg[0]), '%d%s' % (len(lg[1]), '' if len(lg[1]) <= lim else ' (até %d): %s' % (lim, ' / '.join(x[:70] + '…' for x in lg[1][:5]))), int(len(lg[1]) <= lim))
    pp = [[x for x in q['txt'].split('\n\n') if len(x.split()) > 110] for q in (M, m)]; lim = max(1, round(len(pp[0]) * m['pal'] / M['pal'] * 1.25)); item(E, 'parágrafos com mais de 110 palavras', len(pp[0]), '%d%s' % (len(pp[1]), '' if len(pp[1]) <= lim else ' (até %d): %s' % (lim, ' / '.join(x[:60] + '…' for x in pp[1][:6]))), int(len(pp[1]) <= lim))
    # trecho repetido de outro capítulo: doze palavras seguidas iguais
    W = lambda t: re.findall(r'\w+', re.sub(r'["“‘][^"”’\n]*["”’]', ' ', t).lower()); meu = W(m['txt']); outros = {}
    for b, o in [(b, o) for b in LIVROS for o in capitulos(b)]:
        if (b, o) != (BK, n):
            C2 = capitulo(o, None, b); w = W(limpo(C2['intro'] + '\n' + '\n'.join('\n'.join(sum(p['v'].values(), [])) for p in C2['passos']) + '\n' + C2['fecho'])); outros.update({tuple(w[i:i + 12]): '%s %d' % (LIVROS[b]['nome'], o) for i in range(len(w) - 11)})
    rep = []; i = 0
    while i < len(meu) - 11:
        o = outros.get(tuple(meu[i:i + 12]))
        if o: rep.append('"%s…" (%s)' % (' '.join(meu[i:i + 12]), o)); i += 12
        i += 1
    item(E, 'trechos iguais aos de outro capítulo', 0, len(rep) if not rep else '%d: %s' % (len(rep), '; '.join(rep[:4])), None if rep else 1); return out


def falta(m, M):
    """versículo por versículo: o que o capítulo 1 costuma ter e este não tem"""
    piso = min(d['pal'] for d in M['v'].values()); out = []
    for k, d in m['v'].items():
        f = []
        if d['pal'] < piso * .95: f.append('só %d palavras' % d['pal'])
        if not d['ponte']: f.append('sem ponte →')
        if not d['chaves'] and not d['volta']: f.append('não lembra nada já aprendido')
        if not d['passagens']: f.append('sem passagem de outro livro')
        if not d['cores']: f.append('sem palavra do original em cor')
        if not any(d[x] for x in ('vizinhos', 'achado', 'judaica', 'crista', 'costume', 'hoje')): f.append('sem história, tradição nem vida de hoje')
        if len(f) > 1 or f and f[0].startswith('só'): out.append((d['passo'], k + ('' if d['fim'] == k else '–' + d['fim']), f))
    return out


def antes(n, c='HEAD'):
    """atualizar não é encolher: compara com a versão guardada e mostra, versículo por versículo, o que saiu do texto"""
    r = subprocess.run(['git', 'show', '%s:%s/estudo/%02d.md' % (c, LV['pasta'], n)], cwd=ROOT, capture_output=True, text=True)
    if r.returncode: sys.exit('Não achei o capítulo %d em %s.' % (n, c))
    A, B = capitulo(n, r.stdout), capitulo(n); saiu = 0
    def pecas(C):
        out = collections.OrderedDict()
        for onde, t in [('abertura', C['intro'])] + [(v, '\n\n'.join(ps)) for p in C['passos'] for v, ps in p['v'].items()] + [('fecho', C['fecho'])]:
            L = limpo(t); out[onde] = (len(L.split()), {'passagem': dict.fromkeys(b.replace(' ', '') + ' ' + c + (':' + x if x else '') for b, c, x, _ in PASSA.findall(t)), 'palavra': dict.fromkeys(re.sub(r'\W+$', '', x) for x in re.findall(r'\{([^|{}#]+)\|\d+\|\d+\|', t)),
                'fonte': dict.fromkeys(' '.join(x) for x in re.findall(r'\*([^*\n]{3,40})\* (\d+[ab]?(?::\d+)?)', t)), 'nome': dict.fromkeys(re.findall(r'(?<=[a-zà-ú,;] )[A-ZÀ-Ú][a-zà-ú]{3,}', L)), 'figura': dict.fromkeys(re.findall(r'\[\[(?:fig|img):([^\]|]+)', t))})
        return out
    a, b = pecas(A), pecas(B); tudo = {k: dict.fromkeys(x for _, d in b.values() for x in d[k]) for k in ('passagem', 'palavra', 'fonte', 'nome', 'figura')}; pa, pb = (sum(w for w, _ in x.values()) for x in (a, b))
    print('%s %d, de %s para agora: %d -> %d palavras%s' % (LV['nome'].upper(), n, c, pa, pb, '   ATENÇÃO: encolheu' if pb < pa else ''))
    for onde, (w, d) in a.items():
        w2 = b[onde][0] if onde in b else 0; f = ['%s: %s' % (k, ', '.join(x for x in d[k] if x not in tudo[k])) for k in d if any(x not in tudo[k] for x in d[k])]
        if w2 < w * .9: f.append('de %d para %d palavras' % (w, w2))
        if f: saiu += 1; print('  %-9s %s' % (onde, ' | '.join(f)))
    print('Nada saiu.' if not saiu else 'Para cada linha: foi trocado por coisa melhor? Se não, devolva. O pedido é aprofundar sem perder conteúdo.')


def main():
    if len(sys.argv) > 2 and sys.argv[2] == 'antes': return antes(int(sys.argv[1]), *sys.argv[3:4])
    M = mede(1, 'gn')
    if len(sys.argv) < 2:
        print('cap  versículos  passos  com pergunta  palavras/vers.  passagens/vers.  livros  chaves  usos/vers.  pontes  achados  FALTA')
        for n in capitulos():
            m = mede(n)
            if not m['nv']: print('%-4d ainda sem comentário' % n); continue
            print('%-4d %-11d %-7d %-13d %-15d %-16.1f %-7d %-7d %-11.1f %-7s %-8d %d' % (n, m['nv'], len(m['C']['passos']), sum(p['q'].endswith('?') for p in m['C']['passos']), media(m, 'pal'), media(m, 'passagens'), len(set().union(*(d['livros'] or set() for d in m['v'].values()))), len(m['chaves']), media(m, 'chaves'), '%d%%' % (100 * parte(m, lambda d: d['ponte'])), m['achados'], sum(x[4] == 0 for x in confere(m, M))))
        return
    n = int(sys.argv[1]); m = mede(n)
    if not m['nv']: sys.exit('O capítulo %d ainda não tem comentário para medir. O próximo passo está em: python3 site/tools/roteiro.py %s%d' % (n, PRE, n))
    R = confere(m, M); g = None
    print('RÉGUA DE %s %d: %s   (%d versículos, %d passos, %d palavras; Gênesis 1, o modelo, tem %d, %d e %d)' % (LV['nome'].upper(), n, m['C']['meta']['title'], m['nv'], len(m['C']['passos']), m['pal'], M['nv'], len(M['C']['passos']), M['pal']))
    for a, i, x, y, ok in R:
        if a != g: g = a; print('\n%s%s' % (g, '  (aqui o modelo é o máximo)' if g == 'O JEITO DE ESCREVER' else ''))
        print('  %s %-62s modelo: %-8s aqui: %s' % ({1: 'ok   ', 0: 'FALTA', None: 'olhe '}[ok], i, x, y))
    L = falta(m, M); p0 = 0
    if L:
        print('\nVERSÍCULO POR VERSÍCULO, O QUE FALTA  (o modelo tem %d assim: exceção pode, regra não)' % len(falta(M, M)))
        for p, k, f in L:
            if p != p0: p0 = p; print('  passo %d: %s' % (p, m['C']['passos'][p - 1]['nome']))
            print('    %-10s %s' % (k, '; '.join(f)))
    k = sum(x[4] == 0 for x in R); print('\n%s' % ('Nada falta pela régua. Agora leia em voz alta e olhe as fotos: node site/tools/olha.js capitulo %s%d' % (PRE, n) if not k else 'FALTAM %d itens.' % k)); sys.exit(1 if k else 0)


if __name__ == '__main__': main()
