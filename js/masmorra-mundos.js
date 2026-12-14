'use strict';
const Mundos = (function worldFactory(){
 const axes=[[0,-1],[1,0],[0,1],[-1,0]];
 const destinations=[{href:'biblioteca.html',name:'Biblioteca',glyph:'▤'},{href:'grimorio.html',name:'Grimório',glyph:'☽'},{href:'jardim.html',name:'Jardim noturno',glyph:'✿'},{href:'alquimia.html',name:'Alquimia',glyph:'♆'},{href:'automatos.html',name:'Autômatos',glyph:'⚙'},{href:'bestiario.html',name:'Bestiário',glyph:'◇'},{href:'herbario.html',name:'Herbário',glyph:'❋'},{href:'catacumbas.html',name:'Catacumbas clássicas',glyph:'◈'}];
 function neighbors(map,p){const x=p%map.w,y=Math.floor(p/map.w);return axes.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>0&&a<map.w-1&&b>0&&b<map.h-1&&map.grid[b*map.w+a]===0).map(([a,b])=>b*map.w+a)}
 function build(map,items){
  let hash=2166136261;for(const c of map.seed+'|'+map.level+'|world1')hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
  const random=n=>{hash=(Math.imul(hash,1664525)+1013904223)>>>0;return Math.floor(hash/4294967296*n)};
  const blocked=new Set([map.start,map.exit,...map.runes,...items.map(o=>o.p)]);
  const pool=map.grid.map((v,p)=>v===0&&!blocked.has(p)?p:-1).filter(p=>p>=0);
  const portals=[],choices=destinations.slice();
  for(let i=0;i<2;i++){const p=pool.splice(random(pool.length),1)[0],dest=choices.splice(random(choices.length),1)[0];blocked.add(p);portals.push({p,...dest})}
  const patrols=pool.filter(p=>neighbors(map,p).some(q=>!blocked.has(q))),spawn=patrols[random(patrols.length)]??pool[0];
  return {portals,spawn,blocked:[...blocked]};
 }
 const initial=world=>({pos:world.spawn,prev:-1,turn:0,contacts:0});
 function restore(map,world,raw){
  const valid=p=>Number.isInteger(p)&&map.grid[p]===0&&!world.blocked.includes(p);
  if(!raw||!valid(raw.pos)||!Number.isSafeInteger(raw.turn)||raw.turn<0||raw.turn>=Number.MAX_SAFE_INTEGER)return initial(world);
  return {pos:raw.pos,prev:valid(raw.prev)&&neighbors(map,raw.pos).includes(raw.prev)?raw.prev:-1,turn:raw.turn,contacts:Number.isSafeInteger(raw.contacts)?Math.max(0,Math.min(raw.contacts,raw.turn)):0};
 }
 function tick(map,world,s,player){
  const opts=neighbors(map,s.pos).filter(p=>!world.blocked.includes(p));
  let next=s.pos;
  // Follow a reachable player within four corridor steps, otherwise patrol.
  const queue=[s.pos],first=new Map([[s.pos,{p:s.pos,d:0}]]);
  for(let i=0;i<queue.length;i++){const p=queue[i],f=first.get(p);if(f.d>=4)continue;for(const q of neighbors(map,p)){if(first.has(q)||world.blocked.includes(q))continue;first.set(q,{p:f.d?f.p:q,d:f.d+1});queue.push(q)}}
  const target=first.get(player);
  if(target&&target.d>0)next=target.p;
  else if(opts.length){const pool=opts.filter(p=>p!==s.prev);const choices=pool.length?pool:opts;next=choices[(s.turn+map.level)%choices.length]}
  const contact=player===next||player===s.pos;
  return {state:{pos:next,prev:next===s.pos?s.prev:s.pos,turn:s.turn+1,contacts:s.contacts+(contact?1:0)},contact};
 }
 return {build,initial,restore,tick,neighbors,destinations};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Mundos;
