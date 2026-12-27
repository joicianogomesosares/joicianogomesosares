"""Gera src/tex.js: texturas das cenas embutidas em data: (guardião recortado, guardião inteiro, tabuinha)."""
import base64, io, os
from PIL import Image, ImageDraw, ImageFilter
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = [(38,278),(116,262),(120,190),(155,95),(200,42),(250,24),(312,36),(368,95),(402,160),(426,212),(720,315),(1035,408),(1043,460),(1032,1482),(1062,1490),(1062,1558),(302,1820),(60,1758),(60,1662),(98,1640),(180,1562),(66,1545),(50,900)]
def uri(im, f, **k):
    b = io.BytesIO(); im.save(b, f, **k); return 'data:image/%s;base64,%s' % (f.lower(), base64.b64encode(b.getvalue()).decode())
g = Image.open(S + '/img/c10_main.jpg').convert('RGB')
m = Image.new('L', g.size, 0); ImageDraw.Draw(m).polygon(P, fill=255); m = m.filter(ImageFilter.GaussianBlur(1.2))
c = g.copy(); c.putalpha(m); c = c.resize((640, round(640 * g.height / g.width)), Image.LANCZOS)
t = Image.open(S + '/img/x_gilg.jpg').convert('RGB'); G = g.copy(); G.thumbnail((900, 1600)); t.thumbnail((900, 1100))
o = {'nimrud': uri(c, 'WEBP', quality=78), 'guardiao': uri(G, 'WEBP', quality=80), 'gilg': uri(t, 'WEBP', quality=84)}
open(S + '/src/tex.js', 'w').write('window.TEX=Object.assign(window.TEX||{},{' + ','.join("%s:'%s'" % x for x in o.items()) + '});')
print({k: len(v) // 1024 for k, v in o.items()})
