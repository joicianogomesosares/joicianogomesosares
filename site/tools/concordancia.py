"""Concordância de cada raiz dos capítulos já estudados na Bíblia inteira. Quem a chama é prepara.py; rode de novo depois de acrescentar um capítulo ou de mudar biblia/*.txt.
Uso: python3 site/tools/concordancia.py  ->  trabalho/biblia/conc.json (raízes, versículos e texto dos 66 livros) e, de cada livro do site, a contagem por livro da Bíblia (site/dados/biblia.json, apocalipse_biblia.json)"""
import sys, os, re, json, collections, csv, glob
import xml.etree.ElementTree as E
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, LIVROS, dado, pasta
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = sys.argv[1] if len(sys.argv) > 1 else BIB; N = '{http://www.bibletechnologies.net/2003/OSIS/namespace}'
AT = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split()
PT = 'Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml'.split()
heb = collections.defaultdict(lambda: collections.defaultdict(list)); txt = {}
for b, pt in zip(AT, PT):
    for v in E.parse(os.path.join(P, 'wlc', b + '.xml')).iter(N + 'verse'):
        o = v.get('osisID')
        if not o: continue
        c, n = o.split('.')[1:]; ws = []
        for w in v.iter(N + 'w'):
            if w.get('type') == 'x-ketiv': continue
            l = [re.sub(r'[^0-9]', '', x) for x in (w.get('lemma') or '').split('/')]; ws.append(''.join(w.itertext()))
            for k in l:
                if k: heb[k][pt].append(c + ':' + n)
        txt[pt + ' ' + c + ':' + n] = ' '.join(ws)
gr = collections.defaultdict(lambda: collections.defaultdict(list)); gl = {}
NT = dict(zip('Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(), 'Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split()))
for r in csv.reader(open(os.path.join(P, 'nt.csv'), encoding='utf-8-sig'), delimiter='\t'):
    if len(r) < 6 or r[0] == 'BCV': continue
    b, cv = r[0].split(' ')
    for k in re.findall(r'\d+', r[4]): gr[k][NT[b]].append(cv); gl[k] = re.sub(r' *\([IV]+\)', '', r[5])
json.dump({'heb': {k: dict(v) for k, v in heb.items()}, 'gr': {k: dict(v) for k, v in gr.items()}, 'gl': gl, 'txt': txt}, open(os.path.join(P, 'conc.json'), 'w'), ensure_ascii=False)
print(len(heb), 'raízes hebraicas/aramaicas;', len(gr), 'gregas;', len(txt), 'versículos')
# resumo para o site: quantas vezes cada raiz dos capítulos prontos aparece em cada um dos 66 livros. "h" é a língua do livro (hebraico no Gênesis, grego no Apocalipse);
# "g", as raízes da outra língua que biblia/*.txt indica como correspondentes ("@7225 | 746")
G = list(NT.values()); st = json.load(open(os.path.join(P, 'strong.json'), encoding='utf-8'))
hh = lambda k: [[i, len(heb[k][b])] for i, b in enumerate(PT) if heb[k].get(b)]; gg = lambda k: [[39 + i, len(gr[k][b])] for i, b in enumerate(G) if gr[k].get(b)]
for b, L in LIVROS.items():
    if not os.path.exists(dado('texto', b)): continue
    W = json.load(open(dado('texto', b), encoding='utf-8')); ks = {m.group() for v in W.values() for w in v for p in w[1].split('/') for m in [re.match(r'\d+', p.strip())] if m}; usa = {}
    for f in glob.glob(os.path.join(pasta(b), 'biblia', '*.txt')):
        for l in open(f, encoding='utf-8'):
            if l[0] == '@': k, _, g = l[1:].partition('|'); usa[k.strip()] = re.findall(r'\d+', g)
    ou = sorted({x for v in usa.values() for x in v}, key=int); he = L['lingua'] == 'he'
    out = {'livros': PT + G, 'h': {k: (hh if he else gg)(k) for k in sorted(ks, key=int)}, 'g': {g: [gl[g], gg(g)] if he else [re.sub('[\u0591-\u05af]', '', st[g][0]), hh(g)] for g in ou}}
    json.dump(out, open(dado('biblia', b), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
