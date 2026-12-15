import {test} from 'node:test';import assert from 'node:assert/strict';
import {bootCampaign} from './helpers/game-harness.ts';import {emptyPermanent,KAIJU} from '../src/campaign.ts';import {COMBAT as B} from '../src/config.ts';

async function atomoCity(){
 const p=emptyPermanent();p.unlocked=[...KAIJU];const h=await bootCampaign(.75,{kaiju:'Atomotitan',permanent:p});
 assert.equal(h.state().activeKaiju,'Atomotitan');
 return h;
}
const until=(h:any,f:()=>boolean,max=300)=>{for(let n=0;n<max&&!f();n++)h.step();return f();};
// Simulated firing time: hitstop (a car punted into a troop, a collapse) freezes the game, so only count frames that ran.
const fireFrames=(h:any)=>{let f=0;for(let n=0;h.state().jet==='on'&&n<600;n++){if(h.state().hitstop===0)f++;h.step();}return f;};

test('Atomotitan Fission Beam: a tap charges nothing, fires the shortest beam, winds down; no projectile',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  h.tap('KeyL');h.step();
  assert.equal(h.state().entityCounts.playerShots,0,'no shared shot on the ground');
  assert.ok(until(h,()=>h.state().jet==='start',10),'released at once: straight into the firing wind-up');
  assert.ok(h.state().beamCharge<.05,`a tap holds almost no charge (${h.state().beamCharge})`);
  assert.ok(until(h,()=>h.state().jet==='on',60),'the wind-up opens into the beam');
  const s=fireFrames(h)/60;assert.ok(Math.abs(s-h.state().beamBurst)<.08&&h.state().beamBurst<B.beamFire[0]+.05,`a tap fires about ${B.beamFire[0]}s (${s.toFixed(2)}s)`);
  assert.equal(h.state().jet,'end');assert.ok(until(h,()=>h.state().jet===null,60),'wind-down ends it');
 }finally{h.release();h.cleanup();}
});

test('Atomotitan Fission Beam: holding fills the charge over beamChargeTime; a full charge fires for the longest time',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  h.down('KeyL');h.step(Math.round(B.beamChargeTime*60/2));
  const half=h.state().beamCharge;assert.equal(h.state().jet,'charge','still charging while held');
  assert.ok(Math.abs(half-.5)<.06,`half the charge time, half the charge (${half.toFixed(2)})`);
  h.step(Math.round(B.beamChargeTime*60));assert.equal(h.state().beamCharge,1,'the charge caps at full');
  h.up('KeyL');assert.ok(until(h,()=>h.state().jet==='on',60));
  const s=fireFrames(h)/60;assert.ok(Math.abs(s-B.beamFire[1])<.1,`full charge fires about ${B.beamFire[1]}s (${s.toFixed(2)}s)`);
 }finally{h.release();h.cleanup();}
});

test('Atomotitan Fission Beam: hits the building ahead and stops at its wall; W/S swing it and it stays put',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  const s0=h.state(),cx=s0.x+s0.width/2;
  const ahead=s0.buildings.filter((b:any)=>b.hp>0&&b.x>cx).sort((a:any,b:any)=>a.x-b.x)[0];
  assert.ok(ahead,'a building east of the spawn');
  h.down('KeyD');until(h,()=>h.state().x+h.state().width>ahead.x-80,600);h.up('KeyD');h.step(5);
  const i=h.state().buildings.findIndex((b:any)=>b.x===ahead.x),hp0=h.state().buildingHP[i];
  h.down('KeyL');h.step(Math.round(B.beamChargeTime*60)+2);h.up('KeyL');until(h,()=>h.state().jet==='on',60);h.step(20);
  const hp1=h.state().buildingHP[i];
  assert.ok(hp1<hp0,`the beam damages the building (${hp0} → ${hp1})`);
  assert.ok(h.state().jetLen>0&&h.state().jetLen<B.beamRange-1,`the beam stops at the wall (${Math.round(h.state().jetLen)})`);
  h.down('KeyW');h.step(20);const up=h.state().jetAngle;h.up('KeyW');
  assert.ok(up>10&&up<=B.beamUp,`W swings it up (${up.toFixed(1)}°)`);
  h.step(10);assert.equal(h.state().jetAngle,up,'let go of W: the beam stays where it was left');
  h.down('KeyS');h.step(60);assert.ok(Math.abs(h.state().jetAngle+B.beamDown)<.5,`S swings it down to -${B.beamDown}° (${h.state().jetAngle})`);h.up('KeyS');
 }finally{h.release();h.cleanup();}
});

test('Atomotitan Fission Beam: in open air it runs off the screen instead of stopping in mid-air',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  h.state().buildings.forEach((_:any,i:number)=>h.test().hitBuilding(i,1e6));h.step(240);
  assert.ok(h.state().buildingHP.every((v:number)=>v<=0),'the block is flattened: nothing for the beam to stop on');
  h.down('KeyL');h.step(Math.round(B.beamChargeTime*60)+2);h.up('KeyL');until(h,()=>h.state().jet==='on',60);
  h.down('KeyW');h.step(30);h.up('KeyW');
  const s=h.state(),edge=Math.hypot(960/s.zoom,540/s.zoom);
  assert.ok(s.jetLen>=edge,`the beam reaches past the screen (${Math.round(s.jetLen)} ≥ ${Math.round(edge)})`);
 }finally{h.release();h.cleanup();}
});

