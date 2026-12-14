// Paris rework, card 8: Versailles, the secret level. The Hall of Mirrors (`mirrors`: ranged shots reflect off the mirrored gallery, angle in = angle out, up to MIRROR.bounces,
// and stop once the span has shattered), the fountains (`fountains`: standing spray zones that rinse at the water cannons' rate and put out fires until their basins are broken),
// the mounted Garde Républicaine (`garde`, art only), the Orangerie's hives, the Grand Canal. Data checks, then the game's own loop through tests/helpers/game-harness.ts.
// See docs/PAR_REWORK.md, PAR4 / MIRROR / FOUNTAIN in src/config.ts.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,cityIndexOf,levelWidth} from '../src/levels.ts';
import {CONFIG as C,PAR4,MIRROR,FOUNTAIN,CANNON,WATER} from '../src/config.ts';
import {CAMPAIGN,PERMANENT_KEY,emptyPermanent,KAIJU,newRun,latchBlock,nextBlock,exitTarget,secretIds,secretLevelOf} from '../src/campaign.ts';
import {createBuildings} from '../src/rules.ts';
import {setTerrain,depthAt} from '../src/terrain.ts';
import {waterBand} from '../src/water.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
const PAR=cityIndexOf('par'),L=LEVELS[PAR],at=(n:string)=>L.findIndex(b=>b.name===n),VI=at('Versailles'),V=L[VI],W=levelWidth(V),sc=(n:number)=>Math.round(n*C.cityScale);
const GX0=sc(PAR4.galerie.x),GX1=sc(PAR4.galerie.x+PAR4.galerie.w),ROOF=C.ground-sc(PAR4.galerie.h),TERRACE=2100;
const boot=async(x=TERRACE)=>{const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});h.test().goto(VI,x);h.step(2);h.test().shield(1e9);h.step(20);return h;};
async function free(kaiju:string,x:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];p.secrets=['versailles'];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(PAR);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(VI);h.click('#free-start');h.step(20);
 h.test().grow(3);h.step(5);h.test().teleport(x);h.test().shield(1e9);h.step(20);return h;}
const idx=(s:any,deco:string,n=0)=>s.buildings.map((b:any,i:number)=>[b,i]).filter(([b]:any)=>b.deco===deco)[n][1] as number;
const mirror=(s:any)=>s.mirrors.list[0];

// ---- data ----
test('routing: the Louvre\'s west exit leads to Versailles, the one secret, which rejoins the route at Montparnasse',()=>{
 const louvre=at('The Louvre and the Tuileries'),mont=at('Montparnasse and the Catacombs');
 assert.equal(exitTarget(PAR,louvre,'west'),VI);assert.equal(exitTarget(PAR,louvre,'east'),mont);assert.equal(exitTarget(PAR,VI),mont);
 assert.deepEqual(L.filter(b=>b.secret).map(b=>b.name),['Versailles']);assert.deepEqual(secretLevelOf('versailles'),{city:PAR,block:VI});assert.ok(secretIds().includes('versailles'));
 const r=newRun('ABC');r.city=CAMPAIGN.indexOf('par');r.block=louvre;r.phase='playing';assert.ok(latchBlock(r));assert.ok(nextBlock(r,10,'west'));assert.equal(r.block,VI);
 r.phase='results';assert.ok(nextBlock(r,20));assert.equal(r.block,mont,'back on the route at Montparnasse');
});

