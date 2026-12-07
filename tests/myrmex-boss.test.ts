import {test} from 'node:test';import assert from 'node:assert/strict';
import {createRival,hitRival,tickRival,beginMyrmex,myrmexTelegraph,myrmexPosts,pickPost,setPost,killRivalDrones} from '../src/rival.ts';import type {Rival,RivalEnv,MPost} from '../src/rival.ts';
import {createBuildings} from '../src/rules.ts';
import {CONFIG as C,CAMPAIGN as P,MYRMEX_BOSS as MB,BELIAL_BOSS as BB,EIFFEL} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {CAMPAIGN,KAIJU,PERMANENT_KEY,emptyPermanent} from '../src/campaign.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
// Myrmex as a boss (PAR rework card 5): the air. He stands on posts (a level's perches, else roofs, else the sky), hops between them, stings down onto the
// kaiju up close, throws Venom Bombs that leave poison clouds at range, and once per fight plants for The Swarm. Poison on the kaiju is damage over time.
// Pure checks first (tickRival is a function of the rival, the kaiju's box, the buildings and the world's `env`), then the real loop at Tour Eiffel,
// in Free Play (on the Empire State's ledges too) and in the old Sydney arena (syd-classic).
const W=5000,pw=48,ph=69,player=(cx:number,lift=0)=>({x:cx-pw/2,y:C.ground-ph-lift,w:pw,h:ph});
type Hit={damage:number,strength:number,direction:number};
const air=(cx:number):MPost=>({x0:cx-39,x1:cx+39,y:C.ground-MB.hoverHeight,air:true});
// A Myrmex in the air over cx, ready to act.
const myr=(cx=2500,face=1)=>{const r=createRival(W,0,'Myrmex');setPost(r,air(cx),cx);r.face=face;r.cooldown=0;r.hopT=0;return r;};
const run=(r:Rival,seconds:number,p:{x:number,y:number,w:number,h:number}|((r:Rival)=>{x:number,y:number,w:number,h:number}),b:any[]=[],env:RivalEnv={},dt=1/60)=>{const hits:Hit[]=[];for(let t=0;t<seconds-1e-9;t+=dt)hits.push(...tickRival(r,dt,typeof p==='function'?p(r):p,W,b,env));return hits;};
const pick=(r:Rival,p:{x:number,y:number,w:number,h:number},b:any[]=[],env:RivalEnv={})=>{r.cooldown=0;r.windup=0;r.stagger=0;tickRival(r,.001,p,W,b,env);return r.attack;};
const spec=(x:number,w:number,h=220,extra:object={})=>({x,w,h,hp:300,value:100,kind:'medium' as const,label:'',color:'#888',...extra});
const near=(a:number,b:number,e=1)=>Math.abs(a-b)<=e;
const feet=(r:Rival)=>r.y+r.h;
const KIT=['sting','bomb','hop','swarm'];

test('only a Myrmex boss gets the Myrmex moves; Kaiban, Tlézcatl, Belial and the shared moveset keep theirs',()=>{
 const m=createRival(W,0,'Myrmex');assert.ok(m.myrmex&&!m.kaiban&&!m.tlez&&!m.belial);assert.equal(m.flight,null);assert.deepEqual(m.bombs,[]);assert.deepEqual(m.clouds,[]);assert.deepEqual(m.drones,[]);assert.ok(!m.swarmed);assert.equal(m.kpois!.stacks,0);
 assert.ok(near(m.maxHP,P.bossHP*MB.hpScale,1e-6),`his health is hpScale x the shared boss's (${m.maxHP})`);
 for(const name of ['Kaiban','Tlézcatl','Belial','Sargathoth','']){const o=createRival(W,0,name);assert.ok(!o.myrmex&&!o.bombs&&!o.clouds&&!o.drones&&!o.kpois&&!o.flight,`${name||'default'} has no venom kit`);
  o.x=2500;o.cooldown=0;const seen=new Set<string>();for(let n=0;n<40;n++){tickRival(o,.05,player(2900),W,[]);seen.add(o.attack);o.windup=0;o.cooldown=0;o.stagger=0;o.charge=null;o.flame=null;o.dive=null;o.spew=null;o.leap=null;}
  assert.ok(![...seen].some(a=>KIT.includes(a)),`${name||'default'} never uses them (${[...seen]})`);}
 const s=createRival(W,0,'Atomotitan');s.x=2500;s.cooldown=0;const seen=new Set<string>();for(let n=0;n<40;n++){tickRival(s,.05,player(2900),W,[]);seen.add(s.attack);s.windup=0;s.cooldown=0;}assert.ok([...seen].every(a=>a==='melee'||a==='ranged'),'the shared moveset is unchanged');
});

