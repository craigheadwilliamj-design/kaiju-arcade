// HKG rework card 2b: water gates (docs/HKG_REWORK.md). Since every kaiju swims (card 2), over-your-head water no longer keeps a Stage 2 out of
// the branch levels' far shores, so two opt-in BlockDef fields put the gate back: `ebb` (a current no swimmer beats: San Francisco's bay) and
// `booms` (a barrier only a Heavy thrown on your feet in the water breaks: the Central Park Reservoir, the Chapultepec lake). Numbers in EBB / BOOM.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {EBB,BOOM,SWIM,WATER,MOVE as MV,CONFIG as C} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {setTerrain} from '../src/terrain.ts';
import {bandAt} from '../src/water.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const sc=(v:number)=>Math.round(v*C.cityScale);
const BODY=(stage:number)=>C.playerHeight*[1,1.4,2.8][stage-1];
const level=(city:string,name:string)=>{const i=LEVELS[cityIndexOf(city)].findIndex(b=>b.name===name);assert.ok(i>=0,name);return {i,b:LEVELS[cityIndexOf(city)][i]};};
const WHARF=level('sfo',"Fisherman's Wharf"),PARK=level('nyc','Central Park'),CHAP=level('mex','Chapultepec');
async function boot(city:string,i:number,kaiju:string,x:number,stage=2){const h=await bootCampaign(.75,{city:'nyc',kaiju});h.test().gotoCity(city,i);h.step(5);assert.equal(h.state().kaiju??kaiju,kaiju);
 if(stage!==h.state().stage)h.test().growTo(stage);h.test().shield(1e9);h.test().teleport(x);h.step(40);return h;}
const face=(h:any,f:number)=>{if(h.state().face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}};
const heavy=(h:any,n:number)=>{for(let k=0;k<n*40&&k<400;k++){const s=h.state();if(s.canAct&&s.cooldown<=0&&!s.charging)h.tap('KeyK');h.step(6);}};

test('data: opt-in; the ebb covers the Wharf bay and the cutter; one barrier each mid-Reservoir and mid-lake, over a Stage 2 head and wading at Stage 3',()=>{
 const users=LEVELS.flat().filter(b=>b.ebb||b.booms).map(b=>b.name).sort();
 assert.deepEqual(users,['Central Park','Chapultepec',"Fisherman's Wharf"],'only the three gated branch levels use them');
 const W=WHARF.b;assert.equal(W.ebb!.length,1);const [a,z,dir]=W.ebb![0];assert.equal(dir,-1,'back toward the shore');
 assert.ok(a<=W.target!.x&&z>=W.water![2][1]-1,'from the bay\'s drop-off past the cutter to the map\'s end');
 setTerrain(W.ground!,W.water!);assert.equal(bandAt(a+5,BODY(2)),'deep');assert.equal(bandAt(W.target!.x,BODY(3)),'wading','Stage 3 still wades to the cutter');setTerrain(null);
 for(const {b} of [PARK,CHAP]){assert.equal(b.booms!.length,1);const [x]=b.booms![0];setTerrain(b.ground!,b.water!);
  assert.equal(bandAt(x,BODY(2)),'deep');assert.equal(bandAt(x,BODY(3)),'wading');
  // No Stage 2 footing within a Heavy's reach (C.meleeReach + 20, x the stage scale, twice over for the body).
  const reach=(C.meleeReach+20)*1.4*2+C.playerWidth*1.4;for(let d=-reach;d<=reach;d+=4)assert.equal(bandAt(x+d,BODY(2)),'deep',`${b.name}: deep ${Math.round(d)} px from the barrier`);
  setTerrain(null);}
});

test('config: the ebb outpaces every swimmer and the seabed; a barrier is over a Stage 2 breach and a Stage 3 wading jump',()=>{
 assert.ok(EBB.push>Math.max(SWIM.speed,...Object.values(SWIM.speeds),SWIM.seabedSpeed,WATER.wadeSlow)+.2);
 const v=(stage:number)=>C.jumpVelocity*[1,1.4,2.8][stage-1]**MV.jumpStageExp,apex=(vy:number)=>vy*vy/(2*C.gravity);
 assert.ok(BOOM.height>apex(v(2)*SWIM.breach)-SWIM.sink*BODY(2)+30,'a breach never clears it');
 assert.ok(BOOM.height>apex(v(3)*WATER.wadeJump)-90,'nor does a Stage 3 jump from the bed');
});

test('real loop: in the Wharf bay a Stage 2 swimmer is carried back to the shore, never reaching the cutter',async()=>{
 const W=WHARF.b,x0=sc(6000);const h=await boot('sfo',WHARF.i,'Mogurodon',x0);
 try{let s=h.state();assert.equal(s.swimming,true);assert.ok(s.ebb<0,'the ebb has it');h.down('KeyD');let far=s.x;
  for(let n=0;n<60*6;n++){h.step();far=Math.max(far,h.state().x);}h.release();s=h.state();
  assert.ok(s.x<x0-sc(150),`swimming east, it still goes west (${Math.round(x0)} -> ${Math.round(s.x)})`);assert.ok(far<W.target!.x-sc(200),'nowhere near the cutter');
  assert.equal(s.drowning,null);
 }finally{h.release();h.cleanup();}
});

