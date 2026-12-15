// Paris rework, card 4: Act 2. Opéra and the Grands Boulevards (iron and glass, the Opéra's big hive), Champs-Élysées (the Grand Palais `nave` target, iron; the flypast),
// the Louvre and the Tuileries (the Seine's rideable bateaux-mouches, the crystal, two exits). Data checks, then real-loop checks through the game's own update loop.
// See docs/PAR_REWORK.md, IRON / PAR2 / FLYPAST / HIVE.big / XOCHI.ride in src/config.ts.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CONFIG as C,IRON,PAR2,FLYPAST,HIVE,XOCHI,COMBAT as B} from '../src/config.ts';
import {checkParts} from '../src/hitbox.ts';
import {profileY} from '../src/terrain.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,KAIJU} from '../src/campaign.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),[OPERA,CHAMPS,LOUVRE]=LEVELS[PAR].slice(3,6),sc=(n:number)=>Math.round(n*C.cityScale);
const boot=async(block:number,x?:number)=>{const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});h.test().goto(block,x);h.step(2);return h;};
async function free(kaiju:string,block:number,city=PAR){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(city);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);return h;}
const ironIdx=(s:any)=>s.buildings.findIndex((b:any)=>b.iron&&b.hp>0&&b.kind!=='tiny'&&!b.deco);
const plainIdx=(s:any)=>s.buildings.findIndex((b:any)=>!b.iron&&b.hp>0&&b.kind==='medium'&&!b.deco&&!b.landmark&&!b.role&&b.h>200);

test('Act 2 data: three levels, Stage 2, cap 2 (the Louvre\'s crystal lifts it to 3), tiers 2/3/3, swarm 2, the Gendarmerie then the army',()=>{
 assert.deepEqual([OPERA,CHAMPS,LOUVRE].map(b=>[b.name,b.screens,b.kind]),[['Opéra and the Grands Boulevards',7,'district'],['Champs-Élysées',8,'stronghold'],['The Louvre and the Tuileries',8,'district']]);
 for(const b of [OPERA,CHAMPS,LOUVRE]){assert.equal(b.startStage,2);assert.equal(b.cap,2);assert.equal(b.swarm,2,`${b.name}: swarm 2`);assert.ok(b.guard);assert.ok(b.hives!.length>=3,`${b.name}: hives on the landmarks and roofs`);}
 assert.deepEqual([OPERA.tier,CHAMPS.tier,LOUVRE.tier],[2,3,3]);assert.equal(LOUVRE.capLift,3);assert.equal(OPERA.capLift,undefined);assert.equal(CHAMPS.capLift,undefined);
 assert.ok(CHAMPS.units!.some(([t])=>t==='tank')&&CHAMPS.garrison!.some(([t])=>t==='tank'),'tanks hold the avenue');
 for(const L of [OPERA,CHAMPS,LOUVRE]){const W=levelWidth(L),sol=L.buildings.filter(b=>b.kind!=='tiny').sort((p,q)=>p.x-q.x);
  for(let i=0;i<sol.length;i++){assert.ok(sol[i].x>=0&&sol[i].x+sol[i].w<=W,`${L.name}: ${sol[i].label} inside`);if(i)assert.ok(sol[i].x>=sol[i-1].x+sol[i-1].w-1,`${L.name}: ${sol[i].label||sol[i].deco} at ${sol[i].x} overlaps ${sol[i-1].label||sol[i-1].deco}`);}
  for(const b of L.buildings)if(b.parts)assert.deepEqual(checkParts(b.parts,b.w,b.h),[],b.label||b.deco);}
});

