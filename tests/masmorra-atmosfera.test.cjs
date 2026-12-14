const V=require('../js/masmorra-visuais.js');
const verify=function verify(V){
 const ok=(x,m)=>{if(!x)throw Error(m)};let scenes=0,lines=0,dots=0;
 for(let i=0;i<1600;i++){
  const eco=i%2===0,w=eco?240:480,h=eco?150:300;
  const l=V.floorLines(w,h,eco);ok(l.length<32&&l.length>0,'budget');
  for(const q of l){for(const [x,y] of [q.a,q.b])ok(x>=-1e-9&&x<=w+1e-9&&y>=h/2&&y<=h,'projected floor');lines++}
  const depth=Array.from({length:w},(_,j)=>.4+(j+i)%10*.6);
  const d=V.dust('scene-'+i,i*173,w,h,depth);
  ok(JSON.stringify(d)===JSON.stringify(V.dust('scene-'+i,i*173,w,h,depth)),'deterministic');
  ok(V.dust('scene-'+i,i*173,w,h,new Array(w).fill(.1)).length===0,'wall occlusion');
  for(const q of d){ok(q.x>=0&&q.x<w&&q.y>=0&&q.y<h&&q.depth<depth[Math.floor(q.x)]&&q.alpha>=.1&&q.alpha<=.35,'particle');dots++}
  scenes++;
 }
 return {scenes,lines,dots};
};
console.log(verify(V));