test('real loop: Sargathoth on the Wharf seabed is carried back too; a Stage 3 wades the bay untouched',async()=>{
 const x0=sc(6000);let h=await boot('sfo',WHARF.i,'Sargathoth',x0);
 try{let s=h.state();assert.equal(s.seabed,true);h.down('KeyD');h.step(60*4);h.release();s=h.state();assert.ok(s.x<x0,`the bed walker loses ground (${Math.round(x0)} -> ${Math.round(s.x)})`);}finally{h.release();h.cleanup();}
 h=await boot('sfo',WHARF.i,'Mogurodon',x0,3);
 try{let s=h.state();assert.equal(s.band,'wading');assert.equal(s.ebb,0);h.down('KeyD');h.step(60*2);h.release();s=h.state();assert.ok(s.x>x0+sc(100),'walks east');}finally{h.release();h.cleanup();}
});

for(const [lv,city,kind] of [[PARK,'nyc','fence'],[CHAP,'mex','boom']] as const){
 test(`real loop: ${lv.b.name}'s ${kind} stops a Stage 2 swimmer, who can't break it; a wading Stage 3 Heavies it down and walks on`,async()=>{
  const bx=lv.b.booms![0][0];let h=await boot(city,lv.i,'Mogurodon',bx-sc(260));
  try{let s=h.state();assert.equal(s.swimming,true);assert.equal(s.booms[0].kind,kind);h.down('KeyD');h.step(60*6);h.release();s=h.state();
   assert.ok(s.x+s.width<=bx,'held on the near side');assert.ok(s.boomStats.blocked>0);
   // A breach at the barrier doesn't clear it.
   face(h,1);for(let k=0;k<4;k++){h.down('KeyD');h.tap('Space');h.step(60);}h.release();s=h.state();assert.ok(s.x+s.width<=bx,'a breach doesn\'t get over');
   heavy(h,3);s=h.state();assert.equal(s.booms[0].hits,0,'a swimmer can\'t Heavy it');assert.equal(s.booms[0].down,false);
  }finally{h.release();h.cleanup();}
  // Sargathoth on the bed: under the swim rules, but no footing for a Heavy.
  h=await boot(city,lv.i,'Sargathoth',bx-sc(120));
  try{let s=h.state();assert.equal(s.seabed,true);face(h,1);h.down('KeyD');h.step(60*3);h.release();s=h.state();assert.ok(s.x+s.width<=bx,'the bed walker is held too');
   face(h,1);heavy(h,3);assert.equal(h.state().booms[0].down,false,'and can\'t break it');
  }finally{h.release();h.cleanup();}
  h=await boot(city,lv.i,'Mogurodon',bx-sc(180),3);
  try{let s=h.state();assert.equal(s.band,'wading');h.down('KeyD');h.step(60*3);h.release();s=h.state();assert.ok(s.x+s.width<=bx,'a Stage 3 is stopped too, until');
   face(h,1);heavy(h,BOOM.hits);s=h.state();assert.equal(s.booms[0].down,true,'two Heavies tear it down');assert.equal(s.boomStats.broken,1);
   h.down('KeyD');h.step(60*3);h.release();assert.ok(h.state().x>bx,'and it walks on through');
  }finally{h.release();h.cleanup();}
 });
}

test('real loop: wet wings: a swimming Myrmex gets no wing beats, so his breach doesn\'t clear a barrier; back on dry ground his wings work again',async()=>{
 const bx=PARK.b.booms![0][0];const h=await boot('nyc',PARK.i,'Myrmex',bx-sc(200));
 try{let s=h.state();assert.equal(s.swimming,true);assert.equal(s.wetWings,true);
  let top=s.y+s.height;face(h,1);h.down('KeyD');for(let k=0;k<4;k++){h.tap('Space');h.step(8);for(let b=0;b<3;b++){h.tap('Space');h.step(10);top=Math.min(top,h.state().y+h.state().height);}h.step(40);}h.release();s=h.state();
  assert.ok(s.x+s.width<=bx,'still on the near side');assert.ok(top>s.booms[0].box.y,`never got above the barrier (feet at best ${Math.round(top)}, top ${Math.round(s.booms[0].box.y)})`);
  // Out on the street, dry: the wing beat is back.
  h.test().teleport(PARK.b.start!);h.step(30);s=h.state();assert.equal(s.wetWings,false);h.tap('Space');h.step(15);const y0=h.state().vy;h.tap('Space');h.step(1);assert.ok(h.state().vy<Math.min(0,y0)-50,'a wing beat lifts him');
 }finally{h.release();h.cleanup();}
});
