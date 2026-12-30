// Recorta la prenda dentro del propio móvil: la foto no se envía a ningún sitio.
let tr=null,nTr=0;const espera=new Map();
function pide(que,o={},pasa=[]){if(!tr){tr=new Worker('recorte/trabajador.js');tr.onmessage=({data:d})=>{const p=espera.get(d.n);espera.delete(d.n);d.e?p?.no(Error(d.e)):p?.ok(d.r)};tr.onerror=()=>{for(const p of espera.values())p.no(Error('recorte'));espera.clear();tr=null}}
  return new Promise((ok,no)=>{const n=++nTr;espera.set(n,{ok,no});tr.postMessage({que,n,...o},pasa)})}
const nuevoL=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
async function pasada(c,[x,y,w,h]){const N=320,t=nuevoL(N,N),k=t.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';k.drawImage(c,x,y,w,h,0,0,N,N);
  const d=k.getImageData(0,0,N,N).data,f=new Float32Array(3*N*N);let m=1;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>m)m=d[i];
  for(let i=0;i<N*N;i++)for(let q=0;q<3;q++)f[q*N*N+i]=(d[i*4+q]/m-[.485,.456,.406][q])/[.229,.224,.225][q];
  const [o]=await pide('auto',{f},[f.buffer]);let a=1e9,b=-1e9;for(let i=0;i<N*N;i++){a=Math.min(a,o[i]);b=Math.max(b,o[i])}
  const im=k.createImageData(N,N);let x0=N,y0=N,x1=-1,y1=-1,n=0;for(let i=0;i<N*N;i++){const v=Math.min(1,Math.max(0,((o[i]-a)/(b-a||1)-.35)/.3));im.data[i*4+3]=v*255;if(v>.5){n++;const X=i%N,Y=i/N|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}
  k.putImageData(im,0,0);const r=nuevoL(c.width,c.height),rk=r.getContext('2d');rk.imageSmoothingQuality='high';rk.drawImage(t,x,y,w,h);
  return {m:r,area:n/N/N*w*h,caja:[x+x0/N*w,y+y0/N*h,(x1-x0+1)/N*w,(y1-y0+1)/N*h]}}
async function mascara(c){const W=c.width,H=c.height,a=await pasada(c,[0,0,W,H]);if(a.area<W*H*.012)return null;
  let [x,y,w,h]=a.caja;const e=Math.max(w,h)*.12;x=Math.max(0,x-e);y=Math.max(0,y-e);w=Math.min(W-x,w+2*e);h=Math.min(H-y,h+2*e);
  if(w*h>W*H*.85)return a.m;const b=await pasada(c,[x,y,w,h]);return b.area>a.area*.8&&b.area<a.area*1.6?b.m:a.m} // segunda pasada de cerca
const baseFoto=img=>{const e=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight)),c=nuevoL(img.naturalWidth*e,img.naturalHeight*e);c.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,c.width,c.height);return c};
const transparente=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<20)n++;return n>d.length/4*.08};
const girada=(c,g)=>{const r=nuevoL(g%2?c.height:c.width,g%2?c.width:c.height),x=r.getContext('2d',{willReadFrequently:true});x.translate(r.width/2,r.height/2);x.rotate(g*Math.PI/2);x.drawImage(c,-c.width/2,-c.height/2);return r};
function aplica(c,m){const r=nuevoL(c.width,c.height),x=r.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);if(m){x.globalCompositeOperation='destination-in';x.drawImage(m,0,0)}
  const d=x.getImageData(0,0,r.width,r.height).data;let x0=r.width,y0=r.height,x1=-1,y1=-1;for(let i=0,p=3;p<d.length;p+=4,i++)if(d[p]>40){const X=i%r.width,Y=i/r.width|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
  if(x1<=x0||y1<=y0)return c;const o=nuevoL(x1-x0+1,y1-y0+1);o.getContext('2d',{willReadFrequently:true}).drawImage(r,-x0,-y0);return o}
