(()=>{'use strict';
const field=document.getElementById('destination-search');
const directory=document.getElementById('destination-directory');
const count=document.getElementById('destination-count');
const clear=document.getElementById('destination-clear');
const empty=document.getElementById('destination-empty');
if(!field||!directory||!count||!clear||!empty)return;
const links=[...directory.querySelectorAll('a')];
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\p{P}\p{S}]+/gu,' ').trim();
const records=links.map(link=>({link,text:normalize(link.textContent)}));
function filter(){
 const groups=field.value.split(/[,;]+/).map(s=>normalize(s).split(/\s+/).filter(Boolean)).filter(g=>g.length);
 let n=0;
 for(const {link,text} of records){
  const match=!groups.length||groups.some(group=>group.every(word=>text.includes(word)));
  link.hidden=!match;if(match)n++;
 }
 count.textContent=n+' de '+links.length+' destinos';
 empty.hidden=n!==0;
 clear.hidden=field.value.length===0;
}
function reset(){field.value='';filter();field.focus()}
field.addEventListener('input',filter);
field.addEventListener('keydown',e=>{if(e.key==='Escape'&&field.value){e.preventDefault();reset()}});
clear.addEventListener('click',reset);
window.addEventListener('pageshow',filter);
filter();
})();