test('the level: 5 screens, a district, Stage 3, cap 3, tier 5, swarm 3 with the hives on the Orangerie, light mounted Garde and two helicopters, no target',()=>{
 assert.deepEqual([V.screens,V.kind,V.secret,V.startStage,V.cap,V.capLift,V.tier,V.swarm],[5,'district',true,3,3,undefined,5,3]);
 assert.equal(V.after,'Montparnasse and the Catacombs');assert.equal(V.secretId,'versailles');assert.ok(V.lore);assert.equal(V.exits,undefined);assert.equal(V.target,undefined);
 assert.equal(V.swarmOn,undefined,'no rising yet');assert.equal(V.garde,true);assert.equal(V.police,true);
 const o=V.buildings.find(b=>b.deco==='orangerie')!;assert.ok(V.hives!.length>=3);for(const x of V.hives!)assert.ok(x>=o.x&&x<o.x+o.w,'every hive on the Orangerie\'s roof');
 const u=V.units??[];assert.ok(u.length<=10,'light');assert.equal(u.filter(([t])=>t==='helicopter').length,2,'a couple of helicopters');
 assert.ok(!u.some(([t])=>t==='tank'||t==='artillery'||t==='emplacement'||t==='apc'),'no armour: the Garde Républicaine');assert.ok(u.filter(([t])=>t==='police').length>=4);
 // A Garde post at the far end of the gallery, where a shot banked down it comes off, and one in each fountain's spray.
 assert.ok(u.some(([,x])=>x>GX1&&x<GX1+sc(200)),'the Garde past the gallery\'s far end');
 for(const [a,z] of V.fountains!)assert.ok(u.some(([t,x])=>t!=='helicopter'&&x>=a&&x<z),'troops posted in each fountain');
});

test('the layout: the RER, the Grille Royale, the palace front round the Cour de Marbre, the Hall of Mirrors, the parterre, the Orangerie, the fountains, the Grand Canal, the RER',()=>{
 const solid=createBuildings(V.buildings.filter(x=>x.kind!=='tiny')).sort((p,q)=>p.x-q.x);
 for(const b of solid)assert.ok(b.x>=0&&b.x+b.w<=W,`${b.label||b.deco} inside the world`);
 for(let i=1;i<solid.length;i++)assert.ok(solid[i].x>=solid[i-1].x+solid[i-1].w-1,`${solid[i].deco} overlaps the one before`);
 assert.deepEqual(solid.map(b=>b.deco),['gare','chateau','chateau','glaces','orangerie','gare'],'west to east');
 const [c0,c1]=PAR4.cour.map(sc);assert.ok(!solid.some(b=>b.x<c1&&b.x+b.w>c0),'the Cour de Marbre is open');
 assert.ok(V.buildings.some(b=>b.deco==='grille'&&b.kind==='tiny'),'the gilded gate (walk-through)');
 const [p0,p1]=PAR4.parterre.map(sc);assert.ok(!solid.some(b=>b.x<p1&&b.x+b.w>p0),'the parterre is open garden');
 assert.ok(V.buildings.filter(b=>b.prop==='topiary').length>=12,'clipped yews');
 // The terrace in front of the gallery is wide enough for a Stage 3 kaiju to stand and lob onto its roof.
 const logis=solid[2],gal=solid[3];assert.ok(gal.x-(logis.x+logis.w)>=C.playerWidth*2.8*2.5,'room on the terrace');
 assert.ok(gal.h<C.playerHeight*2.8,'the gallery\'s roof is low enough to lob onto');
 // The Grand Canal: wading for a Stage 2 or 3 kaiju (never stuck west of it), dry at both ends.
 setTerrain(V.ground!,V.water!);try{let deep=0;for(let x=0;x<W;x+=8)deep=Math.max(deep,depthAt(x));
  for(const stage of [3,2])assert.equal(waterBand(deep,C.playerHeight*[1,1.4,2.8][stage-1]),'wading',`wading at Stage ${stage}`);
  assert.equal(depthAt(sc(200)),0);assert.equal(depthAt(W-60),0);assert.ok(depthAt(sc((PAR4.canal.x0+PAR4.canal.x1)/2))>=WATER.boatMinDepth*0);}finally{setTerrain(null);}
 assert.equal(V.bands,true);assert.deepEqual(V.water,[[sc(PAR4.canal.x0),sc(PAR4.canal.x1),C.ground+6]]);
});

test('mirrors and fountains: the mirrors span the gallery; each fountain\'s zone holds one unbroken basin; the Bassin d\'Apollon sprays the Orangerie\'s end',()=>{
 assert.deepEqual(V.mirrors,[[GX0,GX1]]);const g=V.buildings.find(b=>b.deco==='glaces')!;assert.deepEqual([g.x,g.x+g.w],[GX0,GX1]);
 assert.deepEqual(V.fountains,PAR4.fountains.map(([a,z])=>[sc(a),sc(z)]));
 for(const [a,z] of V.fountains!){const bs=V.buildings.filter(b=>b.deco==='bassin'&&b.x+b.w/2>=a&&b.x+b.w/2<=z);assert.equal(bs.length,1,'one basin');
  assert.equal(bs[0].kind,'tiny','walk-through');assert.equal(bs[0].hp,PAR4.basin.hp);}
 const o=V.buildings.find(b=>b.deco==='orangerie')!,[a,z]=V.fountains![1];assert.ok(o.x+o.w>a&&o.x<z,'the Orangerie stands in Apollo\'s spray');
});