// Rodear con el dedo: devuelve la máscara dibujada sobre la foto girada
function lazo(lienzo,fin){let p=null;const x=lienzo.getContext('2d');x.setTransform(1,0,0,1,0,0);const fondo=nuevoL(lienzo.width,lienzo.height);fondo.getContext('2d').drawImage(lienzo,0,0);
  const pos=e=>{const r=lienzo.getBoundingClientRect();return [(e.clientX-r.left)*lienzo.width/r.width,(e.clientY-r.top)*lienzo.height/r.height]};
  const trazo=k=>{k.beginPath();p.forEach(([a,b],i)=>i?k.lineTo(a,b):k.moveTo(a,b))};
  lienzo.style.touchAction='none';lienzo.onpointerdown=e=>{e.preventDefault();lienzo.setPointerCapture(e.pointerId);p=[pos(e)]};
  lienzo.onpointermove=e=>{if(!p)return;p.push(pos(e));x.drawImage(fondo,0,0);trazo(x);x.lineJoin='round';x.lineWidth=lienzo.width/70;x.strokeStyle='#fff';x.stroke();x.lineWidth=lienzo.width/130;x.strokeStyle='#ff2f80';x.stroke()};
  lienzo.onpointercancel=()=>{p=null};lienzo.onpointerup=()=>{if(!p)return;const m=nuevoL(lienzo.width,lienzo.height),k=m.getContext('2d');trazo(k);k.closePath();k.fill();const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),ok=p.length>8&&(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys))>lienzo.width*lienzo.height*.01;p=null;x.drawImage(fondo,0,0);if(ok)fin(m)}}
// Tocar para añadir o quitar: el modelo ve la foto tumbada, de 1024 x 682 como mucho
let idMira=0;
async function mira(c){const de=c.height>c.width,g=girada(c,de?1:0),e=Math.min(1024/g.width,682/g.height),t=nuevoL(Math.floor(g.width*e),Math.floor(g.height*e)),x=t.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(g,0,0,t.width,t.height);
  const px=x.getImageData(0,0,t.width,t.height).data,id=++idMira;await pide('mira',{px,W:t.width,H:t.height,id},[px.buffer]);return {id,de,e,W:t.width,H:t.height,w0:c.width,h0:c.height}}
async function toca(v,P,L,prev){const Q=P.map(([x,y])=>v.de?[(v.h0-y)*v.e,x*v.e]:[x*v.e,y*v.e]),[o,p2]=await pide('toque',{P:Q,L,prev,id:v.id}),t=nuevoL(v.W,v.H),k=t.getContext('2d'),d=k.createImageData(v.W,v.H);for(let i=0;i<o.length;i++)d.data[i*4+3]=o[i];k.putImageData(d,0,0);
  const g=v.de?girada(t,3):t,m=nuevoL(v.w0,v.h0),x=m.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,0,0,v.w0,v.h0);return {m,prev:p2}}
// punto más interior de la parte ya marcada, para no perderla al corregir
function centro(m){const N=120,t=nuevoL(N,N),x=t.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,N,N);const a=x.getImageData(0,0,N,N).data,d=new Int16Array(N*N);let b=0,k=-1;
  for(let i=0;i<N*N;i++)d[i]=a[i*4+3]>127?(i%N&&i>=N?Math.min(d[i-1],d[i-N])+1:1):0;for(let i=N*N-1;i>=0;i--){if(d[i])d[i]=Math.min(d[i],(i%N<N-1&&i<N*N-N?Math.min(d[i+1],d[i+N]):0)+1);if(d[i]>b){b=d[i];k=i}}
  return k<0?null:[(k%N+.5)/N*m.width,((k/N|0)+.5)/N*m.height]}
// Las fotos de interior oscurecen la ropa clara: le da algo de luz, sin tocar la oscura
function aluz(c){const x=c.getContext('2d',{willReadFrequently:true}),I=x.getImageData(0,0,c.width,c.height),d=I.data,h=new Uint32Array(256);let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){h[(d[i]*3+d[i+1]*6+d[i+2])/10|0]++;n++}
  let a=0,p=255;while(p>0&&(a+=h[p])<n*.06)p--;if(p<135||p>232)return c;const k=Math.min(1.4,236/p);for(let i=0;i<d.length;i+=4)for(let q=0;q<3;q++)d[i+q]=Math.min(255,d[i+q]*k);x.putImageData(I,0,0);return c}
