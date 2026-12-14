import {test} from 'node:test';import assert from 'node:assert/strict';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
// Atomotitan Stage 3 (docs/ATOMOTITAN_KIT.md): its own idle and bobbing walk; every other move plays the Stage 2 strip, spread into
// the form because `borrow` only reaches the base form (Stage 1, the low dinosaur).
test('Stage 3 form registers its own idle (8 @8) and walk (24 @20) on the 142px base',()=>{
 const s3=SPRITES.Atomotitan.stages![3];
 for(const [a,f,fps] of [['idle',8,8],['walk',24,20]] as [string,number,number][]){
  assert.match(s3.anims[a]?.src??'',new RegExp(`atomotitan-s3-${a}`),a);assert.equal(animDuration('Atomotitan',a,3),f/fps,a);
  assert.equal(s3.anims[a].scale,142/256,a);assert.equal(s3.anims[a].anchor,57+128*142/256,a);}
});
test('Stage 3 form registers its own run (16 @24) and jump (rise 9 @24, air 4 @8, land 7 @24)',()=>{
 const s3=SPRITES.Atomotitan.stages![3];
 for(const [a,file,f,fps] of [['run','run',16,24],['jumpRise','jump-rise',9,24],['jumpAir','jump-air',4,8],['jumpLand','jump-land',7,24]] as [string,string,number,number][]){
  assert.match(s3.anims[a]?.src??'',new RegExp(`atomotitan-s3-${file}\\.png`),a);assert.equal(animDuration('Atomotitan',a,3),f/fps,a);
  assert.equal(s3.anims[a].anchor,57+128*142/256,a);}
});
test('Stage 3 form registers its own crouch (down 8 @22, hold 4 @6, up 8 @22) and light combo on the x=20 attack base',()=>{
 const s3=SPRITES.Atomotitan.stages![3];
 for(const [a,file,f,fps] of [['crouchDown','crouch-down',8,22],['crouch','crouch',4,6],['crouchUp','crouch-up',8,22]] as [string,string,number,number][]){
  assert.match(s3.anims[a]?.src??'',new RegExp(`atomotitan-s3-${file}\\.png`),a);assert.equal(animDuration('Atomotitan',a,3),f/fps,a);}
 for(const [a,f,fps,imp] of [['light1',8,20,4],['light2',12,24,8],['light3',13,20,3]] as [string,number,number,number][]){
  assert.match(s3.anims[a]?.src??'',new RegExp(`atomotitan-s3-${a}`),a);assert.equal(animDuration('Atomotitan',a,3),f/fps,a);
  assert.equal(animImpact('Atomotitan',a,3),imp/fps,a);assert.equal(s3.anims[a].anchor,20+128*142/256,a);}
});
test('Stage 3 form registers its own heavy (rear 5 @10, hold 4 @10, slam 13 @16 with the smack on frame 3) on the x=20 attack base',()=>{
 const s3=SPRITES.Atomotitan.stages![3];
 for(const [a,file,f,fps] of [['heavyRear','heavy-rear',5,10],['heavyHold','heavy-hold',4,10],['heavySlam','heavy-slam',13,16]] as [string,string,number,number][]){
  assert.match(s3.anims[a]?.src??'',new RegExp(`atomotitan-s3-${file}\\.png`),a);assert.equal(animDuration('Atomotitan',a,3),f/fps,a);assert.equal(s3.anims[a].anchor,20+128*142/256,a);}
 assert.equal(animImpact('Atomotitan','heavySlam',3),3/16);
});
test('Stage 3 stomp: 13 frames @16 on the native base, the foot lands on frame 8',()=>{
 const p=SPRITES.Atomotitan.stages![3].anims.pound;assert.match(p.src,/atomotitan-s3-stomp\.png/);assert.equal(animDuration('Atomotitan','pound',3),13/16);
 assert.equal(animImpact('Atomotitan','pound',3),8/16);assert.equal(p.anchor,57+128*142/256);
});
test('Stage 3 butt slam: dive 4 @24 and landing 8 @16 on the native base',()=>{
 const a=SPRITES.Atomotitan.stages![3].anims;
 for(const [k,file,f,fps] of [['dive','dive',4,24],['slamLand','slam-land',8,16]] as [string,string,number,number][]){
  assert.match(a[k].src,new RegExp(`atomotitan-s3-${file}\\.png`));assert.equal(animDuration('Atomotitan',k,3),f/fps,k);assert.equal(a[k].anchor,57+128*142/256,k);}
});
test('Stage 3 bite grab and carry: own strips, a hold point per frame, carried in the jaws',()=>{
 const a=SPRITES.Atomotitan.stages![3].anims;
 assert.match(a.grab.src,/atomotitan-s3-grab\.png/);assert.equal(animDuration('Atomotitan','grab',3),9/22);assert.equal(a.grab.anchor,20+128*142/256);
 assert.match(a.carry.src,/atomotitan-s3-idle\.png/);assert.match(a.carryWalk.src,/atomotitan-s3-walk\.png/);
 for(const k of ['grab','carry','carryWalk']){assert.ok(a[k].bite,k);assert.equal((a[k] as any).hold.length,a[k].frames,k);}
});
test('Stage 3 throw: 8 frames @18 on the x=20 attack base',()=>{
 const a=SPRITES.Atomotitan.stages![3].anims.throw;assert.match(a.src,/atomotitan-s3-throw\.png/);assert.equal(animDuration('Atomotitan','throw',3),8/18);assert.equal(a.anchor,20+128*142/256);
});
test('Stage 3 climb: own loop, grab, wall punch (impact 5) and mantle, clinging with the wall side on the box edge',()=>{
 const a=SPRITES.Atomotitan.stages![3].anims,cl=Math.round((191-24*142/120)*10)/10;
 for(const [k,file,f,fps] of [['climbGrab','climb-grab',5,20],['climb','climb',8,13],['climbPunch','climb-punch',8,24],['climbMantle','climb-mantle',9,20]] as [string,string,number,number][]){
  assert.match(a[k].src,new RegExp(`atomotitan-s3-${file}\\.png`),k);assert.equal(animDuration('Atomotitan',k,3),f/fps,k);}
 assert.equal(a.climb.anchor,cl);assert.equal(a.climbPunch.anchor,cl);assert.equal(animImpact('Atomotitan','climbPunch',3),5/24);
 const g=a.climbGrab.anchor as number[],m=a.climbMantle.anchor as number[];assert.equal(g.length,5);assert.equal(g[4],cl);assert.equal(m.length,9);assert.equal(m[8],128);
});
test('Stage 3 Fission Beam: own start (impact 3 = charge pose), charge, loop, end, four aims and ranged cut on the x=20 base',()=>{
 const a=SPRITES.Atomotitan.stages![3].anims;
 for(const [k,file,f,fps] of [['beamStart','beam-start',9,14],['beamLoop','beam-loop',4,16],['beamEnd','beam-end',8,14],['beamCharge','beam-charge',4,10],['beamAim','beam-aim',4,10],['rangedStand','ranged-stand',13,18]] as [string,string,number,number][]){
  assert.match(a[k].src,new RegExp(`atomotitan-s3-${file}\\.png`),k);assert.equal(animDuration('Atomotitan',k,3),f/fps,k);assert.equal(a[k].anchor,20+128*142/256,k);}
 assert.equal(animImpact('Atomotitan','beamStart',3),3/14);assert.equal(animImpact('Atomotitan','rangedStand',3),5/18);
 assert.deepEqual((a.beamAim as any).angles,[-30,0,20,35]);assert.equal((a.beamAim as any).mouth.length,4);assert.equal((a.beamLoop as any).mouth.length,4);
});
test('Stage 3 Atom Rave: own charge, roar (impact 3), pound and settle inside anims, on the x=20 base',()=>{
 const a=SPRITES.Atomotitan.stages![3].anims;
 for(const [k,file,f,fps] of [['ultCharge','ult-charge',9,18],['ultRoar','ult-roar',4,16],['ultPound','ult-pound',4,12],['ultSettle','ult-settle',5,12]] as [string,string,number,number][]){
  assert.match(a[k].src,new RegExp(`atomotitan-s3-${file}\\.png`),k);assert.equal(animDuration('Atomotitan',k,3),f/fps,k);assert.equal(a[k].anchor,20+128*142/256,k);}
 assert.equal(animImpact('Atomotitan','ultRoar',3),3/16);assert.equal((a.ultRoar as any).mouth.length,4);assert.equal((a.ultPound as any).mouth.length,4);
});
const OWN=['idle','walk','run','dash','jumpRise','jumpAir','jumpLand','crouchDown','crouch','crouchUp','light1','light2','light3','heavyRear','heavyHold','heavySlam','pound','dive','slamLand','grab','carry','carryWalk','throw','climbGrab','climb','climbPunch','climbMantle','beamStart','beamLoop','beamEnd','beamCharge','beamAim','rangedStand','ultCharge','ultRoar','ultPound','ultSettle'];
test('Stage 3 plays Stage 2 strips (not Stage 1) for every move it has not drawn yet',()=>{
 const s2=SPRITES.Atomotitan.stages![2],s3=SPRITES.Atomotitan.stages![3];
 for(const a of Object.keys(s2.anims))if(!OWN.includes(a))assert.equal(s3.anims[a],s2.anims[a],a);
 assert.ok(s3.borrow);
});
test('Stage 3 has no dash: a double-tap goes straight into the run',()=>{
 assert.equal(SPRITES.Atomotitan.stages![3].anims.dash,undefined);assert.ok(SPRITES.Atomotitan.stages![2].anims.dash,'Stage 2 keeps its dash');assert.equal(SPRITES.Atomotitan.anims.dash,undefined,'borrow finds no Stage 1 dash either');
});
