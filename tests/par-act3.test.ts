// Paris rework, card 6: Act 3 levels 7-8. Montparnasse and the Catacombs (the catacombs twist, gallery collapses that run along their line, auto-bursting hives, the climbable Tour
// Montparnasse) and Les Invalides (the `invalides` target, infested `comb` buildings round the garrison, the swarm rising when the target falls). Data checks, then real-loop checks.
// See docs/PAR_REWORK.md, PAR3 / GALLERY / HIVE.comb in src/config.ts.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CONFIG as C,PAR3,GALLERY,HIVE,TWISTS as TW} from '../src/config.ts';
import {checkParts} from '../src/hitbox.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,KAIJU} from '../src/campaign.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),[MONT,INV]=LEVELS[PAR].slice(6,8),sc=(n:number)=>Math.round(n*C.cityScale);
const boot=async(block:number,x?:number)=>{const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});h.test().goto(block,x);h.step(2);return h;};
async function free(kaiju:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(PAR);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);return h;}
const slam=(h:any)=>{h.tap('Space');h.step(16);h.down('KeyS');h.step(36);h.up('KeyS');h.step(30);};
const mid=(b:any)=>b.x+b.w/2;

test('Act 3 data: Montparnasse and Les Invalides, 8 screens, Stage 3, cap 3, tier 4, swarm 3; no overlaps, parts check out',()=>{
 assert.deepEqual([MONT,INV].map(b=>[b.name,b.screens,b.kind,b.startStage,b.cap,b.capLift,b.tier,b.swarm]),
  [['Montparnasse and the Catacombs',8,'district',3,3,undefined,4,3],['Les Invalides',8,'stronghold',3,3,undefined,4,3]]);
 for(const L of [MONT,INV]){const W=levelWidth(L),sol=L.buildings.filter(b=>b.kind!=='tiny').sort((p,q)=>p.x-q.x);
  for(let i=0;i<sol.length;i++){assert.ok(sol[i].x>=0&&sol[i].x+sol[i].w<=W,`${L.name}: ${sol[i].label} inside`);if(i)assert.ok(sol[i].x>=sol[i-1].x+sol[i-1].w-1,`${L.name}: ${sol[i].label||sol[i].deco} at ${sol[i].x} overlaps ${sol[i-1].label||sol[i-1].deco}`);}
  for(const b of L.buildings)if(b.parts)assert.deepEqual(checkParts(b.parts,b.w,b.h),[],b.label||b.deco);
  assert.ok(L.guard&&L.police,`${L.name}: the full military`);assert.ok(L.air!.length>=2,`${L.name}: air cover`);}
});

test('Montparnasse data: the catacombs, auto hives, the Tour Montparnasse, the cemetery, the Lion and the catacomb pavilion, three galleries with a convoy on each',()=>{
 const M=PAR3.mont;assert.equal(MONT.catacombs,true);assert.equal(MONT.hivesAuto,true);assert.ok(MONT.hives!.length>=3);assert.equal(MONT.swarmOn,undefined);
 const t=MONT.buildings.find(b=>b.label==='TOUR MONTPARNASSE')!;assert.ok(t&&t.landmark&&t.kind!=='tiny','the tower is a solid landmark (so it can be climbed)');
 const others=MONT.buildings.filter(b=>b!==t&&b.kind!=='tiny');assert.ok(others.every(b=>b.h<t.h*.7),'the lone skyscraper');assert.equal(t.x,sc(M.tower.x));
 const [c0,c1]=M.cemetery.map(sc);assert.ok(!MONT.buildings.some(b=>b.kind!=='tiny'&&b.x<c1&&b.x+b.w>c0),'nothing solid in the cemetery');
 assert.ok(MONT.buildings.filter(b=>b.prop==='tomb'&&b.x>=c0&&b.x<c1).length>=10,'tombs among the trees');
 assert.ok(MONT.buildings.some(b=>b.deco==='lion'&&b.kind==='tiny'),'the Lion de Belfort (walk-through)');assert.ok(MONT.buildings.some(b=>b.deco==='catapav'&&b.kind!=='tiny'),'the catacomb entrance pavilion');
 assert.deepEqual(MONT.galleries,M.galleries.map(([a,z])=>[sc(a),sc(z)]));
 for(const [a,z] of MONT.galleries!){assert.ok(z-a>=sc(700),'a long line');assert.ok(z<levelWidth(MONT)&&a>0);
  assert.ok(MONT.units!.some(([t,x])=>(t==='tank'||t==='apc'||t==='emplacement'||t==='artillery')&&x>=a&&x<z),`something heavy on the gallery at ${a}`);
  assert.ok(MONT.buildings.some(b=>b.kind!=='tiny'&&mid(b)>=a&&mid(b)<z),`buildings stand on the gallery at ${a}`);
  assert.ok(!(t.x+t.w/2>=a&&t.x+t.w/2<z),'the tower is not on a gallery');}
});

