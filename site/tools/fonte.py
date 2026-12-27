"""Fontes antigas, lidas na origem: quem comenta um versículo, o que diz o comentário, a tradução grega. Tudo fica guardado em trabalho/fontes/.
Uso:
  fonte.py liga 2:18                      quem cita o versículo: Mishná, Talmude, Midrash, Targum, Segundo Templo, comentaristas (Sefaria)
  fonte.py capitulo 2                     baixa de uma vez Rashi, Rashbam, Ibn Ezra, Nahmânides, Radak, Sforno, os Targuns, a Septuaginta e o Bereshit Rabbah do capítulo
  fonte.py sefaria Yevamot.63a "regex" 700     um texto do Sefaria (nome como no endereço do site), só os trechos com a palavra, com 700 letras em volta
  fonte.py setenta "Gn 2" 18              a Septuaginta em grego (Elpenor): livro e capítulo, e o versículo se quiser
  fonte.py pagina https://… nome "regex"  qualquer página da internet, em texto corrido
  fonte.py acha "regex" [nome]            procura em tudo o que já foi baixado, ou só nos arquivos com esse nome
  fonte.py usadas ["regex"]               o que o estudo já citou, e em que capítulo: tratados, midrash, autores. Uma história se conta uma vez só
Regra: só entra no estudo o que foi lido aqui, na fonte. O que não abriu não se cita como fato. Se um site recusar, use outra fonte."""
import glob, html, json, os, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import FONTES, LIVRO, capitulo, capitulos, hebr, limpo

CMT = {'Rashi_on_Genesis': 'Rashi', 'Rashbam_on_Genesis': 'Rashbam', 'Ibn_Ezra_on_Genesis': 'Ibn Ezra', 'Ramban_on_Genesis': 'Nahmânides', 'Radak_on_Genesis': 'Radak', 'Sforno_on_Genesis': 'Sforno',
       'Onkelos_Genesis': 'Targum de Onkelos', 'Targum_Jonathan_on_Genesis': 'Targum chamado de Jônatas'}


def pega(url, nome):
    """baixa para trabalho/fontes/nome, se ainda não estiver lá"""
    p = os.path.join(FONTES, nome); os.makedirs(os.path.dirname(p), exist_ok=True)
    if os.path.exists(p) and os.path.getsize(p) > 60: return p
    r = subprocess.run(['curl', '-sSL', '-m', '50', '-A', 'Mozilla/5.0 (X11; Linux x86_64)', '-w', '%{http_code}', '-o', p, url], capture_output=True, text=True)
    if r.returncode or r.stdout[-3:] != '200':
        if os.path.exists(p): os.replace(p, p + '.recusado')
        print('NÃO VEIO', nome, r.stdout[-3:], r.stderr.strip()[:90]); return None
    return p


def seguro(s): return re.sub(r"[^\w.,'-]+", '_', s)
def sefaria(ref): return pega('https://www.sefaria.org/api/texts/%s?context=0&commentary=0&pad=0' % urllib.parse.quote(ref.replace(' ', '_'), safe="_.,'-:()"), seguro(ref) + '.json')


# números dos livros no Elpenor; o Gênesis tem endereço próprio
ELP = dict(zip('Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Tb Jt Et 1Mac 2Mac Sl Jó Pv Ec Ct Sb Eclo Os Am Mq Jl Ob Jn Na Hc Sf Ag Zc Ml Is Jr Br Lm Ez Dn'.split(),
               [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 48, 50]))
def setenta(b, c):
    if b != 'Gn' and b not in ELP: sys.exit('Livro desconhecido: ' + b)
    nome = 'setenta_%s_%s' % (b, c); p = os.path.join(FONTES, nome + '.html')
    if os.path.exists(p): return p
    u = 'https://www.ellopos.net/elpenor/physis/septuagint-genesis/%s.asp?' % c if b == 'Gn' else 'https://www.ellopos.net/elpenor/greek-texts/septuagint/chapter.asp?book=%d&page=%s&' % (ELP[b], c)
    k, s = 1, ''   # os capítulos longos vêm em várias páginas
    while True:
        q = pega(u + 'pg=%d' % k, '%s.%d.parte' % (nome, k)); x = open(q, encoding='utf-8', errors='replace').read() if q else ''; s += x; k += 1
        if not re.search(r'[?&]pg=%d\b' % k, x): break
    if s: open(p, 'w', encoding='utf-8').write(s)
    return p if s else None


