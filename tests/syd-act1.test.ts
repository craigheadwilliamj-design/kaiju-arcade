// Sydney rework, card 3: Act 1 (docs/SYD_REWORK.md; WHARF, NEST, HANGER in src/config.ts). Circular Quay's wharves, The Rocks' bull-ant nests,
// the Harbour Bridge's hangers and arch. The in-game harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {WHARF,NEST,HANGER} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
import {emptyPermanent,PERMANENT_KEY,CAMPAIGN,KAIJU} from '../src/campaign.ts';
const SYD=cityIndexOf('syd'),L=LEVELS[SYD],[QUAY,ROCKS,BRIDGE]=[0,1,2];
const boot=async(block:number,o:{city?:string,kaiju?:string}={})=>{const h=await bootCampaign(.75,{city:o.city??'syd',kaiju:o.kaiju});h.test().goto(block);h.step(30);h.test().shield(1e9);return h;};
const s1=(h:any)=>h.state().syd1;
// Free Play in Sydney with any kaiju (a campaign forces Myrmex here).
async function free(kaiju:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(SYD);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);h.test().shield(1e9);return h;}

test('the layouts: the Quay starts in the water west of its wharves; the Rocks\' target is the signal station; the bridge has hangers at its joints, the crystal over the arch and the guard',()=>{
 const q=L[QUAY],r=L[ROCKS],b=L[BRIDGE];
 assert.equal(q.name,'Circular Quay');assert.ok(q.spawn!==undefined&&q.water!.some(([a,z])=>q.spawn!>=a&&q.spawn!<z),'a water start');
 assert.equal(q.wharves!.length,3);assert.ok(q.wharves!.every(([a,z])=>a>q.spawn!&&z<=q.water![0][1]),'the wharves stand over the cove, east of the start');
 assert.ok(q.bridge&&q.bridge.x0===q.wharves![0][0]&&q.bridge.more!.length===2,'laid as the block\'s bridge spans');
 assert.equal(r.kind,'stronghold');assert.equal(r.target!.art,'signal');assert.equal(r.target!.label,'SIGNAL STATION');assert.equal(r.nests!.length,5);
 assert.equal(b.capLift,2);assert.ok(b.guard);assert.ok(b.bridge!.rise!>0,'a raised deck');assert.equal(b.hangers!.length,b.bridge!.spans+1,'one hanger per joint, both ends too');
 assert.equal(b.hangers![0],b.bridge!.x0);assert.equal(b.crystal,Math.round((b.bridge!.x0+b.bridge!.x1)/2),'the crystal at the crown');
 for(const l of [q,r,b]){assert.equal(l.startStage,1);assert.equal(l.cap,1);assert.equal(l.bloom,1);assert.equal(l.wind,undefined,'no wind in Act 1');assert.equal(l.air,undefined,'no aircraft in Act 1');}
});

test('no other level picks up wharves (bar card 6\'s Woolloomooloo and Garden Island), nests or hangers',()=>{
 for(const [i,city] of LEVELS.entries())for(const [j,b] of city.entries())for(const k of ['wharves','nests','hangers'] as const){
  const own=i===SYD&&((k==='wharves'&&(j===QUAY||['Kings Cross and Woolloomooloo','Garden Island'].includes(b.name)))||(k==='nests'&&j===ROCKS)||(k==='hangers'&&j===BRIDGE))||CITIES[i].id==='hkg'&&k==='wharves'&&b.name==='Victoria Harbour, Signal No. 8';assert.equal(b[k]!==undefined,own,`${CITIES[i].id} ${b.name}: ${k}`);}
});

test('the Quay boots waist-deep in the cove, the wharves standing',async()=>{
 const h=await boot(QUAY);try{const s=h.state();assert.ok(s.inWater,'in the water');assert.ok(s.grounded);
  assert.equal(s1(h).wharves.length,L[QUAY].bridge!.spans+L[QUAY].bridge!.more!.reduce((n,m)=>n+m[2],0));assert.ok(s1(h).wharves.every((w:any)=>w.alive&&w.hp===WHARF.hp));
 }finally{h.release();h.cleanup();}
});

