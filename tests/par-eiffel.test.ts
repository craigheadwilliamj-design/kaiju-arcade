// Paris rework, card 7: level 9, the Tour Eiffel boss level. The tower as an iron landmark with three platforms, the opt-in `finale.legs` (each break needs the
// section corroded through AND Myrmex's health at its fraction), the four stages (leg, piers and second platform, the hive's mounting, the summit), the
// hive drop, and Myrmex's retreat south-east into the conquest. Data checks, then real-loop checks. See docs/PAR_REWORK.md, EIFFEL in src/config.ts.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {EIFFEL as E,CONFIG as C,HIVE} from '../src/config.ts';
import {checkParts} from '../src/hitbox.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,KAIJU} from '../src/campaign.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),EI=LEVELS[PAR].findIndex(b=>b.name==='Tour Eiffel'),EIF=LEVELS[PAR][EI];
const boot=async(kaiju='Belial',permanent?:any,saved?:Map<string,string>)=>{const h=await bootCampaign(.75,{city:'par',kaiju,permanent,saved});h.test().goto(EI,300);h.step(2);h.test().shield(1e9);return h;};
async function free(kaiju:string){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(PAR);h.node('#free-boss').value='Myrmex';h.node('#free-block').value=String(EI);h.click('#free-start');h.step(20);h.test().shield(1e9);return h;}
// Over the wake line, then a moment for Myrmex to come off the hive.
const wake=(h:any)=>{h.test().teleport(E.wake+60);h.step(40);assert.ok(h.state().finaleState.woke,'the wake');};
const steps=(h:any,sec:number)=>{for(let n=0;n<Math.round(sec*60);n++)h.step();};
const tower=(s:any)=>s.buildings.find((b:any)=>b.landmark&&b.x===E.x&&b.w===E.w);

test('Tour Eiffel data: level 9, the boss level (Stage 3, cap 3, tier 5); the tower is one iron landmark; its parts check out; three sections of legs; perches on every platform',()=>{
 assert.equal(EI,8,'the ninth Paris level');assert.deepEqual([EIF.kind,EIF.startStage,EIF.cap,EIF.tier],['boss',3,3,5]);
 const t=EIF.buildings.find(b=>b.label==='TOUR EIFFEL')!;assert.ok(t&&t.landmark&&t.iron&&t.kind!=='tiny','an iron landmark');assert.equal(t.x,E.x);assert.equal(t.w,E.w);assert.equal(t.h,E.summit);
 assert.deepEqual(checkParts(t),[]);
 const f=EIF.finale!;assert.equal(f.tower,E.x);assert.equal(f.wake,E.wake);assert.deepEqual(f.breaks,E.breaks);
 assert.equal(f.legs!.length,3,'three sections before the summit');
 assert.deepEqual(f.legs![0],[[E.x+E.legW[0],E.x+E.legW[1],0,E.p1]],'1: the first leg, street to the first platform');
 assert.deepEqual(f.legs![1],E.piers.map(([a,z])=>[E.x+a,E.x+z,E.p1,E.p2]),'2: the piers between the platforms');
 assert.deepEqual(f.legs![2],[[E.x+E.mount[0],E.x+E.mount[1],E.coreTop,E.mountTop]],'3: the hive\'s mounting on the core');
 const hs=[...new Set(f.perches!.map(p=>p.h))].sort((a,b)=>a-b);assert.deepEqual(hs,[E.p1,E.p2,E.coreTop,E.summit],'a perch on each platform and the summit');
 assert.ok(!EIF.buildings.some(b=>b!==t&&b.kind!=='tiny'&&b.x<E.x+E.w+200&&b.x+b.w>E.wake-200),'open lawn round the tower');
 assert.ok(EIF.guard&&EIF.police&&EIF.units!.some(([u])=>u==='helicopter'),'the full military, with air cover');
});

test('opt-in: no other level has finale.legs; the Empire State and Azteca finales are unchanged in shape',()=>{
 for(const [i,city] of LEVELS.entries())for(const [j,b] of city.entries())if(!(i===PAR&&j===EI))assert.equal((b.finale as any)?.legs,undefined,`${b.name} has no legs`);
 const emp=LEVELS[cityIndexOf('nyc')].find(b=>b.name.includes('Empire'))!;assert.ok(emp.finale?.perches&&!(emp.finale as any).legs);
});