test('he keeps off the ground: from the street he wing-jumps to a post at once, a roof in reach if there is one, else the sky',()=>{
 const r=createRival(W,0,'Myrmex');r.x=2500;r.y=C.ground-r.h;r.cooldown=1.5;run(r,.05,player(1800));assert.equal(r.flight?.kind,'rise','up at once, before his first move is ready');
 run(r,MB.riseTime+.1,player(1800));assert.equal(r.flight,null);assert.ok(r.perch?.air,'no roofs: the air');assert.ok(near(C.ground-feet(r),MB.hoverHeight,MB.hoverSink*.2),`hanging hoverHeight up (${C.ground-feet(r)})`);
 const b=createBuildings([spec(1900,160,240),spec(2600,160,90),spec(3000,160,600)]);const q=createRival(W,0,'Myrmex');q.x=2500;q.y=C.ground-q.h;run(q,MB.riseTime+.2,player(1500),b);
 assert.ok(q.perch&&!q.perch.air,'a roof');assert.equal(q.roost,b[0],'the one in the roofMin..roofMax band (not the low shed or the tower)');assert.equal(feet(q),C.ground-240);
 const ps=myrmexPosts(q,b,{});assert.deepEqual(ps.map(p=>p.b),[b[0]],'only roofs in the band are posts');
 const lv=myrmexPosts(q,b,{perches:[{x0:100,x1:400,y:200}]});assert.deepEqual(lv.map(p=>[p.x0,p.x1,p.y]),[[100,400,200]],'a level\'s own perches replace the roofs');
});

test('move selection: a sting on a kaiju close below him, a bomb at range, a hop toward one out of range; each telegraph is its own length',()=>{
 const r=myr();assert.equal(pick(r,player(2560)),'sting','close below: the sting');assert.ok(near(r.windup,MB.stingTelegraph,.005));assert.ok(near(r.mark!,2560,1),'the dive is locked on where the kaiju stood');assert.equal(r.markY,C.ground);
 assert.equal(pick(r,player(2500+MB.stingRange-10)),'sting','still in sting range');
 assert.equal(pick(r,player(2500+MB.stingRange+40)),'bomb','past it, a bomb');assert.ok(near(r.windup,MB.bombTelegraph,.005));
 assert.equal(pick(r,player(2500+MB.far-10)),'bomb','up to far');
 assert.equal(pick(r,player(2500+MB.far+60)),'hop','beyond far he hops toward the kaiju');assert.ok(r.hopTo&&(r.hopTo.x0+r.hopTo.x1)/2>2500,'toward it');assert.ok(near(r.windup,MB.hopTelegraph,.005));
 const l=myr(2500,-1);assert.equal(pick(l,player(2200)),'bomb','either way round');
 // A kaiju at his own height next to him (it has reached his post) is crowding him: he hops.
 const c=myr();assert.equal(pick(c,player(2540,MB.hoverHeight)),'hop','crowded');
 for(const a of ['sting','bomb','hop','swarm','melee'] as const)assert.ok(myrmexTelegraph(a)>0,`${a} has a telegraph`);
 for(const [move,t] of [['sting',MB.stingTelegraph],['bomb',MB.bombTelegraph],['hop',MB.hopTelegraph],['swarm',MB.swarmCharge]] as const){const q=myr();beginMyrmex(q,move,player(2900));assert.equal(q.attack,move);assert.ok(near(q.windup,t,.005),`${move}: the debug hook starts its telegraph`);}
});

