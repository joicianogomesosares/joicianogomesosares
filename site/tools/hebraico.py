"""Hebraico: limpeza, transliteração simples para leitor brasileiro e análise gramatical em português."""
import re, unicodedata

TEAMIM = re.compile('[\u0591-\u05AF\u05BD\u05C0\u05C4\u05C5]')
CONS = {'א': "'", 'ב': 'v', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ו': 'v', 'ז': 'z', 'ח': 'h', 'ט': 't', 'י': 'y', 'כ': 'kh', 'ך': 'kh',
        'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n', 'ס': 's', 'ע': "'", 'פ': 'f', 'ף': 'f', 'צ': 'ts', 'ץ': 'ts', 'ק': 'q', 'ר': 'r', 'ש': 'sh', 'ת': 't'}
HARD = {'ב': 'b', 'כ': 'k', 'ך': 'k', 'פ': 'p', 'ף': 'p'}
V = {'\u05B0': 'e', '\u05B1': 'e', '\u05B2': 'a', '\u05B3': 'o', '\u05B4': 'i', '\u05B5': 'e', '\u05B6': 'e', '\u05B7': 'a', '\u05B8': 'a', '\u05B9': 'o', '\u05BA': 'o', '\u05BB': 'u', '\u05C7': 'o'}
SHVA, HOLAM, DAG = '\u05B0', '\u05B9', '\u05BC'
LONG = '\u05B4\u05B5\u05B8\u05B9'


def nua(w):
    """só as letras, sem vogais, sinais e pontuação: para comparar e procurar"""
    return re.sub('[^א-ת]', '', w)


def limpa(w):
    return unicodedata.normalize('NFC', TEAMIM.sub('', w.replace('/', ''))) if False else TEAMIM.sub('', w.replace('/', ''))


def silabas(w):
    out = []
    for ch in w:
        if ch in CONS:
            out.append([ch, ''])
        elif out and ('\u05B0' <= ch <= '\u05BC' or ch in '\u05C1\u05C2\u05C7'):
            out[-1][1] += ch
    return out


def translit(w, lemma=''):
    w = limpa(w).replace('־', '').replace('׃', '')
    if '3068' in lemma:
        pre = {'ל': 'la', 'ב': 'ba', 'ו': 'va', 'כ': 'ka', 'מ': 'me'}.get(w[0], '')
        return (pre + '-' if pre else '') + 'Adonai'
    L = silabas(w)
    r = ''
    prevv = ''      # última vogal escrita ('' = início ou sílaba fechada)
    for i, (c, m) in enumerate(L):
        vow = [x for x in m if x in V]
        v = vow[0] if vow else ''
        last = i == len(L) - 1
        nxt = L[i + 1] if not last else None
        if v == '\u05B8' and nxt and '\u05B3' in nxt[1]:
            v = '\u05C7'
        dag = DAG in m
        # vav vogal
        if c == 'ו' and i > 0:
            if dag and not v and not prevv:
                r += 'u'; prevv = 'u'; continue
            if v == HOLAM and not prevv:
                r += 'o'; prevv = 'o'; continue
            if not m and prevv == 'o':
                continue
        if c == 'ו' and i == 0 and dag and not v:
            r += 'u'; prevv = 'u'; continue
        # yod mater
        if c == 'י' and not m and i > 0 and prevv in ('i', 'e') and r and r[-1] in 'ie' and not (nxt and nxt[0] == 'ו' and (HOLAM in nxt[1] or DAG in nxt[1])):
            continue
        if c == 'י' and not m and nxt and nxt[0] == 'ו' and last is False and i == len(L) - 2 and prevv == 'a':
            continue
        # he e alef mudos
        if c == 'ה' and last and not dag and not v:
            r += 'h' if prevv in ('a', 'e') else ''
            continue
        if c == 'א' and not v:
            continue
        k = HARD[c] if (dag and c in HARD) else CONS[c]
        if c == 'ש':
            k = 's' if '\u05C2' in m else 'sh'
        if c == 'א' and i == 0:
            k = ''
        if c in 'אע' and k and (not r):
            k = "'" if c == 'ע' else ''
        dobra = dag and prevv and i > 0 and c not in 'אהחער' and not (L[i - 1][1] and SHVA in L[i - 1][1])
        # patah furtivo
        if last and v == '\u05B7' and c in 'חע' and prevv and prevv != 'a':
            r += 'a' + (k if c == 'ח' else "'")
            continue
        if last and v == '\u05B7' and c == 'ה' and dag:
            r += 'ah'; continue
        r += (k[0] if dobra and len(k) == 1 else '') + k
        if v == SHVA:
            voc = False
            if i == 0: voc = True
            elif last: voc = False
            elif dobra: voc = True
            elif L[i - 1][1] and SHVA in L[i - 1][1] and i > 1: voc = True
            elif nxt and nxt[0] == c: voc = True
            elif L[i - 1][0] == 'ו' and i == 1 and prevv == 'u': voc = False
            r += 'e' if voc else ''
            prevv = 'e' if voc else ''
        elif v:
            r += V[v]; prevv = V[v]
            if v == HOLAM: prevv = 'o'
        else:
            prevv = ''
    r = re.sub("''+", "'", r).replace("e'", "e'")
    r = r.rstrip("'") if not L or L[-1][0] != 'ע' else r
    if '3605' in lemma and r.endswith('al'):
        r = r[:-2] + 'ol'
    return r


