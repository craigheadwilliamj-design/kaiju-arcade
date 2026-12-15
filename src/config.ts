// City scale: every building and every authored x position (buildings, street crowds, parked cars, spawns) is multiplied by
// this at load, so buildings sit at the same proportion to the troop-sized civilians and patrol-car-sized traffic, and blocks get
// this much longer. Size-based rules below (lift, topple) are scaled with it so they still pick out the same buildings.
export const CITY_SCALE=1.4;
// Provisional M1 values. Future balance changes belong here.
export const CONFIG = {
 cityScale:CITY_SCALE,
 width:960,height:540,ground:435,screenCount:4,moveSpeed:205,crouchHeight:38,
 playerWidth:48,playerHeight:69,gravity:1250,jumpVelocity:530,climbSpeed:230,
 lightDamage:30,heavyDamage:68,rangedDamage:23,attackCooldown:.28,
 heavyCooldown:.62,rangedCooldown:.48,projectileSpeed:540,
 meleeReach:76,exitThreshold:.75,perfectBonus:1500,
 cameraSpeed:5,maxDelta:.04,collapseDuration:.7,particleCap:180,
 // Kaiju sprites are drawn this far below the physics floor so their feet sit on the road, not the curb line.
 spriteDrop:8,
 // Fixed world zoom (1 = native 960px view), anchored on the street line. Held constant at every stage so growth reads
 // as the kaiju getting bigger against the city, and wide enough to show the street around a Stage 3 kaiju; the camera follows a climb up with no ceiling.
 zoom:.5,
};

// Provisional M2 combat/evolution tuning; these are implementation defaults.
export const COMBAT = {
 maxHP:100,startHP:34,up:[50,92],down:[36,74],stageScale:[1,1.4,2.8],
 stageDamage:[1,1.25,1.55],stageResistance:[1,.9,.8],transformSeconds:1,
 comboTimeout:.8,inputBuffer:.15,comboDamage:[1,1.1,1.7],comboKnockback:[70,95,200],
 maxCharge:1.5,chargeSlow:.3,chargeDamageBonus:1.6,heavyKnockback:220,
 ultimateMax:100,ultimateGain:.14,ultimateDuration:2.4,ultimatePulse:.24,
 ultimateDamage:58,ultimateSpeed:540,ultimateRange:1100,
 // Mogurodon's grounded ranged (Tremor Slam): one forward mini-rupture that pierces along the street. Size/range grow with sqrt(stage scale).
 tremorDamage:32,tremorSpeed:600,tremorRange:400,tremorCooldown:.7,tremorKnockback:150,tremorSize:.8,
 // Kaiban's grounded ranged (Debris Shotgun): on the scoop's impact frame his tusks fling a fan of rock chunks up and forward, the flat
 // ones fast and the high ones lobbed. Each chunk stops on the first thing it hits, so point-blank most land on one target and at range
 // they spread out or sail over it (short range, big damage up close). Speeds and lifetime grow with sqrt(stage scale).
 debrisCount:6,debrisDamage:10,debrisSpeed:[420,560],debrisAngle:[8,55],debrisGravity:1100,debrisLife:.75,debrisCooldown:.75,debrisKnockback:70,
 // Kaiban's Ultimate (Stampede): a bellow blast on the roar's impact frame, then a head-down charge out stampedeReach (times the stage scale, so Stage 2/3 charge further and faster) and back (speed is
 // set so the run fills the rest of the Ultimate; at Stage 1 shorter than Seismic Rupture's ultimateRange, but every building it touches is destroyed
 // outright like a train ran through it). Units, vehicles and the rival take stampedeDamage once per pass.
 stampedeReach:560,stampedeDamage:300,stampedeKnockback:320,stampedeCrunch:.05,bellowRange:260,bellowDamage:20,
 // Tlézcatl's Ultimate (Eruption): planted. He balls up for eruptCharge seconds while the pressure builds (glow, shudder, embers
 // drawn in), rears up, and on the roar's impact frame explodes: a true circle of eruptBlastRange radius (x sqrt(stage scale)) round
 // his middle that hits everything inside it once for eruptBlastDamage with eruptBlastKnockback, aircraft and shots included. That
 // blast is the Ultimate. As a side effect it hurls eruptGlobs molten globs out of the fireball in one burst; they are not aimed:
 // each picks a random landing spot out to eruptRange (x sqrt(scale)) either side, flies eruptFlight seconds under eruptGravity and
 // hits the first thing it falls onto (never on the way up) for eruptGlobDamage, leaving an eruptPool-wide lava pool on the street
 // that burns for eruptPoolSeconds. All of it is Ultimate damage, so it never refills the meter.
 eruptCharge:1,eruptBlastRange:270,eruptBlastDamage:320,eruptBlastKnockback:420,
 eruptGlobs:30,eruptRange:820,eruptFlight:[.9,1.5],eruptGravity:1900,eruptGlobDamage:30,eruptGlobSize:10,eruptPool:60,eruptPoolSeconds:3.5,eruptPoolDamage:8,
 // Tlézcatl's grounded ranged (Flame Jet): hold L to breathe a cone of fire from the jaws. A fuel bar drains over jetSeconds of
 // breathing and refills at jetRegen per second; running it dry locks the jet until it is back to jetRelight. A tap still breathes for
 // jetMinBurst. Everything inside the cone takes jetDamage every jetTick (pierces); the cone stops at the first building and at the
 // street. W/S tilt it up to jetUp / down to jetDown degrees at jetTurn deg/s. Length and width grow with sqrt(stage scale). He creeps
 // at jetSlow walking speed while breathing. Past the aim strip's top angle the head holds its last frame while the flame keeps tilting,
 // so he can torch a hovering helicopter; aircraft caught in the cone take jetAirMult damage (fire shreds rotors and wings).
 jetAirMult:1.6,
 jetSeconds:2,jetRegen:.5,jetRelight:.35,jetMinBurst:.25,jetMinStart:.08,jetTick:.12,jetDamage:7,jetKnockback:30,jetCarPush:.3,
 jetRange:260,jetWidth:[6,34],jetUp:58,jetDown:25,jetTurn:140,jetSlow:.25,jetCooldown:.2,
 // Atomotitan's grounded ranged (Fission Beam): hold L to charge (he draws his head back while the plates fill), release whenever to fire.
 // The charge (0..1, full after beamChargeTime s) sets how long the beam fires (beamFire s, from a tap to full) and how hard each tick
 // hits (beamDamage every beamTick, from a tap to full) and how thick it is (beamWidth). The beam is a straight line out of the jaws up
 // to beamRange (x sqrt(stage scale)), and never short of the screen's edge (offscreenReach, game.ts: a laser doesn't stop in mid-air; Atom Rave's
 // beams too): it pierces troops, aircraft and cars, and stops at the first building it meets or the street.
 // While it fires W/S swing it up to beamUp / down to beamDown degrees at beamTurn deg/s, and it stays where you leave it. It leaves
 // nothing behind (no fire, no status). He shuffles at beamSlow walking speed while charging or firing.
 beamChargeTime:1.4,beamFire:[.35,1.8],beamDamage:[5,13],beamTick:.1,beamWidth:[6,16],beamRange:520,beamUp:45,beamDown:35,beamTurn:80,
 beamKnockback:[20,70],beamAirMult:1.3,beamCarPush:.3,beamSlow:.15,beamCooldown:.5,
 // Plate charge (Atomotitan): landed melee hits and toppled buildings bank charge in his plates (0..1). It is a head start on the
 // Fission Beam: holding L starts the charge at plateHeadStart x the bank and fills from there, so a full bank lets a tap fire a full beam.
 // Releasing spends the bank (a charge snuffed before release keeps it). The plates show the beam's charge while it charges and fires;
 // at rest a bank shows as a faint even pulse over every plate (plateHaze: [at an empty bank, at a full one] alpha).
 plateHit:.06,plateBuilding:.15,plateHeadStart:1,plateHaze:[.22,.6],
 // Atomotitan's Ultimate (Atom Rave): planted. He hunches for raveCharge s while the plates flood with light, rears up roaring (the roar
 // strip) and on its impact frame every plate, the jaws and the tail fire beams at once, each sweeping its own arc (RAVE_BEAMS, game.ts)
 // up into aircraft, down into the street and both ways along the block until the settle strip starts. Each beam is a Fission Beam line
 // out to raveRange (x sqrt(stage scale)), raveWidth thick (the jaw beam raveJawWidth), stopping at the first building or the street, and
 // hits raveDamage every raveTick (aircraft x beamAirMult). As the settle starts, the final flare: everything within raveFlareRange of
 // his chest takes raveFlareDamage once.
 raveCharge:.5,raveRange:560,raveWidth:9,raveJawWidth:15,raveDamage:7,raveTick:.1,raveSweep:8,raveFlareRange:240,raveFlareDamage:60,raveFlareKnockback:360,
 // Lingering fire, kept on a short leash so it never burns the block down on its own. Where the flame washes along the street it
 // leaves fire patches (one per jetFireCell px, at most jetFireCap; patch width, flame height and burn zone grow with sqrt(stage scale)) that burn for jetFireSeconds after the flame leaves, jetFireDamage
 // every jetFireTick. Walls the flame touches catch the same way, in jetWallCell rows (x sqrt(stage scale)), so tilting across a wall
 // leaves a track of fire up it; each spot burns jetBurnSeconds. A burning building takes jetBurnDamage every jetBurnTick however many
 // spots it has, fire never spreads, at most jetWallCap spots on at most jetBurnCap buildings burn at once, and the afterburn alone
 // can't collapse a building: it smolders at 1 HP.
 jetFireSeconds:1.4,jetFireTick:.3,jetFireDamage:3,jetFireCell:36,jetFireCap:10,jetBurnSeconds:2.5,jetBurnTick:.3,jetBurnDamage:3,jetBurnCap:4,
 jetWallCell:18,jetWallCap:16,
 // Belial's grounded ranged (Acid Vomit): hold L to spew an arcing stream of acid from the jaws. The gland's pressure (0-1) drains over
 // vomitSeconds of spewing and refills at vomitRegen per second; running it dry gags him (the wind-down plays) and locks it until it is
 // back to vomitRelight. Pressure sets the launch speed, vomitSpeed[0] (empty) to [1] (full), so as the gland drains the arc sags and
 // where it lands walks back toward him; low pressure only loses range, it is still acid. The stream flies under vomitGravity, pierces
 // troops and aircraft it passes through and stops on the first building or the street (vomitDamage every vomitTick to whatever it
 // touches, plus a vomitSplash-radius splash where it lands). Untouched it lobs at vomitRest above level; W/S tilt it up to vomitUp or
 // down to vomitDown below level, at vomitTurn deg/s. Speeds, gravity and splash grow with sqrt(stage scale). He walks at vomitSlow while spewing.
 vomitSeconds:2.4,vomitRegen:.45,vomitRelight:.3,vomitMinBurst:.25,vomitMinStart:.08,vomitCooldown:.2,
 vomitSpeed:[170,520],vomitGravity:700,vomitRest:15,vomitUp:55,vomitDown:25,vomitTurn:140,vomitSlow:.5,
 vomitTick:.12,vomitDamage:4,vomitSplash:24,vomitAirMult:1,
 // Corrosion: a building, unit or the rival touched by the stream (or standing in a puddle) is corroded. Every corrodePerStack seconds
 // of contact adds a stack (the first contact gives one), up to corrodeMax; each new contact refreshes it to corrodeSeconds. A corroded
 // target takes corrodeDamage x stacks every corrodeTick and corrodeVuln x stacks more damage from everything; tanks and APCs also lose
 // armour (corrodeArmor more). At full stacks a building gives way once it is down to corrodeBreak of its HP.
 corrodePerStack:.4,corrodeMax:3,corrodeSeconds:6,corrodeTick:.3,corrodeDamage:1.5,corrodeVuln:.15,corrodeArmor:.25,corrodeBreak:.25,
 // Puddles: every patch of street the stream lands on becomes an acid puddle (one per vomitPuddleCell px, at most vomitPuddleCap) for
 // vomitPuddleSeconds that eats whatever stands in it for vomitPuddleDamage every vomitPuddleTick and corrodes it.
 vomitPuddleSeconds:4,vomitPuddleCell:30,vomitPuddleCap:14,vomitPuddleTick:.3,vomitPuddleDamage:3,
 // Belial's Ultimate (Acid Deluge): planted. He heaves for delugeCharge seconds while the gland swells, rears up, and on the roar's
 // impact frame retches a geyser of acid straight up out of sight. It spouts until the settle strip starts; delugeDelay after it
 // starts, the acid comes back down as rain: delugeDrops drops spread evenly over the spout's length, each landing at a random spot
 // out to delugeRange (x sqrt(stage scale)) either side of him and falling from the top of the view at delugeFall px/s under
 // delugeGravity. A drop hits the first thing it falls onto (aircraft, troops, vehicles, the rival, a roof, the street) for
 // delugeDamage and soaks it with delugeSoak corrosion stacks at once (up to corrodeMax), so a building caught in the downpour is
 // fully corroded within a few drops and gives way at corrodeBreak. On the street it splashes delugeSplash round the landing and
 // leaves an acid puddle (its own cap, delugePuddleCap). All of it, the corrosion it leaves behind included, is Ultimate damage, so
 // none of it refills the meter.
 // Myrmex's Ultimate (The Swarm): planted. He hunches for swarmCharge seconds while his abdomen swells and throbs, rears up, and on the
 // roar's impact frame his abdomen bursts open and releases swarmCount venomous drones from it (the roar strip's `mouth`). Each
 // drone lives swarmLife seconds, flying at swarmSpeed (x sqrt(stage scale)) after the nearest troop, aircraft or the rival within
 // swarmRange (else the nearest building), and stings for swarmDamage (Ultimate damage) plus poison at most every swarmSting
 // seconds, swarmBuilding on a building. The swarm outlives the Ultimate.
 swarmCharge:.65,swarmCount:40,swarmLife:6,swarmSpeed:280,swarmDamage:6,swarmSting:.45,swarmRange:700,swarmBuilding:5,
 delugeCharge:.65,delugeDelay:.3,delugeDrops:110,delugeRange:640,delugeFall:520,delugeGravity:1300,delugeDamage:16,delugeSoak:1,
 delugeSplash:18,delugeDropSize:3,delugePuddleCap:30,
 superMax:40,superDuration:20,superDamage:1.5,superSpeed:1.18,superResistance:.55,superKnockback:1.5,
 rangedMax:12,staggerSeconds:.32,staggerProtection:.9,knockbackFriction:9,
 scorePenaltyPerHP:10,ambientInterval:5,ambientCount:3,growthInterval:30,growthHP:240,
 shardValue:1,shardCap:120,shardLifetime:90,shardMagnet:90,shardPickup:28,
 buildingShards:1,growthShards:12,growthCap:3,burstRadius:50,
};

// M3 provisional military/civilian tuning. No military collision damage.
export const MILITARY = {
 caps:[12,16,20,24,8],firstSpawn:2,
 threatPressure:.4,spawnVariance:.18,spawnMargin:90,despawnDistance:1400,
 projectileCap:100,wreckCap:24,wreckSeconds:4,bulletLife:4,impactSeconds:.35,
 cityHP:.1,cityDamage:.1,cityPressure:.08,burstGap:.14,rocketGap:.28,
 knockbackFriction:7,collisionImpactMin:100,collisionBuildingDamage:.3,collisionPlayerDamage:.025,
 unitShards:1,civilianPoints:5,carPoints:80,carShards:0,civilianSpeed:62,
 civilianMax:420,carHP:1,
 // Crowds to match squad-sized military: every authored street spot holds crowdSize people crowdSpread px apart, and a
 // building's first damage lets out occupants[0]..occupants[1] people.
 crowdSize:4,crowdSpread:11,occupants:[3,6],
 // Civilians are drawn and collide at troop scale (police are 13x24): civilianW x civilianH, on the same 7x14 pixel grid.
 civilianW:12,civilianH:22,
};

// Shared M3 unit and weapon definitions; all combat balance lives here.
export const UNIT_CONFIG = {
 police:{hp:14,w:13,h:24,speed:58,range:180,cooldown:2.8,points:80,air:false,mass:1},
 patrol:{hp:42,w:48,h:23,speed:92,range:200,cooldown:2.9,points:130,air:false,mass:1.3},
 soldier:{hp:20,w:14,h:26,speed:55,range:220,cooldown:3.2,points:100,air:false,mass:1},
 apc:{hp:95,w:52,h:26,speed:60,range:255,cooldown:3.7,points:260,air:false,mass:3},
 tank:{hp:155,w:59,h:31,speed:41,range:320,cooldown:5.2,points:400,air:false,mass:4},
 helicopter:{hp:95,w:49,h:22,speed:98,range:220,cooldown:4.2,points:350,air:true,mass:2},
 artillery:{hp:105,w:47,h:25,speed:0,range:900,cooldown:6.5,points:300,air:false,mass:4},
 emplacement:{hp:85,w:29,h:25,speed:0,range:420,cooldown:3.9,points:200,air:false,mass:5},
 jet:{hp:90,w:61,h:15,speed:330,range:900,cooldown:1.5,points:400,air:true,mass:3},
 bomber:{hp:135,w:75,h:20,speed:185,range:800,cooldown:3.6,points:500,air:true,mass:4},
 // Police boat: a naval unit (stays on the water, floats at the surface). Plays like the patrol car: weak, fast, one shot a burst.
 boat:{hp:30,w:50,h:20,speed:125,range:210,cooldown:2.7,points:150,air:false,mass:1.2},
 // Warships (Bay Bridge): naval units on the water. The gunboat plays like the tank (a telegraphed shell), the destroyer like the artillery (long-range lobbed shells).
 gunboat:{hp:120,w:92,h:30,speed:46,range:380,cooldown:4.6,points:380,air:false,mass:5},
 destroyer:{hp:300,w:210,h:50,speed:20,range:1000,cooldown:6.2,points:1000,air:false,mass:14},
 // Paris Act 1: the CRS water-cannon truck (src/config.ts CANNON). A road unit that drives to `range`*.7, stops and hoses (no rounds: the game runs its jet).
 cannon:{hp:80,w:60,h:32,speed:70,range:240,cooldown:1,points:240,air:false,mass:3},
 // Tokyo card 2: the prototype walker (src/config.ts WALKER). A slow, armoured steel frame in Kaiban's shape; never in a roster (the project fields it).
 walker:{hp:170,w:36,h:48,speed:48,range:330,cooldown:2.6,points:450,air:false,mass:4},
};

export const WEAPON_CONFIG = {
 bullet:{speed:285,damage:1.2,radius:0,strength:0,interceptable:false},
 shell:{speed:290,damage:12,radius:57,strength:230,interceptable:false},
 rocket:{speed:210,damage:9,radius:51,strength:190,interceptable:true},
 bomb:{speed:0,damage:14,radius:75,strength:290,interceptable:true},
 artillery:{speed:0,damage:15,radius:80,strength:320,interceptable:false},
};

// Military rework: readable heavy threats, waves instead of a trickle, and destruction with weight.
export const MILITARY_FEEL = {
 // Small arms are flavour, not attrition: bullet damage x this per kaiju stage (Stage 3 shrugs them off and only sparks).
 bulletStage:[.5,.2,0],
 // Wind-ups: the heavy hitters aim (tracking until lockAt seconds are left), lock, then fire at the locked point, so moving dodges.
 tankWindup:.75,heliWindup:.7,jetWindup:.6,lockAt:.28,heliGunBurst:4,
 // Hitting a unit mid wind-up cancels the shot and stuns it; pays bonus points and Ultimate charge.
 stunSeconds:1.3,interruptPoints:150,interruptUltimate:6,
 // Squads: reinforcements arrive as a whole squad (core + escorts) from one side, staggered waveSpacing px apart offscreen,
 // announced once. A tier picks its templates in rotation. The next squad comes once at most squadClear of the current one is
 // left (after squadBreather seconds), or after squadMax[tier] seconds regardless (threat and city pressure shorten that).
 // Destruction (threat) adds up to squadEscalate extra escorts. Squads are trimmed to the tier's cap, but wait (rechecking every
 // squadRetry seconds) until at least squadMinFit of the squad fits, so no straggler squads.
 waveSpacing:70,squadClear:.3,squadBreather:5,squadMinFit:.6,squadRetry:2,squadMax:[24,22,20,18,26],squadEscalate:2,
 squads:[
  [{label:'POLICE RESPONSE',core:['patrol',6],escort:['police',4]},{label:'RIOT POLICE',core:['patrol',3],escort:['police',8]}],
  [{label:'NATIONAL GUARD',core:['apc',2],escort:['soldier',6]},{label:'POLICE BACKUP',core:['patrol',4],escort:['police',6]},{label:'CONVOY',core:['apc',3],escort:['patrol',2]}],
  [{label:'ARMOR COLUMN',core:['tank',2],escort:['soldier',6]},{label:'GUNSHIPS',core:['helicopter',2],escort:['soldier',4]},{label:'MECHANIZED',core:['apc',3],escort:['soldier',4]},
   {label:'ARTILLERY BATTERY',core:['artillery',2],escort:['emplacement',1],extra:['soldier',4]},{label:'POLICE CORDON',core:['patrol',4],escort:['police',6]}],
  [{label:'AIR STRIKE',core:['jet',3]},{label:'BOMBING RUN',core:['bomber',2],escort:['jet',1]},{label:'HEAVY ARMOR',core:['tank',3],escort:['apc',2]},
   {label:'GUNSHIPS',core:['helicopter',3],escort:['tank',2]},{label:'INFANTRY ASSAULT',core:['soldier',8],escort:['police',4]},{label:'ARTILLERY BATTERY',core:['artillery',2],escort:['emplacement',2]}],
  [{label:'SUPPORT',core:['tank',1],escort:['soldier',4]},{label:'AIR SUPPORT',core:['helicopter',1],escort:['soldier',3]}],
 ] as {label:string,core:[string,number],escort?:[string,number],extra?:[string,number]}[][],
 // Spotters: one soldier per squad carries a radio. Alive and onscreen for spotterSeconds, it calls an artillery
 // strike on the kaiju (a big marked shell after strikeFlight seconds). Killing it first cancels the call.
 spotterSeconds:6,strikeFlight:2.4,strikeDamage:18,strikeRadius:105,strikeStrength:360,
 // Destroyed heavies (mass >= blastMass) explode: radius blastRadius + mass x blastPerMass, damage blastDamage x mass to other
 // military, credited to whoever made the kill. Downed aircraft fall and crash with crashRadius/crashDamage.
 blastMass:3,blastRadius:40,blastPerMass:12,blastDamage:9,crashRadius:90,crashDamage:40,airGravity:520,
 // Knocked-back ground units hop (troops fly in an arc); Stage 2+ crushes ground vehicles it walks into.
 hopLift:.8,hopMax:320,unitGravity:900,crushStage:2,
 // Presentation (game.ts): kaiju hurt flash/jolt, hit-stop on heavy hits, wreck launch and burn.
 hurtFlash:.09,sparkFlash:.05,hurtJolt:9,hurtHitstop:.035,hurtHitstopPerDamage:.004,hurtHitstopMax:.09,
 deathHitstop:.04,deathHitstopPerMass:.014,deathHitstopBig:.04,deathHitstopMax:.14,
 wreckLaunch:[260,460],wreckThrowDamage:18,wreckBurn:7,ghostDelay:.45,ghostDrain:28,
};

export const CAMPAIGN = {
 strongholdHP:700,strongholdShards:24,bossHP:750,bossSpeed:110,bossMeleeDamage:7,
 bossShotDamage:5,bossTelegraph:.8,bossMeleeCooldown:2.4,bossRangedCooldown:3.8,
 bossShotSpeed:220,bossDamagePoints:2,bossKnockback:190,bossTurnDelay:.25,
 bossWidth:78,bossHeight:106,bossRange:90,bossShotLife:5,bossShotCap:12,
};
export const BUILDING_PRESETS={
 s:{w:80,h:150,hp:190,value:140,kind:'medium'},
 m:{w:112,h:240,hp:300,value:220,kind:'medium'},
 h:{w:130,h:330,hp:420,value:290,kind:'medium'},
 l:{w:150,h:420,hp:620,value:400,kind:'large'},
 t:{w:32,h:43,hp:20,value:20,kind:'tiny'},
 b:{w:42,h:48,hp:230,value:80,kind:'large'},
 x:{w:108,h:520,hp:780,value:520,kind:'medium'},
 n:{w:64,h:460,hp:540,value:340,kind:'medium'},
 // NYC fix card 5: chunky towers for the New York route levels in place of the needle presets x (108x520) and n (64x460), which stand over 4.5x as tall as they are wide.
 // y is the pair `x,n` as one wide tower (176 + the 4px gap = the pair's 180, so the layout's rhythm holds); u replaces a lone x or n. Heights stay put.
 y:{w:176,h:520,hp:420,value:640,kind:'medium'},
 u:{w:132,h:440,hp:300,value:380,kind:'medium'},
 L:{w:190,h:500,hp:1200,value:1000,kind:'large'},
 // City systems (src/city.ts): a fenced power substation and a fuel depot. Low yards you walk past like a newsstand (tiny kind,
 // so they never wall off a street) but they do not break on contact; you have to attack them. Not liftable.
 S:{w:96,h:64,hp:240,value:200,kind:'tiny'},
 F:{w:92,h:70,hp:160,value:150,kind:'tiny'},
 // Armory (city systems): a solid castle-style drill hall; destroying it cuts off reinforcements from its side for a while.
 K:{w:124,h:100,hp:380,value:260,kind:'medium'},
 // Munitions depot (MECHA.depot*; docs/MECHAKAIBAN_KIT.md): a low ammunition bunker. Not placed on any level yet (the stronghold rework places them).
 D:{w:88,h:56,hp:140,value:260,kind:'tiny'},
 // San Francisco Act 1: w = a low arched pier shed, r = a low-rise brick row house, d = a department store.
 w:{w:190,h:96,hp:200,value:150,kind:'medium'},
 r:{w:96,h:128,hp:170,value:130,kind:'medium'},
 d:{w:170,h:250,hp:520,value:380,kind:'medium'},
 // San Francisco Act 2: P = the cable car powerhouse (a solid brick barn; destroying it sets every cable car on the hill loose).
 P:{w:150,h:110,hp:300,value:300,kind:'medium'},
} as const;

