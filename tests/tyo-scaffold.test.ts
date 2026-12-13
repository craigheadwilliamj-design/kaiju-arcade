// Tokyo rework, card 1 (scaffold): the route, per-level growth, Atomotitan forced, MechaKaiban as boss (an identity outside the roster: his
// conquest unlocks nobody and the ending stays the run's), the Shinkansen line's exits and the Sumida rejoin, rain per level, and the
// off-route fixture city that keeps the old five districts. See docs/TYO_REWORK.md.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {CITIES,LEVELS,cityIndexOf,levelWidth,TYO_RAIN} from '../src/levels.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,newRun,restartCity,latchBlock,nextBlock,conquerCity,advanceCity,exitTarget,routeLevels,kaijuFor,campaignCity,readSaves,secretIds,bossUnlock,KAIJU,FREE_PLAY_ONLY} from '../src/campaign.ts';
import {validFreePlay,ENDINGS,canViewEnding,endingFor,rosterInfo,ROSTER} from '../src/presentation.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const TYO=cityIndexOf('tyo'),levels=LEVELS[TYO],at=(name:string)=>levels.findIndex(b=>b.name===name);
// name, screens, kind, startStage, cap, capLift, tier: the plan's Levels table, except Act 1's tiers (1/1/1 for now, not 1/2/2: card 1 notes).
const PLAN:[string,number,string,number,number,number|undefined,number][]=[
 ['Odaiba',7,'district',1,1,undefined,1],['Shimbashi',7,'stronghold',1,1,undefined,1],['Akihabara',7,'district',1,1,2,1],
 ['Shibuya',7,'district',2,2,undefined,2],['Shinjuku',8,'stronghold',2,2,undefined,3],['The Shinkansen line',10,'district',2,2,3,3],
 ['Asakusa and the Sumida',8,'district',3,3,undefined,4],['Ichigaya',8,'stronghold',3,3,undefined,4],['Tokyo Tower',6,'boss',3,3,undefined,5]];
const ASAKUSA='Asakusa and the Sumida',LINE='The Shinkansen line',SECRET='Sumida River Fireworks';

test('Tokyo route: nine levels in order, the Sumida River Fireworks off the route as a secret',()=>{
 assert.deepEqual(routeLevels(TYO).map(i=>levels[i].name),PLAN.map(p=>p[0]));assert.equal(levels.length,10);assert.deepEqual(routeLevels(TYO),[0,1,2,3,4,5,6,7,8]);
 const v=levels[at(SECRET)];assert.equal(v.secret,true);assert.equal(v.after,ASAKUSA);assert.equal(v.secretId,'sumida');assert.equal(levels.filter(b=>b.secret).length,1);assert.ok(secretIds().includes('sumida'));
 for(const [name,screens,kind] of PLAN){const b=levels[at(name)];assert.equal(b.screens,screens,`${name} screens`);assert.equal(b.kind,kind,`${name} kind`);assert.equal(levelWidth(b)/screens,levelWidth(levels[0])/7,`${name} width follows its screens`);}
 assert.deepEqual([v.screens,v.kind],[5,'district']);assert.equal(levels.filter(b=>b.kind==='boss').length,1);assert.equal(levels[routeLevels(TYO).at(-1)!].name,'Tokyo Tower');
 assert.equal(routeLevels(TYO).length+CAMPAIGN.filter(id=>id!=='tyo').reduce((n,id)=>n+routeLevels(cityIndexOf(id)).length,0),63,'63 route levels in all');
});

test('growth per level: Stage 1/cap 1, then 2/2, then 3/3, with the crystals lifting the cap; the secret is Stage 3 tier 5',()=>{
 for(const [name,,,startStage,cap,capLift,tier] of PLAN){const b=levels[at(name)];assert.equal(b.startStage,startStage,`${name} startStage`);assert.equal(b.cap,cap,`${name} cap`);assert.equal(b.capLift,capLift,`${name} capLift`);assert.equal(b.tier,tier,`${name} tier`);}
 const v=levels[at(SECRET)];assert.deepEqual([v.startStage,v.cap,v.tier],[3,3,5]);
 for(const name of ['Akihabara',LINE])assert.ok(levels[at(name)].crystal!==undefined,`${name} has the crystal that lifts the cap`);
 for(const name of ['Shimbashi','Shinjuku','Ichigaya'])assert.ok(levels[at(name)].target,`${name} has a target`);
 assert.equal(levels[at('Shimbashi')].target!.label,'RIOT POLICE DEPOT','the Act 1 stronghold (placeholder answer to question 8)');
});

