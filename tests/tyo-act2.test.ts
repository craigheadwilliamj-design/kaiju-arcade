// Tokyo rework, card 5: Act 2, the west side (docs/TYO_REWORK.md levels 4-6; TYO2 in src/config.ts). Shibuya: the scramble crossing (the lights
// cycle; the crowd floods it on the walk phase and every car stops short; troops wade through the crowd or sit in the jam; the giant screens show
// the kaiju live). Shinjuku: the army's command post in the twin-towered Metropolitan Government Building (art 'tocho'). The Shinkansen line: the
// bullet train on the viaduct (a chime first; it hits like a truck; at Stage 2 he grabs it and swings it as a club).
import {test} from 'node:test';import assert from 'node:assert/strict';
import {TYO2,UNIT_CONFIG} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO],L=(n:string)=>levels.find(b=>b.name===n)!;
async function level(name:string){const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity('tyo',levels.findIndex(b=>b.name===name));h.step(5);h.test().clearUnits();return h;}
const t2=(h:any)=>h.state().tyo2;

test('data: Shibuya has an open crossing under four screens; Shinjuku is the tocho; the Shinkansen line runs the viaduct the length of the level',()=>{
 const s=L('Shibuya'),c=s.scramble!;assert.ok(c&&c.x>0&&c.w>200);
 assert.ok(!s.buildings.some(b=>b.x+b.w>c.x-c.w/2&&b.x<c.x+c.w/2),'nothing stands on the crossing');
 const boards=s.buildings.filter(b=>b.board);assert.equal(boards.length,4);assert.ok(boards.every(b=>Math.abs(b.x+b.w/2-c.x)<TYO2.scramble.screens),'the screens look over it');
 const j=L('Shinjuku');assert.equal(j.target!.art,'tocho');assert.ok(j.resonance);
 const k=L('The Shinkansen line');assert.ok(k.shinkansen);assert.ok(k.elevated![1]-k.elevated![0]>k.screens*960*.8,'the viaduct runs the length of it');
 assert.ok(k.crystal&&k.capLift===3);assert.deepEqual(Object.keys(k.exits!).sort(),['east','west']);
 for(const b of levels)if(b.name!=='Shibuya')assert.equal(b.scramble,undefined);for(const b of levels)if(b.name!=='The Shinkansen line')assert.equal(b.shinkansen,undefined);
});

test('Shibuya: on the walk phase the crowd floods the crossing and a car stops short of it; on the traffic phase it goes',async()=>{
 const h=await level('Shibuya');
 try{const c=t2(h).scramble;h.test().teleport(c.x-1400);h.test().clearCars();h.step(2);
  h.test().spawnVehicle('car',c.x-c.w/2-160);const i=h.state().vehicles.length-1;h.test().driveVehicle(i,1,90);
  const civ0=h.state().civilians??0;h.test().scrambleNow('walk');h.step(40);assert.equal(t2(h).phase,'walk');assert.ok(t2(h).stats.crowd>=TYO2.scramble.crowd,'the crowd comes out');
  for(let n=0;n<60*3;n++)h.step();let v=h.state().vehicles[i];assert.ok(v.x+v.w<=c.x-c.w/2+6,`stopped short (${Math.round(v.x+v.w)} vs ${Math.round(c.x-c.w/2)})`);assert.equal(v.state,'driving');assert.ok(t2(h).held>=1);
  h.test().scrambleNow('traffic');for(let n=0;n<60*3;n++)h.step();v=h.state().vehicles[i];assert.ok(v.x>c.x-c.w/2,'it goes on the traffic phase');void civ0;
 }finally{h.release();h.cleanup();}
});

test('Shibuya: a soldier in the crossing wades through the crowd at a fraction of the pace of one in the open street',async()=>{
 const h=await level('Shibuya');
 try{const c=t2(h).scramble;h.test().teleport(c.x+900);h.test().clearCars();h.step(40);h.test().scrambleNow('walk');h.step(2);
  h.test().spawnUnit('soldier',c.x-c.w/2+20);h.test().spawnUnit('soldier',c.x-c.w/2-700);
  const xs=()=>h.state().military.filter((u:any)=>u.type==='soldier').sort((a:any,b:any)=>b.x-a.x).map((u:any)=>u.x);
  const [a0,b0]=xs();for(let n=0;n<60;n++)h.step();const [a1,b1]=xs();
  const inCrowd=a1-a0,open=b1-b0;assert.ok(open>UNIT_CONFIG.soldier.speed*.5,`the open one walks (${open})`);assert.ok(inCrowd<open*.5,`the crowd holds the other (${inCrowd} vs ${open})`);assert.ok(t2(h).stats.slowed>0);
 }finally{h.release();h.cleanup();}
});

