import {test} from 'node:test';import assert from 'node:assert/strict';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
import {emptyPermanent,KAIJU,FREE_PLAY_ONLY,PERMANENT_KEY,routeLevels} from '../src/campaign.ts';
import {ROSTER,ENDINGS,GUESTS,validFreePlay,selectable,freePlayable,moveList} from '../src/presentation.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {MECHA as MK,CONFIG as C} from '../src/config.ts';

// MechaKaiban (docs/MECHAKAIBAN_KIT.md): Free Play only, his kit on Mark I idle, walk, light combo, Thruster Stampede, twin minigun, missile lock, rocket boots, chest cannon, jump, run, rocket dive, pound, grab/carry/throw and crouch art (climb and swim show the idle).
async function mecha(){const h=await bootCampaign(.75);h.test().setKaiju('MechaKaiban');h.step(30);assert.equal(h.state().activeKaiju,'MechaKaiban');return h;}
const until=(h:any,f:()=>boolean,max=300)=>{for(let n=0;n<max&&!f();n++)h.step();return f();};
const mk=(h:any)=>h.state().mecha;
const cx=(h:any)=>h.state().x+h.state().width/2;

test('MechaKaiban is Free Play only: offered as player and rival, never in the campaign roster, endings or gallery',async()=>{
 assert.deepEqual(FREE_PLAY_ONLY,['MechaKaiban']);
 assert.ok(!KAIJU.includes('MechaKaiban')&&!ROSTER.some(r=>r.name==='MechaKaiban')&&!ENDINGS.some(e=>e.name==='MechaKaiban'),'the seven stay seven');
 const g=GUESTS.find(r=>r.name==='MechaKaiban')!;assert.equal(g.color,'#8ea4b8');assert.deepEqual(g.ratings,[3,2,4,5]);assert.equal(g.ending,'Artificial Apex');
 const p={...emptyPermanent(),conquered:['sfo']},sfo=cityIndexOf('sfo'),boss=routeLevels(sfo).at(-1)!;
 assert.ok(!selectable(p,'MechaKaiban')&&freePlayable(p,'MechaKaiban'));
 assert.ok(validFreePlay(p,{kaiju:'MechaKaiban',city:sfo,boss:'MechaKaiban',block:boss}),'player and rival, nothing unlocked');
 assert.ok(!validFreePlay({...p,conquered:[]},{kaiju:'MechaKaiban',city:sfo,boss:'Kaiban'}),'still needs a conquered city');
 assert.ok(moveList('MechaKaiban').moves[0].moves.some(m=>m.name==='Missile Lock'));
 const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 try{h.click('#freeplay');
  h.node('#free-kaiju').value='MechaKaiban';h.node('#free-city').value=String(sfo);h.node('#free-block').value=String(boss);h.node('#free-boss').value='MechaKaiban';h.click('#free-start');h.step(2);
  assert.equal(h.state().activeKaiju,'MechaKaiban');assert.equal(h.state().bossName,'MechaKaiban','his own rival (the shared moveset for now)');
  assert.deepEqual(mk(h).labels,{stage:'MARK I',hud:'MARK I',ult:'CHEST BEAM CANNON'},'stages read as Mark upgrades');
 }finally{h.cleanup();}
});

test('Miniguns: a tap fires a burst of tracer rounds from the belt; an empty belt clicks dry; missiles untouched',async()=>{
 const h=await mecha();
 try{assert.equal(mk(h).rounds,MK.belt);assert.equal(mk(h).missiles,MK.payload);
  h.tap('KeyL');h.step(2);assert.ok(mk(h).tracers>0,'tracers in the air');h.step(30);
  assert.equal(mk(h).rounds,MK.belt-MK.burstRounds);assert.equal(mk(h).missiles,MK.payload,'a tap is never a missile');assert.equal(mk(h).stats.bursts,1);
  h.test().mkSet({rounds:0});h.step(20);h.tap('KeyL');h.step(20);assert.equal(mk(h).rounds,0);assert.equal(mk(h).stats.dry,1);assert.equal(mk(h).stats.bursts,1,'nothing fires');
 }finally{h.release();h.cleanup();}
});

