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
// opts.skip: a spec that keeps the old model even on a chunked level (the Tour Eiffel finale tower, whose breaks rewrite its parts).
export function createBuildings(specs:BuildingSpec[],opts:{chunked?:boolean,skip?:(b:BuildingSpec)=>boolean}={}):Building[]{return specs.map(b=>{const g=opts.chunked&&!opts.skip?.(b)?makeGrid(b):null;
 const o:Building={...b,hpNow:b.hp,collapse:0,rewarded:false,jolt:0,joltDir:1,holes:[],topple:0,tilt:0,tiltV:0,tiltDir:1,toppleUlt:false,toppleGen:0,lifted:false,creak:0,base:groundUnder(b.x,b.w),sink:0,sway:0,...(g?{floors:[] as number[],floorMax:0}:floorStack(b))};
 if(g){o.grid=g;o.parts=partsFromCells(o);if(g.land)g.land.lean0=balance(o,0,()=>true).lean;}return o;});}
function floorStack(b:BuildingSpec){const n=Math.round(b.h/FLOORS.floorHeight);if(b.kind==='tiny'||b.role||n<FLOORS.minFloors)return {floors:[] as number[],floorMax:0};
 const max=b.hp/n*FLOORS.integrity;return {floors:Array(n).fill(max),floorMax:max};}
// Small enough for the kaiju to pick up whole (newsstands, stronghold barricades); Stage 3 can lift small buildings too.
export function liftable(b:Building,stage=1){if(b.grid)return liftableCells(b,stage);if(b.hpNow<=0||b.lifted||b.role==='hydrant')return false;if(b.h<=FEEL.liftHeight)return true;
 // Trees come up by the roots at every stage, however tall: they are uprooted and carried like a lamppost.
 if(b.prop==='palm'||b.prop==='tree')return true;
 return stage>=3&&!b.landmark&&b.h<=FEEL.liftHeightStage3&&b.w<=FEEL.liftWidthStage3;}
// Chunked (card 7): what's left of the building is judged, not its original box. Its intact cells' bounding box (from the street up to
// its highest intact cell, across the columns that hold any) must be under the same limits: liftHeight at any stage, the Stage 3 limits
// at Stage 3. A notched building can be lifted while what's left is under them; one that has lost floors can come up earlier.
function liftableCells(b:Building,stage:number){if(!standing(b))return false;const q=intactBox(b)!;
 return q.h<=FEEL.liftHeight||stage>=3&&q.h<=FEEL.liftHeightStage3&&q.w<=FEEL.liftWidthStage3;}
// The intact cells' box on a chunked building: columns c0..c1 and rows 0..r1 (the street up to the highest intact cell), in px (x from the
// building's left), plus the cells it holds. Null when nothing is left.
export function intactBox(b:{w:number,h:number,grid?:Grid}):{c0:number,c1:number,r1:number,x:number,w:number,h:number,cells:number}|null{const g=b.grid;if(!g)return null;
 let c0=Infinity,c1=-1,r1=-1,cells=0;for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)if(g.hp[r*g.cols+c]>0){cells++;c0=Math.min(c0,c);c1=Math.max(c1,c);r1=Math.max(r1,r);}
 return cells?{c0,c1,r1,x:c0*g.cw,w:(c1-c0+1)*g.cw,h:(r1+1)*g.ch,cells}:null;}
// Old model only: a chunked building never topples on HP; it tips when it loses support on one side (balance, card 4).
export function canTopple(b:Building){return !b.grid&&b.kind!=='tiny'&&b.h>=FEEL.toppleMinHeight;}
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
export function destruction(buildings:Building[]):number {const total=buildings.reduce((n,b)=>n+b.value,0);return total?buildings.reduce((n,b)=>n+(b.grid?b.value*b.grid.paid/b.grid.cells:b.rewarded?b.value:0),0)/total:0;}
export function exitUnlocked(buildings:Building[],threshold=CONFIG.exitThreshold):boolean{return destruction(buildings)>=threshold;}
export function perfectBonus(buildings:Building[]):number{return destruction(buildings)===1?CONFIG.perfectBonus:0;}
// A chunked building's creak (stress) never keeps an empty grid solid: its hitbox is its cells.
export function solid(b:Building):boolean{return b.kind!=='tiny'&&(b.hpNow>0||(!b.grid&&b.creak>0));}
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
// air: the building's cells currently falling in a free chunk (card 3): not on the grid, not lost yet, so they still count as standing for
// the latch until they land. dirty: a cell broke since the last support solve. by: who last broke cells ('player' pays, 'impact' doesn't),
// credited with stress and crush losses. dir: the direction of the last blow (+1 east), which a freed cluster is shoved along.
// gen (card 4): the topple generation the building tips at: 0, or one more than the tipping chunk whose landing last broke its cells, so
// chains die out like landTopple's. lean (card 4): degrees the building leans toward its centre of mass over an off-centre support (+ east),
// for drawing only (card 6). push (card 4): a one-off shove on the centre of mass in cells (+ east) from a tipping chunk landing on it,
// weighed at the next balance and then cleared.
// pit (card 7): 1 for a column whose ground has gone (a gallery, sinkhole or yard pit opened under it): its bottom cell has nothing under
// it, so it holds only through its neighbours (solveSupport) and doesn't bear (balance). pitY: the deepest pit floor reported under it
// (world y), 0 when there is none. Once every column still holding cells is over a pit, the game drops the building's foot to the pit
// floor as the terrain has it (lowerFoot in src/game.ts) and clears both.
// src (card 6): the cell each grid slot's contents came from, as an index into the building's original grid (r*cols+c), so a section that
// dropped and merged back draws its own floors (its roof stays its roof), and drawing can tell a crush line from a break. Drawing only.
// cells (card 8): how many cells the building really has (every slot, unless it's a landmark: then only the ones inside its silhouette);
// what points, the quota and the down latch count against. land (card 8): a landmark's authored silhouette (see Land).
// pinned: held up by script, not by its cells (the Tour Eiffel finale, card 9d): every intact cell is anchored and it never tips; cuts still take cells away.
export type Grid={pinned?:boolean,rows:number,cols:number,cw:number,ch:number,hp:Float32Array,max:number,cells:number,land?:Land,paid:number,down:boolean,air:number,dirty:boolean,by:string,dir:number,gen:number,lean:number,push:number,cut:[number,number]|null,src:Int16Array,pit:Uint8Array,pitY:number};
// Which buildings get a grid: not tiny, no utility role, not a street prop. Landmarks do (card 8), with their authored silhouette; other
// buildings with authored parts (bridge towers, the upper deck, pylons) keep the old model.
function gridded(b:BuildingSpec){return b.kind!=='tiny'&&!b.role&&!b.prop&&(!!b.landmark||!b.parts&&!b.shape);}
function makeGrid(b:BuildingSpec):Grid|null{if(!gridded(b))return null;const land=b.landmark&&b.parts?.length?b.parts:null;
 const rows=Math.max(1,Math.round(b.h/FLOORS.floorHeight)),cols=Math.max(1,Math.min(land?CHUNK.landmarkMaxCols:CHUNK.maxCols,Math.round(b.w/CHUNK.colWidth))),cw=b.w/cols,ch=b.h/rows;
 const L=land?makeLand(land,rows,cols,cw,ch,b.h):null,cells=L?L.cells:rows*cols,max=b.hp/cells*CHUNK.integrity,hp=new Float32Array(rows*cols).fill(max);
 if(L)for(let i=0;i<hp.length;i++)if(L.land.void[i])hp[i]=0;
 return {rows,cols,cw,ch,hp,max,cells,...(L?{land:L.land}:{}),paid:0,down:false,air:0,dirty:false,by:'player',dir:1,gen:0,lean:0,push:0,cut:null,src:Int16Array.from({length:rows*cols},(_,i)=>i),pit:new Uint8Array(cols),pitY:0};}
