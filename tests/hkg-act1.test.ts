// HKG rework card 5: Act 1, Kowloon (docs/HKG_REWORK.md; JUNK, BAMBOO, NEON in src/config.ts). The Typhoon Shelter starts Sargathoth in the water
// among rafts of moored junks (reel one and the whole raft swings in); Temple Street's tenements are wrapped in bamboo scaffolding (he climbs it at full
// speed; reeled, it peels off as a net; fire runs up it); Nathan Road hangs neon signs over the street (reeled down, one lands live).
import {test} from 'node:test';import assert from 'node:assert/strict';
import {JUNK,BAMBOO,NEON,SARG} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {waterAt,setTerrain} from '../src/terrain.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),levels=LEVELS[HKG],lv=(name:string)=>levels.find(b=>b.name===name)!;
async function level(name:string){const h=await bootCampaign(.75,{city:'nyc',kaiju:'Sargathoth'});h.test().gotoCity('hkg',levels.findIndex(b=>b.name===name));h.step(30);h.test().clearUnits();return h;}
const tapKey=(h:any,k:string)=>{h.down(k);h.step(2);h.up(k);};
const face=(h:any,f:number)=>{if(h.state().face!==f){tapKey(h,f>0?'KeyD':'KeyA');h.step(20);}};
// Throw the line and wait for it to latch (or not).
function lineOut(h:any){tapKey(h,'KeyL');for(let n=0;n<60&&h.state().line?.phase==='out';n++)h.step();return h.state().line;}

test('data: the shelter starts in the water by two junk rafts and a police launch; Temple Street is bamboo and lanterns at night; Nathan Road hangs neon',()=>{
 const sh=lv('Yau Ma Tei Typhoon Shelter');assert.ok(sh.spawn!==undefined&&sh.water?.length===1);const [a,z,surf]=sh.water![0];assert.ok(sh.spawn!>a&&sh.spawn!<z,'the start is in the water');
 assert.equal(sh.junks?.length,2);assert.ok(sh.junks!.every(([x0,x1])=>x1<z&&x0>=a),'rafts in the shelter');assert.equal(sh.boats?.length,1);assert.ok(sh.bands);
 setTerrain(sh.ground,sh.water);assert.ok(waterAt(sh.spawn!)===surf);
 assert.ok(sh.poles!.every(x=>x>z),'no poles in the water');
 const ts=lv('Temple Street');assert.equal(ts.night,true);assert.ok(ts.buildings.filter(b=>b.bamboo).length>=6);assert.ok((ts.lanterns?.length??0)>=3);
 const nr=lv('Nathan Road');assert.ok((nr.neon?.length??0)>=8);assert.ok(nr.neon!.every(([x])=>Math.abs(x-nr.crystal!)>300),'the crystal is clear of signs');
 LEVELS.forEach((c,ci)=>{for(const b of c){if(ci===HKG&&['Yau Ma Tei Typhoon Shelter','Nathan Road'].includes(b.name))continue;if(!(ci===HKG&&b.name==='Cheung Chau'))assert.equal(b.junks,undefined,`${CITIES[ci].id} ${b.name}`);assert.equal(b.neon,undefined,`${CITIES[ci].id} ${b.name}`);}
  if(ci!==HKG||!levels.includes(c[0]))for(const b of c)if(b.name!=='Temple Street')assert.ok(!b.buildings.some(x=>x.bamboo),`${CITIES[ci].id} ${b.name}`);});
 assert.ok(BAMBOO.fireGrow>1&&NEON.wetReach>NEON.reach&&JUNK.ram>0);
});

test('real loop: the Kelp Line hooks the nearest junk and the whole raft swings in; the crews are pitched into the water',async()=>{
 const h=await level('Yau Ma Tei Typhoon Shelter');
 try{let s=h.state();face(h,-1);const before=s.hk1.rafts.map((r:any)=>r.x);
  const l=lineOut(h);assert.equal(l?.target,'vehicle','latched a junk');tapKey(h,'KeyL');h.step(90);s=h.state();
  assert.equal(s.hk1.swung,1);assert.ok(s.hk1.pitched>=4,`crews pitched (${s.hk1.pitched})`);
  const moved=s.hk1.rafts.map((r:any,i:number)=>r.x-before[i]);assert.ok(moved[1]>150,`the near raft came in (${moved[1]})`);assert.equal(moved[0],0,'the far raft stayed');
  assert.equal(s.hk1.rafts[1].n,3,'the raft held together');
 }finally{h.release();h.cleanup();}
});

