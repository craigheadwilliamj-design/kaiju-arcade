import {test} from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {bootGame,bootCampaign} from './helpers/game-harness.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,newRun,restartCity,conquerCity,KAIJU} from '../src/campaign.ts';
import {FIRE as FI,TWISTS as TW} from '../src/config.ts';
import {shapeParts,checkParts} from '../src/hitbox.ts';
// Route shuffle card 2: Sydney is a complete placeholder city (Hong Kong's five districts mirrored). Card 3 put it on the route after Paris.
// The SYD rework (docs/SYD_REWORK.md, card 1) moved those five districts verbatim to the off-route fixture city 'syd-classic' (SYC); the
// level-content tests below run there. 'syd' is the reworked route city: Myrmex plays it, Sargathoth is its boss.
const SYD=cityIndexOf('syd'),SYC=cityIndexOf('syd-classic');

test('Sydney is appended after nyc-classic and sits on the route after Paris: in CAMPAIGN, Free Play once conquered, and records',async()=>{
 assert.equal(CITIES[SYD+1].id,'mex-classic','mex-classic is appended after Sydney');assert.equal(SYD,CITIES.length-6,'Sydney is sixth from last');assert.equal(CITIES[SYD+2].id,'par-classic','par-classic is appended after mex-classic');assert.equal(SYC,SYD+3,'syd-classic is appended after par-classic');assert.equal(CITIES[SYD+4].id,'hkg-classic','hkg-classic is appended after syd-classic');assert.equal(CITIES[SYD+5].id,'tyo-classic','tyo-classic is appended after hkg-classic');assert.equal(CITIES[SYD-1].id,'nyc-classic','after the classic fixture');assert.equal(LEVELS.length,CITIES.length);
 assert.equal(CAMPAIGN.indexOf('syd'),CAMPAIGN.indexOf('par')+1,'Sydney follows Paris');assert.equal(CAMPAIGN.indexOf('hkg'),CAMPAIGN.indexOf('syd')+1,'Hong Kong follows Sydney');
 const c=CITIES[SYD];assert.equal(c.name,'Sydney');assert.equal(c.code,'SYD');assert.equal(c.boss,'Sargathoth');assert.equal(c.difficulty,2.5);assert.equal(c.style,'syd');assert.equal(c.kaiju,'Myrmex');
 assert.ok(c.mood.lights<=.2,'harbour daylight');assert.ok(c.material.glass);
 // Conquering Sydney records it by id and unlocks Sargathoth.
 const p=emptyPermanent(),r=newRun('ABC','Mogurodon','r');r.city=CAMPAIGN.indexOf('syd');restartCity(r);r.block=8;assert.ok(conquerCity(p,r,10,'Sargathoth'));assert.deepEqual(p.conquered,['syd']);assert.ok(p.unlocked.includes('Sargathoth'));
 // Free Play lists Sydney once conquered, and not before.
 const q=emptyPermanent();q.conquered=[...CAMPAIGN];q.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(q)]]));
 try{h.click('#freeplay');const html=h.node('#overlay').innerHTML;assert.ok(html.includes('Hong Kong'),'the city list rendered');assert.ok(html.includes('Sydney'),'Sydney in Free Play once conquered');}finally{h.release();h.cleanup();}
 const u=emptyPermanent();u.conquered=CAMPAIGN.filter(id=>id!=='syd');u.unlocked=[...KAIJU];const g=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(u)]]));
 try{g.click('#freeplay');const html=g.node('#overlay').innerHTML;assert.ok(html.includes('Hong Kong'));assert.ok(!html.includes('Sydney'),'no Sydney in Free Play before it is conquered');}finally{g.release();g.cleanup();}
});

