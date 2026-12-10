// HKG rework card 3: the seabed (docs/HKG_REWORK.md "Water"; SEABED / DEPTH in src/config.ts). Sargathoth on the bed of over-his-head water: the
// water takes the hits that land under the surface, depth charges are what reaches him, Holdfast heals there, and the Kelp Line reaches up to
// the hulls at the surface and drags them under. Circular Quay (Sydney's first level) starts the kaiju in the harbour, police launches on it.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {SEABED,DEPTH,SARG,WEAPON_CONFIG as WEAPONS} from '../src/config.ts';
import {bootCampaign} from './helpers/game-harness.ts';
async function at(kaiju:string,x=100,quiet=false){const h=await bootCampaign(.75,{city:'nyc',kaiju});h.test().gotoCity('syd',0);h.step(5);if(quiet)h.test().clearUnits();h.test().teleport(x);h.step(30);return h;}
const face=(h:any,f:number)=>{if(h.state().face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}};
const navy=(h:any)=>h.state().unitList.filter((u:any)=>['boat','gunboat','destroyer'].includes(u.type)&&u.hp>0);

test('config: charges by hull (a police launch a nuisance, a gunboat like its shell); the water thins so he reads',()=>{
 assert.ok(DEPTH.types.boat.damage<DEPTH.types.gunboat.damage&&DEPTH.types.gunboat.damage<=WEAPONS.shell.damage);
 assert.ok(DEPTH.types.boat.every>DEPTH.types.gunboat.every&&DEPTH.types.gunboat.every>DEPTH.types.destroyer.every);
 assert.ok(SEABED.frontAlpha<.82&&SEABED.cover>0&&SEABED.dragDamage>=120,'a drag sinks a gunboat');
});

test('real loop: on the bed the water takes the police launches\' fire; a swimmer at the surface takes it',async()=>{
 let h=await at('Sargathoth');
 try{let s=h.state();assert.equal(s.seabed,true);h.test().shield(0);h.step(60*8);s=h.state();assert.ok(s.deep.absorbed>0,`shots soaked up (${s.deep.absorbed})`);}finally{h.release();h.cleanup();}
 h=await at('Mogurodon');
 try{assert.equal(h.state().swimming,true);h.step(60*8);assert.equal(h.state().deep.absorbed,0,'nothing absorbed at the surface');}finally{h.release();h.cleanup();}
});

test('real loop: a gunboat lobs depth charges over him: the splash lands above, it sinks to his depth and bursts; walking off at the throw dodges one',async()=>{
 const h=await at('Sargathoth',500,true);
 try{let s=h.state();assert.equal(s.seabed,true);h.test().shield(0);h.test().spawnUnit('gunboat',s.x+260);
  let air=false,sank=false;const hp0=s.hp;for(let n=0;n<60*5&&h.state().deep.hits===0;n++){h.step();const c=h.state().deep.charges[0];if(c){if(c.air)air=true;else sank=true;}}
  s=h.state();assert.ok(s.deep.dropped>=1);assert.ok(air&&sank,'it flies, then sinks');assert.ok(s.deep.hits>=1,'and hits him standing still');
  assert.ok(s.hp<=hp0-DEPTH.types.gunboat.damage+3,`a gunboat's charge hurts (${hp0} -> ${s.hp})`);
  // The next one: walk off as soon as it's thrown (the arc is the warning).
  const hits=s.deep.hits;for(let n=0;n<60*5&&!h.state().deep.charges[0];n++)h.step();
  const c=h.state().deep.charges[0];assert.ok(c,'another one is thrown');face(h,c.x>h.state().x?-1:1);h.down(c.x>h.state().x?'KeyA':'KeyD');h.step(60);h.release();h.step(30);
  assert.equal(h.state().deep.hits,hits,'walking out from under it dodges it');
 }finally{h.release();h.cleanup();}
});

test('real loop: Holdfast on the bed heals at the water rate',async()=>{
 const h=await at('Sargathoth',100,true);
 try{let s=h.state();assert.equal(s.seabed,true);const hp0=s.hp;h.down('KeyS');h.step(60*3);s=h.state();h.release();
  assert.ok(s.hp>=hp0+SARG.holdfastRegen*1.5,`healed (${hp0} -> ${s.hp})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: from the bed the Kelp Line reaches up to a hull and a second L drags it under: the quay\'s moored ferry, then a police launch',async()=>{
 const h=await at('Sargathoth',100,true);
 const lineAndDrag=()=>{for(let n=0;n<60&&(h.state().cooldown>0||h.state().line);n++)h.step();h.step(60);h.tap('KeyL');let latched=false;
  for(let n=0;n<60&&!latched;n++){h.step();latched=h.state().line?.phase==='latched';}assert.ok(latched,'latched');assert.equal(h.state().line.target,'hull');h.tap('KeyL');h.step(20);};
 try{let s=h.state();h.test().shield(1e9);const ferries=s.xochi.boats.length;assert.ok(ferries>0,'ferries at the quay');face(h,1);
  lineAndDrag();s=h.state();assert.equal(s.deep.dragged,1);assert.equal(s.rideStats.sunk,1,'the nearest hull, a ferry, sinks');assert.equal(s.xochi.boats.length,ferries-1);
  h.test().spawnUnit('boat',s.x+s.width+260);h.step(2);assert.equal(navy(h).length,1,'a launch on the water');
  lineAndDrag();s=h.state();assert.equal(s.deep.dragged,2);assert.equal(navy(h).length,0,'the launch is dragged under');
 }finally{h.release();h.cleanup();}
});

test('real loop: out of the water the seabed rules are off',async()=>{
 const h=await at('Sargathoth',100,true);
 try{let s=h.state();h.test().shield(1e9);h.test().spawnUnit('boat',s.x+s.width+160);h.step(2);
  // Breach and stand on the shore: no seabed, no hull targets.
  h.test().teleport(s.x+3000);h.step(40);s=h.state();assert.equal(s.seabed,false);assert.equal(s.deep.dragged,0);
 }finally{h.release();h.cleanup();}
});
