"""Junta quadros, voz, som ambiente e legendas. Uso: monta.py fila <trabalho>  |  monta.py filme <trabalho> <nome> <saida>"""
import json, sys, os, re, subprocess, glob
import numpy as np, soundfile as sf
AQ = os.path.dirname(os.path.abspath(__file__)); R = json.load(open(AQ + '/roteiro.json')); W = sys.argv[2]; FPS, LX, LY, SR, X = 20, 1280, 720, 48000, .5  # X: fusão entre planos
CART = 3.8
def tempos(f):
    c = R[f]; out = []; n = len(c['planos'])
    for i, (p, fala) in enumerate(c['planos']):
        v = sf.info(f'{W}/voz/{f}_{i}.wav').duration; ant = .9 if i == 0 else .55; d = max(ant + v + .55, 3.6); out.append(dict(p=p, fala=fala, v=v, ant=ant, d=d + (CART if i == n - 1 else 0)))
    t = 0
    for o in out: o['t0'] = t; t += o['d']
    return out, t
def fila():
    m = {}
    for f in [*(k for k in R if k != 'livro'), 'livro']:
        for i, o in enumerate(tempos(f)[0]):
            need = o['d'] + X
            if f == 'livro' and o['p'] in m: m[o['p']] = max(m[o['p']], need) if m[o['p']] < need - .05 else m[o['p']]
            else: m[o['p']] = max(m.get(o['p'], 0), need)
    json.dump([[p, round(d, 2)] for p, d in m.items()], open(W + '/fila.json', 'w')); print(len(m), 'planos', round(sum(m.values())), 's', round(sum(m.values()) * FPS), 'quadros')
def pedacos(t, lim=78):
    fr = re.findall(r'[^.!?…:;,]+[.!?…:;,]*["”]?\s*', t); ls = []; a = ''
    for x in fr:
        if a and (len(a) + len(x) > lim or (re.search(r'[.!?…]\s*$', a) and len(a) > 34)): ls.append(a.strip()); a = x
        else: a += x
    if a.strip():
        if ls and len(a.strip()) < 14 and len(ls[-1]) + len(a) < lim + 18: ls[-1] += ' ' + a.strip()
        else: ls.append(a.strip())
    return ls
def legendas(f):
    out = []; T, tot = tempos(f)
    for o in T:
        ps = pedacos(o['fala']); pes = [len(x) + (6 if re.search(r'[.!?…]$', x) else 2) for x in ps]; s = o['t0'] + o['ant']; tt = sum(pes)
        for i, (x, w) in enumerate(zip(ps, pes)): e = s + o['v'] * w / tt; out.append((s - .08, e + (.35 if i == len(ps) - 1 else -.04), dict(fala=x))); s = e
    c = R[f]; out.append((tot - CART + .25, tot + 9, dict(hb=c['hb'], t=c['t'], s=c['s']))); return out
# ---------------------------------------------------------------- som
rng = np.random.default_rng(7)
def fft_ruido(n, f):
    F = np.fft.rfftfreq(n, 1 / SR); z = (rng.standard_normal(len(F)) + 1j * rng.standard_normal(len(F))) * f(np.maximum(F, 1)); x = np.fft.irfft(z, n); return x / (np.abs(x).max() + 1e-9)
def media(x, k): c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k - k // 2 - 1)])); return (c[k:] - c[:-k])[:len(x)] / k if len(c) > k else x
def lento(n, per, lo=.35, hi=1): k = max(3, int(n / SR / per) + 3); y = rng.random(k); q = np.linspace(0, k - 1.001, n); i = q.astype(int); u = q - i; u = u * u * (3 - 2 * u); return lo + (hi - lo) * (y[i] * (1 - u) + y[i + 1] * u)
banda = lambda c, l, inc=1: (lambda F: np.exp(-(np.log2(F / c) ** 2) / (2 * l * l)) / F ** (.5 * inc))
def vento(n): return fft_ruido(n, banda(260, 1.1)) * lento(n, 2.2) * .8
def mar(n): return fft_ruido(n, banda(420, 1.6)) * lento(n, 2.8, .2) * .9 + fft_ruido(n, banda(90, .9)) * .5 * lento(n, 4)
def agua(n): return fft_ruido(n, banda(1500, .9)) * lento(n, .35, .5) * .45
def chuva(n): return fft_ruido(n, banda(3200, 1.3, .4)) * .55 + fft_ruido(n, banda(80, 1)) * .5 * lento(n, 2.5, .1)
def fogo(n):
    x = fft_ruido(n, banda(180, 1.2)) * .4 * lento(n, .5, .5); est = np.zeros(n)
    for p in rng.integers(0, max(1, n - 900), int(n / SR * 9)): m = rng.integers(60, 420); est[p:p + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 5)) * rng.random() ** 2
    return x + est * .5