test('the sting: a wind-up with a locked dive spot, an unstaggerable dive, a hit that poisons, then winded on the street and back up',()=>{
 const r=myr(),p=player(2580);tickRival(r,.001,p,W,[]);assert.equal(r.attack,'sting');const y0=r.y;
 const away=player(2700);const during=run(r,MB.stingTelegraph-.05,away);assert.equal(during.length,0);assert.equal(r.flight,null,'still winding up');assert.ok(near(r.mark!,2580,1),'the spot stays where the kaiju stood');assert.ok(Math.abs(r.y-y0)<=MB.hoverSink*MB.stingTelegraph+1,'up on his post (gliding)');
 run(r,.1,p);assert.equal(r.flight?.kind,'sting','he dives');hitRival(r,1,'player',400,1);assert.equal(r.stagger,0,'cannot be staggered in the dive');assert.ok(r.flight);
 const hits=run(r,MB.stingFlight+.05,p);assert.equal(r.flight,null);assert.equal(feet(r),C.ground,'on the street');assert.ok(near(r.x+r.w/2,2580,1),'where the kaiju stood');assert.equal(r.perch,null);
 const st=hits.filter(h=>h.damage===MB.stingDamage);assert.equal(st.length,1,'one sting');assert.equal(st[0].strength,MB.stingKnock);assert.equal(r.kpois!.stacks,MB.stingPoison,'and poison');
 assert.ok(r.stagger>MB.stingRecover-.1,'winded on the street: the opening');assert.ok(hitRival(r,5,'player',0,1)>0,'and hittable');
 run(r,MB.stingRecover-.2,player(4000));assert.equal(r.flight,null);assert.equal(feet(r),C.ground,'still down');
 run(r,.3,player(4000));assert.equal(r.flight?.kind,'rise','then a wing-jump back up');run(r,MB.riseTime+.1,player(4000));assert.ok(r.perch,'on a post again');assert.ok(C.ground-feet(r)>MB.hoverMin);
 // A kaiju that jumps or walks clear is missed.
 const miss=(px:number,lift=0)=>{const q=myr();q.attack='sting';q.mark=2560;q.markY=C.ground;q.windup=.001;return run(q,MB.stingFlight+.2,player(px,lift)).filter(h=>h.damage===MB.stingDamage).length;};
 assert.equal(miss(2560),1);assert.equal(miss(2560,200),0,'jumped it');assert.equal(miss(2560+MB.stingRadius+pw+10),0,'walked clear');
 // The wind-up can be broken up by a solid hit, the way every telegraph can.
 const t=myr();tickRival(t,.001,p,W,[]);hitRival(t,5,'player',200,1);assert.equal(t.windup,0);assert.ok(t.stagger>0);
});

test('Venom Bombs: the stinger swells first, then a bomb lands on the kaiju\'s spot and bursts into a drifting, swelling poison cloud',()=>{
 const r=myr(),p=player(3000);tickRival(r,.001,p,W,[]);assert.equal(r.attack,'bomb');
 assert.equal(run(r,MB.bombTelegraph-.05,player(3600)).length,0);assert.equal(r.bombs!.length,0,'nothing thrown during the swell');
 run(r,.1,player(3600));assert.equal(r.bombs!.length,1,'thrown');assert.ok(r.stagger>0,'then winded');
 let landed:any=null;for(let t=0;t<MB.bombFlight+.3&&!landed;t+=1/60){tickRival(r,1/60,player(3600),W,[]);if(r.clouds!.length)landed={...r.clouds![0]};}
 assert.ok(landed,'it bursts');assert.ok(near(landed.x,3000,25),`on the spot the kaiju stood (${landed.x.toFixed(0)})`);assert.equal(r.bombs!.length,0);
 const c=r.clouds![0],x0=c.x;run(r,2,player(4500));assert.ok(c.x>x0+MB.cloudDrift*1.5,'it drifts the way it was thrown');assert.ok(c.r>MB.cloudRadius,'and swells');
 run(r,MB.cloudSeconds,player(4500));assert.ok(!r.clouds!.includes(c),'and is gone after cloudSeconds');
 // A direct hit: damage, a shove, poison and a cloud on the kaiju.
 const d=myr();tickRival(d,.001,p,W,[]);const hits=run(d,MB.bombTelegraph+MB.bombFlight+.2,p);const bh=hits.filter(h=>h.damage===MB.bombDamage);assert.equal(bh.length,1,'one bomb hit');assert.equal(bh[0].strength,MB.bombKnock);assert.ok(d.kpois!.stacks>=MB.bombPoison);assert.equal(d.clouds!.length,1);
 // A building in the way takes it, and the cloud hangs there.
 const [wall]=createBuildings([spec(2780,60,400)]),w=myr();tickRival(w,.001,p,W,[wall]);run(w,MB.bombTelegraph+MB.bombFlight+.2,player(3000),[wall]);assert.ok(wall.hpNow<wall.hp,'the wall is hit');assert.ok(w.clouds!.length===1&&w.clouds![0].x<2860,'the cloud is at the wall');
 // At most cloudMax: a new one replaces the oldest.
 const m=myr();for(let n=0;n<MB.cloudMax+2;n++){m.attack='bomb';m.mark=2900+n*100;m.windup=.001;m.stagger=0;m.cooldown=0;run(m,MB.bombFlight+.1,player(4800));}assert.equal(m.clouds!.length,MB.cloudMax,'capped');
});