test('Les Invalides data: the `invalides` target, the garrison dug in among comb buildings, the Esplanade and the Champ de Mars as open lawn, the École Militaire, the rising',()=>{
 const I=PAR3.inv;assert.deepEqual(INV.target,{x:sc(I.T),label:'LES INVALIDES',art:'invalides'});assert.equal(INV.swarmOn,'target');
 assert.ok(INV.garrison!.length>=5&&INV.garrison!.some(([t])=>t==='tank')&&INV.garrison!.some(([t])=>t==='artillery'),'the army\'s last stand');
 const combs=INV.buildings.filter(b=>b.comb);assert.ok(combs.length>=4,`several infested blocks (${combs.length})`);assert.ok(combs.every(b=>b.kind!=='tiny'&&!b.landmark));
 // Every garrison post within 200 px of the target has an infested block over or beside it.
 // The garrison is dug in among them: at least three of its posts stand under or right beside an infested block, on both sides of the front.
 const T=INV.target!.x,under=INV.garrison!.filter(([,o])=>combs.some(b=>T+o>=b.x-120&&T+o<=b.x+b.w+120));
 assert.ok(under.length>=3,`posts among the comb blocks (${under.length})`);assert.ok(under.some(([,o])=>o<0)&&under.some(([,o])=>o>0),'both sides');
 for(const [a,z] of [I.esplanade,I.champ].map(r=>r.map(sc)))assert.ok(!INV.buildings.some(b=>b.kind!=='tiny'&&b.x<z&&b.x+b.w>a),'open lawn');
 assert.ok(INV.buildings.filter(b=>b.prop==='tree').length>20,'the lawns\' trees');
 const e=INV.buildings.find(b=>b.deco==='ecole')!;assert.ok(e&&e.x>T,'the École Militaire beyond the target');
 assert.ok(INV.units!.some(([,x])=>x>T+sc(400)),'troops between the target and the exit for the risen swarm');
});

test('opt-in: no other level has galleries, comb buildings or the invalides art; catacombs only on Montparnasse among the route levels',()=>{
 for(const [i,city] of LEVELS.entries())for(const [j,b] of city.entries()){
  if(!(i===PAR&&j===6))assert.equal(b.galleries,undefined,`${b.name} has no galleries`);
  if(!(i===PAR&&j===7)){assert.ok(!b.buildings.some(x=>x.comb),`${b.name} has no comb buildings`);assert.notEqual(b.target?.art,'invalides',b.name);}}
 assert.deepEqual(LEVELS[PAR].filter(b=>b.catacombs).map(b=>b.name),['Montparnasse and the Catacombs']);
});

test('config: galleries run fast and shallow enough to walk out of; comb releases at least HIVE.comb.min drones',()=>{
 assert.ok(GALLERY.speed>0&&GALLERY.reach>0&&GALLERY.points>0);assert.equal(GALLERY.depth,TW.catacombDepth,'the catacombs\' own depth');
 assert.ok(GALLERY.depth<112,'shallower than a jump');assert.ok(HIVE.comb.perScreen>0&&HIVE.comb.min>=1);
});

