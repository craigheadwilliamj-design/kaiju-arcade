import {test} from 'node:test';import assert from 'node:assert/strict';
import {bootGame} from './helpers/game-harness.ts';
import {createBuildings,trimLand,subtractPart,maskParts,mergeParts,liftable,intactBox,chunked,cellAt,cellIntact,damageCell,cellsLeft,cellsHP,partsFromCells,standing,down,heightAt,damageBuilding,spreadDamage,damageChunk,hitCells,destruction,solveSupport,crushRows,detachCluster,mergeMask,loseCells,maskCells,stressCells,balance,tipCheck,canTopple,cutLine,cellLooks,CELL_SIDE,type Building} from '../src/rules.ts';
import {CHUNK,FLOORS,COMBAT as B,TWISTS as TW,LEAN,FEEL} from '../src/config.ts';
import {LEVELS,CITIES,CHUNKED_CITIES,DRILL_BLOCK,WATER_DRILL,CHUNK_DRILL} from '../src/levels.ts';
import {hitParts,resetParts,clipParts,checkParts,shapeParts,type Part} from '../src/hitbox.ts';
import type {BuildingSpec} from '../src/levels.ts';

// Chunked buildings, card 1 (docs/CHUNKED_BUILDINGS.md): the grid, parts from cells, the predicates and Demolition Drills.
const spec=(w:number,h:number,o:Partial<BuildingSpec>={}):BuildingSpec=>({x:500,w,h,hp:120,value:10,kind:'medium',label:'',color:'#000',...o});
const one=(s:BuildingSpec)=>createBuildings([s],{chunked:true})[0];
const fh=FLOORS.floorHeight;

test('grid sizes: rows are floors, columns follow the width and clamp at maxCols; tiny and role buildings get none',()=>{
 const skinny=one(spec(60,5*fh));assert.ok(chunked(skinny));assert.equal(skinny.grid!.rows,5);assert.equal(skinny.grid!.cols,1,'a skinny tower is one column');
 const wide=one(spec(3*CHUNK.colWidth+4,3*fh));assert.equal(wide.grid!.cols,3,'a wide block is three columns');assert.equal(wide.grid!.rows,3);
 const huge=one(spec(9*CHUNK.colWidth,2*fh));assert.equal(huge.grid!.cols,CHUNK.maxCols,'clamped at maxCols');
 assert.equal(one(spec(30,30,{kind:'tiny'})).grid,undefined,'tiny: no grid');assert.equal(one(spec(80,120,{role:'depot'})).grid,undefined,'role: no grid');
 // Card 8: landmarks get a grid; other buildings with authored parts (bridge towers, the upper deck, pylons) keep the old model.
 assert.ok(chunked(one(spec(80,300,{landmark:true,shape:'needle',parts:[{x:0,w:80,top:300}]}))),'landmarks are gridded (card 8)');
 assert.equal(one(spec(80,300,{parts:[{x:0,w:30,top:300},{x:50,w:30,top:300}]})).grid,undefined,'non-landmark parts: no grid');
 // Cell integrity is the building's HP shared out over its cells, scaled by the knob; chunked buildings carry no floor stack.
 assert.ok(Math.abs(wide.grid!.max-wide.hp/9*CHUNK.integrity)<1e-4);assert.equal(wide.floors.length,0);assert.equal(wide.hpNow,wide.hp);
 // Off the flag nothing changes: no grid, the old floor stack.
 const old=createBuildings([spec(170,3*fh)])[0];assert.equal(chunked(old),false);assert.equal(old.parts,undefined);assert.equal(old.floors.length,3);
});

test('partsFromCells: intact is one footprint part; a notch splits a column; a cut row leaves two stacks',()=>{
 const b=one(spec(3*CHUNK.colWidth,4*fh));const g=b.grid!;
 assert.deepEqual(partsFromCells(b),[{x:0,w:b.w,top:b.h}],'an intact grid is the footprint');
 // Same hitbox as an unparted building.
 const plain=createBuildings([spec(3*CHUNK.colWidth,4*fh)])[0];assert.deepEqual(hitParts(b),hitParts(plain));
 // Notch: knock out the middle column's row 2.
 damageCell(b,2,1,g.max);const notch=partsFromCells(b);const H=b.h,W=b.w,cw=W/3,ch=H/4;
 assert.deepEqual(notch,[{x:0,w:cw,top:H},{x:cw,w:cw,top:2*ch},{x:cw,w:cw,top:H,base:3*ch},{x:2*cw,w:W-2*cw,top:H}]);
 // A fully cut row 1: the bottom row is one stack and rows 2-3 (with the notch) sit above it, separate.
 for(let c=0;c<3;c++)damageCell(b,1,c,g.max);const cut=partsFromCells(b);
 assert.ok(cut.some(p=>p.x===0&&p.w===W&&p.top===ch&&!p.base),'the stump: the whole bottom row');
 assert.ok(cut.every(p=>!p.base||p.base>=2*ch),'nothing above the stump touches it');assert.ok(cut.some(p=>p.base===2*ch),'a separate upper stack');
 // Refitting the hitbox from the cells: what you can hit is what is left.
 b.parts=cut;resetParts(b);assert.equal(heightAt(b,b.x+cw*1.5),b.h,'the top of the middle column still stands');
 assert.equal(hitParts(b).some(p=>p.y<b.base-ch&&p.y+p.h>b.base-2*ch),false,'the cut row is empty air');
});

test('cells: lookup, damage, and hpNow tracking the cells',()=>{
 const b=one(spec(2*CHUNK.colWidth,3*fh));const g=b.grid!;
 assert.deepEqual(cellAt(b,b.x+1,b.base-1),[0,0]);assert.deepEqual(cellAt(b,b.x+b.w-1,b.base-b.h+1),[2,1]);assert.equal(cellAt(b,b.x-5,b.base-5),null);assert.equal(cellAt(b,b.x+5,b.base-b.h-5),null);
 let r=damageCell(b,0,1,g.max*.4);assert.equal(r.destroyed,false);assert.ok(Math.abs(r.damage-g.max*.4)<1e-3);assert.ok(cellIntact(b,0,1));
 assert.ok(Math.abs(b.hpNow-cellsHP(b))<1e-3,'hpNow is the sum of the cells');
 r=damageCell(b,0,1,g.max);assert.equal(r.destroyed,true);assert.ok(Math.abs(r.damage-g.max*.6)<1e-3,'only what was left');assert.equal(cellIntact(b,0,1),false);
 assert.deepEqual(damageCell(b,0,1,50),{destroyed:false,damage:0},'a gone cell takes nothing');
 assert.equal(cellsLeft(b),5);assert.ok(Math.abs(b.hpNow-cellsHP(b))<1e-3);
 for(let i=0;i<6;i++)damageCell(b,Math.floor(i/2),i%2,g.max*2);assert.equal(cellsLeft(b),0);assert.equal(b.hpNow,0);
});

test('predicates: standing, down and heightAt agree with the old reads',()=>{
 const [b]=createBuildings([spec(100,300)]);assert.equal(standing(b),true);assert.equal(down(b),false);assert.equal(heightAt(b,b.x+50),300);assert.equal(heightAt(b,b.x-10),0);
 damageBuilding(b,1e6);assert.equal(standing(b),false);assert.equal(down(b),true);
 const c=one(spec(100,300));assert.equal(standing(c),true);assert.equal(down(c),false);
 // A blow that would empty the old pool takes every cell (callers outside hit(): the rival, lifting, collisions).
 damageBuilding(c,1e6);assert.equal(standing(c),false);assert.equal(down(c),true);
 const d=one(spec(100,300));for(let r=0;r<d.grid!.rows;r++)for(let k=0;k<d.grid!.cols;k++)damageCell(d,r,k,1e6);assert.equal(standing(d),false,'no cells, not standing');
});

// Card 9 cuts the cities over one at a time (CHUNKED_CITIES, in route order): every level of a switched city is chunked, every other level not yet.
test('opt-in: only the cut-over cities and CHUNK_DRILL are chunked, across every level, DRILL_BLOCK and WATER_DRILL',()=>{
 assert.deepEqual(CHUNKED_CITIES,['sfo','nyc','mex','par','syd','hkg'],'card 9a: San Francisco, 9b: New York, 9c: Mexico City, 9d: Paris, 9e: Sydney, 9f: Hong Kong');
 for(const [i,city] of LEVELS.entries())for(const l of city)assert.equal(l.chunked,CHUNKED_CITIES.includes(CITIES[i].id)?true:undefined,`${CITIES[i].id}: ${l.name}`);
 assert.equal(DRILL_BLOCK.chunked,undefined);assert.equal(WATER_DRILL.chunked,undefined);assert.equal(CHUNK_DRILL.chunked,true);
 assert.equal(CHUNK_DRILL.name,'Demolition Drills');assert.equal(CHUNK_DRILL.buildings,DRILL_BLOCK.buildings,'the same map as Combat Drills');
});

async function drill(map:'combat'|'chunk'){const h=await bootGame(.75);h.click('#drills');h.node('#drill-map').value=map;h.click('#start');assert.equal(h.state().mode,'playing');return h;}

