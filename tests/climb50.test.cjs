/* Execute: node tests/climb50.test.cjs */
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../js/climb50.js'),'utf8');
const create=Function(source+'\nreturn createClimb50;')();
function audit(create){
 let seed=123456789;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},ok=(v,m)=>{if(!v)throw Error(m)};
 const m=create(rand),s=m.s;let prev=s.platforms[0];ok(s.platforms.length>8,'initial generation');for(const b of s.platforms.slice(1)){ok(prev.y-b.y>=83&&prev.y-b.y<=108,'gap');ok(Math.abs(b.x+b.w/2-prev.x-prev.w/2)<=123,'reach');prev=b}
 ok(!m.shoot(false),'locked');s.unlocked=true;s.power=2;s.p.facing=-1;ok(m.shoot(false)&&s.shots[0].vx<0,'left');s.shotWait=0;s.p.ground=false;ok(m.shoot(true)&&s.shots[1].vy<0,'up');s.boss={phase:0,hp:160,maxHp:160,flash:0,pattern:0};m.hurtBoss(200);ok(s.boss.phase===1&&s.boss.hp===160,'first bar');s.boss.flash=0;m.hurtBoss(200);ok(s.boss.phase===2,'second bar');s.boss.flash=0;m.hurtBoss(200);ok(s.status==='playing'&&s.defeated===1&&!s.boss,'victory continues');
 const b=create(rand);b.s.p.hp=2;b.collect({kind:'life'});ok(b.s.p.hp===3,'heal');b.collect({kind:'power'});ok(b.s.power===1,'power');b.s.p.hp=1;b.damagePlayer();ok(b.s.status==='lost','loss');
 let maxAlt=0,wins=0,deaths=0,steps=0,highestPhase=0,unlocks=0,maxObjects=0;for(let run=0;run<25;run++){let m=create(rand),lastJump=false;for(let j=0;j<4000;j++){if(m.s.status!=='playing'){deaths++;m=create(rand);lastJump=false}const st=m.s,p=st.p,next=st.platforms.find(b=>b.id===st.lastPlatform+1),tx=next?next.x+next.w/2:360,dx=tx-(p.x+p.w/2),jump=p.ground&&!lastJump;lastJump=jump;const oldDefeated=st.defeated;m.step(1/60,{left:dx<-8,right:dx>8,jump,up:!p.ground,fire:st.unlocked});wins+=st.defeated-oldDefeated;steps++;maxAlt=Math.max(maxAlt,st.altitude);highestPhase=Math.max(highestPhase,st.boss?.phase||0);if(st.unlocked)unlocks++;maxObjects=Math.max(maxObjects,st.platforms.length+st.enemies.length+st.shots.length+st.threats.length+st.bonuses.length);ok([p.x,p.y,p.vy,st.camera,st.altitude].every(Number.isFinite),'finite');ok(st.platforms.length<50&&st.enemies.length<=10,'bounded');}}
 return {steps,maxAlt,wins,deaths,highestPhase,unlockedSteps:unlocks,maxObjects};
}
console.log(JSON.stringify(audit(create),null,2));
