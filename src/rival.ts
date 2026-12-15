// M4 conventional-HP rival: shared temporary moveset so the campaign is playable.
// M5 replaces this with individual kaiju attacks, stages and Ultimate behavior.
import {groundAt} from './terrain.ts';
import {CHUNK,CAMPAIGN as P,CONFIG as C,KAIBAN_BOSS as KB,TLEZCATL_BOSS as TB,BELIAL_BOSS as BB,MYRMEX_BOSS as MB,SARGATHOTH_BOSS as SB,ATOMOTITAN_BOSS as AB,MECHAKAIBAN_BOSS as MKB,EMPIRE as EM} from './config.ts';
import {partHit,solidParts,circleHits} from './hitbox.ts';
import {overlaps,solid,damageBuilding,standing,cutLine,hitCells,cellsLeft} from './rules.ts';import type {Building} from './rules.ts';
import {segmentHits} from './military.ts';import type {Rect} from './military.ts';
export type Rival=Rect&{hp:number,maxHP:number,dead:boolean,face:number,turn:number,cooldown:number,windup:number,attack:'melee'|'ranged'|'shotgun'|'stampede'|'jet'|'lob'|'dive'|'erupt'|'vomit'|'pounce'|'back'|'deluge'|'submerge'|'sting'|'bomb'|'hop'|'swarm'|'line'|'undertow'|'verdant'|'combo'|'stomp'|'butt'|'beam'|'rave',stagger:number,kb:number,shots:{x:number,y:number,vx:number,life:number}[],
 // The Golden Gate finale (src/game.ts): `dormant` = waiting in the fog, untouchable; `hidden` = vanished into the fog (untargetable);
 // `retreats` = at 0 health it retreats instead of falling (`retreating`, then `retreated` once gone, which also sets `dead`); `alpha` = how visible it is.
 dormant?:boolean,hidden?:boolean,retreats?:boolean,retreating?:boolean,retreated?:boolean,alpha?:number,
 // A corrodable finale (PAR card 7, `finale.legs`): `hpFloor` = the health he cannot be driven under yet (the finale sets it while a tower section still stands).
 hpFloor?:number,
 // Kaiban's boss moves (KAIBAN_BOSS): `kaiban` switches them on; `rocks` = Debris Shotgun chunks in flight; `charge` = a Stampede under way
 // (`dir`, px run `ran`, `hit` once it has struck the kaiju); `combo` counts attacks for the pattern, `streak` the barges in a row.
 kaiban?:boolean,rocks?:Rock[],charge?:{dir:number,ran:number,hit:boolean}|null,combo?:number,streak?:number,
 // Tlézcatl's boss moves (TLEZCATL_BOSS): `tlez` switches them on; `flame` = a Flame Jet cone sweeping (origin `mx,my`, `angle` degrees above level, `len` after
 // the first building or the street cut it short, `street` the x where it met the street); `globs` = lava in flight; `pools` = lava pools and fire patches on the
 // street (`y` the surface, `fire` for jet patches); `dive` = a Magma Dive leap under way; `mark` = the x a dive will land on (locked in the crouch); `ring` = the
 // slam's lava ring for drawing; `erupted` = the one Eruption is spent. `combo` counts his attacks for the Dive's rhythm.
 tlez?:boolean,flame?:Flame|null,globs?:Glob[],pools?:Pool[],dive?:{t:number,x0:number,x1:number,y0:number,y1:number}|null,mark?:number,ring?:{x:number,y:number,t:number}|null,erupted?:boolean,burn?:number,
 // The Empire State finale (src/game.ts tickClimbFinale): `perch` = the ledge he stands on (`y` the surface, `x0`..`x1` where he may stand); while set he owns his height (no snapping
 // to the street), never Magma Dives, flames steeply down the wall and his lava lands on the setback below the kaiju.
 // Myrmex (MYRMEX_BOSS) stands on a perch too: a level perch, a roof (`roost` the building) or the AIR (`air`: he glides there, sinking and wing-beating back up).
 perch?:{x0:number,x1:number,y:number,air?:boolean}|null,
 // Belial's boss moves (BELIAL_BOSS): `belial` switches them on; `spew` = an Acid Vomit stream under way (`t` s in, `mark` the x it was aimed at, `angle`, `pts`
 // the arc for drawing, `land` where it ends and `landOn` what it ended on); `leap` = a Pounce or back-pounce in the air; `puddles` = acid on the street; `drops`/`rain` =
 // the Deluge's rain in flight and its schedule; `deluged` = the one Deluge is spent; `kcorr` = corrosion on the KAIJU (`stacks`, `expo` seconds of exposure, `touched` this tick);
 // `press`/`struck` = how long the kaiju has crowded him / whether it landed a hit (they trigger the back-pounce); `backCool` = seconds until he may back-pounce again;
 // `under` = seconds left submerged (flood only, untargetable); `crust` = the crust he stands on (flood only); `ring` is the Pounce's landing ring for drawing.
 belial?:boolean,spew?:Spew|null,leap?:Leap|null,puddles?:Puddle[],drops?:Drop[],rain?:Rain|null,deluged?:boolean,kcorr?:{stacks:number,expo:number,touched:boolean},press?:number,struck?:boolean,backCool?:number,under?:number,crust?:Crust|null,acidTick?:number,
 // Myrmex's boss moves (MYRMEX_BOSS): `myrmex` switches them on; `flight` = a hop, a sting dive or a rise under way; `bombs` = Venom Bombs in flight; `clouds` = his poison
 // clouds; `drones` = his Swarm (and legs-hook) drones, which go for the kaiju only; `swarmed` = the one Swarm is spent; `kpois` = poison on the KAIJU (`stacks`, `t` s until a
 // stack wears off, `tick` s to the next damage tick); `hopT` = seconds on this post; `hopTo` = the post a hop telegraph is aimed at; `roost` = the building whose roof he is on;
 // `markY` = the surface a sting dives onto; `beat` = seconds left of a wing-beat back up (the air); `cloudT`/`legT` = the cloud dose and legs-hook drone timers; `clock` his own time.
 myrmex?:boolean,flight?:Flight|null,bombs?:MBomb[],clouds?:Cloud[],drones?:Drone[],swarmed?:boolean,kpois?:{stacks:number,t:number,tick:number},hopT?:number,hopTo?:MPost|null,roost?:Building|null,markY?:number,beat?:number,cloudT?:number,legT?:number,clock?:number,
 // Sargathoth's boss moves (SARGATHOTH_BOSS): `sarg` switches them on; `sline` = the Kelp Line out (origin, unit direction, `len` of strand, `back` once it
 // retracts, `hit` once it has caught the kaiju); `full` = this Undertow is a full charge; `anchor` = seconds of holdfast left (0 = not anchored), `anchorT` the
 // time since the last, `anchorDmg` the damage taken in this anchoring, `tornCool` the seconds until he may anchor again, `torn`/`anchors` counts (card 7 reads
 // `torn`); `wet` = he stands in water (the game says so through RivalEnv); `verdant` = the Eruption is spent; `snareT` the snare timer and `snareReq` the
 // snares he wants laid this frame (world x; the game lays them, his cap applies); `ktangle` = Tangled on the KAIJU; `bloom` = the eruption's burst, for drawing.
 sarg?:boolean,sline?:SLine|null,full?:boolean,anchor?:number,anchorT?:number,anchorDmg?:number,tornCool?:number,torn?:number,anchors?:number,wet?:boolean,
 verdant?:boolean,snareT?:number,snareReq?:number[],ktangle?:{stacks:number,t:number},bloom?:{x:number,y:number,t:number}|null,
 // Atomotitan's boss moves (ATOMOTITAN_BOSS): `atom` switches them on; `swing` = a combo under way (`n` swings left, `t` to the next); `hop` = a Butt Slam hop in the
 // air; `abeam` = the Fission Beam firing (origin, unit direction, `len` to where it stopped, `t` left, `full` the big one, `hits` the last tick per target); `rave` = Atom
 // Rave firing (`t` left, its beams for drawing); `raved` = the Rave is spent; `plate` = plate charge 0..1; `wave` = the Stomp's shockwave, for drawing; `fed` = a
 // feeder is pouring into his plates this frame (the game says so through RivalEnv; for drawing). `mouthAt`/`raveAt`: where the art puts his jaws and his
 // plates, offsets from the middle of his feet facing right, set by the game from the strips (unset: from his box).
 mouthAt?:[number,number],raveAt?:[number,number],atom?:boolean,swing?:{n:number,t:number}|null,hop?:{t:number,x0:number,x1:number,y0:number,y1:number}|null,abeam?:ABeam|null,rave?:{t:number,beams:{ox:number,oy:number,dx:number,dy:number,len:number}[],hits:Map<object,number>}|null,raved?:boolean,plate?:number,wave?:{x:number,y:number,t:number}|null,fed?:boolean,
 // MechaKaiban's boss moves (MECHAKAIBAN_BOSS, TYO card 6): `mecha` switches them on; `mk` holds his weapons and what's in flight (MKState below).
 mecha?:boolean,mk?:MKState};
export type ABeam={ox:number,oy:number,dx:number,dy:number,len:number,t:number,full:boolean,stop:boolean,hits:Map<object,number>};
export type SLine={x:number,y:number,dx:number,dy:number,len:number,back:boolean,hit:boolean};
// Myrmex: a post he can stand on (`air` = a spot in the sky; `b` = the building whose roof it is); a flight between posts or down onto the street; a bomb; a cloud; a drone.
export type MPost={x0:number,x1:number,y:number,air?:boolean,b?:Building|null};
export type Flight={kind:'hop'|'sting'|'rise',t:number,dur:number,x0:number,y0:number,x1:number,y1:number,arc:number,to:MPost|null};
export type MBomb={x:number,y:number,vx:number,vy:number,floor:number,life:number};
export type Cloud={x:number,y:number,r:number,life:number,max:number,vx:number};
export type Drone={x:number,y:number,vx:number,vy:number,life:number,sting:number,seed:number};
export type Spew={t:number,mark:number,angle:number,pts:[number,number][],land:[number,number]|null,landOn:'street'|'wall'|'kaiju'|'crust'|null,tick:number,hit:boolean};
export type Leap={kind:'pounce'|'back',t:number,dur:number,x0:number,x1:number,y0:number,y1:number,height:number,crust:Crust|null};
export type Puddle={x:number,w:number,y:number,life:number,max:number};
export type Drop={x:number,y:number,vy:number,size:number};
export type Rain={t:number,queue:{t:number,x:number}[],spawned:number};
// A solid crust of cooled lava floating on the acid flood (card 7 owns them): `x`..`x+w` wide, its top at `y`; `dissolved` once Belial's vomit has eaten it.
export type Crust={x:number,w:number,y:number,dissolved?:boolean};
// What the world hands tickRival: `burnOff` = Tlezcatl's fire is on the kaiju right now (corrosion fades faster); `flood` = the acid flood's surface and crusts, only on a `finale.flood` level.
// Myrmex: `perches` = the level's own high points (a finale's ledges; he hops between them instead of roofs); `leg` = the tower section the kaiju is corroding (card 7's
// `finale.legs` only; null when the kaiju is not at one).
export type RivalEnv={burnOff?:boolean,flood?:{surface:number,crusts:Crust[]}|null,perches?:{x0:number,x1:number,y:number}[]|null,leg?:{x0:number,x1:number}|null,
 // Myrmex's hover floor (the Tour Eiffel finale): the surface his air posts hang over at x, in place of the street. Unset = the street.
 floor?:((x:number)=>number)|null,
 // Sargathoth: he stands in water (he anchors, and heals while anchored).
 wet?:boolean,
 // Atomotitan (HKG card 9's feeders): plate charge poured in per second by a live feeder, and whether the finale has unlocked Atom Rave (its last phase).
 feed?:number,raveReady?:boolean};
export type Flame={t:number,tick:number,mx:number,my:number,angle:number,len:number,street:number|null,hit:boolean};
export type Glob={x:number,y:number,vx:number,vy:number,grav:number,floor:number,damage:number,size:number,pool:number,poolSeconds:number,life:number};
export type Pool={x:number,w:number,y:number,life:number,max:number,damage:number,fire?:boolean};
export type Rock={x:number,y:number,vx:number,vy:number,life:number};
export function createRival(worldWidth:number,city:number,boss=''):Rival{const hp=P.bossHP*(1+city*.1)*(boss==='Belial'?BB.hpScale:boss==='Myrmex'?MB.hpScale:boss==='Sargathoth'?SB.hpScale:boss==='Atomotitan'&&atomKit?AB.hpScale:boss==='MechaKaiban'?MKB.hpScale:1);return {x:worldWidth-250,y:groundAt(worldWidth-250+P.bossWidth/2)-P.bossHeight,w:P.bossWidth,h:P.bossHeight,hp,maxHP:hp,dead:false,face:-1,turn:0,cooldown:1.5,windup:0,attack:'melee',stagger:0,kb:0,shots:[],...(boss==='Kaiban'?{kaiban:true,rocks:[],charge:null,combo:0,streak:0}:{}),...(boss==='Tlézcatl'?{tlez:true,flame:null,globs:[],pools:[],dive:null,ring:null,combo:0,erupted:false}:{}),...(boss==='Sargathoth'?{sarg:true,sline:null,full:false,anchor:0,anchorT:0,anchorDmg:0,tornCool:0,torn:0,anchors:0,verdant:false,snareT:0,snareReq:[],ktangle:{stacks:0,t:0},bloom:null,combo:0}:{}),...(boss==='Belial'?{belial:true,spew:null,leap:null,puddles:[],drops:[],rain:null,ring:null,combo:0,deluged:false,kcorr:{stacks:0,expo:0,touched:false},press:0,struck:false,backCool:0,under:0,crust:null,acidTick:0}:{}),...(boss==='MechaKaiban'?{mecha:true,mk:mkBossState(),combo:0}:{}),...(boss==='Atomotitan'&&atomKit?{atom:true,swing:null,hop:null,abeam:null,rave:null,raved:false,plate:0,wave:null,combo:0}:{}),...(boss==='Myrmex'?{myrmex:true,perch:null,flight:null,bombs:[],clouds:[],drones:[],swarmed:false,kpois:{stacks:0,t:0,tick:0},hopT:0,hopTo:null,roost:null,beat:0,cloudT:0,legT:0,clock:0}:{})};}
function clearKaiban(r:Rival){if(r.kaiban){r.rocks=[];r.charge=null;}if(r.tlez){r.flame=null;r.globs=[];r.pools=[];r.dive=null;r.ring=null;}if(r.belial){if(r.leap||r.under)r.y=groundAt(r.x+r.w/2)-r.h;r.spew=null;r.leap=null;r.puddles=[];r.drops=[];r.rain=null;r.ring=null;r.under=0;r.crust=null;r.press=0;r.struck=false;r.kcorr={stacks:0,expo:0,touched:false};}
 if(r.sarg){r.sline=null;r.anchor=0;r.anchorDmg=0;r.snareReq=[];r.ktangle={stacks:0,t:0};r.bloom=null;}
 if(r.mecha&&r.mk){if(r.mk.fly)r.y=groundAt(r.x+r.w/2)-r.h;Object.assign(r.mk,{fly:null,punch:null,check:null,burst:null,cannon:null,tracers:[],missiles:[]});}
 if(r.atom){if(r.hop)r.y=groundAt(r.x+r.w/2)-r.h;r.swing=null;r.hop=null;r.abeam=null;r.rave=null;r.wave=null;}
 if(r.myrmex){r.flight=null;r.bombs=[];r.clouds=[];r.drones=[];r.hopTo=null;r.beat=0;r.cloudT=0;r.kpois={stacks:0,t:0,tick:0};if(r.dead){r.perch=null;r.roost=null;r.y=groundAt(r.x+r.w/2)-r.h;}}}
