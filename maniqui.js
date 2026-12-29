// Coloca las fotos de la ropa sobre un maniquí dibujado. Medidas en un lienzo de 100 x 200.
const ESC=5,cacheM=new Map();
// Ajustes a mano para fotos torcidas: x = centro del cuello, b = media anchura del cuerpo, g = giro en grados
const AJUSTE={b2713:{x:0.5,b:0.3},b2714:{x:0.45,b:0.3},b2715:{x:0.49,b:0.3},b2717:{x:0.5,b:0.26},b2719:{x:0.46,b:0.3},b2720:{x:0.49,b:0.3},b2721:{x:0.51,b:0.29},b2722:{x:0.52,b:0.31},b2723:{x:0.5,b:0.285},b2724:{x:0.53,b:0.31},b2725:{x:0.45,b:0.34},b2726:{x:0.48,b:0.32},b2711:{x:0.5,b:0.47,cerrado:1},b2712:{x:0.46,b:0.28},b2716:{x:0.53,b:0.33},b2718:{x:0.45,b:0.29},b2727:{x:0.5,b:0.35},b2728:{x:0.49,b:0.28}};
const cargaM=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function prepara(img,g){ // gira, reduce y recorta al contorno
  const e=Math.min(1,520/Math.max(img.naturalWidth,img.naturalHeight)),w=img.naturalWidth*e,h=img.naturalHeight*e,d=Math.hypot(w,h),c=lienzo(d,d),x=c.getContext('2d',{willReadFrequently:true});
  x.translate(d/2,d/2);x.rotate((g||0)*Math.PI/180);x.drawImage(img,-w/2,-h/2,w,h);const W=c.width,H=c.height,a=x.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=0,y1=0;
  for(let y=0;y<H;y++)for(let q=0;q<W;q++)if(a[(y*W+q)*4+3]>90){if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;y1=y}
  const r=lienzo(x1-x0+1,y1-y0+1),rx=r.getContext('2d',{willReadFrequently:true});rx.drawImage(c,-x0,-y0);const A=rx.getImageData(0,0,r.width,r.height).data;
  return {c:r,W:r.width,H:r.height,op:(q,y)=>A[(y*r.width+q)*4+3]>90}}
const tramos=(p,y,min=3)=>{const s=[];let i=-1;for(let q=0;q<=p.W;q++){const o=q<p.W&&p.op(q,y);if(o&&i<0)i=q;if(!o&&i>=0){if(q-i>=min)s.push([i,q]);i=-1}}return s};
const mediana=l=>l.length?[...l].sort((a,b)=>a-b)[l.length>>1]:0;
function arriba(x,p,o,{medio,abre=0,y=33,min=0}){ // camisetas, jerséis, rebecas y abrigos
  let cx=o.x!=null?o.x*p.W:0,b=o.b!=null?o.b*p.W:0;
  if(!cx){const l=[];for(let y=Math.round(p.H*.5);y<p.H*.8;y+=3)for(const [i,j] of tramos(p,y))if(i<p.W/2&&j>p.W/2)l.push((i+j)/2);cx=mediana(l)||p.W/2}
  if(!b){const l=[];for(let y=Math.round(p.H*.5);y<p.H*.85;y+=3)for(const [i,j] of tramos(p,y))if(i<cx&&j>cx)l.push((j-i)/2);b=Math.min(mediana(l)||p.W*.3,p.W/2)}
  const k=medio/b,m=.5; // las mangas se acercan al cuerpo
  const L=Math.max(0,cx-b),R=Math.min(p.W,cx+b),alto=Math.max(min,p.H*k),trozo=(i,j,dx,w)=>j-i>.5&&x.drawImage(p.c,i,0,j-i,p.H,dx,y,w,alto);
  trozo(0,L,50-abre-medio-L*k*m,L*k*m+.15);trozo(R,p.W,50+abre+medio-.15,(p.W-R)*k*m+.15);
  trozo(L,cx,50-abre-(cx-L)*k,(cx-L)*k+(abre?0:.1));trozo(cx,R,50+abre,(R-cx)*k)}
