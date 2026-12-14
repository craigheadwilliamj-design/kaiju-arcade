// Paris rework, card 3: Act 1. Île de la Cité (the outfall start, the drain dive), Le Marais and the Hôtel de Ville (CRS water cannons, the mairie target),
// Les Halles and Châtelet (the first real hives, the crystal). Data checks, then real-loop checks through the game's own update loop. See docs/PAR_REWORK.md,
// PAR1 / DRAIN / CANNON in src/config.ts.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CONFIG as C,PAR1,DRAIN,CANNON,HIVE,COMBAT as B} from '../src/config.ts';
import {checkParts} from '../src/hitbox.ts';
import {profileY} from '../src/terrain.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,KAIJU} from '../src/campaign.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),[CITE,MARAIS,HALLES]=LEVELS[PAR].slice(0,3),sc=(n:number)=>Math.round(n*C.cityScale);
const ACT1_FIELDS=['drains','cannons','bateaux','response'];
// Campaign (Belial, forced in Paris) at block b.
const boot=async(block:number,x?:number)=>{const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});h.test().goto(block,x);h.step(2);return h;};
// Free Play in Paris with any kaiju.
async function free(kaiju:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(PAR);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);return h;}
// Drop into grate i and ride it to its partner; returns the state when it has surfaced.
const ride=(h:any,i:number)=>{h.test().onGrate(i);h.step(6);assert.ok(h.state().onGrate,'standing on the grate');h.tap('KeyS');h.step(1);
 return h.state();};
const surface=(h:any)=>{for(let n=0;n<Math.ceil((DRAIN.drop+DRAIN.travel)*60)+30&&h.state().drainDive;n++)h.step();h.step(4);return h.state();};

test('Act 1 data: three levels, Stage 1, cap 1 (Les Halles\' crystal lifts it to 2), tiers 1/2/2, swarm 1, police, the Gendarmerie at Les Halles',()=>{
 assert.deepEqual([CITE,MARAIS,HALLES].map(b=>[b.name,b.screens,b.kind]),[['Île de la Cité',7,'district'],['Le Marais and the Hôtel de Ville',7,'stronghold'],['Les Halles and Châtelet',7,'district']]);
 for(const b of [CITE,MARAIS,HALLES]){assert.equal(b.startStage,1);assert.equal(b.cap,1);assert.equal(b.swarm,1);assert.ok(b.police);assert.equal(b.response,1,`${b.name}: the police response stops at evacuation`);
  assert.equal(b.air,undefined,`${b.name}: no gunship in Act 1`);}
 assert.deepEqual([CITE.tier,MARAIS.tier,HALLES.tier],[1,2,2]);
 assert.equal(HALLES.capLift,2);assert.ok(HALLES.crystal!==undefined);assert.equal(CITE.capLift,undefined);assert.equal(MARAIS.capLift,undefined);assert.equal(CITE.crystal,undefined);assert.equal(MARAIS.crystal,undefined);
 assert.ok(HALLES.guard);assert.equal(CITE.guard,undefined);assert.equal(MARAIS.guard,undefined);
 assert.equal(MARAIS.target!.art,'mairie');assert.equal(MARAIS.target!.label,'HÔTEL DE VILLE');assert.ok(MARAIS.garrison!.length>=4,'the police post round the facade');
 assert.equal(CITE.target,undefined);assert.equal(HALLES.target,undefined);
 // Layout: inside the world, solid buildings never overlap, hitbox parts well-formed.
 for(const L of [CITE,MARAIS,HALLES]){const W=levelWidth(L),sol=L.buildings.filter(b=>b.kind!=='tiny').sort((p,q)=>p.x-q.x);
  for(let i=0;i<sol.length;i++){assert.ok(sol[i].x>=0&&sol[i].x+sol[i].w<=W,`${L.name}: ${sol[i].label} inside`);if(i)assert.ok(sol[i].x>=sol[i-1].x+sol[i-1].w-1,`${L.name}: ${sol[i].x} overlaps ${sol[i-1].x}`);}
  for(const b of L.buildings)if(b.parts)assert.deepEqual(checkParts(b.parts,b.w,b.h),[],b.label||b.deco);}
});

