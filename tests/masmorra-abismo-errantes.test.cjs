const E=require('../js/masmorra-procedural.js'),A=require('../js/masmorra-arquitetura.js'),X=require('../js/masmorra-perspectiva.js'),B=require('../js/masmorra-abismo.js')(E,A),I=require('../js/masmorra-abismo-habitantes.js'),W=require('../js/masmorra-abismo-errantes.js')(I),C=require('../js/atlas-abismo-conquistas.js');
const verify=function verify(W,C,B,I,X,n=250){
 const ok=(v,m)=>{if(!v)throw Error(m)};let floors=0,turns=0,restores=0,contacts=0;
 for(let i=0;i<n;i++){
  const ms=B.maps('wander-'+i),env=ms.map(I.build),world=ms.map((m,f)=>W.build(m,env[f],f));let state=B.initial('wander-'+i,ms),wander=world.map(W.initial),history=C.clean(null);
  for(let f=0;f<3;f++){
   const m=ms[f],w=world[f];ok(w.allowed.has(w.start),'spawn');
   const reserved=new Set([m.start,m.exit,...m.runes,env[f].guardian.p,...env[f].torches.map(t=>t.p)]);
   for(const p of w.allowed)ok(m.grid[p]===0&&!reserved.has(p),'allowed');
   let guard=0;while(!B.stairs(ms,state).down&&guard++<m.grid.length*10){const d=X.hint(m,state.floors[f]);ok(d,'hint');state=B.move(ms,state,...d);const prev=wander[f],next=W.tick(w,prev,state.floors[f].pos,m);ok(w.allowed.has(next.pos)&&(next.pos===prev.pos||w.neighbors(prev.pos).includes(next.pos))&&next.turn===prev.turn+1,'legal step');ok(!prev.met||next.met,'sticky encounter');if(next.met&&!prev.met)contacts++;wander[f]=next;turns++}
   ok(B.stairs(ms,state).down,'reachable');ok(JSON.stringify(W.restore(wander[f],w,state.floors[f].steps))===JSON.stringify(wander[f]),'restore');restores++;
   state=B.travel(ms,state,'down');history=C.update(history,state,[false,false,false],wander);floors++;
  }
  ok(state.won&&history.earned.includes('runes')&&!history.earned.includes('complete'),'win');
  const full=C.update(history,state,[true,true,true],wander.map(w=>({...w,met:true})));ok(full.earned.length===6,'all');
  ok(C.update(full,B.initial('new'),[false,false,false],[]).earned.length===6,'permanent');
 }
 ok(C.clean({version:1,earned:['runes','runes','fake']}).earned.join(',')==='runes','sanitization');
 return {floors,turns,restores,contacts};
};
console.log(verify(W,C,B,I,X));