const erupting=(r:Rival)=>!!r.tlez&&r.attack==='erupt'&&r.windup>0;
export function hitRival(r:Rival,damage:number,source='player',strength=0,direction=1){if(r.dead||r.retreating||r.dormant||r.hidden||(r.under??0)>0||source!=='player'||damage<=0)return 0;
 const anchored=!!r.sarg&&(r.anchor??0)>0;if(anchored)damage*=1-SB.holdfastResistance;if(r.mecha&&(r.mk?.vent??0)>0)damage*=MKB.ventVuln;const actual=Math.min(r.hp-Math.min(r.hp,r.hpFloor??0),damage);if(actual<=0)return 0;r.hp-=actual;if(r.belial)r.struck=true;if(r.hp<=0&&r.retreats){r.hp=0;r.retreating=true;r.windup=0;r.shots=[];r.kb=0;clearKaiban(r);}else if(r.hp<=0){r.dead=true;r.windup=0;r.shots=[];r.kb=0;clearKaiban(r);}else if(erupting(r)){if(strength>=TB.eruptBreak){r.windup=0;r.stagger=Math.max(r.stagger,TB.eruptStagger);r.cooldown=TB.eruptStagger+TB.eruptCooldown;r.kb=direction*strength*.4;}}
 else if(r.belial&&r.attack==='deluge'&&r.windup>0){if(strength>=BB.delugeBreak){r.windup=0;r.stagger=Math.max(r.stagger,BB.delugeStagger);r.cooldown=BB.delugeStagger+BB.delugeCooldown;r.kb=direction*strength*.4;}}
 else if(r.atom&&r.attack==='rave'&&r.windup>0){if(strength>=AB.raveBreak){r.windup=0;r.stagger=Math.max(r.stagger,AB.raveStagger);r.cooldown=AB.raveStagger+1;}}
 else if(r.sarg&&r.attack==='verdant'&&r.windup>0&&strength>=SB.eruptBreak){r.windup=0;r.stagger=Math.max(r.stagger,SB.eruptStagger);r.cooldown=SB.eruptStagger+1;}
 else if(anchored){r.anchorDmg=(r.anchorDmg??0)+actual;if(r.anchorDmg>=SB.holdfastBreak)tearHoldfast(r);}
 else if(r.myrmex&&r.attack==='swarm'&&r.windup>0){if(strength>=MB.swarmBreak){r.windup=0;r.stagger=Math.max(r.stagger,MB.swarmStagger);r.cooldown=MB.swarmStagger+MB.swarmCooldown;}}
 else if(strength>=150&&!(r.mecha&&((r.attack==='beam'&&r.windup>0)||r.mk?.fly||r.mk?.check||r.mk?.cannon))&&!r.charge&&!r.flame&&!r.dive&&!r.leap&&!r.spew&&!r.flight&&!r.hop&&!r.abeam&&!r.rave){r.stagger=Math.max(r.stagger,.3);r.windup=0;r.kb=direction*strength*.4;}return actual;}
export function tickRival(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv={}){
 const hits:{damage:number,strength:number,direction:number}[]=[];if(r.dead||r.retreating)return hits;
 const desired=player.x+player.w/2>=r.x+r.w/2?1:-1;
 // Belial: how long the kaiju has crowded him (within claw range), reset once it backs off.
 if(r.belial){r.backCool=Math.max(0,(r.backCool??0)-dt);if(Math.abs(player.x+player.w/2-r.x-r.w/2)<P.bossRange+r.w){r.press=(r.press??0)+dt;}else{r.press=0;r.struck=false;}}
 // Kaiban locks his facing for a Stampede (the bellow shows the lane, the charge runs down it).
 if(r.charge||r.flame||r.dive||(r.attack==='stampede'&&r.windup>0)||(r.tlez&&r.attack!=='melee'&&r.windup>0)||r.spew||r.leap||r.flight||((r.belial||r.myrmex||r.sarg||r.atom)&&r.attack!=='melee'&&r.windup>0)||r.sline||r.hop||r.abeam||r.rave||r.swing||(r.mecha&&(r.windup>0||!!r.mk?.check||!!r.mk?.cannon||!!r.mk?.punch))){r.turn=0;}
 else if(desired!==r.face){r.turn+=dt;if(r.turn>=P.bossTurnDelay){r.face=desired;r.turn=0;}}else r.turn=0;
 r.cooldown=Math.max(0,r.cooldown-dt);r.stagger=Math.max(0,r.stagger-dt);
 if(r.myrmex){tickMyrmex(r,dt,player,worldWidth,buildings,env,hits);return hits;}
 if(r.sarg){tickSarg(r,dt,player,worldWidth,env,hits);return hits;}
 if(r.atom){tickAtom(r,dt,player,worldWidth,buildings,env,hits);return hits;}
 if(r.mecha){tickMechaBoss(r,dt,player,worldWidth,buildings,hits);return hits;}
 if(r.belial&&!r.leap&&(r.under??0)<=0)r.y=standY(r,env);
 if(r.stagger<=0){
 if(r.windup>0){r.windup=Math.max(0,r.windup-dt);if(r.windup===0){
 if(r.attack==='melee'){const box={x:r.face===1?r.x+r.w:r.x-P.bossRange,y:r.y,w:P.bossRange,h:r.h};if(overlaps(box,player))hits.push({damage:P.bossMeleeDamage,strength:P.bossKnockback,direction:r.face});}
 else if(r.attack==='shotgun')fanRocks(r);
 else if(r.attack==='stampede')r.charge={dir:r.face,ran:0,hit:false};
 else if(r.attack==='jet')r.flame={t:0,tick:0,mx:0,my:0,angle:TB.jetUp,len:0,street:null,hit:false};
 else if(r.attack==='lob')lobGlobs(r,player,worldWidth,buildings);
 else if(r.attack==='dive')r.dive={t:0,x0:r.x,x1:diveLanding(r,worldWidth),y0:r.y,y1:diveFloor(r,diveLanding(r,worldWidth))};
 else if(r.attack==='erupt')eruptBurst(r,worldWidth,buildings);
 else if(r.belial&&r.attack==='vomit')r.spew={t:0,mark:r.mark??player.x+player.w/2,angle:vomitAngle(r,r.mark??player.x+player.w/2,env),pts:[],land:null,landOn:null,tick:0,hit:false};
 else if(r.belial&&(r.attack==='pounce'||r.attack==='back'))startLeap(r,player,worldWidth,buildings,env);
 else if(r.belial&&r.attack==='deluge')startDeluge(r);
 else if(r.belial&&r.attack==='submerge')r.under=BB.diveUnder;
 else if(r.shots.length<P.bossShotCap)r.shots.push({x:r.x+r.w/2,y:r.y+r.h*.6,vx:r.face*P.bossShotSpeed,life:P.bossShotLife});
 r.cooldown=r.belial&&r.attack!=='melee'?0:r.attack==='melee'?P.bossMeleeCooldown:r.attack==='shotgun'?KB.shotgunCooldown:r.attack==='stampede'?0:r.attack==='lob'?TB.lobCooldown:r.attack==='jet'||r.attack==='dive'?0:r.attack==='erupt'?TB.eruptRecover+TB.eruptCooldown:P.bossRangedCooldown;
 if(r.attack==='erupt')r.stagger=TB.eruptRecover;
 if(r.attack==='deluge'&&r.belial)r.stagger=BB.delugeSpout+BB.delugeRecover,r.cooldown=r.stagger+BB.delugeCooldown;
 }}else if(r.charge){stampede(r,dt,player,worldWidth,buildings,hits);}
 else if(r.flame){tickFlame(r,dt,player,worldWidth,buildings,hits);}
 else if(r.dive){tickDive(r,dt,player,hits);}
 else if(r.leap){tickLeap(r,dt,player,env,hits);}
 else if(r.spew){tickSpew(r,dt,player,worldWidth,buildings,env,hits);}
 else if(r.under){tickUnder(r,dt,player,worldWidth,env,hits);}
 else{
 const distance=Math.abs(player.x+player.w/2-r.x-r.w/2);
 // Belial closes only to `hold` px and walks away inside `kite` px (a kiter); with a wall, building or the world's edge behind him he stays put and fights.
 const kiting=!!r.belial&&distance<BB.kite;let nx=r.x+(r.belial?(kiting?-desired*BB.speed*BB.kiteSpeed*dt:distance>BB.hold?r.face*BB.speed*dt:0):distance>P.bossRange+r.w*.5?r.face*(r.kaiban?KB.speed:r.tlez?TB.speed:P.bossSpeed)*dt:0)+r.kb*dt;
 if(kiting&&(nx<BB.edge||nx>worldWidth-r.w-BB.edge||buildings.some(b=>solid(b)&&partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true))))nx=r.x+r.kb*dt;
 if(!r.perch&&!kiting)for(const b of buildings){const p=solid(b)?partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true):null;if(!p)continue;
 nx=r.face>0?p.x-r.w:p.x+p.w;if(r.cooldown===0){damageBuilding(b,95,'impact');r.cooldown=1;}break;
 }
 if(overlaps({x:nx,y:r.y,w:r.w,h:r.h},player))nx=r.face>0?player.x-r.w:player.x+player.w;
 if(r.perch){r.x=Math.max(r.perch.x0,Math.min(r.perch.x1-r.w,nx));r.y=r.perch.y-r.h;}else{r.x=Math.max(0,Math.min(worldWidth-r.w,nx));r.y=r.belial?standY(r,env):groundAt(r.x+r.w/2)-r.h;}
 if(r.cooldown===0){
  if(r.tlez){const n=r.combo=(r.combo??0)+1,close=distance<P.bossRange+r.w,frac=r.hp/r.maxHP;
   // On a ledge the gap to the kaiju matters: well below him is a flame down the wall (close in) or a lob onto the setback it stands on.
   const gap=r.perch?player.y+player.h-feet(r):0,below=gap>140,above=gap<-140;
   const move:Rival['attack']=!r.erupted&&frac<TB.eruptBelow?'erupt':!r.perch&&frac<TB.diveBelow&&n%TB.diveEvery===0?'dive':below?(gap<=260&&distance<=200?'jet':'lob'):above?'lob':close?'melee':distance>=TB.far?'lob':'jet';
   if(move==='erupt')r.erupted=true;if(move==='dive')r.mark=Math.max(0,Math.min(worldWidth,player.x+player.w/2));
   r.attack=move;r.windup=move==='melee'?P.bossTelegraph:move==='jet'?TB.jetTelegraph:move==='lob'?TB.lobTelegraph:move==='dive'?TB.diveTelegraph:TB.eruptCharge;}
  else if(r.belial){const n=r.combo=(r.combo??0)+1,close=distance<P.bossRange+r.w,frac=r.hp/r.maxHP,fl=env.flood,crust=fl?crustTarget(r,fl.crusts):null;
   const move:Rival['attack']=!r.deluged&&frac<BB.delugeBelow?'deluge':close?((r.press??0)>=BB.pressSeconds||r.struck)&&!(r.backCool??0)&&roomBehind(r,player,worldWidth,buildings)?'back':'melee':fl&&n%BB.diveEvery===0?'submerge':crust&&n%BB.crustEvery===0?'pounce':distance>=BB.far||(frac<BB.pounceBelow&&n%BB.pounceEvery===0)?'pounce':'vomit';
   beginBelial(r,move,player,crust);}
  else if(r.kaiban){const n=r.combo=(r.combo??0)+1,close=distance<P.bossRange+r.w;
   const move:'melee'|'shotgun'|'stampede'=close?((r.streak??0)>=KB.meleeStreak?'stampede':'melee'):distance>=KB.far?'stampede':n%3===0?'stampede':'shotgun';
   r.streak=move==='melee'?(r.streak??0)+1:0;r.attack=move;r.windup=move==='melee'?P.bossTelegraph:move==='shotgun'?KB.shotgunTelegraph:KB.stampedeTelegraph;}
  else{r.attack=distance<P.bossRange+r.w?'melee':'ranged';r.windup=P.bossTelegraph;}}
 }}
 r.kb*=Math.exp(-8*dt);
 for(const p of r.shots){const old=p.x;p.x+=p.vx*dt;p.life-=dt;if(segmentHits(old,p.y,p.x,p.y,player,3)){hits.push({damage:P.bossShotDamage,strength:0,direction:Math.sign(p.vx)});p.life=0;}}
 r.shots=r.shots.filter(p=>p.life>0&&p.x>=0&&p.x<worldWidth);
 if(r.rocks?.length)tickRocks(r,dt,player,worldWidth,buildings,hits);
 if(r.tlez)tickLava(r,dt,player,worldWidth,buildings,hits);
 if(r.belial)tickAcid(r,dt,player,worldWidth,buildings,env,hits);return hits;
}
// Debris Shotgun: a fan of chunks off the tusks, flat ones fast, high ones lobbed (the player's version, thrown the other way).
function fanRocks(r:Rival){const n=KB.rocks,[a0,a1]=KB.rockAngle,[v0,v1]=KB.rockSpeed;r.rocks??=[];if(r.rocks.length+n>KB.rockCap)return;
 for(let i=0;i<n;i++){const t=n>1?i/(n-1):0,a=(a0+(a1-a0)*t)*Math.PI/180,v=v1+(v0-v1)*t;
  r.rocks.push({x:r.x+r.w/2+r.face*r.w*.45,y:r.y+r.h*.6,vx:r.face*Math.cos(a)*v,vy:-Math.sin(a)*v,life:KB.rockLife});}}