test('Île de la Cité data: the outfall start in the Seine, the lower quay, the step up, Notre-Dame and the Sainte-Chapelle, the Pont Neuf, bateaux-mouches',()=>{
 const G=CITE.ground!,R=PAR1.river,Q=PAR1.quay;assert.ok(G&&CITE.spawn!==undefined);
 assert.ok(CITE.spawn!>sc(PAR1.outfall.x0)&&CITE.spawn!<sc(PAR1.outfall.x1),'spawns in the outfall');
 const w=CITE.water!.find(v=>v[0]<=CITE.spawn!&&v[1]>=CITE.spawn!)!;assert.ok(w,'in a water band');assert.ok(CITE.bands);
 assert.ok(profileY(G,CITE.spawn!)>w[2],'standing in the water, not on top of it');
 assert.equal(profileY(G,sc((R.shore+Q.step)/2+60)),C.ground+sc(Q.drop),'the lower quay');assert.equal(profileY(G,sc(Q.step+60)),C.ground,'the street above it');
 const nd=CITE.buildings.find(b=>b.label==='NOTRE-DAME')!;assert.ok(nd&&nd.landmark&&nd.shape==='twin');assert.ok(nd.parts!.some(p=>p.spire&&p.top>nd.h),'the rebuilt spire over the towers');
 assert.ok(CITE.buildings.some(b=>b.label==='SAINTE-CHAPELLE'&&b.deco==='chapelle'));
 assert.ok(CITE.bridge&&CITE.bridge.x0===sc(PAR1.pont.bridge[0]),'the Pont Neuf');assert.equal(CITE.water!.length,2,'the Seine at the start and under the bridge');
 assert.ok(CITE.boats!.length>=2,'police boats');assert.ok(CITE.bateaux!.length>=2&&CITE.bateaux!.every(([x,m])=>m===1&&CITE.water!.some(v=>x>=v[0]&&x<=v[1])),'moored bateaux on the water');
 assert.ok(CITE.drains!.length>=3&&CITE.drains!.length<=4,'three or four drain pairs');
});

test('drains sit on open street: never under a solid building, never in the water, never on the bridge deck; partners well apart',()=>{
 for(const L of [CITE,MARAIS])for(const [a,z] of L.drains!){assert.ok(z-a>sc(500),`${L.name}: a pair worth taking (${a} -> ${z})`);
  for(const x of [a,z]){assert.ok(!L.buildings.some(b=>b.kind!=='tiny'&&x>b.x-4&&x<b.x+b.w+4),`${L.name}: grate at ${x} is clear`);
   assert.ok(!(L.water??[]).some(v=>x>=v[0]-20&&x<=v[1]+20),`${L.name}: grate at ${x} is dry`);if(L.bridge)assert.ok(x<L.bridge.x0||x>L.bridge.x1,'not on the bridge');}}
 assert.equal(HALLES.drains,undefined,'Les Halles has the RER, not drains');
});

test('Les Halles data: the Forum\'s canopy over the crystal, Saint-Eustache, the fountain, the RER, five hives with one over the police post',()=>{
 const forum=HALLES.buildings.find(b=>b.deco==='canopee')!;assert.ok(forum,'La Canopée');assert.ok(HALLES.crystal!>forum.x&&HALLES.crystal!<forum.x+forum.w,'the crystal under the Forum');
 assert.ok(HALLES.buildings.some(b=>b.label==='SAINT-EUSTACHE'&&b.landmark));assert.ok(HALLES.subway&&HALLES.subway.length===1,'the RER');
 assert.equal(HALLES.hives!.length,5);
 const post=HALLES.units!.filter(([t])=>t==='police').map(([,x])=>x);assert.ok(HALLES.hives!.some(x=>post.some(p=>Math.abs(p-x)<sc(200))),'a hive right over the police post');
});

