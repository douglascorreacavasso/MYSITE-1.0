'use strict';
const Santuario = (function sanctuaryFactory(){
 const key='mysite-santuario-v1',ids=['archive','garden','matter','time','depth'],sequence=['moon','key','sun'];
 const symbols=[{id:'sun',glyph:'☉',name:'Sol'},{id:'moon',glyph:'☽',name:'Lua'},{id:'key',glyph:'⚿',name:'Chave'}];
 function access(routes){const earned=ids.filter(id=>Array.isArray(routes)&&routes.some(r=>r?.id===id&&r.done===true));return {earned,count:earned.length,open:earned.length>=3}}
 function restore(raw){if(raw?.version!==1)return {solved:false,attempt:[]};return {solved:raw.solved===true,attempt:[]}}
 function choose(state,symbol,allowed){
  if(!allowed||state.solved||!symbols.some(s=>s.id===symbol))return {state,message:''};
  const a=state.attempt||[],i=a.length;
  if(symbol!==sequence[i])return {state:{solved:false,attempt:[]},message:'O selo se apagou. Releia a inscrição e tente novamente.'};
  const attempt=[...a,symbol],solved=attempt.length===sequence.length;
  return {state:{attempt:solved?[]:attempt,solved},message:solved?'O coração do santuário despertou.':'Selo reconhecido: '+attempt.length+'/3.'};
 }
 return {key,ids,symbols,access,restore,choose};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Santuario;
