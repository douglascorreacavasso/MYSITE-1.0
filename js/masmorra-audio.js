'use strict';
const AudioMasmorra = (function soundFactory(){
 const sounds={step:[[90,.075,'triangle',.10]],wall:[[58,.11,'triangle',.14]],rune:[[440,.14,'sine',.15],[660,.2,'sine',.12]],door:[[110,.18,'sawtooth',.035],[165,.22,'triangle',.10]],ghost:[[125,.22,'sine',.13],[83,.3,'triangle',.07]],win:[[330,.14,'sine',.13],[440,.14,'sine',.13],[660,.35,'triangle',.11]],event:[[262,.12,'triangle',.10],[392,.18,'sine',.11]],portal:[[196,.22,'sine',.10],[294,.3,'sine',.09]],turn:[[70,.05,'triangle',.045]]};
 function settings(raw){return {enabled:raw?.enabled===true,volume:Number.isFinite(raw?.volume)?Math.max(0,Math.min(100,Math.round(raw.volume))):40,quality:raw?.quality==='eco'?'eco':'normal'}}
 function pan(map,player,target,heading){
  const dx=target%map.w-player%map.w,dy=Math.floor(target/map.w)-Math.floor(player/map.w),axes=[[0,-1],[1,0],[0,1],[-1,0]],f=axes[heading]||axes[0];
  return Math.max(-1,Math.min(1,(-f[1]*dx+f[0]*dy)/3));
 }
 function create(Context){
  let ctx=null,bus=null,enabled=false,volume=.4,ambience=[];
  function stop(){for(const o of ambience){try{o.stop()}catch{}try{o.disconnect()}catch{}}ambience=[]}
  async function configure(raw){
   const s=settings(raw);enabled=s.enabled;volume=s.volume/100;
   if(!enabled){stop();if(bus&&ctx)bus.gain.setValueAtTime(0,ctx.currentTime);return true}
   if(!Context){enabled=false;return false}
   try{
    if(!ctx){ctx=new Context();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)}
    await ctx.resume();if(!enabled)return true;
    bus.gain.setValueAtTime(volume*.6,ctx.currentTime);
    if(!ambience.length){for(const f of [48,72.1]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.025;o.connect(g);g.connect(bus);o.start();ambience.push(o)}}
    return true;
   }catch{enabled=false;stop();return false}
  }
  function play(name,position=0){
   if(!enabled||!ctx||ctx.state!=='running'||!sounds[name])return false;
   let t=ctx.currentTime;
   for(const [freq,duration,type,amplitude] of sounds[name]){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amplitude,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);let p=null;if(ctx.createStereoPanner){p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,position));g.connect(p);p.connect(bus)}else g.connect(bus);
    o.onended=()=>{o.disconnect();g.disconnect();if(p)p.disconnect()};o.start(t);o.stop(t+duration+.015);t+=duration*.55;
   }return true
  }
  return {configure,play,stop};
 }
 return {settings,pan,create,sounds};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AudioMasmorra;
