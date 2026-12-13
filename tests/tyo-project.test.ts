// Tokyo rework, card 2: the project (docs/TYO_REWORK.md "The project schedule"; PROJECT, WALKER, LOCK in src/config.ts). One opt-in level field,
// `mecha`: 1 the rollout on the skyline and the broadcast (cosmetic), 2 prototype walkers join the response, 3 MechaKaiban's targeting laser paints
// the kaiju from the bay and a salvo lands on the painted spot, 4 the launch (Ichigaya switches 3 to 4 when its target falls; Tokyo Tower is 4).
import {test} from 'node:test';import assert from 'node:assert/strict';
import {PROJECT,WALKER,LOCK,UNIT_CONFIG} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {createMilitary,spawnUnit,hitUnit,intercept,GRABBABLE_UNITS,ROSTERS} from '../src/military.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO];
async function level(name:string,kaiju='Atomotitan'){const h=await bootCampaign(.75,{city:'tyo',kaiju});h.test().gotoCity('tyo',levels.findIndex(b=>b.name===name));h.step(5);h.test().clearUnits();return h;}
const pj=(h:any)=>h.state().project;

test('data: the plan\'s schedule per level, Ichigaya launches, no other city opts in',()=>{
 const want:Record<string,number>={'Odaiba':1,'Shimbashi':1,'Akihabara':1,'Shibuya':2,'Shinjuku':2,'The Shinkansen line':2,'Asakusa and the Sumida':3,'Ichigaya':3,'Tokyo Tower':4,'Sumida River Fireworks':1};
 for(const b of levels)assert.equal(b.mecha,want[b.name],b.name);
 assert.deepEqual(levels.filter(b=>b.launch).map(b=>b.name),['Ichigaya']);
 LEVELS.forEach((c,ci)=>{if(ci!==TYO)for(const b of c){assert.equal(b.mecha,undefined,`${CITIES[ci].id} ${b.name}`);assert.equal(b.launch,undefined);}});
 assert.ok(!ROSTERS.some(r=>r.includes('walker')),'the walker is never in a squad roster: the project fields it');
});

test('config: the walker is slow and tough, the lock gives time to get to cover',()=>{
 assert.ok(UNIT_CONFIG.walker.speed<UNIT_CONFIG.soldier.speed&&UNIT_CONFIG.walker.hp>UNIT_CONFIG.tank.hp);
 assert.ok(WALKER.armour<1&&WALKER.punch.windup>0&&WALKER.fist.windup>0);assert.ok(GRABBABLE_UNITS.has('walker'));
 assert.ok(LOCK.blockBreak<LOCK.paint&&LOCK.hold>0&&LOCK.retry<LOCK.every);assert.ok(PROJECT.broadcast.length>0);
});

test('armour: a blow or a blast on a walker is cut, a thrown prop or a shot lands in full',()=>{
 const s=createMilitary(3,0),u=spawnUnit(s,'walker',400);
 assert.equal(hitUnit(s,u,50,'player',0,1,false,'melee'),50*WALKER.armour);assert.equal(hitUnit(s,u,20,'player',0,1,false,'blast'),20*WALKER.armour);
 assert.equal(hitUnit(s,u,40,'player',0,1,false,'thrown'),40);assert.equal(hitUnit(s,u,10,'player',0,1,false,'ranged'),10);
});

test('state 1: the transporter crosses the skyline now and then; no walkers, no lock',async()=>{
 const h=await level('Odaiba');
 try{assert.equal(pj(h).state,1);let seen=0;for(let n=0;n<60*(PROJECT.rollout.first+2);n++){h.step();if(pj(h).flights)seen++;}
  assert.ok(seen>0,'a rollout crossed');assert.ok(pj(h).stats.rollouts>=1);
  for(let n=0;n<60*20;n++)h.step();assert.equal(pj(h).stats.walkers,0);assert.equal(pj(h).stats.paints,0);
 }finally{h.release();h.cleanup();}
});

test('state 2: a walker walks in; from range it fires a rocket fist, up close it winds up a punch that lands',async()=>{
 const h=await level('Shibuya');
 try{assert.equal(pj(h).state,2);h.test().walkerNow();h.step(2);assert.equal(pj(h).walkers.length,1,'one walker walks in');
  // From range (500 px off): the rocket fist.
  h.test().clearUnits();let k=h.state();h.test().spawnUnit('walker',k.x+k.width+500);let fist=false;
  for(let n=0;n<60*8&&!fist;n++){h.step();if(pj(h).fists)fist=true;}assert.ok(fist,'a rocket fist was fired from range');
  // Up close: the punch.
  h.test().clearUnits();k=h.state();h.test().spawnUnit('walker',k.x+k.width+10);h.test().shield(0);let punch=false;
  for(let n=0;n<60*5&&!punch;n++){h.step();if(pj(h).walkers[0]?.pending==='punch')punch=true;}assert.ok(punch,'it wound up a punch up close');
  const hp0=h.state().hp;for(let n=0;n<60&&pj(h).walkers[0]?.pending==='punch';n++)h.step();h.step(2);assert.ok(h.state().hp<hp0,`the punch landed (${hp0} -> ${h.state().hp})`);
 }finally{h.release();h.cleanup();}
});

test('the walker is too heavy at Stage 1 and grabbed at Stage 2',async()=>{
 const h=await level('Shibuya');
 try{for(const [stage,grab] of [[1,false],[2,true]] as [number,boolean][]){h.test().clearUnits();h.test().grow(stage);h.step(2);const s=h.state();
   h.test().spawnUnit('walker',s.face>0?s.x+s.width-6:s.x-30);h.step();h.tap('KeyH');h.step(3);
   assert.equal(h.state().held==='walker',grab,`Stage ${stage}`);if(h.state().held){h.tap('KeyH');h.step(30);}}
 }finally{h.release();h.cleanup();}
});

