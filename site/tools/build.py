"""Monta o leitor de estudo em um único arquivo HTML: site/dist/index.html.

Lê os blocos de estudo em genesis/genesis_*.md, transforma cada capítulo em dados
estruturados (texto por versículo, palavras do original, estudo em seções), embaralha
o conteúdo e junta tudo com o app, o three.js, o mapa-base e as visualizações.

Uso: python3 site/tools/build.py
Para acrescentar um bloco novo (ex.: genesis/genesis_11-20.md), basta salvar o arquivo
no mesmo formato e rodar este script de novo.
"""
import base64
import glob
import html
import json
import os
import re
import sys
import unicodedata

import markdown

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = os.path.join(ROOT, 'site')
SRC = os.path.join(SITE, 'src')

MD = markdown.Markdown(extensions=['tables', 'sane_lists'])


def md(text):
    MD.reset()
    return MD.convert(text.strip())


def md_inline(text):
    out = md(text)
    if out.startswith('<p>') and out.endswith('</p>') and out.count('<p>') == 1:
        out = out[3:-4]
    return out


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    s = re.sub(r"[^a-z0-9 ]+", '', s.replace('-', ' '))
    return re.sub(r'\s+', ' ', s).strip()


def strip_tags(h):
    return html.unescape(re.sub(r'<[^>]+>', '', h))


# ---------------------------------------------------------------- referências
BOOKS = {
    'Gn': 'Gn', 'Gênesis': 'Gn', 'Êx': 'Êx', 'Lv': 'Lv', 'Nm': 'Nm', 'Dt': 'Dt', 'Js': 'Js', 'Jz': 'Jz', 'Rt': 'Rt',
    'Sm': 'Sm', 'Rs': 'Rs', 'Cr': 'Cr', 'Ed': 'Ed', 'Ne': 'Ne', 'Et': 'Et', 'Jó': 'Jó', 'Sl': 'Sl', 'Pv': 'Pv',
    'Ec': 'Ec', 'Ct': 'Ct', 'Is': 'Is', 'Jr': 'Jr', 'Lm': 'Lm', 'Ez': 'Ez', 'Dn': 'Dn', 'Os': 'Os', 'Jl': 'Jl',
    'Am': 'Am', 'Ob': 'Ob', 'Jn': 'Jn', 'Mq': 'Mq', 'Na': 'Na', 'Hc': 'Hc', 'Sf': 'Sf', 'Ag': 'Ag', 'Zc': 'Zc',
    'Ml': 'Ml', 'Mt': 'Mt', 'Mc': 'Mc', 'Lc': 'Lc', 'Jo': 'Jo', 'At': 'At', 'Rm': 'Rm', 'Co': 'Co', 'Gl': 'Gl',
    'Ef': 'Ef', 'Fp': 'Fp', 'Cl': 'Cl', 'Ts': 'Ts', 'Tm': 'Tm', 'Tt': 'Tt', 'Fm': 'Fm', 'Hb': 'Hb', 'Tg': 'Tg',
    'Pe': 'Pe', 'Jd': 'Jd', 'Ap': 'Ap', 'Mateus': 'Mt', 'Lucas': 'Lc', 'João': 'Jo', 'Isaías': 'Is',
}
REF_RE = re.compile(r'(?:(?P<book>(?:[1-3]\s)?[A-ZÁÉÍÓÚÊÔ][a-záéíóúçãõêô]{0,6})\s)?(?P<c>\d{1,3}):(?P<v>\d{1,3})')


def link_refs(fragment, verse_index, book_id='genesis'):
    """Transforma referências de Gênesis (ex.: 6:9, Gn 8:1) em links internos.
    Processa só o texto fora das tags; mantém o 'livro corrente' dentro de parênteses."""
    parts = re.split(r'(<[^>]+>)', fragment)
    out, last_book, in_a = [], None, False
    for part in parts:
        if part.startswith('<'):
            tag = part[1:].split()[0].lower() if len(part) > 2 else ''
            if tag in ('a',):
                in_a = True
            elif tag in ('/a',):
                in_a = False
            if tag in ('/p', '/li', '/td', 'p', 'li', 'td', 'br', 'br/', '/h3', '/h4'):
                last_book = None
            out.append(part)
            continue
        if in_a:
            out.append(part)
            continue
        res, pos = [], 0
        for m in REF_RE.finditer(part):
            between = part[pos:m.start()]
            if ')' in between or re.search(r'\.\s', between):
                last_book = None
            res.append(between)
            raw_book = m.group('book')
            book = None
            prefix = ''
            if raw_book:
                key = raw_book.split()[-1]
                if key in BOOKS:
                    book = BOOKS[key]
                else:
                    prefix = raw_book + ' '
            if book is None:
                book = last_book or 'Gn'
            else:
                last_book = book
            if raw_book and raw_book.split()[-1] in BOOKS:
                last_book = book
            c, v = int(m.group('c')), int(m.group('v'))
            core = m.group(0)[len(prefix):]
            key = '%d:%d' % (c, v)
            if book == 'Gn' and key in verse_index:
                res.append(prefix + '<a class="vref" href="#" data-c="%d" data-v="%d">%s</a>' % (c, v, core))
            else:
                res.append(prefix + core)
            pos = m.end()
        tail = part[pos:]
        if ')' in tail:
            last_book = None
        res.append(tail)
        out.append(''.join(res))
    return ''.join(out)


