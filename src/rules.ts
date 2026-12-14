import {groundUnder} from './terrain.ts';
import {CONFIG,FEEL,FLOORS,CHUNK} from './config.ts';
import {topAt,type Part} from './hitbox.ts';
import type {BuildingSpec} from './levels.ts';
// Hole positions are relative to the building: x from its left edge, y as height above the street.
export type Hole={x:number,y:number,r:number,seed:number};
// topple: 0 standing/squash, 1 falling (rigid rotation about the base corner on the tiltDir side), 2 lying as rubble.
export type Building=BuildingSpec & {res?:number,damped?:boolean,hpNow:number,collapse:number,rewarded:boolean,jolt:number,joltDir:number,holes:Hole[],topple:0|1|2,tilt:number,tiltV:number,tiltDir:number,toppleUlt:boolean,toppleGen:number,lifted:boolean,creak:number,base:number,floors:number[],floorMax:number,sink:number,sway:number,grid?:Grid};
// sink: px the building has sunk into soft ground (base already includes it); sway: seconds left of a quake-proof sway.
// res, damped: a quake-proof tower's resonance meter 0..1 and whether its dampers have failed (Tokyo card 3, src/config.ts RESONANCE).
// floors: integrity left per floor, bottom first (empty for tiny structures and utility yards); floorMax is a fresh floor's integrity.
// base: street height under the building (its foot; the roof is at base - h).
// creak: seconds left of a destroyed tower shuddering before it falls (it stays solid until then).
// opts.chunked (a level's BlockDef `chunked`): every building that can carry a cell grid gets one (see Grid below) and keeps `floors` empty,
// so the old shear and pancake code skips it.
export function createBuildings(specs:BuildingSpec[],opts:{chunked?:boolean}={}):Building[]{return specs.map(b=>{const g=opts.chunked?makeGrid(b):null;
 const o:Building={...b,hpNow:b.hp,collapse:0,rewarded:false,jolt:0,joltDir:1,holes:[],topple:0,tilt:0,tiltV:0,tiltDir:1,toppleUlt:false,toppleGen:0,lifted:false,creak:0,base:groundUnder(b.x,b.w),sink:0,sway:0,...(g?{floors:[] as number[],floorMax:0}:floorStack(b))};
 if(g){o.grid=g;o.parts=partsFromCells(o);}return o;});}
function floorStack(b:BuildingSpec){const n=Math.round(b.h/FLOORS.floorHeight);if(b.kind==='tiny'||b.role||n<FLOORS.minFloors)return {floors:[] as number[],floorMax:0};
 const max=b.hp/n*FLOORS.integrity;return {floors:Array(n).fill(max),floorMax:max};}
// Small enough for the kaiju to pick up whole (newsstands, stronghold barricades); Stage 3 can lift small buildings too.
export function liftable(b:Building,stage=1){if(b.hpNow<=0||b.lifted||b.role==='hydrant')return false;if(b.h<=FEEL.liftHeight)return true;
 // Trees come up by the roots at every stage, however tall: they are uprooted and carried like a lamppost.
 if(b.prop==='palm'||b.prop==='tree')return true;
 return stage>=3&&!b.landmark&&b.h<=FEEL.liftHeightStage3&&b.w<=FEEL.liftWidthStage3;}
export function canTopple(b:Building){return b.kind!=='tiny'&&b.h>=FEEL.toppleMinHeight;}
// Ground span [from,to] a fallen building covers: its pivot edge out to its full height in the fall direction.
// Damage to the index-th building (0 = nearest the pivot) under a faller of this height and chain generation.
export function crushDamage(height:number,index:number,generation:number,multiplier=1){return height*FEEL.toppleDamage*FEEL.toppleFalloff**index*FEEL.toppleChain**generation*multiplier;}
export function toppleSpan(b:Building):[number,number]{const pivot=b.tiltDir>0?b.x+b.w:b.x,end=pivot+b.tiltDir*b.h;return [Math.min(pivot,end),Math.max(pivot,end)];}
export function damageBuilding(b:Building,amount:number,source='player'):{damage:number,points:number,destroyed:boolean}{
 if((source!=='player'&&source!=='impact')||b.hpNow<=0||amount<=0)return {damage:0,points:0,destroyed:false};
 const damage=Math.min(b.hpNow,amount);b.hpNow-=damage;
 const destroyed=b.hpNow===0&&!b.rewarded;
 if(destroyed){b.rewarded=source==='player';b.collapse=CONFIG.collapseDuration;}
 return {damage,points:destroyed&&source==='player'?b.value*10:0,destroyed};
}
export function destruction(buildings:Building[]):number {const total=buildings.reduce((n,b)=>n+b.value,0);return total?buildings.reduce((n,b)=>n+(b.rewarded?b.value:0),0)/total:0;}
export function exitUnlocked(buildings:Building[],threshold=CONFIG.exitThreshold):boolean{return destruction(buildings)>=threshold;}
export function perfectBonus(buildings:Building[]):number{return destruction(buildings)===1?CONFIG.perfectBonus:0;}
export function solid(b:Building):boolean{return b.kind!=='tiny'&&(b.hpNow>0||b.creak>0);}
export function overlaps(a:{x:number,y:number,w:number,h:number},b:{x:number,y:number,w:number,h:number}){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}