test('Demolition Drills boots with full cell masks and footprint hitboxes',async()=>{
 const h=await drill('chunk');
 try{
  const s=h.state();assert.equal(s.blockName,'Demolition Drills');const c=s.chunk;assert.deepEqual(c.chunks,[]);
  assert.ok(c.buildings.length>=3,'buildings on screen carry grids');
  for(const g of c.buildings){assert.equal(g.mask.length,g.rows*g.cols);assert.match(g.mask,/^#+$/,'every cell intact');
   const b=s.buildings[g.i];assert.deepEqual(b.parts,[{x:b.x,y:b.y,w:b.w,h:b.h,solid:true}],'one full-footprint part');}
  // Combat Drills has no grids.
  const k=await drill('combat');try{assert.deepEqual(k.state().chunk.buildings,[]);}finally{k.release();k.cleanup();}
 }finally{h.release();h.cleanup();}
});

// ---- Card 2: damage goes to cells ----
// A 5-row, 4-column block: cell (r, c) centre in world space, and the spread as a map 'r,c' -> amount.
const block=(o:Partial<BuildingSpec>={})=>one(spec(4*CHUNK.colWidth,5*fh,{hp:400,...o}));
const mid=(b:Building,r:number,c:number)=>({x:b.x+(c+.5)*b.grid!.cw,y:b.base-(r+.5)*b.grid!.ch});
const spread=(b:Building,shape:Parameters<typeof spreadDamage>[1],r:number,c:number,dir=1,opts={},at=mid(b,r,c))=>new Map(spreadDamage(b,shape,10,at,dir,opts).map(([r,c,n])=>[`${r},${c}`,Math.round(n*1e4)/1e4]));
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const S=CHUNK.splash;

test('spreadDamage: melee, heavy, thrown and shot',()=>{
 const b=block();
 assert.deepEqual(spread(b,'melee',2,1),new Map([['1,1',10*S],['2,0',10*S],['2,1',10],['2,2',10*S],['3,1',10*S]]),'the struck cell, splash to its four neighbours');
 // Heavy: the splash also reaches two cells deep along the blow.
 assert.deepEqual([...spread(b,'heavy',2,1,1).keys()].sort(),['1,1','2,0','2,1','2,2','2,3','3,1']);assert.equal(spread(b,'heavy',2,1,1).get('2,3'),10*S);
 assert.ok(spread(b,'heavy',2,2,-1).has('2,0'),'westward, it punches west');
 // Thrown: splash scales with mass, up to thrownMassMax.
 assert.ok(near(spread(b,'thrown',2,1,1,{mass:2}).get('2,2')!,10*S*2));assert.ok(near(spread(b,'thrown',2,1,1,{mass:50}).get('2,2')!,Math.round(10*S*CHUNK.thrownMassMax*1e4)/1e4));
 assert.deepEqual(spread(b,'shot',2,1),new Map([['2,1',10]]),'a shot: the cell hit, no splash');
 // Corners lose the splash that would fall outside; a blow on a gone cell lands on the nearest intact one.
 assert.equal(spread(b,'melee',0,0).size,3);damageCell(b,2,1,1e6);assert.ok(spread(b,'shot',2,1).size===1&&!spread(b,'shot',2,1).has('2,1'));
});

test('spreadDamage: slam, beam, blast, Ultimate box, surface, fire and whole',()=>{
 const b=block();
 // Slam: the bottom slamRows rows, falling off per column away and per row up.
 const sl=spread(b,'slam',0,1);assert.ok([...sl.keys()].every(k=>+k.split(',')[0]<CHUNK.slamRows),'only the bottom rows');
 assert.equal(sl.get('0,1'),10);assert.ok(near(sl.get('0,3')!,Math.round(10*CHUNK.slamFalloff**2*1e4)/1e4));assert.ok(near(sl.get('1,1')!,Math.round(10*CHUNK.slamFalloff*1e4)/1e4));
 // Beam: the cells its head touches.
 assert.deepEqual([...spread(b,'beam',2,1).keys()],['2,1']);assert.equal(spread(b,'beam',2,1,1,{radius:b.grid!.cw*.6}).size,5);
 // Blast: everything in radius, falling off to nothing at the edge.
 const bl=spread(b,'blast',2,1,1,{radius:b.grid!.cw*1.2});assert.equal(bl.get('2,1'),10);assert.ok(bl.get('2,2')!<10&&bl.get('2,2')!>0);assert.equal(bl.has('0,3'),false);
 // Ultimate: every cell in the box, full damage.
 const ub=spread(b,'ult',4,0,1,{box:{x:b.x-50,y:b.base-b.h-10,w:b.w+100,h:b.grid!.ch*2}});assert.equal(ub.size,8);assert.ok([...ub].every(([k,n])=>+k.split(',')[0]>=3&&n===10));
 // Surface: the exposed face only. From the west at row 2: the west column, splash up and down the face, nothing inside.
 const sf=spread(b,'surface',2,0,1,{},{x:b.x+2,y:mid(b,2,0).y});assert.deepEqual(sf,new Map([['1,0',10*S],['2,0',10],['3,0',10*S]]));
 damageCell(b,2,0,1e6);assert.equal([...spread(b,'surface',2,0,1,{},{x:b.x+b.grid!.cw*.9,y:mid(b,2,0).y}).entries()].find(([,n])=>n===10)![0],'2,1','with the face cell gone, the one behind it is the surface');
 // Fire: one intact cell in the top half, picked by the seed, the same every time.
 for(let seed=0;seed<12;seed++){const f=spread(b,'fire',0,0,1,{seed});assert.equal(f.size,1);assert.ok(+[...f.keys()][0].split(',')[0]>=2,'top half');assert.deepEqual(f,spread(b,'fire',0,0,1,{seed}));}
 // Whole: every intact cell, all it has left.
 const w=spreadDamage(b,'whole',1,mid(b,0,0),1);assert.equal(w.length,cellsLeft(b));assert.ok(w.every(([r,c,n])=>near(n,b.grid!.hp[r*4+c])));
 assert.deepEqual(spreadDamage(createBuildings([spec(100,200)])[0],'melee',10,{x:550,y:300},1),[],'old-model buildings have no cells');
});

test('scoring: a building taken apart cell by cell pays exactly the old payout and its whole quota share',()=>{
 for(const value of [7,10,23]){const b=block({value}),g=b.grid!;let points=0;
  for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)points+=damageChunk(b,'shot',g.max,mid(b,r,c),1).points;
  assert.equal(points,value*10,`value ${value}: the same as the old single payout`);assert.equal(g.paid,g.hp.length);assert.equal(destruction([b]),1);}
 // The quota counts the share of cells destroyed; old-model buildings still count whole once rewarded.
 const [old]=createBuildings([spec(100,200,{value:30})]),c=block({value:10}),g=c.grid!;
 for(let k=0;k<4;k++)damageChunk(c,'shot',g.max,mid(c,0,k),1);for(let k=0;k<4;k++)damageChunk(c,'shot',g.max,mid(c,1,k),1);
 assert.equal(g.paid,8);assert.ok(near(destruction([old,c]),10*8/20/40));
 damageBuilding(old,1e6);assert.ok(near(destruction([old,c]),(30+10*8/20)/40));
 // Cells broken by anyone but the player (the rival, collisions) pay nothing and don't count.
 const d=block();damageChunk(d,'shot',1e6,mid(d,0,0),1,{},'impact');assert.equal(d.grid!.paid,0);assert.equal(destruction([d]),0);assert.equal(cellsLeft(d),19);
});

test('the down latch: fires once, when under downFrac of the cells stand; holes go with their cell',()=>{
 const b=block(),g=b.grid!,n=g.hp.length,fire:number[]=[];
 b.holes.push({x:g.cw*.5,y:g.ch*.5,r:6,seed:1},{x:g.cw*1.5,y:g.ch*.5,r:6,seed:2});
 let k=0;for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){k++;if(damageChunk(b,'shot',g.max,mid(b,r,c),1).destroyed)fire.push(k);
  if(k===1)assert.deepEqual(b.holes.map(o=>o.seed),[2],'the broken cell took its hole');}
 assert.deepEqual(fire,[n-Math.ceil(CHUNK.downFrac*n)+1],'once, on the blow that leaves fewer than downFrac standing');
 assert.equal(b.rewarded,true);assert.equal(down(b),true);
 // Standing while cells are left, past the latch (nothing falls until card 3).
 const c=block();for(let i=0;i<n-1;i++)damageChunk(c,'shot',c.grid!.max,mid(c,Math.floor(i/4),i%4),1);assert.equal(down(c),true);assert.equal(standing(c),true,'one cell left still stands');
 // Not by the player: latched (down) but not rewarded.
 const e=block();assert.equal(damageBuilding(e,1e6,'impact').destroyed,true);assert.equal(e.rewarded,false);assert.equal(down(e),true);assert.equal(hitCells(e,[[0,0,5]]).destroyed,false);
 // A blow under the old pool through damageBuilding lands low in the middle, like a street fighter's.
 const f=block();damageBuilding(f,f.grid!.max);assert.equal(cellsLeft(f),19);assert.ok(f.hpNow<f.hp);
});

test('Demolition Drills: the down latch fires its events once, and only then',async()=>{
 const h=await drill('chunk');
 try{const t=h.test(),S=()=>h.state(),b=S().buildings[0],g=S().chunk.buildings.find((x:any)=>x.i===0),n=g.rows*g.cols,ch=b.h/g.rows,cw=b.w/g.cols;
  const civ0=S().entityCounts.civilians,shards0=S().shards,score0=S().score;let breaks=0;
  for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){t.hitCells(0,1e4,'shot',b.x+(c+.5)*cw,b.base-(r+.5)*ch);h.step();breaks++;
   const left=n-breaks,latched=left<CHUNK.downFrac*n;
   assert.deepEqual(S().chunk.latched,latched?[0]:[],`after ${breaks} cells`);
   if(!latched){assert.equal(S().shards,shards0,'no shards before the latch');assert.equal(S().entityCounts.civilians,civ0,'occupants stay in until the latch');}
   if(left===Math.ceil(CHUNK.downFrac*n)-1){assert.equal(S().action,'STRUCTURE COLLAPSED');assert.equal(S().shards-shards0,B.buildingShards,'shards drop once');assert.ok(S().entityCounts.civilians>civ0,'occupants pour out');}}
  const after=S();assert.match(after.chunk.buildings.find((x:any)=>x.i===0).mask,/^\.+$/);assert.equal(after.buildings[0].hp,0);
  assert.ok(after.score>score0);
  assert.ok(after.destruction>0,'the quota counts it');
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: Kaiban punches a notch mid-height, the rest stands, and he can climb into it',async()=>{
 const h=await drill('chunk');
 try{const t=h.test(),S=()=>h.state();t.setKaiju('Kaiban');h.step(5);
  const b0=S().buildings[0],b=S().buildings[1],g=S().chunk.buildings.find((x:any)=>x.i===1),ch=b.h/g.rows;
  const cell=(r:number,c:number)=>S().chunk.buildings.find((x:any)=>x.i===1).mask[r*g.cols+c]==='#';
  // Onto the low building next door, across its roof to the tall one, and up the tall one's wall to mid-height.
  h.down('KeyD');h.step(150);h.up('KeyD');h.down('KeyW');for(let i=0;i<600&&S().y+S().height>b0.y+1;i++)h.step();h.up('KeyW');h.step(10);
  h.down('KeyD');h.step(60);h.up('KeyD');assert.equal(S().x+S().width,b.x,'against the tall wall');
  h.down('KeyW');for(let i=0;i<600&&S().y+S().height>b.base-5*ch;i++)h.step();h.up('KeyW');h.step(5);assert.equal(S().clinging,true);
  const row=Math.floor((b.base-(S().y+S().height*.45))/ch);
  h.down('KeyK');h.step(8);h.up('KeyK');h.step(40);
  // Cells near the impact are gone; everything away from it is intact.
  assert.equal(cell(row,0),false,'the struck cell broke');assert.ok(!cell(row-1,0)||!cell(row+1,0),'the splash broke a neighbour on the face');
  for(let r=0;r<g.rows;r++){assert.ok(cell(r,g.cols-1),`the far column is intact at row ${r}`);if(Math.abs(r-row)>1)assert.ok(cell(r,0),`row ${r} on the face is intact`);}
  assert.ok(S().buildings[1].hp>0&&S().chunk.latched.length===0,'it stands: nothing falls yet');
  assert.equal(S().clinging,false,'his handhold broke, so he let go');
  // The hitbox is the cells: climbing the face again tops out on the cell below the notch and he steps in.
  let below=row-1;while(below>=0&&!cell(below,0))below--;
  h.down('KeyW');for(let i=0;i<300;i++)h.step();h.up('KeyW');h.step(20);
  const s=S();assert.equal(s.grounded,true);assert.ok(Math.abs(s.y+s.height-(b.base-(below+1)*ch))<1,`stands on the cell under the notch (feet ${s.y+s.height}, cell top ${b.base-(below+1)*ch})`);
  assert.ok(s.x+s.width>b.x+4,'inside the footprint, in the notch');
 }finally{h.release();h.cleanup();}
});

