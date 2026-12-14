'use strict';
const Sessao = (function sessionFactory(){
 function request(params){return {explicit:['seed','level','layout'].some(k=>params.has(k)),seed:(params.get('seed')||'limiar').slice(0,64).trim()||'limiar',level:/^[1-8]$/.test(params.get('level')||'')?Number(params.get('level')):1,layout:params.get('layout')==='chambers'?'chambers':'classic'}}
 function matches(raw,q){return !q.explicit||!!raw&&raw.seed===q.seed&&raw.level===q.level&&(raw.layout==='chambers'?'chambers':'classic')===q.layout}
 function stripQuery(url,URLType=URL){const u=new URLType(url);for(const k of ['seed','level','layout'])u.searchParams.delete(k);return u.href}
 function canReplace(raw,q){return !!raw&&raw.state?.won===false&&raw.state.steps>0&&!matches(raw,q)}
 return {request,matches,stripQuery,canReplace};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Sessao;
