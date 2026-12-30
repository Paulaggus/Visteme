{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),M=$('#m'),D=$('#d'),DC=$('#dc');
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const nid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const mes=new Date().getMonth(),ep=mes<2||mes===11?'invierno':mes<5?'primavera':mes<8?'verano':'otono',TE={invierno:'frio',primavera:'templado',verano:'calor',otono:'fresco'};
const nuevas=()=>({ocasion:'',epoca:ep,temp:TE[ep],lluvia:false,arreglo:3,sitio:'mezcla',andar:false,color:'',fija:''});
let E={v:'inicio',paso:0,r:nuevas(),props:[],n:0,filtro:'',sel:null,vista:(()=>{try{return localStorage.getItem('vista')}catch{}})()||'cama',sin:false};
const X={prendas:{},conjuntos:{},usos:{}};

// ---- Guardado: en la nube si se puede; si no, en este navegador
let nube=null,fotos=null,modo='cargando',idb=null;
const abre=()=>new Promise((ok,no)=>{const q=indexedDB.open('armario',1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const op=(m,f)=>new Promise((ok,no)=>{const t=idb.transaction('x',m),q=f(t.objectStore('x'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)});
async function local(){try{idb=await abre();const k=await op('readonly',s=>s.getAllKeys()),v=await op('readonly',s=>s.getAll());k.forEach((c,i)=>{const [a,b]=c.split('/');if(X[a])X[a][b]=v[i]});modo='local'}catch{modo='nada'}}
const listo=(async()=>{
  const lim=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,null))]);
  try{const db=window.claude?.use?await lim(window.claude.use('db'),10000):null;
    const us=db&&await lim(window.claude.use('user'),5000),edita=us?.canEdit?await lim(us.canEdit(),5000):null; // sin permiso de edición: se guarda en su navegador
    if(db&&edita!==false){const cols=Object.keys(X),ss=await lim(Promise.all(cols.map(c=>db.collection(c).get())),10000);
      if(ss){cols.forEach((c,i)=>ss[i].docs.forEach(s=>X[c][s.id]=s.data()));nube=db;modo='nube';fotos=await lim(window.claude.use('assets'),10000);
        cols.forEach(c=>db.collection(c).onSnapshot(s=>{X[c]={};s.docs.forEach(d=>X[c][d.id]=d.data());if(!D.open&&E.v!=='inicio')pinta()},()=>{}))}}}catch{}
  if(!nube)await local();pinta()})();
async function pon(c,id,o){await listo;const antes=X[c][id];X[c][id]=o;try{if(nube)await nube.doc(c+'/'+id).set(o);else if(idb)await op('readwrite',s=>s.put(o,c+'/'+id));else throw 0;return true}catch(e){if(antes)X[c][id]=antes;else delete X[c][id];aviso('No se ha podido guardar. Comprueba la conexión y prueba otra vez.');return false}}
async function quita(c,id){await listo;const antes=X[c][id];delete X[c][id];try{if(nube)await nube.doc(c+'/'+id).delete();else if(idb)await op('readwrite',s=>s.delete(c+'/'+id));return true}catch{X[c][id]=antes;aviso('No se ha podido borrar. Prueba otra vez.');return false}}

// ---- Datos
const todas=()=>[...BASE.map(b=>({...b,...X.prendas[b.id]})),...Object.entries(X.prendas).filter(([i])=>i[0]==='n').map(([id,p])=>({et:[],...p,id}))];
const ropa=()=>todas().filter(p=>!p.oculta),cual=id=>todas().find(p=>p.id===id);
const una=id=>ropa().find(p=>p.id===id),usos=()=>Object.values(X.usos);
const src=p=>p.foto?'/_blob/'+encodeURIComponent(p.foto):p.datos||p.img;
const im=p=>`<img src="${esc(src(p))}" alt="${esc(p.nombre)}" loading="lazy">`;
const cambia=(p,o)=>{const a={...(X.prendas[p.id]||{}),...o};return pon('prendas',p.id,a)};
const fav=ids=>Object.entries(X.conjuntos).find(([,c])=>c.ids.length===ids.length&&c.ids.every(i=>ids.includes(i)));
let reloj;function aviso(t,txt,f){const e=$('#t');clearTimeout(reloj);e.textContent='';const s=document.createElement('span');s.textContent=t;e.append(s);if(txt){const b=document.createElement('button');b.textContent=txt;b.onclick=()=>{e.hidden=true;f()};e.append(b)}(D.open?D:document.body).append(e);e.hidden=false;reloj=setTimeout(()=>e.hidden=true,txt?7000:4000)}

// ---- Pantallas
function extendida(ids,toca=true){const l=ids.map(una).filter(Boolean),b=(p,c='')=>toca?`<button class="p ${c}" data-a="pieza" data-id="${p.id}" aria-label="Cambiar ${esc(p.nombre)}">${im(p)}</button>`:`<span class="p ${c}">${im(p)}</span>`,de=(...t)=>l.filter(p=>t.includes(p.tipo));
  const gr=de('capa','abrigo'),pe=de('bufanda','bolso','zapatos','pendientes','collar','pulsera');
  return `<div class="cama lay"><div>${de('blusa','jersey').map(p=>b(p)).join('')}${de('cinturon').map(p=>b(p,'cin')).join('')}${de('abajo','peto','vestido').map(p=>b(p,'baj')).join('')}</div><div>${gr.map(p=>b(p)).join('')}${pe.length?`<div class="peq ${gr.length<2?'solo':''}">${pe.map(p=>b(p)).join('')}</div>`:''}</div></div>`}