test('real loop: dormant on the first platform until the wake; then the legs hook points at the first leg and the army stands down',async()=>{
 const h=await boot();try{let s=h.state();assert.ok(s.eiffel,'the Eiffel finale');assert.equal(s.eiffel.stage,0);assert.ok(s.rivalState.dormant,'dormant');
  assert.ok(Math.abs(s.rivalState.y+s.rivalState.h-(C.ground-E.p1))<4,'on the first platform');assert.equal(s.eiffel.legHook,null,'no hook asleep');
  wake(h);s=h.state();assert.ok(!s.rivalState.dormant);assert.deepEqual(s.eiffel.legHook,{x0:E.x+E.legW[0],x1:E.x+E.legW[1]},'the hook points at the first leg');
 }finally{h.release();h.cleanup();}
});

test('real loop: after the wake the army stands down: no new squads, and its aircraft over the arena peel off and leave',async()=>{
 const h=await boot();try{wake(h);steps(h,1);const n0=h.state().military.filter((u:any)=>u.hp>0&&u.type!=='helicopter').length;
  const px=h.state().x;h.test().spawnUnit('helicopter',px+260);h.step();const u0=h.state().military.find((u:any)=>u.type==='helicopter'&&u.hp>0);assert.ok(u0,'a helicopter');
  steps(h,2);const u1=h.state().military.find((u:any)=>u.type==='helicopter'&&u.hp>0);assert.ok(!u1||u1.x-u0.x>E.airLeave,'it flies off, away from the kaiju');
  steps(h,8);assert.ok(h.state().military.filter((u:any)=>u.hp>0&&u.type!=='helicopter').length<=n0,'no new squads');
 }finally{h.release();h.cleanup();}
});

test('real loop: each break gives the kaiju breakHeal HP back and clears Myrmex\'s poison on it',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});try{h.test().goto(EI,300);h.step(2);wake(h);h.test().setKaijuPoison(3);steps(h,3);let s=h.state();
  const hp0=s.hp;assert.ok(hp0<100-5,`hurt first (${hp0})`);h.test().setKaijuPoison(3);h.test().eiffelBreakNow();s=h.state();
  assert.ok(Math.abs(s.hp-Math.min(100,hp0+E.breakHeal))<1e-6,`healed (${hp0} -> ${s.hp})`);assert.equal(s.rivalState.kpois,0,'the poison is gone');assert.equal(s.eiffel.stats.healed,E.breakHeal);
 }finally{h.release();h.cleanup();}
});

test('real loop: HP alone never breaks: his health stops at the floor, nothing gives way while the leg stands',async()=>{
 const h=await boot();try{wake(h);const max=h.state().rivalState.maxHP;
  for(let n=0;n<60*4;n++){h.test().hurtRival(max);h.step();}
  const s=h.state();assert.ok(Math.abs(s.rivalState.hp-max*E.floor)<1e-6,`held at the floor (${s.rivalState.hp} of ${max})`);assert.ok(!s.rivalState.retreating);
  assert.equal(s.eiffel.stage,0,'no break');assert.equal(s.finaleState.breaks,0);assert.equal(s.eiffel.pending,null);assert.ok(tower(s).parts.length===10,'the tower is whole');
 }finally{h.release();h.cleanup();}
});

test('real loop: a leg alone never breaks: corroded through at full health, the tower stands',async()=>{
 const h=await boot();try{wake(h);h.test().throughLeg();steps(h,3);const s=h.state();
  assert.ok(s.eiffel.legs[0].through,'through');assert.equal(s.eiffel.stage,0,'no break');assert.equal(s.finaleState.breaks,0);assert.equal(s.rivalState.hp,s.rivalState.maxHP);
 }finally{h.release();h.cleanup();}
});

