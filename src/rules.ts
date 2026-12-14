import {groundUnder} from './terrain.ts';
import {CONFIG,FEEL,FLOORS,CHUNK} from './config.ts';
import {topAt,resetParts,type Part} from './hitbox.ts';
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
 // Chunked: callers that don't go through hit() (the rival, shells, collisions, lifting) have no impact point. A blow that would empty
 // the old pool takes every cell; anything less lands low on the facade, at the middle, where a street fighter hits.
 if(b.grid){const r=damageChunk(b,amount>=b.hpNow?'whole':'melee',amount,{x:b.x+b.w/2,y:b.base-b.h*.25},1,{},source);return {damage:r.damage,points:r.points,destroyed:r.destroyed};}
 const damage=Math.min(b.hpNow,amount);b.hpNow-=damage;
 const destroyed=b.hpNow===0&&!b.rewarded;
 if(destroyed){b.rewarded=source==='player';b.collapse=CONFIG.collapseDuration;}
 return {damage,points:destroyed&&source==='player'?b.value*10:0,destroyed};
}
// Chunked buildings count the cells the player has destroyed (value x paid / cells); old-model ones count whole once rewarded.
export function destruction(buildings:Building[]):number {const total=buildings.reduce((n,b)=>n+b.value,0);return total?buildings.reduce((n,b)=>n+(b.grid?b.value*b.grid.paid/b.grid.hp.length:b.rewarded?b.value:0),0)/total:0;}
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
// paid: cells the player has destroyed (points and quota); down: the once-per-building destroyed latch (CHUNK.downFrac) has fired.
export type Grid={rows:number,cols:number,cw:number,ch:number,hp:Float32Array,max:number,paid:number,down:boolean};
// Which buildings get a grid: not tiny, no utility role. Landmarks (authored parts or a drawn shape) and street props keep the old
// model until their own card (card 8).
function gridded(b:BuildingSpec){return b.kind!=='tiny'&&!b.role&&!b.landmark&&!b.parts&&!b.shape&&!b.prop;}
function makeGrid(b:BuildingSpec):Grid|null{if(!gridded(b))return null;
 const rows=Math.max(1,Math.round(b.h/FLOORS.floorHeight)),cols=Math.max(1,Math.min(CHUNK.maxCols,Math.round(b.w/CHUNK.colWidth))),max=b.hp/(rows*cols)*CHUNK.integrity;
 return {rows,cols,cw:b.w/cols,ch:b.h/rows,hp:new Float32Array(rows*cols).fill(max),max,paid:0,down:false};}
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
// Past the destroyed latch: paid out and counted for the quota. A chunked building latches when under CHUNK.downFrac of its cells stand.
export function down(b:Building):boolean{return b.grid?b.grid.down||b.hpNow<=0:b.rewarded||b.hpNow<=0;}
// Roof height above the building's foot over street column x (its tallest solid part there), or 0 if the column misses it.
export function heightAt(b:Building,x:number):number{const t=topAt(b,x,true);return t===null?0:b.base-t;}

// ---- Damage to cells (card 2) ----
// How an attack spreads over a chunked building's cells (docs/CHUNKED_BUILDINGS.md, "Damage: where the hit lands").
// 'whole' is the kill-shot path (hit(b, b.hpNow) and friends): every intact cell takes all it has left.
export type DamageShape='melee'|'heavy'|'slam'|'thrown'|'shot'|'beam'|'surface'|'fire'|'blast'|'ult'|'whole';
// radius: blast falloff radius, or the beam head's radius (px); box: an Ultimate wave's world box; mass: a thrown object's mass
// (vehicles.ts mass(), 1 = a car); seed: picks the burning cell for 'fire' (deterministic, no Math.random).
export type SpreadOpts={radius?:number,box?:{x:number,y:number,w:number,h:number},mass?:number,seed?:number};
type Cell=[number,number,number];
// A cell's world rect: x from the building's left, y top-down like the screen.
function cellRect(b:Building,r:number,c:number){const g=b.grid!;return {x:b.x+c*g.cw,y:b.base-(r+1)*g.ch,w:g.cw,h:g.ch};}
function distToRect(px:number,py:number,q:{x:number,y:number,w:number,h:number}){const dx=px-Math.max(q.x,Math.min(px,q.x+q.w)),dy=py-Math.max(q.y,Math.min(py,q.y+q.h));return Math.hypot(dx,dy);}
// The intact cell the point is in, or else the intact cell nearest it (ties: lower row, then lower column). Null when none are left.
export function nearestCell(b:Building,x:number,y:number):[number,number]|null{const g=b.grid;if(!g)return null;const hit=cellAt(b,x,y);if(hit&&cellIntact(b,hit[0],hit[1]))return hit;
 let best:[number,number]|null=null,bd=Infinity;for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)if(cellIntact(b,r,c)){const d=distToRect(x,y,cellRect(b,r,c));if(d<bd-1e-9){bd=d;best=[r,c];}}return best;}
