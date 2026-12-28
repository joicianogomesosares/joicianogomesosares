"""Prepara as obras de arte (domínio público ou CC0) para o site.
Uso:
  imagens.py obra.jpg c21_main                         pintura de abertura: gera site/img/c21_main.jpg, _p.jpg (lista) e _m.webp (celular)
  imagens.py obra.jpg c21_hagar 1100                   imagem do meio do texto, com 1100 px de largura: gera só site/img/c21_hagar.jpg
  imagens.py obra.jpg c21_main 1920 .02,.01,.98,.99    com recorte: esquerda, alto, direita, baixo, em partes de 1
  imagens.py --celular a1_poussin .36,.236,.78,1       enquadramento só para o celular, com o assunto acima do título: gera _c.webp
  imagens.py <pasta com os originais>                  refaz todas as da tabela M, dos dois livros
Nome que termina em _main, ou que já é a "art:" de um capítulo, é pintura de abertura."""
import glob, os, re, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
if len(sys.argv) < 2: sys.exit(__doc__)
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
# nome final: (origem, recorte relativo [x0,y0,x1,y1] ou None, largura máxima)
M = {
 'c1_bosch': ('c1_bosch', (.10, .10, .92, .93), 1200), 'c2_cole': ('c2_cole', None, 1920), 'c3_cole': ('c3_cole', None, 1920), 'c4_main': ('c4_main', None, 1920),
 'c5_enoch': ('c5_enoch', (.02, .015, .98, .985), 1200), 'c6_main': ('c6_main', None, 1920), 'c7_dore': ('c7_dore', (.045, .035, .955, .925), 1500), 'c8_aiva': ('c8_aiva', None, 1920),
 'c9_main': ('c9_main', (.035, .02, .965, .975), 1920), 'c10_main': ('c10_main', None, 1920),
 'c1_blake': ('c1_blake', None, 1500), 'c2_brueghel': ('c2_brueghel', None, 1920), 'c2_michel': ('c2_michel', None, 1600), 'c3_masaccio': ('c3_masaccio', None, 1000), 'c3_durer': ('c3_durer', None, 1100),
 'c4_dore': ('dore_abel', (.02, .015, .98, .985), 800), 'c7_martin': ('c7_martin', None, 1920), 'c7_catacumba': ('c7_catacumba', None, 646), 'c9_brocos': ('c9_brocos', None, 1100), 'c9_dore': ('dore_ham', (.02, .015, .98, .985), 800),
 'c11_main': ('x_babel', None, 1920), 'c12_main': ('c12_main', None, 1920), 'c13_main': ('c17_rob', (.02, .02, .985, .975), 1920), 'c14_main': ('r14', (.01, .01, .99, .99), 1300), 'c15_main': ('r12', None, 1600),
 'c16_main': ('r16', (.005, .005, .995, .99), 1920), 'c17_main': ('c18_guardi', (.01, .01, .99, .99), 1920), 'c18_main': ('c18_guardi2', (.01, .01, .99, .99), 1920), 'c19_main': ('r19', (.151, .183, .833, .75), 1920), 'c20_main': ('r20', (.005, .005, .995, .995), 1920),
 'x_gilg': ('x_gilg', None, 1000), 'x_leningrad': ('x_leningrad', None, 900),
 # Apocalipse: a1_poussin é a obra 5848 do Art Institute of Chicago; a1_durer é a 1922.94.3 do Cleveland Museum of Art (as duas CC0)
 'a1_poussin': ('a1_poussin', None, 1920), 'a1_durer': ('a1_durer', (.012, .006, .985, .99), 1100),
 # x_p98 é o Papiro 98, do Instituto Francês do Cairo, com Ap 1:13 a 2:1 (Wikimedia Commons, domínio público; foto do CSNTM)
 'x_p98': ('p98', (.10, .235, .94, .62), 900),
}
# enquadramento próprio do celular: o pedaço da pintura que fica acima do título. Só para a obra em que o assunto está embaixo e sumiria atrás dele
CEL = {'a1_poussin': (.36, .236, .78, 1)}
CAPA = {re.search(r'^art: (\S+)', open(p, encoding='utf-8').read(), re.M).group(1) for p in glob.glob(os.path.join(OUT, '..', '..', '*', 'estudo', '[0-9][0-9].md'))}



FOTO = {re.search(r'^foto: (\S+)', open(p, encoding='utf-8').read(), re.M).group(1) for p in glob.glob(os.path.join(OUT, '..', '..', '*', 'estudo', 'livro.txt'))}   # a foto da origem do livro também aparece pequena


def celular(k, r):
    """1080 por 2400: a pintura em cima e, embaixo dela, onde entra o título, o escuro em que ela se apaga"""
    im = Image.open(os.path.join(OUT, k + '.jpg')).convert('RGB'); W, H = im.size; im = im.crop((int(r[0] * W), int(r[1] * H), int(r[2] * W), int(r[3] * H))); im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
    fundo = Image.new('RGB', (1080, 2400), (9, 6, 5)); h = im.height; f = Image.new('L', (1, h)); f.putdata([255 if y < h * .80 else round(255 * (1 - (y - h * .80) / (h * .20)) ** 1.4) for y in range(h)]); fundo.paste(im, (0, 0), f.resize((1080, h)))
    fundo.save(os.path.join(OUT, k + '_c.webp'), quality=78, method=6); print(k + '_c.webp', im.size)


def faz(k, p, crop, w):
    try: im = Image.open(p).convert('RGB')
    except Exception: print('ilegível', k); return
    if crop: W, H = im.size; im = im.crop((int(crop[0] * W), int(crop[1] * H), int(crop[2] * W), int(crop[3] * H)))
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, k + '.jpg'), quality=78, optimize=True, progressive=True)
    if k in FOTO: t = im.copy(); t.thumbnail((900, 900)); t.save(os.path.join(OUT, k + '_p.jpg'), quality=66, optimize=True, progressive=True)
    if k in CAPA or k.endswith('_main'):
        t = im.copy(); t.thumbnail((900, 900)); t.save(os.path.join(OUT, k + '_p.jpg'), quality=74, optimize=True, progressive=True)
        m = im.copy(); m.thumbnail((1080, 1500)); m.save(os.path.join(OUT, k + '_m.webp'), quality=76, method=6)
        if k in CEL: celular(k, CEL[k])
    print(k, im.size)


if SRC == '--celular': celular(sys.argv[2], [float(x) for x in sys.argv[3].split(',')])
elif os.path.isdir(SRC):
    for k, (s, crop, w) in M.items():
        p = os.path.join(SRC, s + '.jpg')
        if os.path.exists(p): faz(k, p, crop, w)
        else: print('falta', k)
else: faz(sys.argv[2], SRC, [float(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None, int(sys.argv[3]) if len(sys.argv) > 3 else 1920)
