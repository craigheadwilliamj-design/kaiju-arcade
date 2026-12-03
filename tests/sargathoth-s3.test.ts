import {test} from 'node:test';import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
// Sargathoth Stage 3 (docs/SARGATHOTH_KIT.md "Stage 3 body and art"): his own idle, walk, run, jump, climb and crouch, borrowing every other move from Stage 1.
test('Stage 3: idle, walk, run and crouch come from the Stage 3 form with the Stage 1 timing, and the rest is borrowed',()=>{
 const s3=SPRITES.Sargathoth.stages![3];
 assert.ok(s3.borrow,'borrows undrawn moves');
 for(const a of ['idle','walk','run','crouchDown','crouch','crouchUp']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(!!s3.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
 assert.equal(animDuration('Sargathoth','grab',3),animDuration('Sargathoth','grab',1),'an undrawn move plays at Stage 1 timing');
});
test('Stage 3 jump: his own sloppy PixelLab strips (visual intros, so not bound to Stage 1 frame counts)',()=>{
 const s3=SPRITES.Sargathoth.stages![3];
 for(const [a,frames,fps,once] of [['jumpRise',7,24,true],['jumpAir',4,10,false],['jumpLand',8,20,true]] as const){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-jump-/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),frames/fps,`${a} duration`);
  assert.equal(!!s3.anims[a].once,once,`${a} once`);
 }
});
test('Stage 3 climb: his own strips with exactly the Stage 1 timing and impact (the punch lands on frame 4)',()=>{
 const s3=SPRITES.Sargathoth.stages![3];
 for(const a of ['climbGrab','climb','climbPunch','climbMantle']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-climb/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,3),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s3.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
});
