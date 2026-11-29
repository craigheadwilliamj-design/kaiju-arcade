import {test} from 'node:test';import assert from 'node:assert/strict';
import {SARG} from '../src/config.ts';
import {animDuration,animImpact} from '../src/presentation.ts';
import {bootCampaign} from './helpers/game-harness.ts';
// Verdant Eruption (docs/SARGATHOTH_KIT.md, Ultimate): charge (Holdfast, drains, flood), the forest race on the roar's impact frame, the Undertow drag on the settle strip,
// then the lingering flood and snares. The in-game harness drives the real loop (U with a full meter).
const boot=async(stage=1)=>{const h=await bootCampaign(.75,{kaiju:'Sargathoth'});h.step(40);if(stage>1){h.test().growTo(stage);h.step(5);}return h;};
const cxOf=(h:any)=>{const s=h.state();return s.x+s.width/2;};
const go=(h:any)=>{h.test().fillUltimate();h.tap('KeyU');h.step(1);};
const secs=(h:any,t:number)=>h.step(Math.round(t*60));
// Units die and leave the list, so address a fielded unit by id.
const field=(h:any,type:string,x:number,alt=0)=>{const i=h.test().fieldUnit(type,x,alt);return h.state().militaryUnits[i].id;};
const unit=(h:any,id:number)=>h.state().militaryUnits.find((u:any)=>u.id===id);
// The impact frame's hit-stop pauses the clock for a moment, so wait on the state rather than on counted seconds.
const until=(h:any,ok:()=>boolean,max=600)=>{for(let i=0;i<max&&!ok();i++)h.step(1);assert.ok(ok(),'condition never reached');};
const impact=animDuration('Sargathoth','ultCharge')&&SARG.vErupCharge+animImpact('Sargathoth','ultRoar');
test('Verdant Eruption: strips are registered (ultRoar has an impact frame) and the numbers match the kit doc',()=>{
 assert.equal(animDuration('Sargathoth','ultCharge'),16/18);assert.ok(Math.abs(animDuration('Sargathoth','ultCharge')-SARG.vErupCharge)<.02,'the charge strip lasts about vErupCharge');
 assert.equal(animDuration('Sargathoth','ultRoar'),8/16);assert.equal(animImpact('Sargathoth','ultRoar'),3/16);assert.equal(animDuration('Sargathoth','ultSettle'),8/14);
 const k={vErupCharge:.9,vErupSpeed:700,vErupRange:1100,vErupDamage:60,vErupBuildingDamage:260,vErupCrumble:2,vErupDebris:14,vErupDebrisDamage:20,vErupFloodSeconds:6,vErupSnares:4};
 for(const [n,v] of Object.entries(k))assert.equal((SARG as any)[n],v,n);
});
test('Charge: he anchors, the manholes and drains go, the street starts to flood, nothing is hit yet; the Ultimate lasts charge + roar + sweep + settle',async()=>{
 const h=await boot();try{
  const cx=cxOf(h),t=field(h,'tank',cx+300);h.step(1);go(h);
  const v0=h.state().verdant;assert.ok(v0.live);assert.equal(v0.drains,9);
  const want=impact+SARG.vErupRange/SARG.vErupSpeed+animDuration('Sargathoth','ultSettle');assert.ok(Math.abs(v0.total-want)<1e-9,`total ${v0.total} vs ${want}`);
  assert.equal(h.state().action,'VERDANT ERUPTION');
  secs(h,SARG.vErupCharge*.5);const s=h.state();
  assert.equal(s.anim,'ultCharge');assert.ok(s.holdfast,'Holdfast armour while planted');assert.equal(s.verdant.erupted,false);
  assert.ok(s.verdant.flood.level>.3&&s.verdant.flood.x1-s.verdant.flood.x0>100,'the street is flooding');
  assert.equal(s.tangledCount,0);assert.equal(unit(h,t).hp,155,'nothing struck before the impact frame');
  secs(h,SARG.vErupCharge*.5+.05);assert.equal(h.state().anim,'ultRoar');
 }finally{h.cleanup();}
});
test('Eruption: the forest travels out both ways, Tangling and hoisting what it reaches in order (aircraft too), and not what is beyond vErupRange',async()=>{
 const h=await boot();try{
  const cx=cxOf(h),A=field(h,'tank',cx+160),B=field(h,'tank',cx-300),H=field(h,'helicopter',cx+450,150),Z=field(h,'tank',cx+SARG.vErupRange+400);
  const y0=unit(h,A).y,hp0=Object.fromEntries([A,B,H,Z].map(i=>[i,unit(h,i).hp])),pinned=(i:number)=>(unit(h,i)?.tangle??0)>0;h.step(1);go(h);
  until(h,()=>h.state().verdant.erupted);assert.ok(![A,B,H,Z].some(pinned),'the forest has not reached anyone yet');
  until(h,()=>h.state().verdant.front>=210);assert.ok(pinned(A)&&!pinned(B)&&!pinned(H),'only the nearest tank so far: it travels');assert.ok(unit(h,A).hp<=hp0[A]-SARG.vErupDamage);
  until(h,()=>unit(h,A).y<y0-SARG.vErupHoist*.6);
  until(h,()=>h.state().verdant.front>=520);assert.ok(!unit(h,H)||pinned(H),'the helicopter is snatched (or already shot down)');
  assert.ok(pinned(B),'the tank on the other side too (the forest runs both ways)');
  for(const i of [B,H])assert.ok(hp0[i]-(unit(h,i)?.hp??0)>=SARG.vErupDamage-1,'unit '+i+' took vErupDamage');
  assert.ok(unit(h,B)&&unit(h,B).tangle>0,'the far tank is pinned');
  until(h,()=>!h.state().verdant?.live);assert.equal(unit(h,Z)?.hp,hp0[Z],'out of range: untouched');assert.ok(!pinned(Z));
  assert.equal(h.state().ultimate,0,'none of it refilled the meter');
 }finally{h.cleanup();}
});
test('Eruption: every building it touches is Tangled and takes vErupBuildingDamage; a weakened one crumbles over vErupCrumble s',async()=>{
 const h=await boot();try{
  const cx=cxOf(h),bs=h.state().buildings;
  const near=bs.map((b:any,i:number)=>({b,i})).filter(({b}:any)=>b.hp>0&&Math.abs(b.x+b.w/2-cx)<SARG.vErupRange*.9);assert.ok(near.length>=3);
  const tough=near.find(({b}:any)=>b.hp>=700);assert.ok(tough,'a sturdy building in range');
  const weak=near.find(({b,i}:any)=>b.hp>=400&&b.hp<700&&i!==tough.i);assert.ok(weak);
  h.test().hitBuilding(weak.i,weak.b.hp-340);h.step(2);const w0=h.state().buildings[weak.i].hp,t0=h.state().buildings[tough.i].hp;
  go(h);until(h,()=>h.state().verdant.front>=SARG.vErupRange);
  const after=h.state().buildings;assert.ok(h.state().tangledBuildings>=near.length-2,'buildings in the path are wrapped');
  assert.ok(t0-after[tough.i].hp>=SARG.vErupBuildingDamage-1,`tough: ${t0} -> ${after[tough.i].hp}`);
  assert.ok(h.state().verdant.crumbling>=1,'the weakened one is crumbling');assert.ok(after[weak.i].hp<w0&&after[weak.i].hp>0,'not instantly');
  secs(h,SARG.vErupCrumble+.6);assert.equal(h.state().buildings[weak.i].hp,0,'it has come down');
 }finally{h.cleanup();}
});
test('Debris: vErupDebris pieces rain down (crates and buoys at S1, containers and a hull at S3) and the pieces land',async()=>{
 const kinds=async(stage:number)=>{const h=await boot(stage);try{go(h);until(h,()=>h.state().verdant.erupted);const d=h.state().verdant.debris;const n=d.wait+d.fall+d.done;secs(h,SARG.vErupRange/SARG.vErupSpeed+2);return {n,kinds:h.state().verdant.debris.kinds,done:h.state().verdant.debris.done,range:h.state().verdant.range};}finally{h.cleanup();}};
 const s1=await kinds(1),s3=await kinds(3);
 assert.equal(s1.n,SARG.vErupDebris);assert.deepEqual([...s1.kinds].sort(),['buoy','crate']);assert.ok(s1.done>=SARG.vErupDebris*.7);
 assert.equal(s3.n,SARG.vErupDebris);assert.ok(s3.kinds.includes('container')&&s3.kinds.includes('hull'));assert.ok(s3.range>s1.range,'range grows with sqrt stage scale');
});
test('Undertow: on the settle strip everything still Tangled is dragged to his feet, and stays Tangled for tangleSeconds',async()=>{
 const h=await boot();try{
  const cx=cxOf(h),far=cx+SARG.vErupRange+500,A=field(h,'tank',cx+200),B=field(h,'tank',cx-300),Z=field(h,'tank',far);h.step(1);
  go(h);until(h,()=>h.state().anim==='ultRoar'&&h.state().verdant.front>=SARG.vErupRange-40);let s=h.state();assert.ok(!s.verdant.undertow);
  assert.ok(unit(h,B)&&unit(h,B).tangle>0,'caught by the forest');const d0=Math.abs(unit(h,B).x-cx);assert.ok(d0>250&&Math.abs(unit(h,A).x-cx)>150,'and still hanging out where it caught him');
  until(h,()=>h.state().anim==='ultSettle');s=h.state();assert.ok(s.verdant.undertow);assert.equal(s.action,'UNDERTOW');
  until(h,()=>!h.state().verdant.live);s=h.state();
  for(const i of [A,B]){const u=unit(h,i);assert.ok(Math.abs(u.x-cx)<200,`unit ${i} at his feet: ${u.x-cx}`);assert.ok(u.tangle>0,'still pinned');}
  assert.ok(unit(h,A).x>cx&&unit(h,B).x<cx,'each pile on the side it came from');assert.ok(d0-Math.abs(unit(h,B).x-cx)>100,'dragged in');
  assert.equal(unit(h,A).y,unit(h,B).y,'back on the street');assert.ok(Math.abs(unit(h,Z).x-far)<200&&unit(h,Z).tangle===0,'the far one was not touched');
  secs(h,SARG.tangleSeconds+.3);assert.equal(unit(h,A).tangle,0,'then free');
 }finally{h.cleanup();}
});
test('Aftermath: the flood lingers vErupFloodSeconds, vErupSnares snares lie in it, and anchoring in the flood (not dry street) heals him',async()=>{
 const h=await boot();try{
  const cx=cxOf(h);go(h);h.test().shield(120);until(h,()=>!h.state().verdant.live);let s=h.state();assert.ok(!s.verdant.live);assert.ok(s.verdant.post>SARG.vErupFloodSeconds-.5);
  const sn=s.snares.filter((q:any)=>!q.hostile);assert.equal(sn.length,SARG.vErupSnares);
  for(const q of sn)assert.ok(q.x+q.w/2>=s.verdant.flood.x0&&q.x+q.w/2<=s.verdant.flood.x1,'inside the flood zone');
  assert.ok(sn.some((q:any)=>q.x<cx)&&sn.some((q:any)=>q.x>cx),'both sides');
  h.down('KeyS');const hp0=h.state().hp;secs(h,SARG.holdfastDelay+1.5);const hp1=h.state().hp;assert.ok(hp1>hp0,`anchored in the flood heals: ${hp0} -> ${hp1}`);
  h.up('KeyS');secs(h,SARG.vErupFloodSeconds);assert.equal(h.state().verdant,null,'the flood has drained');h.test().shield(120);
  h.down('KeyS');const hp2=h.state().hp;secs(h,SARG.holdfastDelay+1.5);assert.equal(h.state().hp,hp2,'dry again: armour only');
 }finally{h.release();h.cleanup();}
});
