"""Ficha de pesquisa de um capítulo em grego. Quem a chama é ficha.py (python3 site/tools/ficha.py ap1).

Para cada palavra: onde mais ela aparece no Novo Testamento, quantas vezes e em que livros da Septuaginta (pelo começo da palavra), e a raiz hebraica que costuma estar por trás dela.
Para cada versículo: os do Novo Testamento e os do Antigo em grego que mais se parecem com ele. É assim que aparecem as citações que o autor não anuncia."""
import collections, glob, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, EST, LV, PRE, TRAB, achados, capitulo, capitulos, grava, rd
from busca import conta, grego, setenta
from grego import nua, translit
import hebraico

MUITO = 900   # raiz com mais ocorrências que isto é partícula: não serve para comparar


def tronco(w):
    """o começo da palavra, sem acentos: basta para juntar as formas de um nome; verbo com aumento escapa"""
    x = nua(w); return x[:6] if len(x) > 7 else x[:5] if len(x) > 5 else x[:4]


def ficha(N):
    feito = N in capitulos(); C = capitulo(N) if feito else None; G = grego(); S = setenta(); LX = os.path.join(EST, 'lexico.txt')
    LEX = {l.split('|')[0]: l.split('|')[1] for l in rd(LX).split('\n') if re.match(r'\d+\|', l)} if os.path.exists(LX) else {}
    NOTAS = {l[2:].split(' | ')[0] for p in glob.glob(os.path.join(EST, 'passagens', '*.txt')) for l in rd(p).split('\n') if l.startswith('> ')}
    onde, lema = collections.defaultdict(list), {}
    for r, W in G.items():
        for w, ks, l in W:
            onde[ks[0]].append(r); lema[ks[0]] = re.sub(r' *\([IV]+\)', '', l)
    # Septuaginta: tronco -> versículos; e, do hebraico do mesmo versículo, as raízes que andam junto com ele
    st = collections.defaultdict(set)
    for r, t in S.items():
        for w in t.split():
            if len(nua(w)) > 2: st[tronco(w)].add(r)
    H = json.load(open(os.path.join(BIB, 'conc.json'), encoding='utf-8'))['heb']; ver = collections.defaultdict(set); fre = {}
    for k, d in H.items():
        fre[k] = sum(len(set(v)) for v in d.values())
        for b, v in d.items():
            for x in v: ver['%s %s' % (b, x)].add(k)
    STR = json.loads(rd(os.path.join(BIB, 'strong.json')))

    def porTras(t):
        """as raízes hebraicas mais ligadas a este tronco"""
        V = [r for r in st[t] if r in ver]; n = collections.Counter(k for r in V for k in ver[r]); m = len(V)
        if m < 3: return ''
        p = sorted(((c / m - fre[k] / 23213) * math.log(1 + c) * math.log(23213 / fre[k]), k, c) for k, c in n.items() if fre[k] < 6000 and c > 1)[::-1][:4]
        return ', '.join('%s %s (%d de %d)' % (k, re.sub('[\u0591-\u05af]', '', STR.get(k, ['?'])[0]), c, m) for _, k, c in p)

    meus = [r for r in G if r.startswith('%s %d:' % (LV['sigla'], N))]; trad = {v: t for p in C['passos'] for v, t in p['trad']} if feito else {}; passo = {v: i + 1 for i, p in enumerate(C['passos']) for v, _ in p['trad']} if feito else {}
    out = ['FICHA DE %s %d: %s, %d versículos' % (LV['nome'].upper(), N, (C['meta'].get('title') or 'sem título') if feito else 'capítulo ainda não escrito', len(meus)), '', '== PALAVRAS QUE VOLTAM NO CAPÍTULO (as candidatas a chave)']
    rep = collections.OrderedDict()
    for r in meus:
        for w, ks, l in G[r]: rep.setdefault(ks[0], []).append(r.split(' ')[1])
    for k, L in sorted(rep.items(), key=lambda x: -len(set(x[1])) * min(6, math.log(7957 / len(set(onde[x[0]]))))):
        if len(set(L)) > 1 and len(onde[k]) < MUITO: out.append('  %-6s %s %s "%s": %s' % (k, lema[k], translit(lema[k]), LEX.get(k, '?'), ', '.join(dict.fromkeys(L))))
    out += ['', '== PALAVRAS QUE SÓ O APOCALIPSE USA NO NOVO TESTAMENTO', '  ' + ', '.join('%s (%s)' % (lema[k], '; '.join(dict.fromkeys(onde[k]))) for k in rep if all(x.startswith('Ap ') for x in onde[k])), '', '== ACHADOS JÁ LIGADOS: ' + (', '.join(v for v in achados() if v.startswith('%d:' % N)) or 'nenhum'), '']
    for r in meus:
        v = r.split(' ')[1]; W = G[r]; out += ['', '=' * 12 + ' %s%s' % (v, '  (passo %d)' % passo[v] if v in passo else ''), 'grego     ' + ' '.join(w[0] for w in W), 'leitura   ' + ' '.join(translit(w[0]) for w in W)]
        if v in trad: out.append('tradução  ' + trad[v])
        for k in dict.fromkeys(w[1][0] for w in W):
            if len(onde[k]) >= MUITO: continue
            L = [x for x in onde[k] if x != r]; t = tronco(lema[k]); s = sorted(st[t], key=lambda x: list(S).index(x)) if len(st[t]) < 26 else None
            out.append('  %-6s %s %s "%s": %d vez%s no NT. %s' % (k, lema[k], translit(lema[k]), LEX.get(k, 'ainda fora do léxico'), len(onde[k]), 'es' if len(onde[k]) > 1 else '', 'Só aqui.' if not L else ', '.join(x + ('*' if x in NOTAS else '') for x in L) if len(L) <= 45 else 'Por livro: ' + conta(L)))
            out.append('         Septuaginta %s…: %d versículos. %s%s' % (t, len(st[t]), ', '.join(s) if s else conta(list(st[t])), '   | hebraico: ' + porTras(t) if porTras(t) else ''))
        P = collections.Counter()
        for k in dict.fromkeys(w[1][0] for w in W):
            if len(set(onde[k])) < 700:
                for x in set(onde[k]): P[x] += math.log(7957 / len(set(onde[k])))
        out.append('  PARECIDOS NO NOVO TESTAMENTO: ' + '; '.join('%s (%s)' % (x, ', '.join(lema[k] for k in dict.fromkeys(w[1][0] for w in W) if x in onde[k] and len(set(onde[k])) < 700)) for x, _ in P.most_common(16) if not x.startswith('%s %d:' % (LV['sigla'], N)))[:900])
        P = collections.Counter(); ts = list(dict.fromkeys(tronco(w[0]) for w in W if len(nua(w[0])) > 3))
        for t in ts:
            if 0 < len(st[t]) < 2500:
                for x in st[t]: P[x] += math.log(30533 / len(st[t]))
        out.append('  PARECIDOS NO ANTIGO, EM GREGO: ' + '; '.join('%s (%s)' % (x, ', '.join(t for t in ts if x in st[t] and len(st[t]) < 2500)) for x, _ in P.most_common(16))[:1100])
    out += ['', '* = a passagem já tem nota. O "hebraico por trás" sai de uma conta: raízes que mais andam nos mesmos versículos. Confira em busca.py antes de afirmar.']
    p = os.path.join(TRAB, 'fichas', '%s%02d.txt' % (PRE, N)); grava(p, '\n'.join(out) + '\n'); print(p, '|', len(meus), 'versículos |', len(rep), 'raízes')