// ---- Landmarks (card 8) ----
// A landmark's grid covers its footprint, street to b.h, in ordinary cells; a cell exists only where the authored solid parts cover at least
// CHUNK.landmarkCover of it. The others (void) start destroyed: never drawn, never counted, and gravity treats them as air.
// parts: the authored silhouette, as built (an intact landmark's hitbox is exactly this, and its tiers are drawn from it). void: 1 per slot
// outside the silhouette. owner: for every slot, the real cell that owns it (itself for a real cell; a void slot belongs to the nearest
// real cell in its row, else the nearest below it in its column, else the nearest anywhere; -1 if the landmark has no cells). Everything of
// the silhouette in a void slot, and above the grid over a column (crowns and spires over b.h belong to the owner of that column's top slot),
// goes where its owner goes: pieces[s] are the authored parts cut to what real cell s owns (building-local, spires kept as spires), so the
// hitbox keeps its exact edges and spires stay hit-only; drawing clips the facade to the owned slots the same way.
// owns[s]: the void slots real cell s owns.
// lean0: the lean balance() finds on the untouched landmark (an authored asymmetry, a stepped tower): the drawn lean is measured from it.
// cut (card 9b): rectangles [x0, x1, lo, hi] (px from the left edge and up from the foot, where the cell started) taken out of a source cell's
// silhouette by a setback cut along authored geometry (trimLand); its hitbox pieces are already trimmed, its drawing clip subtracts them.
// rebase: a scripted cut (cutSetback) leaves the landmark in a new resting shape: the next settle takes its lean as the untouched one (lean0).
export type Land={parts:readonly Part[],void:Uint8Array,owner:Int32Array,owns:number[][],pieces:Part[][],lean0:number,cut?:Map<number,number[][]>,rebase?:boolean};
const coverOf=(parts:readonly Part[],x0:number,x1:number,y0:number,y1:number)=>{const N=8;let n=0;
 for(let a=0;a<N;a++)for(let k=0;k<N;k++){const x=x0+(a+.5)*(x1-x0)/N,y=y0+(k+.5)*(y1-y0)/N;if(parts.some(p=>!p.spire&&x>=p.x&&x<p.x+p.w&&y>=(p.base??0)&&y<p.top))n++;}return n/(N*N);};