export type CrystalObjective={x:number,hp:number,maxHP:number,shattered:boolean};
export function canExitBlock(kind:'district'|'stronghold'|'boss',buildings:Building[],objective:CrystalObjective|null,threshold=CONFIG.exitThreshold){return kind==='district'?exitUnlocked(buildings,threshold):kind==='stronghold'?!!objective?.shattered:false;}
export function damageObjective(objective:CrystalObjective,damage:number,shardCount:number,source='player'){
 if(objective.shattered||damage<=0||source!=='player')return 0;
 objective.hp=Math.max(0,objective.hp-damage);if(objective.hp>0)return 0;
 objective.shattered=true;return shardCount;
}

// Buildings can be stood on and climbed; this resolves a size swap sideways so the body never ends inside one.
// Consider all solid edges together so growing in a narrow gap cannot push into a neighbor.
export function separateHorizontal(body:{x:number,y:number,w:number,h:number},obstacles:{x:number,y:number,w:number,h:number}[],worldWidth:number){
 const limit=Math.max(0,worldWidth-body.w),clamp=(x:number)=>Math.max(0,Math.min(limit,x));
 const x=clamp(body.x);if(!obstacles.some(o=>overlaps({...body,x},o)))return x;
 const candidates=[0,limit,...obstacles.flatMap(o=>[o.x-body.w,o.x+o.w])].filter(v=>v>=0&&v<=limit).sort((a,b)=>Math.abs(a-body.x)-Math.abs(b-body.x));
 return candidates.find(v=>!obstacles.some(o=>overlaps({...body,x:v},o)))??x;
}

// Floors: which one a blow `height` px above the foot lands on, how tall each is, and what happens when one gives out.
export function floorHeightOf(b:Building){return b.floors.length?b.h/b.floors.length:b.h;}
export function floorAt(b:Building,height:number){return Math.max(0,Math.min(b.floors.length-1,Math.floor(height/floorHeightOf(b))));}
// Wear the floor at `height` by `amount`. Returns the failure ('pancake' / 'top') if it gave out, after removing it: the building
// is one floor shorter, holes in that floor are gone and the ones above drop with the floors they are in.
export function wearFloor(b:Building,amount:number,height:number):null|'pancake'|'top'{
 if(b.floors.length<=1||b.hpNow<=0||amount<=0)return null;const i=floorAt(b,height);b.floors[i]-=amount;if(b.floors[i]>0)return null;
 const fh=floorHeightOf(b),lo=i*fh,top=i===b.floors.length-1;b.floors.splice(i,1);b.h=Math.round(b.h-fh);
 b.holes=b.holes.filter(o=>o.y<lo||o.y>=lo+fh).map(o=>o.y>=lo+fh?{...o,y:o.y-fh}:o);
 return top?'top':'pancake';}

// ---- Chunked buildings (docs/CHUNKED_BUILDINGS.md) ----
// A chunked building is a grid of cells: rows are floors (bottom row first), columns split each floor side to side. hp holds each
// cell's integrity (intact while > 0), rows x cols of them, index r*cols+c; max is a fresh cell's integrity; cw and ch are a cell's size.
export type Grid={rows:number,cols:number,cw:number,ch:number,hp:Float32Array,max:number};
// Which buildings get a grid: not tiny, no utility role. Landmarks (authored parts or a drawn shape) and street props keep the old
// model until their own card (card 8).
function gridded(b:BuildingSpec){return b.kind!=='tiny'&&!b.role&&!b.landmark&&!b.parts&&!b.shape&&!b.prop;}
function makeGrid(b:BuildingSpec):Grid|null{if(!gridded(b))return null;
 const rows=Math.max(1,Math.round(b.h/FLOORS.floorHeight)),cols=Math.max(1,Math.min(CHUNK.maxCols,Math.round(b.w/CHUNK.colWidth))),max=b.hp/(rows*cols)*CHUNK.integrity;
 return {rows,cols,cw:b.w/cols,ch:b.h/rows,hp:new Float32Array(rows*cols).fill(max),max};}
