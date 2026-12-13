const E=require('../js/masmorra-procedural.js'),X=require('../js/masmorra-perspectiva.js');
const test=function test(E,X,count=1000){
 let rays=0,steps=0;
 const ok=(v,m)=>{if(!v)throw Error(m)};
 for(let i=0;i<count;i++){
  const m=E.generate("atlas-3d-"+i,i%8+1);let s=E.initial(m);
  for(let heading=0;heading<4;heading++){
   const [dx,dy]=X.axes[heading],rx=-dy,ry=dx;
   for(let c=0;c<41;c++){const k=(c-20)/20*.66,r=X.ray(m,s.pos%m.w+.5,Math.floor(s.pos/m.w)+.5,dx+rx*k,dy+ry*k);ok(Number.isFinite(r.depth)&&r.depth>=.5&&m.grid[r.y*m.w+r.x]===1,"raio deve atingir parede");rays++}
  }
  const initialSave={version:1,seed:m.seed,level:m.level,state:s,heading:2,mode:'3d'};
  const restored=X.restore(JSON.parse(JSON.stringify(initialSave)),E.generate);
  ok(restored&&JSON.stringify(restored.map)===JSON.stringify(m)&&restored.heading===2&&restored.mode==='3d',"restaurar");
  ok(X.restore({...initialSave,state:{...s,pos:0}},E.generate)===null,"parede invalida");
  ok(X.restore({...initialSave,state:{...s,found:[m.runes[0],m.runes[0]]}},E.generate)===null,"runas duplicadas");
  while(!s.won&&s.steps<m.grid.length*8){
   const d=X.hint(m,s);ok(d,"dica");const n=E.move(m,s,...d);ok(n!==s,"dica bloqueada");s=n;steps++;
   if(!s.won)ok(X.restore({...initialSave,state:s},E.generate)!==null,"progresso valido");
  }
  ok(s.won&&s.found.length===3,"vitoria por dicas");
  ok(X.hint(m,s)===null,"fim");
 }
 return {count,rays,steps};
};
console.log(test(E,X));
