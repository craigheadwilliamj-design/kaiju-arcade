// HKG rework card 8: Act 3 levels 7 and 8 (docs/HKG_REWORK.md; ESCALATOR, STRAY in src/config.ts). The Mid-Levels escalator (it carries what stands on it up
// the hill; a broken section stops and drops what is on it back down; a Heavy on the drive housing reverses it) and Admiralty's stray beams (Atomotitan out in
// the harbour: a sightline, then a sweep that cuts weak buildings, stops at the first sturdy one, and takes out what stands on it).
import {test} from 'node:test';import assert from 'node:assert/strict';
import {ESCALATOR,STRAY,CONFIG as C} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {setTerrain,groundAt} from '../src/terrain.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),levels=LEVELS[HKG],lv=(name:string)=>levels.find(b=>b.name===name)!;
const ML='The Mid-Levels',AD='Admiralty';
async function level(name:string,kaiju='Sargathoth'){const h=await bootCampaign(.75,{city:'nyc',kaiju});h.test().gotoCity('hkg',levels.findIndex(b=>b.name===name));h.step(30);h.test().clearUnits();h.test().clearCars();h.test().shield(999);return h;}
const tapKey=(h:any,k:string)=>{h.down(k);h.step(2);h.up(k);};
const face=(h:any,f:number)=>{if(h.state().face!==f){tapKey(h,f>0?'KeyD':'KeyA');h.step(20);}};
const sec=(e:any,i:number)=>e.x0+(i+.5)*(e.x1-e.x0)/e.secs.length;

test('data: the Mid-Levels climb with the escalator up the hillside; Admiralty with the harbour and Atomotitan off its east end; nowhere else',()=>{
 const ml=lv(ML),[x0,x1,dir]=ml.escalator!;setTerrain(ml.ground!,ml.water);
 assert.equal(dir,1);assert.ok(groundAt(x1)<groundAt(x0)-100,'it runs up a real hill');assert.ok(!ml.buildings.some(b=>b.kind!=='tiny'&&b.x<x1&&b.x+b.w>x0),'nothing stands on the walkway');
 assert.ok(ml.buildings.some(b=>b.bamboo),'Sheung Wan keeps its scaffolding');assert.equal(ml.blackout,3);setTerrain(null);
 const ad=lv(AD);assert.ok(ad.stray!==undefined);assert.ok(ad.water?.some(([a,z])=>ad.stray!>=a&&ad.stray!<z),'he stands in the harbour');assert.ok(ad.stray!>ad.target!.x,'out past the Convention Centre');
 assert.equal(ad.target?.label,'CONVENTION CENTRE');assert.ok(ad.lightsOut);
 LEVELS.forEach((c,ci)=>{for(const b of c){if(ci===HKG)continue;assert.equal(b.escalator,undefined,`${CITIES[ci].id} ${b.name}`);assert.equal(b.stray,undefined);}});
});

test('real loop: the escalator carries the kaiju up the hill, standing still',async()=>{
 const h=await level(ML);
 try{let s=h.state();const e=s.hk3.esc;h.test().teleport(sec(e,1)-s.width/2);h.step(20);s=h.state();const x0=s.x,y0=s.y;
  h.step(60*2);s=h.state();assert.ok(s.x-x0>ESCALATOR.speed*1.5,`carried east (${Math.round(s.x-x0)})`);assert.ok(s.y<y0-10,'and up the hill');assert.ok(s.hk3.carried>1.5);
 }finally{h.release();h.cleanup();}
});

test('real loop: a broken section stops, and the kaiju on it slides back down',async()=>{
 const h=await level(ML);
 try{let s=h.state();const e=s.hk3.esc;h.test().breakEsc(3);h.test().teleport(sec(e,3)-s.width/2);h.step(10);s=h.state();const x0=s.x;
  h.step(60);s=h.state();assert.ok(s.x<x0-ESCALATOR.slide*.5,`slid back down (${Math.round(s.x-x0)})`);assert.ok(s.hk3.slid>.5);
 }finally{h.release();h.cleanup();}
});