export function chunked(b:{grid?:Grid}):boolean{return !!b.grid;}
// World point to the [row, col] of the cell it falls in (edges inclusive), or null when it misses the grid.
export function cellAt(b:Building,x:number,y:number):[number,number]|null{const g=b.grid;if(!g)return null;
 const lx=x-b.x,hy=b.base-y,W=g.cols*g.cw,H=g.rows*g.ch;if(lx<0||lx>W||hy<0||hy>H)return null;
 return [Math.min(g.rows-1,Math.floor(hy/g.ch)),Math.min(g.cols-1,Math.floor(lx/g.cw))];}
export function cellIntact(b:Building,r:number,c:number):boolean{const g=b.grid;return !!g&&r>=0&&r<g.rows&&c>=0&&c<g.cols&&g.hp[r*g.cols+c]>0;}
export function cellsLeft(b:Building):number{const g=b.grid;if(!g)return 0;let n=0;for(let i=0;i<g.hp.length;i++)if(g.hp[i]>0)n++;return n;}
// Total integrity left in the cells (what hpNow tracks on a chunked building).
export function cellsHP(b:Building):number{const g=b.grid;if(!g)return 0;let n=0;for(let i=0;i<g.hp.length;i++)n+=Math.max(0,g.hp[i]);return n;}
// Take `amount` off one cell. `damage` is what it actually lost; `destroyed` is true when this blow broke it. hpNow follows the cells.
// The caller refits the hitbox (refitCells in src/game.ts) when a cell is destroyed.
export function damageCell(b:Building,r:number,c:number,amount:number):{destroyed:boolean,damage:number}{
 if(!cellIntact(b,r,c)||amount<=0)return {destroyed:false,damage:0};const g=b.grid!,i=r*g.cols+c,damage=Math.min(g.hp[i],amount);
 g.hp[i]=g.hp[i]-damage<=1e-6?0:g.hp[i]-damage;b.hpNow=cellsHP(b);return {destroyed:g.hp[i]===0,damage};}
// The hitbox from the intact cells: one part per vertical run of intact cells per column, and neighbouring columns with the same run
// merged into one part. An intact grid gives exactly one part covering the footprint (the same box as an unparted building).
export function partsFromCells(b:{w:number,h:number,grid?:Grid}):Part[]{const g=b.grid;if(!g)return [];
 const xAt=(c:number)=>c>=g.cols?b.w:c*b.w/g.cols,yAt=(r:number)=>r>=g.rows?b.h:r*b.h/g.rows,out:Part[]=[];
 let open=new Map<string,{c0:number,r0:number,r1:number}>();
 const close=(o:{c0:number,r0:number,r1:number},c1:number)=>{const base=yAt(o.r0);out.push({x:xAt(o.c0),w:xAt(c1)-xAt(o.c0),top:yAt(o.r1),...(base?{base}:{})});};
 for(let c=0;c<=g.cols;c++){const next=new Map<string,{c0:number,r0:number,r1:number}>();
  if(c<g.cols)for(let r=0;r<g.rows;){if(!(g.hp[r*g.cols+c]>0)){r++;continue;}let e=r;while(e<g.rows&&g.hp[e*g.cols+c]>0)e++;
   const k=`${r},${e}`,o=open.get(k);next.set(k,o??{c0:c,r0:r,r1:e});if(o)open.delete(k);r=e;}
  for(const o of open.values())close(o,c);open=next;}
 return out.sort((p,q)=>p.x-q.x||(p.base??0)-(q.base??0));}

// ---- Predicates: ask these instead of reading hpNow / topple / lifted / rewarded directly ----
// Still there: not destroyed, not falling or fallen, not picked up. A chunked building also needs intact cells (anchored cells once
// gravity lands in card 3). Until card 2 routes damage to cells, chunked buildings still lose the old HP pool, so the old test applies too.
export function standing(b:Building):boolean{return b.hpNow>0&&!b.topple&&!b.lifted&&(!b.grid||cellsLeft(b)>0);}
// Past the destroyed latch: paid out and counted for the quota. Card 2 sets `rewarded` for chunked buildings from CHUNK.downFrac.
export function down(b:Building):boolean{return b.rewarded||b.hpNow<=0;}
// Roof height above the building's foot over street column x (its tallest solid part there), or 0 if the column misses it.
export function heightAt(b:Building,x:number):number{const t=topAt(b,x,true);return t===null?0:b.base-t;}
