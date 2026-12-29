"""Monta o site em site/dist/ (index.html + img/ + fonts/), com todos os livros da tabela LIVROS de comum.py.

De cada livro lê, na pasta dele (genesis/estudo, apocalipse/estudo), NN.md (texto e comentário), NN-dossie.md (dossiês), quiz/ (as perguntas da leitura
e do estudo), lexico.txt e livro.txt (os dizeres da entrada), e o texto original em site/dados/. Uso: python3 site/tools/build.py
Com --confere, só diz o que falta e não monta nada (--confere 21 olha também o capítulo 21 do Gênesis, se ele estiver em preparo; --confere ap2, o 2 do Apocalipse).

Tudo o que é de um capítulo só fica no arquivo dele. O cabeçalho de NN.md tem:
  n: 2   ·   title: …   ·   range: 2:4–25   ·   thesis: …
  art:  arquivo em site/img | larga ou retrato | ponto da imagem que nunca é cortado | autor, título, ano e museu
  abre: letras do original | leitura | tradução | versículo    (a palavra da abertura do site)
  cor:  tema claro | tema escuro | fundo da capa | brilho da palavra na abertura
  clima: 12      (opcional: empresta o movimento da pintura de outro capítulo; sem ele vale o de site/src/atmos.js)
  preparo: sim   (só enquanto o capítulo está sendo escrito: ele fica guardado, mas fora do site)
Se algo faltar ou não bater, o site não é montado, e cada linha ERRO diz o quê e onde.
"""
import base64, collections, glob, hashlib, html, json, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grego, hebraico
from comum import LIVRO, LIVROS, ROOT, SITE, dado, pasta, rd

errors = []
# ------------------------------------------------------------- o livro que está sendo montado
def abre(b):
    """começa um livro do zero: léxico, texto original, chaves, passagens e achados são só dele"""
    global BK, LV, LI, EST, PX, LEX, WLC, PREP, FORA, occ, HEB, STRONG, CAB, PAG, PASC, PASV, USADAS, CHAVES, SENT, SOCAP, NOMES, EXTENSO
    BK, LV, EST = b, LIVROS[b], pasta(b); PX = '' if b == 'gn' else b + '/'; LI = {'he': hebraico, 'el': grego}[LV['lingua']]
    LEX = {}
    for l in rd(os.path.join(EST, 'lexico.txt')).split('\n'):
        if '|' in l and not l.startswith('#'):
            f = l.split('|')
            LEX[f[0]] = (aspas(f[1]), aspas(f[2]) if len(f) > 2 else '')
    WLC = json.loads(rd(dado('texto', b)))
    # capítulos em preparo: ficam fora do site, com os seus versículos, até a linha "preparo" sair do cabeçalho
    PREP, FORA = set(), set()
    for p in sorted(glob.glob(os.path.join(EST, '[0-9][0-9].md'))):
        h = rd(p).split('\n\n', 1)[0]; n = os.path.basename(p)[:2]; m = re.search(r'^range: (\d+:\d+)[–-](?:(\d+):)?(\d+)', h, re.M)
        if re.search(r'^preparo: ', h, re.M) and m and not (b == LIVRO and '--confere' in sys.argv and str(int(n)) in sys.argv):
            z = '%s:%s' % (m.group(2) or m.group(1).split(':')[0], m.group(3)); PREP.add(int(n)); FORA.update(list(WLC)[list(WLC).index(m.group(1)):list(WLC).index(z) + 1])
    occ, HEB = collections.defaultdict(list), {}
    for ref, ws in WLC.items():
        if ref in FORA: continue
        row = []
        for w, lem, m in ws:
            ids = [re.match(r'\d+', p.strip()).group() if re.match(r'\d+', p.strip()) else p.strip() for p in lem.split('/')]
            main = [i for i in ids if i.isdigit()]
            for i in main:
                if ref not in occ[i]: occ[i].append(ref)
            row.append([LI.limpa(w), LI.translit(w, lem), ids, LI.morf(m)])
        HEB[ref] = row
    STRONG = json.loads(rd(dado('raizes', b)))
    CAB, PAG = {}, {}   # capítulo -> as linhas do alto do arquivo; versículo -> capítulo do estudo em que ele está (2:1–3 fica no 1)
    PASC, PASV, USADAS = {}, {}, set()   # passagens de outros livros: o capítulo inteiro, o versículo citado, e as que o texto usa
    CHAVES, SENT = {}, {}   # '1.bom' -> {'n': nome, 't': texto, 'v': onde se aprende, 'u': versículos em que é usada, 'm': outros lugares}; versículo -> o que ele quer dizer
    ACH.clear(); CAP[0] = 0
    SOCAP = re.compile(r'(?<![\w])((?:[1-3] ?)?(?:%s)) (\d{1,3})(?![\d:.,]*\d)' % '|'.join(sorted(BOOKS - {LV['sigla']}, key=len, reverse=True)))
    NOMES = {k: v for k, v in POREXTENSO.items() if b != 'gn' or k not in SOFORA}
    EXTENSO = re.compile(r'\b([1-3] )?(%s) (\d{1,3}:\d+)' % '|'.join(NOMES))

BOOKS = set('Gn Êx Lv Nm Dt Js Jz Rt Sm Rs Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm Co Gl Ef Fp Cl Ts Tm Tt Fm Hb Tg Pe Jd Ap Sb Br Eclo Tb'.split())
REF = re.compile(r'(?P<b>(?:[1-3] ?)?[A-ZÊ][a-zóêãíx]{1,3} )?(?<!\d)(?P<c>\d{1,3}):(?P<v>\d{1,3})')

# ------------------------------------------------------------- o cabeçalho de cada capítulo
def cabecas():
    refs = list(HEB); so = LI.nua
    for p in sorted(glob.glob(os.path.join(EST, '[0-9][0-9].md'))):
        if int(os.path.basename(p)[:2]) in PREP: continue
        m = dict(l.split(': ', 1) for l in rd(p).split('\n\n', 1)[0].split('\n') if ': ' in l); n = int(m['n']); CAB[n] = m; e = lambda x: errors.append('cabeçalho do capítulo %d: %s' % (n, x))
        for k in ('title', 'thesis'):
            if not m.get(k, '').strip(): e('falta "%s"' % k)
        r = re.match(r'(\d+:\d+)[–-](?:(\d+):)?(\d+)$', m.get('range', '')); a, z = (r.group(1), '%s:%s' % (r.group(2) or r.group(1).split(':')[0], r.group(3))) if r else ('', '')
        if a not in HEB or z not in HEB: e('faixa de versículos "%s" (o texto original está na base? python3 site/tools/capitulo_novo.py %s%d)' % (m.get('range'), PX.strip('/'), n)); continue
        for v in refs[refs.index(a):refs.index(z) + 1]:
            if v in PAG: e('%s já está no capítulo %d' % (v, PAG[v]))
            PAG[v] = n
        for k, q in (('art', 4), ('abre', 4), ('cor', 4)):
            m[k] = [x.strip() for x in m.get(k, '').split('|')]
            if len(m[k]) != q or not all(m[k]): e('"%s" precisa de %d partes separadas por |' % (k, q)); m[k] = (m[k] + [''] * q)[:q]
        for s in ('.jpg', '_p.jpg', '_m.webp'):
            if not os.path.exists(os.path.join(SITE, 'img', m['art'][0] + s)): e('falta a imagem site/img/%s%s (python3 site/tools/imagens.py)' % (m['art'][0], s))
        if os.path.exists(os.path.join(SITE, 'img', m['art'][0] + '_c.webp')): m['art'].append('c')   # tem enquadramento só do celular
        if m['art'][1] not in ('larga', 'retrato'): e('a pintura é "larga" ou "retrato", e veio "%s"' % m['art'][1])
        if not any(so(m['abre'][0]) and so(m['abre'][0]) in so(w[0]) for w in HEB.get(m['abre'][3], [])): e('a palavra de abertura %s não está em %s' % (m['abre'][0], m['abre'][3]))
        if not all(re.match(r'#[0-9a-f]{6}$', x) for x in m['cor']): e('cor fora do formato #a3231b')
    for v in refs:
        if v not in PAG: errors.append('versículo sem capítulo: ' + v); PAG[v] = int(v.split(':')[0])

