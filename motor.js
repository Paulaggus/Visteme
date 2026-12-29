// Elige conjuntos: puntúa cada combinación según las respuestas.
const NEUTROS=['blanco','gris','negro','marino','vaquero','dorado'];
const PARES={'burdeos rosa':2,'azul rosa':1,'marron rosa':1,'marron teja':1,'azul marron':1,'burdeos marron':0,'morado teja':-4,'burdeos morado':-3,'burdeos teja':-3,'morado rojo':-3,'rosa teja':-2,'morado rosa':-1,'azul morado':-1,'marron morado':-2,'rojo rosa':-1,'burdeos rojo':-2,'rojo teja':-3,'rojo verde':-3};
const BUENOS={'gris rosa':2,'marino rosa':2,'gris morado':2,'burdeos gris':2,'blanco marino':2,'blanco vaquero':2,'marron vaquero':1.5,'teja vaquero':2,'azul blanco':1.5,'burdeos vaquero':1.5,'burdeos negro':1.5,'blanco negro':2,'blanco rosa':1.5,'rojo vaquero':1.5,'marino marron':0,'marron negro':-1,'marino negro':-2};
const tiene=(p,e)=>p.et.includes(e);
function pega(a,b){const k=[a.color,b.color].sort().join(' ');let s;
  if(a.color==='varios'||b.color==='varios')s=0;
  else if(a.color===b.color)s=a.color==='vaquero'?-3:a.color==='blanco'?.3:-.8;
  else s=BUENOS[k]??PARES[k]??(NEUTROS.includes(a.color)||NEUTROS.includes(b.color)?.7:-.8);
  if(tiene(a,'estampado')&&tiene(b,'estampado'))s-=3;return s}
function dias(id,usos){let m=999;for(const u of usos)if(u.ids.includes(id)){const [y,o,d]=u.fecha.split('-').map(Number),h=new Date();m=Math.min(m,Math.round((new Date(h.getFullYear(),h.getMonth(),h.getDate())-new Date(y,o-1,d))/864e5))}return m}
function suelta(p,r,usos){let s=0,d=Math.max(0,p.min-r.arreglo,r.arreglo-p.max);s-=d*d*2.2;
  if(['cumple','especial'].includes(r.ocasion)&&tiene(p,'fiesta'))s+=1.5;
  if(['vuelta','casa','clase','deporte'].includes(r.ocasion)&&tiene(p,'comodo'))s+=1.3;
  if(r.ocasion==='deporte')s+=tiene(p,'deporte')?4:tiene(p,'comodo')||['abrigo','bufanda','zapatos'].includes(p.tipo)?0:-5;
  if(tiene(p,r.epoca))s+=1;
  if(r.lluvia)s-=tiene(p,'claro')?5:tiene(p,'delicado')?5:0;
  if(r.andar)s+=tiene(p,'comodo')?1.2:tiene(p,'delicado')?-2.5:0;
  if(r.color&&p.color===r.color)s+=3.5;
  const n=dias(p.id,usos);if(!['abrigo','bolso','zapatos','pendientes','collar','pulsera'].includes(p.tipo))s-=n<2?5:n<7?2:0;return s}
