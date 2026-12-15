// HKG rework card 10: the secret Cheung Chau (docs/HKG_REWORK.md; BUNS, PIU_SIK in src/config.ts). Bun towers on the festival ground: brought down (reeled, or
// any other way) they spill their buns once, and the buns roll down the lanes and bowl the police over. The piu sik parade: floats roll west down the island
// on a schedule with a crew riding on each; the kaiju can ride one (boarding pitches the crew off) and wreck one.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {BUNS,PIU_SIK} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {setTerrain,groundAt} from '../src/terrain.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),levels=LEVELS[HKG],CC='Cheung Chau',cc=levels.find(b=>b.name===CC)!;
async function level(){const h=await bootCampaign(.75,{city:'nyc',kaiju:'Sargathoth'});h.test().gotoCity('hkg',levels.indexOf(cc));h.step(30);h.test().clearUnits();h.test().clearCars();h.test().shield(999);return h;}
const tapKey=(h:any,k:string)=>{h.down(k);h.step(2);h.up(k);};
const face=(h:any,f:number)=>{if(h.state().face!==f){tapKey(h,f>0?'KeyD':'KeyA');h.step(20);}};

test('data: Cheung Chau has three bun towers up on the festival ground and the parade route down the island; nowhere else has either',()=>{
 assert.equal(cc.secret,true);assert.equal(cc.blackout,1);assert.equal(cc.buns?.length,3);
 const towers=cc.buildings.filter(b=>b.deco==='buns');assert.deepEqual(towers.map(b=>b.x),cc.buns);
 setTerrain(cc.ground!,cc.water);for(const b of towers)assert.ok(groundAt(b.x)<groundAt(cc.parade![1])-30,'the festival ground stands above the lanes');
 const [x0,x1]=cc.parade!;assert.ok(x0>x1,'the parade runs west');assert.ok(x1>cc.water![0][1],'and stops at the harbour');setTerrain(null);
 LEVELS.forEach((c,ci)=>{for(const b of c){if(ci===HKG&&b.name===CC)continue;assert.equal(b.buns,undefined,`${CITIES[ci].id} ${b.name}`);assert.equal(b.parade,undefined);
  assert.ok(!b.buildings.some(y=>y.deco==='buns'),`${b.name} has no bun tower`);}});
});

test('real loop: reeling a bun tower brings it down toward him, and its buns roll off that way and bowl the police over',async()=>{
 const h=await level();
 try{let s=h.state();const t=s.cc.towers[0];h.test().teleport(t.x-450);h.step(20);face(h,1);
  tapKey(h,'KeyL');for(let n=0;n<60&&h.state().line?.phase==='out';n++)h.step();s=h.state();assert.equal(s.line?.target,'building');assert.equal(s.line.tx,t.x,'latched the bun tower');
  const behind=s.x-200;h.test().spawnUnit('police',behind);h.step(1);
  tapKey(h,'KeyL');h.step(3);s=h.state();assert.ok(s.cc.towers[0].spilled,'the buns spill');assert.equal(s.cc.towersSpilled,1);assert.equal(s.cc.bunsOut,BUNS.count);
  assert.ok(s.cc.buns.every((q:any)=>q.vx<0),'they roll off toward him');assert.ok(!s.cc.towers[1].spilled&&!s.cc.towers[2].spilled,'the other towers stand');
  for(let n=0;n<240&&h.state().cc.bowled===0;n++)h.step();s=h.state();
  assert.ok(s.cc.bowled>=1,'a bun bowls the police over');
  h.step(120);s=h.state();assert.ok(s.cc.towers[0].topple>0||s.cc.towers[0].hp<=0,'the tower is down');
  h.step(60);assert.equal(h.state().cc.towersSpilled,1,'a tower spills only once');
 }finally{h.close?.();}
});