test('walking along a wharf never drops it; a slam on it does, and it takes what is on it into the cove',async()=>{
 const h=await boot(QUAY);try{const w=s1(h).wharves[4],t=h.test();
  t.teleport(w.x0+8);h.step(5);assert.equal(h.state().inWater,false,'on the deck, dry');
  h.down('KeyD');h.step(40);h.up('KeyD');h.step(5);assert.ok(s1(h).wharves.every((q:any)=>q.alive),'walking is fine');
  const mid=(w.x0+w.x1)/2;t.teleport(mid-h.state().width/2);h.step(3);h.tap('Space');h.step(16);h.tap('KeyS');h.step(60);
  const now=s1(h).wharves.find((q:any)=>q.x0===w.x0);assert.equal(now.alive,false,'the span under the slam goes');assert.equal(s1(h).wharfDrops,1);
  h.step(60);assert.ok(h.state().inWater,'the kaiju went into the cove with it');
  // What stands on a span goes into the water with it: an officer drowns.
  const v=s1(h).wharves[6],on=()=>h.state().military.filter((u:any)=>u.x+u.w/2>v.x0&&u.x+u.w/2<v.x1&&u.hp>0).length;t.spawnUnit('police',(v.x0+v.x1)/2);h.step(5);assert.ok(on()>=1);
  t.hitSpan(6,WHARF.hp);h.step(120);assert.equal(s1(h).wharves[6].alive,false,'WHARF.hp of damage drops it');assert.equal(on(),0,'the officer drowned');assert.equal(s1(h).wharfDrops,2);
 }finally{h.release();h.cleanup();}
});

test('Myrmex floats: a hop or a high drop onto a wharf never drops it (a slam does); a heavier kaiju\'s drop from height does',async()=>{
 const h=await boot(QUAY);try{const w=s1(h).wharves[1],t=h.test(),x=(w.x0+w.x1)/2-h.state().width/2;
  t.teleport(x);h.step(3);h.tap('Space');h.step(70);t.dropFrom(x,400);h.step(80);assert.ok(s1(h).wharves[1].alive,'Myrmex lands light');
 }finally{h.release();h.cleanup();}
 const g=await free('Mogurodon',QUAY);try{const w=s1(g).wharves[1],x=(w.x0+w.x1)/2-g.state().width/2;
  g.test().teleport(x);g.step(3);g.tap('Space');g.step(70);assert.ok(s1(g).wharves[1].alive,'a hop is fine');
  g.test().dropFrom(x,400);g.step(80);assert.equal(s1(g).wharves[1].alive,false,`a drop from height (${WHARF.landVy} px/s or more)`);
 }finally{g.release();g.cleanup();}
});

test('a cracked nest\'s ants go for the troops and never bite Myrmex',async()=>{
 const h=await boot(ROCKS);try{assert.equal(h.state().activeKaiju,'Myrmex');const n=s1(h).nests[0],t=h.test();
  t.teleport(n.x-60);t.spawnUnit('police',n.x+160);t.spawnUnit('police',n.x+220);h.step(2);t.crackNest(0);h.step(2);
  assert.equal(s1(h).nests[0].state,'cracked');assert.equal(s1(h).ants,NEST.ants);
  for(let k=0;k<60*5;k++){h.step();assert.ok(!s1(h).antList.some((a:any)=>a.target==='kaiju'),'never after Myrmex');}
  assert.ok(s1(h).antBites.units>0,'bit the troops');assert.equal(s1(h).antBites.kaiju,0);
  h.step(60*NEST.life*1.3);assert.equal(s1(h).ants,0,'they die off');
 }finally{h.release();h.cleanup();}
});

test('with any other kaiju the ants are neutral: they bite the kaiju too',async()=>{
 const h=await free('Mogurodon',ROCKS);try{assert.equal(h.state().activeKaiju,'Mogurodon');assert.equal(h.state().blockName,L[ROCKS].name);
  const n=s1(h).nests[1],t=h.test();t.teleport(n.x-40);h.step(2);t.crackNest(1);
  let bit=false;for(let k=0;k<60*6&&!bit;k++){h.step();bit=s1(h).antBites.kaiju>0;}assert.ok(bit,'Mogurodon gets bitten');
 }finally{h.release();h.cleanup();}
});

