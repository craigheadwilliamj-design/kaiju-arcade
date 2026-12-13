// HKG rework card 4: the blackout (docs/HKG_REWORK.md; BLACKOUT in src/config.ts). Every HK level has a west and an east grid with a substation
// each and a line of poles; `blackout` sets the state: 1 the neon flickers (cosmetic), 2 the grid arcs at whatever is nearest (army or kaiju alike),
// 3 substations also blow on their own and leave arcing crystals, 4 lights out. Admiralty goes from 3 to 4 when the Convention Centre falls.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {BLACKOUT} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),levels=LEVELS[HKG],at=(name:string)=>levels.findIndex(b=>b.name===name);
async function level(city:string,name:string|number,kaiju='Sargathoth'){const h=await bootCampaign(.75,{city:'nyc',kaiju});
 const i=typeof name==='number'?name:LEVELS[cityIndexOf(city)].findIndex(b=>b.name===name);h.test().gotoCity(city,i);h.step(5);h.test().clearUnits();return h;}
const bo=(h:any)=>h.state().blackout;
// A spot at least `far` from every substation, between two poles (their midpoint).
function midPoles(h:any,far:number){const s=bo(h),poles=s.sources.filter((p:any)=>p.kind==='pole').map((p:any)=>p.x).sort((a:number,b:number)=>a-b),subs=s.subs.filter(Boolean).map((b:any)=>b.x);
 for(let i=1;i<poles.length;i++){const m=(poles[i-1]+poles[i])/2;if(poles[i]-poles[i-1]<400&&subs.every((x:number)=>Math.abs(x-m)>far))return m;}throw Error('no spot');}

test('data: the plan\'s states per level, two grids and two substations each (Central three: its finale puts them out band by band), poles; no other city opts in',()=>{
 const want:Record<string,number>={'Yau Ma Tei Typhoon Shelter':1,'Temple Street':1,'Nathan Road':1,'Kwai Chung Container Terminals':2,'Tsim Sha Tsui':2,
  'Victoria Harbour, Signal No. 8':2,'The Mid-Levels':3,'Admiralty':3,'Central':2,'Cheung Chau':1};
 for(const b of levels){assert.equal(b.blackout,want[b.name],b.name);const ng=b.name==='Central'?3:2;assert.equal(b.grids?.length,ng,b.name);assert.ok((b.poles?.length??0)>=(b.name.startsWith('Victoria Harbour')?4:10),b.name);
  const subs=b.buildings.filter(x=>x.role==='substation');assert.equal(subs.length,ng,b.name);
  for(const [g0,g1] of b.grids!)assert.equal(subs.filter(x=>x.x+x.w/2>=g0&&x.x+x.w/2<g1).length,1,`${b.name}: one substation a grid`);}
 assert.deepEqual(levels.filter(b=>b.lightsOut).map(b=>b.name),['Admiralty']);
 const hb=levels[at('Victoria Harbour, Signal No. 8')],sc=hb.grids![1][1]/(hb.screens*960);assert.ok(hb.poles!.every(x=>x<1600*sc||x>9250*sc),'no poles out over the harbour');
 LEVELS.forEach((c,ci)=>{if(ci!==HKG)for(const b of c){assert.equal(b.blackout,undefined,`${CITIES[ci].id} ${b.name}`);assert.equal(b.lightsOut,undefined);}});
 // The classic Nathan Road keeps its own grids; the new one is no longer handed them by name.
 const classic=LEVELS[cityIndexOf('hkg-classic')].find(b=>b.name==='Nathan Road')!;assert.equal(classic.poles!.length,20);assert.notDeepEqual(levels[at('Nathan Road')].poles,classic.poles);
});

test('config: a wet target is reached further; a pole dry only touches what brushes it',()=>{
 assert.ok(BLACKOUT.arc.wet>BLACKOUT.arc.reach&&BLACKOUT.pole.wet>BLACKOUT.pole.reach);assert.ok(BLACKOUT.pole.reach<140-60,'a kaiju between two dry poles is out of reach');
 assert.ok(BLACKOUT.pole.wet>140,'in the wet the whole pole line is live');assert.ok(BLACKOUT.arc.warn<BLACKOUT.arc.every&&BLACKOUT.auto.warn<BLACKOUT.auto.every);
});

test('state 1: the neon flickers pink (windows and a horizon glow), and nothing arcs',async()=>{
 const h=await level('hkg','Temple Street');
 try{let on=0,off=0;const s0=bo(h);assert.equal(s0.state,1);assert.deepEqual(s0.power,[true,true]);
  h.test().teleport(s0.subs[0].x+60);h.test().spawnUnit('soldier',s0.subs[0].x-80);
  for(let n=0;n<60*6;n++){h.step();if(bo(h).neon)on++;else off++;}
  assert.ok(on>10&&off>on,`pulses (${on} on, ${off} off)`);assert.equal(bo(h).arcs,0);assert.equal(bo(h).sources.length,0,'nothing is an arc source');
 }finally{h.release();h.cleanup();}
});