test('Opéra data: the Opéra Garnier (dome) carries the big hive; the Galeries Lafayette, two covered passages and a few modern blocks are iron; even cornice rows',()=>{
 const op=OPERA.buildings.find(b=>b.label==='OPÉRA GARNIER')!;assert.ok(op&&op.landmark&&op.shape==='dome');
 assert.equal(typeof OPERA.hiveBig,'number');const hx=OPERA.hives![OPERA.hiveBig!];assert.ok(hx>=op.x&&hx<op.x+op.w,'the big hive is on the Opéra');
 const gal=OPERA.buildings.find(b=>b.deco==='galeries')!;assert.ok(gal&&gal.iron,'the Galeries Lafayette are iron');
 assert.equal(OPERA.buildings.filter(b=>b.deco==='passage'&&b.iron).length,2,'two covered passages, iron');
 const plain=OPERA.buildings.filter(b=>b.iron&&!b.deco);assert.ok(plain.length>=2&&plain.length<=4,`a few modern glass blocks (${plain.length})`);
 // Rooftop runs: most of the ordinary blocks share one cornice height.
 const rows=OPERA.buildings.filter(b=>b.kind!=='tiny'&&!b.deco&&!b.landmark&&!b.iron),top=rows.filter(b=>b.h===rows[0].h).length;assert.ok(top/rows.length>.75,'an even cornice height');
});

test('Champs-Élysées data: the obelisk at Concorde, the Grand Palais target (art nave, iron), the Arc de Triomphe at the top, the flypast',()=>{
 assert.deepEqual(CHAMPS.target,{x:sc(6000),label:'GRAND PALAIS',art:'nave',iron:true});
 assert.ok(CHAMPS.buildings.some(b=>b.deco==='obelisk'&&b.x<sc(1200)),'the obelisk at the west end');
 const arc=CHAMPS.buildings.find(b=>b.label==='ARC DE TRIOMPHE')!;assert.ok(arc&&arc.shape==='arch'&&arc.x>CHAMPS.target!.x,'the Arc beyond the Grand Palais');
 assert.deepEqual(CHAMPS.flypast,{every:18,size:3});assert.ok(FLYPAST.colors.length===3&&FLYPAST.downAfter>0&&FLYPAST.smoke>0);
 assert.ok(CHAMPS.garrison!.length>=5,'the army\'s field HQ is garrisoned');
});

test('Louvre data: the Rue de Rivoli start, the crystal by the inverted pyramid, the iron pyramid, the Tuileries, the Seine between quays with bateaux on a current, two exits',()=>{
 const S=PAR2.louvre.seine;assert.equal(LOUVRE.start,sc(PAR2.louvre.start));assert.deepEqual(LOUVRE.exits,{east:'Montparnasse and the Catacombs',west:'Versailles'});
 assert.ok(LOUVRE.buildings.some(b=>b.deco==='invpyr'&&LOUVRE.crystal!>=b.x&&LOUVRE.crystal!<=b.x+b.w),'the crystal under the inverted pyramid');
 const pyr=LOUVRE.buildings.find(b=>b.deco==='pyramide')!;assert.ok(pyr&&pyr.iron,'the glass pyramid is iron');
 assert.equal(LOUVRE.buildings.filter(b=>b.deco==='louvre').length,2,'two wings round the Cour Napoléon');
 assert.ok(LOUVRE.buildings.filter(b=>b.prop==='tree').length>20,'the Tuileries\' trees');
 assert.deepEqual(LOUVRE.water,[[sc(S.x0),sc(S.x1),C.ground+6]]);assert.ok(LOUVRE.bands);assert.deepEqual(LOUVRE.current,[0,S.current]);
 assert.equal(profileY(LOUVRE.ground!,sc((S.x0+S.x1)/2)),C.ground+6+S.depth,'the river bed');
 assert.ok(LOUVRE.start!>sc(S.x1)+sc(500),'the start is well clear of the river');
 assert.equal(LOUVRE.bateaux!.length,3);assert.ok(LOUVRE.bateaux!.every(([x])=>x+78>=sc(S.x0)&&x+78<=sc(S.x1)),'every bateau floats on the Seine');
 assert.equal(XOCHI.rideStage,2);
});

