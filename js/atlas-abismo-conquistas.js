'use strict';
const ConquistasAbismo = (function archiveFactory(){
 const key='mysite-abismo-conquistas-v1',titles=[
 {id:'descent',name:'Viajante vertical',description:'Alcance o segundo pavimento.'},
 {id:'deep',name:'Além das sombras',description:'Alcance o terceiro pavimento.'},
 {id:'runes',name:'Coração do abismo',description:'Conclua uma campanha com as nove runas.'},
 {id:'inscriptions',name:'Intérprete das pedras',description:'Reúna as três inscrições em uma campanha.'},
 {id:'complete',name:'Mestre dos limiares',description:'Conclua uma campanha com as três inscrições.'},
 {id:'friends',name:'Amigo das sombras',description:'Encontre os três habitantes errantes em uma campanha.'}];
 function clean(raw){return {version:1,earned:titles.filter(t=>raw?.version===1&&Array.isArray(raw.earned)&&raw.earned.includes(t.id)).map(t=>t.id)}}
 function update(raw,state,solved,wandering){const old=clean(raw),all=solved.filter(v=>v===true).length===3,met=wandering.filter(w=>w?.met===true).length===3;const conditions={descent:state.deepest>=1,deep:state.deepest>=2,runes:state.won===true,inscriptions:all,complete:state.won===true&&all,friends:met};return {version:1,earned:titles.filter(t=>old.earned.includes(t.id)||conditions[t.id]).map(t=>t.id)}}
 return {key,titles,clean,update};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ConquistasAbismo;