// Open-district exploration rewards. Neither drops crystals, so they never speed up evolution.
export const EXPLORE = {
 landmarkUltimate:25,cacheUltimate:30,cachePoints:2500,
 minimapX:300,minimapY:502,minimapW:360,minimapH:22,
};

// Hit feel: hitstop freezes the simulation briefly; buildings jolt/flash, keep holes where struck and shed chunks.
// Tall buildings topple away from the blow as a rigid rotation and crush whatever they land on (chain reactions).
export const FEEL = {
 hitstopBase:.02,hitstopPerDamage:.0004,hitstopMax:.1,hitstopCollapse:.07,hitstopTopple:.11,
 // Follow-up hits (shockwaves, debris, lava, punted cars) may freeze the game at most once per this many seconds.
 hitstopEcho:.9,
 joltSeconds:.14,joltPixels:5,holeCap:14,holeMin:9,holeMax:24,holeDamage:7,holeInset:14,
 chunkCap:160,chunkLife:2.6,chunkGravity:900,
 liftHeight:50*CITY_SCALE,
 // Stage 3 can rip up whole buildings (no landmarks) up to this height/width, i.e. every 's'/'m' preset (the 112x240 mid-rise) but not
 // the 'h' 130x330 tower or taller; thrown with mass = area/liftMassArea clamped.
 liftHeightStage3:240*CITY_SCALE,liftWidthStage3:115*CITY_SCALE,liftMassArea:2500*CITY_SCALE**2,liftMassRange:[3,6] as [number,number],
 toppleMinHeight:200*CITY_SCALE,toppleKick:.35,toppleAccel:5.5,toppleUnitFactor:.6,
 // Crush damage: height × toppleDamage for the first building hit; each further building in the path takes toppleFalloff of the last,
 // and a building toppled by another falls at toppleChain^generation strength, so chains die out. Kaiju stage does not scale it.
 toppleDamage:.5/CITY_SCALE,toppleFalloff:.35,toppleChain:.35,
};

// Traffic, vehicle physics and grab/throw. Mass (VEHICLE_SPECS) slows throws/punts and scales impact damage.
export const VEHICLES = {
 gravity:900,restitution:.35,friction:.6,bounceMin:220,
 kickSpeed:230,kickLift:210,kickDamage:.6,shotPush:.4,
 // After any punt a vehicle shrugs off further ranged pushes (shots, waves) for this long, so a stream of fire can't juggle it.
 puntShield:.6,
 // Sustained sources (acid splash, flame cone, pools) nudge a vehicle once, then leave it alone for this long (it still corrodes/burns).
 sustainedCalm:3,
 throwSpeed:780,throwLift:230,throwMassExp:.25,upSpeed:150,upLift:660,throwDamage:42,holdSlow:.85,grabReach:46,
 impactKeep:.45,unitKeep:.7,chainPush:.6,
 trafficInterval:1.1,trafficCap:12,trafficPerScreen:10,trafficSpeed:[90,150],trafficPoints:.5,spawnMargin:60,despawn:1500,
 busChance:.12,vanChance:.22,panicRange:270,panicDecel:520,panicSpeed:1.7,
 laneOffset:[5,17],vehicleCap:160,
 // Each authored parked spot is a row: the original car plus parkedRow more, bumper to bumper (parkedGap px) eastward,
 // alternating lanes, with a van or bus mixed in.
 parkedRow:2,parkedGap:10,
 // Lampposts stand every lampSpacing px; uprooted they become a light javelin that pierces troops and vehicles.
 lampSpacing:Math.round(450*CITY_SCALE),lampLift:110,lampPierce:.95,
 // Thrown road vehicles detonate on their first impact (anything solid, or the street): a blast of radius
 // blastRadius + mass x blastPerMass dealing blastDamage x impact weight x stage multiplier, then they tumble on as burning wrecks.
 blastRadius:55,blastPerMass:18,blastDamage:26,blastBounce:240,blastKeep:.35,
 // Civilian wrecks get the military kill treatment: hit-stop, shake, a fireball scaled by mass; punted ones burn as they tumble.
 wreckFireball:12,wreckPerMass:8,crushHitstop:.025,
};

// Movement and aerial attacks. Run: hold Shift or double-tap A/D (the double-tap opens with a short dash burst). Running
// shoulder-barges buildings and troops it hits, and a running jump carries run speed through the air (a leap).
// Airborne, steering into a wall grabs it (leap-grab); feet near the roof pull straight up onto it (ledge grab).
// Pushing into the wall while clinging climbs like W. Slam: S in the air dives straight down; the landing hits what is under
// you (the roof you land on takes diveRoofMult) plus a radius, scaled by how far you fell; crashing through a roof keeps the dive going.
// Pound: S+J (crouched light) beats down on whatever you stand on, so on a rooftop it pounds the building under your feet.
export const MOVE = {
 runSpeed:1.8,dashSpeed:2.7,dashSeconds:.2,doubleTap:.28,runJumpLift:1.08,jumpStageExp:.25,
 // A barge/gore only lands after a run-up: bargeRunUp px (x stage scale) covered running the same way; each hit resets it.
 bargeDamage:26,bargeCooldown:.45,bargeRunUp:90,bargeUnitDamage:18,bargeKnockback:260,
 ledgeGrab:.45,wallLeap:1.6,grabCooldown:.22,
 diveSpeed:900,diveSteer:.35,diveDamage:48,diveRoofMult:1.7,diveAirMult:3,diveRadius:80,diveFallBonus:300,diveFallMax:1.5,
 diveKnockback:300,diveWaveRange:200,diveWaveSize:.6,diveWaveDamage:.45,diveCooldown:.35,
 diveSpin:16,
 // Street roll: a street Slam with a direction held keeps the spike ball rolling (forms whose dive strip spins, i.e. Mogurodon).
 // It plows troops/cars/growths once each, ricochets off the first wall with a hop, and bursts out at the second wall or on time.
 rollSpeed:2.6,rollSeconds:.9,rollDamage:30,rollWallDamage:70,rollKnockback:320,rollHop:.45,rollAfterBounce:.45,
 // Kaiban: Gore Charge multiplies the running barge and launches cars high; Meteor Drop flings a ring of rocks on landing
 // (half each way, angles from meteorAngle, speeds meteorSpeed x sqrt(stage scale) x drop power, meteorDamage each).
 goreMult:2.2,goreUnitMult:1.6,goreLift:2.4,meteorRocks:10,meteorSpeed:[260,480],meteorAngle:[25,72],meteorDamage:12,
 // Tlézcatl: Magma Dive splashes lavaGlobs molten globs out both ways on landing (angles lavaAngle, speeds lavaSpeed x sqrt(stage
 // scale) x drop power, lavaDamage each on the first thing hit). A street landing leaves a lava pool under him, and every glob that
 // reaches the street leaves a small one: pools burn whatever stands in them for lavaPoolDamage every lavaPoolTick until they cool.
 // Belial: Acid Pounce corrodes everything the landing strikes to pounceStacks (one more from a pounceFullPower drop) and, on the
 // street, lays acid puddles across pouncePoolWidth x his body width (x power, capped at 1.5) under the impact.
 pounceStacks:2,pounceFullPower:1.8,pouncePoolWidth:1.4,
 lavaGlobs:8,lavaSpeed:[220,420],lavaAngle:[30,70],lavaDamage:10,lavaPoolSeconds:2.2,lavaPoolTick:.25,lavaPoolDamage:6,lavaPoolWidth:1.3,lavaGlobPool:46,
 // His grounded heavy splashes heavyLavaGlobs (+2 near full charge) from the impact point, at drop power heavyLavaPower[0..1] by
 // charge, and on the street leaves a pool heavyLavaPoolWidth x body width there.
 heavyLavaGlobs:4,heavyLavaPower:[.6,1.2],heavyLavaPoolWidth:.5,
 poundMult:1.25,poundCooldown:.34,poundKnockback:120,
 // Myrmex's wings: he can't fly, but jumps myrmexJump x higher, gets myrmexAirJumps more wing-beat jumps in the air (each
 // myrmexAirJump of a ground jump's launch; they refill on landing or grabbing a wall), and floats: gravity is x myrmexRiseGravity
 // going up and x myrmexFallGravity coming down, and he falls no faster than myrmexFallMax (myrmexGlideMax while Space is held),
 // both x sqrt(stage scale). A slam dive ignores all of it.
 // Myrmex's Venom Bomb (L, ground, air or wall): hold to brew a venom bomb on the stinger (charge 0-1 over cloudCharge seconds;
 // he walks at cloudSlow while brewing), release to throw it: it leaves the stinger (the throw strip's `mouth`) on the throw's impact
 // frame at bombSpeed (x .6 empty to x1 full charge, x sqrt(stage scale)), bombAngle above level (bombLob more with W held), falling
 // at bombGravity. It hits the first thing in its path for bombDamage (x .5 to x1 by charge) and bursts into a poison cloud of radius
 // cloudRadius[0..1] by charge (x sqrt(stage scale)) that hangs for cloudSeconds, drifting cloudDrift the way he threw it and
 // swelling by cloudGrow, poisoning every troop (aircraft too) and the rival inside it: poisonDamage every poisonTick for
 // poisonSeconds after they leave (a fresh dose resets the timer). At most cloudMax clouds at once. A burst on or near the street
 // also leaves a venom puddle spitPool wide for spitPoolSeconds.
 cloudCharge:1.2,cloudSlow:.5,spitCooldown:.7,bombSpeed:620,bombAngle:20,bombLob:20,bombGravity:900,bombDamage:30,bombSize:[5,12],
 cloudRadius:[70,150],cloudSeconds:5,cloudDrift:18,cloudGrow:.3,cloudMax:4,
 poisonSeconds:3,poisonTick:.5,poisonDamage:5,spitPool:60,spitPoolSeconds:3,spitPoolDamage:2,
 myrmexJump:1.12,myrmexAirJumps:2,myrmexAirJump:.78,myrmexRiseGravity:.8,myrmexFallGravity:.45,myrmexFallMax:260,myrmexGlideMax:120,
};

// City systems: the rampage multiplier and structures with jobs (src/city.ts; wired up in src/game.ts).
export const CITY = {
 // Rampage: heat 0-100 climbs with every point earned (gainPerRootPoint x sqrt(points), at most gainMax per award) and with damage
 // dealt to buildings (gainPerDamage). After `grace` seconds without any it drains at `decay`/s. Thresholds pick the score multiplier.
 rampageLevels:[0,15,38,62,85],rampageMult:[1,1.5,2,3,4],rampageGrace:2.4,rampageDecay:12,
 gainPerRootPoint:.3,gainMax:18,gainPerDamage:.06,
 // Extra heat for set pieces.
 toppleHeat:6,explodeHeat:14,blackoutHeat:12,splashHeat:5,radarHeat:10,wireHeat:4,
 // Substation down: its grid goes dark. Rooftop radars there go offline, spotter radios there lose signal, live wires go dead.
 blackoutPoints:2500,
 // Fuel depot: blows up when destroyed. Damage hits military, buildings (x buildingFactor) and vehicles in `radius`;
 // other depots inside the radius go up too. Leaves burning fuel on the street.
 depotRadius:Math.round(170*CITY_SCALE),depotDamage:130,depotBuildingFactor:1.1,depotFire:Math.round(150*CITY_SCALE),depotFireSeconds:7,depotFireDamage:7,
 // Rooftop air-defence radar: while its grid is powered and its building is in view within radarRange of the kaiju it builds a call;
 // at radarCall seconds it brings down a marked artillery strike. Climb up (or shoot it) and break it.
 radarHP:70,radarCall:11,radarRange:Math.round(650*CITY_SCALE),radarPoints:3000,radarUltimate:15,
 // Water tower: break it and the tank dumps onto the street, washing troops and cars away from the spot and dousing fires.
 tankHP:30,tankPoints:400,splashRadius:Math.round(190*CITY_SCALE),splashDamage:10,splashKnockback:420,splashStun:1.2,
 // Power poles (lamp-kind props): one knocked down on a powered grid drops a live wire across the street between its neighbours
 // for wireSeconds, shocking (and stunning) ground units every wireTick.
 poleH:Math.round(110*CITY_SCALE),wireSeconds:9,wireTick:.35,wireDamage:9,wireStun:.9,
 // Delayed collapse: a destroyed tower creaks this long (direct hit / chain) before it starts to fall.
 creakSeconds:.6,creakChain:.3,
 // Debris that hits: slabs from collapses deal this to ground units they land on (cars get punted).
 slabDamage:22,slabCount:5,
};

// Floor stacks (src/rules.ts floor helpers, effects in src/game.ts). Every ordinary building is a stack of floors about floorHeight
// tall. Each hit also wears down the floor it lands on; a floor's integrity is integrity x its share of the building's HP, so a
// floor only gives out if blows keep landing on it. A failed floor below others pancakes (everything above drops one floor, crushing
// what is at the foot of the building); a failed top floor is knocked off. HP and destruction are unchanged: the building still
// goes down (and towers still topple) when its HP runs out, just shorter if floors have already failed.
export const FLOORS = {
 floorHeight:Math.round(40*CITY_SCALE),integrity:2.4,minFloors:2,
 pancakeDamage:24,pancakeKnockback:180,pancakePoints:150,pancakeHeat:6,topPoints:100,topHeat:4,
 // Shearing: a single blow of at least shearDamage landing on a middle floor (not the bottom one or the top two) of a building with
 // shearMinFloors or more breaks it there. That floor is crushed and everything above comes off as one flying chunk (a building prop)
 // thrown the way the blow went, spinning, that smashes what it hits and breaks up where it lands. The stump keeps the floors below.
 shearDamage:140,shearMinFloors:4,shearSpeed:150,shearLift:140,shearSpin:1.4,shearImpact:16,shearPoints:.5,shearHeat:12,
};

// Chunked buildings (docs/CHUNKED_BUILDINGS.md, opt-in per level with BlockDef `chunked`). A chunked building is a grid of cells,
// rows are floors (FLOORS.floorHeight tall, the same count as the floor stack) and columns split each floor side to side. Card 1
// built the grid and the hitbox from it; card 2 routes damage to cells; gravity, tipping and the beam cut arrive in later cards.
export const CHUNK = {
 // Cell size: columns = clamp(round(w / colWidth), 1, maxCols), so cells come out roughly square. A slim tower is 1-2 columns, a wide block 3-4.
 colWidth:FLOORS.floorHeight,maxCols:4,
 // A cell's integrity is integrity x its share of the building's HP (b.hp / cell count): removing every cell costs about the old HP pool.
 integrity:1,
 // Melee splash: this share of a hit's damage reaches the struck cell's four neighbours. Slams and stomps damage the bottom slamRows rows.
 splash:.3,slamRows:2,
 // Slams lose this share per column away from the blow and per row up. A thrown object's splash is splash x its mass (a car is 1), up
 // to thrownMassMax. A blast with no radius of its own reaches blastCells cells, falling off to nothing at the edge.
 slamFalloff:.6,thrownMassMax:3,blastCells:1.5,
 // Sideways speed (px/s) a freed cluster leaves with: freeShove x the blow's direction, cutShove along a beam that cut it free. freeShove
 // is low enough that a top dropped two floors drifts under half a column and lands back on its own footprint (card 3 tuning; was 60).
 // cutShove is [tap, full charge] for the Fission Beam (by its charge); Atom Rave, the Chest Beam Cannon and the boss beam shove at full.
 freeShove:30,cutShove:[80,260] as [number,number],
 // A beam-cut top resting on its own stump slides along the cut, losing cutFriction px/s each second, until it is down to slideMin (then
 // it lands and settles as usual) or its centre of mass is tipMargin cells past the stump's edge (then it tips off that edge, card 4).
 // A level full-charge cut through a 4-wide drills tower slides its top off every time; a tap's shove lets a short top stay put.
 cutFriction:200,slideMin:10,
 // Landing energy (cells x fall distance in px x impactK) and the per-cell price of crushing a row on landing. Rows lost come to about
 // chunk rows x fall px x impactK / rowCost: a 9-floor top dropped two floors (~107px) loses two, dropped one loses one.
 impactK:.1,rowCost:40,
 // Stress (card 3): a row carries load/support (cells above per supporting cell, in its anchored component) up to
 // max(stressRatio, its intact load per cell x stressMargin), so an intact building is never over and a tall one holds a bite or two.
 // Over the limit, each supporting cell loses stressDamage x a fresh cell's integrity per second per unit over: a 4-wide tower chewed to
 // one cell under ten floors (25 over) fails in about 1.5s; a 4-floor block on one of two cells (just at the limit) holds.
 // quakeStress: Tokyo's quake-proof towers multiply the limit by this.
 stressRatio:6,stressMargin:1.5,stressDamage:.025,quakeStress:1.6,
 // A creaking (overloaded) building shudders for at least this long after the overload starts (it keeps creaking while it stays over).
 creakSeconds:.5,
 // Tipping (card 4): a piece of building standing at least tipMinRows rows above a row tips when its centre of mass is more than tipMargin
 // cells past the edge of the cells holding it up there. Half a floor gone puts it about on the edge: it holds (leans, and stress creaks
 // it), so one combo's notch never tips a tower; three quarters of a tower's base gone tips it that way. It turns about
 // that edge, starting at tipKick rad/s and speeding up like an old-model topple (FEEL.toppleAccel); the hinge cell it turns on loses
 // hingeDamage x a fresh cell's integrity per radian turned. Short pieces (2 rows) never tip: they crumble from the bottom.
 tipMargin:.1,tipMinRows:3,
 // A column hanging over a gap at most settleRows floors deep still bears (it would sag onto what is under the gap, not tip): one
 // combo's slot through a floor never tips the top over it. Tipping takes a void two floors deep on that side.
 settleRows:1,tipKick:.2,hingeDamage:1.2,
 // A tipped chunk landing on a chunked building shoves its centre of mass crushPush cells along the fall (the first building it lands on;
 // further ones and later generations fall off like the crush, toppleFalloff / toppleChain). An intact building two or more cells wide
 // shrugs it off; one already undermined at a corner goes over too, and so does a one-cell-wide tower: dominoes.
 crushPush:.75,
 // While it turns, a cell within tipCrunch x the chunk's reach of the hinge (the overhang over a knocked-out base) that meets the street or
 // the stump crunches off (paid) and the turn goes on; anything farther out meeting them is the landing.
 tipCrunch:.5,
 // Lean drawn for an off-centre load that still holds: degrees per cell of offset between the centre of mass and the middle of its
 // support span, up to leanMax degrees (card 6 draws it). A tower missing one bottom corner leans about 2 degrees. (Was .4 per px.)
 leanPerOffset:4,leanMax:6,
 // Landing crush damage = mass x fall speed x crushK; the most free chunks alive at once; the down latch: under downFrac of a building's
 // cells still standing on its footprint, it counts as destroyed.
 // (mass in cells, speed in px/s: a 36-cell top hitting a roof at 400px/s deals ~290). The kaiju caught under one takes crushKaiju of that.
 crushK:.02,crushKaiju:.3,cap:24,downFrac:.25,
 // Fission Beam cut depth in cells per building, tap to full charge.
 beamCut:[1,4] as [number,number],
 // The Atomotitan boss's beam (ATOMOTITAN_BOSS.beamBuilding) cuts this many cells deep (his Atom Rave beams too).
 bossBeamCut:3,
 // Grabbing a falling chunk (card 7, open question 1): one of smallChunk cells or fewer can be grabbed at any stage; a bigger one only at
 // Stage 3 and under the lift limits (FEEL.liftHeightStage3 / liftWidthStage3), like lifting a building.
 smallChunk:4,
 // Soft ground (Mexico City, BlockDef.sinking) on a chunked building: each sink step adds LEAN.sinkStep degrees toward the slam as on the
 // old model, but nothing is destroyed at LEAN.topple; the lean (up to sinkLeanMax degrees) moves the centre of mass (balance, card 4)
 // until it is past the edge of the base and the building tips: a narrow tower sooner, the drills' 11-floor 4-wide tower at about 21.
 sinkLeanMax:24,
 // Landmarks (card 8): the grid covers the footprint (street to b.h) and a cell exists only where the authored solid parts cover at least
 // landmarkCover of it; the rest start destroyed and are never drawn. Landmarks are allowed up to landmarkMaxCols columns (colWidth still sets
 // the target width) so twin towers, arches and tapering spires keep their shape in cells.
 landmarkCover:.5,landmarkMaxCols:8,
};

// Depth bands (blocks with `bands`, src/water.ts): the water's depth at x (surface to bed) against the kaiju's standing height.
// Under shallow is the shallows (shallowSlow, splashes); up to deep is wading (wadeSlow, no running, jumps at wadeJump, lower body hidden
// under the front water); over deep is over your head: the shore is a drop-off you won't walk off, and ending up in it drowns you.
// Drowning: sink for sinkSeconds, the camera slides back to the last safe ground over slideSeconds, you respawn there with mercy
// seconds of flashing invincibility, then penaltyDelay later lose penalty HP (never lethal; a stage drop shrinks you, the soft floor
// holds). Feet more than dip below the surface in over-your-head water start it.
export const WATER = {
 shallow:.25,deep:.65,shallowSlow:.85,wadeSlow:.55,wadeJump:.72,frontAlpha:.82,
 dip:10,sinkSeconds:.45,slideSeconds:.8,mercy:2,penaltyDelay:.3,penalty:8,
 // Boats need boatMinDepth of water under them and float boatFloat x their height under the surface; within boatSight they chase,
 // else patrol. A wreck that goes into the water sinks out of sight over wreckSink seconds.
 boatMinDepth:16,boatFloat:.35,boatSight:620,wreckSink:1.1,
};
// Swimming (HKG rework card 2, game-wide, docs/HKG_REWORK.md "Water"): on a block with `bands`, water over the kaiju's head is a swim, not a drowning.
// A swimmer floats with its feet `sink` x its standing height under the surface (the same depth where the water stops being a wade, WATER.deep, so walking
// in is continuous): that float line is a floor it moves along at `speed` x its walking speed (per kaiju, `speeds`), never running. It can't Heavy, Pound,
// dive, grab or crouch; light and ranged work. Space is a breach: a jump at `breach` x the normal jump (not the wading cut) that gets it up onto a deck or
// the shore. A shore or deck more than `climbOut` x its height above the float line is a wall to a swimmer: breach onto it. `bob` px, `bobSpeed` rad/s: the
// drawn body bobs (art only). A body below the float line (a deep plunge) rises to it at `rise` px/s. The water's surface hides the body below it (the water front, WATER.frontAlpha). Troops and vehicles still drown and sink.
// Rising acid (the Azteca's `finale.flood`) is not water: it keeps the old drowning.
// `seabed`: kaiju that don't float. They sink and walk the bed at `seabedSpeed` x their walking speed, out of the swim rules (they may do anything they
// could do on the street) and never drown; a breach jump off the bed is `seabedBreach` x the normal jump. The camera follows one down only as far as keeps its feet within `seabedView` screen px below the street line.
export const SWIM = {
 sink:.65,breach:1,climbOut:.3,bob:2.5,bobSpeed:2.6,rise:520,
 speed:.5,speeds:{Atomotitan:.62,Myrmex:.4,Kaiban:.45} as Record<string,number>,
 seabed:['Sargathoth'],seabedSpeed:.85,seabedBreach:1.1,seabedView:40,
};

// Gates on the water now that every kaiju swims (HKG card 2b). Opt-in per level (`ebb`, `booms` on BlockDef, src/levels.ts).
// EBB: an ebb current across a stretch of over-your-head water. It pushes anything in deep water that isn't standing (swimming, the
// seabed walker, a jump off either) `push` x the walking speed the span's way: faster than any kaiju swims (SWIM.speeds tops out
// at .62) or walks the bed, so it carries a Stage 2 back to the shore. A kaiju that wades it (its feet on the bed, its head out)
// stands in it untouched. `streaks` drift marks per screen, drawn at `streakSpeed` px/s.
export const EBB = {push:1.1,streaks:9,streakSpeed:150};
// BOOM: a barrier across a lake: a 'fence' (posts and chain-link) or a 'boom' (chained boats). It stops a body from the bed to
// `height` px above the surface (a Stage 2 breach clears about 70) and breaks only to `hits` Heavy strikes thrown standing in the water
// (wading or shallower): a swimmer can't Heavy, the seabed walker is too low to get a footing. Myrmex's wings
// are soaked while he swims (`wetWings` in src/game.ts), so he can't wing it over; a barrier sits past his longest glide off the shore.
export const BOOM = {height:130,hits:2,width:14,shake:8};

// HKG card 3: the seabed. While a seabed kaiju (SWIM.seabed) is on the bed, a military hit that lands more than `cover` px under the surface is
// absorbed by the water (a splash, no damage): surface guns and ground troops can't reach him, though what sticks out above the surface can be hit.
// The look: the water's front layer thins to `frontAlpha` so he reads, `shafts` light shafts slant down through it, `bubbles` per second rise off him,
// and his walk kicks up `silt` puffs per second. The Kelp Line also reaches up from the bed to the hulls at the surface (naval units and boats);
// reeling one in drags it under (`dragDamage` to a naval unit; a boat sinks).
export const SEABED = {cover:6,frontAlpha:.5,shafts:5,bubbles:3,silt:14,dragDamage:400};
// Depth charges: what reaches him down there. A naval unit within `sight` px of him (horizontally) throws one every `types[type].every` s (`first` s after he goes
// under), at most `cap` out at once: it arcs (`flight` s, under `gravity`) to the surface over where he was, so the splash is his warning. It sinks at `sink` px/s, its fuse set to the depth he was at when it dropped (or the bed), and bursts for
// `types[type].damage` (knockback `knock`; a police launch's are a nuisance, a gunboat's hit like its shells) within `radius` px x sqrt(stage scale) of his middle. Swimmers caught in a burst take it too.
export const DEPTH = {sight:380,first:1.2,cap:4,flight:.8,gravity:900,sink:120,knock:140,radius:70,
 types:{boat:{every:4.5,damage:3},gunboat:{every:3.6,damage:10},destroyer:{every:2.6,damage:12}} as Record<string,{every:number,damage:number}>};

