const P=require('../js/masmorra-progresso.js');
const verify=function verify(P,count=2500){
 let records=0,visits=0;
 const ok=(v,m)=>{if(!v)throw Error(m)};
 for(let i=0;i<count;i++){
  const history=Array.from({length:i%105},(_,j)=>({seed:'s'+j,level:j%8+1,steps:j+1,layout:j%2?'chambers':'classic',secrets:j%5,artifacts:j%4,portals:j%3,date:'2026-01-01'}));
  const clean=P.clean([null,{seed:'bad',level:99,steps:0},...history]);const s=P.summarize(clean);
  ok(s.wins===Math.min(history.length,100),'histórico');ok(s.seeds===s.wins,'sementes');ok(s.achievements.length===7,'conquistas');ok(s.achievements.find(a=>a.id==='first').earned===(history.length>0),'primeira');ok(s.achievements.find(a=>a.id==='depth').earned===(history.length>=8),'nível');ok(s.achievements.find(a=>a.id==='collector').earned===(history.length>=4),'artefatos');ok(JSON.stringify(P.clean(clean))===JSON.stringify(clean),'idempotência');records+=clean.length;
  const w={portals:[{p:10,href:'biblioteca.html'},{p:20,href:'jardim.html'}]};
  let v=P.restoreVisits(['https://invalid.test','biblioteca.html','biblioteca.html'],w);ok(v.length===1,'sanitização');
  v=P.visit(v,w,20);ok(v.length===2,'visita');ok(P.visit(v,w,20).length===2,'sem duplicação');ok(P.visit(v,w,99).length===2,'sem portal');visits+=4;
  const obj=P.objectives({found:[1,2,3],won:true},['a','b','c'],[1],[1,2],v,w);ok(obj[0].current===3&&obj[3].current===2&&obj[4].current===1,'missões');
 }
 return {count,records,visits};
};
console.log(verify(P));
