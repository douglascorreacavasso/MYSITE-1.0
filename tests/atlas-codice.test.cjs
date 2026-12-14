const C=require('../js/atlas-codice.js');
const verify=function verify(C,count=3000){
 let entries=0,checks=0;
 const ok=(v,m)=>{if(!v)throw Error(m)};
 for(let i=0;i<count;i++){
  const raw=Object.create(null);let expected=0;
  for(const r of C.rooms){for(let j=0;j<i%9;j++){raw[r.id+':item-'+j]=true;expected++}raw[r.id+':passo-1-2']=true;raw[r.id+':cena-0']=true;raw[r.id+':false']=false}
  raw['unknown:test']=true;raw['__proto__:x']=true;raw['constructor:x']=true;
  const s=C.summarize(raw);ok(s.total===expected,'contagem');ok(s.rooms===(expected?10:0),'salas');ok(C.summarize(null).total===0&&C.summarize([]).total===0,'dados inválidos');
  const a={version:1,seed:'seed'+i,level:i%8+1,state:{won:false,steps:i}};ok(C.active(a)&&!C.active({...a,level:9})&&!C.active({...a,state:{won:true,steps:i}}),'sessão');
  ok(C.read({getItem(){throw Error('storage')}},'x',42)===42,'storage');ok(C.read({getItem(){return '{bad'}},'x',42)===42,'JSON');
  entries+=Object.keys(raw).length;checks+=6;
 }
 return {count,entries,checks};
};
console.log(verify(C));