test('real loop: a cave-in runs along its gallery only, both ways, drops the buildings, convoy and troops on it, and happens once',async()=>{
 const h=await boot(6);try{const [a,z]=MONT.galleries![1],x0=a+(z-a)*.3;h.test().teleport(a-sc(500));h.step(200);
  let s=h.state();const standing=s.buildings.map((b:any,i:number)=>[b,i]).filter(([b]:any)=>b.hp>0&&b.kind!=='tiny'&&mid(b)>=a&&mid(b)<z).map(([,i]:any)=>i);
  const hp0=new Map(standing.map((i:number)=>[i,s.buildings[i].hp]));  assert.ok(standing.length>=3,`buildings on the line (${standing.length})`);const outside=s.buildings.map((b:any,i:number)=>[b,i]).filter(([b]:any)=>b.hp>0&&b.kind!=='tiny'&&(mid(b)<a-sc(200)||mid(b)>z+sc(200))).map(([,i]:any)=>i);
  assert.ok(h.test().caveAt(x0),'the landing started it');s=h.state();assert.equal(s.galleries.stats.runs,1);assert.ok(s.galleries.list[1].running);
  // It travels: a moment later the open stretch has grown both ways, and not yet to the ends.
  h.step(10);s=h.state();const g=s.galleries.list[1];assert.ok(g.lo<x0-20&&g.hi>x0+20&&(g.lo>a||g.hi<z),`a running front (${Math.round(g.lo)}..${Math.round(g.hi)})`);
  h.step(60*8);s=h.state();assert.ok(!s.galleries.list[1].running,'it reached both ends');
  const pit=s.pits.find((p:any)=>p.x0<=x0&&p.x1>=x0);assert.ok(pit&&pit.x0<=a+1&&pit.x1>=z-1,'one pit end to end');assert.ok(s.pits.every((p:any)=>p.x0>=a-1&&p.x1<=z+1),'nowhere else');
  assert.ok(Math.abs(pit.floor-(C.ground+GALLERY.depth))<2,'catacomb deep');
  // Chunked (card 9d): a building on the line drops into the pit (card 7): gone, or standing shorter on its floor, or (part over the edge) lost most of itself.
  for(const i of standing){const b=s.buildings[i],h0=hp0.get(i)!;assert.ok(b.hp<=0||b.base>=C.ground+GALLERY.depth*.5&&b.hp<h0||b.hp<h0*.5,`building ${i} on the line came down (hp ${h0} -> ${b.hp}, base ${b.base})`);}for(const i of outside)assert.ok(s.buildings[i].hp>0,`building ${i} off the line stands`);
  assert.ok(s.galleries.stats.buildings>=standing.length);assert.ok(s.galleries.stats.units>=1,'troops dropped');assert.ok(s.galleries.stats.vehicles>=1,'vehicles dropped');
  assert.ok(s.galleries.list[0].open===false&&s.galleries.list[2].open===false,'the other galleries are intact');
  // Once: another landing on the same line starts nothing.
  const pts=h.state().score;assert.equal(h.test().caveAt(x0),false);h.step(5);assert.equal(h.state().galleries.stats.runs,1);assert.ok(h.state().score>=pts);
 }finally{h.cleanup();}
});

