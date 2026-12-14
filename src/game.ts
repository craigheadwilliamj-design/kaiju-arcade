import {MECHA as MK,OPERA,HIVE,BLOOM,WHARF,NEST,HANGER,SYD1,THERMAL,TRAM,BATS,SYD2,SURF,KELP,SHELL,SYD3,SARG,XOCHI,CONEY,CONFIG as C,COMBAT as B,MILITARY as M,MILITARY_FEEL as MF,CAMPAIGN as P,EXPLORE as X,FEEL as F,VEHICLES as VC,MOVE as MV,CITY as Y,FLOORS as FL,RIVER as R,FIRE as FI,RUBBLE as RB,TWISTS as TW,RESPONSE as RS,MAINS as MN,TUNNEL as TN,ELEVATED as EL,WATER as W,SWIM,EBB,BOOM,SEABED as SB3,DEPTH,BLACKOUT as BO,JUNK,BAMBOO,NEON,BOXES,PORTAL,GRIDLOCK,FERRY,ESCALATOR,STRAY,FEEDER,BUNS,PIU_SIK,SF as SFC,RUNAWAY as RN,SF2,FOG as FOGC,CRACK as CK,GAS as GS,BRIDGE as BR,GATE as GT,KAIBAN_BOSS as KB,TLEZCATL_BOSS as TB,BELIAL_BOSS as BB,MYRMEX_BOSS as MB,SARGATHOTH_BOSS as SB,ATOMOTITAN_BOSS as AB,MECHAKAIBAN_BOSS as MKB,EMPIRE as EMP,NYC1,NYC3,PARADE as PD,BULL as BL,STEAM as ST,NYC2,NYC5,VOLCANO as VO,MEX1,MEX2,MEX3,ROCK,SINKHOLE,PICADO,STONE,LEAN,FLAG,TARP,ACID,AZTECA,FLOOD,EIFFEL,PAR1,PAR2,PAR3,GALLERY,IRON,FLYPAST,DRAIN,CANNON,MIRROR,FOUNTAIN,PROJECT,WALKER,LOCK,RESONANCE,TYO1,TYO2,TYO3,BEAMLOCK,FIREWORKS} from './config.ts';
import {groundAt,groundUnder,setTerrain,terrainPoints,hasTerrain,profileFrom,submerged,waterAt,waterSpans,bedAt,addMound,moundList,deckAt,pitAt,pitList,addPit,depthAt,setPlatforms,platformFloor,slopeAt} from './terrain.ts';
import {bandAt,bandSpeed,bandRuns,bandJump,blockedStep,drowning,safeGround,nearestDry,startDrown,tickDrown,slideX} from './water.ts';
import type {Band,Drown} from './water.ts';
import type {Deck} from './terrain.ts';
import {createRampage,feedRampage,tickRampage,rampageLevel,rampageMult,pointsHeat,gridOf,substations,gridPowered,createRoofProps,roofBox,wireSpan} from './city.ts';
import type {RoofProp,LiveWire} from './city.ts';
import {createParked,createLamps,createPoles,setVehicleLook,uproot,upright,impact,makeProp,spawnTraffic,tickDriving,onWater,tickFlying,launch,vehicleBox,mass,loose,grounded,liftedBuilding,VEHICLE_SPECS,EXPLOSIVE,CIVILIAN,createFleet,createGarageCars,BURNS} from './vehicles.ts';
import type {Vehicle} from './vehicles.ts';
import {startRolling,tickRolling,putOnCable,tickCable,releaseCables,rollDamage,downhill,tickTrain,derail,startRunaway} from './rolling.ts';
import {createShip,sinkShip,tickShip,shipSunk,hullBox,deckY} from './ship.ts';
import type {Ship} from './ship.ts';
import {fogAt} from './fog.ts';
import {NEW_YORK_BLOCK_ONE,DRILL_BLOCK,WATER_DRILL,CITIES,LEVELS,levelWidth,cityIndexOf} from './levels.ts';
import type {BlockDef,Mood} from './levels.ts';
import {createBuildings,damageBuilding,destruction,exitUnlocked,perfectBonus,solid,overlaps,canExitBlock,damageObjective,separateHorizontal,canTopple,toppleSpan,crushDamage,liftable} from './rules.ts';
import {wearFloor,floorAt,floorHeightOf} from './rules.ts';
import {createCombat,setGrowth,liftCap,canAct,scale,damageMultiplier,collectCrystal,creditDamage,tickCombat,light,beginHeavy,releaseHeavy,ranged,activateUltimate,activateSuper,cancelCharge,receiveHit,vulnerability,chargeArmor,holdfast,regenHP} from './combat.ts';
import type {Strike} from './combat.ts';
import {createMilitary,tickMilitary,spawnUnit,hitUnit as hitUnitBase,intercept,segmentHits,captureUnit,callStrike,GRABBABLE_UNITS,UNITS,WEAPONS,roadLane,ROAD_UNITS,smallArmsScale,blast,NAVAL_UNITS,setNavyUnderDecks,cruiseY,setCover,floatY} from './military.ts';
import type {MilitaryEvent} from './military.ts';
import type {Rect,Unit,Projectile} from './military.ts';
import {createPopulation,releaseOccupants,tickPopulation,civilianBox} from './population.ts';
import type {Permanent} from './campaign.ts';
import {readSaves,savePermanent,saveCheckpoint,newRun,resumeRun,checkpointOf,restartCity,latchBlock,nextBlock,conquerCity,advanceCity,loseRun,bossUnlock,initialsValid,KAIJU,FREE_PLAY_ONLY,CAMPAIGN,campaignCityIndex,routeLevels,freePlayLevels,unlockSecret,secretLevelOf,secretIds,exitTarget,kaijuFor,discardLegacySaves,migrateV2Saves} from './campaign.ts';
import type {Run,Checkpoint,StorageLike} from './campaign.ts';
import {createRival,hitRival,tickRival,surfaceBelow,lavaPool,beginBelial,belialTelegraph,beginMyrmex,myrmexTelegraph,killRivalDrones,myrmexPosts,setPost,beginSarg,sargTelegraph,tearHoldfast,anchorSarg,tangleKaiju,beginAtom,atomTelegraph,atomMouth,feedPlate,beginMecha} from './rival.ts';import type {Crust,RivalEnv} from './rival.ts';
import type {Rival} from './rival.ts';
import {hitParts,solidParts,partHit,hitsBox,partAt,circleHits,topAt,roofUnder,nearestPart,clipParts,shapeParts,resetParts} from './hitbox.ts';
import type {HitPart,Part} from './hitbox.ts';
import {loopLead,artHeight,SPRITES,moveList,hudScore,ROSTER,ENDINGS,INTRO_DURATION,INTRO_SCENES,introScene,selectable,freePlayable,rosterInfo,validFreePlay,canViewEnding,endingFor,loadPresentationArt,loadKaijuArt,loadBossArt,hasSprite,hasAnim,framePoint,holdPoint,holdBite,aimTime,spinFrom,animDuration,animImpact,drawSilhouette,drawMenuBackdrop,drawIntro,drawEnding} from './presentation.ts';
import type {FreePlayChoice} from './presentation.ts';
import {createTouch,touchDevice} from './touch.ts';
const canvas=document.querySelector<HTMLCanvasElement>('#game')!;
const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;
// The game draws in 960x540 units, but the canvas holds a whole number of device pixels per unit (enough to cover its on-screen
// size) and the browser smooths that down to fit. At 960x540 stretched by CSS, sprites were resampled twice by uneven amounts,
// which left ragged edges and stray pixels on enlarged art (Stage 3).
let res=0;
function fitCanvas(){if(!canvas.getBoundingClientRect||!ctx.setTransform)return; // headless test canvas
 const n=Math.max(1,Math.min(touchUI()?2:4,Math.ceil(canvas.getBoundingClientRect().width*(window.devicePixelRatio||1)/960-.02)));
 if(n!==res){res=n;canvas.width=960*n;canvas.height=540*n;}ctx.setTransform(n,0,0,n,0,0);ctx.imageSmoothingEnabled=false;}
const overlay=document.querySelector<HTMLDivElement>('#overlay')!;
type Mode='title'|'playing'|'paused'|'confirm'|'results'|'gameover'|'setup'|'progress'|'scores'|'conquered'|'intro'|'selection'|'freeplay-select'|'gallery'|'ending'|'settings';
let mode:Mode='title',buildings=createBuildings(NEW_YORK_BLOCK_ONE),score=0,camera=0,cameraY=0,zoom=C.zoom,time=0,shake=0,cleared=false,action='',actionTime=0;
const keys=new Set<string>();
let storage:StorageLike|undefined;try{storage=window.localStorage;}catch{}
migrateV2Saves(storage);discardLegacySaves(storage);let {permanent,checkpoint,available:storageOK}=readSaves(storage);
let run:Run|null=null,session:'campaign'|'drill'|'freeplay'='drill',citySettled=false;
let activeKaiju='Mogurodon',selectedKaiju='Mogurodon',pendingInitials='AAA',freeBlockStart=0;
let freeChoice:FreePlayChoice={kaiju:'Mogurodon',city:0,boss:''};// boss '' = the city's own rival, set when the screen opens
let introElapsed=0,introCount=0,introIndex=-1,endingName='Mogurodon',endingSource:'gallery'|'completion'='gallery';
function bossName(){return session==='freeplay'?freeChoice.boss:CITIES[cityIndex].boss;}
function ultimateLabel(){return activeKaiju==='Mogurodon'?'SEISMIC RUPTURE':activeKaiju==='Kaiban'?'STAMPEDE':activeKaiju==='Tlézcatl'?'ERUPTION':activeKaiju==='Belial'?'ACID DELUGE':activeKaiju==='Myrmex'?'THE SWARM':activeKaiju==='Sargathoth'?'VERDANT ERUPTION':activeKaiju==='Atomotitan'?'ATOM RAVE':activeKaiju==='MechaKaiban'?'CHEST BEAM CANNON':'ULTIMATE PREVIEW';}
// MechaKaiban's stages are presented as Mark I/II/III upgrades; everyone else evolves through numbered stages.
function stageLabel(stage=combat.stage){return activeKaiju==='MechaKaiban'?`MARK ${['I','II','III'][stage-1]||stage}`:`STAGE ${stage}`;}
function stageHud(stage=combat.stage){return activeKaiju==='MechaKaiban'?stageLabel(stage):`STAGE 0${stage}`;}
const DISPLAY_KEY='kaiju-arcade:display:v1';type TouchPref='auto'|'on'|'off';let display={integer:false,shake:true,touch:'auto' as TouchPref};
try{const saved=JSON.parse(storage?.getItem(DISPLAY_KEY)||'null');if(saved?.version===1)display={integer:!!saved.integer,shake:saved.shake!==false,touch:['on','off'].includes(saved.touch)?saved.touch:'auto'};}catch{}
// Touch controls (src/touch.ts): on for phones and tablets unless Settings say otherwise; ?touch=1 in the address forces them on.
const touchForced=(()=>{try{return new URLSearchParams(location.search).get('touch')==='1';}catch{return false;}})();
function touchUI(){return touchForced||display.touch==='on'||display.touch==='auto'&&touchDevice();}
const DEV_KEY='kaiju-arcade:dev:v1';let devUnlock=false;try{devUnlock=JSON.parse(storage?.getItem(DEV_KEY)||'null')?.unlockAll===true;}catch{}
function setDev(v:boolean){devUnlock=v;try{storage?.setItem(DEV_KEY,JSON.stringify({unlockAll:v}));}catch{}}
// Dev toggle: a view of the save with every kaiju, city and secret unlocked. Never persisted; progress writes still use the real `permanent`.
function access():Permanent{return devUnlock?{...permanent,unlocked:[...KAIJU],conquered:[...CAMPAIGN],secrets:secretIds(),gallery:[...KAIJU]}:permanent;}
function applyDisplay(){const frame=document.querySelector<HTMLElement>('#frame')!;document.body?.classList.toggle('touch',touchUI());if(display.integer){const space=Math.max(0,Math.min(1160,(window.innerWidth||960)-40)),factor=Math.floor(space/960);frame.style.width=factor>=1?`${960*factor}px`:'';}else frame.style.width='';}
function saveDisplay(){try{storage?.setItem(DISPLAY_KEY,JSON.stringify({version:1,...display}));}catch{}applyDisplay();}
let cityIndex=0,blockIndex=0,block=LEVELS[0][0],worldWidth=levelWidth(block);
// The mood the level is drawn in: the city's own, or the night mood on a level that sets `night` (Times Square). Read wherever the mood is.
// A level with `moodRamp` blends its mood stops at the camera's centre (colours and `lights` lerp, `rain`/`smog` come from the nearer stop); cached per camera spot.
const hexOk=(c:string)=>/^#[0-9a-f]{6}$/i.test(c);
let moodKey='',moodCache:Mood|null=null;
function rampStop(n:Mood|string):Mood{return typeof n!=='string'?n:n==='day'?CITIES[cityIndex].mood:n==='night'?NYC2.night:NYC2[n as 'dusk'|'dawn'|'golden'|'predawn'];}
function blendMood(stops:[number,Mood|string][],x:number):Mood{
 const i=stops.findIndex(([sx])=>sx>x);if(i<0)return rampStop(stops[stops.length-1][1]);if(i===0)return rampStop(stops[0][1]);
 const [x0,n0]=stops[i-1],[x1,n1]=stops[i],a=rampStop(n0),b=rampStop(n1),t=(x-x0)/Math.max(1,x1-x0),mix=(p:string,q:string)=>hexOk(p)&&hexOk(q)?mixHex(p,q,t):t<.5?p:q,near=t<.5?a:b;
 return {top:mix(a.top,b.top),bottom:mix(a.bottom,b.bottom),far:mix(a.far,b.far),mid:mix(a.mid,b.mid),near:mix(a.near,b.near),win:mix(a.win,b.win),lights:a.lights+(b.lights-a.lights)*t,sun:mix(a.sun,b.sun),rain:near.rain,smog:near.smog};}
// A level that sets `rain` (TYO rework) rains whatever its mood says: the same mood, wet (one copy per source mood, so identity-keyed caches hold).
const rainy=new WeakMap<Mood,Mood>();
function wetMood(m:Mood):Mood{if(!block.rain||m.rain)return m;let w=rainy.get(m);if(!w){w={...m,rain:true};rainy.set(m,w);}return w;}
function baseMood():Mood{
 if(!block.moodRamp)return wetMood(block.night?NYC2.night:CITIES[cityIndex].mood);
 const x=camera+viewW()/2,key=`${cityIndex}:${blockIndex}:${x}`;if(key!==moodKey||!moodCache){moodKey=key;moodCache=wetMood(blendMood(block.moodRamp,x));}return moodCache;}
// ---- Mexico City: Popocatépetl's schedule (card 2; docs/MEX_REWORK.md). State 0 (no `volcano` on the level) is today's skyline and changes nothing. ----
// `volcano` 1 wisp, 2 plume, 3 ash, 4 erupting. The schedule is scripted per level (BlockDef.volcano), never driven by how much the player burns: the only
// inputs are the level's state, its `volcanoOn:'target'` trigger and Tlézcatl's Eruption (a flare at 2+, bombs at 4).
let volcano=0,volcanoOn=false,volcanoAshLate:number|undefined,volcanoFlare=0,volcanoFlares=0,volcanoPuffs:number[]=[],volcanoQueue:{t:number,x:number}[]=[],volcanoBlown=0,volcanoDropped=0,volcanoMoodKey:Mood|null=null,volcanoMoodState=0,volcanoMoodOut:Mood|null=null;
function resetVolcano(){volcano=block.volcano??0;volcanoOn=block.volcanoOn==='target';volcanoAshLate=block.ashLate;volcanoFlare=0;volcanoFlares=0;volcanoPuffs=[];volcanoQueue=[];volcanoBlown=0;volcanoDropped=0;}
function setVolcano(state:number,o:{on?:boolean,ashLate?:number}={}){volcano=Math.max(0,Math.min(4,Math.round(state)));volcanoOn=!!o.on;volcanoAshLate=o.ashLate;volcanoQueue=[];}
// One extra puff rises from the crater (a level's arrival calls this: card 3 wires Templo Mayor's). Does nothing at state 0.
function volcanoPuff(){if(volcano>0)volcanoPuffs.push(time);}
// Ash is falling: states 3 and 4, and state 2 once the kaiju is past the level's `ashLate`.
function ashActive(){return volcano>=3||(volcano===2&&volcanoAshLate!==undefined&&player.x>volcanoAshLate);}
// An Eruption (the blast): the crater flares and the ground shakes lightly at state 2 and up; at state 4 it also calls volcanic bombs down.
function volcanoErupted(){if(volcano<2)return;volcanoFlare=VO.flareSeconds;volcanoFlares++;shake=Math.max(shake,VO.tremor);
 if(volcano===4)for(let i=0;i<VO.bombs;i++)volcanoQueue.push({t:Math.random()*VO.bombDelay,x:player.x+bodyWidth()/2+(Math.random()*2-1)*VO.bombRange});}
function tickVolcano(dt:number){if(!volcano)return;
 volcanoFlare=Math.max(0,volcanoFlare-dt);volcanoPuffs=volcanoPuffs.filter(t=>time-t<VO.puffSeconds);
 // The scripted eruption: a level that starts at 3 with `volcanoOn:'target'` goes to 4 the moment its stronghold target falls (once: it is state 4 afterwards).
 if(volcanoOn&&volcano===3&&objective?.shattered){volcano=4;volcanoBlown++;volcanoFlare=VO.erupt.flare;volcanoFlares++;shake=Math.max(shake,VO.erupt.shake);announce({label:VO.erupt.banner,side:0,life:VO.erupt.bannerSeconds});action=VO.erupt.banner;actionTime=VO.erupt.bannerSeconds;}
 // Bombs fall in from above the view, ballistic like the Eruption's own globs: they hit what they fall on (never the player) and leave a small lava pool.
 const top=C.ground-(C.ground+cameraY)/zoom-60;
 for(const q of volcanoQueue)q.t-=dt;
 for(const q of volcanoQueue.filter(q=>q.t<=0)){const x=Math.max(4,Math.min(worldWidth-4,q.x));volcanoDropped++;
  globs.push({x,y:top,vx:(Math.random()*2-1)*40,vy:VO.bombSpeed,grav:B.eruptGravity,life:6,damage:VO.bombDamage*damageMultiplier(combat),size:VO.bombSize*Math.sqrt(scale(combat))*(.8+Math.random()*.4),ult:true,bomb:true});}
 volcanoQueue=volcanoQueue.filter(q=>q.t>0);}
// The mood the level is drawn in, darkened by the volcano at states 3 and 4 (smog on, a dimmer sun; red and black when erupting). Cached per source mood and state.
// HK card 4: in a blackout level's neon pulse the lit windows flash pink.
function moodNow():Mood{const m=moodCore();return neonPulse()?{...m,win:BO.neon}:m;}
function moodCore():Mood{const m=baseMood();if(volcano<3)return bloomMood(swarmMood(m));
 if(volcanoMoodKey===m&&volcanoMoodState===volcano&&volcanoMoodOut)return volcanoMoodOut;
 const t=VO.tint[volcano-3],mx=(a:string,b:string)=>hexOk(a)?mixHex(a,b,t.k):b;volcanoMoodKey=m;volcanoMoodState=volcano;
 return volcanoMoodOut={...m,top:mx(m.top,t.top),bottom:mx(m.bottom,t.bottom),far:mx(m.far,t.far),mid:mx(m.mid,t.mid),near:mx(m.near,t.near),sun:mx(m.sun,t.sun),smog:true};}
// The swarm's states 3 and 4 tint the mood toward a bruised grey (HIVE.tint), cached per source mood and state like the volcano's. Nothing below 3.
function swarmMood(m:Mood):Mood{if(swarmState<3)return m;if(swarmMoodKey===m&&swarmMoodState===swarmState&&swarmMoodOut)return swarmMoodOut;
 const t=HIVE.tint[swarmState-3],mx=(a:string,b:string)=>hexOk(a)?mixHex(a,b,t.k):b;swarmMoodKey=m;swarmMoodState=swarmState;
 return swarmMoodOut={...m,top:mx(m.top,t.top),bottom:mx(m.bottom,t.bottom),far:mx(m.far,t.far),mid:mx(m.mid,t.mid),near:mx(m.near,t.near),sun:mx(m.sun,t.sun)};}
// A light-driven switch: a hard threshold at `t` normally, a smooth 0..1 ramp `w` wide around it on a level with `moodRamp`.
function thr(l:number,t:number,w=.2){return block.moodRamp?Math.max(0,Math.min(1,(l-(t-w/2))/w)):l>t?1:0;}
// The stronghold's target: the central crystal by default; a SF level's `target` makes it a clock tower or a command post (same HP, same hit rules, a taller or wider box).
let objective:{x:number,hp:number,maxHP:number,shattered:boolean,w:number,h:number,art:'crystal'|'clock'|'command'|'pyramid'|'cutter'|'fort'|'exchange'|'arena'|'terminal'|'palace'|'campo'|'mairie'|'nave'|'invalides'|'signal'|'townhall'|'fleetbase'|'kidotai'|'tocho'|'ichigaya',label:string,ship?:Ship,iron?:boolean}|null=null,rival:Rival|null=null;
// x ranges of the vehicles a level stations in the street (streetcars, cable cars, trolleys, fire trucks): no street lamp stands in or within 70 px of one, so a station can be walked up to and grabbed.
function stationBoxes():[number,number][]{return ([['tram',block.streetcars],['cablecar',block.cablecars],['bus',block.trolleys],['firetruck',block.firetrucks],['tether',block.balloons?.map(([x])=>x)],['pole',block.pole===undefined?undefined:[block.pole-FLAG.thick/2]],['stone',block.stone===undefined?undefined:[block.stone-STONE.d/2]]] as const).flatMap(([k,xs])=>(xs??[]).map(x=>[x,x+VEHICLE_SPECS[k].w] as [number,number]));}
function makeObjective(){const t=block.target,art=t?.art??'crystal',ship=art==='cutter'?createShip(t!.x,t!.scale??1):undefined,
 [w,h]=ship?[ship.w,ship.h+ship.deck]:art==='clock'?[SFC.clockW,SFC.clockH]:art==='command'?[SFC.commandW,SFC.commandH]:art==='pyramid'?[SF2.pyramidW,SF2.pyramidH]:art==='fort'?[NYC1.fortW,NYC1.fortH]:art==='exchange'?[NYC1.exchangeW,NYC1.exchangeH]:art==='arena'?[NYC3.arenaW,NYC3.arenaH]:art==='terminal'?[NYC2.terminalW,NYC2.terminalH]:art==='palace'?[MEX1.palaceW,MEX1.palaceH]:art==='campo'?[MEX2.campo.w,MEX2.campo.h]:art==='mairie'?[PAR1.mairieW,PAR1.mairieH]:art==='nave'?[PAR2.naveW,PAR2.naveH]:art==='invalides'?[PAR3.invalidesW,PAR3.invalidesH]:art==='signal'?[SYD1.signalW,SYD1.signalH]:art==='townhall'?[SYD2.townhallW,SYD2.townhallH]:art==='fleetbase'?[SYD3.fleetW,SYD3.fleetH]:art==='kidotai'?[TYO1.depotW,TYO1.depotH]:art==='tocho'?[TYO2.tochoW,TYO2.tochoH]:art==='ichigaya'?[TYO3.ichigayaW,TYO3.ichigayaH]:[60,100];
 return {x:t?t.x:worldWidth/2,hp:P.strongholdHP,maxHP:P.strongholdHP,shattered:false,w,h,art,label:t?.label??'CENTRAL CRYSTAL',...(ship?{ship}:{}),...(t?.iron?{iron:true}:{})};}
// A floating target (the cutter) rides the waterline and goes down with its hull; everything else stands on the street.
function obox(){const o=objective!;if(o.ship)return hullBox(o.ship,waterAt(o.x)??C.ground);return {x:o.x-o.w/2,y:groundAt(o.x)-o.h,w:o.w,h:o.h};}
// Growths are small crystal clumps; a `big` one is the formation under Portsmouth Square: the same thing, much larger and tougher.
function gbox(g:{x:number,big?:boolean}){const w=g.big?SFC.formationW:40,h=g.big?SFC.formationH:55;return {x:g.x-w/2,y:growthFloor(g)-h,w,h};}
// ---- San Francisco Act 1 (redesign phase 3) ----
// The tunnel pocket, garage pits, fireworks shops, lantern strings, fire trucks, police air/SWAT skins and the National Guard teaser.
// Everything here is opt-in per level (BlockDef in src/levels.ts); a block that sets none of it runs none of this.
type Lantern={x0:number,x1:number,h:number,n:number,burn:number[],lit:boolean[],ends:[typeof buildings[number]|null,typeof buildings[number]|null],fall?:number};
let pocketRoof:typeof buildings[number]|null=null,shows:{x:number,y:number,t:number,next:number}[]=[],strings:Lantern[]=[],guardCalled=false,guardUnits=new WeakSet<object>();
// Stationed units (garrison, police air, SWAT, the Guard) wait offscreen and join once the camera comes within spawn range: the military
// culls units far from the camera (M.despawnDistance), so they would otherwise vanish at the start of a long level.
let stations:{type:'police'|'patrol'|'soldier'|'helicopter'|'apc'|'tank'|'emplacement'|'artillery'|'jet',x:number,side:number,guard?:boolean,wait?:number,alt?:number,perch?:boolean}[]=[];
// The garage's cars appear on the pit floor half a second after it opens, once the slam's own shockwave has passed (it would punt them out).
let garageDrops:{t:number,x0:number,x1:number}[]=[];
let trucks=new Map<Vehicle,{mode:'idle'|'go'|'spray',x:number}>(),sprays:{x:number,y:number,vx:number,vy:number,life:number}[]=[];
const lanternX=(s:Lantern,i:number)=>s.x0+(i+.5)*(s.x1-s.x0)/s.n;
// A sealed pocket of BART tunnel: a pit under one roof box. The box is a building with an underside (src/hitbox.ts): its two end walls
// and a slab at street level stand on the pit floor, so the roof is a ceiling and the walls hold you in until it breaks; then the
// pit is an ordinary subway pit with the rubble in it.
// Jumping into the roof from below cracks it: harder the faster you were rising.
function bonkRoof(b:typeof buildings[number],speed:number){if(b.hpNow<=0)return;hit(b,Math.min(90,speed*.14),false,player.face,{x:player.x+bodyWidth()/2,y:C.ground});shake=Math.max(shake,4);if(b.hpNow<=0){action='BROKE OUT OF THE TUNNEL';actionTime=2;award(SFC.pocketPoints);}}
function setupPocket(){
 pocketRoof=null;if(!block.pocket)return;const {x0,x1,hp}=block.pocket,depth=pitDepth(),t=SFC.pocketThick,wall=SFC.pocketWall,w=x1-x0;
 const spec={x:x0,w,h:depth+t,hp,value:Math.round(hp/3),kind:'medium' as const,label:'',color:'#6a6f6c',slab:true,parts:[{x:0,w:wall,top:depth+t},{x:w-wall,w:wall,top:depth+t},{x:0,w,top:depth+t,base:depth}]};
 const r=createBuildings([spec])[0];r.base=C.ground+depth;buildings.push(r);pocketRoof=r;addPit(x0,x1,C.ground+depth);}
function setupSF(){
 shows=[];strings=[];guardCalled=false;sprays=[];trucks=new Map();
 strings=(block.lanterns??[]).map(([x0,x1,h])=>{const n=Math.max(3,Math.floor((x1-x0)/SFC.lanternSpacing)),near=(f:(b:typeof buildings[number])=>boolean)=>buildings.find(b=>b.kind!=='tiny'&&!b.landmark&&f(b))??null;
  return {x0,x1,h,n,burn:Array(n).fill(0),lit:Array(n).fill(false),ends:[near(b=>Math.abs(b.x+b.w-(x0+6))<10),near(b=>Math.abs(b.x-(x1-6))<10)]} as Lantern;});
 if(block.crystal!==undefined)growths.push({x:block.crystal,hp:SFC.formationHP,big:true});
}
// ---- San Francisco Act 2 (redesign phase 4) ----
// Runaway cable cars, the powerhouse, Lombard's tumbling cars, sea lions, Kaiban in the fog and the cutter. All opt-in per level.
type Lion={x:number,y:number,vx:number,state:'rest'|'flee'|'gone',t:number,zoo?:{sp:number,from:number},axo?:{from:number}};
let pendingRunaways:Vehicle[]=[],pendingTumble:{v:Vehicle,t:number}[]=[],tumbleArmed=false,powerhouseDown=false,loosed=0,lions:Lion[]=[],lionsEscaped=0;
let kaiban:{roared:boolean,roar:number}|null=null,exitSide:'west'|'east'='east';
function setupAct2(){
 pendingRunaways=[];pendingTumble=[];tumbleArmed=false;powerhouseDown=false;loosed=0;lions=[];lionsEscaped=0;kaiban=null;
 // Cable cars on their lines (one per line, alternating the way they start); the others stay where they are.
 const cc=vehicles.filter(v=>v.kind==='cablecar');(block.cableLines??[]).forEach((line,i)=>{const v=cc[i];if(!v)return;v.dir=i%2?-1:1;putOnCable(v,line);});
 // Runaways: cable cars that come loose rolling when the camera nears (they roll west, toward where the kaiju starts).
 for(const x of block.runaway??[]){const v=cc.find(c=>Math.abs(c.x-x)<6);if(v)pendingRunaways.push(v);}
 // Lombard: parked cars on the tumble slope wait for the kaiju.
 if(block.tumble){const [a,z]=block.tumble;vehicles.filter(v=>v.state==='parked'&&v.pole===undefined&&v.kind!=='lamp'&&v.kind!=='cablecar'&&v.x+v.w/2>=a&&v.x+v.w/2<z).sort((p,q)=>p.x-q.x).forEach((v,i)=>pendingTumble.push({v,t:i*RN.tumbleStagger}));}
 lions=(block.sealions??[]).map(x=>({x,y:groundAt(x)-14,vx:0,state:'rest' as const,t:Math.random()*3}));
 // Central Park Zoo (NYC Act 2): the same herd logic, an animal each, bolting away from the kaiju instead of for the water.
 lions.push(...(block.zoo??[]).map((x,i)=>({x,y:groundAt(x)-14,vx:0,state:'rest' as const,t:Math.random()*3,zoo:{sp:i%6,from:x}})));
 // Xochimilco's axolotls: on the canal bed, they bolt from the kaiju (tickAct2) and are gone.
 lions.push(...(block.axolotls??[]).map(x=>({x,y:axoY(x),vx:0,state:'rest' as const,t:Math.random()*3,axo:{from:x}})));
 if(block.kaiban)kaiban={roared:false,roar:0};
}
// What a rolling car does to what is in its way: a building it destroys is bowled through (it keeps most of its speed), one left
// standing wrecks it (launched on the careening car's terms); troops and other vehicles are shoved aside.
function crashRolling(v:Vehicle,dir:number,against?:object){
 v.runaway=false;if(!v.rewarded)rewardVehicle(v);const vx=Math.max(90,Math.abs(v.vx));
 launch(v,-dir*vx*RN.crashSpeed,-RN.crashLift,R.careenDamage);v.thrown=true;v.spin=-dir*4;if(against)v.hits.add(against);}
function rollImpacts(v:Vehicle){
 const dir=Math.sign(v.vx)||1,box=vehicleBox(v),cx=v.x+v.w/2,cy=v.y+v.h/2;
 if(v.kind==='ball'||v.kind==='stone')for(const c of population.civilians)if(!c.squashed&&!c.escaped&&overlaps(box,civilianBox(c))){c.squashed=true;award(NYC2.crowdPoints);ballCrowd++;}
 for(const b of buildings){if(!solid(b)||b.hpNow<=0||v.hits.has(b))continue;const p=partHit(b,box);if(!p)continue;
  v.hits.add(b);hit(b,rollDamage(v),false,dir,{x:cx,y:cy});spawnChunks(cx,cy,-dir,v.color,5);shake=Math.max(shake,6);
  if((b.hpNow<=0||runTrams.has(v))&&(v.plows??0)>1){v.plows!--;v.vx*=RN.plowKeep;if(!v.rewarded)rewardVehicle(v);continue;}
  v.x=dir>0?p.x-v.w-1:p.x+p.w+1;if(v.kind==='stone'){v.vx=0;v.state='parked';return;}if(v.kind==='ball'){const sp=Math.abs(v.vx);v.vx=0;v.state='parked';if(sp>=NYC2.ballChipSpeed)ballChip(v,-dir);return;}crashRolling(v,dir,b);return;}
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&!v.hits.has(u)&&overlaps(box,u)){v.hits.add(u);hitUnit(military,u,RN.unitDamage,'player',180*mass(v),dir,false,'thrown');}
 if(rival&&!rival.dead&&!v.hits.has(rival)&&overlaps(box,rival)){v.hits.add(rival);strikeRival(rollDamage(v)*.3,160*mass(v),dir);crashRolling(v,dir,rival);return;}
 if(objective&&!objective.shattered&&!v.hits.has(objective)&&overlaps(box,obox())){v.hits.add(objective);hitObjective(rollDamage(v)*.5);crashRolling(v,dir,objective);return;}
 for(const o of vehicles)if(o!==v&&loose(o)&&o.state!=='rolling'&&!v.hits.has(o)&&overlaps(box,vehicleBox(o))){v.hits.add(o);uproot(o);const fresh=!o.rewarded;launch(o,v.vx*VC.chainPush,-170/Math.sqrt(mass(o)),RN.unitDamage);o.hits.add(v);if(fresh)wreckFeel(o,dir,true);rewardVehicle(o);if(v.kind!=='ball'&&v.kind!=='stone')v.vx*=1-VC.chainPush*(v.kind==='wheel'||runTrams.has(v)?.05:.6);spawnChunks(o.x+o.w/2,o.y,dir,o.color,3);}
 // The kaiju is in its way too: it does not hurt a monster, it just wrecks the car.
 if(v.kind!=='ball'&&v.kind!=='stone'&&Math.abs(v.vx)>60&&overlaps(box,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()}))crashRolling(v,dir);
}
// ---- New York secret level: Coney Island (NYC rework card 7) ----
// The Ferris wheel stands on its base (a `wheelbase` building); breaking the base sets it loose, rolling (src/rolling.ts). The roller coaster's train shuttles on a
// raised track of `track` buildings and derails, then runs away, when the deck under it is gone. Both opt-in per level (`wheel`, `coaster`).
let wheelLoose=false,derailed=0;
const trackSections=()=>buildings.filter(b=>b.deco==='track');
// The world y of the track's deck at x, or null where no standing section is under it (a broken one, or the train has gone past the ends).
function trackDeck(x:number):number|null{for(const b of trackSections())if(b.hpNow>0&&!b.lifted&&b.topple===0&&x>=b.x&&x<=b.x+b.w){const y=topAt(b,x,true);if(y!==null)return y;}return null;}
function setupConey(){
 wheelLoose=false;derailed=0;
 if(block.wheel!==undefined){const v=createFleet('wheel',[block.wheel-CONEY.wheel.d/2],nextVehicle++,'#d9822b')[0];v.state='parked';vehicles.push(v);}
 if(block.coaster){const [a,z]=block.coaster,v=createFleet('coaster',[a+10],nextVehicle++,'#b9402f')[0];putOnCable(v,[a,z]);tickTrain(v,0,trackDeck);vehicles.push(v);}
}
function tickConey(dt:number){
 const wheel=vehicles.find(v=>v.kind==='wheel');
 if(wheel&&!wheelLoose){wheel.angle+=CONEY.wheel.spin*dt;const base=buildings.find(b=>b.deco==='wheelbase');
  if(base&&base.hpNow<=0){wheelLoose=true;startRolling(wheel,CONEY.wheel.shove,1);wheel.plows=CONEY.wheel.plows;banner={label:'THE WHEEL IS LOOSE',side:0,life:2.4};action='THE FERRIS WHEEL COMES OFF';actionTime=2.2;award(CONEY.wheel.points*.5);heatUp(10);shake=Math.max(shake,10);}}
 for(const v of vehicles)if(v.kind==='coaster'&&v.state==='cable'&&tickTrain(v,dt,trackDeck)==='derail'){derail(v);for(const b of trackSections())v.hits.add(b);/* the track it fell off is not something it hits on the way down (the broken section still stands a moment); once it lands and runs away it plows through what is left */derailed++;banner={label:'COASTER DERAILED',side:0,life:2.4};action='THE COASTER JUMPS THE TRACK';actionTime=2.2;award(CONEY.coaster.points*.5);heatUp(8);shake=Math.max(shake,8);}
}
// ---- New York Act 2 (NYC rework card 3) ----
// One Times Square's ball, Grand Central's concourse cave-in and Central Park's carriage horses (the zoo animals are the sea-lion herd, above).
// Every part is opt-in per level (src/levels.ts); a level that sets none of it runs none of this.
let ballFall:{x0:number,x:number,y0:number,t:number,dir:number}|null=null,ballsLoosed=0,ballCrowd=0,ballChips=0,ballShatters=0,ballChipT=-9,ballHinted=false,concourseOpen=false,concourseRoof:typeof buildings[number]|null=null,commutersDropped=0,carriagesBolted=0;
const bolted=new WeakSet<Vehicle>();
function setupNyc2(){ballFall=null;ballsLoosed=0;ballCrowd=0;ballChips=0;ballShatters=0;ballChipT=-9;ballHinted=false;concourseOpen=false;commutersDropped=0;carriagesBolted=0;concourseRoof=block.concourse?buildings.find(b=>b.deco==='concourse')??null:null;}
// The ball is knocked loose (its roof fixture broke: a blow to the roof, or the tower coming down): it falls to the street and rolls away from
// the kaiju, down Broadway.
function dropBall(r:{x:number,y:number,w:number,h:number},b:typeof buildings[number]){const cx=r.x+r.w/2,dir=cx>=player.x+bodyWidth()/2?1:-1;
 // It falls clear of the tower, on the side away from the kaiju, so it rolls off down the street instead of into the tower's own rubble.
 ballFall={x0:cx,x:dir>0?b.x+b.w+NYC2.ballSize:b.x-NYC2.ballSize,y0:r.y+r.w/2,t:0,dir};ballsLoosed++;
 award(NYC2.ballPoints);heatUp(10);shake=Math.max(shake,8);banner={label:'THE BALL IS LOOSE',side:0,life:2.4};action='THE BALL DROPS';actionTime=2;}
function openConcourse(){concourseOpen=true;const [x0,x1]=block.concourse!,floor=groundAt((x0+x1)/2)+pitDepth();addPit(x0,x1,floor);
 const n=NYC2.commuters;for(let i=0;i<n&&population.civilians.length<M.civilianMax;i++){population.civilians.push({x:x0+12+(i+.5)*(x1-x0-24)/n,variant:i%3,escaped:false,squashed:false,panicked:true});commutersDropped++;}
 for(let i=0;i<NYC2.police;i++){const u=spawnUnit(military,'police',x0+30+(i+.5)*(x1-x0-60)/NYC2.police,1);u.y=floor-u.h;pitted.add(u);}
 for(let x=x0;x<x1;x+=20)spawnChunks(x,groundAt(x)-pitDepth(),x<(x0+x1)/2?-1:1,'#b7ab8d',2,1.2);burst((x0+x1)/2,C.ground-6,'#cfc6a8',24);
 award(NYC2.concoursePoints);heatUp(12);shake=Math.max(shake,12);banner={label:'THE MAIN CONCOURSE',side:0,life:2.6};action='ROOF DOWN · INTO THE CONCOURSE';actionTime=2.2;}
function boltCarriage(v:Vehicle,from:number){bolted.add(v);const dir=v.x+v.w/2<from?-1:1;v.dir=dir;v.glide=NYC2.boltGlide;startRolling(v,NYC2.boltSpeed,dir);carriagesBolted++;
 for(const c of population.civilians)if(Math.abs(c.x-v.x)<480)c.panicked=true;action='THE HORSES BOLT';actionTime=1.2;}
function tickNyc2(dt:number){
 if(ballFall){ballFall.t+=dt;if(ballFall.t>=NYC2.ballFall){const f=ballFall;ballFall=null;const v=makeProp(nextVehicle++,'ball',f.x-NYC2.ballSize/2,'#e8ecff');v.state='parked';v.glide=NYC2.ballGlide;v.hp=NYC2.ballHp;v.y=groundAt(f.x)-v.h;vehicles.push(v);startRolling(v,NYC2.ballSpeed,f.dir);v.plows=8;
  burst(f.x,groundAt(f.x)-6,'#dfe6ff',18);shake=Math.max(shake,8);for(const c of population.civilians)if(Math.abs(c.x-f.x)<900)c.panicked=true;}}
 for(const v of vehicles){if(v.kind==='ball'&&v.state==='rolling')v.angle+=v.vx/(v.w/2)*dt;if(v.kind==='ball'&&v.state==='held')v.angle+=player.face*2.2*dt;if(v.kind==='carriage'&&v.state==='rolling')v.dir=Math.sign(v.vx)||v.dir;}
 if(!ballHinted&&combat.stage>=2&&!held&&!banner){const b=vehicles.find(o=>o.kind==='ball'&&o.state==='parked');if(b&&Math.abs(b.x+b.w/2-(player.x+bodyWidth()/2))<NYC2.ballHint){ballHinted=true;banner={label:'GRAB · THE BALL',side:0,life:2.4};}}
 if(concourseRoof&&!concourseOpen&&concourseRoof.hpNow<=0)openConcourse();
 if(block.carriages){const cx=player.x+bodyWidth()/2;for(const v of vehicles)if(v.kind==='carriage'&&v.state==='parked'&&!bolted.has(v)&&Math.abs(v.x+v.w/2-cx)<NYC2.boltRange)boltCarriage(v,cx);}}
// ---- The ball as a prop (NYC rework fix 3): carried, bowled, lobbed, and finally shattered (src/config.ts NYC2) ----
// A thrown ball lands and rolls again at most `ballReroll` of its speed; a slow one (or one just dropped) settles parked, grabbable.
function landBall(v:Vehicle,vx0:number){
 const dir=Math.sign(vx0)||player.face,sp=Math.abs(vx0)*NYC2.ballReroll,cx=v.x+v.w/2;v.y=groundAt(cx)-v.h;v.vy=0;v.spin=0;v.damage=0;v.hits=new Set();
 if(Math.abs(vx0)>1){shake=Math.max(shake,5);burst(cx,v.y+v.h-4,'#dfe6ff',8);}
 if(sp<NYC2.ballGrabSpeed){v.state='parked';v.vx=0;return;}
 startRolling(v,sp,dir);v.vx=dir*Math.max(NYC2.ballRerollMin,sp);v.plows=8;v.glide=NYC2.ballGlide;}
// A hard impact of a thrown ball costs it 1 hp; the last one shatters it.
function ballChip(v:Vehicle,dir:number){
 if(!v.tossed||v.hp===undefined||v.hp<=0||time-ballChipT<NYC2.ballChipGap)return;ballChipT=time;v.hp--;ballChips++;
 const cx=v.x+v.w/2,cy=v.y+v.h/2;if(v.hp<=0){shatterBall(v,dir);return;}
 spawnChunks(cx,cy,dir,'#cfd9ff',4,1.2);burst(cx,cy,'#7ae6ff',5);burst(cx,cy,'#ff7ad6',5);shake=Math.max(shake,6);freeze(.05);
 action=v.hp/NYC2.ballHp<=.5?'PANELS BREAKING':'CRACKED';actionTime=.8;}
const NYE_COLORS=['#ffd84f','#ffffff','#c9d2ff','#e8506a','#4a7ae0','#7ae6ff','#ff7ad6'];
function shatterBall(v:Vehicle,dir:number){
 if(ballShatters>0&&!vehicles.includes(v))return;ballShatters++;if(v===held)held=null;vehicles=vehicles.filter(o=>o!==v);
 const cx=v.x+v.w/2,cy=v.y+v.h/2;
 spawnChunks(cx,cy,dir,'#cfd9ff',10,1.8);spawnChunks(cx,cy,-dir,'#7ae6ff',8,1.6);spawnChunks(cx,cy,dir,'#ff7ad6',6,1.4);
 sparks(cx,cy,dir,14,'#ffffff');sparks(cx,cy,-dir,10,'#7ae6ff');for(const c of NYE_COLORS)burst(cx,cy-v.h*.3,c,7);
 shake=Math.max(shake,14);freeze(F.hitstopTopple);banner={label:'HAPPY NEW YEAR',side:0,life:2.6};award(NYC2.ballShatterPoints);heatUp(12);}
// After a thrown ball's flight step: any building, the rival or the target it struck counts as one hard impact.
function ballImpact(v:Vehicle,n0:number){
 if(v.kind!=='ball'||v.hits.size<=n0)return;const dir=-(Math.sign(v.vx)||1);
 for(const o of [...v.hits].slice(n0))if(buildings.includes(o as typeof buildings[number])||o===rival||o===objective){ballChip(v,dir);return;}}
function drawBallFall(){if(!ballFall)return;const k=Math.min(1,ballFall.t/NYC2.ballFall),gy=groundAt(ballFall.x)-NYC2.ballSize/2,y=ballFall.y0+(gy-ballFall.y0)*k*k;drawBallSphere(ballFall.x0+(ballFall.x-ballFall.x0)*k-camera,y,NYC2.ballSize/2,time);}
function nycDebug(){return {ballsLoosed,ballFalling:!!ballFall,ballCrowd,concourseOpen,commutersDropped,carriagesBolted,
 ball:(()=>{const v=vehicles.find(o=>o.kind==='ball');return v?{x:v.x,y:v.y,w:v.w,vx:v.vx,state:v.state,hp:v.hp,tossed:!!v.tossed}:null;})(),ballChips,ballShatters,
 carriageList:vehicles.filter(v=>v.kind==='carriage').map(v=>({x:v.x,y:v.y,state:v.state,vx:v.vx})),
 zooList:lions.filter(l=>l.zoo).map(l=>({x:l.x,state:l.state,sp:l.zoo!.sp})),
 roofList:roofs.map(p=>({kind:p.kind,dead:p.dead,grid:p.grid,lit:p.grid<0||power[p.grid]})),gridPower:[...power],
 boardList:buildings.filter(b=>b.board).map(b=>({x:b.x,lit:boardLit(b)})),moodLights:moodNow().lights,raining:!!moodNow().rain};}
function tickAct2(dt:number){
 // Powerhouse: while it stands the cars ride their cables; once it is destroyed every one comes loose.
 if(!powerhouseDown){const ph=buildings.find(b=>b.role==='powerhouse');if(ph&&ph.hpNow<=0){powerhouseDown=true;loosed=releaseCables(vehicles);banner={label:'POWERHOUSE DOWN · CABLE CARS LOOSE',side:0,life:2.4};action='THE CABLE CARS ARE LOOSE';actionTime=2.2;award(SFC.pocketPoints);heatUp(10);shake=Math.max(shake,10);}}
 for(const v of [...pendingRunaways])if(v.state==='cable'||v.state==='parked'){if(v.x>camera-RN.tumbleRange&&v.x<camera+viewW()+RN.tumbleRange){startRolling(v,RN.shove*1.6,-1);pendingRunaways.splice(pendingRunaways.indexOf(v),1);}}else pendingRunaways.splice(pendingRunaways.indexOf(v),1);
 if(block.tumble&&!tumbleArmed&&player.x+bodyWidth()>block.tumble[0]-RN.tumbleRange)tumbleArmed=true;
 if(tumbleArmed)for(const k of [...pendingTumble]){k.t-=dt;if(k.t<=0){pendingTumble.splice(pendingTumble.indexOf(k),1);if(k.v.state==='parked')startRolling(k.v,RN.shove,1);}}
 // Sea lions: they flop away from the kaiju toward the nearest water and dive.
 const cx=player.x+bodyWidth()/2;
 for(const l of lions){if(l.state==='gone')continue;l.t+=dt;
  if(l.axo){const A=XOCHI.axolotl;if(l.state==='rest'&&Math.abs(l.x-cx)<A.alarm){l.state='flee';l.vx=(l.x<cx?-1:1)*A.speed;}
   if(l.state==='flee'){l.x+=l.vx*dt;if(!submerged(l.x)||Math.abs(l.x-l.axo.from)>A.run||l.x<20||l.x>worldWidth-20){l.state='gone';lionsEscaped++;xStats.axolotls++;award(A.points);splash(l.x,waterAt(l.x)??groundAt(l.x),7);}}
   l.y=axoY(l.x)+(l.state==='flee'?Math.sin(l.t*16)*2:0);continue;}
  if(l.zoo){if(l.state==='rest'&&Math.abs(l.x-cx)<NYC2.zooAlarm){l.state='flee';l.vx=(l.x<cx?-1:1)*NYC2.zooSpeed;}
   if(l.state==='flee'){l.x+=l.vx*dt;l.y=groundAt(l.x)-(l.zoo.sp===0?30:22)-Math.abs(Math.sin(l.t*8))*6;if(submerged(l.x)||Math.abs(l.x-l.zoo.from)>NYC2.zooRun||l.x<20||l.x>worldWidth-20){l.state='gone';lionsEscaped++;award(NYC2.zooPoints);if(submerged(l.x))splash(l.x,waterAt(l.x)!,8);}}
   else l.y=groundAt(l.x)-(l.zoo.sp===0?30:22);continue;}
  if(l.state==='rest'&&Math.abs(l.x-cx)<SF2.lionAlarm){let dir=0;for(let d=8;d<900&&!dir;d+=8){const e=submerged(l.x+d),w=submerged(l.x-d);if(e||w)dir=e?1:-1;}if(dir){l.state='flee';l.vx=dir*SF2.lionSpeed;}}
  if(l.state==='flee'){l.x+=l.vx*dt;l.y=groundAt(l.x)-14-Math.abs(Math.sin(l.t*7))*10;if(submerged(l.x)){l.state='gone';lionsEscaped++;splash(l.x,waterAt(l.x)!,8);}}
  else l.y=groundAt(l.x)-14;}
 if(kaiban){const k=block.kaiban!;kaiban.roar=Math.max(0,kaiban.roar-dt);if(!kaiban.roared&&player.x>k.x){kaiban.roared=true;kaiban.roar=SF2.kaibanRoar;shake=Math.max(shake,10);banner={label:'SOMETHING ROARS IN THE FOG',side:0,life:2.4};action='KAIBAN';actionTime=2;}}
 if(objective?.ship)tickShip(objective.ship,dt);
}
// Crush the vehicles under a roof-park span that has come down (the buses of the transit terminal).
function crushBuses(x0:number,x1:number){for(const v of vehicles)if(v.kind==='bus'&&grounded(v)&&v.state!=='flat'&&v.x<x1&&v.x+v.w>x0){const fresh=!v.rewarded;flattenVehicle(v,true,false);if(fresh)award(SF2.busPoints);}}
// A destroyed fireworks shop goes off for a few seconds: fireballs and bursts overhead, a fire pool in the street, neighbours lit.
function startShow(b:typeof buildings[number]){const cx=b.x+b.w/2;shows.push({x:cx,y:b.base-b.h,t:SFC.fireworksSeconds,next:0});award(SFC.fireworksPoints);heatUp(8);
 pools.push({x:Math.round(cx-26),w:52,life:SFC.fireworksSeconds,max:SFC.fireworksSeconds,damage:SFC.fireworksDamage,hits:new Map(),fire:true,tick:.5,size:1.5,ult:false});
 for(const t of buildings)if(t!==b&&t.hpNow>0&&t.kind!=='tiny'&&!t.role){const gap=Math.max(t.x-(b.x+b.w),b.x-(t.x+t.w));if(gap<SFC.fireworksReach)expose(t,1);}
 shake=Math.max(shake,8);action='FIREWORKS SHOP GOES UP';actionTime=1.6;}
function igniteLantern(s:Lantern,i:number){if(s.lit[i])return;s.lit[i]=true;s.burn[i]=SFC.lanternBurn;award(SFC.lanternPoints);
 const x=lanternX(s,i),y=groundAt(x)-s.h;fireball(x,y,8);burst(x,y,'#ffb13b',6);
 const end=i===0?s.ends[0]:i===s.n-1?s.ends[1]:null;if(end)expose(end,1);}
function tickSF(dt:number){
 for(const d of garageDrops){d.t-=dt;if(d.t<=0){vehicles.push(...createGarageCars(d.x0,d.x1,SFC.garageCars,nextVehicle));nextVehicle+=SFC.garageCars;}}
 garageDrops=garageDrops.filter(d=>d.t>0);
 // Stationed units join when the camera is near and the squad cap has room (they count against it like any fielded unit).
 for(const st of stations){const near=st.x>camera-M.despawnDistance+150&&st.x<camera+viewW()+M.despawnDistance-150;
  if(near&&military.units.filter(u=>u.hp>0&&!NAVAL_UNITS.has(u.type)).length<M.caps[military.tier-1]){const u=spawnUnit(military,st.type,st.x,st.side);if(st.guard)guardUnits.add(u);if(st.alt)u.y=groundAt(st.x+u.w/2)-st.alt-u.h/2;if(st.perch){if(upperPlat[0]?.p.alive)u.y=upperPlat[0].p.y-u.h;else{const r=railAt(st.x+u.w/2);if(r?.alive)u.y=r.y-u.h;}}st.wait=-1;}}
 stations=stations.filter(st=>st.wait!==-1);
 for(const s of shows){s.t-=dt;s.next-=dt;if(s.next<=0){s.next=.12+Math.random()*.12;const bx=s.x+(Math.random()-.5)*180,by=s.y-30-Math.random()*220;fireball(bx,by,9+Math.random()*10);burst(bx,by,['#ff5a4a','#ffd84f','#6fd6ff','#b98cff','#7ff08a'][Math.floor(Math.random()*5)],14);
   if(Math.random()<.5)blast(military,bx,groundAt(bx)-20,SFC.fireworksBlast,SFC.fireworksDamage,'player');}}
 shows=shows.filter(s=>s.t>0);
 // Lantern strings: a burning lantern lights its neighbours after spacing/speed seconds, so the flame runs along the string; a flame at
 // either end sets the building it hangs from alight, and a burning building (or a fireworks show) lights the string's end lantern.
 for(const s of strings){
  // Cut loose: once a building the string hangs from is gone there is nothing to hold it up, so it drops (and is gone) rather than hanging in the air.
  if(s.fall===undefined&&s.ends.some(e=>e&&(e.hpNow<=0||e.lifted)))s.fall=0;if(s.fall!==undefined)s.fall+=dt;
  for(let i=0;i<s.n;i++){if(s.burn[i]<=0)continue;s.burn[i]-=dt;const age=SFC.lanternBurn-s.burn[i];
   if(age>=SFC.lanternSpacing/SFC.lanternSpeed)for(const j of [i-1,i+1])if(j>=0&&j<s.n&&!s.lit[j])igniteLantern(s,j);}
  if(s.ends[0]&&blazes.has(s.ends[0]))igniteLantern(s,0);if(s.ends[1]&&blazes.has(s.ends[1]))igniteLantern(s,s.n-1);
  for(const sh of shows)for(let i=0;i<s.n;i++)if(!s.lit[i]&&Math.abs(lanternX(s,i)-sh.x)<220)igniteLantern(s,i);}
 // Fire trucks: parked trucks drive to the nearest blaze, park, and spray. The spray holds a blaze's heat down (it still spreads, slower).
 for(const v of vehicles){if(v.kind!=='firetruck')continue;let t=trucks.get(v);if(!t){t={mode:'idle',x:0};trucks.set(v,t);}
  if(v.state!=='parked'){t.mode='idle';continue;}
  const cx=v.x+v.w/2,blazing=[...blazes.keys()].map(o=>(o as typeof buildings[number]).x+(o as typeof buildings[number]).w/2);
  if(t.mode==='idle'&&blazing.length){t.x=blazing.reduce((p,q)=>Math.abs(q-cx)<Math.abs(p-cx)?q:p);t.mode='go';}
  if(t.mode==='go'){if(!blazing.length){t.mode='idle';continue;}const d=Math.sign(t.x-cx)||1;v.dir=d;
   if(Math.abs(t.x-cx)<SFC.truckPark)t.mode='spray';else{const nx=v.x+d*SFC.truckSpeed*dt;if(!submerged(nx+v.w/2)&&!pitAt(nx+v.w/2+d*v.w/2)){v.x=nx;v.y=groundAt(v.x+v.w/2)-v.h;}else t.mode='idle';}}
  if(t.mode==='spray'){if(!blazing.length){t.mode='idle';continue;}
   for(const [o,f] of blazes){const b=o as typeof buildings[number];if(Math.abs(b.x+b.w/2-cx)<SFC.truckSprayReach+b.w/2)f.heat=Math.max(FI.start,f.heat-FI.grow*SFC.truckSlow*dt);}
   if(sprays.length<60&&Math.random()<dt*40){const d=v.dir||1;sprays.push({x:cx+d*v.w*.3,y:v.y-6,vx:d*(120+Math.random()*80),vy:-(140+Math.random()*60),life:.9});}}}
 for(const p of sprays){p.life-=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}sprays=sprays.filter(p=>p.life>0&&p.y<groundAt(p.x));
 // The National Guard: once the exit opens, soldiers and an APC roll in from the east edge (the Act 2 teaser).
 if(block.guard&&!guardCalled&&objectiveOpen()){guardCalled=true;
  for(let k=0;k<SFC.guardSoldiers;k++)stations.push({type:'soldier',x:worldWidth-240-k*70,side:-1,guard:true});
  for(let k=0;k<SFC.guardApc;k++)stations.push({type:'apc',x:worldWidth-700-k*120,side:-1,guard:true});
  announceLater({label:'NATIONAL GUARD INBOUND',side:0,life:3});action='THE ARMY IS HERE';actionTime=2.4;}
}
function cityScore(){return score-combat.penalty;}
function objectiveOpen(){return canExitBlock(block.kind,buildings,objective,block.exitAt);}
// Open layouts start mid-map and have an exit at each end.
function openLayout(){return block.start!==undefined;}
// Where the kaiju starts: a there-and-back level's `start`, or a one-exit level's `spawn` (The Battery starts in the harbour); else the west edge.
function spawnX(){return block.start??block.spawn;}
function persist(){storageOK=savePermanent(storage,permanent)&&storageOK;}
function writeCheckpoint(c:Checkpoint|null){checkpoint=c;storageOK=saveCheckpoint(storage,c)&&storageOK;}

let selectedTier=1,military=createMilitary(),population=createPopulation();
let combat=createCombat(),ambientTimer=0,growthTimer=0,ultimateTimer=0;
let shards:{x:number,y:number,vx:number,vy:number,life:number}[]=[],growths:{x:number,hp:number,big?:boolean,arc?:boolean}[]=[],waves:Wave[]=[];
// Shockwaves along the street: the Ultimate's (ult, size 1) and Mogurodon's Tremor Slam (smaller, charges the Ultimate meter).
type Wave={x:number,vx:number,life:number,max:number,damage:number,hits:Set<object>,ult:boolean,size:number,knockback:number};
// A Tremor Slam waiting for its strip's impact frame.
let tremor:{t:number,dir:number}|null=null;
let poundDue:{t:number,strike:Strike}|null=null;
// Sargathoth's Undertow: the heavy lands on the crash frame of the slam strip, not at release.
let undertow:{t:number,strike:Strike}|null=null; // a heavy hit waiting for its slam's impact frame (Sargathoth's Undertow, Atomotitan's tail swing)
// Kaiban's Debris Shotgun: the scoop waiting for its fling frame, and the rock chunks in flight (ballistic, stop on first hit).
let debris:{t:number,dir:number}|null=null;
type Rock={x:number,y:number,vx:number,vy:number,life:number,damage:number,knockback:number,spin:number,size:number,meteor?:boolean,ult?:boolean,bounces?:number};
let rocks:Rock[]=[];
// Tlézcatl's Magma Dive: molten globs in flight (ballistic, stop on the first hit, leave a pool where they reach the street) and the
// burning pools on the street (x = left edge, w wide; `hits` = last burn tick per target).
// Eruption globs and pools carry `ult`: their hits are Ultimate damage (no meter gain, no hitstop) and an Eruption glob only collides
// once it is falling.
type Glob={x:number,y:number,vx:number,vy:number,life:number,damage:number,size:number,ult?:boolean,grav?:number,venom?:number,bomb?:boolean,bounces?:number};
type Pool={x:number,w:number,life:number,max:number,damage:number,hits:Map<object,number>,rock?:boolean,ult?:boolean,fire?:boolean,acid?:boolean,venom?:boolean,tick?:number,size?:number};
let globs:Glob[]=[],pools:Pool[]=[];
// Myrmex's Venom Bomb: `brew` while L is held (seconds brewed), then `spit` waits for the throw's impact frame. The bomb rides the
// glob machinery (`venom` = its charge 0-1) and bursts into a poison `cloud`; venom puddles ride the pool machinery. `poison` holds
// every poisoned troop or rival: seconds left and the last damage tick.
type Cloud={x:number,y:number,r:number,life:number,max:number,vx:number};
let brew:{t:number}|null=null,spit:{t:number,dir:number,charge:number}|null=null,clouds:Cloud[]=[];const poison=new Map<object,{t:number,tick:number,ult?:boolean}>();
// Myrmex's Ultimate: `swarm` while it charges (released once the drones are out); `wasps` are the drones, which outlive it. `target` is
// what each one is chasing, `sting` its cooldown, `seed` its weave.
// `wild` (Paris's swarm, card 2): a hazard drone, nobody's: it stings the nearest troop, aircraft, civilian car or the kaiju (never the rival).
// `stray` ones wander the view and never expire; `hx`/`hy` is where a wild drone with nothing to chase is drifting.
type Wasp={x:number,y:number,vx:number,vy:number,life:number,sting:number,target:any,seed:number,tr:number[],wild?:boolean,stray?:boolean,hx?:number,hy?:number};
// Swarm effects (looks only; see also drawTornado): `hive` is the abdomen bursting open (shockwave ring and flash, `t` seconds since), `stings` the sparks
// where drones strike.
let swarm:{released:boolean}|null=null,wasps:Wasp[]=[],hive:{x:number,y:number,t:number}|null=null,stings:{x:number,y:number,t:number}[]=[];
function poisonTarget(o:object,ult=false){const p=poison.get(o);if(p){p.t=MV.poisonSeconds;if(ult)p.ult=true;}else poison.set(o,{t:MV.poisonSeconds,tick:time,ult});}
// ---- Paris: the swarm (card 2; docs/PAR_REWORK.md, HIVE in src/config.ts). State 0 (no `swarm` on the level) runs none of it. ----
// `swarmState` 1 strays, 2 hives, 3 clouds, 4 rising. Hives sit on roofs; a hit bursts one into wild drones, acid dissolves it. The wild drones ride
// the Swarm Ultimate's `wasps` list with `wild` set, so tickWasps flies them; only their targets, stings and looks differ.
type Hive={x:number,b:typeof buildings[number],state:'live'|'warn'|'burst'|'dissolved',t:number,big?:boolean};
let swarmState=0,swarmOn=false,swarmRisen=0,hives:Hive[]=[],hiveBursts=0,hiveDissolved=0,strayWait=0,wildStung={units:0,kaiju:0,cars:0},wildKilled=0,swarmMoodKey:Mood|null=null,swarmMoodState=0,swarmMoodOut:Mood|null=null;
const wildWear=new WeakMap<object,number>(),KAIJU_T={kaiju:true};
const wildCount=()=>{let n=0;for(const w of wasps)if(w.wild)n++;return n;},ultWasps=()=>{let n=0;for(const w of wasps)if(!w.wild)n++;return n;};
function setupSwarm(){swarmState=block.swarm??0;swarmOn=block.swarmOn==='target';swarmRisen=0;hiveBursts=0;hiveDissolved=0;strayWait=0;wildStung={units:0,kaiju:0,cars:0};wildKilled=0;
 hives=[];for(let [i,x] of (block.hives??[]).entries()){
  // The lowest roof within HIVE.near px of x (so the hive sits where the camera can see it, not up a tower); none, no hive.
  // The level's big hive (`hiveBig`, Paris card 4) sits on the building standing at x itself (the Opéra's roof), at its middle.
  const big=block.hiveBig===i,b=big?buildings.find(o=>o.kind!=='tiny'&&o.hpNow>0&&o.x<=x&&o.x+o.w>=x):buildings.filter(o=>o.kind!=='tiny'&&!o.role&&o.hpNow>0&&o.x<x+HIVE.near&&o.x+o.w>x-HIVE.near).sort((a,c)=>a.h-c.h||Math.abs(a.x+a.w/2-x)-Math.abs(c.x+c.w/2-x))[0];
  if(!b)continue;x=b.x+b.w/2;
  hives.push({x:big?b.x+Math.round((b.w-7)*.2):Math.max(b.x+HIVE.w/2+4,Math.min(b.x+b.w-HIVE.w/2-4,x)),b,state:'live',t:block.hivesAuto?HIVE.autoFirst+i*HIVE.autoStagger:Infinity,...(big?{big:true}:{})});}
 if(swarmState)for(let i=0;i<strayTarget();i++)spawnStray(true);}
function strayTarget(){return swarmState<=0?0:Math.min(HIVE.strayCap,swarmState>=4?HIVE.strays[2]*2:HIVE.strays[swarmState-1]);}
function setSwarm(state:number,o:{on?:boolean}={}){swarmState=Math.max(0,Math.min(4,Math.round(state)));swarmOn=!!o.on;if(!swarmState)wasps=wasps.filter(w=>!w.stray);}
function hiveTop(h:Hive){return topAt(h.b,h.x)??h.b.base-h.b.h;}
function spawnStray(anywhere=false){const vw=viewW(),x=camera+(anywhere?Math.random()*vw:(Math.random()<.5?-20:vw+20)),y=anywhere?120+Math.random()*180:60+Math.random()*120;
 wasps.push({x,y,vx:0,vy:0,life:Infinity,sting:Math.random(),target:null,seed:Math.random()*100,tr:[],wild:true,stray:true,hx:x,hy:y});}
function burstHive(h:Hive,byItself=false){if(h.state==='burst'||h.state==='dissolved')return;h.state='burst';hiveBursts++;const y=hiveTop(h)-HIVE.h/2;
 for(let i=0,n=h.big?HIVE.big.burst:HIVE.burst[Math.max(1,Math.min(4,swarmState))-1];i<n;i++){const a=-Math.PI*(.1+.8*Math.random()),sp=HIVE.speed*(.8+Math.random()*.8);
  wasps.push({x:h.x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:HIVE.life*(.8+Math.random()*.4),sting:.4+Math.random()*.5,target:null,seed:Math.random()*100,tr:[],wild:true,hx:h.x,hy:y-60});}
 burst(h.x,y,'#d9a441',14);burst(h.x,y,'#3a2a14',8);
 if(!byItself){award(HIVE.points);action='HIVE BURST';actionTime=1.2;}shake=Math.max(shake,byItself?3:5);}
function dissolveHive(h:Hive){if(h.state==='burst'||h.state==='dissolved')return;h.state='dissolved';hiveDissolved++;const y=hiveTop(h)-HIVE.h/2;
 for(let n=0;n<10&&particles.length<C.particleCap;n++)particles.push({x:h.x+(Math.random()-.5)*HIVE.w,y,vx:(Math.random()-.5)*30,vy:-20-Math.random()*40,life:.5+Math.random()*.4,color:Math.random()<.5?'#c8f03a':'#8a7a3a',size:2});
 action='HIVE DISSOLVED';actionTime=1.2;}
// A building with a hive on it was hit: acid already on it dissolves the hive, anything else bursts it.
function hiveStruck(b:typeof buildings[number]){for(const h of hives)if(h.b===b&&(h.state==='live'||h.state==='warn')){if(corr.has(b))dissolveHive(h);else burstHive(h);}}
// Any drones about for acid to kill: wild ones, or a Myrmex rival's own (PAR card 5).
const anyDrones=()=>wasps.length>0||!!rival?.drones?.length||witherable()||ants.length>0&&activeKaiju!=='Myrmex';
// Acid (and Tlézcatl's flame) kills the wild drones it touches, and a Myrmex rival's own.
function killDrones(x:number,y:number,r:number){witherSnares(x,y,r);killAnts(x,y,r);if(rival?.drones?.length)wildKilled+=killRivalDrones(rival,x,y,r);if(!wasps.length)return;const r2=r*r;let k=0;
 for(const w of wasps)if(w.wild&&w.life>0&&(w.x-x)**2+(w.y-y)**2<r2){w.life=0;k++;if(particles.length<C.particleCap)particles.push({x:w.x,y:w.y,vx:0,vy:30,life:.3,color:'#3a2a14',size:2});}
 if(k){wildKilled+=k;if(swarmState)strayWait=Math.max(strayWait,HIVE.respawn);}}
// A Myrmex rival's drones that dip into an acid puddle (x0..x1, near the street) die.
function killRivalDroneIn(x0:number,x1:number){const ds=rival!.drones!,n=ds.length;rival!.drones=ds.filter(d=>!(d.x>x0&&d.x<x1&&d.y>groundAt(d.x)-20));return n-rival!.drones.length;}
function swarmDebug(){return {swarmState,swarmRisen,hiveBursts,hiveDissolved,wildKilled,wildStung:{...wildStung},wild:wildCount(),strays:wasps.filter(w=>w.stray).length,ultDrones:ultWasps(),
 hiveList:hives.map(h=>({x:h.x,state:h.state,t:h.t,building:buildings.indexOf(h.b),top:hiveTop(h),big:!!h.big})),wildList:wasps.filter(w=>w.wild).map(w=>({x:w.x,y:w.y,stray:!!w.stray,target:w.target===KAIJU_T?'kaiju':w.target?(w.target.type??w.target.kind):null}))};}
function tickHives(dt:number){
 // A Myrmex rival's drones die in acid puddles too (any level he fights on).
 if(rival?.drones?.length)for(const p of pools)if(p.acid)wildKilled+=killRivalDroneIn(p.x,p.x+p.w);
 if(!swarmState&&!hives.length)return;
 // The rising: a level at 3 with `swarmOn:'target'` goes to 4 when its stronghold target falls (once).
 if(swarmOn&&swarmState===3&&objective?.shattered){swarmState=4;swarmRisen++;const R=HIVE.rise;shake=Math.max(shake,R.shake);announce({label:R.banner,side:0,life:R.bannerSeconds});action=R.banner;actionTime=R.bannerSeconds;}
 for(const h of hives){if(h.state==='burst'||h.state==='dissolved')continue;
  if(corr.has(h.b)){dissolveHive(h);continue;}
  if(h.b.hpNow<=0||h.b.topple||h.b.lifted){burstHive(h,true);continue;}
  if(h.t!==Infinity){h.t-=dt;if(h.state==='live'&&h.t<=HIVE.throb)h.state='warn';if(h.t<=0)burstHive(h,true);}}
 // Acid puddles on the street kill drones that dip into them.
 for(const p of pools)if(p.acid)for(const w of wasps)if(w.wild&&w.life>0&&w.x>p.x&&w.x<p.x+p.w&&w.y>groundAt(w.x)-20)killDrones(w.x,w.y,4);
 // Keep the strays topped up (one at a time, from the edge of the view, after a pause when one dies).
 strayWait=Math.max(0,strayWait-dt);let n=0;for(const w of wasps)if(w.stray)n++;
 if(n<strayTarget()&&strayWait<=0){spawnStray();strayWait=.6;}
 // Strays left far behind follow the view along.
 const vw=viewW();for(const w of wasps)if(w.stray&&(w.x<camera-400||w.x>camera+vw+400)){w.x=camera+(w.x<camera?-20:vw+20);w.tr=[];}}
// A wild drone's next target: the nearest troop, aircraft, loose civilian car or the kaiju within HIVE.aggro.
function wildTarget(wp:Wasp){const ag=wp.stray?HIVE.strayAggro:HIVE.aggro;let best:any=null,bd=ag*ag;const see=(o:any,x:number,y:number)=>{const d=(x-wp.x)**2+(y-wp.y)**2;if(d<bd){bd=d;best=o;}};
 for(const u of military.units)if(u.hp>0)see(u,u.x+u.w/2,u.y+u.h/2);
 // Cars are the last thing a drone bothers with: they count as HIVE.carFar x farther away.
 for(const v of vehicles)if(CIVIL_CARS.has(v.kind)&&(v.state==='parked'||v.state==='driving'))see(v,wp.x+(v.x+v.w/2-wp.x)*HIVE.carFar,wp.y+(v.y+v.h/2-wp.y)*HIVE.carFar);
 // Strays buzz the kaiju but never sting it (they are scenery with teeth for the troops); drones out of a burst hive do.
 if(!combat.dead&&!wp.stray&&!drainDive)see(KAIJU_T,player.x+bodyWidth()/2,player.y+bodyHeight()*.4);
 return best;}
function wildAlive(o:any){return !!o&&(o===KAIJU_T?!combat.dead&&!drainDive:isCar(o)?o.state==='parked'||o.state==='driving':o.hp>0);}
const CIVIL_CARS=new Set(['car','van','bus']),isCar=(o:any)=>o!==KAIJU_T&&o.traffic!==undefined&&CIVIL_CARS.has(o.kind);
function wildSting(wp:Wasp,t:any){const dir=Math.sign(wp.vx)||1;
 if(t===KAIJU_T){if(receiveHit(combat,HIVE.kaiju,'environment',0,dir)>0){hurtFlash=Math.max(hurtFlash,MF.hurtFlash*.4);}wildStung.kaiju++;}
 else if(isCar(t)){const w=(wildWear.get(t)??0)+HIVE.car;wildWear.set(t,w);if(t.panic===0)t.panic=1;if(w>=HIVE.carHP)flattenVehicle(t,false);wildStung.cars++;}
 else{hitUnit(military,t,HIVE.unit,'player',4,dir,true,'blast');wildStung.units++;}}
// ---- Paris Act 1 (card 3; docs/PAR_REWORK.md, DRAIN and CANNON in src/config.ts). A level without `drains`, `cannons` or `bateaux` runs none of it. ----
// The drain dive: grates linked in pairs. `drainDive` is the dive in progress (from/to grate x, `t` seconds in, `phase` drop then under). While it runs the kaiju is
// hidden, can't act and can't be hurt, the camera follows it under the street, and the troops lose aim.
type Grate={x:number,partner:number,cool:number};
type DrainDive={from:number,to:number,t:number,phase:'drop'|'under'};
let drains:Grate[]=[],drainDive:DrainDive|null=null,drainStats={dives:0,surfaced:0,refused:0,blinded:0,bursts:{} as Record<string,number>};
// CRS water cannons: trucks still to come, the timer to the next, each truck's jet (sweep phase, the traced stream, what it is touching) and the last rinse per target.
type CannonJet={ph:number,pts:number[][],on:boolean,hitT:number};
let cannonsLeft=0,cannonT=0,cannonJets=new WeakMap<Unit,CannonJet>(),rinseT=new Map<object,number>(),rinseStats={passes:0,stacks:0,pushes:0,douses:0,arrived:0};
function setupPar1(){drains=[];for(const [a,z] of block.drains??[]){const i=drains.length;drains.push({x:a,partner:i+1,cool:0},{x:z,partner:i,cool:0});}
 drainDive=null;drainStats={dives:0,surfaced:0,refused:0,blinded:0,bursts:{}};
 cannonsLeft=block.cannons??0;cannonT=CANNON.first;cannonJets=new WeakMap();rinseT=new Map();rinseStats={passes:0,stacks:0,pushes:0,douses:0,arrived:0};
 for(const [x,moored] of block.bateaux??[])vehicles.push(newBoat(x,'bateau',!!moored));}
// Only the four that live underground fit, and only at Stage 1 or 2 (DRAIN.kaiju, DRAIN.maxStage).
function canDrain(){return DRAIN.kaiju.includes(activeKaiju)&&combat.stage<=DRAIN.maxStage;}
function grateUnder():Grate|null{if(!drains.length||!player.grounded||clingTo)return null;const cx=player.x+bodyWidth()/2,feet=player.y+bodyHeight();
 return drains.find(d=>Math.abs(d.x-cx)<=DRAIN.reach&&Math.abs(feet-groundAt(d.x))<8)??null;}
const drainHidden=()=>!!drainDive;
// S on a grate: drop in (true), or do what S does anywhere (false: the wrong kaiju, Stage 3, a grate still resting, or busy).
function startDrain():boolean{const d=grateUnder();if(!d)return false;
 if(!canDrain()||d.cool>0||drainDive||!canAct(combat)||combat.charging){if(!canDrain())drainStats.refused++;return false;}
 dropHeld();jet=null;spewState={pts:[],land:null,landOn:null};dive=null;roll=null;attack=null;clingTo=null;clingPart=null;isClimbing=false;cancelCharge(combat);keys.clear();runLatch=false;airRun=false;running=false;player.crouched=false;
 const to=drains[d.partner];d.cool=to.cool=DRAIN.drop+DRAIN.travel+DRAIN.cooldown;
 drainDive={from:d.x,to:to.x,t:0,phase:'drop'};combat.mercy=Math.max(combat.mercy,DRAIN.drop+DRAIN.travel+DRAIN.mercy);combat.knockback=0;drainStats.dives++;
 const g=groundAt(d.x);splash(d.x,g-2,14);burst(d.x,g-4,'#5d6b6b',8);shake=Math.max(shake,3);action='DRAIN DIVE';actionTime=1;return true;}
// Run after the kaiju has moved: hold it in the grate, carry it along under the street, then bring it up at the partner grate.
function tickDrain(dt:number,w:number,h:number){for(const d of drains)d.cool=Math.max(0,d.cool-dt);if(!drainDive)return;const dv=drainDive;dv.t+=dt;
 const k=dv.phase==='drop'?0:Math.min(1,dv.t/DRAIN.travel),x=dv.from+(dv.to-dv.from)*(k*k*(3-2*k));
 player.x=Math.max(0,Math.min(worldWidth-w,x-w/2));player.y=groundAt(x)-h;player.vy=0;player.grounded=true;combat.knockback=0;
 // The troops lose the kaiju: bursts, wind-ups and telegraphed shots are dropped, and nothing new is aimed while it is under.
 for(const u of military.units)if(u.hp>0&&(u.burst>0||u.windup>0||u.pending)){u.burst=0;u.windup=0;u.pending=null;drainStats.blinded++;}
 for(const u of military.units)if(u.hp>0)u.cooldown=Math.max(u.cooldown,.25);
 if(Math.random()<dt*12&&particles.length<C.particleCap)particles.push({x:x+(Math.random()-.5)*20,y:groundAt(x)-2,vx:(Math.random()-.5)*20,vy:-30-Math.random()*30,life:.4,color:'#8a9a98',size:2});
 if(dv.phase==='drop'){if(dv.t>=DRAIN.drop){dv.phase='under';dv.t=0;}return;}
 if(dv.t>=DRAIN.travel){drainDive=null;combat.mercy=Math.max(combat.mercy,DRAIN.mercy);drainStats.surfaced++;surfaceBurst(dv.to);}}
// Up out of the grate in the kaiju's own element, knocking back what stands on it.
function surfaceBurst(x:number){const g=Math.sqrt(scale(combat)),feet=groundAt(x),dm=damageMultiplier(combat),R=DRAIN.burst*g,k=activeKaiju;
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&Math.abs(u.x+u.w/2-x)<R+u.w/2){hitUnit(military,u,DRAIN.damage*dm,'player',DRAIN.knock,Math.sign(u.x+u.w/2-x)||1,false,'blast');if(k==='Belial'&&u.hp>0)corrode(u,B.corrodePerStack);}
 for(const v of vehicles)if(loose(v)&&Math.abs(v.x+v.w/2-x)<R+v.w/2)puntVehicle(v,DRAIN.damage*dm,Math.sign(v.x+v.w/2-x)||1);
 if(k==='Belial'){const cell=Math.round(B.vomitPuddleCell*g);for(let i=0;i<DRAIN.puddles;i++)acidPuddle(x+(i-(DRAIN.puddles-1)/2)*cell);
  if(anyDrones())killDrones(x,feet-40*g,R);for(let n=0;n<16&&particles.length<C.particleCap;n++)particles.push({x:x+(Math.random()-.5)*30,y:feet-4,vx:(Math.random()-.5)*220,vy:-(120+Math.random()*260)*g,life:.5+Math.random()*.3,color:['#c8f03a','#9ccc2a','#e6ff8a'][n%3],size:2+Math.floor(Math.random()*3)});}
 else if(k==='Tlézcatl')splashLava(x,feet,16*g,1,DRAIN.lava,DRAIN.pool*g,12);
 else if(k==='Mogurodon'){spawnChunks(x,feet-6,1,'#8a7a62',Math.ceil(DRAIN.rubble/2),1.3);spawnChunks(x,feet-6,-1,'#6f6a60',Math.floor(DRAIN.rubble/2),1.3);burst(x,feet-4,'#c9a77c',14);}
 else if(k==='Myrmex')burstVenom(x,feet-44*g,DRAIN.cloud,player.face);
 drainStats.bursts[k]=(drainStats.bursts[k]??0)+1;burst(x,feet-4,'#5d6b6b',8);shake=Math.max(shake,6);action='UP OUT OF THE DRAIN';actionTime=1;}
// Water cannons. Trucks join the police response one at a time (at most CANNON.alive at once, never over the squad cap), from the edge of the view ahead.
function tickCannons(dt:number){if(!block.cannons)return;
 if(cannonsLeft>0){cannonT-=dt;const live=military.units.filter(u=>u.type==='cannon'&&u.hp>0).length,fielded=military.units.filter(u=>u.hp>0&&!NAVAL_UNITS.has(u.type)).length;
  if(cannonT<=0&&live<CANNON.alive&&fielded<M.caps[military.tier-1]){cannonT=CANNON.every;cannonsLeft--;const d=UNITS.cannon,east=camera+viewW()+M.spawnMargin;
   const side=east+d.w<worldWidth-20?-1:1,u=spawnUnit(military,'cannon',side<0?east:Math.max(0,camera-M.spawnMargin-d.w),side);u.face=side;rinseStats.arrived++;
   banner={label:'CRS WATER CANNON',side:-side,life:1.6};}}
 for(const u of military.units){if(u.type!=='cannon')continue;let j=cannonJets.get(u);if(!j){j={ph:Math.random()*6,pts:[],on:false,hitT:-9};cannonJets.set(u,j);}j.pts=[];j.on=false;
  if(u.hp<=0||u.stun>0||(u.tangle??0)>0||drainDive||combat.dead)continue;
  const w=bodyWidth(),h=bodyHeight(),tx=player.x+w/2,ty=player.y+h*.45,ox=u.x+u.w/2+u.face*u.w*.18,oy=u.y-6,dist=Math.hypot(tx-ox,ty-oy);
  if(dist>CANNON.reach+w*.5||Math.sign(tx-ox)!==u.face)continue;
  j.ph+=dt*Math.PI*2/CANNON.sweepSeconds;const a=Math.atan2(ty-oy,tx-ox)+Math.sin(j.ph)*CANNON.sweep*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);j.on=true;
  // Trace the stream: it stops on the street or the first building it meets; units, the rival and the kaiju along the way are in it.
  const hitList:object[]=[];let wall:typeof buildings[number]|null=null;j.pts.push([ox,oy]);
  for(let s=8;s<=CANNON.reach;s+=8){const x=ox+dx*s,y=oy+dy*s+s*s*.0006;j.pts.push([x,y]);if(y>=groundAt(x)-1)break;
   const p={x:x-4,y:y-4,w:8,h:8};
   for(const b of buildings)if(solid(b)&&b.hpNow>0&&partAt(b,x,y)){wall=b;break;}if(wall)break;
   for(const o of military.units)if(o!==u&&o.hp>0&&!hitList.includes(o)&&overlaps(p,o))hitList.push(o);
   if(rival&&!rival.dead&&!hitList.includes(rival)&&overlaps(p,rival))hitList.push(rival);
   if(!hitList.includes(KAIJU_T)&&overlaps(p,{x:player.x,y:player.y,w,h}))hitList.push(KAIJU_T);}
  if(wall)hitList.push(wall);
  const end=j.pts[j.pts.length-1];if(blazes.size){const n=blazes.size;douse(end[0],30);if(blazes.size<n)rinseStats.douses++;}
  for(const p of pools)if(p.fire&&p.life>0&&end[0]>p.x-20&&end[0]<p.x+p.w+20){p.life=0;rinseStats.douses++;}
  if(burns.length){const n=burns.length;burns=burns.filter(bn=>Math.hypot(bn.x-end[0],bn.y-end[1])>40);if(burns.length<n)rinseStats.douses++;}
  for(const o of hitList){rinse(o);
   if(o===KAIJU_T){const dir=u.face;combat.knockback=dir*Math.max(dir*combat.knockback,CANNON.push);rinseStats.pushes++;
    if(time-j.hitT>=CANNON.hitTick){j.hitT=time;receiveHit(combat,CANNON.damage,'environment',0,dir);}}}
  if(particles.length<C.particleCap&&Math.random()<dt*30)particles.push({x:end[0],y:end[1],vx:(Math.random()-.5)*120,vy:-(40+Math.random()*90),life:.35,color:Math.random()<.5?'#cfe8f2':'#8fc1dc',size:2});}}
// One pass of the jet over a target takes CANNON.rinseStacks corrosion stack off it, at most once per CANNON.rinseTick per target (the kaiju's is Belial's acid on it, if a rival laid any).
function rinse(o:object){if(time-(rinseT.get(o)??-9)<CANNON.rinseTick)return false;rinseT.set(o,time);rinseStats.passes++;
 if(o===KAIJU_T){const kc=rival?.kcorr;if(kc&&kc.stacks>0){kc.stacks=Math.max(0,kc.stacks-CANNON.rinseStacks);kc.expo=Math.min(kc.expo,kc.stacks*BB.corrodePerStack);rinseStats.stacks++;}return true;}
 const c=corr.get(o);if(c&&c.stacks>0){c.stacks=Math.max(0,c.stacks-CANNON.rinseStacks);c.expo=c.stacks*B.corrodePerStack;if(c.stacks<=0)corr.delete(o);rinseStats.stacks++;}return true;}
function par1Debug(){return {drains:drains.map(d=>({x:d.x,partner:d.partner,cool:d.cool})),drainDive:drainDive?{...drainDive}:null,drainStats:{...drainStats,bursts:{...drainStats.bursts}},canDrain:canDrain(),onGrate:!!grateUnder(),
 cannons:{left:cannonsLeft,next:cannonT,live:military.units.filter(u=>u.type==='cannon'&&u.hp>0).map(u=>({x:u.x,face:u.face,hp:u.hp,jet:cannonJets.get(u)?.on??false,end:cannonJets.get(u)?.pts.at(-1)??null})),stats:{...rinseStats}},
 kaijuCorrosion:rival?.kcorr?.stacks??0,rivalCorrosion:rival?corr.get(rival)?.stacks??0:0};}
// Drawn under the kaiju: the grates (a slotted iron plate, steaming a little; one resting is darker), and on Île de la Cité the outfall arch in the embankment.
function drawPar1Back(){if(block.name==='Île de la Cité'){const O=PAR1.outfall,x0=Math.round(O.x0*C.cityScale)-camera,x1=Math.round(O.x1*C.cityScale)-camera,top=C.ground-4,bot=(waterAt(Math.round(O.x1*C.cityScale)-4)??C.ground+46)+8;
  if(x1>-40&&x0<viewW()+40){rect(x0,top,x1-x0,bot-top,'#8c8471');for(let yy=top+10;yy<bot;yy+=12)rect(x0,yy,x1-x0,1,'#6f6857');for(let xx=x0+8;xx<x1;xx+=26)rect(xx,top,1,bot-top,'#7a7363');
   const cx=(x0+x1)/2,r=(x1-x0)*.34;ctx.fillStyle='#1d2224';ctx.beginPath();ctx.moveTo(cx-r,bot);ctx.lineTo(cx-r,bot-r*.5);ctx.arc(cx,bot-r*.5,r,Math.PI,0);ctx.lineTo(cx+r,bot);ctx.fill();
   ctx.strokeStyle='#a59c86';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,bot-r*.5,r+2,Math.PI,0);ctx.stroke();ctx.lineWidth=1;
   for(let k=0;k<3;k++)rect(cx-r*.6+k*r*.4+Math.sin(time*2+k)*2,bot-6,r*.3,3,'#5f6e5a');}}
 // Notre-Dame's rebuilt spire: the slim spire part between the towers (src/levels.ts parCite).
 for(const b of buildings){if(!b.landmark||b.hpNow<=0||b.label!=='NOTRE-DAME')continue;const sp=hitParts(b).find(p=>!p.solid&&p.h>40);if(!sp)continue;const sx=sp.x-camera;if(sx<-60||sx>viewW()+60)continue;
  poly([[sx-5,sp.y+sp.h],[sx+sp.w/2,sp.y],[sx+sp.w+5,sp.y+sp.h]],'#5d6466');rect(sx-8,sp.y+sp.h-10,sp.w+16,10,'#6f7577');rect(sx+sp.w/2-1,sp.y-12,2,12,'#3a4042');rect(sx+sp.w/2-4,sp.y-8,8,2,'#3a4042');}
 for(const d of drains){const x=d.x-camera;if(x<-40||x>viewW()+40)continue;const g=groundAt(d.x),w=DRAIN.w,rest=d.cool>0;
  rect(x-w/2-2,g-3,w+4,5,'#3c4142');rect(x-w/2,g-2,w,3,rest?'#23282a':'#545c5e');for(let k=0;k<5;k++)rect(x-w/2+3+k*(w-6)/4,g-2,2,3,'#1b1f20');
  if(!rest&&Math.sin(time*1.7+d.x)>.6)rect(x-2+Math.sin(time*3+d.x)*3,g-10-(time*14%10),4,4,'rgba(200,210,210,.45)');}
 // A hint over the grate the kaiju is standing on, for the four that fit.
 const gu=grateUnder();if(gu&&canDrain()&&gu.cool<=0&&!drainDive){const x=gu.x-camera,g=groundAt(gu.x);ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText('S · DRAIN',x,g+16);ctx.textAlign='left';}}
// Drawn over the troops: each water cannon's jet (a white-blue stream, thicker at the nozzle).
function drawPar1Front(){if(!block.cannons)return;for(const u of military.units){if(u.type!=='cannon'||u.hp<=0)continue;const j=cannonJets.get(u);if(!j?.on||j.pts.length<2)continue;
 ctx.lineCap='round';for(const [lw,col] of [[7,'rgba(160,205,228,.55)'],[3,'rgba(235,248,255,.9)']] as [number,string][]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();
  j.pts.forEach(([x,y],i)=>{const sx=x-camera+(i>2?Math.sin(time*40+i)*1.2:0);if(i)ctx.lineTo(sx,y);else ctx.moveTo(sx,y);});ctx.stroke();}ctx.lineWidth=1;ctx.lineCap='butt';}}
// ---- Paris Act 2 (card 4; docs/PAR_REWORK.md, IRON / FLYPAST / XOCHI.ride in src/config.ts). A level without `flypast` or `bateaux` runs none of it. ----
// The flypast: `flyT` counts down to the next formation; each formation jet keeps its smoke colour and, once corroded, the seconds until it comes down. `flySmoke` is the trail.
type FlySmoke={x:number,y:number,c:string,t:number};
let flyT=0,flyJets=new WeakMap<Unit,{c:string,down:number,puff:number}>(),flySmoke:FlySmoke[]=[],flyStats={passes:0,jets:0,corroded:0,downed:0};
// The bateaux-mouches: `riding` is the boat the kaiju stands on (set by the player's physics each frame), `boatAcid` the acid soaked into each hull.
let riding:Vehicle|null=null,boatAcid=new WeakMap<Vehicle,number>(),rideStats={boarded:0,carried:0,sunk:0,swamped:0,dunked:0};
function setupPar2(){flyT=block.flypast?FLYPAST.first:0;flyJets=new WeakMap();flySmoke=[];flyStats={passes:0,jets:0,corroded:0,downed:0};
 riding=null;leftBoat=null;boatAcid=new WeakMap();rideStats={boarded:0,carried:0,sunk:0,swamped:0,dunked:0};ironStats={corroded:0,dissolved:0,blunted:0};}
// A formation comes in from the east, ahead of the kaiju, flying west down the avenue: the lead lowest, each wingman `gap` behind and `rise` higher.
function flypastPass(){const f=block.flypast;if(!f)return;const vw=viewW();flyStats.passes++;
 for(let k=0;k<f.size;k++){const u=spawnUnit(military,'jet',camera+vw+60+k*FLYPAST.gap,-1);u.y-=k*FLYPAST.rise;flyJets.set(u,{c:FLYPAST.colors[k%FLYPAST.colors.length],down:-1,puff:0});flyStats.jets++;}
 action='FLYPAST';actionTime=1.2;}
function tickFlypast(dt:number){
 for(const p of flySmoke){p.t+=dt;const roof=C.ground-200;if(p.y<roof)p.y=Math.min(roof,p.y+8*dt);p.x+=6*dt;}
 if(flySmoke.length)flySmoke=flySmoke.filter(p=>p.t<FLYPAST.smoke);
 if(!block.flypast)return;
 flyT-=dt;if(flyT<=0){flyT=block.flypast.every;flypastPass();}
 for(const u of military.units){const f=flyJets.get(u);if(!f||u.hp<=0)continue;
  f.puff-=dt;if(f.down<0&&f.puff<=0&&flySmoke.length<900){f.puff=.035;flySmoke.push({x:u.x+u.w,y:u.y+u.h*.55,c:f.c,t:0});}
  // Acid on the airframe: it trails black smoke and comes down a moment later, wherever it is.
  if(f.down<0&&(corr.get(u)?.stacks??0)>0){f.down=FLYPAST.downAfter;flyStats.corroded++;action='JET HIT · GOING DOWN';actionTime=1;}
  if(f.down>=0){f.down-=dt;if(particles.length<C.particleCap)particles.push({x:u.x+u.w+Math.random()*6,y:u.y+u.h*.5,vx:40+Math.random()*30,vy:-10-Math.random()*20,life:.9,color:Math.random()<.6?'#1c1a19':'#3a3634',size:3+Math.floor(Math.random()*4)});
   if(f.down<=0&&u.hp>0){hitUnit(military,u,u.hp,'player',0,-1,false,'ranged');flyStats.downed++;}}}}
function drawFlySmoke(){if(!flySmoke.length)return;const vw=viewW();
 for(const p of flySmoke){const sx=p.x-camera;if(sx<-40||sx>vw+40)continue;const k=p.t/FLYPAST.smoke,r=FLYPAST.width*(1+k*2.6);
  ctx.globalAlpha=Math.max(0,.6*(1-k));ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(sx,p.y,r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
// A bateau-mouche: a rideable boat (the trajinera code with the `bateau` look) on a level with `bateaux`.
// Levels with boats to ride: the bateaux (Paris) or the Star Ferries (HK card 6).
const rideables=()=>!!block.bateaux||!!block.ferries;
const isBateau=(v:Vehicle)=>v.kind==='trajinera'&&(v.variant==='bateau'&&!!block.bateaux||v.variant==='ferry');
// How big a kaiju a boat carries (HKG card 2): its own `carries` stage, else XOCHI.rideStage. A bigger kaiju swamps it.
const carries=(v:Vehicle)=>(v as any).carries??XOCHI.rideStage;
// The boat the kaiju rides, if it is built to carry it: the rider's own hits (a slam, a pound) never sink or punt it.
// The boat just jumped off counts for XOCHI.ride.leftGrace s, so a dive back down onto it is the rider's too.
let leftBoat:{v:Vehicle,t:number}|null=null;
const riderBoat=(v:Vehicle)=>(v===riding||leftBoat?.v===v&&time-leftBoat.t<XOCHI.ride.leftGrace)&&isBateau(v)&&combat.stage<=carries(v);
const deckOk=(v:Vehicle)=>isBateau(v)&&(v.state==='parked'||v.state==='driving')&&!(v as any).sunk;
// A rideable deck under x at the kaiju's feet height (so the step off the shore onto it is allowed).
function deckUnder(x:number,feet:number){return vehicles.find(v=>deckOk(v)&&x>v.x-12&&x<v.x+v.w+12&&feet>=v.y-4&&feet<=v.y+26)??null;}
// Sinking: the hull goes down (the wreck sinkers), the crowd jumps, and a rider drops into the water.
function sinkBoat(v:Vehicle,playerCaused=true){if((v as any).sunk)return;if(playerCaused&&!v.rewarded)rewardVehicle(v);(v as any).sunk=true;v.state='wreck';v.vx=v.vy=0;v.moored=false;
 scatterRiders(v);const mid=v.x+v.w/2;if(waterAt(mid)!==null)splash(mid,waterAt(mid)!,14);if(riding===v){riding=null;rideStats.dunked++;player.grounded=false;}
 vehicles=vehicles.filter(o=>o!==v);if(sinkers.length<12)sinkers.push({v,t:0});rideStats.sunk++;action='BATEAU SUNK';actionTime=1.2;shake=Math.max(shake,3);}
// Acid on a hull: the stream, its splash, puddles and Deluge drops eat into it; at XOCHI.ride.sinkStacks it goes down.
function acidBoat(v:Vehicle,dt:number){if(!deckOk(v))return;const a=(boatAcid.get(v)??0)+dt;boatAcid.set(v,a);
 if(particles.length<C.particleCap&&Math.random()<.3)particles.push({x:v.x+Math.random()*v.w,y:v.y+v.h*.4,vx:(Math.random()-.5)*16,vy:-20,life:.4,color:'#c8f03a',size:2});
 if(Math.max(1,Math.ceil(a/B.corrodePerStack-1e-9))>=XOCHI.ride.sinkStacks)sinkBoat(v);}
function par2Debug(){return {flypast:{t:flyT,passes:flyStats.passes,stats:{...flyStats},jets:military.units.filter(u=>flyJets.has(u)&&u.hp>0).map(u=>({id:u.id,x:u.x,y:u.y,color:flyJets.get(u)!.c,down:flyJets.get(u)!.down,corroded:(corr.get(u)?.stacks??0)})),smoke:flySmoke.length},
 bateaux:vehicles.filter(isBateau).map(v=>({id:v.id,x:v.x,y:v.y,w:v.w,h:v.h,state:v.state,moored:!!v.moored,acid:boatAcid.get(v)??0})),riding:riding?riding.id:null,rideStats:{...rideStats},
 iron:{...ironStats},objectiveIron:!!objective?.iron,objectiveCorrosion:objective?corr.get(objective)?.stacks??0:0};}
// ---- Paris Act 3 (card 6; docs/PAR_REWORK.md, GALLERY / PAR3 / HIVE.comb in src/config.ts). A level without `galleries` or `comb` buildings runs none of it. ----
// Gallery collapses: a heavy landing over a gallery line (caveIn, the one door every heavy landing goes through) starts a cave-in that runs along the gallery both ways at
// GALLERY.speed, `lo` the west front and `hi` the east, opening a catacomb pit as it goes and dropping whatever the fronts pass. Each gallery collapses once.
type GalleryRun={i:number,lo:number,hi:number,ult:boolean,kaiju:boolean};
let galRuns:GalleryRun[]=[],galOpen=new Set<number>(),galStats={runs:0,buildings:0,units:0,vehicles:0,kaiju:0,opened:0};
// Infested buildings (`comb`) and the ones that have let their swarm out.
let combs:typeof buildings=[],combOut=new WeakSet<object>(),combStats={released:0,drones:0};
function setupPar3(){galRuns=[];galOpen=new Set();galStats={runs:0,buildings:0,units:0,vehicles:0,kaiju:0,opened:0};combs=buildings.filter(b=>b.comb&&b.kind!=='tiny');combOut=new WeakSet();combStats={released:0,drones:0};}
function galleryAt(cx:number){const l=block.galleries;if(!l)return -1;const r=GALLERY.reach;return l.findIndex(([a,z],i)=>!galOpen.has(i)&&cx>=a-r&&cx<=z+r);}
function strikeGallery(cx:number,ult=false){const i=galleryAt(cx);if(i<0)return false;const [a,z]=block.galleries![i],x=Math.max(a,Math.min(z,cx));galOpen.add(i);galStats.runs++;
 const r:GalleryRun={i,lo:Math.max(a,x-24),hi:Math.min(z,x+24),ult,kaiju:false};galRuns.push(r);openGallery(r,r.lo,r.hi);
 award(GALLERY.points);heatUp(GALLERY.heat);shake=Math.max(shake,10);if(!ult)freeze(.12);burst(x,groundAt(x)-6,'#cfc6a8',24);
 banner={label:'THE GALLERY GIVES WAY · THE CATACOMBS',side:0,life:2.4};action='THE CAVE-IN RUNS ALONG THE GALLERY';actionTime=2;return true;}
// Open the gallery's pit over [x0, x1) and drop everything standing there: troops fall, loose vehicles go in, buildings sink and come down where they stand.
function openGallery(r:GalleryRun,x0:number,x1:number){if(x1-x0<.5)return;const m=(x0+x1)/2,p=pitAt(m),f=p?p.floor:groundAt(m)+GALLERY.depth;
 addPit(x0,x1,f);galStats.opened+=x1-x0;
 if(!r.kaiju&&player.x+bodyWidth()>x0&&player.x<x1){r.kaiju=true;galStats.kaiju++;}
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type)||pitted.has(u))continue;const c=u.x+u.w/2;if(c>=x0&&c<x1){pitted.add(u);galStats.units++;hitUnit(military,u,R.fallDamage+GALLERY.damage,'player',0,1,r.ult,'blast');}}
 for(const v of vehicles)if((v.state==='parked'||v.state==='driving'||v.state==='wreck')&&v.pole===undefined&&v.x+v.w/2>=x0&&v.x+v.w/2<x1){if(!v.rewarded)rewardVehicle(v,r.ult);launch(v,0,-40,0);galStats.vehicles++;}
 const n=yardBuildings;sinkBuildings(x0,x1,f);galStats.buildings+=yardBuildings-n;
 for(let x=x0;x<x1;x+=18)spawnChunks(x,f-GALLERY.depth*.5,x<m?-1:1,'#5d564a',1,1);}
function tickGalleries(dt:number){if(!galRuns.length)return;const step=GALLERY.speed*dt;
 for(const r of galRuns){const [a,z]=block.galleries![r.i];
  if(r.lo>a){const n=Math.max(a,r.lo-step);openGallery(r,n,r.lo);r.lo=n;burst(n,groundAt(n)-4,'#cfc6a8',2);}
  if(r.hi<z){const n=Math.min(z,r.hi+step);openGallery(r,r.hi,n);r.hi=n;burst(n,groundAt(n)-4,'#cfc6a8',2);}
  shake=Math.max(shake,GALLERY.shake);}
 galRuns=galRuns.filter(r=>{const [a,z]=block.galleries![r.i];return r.lo>a||r.hi<z;});}
// An infested building that breaks (destroyed, toppling, lifted, or sinking into a gallery) lets out its swarm: HIVE.comb.perScreen wild drones per screen of its width, from all over
// its footprint, the same drones a burst hive gives (they go for the nearest troop, aircraft, car or the kaiju).
function releaseComb(b:typeof buildings[number]){combOut.add(b);const n=Math.max(HIVE.comb.min,Math.round(HIVE.comb.perScreen*b.w/(960*C.cityScale)));combStats.released++;combStats.drones+=n;
 for(let i=0;i<n;i++){const fx=b.x+b.w*(i+.5)/n,fy=b.base-Math.max(24,b.h)*(.15+.7*((i*37)%11)/10),a=-Math.PI*(.1+.8*Math.random()),sp=HIVE.speed*(.8+Math.random()*.8);
  wasps.push({x:fx,y:fy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:HIVE.life*(.8+Math.random()*.4),sting:.4+Math.random()*.5,target:null,seed:Math.random()*100,tr:[],wild:true,hx:fx,hy:fy-60});}
 burst(b.x+b.w/2,b.base-b.h/2,'#d9a441',18);burst(b.x+b.w/2,b.base-b.h/2,'#3a2a14',10);action='THE NEST BREAKS OPEN';actionTime=1.4;shake=Math.max(shake,6);}
function tickCombs(){for(const b of combs)if(!combOut.has(b)&&(b.hpNow<=0||b.topple||b.lifted||yardFall.has(b)))releaseComb(b);}
function eiffelDebug(){const e=eiffel,c=finale?.climb;if(!e||!c)return {eiffel:null};
 return {eiffel:{stage:e.stage,tilt:e.tilt,hive:e.hive,hiveFalling:!!e.hiveFall,lift:e.lift?{phase:e.lift.phase,t:e.lift.t}:null,hpFloor:rival?.hpFloor??0,legHook:legHook?{...legHook}:null,
  legs:e.legs.map(l=>({boxes:l.boxes.map(q=>({...q})),wear:l.wear,chip:l.chip,through:l.through,broken:l.broken,heat:l.heat,acid:l.acid,blunt:l.blunt,fire:l.fire})),
  perches:c.perches.map(p=>({...p,y:perchY(p)})),stats:{...e.stats,breaks:[...e.stats.breaks]},pending:c.pending?{...c.pending}:null}};}
function par3Debug(){const l=block.galleries??[];return {galleries:{list:l.map(([a,z],i)=>{const r=galRuns.find(q=>q.i===i);return {x0:a,x1:z,open:galOpen.has(i),running:!!r,lo:r?.lo??null,hi:r?.hi??null};}),stats:{...galStats}},
 combs:{list:combs.map(b=>({building:buildings.indexOf(b),out:combOut.has(b)})),stats:{...combStats}}};}
// ---- Paris secret level (card 8; docs/PAR_REWORK.md, MIRROR / FOUNTAIN / PAR4 in src/config.ts). A level without `mirrors` or `fountains` runs none of it. ----
// The Hall of Mirrors: each span of `mirrors` has its own health; a shattered span reflects no more. `glints` are the brief flashes where a shot came off the glass.
type Mirror={x0:number,x1:number,hp:number,shattered:boolean};
let mirrors:Mirror[]=[],mirrorStats={reflections:0,stream:0,shots:0,flame:0,chipped:0,shattered:0},glints:{x:number,y:number,t:number}[]=[];
// The fountains: each spray zone with its basin (the `bassin` building in it); `on` until the basin is broken.
type Fount={x0:number,x1:number,basin:typeof buildings[number]|null,on:boolean};
let founts:Fount[]=[],fountStats={passes:0,stacks:0,douses:0,broken:0};
function setupPar4(){mirrors=(block.mirrors??[]).map(([x0,x1])=>({x0,x1,hp:MIRROR.hp,shattered:false}));mirrorStats={reflections:0,stream:0,shots:0,flame:0,chipped:0,shattered:0};glints=[];
 founts=(block.fountains??[]).map(([x0,x1])=>({x0,x1,basin:buildings.find(b=>b.deco==='bassin'&&b.x+b.w/2>=x0&&b.x+b.w/2<=x1)??null,on:true}));fountStats={passes:0,stacks:0,douses:0,broken:0};}
// The live mirror at a point, and the part of the standing building it is on: inside a span that has not shattered, on any part (the vault, an end pier) of a solid building.
function mirrorAt(x:number,y:number):{m:Mirror,p:HitPart}|null{const m=mirrors.find(q=>!q.shattered&&x>=q.x0&&x<=q.x1);if(!m)return null;
 for(const b of buildings)if(solid(b)&&b.hpNow>0){const p=partAt(b,x,y);if(p)return {m,p};}return null;}
// Angle in = angle out: the face the path came in through (judged from its last point outside the part) decides which axis flips: over the top or under the
// bottom flips the vertical, past a side the horizontal.
function reflectOff(p:HitPart,px:number,py:number,vx:number,vy:number):[number,number]{
 if(py<p.y)return [vx,-Math.abs(vy)];if(py>p.y+p.h)return [vx,Math.abs(vy)];if(px<p.x)return [-Math.abs(vx),vy];if(px>p.x+p.w)return [Math.abs(vx),vy];return [-vx,-vy];}
function glintAt(x:number,y:number){if(glints.length<24)glints.push({x,y,t:.25});}
// A span takes a reflection's (or a blow's) damage; at 0 it shatters: glass showers off the building, it scores, and shots stop on the building again.
function wearMirror(m:Mirror,dmg:number){if(m.shattered||dmg<=0)return;m.hp-=dmg;if(m.hp>0)return;m.hp=0;m.shattered=true;mirrorStats.shattered++;award(MIRROR.points);shake=Math.max(shake,6);
 const parts=buildings.filter(b=>solid(b)&&b.hpNow>0).flatMap(b=>hitParts(b).filter(p=>p.x<m.x1&&p.x+p.w>m.x0));
 for(let n=0;n<MIRROR.shards&&particles.length<C.particleCap;n++){const p=parts[n%Math.max(1,parts.length)],x=p?Math.max(m.x0,Math.min(m.x1,p.x+Math.random()*p.w)):m.x0+Math.random()*(m.x1-m.x0),y=p?p.y+Math.random()*p.h:groundAt(x)-60;
  particles.push({x,y,vx:(Math.random()-.5)*260,vy:-(60+Math.random()*200),life:.6+Math.random()*.5,color:n%3?MIRROR.glass:'#ffffff',size:2+(n%3)});}
 banner={label:'THE MIRRORS SHATTER',side:0,life:2};action='THE HALL OF MIRRORS SHATTERS';actionTime=1.6;}
// A blow on a mirrored building (a punch, a thrown car, a falling neighbour, its corrosion) wears the span it lands in: where it struck, or the building's middle.
function mirrorStruck(b:typeof buildings[number],dmg:number,at?:{x:number,y:number}){const x=at?.x;
 const m=mirrors.find(q=>!q.shattered&&q.x0<b.x+b.w&&q.x1>b.x&&(x===undefined||x>=q.x0&&x<=q.x1));if(m){mirrorStats.chipped++;wearMirror(m,dmg);}}
// A shot in flight (a Debris Shotgun rock, a glob or Venom Bomb, a basic shot) that has just moved into a live mirror goes back to where it was with its velocity
// reflected, and the span takes its damage. True if it bounced (then it hits nothing this frame). After MIRROR.bounces it stops on the building as anywhere.
function bounceShot(s:{x:number,y:number,vx:number,vy?:number,bounces?:number},ox:number,oy:number,dmg:number){
 if(!mirrors.length||(s.bounces??0)>=MIRROR.bounces)return false;const at=mirrorAt(s.x,s.y);if(!at)return false;
 const [vx,vy]=reflectOff(at.p,ox,oy,s.vx,s.vy??0);s.vx=vx;if(s.vy!==undefined)s.vy=vy;s.x=ox;s.y=oy;s.bounces=(s.bounces??0)+1;
 mirrorStats.reflections++;mirrorStats.shots++;glintAt(ox,oy);wearMirror(at.m,dmg);return true;}
// The fountains: while its basin stands, a fountain rinses everything in its spray zone through the water cannons' own rinse() (CANNON.rinseStacks per CANNON.rinseTick
// per target: the same rate, the same clock) and puts out the fires in it. A broken basin (its hp spent) turns it off for good.
function fountZone(f:Fount){const cx=(f.x0+f.x1)/2;return {x:f.x0,y:groundAt(cx)-FOUNTAIN.height,w:f.x1-f.x0,h:FOUNTAIN.height};}
function tickFountains(dt:number){if(!founts.length)return;
 for(const f of founts){if(!f.on)continue;const bs=f.basin;
  if(!bs||bs.hpNow<=0){f.on=false;fountStats.broken++;award(FOUNTAIN.points);const cx=(f.x0+f.x1)/2;burst(cx,groundAt(cx)-10,FOUNTAIN.water,20);action='THE FOUNTAIN RUNS DRY';actionTime=1.4;continue;}
  const z=fountZone(f),cx=z.x+z.w/2,w=bodyWidth(),h=bodyHeight(),before=rinseStats.stacks,n0=rinseStats.passes;
  for(const b of buildings)if(b!==bs&&b.hpNow>0&&!b.topple&&hitsBox(b,z))rinse(b);
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(z,u))rinse(u);
  if(rival&&!rival.dead&&overlaps(z,rival))rinse(rival);
  if(!drainHidden()&&overlaps(z,{x:player.x,y:player.y,w,h}))rinse(KAIJU_T);
  fountStats.passes+=rinseStats.passes-n0;fountStats.stacks+=rinseStats.stacks-before;
  const lit=blazes.size+pools.filter(p=>p.fire&&p.life>0).length+burns.length;
  if(blazes.size)douse(cx,z.w/2);for(const p of pools)if(p.fire&&p.life>0&&p.x+p.w>z.x&&p.x<z.x+z.w)p.life=0;
  if(burns.length)burns=burns.filter(bn=>!(bn.x>=z.x-10&&bn.x<=z.x+z.w+10&&bn.b.base-bn.y>=z.y));
  if(blazes.size+pools.filter(p=>p.fire&&p.life>0).length+burns.length<lit)fountStats.douses++;
  if(particles.length<C.particleCap&&Math.random()<dt*24){const s=Math.random()<.5?-1:1;particles.push({x:cx+s*Math.random()*z.w*.45,y:z.y+z.h*(.3+Math.random()*.6),vx:s*(20+Math.random()*50),vy:-(10+Math.random()*40),life:.5,color:FOUNTAIN.water,size:2});}}
 for(const g of glints)g.t-=dt;glints=glints.filter(g=>g.t>0);}
function par4Debug(){return {mirrors:{list:mirrors.map(m=>({...m})),stats:{...mirrorStats},stream:mirrors.length?spewState.pts.map(p=>[Math.round(p[0]),Math.round(p[1])]):[],glints:glints.length},
 shotsInFlight:{rocks:rocks.map(r=>({x:r.x,y:r.y,vx:r.vx,vy:r.vy,bounces:r.bounces??0})),globs:globs.map(g=>({x:g.x,y:g.y,vx:g.vx,vy:g.vy,bounces:g.bounces??0,venom:!!g.venom})),shots:shots.map(q=>({x:q.x,y:q.y,vx:q.vx,bounces:q.bounces??0})),bladders:bladders.map(q=>({x:q.x,y:q.y,vx:q.vx,vy:q.vy,bounces:q.bounces??0}))},
 fountains:{list:founts.map(f=>({x0:f.x0,x1:f.x1,on:f.on,basin:f.basin?buildings.indexOf(f.basin):-1,basinHP:f.basin?.hpNow??0})),stats:{...fountStats}}};}
// The mirrors: silvered panes in gilt frames along every part of the building inside a live span (the vault's underside and face, the piers), a glint sweeping along
// them; a shattered span shows bare frames with a few jagged shards. And the glints where shots came off the glass.
function drawMirrors(){if(!mirrors.length)return;const vw=viewW();
 for(const m of mirrors){if(m.x1<camera-40||m.x0>camera+vw+40)continue;const sweep=((time/MIRROR.glint)%1)*(m.x1-m.x0+240)-120+m.x0;
  for(const b of buildings){if(!solid(b)||b.hpNow<=0||b.x>=m.x1||b.x+b.w<=m.x0)continue;
   for(const p of hitParts(b)){const x0=Math.max(m.x0,p.x),x1=Math.min(m.x1,p.x+p.w);if(x1<=x0)continue;
    // The arcade: one arched mirror per bay, the gilt frame round it.
    const n=Math.max(1,Math.round((x1-x0)/(b.w/17))),bay=(x1-x0)/n,py=p.y+p.h*.2,ph=p.h*.62;
    for(let k=0;k<n;k++){const sx=x0+k*bay+5-camera,pw=bay-10;if(pw<3)continue;rect(sx-1,py-1,pw+2,ph+2,MIRROR.frame);
     if(m.shattered){rect(sx,py,pw,ph,'#3b3a36');poly([[sx,py],[sx+pw*.7,py],[sx+pw*.15,py+ph*.45]],MIRROR.glass);poly([[sx+pw,py+ph],[sx+pw*.5,py+ph],[sx+pw,py+ph*.6]],MIRROR.glass);continue;}
     rect(sx,py,pw,ph,MIRROR.glass);ctx.fillStyle=MIRROR.glass;ctx.beginPath();ctx.arc(sx+pw/2,py,pw/2,Math.PI,0);ctx.fill();
     const d=Math.abs(x0+k*bay+bay/2-sweep);if(d<70){ctx.globalAlpha=1-d/70;rect(sx+pw*.25,py+2,pw*.22,ph-4,'#ffffff');ctx.globalAlpha=1;}rect(sx+2,py+2,2,ph-4,'rgba(255,255,255,.55)');}
    // The mirrored roof: a silvered strip along the top, glinting with the sweep.
    if(!m.shattered){rect(x0-camera,p.y-2,x1-x0,3,MIRROR.glass);const gx=Math.max(x0,Math.min(x1-40,sweep-20));ctx.globalAlpha=.8;rect(gx-camera,p.y-2,40,2,'#ffffff');ctx.globalAlpha=1;}}}}
 for(const g of glints){ctx.globalAlpha=Math.min(1,g.t*5);ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(g.x-camera,g.y,6+(.25-g.t)*30,0,7);ctx.fill();ctx.globalAlpha=1;}}
// The fountains' jets: arcs of water rising out of the basin and falling across the zone, a mist over them; nothing once the basin is broken.
function drawFountains(){for(const f of founts){if(!f.on||!f.basin)continue;const z=fountZone(f),cx=z.x+z.w/2-camera,top=f.basin.base-f.basin.h;if(cx<-z.w||cx>viewW()+z.w)continue;
 ctx.strokeStyle=FOUNTAIN.water;ctx.lineCap='round';for(let k=0;k<FOUNTAIN.jets;k++){const s=(k-(FOUNTAIN.jets-1)/2)/((FOUNTAIN.jets-1)/2||1),hh=z.h*(1-Math.abs(s)*.45)*(.92+.08*Math.sin(time*5+k)),reach=s*z.w*.48;
  ctx.globalAlpha=.75;ctx.lineWidth=k===(FOUNTAIN.jets-1)/2?4:2.5;ctx.beginPath();ctx.moveTo(cx+s*8,top);ctx.quadraticCurveTo(cx+reach*.5,top-hh*1.6,cx+reach,f.basin.base-4);ctx.stroke();}
 ctx.globalAlpha=.16;ctx.fillStyle=FOUNTAIN.water;ctx.beginPath();ctx.ellipse(cx,top-z.h*.45,z.w*.42,z.h*.5,0,0,7);ctx.fill();ctx.globalAlpha=1;ctx.lineWidth=1;ctx.lineCap='butt';}}
// The gallery lines: a faint crack along the pavement with a small grate now and then, where the gallery has not given way yet; dust boiling up at a running cave-in's fronts.
function drawGalleries(){const l=block.galleries;if(!l)return;l.forEach(([a,z],i)=>{if(z<camera-40||a>camera+viewW()+40)return;const r=galRuns.find(q=>q.i===i);
 if(galOpen.has(i)&&!r)return;const shut=(x:number)=>!r||x<r.lo||x>r.hi;
 for(const [col,dy,lw,al] of [['#c9c2b0',2,6,.45],[GALLERY.crack,0,3,.85]] as [string,number,number,number][]){ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();
  for(let x=Math.max(a,camera-20);x<Math.min(z,camera+viewW()+20);x+=22){if(!shut(x)||!shut(x+22))continue;const y=groundAt(x)+16+dy,j=(Math.round(x/22)*7)%5-2;ctx.moveTo(x-camera,y+j*1.6);ctx.lineTo(x+22-camera,y+((j+3)%3-1)*3);}ctx.stroke();}
 ctx.globalAlpha=.9;for(let x=a+GALLERY.grate/2;x<z;x+=GALLERY.grate){if(!shut(x)||x<camera-30||x>camera+viewW()+30)continue;const y=groundAt(x)+9;rect(x-24-camera,y,48,14,'#24211e');rect(x-26-camera,y-2,52,2,'#8a8478');for(let k=0;k<7;k++)rect(x-20+k*6.5-camera,y+2,3,10,'#6a645a');}
 ctx.globalAlpha=1;
 if(r)for(const fx of [r.lo,r.hi])if(fx>a&&fx<z||fx===r.lo&&r.lo>a||fx===r.hi&&r.hi<z){const y=groundAt(fx);for(let k=0;k<5;k++){ctx.globalAlpha=.35-k*.05;ctx.fillStyle='#cfc6a8';ctx.beginPath();ctx.arc(fx-camera+Math.sin(time*9+k)*6,y-10-k*12,10+k*5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}});}
// The Tour Montparnasse: a dark curtain wall of smoked glass in bands, its rounded edges catching the light, the roof terrace's rail and mast.
function drawMontparnasse(b:typeof buildings[number],x:number,y:number,h:number){const w=b.w-7;rect(x,y,w,h,'#262c31');
 for(let yy=y+6;yy<y+h-4;yy+=8)rect(x+3,yy,w-6,3,(Math.round((yy-y)/8)%5)?'#3b464e':'#4d5b64');
 rect(x,y,4,h,'#55626b');rect(x+w-4,y,4,h,'#1c2125');rect(x-2,y-6,w+4,6,'#1c2125');rect(x+w*.3,y-30,2,24,'#9aa0a6');rect(x+w*.62,y-18,2,12,'#9aa0a6');if(Math.sin(time*4)>0)rect(x+w*.3-1,y-33,4,4,'#f58f8f');}
// An infested building: comb bulging out of its windows, honey dripping down the stone, a few drones crawling on the front.
function drawComb(b:typeof buildings[number],x:number,y:number,h:number){const w=b.w-7,seed=Math.round(b.x);
 for(let yy=y+16,r=0;yy<y+h-22;yy+=30,r++)for(let xx=x+8,c=0;xx<x+w-14;xx+=22,c++){if((seed+r*5+c*3)%4===0)continue;
  ctx.fillStyle='#c98a22';ctx.beginPath();for(let k=0;k<3;k++){ctx.moveTo(xx+5+k*4+3,yy+5+(k%2)*4);ctx.arc(xx+5+k*4,yy+5+(k%2)*4,3,0,Math.PI*2);}ctx.fill();
  ctx.fillStyle='#e8b84a';ctx.beginPath();ctx.arc(xx+7,yy+7,1.6,0,Math.PI*2);ctx.fill();if((r+c+seed)%3===0)rect(xx+6,yy+12,2,6+((r*3+c)%5)*2,'#b8781c');}
 for(let k=0;k<4;k++){const t=(time*.25+k*.27+(seed%7)*.1)%1,dx=x+8+((k*53+seed)%Math.max(8,w-16)),dy=y+h*(.15+.7*t);rect(dx,dy,3,2,'#2a2014');}}
// Flame Jet afterburn: a track of fire spots up the wall where the flame touched (x = wall face, y = height above the street, snapped
// to jetWallCell rows), each burning `t` more seconds. Damage ticks once per building however many spots it has (`burnHits`).
type Burn={b:typeof buildings[number],x:number,y:number,t:number,size:number,side:number};
let burns:Burn[]=[],burnHits=new Map<object,number>();
// Tlézcatl's Flame Jet: `start` plays the wind-up strip, `on` breathes (the aim strip's frame follows `angle`, degrees above level,
// negative = down), `end` plays the wind-down. `on` is time spent breathing; `hits` is the last tick time per target. The cone's
// current origin, direction and length are kept for drawing. Fuel (0-1) drains while breathing; running dry locks it until jetRelight.
// `bend` is the distance where the flame meets the street and washes along it (Infinity if it never does).
type Jet={phase:'charge'|'start'|'on'|'end',charge?:number,burst?:number,plate?:number,t:number,on:number,angle:number,hits:Map<object,number>,ox:number,oy:number,dx:number,dy:number,len:number,stop:boolean,bend:number,bx:number,face:number,legs?:{d0:number,x:number,y:number,dx:number,dy:number}[]};
let jet:Jet|null=null,jetFuel=1,jetLocked=false;
// Belial's Acid Vomit rides the same state machine (start / on / end, `angle`, `on`, `hits`; jetFuel is his gland pressure). While it is
// on, `pts` is the stream's arc (world points from the jaws to where it stops) and `land`/`landOn` where it came down this frame.
type Spew={pts:number[][],land:number[]|null,landOn:'street'|'building'|'roof'|null};
let spewState:Spew={pts:[],land:null,landOn:null};
const isBelial=()=>activeKaiju==='Belial';
// Atomotitan's Fission Beam rides the jet state machine too, with a 'charge' phase in front (held L) and a straight beam instead of a cone.
const isAtomo=()=>activeKaiju==='Atomotitan';
const isMyrmex=()=>activeKaiju==='Myrmex';
// Corrosion per target (building, unit or the rival): stacks, seconds of stream contact so far, seconds left, last damage tick.
// `ult`: laid on by the Acid Deluge (or its puddles), so its ticks are Ultimate damage; any contact with the ordinary stream clears it.
type Corr={stacks:number,expo:number,t:number,tick:number,ult:boolean};
let corr=new Map<object,Corr>();
function corrode(o:object,dt:number,ult=false){let c=corr.get(o);if(!c){c={stacks:0,expo:0,t:0,tick:time,ult};corr.set(o,c);}else if(!ult)c.ult=false;
 c.expo+=dt*(isIron(o)?IRON.corrode:1);c.stacks=Math.min(B.corrodeMax,Math.max(1,Math.ceil(c.expo/B.corrodePerStack-1e-9)));c.t=B.corrodeSeconds;}
// A Deluge drop soaks its target: n stacks at once (as if it had sat in the stream that long), refreshed, as Ultimate corrosion. It
// takes over corrosion the stream already laid, so nothing the downpour eats (or knocks down) refills the meter.
function soak(o:object,n:number){let c=corr.get(o);if(!c){c={stacks:0,expo:0,t:0,tick:time,ult:true};corr.set(o,c);}
 c.ult=true;c.stacks=Math.min(B.corrodeMax,c.stacks+n);c.expo=Math.max(c.expo,c.stacks*B.corrodePerStack);c.t=B.corrodeSeconds;}
// Paris Act 2 (card 4): iron and glass (a building's or the target's `iron`, src/config.ts IRON). `acidNow` is set while acid lands (the stream, its splash and puddles, the
// corrosion tick, a Deluge drop, a seep): anything else that hits iron does IRON.blunt x damage.
let acidNow=false,ironStats={corroded:0,dissolved:0,blunted:0};
const isIron=(o:object)=>(o as {iron?:boolean}).iron===true;
function acidly<T>(f:()=>T):T{const was=acidNow;acidNow=true;try{return f();}finally{acidNow=was;}}
function vuln(o:object){const c=corr.get(o);return (c?1+B.corrodeVuln*c.stacks:1)*(tangled.has(o)&&isBuilding(o)?1+SARG.tangleBuildingVuln:1);}
const ARMORED=new Set(['tank','apc']);
// Every player hit on a unit goes through here, so corrosion's extra damage (and the armour it eats) applies to all of it.
function hitUnit(m:typeof military,u:Unit,damage:number,source:'player'|'military'|'boss'='player',knockback=0,direction=1,ultimate=false,cause:Parameters<typeof hitUnitBase>[7]='melee'){
 const c=source==='player'?corr.get(u):undefined;if(c)damage*=vuln(u)*(ARMORED.has(u.type)?1+B.corrodeArmor:1);
 return hitUnitBase(m,u,damage,source,knockback,direction,ultimate,cause);}
// Kaiban's Stampede: bellow (blast on the roar's impact frame), then the charge. `hits` resets when he turns, so each pass hits once.
// Tlézcatl's Eruption: `blasted` once the explosion has gone off, `boom` seconds since, `spat` globs thrown, `flash` the white-out left.
// Where each Eruption glob came down (roof, wall, unit or street), for the debug view; cleared when the next Eruption starts.
let eruptLandings:number[]=[];
let eruption:{blasted:boolean,spat:number,flash:number,boom:number}|null=null;
// Sargathoth's Verdant Eruption (tickVerdant): `reach` how far each kelp front has run from `cx`, `hits` what the fronts already struck, `hoisted` what they
// Tangled and lifted (dragged to his feet in the undertow), `debris` pieces thrown so far. `vFlood` is the ankle-deep water it leaves behind.
type Hoist={o:object,kind:'troop'|'vehicle'|'rival',x0:number};
let verdant:{erupted:boolean,cx:number,reach:number,hits:Set<object>,hoisted:Hoist[],debris:number,settle:boolean,flash:number}|null=null,vFlood:{x0:number,x1:number,t:number}|null=null;
// Belial's Acid Deluge: `spout` once the geyser is up (`spoutT` seconds since, `spoutLen` how long it lasts), `rain` the drops still
// to fall (each with its own start time after the geyser, landing x and size), `spawned` how many have started falling. It outlives the
// Ultimate until the last drop is out. `landings` (debug) is where each drop came down.
type Drop={x:number,y:number,vy:number,size:number,damage:number};
type RaveBeam={ox:number,oy:number,dx:number,dy:number,len:number,r:number,stop:boolean};
let rave:{fired:boolean,flared:boolean,t0:number,hits:Map<object,number>[],beams:RaveBeam[]}|null=null,raveFlash:{x:number,y:number,r:number,t:number}|null=null;
let deluge:{spout:boolean,spoutT:number,spoutLen:number,queue:{t:number,x:number,size:number}[],spawned:number,mx:number,my:number}|null=null,rain:Drop[]=[],delugeLandings:number[]=[];
let stampede:{dir:number,hits:Set<object>,turned:boolean,bellowed:boolean,charging:boolean,start:number,reach:number}|null=null;
// ---- MechaKaiban (docs/MECHAKAIBAN_KIT.md; numbers in MECHA, src/config.ts) ----
const isMecha=()=>activeKaiju==='MechaKaiban';
type MkTarget={x:number,y:number,w:number,h:number};
// Payload (missiles), belt (rounds) and boot fuel (0-1) start full every block (loadBlock). mkSpaceT: how long Space has been held.
let mkMissiles=MK.payload,mkRounds=MK.belt,mkFuel=1,mkFlying=false,mkSpaceT=0,mkDry=0;
let mkLock:{t:number,target:MkTarget|null,fill:number}|null=null,mkBurst:{left:number,t:number}|null=null;
let mkCheck:{dir:number,left:number,dmg:number,kb:number,hits:Set<object>}|null=null;
let mkCannon:{fired:boolean,len:number,ox:number,oy:number,half:number,dir:number,hits:Map<object,number>}|null=null;
let tracers:{x:number,y:number,vx:number,vy:number,life:number,damage:number}[]=[];
let missiles:{x:number,y:number,vx:number,vy:number,life:number,target:MkTarget|null,head:number,trail:number[][]}[]=[];
let cookoffs:{x:number,y:number,w:number,t:number,left:number}[]=[];
const mkStats={bursts:0,rounds:0,missiles:0,guided:0,blasts:0,checks:0,rearms:0,cookoffs:0,cannonTicks:0,dry:0};
function mkReset(){mkMissiles=MK.payload;mkRounds=MK.belt;mkFuel=1;mkFlying=false;mkSpaceT=0;mkDry=0;mkLock=null;mkBurst=null;mkCheck=null;mkCannon=null;tracers=[];missiles=[];cookoffs=[];}
const mkAlive=(o:any)=>!!o&&!o.dead&&o.hp>0;
// The enemies a lock can take: military units and the rival, on screen, left to right.
function mkTargets():MkTarget[]{const L=camera-20,R=camera+viewW()+20,out:MkTarget[]=[];
 for(const u of military.units)if(u.hp>0&&u.x+u.w>L&&u.x<R)out.push(u);
 if(rival&&!rival.dead&&!rival.dormant&&rival.x+rival.w>L&&rival.x<R)out.push(rival);
 return out.sort((a,b)=>(a.x+a.w/2)-(b.x+b.w/2));}
function mkFirstTarget():MkTarget|null{const ts=mkTargets(),cx=player.x+bodyWidth()/2,d=(t:MkTarget)=>Math.abs(t.x+t.w/2-cx),ahead=ts.filter(t=>Math.sign(t.x+t.w/2-cx)===player.face);
 return [...(ahead.length?ahead:ts)].sort((a,b)=>d(a)-d(b))[0]??null;}
// A/D while the lock is up: step the reticle to the next enemy left or right on screen; he turns to face it.
function mkCycle(dir:number){if(!mkLock)return;const ts=mkTargets();if(!ts.length)return;const i=mkLock.target?ts.indexOf(mkLock.target):-1;
 const next=i<0?mkFirstTarget():ts[Math.max(0,Math.min(ts.length-1,i+dir))];if(next&&next!==mkLock.target){mkLock.target=next;mkLock.fill=0;}
 if(mkLock.target)player.face=mkLock.target.x+mkLock.target.w/2<player.x+bodyWidth()/2?-1:1;}
// L released (or a tap): a short press is a minigun burst; a held one fires a missile (homing if the lock filled). With the pod empty it's the guns.
function mkRelease(){const l=mkLock;mkLock=null;if(!l||!canAct(combat))return;
 if(l.t>=MK.tapTime&&mkMissiles>0){mkLaunch(l.fill>=1&&mkAlive(l.target)?l.target:null);return;}
 if(mkBurst)return;
 if(mkRounds<=0){mkDry=.35;mkStats.dry++;action='OUT OF AMMO';actionTime=.6;return;}
 mkBurst={left:MK.burstRounds,t:0};mkStats.bursts++;combat.cooldown=Math.max(combat.cooldown,.12);}
const mkGun=()=>{const w=bodyWidth(),h=bodyHeight();return [player.x+w/2+player.face*w*.55,player.y+h*.48];};
const mkPod=()=>{const w=bodyWidth(),h=bodyHeight();return [player.x+w/2-player.face*w*.15,player.y+h*.08];};
function mkRound(){if(mkRounds<=0){mkBurst=null;return;}mkRounds--;mkStats.rounds++;const [x,y]=mkGun(),a=(Math.random()-.5)*2*MK.roundSpread*Math.PI/180;
 tracers.push({x,y,vx:player.face*Math.cos(a)*MK.roundSpeed,vy:Math.sin(a)*MK.roundSpeed,life:MK.roundLife,damage:C.rangedDamage*MK.roundDamage*damageMultiplier(combat)});
 if(particles.length<C.particleCap)particles.push({x,y,vx:player.face*40,vy:-20,life:.06,color:'#fff3c4',size:3});}
function mkLaunch(target:MkTarget|null){mkMissiles--;mkStats.missiles++;if(target)mkStats.guided++;const [x,y]=mkPod();combat.cooldown=Math.max(combat.cooldown,.25);
 const head=target?0:player.face>0?(Math.random()-.5)*2*MK.unguidedSpread*Math.PI/180:Math.PI+(Math.random()-.5)*2*MK.unguidedSpread*Math.PI/180;
 missiles.push({x,y,vx:player.face*MK.launch*.35,vy:-MK.launch,life:MK.missileLife,target,head,trail:[]});
 burst(x,y,'#d9dde2',6);action=target?'MISSILE AWAY · LOCKED':'MISSILE AWAY';actionTime=.6;}
// Area damage: a missile, or a depot cooking off. Everything inside r takes dmg (buildings x bld).
function mkBlast(cx:number,cy:number,r:number,dmg:number,bld:number,ult=false){const zone={x:cx-r,y:cy-r,w:r*2,h:r*2},dir=player.face;mkStats.blasts++;
 blast(military,cx,cy,r,dmg,'player',ult);
 for(const t of buildings)if(t.hpNow>0&&overlaps(zone,{x:t.x,y:t.base-t.h,w:t.w,h:t.h}))hit(t,dmg*bld,ult,Math.sign(t.x+t.w/2-cx)||dir,{x:Math.max(t.x+6,Math.min(t.x+t.w-6,cx)),y:Math.max(t.base-t.h+10,Math.min(t.base-10,cy))});
 for(const p of roofs)if(!p.dead&&overlaps(zone,roofBox(p)))hitRoof(p,dmg,ult);
 for(const sp of spans)if(sp.alive&&overlaps(zone,spanBox(sp)))hitSpan(sp,dmg,ult,cx);
 for(const v of vehicles)if(loose(v)&&overlaps(zone,vehicleBox(v)))puntVehicle(v,dmg*.5,Math.sign(v.x+v.w/2-cx)||dir,ult,1.8);
 if(objective&&!objective.shattered&&overlaps(zone,obox()))hitObjective(dmg);
 if(rival&&!rival.dead&&overlaps(zone,rival))strikeRival(dmg,180,Math.sign(rival.x+rival.w/2-cx)||dir,ult);
 for(const g of growths)if(g.hp>0&&Math.abs(g.x-cx)<r)hitGrowth(g,dmg);
 fireball(cx,cy,r*.55,true);fireball(cx+r*.25,cy-r*.2,r*.3,false);burst(cx,cy,'#ffcf73',22);burst(cx,cy,'#5e6460',12);shake=Math.max(shake,7);}
function tickTracers(dt:number){for(const t of tracers){const ox=t.x,oy=t.y;t.x+=t.vx*dt;t.y+=t.vy*dt;t.life-=dt;
 if(t.y>=groundAt(t.x)){t.life=0;sparks(t.x,groundAt(t.x)-2,-Math.sign(t.vx),2,'#ffe9a6');continue;}
 const air=military.units.find(u=>u.hp>0&&UNITS[u.type].air&&segmentHits(ox,oy,t.x,t.y,u));
 if(projectileStrike(ox,oy,t.x,t.y,air?t.damage*MK.roundAir:t.damage,MK.roundKnock,Math.sign(t.vx)||1,t.y,false,undefined,MK.roundBuilding)){t.life=0;sparks(t.x,t.y,Math.sign(t.vx),2,'#ffe9a6');}}
 tracers=tracers.filter(t=>t.life>0&&t.x>0&&t.x<worldWidth);}
function tickMissiles(dt:number){const g=Math.sqrt(scale(combat));
 for(const m of missiles){const ox=m.x,oy=m.y;if(m.target&&!mkAlive(m.target))m.target=null;
  // Out of the pod it climbs briefly, then turns onto the target (or onto its heading, unguided) and speeds up.
  const want=m.target?Math.atan2(m.target.y+m.target.h/2-m.y,m.target.x+m.target.w/2-m.x):m.head,cur=Math.atan2(m.vy,m.vx),age=MK.missileLife-m.life;
  let d=want-cur;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  const a=age<.12?cur:cur+Math.max(-MK.turn*dt,Math.min(MK.turn*dt,d)),sp=Math.min(MK.missileSpeed,Math.hypot(m.vx,m.vy)+MK.accel*dt);
  m.vx=Math.cos(a)*sp;m.vy=Math.sin(a)*sp;m.x+=m.vx*dt;m.y+=m.vy*dt;m.life-=dt;
  m.trail.push([m.x,m.y]);if(m.trail.length>14)m.trail.shift();
  const boom=()=>{m.life=0;mkBlast(m.x,m.y,MK.blastRadius*g,MK.blastDamage*damageMultiplier(combat),MK.blastBuilding);};
  if(m.y>=groundAt(m.x)-2){m.y=groundAt(m.x)-2;boom();continue;}
  if(age>.08&&projectileStrike(ox,oy,m.x,m.y,MK.missileHit*damageMultiplier(combat),60,Math.sign(m.vx)||1,m.y)){boom();continue;}
  if(m.life<=0)boom();}
 missiles=missiles.filter(m=>m.life>0&&m.x>-200&&m.x<worldWidth+200);}
// The Thruster Stampede's release: a short rocket-boosted shoulder check.
function mkStartCheck(strike:Strike){const k=strike.charge/B.maxCharge;mkStats.checks++;
 mkCheck={dir:player.face,left:(MK.checkReach[0]+(MK.checkReach[1]-MK.checkReach[0])*k)*scale(combat),dmg:strike.damage*MK.checkDamage,kb:strike.knockback*MK.checkKnock,hits:new Set()};
 action=k>=.99?'THRUSTER STAMPEDE · FULL THRUST':'THRUSTER STAMPEDE';actionTime=.7;}
function tickCheck(dt:number,w:number,h:number){const c=mkCheck!;if(!canAct(combat)){mkCheck=null;return;}
 const step=Math.min(c.left,MK.checkSpeed*dt);c.left-=step;let nx=Math.max(0,Math.min(worldWidth-w,player.x+c.dir*step));player.face=c.dir;
 const box={x:c.dir>0?nx+w*.5:nx-w*.15,y:player.y,w:w*.65,h},first=(o:object)=>!c.hits.has(o)&&!!c.hits.add(o);
 let wall=false;
 for(const b of buildings)if(b.hpNow>0&&hitsBox(b,box)){if(first(b))hit(b,c.dmg*MK.checkBuilding,false,c.dir,{x:c.dir>0?Math.max(b.x+4,box.x+box.w-4):Math.min(b.x+b.w-4,box.x+4),y:player.y+h*.5});
  if(solid(b)&&!walkThrough(b)&&b.hpNow>0&&solidParts(b).some(p=>overlaps({x:nx,y:player.y,w,h},p)))wall=true;}
 if(objective&&!objective.shattered&&overlaps(box,obox())&&first(objective))hitObjective(c.dmg);
 if(rival&&!rival.dead&&overlaps(box,rival)&&first(rival)){strikeRival(c.dmg,c.kb,c.dir);wall=true;}
 for(const g of growths)if(g.hp>0&&overlaps(box,gbox(g))&&first(g))hitGrowth(g,c.dmg);
 for(const u of military.units)if(u.hp>0&&overlaps(box,u)&&first(u))hitUnit(military,u,c.dmg,'player',c.kb,c.dir,false,'melee');
 for(const v of vehicles)if(loose(v)&&overlaps(box,vehicleBox(v))&&first(v))puntVehicle(v,c.dmg*.6,c.dir,false,1.4);
 if(!wall)player.x=nx;else{c.left=0;shake=Math.max(shake,6);}
 mkThrusterFx(-c.dir,.9);if(c.left<=0)mkCheck=null;}
// Exhaust: flame and smoke off his back (dir: the way it blows), `k` how hard.
function mkThrusterFx(dir:number,k:number,feet=false){const w=bodyWidth(),h=bodyHeight();
 for(let n=0;n<3&&particles.length<C.particleCap;n++)if(Math.random()<k)particles.push({x:feet?player.x+w*(.3+Math.random()*.4):player.x+w/2+dir*w*.4,y:feet?player.y+h:player.y+h*(.25+Math.random()*.3),
  vx:feet?(Math.random()-.5)*40:dir*(120+Math.random()*160),vy:feet?140+Math.random()*120:(Math.random()-.5)*50,life:.12+Math.random()*.18,color:['#ffe6a8','#ff9a3a','#f291ca','#9aa3ad'][Math.floor(Math.random()*4)],size:2+Math.floor(Math.random()*3)});}
// Every frame (before the body moves): the lock, the burst, the boots and their fuel, the shoulder check, the cannon.
function tickMecha(dt:number,w:number,h:number){
 mkDry=Math.max(0,mkDry-dt);tickTracers(dt);tickMissiles(dt);tickCookoffs(dt);
 if(!isMecha()){mkLock=null;mkFlying=false;mkBurst=null;mkCheck=null;return;}
 if(mkLock){if(!canAct(combat)||held||combat.dead)mkLock=null;else{mkLock.t+=dt;
  if(mkLock.t>=MK.tapTime&&mkMissiles>0){if(!mkAlive(mkLock.target)){mkLock.target=mkFirstTarget();mkLock.fill=0;}
   if(mkLock.target){mkLock.fill=Math.min(1,mkLock.fill+dt/MK.lockTime);player.face=mkLock.target.x+mkLock.target.w/2<player.x+w/2?-1:1;}}}}
 if(mkBurst){mkBurst.t-=dt;while(mkBurst&&mkBurst.t<=0){mkRound();if(!mkBurst)break;mkBurst.left--;mkBurst.t+=MK.roundGap;if(mkBurst.left<=0)mkBurst=null;}}
 mkSpaceT=keys.has('Space')?mkSpaceT+dt:0;
 const was=mkFlying;
 mkFlying=mkSpaceT>=MK.bootDelay&&mkFuel>0&&canAct(combat)&&!clingTo&&!held&&!dive&&!roll&&!combat.charging&&!mkCheck&&combat.ultimateTime<=0&&!(swimming&&player.grounded&&mkSpaceT<MK.bootDelay*2);
 if(mkFlying){mkFuel=Math.max(0,mkFuel-dt/MK.fuel);mkThrusterFx(0,1,true);if(!was){action='ROCKET BOOTS';actionTime=.5;}if(mkFuel<=0){mkFlying=false;action='OUT OF FUEL';actionTime=.7;}}
 else mkFuel=Math.min(1,mkFuel+dt/MK.refill);
 if(mkCheck)tickCheck(dt,w,h);
 if(combat.charging)mkThrusterFx(-player.face,.35);}
// Boots in the air: thrust against gravity, up to `rise` px/s (called where gravity is applied).
function mkThrust(dt:number){if(!mkFlying)return;player.vy=Math.max(-MK.rise*Math.sqrt(scale(combat)),player.vy-MK.thrust*dt);player.grounded=false;}
// Munitions depot down: MechaKaiban reloads half his payload and belt; anyone else sets it cooking off.
function munitionsDown(b:typeof buildings[number],ult:boolean){const cx=b.x+b.w/2,cy=b.base-b.h*.5;
 if(isMecha()){const before=mkMissiles;mkMissiles=Math.min(MK.payload,mkMissiles+Math.round(MK.payload*MK.reload));mkRounds=Math.min(MK.belt,mkRounds+Math.round(MK.belt*MK.reload));mkStats.rearms++;
  const [px,py]=mkPod();for(let n=0;n<10&&particles.length<C.particleCap;n++)particles.push({x:cx,y:cy,vx:(px-cx)*2.2+(Math.random()-.5)*80,vy:(py-cy)*2.2-60*Math.random(),life:.45,color:n%2?'#f291ca':'#ffbedf',size:3});
  fireball(cx,cy,26,false);burst(cx,cy,'#ffcf73',14);award(MK.cookDamage*10);action=mkMissiles>before?'REARMED':'REARMED · AMMO';actionTime=1.2;return;}
 cookoffs.push({x:cx,y:cy,w:b.w,t:0,left:MK.cookPops});mkStats.cookoffs++;award(MK.cookDamage*10);heatUp(Y.explodeHeat);
 banner={label:'MUNITIONS DEPOT COOKING OFF',side:0,life:2};action='MUNITIONS COOKING OFF';actionTime=1.6;void ult;}
function tickCookoffs(dt:number){for(const c of cookoffs){c.t-=dt;if(c.t>0)continue;c.left--;c.t=MK.cookGap;
  const x=c.x+(Math.random()-.5)*c.w,y=c.y-Math.random()*30;mkBlast(x,y,MK.cookRadius,MK.cookDamage,1);
  // The kaiju standing in it takes it too.
  const r=MK.cookRadius,w=bodyWidth(),h=bodyHeight();if(overlaps({x:x-r,y:y-r,w:r*2,h:r*2},{x:player.x,y:player.y,w,h}))receiveHit(combat,MK.cookDamage*.4,'environment');}
 cookoffs=cookoffs.filter(c=>c.left>0);}
// The Chest Beam Cannon (Ultimate): charge, then a beam straight across the view through everything in its line.
function tickCannon(dt:number,w:number,h:number){const c=mkCannon!,g=Math.sqrt(scale(combat));ultimateTimer-=dt;
 c.ox=player.x+w/2+player.face*w*.3;c.oy=player.y+h*.42;c.dir=player.face;c.half=MK.cannonWidth*g/2;
 if(ultimateTimer>0){for(let n=0;n<2&&particles.length<C.particleCap;n++)particles.push({x:c.ox+(Math.random()-.5)*20,y:c.oy+(Math.random()-.5)*20,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,life:.2,color:n?'#ffbedf':'#f291ca',size:2});return;}
 if(!c.fired){c.fired=true;shake=Math.max(shake,12);action='CHEST BEAM CANNON';actionTime=1.6;}
 const end=c.dir>0?camera+viewW()+40:camera-40;c.len=Math.max(0,(end-c.ox)*c.dir);
 const zone={x:c.dir>0?c.ox:c.ox-c.len,y:c.oy-c.half,w:c.len,h:c.half*2},dmg=MK.cannonDamage*damageMultiplier(combat),dir=c.dir;
 const tick=(o:object,f:()=>void)=>{if(time-(c.hits.get(o)??-9)<MK.cannonTick)return;c.hits.set(o,time);mkStats.cannonTicks++;f();};
 for(const b of buildings)if(b.hpNow>0&&overlaps(zone,{x:b.x,y:b.base-b.h,w:b.w,h:b.h}))tick(b,()=>{ultKill.add(b);hit(b,dmg*MK.cannonBuilding,true,dir,{x:b.x+b.w/2,y:c.oy});});
 for(const u of military.units)if(u.hp>0&&overlaps(zone,u))tick(u,()=>hitUnit(military,u,dmg,'player',140,dir,true,'ultimate'));
 for(const p of military.projectiles)if(!p.dead&&overlaps(zone,{x:p.x-8,y:p.y-8,w:16,h:16}))intercept(military,p);
 for(const v of vehicles)if(loose(v)&&overlaps(zone,vehicleBox(v)))tick(v,()=>puntVehicle(v,dmg,dir,true,1.4));
 for(const p of roofs)if(!p.dead&&overlaps(zone,roofBox(p)))tick(p,()=>hitRoof(p,dmg,true));
 for(const sp of spans)if(sp.alive&&overlaps(zone,spanBox(sp)))tick(sp,()=>hitSpan(sp,dmg,true,c.ox));
 if(objective&&!objective.shattered&&overlaps(zone,obox()))tick(objective,()=>hitObjective(dmg));
 if(rival&&!rival.dead&&overlaps(zone,rival))tick(rival,()=>strikeRival(dmg,160,dir,true));
 for(const gr of growths)if(gr.hp>0&&overlaps(zone,gbox(gr)))tick(gr,()=>hitGrowth(gr,dmg));
 for(const bl of balloons)if(balloonLive(bl)&&overlaps(zone,balloonBox(bl)))popBalloon(bl);
 shake=Math.max(shake,3);}
function viewW(){return C.width/zoom;}
// A laser doesn't stop in mid-air: enough reach to leave the screen from anywhere on it (the view's diagonal plus a margin).
function offscreenReach(){return Math.hypot(viewW(),C.height/zoom)+120;}
function screenX(wx:number){return (wx-camera)*zoom;}
function screenY(wy:number){return C.ground+(wy+cameraY-C.ground)*zoom;}
// Sargathoth Stage 1 is a low wide mound, not the shared upright body, so his box follows his art (SARG.body): wide and low standing,
// lower crouched, and turned a quarter (thin and tall) while he clings belly-to-the-wall. Stage 2's slumped giant and Stage 3's heap have their own (SARG.bodyStage).
// Other forms keep the shared body.
function sargBody(){return activeKaiju!=='Sargathoth'?null:combat.stage===1?SARG.body:SARG.bodyStage[combat.stage]??null;}
function bodyWidth(){const b=sargBody();return (b?(clingTo?b.climbW:b.w):C.playerWidth)*scale(combat);}
function bodyHeight(){const b=sargBody();return (b?(clingTo?b.climbH:player.crouched?b.crouch:b.h):player.crouched?C.crouchHeight:C.playerHeight)*scale(combat);}
let oldWidth=C.playerWidth,oldHeight=C.playerHeight;
function netScore(){return Math.round((run?.banked||0)+(citySettled?0:cityScore()));}
let walking=false;
// Light combo hits 1/2/3 each play a one-shot strip; heavy/ranged cancel it.
// While clinging to a wall every light hit is the one-armed climbPunch into the wall (combo damage still counts).
const LIGHT_ANIMS=['light1','light2','light3'];let attack:{anim:string,t:number}|null=null;
// Idle/walk loops restart at frame 0 whenever they begin (attacks start and end on idle frame 0).
// loopSkip: seconds added to the loop's own clock after any intro (a run carried on from a dash or a landing skips its lean-in).
let loopAnim='idle',loopT=0,loopSkip=0;
// Holding heavy: rear back once, then loop the hold pose until release triggers heavySlam.
let heavyT=0,holdfastT=0;
// Crouch: entering plays crouchDown, leaving plays crouchUp, before the next loop starts. The old 0.6 vertical squash is only a
// fallback for forms with no crouch art; a form that has it draws every strip (heavy hold, attacks) at full size while crouched.
let loopIntro:string|null=null;
// Airborne: jumpRise (only when launched upward) into the jumpAir loop; touching down plays jumpLand.
// Climbing: W grabs a wall, then W/S move up/down and the player hangs in place when neither is held. Space jumps off.
// climbGrab into the climb loop, climbMantle on reaching the roof; reaching the street on S just returns to idle.
// `grabLock` stops W+Space from instantly re-grabbing the wall you just jumped off (cleared when W is released).
let showHitboxes=false;
let isClimbing=false,clingTo:ReturnType<typeof createBuildings>[number]|null=null,clingPart:HitPart|null=null,grabLock=false,climbDir=0,mantled=false;
// Run (Shift held, or a double-tapped A/D latched until both are released; the double-tap opens with a dash burst).
// `airRun` keeps run speed through a running jump (a leap). `grabWait` blocks the airborne leap-grab right after kicking off a wall.
// `dive` is the aerial slam: S in the air plunges straight down from startY and hits what is under you on landing.
// dashAnim: a double-tap dash started, so a form with a `dash` strip plays it once through (then its `run`) while it keeps running.
let runLatch=false,lastTap={code:'',t:-9},dashT=0,dashAnim=false,airRun=false,running=false,bargeT=0,grabWait=0,dive:{startY:number,t0:number,dir:number,hits:Set<object>}|null=null;
// Street roll after a cannonball slam: `t` is time left, `t0` keeps the spin continuous from the dive, `hits` = struck once this roll.
let roll:{dir:number,t:number,t0:number,power:number,bounced:boolean,hits:Set<object>}|null=null;
const bargeHits=new Map<object,number>();
// Run-up for barges: distance covered running one way on the ground; a wall hit spends it, so pushing into a wall can't repeat.
let runUp=0,runDir=0;
// Wet wings (HKG card 2b): once Myrmex has been swimming his wings are soaked until he stands on something out of over-his-head water. No
// wing beats, no float or glide, no extra jump height: his breach is everyone's, so the water gates (`booms`) hold him too.
let wetWings=false;
const wings=()=>isMyrmex()&&!wetWings;
function jumpVelocity(){return C.jumpVelocity*scale(combat)**MV.jumpStageExp*(wings()?MV.myrmexJump:activeKaiju==='Sargathoth'?SARG.jump:1);}
// Myrmex's wing-beat jumps left in this flight (refilled on the ground or a wall).
let airJumps=0;
// Gravity multiplier: Myrmex floats (lighter going up, much lighter coming down) except in a slam dive or roll.
function gravityScale(){return wings()&&!dive&&!roll?(player.vy<0?MV.myrmexRiseGravity:MV.myrmexFallGravity):activeKaiju==='Sargathoth'&&!dive&&!roll&&player.vy>0?SARG.fallGravity:1;}
function currentAnim():[string,number]{
 if(attack)return [attack.anim,attack.t];
 // A form with an ultSettle strip plays it over the last stretch of the Ultimate, so it comes down from the Ultimate pose and lands on
 // its idle exactly as the Ultimate ends.
 if(combat.ultimateTime>0&&hasAnim(activeKaiju,'ultSettle',combat.stage)){const d=animDuration(activeKaiju,'ultSettle',combat.stage);if(combat.ultimateTime<=d)return ['ultSettle',d-combat.ultimateTime];}
 if(combat.ultimateTime>0&&hasAnim(activeKaiju,'ultRoar',combat.stage)){const pre=eruption?B.eruptCharge:deluge?B.delugeCharge:swarm?B.swarmCharge:verdant?SARG.vErupCharge:rave?B.raveCharge:0,el=B.ultimateDuration-combat.ultimateTime-pre;if(el<0)return ['ultCharge',el+pre];const roar=animDuration(activeKaiju,'ultRoar',combat.stage);return el<roar?['ultRoar',el]:['ultPound',el-roar];}
// Diving: the form's dive strip (time since the dive began) when it has one, else the jumpAir loop.
 if(dive&&hasAnim(activeKaiju,'dive',combat.stage))return ['dive',time-dive.t0];
 if(roll&&hasAnim(activeKaiju,'dive',combat.stage))return ['dive',time-roll.t0];
 if(combat.charging){const rear=animDuration(activeKaiju,'heavyRear',combat.stage);return heavyT<rear?['heavyRear',heavyT]:['heavyHold',heavyT-rear];}
 if(jet)return jetPose(jet);
 // Myrmex brewing a Venom Bomb: the brew strip, then its hold loop until L is released.
 if(brew){const r=animDuration(activeKaiju,'spitBrew',combat.stage);return brew.t<r?['spitBrew',brew.t]:['spitHold',brew.t-r];}
 const intro=loopIntro?animDuration(activeKaiju,loopIntro,combat.stage):0;
 return loopIntro&&loopT<intro?[loopIntro,loopT]:[loopAnim,loopT-intro+loopSkip];
}
let player={x:110,y:groundAt(110)-C.playerHeight,vy:0,face:1,grounded:true,crouched:false,cooldown:0,pose:0};
type Particle={x:number,y:number,vx:number,vy:number,life:number,color:string,size:number};
// Chunks are separate from particles (own cap): building debris that flies, bounces once and settles.
type Chunk={x:number,y:number,vx:number,vy:number,s:number,color:string,life:number,bounces:number,hurt?:number,ult?:boolean};
// hurt: a slab that damages the first ground unit or vehicle it falls on (then it is just debris).
let chunks:Chunk[]=[],hitstop=0,crushGen=-1;
// City systems (src/city.ts): rampage heat, rooftop fixtures, power-grid state, downed live wires, water-tower splashes.
let rampage=createRampage(),rampFlash=0,roofs:RoofProp[]=[],roofOf=new Map<object,RoofProp>(),wires:LiveWire[]=[],subs:(typeof buildings[number]|null)[]=[],power:boolean[]=[];
let poles:Vehicle[]=[],poleXs:number[]=[],fired=new Set<object>(),ultKill=new Set<object>(),splashes:{x:number,top:number,t:number}[]=[],gridOfB=new Map<object,number>();
// Every point the player earns goes through award(): the rampage multiplier applies and the heat climbs.
function award(points:number){if(!points)return;score+=Math.round(points*rampageMult(rampage));if(points>0)heatUp(pointsHeat(points));}
function heatUp(n:number){const lv=feedRampage(rampage,n);if(lv>=1){rampFlash=1.2;shake=Math.max(shake,2+lv);}}
// Phase 3: bridge spans (shared with the terrain module as decks), subway trains, troops already hurt by a fall into a pit.
type Span=Deck&{hp:number,max:number,fall:number};
type Train={x:number,dir:number,hits:Set<object>,hp:number,crashed:boolean,flash:number,surface?:boolean};
let spans:Span[]=[],trains:Train[]=[],trainTimer=0,trenTimer=0,wrecked=0,pitted=new WeakSet<object>();
// Depth bands and drowning (blocks with `bands`, src/water.ts). `drown` runs the go-under / slide back / respawn / penalty sequence;
// `safeX` is the last spot the kaiju stood on dry street; `drownY` where it went under. `sinkers` are wrecks going down out of sight.
let drown:Drown|null=null,safeX=110,drownY=0,sinkers:{v:Vehicle,t:number}[]=[],drillMap:'combat'|'water'='combat';
const bands=()=>!!block.bands;
function standHeight(){return C.playerHeight*scale(combat);}
// Swimming (HKG card 2, SWIM in src/config.ts): on a banded block, water over the kaiju's head is a swim, not a drowning. `swimming` is set by the physics
// each frame the kaiju floats on the swim floor. Rising acid (a `finale.flood`) keeps the old drowning; a `seabed` kaiju (Sargathoth) sinks and walks the bed.
let swimming=false;
function swimRules(){return bands()&&!finale?.flood;}
function seabed(){return SWIM.seabed.includes(activeKaiju);}
// The float line at x: where a swimmer's feet ride (null where it isn't deep enough to float, or for a seabed kaiju).
function floatLine(x:number){const s=waterAt(x);if(s===null||!swimRules()||seabed())return null;const f=s+SWIM.sink*standHeight();return groundAt(x)>f+.5?f:null;}
// On the bed of water over its head (a seabed kaiju).
function onSeabed(){return swimRules()&&seabed()&&footBand()==='deep';}
// Water gates (HKG card 2b; `ebb` and `booms` on BlockDef, numbers in EBB / BOOM). The ebb pushes whatever is in over-its-head water
// (swimming, on the seabed, or jumping off either) along the span; a kaiju standing in the water (wading) is out of it.
function ebbPush(){if(!block.ebb||!swimRules()||clingTo)return 0;const x=player.x+bodyWidth()/2,e=block.ebb.find(([a,z])=>x>=a&&x<z);return e&&footBand()==='deep'?e[2]*EBB.push*C.moveSpeed:0;}
type Boom={x:number,kind:'fence'|'boom',hits:number,down:boolean,t:number};
let booms:Boom[]=[];const boomStats={hits:0,broken:0,blocked:0};
function boomBox(b:Boom){const s=waterAt(b.x)??C.ground,top=s-BOOM.height;return {x:b.x-BOOM.width/2,y:top,w:BOOM.width,h:groundAt(b.x)-top};}
// Only a Heavy thrown on your feet in the water breaks one: a swimmer can't Heavy, and the seabed walker has no footing.
function hitBoom(b:Boom){b.hits++;boomStats.hits++;const s=waterAt(b.x)??C.ground;burst(b.x,s-30,'#d9e6ee',10);shake=Math.max(shake,BOOM.shake*.5);
 if(b.hits>=BOOM.hits){b.down=true;b.t=time;boomStats.broken++;shake=Math.max(shake,BOOM.shake);burst(b.x,s-10,'#a8d8ee',22);action=b.kind==='fence'?'FENCE TORN DOWN':'BOOM BROKEN';actionTime=1.2;}}
// The seabed (HKG card 3; SEABED / DEPTH in src/config.ts): depth charges, bubbles off the bed walker, and the counters.
type Charge={x:number,y:number,vx:number,vy:number,air:boolean,fuse:number,damage:number,dead?:boolean};
let charges:Charge[]=[],bubbles:{x:number,y:number,top:number,wob:number}[]=[],depthWarned=false;const depthT=new WeakMap<object,number>();
const deepStats={absorbed:0,dropped:0,hits:0,dragged:0};
// ---- Hong Kong card 5, Act 1: junk rafts, bamboo scaffolding, neon signs (src/config.ts JUNK, BAMBOO, NEON; opt-in by level) ----
type Sign={x:number,y:number,w:number,h:number,state:'up'|'fall'|'down',vy:number,live:number,tick:number,arm:number};
let rafts:Vehicle[][]=[],signs:Sign[]=[],nets:{x0:number,x1:number,life:number}[]=[],peeled=new Set<object>();
const hk1Stats={swung:0,pitched:0,rammed:0,peeled:0,netted:0,torn:0,crushed:0,burned:0};
const raftOf=(v:Vehicle)=>{for(let i=0;i<rafts.length;i++)if(rafts[i].includes(v))return i;return -1;};
function raftBox(i:number){const r=rafts[i].filter(v=>!(v as any).sunk);if(!r.length)return {x:0,y:0,w:0,h:0};const bs=r.map(v=>vehicleBox(v)),x0=Math.min(...bs.map(b=>b.x)),x1=Math.max(...bs.map(b=>b.x+b.w));
 return {x:x0,y:Math.min(...bs.map(b=>b.y)),w:x1-x0,h:Math.max(...bs.map(b=>b.h))};}
const signBox=(g:Sign)=>({x:g.x-g.w/2,y:g.y,w:g.w,h:g.h});
const onBamboo=()=>!!clingTo&&!!(clingTo as any).bamboo&&!peeled.has(clingTo);
let raftHits=new Set<object>();
function setupHk1(){rafts=[];signs=[];nets=[];peeled=new Set();raftHits=new Set();for(const k of Object.keys(hk1Stats) as (keyof typeof hk1Stats)[])hk1Stats[k]=0;
 for(const [x0,x1] of block.junks??[]){const r:Vehicle[]=[];for(let x=x0;;){const v=newBoat(x,'junk',true);if(v.x+v.w>x1&&r.length)break;v.riders=2;r.push(v);vehicles.push(v);x=v.x+v.w+JUNK.gap;}rafts.push(r);}
 // Each hangs from a steel arm off the nearer facade beside its gap.
 for(const [x,h] of block.neon??[]){const solid=buildings.filter(b=>b.kind!=='tiny'),l=Math.max(-1e9,...solid.filter(b=>b.x+b.w<=x).map(b=>b.x+b.w)),r=Math.min(1e9,...solid.filter(b=>b.x>=x).map(b=>b.x));
  signs.push({x,y:groundAt(x)-h-NEON.h,w:NEON.w,h:NEON.h,state:'up',vy:0,live:0,tick:0,arm:x-l<=r-x?l:r});}}
// The raft swings in on the reel: every crew is pitched into the water, and a police launch in the way is rammed (once a swing).
function swingRaft(v:Vehicle){const i=raftOf(v);hk1Stats.swung++;raftHits=new Set();for(const j of rafts[i]){const n=j.riders??0;if(n){hk1Stats.pitched+=n;scatterRiders(j);}}
 action='THE RAFT SWINGS IN';actionTime=1.1;shake=Math.max(shake,4);}
function moveRaft(i:number,dx:number){for(const v of rafts[i]){if((v as any).sunk)continue;v.x+=dx;v.vx=0;}
 const b=raftBox(i);for(const u of military.units)if(u.hp>0&&NAVAL_UNITS.has(u.type)&&!raftHits.has(u)&&overlaps(b,u)){raftHits.add(u);hk1Stats.rammed++;
  hitUnit(military,u,JUNK.ram*damageMultiplier(combat),'player',120,Math.sign(dx)||1,false,'crush');splash(u.x+u.w/2,waterAt(u.x+u.w/2)??u.y,10);}}
// The sheet peels off its building and drops across the street toward him: a net that Tangles what is under it.
function peelBamboo(b:typeof buildings[number],face:number){peeled.add(b);hk1Stats.peeled++;const front=face>0?player.x+bodyWidth():player.x;
 const n=face>0?{x0:Math.max(front+20,b.x-BAMBOO.net),x1:b.x}:{x0:b.x+b.w,x1:Math.min(front-20,b.x+b.w+BAMBOO.net)};
 if(n.x1>n.x0){nets.push({...n,life:BAMBOO.netSeconds});netCatch(nets[nets.length-1]);}
 spawnChunks(face>0?b.x:b.x+b.w,b.base-b.h*.5,-face,'#c9b46a',14,1.4);shake=Math.max(shake,5);action='SCAFFOLD PEELED · NET DOWN';actionTime=1.2;}
function netCatch(n:{x0:number,x1:number}){const zone={x:n.x0,y:-1e4,w:n.x1-n.x0,h:2e4};
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&!isTangled(u)&&overlaps(zone,u)){tangle(u);hk1Stats.netted++;}
 for(const v of vehicles)if(v.state==='driving'&&!isTangled(v)&&overlaps(zone,vehicleBox(v))){tangle(v);hk1Stats.netted++;}}
function tearSign(g:Sign){g.state='fall';g.vy=0;hk1Stats.torn++;sparks(g.x,g.y,1,8,'#ff8fd0');action='NEON SIGN TORN DOWN';actionTime=1;}
const signWet=(x:number)=>wetAt(x,groundAt(x)+1);
function tickHk1(dt:number){
 for(const n of nets){n.life-=dt;netCatch(n);}nets=nets.filter(n=>n.life>0);
 for(const g of signs){
  if(g.state==='fall'){g.vy+=NEON.fallG*dt;g.y+=g.vy*dt;const gy=groundAt(g.x);if(g.y+g.h>=gy){g.y=gy-g.h*.5;g.state='down';g.live=NEON.live;g.tick=0;shake=Math.max(shake,4);burst(g.x,gy-4,'#ff8fd0',14);
    const zone={x:g.x-g.w/2-NEON.radius,y:gy-120,w:g.w+NEON.radius*2,h:124};
    for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u)){hitUnit(military,u,NEON.damage*damageMultiplier(combat),'player',60,Math.sign(u.x+u.w/2-g.x)||1,false,'crush');hk1Stats.crushed++;}
    for(const v of vehicles)if(loose(v)&&v.pole===undefined&&overlaps(zone,vehicleBox(v)))puntVehicle(v,NEON.damage*.5,Math.sign(v.x+v.w/2-g.x)||1,false,.4);}}
  else if(g.state==='down'&&g.live>0){g.live-=dt;g.tick-=dt;if(g.tick>0)continue;g.tick=NEON.tick;
   const r=signWet(g.x)?NEON.wetReach:NEON.reach,gy=groundAt(g.x),zone={x:g.x-g.w/2-r,y:gy-80,w:g.w+r*2,h:84};
   for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&overlaps(zone,u)){hitUnit(military,u,NEON.burn,'player',20,Math.sign(u.x+u.w/2-g.x)||1,false,'blast');u.stun=Math.max(u.stun,NEON.stun);hk1Stats.burned++;}
   if(particles.length<C.particleCap)for(let k=0;k<3;k++)particles.push({x:g.x+(rand()-.5)*(g.w+r),y:gy-3,vx:(rand()-.5)*100,vy:-(40+rand()*120),life:.25,color:rand()<.5?'#ffd3ea':'#8fd4ff',size:2});}}}
const NEON_COLS=['#ff4fa8','#4fe3ff','#ffd24f','#7dff6a','#ff7a3c'];
function drawNeon(){const vw=viewW();for(let i=0;i<signs.length;i++){const g=signs[i],x=g.x-camera;if(x<-g.w-60||x>vw+g.w+60)continue;
 const col=NEON_COLS[i%NEON_COLS.length],lit=!(boState>=4)&&(g.state!=='down'||g.live>0),flick=neonPulse()&&i%2===0;
 if(g.state==='up'){const ax=g.arm-camera,top=g.y-14,a0=Math.min(ax,x),a1=Math.max(ax,x);rect(a0,top,a1-a0,5,'#4a4f55');rect(a0,top+5,a1-a0,1,'#2b2f33');
  for(let k=a0+10;k<a1-6;k+=18)rect(k,top-6,2,6,'#4a4f55');rect(x-g.w/2+8,top+5,2,9,'#4a4f55');rect(x+g.w/2-10,top+5,2,9,'#4a4f55');
  ctx.strokeStyle='#4a4f55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,top-40);ctx.lineTo((ax+x)/2,top);ctx.stroke();ctx.lineWidth=1;}
 if(g.state==='down'){ctx.save();ctx.translate(x,g.y+g.h/2);ctx.rotate(.12);ctx.translate(-x,-(g.y+g.h/2));}
 rect(x-g.w/2,g.y,g.w,g.h,'#1b1420');ctx.globalAlpha=lit?(flick?1:.9):.35;ctx.strokeStyle=flick?BO.neon:col;ctx.lineWidth=3;ctx.strokeRect(x-g.w/2+3,g.y+3,g.w-6,g.h-6);
 for(let k=0;k<4;k++)rect(x-g.w/2+10+k*(g.w-20)/4,g.y+10,(g.w-20)/4-5,g.h-20,flick?BO.neon:col);ctx.globalAlpha=1;ctx.lineWidth=1;
 if(g.state==='down')ctx.restore();}}
function drawBamboo(){const vw=viewW();for(const b of buildings){if(!b.bamboo||peeled.has(b)||b.hpNow<=0||b.topple)continue;const x=b.x-camera;if(x>vw+20||x+b.w<-20)continue;
 const top=b.base-b.h;ctx.globalAlpha=.85;for(let xx=x-4;xx<=x+b.w+4;xx+=14)rect(xx,top-10,2,b.h+10,'#c9b46a');for(let yy=top-4;yy<b.base;yy+=18)rect(x-6,yy,b.w+12,2,'#b39b55');
 ctx.globalAlpha=.25;rect(x-6,top-10,b.w+12,b.h+10,'#3f6f6a');ctx.globalAlpha=1;}
 for(const n of nets){const x0=n.x0-camera,gy=groundAt((n.x0+n.x1)/2);ctx.globalAlpha=Math.min(1,n.life/1);for(let xx=x0;xx<=n.x1-camera;xx+=12){rect(xx,gy-26,2,26,'#c9b46a');}
  for(let k=0;k<3;k++)rect(x0,gy-24+k*9,n.x1-n.x0,2,'#b39b55');ctx.globalAlpha=1;}}
// A fishing junk: a deep dark-timber hull with a high stern, a deckhouse and battened russet sails.
function drawJunk(v:Vehicle,L:number,T:number,w:number,h:number,ch:boolean){
 poly([[L-6,T+h*.3],[L+w+10,T+h*.12],[L+w+2,T+h],[L+8,T+h]],ch?'#1f1b18':'#4a3424');rect(L+2,T+h*.36,w-4,3,ch?'#2a2420':'#8a5a2a');rect(L+w-10,T+h*.02,12,h*.3,ch?'#1f1b18':'#3a281b');
 if(v.state==='wreck')return;rect(L+w*.3,T+h*.04,w*.3,h*.3,ch?'#2a2420':'#6b4a30');
 const mx=L+w*.45,sh=h*1.9;rect(mx,T-sh,3,sh+h*.3,'#3a2a1c');if(!ch){poly([[mx+3,T-sh+4],[mx+w*.4,T-sh+16],[mx+w*.34,T-6],[mx+3,T-4]],'#b4522e');for(let k=1;k<5;k++)rect(mx+3,T-sh+4+k*(sh-8)/5,w*.36,2,'#6b2a16');}
 const n=v.riders??0;if(!ch)for(let k=0;k<n;k++){ctx.fillStyle='#d8a077';ctx.beginPath();ctx.arc(L+w*.18+k*10,T+h*.18,3,0,Math.PI*2);ctx.fill();}}
// ---- Hong Kong card 6, Act 2: container stacks, the tunnel portal, gridlock, Star Ferries (src/config.ts BOXES, PORTAL, GRIDLOCK, FERRY; opt-in by level) ----
const hk2Stats={pulled:0,spawned:0,blockedSeconds:0,chainFires:0,ferries:0};
let portal:{x:number,t:number,n:number,units:Set<Unit>}|null=null,glLit=new Map<Vehicle,number>(),glScan=0;
function setupHk2(){for(const k of Object.keys(hk2Stats) as (keyof typeof hk2Stats)[])hk2Stats[k]=0;glLit=new Map();glScan=0;
 portal=block.harbourTunnel!==undefined?{x:block.harbourTunnel,t:PORTAL.every*.5,n:0,units:new Set()}:null;
 for(const x of block.ferries??[]){const v=newBoat(x,'ferry');v.w=Math.round(v.w*1.5);(v as any).carries=FERRY.carries;v.riders=0;v.y=floatY(v.x+v.w/2,v.h);vehicles.push(v);hk2Stats.ferries++;}}
// Reeled, the line yanks the bottom box out and the stack tips over away from him like a tower, into the next stack down the row (Hong Kong's domino falloff).
function pullStack(b:typeof buildings[number],face:number){hk2Stats.pulled++;hit(b,b.hpNow,false,face,{x:face>0?b.x:b.x+b.w,y:b.base-10});shake=Math.max(shake,5);action='CONTAINER STACK TIPPED';actionTime=1.2;}
const portalBox=()=>({x:portal!.x-PORTAL.zone,y:-1e4,w:PORTAL.w+PORTAL.zone*2,h:2e4});
function portalJammed(){if(!portal)return false;const z=portalBox();let n=0;for(const v of vehicles)if(v.pole===undefined&&v.kind!=='lamp'&&v.state!=='flying'&&v.state!=='held'&&(v.state==='wreck'||v.state==='flat'||isTangled(v))&&overlaps(z,vehicleBox(v)))n++;return n>=PORTAL.jam;}
function tickHk2(dt:number){
 if(portal){if(portalJammed()){hk2Stats.blockedSeconds+=dt;}else{portal.t-=dt;if(portal.t<=0){portal.t=PORTAL.every;
   if([...portal.units].filter(u=>u.hp>0).length<PORTAL.cap){const type=PORTAL.roster[portal.n++%PORTAL.roster.length],u=spawnUnit(military,type,portal.x+PORTAL.w/2);portal.units.add(u);hk2Stats.spawned++;
    burst(portal.x+PORTAL.w/2,groundAt(portal.x)-20,'#9a9a8a',8);}}}}
 // Gridlock: a burning wreck beside a jam of GRIDLOCK.chain or more lights the nearest jammed car; each goes up after its fuse and lights the next.
 // Gridlock is Tsim Sha Tsui's (the level with the tunnel portal); every other level skips it.
 if(!portal)return;
 glScan-=dt;if(glScan<=0){glScan=.2;const jam=[...jammedCars()];
  if(jam.length>=GRIDLOCK.chain){const fires=vehicles.filter(v=>(v.burn??0)>0&&(v.state==='wreck'||v.state==='flat')||glLit.has(v)&&glLit.get(v)!<=0);
   for(const f of fires){const next=jam.filter(v=>!glLit.has(v)&&Math.max(v.x-(f.x+f.w),f.x-(v.x+v.w))<GRIDLOCK.gap).sort((p,q)=>Math.abs(p.x-f.x)-Math.abs(q.x-f.x))[0];if(next)glLit.set(next,GRIDLOCK.fuse);}}}
 for(const [v,t] of glLit){if(t<=0)continue;const left=t-dt;glLit.set(v,left);if(particles.length<C.particleCap&&rand()<.4)particles.push({x:v.x+v.w*rand(),y:v.y,vx:(rand()-.5)*30,vy:-60-rand()*60,life:.5,color:rand()<.5?'#ff9b3d':'#5e6460',size:3});
  if(left<=0){const cx=v.x+v.w/2,cy=v.y+v.h/2;hk2Stats.chainFires++;blast(military,cx,cy,GRIDLOCK.radius,GRIDLOCK.damage,'player');fireball(cx,cy,34,false);burst(cx,cy,'#ffcf73',12);shake=Math.max(shake,5);
   flattenVehicle(v,true);v.burn=MF.wreckBurn;action='GRIDLOCK · CHAIN FIRE';actionTime=1.2;}}}
function drawPortal(){if(!portal)return;const x=portal.x-camera,gy=groundAt(portal.x),w=PORTAL.w;if(x>viewW()+40||x+w<-40)return;
 rect(x-10,gy-74,w+20,74,'#8d8f86');rect(x,gy-60,w,60,'#12161a');for(let k=0;k<6;k++)rect(x+8+k*(w-16)/6,gy-56,(w-16)/6-4,3,'#ffd36a');
 rect(x-10,gy-86,w+20,14,'#5f6b73');text('CROSS-HARBOUR TUNNEL',x+w/2,gy-76,7,'#f0ecd8','center');if(portalJammed())text('JAMMED',x+w/2,gy-30,9,'#ff8f6a','center');}
// A Star Ferry: a green lower hull, a white two-deck house with rows of windows, the star on the funnel.
function drawFerry(v:Vehicle,L:number,T:number,w:number,h:number,ch:boolean){
 poly([[L-6,T+h*.45],[L+w+6,T+h*.45],[L+w-4,T+h],[L+4,T+h]],ch?'#1f1b18':'#2f6b45');rect(L-6,T+h*.45,w+12,3,ch?'#2a2420':'#e9ecef');
 if(v.state==='wreck')return;rect(L+w*.06,T+h*.12,w*.88,h*.33,ch?'#2a2420':'#efe9d8');rect(L+w*.12,T-h*.12,w*.76,h*.24,ch?'#2a2420':'#efe9d8');
 for(let k=0;k<12;k++){rect(L+w*.09+k*w*.07,T+h*.2,w*.045,h*.12,ch?'#201c19':'#3a5a6a');if(k%2===0&&k<10)rect(L+w*.15+k*w*.065,T-h*.06,w*.04,h*.1,ch?'#201c19':'#3a5a6a');}
 rect(L+w*.47,T-h*.42,w*.06,h*.3,ch?'#201c19':'#2f6b45');if(!ch)rect(L+w*.485,T-h*.35,w*.03,h*.06,'#f2f0e8');}
// ---- Hong Kong card 10, Cheung Chau: bun towers and the piu sik parade (src/config.ts BUNS, PIU_SIK; opt-in, BlockDef `buns`, `parade`) ----
// A bun tower (a building with deco `buns`) that comes down, reeled or any other way, spills its buns once; they roll down the lanes and bowl troops.
type Bun={x:number,y:number,vx:number,still:number,spin:number,hits:Set<object>};
type PFloat={x:number,hp:number,dir:number,crew:Unit[],col:string};
const ccStats={towersSpilled:0,bunsOut:0,bowled:0,floatsOut:0,boarded:0,pitched:0,wrecked:0,rode:0,sunk:0};
let buns:Bun[]=[],spilledTowers=new Set<object>(),floats:PFloat[]=[],paradeT=0,ridingFloat:PFloat|null=null;
const bunsSpilled=(b:object)=>spilledTowers.has(b);
const bunTowers=()=>buildings.filter(b=>b.deco==='buns');
function setupCc(){for(const k of Object.keys(ccStats) as (keyof typeof ccStats)[])ccStats[k]=0;buns=[];spilledTowers=new Set();floats=[];ridingFloat=null;paradeT=PIU_SIK.first;}
function spillBuns(b:typeof buildings[number],dir:number){if(spilledTowers.has(b))return;spilledTowers.add(b);ccStats.towersSpilled++;const cx=b.x+b.w/2;
 for(let k=0;k<BUNS.count;k++){const x=Math.max(BUNS.r,Math.min(worldWidth-BUNS.r,cx+dir*(k+rand())/BUNS.count*b.h*.7));if(waterAt(x)!==null)continue;
  buns.push({x,y:groundAt(x)-BUNS.r,vx:dir*(BUNS.spill+((k%5)/2-1+(rand()-.5)*.5)*BUNS.spread),still:-1,spin:rand()*6,hits:new Set()});ccStats.bunsOut++;}
 burst(cx,b.base-b.h*.5,'#f3eee0',16);}
// Reeled: it comes down toward him, and the buns pour off it the same way.
function reelBuns(b:typeof buildings[number],face:number){spillBuns(b,-face);hit(b,b.hpNow,false,-face,{x:face>0?b.x:b.x+b.w,y:b.base-b.h*.6});shake=Math.max(shake,5);action='BUN TOWER DOWN';actionTime=1.3;}
const floatTop=(f:PFloat)=>groundAt(f.x+PIU_SIK.w/2)-PIU_SIK.deck;
const floatBox=(f:PFloat)=>({x:f.x,y:floatTop(f),w:PIU_SIK.w,h:PIU_SIK.deck});
function spawnFloat(){const [x0,x1]=block.parade!,dir=Math.sign(x1-x0)||1,f:PFloat={x:dir>0?x0:x0-PIU_SIK.w,hp:PIU_SIK.hp,dir,crew:[],col:PIU_SIK.colors[ccStats.floatsOut%PIU_SIK.colors.length]};
 for(let k=0;k<PIU_SIK.crew;k++)f.crew.push(spawnUnit(military,PIU_SIK.rider as any,f.x+20+k*50,-dir));floats.push(f);ccStats.floatsOut++;return f;}
// Boarding a float pitches its crew off into the street.
function pitchCrew(f:PFloat){const cx=player.x+bodyWidth()/2;for(const u of f.crew)if(u.hp>0){hitUnit(military,u,PIU_SIK.pitch*damageMultiplier(combat),'player',140,Math.sign(u.x+u.w/2-cx)||1,false,'crush');u.stun=Math.max(u.stun,PIU_SIK.stun);ccStats.pitched++;}f.crew=[];}
function wreckFloat(f:PFloat){for(const u of f.crew)if(u.hp>0)u.stun=Math.max(u.stun,PIU_SIK.stun);f.crew=[];ccStats.wrecked++;const b=floatBox(f);
 for(let k=0;k<4;k++)burst(b.x+b.w*(k+.5)/4,b.y+10,PIU_SIK.colors[k],8);spawnChunks(b.x+b.w/2,b.y+10,player.face,f.col,10,1.2);shake=Math.max(shake,4);action='FLOAT WRECKED';actionTime=1.1;
 if(ridingFloat===f){ridingFloat=null;player.grounded=false;}floats=floats.filter(o=>o!==f);}
function strikeCc(zone:{x:number,y:number,w:number,h:number},damage:number){for(const f of [...floats])if(f!==ridingFloat&&overlaps(zone,floatBox(f))){f.hp-=damage;if(f.hp<=0)wreckFloat(f);}}
// The kaiju's feet on a float's deck: a one-way floor (from above), like a bateau's, for any stage.
function rideFloat(w:number,h:number,prevBottom:number,wasGrounded:boolean,climbing:boolean){const was=ridingFloat;ridingFloat=null;if(climbing||player.vy<0||!floats.length)return;
 for(const f of floats){const top=floatTop(f);if(player.x+w*.3<f.x+PIU_SIK.w&&player.x+w*.7>f.x&&(prevBottom<=top+3||wasGrounded&&was===f&&prevBottom<=top+24)&&player.y+h>=top){
  player.y=top-h-.01;player.vy=0;player.grounded=true;ridingFloat=f;if(was!==f){ccStats.boarded++;pitchCrew(f);action='RIDING THE PARADE';actionTime=1;}return;}}}
function tickCc(dt:number,w:number){
 if(block.buns){for(const b of bunTowers())if(!spilledTowers.has(b)&&(b.hpNow<=0||b.topple))spillBuns(b,b.tiltDir||(Math.sign(b.x+b.w/2-(player.x+w/2))||1));
  for(const q of buns){if(q.still>=0){q.still=Math.max(0,q.still-dt);continue;}
   q.vx+=-slopeAt(q.x)*BUNS.gravity*dt;q.vx-=q.vx*BUNS.friction*dt;let nx=q.x+q.vx*dt;if(nx<BUNS.r||nx>worldWidth-BUNS.r){q.vx=-q.vx*.3;nx=Math.max(BUNS.r,Math.min(worldWidth-BUNS.r,nx));}
   const gy=groundAt(nx),box={x:nx-BUNS.r,y:gy-BUNS.r*2,w:BUNS.r*2,h:BUNS.r*2};
   if(buildings.some(b=>b.deco!=='buns'&&b.kind!=='tiny'&&b.hpNow>0&&!b.topple&&overlaps(box,{x:b.x,y:b.base-b.h,w:b.w,h:b.h})))q.vx=-q.vx*.3;else q.x=nx;
   q.y=groundAt(q.x)-BUNS.r;q.spin+=q.vx*dt/BUNS.r;
   if(waterAt(q.x)!==null){q.still=0;ccStats.sunk++;splash(q.x,waterAt(q.x)!,4);continue;}
   if(Math.abs(q.vx)>=BUNS.minBowl){const bb={x:q.x-BUNS.r,y:q.y-BUNS.r,w:BUNS.r*2,h:BUNS.r*2};
    for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&!q.hits.has(u)&&overlaps(bb,u)){q.hits.add(u);ccStats.bowled++;
     hitUnit(military,u,BUNS.damage*damageMultiplier(combat)*Math.min(1.5,Math.abs(q.vx)/BUNS.ref),'player',BUNS.knock,Math.sign(q.vx),false,'crush');u.stun=Math.max(u.stun,BUNS.stun);q.vx*=BUNS.keep;}}
   if(Math.abs(q.vx)<BUNS.stop&&Math.abs(slopeAt(q.x))<.02){q.vx=0;q.still=BUNS.rest;}}
  buns=buns.filter(q=>q.still!==0);}
 if(!block.parade)return;
 paradeT-=dt;if(paradeT<=0){paradeT=PIU_SIK.every;if(floats.length<PIU_SIK.cap)spawnFloat();}
 const x1=block.parade[1];
 for(const f of [...floats]){const dx=f.dir*PIU_SIK.speed*dt;f.x+=dx;const top=floatTop(f);f.crew=f.crew.filter(u=>u.hp>0);
  for(const u of f.crew){u.x=Math.max(f.x,Math.min(f.x+PIU_SIK.w-u.w,u.x+dx));u.y=top-u.h;u.vy=0;}
  if(ridingFloat===f){const nx=Math.max(0,Math.min(worldWidth-w,player.x+dx));if(!solidBodies().some(o=>overlaps({x:nx,y:player.y,w,h:bodyHeight()-4},o)))player.x=nx;player.y=top-bodyHeight()-.01;ccStats.rode+=dt;}
  if(f.dir<0?f.x+PIU_SIK.w<x1:f.x>x1){f.crew=[];if(ridingFloat===f)ridingFloat=null;floats=floats.filter(o=>o!==f);}}}
function drawBuns(){if(!buns.length)return;const vw=viewW();for(const q of buns){const x=q.x-camera;if(x<-20||x>vw+20)continue;ctx.globalAlpha=q.still>=0?Math.min(1,q.still):1;
 ctx.fillStyle='#f3eee0';ctx.beginPath();ctx.arc(x,q.y,BUNS.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d8cfb6';ctx.beginPath();ctx.arc(x,q.y+2,BUNS.r*.8,0,Math.PI);ctx.fill();
 rect(x+Math.cos(q.spin)*BUNS.r*.5-2,q.y+Math.sin(q.spin)*BUNS.r*.5-2,4,4,'#c0392b');ctx.globalAlpha=1;}}
// A piu sik float: a decked flatbed on wheels with a painted skirt, a canopy, and a child in costume held up on a pole above the crowd.
function drawFloats(){const vw=viewW(),W=PIU_SIK.w;for(const f of floats){const x=f.x-camera;if(x>vw+40||x+W<-40)continue;const top=floatTop(f)-0,gy=groundAt(f.x+W/2);
 for(const k of [.15,.85]){ctx.fillStyle='#2a2420';ctx.beginPath();ctx.arc(x+W*k,gy-9,9,0,Math.PI*2);ctx.fill();}
 rect(x,top,W,PIU_SIK.deck-14,f.col);rect(x,top,W,5,'#e5b52e');for(let k=0;k<6;k++)rect(x+6+k*(W-12)/6,top+10,(W-12)/6-6,PIU_SIK.deck-30,k%2?'#f3eee0':'#e5b52e');
 const px=x+W*.5,ph=70;rect(px-1,top-ph,3,ph,'#8a6d3b');rect(px-10,top-ph-4,20,3,'#c0392b');
 ctx.fillStyle='#f0c8a0';ctx.beginPath();ctx.arc(px,top-ph-14,6,0,Math.PI*2);ctx.fill();rect(px-6,top-ph-8,12,14,f.col);rect(px-9,top-ph-24,18,4,'#e5b52e');
 for(let k=0;k<5;k++)poly([[x+W*k/5,top-30],[x+W*(k+1)/5,top-30],[x+W*(k+.5)/5,top-22]],k%2?'#c0392b':'#e5b52e');rect(x,top-32,W,3,'#8a6d3b');rect(x+2,top-32,3,32,'#8a6d3b');rect(x+W-5,top-32,3,32,'#8a6d3b');}}
const ccDebug=()=>({cc:{towers:bunTowers().map(b=>({x:b.x,w:b.w,h:b.h,base:b.base,hp:b.hpNow,topple:b.topple??0,spilled:spilledTowers.has(b)})),buns:buns.map(q=>({x:q.x,y:q.y,vx:q.vx,still:q.still})),
 floats:floats.map(f=>({x:f.x,w:PIU_SIK.w,top:floatTop(f),hp:f.hp,dir:f.dir,crew:f.crew.filter(u=>u.hp>0).map(u=>({id:u.id,x:u.x,y:u.y,w:u.w,h:u.h}))})),riding:ridingFloat?floats.indexOf(ridingFloat):-1,paradeIn:paradeT,...ccStats}});
// ---- Hong Kong card 8, Act 3: the Mid-Levels escalator and Admiralty's stray beams (src/config.ts ESCALATOR, STRAY; opt-in, BlockDef `escalator`, `stray`) ----
const hk3Stats={carried:0,slid:0,broken:0,reversed:0,unitsCarried:0,beams:0,cut:0,walls:0,units:0,kaiju:0};
type Esc={x0:number,x1:number,dir:number,top:number,secs:{hp:number}[],cool:number};
let esc:Esc|null=null,stray:{t:number,phase:'idle'|'warn'|'fire',x:number,ox:number,oy:number,tx:number,ty:number,dx:number,dy:number,len:number,hits:Map<object,number>,cutBy:Set<object>}|null=null;
function setupHk3(){for(const k of Object.keys(hk3Stats) as (keyof typeof hk3Stats)[])hk3Stats[k]=0;
 const e=block.escalator;esc=e?{x0:e[0],x1:e[1],dir:e[2],top:e[2]>0?e[1]:e[0],secs:Array.from({length:ESCALATOR.sections},()=>({hp:ESCALATOR.hp})),cool:0}:null;
 stray=block.stray!==undefined?{t:STRAY.first,phase:'idle',x:block.stray,ox:block.stray,oy:0,tx:0,ty:0,dx:-1,dy:0,len:0,hits:new Map(),cutBy:new Set()}:null;
 if(stray)loadBossArt('Atomotitan',ATOM_STAGE,['idle','beamCharge','beamLoop']);}
const escSec=(x:number)=>{if(!esc||x<esc.x0||x>esc.x1)return -1;return Math.min(ESCALATOR.sections-1,Math.floor((x-esc.x0)/((esc.x1-esc.x0)/ESCALATOR.sections)));};
function escBox(i:number){const e=esc!,L=(e.x1-e.x0)/ESCALATOR.sections,x=e.x0+i*L,g=Math.min(groundAt(x),groundAt(x+L));return {x,y:g-ESCALATOR.canopy-6,w:L,h:ESCALATOR.canopy+12};}
function driveBox(){const e=esc!,d=ESCALATOR.drive;return {x:e.top-(e.top===e.x1?0:d.w),y:groundAt(e.top)-d.h,w:d.w,h:d.h};}
// What the walkway does to something standing at x this frame: carried along it (a live section), sliding back downhill (a broken one), or nothing.
function escDrift(x:number,dt:number){const i=escSec(x);if(i<0)return 0;if(esc!.secs[i].hp>0)return esc!.dir*ESCALATOR.speed*dt;
 const down=groundAt(x-12)>groundAt(x+12)?-1:1;return down*ESCALATOR.slide*dt;}
// The kaiju's strikes on it: stomps (and Heavies) break sections; a Heavy on the drive housing reverses it.
function strikeHk3(zone:{x:number,y:number,w:number,h:number},damage:number,heavy:boolean){strikeCc(zone,damage);if(!esc||!heavy)return;
 if(esc.cool<=0&&overlaps(zone,driveBox())){esc.dir=-esc.dir;esc.cool=ESCALATOR.reverseCool;hk3Stats.reversed++;const d=driveBox();sparks(d.x+d.w/2,d.y+10,1,10,'#ffe29a');shake=Math.max(shake,6);action='ESCALATOR REVERSED';actionTime=1.4;return;}
 for(let i=0;i<esc.secs.length;i++){const sc=esc.secs[i];if(sc.hp<=0||!overlaps(zone,escBox(i)))continue;sc.hp-=damage;if(sc.hp<=0){sc.hp=0;hk3Stats.broken++;const b=escBox(i);burst(b.x+b.w/2,b.y+8,'#b8c4c8',12);spawnChunks(b.x+b.w/2,b.y+10,player.face,'#8a969a',6,1);action='ESCALATOR SECTION DOWN';actionTime=1.2;}}}
function tickHk3(dt:number,w:number,h:number){
 if(esc){esc.cool=Math.max(0,esc.cool-dt);
  if(player.grounded&&!swimming&&!clingTo){const cx=player.x+w/2,d=escDrift(cx,dt);if(d){const nx=Math.max(0,Math.min(worldWidth-w,player.x+d));
   if(!solidBodies().some(o=>overlaps({x:nx,y:player.y,w,h:h-4},o))){player.x=nx;player.y=Math.min(player.y,groundAt(nx+w/2)-h);if(esc.secs[escSec(cx)]?.hp>0)hk3Stats.carried+=dt;else hk3Stats.slid+=dt;}}}
  for(const u of military.units){if(u.hp<=0||UNITS[u.type].air)continue;const d=escDrift(u.x+u.w/2,dt);if(d){u.x=Math.max(0,Math.min(worldWidth-u.w,u.x+d));u.y=groundAt(u.x+u.w/2)-u.h;hk3Stats.unitsCarried+=dt;}}}
 if(stray)tickStray(dt,w,h);}
// The stray beam: idle, then the sightline (aimed at the kaiju's middle), then the sweep down through it.
// Where he stands (feet `wade` under the surface, facing west into the city), and his jaws (the beam's origin: the strip's mouth point at boss size).
const strayFeet=()=>(waterAt(stray!.x)??groundAt(stray!.x))+STRAY.wade;
function strayMouth():[number,number]{const m=holdPoint('Atomotitan','beamLoop',0,ATOM_STAGE,'mouth')??[58,-26];return [stray!.x-m[0]*ATOM_SCALE,strayFeet()+C.spriteDrop+m[1]*ATOM_SCALE];}
function tickStray(dt:number,w:number,h:number){const st=stray!;st.t-=dt;[st.ox,st.oy]=strayMouth();
 if(st.phase==='idle'){if(st.t>0||combat.dead)return;st.phase='warn';st.t=STRAY.warn;st.tx=player.x+w/2;st.ty=player.y+h*.5;aimStray(0);return;}
 if(st.phase==='warn'){aimStray(0);if(st.t>0)return;st.phase='fire';st.t=STRAY.fire;st.hits=new Map();st.cutBy=new Set();hk3Stats.beams++;shake=Math.max(shake,4);return;}
 aimStray(1-st.t/STRAY.fire);fireStray();if(st.t<=0){st.phase='idle';st.t=STRAY.every;st.len=0;}}
// Aim along the sightline, swept `sweep` degrees from a little above the mark down through it into the street over the burst (k 0..1).
function aimStray(k:number){const st=stray!,a=Math.atan2(st.ty-st.oy,st.tx-st.ox)+(st.phase==='fire'?(k-.2)*STRAY.sweep*Math.PI/180*Math.sign(st.ox-st.tx||1)*-1:0);st.dx=Math.cos(a);st.dy=Math.sin(a);
 // The sightline: out to the first building it can't cut, or the street.
 let len=STRAY.range;for(let d=0;d<=STRAY.range;d+=10){const x=st.ox+st.dx*d,y=st.oy+st.dy*d;if(y>=groundAt(x)-2){len=d;break;}
  const b=buildings.find(b=>solid(b)&&b.hpNow>0&&circleHits(b,x,y,STRAY.width/2));if(b&&b.hp>STRAY.cut){len=d;break;}}st.len=len;}
function fireStray(){const st=stray!,r=STRAY.width/2,dir=Math.sign(st.dx)||-1,pts:[number,number][]=[];let wall:typeof buildings[number]|null=null,ex=st.ox,ey=st.oy;
 const tick=(o:object,f:()=>void)=>{if(time-(st.hits.get(o)??-9)<STRAY.tick)return;st.hits.set(o,time);f();};
 for(let d=0;d<=STRAY.range;d+=10){const x=st.ox+st.dx*d,y=st.oy+st.dy*d;ex=x;ey=y;if(y>=groundAt(x)-2)break;pts.push([x,y]);
  const b=buildings.find(b=>solid(b)&&b.hpNow>0&&circleHits(b,x,y,r));if(!b)continue;
  if(b.hp<=STRAY.cut){if(!st.cutBy.has(b)){st.cutBy.add(b);hk3Stats.cut++;damageBuilding(b,b.hpNow,'impact');spawnChunks(x,y,dir,'#ffbedf',8,1.2);}continue;}
  wall=b;break;}
 st.len=Math.hypot(ex-st.ox,ey-st.oy);
 if(wall){const b=wall;tick(b,()=>{hk3Stats.walls++;damageBuilding(b,STRAY.wall,'impact');});}
 const inBeam=(q:{x:number,y:number,w:number,h:number})=>pts.some(([x,y])=>circleRect(x,y,r+4,q));
 if(objective&&!objective.shattered&&inBeam(obox()))tick(objective,()=>hitObjective(STRAY.wall));
 for(const u of military.units)if(u.hp>0&&!st.hits.has(u)&&inBeam(u)){st.hits.set(u,time);hk3Stats.units++;hitUnit(military,u,STRAY.unitDamage,'boss',STRAY.knock,dir,false,'blast');}
 const w=bodyWidth(),h=bodyHeight(),pb={x:player.x,y:player.y,w,h};
 if(!combat.dead&&!st.hits.has(combat)&&inBeam(pb)){st.hits.set(combat,time);const got=receiveHit(combat,STRAY.damage,'environment',STRAY.knock,dir);if(got>0){hk3Stats.kaiju++;hurtFlash=MF.hurtFlash;}}
 if(particles.length<C.particleCap)particles.push({x:ex,y:ey,vx:(Math.random()-.5)*120,vy:-60-Math.random()*90,life:.3,color:['#ffbedf','#f291ca','#ffffff'][Math.floor(Math.random()*3)],size:2});}
function drawEscalator(){if(!esc)return;const e=esc,L=(e.x1-e.x0)/ESCALATOR.sections,c=ESCALATOR.canopy;
 for(let i=0;i<e.secs.length;i++){const x0=e.x0+i*L,x1=x0+L;if(x1-camera<-40||x0-camera>viewW()+40)continue;const live=e.secs[i].hp>0,g0=groundAt(x0),g1=groundAt(x1);
  // The belt (moving treads), the glass canopy on its posts; a broken section is a dark wreck with a gap in the roof.
  poly([[x0-camera,g0-4],[x1-camera,g1-4],[x1-camera,g1],[x0-camera,g0]],live?'#59656a':'#2a2e30');
  if(live)for(let k=0;k<L;k+=18){const o=((time*ESCALATOR.speed*e.dir)%18+18)%18,x=x0+((k+o)%L),y=groundAt(x)-3;rect(x-camera,y-1,6,2,'#d8dcd4');}
  for(let k=0;k<=L;k+=46){const x=x0+k;rect(x-camera-1,groundAt(x)-c,2,c-3,live?'#7c8a90':'#3b4245');}
  ctx.globalAlpha=live?.32:.18;poly([[x0-camera,g0-c],[x1-camera,g1-c],[x1-camera,g1-4],[x0-camera,g0-4]],'#bfe3ee');ctx.globalAlpha=live?.9:.5;poly(live?[[x0-camera,g0-c-5],[x1-camera,g1-c-5],[x1-camera,g1-c+3],[x0-camera,g0-c+3]]:[[x0-camera,g0-c-3],[x0+L*.4-camera,groundAt(x0+L*.4)-c+6],[x0+L*.6-camera,groundAt(x0+L*.6)-c-6],[x1-camera,g1-c-3],[x1-camera,g1-c+3],[x0-camera,g0-c+3]],live?'#8fa7ae':'#4a5256');ctx.globalAlpha=1;}
 {const sx=e.x0+40;if(sx-camera>-200&&sx-camera<viewW()+50)text('MID-LEVELS ESCALATOR',sx+60-camera,groundAt(sx+60)-c-12,8,'#e9e2c8','center');}
 const d=driveBox();rect(d.x-camera,d.y,d.w,d.h,'#6b7378');rect(d.x-camera+4,d.y+6,d.w-8,10,e.cool>0?'#ffe29a':'#3a4246');text(e.dir>0?'UP ▶':'◀ DOWN',d.x+d.w/2-camera,d.y+d.h-12,8,'#f0ecd8','center');text('ESCALATOR DRIVE',d.x+d.w/2-camera,d.y-6,7,'#33413c','center');}
// Atomotitan out in the harbour (his Stage 1 art at boss size, darkened by the rain), and the beam.
function drawStray(){const st=stray;if(!st)return;const bx=st.x-camera,x=st.ox-camera,gy=strayFeet();
 if(bx>-400&&bx<viewW()+400){ctx.save();ctx.translate(bx,0);ctx.scale(-1,1);drawSilhouette(ctx,'Atomotitan',0,gy+C.spriteDrop,ATOM_SCALE,time,false,st.phase==='warn'?'beamCharge':st.phase==='fire'?'beamLoop':'idle',ATOM_STAGE,st.phase==='idle'?0:1);ctx.restore();const s0=waterAt(st.x);if(s0!==null){ctx.globalAlpha=.55;rect(bx-260,s0,520,gy-s0+40,'#2f6f8f');ctx.globalAlpha=1;}}
 if(st.phase==='warn'){ctx.globalAlpha=.35+.4*Math.abs(Math.sin(time*16));ctx.strokeStyle='#ff5fa8';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(x,st.oy);ctx.lineTo(x+st.dx*st.len,st.oy+st.dy*st.len);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;ctx.globalAlpha=1;}
 if(st.phase==='fire')for(const [wd,col] of [[STRAY.width+8,'#d46fae'],[STRAY.width,'#f291ca'],[STRAY.width*.35,'#ffffff']] as [number,string][]){ctx.strokeStyle=col;ctx.lineWidth=wd;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,st.oy);ctx.lineTo(x+st.dx*st.len,st.oy+st.dy*st.len);ctx.stroke();ctx.lineCap='butt';ctx.lineWidth=1;}}
// ---- Hong Kong card 4: the blackout (src/config.ts BLACKOUT; opt-in, BlockDef `blackout`) ----
// boState is the level's state: 1 the neon flickers, 2 the grid arcs, 3 substations also blow on their own, 4 lights out (no grid is live).
let boState=0,boAuto=0,boWarn:{b:typeof buildings[number],t:number}|null=null,boSrc=new Map<object,number>(),autoBlown=new Set<object>();
let boArcs:{x0:number,y0:number,x1:number,y1:number,t:number}[]=[];
const boStats={arcs:0,units:0,kaiju:0,wet:0,smothered:0,auto:0,lightsOut:0};
function gridNow(){const p=gridPowered(subs);return boState>=4?p.map(()=>false):p.map((v,i)=>v&&!bandsOut.has(i));}
// Central's finale puts grids out band by band (HKG card 9).
let bandsOut=new Set<number>();
function neonPulse(){return boState>=1&&boState<4&&(time%BO.period)<BO.pulse;}
function boReset(){bandsOut=new Set();boState=block.blackout??0;boAuto=BO.auto.first;boWarn=null;boSrc=new Map();autoBlown=new Set();boArcs=[];
 for(const k of Object.keys(boStats) as (keyof typeof boStats)[])boStats[k]=0;if(boState>=4)lightsOut();}
function lightsOut(){boState=4;power=gridNow();boStats.lightsOut++;banner={label:'LIGHTS OUT',side:0,life:2.6};action='THE WHOLE GRID IS DOWN';actionTime=2;}
// An arc source: a live substation (unless tangled: smothered), a powered upright pole, or a pink crystal an outage left behind.
type BoSource={o:object,x:number,y:number,kind:'sub'|'pole'|'crystal',smothered:boolean};
function boSources():BoSource[]{const out:BoSource[]=[];
 if(boState>=2&&boState<4){subs.forEach((b,g)=>{if(b&&b.hpNow>0&&power[g])out.push({o:b,x:b.x+b.w/2,y:b.base-b.h,kind:'sub',smothered:isTangled(b)});});
  poles.forEach((v,i)=>{const g=v.pole??-1;if(!v.snapped&&upright(v)&&g>=0&&power[g])out.push({o:v,x:poleXs[i],y:groundAt(poleXs[i])-Y.poleH,kind:'pole',smothered:isTangled(v)});});}
 if(boState>=2)for(const g of growths)if(g.arc&&g.hp>0)out.push({o:g,x:g.x,y:groundAt(g.x)-50,kind:'crystal',smothered:false});
 return out;}
const boEvery=(s:BoSource)=>s.kind==='crystal'?BO.crystal.every:s.kind==='pole'?BO.pole.every:BO.arc.every;
// The level's water or rain makes a target wet: the arc reaches further.
function wetAt(x:number,bottom:number){if(moodNow().rain)return true;const s=waterAt(x);return s!==null&&bottom>s;}
function boFire(s:BoSource){if(s.smothered){boStats.smothered++;sparks(s.x,s.y,1,3,'#7fa39a');return;}
 const w=bodyWidth(),h=bodyHeight(),gap=(x0:number,x1:number)=>x1<s.x?s.x-x1:x0>s.x?x0-s.x:0,reachOf=(wet:boolean)=>s.kind==='crystal'?BO.crystal.reach*(wet?BO.arc.wet/BO.arc.reach:1):s.kind==='pole'?(wet?BO.pole.wet:BO.pole.reach):wet?BO.arc.wet:BO.arc.reach;
 let best:{d:number,hit:()=>void,x:number,y:number,wet:boolean}|null=null;
 const pb=player.y+h,pWet=swimming||footBand()!=='dry'||!!moodNow().rain,pd=gap(player.x,player.x+w);
 if(!combat.dead&&pb>groundAt(player.x+w/2)-BO.arc.height&&pd<=reachOf(pWet))best={d:pd,x:player.x+w/2,y:player.y+h*.5,wet:pWet,hit:()=>{
  const got=receiveHit(combat,s.kind==='crystal'?BO.crystal.damage:BO.arc.damage,'environment',BO.arc.knock,player.x+w/2>=s.x?1:-1);if(got>0){boStats.kaiju++;hurtFlash=MF.hurtFlash;}}};
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air)continue;const wet=wetAt(u.x+u.w/2,u.y+u.h),d=gap(u.x,u.x+u.w);
  if(d<=reachOf(wet)&&(!best||d<best.d))best={d,x:u.x+u.w/2,y:u.y+u.h*.5,wet,hit:()=>{hitUnit(military,u,BO.arc.unitDamage,'military',BO.arc.knock,Math.sign(u.x+u.w/2-s.x)||1,false,'blast');u.stun=Math.max(u.stun,BO.arc.stun);boStats.units++;}};}
 if(!best){sparks(s.x,s.y,1,3,'#ffb3d6');return;}
 boStats.arcs++;if(best.wet)boStats.wet++;best.hit();boArcs.push({x0:s.x,y0:s.y,x1:best.x,y1:best.y,t:.22});sparks(best.x,best.y,1,6,'#ffd3ea');}
function tickBlackout(dt:number){if(boState<1)return;
 for(const a of boArcs)a.t-=dt;boArcs=boArcs.filter(a=>a.t>0);
 if(boState===3&&block.lightsOut&&objective?.shattered){lightsOut();boWarn=null;}
 const px=player.x+bodyWidth()/2;
 for(const s of boSources()){if(Math.abs(s.x-px)>BO.arc.sight){boSrc.delete(s.o);continue;}const every=boEvery(s);
  let t=boSrc.get(s.o)??((s.x*.37)%every);t+=dt;if(t>=every){t=0;boFire(s);}boSrc.set(s.o,t);}
 // State 3: a live substation blows on its own every so often (the one nearest the kaiju), after a warning.
 if(boState!==3)return;
 if(boWarn){boWarn.t-=dt;const b=boWarn.b;if(b.hpNow<=0){boWarn=null;boAuto=BO.auto.every;return;}
  if(particles.length<C.particleCap&&rand()<.5)sparks(b.x+b.w/2,b.base-b.h,rand()<.5?1:-1,2,'#ff8fc4');
  if(boWarn.t<=0){boWarn=null;boAuto=BO.auto.every;autoBlown.add(b);ultKill.add(b);damageBuilding(b,b.hpNow,'impact');boStats.auto++;
   growths.push({x:b.x+b.w/2,hp:BO.crystal.hp,arc:true});}
  return;}
 boAuto-=dt;if(boAuto>0)return;
 const live=subs.filter((b):b is NonNullable<typeof b>=>!!b&&b.hpNow>0).sort((p,q)=>Math.abs(p.x+p.w/2-px)-Math.abs(q.x+q.w/2-px))[0];
 if(!live){boAuto=BO.auto.every;return;}
 boWarn={b:live,t:BO.auto.warn};banner={label:'SUBSTATION OVERLOADING',side:0,life:BO.auto.warn};action='THE GRID IS FAILING';actionTime=1.6;}
function drawBlackout(){if(boState<1)return;
 for(const s of boSources()){const t=boSrc.get(s.o);if(t===undefined||s.smothered||t<boEvery(s)-BO.arc.warn)continue;
  const x=s.x-camera;ctx.globalAlpha=.5+.5*Math.sin(time*40);for(let n=0;n<3;n++)rect(x+(Math.sin(time*31+n*2)*10)-1,s.y-4-n*5,3,3,s.kind==='crystal'?'#ff9fd0':'#cfeaff');ctx.globalAlpha=1;}
 for(const a of boArcs){ctx.globalAlpha=Math.min(1,a.t/.12);ctx.strokeStyle=rand()<.5?'#ffe6f3':'#ff6fb3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a.x0-camera,a.y0);
  for(let k=1;k<6;k++){const f=k/6;ctx.lineTo(a.x0+(a.x1-a.x0)*f-camera+(rand()-.5)*16,a.y0+(a.y1-a.y0)*f+(rand()-.5)*16);}ctx.lineTo(a.x1-camera,a.y1);ctx.stroke();}
 ctx.globalAlpha=1;ctx.lineWidth=1;}
// ---- Tokyo card 5, Act 2 (src/config.ts TYO2; opt-in: BlockDef `scramble`, `shinkansen`) ----
// Shibuya's scramble crossing: the lights cycle walk / traffic. Walk: a crowd floods the crossing, cars stop short of it, troops in it wade
// through the crowd. Traffic: the cars go, more come through, and a troop in the crossing with a car in it is stuck in the jam.
let scPhase:'walk'|'traffic'='traffic',scT=0;const scLast=new Map<object,number>();
const tyo2Stats={walks:0,crowd:0,held:0,slowed:0,runs:0,chimes:0,hits:0,grabbed:0,swings:0,derailed:0};
function tyo2Reset(){scPhase='traffic';scT=TYO2.scramble.traffic*.5;scLast.clear();bullets=[];skT=TYO2.shinkansen.first;skChime=0;skDir=-1;
 for(const k of Object.keys(tyo2Stats) as (keyof typeof tyo2Stats)[])tyo2Stats[k]=0;}
const scZone=()=>block.scramble?{x0:block.scramble.x-block.scramble.w/2,x1:block.scramble.x+block.scramble.w/2}:null;
// A car that's driving stops short of the crossing on the walk phase (and stays stopped while the crowd is in it).
function scrambleHeld(v:Vehicle){const z=scZone();if(!z||scPhase!=='walk'||v.state!=='driving')return false;const front=v.dir>0?v.x+v.w:v.x;
 return v.dir>0?front<=z.x0+4&&front>z.x0-70:front>=z.x1-4&&front<z.x1+70;}
function tickScramble(dt:number){const z=scZone();if(!z)return;const S=TYO2.scramble;scT-=dt;
 if(scT<=0){scPhase=scPhase==='walk'?'traffic':'walk';scT=scPhase==='walk'?S.walk:S.traffic;
  if(scPhase==='walk'){tyo2Stats.walks++;for(let i=0;i<S.crowd&&population.civilians.length<M.civilianMax;i++){population.civilians.push({x:z.x0+10+(i+.5)*(z.x1-z.x0-20)/S.crowd,variant:i%3,escaped:false,squashed:false,panicked:Math.abs(player.x-(z.x0+z.x1)/2)<600});tyo2Stats.crowd++;}
   if(onScreenX((z.x0+z.x1)/2)){action='SCRAMBLE · THE CROWD CROSSES';actionTime=1.2;}}
  else{trafficBudget+=S.cars;trafficTimer=VC.trafficInterval;}}
 const carIn=vehicles.some(v=>v.state==='driving'&&v.x+v.w>z.x0&&v.x<z.x1);
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type)){scLast.delete(u);continue;}
  const inZ=u.x+u.w>z.x0&&u.x<z.x1,prev=scLast.get(u);
  if(inZ&&prev!==undefined&&u.x!==prev&&(scPhase==='walk'||carIn)){u.x=prev+(u.x-prev)*(scPhase==='walk'?S.crowdSlow:S.jamSlow);tyo2Stats.slowed++;}
  scLast.set(u,u.x);}
 for(const v of vehicles)if(scrambleHeld(v))tyo2Stats.held++;}
const onScreenX=(x:number)=>x>camera-40&&x<camera+viewW()+40;
// The crossing: zebra stripes across the street and a signal at each kerb (the walking figure green on the walk phase).
function drawScramble(){const z=scZone();if(!z)return;const gy=groundAt((z.x0+z.x1)/2),x0=z.x0-camera,x1=z.x1-camera;if(x1<-40||x0>viewW()+40)return;
 for(let x=x0+6;x<x1-6;x+=18)rect(x,gy-2,10,4,'#e8e6dc');
 for(const sx of [x0-10,x1+6]){rect(sx,gy-70,4,70,'#4a5056');rect(sx-5,gy-86,14,18,'#1d2024');const walk=scPhase==='walk',blink=walk&&scT<2&&Math.sin(time*16)>0;
  rect(sx-3,gy-84,10,7,walk?'#2a2e30':'#e8401a');if(!blink)rect(sx-3,gy-76,10,7,walk?'#3fdc7a':'#2a2e30');}}
// The giant screens over the crossing show the kaiju live: his silhouette (from his body box) on a blue studio wash, a red LIVE tag.
function drawLiveFeed(b:typeof buildings[number],sx:number,sy:number,sw:number,sh:number){const S=TYO2.scramble;if(!block.scramble||Math.abs(b.x+b.w/2-block.scramble.x)>S.screens)return false;
 rect(sx,sy,sw,sh,'#14324f');rect(sx,sy+sh*.72,sw,sh*.28,'#0e2236');const bw=bodyWidth(),bh=bodyHeight(),k=Math.min(sw*.5/bw,sh*.6/bh),px=sx+sw/2,py=sy+sh*.78;
 ctx.fillStyle='#05080c';ctx.fillRect(px-bw*k/2,py-bh*k,bw*k,bh*k*.8);ctx.beginPath();ctx.arc(px+player.face*bw*k*.25,py-bh*k,bw*k*.32,0,Math.PI*2);ctx.fill();
 ctx.fillRect(px-bw*k*.42,py-bh*k*.2,bw*k*.2,bh*k*.2);ctx.fillRect(px+bw*k*.22,py-bh*k*.2,bw*k*.2,bh*k*.2);
 rect(sx+4,sy+4,22,9,'#d8231f');text('LIVE',sx+15,sy+11,7,'#ffffff','center');if(Math.sin(time*5)>0)rect(sx+sw-10,sy+5,5,5,'#ff3b2b');return true;}
// The Shinkansen line: a bullet train on the viaduct on a schedule, a chime first; on the track it hits like a truck; at Stage 2 he can grab it.
type Bullet={x:number,dir:number,gone?:boolean};let bullets:Bullet[]=[],skT=0,skChime=0,skDir=-1;
function derailBullet(t:Bullet,vx:number,label:string){const K=TYO2.shinkansen,r=railAt(t.x+K.length/2);t.gone=true;tyo2Stats.derailed++;
 const v=makeProp(nextVehicle++,'train',t.x,'#f2f4f2','SHINKANSEN');v.w=K.length;v.y=(r?r.y:C.ground-EL.height)-v.h;launch(v,vx,-120,VC.throwDamage*2);v.thrown=true;v.spin=Math.sign(vx||1)*1.2;
 vehicles.push(v);award(K.points);heatUp(K.heat);banner={label,side:0,life:2.2};action=label;actionTime=1.6;shake=Math.max(shake,10);}
function tickShinkansen(dt:number,w:number,h:number){if(!block.shinkansen||!rails.length||!block.elevated)return;const K=TYO2.shinkansen,[a,z]=block.elevated;
 skT-=dt;if(skChime<=0&&skT<=K.chime){skChime=K.chime;skDir=-skDir;tyo2Stats.chimes++;banner={label:`♪ SHINKANSEN APPROACHING · ${skDir>0?'FROM THE WEST':'FROM THE EAST'}`,side:0,life:K.chime};}
 if(skT<=0){skT=K.every;skChime=0;bullets.push({x:skDir>0?a-K.length:z,dir:skDir});tyo2Stats.runs++;}
 for(const t of bullets){t.x+=t.dir*K.speed*dt;const nose=t.dir>0?t.x+K.length:t.x,r=railAt(nose);
  if(r&&!r.alive){derailBullet(t,t.dir*K.speed*.3,'SHINKANSEN OFF THE BROKEN LINE');continue;}
  if(r&&nose>=player.x&&nose<=player.x+w&&player.y<r.y+EL.thick&&player.y+h>r.y-30){if(receiveHit(combat,K.damage,'environment',K.knock,t.dir)>0){hurtFlash=MF.hurtFlash;hurtRed=true;tyo2Stats.hits++;}
   derailBullet(t,-t.dir*160,'SHINKANSEN SMASHED INTO THE KAIJU');}}
 bullets=bullets.filter(t=>!t.gone&&t.x+K.length>a-400&&t.x<z+400);}
const isBulletTrain=(v:Vehicle|null|undefined)=>!!v&&v.kind==='train'&&v.label==='SHINKANSEN';
// Grab: a train on the viaduct within reach comes off the track whole.
function grabBullet(box:{x:number,y:number,w:number,h:number}){if(!block.shinkansen||combat.stage<TYO2.shinkansen.grab)return null;const K=TYO2.shinkansen;
 // He reaches up to the line: the grab's reach, from the street to half his height again above his head (the deck is about his height up).
 const top=Math.min(box.y,player.y-bodyHeight()*.5),reach={x:box.x,y:top,w:box.w,h:box.y+box.h-top};
 for(const t of bullets){if(t.gone)continue;const r=railAt(t.x+K.length/2),y=(r?r.y:C.ground-EL.height)-32;if(!overlaps(reach,{x:t.x,y,w:K.length,h:32}))continue;
  return {t,take:()=>{t.gone=true;tyo2Stats.grabbed++;const v=makeProp(nextVehicle++,'train',t.x,'#f2f4f2','SHINKANSEN');v.w=K.length;vehicles.push(v);award(K.points);heatUp(K.heat);
   shake=Math.max(shake,10);banner={label:'SHINKANSEN SNATCHED',side:0,life:2.2};return v;}};}
 return null;}
// Held, a blow swings it: a club with the reach of the train.
function swingTrain(){const S=TYO2.shinkansen.club;if(!isBulletTrain(held)||!canAct(combat)||combat.charging||poleCool>0||combat.cooldown>0)return;
 poleCool=S.cooldown;combat.cooldown=Math.max(combat.cooldown,S.cooldown*.6);poleExtra=S.reach;tyo2Stats.swings++;
 performStrike({kind:'light',damage:C.lightDamage*S.damage*damageMultiplier(combat),knockback:S.knock,combo:2,charge:0});poleExtra=0;shake=Math.max(shake,7);action='SHINKANSEN SWING';actionTime=.6;}
function drawBullets(){if(!bullets.length)return;const K=TYO2.shinkansen;
 for(const t of bullets){const x0=t.x-camera;if(x0+K.length<-20||x0>viewW()+20)continue;const r=railAt(t.x+K.length/2),y=(r?r.y:C.ground-EL.height)-28;drawBulletBody(x0,y,K.length,26,t.dir);}}
function drawBulletBody(x0:number,y:number,len:number,h:number,dir:number){const nose=Math.min(70,len*.2);
 rect(x0+nose,y,len-2*nose,h,'#f2f4f2');rect(x0+nose,y+h*.62,len-2*nose,h*.14,'#1f4fa8');rect(x0+nose,y+h*.8,len-2*nose,h*.08,'#1f4fa8');
 for(const e of [0,1]){const L=e?x0+len-nose:x0;poly(e?[[L,y],[L+nose*.55,y+h*.35],[L+nose,y+h],[L,y+h]]:[[L+nose,y],[L+nose*.45,y+h*.35],[L,y+h],[L+nose,y+h]],'#f2f4f2');
  rect(e?L+4:L+nose-16,y+h*.25,12,5,'#2c3a46');}
 for(let wx=x0+nose+8;wx<x0+len-nose-12;wx+=18)rect(wx,y+5,10,7,'#2c3a46');
 const head=dir>0?x0+len-6:x0+2;rect(head,y+h*.55,4,4,'#fff4c0');}
// Shinjuku's command post: the twin-towered Metropolitan Government Building (generic, no emblem): two towers on a wide base, their tops turned
// 45 degrees as a chamfered cap, a grid of windows, the army's radio masts on the roof.
function drawTocho(o:NonNullable<typeof objective>,x:number,gy:number){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,tw=w*.32,stone='#b9b4a8',dark='#8d877a',glass='#4f6170';
 rect(x-w/2,gy-o.h*.42,w,o.h*.42,stone);rect(x-w/2,gy-o.h*.42,w,4,dark);for(let wy=gy-o.h*.36;wy<gy-10;wy+=12)for(let wx=x-w/2+8;wx<x+w/2-10;wx+=10)rect(wx,wy,6,6,glass);
 for(const s of [-1,1]){const tx=x+s*(w/2-tw/2)-tw/2;rect(tx,top+18,tw,o.h-18,stone);poly([[tx,top+18],[tx+tw*.2,top],[tx+tw*.8,top],[tx+tw,top+18]],dark);
  for(let wy=top+26;wy<gy-o.h*.42;wy+=9)for(let wx=tx+5;wx<tx+tw-7;wx+=8)rect(wx,wy,4,5,Math.sin(wx*1.7+wy)>-.7?glass:'#c9d6dc');
  rect(tx+tw*.5-1,top-26,2,26,'#c9c9c0');if(Math.sin(time*4+s)>0)rect(tx+tw*.5-2,top-29,4,4,'#e8401a');}
 rect(x-w*.12,gy-28,w*.24,28,'#2f3a40');rect(x-1,gy-o.h*.42-30,2,30,'#c9c9c0');poly([[x+1,gy-o.h*.42-30],[x+20,gy-o.h*.42-25],[x+1,gy-o.h*.42-19]],'#556b3e');
 if(hp<.66)poly([[x-w*.38,top+30],[x-w*.3,top+o.h*.4],[x-w*.4,top+o.h*.55],[x-w*.26,top+o.h*.7]],'#3a3a36');
 if(hp<.33)for(let n=0;n<3;n++)rect(x+w*.2+n*10+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
 text(o.label,x,top-36,10,'#3b504a','center');}
function tyo2Debug(){return {phase:scPhase,phaseLeft:scT,scramble:block.scramble??null,held:vehicles.filter(scrambleHeld).length,
 bullets:bullets.map(t=>({x:t.x,dir:t.dir})),next:skT,chime:skChime,stats:{...tyo2Stats}};}
// ---- Tokyo card 8: the cannon finale at Tokyo Tower (src/config.ts BEAMLOCK; opt-in: finale.cannon) ----
// MechaKaiban drops in on cables past the wake line. At each break his health holds (hpFloor) until the chest cannon is beaten: the face-off (slowed time,
// the prompt), then for Atomotitan the beam lock (a mash contest), for anyone else a heavy hit on the reactor. At the last break the lattice comes down.
type Cannon={phase:'wait'|'drop'|'fight'|'face'|'lock'|'retry',t:number,i:number,window:number,clash:number,lockT:number,presses:number,taught:boolean,fallen:boolean,
 stats:{faces:number,locks:number,won:number,lost:number,missed:number,reactor:number,presses:number}};
let cn:Cannon|null=null;
const BK=BEAMLOCK,cnPaused=()=>!!cn&&(cn.phase==='face'||cn.phase==='lock'),cnSlow=()=>cn?.phase==='face',cnBusy=()=>!!cn&&cn.phase!=='fight';
function setupCannon(){const r=rival!,fin=block.finale!;r.retreats=false;r.alpha=0;r.dormant=true;if(r.mk)r.mk.held=true;
 r.x=fin.x-r.w/2;r.y=groundAt(fin.x)-r.h-BK.dropHeight;r.face=-1;
 cn={phase:'wait',t:0,i:0,window:0,clash:.5,lockT:0,presses:0,taught:false,fallen:false,stats:{faces:0,locks:0,won:0,lost:0,missed:0,reactor:0,presses:0}};}
function tickCannonFinale(dt:number,w:number){const c=cn!,r=rival!,fin=block.finale!,pcx=player.x+w/2,rc=r.x+r.w/2,gy=groundAt(rc)-r.h;
 if(c.phase==='wait'){if(pcx<fin.wake)return;c.phase='drop';c.t=BK.dropTime;r.alpha=1;banner={label:'MECHAKAIBAN',side:0,life:2.8};action='THE HELICOPTERS BRING HIM IN';actionTime=2.4;return;}
 if(c.phase==='drop'){c.t=Math.max(0,c.t-dt);const q=1-c.t/BK.dropTime;r.y=gy-BK.dropHeight*(1-q*q);r.face=pcx<rc?-1:1;
  if(c.t<=0){r.y=gy;r.dormant=false;c.phase='fight';shake=Math.max(shake,12);burst(rc,groundAt(rc)-4,'#c9c9c0',26);r.cooldown=1.2;}return;}
 const frac=r.maxHP>0?r.hp/r.maxHP:0,last=fin.breaks.length;
 if(c.phase==='fight'){r.hpFloor=c.i<last?fin.breaks[c.i]*r.maxHP:0;if(c.i<last&&frac<=fin.breaks[c.i]+1e-9&&r.stagger<=0&&!r.mk?.fly)cannonFace();return;}
 if(c.phase==='retry'){c.t-=dt;if(r.mk)r.mk.vent=Math.max(r.mk.vent,.1);if(c.t<=0)cannonFace();return;}
 if(c.phase==='face'){c.t-=dt;r.windup=Math.max(.01,c.t);
  if(isAtomo()){if(jet&&(jet.phase==='start'||jet.phase==='on')){beginBeamLock(jet.charge??0,jet.plate??plateCharge);return;}}
  if(c.t<=0){c.stats.missed++;cannonLose('THE CANNON HITS');}return;}
 // The lock: both planted.
 for(const k of ['KeyA','KeyD','Space','KeyJ','KeyK'])keys.delete(k);// A press that reaches the reactor wins before the pull comes off.
 if(c.clash>=1){cannonWin();return;}c.lockT+=dt;c.clash=Math.max(0,c.clash-BK.pull[Math.min(c.i,BK.pull.length-1)]*dt);
 if(c.clash<=0)cannonLose('OVERPOWERED');else if(c.lockT>=BK.maxTime){if(c.clash>=.5)cannonWin();else cannonLose('OVERPOWERED');}}
// He lands, plants and opens the chest; the game takes over.
function cannonFace(){const c=cn!,r=rival!;c.phase='face';c.window=c.t=BK.promptTime[Math.min(c.i,BK.promptTime.length-1)];c.stats.faces++;
 r.attack='beam';r.windup=c.t;r.stagger=0;r.cooldown=0;if(r.mk){r.mk.fly=null;r.mk.punch=null;r.mk.check=null;r.mk.burst=null;r.mk.cannon=null;r.mk.missiles=[];r.mk.tracers=[];r.mk.vent=0;}
 r.y=groundAt(r.x+r.w/2)-r.h;const pcx=player.x+bodyWidth()/2,rc=r.x+r.w/2;r.face=pcx<rc?-1:1;player.face=pcx<rc?1:-1;jet=null;
 if(!c.taught){c.taught=true;banner={label:isAtomo()?'BEAM HIM BACK':'HIT THE REACTOR',side:0,life:2.4};}action='CHEST CANNON';actionTime=1.4;}
function beginBeamLock(charge:number,plates:number){const c=cn!;c.phase='lock';c.lockT=0;c.presses=0;c.stats.locks++;jet=null;
 c.clash=Math.min(.95,.5+BK.plateStart*Math.min(1,plates)+BK.chargeBonus*Math.min(1,charge));shake=Math.max(shake,10);action='BEAM LOCK';actionTime=1.2;}
function cannonPress(){const c=cn;if(!c||c.phase!=='lock')return;c.clash=Math.min(1,c.clash+BK.push);c.presses++;c.stats.presses++;plateCharge=Math.min(1,plateCharge+.02);}
function cannonWin(){const c=cn!,r=rival!,fin=block.finale!;c.stats.won++;if(c.phase==='face')c.stats.reactor++;
 const floor=fin.breaks[c.i]*r.maxHP;r.hpFloor=0;r.hp=Math.max(1,Math.min(r.hp,floor)-BK.winDamage*r.maxHP);c.i++;
 if(r.mk){r.mk.breaks=c.i;r.mk.pay=MKB.payload;}r.windup=0;r.attack='melee';r.stagger=BK.stagger;r.cooldown=BK.stagger+.4;c.phase='fight';
 shake=Math.max(shake,14);burst(r.x+r.w/2,r.y+r.h*.4,'#ffffff',30);banner={label:c.i>=fin.breaks.length?'THE REACTOR CRACKS':'THE CANNON BLOWS BACK',side:0,life:2.2};
 if(c.i>=fin.breaks.length)fellLattice();}
function cannonLose(label:string){const c=cn!,r=rival!,fin=block.finale!;if(c.phase==='lock')c.stats.lost++;
 const dir=Math.sign(player.x+bodyWidth()/2-(r.x+r.w/2))||1;receiveHit(combat,BK.loseDamage*B.maxHP/(B.stageResistance[combat.stage-1]||1),'boss',600,dir);hurtFlash=MF.hurtFlash;hurtRed=true;plateCharge=0;
 r.windup=0;r.attack='melee';if(r.mk)r.mk.vent=BK.retry;c.phase='retry';c.t=BK.retry;shake=Math.max(shake,16);banner={label,side:0,life:2};
 if(c.i>=fin.breaks.length-1)fellLattice();}
// The last break: the cannon cuts the lattice's legs and it comes down across the arena, toward the kaiju.
function fellLattice(){const c=cn!;if(c.fallen)return;const t=buildings.find(b=>b.label==='TOKYO TOWER'&&b.hpNow>0);c.fallen=true;if(!t)return;
 const dir=Math.sign(player.x+bodyWidth()/2-(t.x+t.w/2))||1;hit(t,t.hpNow+1,true,dir,{x:t.x+t.w/2,y:t.base-20});action='THE TOWER COMES DOWN';actionTime=2;}
// The helicopters and their cables over him on the way down.
function drawDropRig(r:Rival){if(cn?.phase!=='drop')return;const cx=r.x+r.w/2-camera;
 for(const s of [-1,1]){const hx=cx+s*r.w*.45,hy=r.y-120+Math.sin(time*3+s)*4;ctx.strokeStyle='#2b2f33';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(hx,hy+10);ctx.lineTo(r.x+r.w/2-camera+s*r.w*.25,r.y+8);ctx.stroke();ctx.lineWidth=1;
  rect(hx-24,hy,48,14,'#3c4a3f');rect(hx+s*20,hy+3,s*22,4,'#3c4a3f');rect(hx-30,hy-4,60,2,Math.sin(time*40)>0?'#9aa39b':'#5d665e');rect(hx-6,hy+14,12,3,'#2b2f33');}}
// The lock: Atomotitan's beam from the jaws and the cannon from the chest, meeting at the clash point.
function drawBeamLock(){const c=cn,r=rival;if(!c||!r||c.phase!=='lock')return;const w=bodyWidth(),h=bodyHeight(),ax=player.x+w/2+player.face*w*.42-camera,ay=player.y+h*.3,
 bx=r.x+r.w/2+r.face*r.w*.3-camera,by=r.y+r.h*.38,px=ax+(bx-ax)*c.clash,py=ay+(by-ay)*c.clash,fl=1+Math.sin(time*40)*.1,beam=(x0:number,y0:number,x1:number,y1:number,cols:string[],wd:number)=>{cols.forEach((col,k)=>{ctx.strokeStyle=col;ctx.lineWidth=wd*(1-k*.3)*fl;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();});};
 beam(ax,ay,px,py,['#d46fae','#f291ca','#ffbedf'],16);beam(bx,by,px,py,['#5f7f9c','#c9dff0','#ffffff'],18);ctx.lineWidth=1;
 const fr=20+10*Math.sin(time*30)+c.presses%3*2;ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.arc(px,py,fr,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f291ca88';ctx.beginPath();ctx.arc(px-4,py,fr*.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c9dff088';ctx.beginPath();ctx.arc(px+4,py,fr*.7,0,Math.PI*2);ctx.fill();
 shake=Math.max(shake,2);}
// The prompt, in screen space over the HUD: the letterbox on the first break, HOLD/RELEASE with the charge ring, MASH with the clash bar.
function drawCannonPrompt(){const c=cn;if(!c||(c.phase!=='face'&&c.phase!=='lock'))return;const atom=isAtomo(),x=screenX(player.x+bodyWidth()/2),y=Math.max(130,screenY(player.y)-50);
 if(c.i===0&&c.phase==='face'){const lb=540*BK.letterbox;rect(0,0,960,lb,'#000000cc');rect(0,540-lb,960,lb,'#000000cc');}
 if(c.phase==='face'){const blink=Math.sin(time*14)>0;
  if(atom){const ch=jet?.phase==='charge'?jet.charge??0:0,ready=ch>=1||c.t<c.window*.25;
   ctx.strokeStyle='#33464c';ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,y,26,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#f291ca';ctx.beginPath();ctx.arc(x,y,26,-Math.PI/2,-Math.PI/2+Math.PI*2*ch);ctx.stroke();ctx.lineWidth=1;
   text(ready&&jet?.phase==='charge'?'RELEASE!':'HOLD [L]',x,y-38,ready?18:16,ready&&blink?'#ffffff':'#f291ca','center');}
  else text('HEAVY [K] THE REACTOR',x,y-30,16,blink?'#ffffff':'#f291ca','center');
  rect(380,236,200,6,'#33464c');rect(380,236,200*Math.max(0,c.t/c.window),6,'#f291ca');return;}
 const bx=330,bw=300,mk=bx+bw*c.clash;rect(bx,250,bw,12,'#33464c');rect(bx,250,bw*c.clash,12,'#f291ca');rect(bx+bw*c.clash,250,bw*(1-c.clash),12,'#7d9bb5');rect(mk-2,244,4,24,'#ffffff');
 text('MASH [L]',480,236,20,Math.sin(time*20)>0?'#ffffff':'#f291ca','center');text(`${Math.max(0,BK.maxTime-c.lockT).toFixed(1)}`,480,286,10,'#c5cabb','center');}
function cannonDebug(){const c=cn;return c?{phase:c.phase,i:c.i,t:c.t,window:c.window,clash:c.clash,lockT:c.lockT,presses:c.presses,fallen:c.fallen,stats:{...c.stats}}:null;}
// ---- Tokyo card 9, the secret: the Sumida River Fireworks (src/config.ts FIREWORKS; opt-in: BlockDef `fireworks`, the barges' x) ----
// Barges moored in the river launch shells on a schedule; a shell climbs and bursts, and a burst hits every aircraft in its ring. A barge's launcher
// rack can be grabbed: held, it fires where he's facing (W lifts the aim) and its shells burst on the first thing they reach, hitting every unit in
// the ring. A broken barge sends its whole load up at once. Bursts never hurt the kaiju or the crowd.
type Barge={x:number,hp:number,t:number,broken:boolean,sink:number,rack:boolean,load:number,loadT:number};
type HbShell={x:number,y:number,vx:number,vy:number,fuse:number,color:string,rack:boolean,low:boolean};
let hbBarges:Barge[]=[],hbShells:HbShell[]=[],hbSparks:{x:number,y:number,r:number,life:number,color:string}[]=[],hbRackT=0;const hbAmmo=new WeakMap<object,number>();
const HB=FIREWORKS,hbStats={launched:0,bursts:0,aircraftHits:0,downed:0,unitHits:0,rackShots:0,grabs:0,broken:0,breakShells:0,buildingHits:0};
function hbReset(){hbShells=[];hbSparks=[];hbRackT=0;for(const k of Object.keys(hbStats))(hbStats as Record<string,number>)[k]=0;
 hbBarges=(block.fireworks??[]).map((x,i)=>({x,hp:HB.bargeHP,t:HB.first+i*HB.stagger,broken:false,sink:0,rack:true,load:0,loadT:0}));}
const hbSurface=(b:Barge)=>waterAt(b.x)??groundAt(b.x);
function bargeBox(b:Barge){const s=hbSurface(b);return {x:b.x-HB.bargeW/2,y:s-HB.bargeH+8+b.sink,w:HB.bargeW,h:HB.bargeH};}
function rackBox(b:Barge){const s=bargeBox(b);return {x:b.x-HB.rackW/2,y:s.y-HB.rackH,w:HB.rackW,h:HB.rackH};}
const hbColor=()=>HB.colors[Math.floor(Math.random()*HB.colors.length)];
function hbLaunch(b:Barge,angle=90,low=false){const s=bargeBox(b),a=angle*Math.PI/180,sp=low?HB.rise*.8:HB.rise;
 hbShells.push({x:b.x+(Math.random()-.5)*HB.bargeW*.6,y:s.y,vx:Math.cos(a)*sp+(Math.random()-.5)*30,vy:-Math.sin(a)*sp,fuse:(low?.55:HB.fuse)*(.9+Math.random()*.2),color:hbColor(),rack:low,low});hbStats.launched++;}
// A burst: the ring hits aircraft (a festival shell) or every unit (a rack's or a broken barge's), always as his.
function hbBurst(s:HbShell){hbStats.bursts++;const r=s.rack?HB.rackRadius:HB.radius,dmg=s.rack?HB.rackDamage:HB.damage;
 hbSparks.push({x:s.x,y:s.y,r,life:.9,color:s.color});burst(s.x,s.y,s.color,8);
 for(const u of military.units){if(u.hp<=0)continue;const air=!!UNITS[u.type].air;if(!air&&!s.rack)continue;if(!circleRect(s.x,s.y,r,u))continue;
  const got=hitUnit(military,u,dmg,'player',0,u.x+u.w/2>=s.x?1:-1,false,'blast');if(got>0){if(air)hbStats.aircraftHits++;else hbStats.unitHits++;if(u.hp<=0&&air)hbStats.downed++;}}}
function tickFireworks(dt:number){if(!hbBarges.length&&!hbShells.length&&!hbSparks.length)return;
 for(const b of hbBarges){if(b.broken){b.sink=Math.min(HB.bargeH+30,b.sink+dt*14);if(b.load>0){b.loadT-=dt;while(b.load>0&&b.loadT<=0){hbLaunch(b,90+(Math.random()-.5)*110,true);b.load--;hbStats.breakShells++;b.loadT+=HB.loadSpread;}}continue;}
  b.t-=dt;if(b.t<=0){hbLaunch(b);b.t+=HB.every;}}
 // The held rack fires on its own while it has shells.
 if(held?.kind==='rack'){const n=hbAmmo.get(held)??0;hbRackT-=dt;if(n>0&&hbRackT<=0){hbRackT=HB.rackEvery;hbAmmo.set(held,n-1);const w=bodyWidth(),a=(keys.has('KeyW')?HB.rackHigh:HB.rackAngle)*Math.PI/180;
  hbShells.push({x:player.face>0?player.x+w:player.x,y:player.y+bodyHeight()*.3,vx:player.face*Math.cos(a)*HB.rackSpeed,vy:-Math.sin(a)*HB.rackSpeed,fuse:HB.rackFuse,color:hbColor(),rack:true,low:false});hbStats.rackShots++;
  if(n-1===0){action='RACK EMPTY';actionTime=.9;}}}
 for(const s of hbShells){s.vy+=260*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.fuse-=dt;if(particles.length<C.particleCap&&Math.random()<.5)particles.push({x:s.x,y:s.y,vx:0,vy:20,life:.25,color:'#ffe2a8',size:2});
  let pop=s.fuse<=0;
  if(!pop&&s.rack&&!s.low){const box={x:s.x-4,y:s.y-4,w:8,h:8};
   if(military.units.some(u=>u.hp>0&&overlaps(box,u)))pop=true;
   else if(rival&&overlaps(box,rival)){strikeRival(HB.rackDamage,0,s.vx>=0?1:-1);pop=true;}
   else{const b=buildings.find(o=>o.hpNow>0&&hitsBox(o,box));if(b){hit(b,HB.rackBuilding,false,s.vx>=0?1:-1,{x:s.x,y:s.y});hbStats.buildingHits++;pop=true;}}}
  if(!pop&&s.y>=groundAt(s.x))pop=true;
  if(pop){(s as {fuse:number}).fuse=-99;hbBurst(s);}}
 hbShells=hbShells.filter(s=>s.fuse>-99&&s.x>-200&&s.x<worldWidth+200);
 for(const p of hbSparks)p.life-=dt;hbSparks=hbSparks.filter(p=>p.life>0);}
// Punches, heavies, slams and pounds on a barge.
function strikeFireworks(zone:{x:number,y:number,w:number,h:number},damage:number){for(const b of hbBarges)if(!b.broken&&overlaps(zone,bargeBox(b))){b.hp-=damage;burst(b.x,bargeBox(b).y,'#c9a46a',6);if(b.hp<=0)breakBarge(b);}}
function breakBarge(b:Barge){if(b.broken)return;b.broken=true;b.hp=0;b.load=HB.load;b.loadT=0;hbStats.broken++;award(HB.breakPoints);heatUp(HB.breakHeat);shake=Math.max(shake,8);
 banner={label:'THE WHOLE LOAD GOES UP',side:0,life:2};if(b.rack){b.rack=false;}}
function grabRack(box:{x:number,y:number,w:number,h:number}){const b=hbBarges.find(o=>o.rack&&!o.broken&&overlaps(box,rackBox(o)));if(!b)return null;
 return {d:Math.abs(b.x-(box.x+box.w/2)),take:()=>{b.rack=false;const p=makeProp(nextVehicle++,'rack',b.x-HB.rackW/2,'#7a5a3a','LAUNCHER RACK');hbAmmo.set(p,HB.rackShells);hbRackT=0;hbStats.grabs++;vehicles.push(p);return p;}};}
function drawFireworks(){if(!hbBarges.length&&!hbShells.length&&!hbSparks.length)return;const cx=camera;
 for(const b of hbBarges){const s=bargeBox(b),x=s.x-cx;if(x+s.w<-40||x>viewW()+40)continue;ctx.globalAlpha=b.broken?Math.max(.25,1-b.sink/(HB.bargeH+30)):1;
  rect(x,s.y,s.w,s.h,'#4a3a2c');rect(x,s.y,s.w,4,'#6e5a44');rect(x+6,s.y+s.h-6,s.w-12,3,'#2c241c');
  for(let k=0;k<7;k++)rect(x+16+k*(s.w-32)/6-3,s.y-14,6,14,b.broken?'#3a3430':'#6b6f72');
  if(!b.broken)for(let k=0;k<9;k++)rect(x+8+k*(s.w-16)/8-2,s.y+8,4,4,k%2?'#ff7a5c':'#ffd27a');
  if(b.rack){const r=rackBox(b);rect(r.x-cx,r.y,r.w,r.h,'#7a5a3a');for(let k=0;k<4;k++)rect(r.x-cx+4+k*(r.w-8)/4,r.y-6,6,r.h,'#9aa0a4');}
  ctx.globalAlpha=1;}
 for(const s of hbShells){rect(s.x-cx-2,s.y-2,4,4,'#fff4d6');}
 // A burst: a soft glow over the ring, then 24 streaks flying out to it and drooping as they fade.
 for(const p of hbSparks){const k=1-p.life/.9,r=p.r*Math.min(1,.3+k*1.6),fade=Math.max(0,p.life/.9),x=p.x-cx,y=p.y;
  ctx.globalAlpha=fade*.18;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=fade;ctx.strokeStyle=p.color;ctx.lineWidth=3;ctx.beginPath();
  for(let a=0;a<24;a++){const t=a/24*Math.PI*2,c=Math.cos(t),sn=Math.sin(t),droop=k*k*26;ctx.moveTo(x+c*r*.55,y+sn*r*.55+droop*.5);ctx.lineTo(x+c*r,y+sn*r+droop);}ctx.stroke();
  for(let a=0;a<24;a+=2){const t=a/24*Math.PI*2;rect(x+Math.cos(t)*r-2,y+Math.sin(t)*r+k*k*26-2,4,4,'#ffffff');}
  ctx.lineWidth=1;ctx.globalAlpha=1;}}
function hbDebug(){return {barges:hbBarges.map(b=>({x:b.x,hp:b.hp,broken:b.broken,rack:b.rack,load:b.load,box:bargeBox(b),rackBox:rackBox(b)})),shells:hbShells.map(s=>({x:s.x,y:s.y,rack:s.rack})),sparks:hbSparks.length,
 ammo:held?.kind==='rack'?hbAmmo.get(held)??0:null,stats:{...hbStats}};}
// ---- Tokyo card 7, Act 3 (src/config.ts TYO3; opt-in: BlockDef `mast`, `floodway`) ----
// Asakusa's Skytree: stood on its Tembo deck (or higher) the kaiju is ON THE SKYTREE. The Fission Beam passes through buildings, swings further down and
// reaches further (fireBeam), the targeting laser has nothing to break it (lockBlocked), and the helicopters come for him from the edge of the view.
let mastUp=false,mastHeli=0;const mastHelis=new Set<Unit>(),tyo3Stats={mastClimbs:0,mastHelis:0,beamThrough:0,floodBreaks:0,washed:0,ramps:0};
// Ichigaya's floodway: armour comes up its service ramps until a slam or a third pound on the street over it breaks in; then the water comes through.
let fwBroken=false,fwT=0,fwWash=0,fwTick=0,fwTrench:[number,number]|null=null;const fwUnits=new Set<Unit>();
function tyo3Reset(){mastUp=false;mastHeli=0;mastHelis.clear();fwBroken=false;fwT=TYO3.floodway.first;fwWash=0;fwTick=0;fwTrench=null;fwUnits.clear();
 for(const k of Object.keys(tyo3Stats) as (keyof typeof tyo3Stats)[])tyo3Stats[k]=0;}
function mastTower(){return block.mast?buildings.find(b=>b.label==='SKYTREE'&&b.hpNow>0)??null:null;}
function onMast(){const m=mastTower();if(!m||!player.grounded)return false;const w=bodyWidth(),feet=player.y+bodyHeight(),cx=player.x+w/2;
 return feet<=m.base-m.h*TYO3.mast.deck+6&&cx>m.x-w*.5&&cx<m.x+m.w+w*.5;}
function tickMast(dt:number){if(!block.mast)return;const up=onMast();
 if(up&&!mastUp){tyo3Stats.mastClimbs++;if(tyo3Stats.mastClimbs===1){award(TYO3.mast.points);banner={label:'ON THE SKYTREE',side:0,life:2.2};}action='THE BEAM HAS THE WHOLE DISTRICT';actionTime=1.6;mastHeli=Math.min(mastHeli,2);}
 mastUp=up;for(const u of [...mastHelis])if(u.hp<=0||!military.units.includes(u))mastHelis.delete(u);
 if(!up)return;mastHeli-=dt;if(mastHeli>0)return;mastHeli=TYO3.mast.heliEvery;if(mastHelis.size>=TYO3.mast.helis)return;
 const d=UNITS.helicopter,east=camera+viewW()+M.spawnMargin,side=player.face>0&&east+d.w<worldWidth-20?-1:camera-M.spawnMargin-d.w>20?1:-1;
 const u=spawnUnit(military,'helicopter',side<0?east:camera-M.spawnMargin-d.w,side);u.face=side;mastHelis.add(u);tyo3Stats.mastHelis++;}
// The ramp the armour comes up: the end of the channel farther from the kaiju.
function fwRamp(){const [a,z]=block.floodway!,cx=player.x+bodyWidth()/2;return Math.abs(cx-a)>Math.abs(cx-z)?a+20:z-80;}
function tickFloodway(dt:number){const f=block.floodway;if(!f)return;const F=TYO3.floodway;
 for(const u of [...fwUnits])if(u.hp<=0||!military.units.includes(u))fwUnits.delete(u);
 if(!fwBroken){fwT-=dt;if(fwT>0)return;fwT=F.every;const fielded=military.units.filter(u=>u.hp>0&&!NAVAL_UNITS.has(u.type)).length;
  if(fwUnits.size>=F.max||fielded>=M.caps[military.tier-1])return;
  const x=fwRamp(),side=x<player.x?1:-1,u=spawnUnit(military,pjState>=2?'walker':'tank',x,side);u.face=side;fwUnits.add(u);tyo3Stats.ramps++;burst(x+u.w/2,groundAt(x)-4,'#8a8f86',10);return;}
 if(fwWash<=0||!fwTrench)return;fwWash-=dt;fwTick-=dt;const [a,z]=fwTrench;
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type))continue;const c=u.x+u.w/2;if(c<a||c>z)continue;
  u.x=Math.min(z-u.w,u.x+F.flow*dt);if(fwTick<=0){hitUnit(military,u,F.damage*(u.type==='tank'||u.type==='walker'?2:1),'player',F.flow,1,false,'ranged');tyo3Stats.washed++;}}
 if(fwTick<=0)fwTick=.5;}
// Break in at cx: the street caves in `trench` px either side (to standing buildings and the channel's ends), and the water comes through.
function breakFloodway(cx:number){const f=block.floodway;if(!f||fwBroken||cx<f[0]||cx>f[1]||deckAt(cx))return false;const F=TYO3.floodway;
 let a=Math.max(f[0],cx-F.trench),z=Math.min(f[1],cx+F.trench);
 for(const b of buildings)if(b.kind!=='tiny'&&b.hpNow>0){if(b.x+b.w<=cx&&b.x+b.w>a)a=b.x+b.w;if(b.x>=cx&&b.x<z)z=b.x;}
 if(z-a<60)return false;const floor=groundAt(cx)+F.depth;fwBroken=true;fwTrench=[a,z];fwWash=F.wash;fwTick=0;addPit(a,z,floor);tyo3Stats.floodBreaks++;
 for(const v of vehicles)if((v.state==='parked'||v.state==='driving'||v.state==='wreck')&&v.x+v.w/2>=a&&v.x+v.w/2<z)launch(v,0,-40,0);
 for(let x=a;x<z;x+=16)spawnChunks(x,floor-F.depth,x<cx?-1:1,'#4c5755',2,1.2);burst(cx,C.ground-6,'#9fc3d6',30);
 award(F.points);heatUp(F.heat);shake=Math.max(shake,12);banner={label:'THE FLOODWAY BREAKS',side:0,life:2.4};action='THE STORM WATER COMES THROUGH';actionTime=2;return true;}
function drawFloodway(){const f=block.floodway;if(!f)return;const cx=camera;
 // The service ramps: a slot in the street with hazard paint (flooded once it's broken). Drawn after the pits, in screen space.
 for(const wx of [f[0]+20,f[1]-80]){const x=wx-cx;if(x<-80||x>viewW()+20)continue;rect(x,C.ground-2,60,6,fwBroken?'#4d7fa0':'#2a2f2e');if(!fwBroken)for(let k=0;k<4;k++)rect(x+6+k*14,C.ground-4,8,2,'#d4b23c');}
 if(!fwTrench)return;const a=fwTrench[0]-cx,z=fwTrench[1]-cx;if(z<-20||a>viewW()+20)return;const floor=groundAt((fwTrench[0]+fwTrench[1])/2),top=floor-TYO3.floodway.depth*(fwWash>0?.7:.35);
 ctx.globalAlpha=.75;rect(a,top,z-a,floor-top,'#3f7fa6');ctx.globalAlpha=1;
 if(fwWash>0)for(let k=0;k<(z-a)/30;k++){const sx=a+((k*53+time*TYO3.floodway.flow)%(z-a));rect(sx,top+4+(k%3)*8,18,2,'#cfe8f5');}}
// Ichigaya's target: the Defense Ministry, a long block with the helipad on its roof and the radio mast.
function drawIchigaya(o:NonNullable<typeof objective>,x:number,gy:number){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,roof=gy-o.h*.6,stone='#c8c2b2',dark='#958f80',glass='#4f6170';
 rect(x-w/2,roof,w,gy-roof,stone);rect(x-w/2,roof,w,4,dark);for(let wy=roof+8;wy<gy-14;wy+=11)for(let wx=x-w/2+8;wx<x+w/2-10;wx+=9)rect(wx,wy,5,6,Math.sin(wx*1.3+wy)>-.8?glass:'#c9d6dc');
 const hx=x-w*.25;rect(hx-34,roof-6,68,6,'#5d6168');rect(hx-8,roof-5,3,4,'#e9e3c8');rect(hx+5,roof-5,3,4,'#e9e3c8');rect(hx-5,roof-4,10,2,'#e9e3c8');
 const mx=x+w*.28;ctx.strokeStyle='#d3d3cb';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(mx-12,roof);ctx.lineTo(mx-2,top);ctx.moveTo(mx+12,roof);ctx.lineTo(mx+2,top);
 for(let yy=roof,k=0;yy>top+10;yy-=14,k++){const q=(roof-yy)/(roof-top),hw=12-10*q;ctx.moveTo(mx+(k%2?hw:-hw),yy);ctx.lineTo(mx+(k%2?-hw:hw)*.9,yy-14);}ctx.stroke();
 if(Math.sin(time*4)>0)rect(mx-2,top-4,4,4,'#e8401a');
 rect(x-w*.08,gy-30,w*.16,30,'#2f3a40');rect(x-1,roof-26,2,26,'#c9c9c0');poly([[x+1,roof-26],[x+18,roof-22],[x+1,roof-17]],'#f0f0f0');
 if(hp<.66)poly([[x-w*.4,roof+6],[x-w*.32,roof+o.h*.2],[x-w*.42,roof+o.h*.3],[x-w*.28,roof+o.h*.45]],'#3a3a36');
 if(hp<.33)for(let n=0;n<3;n++)rect(x+n*12+Math.sin(time*2+n)*4,roof-12-n*10-(time*9%10),12,10,'#69736c');
 text(o.label,x,top-12,10,'#3b504a','center');}
function tyo3Debug(){const m=mastTower();return {mast:m?{x:m.x,w:m.w,deckY:m.base-m.h*TYO3.mast.deck,up:mastUp,on:onMast(),helis:mastHelis.size}:null,
 floodway:block.floodway?{broken:fwBroken,trench:fwTrench,wash:fwWash,next:fwT,units:fwUnits.size}:null,stats:{...tyo3Stats}};}
// ---- Tokyo card 4, Act 1 (src/config.ts TYO1; opt-in: BlockDef `floodgates`, `arches`, buildings with `electric`) ----
// Odaiba: a broken flood gate lets the bay in. A flood spreads both ways from the gate along the street and drains away; every tick it washes
// ground troops and vehicles away from the gate (hurt, shoved, stunned), floats loose cars off, and puts out fires. It never hurts the kaiju.
type BayFlood={x:number,r:number,t:number,tick:number};
let floods:BayFlood[]=[];const tyo1Stats={gates:0,washed:0,floated:0,arches:0,sagged:0,dropped:0,derailed:0,shorts:0,zapped:0,stunned:0};
function tyo1Reset(){floods=[];for(const k of Object.keys(tyo1Stats) as (keyof typeof tyo1Stats)[])tyo1Stats[k]=0;}
function floodDepth(f:BayFlood){const F=TYO1.flood,left=F.life-f.t;return F.depth*Math.min(1,left/F.drain,f.t/.4+.2);}
function openGate(b:typeof buildings[number],ult:boolean){const x=b.x+b.w/2,G=TYO1.gate;floods.push({x,r:0,t:0,tick:0});tyo1Stats.gates++;
 if(!ult)award(G.points);heatUp(G.heat);shake=Math.max(shake,8);for(let k=0;k<20;k++)splash(x+(Math.random()-.5)*b.w,groundAt(x)-10,4);
 banner={label:'FLOOD GATE BREACHED',side:0,life:2.4};action='THE BAY POURS IN';actionTime=1.8;}
function tickFloods(dt:number){if(!floods.length)return;const F=TYO1.flood;
 for(const f of floods){f.t+=dt;f.r=Math.min(F.reach,f.r+F.spread*dt);f.tick-=dt;if(f.tick>0)continue;f.tick=F.tick;
  const inF=(x0:number,x1:number)=>x1>f.x-f.r&&x0<f.x+f.r;
  for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type)||!inF(u.x,u.x+u.w))continue;const dir=Math.sign(u.x+u.w/2-f.x)||1;
   hitUnit(military,u,F.damage*(UNITS[u.type].mass>=3?F.heavy:1),'player',F.push,dir,false,'blast');u.stun=Math.max(u.stun,F.stun);tyo1Stats.washed++;}
  for(const v of vehicles)if(loose(v)&&grounded(v)&&v.state!=='flat'&&inF(v.x,v.x+v.w)&&!((v.calm??0)>0)){puntVehicle(v,F.carPush,Math.sign(v.x+v.w/2-f.x)||1,false,.35);tyo1Stats.floated++;}
  douse(f.x,f.r);
  for(const p of pools)if(p.fire&&inF(p.x,p.x+p.w))p.life=0;}
 floods=floods.filter(f=>f.t<F.life);}
// Shimbashi: a broken arch lets the span over it sag; two broken side by side and both spans come down on whatever sheltered under them.
const archSpan=(b:typeof buildings[number])=>rails.find(r=>r.alive&&b.x+b.w/2>=r.x0&&b.x+b.w/2<r.x1);
function archDown(b:typeof buildings[number],ult:boolean){const A=TYO1.arch,i=rails.findIndex(r=>b.x+b.w/2>=r.x0&&b.x+b.w/2<r.x1);tyo1Stats.arches++;if(!ult)award(A.points);heatUp(A.heat);
 const r=rails[i];if(r&&r.alive){r.hp=Math.min(r.hp,r.max*A.sag);tyo1Stats.sagged++;action='THE SPAN SAGS';actionTime=1.2;}
 // A broken neighbour (the arch under the next span either way): the line comes down over both.
 const broken=(k:number)=>buildings.some(o=>o.deco==='arch'&&o.hpNow<=0&&o!==b&&rails[k]&&o.x+o.w/2>=rails[k].x0&&o.x+o.w/2<rails[k].x1);
 for(const k of [i-1,i+1]){if(i<0||!broken(k))continue;for(const q of [rails[i],rails[k]])if(q&&q.alive){
   for(const t of railTrains)if(t.x<q.x1&&t.x+EL.trainLength>q.x0&&!(t as any).gone){derailRail(t,t.dir*EL.trainSpeed*.3,'TRAIN DOWN WITH THE LINE');(t as any).gone=true;tyo1Stats.derailed++;}
   hitRail(q,q.hp+1,ult);crushUnder(q);tyo1Stats.dropped++;}
  if(!ult)award(A.dropPoints);banner={label:'THE LINE COMES DOWN',side:0,life:2.4};shake=Math.max(shake,10);}}
// Akihabara: an electronics store shorts out when it's hit.
const zapState=new Map<object,{left:number,t:number}>();
function shortOut(b:typeof buildings[number],at?:{x:number,y:number}){const E=TYO1.electric;let z=zapState.get(b);if(!z){z={left:E.charges,t:-9};zapState.set(b,z);}
 if(z.left<=0||time-z.t<E.cool)return;z.left--;z.t=time;tyo1Stats.shorts++;const x=at?.x??b.x+b.w/2,y=at?.y??b.base-b.h*.5;
 award(E.points);gainPlate(E.plate);for(let k=0;k<4;k++)sparks(x+(Math.random()-.5)*40,y+(Math.random()-.5)*60,k%2?1:-1,6,k%2?'#9fe8ff':'#fff6a8');shake=Math.max(shake,4);
 for(const u of military.units){if(u.hp<=0)continue;const ux=u.x+u.w/2,uy=u.y+u.h/2;if(Math.hypot(ux-x,(uy-y)*.6)>E.reach)continue;
  const mech=u.type!=='police'&&u.type!=='soldier';if(!mech){hitUnit(military,u,E.damage,'player',60,Math.sign(ux-x)||1,false,'blast');tyo1Stats.zapped++;}
  else{u.stun=Math.max(u.stun,u.type==='walker'?E.walkerStun:E.stun);u.windup=0;u.pending=null;u.burst=0;tyo1Stats.stunned++;}
  boArcs.push({x0:x,y0:y,x1:ux,y1:uy,t:.2});}
 action=z.left?'SHORT CIRCUIT':'SHORT CIRCUIT · THE STORE GOES DARK';actionTime=1;}
function tyo1Debug(){return {floods:floods.map(f=>({x:f.x,r:f.r,t:f.t})),gates:buildings.filter(b=>b.deco==='floodgate').map(b=>({x:b.x+b.w/2,hp:b.hpNow})),
 arches:buildings.filter(b=>b.deco==='arch').map(b=>({x:b.x+b.w/2,hp:b.hpNow,span:archSpan(b)?rails.indexOf(archSpan(b)!):-1})),
 stores:buildings.filter(b=>b.electric).map(b=>({x:b.x+b.w/2,hp:b.hpNow,left:zapState.get(b)?.left??TYO1.electric.charges})),stats:{...tyo1Stats}};}
// The flood: a sheet of grey-green bay water over the street, a foamy front at each edge, drawn under the kaiju.
function drawFloods(){for(const f of floods){const d=floodDepth(f);if(d<=.5)continue;const x0=f.x-f.r-camera,x1=f.x+f.r-camera;if(x1<-20||x0>viewW()+20)continue;
 ctx.globalAlpha=.62;for(let x=Math.max(-20,x0);x<Math.min(viewW()+20,x1);x+=8){const g=groundAt(x+camera),w=Math.sin(time*5+x*.07)*2;rect(x,g-d+w,8,d-w+2,'#4f7f86');}
 ctx.globalAlpha=.9;for(const e of [x0,x1]){const g=groundAt(e+camera);rect(e-6,g-d-4+Math.sin(time*9+e)*2,12,5,'#d9ecef');}
 for(let x=Math.max(0,x0)+((time*60)%30);x<Math.min(viewW(),x1);x+=30)rect(x,groundAt(x+camera)-d+2,12,2,'#bcd9dc');ctx.globalAlpha=1;}}
// Electric Town's signs, stacked up the facade: bright vertical boards and blocks of light; flickering after a short, dark when spent.
function drawElectric(b:typeof buildings[number],x:number,y:number,h:number){const z=zapState.get(b),left=z?.left??TYO1.electric.charges,dead=left<=0||b.hpNow<=0,fl=z&&time-z.t<.6;
 const cols=['#ff4a8a','#3ad2ff','#ffe14a','#7cff6a','#ff8a2a','#b86aff'],bw=b.w-7,n=Math.max(2,Math.floor(h/60));
 for(let k=0;k<n;k++){const sy=y+10+k*(h-20)/n,c=cols[(k+Math.round(b.x/9))%cols.length],on=!dead&&!(fl&&Math.sin(time*40+k)>0);
  rect(x+bw*.08,sy,bw*.22,(h-20)/n-6,on?c:'#22262c');if(on){ctx.globalAlpha=.25;rect(x+bw*.04,sy-3,bw*.3,(h-20)/n,c);ctx.globalAlpha=1;}
  for(let j=0;j<3;j++)rect(x+bw*.12,sy+4+j*((h-20)/n-10)/3,bw*.14,3,on?'#ffffff':'#3a3f46');
  rect(x+bw*.42,sy+4,bw*.5,10,on?cols[(k+3)%cols.length]:'#2a2e34');}
 if(fl&&particles.length<C.particleCap)sparks(x+camera+Math.random()*bw,y+Math.random()*h,Math.random()<.5?1:-1,1,'#9fe8ff');}
// ---- Tokyo card 3: resonance (src/config.ts RESONANCE; opt-in, BlockDef `resonance`) ----
// A blow on a quake-proof tower fills its meter (more while it's still swaying: in rhythm), a beam or flame tick a little; full, the dampers fail and
// the next blow brings it down. Returns the damage the blow deals.
const resStats={fills:0,failed:0,felled:0};
function resonate(b:typeof buildings[number],damage:number,quiet:boolean){
 if(b.damped){resStats.felled++;return Math.max(damage,b.hpNow*4);}
 const add=quiet?RESONANCE.tick:b.sway>0?RESONANCE.rhythm:RESONANCE.hit;b.res=Math.min(1,(b.res??0)+add);resStats.fills++;
 if(b.res>=1){b.damped=true;resStats.failed++;action='DAMPERS FAILED';actionTime=1.4;shake=Math.max(shake,6);for(let k=0;k<3;k++)sparks(b.x+b.w*(.2+.3*k),b.base-b.h*(.3+.2*k),k%2?1:-1,6,'#ffe08a');}
 return damage;}
// The meter over each tower that has some: a bar above its roof, filling amber to red; failed, it flashes and the tower shudders with sparks.
function drawResonance(){if(!block.resonance)return;for(const b of buildings){if(b.hpNow<=0||!(b.res||b.damped))continue;const x=b.x-camera;if(x>viewW()+40||x+b.w<-40)continue;
 const w=Math.min(90,b.w*.7),bx=x+b.w/2-w/2,by=b.base-b.h-18,f=b.res??0;rect(bx-1,by-1,w+2,7,'#11161d');
 rect(bx,by,w*f,5,b.damped?(Math.sin(time*20)>0?'#ff3a2a':'#ffe08a'):f>.66?'#ff6a3a':f>.33?'#ffb13b':'#ffe08a');
 if(b.damped&&particles.length<C.particleCap&&Math.random()<.3)sparks(b.x+Math.random()*b.w,b.base-b.h*Math.random(),Math.random()<.5?1:-1,1,'#ffe08a');}}
// ---- Tokyo card 2: the project (src/config.ts PROJECT, WALKER, LOCK; opt-in, BlockDef `mecha`) ----
// pjState: 1 rollout (the transporter on the skyline, the broadcast), 2 walkers, 3 the lock on top, 4 launch (helicopters, no lock).
let pjState=0,pjRoll=0,pjWalk=0,pjLaunch=0,pjFlights:{t:number,dir:number}[]=[];
type Lock={phase:'paint'|'locked'|'salvo',t:number,blocked:number,x:number,y:number,fired:number,next:number};
let lock:Lock|null=null,lockT=0,salvos=new Set<Projectile>();
const pjStats={walkers:0,paints:0,broken:0,locks:0,missiles:0,downed:0,landed:0,launched:0,rollouts:0};
function pjReset(){tyo1Reset();tyo2Reset();tyo3Reset();hbReset();resStats.fills=resStats.failed=resStats.felled=0;pjState=block.mecha??0;pjRoll=PROJECT.rollout.first;pjWalk=WALKER.first;pjLaunch=PROJECT.launch.first;pjFlights=[];lock=null;lockT=LOCK.first;salvos=new Set();
 for(const k of Object.keys(pjStats) as (keyof typeof pjStats)[])pjStats[k]=0;}
function mechaLaunch(){pjState=4;lock=null;pjLaunch=PROJECT.launch.first;pjStats.launched++;banner={label:'MECHAKAIBAN LAUNCH',side:0,life:3.2};action='SIRENS ACROSS THE CITY · THE MACHINE IS AIRBORNE';actionTime=2.6;}
// Where the laser comes from: off the bay edge of the view, high up.
function lockOrigin(){return {x:LOCK.side>0?camera+viewW()+60:camera-60,y:C.ground-LOCK.originUp};}
function kaijuMid(){return {x:player.x+bodyWidth()/2,y:player.y+bodyHeight()*.45};}
// A building between the bay and him blocks the line.
function lockBlocked(){if(onMast())return false;const o=lockOrigin(),k=kaijuMid(),d=Math.hypot(k.x-o.x,k.y-o.y);
 for(let s=16;s<d-bodyWidth()*.5;s+=12){const x=o.x+(k.x-o.x)*s/d,y=o.y+(k.y-o.y)*s/d;for(const b of buildings)if(solid(b)&&b.hpNow>0&&b.x<=x&&b.x+b.w>=x&&partAt(b,x,y))return true;}return false;}
function tickProject(dt:number){if(pjState<1)return;
 if(pjState===3&&block.launch&&objective?.shattered)mechaLaunch();
 // The skyline: the transporter (state 1), the heavy-lift flights (state 4). Cosmetic.
 if(pjState===1){pjRoll-=dt;if(pjRoll<=0){pjRoll=PROJECT.rollout.every;pjFlights.push({t:0,dir:pjStats.rollouts%2?-1:1});pjStats.rollouts++;}}
 if(pjState===4){pjLaunch-=dt;if(pjLaunch<=0){pjLaunch=PROJECT.launch.every;pjFlights.push({t:0,dir:1});}}
 const cross=pjState===4?PROJECT.launch.cross:PROJECT.rollout.cross;for(const f of pjFlights)f.t+=dt/cross;pjFlights=pjFlights.filter(f=>f.t<1);
 if(pjState>=2)tickWalkers(dt);
 tickLock(dt);}
// Walkers walk in from the edge of the view on his side, one at a time, never over the squad cap.
function tickWalkers(dt:number){pjWalk-=dt;if(pjWalk>0)return;
 const live=military.units.filter(u=>u.type==='walker'&&u.hp>0).length,fielded=military.units.filter(u=>u.hp>0&&!NAVAL_UNITS.has(u.type)).length;
 if(live>=WALKER.alive||fielded>=M.caps[military.tier-1]){pjWalk=1;return;}
 pjWalk=WALKER.every;const d=UNITS.walker,east=camera+viewW()+M.spawnMargin,side=player.face>0&&east+d.w<worldWidth-20?-1:camera-M.spawnMargin-d.w>20?1:-1;
 const u=spawnUnit(military,'walker',side<0?east:camera-M.spawnMargin-d.w,side);u.face=side;pjStats.walkers++;
 if(pjStats.walkers===1){banner={label:'PROTOTYPE WALKER',side:-side,life:2.2};action='THE PROJECT WALKS';actionTime=1.6;}}
function tickLock(dt:number){
 // Salvo missiles that were shot down, or landed.
 for(const p of [...salvos]){if(!p.dead&&military.projectiles.includes(p))continue;salvos.delete(p);if(p.downed)pjStats.downed++;else pjStats.landed++;}
 if(pjState!==3||combat.dead){lock=null;return;}
 if(!lock){lockT-=dt;if(lockT<=0){lock={phase:'paint',t:0,blocked:0,x:0,y:0,fired:0,next:0};pjStats.paints++;action='TARGETING LASER · GET UNDER COVER';actionTime=1.4;}return;}
 lock.t+=dt;
 if(lock.phase==='paint'){if(lockBlocked()){lock.blocked+=dt;if(lock.blocked>=LOCK.blockBreak){lock=null;lockT=LOCK.retry;pjStats.broken++;action='LOCK BROKEN';actionTime=1.2;return;}}else lock.blocked=0;
  if(lock.t>=LOCK.paint){const k=kaijuMid();lock.phase='locked';lock.t=0;lock.x=k.x;lock.y=groundAt(k.x);pjStats.locks++;banner={label:'LOCK ON · MISSILES INBOUND',side:0,life:LOCK.hold+.6};}return;}
 if(lock.phase==='locked'){if(lock.t>=LOCK.hold){lock.phase='salvo';lock.t=0;lock.next=0;}return;}
 lock.next-=dt;if(lock.next>0)return;lock.next=LOCK.gap;
 const o=lockOrigin(),tx=lock.x+(lock.fired%2?1:-1)*LOCK.spread*((lock.fired*.37)%1),ty=groundAt(tx),a=Math.atan2(ty-o.y,tx-o.x);
 if(military.projectiles.filter(q=>!q.dead).length<M.projectileCap){const p:Projectile={id:military.nextID++,weapon:'rocket',x:o.x,y:o.y,vx:Math.cos(a)*LOCK.speed,vy:Math.sin(a)*LOCK.speed,life:4,owner:0,damage:LOCK.damage,radius:LOCK.radius,strength:LOCK.strength,dead:false,age:0,startX:o.x,startY:o.y,targetX:tx,flight:1,salvo:true};
  military.projectiles.push(p);salvos.add(p);pjStats.missiles++;}
 if(++lock.fired>=LOCK.salvo){lock=null;lockT=LOCK.every;}}
function projectDebug(){return {state:pjState,flights:pjFlights.length,lock:lock?{phase:lock.phase,t:lock.t,blocked:lock.blocked,x:lock.x}:null,lockIn:lockT,blocked:pjState===3?lockBlocked():false,
 walkers:military.units.filter(u=>u.type==='walker'&&u.hp>0).map(u=>({x:u.x,hp:u.hp,maxHP:u.maxHP,pending:u.pending,windup:u.windup})),salvos:[...salvos].filter(p=>!p.dead).length,fists:military.projectiles.filter(p=>p.fist&&!p.dead).length,stats:{...pjStats}};}
// Behind the city: the transporter with its shrouded load and the searchlights on it (state 1); the searchlights all on the sky and the heavy-lift
// helicopters with him slung under them (state 4). Screen space, on the far skyline.
function drawProjectSky(){if(pjState<1)return;const W=viewW(),hz=C.ground-150;
 const beams=(xs:number[],aim:(i:number)=>number)=>{ctx.save();ctx.globalAlpha=.13;ctx.fillStyle='#e8f2ff';xs.forEach((x,i)=>{const a=aim(i);ctx.beginPath();ctx.moveTo(x-4,hz+40);ctx.lineTo(x+4,hz+40);ctx.lineTo(x+Math.sin(a)*620+30,hz+40-Math.cos(a)*620);ctx.lineTo(x+Math.sin(a)*620-30,hz+40-Math.cos(a)*620);ctx.fill();});ctx.restore();};
 if(pjState===4)beams([W*.1,W*.3,W*.55,W*.78,W*.95],i=>Math.sin(time*.5+i*1.3)*.5);
 for(const f of pjFlights){const x=f.dir>0?-160+(W+320)*f.t:W+160-(W+320)*f.t;
  if(pjState===1){const y=hz+28;beams([x-120,x+140],i=>Math.atan2(x-(i?x+140:x-120),260)*.9);
   ctx.save();ctx.globalAlpha=.78;rect(x-70,y,140,8,'#1d2430');for(let k=-60;k<=60;k+=20)rect(x+k-4,y+8,8,6,'#11161d');rect(x+f.dir*70,y-10,f.dir*26,18,'#1d2430');
   poly([[x-58,y],[x-50,y-30],[x-20,y-44],[x+16,y-46],[x+46,y-30],[x+56,y]],'#2a3240');for(let k=-40;k<=40;k+=20)rect(x+k,y-40+Math.abs(k)*.2,2,38-Math.abs(k)*.3,'#20262f');
   if(Math.sin(time*6)>0)rect(x+f.dir*80,y-14,4,4,'#ff5a4a');ctx.restore();}
  else{const y=hz-150+Math.sin(time*1.3)*4;ctx.save();ctx.globalAlpha=.85;
   for(const dx of [-70,70]){rect(x+dx-34,y,68,12,'#1f2a2e');rect(x+dx-40,y-6,80,3,'#141a1d');rect(x+dx-40+(Math.sin(time*40)>0?6:0),y-8,30,2,'#3a474c');if(Math.sin(time*5+dx)>0)rect(x+dx+30,y+4,3,3,'#ff5a4a');}
   ctx.strokeStyle='#141a1d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-70,y+12);ctx.lineTo(x-14,y+60);ctx.moveTo(x+70,y+12);ctx.lineTo(x+14,y+60);ctx.stroke();
   drawSilhouette(ctx,'MechaKaiban',x,y+118,.85,time,true);ctx.restore();}}}
// The laser and the reticle (over the troops), and the salvo missiles' red bodies and smoke.
function drawLock(){if(lock){const k=lock.phase==='paint'?kaijuMid():{x:lock.x,y:lock.y-4},o=lockOrigin();
  if(lock.phase==='paint'){ctx.save();ctx.globalAlpha=.55+.35*Math.sin(time*30);ctx.strokeStyle=lock.blocked>0?'#ff9a8a':'#ff2a2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x-camera,o.y);ctx.lineTo(k.x-camera,k.y);ctx.stroke();ctx.restore();
   const f=Math.min(1,lock.t/LOCK.paint);ctx.strokeStyle='#ff3a3a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(k.x-camera,k.y,40-24*f,0,Math.PI*2*f);ctx.stroke();ctx.lineWidth=1;}
  else{const on=Math.sin(time*(lock.phase==='salvo'?40:22))>0,x=k.x-camera,y=k.y;ctx.strokeStyle=on?'#ff2a2a':'#ffb0a0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,LOCK.spread+18,10,0,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;
   rect(x-2,y-34,4,24,on?'#ff2a2a':'#ffb0a0');rect(x-14,y-24,28,3,on?'#ff2a2a':'#ffb0a0');}}
 for(const p of salvos){if(p.dead||!military.projectiles.includes(p))continue;const x=p.x-camera,a=Math.atan2(p.vy,p.vx);ctx.save();ctx.translate(x,p.y);ctx.rotate(a);rect(-12,-3,20,6,'#c9ced2');rect(6,-3,6,6,'#d0352b');rect(-16,-4,4,8,'#5d6a70');rect(-26+(Math.sin(time*50)>0?2:0),-2,10,4,'#ffb13b');ctx.restore();
  if(particles.length<C.particleCap&&Math.random()<.5)particles.push({x:p.x-Math.cos(a)*16,y:p.y-Math.sin(a)*16,vx:0,vy:-10,life:.5,color:'#b9c0c2',size:3});}}
// A prototype walker, from its top-centre facing +x: Kaiban's hunched gorilla frame in gunmetal plate, a red visor, a crystal reactor glowing in
// the chest; the front arm draws back through a punch wind-up and the forearm is gone (it flew) through a rocket fist's.
function drawWalker(u:{id:number,pending:string|null,windup:number,windTotal:number,x:number}|null,w:number,h:number){const st='#7d90a3',dk='#4b5a68',lt='#a9bccd';
 const step=u?Math.sin(time*5+u.id)*2:0,wind=u&&u.windup>0&&u.windTotal>0?1-u.windup/u.windTotal:0,pull=u?.pending==='punch'?-w*.22*wind:0;
 rect(-w*.32,h*.62,w*.2,h*.38-Math.max(0,step),dk);rect(w*.04,h*.62,w*.2,h*.38-Math.max(0,-step),dk);rect(-w*.36,h-4,w*.28,4,'#2f3a44');rect(0,h-4,w*.28,4,'#2f3a44');
 rect(-w*.48,h*.28,w*.16,h*.5,dk);rect(-w*.5,h*.74,w*.2,h*.14,'#2f3a44');
 poly([[-w*.4,h*.68],[-w*.38,h*.24],[-w*.1,h*.08],[w*.22,h*.12],[w*.36,h*.32],[w*.28,h*.68]],st);rect(-w*.3,h*.2,w*.5,3,lt);
 rect(w*.16,h*.04,w*.24,h*.2,st);rect(w*.28,h*.1,w*.14,3,Math.sin(time*7+(u?.id??0))>0?'#ff4a4a':'#b02a2a');
 const g=.6+.4*Math.sin(time*6+(u?.id??0));ctx.globalAlpha=g;rect(-w*.06,h*.34,7,7,'#f291ca');ctx.globalAlpha=1;rect(-w*.04,h*.36,3,3,'#ffe0f1');
 rect(w*.18+pull,h*.24,w*.16,h*.36,lt);if(!(u?.pending==='fist'&&wind>.85))rect(w*.14+pull,h*.58,w*.24,h*.24,dk);else rect(w*.2,h*.58,w*.12,4,'#ff8a1f');}
function tickDepth(dt:number){const w=bodyWidth(),h=bodyHeight(),px=player.x+w/2;
 if(onSeabed()&&!combat.dead)for(const u of military.units){const kind=DEPTH.types[u.type];if(u.hp<=0||!kind)continue;const c=u.x+u.w/2;
  if(Math.abs(c-px)>DEPTH.sight){depthT.delete(u);continue;}let t=(depthT.get(u)??DEPTH.first)-dt;const sf=waterAt(c);
  if(t<=0&&sf!==null&&charges.length<DEPTH.cap){t=kind.every;const T=DEPTH.flight,y0=u.y;charges.push({x:c,y:y0,vx:(px-c)/T,vy:(sf-y0-.5*DEPTH.gravity*T*T)/T,air:true,fuse:Math.min(groundAt(px)-6,player.y+h*.5),damage:kind.damage});deepStats.dropped++;
   if(!depthWarned){depthWarned=true;action='DEPTH CHARGES';actionTime=1.2;}}
  depthT.set(u,t);}
 for(const ch of charges){
  if(ch.air){ch.vy+=DEPTH.gravity*dt;ch.x+=ch.vx*dt;ch.y+=ch.vy*dt;const sf=waterAt(ch.x);
   if(sf===null){if(ch.y>=groundAt(ch.x))ch.dead=true;continue;}if(ch.vy>0&&ch.y>=sf){ch.y=sf;ch.air=false;splash(ch.x,sf,6);}continue;}
  ch.y+=DEPTH.sink*dt;if(ch.y<Math.min(ch.fuse,groundAt(ch.x)-6))continue;ch.dead=true;
  const r=DEPTH.radius*Math.sqrt(scale(combat)),cy=player.y+h*.5;
  for(let k=0;k<10&&bubbles.length<80;k++)bubbles.push({x:ch.x+(Math.random()-.5)*r,y:ch.y+(Math.random()-.5)*r*.5,top:waterAt(ch.x)??ch.y-80,wob:Math.random()*6});
  shake=Math.max(shake,4);burst(ch.x,ch.y,'#e8f6ff',12);
  if(!combat.dead&&Math.hypot(px-ch.x,(cy-ch.y)*.8)<=r+w/2){const got=receiveHit(combat,ch.damage,'military',DEPTH.knock,px>=ch.x?1:-1);if(got>0){deepStats.hits++;hurtFlash=MF.hurtFlash;hurtRed=true;}}}
 charges=charges.filter(c=>!c.dead);
 // Bubbles off him while he's down, and silt kicked up by his walk (art only).
 if(onSeabed()){const sf=waterAt(px);if(sf!==null&&Math.random()<dt*SB3.bubbles&&bubbles.length<80)bubbles.push({x:px+(Math.random()-.5)*w*.6,y:player.y+h*.3,top:sf,wob:Math.random()*6});
  if(walking&&particles.length<C.particleCap&&Math.random()<dt*SB3.silt)particles.push({x:px-player.face*w*.4,y:groundAt(px)-4,vx:-player.face*(10+Math.random()*30),vy:-(60+Math.random()*60),life:.5+Math.random()*.4,color:Math.random()<.5?'#6d6a4e':'#857f5c',size:3+Math.floor(Math.random()*3)});}
 for(const b of bubbles)b.y-=(50+b.wob*6)*dt;bubbles=bubbles.filter(b=>b.y>b.top);}
// Under the water with him: light shafts slanting down, the surface's underside, the bubbles and the charges.
function drawUnderwater(){
 for(const ch of charges){const x=ch.x-camera;rect(x-6,ch.y-5,12,10,'#3c4247');rect(x-6,ch.y-5,12,2,'#6c757b');if(Math.floor(time*6)%2===0)rect(x-1,ch.y-1,3,3,'#ff5a3c');}
 for(const b of bubbles){const x=b.x-camera+Math.sin(time*3+b.wob)*2;rect(x,b.y,3,3,'#d8f1fb');}
 if(!onSeabed())return;const px=player.x+bodyWidth()/2,sp=waterSpans().find(([a,z])=>px>=a&&px<z);if(!sp)return;const [a,z,sf]=sp,x0=Math.max(a,camera-40),x1=Math.min(z,camera+viewW()+40);
 ctx.globalAlpha=.07;ctx.fillStyle='#e4f7ff';
 for(let i=0;i<SB3.shafts;i++){const gap=viewW()/SB3.shafts,x=camera+((i*gap+time*14)%(viewW()+gap))-gap*.5;if(x<x0||x>x1)continue;const bed=groundAt(x),sx=x-camera;
  ctx.beginPath();ctx.moveTo(sx,sf+4);ctx.lineTo(sx+40,sf+4);ctx.lineTo(sx+40+(bed-sf)*.35+30,bed);ctx.lineTo(sx+(bed-sf)*.35,bed);ctx.closePath();ctx.fill();}
 ctx.globalAlpha=.5;for(let x=x0-camera;x<x1-camera;x+=12)rect(x,sf+3+Math.sin((x+camera)*.06+time*2.5)*1.5,8,2,'#e6f8ff');ctx.globalAlpha=1;}
function swimJump(){return swimming?SWIM.breach:onSeabed()?SWIM.seabedBreach:bandJump(footBand());}
// The band the kaiju's feet are in (dry when out of the water, airborne above it, or in a block without bands).
function footBand():Band{if(!bands())return 'dry';const x=player.x+bodyWidth()/2,s=waterAt(x);return s!==null&&player.y+bodyHeight()>s?bandAt(x,standHeight()):'dry';}
// Walking speed in water: the band's in a banded block, the old flat wade elsewhere.
function wadeFactor(){if(swimming)return SWIM.speeds[activeKaiju]??SWIM.speed;if(onSeabed())return SWIM.seabedSpeed;const f=bands()?bandSpeed(footBand()):submerged(player.x+bodyWidth()/2)?R.wadeSlow:1;return softFeet()?Math.min(f,bandSpeed('wading')):f;}
function drowningHidden(){return !!drown&&drown.phase==='slide';}
function drownLocked(){return !!drown&&(drown.phase==='sink'||drown.phase==='slide');}
// Subway depth: San Francisco's blocks dig the deeper tunnel.
function pitDepth(){return block.tunnel==='deep'?R.deepPitDepth:R.pitDepth;}
function tunnelRoof(){return block.tunnel==='deep'?R.deepTunnelRoof:R.tunnelRoof;}
// Drowning, run after the kaiju has moved: note safe ground, go under in over-your-head water, then carry it back and respawn it.
function tickDrowning(dt:number,w:number,h:number){
 if(!drown){const cx=player.x+w/2;
  if(player.grounded&&safeGround(player.x,w,player.y+h))safeX=player.x;
  // Only on the way down: a hop off the drop-off goes under as it falls back, not as it leaves the bank.
  if(combat.transform<=0&&combat.ultimateTime<=0&&!combat.dead&&player.vy>=0&&drowning(cx,player.y+h,standHeight())){
   dropHeld();dive=null;roll=null;attack=null;clingTo=null;clingPart=null;isClimbing=false;cancelCharge(combat);keys.clear();runLatch=false;airRun=false;
   drown=startDrown(player.x,nearestDry(safeX,w,worldWidth));drownY=player.y;combat.mercy=W.sinkSeconds+W.slideSeconds+.2;
   splash(cx,waterAt(cx)!,24);shake=Math.max(shake,5);action='IN OVER YOUR HEAD';actionTime=1.4;}
  return;}
 for(const e of tickDrown(drown,dt,combat)){
  if(e==='respawn'){player.x=drown.toX;player.y=groundAt(player.x+w/2)-h;player.vy=0;player.grounded=true;burst(player.x+w/2,player.y+h-4,'#a8d8ee',14);action='BACK ON DRY LAND';actionTime=1.2;}
  if(e==='penalty'){hurtFlash=MF.hurtFlash;hurtRed=true;ghostWait=MF.ghostDelay;action=combat.transform>0?'HALF-DROWNED · SHRINKING':'HALF-DROWNED';actionTime=1.2;}
  if(e==='done')drown=null;}
 if(drown&&drownLocked()){player.x=slideX(drown);player.vy=0;
  if(drown.phase==='sink')player.y=drownY+drown.t*90;
  else{const k=Math.min(1,drown.t/W.slideSeconds),to=groundAt(drown.toX+w/2)-h;player.y=drownY+(to-drownY)*k;}}
}
function makeSpans(b:BlockDef):Span[]{if(!b.bridge)return [];const {x0,x1,spans:n,rise=0,more=[]}=b.bridge,y=C.ground-rise;
 return ([[x0,x1,n],...more] as [number,number,number][]).flatMap(([a,z,k])=>{const w=(z-a)/k;return Array.from({length:k},(_,i)=>({x0:Math.round(a+i*w),x1:Math.round(a+(i+1)*w),y,alive:true,hp:b.yard?NYC3.yard.spanHP:b.wharves?WHARF.hp:R.spanHP,max:b.yard?NYC3.yard.spanHP:b.wharves?WHARF.hp:R.spanHP,fall:0}));});}
function spanBox(s:Span){return {x:s.x0,y:s.y,w:s.x1-s.x0,h:R.deckThick};}
function hitSpan(s:Span,damage:number,ult=false,at?:number){if(!s.alive||damage<=0)return;s.hp-=damage;const x=at??(s.x0+s.x1)/2;
 sparks(x,s.y+4,player.face,4,'#fff0c9');spawnChunks(x,s.y+8,player.face,'#4d5a5c',2,.8);heatUp(damage*Y.gainPerDamage);if(s.hp<=0)dropSpan(s,ult);}
function dropSpan(s:Span,ult:boolean){if(!s.alive)return;s.alive=false;s.fall=.001;deckOrder.push('lower');if(block.yard)yardDrop(s);
 // Whatever was parked or lying on the deck drops with it.
 for(const v of vehicles)if((v.state==='parked'||v.state==='wreck')&&v.x+v.w/2>=s.x0&&v.x+v.w/2<s.x1)launch(v,0,-30,0);
 for(let x=s.x0;x<s.x1;x+=20)spawnChunks(x,s.y+6,x<(s.x0+s.x1)/2?-1:1,block.wharves?'#7a6048':'#4d5a5c',2,1.1);
 if(block.wharves){wharfDrops++;award(WHARF.points);heatUp(WHARF.heat);shake=Math.max(shake,10);if(!ult)freeze(.12);banner={label:WHARF.banner,side:0,life:2.2};action='THE WHARF GOES UNDER';actionTime=1.8;return;}
 award(R.spanPoints);heatUp(R.spanHeat);
 shake=Math.max(shake,14);if(!ult)freeze(.16);banner={label:block.yard?'DECK SPAN DOWN · THE YARD BELOW':'BRIDGE SPAN DOWN',side:0,life:2.4};action=block.yard?'DECK COLLAPSED INTO THE RAIL YARD':'BRIDGE SPAN COLLAPSED';actionTime=2;}
// Cave the street in over a subway line at cx (never under a standing building). Returns true if a pit opened.
function caveIn(cx:number,width:number,ult=false){
 if(block.galleries&&strikeGallery(cx,ult))return true;
 if(block.sinkholes&&strikeSinkholes(cx,ult))return true;
 const cata=!!block.catacombs&&block.kind!=='boss',// Paris's catacombs, opt-in per level (BlockDef.catacombs)
gar=block.garage?.find(([p,q])=>cx>=p&&cx<q);if(!(cata||gar||block.subway?.some(([a,z])=>cx>=a&&cx<z))||pitAt(cx))return false;let a=cx-(gar?Math.max(width,SFC.garageWidth):width)/2,z=cx+(gar?Math.max(width,SFC.garageWidth):width)/2;
 for(const b of buildings)if(b.kind!=='tiny'&&b.hpNow>0){if(b.x+b.w<=cx&&b.x+b.w>a)a=b.x+b.w;if(b.x>=cx&&b.x<z)z=b.x;}
 const [la,lz]=cata?[0,worldWidth]:(block.subway?.find(([p,q])=>cx>=p&&cx<q)??gar)!;a=Math.max(a,la);z=Math.min(z,lz);if(z-a<60||deckAt(cx)||submerged(cx))return false;
 const fresh=true;addPit(a,z,groundAt(cx)+(cata?TW.catacombDepth:pitDepth()));
 if(gar){garageDrops.push({t:.5,x0:a,x1:z});award(SFC.garagePoints);}
 for(const v of vehicles)if((v.state==='parked'||v.state==='driving'||v.state==='wreck')&&v.pole===undefined&&v.x+v.w/2>=a&&v.x+v.w/2<z){if(!v.rewarded)rewardVehicle(v,ult);launch(v,0,-40,0);}
 for(let x=a;x<z;x+=16)spawnChunks(x,groundAt(x)-pitDepth(),x<cx?-1:1,'#4c5755',2,1.2);burst(cx,C.ground-6,'#cfc6a8',24);
 if(fresh){award(R.pitPoints);heatUp(R.pitHeat);action=cata?'STREET CAVED IN · THE CATACOMBS':gar?'THE GARAGE CAVES IN':'STREET CAVED IN · SUBWAY BELOW';actionTime=1.6;}shake=Math.max(shake,8);return fresh;}
// ---- Mexico City secret level (MEX rework card 8): Xochimilco ----
// Fire on water. Opt-in per level: `current`, `trajineras`, `soft`, `axolotls`, `dolls`, `ashWater` on BlockDef (src/levels.ts); numbers in XOCHI (src/config.ts). A trajinera floats at the surface,
// drifts east on the long canal's current (and stops against the boat ahead: a jam), carries a crowd and is a loose vehicle (grabbed, thrown, smashed). The kinds in BURNS can STAY alight:
// `blaze` seconds, kept while the vehicle drifts, flies or is carried, throwing exposure at the buildings (ahuejotes and huts) and trajineras beside it, until it burns out to a charred hull.
let xStats={ignited:0,lit:0,huts:0,drifted:0,jams:0,burnedOut:0,axolotls:0,floated:0,smashed:0,units:0},xTick=0,xJamT=-9;
const XB=XOCHI.boat,XN=XOCHI.burn;
const softFeet=()=>!!block.soft&&player.grounded&&block.soft.some(([a,z])=>{const x=player.x+bodyWidth()/2;return x>=a&&x<z;});
const axoY=(x:number)=>(waterAt(x)??groundAt(x))+Math.min(30,depthAt(x)*.5);
const canalBand=(x:number)=>!!block.current&&submerged(x)&&waterSpans().findIndex(([a,z])=>x>=a&&x<z)===block.current[0];
const BOAT_COLORS=['#d94f6a','#e8b030','#3f9fb0','#6ab04c','#c75fb0'],BOAT_NAMES=['ROSA','AZUCENA','MARGARITA','DALIA','JAZMÍN'];
function newBoat(x:number,variant:'plain'|'food'|'mariachi'|'bateau'|'junk'|'ferry'='plain',moored=false,i=nextVehicle):Vehicle{
 const v=createFleet('trajinera',[x],nextVehicle++,BOAT_COLORS[i%BOAT_COLORS.length],BOAT_NAMES[i%BOAT_NAMES.length])[0];
 v.variant=variant;v.moored=moored;v.riders=XB.riders[0]+(i%(XB.riders[1]-XB.riders[0]+1));v.y=floatY(v.x+v.w/2,v.h);return v;}
function setupXochi(){xStats={ignited:0,lit:0,huts:0,drifted:0,jams:0,burnedOut:0,axolotls:0,floated:0,smashed:0,units:0};xTick=0;
 (block.trajineras??[]).forEach(([x,variant,moored],i)=>vehicles.push(newBoat(x,variant,!!moored,i)));}
// The crowd aboard leaps into the water and scatters.
function scatterRiders(v:Vehicle){const n=v.riders??0;v.riders=0;const x=v.x+v.w/2,y=v.y;for(let k=0;k<n&&particles.length<C.particleCap;k++)particles.push({x:x+(k-n/2)*14,y:y+4,vx:(k%2?1:-1)*(40+Math.random()*80),vy:-(90+Math.random()*80),life:.8,color:['#e8c660','#d94f6a','#4fa3d9','#f2f2e8'][k%4],size:4});
 if(waterAt(x)!==null)splash(x,waterAt(x)!,8);}
// Debris and wrecks that land on the current's band float off (src/config.ts XOCHI.floatLife) instead of sinking at once.
function floatDebris(v:Vehicle){if(!v.rewarded)rewardVehicle(v);v.state='wreck';v.vx=v.vy=0;v.spin=0;v.angle=0;v.damage=0;v.thrown=false;v.float=XOCHI.floatLife;v.burn=0;v.y=floatY(v.x+v.w/2,v.h);xStats.floated++;}
// A stomped or knocked trajinera does not flatten into the street: it is a smashed hull that stays on the water (or on the bank).
function smashBoat(v:Vehicle,playerCaused:boolean,ult:boolean){if(v.state==='wreck'&&!v.riders)return;if(playerCaused&&!v.rewarded)rewardVehicle(v,ult);
 const mid=v.x+v.w/2,over=waterAt(mid)!==null&&submerged(mid);v.state='wreck';v.angle=0;v.vx=v.vy=0;v.moored=false;v.y=over?floatY(mid,v.h):groundAt(mid)-v.h;
 scatterRiders(v);spawnChunks(mid,v.y+v.h*.4,player.face,v.color,5,1.2);if(over)splash(mid,waterAt(mid)!,8);xStats.smashed++;shake=Math.max(shake,3);}
// A boat thrown or punted into the canal lands on the surface (a smashed hull that floats on) instead of falling to the bed.
function landBoat(v:Vehicle){if(isBateau(v)){sinkBoat(v);return;}const mid=v.x+v.w/2;v.state='wreck';v.vx=v.vy=0;v.spin=0;v.angle=0;v.damage=0;v.thrown=false;v.moored=false;v.y=floatY(mid,v.h);scatterRiders(v);splash(mid,waterAt(mid)!,12);shake=Math.max(shake,3);}
function igniteVehicle(v:Vehicle):boolean{if(!BURNS.has(v.kind)||v.charred||(v.blaze??0)>0)return false;v.blaze=XN.seconds;v.expo=0;xStats.ignited++;scatterRiders(v);award(XN.points);
 const mid=v.x+v.w/2;fireball(mid,v.y+v.h*.3,40);burst(mid,v.y,'#ff9b3d',8);if(!banner){action='FIRE BOAT';actionTime=1.1;}return true;}
// Lava landing on or near a boat (the one door every lava pool comes through: addPool) lights it.
function lightBoatsNear(x0:number,x1:number){for(const v of vehicles)if(BURNS.has(v.kind)&&v.x<x1+XN.reach&&v.x+v.w>x0-XN.reach)igniteVehicle(v);}
function tickXochi(dt:number){
 const boats=vehicles.filter(v=>v.kind==='trajinera');
 if(block.soft&&softFeet()&&walking&&particles.length<C.particleCap&&Math.random()<dt*20){const w=bodyWidth(),fx=player.x+w/2;particles.push({x:fx+(Math.random()-.5)*w*.6,y:groundAt(fx)-2,vx:(Math.random()-.5)*90,vy:-(40+Math.random()*80),life:.5,color:Math.random()<.5?'#4a3a26':'#6b5638',size:3});}
 if(!boats.length&&!vehicles.some(v=>(v.float??0)>0))return;
 const spans=waterSpans(),cur=block.current;let sunk=false;
 for(const v of vehicles){const boat=v.kind==='trajinera',deb=(v.float??0)>0;if(!boat&&!deb)continue;if(v.state==='held'||v.state==='flying')continue;
  const mid=v.x+v.w/2,si=spans.findIndex(([a,z])=>mid>=a&&mid<z);if(si<0)continue;
  v.y=floatY(mid,v.h)+Math.sin(time*XB.bobSpeed+v.id*1.7)*(boat?XB.bob:XB.bob*.6);
  if(deb){v.float!-=dt;if(v.float!<=0){v.float=0;v.burn=0;(v as any).sunk=true;sunk=true;if(sinkers.length<12){v.state='wreck';v.vx=v.vy=0;sinkers.push({v,t:0});}continue;}}
  // The dock's boats stay tied up until something disturbs them: a hit or a grab (the state changes), or fire burning through the line.
  if(v.moored&&(v.state!=='parked'||((v.blaze??0)>0&&XN.seconds-v.blaze!>=XB.mooring)))v.moored=false;
  // Paris Act 2: a ridden bateau motors the way its rider faces (XOCHI.ride.drift) on top of the current, on any span.
  const ridden=riding===v&&isBateau(v);
  if(!ridden&&(!cur||si!==cur[0]||v.moored))continue;
  const sp=(cur&&si===cur[0]?Math.max(-XOCHI.current,Math.min(XOCHI.current,cur[1])):0)+(ridden?player.face*XOCHI.ride.drift:0),dir=Math.sign(sp);if(!dir)continue;
  const [a,z]=spans[si];let nx=Math.max(a+4,Math.min(z-v.w-10,v.x+sp*dt)),jam=false;
  for(const o of boats)if(o!==v&&o.state!=='held'&&o.state!=='flying'&&(dir>0?o.x>=v.x&&nx+v.w>o.x-XB.touch:o.x<=v.x&&nx<o.x+o.w+XB.touch)&&Math.abs(o.y-v.y)<XB.h){nx=dir>0?Math.max(v.x,o.x-v.w-XB.touch):Math.min(v.x,o.x+o.w+XB.touch);jam=true;}
  if(jam&&time-xJamT>2){xStats.jams++;xJamT=time;}
  if(ridden){const w=bodyWidth(),px=Math.max(0,Math.min(worldWidth-w,player.x+nx-v.x));rideStats.carried+=Math.abs(px-player.x);player.x=px;}
  xStats.drifted+=Math.abs(nx-v.x);v.x=nx;}
 if(sunk)vehicles=vehicles.filter(v=>!(v as any).sunk);
 // Burning boats: alight for XN.seconds, throwing exposure at everything beside them.
 xTick+=dt;const hurt=xTick>=.5;if(hurt)xTick=0;
 for(const v of boats){if(!((v.blaze??0)>0))continue;
  v.blaze!-=dt;v.burn=Math.max(v.burn??0,2);const mid=v.x+v.w/2,top=v.y,bot=v.y+v.h;
  if(particles.length<C.particleCap&&Math.random()<dt*XN.smoke*60)particles.push({x:v.x+v.w*(.2+Math.random()*.6),y:top-10,vx:(Math.random()-.5)*20+(block.current?.[1]??0)*.3,vy:-(40+Math.random()*50),life:1+Math.random()*.7,color:Math.random()<.6?'#5a5552':'#3e3a38',size:3+Math.floor(Math.random()*4)});
  for(const t of buildings){if(t.hpNow<=0||!burnable(t)||t.role||t.lifted||blazes.has(t)||t.base-t.h>bot||t.base<top)continue;
   if(Math.max(t.x-(v.x+v.w),v.x-(t.x+t.w))<XN.reach){expose(t,XN.exposure*dt);if(blazes.has(t))xStats.huts++;}}
  for(const o of boats){if(o===v||o.charred||(o.blaze??0)>0||o.state==='held')continue;
   if(Math.max(o.x-(v.x+v.w),v.x-(o.x+o.w))<XN.reach&&Math.abs(o.y-v.y)<XB.h){o.expo=(o.expo??0)+XN.boatExposure*dt;if(o.expo>=1&&igniteVehicle(o))xStats.lit++;}}
  if(hurt)for(const u of military.units)if(u.type==='boat'&&u.hp>0&&Math.max(u.x-(v.x+v.w),v.x-(u.x+u.w))<XN.reach&&Math.abs(u.y-v.y)<XB.h*2){hitUnit(military,u,XN.unitDps*.5,'player',0,Math.sign(u.x-mid)||1,false,'blast');xStats.units++;}
  if(v.blaze!<=0){v.blaze=0;v.charred=true;v.color='#2e2925';v.burn=0;xStats.burnedOut++;}}
 // Unlit boats beside a blazing building, a fire pool or lava catch from it; the exposure fades when nothing burns near them.
 for(const v of boats){if(v.charred||(v.blaze??0)>0||v.state==='held')continue;const top=v.y,bot=v.y+v.h;let fed=false;
  for(const [o,f] of blazes){const t=o as typeof buildings[number];if(t.base-t.h>bot||t.base<top)continue;if(Math.max(t.x-(v.x+v.w),v.x-(t.x+t.w))<XN.reach){v.expo=(v.expo??0)+XN.catch*f.heat*dt;fed=true;}}
  for(const p of pools){if(p.life<=0||p.acid||p.venom)continue;if(p.x<v.x+v.w+XN.reach&&p.x+p.w>v.x-XN.reach){v.expo=(v.expo??0)+XN.poolExposure*dt;fed=true;}}
  if((v.expo??0)>=1)igniteVehicle(v);else if(!fed&&(v.expo??0)>0)v.expo=Math.max(0,v.expo!-dt*.5);}
}
function xochiDebug(){const bs=vehicles.filter(v=>v.kind==='trajinera');return {xochi:{boats:bs.map(v=>({id:v.id,x:v.x,y:v.y,w:v.w,h:v.h,state:v.state,moored:!!v.moored,blaze:v.blaze??0,expo:v.expo??0,charred:!!v.charred,riders:v.riders??0,variant:v.variant})),
 floaters:vehicles.filter(v=>(v.float??0)>0).map(v=>({id:v.id,kind:v.kind,x:v.x,y:v.y,float:v.float})),stats:{...xStats},soft:softFeet(),wade:wadeFactor(),current:block.current??null,axolotls:lions.filter(l=>l.axo).map(l=>({x:l.x,state:l.state}))}};}
// Rivers, bridges and subways each frame: drowning, sinking, falling spans, troops dropped into pits, trains under the street.
function tickRiver(dt:number,w:number){
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type))continue;const cx=u.x+u.w/2;
  if(submerged(cx)&&u.y+u.h>=groundAt(cx)-4){splash(cx,waterAt(cx)!,6);hitUnit(military,u,u.hp,'player',0,1,false,'blast');continue;}
  if(pitAt(cx)&&!pitted.has(u)&&u.y+u.h>=groundAt(cx)-2){pitted.add(u);hitUnit(military,u,R.fallDamage,'player',0,1,false,'blast');}}
 // In banded water a thrown or blasted wreck goes under as soon as it hits the surface, and sinks out of sight.
 const plunge=(v:Vehicle)=>bands()&&v.state==='flying'&&v.vy>0&&v.y+v.h*.6>(waterAt(v.x+v.w/2)??Infinity);
 for(const v of vehicles)if((loose(v)||plunge(v))&&v.pole===undefined&&v.kind!=='trajinera'&&!(v.float!==undefined&&v.float>0)&&submerged(v.x+v.w/2)){splash(v.x+v.w/2,waterAt(v.x+v.w/2)!,10);if(canalBand(v.x+v.w/2)){floatDebris(v);continue;}if(!v.rewarded)rewardVehicle(v);(v as any).sunk=true;
  if(bands()&&sinkers.length<12){v.state='wreck';v.burn=0;v.vx=v.vy=0;sinkers.push({v,t:0});}}
 vehicles=vehicles.filter(v=>!(v as any).sunk);
 for(const k of sinkers){k.t+=dt;k.v.y+=50*dt;k.v.angle+=.35*dt;}sinkers=sinkers.filter(k=>k.t<W.wreckSink);
 for(const p of pools)if(submerged(p.x+p.w/2))p.life=0;
 for(const s of spans)if(s.fall>0&&s.fall<1)s.fall=Math.min(1,s.fall+dt/1.4);
 if(player.grounded&&submerged(player.x+w/2)&&walking&&particles.length<C.particleCap&&Math.random()<dt*20)splash(player.x+w/2-player.face*w*.3,waterAt(player.x+w/2)!,2);
 // Cars that drive into a hole careen off the edge, nose first, and go up when they land.
 for(const v of vehicles){if(v.state!=='driving')continue;const front=v.x+(v.dir>0?v.w:0);
  if(pitAt(front)&&!pitAt(v.x+v.w/2-v.dir*v.w*.4)){if(!v.rewarded)rewardVehicle(v);launch(v,v.dir*Math.max(80,v.speed)*R.careenSpeed,-R.careenLift,R.careenDamage);v.thrown=true;v.spin=v.dir*4;}}
 // Trains run the line on a timer, open street or not (they show in cutaway). Only what is down in a pit is in their way.
 if(block.subway&&wrecked<R.trainWrecks){trainTimer-=dt;if(trainTimer<=0){trainTimer=R.trainEvery;const dir=Math.random()<.5?1:-1,[a,z]=block.subway[0];
  trains.push({x:dir>0?a-R.trainLength:z,dir,hits:new Set(),hp:R.trainHP,crashed:false,flash:0});}}
 const inPit=player.y+bodyHeight()>C.ground+10&&!!pitAt(player.x+w/2);
 // The Tren Ligero (a level's `tren`): the same trains on a surface track beside the road, on their own timer and speed (src/config.ts MEX3.tren).
 if(block.tren&&wrecked<R.trainWrecks){trenTimer-=dt;if(trenTimer<=0){trenTimer=MEX3.tren.every;const dir=Math.random()<.5?1:-1,[a,z]=block.tren;trains.push({x:dir>0?a-R.trainLength:z,dir,hits:new Set(),hp:R.trainHP,crashed:false,flash:0,surface:true});}}
 for(const t of trains){t.flash=Math.max(0,t.flash-dt);if(t.crashed)continue;
  if(t.surface){t.x+=t.dir*MEX3.tren.speed*dt;const sn=t.dir>0?t.x+R.trainLength:t.x,sw=trains.find(o=>o!==t&&o.crashed&&o.surface&&sn>=o.x&&sn<=o.x+R.trainLength);if(sw){t.x=t.dir>0?sw.x-R.trainLength:sw.x+R.trainLength;crashTrain(t,false,'PILE-UP ON THE TREN LIGERO');}continue;}
  t.x+=t.dir*R.trainSpeed*dt;const nose=t.dir>0?t.x+R.trainLength:t.x;
  // Pile-up: a train runs into a wreck already in the tunnel.
  const wreck=trains.find(o=>o!==t&&o.crashed&&nose>=o.x&&nose<=o.x+R.trainLength);if(wreck){t.x=t.dir>0?wreck.x-R.trainLength:wreck.x+R.trainLength;crashTrain(t,false,'PILE-UP IN THE TUNNEL');continue;}
  // The kaiju standing in a pit is in the way: the train smashes into it and derails.
  // A train only exists on its line: the stretch outside it (the tunnel pocket you start in, say) is not drawn, so it must not hit.
  const ln=block.subway?.[0]??[-Infinity,Infinity];if(inPit&&nose>=Math.max(ln[0],player.x)&&nose<=Math.min(ln[1],player.x+w)){t.x=t.dir>0?player.x-R.trainLength:player.x+w;if(receiveHit(combat,R.trainHitDamage,'environment',R.trainKnock,t.dir)>0){hurtFlash=MF.hurtFlash;hurtRed=true;}crashTrain(t,false,'TRAIN SMASHED INTO THE KAIJU');continue;}
  for(const p of pitList()){if(t.x+R.trainLength<Math.max(p.x0,ln[0])||t.x>Math.min(p.x1,ln[1]))continue;const box={x:Math.max(t.x,ln[0]),w:Math.min(t.x+R.trainLength,ln[1])-Math.max(t.x,ln[0])};
   for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!t.hits.has(u)&&u.x+u.w>Math.max(box.x,p.x0)&&u.x<Math.min(box.x+box.w,p.x1)&&u.y+u.h>p.floor-30){t.hits.add(u);hitUnit(military,u,R.trainDamage,'player',360,t.dir,false,'blast');}
   for(const v of vehicles)if(loose(v)&&!t.hits.has(v)&&v.x+v.w>Math.max(box.x,p.x0)&&v.x<Math.min(box.x+box.w,p.x1)&&v.y+v.h>p.floor-30){t.hits.add(v);puntVehicle(v,30,t.dir,false,1.8);}
   if(Math.random()<dt*30&&particles.length<C.particleCap)particles.push({x:Math.max(p.x0,Math.min(p.x1,t.x+R.trainLength*Math.random())),y:p.floor-10,vx:t.dir*80,vy:-60,life:.3,color:'#fff0c9',size:2});}}
 const line=block.subway?.[0],tl=block.tren;trains=trains.filter(t=>t.crashed||(t.surface?!!tl&&(t.dir>0?t.x<tl[1]:t.x+R.trainLength>tl[0]):!!line&&(t.dir>0?t.x<line[1]:t.x+R.trainLength>line[0])));
 while(trains.filter(t=>t.crashed).length>R.trainWrecks)trains.splice(trains.findIndex(t=>t.crashed),1);
}
// Trains: the tunnel floor is the pit floor; a train fills the strip above it. Attacks reach a train only where it shows through a pit.
const tunnelFloor=()=>C.ground+pitDepth();
// Clipped to its line: past either end the train is out of sight, and out of reach.
function trainBox(t:Train){if(t.surface){const ln=block.tren??[-Infinity,Infinity],x0=Math.max(t.x,ln[0]);return {x:x0,y:groundAt(t.x+R.trainLength/2)-MEX3.tren.h,w:Math.max(0,Math.min(t.x+R.trainLength,ln[1])-x0),h:MEX3.tren.h-3};}
 const ln=block.subway?.[0]??[-Infinity,Infinity],x0=Math.max(t.x,ln[0]);return {x:x0,y:tunnelFloor()-44,w:Math.max(0,Math.min(t.x+R.trainLength,ln[1])-x0),h:37};}
function trainsIn(zone:{x:number,y:number,w:number,h:number}){return trains.filter(t=>{const b=trainBox(t);return !t.crashed&&b.w>0&&overlaps(zone,b)&&(t.surface||pitList().some(p=>p.x0<Math.min(zone.x+zone.w,b.x+b.w)&&p.x1>Math.max(zone.x,b.x)));});}
function hitTrain(t:Train,damage:number,ult=false){if(t.crashed||damage<=0)return;t.hp-=damage;t.flash=.12;heatUp(damage*Y.gainPerDamage);const b=trainBox(t),x=Math.max(b.x,Math.min(b.x+b.w,player.x+bodyWidth()/2));
 sparks(x,b.y+b.h/2,player.face,6,'#fff0c9');if(t.hp<=0)crashTrain(t,ult,t.surface?'TREN LIGERO DERAILED':'SUBWAY TRAIN DERAILED');}
function crashTrain(t:Train,ult:boolean,label:string){t.crashed=true;t.hp=0;wrecked++;const b=trainBox(t);if(wrecked>=R.trainWrecks)label=`${label} · LINE CLOSED`;
 for(let k=0;k<3;k++){const x=b.x+b.w*(k+.5)/3;fireball(x,b.y+b.h/2,26+k*4,true);burst(x,b.y,'#ffcf73',10);}spawnChunks(b.x+b.w/2,b.y,t.dir,'#a9b2b0',10,1.6);
 award(R.trainPoints);heatUp(R.trainHeat);shake=Math.max(shake,12);kick(t.dir*6,-3);if(!ult)freeze(.14);banner={label,side:0,life:2.2};action=label;actionTime=1.8;}
function splash(x:number,y:number,n:number){for(let k=0;k<n&&particles.length<C.particleCap;k++)particles.push({x:x+(Math.random()-.5)*24,y,vx:(Math.random()-.5)*160,vy:-(80+Math.random()*200),life:.45,color:Math.random()<.5?'#a8d8ee':'#e2f4fb',size:2+Math.floor(Math.random()*2)});}
// A thrown or sheared chunk of building lands: it smashes bridge decks and caves in the subway under it.
function heavyLanding(v:Vehicle){const a=v.x,z=v.x+v.w,cx=(a+z)/2;
 if(nests.length)crackNestsNear(cx);wharfSlam(a,z,v.y+v.h);
 for(const s of spans)if(s.alive&&s.x0<z&&s.x1>a)hitSpan(s,R.chunkDamage*mass(v),false,Math.max(s.x0,Math.min(s.x1,cx)));
 if(caveIn(cx,Math.max(R.pitMin,v.w)))shake=Math.max(shake,10);}
// A landmark's hitbox is its silhouette: when it loses floors (sheared roof, pancaked storey) its height shrinks, so its parts are
// rebuilt for the new height. Without this the old, taller hitbox kept standing in the air over the stump.
function refit(b:typeof buildings[number]){if(!b.landmark||!b.parts)return;b.parts=b.shape?shapeParts(b.shape,CITIES[cityIndex].style,b.w,b.h):clipParts(b.parts,b.h);}
// Shearing: a hard blow to a middle floor breaks the building there and throws everything above it off as one chunk.
function tryShear(b:typeof buildings[number],damage:number,at:{x:number,y:number}|undefined,ult:boolean,dir:number){
 // Crush damage from a falling tower doesn't shear (it already hits hard and can topple the next one).
 const n=b.floors.length;if(n<FL.shearMinFloors||damage<FL.shearDamage||!at||b.hpNow<=1||crushGen>=0)return false;
 const i=floorAt(b,b.base-at.y);if(i<1||i>n-3)return false;
 const fh=floorHeightOf(b),topH=Math.round((n-1-i)*fh),cut=b.base-(i+1)*fh,share=Math.min(b.hpNow-1,b.hp*(n-i)/n);
 b.hpNow-=share;creditDamage(combat,share,'player',ult);award(Math.round(b.value*10*FL.shearPoints*(n-i)/n));heatUp(FL.shearHeat);
 const p=roofOf.get(b);if(p&&!p.dead)breakRoof(p,ult);
 const wasH=b.h;b.floors.splice(i);b.h=Math.round(i*fh);b.holes=b.holes.filter(o=>o.y<b.h-4);b.jolt=F.joltSeconds;b.joltDir=dir;refit(b);
 const v=liftedBuilding(nextVehicle++,{x:b.x,w:b.w,h:topH,color:b.color,label:''});v.y=cut-topH;v.rewarded=true;
 // The top of a shaped landmark flies off still looking like what it was cut from (not a plain tower block).
 if(b.landmark&&b.shape)v.chunk={shape:b.shape,H:wasH,cut:(i+1)*fh};
 launch(v,dir*FL.shearSpeed/Math.sqrt(mass(v)),-FL.shearLift,FL.shearImpact*mass(v));v.spin=dir*FL.shearSpin;v.hits.add(b);vehicles.push(v);
 for(let x=b.x;x<b.x+b.w;x+=12)burst(x,cut,'#d8cfb2',3);spawnDebris(b.x+b.w/2,cut,dir,10,1.6);spawnSlabs(b.x+b.w/2,cut,dir,b.color,4,ult,1.4);
 shake=Math.max(shake,10);if(!ult)freeze(F.hitstopCollapse*1.4);action='SHEARED';actionTime=1.4;return true;}
// ---- Phase 5b: elevated railway ----
type Rail={x0:number,x1:number,y:number,alive:boolean,hp:number,max:number,fall:number,deck?:number,fellAt?:number};
let rails:Rail[]=[],railTrains:{x:number,dir:number}[]=[],railTimer=0;
function makeRails(b:BlockDef):Rail[]{if(!b.elevated)return [];const [a,z]=b.elevated,out:Rail[]=[];
 for(let x=a;x<z;x+=EL.pillar){const x1=Math.min(z,x+EL.pillar),y=Math.min(groundAt(x),groundAt(x1))-EL.height;for(let d=0;d<(b.elevatedDecks??1);d++)out.push({x0:x,x1,y:y-d*CK.deckGap,alive:true,hp:EL.spanHP,max:EL.spanHP,fall:0,deck:d});}return out;}
const railBox=(r:Rail)=>({x:r.x0,y:r.y,w:r.x1-r.x0,h:EL.thick});
const railAt=(x:number)=>rails.find(r=>x>=r.x0&&x<r.x1);
function hitRail(r:Rail,damage:number,ult=false,at?:number){if(!r.alive||damage<=0)return;r.hp-=damage;const x=at??(r.x0+r.x1)/2;sparks(x,r.y+6,player.face,4,'#fff0c9');heatUp(damage*Y.gainPerDamage);
 if(r.hp<=0){r.alive=false;r.fall=.001;r.fellAt=time;if(block.elevatedLook==='park')crushBuses(r.x0,r.x1);if(block.elevatedLook==='freeway'){crushUnder(r);award(CK.pancakePoints);heatUp(EL.heat*.4);shake=Math.max(shake,8);if(!pancaked){pancaked=true;banner={label:'THE FREEWAY PANCAKES',side:0,life:2.6};action='ELEVATED SPAN COLLAPSED';actionTime=1.6;}for(let x2=r.x0;x2<r.x1;x2+=40)spawnChunks(x2,r.y+6,x2<(r.x0+r.x1)/2?-1:1,'#9aa3ad',1,1.1);return;}for(let x2=r.x0;x2<r.x1;x2+=20)spawnChunks(x2,r.y+6,x2<(r.x0+r.x1)/2?-1:1,'#9aa3ad',2,1.1);award(EL.points);heatUp(EL.heat);shake=Math.max(shake,10);if(!ult)freeze(.12);banner={label:'ELEVATED LINE DOWN',side:0,life:2.2};action='ELEVATED SPAN COLLAPSED';actionTime=1.6;}}
// A train leaves the track: thrown off as a falling train prop that explodes where it lands.
function derailRail(t:{x:number,dir:number},vx:number,label:string){const v=makeProp(nextVehicle++,'train',t.x,'#e8ece8');const r=railAt(t.x+EL.trainLength/2);v.w=EL.trainLength;v.y=(r?r.y:C.ground-EL.height)-v.h;
 launch(v,vx,-120,VC.throwDamage*2);v.thrown=true;v.spin=Math.sign(vx||1)*1.5;vehicles.push(v);award(EL.trainPoints);heatUp(EL.heat);banner={label,side:0,life:2.2};action=label;actionTime=1.6;shake=Math.max(shake,8);}
function tickRails(dt:number,w:number,h:number){if(!rails.length)return;for(const r of rails)if(r.fall>0&&r.fall<1)r.fall=Math.min(1,r.fall+dt/1.3);
 const [a,z]=block.elevated!;railTimer-=dt;if(railTimer<=0&&!block.shinkansen&&block.elevatedLook!=='park'&&block.elevatedLook!=='freeway'){railTimer=EL.trainEvery;const dir=Math.random()<.5?1:-1;railTrains.push({x:dir>0?a-EL.trainLength:z,dir});}
 const top=Math.min(...rails.map(r=>r.y));
 for(const t of railTrains){t.x+=t.dir*EL.trainSpeed*dt;const nose=t.dir>0?t.x+EL.trainLength:t.x,r=railAt(nose);
  if(r&&!r.alive){derailRail(t,t.dir*EL.trainSpeed*.4,'TRAIN OFF THE BROKEN LINE');(t as any).gone=true;continue;}
  // The kaiju on the track, or standing tall enough to block it, is in the train's way.
  if(r&&nose>=player.x&&nose<=player.x+w&&player.y<r.y+EL.thick&&player.y+h>r.y-30){if(receiveHit(combat,EL.hitDamage,'environment',EL.knock,t.dir)>0){hurtFlash=MF.hurtFlash;hurtRed=true;}derailRail(t,-t.dir*120,'TRAIN SMASHED INTO THE KAIJU');(t as any).gone=true;}}
 railTrains=railTrains.filter(t=>!(t as any).gone&&t.x+EL.trainLength>a-200&&t.x<z+200);void top;void h;}
// The transit center's roof: a long park on top of the elevated deck (same spans, same collapse).
function drawParkSpan(r:Rail,a:number,z:number){rect(a,r.y,z-a,EL.thick,'#8e9490');rect(a,r.y+EL.thick-3,z-a,3,'#6a706c');rect(a,r.y-5,z-a,6,'#5f8f4a');rect(a,r.y-5,z-a,2,'#7db35f');
 for(let x=a+24;x<z-10;x+=84){const hh=26+(Math.round(x*7)%5)*3;rect(x,r.y-5-hh,3,hh,'#5a4a3a');ctx.fillStyle=Math.round(x/84)%2?'#4a7a3e':'#5e9448';ctx.beginPath();ctx.arc(x+1,r.y-5-hh,13,0,Math.PI*2);ctx.fill();}
 for(let x=a+62;x<z-10;x+=120){rect(x,r.y-12,16,3,'#7a6a52');rect(x+1,r.y-9,2,4,'#5a4a3a');rect(x+13,r.y-9,2,4,'#5a4a3a');}
 if(r.hp<r.max*.5)for(let x=a+20;x<z-20;x+=46)poly([[x,r.y],[x+6,r.y+EL.thick],[x+2,r.y+EL.thick],[x-3,r.y+2]],'#3e464d');}
// The freeway: a concrete deck with a barrier either side, lane lines and a stream of stopped traffic; the upper deck is a lighter slab.
function drawFreewaySpan(r:Rail,a:number,z:number){const up=(r.deck??0)>0;rect(a,r.y,z-a,EL.thick,up?'#a9aeb0':'#8f9598');rect(a,r.y+EL.thick-3,z-a,3,'#5f666a');rect(a,r.y-6,z-a,6,'#c3c7c6');rect(a,r.y-1,z-a,1,'#6a7074');
 for(let x=a+10;x<z-10;x+=26)rect(x,r.y+4,12,2,'#e8e3c9');
 const cols=['#b9473b','#3c4a5c','#d8d0b8','#4b5d4f','#8e9aa3'];for(let x=a+14,i=0;x<z-40;x+=62,i++)if((Math.round((r.x0+x-a)/62)+(r.deck??0))%3){rect(x,r.y-16,34,10,cols[(i+(r.deck??0))%cols.length]);rect(x+7,r.y-21,18,6,'#2c3a46');}
 if(r.hp<r.max*.5)for(let x=a+20;x<z-20;x+=46)poly([[x,r.y],[x+6,r.y+EL.thick],[x+2,r.y+EL.thick],[x-3,r.y+2]],'#3e464d');}
function drawRails(){if(!rails.length)return;const top=rails[0].y;
 for(const r of rails){const a=r.x0-camera,z=r.x1-camera;if(z<-40||a>viewW()+40)continue;
  // Pillars at each end of a span (shared), T-headed, down to the street.
  for(const px of [r.x0]){const sx=px-camera;rect(sx-7,r.y+EL.thick,14,groundAt(px)-r.y-EL.thick,'#8c959e');rect(sx-18,r.y+EL.thick,36,8,'#7d868f');}
  if(r.alive&&block.elevatedLook==='park')drawParkSpan(r,a,z);
  else if(r.alive&&block.elevatedLook==='freeway')drawFreewaySpan(r,a,z);
  else if(r.alive){rect(a,r.y,z-a,EL.thick,'#a7b0b8');rect(a,r.y,z-a,3,'#c9d0d6');rect(a,r.y-4,z-a,2,'#5d666e');for(let x=a;x<z;x+=10)rect(x,r.y-6,1,6,'#5d666e');if(r.hp<r.max*.5)for(let x=a+20;x<z-20;x+=46)poly([[x,r.y],[x+6,r.y+EL.thick],[x+2,r.y+EL.thick],[x-3,r.y+2]],'#3e464d');}
  else if(r.fall<1){ctx.save();ctx.translate(a,r.y+r.fall*80);ctx.rotate(Math.min(1,r.fall*1.5)*.7);ctx.globalAlpha=1-Math.max(0,r.fall-.6)*2.5;rect(0,0,z-a,EL.thick,'#a7b0b8');ctx.restore();ctx.globalAlpha=1;}}
 {const last=rails[rails.length-1];const sx=last.x1-camera;rect(sx-7,last.y+EL.thick,14,groundAt(last.x1)-last.y-EL.thick,'#8c959e');}
 for(const t of railTrains){const x0=t.x-camera;if(x0+EL.trainLength<-20||x0>viewW()+20)continue;const r=railAt(t.x+EL.trainLength/2),y=(r?r.y:top)-32,car=EL.trainLength/3;
  for(let k=0;k<3;k++){const cx=x0+k*car;rect(cx+2,y,car-4,30,'#e8ece8');rect(cx+2,y+18,car-4,4,'#3f9a4f');for(let wx=cx+8;wx<cx+car-12;wx+=16)rect(wx,y+6,10,8,'#2c3a46');}
  const nose=t.dir>0?x0+EL.trainLength:x0;rect(nose-(t.dir>0?4:0),y+20,4,5,'#fff4c0');}}
// ---- Ramps: the build-up to a raised deck (SF) ----
// A walkable slope climbing from the street to an elevated deck (the roof park, the freeway) or to the upper deck of a bridge, so a raised
// road has a beginning and an end instead of hanging in the air. Landing and walking follow its surface; it is scenery otherwise.
type Slope={x0:number,y0:number,x1:number,y1:number,look:'park'|'freeway'|'bridge'|'girder'|'arch',lift:number,hp:number,max:number,alive:boolean,fall:number};
let slopes:Slope[]=[];
const slopeY=(s:Slope,x:number)=>s.y0+(s.y1-s.y0)*Math.max(0,Math.min(1,(x-s.x0)/(s.x1-s.x0)));
const slopeBox=(s:Slope)=>({x:s.x0,y:Math.min(s.y0,s.y1),w:s.x1-s.x0,h:EL.thick+Math.abs(s.y1-s.y0)});
// A ramp is built of short sections (about half a span each) that break one at a time, like the deck they lead to.
function addRamp(x0:number,y0:number,x1:number,y1:number,look:Slope['look'],lift:number){const n=Math.max(1,Math.round(Math.abs(x1-x0)/(EL.pillar*.5)));
 for(let k=0;k<n;k++){const a=x0+(x1-x0)*k/n,b=x0+(x1-x0)*(k+1)/n,f=(x:number)=>y0+(y1-y0)*(x-x0)/(x1-x0);slopes.push({x0:Math.min(a,b),y0:a<b?f(a):f(b),x1:Math.max(a,b),y1:a<b?f(b):f(a),look,lift,hp:EL.spanHP,max:EL.spanHP,alive:true,fall:0});}}
function hitSlope(s:Slope,damage:number,ult=false,at?:number){if(!s.alive||damage<=0||s.look==='arch')return;s.hp-=damage;const x=at??(s.x0+s.x1)/2,y=slopeY(s,x);sparks(x,y+6,player.face,4,'#fff0c9');heatUp(damage*Y.gainPerDamage);
 if(s.hp<=0){s.alive=false;s.fall=.001;for(let x2=s.x0;x2<s.x1;x2+=24)spawnChunks(x2,slopeY(s,x2)+6,x2<(s.x0+s.x1)/2?-1:1,'#9aa3ad',2,1.1);award(Math.round(EL.points*.2));heatUp(EL.heat*.3);shake=Math.max(shake,7);if(!ult)freeze(.08);
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&u.x<s.x1&&u.x+u.w>s.x0&&u.y+u.h<=slopeY(s,u.x+u.w/2)+8)hitUnit(military,u,CK.crushDamage,'player',CK.crushKnock,Math.sign(u.x+u.w/2-(s.x0+s.x1)/2)||1,ult,'crush');}}
function tickSlopes(dt:number){for(const s of slopes)if(s.fall>0&&s.fall<1)s.fall=Math.min(1,s.fall+dt/1.3);}
function setupSlopes(){slopes=[];const len=block.approach;
 if(len&&rails.length&&block.elevated&&(block.elevatedLook==='park'||block.elevatedLook==='freeway')){const [a,z]=block.elevated,look=block.elevatedLook;
  // Every deck gets its own ramp (a double-deck freeway: the upper one is longer, as it climbs higher, and rises beside the lower).
  for(const deck of [...new Set(rails.map(r=>r.deck??0))].sort((p,q)=>p-q)){const at=(x:number)=>rails.find(r=>(r.deck??0)===deck&&x>=r.x0&&x<=r.x1+.5)!,first=at(a),last=at(z-1),lift=deck,k=1+deck*.8,L=Math.round(len*k);
   addRamp(a-L,groundAt(a-L),a,first.y,look,lift);addRamp(z,last.y,z+L,groundAt(z+L),look,lift);}}
 // The upper bridge deck: a long approach from the west, climbing from the street to the top of the first tower.
 for(const o of upperPlat)if(block.deckApproach){const x1=o.b.x,x0=Math.max(40,x1-block.deckApproach);addRamp(x0,groundAt(x0),x1,o.p.y,'bridge',0);}}
function drawSlopes(){for(const s of slopes){const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;
  // The Harbour Bridge's arch: a grey steel truss, two chords with diagonal bracing (never falls, no pillars: the hangers hold the deck from it).
  if(s.look==='arch'){const d=26;ctx.strokeStyle='#6f787b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a,s.y0);ctx.lineTo(z,s.y1);ctx.moveTo(a,s.y0+d);ctx.lineTo(z,s.y1+d);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='#5a6366';ctx.beginPath();for(let xx=a;xx<z;xx+=18){const t=(xx-a)/Math.max(1,z-a),yy=s.y0+(s.y1-s.y0)*t;ctx.moveTo(xx,yy);ctx.lineTo(Math.min(z,xx+18),yy+d);}ctx.stroke();ctx.lineWidth=1;continue;}if(!s.alive&&s.fall>=1)continue;const th=EL.thick,up=s.lift>0;
  const col=s.look==='girder'?'#6d4f36':s.look==='park'?'#8e9490':s.look==='bridge'?'#7d8588':up?'#a9aeb0':'#8f9598';
  // Pillars first (under the deck), shorter toward the foot of the ramp; a broken section drops away.
  if(s.alive){const sx=s.x1-camera,top=s.y1+th;rect(sx-5,top,10,groundAt(s.x1)-top,'#8c959e');}
  ctx.save();if(!s.alive){ctx.translate(a,s.y0+s.fall*80);ctx.rotate(Math.min(1,s.fall*1.5)*.7);ctx.translate(-a,-s.y0);ctx.globalAlpha=1-Math.max(0,s.fall-.6)*2.5;}
  const y0=s.y0,y1=s.y1;poly([[a,y0],[z,y1],[z,y1+th],[a,y0+th]],col);
  if(s.look==='girder'){const g=groundAt((s.x0+s.x1)/2);for(let xx=a;xx<z;xx+=22){const yy=y0+(y1-y0)*(xx-a)/Math.max(1,z-a);if(g-yy>8){ctx.strokeStyle='#4a3524';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx,yy+th);ctx.lineTo(xx+11,g);ctx.moveTo(xx+22,yy+th);ctx.lineTo(xx+11,g);ctx.stroke();}}}
  ctx.strokeStyle=s.look==='girder'?'#9a7550':s.look==='park'?'#5f8f4a':'#c3c7c6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(a,y0-2);ctx.lineTo(z,y1-2);ctx.stroke();ctx.lineWidth=1;
  if(s.look!=='park'&&s.look!=='girder'){ctx.strokeStyle='#e8e3c9';ctx.lineWidth=2;ctx.setLineDash([12,14]);ctx.beginPath();ctx.moveTo(a,y0+4);ctx.lineTo(z,y1+4);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;}
  ctx.restore();}}
// Cover from above: a standing deck (an elevated span, a ramp, the upper bridge deck) stops what comes down on it from the air, so
// the street under a raised road is out of reach of bombs, rockets and strafing runs. Returns the surface y a shot crossed, or null.
function coverAt(x:number,oy:number,y:number){let hit:number|null=null;const take=(sy:number)=>{if(oy<=sy+2&&y>=sy&&(hit===null||sy<hit))hit=sy;};
 for(const r of rails)if(r.alive&&x>=r.x0&&x<r.x1)take(r.y);
 for(const s of slopes)if(s.alive&&x>=s.x0&&x<=s.x1)take(slopeY(s,x));
 for(const o of upperPlat)if(o.p.alive&&x>=o.p.x0&&x<o.p.x1)take(o.p.y);
 return hit;}
// ---- Phase 5b: tunnels ----
// Stage 3 bursts walk-through tunnels in buildings tall enough to fit it by shoulder-barging them at street level (a charged heavy
// shears instead).
let tunnels=new Set<object>();
function canTunnel(b:typeof buildings[number]){return combat.stage>=3&&b.hpNow>0&&b.kind!=='tiny'&&!b.role&&b.h>=TN.minHeight*bodyHeight();}
function punchThrough(b:typeof buildings[number]){if(tunnels.has(b)||!canTunnel(b))return;tunnels.add(b);award(TN.points);heatUp(TN.heat);spawnDebris(b.x+b.w/2,b.base-bodyHeight()*.5,player.face,14,1.6);shake=Math.max(shake,8);action='PUNCHED THROUGH';actionTime=1.2;}
const walkThrough=(b:typeof buildings[number])=>tunnels.has(b)&&combat.stage>=3&&b.hpNow>0;
// ---- Phase 5b: city response, water mains ----
let alert=0,bombQueue:{t:number,x:number}[]=[],bombTimer=0,reinforced=new Set<object>(),geysers:{x:number,t:number,tick:number,fire?:boolean}[]=[];
function tickResponse(dt:number){if(session==='drill'||block.kind==='boss')return;const d=destruction(buildings),top=Math.min(block.response??3,blockIndex>=RS.airStrikeFrom?3:2);
 while(alert<top&&d>=RS.thresholds[alert]){alert++;escalate(alert);}
 if(alert>=3){bombTimer-=dt;if(bombTimer<=0){bombTimer=RS.bombEvery;airStrike();}}
 for(const q of bombQueue){q.t-=dt;if(q.t<=0){q.t=Infinity;callStrike(military,{face:1,id:-1} as Unit,Math.max(40,Math.min(worldWidth-40,q.x)));}}bombQueue=bombQueue.filter(q=>q.t!==Infinity);}
function escalate(stage:number){const label=RS.labels[stage-1];banner={label:`CITY RESPONSE · ${label}`,side:0,life:2.8};shake=Math.max(shake,4);
 if(stage===1){for(const c of population.civilians)c.panicked=true;const cx=player.x+bodyWidth()/2;
  for(const side of [-1,1])for(let k=0;k<RS.roadblocks;k++){const x=cx+side*(RS.roadblockOffset+k*60);if(x<40||x>worldWidth-80||submerged(x))continue;const v=makeProp(nextVehicle++,'barrier',x,'#8d8f86');v.state='parked';v.rewarded=false;v.y=groundAt(x+v.w/2)-v.h;v.lane=(k%2) as 0|1;vehicles.push(v);}
  action='EVACUATION · ROADBLOCKS UP';actionTime=2;}
 if(stage===2){if(military.tier<RS.martialTop)military.tier++;for(const b of buildings)if(b.hpNow>0&&b.kind!=='tiny'&&!b.role){b.hp*=RS.reinforce;b.hpNow*=RS.reinforce;reinforced.add(b);}action='MARTIAL LAW · BUILDINGS REINFORCED';actionTime=2;}
 if(stage===3){bombTimer=1.5;action='AIR STRIKE INBOUND';actionTime=2;}}
// A bombing run: marked strikes walk across the kaiju's position, west to east or east to west.
function airStrike(){const cx=player.x+bodyWidth()/2,dir=Math.random()<.5?1:-1,start=cx-dir*RS.bombGap*(RS.bombs-1)/2;
 for(let k=0;k<RS.bombs;k++)bombQueue.push({t:k*RS.bombStep,x:start+dir*k*RS.bombGap});banner={label:'BOMBING RUN · MOVE!',side:0,life:2};}
// Water mains: a hydrant knocked over bursts into a geyser that washes the street.
function burstMain(b:typeof buildings[number]){const x=b.x+b.w/2;if(block.gas){burstGas(x);return;}geysers.push({x,t:MN.seconds,tick:0});award(MN.points);heatUp(MN.heat);douse(x,MN.radius);
 for(const q of pools)if(q.fire&&Math.abs(q.x+q.w/2-x)<MN.radius*1.2)q.life=0;action='WATER MAIN BURST';actionTime=1.2;}
function tickMains(dt:number){for(const g of geysers){g.t-=dt;g.tick-=dt;if(g.fire){tickGas(g);continue;}
  if(particles.length<C.particleCap)for(let n=0;n<5;n++)particles.push({x:g.x+(Math.random()-.5)*16,y:groundAt(g.x)-10,vx:(Math.random()-.5)*180,vy:-(260+Math.random()*260)*Math.min(1,g.t),life:.7,color:Math.random()<.5?'#a8d8ee':'#e2f4fb',size:2+Math.floor(Math.random()*2)});
  if(g.tick<=0){g.tick=MN.tick;for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&Math.abs(u.x+u.w/2-g.x)<MN.radius){hitUnit(military,u,MN.damage,'player',MN.knockback,Math.sign(u.x+u.w/2-g.x)||1,true,'blast');u.stun=Math.max(u.stun,MN.stun);}
   for(const v of vehicles)if(loose(v)&&v.pole===undefined&&Math.abs(v.x+v.w/2-g.x)<MN.radius*.7&&!(v.calm>0)){puntVehicle(v,10,Math.sign(v.x+v.w/2-g.x)||1,true,.6);v.calm=2;}douse(g.x,MN.radius);}}
 geysers=geysers.filter(g=>g.t>0);}
function drawGeysers(){for(const g of geysers){const x=g.x-camera,base=groundAt(g.x),k=Math.min(1,g.t),hh=((g.fire?GS.height:140)+30*Math.sin(time*13))*k;if(g.fire){ctx.globalAlpha=.85;poly([[x-12,base],[x-7+Math.sin(time*17)*4,base-hh],[x+7+Math.sin(time*15)*4,base-hh*.95],[x+12,base]],'#e8571c');poly([[x-6,base],[x-2,base-hh*.8],[x+3,base-hh*.78],[x+6,base]],'#ffb83b');poly([[x-3,base],[x,base-hh*.5],[x+3,base]],'#fff1a8');rect(x-GS.radius*k*.6,base-5,GS.radius*1.2*k,5,'#ff8a1f');ctx.globalAlpha=1;continue;}ctx.globalAlpha=.75;
 poly([[x-10,base],[x-5,base-hh],[x+5,base-hh],[x+10,base]],'#a8d8ee');poly([[x-4,base],[x-2,base-hh*.9],[x+2,base-hh*.9],[x+4,base]],'#e2f4fb');rect(x-MN.radius*k,base-6,MN.radius*2*k,6,'#8fc6e0');ctx.globalAlpha=1;}}
// ---- NYC Act 1: steam vents (SoHo and Canal Street) ----
// A manhole puffs harmlessly now and then; a slam or pound near it bursts it into a steam jet that scalds troops, launches cars and blinds
// helicopters in the column. Steam is not fire: nothing here ever sets a building alight (the launched cars do not burn).
type Vent={x:number,state:'idle'|'puff'|'burst'|'spent',t:number,next:number,tick:number,auto:boolean,hk:number,rk:number};
let vents:Vent[]=[],ventBlinded=0,ventScalded=0;
// Geysers (a level's `ventsAuto`, src/config.ts STEAM.geyser): the same vents at full strength, bursting on their own after a warning puff.
function setupVents(){const G=ST.geyser,auto=!!block.ventsAuto;vents=(block.vents??[]).map((x,i)=>({x,state:'idle' as const,t:0,next:auto?G.first+i*G.stagger:ST.first+i*ST.stagger,tick:0,auto,hk:auto?G.height:1,rk:auto?G.radius:1}));ventBlinded=0;ventScalded=0;}
function strikeVents(cx:number,ult=false){for(const v of vents)if((v.state==='idle'||v.state==='puff')&&Math.abs(v.x-cx)<=(ult?ST.ultReach:ST.reach))burstVent(v);}
function burstVent(v:Vent,byItself=false){v.state='burst';v.t=v.auto?ST.geyser.seconds:ST.seconds;v.tick=0;
 if(!byItself){award(ST.points);heatUp(ST.heat);shake=Math.max(shake,6);action=v.auto?'GEYSER SET OFF':'STEAM VENT BURST';actionTime=1.2;}
 else if(Math.abs(v.x-(player.x+bodyWidth()/2))<viewW()*.7)shake=Math.max(shake,3);}
function scaldAround(v:Vent){
 for(const u of military.units){if(u.hp<=0)continue;const mid=u.x+u.w/2,d=Math.abs(mid-v.x);
  if(UNITS[u.type].air){if(u.type==='helicopter'&&d<ST.radius*v.rk*.7&&u.y+u.h>groundAt(v.x)-ST.height*v.hk){u.windup=0;u.pending=null;u.burst=0;u.stun=Math.max(u.stun,ST.blind);ventBlinded++;}continue;}
  if(NAVAL_UNITS.has(u.type)||d>=ST.radius*v.rk)continue;hitUnit(military,u,ST.damage*(v.auto?ST.geyser.damage:1),'player',ST.knockback,Math.sign(mid-v.x)||1,true,'blast');u.stun=Math.max(u.stun,ST.stun);ventScalded++;}
 for(const o of vehicles)if(loose(o)&&o.pole===undefined&&!(o.calm>0)&&Math.abs(o.x+o.w/2-v.x)<ST.carRadius*v.rk){puntVehicle(o,ST.carDamage*(v.auto?ST.geyser.damage:1),Math.sign(o.x+o.w/2-v.x)||1,true,ST.carLift*(v.auto?ST.geyser.carLift:1));o.burn=0;}}
function tickVents(dt:number){for(const v of vents){
  if(v.state==='idle'){v.next-=dt;if(v.next<=0){v.state='puff';v.t=v.auto?ST.geyser.warn:ST.puff;}}
  else if(v.state==='puff'){v.t-=dt;steamJet(v,v.auto?.6:.35);if(v.t<=0){if(v.auto)burstVent(v,true);else{v.state='idle';v.next=ST.every;}}}
  else if(v.state==='burst'){v.t-=dt;v.tick-=dt;steamJet(v,1);if(v.tick<=0){v.tick=ST.tick;scaldAround(v);}if(v.t<=0){if(v.auto){v.state='idle';v.next=ST.geyser.every;}else{v.state='spent';v.t=ST.rearm;}}}
  else{v.t-=dt;if(v.t<=0){v.state='idle';v.next=ST.every*.5;}}}}
function steamJet(v:Vent,k:number){if(Math.abs(v.x-(camera+viewW()/2))>viewW()||particles.length>=C.particleCap)return;
 for(let n=0;n<(k>.5?4:1);n++)particles.push({x:v.x+(Math.random()-.5)*14,y:groundAt(v.x)-6,vx:(Math.random()-.5)*70*k,vy:-(200+Math.random()*260)*k*(ST.height*v.hk/320),life:(.5+.5*k)*Math.sqrt(v.hk),color:Math.random()<.5?'#eef3f4':'#c4d0d4',size:2+Math.floor(Math.random()*3)});}
function drawVents(){for(const v of vents){const x=v.x-camera;if(x<-200||x>viewW()+200)continue;const base=groundAt(v.x),hot=v.state==='burst';
  // The manhole cover: a flat iron disc in the street, glowing at the rim before it blows.
  ctx.fillStyle='#2b2f31';ctx.beginPath();ctx.ellipse(x,base+1,15,3.4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=v.state==='spent'?'#4a4f50':'#5c6466';ctx.beginPath();ctx.ellipse(x,base,12,2.6,0,0,Math.PI*2);ctx.fill();
  for(let k=-3;k<=3;k++)rect(x+k*3.4,base-1,1,2,'#3a4042');
  if(v.state==='idle'&&v.next<.8){ctx.globalAlpha=.5;rect(x-10,base-3,20,2,'#eef3f4');ctx.globalAlpha=1;}
  if(v.state==='puff'||hot){const R_=ST.radius*v.rk,k=hot?Math.min(1,v.t/.6):Math.min(1,v.t/.5)*.4,hh=(hot?ST.height*v.hk:ST.height*v.hk*.28)*Math.min(1,k+.15)*(.92+.08*Math.sin(time*13));
   ctx.globalAlpha=hot?.7:.45;poly([[x-8,base],[x-R_*.28*(hot?1:.4),base-hh*.55],[x-R_*.2,base-hh],[x+R_*.22,base-hh*.97],[x+R_*.3*(hot?1:.4),base-hh*.5],[x+8,base]],'#e6eef0');
   ctx.globalAlpha=hot?.55:.3;poly([[x-4,base],[x-R_*.12,base-hh*.7],[x,base-hh*.95],[x+R_*.12,base-hh*.7],[x+4,base]],'#ffffff');
   for(let n=0;n<4;n++){const t=((time*1.6+n/4+v.x*.013)%1);ctx.globalAlpha=(hot?.5:.3)*(1-t);ctx.fillStyle='#dfe8ea';ctx.beginPath();ctx.arc(x+Math.sin(t*5+n*2)*R_*.2,base-hh*t,(8+t*(hot?26:12))*Math.sqrt(v.rk),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}}}
// ---- Mexico City Act 1 (MEX rework card 3): the pit start, the flagpole, tarp runs and acid seeps. docs/MEX_REWORK.md ----
// Templo Mayor: the kaiju spawns in the excavation (a dip in the level's ground, `block.pit`); climbing or walking out of it (feet back at street level) makes Popocatépetl puff once.
let pitOut=true,pitPuffs=0;
function setupMex1(){pitOut=!block.pit;pitPuffs=0;
 // The rubble ramp up to the platform's foot (a heap on the pit floor: flat top against the platform, `short` px lower than its roof).
 if(block.pit){const P=block.pit,h=P.slabH-Math.round(P.short*C.cityScale),side=P.ramp,x0=P.slabX-60-side,x1=P.slabX+60+side;addMound(x0,x1,h,side/(x1-x0));}
poleHinted=false;poleCool=0;poleSwung=0;poleThrown=0;poleStops=0;poleExtra=0;tarpBridges=0;}
function tickMex1(dt:number){poleCool=Math.max(0,poleCool-dt);
 if(!pitOut&&block.pit&&player.y+bodyHeight()<=C.ground+block.pit.floor-block.pit.slabH+4){pitOut=true;pitPuffs++;volcanoPuff();action='OUT OF THE PIT';actionTime=1.6;}
 if(!poleHinted&&!held&&!banner){const v=vehicles.find(o=>o.kind==='pole'&&o.state==='parked');if(v&&Math.abs(v.x+v.w/2-(player.x+bodyWidth()/2))<FLAG.hintReach*3){poleHinted=true;banner={label:'GRAB · THE FLAGPOLE',side:0,life:2.4};}}}
// The Zócalo's flagpole (src/config.ts FLAG): a heavy grabbable prop of kind `pole`, never loose. Held, J or K swings it (extra reach and damage); H throws it flat like a spear.
let poleHinted=false,poleCool=0,poleSwung=0,poleThrown=0,poleStops=0,poleExtra=0;
function swingPole(){if(!held||held.kind!=='pole'||!canAct(combat)||combat.charging||poleCool>0||combat.cooldown>0)return;
 poleCool=FLAG.cooldown;combat.cooldown=Math.max(combat.cooldown,FLAG.cooldown*.6);poleExtra=FLAG.reach;poleSwung++;
 performStrike({kind:'light',damage:C.lightDamage*FLAG.damage*damageMultiplier(combat),knockback:FLAG.knock,combo:2,charge:0});poleExtra=0;
 shake=Math.max(shake,5);action='FLAGPOLE SWING';actionTime=.6;}
// Tarp runs (src/config.ts TARP): buildings sharing a `tarp` id are one canopy. A burning stall exposes the nearest stall of its run on either side (within TARP.gap)
// TARP.spread x harder than the ordinary spread. Called from tickFire's spread step.
let tarpBridges=0;
function tarpSpread(b:typeof buildings[number],heat:number,rain:boolean){if(b.tarp===undefined)return;
 for(const t of buildings)if(t!==b&&t.tarp===b.tarp&&t.hpNow>0&&!t.lifted&&!blazes.has(t)){const gap=Math.max(t.x-(b.x+b.w),b.x-(t.x+t.w));if(gap<TARP.gap){expose(t,FI.spreadChance*heat*TARP.spread*(rain?.5:1));tarpBridges++;}}}
// Acid seeps (src/config.ts ACID, a level's `seeps`): a storm drain with a green puddle. A slam or pound near it bursts it into a spray that burns troops, wears cars into wrecks and
// eats the base of the buildings beside it; it leaves a puddle that keeps doing the same. Built like the steam vents. Acid is not fire and never hurts the player.
// `auto` (card 6: a level's `seepsAuto`) makes a seep burst on its own after a warning; every seep is built with auto:false until then.
type Seep={x:number,state:'idle'|'warn'|'burst'|'spent',t:number,next:number,tick:number,ptick:number,puddle:number,auto:boolean,dk:number,rk:number};
let seeps:Seep[]=[],seepBurned=0,seepWrecked=0,seepEaten=0,seepBursts=0;const seepWear=new WeakMap<Vehicle,number>();
function setupSeeps(){const A=ACID.auto,auto=!!block.seepsAuto;seeps=(block.seeps??[]).map((x,i)=>({x,state:'idle' as const,t:0,next:auto?A.first+i*A.stagger:ACID.first+i*ACID.stagger,tick:0,ptick:0,puddle:0,auto,dk:auto?A.damage:1,rk:auto?A.radius:1}));seepBurned=0;seepWrecked=0;seepEaten=0;seepBursts=0;}
function strikeSeeps(cx:number,ult=false){for(const v of seeps)if((v.state==='idle'||v.state==='warn')&&Math.abs(v.x-cx)<=(ult?ACID.ultTrigger:ACID.trigger))burstSeep(v);}
function burstSeep(v:Seep,byItself=false){if(block.domeSeep!==undefined&&seeps[block.domeSeep]===v)dropDome();v.state='burst';v.t=ACID.seconds;v.tick=0;v.puddle=ACID.puddleSeconds;seepBursts++;
 if(!byItself){award(ACID.points);heatUp(ACID.heat);shake=Math.max(shake,5);action='ACID SEEP BURST';actionTime=1.2;}
 else if(Math.abs(v.x-(player.x+bodyWidth()/2))<viewW()*.7)shake=Math.max(shake,3);}
// One round of acid on everything within `half` px of x: troops burn and corrode, loose cars wear (a wreck at ACID.carHP), the base of any building within ACID.baseReach is eaten.
function acidAround(x:number,half:number,k:number){
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type))continue;const mid=u.x+u.w/2;if(Math.abs(mid-x)>=half)continue;
  hitUnit(military,u,ACID.damage*k,'player',ACID.knockback,Math.sign(mid-x)||1,true,'blast');u.stun=Math.max(u.stun,ACID.stun);corrode(u,ACID.tick,true);seepBurned++;}
 for(const o of vehicles){if(!loose(o)||o.state==='flat'||Math.abs(o.x+o.w/2-x)>=Math.max(half,ACID.carRadius*.6))continue;const w=(seepWear.get(o)??0)+ACID.carWear*k;seepWear.set(o,w);
  if(particles.length<C.particleCap)particles.push({x:o.x+Math.random()*o.w,y:o.y+o.h*.5,vx:(Math.random()-.5)*20,vy:-30,life:.4,color:'#c8f03a',size:2});
  if(w>=ACID.carHP){o.color='#6f7a3a';flattenVehicle(o,false);seepWrecked++;}}
 for(const b of buildings){if(b.hpNow<=0||b.kind==='tiny'||b.role||b.topple||b.lifted)continue;if(!(b.x<x+ACID.baseReach&&b.x+b.w>x-ACID.baseReach))continue;
  acidly(()=>hit(b,ACID.baseDamage*k,true,Math.sign(b.x+b.w/2-x)||1,{x:Math.max(b.x+6,Math.min(b.x+b.w-6,x)),y:b.base-8},true));corrode(b,ACID.tick,true);seepEaten++;}}
function tickSeeps(dt:number){const A=ACID.auto;for(const v of seeps){
  if(v.state==='idle'){if(v.auto){v.next-=dt;if(v.next<=0){v.state='warn';v.t=A.warn;}}}
  else if(v.state==='warn'){v.t-=dt;if(v.t<=0)burstSeep(v,true);}
  else if(v.state==='burst'){v.t-=dt;v.tick-=dt;if(v.tick<=0){v.tick=ACID.tick;acidAround(v.x,ACID.radius*v.rk,v.dk);}if(v.t<=0){if(v.auto){v.state='idle';v.next=A.every;}else{v.state='spent';v.t=ACID.rearm;}}}
  else{v.t-=dt;if(v.t<=0){v.state='idle';v.next=ACID.stagger;}}
  if(v.puddle>0){v.puddle-=dt;v.ptick-=dt;if(v.ptick<=0){v.ptick=ACID.tick;if(v.state!=='burst')acidAround(v.x,ACID.puddleW/2,ACID.puddleDamage/ACID.damage);}}
  if(particles.length<C.particleCap&&Math.abs(v.x-(camera+viewW()/2))<viewW()){
   if(v.state==='burst')for(let n=0;n<4;n++)particles.push({x:v.x+(Math.random()-.5)*12,y:groundAt(v.x)-6,vx:(Math.random()-.5)*160*v.rk,vy:-(180+Math.random()*260)*(ACID.height*(v.state==='burst'?1:.3)/200),life:.5+Math.random()*.5,color:Math.random()<.5?'#c8f03a':'#7fa61e',size:2+Math.floor(Math.random()*3)});
   else if(Math.random()<dt*(v.state==='warn'?14:2.5))particles.push({x:v.x+(Math.random()-.5)*24,y:groundAt(v.x)-3,vx:(Math.random()-.5)*8,vy:-(15+Math.random()*25),life:.5,color:'#e6ff8a',size:2});}}}
// Volcanic ground (a level's `rock`, src/config.ts ROCK): the street over each range is dark broken lava rock, with slabs standing proud of it and cracks between them.
// ---- Xochimilco art (MEX rework card 8) ----
// Chinampa ground: dark wet farmland with furrows and young shoots; the front strip is the mud lapping round the kaiju's ankles.
function drawSoft(){for(const [a,z] of block.soft??[]){const x0=Math.max(a,camera-24),x1=Math.min(z,camera+viewW()+24);if(x1<=x0)continue;
  ctx.fillStyle='#4a3a26';ctx.beginPath();ctx.moveTo(x0-camera,groundAt(x0)-1);for(let x=Math.ceil(x0/8)*8;x<=x1;x+=8)ctx.lineTo(x-camera,groundAt(x)-3+((x*7)%3));ctx.lineTo(x1-camera,groundAt(x1)+60);ctx.lineTo(x0-camera,groundAt(x0)+60);ctx.closePath();ctx.fill();
  for(let x=Math.ceil(x0/22)*22;x<x1;x+=22){const y=groundAt(x);rect(x-camera,y+5+((x*5)%9),14,2,'#2b2116');if((x/22|0)%3===0){rect(x-camera+3,y-8,2,8,'#5f8a4f');rect(x-camera+7,y-11,2,11,'#6c9556');}}}}
function drawSoftFront(){if(!softFeet())return;const w=bodyWidth(),fx=player.x+w/2-camera,y=groundAt(player.x+w/2),k=XOCHI.soft.sink;
 ctx.globalAlpha=.85;rect(fx-w*.55,y-k,w*1.1,k+4,'#4a3a26');ctx.globalAlpha=1;for(let n=-2;n<=2;n++)rect(fx+n*w*.2+Math.sin(time*3+n)*3,y-k-1,10,2,'#6b5638');}
// Ash floats on the canals: grey flecks on the surface, drifting with the current.
function drawAshWater(){if(!block.ashWater)return;const A=XOCHI.ash,drift=(block.current?.[1]??0)*A.drift,step=100/A.density;
 for(const [a,z,y] of waterSpans()){const len=z-a,n=Math.floor(len/step),off=((time*drift)%len+len)%len;
  for(let i=0;i<n;i++){const wx=a+((i*step*1.37+off)%len),sx=wx-camera;if(sx<-12||sx>viewW()+12)continue;ctx.globalAlpha=.7;rect(sx,y-1+Math.sin(time*2+i)*.8,A.size*(1+(i%3)*.5),2,i%2?'#9a9d9b':'#7d807f');}ctx.globalAlpha=1;}}
function drawAxolotls(){for(const l of lions){if(!l.axo||l.state==='gone')continue;const x=l.x-camera;if(x<-30||x>viewW()+30)continue;const flee=l.state==='flee',dir=l.vx<0?-1:l.vx>0?1:(Math.floor(l.x)%2?1:-1),sw=Math.sin(l.t*(flee?18:3))*(flee?2.5:1);
 ctx.save();ctx.translate(x,l.y);ctx.scale(dir,1);ctx.globalAlpha=.94;ctx.fillStyle='#f0a8b8';ctx.beginPath();ctx.ellipse(0,0,9,3.6,0,0,Math.PI*2);ctx.fill();poly([[-8,0],[-18,sw-2],[-18,sw+3],[-7,3]],'#e890a6');ctx.beginPath();ctx.ellipse(9,-1,4,3.2,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#d95f86';ctx.lineWidth=1.2;for(const g of [-1,0,1]){ctx.beginPath();ctx.moveTo(7,-2);ctx.lineTo(4+g*2,-7-Math.abs(g));ctx.stroke();}rect(11,-2,1,1,'#222');rect(-3,2,3,2,'#e890a6');rect(3,2,3,2,'#e890a6');ctx.restore();}}
// A trajinera: a flat painted hull, a floral arch over the middle, the crowd aboard; food boats carry a stove and its smoke, mariachi boats the band. Burnt out it is a black hull.
function drawTrajinera(v:Vehicle,L:number,T:number,w:number,h:number){
 const ch=!!v.charred,hull=ch?'#2e2925':'#3f6f9a',trim=ch?'#3a332d':v.color;
 if(v.variant==='junk'){drawJunk(v,L,T,w,h,ch);return;}
 if(v.variant==='ferry'){drawFerry(v,L,T,w,h,ch);return;}
 if(v.variant==='bateau'){ // a bateau-mouche: a long low white hull, a glass cabin full of tourists, an open stern deck
  poly([[L-6,T+h*.4],[L+w+10,T+h*.34],[L+w-2,T+h],[L+6,T+h]],ch?'#1f1b18':'#e9ecef');rect(L,T+h*.5,w,3,ch?'#3a332d':'#2a4a7a');
  if(v.state==='wreck')return;
  rect(L+w*.12,T+h*.1,w*.66,h*.3,ch?'#2a2420':'#cfd9df');for(let k=0;k<8;k++)rect(L+w*.14+k*w*.08,T+h*.14,w*.06,h*.2,ch?'#201c19':'#8fb6cc');
  rect(L+w*.1,T+h*.06,w*.7,3,ch?'#2a2420':'#f4f6f7');const n=v.riders??0;if(!ch)for(let k=0;k<n;k++){const px=L+w*.16+k*(w*.6/Math.max(1,n));ctx.fillStyle='#d8a077';ctx.beginPath();ctx.arc(px+2,T+h*.22,3,0,Math.PI*2);ctx.fill();}
  if(!ch){rect(L+w*.84,T+h*.04,2,h*.36,'#c9c9c0');rect(L+w*.86,T+h*.04,4,5,'#2a4a9a');rect(L+w*.86+4,T+h*.04,4,5,'#f1ece0');rect(L+w*.86+8,T+h*.04,4,5,'#c8323a');}
  return;}
 poly([[L-6,T+h*.34],[L+w+8,T+h*.26],[L+w-4,T+h],[L+10,T+h]],ch?'#1f1b18':'#2d4a66');
 rect(L+4,T+h*.4,w-6,h*.2,hull);rect(L+4,T+h*.4,w-6,2,trim);for(let k=0;k<7;k++)rect(L+10+k*(w-24)/6,T+h*.46,8,6,ch?'#3a332d':['#e8b030','#d94f6a','#f2f2e8'][k%3]);
 rect(L-2,T+h*.28,6,6,trim);rect(L+w-2,T+h*.2,6,6,trim);
 if(v.state==='wreck')return;
 const ax=L+w*.5,ar=w*.34,ay=T+h*.34;ctx.strokeStyle=ch?'#201c19':trim;ctx.lineWidth=6;ctx.beginPath();ctx.arc(ax,ay,ar,Math.PI,0);ctx.stroke();
 ctx.strokeStyle=ch?'#2a2420':'#fff3c4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ax,ay,ar-1,Math.PI,0);ctx.stroke();ctx.lineWidth=1;
 if(!ch)for(let k=0;k<=8;k++){const a=Math.PI+k*Math.PI/8;ctx.fillStyle=['#f2a21e','#d94f6a','#6ab04c','#f2f2e8'][k%4];ctx.beginPath();ctx.arc(ax+Math.cos(a)*ar,ay+Math.sin(a)*ar,3,0,Math.PI*2);ctx.fill();}
 rect(ax-ar-3,ay,6,h*.1,ch?'#201c19':'#a97b4a');rect(ax+ar-3,ay,6,h*.1,ch?'#201c19':'#a97b4a');
 const n=v.riders??0;for(let k=0;k<n;k++){const px=L+w*.2+k*(w*.6/Math.max(1,n)),col=['#e8c660','#d94f6a','#4fa3d9','#f2f2e8','#6ab04c'][k%5];rect(px,T+h*.1,5,h*.3,col);ctx.fillStyle='#d8a077';ctx.beginPath();ctx.arc(px+2.5,T+h*.06,3,0,Math.PI*2);ctx.fill();if(v.variant==='mariachi'){rect(px-3,T+h*.02,11,2,'#1c1c1c');rect(px-1,T,7,3,'#1c1c1c');}}
 if(v.variant==='food'&&!ch){rect(L+w*.12,T+h*.1,w*.18,h*.3,'#555');rect(L+w*.12,T+h*.05,w*.18,3,'#222');for(let k=0;k<3;k++)rect(L+w*.17+Math.sin(time*3+k)*3,T-6-k*8-((time*14+k*5)%8),4,4,'#d8d4cc');rect(L+w*.62,T+h*.12,w*.22,h*.28,'#d9a441');}
 if(v.variant==='mariachi'&&!ch)rect(L+w*.7,T+h*.1,6,h*.3,'#7a4e2a');}
function drawRock(){for(const [a,z] of block.rock??[]){const x0=Math.max(a,camera-24),x1=Math.min(z,camera+viewW()+24);if(x1<=x0)continue;
  ctx.fillStyle=ROCK.color;ctx.beginPath();ctx.moveTo(x0-camera,groundAt(x0)-1);for(let x=Math.ceil(x0/8)*8;x<=x1;x+=8)ctx.lineTo(x-camera,groundAt(x)-4+((x*7)%5)-2);ctx.lineTo(x1-camera,groundAt(x1)+60);ctx.lineTo(x0-camera,groundAt(x0)+60);ctx.closePath();ctx.fill();
  for(let x=Math.ceil(x0/30)*30;x<x1;x+=30){const h=3+((x*13)%6),y=groundAt(x)-4,w=16+((x*3)%12);poly([[x-camera,y+2],[x-camera+3,y-h],[x-camera+w-4,y-h+1],[x-camera+w,y+2]],ROCK.edge);rect(x-camera+4,y+7+((x*11)%14),12+((x*5)%9),1,'#120f0c');rect(x-camera+((x*3)%20),y+16+((x*7)%12),2,6,'#120f0c');}}}
// A closed sinkhole: a stain of acid on the road and cracks across it.
function drawSinkholes(){(block.sinkholes??[]).forEach(([a,z],i)=>{if(sinkOpen.has(i)||z<camera-40||a>camera+viewW()+40)return;const mx=(a+z)/2,y=groundAt(mx)-4;
  ctx.globalAlpha=.4;ctx.fillStyle='#6f9a1e';ctx.beginPath();ctx.ellipse(mx-camera,y+3,(z-a)/2,3,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.85;ctx.strokeStyle=SINKHOLE.crack;ctx.lineWidth=1.5;
  for(let k=0;k<10;k++){const sx=a+(z-a)*(k+.5)/10-camera,j=((k*37+i*11)%7)-3;ctx.beginPath();ctx.moveTo(sx,y+1);ctx.lineTo(sx+j*3,y+4);ctx.lineTo(sx-j*2,y+8);ctx.stroke();}
  ctx.globalAlpha=1;ctx.lineWidth=1;});}
// The Tren Ligero: a rail strip with sleepers and catenary posts along the line, a station at each end, and the trains (white cars with a teal stripe; a derailed one lies buckled and burning).
function drawTren(){const L=block.tren;if(!L)return;const T=MEX3.tren,x0=Math.max(L[0],camera-40),x1=Math.min(L[1],camera+viewW()+40);
 if(x1>x0){const y=groundAt(x0)-3;rect(x0-camera,y,x1-x0,2,'#5a5f60');for(let x=Math.ceil(x0/14)*14;x<x1;x+=14)rect(x-camera,y+2,6,2,'#3a3330');
  for(let x=Math.ceil(x0/240)*240;x<x1;x+=240){const px=x-camera;rect(px-1,y-T.h-16,2,T.h+16,'#4a5256');rect(px-1,y-T.h-16,24,2,'#4a5256');rect(px+20,y-T.h-14,1,6,'#4a5256');}}
 for(const [wx,d] of [[L[0],1],[L[1],-1]] as const){if(wx-camera<-120||wx-camera>viewW()+120)continue;const x=wx-camera+d*T.stationW*.5,y=groundAt(wx)-3;
  rect(x-T.stationW/2,y-4,T.stationW,4,'#8c9490');rect(x-T.stationW/2,y-T.h-8,T.stationW,3,'#2c8a9a');rect(x-T.stationW/2+4,y-T.h-5,3,T.h,'#4a5256');rect(x+T.stationW/2-7,y-T.h-5,3,T.h,'#4a5256');text('TREN LIGERO',x,y-T.h-12,7,'#d9f0ee','center');}
 const car=R.trainLength/3;
 for(const t of trains){if(!t.surface)continue;const b=trainBox(t),tx=t.x-camera,y=groundAt(t.x+R.trainLength/2)-T.h;if(tx+R.trainLength<-20||tx>viewW()+20)continue;
  for(let k=0;k<3;k++){const cx=tx+k*car,ca=Math.max(L[0]-camera,cx+2),cz=Math.min(L[1]-camera,cx+car-2);if(cz<=ca)continue;
   if(t.crashed){ctx.save();ctx.translate(cx+car/2,y+T.h*.55);ctx.rotate((k-1)*.12*t.dir);rect(-car/2+2,-T.h*.5,car-4,T.h-6,'#5d6462');rect(-car/2+2,-T.h*.2,car-4,3,'#5a2a26');for(let w=-car/2+10;w<car/2-14;w+=22)rect(w,-T.h*.3,12,8,'#2a2e2d');
    if(Math.sin(time*13+k*2+t.x)>0)poly([[-10,-T.h*.5],[-2,-T.h*.5-12-Math.abs(Math.sin(time*9+k))*8],[6,-T.h*.5]],'#ff8a1f');ctx.restore();continue;}
   rect(ca,y,cz-ca,T.h-3,t.flash>0?'#fff4dc':'#e6ece8');rect(ca,y+T.h*.5,cz-ca,4,'#2c8a9a');rect(ca,y+T.h-6,cz-ca,3,'#2c3332');
   for(let w=cx+8;w<cx+car-12;w+=20)if(w>ca&&w+10<cz)rect(w,y+6,10,9,'#2c3a46');}
  const nose=t.dir>0?tx+R.trainLength:tx;if(!t.crashed&&nose>L[0]-camera&&nose<L[1]-camera)rect(nose-(t.dir>0?4:0),y+T.h-16,4,5,'#fff4c0');void b;}}
// The Central Library's mosaic: a patchwork of earth-tone tiles over the tower's faces above the name banner.
function drawMosaic(b:typeof buildings[number],x:number,y:number,h:number){const cols=['#b8532f','#d9a441','#3f7fa6','#5e9a58','#7a3b2e','#e8dcc0'];
 for(let yy=y+14;yy<y+h-66;yy+=10)for(let xx=x+10;xx<x+b.w-17;xx+=10){const k=Math.abs(((xx-x)*7+(yy-y)*13+((xx-x)*(yy-y)>>3))|0)%cols.length;rect(xx,yy,9,9,cols[k]);}}
function drawSeeps(){for(const v of seeps){const x=v.x-camera;if(x<-200||x>viewW()+200)continue;const base=groundAt(v.x),hot=v.state==='burst',pud=v.puddle>0?Math.min(1,v.puddle/1.5):0;
  // The puddle: a green skin on the street, wider while it is fresh; the drain grate at its middle.
  const pw=ACID.puddleW*(.45+.55*pud)/2*(v.state==='spent'&&!pud?.6:1);ctx.globalAlpha=.78;ctx.fillStyle='#6f9a1e';ctx.beginPath();ctx.ellipse(x,base+1,pw,3.8,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.9;ctx.fillStyle='#b9e23a';ctx.beginPath();ctx.ellipse(x-pw*.15,base,pw*.6,2.4,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  rect(x-9,base-1,18,3,'#262c2a');for(let k=-3;k<=3;k++)rect(x+k*2.6,base-1,1,3,'#4a524f');
  if(v.state==='warn'&&Math.sin(time*30)>0){ctx.globalAlpha=.6;rect(x-10,base-4,20,2,'#e6ff8a');ctx.globalAlpha=1;}
  if(hot){const R_=ACID.radius*v.rk,hh=ACID.height*Math.min(1,v.t/.5+.15)*(.92+.08*Math.sin(time*13));
   ctx.globalAlpha=.62;poly([[x-8,base],[x-R_*.3,base-hh*.55],[x-R_*.18,base-hh],[x+R_*.2,base-hh*.95],[x+R_*.3,base-hh*.5],[x+8,base]],'#9fcb27');
   ctx.globalAlpha=.5;poly([[x-4,base],[x-R_*.1,base-hh*.7],[x,base-hh*.95],[x+R_*.1,base-hh*.7],[x+4,base]],'#e6ff8a');ctx.globalAlpha=1;
   for(let n=0;n<5;n++){const t=((time*1.7+n/5+v.x*.011)%1);ctx.globalAlpha=.55*(1-t);ctx.fillStyle='#b9e23a';ctx.beginPath();ctx.arc(x+Math.sin(t*6+n*2)*R_*.35,base-hh*t,3+t*6,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}}}
// Tarp canopies: a striped sheet slung from each stall to the next of its run (only while both stand); alight where either end burns.
function drawTarps(){const runs=new Map<number,typeof buildings>();
 for(const b of buildings)if(b.tarp!==undefined&&b.hpNow>0&&!b.lifted&&b.topple===0){const l=runs.get(b.tarp);if(l)l.push(b);else runs.set(b.tarp,[b]);}
 for(const l of runs.values()){l.sort((p,q)=>p.x-q.x);for(let i=1;i<l.length;i++){const a=l[i-1],n=l[i],gap=n.x-(a.x+a.w);if(gap>=TARP.gap)continue;
  const x0=a.x+a.w-camera-2,x1=n.x-camera+2;if(x1<-30||x0>viewW()+30)continue;const y0=a.base-a.h+2,y1=n.base-n.h+2,burn=blazes.has(a)||blazes.has(n),cols=Math.max(3,Math.round((x1-x0)/14));
  for(let k=0;k<cols;k++){const t0=k/cols,t1=(k+1)/cols,ya=y0+(y1-y0)*t0+Math.sin(t0*Math.PI)*TARP.sag,yb=y0+(y1-y0)*t1+Math.sin(t1*Math.PI)*TARP.sag;
   poly([[x0+(x1-x0)*t0,ya-5],[x0+(x1-x0)*t1,yb-5],[x0+(x1-x0)*t1,yb+6],[x0+(x1-x0)*t0,ya+6]],k%2?'#efe6cc':a.color);
   if(burn&&Math.sin(time*11+k*1.9)>-.2)poly([[x0+(x1-x0)*t0,ya-4],[x0+(x1-x0)*(t0+t1)/2,ya-4-10-7*Math.abs(Math.sin(time*9+k))],[x0+(x1-x0)*t1,yb-4]],k%2?'#ffb13b':'#e8401a');}}}}
// The flag's plinth on the Zócalo: three stone steps, with the Bandera Monumental's name plate while the mast still stands on it.
function drawPolePlinth(){const cx=block.pole!,x=cx-camera;if(x<-200||x>viewW()+200)return;const gy=groundAt(cx),pw=FLAG.plinthW,ph=FLAG.plinthH;
 for(let k=0;k<3;k++)rect(x-pw/2-(2-k)*6,gy-(k+1)*ph/3,pw+(2-k)*12,ph/3,k%2?'#cfc7ad':'#b9b19a');rect(x-pw/2,gy-ph,pw,2,'#e6dfc8');
 const mast=vehicles.find(o=>o.kind==='pole');if(mast&&mast.state==='parked'&&upright(mast)){rect(x-34,gy-ph-26,68,12,'#1d2a2d');text('BANDERA MONUMENTAL',x,gy-ph-17,7,'#f0dca0','center');}}
// Templo Mayor's excavation: the stone face behind the pit, steps up the ramp, the serpent heads at the foot of the west wall and the twin shrines' footings.
function drawPitRuins(){const P=block.pit;if(!P)return;const a=P.x0-camera,z=P.x1-camera;if(z<-60||a>viewW()+60)return;const top=C.ground-3,rampX=P.slabX,floor=C.ground+P.floor;
 ctx.fillStyle='#8a806b';ctx.beginPath();ctx.moveTo(a,top);ctx.lineTo(z,top);for(let wx=P.x1;wx>=P.x0;wx-=8)ctx.lineTo(wx-camera,bedAt(wx)+1);ctx.closePath();ctx.fill();
 ctx.fillStyle='#6f6753';for(let wx=P.x0;wx<P.x1;wx+=26){const g=bedAt(wx);for(let yy=top+10;yy<g;yy+=18)rect(wx-camera+((yy/18|0)%2?9:0),yy,24,1,'#5d5646');}
 // The twin shrines' footings against the back face, and the serpent heads (a stone snake's head, fangs and a turquoise eye) facing each other on the floor.
 for(const k of [.38,.62]){const fx=P.x0+(rampX-P.x0)*k-camera;rect(fx-26,floor-34,52,34,'#9a9078');rect(fx-20,floor-48,40,14,'#a69c84');rect(fx-14,floor-60,28,12,'#b3a98f');for(let st=0;st<3;st++)rect(fx-26+st*6,floor-12-st*10,52-st*12,2,'#6f6753');}
 const head=(hx:number,dir:number)=>{const x=hx-camera;poly([[x,floor],[x,floor-26],[x+dir*10,floor-34],[x+dir*30,floor-30],[x+dir*40,floor-18],[x+dir*34,floor-6],[x+dir*30,floor]],'#7d7660');rect(x+dir*22-2,floor-26,5,5,'#3fb7a8');poly([[x+dir*34,floor-8],[x+dir*38,floor-1],[x+dir*31,floor-4]],'#e6dfc8');poly([[x+dir*14,floor],[x+dir*20,floor-8],[x+dir*26,floor]],'#e6dfc8');};
 head(P.x0+60,1);head(P.x0+175,-1);}
// ---- NYC Act 3: the rail-yard deck (Hudson Yards) ----
// The deck is a row of bridge spans at street level over a live rail yard (the level's subway line, a deep tunnel). A span that goes opens a pit down
// to the yard floor, and every building whose centre stood on it sinks into the yard, leaning toward the hole, then collapses (a topple would
// carry on across the neighbouring spans and take the whole deck with it, so it comes down where it is). The kaiju standing there lands in the yard.
type YardFall={dir:number,sunk:number,depth:number,lean:number,wait:number};
let yardFall=new Map<typeof buildings[number],YardFall>(),yardDrops=0,yardBuildings=0;
function yardDrop(s:Span){addPit(s.x0,s.x1,tunnelFloor());yardDrops++;award(NYC3.yard.points);sinkBuildings(s.x0,s.x1,tunnelFloor());
 for(let x=s.x0;x<s.x1;x+=22)burst(x,C.ground-4,'#b9b4a2',2);}
// Every building whose middle stands over [x0,x1) sinks towards a pit floor at `floor`, leaning to the hole's middle, and comes down where it stands (tickYard). Also the Calzada's sinkholes.
function sinkBuildings(x0:number,x1:number,floor:number){const cx=(x0+x1)/2;
 for(const b of buildings){if(b.hpNow<=0||b.lifted||b.topple||b.creak>0||yardFall.has(b)||b.role==='substation'||b.upperDeck)continue;const c=b.x+b.w/2;if(c<x0||c>=x1)continue;
  if(b.kind==='tiny'){b.hpNow=0;b.lifted=true;continue;}
  yardFall.set(b,{dir:Math.sign(cx-c)||1,sunk:0,depth:Math.max(0,floor-b.base),lean:0,wait:NYC3.yard.landDelay});yardBuildings++;}}
// ---- Mexico City Act 3: sinkholes (a level's `sinkholes`, src/config.ts SINKHOLE) ----
// A marked stretch of street the acid has hollowed. Any heavy landing within SINKHOLE.reach of it (caveIn is the one door every heavy landing goes through: a Magma Dive, a thrown building,
// a toppling tower) opens it into a pit SINKHOLE.depth deep: troops in it fall (R.fallDamage and SINKHOLE.damage), loose vehicles are thrown in, every building standing on it sinks and collapses
// (sinkBuildings). The pit is shallow, so a kaiju standing there drops in waist-deep and simply walks out: terrain never blocks walking. Each opens once.
let sinkOpen=new Set<number>(),sinkholeDrops=0,sinkholeKaiju=0;
function sinkholeAt(cx:number,reach:number){const l=block.sinkholes;if(!l)return -1;return l.findIndex(([a,z],i)=>!sinkOpen.has(i)&&cx>=a-reach&&cx<=z+reach);}
function openSinkhole(i:number,ult=false){const [a,z]=block.sinkholes![i];sinkOpen.add(i);sinkholeDrops++;const cx=(a+z)/2;
 addPit(a,z,groundAt(cx)+SINKHOLE.depth);
 if(player.x+bodyWidth()>a&&player.x<z)sinkholeKaiju++;
 for(const u of military.units){if(u.hp<=0||UNITS[u.type].air||NAVAL_UNITS.has(u.type))continue;const m=u.x+u.w/2;if(m>=a&&m<z){pitted.add(u);hitUnit(military,u,R.fallDamage+SINKHOLE.damage,'player',0,1,ult,'blast');}}
 for(const v of vehicles)if((v.state==='parked'||v.state==='driving'||v.state==='wreck')&&v.pole===undefined&&v.x+v.w/2>=a&&v.x+v.w/2<z){if(!v.rewarded)rewardVehicle(v,ult);launch(v,0,-40,0);}
 sinkBuildings(a,z,groundAt(cx)+SINKHOLE.depth);
 for(let x=a;x<z;x+=16)spawnChunks(x,groundAt(x)-SINKHOLE.depth*.5,x<cx?-1:1,'#5a4a3a',2,1.2);burst(cx,C.ground-6,'#cfc6a8',24);
 award(SINKHOLE.points);heatUp(SINKHOLE.heat);shake=Math.max(shake,10);banner={label:'SINKHOLE · THE STREET GIVES WAY',side:0,life:2.2};action='THE ACID-EATEN STREET COLLAPSES';actionTime=1.8;}
function strikeSinkholes(cx:number,ult=false){const i=sinkholeAt(cx,SINKHOLE.reach);if(i<0)return false;openSinkhole(i,ult);return true;}
function tickYard(dt:number){
 for(const [b,f] of [...yardFall]){
  if(b.hpNow<=0||b.lifted){yardFall.delete(b);continue;}
  if(f.sunk<f.depth){const d=Math.min(f.depth-f.sunk,NYC3.yard.sinkSpeed*dt);f.sunk+=d;b.base+=d;f.lean=NYC3.yard.lean*(f.sunk/Math.max(1,f.depth));
   if(Math.random()<dt*14)spawnSlabs(b.x+b.w/2,b.base-b.h*(.2+Math.random()*.6),f.dir,b.color,1,false,.6);shake=Math.max(shake,2);continue;}
  f.wait-=dt;if(f.wait>0)continue;
  // It lands in the yard and comes down where it stands.
  burst(b.x+b.w/2,b.base-6,'#b9b4a2',16);shake=Math.max(shake,9);
  hit(b,b.hpNow,false,f.dir,{x:b.x+b.w/2,y:b.base-10},true);yardFall.delete(b);}}
// The deck: concrete slabs over the yard (the tunnel cutaway under the street shows the tracks and trains below them); a broken span drops away.
function drawYardDeck(){const y=spans[0].y,th=R.deckThick;
 for(const s of spans){const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;
  if(s.alive){rect(a,y,z-a,th,'#8a8d88');rect(a,y,z-a,3,'#b4b6ae');rect(a,y+th,z-a,10,'#5d6560');
   for(let x=a+6;x<z-4;x+=26){rect(x,y+th,5,10,'#444b47');}
   for(let x=a;x<z;x+=60)rect(x,y+3,1,th-3,'#6e716c');
   if(s.hp<s.max*.5)for(let x=a+20;x<z-20;x+=40)poly([[x,y],[x+6,y+th],[x+2,y+th],[x-3,y+2]],'#2a2f2d');
   rect(a-2,y+th,5,tunnelFloor()-y-th,'#39403d');}
  else if(s.fall<1){const ang=Math.min(1,s.fall*1.6)*.9,drop=s.fall*120;ctx.save();ctx.translate(a,y+drop);ctx.rotate(ang);ctx.globalAlpha=1-Math.max(0,s.fall-.6)*2.5;rect(0,0,z-a,th,'#8a8d88');rect(0,0,z-a,3,'#b4b6ae');ctx.restore();ctx.globalAlpha=1;}}
 // The yard's edge columns where a span stands next to a hole.
 for(let i=0;i<spans.length;i++){const sp=spans[i];if(!sp.alive)continue;const x=sp.x0-camera;if(x<-30||x>viewW()+30)continue;if(i>0&&!spans[i-1].alive)rect(x-3,y+th,6,tunnelFloor()-y-th,'#4a524e');}}

// ---- NYC Act 3: parade balloons (Herald Square) ----
// A balloon floats at roof height over its tether (a grabbable prop on the street, held by a handler crew). Grab the tether and the balloon is dragged
// along overhead; throw it or let go and the balloon floats off. Any hit pops it: it falls as a deflating sheet and drapes over what is under it,
// blinding every trooper beneath the cloth for a while. Helicopters stationed with a balloon hold position behind it until it is popped or taken.
type Balloon={x:number,y:number,alt:number,shape:string,color:string,hp:number,state:'tethered'|'held'|'free'|'popped'|'draped'|'gone',t:number,phase:number,vx:number,vy:number,tether:Vehicle|null,crew:{dx:number,flee:number}[],cover:{x0:number,x1:number,y:number}|null};
let balloons:Balloon[]=[],balloonStats={popped:0,blinded:0,floated:0,draped:0},blinded=new Set<number>(),shelterSeen=new Set<number>(),sheltered=new Map<number,Balloon>();
const BALLOON_COLORS=['#d9822b','#3a6ea5','#b9402f','#4f9a62','#8a5fa0','#d4b13a','#d96aa0'];
function setupBalloons(){balloons=[];balloonStats={popped:0,blinded:0,floated:0,draped:0};blinded=new Set();shelterSeen=new Set();sheltered=new Map();
 (block.balloons??[]).forEach(([x,alt],i)=>{const t=createFleet('tether',[x],nextVehicle++,'#c9a02a')[0];vehicles.push(t);
  balloons.push({x:x+t.w/2,y:groundAt(x)-alt,alt,shape:PD.shapes[i%PD.shapes.length],color:BALLOON_COLORS[i%BALLOON_COLORS.length],hp:PD.hp,state:'tethered',t:0,phase:i*2.1,vx:0,vy:0,tether:t,
   crew:Array.from({length:PD.crew},(_,k)=>({dx:(k-(PD.crew-1)/2)*Math.round(PD.rope*.55),flee:0})),cover:null});});}
const balloonLive=(b:Balloon)=>b.state==='tethered'||b.state==='held'||b.state==='free';
function balloonBox(b:Balloon){const s=PD.size;return {x:b.x-s*.45,y:b.y-s*.5,w:s*.9,h:s};}
function removeTether(b:Balloon){if(!b.tether)return;if(held===b.tether)held=null;vehicles=vehicles.filter(v=>v!==b.tether);b.tether=null;}
// The balloon is let go (thrown, dropped, its tether knocked loose): it floats off up and away, the crew's line going with it.
function floatAway(b:Balloon,dir:number){if(!balloonLive(b)||b.state==='free')return;b.state='free';b.vx=dir*PD.throwDrift;b.vy=-PD.floatSpeed;b.t=0;balloonStats.floated++;removeTether(b);for(const c of b.crew)c.flee=Math.max(c.flee,1);}
function popBalloon(b:Balloon){if(!balloonLive(b))return;b.state='popped';b.t=0;b.vx*=.3;b.vy=0;balloonStats.popped++;removeTether(b);for(const c of b.crew)c.flee=Math.max(c.flee,1);
 award(PD.points);heatUp(PD.points/40);shake=Math.max(shake,5);action='BALLOON POPPED';actionTime=1.2;
 for(let n=0;n<26&&particles.length<C.particleCap;n++)particles.push({x:b.x+(Math.random()-.5)*PD.size*.7,y:b.y+(Math.random()-.5)*PD.size*.5,vx:(Math.random()-.5)*340,vy:-60-Math.random()*220,life:.7+Math.random()*.6,color:[b.color,'#f4f0e0','#ffd34d'][n%3],size:2+Math.floor(Math.random()*3)});}
// Any hit pops it: melee, shots, rocks, thrown wrecks and blasts, the Flame Jet. Called with the zone (or the segment) a blow covers.
function popBalloonsIn(zone:{x:number,y:number,w:number,h:number}){for(const b of balloons)if(balloonLive(b)&&overlaps(zone,balloonBox(b)))popBalloon(b);}
function popBalloonsOn(x1:number,y1:number,x2:number,y2:number){for(const b of balloons)if(balloonLive(b)&&segmentHits(x1,y1,x2,y2,balloonBox(b)))popBalloon(b);}
// What a popped balloon comes down on: the highest roof or trooper under its width, else the street.
function drapeLanding(b:Balloon,x0:number,x1:number){let y=Math.min(groundAt(x0),groundAt(x1),groundAt((x0+x1)/2));
 for(const o of buildings)if(o.hpNow>0&&!o.lifted&&o.topple===0&&o.x<x1&&o.x+o.w>x0)y=Math.min(y,o.base-o.h);
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&u.x<x1&&u.x+u.w>x0)y=Math.min(y,u.y);
 return y;}
function tickBalloons(dt:number){
 const px=player.x+bodyWidth()/2;
 for(const b of balloons){
  if(b.state==='gone')continue;b.t+=dt;
  for(const c of b.crew)if(c.flee>0)c.flee+=dt;
  if(b.state==='tethered'||b.state==='held'){const t=b.tether;
   if(!t){b.state='free';b.vy=-PD.floatSpeed;continue;}
   if(t.state==='held'&&b.state!=='held'){b.state='held';for(const c of b.crew)c.flee=Math.max(c.flee,1);}
   else if(t.state!=='held'&&t.state!=='parked'){floatAway(b,Math.sign(t.vx)||0);continue;}
   const sway=Math.sin(time*PD.driftSpeed+b.phase)*PD.drift,tx=t.x+t.w/2+sway,ty=(b.state==='held'?t.y:groundAt(t.x+t.w/2)-t.h)-(b.alt-t.h)+Math.sin(time*.9+b.phase)*8;
   if(b.state==='held'){b.x+=(tx-b.x)*Math.min(1,dt*3);b.y+=(ty-b.y)*Math.min(1,dt*5);}else{b.x=tx;b.y=ty;}}
  else if(b.state==='free'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx+=(8-b.vx)*Math.min(1,dt*.6);b.vy=-PD.floatSpeed*(1+b.t*.08);if(groundAt(b.x)-b.y>PD.ceiling||b.x<-400||b.x>worldWidth+400)b.state='gone';}
  else if(b.state==='popped'){b.vy=PD.fall;b.y+=b.vy*dt;b.x+=b.vx*dt;b.vx*=Math.exp(-dt);
   const sz=PD.size,x0=b.x-sz*.55,x1=b.x+sz*.55,land=drapeLanding(b,x0,x1),flat=sz*.3*Math.max(.25,1-b.t*.5);
   if(b.y+flat>=land){b.state='draped';b.t=0;b.cover={x0,x1,y:land};balloonStats.draped++;burst(b.x,land-6,b.color,12);spawnChunks(b.x,land-6,1,b.color,0,0);}}
  else if(b.state==='draped'){const c=b.cover!;if(b.t>=PD.drape){b.state='gone';continue;}
   const reach=Math.max(70,PD.size*.45);
   for(const u of military.units){if(u.hp<=0||NAVAL_UNITS.has(u.type)||u.x+u.w<c.x0||u.x>c.x1||u.y+u.h<c.y-30||u.y>c.y+reach)continue;
    u.windup=0;u.pending=null;u.burst=0;u.stun=Math.max(u.stun,PD.blind);if(!blinded.has(u.id)){blinded.add(u.id);balloonStats.blinded++;}}}
 }
 // Helicopters join at their post: one that stands up within `shelter` of a tethered balloon holds position behind it, out of the kaiju's sight.
 for(const u of military.units){if(u.type!=='helicopter'||u.hp<=0||shelterSeen.has(u.id))continue;shelterSeen.add(u.id);
  const b=balloons.find(o=>o.state==='tethered'&&![...sheltered.values()].includes(o)&&Math.abs(o.x-(u.x+u.w/2))<PD.shelter&&Math.abs(o.y-(u.y+u.h/2))<PD.shelter);if(b)sheltered.set(u.id,b);}
 for(const [id,b] of [...sheltered]){const u=military.units.find(o=>o.id===id);if(!u||u.hp<=0||b.state!=='tethered'){sheltered.delete(id);continue;}
  const side=b.x>=px?1:-1;u.x=b.x+side*PD.size*.2-u.w/2;u.y=b.y-u.h/2;u.vy=0;u.kb=0;u.face=-side;u.windup=0;u.pending=null;u.burst=0;u.cooldown=Math.max(u.cooldown,.5);}
 balloons=balloons.filter(b=>b.state!=='gone');}
// The balloons: a generic figure each (dog, turkey, astronaut, kaiju), the tether line, the crew on their ropes; a popped one is a sheet draped over what it fell on.
function drawBalloonShape(b:Balloon,k:number){const S=PD.size,c=b.color,hi='#ffffff';ctx.save();ctx.scale(1,k);
 const ell=(x:number,y:number,rx:number,ry:number,col:string,a=1)=>{ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;};
 if(b.shape==='dog'){ell(0,0,S*.36,S*.24,c);ell(S*.33,-S*.2,S*.17,S*.16,c);ell(S*.46,-S*.17,S*.08,S*.06,'#3b2a20');ell(S*.4,-S*.34,S*.06,S*.12,'#7a4a2a');ell(S*.28,-S*.34,S*.06,S*.12,'#7a4a2a');ell(S*.37,-S*.24,S*.025,S*.025,'#fff');
  for(const lx of [-.24,-.1,.12,.26])ell(S*lx,S*.26,S*.05,S*.13,c);poly([[-S*.34,-S*.06],[-S*.5,-S*.2],[-S*.46,-S*.06]],c);}
 else if(b.shape==='turkey'){for(let i=-3;i<=3;i++){ctx.save();ctx.rotate(i*.28);ell(0,-S*.28,S*.07,S*.2,['#b9402f','#d9822b','#d4b13a','#4f9a62'][Math.abs(i)%4]);ctx.restore();}
  ell(0,S*.04,S*.24,S*.22,c);ell(S*.2,-S*.12,S*.08,S*.1,c);ell(S*.27,-S*.1,S*.04,S*.03,'#e0a020');ell(S*.24,-S*.04,S*.025,S*.05,'#c0392b');ell(S*.21,-S*.14,S*.02,S*.02,'#fff');for(const lx of [-.07,.07])rect(S*lx-2,S*.22,4,S*.14,'#e0a020');}
 else if(b.shape==='astronaut'){ell(0,-S*.28,S*.15,S*.15,'#f1f1ec');ell(S*.02,-S*.28,S*.1,S*.08,'#2c4a6a');ell(0,S*.02,S*.18,S*.25,'#f1f1ec');rect(-S*.1,-S*.04,S*.2,S*.1,c);
  ell(-S*.24,-S*.02,S*.05,S*.16,'#f1f1ec');ell(S*.24,-S*.02,S*.05,S*.16,'#f1f1ec');ell(-S*.08,S*.3,S*.06,S*.15,'#f1f1ec');ell(S*.08,S*.3,S*.06,S*.15,'#f1f1ec');}
 else{ell(0,0,S*.22,S*.28,c);ell(S*.14,-S*.3,S*.14,S*.12,c);for(let i=0;i<4;i++)poly([[-S*.04+i*S*.07,-S*.46+(i%2)*S*.03],[S*.0+i*S*.07,-S*.34],[S*.06+i*S*.07,-S*.46+(i%2)*S*.03]],'#f4f0e0');
  poly([[-S*.18,S*.1],[-S*.46,S*.22],[-S*.4,S*.26],[-S*.14,S*.2]],c);ell(S*.2,-S*.3,S*.02,S*.02,'#fff');ell(-S*.08,S*.3,S*.07,S*.1,c);ell(S*.1,S*.3,S*.07,S*.1,c);for(const ax of [-1,1])ell(ax*S*.24,0,S*.05,S*.05,c);}
 // The sheen on an inflated skin.
 ctx.globalAlpha=.28;ctx.fillStyle=hi;ctx.beginPath();ctx.ellipse(-S*.1,-S*.08,S*.06,S*.1,.5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.restore();}
function drawBalloons(){
 for(const b of balloons){const x=b.x-camera;if(x<-PD.size*1.2||x>viewW()+PD.size*1.2)continue;
  if(b.state==='tethered'||b.state==='held'){const t=b.tether;if(t){const tx=t.x+t.w/2-camera,ty=t.y;
    // The crew on their ropes: little figures in jackets, running off once the tether is taken.
    for(const c of b.crew){const fx=tx+c.dx*(1+c.flee*.9)+(c.flee>0?Math.sign(c.dx||1)*c.flee*60:0),gy=groundAt(t.x+t.w/2+c.dx)-1;if(b.state==='held'&&c.flee>3)continue;
     ctx.strokeStyle='#e8e2d2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx,gy-14);ctx.lineTo(tx,ty+3);ctx.stroke();
     rect(fx-3,gy-16,6,10,'#c0392b');rect(fx-2,gy-6,2,6,'#2a2f33');rect(fx+1,gy-6,2,6,'#2a2f33');ctx.fillStyle='#e0b894';ctx.beginPath();ctx.arc(fx,gy-19,3,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#efe9d6';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(x,b.y+PD.size*.42);ctx.stroke();
    rect(tx-t.w/2,ty,t.w,t.h,'#6e5a2c');rect(tx-t.w/2-2,ty,t.w+4,4,'#c9a02a');}}
  if(b.state==='tethered'||b.state==='held'||b.state==='free'){ctx.save();ctx.translate(x,b.y);ctx.rotate(Math.sin(time*.8+b.phase)*.04);drawBalloonShape(b,1);ctx.restore();
   if(b.state==='free'){ctx.strokeStyle='#efe9d6';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,b.y+PD.size*.4);ctx.quadraticCurveTo(x+Math.sin(time*2)*8,b.y+PD.size*.7,x,b.y+PD.size*.9);ctx.stroke();}}
  else if(b.state==='popped'){ctx.save();ctx.translate(x,b.y);ctx.rotate(Math.sin(b.t*5)*.2);drawBalloonShape(b,Math.max(.18,1-b.t*1.1));ctx.restore();}
  else if(b.state==='draped'&&b.cover){const c=b.cover,a=c.x0-camera,z=c.x1-camera,w=z-a,reach=Math.max(70,PD.size*.45),fade=Math.min(1,(PD.drape-b.t)/1.2);
   ctx.globalAlpha=.92*fade;ctx.fillStyle=b.color;ctx.beginPath();ctx.moveTo(a-6,c.y+reach*.9);
   for(let k=0;k<=12;k++){const t=k/12,hx=a+w*t,sag=Math.sin(t*Math.PI)*8+Math.sin(t*19+b.phase)*3;ctx.lineTo(hx,c.y-sag*.4-6+(t<.12||t>.88?reach*.5*(t<.12?1-t/.12:(t-.88)/.12):0));}
   ctx.lineTo(z+6,c.y+reach*.9);for(let k=12;k>=0;k--){const t=k/12;ctx.lineTo(a+w*t,c.y+reach*(.55+.4*Math.abs(Math.sin(t*9+b.phase)))*(t<.08||t>.92?1:.7));}ctx.closePath();ctx.fill();
   ctx.globalAlpha=.35*fade;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;for(let k=1;k<6;k++){const hx=a+w*k/6;ctx.beginPath();ctx.moveTo(hx,c.y-4);ctx.quadraticCurveTo(hx+Math.sin(k+b.phase)*10,c.y+reach*.4,hx+Math.sin(k*2)*6,c.y+reach*.85);ctx.stroke();}ctx.globalAlpha=1;
   ctx.globalAlpha=.9*fade;text('BLINDED',(a+z)/2,c.y-14,8,'#fff4c0','center');ctx.globalAlpha=1;}}}

// ---- SF Act 3: fault cracks, gas mains, the freeway pancake (The Fault) ----
// Cracks are set off by a slam or pound within reach (an Ultimate within a longer reach); each sets off a district quake. The last
// crack is the Big One: the level shakes for CK.bigSeconds and the freeway pancakes, column by column, upper deck then lower.
type Crack={x:number,open:number,quaked:boolean,big:boolean,ult:boolean};
let cracks:Crack[]=[],bigOne:{t:number,queue:{t:number,r:Rail}[],swayT:number}|null=null,quakeCount=0,pancaked=false;
function setupCracks(){cracks=(block.cracks??[]).map((x,i,a)=>({x,open:0,quaked:false,big:i===a.length-1,ult:false}));bigOne=null;quakeCount=0;pancaked=false;}
function strikeFault(cx:number,ult=false){for(const c of cracks)if(!c.quaked&&Math.abs(c.x-cx)<=(ult?CK.ultReach:CK.reach))faultQuake(c,ult);}
function faultQuake(c:Crack,ult:boolean){c.quaked=true;c.ult=ult;quakeCount++;
 const radius=ult?CK.ultRadius:CK.radius,dmg=ult?CK.ultDamage:CK.damage;
 shake=Math.max(shake,ult?CK.ultShake:CK.shake);award(CK.points*(ult?1.5:1));heatUp(ult?18:10);dropShards(c.x,CK.shards);
 banner={label:c.big?'THE BIG ONE':ult?'THE FAULT TEARS OPEN':'THE FAULT CRACKS',side:0,life:2.6};action=c.big?'THE BIG ONE':'EARTHQUAKE';actionTime=2;
 for(const b of [...buildings]){if(b.hpNow<=0)continue;const mid=b.x+b.w/2,d=Math.abs(mid-c.x);if(d>radius+b.w/2)continue;
  if(b.role==='hydrant'){if(d<=CK.mainRadius)hit(b,Math.max(1,b.hpNow),true,Math.sign(mid-c.x)||1,undefined,true);continue;}
  hit(b,dmg*(1-.6*Math.min(1,d/radius)),true,Math.sign(mid-c.x)||1,undefined,true);if(b.kind!=='tiny')b.sway=Math.max(b.sway,CK.sway);}
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&Math.abs(u.x+u.w/2-c.x)<radius){hitUnit(military,u,CK.unitDamage*(ult?2:1),'player',120,Math.sign(u.x+u.w/2-c.x)||1,true,'blast');u.stun=Math.max(u.stun,CK.unitStun);}
 // The quake's shockwaves: the existing street waves, rolling both ways out of the crack.
 const life=radius*.6/B.tremorSpeed;for(const dir of [-1,1])waves.push({x:c.x,vx:dir*B.tremorSpeed,life,max:life,damage:CK.waveDamage*(ult?2:1),hits:new Set(),ult:true,size:ult?1.6:1.2,knockback:B.tremorKnockback});
 if(c.big)startBigOne();}
function startBigOne(){const cols=[...new Set(rails.map(r=>r.x0))].sort((p,q)=>p-q),queue:{t:number,r:Rail}[]=[];
 cols.forEach((x0,i)=>{for(const r of rails)if(r.x0===x0)queue.push({t:i*CK.pancakeGap+((r.deck??0)>0?0:CK.pancakeDrop),r});});
 bigOne={t:CK.bigSeconds,queue,swayT:0};
 for(const b of buildings)if(b.hpNow>0&&b.kind!=='tiny'&&b.role!=='hydrant'){hit(b,CK.bigDamage,true,1,undefined,true);b.sway=Math.max(b.sway,CK.sway*1.5);}}
function tickCracks(dt:number){for(const c of cracks)if(c.quaked)c.open=Math.min(1,c.open+dt*1.6);
 if(!bigOne)return;const k=bigOne;k.t-=dt;shake=Math.max(shake,CK.bigShake*Math.min(1,k.t/1.2));k.swayT-=dt;
 if(k.swayT<=0){k.swayT=.5;for(const b of buildings)if(b.hpNow>0&&b.kind!=='tiny')b.sway=Math.max(b.sway,.6);}
 for(const e of k.queue)if(e.t!==Infinity){e.t-=dt;if(e.t<=0){e.t=Infinity;if(e.r.alive)hitRail(e.r,1e9,true);}}
 if(k.t<=0&&k.queue.every(e=>e.t===Infinity))bigOne=null;}
// A span that comes down crushes the troops and vehicles beneath it.
function crushUnder(r:Rail){for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&u.x<r.x1&&u.x+u.w>r.x0&&u.y+u.h>r.y+EL.thick)hitUnit(military,u,CK.crushDamage,'player',CK.crushKnock,Math.sign(u.x+u.w/2-(r.x0+r.x1)/2)||1,true,'crush');
 for(const v of vehicles)if(loose(v)&&grounded(v)&&v.state!=='flat'&&v.x<r.x1&&v.x+v.w>r.x0&&v.y>r.y)flattenVehicle(v,true,true);}
function drawCracks(){for(const c of cracks){const x=c.x-camera;if(x<-80||x>viewW()+80)continue;const base=groundAt(c.x),k=c.open,w=(c.quaked?26+20*k:5)*(c.big?1.4:1);
  poly([[x-w,base],[x-w*.4,base+3],[x+w*.3,base+2],[x+w,base]],c.quaked?'#14110f':'#4a4038');
  if(c.quaked){poly([[x-w*.7,base+1],[x,base+16*k],[x+w*.7,base+1]],'#0a0807');for(let n=-2;n<=2;n++){const gx=x+n*w*.3;rect(gx-1,base-3+(n%2),3,5,n%2?'#b57cff':'#8fd8ff');}}
  else{for(const n of [-1,0,1])rect(x+n*7-1,base-2,2,3,(Math.floor(time*3)+n)%3?'#7a5ab5':'#b8a0ff');}
  // Cracks the player can still set off glint faintly; a quaked one leaks a glow from its depths.
  if(c.quaked){ctx.globalAlpha=.25*k;rect(x-w*.5,base-60*k,w,60*k,'#b57cff');ctx.globalAlpha=1;}}}
function burstGas(x:number){geysers.push({x,t:GS.seconds,tick:0,fire:true});award(GS.points);heatUp(GS.heat);shake=Math.max(shake,5);action='GAS MAIN BURST';actionTime=1.4;
 for(const b of buildings)if(b.hpNow>0&&Math.abs(b.x+b.w/2-x)<GS.ignite+b.w/2)setAlight(b);}
function tickGas(g:{x:number,t:number,tick:number}){
 if(particles.length<C.particleCap)for(let n=0;n<4;n++)particles.push({x:g.x+(Math.random()-.5)*14,y:groundAt(g.x)-10,vx:(Math.random()-.5)*160,vy:-(300+Math.random()*300)*Math.min(1,g.t),life:.6,color:n%3===0?'#ffd34d':n%3===1?'#ff8a1f':'#e8401a',size:2+Math.floor(Math.random()*3)});
 if(g.tick<=0){g.tick=GS.tick;
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&Math.abs(u.x+u.w/2-g.x)<GS.radius){hitUnit(military,u,GS.damage,'player',GS.knockback,Math.sign(u.x+u.w/2-g.x)||1,true,'blast');}
  for(const v of vehicles)if(loose(v)&&v.pole===undefined&&Math.abs(v.x+v.w/2-g.x)<GS.radius*.7&&!(v.calm>0)){puntVehicle(v,10,Math.sign(v.x+v.w/2-g.x)||1,true,.6);v.calm=2;}
  // The geyser keeps the firestorm fed: anything beside it that is not alight yet catches as the cap allows.
  for(const b of buildings)if(b.hpNow>0&&Math.abs(b.x+b.w/2-g.x)<GS.ignite+b.w/2)setAlight(b);}}
// ---- SF Act 3: Bay Bridge: the double deck, the carrier's deck and its jets ----
// The upper deck is a building (a slab on two towers, `upperDeck`); while it stands, ground units can stand on it (a terrain platform). Break it
// and everything on it comes down to the lower deck; break the lower deck's spans and it is the bay. The carrier's flight deck is a terrain
// deck that follows the hull down as it sinks: a kaiju that drops onto it fights there, and falls into the bay when it goes under.
let upperPlat:{b:typeof buildings[number],p:{x0:number,x1:number,y:number,alive:boolean}}[]=[],carrierDeck:Deck|null=null,jetLaunch:{u:Unit,t:number,from:number}[]=[],carrierJets=new Set<Unit>(),launchTimer=0,jetsLaunched=0,deckOrder:string[]=[];
function carrierWaterline(){const t=block.target;return (block.water??[]).find(([a,z])=>t!==undefined&&t.x>=a&&t.x<z)?.[2]??C.ground;}
function makeCarrierDeck():Deck|null{const t=block.target;if(!t?.launch)return null;const s=createShip(t.x,t.scale??1);return {x0:t.x-s.w/2,x1:t.x+s.w/2,y:deckY(s,carrierWaterline()),alive:true};}
function carrierJetsUp(){return [...carrierJets].filter(u=>u.hp>0&&military.units.includes(u)).length;}
function setupBridge(){upperPlat=buildings.filter(b=>b.upperDeck).map(b=>({b,p:{x0:b.x,x1:b.x+b.w,y:b.base-b.h,alive:true}}));setPlatforms([...upperPlat.map(o=>o.p),...(block.deckUnits&&!upperPlat.length?rails:[])]);jetLaunch=[];carrierJets=new Set();launchTimer=BR.launchEvery*.5;jetsLaunched=0;deckOrder=[];}
function upperDeckDown(b:typeof buildings[number]){award(BR.upperPoints);heatUp(14);shake=Math.max(shake,14);deckOrder.push('upper');banner={label:'UPPER DECK DOWN',side:0,life:2.4};action='THE UPPER DECK COMES DOWN';actionTime=2;
 for(let x=b.x+60;x<b.x+b.w-30;x+=90){spawnChunks(x,b.base-b.h,x<b.x+b.w/2?-1:1,'#7d8588',2,1.2);burst(x,b.base-b.h+10,'#9aa3ad',3);}
 // Whatever stood on it drops: troops go down with it.
 for(const u of military.units)if(u.hp>0&&u.x+u.w>b.x&&u.x<b.x+b.w&&u.y+u.h<=b.base-b.h+8){u.vy=1;u.stun=Math.max(u.stun,.8);}}
function tickBridge(dt:number){
 for(const o of upperPlat)o.p.alive=o.b.hpNow>0;
 if(carrierDeck&&objective?.ship){const s=objective.ship,bed=bedAt(objective.x)-4,y=deckY(s,carrierWaterline());carrierDeck.y=Math.min(y,bed);carrierDeck.alive=!shipSunk(s)&&y<bed;}
 // Jets launch off the carrier's deck while it floats and the kaiju is near: each climbs to cruise altitude and then flies its run.
 for(const j of jetLaunch){j.t+=dt;const k=Math.min(1,j.t/BR.climb);j.u.y=j.from+(cruiseY('jet',j.u.x+j.u.w/2)-j.from)*k*k;}jetLaunch=jetLaunch.filter(j=>j.t<BR.climb&&j.u.hp>0);
 if(!block.target?.launch||!objective?.ship||objective.shattered||objective.ship.sinking)return;
 launchTimer-=dt;if(launchTimer>0)return;launchTimer=BR.launchEvery;
 const cx=objective.x,mid=camera+viewW()/2;if(Math.abs(cx-mid)>viewW()/2+200||Math.abs(cx-(player.x+bodyWidth()/2))>BR.range)return;
 if(carrierJetsUp()>=BR.maxJets)return;
 const side=player.x+bodyWidth()/2>=cx?1:-1,u=spawnUnit(military,'jet',cx,side),from=deckY(objective.ship,carrierWaterline())-u.h;u.y=from;jetLaunch.push({u,t:0,from});carrierJets.add(u);jetsLaunched++;
 burst(cx,from+8,'#e8f0f4',10);banner={label:'JET LAUNCHED',side:0,life:1.2};}
// ---- SF Act 3: the Golden Gate finale ----
// Kaiban waits on the span as a silhouette in the fog (dormant, untouchable) until the kaiju passes `wake`; then the shared rival moves run.
// On top of them: the fog charge (vanish, roar and silhouette, charge), the deck giving way under both kaiju at each health break, and
// the retreat at 0 health: it is not KO'd, it walks off into the fog (fading) while the main span comes down; once gone the city is won.
type Finale={woke:boolean,nextBreak:number,phase:'idle'|'vanish'|'telegraph'|'charge',t:number,cool:number,dir:number,charges:number,started:boolean,hit:boolean,startX:number,queue:{t:number,s:Span}[],breaks:number,climb:Climb|null,flood:Flood|null,tide:Tide|null,feed?:Feed|null};
let finale:Finale|null=null;
function setupFinale(){finale=null;cn=null;floodHook=null;eiffel=null;legHook=null;if(!block.finale||!rival)return;const f=block.finale,r=rival;
 r.x=f.x-r.w/2;r.y=groundAt(r.x+r.w/2)-r.h;r.face=-1;r.dormant=true;r.retreats=true;r.alpha=.28;
 finale={woke:false,nextBreak:0,phase:'idle',t:0,cool:GT.chargeEvery,dir:1,charges:0,started:false,hit:false,startX:0,queue:[],breaks:0,climb:null,flood:null,tide:null};if(f.perches)setupClimb(finale!);if(f.flood)setupFlood(finale!);if(f.tide)setupTide(finale!);if(f.feeders)setupFeed(finale!);if(f.cannon)setupCannon();}
// What the world tells the rival's kit (src/rival.ts RivalEnv): Tlezcatl's fire on the kaiju burns Belial's corrosion off faster, and a `finale.flood` level
// hands over its acid surface and crusts (card 7 builds the flood and sets `floodHook`; `floodStub` is the tests' stand-in).
let floodHook:{surface:number,crusts:Crust[]}|null=null,floodStub:{surface:number,crusts:Crust[]}|null=null;
// Myrmex (PAR card 5) is handed the level's perches (a climbing finale's ledges; `perchStub` is the tests' stand-in) and, only on a `finale.legs` level, the tower
// section the kaiju is corroding (`legHook`: card 7 builds the legs and sets it; `legStub` is the tests' stand-in).
let legHook:{x0:number,x1:number}|null=null,legStub:{x0:number,x1:number}|null=null,perchStub:{x0:number,x1:number,y:number}[]|null=null;
function myrmexEnv():RivalEnv{const c=finale?.climb,hs=eiffel?stageHeights(eiffel.stage):null;return {perches:perchStub??(c?c.perches.filter(p=>!hs||hs.includes(p.h)).map(p=>({x0:p.x0,x1:p.x1,y:perchY(p)})):null),leg:legStub??((block.finale as {legs?:unknown}|undefined)?.legs?legHook:null),floor:eiffel&&hs&&c?eiffelFloor(hs):null};}
// Over the Tour Eiffel his air posts hang over the tower's own floor where he is: its solid top under x (never inside a leg), and once the first leg has
// gone (the fight is up on the tower) never lower than the stage's lowest platform (he hovers over the first platform, not the lawn beneath it). With a
// floor set, pickPost (src/rival.ts) takes the other side of the kaiju over anything far above its own floor, so before the first break he hangs over the lawn.
function eiffelFloor(hs:number[]){const t=finale!.climb!.tower,lo=C.ground-Math.min(...hs);return (x:number)=>{if(x<t.x||x>t.x+t.w)return groundAt(x);const top=topAt(t,x,true)??groundAt(x);return eiffel!.stage?Math.min(top,lo):top;};}
// The debug hook's way to put a Myrmex rival on post i (src/rival.ts myrmexPosts; -1 = the air over him).
function perchMyrmex(i:number){const r=rival!,ps=myrmexPosts(r,buildings,myrmexEnv()),pcx=player.x+bodyWidth()/2,cx=r.x+r.w/2;
 const p=i<0?{x0:cx-r.w/2,x1:cx+r.w/2,y:hoverFloor(myrmexEnv(),cx)-MB.hoverHeight,air:true}:ps[i];if(!p)return null;r.windup=0;r.stagger=0;setPost(r,p,pcx);return {x0:p.x0,x1:p.x1,y:p.y,air:!!p.air,building:p.b?buildings.indexOf(p.b):-1};}
function rivalEnv(w:number,h:number):RivalEnv{if(rival?.myrmex)return myrmexEnv();if(rival?.atom){const fd=finale?.feed;return fd?{feed:feederLive()?FEEDER.rate:0,raveReady:finale!.nextBreak>=block.finale!.breaks.length}:{};}if(rival?.sarg)return {wet:sargWet??submerged(rival.x+rival.w/2)};if(!rival?.belial)return {};
 const box={x:player.x,y:player.y,w,h},fire=activeKaiju==='Tlézcatl'&&((!!jet&&jet.phase==='on')||pools.some(p=>!p.acid&&!p.venom&&p.life>0&&overlaps({x:p.x,y:groundAt(p.x)-26,w:p.w,h:28},box)));
 return {burnOff:fire,flood:floodStub??((block.finale as {flood?:unknown}|undefined)?.flood?floodHook:null)};}
const bossFrozen=()=>!!finale&&(!finale.woke||finale.phase!=='idle'||!!rival?.retreating||climbBusy()||floodBusy()||tideBusy()||feedBusy()||cnBusy());
function spanAt(x:number){return spans.findIndex(sp=>x>=sp.x0&&x<sp.x1);}
// The deck gives way under both kaiju (and the spans beside them), a beat after the warning.
function breakDeckUnder(a:number,b:number){const f=finale!,idx=new Set<number>();
 for(const x of [a,b]){const i=spanAt(x);if(i<0)continue;idx.add(i);if(spans[i-1])idx.add(i-1);if(spans[i+1])idx.add(i+1);}
 let k=0;for(const i of [...idx].sort((p,q)=>p-q))if(spans[i].alive)f.queue.push({t:.9+k++*.12,s:spans[i]});
 // The quake rocks Kaiban too: any move in progress is cancelled and he stays put until the spans have gone, so he goes into the bay with the kaiju.
 if(rival){rival.rocks=[];rival.charge=null;rival.windup=0;rival.stagger=Math.max(rival.stagger,.9+k*.12+.4);rival.cooldown=Math.max(rival.cooldown,1);}
 f.breaks++;shake=Math.max(shake,8);banner={label:'THE DECK IS GIVING WAY',side:0,life:1.6};action='THE DECK IS GIVING WAY';actionTime=1.4;}
function tickFinale(dt:number,w:number,h:number){const f=finale,r=rival;if(!f||!r||r.dead)return;if(cn){tickCannonFinale(dt,w);if(cn.phase!=='wait'&&cn.phase!=='drop')f.woke=true;return;}if(f.climb){tickClimbFinale(dt,w,h);return;}if(f.flood){tickFloodFinale(dt,w,h);return;}if(f.tide){tickTideFinale(dt,w,h);return;}if(f.feed){tickFeedFinale(dt,w,h);return;}
 for(const e of f.queue)if(e.t!==Infinity){e.t-=dt;if(e.t<=0){e.t=Infinity;if(e.s.alive)hitSpan(e.s,1e9,true);}}
 const pc=player.x+w/2,rc=()=>r.x+r.w/2,place=(x:number)=>{r.x=Math.max(0,Math.min(worldWidth-r.w,x));r.y=groundAt(r.x+r.w/2)-r.h;};
 if(!f.woke){if(pc>block.finale!.wake){f.woke=true;r.dormant=false;r.alpha=1;shake=Math.max(shake,GT.wakeShake);banner={label:'KAIBAN',side:0,life:2.6};action='KAIBAN EMERGES FROM THE FOG';actionTime=2.4;}else{r.alpha=.28+fogAt(block,pc)*.1;return;}}
 const frac=r.maxHP>0?r.hp/r.maxHP:0;
 while(f.nextBreak<block.finale!.breaks.length&&frac<=block.finale!.breaks[f.nextBreak]&&!r.retreating){f.nextBreak++;breakDeckUnder(pc,rc());}
 if(r.retreating){
  if(!f.started){f.started=true;f.phase='idle';r.hidden=false;
   // The main span comes down, south to north, as it goes.
   const ts=buildings.filter(b=>b.deco==='btower').sort((p,q)=>p.x-q.x);let k=0;for(const sp of spans)if(sp.alive&&ts.length===2&&sp.x0>=ts[0].x&&sp.x1<=ts[1].x+ts[1].w)f.queue.push({t:.6+k++*GT.collapseGap,s:sp});
   shake=Math.max(shake,12);banner={label:'KAIBAN RETREATS INTO THE FOG',side:0,life:3};action='KAIBAN RETREATS';actionTime=3;award(P.bossHP);}
  r.shots=[];r.rocks=[];r.charge=null;r.windup=0;const dir=Math.sign(rc()-pc)||1;r.face=dir;place(r.x+dir*GT.retreatSpeed*dt);r.alpha=Math.max(0,(r.alpha??1)-dt/GT.retreatFade);
  if(r.alpha<=0&&f.queue.every(e=>e.t===Infinity)){r.dead=true;r.retreated=true;}return;}
 // The fog charge.
 if(f.phase==='idle'){r.alpha=1;r.hidden=false;f.cool-=dt;if(f.cool<=0&&r.stagger<=0&&r.windup<=0){f.phase='vanish';f.t=GT.vanish;r.hidden=true;r.shots=[];r.rocks=[];r.charge=null;r.windup=0;}return;}
 f.t-=dt;
 if(f.phase==='vanish'){r.alpha=Math.max(.12,f.t/GT.vanish);if(f.t<=0){
   // Out in the fog on the side with room, facing the kaiju.
   let dir=pc<worldWidth*.5?1:-1;if(pc+dir*GT.fogDistance>worldWidth-r.w||pc+dir*GT.fogDistance<0)dir=-dir;f.dir=dir;place(pc+dir*GT.fogDistance-r.w/2);r.face=-dir;
   f.phase='telegraph';f.t=GT.telegraph;shake=Math.max(shake,10);banner={label:'KAIBAN ROARS IN THE FOG',side:0,life:GT.telegraph};action='SOMETHING IS COMING';actionTime=GT.telegraph;}return;}
 if(f.phase==='telegraph'){r.alpha=.32+.28*Math.abs(Math.sin(time*9));shake=Math.max(shake,2+4*(1-f.t/GT.telegraph));
  if(f.t<=0){f.phase='charge';f.hit=false;f.startX=rc();r.alpha=1;r.hidden=false;f.t=0;}return;}
 // Charging out of the fog: fast, straight at the kaiju, one hit on contact, then it runs on past.
 place(r.x-f.dir*GT.chargeSpeed*dt);r.alpha=1;
 if(!f.hit&&overlaps({x:r.x,y:r.y,w:r.w,h:r.h},{x:player.x,y:player.y,w,h:bodyHeight()})){f.hit=true;f.charges++;if(receiveHit(combat,GT.chargeDamage,'boss',GT.chargeKnock,-f.dir)>0){hurtFlash=MF.hurtFlash;hurtRed=true;}shake=Math.max(shake,9);}
 const past=(rc()-pc)*-f.dir>GT.chargeOvershoot,far=Math.abs(rc()-f.startX)>GT.fogDistance*2+GT.chargeOvershoot,edge=r.x<=0||r.x>=worldWidth-r.w;
 if(past||far||edge||f.t<-6){if(!f.hit)f.charges++;f.phase='idle';f.cool=GT.chargeEvery;r.cooldown=1.2;r.face=Math.sign(pc-rc())||1;}}
// ---- NYC Act 3: the Empire State finale (a climbing rival) ----
// Opt-in per level through `finale.perches` (src/levels.ts nycEmpire, src/config.ts EMPIRE). Tlézcatl is dormant (underground) until the kaiju passes `wake`; the
// street splits and he erupts out of it. He climbs the tower's setbacks ahead of the kaiju and fights from the ledges (`perches`, recomputed from the tower's
// parts, so a ledge that gives way is simply gone). At each health break the ledge under the kaiju is cut away and both drop a tier. The summit is the last
// stand. At 0 health he dives off the tower onto the cracked street and sinks into the magma; then the city is won.
type Perch={x0:number,x1:number,h:number};
type Seg={x0:number,y0:number,x1:number,y1:number,dur:number,arc:number};
type Climb={i:number,perches:Perch[],tower:typeof buildings[number]|null,move:{segs:Seg[],t:number,tele:number,toI:number,kind:'leap'|'climb'}|null,press:number,idle:number,
 pending:{t:number,j:number}|null,fall:{vy:number,toY:number,toI:number}|null,emerge:number,crackX:number,crackOpen:number,
 scars:{x:number,y0:number,y1:number}[],retreat:{t:number,dur:number,x0:number,y0:number,x1:number,y1:number,phase:'dive'|'sink',landed:boolean}|null,skipped:number,moves:{leap:number,climb:number}};
const climbBusy=()=>{const c=finale?.climb;return !!c&&(!!c.move||!!c.pending||!!c.fall||c.emerge>0);};
function perchesOf(b:typeof buildings[number]):Perch[]{const ps=(b.parts??[]).filter(p=>!p.spire),out:Perch[]=[],top=Math.max(...ps.map(p=>p.top));
 for(const p of ps){let segs:[number,number][]=[[p.x,p.x+p.w]];for(const q of ps)if(q.top>p.top)segs=segs.flatMap(([a,z])=>{if(q.x+q.w<=a||q.x>=z)return [[a,z]] as [number,number][];const o:[number,number][]=[];if(q.x>a)o.push([a,q.x]);if(q.x+q.w<z)o.push([q.x+q.w,z]);return o;});
  for(const [a,z] of segs)if(z-a>=EMP.ledge*.5||p.top===top&&z-a>=100)out.push({x0:b.x+a,x1:b.x+z,h:p.top});}
 return out.sort((p,q)=>p.h-q.h||p.x0-q.x0);}
function setupClimb(f:Finale){const r=rival!,fin=block.finale!,t=buildings.find(b=>b.x===fin.tower)??null;if(!t)return;
 const crack=fin.crack??fin.x;f.climb={i:-1,perches:fin.perches!.map(p=>({...p})),tower:t,move:null,press:0,idle:0,pending:null,fall:null,emerge:0,crackX:crack,crackOpen:0,scars:[],retreat:null,skipped:0,moves:{leap:0,climb:0}};
 // Underground until the wake: untouchable and unseen.
 r.x=crack-r.w/2;r.y=groundAt(crack)+r.h;r.face=-1;r.dormant=true;r.retreats=true;r.alpha=0;r.perch=null;
 if(fin.legs)setupEiffel(f.climb);}
const perchY=(p:Perch)=>(finale!.climb!.tower?.base??C.ground)-p.h;
const standX=(p:Perch,r:Rival)=>Math.max(p.x0,p.x1-r.w-12);
// The highest ledge whose surface the kaiju's feet have reached (-1 on the street, or when nowhere near the tower).
function kaijuLevel(feet:number,pcx:number){const c=finale!.climb!,t=c.tower!;if(pcx<t.x-420||pcx>t.x+t.w+420)return -1;let k=-1;c.perches.forEach((p,j)=>{if(feet<=perchY(p)+10&&pcx>=p.x0-EMP.ledge&&pcx<=p.x1+EMP.ledge)k=j;});return k;}
function setPerch(r:Rival,c:Climb,i:number){c.i=i;if(i<0){r.perch=null;r.y=groundAt(r.x+r.w/2)-r.h;}else{const p=c.perches[i];r.perch={x0:p.x0,x1:p.x1,y:perchY(p)};r.x=Math.max(p.x0,Math.min(p.x1-r.w,r.x));r.y=r.perch.y-r.h;}}
function cancelMoves(r:Rival){r.rocks=[];r.charge=null;r.windup=0;r.flame=null;r.dive=null;r.shots=[];}
// The path to the next ledge: a leap when the rise is short, else along the street/ledge to the wall, up it, and over the lip.
function planMove(r:Rival,c:Climb,toI:number):NonNullable<Climb['move']>{const to=c.perches[toI],y1=perchY(to)-r.h,x1=standX(to,r),y0=r.y,x0=r.x,rise=y0-y1;
 if(rise<=EMP.leapRise)return {kind:'leap',toI,t:0,tele:EMP.telegraph,segs:[{x0,y0,x1,y1,dur:EMP.leapTime,arc:120}]};
 const wallX=to.x0-r.w,mid=Math.max(0,Math.abs(wallX-x0))/380,up=Math.max(0,y0-y1)/EMP.climbSpeed;
 return {kind:'climb',toI,t:0,tele:EMP.telegraph,segs:[{x0,y0,x1:wallX,y1:y0,dur:Math.max(.05,mid),arc:0},{x0:wallX,y0,x1:wallX,y1,dur:up,arc:0},{x0:wallX,y0:y1,x1,y1,dur:.45,arc:40}]};}
function tickClimbFinale(dt:number,w:number,h:number){const f=finale!,c=f.climb!,r=rival!,pcx=player.x+w/2,rc=()=>r.x+r.w/2,frac=r.maxHP>0?r.hp/r.maxHP:0,E=EMP,base=c.tower?.base??C.ground,feet=player.y+h;
 c.crackOpen=Math.min(1,c.crackOpen+(c.crackOpen>0?dt/.8:0));
 if(eiffel){tickHiveFall(dt);
  // Tour Eiffel's wake: he comes down off his hive onto the first platform's edge.
  if(!f.woke){if(pcx<=block.finale!.wake)return;f.woke=true;r.dormant=false;r.alpha=1;r.cooldown=1.5;shake=Math.max(shake,10);banner={label:r.myrmex?'MYRMEX':bossName().toUpperCase(),side:0,life:2.8};action='THE SWARM STIRS · '+(r.myrmex?'MYRMEX':bossName().toUpperCase())+' COMES DOWN OFF THE HIVE';actionTime=2.6;}
  if(!r.retreating)tickEiffel(dt);}
 // The wake: the street splits and he erupts out of it.
 if(!f.woke){if(pcx<=block.finale!.wake)return;f.woke=true;c.crackOpen=.001;c.emerge=1.3;r.dormant=false;r.alpha=1;r.cooldown=2;
  shake=Math.max(shake,E.wakeShake);banner={label:'TLÉZCATL',side:0,life:2.8};action='THE STREET SPLITS · TLÉZCATL ERUPTS';actionTime=2.6;
  for(let k=0;k<E.pools;k++){const x=c.crackX+(k-(E.pools-1)/2)*70;lavaPool(r,x-34,68,groundAt(x),E.poolSeconds,E.poolDamage);}
  for(let k=0;k<5;k++)burst(c.crackX+(k-2)*30,groundAt(c.crackX)-6,k%2?'#ffb13b':'#e8401a',10);}
 if(r.retreating){return eiffel?tickEiffelRetreat(dt):tickClimbRetreat(dt,w,h);}
 if(c.emerge>0){c.emerge=Math.max(0,c.emerge-dt);r.y=groundAt(rc())-r.h+r.h*1.1*(c.emerge/1.3);shake=Math.max(shake,3);if(c.emerge===0){r.y=groundAt(rc())-r.h;r.stagger=.4;}return;}
 // A ledge giving way: the warning first (rumble, dust), then the cut.
 if(c.pending&&!c.move&&!c.fall){c.pending.t-=dt;shake=Math.max(shake,3+4*(1-Math.max(0,c.pending.t)/E.warn));
  if(eiffel){const lg=eiffel.legs[c.pending.j],q=lg?.boxes[0];if(q&&Math.random()<dt*24)burst(q.x0+Math.random()*(q.x1-q.x0),q.y0+Math.random()*(q.y1-q.y0),Math.random()<.5?'#8a6a48':'#cfc6a8',3);}
  else if(Math.random()<dt*20)burst(c.pending.j>=0?c.perches[c.pending.j].x0+Math.random()*(c.perches[c.pending.j].x1-c.perches[c.pending.j].x0):pcx,groundAt(pcx)-40-Math.random()*200,'#cfc6a8',3);
  if(c.pending.t<=0){const j=c.pending.j;c.pending=null;if(eiffel)eiffelBreak(j);else cutLedge(j);}return;}
 if(c.fall){const fl=c.fall;fl.vy+=1900*dt;r.y+=fl.vy*dt;if(r.y>=fl.toY){r.y=fl.toY;c.fall=null;setPerch(r,c,fl.toI);r.stagger=Math.max(r.stagger,E.stagger);r.cooldown=Math.max(r.cooldown,1.2);shake=Math.max(shake,9);burst(rc(),r.y+r.h,'#cfc6a8',8);}return;}
 // Breaks: the setback under the kaiju goes; on the summit (the last stand) nothing gives way.
 while(!eiffel&&f.nextBreak<block.finale!.breaks.length&&frac<=block.finale!.breaks[f.nextBreak]){f.nextBreak++;const k=kaijuLevel(feet,pcx);
  if(k===c.perches.length-1){c.skipped++;shake=Math.max(shake,6);banner={label:'THE MAST HOLDS',side:0,life:1.4};action='THE MAST HOLDS';actionTime=1.2;continue;}
  cancelMoves(r);r.stagger=Math.max(r.stagger,E.warn+.3);c.move=null;c.pending={t:E.warn,j:Math.max(0,k)};f.breaks++;shake=Math.max(shake,8);banner={label:'THE SETBACK IS GIVING WAY',side:0,life:1.6};action='THE SETBACK IS GIVING WAY';actionTime=1.4;}
 if(c.pending)return;
 // Moving between ledges: telegraph, then the leap or the climb.
 if(c.move){const m=c.move;
  if(m.tele>0){m.tele-=dt;r.face=m.kind==='climb'?1:-1;shake=Math.max(shake,1.5);if(m.tele<=0){action=m.kind==='leap'?'TLÉZCATL LEAPS':'TLÉZCATL CLIMBS';actionTime=1;}return;}
  m.t+=dt;let t=m.t;const segs=m.segs;let s=segs[segs.length-1],k=1;for(const sg of segs){if(t<=sg.dur){s=sg;k=sg.dur>0?t/sg.dur:1;break;}t-=sg.dur;}
  r.x=s.x0+(s.x1-s.x0)*k;r.y=s.y0+(s.y1-s.y0)*k-s.arc*4*k*(1-k);r.face=s.x1>s.x0+1?1:s.x1<s.x0-1?-1:r.face;
  if(m.t>=segs.reduce((a,q)=>a+q.dur,0)){c.move=null;r.x=segs[segs.length-1].x1;setPerch(r,c,m.toI);r.face=-1;c.press=0;c.idle=0;r.cooldown=1.2;r.stagger=.3;if(m.kind==='leap')c.moves.leap++;else c.moves.climb++;shake=Math.max(shake,4);burst(rc(),r.y+r.h,'#cfc6a8',6);}
  return;}
 // Idle on a ledge (or the street): pressed by the kaiju, or just ahead of it, he goes up.
 const ready=r.windup<=0&&r.stagger<=0&&!r.flame&&!r.dive&&!r.charge&&r.cooldown<=0.3,k=kaijuLevel(feet,pcx),near=k>=c.i&&(c.i>=0||Math.abs(pcx-rc())<450);
 if(near)c.press+=dt;c.idle+=dt;
 // Myrmex (his own perch kit, src/rival.ts) hops between the ledges by himself: the climb only keeps track of which one he is on.
 if(r.myrmex){c.i=r.perch?c.perches.findIndex(p=>Math.abs(perchY(p)-r.perch!.y)<3&&r.x+r.w/2>=p.x0-2&&r.x+r.w/2<=p.x1+2):-1;return;}
 if(ready&&c.i<c.perches.length-1&&(!eiffel||c.perches[c.i+1].h<=Math.max(...stageHeights(eiffel.stage)))&&(c.press>=E.press||c.idle>=(c.i<0?7:E.rest))){const m=planMove(r,c,c.i+1);cancelMoves(r);c.move=m;}
}
// The cut: the slab of the tier above the next one down is gone (its west face steps in to the next tier's), rubble falls to the street and the damage
// stays; the kaiju (no ledge under them now) drop, and Tlézcatl comes down with them.
function cutLedge(j:number){const f=finale!,c=f.climb!,r=rival!,t=c.tower!,E=EMP,pl=c.perches[j];if(!pl)return;
 const part=(t.parts??[]).find(p=>!p.spire&&p.top===pl.h&&t.x+p.x<=pl.x0+1&&t.x+p.x+p.w>=pl.x1-1);if(!part)return;
 const len=pl.x1-pl.x0,oldTop=pl.h,y0=t.base-oldTop,wasOn=c.i===j&&!!r.perch;
 const below=Math.max(0,...(t.parts??[]).filter(p=>!p.spire&&p.top<oldTop&&t.x+p.x<pl.x1&&t.x+p.x+p.w>pl.x0).map(p=>p.top));
 const newParts=(t.parts??[]).map(p=>p===part?{...p,x:p.x+len,w:p.w-len}:p);t.parts=newParts;resetParts(t);
 // Visible damage: a torn face from the old surface down to the ledge below, holes in it, rubble and dust.
 const faceX=pl.x1;c.scars.push({x:faceX,y0:t.base-oldTop,y1:t.base-below});
 for(let n=0;n<5;n++)t.holes.push({x:faceX-t.x+18+n*7,y:below+(oldTop-below)*(.15+.18*n),r:20+(n%3)*6,seed:(n+1)*7+c.scars.length*13});
 for(let n=0;n<E.rubble;n++)spawnSlabs(pl.x0+Math.random()*len,y0-Math.random()*40,Math.random()<.5?-1:1,t.color,1,false,1.4);
 for(let n=0;n<8;n++)burst(pl.x0+Math.random()*len,y0+Math.random()*60,'#d8cfb2',4);
 shake=Math.max(shake,14);banner={label:'THE TOWER GIVES WAY',side:0,life:1.6};action='A SETBACK COLLAPSES';actionTime=1.4;
 c.perches=perchesOf(t);
 // Where the kaiju land, and where he comes down: on the same new ledge (or the street).
 const pcx=player.x+bodyWidth()/2,landY=surfaceBelow(buildings,pcx,player.y+bodyHeight()-4),toY=surfaceBelow(buildings,r.x+r.w/2,r.y+r.h-4);
 const idx=(y:number)=>c.perches.findIndex(p=>Math.abs(perchY(p)-y)<3);
 let target=wasOn&&r.x+r.w/2>=pl.x0&&r.x+r.w/2<=pl.x1?toY:landY,ti=idx(target);
 if(!wasOn||!(r.x+r.w/2>=pl.x0&&r.x+r.w/2<=pl.x1)){if(ti>=0)r.x=standX(c.perches[ti],r);else r.x=Math.max(0,Math.min(worldWidth-r.w,pcx+80));}
 c.i=ti;r.perch=null;c.fall={vy:0,toY:target-r.h,toI:ti};c.press=0;c.idle=0;
 // Kaiju are rocked too.
 combat.knockback=0;}
function tickClimbRetreat(dt:number,w:number,h:number){const f=finale!,c=f.climb!,r=rival!,E=EMP;void w;void h;
 if(!c.retreat){cancelMoves(r);r.perch=null;c.move=null;c.pending=null;c.fall=null;r.hidden=false;f.started=true;const gy=groundAt(c.crackX),x1=c.crackX-r.w/2,dy=Math.max(0,gy-r.h-r.y);
  c.retreat={t:0,dur:Math.max(E.diveTime*.7,Math.sqrt(2*dy/2200)+.35),x0:r.x,y0:r.y,x1,y1:gy-r.h,phase:'dive',landed:false};r.face=x1>=r.x?1:-1;
  shake=Math.max(shake,12);banner={label:'TLÉZCATL RETREATS INTO THE MAGMA',side:0,life:3};action='TLÉZCATL RETREATS';actionTime=3;award(P.bossHP);}
 const m=c.retreat;m.t+=dt;r.alpha=1;
 if(m.phase==='dive'){const k=Math.min(1,m.t/m.dur);r.x=m.x0+(m.x1-m.x0)*k;r.y=m.y0+(m.y1-m.y0)*k*k-90*4*k*(1-k);
  if(k>=1){m.phase='sink';m.t=0;m.dur=E.sinkTime;m.landed=true;r.x=m.x1;r.y=m.y1;shake=Math.max(shake,14);for(let n=0;n<14;n++)burst(c.crackX+(n-7)*14,groundAt(c.crackX)-8,n%2?'#ffb13b':'#e8401a',6);
   for(let n=0;n<8;n++)lavaPool(r,c.crackX-90+n*22,44,groundAt(c.crackX),E.sinkTime+2,0);c.crackOpen=1;}return;}
 const k=Math.min(1,m.t/m.dur);r.y=m.y1+r.h*1.1*k;r.alpha=1-k*.6;if(Math.random()<dt*30)burst(c.crackX+(Math.random()-.5)*70,groundAt(c.crackX)-8,'#ff8a1f',2);
 if(k>=1){r.dead=true;r.retreated=true;r.alpha=0;}}
// ---- Paris level 9: the Tour Eiffel finale (a corrodable climbing finale) ----
// Opt-in per level through `finale.legs` (src/levels.ts parEiffel, src/config.ts EIFFEL), on top of the climbing finale (`finale.perches`: the platforms). Myrmex waits on
// the first platform until the kaiju passes `wake`. Each break needs BOTH his health at or under its fraction AND its tower section corroded through (acid wears it, any
// other hit chips it at EIFFEL.bluntIron); whichever lands second sets it off. Until the last section has gone his health stops at EIFFEL.floor (damage past a fraction
// is banked). The breaks rewrite the tower's parts: (1) the first leg goes and the first platform's west end drops to a ramp; (2) the supports and the second platform
// fall away; (3) the hive's mounting goes and the hive drops in a burst of drones. Then HP only. At 0 health he lifts off the summit and flies off south-east.
type Leg={boxes:{x0:number,x1:number,y0:number,y1:number}[],wear:number,chip:number,through:boolean,last:number,heat:number,broken:boolean,acid:number,blunt:number,fire:number};
type EiffelState={legs:Leg[],stage:number,tilt:number,hive:boolean,hiveFall:{x:number,y:number,vy:number,rot:number}|null,lift:{t:number,phase:'lift'|'fly',x0:number,y0:number}|null,
 stats:{breaks:number[],ramps:number,hiveDrops:number,floorHolds:number,healed:number}};
let eiffel:EiffelState|null=null;
const eiffelOn=()=>!!eiffel&&!!finale?.climb;
const isEiffelTower=(b:object)=>!!eiffel&&b===finale?.climb?.tower;
const curLeg=()=>eiffel&&eiffel.stage<eiffel.legs.length?eiffel.legs[eiffel.stage]:null;
const legSpan=(l:Leg)=>({x0:Math.min(...l.boxes.map(q=>q.x0)),x1:Math.max(...l.boxes.map(q=>q.x1))});
const inLeg=(l:Leg,x:number,y:number,pad=EIFFEL.pad)=>l.boxes.some(q=>x>=q.x0-pad&&x<=q.x1+pad&&y>=q.y0-pad&&y<=q.y1+pad);
// The kaiju is at the section: its body within `reach` of one of the boxes across and overlapping it in height.
function kaijuAtLeg(l:Leg){const w=bodyWidth(),h=bodyHeight(),R=EIFFEL.reach;return l.boxes.some(q=>player.x+w>=q.x0-R&&player.x<=q.x1+R&&player.y+h>=q.y0-EIFFEL.pad&&player.y<=q.y1+EIFFEL.pad);}
// The platform heights Myrmex (and a climbing rival) keeps to at each stage: the first platform, the second, the core's top, then the core's top and the summit.
const stageHeights=(i:number)=>[[EIFFEL.p1],[EIFFEL.p2],[EIFFEL.coreTop],[EIFFEL.coreTop,EIFFEL.summit]][Math.min(3,i)];
function setupEiffel(c:Climb){const fin=block.finale!,base=c.tower?.base??C.ground,r=rival!;
 eiffel={legs:fin.legs!.map(sec=>({boxes:sec.map(([x0,x1,h0,h1])=>({x0,x1,y0:base-h1,y1:base-h0})),wear:0,chip:0,through:false,last:-9,heat:0,broken:false,acid:0,blunt:0,fire:0})),stage:0,tilt:0,hive:true,hiveFall:null,lift:null,
  stats:{breaks:[],ramps:0,hiveDrops:0,floorHolds:0,healed:0}};
 c.perches=eiffelPerches(c.tower!);
 // He waits on the first platform (over the first leg), in plain view but untouchable until the wake.
 const i=c.perches.findIndex(p=>p.h===EIFFEL.p1);r.alpha=1;r.x=standX(c.perches[Math.max(0,i)],r);setPerch(r,c,Math.max(0,i));r.dormant=true;r.retreats=true;r.face=-1;c.crackX=fin.x;}
// The standable tops of the tower: every solid part's roof minus whatever stands within EIFFEL.clear... of it (the kaiju has to fit), at least 100 px wide; the
// same height and touching merge. Bottom first.
function eiffelPerches(t:typeof buildings[number]):Perch[]{const ps=(t.parts??[]).filter(p=>!p.spire),out:Perch[]=[],clear=200;
 for(const p of ps){let segs:[number,number][]=[[p.x,p.x+p.w]];
  for(const q of ps)if(q!==p&&q.top>p.top&&(q.base??0)<p.top+clear)segs=segs.flatMap(([a,z])=>{if(q.x+q.w<=a||q.x>=z)return [[a,z]] as [number,number][];const o:[number,number][]=[];if(q.x>a)o.push([a,q.x]);if(q.x+q.w<z)o.push([q.x+q.w,z]);return o;});
  for(const [a,z] of segs)out.push({x0:t.x+a,x1:t.x+z,h:p.top});}
 out.sort((p,q)=>p.h-q.h||p.x0-q.x0);const m:Perch[]=[];
 for(const p of out){const l=m[m.length-1];if(l&&l.h===p.h&&p.x0<=l.x1+1)l.x1=Math.max(l.x1,p.x1);else m.push({...p});}
 return m.filter(p=>p.x1-p.x0>=100);}
// A hit on the tower (from hit()): acid (the stream's ticks, Deluge drops) wears the current section, anything else chips it; it counts where it lands in the section, or,
// with no impact point, when the kaiju stands at it. The corrosion tick (acid with no impact point) does not count: only fresh acid wears a section.
function legStrike(damage:number,at:{x:number,y:number}|undefined,quiet:boolean){const l=curLeg();if(!l||l.through||!finale?.woke)return;
 const here=at?inLeg(l,at.x,at.y):kaijuAtLeg(l),E=EIFFEL;if(!here)return;
 if(acidNow){if(!at)return;l.wear+=damage*E.acid;l.last=time;l.acid++;}
 else{const fire=activeKaiju==='Tlézcatl'&&quiet;if(fire){l.heat=E.heatTime;l.fire++;}l.chip+=damage*E.bluntIron*(l.heat>0?1+E.heatBonus:1);l.blunt++;}
 legCheck(l);}
// An Acid Pounce landing on the section: a lump of wear.
function legPounce(cx:number,feet:number){const l=curLeg();if(!l||l.through||!finale?.woke||!inLeg(l,cx,feet))return;l.wear+=EIFFEL.pounce;l.last=time;l.acid++;legCheck(l);}
function legCheck(l:Leg){if(l.through||l.wear+l.chip<EIFFEL.legHP)return;l.through=true;shake=Math.max(shake,6);banner={label:'THE IRON IS EATEN THROUGH',side:0,life:1.6};action='CORRODED THROUGH';actionTime=1.4;
 const s=legSpan(l);for(let n=0;n<10;n++)burst(s.x0+Math.random()*(s.x1-s.x0),l.boxes[0].y0+Math.random()*(l.boxes[0].y1-l.boxes[0].y0),n%2?'#c8f03a':'#8a6a48',4);}
// Every frame on a legs level (from tickClimbFinale): wear decays out of the acid, heat cools, the hook and the floor follow the current section, and a break starts
// once both conditions hold.
function tickEiffel(dt:number){const e=eiffel!,c=finale!.climb!,r=rival!,f=finale!,E=EIFFEL,frac=r.maxHP>0?r.hp/r.maxHP:0;
 for(const l of e.legs){l.heat=Math.max(0,l.heat-dt);if(!l.through&&time-l.last>E.decayDelay)l.wear=Math.max(0,l.wear-E.legDecay*dt);}
 const l=curLeg();legHook=l&&f.woke?legSpan(l):null;
 if(f.woke&&E.standDown){military.spawnTimer=Math.max(military.spawnTimer,1);
  // and its aircraft over the arena peel off (away from the kaiju, climbing, holding fire) and leave the screen to despawn.
  const pcx=player.x+bodyWidth()/2;for(const u of military.units)if(u.hp>0&&UNITS[u.type].air){const d=Math.sign(u.x+u.w/2-pcx)||1;u.x+=d*E.airLeave*dt;u.y-=E.airLeave*.3*dt;u.face=d;u.cooldown=Math.max(u.cooldown,1);u.windup=0;}}
 r.hpFloor=e.stage<e.legs.length?E.floor*r.maxHP:0;if(r.hpFloor&&r.hp<=r.hpFloor+1e-6)e.stats.floorHolds++;
 if(c.pending||!l||!l.through||f.nextBreak>e.stage)return;
 if(frac<=block.finale!.breaks[e.stage]+1e-9){f.nextBreak=e.stage+1;f.breaks++;cancelMoves(r);c.move=null;c.pending={t:E.warn,j:e.stage};if(!r.myrmex)r.stagger=Math.max(r.stagger,E.warn+.3);
  shake=Math.max(shake,8);const msg=['THE LEG IS GIVING WAY','THE PLATFORM IS GIVING WAY','THE HIVE IS COMING LOOSE'][e.stage]??'THE TOWER GROANS';banner={label:msg,side:0,life:1.6};action=msg;actionTime=1.4;}}
// A break: the tower's parts are rewritten, the platforms (perches) recomputed, rubble falls.
function eiffelBreak(i:number){const e=eiffel!,c=finale!.climb!,r=rival!,t=c.tower!,E=EIFFEL,X0=t.x,base=t.base;
 const keep=(p:Part)=>{if(i===0)return !(p.x===E.legW[0]&&p.top===E.p1&&!p.base);if(i===1)return !(p.base===E.p1&&p.top===E.p2)&&!(p.top===E.p2&&p.x===E.deck2[0]);if(i===2)return !(p.x===E.mount[0]&&p.top===E.mountTop);return true;};
 let parts=(t.parts??[]).filter(keep);
 if(i===0){parts=parts.map(p=>p.top===E.p1&&p.base===E.p1-E.deckT?{...p,x:E.legW[1],w:E.w-E.legW[1]}:p);
  // The ramp: from the street EIFFEL.ramp px west of the tower up to the first platform's new west end. A girder walkway the shared ramp code walks (and nothing breaks).
  const n0=slopes.length;const lip=X0+E.legW[1]-E.landing;addRamp(X0-E.ramp,groundAt(X0-E.ramp),lip,base-E.p1,'girder',0);addRamp(lip,base-E.p1,X0+E.legW[1],base-E.p1,'girder',0);for(const s of slopes.slice(n0)){s.hp=s.max=1e9;}e.tilt=1;e.stats.ramps++;}
 if(i===2&&e.hive){e.hive=false;const hx=X0+(E.mount[0]+E.mount[1])/2,hy=base-(E.coreTop+E.mountTop)/2;e.hiveFall={x:hx,y:hy,vy:-120,rot:0};e.stats.hiveDrops++;
  for(let k=0;k<E.hiveBurst;k++)wasps.push({x:hx+(Math.random()-.5)*60,y:hy+(Math.random()-.5)*40,vx:0,vy:0,life:HIVE.life,sting:.5,target:null,seed:Math.random()*100,tr:[],wild:true,hx,hy});hiveBursts++;}
 const gone=(t.parts??[]).filter(p=>!parts.includes(p));t.parts=parts;resetParts(t);
 for(const p of gone){const y0=base-p.top,y1=base-(p.base??0);c.scars.push({x:X0+p.x+p.w/2,y0,y1});
  for(let n=0;n<Math.ceil(E.rubble/Math.max(1,gone.length));n++)spawnSlabs(X0+p.x+Math.random()*p.w,y0+Math.random()*(y1-y0),Math.random()<.5?-1:1,'#6d4f36',1,false,1.4);
  for(let n=0;n<8;n++)burst(X0+p.x+Math.random()*p.w,y0+Math.random()*(y1-y0),n%2?'#8a6a48':'#d8cfb2',4);}
 e.legs[i].broken=true;e.stage=i+1;e.stats.breaks.push(i);c.perches=eiffelPerches(t);
 shake=Math.max(shake,14);const msg=['THE TOWER LISTS','THE SECOND PLATFORM FALLS','THE HIVE FALLS'][i]??'THE TOWER GIVES WAY';banner={label:msg,side:0,life:1.8};action=msg;actionTime=1.6;
 // A stage won: the kaiju gets its breath back (`breakHeal` HP) and shakes off his poison.
 regenHP(combat,E.breakHeal);if(r.kpois)r.kpois.stacks=0;e.stats.healed+=E.breakHeal;
 // Myrmex takes to the air and finds a new perch by himself; a climbing rival comes down to whatever is under him.
 c.press=0;c.idle=0;
 if(r.myrmex){r.perch=null;r.roost=null;r.windup=0;c.i=-1;r.stagger=Math.min(r.stagger,.2);return;}
 const toY=Math.min(surfaceBelow(buildings,r.x+r.w/2,r.y+r.h-4),slopes.filter(s=>s.alive&&r.x+r.w/2>=s.x0&&r.x+r.w/2<=s.x1).map(s=>slopeY(s,r.x+r.w/2)).filter(y=>y>=r.y+r.h-4).reduce((a,y)=>Math.min(a,y),Infinity));
 const ti=c.perches.findIndex(p=>Math.abs(perchY(p)-toY)<3&&r.x+r.w/2>=p.x0-2&&r.x+r.w/2<=p.x1+2);r.perch=null;c.i=ti;c.fall={vy:0,toY:toY-r.h,toI:ti};}
// At 0 health: he lifts off (up past the summit, the swarm round him) and flies off south-east (east and up, fading); then the city is won.
function tickEiffelRetreat(dt:number){const e=eiffel!,f=finale!,c=f.climb!,r=rival!,E=EIFFEL;
 if(!e.lift){cancelMoves(r);r.perch=null;r.roost=null;r.flight=null;r.bombs=[];r.clouds=[];r.drones=[];c.move=null;c.pending=null;c.fall=null;r.hidden=false;f.started=true;r.hpFloor=0;legHook=null;
  e.lift={t:0,phase:'lift',x0:r.x,y0:r.y};r.face=1;shake=Math.max(shake,12);banner={label:'MYRMEX FLIES SOUTH-EAST',side:0,life:3};action=r.myrmex?'MYRMEX RETREATS':'THE RIVAL RETREATS';actionTime=3;award(P.bossHP);}
 const m=e.lift;m.t+=dt;r.alpha=1;
 if(m.phase==='lift'){const k=Math.min(1,m.t/E.liftTime),top=(c.tower?.base??C.ground)-E.summit-E.liftHeight-r.h;r.y=m.y0+(top-m.y0)*(1-(1-k)*(1-k));if(k>=1){m.phase='fly';m.t=0;m.x0=r.x;m.y0=r.y;}return;}
 const k=Math.min(1,m.t/E.flyTime);r.x=m.x0+E.flySpeed*m.t;r.y=m.y0-E.flySpeed*.22*m.t;r.alpha=1-k*k;
 if(k>=1){r.dead=true;r.retreated=true;r.alpha=0;}}
function tickHiveFall(dt:number){const h=eiffel?.hiveFall;if(!h)return;h.vy+=1600*dt;h.y+=h.vy*dt;h.rot+=dt*3;const g=Math.min(groundAt(h.x),surfaceBelow(buildings,h.x,h.y));
 if(h.y>=g-30){for(let n=0;n<16;n++)burst(h.x+(Math.random()-.5)*90,g-10,n%2?'#c99a3c':'#6b5326',6);shake=Math.max(shake,9);eiffel!.hiveFall=null;}}
// ---- Mexico City Act 3: the Estadio Azteca finale (a rising acid flood) ----
// ---- Sydney Act 3: the Opera House finale (SYD rework card 7; src/levels.ts sydOpera, src/config.ts OPERA) ----
// Opt-in per level through `finale.tide` (the tide) and `finale.holdfast` (the break rule). Sargathoth waits under the forecourt until the kaiju reaches the top of
// the stairs, then heaves up out of the harbour and the army stands down. A break needs his health at or under its fraction and, for the first OPERA.tears, a
// holdfast torn since the last break (card 5's `torn`), whichever comes second; until then his health stops at OPERA.floor. Each break raises the harbour's surface
// one step (OPERA.tide: the forecourt, the steps, round the low sails), heals the kaiju OPERA.breakHeal and clears Tangled. The water is ordinary water to the
// water code (wading, the deep), never harmful; he stands in it, so his holdfast heals there (src/rival.ts). At 0 health he lets go and slides into the harbour.
type Tide={level:number,broken:number,phase:'idle'|'warn'|'rise',t:number,from:number,to:number,base:number,surface:number|null,emerge:number,tornAt:number,retreat:{t:number,x:number}|null,healed:number,stoodDown:boolean};
const tideBusy=()=>{const td=finale?.tide;return !!td&&(td.emerge>0||!!td.retreat);};
function setupTide(f:Finale){const r=rival!,fin=block.finale!;
 f.tide={level:0,broken:0,phase:'idle',t:0,from:0,to:0,base:C.ground+6,surface:null,emerge:0,tornAt:0,retreat:null,healed:0,stoodDown:false};
 // Under the forecourt until the wake: untouchable and unseen.
 r.x=fin.x-r.w/2;r.y=groundAt(fin.x)+r.h;r.face=-1;r.dormant=true;r.retreats=true;r.alpha=0;}
const TIDE_BANNERS=['THE FORECOURT FLOODS','THE STEPS GO UNDER','ONLY THE SAILS STAND'];
function tideBreak(){const f=finale!,td=f.tide!,r=rival!,O=OPERA;f.nextBreak++;f.breaks++;td.broken++;td.tornAt=r.torn??0;
 regenHP(combat,O.breakHeal);td.healed+=O.breakHeal;if(r.ktangle)r.ktangle.stacks=0;
 const label=TIDE_BANNERS[Math.min(td.broken,TIDE_BANNERS.length)-1];shake=Math.max(shake,8);announce({label,side:0,life:2.2});action=label;actionTime=2;}
function tickTideFinale(dt:number,w:number,h:number){const f=finale!,td=f.tide!,r=rival!,O=OPERA,fin=block.finale!,pcx=player.x+w/2,frac=r.maxHP>0?r.hp/r.maxHP:0,rc=()=>r.x+r.w/2,sp=waterSpans()[0];
 // The wake: the harbour heaves and he comes up onto the forecourt.
 if(!f.woke){if(pcx<fin.wake)return;f.woke=true;td.emerge=O.emerge;r.dormant=false;r.alpha=1;r.cooldown=2;td.base=sp?sp[2]:C.ground+6;td.stoodDown=true;
  shake=Math.max(shake,O.wakeShake);banner={label:'SARGATHOTH',side:0,life:2.8};action='SARGATHOTH HEAVES UP OUT OF THE HARBOUR';actionTime=2.6;splash(rc(),groundAt(rc()),30);}
 if(td.emerge>0){td.emerge=Math.max(0,td.emerge-dt);r.y=groundAt(rc())-r.h+r.h*1.1*(td.emerge/O.emerge);shake=Math.max(shake,3);if(td.emerge===0){r.y=groundAt(rc())-r.h;r.stagger=.4;}}
 // The army stands down: no more squads, and its aircraft peel off (away from the kaiju, climbing, holding fire) and leave the screen to despawn.
 military.spawnTimer=Math.max(military.spawnTimer,1);
 for(const u of military.units)if(u.hp>0&&UNITS[u.type].air){const d=Math.sign(u.x+u.w/2-pcx)||1;u.x+=d*O.airLeave*dt;u.y-=O.airLeave*.3*dt;u.face=d;u.cooldown=Math.max(u.cooldown,1);u.windup=0;}
 // The breaks: health and (for the first `tears`, with finale.holdfast) a fresh tear, either order.
 const needTear=(i:number)=>!!fin.holdfast&&i<O.tears,torn=(r.torn??0)>td.tornAt;
 if(!r.retreating&&f.nextBreak<fin.breaks.length&&frac<=fin.breaks[f.nextBreak]+1e-9&&(!needTear(f.nextBreak)||torn))tideBreak();
 r.hpFloor=!r.retreating&&f.nextBreak<fin.breaks.length&&needTear(f.nextBreak)?O.floor*r.maxHP:0;
 // The tide: a step per break, a warning, then the climb.
 if(td.phase==='idle'&&td.level<td.broken&&td.level<O.tide.length){td.phase='warn';td.t=O.warn;}
 if(td.phase==='warn'){td.t-=dt;shake=Math.max(shake,1.5+2*(1-Math.max(0,td.t)/O.warn));if(td.t<=0){td.phase='rise';td.t=O.rise;td.from=td.surface??(sp?sp[2]:td.base);td.to=Math.min(td.base,C.ground-O.tide[td.level]);}}
 else if(td.phase==='rise'){td.t-=dt;const k=1-Math.max(0,td.t)/O.rise,e=k*k*(3-2*k);td.surface=td.from+(td.to-td.from)*e;shake=Math.max(shake,2);if(td.t<=0){td.surface=td.to;td.level++;td.phase='idle';}}
 if(sp&&td.surface!==null)sp[2]=td.surface;
 if(r.retreating)tickTideRetreat(dt);}
// ---- HK card 9: the feeder finale (Central; src/config.ts FEEDER, BlockDef finale.feeders) ----
// `feeders` the buildings feeding him, one per break; `emerge` s left of his rise out of the harbour; the retreat out to sea once he is down.
type Feed={feeders:(typeof buildings[number]|null)[],emerge:number,retreat:{t:number}|null,breaksAt:number[]};
const feedStats={broken:0,felled:0,bandsOut:0,fed:0};
function setupFeed(f:Finale){const r=rival!,fin=block.finale!;for(const k of Object.keys(feedStats) as (keyof typeof feedStats)[])feedStats[k]=0;
 const at=(x:number)=>buildings.find(b=>b.x<=x&&b.x+b.w>=x&&b.kind!=='tiny')??null;
 f.feed={feeders:fin.feeders!.map(at),emerge:0,retreat:null,breaksAt:[]};
 // Under the harbour until the wake: untouchable and unseen.
 r.x=fin.x-r.w/2;r.y=groundAt(fin.x)+r.h;r.face=-1;r.dormant=true;r.retreats=true;r.alpha=0;}
const feedBusy=()=>{const fd=finale?.feed;return !!fd&&(fd.emerge>0||!!fd.retreat);};
// This phase's feeder, while it stands (none after the last break).
function feederNow(){const f=finale,fd=f?.feed;if(!f||!fd)return null;const b=fd.feeders[f.nextBreak];return b&&b.hpNow>0?b:null;}
const feederLive=()=>!!feederNow()&&!!finale?.woke&&!rival?.retreating&&!rival?.dead;
function tickFeedFinale(dt:number,w:number,h:number){const f=finale!,fd=f.feed!,r=rival!,fin=block.finale!,pcx=player.x+w/2,frac=r.maxHP>0?r.hp/r.maxHP:0,rc=()=>r.x+r.w/2;
 if(!f.woke){if(pcx<fin.wake)return;f.woke=true;fd.emerge=FEEDER.emerge;r.dormant=false;r.alpha=1;r.cooldown=2;
  shake=Math.max(shake,FEEDER.wakeShake);banner={label:'ATOMOTITAN',side:0,life:2.8};action='ATOMOTITAN RISES OUT OF THE HARBOUR';actionTime=2.6;splash(rc(),waterAt(rc())??groundAt(rc()),30);}
 if(fd.emerge>0){fd.emerge=Math.max(0,fd.emerge-dt);r.y=groundAt(rc())-r.h+r.h*1.1*(fd.emerge/FEEDER.emerge);shake=Math.max(shake,3);if(fd.emerge===0){r.y=groundAt(rc())-r.h;r.stagger=.4;}}
 // The army stands down for the fight: no more squads, and the aircraft leave.
 military.spawnTimer=Math.max(military.spawnTimer,1);
 for(const u of military.units)if(u.hp>0&&UNITS[u.type].air){const d=Math.sign(u.x+u.w/2-pcx)||1;u.x+=d*OPERA.airLeave*dt;u.y-=OPERA.airLeave*.3*dt;u.face=d;u.cooldown=Math.max(u.cooldown,1);u.windup=0;}
 if(feederLive())feedStats.fed+=dt;
 // A feeder falling is counted once.
 for(const b of fd.feeders)if(b&&b.hpNow<=0&&!fd.breaksAt.includes(fd.feeders.indexOf(b))){fd.breaksAt.push(fd.feeders.indexOf(b));feedStats.felled++;if(fd.feeders.indexOf(b)===f.nextBreak){banner={label:'FEEDER DOWN',side:0,life:1.6};}}
 // The breaks: his health at the fraction AND this phase's feeder down, either order. While it stands he can't be driven under the break.
 const i=f.nextBreak;if(!r.retreating&&i<fin.breaks.length){const felled=!feederNow();
  if(frac<=fin.breaks[i]+1e-9&&felled)feedBreak();
  r.hpFloor=!felled?fin.breaks[i]*r.maxHP:0;}else r.hpFloor=0;
 if(r.retreating)tickFeedRetreat(dt);}
const FEED_BANNERS=['THE HARBOURFRONT GOES DARK','THE TOWERS GO DARK'];
function feedBreak(){const f=finale!,fin=block.finale!,r=rival!,i=f.nextBreak;f.nextBreak++;f.breaks++;feedStats.broken++;regenHP(combat,FEEDER.breakHeal);
 const band=fin.bands?.[i];if(band!==undefined){bandsOut.add(band);feedStats.bandsOut++;power=gridNow();}
 r.windup=0;r.abeam=null;r.stagger=Math.max(r.stagger,1);shake=Math.max(shake,8);
 if(f.nextBreak>=fin.breaks.length){lightsOut();announce({label:'LIGHTS OUT',side:0,life:2.4});action='ONLY HIS PLATES ARE LIT';actionTime=2;}
 else{const label=FEED_BANNERS[Math.min(i,FEED_BANNERS.length-1)];announce({label,side:0,life:2.2});action=label;actionTime=2;}}
// The retreat: his plates go out and he wades back into the harbour, heading out north-east for Tokyo, glowing faintly under the water.
function tickFeedRetreat(dt:number){const fd=finale!.feed!,r=rival!;
 if(!fd.retreat){r.windup=0;r.abeam=null;r.rave=null;r.swing=null;r.hop=null;r.plate=0;finale!.started=true;fd.retreat={t:0};shake=Math.max(shake,12);
  banner={label:'ATOMOTITAN WADES BACK OUT',side:0,life:3};action='ATOMOTITAN RETREATS';actionTime=3;award(P.bossHP);}
 const m=fd.retreat;m.t+=dt;r.face=1;r.x=Math.min(worldWidth-r.w,r.x+FEEDER.retreatSpeed*dt);r.y=groundAt(r.x+r.w/2)-r.h+Math.min(r.h,m.t/FEEDER.retreatFade*r.h);
 r.alpha=Math.max(0,1-m.t/FEEDER.retreatFade);if(r.alpha<=0){r.dead=true;r.retreated=true;}}
// The feeder's arc: a pink bolt from the tower's top to his plates, jittering; the tower ringed in pink.
function drawFeed(){const f=finale,fd=f?.feed,r=rival;if(!fd||!r)return;const b=feederNow();if(!b)return;const top=b.base-b.h,bx=b.x+b.w/2-camera;
 ctx.globalAlpha=.35+.25*Math.abs(Math.sin(time*6));ctx.strokeStyle='#ff5fa8';ctx.lineWidth=3;ctx.strokeRect(b.x-camera-3,top-3,b.w+6,b.h+3);ctx.lineWidth=1;ctx.globalAlpha=1;
 text('FEEDER',bx,top-12,9,'#ff9ccc','center');
 if(!feederLive())return;const tx=r.x+r.w/2-camera,ty=r.y+r.h*.2;
 for(const [wd,col] of [[5,'#d46fae'],[2,'#ffe6f4']] as [number,string][]){ctx.strokeStyle=col;ctx.lineWidth=wd;ctx.beginPath();ctx.moveTo(bx,top);for(let k=1;k<8;k++){const t=k/8;ctx.lineTo(bx+(tx-bx)*t+(Math.random()-.5)*26,top+(ty-top)*t+(Math.random()-.5)*26);}ctx.lineTo(tx,ty);ctx.stroke();}ctx.lineWidth=1;}
function feedDebug(){const f=finale,fd=f?.feed;if(!fd)return null;const b=feederNow();return {...feedStats,next:f!.nextBreak,feeder:b?{i:buildings.indexOf(b),x:b.x,w:b.w,h:b.h,hp:b.hpNow,base:b.base}:null,feeders:fd.feeders.map(x=>x?buildings.indexOf(x):-1),live:feederLive(),bandsOut:[...bandsOut],floor:rival?.hpFloor??0,emerge:fd.emerge,retreat:!!fd.retreat};}
// The retreat: he lets go of the point and slides east into the harbour, going under; then the city is won.
function tickTideRetreat(dt:number){const f=finale!,td=f.tide!,r=rival!,O=OPERA;
 if(!td.retreat){cancelMoves(r);r.sline=null;r.anchor=0;r.hidden=false;f.started=true;td.retreat={t:0,x:r.x+r.w/2};shake=Math.max(shake,12);
  banner={label:'SARGATHOTH LETS GO OF THE POINT',side:0,life:3};action='SARGATHOTH RETREATS';actionTime=3;award(P.bossHP);}
 const m=td.retreat;m.t+=dt;r.face=1;r.x=Math.min(worldWidth-r.w,r.x+O.retreatSpeed*dt);m.x=r.x+r.w/2;r.y=groundAt(r.x+r.w/2)-r.h+Math.min(r.h,m.t/O.retreatFade*r.h);
 r.alpha=Math.max(0,1-m.t/O.retreatFade);if(r.alpha<=0){r.dead=true;r.retreated=true;}}
// The sails over their roofs (art only: the footing is the terrain), the forecourt's paving, and his wake heading out north once he has let go.
function drawSails(){if(!block.finale?.tide)return;const O=OPERA,k=C.cityScale,vw=viewW();
 for(const [a,z,rise] of O.sails){const x0=a*k-camera,x1=z*k-camera;if(x1<-40||x0>vw+40)continue;const top=C.ground-rise*k,w=x1-x0,hh=O.shell*(rise>130?1.25:1);
  for(let n=0;n<3;n++){const s=x0+w*(.05+n*.3),e=s+w*.42,t=hh*(1-n*.18);
   poly([[s,top],[s+w*.05,top-t*.55],[s+w*.16,top-t],[e,top-t*.25],[e,top]],n%2?'#ecebe2':'#f6f5ee');ctx.strokeStyle='#cfccbd';ctx.lineWidth=1;
   for(let q=1;q<4;q++){ctx.beginPath();ctx.moveTo(s+w*.16,top-t);ctx.lineTo(s+(e-s)*q/4,top);ctx.stroke();}}
  rect(x0,top-6,w,6,'#c9b89a');}
 const m=finale?.tide?.retreat;if(m){const x=m.x-camera,y=(waterSpans()[0]?.[2]??C.ground)+2;ctx.strokeStyle='rgba(244,251,255,.8)';ctx.lineWidth=2;
  for(let n=1;n<6;n++){const d=n*38+m.t*60;ctx.beginPath();ctx.moveTo(x-d,y+n*2);ctx.lineTo(x,y);ctx.lineTo(x+d*.4,y+n*2);ctx.stroke();}ctx.lineWidth=1;}}
function tideDebug(){const td=finale?.tide;return td?{level:td.level,broken:td.broken,phase:td.phase,surface:td.surface,base:td.base,emerge:td.emerge,tornAt:td.tornAt,retreat:!!td.retreat,healed:td.healed,stoodDown:td.stoodDown,
 hpFloor:rival?.hpFloor??0,woke:!!finale?.woke,breaks:finale?.breaks??0}:null;}
// Opt-in per level through `finale.flood` (src/levels.ts mexAzteca, src/config.ts AZTECA/FLOOD). The level carries a `water` span over the bowl whose surface starts below the pitch; this raises it. Belial is dormant
// (underground) until the kaiju passes `wake`; the pitch splits at centre field and he comes up. At each health break (`finale.breaks`) the drains bubble (`FLOOD.warn` s), then the surface eases up to the next of
// `FLOOD.levels` over `FLOOD.rise` s: pitch, lower tiers, upper tiers, rim. It is ordinary water to the water code (depth bands, wading, drowning, troops and wrecks sinking) and burns the kaiju (never a rival). The
// player's lava landing on it cools into crusts (floodCrust, one-way platforms on the surface), and the rim walkway (a platform over the upper tiers) opens from break `FLOOD.rimFrom`. At 0 health the rival dives
// down the drain at centre field. `floors` is what the player can stand on: the crusts and the open rim, read by the player's physics like the elevated railway's spans.
type Floe=Crust&{life:number,max:number,sink:number,paid:boolean};
type Flood={level:number,broken:number,phase:'idle'|'warn'|'rise',t:number,from:number,to:number,surface:number,crusts:Floe[],floors:{x:number,w:number,y:number}[],rim:{x0:number,x1:number,y:number,open:boolean},
 crackX:number,crackOpen:number,emerge:number,dmgT:number,retreat:{t:number,dur:number,x0:number,y0:number,x1:number,y1:number,phase:'dive'|'sink'}|null,formed:number,carried:number,dissolved:number,expired:number,burned:number};
const floodBusy=()=>{const fl=finale?.flood;return !!fl&&(fl.emerge>0||!!fl.retreat);};
const asc=(n:number)=>Math.round(n*C.cityScale);
function setupFlood(f:Finale){const r=rival!,fin=block.finale!,A=AZTECA,dry=C.ground+400,cx=fin.crack??fin.x;
 f.flood={level:0,broken:0,phase:'idle',t:0,from:dry,to:dry,surface:dry,crusts:[],floors:[],rim:{x0:asc(A.rimX[0]),x1:asc(A.rimX[1]),y:C.ground-A.upper-A.rim,open:false},crackX:cx,crackOpen:0,emerge:0,dmgT:0,retreat:null,formed:0,carried:0,dissolved:0,expired:0,burned:0};
 // Underground until the wake: untouchable and unseen.
 r.x=cx-r.w/2;r.y=groundAt(cx)+r.h;r.face=-1;r.dormant=true;r.retreats=true;r.alpha=0;}
const floodWet=()=>{const fl=finale?.flood;return !!fl&&fl.surface<C.ground-4;};
// The flood's surface y where a falling lava glob would meet it at x: null unless the flood is up and the ground there is under it.
function floodSurfaceAt(x:number){const fl=finale?.flood;return fl&&finale!.woke&&fl.surface<C.ground-4&&submerged(x)?fl.surface:null;}
// Lava landing on the flood (a Magma Dive's pool or globs, the Eruption's globs, `VOLCANO` bombs): it cools into a crust on the surface as wide as the lava (at least FLOOD.crustMin), or refreshes the crust it fell on.
function floodCrust(cx:number,w:number){const fl=finale?.flood,F=FLOOD;if(!fl||floodSurfaceAt(cx)===null)return false;
 const live=fl.crusts.find(c=>c.sink<=0&&!c.dissolved&&cx>=c.x&&cx<=c.x+c.w);
 if(live){live.life=F.crustLife;live.max=F.crustLife;burst(cx,live.y-2,'#ffb13b',5);return true;}
 const cw=Math.max(F.crustMin,w*F.crustSpread);fl.crusts.push({x:cx-cw/2,w:cw,y:fl.surface-F.lift,life:F.crustLife,max:F.crustLife,sink:0,paid:false});fl.formed++;
 const live2=fl.crusts.filter(c=>c.sink<=0);if(live2.length>F.maxCrusts){live2.sort((p,q)=>p.life-q.life)[0].life=0;}
 for(let k=0;k<10;k++)particles.push({x:cx+(Math.random()-.5)*cw,y:fl.surface-4,vx:(Math.random()-.5)*120,vy:-(40+Math.random()*120),life:.5+Math.random()*.4,color:k%2?'#ffb13b':'#d9f06a',size:2+Math.floor(Math.random()*3)});
 splash(cx,fl.surface,8);shake=Math.max(shake,3);return true;}
// The rival keeps to the dry tiers when it is not Belial: pushed back to the nearest dry ground whenever any part of it would stand in the flood.
function keepToTiers(r:Rival){if(!finale?.flood||!floodWet())return;const gap=FLOOD.shoreGap,x=nearestDry(r.x-gap,r.w+2*gap,worldWidth)+gap;if(Math.abs(x-r.x)>.5){r.x=Math.max(0,Math.min(worldWidth-r.w,x));r.y=groundAt(r.x+r.w/2)-r.h;}}
function tickFloodFinale(dt:number,w:number,h:number){const f=finale!,fl=f.flood!,r=rival!,A=AZTECA,F=FLOOD,pcx=player.x+w/2,frac=r.maxHP>0?r.hp/r.maxHP:0,rc=()=>r.x+r.w/2;
 // The wake: the pitch splits and he comes up out of the drain.
 if(!f.woke){if(pcx<=block.finale!.wake){floodHook=null;return;}f.woke=true;fl.crackOpen=.001;fl.emerge=A.emerge;r.dormant=false;r.alpha=1;r.cooldown=2;
  shake=Math.max(shake,A.wakeShake);banner={label:'BELIAL',side:0,life:2.8};action='THE PITCH SPLITS · BELIAL RISES';actionTime=2.6;
  for(let k=0;k<14;k++)burst(fl.crackX+(k-7)*16,groundAt(fl.crackX)-6,k%2?'#b8e63a':'#5f8f1c',8);}
 fl.crackOpen=Math.min(1,fl.crackOpen+(fl.crackOpen>0?dt/A.crackSeconds:0));
 if(fl.emerge>0){fl.emerge=Math.max(0,fl.emerge-dt);r.y=groundAt(rc())-r.h+r.h*1.1*(fl.emerge/A.emerge);shake=Math.max(shake,3);if(fl.emerge===0){r.y=groundAt(rc())-r.h;r.stagger=.4;}}
 // Health breaks: one more flood step each.
 while(f.nextBreak<block.finale!.breaks.length&&frac<=block.finale!.breaks[f.nextBreak]&&!r.retreating){f.nextBreak++;fl.broken++;f.breaks++;}
 if(fl.broken>=F.rimFrom&&!fl.rim.open){fl.rim.open=true;banner={label:'THE ROOF RING IS OPEN',side:0,life:2};action='THE ROOF RING IS OPEN';actionTime=1.8;}
 if(!r.retreating){
  if(fl.phase==='idle'&&fl.level<fl.broken&&fl.level<F.levels.length){fl.phase='warn';fl.t=F.warn;banner={label:'THE DRAINS ARE BACKING UP',side:0,life:F.warn};action='THE DRAINS ARE BACKING UP';actionTime=F.warn;}
  if(fl.phase==='warn'){fl.t-=dt;shake=Math.max(shake,1.5+3*(1-Math.max(0,fl.t)/F.warn));
   if(fl.t<=0){fl.phase='rise';fl.t=F.rise;fl.from=fl.surface;fl.to=C.ground-F.levels[fl.level];}}
  else if(fl.phase==='rise'){fl.t-=dt;const k=1-Math.max(0,fl.t)/F.rise,e=k*k*(3-2*k);fl.surface=fl.from+(fl.to-fl.from)*e;shake=Math.max(shake,2);
   if(fl.t<=0){fl.surface=fl.to;fl.level++;fl.phase='idle';}}}
 const sp=waterSpans()[0];if(sp)sp[2]=fl.surface;
 // Crusts ride the surface; anything standing on one is carried with it. They crack, then sink; Belial's vomit eats one at once.
 const feet=player.y+h;
 for(const c of fl.crusts){if(c.dissolved&&c.life>0)c.life=0;
  if(c.life>0)c.life-=dt;else c.sink=Math.min(1,c.sink+dt/(c.dissolved?F.melt:F.sink));
  const y=fl.surface-F.lift+c.sink*40,dy=y-c.y;
  if(player.grounded&&!drown&&player.x+w>c.x&&player.x<c.x+c.w&&Math.abs(feet-c.y)<=4){if(dy)player.y+=dy;if(!c.paid){c.paid=true;fl.carried++;award(F.crustPoints);}}
  c.y=y;if(c.life<=0&&Math.random()<dt*10)particles.push({x:c.x+Math.random()*c.w,y:c.y,vx:0,vy:-30,life:.5,color:'#cfc6a8',size:2});}
 for(const c of fl.crusts)if(c.sink>=1){if(c.dissolved)fl.dissolved++;else fl.expired++;}
 fl.crusts=fl.crusts.filter(c=>c.sink<1);
 fl.floors=[...fl.crusts.filter(c=>c.sink<.6).map(c=>({x:c.x,w:c.w,y:c.y})),...(fl.rim.open?[{x:fl.rim.x0,w:fl.rim.x1-fl.rim.x0,y:fl.rim.y}]:[])];
 // The rival's view of the flood (Belial's submerge and crust moves read it; a dry bowl is not a flood to him).
 floodHook=floodWet()&&f.woke&&!r.retreating?{surface:fl.surface,crusts:fl.crusts}:null;
 // Acid burns whatever of the kaiju is in it (Belial the kaiju is immune); a rival is never hurt by it.
 if(f.woke&&!combat.dead&&!drown&&!isBelial()&&footBand()!=='dry'){fl.dmgT+=dt;if(fl.dmgT>=F.tick){fl.dmgT=0;const a=receiveHit(combat,ACID.perSecond*F.tick,'environment');
   if(a>0){fl.burned+=a;for(let k=0;k<4;k++)particles.push({x:player.x+Math.random()*w,y:Math.min(feet,waterAt(pcx)??feet)-2,vx:(Math.random()-.5)*60,vy:-(30+Math.random()*60),life:.5,color:'#b8e63a',size:2+Math.floor(Math.random()*2)});}}}
 else fl.dmgT=0;
 if(r.retreating)tickFloodRetreat(dt);}
// The retreat: at 0 health the rival leaps into the acid at centre field and goes down the drain; once gone the city is won.
function tickFloodRetreat(dt:number){const f=finale!,fl=f.flood!,r=rival!,F=FLOOD;
 if(!fl.retreat){cancelMoves(r);r.hidden=false;f.started=true;const gy=groundAt(fl.crackX),x1=fl.crackX-r.w/2,dy=Math.max(0,gy-r.h-r.y);
  fl.retreat={t:0,dur:Math.max(F.retreatDive,Math.sqrt(2*dy/2200)+.35),x0:r.x,y0:r.y,x1,y1:gy-r.h,phase:'dive'};r.face=x1>=r.x?1:-1;fl.crackOpen=Math.max(fl.crackOpen,.5);
  shake=Math.max(shake,12);banner={label:'BELIAL DIVES FOR THE DRAIN',side:0,life:3};action='BELIAL RETREATS';actionTime=3;award(P.bossHP);}
 const m=fl.retreat;m.t+=dt;r.alpha=1;
 if(m.phase==='dive'){const k=Math.min(1,m.t/m.dur);r.x=m.x0+(m.x1-m.x0)*k;r.y=m.y0+(m.y1-m.y0)*k*k-F.diveHeight*4*k*(1-k);
  if(k>=1){m.phase='sink';m.t=0;m.dur=F.retreatSink;r.x=m.x1;r.y=m.y1;fl.crackOpen=1;shake=Math.max(shake,14);splash(fl.crackX,Math.min(waterAt(fl.crackX)??m.y1,m.y1),26);
   for(let n=0;n<14;n++)burst(fl.crackX+(n-7)*14,Math.min(fl.surface,groundAt(fl.crackX))-8,n%2?'#b8e63a':'#5f8f1c',6);}return;}
 const k=Math.min(1,m.t/m.dur);r.y=m.y1+r.h*1.1*k;r.alpha=1-k*.6;if(Math.random()<dt*30)burst(fl.crackX+(Math.random()-.5)*70,Math.min(fl.surface,groundAt(fl.crackX))-8,'#b8e63a',2);
 if(k>=1){r.dead=true;r.retreated=true;r.alpha=0;}}
// ---- Phase 5: fire, rubble, city twists ----
const style=()=>CITIES[cityIndex].style;
// Sydney's southerly buster: the wind's direction along x on this level (+1 east, -1 west), 0 in every other city.
// The southerly buster: opt-in per level (BlockDef.wind), Sydney style only. A Sydney level without the field has no wind (SYD rework card 1: was a default of 1).
const windDir=():number=>style()==='syd'?(block.wind??0):0;
// Burning buildings: heat 0..1 climbs while it burns; the next tick of damage / spread is due at `tick` / `spread`.
let blazes=new Map<object,{heat:number,tick:number,spread:number}>(),mounded=new Set<object>(),exposure=new Map<object,number>();
// Exposure: fire next to a building builds up; at 1 it catches (deterministic, so fire spreads predictably).
function expose(b:typeof buildings[number],amount:number){if(blazes.has(b)||b.hpNow<=0)return;const e=(exposure.get(b)??0)+amount;if(e>=1){exposure.delete(b);setAlight(b);}else exposure.set(b,e);}
// Xochimilco's ahuejotes are `tiny` props that can still burn (opt-in by prop: no other level has one).
const burnable=(b:{kind:string,prop?:string})=>b.kind!=='tiny'||b.prop==='ahuejote';
function setAlight(b:typeof buildings[number]){if(b.hpNow<=0||!burnable(b)||b.role||blazes.has(b)||blazes.size>=(block.fireCap??FI.cap))return false;blazes.set(b,{heat:FI.start,tick:time+.5,spread:time+FI.spreadEvery});return true;}
function douse(x:number,r:number){for(const b of [...blazes.keys()] as (typeof buildings[number])[])if(Math.abs(b.x+b.w/2-x)<r+b.w/2){blazes.delete(b);for(let n=0;n<6;n++)particles.push({x:b.x+Math.random()*b.w,y:b.base-b.h*Math.random(),vx:0,vy:-60,life:.6,color:'#d9dde0',size:3});}}
function tickFire(dt:number){const rain=!!moodNow().rain,wd=windDir();
 for(const [o,f] of [...blazes]){const b=o as typeof buildings[number];if(b.hpNow<=0||b.topple||b.lifted){blazes.delete(b);continue;}
  f.heat=Math.min(1,f.heat+FI.grow*(rain?.5:1)*(b.bamboo&&!peeled.has(b)?BAMBOO.fireGrow:1)*dt);
  if(time>=f.tick){f.tick=time+.5;hit(b,FI.dps*f.heat*.5,true,player.face,undefined,true);}
  if(time>=f.spread){f.spread=time+FI.spreadEvery;tarpSpread(b,f.heat,rain);for(const t of buildings)if(t!==b&&t.hpNow>0&&!blazes.has(t)&&burnable(t)&&!t.role){const gap=Math.max(t.x-(b.x+b.w),b.x-(t.x+t.w));if(gap<FI.reach)expose(t,FI.spreadChance*f.heat*(rain?.5:1)*(wd?(Math.sign(t.x-b.x)===wd?TW.windDown:TW.windUp):1));}
   // Sydney: embers ride the wind over one gap, to the nearest building downwind when it stands beyond the ordinary reach.
   if(wd){let next:typeof buildings[number]|null=null,ng=Infinity;for(const t of buildings)if(t!==b&&t.hpNow>0&&t.kind!=='tiny'&&!t.role&&Math.sign(t.x-b.x)===wd){const gap=wd>0?t.x-(b.x+b.w):b.x-(t.x+t.w);if(gap<ng){ng=gap;next=t;}}
    if(next&&ng>=FI.reach&&ng<TW.emberReach)expose(next,FI.spreadChance*f.heat*TW.emberK*(rain?.5:1));}}
  if(particles.length<C.particleCap&&Math.random()<dt*14*f.heat)particles.push({x:b.x+b.w*(.2+Math.random()*.6),y:b.base-b.h,vx:(Math.random()-.5)*20+wd*TW.smokeDrift,vy:-(50+Math.random()*60),life:.9+Math.random()*.6,color:Math.random()<.7?'#5a5552':'#3e3a38',size:3+Math.floor(Math.random()*4)});}
 // Flame scorching a wall (Tlézcatl's jet) can set the building alight, same odds as a fire on the pavement beside it.
 for(const f of burns)expose(f.b,FI.poolChance*dt/Math.max(1,burns.filter(o=>o.b===f.b).length));
 // Fuel and flame pools against a wall can set it alight.
 for(const p of pools){if(!p.fire)continue;for(const b of buildings)if(b.hpNow>0&&b.kind!=='tiny'&&p.x<b.x+b.w+FI.poolReach&&p.x+p.w>b.x-FI.poolReach){expose(b,FI.poolChance*dt);break;}}}
// A burning building's flames: tongues in its upper floors, more of it alight as the heat climbs; a glow at night.
function drawBlaze(b:typeof buildings[number],x:number,h:number){const f=blazes.get(b);if(!f)return;const y=b.base-h,bw=b.w-7,rows=Math.max(1,Math.ceil(f.heat*Math.min(6,h/40)));
 {const gl=thr(moodNow().lights,.7,.6);if(gl>0){ctx.globalAlpha=.18*f.heat*gl;rect(x-10,y-20,bw+20,h*.6,'#ff8a1f');ctx.globalAlpha=1;}}
 for(let r=0;r<rows;r++){const yy=y+14+r*30;for(let xx=8;xx<bw-8;xx+=22){const hh=10+8*Math.abs(Math.sin(time*10+xx*.3+r*1.7));poly([[x+xx-6,yy+12],[x+xx-1,yy+12-hh],[x+xx+3,yy+12-hh*.6],[x+xx+7,yy+12]],r%2?'#ffb13b':'#e8401a');}}
 const lean=windDir()*TW.flameLean;for(let k=0;k<3;k++){const cx=x+bw*(.25+k*.25),hh=(14+10*Math.abs(Math.sin(time*8+k)))*f.heat;poly([[cx-8,y+2],[cx+lean*hh/12,y-hh],[cx+8,y+2]],'#ff8a1f');}}
// Rubble: a collapsed building heaps over its footprint; a toppled tower leaves a ridge where it fell.
function heapRubble(b:typeof buildings[number],from?:number,to?:number){if(mounded.has(b)||b.kind==='tiny'||b.role||b.lifted||b.upperDeck||b.deco==='concourse')return;mounded.add(b);
 if(from!==undefined)addMound(from,to!,RB.ridge,RB.side);else addMound(b.x-6,b.x+b.w+4,Math.max(RB.min,Math.min(RB.max,b.h*RB.heightK)),RB.side);}
function drawMounds(){for(const m of moundList()){const a=m.x0-camera,z=m.x1-camera;if(z<-20||a>viewW()+20)continue;ctx.fillStyle='#6d6a5f';ctx.beginPath();ctx.moveTo(a,bedAt(m.x0));
 for(let x=m.x0;x<=m.x1;x+=6)ctx.lineTo(x-camera,groundAt(x));
 // Over a cave-in the heap rests on the pit floor point by point, instead of a straight base line cutting a wedge across the hole.
 if(pitList().some(p=>p.x0<m.x1&&p.x1>m.x0)){ctx.lineTo(z,groundAt(m.x1));for(let x=m.x1;x>=m.x0;x-=6)ctx.lineTo(x-camera,bedAt(x));}else ctx.lineTo(z,bedAt(m.x1));
 ctx.closePath();ctx.fill();
 for(let x=m.x0+4;x<m.x1-6;x+=11){const t=groundAt(x);rect(x-camera,t+2+((x*7)%9),8,6,(x*13)%3?'#898879':'#55534b');}}}
// Mexico City: soft lake-bed ground (opt-in per level: BlockDef.sinking). A heavy impact near buildings sinks them; sunk far enough, they give way.
// Lean (src/config.ts LEAN, the opt-in building field `lean`, degrees, + leans east): the side it leans is the side it topples to, and the tilt it starts the fall with.
const leanDir=(b:typeof buildings[number])=>Math.sign(b.lean??0);
const leanTilt=(b:typeof buildings[number])=>Math.abs(b.lean??0)*Math.PI/180;
function sinkAround(cx:number,ult=false){if(!block.sinking)return;let any=false;
 for(const b of buildings){if(b.hpNow<=0||b.kind==='tiny'||b.role)continue;const d=Math.abs(b.x+b.w/2-cx);if(d>TW.sinkRadius)continue;
  b.sink+=TW.sinkStep;b.base+=TW.sinkStep;any=true;for(let x=b.x;x<b.x+b.w;x+=14)burst(x,b.base-b.sink,'#c9b79c',2);
  // The ground giving way tips a tall building: it leans towards the slam (further the way it already leans), and past LEAN.topple it gives way and topples that way.
  if(canTopple(b)&&!b.landmark){const to=leanDir(b)||Math.sign(cx-(b.x+b.w/2))||1;b.lean=Math.max(-LEAN.max,Math.min(LEAN.max,(b.lean??0)+to*LEAN.sinkStep));
   if(Math.abs(b.lean)>=LEAN.topple){hit(b,b.hpNow,ult,to,{x:b.x+b.w/2,y:b.base-10});continue;}}
  if(b.sink>=b.h*TW.sinkMax)hit(b,b.hpNow,ult,Math.sign(b.x+b.w/2-cx)||1,{x:b.x+b.w/2,y:b.base-10});else hit(b,TW.sinkDamage,ult,Math.sign(b.x+b.w/2-cx)||1,undefined,true);}
 if(any){action='THE GROUND GIVES WAY';actionTime=1.4;shake=Math.max(shake,6);}}
function powered(x:number){const g=gridOf(x,block.grids);return g<0||power[g];}
// Hitstop belongs to the blow itself. `echo` is set while follow-up hits resolve (shockwaves, flying rocks and lava, burning
// pools, punted cars): they still jolt, hole and shed chunks, but freeze the game at most once per F.hitstopEcho seconds and never
// within that long of another freeze. Without this a single dive in a dense street froze the game six to eleven times in a row.
let echo=false,lastFreeze=-9;
function freeze(seconds:number){if(echo&&time-lastFreeze<F.hitstopEcho)return;if(seconds>hitstop)hitstop=seconds;lastFreeze=time;}
// Vehicles replace the old static parked cars: traffic, punts, grabs and throws. `held` is carried overhead.
// `barges`: wall barges/gores landed this session (debug hook only).
let barges=0;
let vehicles:Vehicle[]=[],held:Vehicle|null=null,trafficTimer=0,trafficBudget=0,nextVehicle=1000;
// Military feel: the kaiju's hurt flash/jolt, a directional camera kick, fireballs and scorch/splat decals, scorch marks on the
// body, the HP ghost bar, wave banners and the stomp chain. All presentation; gameplay lives in military.ts.
type Fireball={x:number,y:number,r:number,life:number,max:number,big:boolean};
type Decal={x:number,w:number,life:number,kind:'scorch'|'splat'};
// The red half of the damage flash. Grey first, so every kaiju turns the same brick red whatever its own colours: tinting the colours
// straight (sepia then saturate) turned Atomotitan's orange plates and salmon belly and tail hot pink, a magenta strobe under fire.
const HURT_RED='grayscale(1) sepia(1) saturate(6) hue-rotate(-35deg) brightness(.85)';
let hurtFlash=0,hurtRed=false,hurtJolt=0,kickX=0,kickY=0,hpGhost=0,ghostWait=0,fireballs:Fireball[]=[],decals:Decal[]=[],bodyMarks:{dx:number,dy:number,life:number}[]=[];
type Banner={label:string,side:number,life:number,hold?:boolean};
let banner:Banner|null=null,bannerNext:Banner[]=[],stomp={count:0,time:0};
// A level's story beat (the tide turning, the swarm rising, the volcano erupting) takes the banner now and holds what was showing until it ends;
// a routine call (the National Guard) waits behind whatever is up. Both fire the frame a stronghold target falls, so neither erases the other.
/* Banner queue. announce: a set-piece banner (swarm rising, the tide, an eruption) shows now and holds the screen; whatever it interrupted waits behind it.
 announceLater: shows once the screen is free. waveBanner: a wave call shows now unless a held banner is up, then it waits its turn. At most 3 wait; the oldest is dropped. */
function queueBanner(b:Banner,front=false){if(front)bannerNext.unshift(b);else bannerNext.push(b);if(bannerNext.length>3)bannerNext.shift();}
function announce(b:Banner){if(banner&&banner.life>0&&banner.label!==b.label)queueBanner(banner,true);banner={...b,hold:true};}
function announceLater(b:Banner){if(banner&&banner.life>0)queueBanner(b);else banner=b;}
function waveBanner(b:Banner){if(banner?.hold&&banner.life>0)queueBanner(b);else banner=b;}
function resetMilitaryFeel(){hurtFlash=0;hurtJolt=0;kickX=kickY=0;hpGhost=combat.hp;ghostWait=0;fireballs=[];decals=[];bodyMarks=[];banner=null;bannerNext=[];stomp={count:0,time:0};}
function kick(x:number,y=0){if(!display.shake)return;kickX=Math.max(-14,Math.min(14,kickX+x));kickY=Math.max(-10,Math.min(10,kickY+y));}
function fireball(x:number,y:number,r:number,big=false){if(fireballs.length>=40)fireballs.shift();const max=.32+r/160;fireballs.push({x,y,r,life:max,max,big});}
function decal(x:number,w:number,kind:Decal['kind']){if(decals.length>=48)decals.shift();decals.push({x,w,life:kind==='scorch'?14:9,kind});}
function sparks(x:number,y:number,dir:number,count:number,color='#ffe9a6'){for(let n=0;n<count&&particles.length<C.particleCap;n++)particles.push({x,y,vx:-dir*(60+Math.random()*200)+(Math.random()-.5)*80,vy:-(40+Math.random()*180),life:.18+Math.random()*.22,color,size:2});}
const UNIT_TINT:Record<string,string>={gunboat:'#7f8b8f',destroyer:'#6f7c82',boat:'#d9dfe2',police:'#445b76',soldier:'#647653',patrol:'#557288',apc:'#7b8c61',tank:'#65795b',artillery:'#65795b',emplacement:'#6b7466',helicopter:'#596e60',jet:'#73877f',bomber:'#5d7160',walker:'#7d90a3'};
// The kaiju is hit: sparks off the hide for bullets (no damage at Stage 3), a flash, jolt, kick and hit-stop for explosives.
function militaryHitsPlayer(e:Extract<MilitaryEvent,{kind:'playerHit'}>){
 // On the seabed (HKG card 3) the water takes a hit that lands under the surface: only what sticks out above it can be shot.
 if(onSeabed()){const sf=waterAt(player.x+bodyWidth()/2);if(sf!==null&&e.y>sf+SB3.cover){deepStats.absorbed++;if(particles.length<C.particleCap)splash(e.x,sf,3);return;}}
 const raw=e.damage*smallArmsScale(e.weapon,combat.stage),before=combat.hp,actual=receiveHit(combat,raw,'military',e.strength,e.direction);
 if(e.weapon==='bullet'){sparks(e.x,e.y,e.direction,actual>0?3:2,actual>0?'#ffd38a':'#fff3c4');if(actual>0){hurtFlash=Math.max(hurtFlash,MF.sparkFlash);hurtRed=false;}return;}
 if(actual<=0)return;
 const k=Math.min(1.6,e.strength/250+actual/20);
 hurtFlash=MF.hurtFlash;hurtRed=true;hurtJolt=e.direction*MF.hurtJolt*k;ghostWait=MF.ghostDelay;if(hpGhost<before)hpGhost=before;
 freeze(Math.min(MF.hurtHitstopMax,MF.hurtHitstop+actual*MF.hurtHitstopPerDamage));
 shake=Math.max(shake,4+k*4);kick(e.direction*(6+k*6),-3*k);
 fireball(e.x,e.y,16+e.strength/14);burst(e.x,e.y,'#f197b8',6);sparks(e.x,e.y,-e.direction,6,'#ffb35c');
 if(bodyMarks.length>=6)bodyMarks.shift();bodyMarks.push({dx:(e.x-(player.x+bodyWidth()/2))*player.face,dy:e.y-player.y,life:3});
 if(e.y>=groundAt(e.x)-14)decal(e.x-20,40,'scorch');
}
// A unit dies: troops leave a splat; vehicles and aircraft explode, bigger for heavier units and biggest on thrown/ranged kills.
// Road vehicles become burning wrecks that tumble with the blow (and, after a thrown/ranged kill, can knock others flying).
function unitDies(e:Extract<MilitaryEvent,{kind:'death'}>){
 const d=UNITS[e.type],m=d.mass,mine=e.source==='player',big=e.cause==='thrown'||e.cause==='ranged',dir=e.dir||1;
 if(e.type==='police'||e.type==='soldier'){
  decal(e.x-e.w*.7,e.w*1.4,'splat');burst(e.x,groundAt(e.x)-4,'#9b3b3b',5);spawnChunks(e.x,groundAt(e.x)-8,dir,UNIT_TINT[e.type],2,.5);
  if(mine){if(e.cause!=='ultimate')freeze(.025);if(time-stomp.time<1.1)stomp.count++;else stomp.count=1;stomp.time=time;if(stomp.count>=3){action=`STOMP ×${stomp.count}`;actionTime=.9;}}
  return;}
 const power=big?1.45:1;
 // Ultimate kills never freeze the game (the Ultimate's own rule: no hitstop).
 if(mine&&e.cause!=='ultimate'){freeze(Math.min(MF.deathHitstopMax,MF.deathHitstop+m*MF.deathHitstopPerMass+(big?MF.deathHitstopBig:0)));}
 shake=Math.max(shake,(3+m*1.6)*power);kick(dir*(2+m*1.6)*power,-(1+m*.6)*power);
 fireball(e.x,e.y,(14+m*8)*power,big);fireball(e.x+dir*e.w*.25,e.y-e.h*.3,(8+m*5)*power,big);
 burst(e.x,e.y,'#ffcf73',8+m*2);burst(e.x,e.y,'#5e6460',6+m);
 spawnChunks(e.x,e.y,dir,UNIT_TINT[e.type]??'#65795b',Math.round((3+m*2)*power),1+m*.15);
 if(!d.air)decal(e.x-e.w*.6,e.w*1.2,'scorch');
 // The tank's turret pops off and cartwheels away.
 if(e.type==='tank'&&chunks.length<F.chunkCap)chunks.push({x:e.x,y:e.y-e.h*.4,vx:dir*(90+Math.random()*80)*power,vy:-(380+Math.random()*120)*power,s:12,color:UNIT_TINT.tank,life:F.chunkLife*1.4,bounces:0});
 if(ROAD_UNITS.has(e.type)||NAVAL_UNITS.has(e.type)){
  const v=makeProp(nextVehicle++,e.type as Vehicle['kind'],e.x-e.w/2,UNIT_COLORS[e.type]);v.lane=e.lane??0;v.y=e.y-e.h/2;
  const [lo,hi]=MF.wreckLaunch,lift=(lo+(hi-lo)*Math.min(1,e.knockback/400))*power/Math.sqrt(m);
  launch(v,dir*(80+e.knockback*.6)*power/Math.sqrt(m),-lift,mine&&big?MF.wreckThrowDamage*m:0);v.burn=MF.wreckBurn;vehicles.push(v);
 }
 if(mine&&big&&m>=3){action=e.cause==='thrown'?`${e.type.toUpperCase()} DETONATED`:`${e.type.toUpperCase()} DESTROYED`;actionTime=.9;}
}
function crashFeel(e:Extract<MilitaryEvent,{kind:'crash'}>){
 const m=UNITS[e.type].mass;freeze(.06);shake=Math.max(shake,7+m);kick(0,6+m);
 fireball(e.x,e.y-10,e.radius*.7,true);fireball(e.x-20,e.y-24,e.radius*.45,true);fireball(e.x+22,e.y-18,e.radius*.4,true);
 burst(e.x,e.y,'#ffcf73',16);spawnChunks(e.x,e.y-6,1,UNIT_TINT[e.type]??'#596e60',5,1.4);spawnChunks(e.x,e.y-6,-1,'#3c4945',5,1.4);decal(e.x-e.radius*.5,e.radius,'scorch');
}
function tickMilitaryFeel(dt:number){
 hurtFlash=Math.max(0,hurtFlash-dt);hurtJolt*=Math.exp(-dt*16);kickX*=Math.exp(-dt*11);kickY*=Math.exp(-dt*11);
 if(ghostWait>0)ghostWait-=dt;else hpGhost=Math.max(combat.hp,hpGhost-MF.ghostDrain*dt);if(hpGhost<combat.hp)hpGhost=combat.hp;
 for(const f of fireballs)f.life-=dt;fireballs=fireballs.filter(f=>f.life>0);
 for(const d of decals)d.life-=dt;decals=decals.filter(d=>d.life>0);
 for(const b of bodyMarks)b.life-=dt;bodyMarks=bodyMarks.filter(b=>b.life>0);
 if(banner){banner.life-=dt;if(banner.life<=0)banner=bannerNext.shift()??null;}
 for(const v of vehicles)if(v.burn&&v.burn>0){v.burn-=dt;if(v.state==='flying'&&Math.random()<dt*30)burst(v.x+v.w/2,v.y+v.h/2,Math.random()<.5?'#ff9b3d':'#5e6460',1);}
}
let particles:Particle[]=[],shots:{x:number,y:number,vx:number,life:number,damage:number,knockback:number,bounces?:number}[]=[];

function panel(content:string,wide=false){overlay.innerHTML=`<div class="panel ${wide?'panel-wide':''}">${content}</div>`;}
function focus(){canvas.focus();}
function beginIntro(){mode='intro';keys.clear();introElapsed=0;introIndex=-1;introCount++;introPanel();focus();}
function introPanel(){introIndex=introScene(introElapsed);panel(`<div class="intro-copy"><div class="eyebrow">${String(introIndex+1).padStart(2,'0')} / 04 · FIRST IMPACT</div><h2>${INTRO_SCENES[introIndex]}</h2><p class="asset-notice">TEMPORARY SCENE ART</p><button id="skip-intro">SKIP INTRO →</button></div>`);document.querySelector('#skip-intro')!.addEventListener('click',finishIntro);}
function finishIntro(){if(mode!=='intro')return;setup();}
function selectionScreen(){mode='selection';if(!selectable(access(),selectedKaiju))selectedKaiju='Mogurodon';loadKaijuArt(selectedKaiju);
 const info=ROSTER.find(r=>r.name===selectedKaiju)!;
 panel(`<div class="eyebrow">CAMPAIGN / ${pendingInitials}</div><h1>CHOOSE YOUR <span>KAIJU.</span></h1><div class="roster-grid">${ROSTER.map((r,i)=>{const unlocked=selectable(access(),r.name);return `<button id="kaiju-${i}" class="roster-card ${r.name===selectedKaiju?'selected':''}" ${unlocked?'':'disabled'} aria-label="${unlocked?r.name:`Locked kaiju slot ${i+1}`}"><span class="char-shadow ${unlocked?'known':'locked'}" style="--char-color:${unlocked?r.color:'#0e191b'}">${unlocked?'◆':'?'}</span><span>${unlocked?r.name:'???'}</span></button>`;}).join('')}</div><div class="stage-grid">${[1,2,3].map(stage=>`<div><canvas id="preview-stage-${stage}" width="240" height="120" aria-label="${selectedKaiju} stage ${stage} temporary idle preview"></canvas><span>STAGE 0${stage}</span></div>`).join('')}</div><div class="rating-grid">${['Damage','Speed','Resistance','Range'].map((label,i)=>`<div><span>${label.toUpperCase()}</span><b>${'●'.repeat(info.ratings[i])}${'○'.repeat(5-info.ratings[i])}</b></div>`).join('')}</div><p class="asset-notice">Temporary sprites / provisional ratings. Shared combat until Phase 5.</p><button id="confirm-kaiju" class="primary">PLAY AS ${selectedKaiju.toUpperCase()} →</button><button id="back">BACK</button>`,true);
 ROSTER.forEach((r,i)=>document.querySelector(`#kaiju-${i}`)!.addEventListener('click',()=>{if(!selectable(access(),r.name))return;selectedKaiju=r.name;selectionScreen();}));
 document.querySelector('#confirm-kaiju')!.addEventListener('click',()=>{if(!selectable(access(),selectedKaiju)||!initialsValid(pendingInitials))return;session='campaign';activeKaiju=selectedKaiju;run=newRun(pendingInitials,activeKaiju);score=0;combat=createCombat();cityIndex=campaignCityIndex(0);blockIndex=run.block;citySettled=false;writeCheckpoint(checkpointOf(run));progressScreen();});document.querySelector('#back')!.addEventListener('click',setup);
}
function paintPreviews(){for(const stage of [1,2,3]){const preview=document.querySelector<HTMLCanvasElement>(`#preview-stage-${stage}`);if(!preview)return;const c=preview.getContext('2d')!;c.imageSmoothingEnabled=false;c.clearRect(0,0,240,120);c.fillStyle='#1d3031';c.fillRect(0,0,240,120);c.fillStyle='#46604f';c.fillRect(15,106,210,1);// The three sizes grow with the stage, shrunk where needed so the art fits under the top of its 120 px box (Atomotitan's Stage 3 stands taller than the box).
 const want=[.85,1.1,1.4][stage-1],tall=artHeight(selectedKaiju,'idle',stage),size=tall?Math.min(want,98/tall):want;
 drawSilhouette(c,selectedKaiju,120,105,size,time,false,'idle',stage);}}
function freePlayScreen(){mode='freeplay-select';if(!freePlayable(access(),freeChoice.kaiju))freeChoice.kaiju='Mogurodon';const conqueredCities=CAMPAIGN.map(cityIndexOf).filter(i=>access().conquered.includes(CITIES[i].id));if(!conqueredCities.includes(freeChoice.city))freeChoice.city=conqueredCities[0]??0;
 // The rival defaults to the city's own (Paris: Myrmex at the Tour Eiffel); any other unlocked rival can still be picked.
 if(!freePlayable(access(),freeChoice.boss))freeChoice.boss=freePlayable(access(),CITIES[freeChoice.city].boss)?CITIES[freeChoice.city].boss:'Mogurodon';
 const unlocked=[...KAIJU,...FREE_PLAY_ONLY].filter(k=>freePlayable(access(),k));
 panel(`<div class="eyebrow">ONE CITY / NO CAMPAIGN SCORE</div><h1>FREE <span>PLAY.</span></h1>${conqueredCities.length?'':'<p>Conquer a campaign city to unlock it here.</p>'}<div class="freeplay-fields"><label for="free-kaiju">PLAYABLE KAIJU</label><select id="free-kaiju">${unlocked.map(k=>`<option ${k===freeChoice.kaiju?'selected':''}>${k}</option>`).join('')}</select><label for="free-city">CONQUERED CITY</label><select id="free-city">${conqueredCities.length?conqueredCities.map(i=>`<option value="${i}" ${i===freeChoice.city?'selected':''}>${CITIES[i].name}</option>`).join(''):'<option value="">NO CITIES UNLOCKED</option>'}</select><label for="free-block">START BLOCK</label><select id="free-block">${freePlayLevels(access(),freeChoice.city).map(i=>`<option value="${i}" ${i===(freeChoice.block??0)?'selected':''}>${i+1} · ${LEVELS[freeChoice.city][i].name}${LEVELS[freeChoice.city][i].secret?' ★ SECRET':''}</option>`).join('')}</select><label for="free-boss">UNLOCKED RIVAL</label><select id="free-boss">${unlocked.map(k=>`<option ${k===freeChoice.boss?'selected':''}>${k}</option>`).join('')}</select></div><p>Start on any block · Stage 1 start · City difficulty unchanged<br>Mirror matches permitted. Campaign checkpoint stays untouched.</p><p class="asset-notice">All selected kaiju currently use shared combat pending Phase 5.</p><button id="free-start" class="primary" ${validFreePlay(access(),freeChoice)?'':'disabled'}>ENTER CITY →</button><button id="back">MAIN MENU</button>`);
 const update=()=>{freeChoice={kaiju:document.querySelector<HTMLSelectElement>('#free-kaiju')!.value,city:Number(document.querySelector<HTMLSelectElement>('#free-city')!.value),boss:document.querySelector<HTMLSelectElement>('#free-boss')!.value,block:Number(document.querySelector<HTMLSelectElement>('#free-block')?.value||0)};document.querySelector<HTMLButtonElement>('#free-start')!.disabled=!validFreePlay(access(),freeChoice);loadKaijuArt(freeChoice.kaiju);};
 for(const id of ['free-kaiju','free-city','free-boss','free-block'])document.querySelector(`#${id}`)!.addEventListener('change',update);
 // A different city has different block names and its own rival: redraw the list from its first block, the rival back to the city's.
 document.querySelector('#free-city')!.addEventListener('change',()=>{update();freeChoice.block=0;freeChoice.boss='';freePlayScreen();});
 document.querySelector('#free-start')!.addEventListener('click',()=>{update();startFreePlay();});document.querySelector('#back')!.addEventListener('click',title);
}
function startFreePlay(){if(!validFreePlay(access(),freeChoice))return;session='freeplay';run=null;activeKaiju=freeChoice.kaiju;cityIndex=freeChoice.city;blockIndex=freeChoice.block??0;freeBlockStart=0;citySettled=false;score=0;combat=createCombat();loadBlock();}
function finishFreePlay(){if(cleared)return;cleared=true;mode='conquered';keys.clear();panel(`<div class="eyebrow">FREE PLAY / ${CITIES[cityIndex].name.toUpperCase()}</div><h1>CITY<br><span>CLEARED.</span></h1><p>${activeKaiju.toUpperCase()} / RIVAL ${bossName().toUpperCase()}<br>SESSION SCORE ${netScore().toLocaleString()}<br>No campaign score, checkpoint or unlock changes.</p><button id="free-select" class="primary">CHOOSE CITY →</button><button id="free-again">RETRY SAME CITY</button><button id="back">MAIN MENU</button>`);document.querySelector('#free-select')!.addEventListener('click',freePlayScreen);document.querySelector('#free-again')!.addEventListener('click',startFreePlay);document.querySelector('#back')!.addEventListener('click',title);}
function galleryScreen(){mode='gallery';panel(`<div class="eyebrow">CAMPAIGN COMPLETION RECORDS</div><h1>ENDINGS <span>GALLERY.</span></h1><div class="gallery-grid">${ENDINGS.map((e,i)=>{const unlocked=canViewEnding(access(),e.name);return `<button id="ending-${i}" ${unlocked?'':'disabled'}><span>${unlocked?e.name:'???'}</span><b>${unlocked?e.title:'LOCKED'}</b></button>`;}).join('')}</div><p>Complete a campaign with a kaiju to unlock its ending.</p><h2>SECRETS</h2><div class="gallery-grid">${secretIds().map(id=>{const lv=secretLevelOf(id)!,b=LEVELS[lv.city][lv.block],unlocked=access().secrets.includes(id);return `<button id="secret-${id}" ${unlocked?'':'disabled'}><span>${unlocked?CITIES[lv.city].name.toUpperCase():'???'}</span><b>${unlocked?`${b.name.toUpperCase()}: ${b.lore??'CLEARED'}`:'LOCKED'}</b></button>`;}).join('')}</div><p class="asset-notice">Original illustrations and epilogues are pending. Titles are preserved.</p><button id="back" class="primary">MAIN MENU</button>`,true);
 ENDINGS.forEach((e,i)=>document.querySelector(`#ending-${i}`)!.addEventListener('click',()=>{if(canViewEnding(access(),e.name))endingScreen(e.name,'gallery');}));document.querySelector('#back')!.addEventListener('click',title);
}
function endingScreen(name:string,source:'gallery'|'completion'){if(!canViewEnding(access(),name))return;mode='ending';endingName=name;endingSource=source;const e=endingFor(name);panel(`<div class="ending-copy"><div class="eyebrow">${name.toUpperCase()} / CAMPAIGN ENDING</div><h1>${e.title}</h1><p>${e.epilogue||'Original epilogue not yet supplied.'}</p><p class="asset-notice">TEMPORARY ILLUSTRATION · FINAL ART PENDING</p><button id="ending-back" class="primary">${source==='gallery'?'BACK TO GALLERY':'LOCAL TOP 10'}</button><button id="back">MAIN MENU</button></div>`,true);document.querySelector('#ending-back')!.addEventListener('click',()=>source==='gallery'?galleryScreen():scoresScreen());document.querySelector('#back')!.addEventListener('click',title);}
function settingsScreen(){mode='settings';panel(`<div class="eyebrow">DISPLAY / CONTROLS</div><h1>SETTINGS.</h1><div class="settings-fields"><label><input id="integer-scale" type="checkbox" ${display.integer?'checked':''}> Integer pixel scaling when space permits</label><label><input id="screen-shake" type="checkbox" ${display.shake?'checked':''}> Screen shake</label><label>Touch controls <select id="touch-pref"><option value="auto" ${display.touch==='auto'?'selected':''}>Auto (${touchDevice()?'touch screen found':'no touch screen'})</option><option value="on" ${display.touch==='on'?'selected':''}>On</option><option value="off" ${display.touch==='off'?'selected':''}>Off</option></select></label><label><input id="dev-unlock" type="checkbox" ${devUnlock?'checked':''}> DEV: unlock all kaiju, cities &amp; secrets (Free Play, gallery)</label></div><button id="settings-fullscreen" class="primary">TOGGLE FULLSCREEN</button><div id="display-status" role="status" aria-live="polite"></div><button id="back">MAIN MENU</button><p>Game always keeps its 16:9 aspect ratio.<br>No audio assets yet; audio controls are deferred.</p>`);
 document.querySelector<HTMLSelectElement>('#touch-pref')!.addEventListener('change',e=>{display.touch=(e.target as HTMLSelectElement).value as TouchPref;saveDisplay();});document.querySelector<HTMLInputElement>('#integer-scale')!.addEventListener('change',e=>{display.integer=(e.target as HTMLInputElement).checked;saveDisplay();});document.querySelector<HTMLInputElement>('#screen-shake')!.addEventListener('change',e=>{display.shake=(e.target as HTMLInputElement).checked;saveDisplay();});document.querySelector<HTMLInputElement>('#dev-unlock')!.addEventListener('change',e=>setDev((e.target as HTMLInputElement).checked));document.querySelector('#settings-fullscreen')!.addEventListener('click',toggleFullscreen);document.querySelector('#back')!.addEventListener('click',title);
}
async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('#frame')!.requestFullscreen();}catch{action='FULLSCREEN UNAVAILABLE';actionTime=2;const status=document.querySelector('#display-status');if(status)status.textContent='Fullscreen is not available here. Browser-fit display remains active.';}}

function title(){mode='title';keys.clear();panel(`<div class="eyebrow">KAIJU-GEDDON! / M7</div><h1>FIRST<br><span>IMPACT.</span></h1><div class="menu-grid"><button id="new" class="primary">NEW CAMPAIGN</button><button id="continue" ${checkpoint?'':'disabled'}>CONTINUE CAMPAIGN</button><button id="freeplay">FREE PLAY</button><button id="scores">LOCAL TOP 10</button><button id="settings">SETTINGS</button><button id="gallery">ENDINGS GALLERY</button></div><button id="drills" class="text-button">COMBAT DRILLS</button><p class="note">${CAMPAIGN.length} CITIES · ${CAMPAIGN.reduce((n,_,i)=>n+routeLevels(campaignCityIndex(i)).length,0)} LEVELS · Keyboard required<br>Phase 5 pending · Shared combat / temporary art<br>${storageOK?'Progress saves locally between cities.':'Local storage unavailable or corrupt. Progress may not survive closing.'}</p>`);
 document.querySelector('#new')!.addEventListener('click',()=>{if(checkpoint)confirmAction('A new campaign replaces the unfinished run. Permanent unlocks and scores remain.',beginIntro,title);else beginIntro();});
 document.querySelector('#continue')!.addEventListener('click',()=>{if(!checkpoint)return;session='campaign';run=resumeRun(checkpoint);activeKaiju=kaijuFor(run);score=0;combat=createCombat();citySettled=false;cityIndex=campaignCityIndex(run.city);blockIndex=routeLevels(cityIndex)[0]??0;progressScreen();});
 document.querySelector('#scores')!.addEventListener('click',scoresScreen);document.querySelector('#drills')!.addEventListener('click',drills);document.querySelector('#freeplay')!.addEventListener('click',freePlayScreen);document.querySelector('#gallery')!.addEventListener('click',galleryScreen);document.querySelector('#settings')!.addEventListener('click',settingsScreen);
}
function setup(){mode='setup';panel(`<div class="eyebrow">NEW CAMPAIGN</div><h1>YOUR<br><span>INITIALS.</span></h1><label for="initials">EXACTLY THREE LETTERS</label><input id="initials" maxlength="3" autocomplete="off" spellcheck="false" placeholder="AAA" aria-describedby="initials-help"><p id="initials-help">Choose an unlocked kaiju next.<br>Every campaign begins at Stage 1.</p><button id="launch" class="primary" disabled>CHOOSE KAIJU →</button><button id="back">MAIN MENU</button>`);
 const input=document.querySelector<HTMLInputElement>('#initials')!,launch=document.querySelector<HTMLButtonElement>('#launch')!;
 input.addEventListener('input',()=>{input.value=input.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);launch.disabled=!initialsValid(input.value);});
 launch.addEventListener('click',()=>{if(!initialsValid(input.value))return;pendingInitials=input.value;selectedKaiju=selectable(access(),selectedKaiju)?selectedKaiju:'Mogurodon';selectionScreen();});
 document.querySelector('#back')!.addEventListener('click',title);input.focus();
}
function progressScreen(){if(run)activeKaiju=kaijuFor(run);loadKaijuArt(activeKaiju);mode='progress';if(!run)return;cityIndex=campaignCityIndex(run.city);const levels=routeLevels(cityIndex).length;panel(`<div class="eyebrow">CAMPAIGN / ${run.initials} / ${run.kaiju.toUpperCase()}</div><h1>${CITIES[cityIndex].name.toUpperCase()}</h1><p>CITY ${run.city+1} / ${CAMPAIGN.length} · BANKED SCORE ${Math.round(run.banked).toLocaleString()}<br>${levels} LEVELS · ${activeKaiju.toUpperCase()} · RIVAL ${bossName().toUpperCase()}</p><div class="city-route">${CAMPAIGN.map((id,i)=>`<span class="${i===run!.city?'current':''}">${i<run!.city?'✓':String(i+1).padStart(2,'0')} ${CITIES[cityIndexOf(id)].name}</span>`).join('')}</div><button id="begin-city" class="primary">BEGIN CITY →</button><button id="back">MAIN MENU</button><p class="note">Checkpoint: ${CITIES[cityIndex].name}, Block 1.<br>Energy, Ultimate and Super reset for each city.</p>`);
 document.querySelector('#begin-city')!.addEventListener('click',()=>{if(!run)return;restartCity(run);score=0;citySettled=false;combat=createCombat();cityIndex=campaignCityIndex(run.city);activeKaiju=kaijuFor(run);blockIndex=run.block;loadBlock(false);});document.querySelector('#back')!.addEventListener('click',title);
}
function scoresScreen(){mode='scores';panel(`<div class="eyebrow">LOCAL CAMPAIGN RECORDS</div><h1>TOP <span>10.</span></h1><div class="score-list">${permanent.scores.length?permanent.scores.map((r,i)=>`<div><span>${String(i+1).padStart(2,'0')} ${r.initials}</span><span>${r.kaiju}</span><b>${r.score.toLocaleString()}</b><span>${r.cities}/5 ${r.completed?'CLEAR':'FALLEN'}</span></div>`).join(''):'<p>No campaign records yet.<br>Failed and completed runs are both eligible.</p>'}</div><button id="back" class="primary">MAIN MENU</button><p class="note">Drill scores are excluded. Stored on this browser only.</p>`);document.querySelector('#back')!.addEventListener('click',title);}
function drills(){loadKaijuArt('Mogurodon');mode='setup';panel(`<div class="eyebrow">PRACTICE / NO CAMPAIGN SCORE</div><h1>COMBAT<br><span>DRILLS.</span></h1><label class="drill-label" for="tier">REINFORCEMENTS</label><select id="tier"><option value="1">Block 1 — Police patrol</option><option value="2">Drill — National Guard</option><option value="3">Drill — Stronghold forces</option><option value="4">Drill — Full military assault</option><option value="5">Drill — Limited arena support</option></select><label class="drill-label" for="drill-map">MAP</label><select id="drill-map"><option value="combat">Combat drill — New York Block 1</option><option value="water">Water drill — depth bands, boats, deep subway</option></select><button class="primary" id="start">ENTER DRILL →</button><button id="back">MAIN MENU</button><p class="note">The combat drill uses the original New York Block 1 map.<br>No checkpoint, unlock or Top 10 changes.</p>`);const map=document.querySelector<HTMLSelectElement>('#drill-map')!;map.value=drillMap;map.addEventListener('change',()=>drillMap=map.value==='water'?'water':'combat');const select=document.querySelector<HTMLSelectElement>('#tier')!;select.value=String(selectedTier);select.addEventListener('change',()=>selectedTier=Number(select.value));document.querySelector('#start')!.addEventListener('click',()=>{drillMap=map.value==='water'?'water':'combat';start();});document.querySelector('#back')!.addEventListener('click',title);}
function start(){session='drill';run=null;activeKaiju='Mogurodon';cityIndex=cityIndexOf('nyc');blockIndex=0;citySettled=false;score=0;combat=createCombat();loadBlock(true);}
// ---- Mexico City Act 2 (MEX rework card 4): papel picado, Bellas Artes' drop, Campo Marte's helicopters and the Sun Stone. docs/MEX_REWORK.md ----
// Papel picado (src/config.ts PICADO, a level's `banners`): a string of cut-paper flags between two buildings. Fire touching it (a burning building at either end, a fire pool or a flame-scorched
// wall at an end) sets it alight; it burns for PICADO.burn s, the flame running away from the end it started at, and is gone; then the building at its far end catches. Each string burns once.
type Picado={x0:number,x1:number,h:number,n:number,state:'strung'|'burning'|'gone',t:number,from:0|1,ends:[typeof buildings[number]|null,typeof buildings[number]|null]};
let picados:Picado[]=[],picadoBurned=0,picadoCrossed=0,domeDropped=false,campoWoke=false,campoT=0,campoLaunched=0,stoneHinted=false,stoneThrown=0,stoneRolled=0;
// Bellas Artes' dome: the landmark dome nearest the level's `domeSeep` (drawn sunk into the lake bed from the start; the seep's first burst drops it a step and tilts it, once).
const domeOf=()=>{const x=block.domeSeep===undefined?undefined:block.seeps?.[block.domeSeep];return x===undefined?null:buildings.filter(b=>b.landmark&&b.shape==='dome').sort((p,q)=>Math.abs(p.x+p.w/2-x)-Math.abs(q.x+q.w/2-x))[0]??null;};
function setupMex2(){
 picados=(block.banners??[]).map(([x0,x1,h])=>{const n=Math.max(4,Math.floor((x1-x0)/PICADO.spacing)),near=(f:(b:typeof buildings[number])=>boolean)=>buildings.find(b=>b.kind!=='tiny'&&!b.landmark&&!b.role&&f(b))??null;
  return {x0,x1,h,n,state:'strung' as const,t:0,from:0 as const,ends:[near(b=>Math.abs(b.x+b.w-x0)<10),near(b=>Math.abs(b.x-x1)<10)] as Picado['ends']};});
 picadoBurned=0;picadoCrossed=0;domeDropped=false;campoWoke=false;campoT=0;campoLaunched=0;stoneHinted=false;stoneThrown=0;stoneRolled=0;
 const d=domeOf();if(d){d.sink=MEX2.dome.sunk;d.base+=MEX2.dome.sunk;}}
function dropDome(){if(domeDropped)return;const d=domeOf();if(!d||d.hpNow<=0)return;domeDropped=true;d.sink+=MEX2.dome.drop;d.base+=MEX2.dome.drop;d.lean=MEX2.dome.tilt;
 for(let x=d.x;x<d.x+d.w;x+=14)burst(x,groundAt(x),'#c9b79c',3);shake=Math.max(shake,10);banner={label:'BELLAS ARTES SINKS',side:0,life:2.4};}
function tickMex2(dt:number){
 for(const s of picados){
  if(s.state==='strung'){let from=-1;
   if(s.ends[0]&&(blazes.has(s.ends[0])||burns.some(f=>f.b===s.ends[0])))from=0;else if(s.ends[1]&&(blazes.has(s.ends[1])||burns.some(f=>f.b===s.ends[1])))from=1;
   else for(const q of pools){if(q.fire&&q.x<s.x1+PICADO.reach&&q.x+q.w>s.x0-PICADO.reach){from=Math.abs(q.x-s.x0)<Math.abs(q.x-s.x1)?0:1;break;}}
   if(from>=0){s.state='burning';s.t=PICADO.burn;s.from=from as 0|1;picadoBurned++;award(PICADO.points);}
   else if(s.ends.some(e=>e&&(e.hpNow<=0||e.lifted)))s.state='gone';}// a string whose building is gone has nothing to hang from
  else if(s.state==='burning'){s.t-=dt;if(s.t<=0){s.state='gone';const far=s.ends[s.from===0?1:0];if(far&&far.hpNow>0&&!far.lifted&&setAlight(far)){picadoCrossed++;action='THE FIRE JUMPS THE STREET';actionTime=1.6;}}}}
 if(objective&&objective.art==='campo'&&!objective.shattered){const cx=player.x+bodyWidth()/2;
  if(!campoWoke&&(Math.abs(cx-objective.x)<MEX2.campo.wake||objective.hp<objective.maxHP)){campoWoke=true;campoT=0;banner={label:'ROTORS UP',side:0,life:2.2};}
  // The helicopters count against the squad cap: once spun up they wait on the pad (rotors turning) until both fit under it, then lift together.
  if(campoWoke&&campoLaunched===0){campoT+=dt;if(campoT>=MEX2.campo.lift&&military.units.filter(u=>u.hp>0&&!NAVAL_UNITS.has(u.type)).length+MEX2.campo.pads.length<=M.caps[military.tier-1])for(const off of MEX2.campo.pads){const px=objective.x+off,u=spawnUnit(military,'helicopter',px-UNITS.helicopter.w/2,1);u.y=groundAt(px)-u.h;campoLaunched++;}}}
 for(const v of vehicles){if(v.kind!=='stone')continue;if(v.state==='rolling')v.angle+=v.vx/(v.w/2)*dt;if(v.state==='held')v.angle+=player.face*1.4*dt;}
 if(!stoneHinted&&!held&&!banner&&combat.stage>=STONE.minStage){const v=vehicles.find(o=>o.kind==='stone'&&o.state==='parked');if(v&&Math.abs(v.x+v.w/2-(player.x+bodyWidth()/2))<STONE.hint){stoneHinted=true;banner={label:'GRAB · THE SUN STONE',side:0,life:2.4};}}}
// The Sun Stone landed from a throw: it keeps going (src/rolling.ts), like Times Square's ball, never breaking.
function landStone(v:Vehicle,vx0:number){
 const dir=Math.sign(vx0)||player.face,sp=Math.abs(vx0)*STONE.reroll,cx=v.x+v.w/2;v.y=groundAt(cx)-v.h;v.vy=0;v.spin=0;v.damage=0;v.hits=new Set();
 if(Math.abs(vx0)>1){shake=Math.max(shake,8);burst(cx,v.y+v.h-4,'#d9cfae',10);}
 if(sp<STONE.grabSpeed){v.state='parked';v.vx=0;return;}
 startRolling(v,sp,dir);v.vx=dir*Math.max(STONE.rerollMin,sp);v.plows=STONE.plows;v.glide=STONE.glide;stoneRolled++;}
function floodDebug(){const f=finale,fl=f?.flood;if(!fl)return {flood:null};
 return {flood:{woke:f!.woke,level:fl.level,broken:fl.broken,phase:fl.phase,t:fl.t,surface:fl.surface,wet:floodWet(),crackOpen:fl.crackOpen,emerge:fl.emerge,rimOpen:fl.rim.open,rim:{...fl.rim},floors:fl.floors.map(q=>({...q})),
  crusts:fl.crusts.map(c=>({x:c.x,w:c.w,y:c.y,life:c.life,max:c.max,sink:c.sink,dissolved:!!c.dissolved,paid:c.paid})),formed:fl.formed,carried:fl.carried,dissolved:fl.dissolved,expired:fl.expired,burned:fl.burned,
  retreat:fl.retreat?{phase:fl.retreat.phase,t:fl.retreat.t}:null,surfaceAt:(x:number)=>floodSurfaceAt(x),hook:!!floodHook}};}
function mex3Debug(){return {mex3:{seepsAuto:!!block.seepsAuto,rock:block.rock??[],onRock:(x:number)=>onRock(x),sinkholes:(block.sinkholes??[]).map(([a,z],i)=>({x0:a,x1:z,open:sinkOpen.has(i)})),sinkholeDrops,sinkholeKaiju,pits:pitList().length,
  tren:trains.filter(t=>t.surface).map(t=>({x:t.x,dir:t.dir,hp:t.hp,crashed:t.crashed})),trenWrecked:wrecked,yardFalling:yardFall.size,poolRock:pools.filter(p=>p.rock).length,pools:pools.filter(p=>!p.fire&&!p.acid&&!p.venom).map(p=>({x:p.x,w:p.w,life:p.life,max:p.max,rock:!!p.rock}))}};}
function mex2Debug(){const d=domeOf(),st=vehicles.find(o=>o.kind==='stone');
 return {picado:{list:picados.map(q=>({x0:q.x0,x1:q.x1,h:q.h,state:q.state,t:q.t,from:q.from,ends:q.ends.map(e=>e?buildings.indexOf(e):-1)})),burned:picadoBurned,crossed:picadoCrossed},
  dome:{dropped:domeDropped,sink:d?.sink??0,lean:d?.lean??0,base:d?.base??0},campo:{woke:campoWoke,t:campoT,launched:campoLaunched},
  stone:st?{x:st.x,y:st.y,w:st.w,vx:st.vx,state:st.state,angle:st.angle}:null,stoneStats:{thrown:stoneThrown,rolled:stoneRolled}};}
function loadBlock(drill=false){
 block=drill?(drillMap==='water'?WATER_DRILL:DRILL_BLOCK):LEVELS[cityIndex][blockIndex];drown=null;swimming=false;wetWings=false;charges=[];bubbles=[];depthWarned=false;deepStats.absorbed=deepStats.dropped=deepStats.hits=deepStats.dragged=0;booms=(block.booms??[]).map(([x,kind])=>({x,kind,hits:0,down:false,t:0}));boomStats.hits=boomStats.broken=boomStats.blocked=0;sinkers=[];combat.mercy=0;spans=makeSpans(block);carrierDeck=makeCarrierDeck();setTerrain(block.ground??null,(block.water??[]).map(v=>[...v] as [number,number,number]),carrierDeck?[...spans,carrierDeck]:spans);setNavyUnderDecks(!drill&&!!block.warships);trains=[];wrecked=0;tunnels=new Set();rails=makeRails(block);railTrains=[];railTimer=EL.trainEvery*.4;blazes=new Map();mounded=new Set();exposure=new Map();alert=0;bombQueue=[];bombTimer=0;reinforced=new Set();geysers=[];trainTimer=R.trainEvery*.5;pitted=new WeakSet();worldWidth=levelWidth(block);time=0;actionTime=0;military=createMilitary(drill?selectedTier:block.tier??blockIndex+1,CITIES[cityIndex].difficulty);resetMilitaryFeel();population=createPopulation(Math.random,block.street,block.cars);buildings=createBuildings(block.buildings);camera=0;cameraY=0;cleared=false;particles=[];chunks=[];hitstop=0;echo=false;lastFreeze=-9;setVehicleLook(CITIES[cityIndex].cars,CITIES[cityIndex].taxi);vehicles=[...createParked(block.cars),...createLamps(worldWidth,500).filter(l=>!(block.poles??[]).some(x=>Math.abs(x-l.x)<70)&&!stationBoxes().some(([p,q])=>l.x+l.w>p-70&&l.x<q+70))];
  if(!drill)setupPocket();else pocketRoof=null;
  stations=[];garageDrops=[];rampage=createRampage();rampFlash=0;wires=[];splashes=[];fired=new Set();ultKill=new Set();
  subs=substations(buildings,block.grids);boReset();pjReset();power=gridNow();roofs=createRoofProps(buildings,block.grids);roofOf=new Map(roofs.map(p=>[p.b,p]));gridOfB=new Map(buildings.map(b=>[b,gridOf(b.x+b.w/2,block.grids)]));
  poleXs=block.poles??[];poles=createPoles(poleXs,poleXs.map(x=>gridOf(x,block.grids)),Y.poleH,800);vehicles.push(...poles);for(const [kind,xs,color,label] of [['tram',block.streetcars,'#b9402f',''],['cablecar',block.cablecars,'#8a2f2a',''],['bus',block.trolleys,'#c9c3a2','TROLLEY'],['firetruck',block.firetrucks,'#c0392b',''],['bus',block.buses,'#3d6f8a','TRANSIT'],['bull',block.bull===undefined?undefined:[block.bull],'#3b2e24',''],['pole',block.pole===undefined?undefined:[block.pole-FLAG.thick/2],'#d9d6c8',''],['stone',block.stone===undefined?undefined:[block.stone-STONE.d/2],'#b9a37a',''],['carriage',block.carriages,'#2b2830','']] as const)if(xs&&!drill){vehicles.push(...createFleet(kind,xs,nextVehicle,color,label));nextVehicle+=xs.length;}bullBroken=false;bullHinted=false;bullBumpT=0;bullLastX=-1e9;if(block.bull!==undefined&&!drill){const z0=block.bull-BL.clear,z1=block.bull+BL.w+BL.clear;vehicles=vehicles.filter(v=>v.kind==='bull'||v.pole!==undefined||v.x+v.w<z0||v.x>z1);population.civilians=population.civilians.filter(c=>c.x+8<z0||c.x>z1);}if(block.pole!==undefined&&!drill){const z0=block.pole-FLAG.clear,z1=block.pole+FLAG.clear;vehicles=vehicles.filter(v=>v.kind==='pole'||v.pole!==undefined||v.x+v.w<z0||v.x>z1);population.civilians=population.civilians.filter(c=>c.x+8<z0||c.x>z1);}held=null;trafficTimer=0;trafficBudget=!drill&&block.kind!=='boss'?Math.round(worldWidth/C.width*VC.trafficPerScreen):0;shots=[];spit=null;brew=null;clouds=[];bladderT=null;bladders=[];blooms=[];poison.clear();snares=[];kline=null;tangled.clear();playerSnared=0;swarm=null;wasps=[];hive=null;stings=[];setupSwarm();setupBloom();setupSyd1();setupSyd2();setupBondi();setupSyd3();keys.clear();shards=[];growths=[];waves=[];tremor=null;poundDue=null;debris=null;jet=null;jetFuel=1;jetLocked=false;burns=[];burnHits=new Map();rocks=[];globs=[];pools=[];corr=new Map();spewState={pts:[],land:null,landOn:null};stampede=null;eruption=null;verdant=null;vFlood=null;resetVolcano();rave=null;raveFlash=null;deluge=null;rain=[];delugeLandings=[];ambientTimer=0;growthTimer=0;ultimateTimer=0;
 // Campaign levels with their own growth set the stage window; Free Play, drills and the original cities stay fully dynamic.
 if(!drill&&session==='campaign'&&block.startStage)setGrowth(combat,block.startStage,block.cap??3);
 cancelCharge(combat);combat.cooldown=0;combat.rangedCooldown=0;combat.combo=0;combat.comboWindow=0;attack=null;combat.stagger=0;combat.staggerGuard=0;combat.knockback=0;
 plateCharge=0;mkReset();clingTo=null;clingPart=null;grabLock=false;isClimbing=false;climbDir=0;runLatch=false;dashT=0;dashAnim=false;airRun=false;running=false;bargeT=0;grabWait=0;dive=null;roll=null;runUp=0;runDir=0;bargeHits.clear();oldWidth=bodyWidth();oldHeight=(sargBody()?.h??C.playerHeight)*scale(combat);player={x:spawnX()===undefined?110:spawnX()!-oldWidth/2,y:groundAt(spawnX()===undefined?110:spawnX()!-oldWidth/2)-oldHeight,vy:0,face:1,grounded:true,crouched:false,cooldown:0,pose:0};
 camera=Math.max(0,Math.min(worldWidth-viewW(),player.x+oldWidth/2-viewW()*.34));safeX=player.x;
 for(const x of [...(block.boats??[]),...(block.coastguard??[])])spawnUnit(military,'boat',x,-1);
 objective=!drill&&block.kind==='stronghold'?makeObjective():null;
 rival=!drill&&block.kind==='boss'?createRival(worldWidth,CITIES[cityIndex].difficulty,bossName()):null;if(rival?.tlez)loadBossArt('Tlézcatl',TLEZ_STAGE,TLEZ_ANIMS);if(rival?.belial)loadBossArt('Belial',BEL_STAGE,BEL_ANIMS);if(rival?.myrmex)loadBossArt('Myrmex',MYR_STAGE,MYR_ANIMS);if(rival?.sarg)loadBossArt('Sargathoth',SRG_STAGE,SRG_ANIMS);if(rival?.atom)loadBossArt('Atomotitan',ATOM_STAGE,ATOM_ANIMS);sargWet=null;vulnerability.k=1;floodStub=null;legStub=null;perchStub=null;setupFinale();
 if(objective){const garrison=block.garrison??(block.target?[['police',-460],['patrol',-330],['police',-200],['police',-80],['police',170],['patrol',300]] as const:[['tank',-390],['emplacement',-180],['emplacement',210],['artillery',510],['helicopter',-650]] as const);
  if(block.target)stations.push(...garrison.map(([type,offset])=>({type,x:objective.x+offset,side:1})));else for(const [type,offset] of garrison)spawnUnit(military,type,objective.x+offset);}
 if(!drill){for(const [type,x] of block.warships??[])spawnUnit(military,type,x,-1);for(const [type,x] of block.deckUnits??[])stations.push({type,x,side:1,perch:true});for(const [type,x,alt] of block.units??[])stations.push({type,x,side:1,alt});for(const x of block.air??[])stations.push({type:'helicopter',x,side:1});for(const x of block.swat??[])stations.push({type:'soldier',x,side:1});}
 if(openLayout()&&!drill){action=`${block.buildings.filter(b=>b.landmark).length?`${block.buildings.filter(b=>b.landmark).length} LANDMARKS · `:''}EXITS EAST AND WEST`;actionTime=3.5;}
 setupNyc2();
 yardFall=new Map();yardDrops=0;yardBuildings=0;sinkOpen=new Set();sinkholeDrops=0;sinkholeKaiju=0;trenTimer=MEX3.tren.every*.4;if(!drill){setupSF();setupAct2();setupConey();setupCracks();setupVents();setupSeeps();setupMex1();setupMex2();setupXochi();setupHk1();setupHk2();setupHk3();setupCc();setupPar1();setupPar2();setupPar3();setupPar4();setupBalloons();setupBridge();setupSlopes();setupArch();setCover(coverAt);}else{signs=[];nets=[];rafts=[];peeled=new Set();portal=null;glLit=new Map();esc=null;stray=null;buns=[];floats=[];spilledTowers=new Set();ridingFloat=null;vents=[];seeps=[];drains=[];drainDive=null;cannonsLeft=0;galRuns=[];galOpen=new Set();combs=[];mirrors=[];founts=[];glints=[];picados=[];campoWoke=false;campoLaunched=0;pitOut=true;balloons=[];slopes=[];setCover(()=>null);cracks=[];bigOne=null;setPlatforms([]);upperPlat=[];jetLaunch=[];pendingRunaways=[];pendingTumble=[];tumbleArmed=false;lions=[];kaiban=null;}
 loadKaijuArt(activeKaiju,combat.stage);
 mode='playing';overlay.innerHTML='';focus();
}
function pause(){if(mode!=='playing')return;mode='paused';keys.clear();cancelCharge(combat);panel(`<div class="eyebrow">${session==='campaign'?'CAMPAIGN':session==='freeplay'?'FREE PLAY':'DRILL'} PAUSED</div><h1>PAUSED</h1><p>${session==='campaign'?`${CITIES[cityIndex].name} · Block ${blockIndex+1}<br>Restart resets the entire city and its score.`:session==='freeplay'?`${CITIES[cityIndex].name} · Block ${blockIndex+1}<br>Free Play has no campaign score or save.`:'Your drill progress is paused.'}</p><button class="primary" id="resume">RESUME</button><button id="moves">MOVES &amp; CONTROLS</button><button id="restart">${session==='drill'?'RESTART DRILL':'RESTART CITY'}</button><button id="menu">QUIT TO MENU</button>`);
 document.querySelector('#resume')!.addEventListener('click',resume);document.querySelector('#moves')!.addEventListener('click',()=>movesPanel('moves'));document.querySelector('#restart')!.addEventListener('click',()=>confirmAction(session!=='drill'?'Restart this city at Block 1? Current city score and meters will reset.':'Restart the drill? Its score and progress will reset.',()=>{if(session==='campaign'&&run){restartCity(run);blockIndex=0;score=0;combat=createCombat();citySettled=false;loadBlock();}else if(session==='freeplay')startFreePlay();else start();},pauseAgain));
 document.querySelector('#menu')!.addEventListener('click',()=>confirmAction(session==='campaign'?`Quit? All progress in ${CITIES[cityIndex].name} will be lost. Continue resumes at Block 1. Earlier city scores remain saved.`:session==='freeplay'?'Leave Free Play? This city session is not saved. Campaign progress is unaffected.':'Leave the drill? Its score and progress will be lost.',title,pauseAgain));
}
function pauseAgain(){mode='playing';pause();}
// Pause → Moves & Controls: the active kaiju's signature moves and shared combat (Moves tab), movement and climbing (Controls tab).
// On touch screens the same lists name the on-screen controls: ▲▼◀▶ the stick, the rest the buttons (an air slam is down + Light there).
const TOUCH_CAPS:Record<string,string>={A:'◀',D:'▶',W:'▲',S:'▼',SPACE:'JUMP',SHIFT:'RUN',J:'LIGHT',K:'HEAVY',L:'RANGED',H:'GRAB',U:'ULT',I:'SUPER',ESC:'Ⅱ'};
const capOf=(k:string)=>touchUI()?TOUCH_CAPS[k]??k:k;
const keyCaps=(keys:string)=>(touchUI()?keys.replace(/SPACE › S(?![+\w])/g,'SPACE › S+J'):keys).split(' › ').map(step=>step.split('+').map(held=>held.split('/').map(k=>`<kbd>${capOf(k)}</kbd>`).join('<i>/</i>')).join('<i>+</i>')).join('<i>›</i>');
function movesPanel(tab:'moves'|'controls'){const list=moveList(activeKaiju)[tab];
 panel(`<div class="eyebrow">${activeKaiju.toUpperCase()} · ${stageLabel()}</div><h1>${tab==='moves'?'MOVES':'CONTROLS'}</h1>
 <div class="moves-tabs"><button id="tab-moves" class="${tab==='moves'?'active':''}">MOVES</button><button id="tab-controls" class="${tab==='controls'?'active':''}">CONTROLS</button></div>
 <div class="move-list">${list.map(sec=>`<h2>${sec.title}</h2>${sec.moves.map(m=>`<div class="move"><div class="move-keys">${keyCaps(m.keys)}</div><div><b>${m.name}</b><span>${m.desc}</span></div></div>`).join('')}`).join('')}</div>
 <button class="primary" id="moves-back">BACK</button>`,true);
 document.querySelector('#tab-moves')!.addEventListener('click',()=>movesPanel('moves'));document.querySelector('#tab-controls')!.addEventListener('click',()=>movesPanel('controls'));
 document.querySelector('#moves-back')!.addEventListener('click',pauseAgain);}
function resume(){mode='playing';overlay.innerHTML='';keys.clear();focus();}
function confirmAction(message:string,callback:()=>void,cancel=title){mode='confirm';panel(`<div class="eyebrow">CONFIRM</div><h1>ARE YOU<br><span>SURE?</span></h1><p>${message}</p><button id="yes" class="primary">CONFIRM</button><button id="no">CANCEL</button>`);document.querySelector('#yes')!.addEventListener('click',callback);document.querySelector('#no')!.addEventListener('click',cancel);}
function results(){if(cleared)return;if(session==='campaign'&&run&&!latchBlock(run))return;cleared=true;mode='results';keys.clear();const bonus=block.kind==='district'?perfectBonus(buildings):0;score+=bonus;const blockScore=Math.round(cityScore()-(session==='freeplay'?freeBlockStart:run?.blockStart||0));
 // A secret level cleared in the campaign unlocks it for Free Play and the gallery; its lore line shows wherever it is played.
 if(session==='campaign'&&block.secretId&&unlockSecret(permanent,block.secretId))persist();
 panel(`<div class="eyebrow">${CITIES[cityIndex].name.toUpperCase()} · BLOCK ${blockIndex+1}</div><h1>BLOCK<br><span>CLEARED.</span></h1><p>${block.kind==='stronghold'?(block.target?'TARGET DESTROYED':'CENTRAL CRYSTAL SHATTERED'):`DESTRUCTION ${Math.round(destruction(buildings)*100)}%`}<br>BLOCK SCORE ${blockScore.toLocaleString()}<br>${session==='campaign'?'CAMPAIGN':'SESSION'} SCORE ${netScore().toLocaleString()}${bonus?`<br>PERFECT DESTRUCTION +${bonus}`:''}${block.lore?`<br><b class="lore">${block.lore}</b>`:''}${block.secretId&&session==='campaign'?'<br>SECRET LEVEL · ADDED TO FREE PLAY AND THE GALLERY':''}</p><button id="advance" class="primary">${session==='drill'?'PLAY AGAIN →':'NEXT BLOCK →'}</button><button id="back">MAIN MENU</button>`);
 document.querySelector('#advance')!.addEventListener('click',()=>{if(session==='campaign'&&run){if(nextBlock(run,cityScore(),exitSide,cityIndex)){blockIndex=run.block;loadBlock();}}else if(session==='freeplay'){freeBlockStart=cityScore();blockIndex=(LEVELS[cityIndex][blockIndex].secret?exitTarget(cityIndex,blockIndex):undefined)??routeLevels(cityIndex).find(i=>i>blockIndex)??blockIndex+1;loadBlock();}else start();});document.querySelector('#back')!.addEventListener('click',()=>{if(session==='campaign')confirmAction('Quit this city? Continue resumes at Block 1 and current city progress is lost.',title,resultsAgain);else title();});
}
function resultsAgain(){cleared=false;if(run)run.phase='playing';resultsNoBonus();}
function resultsNoBonus(){// Reopen the interstitial without awarding its bonus again.
 const already=block.kind==='district'?perfectBonus(buildings):0;score-=already;results();
}
function winCity(){if(session==='freeplay'){finishFreePlay();return;}if(!run||!rival?.dead||cleared)return;cleared=true;keys.clear();const subtotal=cityScore(),unlock=bossUnlock(CITIES[cityIndex].boss),newUnlock=!!unlock&&!permanent.unlocked.includes(unlock);if(!conquerCity(permanent,run,subtotal,CITIES[cityIndex].boss))return;citySettled=true;persist();
 if(run.phase==='over')writeCheckpoint(null);else{const next={...run};advanceCity(next);writeCheckpoint(checkpointOf(next));}
 mode='conquered';panel(`<div class="eyebrow">${CITIES[cityIndex].name.toUpperCase()}</div><h1>${run.phase==='over'?'CAMPAIGN':'CITY'}<br><span>${run.phase==='over'?'COMPLETE.':'CONQUERED.'}</span></h1><p>RIVAL ${bossName().toUpperCase()} ${rival?.retreated?(eiffel?'FLIES OFF SOUTH-EAST':finale?.climb?'RETREATS INTO THE MAGMA':'RETREATS INTO THE FOG'):'DEFEATED'}<br>CITY SCORE ${Math.round(subtotal).toLocaleString()}<br>TOTAL SCORE ${Math.round(run.banked).toLocaleString()}${newUnlock?`<br>${unlock!.toUpperCase()} UNLOCK RECORDED`:''}</p><button id="city-next" class="primary">${run.phase==='over'?'VIEW ENDING →':'CAMPAIGN ROUTE →'}</button><button id="back">MAIN MENU</button><p class="note">Shared rival moveset pending Phase 5.${run.phase==='over'?'<br>Ending and gallery slot unlocked.':''}</p>`);
 document.querySelector('#city-next')!.addEventListener('click',()=>{if(!run)return;if(run.phase==='over')endingScreen(run.kaiju,'completion');else if(advanceCity(run))progressScreen();});document.querySelector('#back')!.addEventListener('click',title);
}
function endIfDead(){if(rival?.dead){if(rival.sarg)sargSnares();winCity();return true;}if(!combat.dead)return false;mode='gameover';keys.clear();cancelCharge(combat);if(session==='campaign'&&run&&loseRun(permanent,run,cityScore())){persist();writeCheckpoint(null);}panel(`<div class="eyebrow">${activeKaiju.toUpperCase()} DEFEATED</div><h1>GAME OVER</h1><p>SCORE ${netScore().toLocaleString()}<br>CITIES CONQUERED ${session==='campaign'?run?.city??0:0} / ${CAMPAIGN.length}<br>${session==='campaign'?'This campaign is over. Score recorded locally.':session==='freeplay'?'Free Play is not leaderboard eligible.':'Drill score is not leaderboard eligible.'}</p><button id="back" class="primary">MAIN MENU</button>${session!=='campaign'?`<button id="retry">${session==='freeplay'?'RETRY CITY':'RETRY DRILL'}</button>`:''}`);document.querySelector('#back')!.addEventListener('click',title);if(session!=='campaign')document.querySelector('#retry')!.addEventListener('click',()=>session==='freeplay'?startFreePlay():start());return true;}
function burst(x:number,y:number,color:string,count=10){for(let n=0;n<count&&particles.length<C.particleCap;n++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:-Math.random()*160,life:.4+Math.random()*.5,color,size:2+Math.floor(Math.random()*4)});}
function dropShards(x:number,count:number){
 for(let n=0;n<count&&shards.length<B.shardCap;n++)shards.push({x:x+(n%5-2)*8,y:groundAt(x+(n%5-2)*8)-30,vx:(n%5-2)*28,vy:-120-(n%3)*25,life:B.shardLifetime});
}
// dir: direction of the blow (away from the attacker); at: world point struck, for the hole and debris.
// `quiet`: a rapid damage tick (the Flame Jet), so no hole, hitstop or shake per tick unless it brings the building down.
function hit(b:typeof buildings[number],damage:number,fromUltimate=false,dir=player.face,at?:{x:number,y:number},quiet=false){
 if(b.kelp)damage*=1+KELP.vuln;
 // A hit on the Tour Eiffel works the current section and counts for at most `hitCap` (Kaiban's Stampede wrecks any building outright with its whole
 // health, and the tower's 1e7 at once would be the whole leg and the tower gone). Capped, its health can't run out: the breaks are the legs' business.
 if(eiffel&&damage>0&&isEiffelTower(b)){damage=Math.min(damage,EIFFEL.hitCap);legStrike(damage,at,quiet);}
 if(hives.length&&damage>0)hiveStruck(b);if(mirrors.length&&damage>0)mirrorStruck(b,damage,at);
 if(b.prop&&b.hpNow>0&&damage>=b.hpNow){const c=({vending:'#d94f4f',trash:'#6d7a52',hotdog:'#e9b44c',taco:'#2f8f6a',morris:'#2f5a45',cafe:'#b9473b',stall:'#c2312b',workbench:'#7a6a4a',kiosk:'#2d5a3f',cab:'#f2c230',cart:'#c2312b',scaffold:'#2f5a45'} as Record<string,string>)[b.prop]??'#888';spawnChunks(b.x+b.w/2,b.base-b.h/2,dir,c,8,1.2);burst(b.x+b.w/2,b.base-b.h/2,c,8);}
 if(b.electric&&damage>0&&b.hpNow>0)shortOut(b,at);
 if(style()==='tyo'&&b.h>=TW.quakeHeight&&!fromUltimate&&b.kind!=='tiny'&&damage>0&&block.resonance)damage=resonate(b,damage,quiet);
 if(style()==='tyo'&&b.h>=TW.quakeHeight&&!quiet&&!fromUltimate&&b.kind!=='tiny'&&!b.damped){b.sway=TW.swaySeconds;if(damage<TW.quakeBreak)damage*=TW.quakeKeep;}
 if(b.iron&&!acidNow&&damage>0){damage*=IRON.blunt;ironStats.blunted++;}
 const r=damageBuilding(b,damage*vuln(b));if(!r.damage)return;releaseOccupants(population,buildings.indexOf(b),b.x+b.w/2);award(r.points);heatUp(r.damage*Y.gainPerDamage);if(r.destroyed&&fromUltimate)ultKill.add(b);if(r.destroyed&&!fromUltimate)gainPlate(B.plateBuilding);creditDamage(combat,r.damage,'player',fromUltimate);if(r.destroyed)dropShards(b.x+b.w/2,B.buildingShards);if(!quiet||r.destroyed)burst(b.x+b.w/2,groundAt(b.x+b.w/2)-Math.min(b.h,60),'#e8d8ab',r.destroyed?23:7);if(!quiet||r.destroyed)shake=r.destroyed?5:2;if(r.destroyed||!quiet||!fromUltimate){action=r.destroyed?'STRUCTURE COLLAPSED':quiet?(isBelial()?'ACID':'FLAME JET'):`IMPACT −${Math.round(r.damage)}`;actionTime=1.2;}
 // Fully corroded, it gives way well before its HP runs out.
 if(!r.destroyed&&b.hpNow>0&&b.hpNow<=b.hp*(b.iron?IRON.break:B.corrodeBreak)&&(corr.get(b)?.stacks??0)>=B.corrodeMax){corr.delete(b);if(b.iron)ironStats.dissolved++;acidly(()=>hit(b,b.hpNow,fromUltimate,dir,at));action=b.iron?'IRON GIVES WAY':'DISSOLVED';actionTime=1.4;return;}
 if(quiet&&!r.destroyed){b.jolt=F.joltSeconds*.5;b.joltDir=dir;return;}
 impactFeel(b,r.damage,r.destroyed,fromUltimate,dir,at);
 if(!r.destroyed&&!tryShear(b,r.damage,at,fromUltimate,dir))floorWear(b,r.damage,at,fromUltimate,dir);
 if(r.destroyed)exploreReward(b,fromUltimate);}
function rand(){return Math.random();}
// Building debris in the city's material: brick, stucco, heavy limestone blocks, glass that glints, steel and glass.
function spawnDebris(x:number,y:number,dir:number,count:number,spread=1){const mt=CITIES[cityIndex].material;
 for(let n=0;n<count&&chunks.length<F.chunkCap;n++)chunks.push({x:x+(rand()-.5)*14*spread,y:y+(rand()-.5)*10*spread,vx:dir*(50+rand()*170)*spread+(rand()-.5)*60,vy:-(110+rand()*230),s:Math.max(2,Math.round((3+Math.floor(rand()*7))*mt.slab*(mt.glass?.6:1))),color:mt.debris[n%mt.debris.length],life:F.chunkLife,bounces:0});
 if(mt.glass)for(let n=0;n<count*2&&particles.length<C.particleCap;n++)particles.push({x:x+(rand()-.5)*20,y:y+(rand()-.5)*20,vx:dir*(80+rand()*240),vy:-(60+rand()*220),life:.35+rand()*.3,color:rand()<.5?'#e8f8ff':'#9fd8ee',size:2});}
// Every hit also wears the floor it lands on (no impact point: low on the facade, where a street fighter hits). A floor that gives
// out pancakes the ones above it down onto the street, or, at the top, gets knocked off along with anything on the roof.
function floorWear(b:typeof buildings[number],damage:number,at:{x:number,y:number}|undefined,ult:boolean,dir:number){
 if(!b.floors.length)return;const height=at?b.base-at.y:b.h*.25,i=floorAt(b,height),fh=floorHeightOf(b),band=b.base-(i+.5)*fh,cx=b.x+b.w/2,top=i===b.floors.length-1;
 const p=top?roofOf.get(b):undefined,f=wearFloor(b,damage,height);if(!f)return;refit(b);b.jolt=F.joltSeconds;b.joltDir=dir;
 for(let x=b.x;x<b.x+b.w;x+=14)burst(x,band,'#d8cfb2',2);spawnDebris(cx,band,dir,6,1.4);
 if(f==='top'){spawnSlabs(cx,band,dir,b.color,3,ult,1.2);if(p&&!p.dead)breakRoof(p,ult);award(FL.topPoints);heatUp(FL.topHeat);shake=Math.max(shake,4);action='TOP FLOOR KNOCKED OFF';actionTime=1;return;}
 // Pancake: the floors above drop one storey and slam down; dust blows out at the foot and whatever is crowded round it is crushed.
 spawnSlabs(cx,band,dir,b.color,4,ult,1.6);for(let x=b.x-20;x<b.x+b.w+20;x+=12)burst(x,b.base-6,'#cfc6a8',2);
 const zone={x:b.x-34,y:b.base-60,w:b.w+68,h:60};
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u))hitUnit(military,u,FL.pancakeDamage,'player',FL.pancakeKnockback,Math.sign(u.x+u.w/2-cx)||dir,ult,ult?'ultimate':'crush');
 for(const v of vehicles)if(loose(v)&&v.pole===undefined&&overlaps(zone,vehicleBox(v)))puntVehicle(v,FL.pancakeDamage,Math.sign(v.x+v.w/2-cx)||dir,ult,.8);
 award(FL.pancakePoints);heatUp(FL.pancakeHeat);shake=Math.max(shake,7);if(!ult)freeze(F.hitstopCollapse);action='FLOOR COLLAPSED';actionTime=1.2;}
// Falling slabs that hurt the first ground unit or vehicle they land on.
function spawnSlabs(x:number,y:number,dir:number,color:string,count:number,ult=false,spread=1){
 for(let n=0;n<count&&chunks.length<F.chunkCap;n++)chunks.push({x:x+(rand()-.5)*30*spread,y:y+(rand()-.5)*20,vx:dir*(30+rand()*150)*spread+(rand()-.5)*80,vy:-(40+rand()*140),s:10+Math.floor(rand()*7),color:n%2?'#4a5658':color,life:F.chunkLife*1.2,bounces:0,hurt:Y.slabDamage,ult});}
function spawnChunks(x:number,y:number,dir:number,color:string,count:number,spread=1){
 for(let n=0;n<count&&chunks.length<F.chunkCap;n++)chunks.push({x:x+(rand()-.5)*14*spread,y:y+(rand()-.5)*10*spread,vx:dir*(50+rand()*170)*spread+(rand()-.5)*60,vy:-(110+rand()*230),s:3+Math.floor(rand()*7),color:n%3===0?'#3b4a4c':color,life:F.chunkLife,bounces:0});
}
// Per-hit feedback: jolt + flash, a hole where it landed, chunks, hitstop; on destruction tall buildings topple, short ones squash.
function impactFeel(b:typeof buildings[number],damage:number,destroyed:boolean,fromUltimate:boolean,dir:number,at?:{x:number,y:number}){
 if(!damage)return;
 b.jolt=F.joltSeconds;b.joltDir=dir;
 // Holes sit a little into the wall from the struck face (jittered so repeats don't stack) and stay inside the facade.
 // On a landmark the hole stays on the tier that was struck (a spire too thin for one doesn't take any).
 const pt=at&&b.parts?nearestPart(b,at.x,at.y):null,px=pt?pt.x-b.x:0,pw=pt?pt.w:b.w,pb=pt?b.base-(pt.y+pt.h):0,ph=pt?b.base-pt.y:b.h;
 const r=Math.min(F.holeMax,F.holeMin+damage/F.holeDamage,pw*.3,(ph-pb)*.3),inset=F.holeInset+(b.holes.length*11)%18;
 const raw=at?(at.x-b.x-px<pw/2?at.x-b.x+inset:at.x-b.x-inset):px+pw/2,hx=Math.max(px+r+2,Math.min(px+pw-9-r,raw)),hy=Math.max(pb+r+4,Math.min(ph-r-6,at?b.base-at.y+((b.holes.length*7)%13-6):pb+(ph-pb)*.4));
 if(b.kind!=='tiny'&&!destroyed&&pw-9-r>r+2){if(b.holes.length>=F.holeCap)b.holes.shift();b.holes.push({x:hx,y:hy,r,seed:b.holes.length*13+Math.round(hx*3+hy)});}
 spawnDebris(b.x+hx,groundAt(b.x+hx)-hy,dir,destroyed?4:Math.min(7,2+Math.round(damage/35)));
 if(!fromUltimate)freeze(Math.min(F.hitstopMax,F.hitstopBase+damage*F.hitstopPerDamage));
 if(!destroyed)return;
 if(!fromUltimate)freeze(F.hitstopCollapse);
 // Towers creak first (still solid, shuddering, shedding slabs), then fall (update starts the topple when the creak runs out).
 // Ultimate destruction skips the creak and goes straight over.
 if(canTopple(b)&&!yardFall.has(b)){b.tiltDir=leanDir(b)||dir;b.collapse=0;b.toppleUlt=fromUltimate;b.toppleGen=crushGen+1;if(fromUltimate){b.topple=1;b.tilt=leanTilt(b);b.tiltV=F.toppleKick;}else b.creak=crushGen>=0?Y.creakChain:Y.creakSeconds;}
 else{spawnDebris(b.x+b.w/2,b.base-b.h*.6,dir,10,1.4);spawnSlabs(b.x+b.w/2,b.base-b.h*.8,dir,b.color,Math.ceil(Y.slabCount*.6),fromUltimate);}
}
// A falling building lands: crush every structure, ground unit and car under its span; chains if that topples them too.
function landTopple(b:typeof buildings[number]){
 const hk=style()==='hkg',dm=(i:number,g:number)=>hk?(TW.dominoFalloff/F.toppleFalloff)**i*(TW.dominoChain/F.toppleChain)**g:1;
 const [from,to]=toppleSpan(b),damage=crushDamage(b.h,0,b.toppleGen,dm(0,b.toppleGen)),ult=b.toppleUlt,pivot=b.tiltDir>0?b.x+b.w:b.x;let crushed=0;
 // Nearest building takes the brunt; energy falls off along the path. crushGen tags anything this knocks over as the next generation.
 const victims=buildings.filter(t=>t!==b&&t.hpNow>0&&t.x<to&&t.x+t.w>from).sort((p,q)=>Math.abs(p.x+p.w/2-pivot)-Math.abs(q.x+q.w/2-pivot));
 crushGen=b.toppleGen;victims.forEach((t,i)=>{hit(t,crushDamage(b.h,i,b.toppleGen,dm(i,b.toppleGen)),ult,b.tiltDir,{x:b.tiltDir>0?t.x+8:t.x+t.w-8,y:groundAt(b.tiltDir>0?t.x+8:t.x+t.w-8)-Math.min(t.h-10,b.w*.7)});crushed++;});crushGen=-1;
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&u.x<to&&u.x+u.w>from)hitUnit(military,u,damage*F.toppleUnitFactor,'player',260,b.tiltDir,ult,'crush');
 for(const v of vehicles)if(grounded(v)&&v.state!=='flat'&&v.x<to&&v.x+v.w>from)flattenVehicle(v,true,ult);
 for(let x=from;x<to;x+=26)spawnDebris(x,groundAt(x)-12,b.tiltDir,2,.6);
  for(const r of rails)if(r.alive&&r.x0<to&&r.x1>from)hitRail(r,damage*R.toppleMult,ult,Math.max(r.x0,Math.min(r.x1,(from+to)/2)));
  for(const s of slopes)if(s.alive&&s.x0<to&&s.x1>from)hitSlope(s,damage*R.toppleMult,ult,Math.max(s.x0,Math.min(s.x1,(from+to)/2)));
  if(objective&&!objective.shattered&&!objective.ship){const o=obox();if(o.x<to&&o.x+o.w>from)hitObjective(damage);}
  for(const sp of spans)if(sp.alive&&sp.x0<to&&sp.x1>from)hitSpan(sp,damage*R.toppleMult,ult,Math.max(sp.x0,Math.min(sp.x1,(from+to)/2)));
 if(b.h>=400)caveIn((from+to)/2,R.pitMin,ult);
 heapRubble(b,from,to);sinkAround((from+to)/2,ult);
 spawnSlabs((from+to)/2,groundAt((from+to)/2)-30,b.tiltDir,b.color,Y.slabCount,ult,2);heatUp(Y.toppleHeat*(1+crushed));
 for(let x=from;x<to;x+=40)burst(x,groundAt(x)-10,'#c9c1a3',3);
 shake=Math.max(shake,12);if(!ult)freeze(F.hitstopTopple);
 action=crushed?`TOPPLED · CRUSHED ${crushed}`:'TOPPLED';actionTime=1.6;
}
// Landmarks and hidden caches pay score and Ultimate charge, never crystals, so exploring does not speed evolution.
function exploreReward(b:typeof buildings[number],fromUltimate:boolean){if(!b.landmark&&!b.cache)return;
 const charge=fromUltimate||combat.ultimateTime>0?0:b.landmark?X.landmarkUltimate:X.cacheUltimate;combat.ultimate=Math.min(B.ultimateMax,combat.ultimate+charge);
 if(b.cache){award(X.cachePoints);burst(b.x+b.w/2,groundAt(b.x+b.w/2)-40,'#f6a8d6',26);action=`CRYSTAL CACHE +${X.cachePoints}`;
  // A bank vault spills gold as well as crystal: gold bursts and bars, and a bonus.
  if(b.deco==='vault'){award(SF2.goldPoints);for(let k=0;k<SF2.goldBursts;k++)burst(b.x+b.w*(.15+k*.17),groundAt(b.x+b.w/2)-20-k*8,k%2?'#ffd34d':'#f2b822',14);spawnChunks(b.x+b.w/2,groundAt(b.x+b.w/2)-30,player.face,'#e7b932',10,1.4);action=`VAULT CRACKED · GOLD +${X.cachePoints+SF2.goldPoints}`;}}
 else{burst(b.x+b.w/2,groundAt(b.x+b.w/2)-80,'#f1dc96',34);shake=9;action=`LANDMARK TOPPLED · ${b.label}`;}actionTime=2;}
// ---- City systems ----
// Substations, depots and rooftop fixtures react once when their building goes down, however it went down (polled in update).
function cityEffects(b:typeof buildings[number]){if(fired.has(b))return;fired.add(b);const ult=ultKill.has(b),dir=b.joltDir||player.face;
 if(b.role==='substation')blackout(b,ult);else if(b.role==='depot')explodeDepot(b,ult,dir);else if(b.role==='munitions')munitionsDown(b,ult);
 else if(b.role==='hydrant')burstMain(b);
 else if(b.deco==='floodgate')openGate(b,ult);else if(b.deco==='arch')archDown(b,ult);
 else if(b.upperDeck)upperDeckDown(b);
 else if(b.explosive)startShow(b);
 else if(b.role==='armory'){const west=b.x+b.w/2<worldWidth/2;military.cutOff[west?'1':'-1']=R.armorySeconds;award(R.armoryPoints);heatUp(R.armoryHeat);
  banner={label:`${west?'WEST':'EAST'} REINFORCEMENTS CUT OFF · ${R.armorySeconds}s`,side:0,life:2.6};action='ARMORY DESTROYED';actionTime=2;}
 const p=roofOf.get(b);if(p&&!p.dead)breakRoof(p,ult);}
function blackout(b:typeof buildings[number],ult:boolean){const g=gridOf(b.x+b.w/2,block.grids),cx=b.x+b.w/2,cy=b.base-b.h*.6;
 if(!ult)award(Y.blackoutPoints);heatUp(Y.blackoutHeat);
 for(let n=0;n<4;n++)sparks(cx+(rand()-.5)*b.w,cy-rand()*30,n%2?1:-1,8,'#bfe8ff');burst(cx,cy,'#e8f6ff',30);fireball(cx,cy,40,false);
 shake=Math.max(shake,9);if(!ult)freeze(.12);const side=(block.grids?.length??0)===2?(g===0?'WEST ':'EAST '):'';
 const auto=autoBlown.has(b);banner={label:auto?`SUBSTATION BLOWN · ${side}GRID DOWN`:`BLACKOUT · ${side}GRID DOWN`,side:0,life:2.6};action=auto?'THE GRID GIVES OUT · A CRYSTAL GROWS IN THE WRECK':'SUBSTATION DESTROYED · RADAR AND RADIOS DEAD';actionTime=2.4;}
function explodeDepot(b:typeof buildings[number],ult:boolean,dir:number){const cx=b.x+b.w/2,cy=b.base-b.h*.5,r=Y.depotRadius,dmg=Y.depotDamage,zone={x:cx-r,y:cy-r,w:r*2,h:r*2};
 blast(military,cx,cy,r,dmg,'player',ult);
 for(const t of buildings)if(t!==b&&t.hpNow>0&&overlaps(zone,{x:t.x,y:t.base-t.h,w:t.w,h:t.h}))hit(t,dmg*Y.depotBuildingFactor,ult,Math.sign(t.x+t.w/2-cx)||dir,{x:t.x<cx?t.x+t.w-8:t.x+8,y:Math.max(t.base-t.h+10,cy)});
 for(const p of roofs)if(!p.dead&&overlaps(zone,roofBox(p)))hitRoof(p,dmg,ult);
 for(const sp of spans)if(sp.alive&&overlaps(zone,spanBox(sp)))hitSpan(sp,dmg,ult,cx);
 for(const t of trainsIn(zone))hitTrain(t,dmg,ult);
 for(const r of rails)if(r.alive&&overlaps(zone,railBox(r)))hitRail(r,dmg,ult,cx);
 for(const s of slopes)if(s.alive&&overlaps(zone,slopeBox(s)))hitSlope(s,dmg,ult,cx);
 for(const v of vehicles)if(loose(v)&&overlaps(zone,vehicleBox(v)))puntVehicle(v,dmg*.5,Math.sign(v.x+v.w/2-cx)||dir,ult,2.2);
 if(rival&&!rival.dead&&overlaps(zone,rival))strikeRival(dmg*.5,260,Math.sign(rival.x+rival.w/2-cx)||dir,ult);
 for(const g of growths)if(g.hp>0&&Math.abs(g.x-cx)<r)hitGrowth(g,dmg);
 for(const t of buildings)if(t.hpNow>0&&Math.abs(t.x+t.w/2-cx)<r+t.w/2)setAlight(t);
 pools.push({x:cx-Y.depotFire/2,w:Y.depotFire,life:Y.depotFireSeconds,max:Y.depotFireSeconds,damage:Y.depotFireDamage,hits:new Map(),fire:true,tick:.5,size:1.5,ult});
 sinkAround(cx,ult);fireball(cx,cy,r*.7,true);fireball(cx-r*.35,cy-20,r*.4,true);fireball(cx+r*.35,cy-30,r*.45,true);fireball(cx,cy-r*.5,r*.4,true);
 burst(cx,cy,'#ffcf73',40);burst(cx,cy,'#5e6460',24);spawnChunks(cx,cy,dir,'#c4bea6',12,2);spawnSlabs(cx,cy-30,dir,'#8a8470',Y.slabCount,ult,2.4);decal(cx-r*.6,r*1.2,'scorch');
 if(!ult){const e=echo;echo=false;freeze(.18);echo=e;}shake=Math.max(shake,16);kick(dir*8,-5);heatUp(Y.explodeHeat);
 banner={label:'FUEL DEPOT EXPLODED',side:0,life:2};action='FUEL DEPOT EXPLODED';actionTime=1.8;}
function hitRoof(p:RoofProp,damage:number,ult=false){if(p.dead||damage<=0)return;p.hp-=damage;const r=roofBox(p);sparks(r.x+r.w/2,r.y+r.h/2,player.face,4,p.kind==='radar'?'#fff0c9':'#cfe9f5');if(p.hp<=0)breakRoof(p,ult);}
function breakRoof(p:RoofProp,ult:boolean){if(p.dead)return;p.dead=true;p.call=0;const r=roofBox(p),cx=r.x+r.w/2;
 if(p.kind==='ball'){dropBall(r,p.b);return;}
 if(p.kind==='sign'||p.kind==='crab'||p.kind==='helipad'||p.kind==='billboard'){award(SF2.roofPoints[p.kind]);heatUp(6);burst(cx,r.y+r.h/2,p.kind==='crab'?'#e0553f':p.kind==='sign'?'#f2d49a':'#cfd6d8',12);spawnChunks(cx,r.y+r.h/2,player.face,p.kind==='crab'?'#d8483a':p.kind==='sign'?'#d9b36a':'#6f7a80',8,1.3);action=p.kind==='crab'?'GIANT CRAB SMASHED':p.kind==='sign'?'ROOFTOP LETTERS SMASHED':p.kind==='billboard'?'BILLBOARD SMASHED':'HELIPAD WRECKED';actionTime=1.6;return;}
 if(p.kind==='radar'){award(Y.radarPoints);if(!ult&&combat.ultimateTime<=0)combat.ultimate=Math.min(B.ultimateMax,combat.ultimate+Y.radarUltimate);heatUp(Y.radarHeat);
  fireball(cx,r.y+r.h/2,28,false);burst(cx,r.y,'#ffcf73',14);spawnChunks(cx,r.y,player.face,'#7d8d8a',6,1.2);action='AIR DEFENCE RADAR DOWN';actionTime=1.8;return;}
 award(Y.tankPoints);heatUp(Y.splashHeat);splashes.push({x:cx,top:r.y,t:0});spawnChunks(cx,r.y+r.h/2,player.face,'#8a5a3a',8,1.4);
 // The water hits the street and washes outward: troops are knocked flat and stunned, cars shoved, fires doused.
 const R=Y.splashRadius;
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&Math.abs(u.x+u.w/2-cx)<R){hitUnit(military,u,Y.splashDamage,'player',Y.splashKnockback,Math.sign(u.x+u.w/2-cx)||1,true,'blast');u.stun=Math.max(u.stun,Y.splashStun);}
 for(const v of vehicles)if(loose(v)&&v.pole===undefined&&Math.abs(v.x+v.w/2-cx)<R*.8)puntVehicle(v,15,Math.sign(v.x+v.w/2-cx)||1,ult,.5);
 for(const q of pools)if(q.fire&&q.x<cx+R*1.3&&q.x+q.w>cx-R*1.3)q.life=0;
 burns=burns.filter(f=>Math.abs(f.x-cx)>R*1.3);douse(cx,R*1.3);
 action='WATER TOWER BURST';actionTime=1.4;}
function tickCity(dt:number,w:number){
 const px=player.x+w/2;
 if(rampFlash>0)rampFlash=Math.max(0,rampFlash-dt);tickRampage(rampage,dt);
 power=gridNow();
 for(const b of buildings)if((b.role||b.roof||b.explosive||b.upperDeck||b.deco==="floodgate"||b.deco==="arch")&&b.hpNow<=0)cityEffects(b);
 // Radars build a call while powered, standing, in view and within range of the kaiju, then mark an artillery strike on it.
 for(const p of roofs){if(p.dead||p.kind!=='radar')continue;const r=roofBox(p),cx=r.x+r.w/2,live=p.grid<0||power[p.grid];
  if(!live||r.x+r.w<camera||r.x>camera+viewW()||Math.abs(cx-px)>Y.radarRange){p.call=Math.max(0,p.call-dt*2);continue;}
  p.call+=dt;if(p.call>=Y.radarCall){p.call=0;callStrike(military,{face:px>cx?1:-1,id:-1} as Unit,px);}}
 // Spotter radios have no signal inside a dark grid.
 for(const u of military.units)if(u.spotter&&u.hp>0&&!powered(u.x+u.w/2))u.call=0;
 // A pole knocked out of upright on a live grid drops its wire across the street.
 poles.forEach((v,i)=>{if(v.snapped||upright(v))return;v.snapped=true;const g=v.pole??-1;
  if(g>=0&&!power[g])return;const [a,z]=wireSpan(poleXs,i);wires.push({from:a,to:z,t:Y.wireSeconds,grid:g,tick:0,pole:i});heatUp(Y.wireHeat);action='LIVE WIRE';actionTime=1.1;sparks(poleXs[i],groundAt(poleXs[i])-20,player.face,10,'#bfe8ff');});
 for(const l of wires){if(l.grid>=0&&!power[l.grid])l.t=0;l.t-=dt;l.tick-=dt;if(l.t<=0||l.tick>0)continue;l.tick=Y.wireTick;
  const zone={x:l.from,y:groundAt(l.from)-40,w:l.to-l.from,h:40};
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u)){hitUnit(military,u,Y.wireDamage,'player',30,Math.sign(u.x+u.w/2-(l.from+l.to)/2)||1,true,'blast');u.stun=Math.max(u.stun,Y.wireStun);sparks(u.x+u.w/2,u.y+u.h*.6,1,4,'#bfe8ff');}
  if(particles.length<C.particleCap)for(let n=0;n<3;n++){const x=l.from+rand()*(l.to-l.from);particles.push({x,y:groundAt(x)-4,vx:(rand()-.5)*120,vy:-(60+rand()*140),life:.25,color:rand()<.5?'#e8f6ff':'#8fd4ff',size:2});}}
 wires=wires.filter(l=>l.t>0);
 for(const sp of splashes){sp.t+=dt;if(sp.t<.9&&particles.length<C.particleCap)for(let n=0;n<4;n++){const fall=Math.min(1,sp.t/.3);particles.push({x:sp.x+(rand()-.5)*30,y:sp.top+(groundAt(sp.x)-sp.top)*fall*rand(),vx:(rand()-.5)*260,vy:-(rand()*160),life:.4,color:rand()<.5?'#a8d8ee':'#e2f4fb',size:2+Math.floor(rand()*2)});}}
 splashes=splashes.filter(sp=>sp.t<1.4);
 // Slabs hurt the first ground unit or vehicle they come down on while falling. Slabs, splashes and live wires are area damage
 // ('blast'): no hitstop per zap. Live wires and splashes are city hazards: they pay points but never charge the Ultimate.
 for(const c of chunks){if(!c.hurt)continue;if(c.bounces>0){c.hurt=0;continue;}if(c.vy<60)continue;const box={x:c.x,y:c.y,w:c.s,h:c.s};
  const u=military.units.find(u=>u.hp>0&&!UNITS[u.type].air&&overlaps(box,u));if(u){hitUnit(military,u,c.hurt,'player',140,Math.sign(c.vx)||1,!!c.ult,c.ult?'ultimate':'blast');c.hurt=0;continue;}
  const v=vehicles.find(v=>loose(v)&&v.pole===undefined&&overlaps(box,vehicleBox(v)));if(v){puntVehicle(v,c.hurt*.6,Math.sign(c.vx)||1,!!c.ult,.7);c.hurt=0;}}
}
function hitGrowth(g:typeof growths[number],damage:number){if(g.hp<=0)return;g.hp=Math.max(0,g.hp-damage);burst(g.x,groundAt(g.x)-30,'#f291ca',8);if(g.hp===0){dropShards(g.x,g.big?SFC.formationShards:B.growthShards);action=g.big?'CRYSTAL FORMATION SHATTERED':'CRYSTAL GROWTH SHATTERED';actionTime=1.5;
  // The formation lifts the level's cap: the kaiju grows straight into the next stage (liftCap, then the usual transform).
  if(g.big){shake=Math.max(shake,14);if(block.capLift&&session==='campaign'&&liftCap(combat,block.capLift)){action='THE CRYSTAL FEEDS YOU · STAGE '+combat.stage;actionTime=2.6;loadKaijuArt(activeKaiju,combat.stage);}}}}
function hitObjective(damage:number){if(!objective||objective.shattered)return;
 // An iron target: blunt damage is cut (IRON.blunt); fully corroded it gives way once it is down to IRON.break of its strength.
 if(objective.iron){if(!acidNow&&damage>0){damage*=IRON.blunt;ironStats.blunted++;}damage*=vuln(objective);
  if(objective.hp-damage>0&&objective.hp-damage<=objective.maxHP*IRON.break&&(corr.get(objective)?.stacks??0)>=B.corrodeMax){damage=objective.hp;corr.delete(objective);ironStats.dissolved++;}}
 const shards=damageObjective(objective,damage,P.strongholdShards);burst(objective.x,groundAt(objective.x)-60,'#f4a1d0',8);if(shards){dropShards(objective.x,shards);shake=9;action=objective.art==='crystal'?'STRONGHOLD CRYSTAL SHATTERED':objective.ship?`${objective.label} SINKING`:`${objective.label} DESTROYED`;actionTime=2;if(objective.ship){sinkShip(objective.ship);if(objective.ship.scale>1.5)award(BR.carrierPoints);splash(objective.x,waterAt(objective.x)??C.ground,18);}}}
function strikeRival(damage:number,strength=0,direction=1,ultimate=false){if(!rival||combat.dead)return;if(cn?.phase==='face'&&!isAtomo()&&strength>=BK.heavy){cannonWin();return;}const actual=hitRival(rival,damage*vuln(rival),'player',strength,direction);if(actual){score+=actual*P.bossDamagePoints;creditDamage(combat,actual,'player',ultimate);burst(rival.x+rival.w/2,rival.y+40,'#f3a9d0',8);} }
function startJet(){const bel=isBelial(),up=bel?B.vomitUp:B.jetUp,down=bel?B.vomitDown:B.jetDown;
 if(isAtomo()){if(jet)return;running=false;player.crouched=false;
  jet={phase:'charge',t:0,on:0,angle:0,hits:new Map(),ox:0,oy:0,dx:1,dy:0,len:0,stop:false,bend:Infinity,bx:0,face:player.face,charge:0,burst:0};return;}
 if(jet||jetLocked||jetFuel<(bel?B.vomitMinStart:B.jetMinStart))return;running=false;player.crouched=false;spewState={pts:[],land:null,landOn:null};
 jet={phase:'start',t:0,on:0,angle:keys.has('KeyW')?up*.4:keys.has('KeyS')?-down*.4:bel?B.vomitRest:0,hits:new Map(),ox:0,oy:0,dx:1,dy:0,len:0,stop:false,bend:Infinity,bx:0,face:1};}
function jetDuration(anim:string){return animDuration(activeKaiju,anim,combat.stage)||.15;}
function jetPose(j:Jet):[string,number]{
 if(isAtomo()){const c=animImpact(activeKaiju,'beamStart',combat.stage);
  if(j.phase==='charge')return j.t>=c&&hasAnim(activeKaiju,'beamCharge',combat.stage)?['beamCharge',j.t-c]:['beamStart',Math.min(j.t,c)];
  if(j.phase==='start')return ['beamStart',c+j.t];if(j.phase==='end')return ['beamEnd',j.t];
  return hasAnim(activeKaiju,'beamAim',combat.stage)?['beamAim',aimTime(activeKaiju,'beamAim',j.angle,combat.stage)]:['beamLoop',j.on];}const [S,A,E]=isBelial()?['vomitStart','vomitAim','vomitEnd']:['jetStart','jetAim','jetEnd'];
 if(j.phase==='start')return [S,j.t];if(j.phase==='end')return [E,j.t];
 return hasAnim(activeKaiju,A,combat.stage)?[A,aimTime(activeKaiju,A,j.angle,combat.stage)]:[S,99];}
function circleRect(cx:number,cy:number,r:number,b:{x:number,y:number,w:number,h:number}){const nx=Math.max(b.x,Math.min(cx,b.x+b.w)),ny=Math.max(b.y,Math.min(cy,b.y+b.h));return (cx-nx)**2+(cy-ny)**2<=r*r;}
// Wind-up, then breathe while L is held (at least jetMinBurst) and fuel lasts, then the wind-down. Being hit, leaving the ground, grabbing
// or the Ultimate snuffs it.
function tickJet(dt:number){const j=jet!,bel=isBelial();
 if(!canAct(combat)||!player.grounded||clingTo||held||combat.ultimateTime>0){jet=null;spewState.pts=[];return;}
 if(isAtomo()){tickBeam(j,dt);return;}
 j.t+=dt;
 if(j.phase==='start'){if(j.t>=jetDuration(bel?'vomitStart':'jetStart')){j.phase='on';j.t=0;}return;}
 if(j.phase==='end'){if(j.t>=jetDuration(bel?'vomitEnd':'jetEnd'))jet=null;return;}
 j.on+=dt;jetFuel=Math.max(0,jetFuel-dt/(bel?B.vomitSeconds:B.jetSeconds));
 const up=bel?B.vomitUp:B.jetUp,down=bel?B.vomitDown:B.jetDown;
 const target=keys.has('KeyW')?up:keys.has('KeyS')?-down:bel?B.vomitRest:0,turn=(bel?B.vomitTurn:B.jetTurn)*dt;j.angle+=Math.max(-turn,Math.min(turn,target-j.angle));
 if(bel)spew(j,dt);else breathe(j);
 if(jetFuel<=0)jetLocked=true;
 if(jetFuel<=0||(!keys.has('KeyL')&&j.on>=(bel?B.vomitMinBurst:B.jetMinBurst))){j.phase='end';j.t=0;j.len=0;spewState.pts=[];spewState.land=null;spewState.landOn=null;
  combat.rangedCooldown=Math.max(combat.rangedCooldown,bel?B.vomitCooldown:B.jetCooldown);}}
// Fission Beam: charge while L is held (the beamStart strip up to its impact frame, the charge frame, then the beamCharge loop), and on
// release play the rest of beamStart into the jaws-open pose and fire for a time set by the charge. Being hit, leaving the ground,
// grabbing or the Ultimate snuffs it (tickJet's guard).
// Plate charge (Atomotitan): banked by landed melee and toppled buildings; a head start on the next Fission Beam's charge, spent at release.
let plateCharge=0;
// What his plates show: [lit, haze]. Lit (0..1) lights them tail to head: the Atom Rave's flood, else the Fission Beam's charge while it
// charges, held through the wind-up and burning down as it fires. Haze: at rest, a banked plate charge as a faint even pulse over all of them.
function plateGlow():[number,number]{const rg=raveGlow();if(rg!=null)return [rg,0];
 if(jet){const c=jet.charge??0;return [jet.phase==='charge'||jet.phase==='start'?c:jet.phase==='on'?c*Math.max(0,1-jet.on/Math.max(.01,jet.burst??0)):0,0];}
 return [0,plateCharge>0?(B.plateHaze[0]+(B.plateHaze[1]-B.plateHaze[0])*plateCharge)*(.75+.25*Math.sin(time*5)):0];}
function gainPlate(v:number){if(isAtomo()&&!combat.dead)plateCharge=Math.min(1,plateCharge+v);}
function tickBeam(j:Jet,dt:number){j.t+=dt;const c=j.charge??0;
 if(j.phase==='charge'){j.charge=Math.min(1,plateCharge*B.plateHeadStart+j.t/B.beamChargeTime);beamSparks(j.charge);
  if(!keys.has('KeyL')){j.phase='start';j.t=0;j.burst=B.beamFire[0]+(B.beamFire[1]-B.beamFire[0])*j.charge;j.plate=plateCharge;plateCharge=0;}return;}
 if(j.phase==='start'){if(j.t>=Math.max(.05,jetDuration('beamStart')-animImpact(activeKaiju,'beamStart',combat.stage))){j.phase='on';j.t=0;}return;}
 if(j.phase==='end'){if(j.t>=jetDuration('beamEnd'))jet=null;return;}
 j.on+=dt;
 const turn=B.beamTurn*dt;if(keys.has('KeyW'))j.angle=Math.min(B.beamUp,j.angle+turn);else if(keys.has('KeyS'))j.angle=Math.max(-(onMast()?TYO3.mast.beamDown:B.beamDown),j.angle-turn);
 fireBeam(j,c);
 if(j.on>=(j.burst??0)){j.phase='end';j.t=0;j.len=0;combat.rangedCooldown=Math.max(combat.rangedCooldown,B.beamCooldown);}}
// Crystal-pink sparks crawling up off his plates while he charges, more of them the fuller the charge.
function beamSparks(c:number){const w=bodyWidth(),h=bodyHeight();if(particles.length>=C.particleCap||Math.random()>.25+.6*c)return;
 particles.push({x:player.x+w*(.25+Math.random()*.45),y:player.y+h*(.1+Math.random()*.25),vx:(Math.random()-.5)*30,vy:-(30+Math.random()*60),life:.25+Math.random()*.3,color:['#ffbedf','#f291ca','#d46fae'][Math.floor(Math.random()*3)],size:2});}
// The beam: a straight line out of the jaws (mouth point from the strip). It stops at the first building or the street; everything
// along it before that takes a damage tick every beamTick (it pierces). It leaves nothing behind.
function fireBeam(j:Jet,c:number){const s=scale(combat),g=Math.sqrt(s),w=bodyWidth(),h=bodyHeight(),[anim,t]=currentAnim();
 const top=onMast(),mast=top?mastTower():null,through=new Map<typeof buildings[number],[number,number]>();// ON THE SKYTREE (TYO card 7): through buildings, further
 const m=holdPoint(activeKaiju,anim,t,combat.stage,'mouth')??[58,-26],a=j.angle*Math.PI/180,R=Math.max(B.beamRange*g,offscreenReach())*(top?TYO3.mast.range:1),r=(B.beamWidth[0]+(B.beamWidth[1]-B.beamWidth[0])*c)*g/2;
 j.ox=player.x+w/2+player.face*m[0]*s;j.oy=player.y+h+C.spriteDrop+m[1]*s;j.dx=player.face*Math.cos(a);j.dy=-Math.sin(a);j.face=player.face;
 const full=R*Math.min(1,j.on/.08),pts:number[][]=[];let len=full,wall:typeof buildings[number]|null=null;j.stop=false;
 for(let d=0;d<=full;d+=8){const x=j.ox+j.dx*d,y=j.oy+j.dy*d;
  if(y>=groundAt(x)-2){len=d;j.stop=true;break;}
  pts.push([x,y]);if(top){for(const b of buildings)if(b!==mast&&!through.has(b)&&solid(b)&&b.hpNow>0&&circleHits(b,x,y,r))through.set(b,[x,y]);continue;}
  wall=buildings.find(b=>solid(b)&&b.hpNow>0&&circleHits(b,x,y,r))??null;if(wall){len=d;j.stop=true;break;}}
 j.len=len;
 const dmg=(B.beamDamage[0]+(B.beamDamage[1]-B.beamDamage[0])*c)*damageMultiplier(combat),kb=(B.beamKnockback[0]+(B.beamKnockback[1]-B.beamKnockback[0])*c)*(combat.superTime>0?B.superKnockback:1),dir=player.face;
 const inBeam=(q:{x:number,y:number,w:number,h:number})=>pts.some(([x,y])=>circleRect(x,y,r+4*g,q));
 if(anyDrones())for(const [x,y] of pts)killDrones(x,y,r+4*g);
 const tick=(o:object,f:()=>void)=>{if(time-(j.hits.get(o)??-9)<B.beamTick)return;j.hits.set(o,time);f();};
 const [ex,ey]=[j.ox+j.dx*len,j.oy+j.dy*len];
 if(wall){const b=wall;tick(b,()=>hit(b,dmg,false,dir,{x:ex,y:ey},true));}
 for(const [b,[hx,hy]] of through)tick(b,()=>{hit(b,dmg,false,dir,{x:hx,y:hy},true);tyo3Stats.beamThrough++;});
 for(const bl of balloons)if(balloonLive(bl)&&inBeam(balloonBox(bl)))popBalloon(bl);
 if(objective&&!objective.shattered&&inBeam(obox()))tick(objective,()=>hitObjective(dmg));
 if(rival&&!rival.dead&&inBeam(rival))tick(rival,()=>strikeRival(dmg,kb,dir));
 for(const gr of growths)if(gr.hp>0&&inBeam(gbox(gr)))tick(gr,()=>hitGrowth(gr,dmg));
 for(const u of military.units)if(u.hp>0&&inBeam(u))tick(u,()=>hitUnit(military,u,UNITS[u.type].air?dmg*B.beamAirMult:dmg,'player',kb,dir,false,'ranged'));
 for(const p of military.projectiles)if(!p.dead&&WEAPONS[p.weapon].interceptable&&inBeam({x:p.x-8,y:p.y-8,w:16,h:16}))intercept(military,p);
 // MechaKaiban's missiles (TYO card 6): the beam shoots them down.
 if(rival?.mk)for(const m of rival.mk.missiles)if(!m.dead&&inBeam({x:m.x-8,y:m.y-8,w:16,h:16})){m.dead=true;rival.mk.downed++;burst(m.x,m.y,'#ffb13b',12);}
 for(const v of vehicles)if(loose(v)&&!(v.calm>0)&&inBeam(vehicleBox(v)))tick(v,()=>puntVehicle(v,dmg*B.beamCarPush,dir));
 // Crystal sparks off wherever it hits.
 if(j.stop)for(let n=0;n<2&&particles.length<C.particleCap;n++)particles.push({x:ex+(Math.random()-.5)*10*g,y:ey+(Math.random()-.5)*8*g,vx:-j.dx*(40+Math.random()*100)+(Math.random()-.5)*90,vy:-(50+Math.random()*120)*g,life:.2+Math.random()*.3,color:['#ffbedf','#f291ca','#d46fae','#ffffff'][Math.floor(Math.random()*4)],size:2+Math.floor(Math.random()*2)});}
// A point `d` along the flame: straight out of the jaws until it meets the street, then washing along the street, hugging it.
// After a mirror (Versailles) the flame runs on in legs, each straight from where it left the glass; only the last leg can meet the street and wash along it.
function jetPoint(j:Jet,d:number,r:number):[number,number]{const L=j.legs;
 if(L&&L.length>1){let k=L.length-1;while(k>0&&d<L[k].d0)k--;if(k<L.length-1||d<j.bend){const l=L[k];return [l.x+l.dx*(d-l.d0),l.y+l.dy*(d-l.d0)];}}
 return d<j.bend?[j.ox+j.dx*d,j.oy+j.dy*d]:[j.bx+j.face*(d-j.bend),groundAt(j.bx)-r*.45];}
const JET_WASH=.6;
// The cone: circles marched out from the jaws (mouth point from the strip), widening with distance. Where it meets the street it washes
// along it (the rest of its reach cut to JET_WASH), so aiming down sweeps fire across the road. It stops at the first building it
// touches (that building burns); everything else inside it takes a damage tick every jetTick.
function breathe(j:Jet){const s=scale(combat),g=Math.sqrt(s),w=bodyWidth(),h=bodyHeight(),[anim,t]=currentAnim();
 const m=holdPoint(activeKaiju,anim,t,combat.stage,'mouth')??[58,-26],a=j.angle*Math.PI/180,[w0,w1]=B.jetWidth,R=B.jetRange*g;
 j.ox=player.x+w/2+player.face*m[0]*s;j.oy=player.y+h+C.spriteDrop+m[1]*s;j.dx=player.face*Math.cos(a);j.dy=-Math.sin(a);j.face=player.face;
 j.bend=j.dy>0?Math.max(0,(groundAt(j.ox)-4-j.oy)/j.dy):Infinity;j.bx=j.ox+j.dx*j.bend;
 const full=R*Math.min(1,j.on/.15);let max=full;if(max>j.bend)max=j.bend+(max-j.bend)*JET_WASH;
 const circles:number[][]=[];let len=max,wall:typeof buildings[number]|null=null;j.stop=false;j.legs=undefined;const mirrored:Mirror[]=[];
 for(let d=0;d<=max;d+=8){const r=(w0+(w1-w0)*Math.min(1,d/R))*g,[x,y]=jetPoint(j,d,r);
  circles.push([x,y,r]);wall=buildings.find(b=>solid(b)&&b.hpNow>0&&circleHits(b,x,y,r*.5))??null;
  // A mirror (Versailles) turns the cone instead of stopping it: where it touches a wall inside a live span, a new leg starts from the last point before the glass,
  // reflected off the face it met; the wash rule follows the new leg.
  if(wall&&mirrors.length&&d>=8&&d<j.bend&&(j.legs?.length??1)<=MIRROR.bounces){const p=nearestPart(wall,x,y),mx=Math.max(p.x,Math.min(x,p.x+p.w)),m=mirrors.find(q=>!q.shattered&&mx>=q.x0&&mx<=q.x1);if(m){
   const legs=j.legs??=[{d0:0,x:j.ox,y:j.oy,dx:j.dx,dy:j.dy}],l=legs[legs.length-1],[qx,qy]=jetPoint(j,d-8,r),[ndx,ndy]=reflectOff(p,qx,qy,l.dx,l.dy);
   legs.push({d0:d-8,x:qx,y:qy,dx:ndx,dy:ndy});j.bend=ndy>0?d-8+Math.max(0,(groundAt(qx)-4-qy)/ndy):Infinity;j.bx=qx+ndx*(j.bend-(d-8));j.face=Math.sign(ndx)||j.face;
   max=full>j.bend?j.bend+(full-j.bend)*JET_WASH:full;len=max;wall=null;if(!mirrored.includes(m))mirrored.push(m);mirrorStats.reflections++;mirrorStats.flame++;glintAt(qx,qy);continue;}}
  if(wall){len=d;j.stop=true;break;}}
 // Point-blank against a wall the flame still shows as a short splash on it.
 j.len=j.stop?Math.max(len,12*g):len;
 const dmg=B.jetDamage*damageMultiplier(combat),kb=B.jetKnockback*(combat.superTime>0?B.superKnockback:1),dir=player.face;
 const inCone=(r:{x:number,y:number,w:number,h:number})=>circles.some(([x,y,rr])=>circleRect(x,y,rr,r));
 if(anyDrones())for(const [x,y,rr] of circles)killDrones(x,y,rr);
 const tick=(o:object,f:()=>void)=>{if(time-(j.hits.get(o)??-9)<B.jetTick)return;j.hits.set(o,time);f();};
 for(const m of mirrored)tick(m,()=>wearMirror(m,dmg));
 if(wall){const b=wall,end=circles[circles.length-1];tick(b,()=>hit(b,dmg,false,dir,{x:end[0],y:end[1]},true));if(b.hpNow>0)ignite(b,b.base-end[1],end[0]);}
 if(j.bend<j.len)scorchStreet(j);
 for(const bl of balloons)if(balloonLive(bl)&&inCone(balloonBox(bl)))popBalloon(bl);
 if(objective&&!objective.shattered&&inCone(obox()))tick(objective,()=>hitObjective(dmg));
 if(rival&&!rival.dead&&inCone(rival))tick(rival,()=>strikeRival(dmg,kb,dir));
 for(const gr of growths)if(gr.hp>0&&inCone(gbox(gr)))tick(gr,()=>hitGrowth(gr,dmg));
 for(const u of military.units)if(u.hp>0&&inCone(u))tick(u,()=>hitUnit(military,u,UNITS[u.type].air?dmg*B.jetAirMult:dmg,'player',kb,dir,false,'ranged'));
 for(const p of military.projectiles)if(!p.dead&&WEAPONS[p.weapon].interceptable&&inCone({x:p.x-8,y:p.y-8,w:16,h:16}))intercept(military,p);
 if(!isBelial())for(const v of vehicles)if(BURNS.has(v.kind)&&inCone(vehicleBox(v)))igniteVehicle(v);
 for(const v of vehicles)if(loose(v)&&!(v.calm>0)&&inCone(vehicleBox(v)))tick(v,()=>puntVehicle(v,dmg*B.jetCarPush,dir));
 // Embers off the flame and a splash where it hits a wall or the street.
 const [tx,ty]=jetPoint(j,j.len,w1*g);
 for(let n=0;n<(j.stop||j.bend<j.len?3:1)&&particles.length<C.particleCap;n++)particles.push({x:tx+(Math.random()-.5)*12*g,y:ty+(Math.random()-.5)*10*g,vx:-j.dx*(30+Math.random()*90)+(Math.random()-.5)*80,vy:-(40+Math.random()*120)*g,life:.25+Math.random()*.35,color:['#ffd34d','#ff8a1f','#e8401a','#4a3a3a'][Math.floor(Math.random()*4)],size:2+Math.floor(Math.random()*3)});}
// Acid Vomit: the stream is traced as a ballistic arc out of the jaws (mouth point from the strip) at a launch speed set by the gland's
// pressure, so it lands nearer as the gland drains. The front grows out over the first moments of a spew. It passes through troops and
// aircraft (each takes a tick and gets corroded) and stops on the first building it meets (wall or roof: that building takes the tick
// and corrodes) or the street, where it splashes everything near the landing and leaves an acid puddle.
function spew(j:Jet,dt:number){const s=scale(combat),g=Math.sqrt(s),w=bodyWidth(),h=bodyHeight(),[anim,t]=currentAnim();
 const m=holdPoint(activeKaiju,anim,t,combat.stage,'mouth')??[58,-26],a=j.angle*Math.PI/180,[v0,v1]=B.vomitSpeed,v=(v0+(v1-v0)*jetFuel)*g,G=B.vomitGravity*g;
 j.ox=player.x+w/2+player.face*m[0]*s;j.oy=player.y+h+C.spriteDrop+m[1]*s;j.face=player.face;
 const vx=player.face*v*Math.cos(a),vy0=-v*Math.sin(a),flight=Math.min(4,j.on*2.2+.08),step=1/90,pts:number[][]=[[j.ox,j.oy]];
 const dmg=B.vomitDamage*damageMultiplier(combat),dir=player.face,through:object[]=[];
 const tick=(o:object,f:()=>void)=>{if(time-(j.hits.get(o)??-9)<B.vomitTick)return;j.hits.set(o,time);f();};
 let land:number[]|null=null,landOn:Spew['landOn']=null,wall:typeof buildings[number]|null=null,onIron=false,onBoat:Vehicle|null=null;
 // The arc runs from (sx, sy) with velocity (svx, svy) since t0: one segment, unless a mirror (Versailles' `mirrors`) reflects it, which starts a new one from the
 // last point before the glass with the velocity there reflected (angle in = angle out), at most MIRROR.bounces times.
 let sx=j.ox,sy=j.oy,svx=vx,svy=vy0,t0=0,px=j.ox,py=j.oy,bounces=0;const mirrored:Mirror[]=[];
 for(let tt=step;tt<=flight;tt+=step){const dt2=tt-t0,x=sx+svx*dt2,y=sy+svy*dt2+.5*G*dt2*dt2;
  if(x<0||x>worldWidth)break;
  if(y>=groundAt(x)-2){land=[x,groundAt(x)];landOn='street';pts.push([x,groundAt(x)-2]);break;}
  if(mirrors.length&&bounces<MIRROR.bounces){const at=mirrorAt(x,y);if(at){const [rx,ry]=reflectOff(at.p,px,py,svx,svy+G*(dt2-step));sx=px;sy=py;svx=rx;svy=ry;t0=tt;bounces++;
   if(!mirrored.includes(at.m))mirrored.push(at.m);mirrorStats.reflections++;mirrorStats.stream++;glintAt(px,py);continue;}}
  let part:HitPart|null=null;for(const b of buildings){part=solid(b)&&b.hpNow>0?partAt(b,x,y):null;if(part){wall=b;break;}}
  if(wall&&part){land=[x,y];landOn=part.solid&&y<=part.y+6?'roof':'building';pts.push([x,y]);break;}
  // A bateau-mouche's hull stops the stream (it would otherwise run on under the water) and the acid eats into it.
  if(rideables()){const bt=vehicles.find(v=>deckOk(v)&&x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h);if(bt){land=[x,y];landOn='building';onBoat=bt;pts.push([x,y]);break;}}
  // An iron target (the Grand Palais) stops the stream like a wall and corrodes.
  if(objective?.iron&&!objective.shattered&&!objective.ship){const o=obox();if(x>=o.x&&x<=o.x+o.w&&y>=o.y){land=[x,y];landOn='building';onIron=true;pts.push([x,y]);break;}}
  pts.push([x,y]);px=x;py=y;
  const p={x:x-5*g,y:y-5*g,w:10*g,h:10*g};
  for(const u of military.units)if(u.hp>0&&!through.includes(u)&&overlaps(p,u))through.push(u);
  if(rival&&!rival.dead&&!through.includes(rival)&&overlaps(p,rival))through.push(rival);
  for(const pr of military.projectiles)if(!pr.dead&&WEAPONS[pr.weapon].interceptable&&overlaps(p,{x:pr.x-8,y:pr.y-8,w:16,h:16}))intercept(military,pr);}
 j.len=pts.length;spewState={pts,land,landOn};
 for(const m of mirrored)tick(m,()=>wearMirror(m,dmg));
 if(anyDrones())for(let k=0;k<pts.length;k+=3)killDrones(pts[k][0],pts[k][1],12*g);
 for(const o of through){if(o===rival){corrode(o,dt);tick(o,()=>strikeRival(dmg,20,dir));continue;}
  const u=o as Unit;corrode(u,dt);tick(u,()=>hitUnit(military,u,UNITS[u.type].air?dmg*B.vomitAirMult:dmg,'player',20,dir,false,'ranged'));}
 if(wall&&land){const b=wall,at={x:land[0],y:land[1]};corrode(b,dt);tick(b,()=>acidly(()=>hit(b,dmg,false,dir,at,true)));}
 if(onBoat)acidBoat(onBoat,dt);
 if(onIron&&objective){corrode(objective,dt);tick(objective,()=>acidly(()=>hitObjective(dmg)));}
 if(landOn==='street'&&land){const r=B.vomitSplash*g,zone={x:land[0]-r,y:groundAt(land[0]-r)-r,w:r*2,h:r+2};
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!through.includes(u)&&overlaps(zone,u)){corrode(u,dt);tick(u,()=>hitUnit(military,u,dmg,'player',20,dir,false,'ranged'));}
  for(const v of vehicles)if(loose(v)&&!(v.calm>0)&&overlaps(zone,vehicleBox(v))){if(isBateau(v)){acidBoat(v,dt);continue;}tick(v,()=>puntVehicle(v,dmg*.3,dir));}
  for(const b of buildings)if(b.kind==='tiny'&&b.hpNow>0&&hitsBox(b,zone)){corrode(b,dt);tick(b,()=>acidly(()=>hit(b,dmg,false,dir,undefined,true)));}
  for(const gr of growths)if(gr.hp>0&&overlaps(zone,gbox(gr)))tick(gr,()=>hitGrowth(gr,dmg));
  if(objective&&!objective.shattered&&overlaps(zone,obox())){if(objective.iron)corrode(objective,dt);tick(objective,()=>acidly(()=>hitObjective(dmg)));}
  if(rival&&!rival.dead&&!through.includes(rival)&&overlaps(zone,rival)){corrode(rival,dt);tick(rival,()=>strikeRival(dmg,20,dir));}
  acidPuddle(land[0]);}
 // Spatter where it lands.
 if(land)for(let n=0;n<2&&particles.length<C.particleCap;n++)particles.push({x:land[0]+(Math.random()-.5)*8*g,y:land[1]-2,vx:-dir*(20+Math.random()*70)+(Math.random()-.5)*60,vy:-(50+Math.random()*120)*g,life:.25+Math.random()*.3,color:['#c8f03a','#9ccc2a','#e6ff8a','#5f7f16'][Math.floor(Math.random()*4)],size:2+Math.floor(Math.random()*3)});}
// The patch of street under the landing becomes (or stays) an acid puddle; past the cap the most dried-up one goes.
// Deluge puddles (`ult`) are Ultimate damage and keep their own cap; a stream landing on one keeps it a Deluge puddle.
function acidPuddle(x0:number,ult=false){const g=Math.sqrt(scale(combat)),cell=Math.round(B.vomitPuddleCell*g),x=Math.floor(x0/cell)*cell,p=pools.find(p=>p.acid&&p.x===x);
 if(p){p.life=p.max;return;}
 pools.push({x,w:cell,life:B.vomitPuddleSeconds,max:B.vomitPuddleSeconds,damage:B.vomitPuddleDamage*damageMultiplier(combat),hits:new Map(),acid:true,tick:B.vomitPuddleTick,size:g,ult});
 const mine=pools.filter(p=>p.acid&&!!p.ult===ult);if(mine.length>(ult?B.delugePuddleCap:B.vomitPuddleCap))pools.splice(pools.indexOf(mine.sort((p,q)=>p.life-q.life)[0]),1);}
// Corrosion runs down on its own: corrodeDamage x stacks every corrodeTick until it wears off (each contact refreshes it). Units fizz.
function tickCorrosion(dt:number){for(const [o,c] of corr){c.t-=dt;
  if(o===objective&&objective){if(c.t<=0||objective.shattered){corr.delete(o);continue;}
   if(time-c.tick>=B.corrodeTick){c.tick=time;acidly(()=>hitObjective(B.corrodeDamage*c.stacks*damageMultiplier(combat)));}
   if(particles.length<C.particleCap&&Math.random()<.12*c.stacks){const r=obox();particles.push({x:r.x+Math.random()*r.w,y:r.y+Math.random()*r.h,vx:(Math.random()-.5)*16,vy:-(15+Math.random()*35),life:.35+Math.random()*.3,color:Math.random()<.5?'#c8f03a':'#7fa61e',size:2});}
   continue;}
  const b=buildings.includes(o as typeof buildings[number])?o as typeof buildings[number]:null,u=b||o===rival?null:o as Unit;
  const dead=b?b.hpNow<=0||!!b.topple||b.lifted:o===rival?!rival||rival.dead:u!.hp<=0;
  if(c.t<=0||dead){corr.delete(o);continue;}
  if(time-c.tick>=B.corrodeTick){c.tick=time;const d=B.corrodeDamage*c.stacks*damageMultiplier(combat);
   if(b)acidly(()=>hit(b,d,c.ult,player.face,undefined,true));else if(o===rival)strikeRival(d,0,1,c.ult);else hitUnitBase(military,u!,d,'player',0,1,c.ult,c.ult?'ultimate':'ranged');}
  if(particles.length<C.particleCap&&Math.random()<.12*c.stacks){const r=b?hitParts(b)[Math.floor(Math.random()*hitParts(b).length)]:o===rival?rival!:u!;
   particles.push({x:r.x+Math.random()*r.w,y:r.y+Math.random()*r.h,vx:(Math.random()-.5)*16,vy:-(15+Math.random()*35),life:.35+Math.random()*.3,color:Math.random()<.5?'#c8f03a':'#7fa61e',size:2});}}}
// Fire patches along the stretch of street the flame is washing over: new cells catch, cells already burning are topped back up.
function scorchStreet(j:Jet){const g=Math.sqrt(scale(combat)),cell=Math.round(B.jetFireCell*g),a=j.bx,b=j.bx+j.face*(j.len-j.bend),dm=damageMultiplier(combat);
 for(let c=Math.floor(Math.min(a,b)/cell);c<=Math.floor(Math.max(a,b)/cell);c++){const x=c*cell,p=pools.find(p=>p.fire&&p.x===x);
  if(p){p.life=p.max;continue;}
  pools.push({x,w:cell,life:B.jetFireSeconds,max:B.jetFireSeconds,damage:B.jetFireDamage*dm,hits:new Map(),fire:true,tick:B.jetFireTick,size:g});
  const mine=pools.filter(p=>p.fire);if(mine.length>B.jetFireCap)pools.splice(pools.indexOf(mine.sort((p,q)=>p.life-q.life)[0]),1);}}
// Set the wall alight at the row the flame touches (or top that row back up), on the face toward him. Tilting the jet across a wall
// paints a track of fire up or down it, like the street. Oldest spots go out past jetWallCap, and past jetBurnCap burning buildings.
function ignite(b:typeof buildings[number],y:number,hx=b.x+b.w/2){const g=Math.sqrt(scale(combat)),cell=B.jetWallCell*g,side=player.face,row=Math.max(cell/2,Math.min(b.h-cell/2,(Math.floor(y/cell)+.5)*cell));
 const p=nearestPart(b,hx,b.base-row),x=side>0?p.x:p.x+p.w-7,o=burns.find(f=>f.b===b&&f.side===side&&Math.abs(f.y-row)<cell/2);
 if(o){o.t=B.jetBurnSeconds;return;}
 burns.push({b,x,y:row,t:B.jetBurnSeconds,size:g,side});
 const oldest=()=>burns.reduce((p,q)=>q.t<p.t?q:p);
 while(burns.length>B.jetWallCap)burns.splice(burns.indexOf(oldest()),1);
 while(new Set(burns.map(f=>f.b)).size>B.jetBurnCap){const b0=oldest().b;burns=burns.filter(f=>f.b!==b0);}}
// Afterburn: one slow tick per burning building (more spots don't stack damage), stopping at 1 HP (it softens a building, it never
// brings one down), and no spreading to neighbours.
function tickBurns(dt:number){for(const f of burns){f.t-=dt;const b=f.b;if(b.hpNow<=0||b.topple||b.lifted){f.t=0;continue;}
  if(time-(burnHits.get(b)??-9)>=B.jetBurnTick){burnHits.set(b,time);const d=Math.min(B.jetBurnDamage*damageMultiplier(combat),b.hpNow-1);if(d>0)hit(b,d,false,player.face,undefined,true);}
  if(particles.length<C.particleCap&&Math.random()<.25)particles.push({x:f.x+(Math.random()-.5)*14,y:f.b.base-f.y-Math.random()*8,vx:(Math.random()-.5)*20,vy:-(40+Math.random()*60),life:.3+Math.random()*.4,color:['#ffd34d','#ff8a1f','#e8401a','#4a3a3a'][Math.floor(Math.random()*4)],size:2+Math.floor(Math.random()*3)});}
 burns=burns.filter(f=>f.t>0);}
function launchTremor(){if(!tremor)return;const dir=tremor.dir;tremor=null;if(combat.dead)return;
 const w=bodyWidth(),grow=Math.sqrt(scale(combat)),x=player.x+w/2+dir*w*.42,life=B.tremorRange*grow/B.tremorSpeed;
 waves.push({x,vx:dir*B.tremorSpeed,life,max:life,damage:B.tremorDamage*damageMultiplier(combat),hits:new Set(),ult:false,size:B.tremorSize*grow,knockback:B.tremorKnockback*(combat.superTime>0?B.superKnockback:1)});
 shake=Math.max(shake,3+grow);burst(x,groundAt(x)-6,'#c9a77c',10);spawnChunks(x,groundAt(x)-10,dir,'#8d7a66',3);}
// Debris Shotgun: a fan from flat-and-fast to high-and-lobbed, flung from the tusks low in front of the body.
// Venom Bomb: the bomb leaves the stinger tip (the throw strip's `mouth` on its impact frame) in a forward arc, faster and bigger the
// longer it brewed; W lobs it higher.
function launchSpit(){if(!spit)return;const {dir,charge}=spit;spit=null;if(combat.dead)return;
 const s=scale(combat),g=Math.sqrt(s),w=bodyWidth(),h=bodyHeight(),m=holdPoint(activeKaiju,'spitThrow',animImpact(activeKaiju,'spitThrow',combat.stage),combat.stage,'mouth')??[28,-118];
 const x=player.x+w/2+dir*m[0]*s,y=player.y+h+C.spriteDrop+m[1]*s,a=(MV.bombAngle+(keys.has('KeyW')?MV.bombLob:0))*Math.PI/180,v=MV.bombSpeed*(.6+.4*charge)*g,[z0,z1]=MV.bombSize;
 globs.push({x,y,vx:dir*Math.cos(a)*v,vy:-Math.sin(a)*v,grav:MV.bombGravity*g,life:4,damage:MV.bombDamage*(.5+.5*charge)*damageMultiplier(combat),size:(z0+(z1-z0)*charge)*g,venom:Math.max(.001,charge)});
 burst(x,y,'#c04bff',6);}
// The bomb bursts into a poison cloud (and, on or near the street, a venom puddle).
function burstVenom(x:number,y:number,charge:number,dir:number){const g=Math.sqrt(scale(combat)),[r0,r1]=MV.cloudRadius;
 clouds.push({x,y:Math.min(y,groundAt(x)-20),r:(r0+(r1-r0)*charge)*g,life:MV.cloudSeconds,max:MV.cloudSeconds,vx:dir*MV.cloudDrift});if(clouds.length>MV.cloudMax)clouds.shift();
 if(y>=groundAt(x)-30){addPool(x,MV.spitPool*g*(.7+.6*charge),MV.spitPoolDamage*damageMultiplier(combat),false,MV.spitPoolSeconds,false);pools[pools.length-1].venom=true;}
 burst(x,y,'#c04bff',14);burst(x,y,'#f0b8ff',6);shake=Math.max(shake,2+charge*2);}
// Poison clouds drift and swell, and poison every troop (aircraft too) and the rival inside them.
function tickClouds(dt:number){for(const c of clouds){c.life-=dt;c.x+=c.vx*dt;const r=c.r*(1+MV.cloudGrow*(1-c.life/c.max));
  for(const u of military.units)if(u.hp>0&&circleRect(c.x,c.y,r,u))poisonTarget(u);if(rival&&!rival.dead&&circleRect(c.x,c.y,r,rival))poisonTarget(rival);}
 clouds=clouds.filter(c=>c.life>0);}
// Sargathoth's Tangled status and Kelp Snares (docs/SARGATHOTH_KIT.md). `tangle(target,seconds?)` is the whole API: it pins a troop (its `tangle` field, ticked in
// tickMilitary), a vehicle, the rival or a building (the `tangled` map: seconds left). `isTangled(o)` asks. Snares are the ground hazard: the first troop, driving
// vehicle or rival to touch a resting one is tangled and the snare is spent. A `hostile` snare (the boss's) catches the player instead.
// A `neutral` snare (Sydney's bloom, card 2) is nobody's: it catches the first troop, driving car, rival or kaiju to step in.
type Snare={x:number,w:number,life:number,state:'rest'|'wrap'|'spent',t:number,hostile?:boolean,neutral?:boolean};
let snares:Snare[]=[],playerSnared=0;const tangled=new Map<object,number>();
const isBuilding=(o:object)=>buildings.includes(o as typeof buildings[number]);
const isTroop=(o:object)=>(military.units as object[]).includes(o);
function isTangled(o:object){return isTroop(o)?((o as {tangle?:number}).tangle??0)>0:(tangled.get(o)??0)>0;}
function tangle(o:object,seconds=isBuilding(o)?SARG.tangleBuildingSeconds:SARG.tangleSeconds){
 if(isTroop(o)){const u=o as {tangle?:number};u.tangle=Math.max(u.tangle??0,seconds);}else tangled.set(o,Math.max(tangled.get(o)??0,seconds));}
const meleeVuln=(o:object)=>activeKaiju==='Sargathoth'&&isTangled(o)&&!isBuilding(o)?1+SARG.tangleMeleeVuln:1;
// `mode`: false (his own, the player's), true or 'hostile' (the boss's: catches the player), 'neutral' (the bloom's: catches anything, BLOOM.cap of its own,
// lying `life` s, forever by default). Each kind keeps its own cap, oldest removed first.
function placeSnare(x:number,mode:boolean|'hostile'|'neutral'=false,life?:number){const neutral=mode==='neutral';
 snares.push({x:x-SARG.snareW/2,w:SARG.snareW,life:life??(neutral?Infinity:SARG.snareSeconds),state:'rest',t:0,hostile:mode===true||mode==='hostile',...(neutral?{neutral:true}:{})});
 for(const cap=neutral?BLOOM.cap:SARG.snareCap;;){const own=snares.filter(q=>!!q.neutral===neutral);if(own.length<=cap)break;snares.splice(snares.indexOf(own[0]),1);}}
// Pinned cars stop dead; any driving car behind one in its lane (within snareJamGap, chaining) stalls too.
function jammedCars(){const stuck=new Set<Vehicle>();
 for(const v of vehicles)if(v.state==='driving'&&isTangled(v))stuck.add(v);
 if(!stuck.size)return stuck;
 for(let more=true;more;){more=false;for(const v of vehicles){if(stuck.has(v)||v.state!=='driving')continue;
  for(const s of stuck)if(s.lane===v.lane&&s.dir===v.dir&&(s.x-v.x)*v.dir>0&&(s.x-v.x)*v.dir-v.w<SARG.snareJamGap){stuck.add(v);more=true;break;}}}
 return stuck;}
function tickSnares(dt:number){
 for(const [o,t] of tangled){const left=t-dt;if(left<=0)tangled.delete(o);else tangled.set(o,left);}
 if(playerSnared>0)playerSnared=Math.max(0,playerSnared-dt);
 for(const sn of snares){
  if(sn.state==='spent'){sn.life-=dt;continue;}
  if(sn.state==='wrap'){sn.t+=dt;if(sn.t>=SARG.snareWrapSeconds){sn.state='spent';sn.life=SARG.snareSpentSeconds;}continue;}
  sn.life-=dt;if(sn.life<=0)continue;
  const zone={x:sn.x,y:groundAt(sn.x+sn.w/2)-18,w:sn.w,h:20};let prey:object|null=null;
  if(sn.hostile){if(player.grounded&&playerSnared<=0&&overlaps(zone,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()})){prey=player;playerSnared=SARG.snarePlayerSeconds;}}
  else{
   for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&!isTangled(u)&&overlaps(zone,u)){prey=u;break;}
   if(!prey)for(const v of vehicles)if(v.state==='driving'&&!isTangled(v)&&overlaps(zone,vehicleBox(v))){prey=v;break;}
   if(!prey&&rival&&!rival.dead&&!isTangled(rival)&&overlaps(zone,rival))prey=rival;
   // A neutral snare (the bloom's) takes the kaiju too, on the ground and not already held: it jumps free (Space) or mashes out like a boss snare.
   if(!prey&&sn.neutral&&player.grounded&&playerSnared<=0&&!drainDive&&overlaps(zone,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()})){prey=player;playerSnared=SARG.snarePlayerSeconds;}
   if(prey&&prey!==player)tangle(prey);
   if(prey&&sn.neutral)bloomCaught[prey===player?'kaiju':prey===rival?'rival':isTroop(prey)?'units':'cars']++;}
  if(prey){sn.state='wrap';sn.t=0;}}
 snares=snares.filter(sn=>sn.state==='rest'?sn.life>0:sn.state==='spent'?sn.life>0:true);}
function snareMash(){if(playerSnared>0)playerSnared=Math.max(0,playerSnared-SARG.snareMash);}
// ---- Sydney: the bloom (card 2; docs/SYD_REWORK.md, BLOOM in src/config.ts). No `bloom` on the level runs none of it (withering aside: it also spends a boss's snares). ----
// `bloomState` 1 fouling, 2 snares, 3 ashore, 4 the tide. The hazard snares are Kelp Snares in the neutral mode (placeSnare(x,'neutral')).
let bloomState=0,bloomOn=false,bloomTurned=0,bloomRise=0,bloomWait=Infinity,bloomRipples:{x:number,t:number}[]=[],bloomCaught={units:0,cars:0,rival:0,kaiju:0},bloomWithered=0,bloomSpread=0,
 bloomMoodKey:Mood|null=null,bloomMoodState=0,bloomMoodOut:Mood|null=null;
function setupBloom(){bloomState=block.bloom??0;bloomOn=block.bloomOn==='target';bloomTurned=0;bloomRise=0;bloomRipples=[];bloomCaught={units:0,cars:0,rival:0,kaiju:0};bloomWithered=0;bloomSpread=0;
 bloomWait=block.snaresAuto?BLOOM.autoFirst:Infinity;if(bloomState>=2)for(const x of block.snares??[])placeSnare(x,'neutral');if(bloomState>=4)raiseTide(BLOOM.rise);}
function setBloom(state:number,o:{on?:boolean}={}){bloomState=Math.max(0,Math.min(4,Math.round(state)));bloomOn=!!o.on;if(bloomState>=4&&bloomRise<=0)raiseTide(BLOOM.rise);}
// Snares a poison cloud, acid, fire or a beam can wither: the bloom's and a boss's, never the player's own.
const witherable=()=>snares.some(q=>q.state==='rest'&&(q.neutral||q.hostile));
function witherSnares(x:number,y:number,r:number){for(const q of snares){if(q.state!=='rest'||!(q.neutral||q.hostile))continue;const gy=groundAt(q.x+q.w/2);
  if(!circleRect(x,y,r,{x:q.x,y:gy-18,w:q.w,h:20}))continue;q.state='spent';q.life=SARG.snareSpentSeconds;bloomWithered++;
  for(let n=0;n<6&&particles.length<C.particleCap;n++)particles.push({x:q.x+Math.random()*q.w,y:gy-6,vx:(Math.random()-.5)*30,vy:-20-Math.random()*30,life:.5,color:Math.random()<.5?'#6a6a3a':'#2f3a1e',size:2});}}
// Raise every water band by dy px (the tide), keeping count so a fresh level starts from the authored surface (setTerrain copies it).
function raiseTide(dy:number){for(const sp of waterSpans())sp[2]-=dy;bloomRise+=dy;}
// Where the next snare washes up: just past the dry end of the water band nearest the kaiju, else somewhere in view; clear of the kaiju and other snares.
function bloomSite():number|null{const px=player.x+bodyWidth()/2,ok=(x:number)=>x>60&&x<worldWidth-60&&!submerged(x)&&!pitAt(x)&&Math.abs(x-px)>BLOOM.clear&&
  !snares.some(q=>Math.abs(q.x+q.w/2-x)<BLOOM.apart)&&!bloomRipples.some(r=>Math.abs(r.x-x)<BLOOM.apart);
 const ends=waterSpans().flatMap(([a,z])=>[[a,-1],[z,1]] as [number,number][]).sort((p,q)=>Math.abs(p[0]-px)-Math.abs(q[0]-px));
 // Kelp-wrapped buildings in view (Sydney card 6) are where it washes up first: by one, KELP.spread of the time.
 const kel=buildings.filter(b=>b.kelp&&b.hpNow>0&&b.x+b.w>camera&&b.x<camera+viewW());if(kel.length&&Math.random()<KELP.spread)for(let k=0;k<6;k++){const b=kel[Math.floor(Math.random()*kel.length)],x=Math.random()<.5?b.x-KELP.pad:b.x+b.w+KELP.pad;if(ok(x))return x;}
 for(let k=0;k<12;k++){const [e,dir]=ends.length?ends[Math.min(ends.length-1,k%2?1:0)]:[0,0];
  const x=ends.length?e+dir*(BLOOM.gap[0]+Math.random()*(BLOOM.gap[1]-BLOOM.gap[0])):camera+BLOOM.edge+Math.random()*Math.max(0,viewW()-2*BLOOM.edge);if(ok(x))return x;}
 // Both shores taken: somewhere in view.
 if(ends.length)for(let k=0;k<12;k++){const x=camera+BLOOM.edge+Math.random()*Math.max(0,viewW()-2*BLOOM.edge);if(ok(x))return x;}
 return null;}
function tickBloom(dt:number){
 // Withering (any level: a boss's snares wither too): poison clouds, pools on the street and burning buildings spend the snares they touch.
 if(witherable()){for(const c of clouds)witherSnares(c.x,c.y,c.r*(1+MV.cloudGrow*(1-c.life/c.max)));
  for(const q of snares){if(q.state!=='rest'||!(q.neutral||q.hostile))continue;const a=q.x,z=q.x+q.w;
   if(pools.some(p=>p.life>0&&p.x<z&&p.x+p.w>a)||[...blazes.keys()].some(o=>{const b=o as {x:number,w:number};return buildings.includes(o as typeof buildings[number])&&b.x-BLOOM.fireReach<z&&b.x+b.w+BLOOM.fireReach>a;}))
    witherSnares(q.x+q.w/2,groundAt(q.x+q.w/2)-8,1);}}
 if(!bloomState)return;
 // The tide: a level at 3 with `bloomOn:'target'` goes to 4 when its stronghold target falls (once).
 if(bloomOn&&bloomState===3&&objective?.shattered){bloomState=4;bloomTurned++;const T=BLOOM.turn;shake=Math.max(shake,T.shake);announce({label:T.banner,side:0,life:T.bannerSeconds});action=T.banner;actionTime=T.bannerSeconds;}
 if(bloomState>=4&&bloomRise<BLOOM.rise)raiseTide(Math.min(BLOOM.rise-bloomRise,BLOOM.rise/BLOOM.riseSeconds*dt));
 // Spread: a ripple, then a snare where it was. Pending ripples count toward the cap.
 for(const r of bloomRipples){r.t-=dt;if(r.t<=0){placeSnare(r.x,'neutral',BLOOM.autoLife);bloomSpread++;}}bloomRipples=bloomRipples.filter(r=>r.t>0);
 if(!block.snaresAuto||bloomState<2)return;bloomWait-=dt*(bloomState>=4?2:1);if(bloomWait>0)return;bloomWait=BLOOM.autoEvery;
 if(snares.filter(q=>q.neutral&&q.state==='rest').length+bloomRipples.length>=BLOOM.cap)return;const x=bloomSite();if(x!==null)bloomRipples.push({x,t:BLOOM.ripple});}
// States 3 and 4 haze the mood sea-green (BLOOM.tint), cached per source mood and state like the swarm's. Nothing below 3.
function bloomMood(m:Mood):Mood{if(bloomState<3)return m;if(bloomMoodKey===m&&bloomMoodState===bloomState&&bloomMoodOut)return bloomMoodOut;
 const t=BLOOM.tint[bloomState-3],mx=(a:string,b:string)=>hexOk(a)?mixHex(a,b,t.k):b;bloomMoodKey=m;bloomMoodState=bloomState;
 return bloomMoodOut={...m,top:mx(m.top,t.top),bottom:mx(m.bottom,t.bottom),far:mx(m.far,t.far),mid:mx(m.mid,t.mid),near:mx(m.near,t.near),sun:mx(m.sun,t.sun)};}
// The fouled water: a green layer over each band, kelp mats drifting on it and kelp hanging off the band's ends (its piles and walls). Then the ripples.
function drawBloom(){if(!bloomState)return;const vw=viewW(),deep=540+C.ground/zoom;
 for(const [a,z,y] of waterSpans()){const x0=Math.max(-8,a-camera),x1=Math.min(vw+108,z-camera);if(x1<x0)continue;
  ctx.globalAlpha=BLOOM.water[bloomState-1];rect(x0,y,x1-x0,deep-y,BLOOM.green);ctx.globalAlpha=1;
  const n=Math.max(1,Math.round((z-a)/1000*BLOOM.mats*bloomState/2));for(let i=0;i<n;i++){const mx=a+((i+.5)/n*(z-a)+time*6*(i%2?1:-1)+(z-a)*4)%(z-a)-camera;if(mx<-60||mx>vw+60)continue;
   rect(mx,y-1,34,3,'#3f6b2a');rect(mx+6,y-3,10,2,'#4f8a35');rect(mx+20,y-2,8,2,'#6aa545');}
  for(const [e,d] of [[a,1],[z,-1]] as [number,number][]){const ex=e-camera;if(ex<-40||ex>vw+40)continue;for(let k=0;k<4;k++){const len=14+((k*7+e)%5)*6+bloomState*4,sw=Math.sin(time*1.5+k)*2;
   rect(ex+d*(4+k*5)+sw,y-6,3,len,k%2?'#2f5a22':'#4f8a35');}}}
 for(const r of bloomRipples){const x=r.x-camera,gy=groundAt(r.x),k=1-r.t/BLOOM.ripple;if(x<-60||x>vw+60)continue;ctx.globalAlpha=.7*(1-k*.5);ctx.strokeStyle='#6aa545';ctx.lineWidth=2;
  for(const rr of [.5,1])ctx.strokeRect(x-SARG.snareW*rr*k/2,gy-4-3*rr*k,SARG.snareW*rr*k,4+3*rr*k);ctx.globalAlpha=1;}}
function bloomDebug(){return {bloomState,bloomTurned,bloomRise,bloomWithered,bloomSpread,bloomCaught:{...bloomCaught},ripples:bloomRipples.map(r=>({...r})),
 neutral:snares.filter(q=>q.neutral).map(q=>({x:q.x+q.w/2,state:q.state,life:q.life})),surfaces:waterSpans().map(sp=>sp[2])};}
// ---- Sydney Act 1 (SYD rework card 3; docs/SYD_REWORK.md, WHARF/NEST/HANGER in src/config.ts). A level without `wharves`, `nests` or `hangers` runs none of it. ----
// Wharves are the level's bridge spans (the level builder lays them), drawn as the pier; a slam or a heavy landing drops one. Nests crack into ants that crawl
// at the nearest troop or car (and at a kaiju that isn't Myrmex). Hangers hold the Harbour Bridge's deck: break both at a span's ends and it falls.
type Nest={x:number,state:'live'|'cracked',t:number};
type Ant={x:number,y:number,vx:number,life:number,bite:number,target:any,seed:number};
type Hanger={x:number,hp:number,alive:boolean};
let nests:Nest[]=[],ants:Ant[]=[],hangers:Hanger[]=[],antBites={units:0,cars:0,kaiju:0},antWear=new WeakMap<object,number>(),wharfDrops=0,hangerCuts=0;
function setupSyd1(){nests=(block.nests??[]).map(x=>({x,state:'live',t:0}));ants=[];antBites={units:0,cars:0,kaiju:0};antWear=new WeakMap();wharfDrops=0;hangerCuts=0;
 hangers=(block.hangers??[]).map(x=>({x,hp:HANGER.hp,alive:true}));}
// The arch (after the level's slopes are laid): two girder ramps from the end hangers up to the crown, over the deck. Feet stand clear of the deck so walking along it never climbs the arch.
 function setupArch(){if(hangers.length>=2&&spans.length){const A=HANGER.arch,y=spans[0].y,a=hangers[0].x,z=hangers[hangers.length-1].x,m=(a+z)/2,n=A.segments,yAt=(x:number)=>y-A.foot-(A.rise-A.foot)*(1-((x-m)/(m-a))**2);
  for(let k=0;k<n;k++){const p=a+(m-a)*k/n,q=a+(m-a)*(k+1)/n;slopes.push({x0:p,y0:yAt(p),x1:q,y1:yAt(q),look:'arch',lift:0,hp:Infinity,max:Infinity,alive:true,fall:0});
   const p2=z-(z-m)*(k+1)/n,q2=z-(z-m)*k/n;slopes.push({x0:p2,y0:yAt(p2),x1:q2,y1:yAt(q2),look:'arch',lift:0,hp:Infinity,max:Infinity,alive:true,fall:0});}}}
const wharfSpan=(s:Span)=>!!block.wharves&&spans.includes(s);
// The top of the arch at x (the crystal's floor on the bridge), or null off the arch.
function archTopAt(x:number){let y:number|null=null;for(const s of slopes)if(s.look==='arch'&&x>=s.x0&&x<=s.x1){const v=slopeY(s,x);y=y===null?v:Math.min(y,v);}return y;}
// Where a growth stands: the big crystal on a bridge with an arch sits on the arch; everything else on the ground.
function growthFloor(g:{x:number,big?:boolean}){if(g.big&&hangers.length)return archTopAt(g.x)??groundAt(g.x);
 // HK card 6: a formation grown through a barge (a wharf deck over the harbour) stands on its deck while the deck holds.
 if(g.big&&block.wharves&&block.ferries){const sp=spans.find(s=>s.alive&&g.x>=s.x0&&g.x<s.x1);if(sp)return sp.y;}return groundAt(g.x);}
// A slam or heavy landing on a wharf: the span under the feet goes at once.
function wharfSlam(x0:number,x1:number,feet:number){if(!block.wharves)return;for(const s of spans)if(s.alive&&Math.abs(s.y-feet)<8&&s.x0<x1&&s.x1>x0)hitSpan(s,s.hp,false,(Math.max(s.x0,x0)+Math.min(s.x1,x1))/2);}
function hangerBox(g:Hanger){const top=archTopAt(g.x)??(spans[0]?.y??C.ground)-HANGER.arch.rise,y=spans[0]?.y??C.ground;return {x:g.x-HANGER.w/2,y:top,w:HANGER.w,h:Math.max(10,y-top)};}
function hitHanger(g:Hanger,damage:number){if(!g.alive||damage<=0)return;g.hp-=damage;sparks(g.x,player.y+bodyHeight()*.4,player.face,3,'#fff0c9');
 if(g.hp>0)return;g.alive=false;hangerCuts++;award(HANGER.points);heatUp(6);shake=Math.max(shake,5);action='HANGER CUT';actionTime=1.2;
 // A span whose hangers are both gone drops (with its traffic and any train on it).
 const dead=(x:number)=>hangers.some(h=>!h.alive&&Math.abs(h.x-x)<2);
 for(const s of spans)if(s.alive&&dead(s.x0)&&dead(s.x1)){for(const t of trains)if(!t.crashed&&t.x+60>s.x0&&t.x-60<s.x1)hitTrain(t,1e9);
  for(const v of vehicles)if(v.state==='driving'&&v.x+v.w/2>=s.x0&&v.x+v.w/2<s.x1)launch(v,0,-30,0);hitSpan(s,1e9,false);}}
function crackNest(n:Nest){if(n.state!=='live')return;n.state='cracked';n.t=0;award(NEST.points);shake=Math.max(shake,4);burst(n.x,groundAt(n.x)-NEST.h/2,'#b89a6a',12);
 for(let k=0;k<NEST.ants;k++)ants.push({x:n.x+(Math.random()-.5)*NEST.w,y:groundAt(n.x),vx:0,life:NEST.life*(.8+Math.random()*.4),bite:.3+Math.random()*.5,target:null,seed:Math.random()*100});
 action=activeKaiju==='Myrmex'?'THE NEST KNOWS YOU':'BULL ANTS';actionTime=1.4;}
const nestBox=(n:Nest)=>({x:n.x-NEST.w/2,y:groundAt(n.x)-NEST.h,w:NEST.w,h:NEST.h});
// Anything hitting a zone: hangers and nests in it.
function strikeSyd1(zone:{x:number,y:number,w:number,h:number},damage:number){for(const g of hangers)if(g.alive&&overlaps(zone,hangerBox(g)))hitHanger(g,damage);for(const n of nests)if(n.state==='live'&&overlaps(zone,nestBox(n)))crackNest(n);}
function crackNestsNear(x:number,r=NEST.crackReach){for(const n of nests)if(n.state==='live'&&Math.abs(n.x-x)<r+NEST.w/2)crackNest(n);}
// Acid and fire kill ants, unless they are Myrmex's own kind.
function killAnts(x:number,y:number,r:number){if(activeKaiju==='Myrmex'||!ants.length)return;for(const a of ants)if((a.x-x)**2+(a.y-y)**2<r*r)a.life=0;}
const antMate=()=>activeKaiju==='Myrmex';
function antTarget(a:Ant){let best:any=null,bd=NEST.aggro;const see=(o:any,x:number)=>{const d=Math.abs(x-a.x);if(d<bd){bd=d;best=o;}};
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type))see(u,u.x+u.w/2);
 for(const v of vehicles)if(CIVIL_CARS.has(v.kind)&&(v.state==='parked'||v.state==='driving'))see(v,v.x+v.w/2);
 if(!antMate()&&!combat.dead&&!drainDive&&player.grounded)see(KAIJU_T,player.x+bodyWidth()/2);return best;}
function antAlive(o:any){return !!o&&(o===KAIJU_T?!combat.dead&&!antMate():isCar(o)?o.state==='parked'||o.state==='driving':o.hp>0);}
function tickSyd1(dt:number){if(!ants.length)return;
 for(const a of ants){a.life-=dt;a.bite-=dt;if(!antAlive(a.target)||Math.random()<dt*.5)a.target=antTarget(a);
  const t=a.target,tx=t===KAIJU_T?player.x+bodyWidth()/2:t?t.x+t.w/2:a.x+Math.sin(time*.7+a.seed)*80,dx=tx-a.x;
  a.vx+=((Math.abs(dx)>4?Math.sign(dx):0)*NEST.speed-a.vx)*Math.min(1,dt*6);a.x=Math.max(0,Math.min(worldWidth,a.x+a.vx*dt));a.y=groundAt(a.x);
  if(submerged(a.x)){a.life=0;continue;}
  if(t&&Math.abs(dx)<(t===KAIJU_T?bodyWidth()/2:t.w/2)+4&&a.bite<=0){a.bite=NEST.bite*(.8+Math.random()*.4);const dir=Math.sign(a.vx)||1;
   if(t===KAIJU_T){if(receiveHit(combat,NEST.kaiju,'environment',0,dir)>0)hurtFlash=Math.max(hurtFlash,MF.hurtFlash*.3);antBites.kaiju++;}
   else if(isCar(t)){const w=(antWear.get(t)??0)+NEST.car;antWear.set(t,w);if(t.panic===0)t.panic=1;if(w>=NEST.carHP)flattenVehicle(t,false);antBites.cars++;}
   else{hitUnit(military,t,NEST.unit,'player',2,dir,true,'blast');antBites.units++;}}}
 ants=ants.filter(a=>a.life>0);}
function drawSyd1(){
 // Hangers: steel rods from the arch to the deck; a cut one hangs as a stub from the arch.
 if(hangers.length&&spans.length){ctx.strokeStyle='#5d6668';for(const g of hangers){const x=g.x-camera;if(x<-20||x>viewW()+20)continue;const b=hangerBox(g);
  ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,b.y);ctx.lineTo(x,g.alive?b.y+b.h:b.y+b.h*.3);ctx.stroke();if(g.alive&&g.hp<HANGER.hp)rect(x-2,b.y+b.h*.5,4,4,'#c96a2a');}ctx.lineWidth=1;}
 for(const n of nests){const x=n.x-camera;if(x<-60||x>viewW()+60)continue;const gy=groundAt(n.x),w=NEST.w,h=NEST.h;
  if(n.state==='live'){ctx.fillStyle='#a8865a';ctx.beginPath();ctx.ellipse(x,gy,w/2,h,0,Math.PI,0);ctx.fill();ctx.fillStyle='#8a6a42';ctx.beginPath();ctx.ellipse(x,gy,w/3,h*.6,0,Math.PI,0);ctx.fill();rect(x-3,gy-h+3,6,4,'#2b1d12');
   for(let k=0;k<3;k++){const ax=x+Math.sin(time*3+k*2.1)*w*.4;rect(ax,gy-2-Math.abs(Math.cos(time*4+k))*h*.5,3,2,'#6b1d14');}}
  else{poly([[x-w/2,gy],[x-w*.3,gy-h*.4],[x-w*.1,gy-h*.2],[x+w*.15,gy-h*.5],[x+w/2,gy]],'#8a6a42');rect(x-4,gy-4,8,4,'#2b1d12');}}
 // An ant: a red-black bull ant about a kaiju's toe long (gaster, waist, head and jaws, six legs ticking as it runs) so a stream reads at any zoom.
 for(const a of ants){const x=a.x-camera;if(x<-20||x>viewW()+20)continue;const d=a.vx>=0?1:-1,leg=Math.sin(time*30+a.seed)>0?1:-1,y=a.y;
  ctx.fillStyle='#3a0c08';ctx.beginPath();ctx.ellipse(x-d*5,y-6,6,4,0,0,Math.PI*2);ctx.fill();rect(x-2,y-7,4,3,'#5a140c');ctx.fillStyle='#8a2414';ctx.beginPath();ctx.ellipse(x+d*5,y-7,4,3.4,0,0,Math.PI*2);ctx.fill();
  rect(x+d*9-(d<0?3:0),y-8,3,2,'#c8a040');ctx.strokeStyle='#1a0604';ctx.lineWidth=1;ctx.beginPath();for(const k of [-4,0,4]){ctx.moveTo(x+k,y-5);ctx.lineTo(x+k+leg*3,y);}ctx.stroke();}}
function syd1Debug(){return {syd1:{wharfDrops,hangerCuts,nests:nests.map(n=>({x:n.x,state:n.state})),ants:ants.length,antList:ants.map(a=>({x:a.x,target:a.target===KAIJU_T?'kaiju':a.target?(a.target.type??a.target.kind):null})),antBites:{...antBites},
 hangers:hangers.map(g=>({x:g.x,hp:g.hp,alive:g.alive})),wharves:block.wharves?spans.map(s=>({x0:s.x0,x1:s.x1,y:s.y,alive:s.alive,hp:s.hp})):[],arch:slopes.filter(s=>s.look==='arch').length,crystalY:growths.filter(g=>g.big).map(g=>growthFloor(g))}};}
// ---- Sydney Act 2 (SYD rework card 4; docs/SYD_REWORK.md, THERMAL/TRAM/BATS in src/config.ts). A level without `thermals`, `tram` or `bats` runs none of it. ----
// Thermals lift a gliding Myrmex (and give anyone else a hop); George Street's trams run a line with stops, letting soldiers out, until one is derailed into a
// runaway; Hyde Park's flying foxes erupt from the figs into a cloud that drifts with the wind and blinds the troops and aircraft in it.
type Colony={x:number,w:number,state:'roost'|'out',why:string};
type BatCloud={x:number,y:number,w:number,t:number,seed:number};
type Rail={stop:number,wait:number,line:[number,number],stops:number[],troops:number};
let syd2Time=0,thermalRiding=false,thermalRises=0,lightRail=new Map<Vehicle,Rail>(),tramsDerailed=0,tramTroops=0,colonies:Colony[]=[],batClouds:BatCloud[]=[],batsBlinded=0,duskOut=0;
const railTram=(v:Vehicle)=>lightRail.has(v);
// A derailed tram is heavy enough to go through a building (damaging it) rather than stop at it, `plows` times less one.
let runTrams=new Set<Vehicle>();
function setupSyd2(){syd2Time=0;runTrams=new Set();thermalRiding=false;thermalRises=0;lightRail=new Map();tramsDerailed=0;tramTroops=0;batClouds=[];batsBlinded=0;duskOut=0;
 colonies=(block.bats??[]).map(([x,w])=>({x,w,state:'roost',why:''}));
 if(block.tram){const line:[number,number]=block.tramLine??[200,worldWidth-200],n=TRAM.stops,stops=Array.from({length:n},(_,i)=>Math.round(line[0]+(line[1]-line[0])*(i+.5)/n));
  for(let k=0;k<TRAM.count;k++){const v=createFleet('tram',[Math.round(line[0]+(line[1]-line[0])*k/TRAM.count)],nextVehicle++,'#c8d0d4')[0];v.dir=k%2?-1:1;putOnCable(v,line);v.hp=TRAM.hp;vehicles.push(v);
   lightRail.set(v,{stop:-1,wait:0,line,stops,troops:0});}}}
// The thermal under x at height y (its column leans downwind with height), or null.
function thermalAt(x:number,y:number){if(!block.thermals)return null;for(const [a,w] of block.thermals){const up=Math.max(0,Math.min(1,(groundAt(a+w/2)-y)/THERMAL.top)),off=windDir()*THERMAL.lean*up;if(x>=a+off&&x<a+w+off)return [a,w] as [number,number];}return null;}
// Myrmex gliding in a thermal rises to its top and hangs there; out of it, or letting go of Space, he glides as usual. Called after gravity each frame.
function thermalLift(){const w=bodyWidth(),h=bodyHeight(),cx=player.x+w/2,feet=player.y+h;
 if(!block.thermals||!isMyrmex()||dive||roll||player.grounded||clingTo||!keys.has('Space')||!(player.vy>=0||thermalRiding)){thermalRiding=false;return;}
 const t=thermalAt(cx,feet);if(!t){thermalRiding=false;return;}
 const top=groundAt(t[0]+t[1]/2)-THERMAL.top,lift=THERMAL.lift*Math.sqrt(scale(combat));if(!thermalRiding)thermalRises++;thermalRiding=true;
 player.vy=feet>top+4?-lift:feet<top-4?Math.min(player.vy,lift*.3):0;}
// Any other kaiju jumping from inside a thermal gets a little more launch.
function thermalHop(){if(isMyrmex()||!block.thermals)return;const w=bodyWidth();if(thermalAt(player.x+w/2,player.y+bodyHeight()-2))player.vy-=THERMAL.hop*Math.sqrt(scale(combat));}
// A tram off its rails: a runaway that ploughs on the way it was going.
function derailTram(v:Vehicle,dir?:number){const r=lightRail.get(v);if(!r)return;lightRail.delete(v);tramsDerailed++;award(TRAM.points);heatUp(12);shake=Math.max(shake,10);
 if(v.state==='cable'){startRolling(v,TRAM.plough,dir??v.dir??1);v.vx=(dir??v.dir??1)*TRAM.plough;v.plows=TRAM.plows;runTrams.add(v);}
 spawnChunks(v.x+v.w/2,v.y+v.h,-(dir??1),'#c8d0d4',6);action='TRAM DERAILED';actionTime=1.6;}
function hitTram(v:Vehicle,damage:number,dir:number){if(!railTram(v)||damage<=0)return;v.hp=(v.hp??TRAM.hp)-damage;sparks(v.x+v.w/2,v.y+v.h/2,dir,4,'#fff0c9');if(damage>=TRAM.heavy||v.hp<=0)derailTram(v,dir);}
function erupt(c:Colony,why:string){if(c.state!=='roost')return;c.state='out';c.why=why;const w=Math.max(c.w,BATS.minW);batClouds.push({x:c.x+c.w/2-w/2,y:groundAt(c.x+c.w/2)-BATS.h-BATS.lift-60,w,t:0,seed:Math.random()*100});award(BATS.points);
 if(why!=='dusk'){action='THE FLYING FOXES ERUPT';actionTime=1.4;}}
const colonyBox=(c:Colony)=>({x:c.x,y:groundAt(c.x+c.w/2)-150,w:c.w,h:150});
// Anything hitting a zone: Act 2's trams and colonies in it.
function strikeSyd2(zone:{x:number,y:number,w:number,h:number},damage:number,slam=false){
 for(const v of [...lightRail.keys()])if(overlaps(zone,vehicleBox(v)))hitTram(v,slam?Infinity:damage,Math.sign(v.x+v.w/2-(zone.x+zone.w/2))||player.face);
 for(const c of colonies)if(c.state==='roost'&&overlaps(zone,colonyBox(c)))erupt(c,'hit');}
const batBox=(b:BatCloud)=>({x:b.x,y:b.y,w:b.w,h:BATS.h});
function tickSyd2(dt:number){syd2Time+=dt;
 // The trams: along the line, stopping at each stop; one in reach of the view lets soldiers out while the street is under the cap.
 for(const [v,r] of [...lightRail]){if(v.state!=='cable'){lightRail.delete(v);tramsDerailed++;continue;}
  if(r.wait>0){r.wait-=dt;continue;}const [a,z]=r.line;v.x+=v.dir!*TRAM.speed*dt;if(v.x<a){v.x=a;v.dir=1;}else if(v.x+v.w>z){v.x=z-v.w;v.dir=-1;}v.y=groundAt(v.x+v.w/2)-v.h;
  const cx=v.x+v.w/2,i=r.stops.findIndex(s=>Math.abs(s-cx)<TRAM.speed*dt+1);
  if(i>=0&&i!==r.stop){r.stop=i;r.wait=TRAM.dwell;const near=cx>camera-TRAM.reach&&cx<camera+viewW()+TRAM.reach,ground=military.units.filter(u=>u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)).length;
   if(near&&ground<TRAM.cap)for(let k=0;k<TRAM.troops;k++){spawnUnit(military,'soldier',cx+(k-.5)*30,1);r.troops++;tramTroops++;}}}
 // The dusk fly-out: each colony once, on its own.
 if(block.bats&&block.moodRamp)for(const [i,c] of colonies.entries())if(c.state==='roost'&&syd2Time>=BATS.dusk+i*BATS.stagger){erupt(c,'dusk');duskOut++;}
 // Landing among the figs, or a venom cloud in them, erupts a colony.
 for(const c of colonies)if(c.state==='roost'){const b=colonyBox(c);if(clouds.some(k=>k.x+k.r>b.x&&k.x-k.r<b.x+b.w&&k.y+k.r>b.y))erupt(c,'venom');}
 for(const b of batClouds){b.t+=dt;b.x+=windDir()*BATS.drift*dt;const box=batBox(b);
  for(const u of military.units)if(u.hp>0&&!NAVAL_UNITS.has(u.type)&&overlaps(box,u)){if(u.windup>0||u.burst>0||u.pending||u.stun<=0)batsBlinded++;u.windup=0;u.pending=null;u.burst=0;u.stun=Math.max(u.stun,BATS.blind);}}
 batClouds=batClouds.filter(b=>b.t<BATS.seconds);}
function batLanding(){if(!colonies.length)return;const w=bodyWidth(),cx=player.x+w/2;for(const c of colonies)if(c.state==='roost'&&cx>c.x-w/2&&cx<c.x+c.w+w/2)erupt(c,'landing');}
function drawSyd2(){
 // Thermals: heat shimmer, wavy pale lines rising and leaning downwind.
 if(block.thermals){ctx.strokeStyle='rgba(255,244,214,.35)';ctx.lineWidth=2;for(const [a,w] of block.thermals){const g=groundAt(a+w/2);if(a+w-camera<-80||a-camera>viewW()+80)continue;
  for(let k=0;k<5;k++){const bx=a+w*(k+.5)/5;ctx.beginPath();for(let yy=0;yy<=THERMAL.top;yy+=12){const up=yy/THERMAL.top,x=bx+windDir()*THERMAL.lean*up+Math.sin(time*3+yy*.05+k*1.7)*5,y=g-yy-((time*60+k*37)%24);if(yy===0)ctx.moveTo(x-camera,y);else ctx.lineTo(x-camera,y);}ctx.stroke();}}ctx.lineWidth=1;}
 // Colonies roosting: dark bundles hanging in the figs, now and then one shuffling its wings.
 for(const c of colonies){if(c.state!=='roost')continue;const g=groundAt(c.x+c.w/2);for(let k=0;k<Math.round(c.w/14);k++){const x=c.x+8+k*14-camera,y=g-118+Math.sin(k*2.3)*14;if(x<-10||x>viewW()+10)continue;rect(x,y,4,9,'#2c2420');if(Math.sin(time*2+k*1.9)>.92)rect(x-4,y+1,12,3,'#3b302a');}}
 // A cloud of flying foxes: wings beating, the cloud a little ragged at the edges, thinning as it ends.
 for(const b of batClouds){const fade=Math.min(1,(BATS.seconds-b.t)/1.5);ctx.globalAlpha=fade;for(let k=0;k<BATS.count;k++){const fx=b.x+((k*37.3+b.seed*13)%b.w),fy=b.y+((k*53.1+b.seed*7)%BATS.h)+Math.sin(time*4+k)*8,x=fx-camera;if(x<-20||x>viewW()+20)continue;
  const flap=Math.sin(time*14+k*1.3)*4;ctx.fillStyle='#2a201c';ctx.beginPath();ctx.moveTo(x-9,fy-flap);ctx.lineTo(x,fy+2);ctx.lineTo(x+9,fy-flap);ctx.lineTo(x,fy-2);ctx.closePath();ctx.fill();rect(x-1,fy-2,3,4,'#4a3424');}ctx.globalAlpha=1;}}
function syd2Debug(){return {syd2:{thermalRiding,thermalRises,trams:[...lightRail].map(([v,r])=>({x:v.x,dir:v.dir,hp:v.hp,troops:r.troops,wait:r.wait})),tramList:vehicles.filter(v=>v.kind==='tram').map(v=>({x:v.x,state:v.state,vx:v.vx,rail:railTram(v)})),tramsDerailed,tramTroops,
 colonies:colonies.map(c=>({x:c.x,w:c.w,state:c.state,why:c.why})),batClouds:batClouds.map(b=>({x:b.x,y:b.y,w:b.w,t:b.t})),batsBlinded,duskOut,dusk:!!block.moodRamp&&!!block.bats}};}
// ---- Bondi (SYD rework card 8; docs/SYD_REWORK.md, SURF in src/config.ts). A level without `surf` or `icebergs` runs none of it. ----
// A wave (or the Icebergs sheet): its front x, which way it runs (-1 = up the beach, west; +1 = east), where it turns (`turn`) and where it ends (`home`).
type Wave={front:number,dir:number,phase:'up'|'back',turn:number,home:number,sheet?:boolean};
let surfT=0,surfQueue:number[]=[],surfWaves:Wave[]=[],surfCarried=0,surfRipped=0,surfSets=0,poolBroken=false,poolSheet=false;
const surfBand=()=>block.surf&&block.water?.length?block.water[0]:null;
function setupBondi(){surfT=block.surf?SURF.every-SURF.first:0;surfQueue=[];surfWaves=[];surfCarried=0;surfRipped=0;surfSets=0;poolBroken=false;poolSheet=false;}
function surfSet(){const band=surfBand();if(!band)return;surfSets++;surfT=0;for(let k=0;k<SURF.waves;k++)surfQueue.push(k*SURF.gap);}
const poolWall=()=>block.icebergs===undefined?null:buildings.find(b=>Math.abs(b.x-block.icebergs!)<2)??null;
// What a wave's lip takes: ground troops (not boats) and loose things on wheels or afloat (never the kaiju, poles or lamps).
const surfable=(v:Vehicle)=>v.kind!=='lamp'&&v.kind!=='pole'&&v.pole===undefined&&!railTram(v)&&['parked','driving','wreck','flat','rolling'].includes(v.state);
function washWith(w:Wave,dx:number,dt:number){const lip=w.dir<0?(w.phase==='up'?[w.front,w.front+SURF.lip]:[w.front-SURF.lip,w.front]):(w.phase==='up'?[w.front-SURF.lip,w.front]:[w.front,w.front+SURF.lip]);
 const inLip=(x:number)=>x>=lip[0]&&x<=lip[1];
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&inLip(u.x+u.w/2)){u.x+=dx;u.stun=Math.max(u.stun,SURF.stun);u.windup=0;u.pending=null;if(!(u as any).surfed){(u as any).surfed=true;surfCarried++;}}
 for(const v of vehicles)if(surfable(v)&&inLip(v.x+v.w/2)){v.x+=dx;if(v.state==='driving')v.state='parked';v.y=Math.min(v.y,groundAt(v.x+v.w/2)-v.h);if(!(v as any).surfed){(v as any).surfed=true;surfCarried++;}}
 const cx=player.x+bodyWidth()/2;if(inLip(cx)&&!w.sheet||(w.sheet&&inLip(cx))){const k=combat.stage>=3?1:.5;player.x=Math.max(0,Math.min(worldWidth-bodyWidth(),player.x+Math.sign(dx)*SURF.push*k*dt));}}
function tickBondi(dt:number){
 const band=surfBand();
 if(band){surfT+=dt;if(surfT>=SURF.every)surfSet();
  for(let k=surfQueue.length-1;k>=0;k--){surfQueue[k]-=dt;if(surfQueue[k]<=0){surfQueue.splice(k,1);surfWaves.push({front:band[1],dir:-1,phase:'up',turn:band[0]-SURF.reach,home:band[1]});}}
  // The rip: east, then lost past the break.
  const r0=band[0]+SURF.rip[0],r1=band[0]+SURF.rip[1],lost=band[0]+SURF.lostAt;
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)){const c=u.x+u.w/2;if((c>=r0&&c<=r1)||((u as any).ripped&&c<lost)){(u as any).ripped=true;u.x+=SURF.ripSpeed*dt;u.stun=Math.max(u.stun,.3);if(u.x+u.w/2>=lost){hitUnit(military,u,1e9,'player',0,1,false,'thrown');surfRipped++;award(SURF.ripPoints);}}}
  for(const v of [...vehicles])if(surfable(v)){const c=v.x+v.w/2;if((c>=r0&&c<=r1)||((v as any).ripped&&c<lost)){(v as any).ripped=true;v.x+=SURF.ripSpeed*dt;if(v.x+v.w/2>=lost){vehicles=vehicles.filter(o=>o!==v);if(sinkers.length<12){v.state='wreck';v.vx=v.vy=0;sinkers.push({v,t:0});}surfRipped++;award(SURF.ripPoints);}}}}
 // The Icebergs pool: its wall down, one sheet east along the promenade.
 const pw=poolWall();if(pw&&!poolBroken&&pw.hpNow<=0){poolBroken=true;poolSheet=true;const x=pw.x+pw.w;surfWaves.push({front:x,dir:1,phase:'up',turn:x+SURF.sheetReach,home:x,sheet:true});award(SURF.sheetPoints);shake=Math.max(shake,8);action='THE ICEBERGS POOL BURSTS';actionTime=1.6;}
 for(const w of surfWaves){const sp=w.phase==='up'?(w.sheet?SURF.sheetSpeed:SURF.speed):SURF.back,d=(w.phase==='up'?w.dir:-w.dir)*sp*dt;
  if(w.sheet&&w.phase==='back'){w.front=w.turn;continue;}
  washWith(w,d,dt);w.front+=d;
  if(w.phase==='up'&&(w.dir<0?w.front<=w.turn:w.front>=w.turn)){w.front=w.turn;w.phase='back';}}
 surfWaves=surfWaves.filter(w=>w.sheet?w.phase==='up':!(w.phase==='back'&&(w.dir<0?w.front>=w.home:w.front<=w.home)));}
function drawBondi(){if(!block.surf&&block.icebergs===undefined)return;const band=surfBand();
 // The sand: pale over the street from the parade to the water.
 if(band){const x0=band[0]-SURF.reach-200;for(let x=Math.max(x0,camera-10);x<Math.min(band[0]+40,camera+viewW()+10);x+=8){const g=groundAt(x);rect(x-camera,g-2,8,8,'#e6d3a1');}
  const r0=band[0]+SURF.rip[0],r1=band[0]+SURF.rip[1];ctx.globalAlpha=.25;rect(r0-camera,groundAt(r0)-40,r1-r0,10,'#1d4f6a');ctx.globalAlpha=1;}
 for(const w of surfWaves){const lo=w.dir<0?w.front:w.home,hi=w.dir<0?w.home:w.front;
  for(let x=Math.max(lo,camera-10);x<Math.min(hi,camera+viewW()+10);x+=8){const g=groundAt(x),edge=Math.abs(x-w.front)<SURF.lip,h=edge?34:18;ctx.globalAlpha=.55;rect(x-camera,g-h,8,h,'#4f9fc2');ctx.globalAlpha=1;if(edge)rect(x-camera,g-h-4+Math.sin(time*9+x*.05)*3,8,6,'#f4fbff');}}}
function bondiDebug(){return {bondi:{waves:surfWaves.map(w=>({front:w.front,dir:w.dir,phase:w.phase,sheet:!!w.sheet})),queued:surfQueue.length,surfT,sets:surfSets,carried:surfCarried,ripped:surfRipped,poolBroken,
 band:surfBand(),pool:poolWall()?{x:poolWall()!.x,w:poolWall()!.w,hp:poolWall()!.hpNow}:null}};}
// ---- Sydney Act 3 (SYD rework card 6; docs/SYD_REWORK.md, KELP/SHELL in src/config.ts). Kelp-wrapped buildings drop a ring of snares when they fall; on a
// `gunfire` level a live destroyer calls marked strikes on the kaiju's spot, directed from the level's target: once it falls (or the destroyers are sunk) the strikes stop. A level with neither runs none of it.
type NavalStrike={x:number,t:number};
let kelpRinged=new Set<object>(),kelpRings=0,shellT=0,strikes:NavalStrike[]=[],shellsLanded=0,shellHits={kaiju:0,units:0,buildings:0},shellBlasts:{x:number,t:number}[]=[];
function setupSyd3(){kelpRinged=new Set();kelpRings=0;shellT=SHELL.every-SHELL.first;strikes=[];shellsLanded=0;shellHits={kaiju:0,units:0,buildings:0};shellBlasts=[];}
const destroyers=()=>military.units.filter(u=>u.type==='destroyer'&&u.hp>0);
function navalStrike(x:number){strikes.push({x,t:SHELL.delay});}
function landShell(x:number){shellsLanded++;shellBlasts.push({x,t:0});shake=Math.max(shake,9);const R=SHELL.radius,in_=(a:number,w:number)=>a+w>x-R&&a<x+R;
 const w=bodyWidth(),h=bodyHeight(),feet=player.y+h,onGround=player.grounded||feet>=groundAt(player.x+w/2)-8;
 if(onGround&&in_(player.x,w)){receiveHit(combat,SHELL.damage,'military',SHELL.knock,player.x+w/2>=x?1:-1);shellHits.kaiju++;}
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&in_(u.x,u.w)){const was=u.hp;hitUnit(military,u,SHELL.unit,'player',200,u.x+u.w/2>=x?1:-1,false,'blast');shellHits.units++;if(was>0&&u.hp<=0)award(SHELL.points);}
 for(const b of buildings)if(solid(b)&&b.hpNow>0&&in_(b.x,b.w)){damageBuilding(b,SHELL.building,'impact');shellHits.buildings++;}
 spawnChunks(x,groundAt(x)-6,0,'#6b6b62',8);sparks(x,groundAt(x)-10,1,8,'#ffd27a');}
function tickSyd3(dt:number){
 // A fallen kelp building leaves a ring of snares round where it stood.
 for(const b of buildings)if(b.kelp&&b.hpNow<=0&&!kelpRinged.has(b)){kelpRinged.add(b);kelpRings++;const n=KELP.ring;
  for(let k=0;k<n;k++){const x=k<n/2?b.x-KELP.pad-k*SARG.snareW:b.x+b.w+KELP.pad+(k-Math.ceil(n/2))*SARG.snareW;if(x>20&&x<worldWidth-20&&!submerged(x))placeSnare(x,'neutral');}}
 if(block.gunfire&&destroyers().length&&!combat.dead&&!(objective?.shattered)){shellT+=dt;if(shellT>=SHELL.every){shellT=0;navalStrike(player.x+bodyWidth()/2);}}
 for(const k of strikes){k.t-=dt;if(k.t<=0)landShell(k.x);}strikes=strikes.filter(k=>k.t>0);
 for(const b of shellBlasts)b.t+=dt;shellBlasts=shellBlasts.filter(b=>b.t<.6);}
function drawSyd3(){
 // Kelp up the walls of an overgrown building: fronds from the street, swaying.
 for(const b of buildings){if(!b.kelp||b.hpNow<=0)continue;const x0=b.x-camera;if(x0+b.w<-20||x0>viewW()+20)continue;const top=b.base-b.h;
  for(let k=0;k<Math.max(3,Math.round(b.w/18));k++){const fx=x0+6+k*(b.w-12)/Math.max(1,Math.round(b.w/18)-1),len=b.h*(.35+.4*Math.abs(Math.sin(k*2.7))),sw=Math.sin(time*2+k)*4;
   ctx.strokeStyle=k%2?'#3f6b3a':'#557a34';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx,b.base);ctx.quadraticCurveTo(fx+sw,b.base-len*.5,fx+sw*1.6,b.base-len);ctx.stroke();}ctx.lineWidth=1;
  rect(x0,b.base-6,b.w,6,'#3f6b3a');void top;}
 // A strike: the circle marked on the ground, tightening as the shell comes; the shell's streak in the last moment; the blast.
 for(const k of strikes){const x=k.x-camera,g=groundAt(k.x),p=1-k.t/SHELL.delay,R=SHELL.radius;ctx.strokeStyle=`rgba(232,64,26,${.5+.4*Math.abs(Math.sin(time*12))})`;ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(x,g-2,R,R*.18,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(x,g-2,R*(1-p*.7),R*.18*(1-p*.7),0,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;
  rect(x-1,g-14,2,12,'#e8401a');rect(x-6,g-9,12,2,'#e8401a');
  if(k.t<.35){const f=1-k.t/.35;ctx.strokeStyle='#fff0c9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+260*(1-f)+40,g-600*(1-f)-60);ctx.lineTo(x+260*(1-f),g-600*(1-f));ctx.stroke();ctx.lineWidth=1;}}
 for(const b of shellBlasts){const x=b.x-camera,g=groundAt(b.x),r=SHELL.radius*(.4+b.t*1.5);ctx.globalAlpha=Math.max(0,1-b.t/.6);ctx.fillStyle='#ffb347';ctx.beginPath();ctx.ellipse(x,g-10,r,r*.45,0,Math.PI,0);ctx.fill();ctx.globalAlpha=1;}}
function syd3Debug(){return {syd3:{kelp:buildings.filter(b=>b.kelp).map(b=>({i:buildings.indexOf(b),x:b.x,w:b.w,hp:b.hpNow,max:b.hp})),kelpRings,strikes:strikes.map(k=>({x:k.x,t:k.t})),shellT,shellsLanded,shellHits:{...shellHits},destroyers:destroyers().length}};}
function sargDebug(){return {line:lineDebug(),bladders:bladders.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy})),blooms:blooms.map(c=>({x:c.x,y:c.y,r:c.r,life:c.life})),bladderPending:!!bladderT,gassed:military.units.filter(u=>(u.gas??0)>0).length,snares:snares.map(q=>({x:q.x,w:q.w,state:q.state,life:q.life,hostile:!!q.hostile})),tangledCount:tangled.size+military.units.filter(u=>(u.tangle??0)>0).length,tangledBuildings:buildings.filter(b=>tangled.has(b)).length,tangledRival:!!rival&&isTangled(rival),playerSnared,jammed:jammedCars().size,verdant:verdant?{erupted:verdant.erupted,cx:verdant.cx,reach:verdant.reach,settle:verdant.settle,hoisted:verdant.hoisted.filter(hoistAlive).length,debris:verdant.debris}:null,vFlood:vFlood?{...vFlood}:null};}
// Kelp wrap on everything tangled, and the snares themselves (resting heap / wrapping up / spent tatters): all procedural for now.
// Kelp Line (docs/SARGATHOTH_KIT.md, Ranged grounded): L lashes a strand out along the street (phase 'out'), it latches the first troop, vehicle, building or the rival (damage + tangle()),
// hangs for SARG.reelWindow ('latched'), and a second L tap in that window reels the target in ('reel'). Otherwise it retracts ('back').
type LineTarget={o:object,kind:'troop'|'vehicle'|'building'|'rival'|'hull'|'sign'};
type KelpLine={phase:'out'|'latched'|'reel'|'back',len:number,range:number,face:number,t:number,win:number,tgt:LineTarget|null};
let kline:KelpLine|null=null;
// Bladder Bomb (docs/SARGATHOTH_KIT.md): `bladderT` waits for the throw strip's impact frame, `bladders` are the lobbed gas bladders in flight; they pop into
// `clouds`-style bloom (`bloom`) that damages and slows everything inside, aircraft included.
type Bloom={x:number,y:number,r:number,life:number,max:number,tick:number};
let bladderT:{t:number,dir:number}|null=null,bladders:{x:number,y:number,vx:number,vy:number,life:number,bounces?:number}[]=[],blooms:Bloom[]=[];
function launchBladder(){if(!bladderT)return;const {dir}=bladderT;bladderT=null;if(combat.dead)return;
 const s=scale(combat),w=bodyWidth(),h=bodyHeight(),m=holdPoint(activeKaiju,'bladderThrow',animImpact(activeKaiju,'bladderThrow',combat.stage),combat.stage,'mouth')??[89,-100],
  a=(keys.has('KeyW')?SARG.bladderLobAngle:SARG.bladderAngle)*Math.PI/180;
 const x=player.x+w/2+dir*m[0]*s,y=player.y+h+C.spriteDrop+m[1]*s;
 bladders.push({x,y,vx:dir*Math.cos(a)*SARG.bladderSpeed,vy:-Math.sin(a)*SARG.bladderSpeed,life:SARG.bladderLife});burst(x,y,'#d6cf3a',6);}
function popBladder(x:number,y:number){const g=Math.sqrt(scale(combat));blooms.push({x,y:Math.min(y,groundAt(x)-20),r:SARG.bladderCloud*g,life:SARG.bladderCloudSeconds,max:SARG.bladderCloudSeconds,tick:time});
 if(blooms.length>8)blooms.shift();burst(x,y,'#c9c43a',14);burst(x,y,'#8fb04a',8);shake=Math.max(shake,2);}
function tickBladders(dt:number){
 if(bladderT){bladderT.t-=dt;if(bladderT.t<=0)launchBladder();}
 for(const b of bladders){b.life-=dt;b.vy+=SARG.bladderGravity*dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,box={x:Math.min(b.x,nx)-8,y:Math.min(b.y,ny)-8,w:Math.abs(nx-b.x)+16,h:Math.abs(ny-b.y)+16};
  let pop=b.life<=0||ny>=groundAt(nx)-6||nx<0||nx>worldWidth;
  if(!pop)for(const u of military.units)if(u.hp>0&&!NAVAL_UNITS.has(u.type)&&overlaps(box,u)){pop=true;break;}
  if(!pop&&rival&&!rival.dead&&overlaps(box,rival))pop=true;
  // A mirror (Versailles) turns it back instead of popping it (tested at the leading edge of its box, which is what would pop it on the wall).
  if(!pop&&mirrors.length){const q={x:nx+Math.sign(b.vx)*8,y:ny+Math.sign(b.vy)*8,vx:b.vx,vy:b.vy,bounces:b.bounces};if(bounceShot(q,b.x,b.y,SARG.bladderDamage)){b.vx=q.vx;b.vy=q.vy;b.bounces=q.bounces;continue;}}
  if(!pop)for(const bd of buildings)if(bd.hpNow>0&&partHit(bd,box)){pop=true;break;}
  b.x=nx;b.y=ny;if(pop){b.life=0;popBladder(nx,ny);}}
 bladders=bladders.filter(b=>b.life>0);
 const dm=damageMultiplier(combat);
 for(const c of blooms){c.life-=dt;const r=c.r*(1+.15*(1-c.life/c.max)),tick=time-c.tick>=SARG.bladderTick;if(tick)c.tick=time;
  for(const u of military.units)if(u.hp>0&&circleRect(c.x,c.y,r,u)){u.gas=.15;
   if(tick){const wu=u.windup,pd=u.pending,bu=u.burst;hitUnit(military,u,SARG.bladderDamage*dm,'player',0,1,false,'ranged');if(u.hp>0){u.windup=wu;u.pending=pd;u.burst=bu;}}}
  if(tick&&rival&&!rival.dead&&circleRect(c.x,c.y,r,rival))strikeRival(SARG.bladderDamage*dm,0,1);}
 blooms=blooms.filter(c=>c.life>0);}
function drawBladders(){
 for(const c of blooms){const sx=c.x-camera,f=Math.min(1,c.life/c.max*2.5),r=c.r*(1+.15*(1-c.life/c.max));if(sx+r<-20||sx-r>viewW()+20)continue;
  for(let k=0;k<7;k++){const a=k*0.9+time*.35+c.x*.01,d=r*(.25+.35*((k*37)%10)/10),pr=r*(.45+.15*Math.sin(time*1.7+k));
   ctx.globalAlpha=.17*f;ctx.fillStyle=k%2?'#8fb04a':'#cfc83c';ctx.beginPath();ctx.arc(sx+Math.cos(a)*d,c.y+Math.sin(a)*d*.55,pr,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=.22*f;ctx.fillStyle='#e8e27a';ctx.beginPath();ctx.arc(sx,c.y,r*.35,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
 for(const b of bladders){const sx=b.x-camera,z=7*Math.sqrt(scale(combat));rect(sx-b.vx*.02-z*.5,b.y-b.vy*.02-z*.5,z,z,'#cfc83c55');
  ctx.fillStyle='#4f5b12';ctx.beginPath();ctx.arc(sx,b.y,z+1.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#bcb523';ctx.beginPath();ctx.arc(sx,b.y,z,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f4f0a0';ctx.beginPath();ctx.arc(sx-z*.3,b.y-z*.3,z*.3,0,Math.PI*2);ctx.fill();}}
const lineBox=(t:LineTarget)=>t.kind==='sign'?signBox(t.o as Sign):t.kind==='hull'?((t.o as any).hp!==undefined?t.o as {x:number,y:number,w:number,h:number}:vehicleBox(t.o as Vehicle)):t.kind==='building'?{x:(t.o as any).x,y:(t.o as any).base-(t.o as any).h,w:(t.o as any).w,h:(t.o as any).h}:t.kind==='vehicle'?vehicleBox(t.o as Vehicle):t.o as {x:number,y:number,w:number,h:number};
const lineAlive=(t:LineTarget)=>t.kind==='sign'?(t.o as Sign).state==='up':t.kind==='hull'?((t.o as any).hp!==undefined?(t.o as {hp:number}).hp>0:vehicles.includes(t.o as Vehicle)&&!(t.o as any).sunk):t.kind==='troop'?(t.o as {hp:number}).hp>0&&isTroop(t.o):t.kind==='vehicle'?vehicles.includes(t.o as Vehicle)&&(t.o as Vehicle).state!=='held':t.kind==='building'?(t.o as any).hpNow>0:!!rival&&rival===t.o&&!rival.dead;
// The strand runs along the street (y), from the mound front at Stage 1 or from under the claw at Stage 2 (SARG.lineClawStage, measured off the art).
const lineClaw=()=>SARG.lineClawStage[combat.stage]??null;
const lineOrigin=()=>{const c=lineClaw();return {x:player.x+bodyWidth()/2+player.face*(c?c[0]*scale(combat):bodyWidth()*.45),y:player.y+bodyHeight()-8};};
function startLine(){if(kline||!canAct(combat)||!player.grounded||clingTo||held||combat.ultimateTime>0)return;
 combat.rangedCooldown=SARG.lineCooldown;attack=null;kline={phase:'out',len:0,range:SARG.lineRange*Math.sqrt(scale(combat))*(holdfast.on?SARG.holdfastRange:1),face:player.face,t:0,win:0,tgt:null};}
// The first thing the strand's tip has reached: [distance along it, target] (low boxes only: the strand runs along the street).
function lineProbe(l:KelpLine,from:number,to:number):[number,LineTarget]|null{
 const o=lineOrigin(),lo=o.y-22,hi=o.y+10,span={x:l.face>0?o.x+from:o.x-to,y:lo,w:to-from,h:hi-lo};let best:[number,LineTarget]|null=null;
 const front=player.face>0?player.x+bodyWidth():player.x,test=(t:LineTarget)=>{const b=lineBox(t);if(!overlaps(span,b)||(l.face>0?b.x+b.w<=front:b.x>=front))return;const d=Math.max(from,l.face>0?b.x-o.x:o.x-(b.x+b.w));if(!best||d<best[0])best=[d,t];};
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type))test({o:u,kind:'troop'});
 for(const v of vehicles)if(v.pole===undefined&&(v.state==='driving'||v.state==='parked'||loose(v))&&v.kind!=='bull'&&v.kind!=='tether'&&v.kind!=='lamp')test({o:v,kind:'vehicle'});
 for(const b of buildings)if(b.hpNow>0)test({o:b,kind:'building'});
 if(rival&&!rival.dead&&!rival.hidden)test({o:rival,kind:'rival'});
 // HK card 5: a neon sign overhead and a moored junk at the surface are reached by how far along the street they are, whatever their height.
 if(signs.length||block.junks){const over=(t:LineTarget)=>{const b=lineBox(t);if(l.face>0?b.x+b.w<=front:b.x>=front)return;const near=l.face>0?b.x-o.x:o.x-(b.x+b.w);
   if(near>to||near+b.w<from)return;const d=Math.max(from,near);if(!best||d<best[0])best=[d,t];};
  for(const g of signs)if(g.state==='up')over({o:g,kind:'sign'});
  for(const v of vehicles)if(raftOf(v)>=0&&!(v as any).sunk&&(v.state==='parked'||v.state==='driving'))over({o:v,kind:'vehicle'});}
 // From the seabed (HKG card 3) the strand also reaches up to the hulls at the surface over the stretch it sweeps.
 if(onSeabed()){const hull=(t:LineTarget)=>{const b=lineBox(t),c=b.x+b.w/2;if(waterAt(c)===null||(l.face>0?b.x+b.w<=front:b.x>=front))return;
   const near=l.face>0?b.x-o.x:o.x-(b.x+b.w);if(near>to||near+b.w<from)return;const d=Math.max(from,near);if(!best||d<best[0])best=[d,t];};
  for(const u of military.units)if(u.hp>0&&NAVAL_UNITS.has(u.type))hull({o:u,kind:'hull'});
  for(const v of vehicles)if(v.kind==='trajinera'&&!(v as any).sunk&&v.state!=='held'&&v.state!=='flying'&&v.state!=='wreck')hull({o:v,kind:'hull'});}
 return best;}
function lineLatch(l:KelpLine,d:number,t:LineTarget){
 l.len=Math.max(0,d);l.tgt=t;l.phase='latched';l.win=SARG.reelWindow;l.t=0;const dmg=SARG.lineDamage*damageMultiplier(combat),o=t.o as any;
 if(t.kind==='troop')hitUnit(military,o,dmg,'player',0,l.face,false,'ranged');
 else if(t.kind==='building')hit(o,dmg,false,l.face,{x:o.x+(l.face>0?0:o.w),y:lineOrigin().y},true);
 else if(t.kind==='rival')strikeRival(dmg,0,l.face);
 else if(t.kind==='hull'&&(o.hp!==undefined))hitUnit(military,o,dmg,'player',0,l.face,false,'ranged');
 if(lineAlive(t)&&t.kind!=='hull'&&t.kind!=='sign')tangle(t.o);
 freeze(Math.min(F.hitstopMax,F.hitstopBase+dmg*F.hitstopPerDamage));burst(lineOrigin().x+l.face*l.len,lineOrigin().y,'#7fbf4f',6);}
// Second L tap: yank the latched target in.
function reelLine():boolean{const l=kline;if(!l||l.phase!=='latched'||l.win<=0||!l.tgt||!lineAlive(l.tgt))return false;
 const t=l.tgt,o=t.o as any,s=scale(combat),w=bodyWidth();l.win=0;l.t=0;
 if(t.kind==='rival'){const r=rival!,dir=-l.face,ce=r.x+r.w/2,pc=player.x+w/2,gap=Math.abs(ce-pc)-(r.w+w)/2,pull=Math.max(0,Math.min(SARG.reelRivalPull,gap));r.x+=dir*pull;r.stagger=Math.max(r.stagger,SARG.reelStagger);l.phase='back';action='REELED IN';actionTime=.8;}
 else if(t.kind==='sign'){tearSign(o as Sign);l.phase='back';}
 else if(t.kind==='building'&&o.bamboo&&!peeled.has(o))peelBamboo(o,l.face);
 else if(t.kind==='building'&&o.deco==='buns'&&!spilledTowers.has(o))reelBuns(o,l.face);
 else if(t.kind==='building'&&o.deco==='boxes')pullStack(o,l.face);
 else if(t.kind==='building'){const b=o,fx=l.face>0?b.x:b.x+b.w,fy=b.base-Math.min(b.h,90)*.6;
  hit(b,SARG.reelBuildingDamage*damageMultiplier(combat),false,-l.face,{x:fx,y:fy},true);
  spawnChunks(fx,fy,-l.face,'#b8ad92',16,1.6);burst(fx,fy,'#e8d8ab',10);shake=Math.max(shake,5);l.phase='back';action='FACADE TORN';actionTime=1;}
 else if(t.kind==='hull'){const b=lineBox(t),c=b.x+b.w/2,sf=waterAt(c)??b.y+b.h;deepStats.dragged++;
  if(o.hp!==undefined)hitUnit(military,o,SB3.dragDamage*damageMultiplier(combat),'player',0,-l.face,false,'ranged');else sinkBoat(o as Vehicle);
  splash(c,sf,16);for(let k=0;k<14&&bubbles.length<80;k++)bubbles.push({x:c+(Math.random()-.5)*b.w,y:sf+20+Math.random()*60,top:sf,wob:Math.random()*6});shake=Math.max(shake,5);l.phase='back';action='DRAGGED UNDER';actionTime=1.1;}
 else{l.phase='reel';action='REELED IN';actionTime=.8;if(t.kind==='vehicle'&&raftOf(o)>=0)swingRaft(o as Vehicle);}
 attack={anim:'lineReel',t:0};return true;}
function tickLine(dt:number){const l=kline;if(!l)return;
 if(!canAct(combat)||!player.grounded||clingTo||held||combat.ultimateTime>0||mode!=='playing'){kline=null;attack=null;return;}
 l.t+=dt;const s=scale(combat),front=player.face>0?player.x+bodyWidth():player.x,o=lineOrigin();
 if(l.phase==='out'){const to=Math.min(l.range,l.len+SARG.lineSpeed*dt),hitT=lineProbe(l,l.len,to);
  if(hitT){lineLatch(l,hitT[0],hitT[1]);}
  else{l.len=to;if(l.len>=l.range&&l.t>=.25&&!keys.has('KeyL'))l.phase='back';}
  if(l.phase==='out')attack=l.len>=l.range?{anim:'lineHold',t:l.t}:{anim:'lineStart',t:Math.min(l.t,animDuration(activeKaiju,'lineStart',combat.stage)-.001)};}
 if(l.phase==='latched'){l.win-=dt;if(!l.tgt||!lineAlive(l.tgt)||l.win<=0)l.phase='back';else{
   // The strand follows a latched target that moves (a troop stepping, a car sliding).
   const b=lineBox(l.tgt);l.len=Math.max(0,l.face>0?b.x-o.x:o.x-(b.x+b.w));}
  if(l.phase==='latched')attack={anim:'lineHold',t:l.t};}
 if(l.phase==='reel'){const t=l.tgt;if(!t||!lineAlive(t)){l.phase='back';}else{const b=lineBox(t),stop=SARG.reelLand*s;
   // Near edge of the target (relative to his leading edge) closes at reelSpeed, then the strand lets go.
   const rb=t.kind==='vehicle'&&raftOf(t.o as Vehicle)>=0?raftBox(raftOf(t.o as Vehicle)):b,gap=l.face>0?rb.x-front:front-(rb.x+rb.w);const step=Math.min(Math.max(0,gap-stop),SARG.reelSpeed*dt),dx=-l.face*step,o2=t.o as any;
   if(t.kind==='vehicle'&&raftOf(o2)>=0)moveRaft(raftOf(o2),dx);else if(t.kind==='vehicle'){const v=o2 as Vehicle;v.x+=dx;v.vx=0;}else o2.x+=dx;
   l.len=Math.max(0,l.face>0?lineBox(t).x-o.x:o.x-(lineBox(t).x+lineBox(t).w));
   if(gap-stop<=.5){l.phase='back';shake=Math.max(shake,3);burst(front+l.face*stop,o.y,'#c9a77c',6);}}}
 if(l.phase==='back'){l.len-=SARG.lineSpeed*1.5*dt;if(l.len<=0){kline=null;if(attack&&attack.anim.startsWith('line'))attack=null;return;}
  if(!attack||!attack.anim.startsWith('line'))attack={anim:'lineReel',t:animDuration(activeKaiju,'lineReel',combat.stage)*.5};}}
function drawLine(){const l=kline;if(!l||l.len<=0)return;const o=lineOrigin(),x0=o.x-camera,len=l.len,f=l.face,seg=10,c=lineClaw(),s=scale(combat);
 // Up to a hull from the bed: a straight strand from the claw to the keel.
 if((l.tgt?.kind==='hull'||l.tgt?.kind==='sign')&&lineAlive(l.tgt)){const b=lineBox(l.tgt),tx=(f>0?b.x+6:b.x+b.w-6)-camera,ty=b.y+b.h-2,n=Math.max(2,Math.ceil(Math.hypot(tx-x0,ty-o.y)/seg));
  for(let k=0;k<n;k++){const u=k/n,x=x0+(tx-x0)*u+Math.sin(time*16+k)*1.5,y=o.y+(ty-o.y)*u;rect(x-3,y-3,6,6,k%2?'#6b8f2a':'#8aa832');}
  rect(tx-5,ty-6,10,10,'#3f6b2a');rect(tx-4,ty-5,8,2,'#8fd05a');return;}
 // Stage 2 throws it from the claw: over the first `drop` px the strand slopes from claw height down to the street, under the strip's own rope (the sprite is
 // drawn over it), so it comes out from under the art at the frame edge where the drawn rope meets the street.
 const drop=c?Math.max(1,(SARG.lineDropStage[combat.stage]-c[0])*s):0,lift=c?o.y-(player.y+bodyHeight()+C.spriteDrop-c[1]*s):0;
 // A thick kelp rope with a little sag and shiver, net and fronds at the tip, and a knot where it holds.
 for(let a=0;a<len;a+=seg){const u=a/len,sag=Math.sin(u*Math.PI)*(l.phase==='latched'?1.5:5)+Math.sin(time*18+a*.05)*(l.phase==='latched'?1:2)-(a<drop?lift*(1-a/drop):0),x=f>0?x0+a:x0-a-seg;
  rect(x,o.y-3+sag,seg,6,(a/seg)%2?'#6b8f2a':'#8aa832');rect(x,o.y-3+sag,seg,2,'#b4cc4a');if((a/seg)%3===0)rect(x+3,o.y+3+sag,3,3,'#3f6b2a');}
 const tx=f>0?x0+len:x0-len;for(let k=0;k<3;k++)rect(tx+f*k*3-(f>0?0:4),o.y-8+k*4+Math.sin(time*12+k)*2,4,3,k%2?'#8a5a2a':'#4f8a35');
 if(l.phase==='latched'){rect(tx-5,o.y-6,10,12,'#3f6b2a');rect(tx-4,o.y-5,8,2,'#8fd05a');}}
function lineDebug(){return kline?{phase:kline.phase,len:kline.len,range:kline.range,win:kline.win,target:kline.tgt?.kind??null,tx:kline.tgt?lineBox(kline.tgt).x:null,ox:lineOrigin().x}:null;}
function drawSnares(){for(const q of snares){const x=q.x-camera,gy=groundAt(q.x+q.w/2);if(x>viewW()+40||x+q.w<-40)continue;
 const f=q.state==='spent'?Math.min(1,q.life/SARG.snareSpentSeconds):1,w=q.w;ctx.globalAlpha=q.state==='spent'?.35+.4*f:1;
 if(q.state==='spent'){rect(x+w*.1,gy-3,w*.8,3,'#3c4a2a');rect(x+w*.3,gy-4,w*.15,2,'#55663a');rect(x+w*.62,gy-4,w*.2,2,'#55663a');}
 else{const up=q.state==='wrap'?Math.min(1,q.t/SARG.snareWrapSeconds):0,h=7+up*20;
  rect(x,gy-5,w,5,'#27361c');rect(x+2,gy-8,w-4,4,'#3f6b2a');rect(x+w*.2,gy-h,w*.12,h-4,'#4f8a35');rect(x+w*.55,gy-h*.8,w*.1,h*.8-4,'#2f5a22');rect(x+w*.4,gy-h*.9,w*.1,h*.9-4,'#6aa545');
  if(up>0){rect(x,gy-h*.6,w,2,'#8a7a4a');rect(x+w*.1,gy-h*.3,w*.8,1,'#c9b97a');}else{rect(x+4,gy-8,w-8,1,'#b9a96a');if(Math.sin(time*3+q.x)>.6)rect(x+w*.5,gy-10,3,2,'#8fd05a');}}
 ctx.globalAlpha=1;}}
function drawTangles(){const wrap=(r:{x:number,y:number,w:number,h:number},b=false)=>{const x=r.x-camera;if(x>viewW()+40||x+r.w<-40)return;
  ctx.globalAlpha=.85;for(let k=0;k<4;k++){const y=r.y+r.h*(k+.5)/4;rect(x,y,r.w,2,k%2?'#2f5a22':'#4f8a35');}rect(x+r.w*.15,r.y,3,r.h,'#3f6b2a');rect(x+r.w*.7,r.y,3,r.h,'#3f6b2a');if(b)rect(x,r.y-3,r.w,3,'#4f8a35');ctx.globalAlpha=1;};
 for(const u of military.units)if(u.hp>0&&(u.tangle??0)>0)wrap(u);
 for(const v of vehicles)if(tangled.has(v)&&v.state==='driving')wrap(vehicleBox(v));
 if(rival&&!rival.dead&&tangled.has(rival))wrap(rival);
 for(const b of buildings)if(tangled.has(b)&&b.hpNow>0)wrap({x:b.x,y:b.base-b.h,w:b.w,h:b.h},true);
 if(playerSnared>0)wrap({x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()});}
// Poison: a damage tick every poisonTick until it wears off or the target dies.
function tickPoison(dt:number){const dm=damageMultiplier(combat);
 for(const [o,p] of poison){p.t-=dt;const u=o as any,dead=o===rival?rival!.dead:u.hp<=0;if(p.t<=0||dead){poison.delete(o);continue;}
  if(time-p.tick>=MV.poisonTick){p.tick=time;if(o===rival)strikeRival(MV.poisonDamage*dm,0,1,!!p.ult);else hitUnit(military,u,MV.poisonDamage*dm,'player',0,1,!!p.ult,p.ult?'ultimate':'ranged');
   if(particles.length<C.particleCap)particles.push({x:u.x+Math.random()*u.w,y:u.y+Math.random()*u.h*.5,vx:0,vy:-30,life:.4,color:'#b23cf0',size:2});}}}
function launchDebris(){if(!debris)return;const dir=debris.dir;debris=null;if(combat.dead)return;
 const w=bodyWidth(),h=bodyHeight(),grow=Math.sqrt(scale(combat)),x=player.x+w/2+dir*w*.55,y=player.y+h*.6,[a0,a1]=B.debrisAngle,[s0,s1]=B.debrisSpeed,n=B.debrisCount;
 for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,a=(a0+(a1-a0)*t+(Math.random()-.5)*6)*Math.PI/180,speed=(s1-(s1-s0)*t)*grow*(.92+Math.random()*.16);
  rocks.push({x,y,vx:dir*Math.cos(a)*speed,vy:-Math.sin(a)*speed,life:B.debrisLife*grow,damage:B.debrisDamage*damageMultiplier(combat),knockback:B.debrisKnockback*(combat.superTime>0?B.superKnockback:1),spin:Math.random()*6,size:(6+Math.random()*4)*grow});}
 shake=Math.max(shake,3+grow);burst(x,groundAt(x)-6,'#c9a77c',12);spawnChunks(x,groundAt(x)-10,dir,'#8d7a66',4);}
// Everything a player projectile can strike, nearest first along its travel direction. `y` is the impact height on buildings.
// The first thing a player projectile meets along its heading as it crosses (x1,y1)-(x2,y2) takes the hit: the candidate nearest the
// side it came from, in this order on ties (objective, rival, buildings, growths, units, enemy shots, vehicles). Returns whether it
// struck anything. Runs for every quill, rock and lava glob every frame, so it scans the live arrays instead of building a list.
const scratch={x:0,y:0,w:0,h:0};
function projectileStrike(x1:number,y1:number,x2:number,y2:number,damage:number,knockback:number,dir:number,y:number,ult=false,at?:{x:number,y:number},bld=1){
 popBalloonsOn(x1,y1,x2,y2);
 let kind=0,ref:any=null,bx=0,rx=0,rw=0;
 const see=(r:{x:number,y:number,w:number,h:number},k:number,o:any)=>{if((!kind||(dir>0?r.x<bx:r.x>bx))&&segmentHits(x1,y1,x2,y2,r)){kind=k;ref=o;bx=r.x;rx=r.x;rw=r.w;}};
 const box=(x:number,y:number,w:number,h:number)=>{scratch.x=x;scratch.y=y;scratch.w=w;scratch.h=h;return scratch;};
 if(objective&&!objective.shattered)see(obox(),1,objective);
 if(rival&&!rival.dead)see(rival,2,rival);
 for(const b of buildings)if(b.hpNow>0)for(const p of hitParts(b))see(p,3,b);
 for(const g of growths)if(g.hp>0)see(gbox(g),4,g);
 for(const u of military.units)if(u.hp>0)see(u,5,u);
 for(const p of military.projectiles)if(!p.dead&&WEAPONS[p.weapon].interceptable)see(box(p.x-8,p.y-8,16,16),6,p);
 for(const v of vehicles)if(loose(v))see(vehicleBox(v),7,v);
 for(const p of roofs)if(!p.dead)see(roofBox(p),8,p);
 for(const sp of spans)if(sp.alive)see(spanBox(sp),9,sp);
 for(const t of trains)if(!t.crashed&&trainsIn(trainBox(t)).length)see(trainBox(t),10,t);
 for(const r of rails)if(r.alive)see(railBox(r),11,r);
 for(const s of slopes)if(s.alive)see(slopeBox(s),12,s);
 if(kind===1)hitObjective(damage);else if(kind===2)strikeRival(damage,knockback,dir,ult);
 else if(kind===3)hit(ref,damage*bld,ult,dir,at??{x:dir>0?rx+6:rx+rw-6,y});
 else if(kind===4)hitGrowth(ref,damage);else if(kind===5)hitUnit(military,ref,damage,'player',knockback,dir,ult,ult?'ultimate':'ranged');
 else if(kind===6)intercept(military,ref);else if(kind===7){if(!(ref.shield>0))puntVehicle(ref,damage*VC.shotPush,dir,ult);}
 else if(kind===8)hitRoof(ref,damage,ult);
 else if(kind===9)hitSpan(ref,damage,ult,x2);
 else if(kind===10)hitTrain(ref,damage,ult);
 else if(kind===11)hitRail(ref,damage,ult,x2);
 else if(kind===12)hitSlope(ref,damage,ult,x2);
 return kind>0;}
// Pound (S+J): both fists down on whatever is under the feet. Standing on a roof it hits that building (and a neighbour you straddle);
// on the street it stomps troops, cars and newsstands at your feet. Combo multipliers still apply, so the third pound is the big one.
function pound(strike:Strike){
 attack={anim:hasAnim(activeKaiju,'pound',combat.stage)?'pound':hasAnim(activeKaiju,'ultPound',combat.stage)?'ultPound':'heavySlam',t:0};player.pose=.25;combat.cooldown=Math.max(combat.cooldown,MV.poundCooldown);
 // A pound strip with an impact frame (Atomotitan's Stomp lifts the foot first) lands the hit on that frame; the others hit at once.
 const at=animImpact(activeKaiju,'pound',combat.stage);if(at>0){poundDue={t:at,strike};return;}
 poundLand(strike);}
function poundLand(strike:Strike){
 const w=bodyWidth(),h=bodyHeight(),s=scale(combat),feet=player.y+h,cx=player.x+w/2,damage=strike.damage*MV.poundMult;
 const box={x:player.x-w*.15,y:feet-14*s,w:w*1.3,h:30*s},wide={x:box.x-18*s,y:feet-40*s,w:box.w+36*s,h:46*s};let struck=false;
 for(const b of buildings){if(b.hpNow<=0)continue;const r=partHit(b,box);if(!r)continue;
  // Under the feet: the hole lands near the roof; a wall you are stood beside at street level takes it at the base.
  const roof=roofUnder(b,box.x,box.x+box.w,feet),p=roof??r,hx=Math.max(p.x+8,Math.min(p.x+p.w-8,cx));
  hit(b,damage*(roof?1:.6),false,player.face,{x:hx,y:roof?roof.y+10:feet-8});struck=true;
  if(roof)spawnDebris(hx,roof.y,0,3,1.2);}
 for(const u of military.units)if(u.hp>0&&overlaps(wide,u)){hitUnit(military,u,damage*meleeVuln(u),'player',MV.poundKnockback,Math.sign(u.x+u.w/2-cx)||player.face,false,'crush');struck=true;}
 for(const v of vehicles)if(loose(v)&&!railTram(v)&&overlaps(wide,vehicleBox(v)))flattenVehicle(v,true);
 for(const v of vehicles)if(v.kind==='bull'&&v.freed&&v.state==='parked'&&overlaps(wide,vehicleBox(v))){bullHurt(v,BL.pound*(strike.combo===3?1.6:1),player.face);struck=true;}
 for(const g of growths)if(g.hp>0&&overlaps(wide,gbox(g)))hitGrowth(g,damage);
 strikeSyd1(wide,damage);strikeSyd2(wide,damage,true);strikeHk3(wide,damage,true);strikeFireworks(wide,damage);wharfSlam(player.x,player.x+w,feet);
 for(const p of roofs)if(!p.dead&&overlaps(wide,roofBox(p)))hitRoof(p,damage);
 for(const sp of spans)if(sp.alive&&Math.abs(sp.y-feet)<6&&sp.x0<player.x+w&&sp.x1>player.x){hitSpan(sp,damage,false,cx);struck=true;}
 if(activeKaiju==='Sargathoth'&&feet>=groundAt(cx)-4)placeSnare(cx+player.face*(w/2+SARG.poundSnareAhead*s));
 for(const t of trainsIn(wide)){hitTrain(t,damage);struck=true;}
 for(const r of rails)if(r.alive&&Math.abs(r.y-feet)<6&&r.x0<player.x+w&&r.x1>player.x){hitRail(r,damage,false,cx);struck=true;}
 for(const s of slopes)if(s.alive&&Math.abs(slopeY(s,cx)-feet)<8&&s.x0<cx&&s.x1>cx){hitSlope(s,damage,false,cx);struck=true;}
 if(objective&&!objective.shattered&&overlaps(wide,obox()))hitObjective(damage);
 if(rival&&!rival.dead&&overlaps(wide,rival))strikeRival(damage,MV.poundKnockback,player.face);
 strikeFault(cx);strikeVents(cx);strikeSeeps(cx);if(strike.combo===3&&feet>=groundAt(cx)-4)breakFloodway(cx);
 burst(cx,feet-2,'#c9a77c',strike.combo===3?14:7);shake=Math.max(shake,strike.combo===3?6:3);
 if(struck){freeze(Math.min(F.hitstopMax,F.hitstopBase+damage*F.hitstopPerDamage));gainPlate(B.plateHit);}
 action=`POUND ${strike.combo} / 3`;actionTime=.5;}
// Slam landing: the roof (or street) under the body takes the hit plus a radius around the feet, scaled by the drop.
// Returns true when the roof gave way, so the dive keeps falling into whatever is below.
function slamLand(){
 if(!dive)return false;const w=bodyWidth(),h=bodyHeight(),s=scale(combat),feet=player.y+h,cx=player.x+w/2,fall=Math.max(0,feet-dive.startY);
 const power=1+Math.min(MV.diveFallMax,fall/MV.diveFallBonus),damage=MV.diveDamage*damageMultiplier(combat)*power,radius=MV.diveRadius*s*(1+(power-1)*.4);
 const street=feet>=groundAt(cx)-1,kb=MV.diveKnockback*(combat.superTime>0?B.superKnockback:1),struck:object[]=[];let broke=false;
 for(const b of buildings){if(b.hpNow<=0)continue;
  const under=roofUnder(b,player.x,player.x+w,feet),near=street&&b.x<cx+radius&&b.x+b.w>cx-radius;
  if(!under&&!near&&!(b.kind==='tiny'&&b.x<cx+radius&&b.x+b.w>cx-radius))continue;
  const p=under??b;struck.push(b);hit(b,damage*(under?MV.diveRoofMult:.5),false,Math.sign(b.x+b.w/2-cx)||player.face,{x:Math.max(p.x+8,Math.min(p.x+p.w-8,cx)),y:under?under.y+10:b.base-20});
  if(under){spawnDebris(cx,under.y,0,6,1.6);if(b.hpNow<=0)broke=true;}}
 const zone={x:cx-radius,y:feet-radius,w:radius*2,h:radius+8};
 for(const u of military.units)if(u.hp>0&&overlaps(zone,u)){struck.push(u);hitUnit(military,u,damage,'player',kb,Math.sign(u.x+u.w/2-cx)||player.face,false,'crush');}
 for(const v of vehicles)if(v.kind==='bull'&&v.freed&&v.state==='parked'&&overlaps(zone,vehicleBox(v)))bullHurt(v,BL.slam*power,Math.sign(v.x+v.w/2-cx)||player.face);
 for(const v of vehicles)if(loose(v)&&!railTram(v)&&overlaps(zone,vehicleBox(v))){if(Math.abs(v.x+v.w/2-cx)<w*.4)flattenVehicle(v,true);else puntVehicle(v,damage*.5,Math.sign(v.x+v.w/2-cx)||player.face,false,1.8);}
 for(const g of growths)if(g.hp>0&&overlaps(zone,gbox(g)))hitGrowth(g,damage);
 strikeSyd1(zone,damage);strikeSyd2(zone,damage,true);strikeHk3(zone,damage,true);strikeFireworks(zone,damage);if(street)crackNestsNear(cx,radius);
 // A slam on a wharf takes the span out from under the feet: the dive carries on into the cove.
 if(block.wharves)for(const sp of spans)if(sp.alive&&Math.abs(sp.y-feet)<8&&sp.x0<player.x+w&&sp.x1>player.x){hitSpan(sp,sp.hp,false,cx);broke=true;}
 for(const p of roofs)if(!p.dead&&overlaps(zone,roofBox(p)))hitRoof(p,damage);
 // A slam on a bridge deck hits the span like a roof; on the street over a subway line it caves the street in.
 for(const sp of spans)if(sp.alive&&Math.abs(sp.y-feet)<6&&sp.x0<player.x+w&&sp.x1>player.x){hitSpan(sp,damage*MV.diveRoofMult,false,cx);broke=broke||!sp.alive;}
 for(const t of trainsIn(zone))hitTrain(t,damage*MV.diveRoofMult);
 for(const r of rails)if(r.alive&&Math.abs(r.y-feet)<6&&r.x0<player.x+w&&r.x1>player.x){hitRail(r,damage*MV.diveRoofMult,false,cx);broke=broke||!r.alive;}
 for(const s of slopes)if(s.alive&&Math.abs(slopeY(s,cx)-feet)<8&&s.x0<cx&&s.x1>cx){hitSlope(s,damage*MV.diveRoofMult,false,cx);broke=broke||!s.alive;}
 if(street&&breakFloodway(cx))broke=true;
 if(street&&!deckAt(cx)&&caveIn(cx,Math.max(R.pitMin,w*1.1)))broke=true;
 if(street&&!broke)sinkAround(cx);
 strikeFault(cx);strikeVents(cx);strikeSeeps(cx);
 if(objective&&!objective.shattered&&overlaps(zone,obox()))hitObjective(damage);
 if(rival&&!rival.dead&&overlaps(zone,rival)){struck.push(rival);strikeRival(damage,kb,Math.sign(rival.x+rival.w/2-cx)||player.face);}
 // On the street the impact rolls out as a short shockwave both ways.
 if(street){const grow=Math.sqrt(s),life=MV.diveWaveRange*grow*power/B.tremorSpeed;
  for(const dir of [-1,1])waves.push({x:cx+dir*w*.3,vx:dir*B.tremorSpeed,life,max:life,damage:damage*MV.diveWaveDamage,hits:new Set(),ult:false,size:MV.diveWaveSize*grow,knockback:B.tremorKnockback});}
 // Kaiban's Meteor Drop: the landing hurls a ring of rock chunks out both ways (Debris Shotgun rocks).
 if(activeKaiju==='Kaiban'){const n=MV.meteorRocks,grow=Math.sqrt(s),[a0,a1]=MV.meteorAngle,[v0,v1]=MV.meteorSpeed;
  for(let i=0;i<n;i++){const dir=i%2?1:-1,t=Math.floor(i/2)/Math.max(1,Math.floor(n/2)-1),a=(a0+(a1-a0)*t+(Math.random()-.5)*8)*Math.PI/180,sp=(v1-(v1-v0)*t)*grow*Math.min(1.6,power)*(.9+Math.random()*.2);
   rocks.push({x:cx+dir*w*.25,y:feet-6*s,vx:dir*Math.cos(a)*sp,vy:-Math.sin(a)*sp,life:B.debrisLife*grow*1.3,damage:MV.meteorDamage*damageMultiplier(combat)*power,knockback:B.debrisKnockback,spin:Math.random()*6,size:(6+Math.random()*5)*grow,meteor:fall>=BL.rockFall});}}
 // Tlézcatl's Magma Dive: the crash splashes molten globs both ways and, on the street, leaves a lava pool under him.
 if(activeKaiju==='Tlézcatl')splashLava(cx,feet,w*.3,power,MV.lavaGlobs,street?w*MV.lavaPoolWidth:0,14);
 // Myrmex's Sting Dive: the stinger stabs in and the impact bursts into a poison cloud, bigger the further he fell (and, on the
 // street, a venom puddle).
 if(isMyrmex())burstVenom(cx,feet-10,Math.min(1,(power-1)/MV.diveFallMax),player.face);
 // Belial's Acid Pounce: the impact bursts his gland. Everything the slam struck is soaked to pounceStacks of corrosion (one more on
 // a pounceFullPower drop), applied after the hit so the slam itself isn't boosted; on the street it leaves a row of acid puddles.
 if(isBelial())acidPounce(struck,cx,feet,w,power,street);
 // Sargathoth's Anchor Drop: he lands on a ship's anchor. Ground troops, driving cars and the rival in the landing radius are Tangled, the chain lays snares to either side, and a big drop wraps the buildings it touched.
 if(activeKaiju==='Sargathoth')anchorDrop(cx,feet,zone,power,street,struck);
 burst(cx,feet-3,'#c9a77c',18+Math.round(power*6));spawnChunks(cx,feet-6,1,'#8d7a66',3);spawnChunks(cx,feet-6,-1,'#8d7a66',3);
 shake=Math.max(shake,6+power*4);freeze(.05+power*.02);
 // A form's own slamLand starts at impact; otherwise borrow heavySlam from its crash frames.
 attack=hasAnim(activeKaiju,'slamLand',combat.stage)?{anim:'slamLand',t:0}:{anim:hasAnim(activeKaiju,'heavySlam',combat.stage)?'heavySlam':'jumpLand',t:hasAnim(activeKaiju,'heavySlam',combat.stage)?animDuration(activeKaiju,'heavySlam',combat.stage)*.35:0};
 combat.cooldown=Math.max(combat.cooldown,MV.diveCooldown);action=broke?'SLAM · CRASHED THROUGH':(activeKaiju==='Kaiban'?'METEOR DROP':activeKaiju==='Tlézcatl'?'MAGMA DIVE':isBelial()?'ACID POUNCE':isMyrmex()?'STING DIVE':activeKaiju==='Sargathoth'?'ANCHOR DROP':power>1.8?'MEGA SLAM':'SLAM');actionTime=.9;
 // A cannonball form keeps rolling if a direction was touched at any point in the dive (street or rooftop).
 const steer=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)||dive.dir;
 if(!broke&&steer&&canRoll()){roll={dir:steer,t:MV.rollSeconds,t0:dive.t0,power,bounced:false,hits:new Set()};player.face=steer;attack=null;action='CANNONBALL';actionTime=1;}
 return broke;}
function anchorDrop(cx:number,feet:number,zone:{x:number,y:number,w:number,h:number},power:number,street:boolean,struck:object[]){
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&!NAVAL_UNITS.has(u.type)&&overlaps(zone,u))tangle(u);
 for(const v of vehicles)if(v.state==='driving'&&overlaps(zone,vehicleBox(v)))tangle(v);
 if(rival&&!rival.dead&&overlaps(zone,rival))tangle(rival);
 if(power>=SARG.anchorBigPower)for(const o of struck)if(isBuilding(o)&&(o as {hpNow:number}).hpNow>0)tangle(o);
 if(street){const gap=SARG.anchorSnareSpacing*Math.sqrt(scale(combat));for(let i=1;i<=SARG.anchorSnares;i++)for(const dir of [-1,1])placeSnare(cx+dir*gap*i);}
 burst(cx,feet-8,'#b86a2a',10);burst(cx,feet-4,'#79ad91',10);}
function acidPounce(struck:object[],cx:number,feet:number,w:number,power:number,street:boolean){
 const st=Math.min(B.corrodeMax,MV.pounceStacks+(power>=MV.pounceFullPower?1:0));
 for(const o of struck){const d=o as {hpNow?:number,hp?:number};if((d.hpNow??1)<=0||(d.hp??1)<=0)continue;corrode(o,0);const c=corr.get(o)!;c.expo=Math.max(c.expo,st*B.corrodePerStack);c.stacks=Math.max(c.stacks,st);}
 if(street){const pw=w*MV.pouncePoolWidth*Math.min(1.5,power),cell=Math.round(B.vomitPuddleCell*Math.sqrt(scale(combat)));for(let x=cx-pw/2;x<cx+pw/2;x+=cell)acidPuddle(x);}
 burst(cx,feet-6,'#b8e63a',14+Math.round(power*5));killDrones(cx,feet-w*.3,w*MV.pouncePoolWidth*.6);if(eiffel)legPounce(cx,feet);}
// Tlézcatl's lava splash (Magma Dive landing, heavy slam): n molten globs out both ways from x0±spread at the feet, plus an
// optional pool of width poolW under the impact (street only) and a spray of molten sparks.
function splashLava(x0:number,feet:number,spread:number,power:number,n:number,poolW:number,sparks:number){
 const s=scale(combat),grow=Math.sqrt(s),[a0,a1]=MV.lavaAngle,[v0,v1]=MV.lavaSpeed,dm=damageMultiplier(combat);
 for(let i=0;i<n;i++){const dir=i%2?1:-1,t=Math.floor(i/2)/Math.max(1,Math.floor(n/2)-1),a=(a0+(a1-a0)*t+(Math.random()-.5)*10)*Math.PI/180,sp=(v1-(v1-v0)*t)*grow*Math.min(1.6,power)*(.85+Math.random()*.3);
  globs.push({x:x0+dir*spread,y:feet-8*s,vx:dir*Math.cos(a)*sp,vy:-Math.sin(a)*sp,life:2,damage:MV.lavaDamage*dm*power,size:(4+Math.random()*3)*grow});}
 if(poolW>0)addPool(x0,poolW,MV.lavaPoolDamage*dm*power);
 for(let k=0;k<sparks&&particles.length<C.particleCap;k++)particles.push({x:x0+(Math.random()-.5)*spread*2,y:feet-4,vx:(Math.random()-.5)*260,vy:-(80+Math.random()*220)*grow,life:.3+Math.random()*.4,color:['#ffd34d','#ff8a1f','#e8401a'][k%3],size:2+Math.floor(Math.random()*4)});}
// At most 12 Magma Dive pools at once; the Eruption's rain keeps its own 24 (oldest cool first). Flame Jet fires are capped separately.
// On a `rock` stretch (volcanic ground, src/config.ts ROCK) a pool lasts ROCK.poolLife x longer and spreads ROCK.spread x wider.
const onRock=(x:number)=>!!block.rock?.some(([a,z])=>x>=a&&x<z);
function addPool(cx:number,w:number,damage:number,ult=false,life=MV.lavaPoolSeconds,lava=true){if(lava)lightBoatsNear(cx-w/2,cx+w/2);if(lava&&floodCrust(cx,w))return;const rock=onRock(cx);if(rock){life*=ROCK.poolLife;w*=ROCK.spread;}pools.push({x:cx-w/2,w,life,max:life,damage,hits:new Map(),ult,rock});
 const mine=pools.filter(p=>!p.fire&&!!p.ult===ult);if(mine.length>(ult?24:12))pools.splice(pools.indexOf(mine[0]),1);}
// Lava pools burn everything standing in them on the street (troops, cars, newsstands, growths, the rival, the objective).
function tickPools(dt:number){for(const p of pools){p.life-=dt;const zh=16*(p.size??1),zone={x:p.x,y:groundAt(p.x)-zh,w:p.w,h:zh+2},kb=p.fire||p.acid||p.venom?8:20,every=p.tick??MV.lavaPoolTick;
  if(p.acid){for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u))corrode(u,dt,!!p.ult);if(rival&&!rival.dead&&overlaps(zone,rival))corrode(rival,dt,!!p.ult);}
  if(p.venom){for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u))poisonTarget(u);if(rival&&!rival.dead&&overlaps(zone,rival))poisonTarget(rival);}
  const tick=(o:object,f:()=>void)=>{if(time-(p.hits.get(o)??-9)<every)return;p.hits.set(o,time);f();};
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u))tick(u,()=>hitUnit(military,u,p.damage,'player',kb,Math.sign(u.x+u.w/2-(p.x+p.w/2))||1,p.ult,p.ult?'ultimate':'ranged'));
  for(const v of vehicles)if(loose(v)&&!(v.calm>0)&&overlaps(zone,vehicleBox(v)))tick(v,()=>puntVehicle(v,p.damage*.3,Math.sign(v.x+v.w/2-(p.x+p.w/2))||1,p.ult));
  for(const b of buildings)if(b.kind==='tiny'&&b.hpNow>0&&hitsBox(b,zone))tick(b,()=>p.acid?acidly(()=>hit(b,p.damage,p.ult)):hit(b,p.damage,p.ult));
  for(const g of growths)if(g.hp>0&&overlaps(zone,gbox(g)))tick(g,()=>hitGrowth(g,p.damage));
  if(objective&&!objective.shattered&&overlaps(zone,obox())){if(p.acid&&objective.iron)corrode(objective,dt,!!p.ult);tick(objective,()=>p.acid?acidly(()=>hitObjective(p.damage)):hitObjective(p.damage));}
  if(rival&&!rival.dead&&overlaps(zone,rival))tick(rival,()=>strikeRival(p.damage,kb,Math.sign(rival!.x+rival!.w/2-(p.x+p.w/2))||1,p.ult));
  if(particles.length<C.particleCap&&Math.random()<(p.fire?.35:p.acid?.2:.5)*p.life/p.max)particles.push({x:p.x+Math.random()*p.w,y:groundAt(p.x+Math.random()*p.w)-3,vx:(Math.random()-.5)*(p.acid?10:30),vy:-(p.acid?10+Math.random()*25:30+Math.random()*70),life:.25+Math.random()*.3,color:p.acid?(Math.random()<.5?'#c8f03a':'#e6ff8a'):Math.random()<.5?'#ffb13b':'#e8401a',size:2+Math.floor(Math.random()*2)});}
 pools=pools.filter(p=>p.life>0);}
function canRoll(){return spinFrom(activeKaiju,'dive',combat.stage)!=null;}
// Run + S: curl up on the spot and roll the way you are running (no slam, so base power).
function startRoll(){if(roll||dive||!player.grounded||clingTo||held||!canAct(combat)||combat.charging||!canRoll())return false;
 roll={dir:player.face,t:MV.rollSeconds,t0:time-(spinFrom(activeKaiju,'dive',combat.stage)??0),power:1,bounced:false,hits:new Set()};attack=null;
 burst(player.x+bodyWidth()/2,player.y+bodyHeight()-4,'#c9a77c',10);action='CANNONBALL';actionTime=1;return true;}
// The roll ends by bursting out of the ball: from the squash when it smacks a wall, else from the rebound frame.
function endRoll(squash:boolean){if(!roll)return;roll=null;
 if(hasAnim(activeKaiju,'slamLand',combat.stage))attack={anim:'slamLand',t:squash?0:animDuration(activeKaiju,'slamLand',combat.stage)*3/8};}
// Rolling: everything the ball runs over is hit once per roll; walls are handled in the movement step.
function tickRoll(w:number,h:number){if(!roll)return;
 const s=scale(combat),box={x:player.x-4*s,y:player.y,w:w+8*s,h},dmg=MV.rollDamage*damageMultiplier(combat)*roll.power,kb=MV.rollKnockback*(combat.superTime>0?B.superKnockback:1),r=roll,first=(o:object)=>!r.hits.has(o)&&(r.hits.add(o),true);
 for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(box,u)&&first(u))hitUnit(military,u,dmg,'player',kb,r.dir,false,'melee');
 for(const v of vehicles)if(loose(v)&&overlaps(box,vehicleBox(v))&&first(v))puntVehicle(v,dmg,r.dir,false,1.5);
 for(const b of buildings)if(b.kind==='tiny'&&b.hpNow>0&&hitsBox(b,box)&&first(b))hit(b,b.hpNow,false,r.dir);
 for(const g of growths)if(g.hp>0&&overlaps(box,gbox(g))&&first(g))hitGrowth(g,dmg);
 if(objective&&!objective.shattered&&overlaps(box,obox())&&first(objective))hitObjective(dmg);
 if(rival&&!rival.dead&&overlaps(box,rival)&&first(rival))strikeRival(dmg,kb,r.dir);
 if(player.grounded&&particles.length<C.particleCap&&Math.random()<.7)particles.push({x:player.x+w/2-r.dir*w*.35,y:player.y+h-3,vx:-r.dir*(60+Math.random()*120),vy:-(40+Math.random()*100),life:.3+Math.random()*.25,color:Math.random()<.5?'#c9a77c':'#a8957a',size:2+Math.floor(Math.random()*4)});}
function startDive(){if(dive||player.grounded||clingTo||held||!canAct(combat)||combat.charging)return false;
 // A dive out of a running leap already rolls the way you were going; touching A/D during the dive (re)latches it.
 dive={startY:player.y+bodyHeight(),t0:time,dir:airRun?player.face:(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),hits:new Set()};player.vy=Math.max(player.vy,MV.diveSpeed*Math.sqrt(scale(combat)));airRun=false;attack=null;action='DIVE';actionTime=.5;return true;}
// Mantle: up onto the roof of `b` from the wall, nudged a little inboard of the edge.
// If the body would end up inside a higher tier (the ledge is too narrow for it), it doesn't stand: it grabs that tier's wall
// and keeps climbing. Returns whether it mantled.
function mantle(b:NonNullable<typeof clingTo>,p:HitPart,w:number,h:number){
 const y=p.y-h-.01,x=Math.max(p.x-w*.4,Math.min(p.x+p.w-w*.6,player.x+(player.x+w/2<p.x+p.w/2?w*.3:-w*.3)));
 const next=solidParts(b).find(q=>q!==p&&overlaps({x,y,w,h},q));
 if(next){const west=player.x+w/2<next.x+next.w/2,nx=west?next.x-w:next.x+next.w;
  // Only a step across a ledge; anything further (under an overhang) just keeps hanging where it is.
  if(next.y<p.y&&Math.abs(nx-player.x)<=w){player.x=nx;clingTo=b;clingPart=next;mantled=false;}return false;}
 player.y=y;player.x=x;player.vy=0;clingTo=null;clingPart=null;mantled=true;return true;}
function performStrike(strike:Strike|null,late=false){
 if(!strike||mode!=='playing')return;
 const {kind,damage}=strike;player.pose=kind==='heavy'?.3:.18;
 // Crouched light on any footing (street or rooftop) is the Pound: it beats down on what is under your feet.
 if(kind==='light'&&player.crouched&&player.grounded&&!clingTo&&!poleExtra){pound(strike);return;}
 if(!late)attack=kind==='light'?{anim:clingTo?'climbPunch':LIGHT_ANIMS[strike.combo-1],t:0}:kind==='heavy'?{anim:'heavySlam',t:0}:{anim:player.crouched?'rangedCrouch':'rangedStand',t:0};
 const w=bodyWidth(),h=bodyHeight(),y=player.y+h*.45;
 // Sargathoth on the ground: Undertow. The wave crests, then crashes; the hit and the surge leave on the crash frame.
 const undertowing=kind==='heavy'&&activeKaiju==='Sargathoth'&&player.grounded&&!clingTo;
 // MechaKaiban: the heavy is the Thruster Stampede (a short shoulder check); every light punch fires the thrusters (cosmetic).
 if(kind==='heavy'&&isMecha()&&!clingTo&&!late){mkStartCheck(strike);return;}
 if(kind==='light'&&isMecha())mkThrusterFx(-player.face,.8);
 // Atomotitan's heavy is a drawn tail swing: the hit waits for the smack frame (heavySlam's impact), like the Undertow's crash.
 if((undertowing||kind==='heavy'&&activeKaiju==='Atomotitan'&&!clingTo)&&!late){const t=animImpact(activeKaiju,'heavySlam',combat.stage);if(t>0){undertow={t,strike};return;}}
 if(undertowing){const grow=Math.sqrt(scale(combat)),life=SARG.surgeRange*grow/SARG.surgeSpeed;
  waves.push({x:player.x+w/2+player.face*w*.6,vx:player.face*SARG.surgeSpeed,life,max:life,damage:damage*SARG.surgeDamage,hits:new Set(),ult:false,size:B.tremorSize*grow,knockback:B.tremorKnockback});
  if(strike.charge/B.maxCharge>=SARG.undertowSnareCharge)for(let i=0;i<SARG.undertowSnares;i++)placeSnare(player.x+w/2+player.face*(w*.6+(i+1)*SARG.undertowSnareSpacing*scale(combat)));}
 // Mogurodon on the ground: Tremor Slam instead of a quill. Airborne or clinging he still flicks a quill (his only anti-air ranged).
 if(kind==='ranged'&&activeKaiju==='Mogurodon'&&player.grounded&&!clingTo){attack={anim:'rangedSlam',t:0};player.pose=.3;combat.rangedCooldown=B.tremorCooldown;
  tremor={t:animImpact(activeKaiju,'rangedSlam',combat.stage),dir:player.face};if(tremor.t<=0)launchTremor();return;}
 // Tlézcatl on the ground: Flame Jet (held). Airborne or clinging he fires the shared single shot.
 if(kind==='ranged'&&activeKaiju==='Tlézcatl'&&player.grounded&&!clingTo){attack=null;startJet();return;}
 // Belial on the ground: Acid Vomit (held), on the same machinery. Airborne or clinging he fires the shared single shot.
 if(kind==='ranged'&&activeKaiju==='Belial'&&player.grounded&&!clingTo){attack=null;startJet();return;}
 // Atomotitan on the ground: Fission Beam (hold to charge, release to fire). Airborne or clinging he fires the shared single shot.
 if(kind==='ranged'&&isAtomo()&&player.grounded&&!clingTo){attack=null;startJet();return;}
 // Kaiban on the ground: Debris Shotgun. The rocks leave on the scoop's impact frame (the tusks wrenching up out of the street).
 // Airborne or clinging there is no street to scoop, so he fires the shared single shot like everyone else.
 if(kind==='ranged'&&activeKaiju==='Kaiban'&&player.grounded&&!clingTo){combat.rangedCooldown=B.debrisCooldown;
  debris={t:animImpact(activeKaiju,player.crouched?'rangedCrouch':'rangedStand',combat.stage),dir:player.face};if(debris.t<=0)launchDebris();return;}
 // Sargathoth airborne or clinging: Bladder Bomb. The bladder leaves on the throw strip's impact frame (a wall-clinging throw reuses the same strip).
 if(kind==='ranged'&&activeKaiju==='Sargathoth'&&(!player.grounded||clingTo)){if(bladderT)return;attack={anim:'bladderThrow',t:0};player.pose=.3;combat.rangedCooldown=SARG.bladderCooldown;
  bladderT={t:animImpact(activeKaiju,'bladderThrow',combat.stage),dir:player.face};if(bladderT.t<=0)launchBladder();return;}
 // Sargathoth on the ground: Kelp Line.
 if(kind==='ranged'&&activeKaiju==='Sargathoth'&&player.grounded&&!clingTo){startLine();return;}
 // Myrmex: L starts brewing a Venom Bomb (thrown on release), on the ground, in the air or on a wall.
 if(kind==='ranged'&&isMyrmex()){if(!brew&&!spit){attack=null;brew={t:0};}return;}
 if(kind==='ranged'){if(shots.length<B.rangedMax)shots.push({x:player.x+w/2+player.face*w*.52,y,vx:player.face*C.projectileSpeed,life:1.8,damage,knockback:strike.knockback});return;}
 const lash=kind==='light'&&activeKaiju==='Sargathoth'&&!clingTo,reach=(C.meleeReach+(kind==='heavy'?20:0))*scale(combat)*(lash?(SARG.lashReachStage[combat.stage]??SARG.lashReach)[strike.combo-1]??1:1)*(undertowing?SARG.undertowReachStage[combat.stage]??SARG.undertowReach:1)+poleExtra;
 const box={x:player.face===1?player.x+w-10:player.x-reach+10,y:player.y-8,w:reach,h:h+16};swingBox={b:box,t:time};
 if(objective&&!objective.shattered&&overlaps(box,obox()))hitObjective(damage);
 popBalloonsIn(box);
 if(rival&&!rival.dead&&overlaps(box,rival)){strikeRival(kind==='ranged'?damage:damage*meleeVuln(rival),strike.knockback,player.face);if(rival.dead)return;}
 let struck=rival&&!rival.dead&&overlaps(box,rival);
 const reel=lash&&strike.combo===3;
 for(const u of military.units)if(u.hp>0&&overlaps(box,u)){hitUnit(military,u,kind==='ranged'?damage:damage*meleeVuln(u),'player',reel?0:strike.knockback,player.face,false,strike.kind==='ranged'?'ranged':'melee');struck=true;
  // Kelp-blade whip: wraps what it hits and hauls it in to his feet.
  if(reel&&u.hp>0&&!UNITS[u.type].air){const edge=player.face===1?player.x+w+SARG.lashPull*scale(combat):player.x-SARG.lashPull*scale(combat)-u.w;u.x=player.face===1?Math.min(u.x,edge):Math.max(u.x,edge);}}
 if(struck)freeze(Math.min(F.hitstopMax,F.hitstopBase+damage*F.hitstopPerDamage));
 for(const p of military.projectiles)if(!p.dead&&overlaps(box,{x:p.x-7,y:p.y-7,w:14,h:14}))intercept(military,p);
 for(const v of vehicles)if(loose(v)&&!railTram(v)&&overlaps(box,vehicleBox(v)))puntVehicle(v,damage,player.face);
 for(const b of buildings){const p=b.hpNow>0?partHit(b,box):null;if(p){struck=true;hit(b,damage,false,player.face,{x:player.face===1?Math.max(p.x,box.x)+10:Math.min(p.x+p.w,box.x+box.w)-10,y:y});}}
 if(kind==='heavy'&&player.grounded&&!swimming&&!onSeabed())for(const b of booms)if(!b.down&&overlaps(box,boomBox(b))){hitBoom(b);struck=true;}
 if(struck&&kind!=='ranged')gainPlate(B.plateHit);
 for(const g of growths)if(g.hp>0&&overlaps(box,gbox(g)))hitGrowth(g,damage);
 strikeSyd1(box,damage);strikeSyd2(box,damage);strikeHk3(box,damage,kind==='heavy');strikeFireworks(box,damage);
 for(const p of roofs)if(!p.dead&&overlaps(box,roofBox(p)))hitRoof(p,damage);
 // Bridge decks take melee only from beside or below (a span you stand on is pounded or slammed, never punched by accident).
 for(const t of trainsIn(box))hitTrain(t,damage);
 for(const s of slopes)if(s.alive&&overlaps(box,slopeBox(s))&&!(player.grounded&&Math.abs(player.y+h-slopeY(s,player.x+w/2))<8&&player.x+w/2>s.x0&&player.x+w/2<s.x1))hitSlope(s,damage,false,player.x+w/2+player.face*reach*.6);
 for(const r of rails)if(r.alive&&overlaps(box,railBox(r))&&!(player.grounded&&Math.abs(player.y+h-r.y)<6&&player.x+w>r.x0&&player.x<r.x1))hitRail(r,damage,false,player.x+w/2+player.face*reach*.6);
 for(const sp of spans)if(sp.alive&&overlaps(box,spanBox(sp))&&!(player.grounded&&Math.abs(player.y+h-sp.y)<6&&player.x+w>sp.x0&&player.x<sp.x1))hitSpan(sp,damage,false,player.x+w/2+player.face*reach*.6);
 burst(player.x+w/2+player.face*reach*.8,y,kind==='heavy'?'#f2a8cb':'#d7f396',strike.combo===3?12:5);
 // Tlézcatl's heavy slams lava out of the ground in front of him: a smaller Magma Dive splash that grows with the charge.
 if(kind==='heavy'&&activeKaiju==='Tlézcatl'&&player.grounded&&!clingTo){const feet=player.y+h,c=strike.charge/B.maxCharge;
  splashLava(player.x+w/2+player.face*reach*.6,feet,w*.15,MV.heavyLavaPower[0]+(MV.heavyLavaPower[1]-MV.heavyLavaPower[0])*c,MV.heavyLavaGlobs+(c>.8?2:0),feet>=groundAt(player.x+w/2)-1?w*MV.heavyLavaPoolWidth:0,8);}
 if(kind==='light'){action=`LIGHT COMBO ${strike.combo} / 3`;actionTime=.5;}
 if(kind==='heavy'){shake=strike.charge>B.maxCharge*.8?7:3;action=strike.charge>B.maxCharge*.8?'CHARGED HEAVY': 'HEAVY IMPACT';actionTime=.7;}
}
// First player-caused wreck of a vehicle pays out once (traffic pays less, so passing cars can't be farmed). No crystals.
function rewardVehicle(v:Vehicle,fromUltimate=false){if(v.rewarded)return;v.rewarded=true;award(Math.round((v.label==='bull head'?BL.headPoints:VEHICLE_SPECS[v.kind].points)*(v.traffic?VC.trafficPoints:1)));creditDamage(combat,M.carHP,'player',fromUltimate);}
function flattenVehicle(v:Vehicle,playerCaused=true,fromUltimate=false){if(v.kind==='bull'||v.kind==='ball'||v.kind==='pole'||v.kind==='stone')return;if(v===held)held=null;
 // The rider's own landing or pound never sinks a boat built to carry it (HKG card 2).
 if(v.kind==='trajinera'){if(isBateau(v)){if(playerCaused&&riderBoat(v))return;sinkBoat(v,playerCaused);return;}smashBoat(v,playerCaused,fromUltimate);return;}
 if(v.kind==='lamp'){if(upright(v)){uproot(v);v.state='wreck';v.angle=player.face>0?0:Math.PI;v.y=groundAt(v.x+v.w/2)-v.h;spawnChunks(v.x+v.w/2,groundAt(v.x+v.w/2)-8,player.face,'#e9d6a2',3);if(playerCaused)rewardVehicle(v,fromUltimate);}return;}if(playerCaused&&!v.rewarded)wreckFeel(v,player.face,false,fromUltimate);v.state='flat';v.angle=0;v.vx=v.vy=0;v.y=groundAt(v.x+v.w/2)-v.h;
 burst(v.x+v.w/2,groundAt(v.x+v.w/2)-6,playerCaused?'#e6b983':'#b5aa8e',playerCaused?8:4);if(playerCaused)rewardVehicle(v,fromUltimate);}
// Punt: a hit sends the vehicle tumbling as a projectile that damages whatever it crashes into.
function puntVehicle(v:Vehicle,damage:number,dir:number,fromUltimate=false,lift=1){if(riderBoat(v))return;
 if(v.kind==='bull')return;
uproot(v);v.shield=VC.puntShield;v.calm=VC.sustainedCalm;const fresh=!v.rewarded;const m=Math.sqrt(mass(v));launch(v,dir*(VC.kickSpeed+damage*1.4)/m,-(VC.kickLift+damage*.8)*lift/m,fromUltimate?0:damage*VC.kickDamage*mass(v));
 spawnChunks(v.x+v.w/2,v.y+v.h/2,dir,v.color,3);if(fresh)wreckFeel(v,dir,true,fromUltimate);rewardVehicle(v,fromUltimate);}
// A civilian vehicle's first wreck lands like a military kill: hit-stop, shake, camera kick, fireball, debris, scorch.
// Punted ones catch fire and burn as they tumble.
function wreckFeel(v:Vehicle,dir:number,airborne:boolean,fromUltimate=false){
 if(!CIVILIAN.has(v.kind))return;const m=mass(v),cx=v.x+v.w/2,cy=v.y+v.h/2;
 // Crushed underfoot is a crunch (a troop-stomp's beat); knocked flying is a full kill hit-stop.
 // Stomping along a parked row crunches once, not per car (the echo rule).
 if(!fromUltimate){if(airborne)freeze(Math.min(MF.deathHitstopMax,MF.deathHitstop+m*MF.deathHitstopPerMass));else if(time-lastFreeze>=F.hitstopEcho)freeze(VC.crushHitstop);}
 shake=Math.max(shake,3+m*1.6);kick(dir*(2+m*1.6),-(1+m*.6));
 fireball(cx,cy,VC.wreckFireball+m*VC.wreckPerMass);fireball(cx+dir*v.w*.25,cy-v.h*.3,(VC.wreckFireball+m*VC.wreckPerMass)*.6);
 burst(cx,cy,'#ffcf73',6+m*2);burst(cx,cy,'#5e6460',4+m);spawnChunks(cx,cy,dir,v.color,Math.round(2+m*2),1+m*.15);
 decal(cx-v.w*.6,v.w*1.2,'scorch');if(airborne)v.burn=MF.wreckBurn;}
// A thrown road vehicle goes off on its first impact: a blast that wrecks military, buildings, the rival, objectives,
// growths and other vehicles around it, then it bounces on as a burning wreck.
function detonate(v:Vehicle){
 if(!v.thrown)return;v.thrown=false;const m=mass(v),cx=v.x+v.w/2,cy=v.y+v.h/2,dir=Math.sign(v.vx)||player.face;
 const r=VC.blastRadius+m*VC.blastPerMass,dmg=VC.blastDamage*impact(v)*damageMultiplier(combat),zone={x:cx-r,y:cy-r,w:r*2,h:r*2};
 blast(military,cx,cy,r,dmg,'player');popBalloonsIn(zone);
 for(const b of buildings)if(solid(b)&&!v.hits.has(b)&&hitsBox(b,zone)){v.hits.add(b);hit(b,dmg*.6,false,dir,{x:cx,y:cy},true);}
 if(rival&&!rival.dead&&!v.hits.has(rival)&&overlaps(zone,rival)){v.hits.add(rival);strikeRival(dmg*.6,220,dir);}
 if(objective&&!objective.shattered&&!v.hits.has(objective)&&overlaps(zone,obox())){v.hits.add(objective);hitObjective(dmg*.6);}
 for(const g of growths)if(g.hp>0&&!v.hits.has(g)&&overlaps(zone,gbox(g))){v.hits.add(g);hitGrowth(g,dmg*.6);}
 for(const p of roofs)if(!p.dead&&!v.hits.has(p)&&overlaps(zone,roofBox(p))){v.hits.add(p);hitRoof(p,dmg*.6);}
 for(const sp of spans)if(sp.alive&&!v.hits.has(sp)&&overlaps(zone,spanBox(sp))){v.hits.add(sp);hitSpan(sp,dmg*.6,false,cx);}
 for(const t of trainsIn(zone))if(!v.hits.has(t)){v.hits.add(t);hitTrain(t,dmg);}
 for(const r of rails)if(r.alive&&!v.hits.has(r)&&overlaps(zone,railBox(r))){v.hits.add(r);hitRail(r,dmg*.6,false,cx);}
 for(const s of slopes)if(s.alive&&!v.hits.has(s)&&overlaps(zone,slopeBox(s))){v.hits.add(s);hitSlope(s,dmg*.6,false,cx);}
 for(const o of vehicles)if(o!==v&&loose(o)&&!v.hits.has(o)&&overlaps(zone,vehicleBox(o))){v.hits.add(o);o.hits.add(v);puntVehicle(o,dmg*.4,Math.sign(o.x+o.w/2-cx)||dir,false,1.5);}
 // The blast is a main event, not a follow-up hit, so it freezes even inside the echo window.
 {const e=echo;echo=false;freeze(Math.min(MF.deathHitstopMax,MF.deathHitstop+m*MF.deathHitstopPerMass+MF.deathHitstopBig));echo=e;}
 shake=Math.max(shake,(4+m*1.8)*1.45);kick(dir*(3+m*1.6)*1.45,-(2+m*.6)*1.45);
 fireball(cx,cy,r*.75,true);fireball(cx+dir*v.w*.3,cy-v.h*.4,r*.45,true);fireball(cx-dir*v.w*.3,cy-v.h*.2,r*.35,true);
 burst(cx,cy,'#ffcf73',12+m*3);burst(cx,cy,'#5e6460',8+m*2);spawnChunks(cx,cy,dir,v.color,Math.round(4+m*2),1.2+m*.15);spawnChunks(cx,cy,-dir,'#3c4945',3,1.2);
 if(cy>groundAt(cx)-80)decal(cx-r*.5,r,'scorch');
 v.damage=0;v.vx*=VC.blastKeep;v.vy=Math.min(v.vy,-VC.blastBounce/Math.sqrt(m));v.spin=dir*(8+Math.random()*6);v.burn=MF.wreckBurn;
 action=`${v.kind.toUpperCase()} DETONATED`;actionTime=.9;}
function grabBox(){const w=bodyWidth(),reach=VC.grabReach*scale(combat)*(activeKaiju==='Sargathoth'?SARG.grabReachStage[combat.stage]??SARG.grabReach:1),gx=player.face>0?player.x+w*.5:player.x-reach;
 // Over banded water the reach is down to just under the surface, where boats float (not down at the bed).
 const s=bands()?waterAt(gx+(w*.5+reach)/2):null,base=s!==null&&submerged(gx+(w*.5+reach)/2)?Math.min(groundAt(gx),s+12):groundAt(gx);
 return {x:gx,y:base-46,w:w*.5+reach,h:46};}
// Lifting a small structure destroys it for score/quota on the spot and leaves no rubble.
function liftBuilding(b:typeof buildings[number]){const r=damageBuilding(b,b.hpNow);award(r.points);creditDamage(combat,r.damage,'player');releaseOccupants(population,buildings.indexOf(b),b.x+b.w/2);b.collapse=0;b.lifted=true;exploreReward(b,false);}
const UNIT_COLORS:Record<string,string>={gunboat:'#7f8b8f',destroyer:'#6f7c82',boat:'#e6eaec',patrol:'#557288',apc:'#7b8c61',tank:'#65795b',artillery:'#65795b',cannon:'#e7ebee',walker:'#7d90a3'};
// A tree pulled out of the ground is a lamp-kind prop (laid flat, thrown crown first, spears what it hits) drawn as a tree.
function uprootedTree(b:typeof buildings[number]){const v=makeProp(nextVehicle++,'lamp',b.x,b.color,'tree');v.w=Math.max(12,Math.round(b.w*.55));v.h=Math.round(b.h*.95);v.y=groundAt(b.x+b.w/2)-v.h;v.mass=1;return v;}
// The Charging Bull (src/config.ts BULL) is hurt by deliberate force only: its own landing, a slam or pound once it is pried loose, Meteor Drop
// rocks, another heavy prop thrown into it, or its own flight into a building or target. `bullHurt` is the only place its hp goes down.
let bullBroken=false,bullBreaks=0,bullHinted=false,bullBumpT=0,bullLastX=0;
function bullHurt(v:Vehicle,dmg:number,dir:number){
 if(v.kind!=='bull'||v.hp===undefined||v.hp<=0||v.state==='held'||bullBroken||dmg<1)return;
 v.hp=Math.max(0,v.hp-dmg);const cx=v.x+v.w/2,cy=v.y+v.h/2,r=v.hp/BL.hp;
 if(v.hp<=0){breakBull(v,dir);return;}
 spawnChunks(cx,cy,dir,'#8a6a42',3,1.1);burst(cx,cy,'#d7b36a',5);shake=Math.max(shake,5);freeze(.05);
 action=r<BL.hornAt?'HORN SNAPPED':r<BL.crackAt?'CRACKING':r<BL.dentAt?'DENTED':'CLANG';actionTime=.8;}
function breakBull(v:Vehicle,dir:number){
 bullBroken=true;bullBreaks++;if(v===held)held=null;const cx=v.x+v.w/2,gy=groundAt(cx);vehicles=vehicles.filter(o=>o!==v);
 spawnChunks(cx,gy-v.h*.5,dir,'#5b4a3a',10,1.7);spawnChunks(cx,gy-v.h*.5,-dir,'#8a6a42',8,1.5);burst(cx,gy-v.h*.5,'#d7b36a',16);burst(cx,gy-6,'#b1ac91',12);
 shake=Math.max(shake,16);freeze(F.hitstopTopple);banner={label:'THE BULL IS DOWN',side:0,life:2.6};award(BL.breakPoints);heatUp(14);
 // The horns are all that is left standing: a small lamp-style prop, a payoff throw.
 const head=makeProp(nextVehicle++,'lamp',cx-18,'#8a6a42','bull head');head.w=36;head.h=12;head.mass=1.2;head.rewarded=false;head.state='wreck';head.y=gy-head.h;head.x=cx-head.w/2;vehicles.push(head);}
// Per frame: the clang when the kaiju walks into the (still bolted-down) Bull, and the one-time "GRAB" hint when it first comes within reach.
function tickBull(dt:number){
 bullBumpT=Math.max(0,bullBumpT-dt);const moved=Math.abs(player.x-bullLastX)>.4;bullLastX=player.x;
 const v=vehicles.find(o=>o.kind==='bull'&&o.state==='parked');if(!v||!canAct(combat))return;
 const body={x:player.x+bodyWidth()*.2,y:player.y,w:bodyWidth()*.6,h:bodyHeight()};
 if(moved&&player.grounded&&bullBumpT<=0&&overlaps(body,vehicleBox(v))){bullBumpT=BL.bump;shake=Math.max(shake,4);burst(v.x+v.w/2,v.y+v.h*.5,'#d7b36a',4);action='CLANG';actionTime=.5;}
 if(!bullHinted&&bullCarrier()&&!banner&&overlaps({x:grabBox().x-BL.hintReach,y:grabBox().y,w:grabBox().w+BL.hintReach*2,h:grabBox().h},vehicleBox(v))){bullHinted=true;banner={label:'GRAB · THE BULL',side:0,life:2.4};}}
const bullCarrier=()=>(rosterInfo(activeKaiju)?.ratings[0]??0)>=BL.minStrength;
// H grabs the nearest thing in reach: loose vehicles/wrecks, enemy ground vehicles, or small structures.
function tryGrab(){if(held||!canAct(combat)||combat.charging||clingTo||combat.ultimateTime>0)return false;
 // Ranked by gap from the body's leading edge, so what is directly in front beats props under a wide Stage 3 body.
 const box=grabBox(),front=player.face>0?player.x+bodyWidth():player.x,dist=(r:{x:number,w:number})=>Math.abs(player.face>0?r.x-front:front-(r.x+r.w)),options:{d:number,take:()=>Vehicle,bull?:boolean}[]=[];// bull: a priority pick (the Bull, the ball)
 for(const v of vehicles)if(loose(v)&&overlaps(box,vehicleBox(v)))options.push({d:dist(v),take:()=>v});
 // The Charging Bull is lifted by a strong kaiju only (src/config.ts BULL); anyone else just bumps into it.
 for(const v of vehicles)if(v.kind==='bull'&&v.state!=='held'&&v.state!=='flying'&&overlaps(box,vehicleBox(v))){if(bullCarrier())options.push({d:dist(v),take:()=>v,bull:true});else{action='TOO HEAVY';actionTime=.9;}}
 // Times Square's ball, once it is down on the street: parked, or rolling slowly. Any kaiju at Stage 2+ lifts it.
 for(const v of vehicles)if(v.kind==='ball'&&(v.state==='parked'||(v.state==='rolling'&&Math.abs(v.vx)<NYC2.ballGrabSpeed))&&overlaps(box,vehicleBox(v))){if(combat.stage>=2)options.push({d:dist(v),take:()=>v,bull:true});else{action='TOO HEAVY';actionTime=.9;}}
 // The Sun Stone (Chapultepec): only a Stage 3 kaiju lifts it, parked or rolling slowly; a smaller one bumps against it.
 for(const v of vehicles)if(v.kind==='stone'&&(v.state==='parked'||(v.state==='rolling'&&Math.abs(v.vx)<STONE.grabSpeed))&&overlaps(box,vehicleBox(v))){if(combat.stage>=STONE.minStage)options.push({d:dist(v),take:()=>v,bull:true});else{action='TOO HEAVY';actionTime=.9;}}
 // The Zócalo's flagpole: any stage lifts it (it is the open plaza's answer to having no cover). Standing on its plinth or lying where it was thrown.
 for(const v of vehicles)if(v.kind==='pole'&&v.state==='parked'&&overlaps(box,vehicleBox(v)))options.push({d:dist(v),take:()=>v,bull:true});
 // A balloon's tether (Herald Square): grabbed, it drags the balloon along overhead.
 for(const v of vehicles)if(v.kind==='tether'&&v.state==='parked'&&overlaps(box,vehicleBox(v)))options.push({d:dist(v),take:()=>v});
 for(const u of military.units)if(u.hp>0&&GRABBABLE_UNITS.has(u.type)&&overlaps(box,u)){if(u.type==='walker'&&combat.stage<WALKER.stage){action='TOO HEAVY';actionTime=.9;continue;}options.push({d:dist(u),take:()=>{captureUnit(military,u);drainMilitary();const p=makeProp(nextVehicle++,u.type as Vehicle['kind'],u.x,UNIT_COLORS[u.type]);vehicles.push(p);return p;}});}
 for(const b of buildings)if(liftable(b,combat.stage)&&hitsBox(b,box))options.push({d:dist(b),take:()=>{liftBuilding(b);const p=b.prop==='palm'||b.prop==='tree'||b.prop==='ahuejote'?uprootedTree(b):b.h>F.liftHeight?liftedBuilding(nextVehicle++,b):makeProp(nextVehicle++,b.kind==='tiny'?'stand':'barrier',b.x,b.color,b.label);vehicles.push(p);return p;}});
 // Stage 3 reaches down through an open pit and pulls a whole subway train out of the tunnel (running or wrecked).
 if(combat.stage>=3)for(const t of trains){const r={x:t.x,w:R.trainLength};if(r.x+r.w<box.x||r.x>box.x+box.w)continue;
  if(!t.surface&&!pitList().some(p=>p.x0<Math.min(box.x+box.w,r.x+r.w)&&p.x1>Math.max(box.x,r.x)))continue;
  options.push({d:dist(r),take:()=>{trains.splice(trains.indexOf(t),1);const v=makeProp(nextVehicle++,'train',t.x,'#a9b2b0',t.crashed?'wreck':'');
   if(t.crashed)v.burn=MF.wreckBurn;else{award(R.trainPoints);heatUp(R.trainHeat);}
   for(const p of pitList())if(p.x0<r.x+r.w&&p.x1>r.x)for(let x=Math.max(p.x0,r.x);x<Math.min(p.x1,r.x+r.w);x+=18)spawnChunks(x,C.ground,player.face,'#7d8580',2,1.2);
   shake=Math.max(shake,10);banner={label:'TRAIN SNATCHED',side:0,life:2};vehicles.push(v);return v;}});}
 {const g=grabBullet(box);if(g)options.push({d:dist({x:g.t.x,w:TYO2.shinkansen.length}),take:g.take});}
 {const g=grabRack(box);if(g)options.push(g);}
 // The Bull wins a grab whenever it is in reach (a car beside it must not steal the key press).
 options.sort((a,b)=>(a.bull?0:1)-(b.bull?0:1)||a.d-b.d);if(!options.length)return false;
 const pick=options[0].take();if(pick.kind==='bull')pick.freed=true;if(pick.kind==='ball')pick.tossed=false;if(pick.kind==='stone'){pick.tossed=false;if(!pick.rewarded){pick.rewarded=true;award(STONE.points);heatUp(8);}}if(pick.kind==='pole'&&!pick.rewarded){pick.rewarded=true;award(FLAG.points);heatUp(8);}uproot(pick);held=pick;pick.state='held';pick.angle=0;pick.vx=pick.vy=0;pick.panic=0;pick.lane=1;attack=animDuration(activeKaiju,'grab',combat.stage)?{anim:'grab',t:0}:null;action=`GRAB · ${pick.kind.toUpperCase()}`;actionTime=.9;return true;}
// Throw forward, or with W held lob it high (anti-air). Damage scales with the vehicle's mass and the kaiju's stage.
function throwHeld(){if(!held||!canAct(combat))return;
 // Throw a balloon's tether and the balloon floats off (nothing flies: the tether goes up with it).
 if(held.kind==='tether'){const t=held,b=balloons.find(o=>o.tether===t);held=null;if(b)floatAway(b,player.face);else vehicles=vehicles.filter(o=>o!==t);attack={anim:animDuration(activeKaiju,'throw',combat.stage)?'throw':'heavySlam',t:0};player.pose=.3;action='LET GO · THE BALLOON FLOATS OFF';actionTime=1.1;return;}
 const v=held,m=mass(v),up=keys.has('KeyW');held=null;
 // The flagpole is thrown like a spear: flat and fast, stopping on the first thing it hits (tickVehicles).
 if(v.kind==='pole'){v.y=Math.max(v.y,groundAt(v.x+v.w/2)-v.h-bodyHeight()*.2);launch(v,player.face*FLAG.throwSpeed,-FLAG.throwLift,FLAG.throwDamage*damageMultiplier(combat));v.lane=1;poleThrown++;
  attack={anim:animDuration(activeKaiju,'throw',combat.stage)?'throw':'heavySlam',t:0};player.pose=.3;shake=Math.max(shake,4);action='SPEAR';actionTime=.7;return;}
 // The Sun Stone: a flat bowling arc; it rolls on where it lands (landStone).
 if(v.kind==='stone'){launch(v,player.face*STONE.throwSpeed,-STONE.throwLift,STONE.throwDamage*damageMultiplier(combat));v.tossed=true;v.lane=1;stoneThrown++;
  attack={anim:animDuration(activeKaiju,'throw',combat.stage)?'throw':'heavySlam',t:0};player.pose=.3;shake=Math.max(shake,5);action='ROLL IT';actionTime=.7;return;}
 // The ball: a flat bowling arc, or with W a high lob for anti-air. It is a hard hitter and rolls again where it lands (landBall).
 if(v.kind==='ball'){launch(v,player.face*(up?NYC2.ballLobSpeed:NYC2.ballThrowSpeed),-(up?NYC2.ballLobLift:NYC2.ballThrowLift),NYC2.ballThrowDamage*damageMultiplier(combat));v.tossed=true;v.lane=1;
  attack={anim:animDuration(activeKaiju,'throw',combat.stage)?'throw':'heavySlam',t:0};player.pose=.3;shake=Math.max(shake,4);action=up?'LOB · UP':'BOWL';actionTime=.7;return;}
 // The Bull is thrown short and hard: a low flat lob that carries BL.throwDamage.
 const bull=v.kind==='bull';
 launch(v,player.face*(up?VC.upSpeed:bull?BL.throwSpeed:VC.throwSpeed/Math.pow(m,VC.throwMassExp))*(activeKaiju==='Sargathoth'&&!bull?SARG.throwSpeed:1),-(up?VC.upLift:bull?BL.throwLift:v.kind==='lamp'?VC.lampLift:VC.throwLift)/(up?Math.sqrt(m):1),(bull?BL.throwDamage:VC.throwDamage*impact(v))*damageMultiplier(combat));
 v.lane=1;v.thrown=EXPLOSIVE.has(v.kind);rewardVehicle(v);attack={anim:animDuration(activeKaiju,'throw',combat.stage)?'throw':'heavySlam',t:0};player.pose=.3;shake=Math.max(shake,3);action=up?'THROW · UP':'THROW';actionTime=.7;}
function dropHeld(){if(!held)return;const v=held;held=null;if(v.kind==='tether'){const b=balloons.find(o=>o.tether===v);if(b)floatAway(b,0);else vehicles=vehicles.filter(o=>o!==v);return;}launch(v,0,0,0);v.thrown=false;if(attack?.anim==='grab')attack=null;}
// Thrown/punted vehicles crash into buildings, troops, the rival, objectives and other vehicles (which get knocked flying too).
function vehicleImpacts(v:Vehicle){
 if(v.state!=='flying'||v.damage<=1)return;const box=vehicleBox(v),dir=Math.sign(v.vx)||1,cx=v.x+v.w/2,cy=v.y+v.h/2,before=v.hits.size,d0=v.damage;popBalloonsIn(box);
 // A heavy prop thrown into the Bull hurts it (its own flight does not: that is the crash below).
 if(v.kind!=='bull'&&mass(v)>=2)for(const o of vehicles)if(o.kind==='bull'&&o.state!=='held'&&o.state!=='flying'&&!v.hits.has(o)&&overlaps(box,vehicleBox(o))){v.hits.add(o);bullHurt(o,v.damage*BL.hitByProp,dir);v.vx=-v.vx*VC.restitution;v.damage*=VC.impactKeep;}
 for(const b of buildings){const p=solid(b)&&!v.hits.has(b)?partHit(b,box):null;if(!p)continue;v.hits.add(b);hit(b,v.damage,false,dir,{x:cx,y:cy});if((v.burn??0)>0&&Math.random()<FI.wreckChance)setAlight(b);v.vx=-v.vx*VC.restitution;v.x=dir>0?p.x-v.w-1:p.x+p.w+1;v.damage*=VC.impactKeep;spawnChunks(cx,cy,-dir,v.color,4);if(v.kind==='bull')bullHurt(v,d0*BL.crash,-dir);detonate(v);return;}
 for(const u of military.units)if(u.hp>0&&!v.hits.has(u)&&overlaps(box,u)){v.hits.add(u);hitUnit(military,u,v.damage,'player',180*mass(v),dir,false,'thrown');v.damage*=v.kind==='lamp'?VC.lampPierce:VC.unitKeep;freeze(.04);}
 if(rival&&!rival.dead&&!v.hits.has(rival)&&overlaps(box,rival)){v.hits.add(rival);strikeRival(v.damage,160*mass(v),dir);v.vx=-v.vx*VC.restitution;v.damage*=VC.impactKeep;}
 if(objective&&!objective.shattered&&!v.hits.has(objective)&&overlaps(box,obox())){v.hits.add(objective);hitObjective(v.damage);if(v.kind==='bull')bullHurt(v,d0*BL.crash,-dir);v.vx=-v.vx*VC.restitution;v.damage*=VC.impactKeep;}
 for(const g of growths)if(g.hp>0&&!v.hits.has(g)&&overlaps(box,gbox(g))){v.hits.add(g);hitGrowth(g,v.damage);}
 for(const p of roofs)if(!p.dead&&!v.hits.has(p)&&overlaps(box,roofBox(p))){v.hits.add(p);hitRoof(p,v.damage);}
 for(const o of vehicles)if(o!==v&&loose(o)&&!v.hits.has(o)&&overlaps(box,vehicleBox(o))){v.hits.add(o);o.hits.add(v);uproot(o);const fresh=!o.rewarded;launch(o,v.vx*VC.chainPush,-170/Math.sqrt(mass(o)),v.damage*.5);if(fresh)wreckFeel(o,dir,true);rewardVehicle(o);if(v.kind!=='ball'&&v.kind!=='stone')v.vx*=1-VC.chainPush*.6;spawnChunks(o.x+o.w/2,o.y,dir,o.color,3);}
 if(v.thrown&&(v.hits.size>before||v.y>=groundAt(v.x+v.w/2)-v.h-1))detonate(v);
}
function tickVehicles(dt:number){
 if(held&&!canAct(combat))dropHeld();
 tickBull(dt);
 const cx=player.x+bodyWidth()/2;
 if(trafficBudget>0){trafficTimer+=dt;if(trafficTimer>=VC.trafficInterval&&vehicles.filter(v=>v.state==='driving').length<VC.trafficCap){trafficTimer=0;trafficBudget--;
  const sv=spawnTraffic(nextVehicle++,camera,Math.random()<.5?1:-1,Math.random,viewW());if(!onWater(sv.x)&&!onWater(sv.x+sv.w))vehicles.push(sv);}}
 const stuckCars=jammedCars();
 for(const v of vehicles){
  if(v===held)v.runaway=false;// a derailed train the kaiju has picked up is the kaiju's now
  if(v===held){const [anim,at]=currentAnim(),hp=holdPoint(activeKaiju,anim,at,combat.stage);
   if(hp){const k=scale(combat),feet=player.y+bodyHeight()+C.spriteDrop,bite=holdBite(activeKaiju,anim,combat.stage);
    // In the jaws (`bite`) the point is where the teeth close: the prop is gripped by its near end (its centre 0.3 of its width
    // ahead) at mid-height, and never sinks below the feet line while the head is down at the street.
    v.x=cx+player.face*(hp[0]*k+(bite?v.w*.3:0))-v.w/2;v.y=bite?Math.min(feet+hp[1]*k-v.h/2,feet-v.h):feet+hp[1]*k-v.h;}else{v.x=cx-v.w/2;v.y=player.y-v.h+C.spriteDrop*.5;}if(v.kind==='lamp')v.angle=player.face>0?0:Math.PI;continue;}
  if(v.shield)v.shield=Math.max(0,v.shield-dt);if(v.calm)v.calm=Math.max(0,v.calm-dt);
  if(v.state==='cable'&&v.kind!=='coaster'){if(!railTram(v))tickCable(v,dt);}else if(v.state==='rolling'){if(tickRolling(v,dt,worldWidth)==='rolling')rollImpacts(v);else v.runaway=false;}
  if(!stuckCars.has(v)&&!scrambleHeld(v))tickDriving(v,dt,cx);
  const wasFlying=v.state==='flying',vy0=v.vy,vx0=v.vx,n0=v.hits.size,settled=tickFlying(v,dt,worldWidth);if(wasFlying){vehicleImpacts(v);ballImpact(v,n0);}
  if(v.kind==='trajinera'&&v.state==='flying'&&v.vy>0&&submerged(v.x+v.w/2)&&v.y+v.h*.6>=(waterAt(v.x+v.w/2)??Infinity))landBoat(v);
  if(wasFlying&&v.kind==='pole'){// It stops on the first building, soldier, rival or target it hits; lampposts and cars in its way are knocked aside, not a stop.
   if(v.state==='flying'&&v.hits.size>n0&&[...v.hits].slice(n0).some(o=>!vehicles.includes(o as Vehicle))){v.vx=0;v.damage=0;poleStops++;shake=Math.max(shake,4);}if(settled){v.state='parked';v.angle=0;v.spin=0;v.vx=v.vy=0;v.damage=0;v.y=groundAt(v.x+v.w/2)-v.h;}}
  if(wasFlying&&v.kind==='ball'&&vehicles.includes(v)&&(settled||(v.state==='flying'&&v.vy<0&&vy0>0)))landBall(v,vx0);if(wasFlying&&v.kind==='stone'&&vehicles.includes(v)&&(settled||(v.state==='flying'&&v.vy<0&&vy0>0)))landStone(v,vx0);if(settled&&v.runaway){startRunaway(v);spawnChunks(v.x+v.w/2,v.y+v.h,Math.sign(v.vx)||1,v.color,6,1.3);shake=Math.max(shake,8);}else if(settled)detonate(v);
  // A thrown Bull thuds into the street: it breaks spans and caves the street in like a thrown building, then stands there again (never a wreck).
  if(settled&&v.kind==='bull'){heavyLanding(v);v.state='parked';v.angle=0;v.spin=0;v.y=groundAt(v.x+v.w/2)-v.h;spawnChunks(v.x+v.w/2,groundAt(v.x+v.w/2)-6,Math.sign(v.vx)||player.face,'#5b4a3a',5,1.3);burst(v.x+v.w/2,groundAt(v.x+v.w/2)-6,'#b1ac91',10);shake=Math.max(shake,6);}
  // Every hard landing (the first touchdown and any bounce) dents it, by how fast it came down.
  if(wasFlying&&v.kind==='bull'&&(settled||(v.state==='flying'&&v.vy<0&&vy0>0)))bullHurt(v,BL.landDamage*Math.abs(vy0)/BL.landRef,Math.sign(v.vx)||player.face);
  // A thrown building breaks apart where it lands instead of lying around as a wreck.
  if(settled&&v.kind==='building'){heavyLanding(v);v.state='flat';spawnChunks(v.x+v.w/2,groundAt(v.x+v.w/2)-v.h*.4,Math.sign(v.vx)||player.face,v.color,8,1.6);burst(v.x+v.w/2,groundAt(v.x+v.w/2)-8,'#b1ac91',14);shake=Math.max(shake,4);}
 }
 // Traffic that drives away is gone; old flattened wrecks are culled first once the cap is reached.
 vehicles=vehicles.filter(v=>!(v.state==='driving'&&(v.x<-VC.despawn*.2||v.x>worldWidth+VC.despawn*.2||(v.x<camera-VC.despawn||v.x>camera+viewW()+VC.despawn-C.width))));
 while(vehicles.length>VC.vehicleCap){const k=vehicles.findIndex(v=>v.state==='flat');if(k<0)break;vehicles.splice(k,1);}
}
function drainMilitary(){
 while(military.events.length){const events=military.events;military.events=[];
 for(const e of events){
  if(e.kind==='reward'){award(e.points);creditDamage(combat,e.damage,'player',e.ultimate);if(e.shards)dropShards(e.x,e.shards);
   if(e.interrupt){combat.ultimate=Math.min(B.ultimateMax,combat.ultimate+MF.interruptUltimate);action=`INTERRUPTED +${MF.interruptPoints}`;actionTime=1;}}
  else if(e.kind==='playerHit')militaryHitsPlayer(e);
  else if(e.kind==='unitHit'){if(e.source==='player'&&!e.killed){const m=UNITS[e.type].mass;sparks(e.x,e.y,-e.dir,2+Math.round(m),'#fff0c9');
   if(e.cause!=='ultimate'&&e.cause!=='blast'&&e.damage>=8)freeze(Math.min(.06,.012+e.damage*.0006*m));if(e.interrupted){burst(e.x,e.y-10,'#c9ef83',8);}}}
  else if(e.kind==='death')unitDies(e);
  else if(e.kind==='crash')crashFeel(e);
  else if(e.kind==='announce')waveBanner({label:`${e.label} ×${e.count}`,side:e.side,life:2.4});
  else if(e.kind==='strike'){banner={label:'ARTILLERY STRIKE CALLED · MOVE!',side:0,life:2};}
  else burst(e.x,e.y,'#f6dba1',3);
 }}
}
// First fissure waits for the roar's crash-down so the waves come out of the slam.
// Kaiban's Stampede bellows on the same impact frame, then charges (tickStampede) instead of sending fissures.
function useUltimate(){if(!activateUltimate(combat))return;strikeFault(player.x+bodyWidth()/2,true);strikeVents(player.x+bodyWidth()/2,true);strikeSeeps(player.x+bodyWidth()/2,true);attack=null;tremor=null;poundDue=null;undertow=null;debris=null;jet=null;jet=null;jetFuel=1;jetLocked=false;ultimateTimer=animImpact(activeKaiju,'ultRoar',combat.stage);player.pose=.5;action=ultimateLabel();actionTime=2.4;shake=8;
 stampede=activeKaiju==='Kaiban'?{dir:player.face,hits:new Set(),turned:false,bellowed:false,charging:false,start:player.x,reach:B.stampedeReach*scale(combat)}:null;
 eruptLandings=[];eruption=activeKaiju==='Tlézcatl'?{blasted:false,spat:0,flash:0,boom:0}:null;
 if(eruption)ultimateTimer+=B.eruptCharge;
 delugeLandings=[];deluge=isBelial()?{spout:false,spoutT:0,spoutLen:0,queue:[],spawned:0,mx:0,my:0}:null;
 if(deluge)ultimateTimer+=B.delugeCharge;
 swarm=isMyrmex()?{released:false}:null;
 verdant=activeKaiju==='Sargathoth'?{erupted:false,cx:player.x+bodyWidth()/2,reach:0,hits:new Set(),hoisted:[],debris:0,settle:false,flash:0}:null;
 if(verdant)ultimateTimer+=SARG.vErupCharge;
 mkCannon=isMecha()?{fired:false,len:0,ox:0,oy:0,half:0,dir:player.face,hits:new Map()}:null;
 if(mkCannon)ultimateTimer+=MK.cannonCharge;
 rave=isAtomo()?{fired:false,flared:false,t0:0,hits:RAVE_BEAMS.map(()=>new Map()),beams:[]}:null;raveFlash=null;
 if(rave)ultimateTimer+=B.raveCharge;}
// Atom Rave (Atomotitan's Ultimate; docs/ATOMOTITAN_KIT.md, B.rave*): planted. He hunches for raveCharge s while the plates flood with
// light (raveGlow), rears up roaring (the roar strip) and on its impact frame every plate, the jaws and the tail fire at once. Each beam
// comes off its spot on the art (frame px in AT1_LEFT space, carried along with the jaws' per-frame `mouth`) and sweeps its own arc:
// `base` +- `amp` degrees (0 = straight ahead, negative = up), so together they rake up into aircraft, down into the street and both
// ways along the block. As the settle strip starts they cut out in the final flare (raveFlare).
type RaveBeam={p:[number,number],base:number,amp:number,ph:number,spd:number,jaw?:boolean};
const RAVE_MOUTH:[number,number]=[168,110];
const RAVE_BEAMS:RaveBeam[]=[
 {p:[85,143],base:-160,amp:40,ph:0,spd:1},{p:[91,129],base:-132,amp:40,ph:1.3,spd:1},{p:[100,116],base:-104,amp:40,ph:2.6,spd:1},
 {p:[118,109],base:-76,amp:40,ph:3.9,spd:1},{p:[136,110],base:-48,amp:40,ph:5.2,spd:1},
 {p:RAVE_MOUTH,base:-45,amp:70,ph:.5,spd:1.1,jaw:true},{p:[20,175],base:170,amp:35,ph:2,spd:.9}];
// Stage 2 (its own art, AT2_LEFT space): the five plates from the hips up the back, the jaws (thrown back, so aimed higher) and the tail tip.
const RAVE_MOUTH_S2:[number,number]=[153,97];
const RAVE_BEAMS_S2:RaveBeam[]=[
 {p:[98,150],base:-160,amp:40,ph:0,spd:1},{p:[103,135],base:-132,amp:40,ph:1.3,spd:1},{p:[107,121],base:-104,amp:40,ph:2.6,spd:1},
 {p:[122,108],base:-76,amp:40,ph:3.9,spd:1},{p:[137,107],base:-48,amp:40,ph:5.2,spd:1},
 {p:RAVE_MOUTH_S2,base:-60,amp:70,ph:.5,spd:1.1,jaw:true},{p:[40,172],base:170,amp:35,ph:2,spd:.9}];
// Stage 3 (its own art, AT3_LEFT space, the roar key: head thrown straight up): five plates hips to shoulders, the jaws, the tail tip.
const RAVE_MOUTH_S3:[number,number]=[154,96];
const RAVE_BEAMS_S3:RaveBeam[]=[
 {p:[92,150],base:-160,amp:40,ph:0,spd:1},{p:[100,137],base:-132,amp:40,ph:1.3,spd:1},{p:[112,124],base:-104,amp:40,ph:2.6,spd:1},
 {p:[125,113],base:-76,amp:40,ph:3.9,spd:1},{p:[140,112],base:-48,amp:40,ph:5.2,spd:1},
 {p:RAVE_MOUTH_S3,base:-65,amp:70,ph:.5,spd:1.1,jaw:true},{p:[50,168],base:170,amp:35,ph:2,spd:.9}];
const RAVE_SET:Record<number,{beams:RaveBeam[],mouth:[number,number],a:number,k:number}>={
 1:{beams:RAVE_BEAMS,mouth:RAVE_MOUTH,a:102.5,k:120/165},2:{beams:RAVE_BEAMS_S2,mouth:RAVE_MOUTH_S2,a:20+128*143/256,k:120/143},
 3:{beams:RAVE_BEAMS_S3,mouth:RAVE_MOUTH_S3,a:20+128*142/256,k:120/142}};
// Stage 3 fires from its own points only once it has its own roar strip (until then it plays Stage 2's, so it uses Stage 2's points).
const raveOwnS3=()=>/-s3-/.test(SPRITES.Atomotitan?.stages?.[3]?.anims.ultRoar?.src??'');
const raveSet=()=>RAVE_SET[Math.max(1,Math.min(combat.stage>=3&&!raveOwnS3()?2:3,combat.stage))];
// A frame point as an offset from the feet (framePoint); headless (no art) from the stage's attack-base numbers (AT1/2/3_LEFT).
function ravePoint(anim:string,t:number,p:[number,number]):[number,number]{const {a,k}=raveSet();return framePoint(activeKaiju,anim,t,combat.stage,p)??[(p[0]-a)*k,-(191-p[1])*k];}
function raveGlow(){const r=rave;if(!r||combat.ultimateTime<=0)return null;return r.fired?1:Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.raveCharge);}
function tickRave(dt:number,w:number,h:number){const r=rave!,el=B.ultimateDuration-combat.ultimateTime,s=scale(combat),g=Math.sqrt(s);
 if(!r.fired){const p=Math.min(1,el/B.raveCharge);shake=Math.max(shake,1+p*3);beamSparks(p);
  if(el<B.raveCharge+animImpact(activeKaiju,'ultRoar',combat.stage))return;
  r.fired=true;r.t0=el;shake=Math.max(shake,14);freeze(.06);}
 const settle=animDuration(activeKaiju,'ultSettle',combat.stage)||.4;
 if(combat.ultimateTime<=settle){r.beams=[];if(!r.flared){r.flared=true;raveFlare(w,h);}return;}
 const [anim,t]=currentAnim(),m=holdPoint(activeKaiju,anim,t,combat.stage,'mouth'),m0=ravePoint(anim,t,raveSet().mouth),sx=m?m[0]-m0[0]:0,sy=m?m[1]-m0[1]:0;
 const tt=el-r.t0,R=Math.max(B.raveRange*g,offscreenReach()),dm=damageMultiplier(combat),kb=B.beamKnockback[1]*(combat.superTime>0?B.superKnockback:1);shake=Math.max(shake,4);
 r.beams=raveSet().beams.map((b,i)=>{const q=ravePoint(anim,t,b.p),a=(b.base+b.amp*Math.sin(tt*B.raveSweep*b.spd+b.ph))*Math.PI/180,rad=(b.jaw?B.raveJawWidth:B.raveWidth)*g/2;
  const ox=player.x+w/2+player.face*(q[0]+sx)*s,oy=player.y+h+C.spriteDrop+(q[1]+sy)*s,dx=player.face*Math.cos(a),dy=Math.sin(a),dir=Math.sign(dx)||player.face;
  const full=R*Math.min(1,tt/.08),pts:number[][]=[];let len=full,wall:typeof buildings[number]|null=null,stop=false;
  for(let d=0;d<=full;d+=8){const x=ox+dx*d,y=oy+dy*d;if(y>=groundAt(x)-2){len=d;stop=true;break;}
   pts.push([x,y]);wall=buildings.find(o=>solid(o)&&o.hpNow>0&&circleHits(o,x,y,rad))??null;if(wall){len=d;stop=true;break;}}
  const hits=r.hits[i],tick=(o:object,f:()=>void)=>{if(time-(hits.get(o)??-9)<B.raveTick)return;hits.set(o,time);f();};
  const inBeam=(o:{x:number,y:number,w:number,h:number})=>pts.some(([x,y])=>circleRect(x,y,rad+4*g,o)),ex=ox+dx*len,ey=oy+dy*len,dmg=B.raveDamage*dm;
  if(wall){const o=wall;tick(o,()=>hit(o,dmg,true,dir,{x:ex,y:ey},true));}
  if(anyDrones())for(const [x,y] of pts)killDrones(x,y,rad+4*g);
  for(const bl of balloons)if(balloonLive(bl)&&inBeam(balloonBox(bl)))popBalloon(bl);
  if(objective&&!objective.shattered&&inBeam(obox()))tick(objective,()=>hitObjective(dmg));
  if(rival&&!rival.dead&&inBeam(rival))tick(rival,()=>strikeRival(dmg,kb,dir,true));
  for(const gr of growths)if(gr.hp>0&&inBeam(gbox(gr)))tick(gr,()=>hitGrowth(gr,dmg));
  for(const u of military.units)if(u.hp>0&&inBeam(u))tick(u,()=>hitUnit(military,u,UNITS[u.type].air?dmg*B.beamAirMult:dmg,'player',kb,dir,true,'ultimate'));
  for(const p of military.projectiles)if(!p.dead&&WEAPONS[p.weapon].interceptable&&inBeam({x:p.x-8,y:p.y-8,w:16,h:16}))intercept(military,p);
  for(const v of vehicles)if(loose(v)&&!(v.calm>0)&&inBeam(vehicleBox(v)))tick(v,()=>puntVehicle(v,dmg*B.beamCarPush,dir,true));
  if(stop&&particles.length<C.particleCap&&Math.random()<.5)particles.push({x:ex,y:ey,vx:-dx*(40+Math.random()*100)+(Math.random()-.5)*90,vy:-(50+Math.random()*120)*g,life:.2+Math.random()*.3,color:['#ffbedf','#f291ca','#d46fae','#ffffff'][Math.floor(Math.random()*4)],size:2});
  return {ox,oy,dx,dy,len,r:rad,stop};});}
// The final flare: a crystal blast off his chest. Everything within raveFlareRange takes raveFlareDamage once, thrown away from him.
function raveFlare(w:number,h:number){const g=Math.sqrt(scale(combat)),cx=player.x+w/2,cy=player.y+h*.45,R=B.raveFlareRange*g,dmg=B.raveFlareDamage*damageMultiplier(combat),kb=B.raveFlareKnockback;
 const side=(x:number)=>Math.sign(x-cx)||player.face,near=(o:{x:number,y:number,w:number,h:number})=>circleRect(cx,cy,R,o);
 raveFlash={x:cx,y:cy,r:R,t:0};shake=Math.max(shake,18);freeze(.1);burst(cx,cy,'#ffffff',16);burst(cx,cy,'#f291ca',24);
 if(anyDrones())killDrones(cx,cy,R);
 for(const b of buildings)if(solid(b)&&b.hpNow>0&&circleHits(b,cx,cy,R))hit(b,dmg,true,side(b.x+b.w/2),{x:Math.max(b.x,Math.min(cx,b.x+b.w)),y:cy},true);
 for(const bl of balloons)if(balloonLive(bl)&&near(balloonBox(bl)))popBalloon(bl);
 if(objective&&!objective.shattered&&near(obox()))hitObjective(dmg);
 if(rival&&!rival.dead&&near(rival))strikeRival(dmg,kb,side(rival.x+rival.w/2),true);
 for(const gr of growths)if(gr.hp>0&&near(gbox(gr)))hitGrowth(gr,dmg);
 for(const u of military.units)if(u.hp>0&&near(u))hitUnit(military,u,dmg,'player',kb,side(u.x+u.w/2),true,'ultimate');
 for(const p of military.projectiles)if(!p.dead&&near({x:p.x-8,y:p.y-8,w:16,h:16}))intercept(military,p);
 for(const v of vehicles)if(loose(v)&&near(vehicleBox(v)))puntVehicle(v,dmg*.5,side(v.x+v.w/2),true,1.6);}
// The Swarm: planted. He hunches for swarmCharge seconds while his abdomen swells (shudder, purple motes), rears up (the roar strip)
// and on its impact frame his abdomen bursts open and the drones pour out of it (the roar strip's `mouth`), scattering before they
// pick targets.
function tickSwarm(dt:number,w:number,h:number){const sw=swarm!;if(combat.ultimateTime<=0){swarm=null;return;}if(sw.released)return;
 const el=B.ultimateDuration-combat.ultimateTime,p=Math.min(1,el/B.swarmCharge),g=Math.sqrt(scale(combat));shake=Math.max(shake,1+p*3);
 if(particles.length<C.particleCap&&Math.random()<dt*(6+18*p))particles.push({x:player.x+w/2-player.face*w*.25+(Math.random()-.5)*w*.4,y:player.y+h*.55+(Math.random()-.5)*h*.3,vx:(Math.random()-.5)*30,vy:-20-Math.random()*40,life:.3+Math.random()*.3,color:Math.random()<.5?'#c04bff':'#f0b8ff',size:2});
 if(el<B.swarmCharge+animImpact(activeKaiju,'ultRoar',combat.stage))return;
 sw.released=true;const s=scale(combat),m=holdPoint(activeKaiju,'ultRoar',animImpact(activeKaiju,'ultRoar',combat.stage),combat.stage,'mouth')??[-23,-63];
 const x=player.x+w/2+player.face*m[0]*s,y=player.y+h+C.spriteDrop+m[1]*s,v=B.swarmSpeed*g;shake=Math.max(shake,16);freeze(.08);hive={x,y,t:0};
 burst(x,y,'#c04bff',26);burst(x,y,'#ffffff',10);burst(x,y,'#ff4f9a',12);
 // They erupt in a fountain, fastest straight up, and fan out from there.
 for(let i=0;i<B.swarmCount;i++){const a=-Math.PI*(.05+.9*Math.random()),sp=v*(.9+Math.random()*1.1)*(1.3-.6*Math.abs(Math.cos(a)));
  wasps.push({x,y,vx:Math.cos(a)*sp*(Math.random()<.5?-1:1),vy:Math.sin(a)*sp,life:B.swarmLife*(.8+Math.random()*.4),sting:.3+Math.random()*.4,target:null,seed:Math.random()*100,tr:[]});}}
// A wild drone: the Swarm drone's weave and steering at the city's own speed. It chases its target and stings on contact; with nothing in
// reach it drifts about a point near where it is (strays keep to the upper half of the view).
function flyWild(wp:Wasp,dt:number){
 if(!wildAlive(wp.target)||Math.random()<dt*.6)wp.target=wildTarget(wp);
 const t=wp.target;let tx:number,ty:number;
 if(t===KAIJU_T){tx=player.x+bodyWidth()/2;ty=player.y+bodyHeight()*.35;}else if(t){tx=t.x+t.w/2;ty=t.y+t.h*.4;}
 else{if(wp.hx===undefined||Math.hypot((wp.hx??0)-wp.x,(wp.hy??0)-wp.y)<30||Math.random()<dt*.3){wp.hx=wp.x+(Math.random()-.5)*260;wp.hy=Math.max(80,Math.min(C.ground-140,wp.y+(Math.random()-.5)*120));
   if(wp.stray){wp.hx=Math.max(camera+40,Math.min(camera+viewW()-40,wp.hx));wp.hy=Math.min(wp.hy,300);}}
  tx=wp.hx!;ty=wp.hy!;}
 const v=HIVE.speed,dx=tx-wp.x,dy=ty-wp.y,d=Math.hypot(dx,dy)||1,wob=Math.sin(time*7+wp.seed)*.7;
 const ax=(dx/d*Math.cos(wob)-dy/d*Math.sin(wob))*v,ay=(dy/d*Math.cos(wob)+dx/d*Math.sin(wob))*v;
 wp.vx+=(ax-wp.vx)*Math.min(1,dt*3);wp.vy+=(ay-wp.vy)*Math.min(1,dt*3);wp.x+=wp.vx*dt;wp.y+=wp.vy*dt;wp.tr.push(wp.x,wp.y);if(wp.tr.length>10)wp.tr.splice(0,2);
 if(t&&d<14&&wp.sting<=0){wp.sting=(wp.stray?HIVE.straySting:HIVE.sting)*(.8+Math.random()*.4);wildSting(wp,t);wp.vx=-wp.vx*.8;wp.vy=-Math.abs(wp.vy)*.6-50;if(stings.length<60)stings.push({x:wp.x,y:wp.y,t:0});}}
function tickSwarmFx(dt:number){if(hive&&(hive.t+=dt)>1)hive=null;if(stings.length){for(const k of stings)k.t+=dt;stings=stings.filter(k=>k.t<.22);}}
// Drones chase the nearest troop, aircraft or the rival in range (else the nearest building), weaving as they fly, and sting what
// they reach: Ultimate damage plus poison for anything alive, a chunk of damage for a building.
function tickWasps(dt:number){const g=Math.sqrt(scale(combat)),v=B.swarmSpeed*g,R=B.swarmRange*g,dm=damageMultiplier(combat);
 for(const wp of wasps){wp.life-=dt;wp.sting-=dt;
  if(wp.wild){flyWild(wp,dt);continue;}
  const alive=(o:any)=>o&&(o===rival?!rival!.dead:o.base!==undefined?o.hpNow>0:o.hp>0);
  if(!alive(wp.target)||Math.random()<dt*.5){let best:any=null,bd=R*R;
   for(const u of military.units)if(u.hp>0){const d=(u.x+u.w/2-wp.x)**2+(u.y+u.h/2-wp.y)**2;if(d<bd){bd=d;best=u;}}
   if(rival&&!rival.dead){const d=(rival.x+rival.w/2-wp.x)**2+(rival.y+rival.h/2-wp.y)**2;if(d<bd){bd=d;best=rival;}}
   if(!best){bd=R*R;for(const b of buildings)if(solid(b)&&b.hpNow>0){const cx=Math.max(b.x,Math.min(wp.x,b.x+b.w)),cy=Math.max(b.base-b.h,Math.min(wp.y,b.base));const d=(cx-wp.x)**2+(cy-wp.y)**2;if(d<bd){bd=d;best=b;}}}
   wp.target=best;}
  const t=wp.target;let tx=wp.x,ty=wp.y-40;
  if(t){if(t.base!==undefined){tx=Math.max(t.x,Math.min(wp.x,t.x+t.w));ty=Math.max(t.base-t.h,Math.min(wp.y,t.base-8));}else{tx=t.x+t.w/2;ty=t.y+t.h*.4;}}
  const dx=tx-wp.x,dy=ty-wp.y,d=Math.hypot(dx,dy)||1,wob=Math.sin(time*9+wp.seed)*.6;
  const ax=(dx/d*Math.cos(wob)-dy/d*Math.sin(wob))*v,ay=(dy/d*Math.cos(wob)+dx/d*Math.sin(wob))*v;
  wp.vx+=(ax-wp.vx)*Math.min(1,dt*3.5);wp.vy+=(ay-wp.vy)*Math.min(1,dt*3.5);wp.x+=wp.vx*dt;wp.y+=wp.vy*dt;wp.tr.push(wp.x,wp.y);if(wp.tr.length>16)wp.tr.splice(0,2);
  if(t&&d<14*g&&wp.sting<=0){wp.sting=B.swarmSting*(.8+Math.random()*.4);const dir=Math.sign(wp.vx)||1;
   if(t===rival){strikeRival(B.swarmDamage*dm,10,dir,true);poisonTarget(rival!,true);}
   else if(t.base!==undefined)hit(t,B.swarmBuilding*dm,true,dir,{x:wp.x,y:wp.y},true);
   else{hitUnit(military,t,B.swarmDamage*dm,'player',10,dir,true,'ultimate');poisonTarget(t,true);}
   wp.vx=-wp.vx*.8;wp.vy=-Math.abs(wp.vy)*.6-60;if(stings.length<60)stings.push({x:wp.x,y:wp.y,t:0});if(particles.length<C.particleCap)particles.push({x:wp.x,y:wp.y,vx:0,vy:-20,life:.25,color:'#c04bff',size:2});}}
 wasps=wasps.filter(w=>w.life>0&&w.x>-50&&w.x<worldWidth+50);}
// Acid Deluge: planted. He heaves for delugeCharge seconds while the gland swells, rears up (the roar strip) and on its impact frame
// retches a geyser of acid straight up out of the jaws (mouth point from the strip). It spouts until the settle strip starts. Every
// drop of the rain is scheduled the moment it goes up: spread evenly over the spout's length, delayed by delugeDelay (the acid going
// up and coming back), landing anywhere out to delugeRange either side, alternating sides so both get soaked. Drops start falling at
// the top of the view. The rain outlives the Ultimate until the last drop has fallen.
function tickDeluge(dt:number,w:number,h:number){const d=deluge!,g=Math.sqrt(scale(combat)),cx=player.x+w/2;
 if(combat.ultimateTime>0){const [anim,t]=currentAnim(),m=holdPoint(activeKaiju,anim,t,combat.stage,'mouth');
  if(m){const s=scale(combat);d.mx=player.x+w/2+player.face*m[0]*s;d.my=player.y+h+C.spriteDrop+m[1]*s;}}
 if(!d.spout){
  if(combat.ultimateTime<=0){deluge=null;return;}
  ultimateTimer-=dt;
  // The heave: a rising shudder and acid dribbling from the jaws.
  const p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.delugeCharge);shake=Math.max(shake,1+p*3);
  if(particles.length<C.particleCap&&Math.random()<dt*(8+20*p))particles.push({x:cx+player.face*w*.45+(Math.random()-.5)*8*g,y:player.y+h*.75,vx:(Math.random()-.5)*20,vy:20+Math.random()*40,life:.3+Math.random()*.3,color:Math.random()<.5?'#c8f03a':'#9ccc2a',size:2});
  if(ultimateTimer>0)return;
  const settle=animDuration(activeKaiju,'ultSettle',combat.stage)||.5,R=B.delugeRange*g;
  d.spout=true;d.spoutT=0;d.spoutLen=Math.max(.3,combat.ultimateTime-settle);shake=Math.max(shake,12);
  for(let i=0;i<B.delugeDrops;i++){const side=i%2?1:-1,x=Math.max(4,Math.min(worldWidth-4,cx+side*Math.random()*R));
   d.queue.push({t:B.delugeDelay+(i+Math.random())/B.delugeDrops*d.spoutLen,x,size:B.delugeDropSize*g*(.75+Math.random()*.5)});}
  d.queue.sort((a,b)=>a.t-b.t);}
 d.spoutT+=dt;
 const top=C.ground-C.ground/zoom-cameraY-20,dm=damageMultiplier(combat);
 while(d.spawned<d.queue.length&&d.queue[d.spawned].t<=d.spoutT){const q=d.queue[d.spawned++];rain.push({x:q.x,y:top-Math.random()*40,vy:B.delugeFall*g,size:q.size,damage:B.delugeDamage*dm});}
 // Spray boiling off the geyser's base at the jaws.
 if(d.spoutT<d.spoutLen){shake=Math.max(shake,3);for(let n=0;n<3&&particles.length<C.particleCap;n++)particles.push({x:d.mx+(Math.random()-.5)*10*g,y:d.my,vx:(Math.random()-.5)*160*g,vy:-(80+Math.random()*220)*g,life:.25+Math.random()*.35,color:['#c8f03a','#9ccc2a','#e6ff8a','#5f7f16'][n%4],size:2+Math.floor(Math.random()*3)});}
 if(d.spawned>=d.queue.length&&combat.ultimateTime<=0)deluge=null;}
// A falling drop: swept down from where it was last frame, it hits the topmost thing under it (aircraft, troops, vehicles, growths,
// the stronghold crystal, the rival), else the roof of the building it is over, else the street. Rockets and bombs in its way are
// eaten. Every hit soaks its target with delugeSoak corrosion stacks before the damage lands, so the extra damage counts at once.
function tickRain(dt:number){acidly(()=>tickRainAcid(dt));}
function tickRainAcid(dt:number){const g=Math.sqrt(scale(combat)),cx=player.x+bodyWidth()/2;
 for(const r of rain){const oy=r.y;r.vy+=B.delugeGravity*g*dt;r.y+=r.vy*dt;
  let stop=groundAt(r.x)-2,roof:typeof buildings[number]|null=null;
  for(const b of buildings){const t=solid(b)&&b.hpNow>0?topAt(b,r.x):null;if(t!==null&&t<stop){stop=t;roof=b;}}
  if(anyDrones())killDrones(r.x,Math.min(r.y,stop),r.size*3+8);
  const end=Math.min(r.y,stop),box={x:r.x-r.size,y:oy-r.size*2,w:r.size*2,h:end-oy+r.size*2},dir=Math.sign(r.x-cx)||1;
  for(const p of military.projectiles)if(!p.dead&&WEAPONS[p.weapon].interceptable&&overlaps(box,{x:p.x-8,y:p.y-8,w:16,h:16}))intercept(military,p);
  let best:{y:number,f:()=>void}|null=null;const see=(t:{x:number,y:number,w:number,h:number},f:()=>void)=>{if(overlaps(box,t)&&(!best||t.y<best.y))best={y:t.y,f};};
  for(const u of military.units)if(u.hp>0)see(u,()=>{soak(u,B.delugeSoak);hitUnit(military,u,r.damage,'player',40,dir,true,'ultimate');});
  if(rival&&!rival.dead)see(rival,()=>{soak(rival!,B.delugeSoak);strikeRival(r.damage,40,dir,true);});
  for(const v of vehicles)if(loose(v))see(vehicleBox(v),()=>isBateau(v)?acidBoat(v,B.delugeSoak*B.corrodePerStack):puntVehicle(v,r.damage*.3,dir,true));
  for(const gr of growths)if(gr.hp>0)see(gbox(gr),()=>hitGrowth(gr,r.damage));
  if(objective&&!objective.shattered)see(obox(),()=>{if(objective!.iron)soak(objective!,B.delugeSoak);hitObjective(r.damage);});
  const hitAt=best as {y:number,f:()=>void}|null;
  if(hitAt){r.y=-1e9;hitAt.f();splatter(r.x,Math.max(oy,hitAt.y),g,4);delugeLandings.push(r.x);continue;}
  if(r.y<stop)continue;
  r.y=-1e9;delugeLandings.push(r.x);splatter(r.x,stop,g,roof?5:4);
  if(roof){const b=roof;soak(b,B.delugeSoak);hit(b,r.damage,true,dir,{x:r.x,y:stop+4},true);continue;}
  const rr=B.delugeSplash*g,zone={x:r.x-rr,y:groundAt(r.x-rr)-rr,w:rr*2,h:rr+2};
  for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps(zone,u)){soak(u,B.delugeSoak);hitUnit(military,u,r.damage*.5,'player',20,dir,true,'ultimate');}
  for(const b of buildings)if(b.kind==='tiny'&&b.hpNow>0&&hitsBox(b,zone)){soak(b,B.delugeSoak);hit(b,r.damage,true,dir,undefined,true);}
  if(rival&&!rival.dead&&overlaps(zone,rival)){soak(rival,B.delugeSoak);strikeRival(r.damage*.5,20,dir,true);}
  acidPuddle(r.x,true);}
 rain=rain.filter(r=>r.y>-1e8&&r.x>0&&r.x<worldWidth);}
function splatter(x:number,y:number,g:number,n:number){for(let k=0;k<n&&particles.length<C.particleCap;k++)particles.push({x:x+(Math.random()-.5)*6*g,y:y-2,vx:(Math.random()-.5)*110,vy:-(40+Math.random()*110)*g,life:.2+Math.random()*.3,color:['#c8f03a','#9ccc2a','#e6ff8a','#5f7f16'][k%4],size:2+Math.floor(Math.random()*2)});}
// Eruption: planted. He balls up for eruptCharge seconds while the pressure builds, rears up (the roar strip), and on its impact
// frame explodes: one hit on everything inside a true circle of eruptBlastRange round his middle. The blast is the Ultimate; the
// magma is its fallout, hurled out of the fireball in one burst. The globs are not aimed: each picks a random landing spot out to
// eruptRange either side and its throw is solved to fly eruptFlight seconds, so the fallout covers the area evenly and keeps landing
// for a while after the blast. Everything is Ultimate damage.
function eruptionCore(w:number,h:number){return {x:player.x+w/2,y:player.y+h*.5,g:Math.sqrt(scale(combat))};}
// Circle-vs-rectangle: the nearest point of the rectangle lies within r of the centre.
function inCircle(cx:number,cy:number,r:number,b:{x:number,y:number,w:number,h:number}){const dx=cx-Math.max(b.x,Math.min(cx,b.x+b.w)),dy=cy-Math.max(b.y,Math.min(cy,b.y+b.h));return dx*dx+dy*dy<=r*r;}
function tickEruption(dt:number,w:number,h:number){
 const e=eruption!,el=B.ultimateDuration-combat.ultimateTime,dm=damageMultiplier(combat),{x:cx,y:cy,g}=eruptionCore(w,h);
 e.flash=Math.max(0,e.flash-dt);ultimateTimer-=dt;
 if(!e.blasted){
  // Pressure building: embers drawn in toward him, a rising rumble.
  const p=Math.min(1,el/B.eruptCharge);shake=Math.max(shake,1+p*4);
  for(let n=0;n<2&&particles.length<C.particleCap;n++)if(Math.random()<dt*(10+40*p)){const a=Math.random()*Math.PI*2,r=(50+Math.random()*60)*g,life=.35;
   particles.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r*.7,vx:-Math.cos(a)*r/life,vy:-Math.sin(a)*r*.7/life,life,color:Math.random()<.5?'#ffd34d':'#ff8a1f',size:2+Math.floor(Math.random()*2)});}
  if(ultimateTimer>0)return;
  e.blasted=true;e.boom=0;e.flash=.4;shake=Math.max(shake,18);freeze(.12);volcanoErupted();
  const R=B.eruptBlastRange*g,dmg=B.eruptBlastDamage*dm,kb=B.eruptBlastKnockback,side=(x:number)=>Math.sign(x-cx)||player.face,hits=(r:{x:number,y:number,w:number,h:number})=>inCircle(cx,cy,R,r);
  for(const b of buildings){const p=b.hpNow>0?hitParts(b).find(hits):undefined;if(!p)continue;const d=side(b.x+b.w/2),near=d>0?p.x:p.x+p.w;hit(b,dmg,true,d,{x:near+d*6,y:Math.max(p.y+6,Math.min(p.y+p.h-6,cy))});}
  for(const gr of growths)if(gr.hp>0&&hits(gbox(gr)))hitGrowth(gr,dmg);
  if(objective&&!objective.shattered&&hits(obox()))hitObjective(dmg);
  if(rival&&!rival.dead&&hits(rival))strikeRival(dmg,kb,side(rival.x+rival.w/2),true);
  for(const u of military.units)if(u.hp>0&&hits(u))hitUnit(military,u,dmg,'player',kb,side(u.x+u.w/2),true,'ultimate');
  for(const p of military.projectiles)if(!p.dead&&hits({x:p.x-6,y:p.y-6,w:12,h:12}))intercept(military,p);
  for(const v of vehicles)if(loose(v)&&hits(vehicleBox(v)))puntVehicle(v,dmg*.5,side(v.x+v.w/2),true,1.8);
  for(let k=0;k<60&&particles.length<C.particleCap;k++){const a=Math.random()*Math.PI*2,sp=(250+Math.random()*400)*g;particles.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.8,life:.3+Math.random()*.5,color:['#fff2c0','#ffd34d','#ff8a1f','#e8401a','#5a1d12'][k%5],size:2+Math.floor(Math.random()*5)});}
  // The fallout: every glob thrown out of the fireball at once, from the point on its edge facing where it will land.
  const reach=B.eruptRange*g,[t0,t1]=B.eruptFlight;
  for(let i=0;i<B.eruptGlobs;i++){const dir=i%2?1:-1,land=Math.max(4,Math.min(worldWidth-4,cx+dir*(R*.6+Math.random()*(reach-R*.6)))),T=t0+Math.random()*(t1-t0),a=-Math.PI/2+dir*(.25+Math.random()*.9);
   const x0=cx+Math.cos(a)*R*.35,y0=Math.min(groundAt(x0)-10,cy+Math.sin(a)*R*.35);
   globs.push({x:x0,y:y0,vx:(land-x0)/T,vy:(groundAt(land)-2-y0-.5*B.eruptGravity*T*T)/T,grav:B.eruptGravity,life:T+1,damage:B.eruptGlobDamage*dm,size:B.eruptGlobSize*g*(.8+Math.random()*.4),ult:true});}
  e.spat=B.eruptGlobs;}
 e.boom+=dt;}
// Verdant Eruption (Sargathoth's Ultimate; docs/SARGATHOTH_KIT.md, SARG.vErup*): planted. He charges for vErupCharge s while the street floods and the
// drains gush, then on the roar's impact frame a kelp forest bursts up under him and two fronts race out both ways. Each front strikes what it passes once
// (full height: fronds snatch aircraft and shots out of the sky): ground troops, cars and the rival are Tangled and hoisted, buildings are hit and Tangled,
// and maritime debris bursts up behind it and rains down. For the last vErupSettle s the forest collapses and the undertow drags everything still hoisted to
// his feet. When the Ultimate ends the swept street is left flooded (Holdfast regen counts it) with Kelp Snares through it. All Ultimate damage.
const inVerdantFlood=(x:number)=>!!vFlood&&x>=vFlood.x0&&x<=vFlood.x1;
const HOIST_CARS=new Set(['car','van','bus','patrol','apc','tank','artillery','firetruck','stand','carriage']);
const hoistBox=(q:Hoist)=>q.kind==='vehicle'?vehicleBox(q.o as Vehicle):q.o as {x:number,y:number,w:number,h:number};
const hoistAlive=(q:Hoist)=>q.kind==='troop'?(q.o as {hp:number}).hp>0&&isTroop(q.o):q.kind==='vehicle'?vehicles.includes(q.o as Vehicle)&&(q.o as Vehicle).state!=='held':!!rival&&rival===q.o&&!rival.dead;
function verdantFront(v:NonNullable<typeof verdant>,dir:number,from:number,to:number){
 const g=Math.sqrt(scale(combat)),dm=damageMultiplier(combat),pad=20*g,a=v.cx+dir*from,b=v.cx+dir*to,lo=Math.min(a,b)-pad,band={x:lo,y:-1e5,w:Math.abs(b-a)+pad*2,h:2e5},
  hold=combat.ultimateTime+SARG.tangleSeconds,dmg=SARG.vErupDamage*dm,first=(o:object)=>!v.hits.has(o)&&!!v.hits.add(o);
 for(const bd of buildings)if(bd.hpNow>0&&hitParts(bd).some(p=>overlaps(band,p))&&first(bd)){hit(bd,SARG.vErupBuildingDamage*dm,true,dir,{x:dir>0?bd.x+4:bd.x+bd.w-4,y:bd.base-Math.min(bd.h,60)*.5});if(bd.hpNow>0)tangle(bd);}
 for(const gr of growths)if(gr.hp>0&&overlaps(band,gbox(gr))&&first(gr))hitGrowth(gr,dmg);
 if(objective&&!objective.shattered&&overlaps(band,obox())&&first(objective))hitObjective(dmg);
 for(const u of military.units)if(u.hp>0&&overlaps(band,u)&&first(u)){const air=!!UNITS[u.type].air,naval=NAVAL_UNITS.has(u.type);
  hitUnit(military,u,dmg*(air?SARG.vErupAirMult:1),'player',0,dir,true,'ultimate');
  if(u.hp>0&&!air&&!naval){tangle(u,hold);v.hoisted.push({o:u,kind:'troop',x0:u.x});}}
 for(const p of military.projectiles)if(!p.dead&&overlaps(band,{x:p.x-6,y:p.y-6,w:12,h:12}))intercept(military,p);
 for(const c of vehicles)if(c.pole===undefined&&HOIST_CARS.has(c.kind)&&(c.state==='driving'||c.state==='parked')&&overlaps(band,vehicleBox(c))&&first(c)){tangle(c,hold);v.hoisted.push({o:c,kind:'vehicle',x0:c.x});}
 if(rival&&!rival.dead&&!rival.hidden&&overlaps(band,rival)&&first(rival)){strikeRival(dmg,0,dir,true);if(!rival.dead){tangle(rival,hold);v.hoisted.push({o:rival,kind:'rival',x0:rival.x});}}}
function tickVerdant(dt:number,w:number,h:number){
 const v=verdant!,el=B.ultimateDuration-combat.ultimateTime,s=scale(combat),g=Math.sqrt(s),cx=player.x+w/2;
 v.flash=Math.max(0,v.flash-dt);ultimateTimer-=dt;
 if(!v.erupted){
  // The charge: the street floods round him and the storm drains gush green seawater, faster as it builds.
  const p=Math.min(1,el/SARG.vErupCharge);shake=Math.max(shake,1+p*3);v.cx=cx;
  for(let n=0;n<2&&particles.length<C.particleCap;n++)if(Math.random()<dt*(8+30*p)){const x=cx+(Math.random()-.5)*(160+420*p)*g;
   particles.push({x,y:groundAt(x)-2,vx:(Math.random()-.5)*40,vy:-(90+Math.random()*170*p)*g,life:.35+Math.random()*.3,color:Math.random()<.5?'#4f9a72':'#a6d8b0',size:2+Math.floor(Math.random()*2)});}
  if(ultimateTimer>0)return;
  v.erupted=true;v.flash=.3;shake=Math.max(shake,14);freeze(.1);const gy=groundAt(cx);burst(cx,gy-10,'#4f8a35',24);burst(cx,gy-10,'#a6d8b0',12);burst(cx,gy-6,'#8a5a2a',8);}
 const R=SARG.vErupRange*g;
 if(!v.settle&&v.reach<R){const old=v.reach;v.reach=Math.min(R,v.reach+SARG.vErupSpeed*g*dt);for(const dir of [-1,1])verdantFront(v,dir,old,v.reach);
  // Maritime debris bursts up behind the fronts and rains back down as scatter impacts.
  const due=Math.floor(SARG.vErupDebris*v.reach/R),dm=damageMultiplier(combat);
  for(;v.debris<due;v.debris++){const dir=v.debris%2?1:-1,x=Math.max(4,Math.min(worldWidth-4,v.cx+dir*v.reach*(.55+Math.random()*.45)));
   rocks.push({x,y:groundAt(x)-12,vx:(Math.random()-.5)*260*g,vy:-(520+Math.random()*320)*g,life:3,damage:SARG.vErupDebrisDamage*dm,knockback:60,spin:Math.random()*6,size:(7+Math.random()*6)*g,ult:true});}
  shake=Math.max(shake,5);}
 if(!v.settle&&combat.ultimateTime<=SARG.vErupSettle){v.settle=true;action='UNDERTOW';actionTime=1;shake=Math.max(shake,6);}
 if(!v.settle)return;
 // The undertow: the forest collapses and the water runs back to him, dragging everything still hoisted to his feet by the time the Ultimate ends.
 const k=Math.min(1,dt/Math.max(combat.ultimateTime,dt)),stop=SARG.reelLand*s,cap=SARG.vErupRivalPull*g;
 for(const q of v.hoisted){if(!hoistAlive(q))continue;const b=hoistBox(q),side=Math.sign(b.x+b.w/2-cx)||player.face,want=side>0?player.x+w+stop:player.x-stop-b.w;
  let dx=(want-b.x)*k;if(dx*side>0)dx=0;
  if(q.kind==='rival'){const o=q.o as {x:number},left=Math.max(0,cap-Math.abs(o.x-q.x0));dx=Math.sign(dx)*Math.min(Math.abs(dx),left);}
  if(q.kind==='vehicle'){const c=q.o as Vehicle;c.x+=dx;c.vx=0;}else (q.o as {x:number}).x+=dx;
  if(Math.random()<dt*20&&particles.length<C.particleCap)particles.push({x:b.x+b.w/2,y:groundAt(b.x+b.w/2)-3,vx:-side*120,vy:-30,life:.3,color:'#a6d8b0',size:2});}}
// The Ultimate is over: the swept street stays flooded and the kelp leaves snares through it (half each side, spread out from his feet).
function endVerdant(){const v=verdant;verdant=null;if(!v?.erupted||combat.dead)return;
 const w=bodyWidth(),cx=player.x+w/2,lo=Math.max(0,v.cx-v.reach),hi=Math.min(worldWidth,v.cx+v.reach);vFlood={x0:lo,x1:hi,t:SARG.vErupFloodSeconds};
 const half=Math.ceil(SARG.vErupSnares/2);
 for(let i=0;i<SARG.vErupSnares;i++){const dir=i%2?1:-1,j=Math.floor(i/2)+1,x=cx+dir*(w/2+(v.reach-w/2)*j/(half+1));if(x>lo&&x<hi)placeSnare(x);}}
// Charge and undertow water on the street (behind the snares), and the aftermath flood.
function drawVerdantWater(){const g=Math.sqrt(scale(combat)),sheet=(x0:number,x1:number,d:number,a:number)=>{const sx=x0-camera;if(sx>viewW()+20||x1-camera<-20)return;
  for(let x=Math.max(x0,camera-20);x<Math.min(x1,camera+viewW()+20);x+=16){const gy=groundAt(x),bob=Math.sin(time*4+x*.05)*1.2;ctx.globalAlpha=a;rect(x-camera,gy-d+bob,16,d,'#2f6f5a');ctx.globalAlpha=a*.9;rect(x-camera,gy-d+bob,16,1.5,'#a6d8b0');}ctx.globalAlpha=1;};
 if(vFlood)sheet(vFlood.x0,vFlood.x1,5,.5*Math.min(1,vFlood.t/1.5));
 const v=verdant;if(!v||combat.ultimateTime<=0)return;const w=bodyWidth(),cx=player.x+w/2;
 if(!v.erupted){const p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/SARG.vErupCharge),r=(80+300*p)*g;sheet(cx-r,cx+r,2+4*p,.35+.25*p);}
 else if(v.settle){const f=Math.max(0,combat.ultimateTime/SARG.vErupSettle);sheet(v.cx-v.reach*f-30,v.cx+v.reach*f+30,6,.55);}
 else sheet(v.cx-v.reach,v.cx+v.reach,6,.45);}
// The kelp forest: stipes shoot up skyline-tall just behind each front, fronds and floats along them, and slump back down in the undertow.
function drawVerdant(){const v=verdant;if(!v?.erupted||combat.ultimateTime<=0)return;const g=Math.sqrt(scale(combat)),gap=26*g,tall=900,
  fall=v.settle?Math.max(0,combat.ultimateTime/SARG.vErupSettle):1;
 for(const dir of [-1,1])for(let d=gap*.5;d<=v.reach;d+=gap){const x=v.cx+dir*d,sx=x-camera;if(sx<-30||sx>viewW()+30)continue;
  const grow=Math.min(1,(v.reach-d)/(200*g)),H=(60+tall*grow)*fall*(.75+.25*Math.sin(d*.37)),gy=groundAt(x),sw=Math.sin(time*3+d*.02)*6*grow,k=Math.round(d/gap),wd=Math.max(3,5*g);
  if(H<4)continue;rect(sx-wd/2,gy-H,wd,H,k%2?'#2f5a22':'#3f6b2a');rect(sx-wd/2,gy-H,1.5,H,'#6aa545');
  for(let y=gy-H+20;y<gy-12;y+=34*g){const fx=sx+(((k+Math.round(y))%2)?1:-1)*(wd/2+3)+sw*(1-(gy-y)/H);rect(fx-5,y,10,5,k%3?'#4f8a35':'#79ad91');if((Math.round(y)+k)%5===0){ctx.fillStyle='#c9a24a';ctx.beginPath();ctx.arc(fx,y+8,2.5*g,0,Math.PI*2);ctx.fill();}}
  if(d>v.reach-gap*1.5&&!v.settle){rect(sx-wd,gy-H-6,wd*2,8,'#a6d8b0');}}
 if(v.flash>0){ctx.globalAlpha=v.flash*1.2;rect(0,-2000,viewW()+40,4000,'#cfeedd');ctx.globalAlpha=1;}}
// Stampede: the bellow knocks back whatever is close, then once the roar strip ends he charges stampedeReach x stage scale (fixed at
// activation) out and back, so a bigger form charges further and faster in the same time (no building
// collision while charging), turning early at the world edge. Every building he touches is destroyed outright (trainWreck); everything
// else takes Ultimate damage once per pass.
// A building in the Stampede's path: destroyed whatever its HP (tall ones topple the way he is charging, via impactFeel), its facade
// blown out ahead of him at three heights, with a short crunch of hitstop and heavy shake.
function trainWreck(b:typeof buildings[number],dir:number,y:number){
 hit(b,b.hpNow,true,dir,{x:dir>0?b.x+4:b.x+b.w-4,y});
 const face=dir>0?b.x+4:b.x+b.w-4;
 for(let k=0;k<3;k++){const hy=b.base-Math.min(b.h-4,18+k*b.h/3);spawnDebris(face,hy,dir,6,1.8);burst(face,hy,'#e8d8ab',8);}
 freeze(B.stampedeCrunch);shake=Math.max(shake,12);}
function tickStampede(dt:number,w:number,h:number){
 const s=stampede!,el=B.ultimateDuration-combat.ultimateTime,roar=animDuration(activeKaiju,'ultRoar',combat.stage)||.6,dmg=B.stampedeDamage*damageMultiplier(combat);
 ultimateTimer-=dt;
 if(!s.bellowed&&ultimateTimer<=0){s.bellowed=true;shake=Math.max(shake,10);burst(player.x+w/2+s.dir*w*.4,player.y+h*.3,'#f1e2c4',18);
  const life=B.bellowRange/B.ultimateSpeed;for(const direction of [-1,1])waves.push({x:player.x+w/2,vx:direction*B.ultimateSpeed,life,max:life,damage:B.bellowDamage*damageMultiplier(combat),hits:new Set(),ult:true,size:1.1,knockback:B.stampedeKnockback});}
 if(el<roar)return;
 s.charging=true;
 const atEdge=s.dir<0?player.x<=0:player.x>=worldWidth-w,speed=2*s.reach/Math.max(.2,B.ultimateDuration-roar);
 if(!s.turned&&(Math.abs(player.x-s.start)>=s.reach||atEdge)){s.turned=true;s.dir=-s.dir;s.hits=new Set();}
 // Home again: stop at the start line (he finishes where he began) and let the gallop play out the last instants.
 const home=s.turned&&(s.dir>0?player.x>=s.start:player.x<=s.start);
 player.face=s.dir;if(!home)player.x=Math.max(0,Math.min(worldWidth-w,player.x+s.dir*speed*dt));
 const box={x:player.x-(s.dir<0?w*.35:0),y:player.y-4,w:w*1.35,h:h+8},first=(o:object)=>!s.hits.has(o)&&!!s.hits.add(o);
 for(const b of buildings)if(b.hpNow>0&&hitsBox(b,box)&&first(b))trainWreck(b,s.dir,player.y+h*.5);
 for(const g of growths)if(g.hp>0&&overlaps(box,gbox(g))&&first(g))hitGrowth(g,dmg);
 if(objective&&!objective.shattered&&overlaps(box,obox())&&first(objective))hitObjective(dmg);
 if(rival&&!rival.dead&&overlaps(box,rival)&&first(rival))strikeRival(dmg,B.stampedeKnockback,s.dir,true);
 for(const u of military.units)if(u.hp>0&&overlaps(box,u)&&first(u))hitUnit(military,u,dmg,'player',B.stampedeKnockback,s.dir,true,'ultimate');
 for(const p of military.projectiles)if(!p.dead&&overlaps(box,{x:p.x-6,y:p.y-6,w:12,h:12}))intercept(military,p);
 for(const v of vehicles)if(loose(v)&&overlaps(box,vehicleBox(v))&&first(v))puntVehicle(v,dmg*.5,s.dir,true,1.6);
 shake=Math.max(shake,3);
 // Dust kicked up behind the hooves.
 for(let n=0;n<2&&particles.length<C.particleCap;n++)if(Math.random()<dt*30)particles.push({x:player.x+w/2-s.dir*w*.45,y:player.y+h-3,vx:-s.dir*(60+Math.random()*120),vy:-(40+Math.random()*110),life:.35+Math.random()*.3,color:Math.random()<.5?'#c9a77c':'#a8957a',size:2+Math.floor(Math.random()*4)});}
function useSuper(){if(activateSuper(combat)){action='SUPER FORM';actionTime=2;burst(player.x+bodyWidth()/2,player.y,'#f7a2d3',35);}}
function solidBodies(){return [...buildings.filter(b=>solid(b)&&!walkThrough(b)).flatMap(b=>solidParts(b)),...(rival&&!rival.dead?[rival]:[])];}
function syncBody(){
 // A width change on a wall (Sargathoth turning onto his side) keeps the wall-side edge on the wall; otherwise the body stays centred.
 const w=bodyWidth(),h=bodyHeight();if(w!==oldWidth||h!==oldHeight){const wallRight=clingPart?clingPart.x+clingPart.w/2>player.x+oldWidth/2:null;
 player.x-=wallRight===null?(w-oldWidth)/2:wallRight?w-oldWidth:0;player.y-=h-oldHeight;
 player.x=separateHorizontal({x:player.x,y:player.y,w,h},solidBodies(),worldWidth);oldWidth=w;oldHeight=h;}
}
window.addEventListener('keydown',e=>{
 if(mode==='intro'){e.preventDefault();if(!e.repeat)finishIntro();return;}
 if(['INPUT','SELECT'].includes((e.target as HTMLElement)?.tagName))return;
 const k=e.code;if(['Space','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyU','KeyI','KeyH','Escape','ShiftLeft','ShiftRight'].includes(k))e.preventDefault();
 if(cn?.phase==='lock'&&k==='KeyL'){if(!e.repeat)cannonPress();return;}// the beam lock (TYO card 8): Ranged is the mash, not the beam
 // ` toggles the hitbox overlay: every building part outlined (cyan solid, pink hit-only spire).
 if(k==='Backquote'&&!e.repeat){showHitboxes=!showHitboxes;return;}
 if(k==='Escape'&&!e.repeat){if(mode==='playing')pause();else if(mode==='paused')resume();return;}
 press(k,e.repeat);
});
// One key going down, from the keyboard or the touch controls (src/touch.ts sends the same codes). `touch`: from the on-screen
// controls, where a stray thumb on the stick should not dive, so down in the air only dives with Light (down + Light).
function press(k:string,repeat=false,touch=false){
 if(mode!=='playing'||drownLocked()||drainDive)return;keys.add(k);if(repeat)return;
 // Caught in a boss snare: jump tears free, mashing move or attack keys works it loose.
 if(playerSnared>0){if(k==='Space')playerSnared=0;else if(['KeyA','KeyD','KeyJ','KeyK','KeyL'].includes(k))snareMash();}
 // MechaKaiban: while L is held past a tap, A/D step the missile lock's reticle instead of moving him.
 if(isMecha()&&mkLock&&(k==='KeyA'||k==='KeyD')){if(mkLock.t>=MK.tapTime||mkMissiles>0)mkCycle(k==='KeyD'?1:-1);return;}
 // Double-tap A/D: start running (with a dash burst); the run stays latched until both are released.
 if((k==='KeyA'||k==='KeyD')&&player.grounded&&!clingTo){if(lastTap.code===k&&time-lastTap.t<MV.doubleTap){runLatch=true;dashT=MV.dashSeconds;dashAnim=true;burst(player.x+bodyWidth()/2,player.y+bodyHeight()-4,'#c9a77c',8);}lastTap={code:k,t:time};}
 // Off a wall, Space hops straight up; holding the direction away from the wall turns it into a leap away at run speed.
 if(k==='Space'&&clingTo&&canAct(combat)&&!combat.charging){const away=player.face>0?keys.has('KeyA'):keys.has('KeyD');clingTo=null;clingPart=null;grabLock=true;grabWait=MV.grabCooldown;player.vy=-jumpVelocity();player.grounded=false;
  if(away){airRun=true;player.face=-player.face;player.vy*=MV.runJumpLift;}}
 else if(k==='Space'&&player.grounded&&!jet&&!keys.has('KeyS')&&canAct(combat)&&!combat.charging){if(roll){roll=null;running=true;}airRun=running;player.vy=-jumpVelocity()*(running?MV.runJumpLift:1)*swimJump();thermalHop();player.grounded=false;}
 // Myrmex: Space in the air spends a wing-beat jump (the flap strip plays over the air loop).
 else if(k==='Space'&&isMyrmex()&&!player.grounded&&!clingTo&&!dive&&!roll&&!jet&&!held&&airJumps>0&&canAct(combat)&&!combat.charging){airJumps--;player.vy=-jumpVelocity()*MV.myrmexAirJump;
  if(loopAnim==='jumpAir'&&!attack){loopIntro=animDuration(activeKaiju,'jumpFlap',combat.stage)>0?'jumpFlap':'jumpRise';loopT=0;}action=airJumps?'WING BEAT':'WING BEAT · LAST';actionTime=.5;}
 // S in the air: slam dive (touch: down + Light). Not while MechaKaiban's boots are firing (flying he has Ranged only).
 if(k==='KeyS'&&!touch&&!player.grounded&&!clingTo&&!mkFlying&&startDive())return;
 if(k==='KeyJ'&&touch&&keys.has('KeyS')&&!player.grounded&&!clingTo&&startDive())return;
 // S on a storm-drain grate (Paris, `drains`): the drain dive, for the four that fit.
 if(k==='KeyS'&&player.grounded&&startDrain())return;
 if((k==='KeyA'||k==='KeyD')&&dive)dive.dir=k==='KeyD'?1:-1;
 if(k==='KeyS'&&running&&player.grounded&&startRoll())return;
 // No attacks or grabs from inside the ball.
 if(roll&&['KeyJ','KeyK','KeyL','KeyH','KeyU'].includes(k))return;
 // Breathing fire: nothing but steering and the Ultimate (which snuffs it).
 if(jet&&['KeyJ','KeyK','KeyL','KeyH'].includes(k))return;
 // While carrying a vehicle H/J/K throw it (L is ignored); otherwise H grabs.
 if(held){if(held.kind==='pole'&&(k==='KeyJ'||k==='KeyK'))swingPole();else if(isBulletTrain(held)&&(k==='KeyJ'||k==='KeyK'))swingTrain();else if(k==='KeyH'||k==='KeyJ'||k==='KeyK')throwHeld();if(k==='KeyU'){dropHeld();useUltimate();}return;}
 // Swimming: no Heavy and no grab (light, ranged and the Ultimate still work).
 if(swimming&&(k==='KeyK'||k==='KeyH'))return;
 // MechaKaiban flying: Ranged and the Ultimate only. L starts the lock (a tap is the miniguns: decided on release).
 if(isMecha()&&mkFlying&&['KeyJ','KeyK','KeyH'].includes(k))return;
 if(isMecha()&&k==='KeyL'){if(!mkLock&&canAct(combat)&&!combat.charging&&!mkCheck)mkLock={t:0,target:null,fill:0};return;}
 if(k==='KeyH'){tryGrab();return;}
 if(k==='KeyL'&&activeKaiju==='Sargathoth'&&kline&&reelLine())return;
 if(k==='KeyJ')performStrike(light(combat));if(k==='KeyK')beginHeavy(combat);if(k==='KeyL')performStrike(ranged(combat));if(k==='KeyU')useUltimate();if(k==='KeyI')useSuper();
}
function release(k:string){keys.delete(k);if(!keys.has('KeyA')&&!keys.has('KeyD'))runLatch=false;if(k==='KeyK'&&mode==='playing')performStrike(releaseHeavy(combat));if(k==='KeyL'&&mode==='playing'&&isMecha())mkRelease();}
// On a touch screen the first tap asks for fullscreen in landscape (Android; iOS has no page fullscreen: Add to Home Screen does it).
document.addEventListener('pointerdown',()=>{if(!touchUI()||document.fullscreenElement||!document.documentElement.requestFullscreen)return;
 document.documentElement.requestFullscreen().then(()=>(screen.orientation as ScreenOrientation&{lock?:(o:string)=>Promise<void>}).lock?.('landscape')).catch(()=>{});},{once:true});
const touchCtl=createTouch(document.body,{down:c=>press(c,false,true),up:release,pause,isDown:c=>keys.has(c)});
window.addEventListener('keyup',e=>release(e.code));window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
document.querySelector('#fullscreen')!.addEventListener('click',toggleFullscreen);
function update(dt:number){
 time+=dt;if(mode==='intro'){introElapsed+=dt;if(introElapsed>=INTRO_DURATION)finishIntro();else if(introScene(introElapsed)!==introIndex)introPanel();return;}if(mode!=='playing')return;
 if(cnSlow())dt*=BK.slow;// the cannon face-off (TYO card 8) runs in slow motion
 tickMilitaryFeel(dt);
 echo=false;if(hitstop>0){hitstop=Math.max(0,hitstop-dt);return;}
 performStrike(tickCombat(combat,dt));if(combat.cooldown>0)combat.cooldown+=dt*(1-tangleSlow());
 if(endIfDead())return;
 actionTime=Math.max(0,actionTime-dt);shake=Math.max(0,shake-dt*14);player.pose=Math.max(0,player.pose-dt);
 if(attack){attack.t+=dt;if(attack.t>=animDuration(activeKaiju,attack.anim,combat.stage))attack=null;}
 tickLine(dt);tickBladders(dt);
 if(tremor){tremor.t-=dt;if(tremor.t<=0)launchTremor();}
 if(poundDue){if(!canAct(combat)||!player.grounded||clingTo){poundDue=null;}else{poundDue.t-=dt;if(poundDue.t<=0){const st=poundDue.strike;poundDue=null;poundLand(st);}}}
 chargeArmor.on=activeKaiju==='Sargathoth'||isMecha();
 {const sg=activeKaiju==='Sargathoth'&&player.crouched&&player.grounded&&canAct(combat);holdfastT=sg?holdfastT+dt:0;const was=holdfast.on;holdfast.on=sg&&holdfastT>=SARG.holdfastDelay;holdfast.resist=SARG.holdfastResistance;
  if(holdfast.on&&!was){action='HOLDFAST';actionTime=.8;}
  if(holdfast.on&&(moodNow().rain||footBand()!=='dry'||submerged(player.x+bodyWidth()/2)||inVerdantFlood(player.x+bodyWidth()/2)))regenHP(combat,SARG.holdfastRegen*dt);}
 if(undertow){if(combat.dead||combat.stagger>0)undertow=null;else{undertow.t-=dt;if(undertow.t<=0){const s=undertow.strike;undertow=null;performStrike(s,true);}}}
 if(debris){debris.t-=dt;if(debris.t<=0)launchDebris();}
 // Venom Bomb: brew while L is held; releasing throws it (a hit or anything that stops him acting drops the brew).
 if(brew){if(!canAct(combat)||combat.dead)brew=null;else if(keys.has('KeyL'))brew.t+=dt;
  else{const charge=Math.min(1,brew.t/MV.cloudCharge);brew=null;attack={anim:'spitThrow',t:0};combat.rangedCooldown=MV.spitCooldown;
   spit={t:animImpact(activeKaiju,'spitThrow',combat.stage),dir:player.face,charge};if(spit.t<=0)launchSpit();}}
 if(spit){spit.t-=dt;if(spit.t<=0)launchSpit();}
 if(jet)tickJet(dt);
 if(!jet||jet.phase!=='on'){const bel=isBelial();jetFuel=Math.min(1,jetFuel+(bel?B.vomitRegen:B.jetRegen)*dt);if(jetLocked&&jetFuel>=(bel?B.vomitRelight:B.jetRelight))jetLocked=false;}
 heavyT=combat.charging?heavyT+dt:0;
 if((!running&&dashT<=0)||attack||(loopAnim==='dash'&&loopT>=animDuration(activeKaiju,'dash',combat.stage)))dashAnim=false;
 {const next=isClimbing?'climb':!player.grounded?'jumpAir':player.crouched?'crouch':walking?(held&&hasAnim(activeKaiju,'carryWalk',combat.stage)?'carryWalk':running&&!held&&dashAnim&&hasAnim(activeKaiju,'dash',combat.stage)?'dash':running&&!held&&hasAnim(activeKaiju,'run',combat.stage)?'run':'walk'):held&&hasAnim(activeKaiju,'carry',combat.stage)?'carry':'idle';
  // A run picked up from a standstill or a walk plays its lean-in; one carried on from a dash, a landing or a swing starts striding.
  const lead=next==='run'?loopLead(activeKaiju,'run',combat.stage):0;
  if(attack||combat.charging||combat.ultimateTime>0||jet){loopAnim=next;loopT=0;loopSkip=lead;loopIntro=null;}
  else if(next!==loopAnim){loopIntro=next==='climb'?'climbGrab':loopAnim==='climb'?(mantled?'climbMantle':null):next==='jumpAir'?(player.vy<0?'jumpRise':null):loopAnim==='jumpAir'?'jumpLand':next==='crouch'?'crouchDown':loopAnim==='crouch'?'crouchUp':null;loopSkip=['idle','walk','carry','carryWalk','crouch'].includes(loopAnim)?0:lead;loopAnim=next;loopT=0;}
  else loopT+=next==='climb'&&climbDir===0?0:next==='walk'&&running?dt*MV.runSpeed*.8:(next==='run'||next==='dash')&&dashT>0?dt*1.3:dt;}
 // Duck or charge, not both: crouch is ignored while a heavy is charging (starting one while ducked stands you up).
 const crouch=keys.has('KeyS')&&player.grounded&&!combat.charging&&!roll&&!jet&&!swimming;
 if(canAct(combat))player.crouched=crouch;
 syncBody();const w=bodyWidth(),h=bodyHeight();
 tickMecha(dt,w,h);
 if(dive&&(!canAct(combat)||clingTo))dive=null;
 {const st=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);if(dive&&st)dive.dir=st;}
 if(roll){roll.t-=dt;if(!canAct(combat))roll=null;else if(roll.t<=0)endRoll(false);}
 const steer=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);dashT=Math.max(0,dashT-dt);bargeT=Math.max(0,bargeT-dt);grabWait=Math.max(0,grabWait-dt);
 // Holding against the roll bursts out early.
 if(roll&&player.grounded&&steer===-roll.dir)endRoll(false);
 running=!roll&&!jet&&!!steer&&canAct(combat)&&!player.crouched&&!clingTo&&!combat.charging&&!dive&&(player.grounded?keys.has('ShiftLeft')||keys.has('ShiftRight')||runLatch:airRun)&&bandRuns(footBand())&&!softFeet();
 const gait=dive?MV.diveSteer:running?(dashT>0&&player.grounded?MV.dashSpeed:MV.runSpeed):1;
 let dx=roll?roll.dir*C.moveSpeed*MV.rollSpeed*Math.sqrt(scale(combat))*dt:!canAct(combat)||player.crouched||clingTo||playerSnared>0||mkLock&&mkLock.t>=MK.tapTime&&mkMissiles>0||mkCheck?0:steer*C.moveSpeed*gait*(activeKaiju==='Sargathoth'?SARG.moveSpeed:1)*tangleSlow()*(combat.superTime>0?B.superSpeed:1)*(combat.charging?B.chargeSlow:1)*(held?VC.holdSlow:1)*(jet?(isAtomo()?B.beamSlow:isBelial()?B.vomitSlow:B.jetSlow):1)*(brew?MV.cloudSlow:1)*wadeFactor()*dt;
 if(dx)player.face=dx>0?1:-1;
 const inputDx=dx;
 const kb=combat.transform>0||combat.ultimateTime>0?0:combat.knockback*dt;
 dx+=kb+ebbPush()*dt;let nx=Math.max(0,Math.min(worldWidth-w,player.x+dx)),wall:typeof clingTo=null,wallPart:HitPart|null=null;
 // Walls are the solid parts: on a landmark each tier stops you separately, so a setback is a ledge you can walk along.
 for(const b of buildings){if(!solid(b)||walkThrough(b)&&player.y+h>b.base-bodyHeight()*1.15)continue;let bumped=false;
  for(const p of solidParts(b))if(overlaps({x:nx,y:player.y,w,h},p)){if(inputDx&&Math.sign(p.x+p.w/2-player.x-w/2)===Math.sign(inputDx)){wall=b;wallPart=p;}nx=dx>0?Math.min(nx,p.x-w):dx<0?Math.max(nx,p.x+p.w):player.x;bumped=true;}
  if(bumped){if(Math.abs(combat.knockback)>M.collisionImpactMin)receiveHit(combat,Math.abs(combat.knockback)*M.collisionPlayerDamage,'environment');combat.knockback=0;}}
 if(rival&&!rival.dead&&overlaps({x:nx,y:player.y,w,h},rival))nx=dx>0?rival.x-w:dx<0?rival.x+rival.w:player.x;
 for(const b of booms)if(!b.down){const bb=boomBox(b);if(overlaps({x:nx,y:player.y,w,h},bb)){nx=player.x+w/2<b.x?bb.x-w:bb.x+bb.w;boomStats.blocked++;}}
 // The shore of over-your-head water is a drop-off: on your feet you won't step off it (a jump can still carry you in).
 if(bands()&&!swimRules()&&player.grounded&&!drown&&nx!==player.x&&blockedStep(player.x+w/2,nx+w/2,standHeight())&&!(rideables()&&deckUnder(nx+w/2,player.y+h)))nx=player.x;
 // Swimming, a shore or deck well above the float line is a wall: breach (Space) up onto it.
 if(swimming&&nx!==player.x&&groundAt(nx+w/2)<player.y+h-SWIM.climbOut*standHeight())nx=player.x;
 if(running&&player.grounded&&steer===runDir)runUp+=Math.abs(nx-player.x);else runUp=0;runDir=running?steer:0;
 walking=inputDx!==0&&player.grounded&&Math.abs(nx-player.x)>.01&&!roll;player.x=nx;
 // The ball smacks a wall: big hit, then ricochet back with a hop the first time, burst out the second.
 if(roll&&wall&&wallPart){hit(wall,MV.rollWallDamage*damageMultiplier(combat)*roll.power,false,roll.dir,{x:roll.dir>0?wallPart.x+4:wallPart.x+wallPart.w-4,y:player.y+h*.5});shake=Math.max(shake,7);
  if(roll.bounced)endRoll(true);else{roll.bounced=true;roll.dir=-roll.dir;player.face=roll.dir;roll.t=Math.min(roll.t,MV.rollAfterBounce);roll.hits.clear();player.vy=-jumpVelocity()*MV.rollHop;player.grounded=false;action='RICOCHET';actionTime=.8;}}
 if(roll)tickRoll(w,h);
 // Shoulder barge: running into a wall hits it (on a short cooldown); running through troops bowls them over.
 const gore=activeKaiju==='Kaiban';
 if(running&&player.grounded&&wall&&wallPart&&bargeT<=0&&runUp>=MV.bargeRunUp*scale(combat)){bargeT=MV.bargeCooldown;runUp=0;barges++;if(player.y+h>=wall.base-RB.max-4)punchThrough(wall);hit(wall,MV.bargeDamage*damageMultiplier(combat)*(dashT>0?1.5:1)*(gore?MV.goreMult:1),false,player.face,{x:player.face>0?wallPart.x+4:wallPart.x+wallPart.w-4,y:player.y+h*.5});shake=Math.max(shake,gore?7:4);action=gore?'GORE':'SHOULDER BARGE';actionTime=.6;}
 if(running&&player.grounded){for(const u of military.units)if(u.hp>0&&!UNITS[u.type].air&&overlaps({x:player.x,y:player.y,w,h},u)&&(bargeHits.get(u)??-9)<time-.6){bargeHits.set(u,time);hitUnit(military,u,MV.bargeUnitDamage*damageMultiplier(combat)*(gore?MV.goreUnitMult:1),'player',MV.bargeKnockback*(gore?MV.goreUnitMult:1),player.face,false,'melee');}
  // Gore Charge: cars in the way get flipped up over the tusks instead of stamped flat.
  if(gore)for(const v of vehicles)if(loose(v)&&!bargeHits.has(v)&&overlaps({x:player.x+w*.3,y:player.y,w:w*.7,h},vehicleBox(v))){bargeHits.set(v,time);puntVehicle(v,MV.bargeDamage*damageMultiplier(combat),player.face,false,MV.goreLift);}
  if(particles.length<C.particleCap&&Math.random()<dt*24)particles.push({x:player.x+w/2-player.face*w*.4,y:player.y+h-3,vx:-player.face*(40+Math.random()*90),vy:-(30+Math.random()*80),life:.3+Math.random()*.25,color:'#c9a77c',size:2+Math.floor(Math.random()*3)});}
 if(Math.abs(kb)>0&&Math.abs(combat.knockback)>M.collisionImpactMin){
 for(const b of buildings)if(b.hpNow>0&&hitsBox(b,{x:player.x,y:player.y,w,h},true)){
 if(b.kind!=='large'){damageBuilding(b,Math.abs(combat.knockback)*M.collisionBuildingDamage,'impact');releaseOccupants(population,buildings.indexOf(b),b.x+b.w/2);}
 receiveHit(combat,Math.abs(combat.knockback)*M.collisionPlayerDamage,'environment');combat.knockback=0;break;
 }}
 let prevBottom=player.y+h,climbing=false;const wasGrounded=player.grounded,prevTop=player.y;
 // The Stampede keeps gravity on (so charging off a roof drops him); every other Ultimate holds the kaiju in place.
 if(combat.transform<=0&&(combat.ultimateTime<=0||stampede)){
 player.grounded=false;
 if(!keys.has('KeyW'))grabLock=false;
 // A wall is one solid part: beside it and level with some of it (feet below its roof, head below its underside).
 const onWall=(b:NonNullable<typeof clingTo>,p:HitPart)=>solid(b)&&player.x+w>=p.x-4&&player.x<=p.x+p.w+4&&player.y+h>p.y+2&&player.y<p.y+p.h;
 if(clingTo&&(!clingPart||!onWall(clingTo,clingPart)||!canAct(combat)||combat.charging)){clingTo=null;clingPart=null;}
 if(!clingTo&&!grabLock&&!held&&!dive&&!roll&&keys.has('KeyW')&&canAct(combat)&&!combat.charging){
  for(const b of buildings){const p=solidParts(b).find(q=>onWall(b,q));if(p){clingTo=b;clingPart=p;mantled=false;break;}}}
 // Leap-grab: airborne and steering into a wall catches it; feet near the roof pull straight up onto it (ledge grab).
 if(!clingTo&&wall&&wallPart&&!wasGrounded&&grabWait<=0&&!held&&!dive&&!roll&&canAct(combat)&&!combat.charging&&onWall(wall,wallPart)){
  if(player.y+h<=wallPart.y+h*MV.ledgeGrab&&mantle(wall,wallPart,w,h))prevBottom=wallPart.y-.01;else if(!clingTo){clingTo=wall;clingPart=wallPart;mantled=false;airRun=false;}}
 if(clingTo&&clingPart){
 const b=clingTo,p=clingPart,roof=p.y;
 player.face=player.x+w/2<p.x+p.w/2?1:-1;
 // Pushing into the wall climbs just like W.
 const into=player.face>0?keys.has('KeyD'):keys.has('KeyA');
 climbDir=(keys.has('KeyS')?1:0)-(keys.has('KeyW')||into&&!keys.has('KeyS')?1:0);climbing=true;player.vy=climbDir*C.climbSpeed*(activeKaiju==='Sargathoth'&&!onBamboo()?SARG.climbSpeed:1);player.y+=player.vy*dt;
 if(climbDir<0&&player.y+h<=roof+8&&mantle(b,p,w,h)){climbing=false;prevBottom=roof-.01;}
 }
 if(!climbing){player.vy+=C.gravity*gravityScale()*dt;mkThrust(dt);
  if(wings()&&!dive&&!roll&&player.vy>0)player.vy=Math.min(player.vy,(keys.has('Space')?MV.myrmexGlideMax:MV.myrmexFallMax)*Math.sqrt(scale(combat)));
  thermalLift();
  player.y+=player.vy*dt;}
 isClimbing=climbing;
 }
 // Raised parts (a body on stilts, an arch's lintel) have an underside: rising into it stops at the ceiling.
 if(player.y<prevTop)for(const b of buildings){if(!solid(b))continue;for(const p of solidParts(b)){const under=p.y+p.h;
  if(under<b.base-1&&player.x+w>p.x&&player.x<p.x+p.w&&prevTop>=under-1&&player.y<under){player.y=under;if(b.slab&&player.vy<-SFC.pocketJump)bonkRoof(b,-player.vy);if(player.vy<0)player.vy=0;}}}
 if(!climbing&&player.vy>=0)for(const b of buildings){if(!solid(b))continue;for(const p of solidParts(b)){const roof=p.y;
 if(player.x+w>p.x&&player.x<p.x+p.w&&prevBottom<=roof+1&&player.y+h>=roof){player.y=roof-h-.01;player.vy=0;player.grounded=true;}}}
 // The elevated railway is a walkway: land on a standing span from above.
 if(!climbing&&player.vy>=0)for(const r of rails){if(!r.alive)continue;if(player.x+w>r.x0&&player.x<r.x1&&prevBottom<=r.y+1&&player.y+h>=r.y){player.y=r.y-h-.01;player.vy=0;player.grounded=true;}}
 // The flood's crusts and the rim walkway are one-way floors: land on one from above.
 if(!climbing&&player.vy>=0&&finale?.flood)for(const fc of finale.flood.floors){if(player.x+w>fc.x&&player.x<fc.x+fc.w&&prevBottom<=fc.y+1&&player.y+h>=fc.y){player.y=fc.y-h-.01;player.vy=0;player.grounded=true;}}
 // Paris Act 2: a bateau-mouche's deck is a one-way floor for a kaiju of XOCHI.rideStage or smaller (the middle of the body over the deck: two boats side by side are one floor); a heavier one swamps it.
 {const was=riding;riding=null;if(was&&!climbing)leftBoat={v:was,t:time};if(!climbing&&player.vy>=0&&rideables())for(const v of vehicles){if(!deckOk(v))continue;
  if(player.x+w*.3<v.x+v.w&&player.x+w*.7>v.x&&(prevBottom<=v.y+3||wasGrounded&&prevBottom<=v.y+24)&&player.y+h>=v.y){if(combat.stage>carries(v)){rideStats.swamped++;sinkBoat(v);continue;}
   player.y=v.y-h-.01;player.vy=0;player.grounded=true;riding=v;v.moored=false;if(was!==v)rideStats.boarded++;break;}}}
 rideFloat(w,h,prevBottom,wasGrounded,climbing);
 // A ramp is walked up and down: feet follow its surface (the step tolerance is the same as for sloping streets).
 let onSlope=false;
 if(!climbing&&player.vy>=0)for(const s of slopes){const cx=player.x+w/2;if(!s.alive||cx<s.x0||cx>s.x1)continue;const sy=slopeY(s,cx),tol=Math.max(10,Math.abs(dx)*1.6+6);
  // Feet within a step of the surface follow it (up or down) while walking, so a descent is a walk and not a fall.
  if(player.y+h>=sy-(wasGrounded?tol:0)&&(prevBottom<=sy+1||wasGrounded&&player.y+h<=sy+tol)){player.y=sy-h-.01;player.vy=0;player.grounded=true;onSlope=true;}}
 const fallVy=player.vy;
 {const g=groundAt(player.x+w/2);if(player.y+h>=g||!onSlope&&wasGrounded&&!climbing&&player.vy>=0&&player.y+h>=g-Math.max(10,Math.abs(dx)*1.6+4)&&!buildings.some(b=>solid(b)&&roofUnder(b,player.x,player.x+w,player.y+h,2))){player.y=g-h;player.vy=0;player.grounded=true;}}
 // Swimming: water over the kaiju's head is a floor at the float line (landing in it, or walking in off the bed).
 {const was=swimming;swimming=false;const f=!climbing&&player.vy>=0?floatLine(player.x+w/2):null;
  // Buoyant: a body below the line (a deep plunge, a step off the bed) rises to it at SWIM.rise px/s; it swims once it's there.
  if(f!==null&&player.y+h>f+1&&prevBottom>f+1){player.y=Math.max(f-h,player.y-SWIM.rise*dt);player.vy=0;player.grounded=false;}
  else if(f!==null&&player.y+h>=f){player.y=f-h;player.vy=0;player.grounded=true;swimming=true;
   if(!was){const cx=player.x+w/2;splash(cx,waterAt(cx)!,!wasGrounded?22:10);dropHeld();cancelCharge(combat);player.crouched=false;if(dive){dive=null;shake=Math.max(shake,4);}}
   // The wake (art only): foam peeling off behind a swimmer on the move.
   if(walking&&particles.length<C.particleCap&&Math.random()<dt*28){const s=waterAt(player.x+w/2)!;particles.push({x:player.x+w/2-player.face*w*(.3+Math.random()*.25),y:s-1,vx:-player.face*(20+Math.random()*40),vy:-(10+Math.random()*30),life:.35+Math.random()*.3,color:Math.random()<.5?'#d8eef6':'#a8d8ee',size:2+Math.floor(Math.random()*3)});}}}
 if(swimming)wetWings=true;else if(player.grounded||clingTo)wetWings=false;
 if(player.grounded||clingTo)airJumps=wings()?MV.myrmexAirJumps:0;
 // A heavy landing on a wharf (not a walk, not a hop) drops the span.
 if(player.grounded&&!wasGrounded&&fallVy>200&&!swimming)batLanding();
 if(block.wharves&&player.grounded&&!wasGrounded&&fallVy>=WHARF.landVy)wharfSlam(player.x,player.x+w,player.y+h);
 if(player.grounded){clingTo=null;clingPart=null;isClimbing=false;airRun=false;if(dive){if(slamLand())player.vy=MV.diveSpeed*Math.sqrt(scale(combat));else dive=null;}}
 if(bands()&&!swimRules())tickDrowning(dt,w,h);
 tickDrain(dt,w,h);
 // Plunging through an aircraft hits it on the way down (once per dive): gunships hovering high used to be untouchable by a dive,
 // which only struck on landing.
 if(dive&&player.vy>0)for(const u of military.units)if(u.hp>0&&UNITS[u.type].air&&!dive.hits.has(u)&&overlaps({x:player.x,y:player.y,w,h},u)){dive.hits.add(u);
  hitUnit(military,u,MV.diveDamage*damageMultiplier(combat)*MV.diveAirMult,'player',MV.diveKnockback*.4,Math.sign(u.x+u.w/2-player.x-w/2)||player.face,false,'crush');shake=Math.max(shake,5);burst(u.x+u.w/2,u.y+u.h/2,'#ffd9a0',10);}
 // Dive trail: dust streaming up off the plunging body.
 if(dive&&particles.length<C.particleCap)particles.push({x:player.x+Math.random()*w,y:player.y+Math.random()*h*.4,vx:(Math.random()-.5)*40,vy:-(160+Math.random()*120),life:.25,color:'#e8d8ab',size:2+Math.floor(Math.random()*3)});
 // A charging Stampede plows through buildings; anything still standing pushes him out once the charge ends.
 if(!stampede?.charging)player.x=separateHorizontal({x:player.x,y:player.y,w,h},solidBodies(),worldWidth);
 // Creaking towers shudder and shed slabs off the facade, then go over.
 for(const b of buildings)if(b.creak>0){b.creak=Math.max(0,b.creak-dt);if(rand()<dt*7)spawnSlabs(b.x+b.w*rand(),b.base-b.h*(.5+rand()*.45),b.tiltDir,b.color,1,b.toppleUlt,.6);
  if(rand()<dt*30&&particles.length<C.particleCap)particles.push({x:b.x+rand()*b.w,y:b.base-b.h*rand(),vx:(rand()-.5)*30,vy:20,life:.6,color:'#cfc6a8',size:2});
  if(b.creak===0){b.topple=1;b.tilt=leanTilt(b);b.tiltV=F.toppleKick;}}
 for(const b of buildings)if(b.topple===1){b.tiltV+=F.toppleAccel*Math.sin(b.tilt+.2)*dt;b.tilt+=b.tiltV*dt;if(b.tilt>=Math.PI/2){b.tilt=Math.PI/2;b.topple=2;landTopple(b);}}
 for(const b of buildings){if(b.hpNow<=0&&b.collapse>0&&b.collapse<=dt&&!b.topple&&!b.creak)heapRubble(b);b.sway=Math.max(0,b.sway-dt);if(b.res&&b.sway<=0&&!b.damped)b.res=Math.max(0,b.res-RESONANCE.decay*dt);b.collapse=Math.max(0,b.collapse-dt);b.jolt=Math.max(0,b.jolt-dt);if(b.kind==='tiny'&&(!b.role||b.role==='hydrant')&&b.deco!=='bassin'&&b.hpNow>0&&overlaps({x:player.x,y:player.y,w,h},{x:b.x,y:b.base-b.h,w:b.w,h:b.h})){if(Math.abs(kb)>.01){damageBuilding(b,b.hpNow,'impact');releaseOccupants(population,buildings.indexOf(b),b.x+b.w/2);}else hit(b,b.hpNow);}}
 for(const v of vehicles)if(loose(v)&&!(isBateau(v)&&combat.stage<=carries(v))&&overlaps({x:player.x+w*.18,y:player.y,w:w*.64,h},vehicleBox(v)))flattenVehicle(v,Math.abs(kb)<.01);
 echo=true;tickVehicles(dt);echo=false;
 award(tickPopulation(population,dt,{x:player.x,y:player.y,w,h},worldWidth,Math.abs(kb)<.01));
 for(const s of shots){const old=s.x;s.x+=s.vx*dt;s.life-=dt;
 if(!bounceShot(s,old,s.y,s.damage)&&projectileStrike(old,s.y,s.x,s.y,s.damage,s.knockback,Math.sign(s.vx)||1,s.y))s.life=0;}
 // Debris Shotgun rocks fly ballistic, stop on the first thing they hit and crumble on the street.
 echo=true;
 for(const r of rocks){const ox=r.x,oy=r.y;r.vy+=B.debrisGravity*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.life-=dt;r.spin+=dt*14;
 if(!bounceShot(r,ox,oy,r.damage)&&projectileStrike(ox,oy,r.x,r.y,r.damage,r.knockback,Math.sign(r.vx)||1,r.y,!!r.ult))r.life=0;
 if(r.life>0&&r.meteor){const bl=vehicles.find(o=>o.kind==='bull'&&o.state!=='held'&&overlaps({x:r.x-r.size,y:r.y-r.size,w:r.size*2,h:r.size*2},vehicleBox(o)));if(bl){r.life=0;bullHurt(bl,BL.rock,Math.sign(r.vx)||1);}}
 if(r.life>0&&r.y>=groundAt(r.x)-2){r.life=0;burst(r.x,groundAt(r.x)-3,'#c9a77c',3);}}
 rocks=rocks.filter(r=>r.life>0&&r.x>0&&r.x<worldWidth);
 // Magma Dive globs: ballistic like the rocks; a glob that reaches the street splats into a small lava pool.
 for(const g of globs){const ox=g.x,oy=g.y;g.vy+=(g.grav??B.debrisGravity)*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.life-=dt;
 if((!g.ult||g.vy>0)&&!bounceShot(g,ox,oy,g.damage)&&projectileStrike(ox,oy,g.x,g.y,g.damage,g.ult?90:g.venom?30:40,Math.sign(g.vx)||1,g.y,g.ult,g.ult?{x:g.x,y:g.y}:undefined)){g.life=0;if(g.venom)burstVenom(g.x,g.y,g.venom,Math.sign(g.vx)||1);
  else{burst(g.x,g.y,'#ff8a1f',g.ult?8:4);lightBoatsNear(g.x-6,g.x+6);}if(g.ult&&!g.bomb)eruptLandings.push(g.x);}
 if(g.life>0&&g.y>=((g.vy>0&&!g.venom?floodSurfaceAt(g.x):null)??groundAt(g.x))-2){g.life=0;const grow=Math.sqrt(scale(combat)),dm=damageMultiplier(combat);
  if(g.bomb){addPool(g.x,VO.poolWidth*grow,VO.poolDamage*dm,true,VO.poolSeconds);burst(g.x,groundAt(g.x)-3,'#ffb13b',8);shake=Math.max(shake,3);}
  else if(g.ult){eruptLandings.push(g.x);addPool(g.x,B.eruptPool*grow,B.eruptPoolDamage*dm,true,B.eruptPoolSeconds);burst(g.x,groundAt(g.x)-3,'#ffb13b',8);shake=Math.max(shake,3);}
  else if(g.venom)burstVenom(g.x,groundAt(g.x)-4,g.venom,Math.sign(g.vx)||1);
  else{addPool(g.x,MV.lavaGlobPool*grow,MV.lavaPoolDamage*dm);burst(g.x,groundAt(g.x)-3,'#ff8a1f',4);}}}
 globs=globs.filter(g=>g.life>0&&g.x>0&&g.x<worldWidth);tickRain(dt);tickPools(dt);tickBurns(dt);tickCorrosion(dt);tickPoison(dt);tickSnares(dt);tickBloom(dt);tickSyd1(dt);tickSyd2(dt);tickBondi(dt);tickSyd3(dt);tickClouds(dt);echo=false;

 shots=shots.filter(s=>s.life>0&&s.x>0&&s.x<worldWidth);
 if(combat.ultimateTime<=0){stampede=null;eruption=null;rave=null;mkCannon=null;if(verdant)endVerdant();}
 if(raveFlash&&(raveFlash.t+=dt)>.45)raveFlash=null;
 if(vFlood){vFlood.t-=dt;if(vFlood.t<=0)vFlood=null;}
 if(deluge)tickDeluge(dt,w,h);
 if(swarm)tickSwarm(dt,w,h);tickHives(dt);tickCombs();tickGalleries(dt);tickCannons(dt);tickFountains(dt);tickFlypast(dt);if(wasps.length)tickWasps(dt);tickSwarmFx(dt);
 if(combat.ultimateTime>0&&stampede)tickStampede(dt,w,h);
 else if(combat.ultimateTime>0&&eruption)tickEruption(dt,w,h);
 else if(combat.ultimateTime>0&&verdant)tickVerdant(dt,w,h);
 else if(combat.ultimateTime>0&&rave)tickRave(dt,w,h);
 else if(combat.ultimateTime>0&&mkCannon)tickCannon(dt,w,h);
 else if(combat.ultimateTime>0&&!deluge&&!isBelial()&&!isMyrmex()&&activeKaiju!=='Sargathoth'&&!isAtomo()&&!isMecha()){ultimateTimer-=dt;if(ultimateTimer<=0){ultimateTimer+=B.ultimatePulse;
 for(const direction of [-1,1])waves.push({x:player.x+w/2,vx:direction*B.ultimateSpeed,life:B.ultimateRange/B.ultimateSpeed,max:B.ultimateRange/B.ultimateSpeed,damage:B.ultimateDamage*damageMultiplier(combat),hits:new Set(),ult:true,size:1,knockback:280});shake=Math.max(shake,4);}}
 echo=true;
 for(const wave of waves){const old=wave.x,z=wave.size;wave.x+=wave.vx*dt;wave.life-=dt;for(const b of buildings)if(b.hpNow>0&&!wave.hits.has(b)&&hitParts(b).some(p=>p.y+p.h>=b.base-40*z&&Math.max(old,wave.x)+22*z>=p.x&&Math.min(old,wave.x)-22*z<=p.x+p.w)){wave.hits.add(b);hit(b,wave.damage,wave.ult,Math.sign(wave.vx)||1,{x:wave.x,y:groundAt(wave.x)-18*z});}for(const g of growths)if(g.hp>0&&!wave.hits.has(g)&&Math.abs(g.x-wave.x)<40*z){wave.hits.add(g);hitGrowth(g,wave.damage);}
  // Tremor waves kick up rock and dust as they roll.
  if(!wave.ult&&Math.random()<dt*28&&particles.length<C.particleCap)particles.push({x:wave.x+(Math.random()-.5)*24*z,y:groundAt(wave.x)-4,vx:Math.sign(wave.vx)*(40+Math.random()*90),vy:-(90+Math.random()*170)*z,life:.35+Math.random()*.35,color:Math.random()<.5?'#c9a77c':'#8d7a66',size:2+Math.floor(Math.random()*3*z)});}
 if(rival?.dead){echo=false;winCity();return;}
 for(const wave of waves){const z=wave.size,box={x:wave.x-30*z,y:groundAt(wave.x-30*z)-48*z,w:60*z,h:48*z};
 if(objective&&!objective.shattered&&!wave.hits.has(objective)&&overlaps(box,obox())){wave.hits.add(objective);hitObjective(wave.damage);}
 if(rival&&!rival.dead&&!wave.hits.has(rival)&&overlaps(box,rival)){wave.hits.add(rival);strikeRival(wave.damage,wave.knockback,Math.sign(wave.vx),wave.ult);}
 for(const u of military.units)if(u.hp>0&&!wave.hits.has(u)&&overlaps(box,u)){wave.hits.add(u);hitUnit(military,u,wave.damage,'player',wave.knockback,Math.sign(wave.vx),wave.ult,wave.ult?'ultimate':'ranged');}
 for(const p of military.projectiles)if(!p.dead&&overlaps(box,{x:p.x-6,y:p.y-6,w:12,h:12}))intercept(military,p);
 for(const v of vehicles)if(loose(v)&&!wave.hits.has(v)&&overlaps(box,vehicleBox(v))){wave.hits.add(v);puntVehicle(v,wave.damage*.5,Math.sign(wave.vx)||1,wave.ult,1.6);}
 }
 echo=false;if(rival?.dead){winCity();return;}
 if(rival){tickFinale(dt,w,h);if(rival.atom)atomArtPoints(rival);vulnerability.k=rival.belial?1+BB.corrodeVuln*(rival.kcorr?.stacks??0):1;if(!bossFrozen()&&!isTangled(rival))for(const hit of tickRival(rival,dt,{x:player.x,y:player.y,w,h},worldWidth,buildings,rivalEnv(w,h)))receiveHit(combat,hit.damage,'boss',hit.strength,hit.direction);if(rival.sarg)sargSnares();if(finale?.flood&&!rival.belial&&!rival.dead)keepToTiers(rival);for(const b of buildings)if(b.hpNow<b.hp)releaseOccupants(population,buildings.indexOf(b),b.x+b.w/2);if(endIfDead())return;}
 tickCity(dt,w);tickVolcano(dt);tickRiver(dt,w);tickXochi(dt);tickFire(dt);tickSF(dt);tickAct2(dt);tickConey(dt);tickCracks(dt);tickBridge(dt);tickResponse(dt);tickMains(dt);tickVents(dt);tickSeeps(dt);tickMex1(dt);tickMex2(dt);tickNyc2(dt);tickYard(dt);tickRails(dt,w,h);tickSlopes(dt);
 if(!cnPaused())tickMilitary(military,dt,camera,worldWidth,{x:player.x,y:player.y,w,h},destruction(buildings),rival||undefined,Math.abs(kb)<.01?'player':'military',viewW(),combat.stage);drainMilitary();tickDepth(dt);tickBlackout(dt);tickProject(dt);tickFloods(dt);tickScramble(dt);tickShinkansen(dt,w,h);tickMast(dt);tickFloodway(dt);tickFireworks(dt);tickHk1(dt);tickHk2(dt);tickHk3(dt,w,h);tickCc(dt,w);tickBalloons(dt);syncBody();if(endIfDead())return;
 waves=waves.filter(w=>w.life>0&&w.x>0&&w.x<worldWidth);
 // Ambient crystals and growths appear ahead of the kaiju (the way it faces), so heading west still finds them.
 ambientTimer+=dt;growthTimer+=dt;
 if(ambientTimer>=B.ambientInterval){ambientTimer=0;dropShards(Math.max(80,Math.min(worldWidth-80,player.x+w/2+55*player.face)),B.ambientCount);}
 if(growthTimer>=B.growthInterval){growthTimer=0;if(growths.filter(g=>g.hp>0&&!g.big&&!g.arc).length<B.growthCap)growths.push({x:Math.max(60,Math.min(worldWidth-100,player.x+w/2+140*player.face)),hp:B.growthHP});}
 growths=growths.filter(g=>g.hp>0);
 for(const shard of shards){shard.life-=dt;shard.vy+=380*dt;shard.x+=shard.vx*dt;shard.y+=shard.vy*dt;shard.vx*=Math.exp(-dt*4);
 shard.x=Math.max(8,Math.min(worldWidth-8,shard.x));
 if(shard.y>groundAt(shard.x)-10){shard.y=groundAt(shard.x)-10;shard.vy=0;}
 const px=player.x+w/2,py=player.y+h*.65,dist=Math.hypot(shard.x-px,shard.y-py);
 if(dist<B.shardMagnet){shard.x+=(px-shard.x)*Math.min(1,dt*6);shard.y+=(py-shard.y)*Math.min(1,dt*6);}
 if(overlaps({x:player.x-8,y:player.y-8,w:w+16,h:h+20},{x:shard.x-5,y:shard.y-8,w:10,h:16})){const before=combat.stage;collectCrystal(combat,B.shardValue);shard.life=0;if(before!==combat.stage){action=activeKaiju==='MechaKaiban'?`UPGRADE · ${stageLabel()}`:`EVOLUTION · STAGE ${combat.stage}`;actionTime=1.6;burst(px,py,'#f7a2d3',30);}}}
 shards=shards.filter(s=>s.life>0);syncBody();
 for(const c of chunks){c.life-=dt;c.vy+=F.chunkGravity*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.y+c.s>=groundAt(c.x+c.s/2)){c.y=groundAt(c.x+c.s/2)-c.s;if(c.bounces<1&&c.vy>60){c.vy*=-.32;c.vx*=.5;c.bounces++;}else{c.vy=0;c.vx*=Math.exp(-dt*9);}}}chunks=chunks.filter(c=>c.life>0);
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;p.life-=dt;}particles=particles.filter(p=>p.life>0);
 // Emitters that push a handful at once can overshoot the cap by a few; drop the oldest so it holds every frame.
 if(particles.length>C.particleCap)particles.splice(0,particles.length-C.particleCap);
 // Horizontal lead and vertical follow are worked out in screen space so they hold at any zoom.
 const vw=viewW();
 const target=Math.max(0,Math.min(worldWidth-vw,player.x+bodyWidth()/2-vw*(.42-.08*player.face)));camera+=(target-camera)*Math.min(1,dt*C.cameraSpeed);
 // Follow the kaiju up: lift only as far as needed to keep the drawn sprite's head (sprites run ~1.4x their hitbox) below line 130, so
 // the street stays in view as long as it can. No ceiling: the camera goes as high as the kaiju climbs.
 // A seabed kaiju (HKG card 2) walking the bed under deep water takes the camera down below the street with it.
 const head=player.y+bodyHeight()-1.4*bodyHeight(),rise=C.ground-head+(130-C.ground)/zoom,targetY=onSeabed()?Math.min(0,C.ground-(player.y+bodyHeight())+SWIM.seabedView/zoom):Math.max(0,rise);cameraY+=(targetY-cameraY)*Math.min(1,dt*C.cameraSpeed*1.4);
 if(objectiveOpen()&&(player.x>=worldWidth-bodyWidth()-3||(openLayout()&&player.x<=3))){exitSide=player.x<=3?'west':'east';results();}
}
function rect(x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function text(s:string,x:number,y:number,size=12,color='#e7edde',align:CanvasTextAlign='left'){ctx.fillStyle=color;ctx.font=`bold ${size}px monospace`;ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));}
function poly(points:number[][],color:string){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();}
// The swarm in the sky (Paris, states 3 and 4): at 3 a scatter of far specks drifting over the skyline; at 4 a dark churning mass of them banked over
// the far skyline, pulsing. Far parallax, so it hangs over the city rather than following the kaiju.
function drawSwarmSky(W:number){if(swarmState<3)return;const big=swarmState>=4,n=big?HIVE.mass:Math.round(HIVE.mass*.3),cx=W*.55-camera*.03,cy=big?120:110;
 // At 4 a dark smudge first, so the mass reads as one body from a distance.
 if(big){ctx.fillStyle='#1c1820';for(let k=0;k<5;k++){const ox=Math.sin(time*.4+k*1.7)*40,oy=Math.cos(time*.3+k)*10;ctx.globalAlpha=.16;ctx.beginPath();ctx.ellipse?.(cx+ox+(k-2)*90,cy+oy,170,46,0,0,Math.PI*2);ctx.fill();}}
 ctx.fillStyle=big?'#15121a':'#3a3640';
 for(let k=0;k<n;k++){const a=k*2.399+time*(.15+(k%7)*.03),r=(big?40:110)+((k*37)%(big?180:140)),x=cx+Math.cos(a)*r*1.8+Math.sin(time*.7+k)*8,y=cy+Math.sin(a*1.3)*r*.32+Math.cos(time+k)*4;
  ctx.globalAlpha=big?.6+.3*Math.sin(time*3+k):.4;const z=big?(k%3?3:4):(k%3?2:3);ctx.fillRect(x,y,z,Math.max(1,z-1));}
 ctx.globalAlpha=1;}
function background(){
 // W covers the zoomed-out view; layers repeat across it and the street fill runs down past the old 540 floor.
 const W=viewW()+100,top=C.ground-(C.ground+cameraY)/zoom-20,th=CITIES[cityIndex],m=moodNow(),night=m.lights>.6,nightA=thr(m.lights,.6,.4);
 // Sky: a gradient from the city's zenith colour down to its horizon light (flat fill where gradients are unavailable).
 const g=ctx.createLinearGradient?.(0,top,0,C.ground);if(g&&g.addColorStop){g.addColorStop(0,m.top);g.addColorStop(1,m.bottom);ctx.fillStyle=g;ctx.fillRect(0,top,W,540-top);}else rect(0,top,W,540-top,m.bottom);
 if(nightA>0){ctx.globalAlpha=nightA;for(let k=0;k<60;k++){const sx=(k*137%997)/997*W,sy=top+((k*71%331)/331)*(260-top);if(sy<300)rect(sx,sy,k%7?1:2,k%7?1:2,(Math.sin(time*2+k)>.6)?'#ffffff':'#c9d4e8');}ctx.globalAlpha=1;}
 // Sun (or moon), low in the sky so it reads behind the skyline.
 {if(block.moodRamp){// Continuous: the sun slides down behind the skyline as the light goes, then the moon rises (and the reverse toward dawn).
  const L=m.lights,sx=W*.72-camera*.02,moon=L>.55,k=moon?Math.min(1,(L-.55)/.45):Math.min(1,Math.max(0,(L-.15)/.4)),sy=moon?330+(150-330)*k:170+(330-170)*k,r=moon?18:30+20*k;
   ctx.globalAlpha=moon?.9:.75;ctx.fillStyle=m.sun;ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();
   if(!moon){ctx.globalAlpha=.18;ctx.beginPath();ctx.arc(sx,sy,r*1.8,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  else{const sx=W*.72-camera*.02,sy=m.lights>.6?150:m.lights>.35?250:170,r=m.lights>.35&&m.lights<.6?46:m.lights>.6?18:30;ctx.globalAlpha=m.lights>.6?.9:.75;
  ctx.fillStyle=m.sun;ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();if(!night){ctx.globalAlpha=.18;ctx.beginPath();ctx.arc(sx,sy,r*1.8,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}}
 if(boState>=1&&boState<4){const k=neonPulse()?.34:.16;ctx.globalAlpha=k;const gx=W*.55;
  const gg=ctx.createLinearGradient?.(0,C.ground-200,0,C.ground);if(gg&&gg.addColorStop){gg.addColorStop(0,'rgba(255,63,143,0)');gg.addColorStop(1,BO.glow);ctx.fillStyle=gg;ctx.fillRect(gx,C.ground-200,W-gx,200);}else rect(gx,C.ground-90,W-gx,90,BO.glow);ctx.globalAlpha=1;}
 drawSwarmSky(W);
 if(th.id==='sfo')sfBackdrop(W,m);else{farSkyline(th.style,W,m);
 if(nycDist())nycMidLayers(W,m);else{
 // Two parallax layers of city in the mood's colours; windows light up as the light goes.
 for(let i=-1,n=W/79+1;i<n;i++){const x=i*79-(camera*.13)%79,h=50+((i+22)*47%115);rect(x,315-h,50,h,m.far);rect(x+18,305-h,10,10,m.far);
  if(nightA>0){ctx.globalAlpha=nightA;for(let yy=322-h;yy<310;yy+=12)for(let xx=6;xx<44;xx+=11)if(((i*31+yy*7+xx)>>1)%4===0)rect(x+xx,yy,3,4,m.win+'99');ctx.globalAlpha=1;}}
 for(let i=-1,n=W/102+1;i<n;i++){const x=i*102-(camera*.26)%102,h=80+((i+17)*37%110);rect(x,370-h,65,h,m.mid);rect(x+4,374-h,56,4,m.far);
  for(let yy=390-h;yy<360;yy+=15)for(let xx=8;xx<59;xx+=15){const on=((i*13+yy*3+xx)>>2)%5<m.lights*4;rect(x+xx,yy,5,7,on?m.win:nightA>0?(block.moodRamp&&hexOk(m.far)?mixHex(m.far,'#1d2536',nightA):'#1d2536'):m.far);}}
 }}
 if(m.smog){ctx.globalAlpha=.28;rect(0,250,W,C.ground-250,'#e8b778');ctx.globalAlpha=1;}
 // Dense near-layer towers crowd the street and close in the skyline. Open layouts skip them so plazas read as open ground.
 if(!openLayout()&&th.id==='sfo')sfNearRow(W,m);
 else if(nycDist())nycBackRow(W,m,nycDist()!);
 else if(!openLayout())for(let i=-1,n=W/88+1;i<n;i++){const x=i*88-(camera*.5)%88,h=170+((i+31)*53%150);rect(x,C.ground-4-h,78,h,m.near);rect(x+78,C.ground-4-h,10,h,m.near);rect(x-2,C.ground-4-h,82,5,m.mid);for(let yy=C.ground-h+4;yy<C.ground-20;yy+=17)for(let xx=7;xx<72;xx+=16)rect(x+xx,yy,7,9,(i+yy)%5<1+m.lights*2?m.win:'#2a3540');}
 if(!hasTerrain()){rect(0,C.ground-4,W,10,'#c9c5ab');rect(0,C.ground+6,W,99,'#4c5755');rect(0,C.ground+8,W,3,'#202e31');
 for(let i=-1,n=W/85+1;i<n;i++)rect(i*85-camera%85,487,37,3,'#b4b294');rect(0,513,W,27+C.ground/zoom,'#34413f');}
 else{// Terrain: the curb, road and roadbed follow the ground profile; earth fills down to the bottom of the view.
  const bottom=540+C.ground/zoom,band=(off:number,th:number,col:string)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-8,bedAt(camera-8)+off);
   for(let x=0;x<=W+8;x+=8)ctx.lineTo(x,bedAt(x+camera)+off);for(let x=W+8;x>=-8;x-=8)ctx.lineTo(x,bedAt(x+camera)+off+th);ctx.closePath();ctx.fill();};
  // Where the street dips below the normal street line (not into a pit or a river, drawn separately), the far side of the dip is a stone retaining wall (capstone and railing
  // at street level), so the sunken stretch reads as a plaza, not a gap onto the sky.
  const wt=C.ground-4;const dipAt=(x:number)=>pitAt(x+camera)?wt:bedAt(x+camera)-4;let dipped=false;for(let x=-8;x<=W+8;x+=8)if(dipAt(x)>wt+1){dipped=true;break;}
  if(dipped){ctx.fillStyle='#8c8775';ctx.beginPath();ctx.moveTo(-8,wt);for(let x=-8;x<=W+8;x+=8)ctx.lineTo(x,Math.max(wt,dipAt(x)));ctx.lineTo(W+8,wt);ctx.closePath();ctx.fill();
   for(let x=-((camera%26)+26);x<W+26;x+=26){const d=dipAt(x+13)-wt;if(d<3)continue;
    for(let r=0;r*12<d;r++){const yy=wt+r*12;rect(x+(r%2?13:0),yy,1,Math.min(12,d-r*12),'#6f6b5c');rect(x,yy+11,26,1,'#6f6b5c');}
    rect(x,wt-3,26,4,'#c9c5ab');rect(x+3,wt-15,2,12,'#56625e');rect(x+16,wt-15,2,12,'#56625e');rect(x,wt-15,26,2,'#56625e');}}
  band(-4,bottom,'#34413f');band(-4,10,'#c9c5ab');band(6,99,'#4c5755');band(8,3,'#202e31');
  for(let i=-1,n=W/85+1;i<n;i++){const x=i*85-camera%85;rect(x,bedAt(x+18+camera)+52,37,3,'#b4b294');}
  drawRiverBack();drawBooms();}
 // Street lamps are world props now (src/vehicles.ts createLamps), drawn with the vehicles.
}
function drawBuilding(b:typeof buildings[number]){
 if(b.topple===2||b.lifted)return;
 if(b.slab){drawSlab(b);return;}
 if(b.deco==='updeck'){drawUpperDeck(b);return;}
 if(b.deco==='btower'){drawBridgeTower(b);return;}
 // Falling: draw the intact structure rotated about its base corner on the fall side.
 if(b.topple===1){const px=(b.tiltDir>0?b.x+b.w:b.x)-camera;if(px+b.h<-60||px-b.h>viewW()+60)return;ctx.save();ctx.translate(px,b.base);ctx.rotate(b.tiltDir*b.tilt);ctx.translate(-px,-b.base);drawStructure(b,b.x-camera,b.h);ctx.restore();return;}
 const x=b.x-camera+(b.jolt>0?b.joltDir*F.joltPixels*b.jolt/F.joltSeconds:0);if(x>viewW()+40||x+b.w<-40)return;
 // Creaking: shudder and start to lean the way it will fall.
 if(b.creak>0&&b.topple===0){const lean=.05*(1-Math.min(1,b.creak/Y.creakSeconds)),px=(b.tiltDir>0?b.x+b.w:b.x)-camera,sx=Math.sin(time*70)*2;
  ctx.save();ctx.translate(px,b.base);ctx.rotate(b.tiltDir*(lean+leanTilt(b)));ctx.translate(-px,-b.base);drawStructure(b,x+sx,b.h);ctx.restore();return;}
 if(b.hpNow<=0&&b.collapse<=0&&b.iron&&b.kind!=='tiny'){drawIronWreck(b,x);return;}
 if(b.hpNow<=0&&b.collapse<=0&&CITIES[cityIndex].material.frame&&b.kind!=='tiny'&&!b.role){// Steel-framed towers leave their skeleton standing.
  const fh=Math.min(b.h,320)*.45,cols=Math.max(2,Math.round(b.w/40));ctx.globalAlpha=.9;for(let k=0;k<=cols;k++){const fx=x+k*(b.w-6)/cols;rect(fx,b.base-fh*(k%2?.8:1),4,fh*(k%2?.8:1),'#5d6a7a');}
  for(let yy=b.base-fh*.8;yy<b.base;yy+=24)rect(x,yy,b.w-2,3,'#6c7480');ctx.globalAlpha=1;}
 if(b.deco==='concourse'&&b.hpNow<=0&&b.collapse<=0)return;
 if(b.hpNow<=0&&b.collapse<=0){rect(x,b.base-7,b.w,7,'#62625b');for(let j=0;j<b.w;j+=13)rect(x+j,b.base-8-(j%7),10,8+j%7,'#898879');return;}
 // A tower going down into the rail yard leans over as it sinks (no clip: the deck it stood on is gone).
 {const yf=yardFall.get(b);if(yf&&b.hpNow>0){const px=(yf.dir>0?b.x+b.w:b.x)-camera;ctx.save();ctx.translate(px,b.base);ctx.rotate(yf.dir*yf.lean);ctx.translate(-px,-b.base);drawStructure(b,x,b.h);ctx.restore();return;}}
 const squash=b.hpNow<=0?b.collapse/C.collapseDuration:1,sunk=b.sink>0,sw=b.sway>0?Math.sin(b.sway*18)*.012*b.sway:0;
 const tilted=!!b.lean&&b.kind!=='tiny';
 if(sunk||sw||tilted){ctx.save();if(sunk){ctx.beginPath();ctx.rect(x-LEAN.drawMax*b.h/20-20,-4000,b.w+LEAN.drawMax*b.h/10+40,4000+b.base-b.sink);ctx.clip();}if(tilted){const px=b.lean!>0?x+b.w:x;ctx.translate(px,b.base);ctx.rotate(b.lean!*Math.PI/180);ctx.translate(-px,-b.base);}if(sw){ctx.translate(x+b.w/2,b.base);ctx.rotate(sw);ctx.translate(-(x+b.w/2),-b.base);}}
 drawStructure(b,x,b.h*squash);if(sunk||sw||tilted)ctx.restore();if(b.hpNow>0){if(tiered(b)){for(const t of drawnParts(b,x,b.h))if(!t.spire)drawCorrosion(b,t.x,t.h,t.w,t.y);}else drawCorrosion(b,x,b.h);}
 if(b.collapse>0){rect(x-5,b.base-14,b.w+10,14,'#b1ac91');}
}
// Named NYC landmarks (no drawn `shape`) are drawn tier by tier from their hitbox parts.
const tiered=(b:typeof buildings[number])=>!!(b.landmark&&!b.shape&&b.parts);
// Parts in screen space for drawing: building-local parts squashed by h/b.h (collapse), shifted to screen x.
function drawnParts(b:typeof buildings[number],x:number,h:number){const k=h/b.h;
 return (b.parts??[]).map(p=>{const top=b.base-p.top*k,bot=b.base-(p.base??0)*k;return {x:x+p.x,y:top,w:p.w,h:bot-top,spire:!!p.spire,grounded:!p.base};});}
// Paris Act 2 (card 4): an `iron` building shows its frame: glass panes between exposed girders and cross-bracing over the facade, the rivets picked out.
function drawIronFace(b:typeof buildings[number],x:number,y:number,h:number){const w=b.w-7,bay=Math.max(18,Math.round(w/Math.max(2,Math.round(w/30)))),fl=Math.max(22,Math.round(h/Math.max(2,Math.round(h/34))));
 for(let yy=y+4;yy<y+h-6;yy+=fl)for(let xx=x+3;xx<x+w-4;xx+=bay){rect(xx+2,yy+2,Math.min(bay,x+w-4-xx)-4,fl-4,((xx+yy)>>4)%3?IRON.glass:IRON.glassDark);rect(xx+3,yy+3,3,fl-8,'rgba(255,255,255,.35)');}
 ctx.strokeStyle=IRON.girder;ctx.lineWidth=1.4;ctx.beginPath();for(let yy=y+4;yy<y+h-6;yy+=fl)for(let xx=x+3;xx<x+w-4-bay/2;xx+=bay){ctx.moveTo(xx,yy);ctx.lineTo(Math.min(x+w-4,xx+bay),yy+fl);}ctx.stroke();
 for(let xx=x+3;xx<x+w-1;xx+=bay)rect(xx-1,y,3,h,IRON.girder);for(let yy=y+4;yy<y+h;yy+=fl)rect(x,yy-1,w,3,IRON.girder);rect(x-2,y-4,w+4,5,IRON.girder);}
// A fallen iron building is a twisted frame: bent columns and sagging beams standing over a litter of glass, not a rubble heap.
function drawIronWreck(b:typeof buildings[number],x:number){const w=b.w-7,H=Math.min(b.h,260)*.42,cols=Math.max(3,Math.round(w/32)),g=b.base;
 ctx.strokeStyle=IRON.girder;ctx.lineWidth=3;ctx.beginPath();
 for(let k=0;k<=cols;k++){const fx=x+k*w/cols,hh=H*(.45+.55*((k*37+Math.round(b.x))%7)/6),bend=(k%2?1:-1)*(6+k%3*4);ctx.moveTo(fx,g);ctx.quadraticCurveTo(fx+bend*.4,g-hh*.6,fx+bend,g-hh);}
 for(let k=0;k<cols;k++){const a=x+k*w/cols,z=x+(k+1)*w/cols,ha=H*(.45+.55*((k*37+Math.round(b.x))%7)/6),hz=H*(.45+.55*(((k+1)*37+Math.round(b.x))%7)/6);ctx.moveTo(a,g-ha*.92);ctx.quadraticCurveTo((a+z)/2,g-Math.min(ha,hz)*.6,z,g-hz*.92);}
 ctx.stroke();for(let j=0;j<w;j+=9)rect(x+j,g-3-(j%5),6,3+(j%5),j%3?IRON.glass:IRON.glassDark);}
// Tour Eiffel's art (PAR card 7): drawn from its hitbox parts, so what you see is what you stand on and hit. Puddled-iron brown lattice: rails up each edge and
// cross-bracing between them, girder bands with a railing on the platforms, the great arch under the first platform, stone piers at the legs' feet, the hive
// (a lumpy comb with drones round it) on its mounting, the mast with its beacon. The current section shows its wear (acid green creeping over the iron, the rivets
// weeping) and pulses once it is corroded through.
function drawEiffel(b:typeof buildings[number],x:number){const E=EIFFEL,e=eiffel,dx=x-b.x,base=b.base,ps=hitParts(b),iron='#6d4f36',lite='#9a7550',dark='#3e2c1e',l=curLeg();
 const lattice=(px:number,py:number,pw:number,ph:number,bay:number)=>{rect(px,py,pw,ph,'rgba(62,44,30,.35)');rect(px,py,4,ph,iron);rect(px+pw-4,py,4,ph,iron);
  ctx.strokeStyle=iron;ctx.lineWidth=2;ctx.beginPath();for(let yy=py;yy<py+ph-1;yy+=bay){const y2=Math.min(py+ph,yy+bay);ctx.moveTo(px+3,yy);ctx.lineTo(px+pw-3,y2);ctx.moveTo(px+pw-3,yy);ctx.lineTo(px+3,y2);}ctx.stroke();
  for(let yy=py;yy<py+ph;yy+=bay)rect(px,yy,pw,3,lite);ctx.lineWidth=1;};
 // The great arch under the first platform, between the legs (art only: the gap under it is open).
 const d1=ps.find(p=>p.solid&&Math.abs(p.y-(base-E.p1))<1&&p.h<=E.deckT+1);
 if(d1){const ax0=b.x+E.legW[1]+dx,ax1=b.x+E.legE[0]+dx,ay=d1.y+d1.h;ctx.strokeStyle=iron;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(ax0,base-40);ctx.quadraticCurveTo((ax0+ax1)/2,ay-60,ax1,base-40);ctx.stroke();
  ctx.lineWidth=2;ctx.strokeStyle=lite;ctx.beginPath();ctx.moveTo(ax0,base-60);ctx.quadraticCurveTo((ax0+ax1)/2,ay-80,ax1,base-60);ctx.stroke();ctx.lineWidth=1;}
 for(const p of ps){const px=p.x+dx,py=p.y,pw=p.w,ph=p.h;
  if(!p.solid){rect(px+pw/2-3,py+10,6,ph-10,'#5a4230');rect(px+pw/2-1,py,2,12,'#cdb98a');if(Math.sin(time*4)>0)rect(px+pw/2-3,py-4,6,5,'#ff5a4a');continue;}
  const deck=ph<=E.deckT+1;
  if(deck){rect(px,py,pw,ph,iron);for(let xx=px+6;xx<px+pw-10;xx+=26)poly([[xx,py+ph],[xx+13,py+8],[xx+26,py+ph]],dark);rect(px,py,pw,5,lite);
   for(let xx=px;xx<px+pw;xx+=12)rect(xx,py-14,2,14,dark);rect(px,py-16,pw,3,dark);continue;}
  lattice(px,py,pw,ph,Math.max(40,Math.min(90,pw*.6)));
  if(!(p.y+p.h<base-1))rect(px-6,base-36,pw+12,36,'#9c958a');}
 // The hive on its mounting: a lumpy dark comb with gold cells, drones circling.
 if(e?.hive){const hx=b.x+(E.mount[0]+E.mount[1])/2+dx,hy=base-(E.coreTop+E.mountTop)/2,R=(E.mount[1]-E.mount[0])*.42;drawHiveBlob(hx,hy,R,1);}
 if(e?.hiveFall){const h=e.hiveFall;ctx.save();ctx.translate(h.x+dx,h.y);ctx.rotate(h.rot);drawHiveBlob(0,0,(E.mount[1]-E.mount[0])*.42,.9);ctx.restore();}
 // Wear on the current section: green creeping up the iron with the meter, drips, a pulse once eaten through.
 if(l&&finale?.woke){const k=Math.min(1,(l.wear+l.chip)/E.legHP);for(const q of l.boxes){const qx=q.x0+dx,qw=q.x1-q.x0,qh=(q.y1-q.y0)*k;
   ctx.globalAlpha=.18+.32*k;rect(qx,q.y1-qh,qw,qh,'#9ccc2a');ctx.globalAlpha=1;
   if(l.through){ctx.globalAlpha=.35+.35*Math.abs(Math.sin(time*6));ctx.strokeStyle='#e6ff8a';ctx.lineWidth=4;ctx.strokeRect(qx-3,q.y0-3,qw+6,q.y1-q.y0+6);ctx.lineWidth=1;ctx.globalAlpha=1;}
   else{ctx.globalAlpha=.6;ctx.strokeStyle='#ffe36b';ctx.setLineDash([10,8]);ctx.strokeRect(qx-3,q.y0-3,qw+6,q.y1-q.y0+6);ctx.setLineDash([]);ctx.globalAlpha=1;}
   if(k>.2&&particles.length<C.particleCap&&Math.random()<.25*k)particles.push({x:q.x0+Math.random()*qw,y:q.y0+Math.random()*(q.y1-q.y0),vx:0,vy:20+Math.random()*30,life:.5,color:Math.random()<.5?'#c8f03a':'#7fa61e',size:2});}}
 // Where a section was: a torn stump.
 for(const s of finale?.climb?.scars??[]){const sx=s.x+dx;for(let k=0;k<4;k++)poly([[sx-30+k*16,s.y1],[sx-24+k*16,s.y1-18-(k%2)*14],[sx-18+k*16,s.y1]],dark);}}
function drawHiveBlob(hx:number,hy:number,R:number,a:number){ctx.globalAlpha=a;
 for(let k=0;k<7;k++){const ang=k/7*Math.PI*2,rr=R*(.55+.12*((k*5)%3));ctx.fillStyle=k%2?'#4a3518':'#5c421c';ctx.beginPath();ctx.ellipse(hx+Math.cos(ang)*R*.35,hy+Math.sin(ang)*R*.3+R*.1,rr,rr*.8,0,0,Math.PI*2);ctx.fill();}
 for(let k=0;k<14;k++)rect(hx-R*.5+((k*37)%Math.max(1,Math.round(R)))*.9,hy-R*.3+((k*53)%Math.max(1,Math.round(R*.9))),6,5,k%3?'#d9a23a':'#f2c45a');
 ctx.globalAlpha=1;for(let k=0;k<10;k++){const t=time*2+k*.7;rect(hx+Math.cos(t*1.3+k)*R*1.2,hy+Math.sin(t+k*2)*R*.8,3,2,'#201810');}}
function drawStructure(b:typeof buildings[number],x:number,h:number){
 const y=b.base-h;
 if(b.prop){drawProp(b,x,h);if(b.prop==='ahuejote')drawBlaze(b,x,h);return;}
 if(b.landmark&&b.label==='TOUR EIFFEL'&&eiffel){drawEiffel(b,x);return;}
 if(b.role){drawUtility(b,x,h);return;}
 const g=gridOfB.get(b)??-1,lit=g>=0&&power[g],dark=!!(block.night||block.moodRamp||block.blackout)&&g>=0&&!power[g],tiers=tiered(b)?drawnParts(b,x,h):null;
 // Damage marks go on the facade: the whole front, or a tiered landmark's biggest solid tier.
 let fx=x,fy=y,fw=b.w,fh=h;
 if(tiers){drawTiers(b,tiers);const f=tiers.filter(t=>!t.spire).reduce((a,t)=>t.w*t.h>a.w*a.h?t:a);fx=f.x;fy=f.y;fw=f.w;fh=f.h;}
 else if(b.landmark&&b.shape&&b.shape!=='tower')drawLandmarkShape(b,x,y,h);else if(b.deco)drawDeco(b,x,y,h);else facade(b,x,y,h,lit,dark);
 if(b.board&&!tiers&&!b.deco)drawBoard(b,x,y,h,!dark);
 if(b.electric&&!tiers&&!b.deco)drawElectric(b,x,y,h);
 if(b.iron&&!tiers&&!b.deco&&!(b.landmark&&b.shape))drawIronFace(b,x,y,h);
 if(b.comb&&!tiers&&!b.deco)drawComb(b,x,y,h);
 if(b.label==='TOUR MONTPARNASSE'&&b.landmark)drawMontparnasse(b,x,y,h);
 if(b.label&&h>35&&!b.landmark){rect(x+4,y+h-47,b.w-16,17,'#263e46');text(b.label,x+(b.w-8)/2,y+h-35,9,'#eddfa8','center');}
 // Landmarks: stepped crown and blinking spire (seen when climbing), gold pilasters, and a street-level name banner.
 if(b.landmark&&!tiers&&(!b.shape||b.shape==='tower')&&b.label!=='TOUR MONTPARNASSE'){const cx=x+(b.w-7)/2;for(let px=x+8;px<x+b.w-14;px+=34)rect(px,y+7,3,h-7,'#e4cf8a');rect(x+12,y-14,b.w-31,14,b.color);rect(x+9,y-17,b.w-25,4,'#e4cf8a');rect(x+36,y-34,b.w-79,20,b.color);rect(x+33,y-37,b.w-73,4,'#e4cf8a');
  rect(cx-3,y-80,6,44,'#d9c894');rect(cx-1,y-94,2,14,'#f2e6b8');if(Math.sin(time*4)>0)rect(cx-2,y-97,4,4,'#f58f8f');}
 if(b.landmark&&b.label==='BIBLIOTECA CENTRAL'&&!tiers&&h>110)drawMosaic(b,x,y,h);
 if(b.landmark&&!tiers&&h>70){const cx=x+(b.w-7)/2;rect(x+6,y+h-58,b.w-19,21,'#3a3524');rect(x+6,y+h-58,b.w-19,2,'#e4cf8a');text(b.label,cx,y+h-43,11,'#f1dc96','center');}
 // Caches look ordinary but one window flashes crystal pink now and then; damage exposes the vein.
 if(b.cache&&b.hpNow>0){if((time*1.3+b.x*.01)%3<.3)rect(x+Math.round(b.w*.45),y+Math.round(h*.45),10,13,'#f6a8d6');if(b.hpNow/b.hp<.68)poly([[x+b.w*.3,y+h*.3],[x+b.w*.45,y+h*.5],[x+b.w*.35,y+h*.7],[x+b.w*.55,y+h*.55],[x+b.w*.42,y+h*.32]],'#f39bd0');}
 if(b.hpNow/b.hp<.68){poly([[fx+20,fy+13],[fx+25,fy+38],[fx+16,fy+51],[fx+31,fy+41],[fx+24,fy+11]],'#293e44');rect(fx+fw-32,fy+fh*.4,19,22,'#3e4a4c');}
 if(b.hpNow/b.hp<.34){poly([[fx+45,fy+7],[fx+36,fy+63],[fx+52,fy+87],[fx+44,fy+61],[fx+54,fy+9]],'#283b3f');rect(fx+10,fy+fh*.55,20,30,'#304347');for(let n=0;n<3;n++)rect(fx+fw*.6+Math.sin(time*2+n)*5,fy+15-n*14-(time*8%14),14+n*5,12,'#69736c');}
 // Holes stay where each blow landed (scaled with any squash); jagged, darker core, pale broken rim.
 for(const o of b.holes as (typeof b.holes[number]&{shape?:number[]})[]){if(o.y>b.h)continue;const cx=x+o.x,cy=b.base-o.y*h/b.h;
  if(!o.shape){o.shape=[];for(let k=0;k<8;k++){const a=k/8*Math.PI*2,j=.62+.38*Math.abs(Math.sin(o.seed*12.9898+k*78.233));o.shape.push(Math.cos(a)*o.r*j,Math.sin(a)*o.r*j);}}
  const q=o.shape,ring=(ox:number,oy:number,kx:number,ky:number,color:string)=>{ctx.fillStyle=color;ctx.beginPath();for(let k=0;k<16;k+=2){const px=cx+ox+q[k]*kx,py=cy+oy+q[k+1]*ky;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.closePath();ctx.fill();};
  ring(1,-1,1,.85,'#cfc6a8');const lit=block.moodRamp?o.seed%3===0||(o.seed*.618034)%1<thr(moodNow().lights,.45,.4):moodNow().lights>.4||o.seed%3===0;ring(0,0,1,.85,lit?'#7a5a32':'#3a3530');ring(0,.25*o.r,.8,.35,lit?'#d9a84e':'#4a4036');rect(cx-o.r*.75,cy+o.r*.12,o.r*1.5,2,'#151515');ring(0,-.2*o.r,.35,.25,'#121c20');}
 // Floors worn past half show a crack across that storey (two at a quarter).
 if(b.floors?.length){const fh=h/b.floors.length;b.floors.forEach((v,i)=>{if(v>b.floorMax*.5)return;const yy=b.base-(i+1)*fh+fh*.15,deep=v<b.floorMax*.25;
  // On a tiered landmark the crack only runs across the tiers at that height.
  const at=tiers?.filter(t=>!t.spire&&yy>=t.y&&yy<=t.y+t.h),x0=at?.length?Math.min(...at.map(t=>t.x))-x:0,x1=at?.length?Math.max(...at.map(t=>t.x+t.w))-x:b.w;if(at&&!at.length)return;
  for(let xx=x0+4;xx<x1-12;xx+=10){const j=((xx*7+i*13)%9)-4;rect(x+xx,yy+j*.6,11,2,'#20302f');}if(deep)for(let k=0;k<3;k++){const kx=x+b.w*(.2+k*.27);poly([[kx,yy],[kx+4,yy+fh*.35],[kx-2,yy+fh*.6],[kx+1,yy+fh*.6],[kx+7,yy+fh*.33],[kx+3,yy]],'#20302f');}});}
 {const p=roofOf.get(b);if(p&&!p.dead)drawRoof(p,x,h);}
 if(tunnels.has(b)&&b.hpNow>0){const tw=Math.min(b.w-12,bodyWidth()*1.1),th=Math.min(h-10,bodyHeight()*1.08),tx=x+(b.w-7-tw)/2,ty=b.base-th;
  ctx.fillStyle='#1a1512';ctx.beginPath();ctx.moveTo(tx,b.base);for(let k=0;k<=10;k++){const a=Math.PI*(1-k/10),j=((k*7+b.x)%5)-2;ctx.lineTo(tx+tw/2+Math.cos(a)*tw/2+j,ty+th*.35-Math.sin(a)*th*.35+j+th*.0);}ctx.lineTo(tx+tw,b.base);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.25;rect(tx+tw*.2,ty+th*.3,tw*.6,th*.7,moodNow().bottom);ctx.globalAlpha=1;}
 drawBlaze(b,x,h);
 if(reinforced.has(b)&&b.hpNow>0)for(let k=0;k*14<b.w-6;k++){rect(x+k*14,b.base-9,13,9,'#b8a77a');rect(x+k*14,b.base-9,13,2,'#d3c393');}
 if(b.jolt>F.joltSeconds*.55){ctx.globalAlpha=.5;rect(x,y,b.w-7,h,'#fff4dc');ctx.globalAlpha=1;}
}
// Facades by city. Every style keeps the same footprint (and hitbox); only the drawing changes. Windows light up with the city's
// mood (night cities are mostly lit) and on a powered city-systems grid.
// Debug overlay (`): the hitbox parts of every standing building, as collision sees them.
function drawHitboxes(){ctx.lineWidth=1.5;for(const b of buildings){if(b.hpNow<=0||b.lifted||b.topple)continue;for(const p of hitParts(b)){const x=p.x-camera;if(x>viewW()+40||x+p.w<-40)continue;
 ctx.strokeStyle=p.solid?'#38e8ff':'#ff5ad1';ctx.strokeRect(Math.round(x)+.5,Math.round(p.y)+.5,Math.round(p.w)-1,Math.round(p.h)-1);}}
 // The kaiju's body (yellow), its grab reach (green) and the last melee swing's box (red, fading out).
 const box=(b:{x:number,y:number,w:number,h:number},c:string)=>{ctx.strokeStyle=c;ctx.strokeRect(Math.round(b.x-camera)+.5,Math.round(b.y)+.5,Math.round(b.w)-1,Math.round(b.h)-1);};
 box({x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()},'#ffe04a');if(!held)box(grabBox(),'#5dff7a');
 if(swingBox&&time-swingBox.t<.4){ctx.globalAlpha=1-(time-swingBox.t)/.4;box(swingBox.b,'#ff4a4a');ctx.globalAlpha=1;}
 ctx.lineWidth=1;}
// Debug (hitbox view): the last melee strike's box and when it landed.
let swingBox:{b:{x:number,y:number,w:number,h:number},t:number}|null=null;
// Landmarks are drawn from their hitbox parts, so what you see is exactly what you can stand on and hit. Each tier gets a
// shadow, facade, gold cornice and pilasters; windows sit on one street-anchored grid so they line up across tiers.
// Spires are a needle with a blinking beacon; the name banner hangs on the widest tier at street level.
function drawTiers(b:typeof buildings[number],tiers:ReturnType<typeof drawnParts>){
 for(const t of tiers)if(!t.spire)rect(t.x+5,t.y+8,t.w,t.h-8,'#394d55');
 for(const t of tiers){
  // A spire is drawn only from the tier it rises out of (its part runs down to the street, hidden inside the tower).
  if(t.spire){const cx=t.x+t.w/2,foot=Math.min(t.y+t.h,...tiers.filter(o=>!o.spire&&cx>=o.x&&cx<=o.x+o.w).map(o=>o.y));rect(t.x,t.y+12,t.w,foot-t.y-12,'#d9c894');rect(cx-1,t.y,2,12,'#f2e6b8');if(Math.sin(time*4)>0)rect(cx-2,t.y-3,4,4,'#f58f8f');continue;}
  rect(t.x,t.y,t.w-7,t.h,b.color);
  const x0=t.x+10,x1=t.x+t.w-16,y1=t.y+16,y0=t.y+t.h-(t.grounded?30:10),bx=tiers[0].x;
  for(let wy=b.base-52;wy>=y1;wy-=22)if(wy+13<=y0)for(let wx=bx+12;wx<=x1-10;wx+=19)if(wx>=x0){rect(wx,wy,10,13,'#324953');rect(wx,wy,10,3,'#91a7a2');rect(wx+4,wy,2,13,b.color);}
  for(let px=t.x+8;px<t.x+t.w-14;px+=34)rect(px,t.y+7,3,t.h-7,'#e4cf8a');
  rect(t.x-3,t.y,t.w+4,5,'#e4cf8a');rect(t.x+2,t.y+5,t.w-10,3,'#5a523a');
  if(!t.grounded)rect(t.x,t.y+t.h-4,t.w-7,4,'#2f3b40');}
 const base=tiers.filter(t=>t.grounded&&!t.spire).reduce((a,t)=>t.w>a.w?t:a,tiers[0]);
 rect(base.x+14,b.base-26,16,26,'#293f47');rect(base.x+17,b.base-23,10,18,'#8fa99e');
 if(base.h>70&&base.w>60){const cx=base.x+(base.w-7)/2;rect(base.x+6,b.base-58,base.w-19,21,'#3a3524');rect(base.x+6,b.base-58,base.w-19,2,'#e4cf8a');text(b.label,cx,b.base-43,11,'#f1dc96','center');}
 else{const w=Math.max(...tiers.map(t=>t.w)),top=tiers.find(t=>t.w===w)!;const cx=top.x+(top.w-7)/2;rect(top.x+6,top.y+top.h-30,top.w-19,21,'#3a3524');text(b.label,cx,top.y+top.h-15,11,'#f1dc96','center');}
}
// Times Square's facade billboards (BuildingSpec `board`): a big neon screen that cycles between two looks while its grid is live and goes dead
// black (a glint of street light on the glass) once the substation is down.
// In Tokyo, from the project's rollout on (card 2, PROJECT.broadcast), every screen shows the defence-force broadcast instead.
const boardAd=(i:number):[string,string,string]=>pjState>=1?['#10243f','#dfe9f5',PROJECT.broadcast[i%PROJECT.broadcast.length]]:BOARD_ADS[i%BOARD_ADS.length];
const BOARD_ADS:[string,string,string][]=[['#e0245e','#ffd24a','NOODLES'],['#1d9bf0','#e9f7ff','MUSICAL'],['#7a3df0','#ffb3f0','SODA'],['#12b886','#f4fff0','SNEAKERS'],['#f76707','#fff3bf','PIZZA']];
function boardLit(b:typeof buildings[number]){return powered(b.x+b.w/2);}
function drawBoard(b:typeof buildings[number],x:number,y:number,h:number,lit:boolean){const bw=b.w-7,bh=Math.min(h*.3,130),by=y+Math.max(20,h*.14),ad=boardAd(Math.abs(Math.round(b.x/7))),ph=Math.floor(time*.8+b.x*.003)%2===0;
 if(bw<50||h<90)return;rect(x+5,by-4,bw-10,bh+8,'#16181d');
 if(!lit){rect(x+8,by,bw-16,bh,'#090a0d');poly([[x+10,by+2],[x+bw*.5,by+2],[x+10,by+bh*.6]],'#ffffff0d');return;}
 ctx.globalAlpha=block.moodRamp?.2*Math.min(1,moodNow().lights):.2;rect(x-5,by-9,bw+10,bh+18,ad[0]);ctx.globalAlpha=1;
 if(drawLiveFeed(b,x+8,by,bw-16,bh))return;
 rect(x+8,by,bw-16,bh,ph?ad[0]:ad[1]);rect(x+8,by+bh*.62,bw-16,bh*.38,ph?ad[1]:ad[0]);
 text(ad[2],x+bw/2,by+bh*.5,Math.max(8,Math.min(15,Math.floor((bw-22)/ad[2].length*1.7))),ph?ad[1]:ad[0],'center');
 for(let k=0;k<5;k++)rect(x+10+((time*60+k*37)%(bw-24)),by+bh*.7+k%2*5,10,3,ph?ad[0]:ad[1]);}
function facade(b:typeof buildings[number],x:number,y:number,h:number,gridLit:boolean,dark=false){const th=CITIES[cityIndex],m=moodNow(),bw=b.w-7,base=b.base,st=th.style;
 const seed=(n:number)=>((n*2654435761+b.x*97)>>>0)%1000/1000,win=(xx:number,yy:number,off:string)=>(seed(xx*7+yy*13)<(dark?(block.moodRamp?m.lights*.55+(NYC2.darkWindows-m.lights*.55)*Math.min(1,m.lights):NYC2.darkWindows):m.lights*.55+(gridLit?.2:0)))?m.win:off;
 rect(x+5,y+8,b.w,h-8,'#222b31');rect(x,y,bw,h,b.color);
 if(st==='nyc'){for(let yy=y+10;yy<base;yy+=6){ctx.globalAlpha=.12;rect(x,yy,bw,1,'#000000');ctx.globalAlpha=1;}
  rect(x-3,y,b.w+4,7,'#cbbfa4');rect(x-2,y+7,b.w+2,3,'#5d4a40');
  for(let yy=22;yy<h-30;yy+=22)for(let xx=10;xx<bw-10;xx+=19){rect(x+xx,y+yy,10,13,win(xx,yy,'#2c3a42'));rect(x+xx-1,y+yy-2,12,2,'#d8cdb4');}
  if(bw>70&&h>120){const fx=x+bw*.52,fw=bw*.42;ctx.strokeStyle='#262626';ctx.lineWidth=1;for(let yy=y+40;yy<base-40;yy+=44){rect(fx,yy+14,fw,2,'#262626');rect(fx,yy+8,fw,1,'#262626');
    ctx.beginPath();ctx.moveTo(fx+fw*.15,yy+16);ctx.lineTo(fx+fw*.85,yy+58);ctx.stroke();}}
  rect(x+14,base-26,16,26,'#2b2420');rect(x+12,base-29,20,3,'#d8cdb4');
  if(nycDist()&&!b.landmark)nycFacade(b,x,y,h,bw,win,seed);}
 else if(st==='mex'){rect(x-2,y-6,bw+4,8,'#f2ead8');if(seed(1)<.6)rect(x+bw*.62,y-18,14,12,'#1e1e1e');
  for(let yy=26;yy<h-44;yy+=24){rect(x,y+yy-4,bw,2,'#ffffff33');for(let xx=10;xx<bw-12;xx+=20){rect(x+xx,y+yy,10,14,win(xx,yy,'#3b2f2a'));if((yy/24|0)%2===0){rect(x+xx-3,y+yy+14,16,2,'#2b2b2b');rect(x+xx-3,y+yy+10,1,4,'#2b2b2b');rect(x+xx+12,y+yy+10,1,4,'#2b2b2b');}}}
  for(let ax=x+4;ax<x+bw-16;ax+=22){rect(ax,base-26,16,26,'#3a2a22');ctx.fillStyle='#3a2a22';ctx.beginPath();ctx.arc(ax+8,base-26,8,Math.PI,0);ctx.fill();}}
 else if(st==='par'){for(let yy=y+34;yy<base;yy+=11){ctx.globalAlpha=.1;rect(x,yy,bw,1,'#5a4a30');ctx.globalAlpha=1;}
  poly([[x-3,y+30],[x+6,y],[x+bw-6,y],[x+bw+3,y+30]],'#58626a');rect(x-4,y+30,bw+8,3,'#efe6d0');
  for(let dx=x+12;dx<x+bw-16;dx+=26){rect(dx,y+10,10,14,win(dx,1,'#2d3338'));poly([[dx-2,y+10],[dx+5,y+4],[dx+12,y+10]],'#58626a');}
  rect(x+bw*.2,y-10,8,10,'#b9ae96');rect(x+bw*.7,y-12,8,12,'#b9ae96');
  const rows=Math.floor((h-80)/28);for(let r=0;r<rows;r++){const yy=y+42+r*28;for(let xx=9;xx<bw-10;xx+=17)rect(x+xx,yy,8,18,win(xx,yy,'#39434a'));if(r===0||r===rows-1){rect(x+4,yy+18,bw-8,2,'#2b2b2b');for(let k=x+4;k<x+bw-4;k+=4)rect(k,yy+13,1,5,'#2b2b2b');}}
  for(let k=0;k*8<bw-8;k++)rect(x+4+k*8,base-36,8,9,k%2?'#b9473b':'#efe6d8');rect(x+14,base-24,14,24,'#2b2420');}
 else if(st==='hkg'){for(let yy=14;yy<h-24;yy+=13)for(let xx=6;xx<bw-8;xx+=13){rect(x+xx,y+yy,7,7,win(xx,yy,'#28303c'));if(seed(xx+yy)<.35)rect(x+xx+8,y+yy+4,4,3,'#d9d9d9');}
  for(let yy=40;yy<h-40;yy+=52){rect(x-9,y+yy,10,1,'#6a6a6a');for(let k=0;k<3;k++)rect(x-8+k*3,y+yy+1,2,5,['#d94f4f','#4fa3d9','#e8d26a'][k]);}
  if(h>160){const sx=x+bw,sy=y+h*.3,sl=Math.min(140,h*.35),on=Math.sin(time*7+b.x)>-.85;rect(sx,sy,13,sl,'#1b1b22');rect(sx+1,sy+1,11,sl-2,on?(seed(3)<.5?'#ff4fa3':'#4fd1ff'):'#4a2a40');for(let k=sy+6;k<sy+sl-8;k+=14)rect(sx+3,k,7,8,'#1b1b22');}
  rect(x+12,base-22,16,22,'#20262e');}
 else if(st==='syd'){// Sydney: pale-glass CBD towers (the tall presets) over sandstone low-rise with iron-lace verandahs.
  if(b.h>=Math.round(400*C.cityScale)){rect(x,y,bw,h,seed(2)<.5?'#b8cdd6':'#c9d8dc');for(let yy=y+16;yy<base-30;yy+=16){rect(x,yy,bw,3,'#93abb7');for(let xx=4;xx<bw-4;xx+=12)if(seed(xx*5+yy)<m.lights*.5)rect(x+xx,yy+5,8,7,m.win);}
   for(let xx=x+12;xx<x+bw-2;xx+=12)rect(xx,y,1,h,'#8fa8b4');ctx.globalAlpha=.14;poly([[x+bw*.15,y],[x+bw*.4,y],[x+bw*.05,base],[x-bw*.2,base]],'#ffffff');ctx.globalAlpha=1;
   rect(x+bw*.22,y-12,bw*.56,12,'#9aa8ae');rect(x+bw*.26,y-9,bw*.48,2,'#7d8a90');rect(x+8,base-28,bw-16,28,'#2a3a44');rect(x+6,base-31,bw-12,3,'#93abb7');}
  else{const stone=['#d9b98a','#cfa877','#e2c99c'][Math.floor(seed(4)*3)];rect(x,y,bw,h,stone);for(let yy=y+18;yy<base;yy+=9){ctx.globalAlpha=.1;rect(x,yy,bw,1,'#6a4e2a');ctx.globalAlpha=1;}
   rect(x-3,y,bw+6,8,'#ead8b2');rect(x-1,y+8,bw+2,2,'#9c7d52');
   for(let yy=26;yy<h-52;yy+=26)for(let xx=10;xx<bw-12;xx+=19){rect(x+xx,y+yy,9,15,win(xx,yy,'#3a4a52'));rect(x+xx-2,y+yy+15,13,2,'#ead8b2');}
   // A pub verandah: a corrugated roof on posts, iron lace along its edge.
   rect(x-5,base-36,bw+10,4,'#6d7d82');for(let k=x-3;k<x+bw+4;k+=4)rect(k,base-32,2,3,'#2f3a3e');for(let k=x-3;k<x+bw+3;k+=Math.max(24,bw/4))rect(k,base-32,2,32,'#2f3a3e');
   rect(x+14,base-26,16,26,'#3a2a22');}}
 else{ctx.globalAlpha=.09;for(let xx=x+12;xx<x+bw;xx+=12)rect(xx,y,1,h,'#ffffff');for(let yy=y+14;yy<base;yy+=14)rect(x,yy,bw,1,'#ffffff');ctx.globalAlpha=.08;poly([[x+bw*.2,y],[x+bw*.45,y],[x+bw*.1,base],[x-bw*.15,base]],'#ffffff');ctx.globalAlpha=1;
  for(let yy=y+14;yy<base-30;yy+=14)if(seed(yy)<m.lights*.6)rect(x+3,yy+3,bw-6,6,m.win+'99');
  if(h>140){const sx=x-13,sy=y+h*.22,sl=Math.min(150,h*.4),c=['#ff4fa3','#ffd84f','#4fd1ff'][Math.floor(seed(5)*3)];rect(sx,sy,12,sl,'#14141c');rect(sx+1,sy+1,10,sl-2,Math.sin(time*9+b.x*.3)>-.9?c:'#3a2a3a');for(let k=sy+5;k<sy+sl-8;k+=12)rect(sx+3,k,6,7,'#14141c');}
  if(seed(9)<.5&&bw>60){rect(x+6,y-26,bw-12,22,'#14141c');rect(x+8,y-24,bw-16,18,Math.sin(time*2+b.x)>0?'#e04a7a':'#4a7ae0');rect(x+12,y-18,bw-24,2,'#ffffff');rect(x+12,y-12,(bw-24)*.6,2,'#ffffff');}
  rect(x+12,base-24,20,24,'#9fe6ff55');}}
// NYC fix card 5: a busier facade on the New York route levels' ordinary buildings: window AC units and awnings, hanging store signs and blade signs, a second fire escape,
// and a rooftop water tank (unless the building already carries a roof fixture). Drawing only: nothing here is a hitbox.
const NYC_SHOPS=['DELI','PIZZA','BAR','CAFE','NAILS','LIQUOR','BAGELS','LAUNDRY'],NYC_AWN=['#b9473b','#2f6a54','#2f5a8a','#d4a62f'];
function nycFacade(b:typeof buildings[number],x:number,y:number,h:number,bw:number,win:(xx:number,yy:number,off:string)=>string,seed:(n:number)=>number){
 const base=b.base,m=moodNow();
 // Window AC units, and the odd striped window awning.
 for(let yy=22;yy<h-30;yy+=44)for(let xx=10;xx<bw-10;xx+=38){const s=seed(xx*3+yy*11);
  if(s<.4){rect(x+xx+1,y+yy+13,8,5,'#9aa0a3');rect(x+xx+1,y+yy+17,8,1,'#5a6064');rect(x+xx+2,y+yy+14,6,1,'#c4c9cc');}
  else if(s<.55){const c=NYC_AWN[Math.floor(seed(yy)*4)];for(let k=0;k<5;k++)rect(x+xx-1+k*2.4,y+yy-3,2.4,5,k%2?c:'#e8dfc8');}}
 // A second fire escape on the left of a wide building, platforms and a ladder.
 if(bw>90&&h>150){const fx=x+bw*.06,fw=bw*.3;ctx.strokeStyle='#262626';ctx.lineWidth=1;ctx.beginPath();for(let yy=y+60,k=0;yy<base-60;yy+=44,k++){rect(fx,yy+14,fw,2,'#262626');ctx.moveTo(fx+(k%2?fw*.85:fw*.15),yy+16);ctx.lineTo(fx+(k%2?fw*.15:fw*.85),yy+58);}ctx.stroke();}
 // Ground floor: a striped awning over a shop sign, and a blade sign on the corner.
 if(bw>56){const c=NYC_AWN[Math.floor(seed(3)*4)],ax=x+bw*.38,aw=bw*.5,sh=NYC_SHOPS[Math.floor(seed(4)*NYC_SHOPS.length)];
  for(let k=0;k*6<aw;k++)rect(ax+k*6,base-34,6,9,k%2?c:'#e8dfc8');rect(ax,base-25,aw,2,'#00000044');
  rect(ax,base-45,aw,9,'#1b1f22');text(sh,ax+aw/2,base-37.5,7,m.lights>.35?'#ffd98a':'#cbbf9a','center');
  rect(x-6,base-84,6,30,'#1b1f22');rect(x-5,base-83,4,28,seed(5)<.5?'#d94f4f':'#4fa3d9');}
 // A rooftop water tank on some of the taller buildings (a building with a roof fixture keeps its own).
 if(!b.roof&&h>150&&seed(77)<.45)nycWaterTower(x+bw*(.12+.45*seed(78)),y,28,'#4a3d32');
}
// Landmark silhouettes: the box is still the hitbox; the drawing is the monument.
function drawLandmarkShape(b:typeof buildings[number],x:number,y:number,h:number){const st=CITIES[cityIndex].style,bw=b.w-7,base=b.base,cx=x+bw/2,sh=b.shape;
 if(sh==='lattice'){const col=st==='tyo'?'#d9452f':'#6e5a48';ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,base);ctx.quadraticCurveTo(x+bw*.3,y+h*.45,cx-3,y+18);ctx.moveTo(x+bw,base);ctx.quadraticCurveTo(x+bw*.7,y+h*.45,cx+3,y+18);ctx.stroke();
  ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<14;k++){const t=k/14,yy=base-t*(h-18),half=(bw/2)*(1-t)**1.6+3;ctx.moveTo(cx-half,yy);ctx.lineTo(cx+half*.6,yy-(h-18)/14);ctx.moveTo(cx+half,yy);ctx.lineTo(cx-half*.6,yy-(h-18)/14);}ctx.stroke();
  for(const t of [.28,.56]){const half=(bw/2)*(1-t)**1.6+3;rect(cx-half-4,base-t*(h-18),half*2+8,6,col);if(st==='tyo')rect(cx-half-4,base-t*(h-18)+6,half*2+8,3,'#eeeeee');}
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(cx,base,bw*.32,Math.PI,0);ctx.fillStyle=moodNow().bottom;ctx.fill();rect(cx-1,y-30,2,48,col);if(Math.sin(time*4)>0)rect(cx-2,y-32,4,4,'#ff5a5a');return;}
 if(sh==='dome'){const gold=st==='mex',body=gold?'#ece4d2':'#ece6d6',dome=gold?'#d9a441':'#efe9da';rect(x,y+h*.38,bw,h*.62,body);for(let px=x+8;px<x+bw-8;px+=16)rect(px,y+h*.45,5,h*.5,'#d2c8b0');rect(x-4,y+h*.38,bw+8,8,'#c9bea2');
  ctx.fillStyle=dome;ctx.beginPath();ctx.ellipse(cx,y+h*.38,bw*.38,h*.26,0,Math.PI,0);ctx.fill();rect(cx-8,y+h*.06,16,18,body);ctx.beginPath();ctx.ellipse(cx,y+h*.06,9,10,0,Math.PI,0);ctx.fill();rect(cx-1,y-6,2,12,'#8a7a5a');
  rect(cx-14,base-40,28,40,'#3b3326');ctx.fillStyle='#3b3326';ctx.beginPath();ctx.arc(cx,base-40,14,Math.PI,0);ctx.fill();return;}
 if(sh==='twin'){const tall=st==='tyo',tw=bw*.36,col=b.color;rect(x,y,tw,h,col);rect(x+bw-tw,y,tw,h,col);rect(x+tw,y+h*.45,bw-tw*2,h*.55,col);
  if(tall){poly([[x,y],[x+tw/2,y-30],[x+tw,y]],col);poly([[x+bw-tw,y],[x+bw-tw/2,y-30],[x+bw,y]],col);}else{for(const tx of [x,x+bw-tw]){rect(tx-3,y,tw+6,6,'#9a8f78');for(let k=0;k<3;k++)rect(tx+6+k*(tw-12)/2,y+24,5,h*.3,'#3b3b3b');}
   ctx.fillStyle='#3b3b3b';ctx.beginPath();ctx.arc(cx,y+h*.6,Math.min(18,(bw-tw*2)*.35),0,Math.PI*2);ctx.fill();ctx.fillStyle='#c0405a';ctx.beginPath();ctx.arc(cx,y+h*.6,Math.min(12,(bw-tw*2)*.22),0,Math.PI*2);ctx.fill();}
  for(let yy=y+30;yy<base-40;yy+=18){rect(x+6,yy,tw-12,8,'#2c3a42');rect(x+bw-tw+6,yy,tw-12,8,'#2c3a42');}rect(cx-12,base-34,24,34,'#2b2420');return;}
 if(sh==='bow'){// Cupid's Span: a giant bow half-buried on its back, the arrow driven into the ground through it, fletching up high.
  const ry=Math.min(h*.5,bw*.42),thick=Math.max(8,bw*.07);ctx.strokeStyle='#e9e2d0';ctx.lineWidth=thick;ctx.beginPath();ctx.ellipse(cx,base,bw/2-thick/2,ry,0,Math.PI,0);ctx.stroke();
  ctx.strokeStyle='#c9bfa6';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,base,bw/2-thick,ry-thick/2,0,Math.PI,0);ctx.stroke();
  ctx.strokeStyle='#3a3530';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+thick*.4,base-2);ctx.lineTo(x+bw*.42,base-ry*.25);ctx.lineTo(x+bw-thick*.4,base-2);ctx.stroke();
  const ax0=x+bw*.1,ay0=base-ry*1.3,ax1=x+bw*.78,ay1=base;ctx.strokeStyle='#b8433a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ax0,ay0);ctx.lineTo(ax1,ay1);ctx.stroke();ctx.lineWidth=1;
  const dx=(ax1-ax0),dy=(ay1-ay0),L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;for(let k=0;k<3;k++){const px=ax0+ux*(6+k*9),py=ay0+uy*(6+k*9);poly([[px,py],[px-uy*16-ux*10,py+ux*16-uy*10],[px-ux*8,py-uy*8]],'#f2efe6');poly([[px,py],[px+uy*16-ux*10,py-ux*16-uy*10],[px-ux*8,py-uy*8]],'#d9d4c6');}
  return;}
 if(sh==='arch'){const col=st==='mex'?'#7a6f60':'#d8ccae';if(st==='syd'){// Luna Park: the arch drawn as the grinning face over the gate.
   const ah=h*.42,aw=bw*.42;rect(x,y+h*.25,bw,h*.75,'#e9d8b0');rect(cx-aw/2,base-ah,aw,ah,'#1e2428');ctx.fillStyle='#1e2428';ctx.beginPath();ctx.arc(cx,base-ah,aw/2,Math.PI,0);ctx.fill();
   ctx.strokeStyle='#c0392b';ctx.lineWidth=6;ctx.beginPath();ctx.arc(cx,base-ah,aw/2+5,Math.PI,0);ctx.stroke();ctx.lineWidth=1;for(let k=-2;k<=2;k++)rect(cx+k*aw*.18-3,base-ah-aw/2-2,6,8,'#f4f1e6');
   for(const d of [-1,1]){ctx.fillStyle='#f4f1e6';ctx.beginPath();ctx.ellipse(cx+d*bw*.2,y+h*.36,bw*.1,h*.06,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#2d5f8a';ctx.beginPath();ctx.arc(cx+d*bw*.2,y+h*.37,bw*.04,0,Math.PI*2);ctx.fill();}
   rect(x-3,y+h*.25,bw+6,8,'#d7b25a');return;}rect(x,y+(st==='mex'?h*.3:h*.25),bw,h*(st==='mex'?.7:.75),col);rect(x-3,y+(st==='mex'?h*.3:h*.25),bw+6,10,'#bfb293');
  const ah=h*.42,aw=bw*.42;rect(cx-aw/2,base-ah,aw,ah,'#1e2428');ctx.fillStyle='#1e2428';ctx.beginPath();ctx.arc(cx,base-ah,aw/2,Math.PI,0);ctx.fill();
  if(st==='mex'){ctx.fillStyle='#4f6a5c';ctx.beginPath();ctx.ellipse(cx,y+h*.3,bw*.3,h*.22,0,Math.PI,0);ctx.fill();rect(cx-3,y+h*.02,6,14,'#4f6a5c');}else{rect(x,y+h*.25,bw,h*.12,'#cfc3a5');for(let k=x+6;k<x+bw-6;k+=14)rect(k,y+h*.28,8,10,'#bfb293');}return;}
 if(sh==='angel'){const col=b.color;// El Ángel de la Independencia: a stepped plinth, a tall cream column, the gilded winged Victory on top.
   const gold='#d9b04a',stone='#d8cfb4',shade='#b3a98c';rect(cx-bw*.42,base-h*.12,bw*.84,h*.12,shade);rect(cx-bw*.3,base-h*.17,bw*.6,h*.05,stone);rect(cx-bw*.2,base-h*.3,bw*.4,h*.13,stone);rect(cx-bw*.13,base-h*.84,bw*.26,h*.54,stone);rect(cx+bw*.03,base-h*.84,bw*.1,h*.54,shade);
   for(let k=0;k<7;k++)rect(cx-bw*.13,base-h*.32-k*h*.07,bw*.26,2,shade);rect(cx-bw*.2,base-h*.86,bw*.4,h*.03,stone);
   poly([[cx-bw*.3,base-h*.92],[cx-bw*.08,base-h*.89],[cx-bw*.06,base-h*.99],[cx-bw*.2,base-h*.95]],gold);poly([[cx+bw*.3,base-h*.92],[cx+bw*.08,base-h*.89],[cx+bw*.06,base-h*.99],[cx+bw*.2,base-h*.95]],gold);rect(cx-bw*.05,base-h*.99,bw*.1,h*.1,gold);ctx.fillStyle=gold;ctx.beginPath();ctx.arc(cx,base-h*1.005,bw*.05,0,Math.PI*2);ctx.fill();return;}
 if(sh==='skytree'){// The Skytree (TYO card 7; parts in src/hitbox.ts): the tripod foot tapering to the shaft in white steel lattice, the Tembo deck and the galleria as glazed rings, the antenna.
  const sw='#dfe5ea',ring='#c7d0d6',glaze='#7fb8d8',Y=(t:number)=>base-h*t,hw=(t:number)=>bw*(.34-.2*Math.min(1,t/.56));
  poly([[cx-bw*.34,base],[cx-bw*.14,Y(.56)],[cx+bw*.14,Y(.56)],[cx+bw*.34,base]],sw);
  ctx.strokeStyle='#9aa6ae';ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<10;k++){const t0=k*.056,t1=t0+.056;ctx.moveTo(cx-hw(t0),Y(t0));ctx.lineTo(cx+hw(t1),Y(t1));ctx.moveTo(cx+hw(t0),Y(t0));ctx.lineTo(cx-hw(t1),Y(t1));}ctx.stroke();
  rect(cx-bw*.14,Y(.62),bw*.28,h*.06,sw);rect(cx-bw*.3,Y(.62),bw*.6,h*.06,ring);rect(cx-bw*.3,Y(.62)+h*.025,bw*.6,3,glaze);
  rect(cx-bw*.08,Y(.76),bw*.16,h*.14,sw);rect(cx-bw*.2,Y(.8),bw*.4,h*.04,ring);rect(cx-bw*.2,Y(.8)+h*.015,bw*.4,2,glaze);
  rect(cx-5,Y(1),10,h*.2,sw);rect(cx-1,Y(1)-40,2,44,'#c9d1d6');if(Math.sin(time*3)>0)rect(cx-3,Y(1)-44,6,5,'#ff5a5a');
  // Held: the deck rim glows the crystal magenta.
  if(mastUp&&b===mastTower()){ctx.globalAlpha=.3+.15*Math.sin(time*5);rect(cx-bw*.32,Y(.62)-4,bw*.64,4,'#ff3df0');ctx.globalAlpha=1;}
  return;}
 if(sh==='needle'){const col=b.color;
  if(st==='syd'){// Sydney Tower: podium, slim shaft held by cables, the golden turret, the mast.
   const g='#d7b25a',sf='#c9ced2';rect(cx-bw*.14,base-h*.2,bw*.28,h*.2,'#b9c2c8');rect(cx-7,base-h*.74,14,h*.54,sf);ctx.strokeStyle='#8c969e';ctx.lineWidth=1;ctx.beginPath();
   for(const d of [-1,1]){ctx.moveTo(cx+d*bw*.14,base-h*.2);ctx.lineTo(cx+d*6,base-h*.74);}ctx.stroke();
   rect(cx-bw*.22,base-h*.86,bw*.44,h*.12,g);for(let k=1;k<4;k++)rect(cx-bw*.22,base-h*.86+k*h*.03,bw*.44,1,'#a8873a');rect(cx-4,base-h,8,h*.14,sf);rect(cx-1,y-46,2,50,'#9aa3a8');if(Math.sin(time*3)>0)rect(cx-2,y-48,4,4,'#ff5a5a');return;}
  if(st==='tyo'){poly([[x+bw*.2,base],[cx-6,y+30],[cx+6,y+30],[x+bw*.8,base]],'#cfd6dc');rect(cx-18,y+h*.3,36,12,'#cfd6dc');rect(cx-14,y+h*.15,28,8,'#cfd6dc');rect(cx-2,y-40,4,72,'#cfd6dc');if(Math.sin(time*3)>0)rect(cx-3,y-44,6,5,'#ff5a5a');
   ctx.strokeStyle='#8c969e';ctx.beginPath();for(let k=0;k<12;k++){const yy=base-k*(h/12),half=(bw*.3)*(1-k/12)+6;ctx.moveTo(cx-half,yy);ctx.lineTo(cx+half,yy-h/12);}ctx.stroke();return;}
  poly([[x,base],[x,y+h*.3],[cx,y],[x+bw,y+h*.15],[x+bw,base]],col);ctx.strokeStyle='#dfe7ee';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<5;k++){const yy=base-k*(h*.85/5);ctx.moveTo(x,yy);ctx.lineTo(x+bw,yy-h*.17);ctx.moveTo(x+bw,yy);ctx.lineTo(x,yy-h*.17);}ctx.stroke();ctx.lineWidth=1;
  for(const k of [-1,1])rect(cx+k*bw*.3-1,y-28,2,32,'#dfe7ee');return;}
 if(sh==='sails'){// The Opera House: a sandstone podium and three white shells (src/hitbox.ts 'sails' columns), ribbed tiles.
  const pod=h*.22;rect(x,base-pod,bw,pod,'#c9a77a');for(let k=x+6;k<x+bw-6;k+=10)rect(k,base-pod+5,2,pod-7,'#b08f63');rect(x-3,base-pod-3,bw+6,4,'#d8bb8e');
  for(const [sx,sw,sk] of [[.06,.34,1],[.4,.3,.8],[.7,.26,.58]]){const a=x+bw*sx,w2=bw*sw,top=base-h*sk,foot=base-pod;
   ctx.fillStyle='#f4f1e6';ctx.beginPath();ctx.moveTo(a,foot);ctx.quadraticCurveTo(a+w2*.2,top+(foot-top)*.1,a+w2*.92,top);ctx.quadraticCurveTo(a+w2*.95,top+(foot-top)*.5,a+w2,foot);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#d6cfbd';ctx.lineWidth=1;ctx.beginPath();for(let k=1;k<4;k++){ctx.moveTo(a+w2*.92,top);ctx.lineTo(a+w2*k/4,foot);}ctx.stroke();}
  return;}
 if(sh==='pagoda'){const tiers=5;for(let t=0;t<tiers;t++){const tw=bw*(1-t*.13),th2=h*.8/tiers,tx=cx-tw/2,ty=base-(t+1)*th2;rect(tx+tw*.12,ty+6,tw*.76,th2-6,'#b8432f');poly([[tx-10,ty+10],[tx+6,ty],[tx+tw-6,ty],[tx+tw+10,ty+10]],'#3a2d2a');}
  rect(cx-2,base-h,4,h*.2,'#c9a441');for(let k=0;k<5;k++)rect(cx-5,base-h+6+k*8,10,3,'#c9a441');return;}
 facade(b,x,y,h,false);}
// Street junk, each city's own: carts, cans, stands, columns, tables, stalls, vending machines.
const sc0=(n:number)=>Math.round(n*C.cityScale);
function drawProp(b:typeof buildings[number],x:number,h:number){const y=b.base-h,w=b.w,base=b.base;
 switch(b.prop){
  case 'hotdog':{rect(x,y+h*.35,w,h*.45,'#d9d4c6');rect(x,y+h*.35,w,3,'#c0392b');rect(x+w*.1,y,w*.8,h*.32,'#e9b44c');for(let k=0;k<4;k++)rect(x+w*.1+k*w*.2,y,w*.1,h*.32,'#c0392b');rect(x+w*.48,y+h*.3,2,h*.1,'#555');
   for(const k of [.2,.8]){ctx.fillStyle='#2b2b2b';ctx.beginPath();ctx.arc(x+w*k,base-3,3,0,Math.PI*2);ctx.fill();}break;}
  case 'trash':{rect(x+1,y+3,w-2,h-3,'#4a5a52');rect(x,y,w,4,'#5f7268');for(let k=x+3;k<x+w-2;k+=3)rect(k,y+6,1,h-8,'#3a4842');if(CITIES[cityIndex].style==='nyc')rect(x+2,y-3,4,3,'#d9d4c6');break;}
  case 'taco':{rect(x,y+h*.4,w,h*.6,'#c25b3c');rect(x+2,y+h*.45,w-4,4,'#e7c07a');poly([[x-3,y+h*.42],[x+w*.5,y],[x+w+3,y+h*.42]],'#2f8f6a');for(let k=0;k<5;k++)rect(x+k*w/5,y+h*.38,w/10,4,'#f2ead8');text('TACOS',x+w/2,y+h*.75,7,'#fff2c9','center');break;}
  case 'topiary':{// Versailles' parterre: a clipped yew, a cone on a short trunk in a white tub.
   rect(x+w*.25,base-h*.18,w*.5,h*.18,'#e8e2d0');rect(x+w*.45,base-h*.28,w*.1,h*.12,'#5a4632');poly([[x,base-h*.26],[x+w/2,y],[x+w,base-h*.26]],b.color);
   poly([[x+w*.5,y],[x+w,base-h*.26],[x+w*.6,base-h*.26]],'#2f5a30');break;}
  case 'tomb':{// Montparnasse cemetery: a headstone or a little chapel tomb, weathered stone, a cross or an urn on top.
   if(w>sc0(30)){rect(x,y+h*.3,w,h*.7,b.color);poly([[x-1,y+h*.3],[x+w/2,y],[x+w+1,y+h*.3]],'#8a8478');rect(x+w/2-3,y+h*.5,6,h*.5,'#3a3632');}
   else{rect(x+2,y+h*.15,w-4,h*.85,b.color);ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(x+w/2,y+h*.18,(w-4)/2,Math.PI,0);ctx.fill();rect(x+w/2-1,y-4,2,8,'#6a665c');rect(x+w/2-3,y-1,6,2,'#6a665c');}
   rect(x-2,base-3,w+4,3,'#7a766a');break;}
  case 'morris':{rect(x,y+6,w,h-6,'#2f5a45');rect(x-2,y+h-6,w+4,6,'#2a4a3a');ctx.fillStyle='#2f5a45';ctx.beginPath();ctx.ellipse(x+w/2,y+6,w*.6,6,0,Math.PI,0);ctx.fill();rect(x+2,y+12,w-4,h*.55,'#e8dcc0');rect(x+3,y+16,w-6,3,'#b9473b');rect(x+3,y+24,w-6,2,'#3a4a6b');break;}
  case 'shelter':{// Sydney: a bus shelter, glass panels under a flat roof, a bench and a lit ad panel.
   rect(x,y,w,4,'#5d6a70');rect(x+1,y+4,2,h-4,'#5d6a70');rect(x+w-3,y+4,2,h-4,'#5d6a70');ctx.globalAlpha=.35;rect(x+3,y+5,w-6,h-9,'#cfe7ef');ctx.globalAlpha=1;
   rect(x+w-12,y+6,8,h*.6,'#e8d26a');rect(x+5,base-h*.35,w-20,3,'#7a5a3a');rect(x+7,base-h*.35,2,h*.35,'#5d6a70');break;}
  case 'bin':{// Sydney: a council wheelie bin, red lid.
   rect(x+1,y+3,w-2,h-3,'#2f5a45');rect(x,y,w,4,'#c0392b');rect(x+w-3,y+1,3,3,'#2a2a2a');ctx.fillStyle='#1e1e1e';ctx.beginPath();ctx.arc(x+3,base-2,2,0,Math.PI*2);ctx.fill();break;}
  case 'cafe':{rect(x+w*.47,y+4,2,h-4,'#2b2b2b');rect(x,y+3,w,3,'#2b2b2b');rect(x+w*.3,base-2,w*.4,2,'#2b2b2b');poly([[x-4,y+2],[x+w/2,y-10],[x+w+4,y+2]],'#b9473b');rect(x-6,base-10,4,10,'#3b3b3b');rect(x+w+2,base-10,4,10,'#3b3b3b');break;}
  case 'workbench':{// A lab bench: a scarred plank on trestles with a rack of tools and a pink crystal shard under test.
   rect(x,y+h*.35,w,4,'#8a7a58');rect(x+2,y+h*.35+4,3,h*.65-4,'#4a4236');rect(x+w-5,y+h*.35+4,3,h*.65-4,'#4a4236');rect(x+3,y+h*.1,5,h*.25,'#9aa3a8');rect(x+w*.5,y+h*.18,3,h*.17,'#c9a91f');
   poly([[x+w*.68,y+h*.35],[x+w*.74,y+h*.02],[x+w*.84,y+h*.35]],Math.sin(time*3+x)>0?'#f291ca':'#d46fae');break;}
  case 'stall':{rect(x,y+h*.45,w,h*.55,'#7a5a3a');for(let k=0;k<4;k++)rect(x+3+k*(w-6)/4,y+h*.47,(w-6)/4-2,6,['#e8d26a','#d94f4f','#6fb36a','#e89a3a'][k]);poly([[x-4,y+h*.42],[x+2,y],[x+w-2,y],[x+w+4,y+h*.42]],'#c2312b');for(let k=0;k<4;k++)rect(x+4+k*w/4,y+2,w/8,h*.38,'#f2ead8');break;}
  // NYC fix card 5 street clutter: a subway entrance, a parked cab, a vendor's cart, a sidewalk shed.
  case 'kiosk':{rect(x,y+h*.34,w,h*.66,'#2d5a3f');rect(x+3,y+h*.46,w-6,h*.54,'#0d1114');for(let k=0;k<4;k++)rect(x+4,y+h*.56+k*h*.1,w-8,1,'#3a4a44');
   rect(x+w*.1,y+h*.05,2,h*.35,'#2d5a3f');rect(x+w*.9-2,y+h*.05,2,h*.35,'#2d5a3f');ctx.fillStyle=Math.sin(time*3+x)>-.7?'#bfe8c8':'#7fa88a';ctx.beginPath();ctx.arc(x+w*.1+1,y+h*.05,3.5,0,Math.PI*2);ctx.arc(x+w*.9-1,y+h*.05,3.5,0,Math.PI*2);ctx.fill();
   rect(x+w*.3,y+h*.2,w*.4,h*.14,'#e8f2e8');rect(x+w*.34,y+h*.25,w*.32,2,'#2d5a3f');break;}
  case 'cab':{rect(x,y+h*.42,w,h*.42,'#f2c230');poly([[x+w*.2,y+h*.42],[x+w*.3,y+h*.08],[x+w*.72,y+h*.08],[x+w*.84,y+h*.42]],'#f2c230');
   poly([[x+w*.26,y+h*.4],[x+w*.33,y+h*.14],[x+w*.48,y+h*.14],[x+w*.48,y+h*.4]],'#2c3a42');poly([[x+w*.52,y+h*.4],[x+w*.52,y+h*.14],[x+w*.68,y+h*.14],[x+w*.78,y+h*.4]],'#2c3a42');
   rect(x+w*.4,y,w*.2,h*.1,'#fff3c4');rect(x,y+h*.62,w,2,'#1c1c1c');rect(x+w-3,y+h*.5,3,5,moodNow().lights>.4?'#fff2b0':'#d9d2a0');
   for(const k of [.24,.76]){ctx.fillStyle='#1c1c1c';ctx.beginPath();ctx.arc(x+w*k,base-3,4,0,Math.PI*2);ctx.fill();}break;}
  case 'cart':{const cs=['#c2312b','#2f6fb0','#e9b44c'],cc=cs[Math.floor(x/7)%3<0?0:Math.floor(x/7)%3];rect(x+w*.46,y+h*.1,2,h*.5,'#555');poly([[x-3,y+h*.18],[x+w*.5,y-2],[x+w+3,y+h*.18]],cc);
   rect(x+w*.08,y+h*.5,w*.84,h*.34,'#cfd2d4');rect(x+w*.08,y+h*.5,w*.84,3,shade('#cfd2d4',.3));for(let k=0;k<3;k++)rect(x+w*.14+k*w*.26,y+h*.38,w*.18,h*.12,['#e8b04a','#d94f4f','#6fb36a'][(k+Math.floor(x))%3&3?k:0]);
   for(const k of [.22,.78]){ctx.fillStyle='#2b2b2b';ctx.beginPath();ctx.arc(x+w*k,base-3,3.5,0,Math.PI*2);ctx.fill();}break;}
  case 'scaffold':{const lit=moodNow().lights>.4;rect(x,y+h*.14,w,h*.14,'#2f5a45');rect(x,y+h*.28,w,2,'#1f3a2d');
   for(let k=0;k<=5;k++)rect(x+k*(w-3)/5,y+h*.28,3,h*.72,'#4a4f52');rect(x+2,y+h*.46,w-4,3,lit?'#e8c660':'#8a8460');
   for(let k=0;k<w-6;k+=12)rect(x+3+k,y+h*.3,1,h*.14,'#243f33');rect(x+w*.4,y+h*.02,w*.2,h*.12,'#f0c53a');break;}
  case 'tree':{// A park tree: a trunk and a round, layered crown.
   rect(x+w*.43,y+h*.42,w*.14,h*.58,'#6b4f33');ctx.fillStyle=b.color||'#4f7d4a';for(const [dx,dy,r] of [[.5,.26,.34],[.28,.4,.24],[.72,.4,.24],[.5,.12,.22]]){ctx.beginPath();ctx.arc(x+w*dx,y+h*dy,w*r+4,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#00000018';ctx.beginPath();ctx.arc(x+w*.6,y+h*.34,w*.3,0,Math.PI*2);ctx.fill();break;}
  case 'palm':{rect(x+w*.44,y+h*.28,w*.12,h*.72,'#7a5a3a');for(let k=0;k<5;k++)rect(x+w*.44,y+h*.34+k*h*.12,w*.12,2,'#5a4028');
   for(const [dx,dy] of [[-1,.1],[1,.1],[-.8,-.08],[.8,-.08],[0,-.16]])poly([[x+w*.5,y+h*.26],[x+w*.5+dx*w*.7,y+h*(.2+dy)],[x+w*.5+dx*w*.5,y+h*(.34+dy)]],'#4f7d4a');break;}
  case 'ahuejote':{// An ahuejote: a tall slim willow-like tree that anchors a chinampa, its crown drooping in long strands. On the doll island old dolls hang from it (atmosphere only).
   const cx=x+w*.5;rect(cx-w*.07,y+h*.3,w*.14,h*.7,'#5b4a34');ctx.fillStyle=b.color||'#5f8a4f';
   for(const [dx,dy,rw,rh] of [[0,.2,.5,.2],[-.3,.3,.3,.26],[.3,.3,.3,.26],[0,.42,.34,.22]]){ctx.beginPath();ctx.ellipse(cx+dx*w*1.4,y+h*dy,w*rw*1.1,h*rh,0,0,Math.PI*2);ctx.fill();}
   for(let k=-3;k<=3;k++)rect(cx+k*w*.26,y+h*.3,1.5,h*.22+((k*k*7)%5)*3,'#4b7a3f');
   if(block.dolls&&b.x>=block.dolls[0]&&b.x<block.dolls[1]){const D=XOCHI.dolls;for(let k=0;k<D.per;k++){const hx=cx+(k-(D.per-1)/2)*w*.55,hy=y+h*(.34+((k*5+Math.floor(b.x))%4)*.07),sw=Math.sin(time*1.1+b.x*.05+k*1.7)*D.sway,dx=hx+sw*.4;
     ctx.strokeStyle='#40382c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx,hy-h*.1);ctx.lineTo(dx,hy);ctx.stroke();ctx.fillStyle=D.color;ctx.beginPath();ctx.arc(dx,hy+2,2.6,0,Math.PI*2);ctx.fill();
     rect(dx-2,hy+4,4,6,'#8b7d68');rect(dx-1,hy+10,1,4,'#6b5d4a');rect(dx+1,hy+10,1,4,'#6b5d4a');rect(dx-1,hy+1,1,1,'#222');rect(dx+1,hy+1,1,1,'#222');}}
   break;}
  case 'turntable':{ctx.fillStyle='#5d564a';ctx.beginPath();ctx.ellipse(x+w/2,base-3,w/2,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a8272';ctx.beginPath();ctx.ellipse(x+w/2,base-4,w/2-5,3.5,0,0,Math.PI*2);ctx.fill();rect(x+w*.1,base-5,w*.8,2,'#3b3730');rect(x+w/2-1,base-7,2,6,'#3b3730');break;}
  case 'vending':{rect(x,y,w,h,'#d9e2ea');rect(x+2,y+3,w-4,h*.5,'#1c2a3a');for(let r=0;r<3;r++)for(let k=0;k<3;k++)rect(x+3+k*(w-6)/3,y+5+r*h*.15,(w-6)/3-1,h*.1,['#d94f4f','#4fa3d9','#e8d26a'][(r+k)%3]);rect(x+2,y+h*.62,w-4,4,'#2b2b2b');
   {const va=thr(moodNow().lights,.7,.6);if(va>0){ctx.globalAlpha=.25*va;rect(x-6,y-4,w+12,h+4,'#bfe8ff');ctx.globalAlpha=1;}}break;}}}
// Substation: a fenced yard with a gantry and two transformers on insulators. Fuel depot: two banded tanks with a hazard diamond.
function drawUtility(b:typeof buildings[number],x:number,h:number){const y=b.base-h,w=b.w,hurt=b.hpNow<b.hp*.55,live=b.hpNow>0&&powered(b.x+b.w/2);
 rect(x-2,b.base-7,w+4,7,'#5d6763');
 if(b.role==='hydrant'&&block.gas){rect(x+1,b.base-h,w-2,h,'#d9a21b');rect(x-1,b.base-h*.6,w+2,4,'#8a6a10');rect(x+2,b.base-h-3,w-4,4,'#f0c53a');return;}
 if(b.role==='hydrant'){rect(x+1,b.base-h,w-2,h,'#c0392b');rect(x-1,b.base-h*.6,w+2,4,'#9a2a20');rect(x+2,b.base-h-3,w-4,4,'#d94f3f');return;}
 if(b.role==='armory'){drawArmory(b,x,h,y,w);}
 else if(b.role==='munitions'){drawMunitions(b,x,h,y,w);}
 else if(b.role==='substation'){
  rect(x+w*.1,y+6,4,h-6,'#a3aca6');rect(x+w*.9-4,y+6,4,h-6,'#a3aca6');rect(x+w*.1,y+6,w*.8,4,'#a3aca6');rect(x+w*.1,y+16,w*.8,2,'#7f8984');
  for(let k=0;k<3;k++)rect(x+w*(.25+k*.25)-1,y+10,2,10,'#e8ead9');
  for(const k of [.16,.54]){const tx=x+w*k,tw=w*.3,ty=y+h*.42;rect(tx,ty,tw,b.base-7-ty,'#52605b');rect(tx+3,ty+4,tw-6,3,'#73837d');rect(tx+3,ty+12,tw-6,2,'#3f4b47');
   for(let i=0;i<3;i++){const ix=tx+5+i*(tw-10)/2;rect(ix-1,ty-12,3,12,'#d9dccd');rect(ix-2,ty-14,5,3,'#eef0e2');if(live&&Math.sin(time*7+i*2.1+b.x)>.93)rect(ix-4,ty-19,9,6,'#bfe8ff');}}
  for(let fx=x;fx<=x+w;fx+=9)rect(fx,b.base-h*.4,1,h*.4-7,'#7c8781');rect(x,b.base-h*.4,w,2,'#7c8781');rect(x,b.base-h*.25,w,1,'#7c8781');
  const sx=x+w*.44,sy=b.base-h*.33;rect(sx,sy,18,14,'#e6c23a');poly([[sx+10,sy+2],[sx+5,sy+8],[sx+9,sy+8],[sx+7,sy+13],[sx+13,sy+6],[sx+9,sy+6]],'#1d1d1d');
  if(hurt&&b.hpNow>0&&Math.sin(time*23+b.x)>.4)rect(x+w*(.2+.6*((time*3.1)%1)),y+h*.35,6,6,'#e8f6ff');
 }else{
  for(const k of [0,.5]){const tx=x+w*(.04+k*.92),tw=w*.42,ty=y+10;rect(tx,ty,tw,b.base-7-ty,'#d8d2ba');ctx.fillStyle='#d8d2ba';ctx.beginPath();ctx.ellipse(tx+tw/2,ty,tw/2,8,0,Math.PI,0);ctx.fill();
   rect(tx,ty+12,tw,3,'#8f8a76');rect(tx,b.base-22,tw,3,'#8f8a76');rect(tx+tw*.7,ty-2,3,b.base-ty-9,'#b4ae97');}
  rect(x+w*.4,b.base-26,w*.2,4,'#6c6a5e');const dx=x+w*.5,dy=y+h*.45;poly([[dx,dy-9],[dx+9,dy],[dx,dy+9],[dx-9,dy]],'#d8452f');rect(dx-1,dy-4,2,6,'#fff0c9');rect(dx-1,dy+3,2,2,'#fff0c9');
  if(hurt&&b.hpNow>0)for(let k=0;k<2;k++){const fx=x+w*(.25+k*.5),fh=8+5*Math.abs(Math.sin(time*13+k));poly([[fx-6,y+4],[fx,y+4-fh],[fx+6,y+4]],k?'#ffb13b':'#e8401a');}
 }
 if(b.jolt>F.joltSeconds*.55){ctx.globalAlpha=.5;rect(x,y,w,h,'#fff4dc');ctx.globalAlpha=1;}
}
// Armory: a red-brick drill hall with corner turrets, battlements, an arched gate and a flag. Cracks when hurt.
function drawArmory(b:typeof buildings[number],x:number,h:number,y:number,w:number){const base=b.base,hurt=b.hpNow<b.hp*.55;
 rect(x,y+h*.18,w,h*.82,'#8a5444');for(let yy=y+h*.18+6;yy<base-6;yy+=8)rect(x,yy,w,1,'#6f4033');
 for(const tx of [x-4,x+w-18]){rect(tx,y,22,h,'#7a4a3c');for(let k=0;k<3;k++)rect(tx+k*8,y-6,5,6,'#7a4a3c');rect(tx+8,y+h*.3,5,10,'#2c2422');}
 for(let k=0;k*12<w-36;k++)rect(x+18+k*12,y+h*.18-6,7,6,'#8a5444');
 const gx=x+w/2-14;rect(gx,base-h*.42,28,h*.42,'#2c2422');ctx.fillStyle='#2c2422';ctx.beginPath();ctx.arc(gx+14,base-h*.42,14,Math.PI,0);ctx.fill();
 for(let k=0;k<3;k++)rect(gx+4+k*8,base-h*.42,2,h*.42,'#5a4a3a');
 rect(x+w/2-30,y+h*.24,60,12,'#3a2622');text('ARMORY',x+w/2,y+h*.24+10,9,'#eddfa8','center');
 const fx=x+w-8;rect(fx,y-34,2,30,'#3c4547');rect(fx+2,y-34+Math.sin(time*5)*1,16,10,'#4e6b48');rect(fx+2,y-30,16,2,'#e4cf8a');
 if(hurt&&b.hpNow>0)for(let k=0;k<3;k++){const cx=x+w*(.25+k*.25);poly([[cx,y+h*.3],[cx+5,y+h*.5],[cx-2,y+h*.7],[cx+2,y+h*.7],[cx+8,y+h*.48],[cx+3,y+h*.3]],'#3a2420');}}
// Cable lines: the slot and cable the cars ride on, along the street of each line while the powerhouse stands (slack and gone after).
function drawCableLines(){if(!block.cableLines||powerhouseDown)return;
 for(const [a,z] of block.cableLines){if(z-camera<-40||a-camera>viewW()+40)continue;for(let px=a;px<z;px+=10)rect(px-camera,groundAt(px)+1,7,2,'#2b2420');for(let px=a;px<z;px+=40)rect(px-camera,groundAt(px)+3,2,3,'#4a3a30');}}
// Kaiban's silhouette, far out in the bay behind the fog: it crosses the view as the kaiju works east, and rears and roars at its trigger.
function drawKaiban(){if(!kaiban||!block.kaiban)return;const k=block.kaiban,p=Math.max(0,Math.min(1,(player.x-k.wade[0])/(k.wade[1]-k.wade[0])));
 if(player.x<k.wade[0]-C.width)return;const sx=(800-p*560)/zoom,bob=Math.sin(time*.8)*3,pulse=1+kaiban.roar*.05*Math.sin(time*18);
 ctx.save();ctx.globalAlpha=Math.min(.7,.28+fogAt(block,player.x+bodyWidth()/2)*.6+(kaiban.roar>0?.15:0));ctx.translate(0,bob);
 drawSilhouette(ctx,'Kaiban',sx,C.ground+14,4.4*pulse*(kaiban.roar>0?1.08:1),time,true);ctx.restore();ctx.globalAlpha=1;}
// The fog: a pale wash over the whole view that thickens with the level (src/fog.ts), with a slow drift of banks.
function drawFog(){const a=fogAt(block,player.x+bodyWidth()/2);if(a<=0.001)return;
 ctx.globalAlpha=a*.7;rect(0,0,960,540,FOGC.tint);for(let k=0;k<4;k++){const y=120+k*95,dx=((time*FOGC.drift*(1+k*.4)+k*260)%1200)-120;ctx.globalAlpha=a*.28;ctx.fillStyle='#f1f4f4';ctx.beginPath();ctx.ellipse(dx,y,380,34,0,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;}
function drawZooAnimal(l:Lion,x:number,dir:number){const sp=l.zoo!.sp,hop=l.state==='flee'?Math.sin(l.t*14)*3:0;ctx.save();ctx.translate(x,l.y+hop);ctx.scale(dir,1);
 const leg=(lx:number,len:number,col:string)=>rect(lx+(l.state==='flee'?Math.sin(l.t*14+lx)*3:0),0,3,len,col);
 if(sp===0){// elephant
  ctx.fillStyle='#8d8f94';ctx.beginPath();ctx.ellipse(0,-12,22,15,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(21,-17,10,9,0,0,Math.PI*2);ctx.fill();rect(28,-16,4,17,'#7c7e83');
  ctx.beginPath();ctx.ellipse(16,-16,6,10,.3,0,Math.PI*2);ctx.fillStyle='#7c7e83';ctx.fill();for(const lx of [-14,-4,8,17])leg(lx,16,'#7c7e83');rect(26,-22,2,2,'#111');}
 else if(sp===1||sp===4){// giraffe
  ctx.fillStyle='#d9a441';ctx.beginPath();ctx.ellipse(0,-14,13,8,0,0,Math.PI*2);ctx.fill();poly([[8,-18],[14,-48],[19,-48],[15,-16]],'#d9a441');ctx.beginPath();ctx.ellipse(18,-50,6,3.5,.2,0,Math.PI*2);ctx.fill();rect(17,-56,1,5,'#7a5a24');
  for(const lx of [-9,-4,5,10])leg(lx,18,'#c8932f');for(const [dx,dy] of [[-4,-16],[2,-12],[10,-30],[12,-40]])rect(dx,dy,3,3,'#7a4a1c');}
 else if(sp===2||sp===5){// zebra
  ctx.fillStyle='#ecece6';ctx.beginPath();ctx.ellipse(0,-14,14,8,0,0,Math.PI*2);ctx.fill();poly([[8,-18],[14,-30],[19,-26],[14,-14]],'#ecece6');for(const lx of [-9,-4,5,10])leg(lx,15,'#ecece6');
  for(let k=-10;k<12;k+=4)rect(k,-20,2,12,'#222');rect(15,-30,3,6,'#222');}
 else{// bear
  ctx.fillStyle='#5a4030';ctx.beginPath();ctx.ellipse(0,-10,15,10,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(15,-14,7,0,Math.PI*2);ctx.fill();rect(19,-14,5,4,'#8a6a50');for(const lx of [-10,-3,6,12])leg(lx,10,'#4a3426');}
 ctx.restore();}
function drawSeaLions(){for(const l of lions){if(l.state==='gone')continue;const x=l.x-camera,dir=l.vx<0?-1:1;if(x<-40||x>viewW()+40)continue;
 if(l.axo)continue;// drawn under the water (drawAxolotls)
 if(l.zoo){drawZooAnimal(l,x,l.state==='flee'?dir:(l.zoo.sp%2?1:-1));continue;}
 ctx.save();ctx.translate(x,l.y);ctx.scale(dir,1);ctx.fillStyle='#6b5a4c';ctx.beginPath();ctx.ellipse(0,0,15,7,-.15,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(13,-6,6,4,-.4,0,Math.PI*2);ctx.fill();
 poly([[-14,2],[-24,6],[-12,6]],'#4f4034');rect(14,-8,2,2,'#111');rect(1,4,8,3,'#5a493c');ctx.restore();}}
function climbDebug(){const c=finale?.climb;return c?{i:c.i,perches:c.perches.map(p=>({...p,y:perchY(p)})),move:c.move?{kind:c.move.kind,toI:c.move.toI,tele:c.move.tele,t:c.move.t}:null,pending:c.pending?{...c.pending}:null,falling:!!c.fall,emerge:c.emerge,scars:c.scars.length,moves:{...c.moves},press:c.press,skipped:c.skipped,crackX:c.crackX,crackOpen:c.crackOpen,retreat:c.retreat?{phase:c.retreat.phase,t:c.retreat.t,landed:c.retreat.landed}:null,perch:rival?.perch?{...rival.perch}:null,towerParts:c.tower?.parts?.map(p=>({...p}))??[],towerX:c.tower?.x??0,towerBase:c.tower?.base??0}:null;}
function act3Debug(){return {tide:tideDebug(),climbState:climbDebug(),finaleState:finale?{woke:finale.woke,phase:finale.phase,charges:finale.charges,nextBreak:finale.nextBreak,breaks:finale.breaks,started:finale.started,queued:finale.queue.filter(e=>e.t!==Infinity).length}:null,feedState:feedDebug(),rivalState:rival?{atom:rival.atom?{mouthAt:rival.mouthAt??null,raveAt:rival.raveAt??null,plate:rival.plate??0,raved:!!rival.raved,swing:rival.swing?rival.swing.n:0,hop:!!rival.hop,beam:rival.abeam?{len:rival.abeam.len,full:rival.abeam.full,stop:rival.abeam.stop,dx:rival.abeam.dx,dy:rival.abeam.dy,ox:rival.abeam.ox,oy:rival.abeam.oy}:null,rave:rival.rave?rival.rave.beams.length:0,fed:!!rival.fed}:null,x:rival.x,y:rival.y,w:rival.w,h:rival.h,hp:rival.hp,maxHP:rival.maxHP,dead:rival.dead,alpha:rival.alpha??1,dormant:!!rival.dormant,hidden:!!rival.hidden,attack:rival.attack,windup:rival.windup,charging:!!rival.charge,rocks:rival.rocks?.length??0,face:rival.face,retreating:!!rival.retreating,retreated:!!rival.retreated,stagger:rival.stagger,cooldown:rival.cooldown,flame:rival.flame?{angle:rival.flame.angle,len:rival.flame.len,t:rival.flame.t,street:rival.flame.street}:null,globs:rival.globs?.length??0,pools:rival.pools?.filter(p=>!p.fire).length??0,poolYs:rival.pools?.filter(p=>!p.fire).map(p=>p.y)??[],patches:rival.pools?.filter(p=>p.fire).length??0,dive:!!rival.dive,mark:rival.mark??null,erupted:!!rival.erupted,tlez:!!rival.tlez,belial:!!rival.belial,spew:rival.spew?{t:rival.spew.t,land:rival.spew.land,landOn:rival.spew.landOn,pts:rival.spew.pts.length}:null,leap:rival.leap?.kind??null,puddles:rival.puddles?.length??0,drops:rival.drops?.length??0,rain:!!rival.rain,deluged:!!rival.deluged,kcorr:rival.kcorr?.stacks??0,kvuln:vulnerability.k,under:rival.under??0,press:rival.press??0,backCool:rival.backCool??0,onCrust:!!rival.crust,
 sarg:!!rival.sarg,anchor:rival.anchor??0,anchorDmg:rival.anchorDmg??0,torn:rival.torn??0,anchors:rival.anchors??0,tornCool:rival.tornCool??0,wet:!!rival.wet,verdant:!!rival.verdant,full:!!rival.full,ktangle:rival.ktangle?.stacks??0,sline:rival.sline?{...rival.sline}:null,hostileSnares:snares.filter(q=>q.hostile).length,
 myrmex:!!rival.myrmex,perch:rival.perch?{...rival.perch}:null,roost:rival.roost?buildings.indexOf(rival.roost):-1,flight:rival.flight?.kind??null,bombs:rival.bombs?.length??0,clouds:rival.clouds?.map(c=>({x:c.x,y:c.y,r:c.r,life:c.life}))??[],
 drones:rival.drones?.length??0,droneList:rival.drones?.map(d=>({x:Math.round(d.x),y:Math.round(d.y),life:d.life}))??[],swarmed:!!rival.swarmed,kpois:rival.kpois?.stacks??0,hopT:rival.hopT??0,hopTo:rival.hopTo?{...rival.hopTo,b:undefined}:null,markY:rival.markY??null}:null,upperDeck:upperPlat[0]?{hp:upperPlat[0].b.hpNow,alive:upperPlat[0].p.alive,y:upperPlat[0].p.y,x0:upperPlat[0].p.x0,x1:upperPlat[0].p.x1,index:buildings.indexOf(upperPlat[0].b)}:null,carrierDeck:carrierDeck?{...carrierDeck}:null,jetsLaunched,jetsUp:carrierJetsUp(),projectileList:military.projectiles.filter(p=>!p.dead).map(p=>({weapon:p.weapon,owner:p.owner})),carrierJetList:[...carrierJets].map(u=>({x:u.x,y:u.y,hp:u.hp})),deckOrder:[...deckOrder],towerIndexes:buildings.map((b,i)=>b.deco==='btower'?i:-1).filter(i=>i>=0),platformFloor:(x:number,feet:number)=>platformFloor(x,feet),playerY:player.y,playerFeet:player.y+bodyHeight(),playerGrounded:player.grounded,modeNow:mode,unitList:military.units.map(u=>({type:u.type,x:u.x,y:u.y,w:u.w,h:u.h,hp:u.hp,id:u.id})),cracks:cracks.map(c=>({x:c.x,quaked:c.quaked,open:c.open,big:c.big,ult:c.ult})),quakeCount,bigOne:bigOne?{t:bigOne.t,pending:bigOne.queue.filter(e=>e.t!==Infinity).length}:null,pancaked,fireCap:block.fireCap??FI.cap,fireGeysers:geysers.filter(g=>g.fire).length,
 railDecks:rails.map(r=>({x0:r.x0,x1:r.x1,y:r.y,deck:r.deck??0,alive:r.alive,fellAt:r.fellAt??null}))};}
function act2Debug(){return {powerhouseDown,loosed,exitSide,tumbleArmed,pendingTumble:pendingTumble.length,pendingRunaways:pendingRunaways.length,seaLions:lions.map(l=>({x:l.x,state:l.state})),lionsEscaped,
 kaibanState:kaiban?{...kaiban}:null,cutter:objective?.ship?{sink:objective.ship.sink,sinking:objective.ship.sinking,list:objective.ship.list,w:objective.ship.w,h:objective.ship.h,box:hullBox(objective.ship,waterAt(objective.x)??C.ground),deck:deckY(objective.ship,waterAt(objective.x)??C.ground)}:null,
 fogLevel:fogAt(block,player.x+bodyWidth()/2),railSpans:rails.map(r=>({x0:r.x0,x1:r.x1,alive:r.alive,hp:r.hp,y:r.y})),cameraRise:cameraY};}
function drawBallSphere(cx:number,cy:number,r:number,t:number,health=1,glow=false){
 if(glow){const h=ctx.createRadialGradient?.(cx,cy,r*.5,cx,cy,r*1.9);if(h&&h.addColorStop){h.addColorStop(0,'rgba(190,210,255,.55)');h.addColorStop(1,'rgba(190,210,255,0)');ctx.fillStyle=h;ctx.beginPath();ctx.arc(cx,cy,r*1.9,0,Math.PI*2);ctx.fill();}}
 const g=ctx.createRadialGradient?.(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);if(g&&g.addColorStop){g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#cfd9ff');g.addColorStop(1,'#6c7bd6');ctx.fillStyle=g;}else ctx.fillStyle='#cfd9ff';
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.35;ctx.strokeStyle='#ffffff';ctx.lineWidth=1;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(cx+k*r*.4,cy-r*Math.sqrt(Math.max(0,1-(k*.4)**2)));ctx.lineTo(cx+k*r*.4,cy+r*Math.sqrt(Math.max(0,1-(k*.4)**2)));ctx.stroke();}ctx.globalAlpha=1;
 for(let k=0;k<5;k++){const a=t*2.4+k*1.26;ctx.globalAlpha=.5+.5*Math.sin(a*3);rect(cx+Math.cos(a)*r*.6-1,cy+Math.sin(a*1.3)*r*.6-1,3,3,k%2?'#ff7ad6':'#7ae6ff');}ctx.globalAlpha=1;
 // Damage: cracked panels from the first chip, broken (missing) segments from half health.
 if(health<1){ctx.strokeStyle='#1c2250';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(cx-r*.1,cy-r*.8);ctx.lineTo(cx+r*.05,cy-r*.35);ctx.lineTo(cx-r*.25,cy+r*.05);ctx.lineTo(cx-r*.1,cy+r*.5);ctx.moveTo(cx+r*.05,cy-r*.35);ctx.lineTo(cx+r*.4,cy-r*.1);ctx.stroke();}
 if(health<=.5){poly([[cx+r*.15,cy+r*.1],[cx+r*.72,cy-r*.05],[cx+r*.62,cy+r*.55],[cx+r*.2,cy+r*.62]],'#161a3c');poly([[cx-r*.78,cy-r*.15],[cx-r*.35,cy-r*.5],[cx-r*.3,cy+r*.1]],'#161a3c');rect(cx+r*.3,cy+r*.2,3,3,'#ff7ad6');}}
// Rooftop fixtures, drawn with their building (so they squash and lean with it). x is the building's screen x, h its drawn height.
function drawRoof(p:RoofProp,x:number,h:number){const r=roofBox(p,h),rx=r.x-p.b.x+x,ry=r.y,w=r.w,hh=r.h;
 if(p.kind==='billboard'){// A rooftop LED screen on a steel frame: lit while its grid is, dead black after the blackout.
  const live=p.grid<0||power[p.grid],ad=boardAd(Math.abs(Math.round(p.b.x/11))),ph=Math.floor(time*.9+p.b.x*.004)%2===0;
  rect(rx+w*.1,ry+hh-6,3,6,'#3a3f45');rect(rx+w*.85,ry+hh-6,3,6,'#3a3f45');rect(rx,ry,w,hh-6,'#16181d');
  if(!live){rect(rx+3,ry+3,w-6,hh-12,'#090a0d');poly([[rx+5,ry+4],[rx+w*.45,ry+4],[rx+5,ry+hh*.6]],'#ffffff0d');return;}
  ctx.globalAlpha=.22;rect(rx-5,ry-5,w+10,hh,ad[0]);ctx.globalAlpha=1;rect(rx+3,ry+3,w-6,hh-12,ph?ad[0]:ad[1]);rect(rx+3,ry+hh*.55,w-6,hh*.3,ph?ad[1]:ad[0]);
  text(ad[2],rx+w/2,ry+hh*.5,Math.max(8,Math.floor((w-12)/ad[2].length*1.6)),ph?ad[1]:ad[0],'center');return;}
 if(p.kind==='ball'){// One Times Square's ball on its mast: a faceted, glittering sphere.
  drawBallSphere(rx+w/2,ry+w/2,w/2,time);rect(rx+w/2-2,ry+w,4,hh-w,'#6b6f76');rect(rx+w/2-9,ry+hh-3,18,3,'#6b6f76');return;}
 if(p.kind==='sign'){// Big rooftop letters on a steel frame.
  const word='CHOCOLATE',cw=w/word.length;rect(rx,ry+hh-4,w,4,'#4a3a30');for(let k=0;k<word.length;k+=3)rect(rx+k*cw+cw*.4,ry+hh*.5,3,hh*.5,'#4a3a30');
  for(let k=0;k<word.length;k++){const dead=p.hp<p.max*(1-(k+1)/word.length*.8);if(dead&&k%2)continue;text(word[k],rx+k*cw+cw/2,ry+hh-6,Math.round(cw*1.5),'#f2d49a','center');}return;}
 if(p.kind==='crab'){// A giant red crab sign: body, eye stalks, two raised claws and legs.
  const cx=rx+w/2,by=ry+hh*.62;ctx.fillStyle='#d8483a';ctx.beginPath();ctx.ellipse(cx,by,w*.3,hh*.26,0,0,Math.PI*2);ctx.fill();
  for(const d of [-1,1]){poly([[cx+d*w*.28,by-hh*.05],[cx+d*w*.5,by-hh*.45],[cx+d*w*.42,by-hh*.75],[cx+d*w*.3,by-hh*.5],[cx+d*w*.2,by-hh*.3]],'#e0553f');rect(cx+d*w*.12-1,ry+hh*.18,2,hh*.22,'#8a2a22');rect(cx+d*w*.12-2,ry+hh*.12,4,4,'#fff');
   for(let k=0;k<3;k++)rect(cx+d*(w*.28+k*5),by+hh*.1+k*3,w*.16,2,'#b8382c');}
  if(p.hp<p.max)rect(cx-1,by-4,2,6,'#3a1612');return;}
 if(p.kind==='helipad'){// A flat pad on the rooftop: ring, H and corner lights.
  rect(rx,ry+hh-6,w,6,'#5b6468');rect(rx+2,ry+hh-8,w-4,3,'#8a949a');rect(rx+w*.4,ry+hh-9,w*.04,3,'#f3f3ee');rect(rx+w*.56,ry+hh-9,w*.04,3,'#f3f3ee');rect(rx+w*.4,ry+hh-8,w*.2,1,'#f3f3ee');
  for(const k of [.04,.96])rect(rx+w*k-1,ry+hh-10,3,3,Math.sin(time*5+k*9)>0?'#ff5a4a':'#5a2a2a');return;}
 if(p.kind==='tank'&&(style()==='mex'||style()==='tyo')){// black plastic tinacos on a little steel stand
  const legs=hh*.22,body=hh-legs-4,tw=w*.7,tx=rx+(w-tw)/2;rect(tx+2,ry+hh-legs,tw-4,3,'#4d5356');for(const k of [.15,.82])rect(tx+tw*k,ry+hh-legs,3,legs,'#4d5356');
  rect(tx,ry+4+body*.12,tw,body*.88,'#1e2124');rect(tx+tw*.1,ry+4,tw*.8,body*.14,'#26292c');rect(tx+tw*.38,ry,tw*.24,5,'#1e2124');for(const k of [.35,.7])rect(tx,ry+4+body*k,tw,2,'#2f3438');
  rect(tx+3,ry+4+body*.2,2,body*.7,'#3c4247');if(p.hp<p.max)rect(tx+tw*.5,ry+4+body*.6,3,hh*.2,'#a8d8ee');return;}
 if(p.kind==='tank'&&style()==='syd'){// a corrugated galvanised-iron rainwater tank on a timber stand
  const legs=hh*.18,body=hh-legs-6,tw=w*.78,tx=rx+(w-tw)/2;rect(tx+2,ry+hh-legs,tw-4,3,'#6b5a44');for(const k of [.1,.86])rect(tx+tw*k,ry+hh-legs,3,legs,'#6b5a44');
  rect(tx,ry+6,tw,body,'#b9c0c3');for(let k=ry+9;k<ry+4+body;k+=3)rect(tx,k,tw,1,'#8f979b');poly([[tx-2,ry+7],[tx+tw/2,ry],[tx+tw+2,ry+7]],'#a3abae');
  if(p.hp<p.max)rect(tx+tw*.5,ry+6+body*.5,3,hh*.2,'#a8d8ee');return;}
 if(p.kind==='tank'&&(style()==='hkg'||style()==='par')){// squat concrete (HK) or zinc (Paris) cistern
  const c=style()==='hkg'?['#a6a39a','#7d7a72','#5f5c56']:['#9aa4a8','#748086','#55616a'],body=hh*.6,top=ry+hh-body;
  rect(rx+w*.06,top,w*.88,body,c[0]);rect(rx+w*.06,top,w*.88,4,c[1]);rect(rx+w*.06,top+body-4,w*.88,4,c[2]);rect(rx+w*.2,top-6,w*.18,6,c[1]);rect(rx+w*.7,top-10,3,10,c[2]);
  if(style()==='hkg')for(const k of [.3,.6])rect(rx+w*.06,top+body*k,w*.88,1,c[2]);else for(let k=1;k<5;k++)rect(rx+w*(.06+k*.176),top,1,body,c[1]);
  if(p.hp<p.max)rect(rx+w*.5,top+body*.5,3,hh*.2,'#a8d8ee');return;}
 if(p.kind==='tank'){const legs=hh*.34,body=hh-legs-8;for(const k of [.12,.4,.62,.86])rect(rx+w*k-1,ry+hh-legs,3,legs,'#3b3330');rect(rx+w*.08,ry+hh-legs*.55,w*.84,2,'#3b3330');
  rect(rx+w*.08,ry+8,w*.84,body,'#8a5a3a');for(const k of [.3,.62,.9])rect(rx+w*.08,ry+8+body*k,w*.84,2,'#4a3428');for(let k=1;k<5;k++)rect(rx+w*(.08+k*.168),ry+8,1,body,'#6e4730');
  poly([[rx+w*.04,ry+9],[rx+w*.5,ry-2],[rx+w*.96,ry+9]],'#5a4134');if(p.hp<p.max)rect(rx+w*.5,ry+8+body*.5,3,hh*.2,'#a8d8ee');return;}
 const live=p.grid<0||power[p.grid],cx=rx+w/2;rect(rx+w*.2,ry+hh-10,w*.6,10,'#56625f');rect(cx-2,ry+hh*.35,4,hh*.55,'#7d8d8a');
 // The dish sweeps while powered and swings to track the kaiju as the call builds.
 const track=p.call/Y.radarCall,face=player.x+bodyWidth()/2>p.b.x+p.b.w/2?1:-1,turn=live?(track>.3?face*.9:Math.sin(time*1.6+p.b.x)):.15;
 ctx.fillStyle=live?'#c9d3cd':'#7a837f';ctx.beginPath();ctx.ellipse(cx+turn*4,ry+hh*.3,Math.max(2,w*.45*Math.abs(turn)+3),hh*.24,0,0,Math.PI*2);ctx.fill();rect(cx+turn*4-1,ry+hh*.3-1,turn*w*.3,2,'#3d4a47');
 rect(cx-2,ry+2,4,4,!live?'#3a3434':track>.5?(Math.sin(time*(10+track*30))>0?'#ff3b2b':'#5a1a1a'):Math.sin(time*4)>0?'#ff6a5a':'#5a2a2a');
 if(p.hp<p.max&&Math.sin(time*19)>.3)rect(rx+w*.7,ry+hh*.5,4,4,'#fff0c9');}
// Power poles carry wires to the next standing pole on the same grid; a downed pole leaves its wires hanging to the street,
// arcing while they are live.
function drawPowerLines(){if(!poles.length)return;ctx.lineWidth=1.5;
 for(let i=0;i<poles.length;i++){const a=poles[i],b=poles[i+1],ax=poleXs[i],bx=poleXs[i+1],ta=groundAt(ax)-Y.poleH+8,tb=groundAt(bx)-Y.poleH+8;
  if(!b||a.pole!==b.pole)continue;const au=upright(a),bu=upright(b);if(!au&&!bu)continue;
  const wire=wires.find(l=>l.pole===i||l.pole===i+1);
  ctx.strokeStyle=wire&&Math.sin(time*40+i)>0?'#bfe8ff':'#263133';ctx.beginPath();
  if(au&&bu){for(const dy of [0,8]){ctx.moveTo(ax-camera,ta+dy);ctx.quadraticCurveTo((ax+bx)/2-camera,(ta+tb)/2+dy+22,bx-camera,tb+dy);}}
  else{const fx=au?ax:bx,tx=au?bx:ax;ctx.moveTo(fx-camera,au?ta:tb);ctx.quadraticCurveTo(fx+(tx-fx)*.3-camera,groundAt(fx+(tx-fx)*.5)-30,fx+(tx-fx)*.75-camera,groundAt(fx+(tx-fx)*.5)-2);}
  ctx.stroke();}
 for(const l of wires){const a=l.from-camera,z=l.to-camera;if(z<-20||a>viewW()+20)continue;ctx.strokeStyle=Math.sin(time*50)>0?'#e8f6ff':'#8fd4ff';ctx.lineWidth=2;ctx.beginPath();
  for(let x=a;x<=z;x+=14){const yy=groundAt(x+camera)-3-Math.abs(Math.sin(x*.31+time*37))*5;if(x===a)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.stroke();}
 ctx.lineWidth=1;}
// Water-tower splashes (a column falling from the roof, then a sheet racing along the street) and radar strike calls.
function drawCityFx(){
 for(const sp of splashes){const x=sp.x-camera,fall=Math.min(1,sp.t/.3),R=Y.splashRadius*Math.min(1,Math.max(0,(sp.t-.2)/.6));ctx.globalAlpha=Math.max(0,1-sp.t/1.4)*.8;
  rect(x-12,sp.top,24,(groundAt(sp.x)-sp.top)*fall,'#a8d8ee');if(R>0){rect(x-R,groundAt(sp.x)-10,R*2,10,'#8fc6e0');rect(x-R,groundAt(sp.x)-12,R*2,2,'#e2f4fb');}ctx.globalAlpha=1;}
 for(const p of roofs){if(p.dead||p.kind!=='radar'||p.call<Y.radarCall*.5)continue;const k=(p.call-Y.radarCall*.5)/(Y.radarCall*.5),r=roofBox(p),cx=player.x+bodyWidth()/2-camera,col=Math.sin(time*(8+k*20))>0?'#ff3b2b':'#ffb35c';
  ctx.globalAlpha=.5+.5*k;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,groundAt(player.x+bodyWidth()/2)-2,MF.strikeRadius*(1.4-k*.4),7,0,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash?.([3,5]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(r.x+r.w/2-camera,r.y);ctx.lineTo(cx,groundAt(player.x+bodyWidth()/2)-4);ctx.stroke();ctx.setLineDash?.([]);ctx.globalAlpha=1;
  if(k>.6)text('RADAR LOCK',r.x+r.w/2-camera,r.y-10,10,col,'center');}
}
// Far skyline: each city's signature silhouettes on the horizon, parallaxing slowly so they stay in view across the block.
// ---- NYC fix card 5: a city behind the street (art only; no hitbox, no interaction) ----
// The New York route levels show city where they used to show sky: a taller, busier far skyline (One World Trade from downtown, the Empire State and the Chrysler
// from Midtown), two hazy mid layers, and a dark back row of buildings just behind the playable one, parallaxing a little slower than the street, so a gap between
// two towers looks down a cross street lined with buildings. The back row is styled per district and obeys moodNow() (lit windows at night, a blackout where the grid
// is down). Keyed by level name so Combat Drills, nyc-classic, Coney Island and every other city draw exactly as before.
type NycDistrict='canyon'|'soho'|'midtown'|'park';
const NYC_DISTRICT:Record<string,NycDistrict>={'The Battery':'canyon','Wall Street':'canyon','SoHo and Canal Street':'soho','Times Square':'midtown','Grand Central':'midtown','Herald Square':'midtown','Hudson Yards':'midtown','Empire State':'midtown','Central Park':'park'};
const nycDist=():NycDistrict|undefined=>CITIES[cityIndex].id==='nyc'?NYC_DISTRICT[block.name]:undefined;
const nh=(n:number)=>((n*2654435761)>>>0)%1000/1000;
const shade=(c:string,t:number,to='#070b10')=>hexOk(c)&&hexOk(to)?mixHex(c,to,t):c;
type SkyMood={far:string,mid:string,near:string,win:string,lights:number,bottom:string};
// A wooden rooftop water tank on stilts, s wide: legs, banded barrel, conical cap.
function nycWaterTower(x:number,by:number,s:number,c:string){
 for(const k of [0,.35,.7])rect(x+k*s*.5,by-s*.5,2,s*.5,c);rect(x-2,by-s*.5,s*.5+4,2,c);
 rect(x,by-s*1.1,s*.5,s*.6,c);poly([[x-3,by-s*1.1],[x+s*.25,by-s*1.45],[x+s*.5+3,by-s*1.1]],c);for(let k=1;k<4;k++)rect(x,by-s*.5-k*s*.15,s*.5,1,shade(c,.4));}
// The far skyline's landmarks, drawn in the layer colour c with base the skyline's ground line.
function nycOneWTC(sx:number,base:number,c:string){poly([[sx-21,base],[sx-21,base-210],[sx-5,base-300],[sx+5,base-300],[sx+21,base-210],[sx+21,base]],c);rect(sx-1.5,base-390,3,92,c);
 if(Math.sin(time*2)>0)rect(sx-2,base-392,4,4,'#ff6a5a');}
function nycEmpireFar(sx:number,base:number,c:string){rect(sx-46,base-92,92,92,c);rect(sx-35,base-152,70,60,c);rect(sx-25,base-208,50,56,c);rect(sx-16,base-250,32,42,c);rect(sx-10,base-278,20,28,c);rect(sx-5,base-296,10,18,c);rect(sx-1.5,base-352,3,56,c);
 ctx.globalAlpha=.55;rect(sx-9,base-300,18,3,'#ffd9a0');ctx.globalAlpha=.8;}
function nycChryslerFar(sx:number,base:number,c:string,win:string,nightA:number){rect(sx-19,base-180,38,180,c);rect(sx-15,base-208,30,30,c);
 for(let k=0;k<4;k++){const w=15-k*3,y=base-208-k*17;poly([[sx-w,y],[sx,y-26-k*3],[sx+w,y]],c);}rect(sx-1,base-318,2,60,c);
 if(nightA>0){ctx.globalAlpha=nightA*.7;for(let k=0;k<4;k++){const w=12-k*3,y=base-210-k*17;poly([[sx-w,y],[sx,y-18],[sx+w,y]],win);}ctx.globalAlpha=.8;}}
// Which landmarks each district's far skyline carries, at fractions of the view width.
const NYC_FAR:Record<string,[string,number][]>={
 'The Battery':[['wtc',.86]],'Wall Street':[['wtc',.86]],'SoHo and Canal Street':[['wtc',.2],['esb',.66]],
 'Times Square':[['esb',.32],['chrysler',.58]],'Grand Central':[['esb',.28],['chrysler',.85]],'Herald Square':[['chrysler',.45]],
 'Hudson Yards':[['esb',.55],['chrysler',.8]],'Empire State':[['wtc',.12],['chrysler',.7]],'Central Park':[['chrysler',.25],['esb',.58]]};
// Many towers, tall and close-packed, in the layer colour: the sky above the street is mostly city. Windows light per mood.
function nycFarSkyline(W:number,m:SkyMood,c:string,base:number){
 const night=thr(m.lights,.6,.4),step=NYC5.farStep,off=camera*.05;
 for(let i=Math.floor(off/step)-1,n=Math.ceil((off+W)/step)+1;i<n;i++){
  const r=nh(i*3+1),r2=nh(i*7+2),r3=nh(i*11+3),x=i*step-off,w=step-4+(r2*8|0)-2,h=120+r*210;
  rect(x,base-h,w,h+4,c);
  if(r3<.25){rect(x+w*.18,base-h-22,w*.64,22,c);rect(x+w*.4,base-h-44,w*.2,22,c);}                       // a stepped crown
  else if(r3<.45){poly([[x,base-h],[x+w/2,base-h-w*.8],[x+w,base-h]],c);}                                  // a pyramid roof
  else if(r3<.62){rect(x+w/2-1,base-h-48,2,48,c);}                                                         // an antenna
  else if(r3<.72){rect(x+w*.2,base-h-14,w*.6,14,c);rect(x+w*.3,base-h-16,5,16,c);}                         // a water tank on the roof
  if(night>0){ctx.globalAlpha=.5*night;for(let yy=base-h+7;yy<base-4;yy+=9)if(nh(i*37+yy)<.62)rect(x+3,yy,w-6,2,m.win);ctx.globalAlpha=.8;}}
 for(const [k,f] of NYC_FAR[block.name]??[]){const sx=f*W-off;if(k==='wtc')nycOneWTC(sx,base,c);else if(k==='esb')nycEmpireFar(sx,base,c);else nycChryslerFar(sx,base,c,m.win,night);}}
// Two hazy layers of the city between the skyline and the back row (taller and denser than the bands other cities draw).
function nycMidLayers(W:number,m:SkyMood){
 const night=thr(m.lights,.6,.4),ground=C.ground-4;
 const lay=(step:number,par:number,w:number,lo:number,span:number,col:string,seed:number)=>{const off=camera*par;
  for(let i=Math.floor(off/step)-1,n=Math.ceil((off+W)/step)+1;i<n;i++){const r=nh(i*5+seed),bw=w-(nh(i*3+seed)*10|0),h=lo+r*span,x=i*step-off;
   rect(x,ground-h,bw,h+8,col);if(r>.62)rect(x+bw*.2,ground-h-12,bw*.6,12,col);if(r<.14)rect(x+bw*.45,ground-h-28,2,28,col);
   if(night>0){ctx.globalAlpha=night*.5;for(let yy=ground-h+9;yy<ground-8;yy+=12)if(nh(i*31+yy+seed)<.66)rect(x+4,yy,bw-8,2,m.win);ctx.globalAlpha=1;}}};
 lay(56,.13,48,200,190,m.far,1);lay(78,NYC5.midParallax,66,150,170,m.mid,2);}
// The back row: dark, a little smaller than the playable row, a continuous run of buildings (a narrow slot now and then, where the mid layers show through).
function nycBackRow(W:number,m:SkyMood,kind:NycDistrict){
 const cell=NYC5.backCell,off=camera*NYC5.backParallax,base=C.ground-4,night=thr(m.lights,.6,.4),topY=C.ground-(C.ground+cameraY)/zoom-20,dayTint={canyon:'#4b5560',soho:'#5d4437',midtown:'#4a5a68',park:'#6a5f52'}[kind];
 for(let i=Math.floor(off/cell)-1,n=Math.ceil((off+W)/cell)+1;i<n;i++){
  const r2=nh(i*13+5),parts=kind==='park'?1:r2<.35?2:1,slot=kind!=='park'&&i%7===3?30:0;
  for(let j=0;j<parts;j++){const seed=i*2+j,r=nh(seed*7+kind.length),r3=nh(seed*29+11),pw=(cell-slot)/parts-4,px=i*cell-off+slot/2+j*(cell-slot)/parts;
   if(px>W||px+pw<0)continue;
   const h=kind==='canyon'?300+r*230:kind==='soho'?140+r*90+(r3>.82?90:0):kind==='midtown'?250+r*250:210+r*70;
   const body=shade(mixHex(dayTint,hexOk(m.near)?m.near:dayTint,.45),.28),hole=shade(body,.38),dark=!!(block.night||block.moodRamp)&&!powered(camera+px+pw/2);
   const lights=dark?NYC2.darkWindows:m.lights*.75,glassDay=kind==='midtown'&&seed%3===0,dayWin=glassDay?mixHex(body,'#9fbccb',.3):shade(body,.3,'#9fb0b8'),offWin=nightMix(dayWin,hole,night);
   nycBackBuilding(px,pw,h,seed,kind,body,hole,offWin,m.win,lights,night,topY,base);}}
 if(kind==='park'){// the park's tree line in front of the wall
  ctx.fillStyle=shade('#3f6a3f',.35);for(let x=-((off%22)+22);x<W+22;x+=22){const t=nh(Math.floor((x+off)/22)),y=base-18-t*26;ctx.beginPath();ctx.arc(x,y,16+t*8,0,Math.PI*2);ctx.fill();}rect(0,base-10,W,12,shade('#3f6a3f',.35));}}
const nightMix=(a:string,b:string,t:number)=>hexOk(a)&&hexOk(b)?mixHex(a,b,Math.max(0,Math.min(1,t))):a;
function nycBackBuilding(x:number,w:number,h:number,seed:number,kind:NycDistrict,body:string,hole:string,offWin:string,win:string,lights:number,night:number,topY:number,base:number){
 const y=base-h,lit=(a:number,b:number)=>nh(seed*131+a*7+b*3)<lights;
 rect(x,y,w,h+6,body);rect(x+w-3,y,3,h+6,shade(body,.25));
 const sh=kind==='soho'?20:16,sv=kind==='soho'?24:19,ww=kind==='soho'?7:6,wh=kind==='soho'?13:9;
 // Windows: a grid, lit per mood (a window is lit or its day/night off colour).
 for(let k=Math.max(0,Math.floor((topY-sv-y-14)/sv));;k++){const yy=y+14+k*sv;if(yy>=base-30)break;rect(x+8,yy,w-18,wh,offWin);for(let xx=8;xx<w-10;xx+=sh)if(lit(xx,yy|0))rect(x+xx,yy,ww,wh,win);}
 if(kind==='canyon'){// pilasters, a stepped crown, an arcade at the foot
  ctx.globalAlpha=.16;for(let xx=18;xx<w-6;xx+=24)rect(x+xx,y,1,h,'#000000');ctx.globalAlpha=1;
  if(seed%3!==0){rect(x+w*.17,y-34,w*.66,34,body);rect(x+w*.34,y-58,w*.32,24,body);if(seed%2)poly([[x+w*.34,y-58],[x+w*.5,y-92],[x+w*.66,y-58]],body);else rect(x+w*.5-1,y-92,2,34,body);}
  else rect(x-1,y-4,w+2,5,shade(body,.2,'#8a96a0'));
  for(let xx=6;xx<w-10;xx+=16){rect(x+xx,base-26,9,26,hole);ctx.fillStyle=hole;ctx.beginPath();ctx.arc(x+xx+4.5,base-26,4.5,Math.PI,0);ctx.fill();}}
 else if(kind==='soho'){// cornice and brackets, cast-iron columns, a fire escape, a water tank, a lit shopfront
  rect(x-2,y-2,w+4,6,shade(body,.25,'#9a8a7a'));for(let xx=2;xx<w-6;xx+=10)rect(x+xx,y+4,4,5,shade(body,.2,'#9a8a7a'));
  ctx.globalAlpha=.3;for(let xx=sh+3;xx<w-8;xx+=sh)rect(x+xx,y+10,1,h-40,'#d0c0a8');ctx.globalAlpha=1;
  const fx=x+w*.58,fw=w*.34;ctx.strokeStyle=shade(body,.55);ctx.lineWidth=1;ctx.beginPath();
  for(let yy=y+34,k=0;yy<base-34;yy+=sv*2,k++){rect(fx,yy+sv-4,fw,2,shade(body,.55));ctx.moveTo(fx+(k%2?fw:0),yy+sv-3);ctx.lineTo(fx+(k%2?0:fw),yy+sv*2-3);}ctx.stroke();
  if(seed%2===0)nycWaterTower(x+w*.18,y,26,shade(body,.35));
  rect(x+4,base-26,w-8,22,nh(seed)<lights+.3?shade('#d9a84e',.2):hole);}
 else if(kind==='midtown'){const t=seed%3;
  if(t===0){// glass: mullions, a bright edge, a setback crown and mast
   ctx.globalAlpha=.22;for(let yy=y+10;yy<base-30;yy+=15)rect(x,yy,w,1,'#cfe6f2');ctx.globalAlpha=.1;rect(x+w*.1,y,w*.22,h,'#ffffff');ctx.globalAlpha=1;
   rect(x+w*.2,y-26,w*.6,26,body);rect(x+w*.5-1,y-70,2,44,body);}
  else if(t===1){// masonry with two setbacks
   rect(x+w*.12,y-36,w*.76,36,body);rect(x+w*.28,y-70,w*.44,34,body);rect(x+w*.5-1,y-96,2,26,body);ctx.globalAlpha=.14;for(let xx=18;xx<w-6;xx+=24)rect(x+xx,y,1,h,'#000000');ctx.globalAlpha=1;}
  else{// a mid-rise with a rooftop sign and a water tank
   rect(x+w*.1,y-24,w*.8,24,shade(body,.2));rect(x+w*.12,y-44,w*.4,20,shade(body,.35,'#ff4fa3'));nycWaterTower(x+w*.62,y,24,shade(body,.3));}
  // neon on the lower floors, strongest at night
  if(night>0){ctx.globalAlpha=night*.85;const cs=['#ff4fa3','#ffd84f','#4fd1ff'];for(let k=0;k<2;k++)rect(x+6+k*(w/2),base-56-(seed%3)*16,w/2-10,7,cs[(seed+k)%3]);rect(x+w-10,base-120,6,40,cs[seed%3]);ctx.globalAlpha=1;}
  rect(x+4,base-24,w-8,20,lights>.3?shade('#d9a84e',.25):hole);}
 else{// Fifth Avenue and Central Park West: pre-war apartment houses with mansard roofs, twin towers now and then, water tanks
  rect(x-2,y-3,w+4,5,shade(body,.2,'#9a8f7e'));poly([[x-2,y-3],[x+10,y-22],[x+w-10,y-22],[x+w+2,y-3]],shade(body,.15,'#4a6a60'));
  for(let xx=14;xx<w-14;xx+=24)rect(x+xx,y-17,8,12,hole);
  if(seed%6===0){for(const dx of [.12,.66]){rect(x+w*dx,y-74,w*.22,56,body);ctx.fillStyle=shade(body,.1,'#4a6a60');ctx.beginPath();ctx.arc(x+w*dx+w*.11,y-74,w*.11,Math.PI,0);ctx.fill();}}
  else if(seed%2)nycWaterTower(x+w*.6,y-20,24,shade(body,.35));
  rect(x+4,base-24,w-8,20,lights>.3?shade('#d9a84e',.3):hole);}}
// Popocatépetl's smoke at states 1-4 (state 0 is the original loop in farSkyline): the plume per state, the one-off puffs, a glowing base when it erupts, and a flare.
function volcanoPlume(x:number,base:number){const P=VO.plume[volcano-1],cx=x-5,cy=base-196;
 if(volcano===4){ctx.globalAlpha=.55+.15*Math.sin(time*5);ctx.fillStyle='#ff6a2a';ctx.beginPath();ctx.arc(cx,cy+6,34,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.8;ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(cx,cy+8,14,0,Math.PI*2);ctx.fill();}
 for(let k=0;k<P.puffs;k++){const t=(time*P.speed+k/P.puffs)%1;ctx.globalAlpha=P.alpha*(1-t*.85);ctx.fillStyle=P.color;ctx.beginPath();ctx.arc(cx+t*P.drift,cy-t*P.rise,(14+t*40)*P.size,0,Math.PI*2);ctx.fill();}
 for(const at of volcanoPuffs){const t=Math.min(1,(time-at)/VO.puffSeconds);ctx.globalAlpha=.5*(1-t);ctx.fillStyle='#e6dccf';ctx.beginPath();ctx.arc(cx+t*60,cy-t*150,16+t*46,0,Math.PI*2);ctx.fill();}
 if(volcanoFlare>0){const f=Math.min(1,volcanoFlare/VO.flareSeconds);ctx.globalAlpha=.85*f;ctx.fillStyle='#ff8a1f';ctx.beginPath();ctx.arc(cx,cy,24+30*f,0,Math.PI*2);ctx.fill();ctx.globalAlpha=f;ctx.fillStyle='#fff2c0';ctx.beginPath();ctx.arc(cx,cy,10+12*f,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=.8;}
// Ash fall over the whole view (screen space): grey flakes drifting down and across, more of them and darker once it is erupting.
function drawAsh(){if(!ashActive())return;const n=VO.flakes[volcano>=4?1:0],[s0,s1]=VO.ashFall;ctx.globalAlpha=volcano>=4?.7:.55;
 for(let k=0;k<n;k++){const sp=s0+(s1-s0)*((k*37)%11)/10,x=((k*97.3+time*VO.ashDrift*(.6+(k%5)*.2))%1000+1000)%1000-20,y=((k*53.7+time*sp)%570)-15;rect(x,y,k%4?1:2,k%4?1:2,volcano>=4?'#8c7f76':'#c4beb4');}
 ctx.globalAlpha=1;}
function farSkyline(style:string,W:number,m:{far:string,mid:string,win:string,lights:number}){const base=320,c=m.far,night=m.lights>.6,px=(k:number,period=1500)=>((k*period-camera*.05)%(period*2)+period*2)%(period*2)-200;
 ctx.globalAlpha=.8;
 if(style==='nyc'){
  // Lower Manhattan looks out over the harbour to the Statue of Liberty, on her island: a fixed spot just off the west edge of the view that drifts with the far parallax.
  if(block.name==='The Battery'||block.name==='Wall Street'){const sx=(block.name==='The Battery'?640:330)-camera*.05;
   rect(sx-26,base-8,52,8,c);rect(sx-14,base-34,28,26,c);rect(sx-9,base-50,18,16,c);poly([[sx-9,base-50],[sx-7,base-92],[sx+8,base-92],[sx+9,base-50]],c);
   rect(sx-4,base-104,8,13,c);for(const k of [-9,-5,-1,3,7])poly([[sx+k-1,base-104],[sx+k*1.7,base-117],[sx+k+2,base-104]],c);
   poly([[sx+5,base-90],[sx+13,base-118],[sx+17,base-136],[sx+14,base-136],[sx+9,base-116],[sx+3,base-88]],c);rect(sx+11,base-148,7,12,c);poly([[sx+11,base-148],[sx+14.5,base-158],[sx+18,base-148]],c);
   poly([[sx-9,base-80],[sx-18,base-70],[sx-14,base-64],[sx-8,base-72]],c);}
  // Herald Square: the Empire State dominates the east end of the far skyline. It stands at a fixed far-parallax spot that only comes into view over the last stretch of the level.
  if(block.name==='Herald Square'){const sx=viewW()-170-(worldWidth-viewW()-camera)*.15;
   rect(sx-46,base-92,92,92,c);rect(sx-35,base-152,70,60,c);rect(sx-25,base-208,50,56,c);rect(sx-16,base-250,32,42,c);rect(sx-10,base-278,20,28,c);rect(sx-5,base-296,10,18,c);rect(sx-1.5,base-352,3,56,c);
   ctx.globalAlpha=.55;rect(sx-9,base-300,18,3,'#ffd9a0');ctx.globalAlpha=.8;}
  if(nycDist())nycFarSkyline(W,m,c,base);
  else for(const k of [0,1]){const x=px(k);rect(x,base-150,26,150,c);rect(x+5,base-172,16,22,c);rect(x+9,base-190,8,18,c);rect(x+12,base-215,2,25,c);
   const y=px(k,1500)+620;rect(y,base-130,22,130,c);poly([[y,base-130],[y+11,base-175],[y+22,base-130]],c);rect(y+10,base-195,2,20,c);}}
 else if(style==='mex'){// Popocatépetl, smoking, with Iztaccíhuatl beside it, and the Torre Latinoamericana.
  const x=px(0,2000)+200;poly([[x-260,base],[x-40,base-190],[x+30,base-190],[x+250,base]],c);poly([[x-58,base-172],[x-40,base-190],[x+30,base-190],[x+48,base-172],[x+20,base-176],[x-10,base-168],[x-30,base-176]],'#efe6d8');
  if(volcano)volcanoPlume(x,base);else{
  for(let k=0;k<6;k++){const t=(time*.08+k/6)%1;ctx.globalAlpha=.35*(1-t);ctx.fillStyle='#d9cbbb';ctx.beginPath();ctx.arc(x-5+t*90,base-200-t*150,14+t*40,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=.8;}
  poly([[x+190,base],[x+330,base-90],[x+420,base-96],[x+560,base]],c);const t2=px(1,2000);rect(t2,base-140,24,140,c);rect(t2+6,base-160,12,20,c);rect(t2+11,base-185,2,25,c);}
 else if(style==='par'){// The Eiffel Tower and, on its hill, Sacré-Cœur.
  // Tour Eiffel (card 7) stands in the level itself, so the far one is not drawn there.
  if(block.finale?.legs)ctx.globalAlpha=.8;else{const x=px(0,1800)+300;poly([[x-60,base],[x-6,base-150],[x-3,base-230],[x+3,base-230],[x+6,base-150],[x+60,base]],c);rect(x-40,base-70,80,6,c);rect(x-20,base-150,40,5,c);ctx.globalAlpha=.5;rect(x-30,base-60,60,60,m.mid);ctx.globalAlpha=.8;
  // Paris Act 3 (card 6): from swarm state 3 the hive in the lattice shows on the far tower, between the second platform and the top, drones circling it.
  if(swarmState>=3){ctx.fillStyle='#3a2f22';ctx.beginPath();ctx.ellipse(x,base-178,11,20,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#5a4628';ctx.beginPath();ctx.ellipse(x-3,base-184,6,9,0,0,Math.PI*2);ctx.fill();
   for(let k=0;k<10;k++){const a=time*1.3+k*.63,rr=18+(k%3)*7;rect(x+Math.cos(a)*rr,base-178+Math.sin(a*1.4)*rr*.6,2,2,'#2a2014');}ctx.fillStyle=c;}}
  const y=px(1,1800);poly([[y-140,base],[y,base-60],[y+140,base]],c);rect(y-30,base-100,60,40,c);ctx.fillStyle=c;ctx.beginPath();ctx.arc(y,base-100,26,Math.PI,0);ctx.fill();rect(y-2,base-140,4,16,c);}
 else if(style==='hkg'){// Victoria Peak behind the harbour skyline, the Bank of China's triangles and IFC.
  poly([[-100,base],[W*.2,base-170],[W*.45,base-130],[W*.7,base-200],[W+100,base-120],[W+100,base]],'#151d33');
  const x=px(0,1400);poly([[x,base],[x,base-170],[x+14,base-210],[x+28,base-170],[x+28,base]],c);for(let k=0;k<4;k++){ctx.strokeStyle=m.mid;ctx.beginPath();ctx.moveTo(x,base-k*40);ctx.lineTo(x+28,base-k*40-40);ctx.stroke();}
  const y=px(1,1400);rect(y,base-190,30,190,c);rect(y+5,base-208,20,18,c);if(night)for(let yy=base-180;yy<base;yy+=10)rect(y+6,yy,18,2,m.win+'88');}
 else if(style==='syd'){// The harbour, the Harbour Bridge's arch over its deck between granite pylons, Sydney Tower's golden turret and the Opera House sails.
  ctx.globalAlpha=.35;rect(-10,base-6,W+20,6,'#5f9ab8');ctx.globalAlpha=.8;
  const x=px(0,1100)+150,s=520;rect(x-34,base-96,34,96,c);rect(x+s,base-96,34,96,c);rect(x-30,base-104,26,8,c);rect(x+s+4,base-104,26,8,c);rect(x-40,base-46,s+80,6,c);
  ctx.strokeStyle=c;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x+4,base-40);ctx.quadraticCurveTo(x+s/2,base-270,x+s-4,base-40);ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+14,base-46);ctx.quadraticCurveTo(x+s/2,base-228,x+s-14,base-46);ctx.stroke();
  ctx.lineWidth=1;ctx.beginPath();for(let k=1;k<16;k++){const t=k/16,ax=x+4+(s-8)*t,ay=base-40-2*t*(1-t)*230;ctx.moveTo(ax,ay);ctx.lineTo(ax,base-46);}ctx.stroke();
  const y=px(1,1100);rect(y-3,base-230,6,230,c);rect(y-14,base-252,28,22,c);rect(y-6,base-264,12,12,c);rect(y-1,base-300,2,40,c);
  const o=y+380;rect(o-64,base-14,128,14,c);for(const [a,w2,t] of [[-56,46,70],[-12,40,56],[26,34,42]])poly([[o+a,base-14],[o+a+w2*.9,base-14-t],[o+a+w2,base-14]],c);}
 else{// Mount Fuji faint on the horizon, Skytree with its lights, Tokyo Tower in red.
  const x=px(0,2200)+400;ctx.globalAlpha=.45;poly([[x-300,base],[x-50,base-150],[x+50,base-150],[x+300,base]],'#3a4258');poly([[x-62,base-138],[x-50,base-150],[x+50,base-150],[x+62,base-138],[x+20,base-132],[x-20,base-140]],'#c9d2e2');ctx.globalAlpha=.8;
  const y=px(1,2200);poly([[y-12,base],[y-4,base-250],[y+4,base-250],[y+12,base]],c);rect(y-8,base-190,16,8,c);rect(y-1,base-290,2,40,c);if(Math.sin(time*3)>0)rect(y-2,base-292,4,4,'#ff5a5a');
  const t2=y+520;poly([[t2-40,base],[t2-4,base-160],[t2+4,base-160],[t2+40,base]],'#a8463a');rect(t2-24,base-80,48,5,'#d8d8d8');rect(t2-12,base-130,24,4,'#d8d8d8');}
 ctx.globalAlpha=1;}
// ---- San Francisco backdrop: the Bay, hills under fog, the downtown landmarks and painted row houses up the slopes ----
// Blend two #rrggbb colours (t = 0 gives a, 1 gives b): used to fade the house paint into the fog with distance.
function mixHex(a:string,b:string,t:number){const p=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');}
const SF_PAINT=['#c9a9a6','#9fb8ad','#e3d3a8','#a7b4c9','#d8b48f','#b9c6a0','#d6b9c9','#e6e0d0'],sfPaint=(k:number)=>SF_PAINT[((k%8)+8)%8];
// A rolling hill line in a layer's own scrolled space (wx = screen x + that layer's camera offset).
const sfHill=(wx:number,amp:number)=>amp*(.55+.25*Math.sin(wx*.0042)+.2*Math.sin(wx*.011+1.3));
// One row house: a narrow frame with a bay window column, sash windows, a cornice (or a Queen Anne gable) and a stoop.
function sfHouse(x:number,base:number,w:number,h:number,body:string,trim:string,win:string,gable:boolean,detail:boolean){
 rect(x,base-h,w,h+40,body);rect(x+w-1,base-h,1,h+40,trim);
 if(gable)poly([[x-1,base-h],[x+w/2,base-h-w*.42],[x+w+1,base-h]],body);else rect(x-1,base-h-2,w+2,3,trim);
 if(!detail)return;
 const bay=Math.round(w*.42),bx=x+2;rect(bx,base-h+5,bay,h-12,mixHex(body,'#ffffff',.12));
 for(let yy=base-h+8;yy<base-10;yy+=13){rect(bx+2,yy,bay-4,7,win);rect(x+bay+5,yy,Math.max(3,w-bay-9),7,win);}
 rect(x+bay+4,base-7,w-bay-7,7,trim);}
function sfBackdrop(W:number,m:{far:string,mid:string,win:string,lights:number,bottom:string}){
 const base=320,fog=m.bottom,c=m.far,f=-camera*.05;
 // The far layer barely moves across a block (about 5% of the camera), so the landmarks are laid out once across the view, west to east.
 // The Bay: a strip of water along the horizon, glinting.
 rect(0,base-22,W,40,mixHex('#6f8f9c',fog,.35));for(let k=0;k<W;k+=37)rect(k+((time*6)%37),base-14+(k%3)*4,12,1,mixHex('#dfe8e6',fog,.3));
 ctx.globalAlpha=.85;
 // Marin headlands far left, with the Golden Gate's orange towers just showing (left out where the bridge itself is the level).
 const g=f-120;
 poly([[g-200,base-16],[g-40,base-96],[g+60,base-74],[g+170,base-108],[g+330,base-16]],mixHex('#7c8a7e',fog,.45));
 if(block.name!=='Golden Gate'){const o=mixHex('#c0362c',fog,.35);for(const tx of [g+250,g+420]){rect(tx,base-120,7,104,o);rect(tx-2,base-120,11,3,o);rect(tx,base-92,7,2,mixHex(o,'#000000',.2));}
  rect(g+190,base-30,300,4,o);ctx.strokeStyle=o;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(g+180,base-28);ctx.quadraticCurveTo(g+300,base-50,g+253,base-118);ctx.quadraticCurveTo(g+336,base-30,g+423,base-118);ctx.quadraticCurveTo(g+460,base-70,g+500,base-28);ctx.stroke();}
 // Twin Peaks with Sutro Tower: a three-legged mast with crossbars, red lamps blinking at the tips.
 const t=f+W*.42;poly([[t-260,base],[t-90,base-120],[t-40,base-108],[t,base-126],[t+60,base-104],[t+260,base]],mixHex('#7d897f',fog,.35));
 {const sx=t,top=base-126-150,leg=(dx:number)=>poly([[sx+dx-3,base-124],[sx+dx*.25-1,top],[sx+dx*.25+1,top],[sx+dx+3,base-124]],c);leg(-26);leg(26);leg(0);
  for(const [y,hw] of [[top+40,10],[top+56,12],[top+100,18]])rect(sx-hw,y,hw*2,3,c);for(const dx of [-8,0,8])rect(sx+dx-1,top-22,2,22,c);
  if(Math.sin(time*2.4)>0)for(const dx of [-8,0,8])rect(sx+dx-1,top-24,3,3,'#ff5a4a');}
 // Downtown: the Bay Bridge's west span off to the right, then Salesforce Tower, the Transamerica Pyramid and Coit Tower on Telegraph Hill.
 const d=f+W*.68;
 if(block.name!=='Bay Bridge'){const b=mixHex('#9aa6aa',fog,.25),deck=base-34;rect(d+300,deck,520,4,b);for(const tx of [d+420,d+600,d+760]){rect(tx,deck-78,5,82,b);rect(tx-4,deck-50,13,2,b);}
  ctx.strokeStyle=b;ctx.beginPath();ctx.moveTo(d+330,deck);ctx.quadraticCurveTo(d+380,deck-30,d+422,deck-78);ctx.quadraticCurveTo(d+512,deck-10,d+602,deck-78);ctx.quadraticCurveTo(d+682,deck-10,d+762,deck-78);ctx.quadraticCurveTo(d+800,deck-30,d+830,deck);ctx.stroke();}
 for(const [ox,w,h] of [[-70,26,96],[-40,22,120],[60,30,104],[94,20,82],[150,34,74],[190,24,92],[226,30,60]])rect(d+ox,base-h,w,h,c);
 {const x=d-12;rect(x,base-218,38,218,c);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,base-218);ctx.quadraticCurveTo(x+19,base-252,x+38,base-218);ctx.fill();
  if(m.lights>.4)for(let yy=base-210;yy<base;yy+=9)rect(x+4,yy,30,2,m.win+'77');}
 {const x=d+32;poly([[x-14,base],[x+4,base-176],[x+6,base-196],[x+8,base-176],[x+26,base]],c);rect(x-10,base-120,6,26,c);rect(x+16,base-120,6,26,c);}
 {const x=d+300;poly([[x-110,base],[x-30,base-64],[x+30,base-66],[x+110,base]],mixHex('#7f8b80',fog,.3));rect(x-6,base-108,12,44,c);rect(x-8,base-110,16,4,c);for(let k=-4;k<5;k+=3)rect(x+k,base-104,1,38,mixHex(c,'#ffffff',.2));}
 ctx.globalAlpha=1;
 // Karl the fog: a soft bank rolling over the ridgelines, drifting slowly.
 ctx.fillStyle='#eef1ec';for(let k=0;k<9;k++){const fx=((k*190+time*9-camera*.04)%(W+380)+W+380)%(W+380)-190,fy=base-112+(k*37%40);ctx.globalAlpha=.22;ctx.beginPath();ctx.ellipse?.(fx,fy,150,26,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 // Far slopes: a carpet of small pastel houses climbing the hills, faded by the fog.
 {const off=camera*.13,hb=316;ctx.fillStyle=mixHex('#86948a',fog,.45);ctx.beginPath();ctx.moveTo(-10,hb);for(let x=-10;x<=W+10;x+=10)ctx.lineTo(x,hb-sfHill(x+off,70));ctx.lineTo(W+10,hb);ctx.closePath();ctx.fill();
  const step=14;for(let i=Math.floor(off/step)-1,n=Math.ceil((off+W)/step)+1;i<n;i++){const wx=i*step,x=wx-off,top=hb-sfHill(wx+step/2,70)+3,hh=8+(i*7%5);
   const col=mixHex(sfPaint(i*5),fog,.5);rect(x,top-hh,step-2,hh+4,col);rect(x,top-hh-1,step-2,1,mixHex(col,'#ffffff',.3));
   if(m.lights>.4&&i%3===0)rect(x+4,top-hh+3,3,3,m.win);}}
 // Middle slopes: rows of Victorians stepping up and down the hills.
 {const off=camera*.26,hb=372,step=30;ctx.fillStyle=mixHex('#7a877c',fog,.3);ctx.beginPath();ctx.moveTo(-10,hb);for(let x=-10;x<=W+10;x+=10)ctx.lineTo(x,hb-sfHill(x+off+900,95));ctx.lineTo(W+10,hb);ctx.closePath();ctx.fill();
  for(let i=Math.floor(off/step)-1,n=Math.ceil((off+W)/step)+1;i<n;i++){const wx=i*step,x=wx-off,b=hb-sfHill(wx+step/2+900,95)+4,h=30+((i*13)%4)*7;
   const body=mixHex(sfPaint(i*3),fog,.28);sfHouse(x,b,step-1,h,body,mixHex(body,'#ffffff',.35),m.lights>.4?m.win:mixHex(body,'#3b4650',.45),i%4===1,true);}}
}
// Near row: taller three-storey painted ladies (bay windows, cornices, gables) in place of the midtown towers, darker so playable buildings read in front.
function sfNearRow(W:number,m:{near:string,win:string,lights:number}){const step=64,off=camera*.5;
 for(let i=Math.floor(off/step)-1,n=Math.ceil((off+W)/step)+1;i<n;i++){const x=i*step-off,h=76+((i*53)%5)*12,body=mixHex(sfPaint(i*7),m.near,.55);
  sfHouse(x,C.ground-4,step-2,h,body,mixHex(body,'#ffffff',.25),(i+h)%5<1+m.lights*3?m.win:mixHex(body,'#1f2830',.5),i%3===2,true);}}
// Rain (Tokyo): streaks across the whole view, drawn in screen space over everything.
function drawRain2(){if(!moodNow().rain)return;ctx.strokeStyle='#a9c4dd55';ctx.lineWidth=1;ctx.beginPath();
 for(let k=0;k<90;k++){const x=((k*97+time*260)%1000)-20,y=((k*53+time*900)%600)-40;ctx.moveTo(x,y);ctx.lineTo(x-4,y+14);}ctx.stroke();}
// River: deep water from the surface down to the riverbed (behind everything that wades in it), with a moving sheen.
function drawRiverBack(){const ac=block.finale?.flood?FLOOD.color:null;for(const [a,z,y] of waterSpans()){if(ac&&y>C.ground+300)continue;const x0=Math.max(-8,a-camera),x1=Math.min(viewW()+108,z-camera);if(x1<x0)continue;
 const deep=540+C.ground/zoom-Math.min(0,cameraY);rect(x0,y,x1-x0,deep-y,ac?ac.back:'#2f5d70');
 // The camera only goes under the street for a seabed kaiju (HKG card 2): then the bed and the silt under it show (elsewhere it is never in view).
 if(cameraY<0)for(let x=x0;x<x1;x+=8){const b=bedAt(x+camera)+6;rect(x,b,8,deep-b,'#3b4a3f');rect(x,b,8,3,'#55665a');}for(let x=x0;x<x1;x+=30)rect(x,y+18+((x+camera)*3%23),14,2,ac?'#2b4a0d':'#2a5263');
 for(let x=x0;x<x1;x+=22){const k=(x+camera)*.07+time*2;rect(x,y+3+Math.sin(k)*2,10,2,ac?ac.foam:'#5d93a8');}}}
// Front water: a translucent layer over everything standing in the river, so it reads as wading.
// Barriers across the water (`booms`): a chain-link fence on steel posts, or rowboats chained between timber piles. Down, the stubs stay.
function drawBooms(){for(const b of booms){const bb=boomBox(b),x=b.x-camera;if(x<-80||x>viewW()+80)continue;const s=waterAt(b.x)??C.ground,bed=bb.y+bb.h;
 const post=b.kind==='fence'?'#7d878c':'#6b5137',top=b.down?s-14:bb.y;
 for(const o of [-30,0,30]){rect(x+o-3,top+(b.down?Math.abs(o)/6:0),6,bed-top,post);rect(x+o-4,top,8,3,b.kind==='fence'?'#a9b3b8':'#8a6a48');}
 if(b.down){for(let i=0;i<4;i++)rect(x-34+i*17,s+2+(i%2)*3,12,3,b.kind==='fence'?'#9aa4a9':'#7b5a3a');continue;}
 if(b.kind==='fence'){ctx.globalAlpha=.75;for(let y=top+6;y<bed;y+=8)rect(x-30,y,60,1,'#b9c3c8');for(let i=-30;i<=30;i+=6)rect(x+i,top+4,1,bed-top-4,'#b9c3c8');ctx.globalAlpha=1;rect(x-32,top+2,64,2,'#c7d0d4');
  if(b.hits)for(let i=0;i<b.hits*3;i++)rect(x-24+((i*17)%48),top+20+((i*29)%60),5,2,'#3b4448');}
 else{for(let y=top+10;y<s;y+=12)rect(x-30,y,60,2,'#8f9599');
  for(const [o,c] of [[-22,'#b04a32'],[8,'#2f6f8a']] as [number,string][]){const lift=Math.sin(time*2+o)*1.5;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+o-12,s-7+lift);ctx.lineTo(x+o+26,s-7+lift);ctx.lineTo(x+o+20,s+3+lift);ctx.lineTo(x+o-6,s+3+lift);ctx.closePath();ctx.fill();rect(x+o-12,s-8+lift,38,2,'#e8dcc0');}
  if(b.hits)rect(x-30,top+10,24,2,'#3a2a1c');}}}
// The ebb (`ebb`): streaks drifting with the current across the surface.
function drawEbb(){if(!block.ebb)return;const per=EBB.streaks/viewW();for(const [a,z,dir] of block.ebb){const x0=Math.max(a,camera-20),x1=Math.min(z,camera+viewW()+20);if(x1<=x0)continue;
 const s=waterAt((x0+x1)/2)??C.ground,n=Math.ceil((x1-x0)*per)+1,gap=1/per;ctx.globalAlpha=.55;
 for(let i=0;i<n;i++){const base=Math.floor(x0/gap)*gap+i*gap,wx=base+((time*EBB.streakSpeed*dir)%gap+gap)%gap,y=s+4+((base*7)%23);if(wx<a||wx>z)continue;rect(wx-camera,y,28,2,'#d8eef7');rect(wx-camera+(dir<0?-8:28),y+1,8,1,'#d8eef7');}
 ctx.globalAlpha=1;}}
function drawRiverFront(){const ac=block.finale?.flood?FLOOD.color:null;for(const [a,z,y] of waterSpans()){if(ac&&y>C.ground+300)continue;const x0=Math.max(-8,a-camera),x1=Math.min(viewW()+108,z-camera);if(x1<x0)continue;
 ctx.globalAlpha=ac?ac.frontAlpha:bands()?(onSeabed()?SB3.frontAlpha:W.frontAlpha):.55;ctx.fillStyle=ac?ac.front:'#3d7088';ctx.beginPath();ctx.moveTo(x0,y);for(let x=x0;x<=x1;x+=8)ctx.lineTo(x,Math.max(y,bedAt(x+camera)+6));ctx.lineTo(x1,y);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
 for(let x=x0;x<x1;x+=16){const k=(x+camera)*.05+time*3;rect(x,y-1+Math.sin(k)*1.5,9,2,ac?ac.sheen:'#a8d8ee');}
 if(ac)for(let x=x0;x<x1;x+=34){const ph=(time*.7+(x+camera)*.013)%1;if(ph<.55)rect(x+((x+camera)*7%13),y+4+ph*26,3,3,ac.bubble);}
 // Chapultepec's lake runs green by the storm drains (art only).
 for(const [ga,gz] of block.lakeGreen??[]){const g0=Math.max(x0,ga-camera),g1=Math.min(x1,gz-camera);if(g1<=g0)continue;ctx.globalAlpha=.4;ctx.fillStyle='#78d23c';ctx.beginPath();ctx.moveTo(g0,y);for(let x=g0;x<=g1;x+=8)ctx.lineTo(x,Math.max(y,bedAt(x+camera)+6));ctx.lineTo(g1,y);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}}}
// Subway: the street over the line is plain street (manhole grates that glow as a train passes under, a kiosk at each portal) until it
// caves in; the tunnel and the trains only show through a pit (drawSubwayTrains, after drawPits).
function drawSubway(){const line=block.subway?.[0];if(!line)return;const vis=(x:number)=>x-camera>-60&&x-camera<viewW()+60;
 const under=(x:number)=>trains.some(t=>{const b=trainBox(t);return !t.crashed&&b.w>0&&x>=b.x&&x<=b.x+b.w;});
 const first=Math.ceil((line[0]+120)/260)*260;
 for(let wx=first;wx<line[1]-120;wx+=260){if(!vis(wx)||pitAt(wx))continue;const x=wx-camera,y=groundAt(wx)-4,lit=under(wx)&&Math.sin(time*14)>-.3;
  rect(x-12,y-1,24,6,'#2a3233');for(let k=0;k<5;k++)rect(x-10+k*5,y,3,4,lit?'#e3cb7c':'#566260');rect(x-12,y-1,24,1,'#6d7873');}
 // Portals: a stair kiosk with a green globe at each end of the line, standing on the pavement (the ends sit in street gaps).
 for(const [wx,d] of [[line[0],1],[line[1],-1]] as const){if(!vis(wx)||pitAt(wx)||buildings.some(b=>b.kind!=='tiny'&&b.hpNow>0&&wx+d*14>b.x-14&&wx+d*14<b.x+b.w+14))continue;const x=wx-camera+d*14,y=groundAt(wx)-4;
  rect(x-9,y-3,18,3,'#6d7873');rect(x-9,y-26,2,24,'#2b3436');rect(x+7,y-26,2,24,'#2b3436');rect(x-9,y-28,18,3,'#2b3436');rect(x-7,y-3,14,3,'#1b2325');
  ctx.fillStyle='#3fae6a';ctx.beginPath();ctx.arc(x-9,y-31,3.5,0,Math.PI*2);ctx.arc(x+9,y-31,3.5,0,Math.PI*2);ctx.fill();}}
// The tunnel only shows through a cave-in: trains run clipped to the open pits along the line.
function drawSubwayTrains(){const line=block.subway?.[0];if(!line)return;
 for(const p of pitList()){const a=Math.max(-8,p.x0,line[0])-camera,z=Math.min(viewW()+8,p.x1,line[1])-camera;if(z>a)drawTrains(a,z);}}
// Trains: three silver cars with a red stripe and lit windows; a derailed one lies buckled and burning.
function drawTrains(a:number,z:number){const f=tunnelFloor(),car=R.trainLength/3;
 for(const t of trains){if(t.surface)continue;const x0=t.x-camera;if(x0+R.trainLength<a||x0>z)continue;
  for(let k=0;k<3;k++){const cx=x0+k*car,ca=Math.max(a,cx+2),cz=Math.min(z,cx+car-2);if(cz<=ca)continue;
   if(t.crashed){ctx.save();ctx.beginPath();ctx.rect(a,C.ground+tunnelRoof(),z-a,f-C.ground-tunnelRoof()+4);ctx.clip();ctx.translate(cx+car/2,f-22);ctx.rotate((k-1)*.12*t.dir);
    rect(-car/2+2,-18,car-4,32,'#5d6462');rect(-car/2+2,-12,car-4,3,'#5a2a26');for(let w=-car/2+10;w<car/2-14;w+=22)rect(w,-6,12,9,'#2a2e2d');
    if(Math.sin(time*13+k*2+t.x)>0)poly([[-10,-18],[-2,-30-Math.abs(Math.sin(time*9+k))*8],[6,-18]],'#ff8a1f');ctx.restore();continue;}
   rect(ca,f-44,cz-ca,37,t.flash>0?'#fff4dc':'#a9b2b0');rect(ca,f-40,cz-ca,4,'#7c2f2f');rect(ca,f-9,cz-ca,3,'#2c3332');
   for(let w=cx+10;w<cx+car-14;w+=22)if(w>ca&&w+12<cz)rect(w,f-33,12,10,'#f2e6a8');}
  const nose=t.dir>0?x0+R.trainLength:x0;if(!t.crashed&&nose>a&&nose<z)rect(nose-(t.dir>0?4:0),f-30,4,6,'#fff4c0');}}
// Subway cave-ins: a hole through the street onto the tunnel, rails at the bottom, a train when one is passing.
function drawPits(){const cata=!!block.catacombs&&!block.subway;for(const p of pitList()){const a=p.x0-camera,z=p.x1-camera;if(z<-20||a>viewW()+20)continue;const top=C.ground-4,f=p.floor;
 if(block.sinkholes?.some(([sa,sz],i)=>sinkOpen.has(i)&&p.x0>=sa-1&&p.x1<=sz+1)){// A sinkhole: raw earth, broken stone and a skin of acid at the bottom.
  rect(a,top,z-a,f-top+4,'#2a2018');for(let yy=top+8;yy<f-6;yy+=11)for(let x=a+((yy*5)%13);x<z-6;x+=17)rect(x,yy,9+((x+yy)%6),3,'#3a2d22');
  rect(a,f-4,z-a,4,'#4a3a2a');for(let x=a;x<z;x+=22)rect(x,f-12-((x*3)%7),10,4+((x*3)%7),'#5a4a3a');ctx.globalAlpha=.7;rect(a,f-3,z-a,3,'#8fb62a');ctx.globalAlpha=1;
  for(const [ex,d] of [[a,1],[z,-1]] as const)for(let k=0;k<4;k++)rect(ex+d*(k*7)-(d<0?7:0),top-4+((k*5+p.x0)%7),7,6+(k%3)*3,'#5b4a3a');continue;}
 if(cata){// Catacombs: an ossuary wall of stacked bones and skulls.
  rect(a,top,z-a,f-top+4,'#1d1a16');for(let yy=top+8;yy<f-6;yy+=9)for(let x=a+((yy*3)%10);x<z-6;x+=10){rect(x,yy,7,5,'#cbbf9f');if(((x+yy)|0)%3===0){rect(x+1,yy+1,2,2,'#1d1a16');rect(x+4,yy+1,2,2,'#1d1a16');}}
  for(const [ex,d] of [[a,1],[z,-1]] as const)for(let k=0;k<4;k++)rect(ex+d*(k*7)-(d<0?7:0),top-4+((k*5+p.x0)%7),7,6+(k%3)*3,'#8a8170');continue;}
 rect(a,top,z-a,f-top+4,'#141b1d');for(let yy=top+8;yy<f-8;yy+=12)rect(a,yy,z-a,1,'#26302f');for(let x=a+((p.x0*3)%30);x<z;x+=30)rect(x,top+10,8,4,(Math.floor(time*2+x)%5)?'#3b4747':'#e3cb7c');
 rect(a,f-4,z-a,4,'#3a3a36');rect(a,f-7,z-a,2,'#8a8f88');

 for(const [ex,d] of [[a,1],[z,-1]] as const)for(let k=0;k<4;k++)rect(ex+d*(k*7)-(d<0?7:0),top-4+((k*5+p.x0)%7),7,6+(k%3)*3,'#5b625d');}}
// Bridge: Brooklyn-style stone towers at the span joints, main cables and suspenders over standing spans, and the steel deck.
// A broken span swings down into the river and sinks.
function drawBridge(){if(!spans.length)return;if(block.yard){drawYardDeck();return;}if(block.pier||block.wharves){drawPier();return;}if(block.bridge?.rise){drawHighBridge();return;}const y=spans[0].y,tH=Math.round(260*C.cityScale),joints=spans.slice(1).map(s=>s.x0),towerTop=y-tH;
 const supportTop=(x:number)=>joints.includes(x)?towerTop+20:y-Math.round(60*C.cityScale);
 for(const jx of joints){const x=jx-camera,tw=Math.round(44*C.cityScale);if(x<-tw-20||x>viewW()+tw+20)continue;const base=groundAt(jx+80)+30;
  rect(x-tw/2,towerTop,tw,base-towerTop,'#a39a86');rect(x-tw/2-4,towerTop-6,tw+8,8,'#8c8472');rect(x-tw/2,towerTop+40,tw,3,'#8c8472');
  for(const k of [-1,1]){const ax=x+k*tw*.22-tw*.12;rect(ax,towerTop+56,tw*.24,y-towerTop-70,'#3b4446');ctx.fillStyle='#3b4446';ctx.beginPath();ctx.arc(ax+tw*.12,towerTop+56,tw*.12,Math.PI,0);ctx.fill();}}
 ctx.lineWidth=2;ctx.strokeStyle='#2c3537';
 for(const s of spans){const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;const ta=supportTop(s.x0),tz=supportTop(s.x1);
  const sag=(ta+tz)/2+(y-(ta+tz)/2)*.85-26;
  if(s.alive){ctx.beginPath();ctx.moveTo(a,ta);ctx.quadraticCurveTo((a+z)/2,sag,z,tz);ctx.stroke();
   ctx.lineWidth=1;for(let x=a+12;x<z-6;x+=16){const t=(x-a)/(z-a),cy=(1-t)*(1-t)*ta+2*(1-t)*t*sag+t*t*tz;ctx.beginPath();ctx.moveTo(x,cy);ctx.lineTo(x,y);ctx.stroke();}ctx.lineWidth=2;
   rect(a,y,z-a,R.deckThick,'#4d5a5c');rect(a,y,z-a,3,'#6b6f66');for(let x=a;x<z;x+=18){ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(x+9,y+R.deckThick);ctx.lineTo(x+18,y+3);ctx.stroke();}
   rect(a,y-10,z-a,2,'#5b6668');for(let x=a;x<z;x+=12)rect(x,y-10,2,10,'#5b6668');
   if(s.hp<s.max*.5)for(let x=a+20;x<z-20;x+=40)poly([[x,y],[x+6,y+R.deckThick],[x+2,y+R.deckThick],[x-3,y+2]],'#1e2829');}
  else{// Cable ends hang loose; the deck swings down about its west end and goes under.
   ctx.beginPath();ctx.moveTo(a,ta);ctx.lineTo(a+18,ta+90);ctx.moveTo(z,tz);ctx.lineTo(z-18,tz+90);ctx.stroke();
   if(s.fall<1){const ang=Math.min(1,s.fall*1.6)*.9,drop=s.fall*120;ctx.save();ctx.translate(a,y+drop);ctx.rotate(ang);ctx.globalAlpha=1-Math.max(0,s.fall-.6)*2.5;rect(0,0,z-a,R.deckThick,'#4d5a5c');rect(0,0,z-a,3,'#6b6f66');ctx.restore();ctx.globalAlpha=1;}}}
 ctx.lineWidth=1;}
// A toppled building lies as a long rubble ridge across everything it landed on.
function drawFallen(b:typeof buildings[number]){
 const [from,to]=toppleSpan(b),a=Math.min(from,b.x)-camera,z=Math.max(to,b.x+b.w)-camera;if(z<-40||a>viewW()+40)return;
 rect(a,groundAt((a+z)/2+camera)-9,z-a,9,'#5c5f58');for(let x=a;x<z;x+=11){const hh=5+((x+b.x)*7%11);rect(x,groundAt((a+z)/2+camera)-9-hh,9,hh,(x|0)%3?'#898879':b.color);}
}
function monster(x:number,y:number,face:number,crouched:boolean,pose:number){
 if(activeKaiju!=='Mogurodon'||hasSprite('Mogurodon',combat.stage)){const [anim,t]=currentAnim();ctx.save();ctx.translate(x+bodyWidth()/2,y+bodyHeight()+C.spriteDrop);ctx.scale(face,player.crouched&&!hasAnim(activeKaiju,'crouch',combat.stage)?.6:1);
  // The dive's spike ball rolls forward about its centre once the curl is done.
  const sf=spinFrom(activeKaiju,anim,combat.stage),pv=sf!=null&&t>=sf?holdPoint(activeKaiju,anim,t,combat.stage,'pivot'):null;
  if(pv){const s=scale(combat);ctx.translate(pv[0]*s,pv[1]*s);ctx.rotate((t-sf!)*MV.diveSpin);ctx.translate(-pv[0]*s,-pv[1]*s);}
  {const [lit,haze]=isAtomo()?plateGlow():[0,0];drawSilhouette(ctx,activeKaiju,0,0,scale(combat),t,false,anim,combat.stage,lit,haze);}ctx.restore();return;}

 const h=crouched?C.crouchHeight:C.playerHeight,step=(keys.has('KeyA')||keys.has('KeyD'))&&mode==='playing'?Math.sin(time*13)*4:0;
 ctx.save();ctx.translate(Math.round(x+bodyWidth()/2),Math.round(y+bodyHeight()+C.spriteDrop));ctx.scale(face*scale(combat),scale(combat));
 // Deliberately geometric temporary mole/quill silhouette, replace via asset hooks.
 poly([[-23,-27],[-41,-34],[-32,-14],[-18,-11]],'#65695b');
 poly([[-26,-28],[-34,-46],[-23,-43],[-25,-62],[-13,-54],[-9,-h-5],[2,-h+7],[13,-h-1],[21,-h+17],[26,-28]],'#929580');
 rect(-21,-h+19,42,h-25,'#555c51');rect(-18,-h+18,24,h-29,'#717866');rect(5,-h+25,28,22,'#8a8d76');rect(25,-h+32,13,12,'#606b5a');rect(20,-h+28,5,4,'#f5b1d1');rect(35,-h+36,5,5,'#303e3b');
 rect(-20,-12+step,18,12-step,'#3a4c45');rect(6,-12-step,18,12+step,'#3a4c45');rect(-24,-4+step,23,5,'#b8b49a');rect(7,-4-step,24,5,'#b8b49a');
 const arm=pose>0?22:0;rect(6+arm,-h+38,21,13,'#525e51');for(let n=0;n<3;n++)rect(23+arm+n*3,-h+35+n*5,10,3,'#e4d8b7');
 ctx.restore();
}
// On touch screens the thumbs cover the bottom corners, so the meters row moves up into a taller top bar (TOUCH_BAR deeper) and the
// panels under it move down with it.
const TOUCH_BAR=28;
function hud(){const ink=CITIES[cityIndex].ink,T=touchUI(),hy=T?TOUCH_BAR:0;
 rect(0,0,960,72+hy,'#15262c');rect(0,71+hy,960,2,'#aabe9b');if(T)rect(20,73,920,1,'#2a3d41');rect(20,18,4,35,'#f08bbf');text(activeKaiju.toUpperCase(),35,31,15);text(`${stageHud()}${combat.superTime>0?' / SUPER':''}`,35,49,9,'#8fa39e');
 text('DISTRICT DESTRUCTION',330,23,9,'#a4b6a8');rect(330,34,290,11,'#334744');rect(330,34,290*destruction(buildings),11,'#c8ed82');rect(330+290*.75,31,2,17,'#f3a2c9');text('75%',330+290*.75,59,9,'#f3a2c9','center');text(`${Math.round(destruction(buildings)*100)}%`,635,45,17,'#c8ed82');
 text('SCORE',746,23,9,'#a4b6a8');text(hudScore(netScore()),746,47,21);text(`${CITIES[cityIndex].code} / ${String(blockIndex+1).padStart(2,'0')}`,938,28,11,'#e4e7d1','right');if(!T)text('ESC Ⅱ',938,49,10,'#9aaea2','right');
 if(T)meters(91);ctx.save();ctx.translate(0,hy);
 rect(20,86,260,24,'#213a40');text(session!=='drill'?`${String(blockIndex+1).padStart(2,'0')} ${block.name.toUpperCase()}`:`DRILL / RESPONSE TIER ${military.tier}`,30,102,9,'#e4e7d1');text(`HOSTILES ${military.units.length} / ${M.caps[military.tier-1]}`,30,124,9,ink);
 if(objective||rival){const value=objective?objective.hp/objective.maxHP:rival!.hp/rival!.maxHP;const label=objective?(objective.art==='crystal'?'STRONGHOLD CRYSTAL':objective.label):`${bossName().toUpperCase()} / M4 RIVAL`;text(label,330,94,10,ink);rect(330,101,300,6,'#6b8c83');rect(330,101,300*value,6,'#e9a0c8');text(objective?.shattered?(objective.art==='crystal'?'CRYSTAL SHATTERED':'DESTROYED'):`${Math.ceil(objective?.hp??rival!.hp)} HP`,650,107,10,ink);
  if(!objective&&rival?.sarg&&block.finale?.holdfast&&(rival.anchor??0)>0){const k=Math.min(1,(rival.anchorDmg??0)/SB.holdfastBreak);rect(330,111,300,5,'#1d3a2c');rect(330,111,300*k,5,'#4bd98a');text('HOLDFAST',650,117,8,'#2f6b4a');}}
 if(block.kind==='boss'&&rival)text('ARENA LOCKED',935,126,11,ink,'right');
 // Tour Eiffel (PAR card 7): the current tower section's meter beside the boss bar (chip dark, acid wear green; full = corroded through), and the break fraction
 // and the floor marked on the boss bar. Both conditions are needed for a break.
 if(eiffel&&rival&&finale?.woke&&!rival.retreating){const e=eiffel,l=curLeg(),E=EIFFEL;
  if(e.stage<e.legs.length){const fr=block.finale!.breaks[e.stage];rect(330+300*fr-1,98,2,12,'#ffe36b');rect(330+300*E.floor-1,99,2,10,'#8fa39e');}
  if(l){const names=['WEST LEG','SECOND-PLATFORM SUPPORTS','HIVE MOUNTING'],k=Math.min(1,(l.wear+l.chip)/E.legHP),kc=Math.min(1,l.chip/E.legHP),pulse=l.through?.6+.4*Math.abs(Math.sin(time*6)):1;
   text(`${names[e.stage]??'SECTION'} ${e.stage+1}/${e.legs.length}`,330,121,9,l.through?'#c8f03a':ink);rect(500,114,130,7,'#3a2c22');rect(500,114,130*k,7,'#b8e63a');rect(500,114,130*kc,7,'#a07a50');
   if(l.through){ctx.globalAlpha=pulse;text('EATEN THROUGH',650,121,9,'#c8f03a');ctx.globalAlpha=1;}else if(l.heat>0)text('HOT',650,121,9,'#ff9a3a');}
  else text('THE HIVE IS DOWN · FINISH HIM',330,121,9,'#ffe36b');}
 // Belial's acid on the kaiju: stacks (each raises the damage it takes), in the panel and over its head.
 if(rival?.sarg&&(rival.ktangle?.stacks??0)>0){const n=rival.ktangle!.stacks,y=(rival.myrmex?0:0);rect(20,132+y,260,20,'#1d3a2c');text('TANGLED',30,146+y,9,'#a8f0c4');for(let k=0;k<SB.tangleMax;k++)rect(100+k*22,138+y,18,8,k<n?'#4bd98a':'#2e4a3a');text(`-${Math.round(SB.tangleSlow*n*100)}% SPEED`,170,146+y,8,'#e0ffe9');}
 if(rival?.myrmex&&(rival.kpois?.stacks??0)>0){const n=rival.kpois!.stacks;rect(20,132,260,20,'#33203f');text('POISONED',30,146,9,'#f0a8ff');for(let k=0;k<MB.poisonMax;k++)rect(100+k*22,138,18,8,k<n?'#d94bff':'#4a3452');text(`-${(MB.poisonDamage*n/MB.poisonTick).toFixed(1)} HP/S`,170,146,8,'#fbe0ff');
  {const x=screenX(player.x+bodyWidth()/2),y=Math.max(100,screenY(player.y)-36-hy);for(let k=0;k<MB.poisonMax;k++)rect(x-30+k*20,y,16,5,k<n?'#d94bff':'#4a3452');text(`POISON x${n}`,x,y-5,8,'#fbe0ff','center');}}
 if(rival?.belial&&(rival.kcorr?.stacks??0)>0){const n=rival.kcorr!.stacks,pct=Math.round(BB.corrodeVuln*n*100);rect(20,132,260,20,'#213a40');text('CORRODED',30,146,9,'#c8ed82');for(let k=0;k<BB.corrodeMax;k++)rect(100+k*22,138,18,8,k<n?'#b8e63a':'#334744');text(`+${pct}% DAMAGE TAKEN`,170,146,8,'#ecffc0');
  {const x=screenX(player.x+bodyWidth()/2),y=Math.max(100,screenY(player.y)-36-hy);for(let k=0;k<BB.corrodeMax;k++)rect(x-30+k*20,y,16,5,k<n?'#b8e63a':'#334744');text(`CORRODED x${n}`,x,y-5,8,'#ecffc0','center');}}
 {const cut=[['1','WEST'],['-1','EAST']].filter(([k])=>military.cutOff[k]>0).map(([k,n])=>`${n} CUT OFF ${Math.ceil(military.cutOff[k])}s`);if(cut.length)text(cut.join(' · '),150,124,9,ink);}
 if(alert>0){const col=['#e0b04a','#ef7d3a','#ff3b5c'][alert-1];rect(20,160,260,18,'#213a40');text(`ALERT · ${RS.labels[alert-1]}`,30,173,9,col);for(let k=0;k<3;k++)rect(200+k*24,166,18,6,k<alert?col:'#334744');}
 // Rampage gauge: heat with the multiplier thresholds marked; the label pops when a new level is reached.
 if(block.kind!=='boss'){const lv=rampageLevel(rampage),col=['#8fa39e','#e0b04a','#ef8a3a','#f2552f','#ff3b5c'][lv],k=rampage.heat/100,pop=rampFlash>0?Math.sin(rampFlash*Math.PI/1.2):0;
  rect(20,132,260,24,'#213a40');if(pop>0){ctx.globalAlpha=pop*.5;rect(20,132,260,24,col);ctx.globalAlpha=1;}
  text(lv===4?'UNSTOPPABLE':'RAMPAGE',30,148,9,lv?col:'#8fa39e');text(`×${Y.rampageMult[lv]}`,128,149,12+Math.round(pop*4),lv?col:'#c5cabb','right');
  rect(138,141,132,6,'#334744');rect(138,141,132*k,6,col);for(const t of Y.rampageLevels.slice(1))rect(138+132*t/100,139,1,10,'#e4e7d1');}
 if(objectiveOpen()){text(openLayout()?'EXITS OPEN ← →':'EXIT OPEN →',935,103,13,ink,'right');if(camera<worldWidth-viewW()-30)text('EAST →',T?680:925,275,12,ink,'right');if(openLayout()&&camera>30)text('← WEST',35,275,12,ink);}
 else if(time<8&&mode==='playing')text(T?'Ⅱ PAUSE  ·  MOVES & CONTROLS':'ESC: PAUSE  ·  MOVES & CONTROLS',480,T?250:416,11,'#f7f0cd','center');
 if(actionTime>0)text(action,480,153,12,ink,'center');
 drawCannonPrompt();drawBanner();ctx.restore();
 if(T)overheadMeters();else meters();
 minimap();if(!T)text('TEMP ART / M7',939,530,8,'#a0af99','right');
}
// Whole-block strip map: skyline (gold landmarks, exposed caches pink), hostiles, objective/rival, exits, view window, player.
function minimap(){const mx=X.minimapX,my=X.minimapY,mw=X.minimapW,mh=X.minimapH,k=mw/worldWidth,open=objectiveOpen();
 rect(mx-4,my-4,mw+8,mh+8,'#15262cd0');rect(mx,my+mh-2,mw,2,'#56685d');
 for(const b of buildings){if(b.kind==='tiny')continue;const bx=mx+b.x*k,bw=Math.max(1,b.w*k-.5);if(b.hpNow<=0){rect(bx,my+mh-3,bw,1,'#4a5650');continue;}
  const bh=Math.max(2,b.h/520*(mh-4));rect(bx,my+mh-2-bh,bw,bh,b.landmark?'#f1dc96':b.cache&&b.hpNow<b.hp*.68?'#f6a8d6':'#7f948f');}
 for(const u of military.units)if(u.hp>0)rect(mx+u.x*k,u.y<groundAt(u.x)-60?my+1:my+mh-5,2,2,'#e98a8a');
 if(objective&&!objective.shattered)rect(mx+objective.x*k-2,my+3,4,mh-5,'#f4a1d0');if(rival&&!rival.dead)rect(mx+rival.x*k,my+3,3,mh-5,'#d694bf');
 rect(mx+mw-2,my,2,mh,open?'#c8ed82':'#56685d');if(openLayout())rect(mx,my,2,mh,open?'#c8ed82':'#56685d');
 rect(mx+camera*k,my-2,Math.min(mw,viewW()*k),1,'#e4e7d1');rect(mx+camera*k,my+mh+1,Math.min(mw,viewW()*k),1,'#e4e7d1');rect(mx+(player.x+bodyWidth()/2)*k-2,my+mh-9,4,9,'#f08bbf');
 for(const [a,z] of waterSpans())rect(mx+a*k,my+mh-3,(z-a)*k,3,'#3d7088');for(const sp of spans)if(sp.alive)rect(mx+sp.x0*k,my+mh-6,(sp.x1-sp.x0)*k,2,'#c9c5ab');
 for(const p of pitList())rect(mx+p.x0*k,my+mh-2,Math.max(2,(p.x1-p.x0)*k),2,'#141b1d');
 for(const b of buildings)if(b.role&&b.hpNow>0)rect(mx+b.x*k,my+mh-6,Math.max(3,b.w*k),4,b.role==='substation'?'#8fd4ff':b.role==='armory'?'#c8705a':'#ff9a4a');
 for(const p of roofs)if(!p.dead&&p.b.hpNow>0)rect(mx+(p.b.x+p.b.w/2)*k-1,my+mh-4-Math.max(2,p.b.h/520*(mh-4))-3,3,3,p.kind==='radar'?'#ff5a4a':'#a8d8ee');
 const marks=buildings.filter(b=>b.landmark);if(marks.length)text(`LANDMARKS ${marks.filter(b=>b.hpNow<=0).length}/${marks.length}`,mx-12,my+15,9,'#f1dc96','right');
 if(subs.length){const names=subs.length===2?['W','E']:subs.map((_,i)=>`${i+1}`);text(`POWER ${names.map((n,i)=>`${n} ${power[i]?'ON':'OFF'}`).join(' · ')}`,mx-12,my+27,9,power.every(Boolean)?'#8fd4ff':'#d9b4a8','right');}}
// The meters row (HP, Ultimate, Super, damage penalty) at bar height y: the bottom of the screen, or the touch top bar.
function meters(y=488){
 const bar=(x:number,width:number,value:number,max:number,label:string,color:string)=>{if(x!==24)rect(x,y,width,5,'#263b3c');rect(x,y,width*Math.max(0,Math.min(1,value/max)),5,color);text(label,x,y-7,9,color);};
 rect(24,y,205,5,'#263b3c');if(hpGhost>combat.hp)rect(24,y,205*Math.min(1,hpGhost/B.maxHP),5,'#fff0f6');if(hurtFlash>0&&hurtRed)rect(22,y-2,209,9,'#e8506a55');
 bar(24,205,combat.hp,B.maxHP,`CRYSTAL / HP  ${Math.ceil(combat.hp)} / ${B.maxHP}`,'#f4a1d0');
 for(const threshold of B.up)rect(24+205*threshold/B.maxHP,y-3,1,10,'#fff0df');
 bar(280,190,combat.ultimate,B.ultimateMax,`[U] ${ultimateLabel()}${combat.ultimate>=B.ultimateMax?' · READY':''}`,'#c9ef83');
 bar(520,190,combat.superTime>0?combat.superTime:combat.superCharge,combat.superTime>0?B.superDuration:B.superMax,combat.superTime>0?`SUPER · ${Math.ceil(combat.superTime)}s`:combat.superCharge>=B.superMax?'[I] SUPER · READY':'[I] SUPER · OVERFLOW CRYSTALS','#b4c8fb');
 text(`DAMAGE PENALTY  −${Math.round(combat.penalty)}`,934,y-7,9,'#c5cabb','right');
 if(y===488)overheadMeters();
 mechaHud();}
// The gauges over the kaiju's head (fission charge, flame or acid fuel, the heavy charge).
function overheadMeters(){const top=84+(touchUI()?TOUCH_BAR:0);
 if(isAtomo()&&jet&&jet.phase==='charge'){const x=screenX(player.x+bodyWidth()/2),y=Math.max(top,screenY(player.y)-20),c=jet.charge??0;rect(x-28,y,56,5,'#3a2a36');rect(x-28,y,56*c,5,c>=1?'#ffbedf':'#f291ca');text(c>=1?'FULL':'FISSION',x,y-6,8,'#ffd6ea','center');}
 if((activeKaiju==='Tlézcatl'||isBelial())&&(jet||jetFuel<1)&&!combat.charging){const bel=isBelial(),x=screenX(player.x+bodyWidth()/2),y=Math.max(top,screenY(player.y)-20);rect(x-28,y,56,5,'#293e3c');rect(x-28,y,56*jetFuel,5,jetLocked?(bel?'#5d6a3a':'#8a5a4a'):(bel?'#b8e63a':'#ff9a3c'));text(jetLocked?(bel?'GAGGING':'COOLING'):(bel?'ACID':'FLAME'),x,y-6,8,jetLocked?(bel?'#c3cc9c':'#d9b4a8'):(bel?'#ecffc0':'#ffe2bf'),'center');}
 if(combat.charging){const x=screenX(player.x+bodyWidth()/2),y=Math.max(top,screenY(player.y)-20);rect(x-28,y,56,5,'#293e3c');rect(x-28,y,56*combat.charge/B.maxCharge,5,'#f8a0cc');text(combat.charge>=B.maxCharge?'MAX':'CHARGING',x,y-6,8,'#ffe6f1','center');}
}
// Layer 0: grounded vehicles in the far lane (behind the kaiju's feet). Layer 1: near lane, airborne and carried vehicles.
// The Bull's little plaza: a paved patch round its spot with a chain fence, a plaque and (while it still stands bolted down and the kaiju can lift it) a bobbing gold marker.
function drawBullPlaza(){
 const hx=block.bull!,x0=hx-44-camera,x1=hx+BL.w+44-camera;if(x1<-20||x0>viewW()+20)return;
 const gy=groundAt(hx+BL.w/2),post=(x:number)=>{rect(x-2,gy-17,4,17,'#2a2a2a');rect(x-3,gy-19,6,3,'#c9a24a');};
 rect(x0,gy-3,x1-x0,3,'#d8d1bb');rect(x0,gy-3,x1-x0,1,'#f0ead6');
 for(const n of [0,1,2,3,4])post(x0+(x1-x0)*n/4);
 ctx.strokeStyle='#3a3a3a';ctx.lineWidth=1.5;ctx.beginPath();for(let n=0;n<4;n++){const a=x0+(x1-x0)*n/4,b=x0+(x1-x0)*(n+1)/4;ctx.moveTo(a,gy-14);ctx.quadraticCurveTo((a+b)/2,gy-9,b,gy-14);}ctx.stroke();
 const bull=vehicles.find(o=>o.kind==='bull');
 if(bull&&bull.state==='parked'&&Math.abs(bull.x-hx)<8){rect(hx-camera+BL.w/2-40,gy-BL.h-19,80,12,'#1d2a2d');text('CHARGING BULL',hx-camera+BL.w/2,gy-BL.h-9,9,'#f0dca0','center');
  if(bullCarrier()&&!bull.freed&&Math.abs(player.x-hx)<520){const b=Math.sin(time*5)*3;poly([[hx-camera+BL.w/2-6,gy-BL.h-34+b],[hx-camera+BL.w/2+6,gy-BL.h-34+b],[hx-camera+BL.w/2,gy-BL.h-26+b]],'#f4cc5c');}}}
function drawVehicles(layer:0|1){if(layer===0&&block.bull!==undefined)drawBullPlaza();if(layer===0&&block.pole!==undefined)drawPolePlinth();if(layer===0)for(const k of sinkers){ctx.globalAlpha=Math.max(0,1-k.t/W.wreckSink);drawVehicle(k.v);ctx.globalAlpha=1;}for(const v of vehicles){const front=v.state==='flying'||v.state==='held'||v.lane===1;if(front!==(layer===1))continue;drawVehicle(v);}}
function drawVehicle(v:Vehicle){
 if(v.kind==='tether')return;// drawn with its balloon (drawBalloons)
 const x=v.x-camera;if(x<-90||x>viewW()+90)return;const off=v.state==='held'||upright(v)?0:VC.laneOffset[v.lane],w=v.w,h=v.h;
 if(v.state==='flat'&&v.kind==='building'){rect(x,groundAt(v.x+v.w/2)-7,w,7,'#62625b');for(let j=0;j<w;j+=13)rect(x+j,groundAt(v.x+v.w/2)-8-(j%7),10,8+j%7,'#898879');rect(x+w*.3,groundAt(v.x+v.w/2)-12,w*.25,6,v.color);return;}
 if(v.state==='flat'){rect(x,groundAt(v.x+v.w/2)+off-5,w,5,'#485858');rect(x+3,groundAt(v.x+v.w/2)+off-7,w-8,3,v.color);return;}
 ctx.save();ctx.translate(Math.round(x+w/2),Math.round(v.y+h/2+off));ctx.rotate(v.angle);ctx.scale(v.state==='driving'||v.kind==='carriage'?v.dir:1,v.state==='wreck'?.72:1);
 const L=-w/2,T=-h/2,glass='#b7d1c3',tire='#253839';
 if(v.kind==='lamp'&&v.pole!==undefined){const st=style(),wood=st==='tyo'||st==='hkg'?'#8d918e':'#5b4a3a';if(upright(v)){rect(-3,T,6,h,wood);rect(-16,T+6,32,4,wood);rect(-12,T+14,24,3,wood);for(const k of [-13,0,11])rect(k,T+2,3,5,'#d9dccd');
   if(st==='tyo'||st==='hkg'){rect(4,T+22,9,13,'#5c6463');rect(5,T+23,7,2,'#7b8483');rect(-12,T+40,24,2,wood);}// concrete pole with a pole-top transformer
   if(st==='mex'){rect(-20,T+10,4,3,wood);rect(14,T+18,5,3,wood);ctx.strokeStyle='#222';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-18,T+12);ctx.quadraticCurveTo(-6,T+34,3,T+22);ctx.moveTo(2,T+8);ctx.quadraticCurveTo(10,T+30,16,T+20);ctx.stroke();}// tangled bootleg taps
   if(st==='syd'){rect(3,T+30,16,2,wood);rect(16,T+31,7,4,'#9aa3a8');rect(17,T+35,5,1,'#fff6d0');}}// timber pole with a streetlight bracket
  else{rect(L,-3,w,6,wood);rect(L+w-10,-16,4,32,wood);}}
 else if(v.kind==='lamp'&&v.label==='bull head'){const br='#8a6a42',dk='#2a1d12';poly([[L,0],[L+w*.45,-h*.5],[L+w*.9,-h*.1],[L+w,h*.5],[L+w*.4,h*.5]],dk);poly([[L+2,0],[L+w*.45,-h*.4],[L+w*.86,-h*.05],[L+w*.94,h*.4],[L+w*.4,h*.42]],br);poly([[L+w*.7,-h*.1],[L+w*.86,-h*.9],[L+w*.96,-h*.5],[L+w*.86,0]],'#d9ad5e');poly([[L+w*.3,-h*.3],[L+w*.18,-h*1.1],[L+w*.4,-h*.6]],'#d9ad5e');}
 else if(v.kind==='lamp'&&v.label==='tree'){const trunk='#7a5a3a',leaf=v.color||'#4f7d4a';
  if(upright(v)){rect(-w*.22,T+h*.28,w*.44,h*.72,trunk);for(const [dx,dy] of [[-1,.1],[1,.1],[-.8,-.08],[.8,-.08],[0,-.16]])poly([[0,T+h*.26],[dx*w*1.4,T+h*(.2+dy)],[dx*w*1,T+h*(.34+dy)]],leaf);}
  else{const r=w*.26;rect(L,-h*.4,w*.72,Math.max(5,h*.8),trunk);for(const [dx,dy] of [[0,-1],[0,1],[1,-.6],[1,.6],[1.2,0]])poly([[L+w*.7,0],[L+w*.7+dx*r+w*.1,dy*r],[L+w*.7+dx*r*.5,dy*r*.4]],leaf);}}
 else if(v.kind==='lamp'){const pole='#44575a',glow='#e9d6a2';if(upright(v)){rect(-2,T+1,4,h-1,pole);rect(-12,T,24,5,pole);rect(-9,T+5,18,5,glow);rect(-4,T+h-6,8,6,'#33454a');}
  else{rect(L,-2,w,4,pole);rect(L+w-5,-12,5,24,pole);rect(L+w-10,-9,5,18,glow);rect(L,-4,6,8,'#33454a');}}
 else if(v.kind==='train'){const car=w/3,wreck=v.label==='wreck'||v.state==='wreck';for(let k=0;k<3;k++){const cx=L+k*car;
  rect(cx+2,T,car-4,h,wreck?'#5d6462':v.color);rect(cx+2,T+4,car-4,4,wreck?'#5a2a26':'#7c2f2f');for(let wx=cx+10;wx<cx+car-14;wx+=22)rect(wx,T+11,12,10,wreck?'#2a2e2d':'#f2e6a8');rect(cx+2,T+h-3,car-4,3,'#2c3332');}
  if(wreck&&Math.sin(time*11+v.id)>0)poly([[L+w*.4,T],[L+w*.45,T-12],[L+w*.5,T]],'#ff8a1f');}
 else if(v.kind==='trajinera'){drawTrajinera(v,L,T,w,h);}
 else if(v.kind==='car'){if(v.label==='TAXI'){rect(L+w*.38,T-5,w*.24,5,'#f4ecd0');rect(L+w*.42,T-4,w*.16,2,'#2b2b2b');}rect(L,T+h*.38,w,h*.5,v.color);rect(L+w*.22,T,w*.55,h*.45,v.color);rect(L+w*.27,T+h*.12,w*.18,h*.3,glass);rect(L+w*.53,T+h*.12,w*.18,h*.3,glass);rect(L+w*.12,T+h*.72,w*.18,h*.3,tire);rect(L+w*.72,T+h*.72,w*.18,h*.3,tire);}
 else if(v.kind==='van'){rect(L,T,w*.76,h*.82,v.color);rect(L+w*.7,T+h*.3,w*.3,h*.52,v.color);rect(L+w*.78,T+h*.36,w*.16,h*.22,glass);rect(L+w*.06,T+h*.2,w*.6,h*.08,'#e8e2c8');rect(L+w*.1,T+h*.74,w*.16,h*.26,tire);rect(L+w*.7,T+h*.74,w*.16,h*.26,tire);}
 else if(v.kind==='patrol'||v.kind==='cannon'||v.kind==='walker'||v.kind==='apc'||v.kind==='tank'||v.kind==='artillery'||v.kind==='boat'||v.kind==='gunboat'||v.kind==='destroyer'){ctx.translate(0,T);drawGroundUnit(v.kind,w,h);ctx.translate(0,-T);}
 else if(v.kind==='tram'){rect(L,T+h*.12,w,h*.72,'#e8dfc4');rect(L,T+h*.5,w,h*.14,'#b9402f');rect(L,T+h*.12,w,h*.08,'#2f5a8a');for(let k=0;k<7;k++)rect(L+5+k*(w-10)/7,T+h*.24,(w-10)/7-3,h*.24,glass);
  rect(L+w*.46,T-5,w*.08,6,'#2b2b2b');rect(L+w*.4,T-6,w*.2,2,'#2b2b2b');for(const k of [.04,.44,.84])rect(L+w*k,T+h*.78,w*.12,h*.22,tire);}
 else if(v.kind==='cablecar'){rect(L,T+h*.7,w,h*.3,'#5a2a22');rect(L,T+h*.1,w,h*.08,'#8a2f2a');for(let k=0;k<5;k++)rect(L+3+k*(w-6)/5,T+h*.18,3,h*.52,'#8a2f2a');rect(L+w*.28,T+h*.18,w*.44,h*.22,'#e8dfc4');rect(L+w*.08,T+h*.5,w*.84,h*.2,'#6a4a30');
  rect(L+w*.5-1,T-7,2,8,'#2b2b2b');rect(L+w*.12,T+h*.84,w*.14,h*.16,tire);rect(L+w*.74,T+h*.84,w*.14,h*.16,tire);ctx.fillStyle='#c9a441';ctx.beginPath();ctx.arc(L+w*.9,T+h*.1,3,0,Math.PI*2);ctx.fill();}
 else if(v.kind==='firetruck'){rect(L,T+h*.25,w,h*.6,'#c0392b');rect(L+w*.68,T+h*.05,w*.3,h*.5,'#c0392b');rect(L+w*.74,T+h*.12,w*.2,h*.22,glass);rect(L,T+h*.5,w*.7,h*.08,'#e8dfc4');
  rect(L+w*.05,T+h*.12,w*.55,4,'#b0b4b6');for(let k=0;k<6;k++)rect(L+w*.07+k*w*.09,T+h*.12,2,h*.14,'#b0b4b6');rect(L+w*.78,T,w*.12,4,Math.sin(time*9)>0?'#ff5a4a':'#4a7ae0');for(const k of [.1,.5,.8])rect(L+w*k,T+h*.76,w*.12,h*.24,tire);}
 else if(v.kind==='rack'){rect(L,T+h*.45,w,h*.55,'#7a5a3a');for(let k=0;k<4;k++)rect(L+3+k*(w-6)/4,T,5,h*.8,'#9aa0a4');rect(L,T+h*.45,w,2,'#a07c52');}
 else if(v.kind==='stand'){rect(L,T+h*.22,w,h*.78,v.color);rect(L-2,T+h*.1,w+4,h*.14,'#e8e2c8');for(let k=0;k<4;k++)rect(L-2+k*(w+4)/4,T+h*.1,(w+4)/8,h*.14,'#c4634f');rect(L+4,T+h*.34,w-8,h*.22,'#263e46');rect(L+6,T+h*.37,5,h*.16,'#e6c35c');rect(L+13,T+h*.37,5,h*.16,'#86b7c4');rect(L+20,T+h*.37,5,h*.16,'#e08a8a');}
 else if(v.kind==='building'&&v.chunk){// the sheared top of a shaped landmark: the full monument drawn so its top lines up with the chunk, clipped to the chunk
  ctx.save();ctx.beginPath();ctx.rect(L-14,T-260,w+28,h+260);ctx.clip();ctx.translate(0,h/2-C.ground);
  drawStructure({x:0,w,h:v.chunk.H,base:C.ground+v.chunk.cut,color:v.color,label:'',landmark:true,shape:v.chunk.shape,cache:false,hpNow:1,hp:1,holes:[],floors:[],floorMax:0} as unknown as typeof buildings[number],L,v.chunk.H);ctx.restore();}
 else if(v.kind==='building'){ctx.translate(0,h/2-C.ground);drawStructure({x:0,w,h,base:C.ground,color:v.color,label:v.label,landmark:false,cache:false,hpNow:1,hp:1,holes:[],floors:[],floorMax:0} as unknown as typeof buildings[number],L,h);ctx.translate(0,C.ground-h/2);}
 else if(v.kind==='wheel'){// The Ferris wheel: a rim, spokes, a hub and gondolas that swing level as it turns (v.angle is the wheel's turn).
  const R=w/2-3,gond=['#d9822b','#3a6ea5','#b9402f','#4f9a62','#d4b13a','#8a5fa0'];ctx.strokeStyle='#cfd2c8';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R*.62,0,Math.PI*2);ctx.stroke();
  ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R);}ctx.stroke();
  for(let k=0;k<12;k++){const a=k*Math.PI/6,gx=Math.cos(a)*R,gy=Math.sin(a)*R;ctx.save();ctx.translate(gx,gy);ctx.rotate(-v.angle);rect(-9,0,18,14,gond[k%gond.length]);rect(-9,0,18,3,'#2b2b2b');rect(-1,-4,2,4,'#2b2b2b');ctx.restore();}
  ctx.fillStyle='#8d8f86';ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e9d6a2';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();}
 else if(v.kind==='coaster'){// The coaster train: three low open cars nose to tail, riders with their arms up.
  const car=w/3;for(let k=0;k<3;k++){const cx=L+k*car;rect(cx+2,T+h*.3,car-4,h*.7,k===0?'#b9402f':'#d9822b');rect(cx+2,T+h*.3,car-4,3,'#f2e6a8');for(const px of [.22,.62]){rect(cx+car*px,T,6,h*.34,'#e6c9a8');rect(cx+car*px-2,T-4,2,6,'#e6c9a8');rect(cx+car*px+6,T-4,2,6,'#e6c9a8');}rect(cx+5,T+h*.88,6,h*.14,tire);rect(cx+car-11,T+h*.88,6,h*.14,tire);}}
 else if(v.kind==='stone'){// The Sun Stone: the carved calendar disc, rings of day signs round a central face (it turns as it rolls).
  const r=w/2;ctx.fillStyle='#3d3226';ctx.beginPath();ctx.arc(0,0,r+1.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b49b6e';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#9a8358';ctx.beginPath();ctx.arc(0,0,r*.84,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c4ad7d';ctx.beginPath();ctx.arc(0,0,r*.7,0,Math.PI*2);ctx.fill();
  for(let k=0;k<20;k++){const a=k*Math.PI/10;ctx.save();ctx.rotate(a);rect(-2,-r*.82,4,r*.12,'#6e5c3a');ctx.restore();}
  for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.save();ctx.rotate(a);poly([[-3,-r*.68],[3,-r*.68],[0,-r*.96]],'#8a7449');ctx.restore();}
  ctx.fillStyle='#8a7449';ctx.beginPath();ctx.arc(0,0,r*.34,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9c593';ctx.beginPath();ctx.arc(0,0,r*.26,0,Math.PI*2);ctx.fill();rect(-r*.12,-r*.1,r*.08,r*.08,'#3d3226');rect(r*.04,-r*.1,r*.08,r*.08,'#3d3226');rect(-r*.08,r*.06,r*.16,r*.1,'#b9402f');}
 else if(v.kind==='ball'){drawBallSphere(0,0,w/2,time,(v.hp??NYC2.ballHp)/NYC2.ballHp,true);}
 else if(v.kind==='carriage'){const run=v.state==='rolling'?Math.sin(time*18+v.id)*3:0,hc='#6b4528',bk='#26242a';
  rect(L+w*.04,T+h*.34,w*.5,h*.34,bk);poly([[L+w*.04,T+h*.34],[L+w*.1,T+h*.06],[L+w*.38,T+h*.06],[L+w*.54,T+h*.34]],'#34303a');rect(L+w*.04,T+h*.62,w*.5,3,'#c9a24a');rect(L+w*.16,T+h*.14,w*.16,h*.18,glass);
  for(const wx of [.14,.44]){ctx.strokeStyle='#d8cfae';ctx.lineWidth=2;ctx.beginPath();ctx.arc(L+w*wx,T+h*.82,h*.17,0,Math.PI*2);ctx.stroke();rect(L+w*wx-h*.17,T+h*.82-1,h*.34,2,'#d8cfae');}
  rect(L+w*.54,T+h*.5,w*.16,2,'#5a4a34');ctx.fillStyle=hc;ctx.beginPath();ctx.ellipse(L+w*.78,T+h*.42,w*.15,h*.2,0,0,Math.PI*2);ctx.fill();
  poly([[L+w*.88,T+h*.32],[L+w*.95,T+h*.1],[L+w*1,T+h*.16],[L+w*.97,T+h*.3],[L+w*.94,T+h*.44]],hc);poly([[L+w*.88,T+h*.3],[L+w*.9,T+h*.1],[L+w*.94,T+h*.1]],'#2a1a10');
  for(const k of [.68,.74,.84,.9])rect(L+w*k+(k>.8?run:-run),T+h*.56,3,h*.34,hc);poly([[L+w*.64,T+h*.32],[L+w*.55,T+h*.5],[L+w*.6,T+h*.54],[L+w*.66,T+h*.42]],'#2a1a10');}
 else if(v.kind==='pole'){// The Bandera Monumental's mast: a long steel pole. Standing: a gold ball on top and the huge flag streaming from it; carried, the flag trails from the tip.
  const mast='#d9d6c8',shade='#9a9a90',wave=(i:number,n:number)=>Math.sin(time*3+i*.9)*5*(i/n);
  if(upright(v)){rect(L,T,w,h,mast);rect(L+w*.6,T,w*.4,h,shade);ctx.fillStyle='#e6c25a';ctx.beginPath();ctx.arc(0,T-3,w*.7,0,Math.PI*2);ctx.fill();
   const fw=Math.round(h*.38),fh=Math.round(h*.24);for(let k=0;k<3;k++){const c=['#2f7a4a','#f1ece0','#b9402f'][k];for(let i=0;i<12;i++){const x0=w/2+i*fw/12,x1=w/2+(i+1)*fw/12;poly([[x0,T+6+k*fh/3+wave(i,12)],[x1,T+6+k*fh/3+wave(i+1,12)],[x1,T+6+(k+1)*fh/3+wave(i+1,12)],[x0,T+6+(k+1)*fh/3+wave(i,12)]],c);}}}
  else{rect(L,T,w,h,mast);rect(L,T+h*.6,w,h*.4,shade);ctx.fillStyle='#e6c25a';ctx.beginPath();ctx.arc(L+w+2,0,h*.8,0,Math.PI*2);ctx.fill();const fw=h*5,fh=h*3.2;for(let k=0;k<3;k++){const c=['#2f7a4a','#f1ece0','#b9402f'][k];poly([[L+w*.05,T-fh+k*fh/3],[L+w*.05+fw*.55,T-fh+k*fh/3+wave(5,12)+3],[L+w*.05+fw*.55,T-fh+(k+1)*fh/3+wave(5,12)+3],[L+w*.05,T-fh+(k+1)*fh/3]],c);}}}
 else if(v.kind==='bull'){// The Charging Bull: bright bronze with a dark outline, head down and horns forward, on a stone plinth (forward = +x).
  const r=(v.hp??BL.hp)/BL.hp,bronze='#6b4f2f',hi='#d9ad5e',dark='#2a1d12',stone='#bdb7a4';
  rect(L-5,T+h*.8,w+10,h*.2,dark);rect(L-4,T+h*.82,w+8,h*.18,stone);rect(L-4,T+h*.82,w+8,2,'#e2dcc8');rect(L-4,T+h*.9,w+8,1,'#8d8878');
  ctx.fillStyle=dark;ctx.beginPath();ctx.ellipse(-w*.1,T+h*.46,w*.38+1.5,h*.3+1.5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=bronze;ctx.beginPath();ctx.ellipse(-w*.1,T+h*.46,w*.38,h*.3,0,0,Math.PI*2);ctx.fill();
  poly([[w*.17,T+h*.28],[w*.47,T+h*.33],[w*.51,T+h*.62],[w*.3,T+h*.68],[w*.19,T+h*.52]],dark);poly([[w*.18,T+h*.3],[w*.46,T+h*.34],[w*.5,T+h*.6],[w*.3,T+h*.66],[w*.2,T+h*.52]],bronze);
  if(r>=BL.hornAt)poly([[w*.34,T+h*.34],[w*.46,T+h*.1],[w*.53,T+h*.17],[w*.44,T+h*.38]],hi);else poly([[w*.34,T+h*.34],[w*.4,T+h*.26],[w*.44,T+h*.38]],hi);
  poly([[w*.2,T+h*.28],[w*.14,T+h*.08],[w*.23,T+h*.13],[w*.28,T+h*.3]],hi);
  for(const lx of [-.34,-.2,.04,.18]){rect(w*lx-4,T+h*.6,8,h*.24,dark);rect(w*lx-3,T+h*.62,6,h*.22,bronze);}rect(-w*.5,T+h*.36,w*.13,4,bronze);ctx.fillStyle=hi;ctx.fillRect(-w*.18,T+h*.24,w*.34,3);ctx.fillRect(-w*.3,T+h*.34,w*.12,2);
  // Damage: a dent in the flank, then cracks, then a horn gone.
  if(r<BL.dentAt){ctx.fillStyle=dark;ctx.beginPath();ctx.ellipse(-w*.15,T+h*.42,w*.1,h*.09,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a6a42';ctx.fillRect(-w*.2,T+h*.38,w*.08,2);}
  if(r<BL.crackAt){ctx.strokeStyle='#f3dca0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-w*.3,T+h*.3);ctx.lineTo(-w*.22,T+h*.45);ctx.lineTo(-w*.28,T+h*.55);ctx.moveTo(w*.05,T+h*.34);ctx.lineTo(w*.12,T+h*.46);ctx.lineTo(w*.06,T+h*.58);ctx.stroke();}}
 else if(v.kind==='barrier'){rect(L,T+h*.12,w,h*.88,'#8d8f86');rect(L-2,T,w+4,h*.14,'#a5a69c');for(let k=0;k<3;k++)rect(L+3+k*w/3,T+h*.4,w/6,h*.2,'#d9b45a');}
 else{rect(L,T,w,h*.84,v.color);rect(L,T+h*.56,w,h*.08,'#e8e2c8');for(let k=0;k<5;k++)rect(L+4+k*(w-8)/5,T+h*.14,(w-8)/5-3,h*.3,glass);rect(L+w*.1,T+h*.76,w*.12,h*.24,tire);rect(L+w*.76,T+h*.76,w*.12,h*.24,tire);if(v.label==='TROLLEY'){rect(L+w*.3,T-16,2,16,'#2b2b2b');rect(L+w*.6,T-16,2,16,'#2b2b2b');}}
 if(v.state==='wreck'){ctx.globalAlpha=.38;rect(L,T,w,h,'#1c2629');ctx.globalAlpha=1;rect(L+w*.35,T+h*.1,3,h*.6,'#2b3538');}
 ctx.restore();
 if(v.burn&&v.burn>0&&v.state!=='flat'&&v.state!=='held'){const f=Math.sin(time*19+v.id)>0,k=Math.min(1,v.burn/2),cy=v.state==='flying'?v.y+h*.3:v.y+(v.state==='wreck'?h*.3:0)+off;ctx.globalAlpha=k;poly([[x+w*.2,cy+h*.4],[x+w*.3,cy-8-(f?6:0)],[x+w*.45,cy],[x+w*.55,cy-14+(f?5:0)],[x+w*.7,cy-2],[x+w*.8,cy+h*.4]],f?'#ff8a1f':'#ff6a1a');poly([[x+w*.38,cy+h*.3],[x+w*.5,cy-6-(f?0:4)],[x+w*.62,cy+h*.3]],'#ffd34d');ctx.globalAlpha=1;for(let n=0;n<3;n++)rect(x+w*.5+Math.sin(time*3+n+v.id)*4,cy-14-n*11-(time*11+v.id)%11,5+n*3,6,n?'#6d7970':'#4f5552');}
 if(v.state==='wreck'&&v.rewarded&&v.kind!=='lamp')for(let n=0;n<2;n++)rect(x+w*.5+Math.sin(time*3+n+v.id)*3,v.y-6-n*9-(time*9+v.id)%9,4+n*2,5,'#6d7970');
}
// A civilian on the troops' 7x14 grid, scaled to civilianW x civilianH: hair, skin, shirt, trousers and legs vary by variant.
// Panicked ones run away from the kaiju with their arms up; calm ones idle with a slight bob.
const CIV_SKIN=['#e7b691','#a87562','#d2b28c'],CIV_SHIRT=['#d1cb9d','#9c7884','#71a7a9'],CIV_PANTS=['#4e5b6d','#5d4b3f','#3f4f4a'],CIV_HAIR=['#3a2b22','#1f2326','#8a6a3a'];
function drawCivilian(c:{x:number,variant:number,panicked:boolean},x:number){
 const v=c.variant,run=c.panicked,dir=run?(c.x<player.x+bodyWidth()/2?-1:1):1,step=run?Math.sin(time*18+c.x):0,bob=run?0:Math.sin(time*3+c.x)*.3;
 ctx.save();ctx.translate(Math.round(x+M.civilianW/2),Math.round(groundAt(c.x)-M.civilianH));ctx.scale(dir*M.civilianW/7,M.civilianH/14);ctx.translate(0,bob);
 rect(-2,0,4,4,CIV_SKIN[v]);rect(-2,-1,4,2,CIV_HAIR[v]);if(v===2)rect(-3,0,1,3,CIV_HAIR[v]);
 if(block.catrinas){rect(-2,0,4,4,'#f2ead8');rect(-2,1,1,1,'#2b2118');rect(1,1,1,1,'#2b2118');rect(-1,3,2,1,'#2b2118');rect(-3,-2,6,2,['#d94b8a','#e5a82a','#7b3f9e'][v]);}// Reforma's crowd wears catrina makeup
 rect(-3,4,6,5,CIV_SHIRT[v]);rect(-3,9,6,2,CIV_PANTS[v]);
 if(run){rect(-4,1,1,4,CIV_SHIRT[v]);rect(3,1,1,4,CIV_SHIRT[v]);rect(-4,0,1,1,CIV_SKIN[v]);rect(3,0,1,1,CIV_SKIN[v]);}
 else{rect(-4,4,1,4,CIV_SHIRT[v]);rect(3,4,1,4,CIV_SHIRT[v]);}
 rect(-3+step,11,2,3,CIV_PANTS[v]);rect(1-step,11,2,3,CIV_PANTS[v]);rect(-3+step,13,2,1,'#2b3d40');rect(1-step,13,2,1,'#2b3d40');
 ctx.restore();}
function drawPopulation(){
 for(const c of population.civilians){if(c.escaped)continue;const x=c.x-camera;if(x<-20||x>viewW()+20)continue;
 if(c.squashed){const w=M.civilianW*1.3;rect(x-w*.15,groundAt(c.x)-2,w,2,'#7a2a2a');rect(x+w*.2,groundAt(c.x)-3,w*.35,1,'#646d5c');continue;}
 drawCivilian(c,x);}
}
// Ground unit body, drawn from its top-centre (shared by live units and carried/thrown props).
function drawGroundUnit(type:string,w:number,h:number,u?:Unit){
 if(type==='boat'){drawBoat(w,h);return;}
 if(type==='walker'){drawWalker(u??null,w,h);return;}
 if(type==='gunboat'||type==='destroyer'){drawWarship(type,w,h);return;}
 if(type==='cannon'){ // a CRS water-cannon truck: white-and-blue box body, cab forward, a turret nozzle on the roof
  rect(-w/2,h-8,w,8,'#2d403e');rect(-w/2+2,10,w*.68,h-15,'#e7ebee');rect(w*.2,14,w*.28,h-19,'#e7ebee');rect(w*.24,16,w*.18,7,'#8fb3c9');rect(-w/2+2,h-13,w-4,3,'#2a4a7a');
  rect(-w*.12,4,12,7,'#c9cfd3');rect(-w*.06,5,w*.42,3,'#5d6c78');rect(w*.12,0,6,3,Math.sin(time*10)>0?'#e98a8a':'#a4c9ef');
  for(let j=-w/2+4;j<w/2;j+=12)rect(j,h-6,7,5,'#1a1a1a');return;}
 const color=type==='patrol'?'#557288':type==='apc'?'#7b8c61':'#65795b';
 rect(-w/2,h-8,w,8,'#2d403e');rect(-w/2+2,8,w-4,h-13,color);rect(-w*.25,2,w*.5,12,color);
 if(type==='patrol'){rect(-7,3,11,6,'#b0c6b1');rect(-3,-1,5,3,Math.sin(time*10)>0?'#e98a8a':'#a4c9ef');}
 else {rect(-3,0,17,6,'#80916d');rect(5,1,type==='artillery'?31:24,4,'#364f44');}
 if(type==='emplacement'){rect(-7,8,14,14,'#52644c');rect(-17,19,34,4,'#3a4e40');}
 for(let j=-w/2+4;j<w/2;j+=10)rect(j,h-6,6,4,'#5d6c58');
}
// Police boat, from its top-centre, bow toward +x: a white hull with a blue and red stripe, a cabin with a light bar, a bow gun. It
// bobs on the water; the bottom third sits under the surface (and the front water).
function drawBoat(w:number,h:number){const bob=Math.round(Math.sin(time*3.2+w)*1.2);ctx.translate(0,bob);
 poly([[-w/2,h*.42],[w/2,h*.42],[w*.34,h],[-w/2+3,h]],'#e6eaec');rect(-w/2+2,h*.58,w*.84,3,'#2d4a73');rect(-w/2+3,h*.7,w*.66,2,'#c23b3b');
 rect(-w*.34,h*.06,w*.4,h*.38,'#d3dade');rect(-w*.3,h*.13,w*.32,h*.14,'#8fb3c9');rect(-w*.3,h*.06,w*.32,1,'#2d4a73');
 rect(-w*.22,-2,w*.16,3,Math.sin(time*10)>0?'#e98a8a':'#a4c9ef');rect(-w*.32,-h*.4,1,h*.46,'#33454a');rect(w*.16,h*.3,w*.17,2,'#364f44');rect(w*.1,h*.26,4,4,'#4d5a5c');
 ctx.translate(0,-bob);}
// Layer 0: far-lane vehicles, troops, aircraft and fire (behind the kaiju). Layer 1: near-lane vehicles, in front like traffic.
function circle(x:number,y:number,r:number,color:string){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,Math.max(1,r),0,Math.PI*2);ctx.fill();}
function drawDecals(){for(const d of decals){const x=d.x-camera;if(x>viewW()+40||x+d.w<-40)continue;ctx.globalAlpha=Math.min(1,d.life/2)*(d.kind==='scorch'?.55:.8);
 if(d.kind==='scorch'){ctx.fillStyle='#1d1714';ctx.beginPath();ctx.ellipse(x+d.w/2,groundAt(d.x+d.w/2)+1,d.w/2,4,0,0,Math.PI*2);ctx.fill();}else{rect(x,groundAt(d.x+d.w/2)-1,d.w,2,'#7a2a2a');rect(x+d.w*.3,groundAt(d.x+d.w/2)-2,d.w*.3,1,'#9b3b3b');}ctx.globalAlpha=1;}}
// Fireballs: a white-hot core, an orange ball that swells and fades, then a grey smoke puff rising off it.
function drawFireballs(){for(const f of fireballs){const t=1-f.life/f.max,x=f.x-camera,r=f.r*(.45+.75*Math.sqrt(t));
 if(t>.35){ctx.globalAlpha=Math.max(0,.55*(1-t));circle(x,f.y-t*28,r*1.05,'#4f5552');}
 ctx.globalAlpha=Math.max(0,1-t*1.15);circle(x,f.y,r,f.big?'#ff6a1a':'#ff8a2a');
 for(let k=0;k<5;k++){const a=f.x*.37+k*1.26,rr=r*(.42+.12*(k%3));circle(x+Math.cos(a)*r*.62,f.y+Math.sin(a)*r*.5-t*10,rr,k%2?'#ff7a22':'#e8401a');}
 circle(x+r*.15,f.y-r*.15,r*.68,'#ffc35a');if(t<.3)circle(x,f.y,r*.42*(1-t/.3),'#fff6d8');
 if(t<.18){ctx.globalAlpha=(1-t/.18)*.7;ctx.strokeStyle='#fff0c9';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,f.y,r*1.6+t*240,0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=1;}}
// Scorch marks and embers on the kaiju where explosions hit it.
function drawBodyMarks(){const cx=player.x+bodyWidth()/2-camera;for(const b of bodyMarks){const x=cx+b.dx*player.face,y=player.y+b.dy;ctx.globalAlpha=Math.min(1,b.life/1.5)*.7;rect(x-4,y-3,8,6,'#2a1c1a');rect(x-2,y-5,5,3,'#3a2622');if(b.life>2&&Math.sin(time*25+b.dx)>0)rect(x-1,y-1,2,2,'#ffb35c');ctx.globalAlpha=1;}}
// Telegraphs: the tank's aim line, the gunship's rocket lock, the jet's strafing strip, the spotter's call ring round the kaiju.
function drawTelegraphs(){
 // Each mark is stroked twice, dark under bright, so it reads over any building or the kaiju itself.
 const stroke=(w:number,col:string,draw:()=>void)=>{ctx.strokeStyle='#2a0d0d';ctx.lineWidth=w+2;ctx.beginPath();draw();ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();draw();ctx.stroke();};
 for(const u of military.units){if(u.hp<=0||u.windup<=0)continue;const p=1-u.windup/Math.max(.01,u.windTotal),locked=u.windup<=MF.lockAt,blink=locked&&Math.sin(time*50)>0,ax=u.aimX-camera,ay=u.aimY;
  const col=locked?(blink?'#fff0c9':'#ff3b2b'):'#ff8a5a';ctx.globalAlpha=.6+.4*p;
  if(u.pending==='shell'){const lane=roadLane(u),ox=u.x+u.w/2+u.face*u.w*.5-camera,oy=u.y+8+(lane===null?0:VC.laneOffset[lane]);ctx.setLineDash?.(locked?[]:[7,5]);stroke(locked?3:2,col,()=>{ctx.moveTo(ox,oy);ctx.lineTo(ax,ay);});ctx.setLineDash?.([]);
   stroke(2,col,()=>{ctx.arc(ax,ay,9,0,Math.PI*2);});rect(ax-12,ay-1,24,2,col);rect(ax-1,ay-12,2,24,col);}
  else if(u.pending==='rockets'){const r=10+40*(1-p);stroke(3,col,()=>{ctx.arc(ax,ay,r,0,Math.PI*2);});for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])rect(ax+dx*(r+3)-(dy?1.5:5),ay+dy*(r+3)-(dx?1.5:5),dy?3:10,dx?3:10,col);
   if(locked)text('LOCK',ax,ay-r-8,10,col,'center');ctx.setLineDash?.([4,6]);stroke(1,col,()=>{ctx.moveTo(u.x+u.w/2-camera,u.y+u.h);ctx.lineTo(ax,ay);});ctx.setLineDash?.([]);}
  else if(u.pending==='strafe'){for(let k=-5;k<=5;k++){rect(ax+k*12-4,groundAt(u.aimX)-5,8,5,'#2a0d0d');rect(ax+k*12-3,groundAt(u.aimX)-4,6,3,col);}text('!',ax,groundAt(u.aimX)-14,15,col,'center');}
  ctx.globalAlpha=1;}
 for(const u of military.units)if(u.hp>0&&u.spotter&&u.call>MF.spotterSeconds*.5){const p=(u.call-MF.spotterSeconds*.5)/(MF.spotterSeconds*.5),cx=player.x+bodyWidth()/2-camera,col=Math.sin(time*(8+p*20))>0?'#ff3b2b':'#ffb35c';
  ctx.globalAlpha=.5+.5*p;stroke(2,col,()=>{ctx.ellipse(cx,groundAt(player.x+bodyWidth()/2)-2,MF.strikeRadius*(1.4-p*.4),7,0,0,Math.PI*2);});
  ctx.setLineDash?.([3,5]);stroke(1,col,()=>{ctx.moveTo(u.x+u.w/2-camera,u.y-8);ctx.lineTo(cx,groundAt(player.x+bodyWidth()/2)-4);});ctx.setLineDash?.([]);ctx.globalAlpha=1;}
}
// Edge arrows for hostiles about to come into view (aircraft red, ground amber), so waves are seen before they arrive.
function drawIncoming(){const vw=viewW();for(const u of military.units){if(u.hp<=0)continue;const sx=u.x-camera,air=UNITS[u.type].air;
 const left=sx+u.w<0&&sx>-700,right=sx>vw&&sx<vw+700;if(!left&&!right)continue;const heading=air&&(u.type==='jet'||u.type==='bomber')?u.pass:u.face;if(left&&heading<0||right&&heading>0)continue;
 const ex=left?10:vw-10,d=left?-1:1,y=Math.max(150,Math.min(C.ground-10,u.y+u.h/2)),col=air?'#ff5a4a':'#f3c06a',pulse=Math.sin(time*10)>0?1:.6;ctx.globalAlpha=pulse;poly([[ex+d*8,y],[ex-d*4,y-8],[ex-d*4,y+8]],col);ctx.globalAlpha=1;}}
function drawBanner(){if(!banner)return;const a=Math.min(1,banner.life/.4,(2.4-banner.life)/.2+.2),slide=Math.max(0,(banner.life-2.1))*600*(banner.side||0);ctx.globalAlpha=Math.max(0,a);
 rect(0,172,960,26,'#15262cdd');rect(0,172,960,2,'#e8506a');rect(0,196,960,2,'#e8506a');const label=banner.side<0?`◀ ${banner.label}`:banner.side>0?`${banner.label} ▶`:banner.label;text(label,480+slide,190,14,'#ffd9c9','center');ctx.globalAlpha=1;}
// In a police level (Act 1) helicopters are police air and soldiers are SWAT; the Guard keep their olive.
const swat=(u:object)=>!!block.police&&!guardUnits.has(u);
// In a hazmat level (Alcatraz) every soldier wears a yellow suit and visor.
const hazmat=(u:{type:string})=>!!block.hazmat&&u.type==='soldier';
function drawMilitary(layer:0|1){
 const front=(lane:0|1|null)=>lane===1;
 for(const wreck of military.wrecks){const x=wreck.x-camera;if(x<-100||x>viewW()+40||front(wreck.lane)!==(layer===1))continue;
  if(wreck.air){ctx.save();ctx.translate(x+wreck.w/2,wreck.y+wreck.h/2);ctx.rotate(wreck.angle);poly([[-wreck.w/2,0],[-wreck.w*.2,-wreck.h*.45],[wreck.w*.4,-wreck.h*.3],[wreck.w/2,wreck.h*.2],[-wreck.w*.3,wreck.h*.45]],'#2f3a37');rect(-wreck.w*.3,-3,wreck.w*.5,5,'#4c5a55');
   if(wreck.falling){const f=Math.sin(time*40)>0;poly([[-8,-4],[-wreck.w*.6,-10-(f?6:0)],[-wreck.w*.4,2],[-wreck.w*.7,10],[-6,6]],f?'#ff8a1f':'#ffcf73');}ctx.restore();
   const n=wreck.falling?4:3;for(let j=0;j<n;j++)rect(x+wreck.w*.5-(wreck.falling?j*wreck.vx*.04:0)+Math.sin(time*3+j)*4,wreck.y-8-j*12-(time*12%12),7+j*3,8,j===0&&wreck.falling?'#5e6460':'#718077');
   if(!wreck.falling){const f=Math.sin(time*17+wreck.x)>0;poly([[x+wreck.w*.3,groundAt(wreck.x+wreck.w/2)],[x+wreck.w*.4,groundAt(wreck.x+wreck.w/2)-12-(f?5:0)],[x+wreck.w*.55,groundAt(wreck.x+wreck.w/2)-6],[x+wreck.w*.65,groundAt(wreck.x+wreck.w/2)-15+(f?4:0)],[x+wreck.w*.75,groundAt(wreck.x+wreck.w/2)]],'#ff8a1f');}
   continue;}
  ctx.save();ctx.translate(0,wreck.lane===null?0:VC.laneOffset[wreck.lane]);rect(x,wreck.y+wreck.h*.65,wreck.w,wreck.h*.35,'#3c4945');rect(x+8,wreck.y+wreck.h*.5,wreck.w*.6,6,'#677165');for(let j=0;j<3;j++)rect(x+wreck.w*.5+Math.sin(time+j)*4,wreck.y-8-j*12-(time*12%12),7+j*3,8,'#718077');ctx.restore();}
 for(const u of military.units){const lane=roadLane(u);if(u.hp<=0||u.x+u.w<camera-100||u.x>camera+viewW()+100||front(lane)!==(layer===1))continue;const x=u.x-camera,y=u.y+(lane===null?0:VC.laneOffset[lane]),d=UNITS[u.type];
 ctx.save();ctx.translate(Math.round(x+u.w/2),Math.round(y));ctx.scale(u.face,1);if(u.flash>0)ctx.filter='brightness(0) invert(1)';
 if(u.type==='police'||u.type==='soldier'){ctx.scale(u.w/7,u.h/14);
 if(u.spotter){rect(-3,-7,1,7,'#2b3d40');rect(-4,-9,3,3,(u.call>MF.spotterSeconds*.5?Math.sin(time*30)>0:Math.sin(time*6)>0)?'#ff5a4a':'#5a2a2a');}
 if(block.garde){// Versailles: the mounted Garde Républicaine. A bay horse under a rider in the dark tunic with white cross-belts, the silver helmet's red plume streaming back.
  rect(-8,6,2,4,'#3a2618');rect(-6,6,12,4,'#6b4a2f');rect(5,3,3,4,'#6b4a2f');rect(6,2,4,2,'#5a3d26');for(const lx of [-5,-2.5,2,4.5])rect(lx,10,1.5,4,'#3a2618');
  rect(-2,1,4,5,'#1f2a44');rect(-2,2,4,1,'#f2ede0');rect(-1,1,1,5,'#f2ede0');rect(1,0,1.6,1.6,'#d7b08c');rect(-2,-2,4,3,'#c9ced2');rect(-3,-5,2,4,'#b81d24');rect(-5,-4,2,2,'#b81d24');rect(2,1,5,1,'#c9ced2');
 }else{rect(-2,0,5,4,'#d7b08c');rect(-3,4,6,6,u.type==='police'?'#445b76':hazmat(u)?'#e3c32e':swat(u)?'#252d3a':'#647653');rect(-4,-1,7,2,u.type==='police'?'#36516d':hazmat(u)?'#c9a91f':swat(u)?'#1b212b':'#667354');if(hazmat(u)){rect(-2,0,5,3,'#2f4a52');rect(-1,1,2,1,'#9fd6e0');rect(-5,5,2,5,'#c9a91f');}rect(2,5,7,2,'#263d3d');rect(-3,10,2,4,'#2b3d40');rect(1,10,2,4,'#2b3d40');}
 }else if(u.type==='helicopter'){
 poly([[-23,6],[-9,1],[15,1],[25,10],[17,18],[-9,18],[-20,12]],swat(u)?'#3f5a7a':'#596e60');if(swat(u)){rect(-10,8,22,3,'#e8eef2');rect(-3,-8,7,3,Math.sin(time*9)>0?'#e8401a':'#3a7ae0');}rect(-32,7,20,3,'#566d60');rect(-34,0,4,12,'#627968');rect(-6,18,26,2,'#2d4141');rect(0,-5,3,7,'#394d49');rect(-32,-6,65,2,'#374b47');rect(13,4,10,7,'#b2c6a9');
 }else if(u.type==='jet'||u.type==='bomber'){
 poly([[-u.w/2,8],[-10,4],[u.w/2,8],[10,13],[-u.w/2+4,14]],u.type==='jet'?'#73877f':'#5d7160');poly([[-15,8],[-22,-5],[9,8],[-20,24]],'#4d6560');rect(15,5,8,3,'#c4d1b8');
 }else{
 drawGroundUnit(u.type,u.w,u.h,u);
 }
 ctx.restore();
 if(u.hp<u.maxHP*.6){for(let j=0;j<2;j++)rect(x+u.w/2+Math.sin(time*4+j)*3,y-j*11-6-(time*10%10),5+j*3,6,'#6d7970');}
 if(u.stun>0)for(let j=0;j<3;j++){const t=time*7+j*2.1;rect(x+u.w/2+Math.cos(t)*(u.w*.35+4)-2,y-8+Math.sin(t)*3-2,4,4,'#f7e27a');}
 }
 if(layer===1)return;
 for(const p of military.projectiles){if(p.dead||p.salvo)continue;const x=p.x-camera,y=p.y;
 // A walker's rocket fist: a steel fist with a flame behind it.
 if(p.fist){const d=Math.sign(p.vx)||1;rect(x-7,y-6,14,12,'#7d90a3');rect(x+d*4-2,y-5,4,10,'#4b5a68');rect(x-d*13-4,y-3,8,6,Math.sin(time*50)>0?'#ffb13b':'#ff6a1a');continue;}
 if(p.weapon==='bomb'||p.weapon==='artillery'){
 const wx=p.targetX-camera,r=p.radius;ctx.strokeStyle='#cf685c';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(wx,groundAt(p.targetX)-2,r,6,0,0,Math.PI*2);ctx.stroke();rect(wx-7,groundAt(p.targetX)-3,14,2,'#e7886d');rect(wx-1,groundAt(p.targetX)-9,2,13,'#e7886d');text('!',wx,groundAt(p.targetX)-16,12,'#b84c48','center');
 }
 if(p.weapon==='bullet'){rect(x-3,y-1,7,2,'#fff6bb');}
 else if(p.weapon==='shell'){rect(x-5,y-3,10,6,'#e7af69');rect(x-1,y-2,5,4,'#fff0b4');}
 else if(p.weapon==='rocket'){rect(x-7,y-3,14,6,'#ded7af');rect(x-(p.vx>0?12:-9),y-2,7,4,'#e69d60');}
 else if(p.weapon==='bomb'){rect(x-4,y-6,8,13,'#354e46');rect(x-7,y-7,14,3,'#a99c68');rect(x-2,y+5,4,3,'#c7b17c');}
 else {rect(x-4,y-5,8,10,'#f4ca8c');rect(x-1,y-3,3,6,'#fff0c7');}
 }
 for(const e of military.effects){const x=e.x-camera,r=e.radius*(1-e.life/M.impactSeconds);ctx.strokeStyle=e.harmless?'#e6d9b0':'#e49b6e';ctx.lineWidth=e.harmless?3:5;ctx.beginPath();ctx.arc(x,e.y,Math.max(2,r),0,Math.PI*2);ctx.stroke();rect(x-4,e.y-4,8,8,e.harmless?'#fff0c9':'#f7be7d');}
}

// ---- San Francisco Act 1 drawing: procedural structures and vehicles (no final art) ----
// The tunnel pocket's roof: a concrete slab at street level with the two end walls running down to the pit floor; cracks as it weakens.
// Warships, from their top-centre, bow toward +x: a grey hull with a waterline stripe; the gunboat has a bow turret and a small bridge, the
// destroyer a long hull, two turrets, a tall superstructure with a mast and a funnel. They bob on the water like the police boat.
function drawWarship(type:string,w:number,h:number){const bob=Math.round(Math.sin(time*2.4+w)*1.4);ctx.translate(0,bob);const d=type==='destroyer';
 poly([[-w/2,h*.34],[w/2-w*.02,h*.34],[w/2,h*.5],[w*.36,h],[-w/2+4,h]],d?'#7d898e':'#8a959a');rect(-w/2+3,h*.62,w*.9,3,'#c8453a');rect(-w/2+3,h*.5,w*.9,2,'#5d6a70');
 rect(-w*.26,-h*.04,w*(d?.34:.3),h*.4,'#a3adb1');rect(-w*.2,h*.04,w*(d?.26:.22),h*.12,'#31474f');rect(-w*.2,-h*.1,w*(d?.26:.22),3,'#6d787d');
 if(d){rect(-w*.04,-h*.5,w*.12,h*.55,'#9aa5a9');rect(-w*.02,-h*.62,3,h*.18,'#3f4a4e');rect(w*.04,-h*.34,w*.07,h*.34,'#5d676b');rect(w*.12,h*.12,w*.2,3,'#3f4a4e');rect(w*.3,h*.1,w*.06,4,'#3f4a4e');rect(-w*.42,h*.14,w*.12,3,'#3f4a4e');}
 else rect(w*.1,h*.2,w*.22,3,'#3f4a4e');
 rect(w*.28,h*.28,w*.1,2,'#364f44');rect(-w*.36,-h*.3,1,h*.3,'#33454a');
 ctx.translate(0,-bob);}
// The upper deck of the west span: a deck slab on two towers (legs with a lintel), a painted road with stopped traffic, rails. It sags and
// comes down when it breaks (b.collapse counts the fall); it is drawn from its real hit parts so what you see is what you can stand on.
function drawUpperDeck(b:typeof buildings[number]){
 const dead=b.hpNow<=0,k=dead?b.collapse/C.collapseDuration:1;if(dead&&k<=0)return;const x0=b.x-camera,w=b.w,deckTop=b.base-b.h,slab=BR.slab;if(x0>viewW()+60||x0+w<-60)return;
 const drop=(1-k)*(b.base-deckTop-slab);ctx.save();ctx.globalAlpha=dead?Math.max(.15,k):1;
 const y=deckTop+drop;rect(x0,y,w,slab,'#8b9296');rect(x0,y,w,4,'#b7bec1');rect(x0,y+slab-4,w,4,'#585f63');
 for(let x=x0+14;x<x0+w-10;x+=26)rect(x,y+slab*.5,12,2,'#e6e0c0');
 for(let x=Math.max(x0,-40);x<Math.min(x0+w,viewW()+40);x+=16)if(x>x0+8){ctx.strokeStyle='#4f575b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y+slab);ctx.lineTo(x+8,y+slab+Math.min(14,b.base-y-slab));ctx.stroke();}
 rect(x0,y-9,w,2,'#6f777b');for(let x=x0;x<x0+w;x+=14)rect(x,y-9,2,9,'#6f777b');
 const cols=['#b9473b','#3c4a5c','#d8d0b8','#4b5d4f','#8e9aa3'];for(let x=x0+60,i=0;x<x0+w-60;x+=58,i++){if(i%4===3)continue;rect(x,y-17,34,9,cols[i%cols.length]);rect(x+7,y-22,18,6,'#2c3a46');}
 for(const lx of [0,w-(2*BR.leg+BR.gap)]){const lx0=x0+lx;for(const off of [0,BR.leg+BR.gap]){rect(lx0+off,y,BR.leg,b.base-y,'#a39a86');rect(lx0+off-3,y-4,BR.leg+6,8,'#8c8472');}
  rect(lx0,y+slab,2*BR.leg+BR.gap,Math.round(slab*.8),'#8c8472');}
 if(!dead&&b.hpNow<b.hp*.5)for(let x=x0+40;x<x0+w-40;x+=70)poly([[x,y],[x+6,y+slab],[x+2,y+slab],[x-3,y+2]],'#2f3639');
 ctx.restore();}
// The east span's towers: two legs with a lintel and cross-braces, standing on the deck (and drawn down to the water: they are piers too).
function drawBridgeTower(b:typeof buildings[number]){if(b.hpNow<=0&&b.topple!==0)return;const col=b.color&&b.color!=='#8a8f8e'?b.color:'#8a8f8e',hi=col==='#8a8f8e'?'#a9aeac':'#ee6a50';const dead=b.hpNow<=0;if(dead&&b.collapse<=0)return;
 const x0=b.x-camera,top=b.base-b.h,leg=BR.leg,gap=BR.gap,bed=bedAt(b.x+b.w/2),w=b.w;if(x0>viewW()+60||x0+w<-60)return;ctx.save();if(dead)ctx.globalAlpha=Math.max(.1,b.collapse/C.collapseDuration);
 for(const off of [0,leg+gap]){rect(x0+off,top,leg,Math.max(bed,b.base)-top,col);rect(x0+off,top,4,Math.max(bed,b.base)-top,hi);}
 rect(x0-4,top-6,w+8,10,col);rect(x0,top+Math.round(b.h*.28),w,6,col);rect(x0,top+Math.round(b.h*.5),w,5,col);if(b.h>BR.clear*3)for(let yy=top+Math.round(b.h*.1);yy<b.base-40;yy+=Math.round(b.h*.12))rect(x0,yy,w,4,col);
 ctx.strokeStyle='#6a706f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0+leg,top+Math.round(b.h*.28));ctx.lineTo(x0+leg+gap,top+Math.round(b.h*.5));ctx.moveTo(x0+leg+gap,top+Math.round(b.h*.28));ctx.lineTo(x0+leg,top+Math.round(b.h*.5));ctx.stroke();ctx.lineWidth=1;
 ctx.restore();}
// The suspension cables of the Golden Gate: the main cable swoops between the tower tops, side cables run down to the ends, hangers drop to the deck.
function drawGateCables(y:number){const ts=buildings.filter(b=>b.deco==='btower').sort((p,q)=>p.x-q.x);if(ts.length!==2)return;
 const ty=ts[0].base-ts[0].h+16,c0=ts[0].x+ts[0].w/2,c1=ts[1].x+ts[1].w/2,deck=y-16,cy=2*(deck-24)-ty,cableY=(t:number)=>(1-t)*(1-t)*ty+2*(1-t)*t*cy+t*t*ty;
 ctx.strokeStyle='#c0301f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c0-camera,ty);ctx.quadraticCurveTo((c0+c1)/2-camera,cy,c1-camera,ty);ctx.stroke();
 ctx.beginPath();ctx.moveTo(c0-camera,ty);ctx.lineTo(spans[0].x0-camera,deck);ctx.moveTo(c1-camera,ty);ctx.lineTo(worldWidth-camera,deck);ctx.stroke();
 ctx.strokeStyle='#8d3a26';ctx.lineWidth=1;const from=Math.max(c0,camera-20),to=Math.min(c1,camera+viewW()+20);
 for(let x=Math.ceil(from/48)*48;x<to;x+=48){const sp=spans[spanAt(x)];if(!sp||!sp.alive)continue;const t=(x-c0)/(c1-c0);ctx.beginPath();ctx.moveTo(x-camera,cableY(t));ctx.lineTo(x-camera,y);ctx.stroke();}
 ctx.lineWidth=1;}
// A bridge standing BRIDGE.deckRise above the water: deck, truss, a pier at each joint down to the seabed; a falling span swings down about its west end.
function drawHighBridge(){const y=spans[0].y,red=!!block.finale,deckC=red?'#a8322a':'#4d5a5c',topC=red?'#d9503c':'#6b6f66',railC=red?'#8a2620':'#5b6668',pierC=red?'#b53a2e':'#8a8f8e',pierT=red?'#8f2c24':'#7a807f';
 for(const s of spans.slice(1)){const sx=s.x0-camera;if(sx<-40||sx>viewW()+40)continue;const bed=Math.max(bedAt(s.x0),y+R.deckThick+10);rect(sx-9,y+R.deckThick,18,bed-y-R.deckThick,pierC);rect(sx-13,y+R.deckThick,26,7,pierT);}
 if(block.finale)drawGateCables(y);
 ctx.lineWidth=2;ctx.strokeStyle='#2c3537';
 for(const s of spans){const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;
  if(s.alive){ctx.strokeStyle=red?'#7a1f1a':'#2c3537';rect(a,y,z-a,R.deckThick,deckC);rect(a,y,z-a,3,topC);for(let x=a;x<z;x+=18){ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(x+9,y+R.deckThick);ctx.lineTo(x+18,y+3);ctx.stroke();}
   rect(a,y-10,z-a,2,railC);for(let x=a;x<z;x+=12)rect(x,y-10,2,10,railC);
   if(s.hp<s.max*.5)for(let x=a+20;x<z-20;x+=40)poly([[x,y],[x+6,y+R.deckThick],[x+2,y+R.deckThick],[x-3,y+2]],'#1e2829');}
  else if(s.fall<1){const ang=Math.min(1,s.fall*1.6)*.9,drop=s.fall*120;ctx.save();ctx.translate(a,y+drop);ctx.rotate(ang);ctx.globalAlpha=1-Math.max(0,s.fall-.6)*2.5;rect(0,0,z-a,R.deckThick,deckC);rect(0,0,z-a,3,topC);ctx.restore();ctx.globalAlpha=1;}}
 ctx.lineWidth=1;}
function drawSlab(b:typeof buildings[number]){
 if(b.hpNow<=0)return;const x=b.x-camera+(b.jolt>0?b.joltDir*F.joltPixels*b.jolt/F.joltSeconds:0),t=SFC.pocketThick,wall=SFC.pocketWall,top=C.ground-t,w=b.w,drop=b.base-top,k=b.hpNow/b.hp;
 if(x>viewW()+40||x+w<-40)return;
 rect(x,top,wall,drop,'#4a504e');rect(x+w-wall,top,wall,drop,'#4a504e');rect(x+wall-3,top+t,3,drop-t,'#2d3331');rect(x+w-wall,top+t,3,drop-t,'#2d3331');
 rect(x,top,w,t,'#6a706d');rect(x,top,w,4,'#8a908c');rect(x,top+t-4,w,4,'#3c4240');
 for(let rx=x+16;rx<x+w-10;rx+=34)rect(rx,top+t*.45,18,2,'#40403a');
 // Hazard stripes along the underside, and a dim work light that flickers inside.
 for(let rx=x+wall;rx<x+w-wall-10;rx+=22)poly([[rx,top+t],[rx+10,top+t],[rx+5,top+t+7]],'#d9b45a');
 if(Math.sin(time*5+b.x)>-.7)rect(x+w/2-6,top+t+8,12,4,'#ffe9a8');
 if(k<.7)poly([[x+w*.3,top],[x+w*.33,top+t*.6],[x+w*.28,top+t],[x+w*.36,top+t*.7],[x+w*.34,top]],'#23292a');
 if(k<.4)poly([[x+w*.6,top],[x+w*.64,top+t*.5],[x+w*.58,top+t],[x+w*.67,top+t*.6],[x+w*.66,top]],'#23292a');
 if(k<.4&&particles.length<C.particleCap&&Math.random()<.2)particles.push({x:b.x+Math.random()*b.w,y:top+t,vx:0,vy:60,life:.5,color:'#8a908c',size:2});}
// Facade decorations for the SF levels (BuildingSpec.deco): drawn instead of the city's own facade, damage marks go on top.
function drawDeco(b:typeof buildings[number],x:number,y:number,h:number){const bw=b.w-7,base=b.base,mood=moodNow();
 const win=(wx:number,wy:number,ww:number,wh:number)=>{rect(wx,wy,ww,wh,'#2a3a42');rect(wx+1,wy+1,ww-2,wh*.45,block.moodRamp&&hexOk(mood.win)?mixHex('#8fb0bd',mood.win,thr(mood.lights,.5,.4)):mood.lights>.5?mood.win:'#8fb0bd');};
 switch(b.deco){
  case 'arch':{// Shimbashi (TYO card 4): a brick railway arch with a bar built into it: a lit shopfront under the curve, a red lantern, a noren curtain, the sign.
   const r=Math.min(bw*.42,h*.8);rect(x,y,bw,h,'#7a4a3a');for(let yy=y+6;yy<base;yy+=8)rect(x,yy,bw,1,'#653a2d');
   ctx.fillStyle='#2a1a14';ctx.beginPath();ctx.moveTo(x+bw/2-r,base);ctx.lineTo(x+bw/2-r,base-h*.45);ctx.arc(x+bw/2,base-h*.45,r,Math.PI,0);ctx.lineTo(x+bw/2+r,base);ctx.fill();
   const lit=mood.lights>.3||block.night;rect(x+bw/2-r+6,base-h*.5,2*r-12,h*.5-4,lit?'#f2c36b':'#8a6a4a');for(let k=0;k<4;k++)rect(x+bw/2-r+10+k*(2*r-20)/4,base-h*.5,(2*r-20)/4-3,h*.16,'#3a5a8a');
   for(const lx of [x+bw/2-r*.7,x+bw/2+r*.7]){ctx.fillStyle=lit?'#ff5a3a':'#8a2a1a';ctx.beginPath();ctx.ellipse(lx,base-h*.6,5,7,0,0,7);ctx.fill();}
   if(b.label)text(b.label,x+bw/2,base-h*.66,8,lit?'#fff2c9':'#e8dfc8','center');break;}
  case 'floodgate':{// Odaiba (TYO card 4): a steel flood gate in the sea wall: a slab panel with ribs, hazard stripes along the bottom, the winding wheel on its frame.
   rect(x-4,y,bw+8,8,'#4a555b');rect(x,y+8,bw,h-8,b.color);for(let yy=y+18;yy<base-12;yy+=16)rect(x+2,yy,bw-4,3,'#57646a');
   for(let k=0;k<bw;k+=10)poly([[x+k,base],[x+k+5,base],[x+k+10,base-10],[x+k+5,base-10]],'#e6b422');rect(x,base-10,bw,1,'#2b2b2b');
   ctx.strokeStyle='#c9cfd2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+bw/2,y+h*.32,bw*.28,0,7);ctx.moveTo(x+bw/2-bw*.28,y+h*.32);ctx.lineTo(x+bw/2+bw*.28,y+h*.32);ctx.moveTo(x+bw/2,y+h*.32-bw*.28);ctx.lineTo(x+bw/2,y+h*.32+bw*.28);ctx.stroke();ctx.lineWidth=1;
   if(b.hpNow<b.hp*.5)for(let k=0;k<3;k++)rect(x+4+k*(bw-8)/3,base-14-(time*30+k*7)%10,3,4,'#9fd0d8');break;}
  case 'gare':{// Versailles: the RER C station, a low pale stone booking hall with a slate mansard, a glazed canopy over the platform and the line's yellow roundel.
   rect(x,y+h*.3,bw,h*.7,'#d8ccb0');poly([[x-3,y+h*.32],[x+8,y+h*.1],[x+bw-8,y+h*.1],[x+bw+3,y+h*.32]],'#5d6c78');for(let wx=x+10;wx<x+bw-16;wx+=22)win(wx,y+h*.45,12,h*.3);
   rect(x+bw*.4,y+h*.62,bw*.2,h*.38,'#3a3f44');rect(x-14,y+h*.5,bw+28,4,'#8fa3ab');ctx.globalAlpha=.4;rect(x-14,y+h*.54,bw+28,6,'#cfe3ea');ctx.globalAlpha=1;
   ctx.fillStyle='#e8c330';ctx.beginPath();ctx.arc(x+bw-14,y+h*.2,8,0,7);ctx.fill();text('C',x+bw-14,y+h*.2+4,9,'#1d3557','center');if(b.label)text(b.label,x+bw*.42,y+h*.4,7,'#3a3632','center');break;}
  case 'chateau':{// Versailles: a wing of the palace: pale stone over a rusticated ground floor, tall arched windows, gilded balconies, a slate roof with dormers and gilt cresting.
   rect(x,y+h*.22,bw,h*.78,b.color);rect(x,base-h*.3,bw,h*.3,'#cdbf9f');for(let yy=base-h*.3+8;yy<base;yy+=10)rect(x,yy,bw,1,'#b5a785');
   ctx.fillStyle='#4f5d68';ctx.beginPath();ctx.moveTo(x-3,y+h*.24);ctx.lineTo(x+10,y+h*.06);ctx.lineTo(x+bw-10,y+h*.06);ctx.lineTo(x+bw+3,y+h*.24);ctx.closePath();ctx.fill();
   for(let wx=x+12;wx<x+bw-18;wx+=20){rect(wx+2,y+h*.09,8,h*.1,'#e2d8c0');win(wx,y+h*.32,12,h*.22);ctx.fillStyle='#2a3a42';ctx.beginPath();ctx.arc(wx+6,y+h*.32,6,Math.PI,0);ctx.fill();win(wx,base-h*.26,12,h*.18);rect(wx-1,y+h*.55,14,2,'#c9a441');}
   for(let cx=x+4;cx<x+bw-4;cx+=10)rect(cx,y+h*.04,3,4,'#d9b04a');rect(x,y+h*.22,bw,3,'#efe6d0');
   if(b.label){const cw=bw*.22;rect(x+bw/2-cw/2,y+h*.12,cw,h*.88,'#efe6d0');poly([[x+bw/2-cw/2-4,y+h*.14],[x+bw/2,y+h*.02],[x+bw/2+cw/2+4,y+h*.14]],'#d9b04a');
    ctx.fillStyle='#f4ecd8';ctx.beginPath();ctx.arc(x+bw/2,y+h*.24,7,0,7);ctx.fill();rect(x+bw/2-.5,y+h*.24-5,1,5,'#2a2622');rect(x+bw/2,y+h*.24-.5,4,1,'#2a2622');text(b.label,x+bw/2,y+h*.44,6,'#5a4a2a','center');}break;}
  case 'glaces':{// Versailles: the Galerie des Glaces, a long low classical front: seventeen arches between gilt-capped pilasters (the mirrors in them are drawn by drawMirrors),
   // a balustraded flat roof with gilded urns, a rusticated base. The roof's mirrored strip and the arches' glass go when the span shatters.
   rect(x,y+h*.1,bw,h*.9,b.color);rect(x,base-h*.12,bw,h*.12,'#cdbf9f');rect(x-2,y+h*.06,bw+4,h*.07,'#efe6d0');for(let bx2=x+3;bx2<x+bw-3;bx2+=8)rect(bx2,y,3,h*.07,'#e2d8c0');
   for(let ux=x+20;ux<x+bw-12;ux+=60){rect(ux,y-8,6,8,'#d9b04a');ctx.fillStyle='#d9b04a';ctx.beginPath();ctx.arc(ux+3,y-9,3,0,7);ctx.fill();}
   const n=17,step=bw/n;for(let k=0;k<=n;k++){const px2=x+k*step-3;rect(px2,y+h*.16,6,h*.72,'#efe6d0');rect(px2-1,y+h*.16,8,3,'#c9a441');}
   if(b.label)text(b.label,x+bw/2,y+h*.13+4,7,'#5a4a2a','center');break;}
  case 'orangerie':{// Versailles: the Orangerie, a long low arcade of tall round-arched windows under a flat balustraded roof (the hives sit on it), orange trees in tubs before it.
   rect(x,y+h*.12,bw,h*.88,b.color);rect(x-2,y+h*.08,bw+4,h*.08,'#efe6d0');for(let bx2=x+4;bx2<x+bw-4;bx2+=9)rect(bx2,y,3,h*.1,'#e2d8c0');rect(x,y,bw,2,'#e2d8c0');
   for(let wx=x+10;wx<x+bw-20;wx+=24){win(wx,y+h*.36,14,h*.5);ctx.fillStyle='#2a3a42';ctx.beginPath();ctx.arc(wx+7,y+h*.36,7,Math.PI,0);ctx.fill();}
   for(let tx=x+16;tx<x+bw-10;tx+=48){rect(tx-5,base-12,10,12,'#3f6a52');ctx.fillStyle='#4f8a46';ctx.beginPath();ctx.arc(tx,base-20,9,0,7);ctx.fill();rect(tx-3,base-24,2,2,'#f08a24');rect(tx+3,base-18,2,2,'#f08a24');}
   if(b.label)text(b.label,x+bw/2,y+h*.28,7,'#5a4a2a','center');break;}
  case 'bassin':{// Versailles: a fountain's basin, a low stone rim round the water; Apollo's (the big one) has his gilded chariot rising out of it, Latona's a tiered gilt pyramid.
   const big=b.w>sc0(130);rect(x,base-h*.6,bw,h*.6,'#bdb6a0');rect(x,base-h*.6,bw,3,'#d6cfba');ctx.fillStyle='#7fb4cf';ctx.beginPath();ctx.ellipse(x+bw/2,base-h*.6,bw*.46,h*.18,0,0,7);ctx.fill();
   if(big){const cx=x+bw/2;poly([[cx-bw*.22,base-h*.6],[cx-bw*.16,base-h*1.5],[cx+bw*.06,base-h*1.7],[cx+bw*.24,base-h*.6]],'#c9a441');poly([[cx-bw*.3,base-h*1.2],[cx-bw*.14,base-h*1.9],[cx-bw*.08,base-h*1.3]],'#d9b04a');
    poly([[cx+bw*.12,base-h*1.6],[cx+bw*.2,base-h*2.3],[cx+bw*.26,base-h*1.6]],'#d9b04a');ctx.fillStyle='#c9a441';ctx.beginPath();ctx.arc(cx+bw*.18,base-h*.9,h*.3,0,7);ctx.fill();}
   else for(let k=0;k<3;k++)rect(x+bw/2-bw*(.22-k*.06),base-h*(.9+k*.32),bw*(.44-k*.12),h*.32,k%2?'#c9a441':'#b3ad9c');
   break;}
  case 'grille':{// Versailles: the Grille Royale, a gilded wrought-iron gate between stone posts, a crown on top.
   rect(x,y+h*.2,6,h*.8,'#d6cfba');rect(x+bw-6,y+h*.2,6,h*.8,'#d6cfba');for(let gx=x+9;gx<x+bw-8;gx+=5)rect(gx,y+h*.3,2,h*.7,'#2a2622');rect(x+6,y+h*.32,bw-12,2,'#c9a441');rect(x+6,y+h*.7,bw-12,2,'#c9a441');
   ctx.fillStyle='#d9b04a';ctx.beginPath();ctx.arc(x+bw/2,y+h*.2,7,Math.PI,0);ctx.fill();rect(x+bw/2-1,y,2,h*.12,'#d9b04a');break;}
  case 'ruinwall':{// Templo Mayor: the temple's stone base, dressed courses with a carved band and a talud (a sloped lower course), a serpent's head in relief on the west face.
   rect(x,y,bw,h,'#8a8672');rect(x,y,bw,4,'#b4af98');for(let yy=y+16;yy<base-2;yy+=16)rect(x,yy,bw,1,'#6a6757');
   for(let yy=y+8,r=0;yy<base-2;yy+=16,r++)for(let xx=x+(r%2?14:4);xx<x+bw-3;xx+=28)rect(xx,yy,1,8,'#6a6757');
   rect(x,y+h*.28,bw,h*.12,'#9a9680');for(let xx=x+8;xx<x+bw-8;xx+=18)rect(xx,y+h*.3,8,h*.08,'#7d7967');
   poly([[x,base],[x+14,base-h*.22],[x+bw-14,base-h*.22],[x+bw,base]],'#7a7662');
   poly([[x+8,y+h*.55],[x+34,y+h*.5],[x+52,y+h*.62],[x+34,y+h*.78],[x+8,y+h*.74]],'#7d7660');rect(x+26,y+h*.58,6,6,'#3fb7a8');
   break;}
  case 'mercado':{// The market hall: a gabled iron-and-tile roof on slim piers, open underneath (the crystal glows under it).
   for(const t of drawnParts(b,x,h)){if(t.grounded){rect(t.x,t.y,t.w,t.h,'#7a6a52');rect(t.x,t.y,t.w,3,'#a99a78');}
    else{rect(t.x,t.y,t.w,t.h,'#b3604a');poly([[t.x-6,t.y],[t.x+t.w/2,t.y-26],[t.x+t.w+6,t.y]],'#8f4a3a');for(let xx=t.x+6;xx<t.x+t.w-8;xx+=24)rect(xx,t.y+3,12,t.h-5,(xx/24|0)%2?'#e7c07a':'#c2402b');rect(t.x+t.w*.16,t.y+t.h*.12,t.w*.68,t.h*.68,'#263e46');text('MERCADO DE LA MERCED',t.x+t.w/2,t.y+t.h*.62,9,'#eddfa8','center');}}
   break;}
  case 'galeries':{// Paris card 4: the Galeries Lafayette: a stone department store under a great glass dome on an iron ribbed frame, its name across the front.
   rect(x,y+h*.3,bw,h*.7,'#d8ccb0');rect(x-2,y+h*.3-4,bw+4,5,'#eee6d2');for(let wx=x+8;wx<x+bw-12;wx+=20)for(const wy of [.42,.62,.8])win(wx,y+h*wy,11,h*.1);
   const cx=x+bw/2,r=Math.min(bw*.42,h*.36);ctx.fillStyle=IRON.glass;ctx.beginPath();ctx.arc(cx,y+h*.3,r,Math.PI,0);ctx.fill();
   ctx.strokeStyle=IRON.girder;ctx.lineWidth=1.5;ctx.beginPath();for(let k=1;k<8;k++){const a=Math.PI+k*Math.PI/8;ctx.moveTo(cx,y+h*.3-r);ctx.lineTo(cx+Math.cos(a)*r,y+h*.3+Math.sin(a)*r);}ctx.arc(cx,y+h*.3,r*.66,Math.PI,0);ctx.stroke();
   rect(cx-4,y+h*.3-r-10,8,10,IRON.girder);rect(x+6,y+h*.48,bw-12,10,'#2f3a40');text('GALERIES LAFAYETTE',cx,y+h*.48+8,7,'#e4cf8a','center');break;}
  case 'passage':{// A covered passage: a low arcade front, a glass roof on iron hoops running back over the shops, the entrance under a lamp.
   rect(x,y+h*.35,bw,h*.65,'#cbbd98');ctx.fillStyle=IRON.glass;ctx.beginPath();ctx.moveTo(x+4,y+h*.36);ctx.quadraticCurveTo(x+bw/2,y-6,x+bw-4,y+h*.36);ctx.closePath();ctx.fill();
   ctx.strokeStyle=IRON.girder;ctx.lineWidth=1.5;ctx.beginPath();for(let k=1;k<6;k++){const fx=x+4+k*(bw-8)/6;ctx.moveTo(fx,y+h*.36);ctx.lineTo(fx,y+h*.36-Math.sin(k/6*Math.PI)*(h*.36+3));}ctx.stroke();
   rect(x+bw/2-14,base-h*.5,28,h*.5,'#2f3a40');ctx.fillStyle='#2f3a40';ctx.beginPath();ctx.arc(x+bw/2,base-h*.5,14,Math.PI,0);ctx.fill();rect(x+bw/2-2,base-h*.5-16,4,6,'#f2d27a');
   for(const d of [-1,1])win(x+bw/2+d*34-6,base-h*.5,12,h*.3);if(b.label)text(b.label,x+bw/2,y+h*.35+10,6,'#2f3a40','center');break;}
  case 'pyramide':{// The Louvre's glass pyramid: a lattice of iron and glass on the Cour Napoléon.
   ctx.fillStyle=IRON.glass;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x+bw/2,y);ctx.lineTo(x+bw,base);ctx.closePath();ctx.fill();
   ctx.strokeStyle=IRON.girder;ctx.lineWidth=1;ctx.beginPath();for(let k=1;k<8;k++){const t=k/8;ctx.moveTo(x+bw/2*t,base-(base-y)*t);ctx.lineTo(x+bw-bw/2*t,base-(base-y)*t);ctx.moveTo(x+bw*t/2+bw/4*0,base);ctx.lineTo(x+bw/2+(x+bw*t-x-bw/2)*0,y);}ctx.stroke();
   ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x+bw/2,y);ctx.lineTo(x+bw,base);ctx.stroke();break;}
  case 'invpyr':{// The Carrousel's inverted pyramid: a glass point hanging down into the street over the crystal's vault, a ring of kerb round its skylight.
   rect(x,base-6,bw,6,'#b9ad92');ctx.fillStyle=IRON.glass;ctx.beginPath();ctx.moveTo(x+4,base-6);ctx.lineTo(x+bw/2,base+18);ctx.lineTo(x+bw-4,base-6);ctx.closePath();ctx.fill();ctx.strokeStyle=IRON.girder;ctx.lineWidth=1;ctx.stroke();break;}
  case 'obelisk':{// Concorde's obelisk: a tall pink granite needle with a gilded cap on a stepped plinth, hieroglyphs in rows.
   rect(x-6,base-26,bw+12,26,'#b9ad92');rect(x-2,base-34,bw+4,8,'#cfc3a6');ctx.fillStyle=b.color;ctx.beginPath();ctx.moveTo(x+2,base-34);ctx.lineTo(x+bw*.3,y+14);ctx.lineTo(x+bw*.7,y+14);ctx.lineTo(x+bw-2,base-34);ctx.closePath();ctx.fill();
   ctx.fillStyle='#e4c25a';ctx.beginPath();ctx.moveTo(x+bw*.3,y+14);ctx.lineTo(x+bw/2,y);ctx.lineTo(x+bw*.7,y+14);ctx.closePath();ctx.fill();for(let yy=y+24;yy<base-40;yy+=9)rect(x+bw*.4,yy,bw*.2,3,'#8a6a52');break;}
  case 'louvre':{// A wing of the Louvre: a long pale palace front, a high mansard roof, pavilions at the ends, rows of tall windows.
   rect(x,y+h*.25,bw,h*.75,'#ddd2b8');ctx.fillStyle='#5d6c78';ctx.beginPath();ctx.moveTo(x,y+h*.25);ctx.lineTo(x+10,y+h*.06);ctx.lineTo(x+bw-10,y+h*.06);ctx.lineTo(x+bw,y+h*.25);ctx.closePath();ctx.fill();
   for(const px of [x,x+bw-38]){rect(px,y,38,h,'#e4dac2');poly([[px-2,y+2],[px+19,y-16],[px+40,y+2]],'#5d6c78');}
   for(let wx=x+46;wx<x+bw-50;wx+=18)for(const wy of [.36,.62])win(wx,y+h*wy,9,h*.16);rect(x,base-h*.08,bw,h*.08,'#eee6d2');break;}
  case 'chapelle':{// Sainte-Chapelle: a tall narrow Gothic chapel, slim buttresses between tall stained-glass lancets, a rose window over the door, a steep roof with a thin flèche.
   rect(x,y,bw,h,'#c2b48f');for(let xx=x;xx<=x+bw-4;xx+=bw/5)rect(xx,y+8,4,h-8,'#a99a74');
   for(let k=0;k<4;k++){const lx=x+bw*(.1+k*.2)+4,lw=bw*.12;rect(lx,y+h*.14,lw,h*.5,'#2a3260');for(let r=0;r<5;r++)rect(lx+1,y+h*.16+r*h*.1,lw-2,h*.06,['#c8323a','#2a4a9a','#d9a441','#6a3a8a','#2a4a9a'][(r+k)%5]);ctx.fillStyle='#2a3260';ctx.beginPath();ctx.arc(lx+lw/2,y+h*.14,lw/2,Math.PI,0);ctx.fill();}
   ctx.fillStyle='#6a3a8a';ctx.beginPath();ctx.arc(x+bw/2,y+h*.76,bw*.12,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d9a441';ctx.lineWidth=1.5;ctx.stroke();ctx.lineWidth=1;rect(x+bw/2-6,base-h*.12,12,h*.12,'#2f3a40');
   poly([[x-2,y],[x+bw/2,y-h*.22],[x+bw+2,y]],'#5d6c78');rect(x+bw/2-1,y-h*.42,2,h*.22,'#6b6f73');
   break;}
  case 'canopee':{// The Forum des Halles: La Canopée, a broad wavy glass-and-steel roof on slim columns, open underneath (the crystal glows in the pit below).
   for(const t of drawnParts(b,x,h)){if(t.grounded){rect(t.x,t.y,t.w,t.h,'#7f8a84');rect(t.x,t.y,t.w,3,'#b8c2bb');}
    else{rect(t.x,t.y,t.w,t.h,'#9fb7a8');for(let xx=t.x;xx<t.x+t.w;xx+=10)rect(xx,t.y+Math.sin(xx*.05)*3,9,4,'#c8dcd0');for(let xx=t.x+4;xx<t.x+t.w-4;xx+=16)rect(xx,t.y+6,1,t.h-8,'#6f857a');rect(t.x,t.y+t.h-3,t.w,3,'#5f7268');}}
   break;}
  case 'mstall':{// A market stall: a plank counter with crates, under a striped awning (its colour is the run's).
   const cw=b.w-4;rect(x+2,y+h*.5,cw-2,h*.5,'#6b5a48');rect(x+4,y+h*.55,cw-6,h*.14,'#c9a24a');for(let cx=x+6;cx<x+cw-14;cx+=22){rect(cx,y+h*.74,16,h*.26,'#8a6d44');rect(cx+2,y+h*.78,12,2,'#6b5338');}
   rect(x+1,y+h*.16,3,h*.84,'#4a3d2a');rect(x+cw-3,y+h*.16,3,h*.84,'#4a3d2a');
   for(let k=0,n=Math.max(3,Math.round(cw/12));k<n;k++){const sx=x-3+k*(cw+6)/n,sw=(cw+6)/n;poly([[sx,y+h*.1],[sx+sw,y+h*.1],[sx+sw,y+h*.4],[sx,y+h*.4]],k%2?'#efe6cc':b.color);}
   break;}
  case 'boathouse':{// A boathouse on the dock: weathered planks, a pitched roof and a wide door onto the slip.
   rect(x,y+h*.28,bw,h*.72,'#6b5a48');for(let xx=x+5;xx<x+bw;xx+=7)rect(xx,y+h*.28,1,h*.72,'#54463a');poly([[x-5,y+h*.3],[x+bw/2,y-4],[x+bw+5,y+h*.3]],'#4a3f38');
   rect(x+bw*.3,base-h*.55,bw*.4,h*.55,'#2a2420');rect(x+bw*.3,base-h*.55,bw*.4,3,'#8a7a5a');win(x+bw*.1,y+h*.42,12,14);win(x+bw*.8,y+h*.42,12,14);break;}
  case 'guardtower':{// A prison guard tower: a cabin on concrete legs under a cap, with a searchlight.
   const cw=bw*.9,cx=x+(bw-cw)/2,cy=y+h*.04,ch=h*.26;for(const k of [.12,.78])rect(x+bw*k,cy+ch,bw*.1,h*.7,'#8d8f86');rect(x+bw*.12,y+h*.62,bw*.76,3,'#7a7c74');
   rect(cx,cy,cw,ch,'#9a9c92');rect(cx+3,cy+4,cw-6,ch*.45,'#1f2b30');rect(cx-3,cy-5,cw+6,6,'#4a4d48');rect(x+bw*.5-1,cy-14,2,10,'#4a4d48');
   const a=.18+.1*Math.sin(time*2);ctx.globalAlpha=a;poly([[cx+cw*.5,cy+ch*.3],[cx+cw*.5+170,cy+ch*.3+60],[cx+cw*.5+170,cy+ch*.3+130]],'#fff3b0');ctx.globalAlpha=1;rect(cx+cw*.5-3,cy+ch*.3-3,6,6,'#fff3b0');break;}
  case 'lighthouse':{// The lighthouse: a tapered white tower with a red band, a gallery and a lantern room throwing a sweeping beam.
   poly([[x+bw*.14,base],[x+bw*.86,base],[x+bw*.68,y+h*.14],[x+bw*.32,y+h*.14]],'#e6e2d6');
   poly([[x+bw*.2,base-h*.36],[x+bw*.8,base-h*.36],[x+bw*.76,base-h*.5],[x+bw*.24,base-h*.5]],'#b5372f');
   rect(x+bw*.26,y+h*.1,bw*.48,4,'#3a3a38');rect(x+bw*.34,y+h*.02,bw*.32,h*.08,'#f6e27a');poly([[x+bw*.3,y+h*.02],[x+bw*.5,y-8],[x+bw*.7,y+h*.02]],'#3a3a38');
   const sweep=Math.sin(time*1.2),bx=x+bw*.5,by=y+h*.06;ctx.globalAlpha=.22;poly([[bx,by-3],[bx+sweep*320,by-30],[bx+sweep*320,by+30]],'#fff3b0');ctx.globalAlpha=1;
   rect(x+bw*.4,base-18,bw*.2,18,'#2a2a28');break;}
  case 'cellhouse':{// The cellhouse: a long concrete block of barred windows. A bay on the summit side stands open on a secret lab: a pinned
   // surveillance photo of the kaiju Kaiban and a crystal fuel cell schematic on its wall.
   rect(x,y,bw,h,'#9a9a90');rect(x-3,y,bw+6,8,'#74746c');for(let yy=y+16;yy<base-34;yy+=26)for(let wx=x+8;wx<x+bw*.3-6;wx+=16){rect(wx,yy,9,15,'#262d30');rect(wx+3,yy,1,15,'#6a6f6c');}
   for(let yy=y+16;yy<base-34;yy+=26)for(let wx=x+bw*.72;wx<x+bw-14;wx+=16){rect(wx,yy,9,15,'#262d30');rect(wx+3,yy,1,15,'#6a6f6c');}
   const px=x+bw*.32,pw=bw*.38,py=y+h*.2,ph=h*.62;rect(px-3,py-3,pw+6,ph+3,'#5c5c55');rect(px,py,pw,ph,'#232b2d');const glow=.25+.15*Math.sin(time*2.4);ctx.globalAlpha=glow;rect(px,py,pw,ph,'#f291ca');ctx.globalAlpha=1;
   // The schematic: a blue sheet with a crystal feeding a cell, labelled.
   const sx=px+pw*.06,sy=py+ph*.12,sw=pw*.5,sh=ph*.46;rect(sx,sy,sw,sh,'#2a5d8f');rect(sx,sy,sw,2,'#9fc3e6');poly([[sx+sw*.18,sy+sh*.62],[sx+sw*.26,sy+sh*.2],[sx+sw*.34,sy+sh*.62]],'#f291ca');
   rect(sx+sw*.42,sy+sh*.38,sw*.22,2,'#d9ecff');poly([[sx+sw*.62,sy+sh*.3],[sx+sw*.7,sy+sh*.38],[sx+sw*.62,sy+sh*.46]],'#d9ecff');rect(sx+sw*.7,sy+sh*.22,sw*.24,sh*.34,'#d9ecff');rect(sx+sw*.74,sy+sh*.28,sw*.16,sh*.22,'#2a5d8f');
   text('CRYSTAL FUEL CELL',sx+sw/2,sy+sh+9,6,'#bcd7ee','center');
   // The photo: grainy, a huge horned silhouette in fog, pinned with red string back to the schematic.
   const hx=px+pw*.64,hy=py+ph*.1,hw=pw*.3,hh=ph*.4;rect(hx-2,hy-2,hw+4,hh+4,'#d8d2bf');rect(hx,hy,hw,hh,'#68767a');for(let k=0;k<hw;k+=3)rect(hx+k,hy+((k*7)%hh),2,1,'#8a989b');
   poly([[hx+hw*.2,hy+hh],[hx+hw*.28,hy+hh*.34],[hx+hw*.4,hy+hh*.5],[hx+hw*.5,hy+hh*.1],[hx+hw*.6,hy+hh*.5],[hx+hw*.72,hy+hh*.3],[hx+hw*.82,hy+hh]],'#1e2a2e');
   rect(hx+hw*.5-1,hy-4,3,3,'#e0372c');ctx.strokeStyle='#e0372c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx+hw*.5,hy-3);ctx.lineTo(sx+sw*.9,sy+sh*.3);ctx.stroke();text('K-?',hx+hw/2,hy+hh+9,6,'#e8e2c8','center');
   // Workbench and a crystal sample in the bay.
   rect(px+4,py+ph-14,pw-8,3,'#8a7a58');rect(px+6,py+ph-11,3,11,'#4a4236');rect(px+pw-9,py+ph-11,3,11,'#4a4236');poly([[px+pw*.46,py+ph-14],[px+pw*.5,py+ph-30],[px+pw*.56,py+ph-14]],'#f291ca');
   rect(px+pw*.5-6,base-30,12,30,'#2a2420');text('CELLHOUSE',x+bw*.5,y+h*.1,10,'#4a4a44','center');break;}
  case 'powerhouse':{// The cable car powerhouse: a brick barn with a big winding wheel in the gable and the cable slot at its foot.
   rect(x,y+h*.2,bw,h*.8,'#8a5a44');for(let yy=y+h*.2+6;yy<base-6;yy+=8)rect(x,yy,bw,1,'#6a4030');poly([[x-6,y+h*.24],[x+bw/2,y-6],[x+bw+6,y+h*.24]],'#4a3a34');
   const wx=x+bw/2,wy=y+h*.46,rr=Math.min(bw,h)*.2;ctx.strokeStyle='#d8c9a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(wx,wy,rr,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;
   for(let k=0;k<6;k++){const a=time*1.6+k*Math.PI/3;ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(wx+Math.cos(a)*rr,wy+Math.sin(a)*rr);ctx.stroke();}
   for(const k of [.14,.62])rect(x+bw*k,base-h*.42,bw*.24,h*.42,'#2c2422');rect(x+bw*.4,base-4,bw*.2,4,'#1a1614');text('POWERHOUSE',x+bw/2,y+h*.2-2,8,'#eddfa8','center');break;}
  case 'vault':{// A bank with a round steel vault door at street level.
   rect(x,y,bw,h,'#b9b4a6');for(let k=0;k<5;k++)rect(x+bw*(.1+k*.19),y+h*.1,6,h*.8,'#cfc9ba');rect(x-3,y,bw+6,7,'#9b9688');
   const vx=x+bw/2,vy=base-h*.2,vr=Math.min(bw,h)*.17;ctx.fillStyle='#4f565c';ctx.beginPath();ctx.arc(vx,vy,vr,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a949a';ctx.beginPath();ctx.arc(vx,vy,vr*.7,0,Math.PI*2);ctx.fill();
   for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;rect(vx+Math.cos(a)*vr*.4-1,vy+Math.sin(a)*vr*.4-1,3,3,'#e7b932');}rect(vx-1,vy-1,3,3,'#e7b932');text('BANK',x+bw/2,y+h*.06+8,9,'#4a463c','center');break;}
  case 'lion':{// Denfert-Rochereau: the Lion de Belfort, a great copper-green lion couchant on a tall stone plinth.
   rect(x+bw*.08,y+h*.5,bw*.84,h*.5,'#b9ad92');rect(x+bw*.04,y+h*.5,bw*.92,4,'#d6cdb4');rect(x+bw*.04,base-5,bw*.92,5,'#a39c86');
   const g='#4f7a6a',gd='#3a5a4e';ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x+bw*.48,y+h*.42,bw*.32,h*.1,0,0,Math.PI*2);ctx.fill();rect(x+bw*.18,y+h*.42,bw*.62,h*.08,g);
   ctx.beginPath();ctx.arc(x+bw*.22,y+h*.3,h*.13,0,Math.PI*2);ctx.fill();ctx.fillStyle=gd;ctx.beginPath();ctx.arc(x+bw*.24,y+h*.28,h*.17,Math.PI*.6,Math.PI*1.9);ctx.fill();ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+bw*.2,y+h*.32,h*.1,0,Math.PI*2);ctx.fill();
   rect(x+bw*.06,y+h*.44,bw*.2,h*.05,g);rect(x+bw*.78,y+h*.36,bw*.12,3,gd);rect(x+bw*.88,y+h*.3,3,h*.08,gd);break;}
  case 'catapav':{// The catacomb entrance: a small square toll pavilion of pale stone, rusticated corners, an arched door, a frieze and a low hipped roof.
   rect(x,y+h*.2,bw,h*.8,'#cfc3a6');rect(x-3,y+h*.2-4,bw+6,5,'#e6dcc4');poly([[x-3,y+h*.2-4],[x+bw*.2,y],[x+bw*.8,y],[x+bw+3,y+h*.2-4]],'#7a7466');
   for(const cx of [x,x+bw-10])for(let yy=y+h*.24;yy<base-4;yy+=9)rect(cx,yy,10,6,'#bdb194');
   rect(x+bw/2-12,base-h*.48,24,h*.48,'#2a2622');ctx.fillStyle='#2a2622';ctx.beginPath();ctx.arc(x+bw/2,base-h*.48,12,Math.PI,0);ctx.fill();
   for(let k=0;k<3;k++)rect(x+bw/2-8+k*7,base-h*.36,2,h*.36,'#4a443c');rect(x+6,y+h*.26,bw-12,8,'#b6aa8c');if(b.label)text(b.label,x+bw/2,y+h*.26+7,6,'#3a3632','center');break;}
  case 'ecole':{// The École Militaire: a long low classical front, a central pavilion with a columned portico and a squat dome, rows of tall windows, a mansard.
   rect(x,y+h*.3,bw,h*.7,'#d8ccb0');ctx.fillStyle='#5d6c78';ctx.beginPath();ctx.moveTo(x,y+h*.3);ctx.lineTo(x+8,y+h*.18);ctx.lineTo(x+bw-8,y+h*.18);ctx.lineTo(x+bw,y+h*.3);ctx.closePath();ctx.fill();
   for(let wx=x+10;wx<x+bw-14;wx+=17){if(Math.abs(wx-(x+bw/2))<bw*.1)continue;win(wx,y+h*.4,9,h*.2);win(wx,y+h*.7,9,h*.2);}
   const cx=x+bw/2,pw=bw*.18;rect(cx-pw/2,y+h*.12,pw,h*.88,'#e2d8c0');poly([[cx-pw/2-3,y+h*.14],[cx,y+h*.02],[cx+pw/2+3,y+h*.14]],'#efe8d6');for(let k=0;k<5;k++)rect(cx-pw/2+5+k*(pw-12)/4,y+h*.18,4,h*.78,'#f2ecdc');
   ctx.fillStyle='#5d6c78';ctx.beginPath();ctx.arc(cx,y+h*.04,pw*.28,Math.PI,0);ctx.fill();if(b.label)text(b.label,cx,y+h*.36,7,'#3a3632','center');break;}
  case 'chatelet':{// The Châtelet's Fontaine du Palmier: a round basin with sphinxes spouting, a fluted column ringed with bronze bands, a gilded Victory on top.
   rect(x,y+h*.84,bw,h*.16,'#b8b19a');rect(x,y+h*.84,bw,2,'#d6cfba');ctx.fillStyle='#6fa8c4';ctx.beginPath();ctx.ellipse(x+bw/2,y+h*.86,bw*.42,h*.04,0,0,Math.PI*2);ctx.fill();
   rect(x+bw*.2,y+h*.74,bw*.6,h*.1,'#a39c86');for(const d of [-1,1])rect(x+bw/2+d*bw*.3-4,y+h*.72,8,6,'#8a8270');
   rect(x+bw/2-4,y+h*.2,8,h*.54,'#c9c2ac');for(let k=0;k<4;k++)rect(x+bw/2-5,y+h*(.3+k*.1),10,2,'#8a6a2a');rect(x+bw/2-6,y+h*.17,12,4,'#a39c86');
   ctx.fillStyle='#d9a441';ctx.beginPath();ctx.moveTo(x+bw/2,y);ctx.lineTo(x+bw/2+6,y+h*.17);ctx.lineTo(x+bw/2-6,y+h*.17);ctx.closePath();ctx.fill();rect(x+bw/2-9,y+h*.05,18,2,'#d9a441');
   ctx.strokeStyle='#9fd0e6';ctx.lineWidth=1.5;ctx.beginPath();for(const d of [-1,1]){ctx.moveTo(x+bw/2+d*bw*.3,y+h*.74);ctx.quadraticCurveTo(x+bw/2+d*bw*.42,y+h*.68,x+bw/2+d*bw*.4,y+h*.86);}ctx.stroke();ctx.lineWidth=1;
   break;}
  case 'fountain':{// An Alameda fountain: a stone basin and a tiered bowl, the water running green.
   rect(x,y+h*.55,bw,h*.45,'#b8b19a');rect(x,y+h*.55,bw,3,'#d6cfba');ctx.fillStyle='#58c46a';ctx.beginPath();ctx.ellipse(x+bw/2,y+h*.58,bw*.44,h*.12,0,0,Math.PI*2);ctx.fill();
   rect(x+bw*.42,y+h*.14,bw*.16,h*.5,'#a39c86');rect(x+bw*.3,y+h*.2,bw*.4,4,'#b8b19a');ctx.strokeStyle='#8ee07a';ctx.lineWidth=1.5;ctx.beginPath();for(const d of [-1,0,1]){const sw=Math.sin(time*4+d)*2;ctx.moveTo(x+bw/2,y+h*.12);ctx.quadraticCurveTo(x+bw/2+d*bw*.22+sw,y-h*.12,x+bw/2+d*bw*.34,y+h*.56);}ctx.stroke();ctx.lineWidth=1;break;}
  case 'museo':{// The Museo Nacional de Antropología: a broad concrete roof (the umbrella over the patio) on slim pillars, a carved frieze, the wall behind it dark.
   rect(x+6,y+h*.27,bw-12,h*.73,'#6f624a');for(let k=x+14;k<x+bw-14;k+=22)rect(k,y+h*.34,10,h*.4,'#8c7c5e');
   rect(x,y,bw,h*.27,b.color);rect(x-4,y-4,bw+8,6,'#e2d7b4');for(let k=x+8;k<x+bw-10;k+=16){rect(k,y+h*.08,8,5,'#a99a76');rect(k+3,y+h*.14,2,5,'#a99a76');}
   for(let k=0;k<5;k++)rect(x+k*(bw-14)/4,y+h*.27,14,h*.73,'#d8cdb0');rect(x+bw*.4,y+h*.62,bw*.2,h*.38,'#3f6a52');rect(x+bw*.48,y+h*.3,bw*.04,h*.32,'#cfc3a0');break;}
  case 'mfloat':{// A Día de Muertos parade float: a flatbed in marigold fringe with a painted figure on top (catrina, skeleton, alebrije or a marigold arch, by position).
   const v=Math.abs(Math.round(b.x/37))%4,c=b.color,wh='#f4f0e0',mg=['#f2a31c','#e5701b','#f7c63a'];
   rect(x,y+h*.6,bw,h*.26,c);rect(x,y+h*.6,bw,3,wh);for(let k=0;k<bw-6;k+=8){poly([[x+k,y+h*.86],[x+k+4,y+h*.99],[x+k+8,y+h*.86]],mg[(k/8|0)%3]);}
   if(v===0){poly([[x+bw*.3,y+h*.6],[x+bw*.5,y+h*.3],[x+bw*.7,y+h*.6]],c);ctx.fillStyle=wh;ctx.beginPath();ctx.arc(x+bw*.5,y+h*.22,h*.14,0,Math.PI*2);ctx.fill();rect(x+bw*.44,y+h*.19,3,3,'#2b2118');rect(x+bw*.54,y+h*.19,3,3,'#2b2118');rect(x+bw*.46,y+h*.27,bw*.08,2,'#2b2118');ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x+bw*.5,y+h*.1,bw*.3,h*.06,0,0,Math.PI*2);ctx.fill();for(const k of [.3,.5,.7])rect(x+bw*k-3,y+h*.02,6,6,mg[0]);}
   else if(v===1){ctx.fillStyle=wh;ctx.beginPath();ctx.arc(x+bw*.5,y+h*.2,h*.13,0,Math.PI*2);ctx.fill();rect(x+bw*.45,y+h*.17,3,3,'#2b2118');rect(x+bw*.54,y+h*.17,3,3,'#2b2118');rect(x+bw*.47,y+h*.26,bw*.06,2,'#2b2118');rect(x+bw*.48,y+h*.33,bw*.04,h*.27,wh);for(let k=0;k<3;k++)rect(x+bw*.4,y+h*.36+k*h*.07,bw*.2,2,wh);rect(x+bw*.3,y+h*.3,bw*.2,2,wh);rect(x+bw*.5,y+h*.3,bw*.2,2,wh);rect(x+bw*.26,y+h*.14,2,h*.18,wh);rect(x+bw*.72,y+h*.14,2,h*.18,wh);rect(x+bw*.3,y+h*.1,bw*.4,3,c);}
   else if(v===2){ctx.fillStyle='#d94b8a';ctx.beginPath();ctx.ellipse(x+bw*.45,y+h*.4,bw*.28,h*.17,0,0,Math.PI*2);ctx.fill();for(let k=0;k<5;k++)rect(x+bw*(.22+k*.1),y+h*.32,bw*.05,h*.16,['#2f9aa6','#f7c63a','#7b3f9e','#5c8a3c','#f2a31c'][k]);ctx.fillStyle='#2f9aa6';ctx.beginPath();ctx.ellipse(x+bw*.76,y+h*.3,bw*.12,h*.12,0,0,Math.PI*2);ctx.fill();poly([[x+bw*.7,y+h*.2],[x+bw*.68,y+h*.04],[x+bw*.74,y+h*.18]],'#f7c63a');poly([[x+bw*.8,y+h*.2],[x+bw*.84,y+h*.04],[x+bw*.84,y+h*.2]],'#f7c63a');rect(x+bw*.74,y+h*.28,3,3,'#2b2118');for(const k of [.28,.38,.52,.6])rect(x+bw*k,y+h*.54,4,h*.1,'#7b3f9e');ctx.strokeStyle='#f7c63a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+bw*.17,y+h*.4);ctx.quadraticCurveTo(x+bw*.05,y+h*.2,x+bw*.12,y+h*.1);ctx.stroke();ctx.lineWidth=1;}
   else{ctx.strokeStyle=mg[1];ctx.lineWidth=7;ctx.beginPath();ctx.arc(x+bw*.5,y+h*.6,bw*.34,Math.PI,0);ctx.stroke();ctx.lineWidth=1;for(let k=0;k<9;k++){const a=Math.PI+k*Math.PI/8;ctx.fillStyle=mg[k%3];ctx.beginPath();ctx.arc(x+bw*.5+Math.cos(a)*bw*.34,y+h*.6+Math.sin(a)*bw*.34,5,0,Math.PI*2);ctx.fill();}ctx.fillStyle=wh;ctx.beginPath();ctx.arc(x+bw*.5,y+h*.3,h*.11,0,Math.PI*2);ctx.fill();rect(x+bw*.46,y+h*.27,2,3,'#2b2118');rect(x+bw*.53,y+h*.27,2,3,'#2b2118');}
   for(const k of [.18,.8]){ctx.fillStyle='#22282b';ctx.beginPath();ctx.arc(x+bw*k,base-5,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a9094';ctx.beginPath();ctx.arc(x+bw*k,base-5,3,0,Math.PI*2);ctx.fill();}break;}
  case 'float':{// A parade float used as a barricade: a flatbed in crepe paper and bunting with a painted figure on top.
   rect(x,y+h*.5,bw,h*.36,b.color);rect(x,y+h*.5,bw,3,'#f4f0e0');for(let k=0;k<bw-6;k+=10)poly([[x+k,y+h*.86],[x+k+5,y+h*.98],[x+k+10,y+h*.86]],k%20?'#f4f0e0':'#b9402f');
   ctx.fillStyle=b.color;ctx.beginPath();ctx.ellipse(x+bw*.5,y+h*.3,bw*.2,h*.22,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f4f0e0';ctx.beginPath();ctx.arc(x+bw*.56,y+h*.24,3,0,Math.PI*2);ctx.fill();rect(x+bw*.3,y+h*.1,3,h*.2,'#ffd34d');rect(x+bw*.64,y+h*.1,3,h*.2,'#ffd34d');
   for(const k of [.18,.8]){ctx.fillStyle='#22282b';ctx.beginPath();ctx.arc(x+bw*k,base-5,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a9094';ctx.beginPath();ctx.arc(x+bw*k,base-5,3,0,Math.PI*2);ctx.fill();}break;}
  case 'choza':{// A chinampa hut: plank walls, a slanting tin roof, a door and a crate of marigolds.
   rect(x,y+h*.34,bw,h*.66,'#a98a5a');for(let xx=x+6;xx<x+bw;xx+=7)rect(xx,y+h*.34,1,h*.66,'#85693f');poly([[x-4,y+h*.36],[x+bw*.5,y],[x+bw+4,y+h*.36]],'#8a8f90');
   rect(x+bw*.58,y+h*.52,bw*.24,h*.48,'#3b2d1e');rect(x+bw*.1,y+h*.5,bw*.3,h*.22,'#d8c070');for(let k=0;k<3;k++)rect(x+bw*.1+k*bw*.1,y+h*.74,5,5,['#f2a21e','#e8761e','#f2c230'][k]);break;}
  case 'estacion':{// The Tren Ligero's stop: a raised platform under a canopy, a light-rail car standing at it (the way in, and the way out).
   rect(x,base-12,bw,12,'#a9a69b');rect(x,base-14,bw,3,'#cfcbbd');for(let xx=x+6;xx<x+bw-4;xx+=36)rect(xx,y+h*.14,4,h*.66,'#6b6f6e');rect(x-4,y+h*.1,bw+8,6,'#4a6c8a');rect(x-4,y+h*.1,bw+8,2,'#7fa8c9');
   rect(x+8,base-h*.62,bw-16,h*.5,'#eceae0');rect(x+8,base-h*.4,bw-16,h*.1,'#2f6fb0');for(let xx=x+18;xx<x+bw-26;xx+=30)rect(xx,base-h*.56,18,h*.18,'#2c3a42');rect(x+bw-26,base-h*.58,14,h*.22,'#2c3a42');
   ctx.fillStyle='#2b2b2b';for(const k of [.16,.84]){ctx.beginPath();ctx.arc(x+bw*k,base-13,3,0,Math.PI*2);ctx.fill();}break;}
  case 'wall':{// A garden retaining wall: dressed stone with a hedge on top.
   rect(x,y,bw,h,'#a39a88');for(let yy=y+8;yy<base-4;yy+=10)rect(x,yy,bw,1,'#857d6c');for(let xx=x+10;xx<x+bw;xx+=26)rect(xx,y+6,1,h-10,'#857d6c');rect(x-3,y-3,bw+6,6,'#c4baa4');
   ctx.fillStyle='#4f7d4a';for(let xx=x;xx<x+bw;xx+=14){ctx.beginPath();ctx.arc(xx+7,y-4,8,Math.PI,0);ctx.fill();}break;}
  case 'track':{// A section of the coaster's raised wooden track: posts to the street, a cross-brace with diagonal struts, the deck and its rails.
   const pw=14,hm=h*.28;for(const px of [x,x+bw/2-pw/2,x+bw-pw]){rect(px,y+8,pw,h-8,'#7a4e30');rect(px+2,y+8,3,h-8,'#946239');}
   rect(x,y+hm,bw,8,'#6a4228');ctx.strokeStyle='#5e3c24';ctx.lineWidth=3;ctx.beginPath();for(const [a,z] of [[x+pw,x+bw/2-pw/2],[x+bw/2+pw/2,x+bw-pw]]){ctx.moveTo(a,y+hm+8);ctx.lineTo(z,base);ctx.moveTo(z,y+hm+8);ctx.lineTo(a,base);}ctx.stroke();
   rect(x-3,y,bw+6,8,'#8a5a3a');rect(x-3,y+6,bw+6,2,'#4a2e1c');rect(x-3,y-7,bw+6,2,'#cfc3a2');for(let k=0;k<=4;k++)rect(x-2+k*(bw+2)/4,y-7,2,8,'#cfc3a2');break;}
  case 'wheelbase':{// The Ferris wheel's base: a machine house and the hub's A-frame (the wheel itself is a vehicle drawn in front).
   const hx=x+bw/2,hy=y+10,hh=h*.3;poly([[hx-6,hy],[hx+6,hy],[x+bw,base-hh],[x+bw-16,base-hh]],'#cfd2c8');poly([[hx-6,hy],[hx+6,hy],[x+16,base-hh],[x,base-hh]],'#cfd2c8');
   rect(x,base-hh,bw,hh,'#c9c3b0');rect(x,base-hh,bw,4,'#8d8f86');rect(x+bw*.4,base-hh*.7,bw*.2,hh*.7,'#2a2420');win(x+bw*.1,base-hh*.8,10,12);win(x+bw*.76,base-hh*.8,10,12);
   ctx.fillStyle='#8d8f86';ctx.beginPath();ctx.arc(hx,hy,9,0,Math.PI*2);ctx.fill();break;}
  case 'lifeguard':{// A lifeguard tower: a white cabin on stilts with a ladder and a flag.
   const cy=y+h*.04,ch=h*.34;for(const k of [.1,.78])rect(x+bw*k,cy+ch,bw*.12,h*.62,'#e8e2d2');rect(x+bw*.1,y+h*.62,bw*.8,3,'#d8553a');rect(x+bw*.28,cy+ch,bw*.08,h*.62,'#c9c3b0');
   rect(x-4,cy,bw+8,ch,'#e8e2d2');rect(x-4,cy,bw+8,5,'#d8553a');rect(x+4,cy+ch*.35,bw-8,ch*.4,'#2a3a42');rect(x+bw*.5,cy-18,2,18,'#4a4d48');poly([[x+bw*.5+2,cy-18],[x+bw*.5+16,cy-14],[x+bw*.5+2,cy-9]],'#d8553a');break;}
  case 'carousel':{// A carousel: striped canopy over painted horses on brass poles.
   rect(x+bw*.08,base-10,bw*.84,10,'#6a4a30');for(let k=0;k<5;k++){const px=x+bw*(.14+k*.18);rect(px,y+h*.28,2,h*.62,'#d9b45a');rect(px-3,base-h*.42+(Math.sin(time*3+k)*3),8,h*.2,k%2?'#f2f0e8':'#d9b45a');}
   for(let k=0;k<7;k++)poly([[x+bw*k/7,y+h*.28],[x+bw*(k+1)/7,y+h*.28],[x+bw/2+bw*.02*(k-3),y-2]],k%2?'#f2f0e8':'#c0392b');rect(x+bw/2-1,y-10,2,10,'#d9b45a');break;}
  case 'factory':{// A brick factory with a tall chimney and a long row of windows.
   rect(x,y,bw,h,'#7a4a3a');for(let yy=y+6;yy<base-6;yy+=8)rect(x,yy,bw,1,'#5e382c');for(let wx=x+8;wx<x+bw-14;wx+=18)for(let wy=y+h*.15;wy<base-26;wy+=26)win(wx,wy,12,16);
   rect(x+bw*.8,y-h*.35,bw*.1,h*.4,'#6a4034');rect(x+bw*.8-2,y-h*.35,bw*.1+4,4,'#4a2a22');rect(x+bw*.3,base-h*.3,bw*.16,h*.3,'#2c2422');break;}
  case 'sub':{// A WWII submarine alongside the pier: a long grey hull, conning tower and periscope, deck gun.
   ctx.fillStyle='#69736f';ctx.beginPath();ctx.ellipse(x+bw/2,base-h*.42,bw/2,h*.42,0,0,Math.PI*2);ctx.fill();rect(x+bw*.34,y-h*.2,bw*.2,h*.5,'#586260');rect(x+bw*.4,y-h*.55,2,h*.4,'#3f4846');rect(x+bw*.4,y-h*.55,10,2,'#3f4846');
   rect(x+bw*.72,base-h*.9,bw*.1,6,'#454e4c');rect(x+bw*.2,base-h*.56,bw*.6,2,'#7e8a85');text('MUSEUM',x+bw*.5,base-h*.18,8,'#e8e0c0','center');break;}
  case 'boxes':{// A stack of shipping containers, each box its own colour, ribbed doors, a lip at every seam.
   const bh=Math.max(8,h/Math.max(1,Math.round(h/(BOXES.h*C.cityScale))));for(let yy=base,k=0;yy>y+1;yy-=bh,k++){const c=BOXES.colors[(Math.round(b.x)+k*3)%BOXES.colors.length],t=Math.max(y,yy-bh);
    rect(x,t,bw,yy-t,c);for(let rx=x+4;rx<x+bw-3;rx+=6)rect(rx,t+3,2,yy-t-6,'#00000022');rect(x,t,bw,2,'#00000044');rect(x+bw-6,t+4,2,yy-t-8,'#d8d4c4');}break;}
  case 'buns':{// A Cheung Chau bun tower: a bamboo cone on a frame, clad in rows of white buns stamped red; empty once it has spilled them.
   const sp=bunsSpilled(b);rect(x+bw*.47,y-14,bw*.06,14,'#b39b55');
   for(let k=0;k<3;k++)rect(x+bw*(.1+k*.35),base-h*.12,bw*.08,h*.12,'#8a6d3b');
   poly([[x+bw*.5,y],[x+bw,base-h*.12],[x,base-h*.12]],'#c9b46a');for(let yy=y+10;yy<base-h*.14;yy+=12){const t=(yy-y)/(h*.88),hw=bw*.5*t;rect(x+bw*.5-hw,yy,hw*2,1,'#a08a4a');}
   if(!sp)for(let yy=y+14;yy<base-h*.16;yy+=13){const t=(yy-y)/(h*.88),hw=bw*.5*t-3;for(let bx=x+bw*.5-hw;bx<x+bw*.5+hw-6;bx+=10){ctx.fillStyle='#f3eee0';ctx.beginPath();ctx.arc(bx+5,yy,5,0,Math.PI*2);ctx.fill();rect(bx+4,yy-1,2,2,'#c0392b');}}
   break;}
  case 'freighter':{// An old cargo ship: dark hull, stacked containers, a bridge house at the stern and a funnel.
   poly([[x,y+h*.3],[x+bw,y+h*.3],[x+bw*.92,base],[x+bw*.06,base]],'#7a3a34');rect(x,y+h*.3,bw,4,'#2c2422');
   for(let k=0;k<5;k++)for(let r=0;r<2;r++)rect(x+bw*.1+k*bw*.13,y+h*.05+r*h*.12,bw*.12,h*.12,['#c0392b','#2f6f8f','#c9a441','#4f7d4a'][(k+r)%4]);
   rect(x+bw*.78,y-h*.25,bw*.16,h*.55,'#dcd7c4');rect(x+bw*.82,y-h*.45,bw*.07,h*.22,'#c0392b');break;}
  case 'sifery':{// The Staten Island Ferry, moored: a squat orange hull with a white double-decker house, a funnel and rows of windows.
   const wl=y+h*.58;poly([[x,wl-h*.3],[x+bw,wl-h*.3],[x+bw*.95,base],[x+bw*.05,base]],'#d9822b');rect(x,wl-h*.3,bw,5,'#2c2422');rect(x+bw*.05,base-h*.2,bw*.9,3,'#a85f19');
   rect(x+bw*.1,y+h*.1,bw*.8,wl-h*.3-y-h*.1,'#efe9d8');rect(x+bw*.16,y-h*.04,bw*.58,h*.16,'#efe9d8');
   for(let wx=x+bw*.13;wx<x+bw*.88;wx+=14)rect(wx,y+h*.24,8,7,'#3a5a68');for(let wx=x+bw*.19;wx<x+bw*.7;wx+=14)rect(wx,y+h*.02,8,6,'#3a5a68');
   rect(x+bw*.42,y-h*.3,bw*.1,h*.28,'#d9822b');rect(x+bw*.42,y-h*.3,bw*.1,5,'#2c2422');text('STATEN ISLAND FERRY',x+bw/2,wl-h*.33,8,'#f6efe0','center');break;}
  case 'portal':{// The Holland Tunnel's portal: a stone ventilation block with the arched mouth of the tunnel.
   rect(x,y,bw,h,'#8a8478');rect(x-4,y-4,bw+8,8,'#a39d8f');for(let yy=y+10;yy<base-6;yy+=11)rect(x,yy,bw,1,'#6f6a5f');
   ctx.fillStyle='#1c1a18';ctx.beginPath();ctx.moveTo(x+bw*.2,base);ctx.lineTo(x+bw*.2,base-h*.42);ctx.arc(x+bw/2,base-h*.42,bw*.3,Math.PI,0);ctx.lineTo(x+bw*.8,base);ctx.fill();
   ctx.strokeStyle='#d9cfae';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+bw/2,base-h*.42,bw*.3+3,Math.PI,0);ctx.stroke();ctx.lineWidth=1;rect(x+bw*.5-1,base-h*.5,2,h*.5,'#e7b932');
   text('HOLLAND TUNNEL',x+bw/2,y+h*.16,8,'#efe9d8','center');break;}
  case 'crabshack':{// A seafood restaurant: shingled roof, striped awning, a crab on the sign.
   rect(x,y+h*.25,bw,h*.75,b.color);poly([[x-5,y+h*.28],[x+bw/2,y-4],[x+bw+5,y+h*.28]],'#4a5e66');
   for(let k=0;k<6;k++)rect(x+bw*k/6,base-h*.5,bw/6,10,k%2?'#f2f0e8':'#c0392b');rect(x+bw*.3,base-h*.34,bw*.4,h*.34,'#2c2422');rect(x+bw*.36,y+h*.3,bw*.28,h*.14,'#e8dfc4');break;}
  case 'tallship':{// An old sailing ship: wooden hull, three masts, furled and set sails.
   poly([[x,base-h*.34],[x+bw,base-h*.34],[x+bw*.9,base-4],[x+bw*.08,base-4]],b.color);rect(x,base-h*.36,bw,4,'#3a2a20');
   for(let k=0;k<3;k++){const mx=x+bw*(.22+k*.28);rect(mx,y-h*.1,3,h*.76,'#3a2a20');poly([[mx+3,y+h*.02],[mx+bw*.2,y+h*.2],[mx+3,y+h*.34]],'#e8e0c0');poly([[mx-1,y+h*.3],[mx-bw*.16,y+h*.46],[mx-1,y+h*.6]],'#d9cfae');}break;}
  case 'shed':{// A low arched pier shed: ribbed barrel roof over a long wall with cargo doors.
   rect(x,y+h*.3,bw,h*.7,b.color);ctx.fillStyle=b.color;ctx.beginPath();ctx.ellipse(x+bw/2,y+h*.32,bw/2,h*.32,0,Math.PI,0);ctx.fill();
   ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(x+bw/2,y+h*.32,bw/2,h*.32,0,Math.PI,0);ctx.fill();
   for(let k=1;k<7;k++)rect(x+bw*k/7,y+h*.04+Math.abs(k-3.5)*4,2,h*.28,'#00000033');
   for(let k=0;k<3;k++)rect(x+bw*(.1+k*.3),base-h*.48,bw*.2,h*.48,'#2f3a40');rect(x,base-6,bw,6,'#5d6763');rect(x+bw*.45,y+h*.2,bw*.1,h*.1,'#e8dfc4');break;}
  case 'brick':{// Chinatown low-rise: painted brick, a painted balcony on every floor, a small pagoda hat on the roof corner.
   rect(x,y,bw,h,'#9b5443');for(let yy=y+6;yy<base-8;yy+=9)rect(x,yy,bw,1,'#7d4034');
   const floors=Math.max(2,Math.round(h/42)),fh=h/floors,paints=['#2f8f6a','#c9a441','#c0392b'];
   for(let f=0;f<floors;f++){const yy=y+f*fh;for(let wx=x+8;wx<x+bw-18;wx+=22)win(wx,yy+10,12,fh*.45);if(f>0){rect(x+3,yy,bw-6,4,paints[(f+Math.floor(b.x/90))%3]);for(let rx=x+5;rx<x+bw-8;rx+=6)rect(rx,yy+4,1,7,paints[(f+Math.floor(b.x/90))%3]);}}
   poly([[x-7,y+6],[x+9,y-9],[x+bw*.34,y-9],[x+bw*.34+14,y+6]],'#2f5a45');rect(x+bw*.1,y-14,4,6,'#c9a441');rect(x+bw*.5,y-3,bw*.4,3,'#3a2d2a');
   rect(x+bw*.3,base-26,bw*.38,26,'#3a2d2a');rect(x+bw*.3,base-26,bw*.38,3,paints[Math.floor(b.x/70)%3]);
   {const wa=thr(mood.lights,.4,.3);if(wa>0){ctx.globalAlpha=wa;for(let k=0;k<3;k++)rect(x+8+k*(bw-18)/2,y+h*.18,5,7,'#e8401a');ctx.globalAlpha=1;}}break;}
  case 'fireworks':{// A red shopfront with painted rockets and a gold sign; flashes now and then.
   rect(x,y,bw,h,'#a83a30');rect(x,y,bw,6,'#c9a441');for(let yy=y+10;yy<base-16;yy+=26)for(let wx=x+8;wx<x+bw-18;wx+=22)win(wx,yy,12,12);
   for(let k=0;k<3;k++){const rx=x+10+k*(bw-24)/2,ry=base-52;rect(rx,ry+6,5,24,'#e8dfc4');poly([[rx,ry+6],[rx+2.5,ry-4],[rx+5,ry+6]],'#c0392b');rect(rx+2,ry+30,1,8,'#c9a441');}
   rect(x+bw*.28,base-26,bw*.44,26,'#3a2d2a');
   if(Math.sin(time*3+b.x)>.8)burst(b.x+bw/2,y-8,'#ffd84f',2);break;}
  case 'store':{// A department store: stone front, columns, awnings, a cornice.
   rect(x,y,bw,h,b.color);rect(x-3,y-4,bw+6,8,'#8d8472');for(let cx2=x+8;cx2<x+bw-8;cx2+=24){rect(cx2,y+14,5,h-34,'#e8dfc8');}
   for(let yy=y+18;yy<base-44;yy+=30)for(let wx=x+16;wx<x+bw-24;wx+=24)win(wx,yy,12,18);
   for(let k=0;k<4;k++)rect(x+4+k*(bw-8)/4,base-34,(bw-8)/4-2,8,['#b9473b','#e8dfc8'][k%2]);rect(x+bw*.35,base-24,bw*.3,24,'#2f3a40');break;}
  case 'hotel':{rect(x,y,bw,h,b.color);rect(x-2,y-6,bw+4,8,'#e8dfc8');for(let yy=y+10;yy<base-34;yy+=22)for(let wx=x+8;wx<x+bw-14;wx+=16)win(wx,yy,9,12);
   rect(x+bw*.3,base-28,bw*.4,28,'#2f3a40');rect(x+bw*.25,base-34,bw*.5,6,'#b9473b');break;}
  // The Harbour Bridge's granite pylons: banded courses, a pair of tall arched openings and a stepped lookout on top.
  case 'pylon':{const leg=BR.leg+8,sl=BR.slab,g='#b9ad94',d='#a19479';for(const lx of [x,x+bw-leg]){rect(lx,y,leg,h,g);for(let yy=y+sl+12;yy<base;yy+=16)rect(lx,yy,leg,2,d);}
   rect(x,y,bw,sl,g);rect(x-4,y,bw+8,6,'#cfc4aa');rect(x+bw*.2,y-12,bw*.6,12,g);rect(x+bw*.32,y-20,bw*.36,8,'#cfc4aa');rect(x+leg+4,y+sl,bw-2*leg-8,4,d);break;}
  case 'piling':{rect(x,y,bw,h,'#5b4a3a');for(let yy=y+8;yy<base;yy+=18)rect(x-1,yy,bw+2,3,'#3f342a');rect(x-2,y,bw+4,4,'#7a6048');break;}
  case 'ferry':{// The Ferry Building's long hall: a ground-floor arcade of big arches, a row of arched windows above, a cornice and a low roof with a skylight.
   const top=y+h*.14,mid=y+h*.5,dark='#2a3a42',trim='#b3a688',arch=(ax:number,ay:number,aw:number,ah:number,col:string)=>{rect(ax,ay+aw/2,aw,ah-aw/2,col);ctx.fillStyle=col;ctx.beginPath();ctx.arc(ax+aw/2,ay+aw/2,aw/2,Math.PI,0);ctx.fill();};
   rect(x,top,bw,base-top,b.color);poly([[x-4,top],[x+10,y+2],[x+bw-10,y+2],[x+bw+4,top]],'#7d6f5c');rect(x+bw*.2,y+h*.04,bw*.6,h*.06,'#9fb3b8');
   rect(x-5,top-3,bw+10,5,trim);rect(x-3,mid-3,bw+6,4,trim);rect(x-3,base-4,bw+6,4,trim);
   const bays=Math.max(3,Math.round(bw/30)),bayW=bw/bays;
   for(let k=0;k<bays;k++){const bx=x+k*bayW;arch(bx+bayW*.18,mid+6,bayW*.64,base-mid-10,dark);arch(bx+bayW*.28,top+8,bayW*.44,mid-top-16,dark);rect(bx,top,2,base-top,trim);}
   break;}
  case 'concourse':{// The Main Concourse hall: a long stone block under a vaulted roof, big arched windows, the ceiling's green showing at the eaves.
   rect(x,y+h*.2,bw,h*.8,'#b7ab8d');rect(x-3,y+h*.2-4,bw+6,6,'#a39877');ctx.fillStyle='#3f7d78';ctx.beginPath();ctx.ellipse(x+bw/2,y+h*.22,bw/2,h*.22,0,Math.PI,0);ctx.fill();
   for(let wx=x+bw*.1;wx<x+bw*.88;wx+=bw*.2){rect(wx,y+h*.42,bw*.12,h*.58,'#2c3a42');ctx.fillStyle='#2c3a42';ctx.beginPath();ctx.arc(wx+bw*.06,y+h*.42,bw*.06,Math.PI,0);ctx.fill();rect(wx+bw*.06-1,y+h*.42,2,h*.58,'#6b7f86');}
   if(b.hpNow<b.hp*.5)poly([[x+bw*.3,y+h*.2],[x+bw*.4,y+h*.6],[x+bw*.34,y+h]],'#4a5a60');text('MAIN CONCOURSE',x+bw/2,y+h*.34,8,'#f1e6c0','center');break;}
  case 'rink':{// Wollman Rink: pale ice inside low boards, skaters circling, the lodge's roof at the back.
   rect(x,y+h*.5,bw,h*.5,'#c9dde6');rect(x,y+h*.5,bw,3,'#7f9aa6');rect(x,base-4,bw,4,'#6f8a96');rect(x,y+h*.5,3,h*.5,'#6f8a96');rect(x+bw-3,y+h*.5,3,h*.5,'#6f8a96');
   rect(x+bw*.3,y,bw*.4,h*.5,'#8a7560');poly([[x+bw*.26,y],[x+bw*.5,y-h*.25],[x+bw*.74,y]],'#5a4a3c');
   for(let k=0;k<4;k++){const sx=x+8+((time*(26+k*7)+k*53)%(bw-16));rect(sx,base-h*.35,3,h*.3,['#d94f4f','#3d7fd9','#e8b83d','#7a3df0'][k]);rect(sx-1,base-h*.4,5,4,'#e9c39a');}
   text('WOLLMAN RINK',x+bw/2,y+h*.4,7,'#efe9d8','center');break;}
  case 'bethesda':{// Bethesda Terrace: broad stone steps up to a balustraded terrace and the fountain with its angel.
   for(let k=0;k<4;k++)rect(x+k*bw*.08,base-(k+1)*h*.18,bw-k*bw*.16,h*.18,k%2?'#c9bd9f':'#d6cbb0');
   rect(x+bw*.3,y,bw*.4,h*.2,'#c9bd9f');for(let bx=x+bw*.3;bx<x+bw*.7;bx+=7)rect(bx,y-5,3,6,'#ece3c8');rect(x+bw*.3,y-6,bw*.4,2,'#ece3c8');
   rect(x+bw*.47,y-18,bw*.06,14,'#9fb3b8');ctx.fillStyle='#bfd8e0';ctx.beginPath();ctx.ellipse(x+bw*.5,y-18,bw*.1,4,0,0,Math.PI*2);ctx.fill();
   rect(x+bw*.49,y-34,2,16,'#d8d2bc');poly([[x+bw*.49-8,y-26],[x+bw*.5,y-34],[x+bw*.5+8,y-26],[x+bw*.5,y-22]],'#d8d2bc');break;}
  case 'gapstow':{// Gapstow Bridge: a low stone arch over the Pond.
   rect(x,y,bw,h*.22,'#8a8f86');rect(x,y-4,bw,5,'#a4a99d');for(let bx=x+4;bx<x+bw-6;bx+=10)rect(bx,y-9,3,6,'#8a8f86');
   rect(x+bw*.1,y+h*.22,bw*.8,h*.2,'#7e8379');ctx.fillStyle='#233a46';ctx.beginPath();ctx.arc(x+bw/2,base,bw*.34,Math.PI,0);ctx.fill();ctx.strokeStyle='#a4a99d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+bw/2,base,bw*.34+3,Math.PI,0);ctx.stroke();ctx.lineWidth=1;break;}
  case 'subentry':{// The subway entrance: a green-railed stair kiosk with a globe lamp and the Q's yellow disc.
   rect(x,y+h*.25,bw,h*.75,'#4a5a52');rect(x-4,y+h*.25-5,bw+8,7,'#37443d');ctx.fillStyle='#14201c';ctx.beginPath();ctx.moveTo(x+bw*.26,base);ctx.lineTo(x+bw*.26,base-h*.46);ctx.lineTo(x+bw*.74,base-h*.46);ctx.lineTo(x+bw*.74,base);ctx.fill();
   for(let k=0;k<4;k++)rect(x+bw*.28,base-4-k*h*.1,bw*.44,2,'#2e3d36');rect(x+bw*.08,y-h*.25,3,h*.5,'#37443d');rect(x+bw*.08-5,y-h*.3,13,10,'#d9e8c0');
   ctx.fillStyle='#f2c230';ctx.beginPath();ctx.arc(x+bw*.8,y+h*.5,9,0,Math.PI*2);ctx.fill();text('Q',x+bw*.8,y+h*.5+4,10,'#222','center');text('SUBWAY',x+bw*.5,y+h*.2,8,'#e8f0d8','center');break;}
  case 'zoopen':{// A zoo enclosure: a low stone wall, an iron fence and a bare yard.
   rect(x,base-h*.35,bw,h*.35,'#7a6a4a');for(let fx=x+3;fx<x+bw-3;fx+=8)rect(fx,y,2,h*.65,'#2f3a34');rect(x,y,bw,2,'#2f3a34');rect(x,y+h*.3,bw,1,'#2f3a34');break;}
  default:facade(b,x,y,h,false);}}
// The pier: a plank deck on pilings in place of the suspension bridge. Falling spans swing down about their west end and go under.
function drawPier(){if(!spans.length)return;const y=spans[0].y;
 for(const s of spans){const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;
  if(s.alive){ctx.globalAlpha=1;for(let px=a+6;px<z-4;px+=48){rect(px,y+R.deckThick,8,Math.max(0,bedAt(s.x0+(px-a))-y-R.deckThick+6),'#4b3c2e');}
   rect(a,y,z-a,R.deckThick,'#7a6048');rect(a,y,z-a,3,'#9a7e5e');for(let px=a;px<z;px+=14)rect(px,y+3,1,R.deckThick-3,'#4b3c2e');rect(a,y-9,z-a,2,'#6a5440');for(let px=a;px<z;px+=36)rect(px,y-9,3,9,'#6a5440');
   if(s.hp<s.max*.5)for(let px=a+14;px<z-14;px+=34)poly([[px,y],[px+6,y+R.deckThick],[px+2,y+R.deckThick],[px-3,y+2]],'#2b2118');}
  else if(s.fall<1){const ang=Math.min(1,s.fall*1.6)*.9,drop=s.fall*100;ctx.save();ctx.translate(a,y+drop);ctx.rotate(ang);ctx.globalAlpha=1-Math.max(0,s.fall-.6)*2.5;rect(0,0,z-a,R.deckThick,'#7a6048');rect(0,0,z-a,3,'#9a7e5e');ctx.restore();ctx.globalAlpha=1;}}}
// Lantern strings: a sagging rope between two rooftops with paper lanterns; burning ones flicker, burnt ones are gone.
function drawLanterns(){for(const s of strings){const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;if(s.fall!==undefined&&s.fall>1.1)continue;const drop=s.fall===undefined?0:s.fall*s.fall*330,y0=groundAt(s.x0)-s.h+drop,y1=groundAt(s.x1)-s.h+drop,sag=16;if(s.fall!==undefined)ctx.globalAlpha=Math.max(0,1-s.fall/1.1);
  ctx.strokeStyle='#2b2118';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(a,y0);ctx.quadraticCurveTo((a+z)/2,(y0+y1)/2+sag*2,z,y1);ctx.stroke();
  for(let i=0;i<s.n;i++){const t=(i+.5)/s.n,x=a+(z-a)*t,y=(1-t)*(1-t)*y0+2*(1-t)*t*((y0+y1)/2+sag*2)+t*t*y1,lit=s.burn[i]>0;
   if(s.lit[i]&&!lit)continue;
   if(lit){const f=Math.sin(time*18+i)>0;poly([[x-6,y+8],[x-3,y-6-(f?5:0)],[x,y+2],[x+3,y-9+(f?4:0)],[x+6,y+8]],f?'#ffb13b':'#e8401a');rect(x-3,y+2,6,6,'#ffd84f');}
   else{rect(x-1,y,2,3,'#2b2118');rect(x-4,y+3,8,9,i%2?'#c0392b':'#d94f3f');rect(x-4,y+3,8,2,'#c9a441');rect(x-4,y+10,8,2,'#c9a441');}}
  ctx.lineWidth=1;ctx.globalAlpha=1;}}
// Papel picado: a sagging string of cut-paper flags between two buildings; a burning one is eaten by a paper flame that runs away from the end it started at.
function drawPicados(){const cols=['#e0457b','#f2a31c','#2f9aa6','#f7d13a','#7b3f9e','#5c9a3c'];for(const s of picados){if(s.state==='gone')continue;const a=s.x0-camera,z=s.x1-camera;if(z<-40||a>viewW()+40)continue;
  const y0=groundAt(s.x0)-s.h,y1=groundAt(s.x1)-s.h,sag=PICADO.sag,prog=s.state==='burning'?1-s.t/PICADO.burn:0;
  ctx.strokeStyle='#4a3a2a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(a,y0);ctx.quadraticCurveTo((a+z)/2,(y0+y1)/2+sag*2,z,y1);ctx.stroke();
  for(let i=0;i<s.n;i++){const t=(i+.5)/s.n,x=a+(z-a)*t,y=(1-t)*(1-t)*y0+2*(1-t)*t*((y0+y1)/2+sag*2)+t*t*y1,d=s.from===0?t:1-t;
   if(s.state==='burning'&&d<prog)continue;
   if(s.state==='burning'&&d<prog+.14){const f=Math.sin(time*20+i)>0;poly([[x-6,y+12],[x-3,y-4-(f?6:0)],[x,y+4],[x+3,y-8+(f?4:0)],[x+6,y+12]],f?'#ffb13b':'#e8401a');rect(x-3,y+4,6,6,'#ffd84f');continue;}
   const c=cols[(i+(s.x0|0))%cols.length],sw=Math.sin(time*2+i)*1.2;rect(x-6+sw,y+1,12,14,c);rect(x-2+sw,y+4,4,4,'#f4f0e0');rect(x-5+sw,y+9,2,3,'#f4f0e0');rect(x+3+sw,y+9,2,3,'#f4f0e0');rect(x-6+sw,y+13,2,2,'#f4f0e0');rect(x+4+sw,y+13,2,2,'#f4f0e0');}
  ctx.lineWidth=1;}}
function drawSprays(){for(const p of sprays){ctx.globalAlpha=Math.min(1,p.life*1.4);rect(p.x-camera,p.y,3,3,'#bfe8ff');}ctx.globalAlpha=1;}
// The campaign target: the central crystal, the Ferry Building clock tower, or the SFPD command post.
function drawObjectiveArt(o:NonNullable<typeof objective>){const x=o.x-camera,gy=groundAt(o.x);
 if(o.art==='pyramid'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h;
  // A very tall narrow pyramid with two wings at mid height and a long spire.
  poly([[x-w/2,gy],[x+w/2,gy],[x+w*.1,top+o.h*.06],[x-w*.1,top+o.h*.06]],'#e1e4de');poly([[x,gy],[x+w/2,gy],[x+w*.1,top+o.h*.06],[x,top]],'#c9cdc7');
  rect(x-w*.63,gy-o.h*.52,w*.16,o.h*.34,'#cfd3cc');rect(x+w*.47,gy-o.h*.52,w*.16,o.h*.34,'#b9bdb6');rect(x-1,top-o.h*.08,3,o.h*.1,'#9aa0a2');
  for(let yy=top+o.h*.12;yy<gy-14;yy+=o.h*.045)rect(x-w*(.08+.4*(yy-top)/o.h),yy,w*(.16+.8*(yy-top)/o.h),2,'#aeb4b2');
  if(hp<.66)poly([[x-w*.12,top+o.h*.3],[x-w*.02,top+o.h*.5],[x-w*.16,top+o.h*.6],[x+w*.02,top+o.h*.75]],'#3a4448');
  if(hp<.33)poly([[x+w*.12,top+o.h*.2],[x+w*.04,top+o.h*.4],[x+w*.2,top+o.h*.55]],'#2c3638');
  text(o.label,x,top-o.h*.12,10,'#3b504a','center');return;}
 if(o.art==='cutter'&&o.ship){const s=o.ship,wl=waterAt(o.x)??C.ground,w=s.w,hp=o.hp/o.maxHP;
  if(shipSunk(s))return;
  // Everything above the waterline, clipped there so a sinking hull goes under the surface. It rides high at the bow, lists as it goes.
  ctx.save();ctx.beginPath();ctx.rect(x-w,wl-1400,w*2,1400);ctx.clip();ctx.translate(x,wl+s.sink*(s.h+s.deck));ctx.rotate(s.list);
  const big=s.scale>1.5;
  if(big){
   // Aircraft carrier: a long grey hull with an angled bow, a flat flight deck with a centre line, the island with its mast and radar on the
   // starboard side, parked jets, and the waterline stripe.
   const dk=s.deck,top=-dk;poly([[-w/2,top+2],[w/2-w*.05,top+2],[w/2,top+dk*.45],[w*.4,s.h],[-w/2+w*.05,s.h]],'#7d878b');
   poly([[-w/2,top+2],[w/2-w*.05,top+2],[w/2,top+dk*.45],[w/2-w*.06,top+dk*.45],[-w/2,top+dk*.45]],'#9aa4a8');
   rect(-w/2+w*.015,-dk*.1,w*.97,5,'#9b3a32');rect(-w/2,top-6,w*.99,8,'#3b4448');rect(-w/2,top-6,w*.99,2,'#aeb6b9');
   for(let x=-w*.46;x<w*.44;x+=w*.07)rect(x,top-3,w*.035,2,'#e8e3c9');
   for(let k=0;k<6;k++){const jx=-w*.4+k*w*.095+(k>2?w*.2:0);poly([[jx,top-6],[jx+w*.06,top-6],[jx+w*.045,top-14],[jx+w*.02,top-16],[jx+w*.005,top-9]],'#5d676b');rect(jx+w*.02,top-20,2,4,'#46505a');}
   rect(w*.06,top-dk*.9,w*.07,dk*.9,'#aab3b6');rect(w*.05,top-dk*1.15,w*.09,dk*.3,'#8c979b');rect(w*.07,top-dk*1.05,w*.05,dk*.1,'#27414e');
   rect(w*.095,top-dk*1.9,2,dk*.75,'#3f4a4e');rect(w*.07,top-dk*1.6,w*.05,2,'#3f4a4e');rect(w*.1,top-dk*1.35,w*.02,2,'#c23b3b');
   rect(-w/2+6,top+dk*.55,w*.9,3,'#5d686c');
  }else{poly([[-w/2,-s.deck*.62],[w/2-w*.1,-s.deck],[w/2,-s.deck*.5],[w*.36,s.h],[-w/2+w*.06,s.h]],'#e9ecee');poly([[w*.18,-s.deck*.9],[w/2,-s.deck*.5],[w*.4,s.h*.2],[w*.14,-s.deck*.3]],'#d6452f');rect(-w/2+4,-s.deck*.2,w*.9,4,'#25415f');
  rect(-w*.2,-s.deck-s.deck*1.15,w*.34,s.deck*1.15,'#dfe3e5');rect(-w*.17,-s.deck-s.deck*.95,w*.28,s.deck*.32,'#27414e');rect(-w*.05,-s.deck-s.deck*1.9,3,s.deck*.8,'#3f4a4e');rect(-w*.1,-s.deck-s.deck*1.5,w*.12,3,'#3f4a4e');
  rect(w*.2,-s.deck-s.deck*.3,w*.12,s.deck*.3,'#a9b2b5');rect(w*.26,-s.deck-s.deck*.22,w*.14,3,'#5a6366');rect(-w*.42,-s.deck-s.deck*.4,w*.1,s.deck*.4,'#e8873a');}
  if(hp<.66)poly([[-w*.1,-s.deck],[-w*.04,-s.deck*.2],[-w*.14,s.deck*.1]],'#2c3638');if(hp<.33)for(let k=0;k<3;k++)rect(-w*.2+k*w*.18,-s.deck-s.deck*1.2-((time*30+k*17)%30),4,4,'#555c60');
  ctx.restore();rect(x-w*.55,wl-2,w*1.1,3,'#cfe3ec');
  if(s.sinking&&s.sink<1)for(let k=0;k<4;k++)rect(x-w*.4+k*w*.25+Math.sin(time*5+k)*6,wl-4-((time*40+k*23)%24),4,4,'#e8f4f8');
  text(o.label,x,wl-s.deck-s.deck*2.4,10,'#3b504a','center');return;}
 if(o.art==='clock'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#ddd2b5',trim='#b3a688',dark='#2a3a42';
  // The Ferry Building's campanile: a tall plain shaft with corner pilasters, the clock stage with its big face, an open arched
  // belfry, a stepped lantern and a pyramid cap with the flagpole.
  rect(x-w/2,top+o.h*.36,w,o.h*.64,stone);rect(x-w/2,top+o.h*.36,5,o.h*.64,trim);rect(x+w/2-5,top+o.h*.36,5,o.h*.64,trim);
  for(let yy=top+o.h*.46;yy<gy-24;yy+=o.h*.13){rect(x-5,yy,10,16,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(x,yy,5,Math.PI,0);ctx.fill();}
  rect(x-w/2-4,top+o.h*.36-4,w+8,6,trim);
  rect(x-w/2-2,top+o.h*.14,w+4,o.h*.22,stone);rect(x-w/2-5,top+o.h*.14-4,w+10,6,trim);
  const cy=top+o.h*.25;ctx.fillStyle='#f4ecd0';ctx.beginPath();ctx.arc(x,cy,w*.34,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#2b2118';ctx.lineWidth=2;ctx.stroke();
  const m=time*.8;ctx.beginPath();ctx.moveTo(x,cy);ctx.lineTo(x+Math.cos(m)*w*.24,cy+Math.sin(m)*w*.24);ctx.moveTo(x,cy);ctx.lineTo(x+Math.cos(m*12)*w*.16,cy+Math.sin(m*12)*w*.16);ctx.stroke();ctx.lineWidth=1;
  rect(x-w/2+4,top,w-8,o.h*.14,stone);for(const k of [-1,0,1]){const ax=x+k*w*.26-5;rect(ax,top+12,10,o.h*.14-14,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(ax+5,top+12,5,Math.PI,0);ctx.fill();}
  rect(x-w/2+1,top-4,w-2,6,trim);rect(x-w*.32,top-26,w*.64,22,stone);rect(x-w*.36,top-28,w*.72,4,trim);for(const k of [-1,1])rect(x+k*w*.14-3,top-22,6,14,dark);
  rect(x-w*.2,top-40,w*.4,12,stone);poly([[x-w*.24,top-40],[x,top-78],[x+w*.24,top-40]],'#9a8a6c');rect(x-1,top-102,2,26,'#c9a441');rect(x+1,top-102,10,6,'#e8e2d2');
  if(hp<.66)poly([[x-w*.2,gy-o.h*.9],[x-w*.12,gy-o.h*.6],[x-w*.25,gy-o.h*.45],[x-w*.05,gy-o.h*.3],[x-w*.14,gy-o.h*.7]],'#293e44');
  if(hp<.33)poly([[x+w*.2,gy-o.h*.8],[x+w*.1,gy-o.h*.55],[x+w*.26,gy-o.h*.3],[x+w*.12,gy-o.h*.2]],'#283b3f');
  text(o.label,x,gy-o.h-112,10,'#3b504a','center');return;}
 if(o.art==='tocho'){drawTocho(o,x,gy);return;}if(o.art==='ichigaya'){drawIchigaya(o,x,gy);return;}
 if(o.art==='kidotai'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h;// Shimbashi (TYO card 4): the riot-police bus depot: a corrugated shed, three navy-and-white riot buses with grilled windows nosed out of it.
  rect(x-w/2,top,w,o.h,'#6f7a80');for(let k=x-w/2;k<x+w/2;k+=6)rect(k,top,2,o.h*.35,'#5d676c');rect(x-w/2-6,top-6,w+12,8,'#4a5459');
  for(let k=0;k<3;k++){const bx=x-w/2+10+k*(w-20)/3,bw=(w-20)/3-8;rect(bx,gy-34,bw,30,'#22345a');rect(bx,gy-22,bw,6,'#e8ecef');for(let j=0;j<3;j++)rect(bx+4+j*(bw-8)/3,gy-31,(bw-8)/3-3,8,'#9fb6c4');
   for(let j=0;j<bw;j+=3)rect(bx+j,gy-31,1,8,'#2b2f33');rect(bx+3,gy-6,8,6,'#1a1a1a');rect(bx+bw-11,gy-6,8,6,'#1a1a1a');if(Math.sin(time*8+k)>0)rect(bx+bw/2-3,gy-37,6,3,'#e8401a');}
  rect(x-10,top+8,20,22,'#d9d4c6');poly([[x-7,top+11],[x+7,top+11],[x+7,top+22],[x,top+28],[x-7,top+22]],'#22345a');
  if(hp<.66)poly([[x-w*.3,top],[x-w*.24,top+o.h*.4],[x-w*.33,top+o.h*.55],[x-w*.2,top+o.h*.7]],'#2a3136');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-8-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-14,10,'#3b504a','center');return;}
 if(o.art==='command'){const w=o.w,hp=o.hp/o.maxHP;
  rect(x-w/2,gy-o.h,w,o.h,'#4d5a68');rect(x-w/2-4,gy-o.h-6,w+8,8,'#394552');for(let wx=x-w/2+10;wx<x+w/2-20;wx+=26)rect(wx,gy-o.h+14,16,12,Math.sin(time*2+wx)>-.8?'#8fb0bd':'#2a3a42');
  for(let k=0;k<5;k++)rect(x-w/2+8+k*(w-24)/4,gy-12,10,12,'#d9b45a');
  rect(x-1,gy-o.h-44,2,38,'#c9c9c0');poly([[x+1,gy-o.h-44],[x+24,gy-o.h-38],[x+1,gy-o.h-30]],'#3a5a8a');
  const bl=Math.sin(time*6)>0;rect(x-w/2+6,gy-o.h-12,14,6,bl?'#e8401a':'#3a5a8a');rect(x+w/2-20,gy-o.h-12,14,6,bl?'#3a5a8a':'#e8401a');
  rect(x-w*.18,gy-o.h*.55,w*.36,o.h*.55,'#2f3a40');text('SFPD',x,gy-o.h*.2,10,'#e8dfc8','center');
  if(hp<.66)poly([[x-w*.3,gy-o.h],[x-w*.24,gy-o.h*.5],[x-w*.33,gy-o.h*.3],[x-w*.18,gy-o.h*.1],[x-w*.22,gy-o.h*.6]],'#1f2a30');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,gy-o.h-8-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,gy-o.h-52,10,'#3b504a','center');return;}
 if(o.art==='fort'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,sand='#c8aa7d',dark='#8c7352',shade='#a98d62';
  // Castle Clinton: a low round sandstone fort, its walls battered (sloped) with a row of embrasures and a crenellated parapet, an arched gate on the landward side.
  poly([[x-w/2,gy],[x-w/2+10,top+8],[x+w/2-10,top+8],[x+w/2,gy]],sand);poly([[x+w*.18,gy],[x+w*.18+4,top+8],[x+w/2-10,top+8],[x+w/2,gy]],shade);
  rect(x-w/2+6,top,w-12,10,dark);for(let cx=x-w/2+8;cx<x+w/2-16;cx+=18){if(hp<.4&&Math.sin(cx*.31)>.2)continue;rect(cx,top-9,11,10,sand);}
  for(let ex=x-w/2+24;ex<x+w/2-30;ex+=34)rect(ex,top+22,8,14,'#4a3d2a');
  rect(x-13,gy-o.h*.52,26,o.h*.52,'#2b2118');ctx.fillStyle='#2b2118';ctx.beginPath();ctx.arc(x,gy-o.h*.52,13,Math.PI,0);ctx.fill();
  rect(x-1,top-44,2,36,'#c9c9c0');poly([[x+1,top-44],[x+22,top-38],[x+1,top-31]],'#3a5a8a');
  if(hp<.66)poly([[x-w*.3,top+8],[x-w*.25,top+o.h*.5],[x-w*.34,top+o.h*.7],[x-w*.2,gy-4],[x-w*.22,top+o.h*.4]],'#6e5a3c');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-14-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-52,10,'#3b504a','center');return;}
 if(o.art==='arena'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,conc='#bdb8aa',shade='#98948a',dark='#4f5457',olive='#6b7a4a';
  // Madison Square Garden: a wide concrete drum under a low cable-net roof, a ribbon of marquee lights and the name over the doors; the Army's field HQ at its foot (tents, a command truck, a mast and flag).
  rect(x-w/2,top+o.h*.2,w,o.h*.8,conc);rect(x+w*.22,top+o.h*.2,w*.28,o.h*.8,shade);rect(x-w/2-5,top+o.h*.14,w+10,o.h*.1,dark);
  ctx.fillStyle=dark;ctx.beginPath();ctx.ellipse(x,top+o.h*.15,w*.48,o.h*.14,0,Math.PI,0);ctx.fill();ctx.fillStyle='#7c8588';ctx.beginPath();ctx.ellipse(x,top+o.h*.15,w*.4,o.h*.09,0,Math.PI,0);ctx.fill();
  for(let k=-5;k<=5;k++)rect(x+k*w*.085,top+o.h*.24,4,o.h*.6,'#a7a296');rect(x-w/2,top+o.h*.52,w,6,'#2a3236');
  for(let k=0;k<22;k++)rect(x-w/2+6+k*(w-14)/21,top+o.h*.53,3,3,(Math.floor(time*3+k)%3)?'#ffd34d':'#7a6a2a');
  for(const d of [-.28,0,.28]){rect(x+d*w-12,gy-o.h*.34,24,o.h*.34,'#1d2428');}
  rect(x-w*.36,top+o.h*.36,w*.72,o.h*.12,'#1f2b30');text('MADISON SQUARE GARDEN',x,top+o.h*.46,7,'#f4e9c2','center');
  const tent=(tx:number,tw:number)=>{poly([[tx,gy],[tx+tw*.15,gy-24],[tx+tw*.85,gy-24],[tx+tw,gy]],olive);poly([[tx+tw*.15,gy-24],[tx+tw/2,gy-34],[tx+tw*.85,gy-24]],'#56633a');rect(tx+tw*.4,gy-14,tw*.2,14,'#2b3320');};
  tent(x-w/2-96,52);tent(x-w/2-40,44);
  const hx=x+w/2+12;rect(hx,gy-20,48,14,olive);rect(hx+30,gy-30,18,12,olive);rect(hx+33,gy-28,12,7,'#9cc4d6');rect(hx+4,gy-6,7,6,'#1a1a1a');rect(hx+34,gy-6,7,6,'#1a1a1a');text('ARMY',hx+16,gy-10,6,'#e8e2d2','center');
  rect(hx+56,gy-70,2,64,'#c9c9c0');poly([[hx+58,gy-70],[hx+80,gy-63],[hx+58,gy-56]],'#2f4f78');rect(hx+8,gy-44,1,24,'#c9c9c0');rect(hx+3,gy-44,11,1,'#c9c9c0');
  text('FIELD HQ',hx+22,gy-34,6,'#3b504a','center');
  if(hp<.66)poly([[x-w*.3,top+o.h*.2],[x-w*.24,top+o.h*.5],[x-w*.33,top+o.h*.7],[x-w*.18,gy-6],[x-w*.22,top+o.h*.45]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-30,10,'#3b504a','center');return;}
 if(o.art==='nave'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#d8ccb0',trim='#eee6d2',olive='#56633a',col=gy-o.h*.42,cor=corr.get(o)?.stacks??0;
  // The Grand Palais: a long glass barrel vault on a green iron frame over the stone colonnade, the dome-topped central pavilion with its quadriga; the army's field HQ
  // inside (armour and tents through the arches, a mast and the tricolour). Acid shows as a green bloom on the ironwork and broken panes.
  rect(x-w/2,col,w,gy-col,stone);rect(x-w/2-4,col-5,w+8,6,trim);
  for(let cx=x-w/2+8;cx<x+w/2-6;cx+=14){rect(cx,col+4,5,gy-col-10,trim);}
  for(const d of [-.3,0,.3]){const px=x+d*w;rect(px-16,gy-o.h*.3,32,o.h*.3,'#2f3a40');ctx.fillStyle='#2f3a40';ctx.beginPath();ctx.arc(px,gy-o.h*.3,16,Math.PI,0);ctx.fill();rect(px-12,gy-12,24,10,olive);rect(px-4,gy-17,14,4,olive);}
  const vt=top+o.h*.12,frame=cor?['#3f5a48','#5f7f3a','#6f9a2a'][Math.min(2,cor-1)]:'#3f5a48';
  ctx.fillStyle=IRON.glass;ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(x-w/2+6,col-5);ctx.quadraticCurveTo(x-w/2+6,vt,x-w*.25,vt);ctx.lineTo(x+w*.25,vt);ctx.quadraticCurveTo(x+w/2-6,vt,x+w/2-6,col-5);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=frame;ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<=18;k++){const fx=x-w/2+6+k*(w-12)/18,fy=fx<x-w*.25?col-5-(col-5-vt)*Math.sin(Math.min(1,(fx-(x-w/2+6))/(w*.25-6))*Math.PI/2):fx>x+w*.25?col-5-(col-5-vt)*Math.sin(Math.min(1,(x+w/2-6-fx)/(w*.25-6))*Math.PI/2):vt;ctx.moveTo(fx,col-5);ctx.lineTo(fx,fy);}
  ctx.moveTo(x-w/2+6,col-5);ctx.quadraticCurveTo(x-w/2+6,vt,x-w*.25,vt);ctx.lineTo(x+w*.25,vt);ctx.quadraticCurveTo(x+w/2-6,vt,x+w/2-6,col-5);ctx.moveTo(x-w*.42,(col+vt)/2);ctx.lineTo(x+w*.42,(col+vt)/2);ctx.stroke();
  if(hp<.75||cor)for(let k=0;k<6+cor*3;k++){const fx=x-w*.4+((k*53)%Math.round(w*.8)),fy=vt+((k*29)%Math.max(4,Math.round(col-vt-6)));rect(fx,fy,6,5,'#2f3a40');}
  rect(x-26,top-2,52,col-top,stone);ctx.fillStyle=frame;ctx.beginPath();ctx.arc(x,top-2,24,Math.PI,0);ctx.fill();ctx.fillStyle=IRON.glass;ctx.beginPath();ctx.arc(x,top-2,19,Math.PI,0);ctx.fill();
  rect(x-1,top-48,2,24,'#c9c9c0');rect(x+1,top-48,7,10,'#2a4a9a');rect(x+8,top-48,7,10,'#f1ece0');rect(x+15,top-48,7,10,'#c8323a');
  for(const d of [-1,1]){const qx=x+d*(w/2-10);rect(qx-6,col-22,12,18,'#7a6a3a');rect(qx-9,col-28,18,6,'#9a8a4a');}
  text('ARMÉE · PC',x,gy-o.h*.36,7,'#2f3a40','center');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-58,10,'#3b504a','center');return;}
 if(o.art==='invalides'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#d6ccb2',trim='#efe8d6',roof='#56636e',dark='#2f3a40',gold='#d9b04a',goldD='#a8822c';
  // Les Invalides: the gilded dome on its colonnaded drum behind the Hôtel's long classical front (two storeys of arcades under a mansard with dormers, the central pavilion's
  // arched portal and pediment); the Military Governor's command post: the tricolour, a radio mast and an armoured car at the gate. Damage cracks the front, then smoke.
  const fy=gy-o.h*.42,drumTop=gy-o.h*.68,dw=w*.24,r=w*.13;
  rect(x-dw/2,drumTop,dw,fy-drumTop+4,stone);for(let cx=x-dw/2+4;cx<x+dw/2-3;cx+=9)rect(cx,drumTop+4,3,fy-drumTop-4,trim);rect(x-dw/2-3,drumTop-4,dw+6,5,trim);
  ctx.fillStyle=gold;ctx.beginPath();ctx.ellipse(x,drumTop-2,r,r*1.15,0,Math.PI,0);ctx.fill();ctx.strokeStyle=goldD;ctx.lineWidth=1.4;ctx.beginPath();
  for(let k=1;k<6;k++){const a=Math.PI+k*Math.PI/6;ctx.moveTo(x+Math.cos(a)*r,drumTop-2+Math.sin(a)*r*1.15);ctx.quadraticCurveTo(x+Math.cos(a)*r*.4,drumTop-2-r*1.05,x,drumTop-2-r*1.15);}ctx.stroke();
  rect(x-6,drumTop-r*1.15-16,12,16,gold);ctx.fillStyle=gold;ctx.beginPath();ctx.arc(x,drumTop-r*1.15-16,6,Math.PI,0);ctx.fill();rect(x-1,drumTop-r*1.15-40,2,20,goldD);
  rect(x-w/2,fy,w,gy-fy,stone);ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(x-w/2,fy);ctx.lineTo(x-w/2+10,fy-14);ctx.lineTo(x+w/2-10,fy-14);ctx.lineTo(x+w/2,fy);ctx.closePath();ctx.fill();
  for(let dx=x-w/2+18;dx<x+w/2-16;dx+=24)if(Math.abs(dx-x)>w*.11){rect(dx,fy-12,8,9,trim);rect(dx+2,fy-10,4,6,dark);}
  for(let wx=x-w/2+10;wx<x+w/2-12;wx+=16){if(Math.abs(wx-x)<w*.1)continue;for(const k of [.2,.58]){const wy=fy+(gy-fy)*k;rect(wx,wy,8,(gy-fy)*.26,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(wx+4,wy,4,Math.PI,0);ctx.fill();}}
  rect(x-w/2,fy+(gy-fy)*.5-2,w,3,trim);for(const d of [-1,1])rect(x+d*(w/2-12)-12,fy-6,24,gy-fy+6,trim);
  const pw=w*.18;rect(x-pw/2,fy-22,pw,gy-fy+22,stone);poly([[x-pw/2-4,fy-22],[x,fy-42],[x+pw/2+4,fy-22]],trim);rect(x-14,gy-(gy-fy)*.62,28,(gy-fy)*.62,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(x,gy-(gy-fy)*.62,14,Math.PI,0);ctx.fill();
  rect(x-1,fy-70,2,30,'#c9c9c0');rect(x+1,fy-70,7,10,'#2a4a9a');rect(x+8,fy-70,7,10,'#f1ece0');rect(x+15,fy-70,7,10,'#c8323a');
  const mx=x+w/2-30;rect(mx,fy-60,2,46,'#5b636a');for(let k=0;k<4;k++)rect(mx-4+k,fy-58+k*11,10-2*k,1,'#5b636a');if(Math.sin(time*5)>0)rect(mx-1,fy-63,4,4,'#e8401a');
  const ax=x-w/2-46;rect(ax,gy-16,40,12,'#56633a');rect(ax+8,gy-24,20,8,'#4a5530');rect(ax+26,gy-22,16,2,'#3a4428');for(const k of [6,20,34]){ctx.fillStyle='#1a1a1a';ctx.beginPath();ctx.arc(ax+k,gy-3,4,0,Math.PI*2);ctx.fill();}
  text('GOUVERNEUR MILITAIRE DE PARIS',x,fy+(gy-fy)*.46,6,'#3b504a','center');
  if(hp<.66)poly([[x-w*.32,fy+4],[x-w*.26,fy+(gy-fy)*.4],[x-w*.34,fy+(gy-fy)*.7],[x-w*.2,gy-6],[x-w*.24,fy+(gy-fy)*.3]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,fy-20-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,drumTop-r*1.15-48,10,'#3b504a','center');return;}
 if(o.art==='fleetbase'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,grey='#9aa3a8',dark='#2e3a42',trim='#dfe5e8';
  // Fleet Base East's headquarters: a long grey naval block, three rows of windows, a signal mast with yards and flags on the roof, the anchor badge over the
  // door, sandbags and a gun at the steps.
  rect(x-w/2,top+o.h*.2,w,o.h*.8,grey);rect(x-w/2-3,top+o.h*.2-4,w+6,5,trim);for(let wx=x-w/2+10;wx<x+w/2-12;wx+=16)for(const wy of [.32,.52,.72])rect(wx,top+o.h*wy,9,o.h*.1,dark);
  rect(x-18,gy-o.h*.28,36,o.h*.28,dark);ctx.strokeStyle='#e9c46a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,top+o.h*.24);ctx.lineTo(x,top+o.h*.42);ctx.moveTo(x-8,top+o.h*.28);ctx.lineTo(x+8,top+o.h*.28);ctx.stroke();ctx.beginPath();ctx.arc(x,top+o.h*.38,7,0,Math.PI);ctx.stroke();ctx.lineWidth=1;
  rect(x+w*.25-2,top-o.h*.55,4,o.h*.75,'#5b636a');rect(x+w*.25-22,top-o.h*.4,44,3,'#5b636a');rect(x+w*.25-14,top-o.h*.25,28,3,'#5b636a');for(let k=0;k<4;k++)rect(x+w*.25-20+k*11,top-o.h*.37,8,6,['#e8401a','#f4f1e8','#2f5d9c','#e9c46a'][k]);
  for(const d of [-1,1])for(let k=0;k<3;k++)rect(x+d*(w*.18)-12+k*8,gy-10,8,10,'#b9a67a');
  if(hp<.66)poly([[x-w*.3,top+o.h*.3],[x-w*.22,top+o.h*.6],[x-w*.32,top+o.h*.8],[x-w*.2,gy-6]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-o.h*.6-14,10,'#3b504a','center');return;}
 if(o.art==='townhall'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#d8b986',dark='#3a3026',trim='#ecd8b0',roof='#6b5d4a';
  // Sydney Town Hall: a long sandstone front in the Second Empire style, two storeys of arched windows behind a colonnade, mansard pavilions at the ends and
  // the clock tower over the portico; sandbags, a radio mast and an army truck at the steps (the field HQ).
  rect(x-w/2,top+o.h*.25,w,o.h*.75,stone);rect(x-w/2-3,top+o.h*.25-4,w+6,5,trim);
  for(const d of [-1,1]){const px=x+d*(w/2-20);rect(px-20,top+o.h*.12,40,o.h*.88,stone);poly([[px-22,top+o.h*.12],[px-14,top],[px+14,top],[px+22,top+o.h*.12]],roof);}
  for(let wx=x-w/2+12;wx<x+w/2-14;wx+=17){if(Math.abs(wx-x)<26)continue;for(const wy of [.36,.64]){rect(wx,top+o.h*wy,8,o.h*.16,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(wx+4,top+o.h*wy,4,Math.PI,0);ctx.fill();}}
  for(let cx=x-w/2+8;cx<x+w/2-8;cx+=17)rect(cx,gy-o.h*.2,3,o.h*.2,trim);
  rect(x-16,top-o.h*.5,32,o.h*.78,stone);rect(x-18,top-o.h*.5,36,4,trim);ctx.fillStyle='#f6f1e2';ctx.beginPath();ctx.arc(x,top-o.h*.3,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#2b2118';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,top-o.h*.3);ctx.lineTo(x,top-o.h*.3-6);ctx.moveTo(x,top-o.h*.3);ctx.lineTo(x+4,top-o.h*.3);ctx.stroke();ctx.lineWidth=1;
  poly([[x-14,top-o.h*.5],[x,top-o.h*.78],[x+14,top-o.h*.5]],roof);rect(x-1,top-o.h*.95,2,o.h*.18,'#5b636a');
  for(let k=0;k<6;k++)rect(x-w/2+6+k*14,gy-10,12,8,'#a89a6a');const tx=x+w/2+10;rect(tx,gy-18,46,14,'#56633a');rect(tx+30,gy-26,16,9,'#4a5530');for(const k of [8,36]){ctx.fillStyle='#1a1a1a';ctx.beginPath();ctx.arc(tx+k,gy-3,4,0,Math.PI*2);ctx.fill();}
  if(hp<.66)poly([[x-w*.3,top+o.h*.25],[x-w*.24,top+o.h*.5],[x-w*.33,top+o.h*.7],[x-w*.18,gy-6],[x-w*.22,top+o.h*.4]],'#6f5a3c');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-20-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-o.h*.95-10,10,'#3b504a','center');return;}
 if(o.art==='signal'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#d6b47e',dark='#2f2a24',trim='#e9d3a6';
  // The Fort Phillip signal station: a two-storey sandstone block with a castellated parapet, a round tower on it, the flagmast and signal yard
  // flying a string of code flags; the police command post's van and light bar at its door.
  rect(x-w/2,gy-o.h*.5,w,o.h*.5,stone);for(let k=0;k<6;k++)rect(x-w/2+k*w/6+2,gy-o.h*.5-6,w/12,6,stone);rect(x-w/2,gy-o.h*.5,w,3,trim);
  for(let wx=x-w/2+10;wx<x+w/2-10;wx+=20){if(Math.abs(wx-x)<14)continue;for(const wy of [.4,.2])rect(wx,gy-o.h*wy-12,8,14,dark);}
  rect(x-9,gy-22,18,22,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(x,gy-22,9,Math.PI,0);ctx.fill();
  const tw=w*.36;rect(x-tw/2,top+o.h*.18,tw,o.h*.32,stone);for(let k=0;k<4;k++)rect(x-tw/2+k*tw/4+1,top+o.h*.18-6,tw/8,6,stone);rect(x-4,top+o.h*.26,8,12,dark);
  const mx=x+tw*.1;rect(mx,top-o.h*.25,3,o.h*.43,'#6b5a44');rect(mx-30,top-o.h*.12,63,2,'#6b5a44');const fl=['#c8323a','#f2ead2','#2a4a9a','#e8c040'];
  for(let k=0;k<4;k++){rect(mx-28+k*8,top-o.h*.12+3+k*5,7,6,fl[k]);rect(mx+8+k*7,top-o.h*.12+3+k*4,6,5,fl[3-k]);}
  const px2=x+w/2+10;rect(px2,gy-18,40,14,'#2f4f78');rect(px2+4,gy-26,22,9,'#2f4f78');rect(px2+6,gy-24,8,6,'#9cc4d6');rect(px2+16,gy-24,8,6,'#9cc4d6');const bl=Math.sin(time*6)>0;rect(px2+8,gy-30,6,4,bl?'#e8401a':'#3a5a8a');rect(px2+16,gy-30,6,4,bl?'#3a5a8a':'#e8401a');
  if(hp<.66)poly([[x-w*.3,gy-o.h*.5],[x-w*.22,gy-o.h*.3],[x-w*.32,gy-o.h*.15],[x-w*.18,gy-6],[x-w*.2,gy-o.h*.4]],'#6f5a3c');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-20-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-o.h*.25-10,10,'#3b504a','center');return;}
 if(o.art==='mairie'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#d9cfb8',trim='#efe8d6',roof='#5d6c78',dark='#2f3a40';
  // The Hôtel de Ville: a long Renaissance facade of pale stone under steep slate roofs, two rows of tall windows, corner pavilions and a central clock pavilion with a bell turret and the tricolour; the police command post (a van with a light bar, cones) on the square beside it.
  rect(x-w/2,top+o.h*.22,w,o.h*.78,stone);rect(x-w/2-3,top+o.h*.22-4,w+6,5,trim);
  poly([[x-w/2,top+o.h*.22],[x-w/2+12,top+o.h*.06],[x+w/2-12,top+o.h*.06],[x+w/2,top+o.h*.22]],roof);
  for(const d of [-1,1]){const px=x+d*(w/2-22);rect(px-22,top+o.h*.12,44,o.h*.88,stone);poly([[px-24,top+o.h*.12],[px,top-8],[px+24,top+o.h*.12]],roof);rect(px-1,top-16,2,10,'#3a4650');}
  for(let wx=x-w/2+14;wx<x+w/2-16;wx+=19){if(Math.abs(wx-x)<30)continue;for(const wy of [.32,.6]){rect(wx,top+o.h*wy,8,o.h*.18,dark);rect(wx-2,top+o.h*wy-3,12,3,trim);}}
  rect(x-28,top-6,56,o.h*.22+6,stone);poly([[x-30,top-6],[x,top-34],[x+30,top-6]],roof);rect(x-14,top+6,28,22,trim);ctx.fillStyle='#f6f1e2';ctx.beginPath();ctx.arc(x,top+17,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#2b2118';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,top+17);ctx.lineTo(x,top+11);ctx.moveTo(x,top+17);ctx.lineTo(x+5,top+17);ctx.stroke();
  rect(x-5,top-48,10,16,trim);poly([[x-7,top-48],[x,top-60],[x+7,top-48]],roof);rect(x-1,top-84,2,26,'#c9c9c0');rect(x+1,top-84,7,10,'#2a4a9a');rect(x+8,top-84,7,10,'#f1ece0');rect(x+15,top-84,7,10,'#c8323a');
  for(const d of [-.12,0,.12]){const px=x+d*w;rect(px-9,gy-o.h*.26,18,o.h*.26,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(px,gy-o.h*.26,9,Math.PI,0);ctx.fill();}
  rect(x-w/2,gy-o.h*.06,w,o.h*.06,trim);
  const px2=x+w/2+10;rect(px2,gy-18,40,14,'#2f4f78');rect(px2+4,gy-26,22,9,'#2f4f78');rect(px2+6,gy-24,8,6,'#9cc4d6');rect(px2+16,gy-24,8,6,'#9cc4d6');const bl=Math.sin(time*6)>0;rect(px2+8,gy-30,6,4,bl?'#e8401a':'#3a5a8a');rect(px2+16,gy-30,6,4,bl?'#3a5a8a':'#e8401a');rect(px2+2,gy-6,6,6,'#1a1a1a');rect(px2+30,gy-6,6,6,'#1a1a1a');text('POLICE',px2+20,gy-10,6,'#e8e2d2','center');for(const cxn of [px2+46,px2+54])poly([[cxn,gy],[cxn+3,gy-9],[cxn+6,gy]],'#f08a24');
  if(hp<.66)poly([[x-w*.3,top+o.h*.22],[x-w*.24,top+o.h*.5],[x-w*.33,top+o.h*.7],[x-w*.18,gy-6],[x-w*.22,top+o.h*.4]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-94,10,'#3b504a','center');return;}
 if(o.art==='palace'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#b5654a',trim='#dcccaa',dark='#2f3a40';
  // The Palacio Nacional: a long, low facade of red tezontle with white stone trim, three portals, two rows of windows under a parapet, a clock tower and flag over the middle portal; the police command post (a van with a light bar, cones) in the courtyard beside it.
  rect(x-w/2,top+o.h*.16,w,o.h*.84,stone);rect(x-w/2-4,top+o.h*.16-5,w+8,6,trim);for(let wx=x-w/2+10;wx<x+w/2-12;wx+=18)rect(wx,top+o.h*.16-9,8,5,trim);
  for(let wx=x-w/2+12;wx<x+w/2-14;wx+=21){for(const wy of [.3,.56]){rect(wx,top+o.h*wy,9,o.h*.16,dark);rect(wx-2,top+o.h*wy-2,13,2,trim);}}
  for(const d of [-.34,0,.34]){const px=x+d*w;rect(px-13,gy-o.h*.3,26,o.h*.3,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(px,gy-o.h*.3,13,Math.PI,0);ctx.fill();rect(px-18,gy-o.h*.3-17,36,3,trim);}
  rect(x-15,top-12,30,o.h*.16+12,stone);rect(x-17,top-16,34,4,trim);rect(x-10,top-34,20,18,trim);ctx.fillStyle=trim;ctx.beginPath();ctx.arc(x,top-34,10,Math.PI,0);ctx.fill();ctx.fillStyle='#2b2118';ctx.beginPath();ctx.arc(x,top-26,5,0,Math.PI*2);ctx.fill();rect(x-1,top-62,2,28,'#c9c9c0');poly([[x+1,top-62],[x+22,top-56],[x+1,top-49]],'#2f7a4a');poly([[x+1,top-56],[x+12,top-53],[x+1,top-50]],'#f1ece0');
  rect(x-w/2,gy-o.h*.08,w,o.h*.08,trim);
  const px2=x+w/2+10;rect(px2,gy-18,40,14,'#2f4f78');rect(px2+4,gy-26,22,9,'#2f4f78');rect(px2+6,gy-24,8,6,'#9cc4d6');rect(px2+16,gy-24,8,6,'#9cc4d6');const bl=Math.sin(time*6)>0;rect(px2+8,gy-30,6,4,bl?'#e8401a':'#3a5a8a');rect(px2+16,gy-30,6,4,bl?'#3a5a8a':'#e8401a');rect(px2+2,gy-6,6,6,'#1a1a1a');rect(px2+30,gy-6,6,6,'#1a1a1a');text('POLICÍA',px2+20,gy-10,6,'#e8e2d2','center');for(const cxn of [px2+46,px2+54])poly([[cxn,gy],[cxn+3,gy-9],[cxn+6,gy]],'#f08a24');
  if(hp<.66)poly([[x-w*.3,top+o.h*.16],[x-w*.24,top+o.h*.5],[x-w*.33,top+o.h*.7],[x-w*.18,gy-6],[x-w*.22,top+o.h*.4]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-70,10,'#3b504a','center');return;}
 if(o.art==='campo'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,conc='#cfc6b0',shade='#a99f88',dark='#2f3a40',olive='#5b6b4a',mg=MEX2.campo;
  // Campo Marte, the army's parade ground turned field HQ: a long low grandstand facing the field (rows of seats under a canopy), the command post dug in beneath it, a helipad with helicopters on the ground, tents and parked armour on the field round it.
  rect(x-w/2-640,gy-3,w+1280,3,'#6f8f4a');for(let k=-5;k<=5;k++)rect(x+k*110,gy-3,3,3,'#e8e4d0');
  rect(x-w/2,top+o.h*.3,w,o.h*.7,conc);for(let k=0;k<4;k++){rect(x-w/2+6+k*4,top+o.h*.38+k*o.h*.13,w-12-k*8,3,shade);for(let sx=x-w/2+12+k*4;sx<x+w/2-14;sx+=14)rect(sx,top+o.h*.38+k*o.h*.13-4,7,4,k%2?'#5b6b4a':'#8a6f3c');}
  rect(x-w/2-8,top+o.h*.12,w+16,6,olive);for(let px=x-w/2+4;px<x+w/2;px+=w/6)rect(px,top+o.h*.12,3,o.h*.2,shade);
  rect(x-w*.13,gy-o.h*.36,w*.26,o.h*.36,dark);for(let sx=x-w*.15;sx<x+w*.15;sx+=10)rect(sx,gy-o.h*.4,9,o.h*.1,'#8a7a5a');rect(x-w*.06,gy-o.h*.3,w*.12,o.h*.12,'#4f7a96');
  rect(x-1,top-30,2,o.h*.12+30,'#c9c9c0');poly([[x+1,top-30],[x+22,top-24],[x+1,top-17]],'#2f7a4a');poly([[x+1,top-24],[x+12,top-21],[x+1,top-18]],'#f1ece0');rect(x+w*.3,top+o.h*.04,2,o.h*.1,'#9aa0a2');ctx.fillStyle='#9aa0a2';ctx.beginPath();ctx.arc(x+w*.3+1,top+o.h*.04,6,Math.PI,0);ctx.fill();
  for(const tx of [w/2+60,w/2+140]){poly([[x+tx-34,gy],[x+tx,gy-o.h*.42],[x+tx+34,gy]],olive);poly([[x+tx,gy-o.h*.42],[x+tx+34,gy],[x+tx+10,gy]],'#4a5a3b');rect(x+tx-6,gy-o.h*.22,12,o.h*.22,dark);}
  {const tx=x+w/2+230;rect(tx-26,gy-16,52,10,'#4a5a3b');rect(tx-14,gy-24,28,9,'#55663f');rect(tx+10,gy-22,28,3,'#3a4a2d');rect(tx-28,gy-7,56,7,'#26302a');}
  for(let i=0;i<mg.pads.length;i++){const px=x+mg.pads[i];rect(px-46,gy-7,92,7,'#5d6468');ctx.strokeStyle='#e8e4d0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,gy-3,18,Math.PI,0);ctx.stroke();ctx.lineWidth=1;text('H',px,gy-9,9,'#e8e4d0','center');
   if(!campoLaunched){const hy=gy-22,spin=campoWoke?Math.min(1,campoT/mg.lift):0;ctx.fillStyle='#3e4c3a';ctx.beginPath();ctx.ellipse(px,hy,22,9,0,0,Math.PI*2);ctx.fill();rect(px-44,hy-3,26,4,'#3e4c3a');rect(px-46,hy-9,3,10,'#3e4c3a');rect(px+4,hy-6,12,8,'#9cc4d6');rect(px-4,hy+8,10,4,'#26302a');rect(px-16,hy+10,32,2,'#26302a');
    rect(px-1,hy-14,2,6,'#26302a');const rl=spin>0?36*(.4+.6*Math.abs(Math.sin(time*40))):36;rect(px-rl,hy-15,rl*2,2,spin>0?'rgba(30,40,30,.5)':'#26302a');}}
  if(hp<.66)poly([[x-w*.3,top+o.h*.3],[x-w*.24,top+o.h*.6],[x-w*.34,top+o.h*.8],[x-w*.2,gy-4]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-6-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-40,10,'#3b504a','center');return;}
 if(o.art==='exchange'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#d9d4c6',trim='#a9a493',dark='#2f3a40';
  // The NYSE: a columned temple front under a pediment, a flag on the roof; the NYPD command post (a van with a light bar, cones) parked in front.
  rect(x-w/2,top+o.h*.28,w,o.h*.72,stone);rect(x-w/2-6,top+o.h*.28-5,w+12,8,trim);poly([[x-w/2-4,top+o.h*.28-5],[x,top-2],[x+w/2+4,top+o.h*.28-5]],trim);poly([[x-w/2+14,top+o.h*.28-9],[x,top+8],[x+w/2-14,top+o.h*.28-9]],'#c5bfae');
  for(let k=0;k<6;k++){const cx=x-w/2+12+k*(w-30)/5;rect(cx,top+o.h*.28,10,o.h*.62,'#efe9d8');rect(cx-2,top+o.h*.28,14,5,trim);rect(cx-2,gy-o.h*.12,14,5,trim);}
  rect(x-w/2-4,gy-o.h*.1,w+8,o.h*.1,trim);for(let k=0;k<4;k++)rect(x-w/2-8+k*3,gy-k*3-4,w+16-k*6,3,'#bdb7a6');
  rect(x-1,top-40,2,38,'#c9c9c0');poly([[x+1,top-40],[x+22,top-34],[x+1,top-27]],'#b9402f');text('NYSE',x,top+o.h*.28+16,10,'#3b3b36','center');
  const px=x+w/2+10;rect(px,gy-18,40,14,'#2f4f78');rect(px+4,gy-26,22,9,'#2f4f78');rect(px+6,gy-24,8,6,'#9cc4d6');rect(px+16,gy-24,8,6,'#9cc4d6');const bl=Math.sin(time*6)>0;rect(px+8,gy-30,6,4,bl?'#e8401a':'#3a5a8a');rect(px+16,gy-30,6,4,bl?'#3a5a8a':'#e8401a');rect(px+2,gy-6,6,6,'#1a1a1a');rect(px+30,gy-6,6,6,'#1a1a1a');text('NYPD',px+20,gy-10,6,'#e8e2d2','center');
  if(hp<.66)poly([[x-w*.3,top+o.h*.28],[x-w*.24,top+o.h*.6],[x-w*.33,top+o.h*.72],[x-w*.18,gy-6],[x-w*.22,top+o.h*.5]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-48,10,'#3b504a','center');return;}
 if(o.art==='terminal'){const w=o.w,hp=o.hp/o.maxHP,top=gy-o.h,stone='#cdbf9f',trim='#a99a78',dark='#26313a',gold='#e4cf8a';
  // Grand Central Terminal: a wide beaux-arts front, three tall arched windows between paired columns, the great clock over the middle with
  // Mercury, Hercules and Minerva on top of it, a flag on each end pavilion.
  rect(x-w/2,top+o.h*.34,w,o.h*.66,stone);rect(x-w/2-8,top+o.h*.34-7,w+16,9,trim);rect(x-w/2-12,top+o.h*.58,22,o.h*.42,'#bfb08f');rect(x+w/2-10,top+o.h*.58,22,o.h*.42,'#bfb08f');
  rect(x-w/2-14,top+o.h*.58-6,26,7,trim);rect(x+w/2-12,top+o.h*.58-6,26,7,trim);
  for(const k of [-1,0,1]){const ax=x+k*w*.27,aw=w*.15,ay=top+o.h*.46;rect(ax-aw/2,ay+aw/2,aw,gy-ay-aw/2-o.h*.1,dark);ctx.fillStyle=dark;ctx.beginPath();ctx.arc(ax,ay+aw/2,aw/2,Math.PI,0);ctx.fill();
   ctx.strokeStyle=trim;ctx.lineWidth=3;ctx.beginPath();ctx.arc(ax,ay+aw/2,aw/2+3,Math.PI,0);ctx.stroke();ctx.lineWidth=1;rect(ax-1,ay,2,gy-ay-o.h*.1,'#4a5a64');
   for(const d of [-1,1]){rect(ax+d*(aw/2+8)-4,ay+aw/2,8,gy-ay-aw/2,'#e2d8bc');rect(ax+d*(aw/2+8)-6,ay+aw/2,12,4,gold);}}
  rect(x-w/2-6,gy-o.h*.1,w+12,o.h*.1,trim);for(let k=0;k<3;k++)rect(x-w/2-10+k*3,gy-k*3-3,w+20-k*6,3,'#bdb7a6');
  poly([[x-w*.2,top+o.h*.34-7],[x,top+o.h*.18],[x+w*.2,top+o.h*.34-7]],trim);
  ctx.fillStyle='#efe8d2';ctx.beginPath();ctx.arc(x,top+o.h*.2,o.h*.13,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#3a3a36';ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1;
  ctx.strokeStyle='#2a2a26';ctx.beginPath();ctx.moveTo(x,top+o.h*.2);ctx.lineTo(x,top+o.h*.2-o.h*.1);ctx.moveTo(x,top+o.h*.2);ctx.lineTo(x+o.h*.07,top+o.h*.2+o.h*.02);ctx.stroke();
  for(const [dx,s2] of [[-.22,.9],[0,1.3],[.22,.9]] as const){const fx=x+dx*w,fy=top+o.h*.18-(dx===0?o.h*.12:o.h*.02),fh=o.h*.2*s2;rect(fx-3,fy-fh*.55,6,fh*.55,'#9a8e72');rect(fx-1,fy-fh*.8,3,fh*.3,'#9a8e72');poly([[fx-8,fy-fh*.5],[fx-3,fy-fh*.7],[fx-2,fy-fh*.5]],'#9a8e72');poly([[fx+8,fy-fh*.5],[fx+3,fy-fh*.7],[fx+2,fy-fh*.5]],'#9a8e72');}
  for(const d of [-1,1]){const px=x+d*(w/2-4);rect(px-1,top+o.h*.58-40,2,34,'#c9c9c0');poly([[px+1,top+o.h*.58-40],[px+d*20+1,top+o.h*.58-34],[px+1,top+o.h*.58-28]],'#3a5a8a');}
  if(hp<.66)poly([[x-w*.3,top+o.h*.34],[x-w*.24,top+o.h*.62],[x-w*.33,top+o.h*.76],[x-w*.18,gy-6],[x-w*.22,top+o.h*.5]],'#4f5a60');
  if(hp<.33)for(let n=0;n<3;n++)rect(x-w*.2+n*w*.2+Math.sin(time*2+n)*4,top-10-n*10-(time*9%10),12,10,'#69736c');
  text(o.label,x,top-24,10,'#3b504a','center');return;}
 poly([[x-38,gy],[x-28,gy-64],[x-10,gy-40],[x+2,gy-110],[x+30,gy-74],[x+40,gy]],'#c96ea8');poly([[x-5,gy-8],[x+2,gy-98],[x+17,gy-56]],'#ffd0ed');text(o.label,x,gy-126,10,'#3b504a','center');}
// The crystal formation under Portsmouth Square: a big growth, a cluster of tall faceted crystals.
function drawFormation(g:{x:number,hp:number}){const x=g.x-camera,gy=growthFloor({x:g.x,big:true}),w=SFC.formationW,h=SFC.formationH,k=g.hp/SFC.formationHP;
 const spike=(cx:number,bw:number,bh:number,c:string,c2:string)=>{poly([[cx-bw,gy],[cx-bw*.7,gy-bh*.55],[cx-bw*.1,gy-bh],[cx+bw*.5,gy-bh*.6],[cx+bw,gy]],c);poly([[cx-bw*.3,gy-4],[cx-bw*.1,gy-bh*.92],[cx+bw*.35,gy-bh*.5]],c2);};
 spike(x-w*.3,w*.2,h*.62,'#b25f9c','#f2a8d6');spike(x+w*.3,w*.2,h*.7,'#b25f9c','#f2a8d6');spike(x,w*.28,h,'#cf77b4','#ffbedf');spike(x-w*.1,w*.14,h*.8,'#c46aa8','#ffcbe6');
 if(k<.7)poly([[x-w*.1,gy-h*.9],[x-w*.02,gy-h*.55],[x-w*.14,gy-h*.4]],'#3b1f34');ctx.globalAlpha=.25+.2*Math.sin(time*3);rect(x-w*.6,gy-h*1.05,w*1.2,h*1.05,'#ffbedf');ctx.globalAlpha=1;
 text('CRYSTAL FORMATION',x,gy-h-10,10,'#334b43','center');}
function drawCampaignObjective(){
 if(objective&&!objective.shattered){drawObjectiveArt(objective);}
 drawClimbScars();drawStreetCrack();drawFloodMarks();
 if(rival&&!rival.dead){const r=rival,x=r.x-camera;const tint=CITIES[cityIndex].colors[1];
 ctx.save();if(finale?.climb?.retreat?.phase==='sink'||finale?.flood?.retreat?.phase==='sink'){const gy=groundAt((finale.climb??finale.flood)!.crackX);ctx.beginPath();ctx.rect(x-200,gy-4000,400,4000+4);ctx.clip();}ctx.globalAlpha=Math.max(0,Math.min(1,r.alpha??1));ctx.translate(Math.round(x+r.w/2+tlezShudder(r)),Math.round(r.y+r.h+C.spriteDrop));ctx.scale(r.face,1);
 if(r.belial&&hasSprite('Belial',BEL_STAGE)){if((r.under??0)<=0){const [anim,t]=belAnim(r);drawSilhouette(ctx,'Belial',0,0,BEL_SCALE,t,false,anim,BEL_STAGE);}}
 else if(r.sarg&&hasSprite('Sargathoth',SRG_STAGE)){const [anim,t]=srgAnim(r);drawSilhouette(ctx,'Sargathoth',0,0,SRG_SCALE,t,false,anim,SRG_STAGE);}
 else if(r.atom&&hasSprite('Atomotitan',ATOM_STAGE)){const [anim,t]=atomAnim(r);drawSilhouette(ctx,'Atomotitan',0,0,ATOM_SCALE,t,false,anim,ATOM_STAGE,atomGlow(r));}
 else if(r.myrmex&&hasSprite('Myrmex',MYR_STAGE)){const [anim,t]=myrAnim(r);drawSilhouette(ctx,'Myrmex',0,0,MYR_SCALE,t,false,anim,MYR_STAGE);}
 else if(r.mecha){drawSilhouette(ctx,'MechaKaiban',0,0,1.6,time,false);}
 else if(r.tlez&&hasSprite('Tlézcatl',TLEZ_STAGE)){const [anim,t]=tlezAnim(r);drawSilhouette(ctx,'Tlézcatl',0,0,TLEZ_SCALE,t,false,anim,TLEZ_STAGE);}else{poly([[-36,-16],[-46,-50],[-28,-42],[-32,-82],[-14,-74],[-7,-106],[12,-88],[28,-70],[38,-55],[35,-22]],tint);rect(-25,-75,50,62,'#4e5e59');rect(8,-74,35,27,tint);rect(27,-66,6,4,'#f1a8d4');rect(-26,-14,19,14,'#314b43');rect(10,-14,23,14,'#314b43');if(r.windup>0){rect(12,-48,35,12,'#f2b077');text('!',0,-123,20,'#f0a569','center');}}
 ctx.restore();
 if((r.alpha??1)>=.6)text(bossName().toUpperCase(),x+r.w/2,r.y-15,11,'#324c44','center');
 for(const shot of r.shots){const sx=shot.x-camera;poly([[sx-10,shot.y],[sx-3,shot.y-6],[sx+9,shot.y],[sx+2,shot.y+6]],'#d694bf');}
 // Kaiban's Debris Shotgun chunks, and the Stampede lane the bellow lights up on the street (the length of the run, in his locked facing).
 for(const k of r.rocks??[]){const sx=k.x-camera-KB.rockSize/2;rect(sx,k.y-KB.rockSize/2,KB.rockSize,KB.rockSize,'#8b7b6a');rect(sx,k.y+KB.rockSize/2-2,KB.rockSize,2,'#26343a');}
 if(r.kaiban&&r.windup>0&&r.attack==='stampede'){const x0=r.face>0?r.x+r.w:r.x-KB.stampedeReach;ctx.globalAlpha=.18+.2*Math.abs(Math.sin(time*14));rect(x0-camera,r.y+r.h-16,KB.stampedeReach,16,'#e8401a');ctx.globalAlpha=1;}
 if(r.tlez)drawTlezcatlFx(r);
 if(r.belial)drawBelialFx(r);
 if(r.myrmex)drawMyrmexFx(r);
 if(r.atom)drawAtomFx(r);
 if(r.mecha)drawMechaBossFx(r);
 if(r.sarg)drawSargFx(r);
 drawClimbMarks();drawEiffelRetreat();
 }
}
// The Empire State finale's marks: the split street (jagged, glowing, magma pools sit in it), the torn faces where a setback gave way, and the ledge he is about to go to.
// Estadio Azteca's bowl (finale.flood levels only): seating on the stands, the pitch's stripes and centre spot, the concourse's parapet at the gate, floodlight pylons. Art only.
function drawBowl(){const fl=finale?.flood;if(!fl)return;const A=AZTECA,P=C.ground,vw=viewW(),gate=asc(A.gate),px0=asc(A.pitch[0]),px1=asc(A.pitch[1]);
 for(let sx=-8;sx<vw+16;sx+=8){const wx=sx+camera,gy=groundAt(wx);
  if(wx>=gate-4&&gy<P-2){rect(sx,gy,8,P-gy,'#7d776a');for(let y=gy+5;y<P-3;y+=14)rect(sx,y,8,6,['#c9a14a','#3f6f9c','#b9473b'][(Math.floor(wx/56)+Math.floor((y-gy)/14))%3]);rect(sx,gy,8,3,'#a49c8a');}
  if(wx>=px0&&wx<px1){rect(sx,P-4,8,4,Math.floor(wx/64)%2?'#3e7a35':'#4b8c3d');}
  if(wx>gate-130&&wx<gate-4&&Math.floor(wx/24)!==Math.floor((wx-8)/24))rect(sx,gy-28,3,28,'#6d6a62');}
 rect(gate-130-camera,groundAt(gate-130)-28,126,3,'#6d6a62');
 const cx=fl.crackX-camera;rect(cx-2,P-5,4,5,'#e8efe0');rect(px0-camera,P-5,3,5,'#e8efe0');rect(px1-3-camera,P-5,3,5,'#e8efe0');
 for(const wx of [asc(A.lowerTier[0])+30,asc(A.eastLower[1])-30]){const x=wx-camera,y0=groundAt(wx);if(x<-60||x>vw+60)continue;
  rect(x-5,y0-380,10,380,'#59595c');rect(x-30,y0-410,60,26,'#6e6e72');for(let k=0;k<5;k++)rect(x-26+k*12,y0-405,8,16,'#f4efc9');rect(x-1,y0-380,2,380,'#7f7f84');}}
// The flood's marks: the split pitch and its drain, the bubbling warning, the crusts, and the rim walkway.
function drawFloodMarks(){const fl=finale?.flood;if(!fl)return;const F=FLOOD,A=AZTECA,vw=viewW(),P=C.ground;
 if(fl.crackOpen>0){const gy=P,k=Math.min(1,fl.crackOpen),x=fl.crackX-camera,hw=70*k;
  if(x>-200&&x<vw+200){poly([[x-hw-12,gy],[x-hw*.6,gy+22],[x-hw*.3,gy+40],[x,gy+58],[x+hw*.3,gy+40],[x+hw*.6,gy+22],[x+hw+12,gy]],'#161a0c');
   poly([[x-hw,gy],[x-hw*.4,gy+16],[x,gy+40],[x+hw*.4,gy+16],[x+hw,gy]],'#5f8f1c');ctx.globalAlpha=.5+.3*Math.sin(time*6);poly([[x-hw*.6,gy],[x,gy+22],[x+hw*.6,gy]],'#b8e63a');ctx.globalAlpha=1;
   for(let n=0;n<5;n++)rect(x-hw*.8+n*hw*.4,gy+4,3,22,'#2b3310');rect(x-hw,gy+10,hw*2,3,'#2b3310');rect(x-hw*.7,gy+22,hw*1.4,3,'#2b3310');
   for(let n=0;n<4;n++){const jx=x+(n-1.5)*hw*.6,ph=((time*30+n*17)%22)/22,jy=gy-3-ph*22;ctx.globalAlpha=Math.max(0,1-ph);rect(jx-1,jy,3,5,'#d9f06a');ctx.globalAlpha=1;}}}
 // The warning: the drains boil up through the floor that is about to go under (or, once it is wet, across the surface).
 if(fl.phase==='warn'){const to=P-F.levels[fl.level],lead=1-fl.t/F.warn;
  for(let sx=-8;sx<vw+16;sx+=14){const wx=sx+camera;if(wx<asc(A.gate)||groundAt(wx)<=to)continue;const by=floodWet()?fl.surface:groundAt(wx),ph=(time*1.6+wx*.021)%1;
   ctx.globalAlpha=.35+.4*lead;rect(sx,by-2,14,3,'#8fbf22');ctx.globalAlpha=1;if(ph<.7)rect(sx+((wx*5)%9),by-3-ph*(8+16*lead),3+((wx*3)%2),3,F.color.bubble);}}
 // The rim walkway: the stadium's roof ring, a steel deck across the bowl on pillars. Barricaded (dark, hazard-striped) until it opens.
 const rm=fl.rim,rx0=rm.x0-camera,rx1=rm.x1-camera;if(rx1>-40&&rx0<vw+40){const a=Math.max(-8,rx0),z=Math.min(vw+8,rx1),open=rm.open;
  rect(a,rm.y,z-a,9,open?'#8a9096':'#4a4d52');rect(a,rm.y,z-a,2,open?'#d9dee2':'#6a6e74');rect(a,rm.y+9,z-a,3,'#2f3236');
  for(let wx=Math.ceil((a+camera)/60)*60;wx<z+camera;wx+=60)rect(wx-camera,rm.y-22,3,22,open?'#b9c0c6':'#6a6e74');rect(a,rm.y-22,z-a,2,open?'#b9c0c6':'#6a6e74');
  for(let wx=Math.ceil((a+camera)/420)*420;wx<z+camera;wx+=420){const px=wx-camera,gy=groundAt(wx);rect(px-6,rm.y+12,12,Math.max(0,gy-rm.y-12),'#5e6166');rect(px-1,rm.y+12,2,Math.max(0,gy-rm.y-12),'#7f8388');}
  if(!open)for(let wx=Math.ceil((a+camera)/48)*48;wx<z+camera;wx+=48)poly([[wx-camera,rm.y+9],[wx-camera+14,rm.y],[wx-camera+24,rm.y],[wx-camera+10,rm.y+9]],'#c9a22f');
  for(const [ex,label] of [[rx0,'ANILLO'],[rx1,'ANILLO']] as const)if(ex>-60&&ex<vw+60)text(open?label:'CERRADO',ex+(ex===rx0?40:-40),rm.y-30,9,open?'#e8f0f5':'#c9a22f','center');}}
// The crusts: cooled lava slabs on the surface of the flood, drawn over the acid (a crust rides on it, it is not under it).
function drawCrusts(){const fl=finale?.flood;if(!fl)return;const F=FLOOD,vw=viewW();
 for(const c of fl.crusts){const x=c.x-camera;if(x>vw+40||x+c.w<-40)continue;const warm=Math.max(0,c.life/c.max),crack=c.life<F.crack&&c.life>0||c.life<=0,j=crack?Math.sin(time*40+c.x)*1.4:0,sy=c.y+j,sa=1-c.sink*.8;
  ctx.globalAlpha=sa;poly([[x,sy],[x+c.w,sy],[x+c.w-8,sy+12],[x+c.w*.72,sy+17],[x+c.w*.46,sy+11],[x+c.w*.22,sy+16],[x+7,sy+11]],'#2c2724');rect(x+2,sy,c.w-4,4,'#6d5c50');
  ctx.globalAlpha=sa*(.25+.6*warm);rect(x+4,sy,c.w-8,2,'#ff8a1f');rect(x+c.w*.3,sy,c.w*.4,1,'#ffe08a');
  if(crack){ctx.globalAlpha=sa;for(let n=1;n<5;n++){const cx=x+c.w*n/5;poly([[cx,sy],[cx-4,sy+5],[cx+2,sy+9]],'#d2481a');}}
  ctx.globalAlpha=1;}
}
function drawStreetCrack(){const c=finale?.climb;if(!c||c.crackOpen<=0)return;const gy=groundAt(c.crackX),k=Math.min(1,c.crackOpen),x=c.crackX-camera,hw=46*k;if(x<-200||x>viewW()+200)return;
 poly([[x-hw-10,gy],[x-hw*.6,gy+22],[x-hw*.3,gy+40],[x,gy+58],[x+hw*.3,gy+40],[x+hw*.6,gy+22],[x+hw+10,gy]],'#1a0f0c');
 poly([[x-hw,gy],[x-hw*.4,gy+16],[x,gy+40],[x+hw*.4,gy+16],[x+hw,gy]],'#d2481a');ctx.globalAlpha=.5+.3*Math.sin(time*6);poly([[x-hw*.6,gy],[x,gy+22],[x+hw*.6,gy]],'#ffb13b');ctx.globalAlpha=1;
 for(let n=0;n<4;n++){const jx=x+(n-1.5)*hw*.6,jy=gy-3-((time*30+n*17)%22);ctx.globalAlpha=Math.max(0,1-((time*30+n*17)%22)/22);rect(jx-1,jy,3,5,'#ffb13b');ctx.globalAlpha=1;}}
function drawClimbScars(){const c=finale?.climb;if(!c||eiffel)return;for(const s of c.scars){const x=s.x-camera,h=s.y1-s.y0;if(x<-60||x>viewW()+60)continue;
 for(let y=0;y<h;y+=22){const jag=((y*7+s.x)%5)*3;poly([[x,s.y0+y],[x-8-jag,s.y0+y+11],[x,s.y0+y+22]],'#2a2420');rect(x-6-jag,s.y0+y+8,8+jag,2,'#8a8f90');}
 poly([[x,s.y0],[x+16,s.y0+h*.3],[x+4,s.y0+h*.6],[x+14,s.y1],[x,s.y1]],'#33403f');}}
// Tour Eiffel: what's left of the swarm goes with him as he lifts off and flies south-east (a dark cloud of drones round him).
function drawEiffelRetreat(){const r=rival;if(!eiffel?.lift||!r)return;const cx=r.x+r.w/2-camera,cy=r.y+r.h*.5,a=Math.max(0,r.alpha??1);
 for(let k=0;k<60;k++){const t=time*2.2+k*.41,rr=60+(k%7)*22;ctx.globalAlpha=a*(.5+.5*((k*13)%5)/5);rect(cx+Math.cos(t+k)*rr-r.face*(k%9)*14,cy+Math.sin(t*1.3+k*2)*rr*.6+(k%5)*8,3,2,'#1d150d');}ctx.globalAlpha=1;}
function drawClimbMarks(){const c=finale?.climb,r=rival;if(!c||!r)return;const m=c.move;
 if(m&&m.tele>0){const p=c.perches[m.toI];if(p){const y=perchY(p),x0=p.x0-camera,x1=p.x1-camera;ctx.globalAlpha=.3+.4*Math.abs(Math.sin(time*14));rect(x0,y-5,x1-x0,5,'#ff7a1f');ctx.globalAlpha=1;}}}
// Tlézcatl as a boss: his own Stage 2 sprite, drawn bigger than the kaiju's (the boss body is 78 wide to the player's 48).
const TLEZ_STAGE=2,TLEZ_SCALE=1.6,TLEZ_ANIMS=['idle','walk','light1','jetStart','jetAim','jetEnd','heavyRear','heavyHold','crouchDown','crouch','dive','slamLand','ultCharge','ultRoar'];
let tlezLastX=0;
function tlezShudder(r:Rival){return r.tlez&&r.attack==='erupt'&&r.windup>0?Math.round(Math.sin(time*70)*Math.min(1,1-r.windup/TB.eruptCharge)*3):r.belial&&r.attack==='deluge'&&r.windup>0?Math.round(Math.sin(time*70)*Math.min(1,1-r.windup/BB.delugeCharge)*3):r.myrmex&&r.attack==='swarm'&&r.windup>0?Math.round(Math.sin(time*70)*Math.min(1,1-r.windup/MB.swarmCharge)*3):0;}
// The strip and time for what he is doing: telegraphs play their start pose timed to land on the strike, recoveries play the settle.
function tlezAnim(r:Rival):[string,number]{const total=r.attack==='melee'?P.bossTelegraph:r.attack==='jet'?TB.jetTelegraph:r.attack==='lob'?TB.lobTelegraph:r.attack==='dive'?TB.diveTelegraph:TB.eruptCharge,el=Math.max(0,total-r.windup);
 if(r.flame)return ['jetAim',aimTime('Tlézcatl','jetAim',r.flame.angle,TLEZ_STAGE)];
 if(r.dive)return ['dive',r.dive.t];
 if(r.windup>0){if(r.attack==='melee')return ['light1',Math.max(0,el-(total-animDuration('Tlézcatl','light1',TLEZ_STAGE)))];
  if(r.attack==='jet')return ['jetStart',el];if(r.attack==='dive')return [el<.25?'crouchDown':'crouch',el<.25?el:el-.25];
  if(r.attack==='erupt')return ['ultCharge',el];return el<.25?['heavyRear',el]:['heavyHold',el-.25];}
 if(r.stagger>0){if(r.attack==='dive')return ['slamLand',TB.diveRecover-r.stagger];if(r.attack==='jet')return ['jetEnd',TB.jetRecover-r.stagger];if(r.attack==='erupt')return ['ultRoar',TB.eruptRecover-r.stagger];}
 return Math.abs(r.x-tlezLastX)>.2?['walk',time]:['idle',time];}
// The kit's marks on the street and in the air: the telegraphs, the cone, lava in flight, pools and fire patches, the slam's ring.
function drawTlezcatlFx(r:Rival){const cam=camera,flick=(n:number)=>.55+.45*Math.sin(time*13+n);
 // Fire patches and lava pools, flickering until they cool (the last second fades).
 for(const p of r.pools??[]){const x=p.x-cam,k=Math.min(1,p.life*1.2),y=p.y;if(x<-120||x>viewW()+120)continue;ctx.globalAlpha=k;
  if(p.fire){for(let tx=4;tx<p.w;tx+=9){const hh=(10+8*Math.abs(Math.sin(time*9+tx*.7+p.x)))*k;poly([[x+tx-5,y],[x+tx,y-hh],[x+tx+5,y]],'#e8401a');poly([[x+tx-2.5,y],[x+tx,y-hh*.55],[x+tx+2.5,y]],'#ffb13b');}}
  else{rect(x,y-5,p.w,5,'#d2481a');rect(x+3,y-8,p.w-6,3,'#ff9a2e');rect(x+p.w*.3,y-9,p.w*.25,2,'#ffe08a');}
  ctx.globalAlpha=1;}
 // Telegraphs. The jet: a flare at the jaws and the street the sweep will cross. The dive: the landing ring where the kaiju stood.
 if(r.windup>0&&r.attack==='jet'){const m={x:r.x+r.w/2+r.face*r.w*.45,y:r.y+r.h*.32},pulse=.2+.2*Math.abs(Math.sin(time*14));ctx.globalAlpha=pulse;
  {const up=r.perch?EMP.jetUp:TB.jetUp,dn=r.perch?EMP.jetDown:TB.jetDown;poly([[m.x-cam,m.y],[m.x+r.face*TB.jetRange*Math.cos(up*Math.PI/180)-cam,m.y-TB.jetRange*Math.sin(up*Math.PI/180)],[m.x+r.face*TB.jetRange*Math.cos(dn*Math.PI/180)-cam,m.y-TB.jetRange*Math.sin(dn*Math.PI/180)]],'#e8401a');}
  ctx.globalAlpha=1;ctx.fillStyle='#ffb13b';ctx.beginPath();ctx.arc(m.x-cam,m.y,4+8*(1-r.windup/TB.jetTelegraph),0,7);ctx.fill();}
 if(r.windup>0&&r.attack==='dive'){const lx=r.mark===undefined?r.x+r.w/2:Math.max(r.x+r.w/2-TB.diveRange,Math.min(r.x+r.w/2+TB.diveRange,r.mark)),gy=groundAt(lx);ctx.globalAlpha=.25+.3*Math.abs(Math.sin(time*16));
  ctx.fillStyle='#e8401a';ctx.beginPath();ctx.ellipse(lx-cam,gy-3,TB.diveRadius,10,0,0,7);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle='#ffb13b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(lx-cam,gy-3,TB.diveRadius*(1-r.windup/TB.diveTelegraph*.6),9,0,0,7);ctx.stroke();}
 if(r.windup>0&&r.attack==='erupt'){const k=1-r.windup/TB.eruptCharge;ctx.globalAlpha=.15+.35*k*flick(0);ctx.fillStyle='#ff7a1f';ctx.beginPath();ctx.arc(r.x+r.w/2-cam,r.y+r.h*.55,40+70*k,0,7);ctx.fill();ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='lob'){const m={x:r.x+r.w/2+r.face*r.w*.4,y:r.y+r.h*.3};ctx.fillStyle='#ff9a2e';ctx.beginPath();ctx.arc(m.x-cam,m.y,5+9*(1-r.windup/TB.lobTelegraph),0,7);ctx.fill();}
 // The cone: octagons marched along it, dark red outside to a white-hot core (the player's jet, turned round).
 const f=r.flame;if(f&&f.len>0){const a=f.angle*Math.PI/180,dx=r.face*Math.cos(a),dy=-Math.sin(a),nx=-dy,ny=dx;
  for(const [k,col] of [[1,'#a8281a'],[.78,'#ec5a17'],[.52,'#ffae2e'],[.26,'#fff2c0']] as [number,string][])
   for(let d=0;d<=f.len;d+=5){const fr=d/TB.jetRange,tip=Math.min(1,(f.len-d)/14+.35),wob=Math.sin(time*47+d*.37+k*9),full=TB.jetWidth[0]+(TB.jetWidth[1]-TB.jetWidth[0])*fr,rr=full*k*tip*(.82+.18*Math.sin(time*61+d*.23));
    if(rr<1)continue;const x=f.mx+dx*d+nx*wob*rr*.3-cam,y=f.my+dy*d+ny*wob*rr*.3,q=rr*.41;
    poly([[x-q,y-rr],[x+q,y-rr],[x+rr,y-q],[x+rr,y+q],[x+q,y+rr],[x-q,y+rr],[x-rr,y+q],[x-rr,y-q]],col);}}
 // Lava in flight, and the ring a slam throws out along the street.
 for(const g of r.globs??[]){const x=g.x-cam;ctx.fillStyle='#ff7a1f';ctx.beginPath();ctx.arc(x,g.y,g.size*.7,0,7);ctx.fill();ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.arc(x,g.y,g.size*.3,0,7);ctx.fill();}
 if(r.ring){const k=r.ring.t/.6;ctx.globalAlpha=1-k;ctx.strokeStyle='#ff9a2e';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(r.ring.x-cam,r.ring.y-4,TB.diveRadius*(.3+k*.9),12*(1-k*.4),0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;}
 if(r.stagger>.3&&r.windup===0&&r.cooldown>0&&!r.dead)text('WINDED',r.x+r.w/2-cam,r.y-28,10,'#f0a569','center');
 tlezLastX=r.x;}
// Belial as a boss: his own Stage 3 sprite (like Tlezcatl's Stage 2 one), and the marks of his kit.
const BEL_STAGE=3,BEL_SCALE=1.7,BEL_ANIMS=['idle','walk','light1','vomitStart','vomitAim','vomitEnd','crouchDown','crouch','dive','slamLand','ultCharge','ultRoar'];
let belLastX=0;
function belAnim(r:Rival):[string,number]{const total=belialTelegraph(r.attack),el=Math.max(0,total-r.windup);
 if(r.spew)return ['vomitAim',aimTime('Belial','vomitAim',r.spew.angle,BEL_STAGE)];
 if(r.leap)return ['dive',r.leap.t];
 if(r.windup>0){if(r.attack==='melee')return ['light1',Math.max(0,el-(total-animDuration('Belial','light1',BEL_STAGE)))];
  if(r.attack==='vomit')return ['vomitStart',el];if(r.attack==='deluge')return ['ultCharge',el];
  return [el<.25?'crouchDown':'crouch',el<.25?el:el-.25];}
 if(r.stagger>0){if(r.attack==='vomit')return ['vomitEnd',BB.vomitRecover-r.stagger];if(r.attack==='deluge')return ['ultRoar',BB.delugeRecover+BB.delugeSpout-r.stagger];if(r.attack==='pounce'||r.attack==='back')return ['slamLand',(r.attack==='pounce'?BB.pounceRecover:BB.backRecover)-r.stagger];}
 return Math.abs(r.x-belLastX)>.2?['walk',time]:['idle',time];}
// The kit's marks: telegraphs (landing marker, landing ring, back-leap arrow, swelling gland), the stream, puddles, the geyser and its rain, the splash ring.
function drawBelialFx(r:Rival){const cam=camera,flick=(n:number)=>.55+.45*Math.sin(time*13+n),m={x:r.x+r.w/2+r.face*r.w*.45,y:r.y+r.h*.32};
 const ellipse=(x:number,y:number,rx:number,ry:number,fill:string,alpha:number)=>{ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x-cam,y,rx,ry,0,0,7);ctx.fill();ctx.globalAlpha=1;};
 for(const p of r.puddles??[]){const x=p.x-cam,k=Math.min(1,p.life*1.2);if(x<-80||x>viewW()+80)continue;ctx.globalAlpha=k;rect(x,p.y-5,p.w,5,'#7fb81c');rect(x+3,p.y-8,p.w-6,3,'#b8e63a');
  const bx=x+((p.x*7+time*14)%Math.max(8,p.w-6));rect(bx,p.y-10-((time*9+p.x)%5),3,3,'#e6ffa0');ctx.globalAlpha=1;}
 const pulse=.25+.25*Math.abs(Math.sin(time*14));
 if(r.windup>0&&r.attack==='vomit'){const k=1-r.windup/BB.vomitTelegraph,mk=r.mark??r.x,gy=groundAt(mk);ellipse(mk,gy-3,BB.vomitSplash+6,8,'#9bd62a',pulse);
  ctx.fillStyle='#b8e63a';ctx.beginPath();ctx.arc(m.x-cam,m.y,4+9*k,0,7);ctx.fill();ctx.globalAlpha=.4;ctx.fillStyle='#e6ffa0';ctx.beginPath();ctx.arc(m.x-cam,m.y,2+4*k,0,7);ctx.fill();ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='pounce'){const cx=r.x+r.w/2,lx=Math.max(cx-BB.pounceRange,Math.min(cx+BB.pounceRange,r.mark??cx)),gy=groundAt(lx),k=1-r.windup/BB.pounceTelegraph;
  ellipse(lx,gy-3,BB.pounceRadius,10,'#7fb81c',pulse);ctx.strokeStyle='#d6ff7a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(lx-cam,gy-3,BB.pounceRadius*(1-k*.6),9,0,0,7);ctx.stroke();ctx.lineWidth=1;}
 if(r.windup>0&&r.attack==='back'){const dir=-r.face,x=r.x+r.w/2-cam,y=r.y+r.h-14;ctx.globalAlpha=.3+.4*Math.abs(Math.sin(time*20));for(let n=0;n<3;n++)poly([[x+dir*(30+n*26),y-14],[x+dir*(58+n*26),y],[x+dir*(30+n*26),y+14]],'#b8e63a');ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='deluge'){const k=1-r.windup/BB.delugeCharge,cx=r.x+r.w/2,gy=groundAt(cx);ellipse(cx,r.y+r.h*.5,40+60*k,30+40*k,'#9bd62a',.15+.3*k*flick(0));
  ctx.globalAlpha=.12+.12*k;rect(cx-BB.delugeRange-cam,gy-6,BB.delugeRange*2,6,'#9bd62a');ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='submerge')for(let n=0;n<3;n++){ctx.globalAlpha=.5-n*.12;ctx.strokeStyle='#b8e63a';ctx.beginPath();ctx.ellipse(r.x+r.w/2-cam,r.y+r.h-3,30+n*18+(1-r.windup/BB.diveTelegraph)*20,6+n*2,0,0,7);ctx.stroke();ctx.globalAlpha=1;}
 if((r.under??0)>0){const cx=r.x+r.w/2-cam,fy=r.y+r.h;for(let n=0;n<5;n++){const t=(time*1.6+n*.37)%1;ctx.globalAlpha=1-t;ctx.fillStyle='#d6ff7a';ctx.beginPath();ctx.arc(cx+Math.sin(n*5+time)*26,fy-t*34,2+n%3,0,7);ctx.fill();}ctx.globalAlpha=1;}
 // The stream: dark green with a bright core, a drop falling off its end.
 const sp=r.spew;if(sp&&sp.pts.length>1){for(const [w,col] of [[8,'#4f8a12'],[5,'#8fd12a'],[2,'#e6ffa0']] as [number,string][]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();sp.pts.forEach(([x,y],i)=>i?ctx.lineTo(x-cam,y):ctx.moveTo(x-cam,y));ctx.stroke();}ctx.lineWidth=1;}
 // The Deluge: a geyser straight up out of the view while it spouts, then the rain.
 if(r.rain&&r.rain.t<BB.delugeSpout){const gx=r.x+r.w/2-cam,gy=r.y+r.h*.3;for(const [w,col] of [[26,'#4f8a12'],[16,'#8fd12a'],[7,'#e6ffa0']] as [number,string][]){ctx.fillStyle=col;ctx.fillRect(gx-w/2+Math.sin(time*40+w)*2,0,w,gy);}}
 for(const d of r.drops??[]){const x=d.x-cam;ctx.strokeStyle='#8fd12a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,d.y-d.vy*.03);ctx.lineTo(x,d.y);ctx.stroke();ctx.lineWidth=1;ctx.fillStyle='#d6ff7a';ctx.beginPath();ctx.arc(x,d.y,d.size*.6,0,7);ctx.fill();}
 if(r.ring){const k=r.ring.t/.6;ctx.globalAlpha=1-k;ctx.strokeStyle='#b8e63a';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(r.ring.x-cam,r.ring.y-4,BB.pounceRadius*(.3+k*.9),12*(1-k*.4),0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;}
 if(r.stagger>.3&&r.windup===0&&r.cooldown>0&&!r.dead&&(r.under??0)<=0)text('WINDED',r.x+r.w/2-cam,r.y-28,10,'#c8ed82','center');
 belLastX=r.x;}
// Myrmex as a boss (PAR card 5): his own Stage 3 sprite, and the marks of his kit.
const MYR_STAGE=3,MYR_SCALE=1.7,MYR_ANIMS=['idle','walk','spitBrew','spitHold','spitThrow','jumpRise','jumpAir','jumpFlap','jumpLand','dive','slamLand','ultCharge','ultRoar'];
// The strip and time for what he is doing: in the air the wings beat, a hop's wing-buzz is the flap, a sting dives stinger first and lands in the slam.
// Sargathoth as the boss (SARGATHOTH_BOSS): his Stage 3 form; `sargWet` overrides whether he stands in water (tests; null = the level's water).
// Atomotitan as the boss (HKG card 7) and the stray in Admiralty's harbour: his final form, the approved Stage 3 strips at boss size.
const ATOM_ANIMS=['idle','walk','light1','light2','light3','heavyRear','heavySlam','pound','crouchDown','jumpAir','slamLand','beamCharge','beamLoop','ultCharge','ultRoar','ultPound'];let atomLastX=0;
function atomAnim(r:Rival):[string,number]{const el=Math.max(0,atomTelegraph(r.attack)-r.windup);
 if(r.hop)return ['jumpAir',time];if(r.abeam)return ['beamLoop',time];if(r.rave){const e=AB.raveTime-r.rave.t,d=animDuration('Atomotitan','ultRoar',ATOM_STAGE)||.25;return e<d?['ultRoar',e]:['ultPound',e-d];}
 if(r.swing)return [`light${Math.min(3,AB.comboHits-r.swing.n+1)}`,AB.comboGap-r.swing.t];if(r.wave&&r.wave.t<.4)return r.attack==='butt'?['slamLand',r.wave.t]:['pound',animImpact('Atomotitan','pound',ATOM_STAGE)+r.wave.t];
 if(r.windup>0)return r.attack==='stomp'?['pound',el/AB.stompTelegraph*animImpact('Atomotitan','pound',ATOM_STAGE)]:r.attack==='butt'?['crouchDown',el]:r.attack==='beam'?['beamCharge',el]:r.attack==='rave'?['ultCharge',el]:['idle',time];
 const moving=Math.abs(r.x-atomLastX)>.01;atomLastX=r.x;return [moving?'walk':'idle',time];}
// His jaws and plates on the art at boss size (feet-relative, facing right), for the beam and the Rave to come out of: the jaws from the
// beam loop's `mouth` while he fires (its first frame otherwise), the Rave from the middle plate on the pound strip (RAVE_BEAMS_S3's).
function atomArtPoints(r:Rival){const k=ATOM_SCALE,d=C.spriteDrop,m=holdPoint('Atomotitan','beamLoop',r.abeam?time:0,ATOM_STAGE,'mouth'),q=framePoint('Atomotitan','ultPound',0,ATOM_STAGE,[112,124]);
 r.mouthAt=m?[m[0]*k,m[1]*k+d]:undefined;r.raveAt=q?[q[0]*k,q[1]*k+d]:undefined;}
// His plates: the charge he holds, lit all the way while a beam or the Rave charges or fires.
function atomGlow(r:Rival){return r.abeam||r.rave||(r.windup>0&&(r.attack==='beam'||r.attack==='rave'))?1:Math.max(r.plate??0,r.fed?.6+.4*Math.abs(Math.sin(time*9)):0);}
function drawAtomFx(r:Rival){const cam=camera;
 const b=r.abeam;if(b){const w=AB.beamWidth*(b.full?AB.fullWidth:1);for(const [wd,col] of [[w+8,'#d46fae'],[w,'#f291ca'],[w*.35,'#ffffff']] as [number,string][]){ctx.strokeStyle=col;ctx.lineWidth=wd;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.ox-cam,b.oy);ctx.lineTo(b.ox+b.dx*b.len-cam,b.oy+b.dy*b.len);ctx.stroke();}ctx.lineCap='butt';ctx.lineWidth=1;}
 for(const q of r.rave?.beams??[])for(const [wd,col] of [[AB.raveWidth+6,'#d46fae'],[AB.raveWidth*.4,'#ffe6f4']] as [number,string][]){ctx.strokeStyle=col;ctx.lineWidth=wd;ctx.beginPath();ctx.moveTo(q.ox-cam,q.oy);ctx.lineTo(q.ox+q.dx*q.len-cam,q.oy+q.dy*q.len);ctx.stroke();ctx.lineWidth=1;}
 if(r.wave){const k=r.wave.t/.5,R=(r.attack==='butt'?AB.buttRadius:AB.stompReach)*(.3+k*.8);ctx.globalAlpha=1-k;ctx.strokeStyle='#ffb3d6';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(r.wave.x-cam,r.wave.y-4,R,12*(1-k*.4),0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;}
 // Telegraphs: the stomp's reach on the street, the hop's landing mark, a sightline while the beam charges.
 if(r.windup>0&&r.attack==='stomp'){ctx.globalAlpha=.15+.2*Math.abs(Math.sin(time*14));rect(r.x+r.w/2-AB.stompReach-cam,r.y+r.h-10,AB.stompReach*2,10,'#ff5fa8');ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='butt'&&r.mark!==undefined){ctx.globalAlpha=.3+.3*Math.abs(Math.sin(time*12));ctx.strokeStyle='#ff5fa8';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(r.mark-cam,groundAt(r.mark)-3,AB.buttRadius*.8,10,0,0,7);ctx.stroke();ctx.lineWidth=1;ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='beam'){const [ox,oy]=atomMouth(r),px=player.x+bodyWidth()/2,py=player.y+bodyHeight()*.5;ctx.globalAlpha=.25+.3*Math.abs(Math.sin(time*16));ctx.strokeStyle='#ff5fa8';ctx.setLineDash([10,8]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ox-cam,oy);ctx.lineTo(px-cam,py);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;ctx.globalAlpha=1;}}
const ATOM_STAGE=3,ATOM_SCALE=4.6,SRG_STAGE=3,SRG_SCALE=1.7,SRG_ANIMS=['idle','walk','lineStart','lineHold','lineReel','heavyRear','heavyHold','heavySlam','crouch','ultCharge','ultRoar','ultPound','ultSettle'];
let sargWet:boolean|null=null;
// Tangled on the kaiju: the share of its walk (and attack recovery) left.
function tangleSlow(){const n=rival?.sarg?rival.ktangle?.stacks??0:0;return 1-SB.tangleSlow*n;}
// His snares: what he asked for this frame, under his cap; and none left once he is down or gone.
function sargSnares(){const r=rival!;if(r.dead||r.retreating){snares=snares.filter(q=>!q.hostile);r.snareReq=[];return;}
 for(const x of r.snareReq??[])if(snares.filter(q=>q.hostile).length<SB.snareCap)placeSnare(x,'hostile');r.snareReq=[];}
function srgAnim(r:Rival):[string,number]{const total=sargTelegraph(r.attack,r.full),el=Math.max(0,total-r.windup);
 if(r.windup>0){if(r.attack==='line')return el<.35?['lineStart',el]:['lineHold',el-.35];if(r.attack==='undertow')return el<.4?['heavyRear',el]:['heavyHold',el-.4];if(r.attack==='verdant')return ['ultCharge',el];}
 if(r.sline)return r.sline.hit&&r.sline.back?['lineReel',time]:['lineHold',time];
 if(r.stagger>0){if(r.attack==='undertow')return ['heavySlam',SB.undertowRecover-r.stagger];if(r.attack==='verdant')return ['ultPound',SB.eruptRecover-r.stagger];if((r.torn??0)>0&&r.tornCool!>SB.holdfastCooldown-SB.holdfastStagger)return ['crouch',time];}
 if((r.anchor??0)>0)return ['crouch',time];
 return ['idle',time];}
// His marks: the line's strand, the Undertow's swelling arm and the strip it will hit, the holdfast's roots (torn: shreds), the Eruption's charge and burst.
function drawSargFx(r:Rival){const cx=r.x+r.w/2-camera,fy=r.y+r.h,pulse=.25+.25*Math.abs(Math.sin(time*14));
 if((r.anchor??0)>0){for(let k=0;k<7;k++){const rx=cx+(k-3)*r.w*.22,sway=Math.sin(time*3+k)*3;ctx.strokeStyle=r.wet?'#3f8a6a':'#5c6f3a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(rx,fy-r.h*.25);ctx.quadraticCurveTo(rx+sway+(k-3)*6,fy+4,rx+(k-3)*12,fy+10);ctx.stroke();}ctx.lineWidth=1;
  if(r.wet&&r.hp<r.maxHP)text('+',cx+Math.sin(time*5)*20,r.y-30-(time*30%20),12,'#8ff0b8','center');
  const k=Math.min(1,(r.anchorDmg??0)/SB.holdfastBreak);rect(cx-40,r.y-34,80,5,'#1d3a2c');rect(cx-40,r.y-34,80*k,5,'#e8f0a0');}
 if((r.tornCool??0)>SB.holdfastCooldown-1.2)for(let k=0;k<8;k++){const t=SB.holdfastCooldown-r.tornCool!,a=k*.8;rect(cx+Math.cos(a)*t*160-3,fy-20-Math.abs(Math.sin(a))*t*120+t*t*200,6,3,'#5c6f3a');}
 if(r.windup>0&&r.attack==='line'){ctx.strokeStyle=`rgba(79,180,120,${.5+pulse})`;ctx.lineWidth=3;ctx.beginPath();const ax=cx+r.face*r.w*.4,ay=r.y+r.h*.45;for(let k=0;k<=10;k++){const a=k/10*Math.PI*2.4;ctx.lineTo(ax-r.face*(12+k*3)*Math.cos(a)*.7,ay-(12+k*3)*Math.sin(a)*.6);}ctx.stroke();ctx.lineWidth=1;}
 if(r.windup>0&&r.attack==='undertow'){const x0=r.face>0?cx+r.w*.0:cx-SB.undertowReach;ctx.globalAlpha=(r.full?.25:.14)+pulse*.6;rect(x0,fy-14,SB.undertowReach,14,r.full?'#3fd08a':'#2e8a5e');ctx.globalAlpha=1;
  const sw=1+Math.min(1,(sargTelegraph('undertow',r.full)-r.windup)/sargTelegraph('undertow',r.full))*(r.full?.9:.5);ctx.fillStyle='rgba(60,140,90,.55)';ctx.beginPath();ctx.arc(cx+r.face*r.w*.35,r.y+r.h*.3,14*sw,0,Math.PI*2);ctx.fill();}
 if(r.windup>0&&r.attack==='verdant'){const k=1-r.windup/SB.eruptCharge;ctx.globalAlpha=.15+k*.25+pulse*.3;rect(cx-SB.eruptReach,fy-10,SB.eruptReach*2,10,'#2fae6a');ctx.globalAlpha=1;
  for(let n=0;n<12;n++){const a=n/12*Math.PI,rr=40+k*80;ctx.strokeStyle='#3f8a5a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx,fy-r.h*.3);ctx.lineTo(cx+Math.cos(a)*rr+Math.sin(time*9+n)*4,fy-r.h*.3-Math.sin(a)*rr);ctx.stroke();}ctx.lineWidth=1;
  text('VERDANT ERUPTION',cx,r.y-50,11,'#e0ffe9','center');}
 const l=r.sline;if(l){const tx=l.x+l.dx*l.len-camera,ty=l.y+l.dy*l.len;ctx.strokeStyle='#2f6e4a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(l.x-camera,l.y);
  for(let k=1;k<=8;k++){const f=k/8;ctx.lineTo(l.x-camera+l.dx*l.len*f-l.dy*Math.sin(f*9+time*20)*5,l.y+l.dy*l.len*f+l.dx*Math.sin(f*9+time*20)*5);}ctx.stroke();ctx.strokeStyle='#7fd09a';ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1;
  ctx.fillStyle='#2f6e4a';ctx.beginPath();ctx.arc(tx,ty,9,0,Math.PI*2);ctx.fill();}
 const b=r.bloom;if(b){const k=b.t/.9,R=(r.attack==='verdant'?SB.eruptReach:90)*(.3+.7*k);ctx.globalAlpha=1-k;for(let n=-6;n<=6;n++){const x=b.x+n/6*R-camera,h=(1-Math.abs(n)/7)*(r.attack==='verdant'?140:60)*(1-k*.4);rect(x-4,b.y-h,8,h,'#3f9a5e');rect(x-8,b.y-h,16,5,'#7fd09a');}ctx.globalAlpha=1;}}
function myrAnim(r:Rival):[string,number]{const total=myrmexTelegraph(r.attack),el=Math.max(0,total-r.windup),f=r.flight;
 if(f)return f.kind==='sting'?['dive',f.t]:f.t<.2?['jumpRise',f.t]:['jumpAir',time];
 if(r.windup>0){if(r.attack==='bomb')return el<.5?['spitBrew',el]:['spitHold',el-.5];if(r.attack==='swarm')return ['ultCharge',el];return ['jumpFlap',(el*2.2)%.25];}
 if(r.stagger>0){if(r.attack==='bomb')return ['spitThrow',MB.bombRecover-r.stagger];if(r.attack==='sting')return ['slamLand',MB.stingRecover-r.stagger];if(r.attack==='swarm')return ['ultRoar',MB.swarmRecover-r.stagger];}
 return r.perch?.air?['jumpAir',time]:['idle',time];}
// The kit's marks: the sting's shadow, the swelling stinger and the bomb's landing mark, the wing-buzz and the post he is going to, the Swarm's charge;
// bombs in flight, poison clouds, drones, the sting's splash ring.
function drawMyrmexFx(r:Rival){const cam=camera,vw=viewW(),cx=r.x+r.w/2,sting={x:cx-r.face*r.w*.2,y:r.y+r.h*.2},pulse=.25+.25*Math.abs(Math.sin(time*14));
 const ellipse=(x:number,y:number,rx:number,ry:number,fill:string,alpha:number)=>{ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x-cam,y,rx,ry,0,0,7);ctx.fill();ctx.globalAlpha=1;};
 // Poison clouds: a lumpy violet haze, fading over its last second.
 for(const c of r.clouds??[]){const x=c.x-cam;if(x<-c.r-40||x>vw+c.r+40)continue;const k=Math.min(1,c.life);
  for(let n=0;n<6;n++){const a=n*1.05+time*.4,rr=c.r*(.45+.12*Math.sin(time*1.7+n));ctx.globalAlpha=.16*k;ctx.fillStyle=n%2?'#9b3fd6':'#c97aff';ctx.beginPath();ctx.arc(x+Math.cos(a)*c.r*.4,c.y+Math.sin(a)*c.r*.25,rr,0,7);ctx.fill();}
  ctx.globalAlpha=1;}
 // Telegraphs.
 if(r.windup>0&&r.attack==='sting'){const k=1-r.windup/MB.stingTelegraph,mx=r.mark??cx,my=r.markY??groundAt(mx);ellipse(mx,my-3,MB.stingRadius*(1-k*.5),9*(1-k*.4),'#2a1630',.25+.35*k);
  ctx.strokeStyle='#ff4fd8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(mx-cam,my-3,MB.stingRadius*(1-k*.5),9,0,0,7);ctx.stroke();ctx.lineWidth=1;ctx.globalAlpha=.35*k;ctx.strokeStyle='#ff4fd8';ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(cx-cam,r.y+r.h);ctx.lineTo(mx-cam,my-6);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='bomb'){const k=1-r.windup/MB.bombTelegraph,mx=r.mark??cx,my=surfaceBelow(buildings,mx,sting.y);ellipse(mx,my-3,MB.cloudRadius*.6,7,'#c97aff',pulse);
  ctx.fillStyle='#d94bff';ctx.beginPath();ctx.arc(sting.x-cam,sting.y,4+9*k,0,7);ctx.fill();ctx.globalAlpha=.5;ctx.fillStyle='#ffd0ff';ctx.beginPath();ctx.arc(sting.x-cam-2,sting.y-2,2+3*k,0,7);ctx.fill();ctx.globalAlpha=1;}
 if(r.windup>0&&r.attack==='hop'){for(const d of [-1,1]){ctx.globalAlpha=.18+.22*Math.abs(Math.sin(time*40));ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.ellipse(cx+d*r.w*.35-cam,r.y+r.h*.25,r.w*.45,r.h*.18,d*.5,0,7);ctx.fill();}ctx.globalAlpha=1;
  const to=r.hopTo;if(to){ctx.globalAlpha=.3+.4*Math.abs(Math.sin(time*14));if(to.air){ctx.strokeStyle='#ffb13b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse((to.x0+to.x1)/2-cam,to.y,r.w*.5,8,0,0,7);ctx.stroke();ctx.lineWidth=1;}else rect(to.x0-cam,to.y-5,to.x1-to.x0,5,'#ffb13b');ctx.globalAlpha=1;}}
 if(r.windup>0&&r.attack==='swarm'){const k=1-r.windup/MB.swarmCharge;ellipse(cx-r.face*r.w*.25,r.y+r.h*.55,30+50*k,22+30*k,'#c04bff',.15+.3*k*(.55+.45*Math.sin(time*13)));
  for(let n=0;n<8;n++){const a=time*3+n*.8,rr=40+30*k;rect(cx+Math.cos(a)*rr-cam,r.y+r.h*.5+Math.sin(a*1.3)*rr*.5,3,2,'#2a1630');}}
 // In the air: a blur of wings.
 if(r.perch?.air||r.flight&&r.flight.kind!=='sting'){ctx.globalAlpha=.12+.1*Math.abs(Math.sin(time*50));ctx.fillStyle='#fff2c8';for(const d of [-1,1]){ctx.beginPath();ctx.ellipse(cx+d*r.w*.3-cam,r.y+r.h*.22,r.w*.4,r.h*.12,d*.4,0,7);ctx.fill();}ctx.globalAlpha=1;}
 // Bombs in flight: a glossy magenta bubble.
 for(const b of r.bombs??[]){const x=b.x-cam;ctx.fillStyle='#b02fd6';ctx.beginPath();ctx.arc(x,b.y,MB.bombSize*.7,0,7);ctx.fill();ctx.fillStyle='#ffc8ff';ctx.beginPath();ctx.arc(x-2,b.y-2,MB.bombSize*.25,0,7);ctx.fill();}
 // His drones: dark bodies, a shimmer of wings, a short violet trail.
 for(const d of r.drones??[]){const x=d.x-cam;if(x<-20||x>vw+20)continue;ctx.globalAlpha=.35;rect(x-d.vx*.03-1,d.y-d.vy*.03,2,2,'#c04bff');ctx.globalAlpha=1;rect(x-3,d.y-2,6,4,'#2a1630');rect(x+1,d.y-1,2,2,'#ff4f9a');
  ctx.globalAlpha=.5;ctx.fillStyle='#f4e8ff';ctx.fillRect(x-4,d.y-4-Math.abs(Math.sin(time*60+d.seed))*2,3,2);ctx.fillRect(x+1,d.y-4-Math.abs(Math.cos(time*60+d.seed))*2,3,2);ctx.globalAlpha=1;}
 if(r.ring){const k=r.ring.t/.6;ctx.globalAlpha=1-k;ctx.strokeStyle='#ff4fd8';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(r.ring.x-cam,r.ring.y-4,MB.stingRadius*(.3+k*.9),10*(1-k*.4),0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;}
 if(r.stagger>.3&&r.windup===0&&r.cooldown>0&&!r.dead&&!r.flight)text('WINDED',cx-cam,r.y-28,10,'#f0a8ff','center');}
// Afterburn: a cluster of flickering flame tongues licking up the wall where the jet hit, dying down over its last second.
function drawBurns(){for(const f of burns){const z=f.size,x=f.x-camera+f.side*5*z,y=f.b.base-f.y,k=Math.min(1,f.t);if(x<-40||x>viewW()+40)continue;
 for(let n=0;n<2;n++){const cx=x+f.side*n*7*z,hh=(12+9*Math.abs(Math.sin(time*9+n*1.7+f.y*.3)))*k*z,ww=(5+n*2)*z;
  poly([[cx-ww,y+6],[cx-ww*.3,y-hh*.5],[cx,y-hh],[cx+ww*.4,y-hh*.45],[cx+ww,y+6]],'#e8401a');
  poly([[cx-ww*.5,y+6],[cx,y-hh*.55],[cx+ww*.5,y+6]],'#ffb13b');}}}
// Flame Jet: flickering octagons marched along the cone, dark red outside to a white-hot core, ragged at the tip.
// Fission Beam: crystal magenta, layered dark rim to a white-pink core, thicker with charge, shimmering along its length, with a
// flare at the jaws and a burst where it hits.
function drawBeam(j:Jet){if(j.phase!=='on'||j.len<=0)return;const g=Math.sqrt(scale(combat)),c=j.charge??0,full=(B.beamWidth[0]+(B.beamWidth[1]-B.beamWidth[0])*c)*g/2*Math.min(1,j.on/.06),nx=-j.dy,ny=j.dx;
 const fade=Math.min(1,((j.burst??0)-j.on)/.12+.25),ox=j.ox-camera,oy=j.oy,ex=ox+j.dx*j.len,ey=oy+j.dy*j.len;
 for(const [k,col] of [[1.35,'#b25f9c'],[1,'#d46fae'],[.7,'#f291ca'],[.35,'#ffbedf']] as [number,string][]){
  const r=Math.max(.8,full*k*fade*(.88+.12*Math.sin(time*57+k*7)));
  poly([[ox+nx*r,oy+ny*r],[ex+nx*r,ey+ny*r],[ex-nx*r,ey-ny*r],[ox-nx*r,oy-ny*r]],col);
  disc(ox,oy,r*1.25,col,12);if(j.stop)disc(ex,ey,r*1.6,col,12);}}
// Atom Rave beams: Fission Beam layers (dark rim to pale core) on every live beam, flickering; then the flare, a crystal disc that
// swells out to the blast range in an instant and fades.
function drawRave(){const r=rave;if(r)for(const b of r.beams){if(b.len<=0)continue;const ox=b.ox-camera,oy=b.oy,ex=ox+b.dx*b.len,ey=oy+b.dy*b.len,nx=-b.dy,ny=b.dx;
  for(const [k,col] of [[1.35,'#b25f9c'],[1,'#d46fae'],[.7,'#f291ca'],[.35,'#ffbedf']] as [number,string][]){const q=Math.max(.8,b.r*k*(.88+.12*Math.sin(time*57+k*7+b.ox)));
   poly([[ox+nx*q,oy+ny*q],[ex+nx*q,ey+ny*q],[ex-nx*q,ey-ny*q],[ox-nx*q,oy-ny*q]],col);disc(ox,oy,q*1.25,col,12);if(b.stop)disc(ex,ey,q*1.6,col,12);}}
 const f=raveFlash;if(!f)return;const p=Math.min(1,f.t/.12),fade=f.t<.12?1:1-(f.t-.12)/.33;if(fade<=0)return;
 ctx.save();ctx.globalAlpha=fade*.75;disc(f.x-camera,f.y,f.r*p,'#f291ca',32);ctx.globalAlpha=fade;disc(f.x-camera,f.y,f.r*p*.6,'#ffbedf',28);disc(f.x-camera,f.y,f.r*p*.3,'#ffffff',24);ctx.restore();}
// MechaKaiban as the boss (TYO card 6): his effects. The thrusters (building for the check, lifting him on the boots, a vent of steam when he lands dry),
// the minigun tracers, the lock reticle settling on the kaiju, his missiles and their smoke, the blasts, the chest glow and the cannon.
function drawMechaBossFx(r:Rival){const k=r.mk!,cx=r.x+r.w/2-camera,feetY=r.y+r.h;
 if(k.fly||(r.attack==='stampede'&&r.windup>0)||k.check){const up=!!k.fly&&k.fly.phase!=='down';for(const s of [-1,1]){const fx=cx+s*r.w*.22,len=(up?26:14)+Math.random()*10;
  poly([[fx-6,feetY],[fx,feetY+len],[fx+6,feetY]],'#ffb13b');poly([[fx-3,feetY],[fx,feetY+len*.6],[fx+3,feetY]],'#fff2c2');}
  if(!k.fly){const bx=cx-r.face*r.w*.45;poly([[bx,r.y+r.h*.35],[bx-r.face*(18+Math.random()*8),r.y+r.h*.4],[bx,r.y+r.h*.48]],'#ffb13b');}}
 if(k.vent>0){ctx.globalAlpha=.5;for(let n=0;n<4;n++)rect(cx-20+n*12+Math.sin(time*7+n)*3,r.y-10-((time*40+n*9)%30),10,8,'#d9dee2');ctx.globalAlpha=1;
  if(Math.sin(time*10)>0)text('VENTING',cx,r.y-24,9,'#e8401a','center');}
 if(r.attack==='stampede'&&r.windup>0){const x0=r.face>0?r.x+r.w:r.x-MKB.checkReach;ctx.globalAlpha=.18+.2*Math.abs(Math.sin(time*14));rect(x0-camera,feetY-16,MKB.checkReach,16,'#e8401a');ctx.globalAlpha=1;}
 for(const t of k.tracers){const x=t.x-camera;ctx.strokeStyle='#ffe9a6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,t.y);ctx.lineTo(x-t.vx*.02,t.y-t.vy*.02);ctx.stroke();}ctx.lineWidth=1;
 if(r.attack==='shotgun'&&r.windup>0){const a=cx+r.face*r.w*.42;rect(a-3,r.y+r.h*.42-3,6,6,Math.sin(time*40)>0?'#ffe9a6':'#5a6a7a');}
 if(r.attack==='lob'&&r.windup>0){const f=1-r.windup/MKB.lockTelegraph,x=k.lockX-camera,y=k.lockY,rr=34-14*f,col=f>.85?'#ff4d6a':'#ffd36b';ctx.strokeStyle=col;ctx.lineWidth=2;
  for(let q=0;q<4;q++){const a=time*3+q*Math.PI/2;ctx.beginPath();ctx.arc(x,y,rr,a,a+.7);ctx.stroke();}ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,rr*.55,-Math.PI/2,-Math.PI/2+f*Math.PI*2);ctx.stroke();ctx.lineWidth=1;
  text(f>.85?'LOCKED':'LOCKING',x,y-rr-6,8,col,'center');}
 for(const m of k.missiles){for(let i=0;i<m.trail.length;i++){const [x,y]=m.trail[i],a=i/m.trail.length;rect(x-camera-2,y-2,4,4,`rgba(200,205,210,${(a*.5).toFixed(2)})`);}
  const a=Math.atan2(m.vy,m.vx),c=Math.cos(a),n=Math.sin(a),x=m.x-camera,y=m.y,pt=(u:number,v:number)=>[x+u*c-v*n,y+u*n+v*c];
  poly([pt(9,0),pt(-7,-3),pt(-7,3)],'#dfe5ea');poly([pt(-7,-3),pt(-10,-5),pt(-10,5),pt(-7,3)],'#5a6a7a');poly([pt(-10,-2),pt(-16-Math.random()*5,0),pt(-10,2)],'#ffb13b');}
 for(const b of k.booms){const q=b.t/.5;ctx.globalAlpha=1-q;ctx.fillStyle='#ffb13b';ctx.beginPath();ctx.arc(b.x-camera,b.y,MKB.blastRadius*(.4+.6*q),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
 const charging=r.attack==='beam'&&r.windup>0,ch={x:cx+r.face*r.w*.3,y:r.y+r.h*.38};drawDropRig(r);drawBeamLock();
 if(charging){const g=Math.max(0,Math.min(1,1-r.windup/(cn?.phase==='face'?cn.window:MKB.cannonCharge)));ctx.fillStyle=`rgba(201,223,240,${(.3+.5*g).toFixed(2)})`;ctx.beginPath();ctx.arc(ch.x,ch.y,8+22*g,0,Math.PI*2);ctx.fill();
  if(Math.sin(time*12)>0)text('CHEST CANNON',cx,r.y-28,10,'#c9dff0','center');}
 const c=k.cannon;if(c){const x0=c.ox-camera,x1=x0+c.dir*c.len,lo=Math.min(x0,x1),w=Math.abs(x1-x0),half=MKB.cannonWidth/2,fl=1+Math.sin(time*40)*.06;
  rect(lo,c.oy-half*1.25*fl,w,half*2.5*fl,'#5f7f9c55');rect(lo,c.oy-half*fl,w,half*2*fl,'#7d9bb5');rect(lo,c.oy-half*.55,w,half*1.1,'#c9dff0');rect(lo,c.oy-half*.2,w,half*.4,'#ffffff');
  ctx.fillStyle='#c9dff0';ctx.beginPath();ctx.arc(x0,c.oy,half*1.2,0,Math.PI*2);ctx.fill();}}
function mkBossDebug(){const r=rival;if(!r?.mk)return null;const k=r.mk;return {attack:r.attack,windup:r.windup,stagger:r.stagger,pay:k.pay,fuel:k.fuel,breaks:k.breaks,vent:k.vent,downed:k.downed,fired:k.fired,landed:k.landed,
 flying:k.fly?.phase??null,punch:!!k.punch,check:!!k.check,burst:!!k.burst,tracers:k.tracers.length,missiles:k.missiles.map(m=>({x:m.x,y:m.y})),cannon:k.cannon?{dir:k.cannon.dir,y:k.cannon.oy,len:k.cannon.len}:null,lock:{x:k.lockX,y:k.lockY}};}
// MechaKaiban's effects: tracer rounds, missiles and their smoke, the lock reticle, the chest cannon.
function drawMecha(){
 for(const t of tracers){const x=t.x-camera,k=.022;ctx.strokeStyle='#ffe9a6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,t.y);ctx.lineTo(x-t.vx*k,t.y-t.vy*k);ctx.stroke();rect(x-1,t.y-1,3,3,'#fff7dc');}
 for(const m of missiles){for(let i=0;i<m.trail.length;i++){const [x,y]=m.trail[i],a=i/m.trail.length;rect(x-camera-2,y-2,4,4,`rgba(200,205,210,${(a*.5).toFixed(2)})`);}
  const a=Math.atan2(m.vy,m.vx),c=Math.cos(a),n=Math.sin(a),x=m.x-camera,y=m.y,pt=(u:number,v:number)=>[x+u*c-v*n,y+u*n+v*c];
  poly([pt(9,0),pt(-7,-3),pt(-7,3)],'#dfe5ea');poly([pt(-7,-3),pt(-10,-5),pt(-10,5),pt(-7,3)],'#5a6a7a');poly([pt(-10,-2),pt(-16-Math.random()*5,0),pt(-10,2)],'#ffb13b');}
 if(mkLock&&mkLock.t>=MK.tapTime&&mkLock.target){const t=mkLock.target,cx=t.x+t.w/2-camera,cy=t.y+t.h/2,r=Math.max(16,Math.max(t.w,t.h)*.6),f=mkLock.fill,col=f>=1?'#ff4d6a':'#ffd36b',spin=time*3;
  ctx.strokeStyle=col;ctx.lineWidth=2;for(let k=0;k<4;k++){const a=spin+k*Math.PI/2;ctx.beginPath();ctx.arc(cx,cy,r,a,a+.7);ctx.stroke();}
  ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r*.55,-Math.PI/2,-Math.PI/2+f*Math.PI*2);ctx.stroke();rect(cx-1,cy-1,3,3,col);text(f>=1?'LOCKED':'LOCKING',cx,cy-r-6,8,col,'center');
  if(cx<0||cx>viewW())text(cx<0?'◀ TARGET':'TARGET ▶',cx<0?8:viewW()-8,cy,10,col,cx<0?'left':'right');}
 const c=mkCannon;if(c){if(!c.fired){const g=.4+.6*Math.min(1,1-ultimateTimer/MK.cannonCharge);ctx.fillStyle=`rgba(242,145,202,${(.35*g).toFixed(2)})`;ctx.beginPath();ctx.arc(c.ox-camera,c.oy,c.half*g,0,Math.PI*2);ctx.fill();}
  else if(c.len>0){const x0=c.ox-camera,x1=x0+c.dir*c.len,lo=Math.min(x0,x1),w=Math.abs(x1-x0),flick=1+Math.sin(time*40)*.06;
   rect(lo,c.oy-c.half*1.25*flick,w,c.half*2.5*flick,'#d46fae55');rect(lo,c.oy-c.half*flick,w,c.half*2*flick,'#f291ca');rect(lo,c.oy-c.half*.55,w,c.half*1.1,'#ffbedf');rect(lo,c.oy-c.half*.2,w,c.half*.4,'#ffffff');
   ctx.fillStyle='#ffbedf';ctx.beginPath();ctx.arc(x0,c.oy,c.half*1.2,0,Math.PI*2);ctx.fill();}}}
// MechaKaiban's weapons row (missile pips, the AMMO belt, boot FUEL), above the health meter.
function mechaHud(){if(!isMecha())return;const y=touchUI()?132+TOUCH_BAR:458;
 text('MISSILES',24,y-7,9,'#c9d6e2');for(let i=0;i<MK.payload;i++){const on=i<mkMissiles;rect(24+i*16,y-2,12,9,on?'#f291ca':'#2c3540');if(on)rect(26+i*16,y,8,2,'#ffbedf');}
 const low=(v:number)=>v<.25&&Math.floor(time*4)%2===0,ammo=mkRounds/MK.belt;
 text(mkRounds<=0?'AMMO · EMPTY':'AMMO',100,y-7,9,mkRounds<=0||mkDry>0?'#ff6b6b':'#c9d6e2');rect(100,y,110,5,'#263b3c');rect(100,y,110*ammo,5,low(ammo)?'#fff3c4':'#e8c66a');
 text(mkFlying?'FUEL · BOOTS':'FUEL',226,y-7,9,mkFuel<=0?'#ff6b6b':'#c9d6e2');rect(226,y,90,5,'#263b3c');rect(226,y,90*mkFuel,5,low(mkFuel)?'#fff3c4':'#8ec9ff');}
function drawMunitions(b:typeof buildings[number],x:number,h:number,y:number,w:number){const base=b.base,hurt=b.hpNow<b.hp*.55;
 rect(x-4,base-8,w+8,8,'#4d5544');rect(x,y+h*.25,w,h*.75,'#6b7559');for(let xx=x+6;xx<x+w-6;xx+=10)rect(xx,y+h*.25,2,h*.75,'#5a6349');
 poly([[x-2,y+h*.28],[x+w/2,y],[x+w+2,y+h*.28]],'#59634a');rect(x+w/2-26,y+h*.42,52,11,'#2e3328');text('MUNITIONS',x+w/2,y+h*.42+9,8,'#e8d77a','center');
 for(let k=0;k<3;k++){const cx=x+8+k*14;rect(cx,base-18,12,10,'#7a6a3a');rect(cx+2,base-15,8,2,'#c9b25a');}
 rect(x+w-20,base-22,14,14,'#f0c53a');poly([[x+w-13,base-20],[x+w-8,base-11],[x+w-18,base-11]],'#2e3328');
 if(hurt&&b.hpNow>0&&Math.random()<.3)sparks(x+w*Math.random(),y+h*.3,1,1,'#ffcf73');}
function drawJet(){const j=jet;if(j&&isAtomo()){drawBeam(j);return;}if(!j||j.phase!=='on'||j.len<=0||isBelial())return;
 const g=Math.sqrt(scale(combat)),[w0,w1]=B.jetWidth,R=B.jetRange*g,nx=-j.dy,ny=j.dx;
 for(const [k,col] of [[1,'#a8281a'],[.78,'#ec5a17'],[.52,'#ffae2e'],[.26,'#fff2c0']] as [number,string][])
  for(let d=0;d<=j.len;d+=5){const f=Math.min(1,d/R),tip=Math.min(1,(j.len-d)/(14*g)+.35),wob=Math.sin(time*47+d*.37+k*9),full=(w0+(w1-w0)*f)*g,r=full*k*tip*(.82+.18*Math.sin(time*61+d*.23));
   if(r<1)continue;const [px,py]=jetPoint(j,d,full),bent=d>=j.bend,x=px+(bent?0:nx*wob*r*.3)-camera,y=py+(bent?-Math.abs(wob)*r*.25:ny*wob*r*.3),q=r*.41;
   poly([[x-q,y-r],[x+q,y-r],[x+r,y-q],[x+r,y+q],[x+q,y+r],[x-q,y+r],[x-r,y+q],[x-r,y-q]],col);}}
// Acid Vomit: a ropey stream of round blobs along the arc, dark rim to a pale core, thicker the higher the pressure, wobbling, with
// a few stray drops peeling off it.
function drawSpew(){const j=jet,pts=spewState.pts;if(!j||j.phase!=='on'||!isBelial()||pts.length<2)return;
 const g=Math.sqrt(scale(combat)),full=(2.6+2.6*jetFuel)*g;
 for(const [k,col] of [[1,'#3f5a12'],[.72,'#8fbf22'],[.42,'#c8f03a'],[.18,'#efffb0']] as [number,string][])
  for(let i=0;i<pts.length;i++){const [px,py]=pts[i],f=i/(pts.length-1),wob=Math.sin(time*38+i*.9+k*4),r=full*k*(.85+.25*wob)*(i<3?.7+i*.1:1)*(1-.25*f);
   if(r<.8)continue;disc(px-camera,py,r,col,8);}
 for(let i=4;i<pts.length;i+=9){const [px,py]=pts[i],o=(time*90+i*13)%14;disc(px-camera+Math.sin(i)*3*g,py+o*g,1.4*g,'#9ccc2a',6);}}
// Corroded buildings: green streaks running down from the top and pitting on the facade, more of both with more stacks, fizzing.
function drawCorrosion(b:typeof buildings[number],x:number,h:number,bw=b.w,y=b.base-h){const c=corr.get(b);if(!c||h<10||bw<20)return;const n=c.stacks*3,fade=Math.min(1,c.t/1.5);
 for(let i=0;i<n;i++){const sx=x+6+((i*37+Math.round(b.x))%Math.max(8,bw-18)),len=(h*(.18+.12*c.stacks))*(.6+.4*Math.abs(Math.sin(i*2.7)))*fade,wid=2+(i%3);
  rect(sx,y+4,wid,len,'#7fa61e');rect(sx,y+4,Math.max(1,wid-1),len*.7,'#b8e63a');rect(sx-1,y+4+len,wid+2,3,'#c8f03a');}
 for(let i=0;i<c.stacks*4;i++){const px=x+8+((i*53+Math.round(b.x)*3)%Math.max(8,bw-20)),py=y+12+((i*71)%Math.max(8,h-30));rect(px,py,4,3,'#5f7f16');rect(px+1,py,2,1,'#c8f03a');}}
// Eruption: while charging, a pulsing glow round him that swells and flickers faster as the pressure builds; then the explosion, a
// fireball filling the blast circle (layered polygons, white core to dark rim) with a shock ring racing just ahead of it, then fading.
function disc(x:number,y:number,r:number,col:string,n=20){const pts:number[][]=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}poly(pts,col);}
// The charge shudders him in place, harder as the pressure builds.
function eruptionShudder(){if(rave&&!rave.fired&&combat.ultimateTime>0){const p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.raveCharge);return Math.round(Math.sin(time*60)*p*1.5);}
 if(verdant&&!verdant.erupted&&combat.ultimateTime>0){const p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/SARG.vErupCharge);return Math.round(Math.sin(time*40)*p*1.4);}
 if(deluge&&!deluge.spout&&combat.ultimateTime>0){const p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.delugeCharge);return Math.round(Math.sin(time*55)*p*1.6);}
 const e=eruption;if(!e||e.blasted)return 0;const p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.eruptCharge);return Math.round(Math.sin(time*70)*p*2.2);}
// Acid Deluge geyser: a thick wobbling column of acid blobs from the jaws straight up past the top of the view, dark rim to pale core
// like the Acid Vomit stream, swelling in over its first instant and thinning out as it stops.
function drawGeyser(){const d=deluge;if(!d?.spout||d.spoutT>d.spoutLen+.12)return;
 const g=Math.sqrt(scale(combat)),top=C.ground-C.ground/zoom-cameraY-30,grow=Math.min(1,d.spoutT/.1),fade=d.spoutT>d.spoutLen?1-(d.spoutT-d.spoutLen)/.12:1,full=9*g*grow*fade,x0=d.mx-camera;
 if(full<.8)return;
 for(const [k,col] of [[1,'#3f5a12'],[.72,'#8fbf22'],[.42,'#c8f03a'],[.18,'#efffb0']] as [number,string][])
  for(let y=d.my,i=0;y>top;y-=6,i++){const up=(d.my-y)/Math.max(1,d.my-top),wob=Math.sin(time*36+i*.8+k*3),r=full*k*(.85+.2*wob)*(1+up*.6);
   disc(x0+Math.sin(time*9+i*.35)*2*g*up,y,r,col,8);}
 // Gobs bursting off the column.
 for(let i=0;i<10;i++){const ph=(time*1.7+i*.137)%1,y=d.my-(d.my-top)*ph,x=x0+Math.sin(i*2.3+time*4)*full*(1.4+ph);disc(x,y,1.8*g,'#9ccc2a',6);}}
// Deluge rain: elongated drops, a dark trailing streak behind a bright head.
function drawRain(){for(const r of rain){const x=r.x-camera;if(x<-10||x>viewW()+10)continue;const z=r.size,len=z*Math.min(6,2+r.vy/250);
 rect(x-z*.5,r.y-len,z,len,'#7fa61e99');rect(x-z*.6,r.y-z*1.4,z*1.2,z*1.6,'#c8f03a');rect(x-z*.25,r.y-z*1.1,z*.5,z*.6,'#efffb0');}}
function drawEruptionGlow(){const e=eruption;if(!e||e.blasted)return;const w=bodyWidth(),h=bodyHeight(),{x,y,g}=eruptionCore(w,h),p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.eruptCharge),pulse=.5+.5*Math.sin(time*(8+30*p));
 const r=(36+64*p+10*pulse)*g,sx=x-camera,sy=Math.min(groundAt(x)-r*.2,y+h*.2);
 disc(sx,sy,r*1.3,`rgba(232,64,26,${(.1+.18*p*pulse).toFixed(3)})`);disc(sx,sy,r,`rgba(255,138,31,${(.12+.22*p*pulse).toFixed(3)})`);disc(sx,sy,r*.55,`rgba(255,226,140,${(.1+.25*p*pulse).toFixed(3)})`);}
// Over the body: the hide itself glows hotter as the pressure builds.
function drawEruptionHeat(){const e=eruption;if(!e||e.blasted)return;const w=bodyWidth(),h=bodyHeight(),{x,y,g}=eruptionCore(w,h),p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.eruptCharge),pulse=.5+.5*Math.sin(time*(8+30*p));
 disc(x-camera,Math.min(groundAt(x)-8,y+h*.25),(26+14*p)*g,`rgba(255,200,90,${(.04+.14*p*pulse).toFixed(3)})`);}
function drawEruption(){const e=eruption;if(!e?.blasted)return;const w=bodyWidth(),h=bodyHeight(),{x,y,g}=eruptionCore(w,h),R=B.eruptBlastRange*g,t=e.boom,grow=Math.min(1,t/.18),fade=Math.max(0,1-Math.max(0,t-.25)/.5),sx=x-camera;
 if(fade<=0)return;const r=R*(.3+.7*Math.sqrt(grow)),a=(v:number)=>(v*fade).toFixed(3);
 for(const [k,col] of [[1,`rgba(168,40,26,${a(.55)})`],[.82,`rgba(236,90,23,${a(.7)})`],[.6,`rgba(255,174,46,${a(.8)})`],[.35,`rgba(255,242,192,${a(.9)})`]] as [number,string][]){
  const pts:number[][]=[];for(let i=0;i<28;i++){const an=i/28*Math.PI*2,j=1+.07*Math.sin(time*40+i*2.3+k*5);pts.push([sx+Math.cos(an)*r*k*j,y+Math.sin(an)*r*k*j]);}poly(pts,col);}
 const ring=R*(.4+.75*Math.min(1,t/.3));if(t<.45)for(let i=0;i<36;i++){const an=i/36*Math.PI*2,z=(9-12*t)*g;rect(sx+Math.cos(an)*ring-z/2,y+Math.sin(an)*ring-z/2,z,z,i%2?'#ffd34d':'#fff2c0');}}
// The Swarm on screen. While he charges, a venom-lit glow swells and throbs in the abdomen. The burst sends out a violet
// shockwave ring. Each drone glows (additively, so a dense knot of them reads as a bright violet cloud), drags a streak behind it
// and a little comet of dark specks (looks only: five per drone, strung along its trail), and is drawn bigger with the stage:
// a red body and dark head, a glowing venom sting, blurred wings. Stings flash a violet-white star.
// While the swarm is out (looks only), a tornado of bugs whirls round him: a funnel narrow at his feet and flaring wide overhead,
// reaching far above him and leaning as it sways. Each bug spirals up it and wraps back to the bottom; the half of the funnel behind
// him is drawn before him (smaller, darker) and the front half after. It spins up as the abdomen bursts and thins as drones die.
function drawTornado(front:boolean){const nu=ultWasps();if(!nu)return;const g=Math.sqrt(scale(combat)),f=Math.min(1,nu/B.swarmCount)*Math.min(1,hive?hive.t/.35:1),
 w=bodyWidth(),h=bodyHeight(),cx=player.x-camera+w/2,foot=player.y+h,H=Math.max(440,h*4.5),r0=w*.55,r1=r0+H*.5,n=Math.round(650*f),z=Math.max(2.2,2.6*g);
 if(f<=0)return;
 if(!front){// Funnel haze: stacked dark violet bands, wider going up.
  for(let k=0;k<10;k++){const t=(k+.5)/10,y=foot-t*H,lean=Math.sin(time*1.3+t*2)*H*.08*t,r=r0+(r1-r0)*t**1.4;
   ctx.globalAlpha=.1*f;ctx.fillStyle=k%2?'#3a0f52':'#6a1f8a';ctx.beginPath();ctx.ellipse(cx+lean,y,r*(1+.06*Math.sin(time*7+k)),H/10*.9,0,0,Math.PI*2);ctx.fill();}}
 for(let i=0;i<n;i++){const u=(i*.618034)%1,v=(i*.414214)%1,t=(u+time*(.18+.14*v))%1,a=time*(3.2+2.5*v)*(1-.4*t)+i*2.39996,
  depth=Math.sin(a);if((depth>=0)!==front)continue;
  const lean=Math.sin(time*1.3+t*2)*H*.08*t,r=(r0+(r1-r0)*t**1.4)*(.75+.35*v),x=cx+lean+Math.cos(a)*r+Math.sin(time*21+i)*2*g,
   y=foot-t*H+depth*r*.18+Math.cos(time*17+i*1.7)*3*g,q=z*(front?1+.4*depth:.7)*(.8+.5*u)*(t<.08?t/.08:1);
  ctx.globalAlpha=front?.95:.6;rect(x-q*.7,y-q/2,q*1.4,q,i%7===0?'#c04bff':front?(i%3?'#1e0810':'#4a1020'):'#2a1430');
  if(front&&Math.sin(time*70+i*1.3)>0){ctx.globalAlpha=.55;rect(x-q*.6,y-q*1.2,q*1.2,q*.6,'#fff2dc');}}
 // Grit kicked up round the base.
 if(front)for(let i=0;i<40*f;i++){const a=time*5+i*2.4,t=((i*.37+time*.9)%1)*.25,r=r0*(1+t*2),x=cx+Math.cos(a)*r,y=foot-t*60*g+Math.sin(a)*6*g;
  ctx.globalAlpha=.5*(1-t*4);rect(x-1.5*g,y-1.5*g,3*g,3*g,i%2?'#8d7a66':'#c9a77c');}
 ctx.globalAlpha=1;}
// Hives: a lumpy papery comb stuck to the roof, cells dotted dark, a few drones crawling on it. A warning hive swells and pulses before it goes.
function drawHives(){for(const h of hives){if(h.state==='burst'||h.state==='dissolved')continue;const sx=h.x-camera;if(sx<-60||sx>viewW()+60)continue;
 const warn=h.state==='warn',p=(warn?1+.12*Math.sin(time*18)+.15*(1-Math.max(0,h.t)/HIVE.throb):1)*(h.big?HIVE.big.scale:1),w=HIVE.w*p,hh=HIVE.h*p,y=hiveTop(h);
 rect(sx-2,y-4,4,4,'#3a2f22');
 rect(sx-w/2,y-hh,w,hh*.8,warn?'#c98a2a':'#a88a5a');rect(sx-w/2+3,y-hh-3,w-6,4,'#b89a68');rect(sx-w/2+2,y-hh*.2,w-4,hh*.25,'#8a6e44');
 for(let k=0;k<6;k++)rect(sx-w/2+4+((k*7)%Math.max(1,w-8)),y-hh+4+((k*5)%Math.max(1,hh*.6)),2,2,'#3a2a14');
 for(let k=0;k<3;k++){const a=time*2+k*2.1;rect(sx+Math.cos(a)*w*.4-1,y-hh*.5+Math.sin(a*1.3)*hh*.3-1,2,2,'#1f1a12');}}}
function drawSwarm(){drawHives();const g=Math.sqrt(scale(combat)),C2=ctx as any;
 if(swarm&&!swarm.released&&combat.ultimateTime>0){const w=bodyWidth(),h=bodyHeight(),p=Math.min(1,(B.ultimateDuration-combat.ultimateTime)/B.swarmCharge),
  x=player.x-camera+w/2-player.face*w*.25,y=player.y+h*.55,r=(6+16*p)*g*(1+.18*Math.sin(time*(14+16*p)));
  C2.globalCompositeOperation='lighter';for(const [k,a] of [[2.2,.10],[1.4,.18],[.8,.32],[.4,.55]] as [number,number][]){ctx.globalAlpha=a*(.4+.6*p);ctx.fillStyle=k<.5?'#ffe0ff':'#b23cf0';ctx.beginPath();ctx.arc(x,y,r*k,0,Math.PI*2);ctx.fill();}
  C2.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
 if(hive){const t=hive.t,sx=hive.x-camera,R=(40+520*Math.sqrt(t))*g,f=Math.max(0,1-t);
  ctx.globalAlpha=.5*f;ctx.strokeStyle='#d77bff';ctx.lineWidth=(10*f+2)*g;ctx.beginPath();ctx.arc(sx,hive.y,R,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=.8*f;ctx.strokeStyle='#ffe0ff';ctx.lineWidth=(3*f+1)*g;ctx.beginPath();ctx.arc(sx,hive.y,R*.92,0,Math.PI*2);ctx.stroke();
  if(t<.3){const z=(1-t/.3);C2.globalCompositeOperation='lighter';ctx.globalAlpha=.7*z;ctx.fillStyle='#c04bff';ctx.beginPath();ctx.arc(sx,hive.y,70*g*(.6+t*3),0,Math.PI*2);ctx.fill();
   ctx.globalAlpha=.9*z;ctx.fillStyle='#fff2ff';ctx.beginPath();ctx.arc(sx,hive.y,28*g*(.6+t*3),0,Math.PI*2);ctx.fill();C2.globalCompositeOperation='source-over';}
  ctx.globalAlpha=1;}
 drawTornado(true);
 if(!wasps.length&&!stings.length)return;const vw=viewW(),on=(wp:Wasp)=>wp.x-camera>-40&&wp.x-camera<vw+40;
 // Glow pass.
 C2.globalCompositeOperation='lighter';
 for(const wp of wasps){if(!on(wp)||wp.wild)continue;const a=Math.min(1,wp.life*1.5),sx=wp.x-camera;
  ctx.globalAlpha=.07*a;ctx.fillStyle='#a12ee0';ctx.beginPath();ctx.arc(sx,wp.y,26*g,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.22*a;ctx.fillStyle='#d77bff';ctx.beginPath();ctx.arc(sx,wp.y,6*g,0,Math.PI*2);ctx.fill();}
 for(const k of stings){const f=1-k.t/.22,sx=k.x-camera,r=(4+16*k.t/.22)*g;ctx.globalAlpha=.8*f;ctx.fillStyle='#e9a8ff';ctx.beginPath();ctx.arc(sx,k.y,r,0,Math.PI*2);ctx.fill();}
 C2.globalCompositeOperation='source-over';
 // Streaks.
 ctx.lineCap='round';
 for(const wp of wasps){if(!on(wp)||wp.tr.length<4)continue;const a=Math.min(1,wp.life*1.5),n=wp.tr.length;
  if(wp.wild){ctx.globalAlpha=.3*a;ctx.strokeStyle='#4a3a22';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(wp.tr[0]-camera,wp.tr[1]);for(let i=2;i<n;i+=2)ctx.lineTo(wp.tr[i]-camera,wp.tr[i+1]);ctx.stroke();continue;}
  ctx.globalAlpha=.45*a;ctx.strokeStyle='#b23cf0';ctx.lineWidth=2.2*g;ctx.beginPath();ctx.moveTo(wp.tr[0]-camera,wp.tr[1]);for(let i=2;i<n;i+=2)ctx.lineTo(wp.tr[i]-camera,wp.tr[i+1]);ctx.stroke();
  ctx.globalAlpha=.7*a;ctx.strokeStyle='#f0b8ff';ctx.lineWidth=1*g;ctx.beginPath();ctx.moveTo(wp.tr[Math.max(0,n-8)]-camera,wp.tr[Math.max(1,n-7)]);ctx.lineTo(wp.x-camera,wp.y);ctx.stroke();}
 ctx.lineCap='butt';
 // Trailing specks.
 for(const wp of wasps){if(!on(wp)||wp.wild)continue;const a=Math.min(1,wp.life*1.5),n=wp.tr.length;ctx.globalAlpha=a;
  for(let k=1;k<=5;k++){const i=Math.max(0,n-2-k*3);if(i>=n)break;const s=wp.seed*k,ox=Math.sin(time*13+s)*(6+3*k)*g,oy=Math.cos(time*11+s*1.7)*(5+3*k)*g,
   px=(n?wp.tr[i]:wp.x)-camera+ox,py=(n?wp.tr[i+1]:wp.y)+oy,z=Math.max(1.5,2.6*g-k*.25);rect(px-z/2,py-z/2,z,z,k%2?'#2a0a14':'#6a1424');
   if(Math.sin(time*70+s)>0)rect(px-z/2,py-z/2-z*.8,z,z*.6,'#ffe9c866');}}
 // Drones.
 for(const wp of wasps){if(!on(wp))continue;const sx=wp.x-camera,f=wp.vx>=0?1:-1,fl=Math.sin(time*60+wp.seed)>0,z=1.8*g,y=wp.y;
  ctx.globalAlpha=Math.min(1,wp.life*1.5);
  // A wild drone (Paris's swarm): smaller, banded black and amber like a hornet, grey wings; not the kaiju's violet.
  if(wp.wild){const q=2;rect(sx-2.6*q,y-1.2*q,5.2*q,2.4*q,'#1f1a12');rect(sx-1.6*q,y-1.2*q,1.1*q,2.4*q,'#e0a526');rect(sx+.2*q,y-1.2*q,1.1*q,2.4*q,'#e0a526');rect(sx+f*2.4*q-(f>0?0:1.4*q),y-1*q,1.4*q,1.6*q,'#120e08');
   ctx.globalAlpha*=.7;rect(sx-1.8*q,y-(fl?3.6:2.6)*q,3.6*q,(fl?1.3:.9)*q,'#e8eef2');ctx.globalAlpha=1;continue;}
  rect(sx-3*z-(f>0?0:0),y-1.5*z,6*z,3*z,'#7a0f12');rect(sx-2.6*z,y-1.3*z,5.2*z,2.3*z,'#d8301f');rect(sx-1.5*z,y-1.3*z,2.5*z,.8*z,'#ff7a4a');
  rect(sx+f*2.6*z-(f>0?0:1.8*z),y-1.2*z,1.8*z,1.8*z,'#2a0606');rect(sx-f*3.4*z-(f>0?1.6*z:0),y-.2*z,1.6*z,1.1*z,'#e08cff');
  ctx.globalAlpha*=.75;rect(sx-2.2*z,y-(fl?4.2:3)*z,4.4*z,(fl?1.6:1)*z,'#fff4e0');rect(sx-1.2*z,y-(fl?2.2:5)*z+(fl?0:1.6*z),2.4*z,1*z,'#ffe9c8');}
 // Sting stars.
 for(const k of stings){const f=1-k.t/.22,sx=k.x-camera,l=(5+9*f)*g;ctx.globalAlpha=f;rect(sx-l,k.y-.8*g,l*2,1.6*g,'#fff2ff');rect(sx-.8*g,k.y-l,1.6*g,l*2,'#fff2ff');rect(sx-2*g,k.y-2*g,4*g,4*g,'#c04bff');}
 ctx.globalAlpha=1;}
function render(){
 fitCanvas();
 if(mode==='intro'){drawIntro(ctx,introElapsed);return;}
 if(mode==='ending'){drawEnding(ctx,endingName);return;}
 if(['title','setup','selection','freeplay-select','gallery','settings','scores','confirm','progress','conquered'].includes(mode)){drawMenuBackdrop(ctx,time);if(mode==='selection')paintPreviews();return;}
 ctx.clearRect(0,0,960,540);rect(0,0,960,540,CITIES[cityIndex].sky);ctx.save();if(display.shake&&(shake>0||Math.abs(kickX)+Math.abs(kickY)>.3))ctx.translate(Math.round(Math.sin(time*63)*shake+kickX),Math.round(Math.cos(time*77)*shake*.5+kickY));
 rect(0,0,960,540,CITIES[cityIndex].sky);ctx.save();ctx.translate(0,C.ground);ctx.scale(zoom,zoom);ctx.translate(0,-C.ground+cameraY);background();drawKaiban();drawProjectSky();drawSubway();drawPits();drawFloodway();drawPitRuins();drawRock();drawSoft();drawBowl();drawSails();drawSinkholes();drawGalleries();drawCableLines();drawSubwayTrains();drawTren();drawBridge();drawCracks();for(const b of buildings)if(b.topple===2)drawFallen(b);for(const b of buildings)if(b.topple!==1)drawBuilding(b);for(const b of buildings)if(b.topple===1)drawBuilding(b);if(showHitboxes)drawHitboxes();drawMounds();drawTarps();drawBamboo();drawBurns();drawMirrors();drawVerdantWater();drawSnares();drawLine();drawDecals();drawPowerLines();drawLanterns();drawFireworks();drawNeon();drawPortal();drawEscalator();drawStray();drawFeed();drawFloats();drawBuns();drawPicados();for(const c of chunks){const cx=c.x-camera;if(cx<-20||cx>viewW()+20)continue;ctx.globalAlpha=Math.min(1,c.life/.5);rect(cx,c.y,c.s,c.s,c.color);rect(cx,c.y+c.s-1,c.s,1,'#26343a');ctx.globalAlpha=1;}drawVehicles(0);drawPopulation();drawMilitary(0);drawSprays();drawTangles();drawCampaignObjective();
 const exitX=worldWidth-65-camera;
 rect(exitX,groundAt(worldWidth-65)-90,5,90,objectiveOpen()?'#c7ee83':'#6a7d75');
 if(objectiveOpen()){poly([[exitX-20,358],[exitX+6,358],[exitX+6,348],[exitX+27,365],[exitX+6,382],[exitX+6,372],[exitX-20,372]],'#c7ee83');text('EXIT',exitX,342,10,'#213d35','center');}
 if(openLayout()){const wx=60-camera;rect(wx,groundAt(60)-90,5,90,objectiveOpen()?'#c7ee83':'#6a7d75');if(objectiveOpen()){poly([[wx+25,358],[wx-1,358],[wx-1,348],[wx-22,365],[wx-1,382],[wx-1,372],[wx+25,372]],'#c7ee83');text('EXIT',wx+3,342,10,'#213d35','center');}}
 for(const g of growths){if(g.big){drawFormation(g);continue;}const x=g.x-camera;poly([[x-22,groundAt(g.x)],[x-16,groundAt(g.x)-40],[x-5,groundAt(g.x)-24],[x+3,groundAt(g.x)-62],[x+16,groundAt(g.x)-40],[x+22,groundAt(g.x)]],'#cf77b4');poly([[x-4,groundAt(g.x)-5],[x+3,groundAt(g.x)-55],[x+10,groundAt(g.x)-34]],'#ffbedf');text('CRYSTAL',x,groundAt(g.x)-72,8,'#334b43','center');}
 for(const shard of shards){const x=shard.x-camera,y=shard.y+Math.sin(time*3+shard.x)*2;poly([[x,y-8],[x+5,y],[x,y+6],[x-5,y]],'#ffc1e3');rect(x-1,y-5,2,6,'#fff1f6');}
 // Lava pools: a glowing puddle on the street, flickering and shrinking toward the middle as it cools.
 // Flame Jet fires: ragged tongues of flame along the street that shrink and redden as they die down.
 for(const p of pools){if(!p.fire)continue;const f=Math.min(1,p.life/p.max*1.6),x=p.x-camera,z=p.size??1;if(x>viewW()+40||x+p.w<-40)continue;
  rect(x,groundAt(p.x+p.w/2)-2,p.w,3,'#3a1a14');
  for(let k=0;k<3;k++){const cx=x+p.w*(k+.5)/3,hh=(10+8*Math.abs(Math.sin(time*11+p.x*.37+k*2.1)))*f*z,ww=p.w/6;
   poly([[cx-ww,groundAt(p.x+p.w/2)],[cx-ww*.4,groundAt(p.x+p.w/2)-hh*.6],[cx,groundAt(p.x+p.w/2)-hh],[cx+ww*.5,groundAt(p.x+p.w/2)-hh*.55],[cx+ww,groundAt(p.x+p.w/2)]],f>.5?'#e8401a':'#a8341c');
   if(f>.3)poly([[cx-ww*.5,groundAt(p.x+p.w/2)],[cx,groundAt(p.x+p.w/2)-hh*.6],[cx+ww*.5,groundAt(p.x+p.w/2)]],'#ffb13b');}}
 // Acid puddles: a flat green slick that bubbles, shrinking toward the middle and darkening as it dries.
 for(const p of pools){if(!p.acid)continue;const f=Math.min(1,p.life/p.max*2),w=p.w*(.55+.45*f),x=p.x+(p.w-w)/2-camera;if(x>viewW()+40||x+w<-40)continue;
  rect(x-2,groundAt(p.x+p.w/2)-2,w+4,4,'#33410f');rect(x,groundAt(p.x+p.w/2)-3,w,3,f>.5?'#8fbf22':'#6b8c1a');rect(x+w*.2,groundAt(p.x+p.w/2)-3,w*.5,1,'#c8f03a');
  for(let k=0;k<2;k++){const bx=x+w*((k*.47+time*.13+p.x*.01)%1),ph=(time*3+k*1.7+p.x*.05)%1;if(f>.25&&ph<.6)rect(bx,groundAt(p.x+p.w/2)-4-ph*4,2,2,'#e6ff8a');}}
 for(const p of pools){if(!p.venom)continue;const f=Math.min(1,p.life/p.max*2),w=p.w*(.55+.45*f),x=p.x+(p.w-w)/2-camera;if(x>viewW()+40||x+w<-40)continue;
  rect(x-2,groundAt(p.x+p.w/2)-2,w+4,4,'#2c0f3a');rect(x,groundAt(p.x+p.w/2)-3,w,3,f>.5?'#a12ee0':'#7a22a8');rect(x+w*.2,groundAt(p.x+p.w/2)-3,w*.5,1,'#e08cff');
  for(let k=0;k<2;k++){const bx=x+w*((k*.47+time*.13+p.x*.01)%1),ph=(time*3+k*1.7+p.x*.05)%1;if(f>.25&&ph<.6)rect(bx,groundAt(p.x+p.w/2)-4-ph*4,2,2,'#f0b8ff');}}
 for(const p of pools){if(p.fire||p.acid||p.venom)continue;const f=Math.min(1,p.life/p.max*2.2),w=p.w*(.6+.4*f),x=p.x+(p.w-w)/2-camera,fl=Math.sin(time*18+p.x)>0;
  rect(x-3,groundAt(p.x+p.w/2)-3,w+6,5,'#3a1a14');rect(x,groundAt(p.x+p.w/2)-4,w,4,f>.5?'#e8401a':'#a8341c');rect(x+w*.15,groundAt(p.x+p.w/2)-4,w*.7,2,fl?'#ffb13b':'#ff8a1f');
  if(f>.4)rect(x+w*.35,groundAt(p.x+p.w/2)-5,w*.3,2,'#ffe08a');}
 for(const wave of waves){const x=wave.x-camera;
  if(wave.ult){poly([[x-26,groundAt(wave.x)],[x-17,groundAt(wave.x)-10],[x-6,groundAt(wave.x)-6],[x+2,groundAt(wave.x)-42],[x+10,groundAt(wave.x)-9],[x+23,groundAt(wave.x)]],'#ed9bc9');rect(x-16,groundAt(wave.x),38,3,'#ffe2f1');continue;}
  // Tremor: a jagged earth crest leaning the way it rolls with rock slabs jutting from it, a glowing fissure under it and a
  // cracked trail behind, shrinking as it dies out.
  const d=Math.sign(wave.vx)||1,z=wave.size*(.55+.45*Math.min(1,wave.life/wave.max*1.6)),j=Math.sin(time*40+wave.x)*3*z;
  rect(Math.min(x-d*90*z,x-d*10*z),groundAt(wave.x),80*z,2,'#4a3a2e');rect(Math.min(x-d*40*z,x+d*40*z),groundAt(wave.x)-1,80*z,3,'#ffb35c');
  poly([[x-d*36*z,groundAt(wave.x)],[x-d*24*z,groundAt(wave.x)-18*z],[x-d*12*z,groundAt(wave.x)-12*z],[x+d*2*z,groundAt(wave.x)-(52*z+j)],[x+d*14*z,groundAt(wave.x)-20*z],[x+d*22*z,groundAt(wave.x)-30*z+j],[x+d*34*z,groundAt(wave.x)]],'#7d6250');
  poly([[x-d*16*z,groundAt(wave.x)],[x-d*6*z,groundAt(wave.x)-16*z],[x+d*3*z,groundAt(wave.x)-(40*z+j)],[x+d*12*z,groundAt(wave.x)-16*z],[x+d*20*z,groundAt(wave.x)]],'#c9a77c');
  poly([[x-d*26*z,groundAt(wave.x)-2],[x-d*20*z,groundAt(wave.x)-(30*z-j)],[x-d*14*z,groundAt(wave.x)-4]],'#a88866');
  rect(x+d*6*z-3*z,groundAt(wave.x)-(62*z+j*2),6*z,6*z,'#c9a77c');rect(x-d*8*z-2*z,groundAt(wave.x)-(48*z-j*2),4*z,4*z,'#8d7a66');
  rect(Math.min(x,x+d*40*z),groundAt(wave.x),40*z,3,'#ffe0a8');}
 if(combat.superTime>0){const x=player.x-camera;rect(x-7,player.y-7,bodyWidth()+14,bodyHeight()+10,Math.sin(time*10)>0?'#c47cab':'#8d799e');}
 drawPar1Back();drawFloods();drawScramble();drawEruptionGlow();drawTornado(false);if(hurtFlash>0)ctx.filter=hurtRed&&hurtFlash<MF.hurtFlash*.55?HURT_RED:'brightness(0) invert(1)';if(!drowningHidden()&&!drainHidden()&&!(combat.mercy>0&&drown?.phase!=='sink'&&Math.floor(time*14)%2===0))monster(player.x-camera+eruptionShudder()+hurtJolt,player.y+(swimming?Math.sin(time*SWIM.bobSpeed)*SWIM.bob:0),player.face,player.crouched,player.pose);ctx.filter='none';drawBodyMarks();drawEruptionHeat();drawJet();drawSpew();drawGeyser();drawRave();drawMecha();drawEruption();drawVerdant();drawRails();drawBullets();drawSlopes();drawVehicles(1);drawMilitary(1);drawResonance();drawLock();drawPar1Front();drawFountains();drawFlySmoke();drawGeysers();drawVents();drawSeeps();drawBalloons();drawBallFall();drawRiverFront();drawEbb();drawUnderwater();drawBlackout();drawBloom();drawSyd1();drawSyd2();drawBondi();drawSyd3();drawAxolotls();drawAshWater();drawSoftFront();drawCrusts();drawTelegraphs();drawCityFx();
 if(combat.transform>0){const x=player.x-camera+bodyWidth()/2,y=player.y+bodyHeight()/2;const radius=bodyHeight()*.75;poly([[x,y-radius],[x+radius*.6,y],[x,y+radius],[x-radius*.6,y]],'#f4b0d8');poly([[x,y-radius*.85],[x+radius*.35,y],[x,y+radius*.8],[x-radius*.35,y]],'#ffe0f1');}
 if(combat.ultimateTime>0)text(ultimateLabel(),player.x-camera+bodyWidth()/2,player.y-24,10,'#fff1d8','center');
 // Launched tail quill: bone-white spike pointing along its flight, dark base, faint motion streak.
 // Debris Shotgun rocks: tumbling slabs of street with a dark rim.
 for(const r of rocks){rect(r.x-camera-Math.sign(r.vx)*r.size*2.2-r.size*.6,r.y-r.size*.3-r.vy*.012,r.size*1.2,r.size*.6,'#c9a77c66');const sx=r.x-camera,z=r.size,c=Math.cos(r.spin),n=Math.sin(r.spin),pts=[[-1,-.6],[.7,-1],[1,.4],[-.3,.85]],at=(k:number)=>pts.map(([px,py])=>[sx+(px*c-py*n)*z*k,r.y+(px*n+py*c)*z*k]);poly(at(1.3),'#3b2f28');poly(at(1),'#9a8670');}
 // Magma Dive globs: a dark crust round a molten core with a short trailing streak.
 drawSwarm();drawBladders();
 // Poison clouds: soft purple puffs that churn, swell and thin out as they fade.
 for(const c of clouds){const sx=c.x-camera,f=Math.min(1,c.life/c.max*2.5),r=c.r*(1+MV.cloudGrow*(1-c.life/c.max));if(sx+r<-20||sx-r>viewW()+20)continue;
  for(let k=0;k<7;k++){const a=k*0.9+time*.35+c.x*.01,d=r*(.25+.35*((k*37)%10)/10),pr=r*(.45+.15*Math.sin(time*1.7+k));
   ctx.globalAlpha=.16*f;ctx.fillStyle=k%2?'#9b2fd6':'#c25cf2';ctx.beginPath();ctx.arc(sx+Math.cos(a)*d,c.y+Math.sin(a)*d*.55,pr,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=.22*f;ctx.fillStyle='#e7a6ff';ctx.beginPath();ctx.arc(sx,c.y,r*.35,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
 for(const g of globs){const sx=g.x-camera,z=g.size;
  if(g.venom){rect(sx-g.vx*.03-z*.5,g.y-g.vy*.03-z*.5,z,z,'#b23cf066');rect(sx-z,g.y-z,z*2,z*2,'#3a0f52');rect(sx-z*.7,g.y-z*.7,z*1.4,z*1.4,'#a12ee0');rect(sx-z*.35,g.y-z*.45,z*.7,z*.6,'#f0b8ff');continue;}
  rect(sx-g.vx*.03-z*.5,g.y-g.vy*.03-z*.5,z,z,'#ff8a1f66');rect(sx-z,g.y-z,z*2,z*2,'#5a1d12');rect(sx-z*.7,g.y-z*.7,z*1.4,z*1.4,'#ff6a1a');rect(sx-z*.35,g.y-z*.45,z*.7,z*.6,'#ffd34d');}
 for(const s of shots){const sx=s.x-camera,d=Math.sign(s.vx)||1;rect(Math.min(sx-26*d,sx-14*d),s.y-1,12,2,'#efe2ba55');poly([[sx+16*d,s.y],[sx-4*d,s.y-3],[sx-14*d,s.y-2],[sx-14*d,s.y+2],[sx-4*d,s.y+3]],'#efe2ba');poly([[sx-14*d,s.y-2],[sx-9*d,s.y-2.5],[sx-9*d,s.y+2.5],[sx-14*d,s.y+2]],'#6a2f45');}
 for(const p of particles)rect(p.x-camera,p.y,p.size,p.size,p.color);
 drawSeaLions();drawRain();drawFireballs();drawIncoming();
 ctx.restore();ctx.restore();if(eruption?.blasted){rect(0,0,960,540,`rgba(255,80,20,${(.16+.04*Math.sin(time*9)).toFixed(3)})`);if(eruption.flash>0)rect(0,0,960,540,`rgba(255,236,190,${(eruption.flash*1.1).toFixed(3)})`);}
 // The swarm darkens the sky with a violet cast while it's out, and the abdomen bursting flashes the screen.
 {const nu=ultWasps();if(nu){const f=Math.min(1,nu/B.swarmCount);rect(0,0,960,540,`rgba(48,6,70,${(f*(.24+.04*Math.sin(time*11))).toFixed(3)})`);
}}
 if(hive&&hive.t<.18)rect(0,0,960,540,`rgba(236,170,255,${((.18-hive.t)/.18*.45).toFixed(3)})`);
 // The downpour greens the whole sky while it lasts.
 if(rain.length)rect(0,0,960,540,`rgba(150,210,40,${Math.min(.14,rain.length*.004+.04*Math.sin(time*7)**2).toFixed(3)})`);drawAsh();drawRain2();drawFog();hud();
}
// The clock starts on the first animation frame (dt 0), not at script load: load time otherwise leaked into the first step,
// making runs nondeterministic. The clamp still guards against a timestamp going backwards.
let last=-1;function frame(now:number){if(last<0)last=now;const dt=Math.max(0,Math.min((now-last)/1000,C.maxDelta));last=now;update(dt);render();touchFrame();requestAnimationFrame(frame);}
// Touch controls show only in play; the Ultimate ring, Super and Grab/Throw follow the kaiju.
function touchFrame(){const on=touchUI()&&mode==='playing';touchCtl.show(on);if(on)touchCtl.update({ult:combat.ultimate/B.ultimateMax,superReady:combat.superCharge>=B.superMax&&combat.superTime<=0,holding:!!held});}title();requestAnimationFrame(frame);
// Read-only inspection hook for smoke tests; no gameplay mutations.
loadPresentationArt();window.addEventListener('resize',applyDisplay);applyDisplay();
// Test hook: tests/helpers/game-harness.ts sets window.__kaijuTest before importing the game. It jumps a running campaign to a block of the
// current city and moves the kaiju, so level tests can play any block without clearing the ones before it. Absent in the shipped page.
if((window as any).__kaijuTest)Object.defineProperty(window,'kaijuTest',{value:{
 // Jump into an off-route fixture city (CITIES 'nyc-classic'): the run's own kaiju plays there, as it did before the NYC rework.
 gotoCity:(id:string,bi:number,px?:number)=>{if(!run||cityIndexOf(id)<0)return false;cityIndex=cityIndexOf(id);activeKaiju=run.kaiju;score=0;citySettled=false;combat=createCombat();blockIndex=bi;run.block=bi;run.phase='playing';cleared=false;loadBlock(false);if(px!==undefined)teleport(px);return true;},
 goto:(bi:number,px?:number)=>{if(!run)return false;blockIndex=bi;run.block=bi;run.phase='playing';cleared=false;loadBlock(false);if(px!==undefined)teleport(px);return true;},
 teleport:(px:number)=>teleport(px),
 hitSpan:(i:number,n:number)=>{if(spans[i])hitSpan(spans[i],n);},crackNest:(i:number)=>{if(nests[i])crackNest(nests[i]);},hitHanger:(i:number,n:number)=>{if(hangers[i])hitHanger(hangers[i],n);},
 erupt:(i:number)=>{if(colonies[i])erupt(colonies[i],'hit');},navalStrike:(x:number)=>navalStrike(x),hitBuilding:(i:number,n:number)=>{const b=buildings[i];if(b)hit(b,n,false,1,{x:b.x+b.w/2,y:b.base-10});},surfSet:()=>surfSet(),breakPool:()=>{const b=poolWall();if(b)hit(b,1e9,false,1,{x:b.x,y:b.base-10});},hitTram:(i:number,n:number,dir=1)=>{const v=[...lightRail.keys()][i];if(v)hitTram(v,n,dir);},
 dropFrom:(px:number,height:number)=>{teleport(px);const h=bodyHeight();player.y=groundAt(px+bodyWidth()/2)-h-height;player.vy=0;player.grounded=false;},
 // Fill the Ultimate meter (browser checks of an Ultimate without grinding for it).
 fillUltimate:()=>{combat.ultimate=B.ultimateMax;},
 // Lifts the kaiju px into the air (a high drop for dive tests).
 lift:(px:number)=>{player.y-=px;player.grounded=false;},
 // Sargathoth's Tangled / Kelp Snares: drop a snare centred on x (`hostile` = the boss's, which catches the player), or Tangle the i-th unit, vehicle, building or the rival.
 placeSnare:(x:number,mode:boolean|'hostile'|'neutral'=false,life?:number)=>placeSnare(x,mode,life),
 // Sydney's bloom (card 2): jump to a bloom state (0-4; `on:true` arms the `bloomOn:'target'` tide).
 setBloom:(state:number,o?:{on?:boolean})=>setBloom(state,o),
 // A Venom Bomb's burst (cloud and, near the street, its venom pool) or one acid puddle at x, as the kaiju's own (withering tests).
 venomCloud:(x:number,charge=1,y?:number)=>burstVenom(x,y??groundAt(x)-30,charge,1),acidPuddle:(x:number)=>acidPuddle(x),
 // Verdant Eruption's aftermath flood over [x0,x1] for `seconds` (Holdfast regen counts it as water).
 setVerdantFlood:(x0:number,x1:number,seconds:number)=>{vFlood={x0,x1,t:seconds};},
 driveVehicle:(i:number,dir:1|-1,speed=80)=>{const v=vehicles[i];if(!v)return false;v.state='driving';v.traffic=true;v.dir=dir;v.cruise=v.speed=speed;v.panic=0;return true;},
 tangle:(what:'unit'|'vehicle'|'building'|'rival',i=0,seconds?:number)=>{const o=what==='unit'?military.units[i]:what==='vehicle'?vehicles[i]:what==='building'?buildings[i]:rival;if(!o)return false;tangle(o,seconds);return true;},
 // Put the camera's centre at world x without moving the kaiju (the mood ramp reads the camera: tests/nyc-mood.test.ts).
 setCamera:(cx:number)=>{camera=cx-viewW()/2;},
 // Field a military unit of `type` centred at x, `alt` px above the street (aircraft hover there); returns its index in the debug unit list.
 moveUnit:(i:number,cx:number,cy:number)=>{const u=military.units[i];if(u){u.x=cx-u.w/2;u.y=cy-u.h/2;}},
 placeBloom:(x:number,y:number)=>{popBladder(x,y);},
 fieldUnit:(type:string,x:number,alt=0)=>{const u=spawnUnit(military,type as any,x,1);u.x=x-u.w/2;if(alt)u.y=groundAt(x)-alt-u.h/2;return military.units.indexOf(u);},
 // Play as another kaiju (the campaign forces Kaiban in New York; tests that need a weaker carrier switch here).
 setKaiju:(k:string)=>{activeKaiju=k;},
 // MechaKaiban: make building i a munitions depot; set his payload, belt and fuel.
 makeDepot:(i:number)=>{const b=buildings[i];if(!b)return false;b.role='munitions';return true;},
 mkSet:(o:{missiles?:number,rounds?:number,fuel?:number})=>{if(o.missiles!==undefined)mkMissiles=o.missiles;if(o.rounds!==undefined)mkRounds=o.rounds;if(o.fuel!==undefined)mkFuel=o.fuel;},
 // Put the kaiju at a growth stage (start = cap = stage, no transform) and load that stage's art, to test stage-specific strips.
 // A military hit on the kaiju (the same handling as a real one: flash, jolt, hit-stop), for checking how a hit reads.
 hurtMe:(damage=6,weapon='shell')=>militaryHitsPlayer({kind:'playerHit',x:player.x+bodyWidth()/2,y:player.y+bodyHeight()/2,damage,weapon,strength:200,direction:1} as any),
 // Atomotitan's plate charge (0..1), for checking the plate glow without landing hits.
 setPlate:(v:number)=>{plateCharge=Math.max(0,Math.min(1,v));},
 grow:(stage:number)=>{setGrowth(combat,stage,stage);loadKaijuArt(activeKaiju,combat.stage);},
 // Set building i alight, or smash the most valuable buildings until the block is `frac` destroyed.
 torch:(i:number)=>!!buildings[i]&&setAlight(buildings[i]),hitTarget:(n:number)=>{if(objective&&!objective.shattered)hitObjective(n);},strikeBuilding:(i:number,n:number)=>{const b=buildings[i];if(b&&b.hpNow>0)hit(b,n,false,1,{x:b.x+b.w/2,y:b.base-b.h*.5});},hitBuilding:(i:number,n:number,acid=false)=>{const b=buildings[i];if(b&&b.hpNow>0){if(acid)acidly(()=>hit(b,n,false,1,undefined,true));else hit(b,n,false,1,undefined,true);}},hitTargetAcid:(n:number)=>{if(objective&&!objective.shattered)acidly(()=>hitObjective(n));},corrodeFor:(i:number,secs:number)=>{const b=i<0?objective:buildings[i];if(b)corrode(b,secs);},targetCorrosion:(n:number)=>{if(objective)corr.set(objective,{stacks:n,expo:n*B.corrodePerStack,t:B.corrodeSeconds,tick:time,ult:false});},flypastIn:(t:number)=>{flyT=t;},acidBoat:(id:number,secs:number)=>{const v=vehicles.find(o=>o.id===id);if(v)acidBoat(v,secs);},sinkBoatId:(id:number)=>{const v=vehicles.find(o=>o.id===id);if(v)flattenVehicle(v,true);},smash:(i:number,dir=1)=>{const b=buildings[i];if(b&&b.hpNow>0)hit(b,b.hpNow,false,dir);},
 spawnVehicle:(kind:string,x:number)=>{if(kind==='trajinera'){vehicles.push(newBoat(x));return;}vehicles.push(...createFleet(kind as any,[x],nextVehicle++,'#6d8f5f'));}, spawnBoat:(x:number,variant:'plain'|'food'|'mariachi'|'bateau'='plain',moored=false)=>{const v=newBoat(x,variant,moored);vehicles.push(v);return v.id;}, lobVehicle:(kind:string,x:number,y:number)=>{const v=kind==='trajinera'?newBoat(x):createFleet(kind as any,[x],nextVehicle++,'#6d8f5f')[0];v.y=y;launch(v,0,0,0);vehicles.push(v);return v.id;}, igniteVehicle:(id:number)=>{const v=vehicles.find(o=>o.id===id);return v?igniteVehicle(v):false;}, setCurrent:(speed:number)=>{if(block.current)block={...block,current:[block.current[0],speed]};}, jamAt:(x:number,n:number)=>{for(let k=0;k<n;k++){const v=spawnTraffic(nextVehicle++,camera,1,Math.random);v.x=x+k*(v.w+12);v.speed=0;v.cruise=0;tangle(v,99);vehicles.push(v);}},
 burnAt:(x:number)=>{const v=vehicles.filter(v=>v.pole===undefined&&v.kind!=='lamp'&&v.kind!=='trajinera').sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x))[0];if(v){flattenVehicle(v,false);v.burn=MF.wreckBurn;}},
 paradeNow:()=>block.parade?(spawnFloat(),floats.length-1):-1,
 strayNow:()=>{if(stray){stray.t=0;stray.phase='idle';}},breakEsc:(i:number)=>{if(esc?.secs[i]){esc.secs[i].hp=0;hk3Stats.broken++;}},reverseEsc:()=>{if(esc){esc.dir=-esc.dir;hk3Stats.reversed++;}},flattenAt:(x0:number,x1:number)=>{for(const v of [...vehicles])if(v.pole===undefined&&v.kind!=='lamp'&&v.kind!=='trajinera'&&v.x<x1&&v.x+v.w>x0)flattenVehicle(v,false);},clearCars:()=>{vehicles=vehicles.filter(v=>v.pole!==undefined||v.kind==='lamp'||v.kind==='trajinera');trafficBudget=0;},tangleSub:(i:number)=>{const b=subs[i];if(b)tangle(b,99);},setMecha:(n:number)=>{pjState=n;lock=null;lockT=LOCK.first;pjWalk=WALKER.first;},lockNow:()=>{lockT=0;},clearTroops:()=>{military.units.length=0;military.projectiles=military.projectiles.filter(p=>p.salvo);},walkerNow:()=>{pjWalk=0;},mastTop:()=>{const m=mastTower();if(!m)return false;const w=bodyWidth();player.x=m.x+m.w/2-w/2;player.y=m.base-m.h*TYO3.mast.deck-bodyHeight()-1;player.vy=0;return true;},floodwayNow:()=>{fwT=0;},breakFloodway:(x:number)=>breakFloodway(x),scrambleNow:(phase:'walk'|'traffic')=>{scPhase=phase==='walk'?'traffic':'walk';scT=0;},bulletNow:()=>{skT=Math.min(skT,.001);skChime=1;},launchNow:()=>mechaLaunch(),setBlackout:(n:number,auto?:number)=>{boState=n;if(auto!==undefined)boAuto=auto;power=gridNow();},clearUnits:()=>{military.units.length=0;military.projectiles.length=0;charges=[];},spawnUnit:(type:string,x:number)=>{spawnUnit(military,type as any,x);},spawnUnitOn:(type:string,x:number,y:number)=>{const u=spawnUnit(military,type as any,x);u.y=y-u.h;},perchOn:(i:number)=>{const b=buildings[i];if(!b)return;player.x=b.x+b.w/2-bodyWidth()/2;player.y=b.base-b.h-bodyHeight()-2;player.vy=0;},smashSpan:(i:number)=>{const sp=spans[i];if(sp&&sp.alive)hitSpan(sp,1e9);},
 // Bring balloon i down (or up) to altitude `alt` over its tether, so a test can reach it with a flame, a shot or a thrown wreck.
 // The Empire State finale: stand Tlézcatl on ledge i (woken, erupted), so a test can start from any ledge.
 perchRival:(i:number)=>{if(rival?.myrmex&&!finale?.climb)return perchMyrmex(i);const f=finale,c=f?.climb,r=rival;if(!f||!c||!r)return false;f.woke=true;r.dormant=false;r.alpha=1;c.crackOpen=1;c.emerge=0;c.move=null;c.pending=null;c.fall=null;if(i>=0)r.x=standX(c.perches[i],r);else r.x=c.crackX-r.w/2;setPerch(r,c,i);r.cooldown=2;return true;},
 // Keep the kaiju safe for `s` seconds (long climbs and falls in a test).
 shield:(sec:number)=>{combat.mercy=sec;},
 setBalloonAlt:(i:number,alt:number)=>{const b=balloons[i];if(b)b.alt=alt;},
 // Put Times Square's ball down on the street at x, parked (as if it had rolled to rest), with a few civilians standing at the given xs.
 // Count n hard impacts against the ball (as if thrown), so a test or screenshot can reach a damaged or shattered ball.
 chipBall:(n:number)=>{const v=vehicles.find(o=>o.kind==='ball');if(!v)return false;v.tossed=true;for(let i=0;i<n;i++){ballChipT=-9;ballChip(v,1);}return true;},
 placeBall:(x:number,crowd:number[]=[])=>{vehicles=vehicles.filter(o=>o.kind!=='ball');const v=makeProp(nextVehicle++,'ball',x,'#e8ecff');v.state='parked';v.glide=NYC2.ballGlide;v.hp=NYC2.ballHp;v.y=groundAt(x+v.w/2)-v.h;vehicles.push(v);crowd.forEach((cx,i)=>population.civilians.push({x:cx,variant:i%3,escaped:false,squashed:false,panicked:false}));return true;},hurtRival:(d:number)=>strikeRival(d,0,1),cannonSet:(o:object)=>{if(cn)Object.assign(cn,o);},launchBarge:(i:number)=>{const b=hbBarges[i];if(!b)return false;hbLaunch(b);return true;},breakBarge:(i:number)=>{const b=hbBarges[i];if(!b)return false;breakBarge(b);return true;},setPlates:(v:number)=>{plateCharge=v;},setRivalX:(x:number)=>{if(rival){rival.x=x;rival.y=groundAt(x+rival.w/2)-rival.h;}},
 setRivalHP:(f:number)=>{if(rival)rival.hp=Math.max(1,rival.maxHP*f);},
 // Belial's debug hooks: start a move's telegraph now (`rivalMove('vomit')`), set the stacks on the kaiju, give the kit a flood stub (the level has none until card 7).
 // Myrmex's (PAR card 5): `rivalMove` starts his moves too ('sting', 'bomb', 'hop', 'swarm'); `perchRival(i)` (off a climbing finale) puts him on post i (the posts his kit sees
 // now: the level's perches, else the roofs in reach, as `rivalPosts()` lists them; -1 = a spot in the air over him); `setLeg` stands in for card 7's legs hook; `setRivalPerches` hands him perches; `setKaijuPoison(n)`.
 rivalPosts:()=>rival?.myrmex?myrmexPosts(rival,buildings,myrmexEnv()).map(p=>({x0:p.x0,x1:p.x1,y:p.y,building:p.b?buildings.indexOf(p.b):-1})):[],
 placeRivalDrones:(pts:[number,number][])=>{if(!rival?.drones)return false;for(const [x,y] of pts)rival.drones.push({x,y,vx:0,vy:0,life:MB.droneLife,sting:9,seed:x*.37+y});return true;},
 setLeg:(l:{x0:number,x1:number}|null)=>{legStub=l;},setRivalPerches:(ps:{x0:number,x1:number,y:number}[]|null)=>{perchStub=ps;},
 tearHoldfast:()=>{if(rival?.sarg)tearHoldfast(rival);},anchorRival:()=>{if(rival?.sarg)anchorSarg(rival);},setKaijuTangle:(n:number)=>{if(rival?.ktangle){rival.ktangle.stacks=0;if(n>0)tangleKaiju(rival,n);}},sargWet:(on:boolean|null)=>{sargWet=on;},
 setKaijuPoison:(n:number)=>{if(rival?.kpois){rival.kpois.stacks=n;rival.kpois.t=MB.poisonSeconds;rival.kpois.tick=MB.poisonTick;}},
 rivalMove:(move:string,crustIndex?:number)=>{if(rival?.mecha){rival.windup=0;rival.cooldown=0;rival.stagger=0;rival.face=player.x+bodyWidth()/2>=rival.x+rival.w/2?1:-1;beginMecha(rival,move as never,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()});return true;}if(rival?.atom){rival.windup=0;rival.cooldown=0;rival.stagger=0;beginAtom(rival,move as never,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()});return true;}if(rival?.sarg){rival.windup=0;rival.cooldown=0;rival.stagger=0;beginSarg(rival,move as never);return true;}if(rival?.myrmex){rival.windup=0;rival.cooldown=0;rival.stagger=0;beginMyrmex(rival,move as never,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()},buildings,myrmexEnv(),worldWidth);return true;}if(!rival?.belial)return false;rival.windup=0;rival.cooldown=0;rival.stagger=0;beginBelial(rival,move as never,{x:player.x,y:player.y,w:bodyWidth(),h:bodyHeight()},crustIndex===undefined?null:(floodStub?.crusts[crustIndex]??null));return true;},
 // Paris Act 1: stand on grate i; put n corrosion stacks on building i or unit i (as the stream would, refreshed).
 onGrate:(i:number)=>{const d=drains[i];if(!d)return false;teleport(d.x-bodyWidth()/2);return true;},
 corrodeBuilding:(i:number,n:number)=>{const b=buildings[i];if(b)corr.set(b,{stacks:n,expo:n*B.corrodePerStack,t:B.corrodeSeconds,tick:time,ult:false});},
 corrodeUnit:(i:number,n:number)=>{const u=military.units[i];if(u)corr.set(u,{stacks:n,expo:n*B.corrodePerStack,t:B.corrodeSeconds,tick:time,ult:false});},
 setKaijuCorrosion:(n:number)=>{if(rival?.kcorr){rival.kcorr.stacks=n;rival.kcorr.expo=n*BB.corrodePerStack;rival.kcorr.touched=true;}},
 setFlood:(f:{surface:number,crusts:Crust[]}|null)=>{floodStub=f;},
 // Estadio Azteca's finale (src/game.ts tickFloodFinale): `wakeBoss` wakes the rival at once (no emerge), `setFloodLevel(n)` puts the flood at level n (the n health breaks done, the surface up, no warning), `lava` drops
 // a glob that falls onto x (`kind` dive/glob = a Magma Dive glob, eruption = an Eruption glob, bomb = a volcanic bomb), `splashLava` is the Magma Dive's own splash (its pool under the impact included).
 wakeBoss:()=>{const f=finale,fl=f?.flood,r=rival;if(!f||!r)return false;if(cn&&(cn.phase==='wait'||cn.phase==='drop'))cn.phase='fight';f.woke=true;r.dormant=false;r.alpha=1;if(fl){fl.crackOpen=1;fl.emerge=0;r.y=groundAt(r.x+r.w/2)-r.h;}else r.y=groundAt(r.x+r.w/2)-r.h;r.cooldown=0;return true;},
 setFloodLevel:(n:number)=>{const f=finale,fl=f?.flood;if(!fl)return false;fl.level=n;fl.broken=n;f!.nextBreak=Math.min(n,block.finale!.breaks.length);fl.phase='idle';fl.surface=n>0?C.ground-FLOOD.levels[n-1]:C.ground+400;fl.from=fl.to=fl.surface;if(n>=FLOOD.rimFrom)fl.rim.open=true;const sp=waterSpans()[0];if(sp)sp[2]=fl.surface;return true;},
 lava:(x:number,kind:'glob'|'dive'|'eruption'|'bomb'='glob',h=200)=>{const y=(finale?.flood?.surface??C.ground)-h;globs.push({x,y,vx:0,vy:200,life:3,damage:10,size:8,...(kind==='eruption'?{ult:true}:kind==='bomb'?{ult:true,bomb:true}:{})} as never);},
 splashLava:(x:number,feet:number,poolW=0)=>splashLava(x,feet,60,1,2,poolW,0),
 floodCrust:(x:number,w:number)=>floodCrust(x,w),
 dropAt:(px:number,feetY:number)=>{player.x=px;player.y=feetY-bodyHeight();player.vy=0;player.grounded=false;safeX=px;},rimFrom:(n:number)=>{FLOOD.rimFrom=n;},dissolveCrust:(i:number)=>{const c=finale?.flood?.crusts[i];if(c)c.dissolved=true;return !!c;},fillUltimate:()=>{combat.ultimate=B.ultimateMax;},smashRail:(i:number)=>{const r=rails[i];if(r&&r.alive)hitRail(r,1e9);},sinkCutter:()=>hitObjective(1e9),
 growTo:(n:number)=>{setGrowth(combat,n,3);},
 // Popocatépetl: jump to a skyline state (0-4); `on:true` arms the `volcanoOn:'target'` trigger and `ashLate` sets the state-2 ash line. `volcanoPuff` is the one-off puff hook.
 hitTrain:(i:number,d:number)=>{const t=trains[i];if(!t)return false;hitTrain(t,d);return true;},
 // Paris's swarm (card 2): jump to a swarm state (0-4; `on:true` arms the `swarmOn:'target'` rising), burst hive i as if hit, or release n wild drones at (x, y).
 setSwarm:(state:number,o?:{on?:boolean})=>setSwarm(state,o),burstHive:(i:number)=>{const h=hives[i];if(!h)return false;burstHive(h);return true;},
 // Paris Act 3 (card 6): a heavy landing at x through the one door they all use (caveIn: a gallery within reach starts its cave-in).
// Tour Eiffel (PAR card 7): `wearLeg(n, acid)` puts n of acid wear (or, acid false, chip) on the current section as if it had landed there; `throughLeg()` corrodes it
 // through at once; `eiffelBreakNow()` runs the current section's break with no warning (both conditions waived), so a test can start from any stage.
 wearLeg:(n:number,acid=true)=>{const l=curLeg();if(!l)return false;if(acid){l.wear+=n;l.last=time;}else l.chip+=n;legCheck(l);return true;},
 throughLeg:()=>{const l=curLeg();if(!l)return false;l.wear=Math.max(l.wear,EIFFEL.legHP-l.chip);legCheck(l);return true;},
 eiffelBreakNow:()=>{const e=eiffel,f=finale;if(!e||!f||e.stage>=e.legs.length)return false;f.woke=true;rival!.dormant=false;f.nextBreak=e.stage+1;f.breaks++;eiffelBreak(e.stage);return true;},
 caveAt:(x:number)=>caveIn(x,R.pitMin),
 // Versailles (PAR rework card 8): throw a shot of a kind straight from (x, y) at (vx, vy) px/s (a Debris Shotgun rock, a lava glob, a Venom Bomb, a basic shot: vy ignored),
 // wear a mirror span by n, break fountain i's basin.
 fireShot:(kind:'rock'|'glob'|'bomb'|'shot'|'bladder',x:number,y:number,vx:number,vy:number,damage=10,life=4)=>{if(kind==='rock')rocks.push({x,y,vx,vy,life,damage,knockback:40,spin:0,size:8});
  else if(kind==='shot')shots.push({x,y,vx,life,damage,knockback:40});else if(kind==='bladder')bladders.push({x,y,vx,vy,life});
  else globs.push({x,y,vx,vy,life,damage,size:6,...(kind==='bomb'?{grav:MV.bombGravity,venom:.5}:{})});},
 wearMirror:(i:number,n:number)=>{const m=mirrors[i];if(m)wearMirror(m,n);},breakBasin:(i:number)=>{const b=founts[i]?.basin;if(b&&b.hpNow>0)hit(b,b.hpNow+1);},
 spawnWild:(x:number,y:number,n=1)=>{for(let i=0;i<n;i++)wasps.push({x:x+(Math.random()-.5)*10,y:y+(Math.random()-.5)*10,vx:0,vy:0,life:HIVE.life,sting:.5,target:null,seed:Math.random()*100,tr:[],wild:true,hx:x,hy:y});},
 setVolcano:(state:number,o?:{on?:boolean,ashLate?:number})=>setVolcano(state,o),volcanoPuff:()=>volcanoPuff(),smashSlope:(i:number)=>{const s=slopes[i];if(s&&s.alive)hitSlope(s,1e9);},
 shear:(i:number,frac:number)=>{const b=buildings[i];return !!b&&tryShear(b,1e6,{x:b.x+b.w/2,y:b.base-b.h*frac},false,1);},place:(px:number,py:number)=>{player.x=px;player.y=py-bodyHeight();player.vy=0;player.grounded=false;},
 demolish:(frac:number)=>{for(const b of [...buildings].sort((p,q)=>q.value-p.value)){if(destruction(buildings)>=frac)break;if(b.hpNow>0)hit(b,b.hpNow,false,1);}}}});
function teleport(px:number){player.x=px;player.y=groundAt(px+bodyWidth()/2)-bodyHeight();player.vy=0;camera=Math.max(0,Math.min(worldWidth-viewW(),px-viewW()*.34));safeX=px;}
Object.defineProperty(window,'kaijuDebug',{get:()=>({mecha:{labels:{stage:stageLabel(),hud:stageHud(),ult:ultimateLabel()},missiles:mkMissiles,rounds:mkRounds,fuel:mkFuel,flying:mkFlying,check:!!mkCheck,burst:!!mkBurst,lock:mkLock?{t:mkLock.t,fill:mkLock.fill,target:mkLock.target?(mkLock.target===rival?'rival':military.units.indexOf(mkLock.target as never)):null}:null,cannon:mkCannon?{fired:mkCannon.fired,len:mkCannon.len}:null,tracers:tracers.length,flights:missiles.map(m=>({x:m.x,y:m.y,guided:!!m.target})),cookoffs:cookoffs.length,stats:{...mkStats}},bloom:bloomDebug(),...syd1Debug(),...syd2Debug(),...bondiDebug(),...syd3Debug(),...swarmDebug(),...par1Debug(),...par2Debug(),...par3Debug(),...par4Debug(),...eiffelDebug(),swing:swingBox?{...swingBox.b,age:time-swingBox.t}:null,grabReachBox:grabBox(),...mex2Debug(),...mex3Debug(),...xochiDebug(),...floodDebug(),seepList:seeps.map(v=>({x:v.x,state:v.state,t:v.t,puddle:v.puddle,auto:v.auto})),seepBurned,seepWrecked,seepEaten,seepBursts,pole:{swung:poleSwung,thrown:poleThrown,stops:poleStops,cool:poleCool},pitOut,pitPuffs,tarpBridges,blazeCount:blazes.size,blazing:[...blazes.keys()].map(o=>buildings.indexOf(o as typeof buildings[number])),ventList:vents.map(v=>({x:v.x,state:v.state,t:v.t,auto:v.auto})),ventBlinded,ventScalded,balloons:balloons.map(b=>({x:b.x,y:b.y,alt:b.alt,shape:b.shape,state:b.state,hp:b.hp,tether:b.tether?{x:b.tether.x,y:b.tether.y,state:b.tether.state,w:b.tether.w,h:b.tether.h}:null,cover:b.cover?{...b.cover}:null})),balloonStats:{...balloonStats},sheltered:[...sheltered.entries()].map(([id,b])=>({id,x:b.x})),yard:{drops:yardDrops,buildings:yardBuildings,falling:yardFall.size,list:[...yardFall].map(([b,f])=>({x:b.x,w:b.w,h:b.h,base:b.base,sunk:f.sunk,depth:f.depth,lean:f.lean,dir:f.dir}))},bull:(()=>{const v=vehicles.find(o=>o.kind==='bull');return v?{x:v.x,y:v.y,w:v.w,h:v.h,state:v.state,vx:v.vx,vy:v.vy,hp:v.hp,freed:!!v.freed}:null;})(),bullBroken,bullBreaks,band:footBand(),swimming,wetWings,seabed:onSeabed(),...ccDebug(),hk3:{...hk3Stats,esc:esc?{x0:esc.x0,x1:esc.x1,dir:esc.dir,top:esc.top,cool:esc.cool,secs:esc.secs.map(q=>q.hp),drive:driveBox()}:null,stray:stray?{phase:stray.phase,t:stray.t,ox:stray.ox,oy:stray.oy,len:stray.len,dx:stray.dx,dy:stray.dy}:null},hk2:{portal:portal?{x:portal.x,t:portal.t,jammed:portalJammed(),alive:[...portal.units].filter(u=>u.hp>0).length}:null,lit:glLit.size,stacks:buildings.filter(b=>b.deco==='boxes').map(b=>({x:b.x,w:b.w,h:b.h,hp:b.hpNow,topple:b.topple??0})),...hk2Stats},hk1:{rafts:rafts.map((r,i)=>({x:raftBox(i).x,w:raftBox(i).w,n:r.length})),signs:signs.map(g=>({x:g.x,y:g.y,state:g.state,live:g.live})),nets:nets.map(n=>({x0:n.x0,x1:n.x1,life:n.life})),bamboo:buildings.filter(b=>b.bamboo).map(b=>({x:b.x,w:b.w,peeled:peeled.has(b),hp:b.hpNow})),...hk1Stats},blackout:{state:boState,autoIn:boAuto,warn:boWarn?{x:boWarn.b.x+boWarn.b.w/2,t:boWarn.t}:null,neon:neonPulse(),power:[...power],arcs:boArcs.length,crystals:growths.filter(g=>g.arc&&g.hp>0).map(g=>({x:g.x,hp:g.hp})),subs:subs.map(b=>b?{x:b.x+b.w/2,hp:b.hpNow}:null),sources:boSources().map(s=>({x:s.x,kind:s.kind,smothered:s.smothered})),...boStats},deep:{...deepStats,charges:charges.map(c=>({x:c.x,y:c.y,fuse:c.fuse,air:c.air}))},ebb:ebbPush(),booms:booms.map(b=>({x:b.x,kind:b.kind,hits:b.hits,down:b.down,box:boomBox(b)})),boomStats:{...boomStats},drowning:drown?drown.phase:null,safeX,mercy:combat.mercy,floor:combat.floor,pitDepth:pitDepth(),blockName:block.name,pocketHP:pocketRoof?pocketRoof.hpNow:null,pocketMax:pocketRoof?pocketRoof.hp:null,shows:shows.length,lanterns:strings.map(q=>({x0:q.x0,x1:q.x1,n:q.n,lit:q.lit.filter(Boolean).length,burning:q.burn.filter(v=>v>0).length,fall:q.fall??null})),slopes:slopes.map(s=>({x0:s.x0,y0:s.y0,x1:s.x1,y1:s.y1,alive:s.alive})),trucks:[...trucks].map(([v,t])=>({x:v.x,mode:t.mode})),guardCalled,formationHP:growths.find(g=>g.big)?.hp??null,formationX:growths.find(g=>g.big)?.x??null,capNow:combat.cap,objective:objective?{x:objective.x,w:objective.w,h:objective.h,art:objective.art,hp:objective.hp,maxHP:objective.maxHP,shattered:objective.shattered}:null,depth:(x:number)=>depthAt(x),boats:military.units.filter(u=>u.type==='boat').map(u=>({id:u.id,x:u.x,y:u.y,hp:u.hp})),sinking:sinkers.length,rails:rails.map(r=>({x0:r.x0,x1:r.x1,y:r.y,alive:r.alive,hp:r.hp})),railTrains:railTrains.length,tunnels:tunnels.size,alert,geysers:geysers.length,bombs:bombQueue.length,militaryTier:military.tier,ground:(x:number)=>groundAt(x),street:(x:number)=>bedAt(x),blazeList:[...blazes.keys()].map(b=>buildings.indexOf(b as typeof buildings[number])),blazes:blazes.size,wind:windDir(),mounds:moundList().length,sunk:buildings.filter(b=>b.sink>0).length,swaying:buildings.filter(b=>b.sway>0).length,damageTaken:combat.damageTaken,spans:spans.map(s=>({x0:s.x0,x1:s.x1,hp:s.hp,alive:s.alive})),pits:pitList().map(p=>({...p})),trains:trains.filter(t=>!t.crashed).length,trainsWrecked:wrecked,trainWrecks:trains.filter(t=>t.crashed).length,trainList:trains.map(t=>({x:t.x,dir:t.dir,hp:t.hp,crashed:t.crashed})),cutOff:{...military.cutOff},inWater:submerged(player.x+bodyWidth()/2),rampage:{heat:rampage.heat,mult:rampageMult(rampage),level:rampageLevel(rampage)},power:[...power],roofs:roofs.map(p=>({kind:p.kind,hp:p.hp,dead:p.dead,call:p.call,x:roofBox(p).x,y:roofBox(p).y})),wires:wires.length,poles:poles.map(v=>({x:v.x,upright:upright(v),snapped:!!v.snapped})),creaking:buildings.filter(b=>b.creak>0).length,roles:buildings.filter(b=>b.role).map(b=>({role:b.role,x:b.x,hp:b.hpNow})),barges,cameraY,zoom,camera,mode,clinging:!!clingTo,running,diving:!!dive,rolling:!!roll,anim:currentAnim()[0],airJumps,brewing:brew?brew.t:null,swarmReleased:swarm?swarm.released:null,wasps:wasps.length,waspTargets:wasps.filter(w=>w.target&&w.target.hp!==undefined&&!w.target.base).length,face:player.face,grounded:player.grounded,vy:player.vy,cooldown:combat.cooldown,rangedCooldown:combat.rangedCooldown,canAct:canAct(combat),blockKind:block.kind,cityScore:Math.round(cityScore()),banked:run?.banked??0,resonance:{...resStats},buildings:buildings.map(b=>({res:b.res??0,damped:!!b.damped,quake:style()==='tyo'&&b.h>=TW.quakeHeight&&b.kind!=='tiny',iron:!!b.iron,comb:!!b.comb,lean:b.lean??0,tarp:b.tarp,sink:b.sink,tilt:b.tilt,role:b.role,prop:b.prop,deco:b.deco,explosive:!!b.explosive,floors:b.floors.length,base:b.base,x:b.x,y:b.base-b.h,w:b.w,h:b.h,parts:hitParts(b).map(p=>({x:p.x,y:p.y,w:p.w,h:p.h,solid:p.solid})),hp:b.hpNow,kind:b.kind,landmark:!!b.landmark,cache:!!b.cache,topple:b.topple,tiltDir:b.tiltDir,holes:b.holes.length,lifted:b.lifted})),hitstop,chunks:chunks.length,held:held?held.kind:null,heldLabel:held?.label??null,vehicles:vehicles.map(v=>({id:v.id,kind:v.kind,label:v.label,hp:v.hp,state:v.state,x:v.x,y:v.y,w:v.w,h:v.h,angle:v.angle,traffic:v.traffic,dir:v.dir,panic:v.panic,burn:v.burn??0,thrown:!!v.thrown,vx:v.vx,vy:v.vy,plows:v.plows})),rival:rival?{x:rival.x,y:rival.y,w:rival.w,h:rival.h,hp:rival.hp,windup:rival.windup,attack:rival.attack}:null,militaryUnits:military.units.map(u=>({type:u.type,x:u.x,y:u.y,hp:u.hp,windup:u.windup,pending:u.pending,stun:u.stun,spotter:u.spotter})),fireballs:fireballs.length,banner:banner?.label??null,action:actionTime>0?action:null,hurtFlash,entityCounts:{units:military.units.length,enemyShots:military.projectiles.length,effects:military.effects.length,wrecks:military.wrecks.length,waves:waves.length,tremorWaves:waves.filter(w=>!w.ult).length,shards:shards.length,particles:particles.length,civilians:population.civilians.length,growths:growths.length,playerShots:shots.length,rocks:rocks.length,lavaGlobs:globs.length,lavaPools:pools.filter(p=>!p.fire&&!p.acid&&!p.venom).length,venomGlobs:globs.filter(g=>g.venom).length,venomGlobY:globs.filter(g=>g.venom).map(g=>g.y),venomGlobX:globs.filter(g=>g.venom).map(g=>g.x),venomPools:pools.filter(p=>p.venom).length,clouds:clouds.map(c=>({x:c.x,y:c.y,r:c.r})),venomPoolX:pools.filter(p=>p.venom).map(p=>p.x+p.w/2),poisoned:poison.size,acidPools:pools.filter(p=>p.acid).length,jetFires:pools.filter(p=>p.fire).length,burning:burns.length},stampeding:!!stampede?.charging,erupting:!!eruption?.blasted,delugeSpout:!!deluge?.spout&&deluge.spoutT<deluge.spoutLen,delugeActive:!!deluge,rainDrops:rain.length,delugeSpawned:deluge?.spawned??0,delugeLandings:[...delugeLandings],delugePools:pools.filter(p=>p.acid&&p.ult).length,eruptGlobs:globs.filter(g=>g.ult).length,eruptPools:pools.filter(p=>p.ult).length,eruptPoolX:pools.filter(p=>p.ult).map(p=>p.x+p.w/2),eruptSpat:eruption?.spat??0,eruptLandings:[...eruptLandings],jet:jet?jet.phase:null,jetFuel,jetLocked,jetAngle:jet?.angle??0,jetLen:jet?.len??0,beamCharge:jet?.charge??0,plateCharge,beamPlate:jet?.plate??0,raveActive:!!rave,raveFired:!!rave?.fired,raveBeams:rave?.beams.map(b=>({x:b.ox,y:b.oy,dx:b.dx,dy:b.dy,len:b.len}))??[],raveFlash:!!raveFlash,raveGlow:raveGlow(),stompT:poundDue?.t??null,beamBurst:jet?.burst??0,spewLand:spewState.land,spewLandOn:spewState.landOn,spewPts:spewState.pts.length,corrosion:buildings.map(b=>corr.get(b)?.stacks??0),unitCorrosion:military.units.map(u=>corr.get(u)?.stacks??0),jetOrigin:jet?[jet.ox,jet.oy]:null,activeKaiju,selectedKaiju,introCount,introElapsed,gallery:[...permanent.gallery],freeChoice:{...freeChoice},score:netScore(),destruction:destruction(buildings),exitOpen:objectiveOpen(),x:player.x,y:player.y,crouched:player.crouched,buildingHP:buildings.map(b=>b.hpNow),particleCount:particles.length,shotCount:shots.length,shotY:shots.map(s=>s.y),stage:combat.stage,growthCap:combat.cap,growthFloor:combat.floor,cityCode:CITIES[cityIndex].code,level:{name:block.name,startStage:block.startStage,cap:block.cap,capLift:block.capLift,police:!!block.police},hp:combat.hp,ultimate:combat.ultimate,ultimateTime:combat.ultimateTime,superCharge:combat.superCharge,superTime:combat.superTime,transform:combat.transform,width:bodyWidth(),height:bodyHeight(),charging:combat.charging,charge:combat.charge,combo:combat.combo,shards:shards.length,growths:growths.length,session,cityIndex,blockIndex,worldWidth,objectiveHP:objective?.hp??null,bossHP:rival?.hp??null,bossName:rival?bossName():null,particleDrift:particles.length?particles.reduce((a,q)=>a+q.vx,0)/particles.length:0,checkpoint:checkpoint?{...checkpoint}:null,highScores:permanent.scores.map(r=>({...r})),military:military.units.map(u=>({type:u.type,x:u.x,y:u.y,w:u.w,h:u.h,hp:u.hp,stun:u.stun,cooldown:u.cooldown,burst:u.burst,windup:u.windup})),enemyShots:military.projectiles.length,damageTaken:combat.damageTaken,civilians:population.civilians.filter(c=>!c.squashed&&!c.escaped).length,cars:vehicles.filter(v=>v.state!=='flat').length,...act2Debug(),...act3Debug(),...sargDebug(),...nycDebug(),project:projectDebug(),tyo1:tyo1Debug(),tyo2:tyo2Debug(),tyo3:tyo3Debug(),fireworks:hbDebug(),mkBoss:mkBossDebug(),cannon:cannonDebug(),volcano:{state:volcano,ash:ashActive(),flare:volcanoFlare,flares:volcanoFlares,puffs:volcanoPuffs.length,queued:volcanoQueue.length,bombs:globs.filter(g=>g.bomb).length,dropped:volcanoDropped,blown:volcanoBlown,mood:{smog:!!moodNow().smog,sun:moodNow().sun,top:moodNow().top}}})});
