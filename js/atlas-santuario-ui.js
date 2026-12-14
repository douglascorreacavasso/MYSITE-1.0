(()=>{'use strict';
const $=id=>document.getElementById(id);let storage;try{storage=window.localStorage}catch{}
let state=Santuario.restore(Codice.read(storage,Santuario.key,null)),gate;
function render(){const routes=Rotas.evaluate(Codice.read(storage,'mysite-v22-discoveries',{}),Progresso.summarize(Codice.read(storage,'mysite-expedicoes-v1',[])));gate=Santuario.access(routes);
 document.querySelector('.shrine').classList.toggle('shrine-open',gate.open);$('shrine-status').textContent=gate.count+'/5 chaves · '+(gate.open?'Passagem aberta':'São necessárias três chaves');$('shrine-keys').replaceChildren();
 for(const r of routes){const li=document.createElement('li');li.textContent=(r.done?'✓ ':'○ ')+r.reward;$('shrine-keys').append(li)}
 $('shrine-room').hidden=!gate.open;$('shrine-reward').hidden=!gate.open||!state.solved;document.querySelectorAll('#shrine-symbols button').forEach(b=>b.disabled=state.solved||!gate.open);
 if(!gate.open){state={...state,attempt:[]};$('shrine-feedback').textContent=''}
 else if(state.solved)$('shrine-feedback').textContent='Altar concluído.';
}
for(const s of Santuario.symbols){const b=document.createElement('button');b.type='button';b.dataset.symbol=s.id;b.textContent=s.glyph+' '+s.name;b.onclick=()=>{render();const next=Santuario.choose(state,s.id,gate.open);state=next.state;let message=next.message;if(state.solved){try{storage.setItem(Santuario.key,JSON.stringify({version:1,solved:true}))}catch{message+=' Não foi possível guardar a inscrição neste navegador.'}}render();$('shrine-feedback').textContent=message};$('shrine-symbols').append(b)}
window.addEventListener('pageshow',render);window.addEventListener('storage',()=>{state=Santuario.restore(Codice.read(storage,Santuario.key,null));render()});render()})();