"""Abre um capítulo que ainda não existe: põe o hebraico na base do site, lista as raízes que o léxico não tem e cria os arquivos vazios.
Uso: python3 site/tools/capitulo_novo.py 21      (precisa da bancada: python3 site/tools/prepara.py)

O capítulo nasce com a linha "preparo: sim" no cabeçalho: fica guardado, mas fora do site, e o resto do site continua podendo ser montado.
Quando estiver completo, apague essa linha (roteiro.py avisa a hora). Um capítulo por vez."""
import collections, json, os, re, subprocess, sys
import xml.etree.ElementTree as E
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import BIB, EST, SITE, TRAB, bancada, bras, grava, rd

NS = '{http://www.bibletechnologies.net/2003/OSIS/namespace}'


def hebraico():
    """Gênesis inteiro, na numeração das nossas Bíblias: '1:1' -> [[palavra, raízes, gramática], …]. Onde o texto escrito e o texto lido diferem, fica o lido."""
    V, dif = {}, {}
    for v in E.parse(os.path.join(BIB, 'wlc', 'Gen.xml')).iter(NS + 'verse'):
        r = bras('Gn ' + v.get('osisID')[4:].replace('.', ':'))[3:]; ws = []
        for w in v:
            tag = w.tag.split('}')[1]
            if tag == 'w':
                if w.get('type') == 'x-ketiv': dif.setdefault(r, []).append('escrito ' + ''.join(w.itertext()).replace('/', '')); continue
                ws.append([''.join(w.itertext()), w.get('lemma'), w.get('morph')])
            elif tag == 'note':
                q = [[''.join(x.itertext()), x.get('lemma'), x.get('morph')] for x in w.iter(NS + 'w')]; ws += q
                if q: dif.setdefault(r, []).append('lido ' + ' '.join(x[0].replace('/', '') for x in q))
            elif tag == 'seg' and ws: ws[-1][0] += {'x-maqqef': '־', 'x-sof-pasuq': '׃'}.get(w.get('type'), '')
        V[r] = ws
    return V, dif


def main():
    if len(sys.argv) != 2 or not sys.argv[1].isdigit(): sys.exit(__doc__)
    bancada(); n = int(sys.argv[1]); p = os.path.join(SITE, 'dados', 'genesis_wlc.json'); base = json.loads(rd(p)); V, dif = hebraico()
    ruins = [r for r in base if V.get(r) != base[r]]
    if ruins: sys.exit('O texto baixado difere do que o site já usa em: %s. Não mudei nada: descubra por quê antes de seguir.' % ', '.join(ruins[:12]))
    ordem = lambda r: tuple(map(int, r.split(':'))); meus = [r for r in V if ordem(r)[0] == n]; ja = [r for r in meus if r in base]
    base.update({r: V[r] for r in meus}); base = {r: base[r] for r in sorted(base, key=ordem)}
    raiz = lambda l: [re.match(r'\d+', x.strip()).group() for x in l.split('/') if re.match(r'\d+', x.strip())]
    ST = json.loads(rd(os.path.join(BIB, 'strong.json'))); con = json.loads(rd(os.path.join(BIB, 'conc.json')))['heb']; pr = os.path.join(SITE, 'dados', 'raizes.json'); RZ = json.loads(rd(pr))
    tem = {l.split('|')[0] for l in rd(os.path.join(EST, 'lexico.txt')).split('\n') if '|' in l}; occ = collections.OrderedDict()
    for r in meus:
        for w, l, m in V[r]:
            for k in raiz(l): occ.setdefault(k, []).append((r, w.replace('/', '')))
    novas = [k for k in occ if k not in tem]
    for k in occ: RZ.setdefault(k, ST.get(k, ['?'])[0])
    grava(p, json.dumps(base, ensure_ascii=False, separators=(',', ':'))); grava(pr, json.dumps({k: RZ[k] for k in sorted(RZ, key=int)}, ensure_ascii=False))
    lst = os.path.join(TRAB, 'raizes-novas-%02d.txt' % n)
    grava(lst, '# raiz | forma de dicionário | classe | como aparece aqui | versículos | vezes na Bíblia | sentido em inglês (Strong, só para começar)\n' + ''.join('%s | %s | %s | %s | %s | %d | %s\n' % (k, *ST.get(k, ['?', '?'])[:2], occ[k][0][1], ' '.join(dict.fromkeys(x[0] for x in occ[k])), sum(map(len, con.get(k, {}).values())), ST.get(k, ['', '', '?'])[2][:120]) for k in novas))
    md, ds = (os.path.join(EST, '%02d%s.md' % (n, x)) for x in ('', '-dossie'))
    if not os.path.exists(md):
        grava(md, 'n: %d\npreparo: sim\ntitle: \nrange: %d:1–%s\nart: arquivo | larga ou retrato | 50%% 40%% | Autor, Título, ano. Museu\nabre: hebraico | leitura | tradução | %d:1\ncor: #6b3a1f | #e8b07a | #1c1210 | #f2cfa0\nthesis: \n\nAbertura.\n\n# Título do passo | %d:1-%s | Pergunta?\n%s\n~~~\n\n## Título do fecho\n' % (n, n, meus[-1].split(':')[1], n, n, meus[-1].split(':')[1], '\n'.join(r + ' ' for r in meus)))
        grava(ds, 'title: \nthesis: \n\n')
    print('capítulo %d: %d versículos, %d palavras, %d raízes, %d novas -> %s' % (n, len(meus), sum(len(V[r]) for r in meus), len(occ), len(novas), lst), '(o hebraico já estava na base)' if ja else '')
    if any(ordem(r)[0] == n for r in dif): print('escrito e lido diferem em:', '; '.join('%s %s' % (r, ', '.join(x)) for r, x in dif.items() if ordem(r)[0] == n))
    for x in (['concordancia.py'], ['ficha.py', str(n)]): subprocess.run([sys.executable, os.path.join(SITE, 'tools', x[0]), *x[1:]], check=True)
    print('o próximo passo: python3 site/tools/roteiro.py %d' % n)


if __name__ == '__main__': main()