STEM = {'q': 'Qal', 'N': 'Nifal', 'p': 'Piel', 'P': 'Pual', 'h': 'Hifil', 'H': 'Hofal', 't': 'Hitpael', 'o': 'Polel', 'O': 'Polal', 'r': 'Hitpolel', 'm': 'Poel', 'l': 'Pilpel', 'v': 'Hishtafel', 'Q': 'passivo do Qal'}
STEMX = {'Qal': 'ação simples', 'Nifal': 'passiva ou reflexiva', 'Piel': 'ação intensa ou resultado', 'Pual': 'passiva do Piel', 'Hifil': 'causativa, "fazer que"', 'Hofal': 'passiva do Hifil', 'Hitpael': 'reflexiva ou repetida'}
CONJ = {'p': 'perfeito', 'q': 'perfeito com "e"', 'i': 'imperfeito', 'w': 'forma narrativa ("e fez…")', 'h': 'coortativo ("façamos")', 'j': 'jussivo ("seja")', 'v': 'imperativo', 'r': 'particípio', 's': 'particípio passivo', 'a': 'infinitivo absoluto (reforça o verbo)', 'c': 'infinitivo'}
PES = {'1': '1ª pessoa', '2': '2ª pessoa', '3': '3ª pessoa'}
GEN = {'m': 'masculino', 'f': 'feminino', 'c': '', 'b': ''}
NUM = {'s': 'singular', 'p': 'plural', 'd': 'dual'}
SUF = {'1cs': 'meu, me', '2ms': 'teu, te', '2fs': 'teu, te (a uma mulher)', '3ms': 'dele, o', '3fs': 'dela, a', '1cp': 'nosso, nos', '2mp': 'de vocês', '2fp': 'de vocês (a mulheres)', '3mp': 'deles, os', '3fp': 'delas, as'}


def j(*a):
    return ', '.join(x for x in a if x)


def morf(code):
    parts = code[1:].split('/')
    out = []
    suf = ''
    for p in parts:
        t = p[0]
        if t == 'V':
            st, cj = STEM.get(p[1], ''), CONJ.get(p[2], '')
            pgn = p[3:]
            s = 'verbo, ' + st + (' (' + STEMX[st] + ')' if st in STEMX else '') + ', ' + cj
            if p[2] in 'rs':
                s = j(s, GEN.get(pgn[:1], ''), NUM.get(pgn[1:2], ''))
            elif pgn and pgn[0] in PES:
                s = j(s, PES[pgn[0]], GEN.get(pgn[1:2], ''), NUM.get(pgn[2:3], ''))
            out.append(s)
        elif t == 'N':
            if p[1] == 'p': out.append('nome próprio')
            elif p[1] == 'g': out.append('nome de povo')
            else: out.append(j('substantivo', GEN.get(p[2:3], ''), NUM.get(p[3:4], ''), 'ligado à palavra seguinte ("de")' if p[4:5] == 'c' else ''))
        elif t == 'A':
            out.append(j({'c': 'número', 'o': 'número ordinal', 'g': 'nome de povo'}.get(p[1], 'adjetivo'), GEN.get(p[2:3], ''), NUM.get(p[3:4], '')))
        elif t == 'P': out.append('pronome')
        elif t == 'D': out.append('advérbio')
        elif t == 'S' and p[1] == 'p': suf = SUF.get(p[2:], '')
        elif t == 'T' and p[1] == 'o': out.append('marca o objeto direto')
        elif t == 'R' and len(parts) == 1 or t == 'R' and p is parts[-1]: out.append('preposição')
        elif t == 'C' and p is parts[-1]: out.append('conjunção')
        elif t == 'T' and p is parts[-1]: out.append('partícula')
    s = '; '.join(out)
    if suf: s = (s + '; ' if s else '') + 'com o sufixo "' + suf + '"'
    return s


if __name__ == '__main__':
    import json, os
    D = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'dados', 'genesis_wlc.json')))
    for k in ('1:1', '1:2', '1:3', '1:27', '2:7', '2:18', '2:25', '3:9', '3:15', '4:9', '4:26', '6:5', '6:8', '8:1', '9:6', '9:27'):
        print(k, ' '.join(translit(w, l) for w, l, m in D[k]))
    print(morf('HC/Vqw3ms'), '|', morf('HR/Ncfsa'), '|', morf('HTo/Sp3ms'))
