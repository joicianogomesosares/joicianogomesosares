"""Os quizzes: mostra um quiz inteiro em texto, para reler como quem responde, e mede se ele está bem feito.
Uso: python3 site/tools/quiz.py 2          os quizzes do capítulo 2: o das leituras que passam por ele e o do estudo (ap1: Apocalipse 1)
     python3 site/tools/quiz.py 2 mede     só as medidas
     python3 site/tools/quiz.py            todos, numa tabela

O formato e as regras de conteúdo estão em genesis/ROTEIRO.md, parte 20. Quem confere o formato é o build.py. Aqui se mede o jeito:
quantas perguntas, quantos formatos, se todo passo da trilha foi perguntado, se a resposta certa não se entrega pelo tamanho, e os vícios de escrita."""
import collections, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import EST, LV, PRE, capitulo, capitulos, limpo, rd

PASTA = os.path.join(EST, 'quiz')
MARCAS = r'(\+|-|\*|\d\.|texto:|tradição:|hipótese:) (.+)$'
NOMES = {'escolha': 'escolha uma', 'texto': 'está ou não está', 'vozes': 'de quem é a voz', 'ordem': 'ponha em ordem', 'pares': 'ligue os pares'}


def le(p):
    """o arquivo de um quiz -> [{tipo, vs, q, cit, o: [(marca, resposta, porquê)], x}]"""
    out = []
    for bl in re.split(r'^\? ', '\n'.join(l for l in rd(p).split('\n') if not l.startswith('#')), flags=re.M)[1:]:
        ls = [l.strip() for l in bl.split('\n') if l.strip()]; tipo, _, vs = [x.strip() for x in ls[0].partition('|')]; d = {'tipo': tipo, 'vs': [v.strip() for v in vs.split(',')], 'q': '', 'cit': '', 'o': [], 'x': ''}
        for l in ls[1:]:
            m = re.match(MARCAS, l)
            if l[:2] == '> ': d['cit'] += ' ' + l[2:]
            elif l[:2] == '= ' or d['x']: d['x'] += ' ' + l.lstrip('= ')
            elif m: a, _, b = m.group(2).partition(' | '); d['o'].append((m.group(1).rstrip(':.'), a.strip(), b.strip()))
            else: d['q'] += ' ' + l
        out.append({k: v.strip() if isinstance(v, str) else v for k, v in d.items()})
    return out


def leituras(n):
    """os textos da leitura que passam pelo capítulo n: [(número, título, primeiro versículo, último)]"""
    out = []
    for a, f, t in re.findall(r'^@(\d+) \| ([^|]+) \| (.+)$', rd(os.path.join(EST, 'texto.txt')), re.M):
        x = [int(c) for c in re.findall(r'(\d+):', f)]
        if x[0] <= n <= x[-1]: out.append((int(a), t.strip(), f.strip()))
    return out


arq = lambda k, n: os.path.join(PASTA, '%s-%02d.txt' % (k, n))
puro = lambda t: limpo(re.sub(r'\{#[^|{}]+\|([^{}]+)\}', r'\1', re.sub(r'\{([^|{}#]+)\|\d+(?:\|[^|{}]+)?\}', r'\1', t))).replace('_____', '…')
pal = lambda t: len(puro(t).split())
cont = lambda t: {w for w in re.findall(r'[a-zà-ú]{5,}', puro(t).lower())} - {'capítulo', 'texto', 'quando', 'porque', 'sobre', 'estudo', 'estas', 'coisas', 'versículo', 'palavra', 'frase', 'ponha', 'ordem', 'ligue', 'história'}
miolo = lambda q: cont(q['q'] + ' ' + ' '.join(a for m, a, _ in q['o'] if m != '-'))   # do que a pergunta trata: ela e o que está certo


