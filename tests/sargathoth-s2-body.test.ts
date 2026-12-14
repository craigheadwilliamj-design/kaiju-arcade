import {test} from 'node:test';import assert from 'node:assert/strict';
import {CONFIG as C,SARG,VEHICLES} from '../src/config.ts';
import {SPRITES} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Sargathoth Stage 2 wrap-up (docs/SARGATHOTH_S2_CARDS.md card 9): his own body box, reaches matched to the art, and a complete form.
const K=120/143,LEFT=8+128*143/256; // world units per frame px on SG2_LEFT strips, and the frame x of his centre
const B2=()=>SARG.bodyStage[2];
test('Stage 2 is complete: every Stage 1 animation has its own Stage 2 strip (borrow is only a safety net)',()=>{
 const s1=SPRITES.Sargathoth,s2=s1.stages![2];
 assert.deepEqual(Object.keys(s2.anims).sort(),Object.keys(s1.anims).sort());
 for(const [a,st] of Object.entries(s2.anims))assert.match(st.src,/sargathoth-s2-/,`${a} is Stage 2 art`);
 assert.equal(s2.borrow,true,'borrow stays as the safety net');
});
test('Stage 2 body box covers his bulk, not the shared upright body',()=>{
 const b=B2();assert.ok(b.w>C.playerWidth&&b.h>C.playerHeight,'bigger than the shared 48x69 body');
 // The idle's drawn bulk (mound, trunk and head, tools/sargathoth_s2_anim.py) is about +/-48 wide and 90 tall: the box sits inside the 120x100 claw-to-frond extent.
 assert.ok(b.w>=80&&b.w<=100&&b.h>=85&&b.h<=100,`${b.w}x${b.h}`);
 assert.ok(b.crouch>=45&&b.crouch<=58,'crouched about 0.55 of his height (the crouch strip tops out at 55-58)');
 assert.ok(b.climbW>=90&&b.climbW<=110&&b.climbH>=100&&b.climbH<=120,'clinging: the climb strips run 81-88 back from his centre and 109-120 up');
 assert.equal(SARG.bodyStage[1],undefined,'Stage 1 keeps SARG.body');
});
test('Stage 2 Undertow and grab boxes end where the art reaches',()=>{
 const front=B2().w/2;
 // Undertow: the wave reaches frame x 235 on the crash frame and 247 at its widest (tools/sargathoth_s2_heavy.py); the box runs from front-10.
 const tip=front-10+(C.meleeReach+20)*SARG.undertowReachStage[2],crash=(235+1-LEFT)*K,widest=(247+1-LEFT)*K;
 assert.ok(tip>=crash-2&&tip<=widest+2,`undertow box ends at ${tip.toFixed(1)}, wave ${crash.toFixed(1)}..${widest.toFixed(1)}`);
 // Grab: the claw closes on the prop at frame x 137-170 and its farthest tip is frame x 178 (tools/sargathoth_s2_grab.py); the box runs from his centre.
 const g=front+VEHICLES.grabReach*SARG.grabReachStage[2],close=(170-LEFT)*K,far=(178+1-LEFT)*K;
 assert.ok(g>=close&&g<=far+3,`grab box ends at ${g.toFixed(1)}, claw ${close.toFixed(1)}..${far.toFixed(1)}`);
 assert.equal(SARG.undertowReachStage[1],undefined);assert.equal(SARG.grabReachStage[1],undefined);
});
test('Stage 2 in the real loop: standing, crouched and clinging he uses the Stage 2 box (x stage scale)',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);const s=1.4,b=B2(),near=(a:number,e:number,m:string)=>assert.ok(Math.abs(a-e)<.01,`${m}: ${a} vs ${e}`);
  near(h.state().width,b.w*s,'standing width');near(h.state().height,b.h*s,'standing height');
  const feet=h.state().y+h.state().height;h.down('KeyS');h.step(30);near(h.state().height,b.crouch*s,'crouched height');near(h.state().y+h.state().height,feet,'crouching keeps his feet');h.up('KeyS');h.step(30);
  h.down('KeyD');h.step(400);h.up('KeyD');
  const bd=h.state().buildings.find((x:any)=>x.x>h.state().x);h.down('KeyD');h.down('KeyW');
  for(let n=0;n<160&&!h.state().clinging;n++)h.step();assert.ok(h.state().clinging,'clinging');
  near(h.state().width,b.climbW*s,'clinging width');near(h.state().height,b.climbH*s,'clinging height');assert.ok(Math.abs(h.state().x+h.state().width-bd.x)<1.5,'his edge on the wall');
  h.release();
 }finally{h.cleanup();}
});
