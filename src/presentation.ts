import {KAIJU,CAMPAIGN,FREE_PLAY_ONLY,freePlayLevels} from './campaign.ts';import {CITIES} from './levels.ts';import type {Permanent} from './campaign.ts';
export const INTRO_DURATION=12;
export const INTRO_SCENES=['AN ASTEROID APPROACHES EARTH','IMPACT','PINK CRYSTALS EMERGE','MONSTROUS EVOLUTION'];
export const ROSTER=[
 {name:'Mogurodon',color:'#a9ab8c',ratings:[3,3,3,3],ending:'The Earth Belongs to Him'},
 {name:'Tlézcatl',color:'#d28e64',ratings:[4,3,3,3],ending:'The World in Flames'},
 {name:'Belial',color:'#a6b783',ratings:[4,5,1,4],ending:'The Great Dissolution'},
 {name:'Kaiban',color:'#b7a08b',ratings:[5,1,5,2],ending:'King of the Ruins'},
 {name:'Myrmex',color:'#ad9fbf',ratings:[3,4,2,5],ending:'The Swarm Ascendant'},
 {name:'Sargathoth',color:'#79ad91',ratings:[4,1,5,4],ending:'The World Reclaimed'},
 // Kit in progress (docs/ATOMOTITAN_KIT.md): charge-and-release all-rounder; colour is the crystal magenta (his Fission energy comes from the crystals). Ending: King of All Kaiju.
 {name:'Atomotitan',color:'#f291ca',ratings:[4,3,4,4],ending:'King of All Kaiju'},
];
// Original epilogues/illustrations have not been supplied. Do not invent final lore.
// Free Play-only kaiju (FREE_PLAY_ONLY in src/campaign.ts): roster-card data kept apart from ROSTER, so endings, the gallery and the
// campaign selection stay at the seven. Promote an entry into ROSTER (and KAIJU) when he becomes a full roster kaiju.
export const GUESTS=[
 // docs/MECHAKAIBAN_KIT.md: slow, good ranged damage, tough. Gunmetal blue; the reactor and cannon are crystal magenta.
 {name:'MechaKaiban',color:'#8ea4b8',ratings:[3,2,4,5],ending:'Artificial Apex'},
];
export function rosterInfo(name:string){return ROSTER.find(r=>r.name===name)??GUESTS.find(r=>r.name===name);}
export const ENDINGS=ROSTER.map(r=>({name:r.name,title:r.ending,epilogue:null as string|null}));
export const ART_SLOTS:{menu:string|null,intro:(string|null)[],endings:Record<string,string|null>}={menu:null,intro:[null,null,null,null],endings:Object.fromEntries(KAIJU.map(k=>[k,null]))};
// HUD score: sign first, then zero-padded magnitude (-12 -> '-00012'). Scores may go negative.
export function hudScore(n:number,width=6){const v=Math.round(n);const d=String(Math.abs(v));return v<0?'-'+d.padStart(width-1,'0'):d.padStart(width,'0');}
export function introScene(elapsed:number){return Math.max(0,Math.min(3,Math.floor(elapsed/3)));}
export function selectable(p:Permanent,name:string){return KAIJU.includes(name)&&p.unlocked.includes(name);}
// Free Play also offers the Free Play-only kaiju, as player and as rival.
export function freePlayable(p:Permanent,name:string){return selectable(p,name)||FREE_PLAY_ONLY.includes(name);}
// city: an index into CITIES (it must be conquered). block: which of the city's route levels to start on (absent = the first;
// a secret level is offered once cleared in the campaign).
export type FreePlayChoice={kaiju:string,city:number,boss:string,block?:number};
export function validFreePlay(p:Permanent,c:FreePlayChoice){return freePlayable(p,c.kaiju)&&freePlayable(p,c.boss)&&Number.isInteger(c.city)&&!!CITIES[c.city]&&CAMPAIGN.includes(CITIES[c.city].id)&&p.conquered.includes(CITIES[c.city].id)&&(c.block===undefined||freePlayLevels(p,c.city).includes(c.block));}
export function unlockEnding(p:Permanent,name:string){if(!KAIJU.includes(name)||p.gallery.includes(name))return false;p.gallery.push(name);return true;}
export function canViewEnding(p:Permanent,name:string){return KAIJU.includes(name)&&p.gallery.includes(name);}
export function endingFor(name:string){return ENDINGS.find(e=>e.name===name)||ENDINGS[0];}
const images=new Map<string,HTMLImageElement>();
// Sprite atlas, filled in by build-artifact.mjs: strip path -> [sheet file, x, y, width, height] for every strip packed into a sheet
// (one sheet per kaiju form). Empty in the normal build, where each strip is its own file. Strips are always named by their own path
// (Strip.src); `file()` says which image holds them and `cell()` where in it they sit.
const ATLAS:Record<string,[string,number,number,number,number]>=/*__ATLAS__*/{};
const file=(src:string)=>ATLAS[src]?.[0]??src;
// The loaded image holding a strip and its pixel box in it (a whole file for loose art), or null until it has loaded.
function cell(src:string):{img:HTMLImageElement,x:number,y:number,w:number,h:number}|null{const img=images.get(file(src));if(!img?.complete||!img.naturalWidth)return null;
 const c=ATLAS[src];return c?{img,x:c[1],y:c[2],w:c[3],h:c[4]}:{img,x:0,y:0,w:img.naturalWidth,h:img.naturalHeight};}
// Final kaiju sprites. Bottom-center anchored, drawn nearest-neighbor. `width` is world units at Stage 1 (hitbox is unchanged).
// Each animation is a horizontal strip of equal-width frames looped at `fps` (generated with PixelLab, see tools/pixellab_animate.py).
// `idle` is required; any other animation falls back to idle until it exists and has loaded.
// `once` strips (attacks) play a single time from t=0 and hold their last frame; the caller ends them via animDuration.
// `impact` marks the frame where a hit lands, for syncing gameplay effects to the art.
// `scale`/`anchor` are for padded strips generated from a shrunken base (room for lunges): `scale` is the art's size relative to a
// full-frame 256px-wide strip (default 1) and `anchor` the frame x that lines up with the kaiju's origin (default: frame centre).
// `anchor` may also be one value per frame, for art that drifts across its frame (keeps the body over the origin).
// `hold` (grab/carry strips): frame px where a carried prop's bottom-centre sits, one [x,y] per frame or a single pair for every frame.
// `bite` (grab/carry strips): the prop is held in the jaws, so `hold` is where the teeth close; the game grips the prop by its near end at
// mid-height (its centre 0.3 of its width ahead) and keeps it above the feet line.
// `mouth` (Flame Jet strips): frame px of the jaws, where the flame starts, one [x,y] per frame or a single pair.
// `angles` (an aim strip): the degrees above level each frame's head points; the game shows the frame nearest the aim instead of playing it.
type Strip={src:string,frames:number,fps:number,once?:boolean,feet?:number,loop?:[number,number],impact?:number,scale?:number,anchor?:number|number[],hold?:number[]|number[][],pivot?:number[],spinFrom?:number,mouth?:number[]|number[][],angles?:number[],bite?:boolean};
// `loop` [first, last]: the frames before `first` play once as a lead-in, then only first..last repeat (a run whose strip starts and ends on
// the standing base: lean in once, then keep striding, never popping back upright mid-run). Frames after `last` are not played.
// Each kaiju has a base form (`width`/`anims`) plus optional per-stage overrides in `stages`. A stage without an entry uses the base form.
// Mogurodon: the base art is its Stage 2 form; `stages[1]` (animated incrementally) and `stages[3]` (every strip) override Stages 1 and 3.
// Within a stage form a missing animation falls back to that form's own `idle`, so a new form can ship with only a few strips. With
// `borrow` set it plays the base form's strip for that move instead (mixed art while a new form is being filled in, but every move animates).
type Form={width:number,anims:Record<string,Strip>,borrow?:boolean};
// Stage 1 strips: the mogurodon-s1 base still, a 151px-wide sprite at x=52 keyed from the transparent render.
const S1_NATIVE={scale:151/256,anchor:52+128*151/256};
// Stage 3 strips generated from the native-resolution base (the mogurodon-s3 base still: the 173px-wide sprite at x=41, one art pixel per
// pixel, keyed from the transparent render with tools/key_render.py) instead of a stretched full-frame one.
const S3_NATIVE={scale:173/256,anchor:41+128*173/256};
// Stage 2 (base form) strips: the mogurodon-s2 base still, a 194px-wide sprite at x=31 keyed the same way.
const S2_NATIVE={scale:194/256,anchor:31+128*194/256};
// Tlézcatl Stage 1 strips: the tlezcatl-s1 base still, a 128x59 sprite at x=64 in a 256x192 frame, keyed with tools/key_render.py.
const TZ1_NATIVE={scale:128/256,anchor:64+128*128/256};
// Tlézcatl Stage 1 attack strips: generated from the same base shifted 40px left (sprite at x=24) so lunges and the tail whip stay in the frame.
// Sargathoth Stage 1 strips (tools/sargathoth_s1_anim.py): the sargathoth-s1 base still, a 236px-wide mound at x=10 in a 256x192 frame.
const SG1_NATIVE={scale:236/256,anchor:10+128*236/256};
// Atomotitan Stage 1 strips: the atomotitan-s1 base still, the user's art keyed with tools/key_render.py (a 165x84 low-slung dinosaur with
// dorsal plates, tail to the left) at x=45 in a 256x192 frame. Idle and walk are PixelLab strips from that base (docs/ATOMOTITAN_KIT.md).
const AT1_NATIVE={scale:165/256,anchor:45+128*165/256};
// Atomotitan Stage 1 attack strips: the same base shifted to x=20, leaving 71px in front of the snout for lunges and the tail smack.
const AT1_LEFT={scale:165/256,anchor:20+128*165/256};
// Atomotitan Stage 2 strips: the atomotitan-s2 base still, the user's art keyed with tools/key_render.py --square (a 143x98 upright
// dinosaur at x=56, feet on row 191 of a 256x192 frame).
const AT2_NATIVE={scale:143/256,anchor:56+128*143/256};
// MechaKaiban Mark I strips: the mechakaiban-s1 base still, the designer's render keyed with tools/key_render.py (a 130x181 upright steel
// gorilla at x=63, feet on row 191 of a 256x192 frame). Idle and walk are PixelLab strips from that base (docs/MECHAKAIBAN_KIT.md).
const MK1_NATIVE={scale:130/256,anchor:63+128*130/256};
// MechaKaiban Mark I attack strips: the same base shifted to x=20, leaving 106px in front of him for the punches.
const MK1_LEFT={scale:130/256,anchor:20+128*130/256};
// MechaKaiban Mark I heavy strips: the base at x=40, room behind for the thrusters and in front for the tackle.
const MK1_MID={scale:130/256,anchor:40+128*130/256};
// Atomotitan Stage 2 attack strips: the same base shifted to x=20, leaving 93px in front of the snout for lunges and the tail smack.
const AT2_LEFT={scale:143/256,anchor:20+128*143/256};
// Atomotitan Stage 2 form (in progress): breathing idle, the bobbing walk, the run, the dash charge, the jump, the crouch, the light combo and the heavy so far. `borrow`: every move not drawn yet plays the Stage 1 strip.
const ATOMOTITAN_S2:Form={width:120,borrow:true,anims:{idle:{src:'assets/atomotitan-s2-idle.png',frames:8,fps:8,...AT2_NATIVE},
  walk:{src:'assets/atomotitan-s2-walk.png',frames:24,fps:20,...AT2_NATIVE},
  // run: upright pounding strides (PixelLab seed 3). dash: a double-tap plays it once through, dropping him into a near-horizontal
  // bull-rush and back up (seed 7), then hands off to run; both start and end on the base so the cut is seamless.
  run:{src:'assets/atomotitan-s2-run.png',frames:24,fps:24,loop:[7,18],...AT2_NATIVE},dash:{src:'assets/atomotitan-s2-dash.png',frames:24,fps:24,...AT2_NATIVE},
  // jump (seed 5, all bottom-aligned; physics moves him): a three-frame crouch then the launch; a tucked hang loop (seed 3) made from the
  // rise's last frame; the landing from that pose to the base (its two frames repeating the peak dropped).
  jumpRise:{src:'assets/atomotitan-s2-jump-rise.png',frames:9,fps:24,once:true,...AT2_NATIVE},jumpAir:{src:'assets/atomotitan-s2-jump-air.png',frames:4,fps:8,...AT2_NATIVE},
  jumpLand:{src:'assets/atomotitan-s2-jump-land.png',frames:7,fps:24,once:true,...AT2_NATIVE},
  // crouch: down to a compact braced squat (seed 6, to a leg-squashed key: tools/atomotitan_s2_crouch_key.py), a breathing hold made
  // from that key, and up = down reversed. Bottom-aligned; 98px standing to 67px low.
  crouchDown:{src:'assets/atomotitan-s2-crouch-down.png',frames:8,fps:22,once:true,...AT2_NATIVE},crouch:{src:'assets/atomotitan-s2-crouch.png',frames:5,fps:6,...AT2_NATIVE},
  crouchUp:{src:'assets/atomotitan-s2-crouch-up.png',frames:8,fps:22,once:true,...AT2_NATIVE},
  // light combo (AT2_LEFT): double claw swipe (seed 4), chomp (seed 1, jaws snap shut on frame 6), hip-swing tail smack (rigged impact
  // pose, tools/atomotitan_s2_tailswing.py, held 2 frames between a PixelLab wind-up and recovery).
  light1:{src:'assets/atomotitan-s2-light1.png',frames:8,fps:20,once:true,impact:4,...AT2_LEFT},light2:{src:'assets/atomotitan-s2-light2.png',frames:12,fps:24,once:true,impact:6,...AT2_LEFT},
  light3:{src:'assets/atomotitan-s2-light3.png',frames:13,fps:20,once:true,impact:3,...AT2_LEFT},
  // heavy, charged tail swing (AT2_LEFT): rear to a rigged raised-tail club (tools/atomotitan_s2_tailraise.py, seed 1), a strain hold
  // from it, and the slam: a hard cut into the tail smack's impact pose held 4 frames, then its recovery (no in-betweens, no whip).
  heavyRear:{src:'assets/atomotitan-s2-heavy-rear.png',frames:5,fps:10,once:true,...AT2_LEFT},heavyHold:{src:'assets/atomotitan-s2-heavy-hold.png',frames:4,fps:10,...AT2_LEFT},
  heavySlam:{src:'assets/atomotitan-s2-heavy-slam.png',frames:13,fps:16,once:true,impact:3,...AT2_LEFT},
  // Fission Beam: start draws the head back jaws shut (impact frame 3), then throws them wide; charge holds the drawn-back pose; loop
  // shakes while it fires; end closes back to standing; aim is the key's head and neck rotated (tools/atomotitan_s2_headaim.py).
  beamStart:{src:'assets/atomotitan-s2-beam-start.png',frames:9,fps:14,once:true,impact:3,...AT2_LEFT,mouth:[162,105]},
  beamLoop:{src:'assets/atomotitan-s2-beam-loop.png',frames:4,fps:16,...AT2_LEFT,mouth:[[162,105],[156,105],[155,102],[158,104]]},
  beamEnd:{src:'assets/atomotitan-s2-beam-end.png',frames:8,fps:14,once:true,...AT2_LEFT},
  beamCharge:{src:'assets/atomotitan-s2-beam-charge.png',frames:4,fps:10,...AT2_LEFT},
  beamAim:{src:'assets/atomotitan-s2-beam-aim.png',frames:4,fps:10,once:true,...AT2_LEFT,angles:[-30,0,20,35],mouth:[[166,118],[162,105],[154,109],[146,103]]},
  rangedStand:{src:'assets/atomotitan-s2-ranged-stand.png',frames:13,fps:18,once:true,impact:5,...AT2_LEFT},
  // Stomp (crouch + light): rises out of the crouch, lifts the near foot and stamps it down on frame 7.
  pound:{src:'assets/atomotitan-s2-stomp.png',frames:13,fps:16,once:true,impact:8,...AT2_NATIVE},
  // Butt slam: the jump's hang frame drawn 40px up with the tail rigged under his rump; lands seat-first on it and stands.
  dive:{src:'assets/atomotitan-s2-dive.png',frames:4,fps:24,once:true,...AT2_NATIVE},slamLand:{src:'assets/atomotitan-s2-slam-land.png',frames:8,fps:16,once:true,...AT2_NATIVE},
  // Bite grab: head down to the street (frame 4), jaws shut and back up; the prop waits at the bite spot until frame 5.
  // carry and carryWalk reuse idle and walk; `hold` is the jaws, his eye + (3, 7) per frame.
  grab:{src:'assets/atomotitan-s2-grab.png',frames:9,fps:22,once:true,bite:true,...AT2_LEFT,hold:[[150,172],[150,172],[150,172],[150,172],[150,172],[152,166],[165,147],[167,122],[154,109]]},
  carry:{src:'assets/atomotitan-s2-idle.png',frames:8,fps:8,bite:true,...AT2_NATIVE,hold:[[190,110],[189,109],[189,108],[189,107],[188,107],[189,107],[189,108],[190,110]]},
  carryWalk:{src:'assets/atomotitan-s2-walk.png',frames:24,fps:20,bite:true,...AT2_NATIVE,hold:[[191,113],[191,112],[190,110],[189,108],[189,108],[189,107],[189,106],[189,107],[190,108],[191,111],[191,113],[191,114],[191,113],[191,112],[190,110],[189,108],[189,106],[189,105],[189,104],[189,105],[190,106],[191,109],[191,111],[191,112]]},
  // Throw: dip, head whipped up with the jaws open, settle. The prop leaves on the key press.
  throw:{src:'assets/atomotitan-s2-throw.png',frames:8,fps:18,once:true,...AT2_LEFT},
  // Climb: face up so his belly, hands and feet press on the wall; clinging, his wall side is frame x 191, which anchor 162.4 puts
  // on the edge of the shared 48-wide box. The loop is PixelLab's /animate-with-skeleton-v3 (tools/atomotitan_s2_climb_poses.py),
  // 13 fps so a gripping hand travels with the wall at climbSpeed. climbGrab eases from the standing anchor to the clinging one;
  // mantle() moves the box 0.6 x w onto the roof at once, so climbMantle starts 34.3 frame px back and eases to standing.
  climbGrab:{src:'assets/atomotitan-s2-climb-grab.png',frames:5,fps:20,once:true,...AT2_NATIVE,anchor:[127.5, 136.2, 144.9, 153.7, 162.4]},
  climb:{src:'assets/atomotitan-s2-climb.png',frames:8,fps:13,...AT2_NATIVE,anchor:162.4},
  climbPunch:{src:'assets/atomotitan-s2-climb-punch.png',frames:8,fps:24,once:true,impact:5,...AT2_NATIVE,anchor:162.4},
  climbMantle:{src:'assets/atomotitan-s2-climb-mantle.png',frames:9,fps:20,once:true,...AT2_NATIVE,anchor:[196.7, 188.0, 179.4, 170.8, 162.1, 153.4, 144.8, 136.2, 127.5]},
  // Atom Rave: ultCharge folds him at the hips and waist into a crunch while the plates flood with light; ultRoar uncurls and rears
  // up roaring at the sky, beams erupting on impact frame 3; ultPound trembles while every plate, the jaws and the tail fire (the
  // game's RAVE_BEAMS_S2); ultSettle is the throw's settle. `mouth` is the open jaws, the eye + (10, -4) once his head is up.
  ultCharge:{src:'assets/atomotitan-s2-ult-charge.png',frames:9,fps:18,once:true,...AT2_LEFT},
  ultRoar:{src:'assets/atomotitan-s2-ult-roar.png',frames:4,fps:16,once:true,impact:3,...AT2_LEFT,mouth:[[175,134],[153,97],[153,97],[153,97]]},
  ultPound:{src:'assets/atomotitan-s2-ult-pound.png',frames:4,fps:12,...AT2_LEFT,mouth:[[153,97],[151,96],[153,97],[151,96]]},
  ultSettle:{src:'assets/atomotitan-s2-ult-settle.png',frames:5,fps:12,once:true,...AT2_LEFT}}};
// Atomotitan Stage 3 strips: the atomotitan-s3 base still, the designer's second render keyed with tools/key_render.py --period 10
// --outline 2,2,2 (a 142x100 hunched upright dinosaur at x=57, feet on row 191 of a 256x192 frame).
const AT3_NATIVE={scale:142/256,anchor:57+128*142/256};
// Atomotitan Stage 3 attack strips: the same base shifted to x=20, leaving 94px in front of the snout for lunges and the tail smack.
const AT3_LEFT={scale:142/256,anchor:20+128*142/256};
// Atomotitan Stage 3 form (in progress): breathing idle, the bobbing walk, the sprint, the jump, the bent-knee crouch and the light combo so far. Every other move plays Stage 2's strip (spread in
// here, since `borrow` only reaches the base form, Stage 1); `borrow` still covers anything Stage 2 lacks. No dash: its flat bull-rush
// could not blend into the run, so a double-tap goes straight into the run (Stage 2's dash is left out, not spread in).
const ATOMOTITAN_S3:Form={width:120,borrow:true,anims:{...(({dash,...a})=>a)(ATOMOTITAN_S2.anims),
  idle:{src:'assets/atomotitan-s3-idle.png',frames:8,fps:8,...AT3_NATIVE},
  walk:{src:'assets/atomotitan-s3-walk.png',frames:24,fps:20,...AT3_NATIVE},
  run:{src:'assets/atomotitan-s3-run.png',frames:16,fps:24,...AT3_NATIVE},
  jumpRise:{src:'assets/atomotitan-s3-jump-rise.png',frames:9,fps:24,once:true,...AT3_NATIVE},jumpAir:{src:'assets/atomotitan-s3-jump-air.png',frames:4,fps:8,...AT3_NATIVE},
  jumpLand:{src:'assets/atomotitan-s3-jump-land.png',frames:7,fps:24,once:true,...AT3_NATIVE},
  crouchDown:{src:'assets/atomotitan-s3-crouch-down.png',frames:8,fps:22,once:true,...AT3_NATIVE},crouch:{src:'assets/atomotitan-s3-crouch.png',frames:4,fps:6,...AT3_NATIVE},
  crouchUp:{src:'assets/atomotitan-s3-crouch-up.png',frames:8,fps:22,once:true,...AT3_NATIVE},
  light1:{src:'assets/atomotitan-s3-light1.png',frames:8,fps:20,once:true,impact:4,...AT3_LEFT},light2:{src:'assets/atomotitan-s3-light2.png',frames:12,fps:24,once:true,impact:8,...AT3_LEFT},
  light3:{src:'assets/atomotitan-s3-light3.png',frames:13,fps:20,once:true,impact:3,...AT3_LEFT},
  heavyRear:{src:'assets/atomotitan-s3-heavy-rear.png',frames:5,fps:10,once:true,...AT3_LEFT},heavyHold:{src:'assets/atomotitan-s3-heavy-hold.png',frames:4,fps:10,...AT3_LEFT},
  heavySlam:{src:'assets/atomotitan-s3-heavy-slam.png',frames:13,fps:16,once:true,impact:3,...AT3_LEFT},
  pound:{src:'assets/atomotitan-s3-stomp.png',frames:13,fps:16,once:true,impact:8,...AT3_NATIVE},
  dive:{src:'assets/atomotitan-s3-dive.png',frames:4,fps:24,once:true,...AT3_NATIVE},slamLand:{src:'assets/atomotitan-s3-slam-land.png',frames:8,fps:16,once:true,...AT3_NATIVE},
  // Bite grab: snout down at the street (frames 3-4), jaws shut from 5; the prop waits at the bite spot until then.
  // carry and carryWalk reuse Stage 3's idle and walk; `hold` is the jaws, his eye + (3, 7) per frame.
  grab:{src:'assets/atomotitan-s3-grab.png',frames:9,fps:22,once:true,bite:true,...AT3_LEFT,hold:[[154,177],[154,177],[154,177],[154,177],[154,177],[153,170],[157,152],[157,129],[150,109]]},
  carry:{src:'assets/atomotitan-s3-idle.png',frames:8,fps:8,bite:true,...AT3_NATIVE,hold:[[187,109],[187,109],[187,108],[186,107],[185,106],[185,106],[186,107],[186,108]]},
  carryWalk:{src:'assets/atomotitan-s3-walk.png',frames:24,fps:20,bite:true,...AT3_NATIVE,hold:[[188,112],[188,112],[188,111],[187,109],[186,107],[186,105],[186,105],[186,104],[186,106],[187,108],[188,111],[188,111],[188,112],[188,112],[188,110],[187,107],[186,105],[186,103],[186,102],[186,102],[186,105],[187,107],[188,110],[188,112]]},
  throw:{src:'assets/atomotitan-s3-throw.png',frames:8,fps:18,once:true,...AT3_LEFT},
  // Climb (Stage 2's v3 method): clinging, his wall side is frame x 191; anchor 191 - 24 x 142/120 puts it on the box edge.
  climbGrab:{src:'assets/atomotitan-s3-climb-grab.png',frames:5,fps:20,once:true,...AT3_NATIVE,anchor:[128.0, 136.7, 145.3, 153.9, 162.6]},
  climb:{src:'assets/atomotitan-s3-climb.png',frames:8,fps:13,...AT3_NATIVE,anchor:162.6},
  climbPunch:{src:'assets/atomotitan-s3-climb-punch.png',frames:8,fps:24,once:true,impact:5,...AT3_NATIVE,anchor:162.6},
  climbMantle:{src:'assets/atomotitan-s3-climb-mantle.png',frames:9,fps:20,once:true,...AT3_NATIVE,anchor:[196.7, 188.1, 179.5, 170.9, 162.3, 153.8, 145.2, 136.6, 128.0]},
  // Fission Beam (drafts/atomotitan-s3/README.md): Stage 2's recipe on the x=20 base. Start frame 3 (head back, jaws shut) is the charge
  // pose; the four aims are PixelLab frames (head tipped back for +20/+35, leaning in with the chin tucked for -30).
  beamStart:{src:'assets/atomotitan-s3-beam-start.png',frames:9,fps:14,once:true,impact:3,...AT3_LEFT,mouth:[155,112]},
  beamLoop:{src:'assets/atomotitan-s3-beam-loop.png',frames:4,fps:16,...AT3_LEFT,mouth:[[155,112],[154,111],[154,112],[153,111]]},
  beamEnd:{src:'assets/atomotitan-s3-beam-end.png',frames:8,fps:14,once:true,...AT3_LEFT},
  beamCharge:{src:'assets/atomotitan-s3-beam-charge.png',frames:4,fps:10,...AT3_LEFT},
  beamAim:{src:'assets/atomotitan-s3-beam-aim.png',frames:4,fps:10,once:true,...AT3_LEFT,angles:[-30,0,20,35],mouth:[[159,124],[155,112],[153,104],[150,96]]},
  rangedStand:{src:'assets/atomotitan-s3-ranged-stand.png',frames:13,fps:18,once:true,impact:5,...AT3_LEFT},
  // Atom Rave (drafts/atomotitan-s3/README.md): ultCharge sinks him into a crunch while the plates fill; ultRoar rises step by step
  // and throws the head straight up, beams on impact frame 3 (the game's RAVE_BEAMS_S3); ultPound trembles; ultSettle is the throw's
  // way out. `mouth` is the open jaws, the eye + (8, -7).
  ultCharge:{src:'assets/atomotitan-s3-ult-charge.png',frames:9,fps:18,once:true,...AT3_LEFT},
  ultRoar:{src:'assets/atomotitan-s3-ult-roar.png',frames:4,fps:16,once:true,impact:3,...AT3_LEFT,mouth:[[169,130],[182,130],[180,100],[154,96]]},
  ultPound:{src:'assets/atomotitan-s3-ult-pound.png',frames:4,fps:12,...AT3_LEFT,mouth:[[154,96],[153,95],[154,96],[153,95]]},
  ultSettle:{src:'assets/atomotitan-s3-ult-settle.png',frames:5,fps:12,once:true,...AT3_LEFT}}};