test('real loop: a bun tower knocked down any other way spills too, and the buns speed up going down the lane off the festival ground',async()=>{
 const h=await level();
 try{let s=h.state();const i=s.buildings.findIndex((b:any)=>b.deco==='buns'&&b.x===s.cc.towers[0].x);h.test().teleport(s.cc.towers[0].x+700);h.step(10);
  h.test().hitBuilding(i,1e6);for(let n=0;n<60&&!h.state().cc.towers[0].spilled;n++)h.step();s=h.state();assert.ok(s.cc.towers[0].spilled);assert.ok(s.cc.buns.length>0);const dir=Math.sign(s.cc.buns[0].vx);
  // Each bun slows on the flat; once it runs off the edge of the festival ground it picks up speed down the slope. The lead bun (furthest along) is
  // the one followed: the first one out is the slowest, and on chunked buildings (card 9f) the rubble no longer kicks it on, so it stops short of the edge.
  let flat=Infinity,slope=0;for(let n=0;n<900&&h.state().cc.buns.length;n++){h.step();const q=h.state().cc.buns.reduce((a:any,b:any)=>(b.x-a.x)*dir>0?b:a);if(!q)break;const p=h.state(),g=p.ground(q.x+dir*8)-p.ground(q.x);
   if(Math.abs(g)<.01)flat=Math.min(flat,Math.abs(q.vx));else if(g>0)slope=Math.max(slope,Math.abs(q.vx));}
  assert.ok(slope>flat,`faster downhill (${slope.toFixed(0)}) than at its slowest on the flat (${flat.toFixed(0)})`);
 }finally{h.close?.();}
});

test('real loop: the parade rolls west with its crew riding on the float; nothing on the level spawns it but the schedule',async()=>{
 const h=await level();
 try{let s=h.state();assert.equal(s.cc.floats.length,0);for(let n=0;n<Math.ceil(PIU_SIK.first*60)+10&&!h.state().cc.floats.length;n++)h.step();s=h.state();
  assert.equal(s.cc.floats.length,1,'the first float sets off');const f0=s.cc.floats[0];assert.equal(f0.dir,-1);assert.equal(f0.crew.length,PIU_SIK.crew);
  h.step(120);s=h.state();const f=s.cc.floats[0];assert.ok(f.x<f0.x-PIU_SIK.speed*1.5,'it rolls west');
  assert.equal(f.crew.length,PIU_SIK.crew);for(const u of f.crew){assert.ok(u.x>=f.x-1&&u.x+u.w<=f.x+f.w+1,'the crew stand on the deck');assert.ok(Math.abs(u.y+u.h-f.top)<2,'riding on top');}
 }finally{h.close?.();}
});

test('real loop: jumping onto a float pitches its crew off and it carries him west; a float can be smashed, and its crew spills out',async()=>{
 const h=await level();
 try{let s=h.state();h.test().paradeNow();h.test().teleport(s.cc.towers[2].x+700);h.step(1);
  for(let n=0;n<3000;n++){h.step();s=h.state();const g=s.cc.floats[0];if(g.x+g.w/2<s.x+s.width/2+40)break;}
  tapKey(h,'Space');for(let n=0;n<90&&h.state().cc.riding<0;n++)h.step();s=h.state();
  assert.equal(s.cc.riding,0,'riding');assert.equal(s.cc.boarded,1);assert.equal(s.cc.floats[0].crew.length,0,'the crew are off the deck (pitched off, or crushed under him)');
  const x0=s.x;h.step(120);s=h.state();assert.equal(s.cc.riding,0);assert.ok(s.x<x0-PIU_SIK.speed*1.5,'carried west');assert.ok(Math.abs(s.y+s.height-s.cc.floats[0].top)<2);
  // Off, and smash the next one.
  h.test().teleport(s.cc.towers[2].x+500);h.step(10);const k=h.test().paradeNow();s=h.state();const f=s.cc.floats[k];
  h.test().teleport(f.x-s.width-10);h.step(5);face(h,1);
  for(let n=0;n<40&&h.state().cc.wrecked===0;n++){const g=h.state().cc.floats.at(-1),p=h.state();if(g&&g.x>p.x+p.width+20)h.test().teleport(g.x-p.width-10);tapKey(h,'KeyK');h.step(50);}
  s=h.state();assert.equal(s.cc.wrecked,1,'the float is wrecked');
 }finally{h.close?.();}
});