test('poison: clouds dose the kaiju, it ticks for poisonDamage a stack, caps at poisonMax, and wears off a stack at a time after the last dose',()=>{
 const r=myr();r.cooldown=1e6;r.clouds=[{x:3000,y:C.ground-40,r:MB.cloudRadius,life:30,max:30,vx:0}];const p=player(3000);
 run(r,.02,p);assert.equal(r.kpois!.stacks,1,'the first breath poisons at once');run(r,MB.cloudDose,p);assert.equal(r.kpois!.stacks,2,'another every cloudDose s');run(r,MB.cloudDose*3,p);assert.equal(r.kpois!.stacks,MB.poisonMax,'up to the cap');
 const hits=run(r,2,p);assert.ok(hits.length>=Math.floor(2/MB.poisonTick)-1&&hits.length<=Math.ceil(2/MB.poisonTick)+1,`a tick every poisonTick (${hits.length})`);assert.ok(hits.every(h=>near(h.damage,MB.poisonDamage*MB.poisonMax,1e-9)&&h.strength===0),'poisonDamage a stack, no shove');
 // Out of the cloud: it holds for poisonSeconds after the last dose, then a stack every poisonStep.
 r.clouds=[];const seq:number[]=[];let t=0;while(r.kpois!.stacks>0&&t<20){tickRival(r,1/60,player(4500),W,[]);t+=1/60;if(seq.at(-1)!==r.kpois!.stacks)seq.push(r.kpois!.stacks);}
 assert.deepEqual(seq,[3,2,1,0],'a stack at a time');const tail=MB.poisonStep*(MB.poisonMax-1);assert.ok(t>=MB.poisonSeconds-MB.cloudDose+tail-.05&&t<=MB.poisonSeconds+tail+.05,`gone poisonSeconds after the last dose, then a stack a step (${t.toFixed(2)})`);
 assert.equal(run(r,2,player(4500)).length,0,'no poison, no ticks');
 // It is not Belial's corrosion: no vulnerability state on the kaiju.
 assert.equal(r.kcorr,undefined);assert.ok(r.clouds!.length===0&&r.puddles===undefined);
});

test('perch hopping: every hopEvery s on a post (or at once when the kaiju reaches him) a wing-buzz, then a glide to another roof',()=>{
 const b=createBuildings([spec(1700,160,240),spec(2400,160,260),spec(3100,160,230)]),post=myrmexPosts(createRival(W,0,'Myrmex'),b,{})[1];
 const r=createRival(W,0,'Myrmex');setPost(r,post,2480);r.cooldown=1e6;const far=player(4600),mid=player(3000);
 run(r,MB.hopEvery-.2,mid,b);r.cooldown=0;run(r,.05,mid,b);assert.equal(r.attack,'bomb','not yet: a bomb at mid range');
 const s=createRival(W,0,'Myrmex');setPost(s,post,2480);let tele=0,flew=false,landed=-1;
 for(let t=0;t<MB.hopEvery+4&&landed<0;t+=1/60){tickRival(s,1/60,mid,W,b);if(s.attack==='hop'&&s.windup>0){tele+=1/60;assert.ok(!flew);}if(s.flight?.kind==='hop'){flew=true;assert.ok(tele>=MB.hopTelegraph-.05,'the buzz comes first');}if(flew&&!s.flight)landed=b.indexOf(s.roost!);}
 assert.ok(flew,'he hops on schedule');assert.ok(landed>=0&&landed!==1,`to another roof (${landed})`);assert.equal(feet(s),b[landed].base-b[landed].h);assert.equal(s.hopT,0);
 // Crowded: the kaiju climbs onto his roof next to him.
 const c=createRival(W,0,'Myrmex');setPost(c,post,2480);c.cooldown=0;const on=player(c.x+c.w/2+60,260);assert.equal(pick(c,on,b),'hop');assert.ok(c.hopTo&&!(near(c.hopTo.x0,post.x0)&&near(c.hopTo.y,post.y)),'to a different post');
 assert.ok(Math.abs((c.hopTo!.x0+c.hopTo!.x1)/2-(on.x+pw/2))>=MB.crowd,'never one the kaiju is crowding');
 // A roof that comes down under him sends him up at once.
 const d=createRival(W,0,'Myrmex');setPost(d,post,2480);d.cooldown=1e6;b[1].hpNow=0;run(d,.05,far,b);assert.equal(d.flight?.kind,'rise','his roof is gone: up');run(d,MB.riseTime+.1,far,b);assert.notEqual(d.roost,b[1]);b[1].hpNow=b[1].hp;
});

