import {test} from 'node:test';import assert from 'node:assert/strict';
import {SARG,CONFIG as C} from '../src/config.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Tangled + Kelp Snares (docs/SARGATHOTH_KIT.md): the in-game harness drives the real loop.
const boot=async()=>{const h=await bootCampaign(.75,{kaiju:'Sargathoth'});h.step(40);return h;};
const find=(h:any,type:string)=>h.state().militaryUnits.findIndex((u:any)=>u.type===type);
test('Snare: catches the first troop to step in (one catch per snare), then is spent and expires',async()=>{
 const h=await boot();try{
  const s=h.state(),x=s.x+s.width+300;h.test().spawnUnit('police',x);h.test().spawnUnit('police',x+4);h.step(1);
  h.test().placeSnare(x+10);h.step(2);
  const d=h.state();assert.equal(d.snares.length,1);assert.equal(d.snares[0].state,'wrap','triggered');
  assert.equal(d.tangledCount,1,'one catch per snare');
  h.step(Math.ceil((SARG.snareWrapSeconds+.1)*60));assert.equal(h.state().snares[0].state,'spent');
  h.step(Math.ceil((SARG.snareSpentSeconds+.2)*60));assert.equal(h.state().snares.length,0);
 }finally{h.cleanup();}
});
test('Snare: a resting snare lasts snareSeconds, and only snareCap exist at once (oldest removed)',async()=>{
 const h=await boot();try{
  const x=h.state().x+600;for(let i=0;i<SARG.snareCap+3;i++)h.test().placeSnare(x+i*100);
  const l=h.state().snares;assert.equal(l.length,SARG.snareCap);assert.equal(Math.round(l[0].x+l[0].w/2),Math.round(x+3*100),'the oldest three were dropped');
  h.step(Math.ceil((SARG.snareSeconds+SARG.snareWrapSeconds+SARG.snareSpentSeconds+.5)*60));assert.equal(h.state().snares.length,0);
 }finally{h.cleanup();}
});
test('Tangled troop: pinned for tangleSeconds, then free to move again',async()=>{
 const h=await boot();try{
  const s=h.state();h.test().spawnUnit('soldier',s.x+s.width+500);h.step(2);
  const i=find(h,'soldier');h.test().tangle('unit',i);
  const x0=h.state().militaryUnits[i].x;h.step(Math.round((SARG.tangleSeconds-.3)*60));assert.equal(h.state().militaryUnits[i].x,x0,'pinned');
  h.step(Math.round(1.5*60));assert.notEqual(h.state().militaryUnits[i]?.x,x0,'free again');
 }finally{h.cleanup();}
});
// Each blow lands on a fresh boot: a chunked building's cells pay only what they have left, so a second blow on the same spot is smaller
// whatever the snare does, and a light blow, so no cell breaks and caps it.
test('Tangled building: wrapped for tangleBuildingSeconds, taking tangleBuildingVuln more from everything',async()=>{
 const run=async(mode:'plain'|'wrapped'|'expired')=>{const h=await boot();try{
  const t=h.test(),hp=(i:number)=>h.state().buildingHP[i];
  const i=h.state().buildings.findIndex((b:any)=>b.hp>400&&b.hp<1e6&&b.kind!=='tiny');assert.ok(i>=0);
  if(mode!=='plain'){t.tangle('building',i);assert.equal(h.state().tangledBuildings,1);}
  if(mode==='expired'){h.step(Math.ceil((SARG.tangleBuildingSeconds+.2)*60));assert.equal(h.state().tangledBuildings,0);}
  const a=hp(i);t.hitBuilding(i,6);return a-hp(i);}finally{h.cleanup();}};
 const plain=await run('plain'),wrapped=await run('wrapped'),expired=await run('expired');
 assert.ok(plain>0);assert.ok(Math.abs(wrapped/plain-(1+SARG.tangleBuildingVuln))<.01,`${wrapped}/${plain}`);
 assert.ok(Math.abs(expired-plain)<.01,`back to normal (${expired} vs ${plain})`);
});
test('Tangled troop takes tangleMeleeVuln more from his melee',async()=>{
 const run=async(tangled:boolean)=>{const h=await boot();try{
  const s=h.state();h.test().spawnUnit('tank',s.x+s.width+C.meleeReach*.3);h.step(1);const i=find(h,'tank');
  if(tangled)h.test().tangle('unit',i);const hp0=h.state().militaryUnits[i].hp;
  h.tap('KeyJ');h.step(3);return hp0-(h.state().militaryUnits[i]?.hp??0);}finally{h.cleanup();}};
 const plain=await run(false),wrapped=await run(true);assert.ok(plain>0);assert.ok(Math.abs(wrapped/plain-(1+SARG.tangleMeleeVuln))<.02,`${wrapped}/${plain}`);
});
test('Cars: a car that drives into a snare stops dead and traffic behind it jams, then clears',async()=>{
 const h=await boot();try{
  const t=h.test(),s=h.state(),gx=s.x+s.width+900,cars=()=>h.state().vehicles.slice(-2);
  t.spawnVehicle('car',gx);t.spawnVehicle('car',gx-140);h.step(1);
  const n=h.state().vehicles.length,lead=n-2,back=n-1;
  for(const i of [lead,back]){t.driveVehicle(i,1);}
  // same lane for both
  assert.equal(h.state().vehicles[lead].dir,1);
  t.placeSnare(gx+120);h.step(90);
  const [a,b]=[h.state().vehicles[lead],h.state().vehicles[back]];
  assert.ok(h.state().tangledCount>=1,'lead car caught');
  const ax=a.x,bx=b.x;h.step(30);
  assert.equal(h.state().vehicles[lead].x,ax,'lead stopped dead');
  assert.ok(h.state().jammed>=1||h.state().vehicles[back].x===bx,'car behind stalls');
  h.step(Math.ceil((SARG.tangleSeconds+.5)*60));assert.equal(h.state().jammed,0,'jam clears');
  assert.ok(h.state().vehicles[lead].x>ax,'lead drives off again');void cars;
 }finally{h.cleanup();}
});
test('Boss snare: catches the player, who is held; jumping tears free, and it times out otherwise',async()=>{
 const run=async(how:'wait'|'jump'|'mash')=>{const h=await boot();try{
  const s=h.state();h.test().placeSnare(s.x+s.width/2,true);h.step(2);assert.ok(h.state().playerSnared>0,'caught');
  const x0=h.state().x;h.down('KeyD');h.step(10);assert.equal(h.state().x,x0,'held in place');
  if(how==='jump')h.tap('Space');
  if(how==='mash'){h.up('KeyD');for(let k=0;k<12;k++){h.tap('KeyA');h.step(2);}}
  if(how==='wait')h.step(Math.ceil(SARG.snarePlayerSeconds*60));
  h.step(2);return h.state().playerSnared;}finally{h.release();h.cleanup();}};
 for(const how of ['wait','jump','mash'] as const)assert.equal(await run(how),0,how);
});
test('Crouch-light pound places one snare just ahead of him',async()=>{
 const h=await boot();try{
  assert.equal(h.state().snares.length,0);
  h.down('KeyS');h.step(5);h.tap('KeyJ');h.step(4);
  const l=h.state().snares,s=h.state();assert.equal(l.length,1);
  const c=l[0].x+l[0].w/2,me=s.x+s.width/2,d=(c-me)*s.face;assert.ok(d>0&&d<s.width/2+SARG.poundSnareAhead*3,`ahead ${d}`);
 }finally{h.release();h.cleanup();}
});
test('Undertow: a near-full charge throws undertowSnares snares ahead; a quick tap throws none',async()=>{
 const run=async(frames:number)=>{const h=await boot();try{h.down('KeyK');h.step(frames);h.up('KeyK');h.step(60);return h.state().snares.length;}finally{h.release();h.cleanup();}};
 assert.equal(await run(2),0);assert.equal(await run(240),SARG.undertowSnares);
});
test('Tangled constants: the kit-doc numbers',()=>{
 assert.equal(SARG.tangleSeconds,2.5);assert.equal(SARG.tangleMeleeVuln,.25);assert.equal(SARG.tangleBuildingSeconds,6);assert.equal(SARG.tangleBuildingVuln,.2);
 assert.equal(SARG.snareSeconds,8);assert.equal(SARG.snareCap,7);assert.equal(SARG.undertowSnareCharge,.8);assert.equal(SARG.undertowSnares,3);
});
