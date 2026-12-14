'use strict';
const Progresso = (function progressFactory(){
 const achievements=[
 {id:'first',name:'Primeiro retorno',description:'Conclua uma expedição.',check:s=>s.wins>=1},
 {id:'triple',name:'Viajante dos mundos',description:'Conclua três sementes distintas.',check:s=>s.seeds>=3},
 {id:'depth',name:'Senhor das profundezas',description:'Conclua uma expedição de nível 8.',check:s=>s.maxLevel>=8},
 {id:'secret',name:'Olhos entre as pedras',description:'Abra uma passagem secreta e conclua a expedição.',check:s=>s.secrets>=1},
 {id:'collector',name:'Colecionador arcano',description:'Conclua uma expedição com os três artefatos.',check:s=>s.fullBag},
 {id:'portal',name:'Entre mundos',description:'Atravesse um portal e conclua a expedição.',check:s=>s.portals>=1},
 {id:'chamber',name:'Arquiteto das sombras',description:'Conclua uma expedição no modo câmaras.',check:s=>s.chambers>=1}
 ];
 const integer=(x,max)=>Number.isSafeInteger(x)&&x>=0?Math.min(x,max):0;
 function clean(raw){
  if(!Array.isArray(raw))return [];
  return raw.filter(e=>e&&typeof e.seed==='string'&&e.seed.length>0&&e.seed.length<=64&&Number.isInteger(e.level)&&e.level>=1&&e.level<=8&&Number.isSafeInteger(e.steps)&&e.steps>0).slice(0,100).map(e=>({seed:e.seed,level:e.level,layout:e.layout==='chambers'?'chambers':'classic',steps:e.steps,secrets:integer(e.secrets,4),artifacts:integer(e.artifacts,3),portals:integer(e.portals,2),date:typeof e.date==='string'&&Number.isFinite(Date.parse(e.date))?e.date:''}));
 }
 function summarize(raw){
  const rows=clean(raw),s={wins:rows.length,seeds:new Set(rows.map(e=>e.seed)).size,maxLevel:0,steps:0,secrets:0,portals:0,fullBag:false,chambers:0};
  for(const e of rows){s.maxLevel=Math.max(s.maxLevel,e.level);s.steps=Math.min(Number.MAX_SAFE_INTEGER,s.steps+e.steps);s.secrets+=e.secrets;s.portals+=e.portals;s.fullBag||=e.artifacts===3;s.chambers+=e.layout==='chambers'?1:0}
  return {...s,achievements:achievements.map(({id,name,description,check})=>({id,name,description,earned:check(s)}))};
 }
 function restoreVisits(raw,world){return Array.isArray(raw)?[...new Set(raw.filter(h=>world.portals.some(p=>p.href===h)))]:[]}
 function visit(raw,world,pos){const visits=restoreVisits(raw,world),p=world.portals.find(o=>o.p===pos);return p&&!visits.includes(p.href)?[...visits,p.href]:visits}
 function objectives(state,bag,opened,doors,visits,world){return [
 {name:'Runas douradas',current:state.found.length,total:3},
 {name:'Artefatos da bolsa',current:bag.length,total:3},
 {name:'Passagens secretas',current:opened.length,total:doors.length},
 {name:'Portais atravessados',current:visits.length,total:world.portals.length},
 {name:'Alcançar a saída',current:state.won?1:0,total:1}
 ]}
 return {clean,summarize,restoreVisits,visit,objectives};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Progresso;