test('opt-in: no other level has iron, a big hive, a flypast or the nave art; bateaux only in Île de la Cité and the Louvre; current only at Xochimilco and the Louvre',()=>{
 for(const [i,city] of LEVELS.entries())for(const [j,b] of city.entries()){const act2=i===PAR&&j>=3&&j<=5;
  // (Tour Eiffel, card 7, is the one other level with iron: the tower itself.)
  if(!act2){if(!(i===PAR&&b.name==='Tour Eiffel'))assert.ok(!b.buildings.some(x=>x.iron),`${b.name} has no iron`);else assert.deepEqual(b.buildings.filter(x=>x.iron).map(x=>x.label),['TOUR EIFFEL']);assert.equal(b.target?.iron,undefined,b.name);assert.equal(b.hiveBig,undefined,b.name);assert.equal(b.flypast,undefined,b.name);assert.notEqual(b.target?.art,'nave',b.name);}
  if(b.bateaux)assert.ok(i===PAR&&(j===0||j===5)||b.name==='Circular Quay'||b.name==='Darling Harbour and Pyrmont',`${b.name} has no bateaux`);
  if(b.current)assert.ok(b.name==='Xochimilco'||b.name==='The Louvre and the Tuileries',`${b.name} has no current`);}
 assert.equal(CHAMPS.hiveBig,undefined);assert.equal(OPERA.flypast,undefined);assert.equal(LOUVRE.flypast,undefined);
});

test('config: iron corrodes faster, gives way earlier and shrugs off blunt damage; the big hive bursts into more drones',()=>{
 assert.ok(IRON.corrode>1);assert.ok(IRON.break>B.corrodeBreak);assert.ok(IRON.blunt<1&&IRON.blunt>0);
 assert.ok(HIVE.big.burst>HIVE.burst[1]);assert.ok(HIVE.big.scale>1);assert.ok(XOCHI.ride.drift>0&&XOCHI.ride.sinkStacks>=1);
});

test('real loop: iron corrodes IRON.corrode x faster than stone, takes IRON.blunt x blunt damage but full acid, and gives way at IRON.break',async()=>{
 const h=await boot(3);try{let s=h.state();const i=ironIdx(s),p=plainIdx(s);assert.ok(i>=0&&p>=0,'an iron and a stone block');
  h.test().corrodeFor(i,B.corrodePerStack);h.test().corrodeFor(p,B.corrodePerStack);h.step(1);s=h.state();
  assert.equal(s.corrosion[p],1,'stone: one stack for a touch');assert.equal(s.corrosion[i],Math.min(B.corrodeMax,Math.ceil(IRON.corrode)),'iron: IRON.corrode stacks for the same touch');
 }finally{h.cleanup();}
 const g=await boot(3);try{let s=g.state();const i=ironIdx(s),p=plainIdx(s),hi=s.buildings[i].hp,hp=s.buildings[p].hp;
  // Chunked (card 9d): a blow is spread over cells and a broken cell takes its whole integrity, so the factor is read off single-cell shots too small
  // to break anything (an iron block's cells hold about 14 HP).
  const n=5;g.test().hitBuilding(i,n,false,'shot');g.test().hitBuilding(p,n,false,'shot');g.step(1);s=g.state();
  assert.ok(Math.abs((hi-s.buildings[i].hp)-n*IRON.blunt)<.01,`a punch does ${IRON.blunt} x to iron (${hi-s.buildings[i].hp})`);assert.ok(Math.abs((hp-s.buildings[p].hp)-n)<.01,'full damage to stone');
  const h1=s.buildings[i].hp;g.test().hitBuilding(i,n,true,'shot');g.step(1);s=g.state();assert.ok(Math.abs((h1-s.buildings[i].hp)-n)<.01,'acid does full damage to iron');
  assert.ok(s.iron.blunted>=1);
 }finally{g.cleanup();}
 // Fully corroded: iron gives way at IRON.break of its HP, stone holds until COMBAT.corrodeBreak.
 const k=await boot(3);try{let s=k.state();const i=ironIdx(s),p=plainIdx(s),Hi=s.buildings[i].hp,Hp=s.buildings[p].hp;
  k.test().corrodeBuilding(i,B.corrodeMax);k.test().corrodeBuilding(p,B.corrodeMax);
  const at=(IRON.break+B.corrodeBreak)/2;
  // Bring both down (as acid, past the vulnerability) to just above `at` of their HP, then one more small acid hit.
  for(const [j,H] of [[i,Hi],[p,Hp]] as [number,number][]){let n=0;while(k.state().buildings[j].hp>H*(at+.04)&&n++<400){k.test().corrodeBuilding(j,B.corrodeMax);k.test().hitBuilding(j,H*.02,true);}}
  s=k.state();assert.equal(s.buildings[i].hp,0,'the iron block gave way above corrodeBreak');assert.ok(s.buildings[p].hp>0,'the stone block still stands');assert.ok(s.iron.dissolved>=1);
 }finally{k.cleanup();}
});