def tons():
    """as cores de cada capítulo, para app.css"""
    z = PX.strip('/'); return '\n'.join('[data-cap="%s%d"]{--a:%s;--c:%s}[data-tema=escuro][data-cap="%s%d"]{--a:%s}' % (z, n, m['cor'][0], m['cor'][2], z, n, m['cor'][1]) for n, m in CAB.items())

# estudo das passagens de outros livros: o capítulo inteiro (PASC) e o versículo citado (PASV)
def nref(r):
    r = re.sub(r'^([1-3]) ', r'\1', r.strip()); m = re.match(r'^(Jd|Ob|Fm|2Jo|3Jo) (\d+)$', r)
    return m.group(1) + ' 1:' + m.group(2) if m and int(m.group(2)) > 1 else r
def passagens():
    # primeiro os nomes, para uma nota poder levar a outra que vem depois dela
    for p in glob.glob(os.path.join(EST, 'passagens', '*.txt')): PASV.update({nref(a): None for a in re.findall(r'^> ([^|]+?) \| ', rd(p), re.M)})
    for p in sorted(glob.glob(os.path.join(EST, 'passagens', '*.txt'))):
        for l in rd(p).split('\n'):
            if l.startswith('> '):
                a, b, c = l[2:].split(' | ', 2); PASV[nref(a)] = [inline(b), inline(c)]
            elif l.strip() and l[0] != '#':
                a, b = l.split(' | ', 1); PASC[a.strip()] = inline(b)
def passa(book, core, key, keep):
    k = nref(book + ' ' + key)
    USADAS.add(k)
    return keep('<button type="button" class="rx" data-p="%s">%s</button>' % (k, core.replace(' ', '&nbsp;')))

# títulos cujo capítulo:versículo não é da Bíblia de 66 livros: ficam sem link
OBRAS = re.compile(r'((?:\*(?:Bereshit Rabbah|Shemot Rabbah|Vayikra Rabbah|Shir HaShirim Rabbah|Pirkei Avot|Avot|Sanhedrin|Makkot|Sotah|Yoma|Shabat|Nedarim|Bava Qamma|Jubileus|Enoque)\*|Alcorão|Jubileus|Enoque|[1-4] Esdras|[134] Macabeus|Baruc) )(\d+:\d+(?:[-–]\d+)?(?:(?:, | e )\d+:\d+(?:[-–]\d+)?)*)')
# livros escritos por extenso
POREXTENSO = {'Gênesis': 'Gn', 'Apocalipse': 'Ap', 'Daniel': 'Dn', 'Zacarias': 'Zc', 'Êxodo': 'Êx', 'Levítico': 'Lv', 'Números': 'Nm', 'Deuteronômio': 'Dt', 'Josué': 'Js', 'Juízes': 'Jz', 'Rute': 'Rt', 'Samuel': 'Sm', 'Reis': 'Rs', 'Crônicas': 'Cr', 'Salmo': 'Sl', 'Isaías': 'Is', 'Jeremias': 'Jr', 'Ezequiel': 'Ez', 'Mateus': 'Mt', 'Marcos': 'Mc', 'Lucas': 'Lc', 'João': 'Jo',
         'Atos': 'At', 'Romanos': 'Rm', 'Coríntios': 'Co', 'Gálatas': 'Gl', 'Hebreus': 'Hb', 'Pedro': 'Pe', 'Judas': 'Jd', 'Macabeus': 'Mac'}
SOFORA = {'Gênesis', 'Apocalipse', 'Daniel', 'Zacarias'}   # no estudo do Gênesis estes aparecem só pela sigla

# ------------------------------------------------------------- a trilha: o que se aprende num passo abre os seguintes
CAP = [0]
CHAVE = re.compile(r'\{#((?:\d+\.)?[a-z]+)\|([^{}]+)\}')
TRI = re.compile(r'^=(>|lista|risca|meio|novo) (.+)$', re.M)
def qual(k):
    """nome completo da chave: a deste capítulo ou a do capítulo anterior mais próximo"""
    if '.' in k: return k if k in CHAVES else None
    return next(('%d.%s' % (n, k) for n in range(CAP[0], 0, -1) if '%d.%s' % (n, k) in CHAVES), None)

def inline(t, refs=True):
    """markdown mínimo + {palavra|lema} + {#chave|texto} + links de referência"""
    def chave(m):
        k = qual(m.group(1))
        if not k: errors.append('chave que ninguém ensinou: ' + m.group(0))
        return '\x0e%s\x0f%s\x10' % (k, m.group(2))
    t = CHAVE.sub(chave, t)
    hold = []
    def keep(h):
        hold.append(h); return '\x00%d\x00' % (len(hold) - 1)
    def liga(core, key): return keep('<a class="r" data-v="%s" href="#%sg%d-%s">%s</a>' % (key, PX, page_of(key), key.replace(':', '-'), core.replace(' ', '&nbsp;')))
    def nome(m):   # livro escrito por extenso
        b = ((m.group(1) or '') + NOMES[m.group(2)]).replace(' ', '')
        return liga(m.group(0), m.group(3)) if b == LV['sigla'] and m.group(3) in HEB else passa(b, m.group(0), m.group(3), keep)
    def term(m):
        w, n = m.group(1), m.group(2)
        if n not in occ: errors.append('raiz que não aparece nos capítulos prontos: {%s|%s}' % (w, n)); return '*%s*' % w
        return keep('<button class="t" data-l="%s">%s</button>' % (n, html.escape(w, quote=False).replace("'", '’')))
    t = re.sub(r'\{([^|{}]+)\|(\d+)(?:\|[^{}]*)?\}', term, t)
    if refs:
        cur = [None]
        def ref(m):
            b, c, v = m.group('b'), int(m.group('c')), int(m.group('v'))
            pre, tag = '', re.sub(r'^([1-3])(?=\S)', r'\1 ', b or '').split()
            pos = m.start()
            seg = t[last[0]:pos]
            if re.search(r'[).]|\.\s', seg): cur[0] = None
            last[0] = m.end()
            if tag:
                if tag[-1] in BOOKS: cur[0] = ''.join(tag)
                else: pre = b; b = None
            book = cur[0] or LV['sigla']
            core = m.group(0)[len(pre):]
            key = '%d:%d' % (c, v)
            if book == LV['sigla'] and key in HEB:
                return pre + liga(core, key)
            # capítulo do próprio livro que ainda não está no site: abre a nota, se houver uma (no Gênesis um número solto assim pode ser do Alcorão)
            if not cur[0] and (BK == 'gn' or '%s %s' % (book, key) not in PASV): return m.group(0)
            return pre + passa(book, core, key, keep)
        last = [0]
        t = OBRAS.sub(lambda m: m.group(1) + keep(m.group(2)), t)
        t = EXTENSO.sub(nome, t)
        t = REF.sub(ref, t)
        t = SOCAP.sub(lambda m: passa(m.group(1).replace(' ', ''), m.group(0), m.group(2), keep), t)
    t = re.sub(r'\b([1-4]) (?=(?:Enoque|Esdras|Macabeus|Clemente|Baruc)\b)', '\\1\xa0', t)   # o número não se separa do nome do livro
    t = html.escape(t, quote=False)
    # apóstrofos de transliteração (dentro de itálico) não são aspas
    t = re.sub(r'(?<!\*)\*(?!\*)([^*]+)\*(?!\*)', lambda m: '*' + m.group(1).replace("'", '’') + '*', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'\*(.+?)\*', r'<em>\1</em>', t)
    t = aspas(t)
    t = re.sub('\x01(\\d+)\x02', lambda m: '<span class="ex" data-k="%s">' % m.group(1), t).replace('\x03', '</span>')
    t = re.sub('\x0e([^\x0f]+)\x0f', lambda m: '<a class="ch" href="#" data-ch="%s">' % m.group(1), t).replace('\x10', '</a>')
    def cola(m):  # o parêntese, o fim do intervalo e a pontuação não se separam da referência (nem da palavra colorida) na quebra de linha
        return '<span class="nq">%s</span>' % m.group(0) if (m.group(1) or m.group(3)) and re.search('class="(?:rx?|t)"', hold[int(m.group(2))]) else m.group(0)
    t = re.sub('([“(]*)\x00(\\d+)\x00((?:[–-]\\d+(?![\\d:]))?[).,;:!?”…]*)', cola, t)
    return re.sub('\x00(\\d+)\x00', lambda m: hold[int(m.group(1))], t)

