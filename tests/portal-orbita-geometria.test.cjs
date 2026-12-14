const fs=require('node:fs');const js=fs.readFileSync(require('node:path').join(__dirname,'../js/portal-v520.js'),'utf8');const geom=js.slice(js.indexOf('function geometry('),js.indexOf('\nfunction load()'));const verify=function verify(geom){
 const ok=(v,m)=>{if(!v)throw Error(m)};let frames=0,triangles=0;
 const style=()=>({setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}});
 const el=()=>({style:style(),setAttribute(k,v){this[k]=v},querySelector(){return null}});
 const entries=Array.from({length:17},()=>({a:el(),plane:el(),label:el(),outline:el()}));
 const nav={clientWidth:320,clientHeight:568,style:style(),dataset:{},classList:{toggle(){}}},svg=el(),guide=el(),pages51={};
 const factory=new Function("nav","svg","guide","pages51","entries","document","liveButton","requestAnimationFrame",`let open=true,navigating=false,keyboard514=false,paused=false,holdPointer=null,phase=0,lastOrbit=0,lastPaint=-Infinity,start=0,raf=0;const reduced=()=>false,compact51=()=>true,poly=pts=>'polygon('+pts.map(p=>p.join(' ')).join(',')+')';${geom};return {geometry,pause:v=>paused=v,phase:()=>phase}`);
 const g=factory(nav,svg,guide,pages51,entries,{hidden:false},{hidden:true},()=>1);
 for(const [w,h] of [[320,568],[360,640],[390,844],[430,932],[844,390],[768,1024],[1024,768]]){
  nav.clientWidth=w;nav.clientHeight=h;
  for(let j=0;j<360;j++){g.geometry(1000+frames*34,false);frames++;for(const q of entries){const l=parseFloat(q.a.style.left),t=parseFloat(q.a.style.top),ww=parseFloat(q.a.style.width),hh=parseFloat(q.a.style.height);ok(ww>0&&hh>0&&ww<w&&hh<h,'bounded');ok(q.pts.every(([x,y])=>x>=0&&x<=w&&y>=0&&y<=h&&x>=l&&x<=l+ww&&y>=t&&y<=t+hh),'bounds');triangles++}}
  const p=g.phase();g.pause(true);g.geometry(1000+frames*34,false);ok(g.phase()===p,'pause continuity');g.pause(false);g.geometry(1034+frames*34,false);ok(g.phase()>=p&&g.phase()-p<.01,'resume continuity');
 }
 // Slow rendering must still advance at the intended rate (within bounded catch-up).
 const t=1000+frames*34+100;
 g.geometry(t,false);
 const slowStart=g.phase();
 for(let j=1;j<=4;j++)g.geometry(t+j*200,false);
 ok(Math.abs(g.phase()-slowStart-800*.00012)<1e-8,'slow-frame rate');
 const p2=g.phase();g.geometry(t+800+5000,false);
 ok(Math.abs(g.phase()-p2-250*.00012)<1e-8,'bounded catch-up');
 return {frames,triangles,slowFrameChecks:5};
};console.log(verify(geom));
