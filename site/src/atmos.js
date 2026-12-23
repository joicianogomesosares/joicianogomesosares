/* Atmosfera das pinturas de abertura: um shader leve por cima da imagem. Um clima por capítulo. */
window.ATMOS = (function () {
'use strict';
var COMUM = 'precision highp float;varying vec2 vu;uniform float t,asp;uniform vec2 pt;\
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}\
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}\
float gr(vec2 u,float e,vec2 v,float r,float o){u=u*e-v*t;vec2 i=floor(u),f=fract(u)-.5;float n=h1(i+o);vec2 c=vec2(h1(i+o+3.1),h1(i+o+7.7))-.5;c*=.7;c+=.12*vec2(sin(t*.7+n*40.),cos(t*.9+n*31.));float d=length(f-c);return smoothstep(r,0.,d)*step(.55,n)*(.55+.45*sin(t*(1.+n*2.)+n*60.));}\
float ch(vec2 u,float e,float v,float l){u.x+=u.y*.14;u*=vec2(e,e/l);u.y+=t*v;vec2 i=floor(u),f=fract(u);float n=h1(vec2(i.x,floor(u.y+h1(vec2(i.x,1.))*9.)));float g=fract(u.y+h1(vec2(i.x,1.))*9.);return smoothstep(.07,0.,abs(f.x-.5))*smoothstep(0.,.35,g)*smoothstep(1.,.65,g)*step(.62,n);}\
float ra(vec2 u,vec2 c,float k,float s){vec2 d=u-c;float a=atan(d.y,d.x);float r=length(d);return (.5+.5*ns(vec2(a*k+t*s,t*.13)))*ns(vec2(a*k*2.3-t*s*.7,3.))*smoothstep(1.3,0.,r);}\
vec4 cl(vec2 u);void main(){vec2 u=vec2(vu.x*asp,vu.y);vec4 c=cl(u);float l=length((vu-(pt*.5+.5))*vec2(asp,1.));c.rgb+=vec3(1.,.86,.62)*smoothstep(.42,0.,l)*.10*step(-.99,pt.x);gl_FragColor=vec4(c.rgb,clamp(max(c.a,max(c.r,max(c.g,c.b))),0.,1.));}';
/* cada clima devolve cor somada (rgb) e, se preciso, véu (a) */
var CL = {
1: 'vec4 cl(vec2 u){vec2 s=vec2(.46*asp,.66);float r=ra(u,s,3.2,.16);vec3 c=vec3(1.,.62,.2)*r*.42*(.8+.2*sin(t*1.3));c+=vec3(1.,.55,.18)*(gr(u,7.,vec2(.05,.5),.07,1.)+gr(u,13.,vec2(-.1,.9),.09,5.)*.8);return vec4(c,0.);}',
2: 'vec4 cl(vec2 u){float r=ra(u,vec2(.55*asp,.78),2.6,.06);vec3 c=vec3(1.,.86,.72)*r*.26;c+=vec3(1.,.93,.6)*(gr(u,6.,vec2(.12,.08),.06,2.)+gr(u,11.,vec2(-.14,.12),.07,8.)*.7)*smoothstep(1.,.2,vu.y);float m=fb(vec2(u.x*1.4-t*.05,vu.y*5.))*smoothstep(.5,.18,vu.y)*smoothstep(0.,.14,vu.y);c+=vec3(.95,.86,.95)*m*.16;return vec4(c,0.);}',
3: 'vec4 cl(vec2 u){vec2 s=vec2(.495*asp,.45);float r=ra(u,s,4.,.3);vec3 c=vec3(1.,.72,.36)*r*(.5+.22*ns(vec2(t*3.,1.)))*smoothstep(.95,.0,length(u-s));c+=vec3(1.,.45,.16)*gr(u,9.,vec2(-.35,.35),.07,3.)*smoothstep(.62,.1,vu.x);float m=fb(vec2(u.x*1.7+t*.07,vu.y*3.-t*.03));c+=vec3(.5,.42,.42)*smoothstep(.42,.9,m)*smoothstep(.75,.1,vu.x)*.35;return vec4(c,0.);}',
4: 'vec4 cl(vec2 u){float m=fb(vec2(u.x*1.6-t*.32,vu.y*4.2+.3*sin(u.x*2.+t*.2)));float b=smoothstep(.72,.08,vu.y);vec3 c=vec3(.86,.62,.42)*smoothstep(.38,.85,m)*b*.5;c+=vec3(1.,.82,.6)*(gr(u,16.,vec2(1.6,.12),.06,2.)+gr(u,24.,vec2(2.6,.1),.07,6.)*.7)*b*.7;return vec4(c,smoothstep(.4,.9,m)*b*.25);}',
5: 'vec4 cl(vec2 u){float r=ra(u,vec2(.45*asp,1.08),3.4,.08);vec3 c=vec3(1.,.93,.76)*r*.62;c+=vec3(1.,.95,.8)*(gr(u,7.,vec2(0.,.34),.06,1.)+gr(u,13.,vec2(.05,.6),.07,4.)*.8);return vec4(c,0.);}',
6: 'vec4 cl(vec2 u){float k=floor(t*.1);float q=fract(t*.1)*4.5;float f=.5*step(.25,h1(vec2(k,4.)))*(exp(-q*9.)+.6*exp(-pow((q-.17)*26.,2.)));float n=fb(u*2.3+k*3.);vec3 c=vec3(.95,.72,.7)*f*n*smoothstep(.45,.95,vu.y)*.75;float m=fb(vec2(u.x*1.2-t*.12,vu.y*2.6+t*.02));c+=vec3(.32,.2,.24)*smoothstep(.45,.9,m)*.35*smoothstep(.3,.8,vu.y);c+=vec3(.9,.7,.6)*gr(u,17.,vec2(1.4,.1),.05,2.)*.35;return vec4(c,0.);}',
7: 'vec4 cl(vec2 u){float r=ch(u,34.,2.6,9.)*.42+ch(u+3.1,58.,3.6,11.)*.28+ch(u+7.7,96.,4.6,12.)*.18;float k=floor(t*.11),q=fract(t*.11)*3.;float f=.45*step(.3,h1(vec2(k,9.)))*(exp(-q*13.)+.7*exp(-pow((q-.12)*34.,2.)));float w=fb(vec2(u.x*2.4-t*.5,vu.y*5.-t*.25));vec3 c=vec3(.72,.82,.92)*r+vec3(.8,.88,1.)*f*(.25+.35*fb(u*2.))*smoothstep(.2,1.,vu.y);c+=vec3(.6,.7,.78)*smoothstep(.5,.95,w)*smoothstep(.42,.05,vu.y)*.5;return vec4(c,0.);}',
8: 'vec4 cl(vec2 u){float m=fb(vec2(u.x*.9-t*.045,vu.y*3.6))*smoothstep(.72,.42,vu.y)*smoothstep(.12,.42,vu.y);float g=ns(vec2(u.x*46.,vu.y*170.+t*1.2))*ns(vec2(u.x*31.-t*.6,vu.y*120.));vec3 c=vec3(.95,.93,.94)*m*.42+vec3(1.,.94,.86)*smoothstep(.55,.9,g)*smoothstep(.36,.1,vu.y)*.55;return vec4(c,m*.2);}',
9: 'vec3 hs(float h){return clamp(abs(fract(h+vec3(0.,.66,.33))*6.-3.)-1.,0.,1.);}vec4 cl(vec2 u){float r=ch(u,46.,1.3,8.)*.2+ch(u+4.,80.,1.7,9.)*.12;vec2 d=(u-vec2(.5*asp,.28))*vec2(1.,1.12);float l=length(d),e=.52*asp,w=.05*asp;float b=smoothstep(0.,.25,(l-e+w)/w)*smoothstep(1.25,.95,(l-e+w)/w);float re=.5+.5*sin(t*.5-atan(d.y,d.x)*1.5);vec3 c=vec3(.85,.92,1.)*r*smoothstep(.1,.9,vu.y)+hs(.78-.78*clamp((l-e+w)/w,0.,1.))*b*(.12+.2*re)*step(0.,d.y);return vec4(c,0.);}',
10: 'vec4 cl(vec2 u){float f=.75+.25*ns(vec2(t*2.6,2.))+.1*ns(vec2(t*7.,8.));float l=smoothstep(1.05,0.,length(u-vec2(-.02,.62)));vec3 c=vec3(1.,.6,.25)*l*.3*f;c+=vec3(1.,.8,.5)*(gr(u,8.,vec2(.1,.22),.045,2.)+gr(u,15.,vec2(-.12,.3),.055,7.)*.7)*(.25+l);return vec4(c,0.);}'
};
return function (host, n) {
  return CENA.vista(host, { plano: true, gira: false, dpr: .7, qps: 30, fundo: true, monta: function (A) {
    var T = A.T, m = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, asp: { value: 1 }, pt: { value: new T.Vector2(-2, -2) } }, vertexShader: 'varying vec2 vu;void main(){vu=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: COMUM + CL[n], transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: T.NoBlending });
    var q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; A.c.add(q); A.redim(function (w, h) { m.uniforms.asp.value = w / Math.max(1, h); });
    A.fr.push(function (dt, t) { m.uniforms.t.value = A.calmo ? 4 : t % 1000; if (A.pt.on && matchMedia('(hover:hover)').matches) m.uniforms.pt.value.set(A.pt.sx, A.pt.sy); });
  } });
};
})();
