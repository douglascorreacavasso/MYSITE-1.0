const Q=require('../js/atlas-rotas.js'),P=require('../js/masmorra-progresso.js');
const verify=function verify(Q,P,n=2048){
 const ok=(x,m)=>{if(!x)throw Error(m)};let evaluated=0,completed=0;
 for(let i=0;i<n;i++){
  const raw={};for(let j=0;j<4;j++)raw['catacumbas:selo47-'+j]=!!(i&(1<<j));
  const toggles=['biblioteca:diario44-4','biblioteca:arquivo47','jardim:estufa-aberta','herbario:livro-aberto','grimorio:livro-aberto','bestiario:livro-aberto','relogio:centro'];
  toggles.forEach((k,j)=>raw[k]=!!(i&(1<<(j+4))));
  raw['jardim:flor-1']=true;raw['jardim:cultivar44-2']=true;raw['alquimia:formula41-falso']='true';raw['alquimia:formula41-']=true;raw['automatos:pequeno-0']=true;
  const history=i%2?[{seed:'abc',level:1,steps:10,portals:i%3===0?1:0}]:[];
  const s=Q.evaluate(raw,P.summarize(history));ok(s.length===5,'routes');
  ok(s[0].done===((i&63)===63),'archive');ok(s[1].done===((i&192)===192),'garden');ok(!s[2].done,'invalid formula');
  ok(s[3].done===((i&1792)===1792),'time');ok(s[4].done===(i%2===1&&i%3===0),'depth');
  for(const r of s){ok(r.current<=r.total&&r.done===r.tasks.every(t=>t.done),'totals');evaluated++;completed+=Number(r.done)}
 }
 const empty=Q.evaluate(null,P.summarize(null));ok(empty.every(r=>r.current===0&&!r.done),'empty');
 const all={};for(const r of Q.routes)for(const t of r.tasks){for(const k of t.keys||[])all[k]=true;for(let j=0;j<t.total&&t.prefixes;j++)all[t.prefixes[0]+j]=true}
 ok(Q.evaluate(all,P.summarize([{seed:'x',level:1,steps:5,portals:1}])).every(r=>r.done),'all');
 return {scenarios:n,evaluated,completed};
};
console.log(verify(Q,P));
