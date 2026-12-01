import {test} from 'node:test';import assert from 'node:assert/strict';
import {SARG} from '../src/config.ts';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Sargathoth's climb (docs/SARGATHOTH_KIT.md): grab / loop / punch / mantle strips, registered and timed.
test('Climb: the strips are registered with the shared climb timing',()=>{
 assert.equal(animDuration('Sargathoth','climbGrab'),5/20);assert.equal(animDuration('Sargathoth','climbPunch'),8/24);assert.equal(animDuration('Sargathoth','climbMantle'),9/20);
});
test('Climb in the real loop: W grabs the first wall and he climbs onto its roof',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.down('KeyD');h.step(400);h.up('KeyD');
  const b=h.state().buildings.find((x:any)=>x.x>h.state().x);assert.ok(b,'a building ahead');const roof=b.y;
  h.down('KeyD');h.down('KeyW');for(let n=0;n<900&&h.state().y+h.state().height>roof+1;n++)h.step();h.up('KeyW');h.up('KeyD');h.step(30);
  assert.ok(Math.abs(h.state().y+h.state().height-roof)<2||h.state().y+h.state().height<roof,'on or above the roof');
 }finally{h.cleanup();}
});
const climbRate=async(kaiju:string)=>{
 const h=await bootCampaign(.75,{kaiju});
 try{
  h.step(40);h.down('KeyD');h.step(400);h.up('KeyD');
  const b=h.state().buildings.find((x:any)=>x.x>h.state().x);h.down('KeyD');h.down('KeyW');h.step(20);
  const y0=h.state().y;h.step(20);const dy=y0-h.state().y;h.release();assert.ok(b&&dy>0,'climbing');return dy;
 }finally{h.cleanup();}
};
test('Climb: he crawls up at SARG.climbSpeed of another kaiju\'s climb speed',async()=>{
 const s=await climbRate('Sargathoth'),m=await climbRate('Mogurodon');
 assert.ok(Math.abs(s/m-SARG.climbSpeed)<.03,`climb ${s} vs ${m}`);
});
test('Climb at Stage 2: the S2 form draws its own climb strips with exactly the Stage 1 timing',()=>{
 const s2=SPRITES.Sargathoth.stages![2];
 for(const a of ['climbGrab','climb','climbPunch','climbMantle']){
  assert.match(s2.anims[a]?.src??'',/sargathoth-s2-climb/,`${a} comes from the Stage 2 form`);
  assert.equal(animDuration('Sargathoth',a,2),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,2),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s2.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
 assert.equal(animImpact('Sargathoth','climbPunch',2),4/24);
});
test('Climb at Stage 2 in the real loop: he grabs, climbs, punches and mantles without leaving the wall line',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Sargathoth'});
 try{
  h.step(40);h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);
  h.down('KeyD');h.step(400);h.up('KeyD');
  const b=h.state().buildings.find((x:any)=>x.x>h.state().x);assert.ok(b,'a building ahead');const roof=b.y,wall=b.x;
  h.down('KeyD');h.down('KeyW');const seen=new Set<string>();let edge:number[]=[];
  for(let n=0;n<120&&!h.state().clinging;n++)h.step();
  assert.ok(h.state().clinging,'clinging');
  for(let n=0;n<20;n++){h.step();seen.add(h.state().anim);edge.push(h.state().x+h.state().width);}
  h.tap('KeyJ');for(let n=0;n<4;n++){h.step();seen.add(h.state().anim);if(h.state().clinging)edge.push(h.state().x+h.state().width);}
  for(let n=0;n<900&&h.state().y+h.state().height>roof+1;n++){h.step();seen.add(h.state().anim);if(h.state().clinging)edge.push(h.state().x+h.state().width);}
  h.up('KeyW');h.up('KeyD');for(let n=0;n<30;n++){h.step();seen.add(h.state().anim);}
  for(const a of ['climbGrab','climb','climbPunch','climbMantle'])assert.ok(seen.has(a),`played ${a} (saw ${[...seen]})`);
  assert.ok(edge.every(e=>Math.abs(e-wall)<1.5),`body edge stays on the wall line ${wall}: ${Math.min(...edge)}..${Math.max(...edge)}`);
  assert.ok(Math.abs(h.state().y+h.state().height-roof)<2||h.state().y+h.state().height<roof,'on or above the roof');
  assert.equal(h.state().stage,2);
 }finally{h.cleanup();}
});