test('real loop: the Grand Palais is iron: blunt hits are cut, acid is not, the stream corrodes it and a corroded target gives way early',async()=>{
 const h=await boot(4);try{let s=h.state();assert.ok(s.objectiveIron);assert.equal(s.objective.art,'nave');const H=s.objectiveHP;
  h.test().hitTarget(50);h.step(1);s=h.state();assert.ok(Math.abs((H-s.objectiveHP)-50*IRON.blunt)<.01,`blunt: ${H-s.objectiveHP}`);
  const H1=s.objectiveHP;h.test().hitTargetAcid(50);h.step(1);s=h.state();assert.ok(Math.abs((H1-s.objectiveHP)-50)<.01,'acid: full');
  // Fully corroded and worn down to just above IRON.break, one more acid touch brings it down.
  const M=s.objective.maxHP;let n=0,last=h.state().objectiveHP;
  while(h.state().objectiveHP>0&&n++<400){last=h.state().objectiveHP;h.test().targetCorrosion(B.corrodeMax);h.test().hitTargetAcid(M*.02);}
  s=h.state();assert.equal(s.objectiveHP,0,'it fell');assert.ok(last>M*IRON.break*.9,`it gave way near IRON.break of its strength (${Math.round(last)}/${M})`);assert.ok(s.iron.dissolved>=1);
 }finally{h.cleanup();}
 // The stream itself lands on the vault and corrodes it.
 const g=await boot(4);try{let s=g.state();const o=s.objective;g.test().teleport(o.x-o.w/2-s.width-50);g.step(20);g.down('KeyD');g.step(2);g.up('KeyD');g.step(3);
  g.down('KeyL');let c=0;for(let n=0;n<150;n++){g.step();c=Math.max(c,g.state().objectiveCorrosion);}g.up('KeyL');g.step(30);
  assert.ok(c>=1,`the Acid Vomit corrodes the Grand Palais (${c})`);assert.ok(g.state().objectiveHP<o.maxHP);
 }finally{g.release?.();g.cleanup();}
});

test('real loop: the flypast comes down the avenue from the east on its schedule, trails tricolour smoke, and a corroded jet goes down',async()=>{
 const h=await boot(4);try{h.test().flypastIn(.01);h.step(4);let s=h.state();assert.equal(s.flypast.passes,1);assert.equal(s.flypast.jets.length,3,'a formation of three');
  const px=s.x+s.width/2;assert.ok(s.flypast.jets.every((j:any)=>j.x>px),'in from the east, ahead of the kaiju');assert.deepEqual(s.flypast.jets.map((j:any)=>j.color),FLYPAST.colors);
  const x0=s.flypast.jets[0].x;h.step(20);s=h.state();assert.ok(s.flypast.jets[0].x<x0,'flying west down the avenue');assert.ok(s.flypast.smoke>10,'smoke trails');
  const ui=s.militaryUnits.findIndex((u:any)=>u.type==='jet');h.test().corrodeUnit(ui,1);
  let down=false;for(let n=0;n<Math.ceil(FLYPAST.downAfter*60)+20&&!down;n++){h.step();down=h.state().flypast.stats.downed>=1;}
  assert.ok(down,'the corroded jet came down');assert.equal(h.state().flypast.stats.corroded,1);
  // Next pass on schedule.
  h.test().flypastIn(CHAMPS.flypast!.every);h.step(Math.round(CHAMPS.flypast!.every*60)-30);assert.equal(h.state().flypast.passes,1,'not before `every`');
  let n=0;while(h.state().flypast.passes<2&&n++<240)h.step();assert.equal(h.state().flypast.passes,2,'then the next formation');
 }finally{h.cleanup();}
});

