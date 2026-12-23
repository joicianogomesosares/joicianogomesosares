"""Monta o site em site/dist/ (index.html + img/ + fonts/).

Lê genesis/estudo/NN.md (texto e comentário), NN-dossie.md (dossiês), lexico.txt e o texto hebraico
(site/dados/gn1-10_wlc.json). Uso: python3 site/tools/build.py
"""
import base64, collections, glob, html, json, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from hebraico import translit, morf, limpa

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE, EST = os.path.join(ROOT, 'site'), os.path.join(ROOT, 'genesis', 'estudo')
rd = lambda p: open(p, encoding='utf-8').read()

# ------------------------------------------------------------- léxico e hebraico
LEX = {}
for l in rd(os.path.join(EST, 'lexico.txt')).split('\n'):
    if '|' in l and not l.startswith('#'):
        f = l.split('|')
        LEX[f[0]] = (f[1], f[2] if len(f) > 2 else '')
WLC = json.loads(rd(os.path.join(SITE, 'dados', 'gn1-10_wlc.json')))
occ, HEB, forms = collections.defaultdict(list), {}, {}
for ref, ws in WLC.items():
    row = []
    for w, lem, m in ws:
        ids = [re.match(r'\d+', p.strip()).group() if re.match(r'\d+', p.strip()) else p.strip() for p in lem.split('/')]
        main = [i for i in ids if i.isdigit()]
        for i in main:
            if ref not in occ[i]: occ[i].append(ref)
        row.append([limpa(w), translit(w, lem), ids, morf(m)])
    HEB[ref] = row
STRONG = json.loads(rd(os.path.join(SITE, 'dados', 'raizes.json')))

BOOKS = set('Gn Êx Lv Nm Dt Js Jz Rt Sm Rs Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm Co Gl Ef Fp Cl Ts Tm Tt Fm Hb Tg Pe Jd Ap Sb'.split())
REF = re.compile(r'(?P<b>(?:[1-3] )?[A-ZÊ][a-zóêãíx]{1,2} )?(?P<c>\d{1,2}):(?P<v>\d{1,3})')
errors = []


def inline(t, refs=True):
    """markdown mínimo + {palavra|lema} + links de referência"""
    hold = []
    def keep(h):
        hold.append(h); return '\x00%d\x00' % (len(hold) - 1)
    def term(m):
        w, n = m.group(1), m.group(2)
        if n not in occ: errors.append('lema fora de Gn 1–10: %s|%s' % (w, n)); return '*%s*' % w
        return keep('<button class="t" data-l="%s">%s</button>' % (n, html.escape(w, quote=False).replace("'", '’')))
    t = re.sub(r'\{([^|{}]+)\|(\d+)\}', term, t)
    if refs:
        cur = [None]
        def ref(m):
            b, c, v = m.group('b'), int(m.group('c')), int(m.group('v'))
            pre, tag = '', (b or '').split()
            pos = m.start()
            seg = t[last[0]:pos]
            if re.search(r'[).]|\.\s', seg): cur[0] = None
            last[0] = m.end()
            if tag:
                if tag[-1] in BOOKS: cur[0] = tag[-1]
                else: pre = b; b = None
            book = cur[0] or 'Gn'
            core = m.group(0)[len(pre):]
            key = '%d:%d' % (c, v)
            if book == 'Gn' and key in HEB:
                return pre + keep('<a class="r" data-v="%s" href="#g%d-%s">%s</a>' % (key, page_of(key), key.replace(':', '-'), core.replace(' ', '&nbsp;')))
            return pre + (keep(core.replace(' ', '&nbsp;')) if tag else core)
        last = [0]
        t = REF.sub(ref, t)
    t = html.escape(t, quote=False)
    # apóstrofos de transliteração (dentro de itálico) não são aspas
    t = re.sub(r'(?<!\*)\*(?!\*)([^*]+)\*(?!\*)', lambda m: '*' + m.group(1).replace("'", '’') + '*', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'\*(.+?)\*', r'<em>\1</em>', t)
    t = aspas(t)
    return re.sub('\x00(\\d+)\x00', lambda m: hold[int(m.group(1))], t)


def aspas(t):
    ab = r'(^|[\s(\[—“]|<(?:strong|em)>)'
    t = re.sub(ab + '"', r'\1“', t)
    t = t.replace('"', '”')
    t = re.sub(ab + r"'(?=\w)", r'\1‘', t)
    return t.replace("'", '’')


