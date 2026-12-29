"""Gera site/src/tex_ap.js: o relevo da província da Ásia, para o mapa em 3D das sete cidades (Apocalipse 1:11) e para o filme.

As alturas são do mosaico global da NOAA, a agência americana dos oceanos (ETOPO 2022, 15 segundos de arco, domínio público). Para baixar:
  curl -o asia.tif "https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer/exportImage?bbox=25.4,36.7,30.0,40.0&bboxSR=4326&imageSR=4326&size=1104,792&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image"
Uso: python3 site/tools/make_relevo.py asia.tif [conferir.png]
A luz já vem pintada na imagem; os rios saem do próprio relevo (para onde a água escorre). A costa é a de hoje."""
import base64, heapq, io, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
if len(sys.argv) < 2: sys.exit(__doc__)
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BB = (25.4, 36.7, 30.0, 40.0); GW, GH = 139, 100   # malha das alturas, uma casa a cada 8 pontos da imagem
h = np.array(Image.open(sys.argv[1]), dtype=np.float32); H, W = h.shape; terra = h > 0
km = math.cos(math.radians((BB[1] + BB[3]) / 2)); mx, my = 111320 * km * (BB[2] - BB[0]) / W, 111320 * (BB[3] - BB[1]) / H

def borra(a, r):
    k = np.exp(-.5 * (np.arange(-int(3 * r), int(3 * r) + 1) / r) ** 2); k /= k.sum(); p = len(k) // 2; f = lambda v: np.convolve(v, k, 'valid')
    return np.apply_along_axis(f, 0, np.pad(np.apply_along_axis(f, 1, np.pad(a, ((0, 0), (p, p)), mode='edge')), ((p, p), (0, 0)), mode='edge'))
def luz(a, az, alt, z):
    az, alt = math.radians(az), math.radians(alt); gy, gx = np.gradient(a * z); gx, gy = gx / mx, -gy / my
    return np.clip((-gx * math.cos(alt) * math.sin(az) - gy * math.cos(alt) * math.cos(az) + math.sin(alt)) / np.sqrt(gx * gx + gy * gy + 1), 0, 1)
def cor(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32)

# ---- cor pela altura, luz do sol baixo que vem do mar
pts = [(0, '#565231'), (90, '#625534'), (260, '#80643d'), (600, '#977247'), (1100, '#a6855b'), (1700, '#c0a881'), (2600, '#efe4cd')]
C = np.zeros((H, W, 3), np.float32)
for (a, x), (b, y) in zip(pts, pts[1:]):
    m = (h >= a) & (h < b); t = ((h - a) / (b - a))[..., None]; C[m] = (cor(x) * (1 - t) + cor(y) * t)[m]
C *= (.20 + 1.16 * (.62 * luz(h, 300, 32, 3.2) + .38 * luz(borra(h, 3), 300, 28, 4.2)))[..., None]

# ---- rios: enche os buracos do relevo e segue a água até o mar
cheio, pai, ordem, visto = h.copy(), np.full(H * W, -1, np.int64), [], np.zeros(H * W, bool); fila = []; plano = h.ravel(); ch = cheio.ravel()
for i in range(H * W):
    y, x = divmod(i, W)
    if plano[i] <= 0 or x in (0, W - 1) or y in (0, H - 1): visto[i] = True; heapq.heappush(fila, (max(0, float(plano[i])), i))
VZ = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
while fila:
    a, i = heapq.heappop(fila); ordem.append(i); y, x = divmod(i, W)
    for dy, dx in VZ:
        v, u = y + dy, x + dx
        if 0 <= v < H and 0 <= u < W and not visto[v * W + u]: j = v * W + u; visto[j] = True; pai[j] = i; heapq.heappush(fila, (max(a, float(plano[j])), j))
ac = np.ones(H * W)
for i in reversed(ordem):
    if pai[i] >= 0: ac[pai[i]] += ac[i]
Q = 3; ri = Image.new('L', (W * Q, H * Q), 0); d = ImageDraw.Draw(ri); cel = mx * my / 1e6
for i in ordem:
    if pai[i] >= 0 and plano[i] > 0 and ac[i] * cel > 420:
        y, x = divmod(i, W); v, u = divmod(int(pai[i]), W); g = min(3.6, .9 + .62 * math.log2(ac[i] * cel / 420)); d.line([(x + .5) * Q, (y + .5) * Q, (u + .5) * Q, (v + .5) * Q], fill=255, width=max(1, round(g * Q * .55)))
ri = np.array(ri.filter(ImageFilter.GaussianBlur(Q * .7)).resize((W, H), Image.LANCZOS), dtype=np.float32)[..., None] / 255 * .8
C = C * (1 - ri) + cor('#2f7480') * ri

# ---- mar: claro na beira, escuro no fundo
f = np.exp(-np.clip(-h, 0, 1500) / 170)[..., None]; mar = cor('#071a24') * (1 - f) + cor('#1a4e59') * f + borra(terra.astype(np.float32), 5)[..., None] * np.array([24, 40, 38], np.float32)
a = np.clip(borra(terra.astype(np.float32), .7), 0, 1)[..., None]; im = Image.fromarray(np.clip(mar * (1 - a) + C * a, 0, 255).astype(np.uint8))

# ---- alturas da malha, em metros, dois bytes cada
z = Image.fromarray(np.maximum(borra(np.maximum(h, 0), 2.2), 0)).resize((GW, GH), Image.BILINEAR); alt = np.array(z).round().astype('<u2').tobytes()
b = io.BytesIO(); im.save(b, 'WEBP', quality=80, method=6); uri = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
open(os.path.join(SITE, 'src', 'tex_ap.js'), 'w').write('/* Gerado por site/tools/make_relevo.py, com as alturas do ETOPO 2022 (NOAA, domínio público). */\nwindow.TEX=Object.assign(window.TEX||{},{asia:%s,asiah:%s});\n' % (json.dumps(uri), json.dumps({'bb': BB, 'w': GW, 'h': GH, 'd': base64.b64encode(alt).decode()}, separators=(',', ':'))))
if len(sys.argv) > 2: im.save(sys.argv[2])
print('imagem', len(uri) // 1024, 'KB; alturas', len(alt) * 4 // 3 // 1024, 'KB; altura máxima', int(h.max()), 'm')
