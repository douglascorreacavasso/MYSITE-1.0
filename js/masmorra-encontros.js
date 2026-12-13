'use strict';
const Encontros = (function encountersFactory(){
 const axes=[[0,-1],[1,0],[0,1],[-1,0]],types=['relic','puzzle','guardian','trap','torch'];
 const info={relic:{glyph:'✦',color:'#f7c86b',name:'Nicho secreto'},puzzle:{glyph:'◈',color:'#c9a4ff',name:'Altar de enigmas'},guardian:{glyph:'♜',color:'#ee9b9e',name:'Guardião de pedra'},trap:{glyph:'▲',color:'#ffad78',name:'Armadilha'},torch:{glyph:'✷',color:'#a2f3c3',name:'Tocha'}};
 const riddles=[{question:'Quanto mais se retira de mim, maior eu fico. O que sou?',answers:['Uma chama','Um buraco','Uma pedra'],correct:1},{question:'Tenho folhas, mas não sou árvore. Guardo palavras. O que sou?',answers:['Um livro','Uma estrela','Um relógio'],correct:0},{question:'Acompanho a luz, mas desapareço na escuridão. O que sou?',answers:['O vento','A água','A sombra'],correct:2}];
 function build(map){
  let seed=2166136261;for(const c of map.seed+'|'+map.level+'|encounters-v1')seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const excluded=new Set([map.start,map.exit,...map.runes]);
  const candidates=map.grid.map((v,p)=>v===0&&!excluded.has(p)?p:-1).filter(p=>p>=0);
  const dead=candidates.filter(p=>axes.filter(([dx,dy])=>map.grid[p+dx+dy*map.w]===0).length===1);
  const items=[];
  function place(type,preferred=[]){const pool=preferred.filter(p=>!excluded.has(p));const choices=pool.length?pool:candidates.filter(p=>!excluded.has(p));if(!choices.length)return;const p=choices[rand(choices.length)];excluded.add(p);items.push({p,type,riddle:type==='puzzle'?rand(riddles.length):0})}
  place('relic',dead);place('puzzle',dead);place('guardian');place('torch');
  for(let i=0;i<1+Math.floor(map.level/3);i++)place('trap');
  return items;
 }
 const initial=()=>({light:100,done:[],fog:false,seen:[]});
 function reveal(map,state,pos){const seen=new Set(state.seen),x=pos%map.w,y=Math.floor(pos/map.w);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<map.w&&b<map.h&&Math.abs(dx)+Math.abs(dy)<=2)seen.add(b*map.w+a)}return {...state,seen:[...seen]}}
 function restore(raw,map,items){
  const state=initial();if(!raw||typeof raw!=='object')return state;
  state.light=Number.isFinite(raw.light)?Math.max(25,Math.min(100,Math.floor(raw.light))):100;
  state.done=Array.isArray(raw.done)?[...new Set(raw.done.filter(p=>items.some(o=>o.p===p)))]:[];
  state.fog=raw.fog===true;
  state.seen=Array.isArray(raw.seen)?[...new Set(raw.seen.filter(p=>Number.isInteger(p)&&p>=0&&p<map.grid.length))]:[];
  return state;
 }
 function act(items,state,pos,answer=null){
  const item=items.find(o=>o.p===pos&&!state.done.includes(pos));if(!item)return {state,message:''};
  if(item.type==='puzzle'&&answer!==riddles[item.riddle].correct)return {state,message:answer===null?'O altar aguarda uma resposta.':'Resposta incorreta. Tente novamente.'};
  const delta=item.type==='trap'?-20:item.type==='torch'?35:0;
  const light=Math.max(25,Math.min(100,state.light+delta));
  return {state:{...state,light,done:[...state.done,pos]},message:{relic:'Relíquia encontrada!',puzzle:'Enigma resolvido: fragmento de sabedoria obtido!',guardian:'O guardião concede seu selo.',trap:'Armadilha! A luz diminuiu.',torch:'Tocha acesa: luz recuperada.'}[item.type]};
 }
 function inventory(items,state){return items.filter(o=>state.done.includes(o.p)&&['relic','puzzle','guardian'].includes(o.type)).map(o=>({relic:'Relíquia de âmbar',puzzle:'Fragmento de sabedoria',guardian:'Selo do guardião'}[o.type]))}
 return {build,initial,reveal,restore,act,inventory,info,riddles,types};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Encontros;