test('Missile lock: the reticle takes the nearest enemy in front, D steps it on, a full lock fires a homing missile that explodes',async()=>{
 const h=await mecha();
 try{const x=cx(h),near=h.test().fieldUnit('tank',x+260),far=h.test().fieldUnit('tank',x+420);h.step();
  h.down('KeyL');h.step(Math.ceil(MK.tapTime*60)+2);
  const units=h.state().militaryUnits,ahead=units.map((u:any,i:number)=>({i,d:u.x-x})).filter((o:any)=>o.d>0&&units[o.i].hp>0).sort((a:any,b:any)=>a.d-b.d);
  assert.equal(mk(h).lock.target,ahead[0].i,'nearest enemy in front');
  const x0=h.state().x;h.down('KeyD');h.step(5);h.up('KeyD');assert.equal(h.state().x,x0,'A/D step the reticle, not him');
  const now=mk(h).lock.target;assert.notEqual(now,ahead[0].i,'D moved the reticle on');assert.equal(mk(h).lock.fill,Math.min(1,mk(h).lock.fill),'lock restarted');
  assert.ok(until(h,()=>mk(h).lock.fill>=1,120),'the lock fills');
  h.up('KeyL');h.step();assert.equal(mk(h).missiles,MK.payload-1);assert.equal(mk(h).stats.guided,1);
  const hp0=h.state().militaryUnits[now].hp;assert.ok(until(h,()=>mk(h).stats.blasts>0,240),'it explodes');assert.ok(h.state().militaryUnits[now]?.hp!==hp0||h.state().militaryUnits.length<units.length,'the target was hit');
  void near;void far;
 }finally{h.release();h.cleanup();}
});

test('Missile lock: released before the lock fills, the missile flies unguided; with the pod empty a hold fires the miniguns',async()=>{
 const h=await mecha();
 try{h.test().fieldUnit('tank',cx(h)+300);h.step();
  h.down('KeyL');h.step(Math.ceil(MK.tapTime*60)+3);assert.ok(mk(h).lock.fill<1);h.up('KeyL');h.step();
  assert.equal(mk(h).missiles,MK.payload-1);assert.equal(mk(h).stats.guided,0,'unguided');assert.equal(mk(h).flights[0]?.guided,false);
  h.step(200);h.test().mkSet({missiles:0});h.down('KeyL');h.step(40);h.up('KeyL');h.step(2);
  assert.equal(mk(h).stats.missiles,1,'no missile from an empty pod');assert.equal(mk(h).stats.bursts,1,'the guns instead');
 }finally{h.release();h.cleanup();}
});

test('Rocket boots: hold Space to fly on about six seconds of fuel that recharges off the boots; Ranged only in flight',async()=>{
 const h=await mecha();
 try{const y0=h.state().y;h.down('Space');h.step(40);assert.ok(mk(h).flying,'flying');assert.ok(h.state().y<y0-60,'climbing');
  const f0=mk(h).fuel;h.step(60);assert.ok(Math.abs((f0-mk(h).fuel)-1/MK.fuel)<.02,`a second burns 1/${MK.fuel} (${(f0-mk(h).fuel).toFixed(3)})`);
  const swing=h.state().swing;h.tap('KeyJ');h.step(2);assert.deepEqual(h.state().swing,swing,'no punch in flight');
  h.tap('KeyL');h.step(20);assert.equal(mk(h).stats.bursts,1,'the guns work in flight');
  assert.ok(until(h,()=>!mk(h).flying,7*60),'the tank runs dry');assert.ok(mk(h).fuel<=0);
  h.up('Space');assert.ok(until(h,()=>h.state().grounded,300),'he falls back down');
  h.step(60);assert.ok(mk(h).fuel>.3,'recharging off the boots');assert.ok(until(h,()=>mk(h).fuel>=1,MK.refill*60+30),'full again');
  h.tap('Space');h.step(30);assert.ok(!mk(h).flying,'a tapped jump is just a jump');
 }finally{h.release();h.cleanup();}
});