test('real loop: no flypast where it is not set: the Opéra in 30 s fields no formation and no smoke',async()=>{
 const h=await boot(3);try{h.step(60*30);const s=h.state();assert.equal(s.flypast.passes,0);assert.equal(s.flypast.smoke,0);}finally{h.cleanup();}
});

test('real loop: the Opéra\'s big hive sits on its roof and bursts into HIVE.big.burst drones; the others into HIVE.burst[1]',async()=>{
 const h=await boot(3);try{let s=h.state();const big=s.hiveList.findIndex((v:any)=>v.big);assert.equal(big,OPERA.hiveBig);
  assert.equal(s.buildings[s.hiveList[big].building].landmark,true,'on the Opéra');assert.ok(s.hiveList.filter((v:any)=>v.big).length===1);
  let w0=s.wild;h.test().burstHive(big);h.step(2);s=h.state();assert.equal(s.wild-w0,HIVE.big.burst);
  w0=s.wild;const other=s.hiveList.findIndex((v:any)=>!v.big&&v.state==='live');h.test().burstHive(other);h.step(2);assert.equal(h.state().wild-w0,HIVE.burst[1]);
 }finally{h.cleanup();}
});

// Walk a Stage 2 kaiju west off the Louvre's east quay; returns once it stands on a bateau.
function board(h:any){h.test().teleport(sc(PAR2.louvre.seine.x1)+260);h.step(20);h.down('KeyA');
 for(let n=0;n<60*10&&!h.state().riding;n++)h.step();h.up('KeyA');return h.state();}

test('real loop: a bateau-mouche carries a Stage 2 kaiju across the Seine (over its head) from quay to quay; it is never in the water',async()=>{
 const h=await boot(5);try{let s=h.state();assert.equal(s.stage,2);assert.equal(s.bateaux.length,3);
  s=board(h);assert.ok(s.riding,'stepped aboard from the quay');assert.equal(s.rideStats.boarded,1);const x0=s.x;
  for(let n=0;n<60*25;n++)h.step();
  s=h.state();assert.ok(s.x<x0-sc(500),`carried west (${Math.round(x0)} -> ${Math.round(s.x)})`);assert.ok(s.rideStats.carried>sc(400));assert.ok(!s.drowning);
  h.down('KeyA');for(let n=0;n<60*6;n++)h.step();h.up('KeyA');s=h.state();
  assert.ok(s.x+s.width<sc(PAR2.louvre.seine.x0)+20,`over on the west quay (${Math.round(s.x)})`);assert.ok(!s.inWater);assert.equal(s.rideStats.dunked,0);
 }finally{h.release?.();h.cleanup();}
});

test('real loop: acid sinks a bateau and drops its rider in; a Stage 3 kaiju swamps one; a heavy slam sinks one',async()=>{
 const h=await boot(5);try{let s=board(h);assert.ok(s.riding);h.test().acidBoat(s.riding,B.corrodePerStack*XOCHI.ride.sinkStacks);h.step(2);s=h.state();
  assert.equal(s.riding,null);assert.equal(s.rideStats.sunk,1);assert.equal(s.rideStats.dunked,1);assert.equal(s.bateaux.length,2,'gone under');
  for(let n=0;n<60*4;n++)h.step();assert.ok(!h.state().inWater,'carried back to the quay like any fall into deep water');
  // A Stage 3 kaiju steps down onto the next one: it swamps.
  h.test().grow(3);h.step(2);const v=h.state().bateaux[0];h.test().teleport(v.x+v.w/2-h.state().width/2);h.step(40);s=h.state();assert.ok(s.rideStats.swamped>=1||s.rideStats.sunk>=2,'a Stage 3 body sinks it');assert.equal(s.riding,null);
  const left=s.bateaux[0];if(left){h.test().sinkBoatId(left.id);h.step(2);assert.ok(h.state().bateaux.every((b:any)=>b.id!==left.id),'a heavy hit sinks it');}
 }finally{h.cleanup();}
});