# ------------------------------------------------------------- a palavra e o texto que a explica
FRASE = re.compile(r'(?<=[.!?:…])(?<!a\.C\.)(?<!d\.C\.)["”)*]*\s+(?=(?:["“(*{\']|#[\w.]+\|)*[A-ZÀ-Ú0-9])')
TERMO = re.compile(r'\{([^|{}]+)\|(\d+)\|(\d+)\|([^{}]+)\}')

def explica(p, reg):
    """{palavra|raiz|n|tradução}: pinta da cor da palavra as n frases que a explicam, até começar a explicação seguinte"""
    ts = list(TERMO.finditer(p))
    if not ts: return p
    ini = [0] + [m.end() for m in FRASE.finditer(p)]; fim = ini[1:] + [len(p)]
    onde = lambda x: max(i for i, a in enumerate(ini) if a <= x)
    sp = []
    for i, m in enumerate(ts):
        j = onde(m.start()); a = m.start() if i and onde(ts[i - 1].start()) == j else ini[j]
        sp.append([a, fim[min(j + int(m.group(3)), len(fim)) - 1], m.group(2)]); reg.setdefault(m.group(2), []).extend(x for x in m.group(4).split('/') if x not in reg.get(m.group(2), []))
    for i in range(len(sp) - 1): sp[i][1] = min(sp[i][1], sp[i + 1][0])
    # duas palavras no mesmo negrito: ele se fecha antes da segunda cor e se reabre dentro dela
    for i in range(len(sp) - 1, 0, -1):
        a = sp[i][0]
        if sp[i - 1][1] != a or p[:a].count('**') % 2 == 0: continue
        if p[:a].endswith('**'): sp[i][0] = sp[i - 1][1] = a - 2; continue
        p = p[:a] + '****' + p[a:]; sp[i - 1][1] += 2; sp[i][0] += 2; sp[i][1] += 4
        for x in sp[i + 1:]: x[0] += 4; x[1] += 4
    for a, b, k in reversed(sp):
        q = p[a:b]; n = len(q.rstrip())
        if q[:n].replace('**', '').count('*') % 2 or q[:n].count('**') % 2: errors.append('itálico ou negrito cortado: ' + q[:60])
        p = p[:a] + '\x01%s\x02' % k + q[:n] + '\x03' + q[n:] + p[b:]
    return p

def pinta(vs, regs):
    """marca na tradução as palavras explicadas nesta cena (ou na abertura do capítulo)"""
    for v in vs:
        tem = {i for w in HEB[v[0]] for i in w[2]}
        for reg in regs:
            for k, ps in reg.items():
                if k not in tem: continue
                rx = re.compile(r'(?<![\w>-])(' + '|'.join(sorted(map(re.escape, ps), key=len, reverse=True)) + r')(?![\w-])')
                v[1] = [''.join(x if x.startswith('<') else rx.sub(lambda m: '\x05%s\x06%s\x07' % (k, m.group(1)), x) for x in re.split(r'(\x05.*?\x07|<[^>]+>)', l)) if '\x05' not in l else ''.join(x if x.startswith(('<', '\x05')) else rx.sub(lambda m: '\x05%s\x06%s\x07' % (k, m.group(1)), x) for x in re.split(r'(\x05.*?\x07|<[^>]+>)', l)) for l in v[1]]
    for v in vs: v[1] = [re.sub('\x05(\\d+)\x06', r'<button class="kp" data-k="\1" data-l="\1">', l).replace('\x07', '</button>') for l in v[1]]

