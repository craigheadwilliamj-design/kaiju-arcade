import {test} from 'node:test';import assert from 'node:assert/strict';
import {CONFIG as C,SARG} from '../src/config.ts';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Frond Lash (docs/SARGATHOTH_KIT.md): Sargathoth's light combo plays his own strips, its fronds reach far past a fist, and the third hit hauls troops in.
test('Frond Lash: his three light strips are registered, timed like the other kaiju, and each hit reaches as far as its frond tip lands',()=>{
 // Stage 1 box ends 30 px ahead of his centre (body.w/2 - 10) plus the reach; the strips' frond tips land about 151, 163 and 157 ahead.
 SARG.lashReach.forEach((k,i)=>{const tip=SARG.body.w/2-10+C.meleeReach*k,art=[151,163,157][i];assert.ok(Math.abs(tip-art)<=6,`hit ${i+1} box ends at ${tip}, frond at ${art}`);});
 for(const [a,fps] of [['light1',24],['light2',21],['light3',20]] as const)assert.equal(animDuration('Sargathoth',a),8/fps,a);
});
test('Frond Lash in the real loop: combo anims play in order; the fronds reach well past the shared melee reach and the whip pulls its target to his feet',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);const s=h.state(),seen:string[]=[];
  for(let n=0;n<3;n++){h.tap('KeyJ');h.step(3);seen.push(h.state().anim);h.step(Math.ceil(animDuration('Sargathoth',`light${n+1}`)*60)+1);}
  assert.deepEqual(seen,['light1','light2','light3']);
  h.step(120);
  // A policeman past the shared melee reach (where a fist would miss), spawned fresh before each swing (they walk at him): every frond
  // reaches it, and the third hit, the whip, hauls it in rather than knocking it away.
  const swing=(n:number)=>{const s2=h.state(),x=s2.x+s2.width+C.meleeReach*1.15;h.test().spawnUnit('police',x);h.step(1);
   const near=()=>h.state().military.filter((u:any)=>u.type==='police'&&Math.abs(u.x-x)<40);const before=near()[0];
   h.tap('KeyJ');h.step(4);const after=h.state().military.filter((u:any)=>u.type==='police'&&Math.abs(u.x-x)<200).sort((a:any,b:any)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
   h.step(Math.ceil(animDuration('Sargathoth',`light${n}`)*60)+1);return {before,after,x};};
  for(const n of [1,2]){const r=swing(n);assert.ok(!r.after||r.after.hp<r.before.hp,`hit ${n} reaches`);}
  const r=swing(3);assert.ok(!r.after||r.after.hp<r.before.hp,'hit 3 reaches');
  if(r.after)assert.ok(r.after.x<r.x,'and hauls it in toward him instead of knocking it away');
 }finally{h.cleanup();}
});
test('Frond Lash at Stage 2: each box ends where the claw lands on its reach frame',()=>{
 // tools/sargathoth_s2_light.py prints the rightmost px per frame: 213, 207 and 254 on the reach frames. SG2_LEFT puts his centre at frame
 // x=79.5 and draws 120/143 world units per px. The box starts SARG.bodyStage[2].w/2-10 ahead of his centre (Stage 2's own body box).
 const art=[213,207,254].map(px=>(px+1-(8+128*143/256))*120/143);
 SARG.lashReachStage[2].forEach((k,i)=>{const tip=SARG.bodyStage[2].w/2-10+C.meleeReach*k;assert.ok(Math.abs(tip-art[i])<=3,`S2 hit ${i+1} box ends at ${tip.toFixed(1)}, claw at ${art[i].toFixed(1)}`);});
 assert.equal(SARG.lashReachStage[1],undefined,'Stage 1 keeps lashReach');assert.equal(SARG.lashReachStage[3],undefined,'Stage 3 still plays the Stage 1 strips, so it keeps lashReach');
});
test('Frond Lash at Stage 2: the S2 form draws its own claw strips with exactly the Stage 1 timing',()=>{
 const s2=SPRITES.Sargathoth.stages![2];
 for(const a of ['light1','light2','light3']){
  assert.match(s2.anims[a]?.src??'',/sargathoth-s2-/,`${a} comes from the Stage 2 form`);
  assert.equal(animDuration('Sargathoth',a,2),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,2),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s2.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
});
test('Frond Lash at Stage 2 in the real loop: the combo plays light1-3 in order with Stage 1 timing and every hit still lands',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);
  const seen:string[]=[];
  // A policeman inside each hit's drawn claw tip (113, 108 and 147 world units ahead of his centre; placed at 101, 96 and 117, x the Stage 2 scale 1.4). On Stage 2's wide body
  // the rake and backhand end inside a plain fist's reach; the whip still lashes past it.
  for(let n=1;n<=3;n++){const s=h.state(),x=s.x+s.width/2+[101,96,117][n-1]*1.4;const i=h.test().fieldUnit('police',x+6.5);h.step(1);
   const before=h.state().military[i];if(n===3)assert.ok(before.x-(s.x+s.width)>C.meleeReach*1.4-10,'the whip lashes past a fist');
   h.tap('KeyJ');h.step(3);seen.push(h.state().anim);h.step(1);
   const after=h.state().military.find((u:any)=>u.id===before.id);
   assert.ok(!after||after.hp<before.hp,`hit ${n} reaches at Stage 2`);
   h.step(Math.ceil(animDuration('Sargathoth',`light${n}`,2)*60)-3);}
  assert.deepEqual(seen,['light1','light2','light3']);
 }finally{h.cleanup();}
});
test('Frond Lash at Stage 2 stops at the claw: the rake misses a unit the Stage 1 reach would have hit',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.test().grow(2);h.step(60);
  // Box ends past his body edge (it starts 10 x 1.4 behind it; Stage 2 scale 1.4): Stage 1's 1.6x would reach 156, the rake's 1.04x reaches 97. Put a policeman at 148.
  const s=h.state(),edge=s.x+s.width,i=h.test().fieldUnit('police',edge+148+6.5);h.step(1);
  const u=h.state().military[i],hp=u.hp,reach=(k:number)=>C.meleeReach*k*1.4-14;
  assert.ok(u.x-edge>reach(SARG.lashReachStage[2][0])&&u.x-edge<reach(SARG.lashReach[0]),'between the two reaches');
  h.tap('KeyJ');h.step(3);assert.equal(h.state().anim,'light1');h.step(2);
  assert.equal(h.state().military.find((m:any)=>m.id===u.id)?.hp,hp,'the rake falls short of it');
 }finally{h.cleanup();}
});
