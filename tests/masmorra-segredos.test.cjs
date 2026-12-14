const E=require('../js/masmorra-procedural.js'),X=require('../js/masmorra-perspectiva.js'),C=require('../js/masmorra-encontros.js'),W=require('../js/masmorra-mundos.js'),A=require('../js/masmorra-arquitetura.js'),S=require('../js/masmorra-segredos.js');
const verify=function verify(E,X,C,W,A,S,count=2000){
 let doorsCount=0,openedCount=0,moves=0,rays=0;
 const ok=(v,m)=>{if(!v)throw Error(m)};
 for(let i=0;i<count;i++){
  const seed='segredo-'+i,l=i%8+1,layout=i%2?'chambers':'classic',base=A.generate(seed,l,E.generate,layout),doors=S.build(base);
  ok(JSON.stringify(doors)===JSON.stringify(S.build(base)),'determinismo');
  ok(doors.length>=1,'sem portas');doorsCount+=doors.length;
  const items=C.build(base),world=W.build(base,items);
  let opened=[],map=base;
  for(const door of doors){
   const p=door.p,w=map.w,side=door.axis==='horizontal'?p-1:p-w,dx=p%w-side%w,dy=Math.floor(p/w)-Math.floor(side/w),heading=X.axes.findIndex(d=>d[0]===dx&&d[1]===dy);
   const player={pos:side,found:[],steps:0,won:false};
   ok(base.grid[p]===1&&base.grid[side]===0,'geometria');
   ok(E.move(map,player,dx,dy)===player,'porta fechada');
   ok(S.open(map,doors,opened,player,p,heading).opened===opened,'exige runa');
   const unlocked={...player,found:[base.runes[0]]};
   ok(S.open(map,doors,opened,unlocked,p,(heading+2)%4).opened===opened,'orientação');
   const ray=X.ray(map,side%w+.5,Math.floor(side/w)+.5,dx,dy);ok(ray.depth===.5,'raio fechado');
   opened=S.open(map,doors,opened,unlocked,p,heading).opened;ok(opened.includes(p),'abertura');
   map=S.apply(base,doors,opened);ok(E.move(map,unlocked,dx,dy).pos===p,'atravessar');
   ok(X.ray(map,side%w+.5,Math.floor(side/w)+.5,dx,dy).depth>ray.depth,'raio aberto');rays+=2;
   const restored=X.restore({version:1,seed,level:l,state:{...unlocked,pos:p},heading,mode:'3d'},()=>S.apply(base,doors,opened));ok(restored?.state.pos===p,'save sobre porta');
   ok(S.open(map,doors,opened,unlocked,p,heading).opened===opened,'sem duplicar');openedCount++;
  }
  ok(S.restore([0,...opened,...opened],doors).length===opened.length,'sanitização');
  ok(map.grid[base.exit-1]===base.grid[base.exit-1]&&map.grid[base.exit+1]===base.grid[base.exit+1]&&map.grid[base.exit-map.w]===base.grid[base.exit-map.w]&&map.grid[base.exit+map.w]===base.grid[base.exit+map.w],'saída preservada');
  let player=E.initial(map),ghost=W.initial(world);
  while(!player.won&&player.steps<map.grid.length*8){const d=X.hint(map,player);ok(d,'rota');const n=E.move(map,player,...d);ok(n!==player,'movimento');player=n;ghost=W.tick(map,world,ghost,player.pos).state;ok(map.grid[ghost.pos]===0&&!world.blocked.includes(ghost.pos),'espectro');moves++}
  ok(player.won,'vitória');
 }
 return {count,doorsCount,openedCount,moves,rays};
};
console.log(verify(E,X,C,W,A,S));
