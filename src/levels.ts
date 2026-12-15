import type {Part} from './hitbox.ts';
// `landmark`: a named, high-value tower drawn with its own crown and always-visible name banner.
// `cache`: an ordinary-looking building hiding a crystal vein; it glints faintly and pays out when destroyed.
// `role`: a structure with a job in the city (src/city.ts). `roof`: a rooftop fixture on an ordinary building.
export type BuildingSpec={x:number,w:number,h:number,hp:number,value:number,kind:'tiny'|'medium'|'large',upperDeck?:boolean,label:string,color:string,landmark?:boolean,cache?:boolean,role?:'substation'|'depot'|'armory'|'hydrant'|'powerhouse'|'munitions',roof?:'radar'|'tank'|'sign'|'crab'|'helipad'|'billboard'|'ball',shape?:string,prop?:string,parts?:Part[],deco?:string,explosive?:boolean,slab?:boolean,board?:boolean,lean?:number,tarp?:number,iron?:boolean,
 // Sydney card 6 (src/config.ts KELP): overgrown from the harbour (more damage taken, snares wash up by it, a ring of snares when it falls).
 kelp?:true,comb?:boolean,
 // HK card 5 (src/config.ts BAMBOO): wrapped in bamboo scaffolding (the pattern tag `bamboo`).
 bamboo?:boolean,
 // TYO card 4 (src/config.ts TYO1): an Akihabara electronics store, which shorts out when it's hit.
 electric?:boolean};
// `parts`: the hitbox silhouette (src/hitbox.ts); omitted means one box, the whole footprint.
// `prop`: street junk (a walk-through breakable: hot dog cart, trash can, taco stand, advertising column, café table, market stall,
// vending machine), drawn per kind.
// `shape`: a landmark's silhouette ('tower' default, 'lattice', 'dome', 'twin', 'arch', 'bow', 'needle', 'pagoda', 'skytree'); its hitbox parts follow the drawing (shapeParts).
// Fixed New York Block 1: four screen widths, authored positions, never generated.
const NEW_YORK_BLOCK_ONE_AUTHORED:BuildingSpec[]=[
 {x:295,w:64,h:82,hp:60,value:70,kind:'medium',label:'DELI',color:'#577b84'},
 {x:405,w:92,h:118,hp:90,value:100,kind:'medium',label:'MARKET',color:'#b36d57'},
 {x:570,w:126,h:220,hp:150,value:180,kind:'large',label:'',color:'#62708b'},
 {x:760,w:32,h:42,hp:20,value:20,kind:'tiny',label:'NEWS',color:'#ca9a50'},
 {x:855,w:102,h:146,hp:100,value:120,kind:'medium',label:'ARCADE',color:'#846a89'},
 {x:1090,w:82,h:106,hp:90,value:100,kind:'medium',label:'DINER',color:'#b67660'},
 {x:1270,w:136,h:254,hp:180,value:210,kind:'large',label:'',color:'#657d8b'},
 {x:1470,w:80,h:130,hp:90,value:100,kind:'medium',label:'RECORDS',color:'#a28166'},
 {x:1635,w:32,h:46,hp:20,value:20,kind:'tiny',label:'',color:'#81a47e'},
 {x:1760,w:110,h:180,hp:120,value:140,kind:'medium',label:'HOTEL',color:'#8b7688'},
 {x:1980,w:130,h:236,hp:165,value:190,kind:'large',label:'',color:'#687788'},
 {x:2200,w:90,h:120,hp:90,value:100,kind:'medium',label:'BODEGA',color:'#b77b5c'},
 {x:2410,w:104,h:166,hp:110,value:130,kind:'medium',label:'CINEMA',color:'#708b8c'},
 {x:2620,w:142,h:266,hp:180,value:210,kind:'large',label:'',color:'#687389'},
 {x:2870,w:34,h:44,hp:20,value:20,kind:'tiny',label:'NEWS',color:'#c79855'},
 {x:2980,w:96,h:140,hp:100,value:120,kind:'medium',label:'CAFE',color:'#9c7965'},
 {x:3210,w:122,h:210,hp:150,value:180,kind:'large',label:'',color:'#6b8392'},
 {x:3460,w:100,h:122,hp:90,value:100,kind:'medium',label:'SHOP',color:'#b2826f'},
];

import {OPERA,CONFIG,BUILDING_PRESETS,MAINS,SF,GAS,BRIDGE,GATE,EMPIRE,EIFFEL,CONEY,NYC2,NYC5,BULL,MEX1,MEX2,MEX3,LEAN,FLAG,TARP,ANGEL,STONE,AZTECA,XOCHI,PAR1,PAR2,PAR3,PAR4,DRAIN,HANGER,BOXES,PORTAL,BUNS,ELEVATED,TYO1,TYO2} from './config.ts';
import {shapeParts} from './hitbox.ts';
import {VEHICLE_SPECS} from './vehicles.ts';
import {profileFrom,profileY} from './terrain.ts';
// Each city's look (phase 4): `mood` is its sky and light (lights 0 = broad day .. 1 = night: lit windows, neon), `style` picks the
// facade drawing, `material` how its buildings break, `taxi`/`cars` its street colours, `ink` the HUD text colour over its sky.
export type Mood={top:string,bottom:string,far:string,mid:string,near:string,win:string,lights:number,sun:string,rain?:boolean,smog?:boolean};
export type CityStyle='nyc'|'mex'|'par'|'hkg'|'tyo'|'syd';
// A city is a place; a kaiju is optional. `kaiju`: the playable kaiju a campaign plays there (absent = the run's chosen kaiju carries
// on, today's rule for the five original cities). `boss`: the final boss of its last level. `difficulty`: the military/rival scaling
// step (src/military.ts, src/rival.ts), kept per city so adding a city never shifts another city's tuning.
export type City={id:string,name:string,code:string,kaiju?:string,boss:string,difficulty:number,sky:string,haze:string,colors:string[],signs:string[],mood:Mood,style:CityStyle,
 material:{debris:string[],slab:number,glass?:boolean,frame?:boolean},taxi:string,cars:string[],ink:string};
export const CITIES:City[]=[
 // San Francisco (redesign phase 1): placeholder levels drawn with the existing NYC facades under a fog-grey sky.
 {id:'sfo',name:'San Francisco',code:'SFO',kaiju:'Mogurodon',boss:'Kaiban',difficulty:0,sky:'#a9b7bd',haze:'#d9dcd2',colors:['#c9a9a6','#9fb8ad','#e3d3a8','#a7b4c9','#d8b48f'],signs:['CAFE','HOTEL','MARKET','DINER'],
  mood:{top:'#9fb1ba',bottom:'#e4e2d6',far:'#aab4b8',mid:'#8e9a9f',near:'#66757b',win:'#f0d79a',lights:.2,sun:'#fff2d0'},style:'nyc',
  material:{debris:['#c9a9a6','#9c7f74','#d8d0bc'],slab:1},taxi:'#e0b43a',cars:['#3c4a5c','#9aa3aa','#8a3a32','#2f4a5a','#c8c2b0'],ink:'#2f4047'},
 // New York (NYC rework): Kaiban plays here, the final boss is Tlézcatl (the next city's kaiju).
 {id:'nyc',name:'New York',code:'NYC',kaiju:'Kaiban',boss:'Tlézcatl',difficulty:0,sky:'#95b0b2',haze:'#c8cbb5',colors:['#8a4e3e','#b36d57','#62708b','#7a5546','#a0634c'],signs:['DELI','MARKET','ARCADE','BODEGA'],
  mood:{top:'#86aac2',bottom:'#e8d5a9',far:'#9aa9ab',mid:'#7b8d8f',near:'#566a6e',win:'#e9cf86',lights:.15,sun:'#ffe4a6'},style:'nyc',
  material:{debris:['#8a4e3e','#6f3a2e','#b9a58c'],slab:1},taxi:'#f2c230',cars:['#3c4a5c','#8e9aa3','#7d2f2f','#2e3d36','#b7b2a6'],ink:'#2f4740'},
 // Mexico City (MEX rework): Tlézcatl plays here, the final boss is Belial (the next city's kaiju).
 {id:'mex',name:'Mexico City',code:'MEX',kaiju:'Tlézcatl',boss:'Belial',difficulty:1,sky:'#d3a476',haze:'#f0c98a',colors:['#d9846a','#e7c07a','#8fb39a','#c9879c','#e2d6b8'],signs:['MERCADO','CAFE','HOTEL','TIENDA'],
  mood:{top:'#b7845e',bottom:'#f4c886',far:'#b48d78',mid:'#94735f',near:'#6f5a4d',win:'#ffd89a',lights:.45,sun:'#ffb35c',smog:true},style:'mex',
  material:{debris:['#e2d6b8','#d9846a','#c9b79c'],slab:.9},taxi:'#e8789f',cars:['#c25b3c','#6d8f5f','#d8c27a','#4f6f8f','#e4dccb'],ink:'#4a2f22'},
 // Paris (PAR rework): Belial plays here, the final boss is Myrmex (the next city's kaiju).
 {id:'par',name:'Paris',code:'PAR',kaiju:'Belial',boss:'Myrmex',difficulty:2,sky:'#a5bbca',haze:'#d7d6c0',colors:['#d8ccae','#cfc2a3','#e0d6bd','#c8bc9e'],signs:['CAFE','CINEMA','HOTEL','LIBRAIRIE'],
  mood:{top:'#9fb0bd',bottom:'#dcdbcf',far:'#a3acb2',mid:'#8b969c',near:'#6e7a80',win:'#efd9a0',lights:.25,sun:'#f4efe0'},style:'par',
  material:{debris:['#d8ccae','#bfb293','#e6dcc4'],slab:1.45},taxi:'#2b2f33',cars:['#7a8c99','#b9473b','#d6cdb5','#4b5d4f','#9aa0a6'],ink:'#33404a'},
 // HKG rework: Sargathoth plays here, the final boss is Atomotitan (the next city's kaiju).
 {id:'hkg',name:'Hong Kong',code:'HKG',kaiju:'Sargathoth',boss:'Atomotitan',difficulty:3,sky:'#1c2740',haze:'#3b3f63',colors:['#c9c3b4','#a9b8b9','#d3b8a8','#9fb3a8'],signs:['MARKET','HOTEL','ARCADE','CAFE'],
  mood:{top:'#0e1628',bottom:'#3a3460',far:'#1f2a44',mid:'#18223a',near:'#141c30',win:'#ffd36e',lights:1,sun:'#f2ecd6'},style:'hkg',
  material:{debris:['#bfe3f0','#c9c3b4','#8fb6c6'],slab:.8,glass:true},taxi:'#c2312b',cars:['#d8d8d8','#2b3440','#6b7f99','#a0332e','#e2c46a'],ink:'#dfe7f2'},
 // TYO rework: Atomotitan plays here, the final boss is MechaKaiban (the military's machine, not a roster kaiju: beating him unlocks nobody).
 // Rain is per level now (BlockDef `rain`), so the city mood is dry; tyo-classic keeps the old rainy mood.
 {id:'tyo',name:'Tokyo',code:'TYO',kaiju:'Atomotitan',boss:'MechaKaiban',difficulty:4,sky:'#1c212d',haze:'#3a3550',colors:['#4d5a6e','#5d6a7a','#3f4b5c','#6c7480'],signs:['ARCADE','CAFE','HOTEL','MARKET'],
  mood:{top:'#141924',bottom:'#3b3451',far:'#232a39',mid:'#1c2230',near:'#151a26',win:'#9fe6ff',lights:1,sun:'#e8eef6'},style:'tyo',
  material:{debris:['#9aa3ad','#5d6a7a','#bfe3f0'],slab:1,frame:true},taxi:'#2c3e6b',cars:['#e8e8e6','#b8bcc0','#33373d','#5f7f9c','#c9b28a'],ink:'#dfe7f2'},
 // The old New York blocks, off the route: a test fixture city (tests boot it through kaijuTest.gotoCity). Not in CAMPAIGN, so it
 // never reaches Free Play, the campaign map, records or progress.
 {id:'nyc-classic',name:'New York (classic)',code:'NYC',boss:'Kaiban',difficulty:0,sky:'#95b0b2',haze:'#c8cbb5',colors:['#8a4e3e','#b36d57','#62708b','#7a5546','#a0634c'],signs:['DELI','MARKET','ARCADE','BODEGA'],
  mood:{top:'#86aac2',bottom:'#e8d5a9',far:'#9aa9ab',mid:'#7b8d8f',near:'#566a6e',win:'#e9cf86',lights:.15,sun:'#ffe4a6'},style:'nyc',
  material:{debris:['#8a4e3e','#6f3a2e','#b9a58c'],slab:1},taxi:'#f2c230',cars:['#3c4a5c','#8e9aa3','#7d2f2f','#2e3d36','#b7b2a6'],ink:'#2f4740'},
 // Sydney (route shuffle card 2; on the route after Paris since card 3). Appended after nyc-classic so no city index moved.
 // Bright, hard harbour daylight: sandstone low-rise and pale-glass CBD towers. SYD rework: Myrmex plays here, the final boss is Sargathoth (the next city's kaiju).
 {id:'syd',name:'Sydney',code:'SYD',kaiju:'Myrmex',boss:'Sargathoth',difficulty:2.5,sky:'#7fb6dc',haze:'#d6e6ea',colors:['#d9b98a','#cfa877','#b8cdd6','#c9d8dc','#e2c99c'],signs:['CAFE','PUB','SURF','BOTTLE-O'],
  mood:{top:'#4f97d0',bottom:'#cfe7ef',far:'#8fb3c4',mid:'#6f93a3',near:'#4f6f7c',win:'#fff1c4',lights:.15,sun:'#fffbe6'},style:'syd',
  material:{debris:['#d9b98a','#b8cdd6','#e8dcc0'],slab:1,glass:true},taxi:'#f2c230',cars:['#f3f3ef','#2d5f8a','#b8bcc0','#c0392b','#2e3d36'],ink:'#1f3340'},
 // The old Mexico City districts, off the route: a test fixture city (tests boot it through kaijuTest.gotoCity). Not in CAMPAIGN, so it
 // never reaches Free Play, the campaign map, records or progress. Appended after syd so no city index moved.
 {id:'mex-classic',name:'Mexico City (classic)',code:'MEX',boss:'Tlézcatl',difficulty:1,sky:'#d3a476',haze:'#f0c98a',colors:['#d9846a','#e7c07a','#8fb39a','#c9879c','#e2d6b8'],signs:['MERCADO','CAFE','HOTEL','TIENDA'],
  mood:{top:'#b7845e',bottom:'#f4c886',far:'#b48d78',mid:'#94735f',near:'#6f5a4d',win:'#ffd89a',lights:.45,sun:'#ffb35c',smog:true},style:'mex',
  material:{debris:['#e2d6b8','#d9846a','#c9b79c'],slab:.9},taxi:'#e8789f',cars:['#c25b3c','#6d8f5f','#d8c27a','#4f6f8f','#e4dccb'],ink:'#4a2f22'},
 // The old Paris districts, off the route: a test fixture city (tests boot it through kaijuTest.gotoCity). Not in CAMPAIGN, so it
 // never reaches Free Play, the campaign map, records or progress. Appended after mex-classic so no city index moved.
 {id:'par-classic',name:'Paris (classic)',code:'PAR',boss:'Belial',difficulty:2,sky:'#a5bbca',haze:'#d7d6c0',colors:['#d8ccae','#cfc2a3','#e0d6bd','#c8bc9e'],signs:['CAFE','CINEMA','HOTEL','LIBRAIRIE'],
  mood:{top:'#9fb0bd',bottom:'#dcdbcf',far:'#a3acb2',mid:'#8b969c',near:'#6e7a80',win:'#efd9a0',lights:.25,sun:'#f4efe0'},style:'par',
  material:{debris:['#d8ccae','#bfb293','#e6dcc4'],slab:1.45},taxi:'#2b2f33',cars:['#7a8c99','#b9473b','#d6cdb5','#4b5d4f','#9aa0a6'],ink:'#33404a'},
 // The old Sydney districts, off the route: a test fixture city (tests boot it through kaijuTest.gotoCity). Not in CAMPAIGN, so it
 // never reaches Free Play, the campaign map, records or progress. Appended after par-classic so no city index moved.
 {id:'syd-classic',name:'Sydney (classic)',code:'SYD',boss:'Myrmex',difficulty:2.5,sky:'#7fb6dc',haze:'#d6e6ea',colors:['#d9b98a','#cfa877','#b8cdd6','#c9d8dc','#e2c99c'],signs:['CAFE','PUB','SURF','BOTTLE-O'],
  mood:{top:'#4f97d0',bottom:'#cfe7ef',far:'#8fb3c4',mid:'#6f93a3',near:'#4f6f7c',win:'#fff1c4',lights:.15,sun:'#fffbe6'},style:'syd',
  material:{debris:['#d9b98a','#b8cdd6','#e8dcc0'],slab:1,glass:true},taxi:'#f2c230',cars:['#f3f3ef','#2d5f8a','#b8bcc0','#c0392b','#2e3d36'],ink:'#1f3340'},

 // The old Hong Kong districts, off the route: a test fixture city (tests boot it through kaijuTest.gotoCity). Not in CAMPAIGN, so it
 // never reaches Free Play, the campaign map, records or progress. Appended after syd-classic so no city index moved.
 {id:'hkg-classic',name:'Hong Kong (classic)',code:'HKG',boss:'Sargathoth',difficulty:3,sky:'#1c2740',haze:'#3b3f63',colors:['#c9c3b4','#a9b8b9','#d3b8a8','#9fb3a8'],signs:['MARKET','HOTEL','ARCADE','CAFE'],
  mood:{top:'#0e1628',bottom:'#3a3460',far:'#1f2a44',mid:'#18223a',near:'#141c30',win:'#ffd36e',lights:1,sun:'#f2ecd6'},style:'hkg',
  material:{debris:['#bfe3f0','#c9c3b4','#8fb6c6'],slab:.8,glass:true},taxi:'#c2312b',cars:['#d8d8d8','#2b3440','#6b7f99','#a0332e','#e2c46a'],ink:'#dfe7f2'},
 // The old Tokyo districts, off the route: a test fixture city (tests boot it through kaijuTest.gotoCity). Not in CAMPAIGN, so it
 // never reaches Free Play, the campaign map, records or progress. Appended after hkg-classic so no city index moved. Rain stays on its mood.
 {id:'tyo-classic',name:'Tokyo (classic)',code:'TYO',boss:'Atomotitan',difficulty:4,sky:'#1c212d',haze:'#3a3550',colors:['#4d5a6e','#5d6a7a','#3f4b5c','#6c7480'],signs:['ARCADE','CAFE','HOTEL','MARKET'],
  mood:{top:'#141924',bottom:'#3b3451',far:'#232a39',mid:'#1c2230',near:'#151a26',win:'#9fe6ff',lights:1,sun:'#e8eef6',rain:true},style:'tyo',
  material:{debris:['#9aa3ad','#5d6a7a','#bfe3f0'],slab:1,frame:true},taxi:'#2c3e6b',cars:['#e8e8e6','#b8bcc0','#33373d','#5f7f9c','#c9b28a'],ink:'#dfe7f2'},
];
// `start`: open layouts set a mid-map spawn x; the player can roam both ways and leave by either end once the quota is met.
// Blocks without it keep the classic west spawn and single eastern exit.
// `grids`: power grids as [from,to] x ranges; each is fed by the substation standing inside it. `poles`: power-pole x positions
// (street lamps standing on the same spot are left out). Both optional; blocks without them have no city systems.
// Growth (redesign): `startStage` is the stage a campaign enters the level at, `cap` the highest it can grow to there and `capLift`
// the cap after a mid-level lift (liftCap in src/combat.ts; a crystal will trigger it). Absent = today's rule: the stage carries
// over from the last block, Stage 1 to 3. `tier`: the military response tier (absent = the block's position, 1-5).
// `secret`: in the city's level list but off the campaign route (reached later by a secret exit).
// New York Act 1 (NYC rework card 2), opt-in: `vents` x of steam-vent manholes (src/config.ts STEAM): they puff now and then, and a slam or pound
// near one bursts it into a steam jet that scalds troops, launches cars and blinds helicopters (it never sets a building alight, unlike SF's gas
// mains). `bull` x of the Charging Bull, a heavy bronze prop (src/config.ts BULL: grabbable by a strong kaiju, thrown short and hard, immune to
// street damage, destructible only by deliberate force; the street round it is cleared into a plaza). Target art `fort` is Castle Clinton, `exchange` the NYSE command post. `spawn` x the kaiju starts at (like `start` but
// without making the level a there-and-back with a west exit): The Battery starts in the harbour, over a `bands` water span with a seabed `ground` profile.
export type BlockDef={name:string,screens:number,kind:'district'|'stronghold'|'boss',
 // Chunked buildings (docs/CHUNKED_BUILDINGS.md): the block's buildings are grids of cells held up by gravity instead of HP bars.
 // Opt-in while the rework lands; until the city cutover (card 9) only CHUNK_DRILL sets it.
 chunked?:boolean,
 startStage?:1|2|3,cap?:1|2|3,capLift?:2|3,tier?:number,secret?:boolean,buildings:BuildingSpec[],street:number[],cars:number[],start?:number,grids?:[number,number][],poles?:number[],ground?:[number,number][],water?:[number,number,number][],bridge?:{x0:number,x1:number,spans:number,rise?:number,more?:[number,number,number][]},subway?:[number,number][],elevated?:[number,number],bands?:boolean,tunnel?:'deep',boats?:number[],wind?:1|-1,
 target?:{x:number,label:string,art:'clock'|'command'|'pyramid'|'cutter'|'fort'|'exchange'|'arena'|'terminal'|'palace'|'campo'|'mairie'|'nave'|'invalides'|'signal'|'townhall'|'fleetbase'|'kidotai'|'tocho'|'ichigaya',scale?:number,launch?:boolean,iron?:boolean},pocket?:{x0:number,x1:number,hp:number},garage?:[number,number][],police?:boolean,air?:number[],swat?:number[],
 guard?:boolean,lanterns?:[number,number,number][],crystal?:number,streetcars?:number[],cablecars?:number[],trolleys?:number[],firetrucks?:number[],pier?:{x0:number,x1:number},
 // Phase 4 (SF Act 2), all opt-in. See the notes below.
 units?:[('police'|'patrol'|'soldier'|'helicopter'|'apc'|'tank'|'emplacement'|'artillery'),number,number?][],garrison?:[('police'|'patrol'|'soldier'|'helicopter'|'apc'|'tank'|'emplacement'|'artillery'),number][],cableLines?:[number,number][],tumble?:[number,number],
 exits?:{west?:string,east?:string},after?:string,fog?:{from:number,to:number,max:number},sealions?:number[],kaiban?:{x:number,wade:[number,number]},
 buses?:number[],elevatedLook?:'park'|'freeway',ramps?:[number,number][],coastguard?:number[],
 // Mexico City rework (card 1), opt-in: `sinking` makes the lake-bed ground soft on this level (src/game.ts sinkAround): a heavy landing sinks the
 // buildings round it and one sunk far enough gives way. Set on Templo Mayor and the five `mex-classic` blocks only.
 sinking?:true,
 // Paris rework (card 1), opt-in: `catacombs` puts the catacombs under every street on this level (src/game.ts): a slam caves the street in
 // anywhere, catacombDepth deep, drawn as an ossuary. Set on Montparnasse and the five `par-classic` blocks only (never on a boss arena: its pits stay ordinary).
 catacombs?:true,
 // Paris rework (card 2, src/config.ts HIVE), opt-in: the swarm. `swarm` 1 strays, 2 hives, 3 clouds (hives may burst on their own, the sky dims), 4 rising (the sky
 // darkens, strays double). Absent = none. `hives`: x of a hive on the roof of the building standing there; a hit bursts it into wild drones, acid dissolves it.
 // `hivesAuto`: each hive bursts on its own (HIVE.autoFirst/autoStagger, after a throb). `swarmOn:'target'`: a level at 3 goes to 4 when its stronghold target falls.
 swarm?:1|2|3|4,hives?:number[],hivesAuto?:true,swarmOn?:'target',
 // Sydney rework (card 2, src/config.ts BLOOM), opt-in: the bloom (Sargathoth's kelp fouling the harbour). `bloom` 1 fouling (green water, kelp on the band ends),
 // 2 snares, 3 ashore (the sky hazes green), 4 the tide (the water rises, spread doubles). Absent = none. `snares`: x of a neutral Kelp Snare laid at load (state 2 and up):
 // it catches the first troop, driving car, rival or kaiju to step in, once. `snaresAuto`: snares wash up on their own (BLOOM.autoEvery, up to BLOOM.cap).
 // `bloomOn:'target'`: a level at 3 goes to 4 when its stronghold target falls. Only the reworked Sydney levels set them.
 bloom?:1|2|3|4,snares?:number[],snaresAuto?:true,bloomOn?:'target',
 // Sydney Act 1 (card 3), all opt-in (src/config.ts WHARF, NEST, HANGER). `wharves` [x0, x1] world-x ferry wharves: timber decking at street height over the
 // water. The level builder lays them as the block's `bridge` spans (drawn as the pier); a slam or a heavy landing on a span drops it at once, WHARF.hp of damage
 // does too, and what was on it goes into the water (troops drown, vehicles sink). `nests` world-x bull-ant mounds at street level: a hit, a slam or something
 // heavy landing cracks one into a stream of ants that crawl at the nearest ground troop or civilian car (and at any kaiju but Myrmex). `hangers` world-x
 // hangers at the joints of the block's raised `bridge` deck (one at each end too): a span drops once both its hangers are broken; the girder arch over
 // them (end to end, never falls) is climbable from the pylons, and the level's `crystal`, if over the arch, sits on top of it. Target art `signal` is the
 // Fort Phillip signal station.
 wharves?:[number,number][],nests?:number[],hangers?:number[],
 // Sydney Act 2 (card 4), all opt-in (src/config.ts THERMAL, TRAM, BATS). `thermals` [x, w] world x: rising columns of hot air that lift a gliding Myrmex (a
 // hop for anyone else). `tram`: George Street's light rail, TRAM.count trams on `tramLine` [x0, x1] (default: the whole street less the ends) stopping at
 // TRAM.stops stops and letting soldiers out; derailed, one is a runaway. `bats` [x, w] world x: flying-fox colonies in the figs (a hit, a landing or a venom
 // cloud erupts one into a blinding cloud that drifts downwind; with a dusk `moodRamp`, each flies out once on its own). Target art `townhall` is Sydney Town Hall.
 thermals?:[number,number][],tram?:true,tramLine?:[number,number],bats?:[number,number][],
 // Sydney card 8 (Bondi; src/config.ts SURF): `surf` = sets of waves roll in from the level's water band and wash up the beach west of it (the rip is SURF.rip,
 // relative to the band's west end); `icebergs` = world x of the Icebergs pool's sea wall (a building there): broken, it sends one sheet of water east.
 surf?:true,icebergs?:number,
 // Sydney card 6 (src/config.ts SHELL): `gunfire` = a live destroyer calls marked strikes on the kaiju's spot.
 gunfire?:true,
 // Paris Act 1 (card 3), all opt-in. `drains`: storm-drain grates linked in pairs [x, x] (src/config.ts DRAIN): a kaiju in DRAIN.kaiju at Stage 1 or 2 standing on one presses S to
 // drop in, travels hidden and invulnerable under the street and comes up out of the partner grate in its own element; for anyone else a grate is just a grate. `cannons`: how many
 // CRS water-cannon trucks (military unit `cannon`, src/config.ts CANNON) join the police response; their jet pushes the kaiju and rinses corrosion off what it sprays, one stack per pass.
 // `bateaux`: [x, moored] bateaux-mouches on the water (floating boats, the trajinera code with the `bateau` look; rideable since card 4, see below). Target art `mairie` is the Hôtel de Ville.
 // `response`: the highest city-response stage the level reaches (1 evacuation, 2 martial law, 3 air strike; src/config.ts RESPONSE). Paris Act 1 is the Police nationale's:
 // it stops at 1, so destruction never bumps the tier or calls bombing runs on a Stage 1 kaiju (the QA bot died to both in Le Marais).
 drains?:[number,number][],cannons?:number,bateaux?:[number,0|1][],response?:number,
 // Paris Act 2 (card 4), all opt-in. `iron` on a building (BuildingSpec) or the target: iron and glass (src/config.ts IRON): corrosion builds IRON.corrode x faster, it gives way
 // earlier at full stacks (IRON.break of its HP) and takes IRON.blunt x damage from anything that isn't acid; drawn with girders and glass, it falls as a twisted frame.
 // `hiveBig`: an index into `hives`: that one is a huge nest on the roof of the building at its x (HIVE.big). `flypast:{every,size}`: every `every` s a formation of `size`
 // jets (the `jet` unit) strafes down the avenue from the east trailing tricolour smoke; a corroded jet comes down (src/config.ts FLYPAST). Bateaux-mouches on a level
 // with `bateaux` are rideable (XOCHI.rideStage, XOCHI.ride): a small enough kaiju standing on the deck is carried, and corrosion or a heavy hit sinks one. Target art `nave` is the Grand Palais.
 hiveBig?:number,flypast?:{every:number,size:number},
 // Paris Act 3 (card 6), all opt-in. `galleries` [x0, x1] world-x lines of catacomb gallery under the street (src/config.ts GALLERY; Montparnasse only): a heavy landing within
 // GALLERY.reach of one starts a cave-in that runs along it both ways to its ends, opening a catacomb pit and dropping every troop, vehicle and building it passes; each collapses once.
 // `comb` on a building (BuildingSpec): an infested building, packed with nest (comb shows through its windows); when it breaks it releases HIVE.comb.perScreen wild drones per screen of
 // its width from its whole footprint (Les Invalides). Target art `invalides` is the Hôtel des Invalides: the long classical front, the gilded dome, the Military Governor's command post.
 galleries?:[number,number][],
 // Paris secret level (card 8, Versailles), all opt-in. `mirrors` [x0, x1] world-x spans of mirrored wall (src/config.ts MIRROR; the Hall of Mirrors): a ranged shot (the Acid Vomit
 // stream, Debris Shotgun rocks, Venom Bombs, lava globs, the basic shot, the Flame Jet) that meets a solid building surface inside a live span reflects off it, angle in = angle out,
 // up to MIRROR.bounces times, instead of stopping; each reflection (and any hit on the building there) wears the span, and a shattered span stops reflecting. `fountains` [x0, x1]
 // world-x spray zones (src/config.ts FOUNTAIN): a basin (deco `bassin`, not trampled) in the middle; while it stands, its jets rinse corrosion off everything in the zone at the
 // water cannons' rate (CANNON.rinseStacks per CANNON.rinseTick, through the cannons' own rinse) and put out fires; break the basin and they stop. `garde`: the level's police and
 // soldiers are drawn as the mounted Garde Républicaine (horses, plumed helmets; art only). Building decos `gare`, `chateau`, `glaces`, `orangerie`, `bassin`; prop `topiary`.
 mirrors?:[number,number][],fountains?:[number,number][],garde?:true,
 // Mexico City rework (card 2), opt-in: `volcano` is Popocatépetl's state on this level (1 wisp, 2 plume, 3 ash, 4 erupting; absent = today's skyline, state 0;
 // src/game.ts, CONFIG VOLCANO). `volcanoOn:'target'` (a level that starts at 3) switches to 4 when its stronghold target dies, once. `ashLate:x` (state 2) starts ash
 // falling after the kaiju passes x. Only the Mexico City route levels set them; the other cities and `mex-classic` never do.
 volcano?:1|2|3|4,volcanoOn?:'target',ashLate?:number,
 // Phase 5 (SF Act 3), all opt-in. See the notes below.
 cracks?:number[],gas?:boolean,fireCap?:number,elevatedDecks?:2,approach?:number,deckApproach?:number,
 finale?:{x:number,wake:number,breaks:number[],perches?:{x0:number,x1:number,h:number}[],tower?:number,crack?:number,flood?:true,legs?:[number,number,number,number][][],tide?:true,holdfast?:true,feeders?:number[],bands?:number[],cannon?:true},warships?:['gunboat'|'destroyer',number][],deckUnits?:[('tank'|'soldier'|'apc'|'artillery'|'emplacement'),number][],
 // Phase 6 (Alcatraz), all opt-in. `exitAt`: the destruction a district needs before its exits open (default CONFIG.exitThreshold).
 // `secretId`: clearing this secret level in the campaign unlocks it in Free Play and adds its gallery entry (src/campaign.ts).
 // `lore`: one results-screen line. `hazmat`: this level's soldiers are drawn in hazmat suits (a reskin, nothing else changes).
 exitAt?:number,secretId?:string,lore?:string,hazmat?:boolean,
 // New York Act 1 (NYC rework card 2), all opt-in. See the notes below.
 vents?:number[],bull?:number,spawn?:number,
 // New York Act 2 (NYC rework card 3), all opt-in. See the notes below.
 night?:boolean,
 // TYO rework (card 1), opt-in: `rain` rains on this level whatever the city mood says (src/game.ts baseMood): fire grows and spreads at half rate, the ground is wet.
 rain?:true,concourse?:[number,number],zoo?:number[],carriages?:number[],
 // NYC fix card 4, opt-in. See the notes below.
 moodRamp?:[x:number,mood:Mood|'day'|'night'|'dusk'|'dawn'|'golden'|'predawn'][],
 // New York Act 3 (NYC rework card 5), all opt-in. See the notes below.
 ventsAuto?:boolean,yard?:{x0:number,x1:number,spans:number},balloons?:[number,number][],
 // New York secret level (NYC rework card 7), all opt-in. See the notes below.
 wheel?:number,coaster?:[number,number],
 // Mexico City Act 1 (MEX rework card 3), all opt-in. See the notes below.
 pole?:number,seeps?:number[],pit?:{x0:number,x1:number,floor:number,slabX:number,slabH:number,ramp:number,short:number},
 // Mexico City Act 2 (MEX rework card 4), all opt-in. See the notes below.
 banners?:[number,number,number][],domeSeep?:number,angel?:number,stone?:number,catrinas?:boolean,lakeGreen?:[number,number][],
 // Mexico City Act 3 (MEX rework card 6), all opt-in. See the notes below.
 seepsAuto?:boolean,rock?:[number,number][],sinkholes?:[number,number][],tren?:[number,number],
 // Mexico City secret level (MEX rework card 8, Xochimilco), all opt-in. `current:[band, speed]`: the water span `band` (an index into `water`) carries a current, px/s signed (+ east): anything
 // floating on that span drifts with it (trajineras, and wrecks and debris that land in it, which float for XOCHI.floatLife s instead of sinking at once); powered boats ignore it, and so does every other span.
 // `soft`: world-x ranges of chinampa ground (ankle-deep: wading speed, no running). `trajineras`: [x, variant, moored] floating boats (variant art only; moored ones stay at the dock until disturbed).
 // `axolotls`: x spots on the canal bed that bolt from the kaiju. `dolls`: a world-x range where dolls hang from the ahuejotes (art only). `ashWater`: grey ash floats on the water (art only).
 current?:[number,number],soft?:[number,number][],trajineras?:[number,'plain'|'food'|'mariachi',0|1][],axolotls?:number[],dolls?:[number,number],ashWater?:boolean,
 // Water gates (HKG card 2b), opt-in; numbers in EBB / BOOM (src/config.ts). `ebb`: [x0, x1, dir] world-x stretches of deep water with an ebb current
 // (dir -1 west, 1 east) a swimmer can't beat. `booms`: [x, kind] barriers across the water that only a Heavy from a wading kaiju breaks.
 ebb?:[number,number,-1|1][],booms?:[number,'fence'|'boom'][],
 // HK card 4 (src/config.ts BLACKOUT): the blackout state 0-4, and `lightsOut` switches a stronghold to 4 when its target falls.
 blackout?:0|1|2|3|4,lightsOut?:boolean,
 // TYO card 2 (src/config.ts PROJECT, WALKER, LOCK): the project state 0-4, and `launch` switches a stronghold from 3 to 4 when its target falls.
 mecha?:0|1|2|3|4,launch?:boolean,
 // TYO card 3 (src/config.ts RESONANCE): the quake-proof towers keep a resonance meter; full, the dampers fail.
 resonance?:boolean,
 // TYO card 4 (src/config.ts TYO1): Odaiba's flood gates (the gates' x, each a building with deco 'floodgate'); Shimbashi's railway arches [x0, x1] (each a building with deco 'arch').
 floodgates?:number[],arches?:[number,number][],
 // TYO card 5 (src/config.ts TYO2): Shibuya's scramble crossing (centre and width, world px); the Shinkansen line's bullet train on the elevated line.
 scramble?:{x:number,w:number},shinkansen?:boolean,
 // TYO card 7 (src/config.ts TYO3): Asakusa's Skytree is climbable and its deck a firing platform (the landmark labelled SKYTREE); Ichigaya's floodway [x0, x1] under the road.
 mast?:boolean,floodway?:[number,number],fireworks?:number[],
 // HK card 5 (src/config.ts JUNK, NEON): rafts of moored junks [x0, x1], neon signs over the street [x, height above it].
 junks?:[number,number][],neon?:[number,number][],
 // HK card 6 (src/config.ts PORTAL, FERRY): the Cross-Harbour Tunnel's portal (reinforcements), Star Ferries afloat.
 harbourTunnel?:number,ferries?:number[],
 // HK card 8 (src/config.ts ESCALATOR, STRAY): `escalator` [x0, x1, dir] world x, the walkway runs x0..x1 and carries toward dir (+1 east, -1 west), its drive housing at the
 // end it carries toward; `stray` the x where Atomotitan stands out in the harbour (his beams come from there).
 escalator?:[number,number,number],stray?:number,
 // HK card 10 (src/config.ts BUNS, PIU_SIK): `buns` the world x of each bun tower (the level adds the buildings, deco `buns`); `parade` [x0, x1] the
 // world-x route the piu sik floats roll along, from x0 to x1.
 buns?:number[],parade?:[number,number]};