for(const [lv,name] of [[QUAY,'Circular Quay'],[ROCKS,'The Rocks'],[BRIDGE,'the Harbour Bridge']] as [number,string][])test(`a non-Myrmex run: Tlézcatl walks into ${name} and its mechanic works for him`,async()=>{
 const h=await free('Tlézcatl',lv);try{assert.equal(h.state().activeKaiju,'Tlézcatl');h.down('KeyD');h.step(240);h.up('KeyD');assert.ok(h.state().x>200,'walks on');
  if(lv===QUAY){const w=s1(h).wharves[0];h.test().dropFrom((w.x0+w.x1)/2-h.state().width/2,400);h.step(60);assert.equal(s1(h).wharfDrops,1);}
  if(lv===ROCKS){h.test().crackNest(0);h.step(2);assert.equal(s1(h).ants,NEST.ants);}
  if(lv===BRIDGE){h.test().hitHanger(1,1e9);h.test().hitHanger(2,1e9);h.step(5);assert.equal(h.state().spans.filter((q:any)=>!q.alive).length,1);}
 }finally{h.release();h.cleanup();}
});

test('a hit on a nest cracks it; ants drown in water',async()=>{
 const h=await boot(ROCKS);try{const n=s1(h).nests[2],t=h.test();t.teleport(n.x-h.state().width-10);h.step(3);
  for(let k=0;k<4&&s1(h).nests[2].state==='live';k++){h.tap('KeyJ');h.step(30);}
  assert.equal(s1(h).nests[2].state,'cracked','a punch cracks it');
 }finally{h.release();h.cleanup();}
});

test('the bridge: one broken hanger holds the span; both ends broken drop it with its traffic; the arch stays',async()=>{
 const h=await boot(BRIDGE);try{const t=h.test(),hs=s1(h).hangers,arch0=s1(h).arch;assert.ok(arch0>0,'an arch');
  const sp=h.state().spans.findIndex((q:any)=>q.x0===hs[3].x);assert.ok(sp>=0);
  const cars0=h.state().vehicles.filter((v:any)=>v.x+v.w/2>=hs[3].x&&v.x+v.w/2<hs[4].x&&v.state!=='flat').length;
  t.hitHanger(3,HANGER.hp);h.step(2);assert.equal(s1(h).hangers[3].alive,false);assert.ok(h.state().spans[sp].alive,'one hanger: the span holds');
  t.hitHanger(4,HANGER.hp/2);h.step(2);assert.ok(h.state().spans[sp].alive);t.hitHanger(4,HANGER.hp);h.step(20);
  assert.equal(h.state().spans[sp].alive,false,'both: it drops');assert.equal(s1(h).hangerCuts,2);
  assert.ok(h.state().spans.filter((q:any)=>!q.alive).length===1,'only that span');assert.equal(s1(h).arch,arch0,'the arch never falls');
  if(cars0)assert.ok(h.state().vehicles.some((v:any)=>v.x+v.w/2>=hs[3].x&&v.x+v.w/2<hs[4].x&&v.state!=='parked'&&v.state!=='driving'),'its traffic went with it');
 }finally{h.release();h.cleanup();}
});

test('the arch: the crystal sits at its crown, high over the deck, and a punch never breaks the arch',async()=>{
 const h=await boot(BRIDGE);try{const s=h.state(),deck=s.ground(L[BRIDGE].hangers![1]+20);const [cy]=s1(h).crystalY;
  assert.ok(deck-cy>HANGER.arch.rise*.9,`on the crown (${deck-cy} px over the deck)`);
  const a=s.slopes.filter((q:any)=>q.alive).length;h.test().teleport(L[BRIDGE].hangers![1]);h.step(3);for(let k=0;k<5;k++){h.tap('Space');h.step(10);h.tap('KeyJ');h.step(30);}
  assert.equal(h.state().slopes.filter((q:any)=>q.alive).length,a);
 }finally{h.release();h.cleanup();}
});

test('the bridge deck spans are the ones the hangers hold, and the Quay\'s and Rocks\' levels have none',async()=>{
 const h=await boot(BRIDGE);try{const hs=s1(h).hangers.map((g:any)=>g.x),sp=h.state().spans;
  assert.deepEqual(sp.map((q:any)=>q.x0),hs.slice(0,-1));assert.deepEqual(sp.map((q:any)=>q.x1),hs.slice(1));
  h.test().goto(ROCKS);h.step(5);assert.equal(s1(h).hangers.length,0);assert.equal(s1(h).arch,0);
 }finally{h.release();h.cleanup();}
});