def mark_terms(fragment, term_keys):
    """Marca <em>transliteração</em> que existe nas palavras do original como termo clicável."""
    def rep(m):
        inner = m.group(1)
        k = norm(strip_tags(inner))
        if k and k in term_keys:
            return '<em class="term" data-t="%s">%s</em>' % (html.escape(k), inner)
        return m.group(0)
    return re.sub(r'<em>(.*?)</em>', rep, fragment)


# ---------------------------------------------------------------- leitura dos blocos
def split_h1(text):
    """Divide o arquivo em seções de nível 1 (# Título)."""
    secs, cur = [], None
    for line in text.split('\n'):
        if line.startswith('# '):
            cur = {'title': line[2:].strip(), 'lines': []}
            secs.append(cur)
        elif cur is not None:
            cur['lines'].append(line)
        else:
            secs.append({'title': '', 'lines': [line]}) if not secs else secs[0]['lines'].append(line)
    return secs


def split_h(lines, prefix):
    pre, secs, cur = [], [], None
    for line in lines:
        if line.startswith(prefix + ' '):
            cur = {'title': line[len(prefix) + 1:].strip(), 'lines': []}
            secs.append(cur)
        elif cur is None:
            pre.append(line)
        else:
            cur['lines'].append(line)
    return pre, secs


def paragraphs(lines):
    paras, cur = [], []
    for line in lines:
        if line.strip() == '':
            if cur:
                paras.append(cur)
                cur = []
        elif line.strip() == '---':
            if cur:
                paras.append(cur)
                cur = []
        else:
            cur.append(line.rstrip())
    if cur:
        paras.append(cur)
    return paras


VERSE_RE = re.compile(r'^\*\*(?:(\d+):)?(\d+)\*\*\s*(.*)$')


def parse_text(lines, chap):
    items = []
    for para in paragraphs(lines):
        first = para[0]
        m = VERSE_RE.match(first)
        if m:
            c = int(m.group(1)) if m.group(1) else chap
            v = int(m.group(2))
            body = [m.group(3)] + para[1:]
            items.append({'type': 'verse', 'c': c, 'v': v, 'lines': body})
        elif len(para) == 1 and re.match(r'^\*[^*].*\*$', first.strip()):
            items.append({'type': 'heading', 'html': md_inline(first.strip()[1:-1])})
        elif items and items[-1]['type'] == 'verse':
            items[-1]['lines'].append('')
            items[-1]['lines'].extend(para)
        else:
            items.append({'type': 'para', 'html': md_inline(' '.join(para))})
    out = []
    for it in items:
        if it['type'] == 'verse':
            chunks, cur = [], []
            for ln in it['lines']:
                if ln == '':
                    if cur:
                        chunks.append(cur)
                        cur = []
                else:
                    cur.append(ln)
            if cur:
                chunks.append(cur)
            poetic = any(len(ch) > 1 for ch in chunks) or len(chunks) > 1
            html_parts = []
            for ch in chunks:
                html_parts.append('<br>'.join(md_inline(x) for x in ch))
            it2 = {'type': 'verse', 'c': it['c'], 'v': it['v'], 'html': '<span class="stanza"></span>'.join(html_parts) if poetic else html_parts[0]}
            if poetic:
                it2['poetic'] = True
            out.append(it2)
        else:
            out.append(it)
    return out


def parse_table(lines):
    rows = []
    for line in lines:
        line = line.strip()
        if not line.startswith('|'):
            continue
        cells = [c.strip() for c in line.strip('|').split('|')]
        if all(re.match(r'^:?-+:?$', c) for c in cells):
            continue
        rows.append(cells)
    if rows and norm(rows[0][0]) in ('palavra',):
        rows = rows[1:]
    words = []
    for r in rows:
        if len(r) < 3:
            continue
        pron_html = md_inline(r[1])
        keys = [norm(strip_tags(md_inline(p))) for p in re.split(r'\s/\s', r[1])]
        keys = [k for k in keys if k]
        words.append({'heb': r[0], 'pron': pron_html, 'keys': keys, 'mean': md_inline(' | '.join(r[2:]))})
    return words


