"""O condutor: diz em que ponto está um capítulo, o que já foi feito e qual é o próximo passo. É o genesis/ROTEIRO.md em forma de programa.
Uso:
  roteiro.py 2            as etapas do capítulo 2, conferidas nos arquivos, e o que fazer agora (serve para atualizar e para capítulo que ainda não existe)
  roteiro.py 2 planta     o esqueleto do capítulo como ele está: passos, perguntas, pontes, chaves e o que cada versículo tem. Olhe o do 1 antes de planejar outro
  roteiro.py 2 plano      cria genesis/planos/02.md, o plano a preencher antes de escrever
  roteiro.py ap1          o mesmo, para o capítulo 1 do Apocalipse (apocalipse/planos/01.md). O modelo continua a ser o capítulo 1 do Gênesis
Rode a primeira forma sempre que começar, voltar ou não souber o que vem depois."""
import glob, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, EST, FONTES, LIVRO, LV, PRE, RASC, ROOT, SITE, TRAB, achados, capitulo, capitulos, dado, grava, limpo, rd

PLANOS = os.path.join(ROOT, LV['pasta'], 'planos'); VAZIO = '(preencher)'
git = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


def quando(p):
    """a última vez que o arquivo mudou: a data dele, se tem mudança por guardar; senão, a do último commit que mexeu nele"""
    r = os.path.relpath(p, ROOT); return os.path.getmtime(p) if git('status', '--porcelain', '--', r) else float(git('log', '-1', '--format=%ct', '--', r) or 0)


def semente(n):
    """a linha do capítulo na tabela de sementes do ROTEIRO (parte 16), se houver"""
    if LIVRO != 'gn': return []
    r = os.path.join(ROOT, 'genesis', 'ROTEIRO.md'); t = rd(r).split('\n## 16.')[-1].split('\n## 17.')[0] if os.path.exists(r) else ''; m = re.search(r'^\| %d \| (.+) \|$' % n, t, re.M)
    return ['Semente, vista no hebraico e ainda por conferir (ROTEIRO, parte 16):', *['- %s: %s' % x for x in zip(('o molde e onde quebra', 'a lista', 'chaves de antes que servem'), re.split(r'(?<!\\) \| ', m.group(1)))], ''] if m else []


def modelo(n):
    C = capitulo(n) if n in capitulos() else None; vs = [v for p in C['passos'] for v, _ in p['trad']] if C else []; x = VAZIO
    ant = ['%d.%s' % (c, l[3:].split()[0]) for c in capitulos() if c < n for p in capitulo(c)['passos'] for l in p['trilha'] if l.startswith('=> ')]
    return '\n'.join(['# Plano de %s %d: %s' % (LV['nome'], n, C['meta']['title'] if C and C['meta'].get('title') else x), '',
        'Preencha antes de escrever, com a ficha e o texto original abertos (genesis/ROTEIRO.md, parte 4). Enquanto houver "%s", o condutor considera o plano incompleto.' % x, '', *semente(n),
        '## A cena, a pergunta e a resposta', '- Quem ouve este capítulo pela primeira vez, onde, com que dor (a cena da abertura; nenhuma já usada): ' + x, '- A pergunta-guia, em negrito no fim da abertura: ' + x, '- A resposta do fecho, em uma frase: ' + x, '- A discussão honesta do fecho (em que ponto gente séria discorda): ' + x, '',
        '## O que o ouvido aprende', '- O molde: que frase, palavra ou ordem se repete, e onde: ' + x, '- Onde o molde quebra, e o que isso diz: ' + x, '- A lista (o que falta, o que se perde ou o que foi prometido), item por item, e onde cada um se resolve; ou por que este capítulo não tem lista: ' + x, '- A virada do capítulo (onde cabe a tabela "o que se esperava / o que está escrito"): ' + x, '- O que liga a primeira frase à última: ' + x, '',
        '## Os passos', 'título | de–até | pergunta de quem está lendo | o que a resposta deixa em aberto (é daí que nasce a pergunta seguinte)', *(['%s | %s | %s | %s' % (p['nome'], p['faixa'], p['q'] or x, x) for p in C['passos']] if C else [x]), '(lidos em sequência, só os títulos e as perguntas têm de soar como uma conversa; dois a seis versículos por passo)', '',
        '## As chaves que nascem aqui', 'id | aprendida em | nome em palavras de todo dia | uma a três frases | onde serve depois, neste capítulo e nos outros', x, '',
        '## As chaves que já chegam de outros capítulos', 'Disponíveis: ' + (' '.join(ant) or 'nenhuma'), 'chave | versículo daqui em que ela abre alguma coisa | o quê', x, '',
        '## Versículo por versículo', 'versículo | palavras a explicar, e o que as outras passagens mostram de cada uma | passagens que viram cena | vizinhos, objeto ou costume | tradição judaica e cristã | vida de hoje | a ponte para o seguinte', *(['%s | %s' % (v, x) for v in vs] if vs else [x]), ''])


