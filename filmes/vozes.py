"""Narração de todos os planos. Uso: vozes.py <parte> <de> <trabalho> <pasta com kokoro.onnx e voices.bin>"""
import json, sys, os, soundfile as sf
from kokoro_onnx import Kokoro
a, b, W, K = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]; O = W + '/voz/'; os.makedirs(O, exist_ok=True)
R = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'roteiro.json'))); k = Kokoro(K + '/kokoro.onnx', K + '/voices.bin')
L = [(f, i, p[1]) for f, c in R.items() for i, p in enumerate(c['planos'])]
for n, (f, i, t) in enumerate(L):
    w = f'{O}{f}_{i}.wav'; m = w + '.txt'
    if n % b != a or (os.path.exists(w) and os.path.exists(m) and open(m).read() == t): continue
    s, sr = k.create(t, voice='pm_alex', speed=.88, lang='pt-br'); sf.write(w, s, sr); open(m, 'w').write(t)
