"""Confere o léxico da Bíblia inteira: cada versículo citado em genesis/estudo/biblia/ precisa conter mesmo a palavra no original.
Uso: python3 site/tools/confere.py      (precisa da bancada: python3 site/tools/prepara.py)"""
import sys, re, json, glob, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, bancada, hebr
if len(sys.argv) < 2: bancada()
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = json.load(open(os.path.join(sys.argv[1] if len(sys.argv) > 1 else BIB, 'conc.json')))
def tem(k, b, c, v, L):
    d = C[L].get(k, {}).get(b, []); r = '%s %d:%d' % (b, c, v)
    return (r if L == 'gr' else hebr(r)).split(' ')[1] in d
NT = {b for d in C['gr'].values() for b in d}; bad = n = 0; vis = {}
for f in sorted(glob.glob(os.path.join(S, '../genesis/estudo/biblia/*.txt'))):
    k = None
    for i, l in enumerate(open(f), 1):
        l = l.strip()
        if l.startswith('@'):
            p = l[1:].split('|'); k = p[0].strip(); g = re.findall(r'\d+', p[1]) if len(p) > 1 else []
            if k in vis: print(f[-5:], i, 'REPETIDA', k); bad += 1
            vis[k] = 1
            if k not in C['heb']: print(f[-5:], i, 'não existe', k)
        elif l.startswith('>'):
            p = [x.strip() for x in l[1:].split('|')]
            if len(p) != 3: print(f[-5:], i, 'FORMATO', l[:60]); bad += 1; continue
            m = re.match(r'(\d?[^\s\d]+) (\d+):(\d+)$', p[0]); b, c, v = m[1], int(m[2]), int(m[3]); n += 1; NTb = b in NT
            ok = any(tem(x, b, c, v, 'gr') for x in g) if NTb else tem(k, b, c, v, 'heb')
            if not ok:
                bad += 1; al = C['gr' if NTb else 'heb']; ks = g if NTb else [k]; perto = [x for q in ks for x in al.get(q, {}).get(b, []) if x.split(':')[0] in (str(c), str(c + 1), str(c - 1))][:9]
                print(f[-5:], i, k, p[0], 'NÃO TEM. perto:', perto, '|', p[1][:46])
print(n, 'comparações;', len(vis), 'palavras;', bad, 'problemas')
lx = [l.split('|')[0] for l in open(os.path.join(S, '../genesis/estudo/lexico.txt')) if l[0].isdigit()]; f = [x for x in lx if x not in vis]; print('palavras do léxico sem estudo na Bíblia inteira:', len(f), *f[:20])
sys.exit(1 if bad or f else 0)