def parse_study(lines, verse_index, term_keys):
    pre, secs = split_h(lines, '###')
    out = []
    if ''.join(pre).strip():
        out.append({'title': 'Introdução', 'html': md('\n'.join(pre))})
    for s in secs:
        h = md('\n'.join(s['lines']))
        h = mark_terms(link_refs(h, verse_index), term_keys)
        title = s['title']
        warn = title.startswith('⚠️')
        title = title.replace('⚠️', '').strip()
        sec = {'title': md_inline(title), 'html': h}
        if norm(title) == 'para a fe':
            sec['faith'] = True
        if warn:
            sec['warning'] = True
        out.append(sec)
    return out


def chapter_title(raw):
    m = re.match(r'CAPÍTULO\s+(\d+)\s*(\(([^)]*)\))?\s*:\s*(.*)$', raw)
    if not m:
        return None
    return int(m.group(1)), (m.group(3) or ''), m.group(4).strip()


def build_book_genesis():
    files = sorted(glob.glob(os.path.join(ROOT, 'genesis', 'genesis_*-*.md')),
                   key=lambda p: int(re.search(r'_(\d+)-', p).group(1)))
    pages, blocks = {}, []
    raw_chapters = []
    intro = None
    for path in files:
        a, b = map(int, re.search(r'_(\d+)-(\d+)\.md$', path).group(1, 2))
        text = open(path, encoding='utf-8').read()
        secs = split_h1(text)
        block = {'id': '%d-%d' % (a, b), 'range': [a, b], 'available': True, 'chapters': [], 'extra': []}
        for s in secs:
            ct = chapter_title(s['title'])
            if ct:
                raw_chapters.append((ct, s, block))
                block['chapters'].append(ct[0])
            elif s['title'].upper().startswith('FECHANDO'):
                block['closing'] = s
            elif s['title'] and a == 1 and intro is None:
                intro = s
        blocks.append(block)

    # índice de versículos (para links) antes de gerar o HTML
    verse_index = {}
    parsed = []
    for (n, rng, title), s, block in raw_chapters:
        pre, h2 = split_h(s['lines'], '##')
        parts = {x['title'].lower(): x['lines'] for x in h2}
        text_items = parse_text(parts.get('o texto', []), n)
        for it in text_items:
            if it['type'] == 'verse':
                verse_index['%d:%d' % (it['c'], it['v'])] = n
        parsed.append((n, rng, title, pre, parts, text_items, block))

    all_terms = {}
    for n, rng, title, pre, parts, text_items, block in parsed:
        words = parse_table(parts.get('as palavras do original', []))
        term_keys = {}
        for w in words:
            for k in w['keys']:
                term_keys[k] = True
                all_terms.setdefault(k, {'heb': w['heb'], 'pron': w['pron'], 'mean': w['mean'], 'ch': n})
        for w in words:
            w['mean'] = link_refs(w['mean'], verse_index)
        for it in text_items:
            if it['type'] == 'verse' or it['type'] == 'para':
                it['html'] = mark_terms(it['html'], term_keys)
        note = md(' '.join(l.strip() for l in pre if l.strip()).strip('*')) if ''.join(pre).strip() else ''
        if note:
            note = link_refs(note, verse_index)
        study = parse_study(parts.get('a interpretação', []), verse_index, term_keys)
        verses = [it for it in text_items if it['type'] == 'verse']
        page = {
            'type': 'chapter', 'n': n, 'title': title,
            'range': rng or ('%d:%d–%d' % (n, verses[0]['v'], verses[-1]['v']) if verses else ''),
            'note': note, 'text': text_items, 'words': words, 'study': study,
            'verses': len(verses), 'block': block['id'],
        }
        pages['genesis/%d' % n] = page

    # termos de outros capítulos também ficam disponíveis (glossário geral)
    if intro:
        pre, h2 = split_h(intro['lines'], '##')
        body = []
        for x in h2:
            _, h3 = split_h(x['lines'], '###')
            lead, _ = split_h(x['lines'], '###')
            if ''.join(lead).strip():
                body.append({'title': md_inline(x['title']), 'html': md('\n'.join(lead))})
            for s in h3:
                body.append({'title': md_inline(s['title']), 'html': link_refs(md('\n'.join(s['lines'])), verse_index)})
        subtitle = ' '.join(l.strip() for l in pre if l.strip() and l.strip() != '---')
        pages['genesis/intro'] = {'type': 'article', 'title': 'Antes de começar', 'kicker': intro['title'],
                                  'lead': md_inline(subtitle.strip('*')) if subtitle else '', 'sections': body}
    for block in blocks:
        s = block.get('closing')
        if s:
            pre, h3 = split_h(s['lines'], '###')
            secs = []
            if ''.join(pre).strip():
                secs.append({'title': 'Síntese', 'html': link_refs(md('\n'.join(pre)), verse_index)})
            for x in h3:
                secs.append({'title': md_inline(x['title']), 'html': link_refs(md('\n'.join(x['lines'])), verse_index)})
            pid = 'genesis/fecho-%s' % block['id']
            pages[pid] = {'type': 'article', 'title': 'Fechando os capítulos %d a %d' % tuple(block['range']),
                          'kicker': 'Síntese do bloco', 'lead': '', 'sections': secs}
            block['extra'].append(pid)
        block.pop('closing', None)

    # blocos ainda não disponíveis
    have = {tuple(b['range']) for b in blocks}
    for a in range(1, 51, 10):
        if (a, a + 9) not in have:
            blocks.append({'id': '%d-%d' % (a, a + 9), 'range': [a, a + 9], 'available': False, 'chapters': [], 'extra': []})
    blocks.sort(key=lambda b: b['range'][0])

    glossary = sorted(({'key': k, **v} for k, v in all_terms.items()), key=lambda x: x['key'])
    book = {
        'id': 'genesis', 'name': 'Gênesis', 'heb': 'בְּרֵאשִׁית', 'hebName': 'Bereshit', 'meaning': 'No princípio',
        'group': 'pentateuco', 'chapters': 50, 'available': True, 'blocks': blocks,
        'intro': 'genesis/intro' if intro else None,
        'description': 'A criação, a queda, o dilúvio, os patriarcas e José: as origens do mundo e do povo de Deus, lidas a partir do hebraico.',
    }
    return book, pages, verse_index, glossary