def anda(x, c=()):
    if isinstance(x, str): yield c, re.sub(r'\s+', ' ', re.sub(r'<i class="footnote">.*?</i>|<[^>]+>', '', html.unescape(x)))
    elif isinstance(x, list):
        for i, y in enumerate(x): yield from anda(y, c + (i + 1,))


def trechos(p):
    """o texto guardado, em pedaços: (onde, texto)"""
    if p.endswith('.json'):
        try: d = json.load(open(p, encoding='utf-8'))
        except ValueError: return
        if isinstance(d, dict):
            for k, l in (('text', ''), ('he', 'heb ')):
                for c, t in anda(d.get(k) or []): yield l + '.'.join(map(str, c)), t
    elif os.path.basename(p).startswith('setenta_'):
        t = re.sub(r'<[^>]+>', ' ', html.unescape(open(p, encoding='utf-8', errors='replace').read())); u = 0
        for m in re.finditer(r'(?:(\d+)\s+)?([᾽᾿\u0370-\u03ff\u1f00-\u1fff][^0-9A-Za-z<>]{25,})', t):
            v = int(m.group(1) or 1)
            if v == u + 1 or v == 1 == u + 1: u = v; yield 'v. %d' % v, re.sub(r'\s+', ' ', m.group(2)).strip()
    elif p.endswith('.html'):
        t = open(p, encoding='utf-8', errors='replace').read(); t = re.sub(r'(?is)<(script|style|nav|header|footer).*?</\1>', ' ', t); t = re.sub(r'(?i)<(p|br|div|li|h\d|tr)\b[^>]*>', '\n', t)
        for i, l in enumerate(html.unescape(re.sub(r'<[^>]+>', '', t)).split('\n')):
            if l.strip(): yield str(i), re.sub(r'\s+', ' ', l.strip())


