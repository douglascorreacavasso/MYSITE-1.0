/* MYSITE V5.0 — motor independente de escalada. */
function createClimb50(random=Math.random){
 const W=720,H=900,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+random()*(b-a),over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const s={W,H,time:0,camera:0,altitude:0,level:0,score:0,kills:0,power:0,unlocked:false,status:'playing',platforms:[],enemies:[],shots:[],threats:[],bonuses:[],boss:null,events:[],nextSpawn:4,nextId:0,lastPlatform:0,empty:0,shotWait:0,jumpHeld:false};
 const p=s.p={x:346,y:772,w:28,h:38,vx:0,vy:0,hp:5,maxHp:5,facing:1,ground:false,inv:0};
 const emit=(name)=>{s.events.push(name);if(s.events.length>40)s.events.shift()};
 function generate(){
  while(s.platforms[s.platforms.length-1].y>s.camera-200){
   const prev=s.platforms[s.platforms.length-1],i=++s.nextId,w=140+(i%3)*18;
   const x=clamp(prev.x+prev.w/2-w/2+rnd(-122,122),22,W-w-22);
   const b={id:i,x,y:prev.y-rnd(83,108),w,h:20,style48:i%4,spike:false};s.platforms.push(b);
   if(i>2&&(random()<.29||s.empty>=4)){s.empty=0;s.bonuses.push({x:x+w/2-10,y:b.y-25,w:20,h:22,kind:random()<.44?'life':'power',platform:i});}else s.empty++;
  }
 }
 s.platforms.push({id:0,x:0,y:810,w:W,h:35,style48:-1,spike:false});generate();
 function difficulty(){return 1+Math.floor(s.altitude/550)+(s.boss?.phase||0)*3}
 function damagePlayer(){if(p.inv>0||s.status!=='playing')return;p.hp=Math.max(0,p.hp-1);p.inv=1.65;emit('hurt');if(!p.hp){s.status='lost';emit('lost')}}
 function collect(b){if(b.kind==='life'){p.hp=Math.min(p.maxHp,p.hp+1);emit('life')}else{s.power=Math.min(15,s.power+1);emit('power')}s.score+=50;}
 function createBoss(){s.boss={x:W/2-86,y:s.camera+105,w:172,h:126,phase:0,hp:160,maxHp:160,attack:3,flash:0,age:0};emit('boss')}
 function hurtBoss(d){const b=s.boss;if(!b||s.status!=='playing'||b.flash>0)return;b.hp=Math.max(0,b.hp-d);b.flash=.12;emit('bossHit');if(!b.hp){if(b.phase===2){s.status='won';s.score+=5000;emit('won')}else{b.phase++;b.hp=b.maxHp;b.attack=1.7;b.flash=.85;s.score+=1000;emit('phase')}}}
 function shoot(up){if(!s.unlocked||s.shotWait>0||s.status!=='playing')return false;s.shotWait=.28;const vertical=up&&!p.ground;s.shots.push({x:p.x+p.w/2-6,y:p.y+p.h/2-6,w:12,h:12,vx:vertical?0:p.facing*760,vy:vertical?-830:0,ttl:1.6,damage:8+s.power*2});emit('shot');return true}
 function spawnEnemy(){const k=Math.floor(random()*3),side=random()<.5?-1:1,maxHp=14+Math.min(30,difficulty()*3)+k*4; s.enemies.push({x:side<0?-48:W+5,y:clamp(p.y+rnd(-185,75),s.camera+250,s.camera+H-60),w:44+k*5,h:38,kind:k,variant49:Math.floor(random()*2),side,age:0,hp:maxHp,maxHp,delay:.85,dir:side<0?1:-1});}
 function step(dt,input={}){
  if(s.status!=='playing')return;dt=clamp(dt,0,1/30);s.time+=dt;s.events.length=0;p.inv=Math.max(0,p.inv-dt);s.shotWait=Math.max(0,s.shotWait-dt);
  const dir=Number(!!input.right)-Number(!!input.left);if(dir)p.facing=dir;p.vx=dir*300;
  if(input.jump&&!s.jumpHeld&&p.ground){p.vy=-715;p.ground=false;emit('jump')}s.jumpHeld=!!input.jump;
  if(input.fire)shoot(!!input.up||!!input.jump);
  const oldY=p.y;p.x=clamp(p.x+p.vx*dt,0,W-p.w);p.vy+=1450*dt;p.y+=p.vy*dt;p.ground=false;
  if(p.vy>=0){let landing=null;for(const b of s.platforms){if(oldY+p.h<=b.y+.5&&p.y+p.h>=b.y&&p.x+p.w>b.x&&p.x<b.x+b.w&&(!landing||b.y<landing.y))landing=b}if(landing){p.y=landing.y-p.h;p.vy=0;p.ground=true;s.lastPlatform=landing.id}}
  s.altitude=Math.max(s.altitude,772-p.y);s.level=difficulty();s.camera=Math.min(s.camera,p.y-H*.62);generate();
  s.platforms=s.platforms.filter(b=>b.y<s.camera+H+550||b.id===s.lastPlatform);
  if(p.y>s.camera+H+100){damagePlayer();if(s.status!=='playing')return;const b=s.platforms.filter(b=>b.y>=s.camera+H*.48&&b.y<s.camera+H*.86).sort((a,b)=>b.y-a.y)[0]||s.platforms.find(b=>b.id===s.lastPlatform);if(b){p.x=clamp(b.x+b.w/2-p.w/2,0,W-p.w);p.y=b.y-p.h;p.vy=0;p.ground=true;s.lastPlatform=b.id;}}
  if(!s.unlocked&&s.altitude>=260){s.unlocked=true;s.power=Math.max(1,s.power);emit('unlock')}
  if(!s.boss&&s.altitude>=420)createBoss();
  if(s.boss){const b=s.boss;b.age+=dt;b.flash=Math.max(0,b.flash-dt);b.x=W/2-b.w/2+Math.sin(b.age*(.55+b.phase*.23))*Math.min(195,100+b.phase*45);b.y=s.camera+90+Math.sin(b.age*1.3)*14;
   b.attack-=dt;if(b.attack<=0){b.attack=[3.7,2.65,1.75][b.phase];const n=1+b.phase;for(let i=0;i<n;i++){const dx=p.x+p.w/2-(b.x+b.w/2),dy=p.y+p.h/2-(b.y+b.h),a=Math.atan2(dy,dx)+(i-(n-1)/2)*.28; s.threats.push({x:b.x+b.w/2-9,y:b.y+b.h-5,w:18,h:18,vx:Math.cos(a)*(170+b.phase*48),vy:Math.sin(a)*(170+b.phase*48),ttl:4,delay:.72})}emit('warning')}}
  s.nextSpawn-=dt;if(s.nextSpawn<=0){if(s.enemies.length<10)spawnEnemy();s.nextSpawn=Math.max(.85,3.6/(1+(difficulty()-1)*.19))+rnd(.15,.65)}
  for(const b of s.enemies){b.age+=dt;if(b.age<b.delay)continue;const speed=Math.min(230,105+difficulty()*9),dx=p.x-b.x,dy=p.y-b.y;if(b.kind===1){b.x+=b.dir*speed*.86*dt;}else{const d=Math.max(1,Math.hypot(dx,dy));b.x+=dx/d*speed*dt;b.y+=(dy/d*speed+(b.kind===2?Math.sin(b.age*7)*55:0))*dt;}if(over(p,b))damagePlayer();}
  for(const q of s.threats){q.ttl-=dt;if(q.delay>0){q.delay-=dt;continue}q.x+=q.vx*dt;q.y+=q.vy*dt;if(over(p,q)){damagePlayer();q.ttl=0}}
  if(s.status!=='playing')return;
  for(const q of s.shots){q.ttl-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.ttl<=0)continue;const b=s.enemies.find(b=>b.hp>0&&b.age>=b.delay&&over(q,b));if(b){b.hp-=q.damage;q.ttl=0;if(b.hp<=0){s.kills++;s.score+=100;emit('kill');if(random()<.08)s.bonuses.push({x:clamp(b.x,0,W-20),y:b.y,w:20,h:22,kind:random()<.5?'life':'power',ttl:9});}continue}if(s.boss&&over(q,s.boss)){hurtBoss(q.damage);q.ttl=0}}
  s.enemies=s.enemies.filter(b=>b.hp>0&&b.age<15&&b.x>-100&&b.x<W+100&&b.y>s.camera-250&&b.y<s.camera+H+250);
  s.shots=s.shots.filter(q=>q.ttl>0&&q.x>-30&&q.x<W+30&&q.y>s.camera-160&&q.y<s.camera+H+160);s.threats=s.threats.filter(q=>q.ttl>0&&q.y<s.camera+H+200&&q.x>-100&&q.x<W+100);
  if(s.status!=='playing')return;
  s.bonuses=s.bonuses.filter(b=>{if(b.ttl!==undefined)b.ttl-=dt;if(over(p,b)){collect(b);return false}return b.y<s.camera+H+180&&(b.ttl===undefined||b.ttl>0)});s.level=difficulty();
 }
 return {s,step,shoot,hurtBoss,damagePlayer,collect,generate};
}