test('the Shinkansen line has two exits: east leads on to Asakusa, west to the Sumida fireworks, which rejoin at Asakusa',()=>{
 const ln=at(LINE),as=at(ASAKUSA),v=at(SECRET);
 assert.deepEqual(levels[ln].exits,{west:SECRET,east:ASAKUSA});assert.ok(levels[ln].start!==undefined,'a two-exit level sets its start');
 assert.equal(exitTarget(TYO,ln,'east'),as);assert.equal(exitTarget(TYO,ln,'west'),v);assert.equal(exitTarget(TYO,ln),as);assert.equal(exitTarget(TYO,v),as,'the fireworks rejoin at Asakusa');
 const r=newRun('ABC');r.city=CAMPAIGN.indexOf('tyo');r.block=ln;r.phase='playing';assert.ok(latchBlock(r));assert.ok(nextBlock(r,10,'west'));assert.equal(r.block,v);
 r.phase='results';assert.ok(nextBlock(r,20));assert.equal(r.block,as,'leaving the fireworks lands on Asakusa');
});

test('rain is per level: the city mood is dry, rain on Odaiba, the Shinkansen line and Tokyo Tower only; no other city sets it',()=>{
 assert.equal(CITIES[TYO].mood.rain,undefined,'a dry Tokyo burns');assert.deepEqual(TYO_RAIN,['Odaiba',LINE,'Tokyo Tower']);
 assert.deepEqual(levels.filter(b=>b.rain).map(b=>b.name),TYO_RAIN);
 assert.ok(LEVELS.every((c,i)=>i===TYO||c.every(b=>b.rain===undefined)),'no level elsewhere sets rain');
 assert.equal(CITIES[cityIndexOf('tyo-classic')].mood.rain,true,'tyo-classic keeps the rain on its mood');
});

// The rework cards rebuild the levels act by act; the ones not yet rebuilt are still placeholders (card 4 rebuilt Act 1, card 5 Act 2).
const REBUILT=['Odaiba','Shimbashi','Akihabara','Shibuya','Shinjuku','The Shinkansen line','Asakusa and the Sumida','Ichigaya','Tokyo Tower',SECRET];
test('placeholders only (bar the levels the cards have rebuilt): no new mechanic, no water, terrain, elevated line or landmark; the Imperial Palace and Yasukuni are on no level',()=>{
 for(const b of levels.filter(x=>!REBUILT.includes(x.name))){for(const k of ['water','ground','elevated','wind','night','moodRamp','finale','blackout','volcano'] as const)assert.equal((b as any)[k],undefined,`${b.name} ${k}`);
  assert.ok(!b.buildings.some(x=>x.landmark),`${b.name} has no landmark yet`);}
 const words=LEVELS.flat().flatMap(b=>[b.name,...b.buildings.map(x=>x.label)]).join(' ').toUpperCase();assert.ok(!/IMPERIAL|YASUKUNI/.test(words));
});

test('Tokyo forces Atomotitan whatever the run picked; MechaKaiban is the boss, outside the roster',()=>{
 const c=CITIES[TYO];assert.equal(c.name,'Tokyo');assert.equal(c.kaiju,'Atomotitan');assert.equal(c.boss,'MechaKaiban');assert.equal(c.difficulty,4);assert.equal(c.style,'tyo');
 const ci=CAMPAIGN.indexOf('tyo');assert.equal(ci,CAMPAIGN.length-1,'Tokyo is the last city');for(const k of KAIJU)assert.equal(kaijuFor({kaiju:k,city:ci}),'Atomotitan');
 assert.ok(!KAIJU.includes('MechaKaiban')&&FREE_PLAY_ONLY.includes('MechaKaiban'),'a rival-only identity');assert.equal(rosterInfo('MechaKaiban')!.name,'MechaKaiban');
 assert.ok(!ROSTER.some(r=>r.name==='MechaKaiban'));assert.equal(ENDINGS.length,7);assert.ok(!ENDINGS.some(e=>e.name==='MechaKaiban'));
 assert.equal(bossUnlock('MechaKaiban'),undefined);assert.equal(bossUnlock('Atomotitan'),'Atomotitan');
 // Every campaign boss is a roster kaiju or a Free Play-only identity, so Free Play can always field him.
 for(const id of CAMPAIGN)assert.ok(KAIJU.includes(CITIES[cityIndexOf(id)].boss)||FREE_PLAY_ONLY.includes(CITIES[cityIndexOf(id)].boss),id);
});