// Sargathoth Stage 1 attack strips: generated from that base halved to 118px (PixelLab inputs cap at 256, so there is no room to shift
// the full-size one for reach) and shifted to x=24. Scale is half the native one, so the mound draws at the same size as the idle.
const SG1_LEFT={scale:118/256,anchor:24+128*118/256};
// Sargathoth Stage 1 PixelLab strips (grab, throw, Kelp Line, Bladder Bomb, Anchor Drop): PixelLab redrew the halved base a little larger,
// a 128px mound at x=24, so they need their own scale and anchor or the mound pops 8% bigger and slides forward whenever one plays.
const SG1_PL={scale:128/256,anchor:24+128*128/256};
// Sargathoth Stage 1 Ultimate strips (Verdant Eruption): the same 128px PixelLab mound, but centred at x=64 since the Ultimate goes both ways (the roar fans out to either side).
const SG1_ULT={scale:128/256,anchor:64+128*128/256};
// Sargathoth Stage 2 strips (base: tools/sargathoth_s2_anim.py): the sargathoth-s2 base still, the user's render keyed with tools/key_render.py --square
// (a 143x129 slumped kelp giant: mound base, hunched trunk crusted with net, buoys and chain, two clawed frond arms) at x=56 in a 256x192 frame.
const SG2_NATIVE={scale:143/256,anchor:56+128*143/256};
// Sargathoth Stage 2 attack strips: the same base shifted to x=8 (tools/sargathoth-s2-left.png), leaving 105px in front of the near claw for
// swipes, lines and throws. No halving: the S2 sprite is already under PixelLab's 256px cap, and PixelLab kept its size and placement.
const SG2_LEFT={scale:143/256,anchor:8+128*143/256};
// Sargathoth Stage 2 form (complete): every move has its own strip. `borrow` stays only as a safety net (as on the other complete forms): an animation added
// to Stage 1 later falls back to its Stage 1 strip instead of the idle until Stage 2 draws it.
// Sargathoth Stage 3 strips (idle: tools/sargathoth_s3_anim.py; walk: rigged by tools/sargathoth_s3_walk_rig.py, redrawn by PixelLab, tools/sargathoth_s3_walk.py): the sargathoth-s3 base still, the user's 184x120 native art (no keying needed)
// pasted bottom-aligned at x=36 in a 256x192 frame: a sprawling kelp colossus on four kelp legs with two hooked arms raised, a wrecked hull for a crown, bloom crystals, a lamprey maw.
const SG3_NATIVE={scale:184/256,anchor:36+128*184/256};
// The grab and throw reach far out with the near arm, so they're drawn with the base moved 28px left (x 8).
const SG3_LEFT={scale:184/256,anchor:8+128*184/256};
// Sargathoth Stage 3 form (in progress): breathing idle, the four-legged walk, the run, the jump, the climb, the crouch, grab/carry/throw, Frond Lash, Undertow and Kelp Line so far. `borrow`: every move not drawn yet plays the Stage 1 strip.
const SARGATHOTH_S3:Form={width:120,borrow:true,anims:{idle:{src:'assets/sargathoth-s3-idle.png',frames:8,fps:8,...SG3_NATIVE},walk:{src:'assets/sargathoth-s3-walk.png',frames:8,fps:10,...SG3_NATIVE},
 // Run: the walk rig's run mode (longer, higher strides, sunk and leaning in, arms streaming back), redrawn by PixelLab; keeps the slime globs the strides tear off his feet.
 run:{src:'assets/sargathoth-s3-run.png',frames:8,fps:16,...SG3_NATIVE},
 // Jump (tools/sargathoth_s3_slop.py): PixelLab's own motion, free to deform him (he's a pile of slime). 256x256 frames for the
 // stretch's headroom. Rise (starts airborne) stretches into a tall dripping column and melts into a blob; air wobbles and sags;
 // land splats into a heap with goo splashing out and oozes back into shape. Frame counts are his own: these are visual intros.
 jumpRise:{src:'assets/sargathoth-s3-jump-rise.png',frames:7,fps:24,once:true,...SG3_NATIVE},jumpAir:{src:'assets/sargathoth-s3-jump-air.png',frames:4,fps:10,...SG3_NATIVE},jumpLand:{src:'assets/sargathoth-s3-jump-land.png',frames:8,fps:20,once:true,...SG3_NATIVE},
 // Climb (tools/sargathoth_s3_climb.py): PixelLab's own sloppy motion, 256x256, Stage 1 timing. Grab slumps him against the wall
 // and rises into a column of goo, maw on top pointing up the wall (its wall side at frame x 165, the edge of his clinging box: SARG.bodyStage[3].climbW/2 ahead); the climb inchworms
 // up it mouth first; the strike is a bite (the maw chomps the wall on frame 4); the mantle arcs over the roof edge, collapses into a heap
 // and regrows his legs into the base pose.
 // Anchored on Stage 3's box (SARG.bodyStage[3]): clinging (climbW 48) frame x 165 sits on the wall edge at the native anchor. climbGrab starts on the
 // standing pose where the 100-wide standing box left it (its front on the wall, 26 further back) and eases onto the wall by frame 3; climbMantle
 // starts with frame x 121 on the roof edge (mantle() stands the box 0.3 x w inboard, its centre 32 past the edge) and eases to the base pose
 // centred on the standing box, so nothing pops either way.
 climbGrab:{src:'assets/sargathoth-s3-climb-grab.png',frames:5,fps:20,once:true,...SG3_NATIVE,anchor:[167.9,154.6,141.3,128.0,128.0]},climb:{src:'assets/sargathoth-s3-climb.png',frames:8,fps:10,...SG3_NATIVE},
 climbPunch:{src:'assets/sargathoth-s3-climb-punch.png',frames:8,fps:24,once:true,impact:4,...SG3_NATIVE},climbMantle:{src:'assets/sargathoth-s3-climb-mantle.png',frames:9,fps:20,once:true,...SG3_NATIVE,anchor:[169.7,164.5,159.3,154.1,148.9,143.6,138.4,133.2,128.0]},
 // Crouch (tools/sargathoth_s3_crouch.py): PixelLab's own motion, Stage 1 timing. The arms flop out and he melts into a mound of goo about 0.7 of
 // his height, maw and eyes peeking out front; the loop breathes; the rise grows the legs back, peels the arms up and overshoots a little tall.
 crouchDown:{src:'assets/sargathoth-s3-crouch-down.png',frames:5,fps:22,once:true,...SG3_NATIVE},crouch:{src:'assets/sargathoth-s3-crouch.png',frames:4,fps:6,...SG3_NATIVE},
 crouchUp:{src:'assets/sargathoth-s3-crouch-up.png',frames:5,fps:22,once:true,...SG3_NATIVE},
 // Grab and throw (tools/sargathoth_s3_grab.py, PixelLab art, SG3_LEFT, Stage 1 timing): the near hooked arm stretches like rubber out to the street
 // ahead, hooks the prop and hauls it up onto the top of its arch; he carries it cradled there, so carry and carry-walk are the idle and walk with
 // hold points on the arch (the floppy arm sways it). The throw whips the arm up into a huge crescent, lashes it far out and recoils.
 grab:{src:'assets/sargathoth-s3-grab.png',frames:13,fps:22,once:true,...SG3_LEFT,hold:[[244,191],[244,191],[244,191],[244,191],[244,191],[244,191],[244,191],[240,191],[224,182],[209,158],[212,133],[188,109],[164,86]]},
 carry:{src:'assets/sargathoth-s3-idle.png',frames:8,fps:8,...SG3_NATIVE,hold:[[192,86],[194,84],[198,85],[200,89],[197,92],[191,93],[189,92],[190,89]]},
 carryWalk:{src:'assets/sargathoth-s3-walk.png',frames:8,fps:10,...SG3_NATIVE,hold:[[194,94],[204,89],[198,80],[186,87],[193,94],[203,88],[198,80],[186,87]]},
 throw:{src:'assets/sargathoth-s3-throw.png',frames:8,fps:18,once:true,...SG3_LEFT},
 // Frond Lash (tools/sargathoth_s3_light.py, PixelLab art, SG3_LEFT, Stage 1 timing), fought with the hooked arms as floppy ropes of kelp: light1
 // whips the near hook down and rakes it along the street; light2 sweeps the far arm across in front at chest height; light3 ropes the near arm
 // out long low along the street as a whip and reels it in.
 light1:{src:'assets/sargathoth-s3-light1.png',frames:8,fps:24,once:true,...SG3_LEFT},light2:{src:'assets/sargathoth-s3-light2.png',frames:8,fps:21,once:true,...SG3_LEFT},
 light3:{src:'assets/sargathoth-s3-light3.png',frames:8,fps:20,once:true,...SG3_LEFT},
 // Undertow (tools/sargathoth_s3_heavy.py, PixelLab art, SG3_LEFT at 256x256, Stage 1 timing): he IS the wave. Rear swells him into a towering column
 // leaning over like a crest; hold quivers at the top; slam flings goo off the crest, crashes him forward into a heap and rolls a curling wave of
 // slime out along the street (biggest on frame 3, the impact), then he re-forms.
 heavyRear:{src:'assets/sargathoth-s3-heavy-rear.png',frames:5,fps:20,once:true,...SG3_LEFT},heavyHold:{src:'assets/sargathoth-s3-heavy-hold.png',frames:4,fps:10,...SG3_LEFT},
 heavySlam:{src:'assets/sargathoth-s3-heavy-slam.png',frames:9,fps:18,once:true,impact:3,...SG3_LEFT},
 // Kelp Line (tools/sargathoth_s3_line.py, PixelLab art, SG3_LEFT, Stage 1 timing): the near hooked arm curls back and flings out, stretching into a
 // thick kelp rope down to the street off the right edge; the hold quivers taut; the reel whips the rope up into an S and coils it back into the arm.
 // The strand's far end is drawn in game from where the rope leaves the arm (SARG.lineClawStage[3]).
 lineStart:{src:'assets/sargathoth-s3-line-start.png',frames:6,fps:24,once:true,...SG3_LEFT},lineHold:{src:'assets/sargathoth-s3-line-hold.png',frames:4,fps:10,...SG3_LEFT},
 lineReel:{src:'assets/sargathoth-s3-line-reel.png',frames:8,fps:24,once:true,...SG3_LEFT},
 // Bladder Bomb (tools/sargathoth_s3_bladder.py, PixelLab art, SG3_LEFT, Stage 1 timing): a gas bladder swells up out of the kelp on his back,
 // the near hooked arm swings back over it and flings it off on frame 4 (the impact), then flops back into its arch. The strip drops the
 // bladder from the impact frame on; the game's lobbed one leaves from `mouth`, the bladder's centre on that frame.
 bladderThrow:{src:'assets/sargathoth-s3-bladder-throw.png',frames:8,fps:18,once:true,impact:4,...SG3_LEFT,mouth:[126,54]},
 // Anchor Drop (tools/sargathoth_s3_dive.py, PixelLab art at SG3_LEFT's scale, Stage 1 timing): dive stretches the heap up off its legs and slumps it
 // into a dripping ball, the wrecked ship's anchor dropping on its chain below (held on the last frame); slamLand lands on the anchor, splats into a
 // wide puddle that swallows anchor and chain, then heaves back up onto four legs, arms raised. The landing was drawn centred (the splat needs both
 // sides of the frame), so every frame has its own anchor, the body's centre: he drops straight down and ends on the base.
 dive:{src:'assets/sargathoth-s3-dive.png',frames:4,fps:24,once:true,...SG3_LEFT,anchor:[100,100,100,100]},
 slamLand:{src:'assets/sargathoth-s3-slam-land.png',frames:8,fps:16,once:true,...SG3_LEFT,anchor:[129,131,130,129,125,125,128,128]},
 // Verdant Eruption (tools/sargathoth_s3_ult.py, PixelLab art, SG3_NATIVE: the base is already centred, as the Ultimate goes both ways; Stage 1 timing):
 // ultCharge squats him low and wide on splayed legs, hooks dug into the street, eyes flaring as seawater bursts up; ultRoar surges him up into a tall
 // slime globe, maw roaring and hooks flung wide, the street bursting in a fan of seawater on frame 4 (the impact); ultPound sways the held pose;
 // ultSettle melts him back down into the heap. The roar, pound and settle are 256x256 (the risen globe needs the headroom), drawn bottom-aligned.
 ultCharge:{src:'assets/sargathoth-s3-ult-charge.png',frames:12,fps:16,once:true,...SG3_NATIVE},ultRoar:{src:'assets/sargathoth-s3-ult-roar.png',frames:8,fps:16,once:true,impact:4,...SG3_NATIVE},
 ultPound:{src:'assets/sargathoth-s3-ult-pound.png',frames:4,fps:10,...SG3_NATIVE},ultSettle:{src:'assets/sargathoth-s3-ult-settle.png',frames:8,fps:12,once:true,...SG3_NATIVE}}};
const SARGATHOTH_S2:Form={width:120,borrow:true,anims:{idle:{src:'assets/sargathoth-s2-idle.png',frames:8,fps:8,...SG2_NATIVE},walk:{src:'assets/sargathoth-s2-walk.png',frames:8,fps:10,...SG2_NATIVE},
 // Idle, walk and run (tools/sargathoth_s2_rig.py, Stage 3's loose slime): the clawed arms flop on a wave lagging out to the claws, never rigid. The idle is the rig itself;
 // walk and run are the rig's sloshing mound and heaving trunk redrawn by PixelLab (tools/sargathoth_s2_walk.py), the run pitched forward with the arms streaming back.
 run:{src:'assets/sargathoth-s2-run.png',frames:8,fps:16,...SG2_NATIVE},
 // Jump (tools/sargathoth_s2_slop.py): PixelLab's own motion, free to deform him, as Stage 3. 256x256 frames for the stretch. Rise (starts airborne) stretches into a tall
 // dripping column that pulls up into a hanging blob with the claws flung out; air wobbles and drips; land hits as a column, splats into a heap and oozes back into the giant.
 // Frame counts are his own: these are visual intros.
 jumpRise:{src:'assets/sargathoth-s2-jump-rise.png',frames:7,fps:24,once:true,...SG2_NATIVE},jumpAir:{src:'assets/sargathoth-s2-jump-air.png',frames:4,fps:10,...SG2_NATIVE},jumpLand:{src:'assets/sargathoth-s2-jump-land.png',frames:8,fps:20,once:true,...SG2_NATIVE},
 // Crouch (tools/sargathoth_s2_crouch.py, PixelLab's own motion, Stage 1 timing): the trunk and arms melt down into a low heap of goo (0.64 of his height, the Holdfast
 // stance), the loop breathes with the maw opening, and the rise bulges the trunk back up and peels the claws out of the goo.
 crouchDown:{src:'assets/sargathoth-s2-crouch-down.png',frames:5,fps:22,once:true,...SG2_NATIVE},crouch:{src:'assets/sargathoth-s2-crouch.png',frames:4,fps:6,...SG2_NATIVE},crouchUp:{src:'assets/sargathoth-s2-crouch-up.png',frames:5,fps:22,once:true,...SG2_NATIVE},
 // Frond Lash (tools/sargathoth_s2_light.py, PixelLab art): near-claw rake down onto the street, chain-arm backhand wound up behind the trunk, net-trailing whip that curls back in.
 light1:{src:'assets/sargathoth-s2-light1.png',frames:8,fps:24,once:true,...SG2_LEFT},light2:{src:'assets/sargathoth-s2-light2.png',frames:8,fps:21,once:true,...SG2_LEFT},
 light3:{src:'assets/sargathoth-s2-light3.png',frames:8,fps:20,once:true,...SG2_LEFT},
 // Undertow (tools/sargathoth_s2_heavy.py, PixelLab art): both arms swell and rise overhead, tremble while held, then crash down on the street in front, a wave of kelp and spray bursting up on frame 3 (the impact).
 heavyRear:{src:'assets/sargathoth-s2-heavy-rear.png',frames:5,fps:20,once:true,...SG2_LEFT},heavyHold:{src:'assets/sargathoth-s2-heavy-hold.png',frames:4,fps:10,...SG2_LEFT},
 heavySlam:{src:'assets/sargathoth-s2-heavy-slam.png',frames:9,fps:18,once:true,impact:3,...SG2_LEFT},
 // Kelp Line (tools/sargathoth_s2_line.py, PixelLab art): the near claw flings a kelp rope out low along the street, strains holding it taut (loop), then hauls it back hand over claw. The far end of the strand is drawn in game, from the claw (SARG.lineClawStage).
 lineStart:{src:'assets/sargathoth-s2-line-start.png',frames:6,fps:24,once:true,...SG2_LEFT},lineHold:{src:'assets/sargathoth-s2-line-hold.png',frames:4,fps:10,...SG2_LEFT},lineReel:{src:'assets/sargathoth-s2-line-reel.png',frames:8,fps:24,once:true,...SG2_LEFT},
 // Bladder Bomb (tools/sargathoth_s2_bladder.py, PixelLab art): a gas bladder swells off his shoulder, the claw plucks it and lobs it on the impact frame (the bladder itself is drawn in game, leaving from `mouth`), then settles.
 bladderThrow:{src:'assets/sargathoth-s2-bladder-throw.png',frames:8,fps:18,once:true,impact:4,...SG2_LEFT,mouth:[185,60]},
 // Climb (tools/sargathoth_s2_climb.py, PixelLab's own sloppy motion, 256x256 frames, Stage 1 timing): grab splats him against the wall into a sheet of goo, face on top
 // pointing up (its wall side at frame x=155); the climb inchworms up it; the strike lashes a claw out of the goo and rakes it into the wall on frame 4; the mantle oozes over,
 // slumps into a heap and rises back into the giant.
 // Anchored on Stage 2's box (SARG.bodyStage[2]): clinging, frame x 155/156 sits on the box's wall edge (anchor 156-48/k, k=120/143 world units per frame px). climbGrab
 // starts on the standing pose where the standing box left it (its front on the wall) and eases onto the wall; climbMantle starts with the column's top on the wall line
 // (mantle() stands the box 0.1 x climbW past the wall) and eases back to the base pose centred on the standing box, so nothing pops either way.
 climbGrab:{src:'assets/sargathoth-s2-climb-grab.png',frames:5,fps:20,once:true,...SG2_NATIVE,anchor:[122.7,116.8,110.8,104.8,98.8]},climb:{src:'assets/sargathoth-s2-climb.png',frames:8,fps:10,...SG2_NATIVE,anchor:98.8},
 climbPunch:{src:'assets/sargathoth-s2-climb-punch.png',frames:8,fps:24,once:true,impact:4,...SG2_NATIVE,anchor:98.8},
 climbMantle:{src:'assets/sargathoth-s2-climb-mantle.png',frames:9,fps:20,once:true,...SG2_NATIVE,anchor:[167.4,162.4,157.5,152.5,147.5,142.5,137.5,132.5,127.5]},
 // Grab (tools/sargathoth_s2_grab.py, PixelLab art, Stage 1 timing): the near claw reaches down to the street, closes round the prop and raises it high overhead; the hold points follow the claw.
 // Carry and carry-walk hold it up in that claw (he carries it in his hand, not on the crown): a breathing loop on the held pose (PixelLab) and the floppy walk rig run on it, redrawn by PixelLab (tools/sargathoth_s2_rig.py carry); the grab ends and the throw starts on the same pose.
 grab:{src:'assets/sargathoth-s2-grab.png',frames:13,fps:22,once:true,...SG2_LEFT,hold:[[155,190],[155,190],[155,190],[155,190],[155,190],[155,190],[157,142],[140,54],[108,29],[110,35],[110,35],[110,35],[110,35]]},
 carry:{src:'assets/sargathoth-s2-carry.png',frames:8,fps:8,...SG2_LEFT,hold:[[110,35],[110,36],[110,36],[110,36],[112,37],[111,36],[110,36],[110,36]]},
 carryWalk:{src:'assets/sargathoth-s2-carry-walk.png',frames:8,fps:10,...SG2_LEFT,hold:[[107,35],[110,43],[114,45],[116,41],[112,36],[110,29],[108,24],[107,26]]},
 // Throw (tools/sargathoth_s2_grab.py, PixelLab art): the prop leaves on the key press, so it starts on the carry's held pose, claw up overhead, and hurls it forward and down overhand, flinging open at full stretch, then settles on the base.
 throw:{src:'assets/sargathoth-s2-throw.png',frames:8,fps:18,once:true,...SG2_LEFT},
 // Anchor Drop (tools/sargathoth_s2_dive.py, PixelLab art at SG2_LEFT's scale): dive melts the giant down into a round dripping blob of kelp with a rusty anchor dangling under it (held on the last frame); slamLand bursts it on the anchor into a wide wet heap that swallows anchor and chain, then pulls the giant back up out of it.
 // The landing was drawn centred (the splat needs both sides of the frame), so every frame has its own anchor, the body's centre: he drops straight down and ends on the base.
 dive:{src:'assets/sargathoth-s2-dive.png',frames:4,fps:24,once:true,...SG2_LEFT,anchor:[86,90,96,98]},slamLand:{src:'assets/sargathoth-s2-slam-land.png',frames:8,fps:16,once:true,...SG2_LEFT,anchor:[140,132,132,132,130,130,128,128]},
 // Verdant Eruption (tools/sargathoth_s2_ult.py, PixelLab art, SG2_NATIVE: the base is already centred, as the Ultimate goes both ways): ultCharge hunkers him into the base, arms spread and claws dug in, eyes flaring
 // as seawater bursts up; ultRoar rears him up, maw open, arms flung wide, the street erupting in a fan of seawater on frame 4 (the impact); ultPound sways the held pose; ultSettle slumps him back onto the base.
 ultCharge:{src:'assets/sargathoth-s2-ult-charge.png',frames:12,fps:16,once:true,...SG2_NATIVE},ultRoar:{src:'assets/sargathoth-s2-ult-roar.png',frames:8,fps:16,once:true,impact:4,...SG2_NATIVE},
 ultPound:{src:'assets/sargathoth-s2-ult-pound.png',frames:4,fps:10,...SG2_NATIVE},ultSettle:{src:'assets/sargathoth-s2-ult-settle.png',frames:8,fps:12,once:true,...SG2_NATIVE}}};
const TZ1_LEFT={scale:128/256,anchor:24+128*128/256};
// Tlézcatl Stage 2 strips: the tlezcatl-s2 base still, a 157x125 semi-upright sprite at x=49 in a 256x192 frame, keyed with tools/key_render.py.
const TZ2_NATIVE={scale:157/256,anchor:49+128*157/256};
// Tlézcatl Stage 2 attack strips: generated from the same base shifted 40px left (sprite at x=9) so the reaching rakes and the lunge stay in the frame.
const TZ2_LEFT={scale:157/256,anchor:9+128*157/256};
// Belial Stage 2 strips: the belial-s2 base still, a 216x79 long-tailed quadruped sprite at x=20 in a 256x192 frame, keyed with tools/key_render.py.
const BL2_NATIVE={scale:216/256,anchor:20+128*216/256};
// Belial Stage 2 attack strips: the same base shifted flush left (sprite at x=0) for 40px of reach in front of the snout.
const BL2_LEFT={scale:216/256,anchor:0+128*216/256};
// Belial Stage 1 strips: the belial-s1 base still, a 145x54 lean juvenile sprite at x=57 in a 256x192 frame (PixelLab Pixen edit of the
// Stage 2 base, shrunk to 62% and re-drawn younger: slimmer, short nub spines, thin tail, the gland reduced to a drool).
const BL1_NATIVE={scale:145/256,anchor:57+128*145/256};
// Myrmex Stage 2 strips: posed by the cutout rig (tools/myrmex_s2_rig.py) from the 146x122 keyed sprite, origin at x=55 in a
// 256x192 frame, then redrawn clean by PixelLab (tools/pixellab_edit_animation.py).
const MX2_NATIVE={scale:146/256,anchor:55+128*146/256};
// Myrmex Stage 2 PixelLab attack strips: the base shifted 40px left (origin at x=15) for room in front of the snout.
const MX2_LEFT={scale:146/256,anchor:15+128*146/256};
// Myrmex Stage 1 strips: the myrmex-s1 base still, a 116x74 young wingless ant (six long clawed legs, wing buds, short purple-tipped
// stinger) keyed from the user's render with tools/key_render.py, origin at x=70 in a 256x192 frame.
const MX1_NATIVE={scale:116/256,anchor:70+128*116/256};
// Myrmex Stage 1 attack strips: the same base shifted 40px left (origin at x=30) for room in front of the mandibles.
const MX1_LEFT={scale:116/256,anchor:30+128*116/256};
// Myrmex Stage 3 strips: the myrmex-s3 base still, a 173x123 adult (four clawed walking legs, folded scythe forelegs, four orange wasp
// wings, pink crystals along the back, curled scorpion tail with a magenta stinger) keyed from the user's thin-outline render with
// tools/key_render.py --square and reduced to 47 colours, origin at x=41 in a 256x192 frame.
const MX3_NATIVE={scale:173/256,anchor:41+128*173/256};
// Myrmex Stage 3 attack strips: the same base shifted 40px left (origin at x=1) for room in front of the scythes.
const MX3_LEFT={scale:173/256,anchor:1+128*173/256};
// Myrmex Stage 3 form (complete): every move has its own strip. `borrow` stays as a safety net for strips added to Stage 2 later. `borrow` plays the Stage 2 strip for every other move.
const MYRMEX_S3:Form={width:120,borrow:true,anims:{idle:{src:'assets/myrmex-s3-idle.png',frames:8,fps:8,...MX3_NATIVE},
 walk:{src:'assets/myrmex-s3-walk.png',frames:16,fps:15,...MX3_NATIVE},
 // Run (Shift / double-tap): a low fast scuttle, legs churning in diagonal pairs, scythes pumping, tail swung by myrmex_s3_sway.py.
 run:{src:'assets/myrmex-s3-run.png',frames:12,fps:20,...MX3_NATIVE},
 // Jump (same floaty jump and two air jumps, MOVE.myrmex*): rise crouches, pushes off and tucks the legs as the wings sweep up; the air loop
 // beats the wings through a full stroke; jumpFlap (each air jump) drives them hard down and back; land plants the legs and settles on the base.
 jumpRise:{src:'assets/myrmex-s3-jump-rise.png',frames:9,fps:24,once:true,...MX3_NATIVE},jumpAir:{src:'assets/myrmex-s3-jump-air.png',frames:4,fps:12,...MX3_NATIVE},
 jumpFlap:{src:'assets/myrmex-s3-jump-flap.png',frames:5,fps:20,once:true,...MX3_NATIVE},jumpLand:{src:'assets/myrmex-s3-jump-land.png',frames:5,fps:20,once:true,...MX3_NATIVE},
 // Crouch (shared timing): down splays the four legs and drops him to 0.67 with the wings folded flat; a slow breathing loop; up is down reversed.
 crouchDown:{src:'assets/myrmex-s3-crouch-down.png',frames:5,fps:22,once:true,...MX3_NATIVE},crouch:{src:'assets/myrmex-s3-crouch.png',frames:4,fps:6,...MX3_NATIVE},
 crouchUp:{src:'assets/myrmex-s3-crouch-up.png',frames:5,fps:22,once:true,...MX3_NATIVE},
 // Light combo (scythes and tail instead of bites): a head-high scythe stab, a low lunging scythe reach, then the tail rises over his back
 // and stabs forward with a magenta venom streak (256x256, the shifted base padded 64px on top for the raised tail).
 light1:{src:'assets/myrmex-s3-light1.png',frames:9,fps:24,once:true,...MX3_LEFT},light2:{src:'assets/myrmex-s3-light2.png',frames:9,fps:21,once:true,...MX3_LEFT},
 light3:{src:'assets/myrmex-s3-light3.png',frames:9,fps:20,once:true,...MX3_LEFT},
 // Heavy (256x256, the shifted base padded 64px on top): rear lifts the front, raises both scythes and cocks the tail high as a venom drop forms;
 // the hold quivers and drips; the slam whips the tail over his head into the street in a magenta arc and splash as the scythes chop down. Pound reuses the slam.
 heavyRear:{src:'assets/myrmex-s3-heavy-rear.png',frames:5,fps:20,once:true,...MX3_LEFT},heavyHold:{src:'assets/myrmex-s3-heavy-hold.png',frames:4,fps:10,...MX3_LEFT},
 heavySlam:{src:'assets/myrmex-s3-heavy-slam.png',frames:7,fps:16,once:true,...MX3_LEFT},pound:{src:'assets/myrmex-s3-heavy-slam.png',frames:7,fps:16,once:true,...MX3_LEFT},
 // Venom Bomb (256x256): the tail rises forward over his back as a glossy magenta bubble swells on the stinger; the hold wobbles and drips it;
 // the throw whips the tail forward, the flying bubble erased (the game draws the bomb), launching from the stinger tip (mouth).
 spitBrew:{src:'assets/myrmex-s3-spit-brew.png',frames:5,fps:8,once:true,...MX3_LEFT},spitHold:{src:'assets/myrmex-s3-spit-hold.png',frames:4,fps:8,...MX3_LEFT},
 spitThrow:{src:'assets/myrmex-s3-spit-throw.png',frames:6,fps:18,once:true,impact:1,...MX3_LEFT,mouth:[130,105]},
 // Sting Dive: the tail swings down under him and he tips rear-down so the stinger leads the fall like a stabbing wasp; the landing
 // punches the stinger into the street in a magenta splash, drops him onto his legs and stands him up.
 dive:{src:'assets/myrmex-s3-dive.png',frames:4,fps:24,once:true,...MX3_NATIVE},slamLand:{src:'assets/myrmex-s3-slam-land.png',frames:8,fps:16,once:true,...MX3_NATIVE},
 // Climb (256x256, shared climb timing): the climb loop is his walk turned a quarter (head up, belly to the wall), feet on the wall line at
 // x=162 (24 world units out at 173px per 120). The grab leaps onto the wall, the punch slams both scythes into it, the mantle hauls him over.
 climbGrab:{src:'assets/myrmex-s3-climb-grab.png',frames:5,fps:20,once:true,...MX3_NATIVE},climb:{src:'assets/myrmex-s3-climb.png',frames:16,fps:15,...MX3_NATIVE},
 climbPunch:{src:'assets/myrmex-s3-climb-punch.png',frames:8,fps:24,once:true,impact:3,...MX3_NATIVE},climbMantle:{src:'assets/myrmex-s3-climb-mantle.png',frames:9,fps:20,once:true,...MX3_NATIVE},
 // Grab, carry and throw in the mandibles: the grab lowers the head to the street, closes the jaws and lifts; carry and carry-walk reuse his
 // idle and walk with the prop at the jaw tip (following the bob); the throw swings the head up and forward with the jaws opening.
 grab:{src:'assets/myrmex-s3-grab.png',frames:9,fps:22,once:true,bite:true,...MX3_LEFT,hold:[[164,191],[164,191],[164,191],[164,189],[164,190],[164,190],[165,183],[180,145],[171,113]]},
 carry:{src:'assets/myrmex-s3-idle.png',frames:8,fps:8,bite:true,...MX3_NATIVE,hold:[[211,113],[211,113],[211,112],[211,111],[211,110],[211,111],[211,111],[211,112]]},
 carryWalk:{src:'assets/myrmex-s3-walk.png',frames:16,fps:15,bite:true,...MX3_NATIVE,hold:[[211,113],[211,111],[211,109],[211,107],[211,105],[211,106],[211,108],[211,111],[211,113],[211,112],[211,110],[211,107],[211,105],[211,105],[211,108],[211,110]]},
 throw:{src:'assets/myrmex-s3-throw.png',frames:5,fps:18,once:true,...MX3_LEFT},
 // The Swarm (his Ultimate; 256x256, the base padded 64px on top): the charge hunches him as the back crystals flare taller and brighter
 // magenta (13 frames = swarmCharge); the roar rears him up, wings flared, and the back bursts in a magenta starburst on the impact frame,
 // where the game releases the drones from `mouth`; the pound holds the reared pose with the wings buzzing; the settle lowers him to standing.
 ultCharge:{src:'assets/myrmex-s3-ult-charge.png',frames:13,fps:20,once:true,...MX3_NATIVE},
 ultRoar:{src:'assets/myrmex-s3-ult-roar.png',frames:8,fps:18,once:true,impact:3,...MX3_NATIVE,mouth:[118,137]},
 ultPound:{src:'assets/myrmex-s3-ult-pound.png',frames:4,fps:10,...MX3_NATIVE},ultSettle:{src:'assets/myrmex-s3-ult-settle.png',frames:8,fps:14,once:true,...MX3_NATIVE}}};
