import {test} from 'node:test';import assert from 'node:assert/strict';
import {CITIES,LEVELS,levelWidth,cityIndexOf} from '../src/levels.ts';
import {emptyPermanent,newRun,checkpointOf,resumeRun,restartCity,latchBlock,nextBlock,conquerCity,advanceCity,loseRun,readSaves,savePermanent,saveCheckpoint,discardLegacySaves,migrateV2Saves,OLD_V2_ROUTE,V2_PERMANENT_KEY,V2_CHECKPOINT_KEY,PERMANENT_KEY,CHECKPOINT_KEY,LEGACY_KEYS,SAVE_VERSION,CAMPAIGN,campaignCity,campaignCityIndex,routeLevels,kaijuFor} from '../src/campaign.ts';
import {createCombat,setGrowth,liftCap,collectCrystal,receiveHit,capHP} from '../src/combat.ts';import {COMBAT as B} from '../src/config.ts';
const memory=()=>{const data=new Map<string,string>();return {data,getItem:(k:string)=>data.get(k)||null,setItem:(k:string,v:string)=>{data.set(k,v);},removeItem:(k:string)=>{data.delete(k);}};};
const ORIGINAL=['nyc-classic','mex-classic','par-classic','hkg-classic','tyo-classic','syd-classic'];
// Play a run's current city to its final level: every route level latches and advances, the last is conquered.
function playCity(p:any,r:any,score=100){restartCity(r);const route=routeLevels(campaignCityIndex(r.city));let levels=1;
 for(const i of route.slice(0,-1)){assert.equal(r.block,i);assert.ok(latchBlock(r));assert.ok(nextBlock(r,score*levels));levels++;}
 assert.ok(conquerCity(p,r,score*10,campaignCity(r.city).boss));return levels;}
test('the original cities (and placeholder Sydney) keep their 30 fixed bounded layouts: 4/6/8/8/4 widths and correct objectives',()=>{const original=ORIGINAL.map(id=>LEVELS[cityIndexOf(id)]);assert.equal(original.flat().length,30);const hashes=new Set();for(const city of LEVELS)for(const b of city){assert.ok(b.buildings.length>=8);hashes.add(b.buildings.map(x=>`${x.x}:${x.w}`).join('|'));for(const x of b.buildings){assert.ok(x.x>=200&&x.x+x.w<levelWidth(b)-70,`${b.name} bounds`);assert.ok(x.hp>0&&(x.value>0||x.prop==='ahuejote'));}for(const x of [...b.street,...b.cars])assert.ok(x>=0&&x<levelWidth(b));}
 for(const city of original){assert.deepEqual(city.map(b=>b.screens),[4,6,8,8,4]);assert.deepEqual(city.map(b=>b.kind),['district','district','stronghold','district','boss']);assert.ok(city.every(b=>b.startStage===undefined&&b.cap===undefined&&!b.secret),'original cities keep today’s growth');}
 assert.equal(hashes.size,LEVELS.flat().length,'every layout is distinct');assert.equal(CITIES[cityIndexOf('nyc')].name,'New York');assert.equal(CITIES[cityIndexOf('nyc')].boss,'Tlézcatl');});
test('campaign route: San Francisco (Mogurodon, boss Kaiban), New York, then the original four with Sydney after Paris; cities are separate from kaiju',()=>{
 assert.deepEqual(CAMPAIGN,['sfo','nyc','mex','par','syd','hkg','tyo']);assert.deepEqual(CAMPAIGN.map(id=>CITIES[cityIndexOf(id)].name),['San Francisco','New York','Mexico City','Paris','Sydney','Hong Kong','Tokyo']);
 assert.deepEqual(CAMPAIGN.map(id=>CITIES[cityIndexOf(id)].boss),['Kaiban','Tlézcatl','Belial','Myrmex','Sargathoth','Atomotitan','MechaKaiban'],'the Paris rework makes Myrmex Paris\'s boss, the Sydney rework Sargathoth Sydney\'s, the Hong Kong rework Atomotitan Hong Kong\'s, and the Tokyo rework MechaKaiban Tokyo\'s');
 const sf=campaignCity(0);assert.equal(sf.code,'SFO');assert.equal(sf.kaiju,'Mogurodon');assert.equal(sf.boss,'Kaiban');assert.equal(CITIES[0],sf,'SF is city 1');
 for(const id of ORIGINAL)assert.equal(CITIES[cityIndexOf(id)].kaiju,undefined,'original cities have no kaiju of their own');assert.equal(CITIES[cityIndexOf('hkg')].kaiju,'Sargathoth','Hong Kong plays Sargathoth since its rework');
 assert.deepEqual(ORIGINAL.map(id=>CITIES[cityIndexOf(id)].difficulty),[0,1,2,3,4,2.5],'military/rival scaling unchanged by SF going first (Sydney slots between Paris and Hong Kong)');assert.equal(sf.difficulty,0);
 const r=newRun('ABC','Kaiban');assert.equal(kaijuFor(r),'Mogurodon','SF plays Mogurodon');r.city=1;assert.equal(kaijuFor(r),'Kaiban','the run’s kaiju carries on through the original cities');
 assert.equal(cityIndexOf('nope'),-1);});