test('the ending flow: conquering Tokyo unlocks nobody, ends the run, and the gallery ending is the run\'s own kaiju',()=>{
 for(const kaiju of ['Mogurodon','Belial']){
  const p=emptyPermanent(),r=newRun('ABC',kaiju);r.city=CAMPAIGN.indexOf('tyo');restartCity(r);assert.equal(conquerCity(p,r,100,'MechaKaiban'),false,'not before the last route level');
  for(const i of routeLevels(TYO).slice(0,-1)){assert.equal(r.block,i);assert.ok(latchBlock(r));assert.ok(nextBlock(r,100));}
  assert.equal(levels[r.block].name,'Tokyo Tower');assert.ok(conquerCity(p,r,1000,campaignCity(r.city).boss));
  assert.deepEqual(p.unlocked,['Mogurodon'],'MechaKaiban is not unlocked');assert.deepEqual(p.conquered,['tyo']);assert.equal(r.phase,'over');assert.equal(advanceCity(r),false);
  assert.deepEqual(p.gallery,[kaiju],'the run\'s kaiju, not Atomotitan (who played) or MechaKaiban (who lost)');assert.ok(canViewEnding(p,kaiju));assert.equal(endingFor(kaiju).name,kaiju);
  assert.equal(p.scores.length,1);assert.equal(p.scores[0].kaiju,kaiju);assert.equal(p.scores[0].completed,true);
 }
 // A save that somehow lists him (an older build) never keeps him unlocked.
 const m=new Map<string,string>([[PERMANENT_KEY,JSON.stringify({...emptyPermanent(),unlocked:['Mogurodon','MechaKaiban'],gallery:['MechaKaiban']})]]);
 const loaded=readSaves({getItem:k=>m.get(k)??null,setItem:()=>{},removeItem:()=>{}});assert.deepEqual(loaded.permanent.unlocked,['Mogurodon']);assert.deepEqual(loaded.permanent.gallery,[]);
});

test('the old five districts are an off-route fixture city: verbatim, never on the campaign, in Free Play, saves or progress',()=>{
 const id='tyo-classic',ci=cityIndexOf(id),c=CITIES[ci];assert.ok(ci>=0);assert.equal(c.style,'tyo');assert.equal(c.kaiju,undefined);assert.equal(c.boss,'Atomotitan');assert.equal(c.difficulty,4);
 assert.ok(!CAMPAIGN.includes(id));assert.deepEqual(LEVELS[ci].map(b=>b.name),['Shinjuku District','Chuo Corridor','Crystal Heart','Tokyo Final Offensive','Atomotitan Arena']);
 assert.deepEqual(LEVELS[ci].map(b=>b.screens),[4,6,8,8,4]);assert.deepEqual(LEVELS[ci].map(b=>b.kind),['district','district','stronghold','district','boss']);assert.deepEqual(LEVELS[ci].map(b=>!!b.elevated),[true,true,false,true,false]);
 assert.ok(LEVELS[ci].every(b=>!b.rain),'its rain is the mood\'s, not a level field');
 assert.equal(LEVELS.length,CITIES.length);assert.equal(ci,cityIndexOf('hkg-classic')+1,'appended after hkg-classic, so no city index moved');assert.equal(ci,CITIES.length-1);
 const p={...emptyPermanent(),unlocked:[...KAIJU],conquered:['sfo',id]};
 assert.equal(validFreePlay(p,{kaiju:'Mogurodon',boss:'Mogurodon',city:ci}),false);
 const m=new Map<string,string>([[PERMANENT_KEY,JSON.stringify(p)]]);const loaded=readSaves({getItem:k=>m.get(k)??null,setItem:()=>{},removeItem:()=>{}});assert.deepEqual(loaded.permanent.conquered,['sfo']);
});