def planta(n):
    from regua import PASSA, mede
    C = capitulo(n); usos = {}
    print('PLANTA DE %s %d: %s (%s)\ntese: %s\n' % (LV['nome'].upper(), n, C['meta']['title'], C['meta']['range'], C['meta']['thesis'])); par = C['intro'].split('\n\n'); q = re.search(r'\*\*([^*]+\?)\*\*', C['intro'])
    print('ABERTURA, %d parágrafos, %d palavras' % (len(par), len(limpo(C['intro']).split()))); print('\n'.join('  %d. %s…' % (i + 1, ' '.join(limpo(p).split()[:14])) for i, p in enumerate(par))); print('  pergunta-guia: %s\n' % (q.group(1) if q else 'NÃO TEM'))
    for p in C['passos']:
        for v, ps in p['v'].items():
            for k in re.findall(r'\{#([^|{}]+)\|', '\n'.join(ps)): usos.setdefault(k if '.' in k else '%d.%s' % (n, k), []).append(v)
    for i, p in enumerate(C['passos']):
        print('PASSO %d. %s | %s\n  pergunta: %s' % (i + 1, p['nome'], p['faixa'], p['q'] or 'NÃO TEM'))
        for v, ps in p['v'].items():
            t = '\n\n'.join(ps); cor = [re.sub(r'\W+$', '', x) for x in re.findall(r'\{([^|{}#]+)\|\d+\|\d+\|', t)]; pas = list(dict.fromkeys('%s %s%s' % (a, b, ':' + c if c else '') for a, b, c, _ in PASSA.findall(t))); idé = [x[4:] for x in ps if x.startswith('### ')]; ch = list(dict.fromkeys(re.findall(r'\{#([^|{}]+)\|', t)))
            print('  %-5s %4d palavras%s%s%s%s' % (v, len(limpo(t).split()), ' | ideias: ' + ' · '.join(idé) if idé else '', ' | cor: ' + ', '.join(cor) if cor else '', ' | passagens: ' + ', '.join(pas) if pas else '', ' | usa: ' + ', '.join(ch) if ch else ''))
            for x in ps:
                if x.startswith('→ '): print('         → ' + limpo(x))
        for l in p['trilha']:
            f = [y.strip() for y in l[3:].split('|')] if l.startswith('=> ') else None
            print('  ' + ('CHAVE %s: %s. Serve em: %s' % (f[0], f[1], ', '.join(usos.get('%d.%s' % (n, f[0].split()[0]), [])) + (' e depois em ' + f[3] if len(f) > 3 else '')) if f else l))
        print()
    print('FECHO, %d palavras: %s' % (len(limpo(C['fecho']).split()), C['fecho'].split('\n')[0]))


