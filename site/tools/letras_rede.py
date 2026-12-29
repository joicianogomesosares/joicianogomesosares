#!/usr/bin/env python3
"""Prepara, em site/letras/, as letras do site da internet (site/tools/hospeda.js as embaralha a cada montagem).

São os mesmos desenhos de site/fonts/, com três diferenças: só os sinais que o português usa, sem os nomes dos
desenhos, e com os desenhos fora da ordem do alfabeto, para que a ordem não entregue qual é qual.
Só é preciso rodar de novo se uma letra de site/fonts/ mudar:  python3 site/tools/letras_rede.py
Precisa de fonttools e brotli."""
import io, os, random, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.reorderGlyphs import reorderGlyphs
from fontTools.varLib import instancer
from fontTools.varLib.hvar import add_HVAR

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VEM, VAI = os.path.join(SITE, 'fonts'), os.path.join(SITE, 'letras')
QUAIS = {'titulo': 'frank-ruhl-libre-latin-wght-normal', 'texto': 'literata-latin-opsz-normal', 'texto-italico': 'literata-latin-opsz-italic', 'legenda': 'figtree-latin-wght-normal'}
SINAIS = set(range(0x20, 0x100)) | set(range(0x2000, 0x2070)) | {0x131, 0x152, 0x153, 0x20ac, 0x2122, 0x2212}


def main():
    os.makedirs(VAI, exist_ok=True)
    for nome, orig in QUAIS.items():
        f = TTFont(os.path.join(VEM, orig + '.woff2')); f.flavor = None
        o = subset.Options(); o.layout_features = ['*']; o.notdef_outline = True; o.glyph_names = False; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.drop_tables += ['VVAR', 'vhea', 'vmtx']
        s = subset.Subsetter(o); s.populate(unicodes=SINAIS); s.subset(f)
        for r in f['name'].names:  # a licença OFL pede outro nome para uma letra modificada
            if r.nameID in (1, 3, 4, 6): r.string = 'Leitura-' + nome
        b = io.BytesIO(); f.save(b); f = TTFont(b, lazy=False)
        for x in ('GPOS', 'GSUB'):  # os sinais não pertencem a alfabeto nenhum: ganham as regras de espaço do latino, para o texto ocupar o mesmo lugar
            e = {s.ScriptTag: s.Script for s in f[x].table.ScriptList.ScriptRecord} if x in f else {}
            if 'latn' in e and 'DFLT' in e: e['DFLT'].DefaultLangSys.FeatureIndex = list(e['latn'].DefaultLangSys.FeatureIndex); e['DFLT'].DefaultLangSys.FeatureCount = len(e['DFLT'].DefaultLangSys.FeatureIndex)
        ordem = f.getGlyphOrder(); resto = ordem[1:]; random.Random(len(resto) * 7919).shuffle(resto)
        for t in ('HVAR',):
            if t in f: del f[t]
        reorderGlyphs(f, ordem[:1] + resto); add_HVAR(f); f['post'].formatType = 3.0
        p = os.path.join(VAI, nome + '.ttf'); f.save(p); print(nome, len(ordem), 'desenhos', os.path.getsize(p) // 1024, 'KB')
    # a letra da tela de entrada: pequena, vai dentro da própria página
    for nome, orig, peso, sinais in (('porta-latina', 'frank-ruhl-libre-latin-wght-normal', 400, [x for x in SINAIS if x < 0x250 or x in (0x2013, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026)]), ('porta-hebraica', 'frank-ruhl-libre-hebrew-wght-normal', 400, [ord(x) for x in 'בראשית'])):
        f = instancer.instantiateVariableFont(TTFont(os.path.join(VEM, orig + '.woff2')), {'wght': peso}); o = subset.Options(); o.layout_features = ['kern', 'liga', 'mark']; s = subset.Subsetter(o); s.populate(unicodes=sinais); s.subset(f)
        f.flavor = 'woff2'; p = os.path.join(VAI, nome + '.woff2'); f.save(p); print(nome, os.path.getsize(p), 'bytes')


if __name__ == '__main__': main()
