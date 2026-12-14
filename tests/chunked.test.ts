import {test} from 'node:test';import assert from 'node:assert/strict';
import {bootGame} from './helpers/game-harness.ts';
import {createBuildings,chunked,cellAt,cellIntact,damageCell,cellsLeft,cellsHP,partsFromCells,standing,down,heightAt,damageBuilding} from '../src/rules.ts';
import {CHUNK,FLOORS} from '../src/config.ts';
import {LEVELS,DRILL_BLOCK,WATER_DRILL,CHUNK_DRILL} from '../src/levels.ts';
import {hitParts,resetParts} from '../src/hitbox.ts';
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
 assert.equal(one(spec(80,300,{landmark:true,shape:'needle'})).grid,undefined,'landmarks wait for card 8');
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
 // Card 1: chunked buildings still lose the old pool, so running it out still brings them down.
 damageBuilding(c,1e6);assert.equal(standing(c),false);assert.equal(down(c),true);
 const d=one(spec(100,300));for(let r=0;r<d.grid!.rows;r++)for(let k=0;k<d.grid!.cols;k++)damageCell(d,r,k,1e6);assert.equal(standing(d),false,'no cells, not standing');
});

test('opt-in: only CHUNK_DRILL is chunked, across every level, DRILL_BLOCK and WATER_DRILL',()=>{
 for(const city of LEVELS)for(const l of city)assert.equal(l.chunked,undefined,l.name);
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

// Same seed, same inputs: the old HP pool still decides everything in card 1, so Demolition plays like Combat Drills. The one known
// difference is floor wear: chunked buildings carry no floor stack, so Combat Drills' pancake (and its bonus) doesn't happen on them.
test('Demolition Drills plays like Combat Drills (damage still uses the old pool)',async()=>{
 const run=async(map:'combat'|'chunk')=>{const h=await drill(map);const log:number[][]=[],acts=new Set<string>();
  try{const heavy=()=>{h.down('KeyK');h.step(20);h.up('KeyK');};h.down('KeyD');h.step(150);h.up('KeyD');
   for(let n=0;n<30&&h.state().buildings[0].hp>0;n++){h.step(40);heavy();log.push([Math.round(h.state().buildings[0].hp*1e3)/1e3,h.state().x]);const a=h.state().action;if(a)acts.add(a);}
   h.step(80);const s=h.state();return {log,acts,hp0:s.buildings[0].hp,topple0:s.buildings[0].topple,destruction:s.destruction,score:s.score,mult:s.rampage.mult};}
  finally{h.release();h.cleanup();}};
 const a=await run('combat'),b=await run('chunk');
 assert.deepEqual(b.log,a.log,'the same hits do the same damage');assert.equal(b.hp0,0);assert.equal(b.topple0,a.topple0);
 assert.equal(b.destruction,a.destruction);
 assert.ok(a.acts.has('FLOOR COLLAPSED')&&!b.acts.has('FLOOR COLLAPSED'),'only the old model pancakes');
 assert.ok(b.score<a.score&&a.score-b.score<=FLOORS.pancakePoints*Math.max(a.mult,b.mult)+1,'the score differs by the pancake bonus and nothing else');
});