function makeLand(parts:readonly Part[],rows:number,cols:number,cw:number,ch:number,H:number):{land:Land,cells:number}{const n=rows*cols,vd=new Uint8Array(n),cov=new Float32Array(n);let best=0,bi=0;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const f=coverOf(parts,c*cw,(c+1)*cw,r*ch,(r+1)*ch),i=r*cols+c;cov[i]=f;if(f>best){best=f;bi=i;}if(f<CHUNK.landmarkCover-1e-9)vd[i]=1;}
 if(best>0&&vd.every(v=>v))vd[bi]=0;// a silhouette too thin for any cell still gets its best-covered one
 // A slim shaft under half a cell wide would leave what it holds up (Sydney Tower's turret, El Ángel's Victory) floating, to drop at once.
 // Every piece of the silhouette is joined to the street: down the column under it whose slots the parts cover most, those slots are cells.
 for(let guard=0;guard<n;guard++){const free=solveSupport({grid:{rows,cols,hp:Float32Array.from(vd,v=>v?0:1)} as Grid},()=>true).clusters[0];if(!free)break;
  let pick:number[]|null=null,score=-1;
  for(const i of free){const r=Math.floor(i/cols),c=i%cols,path:number[]=[];let q=r-1;while(q>=0&&vd[q*cols+c]){path.push(q*cols+c);q--;}
   if(!path.length)continue;const sc=Math.min(...path.map(j=>cov[j]))+1e-3*path.reduce((a,j)=>a+cov[j],0)-1e-6*path.length;if(sc>score){score=sc;pick=path;}}
  if(!pick)break;for(const j of pick)vd[j]=0;}
 let cells=0;for(let i=0;i<n;i++)if(!vd[i])cells++;
 const owner=new Int32Array(n).fill(-1),real=(r:number,c:number)=>r>=0&&r<rows&&c>=0&&c<cols&&!vd[r*cols+c];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;if(!vd[i]){owner[i]=i;continue;}
  let o=-1;for(let d=1;d<cols&&o<0;d++){if(real(r,c-d))o=r*cols+c-d;else if(real(r,c+d))o=r*cols+c+d;}
  for(let q=r-1;q>=0&&o<0;q--)if(real(q,c))o=q*cols+c;
  if(o<0){let bd=Infinity;for(let q=0;q<rows;q++)for(let k=0;k<cols;k++)if(real(q,k)){const d=Math.abs(q-r)+Math.abs(k-c);if(d<bd){bd=d;o=q*cols+k;}}}
  owner[i]=o;}
 // Cut the silhouette along the grid lines (everything over the top row counts as the top row) and hand each slot's share to its owner.
 // Authored parts overlap (tiers that all stand on the street), so a slot's share is the union of the solid parts in it, as disjoint
 // rectangles: a piece's top is then a real roof, never the top of a tier buried inside a taller one. Spires are cut on their own.
 const pieces:Part[][]=Array.from({length:n},()=>[]),solids=parts.filter(p=>!p.spire),spires=parts.filter(p=>p.spire);
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const o=owner[r*cols+c];if(o<0)continue;
  const X0=c*cw,X1=c===cols-1?Infinity:(c+1)*cw,Y0=r*ch,Y1=r===rows-1?Infinity:(r+1)*ch;
  const clip=(p:Part)=>{const x0=Math.max(p.x,X0),x1=Math.min(p.x+p.w,X1),y0=Math.max(p.base??0,Y0),y1=Math.min(p.top,Y1);return x1-x0>1e-9&&y1-y0>1e-9?{x0,x1,y0,y1}:null;};
  const cs=solids.map(clip).filter(q=>!!q),xs=[...new Set(cs.flatMap(q=>[q.x0,q.x1]))].sort((a,b)=>a-b);
  for(let k=0;k+1<xs.length;k++){const a=xs[k],z=xs[k+1],m=(a+z)/2,ys=cs.filter(q=>q.x0<=m&&q.x1>=m).map(q=>[q.y0,q.y1]).sort((p,q)=>p[0]-q[0]);
   let cur:number[]|null=null;const put=(y:number[])=>pieces[o].push({x:a,w:z-a,top:y[1],...(y[0]>0?{base:y[0]}:{})});
   for(const y of ys){if(cur&&y[0]<=cur[1]+1e-9)cur[1]=Math.max(cur[1],y[1]);else{if(cur)put(cur);cur=[...y];}}if(cur)put(cur);}
  for(const q of spires.map(clip))if(q)pieces[o].push({x:q.x0,w:q.x1-q.x0,top:q.y1,...(q.y0>0?{base:q.y0}:{}),spire:true});}
 for(let i=0;i<n;i++)pieces[i]=mergeParts(pieces[i]);void H;
 const owns:number[][]=Array.from({length:n},()=>[]);for(let i=0;i<n;i++)if(vd[i]&&owner[i]>=0)owns[owner[i]].push(i);
 return {land:{parts,void:vd,owner,owns,pieces,lean0:0},cells};}
// Merge rectangles that share an edge exactly (same x and width stacked, then same base and top side by side), spires and solid apart.
export function mergeParts(list:Part[]):Part[]{const eq=(a:number,b:number)=>Math.abs(a-b)<1e-6;let out=list.map(p=>({...p}));
 for(let pass=0,stable=0;stable<2&&pass<12;pass++){const next:Part[]=[],before=out.length;
  const sorted=[...out].sort(pass%2?(p,q)=>+!!p.spire-+!!q.spire||(p.base??0)-(q.base??0)||p.top-q.top||p.x-q.x:(p,q)=>+!!p.spire-+!!q.spire||p.x-q.x||p.w-q.w||(p.base??0)-(q.base??0));
  for(const p of sorted){const l=next[next.length-1];
   if(l&&!!l.spire===!!p.spire&&(pass%2?eq(l.base??0,p.base??0)&&eq(l.top,p.top)&&eq(l.x+l.w,p.x):eq(l.x,p.x)&&eq(l.w,p.w)&&eq(l.top,p.base??0))){if(pass%2)l.w=p.x+p.w-l.x;else l.top=p.top;}
   else next.push({...p});}
  stable=next.length===before?stable+1:0;out=next;}
 return out.map(p=>{const q:Part={x:p.x,w:p.w,top:p.top};if(p.base)q.base=p.base;if(p.spire)q.spire=true;return q;});}
// An untouched landmark: every real cell in place where it started, nothing in a void slot, nothing in the air.
function landIntact(g:Grid){const L=g.land!;if(g.air||L.cut?.size)return false;for(let i=0;i<g.hp.length;i++){const on=g.hp[i]>0;if(L.void[i]?on:!on||g.src[i]!==i)return false;}return true;}
// A part with the rectangle [x0, x1] x [lo, hi] (px up from the foot) taken out: up to four parts (west, east, under, over).
export function subtractPart(p:Part,x0:number,x1:number,lo:number,hi:number):Part[]{const b=p.base??0,px1=p.x+p.w;
 if(px1<=x0||p.x>=x1||p.top<=lo||b>=hi)return [p];const out:Part[]=[],keep=(q:Part)=>{if(q.w>1e-6&&q.top-(q.base??0)>1e-6)out.push(q);},flag=p.spire?{spire:true}:{};
 const a=Math.max(p.x,x0),z=Math.min(px1,x1);
 keep({x:p.x,w:a-p.x,top:p.top,...(b?{base:b}:{}),...flag});keep({x:z,w:px1-z,top:p.top,...(b?{base:b}:{}),...flag});
 keep({x:a,w:z-a,top:Math.min(p.top,lo),...(b?{base:b}:{}),...flag});if(p.top>hi)keep({x:a,w:z-a,top:p.top,base:hi,...flag});return out;}