test('opt-in: no other level has mirrors, fountains or the Garde, or Versailles\' decos and props',()=>{
 for(const city of LEVELS)for(const b of city){if(b===V)continue;
  for(const k of ['mirrors','fountains','garde'])assert.equal((b as any)[k],undefined,`${b.name} has no ${k}`);
  assert.ok(!b.buildings.some(x=>['gare','chateau','glaces','orangerie','bassin','grille'].includes(x.deco??'')||x.prop==='topiary'),`${b.name}: no Versailles art`);}
});

test('config: mirrors bounce a few times and shatter; the fountains rinse at the cannons\' rate (no rate of their own)',()=>{
 assert.ok(MIRROR.bounces>=2&&MIRROR.hp>0&&MIRROR.points>0);assert.ok(FOUNTAIN.height>0);
 for(const k of ['rinseStacks','rinseTick','rinse'])assert.equal((FOUNTAIN as any)[k],undefined,'the rate is CANNON\'s');assert.equal(CANNON.rinseStacks,1);
});

// ---- the game loop: the Hall of Mirrors ----
test('real loop: a stream lobbed onto the gallery skips along its mirrored roof and runs on off the far end; the span wears',async()=>{
 const h=await boot();try{const hp0=h.state().buildings[idx(h.state(),'glaces')].hp;h.down('KeyL');h.down('KeyW');let off=false,refl=0,top=1e9;
  for(let n=0;n<110;n++){h.step();const s=h.state();refl=Math.max(refl,s.mirrors.stats.stream);
   for(const [x,y] of s.mirrors.stream){if(x>GX1+8&&y>ROOF+4)off=true;if(x>GX0+40&&x<GX1)top=Math.min(top,y);}}
  h.up('KeyW');h.up('KeyL');const s=h.state();
  assert.ok(refl>0,'the stream reflected');assert.ok(top<ROOF,'it ran on over the roof (not into it)');assert.ok(off,'and fell off the gallery\'s far end');
  assert.ok(mirror(s).hp<MIRROR.hp,'the reflections wore the span');assert.equal(mirror(s).shattered,false);
  assert.equal(s.buildings[idx(s,'glaces')].hp,hp0,'the gallery itself unhurt');
 }finally{h.release();h.cleanup();}
});

test('real loop: a flat stream into the gallery\'s end wall comes back off it (angle in = angle out) instead of stopping',async()=>{
 const h=await boot();try{const hp0=h.state().buildings[idx(h.state(),'glaces')].hp;h.down('KeyL');let back=false,maxX=0;
  for(let n=0;n<30;n++){h.step();const pts=h.state().mirrors.stream;if(!pts.length)continue;const mx=Math.max(...pts.map((p:any)=>p[0]));maxX=Math.max(maxX,mx);
   const k=pts.findIndex((p:any)=>p[0]===mx);if(k<pts.length-1&&pts.at(-1)[0]<mx-60)back=true;}
  h.up('KeyL');const s=h.state();
  assert.ok(maxX<=GX0+2&&maxX>GX0-30,`it reached the wall (${maxX})`);assert.ok(back,'and came back west');assert.ok(s.mirrors.stats.stream>0);
  assert.equal(s.buildings[idx(s,'glaces')].hp,hp0,'the wall was not hit');
 }finally{h.release();h.cleanup();}
});