test('with no perches and no roofs he still keeps high: gliding down and wing-beating back up, hopping through the sky',()=>{
 const r=myr();let low=1e9,high=0,hops=0,was=false;const p=player(3300);r.cooldown=0;
 for(let t=0;t<30;t+=1/60){tickRival(r,1/60,p,W,[]);if(r.flight?.kind==='sting')assert.fail('no stings at bomb range');const h=C.ground-feet(r);low=Math.min(low,h);high=Math.max(high,h);const on=r.flight?.kind==='hop';if(on&&!was)hops++;was=on;}
 assert.ok(low>=MB.hoverMin-2,`never lower than hoverMin (${low.toFixed(0)})`);assert.ok(high<=MB.hoverHeight+MB.hopArc+5,`nor above a hop's arc (${high.toFixed(0)})`);assert.ok(hops>=3,`hops through the air on schedule (${hops})`);
 // pickPost with nothing to stand on: the air, prefer px off the kaiju on his side.
 const q=myr(2500),to=pickPost(q,player(2000),W,[],{});assert.ok(to.air);assert.ok(near((to.x0+to.x1)/2,2000+MB.prefer,1));assert.equal(to.y,C.ground-MB.hoverHeight);
 const e=myr(4900),te=pickPost(e,player(4800),W,[],{});assert.ok((te.x0+te.x1)/2<4800,'the other side at the world\'s edge');
 // Level perches: he hops between those only.
 const env:RivalEnv={perches:[{x0:2000,x1:2260,y:C.ground-300},{x0:2600,x1:2860,y:C.ground-500},{x0:3200,x1:3460,y:C.ground-700}]},l=createRival(W,0,'Myrmex');l.x=2500;l.y=C.ground-l.h;
 const ys=new Set<number>();for(let t=0;t<25;t+=1/60){tickRival(l,1/60,player(1500),W,[],env);if(l.perch)ys.add(feet(l));}
 assert.ok([...ys].every(y=>env.perches!.some(p=>near(p.y,y,1))),`only on the level's perches (${[...ys]})`);assert.ok(ys.size>=2,'and between them');
});

test('The Swarm: once, below swarmBelow; planted for the charge, then drones that go for the kaiju only; a Heavy in the charge breaks it up',()=>{
 const saved=Math.random;Math.random=()=>.5;
 try{const r=myr(),p=player(3200);r.hp=r.maxHP*(MB.swarmBelow-.05);assert.equal(pick(r,p),'swarm','first, under swarmBelow');assert.ok(r.swarmed);assert.ok(near(r.windup,MB.swarmCharge,.005));const x=r.x;
  assert.equal(run(r,MB.swarmCharge-.1,p).length,0);assert.equal(r.drones!.length,0,'nothing during the charge');assert.equal(r.x,x,'planted');
  run(r,.15,p);assert.equal(r.drones!.length,MB.swarmCount,'the swarm');assert.ok(r.stagger>MB.swarmRecover-.2,'winded after the release');
  let stung=0;for(let t=0;t<6;t+=1/60)stung+=tickRival(r,1/60,p,W,[]).filter(h=>h.damage===MB.droneDamage).length;assert.ok(stung>=3,`they sting the kaiju (${stung})`);assert.ok(r.kpois!.stacks>0,'and poison it');
  run(r,MB.droneLife+1,player(100));assert.equal(r.drones!.length,0,'they die off');
  const after=new Set<string>();for(let n=0;n<16;n++)after.add(pick(r,p));assert.ok(!after.has('swarm'),'once per fight');
  const h=myr();h.hp=h.maxHP*.5;assert.notEqual(pick(h,p),'swarm','exactly swarmBelow is not below');
  const make=()=>{const q=myr();q.hp=q.maxHP*.3;tickRival(q,.001,p,W,[]);run(q,.5,p);return q;};
  const small=make();hitRival(small,3,'player',MB.swarmBreak-20,1);assert.ok(small.windup>0&&small.stagger===0,'a light hit does not stop it');run(small,MB.swarmCharge,p);assert.ok(small.drones!.length>0,'it still goes off');
  const big=make();hitRival(big,3,'player',MB.swarmBreak,1);assert.equal(big.windup,0,'broken up');assert.ok(big.stagger>=MB.swarmStagger);run(big,MB.swarmStagger-.3,p);assert.equal(big.drones!.length,0,'no drones ever came');
  big.stagger=0;const s2=new Set<string>();for(let n=0;n<16;n++)s2.add(pick(big,p));assert.ok(!s2.has('swarm'),'a broken Swarm does not come back');
  // Acid kills them (the game calls this from every acid source, and Tlézcatl's flame).
  const k=myr();k.drones=[{x:100,y:100,vx:0,vy:0,life:5,sting:1,seed:0},{x:110,y:100,vx:0,vy:0,life:5,sting:1,seed:0},{x:400,y:100,vx:0,vy:0,life:5,sting:1,seed:0}];assert.equal(killRivalDrones(k,105,100,20),2);assert.equal(k.drones.length,1);
 }finally{Math.random=saved;}
});

