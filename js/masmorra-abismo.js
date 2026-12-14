'use strict';
const AbismoFactory = function abyssFactory(E,A){
 const key='mysite-abismo-v1',names=['Cripta de entrada','Galeria das sombras','Câmara do abismo'];
 const normalize=s=>String(s??'').trim().slice(0,48).trim()||'abismo';
 function maps(seed){return [1,3,5].map((l,i)=>A.generate(normalize(seed)+'|abismo1|'+i,l,E.generate,'chambers'))}
 function initial(seed,ms=maps(seed)){return {version:1,seed:normalize(seed),floor:0,deepest:0,won:false,floors:ms.map(E.initial)}}
 function restore(raw,ms){
  if(!raw||raw.version!==1||typeof raw.seed!=='string'||normalize(raw.seed)!==raw.seed||!Number.isInteger(raw.floor)||!Number.isInteger(raw.deepest)||raw.floor<0||raw.floor>raw.deepest||raw.deepest>2||typeof raw.won!=='boolean'||!Array.isArray(raw.floors)||raw.floors.length!==3)return null;
  const f=[];
  for(let i=0;i<3;i++){const m=ms[i],s=raw.floors[i];if(!s||!Number.isInteger(s.pos)||m.grid[s.pos]!==0||s.won!==false||!Number.isSafeInteger(s.steps)||s.steps<0||!Array.isArray(s.found)||new Set(s.found).size!==s.found.length||!s.found.every(p=>m.runes.includes(p))||(m.runes.includes(s.pos)&&!s.found.includes(s.pos))||(s.pos===m.exit&&s.found.length!==3)||(i<raw.deepest&&s.found.length!==3)||(i>raw.deepest&&(s.pos!==m.start||s.steps!==0||s.found.length!==0))||(i<raw.floor&&s.pos!==m.exit)||(i>raw.floor&&s.pos!==m.start))return null;
   f.push({pos:s.pos,found:s.found.slice(),steps:s.steps,won:false});
  }
  if(raw.won&&(raw.floor!==2||f[2].pos!==ms[2].exit||f.some(s=>s.found.length!==3)))return null;
  return {version:1,seed:raw.seed,floor:raw.floor,deepest:raw.deepest,won:raw.won,floors:f};
 }
 function move(ms,s,dx,dy){if(s.won)return s;const old=s.floors[s.floor],next=E.move(ms[s.floor],old,dx,dy);if(next===old)return s;const floors=s.floors.slice();floors[s.floor]={...next,won:false};return {...s,floors}}
 function stairs(ms,s){const m=ms[s.floor],p=s.floors[s.floor];return {up:!s.won&&s.floor>0&&p.pos===m.start,down:!s.won&&p.pos===m.exit&&p.found.length===3}}
 function travel(ms,s,dir){const a=stairs(ms,s);if(dir==='up'&&a.up)return {...s,floor:s.floor-1};if(dir==='down'&&a.down){if(s.floor===2)return {...s,won:true};return {...s,floor:s.floor+1,deepest:Math.max(s.deepest,s.floor+1)}}return s}
 function summary(s){return {runes:s.floors.reduce((n,f)=>n+f.found.length,0),steps:s.floors.reduce((n,f)=>Math.min(Number.MAX_SAFE_INTEGER,n+f.steps),0)}}
 return {key,names,normalize,maps,initial,restore,move,stairs,travel,summary};
};
if(typeof module!=='undefined'&&module.exports)module.exports=AbismoFactory;