test('state 3: the laser paints him, the spot locks, and the salvo lands there: standing still hurts, moving off dodges it',async()=>{
 const h=await level('Asakusa and the Sumida');
 try{assert.equal(pj(h).state,3);const open=h.state().worldWidth*.5;
  // An open stretch with nothing between him and the bay: clear the buildings east of him.
  const clear=()=>{const s=h.state();s.buildings.forEach((b:any,i:number)=>{if(b.x>s.x-200&&b.hp>0)h.test().hitBuilding(i,1e9);});h.step(60*4);};
  h.test().teleport(open);clear();h.test().clearUnits();h.test().shield(0);h.test().lockNow();h.step(2);assert.equal(pj(h).lock?.phase,'paint');
  for(let n=0;n<60*(LOCK.paint+.2);n++){h.step();h.test().clearTroops();}assert.equal(pj(h).lock?.phase,'locked',JSON.stringify(pj(h)));
  const hp0=h.state().hp;for(let n=0;n<60*4;n++){h.step();h.test().clearTroops();}
  assert.equal(pj(h).stats.missiles,LOCK.salvo);assert.ok(pj(h).stats.landed>=1);assert.ok(h.state().hp<hp0,'standing on the spot, he is hit');
  // Again, and walk out of the ring once it locks.
  h.test().lockNow();h.step(2);for(let n=0;n<60*(LOCK.paint+.2);n++){h.step();h.test().clearTroops();}assert.equal(pj(h).lock?.phase,'locked');
  h.test().shield(0);h.down('KeyA');h.step(60*LOCK.hold*.9);h.up('KeyA');const d1=h.state().damageTaken;for(let n=0;n<60*3;n++){h.step();h.test().clearTroops();}
  assert.equal(h.state().damageTaken,d1,'moved off, the salvo misses');
 }finally{h.release();h.cleanup();}
});

test('state 3: a building between him and the bay breaks the lock',async()=>{
 const h=await level('Asakusa and the Sumida');
 try{const s=h.state(),i=s.buildings.findIndex((b:any)=>b.hp>0&&b.h>200&&b.x>s.worldWidth*.3);const b=s.buildings[i];
  h.test().teleport(b.x-s.width-60);h.step(3);assert.ok(pj(h).blocked,'the tower east of him is in the line');
  h.test().lockNow();h.step(2);for(let n=0;n<60*(LOCK.blockBreak+.3);n++)h.step();
  assert.equal(pj(h).lock,null);assert.equal(pj(h).stats.broken,1);assert.equal(pj(h).stats.locks,0);
 }finally{h.release();h.cleanup();}
});

test('Atomotitan\'s Fission Beam, swung up at the incoming salvo, shoots the missiles down',async()=>{
 const h=await level('Asakusa and the Sumida');
 try{h.test().teleport(h.state().worldWidth*.5);const s=h.state();s.buildings.forEach((b:any,i:number)=>{if(b.x>s.x-200&&b.hp>0)h.test().hitBuilding(i,1e9);});h.step(60*4);
  h.test().clearUnits();h.test().shield(99);h.test().lockNow();h.step(2);assert.equal(h.state().face,1,'facing the bay');
  for(let n=0;n<60*LOCK.paint;n++){h.step();h.test().clearTroops();}
  h.down('KeyL');h.step(60*1.4);h.down('KeyW');h.up('KeyL');for(let n=0;n<60*3;n++){h.step();h.test().clearTroops();}h.up('KeyW');
  const st=pj(h).stats;assert.equal(st.missiles,LOCK.salvo);assert.ok(st.downed>=2,`downed ${st.downed} of ${st.missiles}`);
 }finally{h.release();h.cleanup();}
});

test('the salvo missiles are rockets: anything that stops a rocket shoots one down, and it counts as downed',()=>{
 const s=createMilitary(4,0);const p:any={id:1,weapon:'rocket',x:0,y:0,vx:0,vy:0,life:4,owner:0,damage:LOCK.damage,radius:LOCK.radius,strength:LOCK.strength,dead:false,age:0,startX:0,startY:0,targetX:0,flight:1,salvo:true};
 s.projectiles.push(p);assert.ok(intercept(s,p));assert.ok(p.dead&&p.downed);
});

test('state 4: Ichigaya launches when its target falls (no more lock); Tokyo Tower starts launched',async()=>{
 let h=await level('Ichigaya');
 try{assert.equal(pj(h).state,3);h.test().hitTarget(1e9);h.step(3);assert.equal(pj(h).state,4);assert.equal(h.state().banner,'MECHAKAIBAN LAUNCH');
  h.test().lockNow();for(let n=0;n<60*6;n++)h.step();assert.equal(pj(h).stats.paints,0,'the lock stops at launch');assert.ok(pj(h).flights>=1,'the helicopters cross');
 }finally{h.release();h.cleanup();}
 h=await level('Tokyo Tower');try{assert.equal(pj(h).state,4);}finally{h.release();h.cleanup();}
});

test('no other city is touched: tyo-classic and Hong Kong run state 0',async()=>{
 const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});
 try{for(const id of ['tyo-classic','hkg']){h.test().gotoCity(id,0);h.step(5);assert.equal(pj(h).state,0,id);for(let n=0;n<60*20;n++)h.step();assert.equal(pj(h).stats.walkers,0);}
 }finally{h.release();h.cleanup();}
});