test('real loop: both together break, in either order, once each; the first leg drops the platform\'s west end to a ramp and the perches are rebuilt',async()=>{
 // Leg first, then health.
 const a=await boot();try{wake(a);const max=a.state().rivalState.maxHP,p0=a.state().eiffel.perches.length;a.test().throughLeg();steps(a,1);assert.equal(a.state().eiffel.stage,0);
  a.test().hurtRival(max*(1-E.breaks[0])+1);a.step(2);let s=a.state();assert.ok(s.eiffel.pending,'the warning (groaning iron)');assert.equal(s.eiffel.stage,0,'not yet');
  steps(a,E.warn+.5);s=a.state();assert.equal(s.eiffel.stage,1,'the first break');assert.equal(s.finaleState.breaks,1);assert.ok(s.eiffel.legs[0].broken);assert.deepEqual(s.eiffel.stats.breaks,[0]);
  const t=tower(s);
  // Chunked (card 9d): the tower's parts follow its cells, split by rows, so their count is not the authored one: read the cut from the geometry. The deck
  // of the first platform no longer reaches west of the leg's east edge.
  const deckY=C.ground-E.p1;assert.ok(!t.parts.some((p:any)=>p.x<E.x+E.legW[1]-1&&p.y<deckY+E.deckT-1&&p.y+p.h>deckY+1),'the leg is gone, and the deck over it');assert.ok(!t.parts.some((p:any)=>p.x<=E.x+E.legW[0]+1&&p.y+p.h>=C.ground-1),'no leg at the west foot');
  const ramp=s.slopes.filter((q:any)=>q.alive&&q.x0>=E.x-E.ramp-1&&q.x1<=E.x+E.legW[1]+1);assert.ok(ramp.length>=2,'a ramp');
  assert.ok(Math.abs(Math.min(...ramp.map((q:any)=>Math.min(q.y0,q.y1)))-(C.ground-E.p1))<2,'up to the first platform');assert.ok(Math.abs(Math.max(...ramp.map((q:any)=>Math.max(q.y0,q.y1)))-C.ground)<2,'from the street');
  assert.equal(s.eiffel.tilt,1,'the tower lists');assert.notEqual(s.eiffel.perches.length,p0,'the perches are rebuilt');
  assert.deepEqual(s.eiffel.legHook,{x0:E.x+E.piers[0][0],x1:E.x+E.piers[1][1]},'the hook moves to the piers');
  // More damage now does not break the next stage without its section.
  for(let n=0;n<120;n++){a.test().hurtRival(max);a.step();}s=a.state();assert.equal(s.eiffel.stage,1,'once each');assert.ok(Math.abs(s.rivalState.hp-max*E.floor)<1e-6);
 }finally{a.release();a.cleanup();}
 // Health first, then the leg.
 const b=await boot();try{wake(b);const max=b.state().rivalState.maxHP;b.test().hurtRival(max*.5);steps(b,2);let s=b.state();assert.equal(s.eiffel.stage,0,'health alone');assert.ok(s.rivalState.hp<=max*.5+1);
  b.test().throughLeg();steps(b,E.warn+.5);s=b.state();assert.equal(s.eiffel.stage,1,'the leg brings it down');assert.equal(s.finaleState.breaks,1,'one break (not two, though his health is past the second fraction)');
  b.test().throughLeg();steps(b,E.warn+.5);s=b.state();assert.equal(s.eiffel.stage,2,'the second section through: his health was already past its fraction');
 }finally{b.release();b.cleanup();}
});

test('real loop: the second break drops the piers and the second platform; the third drops the hive (a burst of wild drones) and tears down the mounting',async()=>{
 const h=await boot();try{wake(h);h.test().eiffelBreakNow();steps(h,2);let s=h.state();const hasP2=(q:any)=>q.eiffel.perches.some((p:any)=>p.h===E.p2);assert.ok(hasP2(s));
  h.test().eiffelBreakNow();steps(h,2);s=h.state();assert.equal(s.eiffel.stage,2);assert.ok(!hasP2(s),'no second platform');
  assert.ok(!tower(s).parts.some((p:any)=>Math.abs(p.y-(C.ground-E.p2))<1),'nothing tops out at the second platform');
  assert.ok(s.eiffel.hive,'the hive still mounted');const w0=s.wild;
  h.test().eiffelBreakNow();s=h.state();assert.ok(!s.eiffel.hive&&s.eiffel.hiveFalling,'the hive falls');assert.ok(s.wild>=w0+E.hiveBurst-1,`a burst of drones (${w0} -> ${s.wild})`);assert.equal(s.eiffel.stats.hiveDrops,1);
  steps(h,2);s=h.state();assert.ok(!s.eiffel.hiveFalling,'it hits the ground');assert.equal(s.eiffel.stage,3,'the summit: the last stand');assert.equal(s.eiffel.hpFloor,0,'no floor left');assert.equal(s.eiffel.legHook,null);
  assert.ok(!tower(s).parts.some((p:any)=>Math.abs(p.y-(C.ground-E.mountTop))<1),'the mounting is gone');
  const hs=[...new Set(s.eiffel.perches.map((p:any)=>p.h))];assert.ok(hs.includes(E.summit)&&hs.includes(E.coreTop),'the core top and the summit stand');
  void HIVE;
 }finally{h.release();h.cleanup();}
});

