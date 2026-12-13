// Tokyo rework, card 9: the secret, the Sumida River Fireworks (docs/TYO_REWORK.md; FIREWORKS in src/config.ts). Barges moored in the river launch
// shells on a schedule that burst overhead and hit aircraft; a barge's launcher rack, grabbed, fires where he's facing; a broken barge sends its whole
// load up at once. Food stalls under the lanterns on both banks. None of it anywhere else.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {FIREWORKS as FW,TARP} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO],SF=levels.find(b=>b.name==='Sumida River Fireworks')!;
async function festival(){const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity('tyo',levels.indexOf(SF));h.step(5);h.test().clearUnits();return h;}
const fw=(h:any)=>h.state().fireworks;

test('data: the secret off the Shinkansen line, five screens, night; barges in the river, stalls under the lanterns on both banks; a light military',()=>{
 assert.equal(SF.secret,true);assert.equal(SF.after,'Asakusa and the Sumida');assert.equal(SF.screens,5);assert.equal(SF.startStage,3);assert.equal(SF.tier,5);assert.ok(SF.night);assert.ok(!SF.rain);
 const [w0,w1]=[SF.water![0][0],SF.water![0][1]];assert.equal(SF.fireworks!.length,3);
 for(const x of SF.fireworks!)assert.ok(x-FW.bargeW/2>w0&&x+FW.bargeW/2<w1,'each barge is moored in the river');
 assert.ok(!SF.buildings.some(b=>b.x+b.w>w0&&b.x<w1),'nothing stands in the river');
 const stalls=SF.buildings.filter(b=>b.tarp!==undefined);assert.ok(new Set(stalls.map(b=>b.tarp)).size>=3,'tarp runs');assert.ok(stalls.every(b=>b.w===TARP.stallW));
 assert.ok(stalls.some(b=>b.x<w0)&&stalls.some(b=>b.x>w1),'stalls on both banks');assert.ok(SF.lanterns!.length>=3,'lanterns strung between them');
 assert.equal(SF.response,1,'the city response stops at the evacuation');assert.deepEqual(SF.units,[]);assert.equal(SF.air!.length,2);assert.equal(SF.boats!.length,2);
 assert.equal(SF.mecha,1,'the festival goes on (project state 1)');
 for(const b of LEVELS.flat())if(b!==SF)assert.equal(b.fireworks,undefined,b.name);
});

test('real loop: barges launch on the schedule; a shell bursts at helicopter height and hits one in its ring; never the kaiju',async()=>{
 const h=await festival();
 try{let s=h.state();assert.equal(fw(h).barges.length,3);assert.equal(fw(h).stats.launched,0);
  h.step(Math.ceil(60*(FW.first+.1)));assert.equal(fw(h).stats.launched,1,'the first barge fires at `first`');
  h.step(Math.ceil(60*FW.stagger));assert.equal(fw(h).stats.launched,2,'the next one a stagger later');
  h.test().clearUnits();const b=fw(h).barges[0];h.test().teleport(b.x-60);h.step(30);h.test().clearUnits();
  const hp0=h.state().hp,heli=h.test().fieldUnit('helicopter',b.x);const hh0=h.state().military[heli].hp;const n0=fw(h).stats.bursts;
  h.test().launchBarge(0);let top=1e9;
  for(let n=0;n<90;n++){h.test().moveUnit(heli,b.x,b.box.y-260);h.step();for(const q of fw(h).shells)top=Math.min(top,q.y);}
  s=h.state();assert.ok(fw(h).stats.bursts>n0,'it burst');assert.ok(top<b.box.y-200,`it climbed well up (${Math.round(top)})`);
  assert.ok(s.military[heli].hp<hh0,'the helicopter in the ring is hit');assert.ok(fw(h).stats.aircraftHits>=1);
  assert.ok(s.hp>=hp0,'the kaiju under it is untouched');
 }finally{h.release();h.cleanup();}
});