const maniqui=ids=>{const l=ids.map(una).filter(Boolean),la=l.filter(p=>!EN_MANIQUI.includes(p.tipo));return `<div class="cama man"${la.length?'':' style="grid-template-columns:1fr"'}><canvas id="cv" role="img" aria-label="Maniquí con ${esc(l.map(p=>p.nombre).join(', '))}"></canvas>${la.length?`<div class="lado">${la.map(p=>`<button class="p" data-a="pieza" data-id="${p.id}" aria-label="Cambiar ${esc(p.nombre)}">${im(p)}</button>`).join('')}</div>`:''}</div>`};
src0=src;
const ch=(k,v,t,on)=>`<button class="ch" data-a="pon" data-k="${k}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const V={
inicio(){if(E.paso)return pasos();const c=[[2715,2,3,50,46],[2704,8,45,44,54],[2727,50,2,47,44],[2736,55,48,20,46],[2733,76,46,20,50]];
  return `<section class="ini"><div class="marca"><img src="icono.png" alt=""><strong>Mi armario</strong></div><div class="cama" aria-hidden="true">${c.map(([n,x,y,w,h])=>`<img src="ropa/${n}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">`).join('')}</div><h1>¿Qué me pongo?</h1><div class="fila"><button class="b" data-a="empezar">Elegir conjunto</button><button class="b s" data-a="sorpresa">Sorpréndeme</button></div></section>`},
resultado(){const ids=E.props[E.n];if(!ids)return `<section class="paso"><h2>No me salen conjuntos</h2><p>Hace falta al menos algo de arriba y algo de abajo que no esté en la lavadora.</p><div class="fila"><button class="b" data-a="ir" data-v="armario">Ver el armario</button></div></section>`;
  const l=ids.map(una).filter(Boolean),r=E.r,no=[];
  if(r.temp==='calor'&&!l.some(p=>+p.calor===0&&['blusa','vestido'].includes(p.tipo)))no.push('Esto es lo más fresco del armario. Añade camisetas de manga corta o vestidos cuando los tengas.');
  if(r.ocasion==='deporte'&&!l.some(p=>p.tipo==='abajo'&&tiene(p,'deporte')))no.push('No hay pantalón de deporte en el armario. Si tienes uno, añádelo y marca «Para deporte».');
  if(r.ocasion!=='casa'&&!l.some(p=>p.tipo==='zapatos'))no.push('No veo zapatos en este conjunto. Añádelos al armario y también te los propondré.');
  if(r.lluvia)no.push('Llueve: acuérdate del paraguas.');
  return `<section class="res"><div class="tit fila" style="justify-content:space-between"><h2>${E.sor?'¡Sorpresa!':'Tus conjuntos'}</h2><button class="b l" data-a="empezar">Cambiar respuestas</button></div><div style="display:grid;gap:12px;align-content:start"><div class="tabs">${E.props.map((_,i)=>`<button class="ch" data-a="ver" data-n="${i}" aria-pressed="${i===E.n}">Opción ${i+1}</button>`).join('')}</div><div class="tabs" role="group" aria-label="Cómo verlo"><button class="ch" data-a="vista" data-v="cama" aria-pressed="${E.vista!=='man'}">Extendida</button><button class="ch" data-a="vista" data-v="man" aria-pressed="${E.vista==='man'}">Maniquí</button></div>${E.vista==='man'?maniqui(ids)+(l.some(p=>p.tipo==='abrigo')?`<button class="b s" data-a="sin">${E.sin?'Ver con la chaqueta':'Ver sin la chaqueta'}</button>`:''):extendida(ids)}</div>
  <div class="info"><p>Toca una prenda para cambiarla.</p><div class="fila"><button class="b" data-a="llevar">Me lo pongo</button><button class="b s" data-a="fav" aria-pressed="${!!fav(ids)}">${fav(ids)?'Guardado en favoritos':'Guardar en favoritos'}</button><button class="b s" data-a="otros">Dame otros</button></div><div class="lista">${l.map(p=>`<button data-a="pieza" data-id="${p.id}">${esc(p.nombre)}</button>`).join('')}</div><div class="fila"><button class="b l" data-a="mas">Añadir otra prenda al conjunto</button></div>${no.map(t=>`<p class="nota">${t}</p>`).join('')}</div></section>`},
armario(){const l=ropa(),f=E.filtro,re=todas().filter(p=>p.oculta),sel=E.sel,ver=f==='ret'?re:f==='lav'?l.filter(p=>p.lavadora):f?l.filter(p=>p.tipo===f):l;
  return `<section class="res" style="display:block"><div class="fila" style="justify-content:space-between;margin-bottom:14px"><h2>Mi armario</h2><button class="b" data-a="nueva">Añadir ropa</button></div>${sel?'<p class="nota" style="margin-bottom:12px">Toca las prendas que ya no uses o te queden pequeñas.</p>':''}${modo==='local'?'<p class="nota" style="margin-bottom:12px">Tu ropa se guarda solo en este móvil. Haz una copia de vez en cuando.</p>':modo==='nada'?'<p class="nota" style="margin-bottom:12px">Este navegador no deja guardar cambios.</p>':''}
  ${sel?'':`<div class="fila" style="margin-bottom:12px"><button class="b s" data-a="copias">Copia de seguridad</button>${f==='ret'||f==='lav'?'':'<button class="b s" data-a="elegir">Retirar ropa</button>'}</div>`}
  <div class="scroll"><button class="ch" data-a="filtro" data-v="" aria-pressed="${!f}">Todo (${l.length})</button>${Object.entries(TIPOS).filter(([t])=>l.some(p=>p.tipo===t)).map(([t,n])=>`<button class="ch" data-a="filtro" data-v="${t}" aria-pressed="${f===t}">${n}</button>`).join('')}<button class="ch" data-a="filtro" data-v="lav" aria-pressed="${f==='lav'}">En la lavadora</button><button class="ch" data-a="filtro" data-v="ret" aria-pressed="${f==='ret'}">Retirada (${re.length})</button></div>
  ${f==='lav'&&ver.length?'<button class="b s" data-a="limpia" style="margin-top:10px">Ya está todo limpio</button>':''}<div class="rej" style="margin-top:14px">${ver.map(p=>sel?carta(p,'marca').replace('<button ',`<button aria-pressed="${sel.includes(p.id)}" `):carta(p,'ficha')).join('')||(l.length||f?'<p>No hay nada aquí.</p>':'<p>Tu armario está vacío. Pulsa «Añadir ropa»: puedes elegir varias fotos a la vez.</p>')}</div>
  ${sel?`<div class="fila barra"><button class="b" data-a="retirasel"${sel.length?'':' disabled'}>Retirar ${sel.length||''} ${sel.length===1?'prenda':'prendas'}</button><button class="b s" data-a="nosel">Cancelar</button></div>`:''}</section>`},
favoritos(){const l=Object.entries(X.conjuntos).sort((a,b)=>b[1].fecha<a[1].fecha?-1:1);
  return `<section><h2 style="margin-bottom:16px">Favoritos</h2>${l.length?`<div class="fav">${l.map(([id,c])=>{const s=c.ids.map(una).filter(p=>p?.lavadora),no=c.ids.map(cual).filter(p=>p?.oculta);return `<article>${extendida(c.ids,false)}${s.length?`<p class="nota">En la lavadora: ${s.map(p=>esc(p.nombre)).join(', ')}</p>`:''}${no.length?`<p class="nota">Ya retirada: ${no.map(p=>esc(p.nombre)).join(', ')}</p>`:''}<div class="fila"><button class="b" data-a="favllevar" data-id="${id}">Me lo pongo</button><button class="b l" data-a="favquita" data-id="${id}">Quitar</button></div></article>`}).join('')}</div>`:'<p class="nota">Cuando un conjunto te guste, pulsa «Guardar en favoritos» y aparecerá aquí.</p>'}</section>`}};
const carta=(p,a)=>`<button class="c ${p.lavadora?'lav':''}" data-a="${a}" data-id="${p.id}">${im(p)}<span>${esc(p.nombre)}</span>${p.lavadora?'<b>En la lavadora</b>':''}</button>`;
function pasos(){const r=E.r,k=E.paso,sig=(t='Siguiente')=>`<button class="b" data-a="sig">${t}</button>`,f=r.fija&&una(r.fija);
  const q=[0,
  `<h2>¿Para qué es?</h2><div class="ops">${OCASIONES.map(o=>ch('ocasion',o[0],o[1],r.ocasion===o[0])).join('')}</div>`,
  `<h2>¿Qué tiempo hace?</h2><div><p class="et">Época del año</p><div class="ops">${EPOCAS.map(o=>ch('epoca',o[0],o[1],r.epoca===o[0])).join('')}</div></div><div><p class="et">Temperatura</p><div class="ops">${TEMPS.map(o=>ch('temp',o[0],o[1],r.temp===o[0])).join('')}</div></div><div class="ops">${ch('lluvia',r.lluvia?'':'1','Está lloviendo',r.lluvia)}</div>`,
  `<h2>¿Cómo de arreglada?</h2><div class="ops" style="grid-template-columns:1fr">${ARREGLO.map((t,i)=>ch('arreglo',i+1,t,r.arreglo===i+1)).join('')}</div>`,
  `<h2>¿Cómo es el plan?</h2><div class="ops">${[['dentro','En un sitio cerrado'],['fuera','Al aire libre'],['mezcla','Un poco de todo']].map(o=>ch('sitio',o[0],o[1],r.sitio===o[0])).join('')}</div><div class="ops">${ch('andar',r.andar?'':'1','Voy a andar mucho',r.andar)}</div>`,
  `<h2>¿Algo que te apetezca?</h2><div><p class="et">Un color (si quieres)</p><div class="fila">${[...new Set(ropa().filter(p=>['blusa','jersey','abajo','peto','vestido','capa'].includes(p.tipo)).map(p=>p.color))].filter(c=>c!=='varios').map(c=>`<button class="ch" data-a="pon" data-k="color" data-v="${r.color===c?'':c}" aria-pressed="${r.color===c}"><i style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${COLORES[c]};border:1px solid #999;vertical-align:-2px;margin-inline-end:8px"></i>${cn(c)}</button>`).join('')}</div></div><div><p class="et">Una prenda que quieras llevar sí o sí</p>${f?`<div class="fila"><div style="width:120px">${carta(f,'fija')}</div><button class="b l" data-a="pon" data-k="fija" data-v="">Quitar</button></div>`:'<button class="b s" data-a="fija">Elegir prenda</button>'}</div>`][k];
  return `<section class="paso"><div class="prog" role="progressbar" aria-label="Pregunta ${k} de 5" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${k}"><i style="width:${k*20}%"></i></div>${q}<div class="fila"><button class="b s" data-a="atras">Atrás</button>${k===5?sig('Ver conjuntos'):k===1&&!r.ocasion?'':sig()}</div></section>`}
