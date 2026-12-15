'use strict';
const HabitantesAbismo = (function inhabitantsFactory(){
 const guardians=[
 {name:'Sentinela de âmbar',glyph:'♜',color:'#e4b06c',question:'Não tenho boca, mas repito sua voz entre as pedras. O que sou?',answers:['A chama','O eco','A runa'],correct:1,fragment:'A pedra conserva a voz de quem aprende a escutar.'},
 {name:'Espectro lunar',glyph:'☽',color:'#bfc5ff',question:'Quanto mais luz existe, menos de mim se vê. O que sou?',answers:['A escuridão','O metal','O vento'],correct:0,fragment:'Nem toda sombra esconde um inimigo.'},
 {name:'Guardião de obsidiana',glyph:'◇',color:'#94dfce',question:'Posso abrir um caminho sem tocar uma porta. O que sou?',answers:['Uma corrente','Uma parede','Uma ideia'],correct:2,fragment:'O último limiar se abre primeiro dentro do viajante.'}
 ];
 const tones=[[1,.84,.64],[.76,.84,1],[.72,1,.87]];
 function distances(m,start,limit=Infinity,blocked=-1){
  const dist=new Int16Array(m.grid.length).fill(-1);
  if(m.grid[start]!==0||start===blocked)return dist;
  const q=[start];dist[start]=0;
  for(let i=0;i<q.length;i++){const p=q[i],x=p%m.w,y=Math.floor(p/m.w);if(dist[p]>=limit)continue;
   for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const a=x+dx,b=y+dy,k=b*m.w+a;if(a<0||a>=m.w||b<0||b>=m.h||k===blocked||m.grid[k]!==0||dist[k]>=0)continue;dist[k]=dist[p]+1;q.push(k)}}
  return dist;
 }
 function build(m,floor){
  const d=distances(m,m.start,Infinity,m.exit),reserved=new Set([m.start,m.exit,...m.runes]),pool=Array.from(d.keys()).filter(p=>d[p]>=0&&!reserved.has(p));
  let h=2166136261;for(const c of m.seed+'|inhabitants1')h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const rand=n=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return Math.floor(h/4294967296*n)};
  const rooms=new Set((m.rooms||[]).flatMap(r=>r.cells));let candidates=pool.filter(p=>rooms.has(p)&&d[p]>=4);if(!candidates.length)candidates=pool.filter(p=>d[p]>=4);if(!candidates.length)candidates=pool;
  const p=candidates[rand(candidates.length)],guardian={...guardians[floor],p,kind:'guardian'};
  const torches=[],light=new Float32Array(m.grid.length),available=pool.filter(k=>k!==p);let spacing=distances(m,m.start,Infinity,m.exit);
  for(let i=0;i<4+floor;i++){
   let far=-1;for(const k of available)if(!torches.some(t=>t.p===k)&&spacing[k]>far)far=spacing[k];if(far<0)break;
   const best=available.filter(k=>!torches.some(t=>t.p===k)&&spacing[k]===far),q=best[rand(best.length)];torches.push({p:q,kind:'torch'});
   const spread=distances(m,q,Infinity,m.exit);for(let k=0;k<spacing.length;k++)if(spread[k]>=0)spacing[k]=Math.min(spacing[k],spread[k]);
   const local=distances(m,q,5,m.exit);for(let k=0;k<local.length;k++)if(local[k]>=0)light[k]=Math.max(light[k],1-local[k]/6);
  }
  return {guardian,torches,light,tone:tones[floor]};
 }
 function restore(raw,deepest){return Array.from({length:3},(_,i)=>i<=deepest&&raw?.[i]===true)}
 function answer(world,state,solved,index){
  const f=state.floor,g=world[f].guardian;
  if(state.won||state.floors[f].pos!==g.p||solved[f]||!Number.isInteger(index)||index<0||index>=g.answers.length)return {solved,message:'Nenhum enigma disponível.'};
  if(index!==g.correct)return {solved,message:'O guardião aguarda outra resposta.'};
  const next=solved.slice();next[f]=true;return {solved:next,message:'Inscrição revelada: '+g.fragment};
 }
 function wallLight(m,world,r,camera){
  const x=r.x-(r.side===0?Math.sign(r.x+.5-camera[0]):0),y=r.y-(r.side===1?Math.sign(r.y+.5-camera[1]):0);
  const l=x>=0&&y>=0&&x<m.w&&y<m.h?world.light[y*m.w+x]:0;
  return Math.max(.15,Math.min(1,.7/(1+r.depth*.23)+.42*l));
 }
 return {guardians,build,distances,restore,answer,wallLight};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=HabitantesAbismo;
