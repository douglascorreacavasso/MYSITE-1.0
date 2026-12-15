const E=require('../js/masmorra-procedural.js'),A=require('../js/masmorra-arquitetura.js'),X=require('../js/masmorra-perspectiva.js'),B=require('../js/masmorra-abismo.js')(E,A),I=require('../js/masmorra-abismo-habitantes.js');
const verify=function verify(I,B,X,n=300){
 const ok=(v,m)=>{if(!v)throw Error(m)};let floors=0,torches=0,lightCells=0,answers=0,rays=0;
 for(let i=0;i<n;i++){
  const ms=B.maps('inhabitants-'+i),w=ms.map(I.build);
  let state=B.initial('inhabitants-'+i,ms),solved=I.restore(null,0);
  for(let f=0;f<3;f++){
   const m=ms[f],o=w[f],g=o.guardian,dist=I.distances(m,m.start,Infinity,m.exit),reserved=new Set([m.start,m.exit,...m.runes]);
   ok(g.p!==undefined&&dist[g.p]>=0&&!reserved.has(g.p),'guardian reachable');
   ok(JSON.stringify(I.build(m,f))===JSON.stringify(o),'determinism');
   ok(o.torches.length===4+f&&new Set(o.torches.map(t=>t.p)).size===o.torches.length,'torches');
   for(const t of o.torches){ok(t.p!==g.p&&!reserved.has(t.p)&&dist[t.p]>=0&&o.light[t.p]===1,'torch cell');torches++}
   for(let k=0;k<m.grid.length;k++){ok(o.light[k]>=0&&o.light[k]<=1&&(m.grid[k]===0||o.light[k]===0),'light bounds');if(o.light[k]>0){ok(o.torches.some(t=>{const a=I.distances(m,t.p,5,m.exit);return a[k]>=0}),'no light through walls');lightCells++}}
   for(const [dx,dy] of X.axes){const camera=[g.p%m.w+.5,Math.floor(g.p/m.w)+.5],r=X.ray(m,...camera,dx,dy),l=I.wallLight(m,o,r,camera);ok(Number.isFinite(l)&&l>=.15&&l<=1,'shade');rays++}
   state={...state,floor:f,deepest:f};ok(I.answer(w,state,solved,g.correct).solved===solved,'remote answer');
   state.floors[f]={...state.floors[f],pos:g.p};for(let j=0;j<3;j++){const a=I.answer(w,state,solved,j);ok(a.solved[f]===(j===g.correct),'answer');answers++}
   solved=I.answer(w,state,solved,g.correct).solved;ok(I.answer(w,state,solved,g.correct).solved===solved,'no duplicate');floors++;
  }
  ok(solved.every(Boolean)&&I.restore(solved,2).every(Boolean)&&I.restore(solved,0).join(',')==='true,false,false','restore');
 }
 return {floors,torches,lightCells,answers,rays};
};
console.log(verify(I,B,X));