function proponer(ropa,r,usos=[],azar=Math.random){
  const lim=ropa.filter(p=>!p.lavadora&&!p.oculta||p.id===r.fija),fija=ropa.find(p=>p.id===r.fija),de=(...t)=>fija&&t.includes(fija.tipo)?[fija]:lim.filter(p=>t.includes(p.tipo));
  const ft=fija?.tipo,val=new Map(lim.map(p=>[p.id,suelta(p,r,usos)+azar()*1.6])),v=p=>val.get(p.id)||0;
  const pares=new Map(),pg=(a,b)=>{const k=a.id<b.id?a.id+b.id:b.id+a.id;if(!pares.has(k))pares.set(k,pega(a,b));return pares.get(k)};
  let abajos=de('abajo','peto','vestido');if(['blusa','jersey','cinturon'].includes(ft))abajos=abajos.filter(p=>p.tipo!=='vestido');if(ft==='cinturon')abajos=abajos.filter(p=>p.tipo!=='peto');
  const tops=de('blusa','jersey').filter(p=>ft!=='capa'||p.tipo==='blusa'),capas=ft==='capa'?[fija]:[null,...lim.filter(p=>p.tipo==='capa')],abr=ft==='abrigo'?[fija]:[null,...lim.filter(p=>p.tipo==='abrigo')];
  const mejor=(a,n)=>a.length>n?[...a].sort((x,y)=>v(y)-v(x)).slice(0,n):a;
  let meta=TEMPS.find(t=>t[0]===r.temp)[2];if(r.sitio==='dentro'&&meta>3)meta--;const casa=r.ocasion==='casa';if(casa)meta=Math.min(meta,3);
  const T=[];
  for(const b of mejor(abajos,16))for(const t of b.tipo==='vestido'?[null]:mejor(tops,18))for(const c of mejor(capas.slice(0),9)){
    if(c&&t&&t.tipo!=='blusa')continue;
    for(const a of abr){
      const l=[t,b,c,a].filter(Boolean);let s=0,k=0;for(const p of l){s+=v(p);if(p!==b)k+=+p.calor}
      if(casa&&a&&ft!=='abrigo')continue;if(!casa&&['fresco','frio'].includes(r.temp)&&!a)s-=3;if(c&&ft!=='capa')s-=1.2;let g=0,np=0;if(['calor','templado'].includes(r.temp)&&a&&ft!=='abrigo')s-=r.temp==='calor'?8:2;if(r.temp==='calor'&&c)s-=4;
      s-=Math.abs(k-meta)*1.5;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){g+=pg(l[i],l[j])*(l[j]===a?.6:1);np++}if(np)s+=g/np*3;
      if(l.every(p=>['negro','marino','gris','marron'].includes(p.color)))s-=1.2;
      if(t&&usos.some(u=>u.ids.includes(t.id)&&u.ids.includes(b.id)&&dias(t.id,[u])<21))s-=4;
      T.push({s,l,t,b,c,a})}}
  T.sort((x,y)=>y.s-x.s);const out=[];
  for(const nivel of[0,1,2]){for(const o of T){if(out.length>=3)break;if(nivel<2&&T[0].s-o.s>8)break;if(out.includes(o))continue;
    const mt=x=>o.t&&x.t===o.t&&ft!==o.t.tipo,mb=x=>x.b===o.b&&ft!==o.b.tipo;
    if(nivel===0&&out.some(x=>mt(x)||mb(x)))continue;if(nivel===1&&out.some(x=>o.t?mt(x):mb(x)))continue;out.push(o)}}
  const usados={};
  return out.map(o=>{const ids=o.l.map(p=>p.id);
    const pon=(tipo,quiero)=>{if(ft===tipo){ids.push(fija.id);return}if(!quiero)return;
      const c=lim.filter(p=>p.tipo===tipo).map(p=>({p,s:v(p)+o.l.reduce((s,q)=>s+pega(p,q),0)-(usados[p.id]||0)*2})).sort((a,b)=>b.s-a.s)[0];
      if(c&&c.s>-6){ids.push(c.p.id);usados[c.p.id]=(usados[c.p.id]||0)+1}};
    pon('zapatos',r.ocasion!=='casa');pon('bufanda',!casa&&(r.temp==='frio'||r.temp==='fresco'&&r.sitio!=='dentro'));
    pon('cinturon',r.arreglo>=3&&o.t?.tipo==='blusa'&&!o.c&&o.b.tipo==='abajo'&&!tiene(o.b,'fiesta')&&!o.t.et.includes('estampado'));
    pon('bolso',!['casa','deporte'].includes(r.ocasion));pon('pendientes',r.arreglo>=2&&r.ocasion!=='deporte');
    pon('collar',r.arreglo>=3&&o.t?.tipo==='jersey');pon('pulsera',r.arreglo>=3&&o.t?.tipo!=='jersey');return ids})}
function alternativas(ropa,ids,p,r,usos){const o=ids.filter(i=>i!==p.id).map(i=>ropa.find(x=>x.id===i)).filter(Boolean);
  const g={blusa:['blusa','jersey'],jersey:['blusa','jersey'],abajo:['abajo','peto'],peto:['abajo','peto']}[p.tipo]||[p.tipo];
  const capa=o.some(q=>q.tipo==='capa');
  return ropa.filter(q=>q.id!==p.id&&g.includes(q.tipo)&&!q.lavadora&&!q.oculta&&!(capa&&q.tipo==='jersey')).map(q=>({q,s:suelta(q,r,usos)+o.reduce((s,x)=>s+pega(q,x),0)})).sort((a,b)=>b.s-a.s).map(x=>x.q)}
