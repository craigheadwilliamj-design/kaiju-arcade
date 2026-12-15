// Sydney rework, card 6: Act 3 (docs/SYD_REWORK.md; KELP, SHELL in src/config.ts). Kings Cross and Woolloomooloo's kelp-wrapped buildings, Garden Island's
// naval gunfire and the tide turning when Fleet Base East falls. The in-game harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {KELP,SHELL} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
import {emptyPermanent,PERMANENT_KEY,CAMPAIGN,KAIJU} from '../src/campaign.ts';
const SYD=cityIndexOf('syd'),L=LEVELS[SYD],at=(n:string)=>L.findIndex(b=>b.name===n),CROSS=at('Kings Cross and Woolloomooloo'),GARDEN=at('Garden Island');
const boot=async(block:number)=>{const h=await bootCampaign(.75,{city:'syd'});h.test().goto(block);h.step(30);h.test().shield(1e9);return h;};
const s3=(h:any)=>h.state().syd3;
async function free(kaiju:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(SYD);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);h.test().shield(1e9);return h;}

test('the layouts: Kings Cross (the Cross sign, the fountain, the stairs, the finger wharf, kelp in Woolloomooloo); Garden Island (the basin, dry dock, crane, Fleet Base East, destroyers)',()=>{
 const c=L[CROSS],g=L[GARDEN];assert.equal(CROSS,6);assert.equal(GARDEN,7);
 assert.equal(c.bloom,3);assert.ok(c.snaresAuto);assert.ok(c.wharves&&c.water!.length===1);assert.ok(c.buildings.some(x=>x.label==='THE CROSS'));assert.ok(c.buildings.some(x=>x.deco==='fountain'));
 assert.ok(c.buildings.filter(x=>x.kelp).length>=3,'kelp in Woolloomooloo');assert.ok(c.ground!.some(([,y])=>y<0)||c.ground!.length>2,'the escarpment');
 assert.equal(g.kind,'stronghold');assert.equal(g.bloom,3);assert.equal(g.bloomOn,'target');assert.ok(g.gunfire);assert.equal(g.target!.art,'fleetbase');assert.equal(g.target!.label,'FLEET BASE EAST');
 assert.ok(g.warships!.every(w=>w[0]==='destroyer')&&g.warships!.length>=2);assert.ok(g.buildings.some(x=>x.label==='DRY DOCK')&&g.buildings.some(x=>x.label==='HAMMERHEAD CRANE'));assert.equal(g.water!.length,2);
 for(const b of [c,g])assert.equal(b.startStage,3);
});

test('no other level picks up kelp or gunfire',()=>{
 for(const [i,city] of LEVELS.entries())for(const b of city){assert.equal(b.gunfire!==undefined,i===SYD&&b.name==='Garden Island',`${CITIES[i].id} ${b.name}: gunfire`);
  assert.equal(b.buildings.some(x=>x.kelp),i===SYD&&b.name==='Kings Cross and Woolloomooloo',`${CITIES[i].id} ${b.name}: kelp`);}
});

test('a kelp building takes KELP.vuln more damage, and drops its ring of snares round its footprint when it falls (once)',async()=>{
 const h=await boot(CROSS);try{const t=h.test(),k=s3(h).kelp[0];t.teleport(k.x-300);h.step(5);
  // A shot: one cell, no splash (card 9e: a melee blow splashes over a chunked building's cells, so the HP it takes isn't the blow's damage; 8 so it fits in one cell).
  t.hitBuilding(k.i,8,false,'shot');h.step(2);const lost=k.max-s3(h).kelp[0].hp;assert.ok(Math.abs(lost-8*(1+KELP.vuln))<.6,`took ${lost} from an 8 hit`);
  const n0=h.state().bloom.neutral.length;t.hitBuilding(k.i,1e6);h.step(20);assert.equal(s3(h).kelpRings,1);
  const ring=h.state().bloom.neutral.slice(n0);assert.ok(ring.length>=KELP.ring-1&&ring.length<=KELP.ring,`a ring (${ring.length})`);
  assert.ok(ring.some((q:any)=>q.x<k.x)&&ring.some((q:any)=>q.x>k.x+k.w),'both sides of the footprint');
  h.step(60);assert.equal(s3(h).kelpRings,1,'once');
 }finally{h.release();h.cleanup();}
});