const cn=c=>({marron:'marrón',vaquero:'vaquero',marino:'azul marino',varios:'varios colores'}[c]||c).replace(/^./,x=>x.toUpperCase());
function pinta(){document.body.dataset.v=E.v;document.body.dataset.p=E.v==='inicio'?E.paso:0;M.innerHTML=V[E.v]();document.querySelectorAll('nav button').forEach(b=>{const s=b.dataset.v===(E.v==='resultado'?'inicio':E.v);s?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});window.claude?.hot?.snapshot?.(()=>E);const cv=$('#cv');if(cv)pintaManiqui(cv,E.props[E.n].map(una).filter(p=>p&&!(E.sin&&p.tipo==='abrigo')))}
const ir=(v,o={})=>{Object.assign(E,{v},o);pinta();scrollTo(0,0)};
function calcula(){E.props=proponer(ropa(),E.r,usos());E.n=0;ir('resultado')}

// ---- Ventanas
function abreD(h,ti){DC.innerHTML=`<div class="cab"><h2>${esc(ti)}</h2><button class="b l" data-a="cierra">Cerrar</button></div>`+h;if(!D.open)D.showModal();D.scrollTop=0}
const cierra=()=>{document.body.append($('#t'));D.close()};
function pieza(p){const a=alternativas(ropa(),E.props[E.n],p,E.r,usos());
  abreD(`<div class="fila"><button class="b s" style="background:var(--suave)" data-a="sacar" data-id="${p.id}">Quitar del conjunto</button><button class="b s" style="background:var(--suave)" data-a="lavar" data-id="${p.id}">Está en la lavadora</button></div><p class="et" style="margin:0">Cambiar por</p><div class="rej">${a.map(q=>`<button class="c" data-a="trueque" data-id="${q.id}" data-de="${p.id}">${im(q)}<span>${esc(q.nombre)}</span></button>`).join('')||'<p>No hay otra parecida en el armario.</p>'}</div>`,p.nombre)}
