import {test} from 'node:test';import assert from 'node:assert/strict';
import {SARG} from '../src/config.ts';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Sargathoth's Bladder Bomb (docs/SARGATHOTH_KIT.md): airborne or clinging, L lobs a gas bladder that pops into a bloom cloud which hurts aircraft and slows their wind-up.
test('Bladder Bomb: the throw strip is registered and the bladder leaves on its impact frame',()=>{
 assert.equal(animDuration('Sargathoth','bladderThrow'),8/18);assert.equal(SPRITES.Sargathoth.anims.bladderThrow.once,true);
 assert.equal(animImpact('Sargathoth','bladderThrow',1),4/18);
});
test('Bladder Bomb: the provisional numbers',()=>{
 assert.deepEqual([SARG.bladderSpeed,SARG.bladderCloud,SARG.bladderCloudSeconds,SARG.bladderDamage,SARG.bladderTick,SARG.bladderSlow],[480,60,2.5,4,.3,.5]);
});
const boot=async(kaiju='Sargathoth')=>{const h=await bootCampaign(.75,{kaiju});h.step(40);return h;};
const jump=(h:any)=>{h.tap('Space');h.step(6);};
test('Bladder Bomb: airborne, L waits for the impact frame then lobs a bladder instead of the shared shot',async()=>{
 const h=await boot();
 try{
  jump(h);assert.equal(h.state().grounded,false);h.tap('KeyL');h.step(1);
  assert.equal(h.state().anim,'bladderThrow');assert.equal(h.state().bladderPending,true);assert.equal(h.state().bladders.length,0,'nothing yet');assert.equal(h.state().shotCount,0);
  h.step(Math.ceil(4/18*60)+2);const s=h.state();assert.equal(s.bladders.length+s.blooms.length>=1,true,'the bladder is out');assert.equal(s.shotCount,0,'and no shared shot');
  assert.ok(s.rangedCooldown>0||s.bladders.length>0);
 }finally{h.release();h.cleanup();}
});
test('Bladder Bomb: the bladder flies at bladderSpeed and pops into a bloom of bladderCloud radius that fades',async()=>{
 const h=await boot();
 try{
  jump(h);h.tap('KeyL');for(let n=0;n<60&&!h.state().bladders.length;n++)h.step(1);
  const b=h.state().bladders[0];assert.ok(b,'in flight');assert.ok(Math.abs(Math.hypot(b.vx,b.vy)-SARG.bladderSpeed)<5,`speed ${Math.hypot(b.vx,b.vy)}`);assert.ok(b.vx>0&&b.vy<0,'lobbed forward and up');
  for(let n=0;n<240&&!h.state().blooms.length;n++)h.step(1);
  const c=h.state().blooms[0];assert.ok(c,'it pops');assert.ok(Math.abs(c.r/Math.sqrt(1)-SARG.bladderCloud)<SARG.bladderCloud*.6,`radius ${c.r}`);
  h.step(Math.ceil(SARG.bladderCloudSeconds*60)+10);assert.equal(h.state().blooms.length,0,'the bloom thins out');
 }finally{h.release();h.cleanup();}
});
test('Bladder Bomb: a bloom on a helicopter ticks bladderDamage off it every bladderTick (aircraft are hit)',async()=>{
 const h=await boot();
 try{
  h.test().shield(60);const x0=h.state().x,i=h.test().fieldUnit('helicopter',x0+300,150);h.step(2);
  const u=h.state().military[i];assert.equal(u.type,'helicopter');const hp0=u.hp;
  h.test().placeBloom(u.x+u.w/2,u.y+u.h/2);h.step(2);assert.equal(h.state().gassed>=1,true,'it breathes the gas');
  h.step(Math.ceil(SARG.bladderTick*60)*3+4);const hp1=h.state().militaryUnits[i]?.hp??0;
  assert.ok(hp1<=hp0-SARG.bladderDamage*2||hp1===0,`ticked: ${hp0} -> ${hp1}`);
  h.step(Math.ceil(SARG.bladderCloudSeconds*60)+30);const hp2=h.state().militaryUnits[i]?.hp??0;assert.ok(hp2>=hp1-SARG.bladderDamage*3,'the damage stops once the cloud is gone');
 }finally{h.release();h.cleanup();}
});
test('Bladder Bomb: a bladder pops on the first unit it meets, aircraft included',async()=>{
 const h=await boot();
 try{
  h.test().shield(60);jump(h);const x0=h.state().x;h.tap('KeyL');
  for(let n=0;n<40&&!h.state().bladders.length;n++)h.step(1);
  const b=h.state().bladders[0];assert.ok(b);const heli=h.test().fieldUnit('helicopter',b.x+b.vx*.05,150);
  // hold the helicopter on the bladder's line: it hovers at cruise height, so slide it onto the bladder each frame
  for(let n=0;n<40&&!h.state().blooms.length;n++){h.step(1);const bb=h.state().bladders[0];if(bb)h.test().moveUnit(heli,bb.x+bb.vx*.017,bb.y+bb.vy*.017);}
  assert.equal(h.state().blooms.length,1);void x0;
 }finally{h.release();h.cleanup();}
});
test('Bladder Bomb: gas slows a unit\'s wind-up by bladderSlow',async()=>{
 const h=await boot();
 try{
  h.test().shield(60);const x0=h.state().x;
  const wind=async(gassed:boolean)=>{const hh=await boot();try{hh.test().shield(60);const xx=hh.state().x;const i=hh.test().fieldUnit('tank',xx+300);hh.step(1);
   if(gassed){hh.test().placeBloom(xx+300+10,hh.state().y+hh.state().height-20);}
   let w0=0,w1=0;for(let n=0;n<600;n++){hh.step(1);const u=hh.state().militaryUnits[i];if(u.windup>0){w0=u.windup;hh.step(10);w1=hh.state().militaryUnits[i].windup;break;}}
   return w0>0?(w0-w1)/(10/60):0;}finally{hh.release();hh.cleanup();}};
  const plain=await wind(false),gas=await wind(true);
  assert.ok(plain>0,'plain wind-up drains');assert.ok(gas>0&&gas<plain*.8,`gassed ${gas} vs plain ${plain}`);void x0;
 }finally{h.release();h.cleanup();}
});
test('Bladder Bomb: on the ground he still lashes the Kelp Line; other kaiju keep their shot',async()=>{
 const h=await boot();try{h.tap('KeyL');h.step(2);assert.equal(h.state().bladderPending,false);assert.equal(h.state().bladders.length,0);}finally{h.release();h.cleanup();}
 const m=await boot('Mogurodon');try{jump(m);m.tap('KeyL');m.step(2);assert.equal(m.state().bladderPending,false);}finally{m.release();m.cleanup();}
});
test('Bladder Bomb: clinging to a wall he throws the bladder too',async()=>{
 const h=await boot();
 try{
  h.test().shield(60);h.down('KeyD');h.step(400);h.up('KeyD');h.down('KeyD');h.down('KeyW');for(let n=0;n<200&&!h.state().clinging;n++)h.step(1);
  assert.equal(h.state().clinging,true);h.up('KeyW');h.up('KeyD');h.tap('KeyL');h.step(1);assert.equal(h.state().bladderPending,true);
 }finally{h.release();h.cleanup();}
});
test('Bladder Bomb at Stage 2: the S2 form draws its own claw lob with exactly the Stage 1 timing and impact frame',()=>{
 const s2=SPRITES.Sargathoth.stages![2],a=s2.anims.bladderThrow;
 assert.match(a?.src??'',/sargathoth-s2-bladder-throw/,'comes from the Stage 2 form');
 assert.equal(animDuration('Sargathoth','bladderThrow',2),animDuration('Sargathoth','bladderThrow',1));
 assert.equal(animImpact('Sargathoth','bladderThrow',2),animImpact('Sargathoth','bladderThrow',1));assert.equal(animImpact('Sargathoth','bladderThrow',2),4/18);
 assert.equal(a.once,true);assert.equal(a.frames,8);
 // mouth (the bladder's centre on the impact frame) is in its own 256x192 frame, up and ahead of the claw, not copied from Stage 1
 const m=a.mouth as number[];assert.ok(m&&m[0]>150&&m[0]<256&&m[1]>0&&m[1]<120,`mouth ${m}`);assert.notDeepEqual(m,SPRITES.Sargathoth.anims.bladderThrow.mouth);
});
test('Bladder Bomb at Stage 2: airborne, L plays the S2 throw and lobs the bladder on its impact frame',async()=>{
 const h=await boot();
 try{
  h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);
  jump(h);assert.equal(h.state().grounded,false);h.tap('KeyL');h.step(1);
  assert.equal(h.state().anim,'bladderThrow');assert.equal(h.state().bladderPending,true);assert.equal(h.state().bladders.length,0);
  h.step(Math.ceil(4/18*60)+2);const s=h.state();assert.ok(s.bladders.length+s.blooms.length>=1,'the bladder is out');assert.equal(s.shotCount,0);
 }finally{h.release();h.cleanup();}
});