// Myrmex Stage 1 form (complete): every move has its own strip. `borrow` stays as a safety net for strips added to Stage 2 later.
const MYRMEX_S1:Form={width:120,borrow:true,anims:{idle:{src:'assets/myrmex-s1-idle.png',frames:8,fps:8,...MX1_NATIVE},
 walk:{src:'assets/myrmex-s1-walk.png',frames:16,fps:15,...MX1_NATIVE},
 // Run (Shift / double-tap): a low scuttling tripod-gait run, closed on the base. Same timing as Stage 2's run.
 run:{src:'assets/myrmex-s1-run.png',frames:12,fps:20,...MX1_NATIVE},
 // Jump (he keeps the floaty jump and two air jumps at every stage, MOVE.myrmex*): rise crouches and springs with the legs tucking and
 // the wing buds flicking up; the air loop buzzes the buds with the legs dangling; jumpFlap (each air jump) beats the buds down as the
 // legs kick; land soaks up the impact back to the base. Bottom-aligned (physics moves the sprite).
 jumpRise:{src:'assets/myrmex-s1-jump-rise.png',frames:9,fps:24,once:true,...MX1_NATIVE},jumpAir:{src:'assets/myrmex-s1-jump-air.png',frames:4,fps:12,...MX1_NATIVE},
 jumpFlap:{src:'assets/myrmex-s1-jump-flap.png',frames:5,fps:20,once:true,...MX1_NATIVE},jumpLand:{src:'assets/myrmex-s1-jump-land.png',frames:5,fps:20,once:true,...MX1_NATIVE},
 // Crouch (shared timing): down flattens him onto six splayed legs, 74px tall down to 48 (0.65), head dipped; the loop breathes with
 // twitching antennae; up is down reversed.
 crouchDown:{src:'assets/myrmex-s1-crouch-down.png',frames:5,fps:22,once:true,...MX1_NATIVE},crouch:{src:'assets/myrmex-s1-crouch.png',frames:4,fps:6,...MX1_NATIVE},
 crouchUp:{src:'assets/myrmex-s1-crouch-up.png',frames:5,fps:22,once:true,...MX1_NATIVE},
 // Light combo (bite, bite, sting; shared 24/21/20 fps, each ends on the shifted base): a rearing snap bite, a low lunging bite, then
 // the belly sting: he has no tail to swing overhead, so the abdomen curls under him and sprays purple venom forward between his legs.
 light1:{src:'assets/myrmex-s1-light1.png',frames:9,fps:24,once:true,...MX1_LEFT},light2:{src:'assets/myrmex-s1-light2.png',frames:9,fps:21,once:true,...MX1_LEFT},
 light3:{src:'assets/myrmex-s1-light3.png',frames:9,fps:20,once:true,...MX1_LEFT},
 // Heavy, a charged belly sting (shared heavy timing): rear braces and curls the abdomen under him with venom beading on the stinger;
 // hold quivers as the bead swells and drips; slam blasts a purple venom jet into a splash on the street and settles. Pound reuses the slam.
 heavyRear:{src:'assets/myrmex-s1-heavy-rear.png',frames:5,fps:20,once:true,...MX1_LEFT},heavyHold:{src:'assets/myrmex-s1-heavy-hold.png',frames:4,fps:10,...MX1_LEFT},
 heavySlam:{src:'assets/myrmex-s1-heavy-slam.png',frames:8,fps:16,once:true,...MX1_LEFT},pound:{src:'assets/myrmex-s1-heavy-slam.png',frames:8,fps:16,once:true,...MX1_LEFT},
 // Venom Bomb (L, held; the game draws the bomb): brew straightens the legs to stand tall and tucks the abdomen under him as a glossy
 // purple bubble swells on the stinger low between the hind legs; hold wobbles and drips it; throw swings the abdomen forward under the
 // body (the flying bubble erased) and settles to standing height. `mouth` is the stinger tip on the release frame.
 spitBrew:{src:'assets/myrmex-s1-spit-brew.png',frames:5,fps:8,once:true,...MX1_LEFT},spitHold:{src:'assets/myrmex-s1-spit-hold.png',frames:4,fps:8,...MX1_LEFT},
 spitThrow:{src:'assets/myrmex-s1-spit-throw.png',frames:6,fps:18,once:true,impact:1,...MX1_LEFT,mouth:[104,172]},
 // Sting Dive (his Slam, S in the air): dive swings the abdomen under him and drops stinger-first like an attacking wasp, tilting
 // forward to 25 degrees off vertical, purple glow trailing off the stinger, held on the last; slamLand punches the stinger into the
 // street in a purple burst, tips him forward onto his legs and stands him up. Bottom-aligned.
 dive:{src:'assets/myrmex-s1-dive.png',frames:4,fps:24,once:true,...MX1_NATIVE},slamLand:{src:'assets/myrmex-s1-slam-land.png',frames:8,fps:16,once:true,...MX1_NATIVE},
 // Climb (256x256 frames, shared climb timing; feet on the wall line at frame x=151, the hitbox edge): climb is his own walk turned a
 // quarter counter-clockwise (head up, belly to the wall, every leg stepping); grab leaps up onto the wall (mid-leap frames pulled back
 // to the wall line); punch slams the mandibles and claws into the wall with a white flash on frame 4; mantle pulls him over the top.
 climbGrab:{src:'assets/myrmex-s1-climb-grab.png',frames:5,fps:20,once:true,...MX1_NATIVE},climb:{src:'assets/myrmex-s1-climb.png',frames:16,fps:15,...MX1_NATIVE},
 climbPunch:{src:'assets/myrmex-s1-climb-punch.png',frames:8,fps:24,once:true,impact:4,...MX1_NATIVE},climbMantle:{src:'assets/myrmex-s1-climb-mantle.png',frames:9,fps:20,once:true,...MX1_NATIVE},
 // Grab/carry/throw in the mandibles (bite): grab lowers the head to the street, clamps and lifts (the prop waits at the bite spot until
 // the jaws reach it, frame 3); carry and carryWalk reuse his idle and walk; throw whips the head forward (the prop leaves on the key
 // press). `hold` is the jaw tip, the rightmost point of the head (rows above the feet), measured per frame.
 grab:{src:'assets/myrmex-s1-grab.png',frames:9,fps:22,once:true,bite:true,...MX1_LEFT,hold:[[145,179],[145,179],[145,179],[145,179],[145,179],[145,179],[145,179],[145,166],[145,146]]},
 carry:{src:'assets/myrmex-s1-idle.png',frames:8,fps:8,bite:true,...MX1_NATIVE,hold:[[185,146],[185,145],[185,144],[185,142],[185,141],[185,142],[185,144],[185,145]]},
 carryWalk:{src:'assets/myrmex-s1-walk.png',frames:16,fps:15,bite:true,...MX1_NATIVE,hold:[[185,146],[185,147],[185,146],[185,145],[185,149],[185,144],[185,145],[185,147],[185,146],[185,146],[185,145],[185,144],[185,143],[185,144],[185,144],[185,146]]},
 throw:{src:'assets/myrmex-s1-throw.png',frames:6,fps:18,once:true,...MX1_LEFT},
 // The Swarm (his Ultimate, U; 256x256, the game draws the drones): charge hunches as the abdomen pulses purple (13 frames = swarmCharge);
 // roar keeps the closed-jaw charge body and bursts a magenta starburst over the abdomen (drones pour out of `mouth`, the burst core, on
 // impact frame 4); pound loops the charge's last four frames; settle is the hunch reversed back to standing.
 ultCharge:{src:'assets/myrmex-s1-ult-charge.png',frames:13,fps:20,once:true,...MX1_NATIVE},
 ultRoar:{src:'assets/myrmex-s1-ult-roar.png',frames:8,fps:18,once:true,impact:4,...MX1_NATIVE,mouth:[105,164]},
 ultPound:{src:'assets/myrmex-s1-ult-pound.png',frames:4,fps:10,...MX1_NATIVE},ultSettle:{src:'assets/myrmex-s1-ult-settle.png',frames:8,fps:14,once:true,...MX1_NATIVE}}};
// Belial Stage 1 attack strips: the same base shifted 40px left (sprite at x=17) so the slashes and the lunge stay in the frame.
const BL1_LEFT={scale:145/256,anchor:17+128*145/256};
// Belial Stage 3 strips: the belial-s3 base still, a 200x113 sprite at x=28 in a 256x192 frame (the user's render keyed with
// tools/key_render.py --period 8.04, then tools/belial_s3_restyle.py onto the Stage 2 palette): the adult stands hunched on his hind legs,
// claws forward, pink crystals between the back spines.
const BL3_NATIVE={scale:200/256,anchor:28+128*200/256};
// Belial Stage 3 attack strips: the same base shifted flush left (sprite at x=0) for 28px more reach in front of the snout.
const BL3_LEFT={scale:200/256,anchor:0+128*200/256};
// Belial Stage 3 form (complete): every move has its own strip. `borrow` stays as a safety net for strips added to Stage 2 later.
const BELIAL_S3:Form={width:120,borrow:true,anims:{idle:{src:'assets/belial-s3-idle.png',frames:8,fps:8,...BL3_NATIVE},
 walk:{src:'assets/belial-s3-walk.png',frames:16,fps:15,...BL3_NATIVE},
 // Run: skeleton-posed (tools/belial_s3_run_poses.py), both feet on one stride cycle half a beat apart so they pass each other, a
 // short flight phase at full extension, the body pitched forward and sinking over the planted leg, the arms pumping opposite the legs.
 run:{src:'assets/belial-s3-run.png',frames:8,fps:15,...BL3_NATIVE},
 // Jump: sinks onto bent legs with the arms swung back and springs off both feet into a level, legs-tucked leap (rise); the air loop is
 // frames 0,1,2,1 of a roll from the rise's last pose (the tail sways); the landing reaches the legs down, hits with the tail flung up,
 // squashes and closes on the base. Bottom-aligned: physics moves him, the art only changes pose. Timing matches the other forms.
 jumpRise:{src:'assets/belial-s3-jump-rise.png',frames:9,fps:24,once:true,...BL3_NATIVE},jumpAir:{src:'assets/belial-s3-jump-air.png',frames:4,fps:8,...BL3_NATIVE},
 jumpLand:{src:'assets/belial-s3-jump-land.png',frames:5,fps:20,once:true,...BL3_NATIVE},
 // Crouch: drops from the hunch onto all fours, belly and chin low, the spine crest still up (113px tall to about 92), a 4-frame breathing loop
 // lying low; crouchUp is crouchDown reversed.
 crouchDown:{src:'assets/belial-s3-crouch-down.png',frames:5,fps:22,once:true,...BL3_NATIVE},crouch:{src:'assets/belial-s3-crouch.png',frames:4,fps:6,...BL3_NATIVE},
 crouchUp:{src:'assets/belial-s3-crouch-up.png',frames:5,fps:22,once:true,...BL3_NATIVE},
 // Light combo (BL3_LEFT), one hand each: light1 swings the near arm (raised over the head, raked down and across, lime streak on frames
 // 4-7), light2 the far arm (shot out past the snout from behind the jaw, hooked down, lime crescent on frames 3-4), both skeleton-posed
 // (tools/belial_s3_light_poses.py); light3 is a lunging bite that snaps shut in a puff of acid on frame 3. Each starts on the shifted
 // base; light1 ends with its streak fading. Light3's puff grazes the right edge for a frame or two.
 light1:{src:'assets/belial-s3-light1.png',frames:8,fps:24,once:true,...BL3_LEFT},light2:{src:'assets/belial-s3-light2.png',frames:8,fps:21,once:true,...BL3_LEFT},
 light3:{src:'assets/belial-s3-light3.png',frames:8,fps:20,once:true,...BL3_LEFT},
 // Heavy, the scorpion tail strike (256x256 from the shifted base): the bladed tail swings up into a tall curl over the back with the
 // hooked blade poised above the head (rear), quivers while K is held (hold), then on release snaps over the head and slashes down in
 // front of the snout with a lime arc (frames 0-4, grazing the right edge), swings back down behind and settles on the shifted base.
 heavyRear:{src:'assets/belial-s3-heavy-rear.png',frames:5,fps:20,once:true,...BL3_LEFT},heavyHold:{src:'assets/belial-s3-heavy-hold.png',frames:4,fps:10,...BL3_LEFT},
 heavySlam:{src:'assets/belial-s3-heavy-slam.png',frames:8,fps:16,once:true,...BL3_LEFT},
 // Acid Vomit (BL3_LEFT; the game draws the stream from `mouth`): vomitStart swells and glows the neck gland, heaves, pulls the head back and
 // lurches into a wide gape; vomitAim holds the gape with the head at each of `angles` (two chin-tuck frames, the gape, four frames of the
 // neck rising), `mouth` the midpoint of the jaw tips; vomitEnd lashes the tongue out in a gag, snaps shut and settles onto the shifted base.
 vomitStart:{src:'assets/belial-s3-vomit-start.png',frames:5,fps:20,once:true,...BL3_LEFT,mouth:[208,118]},
 vomitAim:{src:'assets/belial-s3-vomit-aim.png',frames:7,fps:10,once:true,...BL3_LEFT,angles:[-25,-12,0,8,18,32,45],
  mouth:[[212,139],[210,128],[208,118],[207,113],[205,104],[201,98],[196,89]]},
 vomitEnd:{src:'assets/belial-s3-vomit-end.png',frames:4,fps:16,once:true,...BL3_LEFT},
 // Acid Pounce (256x256, the base padded 64px on top): dive gathers from the air loop and tips into a steep nose-down plunge, claws
 // reaching for the street, tail whipped up (frames 0,3,5,7 of a roll from the air pose, bottom-aligned, held on the last); slamLand =
 // frames 1-7 of a roll from that plunge to the base plus the base: claws and chest hit in a huge acid splash both ways (frame 2 nearly
 // hides him), splash rings and spatter, a belly-flop, and he pushes back up into the hunch.
 dive:{src:'assets/belial-s3-dive.png',frames:4,fps:24,once:true,...BL3_NATIVE},slamLand:{src:'assets/belial-s3-slam-land.png',frames:8,fps:16,once:true,...BL3_NATIVE},
 // Climb (256x256, the base padded to 256 tall): a vertical gecko cling, back to the street, head up, tail hanging to the bottom row,
 // the gripping claws on the wall line at frame x=168 (the hitbox edge 24 world units out at k=120/200). The grab crouches and leaps from
 // the base and eases 87px left and 42px down onto the wall line; the loop is hand over hand; the punch draws the upper arm back and slams
 // it in with a lime flash from impact frame 4; the mantle starts 24px further back (the game's roof slide), pulls up and lands on the base.
 climbGrab:{src:'assets/belial-s3-climb-grab.png',frames:5,fps:20,once:true,...BL3_NATIVE},climb:{src:'assets/belial-s3-climb.png',frames:8,fps:12,...BL3_NATIVE},
 climbMantle:{src:'assets/belial-s3-climb-mantle.png',frames:9,fps:20,once:true,...BL3_NATIVE},climbPunch:{src:'assets/belial-s3-climb-punch.png',frames:8,fps:24,once:true,impact:4,...BL3_NATIVE},
 // Grab/carry/throw in both claws, not the jaws (256x256, the base padded to 256 tall; the game draws the prop): the grab bends over and
 // scoops both claws along the street, rears upright and raises both arms straight up with the claws together overhead; the carry
 // strains under it and the carry-walk stomps forward with the claws held overhead (skeleton-posed so both legs stride; both loops
 // closed on the grab's last pose); the throw whips both arms forward and down with lime swooshes on frames 1-2 and settles on the base.
 // `hold` (the prop's bottom centre): frames 0-4 on the street under the front claws, 5-7 following the rising hands, then the claw tips.
 grab:{src:'assets/belial-s3-grab.png',frames:9,fps:22,once:true,...BL3_NATIVE,hold:[[205,255],[222,255],[224,255],[224,255],[222,255],[200,228],[203,190],[205,138],[171,97]]},
 carry:{src:'assets/belial-s3-carry.png',frames:4,fps:6,...BL3_NATIVE,hold:[[171,97],[172,98],[173,99],[172,98]]},
 carryWalk:{src:'assets/belial-s3-carry-walk.png',frames:8,fps:10,...BL3_NATIVE,hold:[[170,96],[170,95],[169,96],[169,97],[169,96],[169,95],[169,97],[169,97]]},
 throw:{src:'assets/belial-s3-throw.png',frames:8,fps:18,once:true,...BL3_NATIVE},
 // Ultimate, Acid Deluge (256x256, the base padded to 256 tall): ultCharge (13 frames at 20 fps = delugeCharge) plants and heaves as the
 // neck gland swells into a huge shaded sac; ultRoar rears straight up to the top of the frame with the jaws thrown open at the sky, fully
 // reared (and the geyser up) on impact frame 2; ultPound holds the rear with the sac pumping; ultSettle (frames 2-7 of a roll back to the
 // base, plus the exact base) shrinks the sac, snaps shut and drops back into the hunch. `mouth` is the midpoint of the jaw tips on the
 // reared frames (frames 0-1 are rough snout positions, unused before the geyser). Pound (S+J) is his heavy slam, as on Stage 1 and 2.
 ultCharge:{src:'assets/belial-s3-ult-charge.png',frames:13,fps:20,once:true,...BL3_NATIVE},
 ultRoar:{src:'assets/belial-s3-ult-roar.png',frames:9,fps:18,once:true,impact:2,...BL3_NATIVE,
  mouth:[[222,168],[222,164],[136,18],[136,18],[136,18],[136,18],[136,18],[136,18],[136,18]]},
 ultPound:{src:'assets/belial-s3-ult-pound.png',frames:4,fps:10,...BL3_NATIVE,mouth:[136,18]},
 ultSettle:{src:'assets/belial-s3-ult-settle.png',frames:7,fps:14,once:true,...BL3_NATIVE},
 pound:{src:'assets/belial-s3-heavy-slam.png',frames:8,fps:16,once:true,...BL3_LEFT}}};
// Belial Stage 1 form (complete): every move has its own strip. `borrow` stays as a safety net for strips added to Stage 2 later.
const BELIAL_S1:Form={width:120,borrow:true,anims:{idle:{src:'assets/belial-s1-idle.png',frames:8,fps:8,...BL1_NATIVE},
 walk:{src:'assets/belial-s1-walk.png',frames:16,fps:15,...BL1_NATIVE},
 // Run: a low bounding gallop, the body stretching long with a flight phase on frame 4 and dust kicked back; closes on the base.
 run:{src:'assets/belial-s1-run.png',frames:8,fps:15,...BL1_NATIVE},
 // Jump: squats, coils the tail up over his back and springs into a level, legs-tucked leap (rise); the air loop is frames 0,1,2,1 of a
 // roll from the rise's last pose; the landing reaches the legs down, flings the tail up, squashes and closes on the base. Bottom-aligned.
 jumpRise:{src:'assets/belial-s1-jump-rise.png',frames:9,fps:24,once:true,...BL1_NATIVE},jumpAir:{src:'assets/belial-s1-jump-air.png',frames:4,fps:8,...BL1_NATIVE},
 jumpLand:{src:'assets/belial-s1-jump-land.png',frames:5,fps:20,once:true,...BL1_NATIVE},
 // Crouch: splays the legs and presses belly and chin flat (54px tall to about 32), a 5-frame breathing loop lying flat; crouchUp is
 // crouchDown reversed.
 crouchDown:{src:'assets/belial-s1-crouch-down.png',frames:5,fps:22,once:true,...BL1_NATIVE},crouch:{src:'assets/belial-s1-crouch.png',frames:5,fps:6,...BL1_NATIVE},
 crouchUp:{src:'assets/belial-s1-crouch-up.png',frames:5,fps:22,once:true,...BL1_NATIVE},
 // Light combo (BL1_LEFT): a forward claw swipe with an acid-green arc, a backhand rake, and a gaping lunge that snaps shut in a puff of
 // acid. Each starts and ends on the shifted base. Light3's tail tip grazes the left edge on frame 2 and its spray the right on 5-6.
 light1:{src:'assets/belial-s1-light1.png',frames:8,fps:24,once:true,...BL1_LEFT},light2:{src:'assets/belial-s1-light2.png',frames:8,fps:21,once:true,...BL1_LEFT},
 light3:{src:'assets/belial-s1-light3.png',frames:8,fps:20,once:true,...BL1_LEFT},
 // Heavy, the scorpion tail strike (256x256 frames, shifted base padded 64px on top): the tail curls up over his back, quivers while K
 // is held, then whips over his head and slashes down in front of the snout in an acid splash, ending on the base. The slam's first
 // frame (the hold pose) is dropped so the strike starts the moment K is released. Bottom-aligned.
 heavyRear:{src:'assets/belial-s1-heavy-rear.png',frames:5,fps:20,once:true,...BL1_LEFT},heavyHold:{src:'assets/belial-s1-heavy-hold.png',frames:4,fps:10,...BL1_LEFT},
 heavySlam:{src:'assets/belial-s1-heavy-slam.png',frames:8,fps:16,once:true,...BL1_LEFT},
 // Acid Vomit (BL1_LEFT; the game draws the stream from `mouth`): vomitStart swells the throat, rears the head back and lurches forward
 // into a wide gape; vomitAim holds the gape with the head at each of `angles` (two chin-tuck frames, the level gape, four frames of the
 // neck rising), `mouth` the midpoint of the jaw tips; vomitEnd gags, snaps shut on a dribble and settles onto the shifted base.
 vomitStart:{src:'assets/belial-s1-vomit-start.png',frames:5,fps:20,once:true,...BL1_LEFT,mouth:[161,157]},
 vomitAim:{src:'assets/belial-s1-vomit-aim.png',frames:7,fps:10,once:true,...BL1_LEFT,angles:[-25,-12,0,8,18,32,45],
  mouth:[[162,167],[162,159],[161,157],[159,150],[154,143],[150,137],[145,132]]},
 vomitEnd:{src:'assets/belial-s1-vomit-end.png',frames:4,fps:16,once:true,...BL1_LEFT},
 // Acid Pounce (256x256, the base padded 64px on top so BL1_NATIVE lines up): dive gathers in the air and tips into a steep nose-down
 // plunge, claws splayed and tail whipped up (bottom-aligned, held on the last frame); slamLand hits in an acid splash both ways,
 // belly-flops in the spatter and pushes back up onto the base. The splash grazes the right edge on frames 1-4.
 dive:{src:'assets/belial-s1-dive.png',frames:4,fps:24,once:true,...BL1_NATIVE},slamLand:{src:'assets/belial-s1-slam-land.png',frames:8,fps:16,once:true,...BL1_NATIVE},
 // Climb (256x256, the base padded to 256 tall): a vertical gecko cling, head up, tail hanging to the bottom row, the gripping claws
 // on the wall line at frame x=158 (the hitbox edge 24 world units out). The grab rears and leaps from the base and eases 46px left and
 // 99px down onto the wall line; the loop is hand over hand; the punch draws the upper claw back and slams it in with an acid-green
 // flash on impact frame 5; the mantle starts 17px further back (the game's roof slide), hops up over the edge and ends on the base.
 climbGrab:{src:'assets/belial-s1-climb-grab.png',frames:5,fps:20,once:true,...BL1_NATIVE},climb:{src:'assets/belial-s1-climb.png',frames:8,fps:12,...BL1_NATIVE},
 climbMantle:{src:'assets/belial-s1-climb-mantle.png',frames:9,fps:20,once:true,...BL1_NATIVE},climbPunch:{src:'assets/belial-s1-climb-punch.png',frames:8,fps:24,once:true,impact:5,...BL1_NATIVE},
 // Grab/carry/throw in the jaws (256x256, the left-shifted base padded 64px on top): the grab gapes, drops the head to the street and
 // bites down, then hauls the neck up with the jaws clamped; carry strains under the weight, carry-walk stalks a full stride with the
 // head held up. `bite`: each `hold` is where the jaws close (the bite spot on the street for frames 0-5). Throw starts at the release:
 // the jaws spring open in an acid burst and he settles onto the shifted base.
 grab:{src:'assets/belial-s1-grab.png',frames:9,fps:22,once:true,bite:true,...BL1_LEFT,
  hold:[[163,248],[163,248],[163,248],[160,248],[160,248],[157,249],[157,246],[151,222],[141,204]]},
 carry:{src:'assets/belial-s1-carry.png',frames:4,fps:6,bite:true,...BL1_LEFT,hold:[[141,204],[146,206],[151,209],[146,206]]},
 carryWalk:{src:'assets/belial-s1-carry-walk.png',frames:8,fps:10,bite:true,...BL1_LEFT,
  hold:[[141,204],[141,203],[141,202],[141,202],[141,204],[141,203],[141,202],[141,202]]},
 throw:{src:'assets/belial-s1-throw.png',frames:7,fps:18,once:true,...BL1_LEFT},
 // Ultimate, Acid Deluge (256x256, the base padded to 256 tall): ultCharge (13 frames at 20 fps = delugeCharge) swells the throat into a
 // huge glowing sac as he plants and heaves; ultRoar rears straight up onto his hind legs and tail with the jaws open at the sky, fully
 // reared (and the geyser up) on impact frame 2; ultPound holds the rear with the sac pumping; ultSettle (frames 2-7 of a roll back to
 // the base, plus the exact base) snaps shut and drops onto all fours. `mouth` is the midpoint of the jaw tips on the reared frames
 // (frames 0-1 are rough snout positions, unused before the geyser). Pound (S+J) is his heavy slam, as on Stage 2.
 ultCharge:{src:'assets/belial-s1-ult-charge.png',frames:13,fps:20,once:true,...BL1_NATIVE},
 ultRoar:{src:'assets/belial-s1-ult-roar.png',frames:9,fps:18,once:true,impact:2,...BL1_NATIVE,
  mouth:[[186,214],[156,183],[112,148],[112,148],[112,148],[112,148],[112,148],[112,148],[112,148]]},
 ultPound:{src:'assets/belial-s1-ult-pound.png',frames:4,fps:10,...BL1_NATIVE,mouth:[112,148]},
 ultSettle:{src:'assets/belial-s1-ult-settle.png',frames:7,fps:14,once:true,...BL1_NATIVE},
 pound:{src:'assets/belial-s1-heavy-slam.png',frames:8,fps:16,once:true,...BL1_LEFT}}};
// Tlézcatl Stage 2 form (complete): every move has its own strip. `borrow` stays as a safety net (any strip added to Stage 1 later plays there until Stage 2 gets one).
const TLEZCATL_S2:Form={width:120,borrow:true,anims:{idle:{src:'assets/tlezcatl-s2-idle.png',frames:8,fps:8,...TZ2_NATIVE},walk:{src:'assets/tlezcatl-s2-walk.png',frames:8,fps:10,...TZ2_NATIVE},
 // Light combo: overhead claw rake (the near claw cocks up by the crest and rakes down in front of the snout, streak on frame 4), reaching
 // hook rake (the arm shoots out past the snout and hooks down, crescent on frame 3), lunging bite (head and shoulders drive forward low,
 // jaws gaping, the crest flares yellow-white on the snap at frame 3). Same frame counts and fps as the other forms' combos; each strip
 // ends on the left-shifted base pose.
 light1:{src:'assets/tlezcatl-s2-light1.png',frames:8,fps:24,once:true,...TZ2_LEFT},light2:{src:'assets/tlezcatl-s2-light2.png',frames:8,fps:21,once:true,...TZ2_LEFT},
 light3:{src:'assets/tlezcatl-s2-light3.png',frames:8,fps:20,once:true,...TZ2_LEFT},
 // Heavy, a two-claw overhead smash: rises tall on the hind legs with both claws thrown overhead (rear), the crest bursts into flame
 // and pulses while K is held (hold, 256 tall so the flame clears the frame; strips draw bottom-anchored), then crashes forward and
 // drives both claws into the street in a lava burst, dust rolling off as he settles (slam, starting on the crash). Stage timing.
 heavyRear:{src:'assets/tlezcatl-s2-heavy-rear.png',frames:5,fps:20,once:true,...TZ2_LEFT},heavyHold:{src:'assets/tlezcatl-s2-heavy-hold.png',frames:4,fps:10,...TZ2_LEFT},
 heavySlam:{src:'assets/tlezcatl-s2-heavy-slam.png',frames:8,fps:16,once:true,...TZ2_LEFT},
 // Pound reuses the slam, as on Stage 1.
 pound:{src:'assets/tlezcatl-s2-heavy-slam.png',frames:8,fps:16,once:true,...TZ2_LEFT},
 // Flame Jet (the game draws the fire from `mouth`): jetStart puffs the chest up on the inhale, rears the head back, then drops forward
 // with the jaws thrown wide; jetAim is that breath pose with the head at the measured `angles` (rotation-matched against the breath
 // head), `mouth` at the front of the open jaws per frame; jetEnd snaps the jaws shut and settles onto the shifted base.
 jetStart:{src:'assets/tlezcatl-s2-jet-start.png',frames:5,fps:22,once:true,...TZ2_LEFT,mouth:[180,122]},
 jetAim:{src:'assets/tlezcatl-s2-jet-aim.png',frames:6,fps:10,once:true,...TZ2_LEFT,angles:[-21,0,10,21,29,34],mouth:[[180,152],[180,122],[179,113],[173,98],[167,87],[161,79]]},
 jetEnd:{src:'assets/tlezcatl-s2-jet-end.png',frames:4,fps:16,once:true,...TZ2_LEFT},
 // Crouch (the unshifted base): drops off the hind legs onto all fours, belly and chin low, crest laid back (125px tall to 78px), a
 // breathing loop lying low, and the drop reversed to stand back up. Stage timing.
 crouchDown:{src:'assets/tlezcatl-s2-crouch-down.png',frames:5,fps:22,once:true,...TZ2_NATIVE},crouch:{src:'assets/tlezcatl-s2-crouch.png',frames:4,fps:6,...TZ2_NATIVE},
 crouchUp:{src:'assets/tlezcatl-s2-crouch-up.png',frames:5,fps:22,once:true,...TZ2_NATIVE},
 // Jump (the unshifted base): sinks deep on the hind legs and springs straight up, legs tucked and the tail streaming down (rise);
 // the air loop sways the tail out behind and back (frames 0,1,2,1 of its generation, held at the rise's last pose height so the
 // body stays put); the landing reaches the hind legs down, squashes low in a dust puff with the tail flung up and closes on the base.
 jumpRise:{src:'assets/tlezcatl-s2-jump-rise.png',frames:9,fps:24,once:true,...TZ2_NATIVE},jumpAir:{src:'assets/tlezcatl-s2-jump-air.png',frames:4,fps:8,...TZ2_NATIVE},
 jumpLand:{src:'assets/tlezcatl-s2-jump-land.png',frames:5,fps:20,once:true,...TZ2_NATIVE},
 // Climb: 256x256 strips (the base padded to 256 tall, feet on the bottom row), clinging gecko-style with the body upright against the
 // wall, head up and tail hanging, the gripping claws on the wall line at frame x=159 (the hitbox edge 24 world units out). The grab
 // leaps from the base and eases 75px onto the wall line; the loop is hand over hand; the punch draws the upper claw back off the wall
 // and slams it in with a streak and starburst on impact frame 5; the mantle starts 19px further back (the game's roof slide), hauls
 // over onto the roof and closes on the base.
 climbGrab:{src:'assets/tlezcatl-s2-climb-grab.png',frames:5,fps:20,once:true,...TZ2_NATIVE},climb:{src:'assets/tlezcatl-s2-climb.png',frames:8,fps:12,...TZ2_NATIVE},
 climbMantle:{src:'assets/tlezcatl-s2-climb-mantle.png',frames:9,fps:20,once:true,...TZ2_NATIVE},climbPunch:{src:'assets/tlezcatl-s2-climb-punch.png',frames:8,fps:24,once:true,impact:5,...TZ2_NATIVE},
 // Grab/carry/throw: 256x256 strips (the base padded to 256 tall, feet on the bottom row) since the overhead lift reaches the top of
 // the frame. The grab dips and slides both claws under the prop (frames 0-3 keep it on the street in front of the front claw), heaves
 // it past the knees, chest and face and locks both arms straight up overhead, head tipped back; carry strains upright with the arms
 // locked up and carry-walk stomps forward the same way. `hold` points follow the hands, then sit on the claw tips. Throw starts at the
 // release: both arms whip forward and down with swoosh arcs on frame 1 (the prop launches on the key press) and he settles onto the base.
 grab:{src:'assets/tlezcatl-s2-grab.png',frames:9,fps:22,once:true,...TZ2_NATIVE,hold:[[202,255],[217,255],[213,255],[210,255],[198,225],[193,200],[182,148],[162,115],[120,72]]},
 carry:{src:'assets/tlezcatl-s2-carry.png',frames:4,fps:6,...TZ2_NATIVE,hold:[[120,72],[123,73],[127,75],[124,74]]},
 carryWalk:{src:'assets/tlezcatl-s2-carry-walk.png',frames:8,fps:10,...TZ2_NATIVE,hold:[[120,72],[120,70],[120,69],[120,70],[120,72],[120,71],[120,69],[120,70]]},
 throw:{src:'assets/tlezcatl-s2-throw.png',frames:8,fps:18,once:true,...TZ2_NATIVE},
 // Run (Shift / double-tap): a theropod (T. rex) run loop closed on a level running pose rather than the upright base, so the body stays
 // horizontal, head forward and tail straight back as a counterweight; two even strides per cycle with the same 5px dip on each footfall.
 run:{src:'assets/tlezcatl-s2-run.png',frames:8,fps:15,...TZ2_NATIVE},
 // Magma Dive (256x256, the padded base): dive tips forward into a vertical head-first plunge, claws reaching down and tail straight up
 // (frames 0,2,3,4 of a generation, bottom-aligned, held on the last); slamLand = frames 1-8 of a generation from that plunge to the
 // base: snout and claws smash into the street in a lava splash both ways, a belly-flop, and he pushes back up.
 dive:{src:'assets/tlezcatl-s2-dive.png',frames:4,fps:24,once:true,...TZ2_NATIVE},slamLand:{src:'assets/tlezcatl-s2-slam-land.png',frames:8,fps:16,once:true,...TZ2_NATIVE},
 // Eruption (256x256, the padded base; Stage 1 timing). Charge: curls into a ball, the crest spines flaring into a spiked corona that
 // heats from orange to white. Roar: the ball bursts white on its first frame (the blast) and he is revealed reared up, arms flung wide,
 // crest blazing, stripes white-hot; the loop is the roar's last four frames; settle lowers onto the base as the flames die to embers
 // and the stripes cool. The reared pose was generated 13px up, so charge (from the curl), roar, loop and the settle's start sit 13px
 // lower to keep the feet on the street.
 ultCharge:{src:'assets/tlezcatl-s2-ult-charge.png',frames:16,fps:16,once:true,...TZ2_NATIVE},
 ultRoar:{src:'assets/tlezcatl-s2-ult-roar.png',frames:8,fps:16,once:true,...TZ2_NATIVE},ultPound:{src:'assets/tlezcatl-s2-ult-pound.png',frames:4,fps:10,...TZ2_NATIVE},
 ultSettle:{src:'assets/tlezcatl-s2-ult-settle.png',frames:8,fps:16,once:true,...TZ2_NATIVE}}};
