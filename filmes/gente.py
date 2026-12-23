"""Esculpe as pessoas e os animais dos filmes. Corpo: malha base do MakeHuman (CC0), posta em pose por ossos.
Roupas e animais: superfícies suaves (campos de distância + marching cubes), sem peças geométricas à vista.
Uso: python gente.py <pasta com base.obj, default.mhskel, default_weights.mhw> <saída> [nomes...]"""
import json, os, sys
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from concurrent.futures import ProcessPoolExecutor
D, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
N = lambda v: np.asarray(v, float) / np.linalg.norm(v)

# ------------------------------------------------------------ corpo
V, F, g = [], [], ''
for l in open(D + '/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = l[2:].strip()
    elif l.startswith('f ') and g == 'body':
        q = [int(x.split('/')[0]) - 1 for x in l.split()[1:]]; F += [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] if len(q) == 4 else [q]
V, F = np.array(V), np.array(F); SK = json.load(open(D + '/default.mhskel')); B = SK['bones']
J = {k: V[v].mean(0) for k, v in SK['joints'].items()}
usa = np.unique(F); y0 = V[usa][:, 1].min(); esc = 1.72 / (V[usa][:, 1].max() - y0)
V = (V - [0, y0, 0]) * esc; J = {k: (v - [0, y0, 0]) * esc for k, v in J.items()}
W = json.load(open(D + '/default_weights.mhw'))['weights']; ORD = []
def vai(b):
    ORD.append(b); [vai(c) for c in B if B[c]['parent'] == b]
vai('root')
def rot(ax, a):
    ax = N(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def alinha(a, b):
    a, b = N(a), N(b); c = np.cross(a, b); s = np.linalg.norm(c); return np.eye(3) if s < 1e-6 else rot(c, np.arctan2(s, a @ b))
CAD = {'bracoE': ['upperarm01.L', 'upperarm02.L'], 'anteE': ['lowerarm01.L', 'lowerarm02.L'], 'maoE': ['wrist.L'], 'coxaE': ['upperleg01.L', 'upperleg02.L'], 'pernaE': ['lowerleg01.L', 'lowerleg02.L'], 'peE': ['foot.L']}
CAD.update({k[:-1] + 'D': [x.replace('.L', '.R') for x in v] for k, v in list(CAD.items())})
def pose(p):
    """p: {cadeia: direção no mundo} e {'curva': graus para a frente na coluna, 'cabeca': graus, 'vira': graus}"""
    aim = {b: d for k, d in p.items() if k in CAD for b in CAD[k]}; R, P = {}, {}
    for b in ORD:
        i = B[b]; h, t = J[i['head']], J[i['tail']]; pa = i['parent']
        Rp = R[pa] if pa else rot([1, 0, 0], np.radians(p.get('deita', 0))); P[b] = P[pa] + Rp @ (h - J[B[pa]['head']]) if pa else h.copy()
        r = Rp
        if b in aim: r = alinha(Rp @ (t - h), aim[b]) @ Rp
        elif b.startswith('spine'): r = rot([1, 0, 0], np.radians(p.get('curva', 0) / 5)) @ Rp
        elif b.startswith('neck') or b == 'head': r = rot([0, 1, 0], np.radians(p.get('vira', 0) / 4)) @ rot([1, 0, 0], np.radians(p.get('cabeca', 0) / 4)) @ Rp
        elif 'finger' in b and p.get('fecha'): r = rot(Rp @ np.array([0, 0, 1.]) if False else [1, 0, 0], 0) @ Rp
        R[b] = r
    o = np.zeros_like(V); s = np.zeros(len(V))
    for b, vs in W.items():
        if b not in R: continue
        a = np.array(vs); k = a[:, 0].astype(int); w = a[:, 1]; o[k] += w[:, None] * ((V[k] - J[B[b]['head']]) @ R[b].T + P[b]); s[k] += w
    o = np.where(s[:, None] > 0, o / np.maximum(s, 1e-9)[:, None], V)
    T = {b: P[b] + R[b] @ (J[B[b]['tail']] - J[B[b]['head']]) for b in ORD}
    pt = {'ombroE': P['upperarm01.L'], 'cotE': P['lowerarm01.L'], 'punhoE': P['wrist.L'], 'maoE': T['wrist.L'], 'quadE': P['upperleg01.L'], 'joeE': P['lowerleg01.L'], 'tornE': P['foot.L']}
    pt.update({k[:-1] + 'D': (P[x] if k != 'maoE' else T[x]) for k, x in {'ombroE': 'upperarm01.R', 'cotE': 'lowerarm01.R', 'punhoE': 'wrist.R', 'maoE': 'wrist.R', 'quadE': 'upperleg01.R', 'joeE': 'lowerleg01.R', 'tornE': 'foot.R'}.items()})
    pt.update(pesc=P['neck01'], cab=P['head'], topo=T['head'], peito=P['spine02'], cint=P['spine04'], bacia=P['root'], frente=R['head'] @ np.array([0, 0, 1.]), Rc=R['head'])
    return o, pt

# ------------------------------------------------------------ campos
def cone(X, a, b, r1, r2):
    a, b = np.asarray(a, float), np.asarray(b, float); ab = b - a; t = np.clip(((X - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); return np.linalg.norm(X - a - t[..., None] * ab, axis=-1) - (r1 + (r2 - r1) * t)
def elip(X, c, r, R=None):
    q = X - np.asarray(c); q = q @ R if R is not None else q; r = np.asarray(r, float); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r**2, axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def su(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def grade(lo, hi, p):
    ax = [np.arange(l, h + p, p) for l, h in zip(lo, hi)]; return np.stack(np.meshgrid(*ax, indexing='ij'), -1)
def malha(X, d, p):
    v, f, _, _ = marching_cubes(d.astype(np.float32), 0, spacing=(p, p, p)); return v + X[0, 0, 0], f
def grava(nome, partes):
    vs, fs, cs, n = [], [], [], 0
    for v, f, c in partes:
        vs.append(v); fs.append(f + n); cs.append(np.broadcast_to(np.asarray(c, float), (len(v), 3)) if np.ndim(c) == 1 else c); n += len(v)
    v, f, c = np.concatenate(vs).astype('<f4'), np.concatenate(fs).astype('<u4'), (np.clip(np.concatenate(cs), 0, 1) * 255).astype('u1')
    with open('%s/%s.bin' % (OUT, nome), 'wb') as o:
        np.array([len(v), len(f)], '<u4').tofile(o); v.tofile(o); f.tofile(o); c.tofile(o)
    return nome, len(f)

def vestido(nome, p, cor=(.62, .52, .40), manto=None, pele=(.55, .38, .27), veu=None, barba=0, barra=.10, sem=0, cabelo=(.05, .04, .035), barriga=0):
    """figura vestida: túnica com pregas, manto sobre um ombro, véu ou cabelo e barba"""
    o, q = pose(p); mp = 2.4 if nome.startswith('multi') else 1; passo = .0115 * mp
    pts = np.array([q[k] for k in q if k[-1] in 'ED' or k in ('topo', 'cab', 'bacia', 'pesc')]); lo, hi = pts.min(0) - .34, pts.max(0) + .34; lo[1] = min(lo[1], -.02) if 'deita' not in p else lo[1]; X = grade(lo, hi, passo)
    pes, bac, pei, cin = q['pesc'], q['bacia'], q['peito'], q['cint']; om = (q['ombroE'] + q['ombroD']) / 2
    tE, tD = q['tornE'], q['tornD']; pe = (tE + tD) / 2; ho = pe.copy(); ho[1] = max(pe[1] + barra - .07, .02)
    S = np.array([1, 1, 1.22]); E = lambda a, b, r1, r2: cone(X * S, a * S, b * S, r1, r2)
    d = cone(X, q['ombroE'] + [0, -.015, 0], q['ombroD'] + [0, -.015, 0], .066, .066); d = su(d, E(om + [0, -.03, 0], cin, .165, .155), .06); d = su(d, E(cin, bac, .155, .185), .07); d = su(d, cone(X, pes + [0, -.02, 0], pes + [0, .035, 0], .085, .062), .05)
    jm = (q['joeE'] + q['joeD']) / 2
    for a, b in ((q['joeE'], tE), (q['joeD'], tD)):
        qd = q['quadE'] if a is q['joeE'] else q['quadD']; ba = b.copy(); ba[1] = max(b[1] + barra - .05, .03) if abs(b[1] - a[1]) > .15 else b[1] + .02
        d = su(d, cone(X, qd, a, .13, .125), .09); d = su(d, cone(X, a, ba, .125, .135), .12)
    if np.linalg.norm(tE - tD) < .9 and bac[1] > .6: d = su(d, cone(X, bac, ho, .16, .19), .10)
    if barriga: d = su(d, elip(X, cin * .45 + bac * .55 + [0, .02, .115], np.array([.13, .15, .125]) * barriga), .07)
    ang = np.arctan2(X[..., 0] - bac[0], X[..., 2] - bac[2]); ab = np.clip((cin[1] - X[..., 1]) / .8, 0, 1); ac = np.clip((X[..., 1] - cin[1]) / .3, 0, 1)
    d += ab**.7 * .017 * (np.sin(ang * 13 + 2.2 * np.sin(X[..., 1] * 5 + sem)) * .6 + np.sin(ang * 23 + 3 * np.sin(X[..., 1] * 3.1 + 1.7 * sem)) * .4) + ac * .006 * np.sin(X[..., 0] * 46 + X[..., 1] * 30 + 3 * np.sin(X[..., 1] * 9 + sem))
    d += .02 * np.exp(-((X[..., 1] - cin[1] - .015) / .02)**2) * (np.abs(X[..., 0] - cin[0]) < .3)
    for l in 'ED':
        a, b, c = q['ombro' + l], q['cot' + l], q['punho' + l]; c2 = b + (c - b) * .86; cai = np.array([0, -.045, 0])
        m = su(cone(X, a, b, .072, .082), cone(X, b + cai * .3, c2 + cai, .082, .098), .05); m = np.maximum(m, -cone(X, c2 + cai * .9, c2 + (c2 - b) * .6 + cai, .078, .10)); m += .003 * np.sin((X @ N(c - b)) * 34 + X[..., 0] * 40 + X[..., 1] * 22 + sem); d = su(d, m, .045)
    d = np.maximum(d, ho[1] - .015 - X[..., 1]) if bac[1] > .6 else np.maximum(d, .004 - X[..., 1])
    if manto is not None:
        pl = (X - (q['ombroE'] + [0, .02, 0])) @ N([1.0, .55, -.1]); reg = np.clip(pl / .05 + 4.2, 0, 1) * np.clip((X[..., 1] - ho[1] - .28) / .03, 0, 1); dm = d - .020 - .006 * np.sin((X[..., 0] + X[..., 2]) * 38 + X[..., 1] * 13 + 2 * np.sin(X[..., 1] * 6 + sem)); d = np.where(reg > 0, d * (1 - reg) + np.minimum(d, dm) * reg, d)
    v, f = malha(X, d, passo); c = np.tile(np.asarray(cor, float), (len(v), 1))
    if manto is not None:
        pl = (v - (q['ombroE'] + [0, .02, 0])) @ N([1.0, .55, -.1]); r = (np.clip(pl / .05 + 4.0, 0, 1) * np.clip((v[:, 1] - ho[1] - .29) / .02, 0, 1))[:, None]; c = c * (1 - r) + np.asarray(manto) * r
    lin = np.exp(-((v[:, 1] - cin[1] - .015) / .018)**2)[:, None] * (np.abs(v[:, :1] - cin[0]) < .28); c = c * (1 - .55 * lin); partes = [(v, f, c)]
    # cabeça
    R, cb = q['Rc'], q['cab'] + q['Rc'] @ np.array([0, .085, .012]); lo, hi = cb - [.3, .52, .3], cb + [.3, .26, .3]; X = grade(lo, hi, .0085 * mp)
    if veu is not None:
        d = elip(X, cb + R @ np.array([0, .022, -.018]), (.098, .128, .122), R); d = su(d, cone(X, cb + R @ np.array([0, .0, -.05]), om + [0, .0, -.075], .095, .16), .06); d = su(d, cone(X, q['ombroE'] * .6 + om * .4 + [0, .015, 0], q['ombroD'] * .6 + om * .4 + [0, .015, 0], .085, .085), .07)
        d += .006 * np.sin(np.arctan2(X[..., 0] - cb[0], -(X[..., 2] - cb[2])) * 13 + X[..., 1] * 5); d = np.maximum(d, -elip(X, cb + R @ np.array([0, -.012, .105]), (.072, .118, .085), R)); d = np.maximum(d, om[1] - .16 - X[..., 1] - .10 * np.abs(X[..., 0] - om[0])); v, f = malha(X, d, .0085 * mp); partes.append((v, f, veu))
    else:
        d = elip(X, cb + R @ np.array([0, .03, -.02]), (.088, .112, .108), R); d = su(d, cone(X, cb + R @ np.array([0, -.01, -.055]), pes + [0, .02, -.055], .07, .05), .05); d += .004 * np.sin(X[..., 0] * 120 + X[..., 1] * 60); d = np.maximum(d, -elip(X, cb + R @ np.array([0, -.03, .10]), (.078, .10, .085), R)); v, f = malha(X, d, .0085 * mp); partes.append((v, f, cabelo))
    if barba:
        d = cone(X, cb + R @ np.array([0, -.075, .06]), cb + R @ np.array([0, -.075 - .10 * barba, .068 - .01 * barba]), .055, .022); d += .004 * np.sin(X[..., 0] * 150 + X[..., 1] * 40); v, f = malha(X, d, .0085 * mp); partes.append((v, f, (.32, .30, .28) if barba > 1 else cabelo))
    # pele: cabeça, mãos e pés
    ok = np.zeros(len(V), bool)
    for b, vs in W.items():
        if b in B and (b in ('head', 'neck03', 'neck02') or any(s in b for s in ('wrist', 'finger', 'metacarp', 'foot', 'toe', 'eye', 'orb', 'lev', 'oculi', 'oris', 'risor', 'tongue', 'jaw', 'temporal', 'special', 'lowerarm02'))): ok[[int(x[0]) for x in vs if x[1] > .3]] = 1
    ff = F[ok[F].all(1)]; u, inv = np.unique(ff, return_inverse=True); partes.append((o[u], inv.reshape(-1, 3), pele)); return grava(nome, partes)

def nu(nome, p, cor): o, _ = pose(p); u, inv = np.unique(F, return_inverse=True); return grava(nome, [(o[u], inv.reshape(-1, 3), cor)])

BX = {'bracoE': [.16, -1, .02], 'anteE': [.10, -1, .16], 'maoE': [.05, -1, .15], 'bracoD': [-.16, -1, .02], 'anteD': [-.10, -1, .16], 'maoD': [-.05, -1, .15], 'coxaE': [.06, -1, .0], 'pernaE': [.0, -1, -.02], 'coxaD': [-.06, -1, 0], 'pernaD': [0, -1, -.02]}
def P(**k): r = dict(BX); r.update(k); return r
CAJ = dict(bracoD=[-.25, -.85, .35], anteD=[-.15, .25, 1], maoD=[-.1, .3, 1])
def anda(f, **k):
    a = 2 * np.pi * f; s = np.sin(a); jo = lambda x: max(0, np.cos(x)) * .75
    r = P(coxaE=[.05, -1, .42 * s], pernaE=[0, -1, .42 * s - .12 - jo(a)], coxaD=[-.05, -1, -.42 * s], pernaD=[0, -1, -.42 * s - .12 - jo(a + np.pi)], bracoE=[.15, -1, -.28 * s], anteE=[.08, -1, -.28 * s + .25], curva=6); r.update(k); return r
LA, TERRA, CRU, AZUL, VINHO, CINZA = (.62, .53, .42), (.36, .26, .19), (.74, .68, .58), (.22, .26, .33), (.36, .19, .16), (.40, .37, .34)
FAZ = {
 'velho': lambda: vestido('velho', P(**CAJ, curva=9, cabeca=4), CRU, TERRA, barba=1.7, veu=CRU, sem=1),
 'homem': lambda: vestido('homem', P(), LA, TERRA, barba=.8, sem=2), 'mulher': lambda: vestido('mulher', P(anteE=[-.45, -.35, 1], anteD=[.45, -.35, 1]), VINHO, AZUL, veu=AZUL, barra=.05, sem=3),
 'jovem': lambda: vestido('jovem', P(vira=25), TERRA, None, sem=4), 'pastor': lambda: vestido('pastor', P(**CAJ), CINZA, LA, veu=LA, barba=.6, sem=5),
 'orando': lambda: vestido('orando', P(bracoE=[.75, .25, .35], anteE=[.35, 1, .25], maoE=[.1, 1, .1], bracoD=[-.75, .25, .35], anteD=[-.35, 1, .25], maoD=[-.1, 1, .1], cabeca=-24, curva=-5), CRU, TERRA, barba=1.6, sem=6),
 'ajoelhado': lambda: vestido('ajoelhado', P(coxaE=[.1, -1, .18], pernaE=[0, -.05, -1], coxaD=[-.1, -1, .18], pernaD=[0, -.05, -1], peE=[0, -.2, -1], peD=[0, -.2, -1], bracoE=[.1, -.8, .6], anteE=[-.25, -.1, 1], bracoD=[-.1, -.8, .6], anteD=[.25, -.1, 1], curva=30, cabeca=20), LA, None, barba=.7, sem=7),
 'sentado': lambda: vestido('sentado', P(coxaE=[.35, -.1, 1], pernaE=[-.5, -.75, .1], coxaD=[-.35, -.1, 1], pernaD=[.5, -.75, .1], bracoE=[.2, -.9, .5], anteE=[-.2, -.3, 1], bracoD=[-.2, -.9, .5], anteD=[.2, -.3, 1], curva=20, cabeca=8), LA, TERRA, veu=CRU, barba=1.2, sem=8),
 'sentada': lambda: vestido('sentada', P(coxaE=[.35, -.1, 1], pernaE=[-.5, -.75, .1], coxaD=[-.35, -.1, 1], pernaD=[.5, -.75, .1], bracoE=[.2, -.9, .5], anteE=[-.4, -.3, 1], bracoD=[-.2, -.9, .5], anteD=[.4, -.3, 1], curva=18, cabeca=6), VINHO, AZUL, veu=AZUL, sem=9),
 'aponta': lambda: vestido('aponta', P(bracoD=[-.35, .15, 1], anteD=[-.2, .22, 1], maoD=[-.2, .2, 1]), CRU, VINHO, barba=1, sem=10),
 'barro': lambda: nu('barro', P(deita=-90, bracoE=[.30, 0, 1], anteE=[.16, 0, 1], maoE=[.1, 0, 1], bracoD=[-.30, 0, 1], anteD=[-.16, 0, 1], maoD=[-.1, 0, 1], coxaE=[.10, 0, 1], pernaE=[.03, 0, 1], coxaD=[-.10, 0, 1], pernaD=[-.03, 0, 1], peE=[.2, .6, .8], peD=[-.2, .6, .8]), (.42, .27, .18)),
 'forma': lambda: nu('forma', P(cabeca=-6), (.40, .26, .18)),
}
for i in range(16):
    FAZ['anda%02d' % i] = lambda i=i: vestido('anda%02d' % i, anda(i / 16, **CAJ, curva=9), CRU, TERRA, veu=CRU, barba=1.2, sem=1); FAZ['andam%02d' % i] = lambda i=i: vestido('andam%02d' % i, anda(i / 16, anteE=[-.4, -.35, 1], bracoE=[.15, -1, .1], anteD=[.4, -.35, 1], bracoD=[-.15, -1, .1]), VINHO, AZUL, veu=AZUL, barra=.05, sem=3)
    FAZ['costas%02d' % i] = lambda i=i: vestido('costas%02d' % i, anda(1 - i / 16, bracoE=[.3, .1, -.6], anteE=[.1, .55, -.6], maoE=[0, .5, -.6], bracoD=[-.3, .1, -.6], anteD=[-.1, .55, -.6], maoD=[0, .5, -.6], curva=3), LA, None, barba=.6, sem=2)

# capítulos 11 a 20
OCRE, AREIA, LINHO, PURP = (.52, .36, .22), (.68, .58, .44), (.78, .74, .67), (.33, .19, .19)
OMBRO = dict(bracoD=[-.45, .35, .5], anteD=[.35, .8, -.1], maoD=[.5, .5, -.1], bracoE=[.45, .35, .5], anteE=[-.35, .8, -.1], maoE=[-.5, .5, -.1])
JOE = dict(coxaE=[.1, -1, .18], pernaE=[0, -.05, -1], coxaD=[-.1, -1, .18], pernaD=[0, -.05, -1], peE=[0, -.2, -1], peD=[0, -.2, -1])
CAD_ = dict(coxaE=[.16, -.05, 1], pernaE=[.03, -1, .05], coxaD=[-.16, -.05, 1], pernaD=[-.03, -1, .05])
FAZ.update({
 'hagar': lambda: vestido('hagar', P(anteE=[-.45, -.2, 1], anteD=[.45, -.25, 1], cabeca=6), OCRE, None, veu=AREIA, barra=.05, sem=11, barriga=1),
 'hagarj': lambda: vestido('hagarj', P(**JOE, bracoE=[.1, -.8, .6], anteE=[-.25, -.1, 1], bracoD=[-.1, -.8, .6], anteD=[.25, -.1, 1], curva=20, cabeca=8), OCRE, None, veu=AREIA, sem=12, barriga=.9),
 'hagaro': lambda: vestido('hagaro', P(bracoE=[.7, .3, .4], anteE=[.3, 1, .25], maoE=[.1, 1, .1], bracoD=[-.7, .3, .4], anteD=[-.3, 1, .25], maoD=[-.1, 1, .1], cabeca=-24, curva=-5), OCRE, None, veu=AREIA, barra=.05, sem=13, barriga=1),
 'prostrado': lambda: vestido('prostrado', P(coxaE=[.14, -.42, .9], pernaE=[0, -.02, -1], coxaD=[-.14, -.42, .9], pernaD=[0, -.02, -1], peE=[0, -.1, -1], peD=[0, -.1, -1], curva=124, cabeca=2, bracoE=[.30, -.42, .9], anteE=[-.10, -.10, 1], maoE=[0, -.05, 1], bracoD=[-.30, -.42, .9], anteD=[.10, -.10, 1], maoD=[0, 0, 1]), CRU, TERRA, veu=CRU, barba=1.2, sem=14),
 'olha': lambda: vestido('olha', P(**CAJ, cabeca=-34, curva=-7), CRU, TERRA, veu=CRU, barba=1.7, sem=1),
 'oferece': lambda: vestido('oferece', P(bracoE=[.22, -.75, .6], anteE=[-.12, .18, 1], maoE=[0, .1, 1], bracoD=[-.22, -.75, .6], anteD=[.12, .18, 1], maoD=[0, .1, 1]), LINHO, PURP, barba=1.3, sem=15, cabelo=(.16, .14, .13)),
 'reiaponta': lambda: vestido('reiaponta', P(bracoD=[-.35, .05, 1], anteD=[-.2, .1, 1], maoD=[-.2, .1, 1]), PURP, (.52, .42, .26), barba=1.1, sem=16),
 'reisenta': lambda: vestido('reisenta', P(**CAD_, bracoE=[.25, -.9, .4], anteE=[-.05, -.35, 1], bracoD=[-.25, -.9, .4], anteD=[.05, -.35, 1], curva=8, cabeca=8), PURP, (.52, .42, .26), barba=1.1, sem=17),
 'sentacad': lambda: vestido('sentacad', P(**CAD_, bracoE=[.25, -.9, .4], anteE=[-.2, -.15, 1], bracoD=[-.25, -.9, .4], anteD=[.2, -.15, 1], curva=12, cabeca=6), LINHO, LA, barba=.8, sem=18),
 'sarari': lambda: vestido('sarari', P(bracoD=[-.25, -.8, .55], anteD=[.40, .95, .35], maoD=[.3, 1, -.1], bracoE=[.2, -.9, .3], anteE=[-.7, -.05, .8], curva=12, cabeca=10, vira=20), VINHO, AZUL, veu=AZUL, barra=.05, sem=19),
 'multi0': lambda: vestido('multi0', anda(.1, **CAJ), CRU, TERRA, veu=CRU, barba=1, sem=1), 'multi1': lambda: vestido('multi1', anda(.6), LA, TERRA, barba=.8, sem=2),
 'multi2': lambda: vestido('multi2', anda(.35, anteE=[-.4, -.35, 1], anteD=[.4, -.35, 1]), VINHO, AZUL, veu=AZUL, barra=.05, sem=3), 'multi3': lambda: vestido('multi3', anda(.85), CINZA, (.42, .22, .12), barba=.6, sem=5),
 'servo': lambda: vestido('servo', P(anteE=[-.3, -.1, 1], anteD=[.3, -.1, 1]), LINHO, None, sem=20),
})
def corre(f, **k):
    a = 2 * np.pi * f; s = np.sin(a); jo = lambda x: max(0, np.cos(x)) * 1.5
    r = P(coxaE=[.05, -1, .80 * s + .1], pernaE=[0, -1, .62 * s - .35 - jo(a)], coxaD=[-.05, -1, -.80 * s + .1], pernaD=[0, -1, -.62 * s - .35 - jo(a + np.pi)], bracoE=[.18, -1, -.7 * s], anteE=[-.05, -.25, 1], bracoD=[-.18, -1, .7 * s], anteD=[.05, -.25, 1], curva=20, cabeca=-6); r.update(k); return r
for i in range(16):
    f = i / 16
    FAZ['carrega%02d' % i] = lambda i=i: vestido('carrega%02d' % i, anda(i / 16, **OMBRO, curva=10), LA, None, barba=.7, sem=2, barra=.22)
    FAZ['soldado%02d' % i] = lambda i=i: vestido('soldado%02d' % i, anda(i / 16, **CAJ, curva=7), TERRA, (.24, .17, .12), barba=.8, sem=5, barra=.24)
    FAZ['homema%02d' % i] = lambda i=i: vestido('homema%02d' % i, anda(i / 16), CINZA, TERRA, barba=.8, sem=7, barra=.14)
    FAZ['corre%02d' % i] = lambda i=i: vestido('corre%02d' % i, corre(i / 16), LA, TERRA, barba=.9, sem=2, barra=.22)
    FAZ['correm%02d' % i] = lambda i=i: vestido('correm%02d' % i, corre(i / 16), VINHO, AZUL, veu=AZUL, sem=3, barra=.14)
    FAZ['hagara%02d' % i] = lambda i=i: vestido('hagara%02d' % i, anda(i / 16, anteE=[-.45, -.25, 1], bracoE=[.15, -1, .1], anteD=[.45, -.3, 1], bracoD=[-.15, -1, .1], cabeca=8), OCRE, None, veu=AREIA, barra=.05, sem=11, barriga=1)
    FAZ['visita%02d' % i] = lambda i=i: vestido('visita%02d' % i, anda(i / 16), LINHO, (.70, .62, .50), veu=LINHO, barba=.8, sem=21)

# ------------------------------------------------------------ animais (metros; olham para +z)
def bicho(nome, s, f):
    """s: partes do corpo (a, b, r1, r2), pernas (x, z, alto, r), cor; f: fase do passo"""
    L = s['c']; lo = np.min([np.minimum(a, b) - max(r, q) for a, b, r, q in L], 0) - .12; hi = np.max([np.maximum(a, b) + max(r, q) for a, b, r, q in L], 0) + .12; lo[1] = -.02; lo[2] -= .25; hi[2] += .15
    lo = lo - .22 * s['h'] * np.array([1, 0, 1]); hi = hi + .22 * s['h'] * np.array([1, .3, 1]); p = max((hi - lo).max() / 190, .008); X = grade(lo, hi, p); d = None; k = s.get('k', .08) * s['h']
    for a, b, r, q in L: e = cone(X, a, b, r, q); d = e if d is None else su(d, e, k)
    for i, (x, z, h, r) in enumerate(s['p']):
        a = 2 * np.pi * (f + (0, .5, .75, .25)[i]); t = np.sin(a) * s.get('passo', .34); dob = max(0, np.cos(a)) * .45; tr = z < 0
        m = h * .52; j = np.array([x, h - m * np.cos(t), z + m * np.sin(t)]); t2 = t - dob if not tr else t - dob * .8; e = j + np.array([0, -(h - m) * np.cos(t2), (h - m) * np.sin(t2)]); e[1] = max(e[1], r * .55)
        g_ = su(cone(X, [x, h + r, z], j, r * 1.55, r * .95), cone(X, j, e, r * .85, r * .68), r * .5); g_ = su(g_, cone(X, e, e + [0, 0, r * .7], r * .78, r * .6), r * .5); d = su(d, g_, k * .8)
    for e in s.get('fino', []): d = su(d, cone(X, *e), .02 * s['h'])
    if 'pelo' in s: a_, q_ = s['pelo']; d += a_ * (np.sin(X[..., 0] * q_ + 2 * np.sin(X[..., 1] * q_ * .7)) * np.sin(X[..., 1] * q_ * 1.1 + X[..., 2] * q_ * .5) * np.sin(X[..., 2] * q_)) * np.clip((X[..., 1] - s['h'] * .45) / .1, 0, 1)
    v, f_ = malha(X, d, p); c = np.asarray(s['cor']) * (1 + .18 * np.sin(v[:, :1] * 9 + 3 * np.sin(v[:, 2:] * 5)) * .5) * np.clip(.55 + v[:, 1:2] / s['h'] * .6, 0, 1.1); return grava(nome, [(v, f_, c)])
A = np.array
BI = {
 'ovelha': dict(h=.75, k=.12, cor=(.72, .67, .58), pelo=(.007, 34), c=[(A([0, .58, -.28]), A([0, .60, .26]), .21, .20), (A([0, .66, .30]), A([0, .82, .46]), .12, .085), (A([0, .83, .46]), A([0, .74, .64]), .075, .045)], fino=[([.05, .84, .44], [.15, .80, .42], .028, .015), ([-.05, .84, .44], [-.15, .80, .42], .028, .015), ([0, .56, -.48], [0, .36, -.54], .035, .02)], p=[(.10, .22, .44, .04), (-.10, .22, .44, .04), (.10, -.24, .44, .042), (-.10, -.24, .44, .042)]),
 'boi': dict(h=1.45, cor=(.34, .20, .12), c=[(A([0, 1.05, -.62]), A([0, 1.02, .0]), .30, .34), (A([0, 1.02, 0]), A([0, 1.10, .55]), .34, .31), (A([0, 1.2, .62]), A([0, 1.36, .98]), .22, .16), (A([0, 1.38, 1.0]), A([0, 1.14, 1.30]), .125, .085)], fino=[([.08, 1.48, .98], [.34, 1.60, 1.02], .04, .025), ([.34, 1.60, 1.02], [.42, 1.84, 1.08], .025, .008), ([-.08, 1.48, .98], [-.34, 1.60, 1.02], .04, .025), ([-.34, 1.60, 1.02], [-.42, 1.84, 1.08], .025, .008), ([0, 1.24, -.88], [0, .55, -.98], .035, .022), ([.1, 1.42, .95], [.27, 1.36, .92], .04, .02), ([-.1, 1.42, .95], [-.27, 1.36, .92], .04, .02)], p=[(.17, .48, .78, .075), (-.17, .48, .78, .075), (.17, -.62, .82, .08), (-.17, -.62, .82, .08)]),
 'elefante': dict(h=2.9, k=.07, passo=.24, cor=(.30, .28, .26), c=[(A([0, 2.0, -.95]), A([0, 2.05, .35]), .74, .80), (A([0, 2.15, .35]), A([0, 2.42, .95]), .74, .46), (A([0, 2.55, 1.15]), A([0, 2.30, 1.45]), .46, .30), (A([0, 2.2, 1.55]), A([0, 1.45, 1.78]), .24, .16), (A([0, 1.45, 1.78]), A([0, .65, 1.72]), .16, .10), (A([0, .65, 1.72]), A([0, .38, 1.92]), .10, .07)], fino=[([.24, 2.05, 1.5], [.30, 1.62, 1.95], .06, .045), ([.30, 1.62, 1.95], [.28, 1.66, 2.25], .045, .012), ([-.24, 2.05, 1.5], [-.30, 1.62, 1.95], .06, .045), ([-.30, 1.62, 1.95], [-.28, 1.66, 2.25], .045, .012), ([.45, 2.65, .98], [.86, 2.42, .72], .20, .20), ([.72, 2.4, .78], [.78, 1.92, .74], .24, .11), ([-.45, 2.65, .98], [-.86, 2.42, .72], .20, .20), ([-.72, 2.4, .78], [-.78, 1.92, .74], .24, .11), ([.42, 2.35, .92], [.62, 2.0, .80], .24, .20), ([-.42, 2.35, .92], [-.62, 2.0, .80], .24, .20), ([0, 2.2, -1.62], [0, 1.2, -1.75], .05, .03)], p=[(.38, .62, 1.55, .20), (-.38, .62, 1.55, .20), (.38, -1.0, 1.5, .21), (-.38, -1.0, 1.5, .21)]),
 'leao': dict(h=1.1, cor=(.60, .43, .24), c=[(A([0, .78, -.62]), A([0, .74, .1]), .17, .19), (A([0, .74, .1]), A([0, .80, .45]), .19, .21), (A([0, .74, .50]), A([0, .80, .62]), .22, .22), (A([0, .90, .52]), A([0, 1.10, .72]), .24, .27), (A([0, 1.14, .86]), A([0, 1.05, 1.14]), .15, .095)], fino=[([.12, 1.36, .78], [.15, 1.42, .77], .045, .03), ([-.12, 1.36, .78], [-.15, 1.42, .77], .045, .03), ([0, .82, -.76], [0, .45, -1.1], .032, .022), ([0, .45, -1.1], [0, .52, -1.34], .022, .045)], p=[(.12, .42, .62, .062), (-.12, .42, .62, .062), (.11, -.60, .62, .068), (-.11, -.60, .62, .068)]),
 'girafa': dict(h=4.4, k=.035, passo=.26, cor=(.62, .45, .25), c=[(A([0, 2.2, -.6]), A([0, 2.45, .45]), .36, .42), (A([0, 2.6, .55]), A([0, 3.4, .95]), .26, .15), (A([0, 3.4, .95]), A([0, 4.25, 1.25]), .15, .11), (A([0, 4.32, 1.25]), A([0, 4.12, 1.62]), .12, .065)], fino=[([.05, 4.4, 1.24], [.07, 4.6, 1.2], .025, .03), ([-.05, 4.4, 1.24], [-.07, 4.6, 1.2], .025, .03), ([.08, 4.38, 1.2], [.24, 4.4, 1.12], .035, .015), ([-.08, 4.38, 1.2], [-.24, 4.4, 1.12], .035, .015), ([0, 2.3, -.95], [0, 1.4, -1.05], .03, .02)], p=[(.18, .42, 1.95, .075), (-.18, .42, 1.95, .075), (.18, -.6, 1.85, .08), (-.18, -.6, 1.85, .08)]),
 'camelo': dict(h=2.1, k=.05, passo=.30, cor=(.55, .40, .25), c=[(A([0, 1.45, -.6]), A([0, 1.48, .4]), .31, .33), (A([0, 1.7, -.12]), A([0, 1.98, -.10]), .28, .12), (A([0, 1.45, .55]), A([0, 1.35, .95]), .2, .13), (A([0, 1.35, .95]), A([0, 2.02, 1.25]), .13, .095), (A([0, 2.08, 1.25]), A([0, 1.95, 1.62]), .11, .07)], fino=[([.06, 2.18, 1.24], [.10, 2.27, 1.2], .03, .015), ([-.06, 2.18, 1.24], [-.10, 2.27, 1.2], .03, .015), ([0, 1.5, -.92], [0, .95, -1.0], .03, .02)], p=[(.17, .42, 1.2, .072), (-.17, .42, 1.2, .072), (.17, -.6, 1.2, .076), (-.17, -.6, 1.2, .076)]),
 'cervo': dict(h=1.35, k=.05, cor=(.45, .29, .17), c=[(A([0, .98, -.45]), A([0, .98, .32]), .18, .20), (A([0, 1.05, .4]), A([0, 1.42, .62]), .13, .075), (A([0, 1.47, .63]), A([0, 1.38, .88]), .08, .042)], fino=[([.05, 1.55, .6], [.2, 1.85, .5], .018, .014), ([.2, 1.85, .5], [.22, 2.1, .62], .014, .007), ([.13, 1.7, .55], [.16, 1.86, .74], .013, .006), ([-.05, 1.55, .6], [-.2, 1.85, .5], .018, .014), ([-.2, 1.85, .5], [-.22, 2.1, .62], .014, .007), ([-.13, 1.7, .55], [-.16, 1.86, .74], .013, .006), ([.05, 1.5, .6], [.18, 1.52, .55], .025, .012), ([-.05, 1.5, .6], [-.18, 1.52, .55], .025, .012)], p=[(.10, .3, .82, .04), (-.10, .3, .82, .04), (.10, -.44, .84, .044), (-.10, -.44, .84, .044)]),
 'burro': dict(h=1.2, k=.06, passo=.32, cor=(.36, .31, .27), c=[(A([0, .84, -.42]), A([0, .82, .28]), .21, .21), (A([0, .92, .34]), A([0, 1.16, .60]), .15, .10), (A([0, 1.20, .62]), A([0, 1.02, .92]), .11, .062), (A([.27, .82, -.22]), A([.27, .82, .16]), .15, .15), (A([-.27, .82, -.22]), A([-.27, .82, .16]), .15, .15)], fino=[([.05, 1.30, .58], [.10, 1.54, .54], .034, .012), ([-.05, 1.30, .58], [-.10, 1.54, .54], .034, .012), ([0, .92, -.62], [0, .48, -.72], .025, .03)], p=[(.11, .28, .64, .048), (-.11, .28, .64, .048), (.11, -.42, .66, .052), (-.11, -.42, .66, .052)]),
}
for b in BI:
    for i in range(12): FAZ['%s%02d' % (b, i)] = lambda b=b, i=i: bicho('%s%02d' % (b, i), BI[b], i / 12)
def ave(nome, cor):
    X = grade([-.12, -.1, -.3], [.12, .14, .24], .004); d = su(elip(X, (0, 0, 0), (.055, .055, .125)), elip(X, (0, .03, .125), (.032, .034, .04)), .05); d = su(d, cone(X, (0, .024, .155), (0, .018, .185), .010, .003), .008); d = su(d, elip(X, (0, .004, -.17), (.045, .009, .09)), .05); v, f = malha(X, d, .004); return grava(nome, [(v, f, cor)])
FAZ['ave_pomba'] = lambda: ave('ave_pomba', (.92, .90, .87)); FAZ['ave_corvo'] = lambda: ave('ave_corvo', (.03, .03, .04))
def baleia():
    X = grade([-1.6, -1.6, -8], [1.6, 1.6, 6], .07); d = elip(X, (0, 0, 1), (1.15, 1.05, 4.2)); d = su(d, cone(X, (0, .05, -2), (0, .15, -6.3), .75, .16), .8); a = X.copy(); 
    for s in (1, -1):
        for i in range(7): q = i / 6; d = su(d, elip(X, (s * (.10 + 1.55 * q), .15, -6.45 - .15 * q - .75 * q * q), (.26, .07, .42 * (1 - .72 * q))), .10)
    d += .02 * np.clip(-X[..., 1], 0, 1) * np.sin(X[..., 0] * 26) * (X[..., 2] > 0); 
    for s in (1, -1): d = su(d, cone(X, (s * .95, -.45, 2.2), (s * 1.5, -.9, .6), .22, .06), .2)
    v, f = malha(X, d, .07); return grava('baleia', [(v, f, np.where(v[:, 1:2] < -.35, .5, .10) * np.array([.9, 1, 1.08]))])
FAZ['baleia'] = baleia
def forma_m():
    o, q = pose(P(cabeca=-4, bracoE=[.10, -1, .05], bracoD=[-.10, -1, .05])); o[:, 0] *= .93; o *= .95; cb = (q['cab'] + [0, .085, .012]) * .95; X = grade(cb - [.25, .75, .3], cb + [.25, .25, .25], .009); d = elip(X, cb + [0, .03, -.02], (.092, .115, .112)); d = su(d, cone(X, cb + [0, -.02, -.06], cb + [0, -.55, -.10], .095, .085), .07); d += .008 * np.sin(X[..., 0] * 90 + 3 * np.sin(X[..., 1] * 7)); d = np.maximum(d, -elip(X, cb + [0, -.03, .10], (.078, .105, .085))); v, f = malha(X, d, .009); u, inv = np.unique(F, return_inverse=True); return grava('forma_m', [(o[u], inv.reshape(-1, 3), (.40, .26, .18)), (v, f, (.05, .035, .025))])
FAZ['forma_m'] = forma_m
def lamparina():
    X = grade([-.09, -.01, -.09], [.09, .07, .15], .0016); d = elip(X, (0, .024, 0), (.066, .026, .066)); d = su(d, cone(X, (0, .030, .045), (0, .040, .105), .022, .013), .03); d = np.maximum(d, -elip(X, (0, .046, 0), (.040, .022, .040))); d = np.maximum(d, -cone(X, (0, .050, .09), (0, .050, .125), .007, .007)); d = np.maximum(d, -X[..., 1]); d = gaussian_filter(d, .8); v, f = malha(X, d, .0016); return grava('lamparina', [(v, f, (.52, .33, .22))])
FAZ['lamparina'] = lamparina

def um(n):
    try: return FAZ[n]()
    except Exception as e: return n, repr(e)
if __name__ == '__main__':
    ns = sys.argv[3:] or list(FAZ)
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(um, ns): print(*r, end=' · ')
