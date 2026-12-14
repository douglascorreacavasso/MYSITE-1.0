const S=require('../js/atlas-santuario.js');
const verify=function verify(S){
 const ok=(x,m)=>{if(!x)throw Error(m)};let combinations=0,attempts=0,solved=0;
 for(let mask=0;mask<32;mask++){
  const routes=S.ids.map((id,i)=>({id,done:!!(mask&(1<<i))})),g=S.access([...routes,{id:'fake',done:true},routes[0]]);
  ok(g.count===routes.filter(r=>r.done).length,'unique');ok(g.open===(g.count>=3),'gate');combinations++;
  for(const a of S.symbols)for(const b of S.symbols)for(const c of S.symbols){
   let state=S.restore(null);for(const x of [a,b,c])state=S.choose(state,x.id,g.open).state;
   const expected=g.open&&[a.id,b.id,c.id].join(',')==='moon,key,sun';ok(state.solved===expected,'solution');attempts++;solved+=Number(state.solved);
  }
 }
 ok(S.restore({version:1,solved:'true'}).solved===false,'invalid');ok(S.restore({version:1,solved:true}).solved,'saved');
 ok(!S.access([{id:'archive',done:'true'}]).open,'invalid route');return {combinations,attempts,solved};
};
console.log(verify(S));
