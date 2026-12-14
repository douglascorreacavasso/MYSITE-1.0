'use strict';
const Codice = (function codexFactory(){
 const rooms=[
 {id:'biblioteca',name:'Biblioteca',glyph:'▤',theme:'Conhecimento',description:'Percorra as estantes e procure o diário. As inscrições das catacumbas podem revelar um volume especial.'},
 {id:'grimorio',name:'Grimório',glyph:'☽',theme:'Símbolos',description:'Abra o livro, vire suas páginas e toque os selos para descobrir suas respostas.'},
 {id:'alquimia',name:'Alquimia',glyph:'♆',theme:'Transformação',description:'Explore as essências e combine líquidos no recipiente para encontrar reações.'},
 {id:'automatos',name:'Autômatos',glyph:'⚙',theme:'Mecanismos',description:'Interaja com as máquinas e observe os mecanismos, olhos e pequenos autômatos.'},
 {id:'jardim',name:'Jardim noturno',glyph:'✿',theme:'Natureza',description:'Caminhe entre as plantas e investigue as flores interativas.'},
 {id:'herbario',name:'Herbário',glyph:'❋',theme:'Botânica',description:'Abra o volume e explore as ilustrações botânicas, página a página.'},
 {id:'bestiario',name:'Bestiário',glyph:'◇',theme:'Criaturas',description:'Folheie as pranchas de criaturas e examine os detalhes das ilustrações.'},
 {id:'teatro',name:'Teatro de sombras',glyph:'♜',theme:'Narrativa',description:'Observe as cenas, avance a história e alterne as cortinas.'},
 {id:'relogio',name:'Relógio',glyph:'◷',theme:'Tempo',description:'Explore os relógios suspensos e interaja com o mecanismo central.'},
 {id:'catacumbas',name:'Catacumbas clássicas',glyph:'◈',theme:'Mistério',description:'Explore os corredores e procure as quatro inscrições de pedra.'}
 ];
 function summarize(raw){
  const counts=Object.fromEntries(rooms.map(r=>[r.id,0]));const seen=new Set();
  if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const [k,v] of Object.entries(raw)){
   if(v!==true||k.length>180)continue;const split=k.indexOf(':'),id=k.slice(0,split),detail=k.slice(split+1);
   if(split<1||!Object.prototype.hasOwnProperty.call(counts,id)||!detail||/^(passo-|cena-)/.test(detail)||seen.has(k))continue;
   seen.add(k);counts[id]++;
  }
  return {counts,total:seen.size,rooms:rooms.filter(r=>counts[r.id]>0).length};
 }
 function active(raw){return !!raw&&raw.version===1&&typeof raw.seed==='string'&&raw.seed.length>0&&raw.seed.length<=64&&Number.isInteger(raw.level)&&raw.level>=1&&raw.level<=8&&raw.state?.won===false&&Number.isSafeInteger(raw.state.steps)&&raw.state.steps>=0}
 function read(storage,key,fallback){try{return JSON.parse(storage.getItem(key)||'null')??fallback}catch{return fallback}}
 return {rooms,summarize,active,read};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Codice;