// Mexico City Act 3 (MEX rework card 6), opt-in. `seepsAuto`: the level's `seeps` burst on their own every ACID.auto.every s after a warning, no slam needed, one after another in the order of the list (the counterpart
// of `ventsAuto`). `rock` [x0,x1] ranges of volcanic ground (src/config.ts ROCK): Tlézcatl's lava pools on it last longer and spread wider; drawn as dark broken rock. `sinkholes` [x0,x1] marked
// stretches of street (drawn cracked) that cave into a pit under a heavy landing and take what stands on them (src/config.ts SINKHOLE); never traps the kaiju. `tren` [x0,x1] the Tren Ligero's surface
// line: light-rail trains run beside the road (src/config.ts MEX3.tren), attacked like the subway's and grabbable at Stage 3 with no pit needed. Target art `command` is the Calzada's field HQ.
// Mexico City Act 2 (MEX rework card 4), opt-in. `banners` [x0,x1,height]: papel picado strung across the street between two buildings (src/config.ts PICADO): fire touching a string burns it,
// and the building at its far end catches. `domeSeep`: the index in `seeps` of the seep beside Bellas Artes whose first burst drops the dome (src/config.ts MEX2.dome). `angel`: x of El Ángel's
// column (ANGEL). `stone`: x of the Sun Stone, vehicle kind `stone` (STONE). `catrinas`: the street crowds are drawn in catrina makeup. `lakeGreen`: x ranges of the lake drawn green by the storm drains (art only).
// Target art `campo` is Campo Marte (MEX2.campo). A building's deco `mfloat` is a Día de Muertos parade float (a BARRIER reskinned); `fountain` and `museo` are Alameda's and Chapultepec's art.
// Mexico City Act 1 (MEX rework card 3), opt-in. A building's `lean` (degrees, signed, + leans east; src/config.ts LEAN) draws it tilted about its base corner and
// sets the side it topples to when it is destroyed; on a `sinking` level each sink step adds lean and a building past LEAN.topple gives way. Templo Mayor starts in
// a pit (an authored `ground` dip with a steep west wall and, at its east end, a stone platform with a rubble ramp up to its foot: climb its face or hop from the ramp, src/config.ts MEX1). `pole` x of the Zócalo's flagpole (src/config.ts FLAG): a
// heavy grabbable prop of vehicle kind `pole`, never loose, swung as a long-reach club and thrown like a spear; its plinth is cleared of street clutter. Target art `palace`
// is the Palacio Nacional: a long, low arcaded facade with the police command post in its courtyard. A building's `tarp` is a run id: stalls sharing an id are joined by a
// canopy and fire runs along it TARP.spread x faster (src/config.ts TARP). `seeps` x of storm drains that leak acid (src/config.ts ACID): a slam or pound near one bursts it
// into a spray that burns troops, wrecks cars and eats a building's base; never fire. `pit` the excavation's x0/x1, floor depth, platform (x of its west face, height) and rubble ramp (world units, for
// drawing the stone ruins and for the climb-out trigger that makes Popocatépetl puff; the dip itself is in `ground`).
// New York secret level (NYC rework card 7, Coney Island), opt-in: `wheel` x of the Ferris wheel's centre (src/config.ts CONEY): a huge round body standing on its
// base, a `deco:'wheelbase'` building; when the base is broken the wheel comes off and rolls (src/rolling.ts), speeding up on any slope, bowling through the buildings it
// flattens and wrecking against the first it cannot. `coaster` [x0, x1] the roller coaster's run: a raised wooden track of `deco:'track'` buildings (each a stack of
// hit parts: posts, a cross-brace, the deck you can climb) with a train shuttling along it like a cable car; a train with no deck under it (a section broken) derails and
// runs away. Building decos `wheelbase`, `track` and `lifeguard` are drawings of this level.
// New York Act 3 (NYC rework card 5), opt-in: `ventsAuto` makes the level's `vents` geysers (src/config.ts STEAM.geyser): they burst on their own,
// no slam needed, much bigger than the Act 1 vents. `yard` {x0, x1, spans}: Hudson Yards' rail-yard deck, world x, `spans` equal deck spans at street
// level over a live rail yard. The level builder also sets the matching `bridge` (the spans) and `subway` + `tunnel:'deep'` (the yard's line: trains run
// under the deck); breaking a span opens a pit down to the yard floor and whatever stands on it goes down too (src/config.ts NYC3). `balloons`
// [x, altitude] parade balloons (src/config.ts PARADE): x of the tether on the street, altitude the balloon's centre above the street, both world
// units. Target art `arena` is Madison Square Garden: a drum with the Army field HQ at its foot. Building deco `float` is a parade float.
// NYC fix card 4, opt-in: `moodRamp` [x, mood][] gives the level a light that changes along it: mood stops by world x (ascending). The game blends the stops at the
// camera's centre (colours and `lights` lerp, `rain`/`smog` come from the nearer stop), so the sky, stars, sun and moon, windows, fire glow and billboard halos all move
// continuously. A name is the city's day mood ('day'), NYC2.night ('night'), or NYC2.dusk/dawn/golden/predawn; a Mood object is used as given. Without it a level keeps its
// hard mood (`night` or the city's). SoHo, Times Square and Grand Central are the only levels that set it.
// NYC fix card 5, opt-in and art/props only: the New York route levels (`cityLevel('nyc', ...)`, option `clutter:true`) add walk-through street clutter (src/config.ts NYC5: sidewalk
// sheds, subway entrances, cabs, vendor carts and newsstands, all `tiny` props in street gaps, so none blocks the street and each smashes or lifts like a newsstand). The `y` and `u`
// presets are the chunky NYC towers that replace the needles `x` and `n` there (height at most 4.5x width; named landmarks are exempt; tests/nyc-density.test.ts). The back row of
// buildings, the far skyline and the busier facades are drawn by src/game.ts for the levels named in `NYC_DISTRICT`, keyed by name: no field, no hitbox.
// New York Act 2 (NYC rework card 3), opt-in: `night` repaints the level with the night mood (src/config.ts NYC2.night) wherever the game reads
// the city's mood; on a level with power grids a destroyed substation then blacks out that grid's windows and billboards. A building's `board`
// is a facade billboard (a big neon screen), the roof fixture `billboard` a rooftop one, and the roof fixture `ball` is One Times Square's ball (once dropped it can be carried, thrown and shattered: src/config.ts NYC2):
// break it and it drops and rolls down the street. Target art `terminal` is Grand Central Terminal (a wide stone facade, a clock, the statue
// group). `concourse` [x0, x1]: the Main Concourse under a roof building (deco `concourse`): break the roof and the street under it
// opens into a pit full of commuters and police. A single-deck `elevatedLook: 'freeway'` is the Park Avenue Viaduct, and `deckUnits` troops stand
// on any elevated deck. `zoo`: Central Park Zoo animals at x that bolt from the kaiju (the sea-lion logic). `carriages`: horse-drawn
// carriages at x that bolt once the kaiju nears (the runaway rolling physics).
// Phase 3 (SF Act 1), all opt-in, x in world units like `start`. `target`: a stronghold's objective at x as a clock tower or command post
// (default: the central crystal). `pocket`: a sealed tunnel pocket you start in; its roof box (hp) is a ceiling until broken. `garage`: x ranges
// over an underground garage: a slam caves it into a pit of parked cars. `police`: helicopters and soldiers here are drawn as police / SWAT.
// `air` / `swat`: police helicopters and SWAT teams stationed at these x. `guard`: National Guard roll in at the exit once it opens.
// `lanterns`: lantern strings [x0, x1] across the street (a fire fuse). `crystal`: x of the crystal formation (shatter = lift the cap).
// `streetcars` / `cablecars` / `trolleys` / `firetrucks`: grabbable vehicles stationed at these x (trolleys are buses under wires).
// `pier`: the pier deck's x range (it is the block's `bridge` over shallow water).
// `bands`: the water follows the depth bands (src/water.ts: shallows, wading, over your head, drowning); without it water is the old
// flat wade. `tunnel: 'deep'`: subway pits are RIVER.deepPitDepth deep (San Francisco). `boats`: police boats stationed on the water at
// these x positions. All opt-in, for the San Francisco campaign; no existing city sets them.
// Phase 4 (SF Act 2). `units`: extra stationed units at x, with an altitude (px above the street) for aircraft (join as the camera nears, like `air`/`swat`); `garrison`: replaces a stronghold's
// default garrison near its target (type, offset from the target). `cableLines`: street stretches [x0, x1] with a cable car shuttling on
// each (src/rolling.ts); the level's powerhouse (role 'powerhouse') sets them all loose when destroyed. `tumble`: x range where parked
// cars are let go downhill when the camera nears (Lombard Street). `ramps`: the ramp stretches of a terraced hill (for placing lines).
// `exits`: a there-and-back level's two exits, each naming the level (by name) it leads to; `after`: where a secret level rejoins the route.
// `fog`: fog overlay {from, to, max} (src/fog.ts).
// `sealions`: Pier 39 sea lions at x. `kaiban`: Kaiban's silhouette wading in the bay at x over a wade range. `buses`: bus terminal buses under
// an `elevatedLook: 'park'` roof (the elevated system drawn as a roof park, no trains). `coastguard`: Coast Guard boats on the water at x.
// `runaway`: x of cable cars (listed in `cablecars`) that come loose rolling when the camera nears (Jefferson Street).
// Phase 5 (SF Act 3). `cracks`: x of the fault cracks (src/config.ts CRACK): a slam, pound or Ultimate near one sets off a district quake;
// the last is the Big One. `gas`: the level's hydrants are gas mains (a burst is a fire geyser). `fireCap`: how many buildings may burn at
// once (default FIRE.cap). `elevatedDecks: 2` with `elevatedLook: 'freeway'`: the elevated line is a double-deck freeway that pancakes on the Big One.
// `bridge.rise`: how far above the street (and the water) the decks stand; `bridge.more`: further [x0, x1, spans] decks at the same height.
// `finale`: a boss level's Kaiban finale (src/config.ts GATE): `x` where it waits, `wake` the x that wakes it, `breaks` the health fractions at which the deck gives way.
// Opt-in climbing finale (NYC rework card 6, src/config.ts EMPIRE): `perches` the setback ledges up a tower, bottom first ([x0,x1] the standable x range, `h` the surface height
// above the street); `tower` the x of the tower building (its west edge) whose setbacks give way at each break; `crack` the x the street splits at on the wake.
// Opt-in feeder finale (HKG rework card 9, src/config.ts FEEDER; Central only): `feeders` the world x of each phase's feeder tower, one per break in order (the building
// standing there); each break needs his health at its fraction AND that feeder torn down, either order. `bands` the grid index that goes dark at each break (the
// last phase is lights out: every grid). He waits under the harbour at `x` and comes up at `wake`; at 0 health he wades back out (retreats).
// Opt-in tide finale (SYD rework card 7, src/config.ts OPERA; the Opera House only): `tide` raises the level's one water band a step (OPERA.tide) at each break,
// seawater that never hurts the kaiju; `holdfast` makes the first OPERA.tears breaks also need a holdfast torn since the last break (src/game.ts tickTideFinale).
// Opt-in corrodable finale (PAR rework card 7, src/config.ts EIFFEL; Tour Eiffel only): `legs` the tower's sections, one per break in order, each a list of boxes
// [x0, x1, h0, h1] (world x, heights above the street) that make it up. Each section has its own wear meter (acid wears it, other hits chip it); a break needs both the
// rival's health at or under its fraction (`breaks`) and its section corroded through. With `legs`, `perches` are the platforms (bottom first) and the rival starts on the
// first one, `crack` is unused.
// `warships`: gunboats and destroyers stationed on the water (under a deck too). `deckUnits`: ground units that stand on an upper deck
// (building spec `upperDeck`). A target `launch`: the carrier launches jets. See src/config.ts BRIDGE.
// `approach`: the length of the ramp at each end of an elevated deck (SF: the roof park and the freeway), climbing from the street to the deck
// and walkable; `deckApproach`: the same for an upper bridge deck, a ramp climbing to it from the west. World units.
// `elevated`: an elevated railway over [x0, x1] (Tokyo); world units.
// `wind`: Sydney's southerly buster blows this way along x (+1 east, -1 west) on the level; read only in the 'syd' style (TWISTS). Absent means no wind (the five syd-classic blocks set it; the reworked Sydney levels set it where their act card says).
// `water`: river spans [from, to, surfaceY]; `bridge`: a deck at street level over [x0, x1] in `spans` breakable spans; `subway`: x ranges
// with a subway line under the street (slams cave it in). All world units.
// `ground`: the street profile as world [x, y] points (src/terrain.ts); absent = flat.
// Third entry element: a landmark's name (key 'L'), 'cache', or a rooftop fixture ('radar' / 'tank').
// Façade decoration tags (the third entry element): drawn by drawDeco in src/game.ts.
const DECOS=new Set(['boxes','shed','brick','fireworks','store','hotel','post','carousel','factory','sub','freighter','crabshack','wall','tallship','powerhouse','vault','float','rink','bethesda','gapstow','subentry','concourse','zoopen']);
type Entry=[number,keyof typeof BUILDING_PRESETS]|[number,keyof typeof BUILDING_PRESETS,string];
const LANDMARK_COLORS=['#c3b48d','#b7a37c','#a9a9a0'];
// Named NYC landmarks: authored tier silhouettes on the 190-wide 'L' footprint, drawn tier by tier from these parts, authored scale, bottom tier first. Every tier is a roof you can stand on
// and a wall you can climb; a spire can be hit but not stood on. The highest part sets the landmark's height.
// Ledges narrower than about a third of the body are too small to stand on, so the climb carries on up the next tier.
const LANDMARK_SHAPES:Record<string,Part[]>={
 'WOOLWORTH':[{x:0,w:190,top:340},{x:40,w:110,top:480},{x:62,w:66,top:540},{x:92,w:6,top:590,spire:true}],
 'STOCK EXCHANGE':[{x:0,w:190,top:300},{x:12,w:166,top:330},{x:50,w:90,top:360}],
 'RADIO CITY':[{x:0,w:190,top:210},{x:70,w:110,top:500},{x:90,w:70,top:540}],
 'EMPIRE STATE':[{x:0,w:190,top:150},{x:20,w:150,top:400},{x:45,w:100,top:490},{x:70,w:50,top:530},{x:85,w:20,top:565},{x:93,w:4,top:620,spire:true}],
 'CHRYSLER':[{x:0,w:190,top:300},{x:30,w:130,top:430},{x:55,w:80,top:500},{x:70,w:50,top:530},{x:82,w:26,top:555},{x:93,w:4,top:610,spire:true}],
 'UN HQ':[{x:0,w:190,top:70},{x:55,w:80,top:540}],
 // Raised on a central column: Stages 1 and 2 can walk under the cantilevered body; Stage 3 is too tall.
 'CITICORP':[{x:80,w:30,top:120},{x:0,w:190,top:520,base:120},{x:95,w:95,top:570,base:520}],
 'MET LIFE':[{x:0,w:190,top:470},{x:10,w:170,top:500}],
 // Low market halls with a ship's mast at the pier end.
 'SEAPORT':[{x:0,w:190,top:200},{x:0,w:120,top:260},{x:20,w:70,top:300},{x:170,w:4,top:380,spire:true}],
};
export function landmarkShape(label:string):Part[]|undefined{return LANDMARK_SHAPES[label];}
// Every coordinate below is authored data at the original scale. Runtime expands the presets and multiplies positions and sizes
// by CONFIG.cityScale. A building's width is scaled through its right edge, so wall-to-wall rows stay flush after rounding.
const sc=(n:number)=>Math.round(n*CONFIG.cityScale);
// Parts scale the same way, through their own right edges, so tiers that line up in the authored data still line up.
function scaled<T extends {x:number,w:number,h:number,parts?:Part[]}>(b:T):T{const x=sc(b.x);
 return {...b,x,w:sc(b.x+b.w)-x,h:sc(b.h),...(b.parts?{parts:b.parts.map(p=>({...p,x:sc(b.x+p.x)-x,w:sc(b.x+p.x+p.w)-sc(b.x+p.x),top:sc(p.top),...(p.base?{base:sc(p.base)}:{})}))}:{})};}
export const NEW_YORK_BLOCK_ONE:BuildingSpec[]=NEW_YORK_BLOCK_ONE_AUTHORED.map(scaled);
function district(city:string,name:string,screens:number,entries:Entry[],street:number[],cars:number[],kind:BlockDef['kind']='district',start?:number):BlockDef{
 const theme=cityById(city);let landmarks=0;const built=entries.map(([x,key,tag],i)=>{
  // Landmarks: a named NYC tower uses its authored tiers; every other landmark gets parts matching its drawn shape.
  if(key==='L'){const [label,shape]=(tag??'').split('|'),color=LANDMARK_COLORS[landmarks++%LANDMARK_COLORS.length],tiers=shape?undefined:landmarkShape(label);
   if(tiers)return scaled({...BUILDING_PRESETS[key],x,h:Math.max(...tiers.map(p=>p.top)),parts:tiers,label,color,landmark:true});
   const b=scaled({...BUILDING_PRESETS[key],x,label,color,landmark:true,...(shape?{shape}:{})});return {...b,shape:shape||'tower',parts:shapeParts(shape||'tower',theme.style,b.w,b.h)};}
  // 'D': a munitions depot (MECHA in src/config.ts): reloads MechaKaiban, cooks off for anyone else. No level places one yet.
  if(key==='D')return scaled({...BUILDING_PRESETS[key],x,label:'MUNITIONS',color:'#6b7559',role:'munitions'});
  if(key==='S'||key==='F'||key==='K')return scaled({...BUILDING_PRESETS[key],x,label:key==='K'?'ARMORY':'',color:key==='S'?'#7f8c88':key==='F'?'#c4bea6':'#8a5444',role:key==='S'?'substation':key==='F'?'depot':'armory'});
  if(key==='P')return scaled({...BUILDING_PRESETS[key],x,label:'CABLE CAR POWERHOUSE',color:'#8a5a44',role:'powerhouse',deco:'powerhouse'});
  return scaled({...BUILDING_PRESETS[key],x,label:key==='b'?'BARRIER':key==='t'?'NEWS':key==='l'||key==='x'||key==='n'||key==='y'||key==='u'?'':theme.signs[i%theme.signs.length],color:theme.colors[i%theme.colors.length],...(tag==='cache'?{cache:true}:tag==='vault'?{cache:true,deco:'vault',label:'VAULT'}:tag==='factory'?{deco:'factory',roof:'sign',label:'CHOCOLATE'}:tag==='radar'||tag==='tank'||tag==='sign'||tag==='crab'||tag==='helipad'||tag==='billboard'||tag==='ball'?{roof:tag}:tag==='bamboo'?{bamboo:true}:tag==='board'?{board:true}:tag&&DECOS.has(tag)?{deco:tag,label:'',...(tag==='fireworks'?{explosive:true,label:'FIREWORKS'}:{})}:{})});
 });
 // Water mains: a fire hydrant on the pavement beside every MAINS.every-th street spot (never inside a building), in district and
 // stronghold blocks. Appended after the authored buildings so their order is untouched.
 const solids=built.filter(b=>b.kind!=='tiny'),w=Math.round(10*CONFIG.cityScale),h=Math.round(16*CONFIG.cityScale);
 const hydrants:BuildingSpec[]=kind==='boss'?[]:street.filter((_,k)=>k%MAINS.every===1).map(x=>sc(x+40)).filter(x=>!solids.some(b=>x+w>b.x-6&&x<b.x+b.w+6)).map(x=>({x,w,h,hp:1,value:5,kind:'tiny',label:'',color:'#c0392b',role:'hydrant'}));
 // Street junk: each city's own clutter beside the other street spots (the first kind of the pair where k%3 is 0, the second at 2).
 const JUNK:Record<string,[string,string]>={nyc:['hotdog','trash'],mex:['taco','trash'],par:['morris','cafe'],hkg:['stall','trash'],tyo:['vending','trash'],syd:['shelter','bin']};
 const DIMS:Record<string,[number,number,number]>={hotdog:[26,28,40],trash:[12,18,10],taco:[30,30,40],morris:[16,46,40],cafe:[24,20,20],stall:[34,32,40],vending:[16,36,30],shelter:[40,34,40],bin:[12,20,10]};
 // Placed in the real gaps between solid buildings: up to three per gap, spaced along it, alternating the city's two kinds.
 const junk:BuildingSpec[]=[];if(kind!=='boss'&&name!=='Combat Drills'){
  const edges=[...solids].sort((p,q)=>p.x-q.x),lo=200,hi=sc(screens*960)-70,keep=[...built.filter(b=>b.kind==='tiny'),...hydrants];let n=0;
  const gaps:[number,number][]=[];let from=lo;for(const b of edges){if(b.x>from)gaps.push([from,b.x]);from=Math.max(from,b.x+b.w);}if(hi>from)gaps.push([from,hi]);
  for(const [g0,g1] of gaps){const room=g1-g0-24;if(room<40)continue;const slots=Math.min(3,Math.max(1,Math.floor(room/110)));
   for(let k=0;k<slots;k++){const prop=JUNK[theme.style][n%2],[dw,dh,value]=DIMS[prop];const w=Math.round(dw*1.3*CONFIG.cityScale),h=Math.round(dh*1.3*CONFIG.cityScale);
    const px=Math.round(g0+12+(room-w)*(slots===1?.5:k/(slots-1)));
    if(px<lo||px+w>hi||px+w>g1-8||start!==undefined&&Math.abs(px+w/2-sc(start))<sc(200)||keep.some(b=>px+w>b.x-24&&px<b.x+b.w+24)||junk.some(b=>px<b.x+b.w+12&&px+w>b.x-12))continue;
    junk.push({x:px,w,h,hp:10,value,kind:'tiny',label:'',color:'#888',prop});n++;}}}
 return {name,screens,kind,street:street.map(sc),cars:cars.map(sc),...(start===undefined?{}:{start:sc(start)}),buildings:[...built,...hydrants,...junk]};
}
// Terrain from authored [x, rise] pairs (rise above the default street, negative dips). Keep slopes in gaps: buildings need flat ground.
function terrain(b:BlockDef,rises:[number,number][]):BlockDef{const ground=profileFrom(rises,CONFIG.cityScale);
 // Hydrants only stand on flat pavement; street junk tolerates a gentle slope (it stands on the high side).
 return {...b,ground,buildings:b.buildings.filter(x=>(x.role!=='hydrant'&&!x.prop)||Math.abs(profileY(ground,x.x)-profileY(ground,x.x+x.w))<=(x.prop?6:0))};}
// Tokyo's open blocks carry an elevated railway along most of their length.
function railway(b:BlockDef,from:number,to:number):BlockDef{return {...b,elevated:[sc(from),sc(to)]};}
function riverworks(b:BlockDef,o:{ground:[number,number][],water:[number,number,number],bridge:[number,number,number],subway:[number,number]}):BlockDef{
 const [wa,wz,wr]=o.water,[ba,bz,n]=o.bridge;
 return {...terrain(b,o.ground),water:[[sc(wa),sc(wz),Math.round(CONFIG.ground-wr*CONFIG.cityScale)]],bridge:{x0:sc(ba),x1:sc(bz),spans:n},subway:[[sc(o.subway[0]),sc(o.subway[1])]]};}
function powered(b:BlockDef,grids:[number,number][],poles:number[]):BlockDef{return {...b,grids:grids.map(([a,z])=>[sc(a),sc(z)] as [number,number]),poles:poles.map(sc)};}
// The original packed wall-to-wall Lower Manhattan stays as the Combat Drills map.
// Drills also carry a short subway line at the far east end, to practise cave-ins, trains and (at Stage 3) snatching a train.
export const DRILL_BLOCK:BlockDef={...district('nyc','Combat Drills',4,[[400,'s'],[483,'l'],[637,'s'],[724,'s'],[807,'h'],[944,'x'],[1059,'n'],[1128,'m'],[1248,'n'],[1316,'h'],[1454,'l'],[1608,'m'],[1727,'s'],[1810,'m'],[1926,'h'],[2061,'l'],[2219,'m'],[2335,'x'],[2446,'m'],[2562,'h'],[2699,'h'],[2835,'n'],[2907,'l'],[3061,'s'],[3149,'m'],[3268,'h'],[3405,'l'],[3560,'m'],[3675,'s']],[175,375,520,805,1005,1185,1425,1605,1715,1920,2160,2330,2570,2815,3130,3390,3630],[230,710,1005,1195,1580,1910,2160,2370,2550,2830,3120,3380,3650]),subway:[[sc(2600),sc(3840)]]};
// Demolition drills: Combat Drills with chunked buildings, the sandbox for the destruction rework (docs/CHUNKED_BUILDINGS.md).
export const CHUNK_DRILL:BlockDef={...DRILL_BLOCK,name:'Demolition Drills',chunked:true};
// Water drills: a stepped lake (12, 34, 56, 90 and 150px deep) east of an open street with a deep subway line, so every depth band
// shows up at every stage, plus two police boats. World units; the lake runs from WATER_LAKE[0] to WATER_LAKE[1], surface 6px below
// the street. Steps: Stage 1 is shallow / wading / over its head at 12 / 34 / 56; Stage 2 at 12 / 34-56 / 90; Stage 3 at 12-34 / 56-90 / 150.
export const WATER_LAKE:[number,number,number]=[1900,4240,CONFIG.ground+6];
export const WATER_STEPS:[number,number,number][]=[[1930,2300,12],[2330,2700,34],[2730,3100,56],[3140,3500,90],[3560,3900,150],[3960,4200,34]];
export const WATER_DRILL:BlockDef=(()=>{const [la,lz,ly]=WATER_LAKE,b=district('nyc','Water Drills',4,[[3150,'m'],[3500,'s']],[3100,3450],[]);
 const ground:[number,number][]=[[0,CONFIG.ground],[la,CONFIG.ground]];for(const [a,z,d] of WATER_STEPS)ground.push([a,ly+d],[z,ly+d]);ground.push([lz,CONFIG.ground],[sc(4*960),CONFIG.ground]);
 // The street west of the lake is left open (nothing to climb or smash on the way to the subway and the water).
 return {...b,buildings:b.buildings.filter(x=>x.x>lz+20),ground,water:[[la,lz,ly]],subway:[[400,1750]],bands:true,tunnel:'deep',boats:[3200,3600]};})();
export function cityById(id:string):City{const c=CITIES.find(x=>x.id===id);if(!c)throw Error(`Unknown city ${id}`);return c;}
export function cityIndexOf(id:string){return CITIES.findIndex(c=>c.id===id);}
// San Francisco placeholder levels (redesign phase 1): laid out from the existing building presets so the campaign plays end to end
// before each level is authored. A pattern is comma-separated tokens: a preset key (optionally `key:tag`, tag as in Entry), `_` a
// street (240 wide, a street spot and a parked car in it) or `=` an open lot (420). Buildings stand 4 apart. Landmarks ('L') take the
// next name from `landmarks`. A stronghold keeps its middle clear for the crystal, ringed by barricades; a boss level is an arena.
type CityLevelRest=[name:string,screens:number,kind:BlockDef['kind'],pattern:string,landmarks:string[],growth:Growth,opts?:{target?:number,ring?:number[],from?:number,clutter?:boolean}];
type Growth={startStage:1|2|3,cap:1|2|3,capLift?:2|3,tier:number,secret?:boolean};
// Extra pattern tokens (SF Act 2): `~N` a bare gap of N (a hillside ramp: no street spot, no car); `^R` a new terrace at rise R
// (authored, above the base street) starting at the current x: the ramp is the gap just before it (`~N` right before the `^R`).
// The block gets `terraces` (consumed by terraced()) listing [rampStart, start, rise].
type Terraces=[number,number,number][];
function cityLevel(city:string,name:string,screens:number,kind:BlockDef['kind'],pattern:string,landmarks:string[],growth:Growth,opts:{target?:number,ring?:number[],from?:number,clutter?:boolean}={}):BlockDef&{terraces?:Terraces}{
 const W=screens*960,mid=opts.target??W/2,entries:Entry[]=[],street:number[]=[175],cars:number[]=[230],terraces:Terraces=[];let x=opts.from??400,l=0,lastGap=0;
 const clear=kind==='stronghold'?[mid-900,mid+560]:null;
 if(clear)for(const o of opts.ring??[-770,-440,-190,180,460])entries.push([mid+o,'b']);
 for(const token of pattern.split(',').map(t=>t.trim())){
  if(token[0]==='>'){x=Math.max(x,+token.slice(1));lastGap=0;continue;}
  if(token[0]==='~'){lastGap=+token.slice(1);x+=lastGap;continue;}
  if(token[0]==='^'){if(lastGap<=0)throw Error(`${name}: a terrace needs a ramp (~N) before it`);terraces.push([x-lastGap,x,+token.slice(1)]);continue;}
  if(token==='_'||token==='='){const gap=token==='_'?240:420;if(x+gap<W-130){street.push(x+gap/2-40);cars.push(x+20);}x+=gap;lastGap=gap;continue;}
  const [key,tag]=token.split(':') as [keyof typeof BUILDING_PRESETS,string|undefined],w=BUILDING_PRESETS[key].w;
  if(clear&&x+w>clear[0]&&x<clear[1]){street.push(clear[0]+60,mid-320,mid+320);cars.push(clear[0]+120);x=clear[1];}
  if(x+w>W-130)break;
  const label=key==='L'?landmarks[l++]:tag;entries.push(label===undefined?[x,key]:[x,key,label]);x+=w+4;lastGap=0;
 }
 entries.sort((a,b)=>a[0]-b[0]);
 const built=district(city,name,screens,entries,[...new Set(street)].filter(v=>v<W-60).sort((a,b)=>a-b),[...new Set(cars)].filter(v=>v<W-60).sort((a,b)=>a-b),kind);
 return {...(opts.clutter?nycClutter(built,kind==='stronghold'?mid:undefined):built),...growth,...(terraces.length?{terraces}:{})};
}
// NYC fix card 5, opt-in (`clutter` in the cityLevel options, set by the New York route levels): walk-through street clutter, the city's own. Every piece is a `tiny` prop
// in a real gap between solid buildings (so none ever walls off the street, and each smashes or lifts like a newsstand), stood on the pavement beside the street junk
// district() places: sidewalk sheds (`scaffold`), subway entrances (`kiosk`), parked cabs (`cab`), vendor carts (`cart`) and newsstands (`news`, the preset `t`).
// None is a vehicle (so VEHICLES.vehicleCap is untouched). Kept off the exits (the world's ends), a stronghold's target and an open lot wider than `NYC5.lotMax`.
// Levels with vents, the Bull, balloon tethers or a deck drop the pieces that fall on them afterwards.
export const NYC_CLUTTER=['kiosk','cab','cart','scaffold','news'] as const;
function nycClutter(b:BlockDef,target?:number):BlockDef{
 const solids=b.buildings.filter(x=>x.kind!=='tiny').sort((p,q)=>p.x-q.x),tiny=b.buildings.filter(x=>x.kind==='tiny'),lo=sc(NYC5.edge),hi=levelWidth(b)-sc(NYC5.edge);
 const gaps:[number,number][]=[];let from=lo;for(const s of solids){if(s.x>from)gaps.push([from,s.x]);from=Math.max(from,s.x+s.w);}if(hi>from)gaps.push([from,hi]);
 const add:BuildingSpec[]=[];let n=0;
 for(const [g0,g1] of gaps){if(g1-g0>sc(NYC5.lotMax)||g1-g0<sc(100))continue;let placed=0;
  // Rotate through the kinds, putting each at the first free spot along the gap (scanned in 14px steps from the west), a margin clear of anything already there.
  for(let tries=0;tries<NYC_CLUTTER.length&&placed<NYC5.perGap;tries++){const prop=NYC_CLUTTER[(n+tries)%NYC_CLUTTER.length],[dw,dh,value,hp]=NYC5.dims[prop],w=sc(dw),h=sc(dh);
   for(let px=g0+10;px+w<=g1-10;px+=14){
    if(target!==undefined&&Math.abs(px+w/2-target)<sc(NYC5.targetClear))continue;
    if([...tiny,...add].some(t=>px<t.x+t.w+10&&px+w>t.x-10))continue;
    add.push(prop==='news'?{...BUILDING_PRESETS.t,x:px,w,h,label:'NEWS',color:'#ca9a50'}:{x:px,w,h,hp,value,kind:'tiny',label:'',color:prop==='cab'?'#f2c230':'#7a8a66',prop});placed++;n++;break;}}}
 return {...b,buildings:[...b.buildings,...add]};}
// Drop street clutter standing within `r` of any x (a vent, the Bull, a balloon tether): an opt-in pass for the levels that put a mechanic in the street.
const isClutter=(x:BuildingSpec)=>x.kind==='tiny'&&(x.prop?(NYC_CLUTTER as readonly string[]).includes(x.prop):x.label==='NEWS');
function clearProps(b:BlockDef,xs:number[],r:number):BlockDef{return {...b,buildings:b.buildings.filter(x=>!isClutter(x)||!xs.some(v=>x.x+x.w>v-r&&x.x<v+r))};}
function sfLevel(...a:CityLevelRest):ReturnType<typeof cityLevel>{return cityLevel('sfo',...a);}
// Terraced hillside: buildings stand on flat terraces, the slopes are the ramp gaps (authored: each terrace rise, `^R` in the pattern).
// Returns the block with its ground profile and `ramps` (world x ranges), minus the `terraces` bookkeeping. `base` is the rise before the first terrace.
function terraced(b:BlockDef&{terraces?:Terraces},base=0,end?:number):BlockDef{
 const t=b.terraces??[],pts:[number,number][]=[[0,base]],ramps:[number,number][]=[];
 for(const [a,z,r] of t){pts.push([a,pts[pts.length-1][1]],[z,r]);ramps.push([sc(a),sc(z)]);}
 const W=levelWidth(b);pts.push([W/CONFIG.cityScale,end??pts[pts.length-1][1]]);
 const {terraces:_,...rest}=b;return {...terrain(rest,pts),ramps};}
const SF_ROW='s,m:tank,h,_,l,m,s:cache,_,x,n,m,_,h:radar,s,t,_,m,l,_,h,s:tank,m,_';

// ---- San Francisco Act 1 (redesign phase 3): Embarcadero, Union Square, Chinatown ----
// Authored at the original scale like every other block; fields that are world units on the block are scaled here with sc().
// A hand-built building (the Ferry Building's halls, pilings): a deco tag picks its drawing.
// `parts`: the hitbox when it is not the whole box (a ship: only the hull is solid, the masts and sails above it are scenery).
function hall(x:number,w:number,h:number,label:string,color:string,deco:string,hp=300,parts?:Part[]):BuildingSpec{return scaled({x,w,h,hp,value:Math.round(hp*.7),kind:'medium',label,color,deco,...(parts?{parts}:{})});}
// Drop the street clutter (hydrants, junk) standing in authored x ranges: open water, the tunnel pocket, a plaza.
function clearClutter(b:BlockDef,ranges:[number,number][],solids=false):BlockDef{return {...b,buildings:b.buildings.filter(x=>(x.kind!=='tiny'&&!solids)||x.landmark||!ranges.some(([a,z])=>x.x+x.w>sc(a)&&x.x<sc(z)))};}
// Vehicles stationed in the street (streetcars, cable cars, trolleys, fire trucks): each [x, width] moves to the nearest stretch of street
// with room (80) either side for the kaiju to stand and grab it, clear of solid buildings and of the other stations. The parked cars whose
// rows (src/vehicles.ts createParked grows a row eastward of each spot, about 400 wide) would run into a station are dropped.
function station(b:BlockDef,items:[number,number][]):{xs:number[],cars:number[]}{
 const solids=b.buildings.filter(x=>x.kind!=='tiny').map(x=>[x.x-6,x.x+x.w+6] as [number,number]),W=levelWidth(b),taken:[number,number][]=[];
 const free=(x:number,w:number)=>x>=200&&x+w<=W-200&&!solids.some(([a,z])=>x+w+80>a&&x-80<z)&&!taken.some(([o,ow])=>x<o+ow+160&&x+w+160>o);
 const xs=items.map(([x,w])=>{let at=x;for(let d=0;d<W&&!free(at,w);d+=10)at=free(x+d,w)?x+d:free(x-d,w)?x-d:at;taken.push([at,w]);return at;});
 return {xs,cars:b.cars.filter(c=>!xs.some((x,i)=>c+400>x-40&&c<x+items[i][1]+40))};}
// Level 1. Start sealed in a BART tunnel pocket, break out at Rincon Park, work north along the promenade (F-line streetcars, the
// first police cars), cross the first pier (a deck over shallow water: break it, wade, throw a police boat, climb the pilings), push
// through the pier sheds and the SFPD line, and smash the Ferry Building's clock tower.
function sfEmbarcadero():BlockDef{
 const T=6560,POCKET:[number,number]=[40,440],WATER:[number,number]=[3000,4440],DECK:[number,number]=[3140,4300],W=8*960;
 let b=sfLevel('Embarcadero',8,'stronghold',
  `=,L,_,t,s,m,s,_,t,h,m,_,s,m,s,t,_,m,h,>4520,w:shed,w:shed,s,w:shed,_,w:shed`,
  ["CUPID'S SPAN|bow"],{startStage:1,cap:1,tier:1},{target:T,ring:[-840,-680,-520]});
 b=terrain(b,[[0,0],[WATER[0]-50,0],[WATER[0],-28],[WATER[1],-28],[WATER[1]+50,0],[W,0]]);
 b=clearClutter(clearClutter(b,[WATER,[0,POCKET[1]+80]]),[[WATER[0]-60,WATER[1]+60]],true);
 // Pilings: stout posts in the water just beside the deck; the kaiju climbs one to get out of the water.
 const pilings=[3040,3090,4340,4390].map(x=>hall(x,16,70,'','#5b4a3a','piling',140));
 // The Ferry Building: a long hall on either side of the clock tower (the target).
 const halls=[hall(T-380,320,120,'FERRY BUILDING','#c9b99a','ferry',360),hall(T+60,320,120,'','#c9b99a','ferry',360)];
 // Palms along the promenade stand where the generic street junk would have put hot dog carts.
 const palms=b.buildings.map(x=>x.prop==='hotdog'?{...x,prop:'palm',w:Math.round(x.w*.8),h:Math.round(x.h*2.3),color:'#4f7d4a'}:x);
 const bs=[...palms,...pilings,...halls],st=station({...b,buildings:bs},[1500,2380].map(x=>[sc(x),VEHICLE_SPECS.tram.w] as [number,number]));
 return {...b,buildings:bs,streetcars:st.xs,cars:st.cars,
  water:[[sc(WATER[0]),sc(WATER[1]),CONFIG.ground+6]],bridge:{x0:sc(DECK[0]),x1:sc(DECK[1]),spans:7},bands:true,boats:[sc(3500),sc(3900),sc(4150)],
  // BART under the first stretch of promenade: a slam caves it in. The sealed pocket you start in lies west of the line.
  subway:[[sc(520),sc(2000)]],tunnel:'deep',pocket:{x0:sc(POCKET[0]),x1:sc(POCKET[1]),hp:SF.pocketHP},
  target:{x:sc(T),label:'FERRY BUILDING CLOCK TOWER',art:'clock'},police:true,pier:{x0:sc(DECK[0]),x1:sc(DECK[1])}};
}
// Level 2. Foot of Market (trolleybuses under live overhead wires, a police helicopter to throw things up at), the Powell & Market
// turntable (a cable car, the tourist queue), Stockton Street's subway cave-ins, then Union Square: the SFPD command post (the target)
// behind barricades, department stores, a hotel, the victory column, and a garage under the plaza that caves in on a slam.
function sfUnionSquare():BlockDef{
 const T=4900,GARAGE:[number,number]=[T-620,T+520];
 let b=sfLevel('Union Square',7,'stronghold',
  `s,S,m,_,l,s,_,h,m,_,t,s,r,_,m,s:tank,_,h,t,>2760,s,m,r,_,l,s,m,_,h,m,s,>5480,L,d:store,s,d:store,l:hotel,m,s`,
  ['VICTORY COLUMN|needle'],{startStage:1,cap:1,tier:1},{target:T,ring:[-860,-740,-620,500]});
 // The department stores and hotel round the square, outside the barricade ring, plus the column on the east side of the plaza.
 // The victory column stands on the east side of the plaza (art only: it is a landmark needle).
 const ring:BuildingSpec[]=[];
 b=clearClutter(b,[GARAGE,[2300,2700]]);
 // Powell & Market: the cable car turntable (a flat plate you can walk over) and the tourist queue waiting beside it.
 const turntable=scaled({x:2400,w:90,h:10,hp:10,value:10,kind:'tiny',label:'',color:'#6a5a48',prop:'turntable'});
 b={...b,buildings:[...b.buildings,turntable],street:[...b.street,sc(2330),sc(2360),sc(2530),sc(2560),sc(2590)].sort((p,q)=>p-q)};
 // The power grid for the trolleybus wires: a substation inside it, a line of poles down lower Market.
 const poles=[220,520,820,1120,1420,1720,2020];
 b=powered(b,[[0,2800]],poles);
 const st=station(b,[...[420,1260,1900].map(x=>[sc(x),VEHICLE_SPECS.bus.w] as [number,number]),[sc(2450),VEHICLE_SPECS.cablecar.w]]);
 return {...b,buildings:[...b.buildings.filter(x=>!(x.role==='substation'&&x.x>sc(2800))),...ring],
  subway:[[sc(2700),sc(3900)]],garage:[[sc(GARAGE[0]),sc(GARAGE[1])]],tunnel:'deep',
  target:{x:sc(T),label:'SFPD COMMAND POST',art:'command'},police:true,
  trolleys:st.xs.slice(0,3),cablecars:st.xs.slice(3),cars:st.cars,air:[sc(1500),sc(T-300)]};
}
// Level 3. Through the Dragon Gate, up Grant Avenue: wall-to-wall low-rise brick, fireworks shops that go off and start fires, lantern
// strings that carry fire like fuses, fire trucks that turn up at the blazes. Waverly Place has SWAT and the police helicopter. The
// crystal formation under Portsmouth Square lifts the cap and grows the kaiju to Stage 2; the National Guard roll in at the exit.
// Lantern strings span the side-street gaps (150-300 wide) between two standing buildings, hung from the lower roofline.
function lanternGaps(b:BlockDef):[number,number,number][]{
 const s=b.buildings.filter(x=>x.kind!=='tiny'&&!x.landmark).sort((p,q)=>p.x-q.x),out:[number,number,number][]=[];
 for(let i=1;i<s.length;i++){const a=s[i-1],c=s[i],gap=c.x-(a.x+a.w);if(gap>=sc(150)&&gap<=sc(320))out.push([a.x+a.w-6,c.x+6,Math.min(a.h,c.h)-12]);}
 return out;}