test('San Francisco: 9 route levels plus a secret Alcatraz slot; goals, growth and military tiers per level',()=>{
 const sf=LEVELS[cityIndexOf('sfo')];
 assert.deepEqual(sf.map(b=>b.name),['Embarcadero','Union Square','Chinatown','Nob Hill','Financial District','Fisherman\'s Wharf','The Fault','Bay Bridge','Golden Gate','Alcatraz']);
 assert.deepEqual(sf.map(b=>b.kind),['stronghold','stronghold','district','district','stronghold','stronghold','district','stronghold','boss','district']);
 assert.deepEqual(sf.map(b=>b.startStage),[1,1,1,2,2,2,3,3,3,3]);assert.deepEqual(sf.map(b=>b.cap),[1,1,1,2,2,2,3,3,3,3]);
 assert.deepEqual(sf.map(b=>b.capLift),[undefined,undefined,2,undefined,undefined,3,undefined,undefined,undefined,undefined]);
 assert.deepEqual(sf.map(b=>!!b.secret),[false,false,false,false,false,false,false,false,false,true]);
 assert.deepEqual(routeLevels(cityIndexOf('sfo')),[0,1,2,3,4,5,6,7,8],'Alcatraz is not reachable yet');
 assert.ok(sf.every(b=>b.tier!>=1&&b.tier!<=5));assert.ok(sf.slice(0,9).every(b=>b.buildings.some(x=>x.landmark)||b.kind==='boss'));
 for(const id of ORIGINAL)assert.deepEqual(routeLevels(cityIndexOf(id)),[0,1,2,3,4]);});
test('exactly three uppercase letters; Stage-1 city-boundary checkpoint starts in San Francisco',()=>{for(const i of ['AA','AAAA','A1C','abc','<x>'])assert.throws(()=>newRun(i));const r=newRun('ABC','Mogurodon','test');assert.equal(r.city,0);assert.equal(r.block,0);assert.equal(r.banked,0);assert.deepEqual(checkpointOf(r),{version:3,id:'test',initials:'ABC',kaiju:'Mogurodon',city:0,banked:0});assert.equal(campaignCity(r.city).id,'sfo');});
test('block completion latches; duplicate result cannot advance or award twice',()=>{const r=newRun('ABC');restartCity(r);assert.equal(latchBlock(r),true);assert.equal(latchBlock(r),false);assert.equal(nextBlock(r,500),true);assert.equal(nextBlock(r,500),false);assert.equal(r.block,1);assert.equal(r.blockStart,500);});
test('restart resets whole current city; checkpoint cannot store any mid-block state',()=>{const r=newRun('ABC');r.city=2;r.banked=4000;r.block=3;r.blockStart=1234;r.phase='playing';assert.throws(()=>checkpointOf(r));assert.equal(restartCity(r),true);assert.equal(r.block,0);assert.equal(r.blockStart,0);assert.equal(r.banked,4000);assert.equal(r.city,2);});
test('city clear requires the final level, banks subtotal once and records unlock/conquest by city id',()=>{const p=emptyPermanent(),r=newRun('ABC');restartCity(r);assert.equal(conquerCity(p,r,1000,'Kaiban'),false);r.block=4;assert.equal(conquerCity(p,r,1000,'Kaiban'),false,'SF block 5 is not its final level');r.block=8;assert.equal(conquerCity(p,r,1000,'Kaiban'),true);assert.equal(conquerCity(p,r,1000,'Kaiban'),false);assert.equal(r.banked,1000);assert.ok(p.unlocked.includes('Kaiban'));assert.deepEqual(p.conquered,['sfo']);assert.equal(advanceCity(r),true);assert.equal(r.city,1);assert.equal(r.block,0);assert.equal(checkpointOf(r).banked,1000);
 r.phase='playing';r.block=8;assert.equal(conquerCity(p,r,10,'Tlézcatl'),true,'New York now ends on its ninth route level, Empire State');assert.deepEqual(p.conquered,['sfo','nyc']);});
