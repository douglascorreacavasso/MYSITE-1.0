(()=>{'use strict';
function make(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function refresh(){let storage;try{storage=window.localStorage}catch{}
 const raw=Codice.read(storage,'mysite-v22-discoveries',{}),history=Codice.read(storage,'mysite-expedicoes-v1',[]),s=Codice.summarize(raw);
 document.getElementById('codice-summary').textContent=s.total+' descobertas registradas · '+s.rooms+'/10 ambientes com registros';
 document.querySelectorAll('[data-discovery]').forEach(e=>{e.textContent='Descobertas: '+(s.counts[e.dataset.discovery]||0)});
 document.getElementById('resume-expedition').textContent=Codice.active(Codice.read(storage,'mysite-expedicao-ativa-v1',null))?'Retomar expedição':'Explorar a masmorra';
 const archive=ConquistasAbismo.clean(Codice.read(storage,ConquistasAbismo.key,null)),titles=document.getElementById('abyss-title-list');titles.replaceChildren();document.getElementById('abyss-title-summary').textContent=archive.earned.length+'/'+ConquistasAbismo.titles.length+' títulos conquistados';
 for(const t of ConquistasAbismo.titles){const earned=archive.earned.includes(t.id),card=make('article',null,'codice-card'+(earned?' route-earned':''));card.dataset.title=t.id;card.append(make('h3',(earned?'✓ ':'○ ')+t.name),make('p',t.description),make('p',earned?'Conquistado':'A descobrir','route-reward'));titles.append(card)}
 const routes=Rotas.evaluate(raw,Progresso.summarize(history)),container=document.getElementById('route-cards');
 document.getElementById('route-summary').textContent=routes.filter(r=>r.done).length+'/'+routes.length+' rotas concluídas';
 container.replaceChildren();
 for(const r of routes){const card=make('article',null,'codice-card route-card'+(r.done?' route-earned':''));card.dataset.route=r.id;card.append(make('h3',r.name),make('p',r.current+'/'+r.total+' objetivos contabilizados','codice-count'));
 const meter=make('progress');meter.max=r.total;meter.value=r.current;meter.setAttribute('aria-label','Progresso: '+r.name);card.append(meter);
 const list=make('ul',null,'route-tasks');for(const t of r.tasks){const li=make('li',null,t.done?'route-done':'');const link=make('a',t.label+' · '+t.current+'/'+t.total);link.href=t.href;li.append(make('span',t.done?'✓ ':'○ '),link);list.append(li)}card.append(list);
 card.append(make('p',r.done?'Título: '+r.reward:'Título a descobrir', 'route-reward'));if(r.done)card.append(make('p',r.lore));container.append(card)}
}
refresh();window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh)})();