function sfChinatown():BlockDef{
 const CRYSTAL=3900;
 const row='r:brick,s:brick,r:fireworks,r:brick,s:brick,m:brick,r:brick,s:fireworks,r:brick,r:brick,_',rowB='r:brick,s:brick,r:brick,s:fireworks,m:brick,r:brick,s:brick,r:fireworks,r:brick';
 let b=sfLevel('Chinatown',7,'district',
  `L,${row},${rowB},_,r:brick,s:brick,r:brick,s:brick,m:brick,r:fireworks,>4200,${row},r:brick,s:brick,r:brick,L,s:brick,r:fireworks,s:brick,r:brick`,
  ['DRAGON GATE|arch','CHINATOWN PAGODA|pagoda'],{startStage:1,cap:1,capLift:2,tier:2});
 b=clearClutter(b,[[CRYSTAL-260,CRYSTAL+260]]);
 const st=station(b,[900,2600,5400].map(x=>[sc(x),VEHICLE_SPECS.firetruck.w] as [number,number]));
 return {...b,
  lanterns:lanternGaps(b),
  firetrucks:st.xs,cars:st.cars,swat:[sc(3050),sc(3200),sc(3350)],air:[sc(3000)],crystal:sc(CRYSTAL),guard:true,police:true};
}
// ---- San Francisco Act 2 (redesign phase 4): Nob Hill, the Financial District, Fisherman's Wharf ----
// The Victorian houses (96 wide) and their hillside terraces: a row stair-steps up or down, each house on its own flat with the street
// ramping between, so a runaway car going down it bowls into each next house.
// Level 4. Up from Chinatown, over the summit, down the Russian Hill side to the foot of Lombard Street. The one new thing: runaway cable
// cars (src/rolling.ts). Before the powerhouse (halfway up) is destroyed they shuttle on their lines and can be grabbed; once it is down
// every one is loose. The Guard make a stand with APCs at the summit park; Lombard is a steep terraced garden slope where parked cars tumble.
function sfNobHill():BlockDef{
 const climb=(r:number,tail:string)=>`~170,^${r},${tail}`;
 const pattern=['m,r,_',climb(30,'r,s,r'),climb(60,'r,s,r'),climb(90,'r,s,r'),climb(120,'P,r,s'),climb(150,'=,L,d:hotel,d:hotel,l:hotel'),
  climb(120,'r,s,r'),climb(90,'r,s,r'),climb(60,'h,r,r'),'~110,^38,w:wall','~110,^16,w:wall','~110,^0,r,s'].join(',');
 let b=terraced(sfLevel('Nob Hill',7,'district',pattern,['SUMMIT CATHEDRAL|twin'],{startStage:2,cap:2,tier:2}));
 // The summit park: trees on the open lot east of the hotels' approach.
 const park=[2990,3070,3150,3230].map(x=>scaled({x,w:27,h:84,hp:10,value:15,kind:'tiny' as const,label:'',color:'#4f7d4a',prop:'palm'}));
 b={...b,buildings:[...b.buildings.filter(x=>!(x.prop&&x.x>sc(2860)&&x.x<sc(3330))),...park]};
 // Cable lines: one cable car shuttling on each of four ramps (two on the climb, two on the Russian Hill side).
 const R=b.ramps!,lines:[number,number][]=[R[1],R[3],R[5],R[6]].map(([a,z])=>[a,z] as [number,number]);
 const cars=lines.map(([a,z])=>Math.round((a+z)/2-VEHICLE_SPECS.cablecar.w/2));
 // Lombard: parked cars at the head of each of the three switchback ramps, let go when the camera nears.
 const lombard=R.slice(-3),lot=lombard.map(([a])=>a+Math.round(sc(8))),tumble:[number,number]=[lombard[0][0],lombard[2][1]];
 const keep=b.cars.filter(c=>!lombard.some(([a,z])=>c+sc(400)>a&&c<z+sc(40))&&!lines.some(([a,z])=>c+sc(400)>a&&c<z));
 return {...b,cablecars:cars,cableLines:lines,cars:[...keep,...lot].sort((p,q)=>p-q),tumble,
  // The Guard's stand at the summit: APCs across the park, soldiers behind them.
  units:[['apc',sc(3000)],['apc',sc(3230)],['soldier',sc(2930)],['soldier',sc(3060)],['soldier',sc(3140)],['soldier',sc(3300)],['soldier',sc(3380)],['apc',sc(3560)]]};
}
// Level 5. Montgomery Street: a canyon of bank towers with the first tanks; the bank vault (a cache, tagged); the transit center (a long
// park on a bus terminal's roof: the elevated system, drawn as a park, over a row of buses: collapse it onto them); the tower climb to a
// helipad with military helicopters at height; and the pyramid tower, the target, ringed by tanks and the Guard.
function sfFinancial():BlockDef{
 const T=5300,DECK:[number,number]=[2400,3640],APPROACH=500;
 let b=sfLevel('Financial District',7,'stronghold',
  `x,n,x,n,_,n,x,n,x,L,_,m:vault,S,_,>4100,x:helipad,n,x,l,_,x,n,>5900,x,n,x,l`,
  ['CORPORATE TOWER|tower'],{startStage:2,cap:2,tier:3},{target:T,ring:[-840,-700,-560,480]});
 b=clearClutter(b,[[DECK[0]-APPROACH,DECK[1]+APPROACH]]);
 // Two tall towers flank the pyramid close enough that a toppled one lands on it (toppling damage reaches a target).
 const flank=[5040,5480].map((x,i)=>scaled({...BUILDING_PRESETS.x,x,label:'',color:cityById('sfo').colors[i+1]}));
 b={...b,buildings:[...b.buildings,...flank]};
 const buses=[2480,2840,3200].map(sc);
 return {...b,elevated:[sc(DECK[0]),sc(DECK[1])],elevatedLook:'park',approach:sc(APPROACH),buses,
  target:{x:sc(T),label:'PYRAMID TOWER',art:'pyramid'},
  // Montgomery Street's tanks, the Guard in front of the vault, helicopters at the helipad towers, the garrison round the pyramid.
  units:[['tank',sc(1000)],['tank',sc(1600)],['soldier',sc(900)],['soldier',sc(1300)],['soldier',sc(1900)],['apc',sc(2300)],['tank',sc(2500)],
   ['helicopter',sc(4150),560],['helicopter',sc(4500),620],['helicopter',sc(4900),500]],
  garrison:[['tank',-420],['tank',-250],['soldier',-130],['soldier',-70],['apc',220],['soldier',340],['tank',420]],};
}
// Level 6. Fisherman's Wharf: a there-and-back level (open layout, an exit at each end). West to east: the main exit (to The Fault), the
// chocolate factory, Hyde Street Pier, Jefferson Street (start), Pier 45, Pier 39 (with the crystal), the open bay with the Coast Guard
// cutter, deep water and the Alcatraz exit. Piers are street-level plateaus between water slips (wading at Stage 2); the bay is too deep
// at Stage 2 and wading depth at Stage 3, so the crystal on Pier 39 is what opens it.
function sfWharf():BlockDef{
 const START=2800,CUTTER=6250,CRYSTAL=5300,CAR=3330;
 let b=sfLevel('Fisherman\'s Wharf',8,'stronghold',
  `s,l:factory,_,L,>2210,s:crabshack,m:crab,s:crabshack,_,=,>3580,r`,['WHARF CLOCK TOWER|tower'],{startStage:2,cap:2,capLift:3,tier:3},{target:CUTTER,ring:[]});
 // Terrain (authored x; null = street level, a number > 0 = the water's depth over the seabed, a number < 0 = a hill that high): the hill
 // the runaway cable car starts on, then shore, slip, pier plateau, slip, ..., the bay, deep water.
 const D:[number,number|null][]=[[0,null],[1090,null],[1150,40],[1250,40],[1310,null],[2000,null],[2060,40],[2140,40],[2200,null],
  [3160,null],[3260,-45],[3480,-45],[3560,null],
  [3700,null],[3760,40],[3840,40],[3900,null],[4560,null],[4620,40],[4700,40],[4760,null],[5560,null],[5700,90],[6700,90],[6820,118],[8000,118]];
 const ground:[number,number][]=D.map(([x,d])=>[sc(x),d===null?CONFIG.ground:d>0?CONFIG.ground+6+d:CONFIG.ground+Math.round(d*CONFIG.cityScale)]);
 const waterLine=CONFIG.ground+6;
 // Piers: hand-built props. Old sailing ships on Hyde Street Pier, a WWII submarine and a cargo ship on Pier 45, a carousel on Pier 39.
 // The sailing ships' masts and sails are only drawn: the hull is the hitbox, and you walk past on the deck.
 const hull=(w:number,h:number):Part[]=>[{x:0,w,top:Math.round(h*.34)}];
 const props=[hall(1330,300,150,'','#6a4a34','tallship',260,hull(300,150)),hall(1680,260,130,'','#7a5a3a','tallship',240,hull(260,130)),
  hall(3930,330,70,'','#5d6a64','sub',280),hall(4290,250,140,'','#7a3a34','freighter',420),
  hall(4880,150,130,'','#c98a3c','carousel',300)];
 // Seafood stands in the Jefferson Street lot (tiny, walk-through).
 const stands=[3010,3070].map(x=>scaled({x,w:26,h:28,hp:10,value:40,kind:'tiny' as const,label:'',color:'#c2312b',prop:'stall'}));
 // Street junk and hydrants stay on the land west of Hyde Street Pier and on Jefferson Street's lot, never on a pier or in the water.
 const keep=(x:BuildingSpec)=>!((x.prop||x.role==='hydrant')&&x.x>sc(1040)&&!(x.x>sc(2260)&&x.x<sc(3100)));
 const buildings=[...b.buildings.filter(keep),...props,...stands];
 return {...b,buildings,ground,start:sc(START),
  water:[[sc(1090),sc(2200),waterLine],[sc(3700),sc(4760),waterLine],[sc(5560),sc(8000),waterLine]],bands:true,
  // The ebb through the Golden Gate: over-your-head water is a swim since HKG card 2, so the ebb keeps a Stage 2 off the cutter and Alcatraz.
  ebb:[[sc(5700),sc(8000),-1]],
  boats:[1190,1280,3800,4660].map(sc),coastguard:[1200,5900,6600,7100].map(sc),
  target:{x:sc(CUTTER),label:'COAST GUARD CUTTER',art:'cutter'},garrison:[],
  crystal:sc(CRYSTAL),cablecars:[sc(CAR)],runaway:[sc(CAR)],cars:b.cars.filter(c=>c<sc(2400)),
  // Jefferson Street: the Guard and the first tank squad; the runaway cable car starts on the hill at the east end and careens in.
  units:[['soldier',sc(2950)],['soldier',sc(3050)],['apc',sc(3100)],['tank',sc(3620)],['soldier',sc(3640)],['tank',sc(1800)]],
  sealions:[5020,5110,5440,5500].map(sc),kaiban:{x:sc(3640),wade:[sc(3500),sc(6900)]},
  fog:{from:sc(2200),to:sc(7000),max:.72},
  exits:{west:'The Fault',east:'Alcatraz'}};
}
// Level 7. The Fault (the 1906 level), west to east: Van Ness (start), Civic Center (the dome, the first crack), Mid-Market (the old
// mint, the second crack, fire trucks that cannot keep up), SoMa (warehouses, the double-deck freeway, the third crack: the Big One)
// and the on-ramp at the east end, a climb onto the road that is the exit. The new thing: the fault cracks and the gas mains.
function sfFault():BlockDef{
 const CRACKS=[2300,4000,6300],FREEWAY:[number,number]=[5000,6500],APPROACH=560,RAMP:[number,number]=[7260,7640];
 let b=sfLevel('The Fault',8,'district',
  `s,m,r,_,h,s,m,_,l,r,>1900,L,=,>2540,h,m,r,_,m:vault,h,s,_,>3500,r,h,_,s,m,_,>4180,w:brick,r,w:shed,_,w:brick,r,s,_,w:brick,r,_`,
  ['CITY HALL|dome'],{startStage:3,cap:3,tier:4});
 b=clearClutter(b,[[FREEWAY[0]-APPROACH,FREEWAY[1]+APPROACH]],true);
 // The old mint is a granite vault.
 b={...b,buildings:b.buildings.map(x=>x.deco==='vault'?{...x,label:'OLD MINT',color:'#9a9c97'}:x)};
 // Gas mains: the generic hydrants, plus a pair either side of every crack (and under the freeway) where the quake will find them.
 const solids=b.buildings.filter(x=>x.kind!=='tiny'),mw=Math.round(10*CONFIG.cityScale),mh=Math.round(16*CONFIG.cityScale);
 const mains=CRACKS.flatMap(c=>[-420,-220,220,420].map(o=>c+o)).map(x=>sc(x)).filter(x=>x>sc(240)&&x<sc(RAMP[0])-60&&!solids.some(o=>x+mw>o.x-6&&x<o.x+o.w+6)&&!b.buildings.some(o=>o.role==='hydrant'&&Math.abs(o.x-x)<mw*3))
  .map(x=>({x,w:mw,h:mh,hp:1,value:5,kind:'tiny' as const,label:'',color:'#c0392b',role:'hydrant' as const}));
 b={...b,buildings:[...b.buildings,...mains]};
 b=terrain(b,[[0,0],[RAMP[0],0],[RAMP[1],130],[8000,130]]);
 const trucks=station(b,[3000,3380,3760].map(x=>[sc(x),VEHICLE_SPECS.firetruck.w] as [number,number]));
 return {...b,cracks:CRACKS.map(sc),gas:true,fireCap:GAS.fireCap,elevated:[sc(FREEWAY[0]),sc(FREEWAY[1])],elevatedLook:'freeway',elevatedDecks:2,approach:sc(APPROACH),
  firetrucks:trucks.xs,cars:trucks.cars,
  // Full military from the start: tanks and artillery down Van Ness and Mid-Market, jets overhead, soldiers at the on-ramp.
  units:[['soldier',sc(900)],['tank',sc(1300)],['tank',sc(1750)],['artillery',sc(2900)],['soldier',sc(3200)],['tank',sc(3560)],['jet',sc(4300)],
   ['tank',sc(4700)],['artillery',sc(5100)],['apc',sc(5300)],['soldier',sc(5700)],['tank',sc(6500)],['soldier',sc(6900)],['helicopter',sc(6100),560]]};
}
// Level 8. Bay Bridge: the west span (a double-deck bridge: the lower deck is the road, the upper deck a long slab on two climbable towers,
// gridlock, a roadblock, tanks on both decks, warships on the water below), the open bay (chest-deep at Stage 3: gunboat and destroyer),
// Treasure Island (hangars and an armory: the breather) and the east span, where the aircraft carrier lies below the deck between two
// towers, launching jets. The decks stand BRIDGE.deckRise above the water. The one new thing: the carrier.
function sfBayBridge():BlockDef{
 const RAMP=[800,1400],WEST=[1400,3600],BAY=[4700,4900],ISLAND_END=5900,RAMP_E=[5900,6400],EAST=[6400,7680],CARRIER=6900,DR=150,BED=-62;
 let b=sfLevel('Bay Bridge',8,'stronghold',`>4960,L,K,w:shed,w:shed`,['NAVY COMMAND|tower'],{startStage:3,cap:3,tier:4},{target:CARRIER,ring:[]});
 b=terrain(b,[[0,0],[RAMP[0],0],[RAMP[1],DR],[RAMP[1]+6,BED],[BAY[0],BED],[BAY[1],0],[ISLAND_END,0],[RAMP_E[1],DR],[RAMP_E[1]+6,BED],[8000,BED]]);
 // No street clutter on the ramps, the decks or in the bay; the island's sheds are the Navy base's hangars.
 b=clearClutter(b,[[RAMP[0],BAY[1]],[ISLAND_END,8000]]);
 b={...b,buildings:b.buildings.map(x=>x.deco==='shed'?{...x,label:'HANGAR',color:'#7e8a82'}:x)};
 // The upper deck: a slab the full length of the west span with a tower at each end (climbable); it ends where the bridge does.
 const U0=WEST[0],U1=WEST[1],bd=BRIDGE,T=bd.clear+bd.slab,TW=2*bd.leg+bd.gap,UW=sc(U1)-sc(U0);
 const legs=(x:number,top=T)=>[{x,w:bd.leg,top},{x:x+bd.leg+bd.gap,w:bd.leg,top}];
 const upper:BuildingSpec={x:sc(U0),w:UW,h:T,hp:bd.upperHP,value:900,kind:'large',label:'UPPER DECK',color:'#7d8588',upperDeck:true,deco:'updeck',
  parts:[...legs(0),...legs(UW-TW),{x:0,w:UW,top:T,base:bd.clear}]};
 // The east span's two towers, either side of the carrier; the climb to the top of the deck road is the way up.
 const TT=bd.clear+bd.slab+Math.round(150*CONFIG.cityScale),tower=(x:number):BuildingSpec=>({x:sc(x),w:TW,h:TT,hp:bd.towerHP,value:700,kind:'large',label:'',color:'#8a8f8e',deco:'btower',
  parts:[...legs(0,TT),{x:0,w:TW,top:TT,base:TT-bd.slab*2}]});
 const roadblock=[1700,1740,1780].map(x=>scaled({...BUILDING_PRESETS.b,x,label:'BARRIER',color:'#8d8f86'}));
 b={...b,buildings:[...b.buildings,upper,tower(6400),tower(7200),...roadblock]};
 // Gridlock on the lower deck: parked rows end to end.
 const cars=[1620,1960,2300,2640,2980,3320].map(sc);
 return {...b,cars,deckApproach:sc(1070),bridge:{x0:sc(WEST[0]),x1:sc(WEST[1]),spans:8,rise:bd.deckRise,more:[[sc(EAST[0]),sc(EAST[1]),4]]},
  water:[[sc(RAMP[1]),sc(BAY[1]),CONFIG.ground+6],[sc(RAMP_E[1]),sc(8000),CONFIG.ground+6]],bands:true,
  target:{x:sc(CARRIER),label:'AIRCRAFT CARRIER',art:'cutter',scale:bd.carrierScale,launch:true},garrison:[],
  // Tanks and soldiers on the lower deck, tanks and artillery on the upper deck, warships on the water below it and in the bay.
  units:[['soldier',sc(1000)],['tank',sc(1900)],['tank',sc(2500)],['soldier',sc(2700)],['apc',sc(3100)],['tank',sc(3400)],['soldier',sc(5100)],['soldier',sc(5600)],['tank',sc(5800)],['helicopter',sc(5300),560],['jet',sc(5900)]],
  deckUnits:[['tank',sc(1900)],['artillery',sc(2400)],['tank',sc(2900)],['soldier',sc(2200)]],
  warships:[['gunboat',sc(2000)],['destroyer',sc(2800)],['gunboat',sc(4000)],['destroyer',sc(4400)],['gunboat',sc(4250)]]};
}
// Level 9. Golden Gate: two screens of approach (Presidio trees and old gun batteries, the toll plaza, the last military push, fog thickening ahead
// of the towers) then four of bridge (south tower, main span, north tower) with Kaiban on the span. The deck stands BRIDGE.deckRise above the bay.
// The fight is on the deck; the deck gives way (both kaiju end up chest-deep at the tower feet) and Kaiban retreats as the main span comes down.
function sfGoldenGate():BlockDef{
 const RAMP=[1400,1900],DECK=[1900,5760],DR=150,BED=-62,SPANS=12;
 let b=sfLevel('Golden Gate',6,'boss',`r,s,>1180,b,b,b`,[],{startStage:3,cap:3,tier:5});
 b=terrain(b,[[0,0],[RAMP[0],0],[RAMP[1],DR],[RAMP[1]+6,BED],[8000,BED]]);
 // Presidio trees (tall, green) along the approach, and the old gun batteries: low concrete bunkers with emplacements on top.
 const trees=[160,250,340,620,880,925,1130].map((x,i)=>scaled({x,w:22,h:88+(i%3)*14,hp:14,value:30,kind:'tiny' as const,label:'',color:'#4f7d4a',prop:'palm'}));
 const batteries=[hall(700,150,70,'BATTERY','#7d8278','wall',260),hall(960,150,70,'BATTERY','#7d8278','wall',260)];
 // The toll plaza: booths in a row under a low canopy, across the approach road.
 const booths=[1118,1148].map(x=>scaled({x,w:20,h:34,hp:20,value:40,kind:'tiny' as const,label:'TOLL',color:'#c2552b',prop:'stall'}));
 b={...b,buildings:[...b.buildings.filter(x=>!x.prop),...trees,...batteries,...booths]};
 b=clearClutter(b,[[RAMP[0],8000]]);
 // The bridge: spans from the foot of the ramp to the north end; the towers stand at the joints, the main span between them.
 const x0=sc(DECK[0]),x1=sc(DECK[1]),w=(x1-x0)/SPANS,joint=(k:number)=>Math.round(x0+k*w),TW=2*BRIDGE.leg+BRIDGE.gap,TT=BRIDGE.clear+BRIDGE.slab+GATE.tower;
 const tower=(x:number):BuildingSpec=>({x,w:TW,h:TT,hp:BRIDGE.towerHP*2,value:900,kind:'large',label:'',color:'#c0301f',deco:'btower',
  parts:[{x:0,w:BRIDGE.leg,top:TT},{x:BRIDGE.leg+BRIDGE.gap,w:BRIDGE.leg,top:TT},{x:0,w:TW,top:TT,base:TT-BRIDGE.slab*2},{x:0,w:TW,top:Math.round(TT*.6),base:Math.round(TT*.6)-BRIDGE.slab}]});
 b={...b,buildings:[...b.buildings,tower(joint(2)),tower(joint(10))]};
 const mid=Math.round((joint(2)+joint(10))/2);
 return {...b,bridge:{x0,x1,spans:SPANS,rise:BRIDGE.deckRise},water:[[sc(RAMP[1]),sc(8000),CONFIG.ground+6]],bands:true,
  fog:{from:sc(900),to:sc(3000),max:.6},finale:{x:mid,wake:joint(1),breaks:[.66,.33]},
  // The last push on the approach: armour, artillery, infantry and air cover; the batteries' guns; nothing on the bridge but Kaiban.
  units:[['soldier',sc(500)],['apc',sc(800)],['tank',sc(900)],['soldier',sc(950)],['tank',sc(1100)],['artillery',sc(1250)],['emplacement',sc(780)],['emplacement',sc(1040)],
   ['soldier',sc(1300)],['tank',sc(1350)],['jet',sc(1200)],['helicopter',sc(1000),560],['helicopter',sc(1500),600],['bomber',sc(1700),560]]};
}
// Level 10. Alcatraz (secret): a rock rising from the bay, 4 screens, west to east. A land spit (west exit), the cove (the dock approach: a
// ford every stage can wade, Coast Guard boats circling), the dock apron, the switchback road up three terraces (guard tower; the old water
// tower), the cellhouse on the summit (a secret crystal containment site: workbenches, a crystal cluster, soldiers in hazmat gear,
// helicopters overhead, a fuel cell schematic and a surveillance photo of Kaiban pinned on its wall) and the lighthouse at the far end.
// Both exits stand on land at the island's edges, so a kaiju shrunk to Stage 2 is never stranded by water. Existing systems only.
export const ALCATRAZ={cove:[170,1060] as [number,number],depth:40,ramps:[[1500,1690],[2080,2270],[2600,2790],[3400,3590]] as [number,number][],rises:[0,70,140,210,140] as number[],
 spit:[0,170] as [number,number],start:110,exitAt:.9,crystal:3345,lore:'PROJECT MK: FUEL SOURCE CONFIRMED.'};
function sfAlcatraz():BlockDef{
 const A=ALCATRAZ,base=district('sfo','Alcatraz',4,[],[],[]),land=(r:number)=>CONFIG.ground-sc(r),bed=(d:number)=>CONFIG.ground+6+d;
 // Authored [x, y] points: land is a rise above the dock, the cove's bed is world units below the surface (like the Wharf's bay).
 const pts:[number,number][]=[[0,land(0)],[A.cove[0],land(0)],[300,bed(24)],[420,bed(A.depth)],[800,bed(A.depth)],[940,bed(24)],[A.cove[1],land(0)]];
 pts.splice(0,pts.length,...pts.map(([x,y])=>[sc(x),y] as [number,number]));
 const [t0,t1,t2,t3,t4]=A.rises;pts.push([sc(A.ramps[0][0]),land(t0)],[sc(A.ramps[0][1]),land(t1)],[sc(A.ramps[1][0]),land(t1)],[sc(A.ramps[1][1]),land(t2)],[sc(A.ramps[2][0]),land(t2)],[sc(A.ramps[2][1]),land(t3)],
  [sc(A.ramps[3][0]),land(t3)],[sc(A.ramps[3][1]),land(t4)],[sc(3840),land(t4)]);
 const pre=(key:keyof typeof BUILDING_PRESETS,x:number,color:string,extra:Partial<BuildingSpec>={}):BuildingSpec=>scaled({...BUILDING_PRESETS[key],x,label:'',color,...extra});
 const bench=(x:number)=>scaled({x,w:24,h:22,hp:14,value:30,kind:'tiny' as const,label:'',color:'#7a6a4a',prop:'workbench'});
 const buildings:BuildingSpec[]=[
  // The dock: a boathouse and a Coast Guard shed on the apron.
  hall(1090,190,96,'','#6b5a48','boathouse',200),pre('s',1340,'#8a8f8c'),
  // Terrace 1: the guard tower and the barracks.
  hall(1730,56,210,'','#8d8f86','guardtower',220),pre('r',1860,'#9a8f7a'),
  // Terrace 2: the old water tower (its tank floods the slope when broken) and a storehouse.
  pre('s',2310,'#8a7f70',{roof:'tank',label:'WATER TOWER'}),pre('m',2450,'#85806f'),
  // The summit: workbenches, the cellhouse, and the crystal beside it.
  bench(2790),bench(2818),hall(2850,420,260,'','#9a9a90','cellhouse',900),
  // The far end: the lighthouse and the keeper's house.
  hall(3610,64,340,'','#e6e2d6','lighthouse',330),pre('s',3680,'#a89a82'),
 ];
 return {...base,buildings,ground:pts,water:[[sc(A.cove[0]),sc(A.cove[1]),CONFIG.ground+6]],bands:true,ramps:A.ramps.map(([a,z])=>[sc(a),sc(z)] as [number,number]),
  startStage:3,cap:3,tier:5,secret:true,after:'The Fault',start:sc(A.start),exitAt:A.exitAt,secretId:'alcatraz',lore:A.lore,hazmat:true,crystal:sc(A.crystal),
  coastguard:[480,650,820].map(sc),
  // Hazmat soldiers round the cellhouse, helicopters over the summit; a Guard squad guards the dock.
  units:[['soldier',sc(1450)],['soldier',sc(1560)],['soldier',sc(2350)],['tank',sc(2520)],['soldier',sc(2740)],['soldier',sc(2900)],['soldier',sc(3010)],['soldier',sc(3150)],['soldier',sc(3250)],
   ['helicopter',sc(2500),520],['helicopter',sc(3000),620],['helicopter',sc(3550),560]]};
}
export const SAN_FRANCISCO:BlockDef[]=[
 sfEmbarcadero(),
 sfUnionSquare(),
 sfChinatown(),
 sfNobHill(),
 sfFinancial(),
 sfWharf(),
 sfFault(),
 sfBayBridge(),
 sfGoldenGate(),
 sfAlcatraz(),
];
// ---- New York (NYC rework scaffold, docs/NYC_REWORK.md) ----
// Nine route levels plus the secret Coney Island, as placeholders drawn with cityLevel() and the existing presets. Names, screens, kind,
// growth, exits and landmarks are final; the layouts and each level's one new mechanic come in the later cards. Kaiban plays here.
// A repeating block of rows and cross streets, long enough that a pattern always runs to the end of its level.
const NYC_ROW='s,m,h,_,l,s,m,_,h,r,_,n,s,m,_',NYC_TALL='x,n,l,x,h,_,n,x,l,n,_',NYC_LOW='r,s,r,m,_,r,s,m,s,_';
const nycRep=(unit:string,n:number)=>Array(n).fill(unit).join(',');
// ---- New York Act 1 (NYC rework card 2): The Battery, Wall Street, SoHo and Canal Street ----
// Level 1. Start waist-deep in the harbour (a `bands` water span with a seabed profile: Stage 1 wades), past NYPD Harbor Unit boats and the
// moored Staten Island Ferry (a hull you climb over), up the shallows to the seawall (too tall to jump: climb it), into Battery Park (trees, the
// SeaGlass carousel, the Whitehall terminal over the South Ferry subway loop, a deep tunnel that caves in) and north-east to Castle Clinton.
function nycBattery():BlockDef{
 const T=6000,START=520,SHORE=2000,W=8*960;
 let b=cityLevel('nyc','The Battery',8,'stronghold',`>3300,s,m,h,_,l,s,m,_,h,r,_,u,s,m,_,>6700,s,m,_,h,r,u`,[],{startStage:1,cap:1,tier:1},{target:T,ring:[-770,-440,-190,180,460],clutter:true});
 // The harbour: seabed 38 under the start (wading at Stage 1), shoaling up to the shore.
 const D:[number,number|null][]=[[0,38],[1450,38],[1700,22],[1900,12],[2010,null],[W,null]];
 const ground:[number,number][]=D.map(([x,d])=>[sc(x),d===null?CONFIG.ground:CONFIG.ground+6+d]);
 b=clearClutter({...b,ground,cars:b.cars.filter(c=>c>sc(2100))},[[0,2100]]);
 // The ferry's hull stands on the seabed: its deck is about 70 above the water and its superstructure 150.
 const ferry=hall(760,340,140,'STATEN ISLAND FERRY','#d9822b','sifery',420,[{x:0,w:340,top:82},{x:40,w:240,top:140}]);
 const seawall=hall(2012,60,95,'','#8b867a','wall',600);
 const terminal=hall(2140,260,110,'WHITEHALL TERMINAL','#9a8f78','ferry',360),carousel=hall(2900,150,130,'SEAGLASS','#6fa8a0','carousel',300);
 // Battery Park: trees (uprooted like a lamppost) on the lawns.
 const trees=[2460,2560,2660,2780,3100,3200,3300].map(x=>scaled({x,w:27,h:84,hp:10,value:15,kind:'tiny' as const,label:'',color:'#4f7d4a',prop:'tree'}));
 return {...b,buildings:[...b.buildings,ferry,seawall,terminal,carousel,...trees],spawn:sc(START),
  water:[[0,sc(SHORE),CONFIG.ground+6]],bands:true,boats:[900,1300,1650].map(sc),
  subway:[[sc(2450),sc(3700)]],tunnel:'deep',
  target:{x:sc(T),label:'CASTLE CLINTON',art:'fort'},police:true,air:[sc(6900)],
  // The NYPD Harbor Unit dug in round the fort (the default garrison stands at the target; these are the approach).
  units:[['patrol',sc(4300)],['police',sc(4600)],['patrol',sc(4900)],['police',sc(7100)]]};
}
// Level 2. Broadway at Bowling Green (the Charging Bull, a heavy bronze prop), then the Wall Street canyon: supertall towers packed shoulder to
// shoulder, so the street is a gauntlet of barricades and SWAT with helicopters overhead and the rooftops are the fast way through. Trinity
// Church, the 4/5 subway, the Federal Reserve vault, and the NYSE command post, with two towers flanking it close enough to topple onto it.
function nycWallStreet():BlockDef{
 const T=4300,BULL_X=560;
 let b=cityLevel('nyc','Wall Street',7,'stronghold',
  `=,y,_,>1500,L,_,y,u,l,y,h:vault,y,_,y,l,y,>5050,y,u,_,y,u,l,u`,['TRINITY CHURCH|twin'],{startStage:1,cap:1,tier:2},{target:T,ring:[-840,-700,-560,440,500],clutter:true});
 // Supertall: the canyon towers are half as tall again as the presets (all within a jump of each other) (the camera has no ceiling), the roofs kept within a step or two of each other.
 // NYC fix card 5: the wide `y` towers are stretched (never narrower than a quarter of their height, so none is a needle), alternating 760/740 for a ragged skyline.
 let ti=0;const tall=(x:BuildingSpec)=>x.kind==='tiny'||x.landmark||x.role||x.h<sc(450)?x:{...x,h:sc(ti++%2?740:760)};
 b={...b,buildings:b.buildings.map(x=>x.deco==='vault'?{...x,label:'FEDERAL RESERVE',color:'#9a9c97'}:tall(x))};
 // Two towers flank the command post close enough that a toppled one lands on it (toppling damage reaches a target), and two more close the canyon.
 // The 900s are 204 wide (4.4:1); the 720 is the plain wide tower. (The fourth tower that used to close the east end is gone: a wide one no longer fits before the barricades.)
 const flank=[[4000,900],[4450,900],[3800,720]].map(([x,h],i)=>scaled({...BUILDING_PRESETS.y,x,h,...(h===900?{w:204}:{}),label:'',color:cityById('nyc').colors[i+1]}));
 b={...b,buildings:[...b.buildings,...flank]};
 // The line's ends are tunnel portals, so each sits in a cross-street gap rather than mid-block under a tower.
 // A little plaza round the Bull: no parked cars, cart, hydrant or crowd within BULL.clear (the loop also clears parked rows and lamps there).
 const bx=sc(BULL_X),near=(x:number,w=0)=>x+w>bx-BULL.clear&&x<bx+BULL.w+BULL.clear;
 b={...b,cars:b.cars.filter(x=>!near(x,60)),street:b.street.filter(x=>!near(x,8)),buildings:b.buildings.filter(x=>!(x.kind==='tiny'&&near(x.x,x.w)))};
 return {...b,subway:[[portalGap(b,sc(1800)),portalGap(b,sc(3350))]],bull:bx,
  target:{x:sc(T),label:'NYSE COMMAND POST',art:'exchange'},police:true,swat:[sc(2600),sc(2900),sc(3300),sc(5300)].map(x=>x),air:[sc(3000),sc(5200)],
  units:[['police',sc(1100)],['soldier',sc(2300)],['soldier',sc(3000)]]};
}
// Level 3. Cast-iron loft rows with rooftop water tanks, then Canal Street: an open stretch of street with vendor stalls, the crystal and the Holland Tunnel approach jammed with traffic, and
// the steam vents: manholes that puff now and then and burst when you slam or pound near them. The crystal under Canal Street lifts the cap to
// Stage 2; the Guard rolls in at the exit.
// Cross-street gaps between standing buildings (>= minGap wide): the steam vents go in their middles.
function streetGaps(b:BlockDef,from:number,to:number,minGap:number):number[]{
 const s=b.buildings.filter(x=>x.kind!=='tiny'&&!x.landmark).sort((p,q)=>p.x-q.x),out:number[]=[];
 for(let i=1;i<s.length;i++){const a=s[i-1].x+s[i-1].w,c=s[i].x;if(c-a>=sc(minGap)&&a>=sc(from)&&c<=sc(to))out.push(Math.round((a+c)/2));}
 return out;}