function piernas(x,p,{y,alto,k0,k1,recto}){ // pantalones, faldas, petos y vestidos: junta las piernas
  const {W,H}=p,hueco=[];let g=null,ent=H;
  if(!recto)for(let q=Math.round(H*.9);q>=0;q--){const s=tramos(p,q);let m=null;for(let i=1;i<s.length;i++){const h=[s[i-1][1],s[i][0]];if(h[1]-h[0]<2)continue;if(g?(h[0]<g[1]+3&&h[1]>g[0]-3):(!m||h[1]-h[0]>m[1]-m[0]))m=h}if(!m)break;g=m;hueco[q]=m;ent=q}
  if(ent>H*.75)ent=H;for(let q=Math.round(H*.9)+1;q<H;q++)hueco[q]=hueco[q-1];
  const an=[];for(let q=0;q<Math.min(ent,H);q+=2){const s=tramos(p,q);if(s.length&&s.at(-1)[1]-s[0][0]>W*.25)an.push((s[0][0]+s.at(-1)[1])/2)}const c0=mediana(an.slice(0,Math.max(4,an.length>>2)))||W/2,ce=ent<H?(hueco[ent][0]+hueco[ent][1])/2:0,k=alto/H;
  let fi=H,fd=H;if(ent<H){const fin=d=>{for(let q=H-1;q>ent;q--){const [i,j]=hueco[q],s=tramos(p,q).filter(t=>d?t[0]>=j-2:t[1]<=i+2),a=s.reduce((n,t)=>n+t[1]-t[0],0);if(a>(d?W-j:i)*.45)return q}return H};fi=fin(0);fd=fin(1)}
  const pie=(q,f)=>y+(ent+(q-ent)*(H-ent)/(f-ent))*k;
  for(let q=0;q<H;q++){const t=q/H,f=k*(k0+(k1-k0)*t),Y=y+q*k,h=k*1.6;
    if(q<ent||!hueco[q]){const s=tramos(p,q);if(!s.length)continue;const a=s[0][0],b=s.at(-1)[1],c=ent<H?c0+(ce-c0)*q/ent:c0;x.drawImage(p.c,a,q,b-a,1,50+(a-c)*f,Y,(b-a)*f,h)}
    else{const [i,j]=hueco[q],v=Math.min(1.1,(q-ent)*k*.05);if(i>0)x.drawImage(p.c,0,q,i,1,50-v-i*f,pie(q,fi),i*f,h*1.1);if(j<W)x.drawImage(p.c,j,q,W-j,1,50+v,pie(q,fd),(W-j)*f,h*1.1)}}}
function figura(x){ // maniquí de tienda, sin rasgos
  const gr=x.createLinearGradient(30,0,70,0);gr.addColorStop(0,'#cfc8c2');gr.addColorStop(.45,'#f3efeb');gr.addColorStop(1,'#c9c1bb');x.fillStyle=gr;
  x.beginPath();x.ellipse(50,194,24,3,0,0,7);x.fill();x.beginPath();x.ellipse(50,16,8.2,11,0,0,7);x.fill();
  x.beginPath();x.moveTo(46,24);x.lineTo(46,31);x.quadraticCurveTo(34,34,32,40);x.lineTo(36,78);x.lineTo(35,100);x.lineTo(40,190);x.lineTo(48,190);x.lineTo(50,106);x.lineTo(52,190);x.lineTo(60,190);x.lineTo(65,100);x.lineTo(64,78);x.lineTo(68,40);x.quadraticCurveTo(66,34,54,31);x.lineTo(54,24);x.fill()}
async function capaM(p){const k=p.id+src0(p);if(cacheM.has(k))return cacheM.get(k);
  const o=AJUSTE[p.id]||{},r=prepara(await cargaM(src0(p)),o.g),c=lienzo(100*ESC,200*ESC),x=c.getContext('2d');x.scale(ESC,ESC);x.imageSmoothingQuality='high';const t=p.tipo;
  if(t==='blusa'||t==='jersey')arriba(x,r,o,{medio:t==='jersey'?18.5:17.5,min:51});
  else if(t==='capa')arriba(x,r,o,{medio:o.cerrado?18.5:16.5,abre:o.cerrado?0:4.5,y:o.cerrado?34:32,min:42});
  else if(t==='abrigo')arriba(x,r,o,{medio:16.5,abre:6.5,y:31,min:46});
  else if(t==='abajo')piernas(x,r,{y:71,alto:Math.min(118,Math.max(45,32/((tramos(r,Math.round(r.H*.05)).reduce((s,[i,j])=>s+j-i,0)||1)*.8)*r.H)),k0:.8,k1:.62});
  else if(t==='peto')piernas(x,r,{y:33,alto:153,k0:.72,k1:.6});
  else if(t==='vestido')piernas(x,r,{y:32,alto:115,k0:.8,k1:.8,recto:1});
  else if(t==='cinturon'){const w=38,h=w*r.H/r.W;x.drawImage(r.c,31,72-h/2,w,h)}
  else if(t==='collar'){const h=25,w=Math.min(11,h*r.W/r.H*1.15);x.drawImage(r.c,50-w/2,33,w,h)}
  cacheM.set(k,c);return c}
let src0=p=>p.img;
const EN_MANIQUI=['abajo','blusa','jersey','peto','vestido','cinturon','collar','capa','abrigo'];
async function pintaManiqui(c,l){const cs=await Promise.all(EN_MANIQUI.flatMap(t=>l.filter(p=>p.tipo===t)).map(p=>capaM(p).catch(()=>null)));
  c.width=100*ESC;c.height=200*ESC;const x=c.getContext('2d');x.save();x.scale(ESC,ESC);figura(x);x.restore();x.shadowColor='#2b1a2a55';x.shadowBlur=7;x.shadowOffsetY=2;for(const q of cs)if(q)x.drawImage(q,0,0)}
