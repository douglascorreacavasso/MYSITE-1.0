(()=>{'use strict';
const B=AbismoFactory(Masmorra,Arquitetura),$=id=>document.getElementById(id),board=$('abyss-board'),ctx=board.getContext('2d'),seed=$('abyss-seed'),dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};let state,ms,rawView,rawSolved,world,solved,transition=null,transitionRAF=0,transitionTimer=0;const V=AbismoVisaoFactory(Perspectiva),mobile=window.matchMedia('(any-pointer: coarse), (max-width:600px)').matches;
try{const raw=JSON.parse(localStorage.getItem(B.key)||'null');if(raw&&typeof raw.seed==='string'){ms=B.maps(raw.seed);state=B.restore(raw,ms);if(state){rawView=raw.view;rawSolved=raw.solved}}}catch{}
if(!state){ms=B.maps(seed.value);state=B.initial(seed.value,ms)}seed.value=state.seed;let view=V.restore(rawView,mobile);if(!rawView)view.headings=ms.map((m,i)=>V.facing(m,state.floors[i].pos));
const I=HabitantesAbismo;world=ms.map(I.build);solved=I.restore(rawSolved,state.deepest);
function save(){try{localStorage.setItem(B.key,JSON.stringify({...state,view,solved}));return true}catch{return false}}
function drawMap(m,s){const n=24;
 if(board.width!==m.w*n)board.width=m.w*n;if(board.height!==m.h*n)board.height=m.h*n;
 for(let p=0;p<m.grid.length;p++){const x=p%m.w*n,y=Math.floor(p/m.w)*n,r=Arquitetura.roomAt(m,p);ctx.fillStyle=m.grid[p]?'#30283c':r?Arquitetura.styles[r.style].floor:'#76647b';ctx.fillRect(x,y,n,n);if(m.grid[p]){ctx.strokeStyle='#211a2c';ctx.strokeRect(x+.5,y+.5,n-1,n-1)}}
 function mark(p,color,g){ctx.fillStyle=color;ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(g,p%m.w*n+n/2,Math.floor(p/m.w)*n+n/2)}
 mark(m.start,'#c9bbff','↑');mark(m.exit,s.found.length===3?'#8be3ff':'#a3b5c6',s.found.length===3?'↓':'▣');for(const p of m.runes)if(!s.found.includes(p))mark(p,'#ffd47d','◆');for(const t of world[state.floor].torches)mark(t.p,'#ffc07a','✷');const g=world[state.floor].guardian;mark(g.p,solved[state.floor]?'#a1e5c5':g.color,g.glyph);mark(s.pos,'#fff5d9','●');
}
function draw3d(m,s){
 const w=view.quality==='eco'?240:480,h=w*5/8,heading=view.headings[state.floor];if(board.width!==w)board.width=w;if(board.height!==h)board.height=h;
 const ceiling=ctx.createLinearGradient(0,0,0,h/2);ceiling.addColorStop(0,'#0c0814');ceiling.addColorStop(1,'#49354e');ctx.fillStyle=ceiling;ctx.fillRect(0,0,w,h/2);
 const floor=ctx.createLinearGradient(0,h/2,0,h);floor.addColorStop(0,'#413149');floor.addColorStop(1,'#19101f');ctx.fillStyle=floor;ctx.fillRect(0,h/2,w,h/2);
 const env=world[state.floor],camera=[s.pos%m.w+.5,Math.floor(s.pos/m.w)+.5];const frame=V.scene(m,s,heading,w,h,state.floor,[...env.torches,env.guardian]);
 ctx.lineWidth=1;for(let d=1.5;d<=8;d++){const y=h*(.5+.5/d);ctx.strokeStyle='rgba(9,5,15,.27)';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 frame.columns.forEach((r,c)=>{const shade=I.wallLight(m,env,r,camera)*(r.side?.78:1),color=Arquitetura.wallColor(m,r.x,r.y).map((v,i)=>v*env.tone[i]);
 for(let j=0;j<5;j++){const brick=(r.u*3+(j%2)*.5)%1,edge=brick<.045||brick>.955?.58:1;ctx.fillStyle='rgb('+color.map(v=>Math.round(v*shade*edge)).join(',')+')';ctx.fillRect(c,r.top+r.height*j/5,1,r.height/5+1);if(j){ctx.fillStyle='rgba(8,5,13,.45)';ctx.fillRect(c,r.top+r.height*j/5,1,1)}}});
 for(const o of frame.sprites){const size=o.size,left=Math.max(0,Math.floor(o.x-size/2)),right=Math.min(w,Math.ceil(o.x+size/2));ctx.save();ctx.beginPath();for(let c=left;c<right;c++)if(o.depth<frame.columns[c].depth)ctx.rect(c,0,1,h);ctx.clip();ctx.translate(o.x,h/2);
 if(o.kind==='torch'){ctx.fillStyle='#996c44';ctx.fillRect(-size*.035,-size*.02,size*.07,size*.39);ctx.fillStyle='#d87230';ctx.beginPath();ctx.ellipse(0,-size*.12,size*.105,size*.20,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0b1';ctx.beginPath();ctx.ellipse(0,-size*.09,size*.05,size*.12,0,0,Math.PI*2);ctx.fill()}
 else if(o.kind==='guardian'){ctx.fillStyle=o.color;ctx.beginPath();ctx.moveTo(-size*.30,size*.40);ctx.quadraticCurveTo(-size*.38,-size*.42,0,-size*.48);ctx.quadraticCurveTo(size*.38,-size*.42,size*.30,size*.40);ctx.lineTo(0,size*.25);ctx.closePath();ctx.fill();ctx.fillStyle='#20152e';ctx.font='bold '+Math.max(10,Math.round(size*.30))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.glyph,0,-size*.06)}
 else if(o.kind==='rune'){ctx.fillStyle='#ffd47d';ctx.beginPath();ctx.moveTo(0,-size*.25);ctx.lineTo(size*.14,0);ctx.lineTo(0,size*.25);ctx.lineTo(-size*.14,0);ctx.closePath();ctx.fill()}
 else{ctx.fillStyle='#160f23';ctx.strokeStyle=o.kind==='locked'?'#a18d77':'#b9dfff';ctx.lineWidth=Math.max(1,size*.025);ctx.beginPath();ctx.moveTo(-size*.38,size*.44);ctx.lineTo(-size*.38,-size*.12);ctx.quadraticCurveTo(-size*.38,-size*.48,0,-size*.48);ctx.quadraticCurveTo(size*.38,-size*.48,size*.38,-size*.12);ctx.lineTo(size*.38,size*.44);ctx.closePath();ctx.fill();ctx.stroke();
 if(o.kind==='up'||o.kind==='down'){for(let j=0;j<6;j++){const t=j/6,y=size*(.36-t*.47),half=size*(.32-t*.21);ctx.fillStyle=j%2?'#89769a':'#62516f';ctx.beginPath();ctx.moveTo(-half,y);ctx.lineTo(half,y);ctx.lineTo(half*.89,y-size*.065);ctx.lineTo(-half*.89,y-size*.065);ctx.closePath();ctx.fill()}ctx.fillStyle='#e1d0ff';ctx.font='bold '+Math.round(size*.24)+'px system-ui';ctx.textAlign='center';ctx.fillText(o.kind==='up'?'↑':'↓',0,-size*.18)}
 else{ctx.fillStyle=o.kind==='end'?'#ffda91':'#b9a58c';ctx.font='bold '+Math.round(size*.36)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.kind==='end'?'✧':'▣',0,0)}}
 ctx.restore()}
 const glow=ctx.createRadialGradient(w/2,h/2,h*.1,w/2,h/2,w*.6);glow.addColorStop(0,'rgba(0,0,0,0)');glow.addColorStop(1,'rgba(4,2,9,.65)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#ffe1ad';ctx.font=Math.max(10,Math.round(h*.045))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(V.names[heading].toUpperCase(),w/2,5);
 const a=B.stairs(ms,state);if(a.up||a.down){ctx.textBaseline='bottom';ctx.fillText(a.down?(state.floor===2?'Limiar final ao alcance':'Escada de descida ao alcance'):'Escada de subida ao alcance',w/2,h-5)}
}
function renderGuardian(){const box=$('abyss-encounter'),g=world[state.floor].guardian;box.replaceChildren();$('abyss-inscriptions').textContent='Inscrições dos guardiões: '+solved.filter(Boolean).length+'/3 · opcionais.';
 const fragments=$('abyss-fragments');fragments.replaceChildren();for(let i=0;i<3;i++)if(solved[i]){const li=document.createElement('li');li.textContent=world[i].guardian.fragment;fragments.append(li)}
 box.hidden=!!transition||state.won||state.floors[state.floor].pos!==g.p;if(box.hidden)return;
 const h=document.createElement('h3');h.textContent=g.name;box.append(h);const p=document.createElement('p');p.textContent=solved[state.floor]?g.fragment:g.question;box.append(p);if(solved[state.floor])return;
 g.answers.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.dataset.answer=String(i);b.textContent=a;b.onclick=()=>{if(transition)return;const next=I.answer(world,state,solved,i);solved=next.solved;render(next.message+(save()?'':' · Não foi possível salvar.'));$('abyss-status').focus({preventScroll:true})};box.append(b)})
}
function render(msg=''){const m=ms[state.floor],s=state.floors[state.floor],summary=B.summary(state),a=B.stairs(ms,state);
 board.dataset.mode=view.mode;if(!transition){view.mode==='3d'?draw3d(m,s):drawMap(m,s)}
 $('abyss-map').setAttribute('aria-pressed',String(view.mode==='map'));$('abyss-3d').setAttribute('aria-pressed',String(view.mode==='3d'));$('abyss-quality').value=view.quality;
 $('abyss-help').textContent=view.mode==='3d'?'↑/↓ avançar ou recuar · ←/→ girar.':'Setas e WASD: pontos cardeais.';
 board.setAttribute('aria-label',view.mode==='3d'?'Perspectiva do pavimento, direção '+V.names[view.headings[state.floor]]:'Mapa do pavimento atual');
 $('abyss-status').textContent=(msg?msg+' · ':'')+B.names[state.floor]+' · Pavimento '+(state.floor+1)+'/3 · Runas '+summary.runes+'/9 · Passos '+summary.steps;
 $('abyss-floors').replaceChildren();for(let i=0;i<3;i++){const e=document.createElement('span');e.className=i===state.floor?'current-floor':'';e.textContent=(i>state.deepest?'▣ ':i===state.floor?'◆ ':'○ ')+(i+1)+' · '+B.names[i]+' · '+state.floors[i].found.length+'/3';$('abyss-floors').append(e)}
 renderGuardian();$('abyss-up').disabled=!!transition||!a.up;$('abyss-down').disabled=!!transition||!a.down;for(const id of ['abyss-map','abyss-3d','abyss-quality','abyss-hint','abyss-new'])$(id).disabled=!!transition;$('abyss-down').textContent=state.floor===2?'Concluir expedição':'↓ Descer escada';$('abyss-win').hidden=!state.won;document.querySelectorAll('[data-dir]').forEach(b=>{b.disabled=state.won||!!transition;b.setAttribute('aria-label',(view.mode==='3d'?{up:'Avançar',down:'Recuar',left:'Girar à esquerda',right:'Girar à direita'}:{up:'Norte',down:'Sul',left:'Oeste',right:'Leste'})[b.dataset.dir])});
}
function update(next,msg){if(next===state){render(msg);return}state=next;const saved=save();render(saved?msg:(msg?msg+' · ':'')+'Não foi possível salvar.')}
function move(dir){if(state.won||transition)return;const c=V.command(view.mode,view.headings[state.floor],dir);if(!c)return;view.headings[state.floor]=c.heading;if(!c.delta){render(save()?'':'Não foi possível salvar.');return}const n=B.move(ms,state,...c.delta);if(n===state){save();render('Passagem bloqueada.')}else update(n,'')}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{move(b.dataset.dir);board.focus({preventScroll:true})});board.addEventListener('keydown',e=>{const d=keys[e.key];if(d){e.preventDefault();move(d)}});
function finishTransition(){if(!transition)return;const message=transition.message;transition=null;cancelAnimationFrame(transitionRAF);clearTimeout(transitionTimer);transitionRAF=transitionTimer=0;board.removeAttribute('aria-busy');render(message)}
function drawTransition(now){if(!transition)return;const w=view.quality==='eco'?240:480,h=w*5/8;if(board.width!==w)board.width=w;if(board.height!==h)board.height=h;const f=EscadasAbismo.frame(transition.dir,now-transition.start,w,h,transition.mesh);
 ctx.fillStyle='#100b19';ctx.fillRect(0,0,w,h);
 const palette={wall:[112,87,125],ceiling:[65,47,77],tread:[144,119,148],riser:[93,70,105],landing:[130,105,136],exit:[38,25,55]};
 for(const p of f.faces){const shade=Math.max(.24,1/(1+p.depth*.18)),color=palette[p.kind];ctx.fillStyle='rgb('+color.map(v=>Math.round(v*shade)).join(',')+')';ctx.beginPath();ctx.moveTo(...p.points[0]);for(const v of p.points.slice(1))ctx.lineTo(...v);ctx.closePath();ctx.fill();if(view.quality==='normal'){ctx.strokeStyle='rgba(15,9,25,.45)';ctx.lineWidth=.75;ctx.stroke()}}
 const glow=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.65);glow.addColorStop(0,'rgba(0,0,0,0)');glow.addColorStop(1,'rgba(3,1,7,.85)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#ffe1ad';ctx.font='bold '+Math.max(11,Math.round(h*.055))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillText(transition.dir==='up'?'Subindo…':'Descendo…',w/2,h-8);
 if(f.done){finishTransition();return}transitionRAF=requestAnimationFrame(drawTransition);
}
function travel(dir){if(transition)return;const n=B.travel(ms,state,dir);if(n===state)return;const changed=n.floor!==state.floor;if(changed)view.headings[n.floor]=V.facing(ms[n.floor],n.floors[n.floor].pos);
 const message=n.won?'Expedição concluída!':dir==='up'?'Pavimento anterior alcançado.':'Próximo pavimento alcançado.';
 if(!changed||view.mode!=='3d'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){update(n,message);return}
 state=n;const saved=save();transition={dir,start:performance.now(),mesh:EscadasAbismo.mesh(dir),message:saved?message:message+' · Não foi possível salvar.'};board.setAttribute('aria-busy','true');render(dir==='up'?'Subindo escada…':'Descendo escada…');drawTransition(transition.start);
 transitionTimer=setTimeout(finishTransition,EscadasAbismo.duration+200);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishTransition()});window.addEventListener('pagehide',finishTransition);