def dims(k):
    from PIL import Image
    try: return Image.open(os.path.join(SITE, 'img', k + '.jpg')).size
    except Exception: return (4, 3)


def page_of(key):
    c, v = map(int, key.split(':'))
    return 1 if c == 2 and v <= 3 else c


def blocks(txt, start=None):
    """parágrafos do comentário -> html, com rótulos de versículo na margem"""
    out = []
    for p in re.split(r'\n\s*\n', txt.strip()):
        p = p.strip()
        if not p: continue
        m = re.match(r'^\[\[(fig|img):([a-z0-9_]+)(?:\|(.*))?\]\]$', p, re.S)
        if m:
            if m.group(1) == 'fig': out.append('<div class="fig" data-fig="%s"></div>' % m.group(2))
            else:
                if not os.path.exists(os.path.join(SITE, 'img', m.group(2) + '.jpg')): errors.append('imagem ausente ' + m.group(2))
                out.append('<figure class="obra"><img loading="lazy" src="img/%s.jpg" %s alt="%s"><figcaption>%s</figcaption></figure>' % (m.group(2), 'width="%d" height="%d"' % dims(m.group(2)), html.escape(m.group(3)), inline(m.group(3), False)))
            continue
        if p.startswith('## '): out.append('<h3>%s</h3>' % inline(p[3:], False)); continue
        if p.startswith('### '): out.append('<h4>%s</h4>' % inline(p[4:], False)); continue
        if p.startswith('> '): out.append('<blockquote>%s</blockquote>' % inline(p[2:])); continue
        m = re.match(r'^\[(\d+:\d+)\]\s*(.*)$', p, re.S)
        lab = ''
        if m:
            k = m.group(1)
            if k not in HEB: errors.append('versículo inexistente ' + k)
            lab = '<a class="vm" data-v="%s" href="#g%d-%s">%s</a>' % (k, page_of(k), k.replace(':', '-'), k); p = m.group(2)
        out.append('<p%s>%s%s</p>' % (' class="cv" id="c%s"' % m.group(1).replace(':', '-') if m else '', lab, inline(p.replace('\n', ' '))))
    return ''.join(out)


LENTES = {'fontes': 'Leituras', 'vizinhos': 'Povos vizinhos', 'arqueologia': 'Arqueologia', 'manuscritos': 'Manuscritos', 'judaismo': 'Judaísmo', 'cristianismo': 'Cristianismo', 'isla': 'Islã',
          'filosofia': 'Filosofia', 'ciencia': 'Ciência', 'recepcao': 'Arte e recepção', 'mulher': 'A mulher', 'relatos': 'Os dois relatos', 'gnosticos': 'Gnosticismo', 'direito': 'Direito', 'numeros': 'Os números',
          'segundotemplo': 'Livro de Enoque', 'composicao': 'Composição', 'canaa': 'Escravidão e Brasil', 'racismo': 'Racismo', 'autoria': 'Autoria e data', 'mundo': 'História', 'modos': 'Modos de ler', 'sozinhos': 'Gênero'}


def dossie(path):
    t = rd(path)
    meta = dict(re.findall(r'^(title|thesis): (.*)$', t, re.M))
    secs = []
    for m in re.finditer(r'^# ([a-z]+) \| (.*?)\n(.*?)(?=^# |\Z)', t, re.S | re.M):
        body = m.group(3)
        if m.group(1) == 'fontes' and '\n**' in body.strip():
            body = re.sub(r'\n(?=\*\*)', '\n\n', body)
        body = re.sub(r'(?<!\n)\n(?!\n)', ' ', body.strip())
        secs.append({'id': m.group(1), 'lente': LENTES[m.group(1)], 't': inline(m.group(2), False), 'h': blocks(body), 'n': len(body.split())})
    return meta, secs