// Hong Kong card 4, the blackout (opt-in: BlockDef `blackout`, only the HK route sets it). 1: the Act 1 neon flickers pink (cosmetic). 2: live substations
// and powered upright poles throw arcs every `arc.every` s (a `warn` s crackle first) at the nearest troop, vehicle or the kaiju in `reach` (`wet` when the
// target stands in water or rain; a pole's own `pole` cycle and reach: dry, only what brushes it; wet, the whole street); neutral, so the army is hurt as much as the kaiju. A tangled substation is smothered. 3: on top of that, a live substation
// blows on its own every `auto.every` s (`auto.warn` s of warning), leaving a pink crystal that arcs until broken. 4: lights out, every grid dark.
export const BLACKOUT = {neon:'#ff5fa8',glow:'#ff3f8f',period:2.6,pulse:.32,
 arc:{every:4.2,warn:.9,reach:170,wet:290,damage:7,unitDamage:45,stun:.7,knock:90,sight:620,height:150},
 pole:{every:6,reach:60,wet:200},auto:{first:10,every:20,warn:3},crystal:{hp:160,every:3.4,reach:200,damage:9}};

// Hong Kong card 5, Act 1 (opt-in: BlockDef `junks`, the building tag `bamboo`, BlockDef `neon`).
// Junks: rafts of fishing junks moored hull to hull `gap` apart. Kelp Line one and reel it: the whole raft swings in with it, its crews are pitched into the
// water, and a police launch it sweeps into takes `ram`.
export const JUNK = {gap:4,ram:40};
// Bamboo scaffolding: Sargathoth climbs it at full speed (SARG.climbSpeed elsewhere). Reeled, the sheet peels off and drops across the street toward him as
// a net `net` px long that Tangles every troop and car under it for `netSeconds`. Fire grows `fireGrow` x as fast up a wrapped building.
export const BAMBOO = {net:300,netSeconds:6,fireGrow:3};
// Neon signs hang over the street on steel frames. Reeled, one is torn down: it lands for `damage` within `radius`, then lies live for `live` s, burning
// troops within `reach` (`wetReach` on a wet street) every `tick` s for `burn` with a `stun`.
export const NEON = {w:110,h:46,fallG:1400,damage:45,radius:60,live:4,tick:.4,burn:12,stun:.5,reach:50,wetReach:120};

// Hong Kong card 6, Act 2 (opt-in: the building deco `boxes`, BlockDef `harbourTunnel`, `ferries`).
// Container stacks: `h` px a box, `w` wide. Kelp Line a stack and reel to pull it over toward him; a falling stack topples the next like a tower (HK domino).
export const BOXES = {w:84,h:34,hp:12,value:90,colors:['#c0392b','#2f6f8f','#c9a441','#4f7d4a','#d9822b','#7a4a8a']};
// The Cross-Harbour Tunnel: reinforcements drive up out of the portal every `every` s (`cap` alive from it at once, cycling `roster`) unless `jam` or more
// wrecked, flattened or Tangled cars lie within `zone` px of the mouth.
export const PORTAL = {every:8,cap:10,jam:2,zone:110,w:150,roster:['apc','soldier','tank','soldier'] as const};
// Gridlock: in a jam of `chain` or more cars, a car that burns (a wreck's fire or a blast) goes up after `fuse` s, a blast of `damage` within `radius`
// that lights the next car within `gap` down the line.
export const GRIDLOCK = {chain:3,gap:120,fuse:1,radius:80,damage:40};
// Star Ferries: rideable at Stage 2 (`carries`) across the harbour.
export const FERRY = {carries:2};
// HK card 8, Act 3. The Mid-Levels escalator (BlockDef `escalator`): a covered moving walkway up the hill that carries anything standing on it at `speed` px/s;
// `sections` stretches of `hp` each (a broken one stops and what is on it slides back down at `slide`); the drive housing at its top end (`drive` w,h) reverses it
// when a heavy hit lands on it (`reverseCool` s between turns).
export const ESCALATOR = {speed:150,sections:6,hp:70,slide:170,drive:{w:70,h:56},reverseCool:2.5,canopy:38};
// Admiralty's stray beams (BlockDef `stray`): Atomotitan out in the harbour lances his Fission Beam across the level. Every `every` s (`first` s for the first) a pink
// sightline shows for `warn` s, aimed at the kaiju, then the beam fires for `fire` s, sweeping `sweep` degrees down through the aim. It pierces buildings built
// with no more than `cut` hp (they come down) and stops at the first sturdier one (`wall` damage every `tick`); troops and aircraft on it take `unitDamage`, the kaiju `damage` once.
// He stands `wade` px deep at the waterline, facing the city; the beam leaves his jaws.
export const STRAY = {first:6,every:9,warn:1.3,fire:1.1,sweep:16,width:14,range:2600,cut:260,wall:20,tick:.15,unitDamage:240,damage:14,knock:120,wade:110};

// Rivers, bridges, subways and armories (phase 3; wired up in src/game.ts, ground handling in src/terrain.ts).
export const RIVER = {
 // Wading: the kaiju moves at wadeSlow in water. Ground troops and vehicles in open water drown/sink (troops never walk in on their
 // own: they stop at the bank, so the bridge is the only way across).
 wadeSlow:.55,
 // Bridge spans: the deck is the street across them while they stand. Break one (pound or slam it from on top, hit it from below,
 // blast it, drop a tower or a sheared top on it) and it falls into the river with everything on it.
 spanHP:420,deckThick:Math.round(12*CITY_SCALE),spanPoints:4000,spanHeat:16,toppleMult:1.4,chunkDamage:45,
 // Subway: a slam on the street over the line, or a tower landing across it, caves the street in: a pit pitDepth deep (at least
 // pitMin wide) that troops fall into (fallDamage) and cannot climb out of. While any pit is open a train runs through every
 // trainEvery seconds, hitting what is down there.
 pitDepth:Math.round(58*CITY_SCALE),tunnelRoof:Math.round(22*CITY_SCALE),
 // A block with `tunnel: 'deep'` (San Francisco) digs deeper: deepPitDepth below the street under a deepTunnelRoof roof, about 80px
 // of tunnel, room for a Stage 1 kaiju standing. Every other block keeps pitDepth/tunnelRoof.
 deepPitDepth:110,deepTunnelRoof:30,
pitMin:Math.round(100*CITY_SCALE),pitPoints:600,pitHeat:8,fallDamage:40,
 // Trains run the line every trainEvery seconds whether or not the street is open, seen in cutaway under the street. Through a pit
 // they can be attacked (trainHP); one that hits the kaiju standing in a pit derails (the kaiju takes trainHitDamage and a shove).
 // A derailed train stays in the tunnel and the next one piles into it. After trainWrecks derailments the line is closed: no more
 // trains run. The tunnel roof (tunnelRoof below the street) leaves a solid band of street over the line; pits cut through it.
 trainEvery:5,trainSpeed:950,trainLength:Math.round(240*CITY_SCALE),trainDamage:90,trainHP:200,trainPoints:3000,trainHeat:15,
 trainHitDamage:5,trainKnock:320,trainWrecks:3,
 // A car driving into a pit careens off the edge and goes up when it lands.
 careenSpeed:1.15,careenLift:90,careenDamage:30,
 // Armory: destroying one stops squads arriving from its side of the block for armorySeconds.
 armorySeconds:40,armoryPoints:3000,armoryHeat:12,
};

// Phase 5: fire, rubble and the per-city twists (wired up in src/game.ts).
export const FIRE = {
 // A burning building takes dps x heat (heat climbs to 1 at grow/s); every spreadEvery seconds each neighbour within reach builds
 // exposure (spreadChance x heat) and catches when it reaches 1. Scorched walls and pools beside a wall build exposure at poolChance/s. At most cap buildings burn at once. Rain (Tokyo) halves growth and spread; a water tower douses.
 // Fire damage pays points but never charges the Ultimate. Sources: depot blasts, burning wrecks smashing into walls (wreckChance), fuel and flame
 // pools on the pavement within poolReach of a wall (poolChance per second).
 dps:7,grow:.12,spreadEvery:1.2,spreadChance:.35,reach:Math.round(36*CITY_SCALE),cap:6,poolChance:.35,start:.25,wreckChance:.35,poolReach:Math.round(24*CITY_SCALE),
};
export const RUBBLE = {
 // Destroyed buildings leave rubble mounds you can climb: a collapse heaps heightK x height (min..max) over its footprint, a toppled
 // tower leaves a ridge `ridge` high along where it fell. Mound sides slope over `side` of their width.
 heightK:.12,min:Math.round(8*CITY_SCALE),max:Math.round(30*CITY_SCALE),ridge:Math.round(16*CITY_SCALE),side:.3,
};
export const TWISTS = {
 // Mexico City: soft lake-bed ground. Slams, topple landings and blasts within sinkRadius sink nearby buildings sinkStep px (and
 // sinkDamage); a building sunk past sinkMax of its height gives way.
 sinkRadius:Math.round(170*CITY_SCALE),sinkStep:Math.round(9*CITY_SCALE),sinkDamage:30,sinkMax:.3,
 // Paris: catacombs under every street. Slams cave in anywhere (no trains), catacombDepth deep.
 catacombDepth:Math.round(46*CITY_SCALE),
 // Hong Kong: towers packed shoulder to shoulder go down like dominoes: crush falloff and chain strength are higher.
 dominoFalloff:.65,dominoChain:.7,
 // Tokyo: quake-proof towers (quakeHeight and taller) shrug off half of any blow under quakeBreak and sway instead.
 quakeHeight:Math.round(200*CITY_SCALE),quakeBreak:60,quakeKeep:.5,swaySeconds:.8,
 // Sydney: a southerly buster. The wind blows one fixed way per level (BlockDef `wind`). Fire spread to a downwind neighbour builds
 // exposure windDown x faster, to an upwind one windUp x (damped); embers carry one gap further downwind: the nearest building
 // downwind beyond FIRE.reach but within emberReach builds exposure at emberK of the spread rate. Smoke drifts smokeDrift px/s downwind
 // and flame tongues lean flameLean px with it.
 windDown:1.8,windUp:.35,emberReach:Math.round(150*CITY_SCALE),emberK:.5,smokeDrift:70,flameLean:6,
};

// City response (phase 5b): the city escalates as the block's destruction climbs past each threshold. Evacuation: every civilian
// flees and roadblocks (barriers, `roadblocks` each side) go up ahead of the kaiju. Martial law: the military response steps up a tier,
// never past `martialTop` (tier 5 is the boss arenas' low-cap support, so stepping a tier 4 level into it would cut the squad cap and the
// roster; a tier 4 level stays at tier 4, and a level already at tier 5 stays there), and the buildings still standing are reinforced (`reinforce` x HP). Air strike: a bombing run walks marked strikes across the kaiju
// (`bombs` of them, `bombGap` px apart, `bombStep` s apart), again every `bombEvery` s.
export const RESPONSE = {
 thresholds:[.2,.45,.65],labels:['EVACUATION','MARTIAL LAW','AIR STRIKE'],martialTop:4,roadblocks:2,roadblockOffset:Math.round(380*CITY_SCALE),
 // The air-strike stage only comes in a city's blocks from airStrikeFrom on (block 1 tops out at martial law).
 airStrikeFrom:1,reinforce:1.2,bombs:5,bombGap:Math.round(110*CITY_SCALE),bombStep:.4,bombEvery:20,
};
// Water mains (phase 5b): hydrants along district streets. Knock one over and the main bursts into a geyser for `seconds`: troops in
// `radius` are shoved away and stunned every `tick`, cars pushed, fires doused.
export const MAINS = {every:3,seconds:4,radius:Math.round(110*CITY_SCALE),tick:.5,damage:6,knockback:300,stun:.8,points:250,heat:6};
// Tunnelling (phase 5b): at Stage 3 a shoulder barge at street level bursts a walk-through tunnel in a building
// at least `minHeight` x the kaiju's height tall.
export const TUNNEL = {minHeight:1.25,points:800,heat:8};

// Elevated railway (phase 5b, Tokyo): a guideway `height` above the street on pillars every `pillar` px, in breakable spans
// (`spanHP`). The kaiju can stand on it. Trains run along it every `trainEvery` s; one that reaches the kaiju on (or level with) the
// track smashes into it and is thrown off, falling to the street to explode; one that reaches a broken span falls through.
export const ELEVATED = {height:Math.round(72*CITY_SCALE),pillar:Math.round(260*CITY_SCALE),thick:Math.round(13*CITY_SCALE),spanHP:300,
 trainEvery:6,trainSpeed:620,trainLength:Math.round(200*CITY_SCALE),points:2500,heat:14,trainPoints:3000,hitDamage:4,knock:280};

// San Francisco Act 1 (redesign phase 3): the Embarcadero, Union Square and Chinatown mechanics. All opt-in per level (src/levels.ts).
export const SF = {
 // Tunnel pocket: a breakable roof box over a sealed pit. Hit it from below (a jump into it, a heavy attack) until it gives.
 pocketHP:240,pocketWall:34,pocketThick:28,pocketPoints:600,pocketJump:60,
 // Targets (stronghold kind): a clock tower is tall and narrow, a command post wide and low. HP is CAMPAIGN.strongholdHP.
 clockW:72,clockH:250,commandW:150,commandH:78,
 // The crystal formation under Portsmouth Square: a big growth. Shattering it lifts the cap (liftCap) and grows the kaiju to Stage 2.
 formationW:132,formationH:150,formationHP:700,formationShards:40,
 // Garage cave-in: a slam over the garage opens a pit of parked cars (garageCars of them, pitDepth deep like a subway pit).
 garageCars:7,garagePoints:900,garageWidth:560,
 // Fireworks shop: destroyed, it goes off for fireworksSeconds: fireballs and a fire pool, and it lights neighbours within fireworksReach.
 fireworksSeconds:5,fireworksReach:150,fireworksDamage:5,fireworksBlast:70,fireworksPoints:700,
 // Lantern strings: a fuse of lanterns between two rooftops. Fire reaching either end runs along it at lanternSpeed px/s, lighting
 // a flame at each lantern (lanternSpacing apart) that burns lanternBurn s and sets the walls under it alight (FIRE system).
 lanternSpeed:140,lanternSpacing:46,lanternBurn:.9,lanternHeight:150,lanternPoints:60,
 // Fire trucks: drive to the nearest blaze, park, spray. Spraying douses fire pools in sprayReach and slows building fire spread a little.
 truckSpeed:70,truckSprayReach:170,truckSlow:.6,truckPark:40,
 // Police helicopter (a reskinned helicopter, spawned by a level's `air`), SWAT (reskinned soldiers: `swat`).
 // National Guard: when Chinatown's exit opens, guardSoldiers soldiers and an APC roll in from the east edge.
 guardSoldiers:4,guardApc:1,
};

// New York Act 1 (NYC rework card 2): the Battery, Wall Street and SoHo. All opt-in per level (src/levels.ts).
// Targets: Castle Clinton (`fort`) is a low round sandstone wall; the NYSE command post (`exchange`) is a wide columned facade with the NYPD
// post in front of it. HP is CAMPAIGN.strongholdHP.
export const NYC1 = {fortW:176,fortH:70,exchangeW:184,exchangeH:132};
// The Charging Bull (Wall Street, a level's `bull` x): a bronze prop. Heavy: only a kaiju with a strength rating of `minStrength` or more
// (src/presentation.ts ROSTER ratings[0]) can lift it. It is not a loose street object (stomps, waves, blasts, steam and rubble leave it
// alone, and a thrown one is never wrecked or exploded). It is thrown short and hard: `throwSpeed` and `throwLift` replace the usual
// throw, `throwDamage` is the damage of the flying body, and where it lands it breaks the street (spans, a cave-in)
// like a thrown building. Lifting it pays `points` once.
// It is bolted to its plinth until a kaiju lifts it, and it is destructible, but only by deliberate force: `hp` is its hit points and
// `breakPoints` the score for smashing it (once). Street damage never touches it. What hurts it: its own landing from a throw
// (`landDamage` at `landRef` px/s of fall speed, scaled by speed: a throw is two or three landings, bounces included), a slam or pound once it has been
// pried loose (`slam`, `pound`), a Meteor Drop rock (`rock`; a dive from at least `rockFall` px up, not a hop-slam), another thrown heavy prop (`hitByProp` x that prop's damage) and
// the Bull itself hitting a building or target hard in flight (`crash` x its flight damage). The damage states are a dent below
// `dentAt` of its hp, cracks below `crackAt`, a horn missing below `hornAt`. When it breaks the horns stay behind as a small grabbable prop
// (`headPoints` for the first lift). Around its spot the street is cleared of parked cars, lamps, junk and crowds within `clear` px,
// and `hintReach` is how close the kaiju must stand for the one-time "GRAB" hint.
export const BULL = {w:70,h:40,mass:5,points:600,minStrength:4,throwSpeed:420,throwLift:260,throwDamage:150,
 hp:400,breakPoints:900,landDamage:60,landRef:300,slam:60,pound:45,rock:35,hitByProp:.8,crash:.35,dentAt:.7,crackAt:.4,hornAt:.18,
 headPoints:150,rockFall:200,clear:190,hintReach:60,bump:.7};
// Steam vents (SoHo and Canal Street, a level's `vents`): the foreshadowing hazard. A manhole puffs harmlessly for `puff` s every
// `every` s (the first after `first` s, staggered by `stagger` s a vent). A slam or pound within `reach` of it (an Ultimate within
// `ultReach`) bursts it: a steam jet `height` tall for `seconds` s that, every `tick` s, scalds ground troops within `radius` (`damage`,
// `knockback`, `stun`), launches loose vehicles within `carRadius` (`carDamage`, lifted `carLift` x) and blinds any helicopter in the
// column (`blind` s: its wind-up is cancelled and it cannot fire or move). A spent vent stays quiet for `rearm` s, then puffs again.
// Steam is not fire: it never sets a building alight.
// Geysers (NYC Act 3, Hudson Yards, a level's `ventsAuto`): the same vents at full strength. They need no slam: each puffs as a warning
// (`geyser.warn` s, the first after `geyser.first` s, staggered by `geyser.stagger` s a vent) and then bursts on its own, every
// `geyser.every` s afterwards. A geyser jet is `geyser.height`x taller and `geyser.radius`x wider, runs `geyser.seconds` s and hits
// `geyser.damage`x harder; a self-burst pays nothing (only what it scalds does). A slam or pound still sets one off early.
export const STEAM = {first:3,every:7,stagger:2.3,puff:1.4,reach:Math.round(220*CITY_SCALE),ultReach:Math.round(520*CITY_SCALE),
 seconds:4.5,height:Math.round(230*CITY_SCALE),radius:Math.round(110*CITY_SCALE),carRadius:Math.round(90*CITY_SCALE),tick:.4,damage:7,knockback:320,stun:1,
 carDamage:14,carLift:2.6,blind:3,rearm:12,points:300,heat:6,
 geyser:{first:2.5,stagger:1.7,warn:1.2,every:6.5,seconds:3.4,height:1.7,radius:1.4,damage:1.6,carLift:1.3}};

// NYC Act 3 (rework card 5): Hudson Yards and Herald Square. All opt-in per level (src/levels.ts).
// Targets: Madison Square Garden (`arena`) is a wide drum, `arenaW` x `arenaH`, with the Army's field HQ (tents, trucks, a flag) at its foot.
// The rail-yard deck (`yard`): the deck is a row of bridge spans at street level (they are the ground until they break) over a live rail yard
// (a subway line with a deep tunnel: breaking a span opens a pit down to the yard floor and the trains running there show through it, grabbable at
// Stage 3). Whatever stands on a span when it breaks goes down with it: a building whose centre is on the span sinks `yard.sinkSpeed` px/s into
// the yard, leaning `yard.lean` radians over by the time it lands, then comes down (it topples toward the hole and crushes what it falls on).
// The deck spans are `yard.spanHP` tough (a span's drop pays `yard.points` once, on top of the usual bridge-span points); `yard.landDelay`: how long a sunk
// building stands in the yard, leaning, before it comes down.
export const NYC3 = {arenaW:230,arenaH:150,yard:{spanHP:360,sinkSpeed:70,lean:.32,landDelay:.35,points:900}};
// Parade balloons (Herald Square, a level's `balloons` [x, altitude]): giant helium balloons drifting at roof height, `size` px across (a
// shape per balloon, cycling `shapes`: generic figures only), non-solid, with `hp` (every hit counts for at least `minHit`, so any hit pops it). Each is held down by a handler crew (`crew` handlers on
// ropes `rope` px long at the end of its tether) and drifts `drift` px either way of its tether. Grabbing the tether (H) drags the balloon along
// overhead as the crew let go and scatter; throwing it (or letting go) releases the balloon, which floats off up and away (`floatSpeed`
// px/s up, `throwDrift` px/s sideways, gone above `ceiling` px over the street). Any hit pops it (a melee blow, a shot, a thrown wreck, a blast, the
// Flame Jet). A popped balloon falls `fall` px/s as a deflating sheet and drapes over what is under it (the highest roof or unit within its width):
// for `drape` s every ground trooper (and any helicopter) under the sheet is blinded: its wind-up is cancelled and it cannot move or fire (and for `blind` s after the cloth is gone). A
// helicopter stationed with a balloon (a `helicopter` unit within `shelter` px of it) holds position behind it, hidden from the kaiju (it does
// not fire) until the balloon is popped or taken away. `points` for a pop.
export const PARADE = {size:Math.round(130*CITY_SCALE),hp:10,minHit:10,crew:3,rope:Math.round(70*CITY_SCALE),drift:46,driftSpeed:.55,floatSpeed:70,throwDrift:140,ceiling:2600,fall:150,drape:7,blind:2.5,
 shelter:260,points:350,shapes:['dog','turkey','astronaut','kaiju'] as const,tether:{w:16,h:30,mass:.6}};

// New York secret level (NYC rework card 7, Coney Island). `wheel`: the Ferris wheel (src/rolling.ts rolls it): a huge round body, `d` across,
// `mass` heavy, standing on its base (a `wheelbase` building); breaking the base sets it loose at `shove`. It rolls on `friction` (far less than a car's
// RUNAWAY.friction, so a gentle boardwalk slope keeps it going), spins `spin` rad/s while it stands and bowls through `plows` buildings it flattens.
// `coaster`: the roller coaster. Its train (`trainW` x `trainH`, `mass`) shuttles along the track at `speed` like a cable car; the track is a row of
// `deco:'track'` buildings `sectionW` wide whose decks stand `deckH` above the street. A train whose leading end or middle has no deck under it (a section
// broken) derails: it is thrown off at `derailSpeed` / `derailLift` and, once it lands, runs away (`runaway` px/s, `plows` buildings) on the street's slope.
export const CONEY = {
 wheel:{d:Math.round(300*CITY_SCALE),mass:9,points:900,friction:8,shove:70,plows:4,spin:.18,baseW:Math.round(84*CITY_SCALE),baseHP:260},
 coaster:{trainW:Math.round(150*CITY_SCALE),trainH:Math.round(26*CITY_SCALE),mass:5,points:600,speed:96,sectionW:Math.round(100*CITY_SCALE),deckH:Math.round(210*CITY_SCALE),
  derailSpeed:210,derailLift:150,derailDamage:60,runaway:200,plows:3,sectionHP:150},
};

// Runaway cable cars (SF Act 2, Nob Hill). A vehicle in the `rolling` state is driven by the street's slope alone: it picks up
// `gravity` px/s² per unit of slope (rise over run) toward downhill, loses `friction` px/s² to rolling resistance (so on flat
// ground it coasts to a stop below `stopSpeed`), and tops out at `maxSpeed`. Cable cars on their line (`cable` state) shuttle at
// `cableSpeed`; when the powerhouse goes down every one is shoved loose at `shove`. On a building it hits for
// impactDamage x mass x (speed / impactRef, clamped); a building it destroys is bowled through (the car keeps `plowKeep` of its
// speed and has `plows` of them in it), a building left standing wrecks it (it is launched on the careening-car rules, so it goes up
// when it lands). Troops and vehicles in its way take unitDamage and are shoved.
export const RUNAWAY = {
 gravity:1700,friction:90,maxSpeed:560,stopSpeed:14,shove:110,cableSpeed:46,
 plows:3,plowKeep:.78,impactDamage:200,impactRef:260,impactMin:.3,impactMax:1.6,crashLift:130,crashSpeed:.35,crashDamage:30,unitDamage:30,
 // Parked cars on a level's `tumble` slope (Lombard Street) are let go when the camera comes within tumbleRange; each is nudged by `shove`.
 tumbleRange:1000,tumbleStagger:.18,points:150,
};

