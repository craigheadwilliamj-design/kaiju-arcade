// Paris rework, card 2: the swarm. The per-level schedule (`swarm`), roof hives that burst into wild drones and dissolve under acid,
// strays, acid and flame killing drones, auto-bursting hives and the scripted rising. See docs/PAR_REWORK.md and HIVE in src/config.ts.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,KAIJU} from '../src/campaign.ts';
import {HIVE} from '../src/config.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),levels=LEVELS[PAR],at=(name:string)=>levels.findIndex(b=>b.name===name);
const OPERA=at('Opéra and the Grands Boulevards'),MONT=at('Montparnasse and the Catacombs'),INV=at('Les Invalides'),CITE=at('Île de la Cité');
const SWARM_FIELDS=['swarm','hives','hivesAuto','swarmOn'];
// Free Play in Paris with any kaiju (Tlézcatl's flame, Myrmex's Ultimate).
async function free(kaiju:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(PAR);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);return h;}
// Stand just west of building i, facing it.
const face=(h:any,f:number)=>{if(h.state().face!==f){const k=f>0?'KeyD':'KeyA';h.down(k);h.step(4);h.up(k);h.step(2);}};
// Move to a spot with 260 px of open, dry street ahead (no solid building, not the Seine), so a flame or stream isn't stopped by a wall at the jaws.
const open=(h:any)=>{const s=h.state(),w=s.width,solid=s.buildings.filter((b:any)=>b.hp>0&&b.kind!=='tiny');
 for(let x=300;x<s.worldWidth-600;x+=20)if(!solid.some((b:any)=>b.x<x+w+260&&b.x+b.w>x)&&!(s.depth(x+w/2)>0)&&!(s.depth(x+w+260)>0)){h.test().teleport(x);h.step(10);return;}
 assert.fail('no open street');};
// A screen of wild drones in front of the kaiju, from its feet to above its head, out to 200 px.
const grid=(h:any)=>{const m=h.state();for(let x=20;x<=200;x+=20)for(let y=-40;y<=m.height;y+=14)h.test().spawnWild(m.x+m.width+x,m.y+y,1);};
// Stand right beside building i, facing it, on whichever side is open (a teleport into a neighbour is pushed back out of it).
const beside=(h:any,i:number,gap=6)=>{const b=h.state().buildings[i],w=h.state().width;
 h.test().teleport(b.x-w-gap);h.step(2);let f=1;if(Math.abs(h.state().x+w+gap-b.x)>8){h.test().teleport(b.x+b.w+gap);h.step(2);f=-1;}
 assert.ok(Math.abs(f>0?h.state().x+w+gap-b.x:h.state().x-b.x-b.w-gap)<=8,`reached building ${i}`);
 if(h.state().face!==f){const k=f>0?'KeyD':'KeyA';h.down(k);h.step(4);h.up(k);}h.step(10);return b;};

test('the schedule: Paris alone sets the swarm, a state per act, hives from Act 2 on (card 3 adds Les Halles\' own), auto hives in Montparnasse and the rising at Les Invalides',()=>{
 for(const [i,city] of LEVELS.entries())if(i!==PAR)for(const b of city)for(const k of SWARM_FIELDS)assert.equal((b as any)[k],undefined,`${b.name} has no ${k}`);
 assert.deepEqual(levels.map(b=>b.swarm),[1,1,1,2,2,2,3,3,4,3]);
 // Les Halles' first hives come with its real layout (card 3); the placeholder has strays only.
 assert.deepEqual(levels.map(b=>!!b.hives?.length),[false,false,true,true,true,true,true,true,false,true]);
 assert.deepEqual(levels.filter(b=>b.hivesAuto).map(b=>b.name),['Montparnasse and the Catacombs']);
 assert.deepEqual(levels.filter(b=>b.swarmOn).map(b=>b.name),['Les Invalides']);assert.equal(levels[INV].swarmOn,'target');assert.equal(levels[INV].swarm,3);
 assert.ok(LEVELS[cityIndexOf('par-classic')].every(b=>b.swarm===undefined&&b.hives===undefined),'par-classic has no swarm');
});

test('a level without a swarm state runs none of it: no strays, no hives, no tint',async()=>{
 const h=await bootCampaign(.75,{city:'mex',kaiju:'Tlézcatl'});
 try{h.step(120);const s=h.state();assert.equal(s.swarmState,0);assert.equal(s.wild,0);assert.equal(s.hiveList.length,0);}finally{h.cleanup();}
});

test('strays: state 1 keeps HIVE.strays[0] wild drones in view; state 4 doubles state 3',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(CITE);h.step(60);let s=h.state();assert.equal(s.swarmState,1);assert.equal(s.strays,HIVE.strays[0]);assert.equal(s.hiveList.length,0);
  h.test().setSwarm(4);for(let n=0;n<60*12;n++)h.step();s=h.state();assert.equal(s.strays,Math.min(HIVE.strayCap,HIVE.strays[2]*2),'topped up to twice state 3');
  h.test().setSwarm(0);h.step(2);assert.equal(h.state().strays,0,'state 0 clears them');
 }finally{h.cleanup();}
});