test('the legs hook only with a leg: bombs aim at the leg the kaiju is corroding and drones come at a kaiju standing at it',()=>{
 const saved=Math.random;Math.random=()=>.5;
 try{const leg={x0:3100,x1:3260},p=player(3050);
  const none=myr();none.cooldown=1e6;run(none,12,p);assert.equal(none.drones!.length,0,'no leg: no drones');none.hopT=0;assert.equal(pick(none,p),'bomb');assert.ok(near(none.mark!,3050,1),'and bombs go at the kaiju');
  const r=myr();assert.equal(pick(r,p,[],{leg}),'bomb');assert.ok(near(r.mark!,3100,1),`at the leg, the point of it nearest the kaiju (${r.mark})`);
  const q=myr();q.cooldown=1e6;const env={leg};let packs=0,last=0;for(let t=0;t<MB.legEvery*2+.5;t+=1/60){tickRival(q,1/60,p,W,[],env);if(q.drones!.length>last)packs++;last=q.drones!.length;}
  assert.equal(packs,3,'drones at once and every legEvery s');assert.ok(q.drones!.length>=MB.legDrones,'the latest pack is out (the first has died: droneLife < 2 x legEvery)');
  const a=myr();a.cooldown=1e6;run(a,MB.legEvery*2,player(3260+MB.legReach+200),[],env);assert.equal(a.drones!.length,0,'not at a kaiju away from the leg');
 }finally{Math.random=saved;}
});

test('a retreat or a KO clears every move, bomb, cloud, drone and the poison, and he attacks no more',()=>{
 const full=()=>{const r=myr(),p=player(2800);r.retreats=true;tickRival(r,.001,p,W,[]);r.bombs=[{x:2700,y:100,vx:50,vy:0,floor:C.ground,life:2}];r.clouds=[{x:2800,y:C.ground-30,r:90,life:3,max:5,vx:10}];
  r.drones=[{x:2800,y:200,vx:0,vy:0,life:5,sting:0,seed:1}];r.kpois={stacks:3,t:2,tick:.2};r.flight={kind:'hop',t:0,dur:1,x0:1,y0:2,x1:3,y1:4,arc:5,to:air(3000)};return {r,p};};
 const {r,p}=full();hitRival(r,1e6,'player',300,1);assert.ok(r.retreating&&!r.dead,'retreats, not KO');
 assert.equal(r.flight,null);assert.deepEqual(r.bombs,[]);assert.deepEqual(r.clouds,[]);assert.deepEqual(r.drones,[]);assert.equal(r.kpois!.stacks,0);assert.equal(r.windup,0);
 assert.equal(run(r,5,p).length,0,'no hits while he retreats');
 const k=full();k.r.retreats=false;hitRival(k.r,1e6);assert.ok(k.r.dead&&k.r.drones!.length===0&&k.r.clouds!.length===0&&k.r.kpois!.stacks===0);assert.equal(feet(k.r),C.ground,'a KO brings him down to the street');
 const s=myr();s.hp=s.maxHP*.3;tickRival(s,.001,player(3200),W,[]);assert.equal(s.attack,'swarm');s.retreats=true;hitRival(s,1e6);assert.equal(run(s,3,player(3200)).length,0);assert.equal(s.drones!.length,0,'a dying Swarm never goes off');
});

test('shared rules kept: he turns after bossTurnDelay, small hits stagger him on a post, the military does nothing to him',()=>{
 const r=myr(2500,-1);r.cooldown=9;run(r,P.bossTurnDelay*.5,player(3300));assert.equal(r.face,-1);run(r,P.bossTurnDelay,player(3300));assert.equal(r.face,1);
 const h=myr();hitRival(h,10,'player',200,1);assert.ok(h.stagger>0&&h.hp===h.maxHP-10);assert.equal(hitRival(h,10,'military',200,1),0);
 assert.ok(BB.hpScale>0,'Belial\'s numbers are untouched by this kit');
});

