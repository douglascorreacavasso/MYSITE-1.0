'use strict';
const Rotas = (function questsFactory(){
 const routes=[
 {id:'archive',name:'O livro sem nome',reward:'Guardião da memória',lore:'As inscrições não eram um fim: eram o começo de uma leitura.',tasks:[
 {label:'Reúna as quatro inscrições',href:'catacumbas.html',keys:[0,1,2,3].map(i=>'catacumbas:selo47-'+i),total:4},
 {label:'Leia o fragmento oculto do diário',href:'biblioteca.html',keys:['biblioteca:diario44-4'],total:1},
 {label:'Encontre e abra o livro sem nome',href:'biblioteca.html',keys:['biblioteca:arquivo47'],total:1}]},
 {id:'garden',name:'O jardim e suas páginas',reward:'Botânico lunar',lore:'O vidro guarda o jardim; o papel guarda sua memória.',tasks:[
 {label:'Abra a estufa',href:'jardim.html',keys:['jardim:estufa-aberta'],total:1},
 {label:'Descubra duas plantas distintas',href:'jardim.html',prefixes:['jardim:cultivar44-','jardim:flor-'],total:2},
 {label:'Abra o herbário',href:'herbario.html',keys:['herbario:livro-aberto'],total:1}]},
 {id:'matter',name:'Matéria e mecanismo',reward:'Artífice arcano',lore:'A matéria muda de forma, e a engrenagem responde ao toque.',tasks:[
 {label:'Descubra uma fórmula alquímica',href:'alquimia.html',prefixes:['alquimia:formula41-'],total:1},
 {label:'Desperte um pequeno autômato',href:'automatos.html',prefixes:['automatos:pequeno-'],total:1}]},
 {id:'time',name:'Entre símbolos e tempo',reward:'Leitor das eras',lore:'O tempo atravessa as páginas que o viajante ousa abrir.',tasks:[
 {label:'Abra o grimório',href:'grimorio.html',keys:['grimorio:livro-aberto'],total:1},
 {label:'Abra o bestiário',href:'bestiario.html',keys:['bestiario:livro-aberto'],total:1},
 {label:'Interaja com o relógio central',href:'relogio.html',keys:['relogio:centro'],total:1}]},
 {id:'depth',name:'Caminhos entre mundos',reward:'Peregrino das profundezas',lore:'A passagem que se abre entre dois mundos vale mais que um mapa.',tasks:[
 {label:'Conclua uma expedição procedural',href:'masmorra.html',stat:'wins',total:1},
 {label:'Conclua uma expedição após atravessar um portal',href:'masmorra.html',stat:'portals',total:1}]}
 ];
 function evaluate(raw,historySummary){
  const keys=new Set(raw&&typeof raw==='object'&&!Array.isArray(raw)?Object.keys(raw).filter(k=>k.length<=180&&raw[k]===true):[]);
  return routes.map(r=>{const tasks=r.tasks.map(t=>{
   let count=0;if(t.stat){const n=historySummary?.[t.stat];count=Number.isSafeInteger(n)&&n>=0?n:0}
   else for(const k of keys)if(t.keys?.includes(k)||t.prefixes?.some(p=>k.startsWith(p)&&k.length>p.length))count++;
   const current=Math.min(t.total,count);return {label:t.label,href:t.href,total:t.total,current,done:current===t.total};
  });return {id:r.id,name:r.name,reward:r.reward,lore:r.lore,tasks,done:tasks.every(t=>t.done),current:tasks.reduce((s,t)=>s+t.current,0),total:tasks.reduce((s,t)=>s+t.total,0)}});
 }
 return {routes,evaluate};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Rotas;
