"""Monta a bancada de pesquisa em trabalho/biblia/: o Antigo Testamento em hebraico, o Novo em grego, o dicionário de Strong e a concordância.
Uso: python3 site/tools/prepara.py      (na primeira vez baixa tudo, uns 20 segundos; depois só confere o que já existe)

Nada disto vai para o git, porque se refaz do zero com este comando. Precisa de internet (raw.githubusercontent.com) e do programa curl."""
import hashlib, json, os, pickle, re, subprocess, sys
import xml.etree.ElementTree as E
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import AT, BIB, OSIS, SITE, grava

GH = 'https://raw.githubusercontent.com/'
ARQ = {'wlc/%s.xml' % b: GH + 'openscriptures/morphhb/master/wlc/%s.xml' % b for b in OSIS}   # Códice de Leningrado, com raiz e gramática de cada palavra (CC BY 4.0)
ARQ['VerseMap.xml'] = GH + 'openscriptures/morphhb/master/wlc/VerseMap.xml'                      # onde a numeração hebraica difere da nossa
ARQ['HebrewStrong.xml'] = GH + 'openscriptures/HebrewLexicon/master/HebrewStrong.xml'            # dicionário das raízes
ARQ['nt.csv'] = GH + 'biblicalhumanities/Nestle1904/master/morph/Nestle1904.csv'                 # Novo Testamento grego, Nestle 1904
MARCA = '12549fed9a21'   # impressão digital do texto que usamos até aqui: se mudar, a fonte publicou outra edição
N = '{http://www.bibletechnologies.net/2003/OSIS/namespace}'


def baixa(kv):
    p, u = os.path.join(BIB, kv[0]), kv[1]
    if os.path.exists(p) and os.path.getsize(p) > 1000: return
    os.makedirs(os.path.dirname(p), exist_ok=True)
    r = subprocess.run(['curl', '-fsSL', '--retry', '3', '-m', '60', '-o', p + '.tmp', u], capture_output=True, text=True)
    if r.returncode: return '%s: %s' % (kv[0], r.stderr.strip()[:120])
    os.replace(p + '.tmp', p)


def main():
    with ThreadPoolExecutor(12) as x: ruins = [r for r in x.map(baixa, ARQ.items()) if r]
    if ruins:
        print('NÃO BAIXOU:', *ruins, sep='\n  '); sys.exit('Sem estes arquivos não há comparação com a Bíblia inteira. Confira a internet deste computador e rode de novo.')
    # numeração: brasileira -> hebraica
    dic = dict(zip(OSIS, AT)); num = {}
    for v in E.parse(os.path.join(BIB, 'VerseMap.xml')).iter('{http://www.APTBibleTools.com/namespace}verse'):
        a, b = v.get('kjv').split('.'), v.get('wlc').split('!')[0].split('.')
        if '!' in a[2] or a == b: continue   # só um pedaço do nosso versículo: fica com o número dele
        num['%s %s:%s' % (dic[a[0]], *a[1:])] = '%s %s:%s' % (dic[b[0]], *b[1:])   # título de salmo em dois versículos: vale o último, que é o texto
    grava(os.path.join(SITE, 'dados', 'numeracao.json'), json.dumps(num, ensure_ascii=False, separators=(',', ':')))
    # dicionário de Strong: número -> [forma, classe, sentido em inglês]
    S = '{http://openscriptures.github.com/morphhb/namespace}'; st = {}
    for e in E.parse(os.path.join(BIB, 'HebrewStrong.xml')).iter(S + 'entry'):
        w = e.find(S + 'w'); m = e.find(S + 'meaning'); u = e.find(S + 'usage')
        st[e.get('id')[1:]] = [w.text, w.get('pos') or '', re.sub(r'\s+', ' ', ''.join((m if m is not None else u).itertext()) if m is not None or u is not None else '')]
    grava(os.path.join(BIB, 'strong.json'), json.dumps(st, ensure_ascii=False))
    # cada palavra do Antigo Testamento, com raiz e gramática: é onde busca.py e ficha.py procuram
    T = {}
    for b in OSIS:
        for v in E.parse(os.path.join(BIB, 'wlc', b + '.xml')).iter(N + 'verse'):
            if v.get('osisID'): T[v.get('osisID')] = [(w.get('lemma') or '', w.get('morph') or '', ''.join(w.itertext()).replace('/', '')) for w in v.iter(N + 'w') if w.get('type') != 'x-ketiv']
    pickle.dump(T, open(os.path.join(BIB, 't.pkl'), 'wb'))
    marca = hashlib.sha256('\n'.join(k + ' ' + ' '.join(w[2] for w in v) for k, v in T.items()).encode()).hexdigest()[:12]
    r = subprocess.run([sys.executable, os.path.join(SITE, 'tools', 'concordancia.py'), BIB])
    if r.returncode: sys.exit(r.returncode)
    print('bancada pronta em', BIB, '|', len(T), 'versículos do Antigo Testamento |', len(st), 'raízes no dicionário |', len(num), 'versículos com numeração diferente da nossa')
    if marca != MARCA: print('AVISO: o texto hebraico baixado (%s) não é o mesmo de antes (%s). Rode confere.py e o build antes de confiar nas contagens.' % (marca, MARCA))


if __name__ == '__main__': main()
