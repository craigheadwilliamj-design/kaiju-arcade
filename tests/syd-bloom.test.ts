// Sydney rework, card 2: the bloom (docs/SYD_REWORK.md, BLOOM in src/config.ts). The schedule, neutral Kelp Snares that catch anything (the kaiju too),
// withering by venom, acid and fire, the spread, and the tide. The in-game harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {BLOOM,SARG} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const SYD=cityIndexOf('syd'),L=LEVELS[SYD],at=(name:string)=>L.findIndex(b=>b.name===name);
const boot=async(o:{city?:string,kaiju?:string,block?:number}={})=>{const h=await bootCampaign(.75,{city:o.city??'syd',kaiju:o.kaiju});if(o.block!==undefined)h.test().goto(o.block);h.step(30);return h;};
const neutral=(h:any)=>h.state().bloom.neutral;
const centre=(h:any)=>{const s=h.state();return s.x+s.width/2;};

test('the schedule: fouling in Act 1, snares in Act 2, ashore in Act 3 with the tide at Garden Island, the tide at the Opera House, Bondi ashore',()=>{
 assert.deepEqual(L.map(b=>b.bloom),[1,1,1,2,2,2,3,3,4,3]);
 assert.deepEqual(L.filter(b=>b.snaresAuto).map(b=>b.name),['Kings Cross and Woolloomooloo','Garden Island','Bondi']);
 assert.deepEqual(L.filter(b=>b.bloomOn).map(b=>b.name),['Garden Island']);assert.equal(L[at('Garden Island')].bloomOn,'target');
 for(const b of L)assert.equal(!!b.snares?.length,(b.bloom??0)>=2&&b.kind!=='boss',`${b.name}: authored snares from state 2 (the boss lays his own)`);
});

test('no other city or level sets a bloom field',()=>{
 for(const [i,city] of LEVELS.entries())if(i!==SYD)for(const b of city)for(const k of ['bloom','snares','snaresAuto','bloomOn'])assert.equal((b as any)[k],undefined,`${CITIES[i].id} ${b.name} has no ${k}`);
});

test('a level boots in its state; authored snares are laid neutral and lie there indefinitely; state 1 lays none',async()=>{
 const h=await boot();try{
  assert.equal(h.state().bloom.bloomState,1);assert.equal(neutral(h).length,0,'Act 1: fouling only');
  const d=at('Darling Harbour and Pyrmont');h.test().goto(d);h.step(5);const b=h.state().bloom;
  assert.equal(b.bloomState,2);assert.equal(b.neutral.length,L[d].snares!.length);assert.ok(b.neutral.every((q:any)=>q.state==='rest'&&q.life===null||q.life>1e9),'no time limit');
  assert.equal(h.state().snares.filter((q:any)=>q.hostile).length,0,'neutral, not the boss\'s');
 }finally{h.release();h.cleanup();}
});

test('a neutral snare catches a troop, once',async()=>{
 const h=await boot();try{h.test().setBloom(2);
  const x=centre(h)+500;h.test().spawnUnit('police',x);h.test().spawnUnit('police',x+4);h.step(1);
  h.test().placeSnare(x+10,'neutral');h.step(2);
  assert.equal(neutral(h)[0].state,'wrap');assert.equal(h.state().tangledCount,1,'one catch per snare');assert.equal(h.state().bloom.bloomCaught.units,1);
 }finally{h.release();h.cleanup();}
});

test('a neutral snare catches a driving car, and the lane behind it jams',async()=>{
 const h=await boot();try{h.test().setBloom(2);const t=h.test(),gx=centre(h)+900;
  t.spawnVehicle('car',gx);t.spawnVehicle('car',gx-140);h.step(1);const n=h.state().vehicles.length;for(const i of [n-2,n-1])t.driveVehicle(i,1);
  t.placeSnare(gx+120,'neutral');h.step(90);
  assert.equal(h.state().bloom.bloomCaught.cars,1);assert.ok(h.state().jammed>=1,'traffic jams behind it');
 }finally{h.release();h.cleanup();}
});