// Tlézcatl Stage 3 strips: the tlezcatl-s3 base still, a 181x126 hunched sprite at x=37 in a 256x192 frame, keyed with tools/key_render.py.
const TZ3_NATIVE={scale:181/256,anchor:37+128*181/256};
// Tlézcatl Stage 3 walk: generated from the base shifted 30px right (room behind him for the swinging tail); the generation drew the
// body about 4px left of that, so the sprite sits at x=63.
const TZ3_WALK={scale:181/256,anchor:63+128*181/256};
// Tlézcatl Stage 3 run: also from the base shifted 30px right; the body came out 2px left of that (sprite at x=65).
const TZ3_RUN={scale:181/256,anchor:65+128*181/256};
// Tlézcatl Stage 3 light combo, heavy and Flame Jet: generated from the base shifted 30px left (sprite at x=7) so the rakes and the lunge stay in the frame.
// The hook rake's body came out about 2.5px left of that (sprite at x=4.5).
const TZ3_LEFT={scale:181/256,anchor:7+128*181/256};
const TZ3_LEFT2={scale:181/256,anchor:4.5+128*181/256};
// Tlézcatl Stage 3 form (complete; hunched volcanic dragon, crystal-spiked back, horned frilled head): idle (breathing loop) and walk (a bipedal
// theropod stalk on the hind legs only, skeleton-posed so both feet run a full stride and pass each other, the body sinking into each
// stomp, the head dipping a beat late, shoulders rolling and raised claws swinging, the tail swinging out as a counterweight; the
// hands never touch the street; 12 frames at 15 fps, the 0.8s cycle of the other walks), run, the light combo, the heavy, the Flame Jet, the crouch, the jump, the climb, grab/carry/throw, the Magma Dive and the Eruption: every move has its own strip. `borrow` stays as a safety net, as on Stage 2 (any strip added to Stage 1 later plays there until Stage 3 gets one). Same
// 120-unit width as Mogurodon's Stage 3, which makes him about 84 units tall, much bulkier than the flat Stage 1 salamander.
const TLEZCATL_S3:Form={width:120,borrow:true,anims:{idle:{src:'assets/tlezcatl-s3-idle.png',frames:8,fps:8,...TZ3_NATIVE},
  walk:{src:'assets/tlezcatl-s3-walk.png',frames:12,fps:15,...TZ3_WALK},
  // Run (Shift / double-tap): a charging theropod sprint, body pitched forward and low, claws tucked high and pumping, tail streaming
  // straight back; 8 frames at 15 fps like the Stage 1 run.
  run:{src:'assets/tlezcatl-s3-run.png',frames:8,fps:15,...TZ3_RUN},
  // Light combo, skeleton-posed (tools/tlezcatl_s3_light_poses.py): near-claw overhead rake (the claw rises above the head in front of
  // the horns and rakes down past the snout, a lava trail on frame 4), far-claw hook rake (wound back, shot out past the snout and hooked
  // down), lunging bite (rears back, then drives head and shoulders forward and low, jaws gaping on frames 2-4). Each ends on the base
  // pose; frame counts and fps match the other forms' combos.
  light1:{src:'assets/tlezcatl-s3-light1.png',frames:8,fps:24,once:true,...TZ3_LEFT},light2:{src:'assets/tlezcatl-s3-light2.png',frames:8,fps:21,once:true,...TZ3_LEFT2},
  light3:{src:'assets/tlezcatl-s3-light3.png',frames:8,fps:20,once:true,...TZ3_LEFT},
  // Heavy, a two-claw overhead smash (skeleton-posed by the same script): rears tall on the hind legs, head up and both claws thrown
  // overhead (rear); the hold shudders that peak pose 1px above the feet (tools/shudder_hold.py); the slam starts on the crash, chest
  // and both claws driven into the street (the game draws the lava splash), held a frame, then rises back to the base pose. Stage timing.
  heavyRear:{src:'assets/tlezcatl-s3-heavy-rear.png',frames:5,fps:20,once:true,...TZ3_LEFT},heavyHold:{src:'assets/tlezcatl-s3-heavy-hold.png',frames:4,fps:10,...TZ3_LEFT},
  heavySlam:{src:'assets/tlezcatl-s3-heavy-slam.png',frames:8,fps:16,once:true,...TZ3_LEFT},
  // Pound reuses the slam, as on Stages 1 and 2.
  pound:{src:'assets/tlezcatl-s3-heavy-slam.png',frames:8,fps:16,once:true,...TZ3_LEFT},
  // Flame Jet (the game draws the fire from `mouth`), skeleton-posed by the same script: jetStart inhales with the head reared back, then
  // drops forward into the breath pose with the jaws wide; jetAim is that pose with the head turned about the neck, `angles` measured by
  // rotation-matching the breath head into each frame and `mouth` at the front of the open jaws (the down frame is the level frame's
  // open-jawed head rotated 20 degrees snout-down about the jaw hinge, since the generated one melted the jaws shut); jetEnd shuts the jaws and settles.
  jetStart:{src:'assets/tlezcatl-s3-jet-start.png',frames:5,fps:22,once:true,...TZ3_LEFT,mouth:[190,128]},
  jetAim:{src:'assets/tlezcatl-s3-jet-aim.png',frames:5,fps:10,once:true,...TZ3_LEFT,angles:[-20,0,18,39,57],mouth:[[182,140],[190,128],[188,104],[180,84],[166,68]]},
  jetEnd:{src:'assets/tlezcatl-s3-jet-end.png',frames:4,fps:16,once:true,...TZ3_LEFT},
  // Crouch (the unshifted base, skeleton-posed by the same script): drops off the hind legs onto all fours, both claws planted on the
  // street, belly and chest low and the head thrust forward (126px tall to 92px), a slow breathing loop on that pose, and the drop
  // reversed to stand back up. Stage timing.
  crouchDown:{src:'assets/tlezcatl-s3-crouch-down.png',frames:5,fps:22,once:true,...TZ3_NATIVE},crouch:{src:'assets/tlezcatl-s3-crouch.png',frames:4,fps:6,...TZ3_NATIVE},
  crouchUp:{src:'assets/tlezcatl-s3-crouch-up.png',frames:5,fps:22,once:true,...TZ3_NATIVE},
  // Jump (the unshifted base, skeleton-posed by the same script): sinks deep on the hind legs, arms swung back, and springs straight up
  // with the legs tucked and the tail streaming down (rise); the air loop sways the tail out behind and back; the landing reaches the hind
  // legs down, squashes low and straightens onto the base pose. The tail is the lowest point in the air, so the rise's last frames and
  // every air frame are shifted down the same 14px (no bounce). Shared jump timing.
  jumpRise:{src:'assets/tlezcatl-s3-jump-rise.png',frames:9,fps:24,once:true,...TZ3_NATIVE},jumpAir:{src:'assets/tlezcatl-s3-jump-air.png',frames:4,fps:8,...TZ3_NATIVE},
  jumpLand:{src:'assets/tlezcatl-s3-jump-land.png',frames:5,fps:20,once:true,...TZ3_NATIVE},
  // Climb: 256x256 strips (the base padded to 256 tall, feet on the bottom row, so TZ3_NATIVE lines up), clinging gecko-style with the
  // body upright against the wall, head up and tail hanging, the gripping claws on the wall line at frame x=164 (the hitbox edge 24
  // world units out). The grab leaps from the base and eases 62px onto the wall line; the loop is hand over hand; the punch draws the
  // upper claw back off the wall and slams it in with a starburst on impact frame 5; the mantle starts 22px further back (the game's
  // roof slide), hauls up over the edge and ends on the base.
  climbGrab:{src:'assets/tlezcatl-s3-climb-grab.png',frames:5,fps:20,once:true,...TZ3_NATIVE},climb:{src:'assets/tlezcatl-s3-climb.png',frames:8,fps:12,...TZ3_NATIVE},
  climbMantle:{src:'assets/tlezcatl-s3-climb-mantle.png',frames:9,fps:20,once:true,...TZ3_NATIVE},climbPunch:{src:'assets/tlezcatl-s3-climb-punch.png',frames:8,fps:24,once:true,impact:5,...TZ3_NATIVE},
  // Grab/carry/throw (256x256, the base padded to 256 tall so TZ3_NATIVE lines up; generated without any object, the game draws the
  // prop): the grab dips and scoops both claws along the street, then rears upright and raises them past the chest and face until both
  // arms are straight up overhead with the claws together; the carry strains under it and the carry-walk stomps forward with the claws held together overhead (both loops
  // closed on the grab's last frame); the throw whips both arms forward and down with swooshes on frame 1 and settles onto the base.
  // `hold`: frames 0-2 keep the prop on the street at the front claw, 3-6 follow the rising hands, then it sits on the joined claw tips.
  grab:{src:'assets/tlezcatl-s3-grab.png',frames:9,fps:22,once:true,...TZ3_NATIVE,hold:[[204,255],[228,255],[223,255],[196,186],[195,132],[153,76],[128,44],[126,14],[126,14]]},
  carry:{src:'assets/tlezcatl-s3-carry.png',frames:4,fps:6,...TZ3_NATIVE,hold:[[126,14],[123,13],[120,12],[123,13]]},
  carryWalk:{src:'assets/tlezcatl-s3-carry-walk.png',frames:8,fps:10,...TZ3_NATIVE,hold:[[126,14],[127,13],[123,11],[118,9],[114,7],[114,7],[116,9],[120,12]]},
  throw:{src:'assets/tlezcatl-s3-throw.png',frames:8,fps:18,once:true,...TZ3_NATIVE},
  // Magma Dive (256x256, the padded base): dive pitches forward into a vertical head-first plunge, claws reaching for the street and
  // tail straight up (frames 0,3,5,8 of a generation, bottom-aligned, held on the last); slamLand = frames 1-7 of a generation from that
  // plunge, then the base: he crashes in with a lava splash both ways on the first frame, belly-flops and pushes back up.
  dive:{src:'assets/tlezcatl-s3-dive.png',frames:4,fps:24,once:true,...TZ3_NATIVE},slamLand:{src:'assets/tlezcatl-s3-slam-land.png',frames:8,fps:16,once:true,...TZ3_NATIVE},
  // Eruption (256x256, the padded base, the Stage 1/2 timing): the charge curls into a spiked ball whose crystal and flame corona heats
  // from orange to white (bottom-aligned: PixelLab floated the ball 21px up); the roar whites out on its first frame (the blast), a fire
  // ring reveals him white-hot, reared up with the arms flung wide, cooling to his own colours with the spines blazing; the loop is the
  // blazing reared pose; the settle lowers onto the base as the flames die to embers.
  ultCharge:{src:'assets/tlezcatl-s3-ult-charge.png',frames:16,fps:16,once:true,...TZ3_NATIVE},
  ultRoar:{src:'assets/tlezcatl-s3-ult-roar.png',frames:8,fps:16,once:true,...TZ3_NATIVE},ultPound:{src:'assets/tlezcatl-s3-ult-pound.png',frames:4,fps:10,...TZ3_NATIVE},
  ultSettle:{src:'assets/tlezcatl-s3-ult-settle.png',frames:8,fps:16,once:true,...TZ3_NATIVE}}};
// Kaiban Stage 1 strips: the kaiban-s1 base still, a 139px-wide sprite at x=58 keyed from the transparent render with tools/key_render.py.
const KB1_NATIVE={scale:139/256,anchor:58+128*139/256};
// Kaiban Stage 1 lunging strips: generated from the same base shifted 40px left (sprite at x=18) so lunges stay inside the frame.
const KB1_LEFT={scale:139/256,anchor:18+128*139/256};
// Kaiban Stage 2 strips: the kaiban-s2 base still, a 200px-wide sprite at x=28 (idle, walk).
const KB2_NATIVE={scale:200/256,anchor:28+128*200/256};
// Kaiban Stage 2 forward-slam strips: generated from the same base shifted 24px left (sprite at x=4) so the punches stay in the frame.
const KB2_LEFT={scale:200/256,anchor:4+128*200/256};
// Kaiban Stage 3 strips: the kaiban-s3 base still, a 167x224 upright sprite at x=44 in a 256x256 frame (tall, so raised fists fit).
const KB3_NATIVE={scale:167/256,anchor:44+128*167/256};
// Kaiban Stage 3 punching strips: generated from the same base shifted 30px left (sprite at x=14) so forward punches stay in the frame.
const KB3_LEFT={scale:167/256,anchor:14+128*167/256};
// Kaiban Stage 3 heavy strips: the base shifted 20px left (sprite at x=24), room for the fists to land in front without clipping the tail.
const KB3_HEAVY={scale:167/256,anchor:24+128*167/256};
// Kaiban Stage 3 climb strips: 352x256 frames (the 256-wide PixelLab frames padded on the right) because he clings with the fists far
// out in front: the cling pose's fist tips sit at frame x=254, the wall line (the hitbox edge 24 world units out, 50px at this scale),
// so the anchor is 204 and the base pose is pasted 76px right to line up with the idle.
const KB3_CLIMB={scale:167/256,anchor:204};
// Kaiban Stage 3 lift strips (grab, carry, throw): generated from the base shrunk to 80% (134x179 at x=61, feet on the bottom row) so
// the overhead building press fits the 256px frame height.
const KB3_LIFT={scale:134/256,anchor:128};
// Kaiban Stage 3 form (upright crystal-maned juggernaut with shackled, crystal-studded fists): every move animated. Idle (breathing, fists
// and broken chains swaying, tail flicks) and walk (a swagger posed with PixelLab's skeleton animation: both fists swing through the full
// arc, alternating, opposite the legs; 11 frames at 14 fps, about the 0.8s cycle of the other walks). Frame counts, fps and impact
// frames match the Stage 1 timing the form used to borrow, so combat plays the same. 80 units wide keeps the 167x224 art about 300px
// tall at the 2.8x Stage 3 scale, a little taller than Mogurodon's Stage 3 since he stands upright.
const KAIBAN_S3:Form={width:80,anims:{idle:{src:'assets/kaiban-s3-idle.png',frames:8,fps:8,...KB3_NATIVE},walk:{src:'assets/kaiban-s3-walk.png',frames:11,fps:14,...KB3_NATIVE},
 // Light combo, skeleton-posed (tools/kaiban_s3_light_poses.py): front-fist jab with a lean, rear-fist hook swung across the body,
 // then a double-fist overhead hammer slammed down in front with the knees bending. Frame counts and fps match the other forms' combos.
 light1:{src:'assets/kaiban-s3-light1.png',frames:8,fps:24,once:true,...KB3_LEFT},light2:{src:'assets/kaiban-s3-light2.png',frames:8,fps:21,once:true,...KB3_LEFT},
 light3:{src:'assets/kaiban-s3-light3.png',frames:8,fps:20,once:true,...KB3_LEFT},
 // Heavy, skeleton-posed: both fists raised up and back overhead with the body arching (rear), a 1px power shudder of rear's last frame
 // while K is held (hold, tools/shudder_hold.py), then both fists swung over the top and crashed into the street in a deep crouch with a
 // dust burst, recovering to the base pose (slam). Rear and slam are cut from one 13-frame generation; counts and fps match the other heavies.
 heavyRear:{src:'assets/kaiban-s3-heavy-rear.png',frames:5,fps:20,once:true,...KB3_HEAVY},heavyHold:{src:'assets/kaiban-s3-heavy-hold.png',frames:4,fps:10,...KB3_HEAVY},
 heavySlam:{src:'assets/kaiban-s3-heavy-slam.png',frames:8,fps:16,once:true,...KB3_HEAVY},
 // Ranged (debris shotgun), skeleton-posed: leans and crouches deep, drives both fists into the street (rubble in the fists), hauls them
 // up and forward underhand and lets go at head height on impact frame 5 (Stage 1/2 timing), settling back. Detached rocks erased: the
 // game draws the projectiles. No crouched version until Stage 3 has a crouch.
 rangedStand:{src:'assets/kaiban-s3-ranged-stand.png',frames:8,fps:18,once:true,impact:5,...KB3_LEFT},
 // Crouched ranged: from the crouch pose shifted 30px left, stays low, rakes both fists into the ground and flicks the forearms forward
 // along the ground (impact frame 4). Generated empty-handed; the few loose rocks PixelLab drew were detached and erased.
 rangedCrouch:{src:'assets/kaiban-s3-ranged-crouch.png',frames:8,fps:20,once:true,impact:4,...KB3_LEFT},
 // Crouch: drops onto all fours with the fists on the street (224px tall to 180px), a breathing loop closed on that pose; crouchUp is
 // crouchDown reversed.
 crouch:{src:'assets/kaiban-s3-crouch.png',frames:4,fps:6,...KB3_NATIVE},crouchDown:{src:'assets/kaiban-s3-crouch-down.png',frames:5,fps:22,once:true,...KB3_NATIVE},
 crouchUp:{src:'assets/kaiban-s3-crouch-up.png',frames:5,fps:22,once:true,...KB3_NATIVE},
 // Jump: squats and springs off both feet into a tuck (rise), a tucked airborne loop from the rise's last frame, and a hard knees-bent
 // squash landing closed on the base. Bottom-aligned: physics moves him, the art only changes pose.
 jumpRise:{src:'assets/kaiban-s3-jump-rise.png',frames:9,fps:24,once:true,...KB3_NATIVE},jumpAir:{src:'assets/kaiban-s3-jump-air.png',frames:4,fps:8,...KB3_NATIVE},
 jumpLand:{src:'assets/kaiban-s3-jump-land.png',frames:5,fps:20,once:true,...KB3_NATIVE},
 // Climb (KB3_CLIMB, 352x256): the grab leaps onto the wall and eases from the base position onto the wall line; the climb alternates
 // fists and steps up the wall in place; the mantle hauls him over the edge onto the roof and closes on the base, starting 30px back
 // (the game slides him 0.3 body widths onto the roof) and easing onto the base position; the punch winds the near fist back and drives
 // it into the wall with a smear on impact frame 5. PixelLab's thin wall line and roof ledge were erased.
 climbGrab:{src:'assets/kaiban-s3-climb-grab.png',frames:5,fps:20,once:true,...KB3_CLIMB},climb:{src:'assets/kaiban-s3-climb.png',frames:8,fps:12,...KB3_CLIMB},
 climbMantle:{src:'assets/kaiban-s3-climb-mantle.png',frames:9,fps:20,once:true,...KB3_CLIMB},climbPunch:{src:'assets/kaiban-s3-climb-punch.png',frames:8,fps:24,once:true,impact:5,...KB3_CLIMB},
 // Grab/carry/throw (KB3_LIFT): the grab crouches and slides both fists under the prop at the street (hold on the street in front of the
 // near fist, frames 0-4), rises with it at chest height (5) and presses it straight up overhead (6-8). Carry strains under the overhead
 // lift; carry-walk lumbers upright with the arms locked up. Throw starts at the release: both arms whip forward and down with swing
 // arcs on frame 1 (the prop launches on the key press) and he settles on the base. `hold` points sit on top of the fists.
 grab:{src:'assets/kaiban-s3-grab.png',frames:9,fps:22,once:true,...KB3_LIFT,hold:[[204,255],[204,255],[236,255],[249,255],[236,255],[225,115],[174,11],[106,0],[107,2]]},
 carry:{src:'assets/kaiban-s3-carry.png',frames:4,fps:6,...KB3_LIFT,hold:[[107,2],[108,2],[109,2],[108,2]]},
 carryWalk:{src:'assets/kaiban-s3-carry-walk.png',frames:8,fps:10,...KB3_LIFT,hold:[[107,2],[107,0],[107,0],[107,0],[106,0],[107,0],[107,0],[107,0]]},
 throw:{src:'assets/kaiban-s3-throw.png',frames:6,fps:14,once:true,...KB3_LIFT},
 // Ultimate (Stampede). Roar, skeleton-posed (tools/kaiban_s3_charge_poses.py) and kept in strict profile: from the base he pounds the
 // near fist on his chest, throws his head back and bellows with both fists raised overhead (impact frame 5, held on 6), leans in
 // (frame 7, from a second seed) and lands on the run's first frame (8), so the charge loop picks up seamlessly. Pound: the charge loop
 // is the Gore Charge run.
 ultRoar:{src:'assets/kaiban-s3-ult-roar.png',frames:9,fps:14,once:true,impact:5,...KB3_NATIVE},ultPound:{src:'assets/kaiban-s3-run.png',frames:8,fps:16,...KB3_HEAVY},
 // Gore Charge run, skeleton-posed (tools/kaiban_s3_charge_poses.py, base shifted 20px left): he stays upright like the walk, so
 // walk/run swap without a silhouette pop. Torso pitched forward, head down so the tusks lead, long strides, fists pumping opposite
 // the legs. Bottom-aligned: the feet never leave the street line. Pound (S+J) = light3's double-fist overhead hammer. Meteor Drop:
 // dive rears up with both fists overhead and tips into a fists-first plunge (frames 0,2,4,8 of a 9-frame generation, bottom-aligned,
 // held on the last); slamLand (frames 1-8 of a generation from that pose on the ground) crashes in with a burst, squashes flat and
 // pushes back up into the stance.
 run:{src:'assets/kaiban-s3-run.png',frames:8,fps:16,...KB3_HEAVY},pound:{src:'assets/kaiban-s3-light3.png',frames:8,fps:20,once:true,...KB3_LEFT},
 dive:{src:'assets/kaiban-s3-dive.png',frames:4,fps:24,once:true,...KB3_NATIVE},slamLand:{src:'assets/kaiban-s3-slam-land.png',frames:8,fps:16,once:true,...KB3_NATIVE}}};
// Kaiban Stage 2 form, in progress: idle, walk, the heavy, the gorilla overhead-punch light combo (near-fist hammer, far-fist hammer while
// the near fist stays planted, reared double-fist smash; frame counts and fps match the Stage 1 combo), ranged scoop, grab/carry/throw, the climb set and the Stampede. `borrow`: every move not drawn yet plays the
// Stage 1 strip.
const KAIBAN_S2:Form={width:120,borrow:true,anims:{idle:{src:'assets/kaiban-s2-idle.png',frames:8,fps:8,...KB2_NATIVE},walk:{src:'assets/kaiban-s2-walk.png',frames:8,fps:10,...KB2_NATIVE},
 light1:{src:'assets/kaiban-s2-light1.png',frames:8,fps:24,once:true,...KB2_LEFT},light2:{src:'assets/kaiban-s2-light2.png',frames:8,fps:21,once:true,...KB2_LEFT},
 light3:{src:'assets/kaiban-s2-light3.png',frames:8,fps:20,once:true,...KB2_LEFT},
 // Heavy: hunches low with both fists cocked back (rear), shudders with breath puffs while K is held (hold, generated from rear's last
 // frame), then a lunging tusk uppercut with a slash arc that settles back to the base pose (slam). Rear and slam are cut from one 16-frame
 // generation off the left-shifted base (rear 0-4, slam 9-15 plus the base); frame counts and fps match the Stage 1 heavy.
 heavyRear:{src:'assets/kaiban-s2-heavy-rear.png',frames:5,fps:20,once:true,...KB2_LEFT},heavyHold:{src:'assets/kaiban-s2-heavy-hold.png',frames:4,fps:10,...KB2_LEFT},
 heavySlam:{src:'assets/kaiban-s2-heavy-slam.png',frames:8,fps:16,once:true,...KB2_LEFT},
 // Ranged (debris shotgun), gorilla-style: leans in, rises and digs both fists into the street (frame 4, rubble in the fists), heaves them
 // up and forward underhand to fling it (impact frame 5, Stage 1's timing), follows through and drops back to all fours. Loose rocks erased:
 // the game draws the projectiles.
 rangedStand:{src:'assets/kaiban-s2-ranged-stand.png',frames:8,fps:18,once:true,impact:5,...KB2_LEFT},
 // Crouched scoop from the crouch pose shifted 24px left, staying low (never taller than the standing pose): rakes both fists into the
 // street (frames 2-3), whips the forearms forward along the ground in a short underhand flick (impact frame 4, Stage 1's timing) and drops
 // back onto the knuckles, closing on the crouch. Seed 21; loose rocks erased.
 rangedCrouch:{src:'assets/kaiban-s2-ranged-crouch.png',frames:8,fps:20,once:true,impact:4,...KB2_LEFT},
 // Climb: 256x256 strips, clinging upright with the fists gripping the wall line (frame x=168, the hitbox edge 24 world units out at this
 // scale), feet braced on the wall, snout and tusks up. PixelLab braced him 37px up the wall, so the climb frames sit 21px lower (as far as
 // the lowest step allows); the grab eases into that and the 53px shift onto the wall line from the base pose. The mantle starts a further
 // 24px back (the game slides him 0.3 body widths onto the roof) and eases to 0 by its standing last frame. The punch draws the near fist
 // back off the wall and drives it in with a smear on impact frame 5. Frame counts and fps match Stage 1.
 climbGrab:{src:'assets/kaiban-s2-climb-grab.png',frames:5,fps:20,once:true,...KB2_NATIVE},climb:{src:'assets/kaiban-s2-climb.png',frames:8,fps:12,...KB2_NATIVE},
 climbMantle:{src:'assets/kaiban-s2-climb-mantle.png',frames:9,fps:20,once:true,...KB2_NATIVE},climbPunch:{src:'assets/kaiban-s2-climb-punch.png',frames:8,fps:24,once:true,impact:5,...KB2_NATIVE},
 // Grab/carry/throw, gorilla-style, 256x256 strips (the base padded to 256 tall, feet on the bottom row, so KB2_NATIVE still lines up)
 // because the overhead lift reaches the top of the frame. Grab: dips with the fists at the street (prop stays on the street in front
 // of the near fist, frames 0-3), rises onto the hind legs and presses both fists straight up overhead. Carry stands upright with the
 // fists up; carry-walk lumbers upright on the hind legs. Throw whips both arms forward and down from overhead (swing arcs on frame 1:
 // the prop launches on the key press) and drops back onto all fours, ending on the base pose. `hold` points sit on top of the fists.
 grab:{src:'assets/kaiban-s2-grab.png',frames:9,fps:22,once:true,...KB2_NATIVE,hold:[[222,255],[222,255],[222,255],[219,255],[197,151],[192,91],[120,30],[107,3],[107,3]]},
 carry:{src:'assets/kaiban-s2-carry.png',frames:4,fps:6,...KB2_NATIVE,hold:[[107,3],[107,3],[107,3],[107,3]]},
 carryWalk:{src:'assets/kaiban-s2-carry-walk.png',frames:8,fps:10,...KB2_NATIVE,hold:[[107,3],[109,3],[111,3],[112,3],[111,3],[111,3],[109,3],[108,3]]},
 throw:{src:'assets/kaiban-s2-throw.png',frames:8,fps:18,once:true,...KB2_NATIVE},
 // Ultimate (Stampede), gorilla-style. Roar: 256x256 (the base padded to 256 tall like the grab, so KB2_NATIVE lines up) because he
 // stands to full height. Rises onto the hind legs, fists to the chest, throws the head back and bellows (impact frame 5 = the bellow
 // blast, Stage 1's timing), then drops onto all four knuckles in a low head-down charge stance. 9 of a 16-frame generation (frames
 // 0-3,5,7,9-11). Pound: the charge loop, a goring gorilla gallop: head dropped to tusk level with the tusks thrust forward while both
 // arms plant on the knuckles, the body vaults over them and the hind legs swing through, lifting only for the gather (frames 2-8 of a
 // 12-frame generation that repeats with an exact 7-frame period), 7 frames at 20 fps: a quick 0.35s stride to keep pace with the
 // charge, which runs stampedeReach x stage scale.
 ultRoar:{src:'assets/kaiban-s2-ult-roar.png',frames:9,fps:14,once:true,impact:5,...KB2_NATIVE},ultPound:{src:'assets/kaiban-s2-ult-pound.png',frames:7,fps:20,...KB2_NATIVE},
 // Gore Charge: running reuses the Stampede knuckle gallop. Pound (S+J) reuses light1's overhead fist hammer.
 // Meteor Drop: dive = rear up and plunge fists-first (frames 0,1,4,8 of a 9-frame generation, bottom-aligned, held on the last);
 // slamLand = frames 1-8 of a generation from that pose on the ground to the base: fists hit, burst, push up into the stance.
 run:{src:'assets/kaiban-s2-ult-pound.png',frames:7,fps:20,...KB2_NATIVE},pound:{src:'assets/kaiban-s2-light1.png',frames:8,fps:24,once:true,...KB2_LEFT},
 dive:{src:'assets/kaiban-s2-dive.png',frames:4,fps:24,once:true,...KB2_NATIVE},slamLand:{src:'assets/kaiban-s2-slam-land.png',frames:8,fps:16,once:true,...KB2_NATIVE},
 // Jump: crouches on the knuckles and springs off all fours (rise), a tucked airborne loop from the rise's last frame (frames 1-4 of its
 // generation), and a heavy fists-first squash landing closed on the base pose. Bottom-aligned; frame counts and fps match Stage 1's jump.
 jumpRise:{src:'assets/kaiban-s2-jump-rise.png',frames:9,fps:24,once:true,...KB2_NATIVE},jumpAir:{src:'assets/kaiban-s2-jump-air.png',frames:4,fps:8,...KB2_NATIVE},
 jumpLand:{src:'assets/kaiban-s2-jump-land.png',frames:5,fps:20,once:true,...KB2_NATIVE},
 // Crouch: bends the elbows and knees and drops the chest low on all four knuckles (135px tall to 110px, seed 7), a breathing loop from
 // the last frame closed on it; crouchUp is crouchDown reversed. Frame counts and fps match Stage 1.
 crouch:{src:'assets/kaiban-s2-crouch.png',frames:4,fps:6,...KB2_NATIVE},crouchDown:{src:'assets/kaiban-s2-crouch-down.png',frames:5,fps:22,once:true,...KB2_NATIVE},
 crouchUp:{src:'assets/kaiban-s2-crouch-up.png',frames:5,fps:22,once:true,...KB2_NATIVE}}};