def mostra(p, rx='', n=600):
    if not p: return
    print('=====', os.path.basename(p)); achou = 0
    for c, t in trechos(p):
        m = re.search(rx, t, re.I) if rx else True
        if not m: continue
        achou += 1; a = 0 if m is True else max(0, m.start() - n // 3); print(' [%s] %s%s' % (c, '…' if a else '', t[a:a + n]))
    if not achou: print('  nada com', rx)


def liga(r):
    if LIVRO != 'gn': sys.exit('O Sefaria só liga textos judaicos ao Gênesis. Para o Apocalipse, procure o versículo do Antigo Testamento a que ele responde: fonte.py sefaria Zechariah.4 …')
    p = pega('https://www.sefaria.org/api/links/Genesis.%s?with_text=0' % hebr('Gn ' + r)[3:].replace(':', '.'), 'liga_%s.json' % r.replace(':', '_')); G = {}
    if not p: return {}
    for x in json.load(open(p, encoding='utf-8')):
        c = x['category']; tt = x.get('collectiveTitle'); nm = tt.get('en') if isinstance(tt, dict) else x.get('index_title')
        if c == 'Commentary' and nm not in ('Rashi', 'Rashbam', 'Ibn Ezra', 'Ramban', 'Radak', 'Sforno', 'Chizkuni', 'Bekhor Shor', 'Abarbanel', 'Ralbag', 'Shadal', 'Kli Yakar', 'Or HaChaim'): continue
        if c in ('Mishnah', 'Tosefta', 'Talmud', 'Midrash', 'Targum', 'Second Temple', 'Commentary', 'Halakhah', 'Liturgy', 'Tanakh'): G.setdefault(c, []).append(x['ref'])
    return G


AUTORES = r"Rashi|Rashbam|Ibn Ezra|Nahmânides|Radak|Sforno|Maimônides|Heschel|Cassuto|Buber|Sarna|Levinas|Fílon|Josefo|Basílio|Agostinho|Orígenes|Jerônimo|Crisóstomo|Ambrósio|Efrém|Gregório de Nissa|Tomás de Aquino|Lutero|Calvino|Kierkegaard|Bonhoeffer|Westermann|[Rr]abi [A-Z]\w+|Resh Laqish|Ben (?:Zoma|Azzai|Sira)|Rav [A-Z]\w+|Hillel|Shammai|Enuma Elish|Gilgamesh|Atrahasis|Hamurábi|Enoque etíope|Jubileus|Vitorino|Ireneu|Tertuliano|Eusébio|André de Cesareia|Ecumênio|Ticônio|Primásio|Beda|Justino|Papias|Joaquim de Fiore|Plínio|Tácito|Suetônio|Pausânias|Dião Cássio|Heródoto|Virgílio"
def usadas(rx=''):
    """título ou autor -> [(capítulo, versículo, a frase em volta)]"""
    U = {}
    for n in capitulos():
        for p in capitulo(n)['passos']:
            for v, ps in p['v'].items():
                t = '\n\n'.join(ps); L = re.sub(r'\s+', ' ', limpo(t))
                for x, y in re.findall(r'\*([^*\n]{3,40})\* (\d+[ab]?(?:[:,] ?\d+[ab]?)?)', t): U.setdefault(x + ' ' + y, []).append((n, v, L[max(0, L.find(x + ' ' + y) - 230):L.find(x + ' ' + y)]))
                for x in dict.fromkeys(re.findall(AUTORES, L)): i = L.find(x); U.setdefault(x, []).append((n, v, L[max(0, i - 60):i + 170]))
    if rx:
        for k in sorted(U):
            for n, v, f in U[k]:
                if re.search(rx, k + ' ' + f, re.I): print('%s | %s | …%s…' % (k, v, f))
        return
    num = lambda s: [int(x) for x in re.findall(r'\d+', s)]; T = {}
    for k in U: m = re.match(r'(.+?) (\d.*)$', k); T.setdefault(m.group(1) if m else k, []).append((m.group(2) if m else '', sorted({x[1] for x in U[k]}, key=num)))
    for k in sorted(T, key=lambda k: -len(T[k])): print('%s: %s' % (k, '; '.join((a + ' ' if a else '') + '(' + ', '.join(b) + ')' for a, b in sorted(T[k], key=lambda x: num(x[0])))))


def main():
    a = sys.argv[1:]
    if a[:1] == ['usadas']: return usadas(*a[1:2])
    if len(a) < 2: sys.exit(__doc__)
    if a[0] == 'liga':
        for c, L in sorted(liga(a[1]).items()): print('%s (%d): %s' % (c, len(set(L)), '; '.join(dict.fromkeys(L))))
    elif a[0] == 'capitulo':
        n = int(a[1]); G = liga(str(n)); br = sorted({int(m.group(1)) for x in G.get('Midrash', []) for m in [re.match(r'Bereshit Rabbah (\d+)|Bereishit Rabbah (\d+)', x)] if m and m.group(1)} | {int(m.group(1)) for x in G.get('Midrash', []) for m in [re.match(r'Berei?shit Rabbah (\d+)', x)] if m})
        ped = ['%s.%d' % (k, n) for k in CMT] + ['Bereishit_Rabbah.%d' % x for x in br]
        with ThreadPoolExecutor(10) as x: ok = [p for p in x.map(sefaria, ped) if p]
        setenta('Gn', n)
        print(len(ok), 'textos em', FONTES, '\nBereshit Rabbah, seções deste capítulo:', br)
        for c in ('Mishnah', 'Talmud', 'Second Temple'): print(c + ':', '; '.join(dict.fromkeys(G.get(c, []))))
    elif a[0] == 'sefaria': mostra(sefaria(a[1]), *(a[2:3] + [int(x) for x in a[3:4]]))
    elif a[0] == 'setenta':
        p = setenta(*a[1].split(' '))
        for k, t in trechos(p) if p else []:
            if len(a) < 3 or k == 'v. ' + a[2]: print(k, t)
    elif a[0] == 'pagina': mostra(pega(a[1], seguro(a[2]) + '.html'), *(a[3:4] + [int(x) for x in a[4:5]]))
    elif a[0] == 'acha':
        for p in sorted(glob.glob(os.path.join(FONTES, '*%s*' % (a[2] if len(a) > 2 else '')))):
            if p.endswith(('.json', '.html')) and any(re.search(a[1], t, re.I) for _, t in trechos(p)): mostra(p, a[1], 420)
    else: sys.exit(__doc__)


if __name__ == '__main__': main()
