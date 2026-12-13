const engine=require('../js/masmorra-procedural.js');
const verify=function verify(engine,count=1000){
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const {generate,move,initial}=engine;
  for(let i=0;i<count;i++){
    const m=generate("teste-"+i,i%8+1);
    assert(JSON.stringify(m)===JSON.stringify(generate("teste-"+i,i%8+1)),"determinismo");
    assert(new Set([m.start,m.exit,...m.runes]).size===5,"itens distintos");
    assert(m.grid.every((v,p)=>p%m.w===0||p%m.w===m.w-1||p<m.w||p>=m.w*(m.h-1)?v===1:true),"bordas");
    const path=(a,b,avoid=-1)=>{const q=[a],prev=new Map([[a,-1]]);for(let j=0;j<q.length;j++){const p=q[j];if(p===b)break;for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const n=p+dx+dy*m.w;if(n!==avoid&&m.grid[n]===0&&!prev.has(n)){prev.set(n,p);q.push(n)}}}if(!prev.has(b))return null;const r=[];for(let p=b;p!==a;p=prev.get(p))r.push(p);return r.reverse()};
    let state=initial(m);assert(move(m,state,-1,0)===state,"parede");
    const locked=path(m.start,m.exit);assert(locked,"saida conectada");
    const before=locked.length>1?locked[locked.length-2]:m.start;
    assert(move(m,{pos:before,found:[],steps:0,won:false},m.exit%m.w-before%m.w,Math.floor(m.exit/m.w)-Math.floor(before/m.w)).pos===before,"saida bloqueada");
    for(const target of [...m.runes,m.exit]){const route=path(state.pos,target,target===m.exit?-1:m.exit);assert(route,"rota");for(const p of route){const old=state.pos;state=move(m,state,p%m.w-old%m.w,Math.floor(p/m.w)-Math.floor(old/m.w));assert(state.pos===p,"movimento")}}
    assert(state.won&&state.found.length===3,"vitoria");
    assert(move(m,state,1,0)===state,"fim");
  }
  return count;
};
console.log('APROVADO: '+verify(engine)+' sementes, oito niveis, rotas e vitoria');