test('determinism: the same blows give the same cells',async()=>{
 const run=async()=>{const h=await drill('chunk');try{const t=h.test(),b=h.state().buildings[4];
  for(let k=0;k<6;k++){t.hitCells(4,60,(['melee','heavy','slam','blast','fire','surface'] as const)[k],b.x+10+k*17,b.base-20-k*41,k%2?-1:1);h.step(3);}
  return h.state().chunk.buildings.find((x:any)=>x.i===4).mask;}finally{h.release();h.cleanup();}};
 const a=await run();assert.match(a,/\./,'something broke');assert.equal(await run(),a);
});

// ---- Card 3: gravity ----
const grid=(b:Building,rows:string[])=>{const g=b.grid!;rows.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='.')g.hp[r*g.cols+c]=0;}));b.hpNow=cellsHP(b);return b;};
const maskOf=(b:Building)=>Array.from(b.grid!.hp,v=>v>0?'#':'.').join('');

test('solveSupport: intact is all anchored; no bottom row frees everything; a cut splits clusters; a cell can hang off a neighbour',()=>{
 const a=block();let s=solveSupport(a);assert.equal(s.clusters.length,0);assert.ok(s.anchored.every(x=>x===1));
 const b=grid(block(),['....']);s=solveSupport(b);assert.equal(s.clusters.length,1);assert.equal(s.clusters[0].length,16,'rows 1-4 all free, as one piece');assert.ok(s.anchored.every(x=>x===0));
 // Row 1 cut right across, and column 1 cut above it: the top falls as two separate pieces.
 const c=grid(block(),['####','....','#.##','#.##','#.##']);s=solveSupport(c);
 assert.deepEqual(s.clusters,[[8,12,16],[10,11,14,15,18,19]]);assert.deepEqual([...s.anchored.slice(0,4)],[1,1,1,1]);
 // Hanging: row 0 is only under column 0, and the rest of row 1 hangs off it sideways.
 const d=grid(block(),['#...','####','....','....','....']);s=solveSupport(d);assert.equal(s.clusters.length,0,'held by the neighbour');
 // Ground taken away under column 0 (card 7 uses this): it all drops.
 assert.equal(solveSupport(d,c=>c!==0).clusters.length,1);
});

test('landing arithmetic: energy eats rows, the chunk first, then alternating with what it landed on',()=>{
 const R=CHUNK.rowCost;
 assert.deepEqual(crushRows(0,[4,4],[4]),{chunk:0,target:0,left:0});
 assert.deepEqual(crushRows(4*R*2+10,[4,4,4],[]),{chunk:2,target:0,left:10},'on the street only the chunk loses rows');
 assert.deepEqual(crushRows(4*R*3,[4,4,4],[4,4]),{chunk:2,target:1,left:0},'chunk, stump, chunk');
 assert.deepEqual(crushRows(3*R,[4,2],[2,2]),{chunk:0,target:1,left:R},'the chunk\'s row costs too much, the stump\'s lighter one still goes');
 // A short drop loses a floor or two: a 9-floor, 4-wide top dropped one and two floors of the 11x4 drills tower.
 const ch=588/11,rows=Array(9).fill(4);assert.equal(crushRows(36*ch*CHUNK.impactK,rows,[]).chunk,1);assert.equal(crushRows(36*2*ch*CHUNK.impactK,rows,[]).chunk,2);
});

test('detach, merge and lose: cells leave as a chunk, come back shifted, and every cell still pays exactly once',()=>{
 const b=block({value:10}),g=b.grid!;grid(b,['####','....']);g.paid=4;// row 1 broken by the player (paid 4)
 const {clusters}=solveSupport(b),m=detachCluster(b,clusters[0]);
 assert.deepEqual({r0:m.r0,c0:m.c0,rows:m.rows,cols:m.cols},{r0:2,c0:0,rows:3,cols:4});assert.equal(maskCells(m),12);assert.equal(g.air,12);
 assert.equal(cellsLeft(b),4);assert.equal(standing(b),true);assert.equal(down(b),false,'the falling cells still count');
 assert.deepEqual(hitParts(b).map(p=>p.h),[g.ch],'the hitbox is the stump');
 // Crush the chunk's bottom row, merge one column east: it rests on the stump, the east column falls off the grid.
 for(let k=0;k<4;k++)m.hp[k]=0;const r=mergeMask(b,m,1);assert.deepEqual(r,{merged:6,lost:2,row:0},'mask row 1 (its lowest left) rests on the stump at grid row 1');assert.equal(g.air,4);
 assert.equal(maskOf(b),'####'+'.###'+'.###'+'....'+'....');assert.equal(g.dirty,true);
 const p=loseCells(b,4+2);assert.equal(g.air,0);assert.equal(g.paid,10);assert.equal(p.points,Math.round(100*10/20)-Math.round(100*4/20));
 // Taking the rest apart pays the remainder: 100 in all.
 let total=Math.round(100*4/20)+p.points;for(let i=0;i<20;i++)if(g.hp[i]>0)total+=hitCells(b,[[Math.floor(i/4),i%4,1e6]]).points;assert.equal(total,100);
});

test('stress: an intact building is never over; a heavy stack on one cell fails; a light one on a bite holds',()=>{
 for(const [w,h] of [[1,14],[4,14],[3,8],[2,4]]){const b=one(spec(w*CHUNK.colWidth,h*fh));assert.equal(stressCells(b,1).over,0,`${w}x${h} intact`);}
 const tall=one(spec(4*CHUNK.colWidth,11*fh,{hp:620}));grid(tall,['#...']);const s=stressCells(tall,1/60);
 assert.ok(s.over>20,'ten floors on one cell');assert.deepEqual(s.cells.map(([r,c])=>[r,c]),[[0,0]],'only the supporting cell takes it');
 assert.ok(Math.abs(s.cells[0][2]-CHUNK.stressDamage*tall.grid!.max*s.over/60)<1e-6);
 const half=one(spec(4*CHUNK.colWidth,11*fh,{hp:620}));grid(half,['##..']);assert.ok(stressCells(half,1).over>0,'half the base under eleven floors creaks');
 const light=one(spec(2*CHUNK.colWidth,4*fh));grid(light,['#.']);assert.equal(stressCells(light,1).over,0,'a light building holds on one cell');
 // Quake-proof towers carry more.
 const q=one(spec(4*CHUNK.colWidth,11*fh,{hp:620}));grid(q,['##..']);assert.ok(stressCells(q,1,true).over<stressCells(half,1).over);
});

// The tall 11x4 tower next to the start on Demolition Drills (building 1).
const T=1;
const tower=(h:any)=>{const s=h.state(),b=s.buildings[T],g=s.chunk.buildings.find((x:any)=>x.i===T);return {b,g,ch:b.h/g.rows,cw:b.w/g.cols};};
const towerMask=(h:any)=>h.state().chunk.buildings.find((x:any)=>x.i===T).mask as string;
const breakCell=(h:any,r:number,c:number)=>{const {b,ch,cw}=tower(h);h.test().hitCells(T,1e4,'shot',b.x+(c+.5)*cw,b.base-(r+.5)*ch,1);};
const stepUntil=(h:any,f:()=>boolean,max=600)=>{let i=0;for(;i<max&&!f();i++)h.step();return i;};

test('Demolition Drills: taking out the bottom two floors drops the rest; it loses floors landing and stands again on its footprint',async()=>{
 const h=await drill('chunk');
 try{const {g,b}=tower(h),n=g.rows*g.cols,score0=h.state().score;
  for(let r=0;r<2;r++)for(let c=0;c<g.cols;c++)breakCell(h,r,c);
  stepUntil(h,()=>h.state().chunk.chunks.length>0,30);let c=h.state().chunk;assert.equal(c.chunks.length,1,'the nine floors above come free as one chunk');
  assert.deepEqual({cells:c.chunks[0].cells,parent:c.chunks[0].parent},{cells:n-8,parent:T});assert.ok(c.chunks[0].vx>0,'shoved along the blow');
  assert.match(towerMask(h),/^\.+$/,'nothing left on the grid while it falls');
  const frames=stepUntil(h,()=>h.state().chunk.chunks.length===0);assert.ok(frames>5&&frames<120,`it falls for a while (${frames} frames)`);
  const m=towerMask(h),cols=g.cols,rows=m.length/cols,full=(r:number)=>m.slice(r*cols,(r+1)*cols)==='#'.repeat(cols);
  let k=0;while(k<rows&&full(k))k++;assert.ok(k>=5&&k<=8,`lost a floor or two on landing, stands ${k} floors (${m})`);assert.match(m.slice(k*cols),/^\.*$/,'nothing above it');
  const s=h.state(),nb=s.buildings[T];assert.equal(nb.x,b.x,'the same footprint');assert.deepEqual(s.chunk.latched,[],'still a building, not destroyed');
  assert.ok(Math.abs(nb.parts[0].y-(b.base-k*(b.h/g.rows)))<1,'its hitbox is the shorter building');assert.equal(nb.parts.length,1);
  assert.ok(s.score-score0>0,'the broken and crushed cells paid');
 }finally{h.release();h.cleanup();}
});

