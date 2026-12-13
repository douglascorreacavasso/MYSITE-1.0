const E=require('../js/masmorra-procedural.js'),X=require('../js/masmorra-perspectiva.js'),C=require('../js/masmorra-encontros.js');
const verify=function verify(E,X,C,count=2000){
 const ok=(v,m)=>{if(!v)throw Error(m)};
 let encounters=0,moves=0;
 for(let i=0;i<count;i++){
  const m=E.generate("nichos-"+i,i%8+1),items=C.build(m);let s=C.initial(),player=E.initial(m);
  ok(JSON.stringify(items)===JSON.stringify(C.build(m)),'determinismo');
  ok(new Set(items.map(o=>o.p)).size===items.length,'sobreposição');
  ok(items.every(o=>m.grid[o.p]===0&&![m.start,m.exit,...m.runes].includes(o.p)),'posições');
  ok(C.types.every(t=>items.some(o=>o.type===t)),'tipos');
  for(const o of items){
   s=C.reveal(m,s,o.p);ok(s.seen.includes(o.p),'exploração');
   if(o.type==='puzzle'){const wrong=(C.riddles[o.riddle].correct+1)%3;ok(C.act(items,s,o.p,wrong).state===s,'erro não consome enigma')}
   const n=C.act(items,s,o.p,o.type==='puzzle'?C.riddles[o.riddle].correct:null).state;ok(n.done.includes(o.p),'evento');
   ok(C.act(items,n,o.p).state===n,'sem duplicação');ok(n.light>=25&&n.light<=100,'limite de luz');s=n;encounters++;
  }
  ok(C.inventory(items,s).length===3,'inventário');
  ok(JSON.stringify(C.restore(JSON.parse(JSON.stringify(s)),m,items))===JSON.stringify(s),'restauração');
  const bad=C.restore({light:-100,done:[0,0,items[0].p,items[0].p],seen:[-1,m.grid.length,m.start],fog:true},m,items);ok(bad.light===25&&bad.done.length===1&&bad.seen.length===1&&bad.fog,'sanitização');
  while(!player.won&&player.steps<m.grid.length*8){const d=X.hint(m,player);ok(d,'rota');const n=E.move(m,player,...d);ok(n!==player,'movimento');player=n;moves++}
  ok(player.won,'vitória preservada');
 }
 return {count,encounters,moves};
};
console.log(verify(E,X,C));