// SF Act 2 (Financial District, Fisherman's Wharf). Targets: the pyramid tower is a very tall narrow stronghold target; the Coast Guard
// cutter is a floating one (src/ship.ts): it rides the water at the waterline, takes damage like any objective and sinks when it is
// destroyed (sinkSeconds to go under, listing as it goes). `scale` on a level's target grows or shrinks a ship (the aircraft carrier
// of a later level is the same hull at a bigger scale). The hull is hit from the water or from the deck.
export const SF2 = {
 pyramidW:150,pyramidH:640,
 cutterW:330,cutterH:96,cutterDeck:34,sinkSeconds:5,sinkDepth:1,listMax:.16,
 // The bank vault (a cache building tagged `vault`): cracked open it spills gold: goldPoints and goldBursts of gold-coloured bursts.
 goldPoints:1500,goldBursts:5,
 // Transit center: a bus terminal under a long roof park (the elevated system, drawn as a park). A span that falls onto a bus
 // wrecks it (busCrush damage, points per bus).
 busCrush:60,busPoints:250,
 // Sea lions on Pier 39: they flop away from the kaiju once it is within lionAlarm and dive into the water at the pier edge.
 lionAlarm:420,lionSpeed:90,lionHop:150,lionPoints:30,
 // Kaiban's silhouette wades across the bay behind the fog, roaring when the kaiju reaches its trigger.
 kaibanSpeed:14,kaibanRoar:3,
 // Roof fixtures of the Wharf and the Financial District: hit points and the score for smashing each.
 roofHP:{sign:40,crab:60,helipad:90,billboard:50,ball:30} as Record<'sign'|'crab'|'helipad'|'billboard'|'ball',number>,roofPoints:{sign:600,crab:800,helipad:900,billboard:700,ball:0} as Record<'sign'|'crab'|'helipad'|'billboard'|'ball',number>,
};
// Fog (Fisherman's Wharf; the Golden Gate reuses it): a level's `fog` is {from, to, max}: the overlay is clear before `from`,
// thickens linearly to `max` (0-1 opacity) at `to`, and holds. `tint` is the fog colour.
export const FOG = {tint:'#d9dee0',drift:6};

// SF Act 3 (redesign phase 5): The Fault (Level 7). Fault cracks are set off by a slam or a pound within `reach` of them (an Ultimate
// within `ultReach`); each sets off a district quake: everything within `radius` (`ultRadius` for an Ultimate) shakes (`sway` s),
// takes damage that falls off with distance, and a shockwave rolls out both ways from the crack. The quake bursts the gas mains
// within `mainRadius`. The last crack is the Big One: the whole level shakes for `bigSeconds`, every building is hit, and the
// freeway pancakes: each column's upper deck gives way (a `pancakeGap` s after the one before), the lower deck `pancakeDrop` s later,
// crushing what is under it for `crushDamage`.
export const CRACK = {
 reach:Math.round(260*CITY_SCALE),ultReach:Math.round(620*CITY_SCALE),radius:Math.round(700*CITY_SCALE),ultRadius:Math.round(1150*CITY_SCALE),
 damage:46,ultDamage:92,sway:2.2,shake:12,ultShake:20,waveDamage:30,mainRadius:Math.round(560*CITY_SCALE),points:1800,shards:14,
 deckGap:Math.round(80*CITY_SCALE),pancakePoints:700,bigSeconds:6,bigDamage:60,bigShake:16,pancakeGap:.28,pancakeDrop:.55,crushDamage:70,crushKnock:200,unitStun:1.2,unitDamage:20,
};
// Gas mains (The Fault): the hydrants of a level with `gas` are gas mains. A burst main is a fire geyser for `seconds`: it burns
// troops and cars within `radius` (`dps`, ticking every `tick`) and sets every building within `ignite` alight. `fireCap` on the
// level raises FIRE.cap (how many buildings may burn at once).
export const GAS = {seconds:7,radius:Math.round(120*CITY_SCALE),ignite:Math.round(150*CITY_SCALE),tick:.5,damage:9,knockback:260,points:400,heat:8,height:190,fireCap:16};

// SF Act 3: Bay Bridge (Level 8). The bridge decks stand `deckRise` above the water's level (a `bridge` with `rise`); the double-deck west span
// has an upper deck (a long building with stacked-tier hit parts: two climbable towers and a slab `clear` above the lower road, `slab` thick,
// with a `gap` between each tower's legs wide enough for a Stage 3 kaiju). The carrier is the cutter's hull at `scale`; it launches a jet
// every `launchEvery` s while the kaiju is within `range` and fewer than `maxJets` are up, each climbing to cruise over `climb` s.
export const BRIDGE = {deckRise:Math.round(150*CITY_SCALE),clear:Math.round(165*CITY_SCALE),slab:Math.round(22*CITY_SCALE),leg:Math.round(26*CITY_SCALE),gap:Math.round(120*CITY_SCALE),
 upperHP:900,upperPoints:2500,towerHP:700,carrierScale:2.3,launchEvery:7,maxJets:2,range:1500,climb:1.1,carrierPoints:6000};

// SF Act 3: Golden Gate (Level 9). Kaiban waits (a silhouette in the fog) on the span until the kaiju passes `wake`. The fight uses the shared
// rival moves (src/rival.ts) and adds the fog charge: every `chargeEvery` s Kaiban vanishes into the fog (`vanish`), a roar and a growing
// silhouette at the edge of the view telegraph it (`telegraph`), then it charges out at `chargeSpeed` (a hit of `chargeDamage` on contact).
// As its health falls past each break the deck gives way under both kaiju (they end chest-deep at the tower feet). At 0 health it is not
// KO'd: it retreats into the fog (`retreatSpeed`, fading over `retreatFade` s) while the main span comes down (`collapseGap` s apart).
export const GATE = {chargeEvery:13,vanish:.9,telegraph:1.5,chargeSpeed:430,chargeDamage:12,chargeKnock:330,fogDistance:760,chargeOvershoot:380,
 retreatSpeed:140,retreatFade:3.2,collapseGap:.4,wakeShake:12,tower:Math.round(430*CITY_SCALE)};

// Kaiban as a boss (src/rival.ts, any boss level whose rival is Kaiban): the player's own kit turned on the kaiju. He is slow but hits hard.
// Up close he barges (the shared melee). At mid range he scoops the street and flings a Debris Shotgun fan (`rocks` chunks between
// `angle` degrees, fast and flat to lobbed, each stopping on the first building or the kaiju it meets: short range, harsh point-blank).
// Every third mid-range attack (and any attack from `far` away) is a Stampede: a bellow (`stampedeTelegraph` s, he locks his facing and a
// lane shows on the street), then a head-down charge of `stampedeReach` px at `stampedeSpeed` that hits the kaiju once, wrecks every
// building in the lane and cannot be staggered, then `stampedeRecover` s winded (the opening to hit back). `meleeStreak` barges in a
// row from point blank are broken up by a Stampede.
export const KAIBAN_BOSS = {speed:80,shotgunTelegraph:.9,shotgunCooldown:2.6,rocks:6,rockDamage:3,rockSpeed:[380,520] as [number,number],rockAngle:[8,50] as [number,number],rockGravity:1100,rockLife:.9,rockKnock:60,rockSize:9,rockCap:12,
 stampedeTelegraph:1.3,stampedeReach:640,stampedeSpeed:400,stampedeDamage:14,stampedeKnock:360,stampedeBuilding:400,stampedeRecover:2,far:520,meleeStreak:2};
// Tlézcatl as a boss (src/rival.ts, any boss level whose rival is Tlézcatl): the player's own kit turned on the kaiju, picked by range.
// Up close he rakes (the shared melee). At mid range (up to `far`) a Flame Jet: a flare at the jaws (`jetTelegraph` s, he locks his
// facing and the cone's reach shows on the street), then a cone `jetRange` long and widening to `jetWidth` that sweeps down from
// `jetUp` to `jetDown` degrees over the first 70% of `jetSweep` s (then holds low, scorching the street), burning the kaiju for `jetDamage` every `jetTick` s. It stops at the first building and the
// street, and leaves fire patches (`fireCell` px wide, at most `fireCap`, burning `fireSeconds` s for `fireDamage` every `fireTick`)
// where it washes the street. It cannot be staggered, then he is winded for `jetRecover` s. From `far` away he lobs `lobs` lava globs
// (`lobTelegraph` s rear-up, arcing `lobFlight` s onto the kaiju's spot, `lobSpread` px apart); a glob hits for `lobDamage` or splashes a pool
// `lobPool` px wide that burns `lobPoolSeconds` s for `lobPoolDamage` every `fireTick`. Below `diveBelow` of his health every `diveEvery`th
// attack is a Magma Dive: a crouch (`diveTelegraph` s, the landing ring shows where the kaiju stood), a leap of up to `diveRange` px that
// cannot be staggered, and a slam (`diveDamage` inside `diveRadius`, a lava ring `diveGlobs` globs out both ways and a pool under him), then
// `diveRecover` s winded. Below `eruptBelow` he plants for one Eruption: `eruptCharge` s of shuddering, then `eruptGlobs` globs rain on
// random spots out to `eruptRange` px (`eruptGlobDamage` each, pools of `eruptPool` px). A hit of `eruptBreak` strength (a Heavy or an
// Ultimate) in the charge breaks it up: it is spent and he is staggered `eruptStagger` s. Either way it is one per fight, and after the burst
// he is winded `eruptRecover` s. Pools and patches expire; a retreat or a KO clears every move.
export const TLEZCATL_BOSS = {speed:95,far:430,
 jetTelegraph:.9,jetSweep:1.5,jetRange:300,jetWidth:[8,40] as [number,number],jetUp:25,jetDown:-34,jetTick:.12,jetDamage:3,jetKnock:30,jetRecover:1.6,jetBuilding:6,jetCooldown:.8,
 fireCell:36,fireCap:16,fireSeconds:3.2,fireDamage:4,fireTick:.4,fireHeight:16,
 lobs:3,lobTelegraph:1,lobFlight:[.9,1.15] as [number,number],lobSpread:90,lobDamage:9,lobKnock:80,lobSize:9,lobGravity:1500,lobPool:64,lobPoolSeconds:4,lobPoolDamage:4,lobCooldown:2.6,
 diveBelow:.5,diveEvery:3,diveTelegraph:1.1,diveFlight:.75,diveRange:520,diveHeight:210,diveDamage:16,diveRadius:130,diveKnock:320,diveGlobs:6,diveGlobSpeed:[220,380] as [number,number],diveGlobAngle:[35,70] as [number,number],diveGlobDamage:7,divePool:90,diveRecover:2,diveCooldown:1,
 eruptBelow:.25,eruptCharge:1.8,eruptBreak:220,eruptStagger:2.6,eruptGlobs:14,eruptRange:640,eruptFlight:[.9,1.5] as [number,number],eruptGravity:1900,eruptGlobDamage:11,eruptPool:60,eruptPoolSeconds:3.5,eruptRecover:2.6,eruptCooldown:1,
 poolCap:24,meleeCooldown:2};

// Belial as a boss (src/rival.ts, any boss level whose rival is Belial: Estadio Azteca, Free Play, Paris's arena): the player's own kit
// turned on the kaiju, played as a KITER with fewer HP than Tlézcatl (`hpScale` x the shared boss health). He walks at `speed`, stops
// closing on the kaiju inside `hold` px and walks away at `kiteSpeed` x speed inside `kite` px (when there is room behind him).
// Up close he claws (the shared melee). If the kaiju stays within claw range for `pressSeconds` or lands a hit on him, he BACK-POUNCES:
// a `backTelegraph` s crouch, then a quick leap (`backFlight` s, `backHeight` px up) `backLeap` px directly away that leaves an acid
// puddle `backPool` px wide where he stood, `backRecover` s winded; `backCooldown` s before the next, and only with `backEdge` px of room
// behind him (cornered, he fights). At mid range (up to `far`) he spews ACID VOMIT: `vomitTelegraph` s (the gland swells, facing locked, a
// landing marker on the street where the kaiju stood), then a stream for `vomitSeconds` s. The stream is the player's spew: a ballistic
// arc under `vomitGravity`, launched at `vomitSpeed[1]` (full pressure) and sagging to `vomitSpeed[0]` as the gland drains, so it lands on
// the marker first and falls back towards him. It stops on the first building (`vomitBuilding` damage per tick), crust or the street; it
// burns the kaiju it passes through for `vomitDamage` every `vomitTick` s (corroding it for as long as it touches), splashes `vomitSplash` px
// where it lands and leaves puddles `vomitPuddle` px wide. A crust it lands on is dissolved. Then `vomitRecover` s winded. From `far` away
// (and every `pounceEvery`th mid-range attack under `pounceBelow` of his health) he ACID POUNCES: `pounceTelegraph` s crouch with a
// landing ring on the kaiju's spot, a leap of up to `pounceRange` px (`pounceFlight` s, `pounceHeight` px up) that cannot be staggered,
// and a splash (`pounceDamage` inside `pounceRadius`, soaking the kaiju to `pounceStacks` of corrosion, acid puddles `pouncePool` px wide),
// then `pounceRecover` s winded. Once per fight, below `delugeBelow` of his health, the ACID DELUGE: planted for `delugeCharge` s of
// swelling, then a geyser for `delugeSpout` s raining `delugeDrops` drops on alternating sides out to `delugeRange` px each way (they
// fall at `delugeFall` px/s under `delugeGravity`; a drop that hits the kaiju does `delugeDamage` and soaks `delugeSoak` stacks, one
// that lands splashes `delugeSplash` px and leaves a puddle). A hit of `delugeBreak` strength (a Heavy or an Ultimate) in the charge breaks
// it up (spent, he is staggered `delugeStagger` s); either way he is winded `delugeRecover` s after the burst.
// Puddles (all of his): last `puddleSeconds` s, `puddleCell` px cells, at most `puddleCap`, burning the kaiju `puddleDamage` every
// `puddleTick` s and corroding it. CORROSION is on the kaiju: contact adds a stack per `corrodePerStack` s of exposure (the first contact
// gives one; a Pounce or drop soaks to a number outright), up to `corrodeMax`; each stack raises the damage the kaiju takes by
// `corrodeVuln` (src/combat.ts); out of the acid it fades over `corrodeFade` s from full, `burnOff` x faster while Tlezcatl breathes the
// Flame Jet or stands in his own lava pool / fire. Pools, drops, stacks and every move clear on a retreat or a KO.
// FLOOD hooks (only when the level has `finale.flood`; card 7 builds the flood and hands tickRival its surface and crusts): he is immune to
// the flood, every `diveEvery`th attack he SUBMERGES (`diveTelegraph` s ripple, then untargetable for `diveUnder` s) and resurfaces with a
// splash (`surfaceDamage` inside `surfaceRadius`), beneath the kaiju with chance `surfaceUnder`, else up to `surfaceRange` px from it,
// `surfaceRecover` s winded; every `crustEvery`th attack he pounces onto a crust within `pounceRange` (and off it again with any leap).
// `swim` (card 7): over flooded ground he swims, his feet `swim` px under the acid's surface (he fights at the kaiju's height, not down on the bed under it); a crust or dry ground is his floor as before.
export const BELIAL_BOSS = {hpScale:.8,speed:90,hold:300,kite:200,kiteSpeed:.8,far:380,edge:60,
 pressSeconds:1.6,backTelegraph:.3,backFlight:.45,backHeight:90,backLeap:300,backPool:70,backRecover:.5,backCooldown:6,backAfter:.9,
 vomitTelegraph:.9,vomitSeconds:1.5,vomitSpeed:[230,560] as [number,number],vomitGravity:700,vomitTick:.14,vomitDamage:3,vomitKnock:30,vomitBuilding:6,vomitSplash:34,vomitPuddle:56,vomitRecover:1.5,vomitCooldown:.8,
 pounceTelegraph:1,pounceFlight:.7,pounceHeight:230,pounceRange:560,pounceDamage:14,pounceRadius:120,pounceKnock:300,pounceStacks:2,pouncePool:150,pounceRecover:1.8,pounceCooldown:.9,pounceBelow:.5,pounceEvery:3,
 delugeBelow:.4,delugeCharge:1.8,delugeBreak:220,delugeStagger:2.6,delugeSpout:2.2,delugeDrops:36,delugeRange:600,delugeFall:420,delugeGravity:1100,delugeDamage:8,delugeKnock:60,delugeSoak:1,delugeSplash:26,delugeRecover:2.4,delugeCooldown:1,
 puddleSeconds:4.5,puddleCell:40,puddleCap:22,puddleDamage:2,puddleTick:.4,
 corrodeMax:3,corrodePerStack:.4,corrodeVuln:.15,corrodeFade:5,burnOff:4,
 diveEvery:4,diveTelegraph:.6,diveUnder:2.2,surfaceUnder:.6,surfaceRange:420,surfaceDamage:10,surfaceRadius:100,surfaceKnock:240,surfaceRecover:.8,crustEvery:3,swim:56};

// Myrmex as a boss (PAR rework card 5; src/rival.ts, any boss level whose rival is Myrmex: Tour Eiffel, Free Play, Sydney's arena until the Sydney rework):
// the player's own kit turned on the kaiju, played as THE AIR. He has `hpScale` x the shared boss health and keeps off the ground.
export const MYRMEX_BOSS = {hpScale:.85,
 // High points. He stands on a POST: one of the level's perches (RivalEnv `perches`, e.g. a climbing finale's ledges), else the top of a solid building
 // between `roofMin` and `roofMax` px above the street and at least `roofWidth` px wide, else the AIR: he hangs `hoverHeight` px over the street (his feet),
 // gliding down at `hoverSink` px/s and wing-beating back up (a `beatTime` s rise) whenever his feet drop to `hoverMin`. He picks the post (within
 // `hopRange` px of him) that puts him nearest `prefer` px from the kaiju, never one within `crowd` px of it.
 roofMin:120,roofMax:340,roofWidth:60,hoverHeight:250,hoverSink:40,hoverMin:170,beatTime:.35,hopRange:700,prefer:380,
 // PERCH HOPPING: every `hopEvery` s on a post, or at once when the kaiju reaches him (within `crowd` px across and its feet within `crowdRise` px of his),
 // a wing-buzz (`hopTelegraph` s) then a glide to the new post at `hopSpeed` px/s (at least `hopMin` s), arcing `hopArc` px up. A kaiju farther than
 // `far` px away gets a hop toward it instead of a bomb. A roof post that falls, topples or is lifted under him sends him up to a new one at once.
 hopEvery:6,hopTelegraph:.5,hopSpeed:560,hopMin:.45,hopArc:110,crowd:150,crowdRise:70,
 // UP CLOSE, THE STING: with the kaiju within `stingRange` px across and below him, a `stingTelegraph` s wind-up (a shadow on the street where the kaiju
 // stood, shrinking as he commits), then a `stingFlight` s dive onto that spot that cannot be staggered. A kaiju within `stingRadius` px of the landing
 // (and not jumping clear) takes `stingDamage` (`stingKnock` shove) and `stingPoison` poison stacks. He lands on the street (his opening: `stingRecover` s)
 // and wing-jumps back up to a post (`riseTime` s) after it. `stingCooldown` s before the next move.
 stingRange:220,stingTelegraph:.7,stingFlight:.42,stingDamage:12,stingKnock:220,stingRadius:72,stingPoison:2,stingRecover:1.3,stingCooldown:.5,riseTime:.6,
 // AT RANGE, VENOM BOMBS: from a post (up to `far` px from the kaiju) a `bombTelegraph` s wind-up (the stinger swells), then a bomb thrown from the stinger
 // that lands on the kaiju's spot after `bombFlight` s under `bombGravity`. It bursts on the first thing it meets (the kaiju: `bombDamage`, `bombKnock`,
 // `bombPoison` stacks; a building: `bombBuilding` damage; else the street or a roof) into a POISON CLOUD of radius `cloudRadius` that hangs `cloudSeconds` s,
 // drifting `cloudDrift` px/s the way it was thrown and swelling by `cloudGrow` of its radius over its life (the player's cloud code). A kaiju in a cloud
 // takes a poison stack at once and another every `cloudDose` s it stays in. At most `cloudMax` of his clouds at once (a new one replaces the oldest).
 // Then `bombRecover` s winded and `bombCooldown` s before the next move.
 far:900,bombTelegraph:.8,bombFlight:.9,bombGravity:900,bombDamage:10,bombKnock:80,bombPoison:1,bombBuilding:20,bombSize:10,
 cloudRadius:90,cloudSeconds:5,cloudDrift:18,cloudGrow:.3,cloudMax:3,cloudDose:.8,bombRecover:.7,bombCooldown:1.2,
 // ULTIMATE, THE SWARM: once per fight, below `swarmBelow` of his health, planted on his post for `swarmCharge` s (the abdomen swells), then `swarmCount`
 // drones that go for the kaiju only: `droneSpeed` px/s, living `droneLife` s, each stinging at most every `droneSting` s for `droneDamage` and a poison
 // stack. A hit of `swarmBreak` strength (a Heavy or an Ultimate) in the charge breaks it up (spent, `swarmStagger` s staggered). Either way it is spent;
 // after the release he is winded `swarmRecover` s. At most `droneCap` of his drones at once. Acid (and Tlézcatl's flame) kills them as it kills wild drones.
 swarmBelow:.5,swarmCharge:1.6,swarmBreak:220,swarmStagger:2.4,swarmCount:18,droneLife:7,droneSpeed:230,droneSting:1.2,droneDamage:.6,droneCap:30,swarmRecover:1.2,swarmCooldown:1,
 // POISON on the kaiju (HUD pips): up to `poisonMax` stacks; every `poisonTick` s it takes `poisonDamage` per stack (damage over time, not vulnerability).
 // A dose resets the clock: `poisonSeconds` s after the last dose a stack wears off, then another every `poisonStep` s.
 poisonMax:3,poisonTick:.5,poisonDamage:.4,poisonSeconds:3,poisonStep:1,
 // LEGS HOOK (card 7's corrodable finale, only with `finale.legs`: RivalEnv `leg` is the tower section the kaiju is corroding): his bombs aim at the leg
 // (the point of it nearest the kaiju), and every `legEvery` s while the kaiju stands within `legReach` px of it he sends `legDrones` drones at it.
 legEvery:8,legDrones:2,legReach:140};

// New York's Empire State finale (NYC rework card 6; `finale.perches` in src/levels.ts, tickClimbFinale in src/game.ts, the `perch` fields in src/rival.ts).
// The tower is a staircase of setbacks: each ledge is `ledge` px wide (room for the kaiju and Tlézcatl side by side), the tiers rise to `tops`
// (px above the street), the mast stands on the summit. Tlézcatl climbs ahead of the kaiju and fights from the ledges (the perches). He stays put
// until the kaiju has stood on his ledge for `press` s (or `rest` s have passed with him idle), then telegraphs (`telegraph` s) and goes to the next
// ledge: a leap (`leapTime` s) when the rise is at most `leapRise`, otherwise a scramble up the wall at `climbSpeed`. From a ledge his Flame Jet
// sweeps steeply down the wall (`jetUp` to `jetDown` degrees) and his lobs land on whatever setback is below the kaiju; he never Magma Dives from
// a ledge. At each health break the ledge under the kaiju gives way after `warn` s of rumbling: the slab above the next tier down is cut away
// (`rubble` slabs rain to the street) and both kaiju drop a tier; `stagger` s of shaking. The wake splits the street at `crack`
// px before the tower: `pools` magma pools burn there. At 0 health he retreats: a dive (`diveTime` s) off the tower onto the cracked street, then
// he sinks into the magma over `sinkTime` s.
export const EMPIRE = {tw:1500,ledge:260,tops:[300,800,1300,1750,2100] as number[],east:[1500,1440,1420,1380,1340] as number[],mast:400,
 press:2.2,rest:16,telegraph:.9,leapRise:380,leapTime:.8,climbSpeed:250,jetUp:15,jetDown:-72,lobApex:130,
 warn:1.1,rubble:14,stagger:2.2,crack:520,pools:5,poolSeconds:9,poolDamage:5,wakeShake:14,diveTime:1.5,sinkTime:2.6,diveHeight:260};

// New York Act 2 (NYC rework card 3): Times Square, Grand Central and Central Park. Every field below is read only by a level that opts in
// through a BlockDef field (src/levels.ts), so no other level changes.
export const NYC2 = {
 // Times Square, the only night level (BlockDef `night`): the city's own mood is swapped for this one wherever the game reads it. A grid
 // blackout (the substation destroyed) darkens that grid's windows (only `darkWindows` of them stay lit) and every billboard on it:
 // the facade screens (BuildingSpec `board`) and the roof screens (roof fixture `billboard`).
 night:{top:'#070a1d',bottom:'#2b2152',far:'#151b3b',mid:'#10162f',near:'#0b1025',win:'#ffd98a',lights:1,sun:'#dfe6ff'},
 darkWindows:.04,boardPoints:300,
 // Day-to-night ramp (BlockDef `moodRamp`): the moods between the city's day and `night`. Blended by the camera's world x (src/game.ts `moodNow`).
 // SoHo sinks into `golden` then `dusk`, Times Square opens at `dusk`, runs to `night` and lifts to `predawn`, Grand Central opens at `dawn` and reaches day.
 golden:{top:'#6f93b8',bottom:'#f2b872',far:'#a39a8c',mid:'#85807a',near:'#5d5c5e',win:'#f1c776',lights:.28,sun:'#ffc06a'},
 dusk:{top:'#3d3a6e',bottom:'#e0875a',far:'#62597a',mid:'#4f4a69',near:'#383754',win:'#ffd98a',lights:.5,sun:'#ff9a5c'},
 predawn:{top:'#0c1230',bottom:'#8a9cc4',far:'#2a3358',mid:'#202848',near:'#161c38',win:'#ffd98a',lights:.7,sun:'#cfd8f5'},
 dawn:{top:'#6b7fa8',bottom:'#f4b9a0',far:'#8d8a99',mid:'#76748a',near:'#555468',win:'#f0cf90',lights:.35,sun:'#ffcf8a'},
 // One Times Square's ball (roof fixture `ball`): any hit that breaks it (or the tower coming down) knocks it loose. It drops `fall` s to
 // the street, then rolls down Broadway away from the kaiju: a heavy rolling body (src/rolling.ts) starting at `speed` px/s and shedding
 // `glide` px/s of it a second, so it runs a long way. It scatters and crushes the crowd (`crowdPoints` a person) and wrecks what it hits.
 ballSize:Math.round(46*CITY_SCALE),ballMass:6,ballSpeed:330,ballGlide:14,ballFall:.9,ballPoints:1500,crowdPoints:10,
 // Once it is down the ball is a prop a Stage 2+ kaiju can carry (the Charging Bull's rules): grabbable while parked or rolling slower than `ballGrabSpeed`.
 // Thrown forward it is a bowling ball: a flat arc (`ballThrowSpeed`, `ballThrowLift`) that rolls again on landing at `ballReroll` of its speed (at least
 // `ballRerollMin`), plowing the crowd, cars and troops through the usual rolling impacts. W + throw lobs it (`ballLobSpeed`, `ballLobLift`) for anti-air.
 // `ballThrowDamage` is the flying body's damage. Every hard impact of a thrown ball (a building, the rival or the target, in flight or rolling faster
 // than `ballChipSpeed`; at most one per `ballChipGap` s) costs it 1 of `ballHp`: cracked panels, then (at half) broken segments, then at 0 it shatters
 // for `ballShatterPoints` and a HAPPY NEW YEAR banner. The drop itself pays `ballPoints` once; throws earn the normal impact and crowd points.
 ballGrabSpeed:70,ballThrowSpeed:520,ballThrowLift:190,ballLobSpeed:150,ballLobLift:640,ballThrowDamage:150,ballReroll:.9,ballRerollMin:160,
 ballHp:4,ballChipSpeed:150,ballChipGap:.3,ballShatterPoints:2500,ballHint:260,
 // Grand Central. The terminal target (`art:'terminal'`) is a wide stone facade with a clock and a statue group. The concourse
 // (BlockDef `concourse`) is the roof over the Main Concourse: a building you stand on; once it is broken the pit opens with
 // `commuters` people and `police` officers in it.
 terminalW:Math.round(150*CITY_SCALE),terminalH:Math.round(104*CITY_SCALE),
 concourseHP:260,concoursePoints:1800,commuters:26,police:4,
 // Central Park. The zoo's animals (BlockDef `zoo`) bolt from the kaiju once it is within `zooAlarm` and run `zooRun` px before they are
 // gone (the sea-lion logic, with nowhere to dive). Carriage horses (BlockDef `carriages`) bolt too: once the kaiju is within `boltRange`
 // the carriage runs away at `boltSpeed` px/s, shedding `boltGlide` px/s of it a second, and smashes through what stands in its way.
 zooAlarm:380,zooSpeed:150,zooRun:620,zooPoints:80,
 carriageW:Math.round(92*CITY_SCALE),carriageH:Math.round(34*CITY_SCALE),carriageMass:2,carriagePoints:220,boltRange:420,boltSpeed:340,boltGlide:24,
};

