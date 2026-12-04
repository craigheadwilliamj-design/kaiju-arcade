import {test} from 'node:test';import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
import {SARG,VEHICLES} from '../src/config.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Sargathoth Stage 3 (docs/SARGATHOTH_KIT.md "Stage 3 body and art"): his own idle, walk, run, jump, climb and crouch, borrowing every other move from Stage 1.
test('Stage 3: idle, walk, run and crouch come from the Stage 3 form with the Stage 1 timing, and every Stage 1 move has Stage 3 art',()=>{
 const s3=SPRITES.Sargathoth.stages![3];
 assert.ok(s3.borrow,'borrows undrawn moves');
 for(const a of ['idle','walk','run','crouchDown','crouch','crouchUp']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(!!s3.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
 for(const a of Object.keys(SPRITES.Sargathoth.anims))assert.ok(s3.anims[a],`${a} has Stage 3 art`);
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
test('Stage 3 grab, carry, carry-walk and throw: Stage 1 timing, the hold meets the carry, and the grab box ends where the hook lands',()=>{
 const s3=SPRITES.Sargathoth.stages![3],s1=SPRITES.Sargathoth.anims;
 for(const a of ['grab','carry','carryWalk','throw']){
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(!!s3.anims[a].once,!!s1[a].once,`${a} once`);
 }
 const g=s3.anims.grab,c=s3.anims.carry,K=120/184;   // world units per frame px (the form is 120 wide, the art 184)
 const hold=g.hold as number[][],ch=c.hold as number[][];assert.equal(hold.length,g.frames);assert.equal(ch.length,c.frames);
 const world=(h:number[],anchor:number)=>[(h[0]-anchor)*K,h[1]];
 const end=world(hold[hold.length-1],g.anchor as number),start=world(ch[0],c.anchor as number);
 assert.ok(Math.abs(end[0]-start[0])<.5&&end[1]===start[1],'the grab ends on the carry\'s first hold');
 // the hook closes on the prop at frame x 240-244 and reaches 253 at most; the box runs from his centre to his Stage 3 front edge plus the reach
 const reach=SARG.bodyStage[3].w/2+VEHICLES.grabReach*SARG.grabReachStage[3],close=(244-(g.anchor as number))*K,far=(254-(g.anchor as number))*K;
 assert.ok(reach>=close&&reach<=far+2,`grab box ends at ${reach.toFixed(1)}, hook ${close.toFixed(1)}..${far.toFixed(1)}`);
});
test('Stage 3 Frond Lash: Stage 1 timing, and each box ends where that strip\'s arm reaches',()=>{
 const s3=SPRITES.Sargathoth.stages![3],K=120/184,far=[247,244,253];   // rightmost art px per strip (tools/sargathoth_s3_light.py)
 ['light1','light2','light3'].forEach((a,i)=>{
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-light/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  const end=SARG.bodyStage[3].w/2-10+76*SARG.lashReachStage[3][i],art=(far[i]+1-(s3.anims[a].anchor as number))*K;
  assert.ok(Math.abs(end-art)<=2,`${a}: box ends ${end.toFixed(1)}, art ${art.toFixed(1)}`);
 });
});
test('Stage 3 Undertow: Stage 1 timing and impact, and the box ends between his landing and the wave\'s reach',()=>{
 const s3=SPRITES.Sargathoth.stages![3],K=120/184;
 for(const a of ['heavyRear','heavyHold','heavySlam']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-heavy/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,3),animImpact('Sargathoth',a,1),`${a} impact`);
 }
 // he lands sprawled to frame x 246 on the crash frame and the wave rolls on to 253 (tools/sargathoth_s3_heavy.py)
 const anchor=s3.anims.heavySlam.anchor as number,end=SARG.bodyStage[3].w/2-10+96*SARG.undertowReachStage[3],crash=(246+1-anchor)*K,widest=(253+1-anchor)*K;
 assert.ok(end>=crash-1&&end<=widest+1,`undertow box ends at ${end.toFixed(1)}, wave ${crash.toFixed(1)}..${widest.toFixed(1)}`);
});
test('Stage 3 Kelp Line: Stage 1 timing, and the strand leaves where the drawn rope leaves his arm',()=>{
 const s3=SPRITES.Sargathoth.stages![3],K=120/184;
 for(const a of ['lineStart','lineHold','lineReel']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-line/,`${a} comes from the Stage 3 form`);
  assert.ok(existsSync('public/'+s3.anims[a].src),`${a} strip exists`);
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(!!s3.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
 // the rope leaves the arm at frame (175-179, 142-149) on the hold loop and crosses the right edge (column 255) (tools/sargathoth_s3_line.py)
 const anchor=s3.anims.lineHold.anchor as number,[cx,cy]=SARG.lineClawStage[3];
 assert.ok(cx>=(175-anchor)*K-1&&cx<=(179-anchor)*K+1,`strand leaves ${cx} ahead`);
 assert.ok(cy>=(191-149)*K-1&&cy<=(191-142)*K+1,`strand leaves ${cy} up`);
 assert.equal(SARG.lineDropStage[3],Math.round((255-anchor)*K),'the drawn rope meets the street at the frame edge');
});
test('Stage 3 Bladder Bomb: Stage 1 timing and impact, and the lob leaves from the drawn bladder, not Stage 1\'s',()=>{
 const a=SPRITES.Sargathoth.stages![3].anims.bladderThrow;
 assert.match(a?.src??'',/sargathoth-s3-bladder-throw/);assert.ok(existsSync('public/'+a.src));
 assert.equal(animDuration('Sargathoth','bladderThrow',3),animDuration('Sargathoth','bladderThrow',1));
 assert.equal(animImpact('Sargathoth','bladderThrow',3),animImpact('Sargathoth','bladderThrow',1));assert.equal(a.once,true);assert.equal(a.frames,8);
 // the bladder's centre on the impact frame (tools/sargathoth_s3_bladder.py): over his back, ahead of the left-shifted base's centre
 const m=a.mouth as number[];assert.ok(m&&m[0]>(a.anchor as number)&&m[0]<256&&m[1]>0&&m[1]<100,`mouth ${m}`);
 assert.notDeepEqual(m,SPRITES.Sargathoth.anims.bladderThrow.mouth);assert.notDeepEqual(m,SPRITES.Sargathoth.stages![2].anims.bladderThrow.mouth);
});
test('Stage 3 Anchor Drop: Stage 1 timing, and each frame is placed by its own anchor so he drops straight down and ends on the base',()=>{
 const s3=SPRITES.Sargathoth.stages![3];
 for(const a of ['dive','slamLand']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-(dive|slam-land)\.png/,`${a} comes from the Stage 3 form`);assert.ok(existsSync('public/'+s3.anims[a].src));
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,3),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s3.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
  const an=s3.anims[a].anchor as number[];assert.ok(Array.isArray(an)&&an.length===s3.anims[a].frames,`${a} has a per-frame anchor`);
 }
 // the dive starts on the SG3_LEFT base's centre; the landing ends on the centred native base (36 + 184/2)
 assert.equal((s3.anims.dive.anchor as number[])[0],Math.round(8+128*184/256));
 assert.ok(Math.abs((s3.anims.slamLand.anchor as number[]).at(-1)!-128)<=1);
});
test('Stage 3 Verdant Eruption: Stage 1 timing and impact, centred on the native layout, ending on the base',()=>{
 const s3=SPRITES.Sargathoth.stages![3];
 for(const a of ['ultCharge','ultRoar','ultPound','ultSettle']){
  assert.match(s3.anims[a]?.src??'',/sargathoth-s3-ult-/,`${a} comes from the Stage 3 form`);assert.ok(existsSync('public/'+s3.anims[a].src));
  assert.equal(animDuration('Sargathoth',a,3),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,3),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s3.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
  assert.equal(s3.anims[a].anchor,36+128*184/256,`${a} on SG3_NATIVE (the Ultimate goes both ways)`);
 }
 assert.equal(animDuration('Sargathoth','ultCharge',3),SARG.vErupCharge);assert.equal(animImpact('Sargathoth','ultRoar',3),4/16);
 assert.ok(animDuration('Sargathoth','ultSettle',3)<=SARG.vErupSettle);
});
test('Stage 3 body box: his own bulk, and the climb strips line up with it at the wall and the roof',()=>{
 const b=SARG.bodyStage[3],s3=SPRITES.Sargathoth.stages![3],K=120/184,c=128;   // world units per frame px; SG3_NATIVE's anchor
 // the heap is 184x120 frame px (120 x 78 world); his bulk, the heap on four legs, sits inside that
 assert.ok(b.w>=90&&b.w<=110&&b.h>=65&&b.h<=78,`${b.w}x${b.h}`);
 assert.ok(b.crouch>=45&&b.crouch<=62,'the crouch mound tops out 87-95 frame px (57-62)');
 assert.ok(b.climbH>=94&&b.climbH<=150,'clinging: the column runs 94-150 up the wall');
 // clinging: the climb strips' wall side (frame x 165) is on the box's wall edge
 for(const a of ['climb','climbPunch'])assert.ok(Math.abs((165-(s3.anims[a].anchor as number))*K-b.climbW/2)<=1,`${a} on the wall`);
 const g=s3.anims.climbGrab.anchor as number[],m=s3.anims.climbMantle.anchor as number[];
 // climbGrab starts on the base centred where the standing box stood (front on the wall) and ends pinned to the wall
 assert.ok(Math.abs((g[0]-c)*K-(b.w/2-b.climbW/2))<=.5,'grab starts where he stood');assert.equal(g.at(-1),c);
 // climbMantle starts with frame x 121 on the roof edge (mantle() puts his centre 0.3w - climbW + w/2 past it) and ends centred on the box
 const centre=.3*b.w-b.climbW+b.w/2;assert.ok(Math.abs((121-m[0])*K+centre)<=.5,'mantle starts on the roof edge');assert.equal(m.at(-1),c);
});
test('Stage 3 in the real loop: standing, crouched and clinging he uses the Stage 3 box (x stage scale)',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.test().grow(3);h.step(20);assert.equal(h.state().stage,3);const s=2.8,b=SARG.bodyStage[3],near=(a:number,e:number,m:string)=>assert.ok(Math.abs(a-e)<.01,`${m}: ${a} vs ${e}`);
  near(h.state().width,b.w*s,'standing width');near(h.state().height,b.h*s,'standing height');
  const feet=h.state().y+h.state().height;h.down('KeyS');h.step(30);near(h.state().height,b.crouch*s,'crouched height');near(h.state().y+h.state().height,feet,'crouching keeps his feet');h.up('KeyS');h.step(30);
  h.down('KeyD');h.step(400);h.up('KeyD');
  const bd=h.state().buildings.find((x:any)=>x.x>h.state().x);h.down('KeyD');h.down('KeyW');
  for(let n=0;n<200&&!h.state().clinging;n++)h.step();assert.ok(h.state().clinging,'clinging');
  near(h.state().width,b.climbW*s,'clinging width');near(h.state().height,b.climbH*s,'clinging height');assert.ok(Math.abs(h.state().x+h.state().width-bd.x)<1.5,'his edge on the wall');
  h.release();
 }finally{h.cleanup();}
});
