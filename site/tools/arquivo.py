#!/usr/bin/env python3
"""Junta o site inteiro (letras, imagens, 3D e vídeos mais leves) em um único HTML, que abre sem internet.
Rode depois do build.py:  python3 site/tools/arquivo.py [saida.html]
Cada arquivo vai em base64 num <script type="text/plain">, e ARQ() só o abre quando a página pede."""
import base64, io, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST, LEVE = os.path.join(SITE, 'dist'), os.path.join(SITE, 'video', 'leve')
SAI = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(SITE), 'genesis-lido-do-hebraico.html')

ARQ = r"""window.ARQ=(function(){var c={};function f(p){if(c[p])return c[p];var q=p,e=document.getElementById("arq:"+q);
if(!e){q=p.replace("_m.webp",".jpg");if(c[q])return c[q];e=document.getElementById("arq:"+q)}if(!e)return p;
var s=atob(e.textContent),n=s.length,o=new Uint8Array(n);for(var i=0;i<n;i++)o[i]=s.charCodeAt(i);e.textContent="";
return c[p]=c[q]=URL.createObjectURL(new Blob([o],{type:e.getAttribute("data-m")}))}return f})();"""


def leve(k):
    s, d = os.path.join(SITE, 'video', k), os.path.join(LEVE, k)
    if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(s):
        t = d + '.tmp.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-vf', 'scale=854:-2', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium', '-crf', '31', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ac', '1', '-b:a', '56k', '-movflags', '+faststart', t], check=True)
        os.replace(t, d)
    return open(d, 'rb').read()


def imagem(p, lado, q):
    im = Image.open(p).convert('RGB'); im.thumbnail((lado, lado), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return b.getvalue()


def tag(nome, mime, dados):
    return '<script type="text/plain" id="arq:%s" data-m="%s">%s</script>\n' % (nome, mime, base64.b64encode(dados).decode())


def main():
    h = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read(); ler = lambda *p: open(os.path.join(DIST, *p), 'rb').read()
    h = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,%s)' % base64.b64encode(ler(m.group(1))).decode(), h)
    a = tag('three.min.js', 'text/javascript', ler('three.min.js')) + tag('tex.js', 'text/javascript', ler('tex.js'))
    with ThreadPoolExecutor(4) as ex:
        im = sorted(f for f in os.listdir(os.path.join(DIST, 'img')) if not f.endswith('_m.webp'))
        for f, d in zip(im, ex.map(lambda f: imagem(os.path.join(DIST, 'img', f), 700 if f.endswith('_p.jpg') else 1600, 76), im)): a += tag('img/' + f, 'image/webp', d)
        vs = sorted(f for f in os.listdir(os.path.join(DIST, 'video')))
        for f in vs:
            if f.endswith('.jpg'): a += tag('video/' + f, 'image/webp', imagem(os.path.join(DIST, 'video', f), 1100, 74))
        os.makedirs(LEVE, exist_ok=True); mp = [f for f in vs if f.endswith('.mp4')]
        v = ''.join(tag('video/' + f, 'video/mp4', d) for f, d in zip(mp, ex.map(leve, mp)))

    def troca(t, x, y):
        assert t.count(x) == 1, (t.count(x), x); return t.replace(x, y)
    h = troca(h, '<script>window.ARQ=window.ARQ||function(p){return p};</script>', a + '<script>' + ARQ + '</script>')
    h = troca(h, 'return JSON.parse(new TextDecoder().decode(o)); }', 'return JSON.parse(new TextDecoder().decode(o).replace(/img\\/[a-z0-9_]+\\.jpg/g, function (m) { return ARQ(m); })); }')
    h = troca(h, 'Este leitor precisa de JavaScript para mostrar o texto.', '<p style="padding:90px 24px;font:20px/1.5 sans-serif">Esta é só a prévia. Abra este arquivo no navegador (Chrome, Safari, Edge ou Firefox) para ler o livro.</p>')
    h = troca(h, '</body>', v + '</body>')
    falta = set(re.findall(r'(?:src|href)="((?:img|video|fonts)/[^"]+)"', h)) | set(re.findall(r'https?://(?!www\.w3\.org)[^\s"\'<)]+', re.sub(r'<script type="text/plain".*?</script>', '', h)))
    open(SAI, 'w', encoding='utf-8').write(h); print('ok', SAI, round(os.path.getsize(SAI) / 1e6, 1), 'MB; endereços de fora:', falta or 'nenhum')


if __name__ == '__main__': main()
