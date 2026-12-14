'use strict';
const Visuais = (function visualsFactory(){
 // Pure, deterministic visual parameters; no animation-driven game state.
 function frame(elapsed,duration=360){const t=Math.max(0,Math.min(1,elapsed/duration));return {progress:t,ease:t*t*(3-2*t),done:t===1}}
 function flicker(time){return .94+.035*Math.sin(time*.009)+.025*Math.sin(time*.023)}
 function column(map,x,y,dx,dy,door,ray,progress){
  const front=ray(map,x,y,dx,dy);
  if(!door||front.x+front.y*map.w!==door.p||progress>=1)return {front,back:null,cover:1};
  const grid=map.grid.slice();grid[door.p]=0;
  return {front,back:ray({...map,grid},x,y,dx,dy),cover:1-progress};
 }
 function sprite(ctx,o,x,y,size,time=0){
  const s=size,kind=o.kind;
  ctx.save();ctx.translate(x,y);
  if(kind==='ghost'){
   const bob=Math.sin(time*.004)*s*.07;ctx.translate(0,bob);
   ctx.fillStyle='rgba(125,229,212,.24)';ctx.beginPath();ctx.ellipse(0,s*.36,s*.34,s*.12,0,0,Math.PI*2);ctx.fill();
   const g=ctx.createLinearGradient(0,-s*.5,0,s*.5);g.addColorStop(0,'#d5fff5');g.addColorStop(1,'rgba(89,190,192,.12)');ctx.fillStyle=g;
   ctx.beginPath();ctx.moveTo(-s*.36,s*.38);ctx.quadraticCurveTo(-s*.48,-s*.49,0,-s*.5);ctx.quadraticCurveTo(s*.48,-s*.49,s*.36,s*.38);ctx.lineTo(s*.17,s*.23);ctx.lineTo(0,s*.42);ctx.lineTo(-s*.17,s*.23);ctx.closePath();ctx.fill();
   ctx.fillStyle='#143a42';for(const a of [-.13,.13]){ctx.beginPath();ctx.ellipse(a*s,-s*.15,s*.055,s*.085,0,0,Math.PI*2);ctx.fill()}
  }else if(kind==='torch'){
   ctx.fillStyle='#a47a51';ctx.fillRect(-s*.055,-s*.05,s*.11,s*.48);const k=flicker(time);
   ctx.fillStyle='#d3692b';ctx.beginPath();ctx.ellipse(0,-s*.18,s*.17*k,s*.30*k,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ffe3a0';ctx.beginPath();ctx.ellipse(0,-s*.14,s*.075*k,s*.20*k,0,0,Math.PI*2);ctx.fill();
  }else if(kind==='portal'){
   ctx.strokeStyle='#e1aaff';ctx.lineWidth=Math.max(1,s*.045);ctx.beginPath();ctx.ellipse(0,0,s*.36,s*.47,0,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#8d64c4';ctx.beginPath();ctx.ellipse(0,0,s*.29,s*.39,0,0,Math.PI*2);ctx.stroke();
   ctx.font='bold '+Math.max(4,Math.floor(s*.5))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=o.color;ctx.fillText(o.glyph,0,0);
  }else{ctx.font='bold '+Math.max(4,Math.floor(s))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=o.color;ctx.fillText(o.glyph,0,0)}
  ctx.restore();
 }
 function floorLines(w,h,eco=false){
 const lines=[],far=eco?6:10;
 const proj=(side,d)=>[w*(.5+side/(1.32*d)),h*(.5+.5/d)];
 for(let d=1.5;d<=far;d+=1)lines.push({a:proj(-.66*d,d),b:proj(.66*d,d),depth:d});
 for(let s=-Math.floor(far*.66)+.5;s<far*.66;s+=1){
  const near=Math.max(1,Math.abs(s)/.66);
  if(near<far)lines.push({a:proj(s,near),b:proj(s,far),depth:near});
 }
 return lines;
}
 function dust(seed,time,w,h,zbuf,count=24){
 let hash=2166136261;for(const c of String(seed))hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 const rnd=()=>((hash=(Math.imul(hash,1664525)+1013904223)>>>0)/4294967296);
 const dots=[];
 for(let i=0;i<Math.min(24,Math.max(0,count));i++){
  const a=rnd(),b=rnd(),d=.8+rnd()*5,c=rnd(),x=w*(.05+.9*((a+time*.000012*(.5+c))%1)),y=h*(.2+.6*((b+1-time*.000009*(.5+c)%1)%1)),column=Math.min(w-1,Math.floor(x));
  if(d<zbuf[column])dots.push({x,y,depth:d,size:Math.max(.5,Math.min(1.5,1.3/d)),alpha:.1+.25*c});
 }
 return dots;
}
 return {frame,flicker,column,sprite,floorLines,dust};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Visuais;