// Card 4 gave the Louvre (PAR 5) bateaux too (rideable ones on the Seine); every other Act 1 field stays in Act 1.
test('opt-in: no other level has drains, cannons, bateaux (bar the Louvre, card 4), a response cap or the mairie art, and Les Halles is the only Act 1 level with hives',()=>{
 for(const [i,city] of LEVELS.entries())for(const [j,b] of city.entries()){if(i===PAR&&j<3)continue;if(i===cityIndexOf('syd')&&b.name==='Darling Harbour and Pyrmont'){assert.deepEqual(Object.keys(b).filter(k=>(ACT1_FIELDS as readonly string[]).includes(k)),['bateaux'],'Darling Harbour reuses the boats (Sydney card 4)');continue;}if(i===cityIndexOf('syd')&&j===0&&b.name==='Circular Quay'){assert.deepEqual(Object.keys(b).filter(k=>(ACT1_FIELDS as readonly string[]).includes(k)).sort(),['bateaux','drains'],'Circular Quay reuses the drains and the boats (Sydney card 3)');continue;}
  for(const k of ACT1_FIELDS){if(k==='bateaux'&&i===PAR&&j===5)continue;if(k==='response'&&['Shimbashi','Shibuya','Tokyo Tower','Sumida River Fireworks'].includes(b.name)&&i===cityIndexOf('tyo'))continue;// Tokyo cards 4-5: Shimbashi tops out at martial law, Shibuya at the evacuation; Tokyo Tower (card 6) at martial law; the Sumida fireworks (card 9) at the evacuation.
  assert.equal((b as any)[k],undefined,`${b.name} has no ${k}`);}assert.notEqual(b.target?.art,'mairie',b.name);}
 assert.deepEqual(LEVELS[PAR].slice(0,3).map(b=>!!b.hives?.length),[false,false,true]);
 assert.equal(LEVELS[PAR][3].air?.length,2,'Act 2 keeps its gunships');
});

test('config: DRAIN lists the four underground kaiju and stops at Stage 2; CANNON rinses one stack a pass; Act 1 hives are smaller',()=>{
 assert.deepEqual([...DRAIN.kaiju].sort(),['Belial','Mogurodon','Myrmex','Tlézcatl']);assert.equal(DRAIN.maxStage,2);
 assert.ok(DRAIN.travel>0&&DRAIN.cooldown>DRAIN.travel&&DRAIN.mercy>0);
 assert.equal(CANNON.rinseStacks,1);assert.ok(CANNON.rinseTick>=.5);assert.ok(CANNON.push<100,'the push stays under a collision impact (no stagger)');
 assert.ok(HIVE.burst[0]<HIVE.burst[1],'state 1 hives burst into fewer drones');
});

test('real loop: Île de la Cité starts in the outfall, waist-deep in the Seine, and walks up onto the lower quay and the street',async()=>{
 const h=await boot(0);try{let s=h.state();assert.ok(s.inWater,'starts in the water');assert.ok(s.x+s.width/2<sc(PAR1.outfall.x1)+40);
  h.down('KeyD');for(let n=0;n<60*14&&h.state().x<sc(PAR1.quay.step)+200;n++){h.step();if(n%40===39&&h.state().grounded)h.tap('Space');}h.up('KeyD');
  s=h.state();assert.ok(s.x>sc(PAR1.quay.step)+100,`up on the street (${Math.round(s.x)})`);assert.ok(!s.inWater);
 }finally{h.cleanup();}
});

