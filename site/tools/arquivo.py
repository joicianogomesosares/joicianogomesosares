#!/usr/bin/env python3
"""Junta o site inteiro (letras, imagens, 3D e vídeos mais leves) em um único HTML, que abre sem internet.
Rode depois do build.py:  python3 site/tools/arquivo.py [saida.html]
  --leve: menos de 10 MB, o limite do WhatsApp para abrir HTML. Só o vídeo do livro, imagens menores, textos e 3D comprimidos,
          e letras só com os sinais que o texto usa (precisa de fonttools e brotli).
Cada arquivo vai em base64 num <script type="text/plain">, e ARQ() só o abre quando a página pede."""
import base64, io, json, os, re, subprocess, sys, zlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST, LEVE = os.path.join(SITE, 'dist'), os.path.join(SITE, 'video', 'leve')
WPP = '--leve' in sys.argv; ARGS = [a for a in sys.argv[1:] if a != '--leve']
SAI = ARGS[0] if ARGS else os.path.join(os.path.dirname(SITE), 'genesis-para-whatsapp.html' if WPP else 'genesis-lido-do-hebraico.html')

# descompressor (deflate) sem depender de recurso novo do navegador
INF = open(os.path.join(SITE, 'src', 'inf.js'), encoding='utf-8').read().strip()

ARQ = r"""window.ARQ=(function(){var c={};function f(p){if(c[p])return c[p];var q=p,e=document.getElementById("arq:"+q);
if(!e){q=p.replace(/_[mc]\.webp$|_p\.jpg$/,".jpg");if(c[q])return c[q];e=document.getElementById("arq:"+q)}if(!e)return p;
if(e.hasAttribute("data-t")){return c[p]=URL.createObjectURL(new Blob([e.textContent],{type:e.getAttribute("data-m")}))}
var s=atob(e.textContent),n=s.length,o=new Uint8Array(n);for(var i=0;i<n;i++)o[i]=s.charCodeAt(i);e.textContent="";
if(e.hasAttribute("data-z"))o=inf(o,+e.getAttribute("data-z"));return c[p]=c[q]=URL.createObjectURL(new Blob([o],{type:e.getAttribute("data-m")}))}return f})();"""


def leve(k):
    s, d = os.path.join(SITE, 'video', k), os.path.join(LEVE, k)
    if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(s):
        t = d + '.tmp.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-vf', 'scale=854:-2', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium', '-crf', '31', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ac', '1', '-b:a', '56k', '-movflags', '+faststart', t], check=True)
        os.replace(t, d)
    return open(d, 'rb').read()


def minimo(k):
    """vídeo do livro para o arquivo pequeno: 640 px, taxa fixa em duas passadas"""
    s, d = os.path.join(SITE, 'video', k), os.path.join(LEVE, 'min-' + k)
    if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(s):
        v = ['ffmpeg', '-v', 'error', '-y', '-i', s, '-vf', 'scale=640:-2', '-c:v', 'libx264', '-preset', 'slow', '-b:v', '138k', '-pix_fmt', 'yuv420p', '-passlogfile', os.path.join(LEVE, 'passo')]
        subprocess.run(v + ['-pass', '1', '-an', '-f', 'null', os.devnull], check=True)
        subprocess.run(v + ['-pass', '2', '-c:a', 'aac', '-ac', '1', '-b:a', '36k', '-movflags', '+faststart', d + '.tmp.mp4'], check=True); os.replace(d + '.tmp.mp4', d)
    return open(d, 'rb').read()


def imagem(p, lado, q):
    im = Image.open(p).convert('RGB'); im.thumbnail((lado, lado), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return b.getvalue()


def tag(nome, mime, dados):
    return '<script type="text/plain" id="arq:%s" data-m="%s">%s</script>\n' % (nome, mime, base64.b64encode(dados).decode())


def deflate(b):
    c = zlib.compressobj(9, zlib.DEFLATED, -15); return c.compress(b) + c.flush()


def espremido(nome, mime, dados):
    return tag(nome, mime, deflate(dados)).replace(' data-m=', ' data-z="%d" data-m=' % len(dados), 1)


def letra(dados, sinais):
    """a mesma letra, só com os sinais usados no texto (e tudo o que se digita na busca)"""
    from fontTools import subset, ttLib
    f = ttLib.TTFont(io.BytesIO(dados)); o = subset.Options(); o.layout_features = ['*']; o.notdef_outline = True; o.flavor = 'woff2'
    s = subset.Subsetter(o); s.populate(unicodes=sinais); s.subset(f); f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); return b.getvalue()


def cru(nome, dados):
    t = dados.decode(); assert '</script' not in t and '<!--' not in t
    return '<script type="text/plain" id="arq:%s" data-m="text/javascript" data-t>%s</script>\n' % (nome, t)