function escoge(ti,l,a){abreD(`<div class="rej">${l.map(p=>carta(p,a)).join('')}</div>`,ti)}
let F=null;
function formulario(p){F=p?{id:p.id,p}:{};const s=(v,o)=>o.map(([k,t])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${t}</option>`).join('');
  const q=p||{tipo:ultimo,nombre:'',color:'blanco',calor:1,min:2,max:4,et:[]};
  const ed=`<div id="p1"><div id="elige"><button class="b" data-a="foto">Elegir o hacer fotos</button><ul class="trucos"><li>Una prenda por foto, extendida y sin percha.</li><li>Mejor sobre un fondo liso de otro color.</li><li>Solo la ropa, sin nadie que la lleve puesta.</li><li>Puedes elegir varias fotos a la vez.</li></ul></div>
  <div id="ed" hidden><p id="est" role="status"></p><div class="ven"><canvas id="ve" aria-label="Foto de la prenda. Lo que se ve claro se borrará."></canvas></div><div class="modos" role="group" aria-label="Corregir el recorte">${[['mas','Toca lo que falta'],['menos','Toca lo que sobra'],['lazo','Rodear con el dedo']].map(([m,t])=>`<button class="ch" data-a="modo" data-v="${m}" aria-pressed="${m==='mas'}">${t}</button>`).join('')}</div><div class="fila"><button class="b" data-a="bien">Así está bien</button><button class="b s" data-a="atrasr" id="des" disabled>Deshacer</button><button class="b s" data-a="gira">Girar</button><button class="b l" data-a="entera">Usar la foto entera</button><button class="b l" data-a="foto">Otra foto</button></div></div></div>`;
  abreD(`${p?`<div class="prev">${im(p)}</div>`:ed}<div id="p2" class="p2"${p?'':' hidden'}>${p?'':'<div class="prev" id="prev"></div><button class="b l" data-a="vuelverec">Volver a recortar</button>'}
  <label class="campo">Nombre (si quieres)<input id="fn" maxlength="60" value="${esc(q.nombre)}" placeholder="Por ejemplo, camiseta rosa"></label><label class="campo">Qué es<select id="ft">${s(q.tipo,Object.entries(TIPOS))}</select></label>
  <label class="campo">Color principal<select id="fc">${s(q.color,Object.keys(COLORES).map(c=>[c,cn(c)]))}</select></label>
  <label class="campo">Cuánto abriga<select id="fa">${s(q.calor,[[0,'Nada, es para calor'],[1,'Poco'],[2,'Algo'],[3,'Bastante'],[4,'Mucho']])}</select></label>
  <label class="campo">Para ir<select id="fr">${s(q.min+'-'+q.max,[...new Map([['1-2','Muy cómoda o de deporte'],['1-3','Informal'],['2-4','Para casi todo'],['3-5','Arreglada'],['1-5','Con cualquier cosa'],[q.min+'-'+q.max,null]].map(([k,t])=>[k,t])).entries()].map(([k,t])=>[k,t||'Como está ahora']))}</select></label>
  <div class="fila">${[['estampado','Tiene dibujos o rayas'],['deporte','Para deporte'],['comodo','Es muy cómoda']].map(([k,t])=>`<label class="ch" style="background:var(--suave);display:flex;gap:8px;align-items:center"><input type="checkbox" id="e-${k}" ${q.et.includes(k)?'checked':''} style="width:22px;height:22px;accent-color:var(--fresa)">${t}</label>`).join('')}</div>
  <div class="fila"><button class="b" data-a="guardar" id="bg">Guardar</button></div></div>`,p?'Cambiar datos':cola.length?`Añadir ropa: ${cola.length===1?'queda 1 más':'quedan '+cola.length+' más'}`:'Añadir ropa')}
function ficha(p){if(p.oculta)return abreD(`<div class="prev">${im(p)}</div><p>Está retirada: no sale en los conjuntos.</p><div class="fila"><button class="b" data-a="vuelve" data-id="${p.id}">Volver al armario</button>${p.base?'':`<button class="b l" data-a="borrar" data-id="${p.id}">Borrar para siempre</button>`}</div>`,p.nombre);
  const n=dias(p.id,usos());abreD(`<div class="prev">${im(p)}</div><p>${TIPOS[p.tipo]}. ${n===0?'Te la has puesto hoy.':n===1?'Te la pusiste ayer.':n<999?`Te la pusiste hace ${n} días.`:'Todavía no la has marcado como puesta.'}</p><div class="fila"><button class="b" data-a="con" data-id="${p.id}"${p.lavadora?' disabled':''}>Combinar esta prenda</button><button class="b s" style="background:var(--suave)" data-a="lava" data-id="${p.id}">${p.lavadora?'Ya está limpia':'A la lavadora'}</button><button class="b l" data-a="editar" data-id="${p.id}">Cambiar datos</button><button class="b l" data-a="retira" data-id="${p.id}">Ya no la uso</button></div>`,p.nombre)}

// ---- Foto nueva: girar y recortar
function adivina([r,g,b]){const v=Math.max(r,g,b),c=v-Math.min(r,g,b),s=v?c/v:0,h=!c?0:v===r?((g-b)/c*60+360)%360:v===g?120+(b-r)/c*60:240+(r-g)/c*60;
  if(s<.13)return v>.66?'blanco':v<.2?'negro':'gris';if(v<.17)return h>195&&h<265?'marino':'negro';
  if(h>=185&&h<250)return v<.33?'marino':v>.68?'azul':'vaquero';if(h>=250&&h<318)return'morado';if(h>=318&&h<348)return v<.5?'burdeos':'rosa';
  if(h>=348||h<16)return s>.62&&v>.5?'rojo':v<.36?'burdeos':s<.48&&v>.5?'rosa':'teja';if(h<48)return v<.62?'marron':s<.3?'blanco':h<30?'marron':'amarillo';if(h<72)return s<.3?(v>.6?'blanco':'gris'):'amarillo';return h<170?'verde':'azul'}
// Paso 1: la foto con lo que se va a borrar aclarado
function pintaRec(){const c=$('#ve');if(!c||!F?.base)return;const g=F.g||0,b=girada(F.base,g),x=c.getContext('2d');c.width=b.width;c.height=b.height;x.drawImage(b,0,0);
  if(F.m){const v=nuevoL(c.width,c.height),k=v.getContext('2d');k.fillStyle='#ffe3edeb';k.fillRect(0,0,v.width,v.height);k.globalCompositeOperation='destination-out';k.drawImage(girada(F.m,g),0,0);x.drawImage(v,0,0)}
  const u=c.width/60;for(let i=0;i<F.P.length;i++){const [a,d]=aGirada(F.P[i],g);x.beginPath();x.arc(a,d,u*.75,0,7);x.fillStyle=F.L[i]?'#1d8a4b':'#c2185b';x.fill();x.lineWidth=u*.28;x.strokeStyle='#fff';x.stroke()}
  $('#des').disabled=!F.h.length;document.querySelectorAll('.modos .ch').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===F.modo));
  c.style.touchAction=F.modo==='lazo'?'none':'manipulation';c.onpointerdown=c.onpointermove=c.onpointerup=c.onpointercancel=null;c.onclick=F.modo==='lazo'?null:tocar;if(F.modo==='lazo')rodea(c)}
const aGirada=([x,y],g)=>{const w=F.base.width,h=F.base.height;return g===1?[h-y,x]:g===2?[w-x,h-y]:g===3?[y,w-x]:[x,y]},aBase=([x,y],g)=>{const w=F.base.width,h=F.base.height;return g===1?[y,h-x]:g===2?[w-x,h-y]:g===3?[w-y,x]:[x,y]};
const guardaH=()=>{F.h.push({m:F.m,P:F.P,L:F.L,S:F.S,prev:F.prev});if(F.h.length>12)F.h.shift()};
const AYUDA={mas:'Toca la prenda donde falte un trozo, por ejemplo en una manga.',menos:'Toca lo que sobra: la cama, la percha…',lazo:'Dibuja el borde de la prenda sin levantar el dedo.'};
const ver=()=>F.ver??=mira(F.base).catch(e=>{F&&(F.ver=null);throw e});
async function tocar(e){if(F.ocupado)return;const mio=F,c=$('#ve'),q=c.getBoundingClientRect(),p=aBase([(e.clientX-q.left)*c.width/q.width,(e.clientY-q.top)*c.height/q.height],F.g||0),l=F.modo==='mas'?1:0;
  if(!l&&!F.m)return di('Primero toca la prenda con «Toca lo que falta».');F.ocupado=true;F.v=(F.v||0)+1;guardaH();
  if(!F.P.length&&!F.S.length&&F.m){const s=centro(F.m);if(s)F.S=[s]}const lej=F.base.width*.07;if(!l)F.S=F.S.filter(s=>Math.hypot(s[0]-p[0],s[1]-p[1])>lej);
  F.P=[...F.P,p];F.L=[...F.L,l];pintaRec();di(mio.listo?'Un momento…':'Preparando los toques… La primera vez tarda más.');
  try{const v=await ver();mio.listo=1;const r=await toca(v,[...mio.S,...mio.P],[...mio.S.map(()=>1),...mio.L],mio.prev);if(F!==mio)return;F.m=r.m;F.prev=r.prev;di(AYUDA[F.modo])}
  catch{if(F!==mio)return;Object.assign(F,F.h.pop());F.modo='lazo';di('Los toques no funcionan en este móvil. Dibuja el borde de la prenda con el dedo.')}
  F.ocupado=false;pintaRec()}
function rodea(c){const mio=F;lazo(c,m=>{if(F!==mio)return;F.v=(F.v||0)+1;guardaH();F.m=girada(m,(4-(F.g||0))%4);F.P=[];F.L=[];F.S=[];F.prev=null;pintaRec();di('Listo. Si no queda bien, vuelve a dibujarla.')})}
function aDatosPaso(){if(!F?.base||F.ocupado)return;dibuja();$('#p1').hidden=true;$('#p2').hidden=false;D.scrollTop=0}
function dibuja(){const R=girada(aluz(aplica(F.base,F.m)),F.g||0);F.c=R;$('#prev').replaceChildren(R);
  if(!F.ct){const D=R.getContext('2d').getImageData(R.width*.35|0,R.height*.35|0,Math.max(1,R.width*.3|0),Math.max(1,R.height*.3|0)).data,s=[0,0,0];let n=0;for(let i=0;i<D.length;i+=16)if(D[i+3]>200){n++;for(let k=0;k<3;k++)s[k]+=D[i+k]}
    if(n){const mc=adivina(s.map(v=>v/n/255));$('#fc').value=mc}}}
let cola=[],ultimo='blusa';
const di=t=>{const e=$('#est');if(e)e.textContent=t};
function abreFoto(f){const u=URL.createObjectURL(f),i=new Image(),mio=F;i.onload=()=>{URL.revokeObjectURL(u);if(F!==mio||!F)return;Object.assign(F,{base:baseFoto(i),g:0,m:null,P:[],L:[],S:[],prev:null,h:[],modo:'mas',ver:null,listo:0,ocupado:false,c:null});$('#elige').hidden=true;$('#ed').hidden=false;pintaRec();if(transparente(F.base))di('Esta foto ya viene recortada.');else automatico()};i.onerror=()=>{URL.revokeObjectURL(u);aviso('No puedo abrir una de las fotos. Prueba con otra en JPG o PNG.');if(cola.length)siguiente()};i.src=u}
async function automatico(){const mio=F,v=F.v=(F.v||0)+1;di('Recortando la prenda… La primera vez tarda un poco.');let m=null;try{m=await mascara(mio.base)}catch{}
  if(F!==mio)return;ver().then(()=>{mio.listo=1}).catch(()=>{});if(F.v!==v)return;F.m=m;pintaRec();di(m?'Lo que se ve claro se borrará. ¿Está bien? Si no, corrígelo tocando la foto.':'No distingo bien la prenda. Tócala en el centro y en cada manga.')}
function siguiente(){const f=cola.shift();if(!f)return cierra();formulario();abreFoto(f)}
$('#foto').onchange=e=>{const l=[...e.target.files];e.target.value='';if(!l.length||!F)return;const f=l.shift();cola.push(...l);if(l.length)formulario();abreFoto(f)};
D.addEventListener('input',e=>{if(e.target.id==='fc')F.ct=1});
D.addEventListener('close',()=>{F=null;cola=[]});
async function guardar(b){const nombre=$('#fn').value.trim()||CORTO[$('#ft').value]+' '+cn($('#fc').value).toLowerCase();if(!F.id&&!F.c)return aviso('Falta la foto de la prenda.');
  const [min,max]=$('#fr').value.split('-').map(Number),mar=['estampado','deporte','comodo'],et=[...(F.p?.et||[]).filter(x=>!mar.includes(x)),...mar.filter(k=>$('#e-'+k).checked)];
  const o={nombre,tipo:$('#ft').value,color:$('#fc').value,calor:+$('#fa').value,min,max,et};b.disabled=true;b.textContent='Guardando…';let ok=false;
  try{await listo;if(F.id)ok=await cambia(F.p,o);else{const c=F.c,tr=c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x<250),fm=tr?'image/png':'image/jpeg',bl=await new Promise(r=>c.toBlob(r,fm,.86));let foto,datos;
      if(nube){if(!fotos)throw 0;foto=(await fotos.upload(bl)).id}else {datos=c.toDataURL('image/webp',.85);if(!datos.startsWith('data:image/webp'))datos=c.toDataURL(fm,.86)}
      ok=await pon('prendas',nid(),{...o,...(foto?{foto}:{datos}),creada:hoy()})}}catch{aviso('No se ha podido subir la foto. Prueba otra vez.')}
  if(ok){const n=!F.id;if(n)ultimo=o.tipo;if(n&&cola.length){siguiente();pinta();aviso('Guardada. Vamos con la siguiente.')}else{cierra();ir('armario',{filtro:n?'':o.tipo});aviso('Guardada en el armario.')}}else{b.disabled=false;b.textContent='Guardar'}}
async function llevar(ids){const id=nid();if(await pon('usos',id,{fecha:hoy(),ids:[...ids]}))aviso('¡Listo! Lo tendré en cuenta para no repetir.','Deshacer',()=>quita('usos',id))}
async function lavar(p,si){for(const q of ropa().filter(q=>q.id===p.id||p.grupo&&q.grupo===p.grupo))if(!await cambia(q,{lavadora:si}))return false;return true}

async function retirar(ids){const antes=JSON.stringify(E.props),hechas=[];for(const i of ids)if(await cambia(cual(i),{oculta:true}))hechas.push(i);else break;
  E.props=E.props.map(p=>p.filter(i=>!hechas.includes(i)));if(hechas.includes(E.r.fija))E.r.fija='';pinta();
  if(hechas.length)aviso(hechas.length===1?'Prenda retirada.':hechas.length+' prendas retiradas.','Deshacer',async()=>{for(const i of hechas)await cambia(cual(i),{oculta:false});E.props=JSON.parse(antes);pinta()})}

// ---- Copia de seguridad: un archivo con la ropa añadida, los cambios, los favoritos y lo que se ha puesto
const ult={get v(){try{return localStorage.getItem('copia')||''}catch{return''}},set v(x){try{localStorage.setItem('copia',x)}catch{}}};
const bonita=f=>f.split('-').reverse().join('/');
let paq=null;
const aDatos=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);ok(c.toDataURL('image/png'))};i.onerror=no;i.src=u});
async function copias(){abreD('<p>Preparando…</p>','Copia de seguridad');await listo;paq=null;
  try{const prendas={};for(const [id,p] of Object.entries(X.prendas)){const {foto,...q}=p;prendas[id]=foto?{...q,datos:await aDatos('/_blob/'+encodeURIComponent(foto))}:q}
    paq=new File([JSON.stringify({app:'que-me-pongo',version:1,fecha:hoy(),prendas,conjuntos:X.conjuntos,usos:X.usos})],'copia-armario-'+hoy()+'.json',{type:'application/json'})}catch{}
  const n=Object.keys(X.prendas).filter(i=>i[0]==='n').length;if(!D.open)return;
  abreD(`<p>La copia guarda en un archivo la ropa que has añadido (${n}), los cambios, los favoritos y lo que te has puesto.</p>${ult.v?`<p class="nota">Última copia en este móvil: ${bonita(ult.v)}</p>`:'<p class="nota">Todavía no has hecho ninguna copia aquí.</p>'}${paq?`<button class="b" data-a="copiar">Guardar copia (${paq.size<1e6?Math.max(1,Math.round(paq.size/1e3))+' KB':(paq.size/1e6).toFixed(1).replace('.',',')+' MB'})</button>`:'<p>No he podido leer alguna foto. Comprueba la conexión y vuelve a abrir esta ventana.</p>'}<button class="b s" style="background:var(--suave)" data-a="traer">Recuperar una copia</button><p>Al recuperar, se añade lo que hay en el archivo. No se borra nada; si una prenda ya está aquí, se queda como en la copia.</p>`,'Copia de seguridad')}
async function copiar(){if(!paq)return;
  try{if(window.claude?.use){const d=await window.claude.use('downloads');if(!d)return aviso('Aquí no se pueden guardar archivos. Ábrela en el navegador.');await d.save({filename:paq.name,data:paq})}
    else if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[paq]}))await navigator.share({files:[paq]});
    else{const a=document.createElement('a'),u=URL.createObjectURL(paq);a.href=u;a.download=paq.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
    ult.v=hoy();cierra();aviso('Copia lista. Guárdala en un sitio seguro, como Archivos o tu correo.')}
  catch(e){aviso(e?.name==='AbortError'||e?.code==='declined'?'No se ha guardado la copia.':'No se ha podido guardar la copia. Prueba otra vez.')}}
const limpiaPrenda=(id,p)=>{const o={};if(typeof p.nombre==='string')o.nombre=p.nombre.slice(0,60);if(Object.hasOwn(TIPOS,p.tipo))o.tipo=p.tipo;if(Object.hasOwn(COLORES,p.color))o.color=p.color;
  for(const [k,a,b] of[['calor',0,4],['min',1,5],['max',1,5]])if(Number.isFinite(p[k]))o[k]=Math.min(b,Math.max(a,p[k]));for(const k of['lavadora','oculta'])if(typeof p[k]==='boolean')o[k]=p[k];
  if(Array.isArray(p.et))o.et=p.et.filter(e=>typeof e==='string'&&/^[a-z]+$/.test(e));if(/^\d{4}-\d\d-\d\d$/.test(p.creada))o.creada=p.creada;if(/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(p.datos))o.datos=p.datos;
  return id[0]==='b'?o:o.nombre&&o.tipo&&o.color&&o.datos&&'calor'in o&&'min'in o&&'max'in o&&o.et?o:null};
const aBlob=u=>{const [c,d]=u.split(','),b=atob(d),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:c.slice(5,c.indexOf(';'))})};
$('#copia').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text())}catch{}
  if(d?.app!=='que-me-pongo'||!d.prendas)return aviso('Ese archivo no es una copia del armario.');
  await listo;const id=/^[bn][a-z0-9]{1,40}$/,obj=o=>Object.entries(o&&typeof o==='object'?o:{}).filter(([i,v])=>id.test(i)&&v&&typeof v==='object'),ids=v=>Array.isArray(v)?v.filter(i=>id.test(i)):[];let n=0,mal=0;
  abreD('<p>Recuperando… No cierres la app.</p>','Copia de seguridad');
  for(const [i,p] of obj(d.prendas)){const o=limpiaPrenda(i,p);if(!o){mal++;continue}
    try{if(nube&&o.datos){if(X.prendas[i]?.foto)o.foto=X.prendas[i].foto;else{if(!fotos)throw 0;o.foto=(await fotos.upload(aBlob(o.datos))).id}delete o.datos}if(await pon('prendas',i,o))n++;else mal++}catch{mal++}}
  for(const [i,c] of obj(d.conjuntos)){const l=ids(c.ids);if(l.length&&!await pon('conjuntos',i,{ids:l,fecha:String(c.fecha||'').slice(0,30)}))mal++}
  for(const [i,u] of obj(d.usos)){const l=ids(u.ids);if(l.length&&/^\d{4}-\d\d-\d\d$/.test(u.fecha)&&!await pon('usos',i,{ids:l,fecha:u.fecha}))mal++}
  cierra();ir('armario',{filtro:'',sel:null,vista:(()=>{try{return localStorage.getItem('vista')}catch{}})()||'cama',sin:false});aviso(mal?`Copia recuperada, pero ${mal} ${mal===1?'cosa no se ha':'cosas no se han'} podido guardar.`:'Copia recuperada.')};

// ---- Botones
const A={
ir:b=>ir(b.dataset.v,{sel:null,...(b.dataset.v==='inicio'?{paso:0}:{})}),empezar:()=>{E.r={...E.r,fija:E.r.fija&&una(E.r.fija)?E.r.fija:''};ir('inicio',{paso:1,sor:0})},
atras:()=>ir('inicio',{paso:E.paso-1}),sig:()=>E.paso<5?ir('inicio',{paso:E.paso+1}):calcula(),
pon:b=>{const {k,v}=b.dataset,r=E.r;r[k]=k==='arreglo'?+v:k==='lluvia'||k==='andar'?!!v:v;if(k==='epoca')r.temp=TE[v];if(k==='ocasion'){r.arreglo=OCASIONES.find(o=>o[0]===v)[2];return ir('inicio',{paso:2})}if(k==='arreglo')return ir('inicio',{paso:4});pinta();M.querySelector(`[data-k=${k}][aria-pressed=true]`)?.focus({preventScroll:true})},
sorpresa:async()=>{await listo;const o=OCASIONES[Math.random()*5|0];E.r={...nuevas(),ocasion:o[0],arreglo:o[2]};E.sor=1;calcula()},
otros:()=>{const a=JSON.stringify(E.props);for(let i=0;i<4;i++){E.props=proponer(ropa(),E.r,[...usos(),...JSON.parse(a).map(ids=>({fecha:hoy(),ids:ids.filter(x=>x!==E.r.fija)}))]);if(JSON.stringify(E.props)!==a)break}E.n=0;ir('resultado')},
ver:b=>{E.n=+b.dataset.n;pinta()},pieza:b=>pieza(una(b.dataset.id)),cierra,
trueque:b=>{E.props[E.n]=E.props[E.n].map(i=>i===b.dataset.de?b.dataset.id:i);const l=E.props[E.n].map(una);if(l.some(p=>p.tipo==='peto'))E.props[E.n]=E.props[E.n].filter(i=>una(i).tipo!=='cinturon');cierra();pinta()},
sacar:b=>{const a=E.props[E.n],i=E.n;E.props[i]=a.filter(x=>x!==b.dataset.id);cierra();pinta();aviso('Prenda quitada.','Deshacer',()=>{E.props[i]=a;pinta()})},
lavar:async b=>{const p=una(b.dataset.id),a=alternativas(ropa(),E.props[E.n],p,E.r,usos()).filter(q=>!p.grupo||q.grupo!==p.grupo)[0];if(!await lavar(p,true))return;const g=q=>q.id===p.id||p.grupo&&q.grupo===p.grupo;E.props[E.n]=E.props[E.n].flatMap(i=>g(una(i))?(a?[a.id]:[]):[i]);cierra();pinta();aviso(a?'Anotado. Te la he cambiado por otra.':'Anotado.')},
mas:()=>{const ids=E.props[E.n],t=ids.map(i=>una(i)?.tipo),jer=t.includes('jersey');escoge('Añadir al conjunto',ropa().filter(p=>!p.lavadora&&!t.includes(p.tipo)&&!(['blusa','jersey'].includes(p.tipo)&&t.some(x=>['blusa','jersey'].includes(x)))&&!(['abajo','peto','vestido'].includes(p.tipo)&&t.some(x=>['abajo','peto','vestido'].includes(x)))&&!(p.tipo==='capa'&&jer)&&!(p.tipo==='cinturon'&&t.includes('peto'))),'sumar')},
sumar:b=>{E.props[E.n]=[...E.props[E.n],b.dataset.id];cierra();pinta()},
llevar:()=>llevar(E.props[E.n]),fav:async()=>{const ids=E.props[E.n],f=fav(ids);if(f?await quita('conjuntos',f[0]):await pon('conjuntos',nid(),{ids:[...ids],fecha:new Date().toISOString()}))pinta()},
favllevar:b=>llevar(X.conjuntos[b.dataset.id].ids),favquita:async b=>{const id=b.dataset.id,c=X.conjuntos[id];if(await quita('conjuntos',id)){pinta();aviso('Quitado de favoritos.','Deshacer',async()=>{await pon('conjuntos',id,c);pinta()})}},
filtro:b=>{const s=M.querySelector('.scroll').scrollLeft;E.filtro=b.dataset.v;pinta();M.querySelector('.scroll').scrollLeft=s},limpia:async()=>{for(const p of ropa().filter(p=>p.lavadora))if(!await cambia(p,{lavadora:false}))break;pinta()},
fija:()=>escoge('Elige una prenda',ropa().filter(p=>!p.lavadora),'fijar'),fijar:b=>{E.r.fija=b.dataset.id;cierra();pinta()},
ficha:b=>ficha(cual(b.dataset.id)),lava:async b=>{const p=una(b.dataset.id);if(await lavar(p,!p.lavadora)){cierra();pinta()}},con:b=>{cierra();E.r={...nuevas(),fija:b.dataset.id};ir('inicio',{paso:1,sor:0})},
nueva:()=>formulario(),editar:b=>formulario(una(b.dataset.id)),foto:()=>$('#foto').click(),gira:()=>{F.g=((F.g||0)+1)%4;pintaRec()},modo:b=>{if(F.ocupado)return;F.modo=b.dataset.v;di(AYUDA[F.modo]);pintaRec()},atrasr:()=>{if(F.ocupado||!F.h.length)return;Object.assign(F,F.h.pop());di(AYUDA[F.modo]);pintaRec()},entera:()=>{if(F.ocupado)return;F.v=(F.v||0)+1;guardaH();Object.assign(F,{m:null,P:[],L:[],S:[],prev:null});di('Se guardará la foto entera, con el fondo.');pintaRec()},
bien:aDatosPaso,vuelverec:()=>{$('#p2').hidden=true;$('#p1').hidden=false;pintaRec();D.scrollTop=0},guardar,
borrar:async b=>{if(!b.dataset.ya){b.dataset.ya=1;b.textContent='¿Seguro? No se puede deshacer. Pulsa otra vez';return}const p=cual(b.dataset.id);if(await quita('prendas',p.id)){if(p.foto)fotos?.delete(p.foto).catch(()=>{});cierra();pinta();aviso('Borrada para siempre.')}},
retira:b=>{cierra();retirar([b.dataset.id])},vuelve:async b=>{if(await cambia(cual(b.dataset.id),{oculta:false})){cierra();pinta();aviso('Ya está otra vez en el armario.')}},
elegir:()=>ir('armario',{sel:[]}),nosel:()=>{E.sel=null;pinta()},marca:b=>{const i=b.dataset.id;E.sel=E.sel.includes(i)?E.sel.filter(x=>x!==i):[...E.sel,i];pinta();M.querySelector(`[data-id="${i}"]`)?.focus({preventScroll:true})},retirasel:()=>{const l=E.sel;E.sel=null;retirar(l)},
vista:b=>{E.vista=b.dataset.v;try{localStorage.setItem('vista',E.vista)}catch{}pinta()},sin:()=>{E.sin=!E.sin;pinta()},
copias,copiar,traer:()=>$('#copia').click()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b);else if(e.target===D)cierra()});
const arranca=s=>{if(s?.r)E={...E,...s};pinta()};window.claude?.hot?.ready?window.claude.hot.ready(arranca):arranca(window.claude?.hot?.data);
}