for(const k of ['Belial','Mogurodon','Tlézcatl','Myrmex'])test(`real loop: the drain dive carries ${k} grate to grate at Stage 1 and 2, hidden and unhurt, and comes up with its own burst`,async()=>{
 const h=k==='Belial'?await boot(0):await free(k,0);
 try{for(const stage of [1,2]){h.test().grow(stage);h.step(2);const i=stage===1?0:2,s0=ride(h,i);
   assert.ok(s0.drainDive,`${k} Stage ${stage} drops in`);const hp=s0.hp,to=s0.drains[s0.drains[i].partner].x,before={acid:s0.entityCounts.acidPools,lava:s0.entityCounts.lavaPools,chunks:s0.chunks,clouds:s0.entityCounts.clouds.length};
   h.step(Math.round(DRAIN.drop*60)+6);assert.equal(h.state().drainDive.phase,'under');assert.ok(h.state().mercy>0,'invulnerable while under');
   const s=surface(h);assert.equal(s.drainDive,null,'surfaced');assert.ok(Math.abs(s.x+s.width/2-to)<DRAIN.reach+4,`came up at the partner (${Math.round(s.x+s.width/2)} vs ${to})`);
   assert.ok(s.hp>=hp-.01,`unhurt (${hp} -> ${s.hp})`);assert.equal(s.drainStats.bursts[k],stage,'its own burst');
   if(k==='Belial')assert.ok(s.entityCounts.acidPools>before.acid,'acid puddles');
   if(k==='Tlézcatl')assert.ok(s.entityCounts.lavaPools>before.lava,'a lava pool');
   if(k==='Mogurodon')assert.ok(s.chunks>before.chunks,'earth and paving');
   if(k==='Myrmex')assert.ok(s.entityCounts.clouds.some((c:any)=>Math.abs(c.x-to)<80),'a venom cloud over the grate');
   // The grate rests: S on it again at once does nothing.
   h.step(10);h.tap('KeyS');h.step(1);assert.equal(h.state().drainDive,null,'the partner grate is resting');h.step(Math.ceil(DRAIN.cooldown*60)+10);}
 }finally{h.cleanup();}
});

for(const [k,stage] of [['Belial',3],['Kaiban',1],['Sargathoth',1],['Atomotitan',2]] as [string,number][])test(`real loop: ${k} at Stage ${stage} stands on a grate like a manhole: S does what it does anywhere`,async()=>{
 const h=k==='Belial'?await boot(0):await free(k,0);
 try{h.test().grow(stage);h.step(2);h.test().onGrate(0);h.step(6);const x=h.state().x;h.tap('KeyS');h.step(30);const s=h.state();
  assert.equal(s.drainDive,null);assert.equal(s.drainStats.dives,0);assert.equal(s.canDrain,false);assert.ok(Math.abs(s.x-x)<120,'still here');
 }finally{h.cleanup();}
});

test('real loop: troops lose the kaiju while it is under: wind-ups and bursts drop and nothing hits it',async()=>{
 const h=await boot(0);try{h.test().onGrate(0);h.step(4);const s0=h.state(),cx=s0.x+s0.width/2;
  for(const dx of [-180,-120,150,220])h.test().spawnUnit('police',cx+dx);h.test().spawnUnit('patrol',cx+260);h.step(50);
  const hp=h.state().hp;h.tap('KeyS');h.step(2);assert.ok(h.state().drainDive);
  let shooting=0;for(let n=0;n<Math.round((DRAIN.drop+DRAIN.travel)*60)-6;n++){h.step();const s=h.state();shooting+=s.militaryUnits.filter((u:any)=>u.hp>0&&(u.windup>0||u.pending)).length;}
  const s=h.state();assert.equal(shooting,0,'no unit winds up a shot while it is under');assert.ok(s.drainStats.blinded>0||shooting===0);assert.ok(s.hp>=hp-.01,'nothing hit it');
 }finally{h.cleanup();}
});

test('real loop: the Hôtel de Ville has art, a garrison and the CRS trucks; smashing it opens the exit',async()=>{
 const h=await boot(1);try{let s=h.state();assert.equal(s.objective.art,'mairie');assert.equal(s.objective.w,PAR1.mairieW);assert.equal(s.objective.h,PAR1.mairieH);
  h.test().teleport(s.objective.x-900);h.step(60*3);assert.ok(h.state().militaryUnits.some((u:any)=>u.type==='police'),'the garrison');
  for(let n=0;n<60*(CANNON.first+2);n++)h.step();s=h.state();assert.ok(s.cannons.stats.arrived>=1,'a water cannon joined the police');assert.equal(s.cannons.left,(MARAIS.cannons!)-s.cannons.stats.arrived);
  h.test().hitTarget(1e6);h.step(30);assert.ok(h.state().exitOpen,'the exit opens');
 }finally{h.cleanup();}
});