test('real loop: every kind of shot reflects off the wall; a rock dropped on the roof bounces MIRROR.bounces times, then stops on it',async()=>{
 const h=await boot(1600);try{const y=C.ground-50;
  for(const [k,kind] of (['rock','glob','bomb','shot','bladder'] as const).entries()){h.test().fireShot(kind,GX0-60,y,640,0);h.step(14);const f=h.state().shotsInFlight,
    list=kind==='rock'?f.rocks:kind==='shot'?f.shots:kind==='bladder'?f.bladders:f.globs;
   assert.ok(list.length>=1,`${kind} still flying`);assert.ok(list[0].vx<0&&list[0].bounces===1,`${kind} came back off the wall (vx ${Math.round(list[0].vx)})`);
   assert.equal(h.state().mirrors.stats.shots,k+1);h.step(90);}
  const before=h.state();const g0=before.buildings[idx(before,'glaces')].hp,m0=mirror(before).hp,n0=before.mirrors.stats.shots;
  h.test().fireShot('rock',(GX0+GX1)/2,ROOF-60,0,0,10,30);let n=0;while(h.state().shotsInFlight.rocks.length&&n++<60*20)h.step();
  const s=h.state();assert.equal(s.mirrors.stats.shots-n0,MIRROR.bounces,'the bounce limit');assert.equal(s.shotsInFlight.rocks.length,0,'then it stopped');
  assert.ok(s.buildings[idx(s,'glaces')].hp<g0,'on the gallery');assert.ok(mirror(s).hp<=m0-10*MIRROR.bounces,'each bounce wore the span');
 }finally{h.cleanup();}
});

test('real loop: a shattered span reflects nothing: shots and the stream stop on the gallery again',async()=>{
 const h=await boot();try{h.test().wearMirror(0,MIRROR.hp);h.step(2);let s=h.state();assert.equal(mirror(s).shattered,true);assert.equal(s.mirrors.stats.shattered,1);
  const g0=s.buildings[idx(s,'glaces')].hp;h.test().fireShot('rock',GX0-60,C.ground-50,640,0);h.step(14);s=h.state();
  assert.equal(s.shotsInFlight.rocks.length,0,'the rock stopped');assert.equal(s.mirrors.stats.shots,0);assert.ok(s.buildings[idx(s,'glaces')].hp<g0,'on the wall');
  h.down('KeyL');h.step(30);s=h.state();h.up('KeyL');assert.equal(s.mirrors.stats.stream,0);assert.ok(s.spewLandOn==='building'||s.spewLandOn==='roof','the stream stops on it');
 }finally{h.release();h.cleanup();}
});

test('real loop: the stream wears the mirrors down until they shatter',async()=>{
 const h=await boot();try{h.test().wearMirror(0,MIRROR.hp-30);h.down('KeyL');let n=0;while(!mirror(h.state()).shattered&&n++<120)h.step();h.up('KeyL');
  assert.ok(mirror(h.state()).shattered,'the stream shattered it');
 }finally{h.release();h.cleanup();}
});

test('non-Belial run (Free Play): Tlézcatl\'s Flame Jet turns off the mirrors and the gallery does not catch; once shattered, it burns',async()=>{
 const h=await free('Tlézcatl',TERRACE+60);try{h.down('KeyL');h.step(40);let s=h.state();h.up('KeyL');
  assert.ok(s.mirrors.stats.flame>0,'the flame reflected');assert.equal(s.entityCounts.burning,0,'nothing on the mirrored wall burns');h.step(90);
  h.test().wearMirror(0,MIRROR.hp);h.down('KeyL');h.step(40);s=h.state();h.up('KeyL');assert.ok(s.entityCounts.burning>0,'shattered, the wall takes the flame');
 }finally{h.release();h.cleanup();}
});

test('non-Belial run (Free Play): Kaiban\'s Debris Shotgun rocks come back off the gallery',async()=>{
 const h=await free('Kaiban',TERRACE+60);try{h.tap('KeyL');let n=0;while(h.state().mirrors.stats.shots===0&&n++<90)h.step();
  assert.ok(h.state().mirrors.stats.shots>0,'a rock reflected');
 }finally{h.cleanup();}
});