def passaros(n):
    x = np.zeros(n)
    for _ in range(int(n / SR * 1.4)):
        p = rng.integers(0, max(1, n - SR)); b = rng.uniform(2300, 4600); a = rng.random() * .10
        for j in range(rng.integers(2, 6)):
            m = int(SR * rng.uniform(.04, .11)); t = np.arange(m) / SR; q = p + int(j * SR * rng.uniform(.11, .15)); y = np.sin(2 * np.pi * (b * t + rng.uniform(-9000, 9000) * t * t)) * np.sin(np.pi * t / t[-1]) ** 2 * a; x[q:q + m] += y[:max(0, min(m, n - q))]
    return x
def trovao(n, onde):
    x = np.zeros(n)
    for s in onde:
        i = int(s * SR); m = min(n - i, SR * 5)
        if m > 0: r = fft_ruido(m, banda(70, 1.0)); x[i:i + m] += r * np.exp(-np.arange(m) / SR / 1.3) * np.minimum(1, np.arange(m) / SR / .06)
    return x
SOM = {**dict.fromkeys('trevas luz descanso so lembra navios montes aves ramo aguas'.split(), 'mar'), 'emerge': 'mar', **dict.fromkeys('ondas sobe'.split(), 'mar chuva trovao'), 'rompe': 'chuva trovao agua', 'doi': 'vento trovao', **dict.fromkeys('jardim serpente fruto copa'.split(), 'agua passaros'), 'passeio': 'agua vento', **dict.fromkeys('fogueira altares altar invoca'.split(), 'fogo vento'), 'espada': 'fogo fogo vento', 'violencia': 'fogo fogo vento', **dict.fromkeys('lampadas apagam tabuinha passa rolo interior fecha caixao corrente porta manto ausente'.split(), 'fogo'), **dict.fromkeys('renasce arco vinha nomes bichos casal estacoes irmaos'.split(), 'vento passaros'), **dict.fromkeys('tijolos cerco betume caverna medo palacio tocha paovinho'.split(), 'fogo vento'), 'enxofre': 'fogo fogo trovao vento', 'sal': 'fogo vento', 'tocha': 'fogo vento', 'resgate': 'fogo vento', **dict.fromkeys('fonte ismael'.split(), 'agua passaros'), **dict.fromkeys('jordao carvalho rebanhos hebrom visitantes banquete presentes cura chamado gerar multidao riso'.split(), 'vento passaros'), 'escuridao': 'vento trovao', **dict.fromkeys('sonho inocente'.split(), 'fogo')}
def musica(n, semente):
    """Base sustentada, modo dórico, sem melodia marcada, com ataques lentos."""
    r = np.random.default_rng(semente); t = np.arange(n) / SR; x = np.zeros(n); raiz = 73.42; ac = [[1, 1.5, 2, 2.4], [1, 1.5, 1.778, 2.667], [.8909, 1.3333, 1.7778, 2.25], [1, 1.3333, 2, 2.4]]; L = 7.5; i = 0; s = 0
    while s < n / SR:
        a = ac[i % 4] if i else ac[0]; e = np.clip((t - s) / 3.0, 0, 1) * np.clip((s + L + 3 - t) / 3.4, 0, 1); e = e * e * (3 - 2 * e); w = e > 0
        for k, q in enumerate(a):
            for de in (-.0016, .0014):
                for h, am in ((1, 1), (2, .28), (3, .10), (4, .04)): f = raiz * q * h * (1 + de); x[w] += e[w] * am * np.sin(2 * np.pi * f * t[w] + r.random() * 6.28 + .5 * np.sin(2 * np.pi * .13 * t[w] + k)) * (.24 if k else .34)
        s += L; i += 1
    for s in np.arange(4, n / SR - 5, 5.2): # notas de corda beliscada, espaçadas
        f = raiz * 4 * r.choice([1, 1.125, 1.2, 1.5, 1.6667, 1.7778]); p = int((s + r.random() * 1.4) * SR); m = min(n - p, SR * 4); q = np.arange(m) / SR; x[p:p + m] += sum(np.sin(2 * np.pi * f * h * q) * np.exp(-q * (1.1 + h * .8)) / h ** 1.6 for h in range(1, 6)) * .16
    return x / np.abs(x).max()
def reverb(x, seg=2.2, mist=.25):
    m = int(SR * seg); ir = rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 5 / seg); ir = np.convolve(ir, np.ones(6) / 6, 'same'); N = 1 << int(np.ceil(np.log2(len(x) + m))); y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]; return x * (1 - mist) + y / (np.abs(y).max() + 1e-9) * np.abs(x).max() * mist