// The middle of the cross-street gap nearest x (a gap at least 60px wide), so a subway line can end in the street.
function portalGap(b:BlockDef,x:number):number{const g=streetGaps(b,0,1e6,60/CONFIG.cityScale);return g.length?g.reduce((p,q)=>Math.abs(q-x)<Math.abs(p-x)?q:p):x;}
function nycSoho():BlockDef{
 const CRYSTAL=3900,loft='r:brick,m:tank,r:brick,_,s:brick,m:brick,r:brick,_,m:tank,s:brick,r:brick';
 let b=cityLevel('nyc','SoHo and Canal Street',7,'district',
  `${loft},_,r:brick,m:tank,r:brick,_,s:brick,m:brick,r:brick,>5950,r:brick,m:tank,s:brick`,[],
  {startStage:1,cap:1,capLift:2,tier:2},{clutter:true});
 b=clearClutter(b,[[CRYSTAL-260,CRYSTAL+260]]);
 // Canal Street: vendor stalls in the open stretch either side of the crystal; the Holland Tunnel's portal at the east end.
 const stalls=[3420,3500,3580,4200,4260].map(x=>scaled({x,w:34,h:32,hp:10,value:40,kind:'tiny' as const,label:'',color:'#c2312b',prop:'stall'}));
 const portal=hall(6300,260,150,'HOLLAND TUNNEL','#8a8478','portal',500);
 b={...b,buildings:[...b.buildings,...stalls,portal]};
 // The jam: parked rows end to end from Canal Street to the tunnel mouth.
 const jam=[4420,4620,4820,5020,5220,5420,5620,5820].map(sc);
 const gaps=streetGaps(b,300,5950,200).filter(x=>Math.abs(x-sc(CRYSTAL))>sc(420));
 // Manholes in the Canal Street gaps, and two in the middle of the tunnel jam (steam among the stopped cars).
 const vents=[...gaps.slice(0,6),sc(5000),sc(5600)].sort((p,q)=>p-q);
 b=clearProps(b,vents,sc(70));
 return {...b,cars:[...b.cars.filter(c=>c<sc(4300)),...jam],crystal:sc(CRYSTAL),guard:true,police:true,vents,
  swat:[sc(3050),sc(3200),sc(3350)],air:[sc(3000)],
  // Day for most of it; golden hour from about two-thirds in, dusk at the east exit (the next level opens at dusk).
  moodRamp:[[0,'day'],[levelWidth(b)*.55,'day'],[levelWidth(b)*.72,'golden'],[levelWidth(b)-700,'dusk']]};
}
// ---- New York Act 3 (NYC rework card 5): Hudson Yards and Herald Square ----
// Level 7. Hudson Boulevard's towers, the High Line (a roof park on an elevated deck: no buses under it), the Vessel, then the Hudson Yards
// platform: a plaza and its towers standing on a deck over a live rail yard. Six deck spans, one tower (or two) on each: break a span and the
// towers on it sink into the yard and come down. Steam geysers (`ventsAuto`) go off all over the level on their own: Tlézcatl is close.
function nycHudson():BlockDef{
 const HL:[number,number]=[1900,3200],APPROACH=400,YARD:[number,number]=[4300,6700],N=6,SPAN=(YARD[1]-YARD[0])/N;
 let b=cityLevel('nyc','Hudson Yards',8,'district',
  `y,l,_,y,h,_,>3700,L,_,>6800,y,l,_,u,h,u,_,m,s`,['THE VESSEL|lattice'],{startStage:3,cap:3,tier:4},{clutter:true});
 b=clearClutter(b,[[HL[0]-APPROACH,HL[1]+APPROACH],YARD]);
 // The platform's towers, one or two to a span, each wholly inside its span (so a span going takes exactly the towers standing on it). Supertall.
 const colors=cityById('nyc').colors,on=(k:number,key:'y'|'l'|'m',h:number,off?:number,ww?:number)=>{const w=ww??BUILDING_PRESETS[key].w;return scaled({...BUILDING_PRESETS[key],w,x:YARD[0]+k*SPAN+(off??Math.round((SPAN-w)/2)),h,label:'',color:colors[(k+1)%colors.length]});};
 const deck:BuildingSpec[]=[on(1,'y',760),on(2,'l',680,undefined,170),on(3,'y',720),on(4,'l',640),on(5,'y',700,10),on(5,'m',420,200)];
 b={...b,buildings:[...b.buildings,...deck]};
 // Geysers: in the cross-street gaps either side of the platform and in the gaps between its towers.
 // The open stretches (under the High Line, round the Vessel, the plaza's west end) have no neighbours to find gaps between: those are authored.
 const vents=[...streetGaps(b,300,1500,200),...[2150,2500,2850,3350,3550,3950,4150,4480,4620,6760].map(sc),...streetGaps(b,YARD[0]-20,YARD[1]+20,150),...streetGaps(b,6700,7500,200)].sort((p,q)=>p-q);
 b=clearProps(b,vents,sc(70));
 return {...b,vents,ventsAuto:true,guard:true,police:true,
  elevated:[sc(HL[0]),sc(HL[1])],elevatedLook:'park',approach:sc(APPROACH),
  yard:{x0:sc(YARD[0]),x1:sc(YARD[1]),spans:N},bridge:{x0:sc(YARD[0]),x1:sc(YARD[1]),spans:N},subway:[[sc(YARD[0]),sc(YARD[1])]],tunnel:'deep',
  air:[sc(2400),sc(4900),sc(7000)],units:[['soldier',sc(1000)],['soldier',sc(3900)],['apc',sc(4100)],['tank',sc(6900)],['soldier',sc(7200)],['helicopter',sc(5800),620]]};
}
// Level 8. The Thanksgiving parade route down 34th Street: Macy's, Penn Station (the line below it), then Madison Square Garden (the target, a drum
// with the Army's field HQ) behind a ring of parade floats used as barricades, under the full military. Parade balloons drift at roof height,
// each held by a handler crew, with helicopters sheltering behind them. The Empire State rises over the far skyline at the east end.
function nycHerald():BlockDef{
 const T=5600,PENN:[number,number]=[1750,3550],BALLOONS:[number,number][]=[[857,560],[1307,640],[1821,600],[2857,560],[3357,620],[3986,700],[5100,600]];
 let b=cityLevel('nyc','Herald Square',8,'stronghold',
  `s,m,h,_,l,_,>1500,L,_,>2420,m,s,h,_,l,m,_,s,u,m,_,>4200,h,m,s,_,>6160,y,l,_,u,h,u,_,m,s`,
  ["MACY'S|tower"],{startStage:3,cap:3,tier:4},{target:T,ring:[-840,-640,-440,-190,180,460],clutter:true});
 // Parade floats stand where the barricades would: low flatbeds with a painted figure on top (a Gore Charge breaks them).
 const fcol=['#d9822b','#3a6ea5','#b9402f','#4f9a62','#8a5fa0','#d4b13a'];let f=0;
 b={...b,buildings:b.buildings.map(x=>x.label==='BARRIER'?{...x,label:'PARADE FLOAT',deco:'float',color:fcol[f++%fcol.length],w:Math.round(x.w*2),h:Math.round(x.h*1.5)}:x)};
 // Penn Station's head house over the line, Macy's at the west end.
 b=clearClutter(b,[[PENN[0]+180,PENN[0]+620]]);
 b={...b,buildings:[...b.buildings,hall(PENN[0]+210,380,120,'PENN STATION','#9a8f78','ferry',420)]};
 b=clearProps(b,BALLOONS.map(([x])=>sc(x)),sc(80));
 return {...b,subway:[[sc(PENN[0]),sc(PENN[1])]],balloons:BALLOONS.map(([x,a])=>[sc(x),a] as [number,number]),
  target:{x:sc(T),label:'MADISON SQUARE GARDEN',art:'arena'},guard:true,police:true,
  // The full military: Guard soldiers and armour along the avenue, artillery and an emplacement behind the floats, and a helicopter sheltering
  // behind each of the four balloons nearest the stronghold (they hold position behind them).
  units:[['soldier',sc(1200)],['tank',sc(2400)],['soldier',sc(2700)],['apc',sc(3100)],['tank',sc(3500)],['soldier',sc(3900)],['tank',sc(4300)],['artillery',sc(4900)],['emplacement',sc(5000)],['soldier',sc(6300)],['tank',sc(6600)],
   ['helicopter',sc(2857)+170,560],['helicopter',sc(3357)+170,620],['helicopter',sc(3986)+170,700],['helicopter',sc(5100)+170,600]],
  garrison:[['tank',-420],['tank',-260],['soldier',-140],['soldier',-80],['artillery',330],['soldier',260],['tank',440]],air:[sc(2600)]};
}
// Level 9. Empire State: two screens of 34th Street and Fifth Avenue (the last military push), then the tower itself. Passing `wake` splits the street
// and Tlézcatl erupts out of it. The tower is the Empire State's authored setbacks (LANDMARK_SHAPES) re-proportioned into a supertall staircase: five tiers,
// each setback a ledge EMPIRE.ledge wide on the west face (room for both kaiju), rising to the summit and the mast. He climbs ahead of the kaiju and fights
// from the ledges (`finale.perches`); at each health break the ledge under the kaiju is cut away and both drop a tier.
function nycEmpire():BlockDef{
 const X0=3700,src=landmarkShape('EMPIRE STATE')!.filter(p=>!p.spire),E=EMPIRE;
 let b=cityLevel('nyc','Empire State',6,'boss',`r,s,m,h,_,s,m,l,>3830,m,s,h`,[],{startStage:3,cap:3,tier:5});
 b=clearClutter({...b,buildings:b.buildings.filter(x=>x.kind==='tiny'||x.x+x.w<=X0-80||x.x>=X0+E.tw+80)},[[X0-200,X0+E.tw+200]]);
 // One tier per authored tier, ledges stepping in from the west; the mast is a spire (a hit-only part) on the summit.
 const parts:Part[]=src.map((_,i)=>({x:i*E.ledge,w:E.east[i]-i*E.ledge,top:E.tops[i]})),summit=E.tops[src.length-1],mx=parts[src.length-1].x+Math.round(parts[src.length-1].w/2)-8;
 parts.push({x:mx,w:16,top:summit+E.mast,base:summit,spire:true});
 const tower:BuildingSpec={x:X0,w:E.tw,h:summit,hp:1e7,value:1,kind:'large',label:'EMPIRE STATE',color:'#b7a37c',landmark:true,parts};
 b={...b,buildings:[...b.buildings,tower]};
 const perches=src.map((_,i)=>({x0:X0+i*E.ledge,x1:i<src.length-1?X0+(i+1)*E.ledge:X0+E.east[i],h:E.tops[i]}));
 return {...b,finale:{x:X0-260,wake:X0-1500,breaks:[.66,.33],perches,tower:X0,crack:X0-E.crack},police:true,guard:true,
  // The last military push on the street, ahead of the wake: armour, artillery, infantry, air cover.
  units:[['soldier',sc(500)],['apc',sc(800)],['tank',sc(1000)],['soldier',sc(1200)],['tank',sc(1500)],['artillery',sc(1700)],['emplacement',sc(1600)],['soldier',sc(1900)],['helicopter',sc(1400),520]],air:[sc(1300)]};
}
// Secret. Coney Island (4 screens, Stage 3, tier 5): the subway terminal at the west end, the amusement area (arcades, a hot dog stand), a roller coaster on a raised
// wooden track, a Ferris wheel over the top of the boardwalk's ramp, then the boardwalk, the Parachute Jump, the beach and the Atlantic (a wade at Stage 3 and Stage 2) with
// a jetty at the far end for the exit. The ride names are generic. The wheel's base breaks and the wheel rolls east down the boardwalk; the coaster's train runs away off a
// broken section of track.
function nycConey():BlockDef{
 const C=CONEY,SAND=-30,SURF=CONFIG.ground-sc(SAND)+8,BED=SURF+60,TRACK:[number,number]=[1050,1650],WHEEL=1900,land=(r:number)=>CONFIG.ground-sc(r);
 let b=cityLevel('nyc','Coney Island',4,'district',`>490,s,m,r,s,m,_,>3200,L`,['PARACHUTE JUMP|lattice'],{startStage:3,cap:3,tier:5,secret:true});
 b=clearClutter(b,[[1030,2080],[2500,3440]],true);
 // The boardwalk drops 30 down a ramp just east of the wheel's base (a gentle slope: it is enough, the wheel is round), then runs flat to the beach; the sea shelves 60 deep (a wade at
 // Stage 3, and still one at Stage 2) and a jetty rises out of it at the east end.
 const ground:[number,number][]=[[0,land(0)],[sc(1960),land(0)],[sc(2400),land(SAND)],[sc(3420),land(SAND)],[sc(3480),BED],[sc(3640),BED],[sc(3700),land(SAND)],[sc(3840),land(SAND)]];
 // The track: six sections, each a stack of parts (posts to the street, a cross-brace, the deck); the middle two are the hill.
 const w=Math.round(C.coaster.sectionW/CONFIG.cityScale),track=Array.from({length:6},(_,k)=>{const H=Math.round(C.coaster.deckH/CONFIG.cityScale)+(k===2||k===3?50:0),pw=14;
  return hall(TRACK[0]+k*w,w,H,'','#8a5a3a','track',C.coaster.sectionHP,[{x:0,w:pw,top:H-8},{x:w-pw,w:pw,top:H-8},{x:w/2-pw/2,w:pw,top:H-8},{x:0,w,top:H*.72,base:H*.72-8},{x:0,w,top:H,base:H-8}]);});
 // The wheel's base: a machine house and the hub's A-frame under the wheel's centre.
 const bw=Math.round(C.wheel.baseW/CONFIG.cityScale),hubH=Math.round(C.wheel.d/CONFIG.cityScale/2),base=hall(WHEEL-bw/2,bw,hubH+10,'','#c9c3b0','wheelbase',C.wheel.baseHP,[{x:0,w:bw,top:hubH*.3},{x:bw/2-12,w:24,top:hubH+10,base:hubH*.3-4}]);
 const stands=[hall(2540,60,52,'FRANKS','#d4b13a','store',90),hall(2650,120,92,'ARCADE','#846a89','brick',170),hall(2830,38,110,'LIFEGUARD','#e8e2d2','lifeguard',150),
  hall(2960,200,160,'BOARDWALK PAVILION','#9a8f78','brick',4000),hall(420,60,52,'FRANKS','#d4b13a','store',90),
  hall(150,260,110,'STILLWELL TERMINAL','#9a8f78','ferry',420)];
 return {...b,ground,buildings:[...b.buildings,...track,base,...stands],water:[[sc(3480-60),sc(3700),SURF]],bands:true,wheel:sc(WHEEL),coaster:[sc(TRACK[0]),sc(TRACK[1])],
  after:'Hudson Yards',secretId:'coney-island',lore:'THE Q TRAIN RUNS PAST THE LAST STOP.',guard:true,police:true,
  units:[['soldier',sc(700)],['soldier',sc(1000)],['tank',sc(2300)],['apc',sc(2750)],['tank',sc(3300)],['soldier',sc(3750)],['helicopter',sc(1800),560],['helicopter',sc(3100),620]],air:[sc(1500),sc(3000)]};
}
// ---- New York Act 2 (NYC rework card 3): Times Square, Grand Central, Central Park ----
// A named landmark placed by hand (the pattern builder keeps a stronghold's middle clear): built the way an 'L' token is in district().
function landmarkAt(x:number,label:string,color:string,shape?:string):BuildingSpec{
 const tiers=shape?undefined:landmarkShape(label);
 if(tiers)return scaled({...BUILDING_PRESETS.L,x,h:Math.max(...tiers.map(p=>p.top)),parts:tiers,label,color,landmark:true});
 const b=scaled({...BUILDING_PRESETS.L,x,label,color,landmark:true,...(shape?{shape}:{})});return {...b,shape:shape||'tower',parts:shapeParts(shape||'tower','nyc',b.w,b.h)};}
const NYC_POLES=(from:number,to:number)=>{const out:number[]=[];for(let x=from;x<to;x+=280)out.push(x);return out;};
// Level 4. Times Square, the only night level. Seventh Avenue and Broadway are long straight avenues of storefront towers (a Stampede lane
// each) wrapped in billboards: facade screens on the walls, rooftop screens on the towers. The power grid feeds them: a west and an east
// grid, a substation each, and destroying one blacks out its windows and screens. One Times Square stands in the middle of the square
// with the ball on its roof: break the ball loose and it rolls down Broadway. Crowds fill the street spots and flee.
function nycTimesSquare():BlockDef{
 const pattern=['m,h:board,l:board,s,m:billboard,h:board,u:billboard,m:board,s:board,_',
  'h:board,u:billboard,m:board,S,_',
  '>2750,=,L,=',
  'm:billboard,h:board,l:board,m,s:board,h:board,m:billboard,u:billboard,l:board,_',
  'h:board,S,u:billboard,_,m:board,s,h:board,m:board'].join(',');
 let b=cityLevel('nyc','Times Square',7,'district',pattern,['ONE TIMES SQUARE|tower'],{startStage:2,cap:2,tier:2},{clutter:true});
 // The ball sits on One Times Square's roof.
 b={...b,buildings:b.buildings.map(x=>x.landmark?{...x,roof:'ball' as const}:x)};
 // The ball's run down Broadway stays clear of street clutter (carts and cabs would crush and catch it).
 {const lx=b.buildings.find(x=>x.landmark)!.x;b=clearProps(b,[lx+sc(3000)],sc(3000));
 // ...and so does the stretch where the ball is first set down to be picked up: no parked row starts in the square's west approach.
 b={...b,cars:b.cars.filter(c=>c<lx-sc(1200)||c>lx-sc(800))};}
 b=powered(b,[[0,3360],[3360,6720]],NYC_POLES(220,6700));
 // The square is packed: extra street spots (a crowd each) round One Times Square and along both avenues.
 b={...b,street:[...b.street,...[700,1100,2800,2900,3000,3480,3600,3700,3800,3900,4300,4600].map(sc)].sort((p,q)=>p-q)};
 return {...b,night:true,guard:true,police:true,air:[sc(2400),sc(4800)],
  units:[['police',sc(1600)],['patrol',sc(2000)],['soldier',sc(2500)],['apc',sc(3900)],['soldier',sc(4100)],['soldier',sc(4600)],['apc',sc(5400)],['soldier',sc(5700)],['helicopter',sc(3100),560]],
  // Opens at dusk (where SoHo ends), full night within about a screen, night through the square, pre-dawn toward the east exit.
  moodRamp:[[0,'dusk'],[1500,'night'],[levelWidth(b)*.66,'night'],[levelWidth(b)-700,'predawn']]};
}
// Level 5. Grand Central. Park Avenue South climbs onto the Park Avenue Viaduct (a single-deck elevated, the freeway look, the Guard's tanks
// and troops on it), which ends at the terminal's yard. The terminal is the target, with the Main Concourse's roof behind it: break that roof
// from above and drop into the pit (the Main Concourse, full of commuters and police). MetLife stands right behind and a second tower in front:
// toppled, either lands on the terminal. The Chrysler Building is the climbable landmark to the east. Metro-North trains run in the tunnel under
// Park Avenue and burst out where the street caves in.
function nycGrandCentral():BlockDef{
 const T=3400,DECK:[number,number]=[1150,2380],APPROACH=420,CONC:[number,number]=[3500,190];
 let b=cityLevel('nyc','Grand Central',7,'stronghold',
  `s,m,h,>3980,h,m,_,s,>4700,L,_,m,h,_,s,m,h,_,l,s`,['CHRYSLER'],{startStage:2,cap:2,tier:3},{target:T,ring:[-440,-190],clutter:true});
 b=clearClutter(b,[[DECK[0]-APPROACH,DECK[1]+APPROACH]]);
 const metlife=landmarkAt(3710,'MET LIFE','#a9a9a0'),front=scaled({...BUILDING_PRESETS.u,x:3070,h:520,label:'',color:cityById('nyc').colors[2]});
 const concourse=hall(CONC[0],CONC[1],70,'MAIN CONCOURSE','#b7ab8d','concourse',NYC2.concourseHP);
 b={...b,buildings:[...b.buildings,metlife,front,concourse]};
 // Commuters in the terminal's yard and on the avenue under the viaduct, parked cars along it.
 b={...b,street:[...b.street,...[900,1500,2000,2500,2900,3140,3290,3470].map(sc)].sort((p,q)=>p-q),cars:[...b.cars,...[800,1250,1700,2150,2600].map(sc)].sort((p,q)=>p-q)};
 return {...b,elevated:[sc(DECK[0]),sc(DECK[1])],elevatedLook:'freeway',approach:sc(APPROACH),subway:[[sc(560),sc(3280)]],concourse:[concourse.x,concourse.x+concourse.w],
  target:{x:sc(T),label:'GRAND CENTRAL TERMINAL',art:'terminal'},guard:true,police:true,air:[sc(2600)],
  // The Guard on the viaduct deck (tanks and troops), then the garrison round the terminal.
  deckUnits:[['tank',sc(1400)],['soldier',sc(1560)],['apc',sc(1760)],['soldier',sc(1960)],['tank',sc(2160)],['soldier',sc(2300)]],
  units:[['soldier',sc(700)],['apc',sc(900)],['helicopter',sc(2600),560],['helicopter',sc(4300),600]],
  garrison:[['tank',-420],['soldier',-250],['apc',-130],['soldier',170],['tank',420],['soldier',560]],
  // Opens at dawn and is in full day by a third of the way in.
  moodRamp:[[0,'dawn'],[levelWidth(b)/3,'day']]};
}
// Level 6. Central Park, a there-and-back level (open layout, an exit at each end) entered from Central Park South. West to east: the main exit
// (to Hudson Yards), a rock outcrop, the Great Lawn (the Guard dug in with APCs), another outcrop, Bethesda Terrace, the Pond under Gapstow
// Bridge, Wollman Rink, the start (Central Park South, with the carriage horses further on), the zoo, Belvedere Castle on its rock with the
// crystal that lifts the cap to Stage 3, the Reservoir (over a Stage 2 kaiju's head, wading depth at Stage 3, so the crystal is what opens
// it) and, past it, the subway entrance of the Q train (the east exit, to Coney Island). The ground is dense with trees.
function nycCentralPark():BlockDef{
 const START=3840,CRYSTAL=5600,W=8*960,CASTLE=5320;
 let b=cityLevel('nyc','Central Park',8,'district',`r,s,m,_`,[],{startStage:2,cap:2,capLift:3,tier:3});
 // Terrain (authored x; null = street level, a number > 0 = the water's depth over the bed, a number < 0 = a rock outcrop that high). Outcrops
 // are rock you climb: a ramp up, a flat top, a ramp down; the Pond is a shallow wading dip, the Reservoir a deep one.
 const D:[number,number|null][]=[[0,null],[860,null],[1020,-40],[1200,-40],[1360,null],[2100,null],[2250,-36],[2400,-36],[2550,null],
  [2960,null],[3040,40],[3440,40],[3520,null],[5060,null],[5260,-56],[5700,-56],[5880,null],[5960,null],[6100,90],[7330,90],[7470,null],[W,null]];
 const ground:[number,number][]=D.map(([x,d])=>[sc(x),d===null?CONFIG.ground:d>0?CONFIG.ground+6+d:CONFIG.ground+Math.round(d*CONFIG.cityScale)]);
 const waterLine=CONFIG.ground+6;
 // The landmarks: the Pond's Gapstow Bridge (an arched span over the water), Wollman Rink, Bethesda Terrace (stepped up to the fountain), the
 // zoo's pens, Belvedere Castle on the rock, and the subway entrance.
 const bridge=hall(3150,200,60,'GAPSTOW BRIDGE','#8a8f86','gapstow',260,[{x:0,w:200,top:60}]);
 const rink=hall(3540,230,56,'WOLLMAN RINK','#bfd8e4','rink',220);
 const bethesda=hall(2600,300,70,'BETHESDA TERRACE','#c8b997','bethesda',320,[{x:0,w:300,top:30},{x:60,w:180,top:50},{x:110,w:80,top:70}]);
 const pens=[4580,4760,4940].map(x=>hall(x,150,52,'','#7a6a4a','zoopen',140));
 const castleSpec=scaled({...BUILDING_PRESETS.L,x:CASTLE,h:300,label:'BELVEDERE CASTLE',color:'#b7a37c',landmark:true,shape:'dome'});
 const castleBuilt={...castleSpec,parts:shapeParts('dome','nyc',castleSpec.w,castleSpec.h)};
 const entrance=hall(7490,110,62,'SUBWAY · Q','#4a5a52','subentry',200);
 // Trees: dense, on flat ground only (not in water, not on a ramp, not against a building or the start).
 const solids=[bridge,rink,bethesda,...pens,castleBuilt,entrance];
 const trees:BuildingSpec[]=[];let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
 for(let x=150;x<7400;x+=13+Math.floor(rnd()*20)){
  const lawn=x>1450&&x<2480&&rnd()<.65,sx=sc(x);if(lawn)continue;
  if(Math.abs(x-START)<170||Math.abs(profileY(ground,sx)-profileY(ground,sx+sc(30)))>1||Math.abs(profileY(ground,sx)-profileY(ground,sx-sc(30)))>1)continue;
  if(profileY(ground,sx)>CONFIG.ground+4)continue;
  if(solids.some(o=>sx+sc(34)>o.x-sc(14)&&sx<o.x+o.w+sc(14)))continue;
  if(x>=4150&&x<=4500)continue;
  const h=64+Math.floor(rnd()*44);trees.push(scaled({x,w:27,h,hp:10,value:15,kind:'tiny' as const,label:'',color:['#4f7d4a','#5c8a4e','#436f43'][Math.floor(rnd()*3)],prop:'tree'}));}
 // The street clutter goes (the pattern's few houses on Central Park West stay, with the park's own buildings and the trees).
 b=clearClutter(b,[[300,W]]);
 b={...b,buildings:[...b.buildings.filter(x=>x.role!=='hydrant'),bridge,rink,bethesda,...pens,castleBuilt,entrance,...trees]};
 return {...b,ground,start:sc(START),water:[[sc(2960),sc(3520),waterLine],[sc(5960),sc(7470),waterLine]],bands:true,
  // The Reservoir's security fence, mid-water (HKG card 2b): a swimmer can't get past it to Coney Island; a wading Stage 3 Heavies through.
  booms:[[sc(6700),'fence']],
  ramps:[[1020,860],[1200,1360],[2250,2100],[2400,2550],[5260,5060],[5700,5880]].map(([a,z])=>[sc(Math.min(a,z)),sc(Math.max(a,z))] as [number,number]),
  crystal:sc(CRYSTAL),zoo:[4640,4720,4800,4880,4960,5020].map(sc),carriages:[4200,4360].map(sc),
  cars:[],street:[...b.street,...[3300,3420,3700,3960,4120,4640,5000].map(sc)].sort((p,q)=>p-q),
  // The Great Lawn: the Guard dug in with APCs (and the first tank), more troops by the Reservoir.
  units:[['soldier',sc(1500)],['apc',sc(1640)],['soldier',sc(1760)],['apc',sc(1900)],['soldier',sc(2040)],['tank',sc(2180)],['soldier',sc(2320)],['soldier',sc(1700)],['soldier',sc(2260)],['soldier',sc(5880)],['soldier',sc(4300)],['apc',sc(6900)]],
  exits:{west:'Hudson Yards',east:'Coney Island'}};
}
const NEW_YORK:BlockDef[]=[
 // 1. Act 1 (Stage 1, cap 1): Castle Clinton, ringed by the NYPD Harbor Unit. 2. The Wall Street canyon. 3. SoHo and Canal Street.
 nycBattery(),
 nycWallStreet(),
 nycSoho(),
 // 4. Act 2 (Stage 2, cap 2). Times Square: the night, the billboards on the grid, One Times Square's ball.
 nycTimesSquare(),
 // 5. Grand Central: the viaduct, the terminal and its concourse, MetLife behind it, the Chrysler Building to the east.
 nycGrandCentral(),
 // 6. Central Park: there and back from mid-map. Belvedere Castle holds the crystal that lifts the cap to 3. West exit leads to Hudson
 // Yards (the main route); the east exit, past the Reservoir, leads to the secret Coney Island.
 nycCentralPark(),
 // 7. Act 3 (Stage 3, cap 3): Hudson Yards, the High Line, the Vessel and the rail-yard deck. 8. Herald Square and 34th Street: Macy's, Penn Station,
 // the parade and Madison Square Garden (the target).
 nycHudson(),
 nycHerald(),
 // 9. Empire State (boss): the street, then the tower. The tower's authored setback tiers stand at the east end.
 nycEmpire(),
 // Secret. Coney Island, reached from Central Park's east exit; rejoins the route at Hudson Yards.
 nycConey(),
];
// The old five New York blocks, kept verbatim as the off-route fixture city 'nyc-classic' (not in CAMPAIGN, never shown in Free Play,
// the map or the records): the pilots for city systems, terrain and river/bridge/subway, which many tests boot.
const NYC_CLASSIC:BlockDef[]=[
 // Lower Manhattan is the city-systems pilot: a west and an east power grid (substation 'S' each), fuel depots 'F', rooftop radars and
// water towers, and a line of power poles down each half.
 powered(district('nyc','Lower Manhattan',4,[[240,'s','tank'],[320,'m'],[432,'h','cache'],[562,'l','radar'],[740,'S'],[880,'m','tank'],[992,'L','WOOLWORTH'],[1182,'n'],[1246,'h','tank'],[1380,'F'],[1470,'t'],[1600,'s'],[2120,'h'],[2250,'x','radar'],[2358,'m','cache'],[2470,'s','tank'],[2560,'S'],[2720,'n'],[2784,'L','STOCK EXCHANGE'],[2974,'m'],[3086,'l'],[3250,'F'],[3420,'t'],[3500,'s','tank'],[3580,'m']],[150,760,1380,1520,1760,2060,2600,3360,3740],[200,770,1400,1850,2000,2640,3380,3760],'district',1920),
  [[0,1920],[1920,3840]],[220,500,780,1060,1340,1530,1720,2060,2300,2560,2820,3080,3340,3620]),
// Hong Kong's open blocks climb a hillside toward the Peak: each cluster stands on its own terrace, with ramps in the streets.
// Midtown is the terrain pilot: the start plaza is sunken (Rockefeller-style) with ramps up either side, and the cluster east of
 // 3770 stands on a raised terrace reached by ramps.
 terrain(district('nyc','Midtown Corridor',6,[[220,'m','tank'],[332,'h'],[462,'s','tank'],[700,'l'],[850,'L','RADIO CITY'],[1040,'x'],[1148,'m'],[1274,'S'],[1450,'t'],[1560,'s'],[1640,'h'],[1770,'n','cache'],[1834,'m'],[1946,'s'],[2040,'F'],[2270,'m'],[2382,'l'],[2630,'t'],[3150,'h'],[3280,'x'],[3388,'n'],[3452,'L','EMPIRE STATE'],[3642,'m','tank'],[3768,'F'],[3940,'s','tank'],[4020,'l'],[4170,'h','cache'],[4314,'S'],[4500,'t'],[4620,'m'],[4732,'x','radar'],[4840,'L','CHRYSLER'],[5030,'h'],[5160,'s'],[5340,'m']],[160,640,1300,1500,2180,2700,2900,3080,3880,4440,4570,5250,5650],[180,660,1320,1480,2200,2760,2980,3090,4460,4560,5260,5640],'district',2880),
  [[0,0],[2560,0],[2630,-24],[3050,-24],[3120,0],[3770,0],[3900,40],[4320,40],[4450,0],[5760,0]]),
 district('nyc','Central Stronghold',8,[[400,'l'],[555,'m'],[675,'h'],[810,'m'],[929,'s'],[1012,'x'],[1125,'l'],[1280,'x'],[1393,'l'],[1551,'s'],[1637,'h'],[1775,'h'],[1913,'h'],[2046,'l'],[2199,'h'],[2333,'x'],[2445,'s'],[2530,'l'],[2685,'h'],[3070,'b'],[3400,'b'],[3650,'b'],[4020,'b'],[4300,'b'],[4430,'m'],[4548,'h'],[4685,'l'],[4842,'h'],[4979,'m'],[5099,'s'],[5183,'h'],[5317,'m'],[5433,'x'],[5546,'m'],[5665,'n'],[5734,'l'],[5891,'h'],[6024,'l'],[6177,'x'],[6293,'l'],[6447,'m'],[6562,'l'],[6715,'s'],[6800,'n'],[6869,'m'],[6984,'x'],[7096,'m'],[7212,'m'],[7328,'n'],[7399,'s'],[7483,'n']],[550,1300,2140,2930,4600,5350,6190,7060],[500,1250,2150,2870,4510,5300,6120,7030],'stronghold'),
// East River is the phase 3 showcase: the river crosses the east end under a three-span suspension bridge (the only way across for
 // ground troops), a subway line runs under the west half (slams cave the street in), and an armory stands at each end.
 riverworks(district('nyc','East River Offensive',8,[[220,'h'],[350,'m'],[462,'s'],[548,'K'],[700,'x'],[808,'L','UN HQ'],[998,'l'],[1260,'t'],[1380,'m'],[1492,'s'],[1572,'h'],[1702,'m','cache'],[2000,'n'],[2064,'l'],[2214,'m'],[2440,'t'],[2560,'h'],[2690,'L','CITICORP'],[2880,'x'],[2988,'s'],[3260,'m'],[3372,'h'],[4140,'s'],[4220,'m'],[4332,'n'],[4396,'h','cache'],[4720,'t'],[4840,'l'],[4990,'x'],[5098,'L','MET LIFE'],[5288,'m'],[6060,'n'],[6290,'t'],[6400,'m'],[6512,'h'],[6642,'L','SEAPORT'],[6832,'s'],[6930,'K'],[7110,'m'],[7222,'h']],[150,640,1230,1330,1940,2380,2500,3200,3560,3720,4000,4080,4700,4780,5500,5700,6250,6360,7040,7520],[170,650,1240,1340,1960,2400,2510,3540,3700,4010,4740,4790,5520,5720,6270,6370,7060,7540],'district',3840),{ground:[[0,0],[5410,0],[5470,-40],[5990,-40],[6050,0],[7680,0]],water:[5420,6040,-10],bridge:[5400,6060,3],subway:[400,3700]}),
 district('nyc','Kaiban Arena',4,[[500,'m'],[890,'l'],[1300,'s'],[1720,'t'],[2130,'h'],[2550,'l'],[2980,'m'],[3370,'s']],[340,780,1210,1650,2400,3190],[350,1150,1580,2350,3200],'boss'),
];
// The old Sydney districts (route shuffle card 2), kept verbatim as the off-route fixture city 'syd-classic' since the SYD rework: Hong Kong's five districts mirrored one for one (4/6/8/8/4, same kinds, same
// slots), every spot nudged east so no layout repeats. The Rocks and the Milsons Point side climb gentle sandstone terraces (half
// Hong Kong's rises); George Street, the CBD spine, is flat. `wind`: the southerly buster's direction on each level (TWISTS in src/config.ts).
const SYD_CLASSIC:BlockDef[]=[
 terrain(district('syd','The Rocks',4,[[408,'s','tank'],[494,'n'],[561,'m','tank'],[676,'L','SYDNEY OPERA HOUSE|sails'],[1034,'h'],[1168,'s'],[1251,'x'],[1366,'m'],[2099,'h','radar'],[2232,'L','CUSTOMS HOUSE|dome'],[2433,'m','tank'],[2784,'m','tank'],[2903,'m','cache'],[3018,'m'],[3134,'L','AMP BUILDING|tower'],[3469,'n'],[3541,'s'],[3626,'s']],[218,838,1508,2008,2688,3308],[538,1138,1718,2318,2998,3628],'district',1920),[[0,0],[388,0],[880,0],[1020,11],[1492,11],[2085,22],[2559,22],[2770,33],[3338,33],[3455,44],[3840,44]]),
 district('syd','George Street',6,[[408,'m','cache'],[524,'m','tank'],[641,'l'],[797,'L','QUEEN VICTORIA BUILDING|dome'],[1188,'s','tank'],[1271,'m'],[1389,'n'],[1459,'m'],[1867,'m'],[1987,'h','cache'],[2124,'h'],[2258,'h'],[3054,'m','tank'],[3173,'L','GPO SYDNEY|tower'],[3462,'m','tank'],[3893,'m'],[4009,'h'],[4143,'x','radar'],[4256,'s'],[4632,'m'],[4748,'L','SYDNEY TOWER|needle'],[5003,'m'],[5358,'l'],[5511,'x'],[5622,'n']],[218,938,1578,2258,2938,3608,4348,5058,5668],[548,1248,1938,2568,3288,3998,4668,5368],'district',2880),
 district('syd','Barangaroo Bastion',8,[[408,'m'],[528,'l'],[685,'s'],[773,'n'],[844,'l'],[1000,'h'],[1138,'h'],[1272,'l'],[1427,'s'],[1512,'h'],[1649,'l'],[1805,'m'],[1923,'l'],[2079,'h'],[2214,'m'],[2333,'x'],[2444,'h'],[2577,'s'],[2662,'m'],[2782,'l'],[2936,'m'],[3051,'s'],[3338,'b'],[3598,'b'],[3768,'b'],[4028,'b'],[4318,'b'],[4448,'h'],[4582,'s'],[4668,'l'],[4824,'n'],[4891,'x'],[5006,'m'],[5126,'l'],[5282,'h'],[5415,'h'],[5552,'x'],[5664,'s'],[5749,'s'],[5834,'m'],[5950,'x'],[6065,'s'],[6151,'h'],[6285,'m'],[6405,'s'],[6491,'m'],[6610,'h'],[6744,'x'],[6855,'m'],[6975,'l'],[7130,'l'],[7284,'m'],[7400,'m'],[7518,'n']],[208,1088,1958,2788,4558,5408,6278,7158],[648,1508,2388,3188,4538,5388,6248,7108],'stronghold'),
 terrain(district('syd','Harbour Bridge Assault',8,[[408,'m','cache'],[525,'m','tank'],[644,'l'],[798,'s','tank'],[1108,'L','LUNA PARK|arch'],[1411,'m'],[1774,'h','cache'],[1911,'l'],[2066,'x'],[2182,'h'],[2576,'h'],[2714,'n'],[2786,'s'],[2870,'L','TOWN HALL|tower'],[3141,'m'],[3259,'m'],[3375,'x'],[3491,'m'],[3976,'h'],[4113,'l'],[4270,'h'],[4405,'h'],[4833,'L','ST MARY\'S CATHEDRAL|twin'],[5073,'s','tank'],[5158,'x'],[5473,'m','tank'],[5590,'h'],[5724,'x','radar'],[5838,'l'],[6267,'s'],[6350,'l'],[6505,'l'],[6659,'L','CROWN SYDNEY|needle'],[7005,'x'],[7119,'l'],[7272,'m'],[7392,'h']],[228,988,1698,2388,3078,3818,4508,5248,6018,6688,7448],[598,1308,2018,2738,3428,4138,4908,5608,6308,7088],'district',3840),[[0,0],[388,0],[892,0],[1094,11],[1537,11],[1760,22],[2326,22],[2562,33],[3617,33],[3962,44],[4549,44],[4819,44],[5280,44],[5459,44],[6002,44],[6253,44],[6863,44],[6991,44],[7680,44]]),
 district('syd','Myrmex Arena',4,[[528,'l'],[988,'m'],[1408,'h'],[1848,'t'],[2228,'s'],[2628,'l'],[3088,'m'],[3498,'s']],[358,858,1288,2108,2958,3378],[388,1268,2078,2948],'boss')
].map((b,i)=>({...b,wind:([1,-1,1,-1,1] as const)[i]}));
// ---- Mexico City (MEX rework scaffold, docs/MEX_REWORK.md) ----
// Nine route levels plus the secret Xochimilco, as placeholders drawn with cityLevel() and the existing presets. Names, screens, kind,
// growth, exits and the rejoin are final; the layouts and each level's one new mechanic come in the later cards. Tlézcatl plays here.
const MEX_ROW='s,m,h,_,l,s,m,_,h,r,_,n,s,m,_',MEX_TALL='x,n,l,x,h,_,n,x,l,n,_',MEX_LOW='r,s,r,m,_,r,s,m,s,_';
const mexRep=(unit:string,n:number)=>Array(n).fill(unit).join(',');