test('a hive bursts when its building is hit: wild drones pour out and go for the nearest troop or the kaiju',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(OPERA);h.step(20);const hv=h.state().hiveList[0];assert.equal(hv.state,'live');const w0=h.state().wild;
  beside(h,hv.building);for(let n=0;n<8&&h.state().hiveList[0].state==='live';n++){h.tap('KeyJ');h.step(20);}
  let s=h.state();assert.equal(s.hiveList[0].state,'burst','a punch bursts it');assert.equal(s.hiveBursts,1);assert.ok(s.wild>=w0+HIVE.burst[1]-1,`drones came out (${w0} -> ${s.wild})`);
  const hp=s.hp;for(let n=0;n<60*6;n++)h.step();s=h.state();assert.ok(s.wildStung.kaiju+s.wildStung.units>0,`they stung something (${JSON.stringify(s.wildStung)})`);
  assert.ok(s.wildStung.kaiju===0||s.hp<hp+20,'the kaiju takes stings like any hit');
 }finally{h.cleanup();}
});

test('acid dissolves a hive without a burst: Belial\'s stream on its building',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(OPERA);h.step(20);const hv=h.state().hiveList[0],b=h.state().buildings[hv.building];
  beside(h,hv.building,120);void b;
  h.down('KeyL');for(let n=0;n<90&&h.state().hiveList[0].state!=='dissolved';n++)h.step();h.up('KeyL');h.step(5);
  const s=h.state();assert.equal(s.hiveList[0].state,'dissolved','the acid ate it');assert.equal(s.hiveDissolved,1);assert.equal(s.hiveBursts,0,'no drones came out');
 }finally{h.cleanup();}
});

test('a hive whose building falls bursts with it',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(OPERA);h.step(20);const hv=h.state().hiveList[1];h.test().smash(hv.building);h.step(3);
  assert.ok(h.state().buildings[hv.building].hp<=0,'the building is down');assert.equal(h.state().hiveList[1].state,'burst');
 }finally{h.cleanup();}
});

test('wild drones sting the kaiju when nothing else is near; the stream kills the drones it passes through',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(CITE);h.step(20);h.test().setSwarm(0);h.step(2);const s0=h.state(),cx=s0.x+s0.width/2;
  h.test().spawnWild(cx,s0.y+20,3);const hp=s0.hp;for(let n=0;n<60*4;n++)h.step();let s=h.state();assert.ok(s.wildStung.kaiju>0,'stung');assert.ok(s.hp<hp,`hurt (${hp} -> ${s.hp})`);
  // A screen of drones hanging in front of the jaws: the stream goes through some of them.
  const k=h.state().wildKilled;open(h);face(h,1);h.down('KeyL');for(let n=0;n<60&&h.state().jet!=='on';n++)h.step();grid(h);for(let n=0;n<20;n++)h.step();h.up('KeyL');h.step(4);
  assert.ok(h.state().wildKilled>k,`the acid killed drones (${k} -> ${h.state().wildKilled})`);
 }finally{h.release();h.cleanup();}
});

test('Tlézcatl\'s flame kills wild drones too (Free Play)',async()=>{
 const h=await free('Tlézcatl',CITE);
 try{h.test().setSwarm(0);h.step(2);open(h);face(h,1);
  h.down('KeyL');for(let n=0;n<60&&h.state().jet!=='on';n++)h.step();assert.equal(h.state().jet,'on','breathing');grid(h);for(let n=0;n<20;n++)h.step();h.up('KeyL');h.step(4);
  assert.ok(h.state().wildKilled>0,'burned');
 }finally{h.release();h.cleanup();}
});

test('Myrmex\'s own Swarm stays his: its drones are not wild, and his Ultimate on a swarm level leaves the violet cast to them alone',async()=>{
 const h=await free('Myrmex',CITE);
 try{h.test().setSwarm(0);h.step(2);h.test().fillUltimate();h.tap('KeyU');let ult=0;for(let n=0;n<60*3;n++){h.step();ult=Math.max(ult,h.state().ultDrones);}
  const s=h.state();assert.ok(ult>0,'the Swarm came out');assert.equal(s.wild,0,'none of them is wild');assert.equal(s.wildStung.kaiju,0,'nothing stung him');
 }finally{h.release();h.cleanup();}
});

test('hivesAuto: Montparnasse\'s hives throb, then burst on their own, in turn',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(MONT);h.step(2);assert.equal(h.state().swarmState,3);let warned=false;
  for(let n=0;n<60*(HIVE.autoFirst+1);n++){h.step();if(h.state().hiveList[0].state==='warn')warned=true;}
  const s=h.state();assert.ok(warned,'it throbbed first');assert.equal(s.hiveList[0].state,'burst');assert.ok(s.hiveList.slice(2).every((v:any)=>v.state!=='burst'),'the rest wait their turn');
 }finally{h.cleanup();}
});

test('the rising: Les Invalides goes from 3 to 4 when its target falls, once; no other level rises',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});
 try{h.test().goto(INV);h.step(5);assert.equal(h.state().swarmState,3);h.test().hitTarget(1e9);h.step(3);let s=h.state();assert.equal(s.swarmState,4);assert.equal(s.swarmRisen,1);
  h.step(60);assert.equal(h.state().swarmRisen,1,'once');
  h.test().goto(MONT);h.step(5);h.test().hitTarget(1e9);h.step(3);assert.equal(h.state().swarmState,3,'Montparnasse has no target trigger');
 }finally{h.cleanup();}
});
