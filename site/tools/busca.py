"""Procura no original: onde mais a palavra aparece, o que diz o versículo em hebraico ou grego, quais versículos juntam duas palavras.
Uso (vários pedidos de uma vez; a numeração é a das nossas Bíblias; precisa da bancada: python3 site/tools/prepara.py)
  busca.py 7225             a raiz de Strong 7225, com um pedaço da frase em volta
  busca.py 1254:^HVq        a mesma raiz, só com essa gramática (expressão regular sobre o código do texto; HVq = verbo no Qal)
  busca.py r:7225           só as referências, ou a conta por livro quando passam de 75
  busca.py e:7225+1254      versículos em que as raízes aparecem juntas
  busca.py "v:Sl 51:10"     o versículo no original, com a leitura e o número de cada raiz (vale também para o Novo Testamento)
  busca.py g:3056           uma raiz grega no Novo Testamento (gr:3056 dá só as referências ou a conta por livro)
  busca.py s:λυχνι          palavras da Septuaginta por um pedaço, sem acentos (expressão regular; ^ e $ valem para a palavra)
  busca.py "vs:Dn 7:13"     o versículo na Septuaginta; de Daniel vêm as duas traduções antigas
  busca.py p:sopro          acha o número da raiz pelo sentido em português, entre as que o léxico já tem"""
import json, os, pickle, re, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import AT, BIB, EST, NT, OSIS, bancada, bras, hebr, rd
from hebraico import translit
from grego import nua

DIC = dict(zip(OSIS, AT)); VOL = dict(zip(AT, OSIS))
bancada()
T = pickle.load(open(os.path.join(BIB, 't.pkl'), 'rb'))
limpa = lambda w: re.sub('[\u0591-\u05af\u05bd]', '', w)


def pt(o):
    """'Gen.32.1' -> 'Gn 31:55'"""
    b, c, v = o.split('.'); return bras('%s %s:%s' % (DIC[b], c, v))


def osis(r):
    b, cv = hebr(r).rsplit(' ', 1); return VOL[b] + '.' + cv.replace(':', '.') if b in VOL else None


def tem(w, k): return re.search(r'(^|/)' + k + r'( [a-z])?(/|$)', w[0])


def onde(k, gram=''):
    """todas as ocorrências: (versículo, posição)"""
    return [(o, i) for o, W in T.items() for i, w in enumerate(W) if tem(w, k) and re.search(gram, w[1])]


def conta(refs):
    n = Counter(r.split(' ')[0] for r in refs); return ', '.join('%s %d' % x for x in n.items())


_gr = {}
def grego():
    if not _gr:
        for l in open(os.path.join(BIB, 'nt.csv'), encoding='utf-8-sig'):
            f = l.rstrip('\n').split('\t'); a = f[0].split(' ')
            if len(a) > 1 and a[0] in NT and len(f) > 5: _gr.setdefault(NT[a[0]] + ' ' + a[1], []).append((f[1].strip(), re.findall(r'\d+', f[4]), f[5]))
    return _gr


_se = {}
def setenta():
    if not _se: _se.update(json.load(open(os.path.join(BIB, 'setenta.json'), encoding='utf-8')))
    return _se


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    for a in sys.argv[1:]:
        if a[:2] == 'v:':
            r = a[2:].strip(); r = pt(r) if re.match(r'^\w+\.\d+\.\d+$', r) else r; o = osis(r)
            if o in T: print('##', r, ' '.join(limpa(w[2]) for w in T[o]), '\n     ', ' | '.join('%s %s' % (translit(w[2], w[0]), '+'.join(re.findall(r'\d+', w[0])) or '-') for w in T[o]))
            elif r in grego(): print('##', r, ' '.join(w[0] for w in grego()[r]), '\n     ', ' | '.join('%s %s' % (w[2], '+'.join(w[1])) for w in grego()[r]))
            else: print('##', r, 'NÃO ACHEI')
        elif a[:2] == 'e:':
            ks = a[2:].split('+'); L = [pt(o) for o, W in T.items() if all(any(tem(w, k) for w in W) for k in ks)]; print('##', a, len(L), 'versículos:', ' '.join(x.replace(' ', '.') for x in L[:120]).replace('.', ' ') if len(L) < 121 else conta(L))
        elif a[:3] == 'vs:':
            r = a[3:].strip(); L = [k for k in setenta() if k.split(' (')[0] in (r, r.replace('Dn ', 'DnT '))]; print('\n'.join('## Septuaginta %s: %s' % (k, setenta()[k]) for k in L) or '## Septuaginta %s: não achei' % r)
        elif a[:2] == 's:':
            x = re.compile(a[2:]); L = [(r, i, W) for r, t in setenta().items() for W in [t.split()] for i, w in enumerate(W) if x.search(nua(w))]
            print('##', a, len(L), 'ocorrências na Septuaginta:', ' | '.join(r + ' ' + ' '.join(W[max(0, i - 2):i + 4]) for r, i, W in L[:60]) if len(L) < 61 else conta([r for r, _, _ in L]))
        elif a[:3] == 'gr:':
            L = [r for r, W in grego().items() for w in W if a[3:] in w[1]]; print('##', a, len(L), 'ocorrências:', ', '.join(L) if len(L) < 76 else conta(L))
        elif a[:2] == 'g:':
            L = [(r, i) for r, W in grego().items() for i, w in enumerate(W) if a[2:] in w[1]]; print('##', a, len(L), 'ocorrências:', ' | '.join(r + ' ' + ' '.join(x[0] for x in grego()[r][max(0, i - 2):i + 4]) for r, i in L[:60]) if len(L) < 61 else conta([r for r, _ in L]))
        elif a[:2] == 'p:':
            for l in rd(os.path.join(EST, 'lexico.txt')).split('\n'):
                if re.search(a[2:], l, re.I) and l[:1].isdigit(): print('  ', l[:140])
        else:
            so = a[:2] == 'r:'; k, _, m = (a[2:] if so else a).partition(':'); L = onde(k, m); R = [pt(o) for o, _ in L]
            if so: print('##', a, len(L), 'ocorrências:', ', '.join(R) if len(L) < 76 else conta(R)); continue
            print('##', a, len(L), 'ocorrências', '(mostro 70)' if len(L) > 70 else ''); print('   ' + ' | '.join(pt(o) + ' ' + ' '.join(limpa(x[2]) for x in T[o][max(0, i - 1):i + 3]) for o, i in L[:70]))


if __name__ == '__main__': main()