// ---- The real loop.
const PAR=cityIndexOf('par'),eiffel=LEVELS[PAR].findIndex(b=>b.name==='Tour Eiffel');
const watch=(h:any,gap:number,frames:number,until:(s:any)=>boolean)=>{for(let n=0;n<frames&&h.state().modeNow==='playing';n++){h.test().teleport(Math.max(0,h.state().rivalState.x-gap));h.step();if(until(h.state()))return true;}return false;};
test('real loop: Tour Eiffel\'s Myrmex fights with the kit: up in the air, a swelling stinger before every bomb, a cloud, poison on the kaiju',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{assert.ok(h.test().goto(eiffel,0));h.step(2);h.test().growTo(3);const r0=h.state().rivalState;assert.ok(r0.myrmex,'the rival is Myrmex with his kit');assert.equal(h.state().bossName,'Myrmex');assert.ok(near(r0.maxHP,P.bossHP*(1+2*.1)*MB.hpScale,1e-6));
  let up=false,swelled=false,thrown=false,cloud=false,poison=0;const hp0=h.state().hp;
  const ok=watch(h,420,60*30,s=>{const r=s.rivalState;if(r.perch&&s.worldWidth&&r.y+r.h<435-MB.roofMin+5)up=true;if(r.attack==='bomb'&&r.windup>0&&r.bombs===0)swelled=true;if(r.bombs>0){assert.ok(swelled,'the stinger swells before the throw');thrown=true;}if(r.clouds.length)cloud=true;poison=Math.max(poison,r.kpois);return up&&thrown&&cloud&&poison>0;});
  assert.ok(ok,`up ${up}, swelled ${swelled}, thrown ${thrown}, cloud ${cloud}, poison ${poison}`);assert.ok(h.state().hp<hp0,'the kaiju is hurt');
 }finally{h.release();h.cleanup();}
});

