'use strict';
const Masmorra = (function factory(){
  const directions=[[0,-1],[1,0],[0,1],[-1,0]];
  function generate(seed, level=1){
    level=Math.max(1,Math.min(8,Math.floor(Number(level)||1)));
    const w=15+2*level,h=11+2*level,start=w+1,grid=Array(w*h).fill(1);
    let s=2166136261; for(const c of String(seed)+"|"+level){s=Math.imul(s^c.charCodeAt(0),16777619)>>>0}
    const random=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)};
    const stack=[start];grid[start]=0;
    while(stack.length){
      const p=stack[stack.length-1],x=p%w,y=Math.floor(p/w);
      const opts=directions.map(([dx,dy])=>[x+2*dx,y+2*dy,dx,dy]).filter(([a,b])=>a>0&&a<w-1&&b>0&&b<h-1&&grid[b*w+a]===1);
      if(!opts.length){stack.pop();continue}
      const [a,b,dx,dy]=opts[random(opts.length)];grid[(y+dy)*w+x+dx]=0;grid[b*w+a]=0;stack.push(b*w+a);
    }
    const neighbors=p=>directions.map(([dx,dy])=>[p%w+dx,Math.floor(p/w)+dy]).filter(([x,y])=>x>=0&&x<w&&y>=0&&y<h&&grid[y*w+x]===0).map(([x,y])=>y*w+x);
    const queue=[start],dist=Array(w*h).fill(-1);dist[start]=0;
    for(let i=0;i<queue.length;i++)for(const q of neighbors(queue[i]))if(dist[q]<0){dist[q]=dist[queue[i]]+1;queue.push(q)}
    const exit=queue[queue.length-1],pool=queue.filter(p=>p!==start&&p!==exit&&dist[p]>3),runes=[];
    for(let i=0;i<3;i++)runes.push(pool.splice(random(pool.length),1)[0]);
    return {w,h,grid,start,exit,runes,seed:String(seed),level};
  }
  function move(map,state,dx,dy){
    if(state.won||Math.abs(dx)+Math.abs(dy)!==1||!Number.isInteger(dx)||!Number.isInteger(dy))return state;
    const x=state.pos%map.w+dx,y=Math.floor(state.pos/map.w)+dy;
    if(x<0||x>=map.w||y<0||y>=map.h)return state;
    const pos=y*map.w+x;if(map.grid[pos]!==0)return state;
    if(pos===map.exit&&state.found.length<map.runes.length)return state;
    const found=map.runes.includes(pos)&&!state.found.includes(pos)?[...state.found,pos]:state.found;
    return {pos,found,steps:state.steps+1,won:pos===map.exit};
  }
  const initial=map=>({pos:map.start,found:[],steps:0,won:false});
  return {generate,move,initial};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Masmorra;