// Chewed down to its middle two bottom cells (card 4: on one corner cell the 4-wide tower would tip instead, so the card-3 scenario moved
// to cells that keep its centre of mass over them).
const stressRun=async()=>{const h=await drill('chunk');
 try{const {g}=tower(h);for(const c of [0,g.cols-1])breakCell(h,0,c);h.step(12);// past the hits' hitstop
  const m0=towerMask(h);assert.equal(h.state().chunk.chunks.length,0,'two cells still hold it up');assert.equal(h.state().chunk.buildings.find((x:any)=>x.i===T).creak,true,'it creaks');
  h.step(30);assert.equal(towerMask(h),m0,'it holds a while');assert.equal(h.state().chunk.buildings.find((x:any)=>x.i===T).creak,true);assert.deepEqual(h.state().chunk.tips,[],'balanced over them: no tip');
  const fell=stepUntil(h,()=>h.state().chunk.chunks.length>0,900);assert.ok(fell<900,'the stack comes down without another hit');
  stepUntil(h,()=>h.state().chunk.chunks.length===0);return {fell:fell+42,mask:towerMask(h)};}finally{h.release();h.cleanup();}};
test('Demolition Drills: a tower chewed down to two cells under its full stack creaks, then pancakes on its own',async()=>{
 const r=await stressRun(),cols=4,rows=r.mask.length/cols;assert.ok(r.fell>200&&r.fell<800,`several seconds of creaking (${r.fell} frames)`);
 let k=0;while(k<rows&&r.mask.slice(k*cols,(k+1)*cols)==='####')k++;assert.ok(k>=8&&k<rows-1,`it pancaked a floor or two and stands ${k} floors (${r.mask})`);
 // Deterministic: the same chewing gives the same collapse.
 assert.deepEqual(await stressRun(),r);
});


// ---- Card 4: tipping ----
test('tipCheck: a two-floor void under most of a tower tips it toward the void about the edge of what is left; shallow slots, corners and short pieces hold',()=>{
 const intact=block();assert.equal(tipCheck(intact),null);assert.equal(balance(intact).lean,0);
 // Half, or even three quarters, of one floor gone: the overhang sits over a one-floor slot, would only sag onto the floor under it, so
 // it bears (CHUNK.settleRows) and the piece holds. (One Kaiban combo's slot is this; stress, not tipping, deals with what's left.)
 const cw=intact.grid!.cw;for(const row of ['..##','...#','###.'])assert.equal(tipCheck(grid(block(),['####',row])),null,`row 1 ${row} holds`);
 // Three quarters of rows 1 and 2 gone: a two-floor void. It tips west about the west edge of the remaining support, at row 0's top.
 const w=grid(block(),['####','...#','...#']);assert.deepEqual(tipCheck(w),{row:0,pivotX:w.x+3*cw,dir:-1});
 const t=balance(w).tip!;assert.equal(t.pivotY,w.base-w.grid!.ch);assert.deepEqual(t.cells,[7,11,12,13,14,15,16,17,18,19],'the piece above the hinge row');
 const e=grid(block(),['####','#...','#...']);assert.deepEqual(tipCheck(e),{row:0,pivotX:e.x+cw,dir:1},'the mirror tips east');
 // From the bottom two rows: the building turns on the ground about the edge of its bottom row (row -1).
 const g=grid(block(),['...#','...#']);assert.deepEqual(tipCheck(g),{row:-1,pivotX:g.x+3*cw,dir:-1});
 // A corner two floors deep gone: it holds, leaning toward the overhang (west), by leanPerOffset per cell of offset (worst: row 1's load,
 // half a cell off the middle of its span).
 const c=grid(block(),['.###','.###']);const bc=balance(c);assert.equal(bc.tip,null);assert.ok(Math.abs(bc.lean+.5*CHUNK.leanPerOffset)<1e-9,`lean ${bc.lean}`);
 // A two-floor shop has no leverage: it crumbles instead.
 assert.equal(tipCheck(grid(one(spec(4*CHUNK.colWidth,2*fh)),['#...'])),null);
 // An authored lean (Mexico City) offsets the centre of mass: a little leans, a lot tips the intact tower about its base corner.
 const tall=()=>one(spec(4*CHUNK.colWidth,11*fh,{hp:620}));const l=balance(tall(),8);assert.equal(l.tip,null);assert.ok(l.lean>0,'leans east');
 const over=tall();assert.deepEqual(tipCheck(over,25),{row:-1,pivotX:over.x+over.w,dir:1});assert.equal(tipCheck(tall(),-25)?.dir,-1);
 // A landing tower's shove (push, in cells) tips one that was holding near its edge.
 assert.equal(balance(grid(block(),['.###','.###']),0,undefined,-1.5).tip?.dir,-1);assert.equal(balance(block(),0,undefined,-1.5).tip,null,'an intact one shrugs it off');
 // Height-based toppling is retired on chunked buildings.
 assert.equal(canTopple(tall()),false);assert.equal(canTopple(createBuildings([spec(4*CHUNK.colWidth,11*fh)])[0]),true);
});

const maskI=(h:any,i:number)=>h.state().chunk.buildings.find((x:any)=>x.i===i)?.mask as string;
// Knock out three quarters of the tall tower's bottom two floors from one side and let it go over: the tips log, the turning chunk and
// the masks after.
const tipRun=async(side:'west'|'east')=>{const h=await drill('chunk');
 try{const {g}=tower(h),cols=side==='west'?[0,1,2]:[1,2,3],W=maskI(h,T-1),E=maskI(h,T+1);
  for(let r=0;r<2;r++)for(const c of cols)breakCell(h,r,c);stepUntil(h,()=>h.state().chunk.tips.length>0,30);
  const s=h.state(),dir=side==='west'?-1:1;assert.deepEqual(s.chunk.tips.map((t:any)=>({i:t.i,dir:t.dir,gen:t.gen})),[{i:T,dir,gen:0}],'it tips toward the missing side');
  const c=s.chunk.chunks[0];assert.equal(c.parent,T);assert.equal(c.tip.dir,dir);assert.equal(c.tip.row,-1,'on the ground: the whole tower goes');
  assert.ok(Math.abs(c.tip.px-(s.buildings[T].x+(side==='west'?3:1)*s.buildings[T].w/g.cols))<1e-6,'hinged on the edge of what is left');
  let most=0;const frames=stepUntil(h,()=>{const k=h.state().chunk.chunks[0];if(k?.tip)most=Math.max(most,k.tip.tilt);return !h.state().chunk.chunks.length;});
  assert.ok(frames>30&&frames<200,`it turns over for a while (${frames} frames)`);assert.ok(most>1,`it went well over before it landed (${most} rad)`);
  return {W0:W,E0:E,W:maskI(h,T-1),E:maskI(h,T+1),me:maskI(h,T),latched:h.state().chunk.latched,action:h.state().action,frames};}finally{h.release();h.cleanup();}};
test('Demolition Drills: knocking out most of the west side of a tower\'s base tips it west onto its neighbour, which loses cells',async()=>{
 const r=await tipRun('west');
 assert.notEqual(r.W,r.W0,'the building to the west was crushed');assert.match(r.W,/\./);assert.equal(r.E,r.E0,'the east neighbour is untouched');
 assert.match(r.me,/^\.+$/,'nothing of it stands');assert.ok(r.latched.includes(T),'down: paid and counted');assert.match(r.action,/TOPPLED/);
 // Deterministic: the same blows, the same collapse.
 assert.deepEqual(await tipRun('west'),r);
});
test('Demolition Drills: most of the east side out tips it east',async()=>{
 const r=await tipRun('east');assert.notEqual(r.E,r.E0,'the building to the east was crushed');assert.equal(r.W,r.W0,'the west neighbour is untouched');
});