// ---- Mexico City Act 1 (MEX rework card 3): Templo Mayor, the Zócalo, La Merced and Tepito ----
// An open hall: a roof beam raised on slim pillars that can be hit but are not solid (the kaiju walks in under the roof), so a pillar never walls off what is inside.
function hallParts(w:number,h:number,beam:number,pillars:number):Part[]{return [...Array.from({length:pillars},(_,i)=>({x:Math.round(i*(w-14)/(pillars-1)),w:14,top:h-beam,spire:true})),{x:0,w,top:h,base:h-beam}];}
const COLONIAL='r,m,s,_,h,r,_,m,s,r,_,s,m,r,_';
// Level 1. Templo Mayor: the kaiju starts at the bottom of the excavation, below street level. A ruined temple gateway stands across the pit: climb its piers and walk
// the top (the first lesson is climbing) or walk under it and up the rubble ramp at the east end (the fallback, so a player who cannot climb is never stuck). Then east along
// Calle Moneda and Seminario, colonial blocks leaning on their foundations (some already tilted; the ground gives way under a heavy landing, `sinking`).
function mexTemplo():BlockDef{
 const P=MEX1.pit,D=P.depth,START=240;
 let b=cityLevel('mex','Templo Mayor',7,'district',`>${P.x1+P.exit+80},${mexRep(COLONIAL,6)}`,[],{startStage:1,cap:1,tier:1});
 // The street dips into the excavation (a steep west wall), runs flat across the floor under the stone platform and climbs back to the street just past the east rim.
 b=terrain(b,[[0,0],[P.x0,0],[P.x0+P.wall,-D],[P.x1,-D],[P.x1+P.exit,0]]);
 // The excavation is bare stone: no street junk, parked cars, crowds or hydrants in or just beside it.
 const lim=sc(P.x1+P.exit+40);
 b={...b,buildings:b.buildings.filter(x=>!(x.x<lim&&(x.kind==='tiny'||x.role==='hydrant'))),street:b.street.filter(x=>x>lim),cars:b.cars.filter(x=>x>lim)};
 // The platform: the Templo Mayor's stone base, standing on the pit floor from slabX to the east rim, its roof a good way above the street. A rubble ramp climbs to near its top.
 const slab=scaled({x:P.slabX,w:P.x1-P.slabX,h:P.slabH,hp:1400,value:250,kind:'large',label:'',color:'#8d8a78',deco:'ruinwall'});
 // A few colonial blocks start out leaning (the ones tall enough to topple: only those can fall the way they lean).
 const tilt=[-4,3,-3.5,4.5,-2.5,3.5];let li=0;
 const buildings=[slab,...b.buildings].map(x=>x.kind==='medium'&&!x.landmark&&!x.deco&&x.h>=sc(200)&&x.x>sc(P.x1+P.exit+120)&&x.x<sc(4200)&&li++%2===0?{...x,lean:tilt[(li>>1)%tilt.length]}:x);
 return {...b,buildings,spawn:sc(START),pit:{x0:sc(P.x0),x1:sc(P.x1),floor:sc(D),slabX:sc(P.slabX),slabH:sc(P.slabH),ramp:sc(P.ramp),short:P.short},sinking:true,volcano:1,police:true,air:[sc(3600)],
  units:[['patrol',sc(2300)],['police',sc(3000)],['patrol',sc(4200)]]};
}
// Level 2. The Zócalo: a giant open plaza with no cover to speak of (a barricade line, parked buses, the flag's plinth), the Palacio Nacional at its east end with the police
// command post in its courtyard, and the Metropolitan Cathedral standing at the plaza's west edge, leaning towards the palace: bring it down and it falls across the target. The
// Bandera Monumental's mast stands at the plaza's west entrance: lift it and it is a long-reach club and a spear.
function mexZocalo():BlockDef{
 const T=3660,POLE=2640,CATH_X=2860;
 let b=cityLevel('mex','Zócalo',7,'stronghold',`${mexRep(MEX_ROW,3)}`,[],{startStage:1,cap:1,tier:2},{target:T,ring:[-520,-300,-60,220,420]});
 const theme=cityById('mex'),cath=(()=>{const c=scaled({...BUILDING_PRESETS.L,x:CATH_X,label:'CATEDRAL METROPOLITANA',color:'#cdbf9f',landmark:true,shape:'twin'});return {...c,parts:shapeParts('twin',theme.style,c.w,c.h),lean:LEAN.landmarkTilt};})();
 const pz=sc(POLE),near=(x:number,w=0)=>x+w>pz-FLAG.clear&&x<pz+FLAG.clear;
 // Parked buses and a stage across the plaza are the only cover; the plinth is bare.
 const cars=[...b.cars.filter(x=>!near(x,60)),...[3000,3300,3900,4100].map(sc)].sort((p,q)=>p-q);
 b={...b,cars,street:b.street.filter(x=>!near(x,8)),buildings:[...b.buildings.filter(x=>!near(x.x,x.w)),cath]};
 return {...b,pole:pz,volcano:1,target:{x:sc(T),label:'PALACIO NACIONAL',art:'palace'},police:true,air:[sc(3000),sc(5200)],
  units:[['patrol',sc(1500)],['police',sc(2200)],['soldier',sc(4300)],['patrol',sc(5000)]]};
}
// Level 3. La Merced and Tepito: colonial blocks, then market rows (stalls joined by tarps: fire runs along a canopy, not across the street), the Metro running underneath, the
// market hall with the crystal under its roof (the cap lifts to 2) and acid seeps in the storm drains. The Guardia Nacional rolls in at the exit.
function mexMerced():BlockDef{
 const HALL=3720,HALL_W=360,HALL_H=150,CRYSTAL=HALL+HALL_W/2;
 let b=cityLevel('mex','La Merced and Tepito',7,'district',`>400,r,m,s,_,h,r,_,>3040,r,m,_,s,>5420,r,s,m,_,>6180,s,m,r`,[],{startStage:1,cap:1,capLift:2,tier:2});
 // Market rows: stalls with room between them (wider than the ordinary fire reach, so only the canopy carries the flame), each run its own tarp.
 const run=(id:number,x0:number,n:number,color:string)=>Array.from({length:n},(_,i)=>({x:sc(x0)+i*(TARP.stallW+Math.round(TARP.gap*.62)),w:TARP.stallW,h:TARP.stallH+(i%2?6:0),hp:TARP.hp,value:50,kind:'medium' as const,label:'',color:i%2?color:'#d9a441',deco:'mstall',tarp:id}));
 const stalls=[...run(1,1560,5,'#c2402b'),...run(2,2330,4,'#3f7fa6'),...run(3,4400,4,'#c2402b'),...run(4,5030,3,'#5e9a58')];
 const hall=scaled({x:HALL,w:HALL_W,h:HALL_H,hp:700,value:400,kind:'large',label:'',color:'#9c8466',deco:'mercado',parts:hallParts(HALL_W,HALL_H,40,4)});
 b={...b,buildings:[...b.buildings,...stalls,hall]};
 b=clearClutter(b,[[HALL-120,HALL+HALL_W+120]]);
 // Seeps in the storm drains: beside the foot of a building (acid pools against its base), one by each market row, one by the hall approach.
 const edges=b.buildings.filter(x=>x.kind!=='tiny'&&x.deco!=='mercado').sort((p,q)=>p.x-q.x),cand:number[]=[];
 for(let i=1;i<edges.length;i++){const a=edges[i-1].x+edges[i-1].w,g=edges[i].x-a;if(g>=sc(70)&&a>sc(500)&&a<levelWidth(b)-sc(500))cand.push(g<sc(160)?Math.round(a+g/2):a+sc(30));}
 const far=cand.filter(x=>Math.abs(x-sc(CRYSTAL))>sc(300)),seeps=Array.from({length:Math.min(8,far.length)},(_,i)=>far[Math.floor(i*far.length/Math.min(8,far.length))]);
 b=clearProps(b,seeps,sc(40));
 return {...b,subway:[[portalGap(b,sc(1350)),portalGap(b,sc(5300))]],crystal:sc(CRYSTAL),seeps,volcano:1,guard:true,police:true,air:[sc(3000)],swat:[sc(2900),sc(4400)],
  units:[['patrol',sc(1800)],['police',sc(3300)],['soldier',sc(5200)]]};
}

// ---- Mexico City Act 2 (MEX rework card 4): Alameda and Bellas Artes, Paseo de la Reforma, Chapultepec ----
// Consecutive solid, ordinary buildings (no landmark, role or deco) with `min`..`max` px of street between them, between x `lo` and `hi`: the gaps a banner is strung across and a float stands in.
function gapPairs(b:BlockDef,min:number,max:number,lo:number,hi:number):[BuildingSpec,BuildingSpec][]{
 const e=b.buildings.filter(x=>x.kind!=='tiny'&&!x.landmark&&!x.role&&!x.deco).sort((p,q)=>p.x-q.x),out:[BuildingSpec,BuildingSpec][]=[];
 for(let i=1;i<e.length;i++){const g=e[i].x-(e[i-1].x+e[i-1].w);if(g>=min&&g<=max&&e[i-1].x+e[i-1].w>lo&&e[i].x<hi)out.push([e[i-1],e[i]]);}return out;}
const spread=<T>(xs:T[],n:number):T[]=>{const k=Math.min(n,xs.length);return Array.from({length:k},(_,i)=>xs[Math.floor(i*xs.length/k)]);};
// Park trees along [x0,x1] (authored x) except the `skip` ranges and any spot on a slope, in water or on a ramp (when the level has terrain).
function parkTrees(x0:number,x1:number,skip:[number,number][],seed0:number,ground?:[number,number][]):BuildingSpec[]{
 let seed=seed0;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;},out:BuildingSpec[]=[];
 for(let x=x0;x<x1;x+=13+Math.floor(rnd()*20)){const sx=sc(x);
  const h=64+Math.floor(rnd()*44),col=['#4f7d4a','#5c8a4e','#436f43'][Math.floor(rnd()*3)];
  if(skip.some(([a,z])=>x+30>a&&x<z))continue;
  if(ground&&(Math.abs(profileY(ground,sx)-profileY(ground,sx+sc(30)))>1||Math.abs(profileY(ground,sx)-profileY(ground,sx-sc(30)))>1||profileY(ground,sx)>CONFIG.ground+4))continue;
  out.push(scaled({x,w:27,h,hp:10,value:15,kind:'tiny' as const,label:'',color:col,prop:'tree'}));}
 return out;}
const fountain=(x:number)=>scaled({x,w:96,h:34,hp:60,value:60,kind:'tiny' as const,label:'',color:'#9aa69a',deco:'fountain'});
// Level 4. Alameda and Bellas Artes: colonial rows under papel picado (strings across the cross streets: the one place fire jumps the street), Bellas Artes (a dome the lake bed
// has already swallowed to its shoulders) with an acid seep beside it, the Alameda's trees and green-running fountains, the Torre Latinoamericana (a tall climbable landmark) and the
// Guardia's soldiers and APCs in the avenues.
function mexAlameda():BlockDef{
 const BELLAS=2000,TORRE=4180,FOUNT=[2880,3540],theme=cityById('mex');
 let b=cityLevel('mex','Alameda and Bellas Artes',7,'district',`>400,r,m,s,_,h,r,_,m,s,r,_,>${BELLAS},L,_,>4560,m,s,_,h,r,_,s,m,r,_,m,h,s,_,r,m`,['PALACIO DE BELLAS ARTES|dome'],{startStage:2,cap:2,tier:2});
 const ts=scaled({...BUILDING_PRESETS.L,x:TORRE,h:640,label:'TORRE LATINOAMERICANA',color:'#a9a9a0',landmark:true,shape:'tower'}),torre={...ts,parts:shapeParts('tower',theme.style,ts.w,ts.h)};
 const dome=b.buildings.find(x=>x.landmark&&x.shape==='dome')!;
 const trees=parkTrees(2450,4120,[[FOUNT[0]-20,FOUNT[0]+110],[FOUNT[1]-20,FOUNT[1]+110],[TORRE-20,TORRE+210]],11);
 b={...b,buildings:[...b.buildings,torre,...FOUNT.map(fountain),...trees]};
 b=clearClutter(b,[[TORRE-40,TORRE+240]]);
 // The strings: across the cross streets between two ordinary buildings, well wider than the ordinary fire reach, so only the paper carries the flame.
 const banners=spread(gapPairs(b,sc(200),sc(460),sc(500),levelWidth(b)-sc(400)),6).map(([l,r])=>[l.x+l.w,r.x,Math.max(sc(70),Math.min(sc(150),Math.round(Math.min(l.h,r.h)*.6)))] as [number,number,number]);
 // Seeps in the storm drains along the street (beside the foot of a building, so the acid pools against its base); the first is the one by Bellas Artes (its burst drops the dome).
 const edges=b.buildings.filter(x=>x.kind!=='tiny'&&!x.deco).sort((p,q)=>p.x-q.x),cand:number[]=[];
 for(let i=1;i<edges.length;i++){const a=edges[i-1].x+edges[i-1].w,g=edges[i].x-a;if(g>=sc(70)&&a>sc(500)&&a<levelWidth(b)-sc(500)&&!edges[i-1].landmark&&Math.abs(a-(dome.x+dome.w))>sc(300))cand.push(g<sc(160)?Math.round(a+g/2):a+sc(30));}
 const seeps=[dome.x+dome.w+sc(36),...spread(cand,4)];
 b=clearProps(b,seeps,sc(40));
 return {...b,banners,seeps,domeSeep:0,volcano:2,guard:true,police:true,air:[sc(2400),sc(4800)],
  units:[['soldier',sc(1400)],['patrol',sc(2300)],['apc',sc(3300)],['soldier',sc(3900)],['soldier',sc(5000)],['apc',sc(5600)],['soldier',sc(6100)]]};
}
// Level 5. Paseo de la Reforma: glass towers down a long straight avenue under the Día de Muertos parade (floats stand where the barricades would, the army's tanks sheltering
// behind them, an acid seep under each), El Ángel on its column mid-avenue (break it and it falls along the avenue, on the convoy parked in its lane) and Campo Marte at the end.
// The level reads west to east like every level, so the parade heads towards the screen's west and Campo Marte is the east end.
function mexReforma():BlockDef{
 const T=6000,ANGEL_X=3250,theme=cityById('mex');
 let b=cityLevel('mex','Paseo de la Reforma',8,'stronghold',
  `>400,u,x,_,h,l,_,L,_,x,n,u,_,m,h,_,>3560,u,h,_,L,_,x,l,_,n,x,h,_,u,l,_,h,x,u,_,m,l,h,_,n,x,u,l`,['TORRE MAYOR|tower','TORRE REFORMA|tower'],{startStage:2,cap:2,tier:3},{target:T,ring:[-840,-640,-440,-190,180,460]});
 // The floats: every barricade is a parade float (its own colour set), and more stand in the avenue's cross streets where there is room for a float and a tank behind it.
 const P=MEX2.parade;let f=0;
 const skin=(x:BuildingSpec):BuildingSpec=>({...x,label:'',deco:'mfloat',color:P.colors[f++%P.colors.length],w:P.w,h:P.h});
 b={...b,buildings:b.buildings.map(x=>x.label==='BARRIER'?skin(x):x)};
 // Spots in the street (between any two solid buildings, landmarks included) with room for a float and a tank behind it, outside the target's ring, the column's fall and the first screen.
 const solid=b.buildings.filter(x=>x.kind!=='tiny').sort((p,q)=>p.x-q.x),spots:number[]=[],room=P.w+sc(115);
 for(let i=1;i<solid.length;i++){let x=solid[i-1].x+solid[i-1].w+sc(10);while(x+room<=solid[i].x-sc(10)){if(x>sc(900)&&x<sc(T-900)&&Math.abs(x-sc(ANGEL_X))>ANGEL.length+sc(100))spots.push(x);x+=room+sc(150);}}
 const extra=spread(spots,9).map(x=>skin({...BUILDING_PRESETS.b,x,label:'BARRIER',color:'#fff'}));
 // El Ángel: the Independence Column, an `angel`-shaped landmark ANGEL.length tall: it falls through the ordinary topple, the way it was hit, crushing a span as long as it is tall.
 const ang={...BUILDING_PRESETS.L,x:sc(ANGEL_X),w:ANGEL.w,h:ANGEL.length,hp:520,value:900,label:'EL ÁNGEL',color:'#d8cfb4',landmark:true,shape:'angel'};
 b={...b,buildings:[...b.buildings,...extra,{...ang,parts:shapeParts('angel',theme.style,ang.w,ang.h)}]};
 b=clearClutter(b,[[ANGEL_X-60,ANGEL_X+110]]);
 // A tank behind each float and an acid seep under it, in the glorietas.
 const floats=b.buildings.filter(x=>x.deco==='mfloat').sort((p,q)=>p.x-q.x),solids=b.buildings.filter(x=>x.kind!=='tiny'&&x.deco!=='mfloat'),armour:number[]=[];
 for(const fl of floats){const x=fl.x+fl.w+sc(50);if(Math.abs(x-sc(T))>sc(900)&&Math.abs(x-sc(ANGEL_X))>sc(700)&&!solids.some(o=>x+sc(60)>o.x&&x-sc(60)<o.x+o.w)&&!floats.some(o=>o!==fl&&x+sc(60)>o.x&&x-sc(60)<o.x+o.w))armour.push(x);}
 const tanks=spread(armour,6),seeps=tanks.slice();
 b=clearProps(b,seeps,sc(40));
 // The convoy parked in El Ángel's lane (the fall's span): armour and cars the column crushes.
 const lane=[3000,3110,3390,3500].map(sc);
 return {...b,seeps,angel:sc(ANGEL_X),catrinas:true,volcano:2,
  target:{x:sc(T),label:'CAMPO MARTE',art:'campo'},guard:true,police:true,
  units:[...tanks.map(x=>['tank',x] as ['tank',number]),['soldier',sc(1200)],['apc',sc(1700)],['soldier',sc(2300)],['soldier',sc(2650)],['apc',lane[0]],['tank',lane[1]],['apc',lane[2]],['soldier',lane[3]],['soldier',sc(4300)],['apc',sc(4700)],['soldier',sc(6700)],['tank',sc(7000)]],
  garrison:[['tank',-560],['tank',-400],['soldier',-300],['soldier',-240],['emplacement',-170],['soldier',250],['tank',330],['soldier',390],['apc',470],['artillery',600],['emplacement',700]],air:[sc(2600),sc(4400)]};
}
// Level 6. Chapultepec: there and back from the park gates in mid-map. East of the gates the zoo's pens, the Museo Nacional de Antropología and the castle's hill (a rock outcrop you climb,
// the crystal on its top, the Guardia dug in on the slopes) with the Sun Stone standing beside the crystal; then the lake (over a Stage 2 kaiju's head, wading depth at Stage 3, the
// Reservoir's rule) and the east exit to Xochimilco beyond it; the west exit leads on to Ciudad Universitaria. Ash starts to fall once the kaiju is past the castle.
function mexChapultepec():BlockDef{
 const START=3840,W=8*960,CASTLE=5530,CRYSTAL=5800,STONE_X=5905,L=MEX2.lake,theme=cityById('mex');
 let b=cityLevel('mex','Chapultepec',8,'district',`>400,r,m,s,_,h,r,_,m,s,_,r,m,_,>3150,h,m,_`,[],{startStage:2,cap:2,capLift:3,tier:3});
 const D:[number,number|null][]=[[0,null],[5300,null],[5500,-56],[6000,-56],[6180,null],[L.x0,null],[L.x0+140,L.depth],[L.x1-140,L.depth],[L.x1,null],[W,null]];
 const ground:[number,number][]=D.map(([x,d])=>[sc(x),d===null?CONFIG.ground:d>0?CONFIG.ground+6+d:CONFIG.ground+Math.round(d*CONFIG.cityScale)]);
 const waterLine=CONFIG.ground+6;
 const pens=[4150,4320,4490].map(x=>hall(x,150,52,'','#7a6a4a','zoopen',140));
 const museum=scaled({x:4800,w:440,h:150,hp:700,value:400,kind:'large' as const,label:'MUSEO NACIONAL DE ANTROPOLOGÍA',color:'#cbbd98',deco:'museo',parts:hallParts(440,150,40,5)});
 const cs=scaled({...BUILDING_PRESETS.L,x:CASTLE,h:300,label:'CASTILLO DE CHAPULTEPEC',color:'#c3b48d',landmark:true,shape:'dome'}),castle={...cs,parts:shapeParts('dome',theme.style,cs.w,cs.h)};
 const solids=[...pens,museum,castle],trees=parkTrees(150,7400,[[CASTLE-40,CASTLE+230],[CRYSTAL-120,STONE_X+160],[START-170,START+170],[3100,3400],...solids.map(o=>[o.x/CONFIG.cityScale-20,(o.x+o.w)/CONFIG.cityScale+20] as [number,number])],7,ground);
 b=clearClutter(b,[[300,W]]);
 b={...b,buildings:[...b.buildings.filter(x=>x.role!=='hydrant'),...solids,...trees]};
 return {...b,ground,start:sc(START),water:[[sc(L.x0),sc(L.x1),waterLine]],bands:true,
  // A boom of chained rowboats across the lake (HKG card 2b): it keeps a swimmer off the Xochimilco exit; a wading Stage 3 Heavies through.
  // East of the middle, past the longest glide Myrmex can make off the west shore.
  booms:[[sc(L.x0+740),'boom']],
  ramps:[[5500,5300],[6000,6180]].map(([a,z])=>[sc(Math.min(a,z)),sc(Math.max(a,z))] as [number,number]),
  crystal:sc(CRYSTAL),stone:sc(STONE_X),zoo:[4200,4280,4360,4440,4520,4600].map(sc),lakeGreen:[[sc(L.x0),sc(L.x0+300)],[sc(L.x1-300),sc(L.x1)]],
  volcano:2,ashLate:sc(CASTLE+200),guard:true,police:true,
  cars:[],street:[...b.street].sort((p,q)=>p-q),
  units:[['soldier',sc(1500)],['apc',sc(2200)],['soldier',sc(3000)],['soldier',sc(5330)],['apc',sc(5420)],['soldier',sc(6060)],['tank',sc(6140)],['soldier',sc(4100)],['soldier',sc(6900)],['apc',sc(7300)]],air:[sc(3000),sc(5000)],
  exits:{west:'Ciudad Universitaria',east:'Xochimilco'}};
}

// ---- Mexico City Act 3 (MEX rework card 6): Ciudad Universitaria and Calzada de Tlalpan ----
// `n` storm-drain spots from sc(x0) to sc(x1): the gaps between solid buildings (so the acid pools against a wall), topped up with open street where there are too few.
function seepSpots(b:BlockDef,x0:number,x1:number,n:number):number[]{
 const lo=sc(x0),hi=sc(x1),edges=b.buildings.filter(x=>x.kind!=='tiny'&&!x.deco).sort((p,q)=>p.x-q.x),cand:number[]=[];
 for(let i=1;i<edges.length;i++){const a=edges[i-1].x+edges[i-1].w,g=edges[i].x-a;if(g>=sc(70)&&a>lo&&a<hi)cand.push(g<sc(160)?Math.round(a+g/2):a+sc(30));}
 const out=spread(cand,n);
 for(let k=0;out.length<n&&k<n*16;k++){const x=Math.round(lo+(hi-lo)*(k+.5)/(n*16));if(!out.some(v=>Math.abs(v-x)<sc(100))&&!edges.some(o=>x+sc(40)>o.x&&x-sc(40)<o.x+o.w))out.push(x);}
 return out.sort((p,q)=>p-q);}
// Level 7. Ciudad Universitaria: Insurgentes Sur and its Metrobús lane (buses), the Periférico's double-deck freeway on the Pedregal (troops on the lower deck), then UNAM: the Central
// Library's mosaic tower and the Estadio Olímpico. Seeps burst on their own, a run of them one after another along Insurgentes and another on the lava field under UNAM (Belial is close);
// the ground on the Pedregal is dark volcanic rock where Tlézcatl's lava pools last. Ash falls (volcano 3). Act 3's busiest hazards are here, so the military is light.
function mexCU():BlockDef{
 const M=MEX3.cu,F=M.freeway;
 let b=cityLevel('mex','Ciudad Universitaria',8,'district',
  `>400,x,n,l,_,h,x,_,n,l,x,_,h,n,_,>${F[1]+M.approach+60},x,n,_,>${M.library},L,_,h,x,l,_,n,x,_,>${M.stadium},L,_,n,h,x,_,l,n,x,_,h,n`,['BIBLIOTECA CENTRAL|tower','ESTADIO OLÍMPICO|dome'],{startStage:3,cap:3,tier:4});
 // The Periférico's ramps and the deck's footprint are clear of buildings (the SF freeway's rule); the library's plaza is open street.
 b=clearClutter(b,[[F[0]-M.approach,F[1]+M.approach]],true);
 b=clearClutter(b,[[M.library-80,M.library+260]]);
 // A run of drains along Insurgentes and another across the lava field: they go off in list order, one after another, as if something were moving underneath.
 const seeps=[...seepSpots(b,M.run[0].x0,M.run[0].x1,M.run[0].n),...seepSpots(b,M.run[1].x0,M.run[1].x1,M.run[1].n)];
 b=clearProps(b,seeps,sc(40));
 const cars=b.cars.filter(x=>!seeps.some(v=>Math.abs(v-x)<sc(60)));
 return {...b,cars,seeps,seepsAuto:true,rock:M.rock.map(([a,z])=>[sc(a),sc(z)] as [number,number]),volcano:3,guard:true,police:true,
  // Insurgentes' Metrobús lane: buses in a row down the avenue's west half.
  buses:[700,1050,1400,1750].map(sc),
  elevated:[sc(F[0]),sc(F[1])],elevatedLook:'freeway',elevatedDecks:2,approach:sc(M.approach),
  deckUnits:[['soldier',sc(F[0]+300)],['apc',sc(F[0]+800)],['soldier',sc(F[0]+1300)]],
  air:[sc(2600),sc(5200)],units:[['soldier',sc(1000)],['patrol',sc(1700)],['apc',sc(2000)],['soldier',sc(4500)],['soldier',sc(5400)],['apc',sc(6700)]]};
}
// Level 8. Calzada de Tlalpan: south down the avenue. The Tren Ligero runs on its own track along the open stretch (grab a train at Stage 3), a convoy waits on a hollowed stretch of the road
// (the acid has eaten the ground: a heavy landing drops it into the pit), and the army's last line stands round the field HQ with its barricades on another sinkhole. The full military,
// heavier than level 7. When the HQ falls Popocatépetl erupts (volcano 3 -> 4); a few troops stand between the HQ and the exit for the first volcanic Eruption.
function mexTlalpan():BlockDef{
 const M=MEX3.tlalpan,T=M.T,[L0,L1]=M.tren;
 let b=cityLevel('mex','Calzada de Tlalpan',8,'stronghold',
  `>400,s,m,h,_,l,s,m,_,h,r,_,>${L1+160},s,m,_,h,l,_,>4380,m,s,_,>${T+640},h,m,s,_,l,r,m,_,h,s`,[],{startStage:3,cap:3,tier:4},{target:T,ring:[-760,-560,-330,-170,190,420]});
 // The Tren's right of way is open street (stations at each end); everything solid is cleared off it.
 b=clearClutter(b,[[L0-60,L1+60]],true);
 // The sinkholes: the convoy's stretch and the car park (marked in the road), and one under the HQ's barricade ring: wherever its west walls stand.
 const ring=b.buildings.filter(x=>x.label==='BARRIER'&&x.x>=sc(T+M.wall.x0-120)&&x.x<=sc(T+M.wall.x1+120)),wx0=ring.length?Math.min(...ring.map(x=>x.x))-sc(12):sc(T+M.wall.x0),wx1=ring.length?Math.max(...ring.map(x=>x.x+x.w))+sc(12):sc(T+M.wall.x1);
 const sinkholes:[number,number][]=[...M.holes.map(([a,z])=>[sc(a),sc(z)] as [number,number]),[wx0,wx1]].sort((p,q)=>p[0]-q[0]);
 b=clearClutter(b,M.holes.map(([a,z])=>[a,z] as [number,number]));
 // A convoy of cars stops on the first hollow, and a line of cars in the car park.
 const hx=M.holes[0],cars=[...b.cars.filter(x=>!(x>sc(hx[0])&&x<sc(hx[1]))),...[hx[0]+60,hx[0]+200,hx[0]+340].map(sc)].sort((p,q)=>p-q);
 return {...b,cars,sinkholes,tren:[sc(L0),sc(L1)],volcano:3,volcanoOn:'target',
  target:{x:sc(T),label:'FIELD HQ',art:'command'},guard:true,police:true,
  // The full military down the avenue; the convoy sits on the first sinkhole; a few troops stand between the HQ and the exit.
  units:[['tank',sc(1500)],['apc',sc(2700)],['tank',sc(hx[0]+120)],['apc',sc(hx[0]+260)],['soldier',sc(hx[0]+380)],['artillery',sc(4300)],
   ['soldier',sc(T-1100)],['tank',sc(T-950)],['emplacement',sc(T-900)],['soldier',sc(T+720)],['apc',sc(T+1000)],['soldier',sc(T+1280)],['helicopter',sc(2400),620]],
  garrison:[['tank',-420],['emplacement',-230],['soldier',250],['tank',330],['apc',470],['artillery',600]],air:[sc(2000),sc(4200)]};
}
// Level 9. Estadio Azteca: two screens of the stadium's concourse (the last military push, standing at the upper tier's height), then the bowl: the stands step DOWN through the lower tier to the
// pitch and back up the other side to a long upper tier. Passing `finale.wake` splits the pitch at centre field and Belial comes up out of the drain. `finale.flood` (src/config.ts FLOOD): at each
// health break acid floods the bowl, one tier higher each time (a water band over the whole bowl; the surface starts below the pitch); the rim walkway is a platform one jump over the upper tier.
// The tiers are plain ground profile (terrain never blocks walking); the flood, crusts and rim are runtime state in src/game.ts.
function mexAzteca():BlockDef{
 const A=AZTECA,P=CONFIG.ground,Y2=P-A.upper,Y1=P-A.lower;
 let b=cityLevel('mex','Estadio Azteca',6,'boss',`r,s,m,h,_,s,m,l,_,m,s,h,_,s,m,l,_,r,s,m,_,h,s,m,_`,[],{startStage:3,cap:3,tier:5});
 const W=levelWidth(b),gate=sc(A.gate)-sc(120);
 // Only the concourse has buildings, street spots and parked cars: the bowl is stands and pitch.
 b={...b,buildings:b.buildings.filter(x=>x.x+x.w<=gate),street:b.street.filter(x=>x<gate),cars:b.cars.filter(x=>x<gate-sc(420))};
 const g=A.gate,ground:[number,number][]=[[0,Y2],[sc(g),Y2],[sc(A.lowerTier[0]),Y1],[sc(A.lowerTier[1]),Y1],[sc(A.pitch[0]),P],[sc(A.pitch[1]),P],[sc(A.eastLower[0]),Y1],[sc(A.eastLower[1]),Y1],[sc(A.eastLower[1]+A.riser),Y2],[W,Y2]];
 return {...b,ground,bands:true,water:[[sc(g),W,P+400]],volcano:4,police:true,guard:true,
  finale:{x:sc(A.crack),wake:sc(A.wake),breaks:A.breaks,crack:sc(A.crack),flood:true},
  // The last military push on the concourse, ahead of the wake: armour, artillery, infantry, air cover.
  units:[['soldier',sc(500)],['apc',sc(800)],['tank',sc(1000)],['soldier',sc(1200)],['tank',sc(1500)],['artillery',sc(1700)],['emplacement',sc(1600)],['soldier',sc(1850)],['helicopter',sc(1400),520]],air:[sc(1300)]};
}
// ---- Mexico City secret level (MEX rework card 8): Xochimilco ----
// Level S. Xochimilco: fire on water. West to east: the Tren Ligero's stop and the embarcadero (moored trajineras, food and mariachi boats, crowds that flee down the dock), the long canal
// (wading depth at Stage 3, with a current that drifts the free boats east into a jam against the first chinampa), a chinampa of ahuejotes and huts, a side canal, the island of the dolls
// (atmosphere only: no score, no target), another side canal, a last chinampa and the Tren's stop to leave by. Fire does not cross water, so a burning trajinera is the carrier: set one
// alight (Tlézcatl's lava and flame, or a blazing hut beside the canal) and it burns on as it drifts, lighting the boats it bumps and the chinampa it brushes. Ash floats on the water (volcano 3).
// Light military (the Guardia on boats, a helicopter or two, an emplacement on the dock): a break before the stadium. The canal profile, boats and chinampa soft ground are set here.
function mexXochimilco():BlockDef{
 const X=XOCHI,G=CONFIG.ground,SURF=G+6,D1=SURF+60,D2=SURF+50,W=5*960;
 const CANAL:[number,number][]=[[640,2900],[3380,3660],[4080,4300]],SOFT:[number,number][]=[[2900,3380],[3660,4080],[4300,4560]],ISLE:[number,number]=[3660,4080];
 const ground:[number,number][]=[[0,G],[640,G],[780,D1],[2760,D1],[2900,G],[3380,G],[3460,D2],[3580,D2],[3660,G],[4080,G],[4140,D2],[4240,D2],[4300,G],[W,G]].map(([x,y])=>[sc(x),y] as [number,number]);
 let b=district('mex','Xochimilco',5,[],[100,360,480,560,3000,3140,3300,4380,4480],[],'district');
 // The tree line: tall thin ahuejotes along a chinampa (`tiny` props, but they catch fire, see burnable() in src/game.ts), seeded so the level is the same every build.
 let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
 const trees=(x0:number,x1:number,step:number,value:number)=>{const out:BuildingSpec[]=[];for(let x=x0;x<x1;x+=step+Math.floor(rnd()*14))out.push(scaled({x,w:20,h:78+Math.floor(rnd()*28),hp:60,value,kind:'tiny' as const,label:'',color:['#5f8a4f','#6c9556','#527a45'][Math.floor(rnd()*3)],prop:'ahuejote'}));return out;};
 const hut=(x:number,label='')=>hall(x,58,44,label,'#b99a6a','choza',90);
 const dock=[hall(150,180,64,'ESTACIÓN','#d9d6c8','estacion',260),hall(372,44,46,'','#c0392b','mstall',60),hall(432,44,48,'','#d9a441','mstall',60)];
 const east=hall(4550,170,64,'ESTACIÓN','#d9d6c8','estacion',260);
 const fixtures=[...trees(2906,3370,46,25),hut(3040),hut(3300),...trees(3668,4070,40,0),hut(3860),...trees(4308,4552,44,25),hut(4400)];
 b={...b,buildings:[...dock,east,...fixtures],cars:[]};
 const boat=(x:number,v:'plain'|'food'|'mariachi',m:0|1)=>[sc(x),v,m] as [number,'plain'|'food'|'mariachi',0|1];
 return {...b,startStage:3,cap:3,tier:5,secret:true,ground,water:CANAL.map(([a,z])=>[sc(a),sc(z),SURF] as [number,number,number]),bands:true,
  current:[0,X.current],soft:SOFT.map(([a,z])=>[sc(a),sc(z)] as [number,number]),dolls:[sc(ISLE[0]),sc(ISLE[1])],ashWater:true,volcano:3,fireCap:X.fireCap,
  // The dock's boats are tied up; the rest of the flotilla is adrift, and the last three have already drifted into the jam against the first chinampa.
  trajineras:[boat(720,'plain',1),boat(880,'food',1),boat(1040,'mariachi',1),boat(1500,'plain',0),boat(1860,'mariachi',0),boat(2170,'food',0),boat(2523,'plain',0),boat(2636,'mariachi',0),boat(2749,'food',0)],
  axolotls:[820,1150,1480,1800,2150,2480,3520,4190].map(sc),
  after:'Ciudad Universitaria',secretId:'xochimilco',lore:'THE TREN LIGERO RUNS SOUTH TO THE CANALS.',guard:true,police:true,
  coastguard:[sc(1300),sc(2250)],units:[['soldier',sc(300)],['emplacement',sc(560)],['soldier',sc(3100)],['soldier',sc(3320)],['apc',sc(4420)],['soldier',sc(4500)],['helicopter',sc(1700),540]],air:[sc(2400)]};
}
const MEXICO_CITY:BlockDef[]=[
 // 1. Act 1 (Stage 1, cap 1). Templo Mayor: the pit start, leaning colonial blocks and the only level with the sinking twist (MEX rework card 3).
 mexTemplo(),
 // 2. The Zócalo and the Palacio Nacional: the open plaza, the leaning cathedral and the flagpole.
 mexZocalo(),
 // 3. La Merced and Tepito: the crystal under the market hall lifts the cap to 2, the Guardia Nacional rolls in; tarp runs and acid seeps.
 mexMerced(),
 // 4. Act 2 (Stage 2, cap 2). Alameda and Bellas Artes: papel picado strings that carry fire across the street, the sunk dome with its seep, the Torre Latinoamericana (MEX rework card 4).
 mexAlameda(),
 // 5. Paseo de la Reforma: the Día de Muertos parade, El Ángel's column and Campo Marte at the end.
 mexReforma(),
 // 6. Chapultepec: there and back from mid-map. The castle's crystal lifts the cap to 3 and the Sun Stone stands beside it. West exit leads to Ciudad Universitaria (the main
 // route); the east exit, past the lake, leads to the secret Xochimilco.
 mexChapultepec(),
 // 7. Act 3 (Stage 3, cap 3). Ciudad Universitaria: auto seeps, the Periférico, volcanic ground (MEX rework card 6).
 mexCU(),
 // 8. Calzada de Tlalpan: the Tren Ligero, sinkholes and the field HQ whose fall erupts Popocatépetl.
 mexTlalpan(),
 // 9. Estadio Azteca (boss): two screens of concourse, then the bowl. Belial comes up through the pitch and the acid floods the stands (MEX rework card 7).
 mexAzteca(),
 // Secret. Xochimilco, reached from Chapultepec's east exit; rejoins the route at Ciudad Universitaria (MEX rework card 8).
 mexXochimilco(),
];
// The old five Mexico City blocks, kept verbatim as the off-route fixture city 'mex-classic' (not in CAMPAIGN, never shown in Free Play,
// the map or the records). Each is soft lake-bed ground (`sinking`), as the whole city was before the rework.
const MEX_CLASSIC:BlockDef[]=[
 {...district('mex','Centro Histórico',4,[[400,'l'],[557,'m','tank'],[672,'L','CATEDRAL|twin'],[876,'S'],[1151,'h','cache'],[1287,'m','tank'],[1403,'l'],[1556,'x'],[2128,'L','BELLAS ARTES|dome'],[2350,'x','radar'],[2466,'h','cache'],[2610,'S'],[2850,'h'],[2985,'h'],[3118,'s','tank'],[3206,'L','TORRE LATINO|tower'],[3410,'F'],[3562,'h'],[3697,'n']],[190,640,1260,1780,2320,2940,3500],[380,1220,1740,2300,2930,3490],'district',1920),sinking:true as const},
 {...district('mex','Reforma Avenue',6,[[400,'x'],[512,'h'],[650,'x'],[765,'L','EL ÁNGEL|needle'],[969,'F'],[1166,'x'],[1278,'n'],[1348,'m','cache'],[1464,'x'],[1586,'S'],[1746,'l'],[1899,'l'],[2052,'s','tank'],[2135,'h'],[2564,'l'],[3059,'m','tank'],[3179,'L','TORRE MAYOR|tower'],[3636,'m','cache'],[3751,'x'],[3864,'h'],[4000,'x','radar'],[4122,'S'],[4311,'h'],[4449,'n'],[4518,'m','tank'],[4636,'n'],[4714,'F'],[4891,'L','MONUMENTO A LA REVOLUCIÓN|arch'],[5130,'n'],[5201,'h'],[5557,'n']],[220,870,1470,2010,2670,3270,3930,4580,5400],[520,1190,1660,2330,3010,3550,4240,4770,5440],'district',2880),sinking:true as const},
 {...district('mex','Crystal Bastion',8,[[400,'x'],[516,'l'],[672,'l'],[829,'h'],[965,'x'],[1081,'s'],[1169,'m'],[1287,'x'],[1399,'h'],[1534,'n'],[1606,'h'],[1743,'l'],[1896,'m'],[2016,'h'],[2151,'m'],[2266,'h'],[2399,'h'],[2532,'m'],[2649,'h'],[2782,'m'],[2898,'h'],[3260,'b'],[3550,'b'],[3720,'b'],[4020,'b'],[4260,'b'],[4390,'h'],[4526,'x'],[4639,'x'],[4750,'h'],[4884,'s'],[4971,'s'],[5057,'l'],[5211,'h'],[5344,'m'],[5461,'n'],[5531,'m'],[5646,'m'],[5762,'l'],[5920,'l'],[6078,'h'],[6214,'h'],[6351,'x'],[6466,'l'],[6623,'m'],[6739,'n'],[6807,'x'],[6920,'l'],[7078,'x'],[7194,'m'],[7311,'s'],[7399,'h'],[7535,'n']],[500,1410,2300,3090,4510,5390,6200,7060],[560,1440,2250,3110,4480,5350,6160,7050],'stronghold'),sinking:true as const},
 {...district('mex','Chapultepec Assault',8,[[400,'x'],[514,'h'],[647,'h'],[784,'s','tank'],[1075,'L','CASTILLO DE CHAPULTEPEC|twin'],[1300,'s','tank'],[1386,'m','cache'],[1512,'S'],[1793,'x'],[1909,'h'],[2047,'x'],[2163,'l'],[2327,'F'],[2589,'m'],[2707,'m','cache'],[2827,'L','MUSEO SOUMAYA|dome'],[3254,'n'],[3326,'h'],[3464,'x'],[3577,'m'],[3930,'x','radar'],[4042,'h'],[4175,'m','tank'],[4292,'m','tank'],[4661,'h'],[4794,'L','TORRE REFORMA|tower'],[5043,'h'],[5187,'F'],[5454,'m'],[5574,'m'],[5689,'h'],[5823,'s'],[5917,'S'],[6164,'l'],[6320,'m'],[6440,'l'],[6598,'L','ESTELA DE LUZ|needle'],[6897,'s'],[6982,'n'],[7054,'m'],[7169,'h']],[220,950,1650,2360,3120,4040,4730,5500,6230,6950],[590,1320,2030,2770,3650,4390,5100,5840,6580,7300],'district',3840),sinking:true as const},
 {...district('mex','Tlézcatl Arena',4,[[510,'h'],[940,'m'],[1360,'l'],[1800,'s'],[2220,'t'],[2600,'m'],[3040,'h'],[3450,'s']],[370,820,1670,2480,3330],[390,1240,2080,2930],'boss'),sinking:true as const},
];
// ---- Paris (PAR rework scaffold, docs/PAR_REWORK.md) ----
// Nine route levels plus the secret Versailles, as placeholders drawn with cityLevel() and the existing presets. Names, screens, kind,
// growth, exits and the rejoin are final; the layouts and each level's one new mechanic come in the later cards. Belial plays here.
const PAR_ROW='s,m,m,_,h,m,s,_,m,h,_,l,m,_',PAR_TALL='h,l,m,_,x,h,_,l,s,_',PAR_LOW='r,s,m,s,_';
const parRep=(unit:string,n:number)=>Array(n).fill(unit).join(',');

