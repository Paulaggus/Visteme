// Prendas de partida: [foto, tipo, nombre, color, abrigo 0-4, arreglo mín, arreglo máx, etiquetas]
const TIPOS={blusa:'Camiseta o blusa',jersey:'Jersey o sudadera',abajo:'Pantalón o falda',peto:'Peto',vestido:'Vestido',capa:'Rebeca o chaleco',abrigo:'Chaqueta o abrigo',zapatos:'Zapatos',bolso:'Bolso',bufanda:'Bufanda',cinturon:'Fajín o cinturón',pendientes:'Pendientes',collar:'Collar',pulsera:'Pulsera'};
const COLORES={blanco:'#f4f1ea',gris:'#7d7d82',negro:'#1d1d22',marino:'#1c2848',vaquero:'#4f729c',azul:'#6f8cb5',marron:'#75594d',teja:'#7e3a2e',burdeos:'#641437',rosa:'#c98a97',morado:'#7b2f8f',rojo:'#c4202f',verde:'#3f7d58',amarillo:'#e6bd45',dorado:'#a8863f',varios:'#998877'};
const BASE=[
[2703,'abajo','Vaquero azul claro','vaquero',1,1,3,'comodo'],
[2704,'abajo','Vaquero gris','gris',1,1,3,'comodo'],
[2705,'abajo','Vaquero azul','vaquero',1,1,4,'comodo'],
[2706,'abajo','Pantalón negro con cintura bordada','negro',1,3,5,'fiesta'],
[2707,'peto','Peto gris oscuro','gris',1,1,3,'comodo'],
[2708,'abajo','Pantalón blanco','blanco',1,2,5,'claro primavera'],
[2709,'abajo','Pantalón rosa palo','rosa',1,2,4,'primavera'],
[2710,'abajo','Pantalón azul marino','marino',1,2,4,''],
[2711,'capa','Chaleco de punto marrón','marron',2,1,4,'otono'],
[2712,'capa','Rebeca gris','gris',2,2,4,''],
[2713,'blusa','Blusa de florecitas','rojo',1,2,4,'estampado primavera'],
[2714,'blusa','Camisa blanca de rayas con volante','blanco',1,2,4,'estampado primavera'],
[2715,'blusa','Blusa burdeos de volantes','burdeos',1,3,5,'fiesta otono'],
[2716,'capa','Rebeca marrón oscuro','marron',2,2,4,'otono'],
[2717,'blusa','Blusa blanca con vuelo','blanco',1,2,4,'primavera verano'],
[2718,'capa','Rebeca blanca corta','blanco',2,2,5,'primavera fiesta'],
[2719,'jersey','Jersey azul de cenefa','azul',3,1,3,'estampado invierno'],
[2720,'jersey','Jersey marino con perlitas','marino',3,3,5,'fiesta'],
[2721,'jersey','Jersey blanco de rayas','blanco',3,1,4,'estampado'],
[2722,'blusa','Blusa color teja','teja',1,2,5,'otono'],
[2723,'blusa','Camisa azul marino con volante','marino',1,3,5,''],
[2724,'blusa','Blusa blanca de cuello bordado','blanco',1,3,5,'fiesta primavera'],
[2725,'jersey','Sudadera morada','morado',3,1,2,'comodo deporte'],
[2726,'jersey','Jersey marino de rayas con cremallera','marino',3,1,3,'estampado comodo'],
[2727,'abrigo','Chaqueta de pelito marrón','marron',4,1,4,'invierno'],
[2728,'abrigo','Cazadora vaquera','vaquero',2,1,3,'primavera otono'],
[2729,'cinturon','Fajín de rombos (reversible)','varios',0,2,5,'estampado','f1'],
[2730,'cinturon','Fajín lila (reversible)','morado',0,2,5,'','f1'],
[2731,'cinturon','Fajín de flores (reversible)','varios',0,3,5,'estampado fiesta','f2'],
[2732,'cinturon','Fajín gris (reversible)','gris',0,2,5,'','f2'],
[2733,'bufanda','Bufanda rosa y blanca','rosa',1,1,4,'invierno'],
[2734,'bufanda','Bufanda blanca suave','blanco',1,2,5,'invierno'],
[2735,'bufanda','Bufanda azul de cuadros','azul',1,1,4,'invierno'],
[2736,'bolso','Bolso rosa de terciopelo','rosa',0,3,5,'fiesta delicado'],
[2737,'bolso','Bolso blanco cruzado','blanco',0,1,4,'comodo'],
[2738,'pulsera','Pulsera de perlas','blanco',0,2,5,''],
[2739,'pulsera','Pulsera marrón de cuentas','marron',0,1,3,''],
[2740,'pendientes','Pendientes de perla','blanco',0,2,5,'fiesta'],
[2741,'collar','Cadena con medalla','dorado',0,2,5,'fiesta'],
[2742,'pendientes','Pendientes de tres brillantes','gris',0,3,5,'fiesta'],
[2743,'pendientes','Pendientes de brillante','gris',0,2,5,'fiesta'],
[2744,'pendientes','Pendientes de florecitas y aros','dorado',0,1,3,'primavera'],
[2745,'collar','Colgante con la C','dorado',0,1,5,''],
[2746,'collar','Colgante de puzle','rojo',0,1,3,'']
].map(([n,tipo,nombre,color,calor,min,max,et,grupo])=>({id:'b'+n,base:true,img:'ropa/'+n+'.webp',tipo,nombre,color,calor,min,max,et:et.split(' ').filter(Boolean),grupo}));
const CORTO={blusa:'Camiseta o blusa',jersey:'Jersey o sudadera',abajo:'Pantalón o falda',peto:'Peto',vestido:'Vestido',capa:'Rebeca o chaleco',abrigo:'Chaqueta',zapatos:'Zapatos',bolso:'Bolso',bufanda:'Bufanda',cinturon:'Cinturón',pendientes:'Pendientes',collar:'Collar',pulsera:'Pulsera'};
const OCASIONES=[['vuelta','Dar una vuelta',2],['clase','Clase',2],['cumple','Un cumpleaños',4],['familia','Comida familiar',3],['cine','Cine o merienda',3],['especial','Celebración especial',5],['deporte','Hacer deporte',1],['casa','Estar en casa',1]];
const EPOCAS=[['primavera','Primavera'],['verano','Verano'],['otono','Otoño'],['invierno','Invierno']];
const TEMPS=[['calor','Hace calor',1],['templado','Se está bien',3],['fresco','Hace fresco',6],['frio','Hace mucho frío',9]];
const ARREGLO=['Muy cómoda','Informal','Mona, sin pasarme','Arreglada','De fiesta'];
