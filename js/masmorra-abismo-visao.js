'use strict';
const AbismoVisaoFactory = function viewFactory(X){
 const names=['Norte','Leste','Sul','Oeste'];
 function restore(raw,mobile=false){return {mode:raw?.mode==='3d'?'3d':'map',quality:raw?.quality==='normal'||raw?.quality==='eco'?raw.quality:mobile?'eco':'normal',headings:Array.from({length:3},(_,i)=>Number.isInteger(raw?.headings?.[i])&&raw.headings[i]>=0&&raw.headings[i]<4?raw.headings[i]:0)}}
 function facing(m,p){const x=p%m.w,y=Math.floor(p/m.w);const h=X.axes.findIndex(([dx,dy])=>x+dx>=0&&x+dx<m.w&&y+dy>=0&&y+dy<m.h&&m.grid[(y+dy)*m.w+x+dx]===0);return h<0?0:h}
 function command(mode,h,dir){const idx=['up','right','down','left'].indexOf(dir);if(idx<0)return null;if(mode!=='3d')return {heading:idx,delta:X.axes[idx]};if(idx%2)return {heading:(h+(idx===1?1:3))%4,delta:null};return {heading:h,delta:X.axes[(h+idx)%4]}}
 function relative(h,d){const n=X.axes.findIndex(a=>a[0]===d[0]&&a[1]===d[1]);return ['avance','gire à direita e avance','recue','gire à esquerda e avance'][(n-h+4)%4]}
 function scene(m,s,h,w,H,floor,extra=[]){const x=s.pos%m.w+.5,y=Math.floor(s.pos/m.w)+.5,[dx,dy]=X.axes[h],rx=-dy,ry=dx,columns=[];
  for(let c=0;c<w;c++){const k=(2*(c+.5)/w-1)*.66,r=X.ray(m,x,y,dx+rx*k,dy+ry*k),height=Math.min(H*3,H/r.depth),hit=r.side===0?y+(dy+ry*k)*r.depth:x+(dx+rx*k)*r.depth;columns.push({...r,height,top:(H-height)/2,u:hit-Math.floor(hit)})}
  const objects=[...extra,...m.runes.filter(p=>!s.found.includes(p)).map(p=>({p,kind:'rune'})),{p:m.exit,kind:s.found.length===3?(floor===2?'end':'down'):'locked'},...(floor>0?[{p:m.start,kind:'up'}]:[])];
  const sprites=objects.map(o=>{const a=o.p%m.w+.5-x,b=Math.floor(o.p/m.w)+.5-y,depth=a*dx+b*dy,side=a*rx+b*ry;return {...o,depth,side}}).filter(o=>o.depth>.1).map(o=>({...o,x:w*(.5+o.side/o.depth/1.32),size:Math.min(H*.8,H*.72/o.depth)})).filter(o=>o.x+o.size/2>0&&o.x-o.size/2<w).sort((a,b)=>b.depth-a.depth);
  return {columns,sprites};
 }
 return {restore,facing,command,relative,scene,names};
};
if(typeof module!=='undefined'&&module.exports)module.exports=AbismoVisaoFactory;
