import {test} from 'node:test';import assert from 'node:assert/strict';
import {CONFIG as C} from '../src/config.ts';
import {animImpact} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Atomotitan's heavy is a drawn tail swing: the hit waits for the smack frame of heavySlam (frame 3 on every stage), not key release.
test('Atomotitan heavy: every stage smacks on heavySlam frame 3',()=>{for(const st of [1,2,3])assert.equal(animImpact('Atomotitan','heavySlam',st),3/16,`stage ${st}`);});
test('Atomotitan heavy in the real loop: nothing is hit at release, the tail smack frame lands it',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Atomotitan'});
 try{
  h.step(40);const s=h.state(),x=s.x+s.width+C.meleeReach*.5;
  h.down('KeyK');h.step(20);h.test().spawnUnit('police',x);h.step(1);
  const hp=()=>h.state().military.filter((u:any)=>u.type==='police').map((u:any)=>u.hp);const before=hp();
  h.up('KeyK');h.step(2);assert.deepEqual(hp(),before,'no hit at release: the tail is still swinging');
  h.step(Math.ceil(animImpact('Atomotitan','heavySlam',h.state().stage??1)*60)+4);
  assert.ok(hp().some((v:number,i:number)=>v<before[i])||hp().length<before.length,'the smack frame lands the hit');
 }finally{h.cleanup();}
});
