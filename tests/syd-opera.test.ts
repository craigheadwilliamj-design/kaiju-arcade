// Sydney rework, card 7: the Opera House (docs/SYD_REWORK.md; OPERA in src/config.ts). The finale's tide (`finale.tide`) and its break rule (`finale.holdfast`):
// a break needs his health at or under its fraction and a holdfast torn since the last break, in either order. The in-game harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {OPERA,CONFIG as C} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
import {emptyPermanent,PERMANENT_KEY,CAMPAIGN,KAIJU} from '../src/campaign.ts';
const SYD=cityIndexOf('syd'),L=LEVELS[SYD],OP=L.findIndex(b=>b.name==='Sydney Opera House'),B=L[OP],sc=(n:number)=>Math.round(n*C.cityScale);
const td=(h:any)=>h.state().tide,rv=(h:any)=>h.state().rivalState;
// Into the arena past the wake, and wait for him to come up.
async function wake(h:any){const t=h.test();t.teleport(sc(OPERA.wake)+80);h.step(Math.round(60*(OPERA.emerge+.6)));assert.ok(td(h).woke);t.sargWet(false);return t;}
const boot=async()=>{const h=await bootCampaign(.75,{city:'syd'});h.test().goto(OP);h.step(30);h.test().shield(1e9);return h;};
async function free(kaiju:string){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(SYD);h.node('#free-boss').value='Sargathoth';h.node('#free-block').value=String(OP);h.click('#free-start');h.step(20);h.test().shield(1e9);return h;}
// Health to just under a fraction, through the real damage path (the floor applies). Never while he is anchored: a big hit then tears the holdfast, which counts.
const unanchored=(h:any)=>{for(let k=0;k<60*8&&rv(h).anchor>0;k++)h.step();};
const hurtTo=(h:any,f:number)=>{unanchored(h);const r=rv(h);h.test().hurtRival(Math.max(0,r.hp-(f-.02)*r.maxHP));h.step(2);};

test('the level: the Garden terrace, the stairs down, the forecourt, the steps, three sails, the harbour; the finale opts in to tide and holdfast',()=>{
 assert.equal(B.kind,'boss');assert.equal(B.bloom,4);assert.ok(B.finale!.tide&&B.finale!.holdfast);assert.deepEqual(B.finale!.breaks,OPERA.breaks);assert.equal(B.finale!.wake,sc(OPERA.wake));
 assert.equal(B.water!.length,1);assert.equal(B.water![0][0],sc(OPERA.waterFrom));
 const y=(x:number)=>{const g=B.ground!;for(let i=1;i<g.length;i++)if(x<=g[i][0]){const [x0,y0]=g[i-1],[x1,y1]=g[i];return y0+(y1-y0)*(x-x0)/(x1-x0);}return g[g.length-1][1];};
 const G=C.ground,up=(x:number)=>G-y(sc(x));
 assert.ok(up(1000)>OPERA.tide[2],'the Garden stays above the last tide step');assert.equal(Math.round(up(3000)),0,'the forecourt is street level');
 assert.ok(up(OPERA.sails[1][0]+100)>OPERA.tide[2],'the tall sail stays dry');assert.ok(up(OPERA.sails[0][0]+100)<OPERA.tide[2]&&up(OPERA.sails[0][0]+100)>OPERA.tide[1],'the low sails go under only at the last step');
 assert.ok(up(5500)<0,'the harbour off the end');
});

test('no other finale picks up tide or holdfast; the Azteca flood is unchanged',()=>{
 for(const [i,city] of LEVELS.entries())for(const b of city)for(const k of ['tide','holdfast'] as const)assert.equal(!!(b.finale as any)?.[k],i===SYD&&b.name==='Sydney Opera House',`${CITIES[i].id} ${b.name}: ${k}`);
 const az=LEVELS[cityIndexOf('mex')].find(b=>b.name==='Estadio Azteca')!;assert.ok(az.finale!.flood);
});

test('the wake: he comes up out of the harbour at the top of the stairs, and the army stands down',async()=>{
 const h=await boot();try{assert.equal(td(h).woke,false);assert.ok(h.state().rival);await wake(h);assert.ok(td(h).stoodDown);assert.equal(td(h).emerge,0);
  assert.ok(Math.abs(rv(h).x+rv(h).w/2-sc(OPERA.x))<300,'on the forecourt');
 }finally{h.release();h.cleanup();}
});

test('health alone never breaks: it stops at the floor until a tear; the tear then breaks it',async()=>{
 const h=await boot();try{const t=await wake(h);hurtTo(h,OPERA.breaks[0]);h.step(20);assert.equal(td(h).broken,0,'at the fraction, no tear yet');
  unanchored(h);t.hurtRival(1e6);h.step(5);const r=rv(h);assert.ok(r.hp>=OPERA.floor*r.maxHP-1,'held at the floor');assert.equal(td(h).broken,0);
  t.tearHoldfast();h.step(5);assert.equal(td(h).broken,1,'the tear breaks it');
 }finally{h.release();h.cleanup();}
});

