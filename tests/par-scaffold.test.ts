// Paris rework, card 1 (scaffold): the route, per-level growth, Belial forced, Myrmex as boss, the Louvre's exits and the Versailles
// rejoin, the opt-in catacombs, and the off-route fixture city that keeps the old five districts. See docs/PAR_REWORK.md.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {CITIES,LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,newRun,restartCity,latchBlock,nextBlock,conquerCity,advanceCity,exitTarget,routeLevels,kaijuFor,campaignCity,readSaves,KAIJU} from '../src/campaign.ts';
import {validFreePlay} from '../src/presentation.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),levels=LEVELS[PAR],at=(name:string)=>levels.findIndex(b=>b.name===name);
// name, screens, kind, startStage, cap, capLift, tier: the plan's Levels table.
const PLAN:[string,number,string,number,number,number|undefined,number][]=[
 ['Île de la Cité',7,'district',1,1,undefined,1],['Le Marais and the Hôtel de Ville',7,'stronghold',1,1,undefined,2],['Les Halles and Châtelet',7,'district',1,1,2,2],
 ['Opéra and the Grands Boulevards',7,'district',2,2,undefined,2],['Champs-Élysées',8,'stronghold',2,2,undefined,3],['The Louvre and the Tuileries',8,'district',2,2,3,3],
 ['Montparnasse and the Catacombs',8,'district',3,3,undefined,4],['Les Invalides',8,'stronghold',3,3,undefined,4],['Tour Eiffel',6,'boss',3,3,undefined,5]];
const MONT='Montparnasse and the Catacombs',LOUVRE='The Louvre and the Tuileries';

test('Paris route: nine levels in order, Versailles off the route as a secret',()=>{
 assert.deepEqual(routeLevels(PAR).map(i=>levels[i].name),PLAN.map(p=>p[0]));assert.equal(levels.length,10);assert.deepEqual(routeLevels(PAR),[0,1,2,3,4,5,6,7,8]);
 const v=levels[at('Versailles')];assert.equal(v.secret,true);assert.equal(v.after,MONT);assert.equal(v.secretId,'versailles');assert.equal(levels.filter(b=>b.secret).length,1);
 for(const [name,screens,kind] of PLAN){const b=levels[at(name)];assert.equal(b.screens,screens,`${name} screens`);assert.equal(b.kind,kind,`${name} kind`);assert.equal(levelWidth(b)/screens,levelWidth(levels[0])/7,`${name} width follows its screens`);}
 assert.deepEqual([v.screens,v.kind],[5,'district']);assert.equal(levels.filter(b=>b.kind==='boss').length,1);assert.equal(levels[routeLevels(PAR).at(-1)!].name,'Tour Eiffel');
});

test('growth per level: Stage 1/cap 1, then 2/2, then 3/3, with the crystals lifting the cap; Versailles is Stage 3 tier 5',()=>{
 for(const [name,,,startStage,cap,capLift,tier] of PLAN){const b=levels[at(name)];assert.equal(b.startStage,startStage,`${name} startStage`);assert.equal(b.cap,cap,`${name} cap`);assert.equal(b.capLift,capLift,`${name} capLift`);assert.equal(b.tier,tier,`${name} tier`);}
 const v=levels[at('Versailles')];assert.deepEqual([v.startStage,v.cap,v.tier],[3,3,5]);
 for(const name of ['Les Halles and Châtelet',LOUVRE])assert.ok(levels[at(name)].crystal!==undefined,`${name} has the crystal that lifts the cap`);
 for(const name of ['Le Marais and the Hôtel de Ville','Champs-Élysées','Les Invalides'])assert.ok(levels[at(name)].target,`${name} has a target`);
});

test('the Louvre has two exits: east leads on to Montparnasse, west to Versailles, which rejoins at Montparnasse',()=>{
 const louvre=at(LOUVRE),mont=at(MONT),v=at('Versailles');
 assert.deepEqual(levels[louvre].exits,{east:MONT,west:'Versailles'});assert.ok(levels[louvre].start!==undefined,'a there-and-back level starts mid-map');
 assert.equal(exitTarget(PAR,louvre,'east'),mont);assert.equal(exitTarget(PAR,louvre,'west'),v);assert.equal(exitTarget(PAR,louvre),mont);assert.equal(exitTarget(PAR,v),mont,'Versailles rejoins at Montparnasse');
 const r=newRun('ABC');r.city=CAMPAIGN.indexOf('par');r.block=louvre;r.phase='playing';assert.ok(latchBlock(r));assert.ok(nextBlock(r,10,'west'));assert.equal(r.block,v);
 r.phase='results';assert.ok(nextBlock(r,20));assert.equal(r.block,mont,'leaving Versailles lands on Montparnasse');
});

