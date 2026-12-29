"""Extrai o contorno das 27 letras hebraicas da fonte Frank Ruhl Libre (OFL) para virar sólidos 3D. Gera site/src/letras.js"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
B = os.path.join(os.path.dirname(__file__), '..')
f = instantiateVariableFont(TTFont(os.path.join(B, 'fonts', 'frank-ruhl-libre-hebrew-wght-normal.woff2')), {'wght': 780})
gs, cm, out = f.getGlyphSet(), f.getBestCmap(), {}
r = lambda p: [round(p[0]), round(p[1])]
for c in range(0x5D0, 0x5EB):
    pen = DecomposingRecordingPen(gs); gs[cm[c]].draw(pen); ops = []
    for op, a in pen.value:
        if op == 'moveTo': ops.append(['M'] + r(a[0]))
        elif op == 'lineTo': ops.append(['L'] + r(a[0]))
        elif op == 'curveTo': ops.append(['C'] + r(a[0]) + r(a[1]) + r(a[2]))
        elif op == 'qCurveTo':
            pts = list(a)
            for i in range(len(pts) - 1):
                p = pts[i]; q = pts[i + 1] if i == len(pts) - 2 else ((p[0] + pts[i + 1][0]) / 2, (p[1] + pts[i + 1][1]) / 2)
                ops.append(['Q'] + r(p) + r(q))
    out[chr(c)] = [gs[cm[c]].width, ops]
s = '/* Contorno das letras hebraicas (Frank Ruhl Libre, OFL). Gerado por tools/letras.py */\nwindow.LETRAS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(B, 'src', 'letras.js'), 'w', encoding='utf-8').write(s); print(len(out), 'letras', len(s) // 1024, 'KB')
