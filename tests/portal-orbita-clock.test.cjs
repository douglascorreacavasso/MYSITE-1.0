const fs=require('node:fs'),path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'../js/portal-v520.js'),'utf8');
const factory=new Function(js.slice(js.indexOf('const orbitClock ='),js.indexOf('\nconst orbit=orbitClock'))+';return orbitClock')();
const verify=function verifyClock(factory){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let cases=0,draws=0;
 for(let i=0;i<2000;i++){
  let id=0,t=0;const frames=new Map(),timers=new Map(),calls=[];
  const clock=factory(fn=>{frames.set(++id,fn);return id},n=>frames.delete(n),(fn,ms)=>{assert(ms===120,'timeout');timers.set(++id,fn);return id},n=>timers.delete(n),()=>t,x=>calls.push(x));
  clock.schedule();const first=[...frames.values()][0],backup=[...timers.values()][0];t+=i%2?120:16;
  if(i%2){backup();first()}else{first();backup()}
  assert(calls.length===1&&calls[0]===t,'exactly one winner');assert(!frames.size&&!timers.size,'cleanup');draws++;
  clock.schedule();const stale=[...frames.values(),...timers.values()];clock.stop();stale.forEach(fn=>fn());assert(calls.length===1,'cancelled callbacks');assert(!frames.size&&!timers.size,'cancel cleanup');
  clock.schedule();const obsolete=[...frames.values(),...timers.values()];clock.schedule();obsolete.forEach(fn=>fn());assert(frames.size===1&&timers.size===1,'no lost current frame');t+=120;[...timers.values()][0]();assert(calls.length===2&&calls[1]===t,'restarted');draws++;cases++;
 }
 return {cases,draws};
};
console.log(verify(factory));
