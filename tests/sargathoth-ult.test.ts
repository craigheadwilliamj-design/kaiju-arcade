import {test} from 'node:test';import assert from 'node:assert/strict';
import {SARG,COMBAT as B} from '../src/config.ts';
import {bootCampaign} from './helpers/game-harness.ts';
import {animDuration,animImpact,SPRITES} from '../src/presentation.ts';
// Verdant Eruption (docs/SARGATHOTH_KIT.md): planted charge, two kelp fronts race out both ways Tangling and hoisting what they pass, the undertow drags
// the hoisted to his feet, and the swept street is left flooded with snares in it. The in-game harness drives the real loop (nyc-classic, a dry street).
const boot=async()=>{const h=await bootCampaign(.75,{kaiju:'Sargathoth'});h.step(40);return h;};
const until=(h:any,f:()=>boolean,max=400)=>{for(let n=0;n<max&&!f();n++)h.step();return f();};
const fire=(h:any)=>{h.test().fillUltimate();until(h,()=>h.state().canAct,120);h.tap('KeyU');h.step();};

test('Verdant Eruption: banner, planted charge, then the fronts run out to vErupRange both ways',async()=>{
 const h=await boot();try{
  const x0=h.state().x;fire(h);
  assert.ok(h.state().ultimateTime>0,'Ultimate active');assert.equal(h.state().action,'VERDANT ERUPTION');
  h.step(Math.round(SARG.vErupCharge*60*.8));
  assert.equal(h.state().verdant.erupted,false,'still charging');assert.equal(h.state().verdant.reach,0);
  assert.ok(until(h,()=>h.state().verdant?.erupted,60),'erupts after the charge and the roar\'s impact frame');
  assert.ok(until(h,()=>h.state().verdant?.reach>=SARG.vErupRange-1,120),'the fronts reach full range before the undertow');
  assert.equal(h.state().verdant.settle,false);
  assert.ok(until(h,()=>h.state().verdant?.settle,120),'then the undertow');assert.equal(h.state().action,'UNDERTOW');
  assert.ok(until(h,()=>h.state().ultimateTime<=0,200));
  assert.ok(Math.abs(h.state().x-x0)<1,'planted the whole time');
  assert.equal(h.state().verdant,null);assert.equal(h.state().ultimate,0,'its own damage never refills the meter');
 }finally{h.release();h.cleanup();}
});

test('Verdant Eruption: Tangles troops in range (not past it), drags them to his feet, and leaves a flood with snares',async()=>{
 const h=await boot();try{
  const s=h.state(),cx=s.x+s.width/2;
  for(const d of [-420,-200,250,600])h.test().spawnUnit('tank',cx+d);h.test().spawnUnit('tank',cx+SARG.vErupRange+400);h.step(1);
  const n0=h.state().militaryUnits.length;
  fire(h);assert.equal(h.state().tangledCount,0,'nothing pinned during the charge');
  until(h,()=>h.state().verdant?.reach>=SARG.vErupRange-1,200);
  const v=h.state().verdant;assert.ok(v.hoisted>=4,`hoisted the four in range (${v.hoisted})`);
  const far=h.state().militaryUnits.filter((u:any)=>u.x>cx+SARG.vErupRange+200);assert.ok(far.length>=1,'the far tank is still there');
  until(h,()=>h.state().ultimateTime<=0,200);
  // Every troop still alive inside the swept span (a tank is about 60 wide; reinforcements arrive from past the range) now sits at his feet.
  const t=h.state(),left=t.x,right=t.x+t.width,mid=left+t.width/2,swept=t.militaryUnits.filter((u:any)=>u.hp>0&&Math.abs(u.x-mid)<SARG.vErupRange),
   near=swept.filter((u:any)=>u.x>=left-SARG.reelLand-80&&u.x<=right+SARG.reelLand+1);
  assert.ok(swept.length>=3&&near.length===swept.length,`dragged to his feet (${near.length} of ${swept.length} survivors in the span; ${n0} troops before)`);
  assert.ok(near.some((u:any)=>u.x<left)&&near.some((u:any)=>u.x>=right),'from both sides');
  assert.ok(t.tangledCount>=near.length,'still Tangled after the Ultimate');
  assert.ok(t.militaryUnits.some((u:any)=>u.x>cx+SARG.vErupRange+200),'the one out of range was not pulled');
  assert.ok(t.vFlood&&t.vFlood.x1-t.vFlood.x0>SARG.vErupRange,'the swept street is flooded');
  assert.equal(t.snares.filter((q:any)=>!q.hostile).length,SARG.vErupSnares,'snares scattered through it');
 }finally{h.release();h.cleanup();}
});

