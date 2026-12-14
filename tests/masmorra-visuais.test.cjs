const V=require('../js/masmorra-visuais.js'),E=require('../js/masmorra-procedural.js'),X=require('../js/masmorra-perspectiva.js'),S=require('../js/masmorra-segredos.js');
const verify=function verify(V,E,X,S,count=1000){
 let doors=0,frames=0,light=0;
 const ok=(v,m)=>{if(!v)throw Error(m)};
 for(let i=0;i<count;i++){
  const m=E.generate('animation-'+i,i%8+1),ds=S.build(m);
  for(const d of ds){const p=d.axis==='horizontal'?d.p-1:d.p-m.w,x=p%m.w+.5,y=Math.floor(p/m.w)+.5,dx=d.axis==='horizontal'?1:0,dy=dx?0:1;
   let previous=1;
   for(let j=0;j<=12;j++){const f=V.frame(j*30),r=V.column(m,x,y,dx,dy,d,X.ray,f.ease);ok(f.ease>=0&&f.ease<=1,'frame');ok(r.cover>=0&&r.cover<=previous||f.done,'cover');if(!f.done)ok(r.back&&r.back.depth>r.front.depth,'profundidade');previous=f.done?0:r.cover;frames++}
   ok(m.grid[d.p]===1,'não altera a geometria durante a animação');doors++;
  }
  for(let j=0;j<20;j++){const f=V.flicker(i*173+j*41);ok(f>=.88&&f<=1.001,'luz');light++}
 }
 return {count,doors,frames,light};
};
console.log(verify(V,E,X,S));
