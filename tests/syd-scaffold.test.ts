// Sydney rework, card 1 (scaffold): the route, per-level growth, Myrmex forced, Sargathoth as boss, Hyde Park's exits and the Bondi
// rejoin, the wind made opt-in, and the off-route fixture city that keeps the old five districts. See docs/SYD_REWORK.md.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {CITIES,LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,newRun,restartCity,latchBlock,nextBlock,conquerCity,advanceCity,exitTarget,routeLevels,kaijuFor,campaignCity,readSaves,secretIds,KAIJU} from '../src/campaign.ts';
import {validFreePlay} from '../src/presentation.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const SYD=cityIndexOf('syd'),levels=LEVELS[SYD],at=(name:string)=>levels.findIndex(b=>b.name===name);
// name, screens, kind, startStage, cap, capLift, tier: the plan's Levels table.
const PLAN:[string,number,string,number,number,number|undefined,number][]=[
 ['Circular Quay',7,'district',1,1,undefined,1],['The Rocks and Observatory Hill',7,'stronghold',1,1,undefined,2],['Sydney Harbour Bridge',7,'district',1,1,2,2],
 ['Darling Harbour and Pyrmont',7,'district',2,2,undefined,2],['George Street and Town Hall',8,'stronghold',2,2,undefined,3],['Hyde Park and Oxford Street',8,'district',2,2,3,3],
 ['Kings Cross and Woolloomooloo',8,'district',3,3,undefined,4],['Garden Island',8,'stronghold',3,3,undefined,4],['Sydney Opera House',6,'boss',3,3,undefined,5]];
const CROSS='Kings Cross and Woolloomooloo',HYDE='Hyde Park and Oxford Street';

const WINDY=['Darling Harbour and Pyrmont','Hyde Park and Oxford Street','Bondi'];
test('Sydney route: nine levels in order, Bondi off the route as a secret',()=>{
 assert.deepEqual(routeLevels(SYD).map(i=>levels[i].name),PLAN.map(p=>p[0]));assert.equal(levels.length,10);assert.deepEqual(routeLevels(SYD),[0,1,2,3,4,5,6,7,8]);
 const v=levels[at('Bondi')];assert.equal(v.secret,true);assert.equal(v.after,CROSS);assert.equal(v.secretId,'bondi');assert.equal(levels.filter(b=>b.secret).length,1);assert.ok(secretIds().includes('bondi'));
 for(const [name,screens,kind] of PLAN){const b=levels[at(name)];assert.equal(b.screens,screens,`${name} screens`);assert.equal(b.kind,kind,`${name} kind`);assert.equal(levelWidth(b)/screens,levelWidth(levels[0])/7,`${name} width follows its screens`);}
 assert.deepEqual([v.screens,v.kind],[5,'district']);assert.equal(levels.filter(b=>b.kind==='boss').length,1);assert.equal(levels[routeLevels(SYD).at(-1)!].name,'Sydney Opera House');
});

test('growth per level: Stage 1/cap 1, then 2/2, then 3/3, with the crystals lifting the cap; Bondi is Stage 3 tier 5',()=>{
 for(const [name,,,startStage,cap,capLift,tier] of PLAN){const b=levels[at(name)];assert.equal(b.startStage,startStage,`${name} startStage`);assert.equal(b.cap,cap,`${name} cap`);assert.equal(b.capLift,capLift,`${name} capLift`);assert.equal(b.tier,tier,`${name} tier`);}
 const v=levels[at('Bondi')];assert.deepEqual([v.startStage,v.cap,v.tier],[3,3,5]);
 for(const name of ['Sydney Harbour Bridge',HYDE])assert.ok(levels[at(name)].crystal!==undefined,`${name} has the crystal that lifts the cap`);
 for(const name of ['The Rocks and Observatory Hill','George Street and Town Hall','Garden Island'])assert.ok(levels[at(name)].target,`${name} has a target`);
});

test('Hyde Park has two exits: west leads on to Kings Cross, east to Bondi, which rejoins at Kings Cross',()=>{
 const hyde=at(HYDE),cross=at(CROSS),v=at('Bondi');
 assert.deepEqual(levels[hyde].exits,{west:CROSS,east:'Bondi'});assert.ok(levels[hyde].start!==undefined,'a there-and-back level starts mid-map');
 assert.equal(exitTarget(SYD,hyde,'west'),cross);assert.equal(exitTarget(SYD,hyde,'east'),v);assert.equal(exitTarget(SYD,hyde),cross);assert.equal(exitTarget(SYD,v),cross,'Bondi rejoins at Kings Cross');
 const r=newRun('ABC');r.city=CAMPAIGN.indexOf('syd');r.block=hyde;r.phase='playing';assert.ok(latchBlock(r));assert.ok(nextBlock(r,10,'east'));assert.equal(r.block,v);
 r.phase='results';assert.ok(nextBlock(r,20));assert.equal(r.block,cross,'leaving Bondi lands on Kings Cross');
});