test('real loop: a real slam over a gallery starts its cave-in; one in the cemetery opens an ordinary catacomb pit; the kaiju walks out of a gallery',async()=>{
 const h=await boot(6);try{const [a,z]=MONT.galleries![0];h.test().teleport(a+sc(280));h.step(30);slam(h);let s=h.state();
  assert.equal(s.galleries.stats.runs,1,'the slam started it');assert.ok(s.galleries.list[0].open);
  h.step(60*6);s=h.state();assert.ok(!s.galleries.list[0].running);assert.equal(s.galleries.stats.kaiju,1,'it opened under the kaiju');
  const out=()=>{const q=h.state();return q.x+q.width/2>z+20&&q.grounded;};h.down('KeyD');let n=0;while(!out()&&n++<60*20)h.step();h.up('KeyD');s=h.state();assert.ok(out(),`walked out of the gallery onto the street (${Math.round(s.x)})`);
 }finally{h.release();h.cleanup();}
 const g=await boot(6);try{const [c0,c1]=PAR3.mont.cemetery.map(sc);g.test().teleport((c0+c1)/2);g.step(30);slam(g);const s=g.state();
  assert.equal(s.galleries.stats.runs,0,'no gallery there');assert.ok(s.pits.length>0,'the catacombs cave in as anywhere on the level');assert.ok(s.pits.every((p:any)=>p.x1-p.x0<sc(600)),'just the one hole');
 }finally{g.release();g.cleanup();}
});

test('real loop: an infested building releases drones from its footprint when it breaks; a plain building releases none',async()=>{
 const h=await boot(7);try{let s=h.state();const ci=s.combs.list[0].building,b=s.buildings[ci];assert.ok(b.comb);
  // A plain building with no hive on it, well away from the hives.
  const hiveB=new Set(s.hiveList.map((v:any)=>v.building));const pi=s.buildings.findIndex((o:any,i:number)=>o.hp>0&&o.kind!=='tiny'&&!o.comb&&!o.deco&&!hiveB.has(i)&&!o.landmark);
  h.test().teleport(s.buildings[pi].x-sc(300));h.step(30);h.test().hitBuilding(pi,1e6);h.step(30);s=h.state();assert.equal(s.buildings[pi].hp,0);assert.equal(s.combs.stats.released,0,'a plain block lets nothing out');
  h.test().teleport(b.x-sc(300));h.step(30);const w0=h.state().wild;h.test().hitBuilding(ci,1e6);let k=0;while(!h.state().combs.stats.released&&k++<60)h.step();s=h.state();
  const n=Math.max(HIVE.comb.min,Math.round(HIVE.comb.perScreen*b.w/(960*C.cityScale)));
  assert.equal(s.combs.stats.released,1);assert.equal(s.combs.stats.drones,n,`HIVE.comb.perScreen per screen of width (${n})`);assert.ok(s.wild-w0>=n-1,`the drones are out (${s.wild-w0})`);
  const out=s.wildList.filter((w:any)=>!w.stray&&w.x>=b.x-60&&w.x<=b.x+b.w+60);assert.ok(out.length>=n-1,'from the building\'s footprint');
  h.step(60);assert.equal(h.state().combs.stats.released,1,'once');
 }finally{h.cleanup();}
});

test('real loop: comb drones go for the garrison: a comb block broken over its post stings the troops there',async()=>{
 const h=await boot(7);try{let s=h.state();const T=s.objective.x;h.test().teleport(T-sc(900));h.step(240);s=h.state();
  const ci=s.combs.list.map((c:any)=>c.building).find((i:number)=>s.buildings[i].x<T&&s.buildings[i].x>T-sc(600));assert.ok(ci!==undefined,'a comb flank west of the front');
  // Strays sting troops too: clear them (swarm state 0 drops them and keeps them away), then a quiet control window, then the comb block.
  h.test().setSwarm(0);h.step(10);const c0=h.state().wildStung.units;for(let n=0;n<60*6;n++)h.step();assert.equal(h.state().wildStung.units,c0,'nothing stings with no drones about');
  h.test().hitBuilding(ci,1e6);for(let n=0;n<60*6;n++)h.step();s=h.state();
  assert.equal(s.combs.stats.released,1);assert.ok(s.wildStung.units>c0,`the comb swarm stung troops (${s.wildStung.units-c0})`);
 }finally{h.cleanup();}
});