def comprime(h, k='livro'):
    """desembaralha os dados do build (um bloco por livro), tira os vídeos dos capítulos, comprime e embaralha de novo"""
    m = re.search(r'window\.__P="([^"]+)";window\.__K="([^"]+)";', h); ch = m.group(2).encode()
    xor = lambda b: bytes(x ^ ch[i % len(ch)] ^ ((i * 31) & 255) for i, x in enumerate(b))
    d = json.loads(xor(base64.b64decode(m.group(1)))); 
    for b in d.values(): b['film'] = {x: f for x, f in b['film'].items() if x == k}; b['lv']['filme'] = b['lv']['filme'].replace(' Cada capítulo também abre com o seu resumo.', '')
    j = json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(); z = deflate(j)
    h = h[:m.start(1)] + base64.b64encode(xor(z)).decode() + h[m.end(1):]
    a = 'return JSON.parse(new TextDecoder().decode(o)'; assert h.count(a) == 1
    return h.replace(a, 'return JSON.parse(new TextDecoder().decode(inf(o,%d))' % len(j)), {ord(x) for x in j.decode()}


def troca(t, x, y):
    assert t.count(x) == 1, (t.count(x), x); return t.replace(x, y)


def main():
    h = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read(); ler = lambda *p: open(os.path.join(DIST, *p), 'rb').read()
    tx = sorted(f for f in os.listdir(DIST) if re.fullmatch(r'tex\w*\.js', f)); a = tag('three.min.js', 'text/javascript', ler('three.min.js')) + ''.join(tag(f, 'text/javascript', ler(f)) for f in tx)
    sinais = set(range(32, 256)) | {ord(x) for x in re.sub(r'__P="[^"]+"', '', h)}
    if WPP: h, u = comprime(h); sinais |= u; a = espremido('three.min.js', 'text/javascript', ler('three.min.js')) + ''.join(cru(f, ler(f)) for f in tx)
    h = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,%s)' % base64.b64encode(letra(ler(m.group(1)), sinais) if WPP else ler(m.group(1))).decode(), h)
    with ThreadPoolExecutor(4) as ex:
        im = sorted(f for f in os.listdir(os.path.join(DIST, 'img')) if not f.endswith(('_m.webp', '_c.webp', '_p.jpg') if WPP else ('_m.webp', '_c.webp')))
        for f, d in zip(im, ex.map(lambda f: imagem(os.path.join(DIST, 'img', f), 700 if f.endswith("_p.jpg") else 940 if WPP else 1600, 58 if WPP else 76), im)): a += tag('img/' + f, 'image/webp', d)
        vs = sorted(f for f in os.listdir(os.path.join(DIST, 'video')) if not WPP or f.startswith('livro.'))
        for f in vs:
            if f.endswith('.jpg'): a += tag('video/' + f, 'image/webp', imagem(os.path.join(DIST, 'video', f), 1100, 74))
        os.makedirs(LEVE, exist_ok=True); mp = [f for f in vs if f.endswith('.mp4')]
        v = ''.join(tag('video/' + f, 'video/mp4', d) for f, d in zip(mp, ex.map(minimo if WPP else leve, mp)))
    h = troca(h, '<script>window.ARQ=window.ARQ||function(p){return p};</script>', a + '<script>' + (INF + '\n' if WPP else '') + ARQ + '</script>')
    h, k = re.subn(r'(return JSON\.parse\(new TextDecoder\(\)\.decode\((?:o|inf\(o,\d+\))\))\);', lambda m: m.group(1) + '.replace(/img\\/[a-z0-9_]+\\.jpg/g, function (m) { return ARQ(m); }));', h); assert k == 1
    h = troca(h, 'Este leitor precisa de JavaScript para mostrar o texto.', '<p style="padding:90px 24px;font:20px/1.5 sans-serif">Esta é só a prévia. Para ler o livro, toque nos três pontinhos ou no botão de compartilhar e escolha abrir no navegador (Chrome, Safari, Edge ou Firefox).</p>')
    h = troca(h, '</body>', v + '</body>')
    falta = set(re.findall(r'(?:src|href)="((?:img|video|fonts)/[^"]+)"', h)) | set(re.findall(r'https?://(?!www\.w3\.org)[^\s"\'<)]+', re.sub(r'<script type="text/plain".*?</script>', '', h, flags=re.S)))
    open(SAI, 'w', encoding='utf-8').write(h); assert not WPP or os.path.getsize(SAI) < 9.8e6, os.path.getsize(SAI); print('ok', SAI, round(os.path.getsize(SAI) / 1e6, 2), 'MB; endereços de fora:', falta or 'nenhum')


if __name__ == '__main__': main()
