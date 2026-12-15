const S=require('../js/masmorra-abismo-escadas.js');
const verify=function verify(S){
 const ok=(v,m)=>{if(!v)throw Error(m)};let meshes=0,frames=0,polygons=0,vertices=0;
 for(const dir of ['up','down']){const g=S.mesh(dir),sign=dir==='up'?1:-1,treads=g.filter(f=>f.kind==='tread'),risers=g.filter(f=>f.kind==='riser');ok(treads.length===S.steps&&risers.length===S.steps,'stairs');for(let i=0;i<S.steps;i++){const t=treads[i].points,r=risers[i].points;ok(t[2][2]===r[1][2]&&t[2][1]===r[1][1]&&Math.abs(r[2][1]-r[1][1]-sign*S.rise/S.steps)<1e-10,'joined step');if(i+1<S.steps)ok(r[2][1]===treads[i+1].points[0][1]&&r[2][2]===treads[i+1].points[0][2],'no gap')}meshes++;
 for(const w of [240,480])for(let i=0;i<=120;i++){const f=S.frame(dir,i*S.duration/120,w,w*5/8,g);ok(f.done===(i===120)&&f.faces.length>0,'frame');let prev=Infinity;for(const p of f.faces){ok(p.depth<=prev&&p.depth>=.22&&p.points.length>=3,'depth');prev=p.depth;for(const v of p.points){ok(v.every(Number.isFinite),'finite');vertices++}polygons++}frames++}}
 ok(S.clip([[0,0,-1],[1,0,-2],[0,1,-3]]).length===0,'behind camera');
 return {meshes,frames,polygons,vertices};
};
console.log(verify(S));