test('a tear alone never breaks; the health then does; once each, and the last break is health only',async()=>{
 const h=await boot();try{const t=await wake(h);t.tearHoldfast();h.step(20);assert.equal(td(h).broken,0,'a tear at full health');
  hurtTo(h,OPERA.breaks[0]);h.step(5);assert.equal(td(h).broken,1,'then the health: break 1');
  hurtTo(h,OPERA.breaks[1]);h.step(20);assert.equal(td(h).broken,1,'the first tear does not count twice');
  t.tearHoldfast();h.step(5);assert.equal(td(h).broken,2);
  hurtTo(h,OPERA.breaks[2]);h.step(5);assert.equal(td(h).broken,3,'the last break needs no tear');assert.equal(td(h).hpFloor,0);
  h.step(60);assert.equal(td(h).broken,3);
 }finally{h.release();h.cleanup();}
});

test('each break: the tide rises one step, the kaiju gets breakHeal back and Tangled clears',async()=>{
 const h=await boot();try{const t=await wake(h);t.shield(0);t.setKaijuTangle(2);const hp0=h.state().hp;t.tearHoldfast();hurtTo(h,OPERA.breaks[0]);h.step(3);
  assert.equal(td(h).broken,1);assert.ok(h.state().hp>=Math.min(100,hp0+OPERA.breakHeal)-.01||h.state().hp>hp0,'healed');assert.equal(rv(h).ktangle,0,'Tangled clears');
  h.step(Math.round(60*(OPERA.warn+OPERA.rise+.5)));assert.equal(td(h).level,1);assert.equal(Math.round(td(h).surface),C.ground-OPERA.tide[0]);
  t.tearHoldfast();hurtTo(h,OPERA.breaks[1]);h.step(Math.round(60*(OPERA.warn+OPERA.rise+.6)));assert.equal(td(h).level,2);assert.equal(Math.round(td(h).surface),C.ground-OPERA.tide[1]);
 }finally{h.release();h.cleanup();}
});

test('the tide never hurts the kaiju; he heals in it while anchored',async()=>{
 const h=await boot();try{const t=await wake(h);t.tearHoldfast();hurtTo(h,OPERA.breaks[0]);h.step(Math.round(60*(OPERA.warn+OPERA.rise+.5)));assert.equal(td(h).level,1);
  // The kaiju waist-deep in it, out of his reach.
  t.shield(0);t.teleport(sc(2800));t.setRivalX(sc(OPERA.sails[2][0]));h.step(10);assert.ok(h.state().inWater,'in the tide');const hp=h.state().hp;h.step(120);assert.ok(h.state().hp>=hp,'no harm from the water');
  // Him in it, anchored: he heals.
  t.shield(1e9);t.setRivalX(sc(OPERA.x));t.sargWet(null);t.setRivalHP(.5);h.step(30);assert.ok(rv(h).wet,'he stands in it');t.anchorRival();const a=rv(h).hp;h.step(60);assert.ok(rv(h).anchor>0);assert.ok(rv(h).hp>a,'heals');
 }finally{h.release();h.cleanup();}
});

test('the retreat at 0 health: he lets go and slides into the harbour; the city is conquered',async()=>{
 const h=await boot();try{const t=await wake(h);for(const f of OPERA.breaks.slice(0,OPERA.tears)){t.tearHoldfast();hurtTo(h,f);h.step(3);}
  t.hurtRival(1e6);h.step(5);assert.ok(rv(h).retreating||td(h).retreat);assert.ok(td(h).retreat);h.step(Math.round(60*(OPERA.retreatFade+1)));assert.ok(!h.state().rival||rv(h).dead);
  h.step(240);assert.equal(h.state().mode,'conquered');
 }finally{h.release();h.cleanup();}
});

test('a non-Myrmex kaiju can finish the fight',async()=>{
 const h=await free('Mogurodon');try{assert.equal(h.state().activeKaiju,'Mogurodon');assert.equal(h.state().level.name,'Sydney Opera House');const t=await wake(h);
  for(const f of OPERA.breaks.slice(0,OPERA.tears)){t.tearHoldfast();hurtTo(h,f);h.step(3);}hurtTo(h,OPERA.breaks[2]);h.step(3);assert.equal(td(h).broken,3);
  t.hurtRival(1e6);h.step(Math.round(60*(OPERA.retreatFade+1.5)));assert.ok(!h.state().rival||rv(h).dead);
 }finally{h.release();h.cleanup();}
});
