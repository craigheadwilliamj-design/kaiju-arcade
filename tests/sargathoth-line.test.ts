import {test} from 'node:test';import assert from 'node:assert/strict';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
// Sargathoth's Kelp Line (docs/SARGATHOTH_KIT.md): hold L, the strand lashes out low and latches; a second tap within reelWindow reels the target in.
test('Kelp Line: the strips are registered (start once, hold loops, reel once)',()=>{
 assert.equal(animDuration('Sargathoth','lineStart'),6/24);assert.equal(animDuration('Sargathoth','lineReel'),8/24);
 const A=SPRITES.Sargathoth.anims;assert.equal(A.lineStart.once,true);assert.equal(A.lineReel.once,true);assert.ok(!A.lineHold.once);assert.equal(A.lineHold.frames,4);
});
const boot=async(kaiju='Sargathoth')=>{const {bootCampaign}=await import('./helpers/game-harness.ts');const h=await bootCampaign(.75,{kaiju});h.step(40);return h;};
// The city is wall-to-wall buildings and parked cars: level every building, then the nearest vehicle ahead is what the strand meets first.
const levelBuildings=(h:any)=>{for(let i=0;i<300;i++)h.test().hitBuilding(i,1e9);h.step(2);};
const nearestAhead=(h:any)=>{const s=h.state(),front=s.x+s.width;return s.vehicles.map((v:any,i:number)=>({v,i})).filter((o:any)=>o.v.kind!=='lamp'&&o.v.state==='parked'&&o.v.x>front).sort((a:any,b:any)=>a.v.x-b.v.x)[0];};
test('Kelp Line: L lashes a strand out that latches a car, Tangles it and cools down',async()=>{
 const {SARG}=await import('../src/config.ts');const h=await boot();
 try{
  levelBuildings(h);const s0=h.state(),tg=nearestAhead(h);assert.ok(tg,'a vehicle ahead');const gap=tg.v.x-(s0.x+s0.width);h.tap('KeyL');h.step(1);
  if(gap>120){assert.equal(h.state().line.phase,'out');const l1=h.state().line.len;h.step(3);assert.ok(h.state().line.len>l1,'the strand extends');}
  for(let n=0;n<40&&h.state().line?.phase==='out';n++)h.step(1);
  const line=h.state().line;assert.equal(line.phase,'latched');assert.equal(line.target,'vehicle');
  assert.ok(line.len<=line.range+1&&gap<line.range,`latched at ${line.len}, car ${gap} ahead`);
  assert.ok(h.state().tangledCount>=1,'the car is Tangled');
  // (+ slack for the latch's hitstop, which pauses the window)
  h.step(Math.ceil(SARG.reelWindow*60)+20);assert.ok(!h.state().line||h.state().line.phase==='back','the window lapses and it retracts');
  h.step(60);assert.equal(h.state().line,null);
 }finally{h.release();h.cleanup();}
});
test('Kelp Line: a second L tap reels the car in to his feet, ready to grab',async()=>{
 const h=await boot();
 try{
  levelBuildings(h);const tg=nearestAhead(h),i=tg.i;h.tap('KeyL');
  for(let n=0;n<60&&h.state().line?.phase!=='latched';n++)h.step(1);assert.equal(h.state().line?.phase,'latched');
  const before=h.state().vehicles[i].x;assert.equal(h.state().line.target,'vehicle');h.tap('KeyL');h.step(1);assert.equal(h.state().line.phase,'reel');
  for(let n=0;n<60&&h.state().line;n++)h.step(1);
  const s=h.state(),car=s.vehicles[i];assert.ok(car.x<before-20||before-(s.x+s.width)<60,`pulled ${before} -> ${car.x}`);assert.ok(car.x-(s.x+s.width)<40,'at his feet');
  h.tap('KeyH');h.step(4);assert.equal(h.state().held,'car','and he can grab it');
 }finally{h.release();h.cleanup();}
});
test('Kelp Line: a miss retracts; anchored in Holdfast the strand reaches further',async()=>{
 const h=await boot();levelBuildings(h);let plain=0,anchored=0;
 try{
  h.tap('KeyL');for(let n=0;n<60&&h.state().line?.phase==='out';n++)h.step(1);plain=h.state().line.range;h.step(80);assert.equal(h.state().line,null,'a miss retracts');
  h.down('KeyS');h.step(60);h.tap('KeyL');h.step(2);anchored=h.state().line?.range??0;
 }finally{h.release();h.cleanup();}
 const {SARG}=await import('../src/config.ts');assert.ok(Math.abs(anchored/plain-SARG.holdfastRange)<.01,`${anchored} vs ${plain}`);
});
test('Kelp Line: other kaiju keep their shared shot',async()=>{
 const h=await boot('Mogurodon');try{h.down('KeyW');h.tap('KeyL');h.step(2);assert.equal(h.state().line??null,null);}finally{h.release();h.cleanup();}
});
test('Kelp Line: a latched building is Tangled; the reel tears a chunk off its facade',async()=>{
 const {SARG}=await import('../src/config.ts');const h=await boot();
 try{
  // Fire from spot to spot until the first thing the strand meets is a building.
  for(let x=300;x<5200&&h.state().line?.target!=='building';x+=151){for(let n=0;n<80&&h.state().line;n++)h.step(1);h.step(45);h.test().teleport(x);h.step(3);h.tap('KeyL');for(let n=0;n<80&&h.state().line?.phase==='out';n++)h.step(1);}
  assert.equal(h.state().line?.target,'building','the first thing in reach is a building');
  assert.equal(h.state().tangledBuildings,1);const chunks=h.state().chunks;h.tap('KeyL');h.step(1);
  assert.ok(h.state().chunks>chunks,'facade chunks fly');assert.equal(h.state().action,'FACADE TORN');assert.ok(SARG.reelBuildingDamage>0);
 }finally{h.release();h.cleanup();}
});
test('Kelp Line at Stage 2: the S2 form draws its own claw-thrown line strips with exactly the Stage 1 timing',()=>{
 const s2=SPRITES.Sargathoth.stages![2];
 for(const a of ['lineStart','lineHold','lineReel']){
  assert.match(s2.anims[a]?.src??'',/sargathoth-s2-line-/,`${a} comes from the Stage 2 form`);
  assert.equal(animDuration('Sargathoth',a,2),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,2),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s2.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
  assert.equal(s2.anims[a].frames,SPRITES.Sargathoth.anims[a].frames,`${a} frames`);
 }
});
test('Kelp Line at Stage 2: the strand leaves from the claw, latches a car and reels it in',async()=>{
 const {SARG}=await import('../src/config.ts');const h=await boot();
 try{
  h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);levelBuildings(h);
  // stand about 250 back from the nearest car so the strand has to travel out from the claw to reach it
  let tg=nearestAhead(h);assert.ok(tg,'a vehicle ahead');h.test().teleport(tg.v.x-250-h.state().width/2);h.step(30);tg=nearestAhead(h);
  assert.ok(tg.v.x-(h.state().x+h.state().width)>120,'the car is well ahead');h.tap('KeyL');const seen=new Set<string>();
  for(let n=0;n<60&&h.state().line?.phase!=='latched';n++){h.step(1);seen.add(h.state().anim);}assert.ok(seen.has('lineStart'),`flung out (saw ${[...seen]})`);
  const line=h.state().line,s=h.state();assert.equal(line?.phase,'latched');assert.equal(line.target,'vehicle');assert.equal(h.state().anim,'lineHold');
  // the strand starts under the claw (SARG.lineClawStage x the Stage 2 scale ahead of his centre), not at the Stage 1 mound front
  assert.ok(Math.abs(line.ox-(s.x+s.width/2)-SARG.lineClawStage[2][0]*1.4)<.5,`origin ${line.ox-(s.x+s.width/2)} ahead of his centre`);
  h.tap('KeyL');h.step(1);assert.equal(h.state().line.phase,'reel');assert.equal(h.state().anim,'lineReel');
  for(let n=0;n<60&&h.state().line;n++)h.step(1);const e=h.state(),front=e.x+e.width;
  const gaps=e.vehicles.filter((v:any)=>v.kind!=='lamp'&&v.x+v.w>front).map((v:any)=>v.x-front);assert.ok(Math.min(...gaps)<40,`a car reeled to his feet (${Math.min(...gaps)})`);
 }finally{h.release();h.cleanup();}
});