test('Sydney forces Myrmex whatever the run picked; Sargathoth is the boss and the conquest unlocks him and Hong Kong',()=>{
 const c=CITIES[SYD];assert.equal(c.name,'Sydney');assert.equal(c.kaiju,'Myrmex');assert.equal(c.boss,'Sargathoth');assert.equal(c.difficulty,2.5);assert.equal(c.style,'syd');
 const ci=CAMPAIGN.indexOf('syd');for(const k of KAIJU)assert.equal(kaijuFor({kaiju:k,city:ci}),'Myrmex');assert.equal(campaignCity(ci).boss,'Sargathoth');
 const p=emptyPermanent(),r=newRun('ABC','Mogurodon');r.city=ci;restartCity(r);assert.equal(conquerCity(p,r,100,'Sargathoth'),false,'not before the last route level');
 for(const i of routeLevels(SYD).slice(0,-1)){assert.equal(r.block,i);assert.ok(latchBlock(r));assert.ok(nextBlock(r,100));}
 assert.equal(levels[r.block].name,'Sydney Opera House');assert.ok(conquerCity(p,r,1000,campaignCity(r.city).boss));assert.ok(p.unlocked.includes('Sargathoth'));assert.ok(p.conquered.includes('syd'));
 assert.ok(advanceCity(r));assert.equal(CAMPAIGN[r.city],'hkg','Hong Kong is next');
});

test('the wind is opt-in: only the levels in the open (Darling Harbour, Hyde Park, Bondi) set it so far',()=>{
 assert.deepEqual(levels.filter(b=>b.wind!==undefined).map(b=>b.name),WINDY);
});

test('the old five districts are an off-route fixture city: verbatim, never on the campaign, in Free Play, saves or progress',()=>{
 const id='syd-classic',ci=cityIndexOf(id),c=CITIES[ci];assert.ok(ci>=0);assert.equal(c.style,'syd');assert.equal(c.kaiju,undefined);assert.equal(c.boss,'Myrmex');assert.equal(c.difficulty,2.5);
 assert.ok(!CAMPAIGN.includes(id));assert.deepEqual(LEVELS[ci].map(b=>b.name),['The Rocks','George Street','Barangaroo Bastion','Harbour Bridge Assault','Myrmex Arena']);
 assert.deepEqual(LEVELS[ci].map(b=>b.screens),[4,6,8,8,4]);assert.deepEqual(LEVELS[ci].map(b=>b.kind),['district','district','stronghold','district','boss']);assert.deepEqual(LEVELS[ci].map(b=>b.wind),[1,-1,1,-1,1]);
 assert.equal(LEVELS.length,CITIES.length);assert.equal(ci,cityIndexOf('par-classic')+1,'appended after par-classic, so no city index moved');
 const p={...emptyPermanent(),unlocked:[...KAIJU],conquered:['sfo',id]};
 assert.equal(validFreePlay(p,{kaiju:'Mogurodon',boss:'Mogurodon',city:ci}),false);
 const m=new Map<string,string>([[PERMANENT_KEY,JSON.stringify(p)]]);const loaded=readSaves({getItem:k=>m.get(k)??null,setItem:()=>{},removeItem:()=>{}});assert.deepEqual(loaded.permanent.conquered,['sfo']);
});

test('the Free Play screen lists only campaign cities, syd-classic not among them',async()=>{
 const p=emptyPermanent();p.unlocked=[...KAIJU];p.conquered=[...CAMPAIGN,'syd-classic'];
 const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));try{h.click('#freeplay');const html:string=h.node('#overlay').innerHTML;
  const options=[...html.matchAll(/<option value="(\d+)"[^>]*>([^<]*)<\/option>/g)].filter(m=>CITIES[+m[1]]&&m[2]===CITIES[+m[1]].name).map(m=>CITIES[+m[1]].id);
  assert.deepEqual(options,CAMPAIGN);assert.ok(!html.includes('classic'));
 }finally{h.cleanup();}
});

test('a campaign boots into Sydney playing Myrmex, all ten levels load (windless but for the windy ones), and Sargathoth is the rival at the Opera House',async()=>{
 const h=await bootCampaign(.75,{city:'syd',kaiju:'Mogurodon'});
 try{let s=h.state();assert.equal(s.cityCode,'SYD');assert.equal(s.activeKaiju,'Myrmex');assert.equal(s.level.name,'Circular Quay');assert.equal(s.stage,1);assert.equal(s.growthCap,1);
  for(let i=0;i<levels.length;i++){assert.ok(h.test().goto(i));h.step(2);s=h.state();assert.equal(s.level.name,levels[i].name);assert.equal(s.activeKaiju,'Myrmex');assert.ok(s.worldWidth>0);assert.equal(s.wind,WINDY.includes(levels[i].name)?levels[i].wind:0,`${levels[i].name}'s wind`);
   if(levels[i].startStage&&!levels[i].secret)assert.equal(s.stage,levels[i].startStage,`${levels[i].name} starts at its stage`);assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));}
  assert.ok(h.test().goto(at('Sydney Opera House')));h.step(2);s=h.state();assert.ok(s.rival);assert.equal(s.bossName,'Sargathoth');
 }finally{h.cleanup();}
});

test('the fixture city boots through kaijuTest.gotoCity with the run\'s own kaiju and its exact old layout',async()=>{
 const h=await bootCampaign(.75,{city:'syd-classic',kaiju:'Belial'});
 try{let s=h.state();assert.equal(s.level.name,'The Rocks');assert.equal(s.activeKaiju,'Belial');assert.equal(s.cityCode,'SYD');assert.equal(s.wind,1);
  assert.ok(h.test().gotoCity('syd-classic',4));h.step(2);s=h.state();assert.equal(s.level.name,'Myrmex Arena');assert.ok(s.rival);assert.equal(s.bossName,'Myrmex');
 }finally{h.cleanup();}
});
