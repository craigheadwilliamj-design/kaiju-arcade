import {groundAt,submerged,waterAt,depthAt,bedAt,platformFloor} from './terrain.ts';
import {CONFIG as C,SARG,MILITARY as M,MILITARY_FEEL as MF,UNIT_CONFIG,WEAPON_CONFIG,WATER as W,WALKER as WK} from './config.ts';
import {overlaps} from './rules.ts';
export type Rect={x:number,y:number,w:number,h:number};
export type UnitType='police'|'patrol'|'soldier'|'apc'|'tank'|'helicopter'|'artillery'|'emplacement'|'jet'|'bomber'|'boat'|'gunboat'|'destroyer'|'cannon'|'walker';
export type Weapon='bullet'|'shell'|'rocket'|'bomb'|'artillery';
// What landed the blow, so the game can scale the death: thrown and ranged kills get the biggest explosion.
export type Cause='melee'|'ranged'|'thrown'|'crush'|'ultimate'|'blast';
export const UNITS=UNIT_CONFIG;
export const ROSTERS:UnitType[][]=[['police','patrol'],['police','patrol','soldier','apc'],['police','soldier','patrol','apc','tank','helicopter','artillery','emplacement'],['police','soldier','apc','tank','helicopter','artillery','emplacement','jet','bomber'],['soldier','tank','helicopter']];
export const WEAPONS=WEAPON_CONFIG;
// Naval units live on the water: they float at the surface, never leave water deep enough to carry them, and are stationed (placed
// by the block, never sent in squads, never despawned off-screen, not counted against the squad cap).
export const NAVAL_UNITS=new Set<UnitType>(['boat','gunboat','destroyer']);
// Under a bridge deck the water is hidden by the deck (it is the ground there): a level with warships looks at the seabed instead.
let underDecks=false;export function setNavyUnderDecks(v:boolean){underDecks=v;}
export function navigable(x:number){if(underDecks){const s=waterAt(x);return s!==null&&bedAt(x)-s>=W.boatMinDepth;}return submerged(x)&&depthAt(x)>=W.boatMinDepth;}
// Cover from above (set by the game for a level with raised decks): the y of a standing deck that a shot travelling from (x, oy) down to y
// crossed, or null. Such a deck is as good as the street as far as a falling bomb, a rocket or a strafing round goes.
let coverFn:(x:number,oy:number,y:number)=>number|null=()=>null;export function setCover(f:(x:number,oy:number,y:number)=>number|null){coverFn=f;}
export function floatY(x:number,h:number){return (waterAt(x)??groundAt(x))-h*(1-W.boatFloat);}
// Aircraft hold a cruising height above the street under them: on a flat street that is the old fixed y; over raised ground (a terraced
// hill, a bridge deck) it rises with the street, so a helicopter never spawns inside the hill nor a jet under the deck, where its bombs
// and rounds would 'hit the ground' on the spot and blow up on their own crew.
const CRUISE:Record<string,number>={helicopter:285,jet:267,bomber:246};
export function cruiseY(type:UnitType,x:number){const base=CRUISE[type]??267;return Math.min(base,base-(C.ground-groundAt(x)));}
const fielded=(s:{units:Unit[]})=>s.units.filter(u=>u.hp>0&&!NAVAL_UNITS.has(u.type)).length;
// windup: seconds until the telegraphed shot (`pending`) fires at aimX/aimY; stun: interrupted, cannot move or fire.
// spotter: carries a radio and calls in a strike after `call` reaches MF.spotterSeconds. vy/flash are presentation physics.
export type Pending='shell'|'rockets'|'strafe'|'punch'|'fist'|null;
export type Unit=Rect&{id:number,type:UnitType,hp:number,maxHP:number,face:number,pass:number,cooldown:number,burst:number,gap:number,shots:number,kb:number,
 windup:number,windTotal:number,aimX:number,aimY:number,pending:Pending,stun:number,tangle?:number,gas?:number,spotter:boolean,call:number,vy:number,flash:number};
