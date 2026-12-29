function inf(s,N){var o=new Uint8Array(N),p=0,q=0,b=0,k=0;
function B(n){while(k<n){b|=s[p++]<<k;k+=8}var v=b&((1<<n)-1);b>>>=n;k-=n;return v}
function H(L){var c=new Uint16Array(16),f=new Uint16Array(16),y=[],i;for(i=0;i<L.length;i++)c[L[i]]++;c[0]=0;for(i=1;i<16;i++)f[i]=f[i-1]+c[i-1];for(i=0;i<L.length;i++)if(L[i])y[f[L[i]]++]=i;return [c,y]}
function D(h){var d=0,f=0,x=0,i,c;for(i=1;i<16;i++){d|=B(1);c=h[0][i];if(d-c<f)return h[1][x+d-f];x+=c;f=(f+c)<<1;d<<=1}throw Error("dados")}
var lb=[],le=[],db=[],de=[],i,z=3;for(i=0;i<28;i++){le[i]=i<8?0:(i>>2)-1;lb[i]=z;z+=1<<le[i]}lb[28]=258;le[28]=0;z=1;for(i=0;i<30;i++){de[i]=i<4?0:(i>>1)-1;db[i]=z;z+=1<<de[i]}
var fim=0,l,d,y,n,r,A,C;while(!fim){fim=B(1);y=B(2);
if(y===0){b=k=0;n=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+n),q);q+=n;p+=n;continue}
if(y===1){r=[];for(i=0;i<288;i++)r[i]=i<144?8:i<256?9:i<280?7:8;A=H(r);r=[];for(i=0;i<30;i++)r[i]=5;C=H(r)}
else{var nl=B(5)+257,nd=B(5)+1,nc=B(4)+4,g=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];r=[];for(i=0;i<19;i++)r[i]=0;for(i=0;i<nc;i++)r[g[i]]=B(3);var h=H(r);r=[];while(r.length<nl+nd){n=D(h);if(n<16)r.push(n);else{l=n===16?r[r.length-1]:0;d=n===16?3+B(2):n===17?3+B(3):11+B(7);while(d--)r.push(l)}}A=H(r.slice(0,nl));C=H(r.slice(nl))}
while((n=D(A))!==256){if(n<256)o[q++]=n;else{n-=257;l=lb[n]+B(le[n]);n=D(C);d=db[n]+B(de[n]);while(l--){o[q]=o[q-d];q++}}}}
return o}