// ---- Paris Act 1 (PAR rework card 3): Île de la Cité, Le Marais and the Hôtel de Ville, Les Halles and Châtelet ----
// A storm-drain grate at x (world): left where it is on open pavement, moved to the middle of the nearest street gap if it would sit under a solid building.
function grateAt(b:BlockDef,x:number):number{const s=b.buildings.filter(o=>o.kind!=='tiny');return s.some(o=>x+DRAIN.w>o.x-8&&x-DRAIN.w<o.x+o.w+8)?portalGap(b,x):x;}
// Drop the street junk and hydrants standing on a grate (so it reads as a grate and nothing stands on it).
function clearGrates(b:BlockDef,xs:number[]):BlockDef{return {...b,buildings:b.buildings.filter(o=>o.kind!=='tiny'||o.landmark||!(o.prop||o.role==='hydrant')||!xs.some(x=>o.x+o.w>x-DRAIN.w-10&&o.x<x+DRAIN.w+10))};}
// Level 1. Île de la Cité: the kaiju starts waist-deep in the Seine at the foot of the embankment, in the mouth of a sewer outfall, police boats out on the river. Up the
// bank onto the lower quay, up the quay wall to the street (the step is walkable; a hop or a climb works too), then east across the island: Notre-Dame (the rebuilt
// spire between its towers), the Sainte-Chapelle and the Palais, then the Pont Neuf over the river's other arm to the Right Bank. Three pairs of drains: one from the quay
// to behind Notre-Dame, one along the island, one under the Seine past the Pont Neuf.
function parCite():BlockDef{
 const R=PAR1.river,Q=PAR1.quay,P=PAR1.pont,G=CONFIG.ground,S=G+R.surface,CHAP=3660,START=950;
 let b=cityLevel('par','Île de la Cité',7,'district',`>1600,r,s,m,_,>2200,L,_,m,s,r,_,s,m,_,>3800,s,r,m,_,s,m,r,_,>${P.bridge[1]+60},r,s,m,_,s,r`,['NOTRE-DAME|twin'],{startStage:1,cap:1,tier:1});
 // The ground in world units: the river's bed (deep out west, wading at the outfall), the bank up to the lower quay, the quay wall's step to the street, then the Pont Neuf's arm of the river.
 const ground:[number,number][]=[[0,S+R.deep],[sc(R.wadeFrom-80),S+R.deep],[sc(R.wadeFrom),S+R.wade],[sc(R.shore),S+R.wade],[sc(R.x1),G+sc(Q.drop)],[sc(Q.step),G+sc(Q.drop)],[sc(Q.step+20),G],
  [sc(P.water[0]),G],[sc(P.water[0]+50),S+P.depth],[sc(P.water[1]-50),S+P.depth],[sc(P.water[1]),G],[sc(7*960),G]];
 // Notre-Dame: the twin towers, the nave between them and the rebuilt spire rising over the nave (a hittable spire part, drawn by src/game.ts drawPar1).
 const nd=b.buildings.find(x=>x.landmark)!,bw=nd.w-7,spire={x:Math.round(bw/2-3),w:6,top:Math.round(nd.h*1.08),base:Math.round(nd.h*.55)-2,spire:true};
 const chapelle=hall(CHAP,100,250,'SAINTE-CHAPELLE','#c2b48f','chapelle',380);
 b={...b,buildings:[...b.buildings.map(x=>x===nd?{...x,parts:[...x.parts!,spire]}:x),chapelle]};
 // Nothing stands, parks or walks in the river, on the bank or on the quay wall's step; the Pont Neuf's water likewise.
 b=clearClutter(b,[[0,Q.step+60],[P.water[0]-40,P.water[1]+40]]);
 b={...b,street:b.street.filter(x=>x>sc(R.x1+40)&&!(x>sc(P.water[0]-60)&&x<sc(P.water[1]+60))),cars:b.cars.filter(x=>x>sc(Q.step+80)&&!(x>sc(P.water[0]-500)&&x<sc(P.water[1]+60)))};
 const drains=([[1330,2720],[3320,4220],[4900,6536]] as [number,number][]).map(([a,z])=>[grateAt(b,sc(a)),grateAt(b,sc(z))] as [number,number]);
 b=clearGrates(b,drains.flat());
 return {...b,ground,spawn:sc(START),water:[[0,sc(R.x1),S],[sc(P.water[0]),sc(P.water[1]),S]],bands:true,boats:[sc(300),sc(5650)],
  bridge:{x0:sc(P.bridge[0]),x1:sc(P.bridge[1]),spans:P.spans},bateaux:[[sc(420),1],[sc(5480),1]],drains,swarm:1,response:1,police:true,
  // Act 1 has no gunships (tiers 1 and 2 field none; the placeholders' `air` rockets killed the Stage 1 bot on all three levels).
  units:[['patrol',sc(2500)],['police',sc(3300)],['patrol',sc(5500)],['patrol',sc(5900)]]};
}
// Level 2. Le Marais and the Hôtel de Ville: the Marais' narrow medieval streets (low rooflines, alleys a body wide), then the Place de l'Hôtel de Ville: the target is the
// Hôtel de Ville's long Renaissance-revival front, the police command post in the square, flanked by blocks tall enough to topple onto it. CRS water-cannon trucks join the police.
function parMarais():BlockDef{
 const T=4700,alley='r,~44,s,~44,r,_,s,~40,r,~44,s,~40,m,_';
 const b0=cityLevel('par','Le Marais and the Hôtel de Ville',7,'stronghold',`>400,${alley},${alley},${alley},h,m,_,>5300,m,h,_,s,r,m,_,r,s`,[],{startStage:1,cap:1,tier:2},{target:T,ring:[-800,-660,-520,440,500]});
 // The flanks: two tall blocks just off each end of the facade, tall enough to topple across it.
 const flank=[T-210-130,T+210].map(x=>scaled({...BUILDING_PRESETS.h,x,label:'',color:'#c9b99a'}));
 const b=clearClutter({...b0,buildings:[...b0.buildings,...flank]},[[T-420,T+420]],false);
 const drains=([[1500,2900],[3000,5600]] as [number,number][]).map(([a,z])=>[grateAt(b,sc(a)),grateAt(b,sc(z))] as [number,number]);
 return {...clearGrates(b,drains.flat()),drains,target:{x:sc(T),label:'HÔTEL DE VILLE',art:'mairie'},cannons:3,swarm:1,response:1,police:true,swat:[sc(2600)],
  // The square's police post: officers and patrol cars round the facade (the CRS trucks come on their own, CANNON).
  garrison:[['police',-460],['patrol',-330],['police',-160],['police',180],['patrol',320]],
  units:[['patrol',sc(1500)],['police',sc(2300)],['patrol',sc(3300)]]};
}
// Level 3. Les Halles and Châtelet: the Forum des Halles under its long low wavy canopy (an open hall: the crystal is under it and lifts the cap to 2), Saint-Eustache, the
// Châtelet fountain, the RER under the street, Morris columns and café tables; the first hives on the roofs (one over a police post: burst it and the drones go for the police).
// The Gendarmerie rolls in at the exit.
function parHalles():BlockDef{
 const F=PAR1.forum,CRYSTAL=F.x+F.w/2,FOUNT=5160;
 let b=cityLevel('par','Les Halles and Châtelet',7,'district',`>400,r,m,s,_,h,r,_,m,s,_,>2240,L,_,s,m,_,>${F.x+F.w+200},m,r,_,h,s,_,>${FOUNT+260},r,m,_,s,h,_,r,m`,['SAINT-EUSTACHE'],{startStage:1,cap:1,capLift:2,tier:2});
 const forum=scaled({x:F.x,w:F.w,h:F.h,hp:700,value:400,kind:'large',label:'FORUM DES HALLES',color:'#9aa39a',deco:'canopee',parts:hallParts(F.w,F.h,36,5)});
 // The Fontaine du Palmier: a column with a gilded Victory over a basin (deco `chatelet`, street junk to trample).
 const chatelet=scaled({x:FOUNT,w:70,h:110,hp:60,value:80,kind:'tiny' as const,label:'',color:'#b8b19a',deco:'chatelet'});
 b={...b,buildings:[...b.buildings,forum,chatelet]};
 b=clearClutter(b,[[F.x-120,F.x+F.w+120]]);
 // The hives: on the roofs along the way; the second one's roof stands over the police post.
 const POST=1570,hives=[1122,POST,2714,4343,5468].map(sc);
 return {...b,subway:[[portalGap(b,sc(1300)),portalGap(b,sc(5500))]],crystal:sc(CRYSTAL),hives,swarm:1,response:1,guard:true,police:true,swat:[sc(4400)],
  units:[['police',sc(POST+90)],['police',sc(POST+150)],['patrol',sc(POST+260)],['patrol',sc(3100)],['police',sc(4700)]]};
}
// ---- Paris Act 2 (PAR rework card 4): Opéra and the Grands Boulevards, Champs-Élysées, the Louvre and the Tuileries ----
// Mark the ordinary buildings standing at the authored x spots as iron and glass (IRON in src/config.ts): the modern blocks among the stone.
function ironAt(b:BlockDef,xs:number[]):BlockDef{const at=xs.map(sc);return {...b,buildings:b.buildings.map(o=>o.kind!=='tiny'&&!o.landmark&&!o.deco&&at.some(x=>x>=o.x&&x<o.x+o.w)?{...o,iron:true,color:'#8fa3ab'}:o)};}
// Level 4. Opéra and the Grands Boulevards: long Haussmann rows at one even cornice height (rooftop runs for the Pounce), the Opéra Garnier in its square with one huge
// hive on its roof (HIVE.big), the Galeries Lafayette under its glass dome, two covered passages and a few modern glass blocks: the iron the acid eats fastest.
function parOpera():BlockDef{
 const O=PAR2.opera,G=PAR2.galeries,[P1,P2]=PAR2.passages,theme=cityById('par');
 let b=cityLevel('par','Opéra and the Grands Boulevards',7,'district',
  `>400,m,m,m,_,m,m,h,_,>${P1[0]+P1[1]+50},m,m,m,m,_,>${O.x+O.w+60},m,m,m,_,h,m,_,>${G.x+G.w+50},m,m,m,m,_,h,m,_,>${P2[0]+P2[1]+50},m,m,_,m,s`,[],{startStage:2,cap:2,tier:2});
 const os=scaled({...BUILDING_PRESETS.L,x:O.x,w:O.w,h:O.h,label:'OPÉRA GARNIER',color:'#cbb98e',landmark:true,shape:'dome'}),opera={...os,parts:shapeParts('dome',theme.style,os.w,os.h)};
 const galeries={...hall(G.x,G.w,G.h,'GALERIES LAFAYETTE','#d8ccb0','galeries',560),iron:true};
 const passages=[[P1,'PASSAGE DES PANORAMAS'],[P2,'PASSAGE JOUFFROY']].map(([[x,w],l])=>({...hall(x as number,w as number,96,l as string,'#cbbd98','passage',220),iron:true}));
 b={...b,buildings:[...b.buildings,opera,galeries,...passages]};
 b=clearClutter(b,[[O.x-60,O.x+O.w+40]]);
 // The modern glass blocks: the lone tall block in each run.
 b=ironAt(b,[1300,3800,5300]);
 // The big hive first (on the Opéra's roof), then three ordinary ones down the boulevards.
 return {...b,swarm:2,hives:[sc(O.x+O.w/2),sc(1200),sc(3700),sc(5250)],hiveBig:0,guard:true,police:true,air:[sc(2400),sc(4800)],
  units:[['soldier',sc(1500)],['patrol',sc(2300)],['apc',sc(3400)],['soldier',sc(4000)],['soldier',sc(4900)],['apc',sc(5800)]]};
}
// Level 5. Champs-Élysées: west up the avenue (the level reads west to east, so Concorde is the west end and the Étoile the east): the obelisk on the Place de la Concorde,
// the avenue's Haussmann fronts and chestnut trees, the army's tanks holding it, the Grand Palais as the target (its iron-and-glass nave turned into the army's field HQ:
// art `nave`, iron), and the Arc de Triomphe at the top. The flypast comes in down the avenue from the Étoile every so often, trailing the tricolour.
function parChamps():BlockDef{
 const T=6000,OB=PAR2.obelisk;
 let b=cityLevel('par','Champs-Élysées',8,'stronghold',`>1100,m,m,_,h,m,_,m,m,m,_,h,m,_,m,m,_,m,h,_,m,m,_,>${T+640},m,_,>${PAR2.arc-20},L,_,m`,['ARC DE TRIOMPHE|arch'],{startStage:2,cap:2,tier:3},{target:T,ring:[-860,-660,-480,-330,330,500]});
 const obelisk=hall(OB,30,210,'','#c9a48a','obelisk',260);
 // The chestnuts along the avenue (Central Park's tree rule) in the open stretches.
 const solid=b.buildings.filter(o=>o.kind!=='tiny');
 const trees=parkTrees(300,1050,[[OB-40,OB+70]],5).concat(parkTrees(T-900,T-300,[],9));
 b={...b,buildings:[...b.buildings,obelisk,...trees.filter(t=>!solid.some(o=>t.x+t.w>o.x-4&&t.x<o.x+o.w+4))]};
 b=clearClutter(b,[[OB-60,OB+90]]);
 b=ironAt(b,[3300]);
 return {...b,target:{x:sc(T),label:'GRAND PALAIS',art:'nave',iron:true},flypast:{every:18,size:3},swarm:2,hives:[sc(1500),sc(3000),sc(4600)],guard:true,police:true,air:[sc(2600)],
  units:[['tank',sc(1600)],['soldier',sc(2100)],['apc',sc(2700)],['soldier',sc(3600)],['soldier',sc(4200)],['apc',sc(4700)],['soldier',sc(6900)]],
  garrison:[['tank',-560],['soldier',-380],['emplacement',-260],['soldier',260],['soldier',340],['apc',480]]};
}
// Level 6. The Louvre and the Tuileries: there and back from the Rue de Rivoli in mid-map. East: the Carrousel with the inverted pyramid over the crystal (it lifts the cap to 3), the
// Louvre's wings round the Cour Napoléon and its glass pyramid (iron), then the quays to the east exit (Montparnasse). West: the Tuileries' gardens and the Orangerie, then the Seine
// (over a Stage 2 head, wading at Stage 3) with its bateaux-mouches drifting on the current: ride one across at Stage 2, or grow and wade, to the west exit (the RER C to Versailles).
function parLouvre():BlockDef{
 const L=PAR2.louvre,S=L.seine,START=L.start,CRYSTAL=4560,W=8*960,G=CONFIG.ground,SURF=G+6;
 let b=cityLevel('par','The Louvre and the Tuileries',8,'district',`>${L.wings[1][0]+L.wings[1][1]+80},m,r,_,s,m,_,r,m,s,_,m,r`,[],{startStage:2,cap:2,capLift:3,tier:3});
 const wings=L.wings.map(([x,w])=>hall(x,w,140,'MUSÉE DU LOUVRE','#ddd2b8','louvre',420));
 const pyr={...hall(L.pyr.x,L.pyr.w,L.pyr.h,'','#a9cbd3','pyramide',200),iron:true};
 const inv=scaled({x:CRYSTAL-40,w:80,h:8,hp:40,value:40,kind:'tiny' as const,label:'',color:'#a9cbd3',deco:'invpyr'});
 const orangerie=hall(1420,170,96,"MUSÉE DE L'ORANGERIE",'#d8ccb0','',260);
 // The Seine between its quay walls (a steep drop: terrain never blocks walking, but a Stage 2 kaiju is refused the step into water over its head unless a deck is there).
 const ground:[number,number][]=[[0,G],[sc(S.x0),G],[sc(S.x0+S.quay),SURF+S.depth],[sc(S.x1-S.quay),SURF+S.depth],[sc(S.x1),G],[sc(W),G]];
 const trees=parkTrees(L.trees[0],L.trees[1],[[1400,1610],[START-170,START+170]],13);
 b=clearClutter(b,[[0,S.x1+80]],true);
 b=clearClutter(b,[[CRYSTAL-140,CRYSTAL+140]]);
 b={...b,buildings:[...b.buildings,...wings,pyr,inv,orangerie,...trees],street:b.street.filter(x=>x>sc(S.x1+60)),cars:b.cars.filter(x=>x>sc(S.x1+80))};
 return {...b,ground,start:sc(START),water:[[sc(S.x0),sc(S.x1),SURF]],bands:true,current:[0,S.current],
  // A bateau tied up against each quay (step aboard from the quay; the east one is where a Stage 2 kaiju coming from the gardens boards), one adrift that the current has carried down against the west one.
  bateaux:[[sc(S.x1)-150,1],[sc(S.x0)+160,0],[sc(S.x0)-6,1]],
  // The west half is gardens and river (a third of the level's value), so the exits open at half the destruction, not CONFIG.exitThreshold: one side's worth.
  exitAt:PAR2.louvre.exitAt,crystal:sc(CRYSTAL),swarm:2,hives:[sc(L.wings[0][0]+120),sc(L.wings[1][0]+200),sc(6600),sc(1500)],guard:true,police:true,
  units:[['soldier',sc(2600)],['apc',sc(3000)],['soldier',sc(5100)],['soldier',sc(6200)],['apc',sc(6900)],['soldier',sc(1700)]],
  exits:{east:'Montparnasse and the Catacombs',west:'Versailles'}};
}
// ---- Paris Act 3 (PAR rework card 6): Montparnasse and the Catacombs, Les Invalides ----
// Mark the ordinary buildings standing at the authored x spots as infested (`comb`): packed with nest, they release a swarm when they break.
function combAt(b:BlockDef,xs:number[]):BlockDef{const at=xs.map(sc);return {...b,buildings:b.buildings.map(o=>o.kind!=='tiny'&&!o.landmark&&!o.deco&&at.some(x=>x>=o.x&&x<o.x+o.w)?{...o,comb:true}:o)};}
// Level 7. Montparnasse and the Catacombs: the Boulevard du Montparnasse's rows, the Tour Montparnasse (the lone skyscraper, dark glass, climbable), the cemetery (low tombs among
// the trees, no buildings), then Denfert-Rochereau: the Lion de Belfort on its plinth and the catacomb entrance pavilion, and the Left Bank's rows to the exit. The catacombs are under
// every street (`catacombs`); three gallery lines run under the boulevard's row, under Denfert's row and under the last stretch with its emplacements: slam one and the cave-in runs.
// The swarm is at 3: the roof hives burst on their own, and the Eiffel Tower's hive stands in the far skyline.
function parMontparnasse():BlockDef{
 const M=PAR3.mont,T=M.tower,[C0,C1]=M.cemetery,P=M.pavilion,theme=cityById('par');
 let b=cityLevel('par','Montparnasse and the Catacombs',8,'district',
  `>400,m,h,m,_,s,m,_,>${T.x+T.w+60},m,h,_,s,m,_,>${C1+80},m,h,_,>${P.x+P.w+80},m,h,m,_,s,l,_,m,h,_,s,m,_,h,m,_,s,m,h`,[],{startStage:3,cap:3,tier:4});
 const ts=scaled({...BUILDING_PRESETS.L,x:T.x,w:T.w,h:T.h,hp:1800,value:1400,label:'TOUR MONTPARNASSE',color:'#2c3339',landmark:true,shape:'tower'}),tower={...ts,parts:shapeParts('tower',theme.style,ts.w,ts.h)};
 // The cemetery and Denfert's plaza are open ground: nothing solid, no street junk, no parked cars.
 b=clearClutter(b,[[C0,C1],[M.lion-150,P.x-20]],true);
 // The cemetery: a tree every 200 (Central Park's tree drawing) with three tombs between each pair: headstones and the odd chapel tomb.
 const trees:BuildingSpec[]=[],tombs:BuildingSpec[]=[];
 for(let x=C0+40,k=0;x<C1-60;x+=200,k++){trees.push(scaled({x,w:27,h:70+(k*13)%34,hp:10,value:15,kind:'tiny' as const,label:'',color:['#4f7d4a','#5c8a4e','#436f43'][k%3],prop:'tree'}));
  for(let t=0;t<3&&x+60+t*46<C1-40;t++){const w=t===1&&k%2?40:24,h=t===1&&k%2?40:20+((k+t)*5)%12;tombs.push(scaled({x:x+52+t*46,w,h,hp:12,value:30,kind:'tiny' as const,label:'',color:(k+t)%2?'#9a968a':'#b3ad9c',prop:'tomb'}));}}
 const lion=scaled({x:M.lion-45,w:90,h:72,hp:80,value:120,kind:'tiny' as const,label:'',color:'#5a5248',deco:'lion'});
 const pavilion=hall(P.x,P.w,P.h,'CATACOMBES','#cfc3a6','catapav',260);
 b={...b,buildings:[...b.buildings,tower,...trees,...tombs,lion,pavilion],cars:b.cars.filter(x=>!(x>sc(C0-120)&&x<sc(P.x+P.w+40)))};
 const galleries=M.galleries.map(([a,z])=>[sc(a),sc(z)] as [number,number]);
 return {...b,catacombs:true,galleries,swarm:3,hives:[sc(1100),sc(2000),sc(4500),sc(5600),sc(6900)],hivesAuto:true,guard:true,police:true,air:[sc(2600),sc(4400),sc(6400)],
  // A convoy on each gallery's street (the cave-in takes it), emplacements and a battery over the last one.
  units:[['tank',sc(900)],['apc',sc(1150)],['soldier',sc(2900)],['tank',sc(4700)],['apc',sc(5050)],['soldier',sc(5300)],['emplacement',sc(6250)],['artillery',sc(6650)],['soldier',sc(7200)]]};
}
// Level 8. Les Invalides: the army's last stand. The Esplanade's open lawn from the Seine (little cover), the rows of the 7th, then the Hôtel des Invalides: the target is the Military
// Governor's command post under the gilded dome (art `invalides`), its garrison dug in among infested blocks (`comb`: crack one over the troops and the swarm does the work), then the
// École Militaire and the Champ de Mars at the exit end (the level reads west to east, so the story's west end is the engine's east). When the target falls the swarm rises (`swarmOn`).
function parInvalides():BlockDef{
 const I=PAR3.inv,T=I.T,[E0,E1]=I.esplanade,E=I.ecole,[M0,M1]=I.champ;
 let b=cityLevel('par','Les Invalides',8,'stronghold',`>${E1+60},m,m,h,_,m,s,m,_,h,m,_,m,m,_,h,m,_,>${T+580},m,h,_`,[],{startStage:3,cap:3,tier:4},{target:T,ring:[-860,-700,-560,400,500]});
 // The flanks: an infested block just off each end of the front, the garrison under them.
 const flank=[T-500,T+220].map(x=>scaled({...BUILDING_PRESETS.h,x,label:'',color:'#cfc2a3',comb:true}));
 const ecole=hall(E.x,E.w,E.h,'ÉCOLE MILITAIRE','#d8ccb0','ecole',700);
 b=clearClutter(b,[[0,E1+40],[M0-60,M1+200]],true);
 b=clearClutter({...b,buildings:[...b.buildings.filter(o=>!(o.kind!=='tiny'&&o.x<sc(E.x+E.w)&&o.x+o.w>sc(E.x))),...flank,ecole]},[[T-420,T+420]]);
 // The lawns: the Esplanade's and the Champ de Mars' rows of trees.
 const trees=[...parkTrees(E0,E1,[],31),...parkTrees(M0,M1,[],37)];
 b={...b,buildings:[...b.buildings,...trees],cars:b.cars.filter(x=>x>sc(E1+40)&&x<sc(M0-200))};
 // The blocks along the approach nearest the garrison are infested too.
 b=combAt(b,[3150,3700,3780,T+620]);
 return {...b,target:{x:sc(T),label:'LES INVALIDES',art:'invalides'},swarm:3,swarmOn:'target',hives:[sc(2200),sc(3300),sc(5600)],guard:true,police:true,air:[sc(2600),sc(4000)],
  units:[['tank',sc(2400)],['soldier',sc(2900)],['apc',sc(3400)],['soldier',sc(3760)],['soldier',sc(5700)],['apc',sc(6300)],['soldier',sc(6900)]],
  garrison:[['tank',-860],['soldier',-610],['emplacement',-300],['soldier',-200],['artillery',400],['soldier',470]]};
}
// Level 9. Tour Eiffel (PAR rework card 7): two screens of the Champ de Mars (the lawn and its trees, the last push of the full military), then the tower itself, every
// part of it iron: the two legs on their piers, the first platform, the second-platform supports and the second platform, the lattice's spine (the core, its top a
// narrow third ledge), the hive's mounting on the core with the shaft and the mast above. Myrmex waits on the first platform and comes down off his hive when the
// kaiju passes `wake`. `finale.legs` (src/config.ts EIFFEL) makes it a corrodable finale: each break needs his health at its fraction AND its section (the first leg,
// the supports, the mounting) worn through; the platforms are the perches. The far skyline's Eiffel Tower is not drawn here (this is the real one).
function parEiffel():BlockDef{
 const E=EIFFEL,X0=E.x,a=(n:number)=>X0+n,P=(x0:number,x1:number,top:number,base=0,spire=false):Part=>({x:x0,w:x1-x0,top,...(base?{base}:{}),...(spire?{spire}:{})});
 let b=cityLevel('par','Tour Eiffel',6,'boss',`>4580,m,s,_,m,h,_,m,s`,[],{startStage:3,cap:3,tier:5});
 // The approach is open lawn (the Champ de Mars) from the start to the tower; a row of blocks only east of it, past the Pont d'Iéna end.
 const lawn:[number,number]=[60,Math.round((X0+E.w+300)/CONFIG.cityScale)];
 b=clearClutter({...b,buildings:b.buildings.filter(x=>x.kind==='tiny'||x.x>=X0+E.w+260)},[lawn],true);
 const mx0=(E.shaft[0]+E.shaft[1])/2-10,mx1=mx0+20;
 // Legs first: a punch at the foot of the tower finds the leg before the deck over it. The second platform is flush with the piers' outer faces, so
 // climbing a pier from the first platform tops out on it (no overhang to stop the climb).
 const parts:Part[]=[P(E.legW[0],E.legW[1],E.p1),P(E.legE[0],E.legE[1],E.p1),P(0,E.w,E.p1,E.p1-E.deckT),
  P(E.piers[0][0],E.piers[0][1],E.p2,E.p1),P(E.piers[1][0],E.piers[1][1],E.p2,E.p1),P(E.deck2[0],E.deck2[1],E.p2,E.p2-E.deckT+10),
  P(E.core[0],E.core[1],E.coreTop,E.p1),P(E.mount[0],E.mount[1],E.mountTop,E.coreTop),P(E.shaft[0],E.shaft[1],E.summit,E.coreTop),P(mx0,mx1,E.summit+E.mast,E.summit,true)];
 const tower:BuildingSpec={x:X0,w:E.w,h:E.summit,hp:1e7,value:1,kind:'large',label:'TOUR EIFFEL',color:'#7a5a3e',landmark:true,iron:true,parts};
 const trees=parkTrees(260,Math.round((E.wake-200)/CONFIG.cityScale),[],41).concat(parkTrees(Math.round((E.wake+120)/CONFIG.cityScale),Math.round((X0-E.ramp-120)/CONFIG.cityScale),[],43));
 b={...b,buildings:[...b.buildings,...trees,tower],cars:b.cars.filter(x=>x>X0+E.w+260)};
 // The platforms (bottom first): the first platform's two open ends, the second platform's two ends either side of the core, the core's top either side of
 // the mounting, the summit. Each section is the boxes [x0, x1, h0, h1] that make it up.
 const perches=[[0,E.piers[0][0],E.p1],[E.piers[1][1],E.w,E.p1],[E.deck2[0],E.core[0],E.p2],[E.core[1],E.deck2[1],E.p2],[E.core[0],E.mount[0],E.coreTop],[E.mount[1],E.core[1],E.coreTop],[E.shaft[0],E.shaft[1],E.summit]]
  .map(([x0,x1,h])=>({x0:a(x0),x1:a(x1),h}));
 const legs:[number,number,number,number][][]=[[[a(E.legW[0]),a(E.legW[1]),0,E.p1]],E.piers.map(([x0,x1])=>[a(x0),a(x1),E.p1,E.p2] as [number,number,number,number]),[[a(E.mount[0]),a(E.mount[1]),E.coreTop,E.mountTop]]];
 return {...b,swarm:4,finale:{x:(perches[0].x0+perches[0].x1)/2,wake:E.wake,breaks:E.breaks,perches,tower:X0,legs},police:true,guard:true,
  // The last push across the Champ de Mars, ahead of the wake: armour, artillery, infantry, an emplacement, air cover.
  units:[['soldier',sc(500)],['apc',sc(800)],['tank',sc(1050)],['soldier',sc(1300)],['tank',sc(1600)],['artillery',sc(1850)],['emplacement',sc(1750)],['soldier',sc(2050)],['helicopter',sc(1500),520]],air:[sc(1400)]};
}
// ---- Paris secret level (PAR rework card 8): Versailles ----
// Versailles: off the RER C at the west end, through the Grille Royale onto the palace front (the north wing, the Cour de Marbre and the corps de logis behind it, the
// Garde Républicaine posted in the court), then the Hall of Mirrors: the Galerie des Glaces, a long low gallery mirrored along its whole span (`mirrors`), arcade and roof,
// so a shot lobbed onto it skips along the roof and runs on down the gallery to the Garde at its far end (and one into its end wall comes back). Then the gardens: the parterre's clipped topiary round the
// Bassin de Latone, the Orangerie with its hives (the swarm at 3), the Bassin d'Apollon by its east end, both fountains rinsing corrosion off whatever stands in their spray
// (`fountains`: the troops posted in them, the Orangerie's end) until their basins are broken; then the Grand Canal (a water band, wading at Stage 2 and 3) and the RER stop to leave by. A short playground:
// tier 5 but light (the mounted Garde, `garde`, and a couple of helicopters), no target.
function parVersailles():BlockDef{
 const V=PAR4,G=CONFIG.ground,SURF=G+6,D=SURF+V.canal.depth,W=5*960,{x0:C0,x1:C1,bank}=V.canal,GL=V.galerie;
 let b=district('par','Versailles',5,[],[200,560,4620],[],'district');
 const gare=(o:{x:number,w:number,h:number})=>hall(o.x,o.w,o.h,'GARE RER C','#d8ccb0','gare',240);
 const grille=scaled({x:V.grille.x,w:V.grille.w,h:V.grille.h,hp:30,value:120,kind:'tiny' as const,label:'',color:'#c9a441',deco:'grille'});
 const wing=hall(V.wingN.x,V.wingN.w,V.wingN.h,'','#e2d6bb','chateau',760),logis=hall(V.logis.x,V.logis.w,V.logis.h,'CHÂTEAU DE VERSAILLES','#e6dac0','chateau',900);
 const galerie={...hall(GL.x,GL.w,GL.h,'GALERIE DES GLACES','#e8dcc0','glaces',900),kind:'large' as const};
 const orangerie=hall(V.orangerie.x,V.orangerie.w,V.orangerie.h,'ORANGERIE','#e0d4b6','orangerie',520);
 // The fountains' basins, in the middle of each spray zone; the second (Apollo's) is the big one.
 const basins=V.fountains.map(([a,z],i)=>{const w=V.basin.w*(i?1.5:1);return scaled({x:Math.round((a+z)/2-w/2),w:Math.round(w),h:V.basin.h,hp:V.basin.hp,value:200,kind:'tiny' as const,label:i?"BASSIN D'APOLLON":'BASSIN DE LATONE',color:'#bdb6a0',deco:'bassin'});});
 // The parterre and the walk to the canal: rows of clipped yews, clear of the basins and the Orangerie.
 const yews:BuildingSpec[]=[],clear=[...V.fountains.map(([a,z],i)=>{const r=V.basin.w*(i?1.5:1)/2+24;return [(a+z)/2-r,(a+z)/2+r];}),[V.orangerie.x-30,V.orangerie.x+V.orangerie.w+30]];
 for(const [a,z] of [V.parterre,[V.orangerie.x+V.orangerie.w+40,C0-40]] as [number,number][])for(let x=a,k=0;x<z-20;x+=40,k++)
  if(!clear.some(([c0,c1])=>x+22>c0&&x<c1))yews.push(scaled({x,w:22,h:44+(k%3)*10,hp:10,value:15,kind:'tiny' as const,label:'',color:k%2?'#3f6a3c':'#4a7a44',prop:'topiary'}));
 const ground:[number,number][]=[[0,G],[C0,G],[C0+bank,D],[C1-bank,D],[C1,G],[W,G]].map(([x,y])=>[sc(x),y] as [number,number]);
 b={...b,buildings:[gare(V.gare),grille,wing,logis,galerie,orangerie,gare(V.gareOut),...basins,...yews],cars:[]};
 return {...b,startStage:3,cap:3,tier:5,secret:true,ground,water:[[sc(C0),sc(C1),SURF]],bands:true,
  mirrors:[[sc(GL.x),sc(GL.x+GL.w)]],fountains:V.fountains.map(([a,z])=>[sc(a),sc(z)] as [number,number]),garde:true,
  swarm:3,hives:V.hives.map(sc),after:'Montparnasse and the Catacombs',secretId:'versailles',lore:'THE RER C RUNS WEST TO THE PALACE.',police:true,
  // The Garde Républicaine: posted in the Cour de Marbre, at the far end of the gallery (where a shot banked down it lands), in the gardens; a couple of helicopters.
  units:[['police',sc(1000)],['soldier',sc(1070)],['police',sc(1130)],['police',sc(2310)],['soldier',sc(2380)],['police',sc(2700)],['soldier',sc(3560)],['police',sc(4530)],
   ['helicopter',sc(2000),520],['helicopter',sc(3300),540]]};
}
const PARIS:BlockDef[]=[
 // 1. Act 1 (Stage 1, cap 1). Île de la Cité: up out of a sewer outfall in the Seine.
 parCite(),
 // 2. Le Marais and the Hôtel de Ville.
 parMarais(),
 // 3. Les Halles and Châtelet: the crystal under the Forum lifts the cap to 2, the Gendarmerie rolls in.
 parHalles(),
 // 4. Act 2 (Stage 2, cap 2). Opéra and the Grands Boulevards: the Opéra's roof hive, iron and glass (PAR rework card 4).
 parOpera(),
 // 5. Champs-Élysées: the avenue, the flypast and the Grand Palais (iron, art `nave`).
 parChamps(),
 // 6. The Louvre and the Tuileries: there and back from mid-map. The crystal under the inverted pyramid lifts the cap to 3. East exit leads on
 // to Montparnasse (the main route); the west exit, across the Seine (ride a bateau-mouche, or wade at Stage 3), leads to the secret Versailles.
 parLouvre(),
 // 7. Act 3 (Stage 3, cap 3). Montparnasse and the Catacombs: the one reworked level with the catacombs twist; its galleries cave in along their length (PAR rework card 6).
 parMontparnasse(),
 // 8. Les Invalides: the Military Governor's command post (art `invalides`) among infested buildings; the swarm rises when it falls.
 parInvalides(),
 // 9. Tour Eiffel (boss): the Champ de Mars, then the tower. Myrmex on the platforms; each break needs a tower section corroded through (PAR rework card 7).
 parEiffel(),
 // Secret. Versailles, reached from the Louvre's west exit; rejoins the route at Montparnasse. The Hall of Mirrors and the fountains (PAR rework card 8).
 parVersailles(),
];
// The old five Paris blocks, kept verbatim as the off-route fixture city 'par-classic' (not in CAMPAIGN, never shown in Free Play,
// the map or the records). Each has the catacombs (`catacombs`), as the whole city did before the rework.
const PAR_CLASSIC:BlockDef[]=[
 {...district('par','Left Bank',4,[[400,'n'],[468,'l'],[625,'L','NOTRE-DAME|twin'],[829,'S'],[1208,'h','cache'],[1344,'m','tank'],[1462,'l'],[1618,'h','cache'],[2085,'s','tank'],[2171,'L','PANTHÉON|dome'],[2423,'l'],[2587,'S'],[2825,'l','radar'],[2980,'m','tank'],[3097,'h'],[3231,'L','TOUR MONTPARNASSE|tower'],[3435,'F'],[3573,'l']],[200,810,1370,2010,2730,3360],[460,1020,1640,2180,3060,3590],'district',1920),catacombs:true as const},
 {...district('par','Grand Boulevards',6,[[400,'n'],[471,'m','tank'],[588,'n'],[655,'s','tank'],[749,'F'],[939,'L','ARC DE TRIOMPHE|arch'],[1248,'s'],[1336,'m','cache'],[1462,'S'],[1723,'h'],[1861,'l'],[2019,'m','cache'],[2136,'m'],[2525,'h'],[3102,'L','OPÉRA GARNIER|dome'],[3353,'m','tank'],[3695,'m','tank'],[3812,'n'],[3879,'s'],[3965,'h'],[4109,'S'],[4349,'l'],[4502,'h'],[4640,'m'],[4757,'L','GALERIES LAFAYETTE|tower'],[4961,'F'],[5151,'m'],[5269,'s'],[5353,'h'],[5491,'x','radar']],[210,840,1510,2110,2810,3670,4270,4960,5590],[500,1180,1800,2470,3090,3910,4580,5270],'district',2880),catacombs:true as const},
 {...district('par','Crystal Citadel',8,[[400,'s'],[485,'m'],[604,'l'],[762,'m'],[877,'h'],[1010,'x'],[1125,'s'],[1211,'l'],[1367,'s'],[1455,'s'],[1541,'m'],[1656,'x'],[1772,'m'],[1889,'n'],[1960,'x'],[2073,'x'],[2185,'l'],[2338,'l'],[2491,'l'],[2649,'l'],[2803,'m'],[2922,'n'],[2991,'h'],[3310,'b'],[3580,'b'],[3760,'b'],[4020,'b'],[4350,'b'],[4480,'m'],[4595,'m'],[4710,'h'],[4846,'x'],[4961,'s'],[5049,'s'],[5135,'m'],[5252,'m'],[5367,'h'],[5503,'m'],[5619,'m'],[5734,'h'],[5870,'m'],[5987,'x'],[6098,'s'],[6182,'m'],[6297,'x'],[6411,'n'],[6479,'h'],[6615,'n'],[6682,'s'],[6768,'x'],[6882,'l'],[7040,'s'],[7128,'n'],[7195,'s'],[7281,'h'],[7418,'m'],[7537,'n']],[200,1110,1950,2790,4550,5400,6280,7130],[650,1500,2360,3170,4540,5390,6250,7100],'stronghold'),catacombs:true as const},
 {...district('par','Seine Offensive',8,[[400,'s','tank'],[483,'l'],[638,'s','tank'],[725,'s'],[1054,'L','TOUR EIFFEL|lattice'],[1276,'h'],[1412,'s'],[1506,'S'],[1792,'h'],[1930,'s'],[2015,'m','cache'],[2131,'h'],[2275,'F'],[2464,'x'],[2577,'x'],[2693,'x'],[2804,'L','SACRÉ-CŒUR|dome'],[3147,'s'],[3230,'h'],[3366,'m'],[3484,'h','cache'],[3977,'n'],[4045,'m','tank'],[4165,'m','tank'],[4282,'l'],[4675,'h'],[4808,'L','LES INVALIDES|dome'],[5100,'l'],[5264,'F'],[5530,'l'],[5687,'m'],[5805,'m'],[5922,'s'],[6016,'S'],[6248,'s'],[6335,'x','radar'],[6447,'l'],[6600,'L','GRANDE ARCHE|arch'],[7006,'s'],[7091,'n'],[7162,'n'],[7234,'x']],[210,870,1540,2150,2860,3470,4140,4840,5750,6470,7140],[530,1180,1810,2470,3170,3760,4510,5400,6100,6780,7430],'district',3840),catacombs:true as const},
 {...district('par','Belial Arena',4,[[480,'s'],[870,'h'],[1300,'m'],[1720,'l'],[2150,'t'],[2540,'h'],[2980,'s'],[3380,'m']],[340,760,1180,2010,2850,3260],[360,1150,1980,2810,3590],'boss'),catacombs:true as const},
];
// ---- Sydney Act 1 (SYD rework card 3): Circular Quay, The Rocks and Observatory Hill, the Harbour Bridge ----
// Level 1. Circular Quay: Myrmex comes up out of Sydney Cove waist-deep, west of the ferry wharves. Three wharves of timber decking stand out over the cove
// (a slam or a heavy landing drops a span into the water with whatever is on it), ferries moored at the west end, a police boat out in the cove. Then the
// Quay, the Customs House and George Street's north end. The drains run under George Street.
function sydQuay():BlockDef{
 const G=CONFIG.ground,S=G+46,SHORE=2400,W=7*960,WH:[number,number][]=[[820,1300],[1460,1940],[2060,SHORE]];
 let b=cityLevel('syd','Circular Quay',7,'district',`>${SHORE+160},s,r,_,m,s,_,>3000,L,_,m,s,_,r,m,_,>4400,m,h,_,s,m,_,h,m,s,_,m,h,_,s,r,_,m,s`,['CUSTOMS HOUSE|dome'],{startStage:1,cap:1,tier:1});
 // The cove: deep out west (the police boat's water), wading from x 640 to the shore; the wharves stand over it at street height.
 const ground:[number,number][]=[[0,S+70],[sc(480),S+70],[sc(640),S+16],[sc(SHORE-12),S+16],[sc(SHORE),G],[sc(W),G]];
 b=clearClutter(b,[[0,SHORE+80]]);
 b={...b,street:b.street.filter(x=>x>sc(SHORE+80)),cars:b.cars.filter(x=>x>sc(SHORE+120))};
 const drains=([[4300,6200]] as [number,number][]).map(([a,z])=>[grateAt(b,sc(a)),grateAt(b,sc(z))] as [number,number]);
 b=clearGrates(b,drains.flat());
 const wharves=WH.map(([a,z])=>[sc(a),sc(z)] as [number,number]),n=([a,z]:[number,number])=>Math.max(2,Math.round((z-a)/170));
 return {...b,ground,spawn:sc(560),water:[[0,sc(SHORE),S]],bands:true,wharves,
  bridge:{x0:wharves[0][0],x1:wharves[0][1],spans:n(WH[0]),more:wharves.slice(1).map((w,i)=>[w[0],w[1],n(WH[i+1])] as [number,number,number])},
  boats:[sc(260)],bateaux:[[sc(140),1],[sc(420),1]],drains,bloom:1,police:true,
  // Officers out on the wharves (drop a span under them), patrol cars on the Quay and up George Street. Act 1 has no aircraft.
  units:[['police',sc(1000)],['police',sc(1700)],['patrol',sc(2200)],['police',sc(2800)],['patrol',sc(3900)],['police',sc(4900)],['patrol',sc(5700)]]};
}
// Level 2. The Rocks and Observatory Hill: up through the sandstone terraces of The Rocks (ramps between them), the laneways, the Argyle Cut, to the hill,
// where the Fort Phillip signal station is the police command post. Bull-ant nests sit in the sandstone along the way: crack one near a squad and the ants go for it.
function sydRocks():BlockDef{
 const T=5300,lane='r,~40,s,~40,r,_,s,~36,m,_';
 let b=cityLevel('syd','The Rocks and Observatory Hill',7,'stronghold',`>400,${lane},${lane},>2500,m,s,_,r,s,_,>3500,${lane},s,m,_,>${T+660},m,_,s,r`,[],{startStage:1,cap:1,tier:2},{target:T,ring:[-820,-640,-480,420,520]});
 // The ground climbs east in sandstone steps: the lower Rocks, the Argyle Cut's rise, the hill.
 b=terrain(b,[[0,0],[1500,0],[1600,30],[2700,30],[2800,60],[3900,60],[4000,95],[7*960,95]]);
 const nests=[900,1900,3050,3700,4700].map(x=>portalGap(b,sc(x)));
 return {...b,target:{x:sc(T),label:'SIGNAL STATION',art:'signal'},nests,bloom:1,police:true,swat:[sc(3300)],
  garrison:[['police',-420],['patrol',-300],['police',-150],['police',170],['patrol',300]],
  units:[['police',sc(1000)],['patrol',sc(1500)],['police',sc(2000)],['police',sc(3100)],['patrol',sc(3800)],['police',sc(4600)]]};
}
// Level 3. Sydney Harbour Bridge: Dawes Point's approach, the southern pylon, then the deck across the harbour (traffic both ways) under the arch, the northern pylon
// and down onto the north shore. The deck hangs from the arch on hangers at its joints: cut both at a span's ends and it drops into the harbour. The arch never falls;
// climb a pylon onto it and walk up to the crown, where the crystal lifts the cap to 2. The tactical unit at the north end.
function sydBridge():BlockDef{
 const RAMP=[1300,1700],DECK=[1800,5600],NRAMP=[5700,6100],DR=150,BED=-62,SPANS=8,W=7*960;
 let b=cityLevel('syd','Sydney Harbour Bridge',7,'district',`>400,s,m,_,r,s,_,m,h,_,>${NRAMP[1]+40},s,r,_,m`,[],{startStage:1,cap:1,capLift:2,tier:2});
 b=terrain(b,[[0,0],[RAMP[0],0],[RAMP[1],DR],[DECK[0]-6,DR],[DECK[0],BED],[DECK[1],BED],[DECK[1]+6,DR],[NRAMP[0],DR],[NRAMP[1],0],[W,0]]);
 b=clearClutter(b,[[RAMP[0],NRAMP[1]]]);
 const x0=sc(DECK[0]),x1=sc(DECK[1]),w=(x1-x0)/SPANS,hangers=Array.from({length:SPANS+1},(_,i)=>Math.round(x0+i*w));
 // The pylons: granite towers on the ramp tops at either end of the deck, a little over the arch's feet (climb one, step onto the arch).
 // Two granite legs with the road between them under a lintel (the kaiju walks through), topped a little over the arch's feet.
 const LEG=BRIDGE.leg+8,GAP=BRIDGE.gap+40,PW=2*LEG+GAP,PH=HANGER.arch.foot+70,SLAB=BRIDGE.slab;
 const pylon=(x:number):BuildingSpec=>({x,w:PW,h:PH,hp:1800,value:900,kind:'large',label:'',color:'#b9ad94',deco:'pylon',
  parts:[{x:0,w:LEG,top:PH},{x:LEG+GAP,w:LEG,top:PH},{x:0,w:PW,top:PH,base:PH-SLAB}]});
 b={...b,buildings:[...b.buildings,pylon(sc(DECK[0])-PW-6),pylon(sc(DECK[1])+6)]};
 // Traffic on the deck: cars both ways (the level's own cars, moved onto the bridge).
 const deckCars=[2100,2700,3300,3900,4500,5100].map(sc);
 return {...b,bridge:{x0,x1,spans:SPANS,rise:sc(DR)},hangers,water:[[sc(RAMP[1]),sc(NRAMP[0]),CONFIG.ground+6]],bands:true,cars:[...b.cars.filter(x=>x<sc(RAMP[0])||x>sc(NRAMP[1])),...deckCars],
  crystal:Math.round((x0+x1)/2),bloom:1,guard:true,police:true,boats:[sc(3000)],
  units:[['police',sc(800)],['patrol',sc(1200)],['police',sc(2300)],['patrol',sc(3500)],['police',sc(4700)],['police',sc(6300)]]};
}
// ---- Sydney Act 2 (SYD rework card 4): Darling Harbour and Pyrmont, George Street and Town Hall, Hyde Park and Oxford Street ----
// Level 4. Darling Harbour and Pyrmont: the convention centre on the Pyrmont side, the old Pyrmont Bridge across Cockle Bay shore to shore (a kaiju walks
// straight onto it), the Maritime Museum, then the promenade along the east side where the bloom's first snares have washed up. Hot air
// rises off the concrete in thermals across the bay and the promenade: the level that teaches the wings. The buster blows from the south.
function sydDarling():BlockDef{
 const G=CONFIG.ground,BAY=[1900,4500],DECK=[BAY[0]-40,BAY[1]+40],W=7*960;
 let b=cityLevel('syd','Darling Harbour and Pyrmont',7,'district',`>400,m,h,_,>1450,s,_,>${BAY[1]+120},m,s,_,r,h,_,m,s,_,h,m,_,s,r`,[],{startStage:2,cap:2,tier:2});
 b=terrain(b,[[0,0],[BAY[0]-50,0],[BAY[0],-62],[BAY[1],-62],[BAY[1]+50,0],[W,0]]);
 b=clearClutter(clearClutter(b,[BAY as [number,number]]),[[BAY[0]-60,BAY[1]+60]],true);
 const centre=hall(560,700,140,'ICC SYDNEY','#c9cdd0','wall',520),museum=hall(4620,300,110,'MARITIME MUSEUM','#d7dcde','wall',300);
 b={...b,buildings:[...b.buildings,centre,museum]};
 return {...b,water:[[sc(BAY[0]),sc(BAY[1]),G+6]],bands:true,bridge:{x0:sc(DECK[0]),x1:sc(DECK[1]),spans:6},
  thermals:([[1600,170],[2980,190],[4560,170],[5350,170],[6100,170]] as [number,number][]).map(([x,w])=>[sc(x),sc(w)] as [number,number]),
  wind:1,bloom:2,snares:[sc(2500),sc(5000),sc(5700),sc(6400)],bateaux:[[sc(2200),1]],guard:true,police:true,air:[sc(2400),sc(4800)],
  units:[['soldier',sc(1300)],['patrol',sc(1700)],['soldier',sc(2700)],['apc',sc(4900)],['soldier',sc(5400)],['soldier',sc(6000)],['apc',sc(6400)]]};
}
// Level 5. George Street and Town Hall: south down George Street past the Queen Victoria Building, Sydney Tower over the block (climbable), to Town Hall,
// the army's field HQ, with St Andrew's Cathedral beside it. Light rail runs the street: the trams stop and let soldiers out; knock one off the rails and it
// ploughs on down the street through the troops and into the buildings.
function sydGeorge():BlockDef{
 const T=6000,QVB=[2300,560];
 let b=cityLevel('syd','George Street and Town Hall',8,'stronghold',`>400,h,m,_,>1300,L,_,m,h,_,>${QVB[0]+QVB[1]+60},m,s,_,h,m,_,x,h,_,>${T+640},h,_,s,m`,['SYDNEY TOWER|needle'],{startStage:2,cap:2,tier:3},{target:T,ring:[-860,-660,-480,-330,330,500]});
 const qvb=hall(QVB[0],QVB[1],120,'QUEEN VICTORIA BUILDING','#cfa877','wall',600),standrews=hall(T+340,150,150,"ST ANDREW'S",'#d9c49a','wall',300);
 b=clearClutter({...b,buildings:[...b.buildings,qvb,standrews]},[[QVB[0]-40,QVB[0]+QVB[1]+40]]);
 return {...b,target:{x:sc(T),label:'TOWN HALL',art:'townhall'},tram:true,tramLine:[sc(300),sc(T-760)],bloom:2,snares:[sc(1100),sc(3300),sc(4500)],guard:true,police:true,air:[sc(2600)],
  garrison:[['tank',-560],['soldier',-380],['emplacement',-260],['soldier',260],['soldier',340],['apc',480]],
  units:[['soldier',sc(1200)],['apc',sc(2000)],['soldier',sc(3100)],['tank',sc(3900)],['soldier',sc(4600)]]};
}
// Level 6. Hyde Park and Oxford Street, at dusk: a there-and-back level from mid-map. The park's fig avenues (flying-fox colonies roost in them), the Archibald
// Fountain, the Anzac Memorial with the crystal under it (lifts the cap to 3), St Mary's Cathedral. The west exit leads on to Kings Cross; the east exit runs
// along Oxford Street to the secret Bondi. At dusk the flying foxes fly out on their own, once each. The buster blows from the south.
function sydHyde():BlockDef{
 const ANZAC=4400,FIG:[number,number][]=[[2440,380],[3240,300],[4760,360]];
 let b=cityLevel('syd','Hyde Park and Oxford Street',8,'district',`r,s,m,s,_,r,s,m,s,_,>1500,s,m,_,>5560,L,_,>6200,r,s,m,s,_,r,s`,["ST MARY'S|twin"],{startStage:2,cap:2,capLift:3,tier:3});
 const memorial=hall(ANZAC-80,160,120,'ANZAC MEMORIAL','#c9b48a','wall',400),fount=fountain(3600);
 const trees=parkTrees(2200,ANZAC-140,[[3560,3720]],11).concat(parkTrees(ANZAC+120,5500,[],13));
 b={...b,buildings:[...b.buildings,memorial,fount,...trees]};
 return {...b,start:sc(3840),crystal:sc(ANZAC),bats:FIG.map(([x,w])=>[sc(x),sc(w)] as [number,number]),moodRamp:[[0,'dusk']],wind:1,
  bloom:2,snares:[sc(1200),sc(2300),sc(5300),sc(6600)],guard:true,exits:{west:'Kings Cross and Woolloomooloo',east:'Bondi'},
  units:[['soldier',sc(1000)],['apc',sc(2000)],['soldier',sc(2800)],['soldier',sc(5000)],['apc',sc(6000)],['soldier',sc(6900)]]};
}
// Level 7. Kings Cross and Woolloomooloo: the Cross up on the ridge (the big sign over the junction, the El Alamein fountain), down the McElhone Stairs
// to Woolloomooloo, where the harbour has come up the streets: kelp-wrapped buildings with the army dug in among them, then the Finger Wharf across the bay.
function sydCross():BlockDef{
 const G=CONFIG.ground,STAIRS=[2900,3200],BAY=[5000,6600],W=8*960;
 let b=cityLevel('syd','Kings Cross and Woolloomooloo',8,'district',`>300,h,m,_,x,h,_,>1500,m,s,_,h,m,_,>${STAIRS[1]+200},m,s,_,h,m,_,s,m,_,h,_,>${BAY[1]+200},m,s,_,h`,[],{startStage:3,cap:3,tier:4});
 b=terrain(b,[[0,70],[STAIRS[0],70],[STAIRS[1],0],[BAY[0]-60,0],[BAY[0],-42],[BAY[1],-42],[BAY[1]+60,0],[W,0]]);
 b=clearClutter(clearClutter(b,[STAIRS as [number,number],[BAY[0]-60,BAY[1]+60]]),[[STAIRS[0]-20,STAIRS[1]+20],[BAY[0]-60,BAY[1]+60]],true);
 const sign=hall(800,200,70,'THE CROSS','#c23a2e','wall',220),fount=fountain(2100);
 const kelpy=b.buildings.map(x=>x.kind!=='tiny'&&x.x>sc(STAIRS[1]+150)&&x.x+x.w<sc(BAY[0]-60)&&!x.landmark?{...x,kelp:true as const}:x);
 const free=(x:{x:number,w:number})=>![sign,fount].some(q=>x.x+x.w>q.x-20&&x.x<q.x+q.w+20);
 b={...b,buildings:[...kelpy.filter(free),sign,fount]};
 return {...b,water:[[sc(BAY[0]),sc(BAY[1]),G+6]],bands:true,wharves:[[sc(BAY[0]-40),sc(BAY[1]+40)]],bridge:{x0:sc(BAY[0]-40),x1:sc(BAY[1]+40),spans:5},
  bloom:3,snares:[sc(1800),sc(4000)],snaresAuto:true,guard:true,police:true,air:[sc(2600),sc(4400),sc(6400)],
  units:[['soldier',sc(1000)],['tank',sc(2400)],['soldier',sc(3500)],['soldier',sc(3700)],['apc',sc(4100)],['tank',sc(4500)],['soldier',sc(4700)],['soldier',sc(6900)],['tank',sc(7200)]]};
}
// Level 8. Garden Island: Fleet Base East, the navy's home and the military's last stand in the city. Potts Point, the wharves across the basin, the dry dock and
// the hammerhead crane, the fleet base HQ (the target), destroyers moored in the bay past it calling fire on the kaiju. When the HQ falls the tide turns.
function sydGarden():BlockDef{
 const G=CONFIG.ground,T=5600,BASIN=[1700,2900],BAY=[6600,7680];
 let b=cityLevel('syd','Garden Island',8,'stronghold',`>300,m,s,_,h,m,_,>${BASIN[1]+200},l,_,m,s,_,>${T+700},s`,[],{startStage:3,cap:3,tier:4},{target:T,ring:[-820,-620,-430,-300,300,460]});
 b=terrain(b,[[0,0],[BASIN[0]-60,0],[BASIN[0],-42],[BASIN[1],-42],[BASIN[1]+60,0],[BAY[0]-60,0],[BAY[0],-26],[BAY[1],-26]]);
 b=clearClutter(clearClutter(b,[[BASIN[0]-60,BASIN[1]+60],[BAY[0]-60,BAY[1]]]),[[BASIN[0]-60,BASIN[1]+60],[BAY[0]-60,BAY[1]]],true);
 const dock=hall(3300,420,50,'DRY DOCK','#8a8f92','wall',360),crane=hall(4100,90,260,'HAMMERHEAD CRANE','#5f6b73','wall',300,[{x:0,w:90,top:60},{x:30,w:30,top:260,base:60}]);
 b={...b,buildings:[...b.buildings.filter(x=>![dock,crane].some(q=>x.x+x.w>q.x-20&&x.x<q.x+q.w+20)),dock,crane]};
 return {...b,target:{x:sc(T),label:'FLEET BASE EAST',art:'fleetbase'},water:[[sc(BASIN[0]),sc(BASIN[1]),G+6],[sc(BAY[0]),sc(BAY[1]),G+6]],bands:true,
  wharves:[[sc(BASIN[0]-40),sc(BASIN[1]+40)]],bridge:{x0:sc(BASIN[0]-40),x1:sc(BASIN[1]+40),spans:4},
  warships:[['destroyer',sc(6900)],['destroyer',sc(7350)]],gunfire:true,bloom:3,bloomOn:'target',snares:[sc(1200),sc(3400)],snaresAuto:true,guard:true,police:true,air:[sc(2600),sc(4000)],
  garrison:[['tank',-640],['soldier',-460],['emplacement',-320],['soldier',300],['tank',420]],units:[['soldier',sc(1000)],['apc',sc(3200)],['tank',sc(3900)],['soldier',sc(4600)]]};
}
// Level 9. Sydney Opera House (boss): the Botanic Garden's terrace along Farm Cove (the last push, tier 5), the stairs down onto Bennelong Point, the forecourt, the
// Monumental Steps up to the podium, the three sails (roofs at three heights, the tall one in the middle), the harbour off the end. Sargathoth heaves up out of the
// harbour when the kaiju reaches the top of the stairs; the tide rises a step at each break (`finale.tide`), and the first two breaks need a torn holdfast as well
// as the health (`finale.holdfast`).
function sydOpera():BlockDef{
 const O=OPERA,G=CONFIG.ground,W=6*960,[s0,s1,s2]=O.sails;
 let b=cityLevel('syd','Sydney Opera House',6,'boss',`>300,s,m,_,m,s,_`,[],{startStage:3,cap:3,tier:5});
 b=terrain(b,[[0,O.garden],[O.stairs[0],O.garden],[O.stairs[1],0],[O.steps[0],0],[O.steps[1],O.podium],[s0[0]-60,O.podium],[s0[0],s0[2]],[s0[1],s0[2]],[s1[0],s1[2]],[s1[1],s1[2]],
  [s2[0],s2[2]],[s2[1],s2[2]],[O.quay[1],O.harbour],[W,O.harbour]]);
 b=clearClutter(clearClutter(b,[[O.stairs[0]-60,W]]),[[O.stairs[0]-60,W]],true);
 const trees=parkTrees(700,O.stairs[0]-80,[],53);
 b={...b,buildings:[...b.buildings.filter(x=>x.x+x.w<sc(700)),...trees],street:b.street.filter(x=>x<sc(O.stairs[0]-100)),cars:b.cars.filter(x=>x<sc(700))};
 return {...b,water:[[sc(O.waterFrom),sc(W),G+6]],bands:true,bloom:4,police:true,guard:true,
  finale:{x:sc(O.x),wake:sc(O.wake),breaks:O.breaks,tide:true,holdfast:true},
  // The last push through the Garden, ahead of the wake: armour, artillery, infantry, air cover.
  units:[['soldier',sc(500)],['apc',sc(800)],['tank',sc(1050)],['soldier',sc(1300)],['tank',sc(1600)],['artillery',sc(1850)],['soldier',sc(2050)],['helicopter',sc(1500),520]],air:[sc(1400)]};
}
// Secret. Bondi: Campbell Parade (shops, the surf club) on the west, the beach sloping down to the surf, then the southern headland, where the
// promenade runs past the Bondi Icebergs pool. Sets of waves wash up the sand and drag what they catch back out; a rip in the middle of the break
// pulls anything in it out past the break. Breaking the pool's sea wall sends one sheet of water along the promenade. Light military: police,
// two helicopters, the lifesavers' rescue boats. Snares in the wrack line. The buster blows.
function sydBondi():BlockDef{
 const G=CONFIG.ground,BEACH=[1300,2700],SEA=[2700,3500],POOL=3900;
 let b=cityLevel('syd','Bondi',5,'district',`>200,s,r,s,_,m,s,_,>${SEA[1]+260},s,_,>${POOL+300},r,s,_,m,s`,[],{startStage:3,cap:3,tier:5,secret:true});
 b=terrain(b,[[0,0],[BEACH[0],0],[BEACH[1],-16],[SEA[0]+120,-64],[SEA[1]-120,-64],[SEA[1],0],[SEA[1]+80,30],[4800,30]]);
 b=clearClutter(clearClutter(b,[BEACH as [number,number],SEA as [number,number]]),[[BEACH[0],SEA[1]+60]],true);
 const club=hall(1000,260,90,'NORTH BONDI SURF CLUB','#e3dccb','wall',260),pool=hall(POOL,220,60,'BONDI ICEBERGS','#d6e2e6','wall',240);
 b={...b,buildings:[...b.buildings.filter(x=>x.x+x.w<sc(POOL)-20||x.x>sc(POOL+240)),club,pool]};
 return {...b,water:[[sc(SEA[0]),sc(SEA[1]),G+6]],bands:true,surf:true,icebergs:sc(POOL),wind:1,
  bloom:3,snares:[sc(1900),sc(2400)],snaresAuto:true,after:'Kings Cross and Woolloomooloo',secretId:'bondi',lore:'OXFORD STREET RUNS EAST TO THE SURF.',police:true,air:[sc(1600),sc(3400)],boats:[sc(3000)],
  units:[['police',sc(900)],['police',sc(1700)],['soldier',sc(2300)],['police',sc(4300)],['soldier',sc(4500)]]};
}
// ---- Sydney (SYD rework scaffold, docs/SYD_REWORK.md) ----
// Nine route levels plus the secret Bondi, as placeholders drawn with cityLevel() and the existing presets. Names, screens, kind,
// growth, exits and the rejoin are final; the layouts and each level's one new mechanic come in the later cards. Myrmex plays here.
// `wind`: Darling Harbour, Hyde Park and Bondi (the act cards set it).
const SYD_ROW='s,m,m,_,h,m,s,_,m,h,_,l,m,_',SYD_TALL='h,l,m,_,x,h,_,l,s,_',SYD_LOW='r,s,m,s,_';
const sydRep=(unit:string,n:number)=>Array(n).fill(unit).join(',');
const SYDNEY:BlockDef[]=[
 // 1. Act 1 (Stage 1, cap 1). Circular Quay: up out of the harbour onto the ferry wharves.
 sydQuay(),
 // 2. The Rocks and Observatory Hill: the signal station is the police command post.
 sydRocks(),
 // 3. Sydney Harbour Bridge: the crystal at the top of the arch lifts the cap to 2, the tactical unit rolls in.
 sydBridge(),
 // 4–6. Act 2 (Stage 2, cap 2): Darling Harbour, George Street (stronghold), Hyde Park (there and back; exits west to Kings Cross, east to Bondi).
 sydDarling(),
 sydGeorge(),
 sydHyde(),
 // 7. Act 3 (Stage 3, cap 3). Kings Cross and Woolloomooloo.
 sydCross(),
 // 8. Garden Island: Fleet Base East, the military's last stand.
 sydGarden(),
 // 9. Sydney Opera House (boss): the Botanic Garden, then Bennelong Point. Sargathoth comes up out of the harbour; the tide rises a step at each break.
 sydOpera(),
 // Secret. Bondi, reached from Hyde Park's east exit; rejoins the route at Kings Cross on the Eastern Suburbs line.
 sydBondi(),
];
// The old Hong Kong districts, kept verbatim as the off-route fixture city 'hkg-classic' since the HKG rework (docs/HKG_REWORK.md).
const HKG_CLASSIC:BlockDef[]=[
 terrain(district('hkg','Kowloon Streets',4,[[400,'s','tank'],[486,'n'],[553,'m','tank'],[668,'L','CHUNGKING MANSIONS|tower'],[1026,'h'],[1160,'s'],[1243,'x'],[1358,'m'],[2091,'h','radar'],[2224,'L','TIN HAU TEMPLE|pagoda'],[2425,'m','tank'],[2776,'m','tank'],[2895,'m','cache'],[3010,'m'],[3126,'L','LADIES MARKET|tower'],[3461,'n'],[3533,'s'],[3618,'s']],[210,830,1500,2000,2680,3300],[530,1130,1710,2310,2990,3620],'district',1920),[[0,0],[380,0],[872,0],[1012,22],[1484,22],[2077,44],[2551,44],[2762,66],[3330,66],[3447,88],[3840,88]]),
 terrain(district('hkg','Nathan Road',6,[[400,'m','cache'],[516,'m','tank'],[633,'l'],[789,'L','PENINSULA HOTEL|twin'],[1180,'s','tank'],[1263,'m'],[1381,'n'],[1451,'m'],[1859,'m'],[1979,'h','cache'],[2116,'h'],[2250,'h'],[3046,'m','tank'],[3165,'L','CLOCK TOWER|tower'],[3454,'m','tank'],[3885,'m'],[4001,'h'],[4135,'x','radar'],[4248,'s'],[4624,'m'],[4740,'L','ICC TOWER|needle'],[4995,'m'],[5350,'l'],[5503,'x'],[5614,'n']],[210,930,1570,2250,2930,3600,4340,5050,5660],[540,1240,1930,2560,3280,3990,4660,5360],'district',2880),[[0,0],[380,0],[993,0],[1166,22],[1577,22],[1845,44],[2394,44],[3032,66],[3580,66],[3871,88],[4342,88],[4610,88],[5121,88],[5336,88],[5760,88]]),
 district('hkg','Harbour Stronghold',8,[[400,'m'],[520,'l'],[677,'s'],[765,'n'],[836,'l'],[992,'h'],[1130,'h'],[1264,'l'],[1419,'s'],[1504,'h'],[1641,'l'],[1797,'m'],[1915,'l'],[2071,'h'],[2206,'m'],[2325,'x'],[2436,'h'],[2569,'s'],[2654,'m'],[2774,'l'],[2928,'m'],[3043,'s'],[3330,'b'],[3590,'b'],[3760,'b'],[4020,'b'],[4310,'b'],[4440,'h'],[4574,'s'],[4660,'l'],[4816,'n'],[4883,'x'],[4998,'m'],[5118,'l'],[5274,'h'],[5407,'h'],[5544,'x'],[5656,'s'],[5741,'s'],[5826,'m'],[5942,'x'],[6057,'s'],[6143,'h'],[6277,'m'],[6397,'s'],[6483,'m'],[6602,'h'],[6736,'x'],[6847,'m'],[6967,'l'],[7122,'l'],[7276,'m'],[7392,'m'],[7510,'n']],[200,1080,1950,2780,4550,5400,6270,7150],[640,1500,2380,3180,4530,5380,6240,7100],'stronghold'),
 terrain(district('hkg','Victoria Assault',8,[[400,'m','cache'],[517,'m','tank'],[636,'l'],[790,'s','tank'],[1100,'L','BANK OF CHINA|needle'],[1403,'m'],[1766,'h','cache'],[1903,'l'],[2058,'x'],[2174,'h'],[2568,'h'],[2706,'n'],[2778,'s'],[2862,'L','IFC TWO|tower'],[3133,'m'],[3251,'m'],[3367,'x'],[3483,'m'],[3968,'h'],[4105,'l'],[4262,'h'],[4397,'h'],[4825,'L','HSBC BUILDING|tower'],[5065,'s','tank'],[5150,'x'],[5465,'m','tank'],[5582,'h'],[5716,'x','radar'],[5830,'l'],[6259,'s'],[6342,'l'],[6497,'l'],[6651,'L','CENTRAL PLAZA|needle'],[6997,'x'],[7111,'l'],[7264,'m'],[7384,'h']],[220,980,1690,2380,3070,3810,4500,5240,6010,6680,7440],[590,1300,2010,2730,3420,4130,4900,5600,6300,7080],'district',3840),[[0,0],[380,0],[884,0],[1086,22],[1529,22],[1752,44],[2318,44],[2554,66],[3609,66],[3954,88],[4541,88],[4811,88],[5272,88],[5451,88],[5994,88],[6245,88],[6855,88],[6983,88],[7680,88]]),
 district('hkg','Sargathoth Arena',4,[[520,'l'],[980,'m'],[1400,'h'],[1840,'t'],[2220,'s'],[2620,'l'],[3080,'m'],[3490,'s']],[350,850,1280,2100,2950,3370],[380,1260,2070,2940],'boss'),
];
// ---- Hong Kong (HKG rework scaffold, docs/HKG_REWORK.md) ----
// Nine route levels plus the secret Cheung Chau, as placeholders drawn with cityLevel() and the existing presets. Names, screens, kind,
// growth, exits and the rejoin are final; the layouts and each level's one new mechanic come in the later cards. Sargathoth plays here,
// Atomotitan is the boss. Dense and tall: tenement rows, towers, low market blocks.
const HKG_ROW='h,m,s,_,h,l,m,_,s,h,_',HKG_TALL='l,h,x,_,h,l,_,x,m,_',HKG_LOW='s,m,r,s,_';
const hkgRep=(unit:string,n:number)=>Array(n).fill(unit).join(',');
// `prep` reshapes the level (clearing a quay, a portal) before the substations go in. Card 4 (the blackout): every HK level has a west and an east grid with a substation each (it takes the place of the plain building nearest
// two fifths of the way across the grid, clear of a stronghold's target) and a line of poles down the street (none out over the harbour).
// `blackout` on each entry is the level's state (src/config.ts BLACKOUT).
function hkgCity(name:string,screens:number,kind:BlockDef['kind'],pattern:string,landmarks:string[],growth:Growth,opts:{target?:number,grids?:[number,number][],sea?:number}={},prep:(b:BlockDef)=>BlockDef=b=>b):BlockDef{
 const W=screens*960,sea:[number,number]=name.startsWith('Victoria Harbour')?[1600,9250]:[opts.sea??W,W],grids:[number,number][]=opts.grids??[[0,W/2],[W/2,W]];
 let b=prep(cityLevel('hkg',name,screens,kind,pattern,landmarks,growth,opts));const sub=scaled({...BUILDING_PRESETS.S,x:0,label:'',color:'#7f8c88',role:'substation' as const});
 for(const [g0,g1] of grids){const at=sc(g0+(g1-g0)*.4),keep=opts.target===undefined?null:sc(opts.target);
  const pick=b.buildings.filter(x=>x.kind!=='tiny'&&!x.landmark&&x.x+x.w/2>=sc(g0)&&x.x+x.w/2<sc(g1)&&(keep===null||Math.abs(x.x+x.w/2-keep)>sc(700)))
   .sort((p,q)=>Math.abs(p.x+p.w/2-at)-Math.abs(q.x+q.w/2-at))[0];
  b={...b,buildings:pick?b.buildings.map(x=>x===pick?{...sub,x:pick.x}:x):[...b.buildings,{...sub,x:at}].sort((p,q)=>p.x-q.x)};}
 return powered(b,grids,NYC_POLES(220,W-20).filter(x=>x<sea[0]||x>sea[1]));}