def som(f, saida):
    T, tot = tempos(f); n = int((tot + .1) * SR); voz = np.zeros(n); amb = np.zeros(n)
    for i, o in enumerate(T):
        a, sr = sf.read(f'{W}/voz/{f}_{i}.wav'); a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a); p = int((o['t0'] + o['ant']) * SR); a = a[:n - p]; a *= .8 / (np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * 6.5); voz[p:p + len(a)] += a
        p0 = max(0, int((o['t0'] - .3) * SR)); m = min(n - p0, int((o['d'] + X + .6) * SR)); s = np.zeros(m)
        for q in SOM.get(o['p'], 'vento').split(): s += trovao(m, [1.3, 4.9]) * .9 if q == 'trovao' else globals()[q](m)
        r = int(SR * .8); e = np.ones(m); e[:r] = np.linspace(0, 1, r); e[-r:] = np.linspace(1, 0, r); amb[p0:p0 + m] += s * np.sqrt(e)
    env = media(np.abs(voz), SR // 5); duc = 1 - .45 * np.clip(env / .06, 0, 1); duc = media(duc, SR // 3)
    mu = reverb(musica(n, sum(map(ord, f))), 3, .4); fim = np.minimum(1, np.minimum(np.arange(n) / SR / 1.2, (n - np.arange(n)) / SR / 2.2)); vz = reverb(voz, 1.1, .07)
    E = (vz + (amb * .115 + mu * .13) * duc * fim); D = (vz + (np.roll(amb, 700) * .115 + np.roll(mu, 420) * .13) * duc * fim); y = np.stack([E, D], 1); y = np.tanh(y * 1.25) * .84; sf.write(saida, y, SR, subtype='PCM_16')
def filme(f, saida):
    from PIL import Image
    T, tot = tempos(f); leg = legendas(f); os.makedirs(W + '/leg', exist_ok=True); ov = []
    for i, (a, b, l) in enumerate(leg): im = np.asarray(Image.open(f'{W}/leg/{f}_{i}.png').convert('RGBA')).astype(np.float32); al = im[..., 3:] / 255; ov.append((a, b, im[..., :3] * al, al))
    wav = f'{W}/{f}.wav'; som(f, wav); N = int(tot * FPS); ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{LX}x{LY}', '-r', str(FPS), '-i', '-', '-i', wav, '-vf', 'hqdn3d=2:2:6:6', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-maxrate', '2600k', '-bufsize', '7M', '-pix_fmt', 'yuv420p', '-g', str(FPS * 3), '-af', 'volume=2.2dB,alimiter=limit=0.9', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-shortest', saida], stdin=subprocess.PIPE)
    cont = {p: len(glob.glob(f'{W}/q/{p}/*.jpg')) for p in {o['p'] for o in T}}; COMECO = {'luz', 'sobe'}
    def q(o, t):
        nq = cont[o['p']]; ini = 0 if (f != 'livro' or o['p'] in COMECO) else max(0, nq - int((o['d'] + X) * FPS) - 1); i = min(nq - 1, max(0, ini + int(round(t * FPS)))); return np.asarray(Image.open(f"{W}/q/{o['p']}/{i:04d}.jpg").resize((LX, LY), Image.LANCZOS)).astype(np.float32)
    for n in range(N):
        t = n / FPS; j = max(i for i, o in enumerate(T) if o['t0'] <= t + 1e-6); o = T[j]; d = t - o['t0']; im = q(o, d)
        if j and d < X: k = d / X; im = im * k + q(T[j - 1], T[j - 1]['d'] + d) * (1 - k)
        cart = np.clip((t - (tot - CART)) / .8, 0, 1); im *= 1 - .52 * cart
        for a, b, c, al in ov:
            if a <= t <= b: k = min(1, (t - a) / .18, max(0, (b - t) / .18)); k = max(0, k if al.shape else k); im = im * (1 - al * k) + c * k
        im *= min(1, t / .7, max(0, (tot - t - .05) / .7)); ff.stdin.write(np.clip(im, 0, 255).astype(np.uint8).tobytes())
    ff.stdin.close(); ff.wait(); print(f, round(tot, 1), 's', os.path.getsize(saida) // 1024, 'KB')
if __name__ == '__main__':
    if sys.argv[1] == 'fila': fila()
    elif sys.argv[1] == 'legendas': json.dump({f: [x[2] for x in legendas(f)] for f in R}, open(W + '/legendas.json', 'w'), ensure_ascii=False)
    elif sys.argv[1] == 'dados': # dados <trabalho> <pasta dos videos>: lista para o site
        V = sys.argv[3]; json.dump({f: dict(t=R[f]['titulo'], d=round(tempos(f)[1], 1), f=[p[1] for p in R[f]['planos']]) for f in R if os.path.exists(f'{V}/{f}.mp4')}, open(V + '/filmes.json', 'w'), ensure_ascii=False, indent=1)
    elif sys.argv[1] == 'som': som(sys.argv[3], sys.argv[4])
    else: filme(sys.argv[3], sys.argv[4])