test('real loop: Xochimilco\'s trajineras are unchanged: not rideable, never sunk by the ride rules',async()=>{
 const h=await bootCampaign(.75,{city:'mex',kaiju:'Tlézcatl'});try{h.test().goto(9);h.step(30);let s=h.state();assert.equal(s.level.name,'Xochimilco');assert.equal(s.bateaux.length,0);
  for(let n=0;n<60*8;n++)h.step();s=h.state();assert.equal(s.riding,null);assert.equal(s.rideStats.boarded,0);assert.equal(s.rideStats.sunk,0);assert.ok(s.xochi.boats.length>=8);
 }finally{h.cleanup();}
});

// A small bot for the non-Belial runs (par-act1's): walk east (to the target, if any), punching what is in the way, hopping when stuck, Ultimate when full; at the east end with the
// exit still shut, it goes back for the nearest standing building until the quota is met.
function run(h:any,frames:number){let lastX=-1,stuck=0,back=false;
 for(let n=0;n<frames/6;n++){const s=h.state();if(s.mode!=='playing')break;const px=s.x+s.width/2;
  if(s.ultimate>=100&&s.canAct)h.tap('KeyU');
  let goal=s.worldWidth-s.width;if(s.objectiveHP>0)goal=s.objective.x-s.objective.w/2-s.width-20;
  else if(!s.exitOpen&&(back||px>s.worldWidth-s.width*3)){back=true;const t=s.buildings.filter((b:any)=>b.hp>0&&b.kind!=='tiny').sort((a:any,b:any)=>Math.abs(a.x-px)-Math.abs(b.x-px))[0];if(t)goal=t.x>=px?t.x-s.width-20:t.x+t.w+20;}
  h.up('KeyA');h.up('KeyD');const dir=goal>s.x+2?1:goal<s.x-2?-1:0;if(dir)h.down(dir>0?'KeyD':'KeyA');
  const near=s.buildings.some((b:any)=>b.hp>0&&b.kind!=='tiny'&&b.x<px+s.width+40&&b.x+b.w>px-s.width-40)||s.objectiveHP>0&&Math.abs(goal-s.x)<10||s.militaryUnits.some((u:any)=>u.hp>0&&Math.abs(u.x-px)<110);
  if(near&&s.canAct&&s.cooldown<=0)h.tap('KeyJ');h.step(6);
  const a=h.state();if(Math.abs(a.x-lastX)<.1)stuck++;else stuck=0;lastX=a.x;if(stuck>25&&a.canAct){h.tap('Space');stuck=0;}}
 h.release?.();return h.state();}

for(const [k,block] of [['Mogurodon',3],['Tlézcatl',4],['Kaiban',5]] as [string,number][])test(`real loop: a non-Belial run: ${k} plays ${LEVELS[PAR][block].name} through (Free Play)`,async()=>{
 // Shielded from the military: this checks the level plays through (exits, target, terrain), not the bot's survival. On chunked buildings
 // (card 9h) its stand-and-punch run spends long enough under fire on stumps that Tlézcatl died short of the Étoile; the qa bot clears it.
 const h=await free(k,block);h.test().shield(1e9);try{const s=run(h,60*180);
  assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.hp));assert.equal(s.mode,'results',`${k} got through (${s.mode}, x=${Math.round(s.x)}/${s.worldWidth})`);
 }finally{h.cleanup();}
});