test('state 2: a live substation arcs at the nearest troop, and at the kaiju when he is nearest; neutral damage',async()=>{
 const h=await level('hkg','Kwai Chung Container Terminals');
 try{let s=bo(h);assert.equal(s.state,2);const sx=s.subs[0].x;
  h.test().teleport(sx-460);h.test().spawnUnit('soldier',sx+20);
  for(let n=0;n<60*10&&bo(h).units===0;n++)h.step();
  assert.ok(bo(h).units>=1,'the troop by the substation is arced');assert.equal(bo(h).kaiju,0);
  h.test().clearUnits();h.test().shield(0);h.test().teleport(sx+40);h.step(10);const hp0=h.state().hp;
  for(let n=0;n<60*10&&bo(h).kaiju===0;n++)h.step();
  s=bo(h);assert.ok(s.kaiju>=1,'the kaiju standing by it is arced');assert.ok(h.state().hp<hp0,`hurt (${hp0} -> ${h.state().hp})`);
 }finally{h.release();h.cleanup();}
});

test('state 2: wet ground reaches further: between two poles he is safe dry and arced in the rain',async()=>{
 // Temple Street (Stage 1) with the arcs switched on: dry, and he's narrow enough to stand clear of both poles.
 let h=await level('hkg','Temple Street');
 try{h.test().setBlackout(2);h.step();const m=midPoles(h,BLACKOUT.arc.wet+200);h.test().shield(0);h.test().teleport(m-h.state().width/2);
  for(let n=0;n<60*14;n++){h.step();if(n%120===0)h.test().clearUnits();}assert.equal(bo(h).kaiju,0,'dry: the poles miss him');
 }finally{h.release();h.cleanup();}
 // Tokyo's rain (the old Tokyo, tyo-classic: rain on the city mood), with the HK state switched on: the same spot is live.
 h=await level('tyo-classic',0);
 try{h.test().setBlackout(2);h.step();const m=midPoles(h,BLACKOUT.arc.wet+200);h.test().shield(0);h.test().teleport(m-h.state().width/2);
  for(let n=0;n<60*14&&bo(h).kaiju===0;n++){h.step();if(n%120===0)h.test().clearUnits();}
  const s=bo(h);assert.ok(s.kaiju>=1,'wet: a pole reaches him');assert.ok(s.wet>=1);
 }finally{h.release();h.cleanup();}
});

test('state 2: a tangled substation is smothered and throws nothing',async()=>{
 const h=await level('hkg','Kwai Chung Container Terminals');
 try{const sx=bo(h).subs[0].x;h.test().tangleSub(0);h.test().teleport(sx-460);h.test().spawnUnit('soldier',sx+20);
  for(let n=0;n<60*10&&bo(h).smothered===0;n++)h.step();
  const s=bo(h);assert.ok(s.smothered>=1,'its arc fizzles');assert.ok(s.sources.find((p:any)=>p.kind==='sub'&&Math.abs(p.x-sx)<1).smothered);
 }finally{h.release();h.cleanup();}
});

test('state 3: a substation blows on its own after a warning, darkens its grid and leaves a crystal that arcs until broken',async()=>{
 const h=await level('hkg','The Mid-Levels');
 try{let s=bo(h);assert.equal(s.state,3);h.test().setBlackout(3,.01);h.step(10);s=bo(h);assert.ok(s.warn,'the warning comes first');
  const x=s.warn.x;assert.deepEqual(s.power,[true,true]);h.step(Math.ceil(BLACKOUT.auto.warn*60)+5);
  s=bo(h);assert.equal(s.auto,1);assert.equal(s.warn,null);assert.ok(s.autoIn>BLACKOUT.auto.every-1,'the next one is a while off');assert.equal(s.power.filter(Boolean).length,1,'one grid down');
  assert.equal(s.crystals.length,1);assert.ok(Math.abs(s.crystals[0].x-x)<1);assert.equal(s.subs.find((b:any)=>b&&Math.abs(b.x-x)<1).hp,0);
  h.test().teleport(x-460);h.test().spawnUnit('soldier',x+30);
  for(let n=0;n<60*8&&bo(h).units===0;n++)h.step();assert.ok(bo(h).units>=1,'the crystal arcs');
  assert.ok(bo(h).sources.some((p:any)=>p.kind==='crystal'));
 }finally{h.release();h.cleanup();}
});

test('state 4: lights out kills every grid; Admiralty goes dark when the Convention Centre falls (Central goes dark band by band: tests/hkg-finale.test.ts)',async()=>{
 let h=await level('hkg','Central');
 try{let s=bo(h);assert.equal(s.state,2);assert.deepEqual(s.power,[true,true,true],'Central starts lit');h.test().setBlackout(4);h.step(2);s=bo(h);assert.equal(s.state,4);assert.deepEqual(s.power,[false,false,false]);
  assert.equal(s.sources.filter((p:any)=>p.kind!=='crystal').length,0,'a dead grid throws nothing');h.step(60*3);assert.equal(bo(h).neon,false);
 }finally{h.release();h.cleanup();}
 h=await level('hkg','Admiralty');
 try{assert.equal(bo(h).state,3);h.test().setBlackout(3,999);h.test().hitTarget(1e9);h.step(5);
  const s=bo(h);assert.equal(s.state,4);assert.deepEqual(s.power,[false,false]);assert.equal(s.lightsOut,1);
 }finally{h.release();h.cleanup();}
});