export const SPRITES:Record<string,Form&{stages?:Record<number,Form>}>={
 Mogurodon:{width:120,anims:{idle:{src:'assets/mogurodon-idle.png',frames:8,fps:8,...S2_NATIVE},walk:{src:'assets/mogurodon-walk.png',frames:8,fps:10,...S2_NATIVE},
  // Stage 2 (the base form): every strip generated from the native-resolution base (S2_NATIVE), 256x192 except the 256x256 climb.
  // Frame counts and fps are the timing the other forms fall back to, so they match the previous art.
  // Light combo by hit order (each form picks its own moves): Stage 2 = near-claw overhead swipe, far-claw swipe, bite.
  light1:{src:'assets/mogurodon-swipe-right.png',frames:8,fps:24,once:true,...S2_NATIVE},light2:{src:'assets/mogurodon-swipe-left.png',frames:10,fps:26,once:true,...S2_NATIVE},light3:{src:'assets/mogurodon-bite.png',frames:8,fps:20,once:true,...S2_NATIVE},
  heavyRear:{src:'assets/mogurodon-heavy-rear.png',frames:5,fps:20,once:true,...S2_NATIVE},heavyHold:{src:'assets/mogurodon-heavy-hold.png',frames:4,fps:10,...S2_NATIVE},heavySlam:{src:'assets/mogurodon-heavy-slam.png',frames:9,fps:18,once:true,...S2_NATIVE},
  // Tremor Slam (L, grounded): the heavy-slam strip at a snappier tempo; the forward shockwave launches on impact frame 2.
  rangedSlam:{src:'assets/mogurodon-heavy-slam.png',frames:9,fps:24,once:true,impact:2,...S2_NATIVE},
  rangedStand:{src:'assets/mogurodon-ranged-stand.png',frames:9,fps:20,once:true,...S2_NATIVE},rangedCrouch:{src:'assets/mogurodon-ranged-crouch.png',frames:8,fps:20,once:true,...S2_NATIVE},
  // Crouch art is drawn at full size; crouchUp is crouchDown reversed.
  crouch:{src:'assets/mogurodon-crouch.png',frames:4,fps:6,...S2_NATIVE},crouchDown:{src:'assets/mogurodon-crouch-down.png',frames:5,fps:22,once:true,...S2_NATIVE},crouchUp:{src:'assets/mogurodon-crouch-up.png',frames:5,fps:22,once:true,...S2_NATIVE},
  // Jump strips are bottom-aligned: physics moves him, the art only changes pose.
  jumpRise:{src:'assets/mogurodon-jump-rise.png',frames:9,fps:24,once:true,...S2_NATIVE},jumpAir:{src:'assets/mogurodon-jump-air.png',frames:4,fps:8,...S2_NATIVE},jumpLand:{src:'assets/mogurodon-jump-land.png',frames:5,fps:20,once:true,...S2_NATIVE},
  // Seismic Rupture (U): roar (crash on impact frame 5) then ground-pounding loop for the rest of the 2.4s Ultimate.
  ultRoar:{src:'assets/mogurodon-ult-roar.png',frames:8,fps:14,once:true,impact:5,...S2_NATIVE},ultPound:{src:'assets/mogurodon-ult-pound.png',frames:8,fps:16,...S2_NATIVE},
  // Climb (W): 256x256 strips, body vertical with the gripping claws on the wall line (frame x=167, the hitbox edge).
  climbGrab:{src:'assets/mogurodon-climb-grab.png',frames:5,fps:20,once:true,...S2_NATIVE},climb:{src:'assets/mogurodon-climb.png',frames:8,fps:12,...S2_NATIVE},climbMantle:{src:'assets/mogurodon-climb-mantle.png',frames:9,fps:20,once:true,...S2_NATIVE},
  // Light attack while clinging: the near arm lets go, winds back across the chest and punches into the wall (impact = fist out).
  climbPunch:{src:'assets/mogurodon-climb-punch.png',frames:8,fps:24,once:true,impact:4,...S2_NATIVE},
  // Grab/throw (H): grab dips to scoop the prop off the street and rears up with it overhead; carry/carryWalk hold it there on the
  // hind legs; throw starts at the release (the prop launches on the key press) and drops back onto all fours.
  grab:{src:'assets/mogurodon-grab.png',frames:9,fps:22,once:true,...S2_NATIVE,hold:[[201,191],[213,191],[230,191],[230,191],[230,191],[226,191],[219,152],[221,90],[144,21]]},
  carry:{src:'assets/mogurodon-carry.png',frames:4,fps:6,...S2_NATIVE,hold:[[144,21],[148,24],[152,25],[148,23]]},
  carryWalk:{src:'assets/mogurodon-carry-walk.png',frames:8,fps:10,...S2_NATIVE,hold:[[144,21],[146,20],[150,20],[151,21],[152,23],[150,23],[148,22],[146,22]]},
  throw:{src:'assets/mogurodon-throw.png',frames:8,fps:18,once:true,...S2_NATIVE},
  // Slam cannonball (see stages[1] for how dive/slamLand are cut and played).
  run:{src:'assets/mogurodon-run.png',frames:8,fps:15,...S2_NATIVE},
  dive:{src:'assets/mogurodon-dive.png',frames:3,fps:28,once:true,...S2_NATIVE,pivot:[134.6,113.7],spinFrom:2},
  slamLand:{src:'assets/mogurodon-slam-land.png',frames:8,fps:16,once:true,...S2_NATIVE}},
  stages:{1:{width:120,anims:{
   // Stage 1 form: every strip generated from the native-resolution base (S1_NATIVE), 256x192 except the 256x256 climb. Frame counts,
   // fps and impact frames match the previous art, so combat timing is unchanged.
   idle:{src:'assets/mogurodon-s1-idle.png',frames:8,fps:8,...S1_NATIVE},walk:{src:'assets/mogurodon-s1-walk.png',frames:8,fps:10,...S1_NATIVE},
   jumpRise:{src:'assets/mogurodon-s1-jump-rise.png',frames:9,fps:24,once:true,...S1_NATIVE},jumpAir:{src:'assets/mogurodon-s1-jump-air.png',frames:4,fps:8,...S1_NATIVE},jumpLand:{src:'assets/mogurodon-s1-jump-land.png',frames:5,fps:20,once:true,...S1_NATIVE},
   // Light combo: near (left) paw swipe, far (right) paw swipe, lunging bite. fps chosen so each hit lasts as long as Stage 2's.
   light1:{src:'assets/mogurodon-s1-light1.png',frames:8,fps:24,once:true,...S1_NATIVE},light2:{src:'assets/mogurodon-s1-light2.png',frames:8,fps:21,once:true,...S1_NATIVE},light3:{src:'assets/mogurodon-s1-light3.png',frames:8,fps:20,once:true,...S1_NATIVE},
   // Heavy: rear onto the hind legs, hold (straining loop) while charging, slam both paws down on release. Rear and slam are cut
   // from one generated strip, so the slam starts at the crash.
   heavyRear:{src:'assets/mogurodon-s1-heavy-rear.png',frames:5,fps:20,once:true,...S1_NATIVE},heavyHold:{src:'assets/mogurodon-s1-heavy-hold.png',frames:4,fps:10,...S1_NATIVE},
   heavySlam:{src:'assets/mogurodon-s1-heavy-slam.png',frames:8,fps:16,once:true,...S1_NATIVE},
   // Ranged: no tail at Stage 1. Head down, back arched like a hissing cat, quills bristling; the projectile spawn is unchanged.
   rangedSlam:{src:'assets/mogurodon-s1-heavy-slam.png',frames:8,fps:22,once:true,impact:1,...S1_NATIVE},
   rangedStand:{src:'assets/mogurodon-s1-ranged-stand.png',frames:8,fps:18,once:true,...S1_NATIVE},rangedCrouch:{src:'assets/mogurodon-s1-ranged-crouch.png',frames:8,fps:20,once:true,...S1_NATIVE},
   // Crouch: flat stalking crouch; crouchUp is crouchDown reversed.
   crouch:{src:'assets/mogurodon-s1-crouch.png',frames:4,fps:6,...S1_NATIVE},crouchDown:{src:'assets/mogurodon-s1-crouch-down.png',frames:5,fps:22,once:true,...S1_NATIVE},crouchUp:{src:'assets/mogurodon-s1-crouch-up.png',frames:5,fps:22,once:true,...S1_NATIVE},
   // Climb: 256x256 strips, body upright with the gripping paws on the wall line (frame x=158, the hitbox edge). The mantle starts
   // 18px further back, easing to 0, to cancel the game sliding the hitbox onto the roof.
   climbGrab:{src:'assets/mogurodon-s1-climb-grab.png',frames:5,fps:20,once:true,...S1_NATIVE},climb:{src:'assets/mogurodon-s1-climb.png',frames:8,fps:12,...S1_NATIVE},
   climbMantle:{src:'assets/mogurodon-s1-climb-mantle.png',frames:9,fps:20,once:true,...S1_NATIVE},climbPunch:{src:'assets/mogurodon-s1-climb-punch.png',frames:8,fps:24,once:true,impact:4,...S1_NATIVE},
   // Seismic Rupture: rear up and howl, crash down in a shockwave (impact frame 5 = 0.357s, same first-fissure timing as Stage 2),
   // then a two-paw ground-pounding loop for the rest of the 2.4s Ultimate.
   ultRoar:{src:'assets/mogurodon-s1-ult-roar.png',frames:9,fps:14,once:true,impact:5,...S1_NATIVE},ultPound:{src:'assets/mogurodon-s1-ult-pound.png',frames:8,fps:16,...S1_NATIVE},
   grab:{src:'assets/mogurodon-s1-grab.png',frames:9,fps:22,once:true,...S1_NATIVE,hold:[[171,191],[177,191],[205,191],[205,191],[205,191],[201,184],[180,128],[183,92],[128,39]]},
   carry:{src:'assets/mogurodon-s1-carry.png',frames:4,fps:6,...S1_NATIVE,hold:[[128,39],[128,41],[129,43],[128,41]]},
   carryWalk:{src:'assets/mogurodon-s1-carry-walk.png',frames:8,fps:10,...S1_NATIVE,hold:[[128,39],[131,35],[134,35],[137,38],[134,39],[133,35],[129,35],[127,37]]},
   throw:{src:'assets/mogurodon-s1-throw.png',frames:8,fps:18,once:true,...S1_NATIVE},
   // Slam: the dive tucks from the airborne gallop into a quills-out spike ball (frames 0-2, bottom-aligned) and holds it; the game
   // rolls the ball forward about `pivot` (its centre) from `spinFrom`. slamLand starts at impact: squash flat in a dust ring,
   // rebound, burst out of the ball and settle on the base pose (frames 1-8 of a 9-frame generation ending on the base).
   // Run (Shift / double-tap): a bounding gallop loop from the base pose back to it; the two airborne frames are left lifted so it bounces.
   run:{src:'assets/mogurodon-s1-run.png',frames:8,fps:15,...S1_NATIVE},
   dive:{src:'assets/mogurodon-s1-dive.png',frames:3,fps:28,once:true,...S1_NATIVE,pivot:[128.5,109],spinFrom:2},
   slamLand:{src:'assets/mogurodon-s1-slam-land.png',frames:8,fps:16,once:true,...S1_NATIVE}}},
  // Stage 3 form: every strip generated from the native-resolution base (S3_NATIVE); frame counts, fps and impact frames match the
  // previous art so combat timing is unchanged. Climb strips are 256x256 with the gripping claws on the wall line (frame x=162).
  // Light combo: leading-arm strike, chest-arm swipe (the other arm), lunge-bite.
  3:{width:120,anims:{idle:{src:'assets/mogurodon-s3-idle.png',frames:8,fps:8,...S3_NATIVE},walk:{src:'assets/mogurodon-s3-walk.png',frames:8,fps:10,...S3_NATIVE},
   light1:{src:'assets/mogurodon-s3-light1.png',frames:8,fps:24,once:true,...S3_NATIVE},light2:{src:'assets/mogurodon-s3-light2.png',frames:8,fps:21,once:true,...S3_NATIVE},light3:{src:'assets/mogurodon-s3-light3.png',frames:8,fps:20,once:true,...S3_NATIVE},
   heavyRear:{src:'assets/mogurodon-s3-heavy-rear.png',frames:5,fps:20,once:true,...S3_NATIVE},heavyHold:{src:'assets/mogurodon-s3-heavy-hold.png',frames:4,fps:10,...S3_NATIVE},
   heavySlam:{src:'assets/mogurodon-s3-heavy-slam.png',frames:8,fps:16,once:true,...S3_NATIVE},
   jumpRise:{src:'assets/mogurodon-s3-jump-rise.png',frames:9,fps:24,once:true,...S3_NATIVE},jumpAir:{src:'assets/mogurodon-s3-jump-air.png',frames:4,fps:8,...S3_NATIVE},jumpLand:{src:'assets/mogurodon-s3-jump-land.png',frames:5,fps:20,once:true,...S3_NATIVE},
   rangedSlam:{src:'assets/mogurodon-s3-heavy-slam.png',frames:8,fps:22,once:true,impact:1,...S3_NATIVE},
   rangedStand:{src:'assets/mogurodon-s3-ranged-stand.png',frames:8,fps:18,once:true,...S3_NATIVE},rangedCrouch:{src:'assets/mogurodon-s3-ranged-crouch.png',frames:8,fps:18,once:true,...S3_NATIVE},
   crouch:{src:'assets/mogurodon-s3-crouch.png',frames:4,fps:6,...S3_NATIVE},crouchDown:{src:'assets/mogurodon-s3-crouch-down.png',frames:5,fps:22,once:true,...S3_NATIVE},crouchUp:{src:'assets/mogurodon-s3-crouch-up.png',frames:5,fps:22,once:true,...S3_NATIVE},
   climbGrab:{src:'assets/mogurodon-s3-climb-grab.png',frames:5,fps:20,once:true,...S3_NATIVE},climb:{src:'assets/mogurodon-s3-climb.png',frames:8,fps:12,...S3_NATIVE},
   climbMantle:{src:'assets/mogurodon-s3-climb-mantle.png',frames:9,fps:20,once:true,...S3_NATIVE},climbPunch:{src:'assets/mogurodon-s3-climb-punch.png',frames:8,fps:24,once:true,impact:5,...S3_NATIVE},
   ultRoar:{src:'assets/mogurodon-s3-ult-roar.png',frames:8,fps:14,once:true,impact:5,...S3_NATIVE},ultPound:{src:'assets/mogurodon-s3-ult-pound.png',frames:16,fps:30,...S3_NATIVE},
   grab:{src:'assets/mogurodon-s3-grab.png',frames:9,fps:22,once:true,...S3_NATIVE,hold:[[195,191],[206,191],[219,191],[217,191],[215,191],[211,191],[202,150],[196,100],[134,25]]},
   carry:{src:'assets/mogurodon-s3-carry.png',frames:4,fps:6,...S3_NATIVE,hold:[[134,25],[134,24],[134,23],[134,24]]},
   carryWalk:{src:'assets/mogurodon-s3-carry-walk.png',frames:8,fps:10,...S3_NATIVE,hold:[[134,25],[140,24],[149,24],[158,24],[162,24],[157,24],[150,24],[140,24]]},
   throw:{src:'assets/mogurodon-s3-throw.png',frames:8,fps:18,once:true,...S3_NATIVE},
   // Slam cannonball: a crystal-studded spike ball.
   run:{src:'assets/mogurodon-s3-run.png',frames:8,fps:15,...S3_NATIVE},
   dive:{src:'assets/mogurodon-s3-dive.png',frames:3,fps:28,once:true,...S3_NATIVE,pivot:[126.8,104.9],spinFrom:2},
   slamLand:{src:'assets/mogurodon-s3-slam-land.png',frames:8,fps:16,once:true,...S3_NATIVE}}}}},
 // Kaiban (woolly boar juggernaut): every Stage 1 strip is done; only the Stage 1 form exists, so it is the base form and every stage draws it until Stage 2/3 are
 // generated. Same 120-unit width as Mogurodon Stage 1, so the hitbox is unchanged. The walk is a 12-frame boar gallop at 15 fps
 // (same 0.8s cycle as the other walks); the eye on its pitched stretch frames 6-9 was placed by hand from the tusk root.
 Kaiban:{width:120,anims:{idle:{src:'assets/kaiban-s1-idle.png',frames:8,fps:8,...KB1_NATIVE},walk:{src:'assets/kaiban-s1-walk.png',frames:12,fps:15,...KB1_NATIVE},
  // Light combo: tusk hook (dip, then whip the tusks up), headbutt (lurching forward), low lunging gore with a head toss at the end
  // (stays on all fours so it reads apart from the heavy). Generated from the left-shifted base; eye placed from the snout position.
  light1:{src:'assets/kaiban-s1-light1.png',frames:8,fps:24,once:true,...KB1_LEFT},light2:{src:'assets/kaiban-s1-light2.png',frames:8,fps:21,once:true,...KB1_LEFT},
  light3:{src:'assets/kaiban-s1-light3.png',frames:8,fps:20,once:true,...KB1_LEFT},
  // Heavy: head lowers and braces (rear), shudders with power while K is held (hold, generated from rear's last frame), then gores up
  // and forward with the tusks (slam, starting on the jab with its slash arc). Rear and slam are cut from one 16-frame generation
  // (rear 0-4, slam 6-9,11,13-15); timing matches Mogurodon's heavy. The reared-back strike frames tip the head up, so they have no eye.
  heavyRear:{src:'assets/kaiban-s1-heavy-rear.png',frames:5,fps:20,once:true,...KB1_NATIVE},heavyHold:{src:'assets/kaiban-s1-heavy-hold.png',frames:4,fps:10,...KB1_NATIVE},
  heavySlam:{src:'assets/kaiban-s1-heavy-slam.png',frames:8,fps:16,once:true,...KB1_NATIVE},
  // Jump: crouch-and-spring rise (pushes off the hind legs), a paddling airborne loop from its last frame, and a heavy squash landing
  // into the base pose. Bottom-aligned: physics moves him, the art only changes pose. Frame counts and fps match Mogurodon's jump.
  jumpRise:{src:'assets/kaiban-s1-jump-rise.png',frames:9,fps:24,once:true,...KB1_NATIVE},jumpAir:{src:'assets/kaiban-s1-jump-air.png',frames:4,fps:8,...KB1_NATIVE},
  jumpLand:{src:'assets/kaiban-s1-jump-land.png',frames:5,fps:20,once:true,...KB1_NATIVE},
  // Climb: 256x256 strips, reared upright with the front hooves on the wall line (frame x=155, the hitbox edge 24 world units out).
  // PixelLab's wall post on the grab was erased by matching its per-column colour; the grab eases 41px back onto the wall line over
  // its first frames. The mantle starts 17px further back (the game slides him 0.3 body widths onto the roof) and eases to 0 by its
  // standing last frame. The punch's hoof drives into the wall on impact frame 5. Upright frames tip the snout up, so they have no eye.
  climbGrab:{src:'assets/kaiban-s1-climb-grab.png',frames:5,fps:20,once:true,...KB1_NATIVE},climb:{src:'assets/kaiban-s1-climb.png',frames:8,fps:12,...KB1_NATIVE},
  climbMantle:{src:'assets/kaiban-s1-climb-mantle.png',frames:9,fps:20,once:true,...KB1_NATIVE},climbPunch:{src:'assets/kaiban-s1-climb-punch.png',frames:8,fps:24,once:true,impact:5,...KB1_NATIVE},
  // Grab/carry/throw: scoops with the tusks and heaves the prop up onto them, carries it there on all fours with the head held high,
  // and throws with a forward head-fling (slash arc on frame 1: the prop launches on the key press). `hold` points sit on the tusk tops;
  // during the scoop (grab 0-4) the prop stays on the street under the tusk tips. Head-high frames have no eye.
  grab:{src:'assets/kaiban-s1-grab.png',frames:9,fps:22,once:true,...KB1_NATIVE,hold:[[186,191],[188,191],[184,191],[180,191],[176,191],[174,178],[192,121],[180,78],[177,75]]},
  carry:{src:'assets/kaiban-s1-carry.png',frames:4,fps:6,...KB1_NATIVE,hold:[[177,75],[177,75],[177,75],[177,75]]},
  carryWalk:{src:'assets/kaiban-s1-carry-walk.png',frames:8,fps:10,...KB1_NATIVE,hold:[[177,75],[177,74],[177,73],[177,74],[177,74],[177,75],[177,74],[177,74]]},
  throw:{src:'assets/kaiban-s1-throw.png',frames:8,fps:18,once:true,...KB1_NATIVE},
  // Ultimate (Stampede art; the gameplay is still the shared Seismic Rupture until M5): a bellow with the head thrown back (9 of a
  // 16-frame generation, frames 0-5,11,13,15, so the bellow peaks on impact frame 5 = 0.357s, Mogurodon's timing) ending head-down in a
  // charge stance, then a head-down battering-ram gallop for the rest of the 2.4s Ultimate: one long flat bounding stride (frames 2-9 of
  // a 12-frame generation; the near-still ends were dropped so the loop doesn't stutter) with the head held low the whole way.
  ultRoar:{src:'assets/kaiban-s1-ult-roar.png',frames:9,fps:14,once:true,impact:5,...KB1_NATIVE},ultPound:{src:'assets/kaiban-s1-ult-pound.png',frames:8,fps:16,...KB1_NATIVE},
  // Gore Charge run = the Stampede head-down charge; Pound = the rear-and-stomp heavy slam. Meteor Drop: dive tips nose-down into
  // a tusks-first plunge (frames 0,2,4,8, bottom-aligned); slamLand rams the tusks in, cracks a crater and heaves back out.
  run:{src:'assets/kaiban-s1-ult-pound.png',frames:8,fps:16,...KB1_NATIVE},pound:{src:'assets/kaiban-s1-heavy-slam.png',frames:8,fps:16,once:true,...KB1_NATIVE},
  dive:{src:'assets/kaiban-s1-dive.png',frames:4,fps:24,once:true,...KB1_NATIVE},slamLand:{src:'assets/kaiban-s1-slam-land.png',frames:8,fps:16,once:true,...KB1_NATIVE},
  // Ranged (debris shotgun): plows both tusks down and forward into the street (frames 1-4, dirt clod at the tusks), then wrenches the
  // head up so the tusks fling the debris up and forward (impact frame 5, with the dirt crescent), and settles. Loose dirt erased: the
  // game draws the projectiles. The upswing frames tip the head up, so they have no eye.
  rangedStand:{src:'assets/kaiban-s1-ranged-stand.png',frames:8,fps:18,once:true,impact:5,...KB1_NATIVE},
  // Crouched scoop from the crouch pose: tusks into the ground, head wrenches up and forward (impact frame 4), back half stays still.
  rangedCrouch:{src:'assets/kaiban-s1-ranged-crouch.png',frames:8,fps:20,once:true,impact:4,...KB1_NATIVE},
  // Crouch: flattens low with the belly near the ground (95px tall to 75px), breathing loop from the last frame; crouchUp is crouchDown
  // reversed.
  crouch:{src:'assets/kaiban-s1-crouch.png',frames:4,fps:6,...KB1_NATIVE},crouchDown:{src:'assets/kaiban-s1-crouch-down.png',frames:5,fps:22,once:true,...KB1_NATIVE},
  crouchUp:{src:'assets/kaiban-s1-crouch-up.png',frames:5,fps:22,once:true,...KB1_NATIVE}},
  stages:{2:KAIBAN_S2,3:KAIBAN_S3}},
 // Tlézcatl (low-slung volcanic salamander, lava-striped hide and a flame-spine crest): the Stage 1 form is the base form;
 // Stage 2 has its own complete set in TLEZCATL_S2 and Stage 3 is TLEZCATL_S3. The render keys to a 128x59 sprite at x=64
 // (TZ1_NATIVE); same 120-unit width as the others.
 'Tlézcatl':{width:120,anims:{idle:{src:'assets/tlezcatl-s1-idle.png',frames:8,fps:8,...TZ1_NATIVE},walk:{src:'assets/tlezcatl-s1-walk.png',frames:8,fps:10,...TZ1_NATIVE},
  // Run (Shift / double-tap): a low bounding sprint loop closed on the base, body stretched long, lifting clear on frame 4, dust off the claws.
  run:{src:'assets/tlezcatl-s1-run.png',frames:8,fps:15,...TZ1_NATIVE},
  // Light combo: near-claw forward rake (slash arc in front of the snout), snapping lunge bite (head and shoulders shoot forward low),
  // scorpion tail whip (the tail curls up over the back and cracks down in front of the snout with a spark on frame 4). Frame counts
  // and fps match the other forms' combos, so combat timing is unchanged; each strip ends on the left-shifted base pose.
  light1:{src:'assets/tlezcatl-s1-light1.png',frames:8,fps:24,once:true,...TZ1_LEFT},light2:{src:'assets/tlezcatl-s1-light2.png',frames:8,fps:21,once:true,...TZ1_LEFT},
  light3:{src:'assets/tlezcatl-s1-light3.png',frames:8,fps:20,once:true,...TZ1_LEFT},
  // Heavy: rears up onto the hind legs and tail with the claws raised (rear), the flame crest glows and bursts into fire and back while
  // K is held (hold, generated from the peak pose and played 0,2,3,2 so it pulses), then crashes chest and claws into the street in a
  // lava burst and settles (slam, starting on the crash so it lands on release). Rear and slam are cut from one 16-frame generation
  // (rear 0-4, slam 8-15); timing matches the other forms' heavies.
  heavyRear:{src:'assets/tlezcatl-s1-heavy-rear.png',frames:5,fps:20,once:true,...TZ1_LEFT},heavyHold:{src:'assets/tlezcatl-s1-heavy-hold.png',frames:4,fps:10,...TZ1_LEFT},
  heavySlam:{src:'assets/tlezcatl-s1-heavy-slam.png',frames:8,fps:16,once:true,...TZ1_LEFT},
  // Eruption (U). Charge: `tlezcatl-s1-ult-charge`, 16 frames at 16 fps = the 1s eruptCharge, played once: he curls into a tight
  // ball, crest spines flaring out like a pinwheel, and molten light leaks through his stripes and spines, orange to yellow-white
  // (the game shudders him and adds a soft glow). Roar: `tlezcatl-s1-ult-roar`, 8 frames at 16 fps generated from the last charge
  // frame: the ball bursts in a starburst and fireball (drawn into the strip, under the game's own fireball) and he is revealed
  // reared up on his hind legs and tail, claws flung wide, jaws gaping, crest blazing. No impact frame, so the explosion goes off
  // on its first frame, the instant the ball bursts. Loop: `tlezcatl-s1-ult-pound`, the roar's last four frames (the pose holds
  // while the crest flame pulses orange to white-hot and back), while the fireball fades and the fallout lands.
  // Settle: `tlezcatl-s1-ult-settle`, 8 frames at 16 fps over the Ultimate's last 0.5s, ending on the base pose: he drops back
  // onto all fours, the flames left on his back dying into embers and the white-hot stripes cooling back to orange.
  ultCharge:{src:'assets/tlezcatl-s1-ult-charge.png',frames:16,fps:16,once:true,...TZ1_NATIVE},
  ultRoar:{src:'assets/tlezcatl-s1-ult-roar.png',frames:8,fps:16,once:true,...TZ1_NATIVE},ultPound:{src:'assets/tlezcatl-s1-ult-pound.png',frames:4,fps:10,...TZ1_NATIVE},
  ultSettle:{src:'assets/tlezcatl-s1-ult-settle.png',frames:8,fps:16,once:true,...TZ1_NATIVE},
  // Pound keeps the heavy slam it fell back to before ultPound existed.
  pound:{src:'assets/tlezcatl-s1-heavy-slam.png',frames:8,fps:16,once:true,...TZ1_LEFT},
  // Flame Jet (the game draws the fire from `mouth`): jetStart inhales, draws the head back and thrusts it forward with the jaws gaping;
  // jetAim holds that pose with the head aimed from -20 to 35 degrees (frame picked by the jet's angle, never played); jetEnd snaps
  // the jaws shut and settles onto the base pose.
  jetStart:{src:'assets/tlezcatl-s1-jet-start.png',frames:5,fps:22,once:true,...TZ1_LEFT,mouth:[155,172]},
  jetAim:{src:'assets/tlezcatl-s1-jet-aim.png',frames:5,fps:10,once:true,...TZ1_LEFT,angles:[-20,0,10,22,35],mouth:[[155,176],[155,172],[154,165],[151,157],[149,150]]},
  jetEnd:{src:'assets/tlezcatl-s1-jet-end.png',frames:4,fps:16,once:true,...TZ1_LEFT},
  // Crouch: splays the legs and presses belly and chin flat to the street with the crest laid back (59px tall to 37px, about the
  // crouch hitbox), a slow breathing loop lying flat, and crouchUp = crouchDown reversed. Timing matches the other forms.
  crouchDown:{src:'assets/tlezcatl-s1-crouch-down.png',frames:5,fps:22,once:true,...TZ1_NATIVE},crouch:{src:'assets/tlezcatl-s1-crouch.png',frames:4,fps:6,...TZ1_NATIVE},
  crouchUp:{src:'assets/tlezcatl-s1-crouch-up.png',frames:5,fps:22,once:true,...TZ1_NATIVE},
  // Jump: presses low and coils the tail, then springs off all four legs into a level, legs-tucked leap (rise); the air loop sways the
  // tail out and back from the rise's last pose (frames 0,1,2,1 of its generation); the landing reaches down with the tail flung up,
  // squashes flat on all fours and closes on the base. Bottom-aligned: physics moves him, the art only changes pose. Timing matches
  // the other forms' jumps.
  jumpRise:{src:'assets/tlezcatl-s1-jump-rise.png',frames:9,fps:24,once:true,...TZ1_NATIVE},jumpAir:{src:'assets/tlezcatl-s1-jump-air.png',frames:4,fps:8,...TZ1_NATIVE},
  jumpLand:{src:'assets/tlezcatl-s1-jump-land.png',frames:5,fps:20,once:true,...TZ1_NATIVE},
  // Climb: 256x256 strips, clinging to the wall like a gecko (body vertical, belly to the wall, head up, tail hanging) with the gripping
  // claws on the wall line at frame x=154 (the hitbox edge 24 world units out) and the tail tip on the bottom row. The grab leaps from
  // the base pose and eases 46px onto the wall line, every frame bottom-aligned; the climb loop is hand over hand; the punch draws the
  // upper claw back and slams it into the wall with a flash on impact frame 5; the mantle starts 15px further back (the game's roof
  // slide) and eases into the base pose. PixelLab drew no wall this time. Timing matches the other forms.
  climbGrab:{src:'assets/tlezcatl-s1-climb-grab.png',frames:5,fps:20,once:true,...TZ1_NATIVE},climb:{src:'assets/tlezcatl-s1-climb.png',frames:8,fps:12,...TZ1_NATIVE},
  climbMantle:{src:'assets/tlezcatl-s1-climb-mantle.png',frames:9,fps:20,once:true,...TZ1_NATIVE},climbPunch:{src:'assets/tlezcatl-s1-climb-punch.png',frames:8,fps:24,once:true,impact:5,...TZ1_NATIVE},
  // Magma Dive: dive tips nose-down off the base pose into a vertical head-first plunge, claws reaching down and tail straight up
  // (frames 0-3 of a 9-frame generation, bottom-aligned, held on the last); slamLand = frames 1-8 of a generation from that plunge on
  // the street to the base pose: the snout drives in with a lava burst both sides, he slams flat on his belly and pushes back up.
  dive:{src:'assets/tlezcatl-s1-dive.png',frames:4,fps:24,once:true,...TZ1_NATIVE},slamLand:{src:'assets/tlezcatl-s1-slam-land.png',frames:8,fps:16,once:true,...TZ1_NATIVE},
  // Grab/carry/throw (TZ1_NATIVE): the grab dips the snout and scoops both front claws under the prop at the street (hold on the street
  // in front of the claws, frames 0-3), then rears up onto the hind legs and tail with both claws pressed overhead; carry strains upright
  // with the claws locked up and carry-walk waddles upright the same way (head thrown back, so no eye). `hold` points sit on the claw
  // tips. Throw starts at the release: both claws whip forward and down with swing arcs on frame 1 (the prop launches on the key press),
  // and he drops back onto all fours, ending on the base pose.
  grab:{src:'assets/tlezcatl-s1-grab.png',frames:9,fps:22,once:true,...TZ1_NATIVE,hold:[[192,191],[194,191],[200,191],[190,191],[176,151],[150,112],[131,90],[125,84],[125,84]]},
  carry:{src:'assets/tlezcatl-s1-carry.png',frames:4,fps:6,...TZ1_NATIVE,hold:[[125,84],[126,86],[127,87],[126,86]]},
  carryWalk:{src:'assets/tlezcatl-s1-carry-walk.png',frames:8,fps:10,...TZ1_NATIVE,hold:[[125,84],[125,86],[125,87],[125,88],[125,87],[125,87],[125,86],[125,86]]},
  throw:{src:'assets/tlezcatl-s1-throw.png',frames:8,fps:18,once:true,...TZ1_NATIVE}},
  stages:{2:TLEZCATL_S2,3:TLEZCATL_S3}},
 // Belial (low-slung striped reptile, umber blade spines, green acid gland and drool): as with Mogurodon the Stage 2 form is the base
 // form; Stage 1 (BELIAL_S1) and Stage 3 (BELIAL_S3) have their own complete sets. Keys to 216x79 at x=20 (BL2_NATIVE).
 Belial:{width:120,anims:{idle:{src:'assets/belial-s2-idle.png',frames:8,fps:8,...BL2_NATIVE},walk:{src:'assets/belial-s2-walk.png',frames:16,fps:15,...BL2_NATIVE},
  // Run (Shift / double-tap): a low bounding gallop, the body gathering and stretching with a short flight phase on frames 4-5 and dust
  // kicked back, tail streaming straight behind. Starts on the base and loops back to it.
  run:{src:'assets/belial-s2-run.png',frames:8,fps:15,...BL2_NATIVE},
  // Jump: crouches and coils the tail up over his back, then springs off all four legs into a level, legs-tucked leap (rise); the air
  // loop is frames 0,1,2,1 of a generation from the rise's last pose; the landing reaches the legs down with the tail flung up,
  // squashes low and closes on the base. Bottom-aligned: physics moves him, the art only changes pose. Timing matches the other forms.
  jumpRise:{src:'assets/belial-s2-jump-rise.png',frames:9,fps:24,once:true,...BL2_NATIVE},jumpAir:{src:'assets/belial-s2-jump-air.png',frames:4,fps:8,...BL2_NATIVE},
  jumpLand:{src:'assets/belial-s2-jump-land.png',frames:5,fps:20,once:true,...BL2_NATIVE},
  // Crouch: splays the legs and presses belly and chin flat to the street with the spines laid back and the tail flat (79px tall to
  // about 54), a slow breathing loop lying flat, and crouchUp = crouchDown reversed. Timing matches the other forms.
  crouchDown:{src:'assets/belial-s2-crouch-down.png',frames:5,fps:22,once:true,...BL2_NATIVE},crouch:{src:'assets/belial-s2-crouch.png',frames:4,fps:6,...BL2_NATIVE},
  crouchUp:{src:'assets/belial-s2-crouch-up.png',frames:5,fps:22,once:true,...BL2_NATIVE},
  // Light combo: forward claw swipe (the near claw cocks up by the head and rakes down in front of the chest, slash on frames 4-5),
  // backhand rake (the far claw shoots out past the snout and hooks back down, crescent on frames 4-5), lunging bite (head thrust
  // forward with the jaws gaping, snapping shut in a puff of acid on frame 4). Shared frame counts and fps; each strip starts on the
  // left-shifted base pose and returns to it.
  light1:{src:'assets/belial-s2-light1.png',frames:8,fps:24,once:true,...BL2_LEFT},light2:{src:'assets/belial-s2-light2.png',frames:8,fps:21,once:true,...BL2_LEFT},
  light3:{src:'assets/belial-s2-light3.png',frames:8,fps:20,once:true,...BL2_LEFT},
  // Heavy, a scorpion tail strike (256 tall so the coiled tail and the slash clear the frame; strips draw bottom-anchored): plants
  // and lifts the bladed tail up into a high curl over the back, tip poised above the head (rear), the curl quivers while K is held
  // (hold), then on release the tail snaps straight up, sweeps a huge arc over the head and slashes down in front of the snout into
  // a dust burst (frame 2), dragging back behind him as he settles (slam). Stage timing.
  heavyRear:{src:'assets/belial-s2-heavy-rear.png',frames:5,fps:20,once:true,...BL2_LEFT},heavyHold:{src:'assets/belial-s2-heavy-hold.png',frames:4,fps:10,...BL2_LEFT},
  heavySlam:{src:'assets/belial-s2-heavy-slam.png',frames:8,fps:16,once:true,...BL2_LEFT},
  // Acid Vomit (the game draws the arcing stream from `mouth`; mechanic not wired yet): vomitStart swells the neck gland, heaves, pulls
  // the head back and lurches forward with the jaws thrown wide; vomitAim holds that gape with the head at each of `angles` (down-tucked
  // to neck raised; set from the head-and-neck pose, since the mouth opening itself stays near level as the neck rises), `mouth` at
  // the midpoint of the jaw tips per frame; vomitEnd gags, snaps the jaws shut on a drooling gob and settles onto the shifted base.
  vomitStart:{src:'assets/belial-s2-vomit-start.png',frames:5,fps:20,once:true,...BL2_LEFT,mouth:[235,151]},
  vomitAim:{src:'assets/belial-s2-vomit-aim.png',frames:7,fps:10,once:true,...BL2_LEFT,angles:[-25,-12,0,8,18,32,45],
   mouth:[[230,170],[235,160],[235,151],[236,146],[234,138],[229,122],[221,111]]},
  vomitEnd:{src:'assets/belial-s2-vomit-end.png',frames:4,fps:16,once:true,...BL2_LEFT},
  // Acid Deluge (U), 256x256 frames (the base padded to 256 tall, so BL2_NATIVE lines up) for the rear-up. Charge:
  // `belial-s2-ult-charge`, 13 frames at 20 fps = the 0.65s delugeCharge, played once: the neck gland balloons up huge, he plants
  // all four legs and heaves, acid dribbling from the jaws (the game shudders him). Roar: `belial-s2-ult-roar`, 9 frames at 18 fps
  // from the last charge frame (seed 7): he rears straight up onto his hind legs and tail and throws his jaws open at the sky, the
  // gland starting to squeeze; the geyser fires on impact frame 4, the first frame fully reared. Loop: `belial-s2-ult-pound`, a
  // 4-frame hold closed on the roar's last frame, throat and gland pumping. `mouth` is the gape (the centre of the red mouth
  // interior, nudged up to the jaw line), the same on every reared frame; frames 0-3 are rough snout positions, unused since the
  // geyser isn't up yet. Settle: `belial-s2-ult-settle`, frames 2-7 of a roll from
  // the reared pose to the base (the first two held still) plus the exact base, 7 frames at 14 fps over the Ultimate's last 0.5s:
  // he snaps the jaws shut and drops forward onto all fours with the gland spent.
  ultCharge:{src:'assets/belial-s2-ult-charge.png',frames:13,fps:20,once:true,...BL2_NATIVE},
  ultRoar:{src:'assets/belial-s2-ult-roar.png',frames:9,fps:18,once:true,impact:4,...BL2_NATIVE,
   mouth:[[236,152],[238,150],[214,128],[196,100],[137,100],[135,100],[135,100],[135,100],[135,100]]},
  ultPound:{src:'assets/belial-s2-ult-pound.png',frames:4,fps:10,...BL2_NATIVE,mouth:[135,100]},
  ultSettle:{src:'assets/belial-s2-ult-settle.png',frames:7,fps:14,once:true,...BL2_NATIVE},
  // Pound keeps the heavy slam it fell back to before ultPound existed (otherwise S+J would play the reared geyser loop).
  pound:{src:'assets/belial-s2-heavy-slam.png',frames:8,fps:16,once:true,...BL2_LEFT},
  // Acid Pounce (256x256, the base padded 64px on top): dive gathers from the air loop and tips into a steep nose-down pounce, claws
  // splayed for the street, jaws open, tail whipped up (frames 0,3,4,6 of a generation from the air pose, bottom-aligned, held on the
  // last); slamLand = frames 1-7 of a generation from that plunge to the base plus the base: claws and chest hit in an acid splash both
  // ways, belly-flop with spatter, push back up onto all fours.
  dive:{src:'assets/belial-s2-dive.png',frames:4,fps:24,once:true,...BL2_NATIVE},slamLand:{src:'assets/belial-s2-slam-land.png',frames:8,fps:16,once:true,...BL2_NATIVE},
  // Climb: 256x256 strips (the base padded to 256 tall, so BL2_NATIVE lines up), clinging gecko-style with the body vertical, head up
  // and the long tail hanging to the bottom row, the gripping claws on the wall line at frame x=171 (the hitbox edge 24 world units
  // out). The grab rears and leaps from the base and eases 81px onto the wall line; the loop is hand over hand; the punch draws the
  // upper claw back off the wall and slams it in with an acid-green flash on impact frame 4; the mantle starts 26px further back (the
  // game's roof slide), swings up over the edge and ends on the base. Timing matches the other forms.
  climbGrab:{src:'assets/belial-s2-climb-grab.png',frames:5,fps:20,once:true,...BL2_NATIVE},climb:{src:'assets/belial-s2-climb.png',frames:8,fps:12,...BL2_NATIVE},
  climbMantle:{src:'assets/belial-s2-climb-mantle.png',frames:9,fps:20,once:true,...BL2_NATIVE},climbPunch:{src:'assets/belial-s2-climb-punch.png',frames:8,fps:24,once:true,impact:4,...BL2_NATIVE},
  // Grab/carry/throw in the jaws (256x256, the left-shifted base so the head has room): the grab gapes, drops the head to the street
  // and bites down, then hauls the neck up high with the jaws clamped; carry strains under the weight and carry-walk stalks forward on
  // all fours with the head held up. `bite`: each `hold` is where the jaws close, and the game grips the prop by its near end there
  // (kept above the feet line while the head is at the street). Throw starts at the release: the jaws spring open and the head whips forward and down with an acid-green swing arc
  // on frames 2-3, settling onto the shifted base.
  grab:{src:'assets/belial-s2-grab.png',frames:9,fps:22,once:true,bite:true,...BL2_LEFT,
   hold:[[228,240],[226,240],[218,240],[218,240],[218,240],[218,240],[218,232],[204,196],[198,184]]},
  carry:{src:'assets/belial-s2-carry.png',frames:4,fps:6,bite:true,...BL2_LEFT,hold:[[198,184],[197,181],[195,179],[197,181]]},
  carryWalk:{src:'assets/belial-s2-carry-walk.png',frames:8,fps:10,bite:true,...BL2_LEFT,
   hold:[[198,184],[199,184],[200,186],[200,186],[200,186],[200,184],[199,183],[198,183]]},
  throw:{src:'assets/belial-s2-throw.png',frames:7,fps:18,once:true,...BL2_LEFT}},
  stages:{1:BELIAL_S1,3:BELIAL_S3}},
 // Myrmex (red winged scorpion-ant: curled tail with a glowing venom stinger (poison, not fire), orange wasp wings, long neck, two long hind legs, small
 // dangling middle legs, long clawed forelegs): the Stage 2 form is the base form; Stage 1 (MYRMEX_S1) has its own complete set,
 // and Stage 3 (MYRMEX_S3) has its own idle and walk, borrowing the rest from here. Rig origin at x=55 of a 256x192 frame, native scale (MX2_NATIVE).
 Myrmex:{width:120,anims:{idle:{src:'assets/myrmex-s2-idle.png',frames:8,fps:8,...MX2_NATIVE},
  walk:{src:'assets/myrmex-s2-walk.png',frames:16,fps:15,...MX2_NATIVE},
  // Run (Shift / double-tap): a low scuttling trot from the rig, diagonal pairs together, with a brief flight phase.
  run:{src:'assets/myrmex-s2-run.png',frames:12,fps:20,...MX2_NATIVE},
  // Jump (his wings: a big floaty jump plus two wing-beat air jumps, MOVE.myrmex*): rise crouches with the wings cocked, springs
  // on a downstroke and tucks the legs; the air loop buzzes the wings with the legs dangling; jumpFlap (played on each air jump)
  // throws the wings up and drives them down as the legs kick; land soaks it up and settles. Feet lift toward the body in the air
  // (the body stays put; physics moves him).
  jumpRise:{src:'assets/myrmex-s2-jump-rise.png',frames:8,fps:20,once:true,...MX2_NATIVE},jumpAir:{src:'assets/myrmex-s2-jump-air.png',frames:6,fps:18,...MX2_NATIVE},
  jumpFlap:{src:'assets/myrmex-s2-jump-flap.png',frames:6,fps:20,once:true,...MX2_NATIVE},jumpLand:{src:'assets/myrmex-s2-jump-land.png',frames:5,fps:20,once:true,...MX2_NATIVE},
  // Crouch (shared crouch timing): down sinks to about 0.65 of standing with the hind feet splayed back, forefeet forward, the
  // middle legs folded flat under the belly and the wings swept back; the loop breathes 1px; up is down reversed.
  crouchDown:{src:'assets/myrmex-s2-crouch-down.png',frames:5,fps:22,once:true,...MX2_NATIVE},crouch:{src:'assets/myrmex-s2-crouch.png',frames:4,fps:6,...MX2_NATIVE},
  crouchUp:{src:'assets/myrmex-s2-crouch-up.png',frames:5,fps:22,once:true,...MX2_NATIVE},
  // Light combo (shared 24/21/20 fps): bite, harder bite, sting. light1 rears back with the jaw opening, lunges and snaps; light2
  // bites lower and further with the jaws gaping wider, then wrenches the head up; light3 (a PixelLab roll, MX2_LEFT, 256x256 so the raised tail
  // clears the top) is a hissing-cat sting: the rear lifts, the tail rises over his back and lashes far forward in a purple venom
  // arc, then he settles back to standing.
  light1:{src:'assets/myrmex-s2-light1.png',frames:8,fps:24,once:true,...MX2_NATIVE},light2:{src:'assets/myrmex-s2-light2.png',frames:8,fps:21,once:true,...MX2_NATIVE},
  light3:{src:'assets/myrmex-s2-light3.png',frames:9,fps:20,once:true,...MX2_LEFT},
  // Heavy, a charged poison sting (PixelLab rolls, MX2_LEFT, 256x256 frames: the shifted base padded 64px on top for the raised
  // tail; strips draw bottom-anchored): rear lifts the rear end and cocks the tail high over his back with purple venom beading on
  // the stinger; hold quivers it as the venom swells and drips; slam whips it over his head into the street ahead in a magenta arc
  // and a splash of purple venom, then he settles. Pound (S+J) reuses the slam, as on the other forms. No fire: he uses poison.
  heavyRear:{src:'assets/myrmex-s2-heavy-rear.png',frames:5,fps:20,once:true,...MX2_LEFT},heavyHold:{src:'assets/myrmex-s2-heavy-hold.png',frames:4,fps:10,...MX2_LEFT},
  heavySlam:{src:'assets/myrmex-s2-heavy-slam.png',frames:8,fps:16,once:true,...MX2_LEFT},pound:{src:'assets/myrmex-s2-heavy-slam.png',frames:8,fps:16,once:true,...MX2_LEFT},
  // Venom Bomb (L, PixelLab rolls, MX2_LEFT, 256x256): spitBrew raises the tail forward over his back as a big glossy bubble of venom
  // swells on the stinger; spitHold wobbles and drips it while L is held; spitThrow whips the tail forward (the bubble is erased
  // from the release on, since the game draws the bomb: it leaves on impact frame 1 from `mouth`, the stinger tip) and settles.
  // Sting Dive (his Slam; PixelLab rolls, 256x256, the air pose and the base padded 64px on top so MX2_NATIVE lines up): dive folds the
  // wings back and tips into a steep head-first plunge with the tail curled (frames 0, 3, 5 and 8 of a roll, bottom-aligned, held on
  // the last); slamLand crashes in, whips the stinger into the street in a burst of purple venom and pushes back up to standing.
  dive:{src:'assets/myrmex-s2-dive.png',frames:4,fps:24,once:true,...MX2_NATIVE},slamLand:{src:'assets/myrmex-s2-slam-land.png',frames:8,fps:16,once:true,...MX2_NATIVE},
  // Climb (256x256, MX2_NATIVE): he walks up the wall like an insect. The loop is his own walk strip turned a quarter turn (head up,
  // belly to the wall), so every leg lifts and plants; its feet sit on the wall line at frame x=157 (the hitbox edge, 24 world units
  // out) and the tail hangs to the bottom row. climbGrab (frames 0-3 and 8 of a leap roll ending on that turned pose; the overshoot
  // frames pulled back off the wall), climbPunch (claw slam, impact frame 4) and climbMantle (up and over to standing, starting 17px
  // back for the roof slide) are PixelLab rolls from the turned pose.
  climbGrab:{src:'assets/myrmex-s2-climb-grab.png',frames:5,fps:20,once:true,...MX2_NATIVE},climb:{src:'assets/myrmex-s2-climb.png',frames:16,fps:15,...MX2_NATIVE},
  climbPunch:{src:'assets/myrmex-s2-climb-punch.png',frames:8,fps:24,once:true,impact:4,...MX2_NATIVE},climbMantle:{src:'assets/myrmex-s2-climb-mantle.png',frames:9,fps:20,once:true,...MX2_NATIVE},
  // Grab/carry/throw in the mandibles (`bite`: the game grips the prop by its near end at the jaws). grab (PixelLab roll, MX2_LEFT,
  // 256x256, the shifted base appended) lowers the head to the street, clamps the mandibles and lifts back to standing; the prop waits
  // on the street until the jaws reach it (frame 3). carry and carryWalk are his idle and walk strips, so his legs really step, with the
  // prop at the snout tip. throw (frames 3-7 of a roll plus the base; its fire spark erased) jerks the head and flings it forward.
  grab:{src:'assets/myrmex-s2-grab.png',frames:9,fps:22,once:true,bite:true,...MX2_LEFT,hold:[[175,248],[175,248],[175,248],[175,248],[171,230],[173,240],[175,221],[169,193],[160,180]]},
  carry:{src:'assets/myrmex-s2-idle.png',frames:8,fps:8,bite:true,...MX2_NATIVE,hold:[[200,116],[200,116],[200,118],[200,118],[200,116],[200,116],[200,114],[200,114]]},
  carryWalk:{src:'assets/myrmex-s2-walk.png',frames:16,fps:15,bite:true,...MX2_NATIVE,hold:[[200,115],[200,116],[200,116],[201,118],[200,119],[200,116],[200,113],[199,112],[199,114],[200,116],[200,116],[201,118],[200,118],[200,116],[200,113],[199,112]]},
  throw:{src:'assets/myrmex-s2-throw.png',frames:6,fps:18,once:true,...MX2_LEFT},
  // The Swarm, his Ultimate (PixelLab rolls, 256x256, MX2_NATIVE, the base padded 64px on top): ultCharge (13 frames at 20 fps =
  // swarmCharge) hunches as the abdomen swells and throbs purple; ultRoar rears up on the hind legs with the wings flared and the
  // abdomen bursts in a magenta starburst on impact frame 4, where the drones pour out (`mouth`, the burst's core); ultPound holds the
  // reared pose with the wings buzzing and the abdomen pulsing; ultSettle folds the wings and lowers back to standing.
  ultCharge:{src:'assets/myrmex-s2-ult-charge.png',frames:13,fps:20,once:true,...MX2_NATIVE},
  ultRoar:{src:'assets/myrmex-s2-ult-roar.png',frames:8,fps:18,once:true,impact:4,...MX2_NATIVE,mouth:[100,178]},
  ultPound:{src:'assets/myrmex-s2-ult-pound.png',frames:4,fps:10,...MX2_NATIVE},ultSettle:{src:'assets/myrmex-s2-ult-settle.png',frames:8,fps:14,once:true,...MX2_NATIVE},
  spitBrew:{src:'assets/myrmex-s2-spit-brew.png',frames:5,fps:8,once:true,...MX2_LEFT},spitHold:{src:'assets/myrmex-s2-spit-hold.png',frames:4,fps:8,...MX2_LEFT},
  spitThrow:{src:'assets/myrmex-s2-spit-throw.png',frames:7,fps:18,once:true,impact:1,...MX2_LEFT,mouth:[122,112]}},
  stages:{1:MYRMEX_S1,3:MYRMEX_S3}},
 // Sargathoth (mass of kelp grown through maritime debris). Stage 1 so far: breathing idle, lumbering walk, surging run (tools/sargathoth_s1_run.py), bladder jump (tools/sargathoth_s1_jump.py), crouch (tools/sargathoth_s1_crouch.py), climb (tools/sargathoth_s1_climb.py), grab, carry and throw (tools/sargathoth_s1_grab.py, tools/sargathoth_s1_throw.py), the Frond Lash light combo
 // (swipe, backhand with a wind-up behind the mound, net-wrapping whip) and the Undertow heavy strips (rear, hold, slam). Everything else falls back to the idle until it is animated.
 // Stage 2 (SARGATHOTH_S2) is complete: every move has its own Stage 2 strip (borrow is only the safety net); see docs/SARGATHOTH_KIT.md.
 // Stage 3 (SARGATHOTH_S3) has its own idle, walk, run, jump, climb, crouch, grab/carry/throw, Frond Lash, Undertow and Kelp Line so far and borrows the rest from Stage 1.
 'Sargathoth':{width:120,anims:{idle:{src:'assets/sargathoth-s1-idle.png',frames:8,fps:8,...SG1_NATIVE},walk:{src:'assets/sargathoth-s1-walk.png',frames:8,fps:10,...SG1_NATIVE},run:{src:'assets/sargathoth-s1-run.png',frames:8,fps:16,...SG1_NATIVE},
  // Jump (tools/sargathoth_s1_jump.py): bunches down, shoots tall on his gas bladders, slaps flat on landing.
  jumpRise:{src:'assets/sargathoth-s1-jump-rise.png',frames:6,fps:24,once:true,...SG1_NATIVE},jumpAir:{src:'assets/sargathoth-s1-jump-air.png',frames:4,fps:10,...SG1_NATIVE},jumpLand:{src:'assets/sargathoth-s1-jump-land.png',frames:5,fps:20,once:true,...SG1_NATIVE},
  // Crouch (tools/sargathoth_s1_crouch.py): the strips carry the squash (a form with crouch art is drawn at full size), about 0.6 of his height.
  crouchDown:{src:'assets/sargathoth-s1-crouch-down.png',frames:5,fps:22,once:true,...SG1_NATIVE},crouch:{src:'assets/sargathoth-s1-crouch.png',frames:4,fps:6,...SG1_NATIVE},crouchUp:{src:'assets/sargathoth-s1-crouch-up.png',frames:5,fps:22,once:true,...SG1_NATIVE},
  // Climb (tools/sargathoth_s1_climb.py, 256x256 frames): his walk turned a quarter, belly to the wall (belly edge on the hitbox line at frame x=175), so the slime crawls up the wall. Grab tips him onto his side, mantle tips him back upright onto the roof.
  climbGrab:{src:'assets/sargathoth-s1-climb-grab.png',frames:5,fps:20,once:true,...SG1_NATIVE},climb:{src:'assets/sargathoth-s1-climb.png',frames:8,fps:10,...SG1_NATIVE},
  climbPunch:{src:'assets/sargathoth-s1-climb-punch.png',frames:8,fps:24,once:true,impact:4,...SG1_NATIVE},climbMantle:{src:'assets/sargathoth-s1-climb-mantle.png',frames:9,fps:20,once:true,...SG1_NATIVE},
  // Grab (tools/sargathoth_s1_grab.py, PixelLab art): a kelp tentacle rears out of the crown, whips to the street, coils round the prop and hauls it onto the crown, then withdraws; the hold points follow its tip.
  // Carry rides the prop on the crown over his idle, carry-walk over his walk (hold = the crown top, lowered into the fronds; the grab ends on the same world point).
  grab:{src:'assets/sargathoth-s1-grab.png',frames:13,fps:22,once:true,...SG1_PL,hold:[[205,188],[205,188],[205,188],[221,184],[212,184],[170,168],[157,176],[152,166],[118,128],[88,152],[88,152],[88,152],[88,152]]},
  carry:{src:'assets/sargathoth-s1-idle.png',frames:8,fps:8,...SG1_NATIVE,hold:[[138,113],[138,110],[138,108],[138,110],[138,113],[138,116],[138,118],[138,116]]},
  carryWalk:{src:'assets/sargathoth-s1-walk.png',frames:8,fps:10,...SG1_NATIVE,hold:[[136,113],[138,118],[138,121],[138,119],[136,113],[134,107],[132,104],[134,107]]},
  // Throw (tools/sargathoth_s1_throw.py, PixelLab art): the prop leaves on the key press, so it starts mid-whip: a tentacle snaps forward and up off the crown, recoils, and he settles on the base.
  throw:{src:'assets/sargathoth-s1-throw.png',frames:8,fps:18,once:true,...SG1_PL},
  // Kelp Line (tools/sargathoth_s1_line.py, PixelLab art): the rope lashes out along the street, hangs quivering (loop) while latched, then yanks back into the mound. The far end of the strand is drawn in game.
  lineStart:{src:'assets/sargathoth-s1-line-start.png',frames:6,fps:24,once:true,...SG1_PL},lineHold:{src:'assets/sargathoth-s1-line-hold.png',frames:4,fps:10,...SG1_PL},lineReel:{src:'assets/sargathoth-s1-line-reel.png',frames:8,fps:24,once:true,...SG1_PL},
  // Bladder Bomb (tools/sargathoth_s1_bladder.py, PixelLab art): a gas bladder swells on the crown, a tentacle flicks it away on the impact frame (the bladder itself is drawn in game, leaving from `mouth`), then it sinks back.
  bladderThrow:{src:'assets/sargathoth-s1-bladder-throw.png',frames:8,fps:18,once:true,impact:4,...SG1_PL,mouth:[89,108]},
  // Anchor Drop (tools/sargathoth_s1_dive.py, PixelLab art, SG1_LEFT): dive lifts him and swings a rusty ship anchor on its chain down beneath him (held on the last frame); slamLand drops him onto it with a wet slap, the chain clanks slack and the anchor sinks into the kelp.
  // The clips drift forward across the frame as the anchor swings out, so each frame's anchor is the mound's centre: he drops straight down, as the dive plays.
  dive:{src:'assets/sargathoth-s1-dive.png',frames:4,fps:24,once:true,...SG1_PL,anchor:[91,99,118,139]},slamLand:{src:'assets/sargathoth-s1-slam-land.png',frames:8,fps:16,once:true,...SG1_PL,anchor:[143,139,127,119,112,103,93,88]},
  // Verdant Eruption (tools/sargathoth_s1_ult.py, PixelLab art, SG1_ULT): ultCharge hunkers him flat and wide while seawater bursts up at his edges (held on the last
  // frame if the charge runs long); ultRoar surges him up into a towering kelp column, fronds fanned both ways, the street erupting on frame 4 (the impact: the
  // fronts start); ultPound sways the column in the current; ultSettle slumps it back down as the water rushes in and lands on the base (the undertow).
  ultCharge:{src:'assets/sargathoth-s1-ult-charge.png',frames:12,fps:16,once:true,...SG1_ULT},ultRoar:{src:'assets/sargathoth-s1-ult-roar.png',frames:8,fps:16,once:true,impact:4,...SG1_ULT},
  ultPound:{src:'assets/sargathoth-s1-ult-pound.png',frames:4,fps:10,...SG1_ULT},ultSettle:{src:'assets/sargathoth-s1-ult-settle.png',frames:8,fps:12,once:true,...SG1_ULT},
  light1:{src:'assets/sargathoth-s1-light1.png',frames:8,fps:24,once:true,...SG1_LEFT},light2:{src:'assets/sargathoth-s1-light2.png',frames:8,fps:21,once:true,...SG1_LEFT},
  light3:{src:'assets/sargathoth-s1-light3.png',frames:8,fps:20,once:true,...SG1_LEFT},
  // Undertow (heavy): the mound swells into a tall column whose crest curls forward (tools/sargathoth_s1_heavy.py), trembles while held, then topples and crashes flat like a breaking wave, spraying debris.
  heavyRear:{src:'assets/sargathoth-s1-heavy-rear.png',frames:5,fps:20,once:true,...SG1_LEFT},heavyHold:{src:'assets/sargathoth-s1-heavy-hold.png',frames:4,fps:10,...SG1_LEFT},
  heavySlam:{src:'assets/sargathoth-s1-heavy-slam.png',frames:9,fps:18,once:true,impact:3,...SG1_LEFT}},
  stages:{2:SARGATHOTH_S2,3:SARGATHOTH_S3}},
 // Atomotitan (tokusatsu atomic dinosaur). Stage 1 so far: idle, walk, run, jump (a steep rear-up) crouch (braced, head up) and the light combo (double claw swipe, chomp, hip-swing tail smack). Everything else falls back to the idle until it is animated;
 // see docs/ATOMOTITAN_KIT.md. Stage 2 is ATOMOTITAN_S2 (borrowing this form for undrawn moves); Stage 3 is ATOMOTITAN_S3 (Stage 2's strips for undrawn moves).
 'Atomotitan':{width:120,anims:{idle:{src:'assets/atomotitan-s1-idle.png',frames:9,fps:8,...AT1_NATIVE},walk:{src:'assets/atomotitan-s1-walk.png',frames:24,fps:20,...AT1_NATIVE},
  run:{src:'assets/atomotitan-s1-run.png',frames:24,fps:24,...AT1_NATIVE},
  jumpRise:{src:'assets/atomotitan-s1-jump-rise.png',frames:9,fps:24,once:true,...AT1_NATIVE},jumpAir:{src:'assets/atomotitan-s1-jump-air.png',frames:4,fps:8,...AT1_NATIVE},
  jumpLand:{src:'assets/atomotitan-s1-jump-land.png',frames:9,fps:24,once:true,...AT1_NATIVE},
  crouchDown:{src:'assets/atomotitan-s1-crouch-down.png',frames:6,fps:22,once:true,...AT1_NATIVE},crouch:{src:'assets/atomotitan-s1-crouch.png',frames:4,fps:6,...AT1_NATIVE},
  crouchUp:{src:'assets/atomotitan-s1-crouch-up.png',frames:6,fps:22,once:true,...AT1_NATIVE},
  light1:{src:'assets/atomotitan-s1-light1.png',frames:8,fps:20,once:true,impact:4,...AT1_LEFT},light2:{src:'assets/atomotitan-s1-light2.png',frames:12,fps:24,once:true,impact:4,...AT1_LEFT},
  light3:{src:'assets/atomotitan-s1-light3.png',frames:13,fps:20,once:true,impact:3,...AT1_LEFT},
   heavyRear:{src:'assets/atomotitan-s1-heavy-rear.png',frames:5,fps:10,once:true,...AT1_LEFT},heavyHold:{src:'assets/atomotitan-s1-heavy-hold.png',frames:4,fps:10,...AT1_LEFT},
   heavySlam:{src:'assets/atomotitan-s1-heavy-slam.png',frames:13,fps:16,once:true,impact:3,...AT1_LEFT},
   // Fission Beam: start into the jaws-wide firing pose (impact = the charge frame: head drawn back, held while L charges), a recoil loop
   // while it fires, end back to standing. `mouth` is where the beam leaves.
   beamStart:{src:'assets/atomotitan-s1-beam-start.png',frames:9,fps:14,once:true,impact:3,...AT1_LEFT,mouth:[178,129]},beamLoop:{src:'assets/atomotitan-s1-beam-loop.png',frames:4,fps:16,...AT1_LEFT,mouth:[[178,129],[177,129],[174,129],[176,129]]},
   beamEnd:{src:'assets/atomotitan-s1-beam-end.png',frames:8,fps:14,once:true,...AT1_LEFT},
   beamCharge:{src:'assets/atomotitan-s1-beam-charge.png',frames:4,fps:10,...AT1_LEFT},
   beamAim:{src:'assets/atomotitan-s1-beam-aim.png',frames:4,fps:10,once:true,...AT1_LEFT,angles:[-35,0,22,38],mouth:[[170,136],[173,132],[175,112],[177,111]]},
   // Butt slam: in the air he sits back and curls the tail under his rump (drawn 50px up in the frame so the tail hangs below his feet),
   // then lands seat-first on it, bounces and comes down onto his feet.
   dive:{src:'assets/atomotitan-s1-dive.png',frames:4,fps:24,once:true,...AT1_NATIVE},slamLand:{src:'assets/atomotitan-s1-slam-land.png',frames:8,fps:16,once:true,...AT1_NATIVE},
   // Stomp (crouch + light): rises out of the crouch, lifts the near foot and stamps it down on frame 8.
   pound:{src:'assets/atomotitan-s1-stomp.png',frames:13,fps:16,once:true,impact:8,...AT1_NATIVE},
   rangedStand:{src:'assets/atomotitan-s1-ranged-stand.png',frames:13,fps:18,once:true,impact:5,...AT1_LEFT},
   // Climb: clinging, his wall side sits at frame x 161, the edge of the shared 48-wide box. The loop is PixelLab's /animate-with-skeleton
   // from scripted poses (arm up with the opposite knee up, then swap); its hands reach frame x 157, so it sits 4px nearer the wall (anchor 123.5) to touch at 161 like the rest. climbGrab keeps the box where it is (it stops on the wall either
   // way); mantle() moves the box 0.6 x w onto the roof at once, so climbMantle starts 28.8 world units (39.6 frame px) back and eases home.
   // Bite grab (bite: the prop rides in the jaws, gripped by its near end): grab is PixelLab from the x=20 base to a head-down key (an
   // edit on a canvas cropped round him) and back up with the jaws shut; the prop waits at the bite spot until the jaws close on frame 4.
   // carry and carryWalk reuse idle and walk; `hold` is the jaws, his eye + (2.7, 7.3) per frame.
   grab:{src:'assets/atomotitan-s1-grab.png',frames:9,fps:22,once:true,bite:true,...AT1_LEFT,hold:[[173,185],[173,185],[173,185],[173,185],[173,185],[178,182],[180,166],[183,143],[176,136]]},
   carry:{src:'assets/atomotitan-s1-idle.png',frames:9,fps:8,bite:true,...AT1_NATIVE,hold:[[201,136],[202,137],[202,138],[202,138],[202,138],[201,136],[201,135],[200,134],[200,134]]},
   carryWalk:{src:'assets/atomotitan-s1-walk.png',frames:24,fps:20,bite:true,...AT1_NATIVE,hold:[[201,138],[201,139],[201,138],[201,137],[201,136],[201,134],[201,132],[201,131],[201,132],[201,133],[201,135],[201,138],[201,138],[201,139],[201,138],[201,137],[201,135],[201,132],[201,130],[201,129],[201,130],[201,131],[201,133],[201,136]]},
   // Throw: a head toss (dip, whip up with the jaws open, settle), PixelLab from the x=20 base to a head-up key edited on a canvas cropped
   // to rows 96-191 (no room for a giraffe neck) and back. The prop leaves on the key press.
   throw:{src:'assets/atomotitan-s1-throw.png',frames:8,fps:18,once:true,...AT1_LEFT},
   climbGrab:{src:'assets/atomotitan-s1-climb-grab.png',frames:5,fps:20,once:true,...AT1_NATIVE},climb:{src:'assets/atomotitan-s1-climb.png',frames:8,fps:10,...AT1_NATIVE,anchor:123.5},
   climbPunch:{src:'assets/atomotitan-s1-climb-punch.png',frames:8,fps:24,once:true,impact:4,...AT1_NATIVE},
   climbMantle:{src:'assets/atomotitan-s1-climb-mantle.png',frames:9,fps:20,once:true,...AT1_NATIVE,anchor:[167.1,162.2,157.2,152.3,147.3,142.4,137.4,132.5,127.5]},
 // Atom Rave (tools/atomotitan_s1_ult.py, PixelLab art, AT1_LEFT): ultCharge hunches him low and braced while the plates flood with light
 // (the plate glow, game.ts); ultRoar rears him up roaring at the sky, beams erupting on impact frame 3; ultPound trembles the roar
 // while every plate, the jaws and the tail fire (the beams are drawn by the game from `mouth` and RAVE_SOURCES); ultSettle comes back
 // down to the stance after the final flare. `mouth` tracks the open jaws (the eye + (10.3,-1.7)).
 ultCharge:{src:'assets/atomotitan-s1-ult-charge.png',frames:9,fps:18,once:true,...AT1_LEFT},
 ultRoar:{src:'assets/atomotitan-s1-ult-roar.png',frames:4,fps:16,once:true,impact:3,...AT1_LEFT,mouth:[[187.8,149.8],[183.8,127.3],[172.3,113.3],[168,110]]},
 ultPound:{src:'assets/atomotitan-s1-ult-pound.png',frames:4,fps:12,...AT1_LEFT,mouth:[[168,110],[167.3,108.3],[166.3,107.3],[166.8,107.8]]},
 ultSettle:{src:'assets/atomotitan-s1-ult-settle.png',frames:5,fps:12,once:true,...AT1_LEFT}},
  stages:{2:ATOMOTITAN_S2,3:ATOMOTITAN_S3}},
 // MechaKaiban (Mark I art started, docs/MECHAKAIBAN_KIT.md): the light combo, the Thruster Stampede, the minigun burst, idle (a PixelLab machine idle looped twice, with the fin status lights,
 // reactor pulse and eye flicker added by tools/mechakaiban_s1_idle_rig.py --motion) and the PixelLab walk. Every other move shows the
 // idle until its strip lands; Marks II and III show Mark I until they're drawn. 60 units wide stands him about 84 tall, level with
 // Kaiban's Stage 1.
 'MechaKaiban':{width:60,anims:{idle:{src:'assets/mechakaiban-s1-idle.png',frames:16,fps:8,...MK1_NATIVE},
  walk:{src:'assets/mechakaiban-s1-walk.png',frames:24,fps:20,...MK1_NATIVE},
  // Run (designer pick "Run 1" of drafts/mechakaiban-s1/run-v1): a forward-leaning stomping sprint, fists pumping. Frames 0-3 lean
  // him in once, then 4-11 (one stride; the source repeats on an 8-frame period) loop.
  run:{src:'assets/mechakaiban-s1-run.png',frames:12,fps:20,loop:[4,11],...MK1_NATIVE},
  // Hydraulic punches (PixelLab, bare fists, thruster flames on impact): a straight piston jab, an overhand with the rear fist, then
  // both fists slammed down from overhead. Frame counts and fps match every kaiju's combo, so his combo times the same.
  light1:{src:'assets/mechakaiban-s1-light1.png',frames:8,fps:24,once:true,...MK1_LEFT},light2:{src:'assets/mechakaiban-s1-light2.png',frames:8,fps:21,once:true,...MK1_LEFT},
  light3:{src:'assets/mechakaiban-s1-light3.png',frames:8,fps:20,once:true,...MK1_LEFT},
  // Thruster Stampede, a lowered-shoulder football tackle (skeleton-posed PixelLab, tools/mechakaiban_s1_heavy_poses.py): he sinks
  // into a charging stance with the lead forearm out, holds while the back thrusters build, then drives forward forearm-first and
  // straightens up. The slide forward is the game's (mkCheck in src/game.ts). Same frame counts and fps as Kaiban's heavy.
  heavyRear:{src:'assets/mechakaiban-s1-heavy-rear.png',frames:5,fps:20,once:true,...MK1_MID},heavyHold:{src:'assets/mechakaiban-s1-heavy-hold.png',frames:4,fps:10,...MK1_MID},
  heavySlam:{src:'assets/mechakaiban-s1-heavy-slam.png',frames:8,fps:16,once:true,...MK1_MID},
  // Minigun burst (Ranged tap, on the ground): both arms come up level, a rotary barrel slides out of each forearm and both fire
  // (frames 2-7), then they retract as the arms drop. `mouth` is the upper (front-arm) muzzle; the lower one is MK_GUN2 in
  // src/game.ts, and the rounds alternate between them (mkGun).
  rangedStand:{src:'assets/mechakaiban-s1-guns.png',frames:11,fps:20,once:true,mouth:[194,77],...MK1_LEFT},
  // Crouched burst (designer: "the chunkier one with the big flashes", A of drafts/mechakaiban-s1/crouch-guns-v1): from the
  // crouch hold he raises both arms, the gatlings slide out and fire, then fold away back into the crouch. He stays low (rises
  // about 10px to aim). `mouth` is the upper muzzle; the lower one is MK_CGUN2 in src/game.ts.
  rangedCrouch:{src:'assets/mechakaiban-s1-guns-crouch.png',frames:12,fps:20,once:true,mouth:[200,94],...MK1_LEFT},
  // Missile lock (designer picks "I"/"J" of drafts/mechakaiban-s1/missile-v2): naval box launchers open on both shoulders while L is held
  // past the tap (missileRise, holds its last frame), then a salvo and the boxes fold away. The two fire strips alternate launch to launch.
  missileRise:{src:'assets/mechakaiban-s1-missile-rise.png',frames:4,fps:16,once:true,...MK1_MID},
  missileFire:{src:'assets/mechakaiban-s1-missile-fire.png',frames:11,fps:16,once:true,...MK1_MID},
  missileFire2:{src:'assets/mechakaiban-s1-missile-fire2.png',frames:10,fps:16,once:true,...MK1_MID},
  // Rocket boots (designer pick "K" of drafts/mechakaiban-s1/boots-v1): jets light in both soles, legs straighten, arms swing out
  // for balance (bootsIgnite), then a hover loop with the flames flickering. 256x256 frames: the jets hang below the soles (row 196).
  bootsIgnite:{src:'assets/mechakaiban-s1-boots-ignite.png',frames:4,fps:16,once:true,feet:196,...MK1_NATIVE},
  bootsFly:{src:'assets/mechakaiban-s1-boots-fly.png',frames:4,fps:12,feet:196,...MK1_NATIVE},
  // Chest Beam Cannon (Ultimate; designer pick "P" of drafts/mechakaiban-s1/cannon-v1): the chest plates open and the core charges
  // while he plants wide (cannonCharge, the 0.7 s MECHA.cannonCharge), a white starburst as the beam fires (cannonBlast), the core
  // pulsing for the rest of the beam (cannonFire), and the plates close over the last quarter second (cannonClose: the charge
  // backwards). `mouth` is the reactor, where the beam starts.
  cannonCharge:{src:'assets/mechakaiban-s1-cannon-charge.png',frames:8,fps:12,once:true,...MK1_NATIVE},
  cannonBlast:{src:'assets/mechakaiban-s1-cannon-blast.png',frames:3,fps:14,once:true,...MK1_NATIVE},
  cannonFire:{src:'assets/mechakaiban-s1-cannon-fire.png',frames:4,fps:10,mouth:[147,99],...MK1_NATIVE},
  cannonClose:{src:'assets/mechakaiban-s1-cannon-close.png',frames:4,fps:16,once:true,...MK1_NATIVE},
  // Jump (designer pick "U" of drafts/mechakaiban-s1/jump-v1): he kicks off, his legs trail and tuck, the arms come forward and out
  // (jumpRise), a fall loop with the arms swaying (jumpAir; also when the boots cut out), and the touchdown settling into his stance.
  jumpRise:{src:'assets/mechakaiban-s1-jump-rise.png',frames:8,fps:24,once:true,...MK1_NATIVE},
  jumpAir:{src:'assets/mechakaiban-s1-jump-air.png',frames:4,fps:8,...MK1_NATIVE},
  jumpLand:{src:'assets/mechakaiban-s1-jump-land.png',frames:5,fps:20,once:true,...MK1_NATIVE},
  // Rocket dive (designer pick "Dive 2" of drafts/mechakaiban-s1/dive-v1): he tips into a steep dive-bomb, fists leading, the boots
  // blasting flames up and back (dive, held on its last frame), then slams fists-first into the street in a burst of dust, crunches
  // down and pushes back up (slamLand). 256x256 frames, feet on the bottom row: the headroom holds the flames.
  dive:{src:'assets/mechakaiban-s1-dive.png',frames:4,fps:24,once:true,...MK1_NATIVE},
  slamLand:{src:'assets/mechakaiban-s1-slam-land.png',frames:8,fps:16,once:true,...MK1_NATIVE},
  // Boots-down pound (Crouch + Light; designer pick "Pound 3" of drafts/mechakaiban-s1/pound-v1): flame under the boots hops him up
  // and holds him with both fists clasped overhead, then he crashes down fists-first into a rolling dust cloud (impact on frame 6,
  // the fists meeting the street) and straightens up. 256x256 frames, feet on the bottom row.
  pound:{src:'assets/mechakaiban-s1-pound.png',frames:11,fps:16,once:true,impact:6,...MK1_NATIVE},
  // Grab, carry and throw (designer pick "1" of drafts/mechakaiban-s1/carry-v1): he stoops, grips low in front, and presses the load
  // up over his head in both fists (grab); holds it there with a slight strain (carry), stomps along with the arms locked up
  // (carryWalk), and hurls it forward overhead, settling back into his hunch (throw). 256x256 frames, feet on the bottom row; `hold`
  // is the load's bottom-centre: low in front of his hands while he grips, then on top of his fists.
  grab:{src:'assets/mechakaiban-s1-grab.png',frames:8,fps:22,once:true,...MK1_NATIVE,hold:[[196,255],[196,255],[196,255],[157,144],[119,33],[116,21],[116,22],[116,23]]},
  carry:{src:'assets/mechakaiban-s1-carry.png',frames:4,fps:6,...MK1_NATIVE,hold:[[116,23],[118,23],[117,23],[118,23]]},
  carryWalk:{src:'assets/mechakaiban-s1-carry-walk.png',frames:8,fps:10,...MK1_NATIVE,hold:[[116,23],[116,20],[116,18],[116,20],[116,23],[116,20],[116,18],[116,20]]},
  throw:{src:'assets/mechakaiban-s1-throw.png',frames:8,fps:18,once:true,...MK1_NATIVE},
  // Crouch (designer pick "Crouch 4" of drafts/mechakaiban-s1/crouch-v1): he sinks into a squat behind his fists, keeping his
  // hunch (about 79% of his standing height, so the art stands a little above the crouched hitbox), holds with the head scanning,
  // and rises back (crouchUp: crouchDown backwards).
  crouchDown:{src:'assets/mechakaiban-s1-crouch-down.png',frames:8,fps:22,once:true,...MK1_NATIVE},
  crouch:{src:'assets/mechakaiban-s1-crouch.png',frames:4,fps:6,...MK1_NATIVE},
  crouchUp:{src:'assets/mechakaiban-s1-crouch-up.png',frames:8,fps:22,once:true,...MK1_NATIVE},
  // Climb (designer: "jams his fists into the wall to pull himself up"; drafts/mechakaiban-s1/climb-v3, loop seed 4): frames are
  // the base at x=40. The loop is rigged by tools/mechakaiban_s1_climb_poses.py: each fist punches in high, stays buried while he
  // hauls up on it, rips out and punches in higher, one fist always in the wall. His wall face is frame x 183; anchor 183 - 24 x
  // 130/60 = 131 puts it on the edge of the 48-wide box. climbGrab eases from the standing x=40 anchor (105) to 131, climbMantle
  // back. climbPunch is rigged too: winds the free fist back, drives it in on frame 4 with rubble.
  climbGrab:{src:'assets/mechakaiban-s1-climb-grab.png',frames:5,fps:20,once:true,...MK1_MID,anchor:[105,111.5,118,124.5,131]},
  climb:{src:'assets/mechakaiban-s1-climb.png',frames:8,fps:13,...MK1_MID,anchor:131},
  climbPunch:{src:'assets/mechakaiban-s1-climb-punch.png',frames:8,fps:24,once:true,impact:4,...MK1_MID,anchor:131},
  climbMantle:{src:'assets/mechakaiban-s1-climb-mantle.png',frames:9,fps:20,once:true,...MK1_MID,anchor:[131,127.8,124.5,121.3,118,114.8,111.5,108.3,105]},
  // Swim (designer: "he of all characters do not need a 'swim'. arms to the sides, level like a plank body, thrusters from the
  // feet, subtle bob for effect"; pick Plank 1 of drafts/mechakaiban-s1/swim-v1): rigged by tools/mechakaiban_s1_swim_poses.py
  // (plank.json), the boot flame by PixelLab; the generated strip's first 7 frames, shifted 10px right with the flame tip
  // feathered. Plays in deep water, moving or not. The water surface rides along his back at frame row 148, as in the drafts.
  // The surface sits SWIM.sink x 69 = 44.85 units above his box bottom, and sprites draw C.spriteDrop (8) below it. 52.85
  // units is 114.5 frame px at 130/60 px a unit, so feet = 148 + 114.5 - 1, about 262 (below the frame: the box bottom is under
  // the art).
  swim:{src:'assets/mechakaiban-s1-swim.png',frames:7,fps:8,...MK1_MID,anchor:135,feet:262}}},
};
// Resolves the form drawn for a kaiju at a stage (stage omitted = base form).
function form(name:string,stage?:number):Form|undefined{const s=SPRITES[name];return s&&((stage&&s.stages?.[stage])||s);}
function preload(src:string){const f=file(src);if(typeof Image==='undefined'||images.has(f))return;const img=new Image();img.src=f;images.set(f,img);}
function ready(src?:string){return !!src&&!!cell(src);}
// Art loads per kaiju, not all at once: every strip of every form is ~30MB of PNG (~300MB decoded) and a run draws one kaiju.
// Boot loads the slot art and each kaiju's base idle (intro, endings, previews before a kaiju is picked).
const slotArt=()=>[ART_SLOTS.menu,...ART_SLOTS.intro,...Object.values(ART_SLOTS.endings),...Object.values(SPRITES).map(s=>s.anims.idle?.src)].filter(Boolean) as string[];
const strips=(f?:Form)=>f?Object.values(f.anims).map(a=>a.src):[];
export function loadPresentationArt(){for(const src of slotArt())preload(src);}
// Loads one kaiju's strips and drops every other kaiju's (base idles stay). The `first` stage's form, and the base form a `borrow`
// form plays, load and decode before the other stages, so what is on screen is ready soonest; the rest follow so that a stage change
// in either direction never waits on the network. Calling it again for the same kaiju only reorders what is still to load.
let artFor='';
// A boss drawn as its kaiju's own sprite (Tlézcatl in src/game.ts): only the named strips of one stage form (and the base form it borrows
// from) load, next to whatever the player's kaiju needs, and they survive loadKaijuArt's tidy-up while that boss is on screen.
let bossKeep=new Set<string>();
export function loadBossArt(name:string,stage:number,anims:string[]){const s=SPRITES[name];if(typeof Image==='undefined'||!s)return;
 const f=form(name,stage),srcs=anims.flatMap(a=>[f?.anims[a]?.src,f?.borrow?s.anims[a]?.src:undefined]).filter(Boolean) as string[];
 bossKeep=new Set(srcs.map(file));for(const src of srcs)preload(src);}
