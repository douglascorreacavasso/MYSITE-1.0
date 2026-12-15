'use strict';
const EscadasAbismo = (function stairsFactory(){
 const length=8,rise=3,steps=12,half=1.3,duration=780,near=.22;
 function mesh(dir){
  const sign=dir==='up'?1:-1,faces=[],add=(kind,points)=>faces.push({kind,points});
  const point=(x,y,z)=>[x,y,z];
  for(let i=0;i<steps;i++){
   const a=length*i/steps,b=length*(i+1)/steps,y=sign*rise*i/steps,next=sign*rise*(i+1)/steps;
   add('tread',[point(-half,y,a),point(half,y,a),point(half,y,b),point(-half,y,b)]);
   add('riser',[point(-half,y,b),point(half,y,b),point(half,next,b),point(-half,next,b)]);
   for(const x of [-half,half])add('wall',[point(x,y,a),point(x,next,b),point(x,next+2.6,b),point(x,y+2.6,a)]);
   add('ceiling',[point(-half,y+2.6,a),point(half,y+2.6,a),point(half,next+2.6,b),point(-half,next+2.6,b)]);
  }
  const y=sign*rise;add('landing',[point(-half,y,length),point(half,y,length),point(half,y,length+1.8),point(-half,y,length+1.8)]);
  for(const x of [-half,half])add('wall',[point(x,y,length),point(x,y,length+1.8),point(x,y+2.6,length+1.8),point(x,y+2.6,length)]);
  add('ceiling',[point(-half,y+2.6,length),point(half,y+2.6,length),point(half,y+2.6,length+1.8),point(-half,y+2.6,length+1.8)]);
  add('exit',[point(-half,y,length+1.8),point(half,y,length+1.8),point(half,y+2.6,length+1.8),point(-half,y+2.6,length+1.8)]);
  return faces;
 }
 function clip(poly){
  const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],inside=a[2]>=near,next=b[2]>=near;if(inside)out.push(a);if(inside!==next){const t=(near-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}}return out;
 }
 function frame(dir,elapsed,w,h,geometry=mesh(dir)){
  const t=Math.max(0,Math.min(1,elapsed/duration)),e=t*t*(3-2*t),z=-.65+e*(length+1),y=(dir==='up'?1:-1)*rise*Math.max(0,Math.min(1,z/length))+1.42;
  const faces=[];
  for(const f of geometry){const p=clip(f.points.map(([x,py,pz])=>[x,py-y,pz-z]));if(p.length<3)continue;const depth=p.reduce((s,v)=>s+v[2],0)/p.length,scale=h*.8;faces.push({kind:f.kind,depth,points:p.map(([x,py,d])=>[w/2+x*scale/d,h/2-py*scale/d])})}
  faces.sort((a,b)=>b.depth-a.depth);return {t,done:t===1,faces};
 }
 return {mesh,clip,frame,duration,steps,length,rise};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=EscadasAbismo;