// Cut a landmark's setback along its authored geometry (card 9b, the Empire State finale): the rectangle [x0, x1] x [lo, hi] (px from the left edge
// and up from the foot) comes out of every intact cell's silhouette pieces. A cell with nothing left is returned for the caller to break; one
// left with something keeps standing, trimmed, and the cut is recorded (Land.cut) for its drawing. Cutting by whole cells put the ledge on
// a row line instead of the authored ledge (the Empire's 55 px rows left the kaiju standing 29 px low).
export function trimLand(b:{grid?:Grid},x0:number,x1:number,lo:number,hi:number):[number,number,number][]{const g=b.grid!,L=g.land!,dead:[number,number,number][]=[];
 for(let i=0;i<g.hp.length;i++){if(!(g.hp[i]>0)||L.void[i])continue;const s=g.src[i],dx=(i%g.cols-s%g.cols)*g.cw,dy=(Math.floor(i/g.cols)-Math.floor(s/g.cols))*g.ch;
  const was=L.pieces[s]??[],a=x0-dx,z=x1-dx,l=lo-dy,t=hi-dy;if(!was.some(p=>p.x<z&&p.x+p.w>a&&p.top>l&&(p.base??0)<t))continue;
  const left=was.flatMap(p=>subtractPart(p,a,z,l,t));if(!left.some(p=>!p.spire&&p.w*(p.top-(p.base??0))>=1)){dead.push([Math.floor(i/g.cols),i%g.cols,g.hp[i]]);continue;}
  L.pieces[s]=left;const cut=L.cut??(L.cut=new Map());(cut.get(s)??cut.set(s,[]).get(s)!).push([a,z,l,t]);}
 return dead;}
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
 g.hp[i]=g.hp[i]-damage<=1e-6?0:g.hp[i]-damage;b.hpNow=cellsHP(b);if(g.hp[i]===0)g.dirty=true;return {destroyed:g.hp[i]===0,damage};}
// The hitbox from the intact cells: one part per vertical run of intact cells per column, and neighbouring columns with the same run
// merged into one part. An intact grid gives exactly one part covering the footprint (the same box as an unparted building).
export function partsFromCells(b:{w:number,h:number,grid?:Grid}):Part[]{const g=b.grid;if(!g)return [];
 // A landmark (card 8): its authored parts while untouched; otherwise each intact cell brings the pieces of the silhouette its original cell
 // owned, moved by however far that cell has moved (a dropped section keeps its outline).
 if(g.land){if(landIntact(g))return g.land.parts.map(p=>({...p}));const out:Part[]=[];
  for(let i=0;i<g.hp.length;i++){if(!(g.hp[i]>0))continue;const s=g.src[i],dx=(i%g.cols-s%g.cols)*g.cw,dy=(Math.floor(i/g.cols)-Math.floor(s/g.cols))*g.ch;
   for(const p of g.land.pieces[s]??[]){const base=(p.base??0)+dy;out.push({x:p.x+dx,w:p.w,top:p.top+dy,...(base>1e-9?{base}:{}),...(p.spire?{spire:true}:{})});}}
  return mergeParts(out).sort((p,q)=>p.x-q.x||(p.base??0)-(q.base??0));}
 const xAt=(c:number)=>c>=g.cols?b.w:c*b.w/g.cols,yAt=(r:number)=>r>=g.rows?b.h:r*b.h/g.rows,out:Part[]=[];
 let open=new Map<string,{c0:number,r0:number,r1:number}>();
 const close=(o:{c0:number,r0:number,r1:number},c1:number)=>{const base=yAt(o.r0);out.push({x:xAt(o.c0),w:xAt(c1)-xAt(o.c0),top:yAt(o.r1),...(base?{base}:{})});};
 for(let c=0;c<=g.cols;c++){const next=new Map<string,{c0:number,r0:number,r1:number}>();
  if(c<g.cols)for(let r=0;r<g.rows;){if(!(g.hp[r*g.cols+c]>0)){r++;continue;}let e=r;while(e<g.rows&&g.hp[e*g.cols+c]>0)e++;
   const k=`${r},${e}`,o=open.get(k);next.set(k,o??{c0:c,r0:r,r1:e});if(o)open.delete(k);r=e;}
  for(const o of open.values())close(o,c);open=next;}
 return out.sort((p,q)=>p.x-q.x||(p.base??0)-(q.base??0));}

// ---- Predicates: ask these instead of reading hpNow / topple / lifted / rewarded directly ----
// Still there: not destroyed, not falling or fallen, not picked up. Chunked (card 3): every cell left on the grid is anchored once support
// is solved (free clusters leave as chunks), so it stands while any are.
export function standing(b:Building):boolean{return b.grid?!b.lifted&&cellsLeft(b)>0:b.hpNow>0&&!b.topple&&!b.lifted;}
// Past the destroyed latch: paid out and counted for the quota. A chunked building latches when under CHUNK.downFrac of its cells stand.
// A chunked building whose cells are all in the air isn't down yet: they may land on the footprint and stand again.
export function down(b:Building):boolean{return b.grid?b.grid.down||cellsLeft(b)+b.grid.air===0:b.rewarded||b.hpNow<=0;}
// Roof height above the building's foot over street column x (its tallest solid part there), or 0 if the column misses it.
export function heightAt(b:Building,x:number):number{const t=topAt(b,x,true);return t===null?0:b.base-t;}

