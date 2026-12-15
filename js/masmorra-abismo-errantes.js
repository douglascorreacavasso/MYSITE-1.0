'use strict';
const ErrantesAbismoFactory = function wanderFactory(I){
 const species=[{name:'Mariposa de âmbar',glyph:'✦',color:'#ffd18b'},{name:'Familiar lunar',glyph:'☾',color:'#b6c9ff'},{name:'Sombra de jade',glyph:'♧',color:'#a4ebd3'}];
 function build(m,env,f){
  const reserved=new Set([m.start,m.exit,...m.runes,env.guardian.p,...env.torches.map(t=>t.p)]),dist=I.distances(m,m.start,Infinity,m.exit);
  const cells=Array.from(dist.keys()).filter(p=>dist[p]>=0&&!reserved.has(p));
  const allowed=new Set(cells);
  const neighbors=p=>{const x=p%m.w,y=Math.floor(p/m.w);return [[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0&&a<m.w&&b>=0&&b<m.h&&allowed.has(b*m.w+a)).map(([a,b])=>b*m.w+a)};
  const pool=cells.filter(p=>neighbors(p).length>0);
  const start=(pool.length?pool:cells).reduce((a,b)=>dist[b]>dist[a]?b:a,(pool.length?pool:cells)[0]);
  return {...species[f],kind:'wanderer',start,allowed,neighbors};
 }
 function initial(w){return {pos:w.start,previous:-1,turn:0,met:false}}
 function restore(raw,w,steps){if(!raw||!w.allowed.has(raw.pos)||!Number.isSafeInteger(raw.turn)||raw.turn<0||raw.turn>steps)return initial(w);return {pos:raw.pos,previous:w.neighbors(raw.pos).includes(raw.previous)?raw.previous:-1,turn:raw.turn,met:raw.met===true}}
 function tick(w,s,player,m){
  const choices=w.neighbors(s.pos),fresh=choices.filter(p=>p!==s.previous),options=fresh.length?fresh:choices;
  const distance=p=>Math.abs(p%m.w-player%m.w)+Math.abs(Math.floor(p/m.w)-Math.floor(player/m.w));
  const turn=s.turn+1;let next=s.pos;
  if(options.length){const sorted=options.slice().sort((a,b)=>distance(a)-distance(b)||a-b);next=distance(s.pos)<=4&&turn%3!==0?sorted[0]:options[(turn+s.pos)%options.length]}
  return {pos:next,previous:next===s.pos?s.previous:s.pos,turn,met:s.met||s.pos===player||next===player};
 }
 return {species,build,initial,restore,tick};
};
if(typeof module!=='undefined'&&module.exports)module.exports=ErrantesAbismoFactory;