test('Atomotitan Stomp: crouch + light lifts the foot first and lands the hit on the stomp strip\'s impact frame',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  h.down('KeyS');h.step(20);assert.equal(h.state().crouched,true);
  h.tap('KeyJ');
  const t0=h.state().stompT;assert.ok(t0>.4&&t0<.6,`the hit waits for the foot to come down (${t0})`);
  assert.ok(until(h,()=>h.state().stompT===null,60),'and lands');
  h.up('KeyS');
 }finally{h.release();h.cleanup();}
});

test('Atomotitan plate charge: landed melee banks charge, capped at 1; a head start on the next Fission Beam, spent at release',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  // Sixty swings at one wall take long enough for the troops to wear him down; this is about the plates, not surviving them.
  h.test().shield(1e9);
  assert.equal(h.state().plateCharge,0,'plates start dark');
  h.tap('KeyJ');h.step(40);assert.equal(h.state().plateCharge,0,'a swing at nothing charges nothing');
  const s0=h.state(),cx=s0.x+s0.width/2;
  const ahead=s0.buildings.filter((b:any)=>b.hp>0&&b.x>cx).sort((a:any,b:any)=>a.x-b.x)[0];
  h.down('KeyD');until(h,()=>h.state().x+h.state().width>=ahead.x-2,600);h.up('KeyD');h.step(5);
  h.tap('KeyJ');assert.ok(until(h,()=>h.state().plateCharge>0,30),'a punch that lands on the wall lights the plates');
  assert.ok(Math.abs(h.state().plateCharge-B.plateHit)<1e-9||h.state().plateCharge>=B.plateHit,`one hit is plateHit or more (${h.state().plateCharge})`);
  for(let n=0;n<60;n++){h.tap('KeyJ');h.step(24);}
  assert.ok(h.state().plateCharge<=1,'capped at full');
  const p=h.state().plateCharge;assert.ok(p>.3,`plenty of landed hits fill it well up (${p.toFixed(2)})`);
  h.down('KeyL');h.step(2);assert.equal(h.state().jet,'charge');
  assert.ok(h.state().beamCharge>=p*B.plateHeadStart-1e-9,`the bank is a head start on the beam's charge (${h.state().beamCharge.toFixed(2)} from ${p.toFixed(2)})`);
  assert.equal(h.state().plateCharge,p,'held, not yet spent');
  h.up('KeyL');assert.ok(until(h,()=>h.state().jet==='start',10));
  assert.equal(h.state().beamPlate,p,'the beam takes the bank as it stood at release');
  assert.equal(h.state().plateCharge,0,'and spends all of it');
 }finally{h.release();h.cleanup();}
});

test('Atomotitan Atom Rave: charges (plates fill), then plates, jaws and tail all fire raking beams both ways, up and down; final flare; planted; no meter refill',async()=>{
 const h=await atomoCity();
 try{h.step(30);
  for(let n=0;n<800&&h.state().ultimate<B.ultimateMax;n++){h.down('KeyD');h.step(6);h.up('KeyD');h.tap('KeyJ');h.step(20);}
  assert.equal(h.state().ultimate,B.ultimateMax,'meter filled');
  for(let n=0;n<300&&!(h.state().canAct&&h.state().jet===null);n++)h.step();
  const x0=h.state().x,y0=h.state().y,hp0=h.state().buildingHP.reduce((a:number,b:number)=>a+b,0);
  h.tap('KeyU');assert.ok(h.state().ultimateTime>0&&h.state().raveActive,'Atom Rave active');
  h.step(Math.round(B.raveCharge*60*.6));
  const s0=h.state();assert.equal(s0.raveFired,false,'still charging');assert.equal(s0.raveBeams.length,0);
  assert.ok(s0.raveGlow>.4&&s0.raveGlow<.8,`the plates fill as it charges (${s0.raveGlow})`);
  assert.ok(until(h,()=>h.state().raveFired&&h.state().raveBeams.length>0,60),'the beams erupt');
  assert.equal(h.state().raveBeams.length,7,'five plates, the jaws and the tail');assert.equal(h.state().raveGlow,1);
  let up=false,down=false,fwd=false,back=false,flared=false;
  for(let n=0;n<240&&h.state().ultimateTime>0;n++){h.step();const s=h.state();
   // The footing can shift a few px under him (a chunked stump or rubble he stands on is cut and settles), but he never moves along.
   assert.ok(Math.abs(s.x-x0)<1&&Math.abs(s.y-y0)<6,'planted for the whole Ultimate');
   for(const b of s.raveBeams){if(b.dy<-.7)up=true;if(b.dy>.3)down=true;if(b.dx*s.face>.7)fwd=true;if(b.dx*s.face<-.7)back=true;}
   if(s.raveFlash){flared=true;assert.equal(s.raveBeams.length,0,'the beams cut out in the flare');}}
  assert.ok(up&&down&&fwd&&back,`beams rake up ${up}, down ${down}, ahead ${fwd}, behind ${back}`);
  assert.ok(flared,'final flare');
  assert.equal(h.state().ultimate,0,'its own damage never refills the meter');
  assert.ok(h.state().buildingHP.reduce((a:number,b:number)=>a+b,0)<hp0,'buildings took damage');
  assert.equal(h.state().raveActive,false,'over with the Ultimate');
 }finally{h.release();h.cleanup();}
});
