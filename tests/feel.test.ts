import {test} from 'node:test';import assert from 'node:assert/strict';
import {bootGame,bootCampaign} from './helpers/game-harness.ts';
import {crushDamage} from '../src/rules.ts';
import {DRILL_BLOCK} from '../src/levels.ts';

test('crush damage falls off along the path and across chain generations',async()=>{
 // Heights are city-scaled ('h' tower 330, landmark 500 authored); crush damage is the same as before the scale-up.
 const {CONFIG}=await import('../src/config.ts');const tower=Math.round(330*CONFIG.cityScale),mark=Math.round(500*CONFIG.cityScale);
 assert.equal(Math.round(crushDamage(tower,0,0)),165);assert.ok(crushDamage(tower,0,0)<190,'an ordinary tower cannot one-shot even a small building');
 assert.ok(crushDamage(tower,1,0)<crushDamage(tower,0,0)*.4);assert.ok(crushDamage(tower,0,1)<crushDamage(tower,0,0)*.4);
 assert.ok(crushDamage(mark,0,0)>190&&crushDamage(mark,1,0)<190,'a landmark flattens only a small building it lands on');
});

// Chunked (card 9h): a building no longer squashes or topples when its HP runs out. Blows break cells (with debris and hitstop); a short
// building is broken down where it stands; a tall one goes over only when it loses support on one side (here pushed over whole, as
// kaijuTest.topple does), and its landing crushes the buildings it comes down on.
test('real loop: hits break cells with chunks and hitstop; a short building comes down where it stands; a tall one pushed over falls away and crushes its neighbour',async()=>{
 const h=await bootGame(.75);
 try{
  h.click('#drills');h.click('#start');
  const heavy=()=>{h.down('KeyK');h.step(20);h.up('KeyK');};
  h.down('KeyD');h.step(150);h.up('KeyD');
  const hp0=h.state().buildings[0].hp;heavy();
  let s=h.state();assert.ok(s.hitstop>0,'a connecting heavy starts hitstop');assert.ok(s.buildings[0].hp<hp0,'it took damage');assert.ok(s.chunks>0,'debris chunks');
  h.step(1);assert.ok(h.state().hitstop<s.hitstop,'hitstop counts down');
  for(let n=0;n<30&&h.state().buildings[0].hp>0;n++){h.step(40);heavy();}
  h.step(80);s=h.state();assert.equal(s.buildings[0].hp,0);assert.ok(!s.chunk.tips.some((t:any)=>t.i===0),'the 150px building never tips: it comes down where it stands');
  // The second building is 588px tall: pushed over east, it falls away from the kaiju onto the next one.
  assert.ok(DRILL_BLOCK.buildings[1].h>=200);const neighbourHP=s.buildings[2].hp;
  h.test().topple(1,1);let turning=false;
  for(let n=0;n<240&&!(turning&&!h.state().chunk.chunks.length);n++){h.step();if(h.state().chunk.chunks.some((c:any)=>c.parent===1&&c.tip))turning=true;}
  s=h.state();assert.ok(turning,'went through a turning phase');assert.deepEqual(s.chunk.tips.filter((t:any)=>t.i===1).map((t:any)=>t.dir),[1],'falls east, away from the attacker');
  assert.ok(s.buildings[2].hp<neighbourHP,'landing crushed the neighbour');
 }finally{h.release();h.cleanup();}
});

test('a street dive freezes the game once: its shockwaves, rocks and punted cars do not re-arm hitstop',async()=>{
 const {emptyPermanent,KAIJU,PERMANENT_KEY}=await import('../src/campaign.ts');const {FEEL}=await import('../src/config.ts');
 const p=emptyPermanent();p.unlocked=[...KAIJU];const h=await bootCampaign(.75,{kaiju:'Kaiban',permanent:p});
 try{
  h.step(30);
  h.down('KeyD');h.step(55);h.up('KeyD');h.step(20);h.tap('Space');h.step(16);h.tap('KeyS');
  for(let n=0;n<90&&h.state().diving;n++)h.step();
  assert.ok(h.state().hitstop>0,'the landing itself still freezes');assert.ok(h.state().entityCounts.rocks>0,'Meteor Drop threw its rocks');
  // Count separate freezes over the next 0.9s: before the echo rule this dive froze the game eight times.
  let arms=0,prev=0,hurt=0;const hp=h.state().buildingHP.reduce((a:number,b:number)=>a+b,0);
  for(let f=0;f<Math.round(FEEL.hitstopEcho*60);f++){const hs=h.state().hitstop;if(hs>0&&(prev===0||hs>prev))arms++;prev=hs;h.step();}
  hurt=hp-h.state().buildingHP.reduce((a:number,b:number)=>a+b,0);
  assert.equal(arms,1,'one freeze for the whole landing');assert.ok(hurt>0,'the follow-up hits still did their damage');
 }finally{h.release();h.cleanup();}
});