// Move to a spot with `ahead` px of open street east of the kaiju (no solid building), so a jet isn't stopped by a wall.
const open=(h:any,ahead=300)=>{const s=h.state(),w=s.width,solid=s.buildings.filter((b:any)=>b.hp>0&&b.kind!=='tiny');
 for(let x=300;x<s.worldWidth-600;x+=20)if(!solid.some((b:any)=>b.x<x+w+ahead&&b.x+b.w>x-40)){h.test().teleport(x);h.step(10);return;}
 assert.fail('no open street');};
test('real loop: a water cannon hoses the kaiju back and stings it a little, without staggering it',async()=>{
 const h=await boot(1);try{open(h);const s0=h.state(),cx=s0.x+s0.width;h.test().spawnUnit('cannon',cx+170);h.step(2);
  const x0=h.state().x,hp=h.state().hp;let held=0;for(let n=0;n<120;n++){h.step();if(!h.state().canAct)held++;}
  const s=h.state();assert.ok(s.cannons.stats.pushes>0,'the jet reached it');assert.ok(s.x<x0-6,`pushed back (${Math.round(x0)} -> ${Math.round(s.x)})`);
  assert.ok(s.hp<hp&&s.hp>hp-6,`a little damage (${hp} -> ${s.hp})`);assert.equal(held,0,'never staggered');
 }finally{h.cleanup();}
});

test('real loop: a water cannon rinses one corrosion stack per pass off a wall it sprays, no faster; with no cannon nothing rinses',async()=>{
 const h=await boot(1,sc(600));try{let s=h.state();const px=s.x+s.width;
  // The nearest solid building ahead of the kaiju; the truck beyond it, hosing west at the kaiju through it.
  const i=s.buildings.map((b:any,j:number)=>[b,j]).filter(([b]:any)=>b.hp>0&&b.kind!=='tiny'&&b.h>s.height*.6&&b.x>px+10&&b.w<150).sort((a:any,b:any)=>a[0].x-b[0].x)[0][1],b=s.buildings[i];
  h.test().teleport(b.x-s.width-30);h.step(2);
  // No cannon yet: three stacks stay three.
  h.test().corrodeBuilding(i,3);h.step(90);assert.equal(h.state().corrosion[i],3,'nothing else rinses');
  h.test().spawnUnit('cannon',b.x+b.w+40);const seen:number[]=[];let drops:number[]=[];
  for(let n=0;n<60*3;n++){h.step();const st=h.state().corrosion[i];if(seen.length&&st<seen.at(-1)!){assert.equal(seen.at(-1)!-st,CANNON.rinseStacks,'one stack a pass');drops.push(n);}seen.push(st);}
  assert.ok(drops.length>=2,`rinsed down (${seen.filter((v,j)=>!j||v!==seen[j-1]).join(' -> ')})`);
  for(let j=1;j<drops.length;j++)assert.ok(drops[j]-drops[j-1]>=Math.floor(CANNON.rinseTick*60)-1,`no faster than one a rinseTick (${drops.join(',')})`);
  assert.ok(h.state().cannons.stats.stacks>=2);
 }finally{h.cleanup();}
});

test('real loop: the jet rinses a corroded unit it passes over',async()=>{
 const h=await boot(1);try{open(h);const s0=h.state(),cx=s0.x+s0.width;h.test().spawnUnit('police',cx+60);h.test().spawnUnit('cannon',cx+200);h.step(1);
  const ui=h.state().militaryUnits.findIndex((u:any)=>u.type==='police'&&Math.abs(u.x-(cx+60))<30);h.test().corrodeUnit(ui,2);
  let min=2;for(let n=0;n<90;n++){h.step();min=Math.min(min,h.state().unitCorrosion[ui]??0);}
  assert.ok(min<2,'the officer in the stream is rinsed');assert.ok(h.state().cannons.stats.stacks>=1);
 }finally{h.cleanup();}
});

