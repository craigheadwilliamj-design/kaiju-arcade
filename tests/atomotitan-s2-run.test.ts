import {test} from 'node:test';import assert from 'node:assert/strict';
import {animDuration,SPRITES} from '../src/presentation.ts';
// Atomotitan Stage 2 run and dash (docs/ATOMOTITAN_KIT.md): Shift-running plays `run`; a double-tap dash plays the `dash` bull-rush
// once through, then hands off to `run` while he keeps running.
test('Stage 2 form registers its own run and dash (24 frames at 24 fps each)',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const a of ['run','dash']){assert.match(s2.anims[a]?.src??'',new RegExp(`atomotitan-s2-${a}`));assert.equal(animDuration('Atomotitan',a,2),1);}
 assert.equal(SPRITES.Atomotitan.anims.dash,undefined,'Stage 1 has no dash strip');
});
// The anim-state switch (dash once through, then run) needs loaded art, which the Node harness never has; it was checked in a real
// browser (Playwright: double-tap at Stage 2 shows dash for ~1s, then run; Shift-run shows only run).
test('Stage 2 form registers its own jump (rise 9 @24, air 4 @8, land 7 @24)',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps] of [['jumpRise',9,24],['jumpAir',4,8],['jumpLand',7,24]] as [string,number,number][]){
  assert.match(s2.anims[a]?.src??'',/atomotitan-s2-jump-/,a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);}
});
test('Stage 2 form registers its own crouch (down 7 @22, hold 4 @6, up 7 @22)',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps] of [['crouchDown',7,22],['crouch',4,6],['crouchUp',7,22]] as [string,number,number][]){
  assert.match(s2.anims[a]?.src??'',/atomotitan-s2-crouch/,a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);}
});
