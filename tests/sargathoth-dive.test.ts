import {test} from 'node:test';import assert from 'node:assert/strict';
import {SARG,MOVE as MV} from '../src/config.ts';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Anchor Drop (docs/SARGATHOTH_KIT.md): S in the air lands him on a ship's anchor: ground units in the landing radius are Tangled,
// the chain lays anchorSnares snares to either side, and a big drop wraps the buildings it touches. The in-game harness drives the real loop.
const boot=async()=>{const h=await bootCampaign(.75,{kaiju:'Sargathoth'});h.step(40);return h;};
const drop=(h:any,lift:number)=>{h.test().lift(lift);h.step(2);h.tap('KeyS');for(let i=0;i<240&&h.state().diving;i++)h.step();h.step(2);};
test('Anchor Drop: dive and slam-land strips are registered on Sargathoth',()=>{
 assert.equal(animDuration('Sargathoth','dive'),4/24);assert.equal(animDuration('Sargathoth','slamLand'),8/16);
});
test('Anchor Drop: the landing Tangles ground troops in the radius (not ones far off) and lays snares either side',async()=>{
 const h=await boot();try{
  const s=h.state(),cx=s.x+s.width/2;
  h.test().spawnUnit('tank',cx-20);h.test().spawnUnit('tank',cx+30);h.test().spawnUnit('tank',cx+1500);h.step(1);
  assert.equal(h.state().tangledCount,0);
  h.test().lift(120);h.step(2);h.tap('KeyS');assert.equal(h.state().action,'DIVE');
  for(let i=0;i<240&&h.state().diving;i++)h.step();h.step(2);
  assert.equal(h.state().action,'ANCHOR DROP');
  assert.equal(h.state().tangledCount,2,'the two beneath him, not the one a screen away');
  const sn=h.state().snares.filter((q:any)=>!q.hostile);assert.equal(sn.length,SARG.anchorSnares*2);
  const mid=h.state().x+h.state().width/2;assert.equal(sn.filter((q:any)=>q.x+q.w/2<mid).length,SARG.anchorSnares,'half on each side');
 }finally{h.cleanup();}
});
test('Anchor Drop: only a big drop Tangles the buildings it touches',async()=>{
 const wrapped=async(lift:number)=>{const h=await boot();try{
  const b=h.state().buildings.find((q:any)=>q.hp>0&&q.kind!=='tiny');h.test().teleport(b.x-h.state().width*.6);h.step(5);
  drop(h,lift);return {n:h.state().tangledBuildings,power:1+Math.min(MV.diveFallMax,lift/MV.diveFallBonus)};}finally{h.cleanup();}};
 const small=await wrapped(10),big=await wrapped(450);
 assert.ok(small.power<SARG.anchorBigPower&&big.power>=SARG.anchorBigPower);
 assert.equal(small.n,0,'a hop does not wrap buildings');assert.ok(big.n>=1,'a big drop does');
});
test('Anchor Drop at Stage 2: the S2 form draws its own melt-and-splat drop with exactly the Stage 1 timing',()=>{
 const s2=SPRITES.Sargathoth.stages![2];
 for(const a of ['dive','slamLand']){
  assert.match(s2.anims[a]?.src??'',/sargathoth-s2-(dive|slam-land)\.png/,`${a} comes from the Stage 2 form`);
  assert.equal(animDuration('Sargathoth',a,2),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,2),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s2.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
  const an=s2.anims[a].anchor;assert.ok(Array.isArray(an)&&an.length===s2.anims[a].frames,`${a} has a per-frame anchor`);
 }
});
test('Anchor Drop at Stage 2 in the real loop: the landing still Tangles the troops round him and lays its snares',async()=>{
 const h=await boot();try{
  h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);
  // Stage 2 crushes tanks right under him, so these sit just clear of his body but inside the (bigger) Stage 2 landing radius.
  const s=h.state(),cx=s.x+s.width/2;h.test().spawnUnit('tank',cx-130);h.test().spawnUnit('tank',cx+80);h.test().spawnUnit('tank',cx+1500);h.step(1);
  assert.equal(h.state().unitList.length,3);h.test().lift(120);h.step(2);h.tap('KeyS');assert.equal(h.state().action,'DIVE');for(let i=0;i<240&&h.state().diving;i++)h.step();h.step(2);
  assert.equal(h.state().action,'ANCHOR DROP');
  assert.equal(h.state().tangledCount,2,'the two beside him, not the one a screen away');
  assert.equal(h.state().snares.filter((q:any)=>!q.hostile).length,SARG.anchorSnares*2);
 }finally{h.cleanup();}
});
