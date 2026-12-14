// Tokyo rework, card 8: Tokyo Tower, the cannon finale (docs/TYO_REWORK.md level 9; BEAMLOCK in src/config.ts). MechaKaiban is lowered in on cables past the
// wake line. At each break his health holds until the chest cannon is beaten: the face-off (slowed time, the prompt, escorts paused), then for Atomotitan the
// beam lock (each press of Ranged pushes the clash point, the reactor pulls it back; plates are a head start), for anyone else a heavy hit on the reactor.
// A miss or a lost lock costs loseDamage and he plants again; a win breaks him and deals winDamage. At the last break the lattice comes down.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {BEAMLOCK as BK,MECHAKAIBAN_BOSS as MKB,COMBAT as B} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO],TT=levels.find(b=>b.name==='Tokyo Tower')!;
async function tower(){const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity('tyo',levels.indexOf(TT));h.step(5);h.test().clearUnits();h.test().shield?.(0);return h;}
const cn=(h:any)=>h.state().cannon;
// Land him and stand the kaiju 520 px west of him on open ground, on full health.
async function fight(){const h=await tower();h.test().wakeBoss();h.step(2);h.test().teleport(TT.finale!.x-900);h.step(40);h.test().clearUnits();const s=h.state();h.test().setRivalX(s.x+s.width/2+520);h.step(2);return h;}
// Drive him to break i: health just under the fraction, then frames until the face-off starts.
function toBreak(h:any,i:number){h.step(2);h.test().setRivalHP(TT.finale!.breaks[i]+.004);h.test().hurtRival(9999);for(let n=0;n<120&&cn(h).phase!=='face';n++)h.step();assert.equal(cn(h).phase,'face');}
// Atomotitan fires a quick beam into the window.
function fire(h:any){h.down('KeyL');h.step(6);h.up('KeyL');for(let n=0;n<60&&cn(h).phase==='face';n++)h.step();}

test('data: Shiba Park and Zōjō-ji, then the tower between the wake line and his drop; only Tokyo Tower sets the cannon finale',()=>{
 const f=TT.finale!;assert.ok(f.cannon);assert.deepEqual(f.breaks,[.66,.33]);
 const tw=TT.buildings.find(b=>b.label==='TOKYO TOWER')!,zj=TT.buildings.find(b=>b.label==='ZŌJŌ-JI')!;assert.equal(tw.shape,'lattice');assert.equal(zj.shape,'pagoda');
 assert.ok(zj.x<f.wake&&f.wake<tw.x&&tw.x+tw.w<f.x,'temple, wake line, tower, drop');assert.ok(!TT.buildings.some(b=>b.kind!=='tiny'&&b!==tw&&b.x+b.w>f.wake&&b.x<f.x+300),'an open arena');
 assert.ok(TT.rain);assert.equal(TT.response,2);
 for(const b of LEVELS.flat())if(b!==TT)assert.equal(b.finale?.cannon,undefined);
 assert.ok(BK.promptTime[0]>BK.promptTime[1]&&BK.promptTime[1]>BK.promptTime[2],'the first window is the longest');assert.ok(BK.pull[0]<BK.pull[1]&&BK.pull[1]<BK.pull[2],'the pull rises per break');
});

test('the drop-in: hidden until the wake line, lowered in on cables, lands and fights',async()=>{
 const h=await tower();
 try{assert.equal(cn(h).phase,'wait');h.step(60);assert.equal(cn(h).phase,'wait');
  h.test().teleport(TT.finale!.wake+40);h.step(40);assert.equal(cn(h).phase,'drop');assert.equal(h.state().banner,'MECHAKAIBAN');const y0=h.state().rival.y;
  for(let n=0;n<60*BK.dropTime+20&&cn(h).phase==='drop';n++)h.step();assert.equal(cn(h).phase,'fight');assert.ok(h.state().rival.y>y0+BK.dropHeight*.8,'he came down');
 }finally{h.release();h.cleanup();}
});

test('a break holds his health until the cannon is beaten: the face-off slows time, pauses the escorts and turns Atomotitan to face him',async()=>{
 const h=await fight();
 try{h.test().setRivalHP(.7);h.test().hurtRival(99999);h.step(2);const rv=h.state().rivalState;assert.ok(Math.abs(rv.hp-rv.maxHP*TT.finale!.breaks[0])<1,'a huge blow stops at the break');
  for(let n=0;n<60&&cn(h).phase!=='face';n++)h.step();assert.equal(cn(h).phase,'face');const hpAt=h.state().rival.hp;
  h.test().hurtRival(99999);h.step(2);assert.equal(h.state().rival.hp,hpAt,'held at the break');
  assert.equal(h.state().face,1,'turned to face him');assert.equal(h.state().banner,'BEAM HIM BACK');
  h.test().spawnUnit('soldier',h.state().x-300);h.step(2);const u0=h.state().militaryUnits.at(-1);const t0=cn(h).t;h.step(60);
  assert.ok(Math.abs((t0-cn(h).t)-BK.slow)<.05,`slowed (${(t0-cn(h).t).toFixed(3)} game s in a real second)`);assert.equal(h.state().militaryUnits.at(-1).x,u0.x,'escorts paused');
 }finally{h.release();h.cleanup();}
});

test('the beam lock: presses push the clash point, holding does nothing, the reactor pulls it back',async()=>{
 const h=await fight();
 try{toBreak(h,0);fire(h);assert.equal(cn(h).phase,'lock');const c0=cn(h).clash;assert.ok(c0>=.5);
  h.step(30);const c1=cn(h).clash;assert.ok(c1<c0,'the reactor pulls');
  h.down('KeyL');h.step(30);h.up('KeyL');const c2=cn(h).clash;assert.ok(c2<c1,'a held button does nothing');
  for(let n=0;n<4;n++){h.tap('KeyL');h.step(1);}assert.ok(cn(h).clash>c2+BK.push*3,'presses push');assert.ok(cn(h).presses>=4);
 }finally{h.release();h.cleanup();}
});