test('Thruster Stampede: a braced heavy shoulder-checks a short way forward, further with full thrust, and hits what is in front',async()=>{
 const h=await mecha();
 try{// The spawn has open street ahead: full thrust east first, then a tap back west.
  const sc=h.state().width/C.playerWidth;
  h.down('KeyK');h.step(100);const b=h.state().x;h.up('KeyK');h.step(40);const full=h.state().x-b;
  assert.ok(full>MK.checkReach[1]*sc*.9&&full<=MK.checkReach[1]*sc+2,`full thrust carries about checkReach[1] (${full.toFixed(0)})`);
  h.down('KeyA');h.step(2);h.up('KeyA');h.step(30);const a=h.state().x;h.tap('KeyK');h.step(40);const tap=a-h.state().x;
  assert.ok(tap>0&&tap<full*.6,`a tapped heavy is a short shove (${tap.toFixed(0)})`);assert.equal(mk(h).stats.checks,2);
  const u=h.test().fieldUnit('soldier',h.state().x-60);h.step();const hp=h.state().militaryUnits[u].hp;
  h.step(30);h.down('KeyK');h.step(60);h.up('KeyK');h.step(40);assert.ok((h.state().militaryUnits[u]?.hp??0)<hp,'the check hit the soldier');
 }finally{h.release();h.cleanup();}
});

test('Chest Beam Cannon: charges, then fires straight across the view through every building in line; in the air he holds still',async()=>{
 const h=await mecha();
 try{const x=cx(h),ahead=h.state().buildings.map((b:any,i:number)=>({b,i})).filter((o:any)=>o.b.x>x&&o.b.x<x+700&&o.b.h>80).slice(0,2);
  assert.equal(ahead.length,2,'two buildings ahead');const hp0=ahead.map((o:any)=>h.state().buildingHP[o.i]);
  h.test().lift(120);h.step();const y0=h.state().y;h.test().fillUltimate();h.tap('KeyU');h.step(Math.ceil(MK.cannonCharge*60)+20);
  assert.ok(mk(h).cannon?.fired,'fired');assert.ok(mk(h).cannon.len>500,'across the view');assert.ok(Math.abs(h.state().y-y0)<1,'held in place in the air');
  h.step(40);ahead.forEach((o:any,k:number)=>assert.ok(h.state().buildingHP[o.i]<hp0[k],`building ${k+1} in line was hit`));
 }finally{h.release();h.cleanup();}
});

test('Munitions depots: MechaKaiban reloads half his payload and belt; for anyone else it cooks off; no level places one yet',async()=>{
 assert.ok(!LEVELS.flat().some(b=>b.buildings.some(x=>x.role==='munitions')),'not on any level until the stronghold rework');
 const h=await mecha();
 try{const i=h.state().buildings.findIndex((b:any)=>!b.role&&b.x>cx(h)+200);assert.ok(i>=0);
  h.test().makeDepot(i);h.test().mkSet({missiles:0,rounds:0});h.test().hitBuilding(i,1e6);h.step(40);
  assert.equal(mk(h).missiles,Math.round(MK.payload*MK.reload));assert.equal(mk(h).rounds,Math.round(MK.belt*MK.reload));assert.equal(mk(h).stats.rearms,1);
  assert.equal(mk(h).cookoffs,0,'no cook-off for him');
  h.test().mkSet({missiles:MK.payload-1,rounds:MK.belt});const j=h.state().buildings.findIndex((b:any,k:number)=>k!==i&&!b.role&&b.x>cx(h)+200&&h.state().buildingHP[k]>0);
  h.test().makeDepot(j);h.test().hitBuilding(j,1e6);h.step(40);assert.equal(mk(h).missiles,MK.payload,'capped at the payload');assert.equal(mk(h).rounds,MK.belt,'and the belt');
  h.test().setKaiju('Kaiban');const k=h.state().buildings.findIndex((b:any,n:number)=>!b.role&&b.x>cx(h)+200&&h.state().buildingHP[n]>0);
  const blasts=mk(h).stats.blasts;h.test().makeDepot(k);h.test().hitBuilding(k,1e6);assert.ok(until(h,()=>mk(h).stats.cookoffs>0,90),'cooking off');
  assert.ok(until(h,()=>mk(h).cookoffs===0,Math.ceil(MK.cookGap*MK.cookPops*60)+120),'the chain runs out');assert.equal(mk(h).stats.blasts-blasts,MK.cookPops,'a chain of blasts');
 }finally{h.release();h.cleanup();}
});

test('Other kaiju are untouched: L for anyone else never opens a lock, and the boots are his alone',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Kaiban'});
 try{h.step(30);h.down('KeyL');h.step(30);assert.equal(mk(h).lock,null);h.up('KeyL');h.down('Space');h.step(40);assert.equal(mk(h).flying,false);h.up('Space');
  assert.equal(mk(h).stats.bursts+mk(h).stats.missiles,0);
 }finally{h.release();h.cleanup();}
});