test('Demolition Drills: punching a tall tower mid-height never knocks it over',async()=>{
 const h=await drill('chunk');
 try{const t=h.test(),{b,ch}=tower(h),punch=()=>{t.hitCells(T,40,'melee',b.x+5,b.base-5.5*ch,1);h.step(6);};
  // A flurry of light punches at mid-height on the west face: a notch, no tip.
  for(let k=0;k<6;k++)punch();h.step(60);
  assert.deepEqual(h.state().chunk.tips,[]);assert.match(towerMask(h),/\./,'it took damage');assert.equal(h.state().chunk.chunks.length,0);
  // Keep at it until it's carved out three floors deep: at most the top over the carving comes off; the floors under it stand.
  for(let k=0;k<6;k++)punch();stepUntil(h,()=>!h.state().chunk.chunks.length,400);
  for(const x of h.state().chunk.tips)assert.ok(x.row>=2,`only the carved top tips (row ${x.row})`);
  assert.match(towerMask(h).slice(0,2*4),/^#{8}$/,'the floors under the carving stand whole');
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: a tower tipped into an undermined tall tower tips that one too, as the next generation',async()=>{
 const h=await drill('chunk');
 try{const t=h.test(),S=()=>h.state(),brk=(i:number,r:number,c:number)=>{const s=S(),b=s.buildings[i],g=s.chunk.buildings.find((x:any)=>x.i===i)??s.chunk.buildings[0];
   const n=s.chunk.buildings.find((x:any)=>x.i===i);t.hitCells(i,1e4,'shot',b.x+(c+.5)*b.w/n.cols,b.base-(r+.5)*b.h/n.rows,1);};
  t.teleport(1300);h.step(30);
  // Building 4 (3 wide, 8 floors) undermined two floors deep at its west corner: it holds, leaning west.
  brk(4,0,0);brk(4,1,0);h.step(30);assert.deepEqual(S().chunk.tips,[]);assert.ok(S().chunk.buildings.find((x:any)=>x.i===4).lean<0,'it leans west');
  // Building 5 (3 wide, 13 floors) next door to the east loses two thirds of its bottom two floors and goes over west onto it.
  brk(5,0,0);brk(5,0,1);brk(5,1,0);brk(5,1,1);stepUntil(h,()=>S().chunk.tips.length>=2,400);
  assert.deepEqual(S().chunk.tips.map((x:any)=>({i:x.i,dir:x.dir,gen:x.gen})),[{i:5,dir:-1,gen:0},{i:4,dir:-1,gen:1}]);
  stepUntil(h,()=>!S().chunk.chunks.length,400);assert.match(maskI(h,4),/^\.+$/,'it went over too');
 }finally{h.release();h.cleanup();}
});


// ---- Card 5: the beam cuts ----
test('cutLine: a level beam cuts depth cells deep from the first cell it meets; a cell that holds stops it; with no damage it ends at the first intact cell; pierce goes through',()=>{
 const b=one(spec(210,588,{x:676,hp:620}));const g=b.grid!,y=b.base-4.5*g.ch,line=(o:any)=>({ox:600,oy:y,dx:1,dy:0,d0:0,r:5,depth:4,...o});
 const cols=(c:[number,number,number][])=>[...new Set(c.map(x=>x[1]))].sort();
 assert.deepEqual(cols(cutLine(b,line({depth:1}),100).cells),[0],'a tap: one cell deep');
 assert.deepEqual(cols(cutLine(b,line({depth:2.5}),100).cells),[0,1],'part charge: whole cells only (2.5 is 2)');
 const full=cutLine(b,line({}),100);assert.deepEqual(cols(full.cells),[0,1,2,3]);assert.equal(full.stop,null,'full charge comes out the far side');
 assert.ok(full.cells.every(([r])=>r===4),'one floor, the one it is level with');
 const weak=cutLine(b,line({}),5);assert.deepEqual(weak.cells,[[4,0,5]],'a cell that holds takes the tick and stops the beam');assert.ok(Math.abs(600+weak.stop!-(b.x-5))<5,'at the face');
 const none=cutLine(b,line({}),0);assert.deepEqual(none.cells,[]);assert.equal(none.stop,weak.stop,'no damage: it ends on the first intact cell');
 // Out of reach: the second cell along the line stops a tap there, untouched, even with the first one gone.
 damageCell(b,4,0,1e4);const tap=cutLine(b,line({depth:1}),100);assert.deepEqual(cols(tap.cells),[1],'the depth counts from the first intact cell met');
 assert.deepEqual(cols(cutLine(b,line({depth:1,pierce:true}),5).cells),[1,2,3],'pierce: nothing stops it');
 // An angled cut is a staircase of cells joined edge to edge, so it frees what is above it.
 const c=one(spec(210,588,{x:676,hp:620})),a=Math.PI/7,cut=cutLine(c,{ox:600,oy:c.base-2.4*g.ch,dx:Math.cos(a),dy:-Math.sin(a),d0:0,r:5,depth:4},1e4);
 assert.equal(cut.stop,null);for(const [r,k] of cut.cells)damageCell(c,r,k,1e4);const sol=solveSupport(c);assert.equal(sol.clusters.length,1,'one piece comes free above the cut');
 assert.ok(sol.clusters[0].length>=4*6,'the whole top');
});

// Atomotitan at Stage 2 on the roof of the short building west of the tall tower (building 0), facing it: his jaws are level with the
// tower's fifth floor (row 4). `charge`: hold L that long (frames), then fire; returns what happened to the tower and the next ones east.
const beamRun=async(hold:number)=>{const h=await drill('chunk');
 try{const t=h.test(),S=()=>h.state();t.setKaiju('Atomotitan');t.grow(2);h.step(5);t.shield(999);t.dropFrom(580,400);h.step(90);
  assert.equal(S().face,1);assert.ok(Math.abs(S().y+S().height-S().buildings[0].y)<2,'standing on the roof');
  const hp0=S().buildingHP.slice(),masks0=[1,4].map(i=>maskI(h,i));
  h.down('KeyL');h.step(hold);h.up('KeyL');let vx=0,blown=false,on=false;
  const frames=stepUntil(h,()=>{const s=S();for(const c of s.chunk.chunks)if(c.parent===T&&!c.tip)vx=Math.max(vx,c.vx);if(s.action==='TOP BLOWN OFF')blown=true;if(s.jet==='on')on=true;return on&&!s.jet&&!s.chunk.chunks.length;},900);
  return {hurt:S().buildingHP[T]<hp0[T],masks0,me:maskI(h,T),m4:maskI(h,4),m2:maskI(h,2),tips:S().chunk.tips.map((x:any)=>({i:x.i,dir:x.dir,row:x.row})),vx,blown,frames};}finally{h.release();h.cleanup();}};
const rowsOf=(m:string,cols:number)=>Array.from({length:m.length/cols},(_,r)=>m.slice(r*cols,(r+1)*cols));
test('Demolition Drills: a full-charge Fission Beam held level cuts a tower\'s upper floors right across; the top slides off the stump, tips off its edge and lands off the footprint',async()=>{
 const r=await beamRun(Math.round(B.beamChargeTime*60)+2),rows=rowsOf(r.me,4);
 assert.deepEqual(rows.slice(4),Array(rows.length-4).fill('....'),`cut through at the fifth floor, nothing above it stands (${r.me})`);
 assert.ok(rows.slice(0,3).every(x=>x==='####'),'the floors under the cut stand');assert.match(rows[3],/#/,'the stump stands at the cut');
 assert.ok(r.vx>=CHUNK.cutShove[1]*.9,`the top came off moving along the beam (${r.vx})`);
 assert.ok(r.tips.some(x=>x.i===T&&x.dir===1&&x.row===3),'it tipped off the stump\'s east edge');assert.ok(r.blown,'TOP BLOWN OFF');
 assert.match(r.m2,/\./,'it came down on the short building east of it');
 // Deterministic: the same beam, the same cut.
 assert.deepEqual(await beamRun(Math.round(B.beamChargeTime*60)+2),r);
});
test('Demolition Drills: a tap of the Fission Beam burns the cells it touches but cuts one cell deep at most, and the tower stays whole above it',async()=>{
 const r=await beamRun(2),rows=rowsOf(r.me,4);
 assert.ok(r.hurt,'the tower took damage');assert.deepEqual(r.tips,[]);
 assert.ok(rows.every(x=>/^.###$/.test(x)),`only the first column was cut (${r.me})`);assert.ok(rows.slice(5).every(x=>x==='####'),'whole above the cut');
 assert.equal(r.m4,r.masks0[1],'it never reached the next tower');
});
test('Demolition Drills: a full beam held level cuts through the tall tower and on through the next tall one',async()=>{
 const r=await beamRun(Math.round(B.beamChargeTime*60)+2),rows=rowsOf(r.m4,3);
 assert.ok(rows.some(x=>x==='...')&&rows[0]==='###',`building 4 was cut through a floor (${r.m4})`);assert.ok(r.tips.some(x=>x.i===4),'its top came off too');
});

// ---- Card 6: look ----
test('cellLooks: intact cells are clean with no edges; damage stages; torn edges face destroyed cells; a dropped section keeps its own floors and rests on a seam',()=>{
 const b=block(),g=b.grid!,looks=()=>cellLooks(g,g),at=(r:number,c:number)=>looks().find(L=>L.r===r&&L.c===c)!;
 assert.equal(looks().length,20);assert.ok(looks().every(L=>L.stage===0&&!L.broken&&!L.seam&&L.s===L.i),'intact: clean, no edges, every cell from itself');
 g.hp[2*4+1]=g.max*.5;g.hp[2*4+2]=g.max*.2;assert.equal(at(2,1).stage,1,'cracked');assert.equal(at(2,2).stage,2,'broken');assert.equal(at(2,0).stage,0);
 g.hp[3*4+1]=0;const {left,right,top,bottom}=CELL_SIDE;
 assert.equal(at(3,0).broken,right);assert.equal(at(3,2).broken,left);assert.equal(at(4,1).broken,bottom);assert.equal(at(2,1).broken,top);
 assert.equal(looks().length,19);assert.equal(at(4,0).broken,0,'the roof and outside walls are not torn');
 // The top two rows drop two floors onto what is left of row 1 (rows 2 and 3 gone): their src keeps the roof row; the seam is where they rest.
 const c=one(spec(4*CHUNK.colWidth,5*fh,{hp:400})),cg=c.grid!;for(let i=2*4;i<4*4;i++)cg.hp[i]=0;
 const m=detachCluster(c,solveSupport(c).clusters[0]);assert.deepEqual([...m.src!],[16,17,18,19]);mergeMask(c,m,0);
 const L=cellLooks(cg,cg),top2=L.filter(x=>x.r===2);assert.equal(top2.length,4);assert.ok(top2.every(x=>x.sr===4&&x.seam===bottom&&!x.broken),'the old roof row sits on row 1 along a crush line');
 assert.ok(L.filter(x=>x.r===1).every(x=>x.seam===top&&!x.broken));
 // A falling chunk (not grounded) shows its torn bottom.
 assert.ok(cellLooks(m,cg,false).every(x=>x.broken===bottom||x.broken===(bottom|left)||x.broken===(bottom|right)||!x.broken));
});
test('Demolition Drills: a notched building draws without throwing, and every intact cell on screen is drawn',async()=>{
 const h=await drill('chunk');
 try{h.step(2);for(const g of h.state().chunk.buildings)assert.equal(g.drawn,g.rows*g.cols,'intact buildings draw all their cells');
  for(const [r,c] of [[5,0],[5,1],[6,0],[2,3]] as const)breakCell(h,r,c);
  const {b,ch,cw}=tower(h);h.test().hitCells(T,b.hp/(tower(h).g.rows*tower(h).g.cols)*.6,'shot',b.x+1.5*cw,b.base-6.5*ch,1);h.step(3);
  for(const g of h.state().chunk.buildings)assert.equal(g.drawn,[...g.mask].filter((x:string)=>x==='#').length,`building ${g.i}: drawn cells match the intact ones`);
  // A dropped section draws too (one floor out right across: the top drops onto the stump and stands).
  for(let c=0;c<4;c++)breakCell(h,8,c);stepUntil(h,()=>h.state().chunk.chunks.length>0,30);h.step(1);stepUntil(h,()=>h.state().chunk.chunks.length===0);h.step(2);
  const t=h.state().chunk.buildings.find((x:any)=>x.i===T);assert.equal(t.drawn,[...t.mask].filter((x:string)=>x==='#').length);
 }finally{h.release();h.cleanup();}
});

// ---- Card 7: the one-offs ----
// Each old one-off on a chunked building, switched on for Demolition Drills through a test hook (patchDrill reloads the drill with
// temporary block fields and/or a city's style).
test('liftable on a chunked building judges what is left of it: its intact cells\' box against the lift limits',()=>{
 const cw=CHUNK.colWidth,small=()=>one(spec(2*cw,4*fh,{hp:200})),wide=()=>one(spec(4*cw,4*fh,{hp:200}));
 assert.equal(liftable(small(),1),false);assert.equal(liftable(small(),3),true,'under the Stage 3 limits');assert.equal(liftable(wide(),3),false,'too wide at Stage 3');
 // Ground down to its bottom floor it is under liftHeight: any stage can pick that up. A notch leaves the box as it was.
 const stub=grid(small(),['##','..','..','..']);assert.deepEqual(intactBox(stub),{c0:0,c1:1,r1:0,x:0,w:2*cw,h:stub.grid!.ch,cells:2});assert.equal(liftable(stub,1),stub.grid!.ch<=FEEL.liftHeight);
 const notch=grid(small(),['##','#.','##','##']);assert.equal(intactBox(notch)!.h,4*notch.grid!.ch);
 // Narrowed to one column by losing the other, a too-wide building fits.
 const half=grid(wide(),['##..','##..','##..','##..']);assert.equal(intactBox(half)!.w,2*cw);assert.equal(liftable(half,3),2*cw<=FEEL.liftWidthStage3);
 assert.equal(liftable(grid(small(),['..','..','..','..']),3),false,'nothing left');
});

const card7=async(fields:Record<string,unknown>={},st:string|null=null)=>{const h=await drill('chunk');if(Object.keys(fields).length||st)assert.equal(h.test().patchDrill(fields,st),true);h.step(5);return h;};
const bOf=(h:any,i:number)=>h.state().chunk.buildings.find((x:any)=>x.i===i);
const cellOf=(h:any,i:number,r:number,c:number)=>{const s=h.state(),b=s.buildings[i],g=bOf(h,i);return {x:b.x+(c+.5)*b.w/g.cols,y:b.base-(r+.5)*b.h/g.rows};};
const breakAt=(h:any,i:number,r:number,c:number)=>{const p=cellOf(h,i,r,c);h.test().hitCells(i,1e4,'shot',p.x,p.y,1);};
const settled=(h:any,max=600)=>stepUntil(h,()=>!h.state().chunk.chunks.length,max);
const intact=(m:string)=>[...m].filter(x=>x==='#').length;

test('Demolition Drills: shear is skipped: a heavy blow through a one-column tower\'s mid row breaks it and the top comes off on the cell model',async()=>{
 // Building 6 narrowed to one column (a temporary block field: the drill's own buildings, one changed).
 const h=await card7({buildings:CHUNK_DRILL.buildings.map((b,i)=>i===6?{...b,w:56}:b)});
 try{const t=h.test(),S=()=>h.state();t.teleport(1400);h.step(5);const n=bOf(h,6).rows;
  assert.equal(bOf(h,6).cols,1);assert.equal(S().buildings[6].floors,0,'no floor stack');assert.equal(t.shear(6,.5),false,'tryShear never shears a chunked building');
  const p=cellOf(h,6,6,0);t.hitCells(6,80,'heavy',p.x,p.y,1);
  stepUntil(h,()=>S().chunk.chunks.length>0,30);const c=S().chunk.chunks[0];
  assert.equal(bOf(h,6).mask,'#'.repeat(6)+'.'.repeat(n-6),'the struck row broke and everything above it came off the grid');
  assert.deepEqual({cells:c.cells,parent:c.parent},{cells:n-7,parent:6});assert.ok(c.vx>0,'shoved along the blow');
  settled(h);assert.notEqual(S().action,'SHEARED');assert.ok(!S().vehicles.some((v:any)=>v.kind==='building'),'no old shear chunk was thrown');
  const m=bOf(h,6).mask;assert.match(m,/^#+\.+$/,`it came down on its stump and stands (${m})`);assert.ok(intact(m)>6&&intact(m)<n);
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: no pancake: battering a building\'s base never wears a floor out; stress and crush do it',async()=>{
 const h=await card7();
 try{const t=h.test(),S=()=>h.state(),b=S().buildings[4],h0=b.h,acts=new Set<string>();t.teleport(1300);h.step(5);
  for(let k=0;k<12;k++){const p=cellOf(h,4,0,k%3);t.hitCells(4,25,'melee',p.x,p.y,1);h.step(6);acts.add(S().action);}
  settled(h,900);for(let k=0;k<120;k++){h.step(1);acts.add(S().action);}
  assert.ok(!acts.has('FLOOR COLLAPSED')&&!acts.has('TOP FLOOR KNOCKED OFF'),[...acts].join(', '));
  assert.equal(S().buildings[4].h,h0,'its box keeps its height: floors come off as cells, not by shrinking the building');
  assert.match(bOf(h,4).mask,/\./,'cells broke');
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: a Tokyo setback collapse removes the setback\'s cells and support does the rest: the tier left hanging tips off',async()=>{
 const h=await card7();
 try{const t=h.test(),S=()=>h.state(),b=S().buildings[T],ch=b.h/11;
  // The west three quarters of floors 5 and 6 (rows 4 and 5) give way, unpaid.
  const score0=S().score;assert.equal(t.setback(T,b.x,b.x+b.w*.75-1,4*ch,6*ch),6);assert.equal(S().action,'A SETBACK COLLAPSES');assert.equal(S().score,score0,'the finale\'s cut pays nothing');
  assert.deepEqual(rowsOf(towerMask(h),4).slice(4,6),['...#','...#']);
  stepUntil(h,()=>S().chunk.tips.length>0,30);assert.deepEqual(S().chunk.tips.map((x:any)=>({i:x.i,row:x.row,dir:x.dir})),[{i:T,row:3,dir:-1}],'what hung over the gap tips toward it');
  settled(h);assert.deepEqual(rowsOf(towerMask(h),4).slice(0,4),['####','####','####','####'],'the floors under the setback stand');assert.match(towerMask(h).slice(16),/^\.+$/);
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: a Paris gallery collapse takes the ground from under the columns it runs below: a building wholly over it drops in and stands; one mostly over it tips into the hole',async()=>{
 const h=await card7({galleries:[[560,900]]});
 try{const t=h.test(),S=()=>h.state(),base0=S().buildings[0].base,m0=bOf(h,0).mask;
  assert.equal(t.caveAt(600),true);assert.match(S().action,/GALLERY/);
  // The front reaches building 0 first (all of it is over the gallery): it comes off its footing as one chunk, falls into the pit and stands.
  stepUntil(h,()=>S().chunk.chunks.some((c:any)=>c.parent===0),60);assert.match(bOf(h,0).mask,/^\.+$/,'nothing of it is held up');
  stepUntil(h,()=>!S().chunk.chunks.some((c:any)=>c.parent===0),120);
  const s=S(),b0=s.buildings[0];assert.ok(b0.base>base0+40,`its foot dropped to the pit floor (${base0} -> ${b0.base})`);
  assert.equal(bOf(h,0).mask,m0,'a short drop: it stands whole, down in the pit');assert.equal(bOf(h,0).pit,'--','standing on the pit floor now');assert.ok(!s.chunk.latched.includes(0));
  // The tall tower next door: once three of its four columns are over the gallery, its centre of mass is past what still bears and it goes over into the hole.
  let pitted='';stepUntil(h,()=>{pitted=bOf(h,T).pit;return S().chunk.tips.some((x:any)=>x.i===T);},300);
  assert.deepEqual(S().chunk.tips.filter((x:any)=>x.i===T).map((x:any)=>({row:x.row,dir:x.dir})),[{row:-1,dir:-1}],'tipped west, toward the hole, about its base');
  assert.equal(pitted,'vvv-','three of its columns were over the gallery when it went');
 }finally{h.release();h.cleanup();}
});

const sinkRun=async(span:[number,number])=>{const h=await card7({sinkholes:[span]});
 try{const t=h.test(),S=()=>h.state(),base0=S().buildings[T].base;assert.equal(t.caveAt(span[0]+20),true);assert.match(S().action,/ACID-EATEN STREET/);
  const pit=bOf(h,T).pit;stepUntil(h,()=>S().chunk.chunks.length>0,30);const tips=S().chunk.tips.map((x:any)=>({i:x.i,row:x.row,dir:x.dir}));settled(h);
  return {pit,tips,mask:towerMask(h),base:S().buildings[T].base-base0,latched:S().chunk.latched,west:maskI(h,T-1)};}finally{h.release();h.cleanup();}};
test('Demolition Drills: a sinkhole under every column drops the whole tower into it; it crushes floors landing and stands in the pit',async()=>{
 const r=await sinkRun([676,886]),rows=rowsOf(r.mask,4);
 assert.equal(r.pit,'vvvv');assert.deepEqual(r.tips,[]);assert.ok(r.base>40,`its foot is down on the pit floor (+${r.base}px)`);
 let k=0;while(k<rows.length&&rows[k]==='####')k++;assert.ok(k>=7&&k<11,`lost a floor or two landing, stands ${k} floors (${r.mask})`);assert.match(r.mask.slice(k*4),/^\.*$/);
 assert.deepEqual(r.latched,[],'still a building: shorter, sunk, there to finish off');
});
test('Demolition Drills: a sinkhole under three of a tower\'s four columns tips it toward the hole',async()=>{
 const r=await sinkRun([676,830]);
 assert.equal(r.pit,'vvv-');assert.deepEqual(r.tips,[{i:T,row:-1,dir:-1}]);assert.equal(r.base,0,'it never sank: it went over');assert.match(r.mask,/^\.+$/);
 assert.notEqual(r.west,undefined);
 // Deterministic: the same hole, the same collapse.
 assert.deepEqual(await sinkRun([676,830]),r);
});

test('Demolition Drills: the rail-yard deck goes and the tower on it drops into the yard and stands',async()=>{
 const h=await card7({yard:true,bridge:{x0:660,x1:900,spans:1}});
 try{const t=h.test(),S=()=>h.state(),base0=S().buildings[T].base;t.hitSpan(0,1e6);assert.match(S().action,/RAIL YARD/);
  assert.equal(bOf(h,T).pit,'vvvv');stepUntil(h,()=>S().chunk.chunks.length>0,30);assert.equal(S().chunk.chunks[0].cells,44,'all of it comes off its footing');
  settled(h);const s=S(),m=towerMask(h);assert.ok(s.buildings[T].base>base0+40,'down in the yard');
  assert.ok(intact(m)>=28&&intact(m)<44,`it lost floors landing and stands (${m})`);assert.match(m,/^#+\.+$/);assert.deepEqual(s.chunk.latched,[]);
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: soft ground sinks a chunked tower and leans it toward the slam; it tips that way instead of being destroyed outright',async()=>{
 const h=await card7({sinking:true});
 try{const t=h.test(),S=()=>h.state(),b0=S().buildings[T],x=b0.x-40;
  t.sinkAt(x);let g=bOf(h,T);assert.equal(S().buildings[T].base-b0.base,TW.sinkStep,'it sank a step');assert.ok(Math.abs(g.tilt+LEAN.sinkStep)<1e-9,'and leans west, toward the slam');
  assert.equal(intact(g.mask),44,'nothing is destroyed outright: the strain is spread over the whole building');assert.deepEqual(S().chunk.latched,[]);
  let n=1;while(n<30&&!S().chunk.tips.length){t.sinkAt(x);h.step(10);n++;}
  assert.deepEqual(S().chunk.tips.map((x:any)=>({i:x.i,dir:x.dir})),[{i:T,dir:-1}],`it went over west after ${n} slams`);
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: an authored lean offsets the centre of mass (it holds, leaning); sinking adds to it until it tips the way it leans',async()=>{
 const h=await card7({sinking:true});
 try{const t=h.test(),S=()=>h.state(),b=S().buildings[T];
  t.setLean(T,8);h.step(2);assert.ok(bOf(h,T).lean>0,'leans east');assert.deepEqual(S().chunk.tips,[]);
  // Slammed from the west side, it still leans further the way it already leans (east), and goes over east.
  let n=0,tilt=8;while(n<30&&!S().chunk.tips.length){t.sinkAt(b.x+20);h.step(10);n++;tilt=bOf(h,T)?.tilt??tilt;}
  assert.ok(tilt>8,`the lean grew (${tilt})`);assert.deepEqual(S().chunk.tips.map((x:any)=>({i:x.i,dir:x.dir})),[{i:T,dir:1}]);
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: Tokyo quake-proofing on chunked towers: a light blow is halved and the tower sways; thin supports hold longer',async()=>{
 const blow=async(st:string|null)=>{const h=await card7({},st);
  try{const t=h.test(),S=()=>h.state(),p=cellOf(h,T,5,0);t.hitCells(T,8,'shot',p.x,p.y,1);h.step(1);const g=bOf(h,T),sway=g.sway;h.step(2);const drawn=bOf(h,T).drawn;h.step(60);
   return {loss:1-g.f[5*4],sway,later:bOf(h,T).sway,drawn,quake:S().buildings[T].quake};}finally{h.release();h.cleanup();}};
 const plain=await blow(null),tyo=await blow('tyo');
 assert.equal(plain.quake,false);assert.equal(tyo.quake,true);assert.ok(plain.loss>0);
 assert.ok(Math.abs(tyo.loss-plain.loss*TW.quakeKeep)<1e-3,`quakeKeep applies per hit (${tyo.loss} vs ${plain.loss})`);
 assert.equal(plain.sway,0);assert.ok(Math.abs(tyo.sway-TW.swaySeconds)<.02,'the sway starts');assert.equal(tyo.later,0,'and plays out');assert.equal(tyo.drawn,44,'it draws while swaying');
 // Stress: the same chewed tower is less over its limit when quake-proof (CHUNK.quakeStress).
 const chewed=()=>grid(one(spec(4*CHUNK.colWidth,11*fh,{hp:620})),['.##.']);assert.ok(stressCells(chewed(),1,true).over<stressCells(chewed(),1,false).over);
});

test('Demolition Drills: Hong Kong\'s domino multipliers apply to a tipped tower\'s landing: the buildings further along take more',async()=>{
 const run=async(st:string|null)=>{const h=await card7({},st);
  try{const S=()=>h.state(),hp0=S().buildingHP.slice();for(let r=0;r<2;r++)for(const c of [1,2,3])breakCell(h,r,c);
   stepUntil(h,()=>S().chunk.tips.length>0,30);settled(h,400);h.step(5);return {lost:[2,3,4].map(i=>hp0[i]-S().buildingHP[i]),tips:S().chunk.tips.map((x:any)=>({i:x.i,dir:x.dir}))};}finally{h.release();h.cleanup();}};
 const plain=await run(null),hk=await run('hkg');
 assert.deepEqual(plain.tips,[{i:T,dir:1}]);assert.deepEqual(hk.tips,[{i:T,dir:1}]);
 assert.ok(Math.abs(hk.lost[0]-plain.lost[0])<1e-6,'the first building in the span takes the same');
 assert.ok(hk.lost[2]>plain.lost[2]*1.3,`the third takes more (${hk.lost[2]} vs ${plain.lost[2]}): dominoFalloff over toppleFalloff`);assert.ok(hk.lost[1]>=plain.lost[1]);
});

test('Demolition Drills: a burning chunked building eats in from the roof, one top-half cell a tick; fire leaves it once it no longer stands',async()=>{
 const h=await card7();
 try{const t=h.test(),S=()=>h.state();assert.equal(t.torch(T),true);h.step(60*25);
  const g=bOf(h,T),half=Math.floor(g.rows/2)*g.cols;assert.ok(S().blazing.includes(T),'still burning');
  assert.ok(g.f.slice(0,half).every((v:number)=>v===1),'the bottom half is untouched');assert.ok(g.f.slice(half).some((v:number)=>v<1),'the top half is burning');assert.match(g.mask.slice(half),/\./,'cells burned out');
  t.hitCells(T,1e6,'whole');h.step(40);assert.ok(!S().blazing.includes(T),'nothing left standing: the fire is out');
 }finally{h.release();h.cleanup();}
});

test('Demolition Drills: Stage 3 lifts a notched chunked building as one chunk of its intact cells, its mass from its cells; a too-wide one stays put',async()=>{
 const h=await card7();
 try{const t=h.test(),S=()=>h.state();t.setKaiju('Kaiban');t.grow(3);h.step(5);const b=S().buildings[0],g=bOf(h,0),cw=b.w/g.cols,ch=b.h/g.rows;
  t.teleport(b.x-S().width*.5-30);h.step(5);for(const c of [0,1])breakAt(h,0,3,c);h.step(20);const score0=S().score;
  h.down('KeyH');h.step(2);h.up('KeyH');h.step(3);const s=S();
  assert.equal(s.held,'building');assert.deepEqual({cells:s.chunk.carried.cells,parent:s.chunk.carried.parent,w:s.chunk.carried.w,h:s.chunk.carried.h},{cells:6,parent:0,w:b.w,h:3*ch},'what is left of it, not its old box');
  const [lo,hi]=FEEL.liftMassRange;assert.ok(Math.abs(s.chunk.carried.mass-Math.max(1,Math.min(hi,6*cw*ch/FEEL.liftMassArea)))<1e-9,'mass from its cells');assert.ok(lo>0);
  assert.equal(bOf(h,0).lifted,true);assert.match(bOf(h,0).mask,/^\.+$/);assert.ok(s.chunk.latched.includes(0),'down: counted');
  const v=CHUNK_DRILL.buildings[0].value;assert.equal(s.score-score0,Math.round(v*10)-Math.round(v*10*2/8),'the six cells lifted pay their share, so the building pays its whole value once');
  // Building 4 is wider than the Stage 3 lift limit: no grab.
  h.down('KeyJ');h.step(2);h.up('KeyJ');h.step(40);t.teleport(S().buildings[4].x-S().width*.5-30);h.step(10);h.down('KeyH');h.step(2);h.up('KeyH');h.step(3);
  assert.notEqual(S().held,'building');assert.equal(bOf(h,4).lifted,false);
 }finally{h.release();h.cleanup();}
});

// Building 0 (2 columns, 4 floors) with rows knocked out under its top: the cells above come down past a kaiju standing west of it.
const grabRun=async(stage:number,rows:number[])=>{const h=await card7();
 try{const t=h.test(),S=()=>h.state();t.setKaiju('Kaiban');if(stage>1)t.grow(stage);h.step(5);const b=S().buildings[0],ch=b.h/4;t.teleport(b.x-S().width*.5-20);h.step(5);
  for(const r of rows)for(const c of [0,1])breakAt(h,0,r,c);
  const k=stepUntil(h,()=>S().chunk.chunks.some((c:any)=>c.y+c.cells/2*ch>S().y+4),60);const c=S().chunk.chunks[0];
  h.down('KeyH');h.step(1);h.up('KeyH');h.step(2);return {k,cells:c?.cells,held:S().held,carried:S().chunk.carried,grabbed:S().chunk.grabbed,action:S().action,mask:bOf(h,0).mask};}finally{h.release();h.cleanup();}};
test('Demolition Drills: a small falling chunk can be grabbed at any stage; a severed top only at Stage 3, under the lift limits',async()=>{
 const small=await grabRun(1,[0,1,2]);assert.equal(small.cells,2);assert.ok(small.cells<=CHUNK.smallChunk);
 assert.equal(small.held,'building');assert.deepEqual({cells:small.carried.cells,parent:small.carried.parent},{cells:2,parent:0});assert.equal(small.grabbed,1);assert.match(small.mask,/^\.+$/);
 const big=await grabRun(1,[0]);assert.equal(big.cells,6);assert.equal(big.held,null);assert.equal(big.action,'TOO HEAVY');assert.equal(big.grabbed,0);
 const s3=await grabRun(3,[0]);assert.equal(s3.held,'building');assert.equal(s3.carried.cells,6);assert.equal(s3.grabbed,1);
});

// ---- Card 8: landmarks ----
// A stepped landmark: a wide podium, a narrower middle tier, a slim top tier and a spire (hit-only) over it. The tiers' edges fall inside
// columns, so the silhouette's edges sit in void slots owned by the cells beside them.
const stepped=(o:Partial<BuildingSpec>={})=>{const w=266,h=700,parts:Part[]=[{x:0,w,top:300},{x:40,w:186,top:520},{x:95,w:76,top:700},{x:129,w:8,top:790,base:690,spire:true}];
 return one(spec(w,h,{landmark:true,label:'STEPPED',parts,hp:2000,value:500,...o}));};
// The silhouette as a point test (solid parts only), sampled on a 4px lattice over a box: what two part lists agree on.
const inside=(ps:readonly Part[],x:number,y:number)=>ps.some(p=>!p.spire&&x>=p.x&&x<p.x+p.w&&y>=(p.base??0)&&y<p.top);
const sameShape=(a:readonly Part[],b:readonly Part[],y0:number,y1:number,w=266)=>{const bad:[number,number][]=[];
 for(let y=y0+2;y<y1;y+=4)for(let x=2;x<w;x+=4)if(inside(a,x,y)!==inside(b,x,y))bad.push([x,y]);return bad;};

test('landmark grid (card 8): cells only where the silhouette covers half a cell; untouched it keeps its authored parts exactly',()=>{
 const b=stepped(),g=b.grid!,L=g.land!;assert.ok(L,'a landmark carries its silhouette');
 assert.equal(g.cols,Math.round(b.w/CHUNK.colWidth),'columns from the width (under landmarkMaxCols)');assert.equal(g.rows,Math.round(b.h/fh));
 let n=0;for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){const i=r*g.cols+c,mid={x:(c+.5)*g.cw,y:(r+.5)*g.ch};
  if(L.void[i]){assert.equal(g.hp[i],0,'a void slot starts destroyed');continue;}n++;assert.ok(g.hp[i]>0);
  // A real cell's middle is inside the silhouette (each tier here is wider than half a column at its edges).
  assert.ok(inside(L.parts,mid.x,mid.y),`cell ${r},${c} sits in the silhouette`);}
 assert.equal(g.cells,n);assert.equal(cellsLeft(b),n);assert.ok(n<g.rows*g.cols,'the slots beside the upper tiers are void');
 assert.ok(Math.abs(g.max-b.hp/n*CHUNK.integrity)<1e-3,'the HP is shared over the real cells only');assert.equal(b.hpNow,b.hp);
 assert.deepEqual(b.parts,L.parts.map(p=>({...p})),'untouched: the authored parts, spire and all');
 // Every slot that holds any of the silhouette has an owner, and the pieces put the whole silhouette back together.
 const all=mergeParts(L.pieces.flat());assert.deepEqual(sameShape(all,L.parts,0,800),[],'the pieces are the silhouette');
 assert.ok(all.some(p=>p.spire&&p.top===790),'the spire stays a spire');
});

test('landmark cut at mid-height (card 8): the lower tiers keep their exact outline, the upper tiers come off as a chunk with theirs',()=>{
 const b=stepped(),g=b.grid!,cut=7;// row 7 is in the middle tier
 for(let c=0;c<g.cols;c++)if(cellIntact(b,cut,c))hitCells(b,[[cut,c,1e9]]);
 // The stump: what was below the cut row, shaped exactly as the authored tiers clipped at the cut (clipParts), and held up.
 const y=cut*g.ch,stump=clipParts(b.grid!.land!.parts,y);
 assert.deepEqual(sameShape(b.parts!,stump,0,y),[],'the lower tiers keep their silhouette');
 assert.ok(!b.parts!.some(p=>(p.base??0)>=y-1e-6&&(p.base??0)<(cut+1)*g.ch),'nothing of the cut row is left');
 assert.deepEqual(checkParts({...b,parts:b.parts!.filter(p=>p.top<=y+1e-6)}),[],'the stump\'s parts stand on the street, inside the footprint');
 // The top: one free cluster, everything above the cut; as a chunk its outline is the authored tiers above the cut row, spire included.
 const {clusters}=solveSupport(b);assert.equal(clusters.length,1,'one piece comes free');
 const above=b.parts!.filter(p=>(p.base??0)>=(cut+1)*g.ch-1e-6);
 const m=detachCluster(b,clusters[0]),top=maskParts(b,m);
 assert.deepEqual(sameShape(top,b.grid!.land!.parts,(cut+1)*g.ch,800),[],'the chunk\'s outline is the upper tiers');
 assert.deepEqual(sameShape(top,above,0,800),[],'the same outline it had as part of the building');
 assert.ok(top.some(p=>p.spire),'the spire goes with the top');assert.ok(!b.parts!.some(p=>p.spire),'and leaves the stump');
 assert.ok(b.parts!.every(p=>p.top<=y+1e-6),'the stump is no taller than the cut');
});

test('landmark: a slim shaft under half a cell still holds what it carries (no floating turret); void sides draw as outside faces, not torn edges',()=>{
 // Sydney Tower's shape: a podium, a 14px shaft, the turret on it and a cap: the shaft is far under half a column, but the turret must not drop.
 const w=266,h=700,b=one(spec(w,h,{landmark:true,label:'NEEDLE',shape:'needle',parts:shapeParts('needle','syd',w,h)})),g=b.grid!;
 assert.deepEqual(solveSupport(b).clusters,[],'every cell is joined to the street');
 assert.ok(g.cells>=g.rows,'the shaft is a column of cells');
 // A cell of the shaft standing in void slots on both sides draws no torn edges there.
 const looks=cellLooks(g,g),mid=looks.find(L=>L.r===Math.floor(g.rows/2))!;assert.ok(mid,'a shaft cell mid-height');assert.equal(mid.broken,0,'its sides face the outside');
 // Break the one under it: now that one's neighbour is a torn edge.
 hitCells(b,[[mid.r-1,mid.c,1e9]]);const after=cellLooks(g,g).find(L=>L.r===mid.r&&L.c===mid.c)!;assert.ok(after.broken&CELL_SIDE.bottom,'a destroyed real cell is a torn edge');
});

test('landmark scoring: taking every real cell pays the old single payout and the landmark\'s full quota share; void slots never count',()=>{
 const b=stepped(),g=b.grid!;let pts=0;for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)if(cellIntact(b,r,c))pts+=hitCells(b,[[r,c,1e9]]).points;
 assert.equal(pts,b.value*10);assert.equal(g.paid,g.cells);assert.ok(Math.abs(destruction([b])-1)<1e-9);assert.ok(down(b));
});

// Every campaign city's levels, loaded as chunked copies of themselves (kaijuTest.chunkAll: test only; no level's data changes).
const CITY_IDS=['sfo','nyc','mex','par','syd','hkg','tyo'];
test('chunked copies of every level (card 8): every landmark is gridded and stands untouched, exactly its authored silhouette; the bridge towers keep the old model (the Eiffel finale tower is gridded since 9d)',async()=>{
 const {bootCampaign}=await import('./helpers/game-harness.ts');const h=await bootCampaign(.75,{city:'nyc',kaiju:'Kaiban'});const T=h.test();T.chunkAll(true);let seen=0;const old=new Set<string>();
 try{for(const id of CITY_IDS)for(let bi=0;bi<10;bi++){if(!T.gotoCity(id,bi))continue;const L0=T.landmarks();for(const o of T.oldParts())old.add(o.landmark?o.label:o.deco);
   if(!L0.length)continue;T.shield(999);h.step(60);const L=T.landmarks();
   for(const a of L0){seen++;const b=L.find((x:{i:number})=>x.i===a.i);assert.ok(b,`${id} ${bi} ${a.label}`);
    assert.deepEqual(a.parts,a.authored,`${id} ${bi} ${a.label}: untouched, its hitbox is the authored parts`);
    assert.equal(b.left,a.cells,`${id} ${bi} ${a.label}: nothing falls off an untouched landmark`);assert.equal(b.air,0);if(!a.tilt)assert.equal(b.lean,0,`${id} ${bi} ${a.label}: drawn upright`);
    assert.ok(a.cells>0&&a.cells<=a.rows*a.cols);}}}
 finally{T.chunkAll(false);h.cleanup();}
 assert.ok(seen>=40,`landmarks checked: ${seen}`);
 assert.ok(!old.has('TOUR EIFFEL'),'9d: the Eiffel finale tower is gridded (pinned, its breaks trim the grid)');
 assert.ok(old.has('btower')&&old.has('updeck'),'bridge towers and the upper deck stay on the old model');
});

test('a chunked copy of NYC: a level beam through the Chrysler\'s middle blows its stepped top off; the stump keeps the lower tiers\' outline',async()=>{
 const {bootCampaign}=await import('./helpers/game-harness.ts');const h=await bootCampaign(.75,{city:'nyc',kaiju:'Kaiban'});const T=h.test();T.chunkAll(true);
 try{T.gotoCity('nyc',4);const L=T.landmarks().find((x:{label:string})=>x.label==='CHRYSLER');assert.ok(L);T.teleport(L.x-600);T.shield(999);h.step(20);
  const y=L.base-.55*L.h,cutH=.55*L.h,line={ox:L.x-40,oy:y,dx:1,dy:0,d0:0,r:6,depth:99,shove:260};
  T.hitCells(L.i,1e6,'beam',L.x+L.w/2,y,1,false,{radius:6,line});
  for(let k=0;k<30&&!h.state().chunk.chunks.length;k++)h.step(1);// the support solve runs once the blow's hitstop is over
  const mid=T.landmarks().find((x:{i:number})=>x.i===L.i),ch=L.h/L.rows,cutRow=Math.floor(cutH/ch);
  assert.ok(h.state().chunk.chunks.some((c:{parent:number,cells:number})=>c.parent===L.i&&c.cells>5),'the top comes off as a chunk');
  // The stump: every authored part clipped at the cut row's floor, to the pixel.
  const stump=clipParts(L.authored,cutRow*ch);assert.deepEqual(sameShape(mid.parts,stump,0,cutRow*ch,L.w),[],'the lower tiers keep their outline');
  assert.ok(mid.parts.every((p:Part)=>p.top<=(cutRow+1)*ch+1e-6),'nothing stands above the cut');
  for(let k=0;k<400&&h.state().chunk.chunks.length;k++)h.step(3);
  const tips=h.state().chunk.tips.filter((t:{i:number})=>t.i===L.i);assert.ok(tips.length&&tips[0].dir===1,'it slides off along the beam and tips east');
  // The hinge row takes crush damage as the top turns over it (card 4); everything under it stands as it was.
  const end=T.landmarks().find((x:{i:number})=>x.i===L.i),hinge=tips[0].row;assert.ok(hinge>=0&&hinge<cutRow);
  assert.deepEqual(sameShape(end.parts,stump,0,hinge*ch,L.w),[],'the stump under the hinge row stands unchanged');assert.ok(end.left>0&&!end.down,'a standing landmark, worth finishing off');}
 finally{T.chunkAll(false);h.cleanup();}
});

// ---- Card 9b: a setback cut along a landmark's authored geometry (the Empire State finale) ----
test('trimLand (card 9b): a setback cut by authored geometry leaves the ledge at its authored height, not on a row line',()=>{
 // The middle tier's west shoulder, between the podium's top and its own, comes off (x 40..95, 300..520): neither edge is on a cell line.
 const b=stepped(),g=b.grid!,x0=40,x1=95,lo=300,hi=520;assert.ok(lo%g.ch>1e-6&&hi%g.ch>1e-6&&x1%g.cw>1e-6,'the cut is off the grid lines');
 const dead=trimLand(b,x0,x1,lo,hi);for(const [r,c] of dead)damageCell(b,r,c,1e9);
 // Only cells wholly inside go; the rest of the shoulder is trimmed off the cells it runs through, which keep standing.
 for(const [r,c] of dead){const y0=r*g.ch,y1=y0+g.ch,a=c*g.cw,z=a+g.cw;assert.ok(y0>=lo-1e-6&&y1<=hi+16+1e-6||a>=x0&&z<=x1,`cell ${r},${c} is inside the cut`);}
 assert.ok(g.land!.cut!.size>0,'some cells were trimmed, not broken');
 const want=g.land!.parts.flatMap(p=>subtractPart(p,x0,x1,lo,hi));
 assert.deepEqual(sameShape(partsFromCells(b),want,0,700),[],'the hitbox is the authored silhouette less the cut, to the pixel');
 const ledge=partsFromCells(b).filter(p=>!p.spire&&p.x<x1&&p.x+p.w>x0).map(p=>p.top);assert.equal(Math.max(...ledge),lo,'the ledge is the podium\'s authored top');
 // subtractPart: a part the cut misses is unchanged; one it runs through leaves what is west, east, under and over it.
 assert.deepEqual(subtractPart({x:0,w:10,top:10},20,30,0,5),[{x:0,w:10,top:10}]);
 assert.deepEqual(subtractPart({x:0,w:30,top:30},10,20,10,20),[{x:0,w:10,top:30},{x:20,w:10,top:30},{x:10,w:10,top:10},{x:10,w:10,top:30,base:20}]);
});

