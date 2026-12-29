"""Confere o léxico da Bíblia inteira: cada versículo citado em genesis/estudo/biblia/ precisa conter mesmo a palavra no original.
Uso: python3 site/tools/confere.py      (do Apocalipse: confere.py ap; precisa da bancada: python3 site/tools/prepara.py)

Nos versículos da outra língua, precisa conter uma das raízes correspondentes, escritas depois da barra: "@7225 | 746" no Gênesis, "@602 | 1540" no Apocalipse.
No Apocalipse, a comparação com o Antigo Testamento pode também vir da Septuaginta: escreva o começo da palavra grega depois de um ~, "@3087 | 4501 ~ λυχνι"."""
import sys, re, json, glob, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, EST, LV, bancada, hebr
from grego import nua
bancada(); C = json.load(open(os.path.join(BIB, 'conc.json'), encoding='utf-8')); MEU, OUTRO = ('heb', 'gr') if LV['lingua'] == 'he' else ('gr', 'heb')
SET = json.load(open(os.path.join(BIB, 'setenta.json'), encoding='utf-8')) if MEU == 'gr' else {}
NT = {b for d in C['gr'].values() for b in d}


def tem(k, b, c, v, L):
    d = C[L].get(k, {}).get(b, []); r = '%s %d:%d' % (b, c, v); return (r if L == 'gr' else hebr(r)).split(' ')[1] in d


def setenta(rad, b, c, v):
    """a palavra está no versículo da Septuaginta? A numeração pode diferir em um ou dois versículos"""
    return any(nua(w).startswith(rad) for x in (v, v - 1, v + 1, v + 2, v - 2) for q in (b, b + 'T') for w in SET.get('%s %d:%d' % (q, c, x), '').split())


bad = n = 0; vis = {}
for f in sorted(glob.glob(os.path.join(EST, 'biblia', '*.txt'))):
    k = None
    for i, l in enumerate(open(f, encoding='utf-8'), 1):
        l = l.strip()
        if l.startswith('@'):
            p = l[1:].split('|', 1); k = p[0].strip(); y = p[1].partition('~') if len(p) > 1 else ('', '', ''); g = re.findall(r'\d+', y[0]); rad = [nua(x) for x in y[2].split()]
            if k in vis: print(f[-5:], i, 'REPETIDA', k); bad += 1
            vis[k] = 1
            if k not in C[MEU]: print(f[-5:], i, 'não existe', k); bad += 1
            for x in g:
                if x not in C[OUTRO]: print(f[-5:], i, 'correspondente que não existe', x); bad += 1
        elif l.startswith('>'):
            p = [x.strip() for x in l[1:].split('|')]
            if len(p) != 3: print(f[-5:], i, 'FORMATO', l[:60]); bad += 1; continue
            m = re.match(r'(\d?[^\s\d]+) (\d+):(\d+)$', p[0]); b, c, v = m[1], int(m[2]), int(m[3]); n += 1; q = 'gr' if b in NT else 'heb'
            ok = tem(k, b, c, v, q) if q == MEU else any(tem(x, b, c, v, q) for x in g) or any(setenta(x, b, c, v) for x in rad)
            if not ok:
                bad += 1; al = C[q]; ks = [k] if q == MEU else g; perto = [x for z in ks for x in al.get(z, {}).get(b, []) if x.split(':')[0] in (str(c), str(c + 1), str(c - 1))][:9]
                print(f[-5:], i, k, p[0], 'NÃO TEM. perto:', perto, '|', p[1][:46])
print(n, 'comparações;', len(vis), 'palavras;', bad, 'problemas')
lx = [l.split('|')[0] for l in open(os.path.join(EST, 'lexico.txt'), encoding='utf-8') if l[0].isdigit()]; f = [x for x in lx if x not in vis]; print('palavras do léxico sem estudo na Bíblia inteira:', len(f), *f[:20])
sys.exit(1 if bad or f else 0)
