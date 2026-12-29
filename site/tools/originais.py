"""Escreve site/dados/passagens.json: o texto original, em hebraico ou grego, de cada versículo explicado em genesis/estudo/passagens/.
Uso: python3 site/tools/originais.py      (do Apocalipse: originais.py ap; precisa da bancada: python3 site/tools/prepara.py)

A numeração é a das nossas Bíblias. Os livros que só existem em grego, ou fora da Bíblia hebraica, vêm de originais.txt, na pasta do livro."""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, EST, LV, NT, bancada, dado, hebr, rd
bancada()

at = json.loads(rd(os.path.join(BIB, 'conc.json')))['txt']; gr = {}
for l in open(os.path.join(BIB, 'nt.csv'), encoding='utf-8-sig'):
    f = l.split('\t'); a = f[0].split(' ')
    if len(a) > 1 and a[0] in NT: gr.setdefault(NT[a[0]] + ' ' + a[1], []).append(f[1].strip())
fora = dict(l.split(' | ', 1) for l in rd(os.path.join(EST, 'originais.txt')).split('\n') if ' | ' in l and l[0] != '#')
usadas = [l[2:].split(' | ')[0] for p in sorted(glob.glob(os.path.join(EST, 'passagens', '*.txt'))) for l in rd(p).split('\n') if l.startswith('> ')]
O, sem = {}, []
for k in usadas:
    if k in gr: O[k] = ' '.join(gr[k])
    elif hebr(k) in at: O[k] = re.sub('[/\u0591-\u05af\u05bd]', '', at[hebr(k)])
    elif k in fora: O[k] = fora[k]
    elif ':' in k: sem.append(k)
json.dump(O, open(dado('passagens'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(O), 'passagens com o texto original')
if sem: sys.exit('SEM ORIGINAL (referência errada, ou falta a linha em ' + LV['pasta'] + '/estudo/originais.txt): ' + ', '.join(sem))