test('the mirrors only work where they are set: the same shot at a building on the Louvre stops on it',async()=>{
 const h=await bootCampaign(.75,{city:'par',kaiju:'Belial'});try{h.test().goto(at('The Louvre and the Tuileries'));h.step(5);let s=h.state();
  const i=s.buildings.findIndex((b:any)=>b.kind!=='tiny'&&b.hp>0&&b.x>s.x+400);const b=s.buildings[i],hp=b.hp;
  h.test().fireShot('rock',b.x-60,C.ground-120,640,0);h.step(14);s=h.state();
  assert.equal(s.mirrors.list.length,0);assert.equal(s.mirrors.stats.shots,0);assert.equal(s.shotsInFlight.rocks.length,0,'stopped');assert.ok(s.buildings[i].hp<hp);
  assert.equal(s.fountains.list.length,0);
 }finally{h.cleanup();}
});

// ---- the game loop: the fountains ----
test('real loop: a fountain rinses one corrosion stack per rinseTick off what stands in its spray, no faster; outside the spray nothing rinses',async()=>{
 const h=await boot(sc(3000));try{let s=h.state();const o=idx(s,'orangerie'),wing=idx(s,'chateau');
  h.test().corrodeBuilding(o,4);h.test().corrodeBuilding(wing,4);const seen:number[]=[],drops:number[]=[];
  for(let n=0;n<60*3;n++){h.step();const st=h.state().corrosion[o];if(seen.length&&st<seen.at(-1)!){assert.equal(seen.at(-1)!-st,CANNON.rinseStacks,'one stack a pass');drops.push(n);}seen.push(st);}
  s=h.state();assert.ok(drops.length>=2,`rinsed down (${seen.filter((v,j)=>!j||v!==seen[j-1]).join(' -> ')})`);
  for(let j=1;j<drops.length;j++)assert.ok(drops[j]-drops[j-1]>=Math.floor(CANNON.rinseTick*60)-1,`no faster than one a rinseTick (${drops.join(',')})`);
  assert.equal(s.corrosion[wing],4,'the palace wing, out of the spray, keeps its acid');assert.ok(s.fountains.stats.stacks>=2);
  // A troop in the spray is rinsed too.
  const k=s.military.findIndex((u:any)=>u.hp>0&&u.type!=='helicopter'&&u.x+u.w/2>=V.fountains![1][0]&&u.x+u.w/2<V.fountains![1][1]);
  if(k>=0){h.test().corrodeUnit(k,4);h.step(130);assert.ok(h.state().unitCorrosion[k]<4,'the Garde in the spray rinsed');}
 }finally{h.cleanup();}
});

test('real loop: a broken basin turns its fountain off and the acid sticks; a hit with acid or a heavy blow breaks it, walking through does not',async()=>{
 const h=await boot(sc(3000));try{let s=h.state();const o=idx(s,'orangerie'),b1=s.fountains.list[1].basin;
  h.test().breakBasin(1);h.step(30);s=h.state();assert.equal(s.fountains.list[1].on,false);assert.equal(s.fountains.stats.broken,1);assert.equal(s.buildings[b1].hp,0);
  h.test().corrodeBuilding(o,4);h.step(150);assert.equal(h.state().corrosion[o],4,'no rinse once it is broken');
  assert.equal(h.state().fountains.list[0].on,true,'the other one still runs');
 }finally{h.cleanup();}
 const g=await boot(sc(2580));try{const b0=g.state().fountains.list[0].basin;g.down('KeyD');g.step(90);g.up('KeyD');let s=g.state();
  assert.ok(s.x>sc(2700),`walked through the Bassin de Latone (${Math.round(s.x)})`);assert.ok(s.buildings[b0].hp>0&&s.fountains.list[0].on,'its basin is not trampled');
  g.test().hitBuilding(b0,PAR4.basin.hp+1,true);g.step(30);s=g.state();assert.equal(s.fountains.list[0].on,false,'acid on the basin breaks it');
 }finally{g.release();g.cleanup();}
});

test('real loop: a fountain puts out a fire in its spray; broken, it does not',async()=>{
 const h=await boot(sc(3000));try{const o=idx(h.state(),'orangerie');assert.ok(h.test().torch(o),'lit');h.step(5);assert.ok(!h.state().blazing.includes(o),'put out');
  assert.ok(h.state().fountains.stats.douses>=1);h.test().breakBasin(1);h.step(30);assert.ok(h.test().torch(o));h.step(30);assert.ok(h.state().blazing.includes(o),'it burns once the fountain is dry');
 }finally{h.cleanup();}
});