// Each chunk stops on the first thing it meets: the kaiju, a building, or the street.
function tickRocks(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:{damage:number,strength:number,direction:number}[]){
 const s=KB.rockSize;
 for(const k of r.rocks!){k.vy+=KB.rockGravity*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.life-=dt;const box={x:k.x-s/2,y:k.y-s/2,w:s,h:s};
  if(overlaps(box,player)){hits.push({damage:KB.rockDamage,strength:KB.rockKnock,direction:Math.sign(k.vx)||1});k.life=0;continue;}
  for(const b of buildings)if(solid(b)&&partHit(b,box,true)){damageBuilding(b,KB.rockDamage*3,'impact');k.life=0;break;}
  if(k.y>=groundAt(k.x))k.life=0;}
 r.rocks=r.rocks!.filter(k=>k.life>0&&k.x>=0&&k.x<worldWidth);}
// Stampede: head down down the locked lane. One hit on the kaiju, every ordinary building in the way is flattened; towers and landmarks
// stop him. It cannot be staggered (see hitRival); afterwards he stands winded for stampedeRecover seconds.
function stampede(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:{damage:number,strength:number,direction:number}[]){
 const c=r.charge!,step=KB.stampedeSpeed*dt;let nx=Math.max(0,Math.min(worldWidth-r.w,r.x+c.dir*step)),stopped=nx===r.x;
 for(const b of buildings){if(!solid(b)||!partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true))continue;
  if(b.landmark||b.deco==='btower'){const p=partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true)!;nx=c.dir>0?p.x-r.w:p.x+p.w;stopped=true;break;}
  damageBuilding(b,b.hpNow,'impact');}
 c.ran+=Math.abs(nx-r.x);r.x=nx;r.y=groundAt(r.x+r.w/2)-r.h;
 if(!c.hit&&overlaps({x:r.x,y:r.y,w:r.w,h:r.h},player)){c.hit=true;hits.push({damage:KB.stampedeDamage,strength:KB.stampedeKnock,direction:c.dir});}
 if(stopped||c.ran>=KB.stampedeReach){r.charge=null;r.stagger=KB.stampedeRecover;r.cooldown=KB.stampedeRecover+.8;r.face=desiredFace(r,player);}
}
const desiredFace=(r:Rival,player:Rect)=>player.x+player.w/2>=r.x+r.w/2?1:-1;

// ---- Tlézcatl's kit (TLEZCATL_BOSS). Everything is measured from his own feet (`r.y+r.h`), so it works on the street or any roof he stands on.
type Hit={damage:number,strength:number,direction:number};
const feet=(r:Rival)=>r.y+r.h,mouth=(r:Rival)=>({x:r.x+r.w/2+r.face*r.w*.45,y:r.y+r.h*.32}),lerp=(a:number,b:number,k:number)=>a+(b-a)*k;
// Flame Jet: the cone's centre line is walked out from the jaws until a building or the street stops it.
function tickFlame(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:Hit[]){
 const f=r.flame!;f.t+=dt;const k=Math.min(1,f.t/(TB.jetSweep*.7)),m=mouth(r);f.mx=m.x;f.my=m.y;f.angle=lerp(r.perch?EM.jetUp:TB.jetUp,r.perch?EM.jetDown:TB.jetDown,k);
 const a=f.angle*Math.PI/180,dx=r.face*Math.cos(a),dy=-Math.sin(a);let len=TB.jetRange,hitB:Building|null=null,hitP:{x:number,y:number}|null=null,roof:number|null=null;f.street=null;
 for(let d=0;d<=TB.jetRange;d+=6){const x=f.mx+dx*d,y=f.my+dy*d;
  if(x<0||x>worldWidth){len=d;break;}
  if(y>=groundAt(x)){len=d;f.street=x;break;}
  const b=buildings.find(b=>solid(b)&&partHit(b,{x:x-2,y:y-2,w:4,h:4},true));if(b){len=d;hitB=b;hitP={x,y};const q=partHit(b,{x:x-2,y:y-2,w:4,h:4},true)!;if(r.perch&&y-q.y<=14)roof=q.y;break;}}
 f.len=len;f.tick-=dt;
 while(f.tick<=0&&f.t<TB.jetSweep+TB.jetTick){f.tick+=TB.jetTick;
  if(coneHits(f,r.face,player)){hits.push({damage:TB.jetDamage,strength:f.hit?0:TB.jetKnock,direction:r.face});f.hit=true;}
  if(hitB)damageBuilding(hitB,TB.jetBuilding,'impact');
  // Flame washing a ledge leaves fire patches on it, as it does on the street.
  if(roof!==null&&hitP){const half=lerp(TB.jetWidth[0],TB.jetWidth[1],len/TB.jetRange);for(let x=Math.floor((hitP.x-half)/TB.fireCell)*TB.fireCell;x<=hitP.x+half;x+=TB.fireCell)firePatch(r,x,roof);}
  if(f.street!==null){const half=lerp(TB.jetWidth[0],TB.jetWidth[1],len/TB.jetRange);
   for(let x=Math.floor((f.street-half)/TB.fireCell)*TB.fireCell;x<=f.street+half;x+=TB.fireCell)firePatch(r,x,groundAt(x+TB.fireCell/2));}}
 if(f.t>=TB.jetSweep){r.flame=null;r.stagger=TB.jetRecover;r.cooldown=TB.jetRecover+TB.jetCooldown;r.face=player.x+player.w/2>=r.x+r.w/2?1:-1;}
}
// The cone widens from jetWidth[0] at the jaws to jetWidth[1] at its tip; checked as boxes marched along its centre line.
function coneHits(f:Flame,face:number,box:Rect){const a=f.angle*Math.PI/180,dx=face*Math.cos(a),dy=-Math.sin(a);
 for(let d=0;d<=f.len;d+=8){const w=lerp(TB.jetWidth[0],TB.jetWidth[1],d/TB.jetRange);if(overlaps({x:f.mx+dx*d-w,y:f.my+dy*d-w,w:w*2,h:w*2},box))return true;}return false;}
// Cones of the flame that is live, for the drawing and the tests: the same boxes the hit check uses.
export function flameBoxes(r:Rival):Rect[]{const f=r.flame;if(!f)return [];const a=f.angle*Math.PI/180,dx=r.face*Math.cos(a),dy=-Math.sin(a),out:Rect[]=[];
 for(let d=0;d<=f.len;d+=8){const w=lerp(TB.jetWidth[0],TB.jetWidth[1],d/TB.jetRange);out.push({x:f.mx+dx*d-w,y:f.my+dy*d-w,w:w*2,h:w*2});}return out;}
function addPool(r:Rival,p:Pool){const ps=r.pools!;ps.push(p);if(ps.length>TB.poolCap)ps.splice(ps.indexOf(ps.reduce((m,q)=>q.life<m.life?q:m)),1);}
// Fire patches: one per cell, topped back up while the flame keeps washing it; at most fireCap of them.
function firePatch(r:Rival,x:number,y:number){const old=r.pools!.find(p=>p.fire&&p.x===x);if(old){old.life=old.max;return;}
 const fires=r.pools!.filter(p=>p.fire);if(fires.length>=TB.fireCap)r.pools!.splice(r.pools!.indexOf(fires.reduce((m,q)=>q.life<m.life?q:m)),1);
 r.pools!.push({x,w:TB.fireCell,y,life:TB.fireSeconds,max:TB.fireSeconds,damage:TB.fireDamage,fire:true});}
// Lava globs: ballistic, stop on the first thing they fall onto (never on the way up). `floor` is the surface they were aimed at.
function launch(r:Rival,x0:number,y0:number,land:number,floor:number,T:number,g:number,damage:number,pool:number,seconds:number){
 // From a ledge the arc rises EM.lobApex above the jaws first (and takes as long as that needs), so it clears the lip of his own ledge on the way to the setback below.
 if(r.perch){const vy=-Math.sqrt(2*g*EM.lobApex),t=(-vy+Math.sqrt(vy*vy+2*g*Math.max(0,floor-2-y0)))/g;r.globs!.push({x:x0,y:y0,vx:(land-x0)/t,vy,grav:g,floor,damage,size:TB.lobSize,pool,poolSeconds:seconds,life:t+1});return;}
 r.globs!.push({x:x0,y:y0,vx:(land-x0)/T,vy:(floor-2-y0-.5*g*T*T)/T,grav:g,floor,damage,size:TB.lobSize,pool,poolSeconds:seconds,life:T+1});}
// From a ledge the globs fall onto the highest roof under the landing spot that is below the jaws (a lower setback), else the street.
export function surfaceBelow(buildings:Building[],x:number,y:number){let s=groundAt(x);for(const b of buildings)if(solid(b))for(const p of solidParts(b))if(x>=p.x&&x<=p.x+p.w&&p.y>=y&&p.y<s)s=p.y;return s;}
const landFloor=(r:Rival,buildings:Building[],x:number,y:number)=>r.perch?surfaceBelow(buildings,x,y):groundAt(x);
// A magma pool put down by the finale (the wake's split street): burns like any pool of his.
export function lavaPool(r:Rival,x:number,w:number,y:number,seconds:number,damage=TB.lobPoolDamage){r.pools??=[];addPool(r,{x,w,y,life:seconds,max:seconds,damage});}
function lobGlobs(r:Rival,player:Rect,worldWidth:number,buildings:Building[]){const m=mouth(r),n=TB.lobs,cx=player.x+player.w/2;
 for(let i=0;i<n;i++){const land=Math.max(0,Math.min(worldWidth,cx+(i-(n-1)/2)*TB.lobSpread)),T=lerp(TB.lobFlight[0],TB.lobFlight[1],n>1?i/(n-1):0);
  launch(r,m.x,m.y,land,landFloor(r,buildings,land,m.y),T,TB.lobGravity,TB.lobDamage,TB.lobPool,TB.lobPoolSeconds);}}
// Eruption: a burst of globs out of his middle onto random spots either side, each leaving a pool.
function eruptBurst(r:Rival,worldWidth:number,buildings:Building[]){const cx=r.x+r.w/2,cy=r.y+r.h*.4;
 for(let i=0;i<TB.eruptGlobs;i++){const land=Math.max(0,Math.min(worldWidth,cx+(Math.random()*2-1)*TB.eruptRange)),T=lerp(TB.eruptFlight[0],TB.eruptFlight[1],Math.random());
  launch(r,cx,cy,land,landFloor(r,buildings,land,cy),T,TB.eruptGravity,TB.eruptGlobDamage,TB.eruptPool,TB.eruptPoolSeconds);}}
// Magma Dive: lands where the kaiju stood when the crouch began, at most diveRange away; on a roof he stays at his own height.
const diveLanding=(r:Rival,worldWidth:number)=>{const c=Math.max(r.x+r.w/2-TB.diveRange,Math.min(r.x+r.w/2+TB.diveRange,r.mark??r.x+r.w/2));return Math.max(0,Math.min(worldWidth-r.w,c-r.w/2));};
const diveFloor=(r:Rival,x:number)=>feet(r)<groundAt(r.x+r.w/2)-2?r.y:groundAt(x+r.w/2)-r.h;
function tickDive(r:Rival,dt:number,player:Rect,hits:Hit[]){
 const d=r.dive!;d.t+=dt;const k=Math.min(1,d.t/TB.diveFlight);r.x=lerp(d.x0,d.x1,k);r.y=lerp(d.y0,d.y1,k)-4*TB.diveHeight*k*(1-k);if(k<1)return;
 r.dive=null;r.y=d.y1;r.face=player.x+player.w/2>=r.x+r.w/2?1:-1;r.stagger=TB.diveRecover;r.cooldown=TB.diveRecover+TB.diveCooldown;
 const cx=r.x+r.w/2,fy=feet(r),pcx=player.x+player.w/2;r.ring={x:cx,y:fy,t:0};
 // The slam hurts anyone close to the street; a kaiju that jumped it clears it.
 if(Math.abs(pcx-cx)<=TB.diveRadius+player.w/2&&player.y+player.h>fy-60)hits.push({damage:TB.diveDamage,strength:TB.diveKnock,direction:pcx>=cx?1:-1});
 addPool(r,{x:cx-TB.divePool/2,w:TB.divePool,y:fy,life:TB.lobPoolSeconds,max:TB.lobPoolSeconds,damage:TB.lobPoolDamage});
 // The ring: diveGlobs globs both ways, flat and fast to high and slow, each splashing a small pool where it reaches the surface.
 const n=Math.max(1,Math.floor(TB.diveGlobs/2)),[a0,a1]=TB.diveGlobAngle,[v0,v1]=TB.diveGlobSpeed;
 for(const dir of [-1,1])for(let i=0;i<n;i++){const t=n>1?i/(n-1):0,a=lerp(a0,a1,t)*Math.PI/180,v=lerp(v1,v0,t);
  r.globs!.push({x:cx,y:fy-10,vx:dir*Math.cos(a)*v,vy:-Math.sin(a)*v,grav:1100,floor:fy,damage:TB.diveGlobDamage,size:TB.lobSize-2,pool:TB.lobPool*.6,poolSeconds:TB.lobPoolSeconds,life:3});}
}
// Globs in flight and pools underfoot, every tick whatever he is doing.
function tickLava(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:Hit[]){
 if(r.ring){r.ring.t+=dt;if(r.ring.t>.6)r.ring=null;}
 for(const g of r.globs!){g.vy+=g.grav*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.life-=dt;if(g.vy<=0)continue;const box={x:g.x-g.size/2,y:g.y-g.size/2,w:g.size,h:g.size};
  if(overlaps(box,player)){hits.push({damage:g.damage,strength:TB.lobKnock,direction:Math.sign(g.vx)||1});g.life=0;continue;}
  // A glob that meets the roof it was aimed at (a lower setback) splashes there; anything else it meets is a wall.
  const wall=buildings.find(b=>solid(b)&&partHit(b,box,true));
  if(wall){const q=partHit(wall,box,true)!;g.life=0;if(Math.abs(q.y-g.floor)<=8)addPool(r,{x:g.x-g.pool/2,w:g.pool,y:g.floor,life:g.poolSeconds,max:g.poolSeconds,damage:TB.lobPoolDamage});else damageBuilding(wall,g.damage*2,'impact');continue;}
  if(g.y>=g.floor-2){g.life=0;addPool(r,{x:g.x-g.pool/2,w:g.pool,y:g.floor,life:g.poolSeconds,max:g.poolSeconds,damage:TB.lobPoolDamage});}}
 r.globs=r.globs!.filter(g=>g.life>0&&g.x>=0&&g.x<worldWidth);
 // However many pools and patches the kaiju stands across, it burns once per fireTick (for the worst of them), not once each.
 r.burn=Math.max(0,(r.burn??0)-dt);let worst=0;
 for(const p of r.pools!){p.life-=dt;const h=p.fire?TB.fireHeight:16;if(overlaps({x:p.x,y:p.y-h,w:p.w,h:h+2},player))worst=Math.max(worst,p.damage);}
 if(worst>0&&r.burn===0){r.burn=TB.fireTick;hits.push({damage:worst,strength:0,direction:1});}
 r.pools=r.pools!.filter(p=>p.life>0);
}