test('Verdant Eruption: hits and Tangles buildings it passes and throws its debris',async()=>{
 const h=await boot();try{
  const hp0=h.state().buildingHP.reduce((a:number,b:number)=>a+b,0);fire(h);
  until(h,()=>h.state().verdant?.reach>=SARG.vErupRange,200);
  assert.ok(h.state().buildingHP.reduce((a:number,b:number)=>a+b,0)<hp0,'buildings took damage');
  assert.ok(h.state().tangledBuildings>=1,'and are kelp-wrapped');
  assert.equal(h.state().verdant.debris,SARG.vErupDebris,'every piece of debris thrown');
 }finally{h.release();h.cleanup();}
});

test('Verdant Eruption: the aftermath flood feeds Holdfast regen on a dry street, and stops when it drains',async()=>{
 // Two identical runs (the harness pins Math.random), one with the flood under him: the difference is the regen alone (ambient HP pickups cancel out).
 const run=async(flood:number|null)=>{const h=await boot();try{
  const s=h.state(),cx=s.x+s.width/2;if(flood!==null)h.test().setVerdantFlood(cx-300,cx+300,flood);
  const hp0=h.state().hp;h.down('KeyS');h.step(Math.round((SARG.holdfastDelay+1)*60));return h.state().hp-hp0;}finally{h.release();h.cleanup();}};
 const dry=await run(null),wet=await run(SARG.vErupFloodSeconds),drained=await run(.2);
 assert.ok(Math.abs(wet-dry-SARG.holdfastRegen)<.1,`anchored in the flood heals holdfastRegen/s (${dry} dry vs ${wet} wet)`);
 assert.ok(Math.abs(drained-dry)<1e-9,'a flood that has drained before he anchors gives nothing');
});

test('Verdant Eruption timing: the fronts finish before the undertow starts, all inside the shared Ultimate',()=>{
 assert.ok(SARG.vErupCharge+animImpact('Sargathoth','ultRoar',1)+SARG.vErupRange/SARG.vErupSpeed<B.ultimateDuration-SARG.vErupSettle);
});

test('Verdant Eruption strips: charge fills the charge, settle fits the undertow, roar erupts on frame 4',()=>{
 assert.equal(animDuration('Sargathoth','ultCharge',1),SARG.vErupCharge);
 assert.equal(animImpact('Sargathoth','ultRoar',1),4/16);
 assert.ok(animDuration('Sargathoth','ultSettle',1)<=SARG.vErupSettle);
 assert.ok(animDuration('Sargathoth','ultPound',1)>0);
});

test('Verdant Eruption at Stage 2: the S2 form draws its own strips with exactly the Stage 1 timing',()=>{
 const s2=SPRITES.Sargathoth.stages![2];
 for(const a of ['ultCharge','ultRoar','ultPound','ultSettle']){
  assert.match(s2.anims[a]?.src??'',/sargathoth-s2-ult-/,`${a} comes from the Stage 2 form`);
  assert.equal(animDuration('Sargathoth',a,2),animDuration('Sargathoth',a,1),`${a} duration`);
  assert.equal(animImpact('Sargathoth',a,2),animImpact('Sargathoth',a,1),`${a} impact`);
  assert.equal(!!s2.anims[a].once,!!SPRITES.Sargathoth.anims[a].once,`${a} once`);
 }
 assert.equal(animDuration('Sargathoth','ultCharge',2),SARG.vErupCharge);
 assert.equal(animImpact('Sargathoth','ultRoar',2),4/16);
 assert.ok(animDuration('Sargathoth','ultSettle',2)<=SARG.vErupSettle);
});

// The strips themselves only play once their images load (hasAnim), which the harness doesn't do, so this checks the Stage 2 beats they're timed to.
test('Verdant Eruption at Stage 2 in the real loop: planted charge, eruption, fronts and undertow, as at Stage 1',async()=>{
 const h=await boot();try{
  h.test().grow(2);h.step(20);assert.equal(h.state().stage,2);
  const x0=h.state().x;fire(h);assert.equal(h.state().action,'VERDANT ERUPTION');
  h.step(Math.round(SARG.vErupCharge*60*.8));assert.equal(h.state().verdant.erupted,false,'still charging through ult-charge');
  assert.ok(until(h,()=>h.state().verdant?.erupted,60),'erupts on the roar\'s impact frame');
  assert.ok(until(h,()=>h.state().verdant?.settle,200),'then the undertow (ult-settle)');
  assert.ok(until(h,()=>h.state().ultimateTime<=0,200));
  assert.ok(h.state().vFlood,'the fronts ran and flooded the street');
  assert.ok(Math.abs(h.state().x-x0)<1,'planted the whole time');assert.equal(h.state().stage,2);
 }finally{h.release();h.cleanup();}
});

test('Verdant Eruption is Sargathoth-only: another kaiju keeps its own Ultimate',async()=>{
 const h=await bootCampaign(.75,{kaiju:'Mogurodon'});try{h.step(40);fire(h);
  assert.equal(h.state().action,'SEISMIC RUPTURE');assert.equal(h.state().verdant,null);
  until(h,()=>h.state().ultimateTime<=0,300);assert.equal(h.state().vFlood,null,'no flood');
 }finally{h.release();h.cleanup();}
});
