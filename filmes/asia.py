"""O relevo de verdade da província da Ásia, para o último plano do filme do Apocalipse.
Uso: python asia.py asia.tif <materiais>     (o asia.tif é o mesmo do site: veja como baixar em site/tools/make_relevo.py)
Grava <materiais>/asia.bin: largura e altura (dois inteiros de 32 bits) e as alturas em metros (inteiros de 16 bits), de norte para sul."""
import sys
import numpy as np
from PIL import Image
if len(sys.argv) < 3: sys.exit(__doc__)
h = Image.open(sys.argv[1]); L, A = 736, 528; h = np.array(h.resize((L, A), Image.BOX), dtype=np.float32); h = np.clip(np.round(h), -400, 4000).astype('<i2')
with open(sys.argv[2] + '/asia.bin', 'wb') as f: np.array([L, A], '<u4').tofile(f); h.tofile(f)
print(L, 'x', A, 'de', h.min(), 'a', h.max(), 'metros')