// ---- Damage to cells (card 2) ----
// How an attack spreads over a chunked building's cells (docs/CHUNKED_BUILDINGS.md, "Damage: where the hit lands").
// 'whole' is the kill-shot path (hit(b, b.hpNow) and friends): every intact cell takes all it has left.
export type DamageShape='melee'|'heavy'|'slam'|'thrown'|'shot'|'beam'|'surface'|'fire'|'blast'|'ult'|'whole';
// radius: blast falloff radius, or the beam head's radius (px); box: an Ultimate wave's world box; mass: a thrown object's mass
// (vehicles.ts mass(), 1 = a car); seed: picks the burning cell for 'fire' (deterministic, no Math.random).
// line: a beam's line through the building (card 5): with it, 'beam' cuts along the line (cutLine) instead of burning where the head is.
export type SpreadOpts={radius?:number,box?:{x:number,y:number,w:number,h:number},mass?:number,seed?:number,line?:BeamLine};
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
  case 'beam':{if(opts.line)return cutLine(b,opts.line,damage).cells;const R=opts.radius??0;add(r0,c0,damage);if(R>0)all((r,c)=>distToRect(at.x,at.y,cellRect(b,r,c))<=R?damage:0);break;}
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
// ---- The beam cuts (card 5) ----
// A beam's line: from (ox, oy) along the unit (dx, dy), a head of radius r. It is walked from d0 (px along the line, just before the head
// first touched this building). depth: how many cells deep it goes through, counted from the first intact cell it touches: a cell is in
// reach when its near edge along the line is less than depth (whole cells: 2.5 is 2) cell-lengths (min(cw / |dx|, ch / |dy|)) past that cell's near edge, so a
// level beam with depth 1 cuts one column and with 4 the whole width of a 4-column tower. pierce: nothing stops it (the Chest Beam
// Cannon). shove: px/s a cluster it cuts free leaves with, along (dx, dy). face: count the depth from here (a near edge, px along the
// line) instead of from the first intact cell met: a Fission Beam keeps the face it first met for the whole firing, so a tap cuts one cell
// however long it burns.
export type BeamLine={ox:number,oy:number,dx:number,dy:number,d0:number,r:number,depth:number,pierce?:boolean,shove?:number,face?:number};
// Walk a beam's line through a chunked building in BEAM_STEP px steps: every intact cell the head covers takes `damage` (once per call); a
// cell that breaks lets the line on, a cell that holds stops it there, and a cell out of reach (past `depth`) stops it where the head
// meets it, taking nothing. stop: px along the line where it stopped, or null when it came out the far side (or never met a cell). With
// damage 0 nothing breaks: stop is where the beam now ends on this building. face: the near edge the depth was counted from. Pure.
const BEAM_STEP=4;
export function cutLine(b:Building,l:BeamLine,damage:number):{cells:Cell[],stop:number|null,face?:number}{
 const g=b.grid,out:Cell[]=[];if(!g)return {cells:out,stop:null};const {ox,oy,dx,dy,r}=l,box={x:b.x-r,y:b.base-g.rows*g.ch-r,w:b.w+2*r,h:g.rows*g.ch+2*r};
 const L=Math.min(Math.abs(dx)>1e-6?g.cw/Math.abs(dx):Infinity,Math.abs(dy)>1e-6?g.ch/Math.abs(dy):Infinity),hit=new Map<number,boolean>();// cell -> broke
 // A cell's near edge along the line (px from the origin): the least projection of its corners.
 const near=(q:{x:number,y:number,w:number,h:number})=>Math.min((q.x-ox)*dx,(q.x+q.w-ox)*dx)+Math.min((q.y-oy)*dy,(q.y+q.h-oy)*dy);
 let inside=false,face=l.face??NaN;
 for(let d=l.d0;;d+=BEAM_STEP){const x=ox+dx*d,y=oy+dy*d,within=x>=box.x&&x<=box.x+box.w&&y>=box.y&&y<=box.y+box.h;
  if(!within){if(inside||d>l.d0+4000)break;continue;}inside=true;
  const c0=Math.max(0,Math.floor((x-r-b.x)/g.cw)),c1=Math.min(g.cols-1,Math.floor((x+r-b.x)/g.cw)),r0=Math.max(0,Math.floor((b.base-(y+r))/g.ch)),r1=Math.min(g.rows-1,Math.floor((b.base-(y-r))/g.ch));
  let met=false,holds=false;
  for(let row=r0;row<=r1;row++)for(let c=c0;c<=c1;c++){const i=row*g.cols+c,q=cellRect(b,row,c);if(!(g.hp[i]>0)||hit.get(i)||distToRect(x,y,q)>r)continue;
   const e=near(q);if(face!==face)face=e;
   if(!l.pierce&&e-face>=Math.max(1,Math.floor(l.depth+1e-6))*L-.5)return {cells:out,stop:d,face};
   met=true;if(hit.has(i)){holds=true;continue;}const broke=damage>=g.hp[i];hit.set(i,broke);if(damage>0)out.push([row,c,damage]);if(!broke)holds=true;}
  if(met&&holds&&!l.pierce)return {cells:out,stop:d,face};}
 return {cells:out,stop:null,face:face===face?face:undefined};}
// Apply a spread to the cells. Destroyed cells pay value x 10 / cells each to the player (rounded on the running total, so a building
// taken apart cell by cell pays exactly value x 10), take their hole decals with them and refit the hitbox. `destroyed` is true on the
// one blow that drops the building under CHUNK.downFrac of its cells: the latch, which only fires once (grid.down), and sets `rewarded`
// when the player did it.
export function hitCells(b:Building,cells:Cell[],source='player'):{damage:number,points:number,destroyed:boolean,broken:[number,number][]}{
 const g=b.grid;if(!g||(source!=='player'&&source!=='impact'))return {damage:0,points:0,destroyed:false,broken:[]};
 let damage=0;const broken:[number,number][]=[];if(cells.length)g.by=source;for(const [r,c,n] of cells){const x=damageCell(b,r,c,n);damage+=x.damage;if(x.destroyed)broken.push([r,c]);}
 let points=0;if(broken.length){const n=g.cells,pay=(k:number)=>Math.round(b.value*10*k/n);
  if(source==='player'){points=pay(g.paid+broken.length)-pay(g.paid);g.paid+=broken.length;}
  b.holes=b.holes.filter(o=>!broken.some(([r,c])=>o.x>=c*g.cw&&o.x<(c+1)*g.cw&&o.y>=r*g.ch&&o.y<(r+1)*g.ch));
  b.parts=partsFromCells(b);resetParts(b);}
 return {damage,points,destroyed:latch(b,source),broken};}