// NYC fix card 5: density behind and in the street of the New York route levels. Art tunables and the clutter's placement; every field is read only by a level
// that opts in (cityLevel's `clutter` option, and the NYC districts in src/game.ts), so no other city changes.
// Back row (drawn behind the playable row, in front of the skyline): `backParallax` of the camera's speed, in cells `backCell` wide.
// Clutter: `perGap` pieces tried per street gap (`edge` and `lotMax` in authored units: nothing within `edge` of the world's ends or in an open lot wider than `lotMax`,
// nothing within `targetClear` of a stronghold's target); `dims` is [w, h, value, hp] per walk-through prop kind.
export const NYC5 = {
 backParallax:.82,backCell:150,midParallax:.3,farStep:38,
 edge:200,lotMax:700,targetClear:250,perGap:3,
 dims:{kiosk:[40,42,25,14],cab:[54,26,35,12],cart:[36,32,30,10],scaffold:[130,44,40,16],news:[32,43,20,20]} as Record<string,[number,number,number,number]>,
};

// ---- Mexico City rework, card 2: Popocatépetl (the volcano schedule). docs/MEX_REWORK.md ----
// A level opts in with `volcano:1|2|3|4` (src/levels.ts BlockDef); a level without it is state 0, today's skyline, nothing else. Every number is read in src/game.ts.
export const VOLCANO = {
 // Skyline plume per state 1-4 (`puffs` smoke puffs in a loop, `speed` loop rate, `size` radius scale, `rise` how high the column climbs in px,
 // `drift` sideways px, `alpha` opacity, `color` smoke). State 0 keeps the old six-puff loop untouched.
 plume:[
  {puffs:3,speed:.04,size:.7,rise:90,drift:50,alpha:.28,color:'#d9cbbb'},   // 1 wisp: thinner and slower than the old smoke
  {puffs:7,speed:.09,size:1.25,rise:150,drift:110,alpha:.5,color:'#9a8f82'},   // 2 plume: bigger and darker
  {puffs:9,speed:.1,size:1.7,rise:200,drift:90,alpha:.62,color:'#5f5851'},    // 3 ash: a heavy column
  {puffs:11,speed:.14,size:2.1,rise:230,drift:70,alpha:.72,color:'#2e2524'},  // 4 erupting: a dark eruption column with a glowing base
 ],
 puffSeconds:4,         // volcanoPuff(): one extra puff rises from the crater for this long (the hook Templo Mayor's arrival calls)
 flareSeconds:1.6,      // an Eruption flares the crater for this long (state 2 and up)
 tremor:5,              // the light shake an Eruption's flare adds (px of `shake`, state 2 and up; the Ultimate's own shake is bigger)
 erupt:{shake:16,banner:'POPOCATÉPETL ERUPTS',bannerSeconds:2.8,flare:3},  // the scripted switch to state 4: big shake, banner, a long flare
 // Ash fall (states 3-4, and state 2 past a level's `ashLate`): grey flakes drifting down over the whole view.
 flakes:[70,110],       // flake count at state 3 / 4 (state 2 past ashLate uses the first number)
 ashFall:[40,90],       // fall speed px/s, slowest and fastest flake
 ashDrift:22,           // sideways drift px/s
 // The sky at states 3 and 4: the city's mood mixed toward these colours by `k`, smog on (state 4 is the eruption's red-black).
 tint:[
  {k:.32,top:'#7b7167',bottom:'#9c8f7f',far:'#6f675e',mid:'#6a625a',near:'#5a544e',sun:'#8a7f70'},   // 3 ash: a dimmer sun
  {k:.72,top:'#190808',bottom:'#8a2f1c',far:'#2a1715',mid:'#241311',near:'#1c0f0e',sun:'#b3321c'},   // 4 erupting: red and black
 ],
 // Volcanic bombs: only from Tlézcatl's Eruption at state 4. `bombs` molten rocks drop from above the view, each at a random spot within
 // `bombRange` px of him, staggered over `bombDelay` seconds. Each hits like a lava glob (Ultimate damage, no meter) and leaves a small pool.
 // They never hit the player; there are no ambient bombs.
 bombs:10,bombRange:620,bombDelay:1.4,bombDamage:22,bombSpeed:260,bombSize:9,
 poolWidth:44,poolDamage:6,poolSeconds:3,
};

// ---- Mexico City rework, card 3: Act 1 (Templo Mayor, Zócalo, La Merced and Tepito). docs/MEX_REWORK.md ----
// Every part is opt-in per level (src/levels.ts BlockDef / BuildingSpec); a level that sets none of it runs none of this. Numbers are read in src/game.ts.
// MEX1: the Act 1 level tuning. `pit`: Templo Mayor's excavation (world units at authored scale, x of the pit's west and east edge, depth below the street in px,
// and the platform and ramp that lead out of it). The pit is dug into the level's ground profile, so the kaiju spawns below street level. It must stay
// shallower than a Stage 1 jump (CONFIG jumpVelocity^2 / 2 gravity = 112 px), and the ramp's last `short` px must be a jump or a climb.
export const MEX1 = {
 pit:{x0:150,x1:800,depth:60,wall:30,slabX:560,slabH:112,ramp:240,short:36,exit:220},   // x0..x1 pit edges; depth px below the street; wall = run of the steep west wall; the stone platform (the Templo Mayor's base) stands from slabX to the east rim, slabH tall above the floor; ramp = length of the rubble ramp up to its foot, which stops `short` px under the platform's top (a hop or a climb finishes it); exit = run of the gentle slope from the east rim back up to the street
 palaceW:Math.round(330*CITY_SCALE),palaceH:Math.round(95*CITY_SCALE),   // the Palacio Nacional (target art `palace`): a long, low facade
};
// LEAN (the opt-in building field `lean`, degrees, + leans east): a building draws tilted about its base corner on the side it leans. A destroyed leaning building
// topples the way it leans (never the way it was hit). On a level with `sinking` each sink step adds `sinkStep` degrees of lean (toward the slam: the ground gives
// way under the stomp and the building tips into the hollow), and a building past `topple` degrees gives way and topples the way it leans. Outside a
// `sinking` level `lean` is only a starting tilt that decides which way a building falls.
export const LEAN = {topple:7,sinkStep:1.1,max:12,drawMax:14,landmarkTilt:3.2};
// FLAG (the Zócalo's flagpole, a level's `pole` x): a heavy grabbable prop of vehicle kind `pole`, never reported as loose (nothing on the street punts or
// wrecks it). Stood on its plinth it is `len` px tall; any stage lifts it (it is the plaza's answer to having no cover). Held it is laid flat and carried
// like a lamppost: J or K swings it (`reach` px of extra melee reach, `damage` x the blow, one swing per `cooldown` s, `knock` the knockback) and H throws it
// flat and fast like a spear from chest height (`throwSpeed`, `throwLift`, `throwDamage`), stopping on the first thing it hits. It never explodes. Lifting it pays `points` once.
export const FLAG = {len:Math.round(300*CITY_SCALE),thick:10,mass:3,points:400,reach:Math.round(120*CITY_SCALE),damage:2.2,cooldown:.55,knock:420,
 throwSpeed:900,throwLift:90,throwDamage:150,plinthW:Math.round(70*CITY_SCALE),plinthH:Math.round(26*CITY_SCALE),clear:Math.round(150*CITY_SCALE),hintReach:60};
// TARP (the opt-in building field `tarp`, a run id): the stalls of a market row joined by a canopy. A burning stall passes fire to the next stall in its run
// (the canopy bridges any gap up to `gap` px) `spread` x faster than the ordinary FIRE spread: the exposure it builds each spread tick is multiplied by `spread`.
// Stalls in different runs, or standing without a tarp, are unaffected. `hp` is a stall's hit points.
export const TARP = {spread:4,gap:Math.round(120*CITY_SCALE),hp:70,stallW:Math.round(64*CITY_SCALE),stallH:Math.round(48*CITY_SCALE),sag:10};
// ACID (a level's `seeps`, x of storm drains): the foreshadowing hazard, built the way STEAM/vents were. A drain leaks a small green puddle that bubbles for `warn` s
// before it is ready (`first` s after the level loads, `stagger` s a seep). A slam or pound within `trigger` px (an Ultimate within `ultTrigger`) bursts it: an acid spray
// `height` tall for `seconds` s that, every `tick` s, burns ground troops within `radius` (`damage`, `knockback`, `stun`, and corrodes them), wears loose
// vehicles within `carRadius` (`carWear` each tick; at `carHP` a car is a wreck), and eats the base of any building within `baseReach` of the seep (`baseDamage`
// a tick: damage only, no sinking and never fire). It then leaves an acid puddle `puddleW` wide for `puddleSeconds` s that keeps doing the troop and vehicle damage
// at `puddleDamage` per tick. A spent seep stays quiet for `rearm` s. Acid is not fire: it never sets anything alight. It never hurts the player.
// `auto` (card 6's `seepsAuto`): a seep that bursts on its own `auto.every` s after a `auto.warn` s warning, the first at `auto.first`, staggered by `auto.stagger`
// a seep, `auto.damage` x harder and `auto.radius` x wider. Card 7's flood reads `perSecond`: damage per second to anything standing in the acid band.
export const ACID = {trigger:Math.round(200*CITY_SCALE),ultTrigger:Math.round(480*CITY_SCALE),first:3,stagger:2.1,warn:1.2,
 seconds:3.2,height:Math.round(140*CITY_SCALE),radius:Math.round(96*CITY_SCALE),carRadius:Math.round(86*CITY_SCALE),baseReach:Math.round(70*CITY_SCALE),tick:.4,
 damage:6,knockback:140,stun:.6,carWear:7,carHP:20,baseDamage:9,puddleW:Math.round(70*CITY_SCALE),puddleSeconds:7,puddleDamage:4,rearm:14,points:250,heat:4,
 perSecond:8,
 auto:{first:2.5,stagger:1.6,warn:1.2,every:7,damage:1.5,radius:1.3}};

// ---- Mexico City rework, card 4: Act 2 (Alameda and Bellas Artes, Paseo de la Reforma, Chapultepec). docs/MEX_REWORK.md ----
// Every part is opt-in per level (src/levels.ts BlockDef / BuildingSpec); a level that sets none of it runs none of this. Numbers are read in src/game.ts.
// MEX2: the Act 2 level tuning.
//  `dome`: Bellas Artes' one-off. The dome is drawn sunk `sunk` px into the lake bed from the start; the seep beside it (`BlockDef.domeSeep`, an index into `seeps`) drops it `drop`
//   px further and tilts it `tilt` degrees (towards the plaza, + east) the first time it bursts, once. It is damage and a tilt on that one landmark, not the sinking twist.
//  `campo`: Campo Marte (target art `campo`): `w` x `h` is the target's box (a long low grandstand); `wake` px is how near the kaiju must come (or any damage to the target) before
//   the fight starts and the helicopters on the pad lift off (`pads` x offsets from the target, `lift` s of rotor spin-up before they leave the ground; they count against
//   the squad cap, so with the field too full for all of them they keep turning on the pad until there is room).
//  `parade`: the Día de Muertos floats (a stronghold's BARRIER buildings re-skinned `mfloat`): the flatbed is `w` x `h` (Herald Square's float is 84 x 72) and cycles `colors`.
//  `lake`: Chapultepec's lake band (authored x of its west and east shore, and the bed depth: over a Stage 2 kaiju's head, wading depth at Stage 3, the Reservoir's rule).
export const MEX2 = {
 dome:{sunk:Math.round(54*CITY_SCALE),drop:Math.round(44*CITY_SCALE),tilt:3.4},
 campo:{w:Math.round(320*CITY_SCALE),h:Math.round(80*CITY_SCALE),wake:780,lift:1.1,pads:[-250,-180] as number[]},
 parade:{w:Math.round(90*CITY_SCALE),h:Math.round(66*CITY_SCALE),colors:['#e07a1f','#7b3f9e','#d94b8a','#2f9aa6','#e5c23a','#5c8a3c'] as string[]},
 lake:{x0:6260,x1:7440,depth:90},
};
// PICADO (a level's `banners:[x0,x1,height][]`): papel picado strung across the street between two buildings, `height` px above the street at each end. Any fire touching it sets it
// alight: a burning building at either end, or a fire pool or a flame-scorched wall under the string. It then burns for `burn` s (the paper flame runs along it) and is gone, and the
// building at its far end (the end the fire did not come from) catches. Each string burns once. `spacing` px between flags, `sag` px of droop at mid-span. `points` for each string burned.
export const PICADO = {burn:1.6,spacing:26,sag:14,points:120,reach:Math.round(60*CITY_SCALE)};
// ANGEL (a level's `angel`: x of El Ángel's column): the Independence Column is a landmark (shape `angel`) `length` px tall and `w` wide, so it falls along the avenue through the ordinary topple
// (the way it was hit, crushing everything in a span as long as it is tall). `safe` px: the clear distance the level keeps between the column's fall and the target.
export const ANGEL = {length:Math.round(420*CITY_SCALE),w:Math.round(60*CITY_SCALE),safe:Math.round(150*CITY_SCALE)};
// STONE (a level's `stone`: x of the Sun Stone, the Aztec calendar disc): a heavy round prop of vehicle kind `stone`, `d` across. Only a Stage `minStage` kaiju lifts it (a smaller one
// bumps against it: TOO HEAVY). Thrown it is a bowling ball like Times Square's: a flat arc (`throwSpeed`, `throwLift`, `throwDamage`) that rolls on landing at `reroll` of its speed (at least
// `rerollMin`) on `glide` px/s of friction, plowing `plows` buildings. It never breaks. `points` the first time it is lifted. `near`: how close to the castle's crystal the level sets it,
// so a player who takes the crystal (and grows to Stage 3) is standing beside it whichever exit they head for.
export const STONE = {d:Math.round(54*CITY_SCALE),mass:7,minStage:3,points:600,throwSpeed:560,throwLift:200,throwDamage:170,reroll:.9,rerollMin:200,glide:60,plows:6,grabSpeed:70,near:480,hint:300};

// ---- Mexico City rework, card 6: Act 3 levels 7-8 (Ciudad Universitaria, Calzada de Tlalpan). docs/MEX_REWORK.md ----
// Every part is opt-in per level (src/levels.ts BlockDef: `seepsAuto`, `rock`, `sinkholes`, `tren`); a level that sets none of it runs none of this. Numbers are read in src/game.ts and src/levels.ts.
// MEX3: the level tuning (authored x unless noted).
//  `cu`: Ciudad Universitaria. `freeway` the Periférico's double-deck run and `approach` its ramps' length; `run` the two runs of storm drains (`seepsAuto`) that go off one after another
//   (`n` seeps from x0 to x1: the first on Insurgentes, the second on the Pedregal under UNAM); `rock` the stretches of volcanic ground; `library`/`stadium` the UNAM landmarks' x.
//  `tlalpan`: Calzada de Tlalpan. `T` the field HQ's x; `tren` the Tren Ligero's surface line; `holes` the convoy lane's and the car park's sinkholes; `wall` a third one under the target's walls
//   (x offsets from T: it spans the barricade ring west of the HQ, whichever barricades stand there).
//  `tren`: the Tren Ligero (vehicle-sized light rail on a surface track beside the road, in the same `trains` list as the subway's): a train every `every` s at `speed` px/s, `h` tall (px),
//   attacked like the subway trains (R.trainHP, derails into a burning wreck, R.trainPoints) and grabbable at Stage 3 without a pit. After R.trainWrecks derailments the line is closed.
export const MEX3 = {
 cu:{freeway:[2350,4050] as [number,number],approach:420,run:[{x0:900,x1:2150,n:7},{x0:4700,x1:6600,n:5}] as {x0:number,x1:number,n:number}[],
  rock:[[1500,2300],[4500,5750],[6000,7000]] as [number,number][],library:4950,stadium:6150},
 tlalpan:{T:5500,tren:[1000,3200] as [number,number],holes:[[3450,3900],[4200,4650]] as [number,number][],wall:{x0:-460,x1:-110}},
 tren:{every:9,speed:520,h:Math.round(40*CITY_SCALE),stationW:Math.round(60*CITY_SCALE)},
};
// ROCK (a level's `rock:[x0,x1][]`, authored x): volcanic ground, the Pedregal's lava field. Tlézcatl's lava pools whose middle is on it (the Magma Dive's pool, the globs' pools, the Eruption's rain
// and card 2's volcanic bombs) last `poolLife` x longer and spread `spread` x wider, so a Magma Dive there leaves a lasting trap. Damage per tick is unchanged. Drawn as dark broken rock.
export const ROCK = {poolLife:2.6,spread:1.35,color:'#2c2724',edge:'#4a403a'};
// SINKHOLE (a level's `sinkholes:[x0,x1][]`, authored x): a marked stretch of street (drawn cracked) that the acid has hollowed. A heavy landing within `reach` px of it (a Magma Dive, a thrown building,
// a toppling tower: anything that calls the cave-in code) opens it: the street over [x0,x1] becomes a pit `depth` px deep (shallow enough to walk out of: a kaiju standing on it drops in about waist-deep
// and walks or climbs out, it never traps him). Troops in it take the pit's fall damage plus `damage`; loose vehicles are thrown in (`launch`); every building whose middle stood on it sinks and collapses
// where it is (Hudson Yards' yard code, NYC3.yard). Each opens once. `points`/`heat` for the collapse.
export const SINKHOLE = {depth:Math.round(64*CITY_SCALE),reach:Math.round(90*CITY_SCALE),damage:25,points:700,heat:8,crack:'#1c1a18'};

// ---- Mexico City rework, card 7: Estadio Azteca, the boss level. docs/MEX_REWORK.md ----
// Opt-in per level (src/levels.ts BlockDef `finale.flood`); a level that does not set it runs none of this. Numbers are read in src/levels.ts (mexAzteca) and src/game.ts.
// AZTECA: the level's layout (authored x, scaled by CITY_SCALE like every other level; heights are px above the pitch and are NOT scaled, they are measured against the kaiju).
//  The two screens of concourse (`gate` where it ends) stand at the upper tier's height. Walking east the stands step DOWN into the bowl: a riser `riser` wide, the lower tier,
//  another riser, then the pitch (`pitch` = [x0,x1]); the east end steps back up the same way, ending in a long upper tier. `lower`/`upper` are the tiers' heights over the pitch.
//  `rim` is the roof-ring walkway's height over the upper tier (a jump away from it) and `rimX` its [x0,x1] (over the west concourse's lip and the east upper tier).
//  `wake` is the x the kaiju passes to wake Belial, `crack` the x of the split in the pitch (centre field), `breaks` the health fractions of the three flood steps.
export const AZTECA = {
 gate:2050,riser:60,pitch:[2440,4720] as [number,number],lowerTier:[2110,2380] as [number,number],eastLower:[4780,5050] as [number,number],
 lower:140,upper:280,rim:90,rimX:[1980,5300] as [number,number],
 wake:1950,crack:3580,breaks:[.75,.5,.25] as number[],
 emerge:1.5,         // seconds Belial takes to come up out of the split pitch (the Empire State's emerge)
 wakeShake:14,crackSeconds:.9,
 units:{approach:[500,2000] as [number,number]},
};
// FLOOD (a level's `finale.flood`): the acid water band. It is a water-band span over the bowl (so depth, wading, drowning, troops and wrecks sinking are the water code's); its surface starts below
// the pitch and, at each health break, rises to the next level in `levels` (px above the pitch: just under the lower tier, just under the upper tier, then over the upper tier so only the
// rim is dry). The warning comes first: `warn` s of bubbling at the pitch's drains and a banner, then the surface eases up over `rise` s. Anything in it takes ACID.perSecond a second
// (`tick` s between hits, through receiveHit so corrosion's vulnerability counts). Belial is immune by construction (the flood never hurts a rival); any other rival is immune too and is kept to
// the dry tiers (`shoreGap` px back from the waterline). `rimFrom` is the single rim-walkway flag: the walkway is open from that break on (3 = the last break, 1 = the first flood, 99 = never).
// Lava crust: the player's lava landing on flooded ground (Magma Dive pool and globs, the Eruption's globs, `VOLCANO` bombs) cools into a one-way platform on the surface: at least `crustMin`
// wide and `crustSpread` x the lava's width, `lift` px above the surface so a kaiju on it stays out of the acid, riding the surface as it rises. It lasts `crustLife` s, cracks (visible,
// wobbling) for its last `crack` s, then sinks over `sink` s. Another bit of lava on a living crust refreshes it. At most `maxCrusts` at once (the oldest sinks first). A crust Belial's
// vomit has eaten (`dissolved`) melts in `melt` s. `crustPoints` the first time a crust carries the kaiju.
export const FLOOD = {
 levels:[132,272,320] as number[],
 warn:3,rise:3.2,tick:.5,shoreGap:60,rimFrom:3,
 crustMin:150,crustSpread:1.6,lift:3,crustLife:11,crack:3,sink:1.1,maxCrusts:9,melt:.5,crustPoints:150,
 retreatDive:1.3,retreatSink:2.4,diveHeight:200,
 color:{back:'#35520f',front:'#5f8f1c',frontAlpha:.78,sheen:'#b8e63a',bubble:'#e6ff8a',foam:'#d3f26a'},
};

// Mexico City secret level (MEX rework card 8): Xochimilco. Fire on water. Every number is opt-in: nothing here is read on a level that sets none of `current`,
// `trajineras` or `soft`. Distances are final pixels (the boat is the size of the kaiju's reach, not the city scale's).
export const XOCHI = {
 // The long canal's drift, px/s (signed in the level's `current:[band, speed]`; this is the authored default and the cap). Floating things on that band drift, powered boats do not.
 current:30,
 // A wreck or debris in the current's band floats (instead of sinking at once) for this long, then sinks like any wreck.
 floatLife:14,
 // The trajinera: a flat, painted hull. It floats `W.boatFloat` of its height under the surface; w x h in px, mass for throw/impact, points for the first smash.
 boat:{w:156,h:36,mass:2.4,points:260,riders:[3,5],bob:2.2,bobSpeed:1.7,
  // Boats alongside a jam bump each other: a drifting boat stops `touch` px off the one ahead and goes on when it is gone.
  touch:2,
  // A moored boat (the dock's) stays put until it is hit, grabbed, set alight (its line burns through after `mooring` s) or its neighbour moves it.
  mooring:1.6},
 // A burning vehicle (opt-in by kind: trajineras only, src/vehicles.ts BURNS): `seconds` alight, then it burns out to a charred hull that still floats and drifts.
 // Alight it throws `exposure` per second at every building within `reach` px of its hull (a building catches at 1: the same deterministic exposure the fire code uses), at
 // every other trajinera within `reach` px (`boatExposure`), and `unitDps` damage to a military boat it touches. A boat beside a blazing building catches from it the same way
 // (`catch` exposure per second). Fire pools and lava pools under the hull light it at `poolExposure`. `riders` jump at once and scatter.
 burn:{seconds:26,reach:38,exposure:.7,boatExposure:.8,unitDps:9,catch:.7,poolExposure:1.4,smoke:.35,points:60},
 // Chinampa ground (`soft:[x0,x1][]`): ankle-deep wet farmland. The kaiju moves at the wading speed, may not run, and leaves mud splashes; `sink` is how far the feet are drawn under.
 soft:{sink:6},
 // The axolotls: they sit on the canal bed, bolt away from the kaiju (within `alarm` px) along the bed for `run` px and are gone (splash, `points`).
 axolotl:{alarm:260,speed:120,run:520,points:70},
 // Ash on the water (art only): grey flecks drifting on the surface (volcano 3), each `ash` px across, `ashDensity` per 100 px.
 ash:{size:5,density:7,drift:.55},
 // The doll island (art only): dolls hang from the ahuejotes in its range, `dolls` per tree, swaying `sway` px.
 dolls:{per:4,sway:3,color:'#c9b99a'},
 // Light military: the Guardia on boats (they sail on their own), a few helicopters, an emplacement on the dock. The level sets its own `fireCap` (fire runs a long way here).
 fireCap:12,
 // Paris Act 2 (card 4): a `rideable` boat (the Louvre's bateaux-mouches; the trajinera code) carries a kaiju of Stage `rideStage` or smaller standing on its deck:
 // the deck is a one-way floor and the boat moves the rider with it. A ridden boat motors `drift` px/s the way the rider faces, plus the band's current (so a
 // Stage 2 kaiju can cross water over its head). A heavier kaiju standing on it swamps it. Corrosion (`sinkStacks` from the stream, puddles or a Deluge drop) or
 // a heavy hit (a slam, a Pounce, a thrown car) sinks it over `sinkSeconds` s, dropping the rider in.
 // HKG card 2: a ridden boat motors at `drift` (raised from 46: rides were slower than wading); a boat with its own `carries` stage overrides rideStage. The rider's own hits never sink its boat, nor the one it left `leftGrace` s ago (a dive back onto it).
 rideStage:2,ride:{drift:80,sinkStacks:2,sinkSeconds:1.4,leftGrace:1.5},
};