// ---- Belial's kit (BELIAL_BOSS). Positions are measured from his feet; a flood level hands in `env.flood` (its crusts are floors he may stand on).
// The ground under `x` for a body that is standing at `feet`: a live crust there if he is on it (or landing on it), else the street.
const crustAt=(crusts:Crust[]|undefined,cx:number)=>crusts?.find(c=>!c.dissolved&&cx>=c.x&&cx<=c.x+c.w)??null;
// His standing height: on his crust (it rides the flood's surface) until it dissolves, sinks or he walks off it; the street otherwise.
// Over flooded ground (a `finale.flood` level) he swims: the acid's surface is the top of the world to him, his feet BB.swim under it, so he fights at the kaiju's height and not down on the bed.
const topAt=(x:number,env:RivalEnv)=>{const f=env.flood;return f&&groundAt(x)>f.surface?f.surface:groundAt(x);};
const floorAt=(x:number,env:RivalEnv)=>{const f=env.flood;return f&&groundAt(x)>f.surface?f.surface+BB.swim:groundAt(x);};
function standY(r:Rival,env:RivalEnv){const cx=r.x+r.w/2,c=r.crust;if(c&&!c.dissolved&&env.flood?.crusts.includes(c)&&cx>=c.x&&cx<=c.x+c.w)return c.y-r.h;r.crust=null;return floorAt(cx,env)-r.h;}
// Where a leap would land him: on a crust there, else on the street.
function landing(env:RivalEnv,x:number,w:number):{y:number,crust:Crust|null}{const c=crustAt(env.flood?.crusts,x+w/2);return {y:c?c.y:floorAt(x+w/2,env),crust:c};}
// The nearest crust within pounce range that he is not already standing on (the flood's stepping stones).
function crustTarget(r:Rival,crusts:Crust[]){const cx=r.x+r.w/2;let best:Crust|null=null,d=BB.pounceRange;
 for(const c of crusts)if(!c.dissolved&&c!==r.crust){const k=Math.abs(c.x+c.w/2-cx);if(k<=d){d=k;best=c;}}return best;}
// Room to leap away: BB.backLeap px behind him (away from the kaiju), clear of the world's edge and any solid building.
function roomBehind(r:Rival,player:Rect,worldWidth:number,buildings:Building[]){const a=player.x+player.w/2>=r.x+r.w/2?-1:1,x1=r.x+a*BB.backLeap;
 if(x1<BB.edge||x1>worldWidth-r.w-BB.edge)return false;const x0=Math.min(r.x,x1),x2=Math.max(r.x,x1)+r.w;
 return !buildings.some(b=>solid(b)&&partHit(b,{x:x0,y:r.y,w:x2-x0,h:r.h},true));}
// Starts a move's telegraph (also the debug hook's way in): `mark` is where the kaiju stood (or the crust being pounced onto).
export function beginBelial(r:Rival,move:Rival['attack'],player:Rect,crust:Crust|null=null){
 const pcx=player.x+player.w/2;r.attack=move;
 if(move==='deluge')r.deluged=true;
 if(move==='back'){r.press=0;r.struck=false;}
 if(move==='vomit'||move==='pounce')r.mark=crust&&move==='pounce'?crust.x+crust.w/2:pcx;
 r.windup=move==='melee'?P.bossTelegraph:move==='back'?BB.backTelegraph:move==='vomit'?BB.vomitTelegraph:move==='pounce'?BB.pounceTelegraph:move==='deluge'?BB.delugeCharge:BB.diveTelegraph;}
// Time the telegraph of an attack takes (for drawing and tests).
export const belialTelegraph=(attack:Rival['attack'])=>attack==='back'?BB.backTelegraph:attack==='vomit'?BB.vomitTelegraph:attack==='pounce'?BB.pounceTelegraph:attack==='deluge'?BB.delugeCharge:attack==='submerge'?BB.diveTelegraph:P.bossTelegraph;
// Corrosion on the kaiju: standing in or being sprayed by acid adds exposure (a stack per corrodePerStack s), a soak sets it outright.
function touch(r:Rival,dt:number){const c=r.kcorr!;c.expo=Math.min(BB.corrodeMax*BB.corrodePerStack,c.expo+dt);c.touched=true;c.stacks=Math.max(c.stacks,Math.min(BB.corrodeMax,Math.ceil(c.expo/BB.corrodePerStack-1e-9)));}
function soak(r:Rival,n:number){const c=r.kcorr!;c.expo=Math.max(c.expo,Math.min(BB.corrodeMax,n)*BB.corrodePerStack);c.touched=true;c.stacks=Math.max(c.stacks,Math.min(BB.corrodeMax,n));}
// Out of the acid the exposure drains in corrodeFade s from full (burnOff x faster under Tlezcatl's fire) and the stacks follow it down.
function fade(r:Rival,dt:number,env:RivalEnv){const c=r.kcorr!;if(c.touched){c.touched=false;return;}
 c.expo=Math.max(0,c.expo-BB.corrodeMax*BB.corrodePerStack/BB.corrodeFade*(env.burnOff?BB.burnOff:1)*dt);c.stacks=Math.min(c.stacks,Math.min(BB.corrodeMax,Math.ceil(c.expo/BB.corrodePerStack-1e-9)||0));}
// A hit that corrodes: `damage` now, then up to `stacks` of corrosion (applied after, so the hit itself is not boosted by what it adds).
function acidHit(r:Rival,hits:Hit[],damage:number,strength:number,direction:number,stacks=0){hits.push({damage,strength,direction});if(stacks)soak(r,stacks);else touch(r,.001);}
function addPuddle(r:Rival,x0:number,w:number,y:number){const ps=r.puddles!,cell=BB.puddleCell;
 for(let x=Math.floor(x0/cell)*cell;x<x0+w;x+=cell){const old=ps.find(p=>p.x===x&&p.y===y);if(old){old.life=old.max;continue;}
  ps.push({x,w:cell,y,life:BB.puddleSeconds,max:BB.puddleSeconds});if(ps.length>BB.puddleCap)ps.splice(ps.indexOf(ps.reduce((m,q)=>q.life<m.life?q:m)),1);}}
// ---- Acid Vomit: the player's spew, turned on the kaiju. Aimed at the marker with full pressure; as the gland drains the arc sags back toward him.
const vomitMouth=(r:Rival)=>mouth(r);
function vomitAngle(r:Rival,mark:number,env:RivalEnv){const m=vomitMouth(r),v=BB.vomitSpeed[1],G=BB.vomitGravity,gy=crustAt(env.flood?.crusts,mark)?.y??topAt(mark,env);let best=6,err=1e9;
 for(let a=6;a<=55;a+=.25){const sn=v*Math.sin(a*Math.PI/180),t=(sn+Math.sqrt(sn*sn+2*G*Math.max(0,gy-m.y)))/G,x=m.x+r.face*v*Math.cos(a*Math.PI/180)*t,e=Math.abs(x-mark);if(e<err){err=e;best=a;}}return best;}
// The arc at pressure `k` (0 empty..1 full): points until it meets the kaiju, a building, a crust or the street.
export function vomitArc(r:Rival,angle:number,k:number,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv){
 const m=vomitMouth(r),a=angle*Math.PI/180,v=lerp(BB.vomitSpeed[0],BB.vomitSpeed[1],k),pts:[number,number][]=[];let land:[number,number]|null=null,landOn:Spew['landOn']=null;
 for(let t=0;t<3;t+=.02){const x=m.x+r.face*v*Math.cos(a)*t,y=m.y-v*Math.sin(a)*t+.5*BB.vomitGravity*t*t;pts.push([x,y]);
  if(x<0||x>worldWidth)break;
  if(overlaps({x:x-4,y:y-4,w:8,h:8},player)){land=[x,y];landOn='kaiju';break;}
  if(t>.06&&buildings.some(b=>solid(b)&&partHit(b,{x:x-3,y:y-3,w:6,h:6},true))){land=[x,y];landOn='wall';break;}
  const c=t>.1?crustAt(env.flood?.crusts,x):null;if(c&&y>=c.y){land=[x,c.y];landOn='crust';break;}
  if(t>.1&&y>=topAt(x,env)){land=[x,topAt(x,env)];landOn='street';break;}}
 return {pts,land,landOn};}
function tickSpew(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv,hits:Hit[]){
 const s=r.spew!;s.t+=dt;s.tick-=dt;const k=Math.max(0,1-s.t/BB.vomitSeconds),arc=vomitArc(r,s.angle,k,player,worldWidth,buildings,env);s.pts=arc.pts;s.land=arc.land;s.landOn=arc.landOn;
 const dir=r.face;
 if(s.landOn==='kaiju')touch(r,dt);
 if(s.tick<=0){s.tick+=BB.vomitTick;
  if(s.landOn==='kaiju'){acidHit(r,hits,BB.vomitDamage,s.hit?0:BB.vomitKnock,dir);s.hit=true;}
  if(s.land&&s.landOn==='wall'){const b=buildings.find(b=>solid(b)&&partHit(b,{x:s.land![0]-4,y:s.land![1]-4,w:8,h:8},true));if(b)damageBuilding(b,BB.vomitBuilding,'impact');}
  if(s.land&&(s.landOn==='street'||s.landOn==='crust')){const [lx,ly]=s.land;addPuddle(r,lx-BB.vomitPuddle/2,BB.vomitPuddle,ly);
   // The splash: a kaiju whose feet are near the surface where it lands is sprayed.
   if(Math.abs(player.x+player.w/2-lx)<=BB.vomitSplash+player.w/2&&player.y+player.h>=ly-24){touch(r,BB.vomitTick);acidHit(r,hits,BB.vomitDamage,0,dir);}
   // Acid on a crust eats it (card 7 sweeps dissolved crusts away).
   const c=s.landOn==='crust'?crustAt(env.flood?.crusts,lx):null;if(c)c.dissolved=true;}}
 if(s.t>=BB.vomitSeconds){r.spew=null;r.stagger=BB.vomitRecover;r.cooldown=BB.vomitRecover+BB.vomitCooldown;r.face=desiredFace(r,player);}
}
// ---- Acid Pounce and the back-pounce: the same leap, aimed differently. A pounce lands on the kaiju's spot (at most pounceRange away) or on a chosen crust; a back-pounce lands backLeap px away from the kaiju.
function startLeap(r:Rival,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv){
 const back=r.attack==='back',cx=r.x+r.w/2,pcx=player.x+player.w/2,away=pcx>=cx?-1:1;
 let x1:number,dur:number,height:number;
 if(back){x1=r.x+away*BB.backLeap;dur=BB.backFlight;height=BB.backHeight;addPuddle(r,cx-BB.backPool/2,BB.backPool,feet(r));}
 else{const tc=Math.max(cx-BB.pounceRange,Math.min(cx+BB.pounceRange,r.mark??pcx));x1=tc-r.w/2;dur=BB.pounceFlight;height=BB.pounceHeight;}
 x1=Math.max(0,Math.min(worldWidth-r.w,x1));const l=landing(env,x1,r.w);
 r.leap={kind:back?'back':'pounce',t:0,dur,x0:r.x,x1,y0:r.y,y1:l.y-r.h,height,crust:l.crust};}
function tickLeap(r:Rival,dt:number,player:Rect,env:RivalEnv,hits:Hit[]){
 const l=r.leap!;l.t+=dt;const k=Math.min(1,l.t/l.dur);r.x=lerp(l.x0,l.x1,k);r.y=lerp(l.y0,l.y1,k)-4*l.height*k*(1-k);if(k<1)return;
 r.leap=null;r.y=l.y1;r.crust=l.crust;r.face=desiredFace(r,player);
 if(l.kind==='back'){r.stagger=BB.backRecover;r.cooldown=BB.backRecover+BB.backAfter;r.backCool=BB.backCooldown;r.press=0;r.struck=false;return;}
 const cx=r.x+r.w/2,fy=feet(r),pcx=player.x+player.w/2;r.ring={x:cx,y:fy,t:0};
 if(Math.abs(pcx-cx)<=BB.pounceRadius+player.w/2&&player.y+player.h>fy-60)acidHit(r,hits,BB.pounceDamage,BB.pounceKnock,pcx>=cx?1:-1,BB.pounceStacks);
 addPuddle(r,cx-BB.pouncePool/2,BB.pouncePool,fy);r.stagger=BB.pounceRecover;r.cooldown=BB.pounceRecover+BB.pounceCooldown;}
