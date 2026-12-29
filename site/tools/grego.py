"""Grego: leitura simples para o leitor brasileiro, com acento na sílaba forte, e análise gramatical em português.
O texto é o de Nestle (1904), com o número de Strong e o código gramatical de cada palavra."""
import re, unicodedata

LET = {'α': 'a', 'β': 'b', 'γ': 'g', 'δ': 'd', 'ε': 'e', 'ζ': 'z', 'η': 'e', 'θ': 'th', 'ι': 'i', 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'x', 'ο': 'o', 'π': 'p',
       'ρ': 'r', 'σ': 's', 'ς': 's', 'τ': 't', 'υ': 'y', 'φ': 'f', 'χ': 'kh', 'ψ': 'ps', 'ω': 'o'}
VOG = set('αεηιουω'); AGUDO = {'a': 'á', 'e': 'é', 'i': 'í', 'o': 'ó', 'u': 'ú', 'y': 'ý'}
TOM, ASPERO, TREMA = '\u0300\u0301\u0342', '\u0314', '\u0308'


def limpa(w):
    """a palavra como se escreve na página"""
    return unicodedata.normalize('NFC', w)


def nua(w):
    """sem acentos, sem pontuação, em minúsculas: para comparar e procurar"""
    return re.sub('[^α-ω]', '', ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if not unicodedata.combining(c)).replace('ς', 'σ'))


def translit(w, lemma=''):
    """Ἀποκάλυψις -> Apokálypsis"""
    L = []   # [letra, sinais, maiúscula]
    for c in unicodedata.normalize('NFD', w):
        if unicodedata.combining(c):
            if L: L[-1][1] += c
        elif c.lower() in LET: L.append([c.lower(), '', c != c.lower()])
    out, i, sil, forte = [], 0, 0, None
    while i < len(L):
        c, m, _ = L[i]
        if c in VOG:
            d = L[i + 1] if i + 1 < len(L) else None; sil += 1
            par = c + d[0] if d and TREMA not in d[1] and not any(x in m for x in TOM + ASPERO) else ''   # num ditongo, o sinal fica na segunda vogal
            t = {'ου': 'u', 'αυ': 'au', 'ευ': 'eu', 'ηυ': 'eu', 'αι': 'ai', 'ει': 'ei', 'οι': 'oi', 'υι': 'yi'}.get(par)
            if t: m = d[1]; i += 1
            else: t = LET[c]
            if any(x in m for x in TOM): forte = len(out)
            out.append(('h' if ASPERO in m else '') + t)
        elif c == 'γ' and i + 1 < len(L) and L[i + 1][0] in 'γκχξ': out.append('n')
        else: out.append(LET[c])
        i += 1
    if forte is not None and sil > 1: x = out[forte]; k = next(j for j, y in enumerate(x) if y in AGUDO); out[forte] = x[:k] + AGUDO[x[k]] + x[k + 1:]
    r = ''.join(out); return r[:1].upper() + r[1:] if L and L[0][2] else r


TEMPO = {'P': 'presente (ação em curso ou de sempre)', 'I': 'imperfeito ("fazia", ação que durava)', 'F': 'futuro', 'A': 'aoristo ("fez", o fato visto por inteiro)', 'R': 'perfeito ("fez, e o efeito continua")', 'L': 'mais-que-perfeito'}
VOZ = {'A': 'voz ativa', 'M': 'voz média (o sujeito age e é tocado pela ação)', 'P': 'voz passiva', 'E': 'forma média ou passiva', 'D': 'forma média, sentido ativo', 'O': 'forma passiva, sentido ativo', 'N': 'forma média ou passiva, sentido ativo', 'Q': 'sentido ativo'}
MODO = {'I': 'indicativo', 'S': 'subjuntivo', 'O': 'optativo (desejo)', 'M': 'imperativo (ordem)', 'N': 'infinitivo', 'P': 'particípio ("que faz", "fazendo")'}
CASO = {'N': 'nominativo (quem faz ou quem é)', 'G': 'genitivo ("de")', 'D': 'dativo ("a", "para", "em", "com")', 'A': 'acusativo (o que recebe a ação)', 'V': 'vocativo (quem é chamado)'}
NUM = {'S': 'singular', 'P': 'plural'}; GEN = {'M': 'masculino', 'F': 'feminino', 'N': 'neutro'}
CLASSE = {'N': 'substantivo', 'A': 'adjetivo', 'T': 'artigo', 'R': 'pronome que liga ("que", "quem")', 'K': 'pronome ("tudo o que", "quanto")', 'P': 'pronome pessoal', 'D': 'pronome ("este", "aquele")', 'F': 'pronome reflexivo', 'S': 'pronome possessivo', 'I': 'pronome de pergunta', 'X': 'pronome indefinido', 'C': 'pronome recíproco', 'Q': 'pronome'}
SOLTAS = {'PREP': 'preposição', 'CONJ': 'conjunção', 'COND': 'partícula ("se")', 'ADV': 'advérbio', 'PRT': 'partícula', 'INJ': 'interjeição', 'HEB': 'palavra hebraica escrita em letras gregas', 'ARAM': 'palavra aramaica escrita em letras gregas'}


def morf(cod):
    p = cod.split('-'); t = p[0]; j = lambda *a: ', '.join(x for x in a if x)
    if t in SOLTAS: return SOLTAS[t] + (' de negação' if p[1:2] == ['N'] else '')
    if t == 'N' and p[1:2] == ['LI']: return 'nome de uma letra'
    if t == 'A' and p[1:2] == ['NUI']: return 'número'
    if t == 'N' and p[1:2] == ['PRI']: return 'nome próprio, sem flexão'
    if t == 'V':
        x = p[1].lstrip('2'); s = ['verbo', TEMPO.get(x[0], ''), VOZ.get(x[1], ''), MODO.get(x[2], '')]; f = p[2] if len(p) > 2 else ''
        if x[2] == 'P' and f: s += [CASO.get(f[0], ''), GEN.get(f[2:3], ''), NUM.get(f[1:2], '')]
        elif f[:1].isdigit(): s += [f[0] + 'ª pessoa', NUM.get(f[1:2], '')]
        return j(*s)
    f = p[1] if len(p) > 1 else ''; pes = ''
    if f[:1].isdigit(): pes = f[0] + 'ª pessoa'; f = f[1:]
    return j(CLASSE.get(t, 'palavra'), pes, CASO.get(f[:1], ''), GEN.get(f[2:3], ''), NUM.get(f[1:2], ''), {'S': 'grau máximo', 'C': 'grau comparativo'}.get(p[2] if len(p) > 2 else '', ''))


if __name__ == '__main__':
    for w in 'Ἀποκάλυψις Ἰησοῦ Χριστοῦ δοῦλος υἱὸν ἀνθρώπου ἐκκλησίαις ἄγγελος σάλπιγγος ᾅδου ὁ ὢν οὓς ῥομφαία ἱερεῖς αἰῶνας Ἄλφα Ὦ Λαοδικίαν εἰρήνη χαλκολιβάνῳ αὐτοῦ'.split(): print(w, translit(w), nua(w))
    for c in ('V-AAI-3S', 'V-PAP-NSM', 'V-RPP-APN', 'N-GSM', 'T-NSM', 'P-1AP', 'A-NUI', 'PRT-N', 'V-PNM-2S', 'A-NSM-S', 'N-LI'): print(c, '|', morf(c))
