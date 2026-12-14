'use strict';
const Arquitetura = (function architectureFactory(){
 const styles=[{name:'Cripta de âmbar',color:[151,108,73],floor:'#785d48'},{name:'Santuário lunar',color:[110,112,158],floor:'#5e6184'},{name:'Câmara de obsidiana',color:[101,82,112],floor:'#534359'},{name:'Claustro de jade',color:[88,135,115],floor:'#4d7566'}];
 function generate(seed,level,classic,layout='classic'){
  const m=classic(seed,level);if(layout!=='chambers')return m;
  const {w,h}=m,grid=m.grid.slice(),rooms=[],reserved=new Set([m.start,m.exit,...m.runes]);
  // Do not alter the exit or its adjacent walls; it stays a terminal cell.
  for(const d of [-1,1,-w,w])reserved.add(m.exit+d);
  let s=2166136261;for(const c of m.seed+'|'+m.level+'|chambers1')s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;
  const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)};
  const pool=[];
  for(let y=3;y<h-3;y+=2)for(let x=3;x<w-3;x+=2)pool.push({x,y});
  const count=Math.min(4,2+Math.floor(m.level/3));
  while(pool.length&&rooms.length<count){
   const {x,y}=pool.splice(rand(pool.length),1)[0],rw=3,rh=3,cells=[];
   for(let b=y-1;b<=y+1;b++)for(let a=x-1;a<=x+1;a++)cells.push(b*w+a);
   if(cells.some(p=>reserved.has(p))||rooms.some(r=>Math.abs(x-r.x)<4&&Math.abs(y-r.y)<4)||!cells.some(p=>grid[p]===0)||!cells.some(p=>grid[p]===1))continue;
   const style=rand(styles.length);
   for(const p of cells)grid[p]=0;
   rooms.push({x,y,w:rw,h:rh,style,cells});
  }
  return {...m,grid,rooms,layout:'chambers'};
 }
 function roomAt(map,pos){return (map.rooms||[]).find(r=>r.cells.includes(pos))||null}
 function wallColor(map,x,y){const r=(map.rooms||[]).find(r=>Math.abs(x-r.x)<=2&&Math.abs(y-r.y)<=2);return r?styles[r.style].color:[119,91,130]}
 return {generate,roomAt,wallColor,styles};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Arquitetura;
