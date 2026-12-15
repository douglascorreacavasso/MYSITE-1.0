const E=require('../js/masmorra-procedural.js'),A=require('../js/masmorra-arquitetura.js'),X=require('../js/masmorra-perspectiva.js'),B=require('../js/masmorra-abismo.js')(E,A),V=require('../js/masmorra-abismo-visao.js')(X);
const verify=function verify(V,B,E,n=500){
 const ok=(v,m)=>{if(!v)throw Error(m)};let scenes=0,rays=0,sprites=0,commands=0;
 for(let i=0;i<n;i++){const ms=B.maps('view-'+i);for(let f=0;f<3;f++){const m=ms[f],p=i%2?m.start:m.runes[0],s={...E.initial(m),pos:p,found:p===m.start?[]:[p]};const h=V.facing(m,p);ok(m.grid[p+[ -m.w,1,m.w,-1][h]]===0,'facing');
 for(let a=0;a<4;a++){const W=i%2?240:480,H=W*5/8,view=V.scene(m,s,a,W,H,f);ok(view.columns.length===W,'columns');for(const r of view.columns){ok(Number.isFinite(r.depth)&&r.depth>0&&r.height>0&&r.height<=H*3&&r.u>=0&&r.u<1,'ray');rays++}for(const o of view.sprites){ok(o.depth>0&&o.size>0&&Number.isFinite(o.x)&&o.x+o.size/2>0&&o.x-o.size/2<W,'sprite');sprites++}scenes++;
 for(const d of ['up','right','down','left']){const c=V.command('3d',a,d);ok(c.heading>=0&&c.heading<4&&((d==='left'||d==='right')?c.delta===null:Math.abs(c.delta[0])+Math.abs(c.delta[1])===1),'command');commands++}
 }}
 }
 ok(V.restore(null,true).quality==='eco'&&V.restore({quality:'normal'},true).quality==='normal','quality');
 ok(V.restore({headings:[4,-1,2]}).headings.join(',')==='0,0,2','sanitize');
 return {scenes,rays,sprites,commands};
};
console.log(verify(V,B,E));
