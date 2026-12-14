const fs=require('node:fs'),path=require('node:path');
const names=["Masmorra","Perspectiva","Encontros","Mundos","Arquitetura","Segredos","Progresso","AudioMasmorra","Visuais","Sessao"],suffixes=["procedural","perspectiva","encontros","mundos","arquitetura","segredos","progresso","audio","visuais","sessao"];
const read=n=>fs.readFileSync(path.join(__dirname,'../js/masmorra-'+n+'.js'),'utf8');
const engines=new Function(suffixes.map(read).join('\n')+'\nreturn {'+names.join(',')+'}')();
const integration=function integration(source,engines,URLImpl,Params){
 const ok=(v,m)=>{if(!v)throw Error(m)},storage='mysite-expedicao-ativa-v1';
 let moves=0,restores=0,scenarios=0;
 const keys=['seed','level','layout','board','stats','next','motion','audio-toggle','audio-volume','quality','audio-status','world-passage','world-link','specter-status','missions','light','light-value','inventory','fog','encounter','secret-action','secret-status','room-status','mode-map','mode-3d','view-help','hint','share','setup','random','restart'];
 function boot(memory,href,confirm=true){
  const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(t,p)=>t[p]??noop});
  function element(){return {value:'',hidden:false,checked:false,disabled:false,textContent:'',dataset:{},tagName:'BUTTON',children:[],attrs:{},getContext:()=>ctx,focus:noop,setAttribute(k,v){this.attrs[k]=v},replaceChildren(){this.children=[]},append(...nodes){this.children.push(...nodes)},querySelectorAll(){return this.children.filter(n=>n.tagName==='BUTTON')},addEventListener(k,fn){this['on'+k]=fn}}}
  const el=Object.fromEntries(keys.map(k=>[k,element()])),directions=Object.fromEntries(['up','down','left','right'].map(k=>[k,Object.assign(element(),{dataset:{dir:k}})]));
  const doc={hidden:false,getElementById:id=>el[id],querySelectorAll:()=>Object.values(directions),createElement:tag=>Object.assign(element(),{tagName:tag.toUpperCase()}),addEventListener(k,fn){this['on'+k]=fn}};
  const loc={href,search:new URLImpl(href).search},hist={state:null,replaceState(_s,_t,u){loc.href=u;loc.search=new URLImpl(u).search}};
  const local={getItem:k=>memory[k]??null,setItem:(k,v)=>{memory[k]=v},removeItem:k=>{delete memory[k]}};
  const win={matchMedia:()=>({matches:true}),confirm:()=>confirm};
  new Function(...Object.keys(engines),'document','window','localStorage','location','history','URL','URLSearchParams','requestAnimationFrame','cancelAnimationFrame',source)(...Object.values(engines),doc,win,local,loc,hist,URLImpl,Params,()=>1,noop);
  return {el,directions,loc,doc,read:()=>JSON.parse(memory[storage]||'null')};
 }
 for(let i=0;i<12;i++){
  const memory={},seed='ui-'+i,layout=i%2?'chambers':'classic',level=i%8+1,url='https://example.test/masmorra.html?seed='+seed+'&level='+level+'&layout='+layout+'&keep=1';
  let b=boot(memory,url);
  ok(b.read().seed===seed&&b.read().layout===layout,'boot');ok(b.loc.search==='?keep=1','canonical '+b.loc.search);
  const base=engines.Arquitetura.generate(seed,level,engines.Masmorra.generate,layout);
  const step=()=>{const save=b.read(),map=engines.Segredos.apply(base,engines.Segredos.build(base),save.opened),d=engines.Perspectiva.hint(map,save.state);const dir=d[0]===1?'right':d[0]===-1?'left':d[1]===1?'down':'up';b.directions[dir].onclick();moves++};
  for(let j=0;j<3;j++)step();
  const before=b.read();b=boot(memory,url);ok(b.read().state.steps===before.state.steps,'reload link');restores++;
  b=boot(memory,'https://example.test/masmorra.html?seed=other',false);ok(b.read().seed===seed&&b.read().state.steps===before.state.steps,'cancel replace');restores++;
  b.el.restart.onclick();ok(b.read().state.steps===before.state.steps,'cancel restart');
  b.el.random.onclick();ok(b.read().seed===seed,'cancel random');
  b.el['mode-3d'].onclick();ok(b.el.board.dataset.mode==='3d','3d');b.el.quality.value='eco';b.el.quality.onchange();ok(b.el.board.width===240,'eco');b.el['mode-map'].onclick();
  let guard=0;while(b.read()&&guard++<base.grid.length*8)step();
  ok(!b.read(),'victory clears active');const rows=JSON.parse(memory['mysite-expedicoes-v1']);ok(rows.length===1&&rows[0].seed===seed,'diary once');
  b.el.seed.value='wrong';b.el.layout.value='classic';if(level<8){b.el.next.onclick();ok(b.read().seed===seed&&b.read().level===level+1&&b.read().layout===layout,'next level')}
  scenarios++;
 }
 return {scenarios,moves,restores};
};
console.log(integration(read('ui'),engines,URL,URLSearchParams));