LIBRARY = [
    {'id': 'pentateuco', 'name': 'Pentateuco (Torá)', 'books': [
        ('genesis', 'Gênesis', 50), ('exodo', 'Êxodo', 40), ('levitico', 'Levítico', 27), ('numeros', 'Números', 36), ('deuteronomio', 'Deuteronômio', 34)]},
    {'id': 'historicos', 'name': 'Livros históricos', 'books': [
        ('josue', 'Josué', 24), ('juizes', 'Juízes', 21), ('rute', 'Rute', 4), ('1samuel', '1 Samuel', 31), ('2samuel', '2 Samuel', 24),
        ('1reis', '1 Reis', 22), ('2reis', '2 Reis', 25), ('1cronicas', '1 Crônicas', 29), ('2cronicas', '2 Crônicas', 36),
        ('esdras', 'Esdras', 10), ('neemias', 'Neemias', 13), ('ester', 'Ester', 10)]},
    {'id': 'poeticos', 'name': 'Livros poéticos e sapienciais', 'books': [
        ('jo', 'Jó', 42), ('salmos', 'Salmos', 150), ('proverbios', 'Provérbios', 31), ('eclesiastes', 'Eclesiastes', 12), ('cantares', 'Cânticos', 8)]},
    {'id': 'profetas', 'name': 'Profetas', 'books': [
        ('isaias', 'Isaías', 66), ('jeremias', 'Jeremias', 52), ('lamentacoes', 'Lamentações', 5), ('ezequiel', 'Ezequiel', 48), ('daniel', 'Daniel', 12),
        ('oseias', 'Oseias', 14), ('joel', 'Joel', 3), ('amos', 'Amós', 9), ('obadias', 'Obadias', 1), ('jonas', 'Jonas', 4), ('miqueias', 'Miqueias', 7),
        ('naum', 'Naum', 3), ('habacuque', 'Habacuque', 3), ('sofonias', 'Sofonias', 3), ('ageu', 'Ageu', 2), ('zacarias', 'Zacarias', 14), ('malaquias', 'Malaquias', 4)]},
    {'id': 'evangelhos', 'name': 'Evangelhos e Atos', 'books': [
        ('mateus', 'Mateus', 28), ('marcos', 'Marcos', 16), ('lucas', 'Lucas', 24), ('joao', 'João', 21), ('atos', 'Atos', 28)]},
    {'id': 'cartas', 'name': 'Cartas e Apocalipse', 'books': [
        ('romanos', 'Romanos', 16), ('1corintios', '1 Coríntios', 16), ('2corintios', '2 Coríntios', 13), ('galatas', 'Gálatas', 6), ('efesios', 'Efésios', 6),
        ('filipenses', 'Filipenses', 4), ('colossenses', 'Colossenses', 4), ('1tessalonicenses', '1 Tessalonicenses', 5), ('2tessalonicenses', '2 Tessalonicenses', 3),
        ('1timoteo', '1 Timóteo', 6), ('2timoteo', '2 Timóteo', 4), ('tito', 'Tito', 3), ('filemom', 'Filemom', 1), ('hebreus', 'Hebreus', 13),
        ('tiago', 'Tiago', 5), ('1pedro', '1 Pedro', 5), ('2pedro', '2 Pedro', 3), ('1joao', '1 João', 5), ('2joao', '2 João', 1), ('3joao', '3 João', 1),
        ('judas', 'Judas', 1), ('apocalipse', 'Apocalipse', 22)]},
]


