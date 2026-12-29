"""O que as ferramentas têm em comum: pastas, nomes dos livros, numeração dos versículos e leitura dos arquivos do estudo."""
import glob, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SITE = os.path.join(ROOT, 'site')

# ------------------------------------------------------------- os livros do site, cada um na sua pasta, com o seu texto e a sua língua
LIVROS = {'gn': {'sigla': 'Gn', 'nome': 'Gênesis', 'pasta': 'genesis', 'lingua': 'he', 'osis': 'Gen', 'dados': {'texto': 'genesis_wlc.json', 'raizes': 'raizes.json', 'biblia': 'biblia.json', 'passagens': 'passagens.json'}},
          'ap': {'sigla': 'Ap', 'nome': 'Apocalipse', 'pasta': 'apocalipse', 'lingua': 'el', 'osis': 'Rev', 'dados': {'texto': 'apocalipse_n1904.json', 'raizes': 'apocalipse_raizes.json', 'biblia': 'apocalipse_biblia.json', 'passagens': 'apocalipse_passagens.json'}}}


def _qual():
    """o livro em que se trabalha. "ap1" na linha de comando é o capítulo 1 do Apocalipse; "1", ou "gn1", é o do Gênesis. LIVRO=ap no ambiente faz o mesmo."""
    b = os.environ.get('LIVRO') or 'gn'
    for i, a in enumerate(sys.argv[1:], 1):
        m = re.fullmatch('(%s)(\\d{1,2}(?:-\\d{1,2})?)?' % '|'.join(LIVROS), a)
        if m: b = m.group(1); sys.argv[i:i + 1] = [m.group(2)] if m.group(2) else []; break
    if b not in LIVROS: raise SystemExit('Livro desconhecido: %s (há %s)' % (b, ', '.join(LIVROS)))
    os.environ['LIVRO'] = b; return b


LIVRO = _qual(); LV = LIVROS[LIVRO]; PRE = '' if LIVRO == 'gn' else LIVRO   # PRE: "ap" antes do número, nos comandos, nas fotos e nos filmes
pasta = lambda b=LIVRO: os.path.join(ROOT, LIVROS[b]['pasta'], 'estudo')
dado = lambda n, b=LIVRO: os.path.join(SITE, 'dados', LIVROS[b]['dados'][n])
EST = pasta()
TRAB = os.environ.get('TRABALHO') or os.path.join(ROOT, 'trabalho')   # pasta de trabalho: fica fora do git, e prepara.py a refaz do zero
BIB, FONTES, RASC, FOTOS = (os.path.join(TRAB, x) for x in ('biblia', 'fontes', 'rascunho', 'fotos'))

OSIS = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split()
AT = 'Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml'.split()
NT = dict(zip('Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(),
              'Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split()))

rd = lambda p: open(p, encoding='utf-8').read()


def bancada():
    """para o programa, com o remédio, se a pesquisa ainda não foi preparada neste computador"""
    if not all(os.path.exists(os.path.join(BIB, f)) for f in ('t.pkl', 'conc.json', 'strong.json')): raise SystemExit('Falta a bancada de pesquisa (trabalho/biblia/). Rode antes, uma vez só: python3 site/tools/prepara.py')


def grava(p, t):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f: f.write(t)


# ------------------------------------------------------------- numeração: a das Bíblias brasileiras e a do hebraico
_num = os.path.join(SITE, 'dados', 'numeracao.json')
NUM = json.loads(rd(_num)) if os.path.exists(_num) else {}   # 'Sl 8:5' (brasileira) -> 'Sl 8:6' (hebraica); só os versículos em que diferem
_vol = {v: k for k, v in NUM.items()}


def hebr(r):
    """referência das nossas Bíblias -> a do texto hebraico"""
    return NUM.get(r, r)


def bras(r):
    """referência do texto hebraico -> a das nossas Bíblias. O título de um salmo é o versículo 1 do hebraico e não tem número nas nossas."""
    return _vol.get(r) or (r.split(':')[0] + ' (título)' if r in NUM else r)


# ------------------------------------------------------------- os arquivos do estudo
def capitulos(b=LIVRO):
    """números dos capítulos que já existem"""
    return sorted(int(os.path.basename(p)[:2]) for p in glob.glob(os.path.join(pasta(b), '[0-9][0-9].md')) if not p.endswith('00.md'))


TRILHA = re.compile(r'^=(>|lista|risca|meio|novo) .*$', re.M)


def capitulo(n, t=None, b=LIVRO):
    """NN.md (ou o texto t) aberto em peças: cabeçalho, abertura, passos (com os versículos de cada um) e fecho"""
    t = t or rd(os.path.join(pasta(b), '%02d.md' % int(n))); head, body = t.split('\n\n', 1)
    meta = dict(l.split(': ', 1) for l in head.split('\n') if ': ' in l); parts = re.split(r'^# ', body, flags=re.M); passos = []; fecho = ''
    for p in parts[1:]:
        tl, rest = p.split('\n', 1); nome, faixa, q = ([x.strip() for x in tl.split('|')] + [''])[:3]; vs, com = rest.split('~~~', 1)
        if p is parts[-1] and '\n## ' in com: com, f = com.split('\n## ', 1); fecho = '## ' + f
        trad = re.findall(r'^(\d+:\d+) (.*)$', vs, re.M); trilha = [m.group(0) for m in TRILHA.finditer(com)]; prosa = TRILHA.sub('', com)
        # do rótulo [c:v] até o rótulo seguinte
        cv = {}; k = None
        for par in re.split(r'\n\s*\n', prosa.strip()):
            m = re.match(r'^\[(\d+:\d+)\]\s*', par)
            if m: k = m.group(1); par = par[m.end():]
            if par.strip(): cv.setdefault(k, []).append(par.strip())
        passos.append({'nome': nome, 'faixa': faixa, 'q': q, 'trad': trad, 'com': com.strip(), 'trilha': trilha, 'v': cv})
    return {'n': int(n), 'meta': meta, 'intro': parts[0].strip(), 'passos': passos, 'fecho': fecho.strip(), 'tudo': t}


def limpo(t):
    """o texto como o leitor o lê: sem as marcas de cor, de chave, de figura e de negrito"""
    t = re.sub(r'\[\[lado:(.*?)\]\]', lambda m: m.group(1).replace('|', ' ').replace(' / ', ' '), t, flags=re.S); t = re.sub(r'\[\[img:[^|\]]*\|(.*?)\]\]', r'\1', t, flags=re.S); t = re.sub(r'\[\[.*?\]\]', '', t, flags=re.S)
    t = re.sub(r'\{#[^|{}]+\|([^{}]+)\}', r'\1', t); t = re.sub(r'\{([^|{}]+)\|[^{}]*\}', r'\1', t)
    return re.sub(r'\*+|^#+ |^→ |^> ', '', t, flags=re.M)


def achados(b=LIVRO):
    """versículos de achados.txt, na ordem do arquivo"""
    p = os.path.join(pasta(b), 'achados.txt'); return re.findall(r'^@(\d+:\d+) ~', rd(p), re.M) if os.path.exists(p) else []
