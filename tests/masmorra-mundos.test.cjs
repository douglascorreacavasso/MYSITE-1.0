const E=require('../js/masmorra-procedural.js'),X=require('../js/masmorra-perspectiva.js'),C=require('../js/masmorra-encontros.js'),W=require('../js/masmorra-mundos.js');
const verify=function verify(E,X,C,W,count=2500){
 const ok=(x,m)=>{if(!x)throw Error(m)};let turns=0,contacts=0,portals=0;
 for(let i=0;i<count;i++){
  const m=E.generate('portal-'+i,i%8+1),items=C.build(m),world=W.build(m,items);let s=W.initial(world),p=E.initial(m);
  ok(JSON.stringify(world)===JSON.stringify(W.build(m,items)),'determinismo');
  ok(world.portals.length===2&&new Set(world.portals.map(o=>o.href)).size===2,'portais distintos');
  ok(world.portals.every(o=>m.grid[o.p]===0&&!items.some(a=>a.p===o.p)&&![m.start,m.exit,...m.runes].includes(o.p)),'posição portal');
  ok(m.grid[s.pos]===0&&!world.blocked.includes(s.pos),'spawn');portals+=2;
  while(!p.won&&p.steps<m.grid.length*8){const d=X.hint(m,p);ok(d,'rota');p=E.move(m,p,...d);const old=s,r=W.tick(m,world,s,p.pos);s=r.state;ok(s.pos===old.pos||W.neighbors(m,old.pos).includes(s.pos),'movimento espectro');ok(!world.blocked.includes(s.pos)&&m.grid[s.pos]===0,'colisão');ok(s.contacts===old.contacts+(r.contact?1:0),'contato');turns++;if(r.contact)contacts++}
  ok(p.won,'vitória');
  ok(JSON.stringify(W.restore(m,world,JSON.parse(JSON.stringify(s))))===JSON.stringify(s),'restauração');
  ok(W.restore(m,world,{pos:0,turn:1}).pos===world.spawn,'save inválido');
 }
 return {count,turns,contacts,portals};
};
console.log(verify(E,X,C,W));