// ---- Acid Deluge: the geyser and its rain, scheduled the moment it goes up (alternating sides, spread over the spout).
function startDeluge(r:Rival){const cx=r.x+r.w/2,n=BB.delugeDrops,queue:Rain['queue']=[];
 for(let i=0;i<n;i++)queue.push({t:(i+Math.random())/n*BB.delugeSpout,x:cx+(i%2?1:-1)*Math.random()*BB.delugeRange});
 r.rain={t:0,queue,spawned:0};}
// ---- Submerge and resurface (flood only): untargetable under the acid, back up beneath the kaiju (often) or somewhere near it.
function tickUnder(r:Rival,dt:number,player:Rect,worldWidth:number,env:RivalEnv,hits:Hit[]){
 r.under=Math.max(0,(r.under??0)-dt);if(r.under>0)return;
 const pcx=player.x+player.w/2,x=Math.random()<BB.surfaceUnder?pcx:pcx+(Math.random()*2-1)*BB.surfaceRange;
 r.x=Math.max(0,Math.min(worldWidth-r.w,x-r.w/2));const l=landing(env,r.x,r.w);r.crust=l.crust;r.y=l.y-r.h;r.face=desiredFace(r,player);
 const cx=r.x+r.w/2,fy=feet(r);r.ring={x:cx,y:fy,t:0};
 if(Math.abs(pcx-cx)<=BB.surfaceRadius+player.w/2&&player.y+player.h>fy-60)acidHit(r,hits,BB.surfaceDamage,BB.surfaceKnock,pcx>=cx?1:-1,1);
 r.stagger=BB.surfaceRecover;r.cooldown=BB.surfaceRecover+BB.pounceCooldown;}
// ---- Everything that is on the go whatever he is doing: the rain, the puddles, the ring, the kaiju's corrosion.
function tickAcid(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv,hits:Hit[]){
 if(r.ring){r.ring.t+=dt;if(r.ring.t>.6)r.ring=null;}
 const rain=r.rain;if(rain){rain.t+=dt;while(rain.spawned<rain.queue.length&&rain.queue[rain.spawned].t<=rain.t){const q=rain.queue[rain.spawned++];r.drops!.push({x:Math.max(4,Math.min(worldWidth-4,q.x)),y:-40,vy:BB.delugeFall,size:5});}
  if(rain.spawned>=rain.queue.length&&rain.t>=BB.delugeSpout)r.rain=null;}
 const keep:Drop[]=[];
 for(const d of r.drops!){d.vy+=BB.delugeGravity*dt;const oy=d.y;d.y+=d.vy*dt;
  const box={x:d.x-d.size,y:oy-d.size,w:d.size*2,h:d.y-oy+d.size*2};
  if(overlaps(box,player)){acidHit(r,hits,BB.delugeDamage,BB.delugeKnock,Math.sign(player.x+player.w/2-d.x)||1,BB.delugeSoak);continue;}
  const fs=env.flood&&groundAt(d.x)>env.flood.surface?env.flood.surface:1e9,f=Math.min(surfaceBelow(buildings,d.x,oy),crustAt(env.flood?.crusts,d.x)?.y??1e9,fs);
  if(d.y>=f-2){if(f===groundAt(d.x)||f===fs||crustAt(env.flood?.crusts,d.x)){addPuddle(r,d.x-BB.delugeSplash/2,BB.delugeSplash,f);
    if(Math.abs(player.x+player.w/2-d.x)<=BB.delugeSplash+player.w/2&&player.y+player.h>=f-24)acidHit(r,hits,BB.delugeDamage*.5,0,1,BB.delugeSoak);}continue;}
  keep.push(d);}
 r.drops=keep;
 // Standing in a puddle burns and corrodes the kaiju once per puddleTick, however many it straddles.
 r.acidTick=Math.max(0,(r.acidTick??0)-dt);let wet=false;
 for(const p of r.puddles!){p.life-=dt;if(overlaps({x:p.x,y:p.y-14,w:p.w,h:16},player))wet=true;}
 r.puddles=r.puddles!.filter(p=>p.life>0);
 if(wet){touch(r,dt);if(r.acidTick===0){r.acidTick=BB.puddleTick;hits.push({damage:BB.puddleDamage,strength:0,direction:1});}}
 fade(r,dt,env);}

// ---- Myrmex's kit (MYRMEX_BOSS). The air: he stands on a post (`r.perch`: a level perch, a roof, or a spot in the sky), hops between posts, and only
// comes down to sting. Bombs, clouds, drones and the poison on the kaiju tick whatever he is doing.
const clampN=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const samePost=(p:MPost,q:{x0:number,x1:number,y:number}|null|undefined)=>!!q&&Math.abs(p.x0-q.x0)<1&&Math.abs(p.x1-q.x1)<1&&Math.abs(p.y-q.y)<1;
// Where on a post he stands: as near the kaiju as the post allows (the middle of one narrower than he is).
const standOn=(p:MPost,r:Rival,pcx:number)=>p.x1-p.x0<=r.w?(p.x0+p.x1)/2-r.w/2:clampN(pcx-r.w/2,p.x0,p.x1-r.w);
// Every post he could take: the level's perches when it hands any in, else every roof in the band roofMin..roofMax above the street.
export function myrmexPosts(r:Rival,buildings:Building[],env:RivalEnv):MPost[]{void r;
 if(env.perches?.length)return env.perches.map(p=>({x0:p.x0,x1:p.x1,y:p.y}));
 const out:MPost[]=[];
 for(const b of buildings){if(!solid(b)||!standing(b))continue;const ps=solidParts(b);if(!ps.length)continue;
  const top=ps.reduce((m,p)=>p.y<m.y?p:m),rise=groundAt(top.x+top.w/2)-top.y;
  if(rise>=MB.roofMin&&rise<=MB.roofMax&&top.w>=MB.roofWidth)out.push({x0:top.x,x1:top.x+top.w,y:top.y,b});}
 return out;}
// The post to go to: within hopRange of him, not crowded by the kaiju, nearest `prefer` px from it; failing that, a spot in the air `prefer` px off
// the kaiju on his side (the other side at the world's edge), as far as a hop takes him.
export function pickPost(r:Rival,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv):MPost{
 const pcx=player.x+player.w/2,rc=r.x+r.w/2;let best:MPost|null=null,score=1e9;
 for(const p of myrmexPosts(r,buildings,env)){if(samePost(p,r.perch))continue;const sx=standOn(p,r,pcx)+r.w/2;if(Math.abs(sx-rc)>MB.hopRange)continue;
  const d=Math.abs(sx-pcx);if(d<MB.crowd)continue;const s=Math.abs(d-MB.prefer);if(s<score){score=s;best=p;}}
 if(best)return best;
 const side=rc>=pcx?1:-1;let x=pcx+side*MB.prefer;if(x<r.w||x>worldWidth-r.w)x=pcx-side*MB.prefer;
 // With a level floor (RivalEnv `floor`), not over something that stands far above the kaiju's own floor (the Tour Eiffel's core): the other side.
 else if(env.floor&&hoverFloor(env,pcx)-hoverFloor(env,x)>MB.roofMax)x=pcx-side*MB.prefer;
 x=clampN(clampN(x,rc-MB.hopRange,rc+MB.hopRange),r.w/2,worldWidth-r.w/2);
 return {x0:x-r.w/2,x1:x+r.w/2,y:hoverFloor(env,x)-MB.hoverHeight,air:true};}
// The surface an air post hangs over: the street, or the level's own floor (RivalEnv `floor`).
export const hoverFloor=(env:RivalEnv,x:number)=>env.floor?env.floor(x):groundAt(x);
// Time the telegraph of a move takes (for drawing and tests).
export const myrmexTelegraph=(attack:Rival['attack'])=>attack==='sting'?MB.stingTelegraph:attack==='bomb'?MB.bombTelegraph:attack==='hop'?MB.hopTelegraph:attack==='swarm'?MB.swarmCharge:P.bossTelegraph;
// Where a bomb is aimed: the kaiju's spot, or (the legs hook) the point of the leg it is corroding nearest to it.
const bombAim=(player:Rect,env:RivalEnv)=>{const pcx=player.x+player.w/2,l=env.leg;return l?clampN(pcx,l.x0,l.x1):pcx;};
// Starts a move's telegraph (also the debug hook's way in).
export function beginMyrmex(r:Rival,move:Rival['attack'],player:Rect,buildings:Building[]=[],env:RivalEnv={},worldWidth=1e6){
 const pcx=player.x+player.w/2;r.attack=move;
 if(move==='swarm')r.swarmed=true;
 if(move==='sting'){r.mark=pcx;r.markY=surfaceBelow(buildings,pcx,player.y+player.h-4);}
 if(move==='bomb')r.mark=bombAim(player,env);
 if(move==='hop')r.hopTo=pickPost(r,player,worldWidth,buildings,env);
 r.windup=myrmexTelegraph(move);}
// Puts him on a post at once (a level's start, the debug hook).
export function setPost(r:Rival,p:MPost,pcx:number){r.flight=null;r.perch={x0:p.x0,x1:p.x1,y:p.y,...(p.air?{air:true}:{})};r.roost=p.b??null;r.x=standOn(p,r,pcx);r.y=p.y-r.h;r.hopT=0;r.beat=0;}
function flyTo(r:Rival,p:MPost,kind:Flight['kind'],pcx:number){const x1=standOn(p,r,pcx),y1=p.y-r.h,d=Math.hypot(x1-r.x,y1-r.y);
 r.flight={kind,t:0,dur:kind==='hop'?Math.max(MB.hopMin,d/MB.hopSpeed):MB.riseTime,x0:r.x,y0:r.y,x1,y1,arc:kind==='hop'?MB.hopArc:40,to:p};r.perch=null;r.roost=null;r.beat=0;}
// Poison on the kaiju: a dose adds stacks (up to poisonMax) and restarts the clock.
function dose(r:Rival,n:number){const p=r.kpois!;if(p.stacks<=0)p.tick=MB.poisonTick;p.stacks=Math.min(MB.poisonMax,p.stacks+n);p.t=MB.poisonSeconds;}
function spawnDrones(r:Rival,n:number){const ds=r.drones!,cx=r.x+r.w/2-r.face*r.w*.25,cy=r.y+r.h*.55;
 for(let i=0;i<n&&ds.length<MB.droneCap;i++){const a=-Math.PI*(.1+.8*Math.random()),v=MB.droneSpeed*(.8+Math.random()*.6);
  ds.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:MB.droneLife*(.85+Math.random()*.3),sting:.4+Math.random()*.4,seed:Math.random()*100});}}
function throwBomb(r:Rival,buildings:Building[]){const x0=r.x+r.w/2-r.face*r.w*.2,y0=r.y+r.h*.2,mark=r.mark??x0,floor=surfaceBelow(buildings,mark,y0),T=MB.bombFlight,g=MB.bombGravity;
 r.bombs!.push({x:x0,y:y0,vx:(mark-x0)/T,vy:(floor-2-y0-.5*g*T*T)/T,floor,life:T+1});}
function addCloud(r:Rival,x:number,y:number,dir:number){const cs=r.clouds!;if(cs.length>=MB.cloudMax)cs.splice(cs.indexOf(cs.reduce((m,q)=>q.life<m.life?q:m)),1);
 cs.push({x,y:y-MB.cloudRadius*.35,r:MB.cloudRadius,life:MB.cloudSeconds,max:MB.cloudSeconds,vx:(dir||1)*MB.cloudDrift});}
const inCloud=(c:Cloud,b:Rect)=>{const nx=clampN(c.x,b.x,b.x+b.w),ny=clampN(c.y,b.y,b.y+b.h);return (nx-c.x)**2+(ny-c.y)**2<=c.r*c.r;};
function tickMyrmex(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv,hits:Hit[]){
 r.clock=(r.clock??0)+dt;const pcx=player.x+player.w/2,pf=player.y+player.h;
 tickVenom(r,dt,player,worldWidth,buildings,hits);
 if(r.flight){tickFlight(r,dt,player,hits);return;}
 // A roof that goes from under him (down, toppling, lifted, or shorter than it was) sends him up to another post at once.
 const rb=r.roost;if(r.perch&&rb&&(!solid(rb)||!standing(rb)||Math.abs(Math.min(...solidParts(rb).map(p=>p.y))-r.perch.y)>2)){r.windup=0;flyTo(r,pickPost(r,player,worldWidth,buildings,env),'rise',pcx);return;}
 // In the air he glides down slowly and wing-beats back up to hoverHeight when he gets as low as hoverMin.
 const pr=r.perch;if(pr?.air){const fl=hoverFloor(env,r.x+r.w/2),top=fl-MB.hoverHeight;
  if((r.beat??0)>0){r.beat=Math.max(0,r.beat!-dt);pr.y=Math.max(top,pr.y-(MB.hoverHeight-MB.hoverMin)/MB.beatTime*dt);}
  else{pr.y+=MB.hoverSink*dt;if(fl-pr.y<=MB.hoverMin)r.beat=MB.beatTime;}}
 if(pr){r.x=pr.x1-pr.x0<=r.w?(pr.x0+pr.x1)/2-r.w/2:clampN(r.x,pr.x0,pr.x1-r.w);r.y=pr.y-r.h;r.hopT=(r.hopT??0)+dt;}
 if(r.stagger>0)return;
 // On the street (his first moment, or after a sting): a wing-jump back up.
 if(!pr){r.windup=0;flyTo(r,pickPost(r,player,worldWidth,buildings,env),'rise',pcx);return;}
 if(r.windup>0){r.windup=Math.max(0,r.windup-dt);if(r.windup>0)return;
  if(r.attack==='hop'){flyTo(r,r.hopTo??pickPost(r,player,worldWidth,buildings,env),'hop',pcx);r.hopTo=null;}
  else if(r.attack==='sting'){const m=r.mark??pcx,x1=clampN(m-r.w/2,0,worldWidth-r.w),y1=(r.markY??groundAt(m))-r.h;r.flight={kind:'sting',t:0,dur:MB.stingFlight,x0:r.x,y0:r.y,x1,y1,arc:-30,to:null};r.perch=null;r.roost=null;r.beat=0;}
  else if(r.attack==='bomb'){throwBomb(r,buildings);r.stagger=MB.bombRecover;r.cooldown=MB.bombRecover+MB.bombCooldown;}
  else if(r.attack==='swarm'){spawnDrones(r,MB.swarmCount);r.stagger=MB.swarmRecover;r.cooldown=MB.swarmRecover+MB.swarmCooldown;}
  return;}
 // The legs hook: a kaiju working the leg gets drones sent at it every legEvery s.
 const leg=env.leg;if(leg&&pcx>=leg.x0-MB.legReach&&pcx<=leg.x1+MB.legReach){r.legT=(r.legT??0)-dt;if(r.legT<=0){spawnDrones(r,MB.legDrones);r.legT=MB.legEvery;}}else r.legT=0;
 if(r.cooldown>0)return;
 const rc=r.x+r.w/2,dx=Math.abs(pcx-rc),frac=r.hp/r.maxHP,crowded=dx<MB.crowd&&Math.abs(pf-feet(r))<MB.crowdRise,below=pf>feet(r)+20;
 const move:Rival['attack']=!r.swarmed&&frac<MB.swarmBelow?'swarm':crowded?'hop':dx<=MB.stingRange&&below?'sting':(r.hopT??0)>=MB.hopEvery?'hop':dx<=MB.far?'bomb':'hop';
 beginMyrmex(r,move,player,buildings,env,worldWidth);}