export function loadKaijuArt(name:string,first=1){const s=SPRITES[name];if(typeof Image==='undefined'||!s)return;
 const now=[...new Set([...strips(form(name,first)),...strips(s)])],all=[...new Set([...now,...Object.values(s.stages??{}).flatMap(strips)])];
 if(artFor!==name){artFor=name;const keep=new Set([...slotArt(),...all,...bossKeep].map(file));for(const src of [...images.keys()])if(!keep.has(src))images.delete(src);}
 for(const src of now)preload(src);
 const settled=(img:HTMLImageElement)=>img.decode?img.decode().catch(()=>{}):new Promise<void>(r=>{if(img.complete)r();else img.onload=img.onerror=()=>r();});
 Promise.all(now.map(src=>settled(images.get(file(src))!))).then(()=>{if(artFor===name)for(const src of all)preload(src);});}
// The form and strip drawn for a move: the stage form's own strip, else (a `borrow` form) the base form's, else the stage form's idle.
function pick(name:string,anim:string,stage?:number):{f:Form,a:Strip}|null{const f=form(name,stage);if(!f)return null;
 if(f.anims[anim]&&ready(f.anims[anim].src))return {f,a:f.anims[anim]};
 const b=SPRITES[name];if(f.borrow&&b.anims[anim]&&ready(b.anims[anim].src))return {f:b,a:b.anims[anim]};
 return f.anims.idle?{f,a:f.anims.idle}:null;}