// The down latch: true on the one call that finds the building under CHUNK.downFrac of its cells standing (on the grid or still falling
// in a chunk that may land on its footprint). Fires once; sets `rewarded` when the player did it.
export function latch(b:Building,source='player'):boolean{const g=b.grid;if(!g||g.down||cellsLeft(b)+g.air>=CHUNK.downFrac*g.cells)return false;
 g.down=true;if(source==='player')b.rewarded=true;return true;}
export function damageChunk(b:Building,shape:DamageShape,damage:number,at:{x:number,y:number},dir:number,opts:SpreadOpts={},source='player'){
 return hitCells(b,spreadDamage(b,shape,damage,at,dir,opts),source);}

// ---- Gravity (card 3) ----
// Support: flood fill (four directions) from the bottom-row cells that have ground under them (`ground(col)`, default: every column not
// over a pit, grid.pit, card 7). anchored[i] is 1 for a cell held up; clusters are the intact cells that aren't, split by connectivity,
// each a list of cell indices in ascending order. Pure.
export const footing=(b:{grid?:Grid})=>(c:number)=>!b.grid?.pit?.[c];
export function solveSupport(b:{grid?:Grid},ground:(c:number)=>boolean=footing(b)):{anchored:Uint8Array,clusters:number[][]}{
 const g=b.grid;if(!g)return {anchored:new Uint8Array(0),clusters:[]};const {rows,cols,hp}=g,n=rows*cols,anchored=new Uint8Array(n),seen=new Uint8Array(n);
 if(g.pinned){for(let i=0;i<n;i++)if(hp[i]>0)anchored[i]=1;return {anchored,clusters:[]};}
 const fill=(start:number[],mark:Uint8Array)=>{const out:number[]=[],stack=[...start];for(const i of start)mark[i]=1;
  while(stack.length){const i=stack.pop()!;out.push(i);const r=Math.floor(i/cols),c=i%cols;
   for(const j of [r>0?i-cols:-1,r<rows-1?i+cols:-1,c>0?i-1:-1,c<cols-1?i+1:-1])if(j>=0&&!mark[j]&&hp[j]>0){mark[j]=1;stack.push(j);}}
  return out.sort((p,q)=>p-q);};
 const roots:number[]=[];for(let c=0;c<cols;c++)if(hp[c]>0&&ground(c))roots.push(c);
 if(roots.length)for(const i of fill(roots,anchored))seen[i]=1;
 const clusters:number[][]=[];for(let i=0;i<n;i++)if(hp[i]>0&&!seen[i])clusters.push(fill([i],seen));
 return {anchored,clusters};}
// A free cluster as a chunk: its bounding box in grid coordinates (r0, c0 = the box's bottom-left cell; rows, cols) and the cells' integrity,
// bottom row first like a grid (0 where the box holds no cell of the cluster).
export type CellMask={r0:number,c0:number,rows:number,cols:number,hp:Float32Array,src?:Int16Array};
// Lift a cluster off the grid: its cells leave (not destroyed, nothing paid) and count as `air` until they land. Refits the hitbox.
export function detachCluster(b:Building,cluster:number[]):CellMask{const g=b.grid!;
 let r0=Infinity,r1=-1,c0=Infinity,c1=-1;for(const i of cluster){const r=Math.floor(i/g.cols),c=i%g.cols;r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c);}
 const rows=r1-r0+1,cols=c1-c0+1,hp=new Float32Array(rows*cols),src=new Int16Array(rows*cols).fill(-1);
 for(const i of cluster){const r=Math.floor(i/g.cols),c=i%g.cols,j=(r-r0)*cols+(c-c0);hp[j]=g.hp[i];src[j]=g.src?.[i]??i;g.hp[i]=0;}
 g.air+=cluster.length;b.hpNow=cellsHP(b);b.parts=partsFromCells(b);resetParts(b);return {r0,c0,rows,cols,hp,src};}
// A landmark chunk's silhouette (card 8): the authored pieces its cells own, building-local where the mask sits in the grid (r0, c0). A cell
// that had already moved before it came free brings its pieces from where it came from. [] for a building without a silhouette. Pure.
export function maskParts(b:{grid?:Grid},m:CellMask):Part[]{const g=b.grid;if(!g?.land)return [];const out:Part[]=[];
 for(let j=0;j<m.rows;j++)for(let k=0;k<m.cols;k++){const v=m.hp[j*m.cols+k];if(!(v>0))continue;const r=m.r0+j,c=m.c0+k,s=m.src?.[j*m.cols+k]??r*g.cols+c;
  const dx=(c-s%g.cols)*g.cw,dy=(r-Math.floor(s/g.cols))*g.ch;
  for(const p of g.land.pieces[s]??[]){const base=(p.base??0)+dy;out.push({x:p.x+dx,w:p.w,top:p.top+dy,...(base>1e-9?{base}:{}),...(p.spire?{spire:true}:{})});}}
 return mergeParts(out);}
