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
INF = r"""function inf(s,N){var o=new Uint8Array(N),p=0,q=0,b=0,k=0;
function B(n){while(k<n){b|=s[p++]<<k;k+=8}var v=b&((1<<n)-1);b>>>=n;k-=n;return v}
function H(L){var c=new Uint16Array(16),f=new Uint16Array(16),y=[],i;for(i=0;i<L.length;i++)c[L[i]]++;c[0]=0;for(i=1;i<16;i++)f[i]=f[i-1]+c[i-1];for(i=0;i<L.length;i++)if(L[i])y[f[L[i]]++]=i;return [c,y]}
function D(h){var d=0,f=0,x=0,i,c;for(i=1;i<16;i++){d|=B(1);c=h[0][i];if(d-c<f)return h[1][x+d-f];x+=c;f=(f+c)<<1;d<<=1}throw Error("dados")}
var lb=[],le=[],db=[],de=[],i,z=3;for(i=0;i<28;i++){le[i]=i<8?0:(i>>2)-1;lb[i]=z;z+=1<<le[i]}lb[28]=258;le[28]=0;z=1;for(i=0;i<30;i++){de[i]=i<4?0:(i>>1)-1;db[i]=z;z+=1<<de[i]}
var fim=0,l,d,y,n,r,A,C;while(!fim){fim=B(1);y=B(2);
if(y===0){b=k=0;n=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+n),q);q+=n;p+=n;continue}
if(y===1){r=[];for(i=0;i<288;i++)r[i]=i<144?8:i<256?9:i<280?7:8;A=H(r);r=[];for(i=0;i<30;i++)r[i]=5;C=H(r)}
else{var nl=B(5)+257,nd=B(5)+1,nc=B(4)+4,g=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];r=[];for(i=0;i<19;i++)r[i]=0;for(i=0;i<nc;i++)r[g[i]]=B(3);var h=H(r);r=[];while(r.length<nl+nd){n=D(h);if(n<16)r.push(n);else{l=n===16?r[r.length-1]:0;d=n===16?3+B(2):n===17?3+B(3):11+B(7);while(d--)r.push(l)}}A=H(r.slice(0,nl));C=H(r.slice(nl))}
while((n=D(A))!==256){if(n<256)o[q++]=n;else{n-=257;l=lb[n]+B(le[n]);n=D(C);d=db[n]+B(de[n]);while(l--){o[q]=o[q-d];q++}}}}
return o}"""

ARQ = r"""window.ARQ=(function(){var c={};function f(p){if(c[p])return c[p];var q=p,e=document.getElementById("arq:"+q);
if(!e){q=p.replace(/_m\.webp$|_p\.jpg$/,".jpg");if(c[q])return c[q];e=document.getElementById("arq:"+q)}if(!e)return p;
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
    """desembaralha os dados do build, tira os vídeos dos capítulos, comprime e embaralha de novo"""
    m = re.search(r'window\.__P="([^"]+)";window\.__K="([^"]+)";', h); ch = m.group(2).encode()
    xor = lambda b: bytes(x ^ ch[i % len(ch)] ^ ((i * 31) & 255) for i, x in enumerate(b))
    d = json.loads(xor(base64.b64decode(m.group(1)))); d['film'] = {k: d['film'][k]}
    j = json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(); z = deflate(j)
    h = h[:m.start(1)] + base64.b64encode(xor(z)).decode() + h[m.end(1):]
    a = 'return JSON.parse(new TextDecoder().decode(o)'; assert h.count(a) == 1
    return h.replace(a, 'return JSON.parse(new TextDecoder().decode(inf(o,%d))' % len(j)), {ord(x) for x in j.decode()}


def troca(t, x, y):
    assert t.count(x) == 1, (t.count(x), x); return t.replace(x, y)


def main():
    h = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read(); ler = lambda *p: open(os.path.join(DIST, *p), 'rb').read()
    a = tag('three.min.js', 'text/javascript', ler('three.min.js')) + tag('tex.js', 'text/javascript', ler('tex.js'))
    if WPP: h = troca(h, ' Cada capítulo também abre com o seu resumo.', '')
    sinais = set(range(32, 256)) | {ord(x) for x in re.sub(r'__P="[^"]+"', '', h)}
    if WPP: h, u = comprime(h); sinais |= u; a = espremido('three.min.js', 'text/javascript', ler('three.min.js')) + cru('tex.js', ler('tex.js'))
    h = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,%s)' % base64.b64encode(letra(ler(m.group(1)), sinais) if WPP else ler(m.group(1))).decode(), h)
    with ThreadPoolExecutor(4) as ex:
        im = sorted(f for f in os.listdir(os.path.join(DIST, 'img')) if not f.endswith(('_m.webp', '_p.jpg') if WPP else '_m.webp'))
        for f, d in zip(im, ex.map(lambda f: imagem(os.path.join(DIST, 'img', f), 700 if f.endswith('_p.jpg') else 1100 if WPP else 1600, 66 if WPP else 76), im)): a += tag('img/' + f, 'image/webp', d)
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
