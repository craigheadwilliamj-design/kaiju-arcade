// Tokyo rework, card 4: Act 1, the bay (docs/TYO_REWORK.md levels 1-3; TYO1 in src/config.ts). Odaiba: ashore from the bay, three flood gates
// that let the bay in when broken (troops and cars washed off, fires out). Shimbashi: bars in the arches under the elevated line (one broken sags the
// span, two side by side bring the line down on whatever sheltered under it), the riot-police depot. Akihabara: Electric Town (a store hit shorts
// out: sparks through the troops, a stun for anything mechanical, plate charge), the Chuo line on its bridge, the crystal.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {TYO1,TWISTS} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO],L=(n:string)=>levels.find(b=>b.name===n)!;
async function level(name:string){const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity('tyo',levels.findIndex(b=>b.name===name));h.step(5);h.test().clearUnits();return h;}
const t1=(h:any)=>h.state().tyo1;
const idx=(h:any,f:(b:any)=>boolean)=>h.state().buildings.findIndex(f);

test('data: Odaiba starts in the bay with three gates; Shimbashi has six arches under its elevated line and the depot; Akihabara has stores, the bridge, the crystal',()=>{
 const o=L('Odaiba');assert.equal(o.floodgates!.length,3);assert.ok(o.water&&o.spawn!<o.water[0][1],'he starts in the water');assert.ok(o.elevated);assert.ok(o.boats!.length>=1);
 assert.equal(o.buildings.filter(b=>b.deco==='floodgate').length,3);assert.ok(o.buildings.some(b=>b.label==='TV STATION'&&!b.role),'the TV station');assert.ok(!o.buildings.some(b=>b.role==='armory'),'no armory');
 const s=L('Shimbashi');assert.equal(s.arches!.length,6);assert.equal(s.target!.art,'kidotai');assert.ok(s.night);
 for(const [x0,x1] of s.arches!)assert.ok(x0>=s.elevated![0]&&x1<=s.elevated![1],'every arch is under the line');
 assert.ok(s.buildings.filter(b=>b.deco==='arch').every(b=>b.h<s.buildings.filter(x=>x.kind==='medium'&&x.deco!=='arch').reduce((m,x)=>Math.min(m,x.h),1e9)),'the arches are the lowest buildings');
 const a=L('Akihabara');assert.ok(a.buildings.filter(b=>b.electric).length>=8);assert.ok(a.elevated);assert.ok(a.crystal);assert.equal(a.capLift,2);
 // Act 1 stays low-rise at Stage 1: nothing solid is quake-proof except what the card placed on purpose (none).
 for(const b of [o,s,a])assert.ok(b.buildings.every(x=>x.kind==='tiny'||x.landmark||x.h<TWISTS.quakeHeight),`${b.name} has no quake-proof towers`);
 LEVELS.forEach((c,ci)=>{for(const b of c){if(ci===TYO&&['Odaiba','Shimbashi','Akihabara'].includes(b.name))continue;assert.equal(b.floodgates,undefined);assert.equal(b.arches,undefined);assert.ok(!b.buildings.some(x=>x.electric||x.deco==='floodgate'||x.deco==='arch'),b.name);}});
});

test('Odaiba: he comes ashore from the bay swimming; a broken flood gate floods the street and washes the troops and cars off',async()=>{
 const h=await level('Odaiba');
 try{assert.ok(h.state().swimming||h.state().inWater,'starts in the water');
  const g=t1(h).gates[1],i=idx(h,(b:any)=>b.hp>0&&Math.abs(b.x+b.w/2-g.x)<2);assert.ok(i>=0);
  h.test().teleport(g.x-600);h.step(2);for(const dx of [-200,-120,140,260])h.test().spawnUnit('police',g.x+dx);h.test().spawnUnit('patrol',g.x+180);
  h.test().strikeBuilding(i,1e9);h.step(20);assert.equal(t1(h).stats.gates,1);assert.equal(h.state().banner,'FLOOD GATE BREACHED');
  for(let n=0;n<60*2;n++)h.step();const f=t1(h).floods[0];assert.ok(f&&f.r>300,'the flood spreads');assert.ok(t1(h).stats.washed>=3,`troops washed (${t1(h).stats.washed})`);
  assert.ok(h.state().military.filter((u:any)=>u.hp>0&&Math.abs(u.x-g.x)<150).length===0,'nobody stands by the gate');
  for(let n=0;n<60*(TYO1.flood.life+1);n++)h.step();assert.equal(t1(h).floods.length,0,'it drains away');
 }finally{h.release();h.cleanup();}
});