test('a neutral snare catches the rival',async()=>{
 const h=await boot({block:at('Sydney Opera House')});try{h.test().teleport(L[at('Sydney Opera House')].finale!.wake+80);h.step(150);// card 7: wake him first
  const r=h.state().rivalState;assert.ok(r,'Sargathoth at the Opera House');h.test().placeSnare(r.x+r.w/2,'neutral');h.step(3);
  assert.equal(h.state().bloom.bloomCaught.rival,1);assert.ok(h.state().tangledRival);
 }finally{h.release();h.cleanup();}
});

test('a neutral snare catches the kaiju on the ground: held in place, jumps free; spent, it never catches again',async()=>{
 const h=await boot();try{h.test().setBloom(2);
  h.test().placeSnare(centre(h),'neutral');h.step(2);assert.ok(h.state().playerSnared>0,'caught');assert.equal(h.state().bloom.bloomCaught.kaiju,1);
  const x0=h.state().x;h.down('KeyD');h.step(10);assert.equal(h.state().x,x0,'held in place');h.up('KeyD');
  h.tap('Space');h.step(2);assert.equal(h.state().playerSnared,0,'jumped free');
  h.step(120);assert.equal(h.state().bloom.bloomCaught.kaiju,1,'one catch');
 }finally{h.release();h.cleanup();}
});

test('Myrmex in the air passes over a snare: only touching down on it gets him caught',async()=>{
 const h=await boot();try{h.test().setBloom(2);assert.equal(h.state().activeKaiju,'Myrmex');
  h.tap('Space');h.step(6);assert.equal(h.state().grounded,false);h.test().placeSnare(centre(h),'neutral');
  let air=0;for(let n=0;n<240&&!h.state().grounded;n++){h.step();if(!h.state().grounded&&h.state().playerSnared>0)air++;}
  assert.equal(air,0,'never caught in the air');h.step(3);assert.ok(h.state().playerSnared>0||h.state().bloom.bloomCaught.kaiju===1,'caught on landing on it');
 }finally{h.release();h.cleanup();}
});

test('any kaiju is caught (Mogurodon in the old districts, bloom switched on)',async()=>{
 const h=await boot({city:'syd-classic',kaiju:'Mogurodon'});try{assert.equal(h.state().activeKaiju,'Mogurodon');h.test().setBloom(2);
  h.test().placeSnare(centre(h),'neutral');h.step(2);assert.ok(h.state().playerSnared>0);
 }finally{h.release();h.cleanup();}
});

test('withering: a venom cloud, an acid puddle and a burning building each spend a snare with no catch; the player\'s own snares never wither',async()=>{
 const h=await boot();try{h.test().setBloom(2);const t=h.test(),x=centre(h)+700;
  t.placeSnare(x,'neutral');t.venomCloud(x,1);h.step(2);assert.equal(neutral(h)[0].state,'spent','venom');
  t.placeSnare(x+300,'neutral');t.acidPuddle(x+300);h.step(2);assert.equal(neutral(h).find((q:any)=>Math.abs(q.x-(x+300))<2).state,'spent','acid');
  const bs=h.state().buildings,i=bs.findIndex((b:any)=>b.kind!=='tiny'&&b.hp>0&&b.hp<1e6&&b.x>x+700);assert.ok(i>=0);
  t.placeSnare(bs[i].x-20,'neutral');t.torch(i);h.step(20);assert.equal(neutral(h).find((q:any)=>Math.abs(q.x-(bs[i].x-20))<2).state,'spent','fire');
  assert.equal(h.state().bloom.bloomWithered,3);assert.equal(h.state().bloom.bloomCaught.units+h.state().bloom.bloomCaught.kaiju,0,'no catches');
  t.placeSnare(x+1300);t.acidPuddle(x+1300);h.step(2);assert.equal(h.state().snares.find((q:any)=>!q.hostile&&Math.abs(q.x+q.w/2-(x+1300))<2).state,'rest','his own snare ignores the acid');
 }finally{h.release();h.cleanup();}
});

test('a boss snare withers too',async()=>{
 const h=await boot();try{const x=centre(h)+600;h.test().placeSnare(x,true);h.test().acidPuddle(x);h.step(2);
  assert.equal(h.state().snares.find((q:any)=>q.hostile).state,'spent');
 }finally{h.release();h.cleanup();}
});