def etapas(n):
    """(nome, pronta?, o que se viu, o que fazer)"""
    p2 = '%02d' % n; cn = '%s%d' % (PRE, n); E = []; cham = lambda *a: subprocess.run([sys.executable, *[os.path.join(SITE, 'tools', a[0]), *a[1:]]], cwd=ROOT, capture_output=True, text=True); novo = n not in capitulos(); mt = lambda p: os.path.getmtime(p) if os.path.exists(p) else 0
    md = os.path.join(EST, p2 + '.md'); C = None if novo else capitulo(n); base = json.loads(rd(dado('texto'))) if os.path.exists(dado('texto')) else {}
    E.append(('bancada de pesquisa', all(os.path.exists(os.path.join(BIB, f)) for f in ('t.pkl', 'conc.json', 'strong.json')), '', 'python3 site/tools/prepara.py'))
    E.append(('capítulo aberto, com o texto original', not novo and any(r.startswith('%d:' % n) for r in base), '', 'python3 site/tools/capitulo_novo.py ' + cn))
    fi = os.path.join(TRAB, 'fichas', PRE + p2 + '.txt'); E.append(('ficha de pesquisa', os.path.exists(fi), os.path.relpath(fi, ROOT), 'python3 site/tools/ficha.py %s, e leia a ficha inteira' % cn))
    E.append(('fontes antigas baixadas', os.path.exists(os.path.join(FONTES, 'Rashi_on_Genesis.%d.json' % n)), os.path.relpath(FONTES, ROOT), 'python3 site/tools/fonte.py capitulo %d, e leia o que cada comentarista diz' % n) if LIVRO == 'gn' else
             ('fontes antigas baixadas', len(glob.glob(os.path.join(FONTES, PRE + p2 + '_*'))) > 4, os.path.relpath(FONTES, ROOT), 'python3 site/tools/fonte.py pagina https://… %s%s_autor (uma por autor: comentários antigos, historiadores romanos, inscrições), e leia cada uma' % (PRE, p2)))
    pl = os.path.join(PLANOS, p2 + '.md'); k = rd(pl).count(VAZIO) - 1 if os.path.exists(pl) else -1; E.append(('plano da trilha', k == 0 or (n == 1 and LIVRO == 'gn'), 'faltam %d campos em %s/planos/%s.md' % (k, LV['pasta'], p2) if k > 0 else '', ('preencha %s/planos/%s.md' % (LV['pasta'], p2) if k > 0 else 'python3 site/tools/roteiro.py %s plano, e preencha (ROTEIRO, parte 4)' % cn)))
    if novo: return E
    P = C['passos']; ps = [p for p in P if p['q'].endswith('?')]; nc = sum(l.startswith('=> ') for p in P for l in p['trilha']); vs = [v for p in P for v, _ in p['trad']]; sem = [v for v in vs if not any(p['v'].get(v) for p in P)]; tr = [v for p in P for v, x in p['trad'] if not x.strip()]
    ra = [f for f in (os.listdir(RASC) if os.path.isdir(RASC) else []) if re.match(PRE + p2 + r'[a-z]?\.txt$', f) and mt(os.path.join(RASC, f)) > mt(md)]
    ok = len(ps) == len(P) and nc and not sem and not tr and not ra
    if ok: E = [(a, None if b is False and a.startswith(('ficha', 'fontes')) else b, c, d) for a, b, c, d in E]   # com o estudo escrito, a pesquisa só se refaz para aprofundar
    qq = lambda L: ' '.join(L) if len(L) < 7 else '%d versículos' % len(L)
    E.append(('estudo escrito em passos, com trilha', bool(ok), '%d de %d passos com pergunta, %d chaves%s%s' % (len(ps), len(P), nc, ', sem tradução: ' + qq(tr) if tr else '', ', sem comentário: ' + qq(sem) if sem else ''),
              'python3 site/tools/monta_estudo.py %s   (há rascunho mais novo: %s)' % (cn, ', '.join(sorted(ra))) if ra else 'escreva trabalho/rascunho/%sa.txt, %sb.txt… (ROTEIRO, partes 5 a 7) e rode monta_estudo.py %s' % (PRE + p2, PRE + p2, cn)))
    tx = rd(os.path.join(EST, 'texto.txt')) if os.path.exists(os.path.join(EST, 'texto.txt')) else ''; L = [v for v in vs if not re.search(r'^%s ' % v, tx, re.M)]; S = [v for v in vs if not re.search(r'^~ %s \|' % v, tx, re.M)]; ds = os.path.join(EST, p2 + '-dossie.md'); nd = len(re.findall(r'^# [a-z]+ \|', rd(ds), re.M)) if os.path.exists(ds) else 0; na = sum(v in vs for v in achados()); fj = os.path.join(SITE, 'video', 'filmes.json')
    art = C['meta'].get('art', '').split('|')[0].strip(); fal = [x for x, y in (('leitura (texto.txt): %d versículos' % len(L), L), ('frase "~" de %d versículos' % len(S), S), ('dossiê: só %d seções' % nd, nd < 9), ('achados: só %d' % na, na < 1), ('pintura de abertura', not os.path.exists(os.path.join(SITE, 'img', art + '.jpg')))) if y]
    E.append(('em volta do texto: leitura, sentidos, dossiê, achados, pintura', not fal, '; '.join(fal) or '%d seções no dossiê, %d achados' % (nd, na), 'ROTEIRO, parte 8'))
    from quiz import do_capitulo
    qz = do_capitulo(n); fq = ['%s: %s' % (a, '; '.join(i for i, _, o in R if not o) if Q else 'ainda não existe') for a, _, Q, R in qz if not Q or any(not o for _, _, o in R)]; velho = not fq and quando(md) > quando(qz[-1][1])
    E.append(('quiz depois da leitura e quiz depois do estudo', not fq, ' / '.join(fq)[:260] or '%d perguntas%s' % (sum(len(Q) for _, _, Q, _ in qz), '. O estudo mudou depois delas: releia o quiz e veja se tudo ainda vale' if velho else ''), 'releia a leitura e o estudo como estão agora, escreva em %s/estudo/quiz/ (ROTEIRO, parte 20) e rode python3 site/tools/quiz.py %s' % (LV['pasta'], cn)))
    if not (os.path.exists(fj) and PRE + 'c%d' % n in json.loads(rd(fj))): E.append(('vídeo do capítulo', None, 'ainda não tem', 'filmes/README.md (pode ficar por último)'))
    r = cham('build.py', '--confere', str(n)); er = [l[5:] for l in r.stdout.split('\n') if l.startswith('ERRO ')]; E.append(('notas das passagens, léxico e formatos', not r.returncode, ' / '.join(er[:3])[:260] + (' … e mais %d' % (len(er) - 3) if len(er) > 3 else ''), 'python3 site/tools/build.py --confere %s mostra tudo o que falta (ROTEIRO, partes 8 e 10)' % cn))
    r = cham('regua.py', str(n)); m = re.search(r'FALTAM (\d+)', r.stdout); E.append(('régua: tão bom quanto o modelo', not r.returncode, 'faltam %s itens' % m.group(1) if m else '', 'python3 site/tools/regua.py ' + cn))
    if C['meta'].get('preparo'): E.append(('no site', False, 'está em preparo', 'apague a linha "preparo: sim" do cabeçalho de %s/estudo/%s.md: o capítulo passa a fazer parte do site' % (LV['pasta'], p2)))
    ca = os.path.join(TRAB, 'conferencia', PRE + p2 + '.ok'); alvo = max(mt(x) for x in (md, ds, os.path.join(EST, 'texto.txt'), os.path.join(EST, 'lexico.txt'), os.path.join(EST, 'achados.txt'), *[q[1] for q in qz])); E.append(('conferência completa', mt(ca) > alvo, 'nunca rodou aqui' if not mt(ca) else '' if mt(ca) > alvo else 'o texto mudou depois da última', 'python3 site/tools/confere_tudo.py %s, e leia todas as folhas de fotos, do começo ao fim' % cn))
    su = git('status', '--porcelain'); at = git('rev-list', '--count', '@{u}..HEAD'); E.append(('guardado no projeto (commit e push)', not su and at in ('0', ''), '%d arquivos por guardar' % len(su.split('\n')) if su else '%s commits por enviar' % at if at not in ('0', '') else '', 'ROTEIRO, parte 11: commit, push, página e aviso'))
    return E