// ---- Look (card 6) ----
// How each intact cell of a grid (or of a chunk's mask: pass its rows, cols, hp and src, plus the building's original grid size) should be
// drawn. For a cell: i (index in the view), r and c (in the view), s (the original cell it came from), sr and sc (that cell's row and column
// in the original grid), stage (0 clean above .66 of a fresh cell's integrity, 1 cracked above .33, 2 broken below), broken (a bitmask of
// sides, CELL_SIDE, that face a destroyed cell or the air where one was: a torn edge) and seam (sides that meet an intact cell that wasn't
// its neighbour in the original building: the crush line where a dropped section came to rest on its stump). An original outside face
// (the roof, the street front, the walls) is neither. `grounded`: the view's bottom row stands on the street (a grid; not a falling chunk),
// so a dropped section's bottom resting there is a seam, not a torn edge. Pure.
export const CELL_SIDE={left:1,right:2,top:4,bottom:8};
export type CellLook={i:number,r:number,c:number,s:number,sr:number,sc:number,stage:0|1|2,broken:number,seam:number};
// A landmark (orig.land, card 8): a side whose original neighbour is a void slot, outside the silhouette, is an outside face too.
export function cellLooks(v:{rows:number,cols:number,hp:Float32Array,src?:Int16Array,r0?:number,c0?:number},orig:{rows:number,cols:number,max:number,land?:Land},grounded=true):CellLook[]{
 const vd=orig.land?.void;
 const {rows,cols,hp}=v,out:CellLook[]=[],src=(j:number,k:number)=>{const n=j*cols+k,x=v.src?.[n];return x!==undefined&&x>=0?x:((v.r0??0)+j)*orig.cols+(v.c0??0)+k;};
 for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const i=j*cols+k;if(!(hp[i]>0))continue;const s=src(j,k),sr=Math.floor(s/orig.cols),sc=s%orig.cols,f=hp[i]/orig.max;
  let broken=0,seam=0;
  // [side, neighbour in the view, the original neighbour (or -1 on an outside face)]
  for(const [side,nj,nk,o0] of [[CELL_SIDE.left,j,k-1,sc>0?s-1:-1],[CELL_SIDE.right,j,k+1,sc<orig.cols-1?s+1:-1],[CELL_SIDE.top,j+1,k,sr<orig.rows-1?s+orig.cols:-1],[CELL_SIDE.bottom,j-1,k,sr>0?s-orig.cols:-1]] as const){
   const o=o0>=0&&vd?.[o0]?-1:o0,there=nj>=0&&nj<rows&&nk>=0&&nk<cols&&hp[nj*cols+nk]>0;
   if(there){if(src(nj,nk)!==o)seam|=side;}else if(grounded&&nj<0){if(sr>0)seam|=side;}else if(o>=0)broken|=side;}
  out.push({i,r:j,c:k,s,sr,sc,stage:f>.66?0:f>.33?1:2,broken,seam});}
 return out;}
export function maskCells(m:{hp:Float32Array}):number{let n=0;for(let i=0;i<m.hp.length;i++)if(m.hp[i]>0)n++;return n;}
// Landing arithmetic: energy E eats rows, alternating the chunk's bottom row and the top row of what it landed on, starting with the chunk.
// `chunk` and `target` are the rows' cell counts in the order they would be crushed (chunk bottom up, target top down; empty rows are left
// out by the caller). Each row costs CHUNK.rowCost x its cells; a row is only crushed when the energy left covers it, and when one side
// can't be paid for (or has no rows left) the other keeps going until neither can. Returns how many rows each side lost and the energy left.
export function crushRows(E:number,chunk:number[],target:number[]):{chunk:number,target:number,left:number}{
 let a=0,t=0,turn=0;const cost=(n:number)=>n*CHUNK.rowCost;
 for(;;){const ca=a<chunk.length?cost(chunk[a]):Infinity,ct=t<target.length?cost(target[t]):Infinity;
  const pick=turn===0?(ca<=E?0:ct<=E?1:-1):(ct<=E?1:ca<=E?0:-1);if(pick<0)break;
  if(pick===0){E-=ca;a++;}else{E-=ct;t++;}turn=1-pick;}
 return {chunk:a,target:t,left:E};}
// Lowest row of the mask holding a cell in mask column k, or -1.
export function maskLow(m:CellMask,k:number):number{for(let j=0;j<m.rows;j++)if(m.hp[j*m.cols+k]>0)return j;return -1;}
// Top intact grid row in column c, or -1.
export function columnTop(b:{grid?:Grid},c:number):number{const g=b.grid!;for(let r=g.rows-1;r>=0;r--)if(g.hp[r*g.cols+c]>0)return r;return -1;}
// Put a landed mask back into the grid with its bottom-left box cell at grid column `c0`, resting on what is under it: each mask column sits
// on the top intact cell of its grid column (or the street), and the whole mask drops until its lowest-resting column touches. Cells that
// would fall outside the grid are lost. Returns the cells merged and lost; air drops by both. Refits; marks the grid dirty to re-solve.
export function mergeMask(b:Building,m:CellMask,c0:number):{merged:number,lost:number,row:number}{const g=b.grid!;let row=-Infinity;
 for(let k=0;k<m.cols;k++){const c=c0+k,lo=maskLow(m,k);if(lo<0||c<0||c>=g.cols)continue;row=Math.max(row,columnTop(b,c)+1-lo);}if(row===-Infinity)row=0;
 let merged=0,lost=0;
 for(let j=0;j<m.rows;j++)for(let k=0;k<m.cols;k++){const v=m.hp[j*m.cols+k];if(!(v>0))continue;const r=row+j,c=c0+k;
  if(r<0||r>=g.rows||c<0||c>=g.cols||g.hp[r*g.cols+c]>0){lost++;continue;}g.hp[r*g.cols+c]=v;if(g.src)g.src[r*g.cols+c]=m.src?.[j*m.cols+k]??(m.r0+j)*g.cols+m.c0+k;merged++;}
 g.air-=merged+lost;g.dirty=true;b.hpNow=cellsHP(b);b.parts=partsFromCells(b);resetParts(b);return {merged,lost,row};}
// Cells of a chunk lost in the air or on landing (crushed, or broken into rubble off the footprint): they leave `air` and pay like broken
// cells, credited to whoever last broke the building (grid.by). `destroyed` is the down latch.
export function loseCells(b:Building,n:number):{points:number,destroyed:boolean}{const g=b.grid;if(!g||n<=0)return {points:0,destroyed:false};
 g.air=Math.max(0,g.air-n);let points=0;if(g.by==='player'){const N=g.cells,pay=(k:number)=>Math.round(b.value*10*k/N);points=pay(g.paid+n)-pay(g.paid);g.paid+=n;}
 return {points,destroyed:latch(b,g.by)};}
