// HKG rework card 6: Act 2, the harbour (docs/HKG_REWORK.md; BOXES, PORTAL, GRIDLOCK, FERRY in src/config.ts). Kwai Chung's container stacks (reel one
// and it tips into the next), Tsim Sha Tsui's Cross-Harbour Tunnel portal (reinforcements unless it's jammed) and gridlock (a burning wreck beside a jam
// lights it car by car), and Victoria Harbour flooded end to end: the bed for Sargathoth, barges and Star Ferries at the surface, rain.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {BOXES,PORTAL,GRIDLOCK,FERRY,CONFIG as C,FEEL,FLOORS} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {setTerrain,groundAt,waterAt} from '../src/terrain.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),levels=LEVELS[HKG],lv=(name:string)=>levels.find(b=>b.name===name)!;
const KC='Kwai Chung Container Terminals',TST='Tsim Sha Tsui',HB='Victoria Harbour, Signal No. 8';
async function level(name:string,kaiju='Sargathoth'){const h=await bootCampaign(.75,{city:'nyc',kaiju});h.test().gotoCity('hkg',levels.findIndex(b=>b.name===name));h.step(30);h.test().clearUnits();h.test().clearCars();h.test().shield(999);return h;}
const tapKey=(h:any,k:string)=>{h.down(k);h.step(2);h.up(k);};
const face=(h:any,f:number)=>{if(h.state().face!==f){tapKey(h,f>0?'KeyD':'KeyA');h.step(20);}};
function lineOut(h:any){tapKey(h,'KeyL');for(let n=0;n<60&&h.state().line?.phase==='out';n++)h.step();return h.state().line;}

test('data: Kwai Chung\'s berth and container rows, the tunnel portal at Tsim Sha Tsui, the harbour flooded end to end with barges, ferries, the navy and rain',()=>{
 const kc=lv(KC),stacks=kc.buildings.filter(b=>b.deco==='boxes');assert.ok(stacks.length>=10);assert.ok(stacks.every(b=>Math.round(b.h/FLOORS.floorHeight)>=3),'every stack is three floors or more, so it can tip (a two-floor piece crumbles)');
 assert.ok(new Set(stacks.map(b=>b.h)).size>=2,'heights vary');assert.equal(kc.water?.length,1);assert.ok(kc.spawn!>kc.water![0][1],'he starts on the quay');assert.equal(kc.start,undefined);
 const ts=lv(TST);assert.ok(ts.harbourTunnel!==undefined);const p=ts.harbourTunnel!;assert.ok(!ts.buildings.some(b=>b.kind!=='tiny'&&b.x<p+PORTAL.w+60&&b.x+b.w>p-60),'the portal is clear');
 assert.deepEqual(ts.buildings.filter(b=>b.landmark).map(b=>b.label),['PENINSULA HOTEL','CLOCK TOWER']);
 const hb=lv(HB),[x0,x1,surf]=hb.water![0];setTerrain(hb.ground!,hb.water!);
 assert.ok((x1-x0)/(hb.screens*960*C.cityScale)>.65,'most of the level is harbour');assert.ok(groundAt((x0+x1)/2)-surf>=250,'deep: the bed is far under the surface');assert.equal(waterAt((x0+x1)/2),surf);
 assert.equal(hb.wharves?.length,5);assert.ok(hb.wharves!.some(([a,z])=>hb.crystal!>=a&&hb.crystal!<z),'the crystal stands on a barge');
 assert.equal(hb.ferries?.length,3);assert.ok(hb.ferries!.every(x=>x>x0&&x<x1));assert.ok((hb.warships?.length??0)>=3);assert.ok(hb.moodRamp![0][1]!=='day'&&(hb.moodRamp![0][1] as any).rain,'rain the whole level');
 assert.deepEqual(hb.exits,{west:'Cheung Chau',east:'The Mid-Levels'});setTerrain(null);
 LEVELS.forEach((c,ci)=>{for(const b of c){if(ci===HKG)continue;assert.equal(b.harbourTunnel,undefined,`${CITIES[ci].id} ${b.name}`);assert.equal(b.ferries,undefined);assert.ok(!b.buildings.some(x=>x.deco==='boxes'),`${CITIES[ci].id} ${b.name}`);}});
 assert.ok(FERRY.carries===2&&GRIDLOCK.chain>=3&&PORTAL.jam>=2);
});

