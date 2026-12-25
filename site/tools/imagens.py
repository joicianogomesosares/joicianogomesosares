"""Prepara as obras de arte (domínio público) para o site. Uso: python3 site/tools/imagens.py <pasta com originais>"""
import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'img')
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
}
CAPA = ('c1_blake', 'c2_cole', 'c3_cole', 'c4_main', 'c5_enoch', 'c6_main', 'c7_dore', 'c8_aiva') + tuple('c%d_main' % n for n in range(9, 21))
for k, (s, crop, w) in M.items():
    p = os.path.join(SRC, s + '.jpg')
    if not os.path.exists(p):
        print('falta', k); continue
    try:
        im = Image.open(p).convert('RGB')
    except Exception:
        print('ilegível', k); continue
    if crop:
        W, H = im.size
        im = im.crop((int(crop[0]*W), int(crop[1]*H), int(crop[2]*W), int(crop[3]*H)))
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, k + '.jpg'), quality=78, optimize=True, progressive=True)
    t = im.copy(); t.thumbnail((900, 900)); t.save(os.path.join(OUT, k + '_p.jpg'), quality=74, optimize=True, progressive=True) if k in CAPA else None
    if k in CAPA:
        m = im.copy(); m.thumbnail((1080, 1500)); m.save(os.path.join(OUT, k + '_m.webp'), quality=76, method=6)
    print(k, im.size)