export function hasAnim(name:string,anim:string,stage?:number){const f=form(name,stage);return ready(f?.anims[anim]?.src)||(!!f?.borrow&&ready(SPRITES[name].anims[anim]?.src));}
export function hasSprite(name:string,stage?:number){return ready(form(name,stage)?.anims.idle?.src);}
function strip(name:string,anim:string,stage?:number){return pick(name,anim,stage)?.a;}
export function spriteFrame(name:string,t:number,anim='idle',stage?:number){const a=strip(name,anim,stage);if(!a)return 0;const f=Math.floor(Math.max(0,t)*a.fps);
 if(a.loop&&f>=a.loop[0])return a.loop[0]+(f-a.loop[0])%(a.loop[1]-a.loop[0]+1);
 return a.once?Math.min(f,a.frames-1):f%a.frames;}
// Seconds of a strip's lead-in (the frames before its `loop`); 0 without one. A move that carries on from another (a run after a dash,
// a landing, a swing) starts here so it does not replay the lean-in.
export function loopLead(name:string,anim:string,stage?:number){const a=strip(name,anim,stage);return a?.loop?a.loop[0]/a.fps:0;}
// Gameplay timing (attack length, intros, impact frame) is data only so headless runs match the browser. A stage form that has not
// animated a strip yet borrows the base form's timing, so combat plays identically while the art catches up.
function timing(name:string,anim:string,stage?:number){return form(name,stage)?.anims[anim]??SPRITES[name]?.anims[anim];}
// Seconds from the start of a strip to its impact frame; 0 if none.
export function animImpact(name:string,anim:string,stage?:number){const a=timing(name,anim,stage);return a?.impact?a.impact/a.fps:0;}
// Seconds a one-shot animation runs; 0 if this kaiju has no such strip (callers then skip it).
// Frame index from which a strip spins about its pivot (the dive's spike ball); null when it does not spin.
export function spinFrom(name:string,anim:string,stage?:number){const a=timing(name,anim,stage);return a?.spinFrom!=null?a.spinFrom/a.fps:null;}
export function animDuration(name:string,anim:string,stage?:number){const a=timing(name,anim,stage);return a?a.frames/a.fps:0;}
// Where a carried prop's bottom-centre sits in this frame, relative to the feet origin in unflipped, unscaled sprite units (the caller
// applies facing and Stage scale). Null when the strip has no hold points or its art is not loaded (the caller keeps its fallback).
// Time into an aim strip that shows the frame whose head angle is nearest `angle` (degrees above level); 0 when it has no angles.
export function aimTime(name:string,anim:string,angle:number,stage?:number){const a=pick(name,anim,stage)?.a;if(!a?.angles)return 0;
 let best=0;a.angles.forEach((v,i)=>{if(Math.abs(v-angle)<Math.abs(a.angles![best]-angle))best=i;});return (best+.5)/a.fps;}
// True when the strip carries its prop in the jaws (`bite`): the hold point is where the teeth close, not the prop's bottom-centre.
export function holdBite(name:string,anim:string,stage?:number){return !!pick(name,anim,stage)?.a.bite;}
// Frame row the feet stand on: `feet` when the strip has room under them (rocket flames), else the bottom row.
const footRow=(a:Strip,h:number)=>a.feet??h-1;
// Frame x that sits on the kaiju's origin: the strip's anchor (one per frame if it drifts), else the frame centre.
function anchorAt(a:Strip,f:number,fw:number){const v=a.anchor;return v==null?fw/2:typeof v==='number'?v:v[Math.min(f,v.length-1)];}
export function holdPoint(name:string,anim:string,t:number,stage?:number,key:'hold'|'pivot'|'mouth'='hold'):[number,number]|null{
 const p0=pick(name,anim,stage),s=p0?.f,a=p0?.a;if(!s||!a?.[key]||a!==s.anims[anim])return null;
 const c=cell(a.src)!,fw=c.w/a.frames,k=s.width/(256*(a.scale??1)),f=spriteFrame(name,t,anim,stage);
 const p=(typeof a[key][0]==='number'?a[key]:(a[key] as number[][])[f]) as number[];
 return [(p[0]-anchorAt(a,f,fw))*k,-(footRow(a,c.h)-p[1])*k];}
// How tall the art of a strip's first frame stands above the feet, in the units drawSprite draws in (multiply by the draw size):
// the top of its opaque pixels, not the frame's empty headroom. Null until the strip has loaded, or where there is no DOM. Cached.
const artTall=new Map<string,number>();
export function artHeight(name:string,anim='idle',stage?:number):number|null{
 const p0=pick(name,anim,stage);if(!p0||typeof document==='undefined')return null;const {f:s,a}=p0,c=cell(a.src);if(!c)return null;
 const key=`${a.src}`;if(artTall.has(key))return artTall.get(key)!;
 const fw=Math.round(c.w/a.frames),cv=document.createElement('canvas');cv.width=fw;cv.height=c.h;const g=cv.getContext('2d',{willReadFrequently:true});if(!g)return null;
 g.drawImage(c.img,c.x,c.y,fw,c.h,0,0,fw,c.h);const d=g.getImageData(0,0,fw,c.h).data;let top=c.h;
 for(let i=3;i<d.length;i+=4)if(d[i]>0){top=Math.floor((i>>2)/fw);break;}
 const h=(footRow(a,c.h)+1-top)*s.width/(256*(a.scale??1));artTall.set(key,h);return h;}
