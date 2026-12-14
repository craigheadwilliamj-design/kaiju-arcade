// Sydney rework, card 8: Bondi, the secret level (docs/SYD_REWORK.md; SURF in src/config.ts). Sets of waves wash up the beach and drag what they catch back,
// a rip pulls things out past the break, and the Icebergs pool's broken wall sends one sheet of water along the promenade.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {SURF} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const SYD=cityIndexOf('syd'),L=LEVELS[SYD],BONDI=L.findIndex(b=>b.name==='Bondi'),B=L[BONDI];
const boot=async()=>{const h=await bootCampaign(.75,{city:'syd'});h.test().goto(BONDI);h.step(30);h.test().shield(1e9);return h;};
const bd=(h:any)=>h.state().bondi;

test('the layout: a secret off Hyde Park\'s east exit that rejoins at Kings Cross; the beach, the surf band, the pool on the headland',()=>{
 assert.ok(B.secret);assert.equal(B.secretId,'bondi');assert.equal(L.find(b=>b.name==='Hyde Park and Oxford Street')!.exits!.east,'Bondi');assert.equal(B.after,'Kings Cross and Woolloomooloo');
 assert.ok(B.surf);assert.equal(B.water!.length,1);const [w0,w1]=B.water![0];assert.ok(B.icebergs!>w1,'the pool is on the headland past the surf');
 assert.ok(B.buildings.some(x=>x.label==='BONDI ICEBERGS'&&Math.abs(x.x-B.icebergs!)<2));assert.ok(!B.buildings.some(x=>x.x+x.w>w0-SURF.reach&&x.x<w1),'nothing on the beach the waves reach or in the surf');
 assert.equal(B.startStage,3);assert.equal(B.bloom,3);assert.equal(B.wind,1);
});

test('no other level picks up surf or icebergs',()=>{
 for(const [i,city] of LEVELS.entries())for(const b of city)for(const k of ['surf','icebergs'] as const)assert.equal(b[k]!==undefined,i===SYD&&b.name==='Bondi',`${CITIES[i].id} ${b.name}: ${k}`);
});

test('sets roll in on schedule: the first SURF.first s in, then every SURF.every s, SURF.waves waves each',async()=>{
 const h=await boot();try{h.step(Math.round(60*(SURF.first-.5)));assert.equal(bd(h).sets,0);h.step(60);assert.equal(bd(h).sets,1);
  h.step(Math.round(60*SURF.gap*(SURF.waves-1))+5);assert.equal(bd(h).waves.length+bd(h).queued,SURF.waves,'the whole set is in');assert.equal(bd(h).queued,0);
  h.step(Math.round(60*(SURF.every-SURF.gap*(SURF.waves-1))));assert.equal(bd(h).sets,2);
 }finally{h.release();h.cleanup();}
});

test('a wave carries a parked car and a squad up the beach and drags them back',async()=>{
 const h=await boot();try{const t=h.test(),[w0]=bd(h).band,x=w0+SURF.rip[0]-60;t.teleport(w0-SURF.reach-700);t.spawnVehicle('car',x);t.spawnUnit('police',x+60);h.step(5);
  const id=h.state().vehicles.find((v:any)=>v.kind==='car'&&Math.abs(v.x-x)<4).id,cx=()=>h.state().vehicles.find((v:any)=>v.id===id)?.x;const start=cx();
  t.surfSet();let west=start;for(let k=0;k<60*11;k++){h.step();const c=cx();if(c!==undefined)west=Math.min(west,c);}
  process.stderr.write(`# [surf] start ${start} furthest ${west} now ${cx()}\n`);
  assert.ok(start-west>200,`carried up the beach (${start-west} px)`);assert.ok(bd(h).carried>=2,'the car and the squad');
  for(let k=0;k<60*8;k++)h.step();assert.ok(cx()===undefined||cx()>west+150,'and dragged back (or out to sea)');
 }finally{h.release();h.cleanup();}
});

test('the rip on the wet sand pulls a car and a squad in it out into the surf, and they are lost',async()=>{
 const h=await boot();try{const t=h.test(),[w0]=bd(h).band,x=w0+(SURF.rip[0]+SURF.rip[1])/2;t.teleport(w0-SURF.reach-500);t.spawnVehicle('car',x-20);t.spawnUnit('police',x+30);t.teleport(w0-1400);h.step(2);
  const n0=h.state().vehicles.length;for(let k=0;k<60*12&&bd(h).ripped<2;k++)h.step();assert.equal(bd(h).ripped,2,'both lost at sea');assert.ok(h.state().vehicles.length<n0);
 }finally{h.release();h.cleanup();}
});

test('the kaiju is only pushed, never carried: a wave over it moves it at most SURF.push px/s',async()=>{
 const h=await boot();try{const t=h.test(),[w0]=bd(h).band;t.teleport(w0-300);h.step(10);const x0=h.state().x;t.surfSet();let most=0;
  for(let k=0;k<60*7;k++){h.step();most=Math.max(most,Math.abs(h.state().x-x0));}process.stderr.write(`# [push] ${most}\n`);
  assert.ok(most>10,'it felt the wave');assert.ok(most<SURF.push*3,'but was not carried');
 }finally{h.release();h.cleanup();}
});

test('the Icebergs pool: its broken wall sends one sheet east along the promenade, carrying a squad; once only',async()=>{
 const h=await boot();try{const t=h.test(),p=bd(h).pool;assert.ok(p);t.teleport(p.x-500);t.spawnUnit('police',p.x+p.w+60);h.step(5);
  t.breakPool();h.step(25);assert.ok(bd(h).poolBroken);assert.equal(bd(h).waves.filter((w:any)=>w.sheet).length,1,'one sheet');
  const ux=()=>h.state().military.filter((u:any)=>u.type==='police'&&u.x>p.x).map((u:any)=>u.x);const u0=Math.min(...ux());h.step(60*2);process.stderr.write(`# [sheet] ${u0} -> ${Math.min(...ux())}\n`);assert.ok(Math.min(...ux())>u0+200,'carried east');
  t.breakPool();h.step(60*4);assert.equal(bd(h).waves.filter((w:any)=>w.sheet).length,0,'spent; no second sheet');
 }finally{h.release();h.cleanup();}
});