def confere(k, n, Q, passos=None, irmas=()):
    """[(item, como está, 1 passou / 0 falta)]: k é 'leitura' ou 'estudo'; passos: a trilha do capítulo; irmas: as perguntas dos quizzes da leitura, para o do estudo não repetir"""
    from regua import GRAFIA, VICIOS
    R = []; ok = lambda i, a, b: R.append((i, a, int(bool(b)))); est = k == 'estudo'; tr = passos and all(p['q'] for p in passos); mn, mx = (8, 12) if est and tr else (6, 9) if est else (4, 8)
    ok('perguntas, de %d a %d' % (mn, mx), len(Q), mn <= len(Q) <= mx); f = collections.Counter(q['tipo'] for q in Q); mf = 3 if est else 2
    ok('jeitos de perguntar, pelo menos %d' % mf, ', '.join('%d %s' % (v, a) for a, v in f.most_common()), len(f) >= mf); ok('nem tudo é múltipla escolha (até 7 em 10)', '%d de %d' % (f['escolha'], len(Q)), f['escolha'] <= round(len(Q) * .7))
    seg = [Q[i]['tipo'] for i in range(len(Q) - 3) if len({q['tipo'] for q in Q[i:i + 4]}) == 1]; ok('nunca quatro perguntas seguidas do mesmo jeito', 'sim' if not seg else 'há quatro de ' + seg[0], not seg)
    if est and tr:
        dos = {v: i for i, p in enumerate(passos) for v, _ in p['trad']}; vist = {dos[v] for q in Q for v in q['vs'] if v in dos}; fal = [p['nome'] for i, p in enumerate(passos) if i not in vist]; ok('todo passo da trilha é perguntado', 'sim' if not fal else 'faltam: ' + '; '.join(fal), not fal)
        ch = {c for q in Q for c in re.findall(r'\{#([^|{}]+)\|', q['x'] + ' '.join(z for _, _, z in q['o']))}; ok('chaves lembradas nas respostas', len(ch), len(ch) >= 5)
    e = [q for q in Q if q['tipo'] == 'escolha']; lon = [q for q in e for c in [next((pal(a) for m, a, _ in q['o'] if m == '+'), 0)] if c > 1.15 * max([pal(a) for m, a, _ in q['o'] if m == '-'] or [0])]
    ok('a certa não se entrega por ser a mais comprida (até 1/3)', '%d de %d%s' % (len(lon), len(e), ': ' + ' / '.join(puro(q['q'])[:45] for q in lon) if len(lon) > max(1, len(e) / 3) else ''), len(lon) <= max(1, len(e) / 3))
    ok('na múltipla escolha, quatro respostas (três, só às vezes)', '%d com três' % sum(len(q['o']) < 4 for q in e), sum(len(q['o']) < 4 for q in e) <= max(1, len(e) / 3))
    g = lambda nome, L, lim: ok('%s: até %d palavras' % (nome, lim), 'sim' if not L else '%d: %s' % (len(L), ' / '.join(L)), not L)
    g('pergunta', [puro(q['q'])[:50] for q in Q if pal(q['q']) > 42], 42); g('resposta', [puro(a)[:50] for q in Q for _, a, _ in q['o'] if pal(a) > (22 if q['tipo'] == 'pares' else 18)], 18); g('cada porquê', [puro(b)[:50] for q in Q for _, _, b in q['o'] if pal(b) > 34], 34); g('explicação', [puro(q['x'])[:50] for q in Q if pal(q['x']) > 80], 80)
    cur = [puro(q['q'])[:50] for q in Q if pal(q['x']) < 12]; ok('explicação que ensina alguma coisa (12 palavras ou mais)', 'sim' if not cur else ' / '.join(cur), not cur)
    if irmas:
        rep = [puro(q['q'])[:50] for q in Q for z in irmas for a, b in [(miolo(q), miolo(z))] if a and b and len(a & b) / min(len(a), len(b)) > .6]; ok('o estudo não repete a pergunta da leitura', 'sim' if not rep else ' / '.join(rep), not rep)
    t = '\n'.join(' '.join([q['q'], q['cit'], q['x']] + [a + ' ' + b for _, a, b in q['o']]) for q in Q); L = puro(t)
    for nome, rx, teto in VICIOS:
        a = re.findall(rx, L); lim = teto if teto is not None else max(1, len(L.split()) // 400)
        if len(a) > lim: ok(nome, '%d (até %d): %s' % (len(a), lim, '; '.join(str(x)[:50] for x in a)), 0)
    gr = sorted({'%s → %s' % (x, b) for a, b in GRAFIA.items() for x in re.findall(a, t)})
    if gr: ok('nomes com a grafia de sempre', 'troque ' + '; '.join(gr), 0)
    return R


def do_capitulo(n):
    """[(nome, arquivo, perguntas ou None, medidas)] do capítulo: as leituras que passam por ele e o estudo"""
    out, irmas = [], []
    for a, t, f in leituras(n):
        p = arq('leitura', a); Q = le(p) if os.path.exists(p) else None; irmas += Q or []; out.append(('leitura %d, %s (%s)' % (a, t, f), p, Q, confere('leitura', a, Q) if Q else []))
    p = arq('estudo', n); Q = le(p) if os.path.exists(p) else None; out.append(('estudo do capítulo %d' % n, p, Q, confere('estudo', n, Q, capitulo(n)['passos'], irmas) if Q else [])); return out


def mostra(nome, Q):
    print('\n%s\n%s' % (nome.upper(), '=' * len(nome)))
    for i, q in enumerate(Q):
        print('\n%d. [%s] %s   (%s)' % (i + 1, NOMES.get(q['tipo'], q['tipo']), puro(q['q']), ', '.join(q['vs'])))
        if q['cit']: print('   “%s”' % puro(q['cit']))
        for m, a, b in q['o']: print('   %s %s%s' % (m, puro(a), '\n       ' + puro(b) if b else ''))
        print('   => ' + puro(q['x']))


def main():
    if len(sys.argv) < 2:
        print('%-46s %-9s %-8s %-9s FALTA' % ('quiz', 'perguntas', 'formatos', 'palavras')); feito = set()
        for n in capitulos():
            for nome, p, Q, R in do_capitulo(n):
                if p in feito: continue
                feito.add(p); print('%-46s %-9s %-8s %-9s %s' % (nome[:46], len(Q) if Q else 'não tem', len({q['tipo'] for q in Q}) if Q else '', sum(pal(' '.join([q['q'], q['x']] + [a + ' ' + b for _, a, b in q['o']])) for q in Q) if Q else '', '; '.join(i for i, _, o in R if not o)))
        return
    if not sys.argv[1].isdigit() or len(sys.argv) > 3: sys.exit(__doc__)
    falta = 0; so = len(sys.argv) > 2
    for nome, p, Q, R in do_capitulo(int(sys.argv[1])):
        if not Q: print('\n%s: ainda não existe (%s)' % (nome, os.path.relpath(p))); falta += 1; continue
        if not so: mostra(nome, Q)
        print('\nMEDIDAS: ' + nome); falta += sum(not o for _, _, o in R)
        for i, a, o in R: print('  %s %-58s %s' % ('ok   ' if o else 'FALTA', i, a))
    print('\n' + ('Nada falta pela medida. Agora responda você, errando de propósito: node site/tools/olha.js quiz %s%s' % (PRE, sys.argv[1]) if not falta else 'FALTAM %d itens.' % falta)); sys.exit(1 if falta else 0)


if __name__ == '__main__': main()