function tickFlight(r:Rival,dt:number,player:Rect,hits:Hit[]){const f=r.flight!;f.t+=dt;const k=Math.min(1,f.t/f.dur);r.x=lerp(f.x0,f.x1,k);r.y=lerp(f.y0,f.y1,k)-4*f.arc*k*(1-k);if(k<1)return;
 r.flight=null;r.x=f.x1;r.y=f.y1;r.face=desiredFace(r,player);
 if(f.kind==='sting'){r.perch=null;r.roost=null;const cx=r.x+r.w/2,fy=feet(r),pcx=player.x+player.w/2;r.ring={x:cx,y:fy,t:0};
  if(Math.abs(pcx-cx)<=MB.stingRadius+player.w/2&&player.y+player.h>fy-60){hits.push({damage:MB.stingDamage,strength:MB.stingKnock,direction:pcx>=cx?1:-1});dose(r,MB.stingPoison);}
  r.stagger=MB.stingRecover;r.cooldown=MB.stingRecover+MB.stingCooldown;return;}
 setPost(r,f.to!,player.x+player.w/2);r.x=f.x1;r.cooldown=Math.max(r.cooldown,f.kind==='hop'?.5:.3);}
// Bombs in flight, his clouds, his drones and the poison on the kaiju.
function tickVenom(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:Hit[]){
 if(r.ring){r.ring.t+=dt;if(r.ring.t>.6)r.ring=null;}
 const s=MB.bombSize;
 for(const b of r.bombs!){b.vy+=MB.bombGravity*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;const box={x:b.x-s/2,y:b.y-s/2,w:s,h:s},dir=Math.sign(b.vx)||1;
  if(overlaps(box,player)){hits.push({damage:MB.bombDamage,strength:MB.bombKnock,direction:dir});dose(r,MB.bombPoison);addCloud(r,b.x,b.y+MB.cloudRadius*.35,dir);b.life=0;continue;}
  if(b.vy>0){const wall=buildings.find(q=>solid(q)&&partHit(q,box,true));if(wall){const q=partHit(wall,box,true)!;if(Math.abs(q.y-b.floor)>8)damageBuilding(wall,MB.bombBuilding,'impact');addCloud(r,b.x,Math.abs(q.y-b.floor)<=8?b.floor:b.y,dir);b.life=0;continue;}}
  if(b.y>=Math.min(b.floor,groundAt(b.x))-2){addCloud(r,b.x,Math.min(b.floor,groundAt(b.x)),dir);b.life=0;}}
 r.bombs=r.bombs!.filter(b=>b.life>0&&b.x>=0&&b.x<worldWidth);
 let wet=false;for(const c of r.clouds!){c.life-=dt;c.x+=c.vx*dt;c.r=MB.cloudRadius*(1+MB.cloudGrow*(1-Math.max(0,c.life)/c.max));if(c.life>0&&inCloud(c,player))wet=true;}
 r.clouds=r.clouds!.filter(c=>c.life>0);
 if(wet){r.cloudT=(r.cloudT??0)-dt;if(r.cloudT<=0){dose(r,1);r.cloudT=MB.cloudDose;}}else r.cloudT=0;
 const tx=player.x+player.w/2,ty=player.y+player.h*.4,v=MB.droneSpeed;
 for(const d of r.drones!){d.life-=dt;d.sting-=dt;const dx=tx-d.x,dy=ty-d.y,dist=Math.hypot(dx,dy)||1,wob=Math.sin((r.clock??0)*7+d.seed)*.7;
  const ax=(dx/dist*Math.cos(wob)-dy/dist*Math.sin(wob))*v,ay=(dy/dist*Math.cos(wob)+dx/dist*Math.sin(wob))*v;
  d.vx+=(ax-d.vx)*Math.min(1,dt*3);d.vy+=(ay-d.vy)*Math.min(1,dt*3);d.x+=d.vx*dt;d.y+=d.vy*dt;
  if(d.sting<=0&&overlaps({x:d.x-6,y:d.y-6,w:12,h:12},player)){d.sting=MB.droneSting;hits.push({damage:MB.droneDamage,strength:0,direction:Math.sign(d.vx)||1});dose(r,1);d.vx=-d.vx*.8;d.vy=-Math.abs(d.vy)*.6-50;}}
 r.drones=r.drones!.filter(d=>d.life>0&&d.x>-50&&d.x<worldWidth+50);
 const p=r.kpois!;if(p.stacks>0){p.tick-=dt;if(p.tick<=0){p.tick+=MB.poisonTick;hits.push({damage:MB.poisonDamage*p.stacks,strength:0,direction:1});}
  p.t-=dt;if(p.t<=0){p.stacks--;p.t=MB.poisonStep;if(p.stacks<=0){p.stacks=0;p.t=0;p.tick=0;}}}}
// Acid (and Tlézcatl's flame) kills his drones the way it kills wild ones: every drone within `rad` of (x, y). Returns how many.
export function killRivalDrones(r:Rival,x:number,y:number,rad:number){if(!r.drones?.length)return 0;const r2=rad*rad,n=r.drones.length;r.drones=r.drones.filter(d=>(d.x-x)**2+(d.y-y)**2>=r2);return n-r.drones.length;}
// ---- Sargathoth's kit (SARGATHOTH_BOSS). The tide: he barely moves, lays snares, lines the kaiju in, slams it when it arrives, and anchors (the holdfast).
// Time a move's telegraph takes (for drawing and tests).
export const sargTelegraph=(attack:Rival['attack'],full=false)=>attack==='line'?SB.lineTelegraph:attack==='undertow'?(full?SB.undertowFull:SB.undertowTelegraph):attack==='verdant'?SB.eruptCharge:P.bossTelegraph;
// Starts a move's telegraph (also the debug hook's way in).
export function beginSarg(r:Rival,move:Rival['attack']){r.attack=move;r.full=false;
 if(move==='undertow'){r.combo=(r.combo??0)+1;r.full=r.combo%SB.fullEvery===0;}
 if(move==='verdant')r.verdant=true;
 r.windup=sargTelegraph(move,r.full);}
// Tangled on the kaiju: a dose adds stacks (up to tangleMax) and restarts the clock.
export function tangleKaiju(r:Rival,n:number){const k=r.ktangle;if(!k)return;k.stacks=Math.min(SB.tangleMax,k.stacks+n);k.t=SB.tangleSeconds;}
// Anchors him now (the timer, water, or the debug hook).
export function anchorSarg(r:Rival){r.anchor=SB.holdfastSeconds;r.anchorT=0;r.anchorDmg=0;r.anchors=(r.anchors??0)+1;}
// The holdfast torn: staggered, and no anchoring for a while.
export function tearHoldfast(r:Rival){if(!r.sarg)return;r.anchor=0;r.anchorDmg=0;r.tornCool=SB.holdfastCooldown;r.torn=(r.torn??0)+1;r.windup=0;r.sline=null;r.stagger=Math.max(r.stagger,SB.holdfastStagger);r.cooldown=Math.max(r.cooldown,SB.holdfastStagger+.5);}
const sargArm=(r:Rival)=>({x:r.x+r.w/2+r.face*r.w*.4,y:r.y+r.h*.45});
function tickSarg(r:Rival,dt:number,player:Rect,worldWidth:number,env:RivalEnv,hits:Hit[]){
 r.clock=(r.clock??0)+dt;const pcx=player.x+player.w/2,rc=r.x+r.w/2,toward=pcx>=rc?1:-1,dx=Math.abs(pcx-rc);r.wet=!!env.wet;
 r.y=groundAt(rc)-r.h;
 // Tangled on the kaiju wears off a stack at a time.
 const k=r.ktangle!;if(k.stacks>0){k.t-=dt;if(k.t<=0){k.stacks--;k.t=SB.tangleStep;if(k.stacks<=0){k.stacks=0;k.t=0;}}}
 if(r.bloom){r.bloom.t+=dt;if(r.bloom.t>.9)r.bloom=null;}
 // The holdfast: on a timer, or at once in water; in water it holds as long as he is in it and heals him.
 r.tornCool=Math.max(0,(r.tornCool??0)-dt);
 if((r.anchor??0)>0){r.anchor=r.wet?Math.max(r.anchor!,.25):Math.max(0,r.anchor!-dt);if(r.wet)r.hp=Math.min(r.maxHP,r.hp+SB.holdfastRegen*dt);if(r.anchor===0)r.anchorDmg=0;}
 else{r.anchorT=(r.anchorT??0)+dt;if(r.tornCool<=0&&(r.wet||r.anchorT>=SB.holdfastEvery))anchorSarg(r);}
 // The line in flight: out to its range (or the first touch of the kaiju), then back.
 const l=r.sline;if(l){if(!l.back){l.len=Math.min(SB.lineRange,l.len+SB.lineSpeed*dt);const tx=l.x+l.dx*l.len,ty=l.y+l.dy*l.len,t=SB.lineTip;
   if(overlaps({x:tx-t/2,y:ty-t/2,w:t,h:t},player)){l.hit=true;l.back=true;hits.push({damage:SB.lineDamage,strength:SB.lineReel,direction:-toward});tangleKaiju(r,SB.lineTangle);}
   else if(l.len>=SB.lineRange||ty>groundAt(tx)+4)l.back=true;}
  else{l.len-=SB.lineSpeed*1.5*dt;if(l.len<=0)r.sline=null;}}
 if(r.stagger>0)return;
 if(r.windup>0){r.windup=Math.max(0,r.windup-dt);if(r.windup>0)return;
  if(r.attack==='line'){const a=sargArm(r),air=player.y+player.h<groundAt(pcx)-12,ax=pcx,ay=air?player.y+player.h*.5:player.y+player.h*.75,d=Math.hypot(ax-a.x,ay-a.y)||1;
   r.sline={x:a.x,y:a.y,dx:(ax-a.x)/d,dy:(ay-a.y)/d,len:0,back:false,hit:false};r.stagger=SB.lineRecover;r.cooldown=SB.lineRecover+SB.lineCooldown;}
  else if(r.attack==='undertow'){const zx=r.face>0?r.x+r.w*.5:r.x+r.w*.5-SB.undertowReach,zone={x:zx,y:r.y-20,w:SB.undertowReach,h:r.h+20};
   if(overlaps(zone,player))hits.push({damage:SB.undertowDamage*(r.full?SB.fullDamage:1),strength:SB.undertowKnock,direction:r.face});
   if(r.full)for(let n=0;n<SB.fullSnares;n++)r.snareReq!.push(Math.max(20,Math.min(worldWidth-20,rc+r.face*(SB.undertowReach+n*SB.fullSpread))));
   r.bloom={x:rc+r.face*SB.undertowReach*.6,y:r.y+r.h,t:0};r.stagger=SB.undertowRecover;r.cooldown=SB.undertowRecover+SB.undertowCooldown;}
  else if(r.attack==='verdant'){r.bloom={x:rc,y:r.y+r.h,t:0};
   if(dx<=SB.eruptReach&&player.y+player.h>r.y-60){hits.push({damage:SB.eruptDamage,strength:SB.eruptPull,direction:-toward});tangleKaiju(r,SB.eruptTangle);}
   for(let n=0;n<SB.eruptSnares;n++){const f=(n+.5)/SB.eruptSnares*2-1;r.snareReq!.push(Math.max(20,Math.min(worldWidth-20,rc+f*SB.eruptReach)));}
   r.stagger=SB.eruptRecover;r.cooldown=SB.eruptRecover+1;}
  return;}
 // He walks toward a kaiju out of slam range, slowly; never while anchored.
 if(dx>SB.undertowRange&&(r.anchor??0)<=0){r.x=Math.max(0,Math.min(worldWidth-r.w,r.x+toward*SB.walk*dt));r.y=groundAt(r.x+r.w/2)-r.h;}
 // Snares: one by his feet toward the kaiju, one in front of the kaiju.
 r.snareT=(r.snareT??0)+dt;if(r.snareT>=SB.snareEvery){r.snareT=0;r.snareReq!.push(rc+toward*SB.snareNear,Math.max(20,Math.min(worldWidth-20,pcx-toward*SB.snareAhead)));}
 if(r.cooldown>0)return;
 const frac=r.hp/r.maxHP,above=r.y-(player.y+player.h);
 const move:Rival['attack']|null=!r.verdant&&frac<SB.eruptBelow?'verdant':dx<=SB.undertowRange?'undertow':dx>=SB.lineMin&&dx<=SB.lineRange&&above<=SB.lineAirReach?'line':null;
 if(move)beginSarg(r,move);}