// Exposed: an intact cell with open air (a gone cell or the outside) on its top or on the side facing the attacker (-dir).
function exposed(b:Building,r:number,c:number,dir:number){return !cellIntact(b,r+1,c)||!cellIntact(b,r,c-(Math.sign(dir)||1));}
// Spread `damage` from a blow at world point `at`, travelling along `dir` (+1 east), over the intact cells. Returns [row, col, amount]
// per cell, each cell at most once. Pure: reads the grid, changes nothing.
export function spreadDamage(b:Building,shape:DamageShape,damage:number,at:{x:number,y:number},dir:number,opts:SpreadOpts={}):Cell[]{
 const g=b.grid;if(!g||damage<=0)return [];const out=new Map<number,number>(),d=Math.sign(dir)||1;
 const add=(r:number,c:number,n:number)=>{if(n>0&&cellIntact(b,r,c)){const i=r*g.cols+c;out.set(i,Math.max(out.get(i)??0,n));}};
 const all=(f:(r:number,c:number)=>number)=>{for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)if(cellIntact(b,r,c))add(r,c,f(r,c));};
 const t=nearestCell(b,at.x,at.y);if(!t)return [];const [r0,c0]=t;
 const cross=(k:number)=>{add(r0,c0,damage);for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]])add(r0+dr,c0+dc,damage*k);};
 switch(shape){
  case 'melee':cross(CHUNK.splash);break;
  // The splash runs two cells deep along the blow, so heavy hits punch in.
  case 'heavy':cross(CHUNK.splash);add(r0,c0+2*d,damage*CHUNK.splash);break;
  case 'thrown':cross(CHUNK.splash*Math.max(0,Math.min(CHUNK.thrownMassMax,opts.mass??1)));break;
  case 'shot':add(r0,c0,damage);break;
  // The bottom slamRows rows, falling off by slamFalloff per column away from the blow and per row up.
  case 'slam':{const c=Math.max(0,Math.min(g.cols-1,Math.floor((at.x-b.x)/g.cw)));all((r,k)=>r<CHUNK.slamRows?damage*CHUNK.slamFalloff**(Math.abs(k-c)+r):0);break;}
  // Every cell the beam's head touches (card 5 steps the line through the building).
  case 'beam':{const R=opts.radius??0;add(r0,c0,damage);if(R>0)all((r,c)=>distToRect(at.x,at.y,cellRect(b,r,c))<=R?damage:0);break;}
  // Flame and acid eat the face: the exposed cell nearest the blow, and the exposed cells touching it at splash.
  case 'surface':{let best:[number,number]|null=null,bd=Infinity;all((r,c)=>{if(exposed(b,r,c,d)){const dd=distToRect(at.x,at.y,cellRect(b,r,c));if(dd<bd-1e-9){bd=dd;best=[r,c];}}return 0;});
   const [r1,c1]=best??t;add(r1,c1,damage);for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]])if(exposed(b,r1+dr,c1+dc,d))add(r1+dr,c1+dc,damage*CHUNK.splash);break;}
  // Burning eats in from the roof: one intact cell in the top half per tick, picked by the seed.
  case 'fire':{const top:number[]=[],any:number[]=[];for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)if(cellIntact(b,r,c)){any.push(r*g.cols+c);if(r>=Math.floor(g.rows/2))top.push(r*g.cols+c);}
   const pool=top.length?top:any,i=pool[Math.abs(Math.imul((opts.seed??0)|0,2654435761)>>>0)%pool.length];add(Math.floor(i/g.cols),i%g.cols,damage);break;}
  case 'blast':{const R=opts.radius??Math.max(g.cw,g.ch)*CHUNK.blastCells;all((r,c)=>damage*Math.max(0,1-distToRect(at.x,at.y,cellRect(b,r,c))/R));break;}
  case 'ult':{const q=opts.box;if(!q){add(r0,c0,damage);break;}all((r,c)=>{const p=cellRect(b,r,c);return p.x<q.x+q.w&&p.x+p.w>q.x&&p.y<q.y+q.h&&p.y+p.h>q.y?damage:0;});if(!out.size)add(r0,c0,damage);break;}
  case 'whole':all((r,c)=>g.hp[r*g.cols+c]);break;}
 return [...out].sort((p,q)=>p[0]-q[0]).map(([i,n])=>[Math.floor(i/g.cols),i%g.cols,n] as Cell);}
// Apply a spread to the cells. Destroyed cells pay value x 10 / cells each to the player (rounded on the running total, so a building
// taken apart cell by cell pays exactly value x 10), take their hole decals with them and refit the hitbox. `destroyed` is true on the
// one blow that drops the building under CHUNK.downFrac of its cells: the latch, which only fires once (grid.down), and sets `rewarded`
// when the player did it.
export function hitCells(b:Building,cells:Cell[],source='player'):{damage:number,points:number,destroyed:boolean,broken:[number,number][]}{
 const g=b.grid;if(!g||(source!=='player'&&source!=='impact'))return {damage:0,points:0,destroyed:false,broken:[]};
 let damage=0;const broken:[number,number][]=[];for(const [r,c,n] of cells){const x=damageCell(b,r,c,n);damage+=x.damage;if(x.destroyed)broken.push([r,c]);}
 let points=0;if(broken.length){const n=g.hp.length,pay=(k:number)=>Math.round(b.value*10*k/n);
  if(source==='player'){points=pay(g.paid+broken.length)-pay(g.paid);g.paid+=broken.length;}
  b.holes=b.holes.filter(o=>!broken.some(([r,c])=>o.x>=c*g.cw&&o.x<(c+1)*g.cw&&o.y>=r*g.ch&&o.y<(r+1)*g.ch));
  b.parts=partsFromCells(b);resetParts(b);}
 const destroyed=!g.down&&cellsLeft(b)<CHUNK.downFrac*g.hp.length;if(destroyed){g.down=true;if(source==='player')b.rewarded=true;}
 return {damage,points,destroyed,broken};}
export function damageChunk(b:Building,shape:DamageShape,damage:number,at:{x:number,y:number},dir:number,opts:SpreadOpts={},source='player'){
 return hitCells(b,spreadDamage(b,shape,damage,at,dir,opts),source);}