test('Paris forces Belial whatever the run picked; Myrmex is the boss and the conquest unlocks him and Sydney',()=>{
 const c=CITIES[PAR];assert.equal(c.name,'Paris');assert.equal(c.kaiju,'Belial');assert.equal(c.boss,'Myrmex');assert.equal(c.difficulty,2);assert.equal(c.style,'par');
 const ci=CAMPAIGN.indexOf('par');for(const k of KAIJU)assert.equal(kaijuFor({kaiju:k,city:ci}),'Belial');assert.equal(campaignCity(ci).boss,'Myrmex');
 const p=emptyPermanent(),r=newRun('ABC','Mogurodon');r.city=ci;restartCity(r);assert.equal(conquerCity(p,r,100,'Myrmex'),false,'not before the last route level');
 for(const i of routeLevels(PAR).slice(0,-1)){assert.equal(r.block,i);assert.ok(latchBlock(r));assert.ok(nextBlock(r,100));}
 assert.equal(levels[r.block].name,'Tour Eiffel');assert.ok(conquerCity(p,r,1000,campaignCity(r.city).boss));assert.ok(p.unlocked.includes('Myrmex'));assert.ok(p.conquered.includes('par'));
 assert.ok(advanceCity(r));assert.equal(CAMPAIGN[r.city],'syd','Sydney is next');
});

test('the old five districts are an off-route fixture city: verbatim, never on the campaign, in Free Play, saves or progress',()=>{
 const id='par-classic',ci=cityIndexOf(id),c=CITIES[ci];assert.ok(ci>=0);assert.equal(c.style,'par');assert.equal(c.kaiju,undefined);assert.equal(c.boss,'Belial');assert.equal(c.difficulty,2);
 assert.ok(!CAMPAIGN.includes(id));assert.deepEqual(LEVELS[ci].map(b=>b.name),['Left Bank','Grand Boulevards','Crystal Citadel','Seine Offensive','Belial Arena']);
 assert.deepEqual(LEVELS[ci].map(b=>b.screens),[4,6,8,8,4]);assert.deepEqual(LEVELS[ci].map(b=>b.kind),['district','district','stronghold','district','boss']);assert.equal(LEVELS.length,CITIES.length);
 assert.equal(ci,cityIndexOf('mex-classic')+1,'appended after mex-classic, so no city index moved');
 const p={...emptyPermanent(),unlocked:[...KAIJU],conquered:['sfo',id]};
 assert.equal(validFreePlay(p,{kaiju:'Mogurodon',boss:'Mogurodon',city:ci}),false);
 const m=new Map<string,string>([[PERMANENT_KEY,JSON.stringify(p)]]);const loaded=readSaves({getItem:k=>m.get(k)??null,setItem:()=>{},removeItem:()=>{}});assert.deepEqual(loaded.permanent.conquered,['sfo']);
});

test('the Free Play screen lists only campaign cities, par-classic not among them',async()=>{
 const p=emptyPermanent();p.unlocked=[...KAIJU];p.conquered=[...CAMPAIGN,'par-classic'];
 const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));try{h.click('#freeplay');const html:string=h.node('#overlay').innerHTML;
  const options=[...html.matchAll(/<option value="(\d+)"[^>]*>([^<]*)<\/option>/g)].filter(m=>CITIES[+m[1]]&&m[2]===CITIES[+m[1]].name).map(m=>CITIES[+m[1]].id);
  assert.deepEqual(options,CAMPAIGN);assert.ok(!html.includes('classic'));
 }finally{h.cleanup();}
});

test('a campaign boots into Paris playing Belial, all ten levels load, and Myrmex is the rival at the Tour Eiffel',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Mogurodon'});
 try{let s=h.state();assert.equal(s.cityCode,'PAR');assert.equal(s.activeKaiju,'Belial');assert.equal(s.level.name,'Île de la Cité');assert.equal(s.stage,1);assert.equal(s.growthCap,1);
  for(let i=0;i<levels.length;i++){assert.ok(h.test().goto(i));h.step(2);s=h.state();assert.equal(s.level.name,levels[i].name);assert.equal(s.activeKaiju,'Belial');assert.ok(s.worldWidth>0);
   if(levels[i].startStage&&!levels[i].secret)assert.equal(s.stage,levels[i].startStage,`${levels[i].name} starts at its stage`);assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));}
  assert.ok(h.test().goto(at('Tour Eiffel')));h.step(2);s=h.state();assert.ok(s.rival);assert.equal(s.bossName,'Myrmex');
 }finally{h.cleanup();}
});

test('the fixture city boots through kaijuTest.gotoCity with the run\'s own kaiju and its exact old layout',async()=>{
 const h=await bootCampaign(.75,{city:'par-classic',kaiju:'Belial'});
 try{let s=h.state();assert.equal(s.level.name,'Left Bank');assert.equal(s.activeKaiju,'Belial');assert.equal(s.cityCode,'PAR');
  assert.ok(h.test().gotoCity('par-classic',4));h.step(2);s=h.state();assert.equal(s.level.name,'Belial Arena');assert.ok(s.rival);assert.equal(s.bossName,'Belial');
 }finally{h.cleanup();}
});