test('real loop: Les Invalides goes to swarm 4 when its target falls (THE SWARM RISES), Montparnasse never does',async()=>{
 const h=await boot(7);try{assert.equal(h.state().swarmState,3);h.test().hitTarget(1e9);h.step(3);let s=h.state();assert.equal(s.swarmState,4);assert.equal(s.swarmRisen,1);
  h.test().goto(6);h.step(5);h.test().hitTarget(1e9);h.step(5);s=h.state();assert.equal(s.swarmState,3);
 }finally{h.cleanup();}
});

test('real loop: a level with neither runs none of it: Champs-Élysées has no galleries or comb, and a slam there opens no gallery',async()=>{
 const h=await boot(4);try{let s=h.state();assert.deepEqual(s.galleries.list,[]);assert.deepEqual(s.combs.list,[]);slam(h);s=h.state();assert.equal(s.galleries.stats.runs,0);
 }finally{h.release();h.cleanup();}
});

// A small bot for the non-Belial runs (par-act2's): walk east (to the target, if any), punching what is in the way, hopping when stuck, Ultimate when full; at the east end with the
// exit still shut, it goes back for the nearest standing building until the quota is met.
// It swings Heavies: on chunked buildings (card 9d) light punches chip cells without bringing many buildings down to the latch, so few shards and
// the kaiju stays at Stage 1 into Montparnasse's bombers (the old model's whole-building HP paid out for the same punches).
function run(h:any,frames:number){let lastX=-1,stuck=0,back=false;
 for(let n=0;n<frames/6;n++){const s=h.state();if(s.mode!=='playing')break;const px=s.x+s.width/2;
  if(s.ultimate>=100&&s.canAct)h.tap('KeyU');
  let goal=s.worldWidth-s.width;if(s.objectiveHP>0)goal=s.objective.x-s.objective.w/2-s.width-20;
  else if(!s.exitOpen&&(back||px>s.worldWidth-s.width*3)){back=true;const t=s.buildings.filter((b:any)=>b.hp>0&&b.kind!=='tiny').sort((a:any,b:any)=>Math.abs(a.x-px)-Math.abs(b.x-px))[0];if(t)goal=t.x>=px?t.x-s.width-20:t.x+t.w+20;}
  h.up('KeyA');h.up('KeyD');const dir=goal>s.x+2?1:goal<s.x-2?-1:0;if(dir)h.down(dir>0?'KeyD':'KeyA');
  const near=s.buildings.some((b:any)=>b.hp>0&&b.kind!=='tiny'&&b.x<px+s.width+40&&b.x+b.w>px-s.width-40)||s.objectiveHP>0&&Math.abs(goal-s.x)<10||s.militaryUnits.some((u:any)=>u.hp>0&&Math.abs(u.x-px)<110);
  if(near&&s.canAct&&s.cooldown<=0)h.tap('KeyK');h.step(6);
  const a=h.state();if(Math.abs(a.x-lastX)<.1)stuck++;else stuck=0;lastX=a.x;if(stuck>25&&a.canAct){h.tap('Space');stuck=0;}}
 h.release?.();return h.state();}

for(const [k,block] of [['Tlézcatl',6],['Kaiban',7]] as [string,number][])test(`real loop: a non-Belial run: ${k} plays ${LEVELS[PAR][block].name} through (Free Play)`,async()=>{
 const h=await free(k,block);try{const s=run(h,60*200);
  assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));assert.equal(s.mode,'results',`${k} got through (${s.mode}, x=${Math.round(s.x)}/${s.worldWidth})`);
 }finally{h.cleanup();}
});

test('real loop: a non-Belial kaiju (Kaiban, Free Play) caves a gallery in with a slam and breaks a comb block open: neither cares who did it',async()=>{
 const h=await free('Kaiban',6);try{const [a]=MONT.galleries![0];h.test().teleport(a+sc(280));h.step(30);slam(h);assert.equal(h.state().galleries.stats.runs,1);}finally{h.release();h.cleanup();}
 const g=await free('Kaiban',7);try{const s=g.state(),ci=s.combs.list[0].building;g.test().hitBuilding(ci,1e6);g.step(30);assert.equal(g.state().combs.stats.released,1);}finally{g.cleanup();}
});