// ---- Atomotitan's boss kit (HKG card 7; ATOMOTITAN_BOSS) ----
// The kit is on for any Atomotitan boss; `setAtomKit(false)` puts the shared moveset back (tests only).
let atomKit=true;export function setAtomKit(on:boolean){atomKit=on;}
export function atomTelegraph(move:Rival['attack']){return move==='combo'?AB.comboTelegraph:move==='stomp'?AB.stompTelegraph:move==='butt'?AB.hopTelegraph:move==='beam'?AB.beamTelegraph:move==='rave'?AB.raveCharge:P.bossTelegraph;}
export function beginAtom(r:Rival,move:Rival['attack'],player?:Rect){r.attack=move;r.windup=atomTelegraph(move);if(move==='rave')r.raved=true;if(move==='butt'&&player)r.mark=player.x+player.w/2;}
// His jaws: the front of the box, high.
export function atomMouth(r:Rival):[number,number]{const m=r.mouthAt;return m?[r.x+r.w/2+r.face*m[0],r.y+r.h+m[1]]:[r.x+r.w/2+r.face*r.w*.62,r.y+r.h*.22];}
export function feedPlate(r:Rival,n:number){if(!r.atom)return;r.plate=Math.max(0,Math.min(1,(r.plate??0)+n));}
// March a beam out from (ox, oy) along (dx, dy): it stops at the street or the first building (returned). A chunked building
// (docs/CHUNKED_BUILDINGS.md card 5) is cut instead: when `strike` says this beam's tick on it lands, `damage` goes to every cell along the
// line out to CHUNK.bossBeamCut cells deep (cutLine, as an 'impact': no points), and what it frees is shoved along the beam; the beam stops
// where the cut does, or goes on past the building when the cut came out the far side. `wall` is only ever a building with no grid.
function march(ox:number,oy:number,dx:number,dy:number,R:number,rad:number,buildings:Building[],cut?:{damage:number,strike:(b:Building)=>boolean,after?:(b:Building)=>void}){let len=R,wall:Building|null=null;const met=new Set<Building>();
 for(let d=0;d<=R;d+=10){const x=ox+dx*d,y=oy+dy*d;if(y>=groundAt(x)-2){len=d;break;}const o=buildings.find(b=>!met.has(b)&&solid(b)&&b.hpNow>0&&circleHits(b,x,y,rad))??null;if(!o)continue;
  if(o.grid&&cut){met.add(o);const line={ox,oy,dx,dy,d0:Math.max(0,d-10),r:rad,depth:CHUNK.bossBeamCut,shove:CHUNK.cutShove[1]};
   if(cut.strike(o)){const r=hitCells(o,cutLine(o,line,cut.damage).cells,'impact');if(r.broken.length){o.grid.cut=[dx*line.shove,dy*line.shove];o.grid.dir=Math.sign(dx)||1;}cut.after?.(o);}
   const s=cutLine(o,line,0).stop;if(s!==null){len=s;break;}continue;}
  wall=o;len=d;break;}
 return {len,wall};}
const segRect=(ox:number,oy:number,dx:number,dy:number,len:number,rad:number,q:Rect)=>{for(let d=0;d<=len;d+=10){const x=ox+dx*d,y=oy+dy*d,nx=Math.max(q.x,Math.min(x,q.x+q.w)),ny=Math.max(q.y,Math.min(y,q.y+q.h));if((x-nx)**2+(y-ny)**2<=rad*rad)return true;}return false;};
function beamHit(r:Rival,b:ABeam,o:object,tick:number){const last=b.hits.get(o)??-9;const now=(r.clock??0);if(now-last<tick)return false;b.hits.set(o,now);return true;}
const felled=new WeakSet<Building>();
const gone=(b:Building)=>{const g=b.grid;return g?g.down||cellsLeft(b)+g.air<CHUNK.downFrac*g.cells:b.hpNow<=0;};
function tickAtom(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],env:RivalEnv,hits:Hit[]){
 r.clock=(r.clock??0)+dt;const pcx=player.x+player.w/2,rc=r.x+r.w/2,toward=pcx>=rc?1:-1,dx=Math.abs(pcx-rc),grounded=player.y+player.h>=groundAt(pcx)-6;
 r.fed=(env.feed??0)>0;if(env.feed)feedPlate(r,env.feed*dt);
 if(r.wave){r.wave.t+=dt;if(r.wave.t>.5)r.wave=null;}
 // A building he brings down feeds his plates once: past the down latch's fraction (cells standing or still falling), or a gridless one at 0 HP.
 // `brace` before each blow marks one that was already down, so finishing a stump the kaiju left feeds nothing.
 const brace=(b:Building)=>{if(gone(b))felled.add(b);},topple=(b:Building)=>{if(!felled.has(b)&&gone(b)){felled.add(b);feedPlate(r,AB.plateTopple);}};
 // The hop in the air: an arc to the mark, the slam on landing.
 if(r.hop){const h=r.hop;h.t+=dt;const k=Math.min(1,h.t/AB.hopTime);r.x=h.x0+(h.x1-h.x0)*k;r.y=h.y0+(h.y1-h.y0)*k-Math.sin(k*Math.PI)*AB.hopHeight;
  if(k>=1){r.hop=null;r.y=groundAt(r.x+r.w/2)-r.h;const cx=r.x+r.w/2;r.wave={x:cx,y:r.y+r.h,t:0};
   if(Math.abs(pcx-cx)<=AB.buttRadius+player.w/2&&player.y+player.h>r.y+r.h-AB.buttRadius){hits.push({damage:AB.buttDamage,strength:AB.buttKnock,direction:pcx>=cx?1:-1});feedPlate(r,AB.plateHit);}
   for(const b of buildings)if(solid(b)&&b.hpNow>0&&b.x<cx+AB.buttRadius&&b.x+b.w>cx-AB.buttRadius){brace(b);damageBuilding(b,AB.beamBuilding*2,'impact');topple(b);}
   r.stagger=AB.hopRecover;r.cooldown=AB.hopRecover+.4;}
  return;}
 // The beam: swept after the kaiju, stopped by the first building.
 const bm=r.abeam;if(bm){bm.t-=dt;[bm.ox,bm.oy]=atomMouth(r);const want=Math.atan2(player.y+player.h*.5-bm.oy,pcx-bm.ox),now=Math.atan2(bm.dy,bm.dx);let da=want-now;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  const turn=AB.beamTurn*Math.PI/180*dt,a=now+Math.max(-turn,Math.min(turn,da));bm.dx=Math.cos(a);bm.dy=Math.sin(a);
  const rad=AB.beamWidth*(bm.full?AB.fullWidth:1)/2,{len,wall}=march(bm.ox,bm.oy,bm.dx,bm.dy,AB.beamRange,rad,buildings,{damage:AB.beamBuilding*(bm.full?AB.fullDamage:1),strike:b=>{brace(b);return beamHit(r,bm,b,AB.beamTick);},after:topple});bm.len=len;bm.stop=len<AB.beamRange;
  if(wall&&beamHit(r,bm,wall,AB.beamTick)){brace(wall);damageBuilding(wall,AB.beamBuilding*(bm.full?AB.fullDamage:1),'impact');topple(wall);}
  if(segRect(bm.ox,bm.oy,bm.dx,bm.dy,len,rad+4,player)&&beamHit(r,bm,player,AB.beamTick))hits.push({damage:AB.beamDamage*(bm.full?AB.fullDamage:1),strength:AB.beamKnock,direction:Math.sign(bm.dx)||1});
  if(bm.t<=0){r.abeam=null;r.stagger=AB.beamRecover;r.cooldown=AB.beamRecover+AB.beamCooldown;}
  return;}
 // Atom Rave: beams fanned out of his plates, swinging; each stops at the first building.
 const rv=r.rave;if(rv){rv.t-=dt;const el=AB.raveTime-rv.t,q=r.raveAt,ox=q?r.x+r.w/2+r.face*q[0]:rc,oy=q?r.y+r.h+q[1]:r.y+r.h*.2;rv.beams=[];
  for(let i=0;i<AB.raveBeams;i++){const base=-90+(i-(AB.raveBeams-1)/2)*(150/(AB.raveBeams-1)),a=(base+AB.raveSweep*Math.sin(el*1.7+i*1.3))*Math.PI/180,ddx=Math.cos(a),ddy=Math.sin(a)+.0001;
   const {len,wall}=march(ox,oy,ddx,ddy,AB.raveRange,AB.raveWidth/2,buildings,{damage:AB.beamBuilding,strike:b=>{brace(b);const now=r.clock??0;if(now-(rv.hits.get(b)??-9)<AB.raveTick)return false;rv.hits.set(b,now);return true;},after:topple});rv.beams.push({ox,oy,dx:ddx,dy:ddy,len});
   const key=`b${i}`;if(wall){const now=r.clock??0;if(now-(rv.hits.get(wall)??-9)>=AB.raveTick){rv.hits.set(wall,now);brace(wall);damageBuilding(wall,AB.beamBuilding,'impact');topple(wall);}}
   if(segRect(ox,oy,ddx,ddy,len,AB.raveWidth/2+4,player)){const now=r.clock??0;if(now-(rv.hits.get(player)??-9)>=AB.raveTick){rv.hits.set(player,now);hits.push({damage:AB.raveDamage,strength:AB.beamKnock,direction:toward});}}void key;}
  if(rv.t<=0){r.rave=null;r.stagger=AB.raveRecover;r.cooldown=AB.raveRecover+1;}
  return;}
 // The combo: swings on a beat.
 const sw=r.swing;if(sw){sw.t-=dt;if(sw.t<=0){sw.n--;sw.t=AB.comboGap;const box={x:r.face>0?r.x+r.w*.5:r.x+r.w*.5-AB.comboReach,y:r.y,w:AB.comboReach,h:r.h};
   if(overlaps(box,player)){hits.push({damage:AB.comboDamage,strength:AB.comboKnock,direction:r.face});feedPlate(r,AB.plateHit);}
   for(const b of buildings){const p=solid(b)&&b.hpNow>0?partHit(b,box,true):null;if(p){brace(b);damageBuilding(b,AB.beamBuilding,'impact');topple(b);break;}}
   if(sw.n<=0){r.swing=null;r.stagger=AB.comboRecover;r.cooldown=AB.comboRecover+AB.comboCooldown;}}
  return;}
 if(r.stagger>0)return;
 if(r.windup>0){r.windup=Math.max(0,r.windup-dt);if(r.windup>0)return;
  if(r.attack==='combo')r.swing={n:AB.comboHits,t:0};
  else if(r.attack==='stomp'){const cx=rc;r.wave={x:cx,y:r.y+r.h,t:0};if(dx<=AB.stompReach+player.w/2&&grounded){hits.push({damage:AB.stompDamage,strength:AB.stompKnock,direction:toward});feedPlate(r,AB.plateHit);}
   for(const b of buildings)if(solid(b)&&b.hpNow>0&&b.kind==='tiny'&&b.x<cx+AB.stompReach&&b.x+b.w>cx-AB.stompReach)damageBuilding(b,b.hpNow,'impact');r.stagger=AB.stompRecover;r.cooldown=AB.stompRecover+.4;}
  else if(r.attack==='butt'){const mx=Math.max(0,Math.min(worldWidth-r.w,(r.mark??pcx)-r.w/2));r.hop={t:0,x0:r.x,x1:mx,y0:r.y,y1:groundAt(mx+r.w/2)-r.h};}
  else if(r.attack==='beam'){const full=(r.plate??0)>=1;if(full)r.plate=0;const [ox,oy]=atomMouth(r),a=Math.atan2(player.y+player.h*.5-oy,pcx-ox);
   r.abeam={ox,oy,dx:Math.cos(a),dy:Math.sin(a),len:0,t:full?AB.fullTime:AB.beamTime,full,stop:false,hits:new Map()};}
  else if(r.attack==='rave')r.rave={t:AB.raveTime,beams:[],hits:new Map()};
  return;}
 // He walks the kaiju down; he never walks through a building (he shoulders into it).
 if(dx>AB.comboRange*.8){let nx=r.x+toward*AB.walk*dt;for(const b of buildings){const p=solid(b)&&b.hpNow>0?partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true):null;if(p){nx=toward>0?p.x-r.w:p.x+p.w;if(r.cooldown<=0){damageBuilding(b,AB.beamBuilding*2,'impact');topple(b);}break;}}
  if(overlaps({x:nx,y:r.y,w:r.w,h:r.h},player))nx=r.x;r.x=Math.max(0,Math.min(worldWidth-r.w,nx));}
 r.y=groundAt(r.x+r.w/2)-r.h;
 if(r.cooldown>0)return;
 const frac=r.hp/r.maxHP,n=(r.combo??0)+1;
 const rave=!r.raved&&(env.raveReady??frac<AB.raveBelow);
 const move:Rival['attack']|null=rave?'rave':dx<=AB.comboRange+r.w/2?(n%AB.stompEvery===0?'stomp':'combo'):dx>=AB.hopMin&&dx<=AB.hopMax&&n%AB.hopEvery===0?'butt':dx>=AB.beamMin?'beam':null;
 if(move){r.combo=n;beginAtom(r,move,player);}}
// ---- MechaKaiban's kit (MECHAKAIBAN_BOSS, TYO card 6). Brawl, gun, lock, fly: punches and a thruster check up close, minigun bursts at mid range,
// missile locks off a 4-missile payload (reloaded at each break), the rocket boots to reposition and fire from the air until the tank runs dry (landed
// empty, he vents: the opening), and the chest cannon at each break.
export type MKMissile={x:number,y:number,vx:number,vy:number,life:number,trail:[number,number][],dead?:boolean,from?:Building|null};// from: the building it was launched inside, if any (it climbs out of that one)
export type MKState={pay:number,fuel:number,breaks:number,vent:number,downed:number,fired:number,landed:number,
 fly:{phase:'up'|'hover'|'down',t:number,y0:number,gun:number}|null,punch:{n:number,t:number}|null,check:{dir:number,ran:number,hit:boolean}|null,
 burst:{n:number,t:number}|null,tracers:{x:number,y:number,vx:number,vy:number,life:number,from?:Building|null}[],missiles:MKMissile[],booms:{x:number,y:number,t:number}[],
 cannon:{t:number,dir:number,ox:number,oy:number,len:number,hits:Map<object,number>}|null,lockX:number,lockY:number,
 // `held`: a cannon finale (TYO card 8, src/game.ts) owns the breaks: his own break and cannon below never fire.
 held?:boolean};