export type Projectile={id:number,weapon:Weapon,x:number,y:number,vx:number,vy:number,life:number,owner:number,damage:number,radius:number,strength:number,dead:boolean,age:number,startX:number,startY:number,targetX:number,flight:number,fist?:boolean,salvo?:boolean,downed?:boolean};
// fist: a walker's rocket fist; salvo: one of MechaKaiban's lock missiles (src/game.ts tickLock); downed: intercepted in flight (shot down).
export type Effect={x:number,y:number,radius:number,life:number,harmless:boolean};
// Aircraft wrecks fall (vx/vy/spin) and crash once on the street; `credit` is who downed it (their crash blast is credited the same).
export type Wreck=Rect&{life:number,air:boolean,lane:0|1|null,type:UnitType,vx:number,vy:number,angle:number,spin:number,falling:boolean,credit:'player'|'military'|'boss',ultimate:boolean};
export type MilitaryEvent={kind:'reward',x:number,damage:number,points:number,shards:number,ultimate:boolean,interrupt?:boolean}
 |{kind:'playerHit',damage:number,strength:number,direction:number,x:number,y:number,weapon:Weapon}
 |{kind:'cosmetic',x:number,y:number}
 |{kind:'unitHit',id:number,type:UnitType,x:number,y:number,damage:number,killed:boolean,interrupted:boolean,cause:Cause,dir:number,source:'player'|'military'|'boss'}
 |{kind:'death',id:number,type:UnitType,x:number,y:number,w:number,h:number,lane:0|1|null,dir:number,knockback:number,cause:Cause,source:'player'|'military'|'boss',air:boolean}
 |{kind:'crash',type:UnitType,x:number,y:number,radius:number}
 |{kind:'announce',label:string,side:number,count:number}
 |{kind:'strike',x:number,spotter:number};
