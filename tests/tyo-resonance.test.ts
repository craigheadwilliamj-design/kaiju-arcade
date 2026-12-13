// Tokyo rework, card 3: resonance (docs/TYO_REWORK.md level 5; RESONANCE in src/config.ts). On a level with `resonance` (Shinjuku) each quake-proof
// tower keeps a meter: a blow it only sways from adds to it, a blow while it's still swaying adds more (in rhythm), a beam tick a little; out of sway
// it bleeds away. Full, the dampers fail and the next blow brings the tower down. Everywhere else (tyo-classic too) the towers are as they were.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {RESONANCE,TWISTS} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO];
async function level(name:string,city='tyo'){const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity(city,LEVELS[cityIndexOf(city)].findIndex(b=>b.name===name));h.step(5);h.test().clearUnits();return h;}
// strikeBuilding lands a blow (hitBuilding lands a quiet tick, like a beam's). The first standing quake-proof tower, by building index.
const tower=(h:any)=>h.state().buildings.findIndex((b:any)=>b.quake&&b.hp>0&&!b.landmark);
const B=(h:any,i:number)=>h.state().buildings[i];

test('data: only Shinjuku opts in; the meter fills faster in rhythm than out of it',()=>{
 assert.deepEqual(levels.filter(b=>b.resonance).map(b=>b.name),['Shinjuku']);
 LEVELS.forEach((c,ci)=>{if(ci!==TYO)for(const b of c)assert.equal(b.resonance,undefined);});
 assert.ok(RESONANCE.rhythm>RESONANCE.hit&&RESONANCE.tick<RESONANCE.hit&&RESONANCE.decay>0);
});

test('blows in rhythm fill the meter until the dampers fail, then the next blow brings the tower down',async()=>{
 const h=await level('Shinjuku');
 try{const i=tower(h);assert.ok(i>=0,'a quake-proof tower');const hp0=B(h,i).hp;let n=0;
  // A small blow (under quakeBreak), again while it still sways.
  while(!B(h,i).damped&&n<20){h.test().strikeBuilding(i,10);h.step(6);n++;}
  assert.ok(B(h,i).damped,'the dampers failed');assert.ok(n<=Math.ceil(1/RESONANCE.rhythm)+1,`${n} blows in rhythm`);assert.ok(B(h,i).hp>0&&B(h,i).hp>hp0*.5,'still standing, little hurt');
  h.test().strikeBuilding(i,10);h.step(2);assert.equal(B(h,i).hp,0,'one more small blow fells it');assert.equal(h.state().resonance.felled,1);
 }finally{h.release();h.cleanup();}
});

test('blows out of rhythm fill it slower, and the meter bleeds away between them',async()=>{
 const h=await level('Shinjuku');
 try{const i=tower(h);h.test().strikeBuilding(i,10);h.step(2);const r1=B(h,i).res;assert.ok(Math.abs(r1-RESONANCE.hit)<1e-6,`a fresh blow adds ${RESONANCE.hit}`);
  h.step(Math.ceil(60*(TWISTS.swaySeconds+1)));const r2=B(h,i).res;assert.ok(r2<r1,`it bleeds (${r1} -> ${r2})`);
  h.test().strikeBuilding(i,10);h.step(2);assert.ok(B(h,i).res-r2<RESONANCE.rhythm-1e-6,'out of sway, a blow adds only the fresh amount');
 }finally{h.release();h.cleanup();}
});

test('a sustained Fission Beam fills it too, and finishes the tower once the dampers go',async()=>{
 const h=await level('Shinjuku');
 try{const i=tower(h),t=B(h,i),s=h.state();h.test().teleport(t.x-s.width-140);h.step(3);if(h.state().face<0){h.tap('KeyD');h.step(3);}
  h.test().shield(99);let n=0;while(B(h,i).hp>0&&n<12){h.down('KeyL');h.step(90);h.up('KeyL');h.step(140);n++;h.test().clearUnits();}
  assert.ok(h.state().resonance.failed>=1,'the beam ran the meter up');assert.equal(B(h,i).hp,0,`the tower is down after ${n} beams`);
 }finally{h.release();h.cleanup();}
});

test('without the field nothing changes: a tyo-classic tower keeps no meter',async()=>{
 const h=await level('Shinjuku District','tyo-classic');
 try{const i=tower(h);assert.ok(i>=0);for(let n=0;n<12;n++){h.test().strikeBuilding(i,10);h.step(6);}assert.equal(B(h,i).res,0);assert.equal(B(h,i).damped,false);
 }finally{h.release();h.cleanup();}
});