// ---- HK card 5, Act 1: Kowloon ----
// Level 1. Yau Ma Tei Typhoon Shelter: Sargathoth comes up waist-deep among the moored junks, deep water out west where the marine police launches
// work. Two rafts of fishing junks lie hull to hull in the shelter. Ashore at the old Wholesale Fruit Market, then east into the tenements.
function hkgShelter():BlockDef{
 const G=CONFIG.ground,S=G+46,SHORE=2300,W=7*960;
 let b=hkgCity('Yau Ma Tei Typhoon Shelter',7,'district',`>${SHORE+160},r,s,r,_,s,m,r,_,${hkgRep(HKG_LOW,2)},>3600,${hkgRep(HKG_ROW,3)}`,[],{startStage:1,cap:1,tier:1});
 const ground:[number,number][]=[[0,S+70],[sc(1300),S+70],[sc(1460),S+16],[sc(SHORE-12),S+16],[sc(SHORE),G],[sc(W),G]];
 b=clearClutter(b,[[0,SHORE+80]]);b={...b,street:b.street.filter(x=>x>sc(SHORE+80)),cars:b.cars.filter(x=>x>sc(SHORE+120))};
 return {...b,ground,poles:b.poles!.filter(x=>x>sc(SHORE+60)),spawn:sc(1560),water:[[0,sc(SHORE),S]],bands:true,junks:[[sc(300),sc(740)],[sc(900),sc(1300)]],boats:[sc(780)],police:true,blackout:1,
  units:[['police',sc(2600)],['patrol',sc(3000)],['police',sc(3800)],['patrol',sc(4600)],['police',sc(5400)],['patrol',sc(6100)]]};}
// Level 2. Temple Street: the night market under the red lanterns, the tenements wrapped in bamboo scaffolding (climb it, or reel a sheet off as a net),
// the old Yau Ma Tei Police Station as the police command post.
function hkgTemple():BlockDef{
 const row='h:bamboo,m,s,_,h,l:bamboo,m,_,s,h:bamboo,_';
 const b=hkgCity('Temple Street',7,'stronghold',hkgRep(row,4),[],{startStage:1,cap:1,tier:2},{target:4000});
 return {...b,lanterns:lanternGaps(b),night:true,target:{x:sc(4000),label:'YAU MA TEI POLICE STATION',art:'command'},police:true,air:[sc(3000)],blackout:1};}
// Level 3. Nathan Road: the Golden Mile up through Mong Kok under a canyon of neon signs hung out over the street on steel frames (reel one down onto
// whatever is under it: it lands live). The crystal at Mong Kok lifts the cap to 2.
function hkgNathan():BlockDef{
 const unit='h,m,=,l,h,=,m,x,=,s,h,=';
 const b=hkgCity('Nathan Road',7,'district',hkgRep(unit,5),[],{startStage:1,cap:1,capLift:2,tier:2});
 // A sign over the middle of every wide gap (the street between the blocks), clear of the crystal; heights vary.
 const solid=b.buildings.filter(x=>x.kind!=='tiny').sort((p,q)=>p.x-q.x),neon:[number,number][]=[];
 for(let i=1;i<solid.length;i++){const g0=solid[i-1].x+solid[i-1].w,g1=solid[i].x,m=Math.round((g0+g1)/2);if(g1-g0>=sc(380)&&Math.abs(m-sc(3900))>sc(300))neon.push([m,sc(150+(neon.length%3)*40)]);}
 return {...b,neon,crystal:sc(3900),guard:true,police:true,air:[sc(3000)],blackout:1};}
// ---- HK card 6, Act 2: the harbour ----
// Level 4. Kwai Chung Container Terminals: the berth (a container ship's water off the quay), rows of container stacks across the quay (reel one over and
// it topples into the next), then the godowns of Kwai Chung.
function hkgKwaiChung():BlockDef{
 const G=CONFIG.ground,QUAY=1200;
 let b=hkgCity('Kwai Chung Container Terminals',7,'district',`>4300,${hkgRep(HKG_LOW,4)}`,[],{startStage:2,cap:2,tier:2},{},b=>clearClutter(b,[[0,4200]]));const ground:[number,number][]=[[0,G+220],[sc(QUAY-80),G+220],[sc(QUAY),G],[sc(7*960),G]];
 const taken=b.buildings.filter(x=>x.kind!=='tiny'||x.role).map(x=>[x.x-sc(30),x.x+x.w+sc(30)]);
 const stacks:BuildingSpec[]=[];let k=0;
 for(const [r0,r1] of [[1500,2000],[2300,2850],[3150,3700]])for(let x=r0;x+BOXES.w<=r1;x+=BOXES.w+22,k++){const n=6+k%3,sx=sc(x);
  if(taken.some(([a,z])=>sx+sc(BOXES.w)>a&&sx<z))continue;stacks.push(scaled({x,w:BOXES.w,h:n*BOXES.h,hp:BOXES.hp*n,value:BOXES.value*n,kind:'medium',label:'',color:BOXES.colors[k%BOXES.colors.length],deco:'boxes'}));}
 return {...b,buildings:[...b.buildings,...stacks].sort((p,q)=>p.x-q.x),ground,water:[[0,sc(QUAY),G+6]],bands:true,spawn:sc(QUAY+20),
  street:b.street.filter(x=>x>sc(QUAY+60)),cars:b.cars.filter(x=>x>sc(QUAY+60)),poles:b.poles!.filter(x=>x>sc(QUAY+60)),
  warships:[['gunboat',sc(500)]],guard:true,police:true,air:[sc(2400),sc(4800)],blackout:2};}
// Level 5. Tsim Sha Tsui: the Peninsula and the Clock Tower, the Cross-Harbour Tunnel's portal (the army's reinforcements drive up out of it: jam it with wrecks
// or snared cars), and the old Marine Police Headquarters as the target.
function hkgTST():BlockDef{
 const portal=sc(1700),b=hkgCity('Tsim Sha Tsui',8,'stronghold',`>500,L,_,${HKG_ROW},>2300,L,_,${hkgRep(HKG_ROW,4)}`,['PENINSULA HOTEL|twin','CLOCK TOWER|tower'],{startStage:2,cap:2,tier:3},{target:6000},
  b=>clearClutter({...b,buildings:b.buildings.filter(x=>x.landmark||x.x+x.w<portal-sc(140)||x.x>portal+sc(PORTAL.w+140))},[[1500,2000]]));
 return {...b,harbourTunnel:portal,
  target:{x:sc(6000),label:'MARINE POLICE HQ',art:'command'},guard:true,police:true,air:[sc(2600)],blackout:2};}