def capitulo(path):
    t = rd(path)
    head, body = t.split('\n\n', 1)
    meta = dict(l.split(': ', 1) for l in head.split('\n') if ': ' in l)
    parts = re.split(r'^# ', body, flags=re.M)
    cenas, seen = [], []
    for p in parts[1:]:
        tl, rest = p.split('\n', 1)
        nome, rng = [x.strip() for x in tl.split('|')]
        vs, com = rest.split('~~~', 1)
        verses = []
        for l in vs.strip().split('\n'):
            m = re.match(r'^(\d+:\d+) (.*)$', l)
            if not m: errors.append('linha solta em %s: %s' % (path, l[:40])); continue
            linhas = [inline(x.strip(), False) for x in m.group(2).split(' / ')]
            verses.append([m.group(1), linhas]); seen.append(m.group(1))
        cenas.append({'nome': inline(nome, False), 'ref': rng.replace('-', '–'), 'v': verses, 'h': blocks(com)})
    # fecho: último "## " da última cena vai para um bloco próprio
    h = cenas[-1]['h']; i = h.rfind('<h3>') if int(meta['n']) != 7 else h.find('<h3>')
    fecho = h[i:] if i > 0 else ''
    if fecho: cenas[-1]['h'] = h[:i]
    n = int(meta['n'])
    want = [k for k in HEB if page_of(k) == n]
    if want != seen: errors.append('cap %d: versículos fora de ordem ou ausentes: %s' % (n, sorted(set(want) ^ set(seen))))
    dm, ds = dossie(path.replace('.md', '-dossie.md'))
    words = len(re.sub(r'<[^>]+>', ' ', ''.join(c['h'] for c in cenas) + fecho + ''.join(d['h'] for d in ds)).split())
    return {'n': n, 'title': meta['title'], 'range': meta['range'], 'art': meta['art'], 'thesis': inline(meta['thesis'], False), 'intro': blocks(parts[0]), 'cenas': cenas, 'fecho': fecho, 'dossie': ds, 'min': round(words / 200)}


def scramble(obj, key):
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()
    k = key.encode()
    return base64.b64encode(bytes(b ^ k[i % len(k)] ^ ((i * 31) & 255) for i, b in enumerate(raw))).decode()


def main():
    caps = [capitulo(p) for p in sorted(glob.glob(os.path.join(EST, '[0-9][0-9].md')))]
    m0, d0 = dossie(os.path.join(EST, '00-dossie.md'))
    lex = {k: [LEX[k][0], LEX[k][1], STRONG.get(k, ''), v] for k, v in occ.items()}
    pre = {k: LEX[k][0] for k in LEX if not k.isdigit()}
    data = {'caps': caps, 'origem': {'title': m0['title'], 'thesis': m0['thesis'], 's': d0}, 'heb': HEB, 'lex': lex, 'pre': pre}
    if errors:
        print('\n'.join('ERRO ' + e for e in errors)); sys.exit(1)
    key = 'bereshit-%d' % len(HEB)
    tpl = rd(os.path.join(SITE, 'src', 'app.html'))
    js = lambda p: rd(p).replace('</script', '<\\/script')
    rep = {'/*@CSS*/': rd(os.path.join(SITE, 'src', 'app.css')), '/*@BASEMAP*/': js(os.path.join(SITE, 'src', 'basemap.js')),
           '/*@LETRAS*/': js(os.path.join(SITE, 'src', 'letras.js')), '/*@CENAS*/': js(os.path.join(SITE, 'src', 'cenas.js')), '/*@MUNDO*/': js(os.path.join(SITE, 'src', 'mundo.js')), '/*@ATMOS*/': js(os.path.join(SITE, 'src', 'atmos.js')), '/*@INICIO*/': js(os.path.join(SITE, 'src', 'inicio3d.js')), '/*@FIG*/': js(os.path.join(SITE, 'src', 'figuras.js')), '/*@APP*/': js(os.path.join(SITE, 'src', 'app.js')), '@PAYLOAD': scramble(data, key), '@KEY': key}
    for a, b in rep.items():
        assert a in tpl, a
        tpl = tpl.replace(a, b)
    dist = os.environ.get('SITE_DIST') or os.path.join(SITE, 'dist')
    shutil.rmtree(dist, ignore_errors=True); os.makedirs(dist)
    open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(tpl)
    for d in ('img', 'fonts'): shutil.copytree(os.path.join(SITE, d), os.path.join(dist, d))
    shutil.copy(os.path.join(SITE, 'vendor', 'three.min.js'), dist)
    shutil.copy(os.path.join(SITE, 'src', 'tex.js'), dist)
    print('ok', len(caps), 'capítulos', len(HEB), 'versículos', len(lex), 'raízes', sum(len(c['dossie']) for c in caps) + len(d0), 'seções de dossiê', os.path.getsize(os.path.join(dist, 'index.html')) // 1024, 'KB')


if __name__ == '__main__': main()
