/* MYSITE V5.17 — adaptive procedural score, no samples or dependencies. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const scales=[[0,1,3,6,7,10],[0,2,3,5,7,8,11],[0,1,4,5,7,8,10],[0,2,3,6,7,9,10],[0,1,5,6,7,11],[0,2,3,5,6,8,10],[0,1,3,5,7,8,10],[0,2,4,6,7,9,11]];
function scorePlan517(s,beat){
 const a=s.architecture||{family:0,genes:Array(9).fill(.5)},G=a.genes,kind=a.family%8,phase=s.boss?(s.boss.phase||0)+1:0,low=s.p.hp<=2,scale=scales[kind],rootNote=33+Math.floor(G[0]*9),hz=n=>440*Math.pow(2,(n-69)/12),pattern=beat%8,degree=(Math.floor(G[1]*scale.length)+Math.floor(beat/2)*(1+Math.floor(G[2]*3)))%scale.length;
 const tempo=clamp(52+Math.floor(G[3]*25)+phase*12+(low?8:0),52,119),interval=60/tempo,notes=[];
 if(pattern%4===0)notes.push({f:hz(rootNote),d:interval*3.4,v:.095,type:'sine',cut:330});
 if(pattern%2===0)notes.push({f:hz(rootNote+12+scale[degree]),d:interval*1.75,v:.046,type:kind===4?'triangle':'sine',cut:780});
 if(pattern===3||pattern===7||phase>=2&&pattern%2===1)notes.push({f:hz(rootNote+24+scale[(degree+2)%scale.length]),d:interval*.7,v:.028,type:'triangle',cut:1250});
 if(phase||low)notes.push({f:phase>=2?48+pattern%2*8:55,d:.20,v:low?.075:.055,type:'sine',cut:180});
 if(phase===3&&pattern%2===0)notes.push({f:hz(rootNote+scale[(degree+1)%scale.length]+7),d:interval*.85,v:.027,type:'triangle',cut:520});
 return {interval,notes,signature:[kind,rootNote,tempo,degree,phase,low?1:0].join(':')};
}
function createClimbAudio517(ac){
 const master=ac.createGain(),compressor=ac.createDynamicsCompressor(),effects=ac.createGain(),music=ac.createGain();
 master.gain.value=.82;effects.gain.value=1;music.gain.value=.78;
 compressor.threshold.value=-17;compressor.knee.value=14;compressor.ratio.value=5;compressor.attack.value=.006;compressor.release.value=.23;
 effects.connect(master);music.connect(master);master.connect(compressor);compressor.connect(ac.destination);
 const voices=new Set();let next=0,beat=0,playing=false,region=-1,cueCount=0,peak=0;
 function endVoice(v){if(!voices.delete(v))return;try{v.o.disconnect();v.filter.disconnect();v.g.disconnect()}catch{}}
 function stopScore(){playing=false;next=0;beat=0;region=-1;for(const v of [...voices]){try{v.o.stop(ac.currentTime)}catch{}endVoice(v)}}
 function note(n,at){if(voices.size>=12)return;const o=ac.createOscillator(),filter=ac.createBiquadFilter(),g=ac.createGain(),v={o,filter,g};voices.add(v);peak=Math.max(peak,voices.size);o.type=n.type;o.frequency.setValueAtTime(n.f,at);filter.type='lowpass';filter.frequency.value=n.cut;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(n.v,at+Math.min(.14,n.d*.35));g.gain.exponentialRampToValueAtTime(.0001,at+n.d);o.connect(filter).connect(g).connect(music);o.onended=()=>endVoice(v);o.start(at);o.stop(at+n.d+.025);}
 function tick(s,enabled){if(!enabled||ac.state!=='running'){if(playing||voices.size)stopScore();return}const now=ac.currentTime;if(!playing||region!==s.realm){stopScore();playing=true;region=s.realm;next=now+.02}
  // Never catch up a queue of missed beats after an inactive tab or stalled frame.
  if(next<now-.2)next=now+.02;if(now+.06<next)return;
  const at=Math.max(now+.006,next),plan=scorePlan517(s,beat++);for(const n of plan.notes)note(n,at);cueCount++;next=at+plan.interval;
 }
 return {effects,tick,stopScore,stats:()=>({voices:voices.size,peak,cues:cueCount,playing})};
}
root.scorePlan517=scorePlan517;root.createClimbAudio517=createClimbAudio517;
})(globalThis);
