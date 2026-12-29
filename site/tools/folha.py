"""Junta várias fotos numa folha só. Uso: folha.py saida.png colunas largura arquivo..."""
import sys
from PIL import Image
o, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); r = []
for f in sys.argv[4:]:
    try: i = Image.open(f).convert('RGB'); r.append(i.resize((w, int(i.height * w / i.width))))
    except Exception as e: print(f, e)
L = [r[k:k + c] for k in range(0, len(r), c)]; h = [max(i.height for i in l) for l in L]; s = Image.new('RGB', (w * c, sum(h)), '#333')
y = 0
for l, a in zip(L, h):
    for k, i in enumerate(l): s.paste(i, (k * w, y))
    y += a
s.save(o)
