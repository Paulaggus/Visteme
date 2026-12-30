// Hace los cálculos del recorte aparte, para que la pantalla no se bloquee. Todo ocurre en el móvil.
importScripts('ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;
// Los archivos grandes van comprimidos y en trozos, para poder subirlos a GitHub desde el navegador
const TROZOS={"motor": 1, "modelo": 1, "toque-a": 2, "toque-b": 2};
const ses={};
async function trozo(n){const u=new URL(n,self.location.href).href;let c=null;try{c=await caches.open('recorte-v3');const r=await c.match(u);if(r)return await r.blob()}catch{}
  const r=await fetch(u);if(!r.ok)throw Error(n+' '+r.status);const b=await r.blob();try{await c?.put(u,new Response(b))}catch{}return b}
async function trae(n){const p=await Promise.all(Array.from({length:TROZOS[n]},(_,i)=>trozo(n+'-'+(i+1)+'.bin')));return new Response(new Blob(p).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
let mot=null;const motor=()=>mot??=trae('motor').then(b=>{ort.env.wasm.wasmBinary=b}).catch(e=>{mot=null;throw e});
const sesion=n=>ses[n]??=motor().then(()=>trae(n)).then(b=>ort.InferenceSession.create(b,{executionProviders:['wasm'],enableCpuMemArena:false,enableMemPattern:false})).catch(e=>{delete ses[n];throw e});
let em=null,emId=0,dimW=0,dimH=0;
// islas sueltas fuera, agujeritos rellenos
function limpia(a,W,H,P,L){const N=W*H,et=new Int32Array(N),q=new Int32Array(N);
  const zonas=v=>{const z=[];et.fill(0);for(let i=0;i<N;i++)if(a[i]===v&&!et[i]){const k=z.length+1;let h=0,t=0;q[t++]=i;et[i]=k;while(h<t){const p=q[h++],x=p%W;for(const n of[x?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(n>=0&&n<N&&a[n]===v&&!et[n]){et[n]=k;q[t++]=n}}z.push(t)}return z};
  let z=zonas(1),mx=0,tot=0;for(const n of z)mx=Math.max(mx,n);const si=new Set();P.forEach(([x,y],i)=>{if(L[i]===1)si.add(et[Math.min(H-1,Math.max(0,Math.round(y)))*W+Math.min(W-1,Math.max(0,Math.round(x)))])});
  for(let i=0;i<N;i++)if(et[i]){if(z[et[i]-1]<mx*.03&&!si.has(et[i]))a[i]=0;else tot++}
  z=zonas(0);for(let i=0;i<N;i++)if(et[i]&&z[et[i]-1]<tot*.004)a[i]=1}
const H={
async auto({f}){const s=await sesion('modelo');return [(await s.run({[s.inputNames[0]]:new ort.Tensor('float32',f,[1,3,320,320])}))[s.outputNames[0]].data.slice()]},
async mira({px,W,H:h,id}){const s=await sesion('toque-a');await sesion('toque-b');const f=new Float32Array(682*1024*3);for(let y=0;y<h;y++)for(let x=0;x<W;x++)for(let c=0;c<3;c++)f[(y*1024+x)*3+c]=px[(y*W+x)*4+c];
  em=(await s.run({input_image:new ort.Tensor('float32',f,[682,1024,3])})).image_embeddings;emId=id;dimW=W;dimH=h;return [true]},
async toque({P,L,prev,id}){if(id!==emId)throw Error('otra foto');const s=await sesion('toque-b'),n=P.length+1,c=new Float32Array(n*2),l=new Float32Array(n).fill(-1);P.forEach(([x,y],i)=>{c[i*2]=x;c[i*2+1]=y;l[i]=L[i]});
  const r=await s.run({image_embeddings:em,point_coords:new ort.Tensor('float32',c,[1,n,2]),point_labels:new ort.Tensor('float32',l,[1,n]),mask_input:new ort.Tensor('float32',prev||new Float32Array(65536),[1,1,256,256]),has_mask_input:new ort.Tensor('float32',[prev?1:0],[1]),orig_im_size:new ort.Tensor('float32',[682,1024],[2])});
  const m=r.masks.data,W=dimW,h=dimH,a=new Uint8Array(W*h),o=new Uint8ClampedArray(W*h);for(let y=0;y<h;y++)for(let x=0;x<W;x++)a[y*W+x]=m[y*1024+x]>0?1:0;limpia(a,W,h,P,L);
  for(let y=0;y<h;y++)for(let x=0;x<W;x++){const i=y*W+x,v=m[y*1024+x];o[i]=a[i]?(v>0?Math.min(255,150+v*60):255):0}
  return [o,r.low_res_masks.data.slice()]}};
let cadena=Promise.resolve();onmessage=({data:d})=>{cadena=cadena.then(async()=>{try{const r=await H[d.que](d);postMessage({n:d.n,r},r.filter(x=>x?.buffer).map(x=>x.buffer))}catch(e){postMessage({n:d.n,e:String(e?.message||e)})}})};
