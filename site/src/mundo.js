/* Peças comuns das cenas: água, palavras feitas de pó, chama, luz rasante. */
window.MUNDO = (function () {
'use strict';
var RU = 'float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
/* água escura com um rastro de luz; o.luz = posição da luz, o.cor fundo, o.clar = cor da luz */
function agua(A, o) {
  var T = A.T, an = []; for (var i = 0; i < 4; i++) an.push(new T.Vector3(0, 0, -99));
  var m = new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, luz: { value: new T.Vector3().fromArray(o.luz) }, cor: { value: new T.Color(o.cor).convertLinearToSRGB() }, clar: { value: new T.Color(o.clar).convertLinearToSRGB() }, ceu: { value: new T.Color(o.ceu || '#05070a').convertLinearToSRGB() }, f: { value: o.forca == null ? 1 : o.forca }, an: { value: an }, esc: { value: o.escala || 1 }, longe: { value: o.longe || 60 } },
    vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'precision highp float;varying vec3 p;uniform float t,f,esc,longe;uniform vec3 luz,cor,clar,ceu,an[4];' + RU + 'float al(vec2 q){float d=length(p.xz-cameraPosition.xz)/longe;float a=ns(q*.55+vec2(t*.16,t*.1))*1.;a+=ns(q*1.35-vec2(t*.24,-t*.13))*.5*smoothstep(1.4,.1,d);a+=ns(q*3.1+vec2(t*.33,t*.41))*.2*smoothstep(.7,.0,d);return a;}void main(){vec2 q=p.xz*esc;float e=.06;float a=al(q);vec2 g=vec2(al(q+vec2(e,0.))-a,al(q+vec2(0.,e))-a)/e;for(int i=0;i<4;i++){float dt=t-an[i].z;vec2 d=p.xz-an[i].xy;float r=length(d)*esc;float w=exp(-pow((r-dt*2.4)*1.6,2.))*exp(-dt*.9)*step(0.,dt);g+=normalize(d+.001)*w*2.2*sin((r-dt*2.4)*7.);}vec3 n=normalize(vec3(-g.x*.34,1.,-g.y*.34));vec3 v=normalize(cameraPosition-p);float fr=pow(1.-max(dot(n,v),0.),3.5);vec3 l=normalize(luz-p);vec3 h=normalize(l+v);float s=pow(max(dot(n,h),0.),170.)*2.6+pow(max(dot(n,h),0.),26.)*.32;float d=length(p.xz-cameraPosition.xz)/longe;vec3 c=mix(cor,ceu,clamp(fr*1.25,0.,1.));c+=clar*s*f;c=mix(c,ceu,smoothstep(.55,1.,d));gl_FragColor=vec4(c,1.);}' });
  var k = new T.Mesh(new T.PlaneGeometry(o.lado || 160, o.lado || 160, 1, 1), m); k.rotation.x = -Math.PI / 2; k.position.y = o.y || 0; A.c.add(k); var pr = 0;
  A.fr.push(function (dt, t) { m.uniforms.t.value = t; });
  return { m: k, u: m.uniforms, anel: function (x, z) { an[pr++ % 4].set(x, z, m.uniforms.t.value); A.acorda(); } };
}
/* pontos de uma palavra, em unidades de altura ~1, centrados */
function amostra(txt, n, fonte) {
  var gr = /[\u0370-\u03ff\u1f00-\u1fff]/.test(txt), ft = (fonte || '700') + (gr ? ' 150px LitG, "Times New Roman", serif' : ' 170px Ruhl, "Times New Roman", serif'), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), H = 220; c.height = H; x.font = ft; var w = Math.ceil(x.measureText(txt).width) + 30; c.width = w; x = c.getContext('2d', { willReadFrequently: true }); x.font = ft; x.direction = gr ? 'ltr' : 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(txt, w / 2, 165);
  var d = x.getImageData(0, 0, w, H).data, ok = []; for (var i = 0; i < w * H; i++) if (d[i * 4 + 3] > 120) ok.push(i); var o = new Float32Array(n * 2); if (!ok.length) return { p: o, w: 1 };
  for (i = 0; i < n; i++) { var q = ok[Math.random() * ok.length | 0]; o[i * 2] = ((q % w) + Math.random() - w / 2) / 125; o[i * 2 + 1] = (165 - ((q / w) | 0) + Math.random()) / 125; } return { p: o, w: w / 125 };
}
/* pó que forma palavras. usa(fn(i)->[x,y,z]) define o destino; k anima de 0 a 1 */
function po(A, n, o) {
  var T = A.T, g = new T.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 3), r = new Float32Array(n); for (var i = 0; i < n; i++) r[i] = Math.random();
  g.setAttribute('position', new T.BufferAttribute(b, 3)); g.setAttribute('pa', new T.BufferAttribute(a, 3)); g.setAttribute('r', new T.BufferAttribute(r, 1));
  var U = { t: { value: 0 }, k: { value: 1 }, px: { value: 1 }, tam: { value: o.tam || 1 }, vento: { value: new T.Vector4(0, 0, 0, 0) }, osso: { value: new T.Color(o.cor || '#efe3cc').convertLinearToSRGB() }, brasa: { value: new T.Color(o.brasa || '#ff8a3c').convertLinearToSRGB() }, luz: { value: o.brilho || 1 }, caos: { value: o.caos == null ? 1 : o.caos }, esp: { value: 0 } };
  var vs = 'attribute vec3 pa;attribute float r;uniform float t,k,px,tam,caos,esp;uniform vec4 vento;varying float vr,vl;float s3(vec3 q){return sin(q.x*1.7+t*.7)+sin(q.y*2.3-t*.5)+sin(q.z*1.9+t*.6);}void main(){float q=clamp(k*1.45-r*.45,0.,1.);q=q*q*(3.-2.*q);vec3 p=mix(pa,position,q);float m=sin(q*3.14159);p+=m*caos*vec3(s3(p+r*9.)*.55,abs(s3(p.zxy+r*7.))*.5,s3(p.yzx+r*5.)*.5);p+=.012*vec3(sin(t*1.1+r*50.),cos(t*.9+r*70.),sin(t*.8+r*90.));vec3 d=p-vento.xyz;float w=exp(-dot(d,d)*1.7)*vento.w;p+=(normalize(d+.001)*.5+vec3(0.,.35,.2))*w*(.35+r);if(esp>.5){p.y=-p.y;p.x+=sin(p.y*9.+t*1.9)*.05*(1.+abs(p.y));}vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(tam*(.55+r*.9)*px/-mv.z,1.,9.);vr=r;vl=.62+.38*sin(r*40.+t*.8);}';
  var fs = 'precision highp float;varying float vr,vl;uniform vec3 osso,brasa;uniform float luz,esp;void main(){vec2 u=gl_PointCoord-.5;float d=length(u*vec2(1.,1.+.7*fract(vr*7.)));if(d>.5)discard;vec3 c=mix(osso,brasa,step(.94,vr)*.85+.12*fract(vr*13.));float a=smoothstep(.5,.18,d)*(esp>.5?.2:.92)*luz;gl_FragColor=vec4(c*vl*(1.-.35*fract(vr*31.)),a);}';
  function pts(e) { var u = Object.assign({}, U, { esp: { value: e } }), m = new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false }), p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = e ? 2 : 3; return p; }
  var gr = new T.Group(); gr.add(pts(0)); if (o.espelho) gr.add(pts(1)); A.c.add(gr); A.redim(function (w, h) { U.px.value = h * (A.host._dpr || 1) * .019; });
  A.fr.push(function (dt, t) { U.t.value = t; });
  return { g: gr, u: U, n: n, vai: function (fn) { var q; for (var i = 0; i < n; i++) { a[i * 3] = b[i * 3]; a[i * 3 + 1] = b[i * 3 + 1]; a[i * 3 + 2] = b[i * 3 + 2]; q = fn(i); b[i * 3] = q[0]; b[i * 3 + 1] = q[1]; b[i * 3 + 2] = q[2]; } g.attributes.position.needsUpdate = g.attributes.pa.needsUpdate = true; U.k.value = 0; A.acorda(); }, a: a, b: b, geo: g };
}
function fonte() { return document.fonts && document.fonts.load ? Promise.race([document.documentElement.getAttribute('data-lg') === 'el' ? document.fonts.load('700 150px LitG', 'αβγΑ\u1f00') : document.fonts.load('700 170px Ruhl', 'אבגםה'), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve(); }
/* soma só a cor e não mexe na transparência: sobre um fundo que não é preto, a luz não leva um quadrado escuro junto */
function soma(T) { return { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }; }
/* chama: plano sempre virado para a câmera */
function chama(A, o) {
  var T = A.T, U = { t: { value: 0 }, v: { value: 1 }, s: { value: Math.random() * 90 }, c1: { value: new T.Color(o.c1 || '#fff0c4').convertLinearToSRGB() }, c2: { value: new T.Color(o.c2 || '#ff7a1e').convertLinearToSRGB() } };
  var m = new T.Mesh(new T.PlaneGeometry(o.w || .5, o.h || 1), new T.ShaderMaterial(Object.assign(soma(T), { uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*(c+vec4(position.xy*s,0.,0.));}', fragmentShader: 'precision highp float;varying vec2 u;uniform float t,v,s;uniform vec3 c1,c2;' + RU + 'void main(){vec2 p=u;float y=p.y;p.x+=(ns(vec2(y*3.-t*2.1+s,t*.7+s))-.5)*.42*y;float w=.23*pow(max(1.-y,0.),.62)*smoothstep(0.,.14,y+.03);float d=abs(p.x-.5)/max(w,.001);float a=smoothstep(1.,.15,d)*smoothstep(1.,.72,y);vec3 c=mix(c2,c1,smoothstep(.95,.1,d)*smoothstep(1.,.2,y));float g=exp(-pow(length((u-vec2(.5,.32))*vec2(2.2,2.1)),2.)*4.)*.32;gl_FragColor=vec4((c*a+c2*g)*v,1.);}' })));
  m.renderOrder = 6; A.fr.push(function (dt, t) { U.t.value = t; }); return { m: m, u: U };
}
/* ponto de luz macio */
function brilho(T, cor, tam, op) { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); var s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), color: cor, transparent: true, opacity: op == null ? 1 : op, blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(tam, tam, 1); return s; }
/* texturas embutidas (tex.js, do Gênesis; tex_ap.js, do Apocalipse): imagem local em data:, para o WebGL aceitar em qualquer hospedagem */
var tp = {};
function traz(f) { return tp[f] || (tp[f] = new Promise(function (ok, no) { var falha = function () { delete tp[f]; no(); }; if (window.TRAZ) return TRAZ(f).then(ok, falha); var e = document.createElement('script'); e.src = ARQ(f); e.onload = ok; e.onerror = falha; document.head.appendChild(e); })); }
function tex(k, f) { return traz(f || 'tex.js').then(function () { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = window.TEX[k]; }); }); }
return { tex: tex, traz: traz, agua: agua, po: po, amostra: amostra, fonte: fonte, chama: chama, soma: soma, brilho: brilho, RU: RU };
})();
