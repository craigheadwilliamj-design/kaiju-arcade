// HKG rework card 2: swimming, game-wide (docs/HKG_REWORK.md "Water"; SWIM in src/config.ts). Over-your-head water on a banded block is a swim, not a
// drowning; Sargathoth walks the bed instead; boats carry by hull and a rider's own landing never sinks its boat. The in-game harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {SWIM,WATER,XOCHI,PAR2,CONFIG} from '../src/config.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const sc=(v:number)=>Math.round(v*CONFIG.cityScale);
// Circular Quay's west end: the harbour, over a Stage 1 head (the level spawns its kaiju in it).
const DEEP=100;
async function at(kaiju:string,x=DEEP){const h=await bootCampaign(.75,{city:'nyc',kaiju});h.test().gotoCity('syd',0);h.step(5);h.test().shield(1e9);h.test().teleport(x);h.step(40);return h;}
const keyed=(h:any,f:number)=>{const s=h.state();if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}};

test('config: the float line is where wading ends, so walking in is continuous; swimmers are slower than waders; Sargathoth is the seabed kaiju',()=>{
 assert.equal(SWIM.sink,WATER.deep);assert.ok(SWIM.speed<WATER.wadeSlow);for(const v of Object.values(SWIM.speeds))assert.ok(v>0&&v<1);
 assert.deepEqual(SWIM.seabed,['Sargathoth']);assert.ok(XOCHI.ride.drift>46,'rides are faster than they were');
});

test('real loop: over its head a kaiju floats and swims across, never drowning and never running',async()=>{
 const h=await at('Mogurodon');try{let s=h.state();assert.equal(s.band,'deep');assert.equal(s.swimming,true,'floating');assert.equal(s.drowning,null);
  const x0=s.x,y0=s.y;h.down('KeyD');h.down('ShiftLeft');let drowned=false,ran=false;for(let n=0;n<90;n++){h.step();s=h.state();if(s.drowning)drowned=true;if(s.running)ran=true;}h.release();
  assert.equal(drowned,false);assert.equal(ran,false,'no running in the water');assert.ok(s.x>x0+20,`it swims (${Math.round(x0)} -> ${Math.round(s.x)})`);
  assert.ok(Math.abs(s.y-y0)<1||!s.swimming,'it rides the float line');
 }finally{h.release();h.cleanup();}
});

test('real loop: a swimmer can\'t Heavy, grab or crouch; light still works',async()=>{
 const h=await at('Mogurodon');try{assert.equal(h.state().swimming,true);
  h.down('KeyK');h.step(10);assert.equal(h.state().charging,false,'no Heavy');h.up('KeyK');h.step(5);
  h.down('KeyS');h.step(5);assert.equal(h.state().crouched,false,'no crouch (so no Pound)');h.up('KeyS');
  h.tap('KeyH');h.step(5);assert.equal(h.state().held,null,'no grab');
  h.step(30);const c=h.state().combo;h.tap('KeyJ');h.step(2);assert.ok(h.state().combo>=1||h.state().combo!==c,'a light swing');
 }finally{h.release();h.cleanup();}
});

test('real loop: Space is a breach that lifts the whole body clear of the surface',async()=>{
 const h=await at('Mogurodon');try{let s=h.state();assert.equal(s.swimming,true);const feet0=s.y+s.height,hgt=s.height;h.tap('Space');let top=feet0;
  for(let n=0;n<60;n++){h.step();s=h.state();top=Math.min(top,s.y+s.height);}
  assert.ok(feet0-top>SWIM.sink*hgt,`the feet clear the water (rose ${Math.round(feet0-top)} of ${Math.round(SWIM.sink*hgt)})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: Sargathoth sinks and walks the bed: never floats, never drowns, and the camera follows him under',async()=>{
 const h=await at('Sargathoth');try{let s=h.state();assert.equal(s.seabed,true,'on the bed');assert.equal(s.swimming,false);
  const feet=s.y+s.height,bed=s.ground(s.x+s.width/2);assert.ok(Math.abs(feet-bed)<2,'standing on the bed');
  let drowned=false,under=false;for(let n=0;n<120;n++){h.step();s=h.state();if(s.drowning)drowned=true;if(s.cameraY<0)under=true;}
  assert.equal(drowned,false);assert.ok(under,'the camera goes below the street');
  // He can still do what he does on the street: a Heavy charges on the bed.
  h.down('KeyK');h.step(6);assert.equal(h.state().charging,true,'a Heavy on the seabed');h.up('KeyK');
 }finally{h.release();h.cleanup();}
});

test('real loop: rising acid still drowns (the Azteca\'s flood is not water): the swim rules stay off there',async()=>{
 // Covered end to end by tests/mex-azteca.test.ts ("over-your-head acid is the water code's drowning"); here, just the rule: no swimming on a flood level.
 const h=await bootCampaign(.75,{city:'mex',kaiju:'Tlézcatl'});try{h.test().goto(8);h.step(10);const s=h.state();assert.equal(s.swimming,false);}finally{h.cleanup();}
});

test('real loop: a bateau-mouche rider\'s own slam doesn\'t sink it; a boat dropped from under a rider leaves it swimming',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});try{h.test().goto(5);h.step(30);h.test().shield(1e9);
  h.test().teleport(sc(PAR2.louvre.seine.x1)+260);h.step(20);h.down('KeyA');for(let n=0;n<60*10&&!h.state().riding;n++)h.step();h.up('KeyA');
  let s=h.state();assert.ok(s.riding,'aboard');const id=s.riding;
  h.tap('Space');h.step(14);h.tap('KeyS');for(let n=0;n<60;n++)h.step();s=h.state();
  assert.equal(s.rideStats.sunk,0,'the rider\'s own dive landing never sinks its boat');assert.ok(s.bateaux.some((b:any)=>b.id===id));
  h.test().sinkBoatId(id);for(let n=0;n<60;n++)h.step();s=h.state();assert.equal(s.riding,null);
  assert.equal(s.drowning,null,'not a drowning');assert.ok(s.swimming||!s.inWater,'swimming (or already out)');
 }finally{h.release();h.cleanup();}
});