// Level 6. Victoria Harbour, Signal No. 8: the Tsim Sha Tsui promenade, nine screens of typhoon harbour, the Wan Chai waterfront. Deep water the whole way
// (Sargathoth walks the bed under the navy; swimmers cross at the surface), barges at anchor as decks to stand and fight on, Star Ferries to ride at
// Stage 2, the crystal grown through the barge mid-harbour. Rain the whole level.
const STORM:Mood={top:'#1b2430',bottom:'#3f4a55',far:'#2a333d',mid:'#232b34',near:'#1a2028',win:'#ffd98a',lights:.8,sun:'#9aa3ab',rain:true};
function hkgHarbour():BlockDef{
 const G=CONFIG.ground,W=11*960,E=[1650,9200],BED=G+300;
 const b=hkgCity('Victoria Harbour, Signal No. 8',11,'district',`>400,s,m,r,_,s,m,_,>${E[1]+120},${hkgRep(HKG_ROW,2)}`,[],{startStage:2,cap:2,capLift:3,tier:3},{},b=>clearClutter(b,[[E[0]-60,E[1]+60]]));
 const ground:[number,number][]=[[0,G],[sc(E[0]),G],[sc(E[0]+250),BED],[sc(E[1]-250),BED],[sc(E[1]),G],[sc(W),G]];
 const B=[[2700,3300],[4300,5000],[5100,5700],[7000,7600],[8100,8600]],wharves=B.map(([a,z])=>[sc(a),sc(z)] as [number,number]),n=([a,z]:number[])=>Math.max(2,Math.round((z-a)/170));
 return {...b,ground,water:[[sc(E[0]),sc(E[1]),G+6]],bands:true,wharves,bridge:{x0:wharves[0][0],x1:wharves[0][1],spans:n(B[0]),more:wharves.slice(1).map((w,i)=>[w[0],w[1],n(B[i+1])] as [number,number,number])},
  street:b.street.filter(x=>x<sc(E[0]-60)||x>sc(E[1]+60)),cars:b.cars.filter(x=>x<sc(E[0]-60)||x>sc(E[1]+60)),
  ferries:[sc(E[0]+10),sc(6200),sc(8800)],boats:[sc(3800),sc(6600)],warships:[['gunboat',sc(4000)],['gunboat',sc(7900)],['destroyer',sc(6400)]],
  moodRamp:[[0,STORM]],start:sc(1400),crystal:sc(5400),guard:true,exits:{west:'Cheung Chau',east:'The Mid-Levels'},blackout:2};}
// ---- HK card 8, Act 3: the island ----
// Secret. Cheung Chau, the Bun Festival: he comes ashore in the fishing harbour (junks moored, a marine police launch), up the waterfront lanes past
// Pak Tai Temple, then up onto the festival ground, where the bun towers stand, and down the lanes on the far side. The piu sik parade rolls west down
// the whole island. Reel a bun tower over and its buns pour off and roll down the lanes, bowling the police over; ride a float, or wreck it.
const CC={shore:640,plaza:[2250,3400] as [number,number],rise:60,towers:[2520,2820,3120],parade:[4700,900] as [number,number]};
function hkgCheungChau():BlockDef{
 const G=CONFIG.ground,S=G+46,[p0,p1]=CC.plaza;
 let b=hkgCity('Cheung Chau',5,'district',`>760,s,r,s,_,s,_,>1700,s,>${p1+700},s,_,m,s`,[],{startStage:3,cap:3,tier:5,secret:true},{grids:[[0,2400],[4000,4800]]});
 b=clearClutter(b,[[0,CC.shore+100],[p0-480,p1+620]],true);
 const temple=hall(1340,220,110,'PAK TAI TEMPLE','#c94a3a','wall',260),towers=CC.towers.map(x=>scaled({x,w:BUNS.w,h:BUNS.h,hp:BUNS.hp,value:BUNS.value,kind:'medium',label:'',color:'#c9b46a',deco:'buns'}));
 b={...b,buildings:[...b.buildings.filter(x=>x.x+x.w<sc(1300)||x.x>sc(1600)),temple,...towers].sort((p,q)=>p.x-q.x)};
 const ground:[number,number][]=[[0,S+40],[sc(CC.shore-120),S+40],[sc(CC.shore),G],[sc(p0-450),G],[sc(p0),G-CC.rise],[sc(p1),G-CC.rise],[sc(p1+600),G],[sc(4800),G]];
 const keep=(x:number)=>x>sc(CC.shore+120)&&(x<sc(p0-480)||x>sc(p1+620));
 return {...b,ground,spawn:sc(900),water:[[0,sc(CC.shore),S]],bands:true,junks:[[sc(120),sc(470)]],boats:[sc(300)],street:b.street.filter(keep),cars:b.cars.filter(keep),poles:b.poles!.filter(x=>x>sc(CC.shore+120)),
  buns:CC.towers.map(x=>sc(x)),parade:[sc(CC.parade[0]),sc(CC.parade[1])],
  after:'The Mid-Levels',secretId:'cheungchau',lore:'THE LAST FERRY OUT BEFORE THE STORM.',guard:true,police:true,blackout:1,air:[sc(2000),sc(3900)],
  units:[['police',sc(1250)],['police',sc(2000)],['police',sc(2950)],['police',sc(3700)],['police',sc(4300)]]};}
// Level 7. The Mid-Levels: Sheung Wan's dried-seafood streets (bamboo on the tenements), then the hillside, with the covered escalator running up it to
// the towers on the terrace above. It carries whatever stands on it uphill (him included); stomp a section and it stops, and what is on it slides back
// down; a heavy hit on the drive housing at the top reverses it, and it brings the troops on it down to him.
const ML={hill:[2950,5650] as [number,number],rise:170};
function hkgMidLevels():BlockDef{
 const [h0,h1]=ML.hill;
 let b=hkgCity('The Mid-Levels',8,'district',`${hkgRep('h:bamboo,m,s,_,l,h:bamboo,_,m,s,_',2)},>${h1+250},${hkgRep(HKG_TALL,2)}`,[],{startStage:3,cap:3,tier:4},{},b=>clearClutter(b,[[h0-100,h1+200]],true));
 b=terrain(b,[[0,0],[h0,0],[h1,ML.rise],[8*960,ML.rise]]);
 return {...b,escalator:[sc(h0+60),sc(h1-40),1],street:b.street.filter(x=>x<sc(h0-100)||x>sc(h1+200)),cars:b.cars.filter(x=>x<sc(h0-100)||x>sc(h1+200)),
  guard:true,police:true,air:[sc(2600),sc(4400),sc(6400)],blackout:3,
  units:[['soldier',sc(3900)],['soldier',sc(4500)],['apc',sc(5100)],['soldier',sc(5400)],['tank',sc(6100)]]};}
// Level 8. Admiralty: the towers, then the Convention Centre on the harbour (the army's field HQ, the target), with the harbour off the east end where
// Atomotitan stands in the water. His stray beams lance across the level from there (`stray`). When the Convention Centre falls the lights go out.
function hkgAdmiralty():BlockDef{
 const G=CONFIG.ground,W=8*960,SEA=6950;
 let b=hkgCity('Admiralty',8,'stronghold',`${hkgRep(HKG_TALL,3)},${hkgRep(HKG_ROW,3)}`,[],{startStage:3,cap:3,tier:4},{target:5600},b=>clearClutter(b,[[SEA-60,W]],true));
 const ground:[number,number][]=[[0,G],[sc(SEA),G],[sc(SEA+120),G+200],[sc(W),G+200]];
 return {...b,ground,water:[[sc(SEA),sc(W),G+6]],bands:true,stray:sc(7400),street:b.street.filter(x=>x<sc(SEA-60)),cars:b.cars.filter(x=>x<sc(SEA-60)),poles:b.poles!.filter(x=>x<sc(SEA-60)),
  target:{x:sc(5600),label:'CONVENTION CENTRE',art:'command'},guard:true,police:true,air:[sc(2600),sc(4000)],blackout:3,lightsOut:true};}
// ---- HK card 9: Central ----
// Level 9. Central (boss): the last push through Statue Square past the old Supreme Court in the dark, then the harbourfront under the towers (the Bank of China,
// the HSBC Building, IFC) with the ferry piers and the harbour off the east end. Three grids: the approach, the towers, the harbourfront. Atomotitan comes up out
// of the harbour when the kaiju reaches the towers and plugs in: a lit tower feeds his plates each phase (IFC first, then HSBC), and each break needs the feeder
// down as well as his health. Each break puts a band of the skyline out; the last phase is lights out, his plates the only light, and Atom Rave.
const CEN={approach:2400,towers:4000,sea:4950,x:5150,wake:3100};
function hkgCentral():BlockDef{
 const G=CONFIG.ground,W=6*960;
 let b=hkgCity('Central',6,'boss',`>300,m,s,_,L,_,m,s,_,h,_,>${CEN.approach+100},L,_,m,_,L,_,>${CEN.towers+150},L,_,s`,['OLD SUPREME COURT|twin','BANK OF CHINA|needle','HSBC BUILDING|tower','IFC TWO|tower'],{startStage:3,cap:3,tier:5},
  {grids:[[0,CEN.approach],[CEN.approach,CEN.towers],[CEN.towers,W]],sea:CEN.sea},b=>clearClutter(b,[[CEN.sea-60,W]],true));
 const ground:[number,number][]=[[0,G],[sc(CEN.sea),G],[sc(CEN.sea+120),G+200],[sc(W),G+200]];
 const at=(label:string)=>{const t=b.buildings.find(x=>x.label===label)!;return t.x+t.w/2;};
 return {...b,ground,water:[[sc(CEN.sea),sc(W),G+6]],bands:true,street:b.street.filter(x=>x<sc(CEN.sea-60)),cars:b.cars.filter(x=>x<sc(CEN.sea-60)),poles:b.poles!.filter(x=>x<sc(CEN.sea-60)),
  finale:{x:sc(CEN.x),wake:sc(CEN.wake),breaks:[.66,.33],feeders:[at('IFC TWO'),at('HSBC BUILDING')],bands:[2,1]},police:true,guard:true,blackout:2,
  // The army's last push through Statue Square, ahead of the wake.
  units:[['soldier',sc(600)],['apc',sc(1000)],['tank',sc(1400)],['soldier',sc(1700)],['tank',sc(2100)],['artillery',sc(2500)],['helicopter',sc(1600),520]],air:[sc(1400)]};}
const HONG_KONG:BlockDef[]=[
 // 1. Act 1 (Stage 1, cap 1). Yau Ma Tei Typhoon Shelter: up out of the water among the junk rafts, then ashore and into the tenements.
 hkgShelter(),
 // 2. Temple Street: the night market under bamboo scaffolding; the old Yau Ma Tei Police Station is the police command post.
 hkgTemple(),
 // 3. Nathan Road: the Golden Mile under its neon signs; the crystal at Mong Kok lifts the cap to 2.
 hkgNathan(),
 // 4. Act 2 (Stage 2, cap 2). Kwai Chung Container Terminals.
 hkgKwaiChung(),
 // 5. Tsim Sha Tsui: the army holds the point; the old Marine Police Headquarters is the target.
 hkgTST(),
 // 6. Victoria Harbour, Signal No. 8: the crossing (card 6 floods it). The crystal mid-harbour lifts the cap to 3. The east exit leads on
 // to the Mid-Levels (the main route); the west exit, back to the Outlying Islands pier, leads to the secret Cheung Chau.
 hkgHarbour(),
 // 7. Act 3 (Stage 3, cap 3). The Mid-Levels: Sheung Wan, then up the hill on the escalator.
 hkgMidLevels(),
 // 8. Admiralty: the Convention Centre is the army's field HQ; Atomotitan stands out in the harbour and his stray beams cross the level.
 hkgAdmiralty(),
 // 9. Central (boss): Statue Square, then the harbourfront under the towers. Atomotitan comes up out of the harbour, plugged into the grid.
 hkgCentral(),
 // Secret. Cheung Chau, reached from the harbour's west exit; rejoins the route at the Mid-Levels on the ferry into Central.
 hkgCheungChau(),
];
// The old Tokyo districts, kept verbatim as the off-route fixture city 'tyo-classic' since the TYO rework (docs/TYO_REWORK.md): the elevated
// railway on blocks 1, 2 and 4, boss Atomotitan, rain on the city mood.
const TYO_CLASSIC:BlockDef[]=[
 railway(district('tyo','Shinjuku District',4,[[400,'m','cache'],[515,'h'],[650,'L','METROPOLITAN GOVT|twin'],[854,'S'],[1161,'x'],[1274,'n'],[1345,'x'],[1456,'m','cache'],[2024,'x'],[2137,'L','KABUKICHO TOWER|tower'],[2410,'x','radar'],[2532,'S'],[2774,'l'],[2927,'m','tank'],[3047,'m','tank'],[3166,'L','HANAZONO SHRINE|pagoda'],[3474,'m'],[3592,'m']],[190,840,1490,2130,2830,3470],[470,1180,1860,2460,3150],'district',1920),300,3500),
 railway(district('tyo','Chuo Corridor',6,[[400,'m','cache'],[519,'x'],[634,'m','tank'],[751,'s','tank'],[845,'F'],[1106,'L','TOKYO STATION|dome'],[1307,'l'],[1460,'m','cache'],[1586,'S'],[1833,'l'],[1989,'n'],[2058,'h'],[2192,'x'],[2575,'l'],[3003,'m','tank'],[3121,'L','GINZA WAKO|tower'],[3549,'m','tank'],[3669,'l'],[3823,'n'],[3891,'x','radar'],[4013,'S'],[4256,'n'],[4326,'m'],[4444,'l'],[4602,'l'],[4766,'F'],[4986,'L','KABUKI-ZA|pagoda'],[5228,'m'],[5348,'s']],[220,960,1690,2370,3070,3790,4510,5250],[620,1300,2010,2760,3390,4150,4880,5570],'district',2880),300,5400),
 district('tyo','Crystal Heart',8,[[400,'h'],[534,'s'],[619,'h'],[753,'m'],[869,'h'],[1006,'l'],[1159,'m'],[1274,'l'],[1431,'m'],[1551,'m'],[1670,'s'],[1756,'l'],[1910,'x'],[2026,'l'],[2182,'l'],[2335,'x'],[2450,'l'],[2607,'m'],[2723,'h'],[2861,'l'],[3015,'s'],[3102,'x'],[3360,'b'],[3600,'b'],[3760,'b'],[4020,'b'],[4290,'b'],[4420,'h'],[4553,'l'],[4708,'h'],[4842,'s'],[4928,'n'],[4999,'l'],[5157,'l'],[5313,'m'],[5433,'l'],[5589,'m'],[5709,'x'],[5823,'n'],[5893,'h'],[6027,'n'],[6095,'h'],[6232,'m'],[6349,'s'],[6434,'l'],[6590,'h'],[6727,'s'],[6815,'h'],[6950,'n'],[7021,'s'],[7107,'n'],[7175,'m'],[7294,'s'],[7382,'m'],[7499,'n']],[200,1100,1960,2850,4540,5440,6350,7210],[650,1530,2390,3210,4510,5410,6290,7160],'stronghold'),
 railway(district('tyo','Tokyo Final Offensive',8,[[400,'h','cache'],[538,'l'],[693,'n'],[761,'m','cache'],[1103,'L','TOKYO TOWER|lattice'],[1306,'s','tank'],[1389,'l'],[1553,'S'],[1817,'m','tank'],[1935,'h'],[2072,'h'],[2209,'x'],[2331,'F'],[2538,'m'],[2656,'l'],[2811,'m'],[2929,'L','SKYTREE|needle'],[3357,'m'],[3474,'h'],[3970,'l'],[4127,'l'],[4535,'n'],[4602,'x'],[4717,'l'],[4870,'L','SENSŌ-JI|pagoda'],[5074,'F'],[5283,'x','radar'],[5395,'l'],[5551,'m','tank'],[5667,'l'],[5831,'S'],[6048,'h'],[6186,'l'],[6341,'s','tank'],[6427,'h'],[6791,'L','SHIBUYA 109|tower'],[7038,'l'],[7192,'x'],[7493,'m']],[200,960,1690,2410,3170,3910,4620,5390,6150,6900],[580,1300,2040,2780,3520,4270,5020,5760,6510,7290],'district',3840),300,7300),
 district('tyo','Atomotitan Arena',4,[[530,'h'],[980,'l'],[1440,'m'],[1850,'s'],[2250,'t'],[2630,'h'],[3070,'l'],[3510,'s']],[360,860,1320,2130,2940,3390],[390,1280,2090,2920],'boss'),
];
// ---- Tokyo (TYO rework scaffold, docs/TYO_REWORK.md) ----
// Nine route levels plus the secret Sumida River Fireworks, as placeholders drawn with cityLevel() and the existing presets. Names, screens, kind,
// growth, exits and the rejoin are final; the layouts and each level's one new mechanic (floodgates, arches, resonance, the walkers, the schedule,
// the cannon finale) come in the later cards. Atomotitan plays here, MechaKaiban is the boss (the shared moveset on his placeholder silhouette
// until card 6). The quake-proof towers stay city-wide (style 'tyo'). Neon canyons: towers, glass, low blocks between.
// Placeholder answers to the plan's open questions, kept in one place each so they are easy to change: rain on TYO_RAIN's levels (question 6),
// the boss arena at the foot of Tokyo Tower (5), the Sumida fireworks secret (7), the Shimbashi riot-police depot as the Act 1 stronghold (8);
// the Imperial Palace and Yasukuni are on no level (9).
// Act 1 is police only (tier 1: the plan's 1/2/2 put army squads on Shimbashi and Akihabara, where a Stage 1 Atomotitan at difficulty 4 went
// down; see the plan's card 1 notes). Act 1 is also mostly low-rise: at Stage 1 nearly everything taller than a small block is quake-proof (TWISTS.quakeHeight) and takes half of
// every blow, so a Stage 1 kaiju in a canyon of towers is pinned under the guns (card 4 lays the real levels out; see the plan's card 1 notes).
const TYO_ROW='h,m,s,_,l,h,_,m,x,_',TYO_TALL='l,x,h,_,n,l,_,h,m,_',TYO_LOW='s,m,s,_',TYO_BAY='s,r,s,t,_',TYO_ARCH='r,s,r,_,s,r,_';
const tyoRep=(unit:string,n:number)=>Array(n).fill(unit).join(',');
export const TYO_RAIN=['Odaiba','The Shinkansen line','Tokyo Tower'];
const TYO_SECRET='Sumida River Fireworks',TYO_REJOIN='Asakusa and the Sumida';
// ---- TYO card 4, Act 1: the bay (src/config.ts TYO1) ----
// A building of the card's own (a flood gate, an arch) standing on the street at x: whatever else stood there (bar a landmark) makes way.
function tyoPlace(b:BlockDef,add:BuildingSpec[]):BlockDef{const keep=b.buildings.filter(x=>x.landmark||!add.some(a=>x.x<a.x+a.w+12&&x.x+x.w>a.x-12));return {...b,buildings:[...keep,...add].sort((p,q)=>p.x-q.x)};}
// Level 1. Odaiba: he comes ashore from Tokyo Bay (spawned swimming, the police boats working the water) onto the reclaimed land: the exhibition halls,
// the TV station, the automated transit line on its guideway (the elevated line, an automated-train look). Three flood gates hold the bay back:
// one in the sea wall where he comes ashore, two at the canal mouths further in. Rain.
// Level 7 (Act 3). Asakusa and the Sumida: Sensō-ji and the shopping street up to its pagoda, the Sumida with the Azumabashi bridge and the water buses,
// and on the far bank the Skytree (`mast`): climbable, and from its Tembo deck the Fission Beam fires down on the whole district with nothing in the way.
const TYO_SUMIDA={water:[3300,4100] as [number,number],bridge:[3240,4160] as [number,number],spans:4,depth:96,skytreeH:640};
function tyoAsakusa():BlockDef{const G=CONFIG.ground,S=G+46,R=TYO_SUMIDA,W=8*960;
 let b=cityLevel('tyo',TYO_REJOIN,8,'district',`>400,r,s,r,_,s,r,s,_,>1500,L,_,r,s,_,s,m,_,>${R.bridge[1]+80},${tyoRep(TYO_TALL,1)},>5200,L,_,${tyoRep(TYO_TALL,2)}`,
  ['SENSŌ-JI|pagoda','SKYTREE|skytree'],{startStage:3,cap:3,tier:4});
 // The Skytree stands taller than a stock landmark (its parts follow: src/hitbox.ts 'skytree').
 b={...b,buildings:b.buildings.map(x=>{if(x.label!=='SKYTREE')return x;const h=sc(R.skytreeH);return {...x,h,color:'#cfd6dc',parts:shapeParts('skytree','tyo',x.w,h)};})};
 // Nothing stands, parks or walks in the river or on the bridge's approaches.
 b=clearClutter(b,[[R.bridge[0]-60,R.bridge[1]+60]]);b={...b,street:b.street.filter(x=>x<sc(R.bridge[0]-80)||x>sc(R.bridge[1]+60)),cars:b.cars.filter(x=>x<sc(R.bridge[0]-300)||x>sc(R.bridge[1]+60))};
 const ground:[number,number][]=[[0,G],[sc(R.water[0]),G],[sc(R.water[0]+50),S+R.depth],[sc(R.water[1]-50),S+R.depth],[sc(R.water[1]),G],[sc(W),G]];
 return {...b,ground,water:[[sc(R.water[0]),sc(R.water[1]),S]],bands:true,bridge:{x0:sc(R.bridge[0]),x1:sc(R.bridge[1]),spans:R.spans},boats:[sc(3500),sc(3900)],
  mast:true,guard:true,police:true,air:[sc(2600),sc(4400),sc(6400)]};}
// Secret (card 9). The Sumida River Fireworks: the riverbank crowded with food stalls (tarp runs) under strings of paper lanterns, the river with
// the fireworks barges moored in it (`fireworks`, src/config.ts FIREWORKS: shells burst overhead and hit aircraft; grab a barge's launcher rack and aim
// them; break a barge and its whole load goes up), more stalls on the far bank. Night, clear. Tier 5 but light: police boats on the river, a couple of
// helicopters, the city response stopping at the evacuation (`response:1`). Rejoins the route up the river at Asakusa.
const TYO_FESTIVAL={water:[1900,3700] as [number,number],depth:96,barges:[2250,2800,3350]};
function tyoFireworks():BlockDef{const G=CONFIG.ground,S=G+46,R=TYO_FESTIVAL,W=5*960;
 let b=cityLevel('tyo',TYO_SECRET,5,'district',`>150,r,s,_,>3880,s,_`,[],{startStage:3,cap:3,tier:5,secret:true});
 const run=(id:number,x0:number,n:number,color:string)=>Array.from({length:n},(_,i)=>({x:sc(x0)+i*(TARP.stallW+Math.round(TARP.gap*.62)),w:TARP.stallW,h:TARP.stallH+(i%2?6:0),hp:TARP.hp,value:50,kind:'medium' as const,label:'',color:i%2?color:'#e8d9b0',deco:'mstall',tarp:id}));
 const stalls=[...run(1,750,4,'#c2402b'),...run(2,1416,3,'#3f5fa6'),...run(3,4180,4,'#c2402b')];
 b={...b,buildings:[...b.buildings,...stalls]};
 b=clearClutter(b,[[R.water[0]-40,R.water[1]+40]]);b={...b,street:b.street.filter(x=>x<sc(R.water[0]-80)||x>sc(R.water[1]+60)),cars:b.cars.filter(x=>x<sc(R.water[0]-300)||x>sc(R.water[1]+60))};
 const ground:[number,number][]=[[0,G],[sc(R.water[0]),G],[sc(R.water[0]+50),S+R.depth],[sc(R.water[1]-50),S+R.depth],[sc(R.water[1]),G],[sc(W),G]];
 return {...b,ground,water:[[sc(R.water[0]),sc(R.water[1]),S]],bands:true,lanterns:lanternGaps(b),night:true,fireworks:R.barges.map(sc),boats:[sc(2550),sc(3100)],
  air:[sc(2400),sc(3600)],units:[],response:1,after:TYO_REJOIN,secretId:'sumida',lore:'THE FESTIVAL GOES ON UNDER THE FIREWORKS.',guard:true,police:true};}
// Level 8 (Act 3). Ichigaya: the road up the hill from the outer moat runs over the floodway (armour comes up its service ramps until a slam or a
// pound breaks in and the water comes through), then the Defense Ministry compound: the target, with its radio mast and helipad.
const TYO_FLOODWAY:[number,number]=[3320,4540];
function tyoIchigaya():BlockDef{const F=TYO_FLOODWAY;
 const b=cityLevel('tyo','Ichigaya',8,'stronghold',`${tyoRep(TYO_ROW,2)},>${F[0]},=,=,=,>${F[1]},${tyoRep(TYO_TALL,3)}`,[],{startStage:3,cap:3,tier:4},{target:5600});
 return {...b,target:{x:sc(5600),label:'DEFENSE MINISTRY',art:'ichigaya'},floodway:[sc(F[0]),sc(F[1])],guard:true,police:true,air:[sc(2600),sc(4000)]};}
// Level 9 (boss). Tokyo Tower: two screens through Shiba Park and Zōjō-ji's grounds, the army's last push in the rain, then the arena at the foot of the
// tower. Past `wake` the helicopters lower MechaKaiban in at `drop`; the cannon finale (`finale.cannon`, src/config.ts BEAMLOCK): at each break his health
// holds until the chest cannon is beaten, and at the last the cannon cuts the tower's legs. The city response stops at martial law (`response:2`): his
// fight runs long, and the air strike's bombing runs on top of his cannon killed the QA bot (card 6).
const TYO_TOWER={x:3500,wake:2500,drop:4600};
function tyoTower():BlockDef{const T=TYO_TOWER;
 const b=cityLevel('tyo','Tokyo Tower',6,'boss',`>300,s,r,_,s,r,_,>1200,L,_,r,s,_,>${T.x},L,_,>5300,s`,['ZŌJŌ-JI|pagoda','TOKYO TOWER|lattice'],{startStage:3,cap:3,tier:5});
 return {...b,finale:{x:sc(T.drop),wake:sc(T.wake),breaks:[.66,.33],cannon:true},response:2,police:true};}
function tyoOdaiba():BlockDef{const G=CONFIG.ground,S=G+46,SHORE=2000,W=7*960;
 let b=cityLevel('tyo','Odaiba',7,'district',`>${SHORE+300},w,s,_,r,K:TV STATION,_,s,w,_,${tyoRep(TYO_BAY,2)},w,r,_,${tyoRep(TYO_BAY,3)}`,[],{startStage:1,cap:1,tier:1});
 // The TV station is the armory slot's block ('K' sets the size), relabelled and without the armory's role.
 b={...b,buildings:b.buildings.map(x=>x.role==='armory'?{...x,role:undefined,label:'TV STATION',color:'#9aa3ad'}:x)};
 b=clearClutter(b,[[0,SHORE+120]]);b={...b,street:b.street.filter(x=>x>sc(SHORE+120)),cars:b.cars.filter(x=>x>sc(SHORE+160))};
 const gates=[SHORE+90,3700,5500].map(x=>sc(x)),g=TYO1.gate;
 b=tyoPlace(b,gates.map(x=>({x:x-g.w/2,w:g.w,h:g.h,hp:g.hp,value:300,kind:'medium',label:'FLOOD GATE',color:'#6d7a80',deco:'floodgate'} as BuildingSpec)));
 const ground:[number,number][]=[[0,S+70],[sc(1100),S+70],[sc(1260),S+16],[sc(SHORE-12),S+16],[sc(SHORE),G],[sc(W),G]];
 return {...railway(b,SHORE+700,SHORE+3300),ground,water:[[0,sc(SHORE),S]],bands:true,spawn:sc(700),boats:[sc(400),sc(1500)],police:true,floodgates:gates,
  units:[['police',sc(SHORE+500)],['patrol',sc(3800)],['police',sc(6000)]]};}
// Level 2. Shimbashi: salaryman bars and shops built into the arches under the elevated line (break one and the span over it sags; two side by side
// and the line comes down, with any train on it, on whatever sheltered under it), the riot police holding their bus depot. Night.
function tyoShimbashi():BlockDef{
 let b=cityLevel('tyo','Shimbashi',7,'stronghold',tyoRep(TYO_ARCH,4),[],{startStage:1,cap:1,tier:1},{target:4000});
 const a=sc(500),P=ELEVATED.pillar,spans=[0,1,2,5,6,7].map(i=>a+i*P),arches:[number,number][]=spans.map(x=>[x+18,x+P-18]);
 b=tyoPlace(b,arches.map(([x0,x1],i)=>({x:x0,w:x1-x0,h:ELEVATED.height-8,hp:120,value:220,kind:'medium',label:['BAR','YAKITORI','IZAKAYA','RAMEN','BAR','KARAOKE'][i%6],color:'#7a4a3a',deco:'arch'} as BuildingSpec)));
 return {...railway(b,500,500+9*ELEVATED.pillar/CONFIG.cityScale),arches,night:true,target:{x:sc(4000),label:'RIOT POLICE DEPOT',art:'kidotai'},police:true,response:2,
  // One squad shelters in the third arch, at the end of the first run (one per arch was too much for a Stage 1 Atomotitan: see the plan's card 4 notes).
  units:arches.filter((_,i)=>i===2).map(([x0,x1])=>['police',(x0+x1)/2-8] as ['police',number])};}
// Level 3. Akihabara: Electric Town. Electronics stores and arcades with signs stacked up every facade (they short out when hit: sparks through the
// troops, a stun for anything mechanical, charge for his plates); the Chuo line crossing on its bridge. The crystal has grown up through an arcade
// on the main street and lifts the cap to 2.
function tyoAkihabara():BlockDef{
 const b=cityLevel('tyo','Akihabara',7,'district',`${TYO_ARCH},${tyoRep(TYO_BAY,4)}`,[],{startStage:1,cap:1,capLift:2,tier:1});
 let n=0;const buildings=b.buildings.map(x=>x.kind!=='tiny'&&!x.landmark&&x.x>sc(600)&&x.x<sc(6200)&&n++%3!==2?{...x,electric:true,label:x.label||'ELECTRIC'}:x);
 return {...railway({...b,buildings},3600,4600),crystal:sc(2400),guard:true,police:true};}
// ---- TYO card 5, Act 2: the west side (src/config.ts TYO2) ----
// Level 4. Shibuya: the scramble crossing in the middle of the level under the giant screens (they show the kaiju live), the station and the
// shopping towers either side. The crossing is open street (nothing stands on it); the facades round it carry the screens.
function tyoShibuya():BlockDef{
 let b=cityLevel('tyo','Shibuya',7,'district',tyoRep(TYO_ROW,5),[],{startStage:2,cap:2,tier:2});
 const X=3300,W=360,x0=sc(X-W/2),x1=sc(X+W/2);
 b={...b,buildings:b.buildings.filter(x=>x.landmark||x.x+x.w<x0-30||x.x>x1+30),cars:b.cars.filter(x=>x<x0-60||x>x1+20)};
 const near=b.buildings.filter(x=>x.kind!=='tiny'&&x.w>=60&&Math.abs(x.x+x.w/2-sc(X))<TYO2.scramble.screens).sort((p,q)=>Math.abs(p.x+p.w/2-sc(X))-Math.abs(q.x+q.w/2-sc(X))).slice(0,4);
 b={...b,buildings:b.buildings.map(x=>near.includes(x)?{...x,board:true}:x),street:b.street.filter(x=>x<x0-20||x>x1+20)};
 return {...b,scramble:{x:sc(X),w:x1-x0},guard:true,police:true,air:[sc(2400),sc(4800)],response:1};}
// Level 6. The Shinkansen line: the viaduct runs the length of the level (from Shinagawa's towers out over the low-rise blocks and the canals),
// with the bullet train on it on a schedule. The scaffold layout, the crystal and the two exits stay.
const TYO_VIADUCT={elevated:[sc(300),sc(9300)] as [number,number],shinkansen:true};
const TYO_LEVELS:BlockDef[]=[
 // 1. Act 1 (Stage 1, cap 1). Odaiba: ashore from the bay under the Rainbow Bridge (card 4 puts the start in the water and the flood gates in the sea wall).
 tyoOdaiba(),
 // 2. Shimbashi: the railway arches; the riot police hold a bus depot (art 'command' until card 4's 'kidotai').
 tyoShimbashi(),
 // 3. Akihabara: Electric Town; the crystal grown up through an arcade lifts the cap to 2.
 tyoAkihabara(),
 // 4. Act 2 (Stage 2, cap 2). Shibuya: the scramble crossing under the giant screens.
 tyoShibuya(),
 // 5. Shinjuku: the army's command post in the Metropolitan Government Building (art 'command' until card 5's 'tocho').
 {...cityLevel('tyo','Shinjuku',8,'stronghold',tyoRep(TYO_TALL,5),[],{startStage:2,cap:2,tier:3},{target:6000}),
  target:{x:sc(6000),label:'METROPOLITAN GOVT',art:'tocho'},guard:true,police:true,air:[sc(2600)],resonance:true},
 // 6. The Shinkansen line: there and back from Shinagawa, mid-map. The crystal in the train stopped on the viaduct lifts the cap to 3. The east
 // exit leads back into the centre (the main route, Asakusa); the west exit, down to the river, leads to the secret Sumida River Fireworks.
 {...cityLevel('tyo','The Shinkansen line',10,'district',`${tyoRep(TYO_LOW,3)},>3400,=,=,>6200,=,>7400,${tyoRep(TYO_ROW,2)}`,[],{startStage:2,cap:2,capLift:3,tier:3}),
  start:sc(4800),crystal:sc(5600),guard:true,exits:{west:TYO_SECRET,east:TYO_REJOIN},...TYO_VIADUCT},
 // 7. Act 3 (Stage 3, cap 3). Asakusa and the Sumida: Sensō-ji, the river, the Skytree on the far bank.
 tyoAsakusa(),
 // 8. Ichigaya: the Defense Ministry compound, the project's headquarters and the army's last stand, the floodway under the road up the hill.
 tyoIchigaya(),
 // 9. Tokyo Tower (boss): Shiba Park, then the foot of the tower. MechaKaiban drops in; the cannon finale.
 tyoTower(),
 // Secret. The Sumida River Fireworks, reached from the Shinkansen line's west exit; rejoins the route up the river at Asakusa.
 tyoFireworks(),
];
// Rain per level (open question 6, proposed 1, 6 and 9): change TYO_RAIN to move it.
// The project schedule (card 2, src/config.ts PROJECT): 1 rollout in Act 1 and the secret (the festival goes on), 2 walkers in Act 2, 3 targeting
// in Act 3 until Ichigaya's target falls (`launch`: then 4), 4 at Tokyo Tower.
export const TYO_MECHA:Record<string,1|2|3|4>={'Odaiba':1,'Shimbashi':1,'Akihabara':1,'Shibuya':2,'Shinjuku':2,'The Shinkansen line':2,
 [TYO_REJOIN]:3,'Ichigaya':3,'Tokyo Tower':4,[TYO_SECRET]:1};
const TOKYO:BlockDef[]=TYO_LEVELS.map(b=>({...(TYO_RAIN.includes(b.name)?{...b,rain:true}:b),mecha:TYO_MECHA[b.name],...(b.name==='Ichigaya'?{launch:true}:{})}));
export const LEVELS:BlockDef[][]=[
 SAN_FRANCISCO,
 NEW_YORK,
 MEXICO_CITY,
 PARIS,
 HONG_KONG,
 TOKYO,

 NYC_CLASSIC,
 SYDNEY,
 MEX_CLASSIC,
 PAR_CLASSIC,
 SYD_CLASSIC,
 HKG_CLASSIC,
 TYO_CLASSIC,
];
// City systems for every city's open blocks (and Midtown): a west and an east grid and, outside Paris (cables run underground there),
// a line of power poles down the street. Their substations, fuel stations, radars and rooftop tanks are in the entries above.
for(const [n,grids,poles] of [
 ['Midtown Corridor',[[0, 2880], [2880, 5760]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 3860, 4140, 4420, 4700, 4980, 5260, 5540]],
 ['Centro Histórico',[[0, 1920], [1920, 3840]],[220, 500, 780, 1060, 1340, 1620, 2180, 2460, 2740, 3020, 3300, 3580]],
 ['Reforma Avenue',[[0, 2880], [2880, 5760]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 3860, 4140, 4420, 4700, 4980, 5260, 5540]],
 ['Chapultepec Assault',[[0, 3840], [3840, 7680]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 4140, 4420, 4700, 4980, 5260, 5540, 5820, 6100, 6380, 6660, 6940, 7220]],
 ['Left Bank',[[0, 1920], [1920, 3840]],[]],
 ['Grand Boulevards',[[0, 2880], [2880, 5760]],[]],
 ['Seine Offensive',[[0, 3840], [3840, 7680]],[]],
 ['Kowloon Streets',[[0, 1920], [1920, 3840]],[220, 500, 780, 1060, 1340, 1620, 2180, 2460, 2740, 3020, 3300, 3580]],
 ['Nathan Road',[[0, 2880], [2880, 5760]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 3860, 4140, 4420, 4700, 4980, 5260, 5540]],
 ['Victoria Assault',[[0, 3840], [3840, 7680]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 4140, 4420, 4700, 4980, 5260, 5540, 5820, 6100, 6380, 6660, 6940, 7220]],
 ['Shinjuku District',[[0, 1920], [1920, 3840]],[220, 500, 780, 1060, 1340, 1620, 2180, 2460, 2740, 3020, 3300, 3580]],
 ['Chuo Corridor',[[0, 2880], [2880, 5760]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 3860, 4140, 4420, 4700, 4980, 5260, 5540]],
 ['The Rocks',[[0, 1920], [1920, 3840]],[220, 500, 780, 1060, 1340, 1620, 2180, 2460, 2740, 3020, 3300, 3580]],
 ['George Street',[[0, 2880], [2880, 5760]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 3860, 4140, 4420, 4700, 4980, 5260, 5540]],
 ['Harbour Bridge Assault',[[0, 3840], [3840, 7680]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 4140, 4420, 4700, 4980, 5260, 5540, 5820, 6100, 6380, 6660, 6940, 7220]],
 ['Tokyo Final Offensive',[[0, 3840], [3840, 7680]],[220, 500, 780, 1060, 1340, 1620, 1900, 2180, 2460, 2740, 3020, 3300, 3580, 4140, 4420, 4700, 4980, 5260, 5540, 5820, 6100, 6380, 6660, 6940, 7220]]] as [string,[number,number][],number[]][])for(const city of LEVELS){if(city===HONG_KONG)continue;// The HK rework reuses the name Nathan Road; its own grids are set where it is built.
 const i=city.findIndex(b=>b.name===n);if(i>=0)city[i]=powered(city[i],grids,poles);}
// The chunked cutover (docs/CHUNKED_BUILDINGS.md card 9): the cities switched to chunked buildings so far, in route order. Every level of
// a city here (its secret and boss levels too) gets `chunked:true`.
export const CHUNKED_CITIES=['sfo','nyc','mex','par','syd','hkg','tyo'];
for(const id of CHUNKED_CITIES){const city=LEVELS[CITIES.findIndex(c=>c.id===id)];for(const [i,b] of city.entries())city[i]={...b,chunked:true};}
export function levelWidth(block:BlockDef){return sc(block.screens*CONFIG.width);}