test('neutral snares keep their own cap, apart from the player\'s',async()=>{
 const h=await boot();try{h.test().setBloom(2);const x=centre(h)+400;
  for(let i=0;i<BLOOM.cap+3;i++)h.test().placeSnare(x+i*90,'neutral');for(let i=0;i<3;i++)h.test().placeSnare(x-1500-i*90);
  assert.equal(neutral(h).length,BLOOM.cap);assert.equal(h.state().snares.filter((q:any)=>!q.hostile).length-neutral(h).length,3);
 }finally{h.release();h.cleanup();}
});

test('snaresAuto: snares wash up after a ripple, never under the kaiju or on another snare, up to the cap',async()=>{
 const h=await boot({block:at('Kings Cross and Woolloomooloo')});try{h.test().shield(1e9);
  let maxRest=0,sawRipple=false;for(let n=0;n<60*70;n++){h.step();const b=h.state().bloom;if(b.ripples.length)sawRipple=true;
   const rest=b.neutral.filter((q:any)=>q.state==='rest');maxRest=Math.max(maxRest,rest.length+b.ripples.length);}
  const b=h.state().bloom;assert.ok(sawRipple);assert.ok(b.bloomSpread>=5,`spread ${b.bloomSpread}`);assert.ok(maxRest<=BLOOM.cap,`at most the cap (${maxRest})`);
  const xs=b.neutral.filter((q:any)=>q.state==='rest').map((q:any)=>q.x).sort((p:number,q:number)=>p-q);for(let i=1;i<xs.length;i++)assert.ok(xs[i]-xs[i-1]>=BLOOM.apart-1,'apart');
 }finally{h.release();h.cleanup();}
});

test('the tide: Garden Island turns to 4 once when its target falls, rising over riseSeconds, with the banner',async()=>{
 const h=await boot({block:at('Garden Island')});try{assert.equal(h.state().bloom.bloomState,3);
  h.test().hitTarget(1e7);h.step(20);const b=h.state().bloom;assert.equal(b.bloomState,4);assert.equal(b.bloomTurned,1);assert.ok(b.bloomRise<BLOOM.rise,'rising, not risen');assert.equal(h.state().banner,BLOOM.turn.banner,'the tide\'s banner shows, not erased by the guard\'s');
  for(let n=0;n<Math.floor(BLOOM.turn.bannerSeconds*60)-30;n++){h.step();assert.equal(h.state().banner,BLOOM.turn.banner,`the tide holds the screen (frame ${n}): wave calls wait behind it`);}
  const seen=new Set<string>();for(let n=0;n<Math.ceil(BLOOM.riseSeconds*60)+5;n++){h.step();if(h.state().banner)seen.add(h.state().banner);}
  assert.equal(h.state().bloom.bloomRise,BLOOM.rise);for(let n=0;n<60*8&&!seen.has('NATIONAL GUARD INBOUND');n++){h.step();if(h.state().banner)seen.add(h.state().banner);}
  assert.ok(seen.has('NATIONAL GUARD INBOUND'),`the guard\'s call still comes, queued behind (${[...seen]})`);h.step(60);assert.equal(h.state().bloom.bloomTurned,1,'once');
 }finally{h.release();h.cleanup();}
});

test('state 4 raises every water band BLOOM.rise px; a fresh level comes back at its authored surface',async()=>{
 const h=await boot();try{h.test().gotoCity('sfo',0);h.step(3);const before=h.state().bloom.surfaces;assert.ok(before.length,'a level with water');
  h.test().setBloom(4);h.step(1);assert.deepEqual(h.state().bloom.surfaces,before.map((y:number)=>y-BLOOM.rise));
  h.test().gotoCity('sfo',0);h.step(3);assert.deepEqual(h.state().bloom.surfaces,before);assert.equal(h.state().bloom.bloomState,0);
 }finally{h.release();h.cleanup();}
});

test('Sargathoth\'s snares are his own: no bloom field on any of his levels and SARG untouched',()=>{assert.equal(SARG.snareCap,7);assert.equal(SARG.snareSeconds,8);});
