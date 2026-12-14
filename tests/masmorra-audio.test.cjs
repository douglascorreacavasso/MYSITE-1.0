const S=require('../js/masmorra-audio.js');
const verify=async function verify(S){
 const ok=(v,m)=>{if(!v)throw Error(m)};
 let nodes=0,starts=0,stops=0,panChecks=0;
 const param=()=>({value:0,setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){if(v<=0)throw Error('gain');this.value=v}});
 class FakeContext{
  constructor(){this.currentTime=0;this.state='suspended';this.destination={}}
  async resume(){this.state='running'}
  createGain(){return {gain:param(),connect(){},disconnect(){}}}
  createStereoPanner(){return {pan:param(),connect(){},disconnect(){}}}
  createOscillator(){nodes++;return {frequency:param(),connect(){},disconnect(){},start(){starts++},stop(){stops++}}}
 }
 for(let i=0;i<2000;i++){const m={w:31},p=15*31+15,t=(i%31)*31+(i*7%31);for(let h=0;h<4;h++){const a=S.pan(m,p,t,h),b=S.pan(m,p,t,(h+2)%4);ok(a>=-1&&a<=1&&Math.abs(a+b)<1e-9,'pan');panChecks++}const s=S.settings({volume:i-1000,enabled:i%2===0,quality:i%2?'eco':'wrong'});ok(s.volume>=0&&s.volume<=100,'settings')}
 const a=S.create(FakeContext);ok(!a.play('step'),'silent default');ok(await a.configure({enabled:true,volume:50}),'enable');for(const key of Object.keys(S.sounds))ok(a.play(key,.5),'play '+key);const before=nodes;await a.configure({enabled:true,volume:10});ok(nodes===before,'no duplicate ambience');await a.configure({enabled:false});ok(!a.play('step'),'mute');ok(stops===starts,'all nodes stopped or scheduled');ok(!await S.create(null).configure({enabled:true}),'unsupported');
 return {panChecks,settings:2000,soundTypes:Object.keys(S.sounds).length,nodes,starts,stops};
};
verify(S).then(console.log).catch(e=>{console.error(e);process.exitCode=1});