test('a won lock breaks him: winDamage on top of the break, a stagger, his payload reloaded',async()=>{
 const h=await fight();
 try{toBreak(h,0);fire(h);
  for(let n=0;n<60*BK.maxTime&&cn(h).phase==='lock';n++){if(n%3===0)h.tap('KeyL');h.step();}
  const c=cn(h);assert.equal(c.phase,'fight');assert.equal(c.i,1);assert.equal(c.stats.won,1);assert.equal(h.state().mkBoss.pay,MKB.payload);
  const s=h.state(),rv=s.rivalState;assert.ok(rv.hp<=rv.maxHP*(TT.finale!.breaks[0]-BK.winDamage)+1,'winDamage on top');assert.ok(rv.stagger>0);
 }finally{h.release();h.cleanup();}
});

test('a lost lock: loseDamage, plates emptied, he vents and plants again after the retry',async()=>{
 const h=await fight();
 try{toBreak(h,0);fire(h);const hp0=h.state().hp;for(let n=0;n<60*BK.maxTime+10&&cn(h).phase==='lock';n++)h.step();
  assert.equal(cn(h).phase,'retry');assert.equal(cn(h).stats.lost,1);const lost=hp0-h.state().hp;assert.ok(Math.abs(lost-BK.loseDamage*B.maxHP)<1.5,`lost ${lost.toFixed(1)}`);
  assert.ok(h.state().mkBoss.vent>0,'he vents');for(let n=0;n<60*BK.retry+20&&cn(h).phase==='retry';n++)h.step();assert.equal(cn(h).phase,'face','he plants again');assert.equal(cn(h).i,0);
 }finally{h.release();h.cleanup();}
});

test('a miss: no beam in the window and the cannon hits for loseDamage; the timer settles a stalemate; plates are a head start',async()=>{
 let h=await fight();
 try{toBreak(h,0);const hp0=h.state().hp;for(let n=0;n<60*BK.promptTime[0]/BK.slow+30&&cn(h).phase==='face';n++)h.step();
  assert.equal(cn(h).phase,'retry');assert.equal(cn(h).stats.missed,1);assert.ok(hp0-h.state().hp>BK.loseDamage*B.maxHP-1.5);
 }finally{h.release();h.cleanup();}
 h=await fight();
 try{toBreak(h,0);fire(h);h.test().cannonSet({clash:.6,lockT:BK.maxTime-.001});h.step(2);assert.equal(cn(h).stats.won,1,'nearer him at the bell: a win');}finally{h.release();h.cleanup();}
 h=await fight();
 try{toBreak(h,0);h.test().setPlates(1);fire(h);const full=cn(h).clash;h.release();h.cleanup();
  h=await fight();toBreak(h,0);h.test().setPlates(0);fire(h);const empty=cn(h).clash;
  // Full plates are also a full head start on the beam's charge, so the charge bonus comes on top.
  assert.ok(full-empty>BK.plateStart-.02&&full-empty<BK.plateStart+BK.chargeBonus+.02,`full plates start ${BK.plateStart} (plus up to ${BK.chargeBonus} for the charge they give) further (${full.toFixed(3)} vs ${empty.toFixed(3)})`);
 }finally{h.release();h.cleanup();}
});

test('the last break brings the lattice down; another kaiju breaks him with a heavy hit on the reactor',async()=>{
 let h=await fight();
 try{h.test().cannonSet({i:1});toBreak(h,1);fire(h);for(let n=0;n<60*BK.maxTime&&cn(h).phase==='lock';n++){if(n%3===0)h.tap('KeyL');h.step();}
  assert.equal(cn(h).i,2,JSON.stringify(cn(h)));assert.ok(cn(h).fallen);for(let n=0;n<240;n++)h.step();const tw=h.state().buildings.find((b:any)=>b.landmark&&b.h>600&&b.x>TT.finale!.wake);
  assert.ok(!tw||tw.hp<=0||tw.topple>0,'the tower is down');assert.equal(h.state().rivalState.hpFloor??0,0);
 }finally{h.release();h.cleanup();}
 h=await fight();
 try{h.test().setKaiju('Kaiban');toBreak(h,0);assert.equal(h.state().banner,'HIT THE REACTOR');
  const s=h.state();h.test().setRivalX(s.x+s.width+10);h.step(1);h.tap('KeyK');for(let n=0;n<90&&cn(h).phase==='face';n++)h.step();
  assert.equal(cn(h).stats.reactor,1,'the reactor hit broke it');assert.equal(cn(h).i,1);
 }finally{h.release();h.cleanup();}
});

test('mash rate decides it: the QA bot\'s 20 presses a second win the hardest lock, 3 a second lose the first',async()=>{
 // Every break's pull is beaten by 20/s and not by 3/s (the arithmetic the bot's rate rests on), then the slow rate played out.
 for(const p of BK.pull){assert.ok(20*BK.push>p*2,'20/s wins');}assert.ok(3*BK.push<BK.pull[0],'3/s loses even the first');
 const h=await fight();
 try{toBreak(h,0);h.test().setPlates(0);fire(h);for(let n=0;n<60*BK.maxTime+10&&cn(h).phase==='lock';n++){if(n%20===0)h.tap('KeyL');h.step();}
  assert.equal(cn(h).stats.lost,1,'3 presses a second lose');
 }finally{h.release();h.cleanup();}
});