test('a strike: the marker where the kaiju stood, the shell SHELL.delay s later; it hurts a grounded kaiju and troops in the circle',async()=>{
 const h=await boot(GARDEN);try{const t=h.test();t.shield(0);const x0=h.state().x+40;t.spawnUnit('soldier',x0+70);t.spawnUnit('soldier',x0-110);t.navalStrike(x0);h.step(2);
  assert.equal(s3(h).strikes.length,1);assert.ok(Math.abs(s3(h).strikes[0].x-x0)<1);
  const hp=h.state().hp,u0=s3(h).shellHits.units;h.step(Math.round(60*SHELL.delay)-10);assert.equal(s3(h).shellsLanded,0,'not yet');
  h.step(20);assert.equal(s3(h).shellsLanded,1);assert.equal(s3(h).shellHits.kaiju,1);assert.ok(h.state().hp<hp);assert.ok(s3(h).shellHits.units>u0,'the troops in the circle');
 }finally{h.release();h.cleanup();}
});

test('a kaiju in the air when the shell lands takes nothing',async()=>{
 const h=await boot(GARDEN);try{const t=h.test();t.shield(0);const x0=h.state().x+40;t.navalStrike(x0);h.step(Math.round(60*SHELL.delay)-20);
  h.tap('Space');h.step(8);assert.equal(h.state().grounded,false);const hp=h.state().hp;h.step(16);assert.equal(s3(h).shellsLanded,1);assert.equal(s3(h).shellHits.kaiju,0);assert.ok(h.state().hp>=hp);
 }finally{h.release();h.cleanup();}
});

test('the destroyers call strikes on their own every SHELL.every s (first SHELL.first s in)',async()=>{
 const h=await boot(GARDEN);try{assert.ok(s3(h).destroyers>=2);let first=-1;for(let k=0;k<60*(SHELL.first+1);k++){h.step();if(first<0&&s3(h).strikes.length)first=k;}
  assert.ok(first>=0,'a strike came');h.step(60*SHELL.every);assert.ok(s3(h).shellsLanded>=1);
 }finally{h.release();h.cleanup();}
});

test('the tide turns: Fleet Base East falling sends the bloom to 4, once, and ends the gunfire',async()=>{
 const h=await boot(GARDEN);try{const t=h.test();assert.equal(h.state().bloom.bloomState,3);t.hitTarget(1e9);h.step(30);
  assert.equal(h.state().bloom.bloomState,4);assert.equal(h.state().bloom.bloomTurned,1);assert.ok(h.state().bloom.bloomRise>0,'the harbour rises');h.step(120);assert.equal(h.state().bloom.bloomTurned,1);
  const n=s3(h).shellsLanded+s3(h).strikes.length;h.step(Math.round(60*(SHELL.every+SHELL.delay+1)));assert.equal(s3(h).shellsLanded+s3(h).strikes.length,n,'and the gunfire stops: it was directed from the HQ');
 }finally{h.release();h.cleanup();}
});

test('a non-Myrmex run of each level loads, and the kit runs for it',async()=>{
 for(const [kaiju,block] of [['Mogurodon',CROSS],['Kaiban',GARDEN]] as const){const h=await free(kaiju,block);try{const s=h.state();assert.equal(s.level.name,L[block].name);assert.equal(s.activeKaiju,kaiju);
  if(block===CROSS){const k=s3(h).kelp[0];h.test().hitBuilding(k.i,1e6);h.step(20);assert.equal(s3(h).kelpRings,1);}
  else{h.test().navalStrike(s.x+40);h.step(Math.round(60*SHELL.delay)+10);assert.equal(s3(h).shellsLanded,1);}
 }finally{h.release();h.cleanup();}}
});