// Any point of a frame (frame px) as an offset from the feet, like holdPoint; for effects that come off fixed spots of the art.
export function framePoint(name:string,anim:string,t:number,stage:number|undefined,p:[number,number]):[number,number]|null{
 const p0=pick(name,anim,stage),s=p0?.f,a=p0?.a;if(!s||!a||a!==s.anims[anim])return null;
 const c=cell(a.src);if(!c)return null;const fw=c.w/a.frames,k=s.width/(256*(a.scale??1)),f=spriteFrame(name,t,anim,stage);
 return [(p[0]-anchorAt(a,f,fw))*k,-(footRow(a,c.h)-p[1])*k];}
// Draws at the current origin (feet) in the caller's scaled space; flipping and Stage scale come from the caller's transform.
export function drawSprite(ctx:CanvasRenderingContext2D,name:string,t=0,anim='idle',stage?:number,glow=0,haze=0){if(!hasSprite(name,stage))return false;
 const {f:s,a}=pick(name,anim,stage)!,c=cell(a.src)!,img=c.img,fw=c.w/a.frames,k=s.width/(256*(a.scale??1)),w=fw*k,h=c.h*k;
 const smooth=ctx.imageSmoothingEnabled,fi=spriteFrame(name,t,anim,stage),sx=c.x+fi*fw,sy=c.y,fh=c.h,dx=-anchorAt(a,fi,fw)*k,dy=-(footRow(a,c.h)+1)*k;
 // Enlarged sprites (Stage 3, title art): nearest-neighbour at a non-integer zoom doubles some source pixels and not others, so
 // lines change thickness and crawl as the sprite moves. Scale up by a whole number first, then smooth down to the target size.
 const m=ctx.getTransform?.(),zoom=m?Math.hypot(m.a,m.b)*k:0,even=zoom>1.01?evenPixels(img,sx,sy,fw,fh,Math.ceil(zoom)):null;
 if(even){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(even,0,0,even.width,even.height,dx,dy,w,h);}
 else{ctx.imageSmoothingEnabled=false;ctx.drawImage(img,sx,sy,fw,fh,dx,dy,w,h);}
 if(glow>0){const g=plateLayer(a.src,img,sx,sy,fw,fh,Math.min(PLATE_SEGMENTS,Math.ceil(glow*PLATE_SEGMENTS)));if(g){ctx.imageSmoothingEnabled=false;ctx.drawImage(g,0,0,fw,fh,dx,dy,w,h);}}
 // haze: every plate lit at once, faintly (Atomotitan's banked plate charge at rest), at this alpha.
 if(haze>0&&glow<=0){const g=plateLayer(a.src,img,sx,sy,fw,fh,PLATE_SEGMENTS);if(g){const al=ctx.globalAlpha;ctx.globalAlpha=al*Math.min(1,haze);ctx.imageSmoothingEnabled=false;ctx.drawImage(g,0,0,fw,fh,dx,dy,w,h);ctx.globalAlpha=al;}}
 ctx.imageSmoothingEnabled=smooth;return true;}
// Atomotitan's plate charge: his rust-orange dorsal plates light up crystal magenta in PLATE_SEGMENTS steps from tail to head. The game
// draws it over whatever strip is playing, so no art needs lit variants. Plate pixels are found by colour; "tail to head" is the frame's
// x - y (tail low-left, head high-right, standing or clinging), spread over that frame's plates. Each lit layer is built once and cached.
const PLATE_SEGMENTS=5,PLATE_RAMP=[[0xb2,0x5f,0x9c],[0xd4,0x6f,0xae],[0xf2,0x91,0xca],[0xff,0xbe,0xdf]],plateCache=new Map<string,HTMLCanvasElement|null>();
function plateLayer(src:string,img:HTMLImageElement,sx:number,sy:number,fw:number,fh:number,lit:number){
 const key=`${src}|${sx}|${sy}|${lit}`;if(plateCache.has(key))return plateCache.get(key)!;
 if(typeof document==='undefined'){plateCache.set(key,null);return null;}
 const c=document.createElement('canvas');c.width=Math.round(fw);c.height=fh;const g=c.getContext('2d',{willReadFrequently:true});if(!g){plateCache.set(key,null);return null;}
 g.drawImage(img,sx,sy,fw,fh,0,0,fw,fh);const d=g.getImageData(0,0,c.width,fh),p=d.data,on:number[]=[];let lo=1e9,hi=-1e9;
 for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2];if(isPlatePixel(r,gg,b,p[i+3])){const q=i>>2,v=(q%c.width)-Math.floor(q/c.width);on.push(i,v);lo=Math.min(lo,v);hi=Math.max(hi,v);}}
 const keep=new Uint8Array(p.length>>2);
 for(let n=0;n<on.length;n+=2){const i=on[n],u=hi>lo?(on[n+1]-lo)/(hi-lo):0;if(u<=lit/PLATE_SEGMENTS+1e-6){const lum=(p[i]+p[i+1]+p[i+2])/3,k=Math.max(0,Math.min(3,Math.floor((lum-50)/45)));
  [p[i],p[i+1],p[i+2]]=PLATE_RAMP[k];keep[i>>2]=1;}}
 for(let q=0;q<keep.length;q++)if(!keep[q])p[q*4+3]=0;
 g.putImageData(d,0,0);plateCache.set(key,c);return c;}
// A plate pixel: strongly red-orange (red at least 1.9x green) with blue well under green. That takes the rust plates of Stages 1-2 and
// the saturated orange of Stage 3, and leaves out Stage 3's salmon belly and tail underside (red ~1.7x green) and the pink inside the
// jaws (blue about equal to green), which the old looser test lit magenta.
export function isPlatePixel(r:number,g:number,b:number,a:number){return a>0&&r>110&&r>=1.9*g&&b<=.85*g;}
let scratch:HTMLCanvasElement|null=null;
// One frame of a strip, enlarged n times with hard pixel edges, on a reused scratch canvas. Null where there is no DOM (headless tests).
function evenPixels(img:HTMLImageElement,sx:number,sy:number,fw:number,fh:number,n:number){
 if(typeof document==='undefined')return null;
 scratch??=document.createElement('canvas');const W=Math.round(fw*n),H=fh*n;
 if(scratch.width!==W||scratch.height!==H){scratch.width=W;scratch.height=H;}
 const c=scratch.getContext('2d');if(!c)return null;
 c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);c.drawImage(img,sx,sy,fw,fh,0,0,W,H);return scratch;}
function art(ctx:CanvasRenderingContext2D,src:string|null){const c=src?cell(src):null;if(!c)return false;ctx.drawImage(c.img,c.x,c.y,c.w,c.h,0,0,960,540);return true;}
function box(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function polygon(ctx:CanvasRenderingContext2D,points:number[][],color:string){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
// Deliberately simple replaceable geometric stand-ins, not final sprite designs.
export function drawSilhouette(ctx:CanvasRenderingContext2D,name:string,x:number,y:number,size:number,t:number,locked=false,anim='idle',stage?:number,glow=0,haze=0){
 const index=name==='MechaKaiban'?7:Math.max(0,KAIJU.indexOf(name)),color=locked?'#172022':(rosterInfo(name)??ROSTER[0]).color;
 if(!locked&&hasSprite(name,stage)){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(size,size);drawSprite(ctx,name,t,anim,stage,glow,haze);ctx.restore();return;}
 ctx.save();ctx.translate(Math.round(x),Math.round(y+(locked?0:Math.sin(t*2)*1.5)));ctx.scale(size,size);
 if(index===0){polygon(ctx,[[-27,-12],[-38,-24],[-29,-25],[-34,-42],[-23,-38],[-22,-59],[-10,-48],[0,-65],[12,-48],[25,-38],[37,-25],[26,-12]],color);box(ctx,16,-35,29,13,color);box(ctx,36,-32,10,9,color);}
 if(index===1){polygon(ctx,[[-44,-8],[-23,-30],[-17,-57],[2,-67],[13,-50],[14,-33],[39,-43],[43,-27],[23,-16],[18,-3]],color);polygon(ctx,[[-17,-44],[-32,-65],[-7,-51]],color);box(ctx,9,-60,27,13,color);polygon(ctx,[[21,-60],[24,-74],[29,-60]],color);}
 if(index===2){polygon(ctx,[[-47,-11],[-25,-23],[-28,-36],[-15,-30],[-8,-47],[1,-33],[15,-44],[23,-28],[40,-27],[47,-17],[26,-9]],color);box(ctx,-25,-22,54,16,color);}
 if(index===3){box(ctx,-31,-43,54,35,color);box(ctx,12,-33,28,23,color);box(ctx,32,-26,14,13,color);polygon(ctx,[[29,-16],[41,-35],[41,-16]],locked?color:'#e1d5b9');polygon(ctx,[[-30,-40],[-25,-56],[-17,-40]],color);}
 if(index===4){polygon(ctx,[[-7,-40],[-42,-66],[-43,-36],[-7,-19]],color);polygon(ctx,[[6,-40],[37,-66],[40,-36],[6,-19]],color);box(ctx,-10,-52,20,45,color);box(ctx,-8,-65,17,16,color);box(ctx,-14,-77,3,18,color);box(ctx,11,-77,3,18,color);}
 if(index===5){polygon(ctx,[[-26,-6],[-25,-48],[-13,-64],[-5,-47],[5,-71],[17,-57],[24,-31],[34,-6]],color);for(let n=0;n<6;n++){const px=-39+n*15;polygon(ctx,[[px,-1],[px-7,-28-n%2*15],[px+2,-20],[px+8,-2]],color);}}
 // Atomotitan: a plain block body + head, a generic placeholder (no design yet, card 4).
 if(index===6){box(ctx,-24,-52,44,42,color);box(ctx,4,-66,22,16,color);}
 // MechaKaiban: a placeholder until his render (docs/MECHAKAIBAN_KIT.md): Kaiban's hunched gorilla block in steel, shoulder pod, chest reactor.
 if(index===7){box(ctx,-28,-50,50,38,color);box(ctx,10,-60,24,18,color);box(ctx,-34,-38,12,30,color);box(ctx,22,-38,12,30,color);box(ctx,-22,-62,16,12,locked?color:'#6f8396');
  if(!locked){box(ctx,-8,-40,10,10,'#f291ca');box(ctx,-6,-38,6,6,'#ffbedf');box(ctx,-30,-12,10,4,'#5a6a7a');box(ctx,14,-12,10,4,'#5a6a7a');}}
 if(index!==5){box(ctx,-25,-11,13,12,color);box(ctx,10,-11,15,12,color);}
 if(!locked&&index!==7){box(ctx,index===3?29:index===2?35:18,index===4?-59:index===5?-45:index===1?-55:index===2?-23:-31,4,3,index===5?'#c9fbb1':'#f0b3d0');}
 ctx.restore();
}
function ruins(ctx:CanvasRenderingContext2D,color:string,ground=420){
 for(let n=0;n<17;n++){const x=n*63-12,h=55+(n*43%155);polygon(ctx,[[x,ground],[x,ground-h],[x+16,ground-h+14],[x+29,ground-h-5],[x+47,ground-h+8],[x+49,ground]],color);}
}
export function drawMenuBackdrop(ctx:CanvasRenderingContext2D,t:number){if(art(ctx,ART_SLOTS.menu))return;
 box(ctx,0,0,960,540,'#152125');box(ctx,0,220,960,220,'#343b35');ruins(ctx,'#27302f',414);
 for(let n=0;n<13;n++){const x=40+n*75,y=360-(n*31%100);polygon(ctx,[[x-16,y+30],[x-7,y-18],[x+2,y+5],[x+11,y-31],[x+20,y+30]],'#996d50');polygon(ctx,[[x-7,y+30],[x+1,y-4],[x+10,y+30]],'#c18f63');}
 box(ctx,0,416,960,124,'#182725');
 for(const [x,h] of [[40,123],[135,65],[790,88],[900,143]]){polygon(ctx,[[x-29,540],[x-24,540-h*.5],[x,540-h],[x+26,540-h*.6],[x+39,540]],'#a85f88');polygon(ctx,[[x-8,540],[x,540-h+9],[x+13,540-h*.6]],'#eb9ec8');}
 box(ctx,0,0,960,540,'#0c171544');
}
export function drawIntro(ctx:CanvasRenderingContext2D,elapsed:number){const scene=introScene(elapsed);if(art(ctx,ART_SLOTS.intro[scene]))return;
 box(ctx,0,0,960,540,scene<2?'#101f2d':'#263936');
 if(scene===0){for(let i=0;i<44;i++)box(ctx,(i*173+29)%960,(i*97+13)%390,2,2,'#c1d2cb');polygon(ctx,[[120,65],[590,250],[553,283]],'#a88883');polygon(ctx,[[476,240],[585,266],[556,298],[513,286]],'#e5b4a5');ctx.fillStyle='#607f80';ctx.beginPath();ctx.arc(780,535,260,Math.PI,Math.PI*2);ctx.fill();}
 if(scene===1){box(ctx,0,315,960,225,'#6c7c6e');polygon(ctx,[[80,540],[280,300],[450,410],[600,280],[890,540]],'#3d5b52');polygon(ctx,[[460,360],[490,160],[523,348],[680,278],[584,405],[790,460],[550,455],[460,523],[410,445],[250,425],[404,389],[297,270]],'#d8a18a');}
 if(scene===2){box(ctx,0,370,960,170,'#59675a');polygon(ctx,[[230,465],[350,367],[622,367],[750,465]],'#2a443d');for(const [x,h] of [[380,105],[480,220],[575,135]]){polygon(ctx,[[x-30,450],[x-26,450-h*.6],[x,450-h],[x+32,450-h*.6],[x+38,450]],'#b8749b');polygon(ctx,[[x-5,447],[x,450-h+10],[x+14,450-h*.55]],'#ffd0e5');}}
 if(scene===3){box(ctx,0,220,960,280,'#7b9284');ruins(ctx,'#3e5853',442);drawSilhouette(ctx,'Mogurodon',480,466,3.4,0);}
 const within=elapsed%3,fade=Math.max(0,.35-within)/.35;box(ctx,0,0,960,540,`rgba(9,17,23,${fade})`);
}
export function drawEnding(ctx:CanvasRenderingContext2D,name:string){if(art(ctx,ART_SLOTS.endings[name]))return;
 const index=Math.max(0,KAIJU.indexOf(name));box(ctx,0,0,960,540,['#475952','#624c41','#4b5d4c','#63574a','#514d62','#37574c'][index]);box(ctx,0,150,960,320,'#718276');ruins(ctx,'#344e46',440);drawSilhouette(ctx,name,720,455,4,0);box(ctx,0,435,960,105,'#253d34');box(ctx,0,0,960,540,'#0b171755');
}

// Pause-menu move list. `keys` notation: '+' held together, '/' alternatives, '›' in sequence (rendered as key caps).
// Signature moves differ per kaiju; combat and controls are shared. Only Mogurodon's dive art spins, so only he rolls.
export type MoveEntry={keys:string,name:string,desc:string};
export type MoveSection={title:string,moves:MoveEntry[]};
// Named basics (light combo, heavy, pound) per kaiju: [name, move-list description]. The names follow each kaiju's strips; where a
// later stage swaps the body (Kaiban's tusks for fists, Myrmex's bites for scythes) the description says so. '' is the unnamed fallback.
const HEAVY_CHARGE='Hold to charge (up to 1.5s), release to smash. Charged heavies hit far harder.';
const POUND_RULE='On a rooftop it hammers the building under your feet; the third pound in a row is the biggest.';
const BASICS:Record<string,{light:[string,string],heavy:[string,string],pound:[string,string]}>={
 '':{light:['Light combo','Three-hit string; the third hit is the big one.'],heavy:['Heavy',HEAVY_CHARGE],pound:['Pound',`Beat down on whatever you stand on. ${POUND_RULE}`]},
 MechaKaiban:{
  light:['Hydraulic Punches','Two hammer punches, then a two-fisted overhead smash, with thrusters firing on every swing. Three-hit string; the smash is the big one.'],
  heavy:['Thruster Stampede','Hold to brace while the thrusters build up thrust (nothing knocks you out of it), release to shoulder-check forward a short way through everything in front of you. More thrust: harder, further, more knockback.'],
  pound:['Boots-Down Slam',`A hop on the boots and down onto both fists. ${POUND_RULE}`]},
 Mogurodon:{
  light:['Quarry Claws','Near paw swipe, far paw swipe, then a lunging bite. Three-hit string; the bite is the big one.'],
  heavy:['Bedrock Breaker',`He rears up onto his hind legs, strains while you hold, then drives both forepaws down. ${HEAVY_CHARGE}`],
  pound:['Aftershock',`Beat down on whatever you stand on. ${POUND_RULE}`]},
 Tlézcatl:{
  light:['Obsidian Rake','A raking claw, a second strike (a lunging bite at Stage 1, a hooking rake later), then the finisher (his scorpion tail cracking down at Stage 1, a lunging bite later). Three-hit string; the third is the big one.'],
  heavy:['Caldera Crash','He rears up with his crest bursting into flame, then crashes chest and claws into the street. On the ground the crash splashes lava out both ways and leaves a burning pool; charged, it hits far harder and splashes more. Hold to charge (up to 1.5s), release to smash.'],
  pound:['Forge Hammer',`Crash down on whatever you stand on. ${POUND_RULE}`]},
 Belial:{
  light:['Caustic Rake','Forward claw swipe, backhand rake, then a gaping lunge that snaps shut in a puff of acid. Three-hit string; the bite is the big one.'],
  heavy:['Sulfur Scythe',`His bladed tail curls up over his back and quivers while you hold, then whips over his head and slashes down in front of him. ${HEAVY_CHARGE}`],
  pound:['Brimstone Stamp',`Bring the tail down on whatever you stand on. ${POUND_RULE}`]},
 Kaiban:{
  light:['Tusk & Knuckle','Stage 1 fights with the tusks: a hooking tusk swipe, a headbutt, a low goring lunge. From Stage 2 he fights with his fists: hammer, hammer or hook, then a double-fist smash. Three-hit string; the third is the big one.'],
  heavy:['Landslide',`He braces and shudders with power while you hold, then lets it go: a tusk gore at Stage 1, a lunging tusk uppercut at Stage 2, both fists swung over the top into the street at Stage 3. ${HEAVY_CHARGE}`],
  pound:['Juggernaut Stomp',`Rear up and stamp down on whatever you stand on. ${POUND_RULE}`]},
 Myrmex:{
  light:['Hive Fury','Snap, bite, then the sting: Stage 1 curls the abdomen under him and sprays venom forward, Stage 2 lashes the tail over his back, and Stage 3 trades the bites for scythe stabs. Three-hit string; the sting is the big one.'],
  heavy:['Venom Lance',`He cocks the stinger while a drop of venom swells on it, then drives it into the street in a splash of venom. ${HEAVY_CHARGE}`],
  pound:['Stinger Stomp',`Stab down into whatever you stand on. ${POUND_RULE}`]},
 Sargathoth:{
  light:['Frond Lash','Swipe, backhand, then a whip of kelp blades. Each lash reaches well past a normal swipe, and the whip wraps small units and pulls them in instead of knocking them back.'],
  heavy:['Undertow',`He swells up like a wave and comes crashing down, sending a surge rolling along the street ahead. Charged close to full, the crash also throws Kelp Snares out across the street. He can't be staggered while charging. ${HEAVY_CHARGE}`],
  pound:['Snare Stomp',`Stomp down with the holdfast, leaving a Kelp Snare just in front of him on the street: anything that walks into it is Tangled. ${POUND_RULE}`]},
};
export function moveList(kaiju:string):{moves:MoveSection[],controls:MoveSection[]}{
 const slam:MoveEntry={keys:'SPACE › S',name:'Slam',desc:'Dive straight down from the air. Hits the roof or street you land on plus everything nearby, harder the further you fell. A roof that gives way keeps you falling into whatever is below.'};
 const signature:MoveEntry[]=kaiju==='Mogurodon'?[
  {keys:'L',name:'Tremor Slam',desc:'On the ground: a forward rupture that tears along the street, piercing everything in its path.'},
  {keys:'U',name:'Seismic Rupture',desc:'Full meter. Howl, crash down and pound out shockwaves both ways. Invulnerable while it lasts.'},
  {keys:'SHIFT+A/D › S',name:'Cannonball',desc:'While running, curl into a spike ball and bowl forward through troops, cars and newsstands. Ricochets off the first wall, bursts out at the second. Keep tapping S to stay curled up and keep rolling.'},
  {keys:'SPACE › S › A/D',name:'Cannonball Slam',desc:'Dive as a spinning spike ball. Touch a direction any time in the fall (or dive out of a running jump) and you keep rolling when you land.'},
  {keys:'L',name:'Quill (air / wall)',desc:'Airborne or clinging: flick a single quill. His only anti-air ranged attack.'}]
 :kaiju==='Tlézcatl'?[
  {keys:'L',name:'Flame Jet',desc:'On the ground: hold to breathe a cone of fire that burns everything in it, troops, vehicles, aircraft and incoming rockets alike, until it hits a building or the street. A tap gives a short burst. Drains the flame bar; run it dry and it has to cool off.'},
  {keys:'L+W/S',name:'Aim the jet',desc:'While breathing, hold W to tilt the flame up at aircraft or S to sweep it down across the street. He can creep and turn while he breathes.'},
  {keys:'U',name:'Eruption',desc:'Full meter. He balls up as the pressure builds, then rears up and explodes, blasting everything in a huge circle around him. Molten rock thrown out by the blast rains down all around, leaving burning pools. Invulnerable while it lasts.'},
  {...slam,name:'Magma Dive',desc:'Dive head-first. The crash splashes molten globs out both ways and leaves burning lava pools on the street that scorch anything standing in them, on top of the slam itself.'},
  {keys:'L',name:'Single shot (air / wall)',desc:'Airborne or clinging: fire one shot.'}]
 :kaiju==='Belial'?[
  {keys:'L',name:'Acid Vomit',desc:'On the ground: hold to spew an arcing stream of acid. It flies over troops and low cover and lands where it lands: on a wall, a rooftop or the street, where it leaves a puddle that eats anything standing in it. The gland drains as you spew, and the arc sags and lands nearer as it does. Run it dry and he gags until it refills.'},
  {keys:'L+W/S',name:'Aim the arc',desc:'While spewing, hold W to lob the arc higher (further, onto roofs, up at aircraft) or S to flatten it into a short, fast spray. He can walk at half speed while he spews, to hold the stream on one target.'},
  {keys:'L',name:'Corrosion',desc:'Anything the acid touches corrodes: it keeps taking damage and takes more from every hit. Keep the stream on it to stack it up to three times. A fully corroded building gives way long before it should, and corroded tanks and APCs lose their armour.'},
  {keys:'U',name:'Acid Deluge',desc:'Full meter. His gland swells as he heaves, then he rears up and retches a geyser of acid into the sky. It comes back down as a downpour far out on both sides, soaking everything it lands on in full corrosion: buildings give way, troops and aircraft dissolve, and the street is left pooled with acid. Invulnerable while it lasts.'},
  {...slam,name:'Acid Pounce',desc:'Dive claws-first. The impact bursts his gland: everything the slam hits is corroded twice over (three times from a big drop), and a street landing leaves a row of acid puddles, on top of the slam itself.'},
  {keys:'L',name:'Single shot (air / wall)',desc:'Airborne or clinging: fire one shot.'}]
 :kaiju==='Kaiban'?[
  {keys:'L',name:'Debris Shotgun',desc:'On the ground: scoop the street and fling a fan of rock chunks. Devastating point-blank, spreads out at range.'},
  {keys:'U',name:'Stampede',desc:'Full meter. A bellow blasts back anything close, then a head-down charge out and back flattens every building it touches.'},
  {keys:'SHIFT+A/D',name:'Gore Charge',desc:'His run is a head-down tusk charge. Ramming a building with a running start hits far harder than a normal barge (back off and charge again for another hit), troops get thrown, and cars get flipped up over his tusks.'},
  {...slam,name:'Meteor Drop',desc:'Dive tusks- or fists-first. The landing cracks the ground and hurls a ring of rock chunks out both ways, on top of the slam itself.'},
  {keys:'L',name:'Single shot (air / wall)',desc:'Airborne or clinging there is no street to scoop: fire one shot.'}]
 :kaiju==='Sargathoth'?[
  {keys:'L',name:'Kelp Line',desc:'On the ground: hold to lash a kelp strand out low along the street. It latches the first troop, vehicle, building or rival it reaches and Tangles it. Anchored in Holdfast it reaches further.'},
  {keys:'L › L',name:'Reel',desc:'Tap L again just after the line latches to yank the target in: troops and cars land Tangled at his feet, ready to grab; the rival is dragged closer and staggered; a building has a chunk of façade torn off.'},
  {keys:'S (hold)',name:'Holdfast',desc:'Stay crouched on the ground and he anchors: he takes far less damage, shrugs off stagger and knockback, and regrows in water or rain.'},
  {keys:'U',name:'Verdant Eruption',desc:'Full meter, planted. The street floods, then a skyline-tall kelp forest bursts up and races out both ways, Tangling and hoisting everything it reaches and snatching aircraft out of the sky. Then the Undertow: the forest collapses and the water drags everything still Tangled back to his feet, leaving the street flooded and strewn with Kelp Snares. Invulnerable while it lasts.'},
  {...slam,name:'Anchor Drop',desc:'Swing a ship\'s anchor under him and land on it. Ground units in the landing zone are Tangled and the chain lays Kelp Snares to either side; off a big drop the buildings it hits are Tangled too, on top of the slam itself.'},
  {keys:'L',name:'Bladder Bomb (air / wall)',desc:'Airborne or clinging: lob a gas bladder that pops into a cloud of toxic bloom. It chokes aircraft and slows their wind-up. His anti-air.'}]
 :kaiju==='Myrmex'?[
  {keys:'SPACE › SPACE › SPACE',name:'Wing Beat',desc:'He can\'t fly, but his jump is huge, and in the air he can beat his wings for two more jumps before he has to touch down. They come back as soon as he lands or grabs a wall.'},
  {keys:'SPACE (hold)',name:'Glide',desc:'He floats down far more gently than anyone else; hold Space on the way down to glide even slower and cover more ground.'},
  {...slam,name:'Sting Dive',desc:'Dive head-first out of the air and stab the stinger into whatever you land on. The impact bursts into a poison cloud (bigger the further you fell) and, on the street, a venom puddle, on top of the slam itself.'},
  {keys:'L (hold)',name:'Venom Bomb',desc:'Hold to brew a bubble of venom on the stinger (it swells the longer you hold, and you can still creep or float), release to fling it. It bursts on the first thing it hits into a big poison cloud that hangs and drifts for several seconds: every trooper, aircraft or rival inside is poisoned and keeps taking damage. A fuller bomb flies further and makes a bigger cloud. Works on the ground, in the air and on a wall.'},
  {keys:'L+W',name:'Lob',desc:'Hold W as you release to lob the bomb higher and further, over cover and onto rooftops.'},
  {keys:'U',name:'The Swarm',desc:'Full meter. He hunches as his abdomen swells, rears up and it bursts open, releasing a swarm of venomous drones. They hunt down every trooper, aircraft and the rival nearby, stinging and poisoning them, and chew on buildings when there is nothing alive to sting. The swarm keeps going for a few seconds after he settles. Invulnerable while he summons it.'}]
 :kaiju==='MechaKaiban'?[
  {keys:'L (tap)',name:'Miniguns',desc:'A burst of tracer rounds from the arm guns. Shreds troops, cars and aircraft; only chips at buildings. Uses ammo (the AMMO bar).'},
  {keys:'L (hold) › A/D',name:'Missile Lock',desc:'Hold to put a reticle on the nearest enemy in front; A/D step it to the next enemy left or right (you stand still while you lock). Release once the lock fills and the missile homes in; release early and it flies off unguided. It explodes, hitting everything around the target. Four missiles a block (the pips).'},
  {keys:'SPACE (hold)',name:'Rocket Boots',desc:'Keep Space held after a jump and the boots fire: fly up and steer with A/D. About six seconds of fuel, which recharges whenever you are not flying. While flying you can only use L.'},
  {keys:'U',name:'Chest Beam Cannon',desc:'Full meter. The chest opens and the reactor fires a massive Fission Beam straight across the screen, through every building in its line. Fires standing or in the air; the boots hold you in place.'},
  {...slam,name:'Rocket Dive',desc:'The boots fire downward and he drives fists-first into whatever is below, on top of the slam itself.'},
  {keys:'DEPOT',name:'Munitions depots',desc:'Smash a munitions depot to reload half your missiles and half your ammo.'}]
 :[
  {keys:'L',name:'Spine',desc:'A horizontal ranged spine.'},
  {keys:'U',name:'Seismic Rupture',desc:'Full meter. Shockwaves both ways while invulnerable (shared preview Ultimate).'},
  slam];
 const basics=BASICS[kaiju]??BASICS[''];
 return {
  moves:[{title:'Signature',moves:signature},{title:'Combat',moves:[
   {keys:'J › J › J',name:basics.light[0],desc:basics.light[1]},
   {keys:'K',name:basics.heavy[0],desc:basics.heavy[1]},
   {keys:'S+J',name:basics.pound[0],desc:basics.pound[1]},
   {keys:'H',name:'Grab',desc:'Pick up a car, wreck, enemy vehicle, lamppost or barricade. At Stage 3, whole small buildings.'},
   {keys:'H/J/K',name:'Throw',desc:'Throw what you are carrying. Hold W to lob it upward at aircraft.'},
   {keys:'J',name:'Wall punch',desc:'While clinging to a building: punch into the wall without letting go.'},
   {keys:'SHIFT+A/D',name:'Shoulder barge',desc:'Run into a building with a running start to slam it (back off and charge again to repeat); troops in your path get bowled over.'},
   {keys:'I',name:'Super',desc:'Stage 3 at full HP with a full Super charge: ~20 seconds of extra damage, speed and toughness.'}]}],
  controls:[{title:'Movement',moves:[
   {keys:'A/D',name:'Move',desc:'Walk left and right.'},
   {keys:'SHIFT+A/D',name:'Run',desc:'Hold Shift, or double-tap A/D (the double-tap opens with a dash). A running jump carries the speed.'},
   {keys:'SPACE',name:'Jump',desc:'Jump. Jump height grows a little as you evolve.'},
   {keys:'S',name:'Crouch',desc:'Duck low. Crouched L fires low.'}]},
  {title:'Climbing',moves:[
   {keys:'W',name:'Climb',desc:'Grab the building beside you. W/S climb up and down; you hang in place when idle and mantle onto the roof at the top.'},
   {keys:'SPACE › A/D',name:'Leap-grab',desc:'Jump into a wall while holding toward it to catch it. Near the top you pull straight up onto the roof.'},
   {keys:'A/D',name:'Climb by pushing',desc:'While clinging, pushing into the wall climbs just like W.'},
   {keys:'SPACE',name:'Hop off',desc:'While clinging: hop off the wall. Hold the direction away from it to leap off at run speed.'}]},
  {title:'Game',moves:[{keys:'ESC',name:'Pause',desc:'Pause, restart or quit; this list lives here.'}]}]};
}