test('real loop: a festival shell leaves ground units alone; the grabbed rack fires where he faces (W lifts the aim) and its shells hit ground units',async()=>{
 const h=await festival();
 try{const b=fw(h).barges[0];h.test().teleport(b.x-120);h.step(40);h.test().clearUnits();
  const tank=h.test().fieldUnit('tank',b.x-700);const t0=h.state().military[tank].hp;
  h.test().launchBarge(0);for(let n=0;n<70;n++){h.test().moveUnit(tank,b.x-700,h.state().military[tank].y+15.5);h.step();}
  assert.equal(h.state().military[tank].hp,t0,'a festival burst is for aircraft');
  h.tap('KeyH');h.step(3);let s=h.state();assert.equal(s.held,'rack','he lifts the rack off the deck');assert.equal(fw(h).barges[0].rack,false);assert.equal(fw(h).stats.grabs,1);
  // Facing east: shells fly east.
  if(s.face<0){h.down('KeyD');h.step(3);h.up('KeyD');}h.step(2);let sh=fw(h).shells.filter((q:any)=>q.rack);
  for(let n=0;n<60&&!sh.length;n++){h.step();sh=fw(h).shells.filter((q:any)=>q.rack);}
  const xs0=fw(h).shells.filter((q:any)=>q.rack).map((q:any)=>q.x);h.step(3);const xs1=fw(h).shells.filter((q:any)=>q.rack).map((q:any)=>q.x);assert.ok(xs1[0]>xs0[0],'east');
  // Turn west, at the tank.
  h.down('KeyA');h.step(3);h.up('KeyA');assert.equal(h.state().face,-1);
  for(let n=0;n<60*4;n++)h.step();s=h.state();
  assert.ok(s.military[tank].hp<t0,'the rack\'s shells hit the tank to the west');assert.ok(fw(h).stats.unitHits>=1);
  // W lifts the aim: a shell fired with W held climbs higher over the same distance.
  const climb=(hold:boolean)=>{if(hold)h.down('KeyW');for(let n=0;n<60;n++){const q=fw(h).shells.filter((o:any)=>o.rack).at(-1);if(q&&n>3)break;h.step();}
   const y0=h.state().y;let best=1e9;for(let n=0;n<30;n++){h.step();for(const q of fw(h).shells.filter((o:any)=>o.rack))best=Math.min(best,q.y);}if(hold)h.up('KeyW');return y0-best;};
  h.test().clearUnits();const flat=climb(false),high=climb(true);assert.ok(high>flat+60,`W lifts the aim (${Math.round(flat)} -> ${Math.round(high)})`);
  // It runs dry; then it's only a prop.
  for(let n=0;n<60*(FW.rackShells*FW.rackEvery+1);n++)h.step();assert.equal(fw(h).ammo,0,'empty');const shots=fw(h).stats.rackShots;h.step(60);
  assert.equal(fw(h).stats.rackShots,shots,'no more shells');assert.equal(shots,FW.rackShells);
 }finally{h.release();h.cleanup();}
});

test('real loop: heavies break a barge and its whole load goes up at once; it launches nothing after',async()=>{
 const h=await festival();
 try{const b=fw(h).barges[1];h.test().teleport(b.x-200);h.step(40);h.test().clearUnits();
  let n=0;for(;n<20&&!fw(h).barges[1].broken;n++){h.tap('KeyK');h.step(50);h.test().clearUnits();}
  const s0=fw(h);assert.ok(s0.barges[1].broken,'broken');assert.equal(s0.stats.broken,1);assert.equal(s0.barges[1].rack,false,'its rack goes with it');
  h.step(Math.ceil(60*(FW.load*FW.loadSpread+.3)));assert.equal(fw(h).stats.breakShells,FW.load,'the whole load, in a moment');assert.equal(fw(h).barges[1].load,0);
  const launched=fw(h).stats.launched;h.step(Math.ceil(60*FW.every*2));
  const others=fw(h).stats.launched-launched;assert.ok(others>=2&&others<=4,`only the other two barges keep firing (${others})`);
  assert.ok(fw(h).barges[1].box.y>b.box.y+10,'it settles into the river');
 }finally{h.release();h.cleanup();}
});

test('real loop: none of it elsewhere: Asakusa has no barges and nothing launches',async()=>{
 const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});
 try{h.test().gotoCity('tyo',levels.findIndex(b=>b.name==='Asakusa and the Sumida'));h.step(60*8);assert.equal(fw(h).barges.length,0);assert.equal(fw(h).stats.launched,0);
  assert.equal(h.test().launchBarge(0),false);}finally{h.cleanup();}
});
