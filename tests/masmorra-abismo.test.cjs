const B=require('../js/masmorra-abismo.js')(require('../js/masmorra-procedural.js'),require('../js/masmorra-arquitetura.js')),X=require('../js/masmorra-perspectiva.js');
const verify=function verify(B,X,count=300){
 const ok=(v,m)=>{if(!v)throw Error(m)};let floors=0,moves=0,transitions=0,restores=0;
 for(let i=0;i<count;i++){
  const seed='abismo-'+i,ms=B.maps(seed);let s=B.initial(seed,ms);
  ok(JSON.stringify(ms)===JSON.stringify(B.maps(seed)),'deterministic');ok(B.travel(ms,s,'down')===s,'locked');
  for(let f=0;f<3;f++){
   const m=ms[f];let guard=0;while(!B.stairs(ms,s).down&&guard++<m.grid.length*10){const d=X.hint(m,s.floors[f]);ok(d,'hint');const n=B.move(ms,s,...d);ok(n!==s,'move');s=n;moves++}
   ok(B.stairs(ms,s).down&&s.floors[f].found.length===3,'exit');floors++;
   const snapshot=JSON.stringify(s);ok(JSON.stringify(B.restore(JSON.parse(snapshot),ms))===snapshot,'restore at stairs');restores++;
   s=B.travel(ms,s,'down');transitions++;
   if(f<2){ok(s.floor===f+1&&B.stairs(ms,s).up,'down');const previous=B.travel(ms,s,'up');ok(previous.floor===f&&previous.floors[f].pos===m.exit,'back');transitions++;ok(B.restore(previous,ms),'restore back');restores++;s=B.travel(ms,previous,'down');transitions++;ok(s.floor===f+1&&s.floors[f].found.length===3,'return')}
  }
  ok(s.won&&B.summary(s).runes===9,'victory');ok(B.move(ms,s,1,0)===s&&B.travel(ms,s,'up')===s,'terminal');ok(B.restore(s,ms)?.won,'restore win');restores++;
  ok(!B.restore({...s,floors:[{...s.floors[0],found:[]},...s.floors.slice(1)]},ms),'invalid unlock');
 }
 return {count,floors,moves,transitions,restores};
};
console.log(verify(B,X));
