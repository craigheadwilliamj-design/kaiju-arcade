import {test} from 'node:test';import assert from 'node:assert/strict';
import {animDuration,SPRITES} from '../src/presentation.ts';
// Sargathoth's grab (docs/SARGATHOTH_KIT.md): a frond hauls the prop onto his crown, where the carry strips ride it.
test('Grab: the strips are registered (grab 13 frames at 22 fps; carry and carry-walk reuse idle and walk)',()=>{
 assert.equal(animDuration('Sargathoth','grab'),13/22);assert.equal(animDuration('Sargathoth','carry'),8/8);assert.equal(animDuration('Sargathoth','carryWalk'),8/10);
});
// Hold points are frame pixels; convert to world units from the feet and the body centre (the same maths as holdPoint, which needs loaded art).
const world=(a:any,p:number[])=>{const k=SPRITES.Sargathoth.width/(256*a.scale);return [(p[0]-a.anchor)*k,-(191-p[1])*k];};
test('Throw: the strip is registered (8 frames at 18 fps, once)',()=>{assert.equal(animDuration('Sargathoth','throw'),8/18);assert.equal(SPRITES.Sargathoth.anims.throw.once,true);});
test('Grab: the prop starts at his feet, follows the frond up, and lands where the carry strips hold it',()=>{
 const A=SPRITES.Sargathoth.anims,g=A.grab,c=A.carry,w=A.carryWalk,gh=g.hold as number[][],ch=c.hold as number[][],wh=w.hold as number[][];
 assert.equal(gh.length,g.frames);assert.equal(ch.length,c.frames);assert.equal(wh.length,w.frames);
 const s=world(g,gh[0]),e=world(g,gh[gh.length-1]),k=world(c,ch[0]);
 assert.ok(s[1]>-5&&s[0]>100&&s[0]<150,`starts on the street just ahead of him ${s}`);assert.ok(e[1]<s[1]-30,'hauled up');
 assert.ok(Math.abs(e[0]-k[0])<6&&Math.abs(e[1]-k[1])<8,`grab ends at the carry spot ${e} vs ${k}`);
 assert.ok(Math.abs(world(w,wh[0])[0]-k[0])<4&&Math.abs(world(w,wh[0])[1]-k[1])<4,'idle and walk carry hold the same point');
});
test('Grab: his tentacle reaches well past the normal grab box',async()=>{
 const {SARG,VEHICLES}=await import('../src/config.ts');
 assert.ok(SARG.grabReach>1&&VEHICLES.grabReach*SARG.grabReach+SARG.body.w/2>100,'reaches past 100 world units ahead of his centre');
});

// Grab a car in front of him and throw it; its launch speed is SARG.throwSpeed times another kaiju's.
const throwSpeed=async(kaiju:string)=>{
 const {bootCampaign}=await import('./helpers/game-harness.ts');const h=await bootCampaign(.75,{kaiju});
 try{
  h.step(40);const s=h.state();h.test().spawnVehicle('car',s.x+s.width+6);h.step(2);
  let ok=false;for(let n=0;n<8&&!ok;n++){h.tap('KeyH');h.step(4);ok=h.state().held==='car';}assert.ok(ok,'grabbed the car');
  h.step(30);h.tap('KeyH');h.step(1);const car=h.state().vehicles.find((v:any)=>v.kind==='car'&&v.state==='flying');assert.ok(car,'the car is flying');return Math.abs(car.vx);
 }finally{h.release();h.cleanup();}
};
test('Throw: a thrown car leaves his tentacle SARG.throwSpeed times as fast as another kaiju\'s throw',async()=>{
 const {SARG}=await import('../src/config.ts');const s=await throwSpeed('Sargathoth'),m=await throwSpeed('Mogurodon');
 assert.ok(Math.abs(s/m-SARG.throwSpeed)<.05,`throw ${s} vs ${m}`);
});

// Stage 2 (tools/sargathoth_s2_grab.py): the near claw does the grabbing, carrying and throwing, with Stage 1's timing.
test('Grab at Stage 2: the S2 form draws its own grab, carry, carry-walk and throw with exactly the Stage 1 timing',()=>{
 const s2=SPRITES.Sargathoth.stages![2];
 for(const [a,src] of [['grab',/sargathoth-s2-grab/],['throw',/sargathoth-s2-throw/],['carry',/sargathoth-s2-idle/],['carryWalk',/sargathoth-s2-walk/]] as const){
  assert.match(s2.anims[a]?.src??'',src,`${a} comes from the Stage 2 form`);
  assert.equal(animDuration('Sargathoth',a,2),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(!!s2.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
});
const world2=(a:any,p:number[])=>{const k=SPRITES.Sargathoth.stages![2].width/(256*a.scale);return [(p[0]-a.anchor)*k,-(191-p[1])*k];};
test('Grab at Stage 2: the claw lands on the street inside his grab box and sets the prop on his crown, where the carry strips hold it',async()=>{
 const {SARG,VEHICLES,CONFIG:C}=await import('../src/config.ts');
 const A=SPRITES.Sargathoth.stages![2].anims,g=A.grab,c=A.carry,w=A.carryWalk,gh=g.hold as number[][],ch=c.hold as number[][],wh=w.hold as number[][];
 assert.equal(gh.length,g.frames);assert.equal(ch.length,c.frames);assert.equal(wh.length,w.frames);
 const s=world2(g,gh[0]),e=world2(g,gh[gh.length-1]),k=world2(c,ch[0]),reach=C.playerWidth/2+VEHICLES.grabReach*SARG.grabReach;
 assert.ok(s[1]>-3&&s[0]>40&&s[0]<reach,`lands on the street ahead, inside the grab box (${reach}): ${s}`);
 assert.ok(e[1]<-90,`set up on the crown ${e}`);
 assert.ok(Math.abs(e[0]-k[0])<2&&Math.abs(e[1]-k[1])<2,`grab ends at the carry spot ${e} vs ${k}`);
 assert.ok(Math.abs(world2(w,wh[0])[0]-k[0])<2&&Math.abs(world2(w,wh[0])[1]-k[1])<2,'idle and walk carry hold the same point');
});
test('Grab at Stage 2 in the real loop: he grabs a car, carries it on his crown and throws it',async()=>{
 const {bootCampaign}=await import('./helpers/game-harness.ts');const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.test().grow(2);h.step(60);assert.equal(h.state().stage,2);
  const s=h.state();h.test().spawnVehicle('car',s.x+s.width+6);h.step(2);
  let ok=false;for(let n=0;n<8&&!ok;n++){h.tap('KeyH');h.step(4);ok=h.state().held==='car';}assert.ok(ok,'grabbed the car');
  assert.equal(h.state().anim,'grab');h.step(30);
  const st=h.state(),car=st.vehicles.find((v:any)=>v.kind==='car'&&v.state==='held');assert.ok(car,'holding it');
  assert.ok(car.y+car.h<st.y+st.height-60,`carried high on the crown (${car.y+car.h} vs feet ${st.y+st.height})`);
  h.tap('KeyH');h.step(1);assert.equal(h.state().anim,'throw');
  assert.ok(h.state().vehicles.find((v:any)=>v.kind==='car'&&v.state==='flying'),'the car is flying');
 }finally{h.release();h.cleanup();}
});