// The kaiju's key in the cannon's tick map (the rect passed in each frame is a fresh object, so it can't be the key).
const MK_PLAYER={};
export const mkBossState=():MKState=>({pay:MKB.payload,fuel:MKB.fuel,breaks:0,vent:0,downed:0,fired:0,landed:0,fly:null,punch:null,check:null,burst:null,tracers:[],missiles:[],booms:[],cannon:null,lockX:0,lockY:0});
export const mkTelegraph=(a:Rival['attack'])=>a==='combo'?MKB.punchTelegraph:a==='stampede'?MKB.checkTelegraph:a==='shotgun'?MKB.gunTelegraph:a==='lob'?MKB.lockTelegraph:a==='beam'?MKB.cannonCharge:P.bossTelegraph;
// The arm guns and the chest: points on his box (the placeholder's; the art can move them).
const mkArm=(r:Rival)=>({x:r.x+r.w/2+r.face*r.w*.42,y:r.y+r.h*.42}),mkChest=(r:Rival)=>({x:r.x+r.w/2+r.face*r.w*.3,y:r.y+r.h*.38});
// A missile or a round meeting a building: the first solid part along the way.
const mkWall=(buildings:Building[],x:number,y:number,skip:Building|null=null)=>buildings.find(b=>b!==skip&&solid(b)&&b.hpNow>0&&!!partHit(b,{x:x-3,y:y-3,w:6,h:6},true))??null;
function mkBoom(r:Rival,x:number,y:number,player:Rect,buildings:Building[],hits:Hit[]){const k=r.mk!;k.booms.push({x,y,t:0});
 const near=(q:Rect)=>{const nx=Math.max(q.x,Math.min(x,q.x+q.w)),ny=Math.max(q.y,Math.min(y,q.y+q.h));return Math.hypot(nx-x,ny-y)<=MKB.blastRadius;};
 if(near(player))hits.push({damage:MKB.blastDamage,strength:MKB.blastKnock,direction:player.x+player.w/2>=x?1:-1});
 for(const b of buildings)if(solid(b)&&b.hpNow>0&&circleHits(b,x,y,MKB.blastRadius))damageBuilding(b,MKB.blastBuilding,'impact');}
function mkGun(r:Rival,player:Rect,bs:Building[]){const k=r.mk!,a=mkArm(r),tx=player.x+player.w/2,ty=player.y+player.h*.55,ang=Math.atan2(ty-a.y,tx-a.x)+(Math.random()-.5)*MKB.roundSpread*Math.PI/90;
 k.tracers.push({x:a.x,y:a.y,vx:Math.cos(ang)*MKB.roundSpeed,vy:Math.sin(ang)*MKB.roundSpeed,life:MKB.roundLife,from:mkWall(bs,a.x,a.y)});}
function mkLaunch(r:Rival,bs:Building[]){const k=r.mk!,a=mkArm(r);if(k.pay<=0)return;k.pay--;k.fired++;k.missiles.push({x:a.x,y:a.y-10,vx:r.face*MKB.missileSpeed*.4,vy:-MKB.missileSpeed*.7,life:MKB.missileLife,trail:[],from:mkWall(bs,a.x,a.y-10)});}
// Everything in flight, whatever he's doing.
function mkFlight(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:Hit[]){const k=r.mk!;
 for(const t of k.tracers){const ox=t.x,oy=t.y;t.x+=t.vx*dt;t.y+=t.vy*dt;t.life-=dt;
  if(segmentHits(ox,oy,t.x,t.y,player,3)){hits.push({damage:MKB.roundDamage,strength:0,direction:Math.sign(t.vx)||1});t.life=0;continue;}
  const w=mkWall(buildings,t.x,t.y,t.from??null);if(w){damageBuilding(w,MKB.roundBuilding,'impact');t.life=0;continue;}if(t.y>=groundAt(t.x))t.life=0;}
 k.tracers=k.tracers.filter(t=>t.life>0&&t.x>=0&&t.x<=worldWidth);
 const tx=player.x+player.w/2,ty=player.y+player.h*.5;
 for(const m of k.missiles){if(m.dead)continue;m.life-=dt;const want=Math.atan2(ty-m.y,tx-m.x),now=Math.atan2(m.vy,m.vx);let da=want-now;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  const a=now+Math.max(-MKB.missileTurn*dt,Math.min(MKB.missileTurn*dt,da));m.vx=Math.cos(a)*MKB.missileSpeed;m.vy=Math.sin(a)*MKB.missileSpeed;m.x+=m.vx*dt;m.y+=m.vy*dt;
  m.trail.push([m.x,m.y]);if(m.trail.length>14)m.trail.shift();
  if(overlaps({x:m.x-6,y:m.y-6,w:12,h:12},player)||(m.life<MKB.missileLife-MKB.missileClimb&&mkWall(buildings,m.x,m.y,m.from??null))||m.y>=groundAt(m.x)||m.life<=0){m.dead=true;mkBoom(r,m.x,m.y,player,buildings,hits);}}
 k.missiles=k.missiles.filter(m=>!m.dead);for(const b of k.booms)b.t+=dt;k.booms=k.booms.filter(b=>b.t<.5);}
export function beginMecha(r:Rival,move:Rival['attack'],player:Rect){const k=r.mk!;r.attack=move;r.windup=mkTelegraph(move);if(move==='lob'){k.lockX=player.x+player.w/2;k.lockY=player.y+player.h/2;}}
function tickMechaBoss(r:Rival,dt:number,player:Rect,worldWidth:number,buildings:Building[],hits:Hit[]){
 r.clock=(r.clock??0)+dt;const k=r.mk!,pcx=player.x+player.w/2,rc=r.x+r.w/2,toward=pcx>=rc?1:-1,dx=Math.abs(pcx-rc);
 mkFlight(r,dt,player,worldWidth,buildings,hits);
 if(r.attack==='lob'&&r.windup>0){k.lockX=pcx;k.lockY=player.y+player.h/2;}
 // A break: he reloads the payload and the chest cannon comes (unless something's already under way: then as soon as it ends).
 const frac=r.hp/r.maxHP;if(!k.held&&k.breaks<MKB.breaks.length&&frac<MKB.breaks[k.breaks]&&!k.cannon&&!k.check&&!(r.attack==='beam'&&r.windup>0)){k.breaks++;k.pay=MKB.payload;k.punch=null;k.burst=null;r.stagger=0;r.face=toward;beginMecha(r,'beam',player);}
 // The cannon: straight along his facing, through everything.
 const c=k.cannon;if(c){c.t-=dt;const ch=mkChest(r);c.ox=ch.x;c.oy=ch.y;c.len=MKB.cannonRange;const half=MKB.cannonWidth/2,x0=c.dir>0?c.ox:c.ox-c.len,box={x:x0,y:c.oy-half,w:c.len,h:half*2},now=r.clock;
  const tick=(o:object)=>{if(now-(c.hits.get(o)??-9)<MKB.cannonTick)return false;c.hits.set(o,now);return true;};
  for(const b of buildings)if(solid(b)&&b.hpNow>0&&partHit(b,box,true)&&tick(b))damageBuilding(b,MKB.cannonBuilding,'impact');
  if(overlaps(box,player)&&tick(MK_PLAYER))hits.push({damage:MKB.cannonDamage,strength:MKB.cannonKnock,direction:c.dir});
  if(c.t<=0){k.cannon=null;r.stagger=MKB.cannonRecover;r.cooldown=MKB.cannonRecover+.4;}return;}
 // The boots: up, a hover with the guns going, down; landed on an empty tank he vents.
 const f=k.fly;if(f){f.t+=dt;const gy=groundAt(rc)-r.h;
  if(f.phase==='up'){const q=Math.min(1,f.t/MKB.riseTime);r.y=f.y0-Math.sin(q*Math.PI/2)*MKB.hoverUp;if(q>=1){f.phase='hover';f.t=0;}}
  else if(f.phase==='hover'){k.fuel=Math.max(0,k.fuel-dt);r.face=toward;r.y=f.y0-MKB.hoverUp+Math.sin(f.t*3)*4;f.gun-=dt;
   if(r.windup>0){r.windup=Math.max(0,r.windup-dt);if(r.windup===0){if(r.attack==='lob')mkLaunch(r,buildings);else k.burst={n:MKB.rounds,t:0};}}
   else if(f.gun<=0){f.gun=MKB.airGun;beginMecha(r,k.pay>0&&(r.combo=(r.combo??0)+1)%2===0?'lob':'shotgun',player);}
   if(k.burst){k.burst.t-=dt;if(k.burst.t<=0){k.burst.t=MKB.roundGap;k.burst.n--;mkGun(r,player,buildings);if(k.burst.n<=0)k.burst=null;}}
   if(k.fuel<=0){f.phase='down';f.t=0;r.windup=0;k.burst=null;}}
  else{r.y=Math.min(gy,r.y+MKB.fallSpeed*dt);if(r.y>=gy){r.y=gy;k.fly=null;k.landed++;k.vent=MKB.vent;r.stagger=MKB.vent;r.cooldown=MKB.vent+.3;}}
  return;}
 if(k.vent>0){k.vent=Math.max(0,k.vent-dt);r.y=groundAt(r.x+r.w/2)-r.h;return;}
 if(k.fuel<MKB.fuel&&!k.fly)k.fuel=Math.min(MKB.fuel,k.fuel+dt*MKB.fuel/6);
 // The check: a short shoulder charge down his lane.
 const ck=k.check;if(ck){const step=MKB.checkSpeed*dt;let nx=r.x+ck.dir*step;ck.ran+=step;
  for(const b of buildings){const p=solid(b)&&b.hpNow>0?partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true):null;if(p){damageBuilding(b,MKB.checkBuilding,'impact');nx=ck.dir>0?p.x-r.w:p.x+p.w;ck.ran=MKB.checkReach;break;}}
  if(!ck.hit&&overlaps({x:nx,y:r.y,w:r.w,h:r.h},player)){ck.hit=true;hits.push({damage:MKB.checkDamage,strength:MKB.checkKnock,direction:ck.dir});nx=ck.dir>0?player.x-r.w:player.x+player.w;ck.ran=MKB.checkReach;}
  r.x=Math.max(0,Math.min(worldWidth-r.w,nx));r.y=groundAt(r.x+r.w/2)-r.h;if(ck.ran>=MKB.checkReach){k.check=null;r.stagger=MKB.checkRecover;r.cooldown=MKB.checkRecover+.4;}return;}
 // The punches on a beat.
 const pu=k.punch;if(pu){pu.t-=dt;if(pu.t<=0){pu.n--;pu.t=MKB.punchGap;const box={x:r.face>0?r.x+r.w*.5:r.x+r.w*.5-MKB.punchReach,y:r.y,w:MKB.punchReach,h:r.h};
   if(overlaps(box,player))hits.push({damage:MKB.punchDamage,strength:MKB.punchKnock,direction:r.face});
   for(const b of buildings){const p=solid(b)&&b.hpNow>0?partHit(b,box,true):null;if(p){damageBuilding(b,MKB.blastBuilding*.5,'impact');break;}}
   if(pu.n<=0){k.punch=null;r.stagger=MKB.punchRecover;r.cooldown=MKB.punchRecover+MKB.punchCooldown;}}return;}
 // The minigun burst.
 if(k.burst){k.burst.t-=dt;if(k.burst.t<=0){k.burst.t=MKB.roundGap;k.burst.n--;mkGun(r,player,buildings);if(k.burst.n<=0){k.burst=null;r.stagger=MKB.gunRecover;r.cooldown=MKB.gunRecover+MKB.gunCooldown;}}return;}
 if(r.stagger>0)return;
 if(r.windup>0){r.windup=Math.max(0,r.windup-dt);if(r.windup>0)return;
  if(r.attack==='combo')k.punch={n:MKB.punches,t:0};
  else if(r.attack==='stampede')k.check={dir:r.face,ran:0,hit:false};
  else if(r.attack==='shotgun')k.burst={n:MKB.rounds,t:0};
  else if(r.attack==='lob'){mkLaunch(r,buildings);r.stagger=.3;r.cooldown=MKB.lockCooldown;}
  else if(r.attack==='jet'){k.fly={phase:'up',t:0,y0:r.y,gun:.4};}
  else if(r.attack==='beam'){const ch=mkChest(r);k.cannon={t:MKB.cannonTime,dir:r.face,ox:ch.x,oy:ch.y,len:MKB.cannonRange,hits:new Map()};}
  return;}
 // He walks the kaiju down to punching range when there's nothing better to do; he shoulders into buildings rather than through them.
 if(dx>MKB.punchRange*.8&&(dx>MKB.gunRange||r.cooldown>0)){let nx=r.x+toward*MKB.walk*dt;for(const b of buildings){const p=solid(b)&&b.hpNow>0?partHit(b,{x:nx,y:r.y,w:r.w,h:r.h},true):null;if(p){nx=toward>0?p.x-r.w:p.x+p.w;break;}}
  if(overlaps({x:nx,y:r.y,w:r.w,h:r.h},player))nx=r.x;r.x=Math.max(0,Math.min(worldWidth-r.w,nx));}
 r.y=groundAt(r.x+r.w/2)-r.h;
 if(r.cooldown>0)return;
 const n=(r.combo??0)+1;r.combo=n;
 const move:Rival['attack']=dx<=MKB.punchRange+r.w/2?(n%MKB.checkEvery===0?'stampede':'combo'):dx>=MKB.bootsMin&&k.fuel>=MKB.fuel&&n%MKB.bootsEvery===0?'jet':k.pay>0&&n%MKB.lockEvery===0?'lob':dx<=MKB.gunRange?'shotgun':k.pay>0?'lob':'shotgun';
 r.face=toward;beginMecha(r,move,player);}
