"""Ficha de pesquisa de um capítulo: o ponto de partida antes de escrever. Serve para capítulo pronto (atualização) e para capítulo que ainda não existe.
Uso: python3 site/tools/ficha.py 2      ->  trabalho/fichas/02.txt      (precisa da bancada: python3 site/tools/prepara.py; o Apocalipse, ap1, é com ficha_grega.py)

Traz: as chaves que o leitor já aprendeu antes; as palavras que voltam dentro do capítulo (é delas que nasce a trilha); e, versículo por versículo,
o hebraico, a leitura, cada palavra com todos os lugares da Bíblia em que aparece, e os versículos da Bíblia que mais se parecem com ele."""
import collections, glob, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, EST, LV, TRAB, achados, capitulo, capitulos, grava, rd
if LV['lingua'] == 'el' and len(sys.argv) > 1:
    from ficha_grega import ficha
    ficha(int(sys.argv[1])); sys.exit(0)
from busca import T, conta, limpa, pt
from hebraico import translit

if len(sys.argv) < 2: sys.exit(__doc__)
N = int(sys.argv[1]); feito = N in capitulos(); C = capitulo(N) if feito else None
ST = json.loads(rd(os.path.join(BIB, 'strong.json')))
LEX = {l.split('|')[0]: l.split('|')[1] for l in rd(os.path.join(EST, 'lexico.txt')).split('\n') if re.match(r'\d+\|', l)}
NOTAS = {l[2:].split(' | ')[0] for p in glob.glob(os.path.join(EST, 'passagens', '*.txt')) for l in rd(p).split('\n') if l.startswith('> ')}
raizes = lambda w: re.findall(r'\d+', w[0])

# em quantos e em quais versículos cada raiz aparece; ficam de fora só as partículas muito comuns ("e", "que", "não", "sobre"…)
onde = collections.defaultdict(list)
for o, W in T.items():
    for k in dict.fromkeys(k for w in W for k in raizes(w)): onde[k].append(o)
conteudo = lambda w: re.search(r'(^[HA]|/)[VNAD]', w[1]) or any(len(onde[k]) < 500 for k in raizes(w))
idf = {k: math.log(len(T) / len(v)) for k, v in onde.items()}
sentido = lambda k: LEX.get(k) or '(ainda fora do léxico) ' + re.sub(r'\s+', ' ', ST.get(k, ['', '', '?'])[2])[:90]
forma = lambda k: '%s %s' % (ST.get(k, ['?'])[0], translit(ST.get(k, ['?'])[0] or '', k))

meus = {}   # '2:4' -> palavras do hebraico, na numeração das nossas Bíblias
for o, W in T.items():
    if o.startswith('Gen.'):
        r = pt(o)[3:]
        if feito: ok = any(r == v for p in C['passos'] for v, _ in p['trad'])
        else: ok = r.split(':')[0] == str(N)
        if ok: meus[r] = (o, W)
ordem = sorted(meus, key=lambda r: tuple(map(int, r.split(':')))); aqui = {meus[r][0] for r in ordem}
trad = {v: t for p in C['passos'] for v, t in p['trad']} if feito else {}
passo = {v: i + 1 for i, p in enumerate(C['passos']) for v, _ in p['trad']} if feito else {}
out = ['FICHA DE GÊNESIS %d: %s, %d versículos' % (N, C['meta']['title'] if feito else 'capítulo ainda não escrito', len(ordem)), '']

# ---- o que o leitor já traz
ch = [(n, m.group(1), m.group(2), m.group(3), m.group(4)) for n in capitulos() if n < N for m in re.finditer(r'^=> (\S+) (\d+:\d+) \| ([^|]+) \| ([^|\n]+)', capitulo(n)['tudo'], re.M)]
out += ['== CHAVES QUE O LEITOR JÁ APRENDEU (use com {#%d.nome|texto})' % (ch[-1][0] if ch else 1)] + ['  {#%d.%s|…}  %s (%s): %s' % (n, k, nome.strip(), v, x.strip()) for n, k, v, nome, x in ch] + ['']

# ---- o que volta dentro do capítulo
rep = collections.OrderedDict()
for r in ordem:
    for w in meus[r][1]:
        if conteudo(w):
            for k in raizes(w): rep.setdefault(k, []).append(r)
out += ['== PALAVRAS QUE VOLTAM NO CAPÍTULO (as candidatas a chave: aprendidas num versículo, abrem outro)']
for k, L in sorted(rep.items(), key=lambda x: -len(set(x[1])) * min(6, idf[x[0]])):
    if len(set(L)) > 1 and idf[k] > 2.2: out.append('  %-6s %s "%s": %s%s' % (k, forma(k), sentido(k), ', '.join(dict.fromkeys(L)), '   [passos %s]' % ', '.join(str(x) for x in dict.fromkeys(passo[r] for r in L)) if passo else ''))
out += ['']
ac = [v for v in achados() if v in meus]
out += ['== ACHADOS ARQUEOLÓGICOS JÁ LIGADOS A ESTE CAPÍTULO: ' + (', '.join(ac) or 'nenhum'), '']

# ---- versículo por versículo
for r in ordem:
    o, W = meus[r]; out += ['', '=' * 12 + ' %s%s' % (r, '  (passo %d)' % passo[r] if r in passo else ''), 'hebraico  ' + ' '.join(limpa(w[2]) for w in W), 'leitura   ' + ' '.join(translit(w[2], w[0]) for w in W)]
    if r in trad: out.append('tradução  ' + trad[r])
    ks = list(dict.fromkeys(k for w in W if conteudo(w) for k in raizes(w)))
    for k in ks:
        L = [x for x in onde[k] if x not in aqui]; n = sum(1 for x in onde[k] for w in T[x] if k in raizes(w)); R = [pt(x) for x in L]
        out.append('  %-6s %s "%s": %d vez%s na Bíblia. %s' % (k, forma(k), sentido(k), n, 'es' if n > 1 else '', 'Só neste capítulo.' if not R else ', '.join(x + ('*' if x in NOTAS else '') for x in R) if len(R) <= 45 else 'Versículos por livro: ' + conta(R) if len(R) <= 700 else 'Muito comum: compare pela frase, não pela palavra.'))
    # os versículos da Bíblia que mais se parecem: soma do peso das raízes em comum (palavra rara pesa mais)
    P = collections.Counter()
    for k in ks:
        if len(onde[k]) < 1500:
            for x in onde[k]:
                if x not in aqui: P[x] += idf[k]
    par = []
    for x, s in P.most_common(14):
        com = [k for k in ks if x in onde[k]]
        if len(com) > 1 or idf[com[0]] > 6.5: par.append('%s%s (%s)' % (pt(x), '*' if pt(x) in NOTAS else '', ', '.join(translit(ST.get(k, ['?'])[0] or '') for k in com)))
    if par: out.append('  PARECIDOS: ' + '; '.join(par[:10]))
out += ['', '* = a passagem já tem nota em genesis/estudo/passagens/. As contas vêm do número de Strong: antes de escrever "tantas vezes", olhe a lista com busca.py, porque palavras diferentes às vezes têm o mesmo número.']
p = os.path.join(TRAB, 'fichas', '%02d.txt' % N); grava(p, '\n'.join(out) + '\n'); print(p, '|', len(ordem), 'versículos |', len(rep), 'raízes |', len(ch), 'chaves de capítulos anteriores')