// Sargathoth (docs/SARGATHOTH_KIT.md). Frond Lash is his light combo: reach is the shared melee reach times lashReach[combo-1], and the
// third hit wraps small units and pulls them in to lashPull px in front of him instead of knocking them back. The reaches are set so the
// hit box ends where each strip's frond tip lands (about 151, 163 and 157 world units ahead of his centre at Stage 1; lashReachStage overrides it per stage). Provisional; tune in play.
export const SARG = {lashReach:[1.6,1.75,1.7] as number[],
 // Stage 2 swings his arms instead of crown tentacles (tools/sargathoth_s2_light.py): the claw tips land about 113, 108 and 147 world units
 // ahead of his centre (rake, backhand, whip), so its boxes (from the bodyStage[2] front) end there. Stages without an entry use lashReach.
 // Stage 3: the hook rakes the street 96 ahead, the backhand 95, the whip 100 (tools/sargathoth_s3_light.py); boxes run from the
 // bodyStage[3] front - 10 (40), so they end 40 + 76 x reach ahead.
 lashReachStage:{2:[1.04,.97,1.49],3:[.74,.72,.79]} as Record<number,number[]>,lashPull:24,
 // Stage 1 body box (px at Stage 1, x stage scale): the mound's art is 120 wide and 46 tall (28 crouched), so his box is its bulk (w x h,
 // crouch tall when crouched) instead of the shared 48x69 upright body. Clinging he is turned a quarter, belly to the wall: climbW thin, climbH tall.
 body:{w:80,h:46,crouch:28,climbW:44,climbH:100},
 // Stage 2's box, per stage like the reaches (same units, x stage scale). The slumped giant is about 120 wide claw tip to claw tip and 100 tall to the
 // frond tips, but his bulk (mound, trunk and head) is about 88 wide and 92 tall; crouched it sinks to about 50; clinging (the climb strips) he runs
 // 96 back from the wall and 104 up it. Stages without an entry use the shared upright body.
 // Stage 3's heap is about 120 wide hook tip to hook tip and 78 tall to the arch tips (184x120 frame px at 120/184); its bulk, the heap on four
 // legs, is about 100 x 72. Crouched it melts into a mound about 54 tall. Clinging, the column of goo runs 46 back from the wall (48 keeps the
 // wall edge at frame x 165, where the climb strips were pinned) and averages about 120 up it (94-150 as it inchworms).
 bodyStage:{2:{w:88,h:92,crouch:50,climbW:96,climbH:104},3:{w:100,h:72,crouch:54,climbW:48,climbH:120}} as Record<number,{w:number,h:number,crouch:number,climbW:number,climbH:number}>,
 // Bladder Bomb (ranged, airborne or clinging; docs/SARGATHOTH_KIT.md): L lobs a gas bladder at bladderSpeed px/s (bladderAngle degrees up, bladderLobAngle while W is held;
 // bladderGravity pulls it down) that pops on the first aircraft, troop, rival, building or the street into a bloom cloud of bladderCloud px radius (x sqrt stage scale)
 // for bladderCloudSeconds. Everything inside takes bladderDamage every bladderTick and its wind-up runs at bladderSlow x speed while it breathes the gas.
 bladderSpeed:480,bladderCloud:60,bladderCloudSeconds:2.5,bladderDamage:4,bladderTick:.3,bladderSlow:.5,bladderCooldown:.6,bladderAngle:25,bladderLobAngle:55,bladderGravity:260,bladderLife:1.8,
 // Grab: a kelp tentacle lashes out to the street, so his grab box reaches grabReach x as far past his front edge as the others' (it ends about 132 world
 // units ahead of his centre at Stage 1; the strip's tentacle coils the prop about 116-125 ahead, its tip about 140).
 grabReach:2,
 // Stage 2 grabs with the near claw: it closes on the prop about 48-76 world units ahead of his centre, its farthest tip about 84, so the box (from his
 // centre to bodyStage[2].w/2 + grabReach x this) ends there. Stages without an entry use grabReach.
 // Stage 3 hooks it with the near arm on the street 94-98 ahead of his centre, the hook's farthest tip about 100 (tools/sargathoth_s3_grab.py),
 // so the box (to bodyStage[3].w/2 + grabReach x this) ends about 98.
 grabReachStage:{2:.87,3:1.035} as Record<number,number>,
 // Throw: the tentacle whip flings a held prop throwSpeed x as fast as the others' generic throw (flat or lobbed), so thrown cars and wrecks carry farther (his Range 4).
 throwSpeed:1.25,
 // Climbing: the slime crawls up a wall at climbSpeed x the normal climb speed (up and down), matching his walk.
 climbSpeed:.8,
 // Undertow (heavy): the strike lands on the slam strip's crash frame, reaches undertowReach x the normal heavy reach (the flattened wave body: its crest lands about 174 world units ahead),
 // and rolls a surge wave on ahead (surgeRange px, surgeDamage x the heavy's damage). Charging a heavy is super armor: hits hurt but can't stagger him.
 undertowReach:1.5,
 // Stage 2 brings both arms down and the breaking wave reaches about 131 world units ahead of his centre on the crash frame (141 at its widest),
 // so the box (from the bodyStage[2] front) ends about 137. Stages without an entry use undertowReach.
 // Stage 3: he lands sprawled out to frame x 246 on the crash frame and his slime wave rolls on to 253, about 96-101 world units ahead
 // (tools/sargathoth_s3_heavy.py), so the box (from the bodyStage[3] front - 10, ending 40 + 96 x this ahead) ends about 98.
 undertowReachStage:{2:1.07,3:.61} as Record<number,number>,surgeRange:300,surgeDamage:.4,surgeSpeed:520,
 // Slowest kaiju on the roster: walking and running (shift, or a double-tap dash) both scale by moveSpeed, so his run is a lumbering surge, not a sprint.
 moveSpeed:.8,
 // Gas bladders: the worst ground jump on the roster (jump x the normal launch speed), but he falls a little slower (fallGravity x gravity on the way down, not in a dive or roll).
 jump:.85,fallGravity:.85,
 // Holdfast: crouch for holdfastDelay s on the ground to anchor (the crouch strips). Anchored he takes holdfastResistance less damage and can't be staggered or
 // knocked back; he heals holdfastRegen HP/s, but only in water or rain. Walking is already off while crouched.
 holdfastDelay:.6,holdfastResistance:.35,holdfastRegen:1.5,
 // Tangled (docs/SARGATHOTH_KIT.md): troops, vehicles and the rival are pinned for tangleSeconds (a troop's wind-up runs at tangleWindup x speed meanwhile)
 // and take tangleMeleeVuln more from his melee; a building is kelp-wrapped for tangleBuildingSeconds and takes tangleBuildingVuln more from everything.
 tangleSeconds:2.5,tangleWindup:.5,tangleMeleeVuln:.25,tangleBuildingSeconds:6,tangleBuildingVuln:.2,
 // Kelp Snares: snareSeconds waiting for prey (snareCap at once, oldest removed), snareW wide, snareWrapSeconds wrapping once triggered, then snareSpentSeconds spent.
 // A car held by one stalls the traffic within snareJamGap px behind it. A boss snare holds the player snarePlayerSeconds; each move or attack press shaves snareMash.
 snareSeconds:8,snareCap:7,snareW:56,snareWrapSeconds:.5,snareSpentSeconds:2,snareJamGap:90,snarePlayerSeconds:1.5,snareMash:.2,
 // Producers: the crouch-light pound drops one snare poundSnareAhead px (x scale) in front of him; an Undertow charged to undertowSnareCharge or more throws
 // undertowSnares of them out ahead, undertowSnareSpacing px (x scale) apart.
 poundSnareAhead:70,undertowSnareCharge:.8,undertowSnares:3,undertowSnareSpacing:130,
 // Anchor Drop (dive; docs/SARGATHOTH_KIT.md): the landing Tangles every ground troop, driving car and the rival within the dive's landing radius (already scaled by drop power),
 // and the chain lays anchorSnares Kelp Snares to either side, anchorSnareSpacing px (x scale) apart. A drop with power >= anchorBigPower (a fall of about anchorBigPower-1 x diveFallBonus px) also Tangles the buildings touching the landing.
 anchorSnares:2,anchorSnareSpacing:110,anchorBigPower:1.5,
 // Kelp Line (ranged, grounded; docs/SARGATHOTH_KIT.md): a strand lashes lineSpeed px/s out to lineRange x sqrt(stage scale) (x holdfastRange while anchored), latches the first troop,
 // vehicle, building or the rival (lineDamage, and Tangles it) and cools down lineCooldown s. A second L tap within reelWindow s of the hit reels it in at reelSpeed px/s: troops
 // and cars land reelLand px (x scale) off his leading edge, the rival is pulled reelRivalPull px and staggered reelStagger s, a building takes reelBuildingDamage and has a facade chunk flung at his feet.
 // lineClawStage: where the strand leaves the claw on a stage with an arm-thrown rope ([ahead of his centre, above the feet row], world units x stage scale), and
 // where the drawn rope reaches the street (lineDropStage, ahead of his centre): tools/sargathoth_s2_line.py measures both off the line-hold strip. Stage 1's rope grows
 // out of the mound front (no entry: the strand starts at the body's leading edge).
 // Stage 3 flings the rope out of its near hooked arm: it leaves the arm at [49,27] and the frame edge 101 ahead (tools/sargathoth_s3_line.py).
 lineClawStage:{2:[79,37],3:[49,27]} as Record<number,[number,number]>,lineDropStage:{2:147,3:101} as Record<number,number>,
 lineRange:520,lineSpeed:900,lineCooldown:.7,lineDamage:14,reelWindow:1,reelRivalPull:140,holdfastRange:1.5,reelSpeed:1400,reelLand:24,reelStagger:.8,reelBuildingDamage:30,
 // Verdant Eruption (Ultimate; docs/SARGATHOTH_KIT.md), all inside the shared COMBAT.ultimateDuration. Planted: vErupCharge s of charge (the street floods,
 // drains gush; the ult-charge strip's length), then on the roar's impact frame (0.25 s in) a kelp forest bursts up under him and two fronts race out both ways at vErupSpeed px/s to vErupRange px
 // (both x sqrt stage scale), full screen height. Each front hits what it passes once: ground troops take vErupDamage, are Tangled and hoisted; aircraft are
 // snatched for vErupDamage x vErupAirMult; shots in the air are torn down; driving and parked cars are Tangled and hoisted; the rival takes vErupDamage and is
 // Tangled and hoisted; buildings take vErupBuildingDamage and are Tangled. vErupDebris pieces of maritime debris burst up along the way and rain down
 // (vErupDebrisDamage each). For the last vErupSettle s the forest collapses and the undertow drags everything still hoisted to his feet (reelLand x scale
 // off his edge; the rival at most vErupRivalPull x sqrt scale), and they stay Tangled tangleSeconds past the end. Afterwards the swept street stays flooded
 // ankle-deep for vErupFloodSeconds (Holdfast regen counts it as water) with vErupSnares Kelp Snares scattered through it. All of it is Ultimate damage.
 vErupCharge:.75,vErupSpeed:1650,vErupRange:1100,vErupDamage:60,vErupAirMult:1.5,vErupBuildingDamage:260,vErupDebris:14,vErupDebrisDamage:20,
 vErupSettle:.7,vErupRivalPull:320,vErupFloodSeconds:6,vErupSnares:4};

// ---- Paris rework, card 2: the swarm (docs/PAR_REWORK.md). Read in src/game.ts; every part is opt-in per level (BlockDef `swarm`, `hives`, `hivesAuto`, `swarmOn`).
// The hazard drones reuse Myrmex's Swarm drones (the `Wasp` flight and sting code) with a `wild` flag: they are nobody's, and sting whatever is nearest.
export const HIVE = {
 // Strays: wild drones wandering the view, kept topped up to strays[state-1] (states 1-3; state 4 is twice state 3), never more than strayCap.
 // A stray lives forever; one that dies (acid, flame) is replaced after `respawn` s, coming in from the top of the view.
 strays:[3,5,8] as number[],strayCap:16,respawn:4,
 // Every wild drone: flies at `speed` px/s (x sqrt(stage scale) of nothing: it is the city's, not the kaiju's), picks the nearest target within `aggro` px
 // (troops, aircraft, civilian cars and, for drones out of a burst hive, the kaiju; never the rival, so Myrmex's own swarm leaves him alone), and stings at most every `sting` s.
 speed:170,aggro:420,sting:1.1,
 // Strays are scenery with teeth: they never sting the kaiju, only go for a troop or car within `strayAggro` px and sting at most every `straySting` s.
 strayAggro:160,straySting:2.4,
 // A sting: `unit` damage to a troop or aircraft, `kaiju` to the kaiju (environment damage, so it counts against the player like a train; small, so one
 // burst hive's drones can't take more than about a fifth of a Stage 1 kaiju's health even if every one of them goes for it), `car` wear on a
 // civilian car (a wreck at `carHP`).
 unit:4,kaiju:.35,car:5,carHP:20,
 // Cars count as `carFar` x farther away than they are when a drone picks a target, so troops and the kaiju come first.
 carFar:2.2,
 // A hive (BlockDef `hives`: x on the roof of the building standing there) bursts into `burst[state-1]` wild drones (swarm states 1-4: Act 1's first hives are
 // smaller, card 3: nine at Stage 1 killed the QA bot at Les Halles every run) that live `life` s. Bursting one by a hit
 // scores `points`. Acid dissolves it instead: any corrosion stack on its building (the Vomit stream, a Deluge drop, a seep), with no burst.
 // A Pounce is a slam first, so it bursts the hive before its acid lands.
 burst:[5,9,9,9] as number[],life:8,points:180,
 // `hivesAuto`: each hive bursts on its own `autoFirst` + i x `autoStagger` s into the level, after `throb` s of warning (it swells and pulses).
 autoFirst:6,autoStagger:5,throb:1.6,
 // How the hive is drawn on the roof: a lumpy comb `w` x `h` px. A hive goes on the lowest roof within `near` px of its x, so the camera can see it.
 w:40,h:30,near:200,
 // State 3 and 4 tint the mood toward a bruised grey (`tint[0]` at 3, `tint[1]` at 4; k is the mix), like the volcano's ash. State 4 also draws a dark
 // mass of swarm over the far skyline (`mass` motes) and the rising's banner and shake.
 tint:[{k:.18,top:'#6d6873',bottom:'#a8a29a',far:'#8a8790',mid:'#6f6c74',near:'#55525a',sun:'#d9d2c0'},
  {k:.42,top:'#3f3846',bottom:'#837a76',far:'#5f5964',mid:'#4f4a55',near:'#3d3943',sun:'#b9ae9a'}],
 mass:220,
 rise:{banner:'THE SWARM RISES',bannerSeconds:2.6,shake:16},
 // Paris Act 2 (card 4): the level's `hiveBig` (an index into `hives`) is one huge nest on a landmark's roof (the Opéra Garnier): it sits on the building at its x,
 // whatever its height, is drawn `scale` x the size and bursts into `burst` drones (instead of burst[state-1]).
 big:{burst:13,scale:1.9},
 // Paris Act 3 (card 6): a building marked `comb` (BuildingSpec) is packed with nest. When it breaks (destroyed, toppling, or sinking into a gallery) it releases
 // `comb.perScreen` wild drones per screen (960 authored px) of its width, never fewer than `comb.min`, from all over its footprint; they live HIVE.life s like a burst hive's.
 comb:{perScreen:48,min:5},
};
// ---- Paris Act 1 (PAR rework card 3; docs/PAR_REWORK.md): Île de la Cité, Le Marais and the Hôtel de Ville, Les Halles and Châtelet ----
// PAR1: the levels' layout numbers (authored x, at the original scale like every level). `river`: Île de la Cité's Seine at the west end, x0..x1, with its
// surface `surface` px below the street and the bed `deep` px under the surface west of `wadeFrom` (police boats patrol there; over a Stage 1 head) and `wade` px from
// there to the shore (wading at Stage 1, where the kaiju starts). `quay`: the lower quay runs `drop` px below the street from the shore to `step`, where the quay wall
// steps up to the street (terrain is always walkable, so the step never traps; climbing or a hop works too). `outfall`: the sewer outfall arch the kaiju starts in,
// drawn in the embankment just west of the shore (x0..x1). `pont`: the Pont Neuf's river (water x0..x1, `depth` px of water) and its deck (bridge x0..x1, `spans`).
// `mairieW/H`: the Hôtel de Ville's target art (a long Renaissance-revival facade with a central clock pavilion). `forum`: Les Halles' canopy (an open hall: x, w, h).
export const PAR1 = {
 river:{x0:0,x1:1150,surface:46,deep:70,wadeFrom:640,wade:16,shore:1040},
 quay:{drop:40,step:1480},
 outfall:{x0:860,x1:1040},
 pont:{water:[5280,6020] as [number,number],depth:96,bridge:[5220,6080] as [number,number],spans:3},
 mairieW:Math.round(360*CITY_SCALE),mairieH:Math.round(120*CITY_SCALE),
 forum:{x:3560,w:420,h:120},
};
// DRAIN (a level's `drains`, pairs of storm-drain grates [x, x] linked under the street): the drain dive. Only the kaiju in `kaiju` use it, and only at Stage
// `maxStage` or smaller (a Stage 3 body stands on a grate like a manhole). Standing on a grate (feet within `reach` px of its centre, on the ground) and pressing S
// drops in: `drop` s of splash-down, then hidden and invulnerable for `travel` s while carried to the partner grate (the camera follows), then up out of it in the
// kaiju's own element. Troops lose aim while it is under (bursts, wind-ups and telegraphed shots are dropped; nothing new is aimed). The surfacing burst knocks back
// and hurts troops within `burst` px (`damage`, `knock`) and punts loose cars there, and leaves: Belial an acid splash (`puddles` acid puddles across the burst, one
// corrosion stack on every troop in it), Tlézcatl a lava burst (`lava` globs and a lava pool `pool` px wide), Mogurodon a spray of earth and paving (`rubble` chunks,
// no hazard), Myrmex a small poison cloud (his Venom Bomb cloud at `cloud` charge). After a dive both grates rest for `cooldown` s. `mercy` s of invulnerability
// after surfacing. `w` is the grate's drawn width.
export const DRAIN = {
 kaiju:['Mogurodon','Belial','Tlézcatl','Myrmex'] as string[],maxStage:2,
 reach:34,drop:.35,travel:1.1,cooldown:4,mercy:.6,w:34,
 burst:110,damage:16,knock:260,puddles:3,lava:4,pool:70,rubble:14,cloud:0,
};
// CANNON (a level's `cannons`: how many CRS water-cannon trucks join the police response; military unit `cannon`, UNIT_CONFIG.cannon). A truck rolls in from the
// edge of the view on the kaiju's side `first` s into the level and then every `every` s until `cannons` have come (at most `alive` at once), drives to its range
// (the unit's `range`), stops and hoses the kaiju. The jet is a stream `reach` px long out of the roof turret, sweeping up and down `sweep` degrees about its aim
// every `sweepSeconds` s. On the kaiju it pushes (`push` px/s, held under MILITARY.collisionImpactMin so a wall behind is no hit) and stings (`damage` every `hitTick` s, environment damage); it puts out fires it crosses
// (burning buildings, flame patches, wall burns). **Rinse:** each pass of the jet over a building, a unit, the rival or the kaiju takes off `rinseStacks` corrosion
// stack (Belial's acid), at most once every `rinseTick` s per target: a full-stacked target under steady spray drifts back down; a quick Acid Vomit tops it up again.
// Nothing else rinses. Corrosion kills a truck like any unit.
export const CANNON = {first:6,every:9,alive:2,reach:250,sweep:14,sweepSeconds:1.6,push:90,damage:1.1,hitTick:.5,rinseStacks:1,rinseTick:.9};

