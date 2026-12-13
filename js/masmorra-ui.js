(()=>{'use strict';
const $=id=>document.getElementById(id),seed=$('seed'),level=$('level'),board=$('board'),ctx=board.getContext('2d'),stats=$('stats'),next=$('next'),dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},keyMap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'},names=['norte','leste','sul','oeste'],storage='mysite-expedicao-ativa-v1';
let map,state,heading=0,mode='map',items=[],extra=Encontros.initial();const params=new URLSearchParams(location.search);
if(params.get('seed'))seed.value=params.get('seed').slice(0,64);if(/^[1-8]$/.test(params.get('level')||''))level.value=params.get('level');
function persist(){try{if(state.won)localStorage.removeItem(storage);else localStorage.setItem(storage,JSON.stringify({version:1,seed:map.seed,level:map.level,state,heading,mode,extra}));return true}catch{return false}}
function resetExtra(raw){items=Encontros.build(map);extra=Encontros.reveal(map,Encontros.restore(raw,map,items),state.pos)}
function visible(p){return !extra.fog||extra.seen.includes(p)}
function activeItems(){return items.filter(o=>!extra.done.includes(o.p))}
function drawMap(){const n=24;board.width=map.w*n;board.height=map.h*n;for(let p=0;p<map.grid.length;p++){const x=p%map.w*n,y=Math.floor(p/map.w)*n;ctx.fillStyle=!visible(p)?'#110d18':map.grid[p]?'#30283c':'#76647b';ctx.fillRect(x,y,n,n);if(visible(p)&&map.grid[p]){ctx.strokeStyle='#211a2c';ctx.strokeRect(x+.5,y+.5,n-1,n-1)}}
const mark=(p,color,g)=>{const x=p%map.w*n+n/2,y=Math.floor(p/map.w)*n+n/2;ctx.fillStyle=color;ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(g,x,y)};
for(const o of activeItems())if(visible(o.p))mark(o.p,Encontros.info[o.type].color,Encontros.info[o.type].glyph);for(const p of map.runes)if(visible(p)&&!state.found.includes(p))mark(p,'#ffd47d','◆');if(visible(map.exit))mark(map.exit,state.found.length===3?'#8be3ff':'#a3b5c6',state.found.length===3?'■':'▣');mark(state.pos,'#fff5d9','●')}
function draw3d(){
 const W=480,H=300;board.width=W;board.height=H;
 const ceiling=ctx.createLinearGradient(0,0,0,H/2);ceiling.addColorStop(0,'#0a0710');ceiling.addColorStop(1,'#49344d');ctx.fillStyle=ceiling;ctx.fillRect(0,0,W,H/2);
 const floor=ctx.createLinearGradient(0,H/2,0,H);floor.addColorStop(0,'#49334b');floor.addColorStop(1,'#17111d');ctx.fillStyle=floor;ctx.fillRect(0,H/2,W,H/2);
 const x=state.pos%map.w+.5,y=Math.floor(state.pos/map.w)+.5,[dx,dy]=Perspectiva.axes[heading],rx=-dy,ry=dx,zbuf=[];
 for(let c=0;c<W;c++){const k=(2*(c+.5)/W-1)*.66,r=Perspectiva.ray(map,x,y,dx+rx*k,dy+ry*k);zbuf[c]=r.depth;const tall=Math.min(H*3,H/r.depth),top=(H-tall)/2;const shade=Math.max(.13,1/(1+r.depth*.26))*(r.side?.75:1)*(.35+.65*extra.light/100);const mortar=(r.x+r.y)%2===0?5:0;ctx.fillStyle='rgb('+[Math.round((119+mortar)*shade),Math.round(91*shade),Math.round(130*shade)].join(',')+')';ctx.fillRect(c,top,1,tall);ctx.fillStyle='rgba(13,8,20,.24)';for(let j=1;j<4;j++)ctx.fillRect(c,top+tall*j/4,1,Math.max(1,1/r.depth))}
 const sprites=[...activeItems().map(o=>({p:o.p,color:Encontros.info[o.type].color,glyph:Encontros.info[o.type].glyph})),...map.runes.filter(p=>!state.found.includes(p)).map(p=>({p,color:'#ffd47d',glyph:'◆'})),{p:map.exit,color:state.found.length===3?'#8be3ff':'#a3b5c6',glyph:state.found.length===3?'■':'▣'}].map(o=>{const a=o.p%map.w+.5-x,b=Math.floor(o.p/map.w)+.5-y;return {...o,depth:a*dx+b*dy,side:a*rx+b*ry}}).filter(o=>o.depth>.1).sort((a,b)=>b.depth-a.depth);
 for(const o of sprites){const sx=W*(.5+o.side/o.depth/1.32),size=Math.min(100,H*.4/o.depth),left=Math.max(0,Math.floor(sx-size/2)),right=Math.min(W,Math.ceil(sx+size/2));if(right<=left)continue;ctx.save();ctx.beginPath();for(let c=left;c<right;c++)if(o.depth<zbuf[c])ctx.rect(c,H/2-size/2,1,size);ctx.clip();ctx.font='bold '+Math.max(8,Math.floor(size))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=o.color;ctx.fillText(o.glyph,sx,H/2);ctx.restore()}
 ctx.fillStyle='#f9dfaa';ctx.font='12px system-ui';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('NORTE LESTE SUL OESTE'.split(' ')[heading],W/2,12);const glow=ctx.createRadialGradient(W/2,H/2,12,W/2,H/2,W*.6);glow.addColorStop(0,'rgba(0,0,0,0)');glow.addColorStop(1,'rgba(5,2,10,'+(.18+(100-extra.light)*.006)+')');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
}
function showInventory(){const bag=Encontros.inventory(items,extra);$('light').value=extra.light;$('light-value').textContent=extra.light+'%';$('inventory').textContent=bag.length?bag.join(' · '):'Nenhum artefato encontrado.';$('fog').setAttribute('aria-pressed',String(extra.fog));const box=$('encounter');box.replaceChildren();const item=activeItems().find(o=>o.p===state.pos&&o.type==='puzzle');if(!item)return;const r=Encontros.riddles[item.riddle],p=document.createElement('p');p.textContent=r.question;box.append(p);r.answers.forEach((answer,i)=>{const b=document.createElement('button');b.type='button';b.textContent=answer;b.onclick=()=>{const event=Encontros.act(items,extra,state.pos,i);extra=event.state;persist();render(event.message);if(event.message.startsWith('Enigma resolvido'))board.focus();else $('encounter').querySelectorAll('button')[i]?.focus()};box.append(b)})}
function render(message=''){showInventory();
 board.dataset.mode=mode;mode==='3d'?draw3d():drawMap();
 $('mode-map').setAttribute('aria-pressed',String(mode==='map'));$('mode-3d').setAttribute('aria-pressed',String(mode==='3d'));
 $('view-help').textContent=mode==='3d'?'Setas ↑/↓ ou W/S: avançar/recuar. ←/→ ou A/D: girar.':'No mapa, setas e WASD indicam os pontos cardeais.';
 const labels=mode==='3d'?{up:'Avançar',down:'Recuar',left:'Girar à esquerda',right:'Girar à direita'}:{up:'Norte',down:'Sul',left:'Oeste',right:'Leste'};
 document.querySelectorAll('[data-dir]').forEach(b=>{b.setAttribute('aria-label',labels[b.dataset.dir]);b.title=labels[b.dataset.dir]});
 const x=state.pos%map.w+1,y=Math.floor(state.pos/map.w)+1,available=Object.entries(dirs).filter(([,d])=>Masmorra.move(map,state,...d)!==state).map(([k])=>({up:'norte',down:'sul',left:'oeste',right:'leste'})[k]).join(', ');
 stats.textContent='Runas '+state.found.length+'/3 · Passos '+state.steps+' · Posição '+x+', '+y+(mode==='3d'?' · Olhando '+names[heading]:'')+(state.won?' · Expedição concluída!':' · Caminhos: '+(available||'nenhum'))+(message?' · '+message:'');next.hidden=!state.won||map.level>=8;
}
function start(){seed.value=seed.value.trim()||'limiar';map=Masmorra.generate(seed.value,Number(level.value));state=Masmorra.initial(map);heading=0;resetExtra();render(persist()?'':'Armazenamento local indisponível.')}
function record(){try{let history=JSON.parse(localStorage.getItem('mysite-expedicoes-v1')||'[]');if(!Array.isArray(history))history=[];history.unshift({seed:map.seed,level:map.level,steps:state.steps,date:new Date().toISOString()});localStorage.setItem('mysite-expedicoes-v1',JSON.stringify(history.slice(0,100)));return ''}catch{return 'Não foi possível salvar o diário neste navegador.'}}
function step(dir){if(state.won)return;
 if(mode==='3d'&&(dir==='left'||dir==='right')){heading=(heading+(dir==='left'?3:1))%4;persist();render();return}
 const d=mode==='3d'?Perspectiva.axes[(heading+(dir==='down'?2:0))%4]:dirs[dir],old=state;state=Masmorra.move(map,state,...d);
 if(mode==='map'&&state!==old)heading=Perspectiva.axes.findIndex(a=>a[0]===d[0]&&a[1]===d[1]);
 let msg=state===old?'Passagem bloqueada.':state.won?record():state.found.length>old.found.length?'Runa encontrada!':'';
 if(state!==old){extra=Encontros.reveal(map,extra,state.pos);const event=Encontros.act(items,extra,state.pos);extra=event.state;if(event.message)msg+=(msg?' · ':'')+event.message;}
 if(!persist())msg+=(msg?' · ':'')+'Progresso não salvo.';
 render(msg)
}
function switchMode(value){mode=value;persist();render();board.focus()}
$('fog').onclick=()=>{extra={...extra,fog:!extra.fog};persist();render();board.focus()};
$('mode-map').onclick=()=>switchMode('map');$('mode-3d').onclick=()=>switchMode('3d');
$('hint').onclick=()=>{const d=Perspectiva.hint(map,state);render(d?'Dica: siga para '+names[Perspectiva.axes.findIndex(a=>a[0]===d[0]&&a[1]===d[1])]+'.':'Nenhuma dica necessária.')};
$('share').onclick=async()=>{const u=new URL('masmorra.html',location.href);u.search=new URLSearchParams({seed:map.seed,level:String(map.level)});try{await navigator.clipboard.writeText(u.href);render('Link copiado.')}catch{window.prompt('Copie o link da semente:',u.href)}};
$('setup').addEventListener('submit',e=>{e.preventDefault();start();board.focus()});$('random').onclick=()=>{seed.value='eco-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);start();board.focus()};$('restart').onclick=()=>{state=Masmorra.initial(map);heading=0;resetExtra();persist();render();board.focus()};next.onclick=()=>{level.value=String(map.level+1);start();board.focus()};document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>step(b.dataset.dir));document.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(e.target.tagName))return;const d=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(d){e.preventDefault();step(d)}});
let saved=null,raw=null;try{if(!params.has('seed')&&!params.has('level')){raw=JSON.parse(localStorage.getItem(storage)||'null');saved=Perspectiva.restore(raw,Masmorra.generate)}}catch{}
if(saved){({map,state,heading,mode}=saved);seed.value=map.seed;level.value=String(map.level);resetExtra(raw?.extra);render('Expedição restaurada.')}else start();
})();