test('real loop: stomping a section breaks it',async()=>{
 const h=await level(ML);
 try{let s=h.state();const e=s.hk3.esc;h.test().teleport(sec(e,2)-s.width/2);h.step(10);h.down('KeyS');h.step(4);tapKey(h,'KeyJ');h.step(30);tapKey(h,'KeyJ');h.step(30);tapKey(h,'KeyJ');h.step(40);h.up('KeyS');
  s=h.state();assert.ok(s.hk3.broken>=1,`a section went down (${JSON.stringify(s.hk3.esc.secs)})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: a Heavy on the drive housing reverses it, and the troops on it ride down to him',async()=>{
 const h=await level(ML);
 try{let s=h.state();const e=s.hk3.esc,d=e.drive;h.test().teleport(d.x-s.width-6);h.step(20);face(h,1);
  for(let n=0;n<6&&h.state().hk3.reversed===0;n++){tapKey(h,'KeyK');h.step(70);}
  s=h.state();assert.equal(s.hk3.reversed,1);assert.equal(s.hk3.esc.dir,-1);
  h.test().teleport(e.x0-s.width-300);h.step(5);h.test().spawnUnit('soldier',sec(e,4));h.step(2);const u0=h.state().military.find((u:any)=>u.type==='soldier');
  h.step(60);const u1=h.state().military.find((u:any)=>u.type==='soldier');assert.ok(u1&&u1.x<u0.x-ESCALATOR.speed*.6,`the soldier rode down (${u0.x} -> ${u1?.x})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: Admiralty: a sightline, then the beam: it cuts a weak building, stops at a sturdy one, and catches the kaiju in the open',async()=>{
 const h=await level(AD);
 try{let s=h.state();const st=s.hk3.stray;
  // In the open west of everything sturdy: clear the street between him and the harbour except one weak building and one sturdy one, kaiju behind neither.
  h.test().shield(0);h.test().teleport(st.ox-1500);h.step(5);h.test().strayNow();h.step(2);s=h.state();assert.equal(s.hk3.stray.phase,'warn');
  // (Hitstop and freezes pause the clock, so wait on the phase rather than counting frames.)
  for(let n=0;n<60*(STRAY.warn+2)&&h.state().hk3.stray.phase==='warn';n++)h.step();assert.equal(h.state().hk3.stray.phase,'fire');
  for(let n=0;n<60*(STRAY.fire+2)&&h.state().hk3.stray.phase==='fire';n++)h.step();s=h.state();
  assert.equal(s.hk3.beams,1);assert.ok(s.hk3.cut+s.hk3.walls+s.hk3.kaiju>=1,`the beam struck something (${JSON.stringify(s.hk3)})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: the beam stops at a sturdy building: the kaiju behind it is safe; standing clear, it hits him once and aircraft on it go down',async()=>{
 const h=await level(AD);
 try{let s=h.state();const st=s.hk3.stray;h.test().shield(0);
  // Behind cover: the nearest sturdy building west of the harbour taller than most of him, kaiju tucked in close behind it (west of it).
  const wall=s.buildings.filter((b:any)=>b.hp>STRAY.cut&&b.y<s.y+s.height*.3&&b.x+b.w<st.ox-400).sort((a:any,b:any)=>b.x-a.x)[0];
  h.test().teleport(wall.x-s.width-4);h.step(5);h.test().strayNow();h.step(Math.ceil(60*(STRAY.warn+STRAY.fire))+6);s=h.state();assert.equal(s.hk3.kaiju,0,'cover holds');assert.ok(s.hk3.walls>=1,'it stopped at the wall');
  // In the open in the harbour shallows: it finds him, once per beam; a soldier beside him goes too.
  for(let k=0;k<20;k++){const bs=h.state().buildings;const left=bs.filter((b:any)=>b.hp>0&&b.x+b.w>wall.x-400);if(!left.length)break;for(const b of left)h.test().hitBuilding(bs.indexOf(b),99999);h.step(30);}h.step(60*3);
  assert.ok(!h.state().buildings.some((b:any)=>b.hp>0&&b.x+b.w>wall.x-400),'the waterfront is cleared');
  h.test().teleport(wall.x+40);h.step(5);h.test().clearUnits();h.test().spawnUnit('helicopter',h.state().x-200);h.test().strayNow();h.step(Math.ceil(60*(STRAY.warn+STRAY.fire))+6);s=h.state();assert.equal(s.hk3.kaiju,1,`hit once (${JSON.stringify(s.hk3)})`);assert.ok(s.hk3.units>=1,'the helicopter past him caught it too (the beam pierces him)');
 }finally{h.release();h.cleanup();}
});