// ---- Paris Act 2 (PAR rework card 4; docs/PAR_REWORK.md): Opéra and the Grands Boulevards, Champs-Élysées, the Louvre and the Tuileries ----
// IRON (a building's or a target's `iron:true`): Paris's iron and glass (the Galeries Lafayette's dome, the covered passages, the Grand Palais, the Louvre's pyramid).
// Corrosion builds `corrode` x faster on it (stream contact, puddles and seeps count `corrode` x the seconds), it gives way at full stacks once it is down to
// `break` of its HP (higher than COMBAT.corrodeBreak, so earlier), and it takes `blunt` x damage from everything that is not acid (punches, slams, thrown cars,
// fire, falling neighbours: iron is tough to smash). Acid is the stream, its splash and puddles, the corrosion tick itself, a Deluge drop and a seep. Drawn with
// exposed girders and glass panes; it falls as a twisted frame (Tokyo's skeleton) instead of a rubble heap.
export const IRON = {corrode:3,break:.5,blunt:.6,girder:'#4c5862',glass:'#a9cbd3',glassDark:'#6f8f99'};
// PAR2: the levels' layout numbers (authored x, at the original scale like every level). `opera`: the Opéra Garnier (landmark dome, x, w, h) whose roof carries
// the big hive. `galeries`: the Galeries Lafayette (its glass dome, iron). `passages`: covered passages [x, w] (low glass-roofed arcades, iron). `naveW/H`: the Grand
// Palais' target art (a long glass barrel vault on an iron frame over a stone colonnade; the target is `iron`). `obelisk`, `arc`: Concorde's obelisk and the Arc de
// Triomphe. `louvre`: the start on the Rue de Rivoli (`start`), the wings (x, w), the pyramid (`pyr`: x, w, h; the crystal is under it), the Tuileries' trees (x0..x1)
// and the Seine at the west end (`seine`: water x0..x1 between quay walls `quay` px thick at the foot, `depth` px over the bed: over a Stage 2 head, wading at Stage 3;
// `current` px/s, signed, + east). `exitAt`: the destruction that opens its exits (the west half is gardens and river).
export const PAR2 = {
 opera:{x:2860,w:250,h:280},galeries:{x:4160,w:300,h:230},passages:[[1640,150],[5540,150]] as [number,number][],
 naveW:Math.round(380*CITY_SCALE),naveH:Math.round(150*CITY_SCALE),
 obelisk:900,arc:7180,
 louvre:{start:4300,wings:[[4700,330],[5560,330]] as [number,number][],pyr:{x:5130,w:150,h:64},trees:[1450,3500] as [number,number],seine:{x0:120,x1:1200,quay:14,depth:90,current:-14},exitAt:.5},
};
// FLYPAST (a level's `flypast:{every,size}`): the Patrouille de France down the avenue. Every `every` s (the first after `first` s) a formation of `size` jets (the
// existing `jet` unit, its strafe and all) comes in from the Étoile end (the east, ahead of the kaiju) `gap` px apart and `rise` px stepped up, flying west. Each trails
// smoke in its colour (`colors`, blue-white-red) that hangs at roof height `smoke` s and thins the view (drawn only, no gameplay fog). A jet carrying any corrosion
// (the Acid Vomit lobbed up into its path) trails black smoke and comes down `downAfter` s later where it is (a kill for the player).
export const FLYPAST = {first:7,gap:84,rise:18,smoke:6,colors:['#2f55b4','#f4f1e6','#d23a3a'] as string[],downAfter:1.1,width:9};
// ---- Paris Act 3 (PAR rework card 6; docs/PAR_REWORK.md): Montparnasse and the Catacombs, Les Invalides ----
// PAR3: the levels' layout numbers (authored x, at the original scale like every level). `mont`: Montparnasse: the Tour Montparnasse (`tower`: x, w, h; the lone
// skyscraper, dark glass, climbable like any building), the cemetery (`cemetery` x0..x1: low tombs and trees, no buildings), Denfert-Rochereau (`lion`: the Lion de
// Belfort on its plinth; `pavilion`: the catacomb entrance pavilion, x, w, h) and the gallery lines under the street (`galleries`, [x0, x1] each). `inv`: Les Invalides:
// the target x (`T`), the Esplanade's lawn (`esplanade` x0..x1, trees only), the École Militaire (`ecole`: x, w, h), the Champ de Mars at the exit end (`champ` x0..x1;
// the level reads west to east, so the Champ de Mars, the story's west end, is the engine's east end, the way the Champs-Élysées put the Étoile east).
// `invalidesW/H`: the target art (the Hôtel des Invalides' long classical front with the gilded dome behind it; the Military Governor's command post).
export const PAR3 = {
 mont:{tower:{x:1480,w:170,h:760},cemetery:[2300,3500] as [number,number],lion:3900,pavilion:{x:4120,w:120,h:96},
  galleries:[[480,1380],[4400,5500],[5900,7050]] as [number,number][]},
 inv:{T:4900,esplanade:[300,1900] as [number,number],ecole:{x:5900,w:520,h:150},champ:[6560,7560] as [number,number]},
 invalidesW:Math.round(340*CITY_SCALE),invalidesH:Math.round(170*CITY_SCALE),
};
// GALLERY (a level's `galleries`, Montparnasse): the catacomb galleries under the street. A heavy landing (caveIn: a slam, a thrown car or building, a toppling
// tower) within `reach` px of a gallery's line starts a cave-in there that runs along the gallery both ways at `speed` px/s to its two ends, opening a catacomb pit
// (`depth` px, the catacombs' own depth: a Stage 2 or 3 kaiju walks out of it) as it goes. Whatever the front passes is dropped: troops fall (`damage` on top of the
// river's fall damage), loose vehicles are thrown in, buildings sink and come down where they stand (Hudson Yards' sinkBuildings). Each gallery collapses once and scores
// `points`, plus `heat`; the front shakes the view by `shake`. Drawn as a faint crack line in the pavement with small grates every `grate` px (`crack` its colour).
export const GALLERY = {speed:Math.round(240*CITY_SCALE),reach:Math.round(70*CITY_SCALE),depth:Math.round(46*CITY_SCALE),damage:25,points:900,heat:10,shake:6,grate:Math.round(260*CITY_SCALE),crack:'#2a2622'};
// ---- Paris level 9 (PAR rework card 7; docs/PAR_REWORK.md): Tour Eiffel, the boss level ----
// EIFFEL: the tower and its corrodable finale (`finale.legs`, src/levels.ts parEiffel; the "Paris level 9" block in src/game.ts). World px, not scaled (like EMPIRE).
// The layout: `x` is the tower's west edge, `wake` where Myrmex comes off his hive (the kaiju passing it). Two screens of the Champ de Mars come before it.
// The tower's parts, building-local x from its west edge (`w` wide in all), heights above the street: the two legs on their piers (`legW`, `legE`: x0, x1, up to
// `p1`), the first platform (`deck1`, `deckT` thick, on the legs), the second-platform supports (`piers`: two, from the first platform to `p2`), the second platform
// (`deck2`, flush with the piers' outer faces, so climbing a pier tops out on it), the central core (`core`: x0, x1, from the first platform up to `coreTop`, the lattice's spine; its top is a narrow third ledge), the hive's mounting
// (`mount`: x0, x1, on the core up to `mountTop`; the hive hangs on it), the upper shaft (`shaft`: x0, x1, up to `summit`) and the mast (`mast` px, a spire).
// Every section is iron: the tower itself never falls (hp 1e7); its SECTIONS wear out.
// The corrodable finale: one section per break, in order (the first leg, the second-platform supports, the hive's mounting), then the last stretch on HP alone.
// Each section has its own meter out of `legHP`: acid adds WEAR (`acid` x the acid's damage: the Acid Vomit stream's ticks, Deluge drops; an Acid Pounce landing on it
// adds `pounce`), which decays at `legDecay` per second once no acid has touched it for `decayDelay` s; any other hit adds CHIP that stays (`bluntIron` x its damage:
// heavy hits, slams, the Ultimate; Tlézcatl's fire too, and for `heatTime` s after his fire touches a section his blows chip it `heatBonus` more). A hit counts for a
// section when it lands inside the section's box (padded `pad` px), or, a hit with no impact point, when the kaiju stands within `reach` px of it. Wear + chip at
// `legHP` is CORRODED THROUGH and stays so. One hit on the tower counts for at most `hitCap` (so its 1e7 health never runs out). A break needs both the section corroded through and Myrmex's health at or under its fraction (`breaks`); whichever comes
// second triggers it (after `warn` s of groaning iron). Until every section has gone his health stops at `floor` of its max (damage past a fraction is banked, so
// he can't be driven off with the hive still mounted). The breaks: (1) the first leg fails, the tower lists, the first platform's west end drops to a ramp from the
// street (`ramp`: its foot this far west of the tower; its last `landing` px run level, so a wide kaiju is on the deck's height
// before its front edge meets the deck) and the fight goes up it; (2) the supports go: the piers and the second platform fall away, the core stands
// on the first platform; (3) the mounting goes: the hive drops (`hiveBurst` wild drones) and the mounting is torn down to the shaft. `rubble` slabs fall at each, and each
// gives the kaiju `breakHeal` HP back and clears Myrmex's poison on it (a stage won: a four-stage fight is long).
// At 0 health he lifts off the summit with the swarm (`liftTime` s straight up `liftHeight` px) and flies off south-east (`flyTime` s, `flySpeed` px/s out and up,
// fading), then the city is won.
export const EIFFEL = {x:4400,w:1800,wake:3500,p1:440,deckT:50,legW:[0,320] as [number,number],legE:[1480,1800] as [number,number],
 piers:[[360,540],[1260,1440]] as [number,number][],p2:880,deck2:[360,1440] as [number,number],core:[600,1200] as [number,number],coreTop:1000,
 mount:[780,1020] as [number,number],mountTop:1160,shaft:[840,960] as [number,number],summit:1500,mast:170,
 breaks:[.75,.5,.25] as number[],floor:.1,
 legHP:900,hitCap:150,acid:5,pounce:220,bluntIron:.4,heatBonus:.5,heatTime:3,legDecay:30,decayDelay:1.5,pad:40,reach:200,
 warn:1.2,ramp:760,landing:160,breakHeal:30,rubble:16,hiveBurst:14,
 // `standDown`: once Myrmex wakes the army sends no more squads to the tower (the Champ de Mars was its last push; ground units already out keep fighting),
 // and its aircraft peel off at `airLeave` px/s (away from the kaiju, climbing, holding fire) and despawn off screen: the sky up the tower is his.
 standDown:true,airLeave:320,
 liftTime:1.1,liftHeight:160,flyTime:2.8,flySpeed:560};
// ---- Paris secret level (PAR rework card 8; docs/PAR_REWORK.md): Versailles ----
// PAR4: Versailles' layout numbers (authored x, at the original scale like every level). The RER C station to arrive by (`gare`: x, w, h) and the one to leave by
// (`gareOut`); the palace front: the Grille Royale (`grille`: the gilded gate, a walk-through prop, x, w, h), the north wing (`wingN`: x, w, h), the Cour de Marbre
// (`cour`: the open marble court, x0..x1) and the corps de logis behind it (`logis`: x, w, h); an open terrace (room to stand and lob), then the Hall of Mirrors (`galerie`: the Galerie des Glaces, a long low
// gallery, x, w, h, its arcade and roof mirrored: low enough that a Stage 3 stream lobbed onto its roof skips along it, which an open vault high enough to walk
// under could never be: the stream's apex at full tilt is about 200 px over the street); the gardens (`parterre` x0..x1: clipped topiary in rows, no buildings), the Orangerie (`orangerie`: x, w, h; its roof carries the hives, `hives` their x), the two
// fountains (`fountains`: [x0, x1] spray zones, the Bassin de Latone and the Bassin d'Apollon; `basin` the basin's w and h and hp) and the Grand Canal (`canal`:
// the water x0..x1, `depth` px over the bed: wading at Stage 2 and 3, the way Xochimilco's canal is, so a kaiju shrunk to Stage 2 is never stuck west of it;
// `bank` the slope's run at each end).
export const PAR4 = {
 gare:{x:150,w:200,h:76},gareOut:{x:4530,w:200,h:76},grille:{x:470,w:90,h:56},
 wingN:{x:620,w:300,h:150},cour:[924,1176] as [number,number],logis:{x:1180,w:280,h:176},
 galerie:{x:1800,w:460,h:84},
 parterre:[2500,3010] as [number,number],orangerie:{x:3070,w:400,h:92},hives:[3140,3270,3400] as number[],
 fountains:[[2580,2820],[3420,3700]] as [number,number][],basin:{w:110,h:26,hp:70},
 canal:{x0:3880,x1:4500,depth:60,bank:70},
};
// MIRROR (a level's `mirrors`, Versailles' Hall of Mirrors): the mirrored spans. A ranged shot whose path meets the surface of a solid building part at a world x inside a
// live span (a wall face, the top of the roof) reflects off it, angle in = angle out, instead of stopping, up to `bounces` reflections per
// shot. The Acid Vomit stream reflects point by point along its arc (it hits nothing in the mirror and runs on); the other shots reflect too: Debris Shotgun rocks
// and Meteor Drop chunks, Venom Bombs, lava globs, Sargathoth's Bladder Bombs, the basic ranged shot and the Flame Jet's cone. Each reflection costs the span the shot's damage (the stream's and
// the flame's once per their own tick), and a hit on the mirrored building inside the span (a punch, a thrown car) costs it that hit's damage too; at 0 of `hp` the
// span shatters (`shards` glass shards, `points` scored) and reflects no more: shots stop on the building again. The kaiju is never hit by its own reflection.
// Drawn as silvered panes along the span (`glass`, `frame` gilt) with a glint that sweeps along them every `glint` s.
export const MIRROR = {bounces:5,hp:420,shards:26,points:600,glass:'#cfe3ea',frame:'#c9a441',glint:2.4};
// FOUNTAIN (a level's `fountains`, Versailles' Bassin de Latone and Bassin d'Apollon): standing water-cannon zones. Each [x0, x1] is a spray zone `height` px high over the
// street with a basin in its middle (a walk-through `bassin` prop that is not trampled by walking through it: PAR4.basin; heavy blows or acid on it spend its hp and
// break it). While the basin stands its jets rinse every building, troop, the rival and the kaiju in the zone exactly as a water cannon's jet does (CANNON.rinseStacks
// stack per CANNON.rinseTick per target, through the same rinse(): nothing new about the rate) and put out the fires in it (burning buildings, flame patches, wall
// burns); broken, the jets stop and the acid sticks. Drawn as `jets` arcing jets of `water` with spray drifting off them.
export const FOUNTAIN = {height:Math.round(150*CITY_SCALE),jets:5,water:'#cfe8f2',points:400};

// ---- Sydney rework, card 2: the bloom (docs/SYD_REWORK.md). Read in src/game.ts; every part is opt-in per level (BlockDef `bloom`, `snares`, `snaresAuto`, `bloomOn`).
// Sargathoth's kelp fouling the harbour. The hazard snares are his Kelp Snares (SARG.snare*: width, wrap and spent timings, how long a caught kaiju is held, the mash)
// placed in a third, neutral mode: they catch the first troop, driving car, rival or kaiju to step in, once.
export const BLOOM = {
 // Neutral snares: at most `cap` at once (their own cap: the player's SARG.snareCap only counts his own). A level's authored `snares` lie there until something
 // steps in (no time limit); a spread one lies `autoLife` s.
 cap:8,autoLife:30,
 // `snaresAuto`: a new snare washes up every `autoEvery` s (twice as often at state 4), the first `autoFirst` s into the level, after `ripple` s of a green ripple
 // on the spot. It lands `gap[0]`..`gap[1]` px past the dry end of the water band nearest the kaiju (a level with no water: somewhere in view, `edge` px in from
 // either side), never within `clear` px of the kaiju's middle (no snare springs up underfoot) or `apart` px of another snare. Spread stops at the cap.
 autoEvery:7,autoFirst:4,ripple:1,gap:[40,420] as [number,number],edge:120,clear:160,apart:90,
 // Withering: a resting neutral (or hostile) snare touched by a poison cloud (the Venom Bomb's or the Sting Dive's), any pool on the street (acid, lava, fire,
 // venom), anything that kills drones (acid stream and splash, Tlézcatl's flame, Atomotitan's beams) or within `fireReach` px of a burning building is spent
 // without catching anything.
 fireReach:40,
 // State 3 and 4 tint the mood toward a sea-green haze (`tint[0]` at 3, `tint[1]` at 4; k is the mix). The water is drawn green from state 1 (`water[state-1]`
 // is the alpha of the green over the band), with `mats` floating kelp mats per 1000 px of water and kelp hanging off each band's ends.
 tint:[{k:.14,top:'#5f9a8e',bottom:'#c4dccb',far:'#7fa49a',mid:'#62857c',near:'#4a665e',sun:'#eef6dc'},
  {k:.34,top:'#3f7c6a',bottom:'#9fc6a8',far:'#5f8a78',mid:'#4a7262',near:'#37574a',sun:'#d6ecc0'}],
 water:[.22,.32,.42,.62] as number[],mats:3,green:'#4f9a3a',
 // The tide (state 3 -> 4, `bloomOn:'target'`, once): every water band rises `rise` px over `riseSeconds`, with a banner and a shake.
 rise:30,riseSeconds:3,turn:{banner:'THE TIDE TURNS',bannerSeconds:2.6,shake:14},
};
// Sydney Act 1 (docs/SYD_REWORK.md card 3), all opt-in per level (BlockDef `wharves`, `nests`, `hangers` in src/levels.ts).
// WHARF: the ferry wharves, timber decking at street height over the cove (bridge spans drawn as the pier). A span takes `hp` damage before it goes;
// a slam (the dive's landing or a pound) on it, or a plain landing at `landVy` px/s or faster, drops it at once. Walking never does. `points`/`heat` per span.
export const WHARF = {hp:260,landVy:760,points:1500,heat:10,banner:'WHARF DOWN · INTO THE COVE'};
// NEST: bull-ant mounds at street level (`w` x `h`). A hit, a slam within `crackReach` px or something heavy landing there cracks one: `ants` ants pour out
// and crawl along the ground at `speed` px/s for `life` s after the nearest ground troop, civilian car or (any kaiju but Myrmex) the kaiju within `aggro` px.
// A bite every `bite` s: `unit` damage to a troop, `car` wear on a car (a wreck at `carHP`), `kaiju` to a kaiju that isn't Myrmex. Ants drown in water;
// acid and fire kill them only when the kaiju isn't Myrmex (they are his kind). `points` for a cracked nest.
export const NEST = {w:46,h:20,ants:12,speed:110,life:14,aggro:520,bite:.7,unit:5,car:6,carHP:24,kaiju:.3,crackReach:70,points:500};
// HANGER: the Harbour Bridge's hangers, one at each joint of the deck's spans (the level's `bridge`). Each takes `hp` damage (`w` px wide for hits);
// a span drops once the hangers at both its ends are broken. The arch above them never falls: two ramps of `arch.segments` girder sections each,
// from `arch.foot` px over the deck at the end hangers to `arch.rise` px over it at the crown, climbable from the end pylons.
// SYD1: Act 1's target art sizes. `signalW/H`: the Fort Phillip signal station (a sandstone tower with a flagmast and signal yard) as the police command post.
export const SYD1 = {signalW:Math.round(110*CITY_SCALE),signalH:Math.round(150*CITY_SCALE)};
export const HANGER = {hp:180,w:10,points:600,arch:{rise:Math.round(260*CITY_SCALE),foot:Math.round(70*CITY_SCALE),segments:6}};
// Sydney Act 2 (docs/SYD_REWORK.md card 4), all opt-in per level (BlockDef `thermals`, `tram`, `bats` in src/levels.ts).
// THERMAL: rising columns of hot air, [x, w] world x. Myrmex gliding inside one (Space held, coming down, or already riding it) rises at `lift` px/s
// (x sqrt stage scale) up to `top` px over the street, where he hangs; the wind leans the column up to `lean` px downwind at the top. Any other kaiju
// jumping from inside one gets `hop` px/s more launch (x sqrt stage scale) and nothing else.
export const THERMAL = {lift:170,top:Math.round(300*CITY_SCALE),lean:Math.round(60*CITY_SCALE),hop:140};
// TRAM: George Street's light rail (`tram:true`): `count` trams on a line along the street (the level's `tramLine`, else the whole width less the ends),
// running at `speed` px/s and stopping `dwell` s at each stop (`stops` evenly along the line), where one inside the view (plus `reach` px) lets out
// `troops` soldiers while the level is under `cap` live ground troops. A tram takes `hp` damage, or one hit of `heavy` or more, or a slam, and derails:
// a rolling body sent on at `plough` px/s that ploughs through troops and cars and through `plows`-1 buildings (damaging each) before it crashes at the next, and lets out no more troops.
export const TRAM = {count:2,speed:70,dwell:3,stops:5,reach:500,troops:2,cap:14,hp:90,heavy:40,plough:420,plows:3,points:2000};
// BATS: grey-headed flying fox colonies in the fig trees, [x, w] world x. A hit, a landing among them or a venom cloud in them erupts a colony into a cloud `w` px
// wide (the colony's own width, at least `minW`) `h` px tall, `lift` px over the trees, that drifts downwind at `drift` px/s (still air: no drift) for `seconds` s.
// Any troop or aircraft inside is blinded (the steam vents' rule: wind-up and burst cancelled, stunned) for `blind` s more. At dusk (Hyde Park) each colony
// flies out on its own at `dusk` s into the level (staggered by `stagger` s), once.
export const BATS = {minW:Math.round(160*CITY_SCALE),h:Math.round(110*CITY_SCALE),lift:Math.round(40*CITY_SCALE),drift:45,seconds:9,blind:1.6,dusk:25,stagger:6,count:46,points:400};
// SYD2: Act 2's target art sizes. `townhallW/H`: Sydney Town Hall (sandstone, a clock tower over the portico) as the army's field HQ.
export const SYD2 = {townhallW:Math.round(220*CITY_SCALE),townhallH:Math.round(130*CITY_SCALE)};

// Sargathoth's boss kit (SYD rework card 5; the `sarg` branch in src/rival.ts, tests in tests/sargathoth-boss.test.ts). The tide: slow, heavy and hard to move.
// He barely chases (he walks at `walk` px/s toward a kaiju farther than `holdGround` px) and makes the kaiju come to him: his snares fill the ground, his line
// drags it in, and his holdfast makes standing off pointless. `hpScale` of the shared boss HP.
export const SARGATHOTH_BOSS = {hpScale:1.15,walk:28,holdGround:420,
 // SNARES: every `snareEvery` s (with no move under way) he lays one hostile snare by his feet, `snareNear` px toward the kaiju, and one `snareAhead` px in
 // front of the kaiju (the side facing him), never more than `snareCap` of his on the ground (the game's `placeSnare(x,'hostile')`; the kaiju stepping on one
 // is held as by the player's snares).
 snareEvery:4.5,snareNear:110,snareAhead:120,snareCap:5,
 // AT RANGE, THE KELP LINE: with the kaiju `lineMin` to `lineRange` px off (and, in the air, no more than `lineAirReach` px above his head), a `lineTelegraph` s
 // wind-up (the strand coils back), then the strand shoots at `lineSpeed` px/s along the line to where the kaiju was at the release (aimed at its lower body on
 // the ground, its middle in the air), out to `lineRange`. The first touch of its tip (`lineTip` px) on the kaiju: `lineDamage`, Tangled (`lineTangle` stacks) and
 // reeled toward him (a `lineReel` shove his way). A jump (or a wing-beat) as it comes takes the kaiju off its path. Then `lineRecover` s and `lineCooldown` s.
 lineMin:240,lineRange:760,lineAirReach:420,lineTelegraph:.75,lineSpeed:1300,lineTip:26,lineDamage:6,lineTangle:1,lineReel:420,lineRecover:.5,lineCooldown:1.4,
 // UP CLOSE, UNDERTOW: with the kaiju within `undertowRange` px, the heavy slam: `undertowTelegraph` s (the arm swells; every `fullEvery`-th one is a full
 // charge, `undertowFull` s) then a slam on the `undertowReach` px in front of him: `undertowDamage` (x `fullDamage` on a full charge) and a `undertowKnock`
 // shove away. A full charge also throws `fullSnares` snares out, `fullSpread` px apart past the slam. Then `undertowRecover` s (his opening) and `undertowCooldown` s.
 undertowRange:150,undertowTelegraph:.9,undertowFull:1.5,fullEvery:3,undertowReach:170,undertowDamage:11,fullDamage:1.5,undertowKnock:320,fullSnares:2,fullSpread:130,
 undertowRecover:1,undertowCooldown:1,
 // HOLDFAST: every `holdfastEvery` s, and whenever he stands in water, he anchors for `holdfastSeconds` s (in water: as long as he stays in it): no knockback or
 // stagger, `holdfastResistance` less damage taken, and `holdfastRegen` HP/s back, in water only. `holdfastBreak` damage (after the resistance) dealt during one
 // anchoring TEARS it: `holdfastStagger` s staggered (his opening) and no anchoring again for `holdfastCooldown` s. The tear is counted (`torn`) for card 7.
 holdfastEvery:9,holdfastSeconds:4,holdfastResistance:.4,holdfastRegen:6,holdfastBreak:60,holdfastStagger:2.2,holdfastCooldown:8,
 // ULTIMATE, VERDANT ERUPTION: once per fight, below `eruptBelow` of his health, a `eruptCharge` s charge (the kelp swelling round him, the big tell). A hit of
 // `eruptBreak` strength (a Heavy or an Ultimate) in the charge breaks it (spent, `eruptStagger` s staggered). Else the kelp forest bursts out `eruptReach` px each
 // way: a kaiju in it takes `eruptDamage`, `eruptTangle` Tangled stacks and a `eruptPull` shove to his feet, and `eruptSnares` snares are flung over the forest.
 // Then `eruptRecover` s winded.
 eruptBelow:.4,eruptCharge:2.4,eruptBreak:220,eruptStagger:2.6,eruptReach:520,eruptDamage:14,eruptTangle:3,eruptPull:520,eruptSnares:4,eruptRecover:1.6,
 // TANGLED on the kaiju (HUD pips): up to `tangleMax` stacks; each slows its walk by `tangleSlow` and its attacks (their cooldown runs `tangleSlow` slower). Not damage.
 // `tangleSeconds` s after the last dose a stack wears off, then another every `tangleStep` s.
 tangleMax:3,tangleSlow:.18,tangleSeconds:2.5,tangleStep:.8};
// Central's feeder finale (HKG card 9, BlockDef `finale.feeders`): a live feeder tower pours `rate` plate charge a second into Atomotitan; with the next break's
// feeder still standing he can't be driven under that break's health. He comes up out of the harbour over `emerge` s; at 0 health he wades back out east at
// `retreatSpeed` px/s, fading over `retreatFade` s. A break heals the kaiju `breakHeal`.
export const FEEDER = {rate:.12,emerge:1.8,retreatSpeed:90,retreatFade:3,breakHeal:15,wakeShake:10};
// Atomotitan as a boss (HKG card 7, src/rival.ts `atom`): heavy and straightforward. He walks the kaiju down at `walk` px/s.
export const ATOMOTITAN_BOSS = {hpScale:1.2,walk:62,
 // UP CLOSE, THE COMBO: within `comboRange` px a `comboTelegraph` s wind-up, then `comboHits` swings `comboGap` s apart (claw, claw, chomp), each on the
 // `comboReach` px in front of him: `comboDamage` and a `comboKnock` shove. Every `stompEvery`-th close move is the STOMP instead: `stompTelegraph` s with the
 // foot up, then a shockwave along the street `stompReach` px both ways (a kaiju on the ground takes `stompDamage` and `stompKnock`; one in the air is clear).
 comboRange:150,comboTelegraph:.45,comboHits:3,comboGap:.22,comboReach:150,comboDamage:5,comboKnock:110,comboRecover:.5,comboCooldown:.7,
 stompEvery:3,stompTelegraph:.7,stompReach:280,stompDamage:9,stompKnock:220,stompRecover:.7,
 // MID RANGE, THE BUTT SLAM: with the kaiju `hopMin` to `hopMax` px off, every `hopEvery`-th move: `hopTelegraph` s crouch, a hop of `hopTime` s (`hopHeight` px)
 // to where the kaiju stood at take-off, and a slam on landing: `buttDamage`, `buttKnock` within `buttRadius` px. Then `hopRecover` s.
 hopMin:240,hopMax:600,hopEvery:4,hopTelegraph:.55,hopTime:.75,hopHeight:180,buttRadius:170,buttDamage:12,buttKnock:260,hopRecover:.9,
 // AT RANGE, THE FISSION BEAM: past `beamMin` px a `beamTelegraph` s charge (the plates light), then the beam out of his jaws for `beamTime` s, aimed at the kaiju and
 // swept after it at `beamTurn` deg/s. It stops at the first building (the building takes `beamBuilding` a tick) and never passes one; on the kaiju it ticks
 // `beamDamage` every `beamTick` s with a `beamKnock` shove. Then `beamRecover` s and `beamCooldown` s.
 beamMin:300,beamTelegraph:.9,beamTime:1.5,beamTurn:30,beamRange:1500,beamWidth:22,beamTick:.15,beamDamage:3,beamKnock:60,beamBuilding:30,beamRecover:.8,beamCooldown:2.2,
 // PLATE CHARGE (0..1): a landed hit adds `plateHit`, a building his beam or his body brings down `plateTopple`, a feeder (card 9) feeds it. A full plate makes the
 // next beam the big one: `fullWidth` x as wide, `fullDamage` x the damage, `fullTime` s long; it spends the plate.
 plateHit:.12,plateTopple:.25,fullWidth:1.8,fullDamage:1.6,fullTime:2.2,
 // ATOM RAVE: once, below `raveBelow` of his health (in a finale, in the last phase). `raveCharge` s hunched (a Heavy of `raveBreak` or more strength breaks it:
 // `raveStagger` s), then `raveTime` s of `raveBeams` beams fanned out of his plates, each swinging `raveSweep` degrees; each stops at the first building and ticks
 // `raveDamage` every `raveTick` s on the kaiju. Then `raveRecover` s.
 raveBelow:.25,raveCharge:1.4,raveTime:2.6,raveBeams:5,raveSweep:40,raveRange:1100,raveWidth:16,raveDamage:3,raveTick:.15,raveBreak:200,raveStagger:2,raveRecover:1.5};