def scramble(obj, key):
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    k = key.encode('utf-8')
    x = bytes(b ^ k[i % len(k)] ^ ((i * 31) & 0xFF) for i, b in enumerate(raw))
    return base64.b64encode(x).decode('ascii')


def read(p):
    return open(p, encoding='utf-8').read()


def main():
    book, pages, verse_index, glossary = build_book_genesis()
    library = []
    for g in LIBRARY:
        books = []
        for bid, name, nch in g['books']:
            if bid == 'genesis':
                books.append(book)
            else:
                books.append({'id': bid, 'name': name, 'chapters': nch, 'available': False})
        library.append({'id': g['id'], 'name': g['name'], 'books': books})
    data = {'library': library, 'pages': pages, 'verseIndex': {'genesis': verse_index}, 'glossary': {'genesis': glossary}}

    key = 'bereshit-' + str(len(json.dumps(data)) % 9973)
    payload = scramble(data, key)

    visuals = sorted(glob.glob(os.path.join(SRC, 'visuals', 'ch*.js')))
    if os.path.exists(os.path.join(SRC, 'visuals', 'covers.js')):
        visuals.append(os.path.join(SRC, 'visuals', 'covers.js'))
    import subprocess
    vis_tags, skipped = [], []
    for v in visuals:
        chk = subprocess.run(['node', '--check', v], capture_output=True, text=True)
        if chk.returncode != 0:
            skipped.append(os.path.basename(v))
            continue
        vis_tags.append('<script>/* %s */\ntry {\n%s\n} catch (e) { console.error("visual %s", e); }\n</script>' % (
            os.path.basename(v), read(v).replace('</script', '<\\/script'), os.path.basename(v)))
    if skipped:
        print('AVISO: visualizações com erro de sintaxe foram puladas:', ', '.join(skipped))

    tpl = read(os.path.join(SRC, 'app.html'))
    def safe(js):
        return js.replace('</script', '<\\/script')
    rep = {
        '/*@CSS@*/': read(os.path.join(SRC, 'app.css')) + '\n' + read(os.path.join(SRC, 'visuals', '_kit.css')),
        '/*@THREE@*/': safe(read(os.path.join(SITE, 'vendor', 'three.min.js'))),
        '/*@BASEMAP@*/': safe(read(os.path.join(SRC, 'basemap.js'))),
        '/*@KIT@*/': safe(read(os.path.join(SRC, 'visuals', '_kit.js'))),
        '<!--@VISUALS@-->': '\n'.join(vis_tags),
        '/*@APP@*/': safe(read(os.path.join(SRC, 'app.js'))),
        '@PAYLOAD@': payload,
        '@KEY@': key,
    }
    for k, v in rep.items():
        if k not in tpl:
            sys.exit('marcador ausente no app.html: ' + k)
        tpl = tpl.replace(k, v)
    os.makedirs(os.path.join(SITE, 'dist'), exist_ok=True)
    out = os.path.join(SITE, 'dist', 'index.html')
    open(out, 'w', encoding='utf-8').write(tpl)
    n_ch = sum(1 for p in pages.values() if p['type'] == 'chapter')
    print('ok: %s (%.0f KB) · %d capítulos · %d versículos · %d termos · %d visualizações' % (
        os.path.relpath(out, ROOT), os.path.getsize(out) / 1024, n_ch, len(verse_index), len(glossary), len(vis_tags)))
    if '--dump' in sys.argv:
        json.dump(data, open(os.path.join(SITE, 'dist', 'data-debug.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