test('variable levels per city: the route advances level by level and skips secret levels; the last level never latches',()=>{const r=newRun('ABC');restartCity(r);for(let i=0;i<8;i++){assert.ok(latchBlock(r));assert.ok(nextBlock(r,i));}assert.equal(r.block,8);assert.equal(latchBlock(r),false,'Golden Gate ends the city through the boss');r.phase='results';assert.equal(nextBlock(r,0),false,'nothing after Golden Gate on the route (Alcatraz is secret)');});
test('full seven-city run: 9 SF levels + 9 NYC levels + 9 Mexico City levels + 9 Paris levels + 9 Sydney levels + 9 Hong Kong levels + 9 Tokyo levels, banks scores and one completed record',()=>{const p=emptyPermanent(),r=newRun('ABC','Mogurodon','full');const counts:number[]=[];
 for(let city=0;city<CAMPAIGN.length;city++){counts.push(playCity(p,r,100));if(city<CAMPAIGN.length-1){assert.equal(r.phase,'conquered');assert.ok(advanceCity(r));}}
 assert.deepEqual(counts,[9,9,9,9,9,9,9]);assert.equal(r.phase,'over');assert.equal(r.banked,7000);assert.equal(p.scores.length,1);assert.equal(p.scores[0].cities,7);assert.equal(p.scores[0].completed,true);assert.deepEqual(p.conquered,CAMPAIGN);assert.deepEqual(p.unlocked.sort(),['Atomotitan','Belial','Kaiban','Mogurodon','Myrmex','Sargathoth','Tlézcatl']);assert.deepEqual(p.gallery,['Mogurodon']);assert.equal(advanceCity(r),false);});
