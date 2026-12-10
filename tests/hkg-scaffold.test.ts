// Hong Kong rework, card 1 (scaffold): the route, per-level growth, Sargathoth forced, Atomotitan as boss, the harbour's exits and the
// Cheung Chau rejoin, and the off-route fixture city that keeps the old five districts. See docs/HKG_REWORK.md.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {CITIES,LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,newRun,restartCity,latchBlock,nextBlock,conquerCity,advanceCity,exitTarget,routeLevels,kaijuFor,campaignCity,readSaves,secretIds,KAIJU} from '../src/campaign.ts';
import {validFreePlay} from '../src/presentation.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const HKG=cityIndexOf('hkg'),levels=LEVELS[HKG],at=(name:string)=>levels.findIndex(b=>b.name===name);
// name, screens, kind, startStage, cap, capLift, tier: the plan's Levels table.
const PLAN:[string,number,string,number,number,number|undefined,number][]=[
 ['Yau Ma Tei Typhoon Shelter',7,'district',1,1,undefined,1],['Temple Street',7,'stronghold',1,1,undefined,2],['Nathan Road',7,'district',1,1,2,2],
 ['Kwai Chung Container Terminals',7,'district',2,2,undefined,2],['Tsim Sha Tsui',8,'stronghold',2,2,undefined,3],['Victoria Harbour, Signal No. 8',11,'district',2,2,3,3],
 ['The Mid-Levels',8,'district',3,3,undefined,4],['Admiralty',8,'stronghold',3,3,undefined,4],['Central',6,'boss',3,3,undefined,5]];
const MID='The Mid-Levels',HARBOUR='Victoria Harbour, Signal No. 8';


test('Hong Kong route: nine levels in order, Cheung Chau off the route as a secret',()=>{
 assert.deepEqual(routeLevels(HKG).map(i=>levels[i].name),PLAN.map(p=>p[0]));assert.equal(levels.length,10);assert.deepEqual(routeLevels(HKG),[0,1,2,3,4,5,6,7,8]);
 const v=levels[at('Cheung Chau')];assert.equal(v.secret,true);assert.equal(v.after,MID);assert.equal(v.secretId,'cheungchau');assert.equal(levels.filter(b=>b.secret).length,1);assert.ok(secretIds().includes('cheungchau'));
 for(const [name,screens,kind] of PLAN){const b=levels[at(name)];assert.equal(b.screens,screens,`${name} screens`);assert.equal(b.kind,kind,`${name} kind`);assert.equal(levelWidth(b)/screens,levelWidth(levels[0])/7,`${name} width follows its screens`);}
 assert.deepEqual([v.screens,v.kind],[5,'district']);assert.equal(levels.filter(b=>b.kind==='boss').length,1);assert.equal(levels[routeLevels(HKG).at(-1)!].name,'Central');
 assert.equal(Math.max(...LEVELS.flat().map(b=>b.screens)),11,'the harbour is the longest level in the game');
});

test('growth per level: Stage 1/cap 1, then 2/2, then 3/3, with the crystals lifting the cap; Cheung Chau is Stage 3 tier 5',()=>{
 for(const [name,,,startStage,cap,capLift,tier] of PLAN){const b=levels[at(name)];assert.equal(b.startStage,startStage,`${name} startStage`);assert.equal(b.cap,cap,`${name} cap`);assert.equal(b.capLift,capLift,`${name} capLift`);assert.equal(b.tier,tier,`${name} tier`);}
 const v=levels[at('Cheung Chau')];assert.deepEqual([v.startStage,v.cap,v.tier],[3,3,5]);
 for(const name of ['Nathan Road',HARBOUR])assert.ok(levels[at(name)].crystal!==undefined,`${name} has the crystal that lifts the cap`);
 for(const name of ['Temple Street','Tsim Sha Tsui','Admiralty'])assert.ok(levels[at(name)].target,`${name} has a target`);
});

test('the harbour has two exits: east leads on to the Mid-Levels, west to Cheung Chau, which rejoins at the Mid-Levels',()=>{
 const hb=at(HARBOUR),mid=at(MID),v=at('Cheung Chau');
 assert.deepEqual(levels[hb].exits,{west:'Cheung Chau',east:MID});assert.ok(levels[hb].start!==undefined,'a two-exit level sets its start');
 assert.equal(exitTarget(HKG,hb,'east'),mid);assert.equal(exitTarget(HKG,hb,'west'),v);assert.equal(exitTarget(HKG,hb),mid);assert.equal(exitTarget(HKG,v),mid,'Cheung Chau rejoins at the Mid-Levels');
 const r=newRun('ABC');r.city=CAMPAIGN.indexOf('hkg');r.block=hb;r.phase='playing';assert.ok(latchBlock(r));assert.ok(nextBlock(r,10,'west'));assert.equal(r.block,v);
 r.phase='results';assert.ok(nextBlock(r,20));assert.equal(r.block,mid,'leaving Cheung Chau lands on the Mid-Levels');
});