test('real loop: Les Halles\' hives sit on roofs; a punch bursts one into HIVE.burst[0] drones; the crystal lifts the cap to 2',async()=>{
 const h=await boot(2);try{let s=h.state();assert.equal(s.swarmState,1);assert.equal(s.hiveList.length,5,'five hives placed');assert.ok(s.hiveList.every((v:any)=>v.building>=0&&v.state==='live'));
  const w0=s.wild;h.test().burstHive(0);h.step(2);s=h.state();assert.equal(s.hiveList[0].state,'burst');assert.ok(s.wild-w0>=HIVE.burst[0]-1&&s.wild-w0<=HIVE.burst[0],`${HIVE.burst[0]} drones (${s.wild-w0})`);
  assert.equal(s.growthCap,1);assert.ok(s.formationX!==null&&Math.abs(s.formationX-HALLES.crystal!)<2,'the crystal stands where the level puts it');
  const forum=HALLES.buildings.find(b=>b.deco==='canopee')!;h.test().teleport(forum.x+forum.w/2-s.width/2);h.step(30);s=h.state();assert.ok(s.x>forum.x&&s.x+s.width<forum.x+forum.w,'under the canopy');
  for(let n=0;n<240&&h.state().growthCap<2;n++){if(h.state().canAct&&h.state().cooldown<=0)h.tap('KeyJ');h.step(6);}h.step(30);
  assert.equal(h.state().growthCap,2,'the crystal lifts the cap to 2');
 }finally{h.cleanup();}
});

test('real loop: no Act 1 field runs elsewhere: a Mexico City level has no grates, no water cannons, no bateaux, and its response reaches martial law',async()=>{
 const h=await bootCampaign(.75,{city:'mex',kaiju:'Tlézcatl'});
 try{h.step(60);const s=h.state();assert.equal(s.drains.length,0);assert.equal(s.cannons.left,0);assert.equal(s.cannons.live.length,0);assert.ok(!s.vehicles.some((v:any)=>v.kind==='trajinera'));
  h.test().spawnUnit('cannon',s.x+200);h.step(90);assert.equal(h.state().cannons.stats.pushes,0,'no jet off a cannons level');
 }finally{h.cleanup();}
});

// A small bot for the non-Belial runs: walk east (to the target, if any), punching what is in the way, hopping when stuck, Ultimate when full; at the east end with the
// exit still shut, it goes back for the nearest standing building until the quota is met.
function run(h:any,frames:number){let lastX=-1,stuck=0,back=false;
 for(let n=0;n<frames/6;n++){const s=h.state();if(s.mode!=='playing')break;const px=s.x+s.width/2;
  if(s.ultimate>=100&&s.canAct)h.tap('KeyU');
  let goal=s.worldWidth-s.width;if(s.objectiveHP>0)goal=s.objective.x-s.objective.w/2-s.width-20;
  else if(!s.exitOpen&&(back||px>s.worldWidth-s.width*3)){back=true;const t=s.buildings.filter((b:any)=>b.hp>0).sort((a:any,b:any)=>Math.abs(a.x-px)-Math.abs(b.x-px))[0];if(t)goal=t.x>=px?t.x-s.width-20:t.x+t.w+20;}
  h.up('KeyA');h.up('KeyD');const dir=goal>s.x+2?1:goal<s.x-2?-1:0;if(dir)h.down(dir>0?'KeyD':'KeyA');
  const near=s.buildings.some((b:any)=>b.hp>0&&b.kind!=='tiny'&&b.x<px+s.width+40&&b.x+b.w>px-s.width-40)||s.objectiveHP>0&&Math.abs(goal-s.x)<10||s.militaryUnits.some((u:any)=>u.hp>0&&Math.abs(u.x-px)<110);
  if(near&&s.canAct&&s.cooldown<=0)h.tap('KeyJ');h.step(6);
  const a=h.state();if(Math.abs(a.x-lastX)<.1)stuck++;else stuck=0;lastX=a.x;if(stuck>25&&a.canAct){h.tap('Space');stuck=0;}}
 h.release?.();return h.state();}

for(const [k,block] of [['Mogurodon',0],['Tlézcatl',1],['Myrmex',2]] as [string,number][])test(`real loop: a non-Belial run: ${k} plays ${LEVELS[PAR][block].name} through (Free Play)`,async()=>{
 const h=await free(k,block);try{const s=run(h,60*150);
  assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));  assert.equal(s.mode,'results',`${k} got through (${s.mode}, x=${Math.round(s.x)}/${s.worldWidth})`);
 }finally{h.cleanup();}
});