test('real loop: Belial\'s acid wears the leg (and wear decays when it stops); blunt hits only chip; a non-acid kaiju (Kaiban) chips a leg through with real Heavies',async()=>{
 const b=await boot();try{wake(b);const w=b.state().width;b.test().teleport(E.x-w-10);b.step(3);b.down('KeyD');b.step(2);b.up('KeyD');
  b.down('KeyL');for(let n=0;n<60*3;n++){b.test().teleport(E.x-w-10);b.step();}b.up('KeyL');let l=b.state().eiffel.legs[0];
  assert.ok(l.acid&&l.wear>40,`acid wear (${l.wear})`);const top=l.wear;steps(b,E.decayDelay+2);l=b.state().eiffel.legs[0];assert.ok(l.wear<top,'wear decays once the acid stops');
 }finally{b.release();b.cleanup();}
 const h=await free('Kaiban');try{wake(h);const w=h.state().width;h.test().teleport(E.x-w-10);h.step(3);h.down('KeyD');h.step(2);h.up('KeyD');
  for(let n=0;n<60*3;n++){h.test().teleport(E.x-w-10);if(n%30===0)h.tap('KeyK');h.step();}let l=h.state().eiffel.legs[0];
  assert.ok(l.blunt&&l.chip>0,`chip (${l.chip})`);assert.equal(l.wear,0,'no acid wear from blunt hits');assert.ok(!l.through);
  h.test().wearLeg(E.legHP-l.chip-30,false);
  for(let n=0;n<60*6&&!h.state().eiffel.legs[0].through;n++){h.test().teleport(E.x-w-10);if(n%30===0)h.tap('KeyK');h.step();}
  l=h.state().eiffel.legs[0];assert.ok(l.through,`real Heavies finish it (${l.chip})`);assert.equal(l.wear,0);
  const max=h.state().rivalState.maxHP;h.test().hurtRival(max*.3);steps(h,E.warn+.5);assert.equal(h.state().eiffel.stage,1,'and it breaks for Kaiban too');
 }finally{h.release();h.cleanup();}
});

test('real loop: at 0 health on the summit Myrmex lifts off with the swarm and flies south-east; the city is won, Myrmex unlocks and Sydney is next',async()=>{
 const p=emptyPermanent();p.conquered=['sfo','nyc','mex'];p.unlocked=[...KAIJU].filter(k=>k!=='Myrmex');const saved=new Map<string,string>();
 const h=await boot('Belial',p,saved);try{wake(h);for(let i=0;i<3;i++){h.test().eiffelBreakNow();steps(h,1);}assert.equal(h.state().eiffel.stage,3);
  const max=h.state().rivalState.maxHP;for(let n=0;n<60*3&&!h.state().rivalState.retreating;n++){h.test().hurtRival(max);h.step();}
  let s=h.state();assert.ok(s.rivalState.retreating&&s.rivalState.hp===0&&!s.rivalState.dead,'beaten, not dead: he retreats');assert.equal(s.modeNow,'playing');
  const phases:string[]=[];let x0=Infinity,x1=-Infinity,yTop=Infinity;
  for(let n=0;n<60*(E.liftTime+E.flyTime+3)&&h.state().modeNow==='playing';n++){h.step();s=h.state();const L=s.eiffel?.lift;if(L&&phases[phases.length-1]!==L.phase)phases.push(L.phase);if(L?.phase==='fly'){x0=Math.min(x0,s.rivalState.x);x1=Math.max(x1,s.rivalState.x);}yTop=Math.min(yTop,s.rivalState.y);}
  assert.deepEqual(phases,['lift','fly'],'up off the summit, then away');assert.ok(x1-x0>E.flySpeed*E.flyTime*.8,'east');assert.ok(yTop<C.ground-E.summit-E.liftHeight,'above the summit');
  s=h.state();assert.equal(s.modeNow,'conquered');assert.ok(s.rivalState.retreated&&s.rivalState.dead);
  const perm=JSON.parse(saved.get(PERMANENT_KEY)!);assert.ok(perm.conquered.includes('par'),'Paris conquered');assert.ok(perm.unlocked.includes('Myrmex'),'Myrmex unlocks');
  assert.equal(CAMPAIGN[CAMPAIGN.indexOf('par')+1],'syd','Sydney is next on the route');assert.ok(!perm.conquered.includes('syd'));
 }finally{h.release();h.cleanup();}
});

test('real loop: another boss at the Tour Eiffel (Free Play, Mogurodon) still needs the legs, and only climbs to the stage\'s heights',async()=>{
 const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 try{h.click('#freeplay');h.node('#free-kaiju').value='Kaiban';h.node('#free-city').value=String(PAR);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(EI);h.click('#free-start');h.step(20);h.test().shield(1e9);
  wake(h);const max=h.state().rivalState.maxHP;for(let n=0;n<120;n++){h.test().hurtRival(max);h.step();}let s=h.state();
  assert.equal(s.eiffel.stage,0,'no break on health alone');assert.ok(Math.abs(s.rivalState.hp-max*E.floor)<1e-6,'the floor holds for him too');
  h.test().throughLeg();steps(h,E.warn+3);s=h.state();assert.equal(s.eiffel.stage,1,'the leg and the health together');
  steps(h,6);s=h.state();assert.ok(s.rivalState.y+s.rivalState.h>=C.ground-E.p2-4,'no higher than the second platform yet');
 }finally{h.release();h.cleanup();}
});