_BT = r'<button[^>]*class="(?:kp|t|rx)"[^>]*>[^<]*</button>'
JUNTO = re.compile(r'([“‘(\[]*)(<(strong|em)>%s</\3>|%s)([,.;:!?”’)\]…]*)' % (_BT, _BT))
def junta(o):
    """prende a pontuação à palavra tocável, para a vírgula não cair sozinha na linha de baixo"""
    if isinstance(o, str): return JUNTO.sub(lambda m: '<nobr>%s</nobr>' % m.group(0) if m.group(1) or m.group(4) else m.group(0), o) if '<button' in o else o
    if isinstance(o, dict): return {k: junta(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [junta(v) for v in o]
    return o

def cores(ordem, usa):
    """uma cor por palavra no capítulo; repete a que foi usada há mais tempo"""
    ult = [-(8 - i) for i in range(8)]
    for t, k in enumerate(ordem):
        if k not in usa: usa[k] = min(range(8), key=lambda c: ult[c])
        ult[usa[k]] = t
    return usa

def aspas(t):
    ab = r'(^|[\s(\[—“\x02\x0f]|<(?:strong|em)>)'
    t = re.sub(ab + '"', r'\1“', t)
    t = t.replace('"', '”')
    t = re.sub(ab + r"'(?=\w)", r'\1‘', t)
    return t.replace("'", '’')

def dims(k):
    from PIL import Image
    try: return Image.open(os.path.join(SITE, 'img', k + '.jpg')).size
    except Exception: return (4, 3)

def page_of(key): return PAG[key]

def sentidos():
    """linhas "~ c:v | …" de texto.txt: o que o versículo quer dizer, usado na leitura e no fim de cada versículo do estudo"""
    for k, x in re.findall(r'^~ (\d+:\d+) \| (.+)$', rd(os.path.join(EST, 'texto.txt')), re.M):
        if k in SENT: errors.append('sentido repetido ' + k)
        SENT[k] = inline(x, False)
def conclui(k): return '<p class="qdv"><b>O que este versículo diz</b> %s</p>' % SENT[k] if k in SENT else ''

def blocks(txt, reg=None):
    """parágrafos do comentário -> html, com rótulos de versículo na margem"""
    out = []; at = ult = None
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
        if p.startswith('[[lado:') and p.endswith(']]'):
            a, x, b, y = [z.strip() for z in p[7:-2].split('|')]; x, y = x.split(' / '), y.split(' / ')
            if len(x) != len(y): errors.append('comparação com linhas de mais: ' + p[:60])
            out.append('<table class="lado"><thead><tr><th>%s</th><th>%s</th></tr></thead><tbody>%s</tbody></table>' % (inline(a, False), inline(b, False), ''.join('<tr><td>%s</td><td>%s</td></tr>' % (inline(m, False), inline(n, False)) for m, n in zip(x, y)))); continue
        nv = re.match(r'^\[(\d+:\d+)\]', p)
        if reg is not None and at and (nv or p.startswith('## ') or p.startswith('→ ') or p == '[[leva]]'): out.append(conclui(at)); at = None
        if nv: at = ult = nv.group(1)
        if reg is not None:
            for m in CHAVE.finditer(p):
                k = qual(m.group(1))
                if not k: continue
                if ult is None or list(HEB).index(ult) < list(HEB).index(CHAVES[k]['v']): errors.append('chave usada antes de ser aprendida: %s em %s' % (k, ult))
                elif ult not in CHAVES[k]['u']: CHAVES[k]['u'].append(ult)
        if p == '[[leva]]': out.append(p); continue
        if p.startswith('→ '): out.append('<p class="gan">%s</p>' % inline(p[2:])); continue
        if p.startswith('## '): out.append('<h3>%s</h3>' % inline(p[3:], False)); continue
        if p.startswith('### '): out.append('<h4>%s</h4>' % inline(p[4:], False)); continue
        if p.startswith('> '): out.append('<blockquote>%s</blockquote>' % inline(p[2:]).replace(' / ', '<br>')); continue
        m = re.match(r'^\[(\d+:\d+)\]\s*(.*)$', p, re.S)
        lab = ''
        if m:
            k = m.group(1)
            if k not in HEB: errors.append('versículo inexistente ' + k)
            lab = '<a class="vm" data-v="%s" href="#%sg%d-%s">%s</a>' % (k, PX, page_of(k), k.replace(':', '-'), k); p = m.group(2)
        out.append('<p%s>%s%s</p>' % (' class="cv" id="c%s"' % m.group(1).replace(':', '-') if m else '', lab, inline(explica(p.replace('\n', ' '), {} if reg is None else reg))))
    if reg is not None and at: out.append(conclui(at))
    return ''.join(out)

LENTES = {'fontes': 'Leituras', 'vizinhos': 'Povos vizinhos', 'arqueologia': 'Arqueologia', 'manuscritos': 'Manuscritos', 'judaismo': 'Judaísmo', 'cristianismo': 'Cristianismo', 'isla': 'Islã',
          'filosofia': 'Filosofia', 'ciencia': 'Ciência', 'recepcao': 'Arte e recepção', 'mulher': 'A mulher', 'relatos': 'Os dois relatos', 'gnosticos': 'Gnosticismo', 'direito': 'Direito', 'numeros': 'Os números',
          'segundotemplo': 'Livro de Enoque', 'composicao': 'Composição', 'canaa': 'Escravidão e Brasil', 'racismo': 'Racismo', 'autoria': 'Autoria e data', 'canone': 'Na lista da Bíblia', 'mundo': 'História', 'modos': 'Modos de ler', 'sozinhos': 'Gênero', 'brasil': 'No Brasil', 'perguntas': 'Para refletir'}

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
    body = rd(path).split('\n\n', 1)[1]; meta = CAB[int(os.path.basename(path)[:2])]
    parts = re.split(r'^# ', body, flags=re.M)
    cenas, seen, r0 = [], [], {}
    CAP[0] = int(meta['n']); aprende = [[] for _ in parts[1:]]; lista = {}; est = []
    for i, p in enumerate(parts[1:]):
        for a, x in TRI.findall(p):
            if a == '>':
                f = [y.strip() for y in x.split('|')]; k, v = f[0].split(); k = '%s.%s' % (meta['n'], k)
                if k in CHAVES or not re.search(r'^\[%s\]' % v, p, re.M): errors.append('chave repetida ou fora do passo: ' + k)
                CHAVES[k] = {'n': inline(f[1], False), 't': inline(f[2]), 'v': v, 'u': [], 'm': re.findall(r'\d+:\d+', f[3]) if len(f) > 3 else []}; aprende[i].append(k)
    intro = blocks(parts[0], r0); ordem = list(r0)
    for i, p in enumerate(parts[1:]):
        tl, rest = p.split('\n', 1)
        nome, rng, per = ([x.strip() for x in tl.split('|')] + [''])[:3]
        vs, com = rest.split('~~~', 1)
        # o que falta: a lista do capítulo, riscada passo a passo (0 falta, 1 pela metade, 2 resolvido, 3 entrou agora)
        est = [[a, 2 if e == 3 else e] for a, e in est]; mudou = 0
        for a, x in TRI.findall(com):
            if a == '>': continue
            mudou = 1
            if a == 'lista' and not aprende[i]: errors.append('cap %s, passo "%s": a lista precisa de uma chave no mesmo passo, para o leitor poder voltar a ela' % (meta['n'], nome)); continue
            if a == 'lista': tit, its = x.split('|'); lista = {'t': inline(tit.strip(), False), 'k': aprende[i][-1]}; est = [[y.strip(), 0] for y in its.split(';')]; continue
            for y in [z.strip() for z in x.split(';')]:
                if a == 'novo': est.append([y, 3]); continue
                alvo = [e for e in est if e[0] == y]
                if not alvo: errors.append('fora da lista do que falta: ' + y); continue
                alvo[0][1] = {'risca': 2, 'meio': 1}[a]
        if not per and (aprende[i] or mudou): errors.append('cap %s, passo "%s": tem chave ou lista, mas não tem pergunta (o terceiro campo do título)' % (meta['n'], nome))
        com = TRI.sub('', TRI.sub('\n\n[[leva]]\n\n', com, count=1))
        verses = []
        for l in vs.strip().split('\n'):
            m = re.match(r'^(\d+:\d+) (.*)$', l)
            if not m: errors.append('linha solta em %s: %s' % (path, l[:40])); continue
            linhas = [inline(x.strip(), False) for x in m.group(2).split(' / ')]
            verses.append([m.group(1), linhas]); seen.append(m.group(1))
        reg = {}; hc = blocks(com, reg); ordem += [m.group(2) for m in TERMO.finditer(com)]; pinta(verses, [reg, {k: x for k, x in r0.items() if k not in reg}])
        hc = poe(hc, [a for a in reversed(ACH) if a['v'] in dict.fromkeys(v[0] for v in verses)]); cenas.append({'k': list(reg), 'nome': inline(nome, False), 'ref': rng.replace('-', '–'), 'v': verses, 'h': hc})
        if per:
            aqui = [k for l in aprende[i:] for k in l]; tem = [k for k in dict.fromkeys(filter(None, (qual(m.group(1)) for m in CHAVE.finditer(com)))) if k not in aqui]
            cenas[-1].update({'q': inline(per, False), 'ap': aprende[i], 'us': tem, 'es': [list(e) for e in est], 'mu': mudou})
    semq = [c['nome'] for c in cenas if not c.get('q')]
    if 0 < len(semq) < len(cenas): print('aviso: capítulo %s com a trilha pela metade; o mapa do caminho só aparece quando todo passo tiver pergunta. Faltam: %s' % (meta['n'], '; '.join(semq)))
    # fecho: último "## " da última cena vai para um bloco próprio
    h = cenas[-1]['h']; i = h.rfind('<h3>')
    fecho = h[i:] if i > 0 else ''
    if fecho: cenas[-1]['h'] = h[:i]
    else: errors.append('cap %s: falta o fecho, um "## " depois do último passo' % meta['n'])
    # o último "→" de cada passo é a ponte para o passo seguinte
    for c in cenas:
        j = c['h'].rfind('<p class="gan">')
        if c.get('q') and j > 0 and 'class="cv"' not in c['h'][j:]: c['h'] = c['h'][:j] + '<p class="gan gfim">' + c['h'][j + 15:]
    n = int(meta['n'])
    want = [k for k in HEB if page_of(k) == n]
    if want != seen: errors.append('cap %d: versículos fora de ordem ou ausentes: %s' % (n, sorted(set(want) ^ set(seen))))
    dm, ds = dossie(path.replace('.md', '-dossie.md'))
    for d in ds:
        if d['id'] == 'arqueologia': d['h'] += '<h4>Peças ligadas a este capítulo</h4>' + ''.join(a['h'] for a in ACH if page_of(a['v']) == n)
    words = len(re.sub(r'<[^>]+>', ' ', ''.join(c['h'] for c in cenas) + fecho + ''.join(d['h'] for d in ds)).split())
    return {'n': n, 'title': meta['title'], 'range': meta['range'], 'art': meta['art'], 'abre': meta['abre'] + meta['cor'][3:], 'clima': int(meta.get('clima', 0)), 'thesis': inline(meta['thesis'], False), 'intro': intro, 'k0': list(r0), 'cor': cores(ordem, {}), 'cenas': cenas, 'fecho': fecho, 'dossie': ds, 'min': round(words / 200), 'li': lista}

def achados():
    """achados.txt: peças arqueológicas presas a um versículo"""
    out = []
    for bl in re.split(r'^@', rd(os.path.join(EST, 'achados.txt')), flags=re.M)[1:]:
        ls = bl.strip().split('\n'); f = [x.strip() for x in ls[0].split('|')]; ref, ano = [x.strip() for x in f[0].split('~')]
        if ref in FORA: continue
        if len(f) != 6 or ref not in HEB: errors.append('achado malformado: ' + ls[0]); continue
        g = lambda c: next(l[len(c):].strip() for l in ls if l.startswith(c))
        fontes = [x.strip().split(' > ') for x in g('= ').split(' ; ')]
        links = ' · '.join('<a href="%s" target="_blank" rel="noopener">%s</a>' % (html.escape(u.strip()), html.escape(n)) for n, u in fontes)
        dl = ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (a, b) for a, b in (('Data', inline(f[2], False)), ('Achada em', inline(f[3], False)), ('Hoje', inline(f[4], False))))
        h = '<details class="ach" data-v="' + ref + '"><summary><small>Achado arqueológico</small><b>%s</b><span>%s</span></summary><div class="ac"><dl>%s</dl><p>%s</p><p class="nao"><strong>O que não prova.</strong> %s</p><p class="gr2 g%d">%s</p><p class="fo">Fontes: %s</p></div></details>' % (inline(f[1], False), inline(f[2], False), dl, inline(ls[1]), inline(g('- ')), ['Bem estabelecido', 'Leitura discutida', 'Sem comprovação'].index(f[5]), f[5], links)
        out.append({'v': ref, 'ano': int(ano), 't': inline(f[1], False), 'd': inline(f[2], False), 'h': h})
    return out

def poe(h, meus):
    """põe cada achado depois do comentário do versículo a que ele se liga"""
    for a in meus:
        c, v = map(int, a['v'].split(':'))
        ms = [m for m in re.finditer(r'<p class="cv" id="c(\d+)-(\d+)">', h) if (int(m.group(1)), int(m.group(2))) <= (c, v)]
        i = ms[-1].end() if ms else 0
        n = re.compile(r'<p class="cv"|<p class="qdv"|<h3>|<div class="fig"|<figure').search(h, i); j = n.start() if n else len(h)
        h = h[:j] + a['h'] + h[j:]
    return h

ACH = []

def biblia():
    """biblia/*.txt: o sentido de cada raiz na Bíblia inteira, com comparações em outros livros"""
    out = {}
    for p in sorted(glob.glob(os.path.join(EST, 'biblia', '*.txt'))):
        for bl in re.split(r'^@', rd(p), flags=re.M)[1:]:
            ls = bl.strip().split('\n'); k, _, g = ls[0].partition('|')
            if k.strip() not in occ: continue
            cmp, s = [], []
            for l in ls[1:]:
                if l.startswith('> '):
                    a, q, n = [x.strip() for x in l[2:].split('|', 2)]; m = re.match(LV['sigla'] + r' (\d+:\d+)$', a)
                    cmp.append([a, inline(q, False), inline(n), m.group(1) if m and m.group(1) in HEB else ''])
                elif l.strip(): s.append(l.strip())
            out[k.strip()] = [inline(' '.join(s)), cmp, re.findall(r'\d+', g)]
    return out

def glosa(h):
    """‹…›: sentido que não está escrito no original"""
    if h.count('‹') != h.count('›'): errors.append('glosa aberta: ' + h[:50])
    return h.replace('‹', '<i class="glo">').replace('›', '</i>')

CAMPOS = [('de', 'De onde veio'), ('por', 'Por que estas palavras'), ('nao', 'Por que não outras'), ('quer', 'O que essa escolha quer dizer')]
REGRAS = '<details class="rg"><summary>As quatro regras que segui</summary><p><b>1. Só entra o que o texto sustenta.</b> O sentido tem que vir da palavra @LINGUA, do resto da história ou de outro lugar da Bíblia.</p><p><b>2. Só entra o que o primeiro ouvinte já entendia.</b> Nada de ciência de hoje, nem de doutrina que surgiu séculos depois.</p><p><b>3. Onde a fé de uns e de outros se divide, não escolho dentro do versículo.</b> Digo na explicação, com o nome de cada lado.</p><p><b>4. Nunca ponho palavras na boca de ninguém.</b> Dentro das falas não há acréscimo.</p><p>Alguns acréscimos fazem só um aviso: que o texto não conta alguma coisa, ou que uma palavra já tinha aparecido antes. É o que o ouvinte daquele tempo notava de ouvido, e que se perde em português.</p></details>'
def escolhas(u, cru):
    """escolhas/NN.txt: por que cada acréscimo da leitura usa estas palavras e não outras"""
    p = os.path.join(EST, 'escolhas', '%02d.txt' % u['n'])
    if not os.path.exists(p): return
    fila = {r: re.findall(r'‹([^›]*)›', t) for r, t in cru.items()}; ab, itens, fim, e = [], [], [], None
    for l in rd(p).split('\n'):
        l = l.strip()
        if not l or re.match(r'# ', l): continue
        m = re.match(r'^\+ (\d+:\d+)(?: \*(\d))?(?: \| (.+))?$', l); c = re.match(r'^(de|por|nao|quer): (.+)$', l)
        if m:
            r, k, frase = m.group(1), int(m.group(2) or 1), m.group(3)
            if frase and frase not in cru.get(r, ''): errors.append('escolha %s: frase não está no versículo: %s' % (r, frase))
            if not frase and len(fila.get(r, [])) < k: errors.append('escolha sem acréscimo: ' + r); continue
            t = [frase] if frase else [fila[r].pop(0) for _ in range(k)]
            e = {'r': r, 'g': 0 if frase else 1, 't': [aspas(x.strip(' ,:;')) for x in t]}; itens.append(e)
        elif c and e is not None and not fim: e[c.group(1)] = inline(c.group(2))
        elif l.startswith('## '): fim.append('<h3>%s</h3>' % inline(l[3:], False))
        elif fim: fim.append('<p>%s</p>' % inline(l))
        elif e is None: ab.append('<p>%s</p>' % inline(l))
        else: errors.append('linha solta em escolhas: ' + l[:50])
    for r, f in fila.items():
        for x in f: errors.append('acréscimo sem explicação em %s: %s' % (r, x))
    for e in itens:
        for k, _ in CAMPOS:
            if k not in e: errors.append('escolha %s sem "%s"' % (e['r'], k))
    if u['n'] > 1: ab.append(REGRAS.replace('@LINGUA', {'he': 'hebraica', 'el': 'grega'}[LV['lingua']]))
    u['x'] = {'a': ''.join(ab), 'e': itens, 'f': ''.join(fim)}

def texto():
    """texto.txt: o texto corrido, pelas unidades do original"""
    out, todos = [], []
    for bl in re.split(r'^@', rd(os.path.join(EST, 'texto.txt')), flags=re.M)[1:]:
        cab, corpo = bl.split('\n', 1); n, rng, tit = [x.strip() for x in cab.split('|')]
        if set(re.findall(r'^(\d+:\d+) ', corpo, re.M)) & FORA: continue
        u = {'n': int(n), 'r': rng, 't': tit, 'nota': '', 'p': [], 'd': []}; par = []; cru = {}
        for l in corpo.split('\n') + ['']:
            m = re.match(r'^(\d+:\d+) (.*)$', l)
            if l.startswith('~ '): u.setdefault('q', {})[l[2:].split(' |')[0]] = SENT[l[2:].split(' |')[0]]
            elif l.startswith('? '): u['nota'] = inline(l[2:], False)
            elif l.startswith('= '):
                a, b, c = [x.strip() for x in l[2:].split('|', 2)]; u['d'].append([a, inline(b, False), inline(c)])
            elif m: cru[m.group(1)] = m.group(2); par.append([m.group(1), [glosa(inline(x.strip(), False)) for x in m.group(2).split(' / ')]]); todos.append(m.group(1))
            elif not l.strip():
                if par: u['p'].append(par)
                par = []
            elif l[0] != '#': errors.append('linha solta em texto.txt: ' + l[:50])
        if 'q' in u and set(u['q']) != {v[0] for p in u['p'] for v in p}: errors.append('unidade %d: faltam sentidos: %s' % (u['n'], {v[0] for p in u['p'] for v in p} ^ set(u['q'])))
        fala = volta = 0   # nas falas não entra acréscimo; as aspas são seguidas de um versículo a outro
        for k, x in cru.items():
            for c in x:
                if c == '"': fala ^= 1
                elif c == '‹':
                    if fala: errors.append('acréscimo dentro de uma fala em %s' % k)
                    volta = fala
                elif c == '›': fala = volta
        if fala: errors.append('unidade %d da leitura: aspas que abrem e não fecham' % u['n'])
        escolhas(u, cru); out.append(u)
    if todos != list(HEB): errors.append('texto.txt não tem os mesmos versículos do original, na mesma ordem')
    return out

# ------------------------------------------------------------- os quizzes: um depois de cada texto da leitura, outro depois do estudo de cada capítulo
PERG = {'escolha': 'e', 'texto': 't', 'vozes': 'v', 'ordem': 'o', 'pares': 'p'}
QTAS = {'e': (3, 4), 't': (4, 6), 'v': (4, 6), 'o': (4, 6), 'p': (3, 5)}   # quantas respostas, frases, itens ou pares cabem numa pergunta
VOZ = {'texto': 0, 'tradição': 1, 'hipótese': 2}   # de quem é a voz: está escrito, a tradição conta, os estudiosos propõem
def solto(t):
    """texto que se lê antes de responder: sem link nenhum. {bara|1254} vira as letras do original com a leitura ao lado ({hithalekh|1980|הִתְהַלֵּךְ} quando a forma lida não é a do dicionário), e _____ vira a lacuna da frase"""
    def f(m):
        if m.group(1) not in occ: errors.append('quiz: raiz que não aparece nos capítulos prontos: {%s|%s}' % (m.group(2), m.group(1)))
        return '<span class="pa" data-k="%s"><b lang="%s">%s</b> <em>%s</em></span>' % (m.group(1), LV['lingua'], m.group(3) or STRONG.get(m.group(1), ''), m.group(2).replace("'", '’'))
    return re.sub('\x11(\\d+)\x12([^\x13]+)\x14([^\x13]*)\x13', f, inline(re.sub(r'\{([^|{}#]+)\|(\d+)(?:\|([^|{}]+))?\}', lambda m: '\x11%s\x12%s\x14%s\x13' % (m.group(2), m.group(1), m.group(3) or ''), t), False)).replace('_____', '<i class="lac"></i>')

def perguntas(arq, meus, uni=None):
    """quiz/leitura-NN.txt e quiz/estudo-NN.txt -> as perguntas, na ordem do arquivo. meus: os versículos do texto ou do capítulo; uni: versículo -> número do texto, para os links da leitura não saírem dela"""
    out, vistos = [], set(); nome = os.path.basename(arq)[:-4]
    leva = (lambda h: re.sub(r'(<a class="r" data-v="(\d+:\d+)" href="#%s)g\d+-' % PX, lambda m: '%st%d-' % (m.group(1), uni[m.group(2)]), h)) if uni else (lambda h: h)
    for bl in re.split(r'^\? ', '\n'.join(l for l in rd(arq).split('\n') if not l.startswith('#')), flags=re.M)[1:]:
        ls = [l.strip() for l in bl.split('\n') if l.strip()]; tipo, _, vs = [x.strip() for x in ls[0].partition('|')]; f = PERG.get(tipo); q, cit, x, o = [], [], [], []
        e = lambda m: errors.append('quiz %s, "%s": %s' % (nome, ' '.join(q)[:60], m))
        for l in ls[1:]:
            c, r = l[:2], l[2:].strip(); n = re.match(r'(\d)\. (.+)$', l); z = f == 'v' and re.match('(%s): (.+)$' % '|'.join(VOZ), l)
            if c == '> ': cit.append(solto(r))
            elif c == '= ': x.append(leva(inline(r)))
            elif x: x[-1] += ' ' + leva(inline(l))
            elif c in ('+ ', '- ') and f in ('e', 't'): a, _, b = r.partition(' | '); o.append([solto(a.strip()), leva(inline(b.strip())), int(c == '+ ')])
            elif n and f == 'o': a, _, b = n.group(2).partition(' | '); o.append([solto(a.strip()), leva(inline(b.strip()))]); e('itens fora da ordem') if int(n.group(1)) != len(o) else None
            elif c == '* ' and f == 'p' and ' = ' in r: a, b = r.split(' = ', 1); b, _, d = b.partition(' | '); o.append([solto(a.strip()), solto(b.strip()), leva(inline(d.strip()))])
            elif z: a, _, b = z.group(2).partition(' | '); o.append([solto(a.strip()), leva(inline(b.strip())), VOZ[z.group(1)]])
            elif not o and c not in ('+ ', '- ', '* '): q.append(l)
            else: e('linha que não entendi: ' + l[:60])
        vs = [v.strip() for v in vs.split(',') if v.strip()]
        if not f: e('tipo de pergunta "%s" (há %s)' % (tipo, ', '.join(PERG))); continue
        if not q or not x: e('falta a pergunta ou a explicação (linha "= ")')
        if not vs or [v for v in vs if v not in HEB] or vs[0] not in meus: e('diga, depois de "|", o versículo em que está a resposta, e o primeiro tem de ser daqui: ' + (', '.join(vs) or 'nenhum'))
        if not QTAS[f][0] <= len(o) <= QTAS[f][1]: e('tem %d respostas, e cabem de %d a %d' % (len(o), *QTAS[f]))
        for i in range(2 if f == 'p' else 1):
            if len({re.sub(r'\W+', ' ', re.sub(r'<[^>]+>', '', y[i]).lower()).strip() for y in o}) != len(o): e('resposta repetida')
        if f == 'e' and sum(y[2] for y in o) != 1: e('uma, e só uma, resposta certa (linha "+ ")')
        if f == 't' and len({y[2] for y in o}) != 2: e('precisa de frases que estão no texto e de frases que não estão')
        if f == 'v' and len({y[2] for y in o}) < 2: e('precisa de duas vozes diferentes, pelo menos')
        if f in 'etv' and [y for y in o if not y[1] and not (f == 'e' and y[2])]: e('resposta sem o porquê, depois de " | "')
        for y in o:   # frase inteira leva ponto; resposta curta, não
            if bool(re.search(r'[.!?…]["”»)*]*$', re.sub(r'<[^>]+>', '', y[0]))) != (f in 'tv') and not re.search(r'[?!”"]$', re.sub(r'<[^>]+>', '', y[0])): e('ponto final %s: %s' % ('que falta' if f in 'tv' else 'que sobra', re.sub(r'<[^>]+>', '', y[0])[:50]))
        if 'class="lac"' in ''.join(cit + q) and f != 'e': e('lacuna (_____) só em pergunta de escolha')
        k = hashlib.sha1(json.dumps([f, q, [y[0] for y in o]], ensure_ascii=False).encode()).hexdigest()[:6]   # pergunta reescrita é pergunta nova: a resposta guardada no aparelho deixa de valer
        if k in vistos: e('pergunta repetida')
        vistos.add(k); out.append({'id': k, 'f': f, 'q': solto(' '.join(q)), 'c': '<br>'.join(cit), 'v': vs, 'o': o, 'x': ' '.join(x)})
    if not out: errors.append('quiz %s: nenhuma pergunta' % nome)
    return out

def quizzes(caps, tex):
    """{'t1': perguntas do texto 1 da leitura, 'g1': perguntas do estudo do capítulo 1, …}"""
    out, sem = {}, []; uni = {v[0]: u['n'] for u in tex for p in u['p'] for v in p}
    for k, n, meus in [('leitura', u['n'], {v[0] for p in u['p'] for v in p}) for u in tex] + [('estudo', c['n'], {v[0] for s in c['cenas'] for v in s['v']}) for c in caps]:
        p = os.path.join(EST, 'quiz', '%s-%02d.txt' % (k, n)); CAP[0] = n if k == 'estudo' else 0
        if os.path.exists(p): out[('t' if k == 'leitura' else 'g') + str(n)] = perguntas(p, meus, uni if k == 'leitura' else None)
        else: sem.append('%s %d' % (k, n))
    if sem: print('aviso: ainda sem quiz em %s: %s' % (LV['nome'], ', '.join(sem)))
    sobra = [f for f in sorted(os.listdir(os.path.join(EST, 'quiz'))) if f.endswith('.txt') and not (re.match(r'(leitura|estudo)-\d\d\.txt$', f) and ('t' if f[0] == 'l' else 'g') + str(int(f[-6:-4])) in out)] if os.path.isdir(os.path.join(EST, 'quiz')) else []
    if sobra: print('aviso: quiz que ainda não aparece no site (capítulo em preparo, ou nome errado): ' + ', '.join(sobra))
    return out

def espelha(vai, dist):
    """deixa a pasta do site pronto só com estes arquivos (e o index.html), copiando apenas o que mudou"""
    for r, a in vai.items():
        b = os.path.join(dist, r); s = os.stat(a)
        if not os.path.exists(b) or (os.stat(b).st_size, int(os.stat(b).st_mtime)) != (s.st_size, int(s.st_mtime)): os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copy2(a, b)
    for d, _, fs in os.walk(dist):
        for f in fs:
            r = os.path.relpath(os.path.join(d, f), dist).replace(os.sep, '/')
            if r not in vai and r != 'index.html': os.remove(os.path.join(d, f)); print('saiu do site pronto:', r)

def scramble(obj, key):
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()
    k = key.encode()
    return base64.b64encode(bytes(b ^ k[i % len(k)] ^ ((i * 31) & 255) for i, b in enumerate(raw))).decode()

def vestibulo():
    """livro.txt: o nome do livro e os dizeres da entrada, da leitura e do léxico"""
    q = {k.strip(): v.strip() for k, v in (l.split(': ', 1) for l in rd(os.path.join(EST, 'livro.txt')).split('\n') if ': ' in l and l[0] != '#')}
    falta = [k for k in ('marca', 'aba', 'h1', 'sub', 'filme', 'amostra', 'toque', 'origem', 'foto', 'ler', 'lexico', 'loja') if not q.get(k)]
    if falta: errors.append('livro.txt: falta ' + ', '.join(falta)); return {}
    ref, glo = [x.strip() for x in q['amostra'].split('|')]; ref, _, fim = ref.partition(' até '); glo = [x.strip() for x in glo.split(' / ')]
    if len(glo) != (int(fim) if fim else len(HEB.get(ref, []))): errors.append('livro.txt: a amostra precisa de uma tradução para cada palavra de ' + ref)
    nome, letras = [x.strip() for x in q['marca'].split('|')]; img, alt = [x.strip() for x in q['foto'].split('|')]
    for s in ('.jpg', '_p.jpg'):
        if not os.path.exists(os.path.join(SITE, 'img', img + s)): errors.append('livro.txt: falta a imagem site/img/%s%s (python3 site/tools/imagens.py)' % (img, s))
    # as palavras da abertura: as dos capítulos, ou as que livro.txt escolhe enquanto há poucos capítulos
    pal = [[x.strip() for x in w.split('|')] for w in q['abre'].split(' ; ')] if q.get('abre') else []
    for w in pal:
        if len(w) != 5 or not any(LI.nua(w[0]) in LI.nua(x[0]) for x in HEB.get(w[3], [])): errors.append('livro.txt: palavra de abertura fora do versículo: ' + w[0])
    r = {'b': BK, 'sigla': LV['sigla'], 'nome': nome, 'letras': letras, 'lg': LV['lingua'], 'am': [ref, glo], 'foto': [img, alt], 'pal': pal, 'cena': q.get('cena', '')}
    r.update({k: q[k] for k in ('aba', 'h1', 'sub', 'filme', 'toque', 'origem', 'ler', 'lexico', 'loja')}); return r


def monta(b):
    """todos os dados de um livro"""
    abre(b); n0 = len(errors); cabecas()
    def marca():   # diz de que livro é o erro
        if b != 'gn': errors[n0:] = [LV['nome'] + ': ' + e for e in errors[n0:]]
    if len(errors) > n0: return marca()
    if not CAB: return None   # livro que ainda não tem capítulo pronto
    passagens(); sentidos(); ACH.extend(achados())
    caps = [capitulo(p) for p in sorted(glob.glob(os.path.join(EST, '[0-9][0-9].md'))) if int(os.path.basename(p)[:2]) not in PREP]
    if PREP: print('aviso: em preparo, fora do site: capítulo ' + ', '.join(map(str, sorted(PREP))) + ('' if b == 'gn' else ' de ' + LV['nome']))
    m0, d0 = dossie(os.path.join(EST, '00-dossie.md'))
    bib = biblia(); B = json.loads(rd(dado('biblia', b)))
    for k in occ:
        if k not in bib: errors.append('sem estudo na Bíblia inteira: ' + k)
        if k not in LEX: errors.append('fora do léxico: ' + k); LEX[k] = ('', '')
    for d in d0:
        if d['id'] == 'arqueologia': d['h'] += '<h4>As %d peças do estudo, da mais antiga à mais nova</h4><p>Toque numa peça para abri-la ao lado do versículo. Cada uma diz o que mostra, o que não prova e de onde veio a informação. A pesquisa foi feita com ajuda de inteligência artificial, a partir das fontes indicadas. Antes de citar uma delas num trabalho, confira a fonte.</p><ol class="lt">%s</ol>' % (len(ACH), ''.join('<li><span>%s</span><a data-ach="%s" href="#%sg%d-%s"><b>%s</b> %s %s</a></li>' % (a['d'], a['v'], PX, page_of(a['v']), a['v'].replace(':', '-'), a['t'], LV['nome'], a['v']) for a in sorted(ACH, key=lambda a: a['ano'])))
    tex = texto(); qz = quizzes(caps, tex)
    for k in sorted(USADAS):
        if k.split(':')[0] not in PASC: errors.append('capítulo citado sem estudo: ' + k)
        elif ':' in k and k not in PASV: errors.append('versículo citado sem estudo: ' + k)
    for k, x in CHAVES.items():
        for r in x['m']:
            if r not in HEB and '%s %s' % (LV['sigla'], r) not in PASV: errors.append('chave %s: %s não está no site nem tem nota' % (k, r))
    for k, v in bib.items():
        for c in v[1]:
            if not c[3] and nref(c[0]).split(':')[0] not in PASC: errors.append('comparação do léxico sem o capítulo: ' + c[0])
    ORI = json.loads(rd(dado('passagens', b)))
    for k in PASV:
        if k in ORI: PASV[k].append(ORI[k])
    lv = vestibulo(); lex = {k: [LEX[k][0], LEX[k][1], STRONG.get(k, ''), v] + bib.get(k, ['', [], []]) + [B['h'].get(k, [])] for k, v in occ.items()}
    pre = {k: LEX[k][0] for k in LEX if not k.isdigit()}
    data = {'lv': lv, 'caps': caps, 'origem': {'title': m0['title'], 'thesis': m0['thesis'], 's': d0}, 'heb': HEB, 'lex': lex, 'pre': pre, 'liv': B['livros'], 'gr': B['g'], 'pas': PASC, 'pav': PASV, 'tex': tex, 'ch': CHAVES, 'qz': qz}
    for k in ('caps', 'origem', 'pas', 'pav', 'tex', 'ch', 'qz'): data[k] = junta(data[k])
    # os filmes: "c1" e "livro" são do Gênesis; "apc1" é o do capítulo 1 do Apocalipse
    fj = os.path.join(SITE, 'video', 'filmes.json'); F = json.loads(rd(fj)) if os.path.exists(fj) else {}; z = PX.strip('/')
    data['film'] = {k[len(z):]: dict(f, a=k) if z else f for k, f in F.items() if (k.startswith(z) if z else not any(k.startswith(x) for x in LIVROS if x != 'gn'))}
    marca(); return data


def main():
    T, cor = {}, []
    for b in LIVROS:
        if os.path.exists(os.path.join(pasta(b), 'lexico.txt')):
            d = monta(b)
            if d: T[b] = d; cor.append(tons())
    if errors:
        print('\n'.join('ERRO ' + e for e in errors)); sys.exit(1)
    if '--confere' in sys.argv: return print('ok, nada falta para montar')
    key = 'bereshit-%d' % sum(len(d['heb']) for d in T.values())
    tpl = rd(os.path.join(SITE, 'src', 'app.html'))
    js = lambda p: rd(p).replace('</script', '<\\/script')
    loja = ' '.join(d['lv']['loja'].replace('@N', str(d['caps'][-1]['n'])) for d in T.values())
    if len(loja) > 600: sys.exit('a descrição da página (as linhas loja: dos livro.txt, juntas) tem %d letras, e o limite é 600' % len(loja))
    rep = {'@LOJA': loja, '/*@CSS*/': rd(os.path.join(SITE, 'src', 'app.css')).replace('/*@CORES*/', '\n'.join(cor)), '/*@BASEMAP*/': js(os.path.join(SITE, 'src', 'basemap.js')),
           '/*@LETRAS*/': js(os.path.join(SITE, 'src', 'letras.js')), '/*@CENAS*/': js(os.path.join(SITE, 'src', 'cenas.js')), '/*@MUNDO*/': js(os.path.join(SITE, 'src', 'mundo.js')), '/*@ATMOS*/': js(os.path.join(SITE, 'src', 'atmos.js')), '/*@INICIO*/': js(os.path.join(SITE, 'src', 'inicio3d.js')), '/*@FIG*/': js(os.path.join(SITE, 'src', 'figuras.js')), '/*@APP*/': js(os.path.join(SITE, 'src', 'app.js')), '@PAYLOAD': scramble(T, key), '@KEY': key}
    for a, b in rep.items():
        assert a in tpl, a
        tpl = tpl.replace(a, b)
    dist = os.environ.get('SITE_DIST') or os.path.join(SITE, 'dist'); vai = {}
    for d in ('img', 'fonts'): vai.update({'%s/%s' % (d, f): os.path.join(SITE, d, f) for f in os.listdir(os.path.join(SITE, d))})
    for D in T.values():
        for k, f in D['film'].items(): k = f.get('a', k); vai.update({'video/%s.%s' % (k, e): os.path.join(SITE, 'video', k + '.' + e) for e in ('mp4', 'jpg')})
    vai['three.min.js'] = os.path.join(SITE, 'vendor', 'three.min.js'); vai.update({os.path.basename(f): f for f in glob.glob(os.path.join(SITE, 'src', 'tex*.js'))}); espelha(vai, dist)
    open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(tpl)
    for b, D in T.items(): print('ok', LIVROS[b]['nome'] + ':', len(D['caps']), 'capítulo' + 's' * (len(D['caps']) > 1) + ',', len(D['heb']), 'versículos,', len(D['lex']), 'raízes,', sum(len(c['dossie']) for c in D['caps']) + len(D['origem']['s']), 'seções de dossiê')
    print('página:', os.path.getsize(os.path.join(dist, 'index.html')) // 1024, 'KB')


if __name__ == '__main__': main()
