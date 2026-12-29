#!/usr/bin/env python3
"""Referências sem sigla que o site vai ler como sendo de outro livro.

No estudo, "2:13" sozinho é do livro que se está lendo. Mas, na mesma frase, depois de uma referência com sigla ("Dn 7:9 e 7:13"),
o número sozinho herda o livro da anterior: 7:13 vira Daniel. Quase sempre é o que se quer. Esta lista mostra todos os casos, para conferir.
Uso: python3 site/tools/herda.py      (do Apocalipse: herda.py ap)
Se um deles for do próprio livro, escreva a sigla: "Dn 7:9 e Ap 1:14"."""
import glob, os, re

import build as B
from comum import EST, LV, rd

n = 0
for p in sorted(glob.glob(os.path.join(EST, '**', '*.txt'), recursive=True) + glob.glob(os.path.join(EST, '*.md'))):
    for i, l in enumerate(rd(p).split('\n'), 1):
        cur, fim, t = None, 0, B.OBRAS.sub(lambda m: '~' * len(m.group(0)), l)
        for m in B.REF.finditer(t):
            tag = re.sub(r'^([1-3])(?=\S)', r'\1 ', m.group('b') or '').split()
            if re.search(r'[).|]', t[fim:m.start()]): cur = None
            fim = m.end()
            if tag and tag[-1] in B.BOOKS: cur = ''.join(tag); continue
            if cur and cur != LV['sigla']: n += 1; print('%s:%d  [%s] …%s' % (os.path.relpath(p, EST), i, cur, t[max(0, m.start() - 70):m.end() + 12]))
print(n, 'referências herdam o livro da anterior. Leia uma por uma.')