test('Hong Kong forces Sargathoth whatever the run picked; Atomotitan is the boss and the conquest unlocks him and Tokyo',()=>{
 const c=CITIES[HKG];assert.equal(c.name,'Hong Kong');assert.equal(c.kaiju,'Sargathoth');assert.equal(c.boss,'Atomotitan');assert.equal(c.difficulty,3);assert.equal(c.style,'hkg');
 const ci=CAMPAIGN.indexOf('hkg');for(const k of KAIJU)assert.equal(kaijuFor({kaiju:k,city:ci}),'Sargathoth');assert.equal(campaignCity(ci).boss,'Atomotitan');
 const p=emptyPermanent(),r=newRun('ABC','Mogurodon');r.city=ci;restartCity(r);assert.equal(conquerCity(p,r,100,'Atomotitan'),false,'not before the last route level');
 for(const i of routeLevels(HKG).slice(0,-1)){assert.equal(r.block,i);assert.ok(latchBlock(r));assert.ok(nextBlock(r,100));}
 assert.equal(levels[r.block].name,'Central');assert.ok(conquerCity(p,r,1000,campaignCity(r.city).boss));assert.ok(p.unlocked.includes('Atomotitan'));assert.ok(p.conquered.includes('hkg'));
 assert.ok(advanceCity(r));assert.equal(CAMPAIGN[r.city],'tyo','Tokyo is next');assert.equal(CITIES[cityIndexOf('tyo')].boss,'Atomotitan','Tokyo keeps Atomotitan until its rework');
});

test('nothing in the new Hong Kong sets wind, water or terrain yet beyond what the act cards added (card 5: the Typhoon Shelter; card 6: Kwai Chung and the harbour; card 8: the Mid-Levels hill and the harbour off Admiralty; card 9: the harbour off Central; card 10: Cheung Chau\'s fishing harbour and festival ground)',()=>{
 for(const b of levels){assert.equal(b.wind,undefined,b.name);if(['Yau Ma Tei Typhoon Shelter','Kwai Chung Container Terminals','Victoria Harbour, Signal No. 8','The Mid-Levels','Admiralty','Central','Cheung Chau'].includes(b.name))continue;assert.equal(b.water,undefined,b.name);assert.equal(b.ground,undefined,b.name);}
});

test('the old five districts are an off-route fixture city: verbatim, never on the campaign, in Free Play, saves or progress',()=>{
 const id='hkg-classic',ci=cityIndexOf(id),c=CITIES[ci];assert.ok(ci>=0);assert.equal(c.style,'hkg');assert.equal(c.kaiju,undefined);assert.equal(c.boss,'Sargathoth');assert.equal(c.difficulty,3);
 assert.ok(!CAMPAIGN.includes(id));assert.deepEqual(LEVELS[ci].map(b=>b.name),['Kowloon Streets','Nathan Road','Harbour Stronghold','Victoria Assault','Sargathoth Arena']);
 assert.deepEqual(LEVELS[ci].map(b=>b.screens),[4,6,8,8,4]);assert.deepEqual(LEVELS[ci].map(b=>b.kind),['district','district','stronghold','district','boss']);assert.deepEqual(LEVELS[ci].map(b=>!!b.ground),[true,true,false,true,false]);
 assert.equal(LEVELS.length,CITIES.length);assert.equal(ci,cityIndexOf('syd-classic')+1,'appended after syd-classic, so no city index moved');
 const p={...emptyPermanent(),unlocked:[...KAIJU],conquered:['sfo',id]};
 assert.equal(validFreePlay(p,{kaiju:'Mogurodon',boss:'Mogurodon',city:ci}),false);
 const m=new Map<string,string>([[PERMANENT_KEY,JSON.stringify(p)]]);const loaded=readSaves({getItem:k=>m.get(k)??null,setItem:()=>{},removeItem:()=>{}});assert.deepEqual(loaded.permanent.conquered,['sfo']);
});

test('the Free Play screen lists only campaign cities, hkg-classic not among them',async()=>{
 const p=emptyPermanent();p.unlocked=[...KAIJU];p.conquered=[...CAMPAIGN,'hkg-classic'];
 const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));try{h.click('#freeplay');const html:string=h.node('#overlay').innerHTML;
  const options=[...html.matchAll(/<option value="(\d+)"[^>]*>([^<]*)<\/option>/g)].filter(m=>CITIES[+m[1]]&&m[2]===CITIES[+m[1]].name).map(m=>CITIES[+m[1]].id);
  assert.deepEqual(options,CAMPAIGN);assert.ok(!html.includes('classic'));
 }finally{h.cleanup();}
});

test('a campaign boots into Hong Kong playing Sargathoth, all ten levels load, and Atomotitan is the rival in Central',async()=>{
 const h=await bootCampaign(.75,{city:'hkg',kaiju:'Mogurodon'});
 try{let s=h.state();assert.equal(s.cityCode,'HKG');assert.equal(s.activeKaiju,'Sargathoth');assert.equal(s.level.name,'Yau Ma Tei Typhoon Shelter');assert.equal(s.stage,1);assert.equal(s.growthCap,1);
  for(let i=0;i<levels.length;i++){assert.ok(h.test().goto(i));h.step(2);s=h.state();assert.equal(s.level.name,levels[i].name);assert.equal(s.activeKaiju,'Sargathoth');assert.ok(s.worldWidth>0);
   if(levels[i].startStage&&!levels[i].secret)assert.equal(s.stage,levels[i].startStage,`${levels[i].name} starts at its stage`);assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));}
  assert.ok(h.test().goto(at('Central')));h.step(2);s=h.state();assert.ok(s.rival);assert.equal(s.bossName,'Atomotitan');
 }finally{h.cleanup();}
});

test('the fixture city boots through kaijuTest.gotoCity with the run\'s own kaiju and its exact old layout, Sargathoth in the arena',async()=>{
 const h=await bootCampaign(.75,{city:'hkg-classic',kaiju:'Belial'});
 try{let s=h.state();assert.equal(s.level.name,'Kowloon Streets');assert.equal(s.activeKaiju,'Belial');assert.equal(s.cityCode,'HKG');
  assert.ok(h.test().gotoCity('hkg-classic',4));h.step(2);s=h.state();assert.equal(s.level.name,'Sargathoth Arena');assert.ok(s.rival);assert.equal(s.bossName,'Sargathoth');
 }finally{h.cleanup();}
});