test('real loop: a police launch caught in the raft\'s swing is rammed',async()=>{
 const h=await level('Yau Ma Tei Typhoon Shelter');
 try{face(h,-1);let s=h.state();const r=s.hk1.rafts[1];h.test().spawnUnit('boat',r.x+r.w+30);h.step(2);
  const l=lineOut(h);assert.equal(l?.target,'vehicle','the line goes to the junk (the launch is out on the water, not on the street)');tapKey(h,'KeyL');h.step(90);
  s=h.state();assert.ok(s.hk1.rammed>=1,`rammed (${s.hk1.rammed})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: Sargathoth climbs bamboo scaffolding at full speed',async()=>{
 const rate=async(bamboo:boolean)=>{const h=await level('Temple Street');
  try{const s=h.state(),solid=s.buildings.filter((b:any)=>b.h>150&&b.x>600).sort((p:any,q:any)=>p.x-q.x),bam=s.hk1.bamboo.map((b:any)=>b.x);
   const b=solid.find((x:any)=>bam.includes(x.x)===bamboo&&!s.buildings.some((y:any)=>y!==x&&y.h>100&&y.x<x.x&&y.x+y.w>x.x-140));assert.ok(b);
   h.test().teleport(b.x-s.width-6);h.step(10);h.down('KeyD');h.down('KeyW');h.step(20);const y0=h.state().y;h.step(20);const dy=y0-h.state().y;h.release();assert.ok(dy>0,'climbing');return dy;}
  finally{h.release();h.cleanup();}};
 const fast=await rate(true),slow=await rate(false);assert.ok(Math.abs(slow/fast-SARG.climbSpeed)<.05,`bamboo ${fast} vs plain ${slow}`);
});

test('real loop: reeling bamboo peels the sheet off as a net across the street toward him: what is under it is Tangled',async()=>{
 const h=await level('Temple Street');h.test().clearCars();
 try{let s=h.state();const bam=s.hk1.bamboo.map((b:any)=>b.x),k=s.hk1.bamboo.findIndex((b:any)=>b.x>2000&&!s.buildings.some((y:any)=>y.h>100&&y.x<b.x&&y.x+y.w>b.x-200)),b=s.hk1.bamboo[k];
  const g0=Math.max(...s.buildings.filter((y:any)=>y.h>100&&y.x+y.w<=b.x).map((y:any)=>y.x+y.w));
  // Smash the street junk in the gap first (the line takes the nearest thing).
  s.buildings.forEach((y:any,i:number)=>{if(y.h<=100&&y.x>=g0-10&&y.x<b.x)h.test().hitBuilding(i,1e6);});h.step(2);h.test().teleport(g0+4);h.step(10);face(h,1);
  const l=lineOut(h);assert.equal(l?.target,'building');assert.equal(l.tx,b.x,'latched the bamboo');assert.ok(bam.includes(l.tx));
  h.test().spawnUnit('soldier',b.x-60);h.step(1);tapKey(h,'KeyL');h.step(5);
  s=h.state();assert.equal(s.hk1.peeled,1);assert.equal(s.hk1.nets.length,1);const n=s.hk1.nets[0];assert.ok(n.x1<=b.x+1&&n.x0>=s.x+s.width,'between him and the building');
  assert.ok(n.x1-n.x0<=BAMBOO.net+1);assert.ok(s.hk1.netted>=1,'the soldier under it is Tangled');assert.ok(s.hk1.bamboo[k].peeled);
  h.step(60*BAMBOO.netSeconds+10);assert.equal(h.state().hk1.nets.length,0,'the net rots away');
 }finally{h.release();h.cleanup();}
});

test('real loop: fire runs up bamboo faster than up a plain wall',async()=>{
 const burn=async(bamboo:boolean)=>{const h=await level('Temple Street');
  try{const s=h.state(),bam=s.hk1.bamboo.map((b:any)=>b.x),i=s.buildings.findIndex((b:any)=>b.h>150&&bam.includes(b.x)===bamboo&&b.x>2000);
   const hp0=s.buildings[i].hp;assert.ok(h.test().torch(i));h.step(60*4);return hp0-h.state().buildings[i].hp;}finally{h.cleanup();}};
 const bamboo=await burn(true),plain=await burn(false);assert.ok(bamboo>plain*1.3,`bamboo ${bamboo} vs plain ${plain}`);
});

test('real loop: a neon sign reeled down lands on a tank under it and lies live, burning it',async()=>{
 const h=await level('Nathan Road');
 try{let s=h.state();const gapStart=(x:number)=>Math.max(...s.buildings.filter((y:any)=>y.h>100&&y.x+y.w<=x).map((y:any)=>y.x+y.w));
  h.test().clearCars();const k=2;
  const g=s.hk1.signs[k],g0=gapStart(g.x);h.test().teleport(g0+4);h.step(10);face(h,1);
  const l=lineOut(h);assert.equal(l?.target,'sign','the line reaches up to the sign');h.test().spawnUnit('tank',g.x-20);h.step(1);tapKey(h,'KeyL');
  for(let n=0;n<90&&h.state().hk1.signs[k].state!=='down';n++)h.step();s=h.state();
  assert.equal(s.hk1.torn,1);assert.equal(s.hk1.signs[k].state,'down');assert.ok(s.hk1.crushed>=1,'it lands on the tank');
  h.step(60*2);s=h.state();assert.ok(s.hk1.burned>=1,'and burns it while live');
  h.step(60*NEON.live);assert.ok(h.state().hk1.signs[k].live<=0,'then goes dead');
 }finally{h.release();h.cleanup();}
});