test('real loop: a kaiju under him is stung (the shadow first), and he hops on; acid kills his drones',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(eiffel,0);h.step(2);h.test().growTo(3);h.step(60);let shadow=false,dove=false,down=false,hopped=false;
  watch(h,0,60*20,s=>{const r=s.rivalState;if(r.attack==='sting'&&r.windup>0)shadow=true;if(r.flight==='sting'){assert.ok(shadow,'the wind-up first');dove=true;}if(dove&&!r.flight&&!r.perch)down=true;return down;});
  assert.ok(down,`stung (${shadow}, ${dove})`);
  watch(h,700,60*20,s=>{if(s.rivalState.flight==='hop')hopped=true;return hopped;});assert.ok(hopped,'and he hops');
  // His Swarm, then the Acid Deluge across it.
  h.test().setRivalHP(.3);let drones=0;watch(h,500,60*12,s=>{drones=Math.max(drones,s.rivalState.drones);return drones>=MB.swarmCount;});assert.ok(drones>=MB.swarmCount,`the swarm came (${drones})`);
  // A screen of his drones hanging in front of the jaws: the Acid Vomit goes through some of them (the harness pins Math.random, so a live swarm flies as one clump).
  const rx=h.state().rivalState.x;h.test().teleport(rx-700);h.step(2);h.down('KeyD');h.step(2);h.up('KeyD');const n0=h.state().rivalState.drones;
  h.down('KeyL');for(let n=0;n<60&&h.state().jet!=='on';n++){h.test().teleport(rx-700);h.step();}
  const m=h.state(),pts:[number,number][]=[];for(let x=20;x<=200;x+=20)for(let y=-40;y<=m.height;y+=14)pts.push([m.x+m.width+x,m.y+y]);h.test().placeRivalDrones(pts);
  for(let n=0;n<20;n++){h.test().teleport(rx-700);h.step();}h.up('KeyL');h.step(2);
  assert.ok(h.state().rivalState.drones<n0+pts.length,`the stream killed some of his drones (${n0+pts.length} -> ${h.state().rivalState.drones})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: the legs hook: only Tour Eiffel sets finale.legs (card 7); a Myrmex arena without it sends no leg drones, and the stub drives the hook',async()=>{
 assert.deepEqual(LEVELS.flat().filter(b=>(b.finale as {legs?:unknown}|undefined)?.legs).map(b=>b.name),['Tour Eiffel'],'only Tour Eiffel sets finale.legs');
 // the old Sydney arena (syd-classic): Myrmex with his kit, no finale.legs, so a kaiju close to him gets no leg drones (his Swarm needs him under half health).
 const s=await bootCampaign(.75,{city:'syd-classic',kaiju:'Mogurodon'});
 try{s.test().gotoCity('syd-classic',4);s.step(20);s.test().growTo(3);s.test().shield(1e9);const rx=s.state().rivalState.x;let drones=0;
  for(let n=0;n<60*8;n++){s.test().teleport(rx-500);s.step();drones=Math.max(drones,s.state().rivalState.drones);}assert.equal(drones,0,'no leg, no drones');
  const px=s.state().x+s.state().width/2;s.test().setLeg({x0:px+20,x1:px+120});let aimed=false;
  for(let n=0;n<60*10;n++){s.test().teleport(rx-500);s.step();const r=s.state().rivalState;drones=Math.max(drones,r.drones);if(r.attack==='bomb'&&r.windup>0&&r.mark!==null&&r.mark>=px+19&&r.mark<=px+121)aimed=true;}
  assert.ok(drones>=MB.legDrones,`drones at the kaiju working the leg (${drones})`);assert.ok(aimed,'bombs aimed at the leg');
 }finally{s.release();s.cleanup();}
});

test('real loop: the poison shows on the HUD state and wears off',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(eiffel,0);h.step(2);h.test().growTo(3);h.test().teleport(EIFFEL.wake+60);h.step(40);assert.ok(h.state().finaleState.woke,'he is awake (dormant on the tower until the wake: card 7)');h.test().setKaijuPoison(3);h.step(2);assert.equal(h.state().rivalState.kpois,3);const hp0=h.state().hp;h.test().teleport(0);
  let frames=0;for(;frames<60*10&&h.state().rivalState.kpois>0;frames++){h.test().teleport(0);h.step();}assert.equal(h.state().rivalState.kpois,0,'it wears off');assert.ok(h.state().hp<hp0,'after ticking');
 }finally{h.release();h.cleanup();}
});

test('the kit runs wherever Myrmex is the rival: Free Play (and on the Empire State\'s ledges) and Sydney\'s arena as well as Tour Eiffel',async()=>{
 const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];
 const free=async(city:string,block:number)=>{const f=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));f.click('#freeplay');f.node('#free-kaiju').value='Mogurodon';f.node('#free-city').value=String(cityIndexOf(city));f.node('#free-boss').value='Myrmex';f.node('#free-block').value=String(block);f.click('#free-start');for(let n=0;n<20;n++)f.step();return f;};
 const f=await free('par',eiffel);
 try{assert.ok(f.state().rivalState?.myrmex,'Free Play with Myrmex as the rival has the kit');let bomb=false;for(let n=0;n<60*15&&!bomb;n++){f.test().teleport(Math.max(0,f.state().rivalState.x-450));f.step();if(f.state().rivalState.bombs>0)bomb=true;}assert.ok(bomb,'and he bombs');}finally{f.release();f.cleanup();}
 const NYC=cityIndexOf('nyc'),empire=LEVELS[NYC].findIndex(b=>b.name==='Empire State'),fin=LEVELS[NYC][empire].finale!;
 const e=await free('nyc',empire);
 try{assert.ok(e.state().rivalState.myrmex);e.test().growTo(3);e.test().wakeBoss();const ys=new Set<number>();
  for(let n=0;n<60*30;n++){e.test().teleport(fin.tower!-300);e.step();const r=e.state().rivalState;if(r.perch&&!r.flight)ys.add(Math.round(r.perch.y));}
  const perchYs=e.state().climbState?.perches?.map((q:any)=>Math.round(q.y))??[];assert.ok(ys.size>=2,`he hops between ledges (${[...ys]})`);
  if(perchYs.length)assert.ok([...ys].every(y=>perchYs.some((q:number)=>Math.abs(q-y)<=1)),`only the tower's ledges (${[...ys]} of ${perchYs})`);
 }finally{e.release();e.cleanup();}
 const s=await bootCampaign(.75,{city:'syd-classic',kaiju:'Mogurodon'});
 try{s.test().gotoCity('syd-classic',4);s.step(20);assert.equal(s.state().bossName,'Myrmex');assert.ok(s.state().rivalState.myrmex,'Sydney\'s arena rival is Myrmex with the kit');}finally{s.release();s.cleanup();}
});

test('Belial\'s arena (par-classic) and the shared rivals carry no venom state',async()=>{
 const PC=cityIndexOf('par-classic'),arena=LEVELS[PC].findIndex(b=>b.kind==='boss');const h=await bootCampaign(.75,{city:'par-classic',kaiju:'Mogurodon'});
 try{h.test().goto(arena,0);h.step(5);const r=h.state().rivalState;assert.ok(r.belial&&!r.myrmex);assert.equal(r.kpois,0);assert.equal(r.drones,0);assert.deepEqual(r.clouds,[]);}finally{h.release();h.cleanup();}
});