export type MilitaryState={tier:number,city:number,units:Unit[],projectiles:Projectile[],wrecks:Wreck[],effects:Effect[],events:MilitaryEvent[],spawnTimer:number,sequence:number,nextID:number,rng:()=>number,squad:number[],squadSize:number,squadLabel:string,cutOff:Record<string,number>};
// cutOff: seconds left that no squad may arrive from that side ('1' = from the west, '-1' = from the east): an armory there was destroyed.
export function createMilitary(tier=1,city=0,rng=Math.random):MilitaryState{return {tier:Math.max(1,Math.min(5,tier)),city,units:[],projectiles:[],wrecks:[],effects:[],events:[],spawnTimer:M.firstSpawn,sequence:0,nextID:1,rng,squad:[],squadSize:0,squadLabel:'',cutOff:{'1':0,'-1':0}};}
export function onScreen(r:Rect,camera:number,viewW=C.width){return r.x+r.w>camera&&r.x<camera+viewW;}
export function spawnUnit(s:MilitaryState,type:UnitType,x:number,side=1,spotter=false):Unit{
 const d=UNITS[type],naval=NAVAL_UNITS.has(type);if(!d.air&&!naval)for(let k=0;k<80&&submerged(x+d.w/2);k++)x-=side*40;const y=d.air?cruiseY(type,x+d.w/2):naval?floatY(x+d.w/2,d.h):groundAt(x+d.w/2)-d.h;
 const hp=d.hp*(1+s.city*M.cityHP);
 const u:Unit={id:s.nextID++,type,x,y,w:d.w,h:d.h,hp,maxHP:hp,face:side,pass:side,cooldown:1.1,burst:0,gap:0,shots:0,kb:0,
  windup:0,windTotal:0,aimX:0,aimY:0,pending:null,stun:0,spotter,call:0,vy:0,flash:0};s.units.push(u);return u;
}
// Military vehicles drive in the traffic lanes like civilian cars (alternating by id); foot troops, emplacements and aircraft
// have no lane. Like civilian traffic, the lane only changes where the unit is drawn; gameplay stays x/y.
// Paris Act 1's CRS water cannon (`cannon`) is a road vehicle too; it is never in a roster (only a level's `cannons` field fields it).
export const ROAD_UNITS=new Set<UnitType>(['patrol','apc','tank','artillery','cannon']);
export function roadLane(u:{id:number,type:UnitType}):0|1|null{return ROAD_UNITS.has(u.type)?(u.id%2) as 0|1:null;}
// Small arms barely scratch a grown kaiju: bullet damage scales down by stage (0 at Stage 3). Explosives are unaffected.
export function smallArmsScale(weapon:Weapon,stage:number){return weapon==='bullet'?MF.bulletStage[Math.max(0,Math.min(2,stage-1))]:1;}
export function hitUnit(s:MilitaryState,u:Unit,damage:number,source:'player'|'military'|'boss'='player',knockback=0,direction=1,ultimate=false,cause:Cause='melee'){
 if(u.hp<=0||damage<=0)return 0;
 // A walker's armour plate (Tokyo card 2): blows and blasts are cut; a thrown prop, the beam or a shot lands in full.
 if(u.type==='walker'&&(cause==='melee'||cause==='blast'))damage*=WK.armour;
 const actual=Math.min(u.hp,damage),d=UNITS[u.type];u.hp=Math.max(0,u.hp-actual);u.flash=.08;
 if(knockback){u.kb=direction*knockback/d.mass;if(!d.air&&u.hp>0)u.vy=-Math.min(MF.hopMax,knockback*MF.hopLift)/Math.sqrt(d.mass);}
 // A blow during a telegraphed wind-up cancels the shot and stuns the crew.
 const interrupted=source==='player'&&u.hp>0&&u.windup>0;
 if(interrupted){u.windup=0;u.pending=null;u.burst=0;u.stun=MF.stunSeconds;}
 const cx=u.x+u.w/2,cy=u.y+u.h/2;
 s.events.push({kind:'unitHit',id:u.id,type:u.type,x:cx,y:cy,damage:actual,killed:u.hp===0,interrupted,cause,dir:direction,source});
 if(source==='player')s.events.push({kind:'reward',x:cx,damage:actual,points:(u.hp===0?d.points:0)+(interrupted?MF.interruptPoints:0),shards:u.hp===0?M.unitShards:0,ultimate,interrupt:interrupted||undefined});
 if(u.hp===0){
  s.effects.push({x:cx,y:cy,radius:20,life:M.impactSeconds,harmless:true});
  s.events.push({kind:'death',id:u.id,type:u.type,x:cx,y:cy,w:u.w,h:u.h,lane:roadLane(u),dir:direction,knockback,cause,source,air:d.air});
  // Road vehicles and boats become physical burning wrecks in the game (the death event); everything else leaves a wreck here.
  if(u.type!=='police'&&u.type!=='soldier'&&!ROAD_UNITS.has(u.type)&&!NAVAL_UNITS.has(u.type)){
   if(s.wrecks.length>=M.wreckCap)s.wrecks.shift();
   s.wrecks.push({x:u.x,y:u.y,w:u.w,h:u.h,life:M.wreckSeconds,air:d.air,lane:roadLane(u),type:u.type,
    vx:d.air?(u.type==='helicopter'?direction*40:u.pass*d.speed*.45):0,vy:d.air?-40:0,angle:0,spin:d.air?(u.type==='helicopter'?7:1.2)*(u.type==='helicopter'?1:u.pass):0,falling:d.air,credit:source,ultimate});
  }
  // Heavies go up in a secondary blast that catches other military (credited to whoever made the kill).
  if(d.mass>=MF.blastMass&&!d.air)blast(s,cx,cy,MF.blastRadius+d.mass*MF.blastPerMass,MF.blastDamage*d.mass,source,ultimate,u);
 }
 return actual;
}
// Explosion from a destroyed unit or a crash: hits other military only (never buildings, the player or the rival).
export function blast(s:MilitaryState,x:number,y:number,radius:number,damage:number,source:'player'|'military'|'boss',ultimate=false,skip?:Unit){
 for(const o of s.units)if(o!==skip&&o.hp>0&&withinBlast(x,y,radius,o))hitUnit(s,o,damage,source,200,o.x+o.w/2<x?-1:1,ultimate,'blast');
}
// The kaiju picks a ground vehicle up: it is out of the fight at once. Pays the kill points (no crystals, no wreck: it becomes a held prop).
// A walker only by a kaiju at WALKER.stage or up (src/game.ts tryGrab).
export const GRABBABLE_UNITS=new Set(['patrol','apc','tank','artillery','boat','cannon','walker']);
export function captureUnit(s:MilitaryState,u:Unit){
 if(u.hp<=0||!GRABBABLE_UNITS.has(u.type))return false;u.hp=0;
 s.events.push({kind:'reward',x:u.x+u.w/2,damage:0,points:UNITS[u.type].points,shards:0,ultimate:false});return true;
}
// Swept collision prevents fast bullets/spines tunneling through tiny targets.
export function segmentHits(x1:number,y1:number,x2:number,y2:number,r:Rect,pad=0){
 let lo=0,hi=1;for(const [a,b,min,max] of [[x1,x2,r.x-pad,r.x+r.w+pad],[y1,y2,r.y-pad,r.y+r.h+pad]]){const delta=b-a;if(Math.abs(delta)<1e-8){if(a<min||a>max)return false;}else{const p=(min-a)/delta,q=(max-a)/delta;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));if(lo>hi)return false;}}return true;
}
export function withinBlast(x:number,y:number,radius:number,r:Rect){const dx=x-Math.max(r.x,Math.min(x,r.x+r.w)),dy=y-Math.max(r.y,Math.min(y,r.y+r.h));return dx*dx+dy*dy<=radius*radius;}
export function intercept(s:MilitaryState,p:Projectile){if(p.dead||!WEAPONS[p.weapon].interceptable)return false;p.dead=true;p.downed=true;s.effects.push({x:p.x,y:p.y,radius:19,life:M.impactSeconds,harmless:true});return true;}
export function detonate(s:MilitaryState,p:Projectile,player:Rect,boss?:Rect){
 if(p.dead)return;p.dead=true;s.effects.push({x:p.x,y:p.y,radius:p.radius,life:M.impactSeconds,harmless:false});
 if(withinBlast(p.x,p.y,p.radius,player)){const px=Math.max(player.x,Math.min(p.x,player.x+player.w)),py=Math.max(player.y,Math.min(p.y,player.y+player.h));
  s.events.push({kind:'playerHit',damage:p.damage,strength:p.strength,direction:player.x+player.w/2<p.x?-1:1,x:px,y:py,weapon:p.weapon});}
 // Military explosions hit military, with full radius damage, never buildings.
 for(const u of s.units)if(u.hp>0&&withinBlast(p.x,p.y,p.radius,u))hitUnit(s,u,p.damage,'military',p.strength,u.x+u.w/2<p.x?-1:1,false,'blast');
 if(boss&&withinBlast(p.x,p.y,p.radius,boss))s.events.push({kind:'cosmetic',x:boss.x+boss.w/2,y:boss.y+boss.h/2});
}
// Fire at a world point (a locked aim). `launch` aims at the target's body.
export function launchAt(s:MilitaryState,u:Unit,weapon:Weapon,tx:number,ty:number){
 if(s.projectiles.filter(p=>!p.dead).length>=M.projectileCap)return null;
 const d=WEAPONS[weapon],x=u.x+u.w/2,y=u.y+u.h/2,angle=Math.atan2(ty-y,tx-x);
 const p:Projectile={id:s.nextID++,weapon,x,y,vx:Math.cos(angle)*d.speed,vy:Math.sin(angle)*d.speed,life:weapon==='artillery'?2.1:M.bulletLife,owner:u.id,damage:d.damage*(1+s.city*M.cityDamage),radius:d.radius,strength:d.strength,dead:false,age:0,startX:x,startY:y,targetX:weapon==='bomb'?x:tx,flight:1.65};
 if(weapon==='bomb'){p.vx=0;p.vy=80;}s.projectiles.push(p);return p;
}
export function launch(s:MilitaryState,u:Unit,weapon:Weapon,target:Rect){return launchAt(s,u,weapon,target.x+target.w/2,target.y+target.h*.65);}
// A spotter's strike: a heavy shell lobbed in from off the top of the screen onto the marked point.
export function callStrike(s:MilitaryState,u:Unit,tx:number){
 if(s.projectiles.filter(p=>!p.dead).length>=M.projectileCap)return null;
 const sx=tx-u.face*520,p:Projectile={id:s.nextID++,weapon:'artillery',x:sx,y:-40,vx:0,vy:0,life:MF.strikeFlight+.5,owner:u.id,damage:MF.strikeDamage*(1+s.city*M.cityDamage),radius:MF.strikeRadius,strength:MF.strikeStrength,dead:false,age:0,startX:sx,startY:-40,targetX:tx,flight:MF.strikeFlight};
 s.projectiles.push(p);s.events.push({kind:'strike',x:tx,spotter:u.id});return p;
}
// Heavies telegraph: the tank tracks then locks its turret, the helicopter rakes with its gun then locks rockets, the jet
// paints a strafing run. Light guns fire straight away.
function startBurst(s:MilitaryState,u:Unit,target:Rect){
 const type=u.type,aim=()=>{u.aimX=target.x+target.w/2;u.aimY=target.y+target.h*.65;};
 // The water cannon fires no rounds: src/game.ts runs its jet (CANNON).
 if(type==='cannon')return;
 // A walker (Tokyo card 2): the hydraulic punch up close, the rocket fist from further off.
 if(type==='walker'){const close=gapTo(u,target)<=WK.punch.reach;u.pending=close?'punch':'fist';u.windup=u.windTotal=close?WK.punch.windup:WK.fist.windup;aim();return;}
 if(type==='tank'||type==='gunboat'){u.pending='shell';u.windup=u.windTotal=MF.tankWindup;aim();return;}
 if(type==='jet'){u.pending='strafe';u.windup=u.windTotal=MF.jetWindup;aim();return;}
 if(type==='artillery'||type==='destroyer'){launch(s,u,'artillery',target);return;}
 u.burst=type==='police'||type==='patrol'||type==='boat'?1:type==='soldier'?3:type==='bomber'?3:type==='helicopter'?MF.heliGunBurst:6;u.gap=0;
}
// The horizontal gap between two boxes (0 when they overlap).
function gapTo(a:Rect,b:Rect){return Math.max(0,b.x-(a.x+a.w),a.x-(b.x+b.w));}
function fire(s:MilitaryState,u:Unit,target?:Rect,player?:Rect){
 const p=u.pending;u.pending=null;
 if(p==='shell')launchAt(s,u,'shell',u.aimX,u.aimY);
 // The punch lands if the target is still in reach (a little slack: it was swung at him); on the rival it is only a clang.
 else if(p==='punch'&&target&&gapTo(u,target)<=WK.punch.reach*1.4){const dir=target.x+target.w/2>=u.x+u.w/2?1:-1,hx=dir>0?target.x:target.x+target.w,hy=target.y+target.h*.55;
  if(target===player)s.events.push({kind:'playerHit',damage:WK.punch.damage*(1+s.city*M.cityDamage),strength:WK.punch.knock,direction:dir,x:hx,y:hy,weapon:'shell'});else s.events.push({kind:'cosmetic',x:hx,y:hy});}
 else if(p==='fist'){const f=launchAt(s,u,'rocket',u.aimX,u.aimY);if(f){const a=Math.atan2(f.vy,f.vx);f.vx=Math.cos(a)*WK.fist.speed;f.vy=Math.sin(a)*WK.fist.speed;f.damage=WK.fist.damage*(1+s.city*M.cityDamage);f.fist=true;}}
 // Rockets and the strafe go in as a burst at the locked point.
 else if(p==='rockets'){u.burst=2;u.gap=0;}
 else if(p==='strafe'){u.burst=6;u.gap=0;}
}
// Squad templates for a tier, and the units one expands to: core first (it leads), then escorts, plus up to `bonus` extra escorts.
export function squadTypes(t:{core:[string,number],escort?:[string,number],extra?:[string,number]},bonus=0):UnitType[]{
 const out:UnitType[]=[],add=(e?:[string,number],n=0)=>{if(e)for(let k=0;k<e[1]+n;k++)out.push(e[0] as UnitType);};
 add(t.core,t.escort?0:bonus);add(t.escort,bonus);add(t.extra);return out;
}
// Spawns the next squad from one side, staggered outward offscreen, one soldier carrying the radio; one announcement.
export function spawnSquad(s:MilitaryState,camera:number,viewW:number,threat:number){
 const cap=M.caps[s.tier-1],alive=fielded(s),list=MF.squads[s.tier-1],t=list[s.sequence++%list.length];
 const full=squadTypes(t,Math.round(Math.max(0,Math.min(1,threat))*MF.squadEscalate)),types=full.slice(0,Math.max(0,cap-alive));
 // A squad that would arrive as a straggler or two waits until there is room for most of it (the template is not used up).
 if(types.length<Math.ceil(full.length*MF.squadMinFit)){s.sequence--;return null;}
 let side=s.rng()<.5?1:-1;if(s.cutOff[side]>0)side=-side;if(s.cutOff[side]>0){s.sequence--;return null;}
 const radio=types.indexOf('soldier');s.squad=[];
 types.forEach((type,k)=>{const def=UNITS[type],off=k*MF.waveSpacing;
  // Stationary guns arrive just outside the leading viewport and remain fixed.
  const u=spawnUnit(s,type,side===1?camera-M.spawnMargin-def.w-off:camera+viewW+M.spawnMargin+off,side,k===radio);s.squad.push(u.id);});
 s.squadSize=types.length;s.squadLabel=t.label;
 s.events.push({kind:'announce',label:t.label,side:-side,count:types.length});return types;
}
export function tickMilitary(s:MilitaryState,dt:number,camera:number,worldWidth:number,player:Rect,threat:number,boss?:Rect,contactSource:'player'|'military'='player',viewW=C.width,stage=1){
 s.spawnTimer-=dt;for(const k of ['1','-1'])s.cutOff[k]=Math.max(0,s.cutOff[k]-dt);
 // Squad director: the next squad comes when this one is mostly wrecked (after a breather) or when the long timer runs out.
 if(s.squad.length){const left=s.units.filter(u=>u.hp>0&&s.squad.includes(u.id)).length;
  if(left<=s.squadSize*MF.squadClear){s.squad=[];s.spawnTimer=Math.min(s.spawnTimer,MF.squadBreather);}}
 if(s.spawnTimer<=0&&fielded(s)<M.caps[s.tier-1]){if(!spawnSquad(s,camera,viewW,threat)){s.spawnTimer=MF.squadRetry;}else
  s.spawnTimer=MF.squadMax[s.tier-1]*(1+(s.rng()-.5)*2*M.spawnVariance)/(1+Math.max(0,Math.min(1,threat))*M.threatPressure+s.city*M.cityPressure);}
 const engage=Math.max(camera,Math.min(camera+viewW-C.width,player.x+player.w/2-C.width/2));
 for(const u of s.units){if(u.hp<=0)continue;const d=UNITS[u.type];
  const target=boss&&Math.abs(boss.x-u.x)<Math.abs(player.x-u.x)?boss:player;
  u.flash=Math.max(0,u.flash-dt);
  const naval=NAVAL_UNITS.has(u.type);
  {const ox=u.x;u.x+=u.kb*dt;u.kb*=Math.exp(-M.knockbackFriction*dt);if(naval&&!navigable(u.x+u.w/2)){u.x=ox;u.kb=0;}}
  if(naval)u.y=floatY(u.x+u.w/2,u.h);
  else if(!d.air){const floor=(platformFloor(u.x+u.w/2,u.y+u.h)??groundAt(u.x+u.w/2))-u.h;if(u.vy!==0||u.y<floor-2){u.vy+=MF.unitGravity*dt;u.y+=u.vy*dt;if(u.y>=floor){u.y=floor;u.vy=0;}}else u.y=floor;}
  if(u.type==='jet'||u.type==='bomber')u.x+=u.pass*d.speed*dt;
  // Flying over rising ground (a hill, a bridge ramp): climb to keep the cruising height above it.
  if(d.air){const ceil=cruiseY(u.type,u.x+u.w/2);if(u.y>ceil)u.y=Math.max(ceil,u.y-260*dt);}
  if(overlaps(u,player)){
   if(u.type==='police'||u.type==='soldier')hitUnit(s,u,u.hp,contactSource,0,u.face,false,'crush');
   // A grown kaiju flattens the armour it walks into.
   else if(stage>=MF.crushStage&&(ROAD_UNITS.has(u.type)||u.type==='boat'))hitUnit(s,u,u.hp,contactSource,120,u.x+u.w/2<player.x+player.w/2?-1:1,false,'crush');
  }
  if(u.hp<=0)continue;
  if(u.stun>0){u.stun=Math.max(0,u.stun-dt);continue;}
  // Tangled (Sargathoth): pinned in place, and the crew's wind-up drags.
  const pinned=(u.tangle??0)>0;if(pinned)u.tangle=Math.max(0,u.tangle!-dt);
  // Bladder Bomb bloom (Sargathoth): breathing the gas slows the wind-up; the cloud refreshes `gas` every frame it overlaps.
  const gassed=(u.gas??0)>0;if(gassed)u.gas=Math.max(0,u.gas!-dt);
  // A boat out of sight of its target patrols its stretch of water, turning back at the shore; in sight it closes like a patrol car.
  if(naval&&Math.abs(target.x+target.w/2-u.x-u.w/2)>W.boatSight){const nx=u.x+u.pass*d.speed*.5*dt;if(navigable(nx+u.w/2)&&navigable(nx+(u.pass>0?u.w:0)))u.x=nx;else u.pass=-u.pass;u.face=u.pass;u.cooldown=Math.max(0,u.cooldown-dt);continue;}
  u.face=target.x+target.w/2>=u.x+u.w/2?1:-1;
  if(!pinned&&u.type!=='jet'&&u.type!=='bomber'&&d.speed>0&&u.windup<=0&&(u.type==='walker'?gapTo(u,target)>WK.punch.reach*.6:Math.abs(target.x+target.w/2-u.x-u.w/2)>d.range*.7)){const nx=u.x+u.face*d.speed*dt,c0=u.x+u.w/2,c1=nx+u.w/2;
   if(naval?navigable(c1)&&navigable(nx+(u.face>0?u.w:0)):d.air||!(submerged(c1)&&!submerged(c0))&&Math.abs(groundAt(c1)-groundAt(c0))<12)u.x=nx;}
  u.cooldown=Math.max(0,u.cooldown-dt);
  // Rounds may only be launched inside the engagement window: the native 960 width around the player, kept inside the
  // (possibly zoomed-out) view. Units still spawn beyond the visible edge, but a wider camera does not put more guns in range.
  if(!onScreen(u,engage)){u.burst=0;u.windup=0;u.pending=null;continue;}
  if(u.spotter&&target===player){u.call+=dt;if(u.call>=MF.spotterSeconds){u.call=0;callStrike(s,u,player.x+player.w/2);}}
  if(u.windup>0){
   // Track until the lock, then hold the aim; fire when the wind-up ends.
   if(u.windup>MF.lockAt){u.aimX=target.x+target.w/2;u.aimY=target.y+target.h*.65;if(u.pending==='strafe')u.aimY=groundAt(u.aimX)-4;}
   u.windup=Math.max(0,u.windup-dt*(pinned?SARG.tangleWindup:1)*(gassed?SARG.bladderSlow:1));if(u.windup===0)fire(s,u,target,player);
  }
  else if(u.cooldown===0&&u.burst===0&&!u.pending){startBurst(s,u,target);u.cooldown=d.cooldown;}
  if(u.burst>0){u.gap-=dt;if(u.gap<=0){
   const weapon:Weapon=u.type==='bomber'?'bomb':u.type==='helicopter'&&u.shots>=MF.heliGunBurst?'rocket':'bullet';
   const locked=u.type==='jet'||weapon==='rocket';
   if(locked)launchAt(s,u,weapon,u.aimX,u.aimY);else launch(s,u,weapon,target);
   u.burst--;u.shots++;u.gap=weapon==='rocket'?M.rocketGap:M.burstGap;
   // The helicopter's gun burst ends in a rocket lock.
   if(u.type==='helicopter'&&u.burst===0&&u.shots===MF.heliGunBurst){u.pending='rockets';u.windup=u.windTotal=MF.heliWindup;u.aimX=target.x+target.w/2;u.aimY=target.y+target.h*.65;}
   if(u.type==='helicopter'&&u.burst===0&&u.shots>MF.heliGunBurst)u.shots=0;
  }}
 }
 for(const p of s.projectiles){if(p.dead)continue;const ox=p.x,oy=p.y;p.age+=dt;p.life-=dt;
  if(p.weapon==='artillery'){const t=Math.min(1,p.age/p.flight);p.x=p.startX+(p.targetX-p.startX)*t;p.y=p.startY+(groundAt(p.targetX)-p.startY)*t-Math.sin(t*Math.PI)*170;}
  else {if(p.weapon==='bomb')p.vy+=210*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  // Aerial fire (everything but a lobbed shell) is stopped by a deck over the street, like the street itself: it only reaches what is above the deck.
  const roof=p.weapon==='artillery'?null:coverFn(p.x,oy,p.y),gy=roof===null?groundAt(p.x):Math.min(groundAt(p.x),roof),ey=roof===null?p.y:roof;
  const hitsPlayer=segmentHits(ox,oy,p.x,ey,player,2),hitsBoss=boss&&segmentHits(ox,oy,p.x,ey,boss,2);
  if(p.weapon==='artillery'||p.weapon==='bomb'){
   if(p.y>=gy||p.weapon==='artillery'&&p.age>=p.flight){p.y=gy;detonate(s,p,player,boss);}
  }else if(roof!==null&&p.y>=roof&&!hitsPlayer&&!hitsBoss){p.y=roof;if(p.radius>0)detonate(s,p,player,boss);else{p.dead=true;s.events.push({kind:'cosmetic',x:p.x,y:p.y});}
  }else if(hitsPlayer||hitsBoss||p.y>=groundAt(p.x)){
   if(p.radius>0)detonate(s,p,player,boss);
   else {p.dead=true;if(hitsPlayer){const hy=Math.max(player.y,Math.min(p.y,player.y+player.h));s.events.push({kind:'playerHit',damage:p.damage,strength:0,direction:Math.sign(p.vx)||1,x:Math.max(player.x,Math.min(p.x,player.x+player.w)),y:hy,weapon:p.weapon});}else if(hitsBoss)s.events.push({kind:'cosmetic',x:p.x,y:p.y});}
  }
 }
 s.projectiles=s.projectiles.filter(p=>!p.dead&&p.life>0&&p.x>camera-M.despawnDistance&&p.x<camera+viewW+M.despawnDistance);
 s.units=s.units.filter(u=>u.hp>0&&(NAVAL_UNITS.has(u.type)||u.x>camera-M.despawnDistance&&u.x<camera+viewW+M.despawnDistance)&&(!(u.type==='jet'||u.type==='bomber')||u.x>camera-250&&u.x<camera+viewW+250));
 // Downed aircraft fall, spinning, and crash once on the street (a blast that catches other military).
 for(const w of s.wrecks){w.life-=dt;if(!w.falling)continue;w.life=Math.max(w.life,.5);
  w.vy+=MF.airGravity*dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.angle+=w.spin*dt;
  if(w.y>=groundAt(w.x+w.w/2)-w.h){const g=groundAt(w.x+w.w/2);w.y=g-w.h;w.falling=false;w.vx=0;w.vy=0;w.life=M.wreckSeconds;
   const cx=w.x+w.w/2;s.effects.push({x:cx,y:g-10,radius:MF.crashRadius,life:M.impactSeconds,harmless:true});
   s.events.push({kind:'crash',type:w.type,x:cx,y:g-8,radius:MF.crashRadius});
   blast(s,cx,g-10,MF.crashRadius,MF.crashDamage,w.credit,w.ultimate);}}
 s.wrecks=s.wrecks.filter(w=>w.life>0);
 for(const e of s.effects)e.life-=dt;s.effects=s.effects.filter(e=>e.life>0);
 // Effects are cosmetic; they never resolve damage a second time.
}