test('the old Sydney districts (syd-classic) mirror Hong Kong: five districts at 4/6/8/8/4, the same kinds and slots, its own landmarks, junk and power',()=>{
 const syd=LEVELS[SYC],hk=LEVELS[cityIndexOf('hkg-classic')];
 assert.deepEqual(syd.map(b=>b.name),['The Rocks','George Street','Barangaroo Bastion','Harbour Bridge Assault','Myrmex Arena']);
 assert.deepEqual(syd.map(b=>b.screens),[4,6,8,8,4]);assert.deepEqual(syd.map(b=>b.kind),hk.map(b=>b.kind));
 assert.deepEqual(syd.map(b=>b.start!==undefined),hk.map(b=>b.start!==undefined));assert.deepEqual(syd.map(b=>!!b.grids),hk.map(b=>!!b.grids));
 const marks=syd.map(b=>b.buildings.filter(x=>x.landmark).map(x=>`${x.label}|${x.shape}`));
 assert.deepEqual(marks,[['SYDNEY OPERA HOUSE|sails','CUSTOMS HOUSE|dome','AMP BUILDING|tower'],['QUEEN VICTORIA BUILDING|dome','GPO SYDNEY|tower','SYDNEY TOWER|needle'],[],
  ['LUNA PARK|arch','TOWN HALL|tower',"ST MARY'S CATHEDRAL|twin",'CROWN SYDNEY|needle'],[]]);
 assert.deepEqual(marks.map(m=>m.length),hk.map(b=>b.buildings.filter(x=>x.landmark).length),'one landmark per Hong Kong landmark slot');
 // The stronghold mirrors Harbour Stronghold's rules: crystal barriers, no landmarks; the arena is the same shape as HK's.
 assert.equal(syd[2].buildings.filter(x=>x.label==='BARRIER').length,hk[2].buildings.filter(x=>x.label==='BARRIER').length);
 assert.equal(syd[4].buildings.length,hk[4].buildings.length);
 // The Rocks and the Milsons Point side climb gentle terraces; George Street is flat.
 assert.deepEqual(syd.map(b=>!!b.ground),[true,false,false,true,false]);
 // Street junk is Sydney's own: bus shelters and wheelie bins, and nobody else's.
 const props=new Set(syd.flatMap(b=>b.buildings.map(x=>x.prop).filter(Boolean)));assert.deepEqual([...props].sort(),['bin','shelter']);
 for(const [i,city] of LEVELS.entries())if(i!==SYD&&i!==SYC)for(const b of city)assert.ok(!b.buildings.some(x=>x.prop==='shelter'||x.prop==='bin'),`${b.name} has no Sydney junk`);
 // Every level has a wind direction; no other city's level does (the reworked Sydney sets its own per level in the act cards).
 assert.deepEqual(syd.map(b=>b.wind),[1,-1,1,-1,1]);assert.ok(LEVELS.every((c,i)=>i===SYC||i===SYD||c.every(b=>b.wind===undefined)));
});

test('Sydney landmark shapes: the Opera House sails and Sydney Tower have sound hitbox parts',()=>{
 for(const sh of ['sails','needle']){const parts=shapeParts(sh,'syd',190,500);assert.deepEqual(checkParts({x:0,w:190,h:500,parts}),[],sh);}
 assert.notDeepEqual(shapeParts('needle','syd',190,500),shapeParts('needle','hkg',190,500),'Sydney Tower is not the Bank of China lattice');
 assert.deepEqual(shapeParts('needle','tyo',190,500),shapeParts('needle','tyo',190,500));
 const opera=LEVELS[SYC][0].buildings.find(x=>x.label==='SYDNEY OPERA HOUSE')!;assert.equal(opera.parts!.length,4);assert.ok(opera.parts!.every(p=>p.x>=0&&p.x+p.w<=opera.w));
});