test('Shimbashi: one broken arch sags its span; two side by side bring the line down on the troops under it',async()=>{
 const h=await level('Shimbashi');
 try{const ar=t1(h).arches,rails0=h.state().rails;assert.equal(ar.length,6);
  const i0=idx(h,(b:any)=>b.deco==='arch'&&Math.abs(b.x+b.w/2-ar[0].x)<2),i1=idx(h,(b:any)=>b.deco==='arch'&&Math.abs(b.x+b.w/2-ar[1].x)<2);
  const sp0=ar[0].span,sp1=ar[1].span;assert.ok(sp0>=0&&sp1===sp0+1,'neighbouring arches sit under neighbouring spans');
  h.test().teleport(ar[2].x+400);h.step(2);h.test().clearUnits();h.test().spawnUnit('police',ar[1].x);h.test().spawnUnit('soldier',ar[1].x+40);
  h.test().strikeBuilding(i0,1e9);h.step(20);let r=h.state().rails;assert.ok(r[sp0].alive&&r[sp0].hp<rails0[sp0].hp,'one arch: the span sags');assert.equal(t1(h).stats.dropped,0);
  h.test().strikeBuilding(i1,1e9);h.step(20);r=h.state().rails;assert.ok(!r[sp0].alive&&!r[sp1].alive,'two arches: both spans come down');
  assert.equal(h.state().banner,'THE LINE COMES DOWN');assert.equal(h.state().military.filter((u:any)=>u.hp>0&&Math.abs(u.x-ar[1].x)<120).length,0,'the troops under it are crushed');
 }finally{h.release();h.cleanup();}
});

test('Shimbashi: the riot-police depot is the stronghold target',async()=>{
 const h=await level('Shimbashi');
 try{const o=h.state().objective;assert.equal(o.art,'kidotai');assert.equal(o.w,TYO1.depotW);h.test().hitTarget(1e9);h.step(3);assert.ok(h.state().exitOpen);}finally{h.release();h.cleanup();}
});

test('Akihabara: a store hit shorts out: troops near it are zapped, a walker is stunned, his plates charge; three shorts and it goes dark',async()=>{
 const h=await level('Akihabara');
 try{const st=t1(h).stores[2],i=idx(h,(b:any)=>b.hp>0&&Math.abs(b.x+b.w/2-st.x)<2);h.test().teleport(st.x-700);h.step(2);
  h.test().spawnUnit('soldier',st.x-40);h.test().spawnUnit('walker',st.x+30);const plate0=h.state().plateCharge;
  h.test().strikeBuilding(i,5);h.step(2);let s=t1(h);assert.equal(s.stats.shorts,1);assert.ok(s.stats.zapped>=1,'the soldier is zapped');assert.ok(s.stats.stunned>=1,'the walker is stunned');
  assert.ok(h.state().militaryUnits.find((u:any)=>u.type==='walker').stun>=TYO1.electric.walkerStun-.1);assert.ok(h.state().plateCharge>plate0,'his plates charge');
  h.test().strikeBuilding(i,5);h.step(2);assert.equal(t1(h).stats.shorts,1,'not again inside the cooldown');
  for(let k=0;k<4;k++){h.step(Math.ceil(60*TYO1.electric.cool)+1);h.test().strikeBuilding(i,5);}
  s=t1(h);assert.equal(s.stats.shorts,TYO1.electric.charges);assert.equal(s.stores[2].left,0,'dark');
 }finally{h.release();h.cleanup();}
});