test('real loop: reeling a container stack tips it into the row, and the next stack goes over with it',async()=>{
 const h=await level(KC);
 try{let s=h.state();const st=s.hk2.stacks,rows:number[][]=[];for(const b of st){const r=rows.at(-1);if(r&&b.x-(st[r.at(-1)!].x+st[r.at(-1)!].w)<60)r.push(st.indexOf(b));else rows.push([st.indexOf(b)]);}
  const row=rows[1],first=st[row[0]],gap0=Math.max(...s.buildings.filter((y:any)=>y.h>40&&y.x+y.w<=first.x).map((y:any)=>y.x+y.w));
  h.test().teleport(Math.max(gap0+4,first.x-s.width-200));h.step(10);face(h,1);
  const l=lineOut(h);assert.equal(l?.target,'building');assert.equal(l.tx,first.x,'latched the row\'s end stack');tapKey(h,'KeyL');h.step(60*6);
  s=h.state();assert.equal(s.hk2.pulled,1);const down=row.filter(i=>s.hk2.stacks[i].hp<=0);assert.ok(down.length>=2,`the row went down like dominoes (${down.length})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: the tunnel portal sends up reinforcements; two wrecks across its mouth stop them',async()=>{
 const h=await level(TST);
 try{let s=h.state();assert.ok(s.hk2.portal);const px=s.hk2.portal.x;h.test().teleport(px+PORTAL.w+500);
  for(let n=0;n<60*(PORTAL.every*1.5+2)&&h.state().hk2.spawned<2;n++)h.step();assert.ok(h.state().hk2.spawned>=2,'reinforcements come up out of the tunnel');
  h.test().jamAt(px+10,2);h.test().flattenAt(px,px+PORTAL.w);h.step(2);s=h.state();assert.equal(s.hk2.portal.jammed,true);const n0=s.hk2.spawned;
  h.step(60*(PORTAL.every*2+1));s=h.state();assert.equal(s.hk2.spawned,n0,'nothing gets through a jammed portal');assert.ok(s.hk2.blockedSeconds>PORTAL.every);
 }finally{h.release();h.cleanup();}
});

test('real loop: gridlock: a burning wreck beside a snarled jam lights it car by car',async()=>{
 const h=await level(TST);
 try{const s=h.state(),x=s.x+900;h.test().jamAt(x,4);h.step(2);h.test().jamAt(x-70,1);h.step(2);h.test().burnAt(x-70);
  for(let n=0;n<60*8&&h.state().hk2.chainFires<4;n++)h.step();
  assert.ok(h.state().hk2.chainFires>=3,`the jam went up in a chain (${h.state().hk2.chainFires})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: a short jam doesn\'t chain',async()=>{
 const h=await level(TST);
 try{const s=h.state(),x=s.x+900;h.test().jamAt(x,GRIDLOCK.chain-1);h.step(2);h.test().jamAt(x-70,1);h.step(2);h.test().burnAt(x-70);h.step(60*6);
  assert.equal(h.state().hk2.chainFires,0);
 }finally{h.release();h.cleanup();}
});

test('real loop: the harbour: Sargathoth walks the bed under it; the crystal is up on its barge; Star Ferries afloat carry Stage 2',async()=>{
 const h=await level(HB);
 try{let s=h.state();assert.equal(s.hk2.ferries,3);const deep=s.hk2.portal===null;assert.ok(deep);
  h.test().teleport(5300);h.step(90);s=h.state();assert.equal(s.seabed,true,'on the bed mid-harbour');
  assert.ok(s.syd1.crystalY[0]<C.ground+20,`the crystal stands on its barge (${s.syd1.crystalY[0]})`);
  assert.ok(s.bateaux.length===3&&s.bateaux.every((b:any)=>b.state==='parked'||b.state==='driving'),'the ferries float, rideable');
 }finally{h.release();h.cleanup();}
});

test('real loop: a swimmer at Stage 2 jumps from the promenade onto the moored Star Ferry and rides it out',async()=>{
 const h=await level(HB,'Mogurodon');
 try{let s=h.state();assert.equal(s.stage,2);const f=s.bateaux[0];h.test().teleport(f.x-s.width-20);h.step(20);
  h.down('KeyD');h.down('Space');h.step(8);h.up('Space');for(let n=0;n<60*2&&!h.state().riding;n++)h.step();h.up('KeyD');
  s=h.state();assert.equal(s.riding,f.id,'aboard');assert.equal(s.rideStats.boarded,1);assert.equal(s.swimming,false);
  h.step(60);s=h.state();assert.ok(s.rideStats.carried>0,'the ferry carries him');
 }finally{h.release();h.cleanup();}
});