// Every other city still produces the data it did before Sydney arrived. Route card 3 moved Hong Kong's and Tokyo's bosses and renamed
// their arenas: their pins are the new data, and putting the old boss and arena name back reproduces the card-2 pins exactly (so
// nothing else about either city moved).
// Card 2: the project schedule (`mecha`, `launch`); card 3: `resonance`.
const TYO_CARD_FIELDS=['mecha','launch','resonance'];
test('every other city is unchanged by Sydney (pinned data hashes); Hong Kong and Tokyo changed only boss and arena name',()=>{
 const hash=(c:unknown,l:unknown)=>createHash('sha256').update(JSON.stringify([c,l])).digest('hex').slice(0,16);
 const pins:Record<string,string>={sfo:'446c99c059a28154',nyc:'0104bfe600b5f113',mex:'374a15b3fd9cf538',par:'98a6f1c4f315393f',hkg:'53f92b13ea96db4b',tyo:'89f929d94818c3cb','nyc-classic':'5f48ba99179897a7',syd:'ca5cfb61b889d6c6'};
 for(const [id,pin] of Object.entries(pins)){const i=cityIndexOf(id);assert.equal(hash(CITIES[i],LEVELS[i]),pin,id);}
 // The Tokyo rework's cards add opt-in level fields (TYO_CARD_FIELDS) and rebuild levels act by act (card 4: Odaiba, Shimbashi, Akihabara).
 // Every level not yet rebuilt, with the card fields stripped, is still the scaffold's level exactly; each card drops the levels it rebuilds from this list.
 {const i=cityIndexOf('tyo'),lv=(b:object)=>createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(b).filter(([k])=>!TYO_CARD_FIELDS.includes(k))))).digest('hex').slice(0,16);
  const scaffold:Record<string,string>={'Shibuya':'5b87b4669ce5a790','Shinjuku':'81d56ad5e13ddb48','The Shinkansen line':'98942e4a6573f2c0','Asakusa and the Sumida':'5fabf72042649e6d','Ichigaya':'c5c6a21b32920c9a','Tokyo Tower':'d33059a235894127','Sumida River Fireworks':'e73c0b2c9f377d27'};
  for(const [name,pin] of Object.entries(scaffold)){const b=LEVELS[i].find(x=>x.name===name);assert.ok(b,name);assert.equal(lv(b!),pin,`tyo ${name} is still the scaffold level`);}}
 // HKG card 2b added the opt-in water gates (`ebb`, `booms`) to San Francisco, New York and Mexico City: strip them and the old pins come back.
 for(const [id,pin] of [['sfo','3821996d89f9ea38'],['nyc','1cad94c8ae45aeff'],['mex','ffbbefc5d6245652']]){const i=cityIndexOf(id);assert.equal(hash(CITIES[i],LEVELS[i].map(({ebb,booms,...b})=>b)),pin,`${id} without the water gates`);}
 // The fixture city is provably the old Mexico City: put back its id and name, strip the opt-in `sinking`, and the old pin comes back.
 assert.equal(hash({...CITIES[cityIndexOf('mex-classic')],id:'mex',name:'Mexico City'},LEVELS[cityIndexOf('mex-classic')].map(({sinking,...b})=>b)),'faec75a8f7fe52bc','mex-classic is the old mex');
 // Likewise par-classic is the old Paris: put back its id and name, strip the opt-in `catacombs`, and the old par pin comes back.
 assert.equal(hash({...CITIES[cityIndexOf('par-classic')],id:'par',name:'Paris'},LEVELS[cityIndexOf('par-classic')].map(({catacombs,...b})=>b)),'990f83d9c463c3ec','par-classic is the old par');
 // And syd-classic is the old Sydney: put back its id and name and the old syd pin comes back.
 // Since the HKG rework, hkg-classic is the old Hong Kong: put back its id and name and the old hkg pin comes back.
 assert.equal(hash({...CITIES[cityIndexOf('hkg-classic')],id:'hkg',name:'Hong Kong'},LEVELS[cityIndexOf('hkg-classic')]),'356aa6c01e5bfa81','hkg-classic is the old hkg');
 assert.equal(hash({...CITIES[SYC],id:'syd',name:'Sydney'},LEVELS[SYC]),'c48377034c91970d','syd-classic is the old syd');
 // Since the TYO rework, tyo-classic is the old Tokyo: put back its id and name and the old tyo pin comes back.
 assert.equal(hash({...CITIES[cityIndexOf('tyo-classic')],id:'tyo',name:'Tokyo'},LEVELS[cityIndexOf('tyo-classic')]),'672acd4b9f59803b','tyo-classic is the old tyo');
 const before:Record<string,[string,string,string]>={hkg:['Myrmex','Myrmex Arena','632e028bbec24fc1'],tyo:['Sargathoth','Sargathoth Arena','62f20fc8576f066d']};
 // (Hong Kong's and Tokyo's card-3 data now live in hkg-classic and tyo-classic: put back their id and name as well.)
 const home:Record<string,{id:string,name:string}>={hkg:{id:'hkg',name:'Hong Kong'},tyo:{id:'tyo',name:'Tokyo'}};
 for(const [id,[boss,arena,pin]] of Object.entries(before)){const i=cityIndexOf(`${id}-classic`),back=home[id];assert.equal(hash({...CITIES[i],...back,boss},LEVELS[i].map((b,k)=>k===4?{...b,name:arena}:b)),pin,`${id} before card 3`);}
 assert.deepEqual([LEVELS[cityIndexOf('hkg-classic')][4].name,LEVELS[cityIndexOf('tyo-classic')][4].name],['Sargathoth Arena','Atomotitan Arena']);
});

// Two neighbours of a building, one on each side, both within the ordinary fire reach.
function flanked(s:any){const solid=s.buildings.map((b:any,i:number)=>({...b,i})).filter((b:any)=>b.hp>0&&b.kind!=='tiny'&&!b.role&&!b.landmark).sort((a:any,b:any)=>a.x-b.x);
 for(let k=1;k<solid.length-1;k++){const [w,c,e]=[solid[k-1],solid[k],solid[k+1]];if(c.x-(w.x+w.w)<FI.reach&&e.x-(c.x+c.w)<FI.reach)return {west:w.i,mid:c.i,east:e.i};}return null;}

