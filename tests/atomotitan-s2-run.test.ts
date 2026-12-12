import {test} from 'node:test';import assert from 'node:assert/strict';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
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
test('Stage 2 form registers its own crouch (down 8 @22, hold 5 @6, up 8 @22; bent knees from scripted skeleton poses)',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps] of [['crouchDown',8,22],['crouch',5,6],['crouchUp',8,22]] as [string,number,number][]){
  assert.match(s2.anims[a]?.src??'',/atomotitan-s2-crouch/,a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);}
});
test('Stage 2 form registers its own light combo on the x=20 attack base',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps,imp] of [['light1',8,20,4],['light2',12,24,6],['light3',13,20,3]] as [string,number,number,number][]){
  const st=s2.anims[a];assert.match(st?.src??'',new RegExp(`atomotitan-s2-${a}`));assert.equal(animDuration('Atomotitan',a,2),f/fps,a);
  assert.equal(animImpact('Atomotitan',a,2),imp/fps,a);assert.equal(st.anchor,20+128*143/256,a);}
});
test('Stage 2 form registers its own heavy (rear 5 @10, hold 4 @10, slam 13 @16 with impact frame 1)',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps] of [['heavyRear',5,10],['heavyHold',4,10],['heavySlam',13,16]] as [string,number,number][]){
  assert.match(s2.anims[a]?.src??'',/atomotitan-s2-heavy-/,a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);}
 assert.equal(animImpact('Atomotitan','heavySlam',2),3/16);
});
test('Stage 2 form registers its own Fission Beam with mouth points',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps] of [['beamStart',9,14],['beamLoop',4,16],['beamEnd',8,14],['beamCharge',4,10],['beamAim',4,10],['rangedStand',13,18]] as [string,number,number][]){
  const st=s2.anims[a];assert.match(st?.src??'',/atomotitan-s2-(beam|ranged)-/,a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);
  assert.equal(st.anchor,20+128*143/256,a);}
 assert.equal(animImpact('Atomotitan','beamStart',2),3/14);assert.equal(animImpact('Atomotitan','rangedStand',2),5/18);
 assert.deepEqual(s2.anims.beamAim.angles,[-30,0,20,35]);
 assert.equal(s2.anims.beamLoop.mouth.length,4);assert.equal(s2.anims.beamAim.mouth.length,4);
});
test('Stage 2 form registers its own stomp, butt slam, bite grab, carry and throw',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps,src] of [['pound',13,16,'stomp'],['dive',4,24,'dive'],['slamLand',8,16,'slam-land'],['grab',9,22,'grab'],['carry',8,8,'idle'],['carryWalk',24,20,'walk'],['throw',8,18,'throw']] as [string,number,number,string][]){
  assert.match(s2.anims[a]?.src??'',new RegExp(`atomotitan-s2-${src}\\.png`),a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);}
 assert.equal(animImpact('Atomotitan','pound',2),8/16,'the regenerated stomp lands on frame 8');
 for(const a of ['grab','carry','carryWalk']){assert.equal(s2.anims[a].bite,true,a);assert.equal(s2.anims[a].hold.length,s2.anims[a].frames,a);}
 assert.equal(s2.anims.grab.anchor,20+128*143/256);assert.equal(s2.anims.throw.anchor,20+128*143/256);
});
test('Stage 2 form registers its own climb set with the wall side on the box edge',()=>{
 const s2=SPRITES.Atomotitan.stages![2],cling=191-24*143/120;
 for(const [a,f,fps,src] of [['climbGrab',5,20,'climb-grab'],['climb',8,13,'climb'],['climbPunch',8,24,'climb-punch'],['climbMantle',9,20,'climb-mantle']] as [string,number,number,string][]){
  assert.match(s2.anims[a]?.src??'',new RegExp(`atomotitan-s2-${src}\\.png`),a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);}
 assert.ok(Math.abs(s2.anims.climb.anchor-cling)<.1);assert.ok(Math.abs(s2.anims.climbPunch.anchor-cling)<.1);
 assert.equal(animImpact('Atomotitan','climbPunch',2),5/24);
 const g=s2.anims.climbGrab.anchor,m=s2.anims.climbMantle.anchor;
 assert.ok(Math.abs(g[g.length-1]-cling)<.1);assert.ok(Math.abs(m[0]-cling-0.6*48*143/120)<.1);assert.ok(Math.abs(m[m.length-1]-(56+128*143/256))<.1);
});
test('Stage 2 form registers its own Atom Rave (charge 9 @18, roar 4 @16 impact 3, pound 4 @12, settle 5 @12)',()=>{
 const s2=SPRITES.Atomotitan.stages![2];
 for(const [a,f,fps,src] of [['ultCharge',9,18,'charge'],['ultRoar',4,16,'roar'],['ultPound',4,12,'pound'],['ultSettle',5,12,'settle']] as [string,number,number,string][]){
  assert.equal(s2.anims[a]?.src,`assets/atomotitan-s2-ult-${src}.png`,a);assert.equal(animDuration('Atomotitan',a,2),f/fps,a);
  assert.equal(s2.anims[a].anchor,20+128*143/256,a);}
 // The strips live in anims, not loose on the form (a stray brace there makes Stage 2 borrow Stage 1's Ultimate).
 for(const k of Object.keys(s2))assert.ok(!k.startsWith('ult'),k);
 assert.equal(animImpact('Atomotitan','ultRoar',2),3/16);
 assert.deepEqual(s2.anims.ultRoar.mouth[3],[153,97]);assert.equal(s2.anims.ultPound.mouth.length,4);
});