test('the Free Play screen lists only campaign cities (tyo-classic not among them), and Tokyo\'s rival defaults to MechaKaiban',async()=>{
 const p=emptyPermanent();p.unlocked=[...KAIJU];p.conquered=[...CAMPAIGN,'tyo-classic'];
 const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));try{h.click('#freeplay');const html:string=h.node('#overlay').innerHTML;
  const options=[...html.matchAll(/<option value="(\d+)"[^>]*>([^<]*)<\/option>/g)].filter(m=>CITIES[+m[1]]&&m[2]===CITIES[+m[1]].name).map(m=>CITIES[+m[1]].id);
  assert.deepEqual(options,CAMPAIGN);assert.ok(!html.includes('classic'));
  h.node('#free-city').value=String(TYO);h.callbacks.get('#free-city:change')!();assert.equal(h.state().freeChoice.boss,'MechaKaiban');
 }finally{h.cleanup();}
});

test('a campaign boots into Tokyo playing Atomotitan, all ten levels load with their rain, and MechaKaiban is the rival at Tokyo Tower',async()=>{
 const h=await bootCampaign(.75,{city:'tyo',kaiju:'Mogurodon'});
 try{let s=h.state();assert.equal(s.cityCode,'TYO');assert.equal(s.activeKaiju,'Atomotitan');assert.equal(s.level.name,'Odaiba');assert.equal(s.stage,1);assert.equal(s.growthCap,1);
  for(let i=0;i<levels.length;i++){assert.ok(h.test().goto(i));h.step(2);s=h.state();assert.equal(s.level.name,levels[i].name);assert.equal(s.activeKaiju,'Atomotitan');assert.ok(s.worldWidth>0);
   assert.equal(s.raining,TYO_RAIN.includes(levels[i].name),`${levels[i].name} rain`);
   if(levels[i].startStage&&!levels[i].secret)assert.equal(s.stage,levels[i].startStage,`${levels[i].name} starts at its stage`);assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));}
  assert.ok(h.test().goto(at('Tokyo Tower')));h.step(2);s=h.state();assert.ok(s.rival);assert.equal(s.bossName,'MechaKaiban');
 }finally{h.cleanup();}
});

test('beating MechaKaiban at Tokyo Tower completes the campaign: no unlock recorded, the ending is the run\'s kaiju',async()=>{
 const h=await bootCampaign(.75,{city:'tyo',kaiju:'Belial'});
 try{assert.ok(h.test().goto(at('Tokyo Tower')));h.step(5);assert.equal(h.state().bossName,'MechaKaiban');
  // The cannon finale (card 8) holds him at each break: land him and put the fight past both, then the last blow.
  h.test().wakeBoss();h.test().cannonSet({i:2});h.step(2);h.test().hurtRival(1e9);
  for(let k=0;k<60*10&&h.state().mode==='playing';k++)h.step();assert.equal(h.state().mode,'conquered');
  const html:string=h.node('#overlay').innerHTML;assert.ok(html.includes('COMPLETE.'),'campaign complete');assert.ok(html.includes('RIVAL MECHAKAIBAN DEFEATED'));assert.ok(!html.includes('UNLOCK RECORDED'),'nobody unlocked');
  const p=JSON.parse(h.saved.get(PERMANENT_KEY)!);assert.ok(!p.unlocked.includes('MechaKaiban'));assert.ok(p.conquered.includes('tyo'));assert.ok(p.gallery.includes('Belial'));assert.ok(!p.gallery.includes('MechaKaiban'));
  h.click('#city-next');assert.equal(h.state().mode,'ending');assert.ok(h.node('#overlay').innerHTML.includes('BELIAL / CAMPAIGN ENDING'));
 }finally{h.release();h.cleanup();}
});

test('the fixture city boots through kaijuTest.gotoCity with the run\'s own kaiju, its exact old layout and rain, Atomotitan in the arena',async()=>{
 const h=await bootCampaign(.75,{city:'tyo-classic',kaiju:'Belial'});
 try{let s=h.state();assert.equal(s.level.name,'Shinjuku District');assert.equal(s.activeKaiju,'Belial');assert.equal(s.cityCode,'TYO');assert.equal(s.raining,true);
  assert.ok(h.test().gotoCity('tyo-classic',4));h.step(2);s=h.state();assert.equal(s.level.name,'Atomotitan Arena');assert.ok(s.rival);assert.equal(s.bossName,'Atomotitan');
 }finally{h.cleanup();}
});
