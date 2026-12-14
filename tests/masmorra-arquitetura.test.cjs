const E=require('../js/masmorra-procedural.js'),X=require('../js/masmorra-perspectiva.js'),C=require('../js/masmorra-encontros.js'),W=require('../js/masmorra-mundos.js'),A=require('../js/masmorra-arquitetura.js');
const verify=function verify(E,X,C,W,A,count=2000){
 const ok=(v,m)=>{if(!v)throw Error(m)};let rooms=0,opened=0,moves=0,rays=0;
 for(let i=0;i<count;i++){
  const seed='camara-'+i,l=i%8+1,old=E.generate(seed,l),m=A.generate(seed,l,E.generate,'chambers');
  ok(JSON.stringify(old)===JSON.stringify(A.generate(seed,l,E.generate,'classic')),'compatibilidade');
  ok(JSON.stringify(m)===JSON.stringify(A.generate(seed,l,E.generate,'chambers')),'determinismo');
  ok(m.rooms.length>=1,'salas');rooms+=m.rooms.length;
  ok(m.start===old.start&&m.exit===old.exit&&JSON.stringify(m.runes)===JSON.stringify(old.runes),'objetivos');
  for(let p=0;p<m.grid.length;p++){ok(old.grid[p]!==0||m.grid[p]===0,'piso removido');if(old.grid[p]===1&&m.grid[p]===0)opened++;if(p%m.w===0||p%m.w===m.w-1||p<m.w||p>=m.w*(m.h-1))ok(m.grid[p]===1,'borda')}
  ok([-1,1,-m.w,m.w].every(d=>m.grid[m.exit+d]===old.grid[m.exit+d]),'saida terminal');
  for(const r of m.rooms){ok(r.cells.length===9&&r.cells.every(p=>m.grid[p]===0&&A.roomAt(m,p)===r),'geometria');for(const [dx,dy] of X.axes){const ray=X.ray(m,r.x+.5,r.y+.5,dx,dy);ok(ray.depth>=1.5&&m.grid[ray.y*m.w+ray.x]===1,'raio');rays++}}
  const items=C.build(m),world=W.build(m,items);let ghost=W.initial(world),p=E.initial(m);
  while(!p.won&&p.steps<m.grid.length*8){const d=X.hint(m,p);ok(d,'rota');const n=E.move(m,p,...d);ok(n!==p,'passo');p=n;ghost=W.tick(m,world,ghost,p.pos).state;ok(m.grid[ghost.pos]===0&&!world.blocked.includes(ghost.pos),'espectro');moves++}
  ok(p.won,'vitória');
  const save={version:1,seed,level:l,state:E.initial(m),heading:1,mode:'3d',layout:'chambers'};
  const restored=X.restore(save,(s,l)=>A.generate(s,l,E.generate,save.layout));ok(restored&&JSON.stringify(restored.map)===JSON.stringify(m),'restauração');
 }
 return {count,rooms,opened,moves,rays};
};
console.log(verify(E,X,C,W,A));