test('Shinkansen: a chime, then the train runs the viaduct and hits a kaiju on the track like a truck',async()=>{
 const h=await level('The Shinkansen line');
 try{h.test().grow(2);h.step(10);const s0=t2(h).stats;assert.equal(s0.runs,0);for(let n=0;n<60*(TYO2.shinkansen.first+.5);n++)h.step();
  let s=t2(h);assert.ok(s.stats.chimes>=1,'the chime');assert.ok(s.stats.runs>=1,'the run');const t=s.bullets[0];assert.ok(t);
  const before=h.state().damageTaken;const ahead=t.dir>0?t.x+TYO2.shinkansen.length+TYO2.shinkansen.speed*.6:t.x-TYO2.shinkansen.speed*.6-h.state().width;
  h.test().teleport(ahead);for(let n=0;n<60*1.5&&t2(h).stats.hits===0;n++)h.step();
  s=t2(h);assert.equal(s.stats.hits,1,'it hits him');assert.ok(h.state().damageTaken-before>=TYO2.shinkansen.damage*.3,'hard');assert.ok(s.stats.derailed>=1,'and comes off the line');
  assert.ok(h.state().vehicles.some((v:any)=>v.kind==='train'&&v.label==='SHINKANSEN'),'a wrecked Shinkansen');
 }finally{h.release();h.cleanup();}
});

test('Shinkansen: at Stage 2 he grabs the train off the viaduct and swings it as a club through a row of troops',async()=>{
 const h=await level('The Shinkansen line');
 try{h.test().grow(2);h.step(10);h.test().bulletNow();h.step(2);let s=t2(h);const t=s.bullets[0];assert.ok(t,'a train is coming');
  // Stand on the line facing the oncoming train and grab it as the nose comes into reach.
  const st0=h.state();h.test().teleport(t.dir>0?t.x+TYO2.shinkansen.length+900:t.x-900-st0.width);h.step(2);h.tap(t.dir>0?'KeyA':'KeyD');h.step(2);
  let got=false;for(let n=0;n<60*3&&!got&&t2(h).bullets.length;n++){const b=t2(h).bullets[0],st=h.state(),nose=b.dir>0?b.x+TYO2.shinkansen.length:b.x,front=b.dir>0?st.x:st.x+st.width;
   if(Math.abs(nose-front)<60)h.tap('KeyH');h.step(1);got=h.state().heldLabel==='SHINKANSEN';}
  const face=0;
  void face;assert.ok(got,'grabbed');assert.equal(t2(h).stats.grabbed,1);
  const st=h.state(),f=st.dir??1,x0=st.x+(f>0?st.width+30:-60);for(const dx of [0,50,100])h.test().spawnUnit('soldier',x0+f*dx);
  h.step(2);const hp0=h.state().military.filter((u:any)=>u.hp>0).length;h.tap('KeyJ');for(let n=0;n<40;n++)h.step();
  assert.equal(t2(h).stats.swings,1);assert.ok(h.state().military.filter((u:any)=>u.hp>0).length<hp0,'the swing cuts through');assert.equal(h.state().heldLabel,'SHINKANSEN','still held');
 }finally{h.release();h.cleanup();}
});

test('Shinkansen: at Stage 1 the train cannot be grabbed; no other level runs it; the regular trains are off the viaduct',async()=>{
 const h=await level('The Shinkansen line');
 try{h.test().grow(1);h.step(10);assert.equal(h.state().stage,1);h.test().bulletNow();h.step(2);for(let n=0;n<60*3;n++)h.step();assert.equal(h.state().railTrains,0,"no regular trains");
  h.test().bulletNow();h.step(2);const t=t2(h).bullets[0];assert.ok(t);const st=h.state();h.test().teleport(t.dir>0?t.x+TYO2.shinkansen.length+900:t.x-900-st.width);h.step(2);h.tap(t.dir>0?'KeyA':'KeyD');
  for(let n=0;n<60*3&&t2(h).bullets.length;n++){const b=t2(h).bullets[0],s=h.state(),nose=b.dir>0?b.x+TYO2.shinkansen.length:b.x,front=b.dir>0?s.x:s.x+s.width;if(Math.abs(nose-front)<60)h.tap('KeyH');h.step(1);}
  assert.notEqual(h.state().heldLabel,'SHINKANSEN');assert.equal(t2(h).stats.grabbed,0);
 }finally{h.release();h.cleanup();}
});