def main():
    if len(sys.argv) not in (2, 3) or not sys.argv[1].isdigit(): sys.exit(__doc__)
    n = int(sys.argv[1]); m = sys.argv[2] if len(sys.argv) > 2 else ''
    if m == 'planta':
        if n not in capitulos(): sys.exit('O capítulo %d ainda não existe.' % n)
        return planta(n)
    if m == 'plano':
        p = os.path.join(PLANOS, '%02d.md' % n)
        if os.path.exists(p): sys.exit('Já existe: %s' % os.path.relpath(p, ROOT))
        grava(p, modelo(n)); return print('criado:', os.path.relpath(p, ROOT))
    if m: sys.exit(__doc__)
    E = etapas(n); prox = next((e for e in E if e[1] is False), None); print('%s %d%s' % (LV['nome'].upper(), n, ': ' + capitulo(n)['meta'].get('title', '') if n in capitulos() else ' (ainda não existe)'))
    for i, (a, ok, x, f) in enumerate(E): print('  %s %2d. %-62s %s' % ({True: 'ok   ', False: 'FALTA', None: 'opcao'}[ok], i + 1, a, x))
    print('\n' + ('AGORA: %s\n       %s' % (prox[0], prox[3]) if prox else 'Tudo pronto. Se ainda não leu o capítulo inteiro nas fotos, leia agora, como quem vai ler.'))
    print('O norte é genesis/ROTEIRO.md. O modelo é o capítulo 1 do Gênesis: python3 site/tools/roteiro.py 1 planta')


if __name__ == '__main__': main()
