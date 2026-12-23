"""Confere o léxico da Bíblia inteira: cada versículo citado precisa conter mesmo a palavra no original.
Uso: confere.py <pasta com conc.json>"""
import sys, re, json, glob, os
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = json.load(open(os.path.join(sys.argv[1], 'conc.json')))
ordem = {}; seq = []
for r in C['txt']: ordem[r] = len(seq); seq.append(r)
# início de capítulo em que a numeração hebraica difere da brasileira: (livro, cap br) -> (cap heb, deslocamento)
DESV = {('Jr', 9): (9, -1), ('Ne', 10): (10, 1), ('1Rs', 5): (5, 14), ('Ml', 4): (3, 18), ('Jl', 3): (4, 0), ('Os', 14): (14, 1), ('Zc', 2): (2, 4), ('Jó', 41): (41, -8), ('Ne', 4): (4, 6), ('1Rs', 4): (4, 0), ('Ec', 5): (5, -1), ('Is', 64): (64, -1), ('Ct', 7): (7, 1), ('Dn', 4): (4, -3), ('Dn', 6): (6, 1), ('Nm', 17): (17, 15), ('1Cr', 6): (6, -15), ('Na', 2): (2, 1), ('Mq', 5): (5, -1), ('Is', 9): (9, -1), ('Os', 2): (2, 2), ('Dt', 29): (29, -1), ('Os', 12): (12, 1), ('Lv', 6): (6, -7), ('Jn', 2): (2, 1), ('2Sm', 19): (19, 1), ('Dt', 13): (13, 1), ('Dt', 23): (23, 1), ('Gn', 32): (32, 1), ('Êx', 22): (22, -1), ('1Sm', 24): (24, 1), ('2Rs', 12): (12, 1), ('Nm', 30): (30, 1)}
MOVE = {('2Sm', 18): (33, 19, -32), ('Jl', 2): (28, 3, -27), ('Nm', 16): (36, 17, -35), ('1Rs', 4): (21, 5, -20), ('Ez', 20): (45, 21, -44), ('Jó', 41): (1, 40, 24)}
def hebr(b, c, v):
    if b == 'Ne' and c == 4: return (3, v + 32) if v < 7 else (4, v - 6)
    if b == 'Êx' and c == 8: return (7, v + 25) if v < 5 else (8, v - 4)
    if b == 'Jn' and c == 1 and v == 17: return 2, 1
    if b == 'Ml' and c == 4: return 3, v + 18
    if (b, c) in MOVE and v >= MOVE[b, c][0] and (b, c) != ('Jó', 41): return MOVE[b, c][1], v + MOVE[b, c][2]
    if (b, c) in DESV: k = DESV[b, c]; return k[0], v + k[1]
    return c, v
def tem(k, b, c, v, L):
    d = C[L].get(k, {}).get(b, [])
    if L == 'gr': return '%d:%d' % (c, v) in d
    hc, hv = hebr(b, c, v); ops = ['%d:%d' % (hc, hv)] + (['%d:%d' % (c, v + 1), '%d:%d' % (c, v + 2)] if b == 'Sl' else [])
    return any(o in d for o in ops)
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
lx = [l.split('|')[0] for l in open(os.path.join(S, '../genesis/estudo/lexico.txt')) if l[0].isdigit()]; f = [x for x in lx if x not in vis]; print('faltam', len(f))
