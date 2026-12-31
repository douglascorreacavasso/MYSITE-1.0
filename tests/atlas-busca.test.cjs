const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'),assert=require('node:assert/strict');
const root=fs.existsSync(path.resolve(__dirname,'../atlas.html'))?path.resolve(__dirname,'..'):__dirname;
const html=fs.readFileSync(path.join(root,'atlas.html'),'utf8'),src=fs.readFileSync(path.join(root,'js/atlas-busca.js'),'utf8');
const range=html.match(/<div class="directory"[^>]*>([\s\S]*?)<\/div>/i)[1];
class Element {
 constructor(text='',hidden=false){this.textContent=text;this.hidden=hidden;this.value='';this.events={};this.focused=false}
 addEventListener(type,fn){this.events[type]=fn}
 fire(type,props={}){this.events[type]?.({preventDefault(){},...props})}
 focus(){this.focused=true}
}
const links=[...range.matchAll(/<a\s[^>]*>(.*?)<\/a>/g)].map(m=>new Element(m[1].replace(/<[^>]*>/g,'')));
const elements={};for(const [,id] of html.matchAll(/id="(destination-[^"]+)"/g))elements[id]=new Element();
if(elements['destination-directory'])elements['destination-directory'].querySelectorAll=()=>links;
const document={getElementById:i=>elements[i]||null,querySelectorAll:()=>links};
const window=new Element();
vm.runInNewContext(src,{document,window});
const field=elements['destination-search'];const visible=()=>links.filter(x=>!x.hidden).length;
const set=v=>{field.value=v;field.fire('input')};let tests=0,failed=0;
function check(name,fn){try{fn();console.log('OK',name);tests++}catch(e){console.log('FAIL',name,e.message);tests++;failed++}}
check('24 initial',()=>assert.equal(visible(),24));
check('accents',()=>{set('SANTUARIO');assert.equal(visible(),1)});
check('AND',()=>{set('galeria original');assert.equal(visible(),1)});
check('OR comma',()=>{set('biblioteca, galeria');assert.equal(visible(),4)});
check('OR semicolon',()=>{set('masmorra;herbario');assert.equal(visible(),2)});
check('punctuation normalization',()=>{set('catacumbas-3d');assert.equal(visible(),1)});
check('punctuation-only clears filter',()=>{set('...');assert.equal(visible(),24)});
check('empty feedback',()=>{set('xyz-nao-existe');assert.equal(visible(),0);assert.equal(elements['destination-empty'].hidden,false)});
check('clear and focus',()=>{set('biblioteca');elements['destination-clear'].fire('click');assert.equal(field.value,'');assert.equal(visible(),24);assert.equal(field.focused,true)});
check('escape clear',()=>{set('biblioteca');field.fire('keydown',{key:'Escape'});assert.equal(field.value,'');assert.equal(visible(),24)});
check('pageshow after bfcache',()=>{set('xyz-nao-existe');field.value='grimorio';window.fire('pageshow');assert.equal(visible(),1);assert.ok(links.find(x=>x.textContent.includes('Grimório')&&!x.hidden))});
console.log(JSON.stringify({tests,passed:tests-failed,failed,method:'Node VM DOM test doubles from actual Atlas markup'}));process.exitCode=failed?1:0;
