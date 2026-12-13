'use strict';
const Perspectiva = (function extension(){
 const axes=[[0,-1],[1,0],[0,1],[-1,0]];
 function ray(map,x,y,dx,dy){
  let a=Math.floor(x),b=Math.floor(y);
  const sx=dx<0?-1:1,sy=dy<0?-1:1,tx=dx===0?Infinity:Math.abs(1/dx),ty=dy===0?Infinity:Math.abs(1/dy);
  let px=dx===0?Infinity:(dx<0?x-a:a+1-x)*tx,py=dy===0?Infinity:(dy<0?y-b:b+1-y)*ty;
  for(let i=0;i<map.w+map.h+2;i++){
   let depth,side;
   if(px<py){depth=px;px+=tx;a+=sx;side=0}else{depth=py;py+=ty;b+=sy;side=1}
   if(a<0||b<0||a>=map.w||b>=map.h||map.grid[b*map.w+a]===1)return {depth:Math.max(.001,depth),side,x:a,y:b};
  }
  return {depth:map.w+map.h,side:0,x:a,y:b};
 }
 function hint(map,state){
  if(state.won)return null;
  const targets=new Set(state.found.length===map.runes.length?[map.exit]:map.runes.filter(p=>!state.found.includes(p)));
  const queue=[state.pos],first=new Map([[state.pos,null]]);
  for(let i=0;i<queue.length;i++){
   const p=queue[i];if(targets.has(p)&&p!==state.pos)return first.get(p);
   for(const [dx,dy] of axes){const x=p%map.w+dx,y=Math.floor(p/map.w)+dy,q=y*map.w+x;if(x<0||y<0||x>=map.w||y>=map.h||map.grid[q]!==0||first.has(q)||(q===map.exit&&state.found.length<map.runes.length))continue;first.set(q,p===state.pos?[dx,dy]:first.get(p));queue.push(q)}
  }
  return null;
 }
 function restore(saved,generate){
  if(!saved||saved.version!==1||typeof saved.seed!=='string'||saved.seed.length>64||!Number.isInteger(saved.level)||saved.level<1||saved.level>8)return null;
  const map=generate(saved.seed,saved.level),s=saved.state;
  if(!s||!Number.isInteger(s.pos)||map.grid[s.pos]!==0||s.pos===map.exit||s.won!==false||!Number.isSafeInteger(s.steps)||s.steps<0||!Array.isArray(s.found)||s.found.length>3||new Set(s.found).size!==s.found.length||!s.found.every(p=>map.runes.includes(p))||(map.runes.includes(s.pos)&&!s.found.includes(s.pos)))return null;
  return {map,state:{pos:s.pos,steps:s.steps,found:s.found.slice(),won:false},heading:Number.isInteger(saved.heading)&&saved.heading>=0&&saved.heading<4?saved.heading:0,mode:saved.mode==='3d'?'3d':'map'};
 }
 return {axes,ray,hint,restore};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Perspectiva;