// Bondi's surf (SYD rework card 8; BlockDef `surf`, `icebergs`). Every `every` s a SET of `waves` waves rolls in, `gap` s apart. Each starts at the far edge
// of the level's water band (the break) and runs west up the beach at `speed` px/s until it is `reach` px past the band's west end (the shoreline), then
// drains back at `back` px/s. Whatever stands in its lip (`lip` px behind the front) rides with it: ground troops, cars, parked boats and loose props, up the
// sand and back out (a carried troop is stunned `stun` s). The kaiju is not carried: at Stage 3 the lip pushes it `push` px/s, less below. The first set
// comes `first` s in. THE RIP: `rip` [x0, x1] px from the band's west end (on the wet sand) pulls anything in it east at `ripSpeed` px/s, and keeps pulling it
// once caught; at `lostAt` px from the band's west end (the water's edge) it goes under, lost at sea (`ripPoints` each). THE ICEBERGS POOL: its sea wall broken, one sheet of water runs east `sheetReach` px from it at
// `sheetSpeed` px/s, carrying what is in its lip (`lip`) the same way, `sheetPoints` for the break.
export const SURF = {waves:3,every:11,gap:2.2,first:4,speed:260,back:170,reach:900,lip:120,stun:1.4,push:70,rip:[-420,-150] as [number,number],ripSpeed:150,lostAt:-40,ripPoints:300,
 sheetSpeed:340,sheetReach:1100,sheetPoints:2500};

// Sydney Act 3 (SYD rework card 6; BuildingSpec `kelp`, BlockDef `gunfire`). KELP: a building overgrown from the harbour takes `vuln` more damage from the
// kaiju's blows (the `hit` path), is where the spreading snares wash up first, and when it falls drops `ring` neutral snares round its footprint, `pad` px out.
export const KELP = {vuln:.5,ring:4,pad:50,spread:.6};
// SHELL: naval gunfire. While a destroyer lives on the level, every `every` s (the first `first` s in) it calls a strike on the kaiju's spot: a circle of
// `radius` px marked on the ground, then after `delay` s the shell lands there. A kaiju whose feet are on the ground in it takes `damage` (`knock` shove);
// one in the air takes nothing. Troops in it take `unit`, buildings `building` (the garrison can be shelled). `points` for each troop the navy kills.
export const SHELL = {every:7,first:5,radius:120,delay:1.5,damage:12,knock:240,unit:60,building:90,points:150};
// SYD3: Act 3's target art sizes. `fleetW/H`: Fleet Base East's headquarters on Garden Island.
export const SYD3 = {fleetW:Math.round(240*CITY_SCALE),fleetH:Math.round(120*CITY_SCALE)};

// Sydney rework card 7: the Opera House finale (src/levels.ts sydOpera; `finale.tide` and `finale.holdfast` in src/game.ts tickTideFinale). x positions and terrain rises
// are unscaled (the builder scales them, as every `terrain()` call does); tide heights and everything else are final px / seconds.
export const OPERA = {
 // West to east: the Botanic Garden terrace (`garden` up), the stairs down onto the forecourt, the Monumental Steps up to the podium (`podium`), the three sails
 // ([x0, x1, rise]: west, the tall one, east; their tops are the dry footing at the end; kept low enough that a Stage 3 kaiju on the tall one
 // stays in view under the HUD: the camera does not follow terrain up), the quay dropping into the harbour (`harbour`, below the street).
 garden:110,stairs:[2200,2700] as [number,number],steps:[3400,3700] as [number,number],podium:50,
 sails:[[3820,4140,80],[4280,4600,120],[4740,5040,80]] as [number,number,number][],quay:[5040,5160] as [number,number],harbour:-60,
 // The harbour's water starts at `waterFrom` (on the stairs, above the last tide step, so the tide never spills onto the garden).
 waterFrom:2240,
 // Sargathoth waits under the forecourt at `x`; crossing `wake` (the top of the stairs) heaves him up out of the harbour over `emerge` s.
 x:3000,wake:2300,emerge:1.6,wakeShake:12,
 // The breaks, as health fractions. With `finale.holdfast` the first `tears` of them also need a holdfast torn since the last break (either order: whichever comes
 // second triggers it), and until those are done his health stops at `floor` of the max (damage past a fraction is kept). Each break gives the kaiju `breakHeal`
 // HP and clears Tangled.
 breaks:[.7,.45,.2] as number[],tears:2,floor:.1,breakHeal:15,
 // The tide (`finale.tide`): the harbour's surface after each break, px over the street: over the forecourt, over the steps and podium, round the low sails (the
 // tall sail stays dry). `warn` s of warning, then `rise` s to climb. Seawater: it never hurts the kaiju; Sargathoth's holdfast heals in it.
 tide:[40,90,130] as number[],warn:1.6,rise:3,
 // The army stands down at the wake: no more squads, and its aircraft peel off at `airLeave` px/s.
 airLeave:260,
 // The retreat: at 0 health he lets go of the point and slides east into the harbour at `retreatSpeed` px/s, sinking and fading over `retreatFade` s; his wake
 // heads out north (drawn).
 retreatSpeed:140,retreatFade:2.4,
 // The sails' art: shell height over each sail's top, px.
 shell:150,
};
// HK card 10, Cheung Chau. Bun towers (BlockDef `buns`): a bamboo cone `w` x `h` (authored) with `hp`. Reeled (or brought down any other way) it
// spills `count` buns that roll off in the way it fell at `spill` (± `spread`), speeding up downhill (`gravity` x the slope) and slowing on the flat
// (`friction` per s). A bun at `minBowl` or faster bowls a ground unit over (`damage` x speed/`ref`, capped at 1.5x; `knock`, `stun`) and keeps `keep`
// of its speed. Below `stop` it comes to rest and is gone after `rest` s.
export const BUNS = {w:62,h:300,hp:60,value:400,count:14,spill:300,spread:120,gravity:900,friction:.15,minBowl:80,ref:260,damage:60,knock:160,stun:1.4,keep:.8,stop:12,rest:4,r:9};
// The piu sik parade (BlockDef `parade:[x0,x1]`): floats roll from x0 to x1 (either way) at `speed`, one every `every` s (the first after `first`),
// at most `cap` at once. Each is `w` wide with its deck `deck` above the street, has `hp`, and carries `crew` units of `rider`. The kaiju can ride one
// (any stage: it's a flatbed); boarding one pitches its crew off (`pitch` damage, stunned).
export const PIU_SIK = {speed:55,every:13,first:3,cap:2,w:170,deck:66,hp:140,crew:2,rider:'police',pitch:25,stun:1.6,colors:['#d9443a','#e5b52e','#2f8fbf','#cf4f9a']};

// MechaKaiban (docs/MECHAKAIBAN_KIT.md; src/game.ts, the MechaKaiban block). Free Play only for now, on a placeholder silhouette.
// Light: the shared combo, with thruster bursts on each punch (cosmetic). Heavy, the Thruster Stampede: the shared heavy charge braces
// him (nothing staggers him while it builds), and the release shoulder-checks forward `checkReach` px (from no charge to full, times the
// stage scale) at `checkSpeed`, hitting everything in front once (buildings x`checkBuilding`); a solid wall stops him.
// Ranged: a press shorter than `tapTime` is a minigun burst: `burstRounds` tracer rounds `roundGap` s apart, each `roundDamage` x the
// ranged damage (buildings x`roundBuilding`, aircraft x`roundAir`), from a belt of `belt` rounds that starts full every block. Held
// longer, the missile lock: a reticle on the nearest enemy in front, A/D step it through the enemies on screen, and it fills over
// `lockTime`. Release fires one of `payload` missiles (per block): homing if the lock filled, unguided (off along his facing, `unguidedSpread`
// degrees of scatter) if not. A missile pops up out of the pod at `launch`, speeds up to `missileSpeed`, turns at `turn` rad/s, and
// explodes on the first thing it meets (or the street, or after `missileLife` s): `blastDamage` inside `blastRadius` (x sqrt(stage
// scale)), buildings x`blastBuilding`. Boots: Space held `bootDelay` s (from a jump, or pressed in the air) fires them: thrust `thrust`
// px/s2 up to a climb of `rise` px/s, for `fuel` s of fuel that recharges (`refill` s from empty to full) whenever he isn't flying.
// Flying he has Ranged only. Ultimate, the Chest Beam Cannon: `cannonCharge` s of charge, then a beam `cannonWidth` px thick (x sqrt
// scale) straight across the view along his facing, through every building, ticking `cannonDamage` every `cannonTick` (buildings
// x`cannonBuilding`) for the rest of the Ultimate. Munitions depots (role 'munitions', building key 'D'): destroyed by him, they
// reload `reload` of the payload and the belt; for anyone else they cook off, `cookPops` blasts `cookGap` s apart of `cookDamage`
// inside `cookRadius` around the depot.
export const MECHA = {tapTime:.18,
 checkReach:[70,190] as [number,number],checkSpeed:820,checkDamage:1.1,checkBuilding:1.3,checkKnock:1.2,
 belt:120,burstRounds:8,roundGap:.045,roundDamage:.24,roundBuilding:.25,roundAir:1.4,roundSpeed:1250,roundLife:.6,roundSpread:2.2,roundKnock:12,
 payload:4,lockTime:.55,launch:260,missileSpeed:720,accel:1400,turn:5,missileLife:3,unguidedSpread:9,missileHit:20,blastDamage:70,blastRadius:90,blastBuilding:1.1,
 bootDelay:.18,fuel:6,refill:3,thrust:2300,rise:240,
 cannonCharge:.7,cannonWidth:54,cannonDamage:34,cannonTick:.12,cannonBuilding:1.6,
 reload:.5,cookPops:4,cookGap:.4,cookDamage:45,cookRadius:120,
};

// Tokyo card 2, the project (opt-in: BlockDef `mecha`, only the TYO route sets it; docs/TYO_REWORK.md "The project schedule"). The military's
// MechaKaiban is felt before he's seen. 1 rollout: every `rollout.every` s (`first` s for the first) a transporter hauls a shrouded shape across the
// far skyline in `rollout.cross` s under searchlights, and the giant screens show the defence-force broadcast (cosmetic). 2 walkers: prototype walkers
// (WALKER) join the response. 3 targeting: on top of that, MechaKaiban paints the kaiju from the bay (LOCK). 4 launch (a stronghold with `launch`
// switches 3 to 4 when its target falls): sirens, every searchlight on the sky, the banner, and heavy-lift helicopters crossing toward the tower with
// him slung under them every `launch.every` s, `launch.cross` s a pass; the walkers keep coming, the lock stops.
export const PROJECT = {rollout:{first:4,every:24,cross:16},launch:{first:1,every:20,cross:14},broadcast:['DEFENCE FORCE','PROJECT MK','STAY INDOORS']};
// Prototype walkers (military unit `walker`, UNIT_CONFIG.walker): half-size steel frames in Kaiban's shape. Never in a roster: from state 2 one walks in
// from the edge of the view on the kaiju's side `first` s into the level, then every `every` s, at most `alive` at once and never over the squad cap.
// Slow and armoured: a blow or a blast on one is x`armour` (a thrown prop, the beam and shots land in full). Up close (within `punch.reach` px of the
// kaiju) a hydraulic punch: a `punch.windup` s wind-up (a hit interrupts it), then `punch.damage` with `punch.knock`. From further off the rocket fist:
// a `fist.windup` s wind-up, then the fist flies at `fist.speed` (a rocket: interceptable). A kaiju at Stage `stage` and up grabs and throws one.
export const WALKER = {first:6,every:15,alive:2,armour:.6,stage:2,
 punch:{reach:40,windup:.6,damage:11,knock:260},fist:{windup:.9,speed:300,damage:12}};
// The lock (state 3): every `every` s (`first` s for the first) MechaKaiban's targeting laser paints the kaiju from the bay: a red line from off the
// `side` edge of the view (1 east), high up. It tracks him for `paint` s; if a building stands between him and the bay for `blockBreak` s in a row the
// lock breaks (`retry` s until the next). Painted, the spot under him is locked for `hold` s (the reticle blinks), then a salvo of `salvo` missiles
// comes in `gap` s apart at `speed` px/s, landing within `spread` px of the spot: each a blast of `damage` (`strength` knockback) within `radius`.
// The missiles are rockets (interceptable): the Fission Beam, or anything else that stops a rocket, shoots them down.
export const LOCK = {first:8,every:16,retry:7,side:1,paint:2.4,blockBreak:.5,hold:1.1,salvo:4,gap:.18,speed:560,spread:60,damage:10,radius:66,strength:240,originUp:520};

// Tokyo card 3, resonance (opt-in: BlockDef `resonance`, Shinjuku; docs/TYO_REWORK.md level 5). Each quake-proof tower (TWISTS.quakeHeight, Tokyo style)
// keeps a resonance meter, 0 to 1. A blow it only sways from adds `hit`; one that lands while it's still swaying from the last (TWISTS.swaySeconds) adds
// `rhythm` instead; each tick of a sustained beam or flame on it adds `tick`. Out of sway the meter bleeds `decay` a second. Full, its dampers fail
// (`DAMPERS FAILED`): the next blow or tick lands in full, whatever its size, and brings it down. A tower whose dampers failed stays failed.
export const RESONANCE = {hit:.12,rhythm:.25,tick:.04,decay:.1};

// Tokyo card 4, Act 1 (all opt-in per level; docs/TYO_REWORK.md levels 1-3).
// Odaiba's flood gates (BlockDef `floodgates`, buildings with deco 'floodgate'): steel gates holding back the bay. Closed, a gate is a wall
// (`gate` w x h, hp). Broken, the bay pours through: the water spreads both ways along the street at `flood.spread` px/s up to `flood.reach` px
// each side, `flood.depth` px deep, for `flood.life` s (draining over the last `flood.drain`). Every `flood.tick` s whatever is in it is washed
// away from the gate: a ground troop or vehicle takes `flood.damage` (x`flood.heavy` for a heavy one, mass 3 and up) and is shoved `flood.push`
// and stunned `flood.stun`; loose cars float off (punted `flood.carPush`); fires go out. The kaiju only gets wet. `gate.points` for each gate.
// Shimbashi's railway arches (BlockDef `arches`, buildings with deco 'arch' under the elevated line): bars and shops built into the arches.
// Broken, an arch lets the span over it sag (`arch.sag` of its health left); two broken side by side and both spans over them come down,
// derailing any train on them and crushing whatever is under them (the freeway's crush). Troops shelter in the arches.
// The Shimbashi riot-police depot (target art 'kidotai'): `depotW` x `depotH`.
// Akihabara's Electric Town (buildings with `electric`): an electronics store hit shorts out (at most once every `electric.cool` s, `electric.charges`
// times, then it's dark): sparks within `electric.reach` of the blow hurt every troop (`electric.damage`), stun everything mechanical
// (`electric.stun`; walkers `electric.walkerStun`) and top up Atomotitan's plates by `electric.plate`.
export const TYO1 = {
 gate:{w:46,h:110,hp:150,points:1800,heat:10},
 flood:{spread:520,reach:640,depth:16,life:12,drain:3,tick:.5,damage:9,heavy:2.5,push:240,stun:.9,carPush:90},
 arch:{sag:.45,points:900,heat:6,dropPoints:2600},
 depotW:180,depotH:86,
 electric:{charges:3,cool:.7,reach:170,damage:30,stun:1.8,walkerStun:3.2,plate:.12,points:350},
};
// Tokyo card 5, Act 2 (docs/TYO_REWORK.md). Every number is provisional, to tune in play.
// Shibuya's scramble crossing (BlockDef `scramble:{x,w}`): the lights cycle, `walk` s of walk phase then `traffic` s of traffic. On the walk
// phase `crowd` pedestrians flood the crossing, every car stops short of it, and ground troops (walkers too) in the crowd move at `crowdSlow`.
// On the traffic phase the cars go, `cars` more come through, and a troop in the crossing with a car in it is stuck in the jam (`jamSlow`).
// The giant screens (`screens` px either side of the crossing) show the kaiju live. Draw-only.
// Shinjuku's command post (target art 'tocho'): the twin-towered Metropolitan Government Building, `tochoW` x `tochoH`.
// The Shinkansen line (BlockDef `shinkansen`): a bullet train runs the viaduct every `every` s (first at `first`), a chime `chime` s before it,
// at `speed` px/s. A kaiju on the track takes `damage` (a truck's hit) and the train derails. At Stage `grab` and up he can grab it off the
// track: `length` px of train, the longest thing in the game to carry. Held, a blow swings it as a club (`club`: reach, damage x light,
// knockback, cooldown); thrown, it's a train.
export const TYO2 = {
 scramble:{walk:7,traffic:9,crowd:16,crowdSlow:.3,jamSlow:.45,cars:3,screens:900,points:40},
 tochoW:200,tochoH:200,
 shinkansen:{first:5,every:16,chime:2.5,speed:1100,damage:26,knock:420,length:380,grab:2,points:2500,heat:12,
  club:{reach:150,damage:2.4,knock:420,cooldown:.8}},
};
// Tokyo card 7, Act 3 (docs/TYO_REWORK.md levels 7 and 8). Every number is provisional.
// Asakusa's Skytree (BlockDef `mast`: the landmark labelled SKYTREE, shape 'skytree'): its Tembo deck, `deck` of the way up, is a ledge a Stage 3 kaiju
// stands on (the galleria above it too). Stood up there he's ON THE SKYTREE: the Fission Beam passes through buildings (every one along its line takes the
// tick; only the street stops it), swings down to `beamDown` degrees and reaches `range` x as far; the project's targeting laser has nothing to break it;
// and the helicopters come for him, one every `heliEvery` s from the edge of the view while he holds the top, at most `helis` at once. `points` the first
// time he gets up there.
// Ichigaya's floodway (BlockDef `floodway:[x0,x1]`): the storm-water channel under the road up the hill. Until it's broken the army brings armour up its
// service ramps: `first` s in, then every `every` s, a tank (a walker from project state 2) climbs out at the end farther from the kaiju, at most `max`
// of its own at once. A slam on the street over it, or a third pound there, breaks in: the street caves in `trench` px either side of the blow (stopping at
// standing buildings and the channel's ends) to `depth`, and the water comes through for `wash` s, pouring east at `flow` px/s: every ground unit in the
// trench is swept along and takes `damage` every half second. The ramps flood with it, so no more armour comes that way. `points`, `heat` for the break.
// Ichigaya's target art 'ichigaya': the Defense Ministry, `ichigayaW` x `ichigayaH`: a long block, the radio mast and the rooftop helipad.
export const TYO3 = {
 mast:{deck:.62,beamDown:70,range:2.2,heliEvery:7,helis:3,points:1500},
 floodway:{first:6,every:12,max:2,trench:420,depth:90,wash:6,flow:260,damage:14,points:3000,heat:14},
 ichigayaW:300,ichigayaH:170,
};
// Tokyo card 8, the cannon finale at Tokyo Tower (BlockDef finale.cannon; docs/TYO_REWORK.md level 9, "Breaks: beat the cannon"). Every number is proposed.
// The drop-in: past `finale.wake` the helicopters lower MechaKaiban in on cables from `dropHeight` above the street over `dropTime` s and let go.
// At each break his health holds at the fraction until the chest cannon is beaten. The face-off: he plants and charges, escorts and missiles pause, time runs
// at `slow`, Atomotitan turns to face him and the prompt comes up; the window is `promptTime[i]` s of (slowed) game time at break i. The first break adds the
// letterbox and the `BEAM HIM BACK` banner. Fire the Fission Beam in the window and the beams lock; miss it and the cannon hits for `loseDamage`.
// The lock: the clash point runs 0 (at Atomotitan) to 1 (at the reactor), starting at .5 plus `plateStart` x his plate charge plus `chargeBonus` x the beam's charge.
// Each press of Ranged pushes it `push`; the reactor pulls it back `pull[i]` a second. It ends at either end, or after `maxTime` s (whoever it's nearer loses).
// Won: the break, and `winDamage` of his max health on top; he staggers `stagger` s. Lost or missed: `loseDamage` of the kaiju's max health, knocked flat,
// plates emptied; MechaKaiban vents and plants again after `retry` s. Any other kaiju gets `HEAVY [K] THE REACTOR` instead: a blow of `heavy` strength or
// more on him in the window breaks it. At the last break the cannon cuts the tower's legs, whoever wins, and the lattice comes down across the arena.
export const BEAMLOCK = {
 dropHeight:560,dropTime:2.4,
 slow:.35,promptTime:[3,2.4,1.8],letterbox:.12,
 push:.045,pull:[.16,.22,.28],plateStart:.2,chargeBonus:.06,maxTime:6,
 winDamage:.1,loseDamage:.35,stagger:1.6,retry:4,heavy:150,
};
// MechaKaiban as the Tokyo boss (TYO card 6; docs/MECHAKAIBAN_KIT.md "As the Tokyo boss"): his kit turned on the kaiju. Every number is provisional.
// UP CLOSE, THE PUNCHES: within `punchRange` px a `punchTelegraph` s wind-up, then `punches` hammer punches `punchGap` s apart on the `punchReach` px in front
// of him (`punchDamage`, `punchKnock`). Every `checkEvery`-th close move is the THRUSTER STAMPEDE: `checkTelegraph` s of thrust building up (the lane lights),
// then a shoulder check `checkReach` px forward at `checkSpeed` px/s (`checkDamage`, `checkKnock`, buildings in the lane take `checkBuilding`).
// MID RANGE, THE MINIGUNS: within `gunRange` px a `gunTelegraph` s spin-up, then `rounds` tracers `roundGap` s apart at the kaiju (`roundSpread` deg of scatter,
// `roundSpeed` px/s, `roundLife` s); a round stops at the first building (chipping it for `roundBuilding`) or lands on the kaiju for `roundDamage`.
// THE MISSILE LOCK: every `lockEvery`-th ranged move while he has missiles: the reticle settles on the kaiju for `lockTelegraph` s, then one missile (out of a
// payload of `payload`, reloaded at each break) homes on it (`missileSpeed`, turning `missileTurn` rad/s, `missileLife` s) and blows up on whatever it meets:
// `blastDamage` and `blastKnock` within `blastRadius` px, buildings `blastBuilding`. The Fission Beam shoots a missile down.
// THE ROCKET BOOTS: with the kaiju `bootsMin` px or more off, every `bootsEvery`-th move (on a full tank): he rises `hoverUp` px over `riseTime` s and holds there,
// firing the miniguns every `airGun` s and a lock when he has one, for `fuel` s; then he drops (`fallSpeed`). Landed on an empty tank he vents for `vent` s:
// no moves, and blows on him land at `ventVuln` x. That's the opening.
// THE CHEST CANNON: at each of the `breaks` (fractions of his health) he reloads the payload and fires it: `cannonCharge` s with the reactor glowing (the chest
// opens), then a beam `cannonWidth` px thick straight along his facing for `cannonRange` px for `cannonTime` s, through every building (each takes
// `cannonBuilding` a tick), ticking `cannonDamage` every `cannonTick` s on the kaiju with a `cannonKnock` shove. Then `cannonRecover` s.
export const MECHAKAIBAN_BOSS = {hpScale:1.35,walk:66,
 punchRange:140,punchTelegraph:.45,punches:3,punchGap:.26,punchReach:140,punchDamage:3,punchKnock:150,punchRecover:.7,punchCooldown:1.2,
 checkEvery:3,checkTelegraph:.9,checkReach:260,checkSpeed:760,checkDamage:13,checkKnock:460,checkBuilding:90,checkRecover:.7,
 gunRange:640,gunTelegraph:.35,rounds:10,roundGap:.07,roundSpread:3,roundSpeed:980,roundLife:.9,roundDamage:.8,roundBuilding:8,gunRecover:.35,gunCooldown:1.1,
 lockEvery:3,lockTelegraph:1.3,payload:4,missileSpeed:430,missileTurn:2.6,missileClimb:.45,missileLife:4,blastRadius:72,blastDamage:11,blastKnock:300,blastBuilding:70,lockCooldown:1.2,
 bootsMin:360,bootsEvery:4,hoverUp:190,riseTime:.7,fuel:5,airGun:1.3,fallSpeed:560,vent:2.2,ventVuln:1.4,
 breaks:[.66,.33] as number[],cannonCharge:1.6,cannonTime:1.4,cannonRange:1150,cannonWidth:44,cannonTick:.15,cannonDamage:3,cannonKnock:140,cannonBuilding:40,cannonRecover:1.2,
};
// Tokyo's secret, the Sumida River Fireworks (BlockDef `fireworks`: the x of each barge moored in the river). Each barge launches a shell every `every` s
// (staggered by `stagger` s a barge, the first `first` s in): it climbs at `rise` px/s and bursts after `fuse` s, a ring `radius` px across that hits every
// aircraft inside for `damage` (and a burst only ever hurts aircraft and the military: never the kaiju, never the crowd). The launcher rack on each barge
// (`rackW` x `rackH`, mass `rackMass`) can be grabbed by a kaiju standing (or swimming) beside it: held, it fires one of its `rackShells` every `rackEvery` s
// where he's facing, `rackSpeed` px/s at `rackAngle` degrees up (`rackHigh` with W held), bursting after `rackFuse` s or on the first unit, building or
// rival it reaches, for `rackDamage` to units in `rackRadius` (`rackBuilding` to a building it bursts on). Empty, it's just a prop to throw. A barge
// (`bargeW` x `bargeH`, `bargeHP`) takes punches and heavies; broken, its whole load (`load` shells, `loadSpread` s apart) goes up at once, then it
// sinks: `breakPoints` and `breakHeat`. `points` a shell for each aircraft it brings down is the military's ordinary bounty (the shells count as his).
export const FIREWORKS = {
 first:3,every:4.5,stagger:1.2,rise:420,fuse:.8,radius:120,damage:40,
 rackW:44,rackH:30,rackMass:1.4,rackShells:16,rackEvery:.45,rackSpeed:620,rackAngle:8,rackHigh:58,rackFuse:1.1,rackDamage:34,rackRadius:80,rackBuilding:30,
 bargeW:220,bargeH:26,bargeHP:240,load:9,loadSpread:.12,breakPoints:2500,breakHeat:12,
 colors:['#ff5f7e','#ffd166','#7ee8fa','#c3a6ff','#a6ff9e','#ffffff'],
};
