"""Leva os rascunhos para NN.md, na pasta do livro. Guarda cabeçalho e tradução; troca a abertura e os passos que estiverem nos rascunhos.
Uso: python3 site/tools/monta_estudo.py 2      lê trabalho/rascunho/02a.txt, 02b.txt…   (Apocalipse 1: monta_estudo.py ap1 lê ap01a.txt, ap01b.txt…)

Formato do rascunho:
  @abertura                               (opcional) o texto que vem depois substitui a abertura do capítulo
  @ Título do passo | 2:4-7 | Pergunta?   abre um passo; o texto vem em seguida, com [2:4] no começo do comentário de cada versículo
Em {palavra|raiz|n|tradução}, a raiz pode vir na língua do livro, na forma de dicionário ou como está no versículo: {solo|אדמה|2|solo}, {testemunha|μάρτυς|3|testemunha}.
O programa acha o número dela no versículo, e avisa se houver dúvida.
Podem vir só alguns passos: os outros ficam como estão. Mas um passo novo não pode cortar um passo antigo pelo meio."""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import EST, LV, PRE, RASC, dado, grava, rd
from grego import nua

if len(sys.argv) != 2: sys.exit(__doc__)
n = '%02d' % int(sys.argv[1]); p = os.path.join(EST, n + '.md'); t = rd(p); fs = sorted(glob.glob(os.path.join(RASC, PRE + n + '[a-z].txt')))
if not fs: sys.exit('Nenhum rascunho em %s/%s*.txt' % (RASC, PRE + n))
W, RZ = (json.loads(rd(dado(x))) for x in ('texto', 'raizes')); fin = str.maketrans('ךםןףץ', 'כמנפצ'); con = (lambda s: re.sub('[^א-ת]', '', s).translate(fin)) if LV['lingua'] == 'he' else nua
V = re.findall(r'^(\d+:\d+) (.*)$', t, re.M); trad = dict(V); ordem = [v for v, _ in V]; erros = []
cab, corpo = t.split('\n\n', 1); abre, *velhos = re.split(r'^# ', corpo, flags=re.M)
nov = '\n'.join(rd(f) for f in fs); m = re.search(r'^@abertura\n(.*?)(?=^@ |\Z)', nov, re.M | re.S)
if m: abre = m.group(1).strip() + '\n\n'; nov = nov[:m.start()] + nov[m.end():]


def raiz(v):
    """{palavra|hebraico|n|tradução} -> {palavra|número|n|tradução}"""
    def f(m):
        a, h, q, tx = m.groups()
        if h.isdigit(): return m.group(0)
        c, ch = {}, con(h.split()[-1])
        for w, l, _ in W[v]:
            seg = w.split('/')
            for i, x in enumerate(l.split('/')):
                k = re.match(r'\d+', x.strip())
                if not k: continue
                k = k.group(); s = con(seg[i]) if i < len(seg) else ''
                nota = 0 if ch == con(RZ.get(k, '')) else 1 if ch in (s, con(w)) else 2 if len(ch) > 1 and ch in s else None   # forma de dicionário, palavra inteira, pedaço
                if nota is not None: c[k] = min(nota, c.get(k, 9))
        bons = [k for k in c if c[k] == min(c.values())]
        if len(bons) != 1: erros.append('%s: %s de %s; ponha o número de Strong' % (v, 'não achei a raiz' if not bons else 'mais de uma raiz (%s) serve' % ', '.join(bons), m.group(0))); return m.group(0)
        return '{%s|%s|%s|%s}' % (a, bons[0], q, tx)
    return f


passos = {}   # primeiro versículo -> texto do passo
for b in re.split(r'^@ ', nov, flags=re.M)[1:]:
    tl, com = b.split('\n', 1); vs = list(dict.fromkeys(re.findall(r'^\[(\d+:\d+)\]', com, re.M))); r = tl.split('|')[1].strip().replace('–', '-'); a, _, z = r.partition('-')
    z = z or a; z = z if ':' in z else a.split(':')[0] + ':' + z
    if a not in trad or z not in trad: erros.append('faixa que não existe: ' + tl); continue
    faixa = ordem[ordem.index(a):ordem.index(z) + 1]
    if vs != faixa: erros.append('%s: versículos sem comentário, sobrando ou fora de ordem: %s' % (tl.strip(), sorted(set(vs) ^ set(faixa)) or vs)); continue
    ls, v = [], faixa[0]
    for l in com.strip().split('\n'):
        m = re.match(r'^\[(\d+:\d+)\]', l); v = m.group(1) if m else v; ls.append(re.sub(r'\{([^|{}#]+)\|([^|{}]+)\|(\d+)\|([^{}]+)\}', raiz(v), l))
    passos[a] = (faixa, '# %s\n%s\n~~~\n%s\n' % (tl.strip(), '\n'.join('%s %s' % (x, trad[x]) for x in faixa), '\n'.join(ls).strip()))
tomados = {x for f, _ in passos.values() for x in f}
for b in velhos:
    f = re.findall(r'^(\d+:\d+) ', b.split('~~~')[0], re.M)
    if not set(f) & tomados: passos[f[0]] = (f, '# ' + b.strip() + '\n')
    elif set(f) - tomados: erros.append('o passo antigo "%s" ficaria cortado: falta comentário novo para %s' % (b.split('|')[0].strip(), ', '.join(x for x in f if x not in tomados)))
fim = [passos[k] for k in sorted(passos, key=ordem.index)]
if [x for f, _ in fim for x in f] != ordem and not erros: erros.append('os passos não cobrem o capítulo na ordem')
if erros: sys.exit('NADA FOI GRAVADO\n  ' + '\n  '.join(erros))
novo = cab + '\n\n' + abre.strip() + '\n\n' + '\n'.join(x for _, x in fim); grava(p, novo); print(n, len(novo.split()), 'palavras,', len(fim), 'passos,', len(tomados), 'versículos vindos do rascunho')