// Stress: for every row of each anchored component, load = the component's cells above the row and support = its cells in the row. A row
// carries up to max(stressRatio, its intact load per cell x stressMargin) (x quakeStress on a quake-proof tower), so an intact building is
// never over and a heavy one tolerates the load it was built for with some margin. Over the limit, each supporting cell takes
// stressDamage x a fresh cell's integrity x (load/support - limit) per second. Returns the damage for this step and the worst overload.
export function stressCells(b:{grid?:Grid},dt:number,quake=false):{cells:[number,number,number][],over:number}{
 const g=b.grid;if(!g||g.pinned)return {cells:[],over:0};const {rows,cols,hp}=g,{anchored}=solveSupport(b),seen=new Uint8Array(rows*cols),out:[number,number,number][]=[];let over=0;
 for(let s=0;s<rows*cols;s++){if(!anchored[s]||seen[s])continue;
  const comp:number[]=[],stack=[s];seen[s]=1;while(stack.length){const i=stack.pop()!;comp.push(i);const r=Math.floor(i/cols),c=i%cols;
   for(const j of [r>0?i-cols:-1,r<rows-1?i+cols:-1,c>0?i-1:-1,c<cols-1?i+1:-1])if(j>=0&&!seen[j]&&hp[j]>0){seen[j]=1;stack.push(j);}}
  const per=new Array(rows).fill(0);for(const i of comp)per[Math.floor(i/cols)]++;
  let above=0;for(let r=rows-1;r>=0;r--){const support=per[r];if(support&&above){const limit=Math.max(CHUNK.stressRatio,(rows-1-r)*CHUNK.stressMargin)*(quake?CHUNK.quakeStress:1),x=above/support-limit;
    if(x>0){over=Math.max(over,x);for(const i of comp)if(Math.floor(i/cols)===r)out.push([r,i%cols,CHUNK.stressDamage*g.max*x*dt]);}}above+=support;}}
 return {cells:out,over};}

// ---- Tipping (card 4) ----
// For every anchored row from the ground up (row -1 is the ground itself, under the bottom row), each piece of the building above the row
// (its anchored cells above, split by connectivity) is weighed against its support span: the x range of the piece's columns that bear.
// A column bears where the piece's lowest cell in it sits on an intact cell (or the ground), and also where it hangs over a gap at most
// CHUNK.settleRows floors deep: tipped toward that side, it would only sag onto what is under the gap and sit there, so it holds (stress
// then crushes what really holds it up and it drops, card 3). The piece's centre of mass is the mean of its cell centres, pushed
// by an authored lean (degrees, + east, Mexico City) by tan(lean) x its height above the row, and by `push` cells (+ east: a landing
// tower's shove, card 4). A piece standing at least CHUNK.tipMinRows rows above the row whose centre of mass is more than CHUNK.tipMargin
// cells past an edge of its span tips toward that side about that edge: the lowest row that fails wins. (Half a row gone leaves the centre
// of mass about on the edge: it holds, leans and creaks; past half, it goes.) Otherwise the worst off-centre load gives a lean (CHUNK.leanPerOffset degrees per cell of
// offset, up to leanMax) for drawing. Pure.
//   row: the hinge row (-1: the ground); pivotX, pivotY: the hinge in world coordinates; dir: -1 west, +1 east; cells: the piece (grid
//   cell indices, ascending), which comes off the grid and turns about the hinge.
export type Tip={row:number,pivotX:number,pivotY:number,dir:number,cells:number[]};
export function balance(b:Building,lean=0,ground:(c:number)=>boolean=footing(b),push=0):{tip:Tip|null,lean:number}{
 const g=b.grid;if(!g||g.pinned)return {tip:null,lean:0};const {rows,cols,hp,cw,ch}=g,n=rows*cols,{anchored}=solveSupport(b,ground),slope=Math.tan(lean*Math.PI/180);
 let worst=0;
 for(let r=-1;r<rows-1;r++){const seen=new Uint8Array(n);
  for(let s=(r+1)*cols;s<n;s++){if(seen[s]||!anchored[s])continue;
   const piece:number[]=[],stack=[s];seen[s]=1;
   while(stack.length){const i=stack.pop()!;piece.push(i);const pr=Math.floor(i/cols),c=i%cols;
    for(const j of [pr>r+1?i-cols:-1,pr<rows-1?i+cols:-1,c>0?i-1:-1,c<cols-1?i+1:-1])if(j>=0&&!seen[j]&&anchored[j]){seen[j]=1;stack.push(j);}}
   let lo=Infinity,hi=-Infinity,sx=0,sy=0,top=0;const low=new Array(cols).fill(rows),inP=new Uint8Array(n);
   for(const i of piece){const pr=Math.floor(i/cols),c=i%cols;inP[i]=1;sx+=(c+.5)*cw;sy+=(pr+.5)*ch;top=Math.max(top,pr);low[c]=Math.min(low[c],pr);}
   for(let c=0;c<cols;c++){if(low[c]>=rows)continue;let under=ground(c)?-1:-Infinity;
    for(let q=low[c]-1;q>=0;q--)if(anchored[q*cols+c]&&!inP[q*cols+c]){under=q;break;}
    // gap 0: the piece's lowest cell in this column sits on row r (cells of rows above r under it would be part of the piece).
    const gap=low[c]-under-1;if(gap<=CHUNK.settleRows){lo=Math.min(lo,c*cw);hi=Math.max(hi,(c+1)*cw);}}
   if(lo>hi)continue;const base=(r+1)*ch,com=sx/piece.length+slope*(sy/piece.length-base)+push*cw,m=CHUNK.tipMargin*cw;
   if(top-r>=CHUNK.tipMinRows&&(com<lo-m||com>hi+m)){const dir=com<lo-m?-1:1;
    return {tip:{row:r,pivotX:b.x+(dir<0?lo:hi),pivotY:b.base-base,dir,cells:piece.sort((p,q)=>p-q)},lean:0};}
   const off=(com-(lo+hi)/2)/cw;if(Math.abs(off)>Math.abs(worst))worst=off;}}
 return {tip:null,lean:Math.max(-CHUNK.leanMax,Math.min(CHUNK.leanMax,worst*CHUNK.leanPerOffset))};}
export function tipCheck(b:Building,lean=0):null|{row:number,pivotX:number,dir:number}{const t=balance(b,lean).tip;return t&&{row:t.row,pivotX:t.pivotX,dir:t.dir};}
