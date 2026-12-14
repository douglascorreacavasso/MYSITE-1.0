(()=>{'use strict';
const B=AbismoFactory(Masmorra,Arquitetura),$=id=>document.getElementById(id),board=$('abyss-board'),ctx=board.getContext('2d'),seed=$('abyss-seed'),dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};let state,ms;
try{const raw=JSON.parse(localStorage.getItem(B.key)||'null');if(raw&&typeof raw.seed==='string'){ms=B.maps(raw.seed);state=B.restore(raw,ms)}}catch{}
if(!state){ms=B.maps(seed.value);state=B.initial(seed.value,ms)}seed.value=state.seed;
function save(){try{localStorage.setItem(B.key,JSON.stringify(state));return true}catch{return false}}
function render(msg=''){const m=ms[state.floor],s=state.floors[state.floor],n=24,summary=B.summary(state),a=B.stairs(ms,state);
 if(board.width!==m.w*n)board.width=m.w*n;if(board.height!==m.h*n)board.height=m.h*n;
 for(let p=0;p<m.grid.length;p++){const x=p%m.w*n,y=Math.floor(p/m.w)*n,r=Arquitetura.roomAt(m,p);ctx.fillStyle=m.grid[p]?'#30283c':r?Arquitetura.styles[r.style].floor:'#76647b';ctx.fillRect(x,y,n,n);if(m.grid[p]){ctx.strokeStyle='#211a2c';ctx.strokeRect(x+.5,y+.5,n-1,n-1)}}
 function mark(p,color,g){ctx.fillStyle=color;ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(g,p%m.w*n+n/2,Math.floor(p/m.w)*n+n/2)}
 mark(m.start,'#c9bbff','↑');mark(m.exit,s.found.length===3?'#8be3ff':'#a3b5c6',s.found.length===3?'↓':'▣');for(const p of m.runes)if(!s.found.includes(p))mark(p,'#ffd47d','◆');mark(s.pos,'#fff5d9','●');
 $('abyss-status').textContent=(msg?msg+' · ':'')+B.names[state.floor]+' · Pavimento '+(state.floor+1)+'/3 · Runas '+summary.runes+'/9 · Passos '+summary.steps;
 $('abyss-floors').replaceChildren();for(let i=0;i<3;i++){const e=document.createElement('span');e.className=i===state.floor?'current-floor':'';e.textContent=(i>state.deepest?'▣ ':i===state.floor?'◆ ':'○ ')+(i+1)+' · '+B.names[i]+' · '+state.floors[i].found.length+'/3';$('abyss-floors').append(e)}
 $('abyss-up').disabled=!a.up;$('abyss-down').disabled=!a.down;$('abyss-down').textContent=state.floor===2?'Concluir expedição':'↓ Descer escada';$('abyss-win').hidden=!state.won;document.querySelectorAll('[data-dir]').forEach(b=>b.disabled=state.won);
}
function update(next,msg){if(next===state){render(msg);return}state=next;const saved=save();render(saved?msg:(msg?msg+' · ':'')+'Não foi possível salvar.')}
function move(dir){const n=B.move(ms,state,...dirs[dir]);update(n,n===state?'Passagem bloqueada.':'')}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{move(b.dataset.dir);board.focus({preventScroll:true})});board.addEventListener('keydown',e=>{const d=keys[e.key];if(d){e.preventDefault();move(d)}});
$('abyss-up').onclick=()=>update(B.travel(ms,state,'up'),'Subindo ao pavimento anterior.');
$('abyss-down').onclick=()=>update(B.travel(ms,state,'down'),state.floor===2?'Expedição concluída!':'Descendo ao próximo pavimento.');
$('abyss-hint').onclick=()=>{if(state.won){render('Expedição concluída.');return}if(B.stairs(ms,state).down){render('Use o botão de descida.');return}const d=Perspectiva.hint(ms[state.floor],state.floors[state.floor]);render(d?'Dica: siga para '+({'0,-1':'norte','0,1':'sul','-1,0':'oeste','1,0':'leste'}[d.join(',')])+'.':'Nenhuma dica necessária.')};
$('abyss-setup').onsubmit=e=>{e.preventDefault();if(B.summary(state).steps>0&&!state.won&&!window.confirm('Substituir esta expedição do abismo?'))return;ms=B.maps(seed.value);state=B.initial(seed.value,ms);seed.value=state.seed;render(save()?'Nova expedição.':'Não foi possível salvar.')};
render(save()?'':'Armazenamento indisponível.')})();