test('real loop: the southerly buster pushes fire downwind and damps it upwind; smoke drifts with it',async()=>{
 // A low random seed so the fires throw smoke particles (the harness pins Math.random).
 const h=await bootCampaign(.1,{city:'syd-classic'});
 try{h.test().shield(600);h.step(10);let s=h.state();assert.equal(s.cityCode,'SYD');assert.equal(s.wind,1,'The Rocks blows east');
  const f=flanked(s)!;assert.ok(f,'a building with a neighbour each side');h.test().torch(f.mid);
  let east=-1,west=-1;for(let n=0;n<60*40&&(east<0||west<0);n++){h.step();const b=h.state().blazeList;if(east<0&&b.includes(f.east))east=n;if(west<0&&b.includes(f.west))west=n;}
  assert.ok(east>=0,'the downwind neighbour caught');assert.ok(west<0||west>east*2,`downwind first and much sooner (east ${east}, west ${west})`);
  // Smoke: the particles over the fires drift east on average.
  assert.ok(h.state().blazes>0);assert.ok(h.state().particleDrift>TW.smokeDrift*.5,`smoke drifts downwind (${h.state().particleDrift})`);
 }finally{h.release();h.cleanup();}
});

test('real loop: embers jump one gap downwind in Sydney and never do in Hong Kong',async()=>{
 // The nearest downwind building past the ordinary reach but within emberReach catches from embers alone.
 const jump=(s:any,dir:number)=>{const solid=s.buildings.map((b:any,i:number)=>({...b,i})).filter((b:any)=>b.hp>0&&b.kind!=='tiny'&&!b.role).sort((a:any,b:any)=>a.x-b.x);
  for(let k=0;k<solid.length;k++){const c=solid[k],nb=solid[k+dir],back=solid[k-dir];if(!nb)continue;const gap=dir>0?nb.x-(c.x+c.w):c.x-(nb.x+nb.w);
   const backGap=back?(dir>0?c.x-(back.x+back.w):back.x-(c.x+c.w)):Infinity;if(gap>=FI.reach&&gap<TW.emberReach&&backGap>=FI.reach&&!c.landmark)return {from:c.i,to:nb.i};}return null;};
 const run=async(city:string,block:number,dir:number)=>{const h=await bootCampaign(.75,{city});
  try{if(!city.endsWith('-classic'))h.test().goto(block);else h.test().gotoCity(city,block);h.test().shield(600);h.step(10);const s=h.state();const j=jump(s,dir);assert.ok(j,`${city}: a gap to jump`);h.test().torch(j!.from);
   let caught=false;for(let n=0;n<60*45&&!caught;n++){h.step();caught=h.state().blazeList.includes(j!.to);}return {caught,wind:h.state().wind};}finally{h.release();h.cleanup();}};
 const syd=await run('syd-classic',1,-1);assert.equal(syd.wind,-1,'George Street blows west');assert.ok(syd.caught,'embers carried the fire over the gap');
 const hk=await run('hkg-classic',1,-1);assert.equal(hk.wind,0,'no wind in Hong Kong');assert.equal(hk.caught,false,'a gap stops the fire in Hong Kong');
});

test('the wind twist is on only where a level sets it (the old Sydney districts), in its authored direction per level',async()=>{
 const h=await bootCampaign(.75,{city:'syd-classic'});
 try{for(const c of CITIES){h.test().gotoCity(c.id,0);h.step(2);assert.equal(h.state().wind,LEVELS[cityIndexOf(c.id)][0].wind??0,c.id);}
  for(let b=0;b<5;b++){h.test().gotoCity('syd-classic',b);h.step(2);assert.equal(h.state().wind,LEVELS[SYC][b].wind,`old Sydney block ${b}`);}
 }finally{h.release();h.cleanup();}
});

test('real loop: the old Myrmex Arena (syd-classic) loads Myrmex as the rival, under Sydney skies',async()=>{
 const h=await bootCampaign(.75,{city:'syd-classic'});
 try{h.test().gotoCity('syd-classic',4);h.step(20);const s=h.state();assert.equal(s.cityCode,'SYD');assert.ok(s.rival,'a rival');assert.equal(s.bossName,'Myrmex');
  const {CAMPAIGN:P,MYRMEX_BOSS:MB}=await import('../src/config.ts');assert.equal(s.bossHP,P.bossHP*(1+2.5*.1)*MB.hpScale,'difficulty 2.5 (and his kit\'s hpScale, PAR card 5)');}finally{h.release();h.cleanup();}
});
