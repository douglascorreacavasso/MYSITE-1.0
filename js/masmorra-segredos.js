'use strict';
const Segredos = (function secretsFactory(){
 const axes=[[0,-1],[1,0],[0,1],[-1,0]];
 function build(map){
  const {w,h,grid}=map,forbidden=new Set([map.exit-1,map.exit+1,map.exit-w,map.exit+w,map.start-1,map.start+1,map.start-w,map.start+w]);
  let hash=2166136261;for(const c of map.seed+'|'+map.level+'|'+(map.layout||'classic')+'|secrets1')hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
  const rand=n=>{hash=(Math.imul(hash,1664525)+1013904223)>>>0;return Math.floor(hash/4294967296*n)};
  const pool=[];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const p=y*w+x;if(grid[p]!==1||forbidden.has(p))continue;
   const horizontal=grid[p-1]===0&&grid[p+1]===0&&grid[p-w]===1&&grid[p+w]===1;
   const vertical=grid[p-w]===0&&grid[p+w]===0&&grid[p-1]===1&&grid[p+1]===1;
   if(horizontal||vertical)pool.push({p,axis:horizontal?'horizontal':'vertical',requires:1});
  }
  const doors=[];
  while(pool.length&&doors.length<Math.min(4,2+Math.floor(map.level/3))){
   const d=pool.splice(rand(pool.length),1)[0];
   if(doors.some(o=>Math.abs(o.p%w-d.p%w)+Math.abs(Math.floor(o.p/w)-Math.floor(d.p/w))<3))continue;
   doors.push(d);
  }
  return doors;
 }
 function restore(raw,doors){return Array.isArray(raw)?[...new Set(raw.filter(p=>doors.some(d=>d.p===p)))]:[]}
 function apply(map,doors,raw){const opened=restore(raw,doors),grid=map.grid.slice();for(const p of opened)grid[p]=0;return {...map,grid}}
 function nearby(map,doors,opened,pos,heading=null){
  const x=pos%map.w,y=Math.floor(pos/map.w);
  return doors.filter(d=>!opened.includes(d.p)&&axes.some(([dx,dy],i)=>(heading===null||i===heading)&&x+dx===d.p%map.w&&y+dy===Math.floor(d.p/map.w)));
 }
 function open(map,doors,opened,player,p,heading=null){
  if(player.won)return {opened,message:'Expedição concluída.'};
  const door=nearby(map,doors,opened,player.pos,heading).find(d=>d.p===p);
  if(!door)return {opened,message:'Nenhuma porta ao alcance.'};
  if(player.found.length<door.requires)return {opened,message:'A fechadura exige uma runa dourada.'};
  return {opened:[...opened,p],message:'Passagem secreta aberta!'};
 }
 return {build,restore,apply,nearby,open};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Segredos;