test('local Top 10 sorts failed and completed records including negative scores',()=>{const p=emptyPermanent();for(let i=0;i<15;i++){const r=newRun('ABC','Mogurodon',`r${i}`);restartCity(r);loseRun(p,r,i-10);}assert.equal(p.scores.length,10);assert.equal(p.scores[0].score,4);assert.equal(p.scores[9].score,-5);});
test('separate versioned storage; quitting resumes at current city Block 1 with banked score',()=>{const m=memory(),p=emptyPermanent(),r=newRun('ABC');r.city=3;r.banked=7000;savePermanent(m,p);saveCheckpoint(m,checkpointOf(r));restartCity(r);r.block=3;const loaded=readSaves(m);assert.equal(loaded.checkpoint?.city,3);const resumed=resumeRun(loaded.checkpoint!);assert.equal(resumed.block,0);assert.equal(resumed.banked,7000);assert.ok(m.data.has(PERMANENT_KEY));assert.ok(m.data.has(CHECKPOINT_KEY));});
test('death clears active checkpoint while keeping permanent unlocks/high scores',()=>{const m=memory(),p=emptyPermanent(),r=newRun('ABC');p.unlocked.push('Kaiban');saveCheckpoint(m,checkpointOf(r));restartCity(r);loseRun(p,r,123);savePermanent(m,p);saveCheckpoint(m,null);const loaded=readSaves(m);assert.equal(loaded.checkpoint,null);assert.ok(loaded.permanent.unlocked.includes('Kaiban'));assert.equal(loaded.permanent.scores[0].score,123);});
test('corrupt, unsupported or blocked storage never crashes the game',()=>{for(const bad of ['{bad',JSON.stringify({version:99}),JSON.stringify({version:2,city:99,banked:NaN})]){const m=memory();m.setItem(PERMANENT_KEY,bad);m.setItem(CHECKPOINT_KEY,bad);const saved=readSaves(m);assert.equal(saved.checkpoint,null);assert.ok(saved.permanent.unlocked.includes('Mogurodon'));}const blocked={getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('blocked');},removeItem:()=>{throw Error('blocked');}};assert.equal(readSaves(blocked).available,false);assert.equal(savePermanent(blocked,emptyPermanent()),false);assert.equal(saveCheckpoint(blocked,null),false);});
test('campaign starts in HTTP previews without crypto.randomUUID',()=>{const descriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto');Object.defineProperty(globalThis,'crypto',{value:{},configurable:true});try{const r=newRun('ABC');assert.ok(r.id.length>5);assert.equal(r.phase,'boundary');}finally{if(descriptor)Object.defineProperty(globalThis,'crypto',descriptor);else delete (globalThis as any).crypto;}});
test('save version bump: v3 keys under the kaiju-arcade prefix; v1 saves are ignored and discarded, never migrated',()=>{
 assert.equal(SAVE_VERSION,3);assert.equal(PERMANENT_KEY,'kaiju-arcade:permanent:v3');assert.equal(CHECKPOINT_KEY,'kaiju-arcade:campaign:v3');
 assert.deepEqual(LEGACY_KEYS,['kaiju-arcade:permanent:v1','kaiju-arcade:campaign:v1','kaiju-arcade:permanent:v2','kaiju-arcade:campaign:v2']);
 const m=memory();m.setItem(LEGACY_KEYS[0],JSON.stringify({version:1,unlocked:['Mogurodon','Kaiban'],conquered:[0,1],gallery:[],scores:[]}));m.setItem(LEGACY_KEYS[1],JSON.stringify({version:1,id:'old',initials:'OLD',kaiju:'Kaiban',city:1,banked:900}));
 migrateV2Saves(m);let saved=readSaves(m);assert.equal(saved.checkpoint,null);assert.deepEqual(saved.permanent.unlocked,['Mogurodon']);assert.deepEqual(saved.permanent.conquered,[]);
 // A v1- or v2-shaped record under the v3 key is rejected too.
 m.setItem(CHECKPOINT_KEY,JSON.stringify({version:1,id:'old',initials:'OLD',kaiju:'Kaiban',city:1,banked:900}));assert.equal(readSaves(m).checkpoint,null);
 m.setItem(CHECKPOINT_KEY,JSON.stringify({version:2,id:'old',initials:'OLD',kaiju:'Kaiban',city:1,banked:900}));assert.equal(readSaves(m).checkpoint,null);
 discardLegacySaves(m);for(const k of LEGACY_KEYS)assert.equal(m.data.has(k),false);
 const p=emptyPermanent();p.conquered=['sfo','nope' as any,'nyc'];savePermanent(m,p);saveCheckpoint(m,checkpointOf(newRun('NEW','Mogurodon','v3')));saved=readSaves(m);assert.deepEqual(saved.permanent.conquered,['sfo','nyc'],'unknown city ids are dropped');assert.equal(saved.checkpoint?.version,3);
 m.setItem(CHECKPOINT_KEY,JSON.stringify({...checkpointOf(newRun('NEW')),city:CAMPAIGN.length}));assert.equal(readSaves(m).checkpoint,null,'a city past the route is rejected');
 m.setItem(CHECKPOINT_KEY,JSON.stringify({...checkpointOf(newRun('NEW')),city:CAMPAIGN.length-1}));assert.equal(readSaves(m).checkpoint?.city,6,'Tokyo, the seventh city, is accepted');});
// v2 -> v3 migration (route shuffle card 3): a v2 checkpoint resumes in the same city, a v2 permanent save carries over, the v2 keys go.
const v2Checkpoint=(city:number,extra={})=>JSON.stringify({version:2,id:'old',initials:'OLD',kaiju:'Belial',city,banked:4321,...extra});
const boot=(m:ReturnType<typeof memory>)=>{migrateV2Saves(m);discardLegacySaves(m);return readSaves(m);};
test('v2 migration: a checkpoint at each old position resumes in the same city (hkg 4 -> 5, tyo 5 -> 6)',()=>{
 assert.deepEqual(OLD_V2_ROUTE,['sfo','nyc','mex','par','hkg','tyo']);
 for(let p=0;p<OLD_V2_ROUTE.length;p++){const m=memory();m.setItem(V2_CHECKPOINT_KEY,v2Checkpoint(p));const saved=boot(m);
  assert.ok(saved.checkpoint,`v2 position ${p} survives`);assert.equal(CAMPAIGN[saved.checkpoint!.city],OLD_V2_ROUTE[p],`v2 position ${p} stays in ${OLD_V2_ROUTE[p]}`);
  assert.equal(saved.checkpoint!.version,3);assert.equal(saved.checkpoint!.banked,4321);assert.equal(saved.checkpoint!.kaiju,'Belial');assert.equal(saved.checkpoint!.initials,'OLD');
  assert.equal(m.data.has(V2_CHECKPOINT_KEY),false,'the v2 key is removed');assert.ok(m.data.has(CHECKPOINT_KEY),'written under the v3 key');}
 assert.deepEqual(OLD_V2_ROUTE.map((_,p)=>{const m=memory();m.setItem(V2_CHECKPOINT_KEY,v2Checkpoint(p));return boot(m).checkpoint!.city;}),[0,1,2,3,5,6]);
 const hk=memory();hk.setItem(V2_CHECKPOINT_KEY,v2Checkpoint(4));assert.equal(campaignCity(boot(hk).checkpoint!.city).boss,'Atomotitan','an old Hong Kong run now faces Atomotitan (HKG rework)');});
test('v2 migration: the permanent save carries over as is, and a v3 save round-trips untouched',()=>{
 const m=memory(),old={version:2,unlocked:['Mogurodon','Kaiban','Tlézcatl','Belial','Myrmex'],conquered:['sfo','nyc','mex','par','hkg'],gallery:['Mogurodon'],secrets:[],
  scores:[{id:'a',initials:'AAA',kaiju:'Mogurodon',score:9000,cities:6,completed:true},{id:'b',initials:'BBB',kaiju:'Kaiban',score:500,cities:4,completed:false}]};
 m.setItem(V2_PERMANENT_KEY,JSON.stringify(old));const saved=boot(m);
 assert.deepEqual(saved.permanent.unlocked,old.unlocked,'Myrmex stays unlocked for a player who had conquered Hong Kong');assert.deepEqual(saved.permanent.conquered,old.conquered);
 assert.deepEqual(saved.permanent.scores,old.scores,'record city counts stay valid and an old full run stays completed');assert.deepEqual(saved.permanent.gallery,['Mogurodon']);
 assert.equal(m.data.has(V2_PERMANENT_KEY),false);assert.equal(JSON.parse(m.data.get(PERMANENT_KEY)!).version,3);
 // A v3 save round-trips; a stale v2 save next to it never overwrites it.
 const n=memory(),p=emptyPermanent();p.unlocked.push('Atomotitan');p.conquered=['tyo'];savePermanent(n,p);const r=newRun('NEW','Myrmex','v3');r.city=5;r.banked=77;saveCheckpoint(n,checkpointOf(r));
 n.setItem(V2_PERMANENT_KEY,JSON.stringify(old));n.setItem(V2_CHECKPOINT_KEY,v2Checkpoint(0));const again=boot(n);
 assert.deepEqual(again.permanent.unlocked,['Mogurodon','Atomotitan']);assert.deepEqual(again.permanent.conquered,['tyo']);assert.deepEqual(again.checkpoint,checkpointOf(r));
 assert.equal(n.data.has(V2_PERMANENT_KEY),false);assert.equal(n.data.has(V2_CHECKPOINT_KEY),false);});
test('v2 migration: garbage v2 saves are ignored (and removed), never thrown on',()=>{
 for(const bad of ['{bad','null','[]','7',JSON.stringify({version:99}),JSON.stringify({version:2}),v2Checkpoint(6),v2Checkpoint(-1),v2Checkpoint(1.5),v2Checkpoint(0,{kaiju:'Godzilla'}),v2Checkpoint(0,{initials:'no'}),v2Checkpoint(0,{banked:'x'})]){
  const m=memory();m.setItem(V2_PERMANENT_KEY,bad);m.setItem(V2_CHECKPOINT_KEY,bad);let saved!:ReturnType<typeof readSaves>;assert.doesNotThrow(()=>{saved=boot(m);},bad);
  assert.equal(saved.checkpoint,null,bad);assert.ok(saved.permanent.unlocked.includes('Mogurodon'));assert.equal(m.data.has(V2_PERMANENT_KEY),false);assert.equal(m.data.has(V2_CHECKPOINT_KEY),false);}
 const blocked={getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('blocked');},removeItem:()=>{throw Error('blocked');}};assert.doesNotThrow(()=>migrateV2Saves(blocked));assert.doesNotThrow(()=>migrateV2Saves(undefined));});
test('beating each moved boss unlocks the right kaiju: Sydney -> Sargathoth, Hong Kong -> Atomotitan, Tokyo -> nobody (MechaKaiban is no roster kaiju; the gallery ending)',()=>{
 for(const [id,boss,n] of [['syd','Sargathoth',9],['hkg','Atomotitan',9],['tyo',null,9]] as const){const p=emptyPermanent(),r=newRun('ABC','Belial',id);r.city=CAMPAIGN.indexOf(id);
  const levels=playCity(p,r);assert.equal(levels,n);if(boss)assert.ok(p.unlocked.includes(boss),`${id} unlocks ${boss}`);else assert.deepEqual(p.unlocked,['Mogurodon'],`${id} unlocks nobody`);assert.deepEqual(p.conquered,[id]);
  assert.deepEqual(p.gallery,id==='tyo'?['Belial']:[],'only the final city (Tokyo) unlocks the run kaiju’s ending');assert.equal(r.phase,id==='tyo'?'over':'conquered');}});
test('growth: a level sets the start stage and cap; shards cannot grow past the cap and HP stops just under the next stage',()=>{
 const s=createCombat();assert.equal(s.cap,3);assert.equal(s.floor,1);setGrowth(s,1,1);assert.equal(s.stage,1);assert.equal(s.hp,B.startHP);
 collectCrystal(s,200);assert.equal(s.stage,1,'capped at Stage 1');assert.equal(s.hp,capHP(1));assert.ok(s.hp<B.up[0]);assert.equal(s.transform,0);
 setGrowth(s,2,2);assert.equal(s.stage,2);assert.equal(s.hp,B.up[0],'enters Stage 2 at its threshold');collectCrystal(s,200);assert.equal(s.stage,2);assert.equal(s.hp,capHP(2));assert.equal(s.superCharge,0);
 setGrowth(s,2,2);assert.equal(s.hp,capHP(2),'already at the start stage: HP carries over');
 setGrowth(s,3,3);assert.equal(s.stage,3);assert.equal(s.hp,B.up[1]);collectCrystal(s,8);assert.equal(s.hp,B.maxHP);});
test('soft floor: shrink one stage below the level start, never below Stage 1; a hit can still kill',()=>{
 const s=createCombat();setGrowth(s,3,3);assert.equal(s.floor,2);s.staggerGuard=99;
 receiveHit(s,30,'military');assert.equal(s.stage,2,'drops to Stage 2');s.transform=0;receiveHit(s,40,'military');assert.ok(s.hp<B.down[0]);assert.equal(s.stage,2,'never below Stage 2 in Act 3');
 receiveHit(s,999,'military');assert.equal(s.dead,true);
 const a=createCombat();setGrowth(a,2,2);assert.equal(a.floor,1);a.staggerGuard=99;receiveHit(a,40,'military');assert.equal(a.stage,1,'Act 2 can drop to Stage 1');
 const b=createCombat();setGrowth(b,1,1);assert.equal(b.floor,1);});
test('cap lift hook: lifting the cap mid-level grows you straight into the next stage through the transform',()=>{
 const s=createCombat();setGrowth(s,1,1);assert.equal(liftCap(s,1),false,'no lift without a higher cap');assert.equal(liftCap(s,2),true);assert.equal(s.cap,2);assert.equal(s.stage,2);assert.ok(s.transform>0,'uses the transform');
 collectCrystal(s,200);assert.equal(s.stage,2,'still capped at the new cap');
 const w=createCombat();setGrowth(w,2,2);assert.equal(liftCap(w,3),true);assert.equal(w.stage,3);assert.equal(w.floor,1,'the floor follows the level start, not the lift');});
test('Free Play and the original cities stay fully dynamic: no cap, Stage 1 floor',()=>{const s=createCombat();assert.equal(s.cap,3);assert.equal(s.floor,1);collectCrystal(s,200);assert.equal(s.stage,3);});