$('abyss-up').onclick=()=>travel('up');$('abyss-down').onclick=()=>travel('down');
for(const [id,mode] of [['abyss-map','map'],['abyss-3d','3d']])$(id).onclick=()=>{if(transition)return;view.mode=mode;render(save()?'':'Não foi possível salvar.')};
$('abyss-quality').onchange=()=>{if(transition)return;view.quality=$('abyss-quality').value==='normal'?'normal':'eco';render(save()?'':'Não foi possível salvar.')};
$('abyss-hint').onclick=()=>{if(transition)return;if(state.won){render('Expedição concluída.');return}if(B.stairs(ms,state).down){render('Use o botão de descida.');return}const d=Perspectiva.hint(ms[state.floor],state.floors[state.floor]);render(d?'Dica: '+(view.mode==='3d'?V.relative(view.headings[state.floor],d):'siga para '+({'0,-1':'norte','0,1':'sul','-1,0':'oeste','1,0':'leste'}[d.join(',')]))+'.':'Nenhuma dica necessária.')};
$('abyss-setup').onsubmit=e=>{e.preventDefault();if(transition)return;if(B.summary(state).steps>0&&!state.won&&!window.confirm('Substituir esta expedição do abismo?'))return;ms=B.maps(seed.value);state=B.initial(seed.value,ms);world=ms.map(I.build);solved=I.restore(null,0);view.headings=ms.map(m=>V.facing(m,m.start));seed.value=state.seed;render(save()?'Nova expedição.':'Não foi possível salvar.')};
render(save()?'':'Armazenamento indisponível.')})();