// HKG rework card 9: Central (docs/HKG_REWORK.md; FEEDER in src/config.ts, BlockDef finale.feeders). Atomotitan comes up out of the harbour plugged into the
// grid: each phase a lit tower feeds his plates, and a break needs both his health at its fraction and that feeder torn down, in either order. Each break puts a
// band of the skyline out; the last phase is lights out and unlocks Atom Rave. At 0 health he wades back out (the retreat). The harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {FEEDER,ATOMOTITAN_BOSS as AB,CONFIG as C} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),L=LEVELS[HKG],CI=L.findIndex(b=>b.name==='Central'),B=L[CI];
const fd=(h:any)=>h.state().feedState,rv=(h:any)=>h.state().rivalState;
const boot=async()=>{const h=await bootCampaign(.75,{city:'nyc',kaiju:'Sargathoth'});h.test().gotoCity('hkg',CI);h.step(30);h.test().clearUnits();h.test().shield(1e9);return h;};
async function wake(h:any){h.test().teleport(B.finale!.wake+80);h.step(Math.round(60*(FEEDER.emerge+.6)));assert.ok(h.state().finaleState.woke);assert.equal(fd(h).emerge,0);return h.test();}
const hurtTo=(h:any,f:number)=>{const r=rv(h);h.test().hurtRival(Math.max(0,r.hp-(f-.02)*r.maxHP));h.step(2);};
// Bring this phase's feeder down through the real damage path.
function fell(h:any){for(let k=0;k<40&&fd(h).feeder;k++){h.test().hitBuilding(fd(h).feeder.i,5000);h.step(10);}h.step(30);assert.equal(fd(h).feeder,null,'the feeder is down');}

test('the level: Statue Square, then the towers and the harbour; three grids; the finale opts in to two feeders, IFC then HSBC',()=>{
 assert.equal(B.kind,'boss');assert.equal(B.grids?.length,3);assert.equal(B.finale!.breaks.length,2);assert.equal(B.finale!.feeders!.length,2);assert.deepEqual(B.finale!.bands,[2,1]);
 const at=(x:number)=>B.buildings.find(b=>b.x<=x&&b.x+b.w>=x&&b.kind!=='tiny')!;assert.deepEqual(B.finale!.feeders!.map(x=>at(x).label),['IFC TWO','HSBC BUILDING']);
 assert.ok(B.water!.length===1&&B.finale!.x>B.water![0][0],'he waits under the harbour');assert.ok(B.finale!.wake<B.finale!.feeders![1],'he wakes as the kaiju reaches the towers');
 for(const [i,city] of LEVELS.entries())for(const b of city)if(!(i===HKG&&b.name==='Central'))assert.equal((b.finale as any)?.feeders,undefined,`${CITIES[i].id} ${b.name}`);
});

test('the wake: dormant under the harbour, then up out of it; the first feeder feeds his plates',async()=>{
 const h=await boot();try{assert.equal(h.state().finaleState.woke,false);assert.ok(rv(h).dormant);await wake(h);assert.equal(rv(h).dormant,false);
  assert.ok(fd(h).live,'the IFC tower is feeding him');const p0=rv(h).atom.plate;h.step(60);assert.ok(rv(h).atom.plate>p0||rv(h).atom.plate===0,'the plates fill (or he spent them on a beam)');assert.ok(fd(h).fed>.5);
 }finally{h.release();h.cleanup();}
});

test('health alone never breaks: he holds at the break while the feeder stands; felling it then breaks him',async()=>{
 const h=await boot();try{const t=await wake(h);hurtTo(h,B.finale!.breaks[0]);h.step(10);assert.equal(fd(h).broken,0);
  t.hurtRival(1e6);h.step(5);const r=rv(h);assert.ok(r.hp>=B.finale!.breaks[0]*r.maxHP-1,'held at the break');assert.equal(fd(h).broken,0);
  fell(h);assert.equal(fd(h).broken,1,'the feeder down breaks him');assert.deepEqual(fd(h).bandsOut,[2],'the harbourfront goes dark');
 }finally{h.release();h.cleanup();}
});

test('a felled feeder alone never breaks; the health then does, in order; the last phase is lights out and unlocks Atom Rave',async()=>{
 const h=await boot();try{const t=await wake(h);fell(h);h.step(20);assert.equal(fd(h).broken,0,'feeder down at full health');
  hurtTo(h,B.finale!.breaks[0]);h.step(5);assert.equal(fd(h).broken,1);assert.equal(fd(h).next,1);assert.ok(fd(h).feeder,'the HSBC Building feeds him now');
  hurtTo(h,B.finale!.breaks[1]);h.step(20);assert.equal(fd(h).broken,1,'the next feeder still stands');
  fell(h);assert.equal(fd(h).broken,2);assert.equal(h.state().blackout.state,4,'lights out');assert.equal(fd(h).live,false);
  t.rivalMove('beam');h.step(2);for(let k=0;k<60*12&&!rv(h).atom.raved;k++){if(rv(h).windup<=0&&rv(h).cooldown<=0&&!rv(h).atom.beam)break;h.step();}
  h.step(60*8);assert.ok(rv(h).atom.raved,'Atom Rave in the dark');
 }finally{h.release();h.cleanup();}
});

test('at 0 health he wades back out into the harbour, and the city is won',async()=>{
 const h=await boot();try{const t=await wake(h);fell(h);hurtTo(h,B.finale!.breaks[0]);h.step(5);fell(h);hurtTo(h,B.finale!.breaks[1]);h.step(5);assert.equal(fd(h).broken,2);
  t.hurtRival(1e6);h.step(5);assert.ok(rv(h).retreating);assert.ok(fd(h).retreat);const x0=rv(h).x;h.step(60);assert.ok(rv(h).x>x0,'heading out east');
  for(let k=0;k<60*(FEEDER.retreatFade+2)&&h.state().mode==='playing';k++)h.step();assert.equal(h.state().mode,'conquered');
 }finally{h.release();h.cleanup();}
});
