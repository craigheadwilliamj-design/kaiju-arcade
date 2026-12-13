// Tokyo rework, card 7: Act 3 levels 7 and 8 (docs/TYO_REWORK.md; TYO3 in src/config.ts). Asakusa and the Sumida: Sensō-ji's pagoda, the river and
// the Azumabashi bridge, and the Skytree (`mast`): stood on its deck the Fission Beam passes through buildings, swings down further and reaches further,
// the targeting laser can't be broken and the helicopters come. Ichigaya: the floodway under the road (armour up its ramps until a slam or a third pound
// breaks in and the water washes the trench) and the Defense Ministry (art 'ichigaya').
import {test} from 'node:test';import assert from 'node:assert/strict';
import {TYO3,COMBAT as B} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO],L=(n:string)=>levels.find(b=>b.name===n)!;
async function level(name:string){const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity('tyo',levels.findIndex(b=>b.name===name));h.step(5);h.test().clearUnits();return h;}
const t3=(h:any)=>h.state().tyo3;

test('data: Asakusa has the pagoda, the Sumida with its bridge and nothing in it, and the Skytree with a deck; Ichigaya has the floodway under an open road and the ministry',()=>{
 const a=L('Asakusa and the Sumida');assert.ok(a.mast);const st=a.buildings.find(b=>b.label==='SKYTREE')!,pg=a.buildings.find(b=>b.label==='SENSŌ-JI')!;
 assert.equal(st.shape,'skytree');assert.equal(pg.shape,'pagoda');assert.ok(pg.x<a.water![0][0]&&st.x>a.water![0][1],'the temple on this bank, the tower on the far one');
 const deck=st.parts!.find(p=>Math.abs(p.top-st.h*TYO3.mast.deck)<2)!;assert.ok(deck&&deck.w>=100,'a deck a body can stand on');
 const [w0,w1]=a.water![0];assert.ok(a.bridge!.x0<w0&&a.bridge!.x1>w1);assert.ok(!a.buildings.some(b=>b.x+b.w>w0&&b.x<w1),'nothing in the river');
 const i=L('Ichigaya'),[f0,f1]=i.floodway!;assert.ok(f1-f0>1000);assert.ok(!i.buildings.some(b=>b.kind!=='tiny'&&b.x+b.w>f0&&b.x<f1),'an open road over it');
 assert.equal(i.target!.art,'ichigaya');assert.ok(i.target!.x>f1);assert.ok(i.launch,'the launch stays');
 for(const b of LEVELS.flat()){if(b!==a)assert.equal(b.mast,undefined);if(b!==i)assert.equal(b.floodway,undefined);}
});

test('the Skytree: up on the deck the beam goes through every building in its line, swings down past the street limit, and the helicopters come',async()=>{
 const h=await level('Asakusa and the Sumida');
 try{assert.ok(h.test().mastTop());h.step(20);let s=h.state();assert.ok(s.grounded,'stands on the deck');assert.ok(t3(h).mast.on&&t3(h).mast.up);assert.equal(s.banner,'ON THE SKYTREE');
  const hp0=s.buildingHP.slice();// A full charge (the longest burst), then S sweeps it down the whole time it fires.
  h.down('KeyL');h.step(90);h.up('KeyL');h.down('KeyS');let low=0;for(let n=0;n<200;n++){h.step();low=Math.min(low,h.state().jetAngle);}h.up('KeyS');
  s=h.state();assert.ok(low<-B.beamDown,`swung down past ${B.beamDown} (${low})`);
  const hurt=s.buildingHP.filter((v:number,k:number)=>v<hp0[k]&&s.buildings[k].label!=='SKYTREE'&&s.buildings[k].kind!=='tiny').length;
  assert.ok(t3(h).stats.beamThrough>0&&hurt>=2,`through more than one building (${hurt})`);
  for(let n=0;n<60*TYO3.mast.heliEvery*2;n++)h.step();assert.ok(t3(h).stats.mastHelis>=2,'helicopters');assert.ok(t3(h).mast.helis<=TYO3.mast.helis);
  assert.ok(s.militaryUnits.some((u:any)=>u.type==='helicopter')||h.state().militaryUnits.some((u:any)=>u.type==='helicopter'));
 }finally{h.release();h.cleanup();}
});

test('the Skytree: off the deck nothing changes (the beam stops at the first building, no helicopters of its own)',async()=>{
 const h=await level('Asakusa and the Sumida');
 try{h.step(40);assert.equal(t3(h).mast.on,false);for(let n=0;n<60*TYO3.mast.heliEvery+30;n++)h.step();assert.equal(t3(h).stats.mastHelis,0);assert.equal(t3(h).stats.mastClimbs,0);
 }finally{h.release();h.cleanup();}
});

test('the floodway: armour comes up the far ramp; a slam on the road breaks in, the water washes the trench and the ramps stop',async()=>{
 const h=await level('Ichigaya');
 try{const [f0,f1]=L('Ichigaya').floodway!;h.test().teleport(f0+200);h.step(40);h.test().clearUnits();h.test().floodwayNow();h.step(2);
  let s=h.state();assert.equal(t3(h).stats.ramps,1);const u=s.militaryUnits.at(-1);assert.ok(['tank','walker'].includes(u.type));assert.ok(u.x>f1-200,'up the far ramp');
  // A tank in the trench's path, then the break.
  h.test().spawnUnit('tank',f0+520);h.step(2);const before=h.state().militaryUnits.find((v:any)=>v.type==='tank'&&Math.abs(v.x-(f0+520))<40);assert.ok(before);
  assert.ok(h.test().breakFloodway(f0+480));h.step(20);assert.ok(t3(h).floodway.broken);const [a,z]=t3(h).floodway.trench;assert.ok(z-a>300);
  assert.ok(h.state().pits.some((p:any)=>p.x0<=a+1&&p.x1>=z-1),'the street caves in');
  for(let n=0;n<60*2;n++)h.step();assert.ok(t3(h).stats.washed>=1,'washed');
  const ramps=t3(h).stats.ramps;h.test().floodwayNow();for(let n=0;n<60*TYO3.floodway.every+30;n++)h.step();assert.equal(t3(h).stats.ramps,ramps,'the ramps are flooded');
  assert.equal(h.test().breakFloodway(f0+900),false,'it breaks once');
 }finally{h.release();h.cleanup();}
});

test('the floodway: a slam landing on the road over it breaks in',async()=>{
 const h=await level('Ichigaya');
 try{const [f0]=L('Ichigaya').floodway!;h.test().teleport(f0+500);h.step(40);
  h.tap('Space');h.step(14);h.tap('KeyS');for(let n=0;n<90&&!t3(h).floodway.broken;n++)h.step();assert.ok(t3(h).floodway.broken,'the slam broke it');assert.equal(h.state().banner,'THE FLOODWAY BREAKS');
 }finally{h.release();h.cleanup();}
});
