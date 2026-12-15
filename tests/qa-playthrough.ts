import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
import {bootGame,bootCampaign} from './helpers/game-harness.ts';import {MILITARY as M,COMBAT as B,CONFIG as C,EIFFEL as EF} from '../src/config.ts';
import {CHECKPOINT_KEY,PERMANENT_KEY,CAMPAIGN,campaignCityIndex,routeLevels} from '../src/campaign.ts';import {cityIndexOf,LEVELS,CITIES} from '../src/levels.ts';import {NAVAL_UNITS} from '../src/military.ts';
// QA_CITY=<campaign id> plays just that city's route from a checkpoint (the run's kaiju Mogurodon, as in the full run) and writes nothing: a quick check
// while a city is being built. Without it the bot plays the whole campaign from a new game and writes qa/playthrough.json.
// QA_SHIELD=PAR9,TYO7 (city code and level number, comma-separated): the kaiju can't be hurt on those levels (`kaijuTest.shield`), and their rows say `shielded`.
// For carrying a full run past a level the bot loses by chance, to check what comes after it with the state the run brings; never for the committed run's verdict on that level.
const shielded=new Set((process.env.QA_SHIELD??'').split(',').filter(Boolean));
const only=process.env.QA_CITY,from=+(process.env.QA_FROM??0),to=process.env.QA_TO===undefined?Infinity:+process.env.QA_TO;// QA_TO=k: stop after the k-th level// QA_FROM=k (with QA_CITY): start at the k-th level of the route, on full health (for tuning one level)
const h=only?await bootCampaign(.75,from>0?{city:only,kaiju:CITIES[cityIndexOf(only)].kaiju}:{city:only}):await bootGame(.75),rows:any[]=[],peaks:Record<string,number>={};let beamReady=0,polls=0,landingProbe=false,cityStart=0,peakStage=1,evolutions:Record<string,number>={};
const check=(s:any)=>{assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.y)&&Number.isFinite(s.hp)&&Number.isFinite(s.score));assert.ok(s.x>=-.001&&s.x+s.width<=s.worldWidth+.001);assert.ok(s.hp>=0&&s.hp<=100);for(const [k,v] of Object.entries(s.entityCounts))peaks[k]=Math.max(peaks[k]||0,Number(v));// Police boats are stationed on the water and sit outside the squad cap (src/military.ts fielded()); everything else is under it.
 // Naval units (police boats, Bay Bridge's warships) are outside the cap, as in the game (NAVAL_UNITS in src/military.ts).
 {const n=s.entityCounts.units-s.military.filter((u:any)=>NAVAL_UNITS.has(u.type)).length,cap=M.caps[s.militaryTier-1];if(n>cap)assert.fail(`military cap: ${s.cityCode} block ${s.blockIndex+1}, tier ${s.militaryTier}, ${n} units over ${cap}: ${JSON.stringify(s.military.reduce((o:any,u:any)=>(o[u.type+(u.hp>0?'':'(dead)')]=(o[u.type+(u.hp>0?'':'(dead)')]||0)+1,o),{}))} swarm ${s.swarmState}`);}assert.ok(s.entityCounts.enemyShots<=M.projectileCap);assert.ok(s.entityCounts.wrecks<=M.wreckCap);assert.ok(s.shards<=B.shardCap);assert.ok(s.particleCount<=C.particleCap);};
function fightBlock(){
 const s0=h.state(),shield=shielded.has(`${s0.cityCode}${s0.blockIndex+1}`);if(shield)h.test().shield(1e9);
 const startFrames=h.frames();let lastX=-1,stuck=0;
 // Buildings (by index) the bot gave up on this level, and the one it is working: its HP when it last dropped and the polls since (see below).
 const spent=new Set<number>(),undercut=new Set<number>();let work=-1,workHP=0,workT=0;
 for(let n=0;n<4000;n++){
  const s=h.state();check(s);polls++;if(s.mode!=='playing')break;
  if(s.stage>peakStage){peakStage=s.stage;evolutions[`stage${s.stage}`]=Math.round((h.frames()-cityStart)/60);}
  if(s.superCharge>=40&&s.hp===100&&s.stage===3&&s.superTime===0)h.tap('KeyI');
  // The landing probe waits for Ultimate off on the first New York level (its barricade ring); every other city's third level keeps its old bot rule.
  const probeBlock=s.cityIndex===cityIndexOf('nyc')&&s.blockIndex===0&&!landingProbe;
  if(s.ultimate>=100&&s.canAct&&(s.blockIndex!==2||landingProbe)&&!probeBlock)h.tap('KeyU');
  const px=s.x+s.width/2;
  // Tokyo Tower's cannon finale (TYO card 8): in the face-off charge the Fission Beam and release it into the window (a short charge: the window is in
  // slowed time); in the lock mash Ranged at a fixed 20 a second, which beats every break's pull (tests/tyo-tower.test.ts runs a slower rate that loses).
  if(s.cannon?.phase==='face'&&s.activeKaiju==='Atomotitan'){h.release();h.down('KeyL');h.step(8);h.up('KeyL');h.step(4);continue;}
  if(s.cannon?.phase==='lock'){h.release();h.tap('KeyL');h.step(2);continue;}
  // The Embarcadero starts sealed in a tunnel pocket: jump into the roof until it breaks.
  if(s.pocketHP>0){h.release();if(s.grounded)h.tap('Space');h.step(20);continue;}
  // Chinatown's crystal formation lifts the cap to Stage 2: the bot detours to shatter it once it is within a screen or two of the way.
  // The Harbour Bridge's crystal sits up on the arch, a climb the bot doesn't make: it leaves a crystal standing far over the street it walks on.
  const overhead=(s.syd1?.crystalY?.[0]??Infinity)<s.ground(s.formationX??0)-200;
  const formation=!overhead&&s.formationHP>0&&s.formationX!==null&&!s.exitOpen?{x:s.formationX-66,y:285,w:132,h:150,hp:s.formationHP}:null;
  let target:any=null,goal=s.worldWidth-s.width;
  // A chunked building (card 9c) is aimed at by what is left of it within reach of the street: the box round its solid parts that come down to
  // within the kaiju's height (and 30 px) of its base when it is a quake-proof Tokyo tower the kaiju couldn't get to the base of (`undercut`, below) and they overhang the base on the kaiju's side, else the box round its parts within 60 px of the street (a building broken down
  // to a stump at one end is worked at that end). Card 9g: the base box alone aimed at an undercut Tokyo tower behind its own overhang, where the kaiju
  // can't stand (only those: taking it everywhere changed San Francisco's run, which then lost Fisherman's Wharf). Old-model buildings keep their whole box.
  const B=s.buildings.map((b:any,i:number)=>{if(!b.chunked)return {...b,i};const sp=(lo:number)=>{const p=b.parts.filter((q:any)=>q.solid&&q.y+q.h>b.base-lo);
   return p.length?{x0:Math.min(...p.map((q:any)=>q.x)),x1:Math.max(...p.map((q:any)=>q.x+q.w))}:null;};const base=sp(60),reach=sp(Math.max(60,s.height+30));if(!base)return {...b,i};
   const r=b.quake&&undercut.has(i)&&reach&&(b.x+b.w/2>=px?reach.x0<base.x0:reach.x1>base.x1)?reach:base;return {...b,i,x:r.x0,w:r.x1-r.x0};});
  // A level with two exits (Fisherman's Wharf, Central Park): the route leaves by the side whose level is not a secret one
  // (west to The Fault / Hudson Yards; east is the secret Alcatraz / Coney Island).
  const lv=LEVELS[s.cityIndex]?.[s.blockIndex],route=lv?.exits&&(['west','east'] as const).find(side=>{const to=LEVELS[s.cityIndex].find(b=>b.name===lv.exits![side]);return to&&!to.secret;});
  if(s.exitOpen&&route)goal=route==='west'?0:s.worldWidth-s.width;
  // Central's feeder finale (HKG card 9): with Atomotitan held at a break by a standing feeder tower, go and fell the tower (from its west side) instead.
  const fdr=s.feedState?.feeder,held=fdr&&s.finaleState?.woke&&s.rivalState&&!s.rivalState.retreating&&s.rivalState.hp<=s.feedState.floor+1;
  if(held){target={x:fdr.x,y:fdr.base-fdr.h,w:fdr.w,h:fdr.h,hp:fdr.hp};goal=fdr.x-s.width-25;}
  else if(s.rival){target=s.rival;goal=target.x-s.width-25;}
  // A crystal formation comes before a stronghold's objective: the Wharf's cutter sits past deep water that only the Stage 3 lift opens.
  else if(formation){target=formation;goal=target.x-s.width-25;}
  else if(s.objectiveHP>0){const o=s.objective;target={x:o.x-o.w/2,y:435-o.h,w:o.w,h:o.h,hp:s.objectiveHP};goal=target.x-s.width-25;}
  else if(!s.exitOpen){if(spent.size&&!B.some((b:any)=>b.hp>0&&!spent.has(b.i)))spent.clear();target=B.filter((b:any)=>b.hp>0&&!spent.has(b.i)).sort((a:any,b:any)=>Math.abs(a.x-px)-Math.abs(b.x-px))[0];if(target)goal=target.x>=px?target.x-s.width-25:target.x+target.w+25;}
  // Clear solid obstructions en route, independent of quota/objective targets.
  const blocker=B.filter((b:any)=>b.hp>0&&b.kind==='large'&&!spent.has(b.i)&&(goal>=s.x?b.x>=s.x+s.width-4&&b.x<goal+s.width:b.x+b.w<=s.x+4&&b.x+b.w>goal)).sort((a:any,b:any)=>goal>=s.x?a.x-b.x:b.x-a.x)[0];
  if(blocker){target=blocker;goal=blocker.x>=px?blocker.x-s.width-25:blocker.x+blocker.w+25;}
  // A quake-proof Tokyo tower whose base spot the kaiju can't get to (stuck well short of it: its floors overhang the gap it broke) is aimed at by
  // what is in reach from then on (card 9g). Only then: aimed at that way from the start, the kaiju climbed onto a tower's dropped top at Shibuya
  // and swung at the stump under its own feet while a helicopter shot it down.
  if(target?.chunked&&target.quake&&!undercut.has(target.i)&&Math.abs(s.x-goal)>30&&stuck>15)undercut.add(target.i);
  // A building the bot has worked for about 20 seconds (troops aside) without its HP dropping is out of its reach where it stands: on chunked
  // buildings (card 9c), Templo Mayor's ruin slab, broken down to a stump below the rubble ramp the bot climbs it from. It no longer blocks
  // anything, so the bot passes it over for the rest of the level (and only comes back if nothing else is left). Only chunked buildings:
  // cities still on the old model play exactly as before.
  if(target?.chunked){if(target.i!==work){work=target.i;workHP=target.hp;workT=0;}else if(target.hp<workHP-.01){workHP=target.hp;workT=0;}
   else if(!s.military.some((u:any)=>u.hp>0&&u.y>370&&Math.abs(u.x+u.w/2-px)<110)&&++workT>200){spent.add(work);work=-1;}}
  const short=s.buildings.find((b:any)=>b.hp>0&&b.kind==='large'&&b.h<70);
  if(!landingProbe&&s.cityIndex===cityIndexOf('nyc')&&s.blockIndex===0&&short&&s.grounded&&s.canAct&&short.x-s.x-s.width<100&&short.x-s.x-s.width>45){
   h.release();h.down('KeyD');h.tap('Space');let penetrated=false;
   for(let frame=0;frame<85;frame++){h.step();const p=h.state();const b=p.buildings.find((x:any)=>x.x===short.x);if(b?.hp>0&&p.x<b.x+b.w&&p.x+p.width>b.x&&p.y<b.y+b.h&&p.y+p.height>b.y+.01)penetrated=true;}
   h.release();landingProbe=true;console.log(`Landing collision probe: penetration=${penetrated}`);assert.equal(penetrated,false,'Landing must not embed a kaiju in a short solid barricade');
  }
  // Wading (Bay Bridge): a firing line on the far shore out-ranges the kaiju's punches but not Mogurodon's Tremor Slam (L on the
  // ground, about 670px at Stage 3 against a tank's 320). Hold just outside their reach and slam them before wading in: a volley
  // mid-bay would shrink the kaiju below the stage it needs to stay afloat.
  const ahead=goal>s.x?1:-1,edge=ahead>0?s.x+s.width:s.x,gap=(u:any)=>(u.x-edge)*ahead;
  // Not from the seabed (Sargathoth walks the bottom under the boats: standing there is standing under the depth charges, so he walks on).
  // Not Kaiban (forced in New York): his ranged doesn't out-range a firing line, and held in Central Park's lake under the helicopters he shrinks to
  // Stage 1 and goes down there (the chunked cutover, card 9b, tipped the run into that). He swims on through. Nor Myrmex (forced in Sydney): his spit is
  // short, and at Garden Island (card 9e) he stood off the tanks parked at the exit spitting at the water for 40 seconds. Every other city's run is unchanged.
  const shore=s.inWater&&!s.seabed&&s.activeKaiju!=='Kaiban'&&s.activeKaiju!=='Myrmex'?s.military.filter((u:any)=>u.hp>0&&u.y>370&&['tank','apc','artillery','soldier'].includes(u.type)&&gap(u)>0&&gap(u)<620):[];
  if(shore.length&&Math.min(...shore.map(gap))>380){
   h.up('KeyA');h.up('KeyD');if(s.face!==ahead){h.down(ahead>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}
   if(s.canAct&&s.rangedCooldown<=0&&s.cooldown<=0)h.tap('KeyL');h.step(6);continue;}
  // A target under a bridge deck (Bay Bridge's carrier): stand over the hull and Pound (crouch + light) through the span beneath,
  // which drops the kaiju onto the flight deck to finish it there.
  const deck=s.carrierDeck,feet=s.y+s.height;
  if(s.objectiveHP>0&&deck?.alive&&feet<deck.y-20&&s.grounded&&Math.abs(px-s.objective.x)<s.objective.w){
   const hull=s.objective,over=hull.x-s.width/2;
   if(Math.abs(s.x-over)>hull.w/4){goal=over;}
   // Let go and settle first: S the frame after a run is Run + S, which curls Mogurodon into a roll and carries him off the spot (card 9h: with
   // no toppled tower to sink the carrier for it, the bot rolled back and forth along the span until the gunfire wore it down).
   else{h.up('KeyA');h.up('KeyD');h.step(8);h.down('KeyS');h.step();if(s.canAct&&s.cooldown<=0)h.tap('KeyJ');h.step(6);h.up('KeyS');continue;}
  }
  // On the flight deck: finish the hull from there (Pound, standing still). Card 9h: until then the Ultimate's waves had always sunk the carrier
  // before the bot got down here, and the plain objective rule walked it back off the deck to the hull's west end.
  if(s.objectiveHP>0&&deck?.alive&&Math.abs(feet-deck.y)<12&&s.grounded&&px>deck.x0&&px<deck.x1){
   h.up('KeyA');h.up('KeyD');h.down('KeyS');h.step();if(s.canAct&&s.cooldown<=0)h.tap('KeyJ');h.step(6);h.up('KeyS');continue;}
  // At the objective but standing above its top (on a chunked stump beside it: card 9h, New York 2, where Kaiban stood on a tower's stump over
  // the target punching the air under helicopter fire): Pound down through what is underfoot.
  if(s.objectiveHP>0&&!deck&&target&&s.grounded&&feet<target.y-4&&Math.abs(s.x-goal)<40){
   h.up('KeyA');h.up('KeyD');h.step(8);h.down('KeyS');h.step();if(s.canAct&&s.cooldown<=0)h.tap('KeyJ');h.step(6);h.up('KeyS');continue;}
  // Tour Eiffel (Paris card 7, `finale.legs`): a break needs the current tower section corroded through as well as the rival's health, so while it stands the bot works
  // it: up the ramp (once the first leg has gone) and along the first platform, up the core's wall for the hive mounting, to the section's west face, then Acid Vomit
  // into it (Belial) or Heavies (anyone else). Every other level is unchanged.
  const ef=s.eiffel,lg=ef&&s.finaleState?.woke&&!s.rivalState?.retreating&&ef.stage<ef.legs.length&&!ef.legs[ef.stage].through?ef.legs[ef.stage]:null;
  if(lg){const q=lg.boxes[0],feet=s.y+s.height,cx=s.x+s.width/2,want=q.x0-s.width-6,G=C.ground,ramp=s.slopes.find((r:any)=>r.alive&&cx>=r.x0&&cx<=r.x1),onRamp=!!ramp&&Math.abs(feet-(ramp.y0+(ramp.y1-ramp.y0)*(cx-ramp.x0)/(ramp.x1-ramp.x0)))<14;
   const up=feet<G-EF.p1+20||onRamp,foot=EF.x-EF.ramp;let to=want,climb=false;
   if(ef.stage>=1&&!up)to=cx<foot+30?want:foot-s.width;
   else if(ef.stage>=2&&feet>G-EF.coreTop+6){to=EF.x+EF.core[0]-s.width-2;climb=Math.abs(s.x-to)<10;}
   const there=Math.abs(s.x-want)<14&&feet<=q.y1+30&&feet>=q.y0;
   // An aircraft at the kaiju's height (up on the platform the helicopter flies level with it): swipe it out of the sky first.
   const air=s.military.find((u:any)=>u.hp>0&&['helicopter','jet','bomber'].includes(u.type)&&Math.abs(u.x+u.w/2-cx)<s.width/2+200&&u.y+u.h>feet-s.height-120&&u.y<feet+20);
   h.up('KeyA');h.up('KeyD');
   // Drones on it (the legs hook sends them at whoever works the leg, and their stings stack poison): swat them first, facing the thicker side.
   const near=(s.rivalState?.droneList??[]).filter((d:any)=>Math.abs(d.x-cx)<s.width*.5+60&&d.y>feet-s.height-40&&d.y<feet+10);
   if(near.length>=2&&s.canAct&&s.cooldown<=0){const f=Math.sign(near.reduce((a:number,d:any)=>a+d.x-cx,0))||1;if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}h.tap('KeyJ');h.step(10);continue;}
   // Myrmex within reach at its height while his health still has to come down to the break: hit him instead (a break needs both).
   const rv=s.rivalState,rdx=rv?rv.x+rv.w/2-cx:0,needHP=rv&&rv.hp>rv.maxHP*(EF.breaks[ef.stage]??0)+1;
   // His Swarm charging within reach: a Heavy breaks it up (MYRMEX.swarmBreak), so it never lands.
   if(rv&&rv.attack==='swarm'&&rv.windup>0&&Math.abs(rdx)<s.width/2+rv.w/2+50&&rv.y+rv.h>feet-s.height-30&&rv.y<feet+10&&s.canAct&&s.cooldown<=0){const f=Math.sign(rdx)||1;if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}h.tap('KeyK');h.step(10);continue;}
   if(rv&&needHP&&!rv.dormant&&Math.abs(rdx)<s.width/2+rv.w/2+50&&rv.y+rv.h>feet-s.height-30&&rv.y<feet+10&&s.canAct&&s.cooldown<=0){const f=Math.sign(rdx)||1;if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}h.tap('KeyJ');h.step(10);continue;}
   if(air&&s.canAct&&s.cooldown<=0){const f=Math.sign(air.x+air.w/2-cx)||1;if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}h.tap('KeyJ');h.step(12);continue;}
   if(climb){h.down('KeyW');h.down('KeyD');h.step(8);h.up('KeyW');h.up('KeyD');continue;}
   if(!there){const d=to>s.x+2?1:to<s.x-2?-1:0;if(d)h.down(d>0?'KeyD':'KeyA');h.step(6);const a=h.state();if(Math.abs(a.x-lastX)<.1)stuck++;else stuck=0;lastX=a.x;if(stuck>40&&a.canAct){h.tap('Space');stuck=0;}continue;}
   if(s.face!==1){h.down('KeyD');h.step();h.up('KeyD');}
   // Belial's vomit until the gland runs dry (`jetLocked` until it refills), Heavies meanwhile and for everyone else.
   if(s.activeKaiju==='Belial'&&!s.jetLocked&&s.jetFuel>.3){h.down('KeyL');h.step(40);h.up('KeyL');h.step(4);}else if(s.canAct&&s.cooldown<=0){h.tap('KeyK');h.step(6);}else h.step(6);
   continue;}
  // Up the Tour Eiffel with Myrmex well below (on a lower platform): walk straight at him, off the edge, instead of the usual stand-off spot level with him.
  if(ef&&s.finaleState?.woke&&s.grounded&&s.rivalState&&!s.rivalState.retreating){const rv=s.rivalState,feet=s.y+s.height,dx=rv.x+rv.w/2-(s.x+s.width/2);
   if(rv.y+rv.h>feet+150&&Math.abs(dx)>8){h.up('KeyA');h.up('KeyD');h.down(dx>0?'KeyD':'KeyA');h.step(6);continue;}}
  // Belial (forced in Paris) has no Heavy that reaches the sky, and at Stage 1 a helicopter overhead kills him. With one within reach he
  // jumps to its altitude and swipes it (a jumping light attack), instead of walking on under its rockets. Atomotitan (forced in Tokyo, a
  // Stage 1 there since the Tokyo scaffold) does the same. Only those two: every other city's run is unchanged.
  const heli=s.activeKaiju==='Belial'||s.activeKaiju==='Atomotitan'?s.military.filter((u:any)=>u.hp>0&&['helicopter','jet','bomber'].includes(u.type)).map((u:any)=>({u,d:u.x+u.w/2-px})).filter((o:any)=>Math.abs(o.d)<260).sort((x:any,y:any)=>Math.abs(x.d)-Math.abs(y.d))[0]:null;
  if(heli&&s.grounded&&s.canAct&&s.cooldown<=0){const f=Math.sign(heli.d)||1;h.up('KeyA');h.up('KeyD');if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}
   h.tap('Space');h.step(14);h.tap('KeyJ');h.step(20);continue;}
  // Atomotitan (forced in Tokyo) at Stage 1 meets the city's full squads (difficulty 4) and goes down under them swinging. With three or more
  // ground troops in the street ahead and no building in between, he charges the Fission Beam (hold L) and rakes the street with it instead.
  // Only Atomotitan: every other city's run is unchanged.
  if(s.activeKaiju==='Atomotitan'&&s.grounded&&s.canAct&&!s.swimming&&h.frames()>=beamReady){const pick=(f:number)=>{const edge=f>0?s.x+s.width:s.x,wall=s.buildings.filter((b:any)=>b.hp>0&&b.kind!=='tiny'&&(f>0?b.x>=edge:b.x+b.w<=edge)).map((b:any)=>f>0?b.x-edge:edge-(b.x+b.w)).sort((a:number,b:number)=>a-b)[0]??Infinity;
    return s.military.filter((u:any)=>u.hp>0&&u.y>370&&['soldier','police','patrol','apc','tank'].includes(u.type)).map((u:any)=>(u.x+u.w/2-edge)*f).filter((d:number)=>d>0&&d<Math.min(460,wall)).length;};
   const f=pick(1)>=pick(-1)?1:-1;if(pick(f)>=3){h.up('KeyA');h.up('KeyD');if(s.face!==f){h.down(f>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}
    h.down('KeyL');h.step(60);h.up('KeyL');h.step(40);beamReady=h.frames()+60*3;continue;}}
  let direction=goal>s.x+2?1:goal<s.x-2?-1:0;
  h.up('KeyA');h.up('KeyD');if(direction)h.down(direction>0?'KeyD':'KeyA');
  // Fight close ground reinforcements on either flank, then resume the objective.
  const threat=s.military.filter((u:any)=>u.hp>0&&u.y>370&&Math.abs(u.x+u.w/2-px)<110).sort((a:any,b:any)=>Math.abs(a.x-px)-Math.abs(b.x-px))[0];
  let facing=target?Math.sign(target.x+target.w/2-px)||1:direction||1;
  if(threat)facing=Math.sign(threat.x+threat.w/2-px)||1;
  if(s.canAct&&s.cooldown<=0){
   if(s.face!==facing){h.up('KeyA');h.up('KeyD');h.down(facing>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}
   // Swimming (HKG card 2) refuses a Heavy: swing light from the water. Atomotitan (Tokyo) fights troops up close with the light combo: his
   // tapped Heavy is a stubby uncharged tail swing, and at Stage 1 against Tokyo's squads he loses the trade.
   h.tap(s.swimming||(s.activeKaiju==='Atomotitan'&&threat)?'KeyJ':'KeyK');
  }
  h.step(6);
  const after=h.state();if(Math.abs(after.x-lastX)<.1)stuck++;else stuck=0;lastX=after.x;
  // Stuck against something: hop it. Belial (Paris) can't stand in the fire for ten seconds at Stage 1, so he tries much sooner.
  if(stuck>(after.activeKaiju==='Belial'?20:100)&&after.canAct){h.tap('Space');stuck=0;}
  // Swimming against a quay wall or a hull (HKG card 2): breach up onto it straight away.
  else if(after.swimming&&stuck>4&&after.canAct){h.tap('Space');stuck=0;}
 }
 h.release();if(shield)h.test().shield(0);const s=h.state();rows.push({city:s.cityIndex+1,code:s.cityCode,block:s.blockIndex+1,...(shield?{shielded:true}:{}),kind:s.blockKind,stage:s.stage,...(s.blockKind==='boss'?{evolutionSeconds:evolutions,...(s.cannon?{cannon:s.cannon.stats}:{})}:{}),seconds:Math.round((h.frames()-startFrames)/60),mode:s.mode,hp:Math.round(s.hp),damage:Math.round(s.damageTaken),destruction:Math.round(s.destruction*100),score:s.score,x:Math.round(s.x),objectiveHP:s.objectiveHP,bossHP:s.bossHP});console.log(JSON.stringify(rows.at(-1)));
 assert.ok(['results','conquered'].includes(s.mode),`City ${s.cityIndex+1} block ${s.blockIndex+1}: ${s.mode} x=${s.x} quota=${s.destruction} hp=${s.hp}`);
}
if(only){try{const city=CAMPAIGN.indexOf(only),route=routeLevels(campaignCityIndex(city));cityStart=h.frames();
 if(from>0){h.test().gotoCity(only,route[from]);h.step(40);}
 for(let k=from;k<Math.min(route.length,to+1);k++){assert.equal(h.state().blockIndex,route[k]);fightBlock();if(k<Math.min(route.length,to+1)-1)h.click('#advance');}
 console.log(`PASS: ${only}, ${rows.length} levels.`);}finally{h.cleanup();}process.exit(0);}
try{
 h.click('#new');h.click('#skip-intro');h.node('#initials').value='QAA';h.callbacks.get('#initials:input')!();h.click('#launch');h.click('#confirm-kaiju');
 for(let city=0;city<CAMPAIGN.length;city++){
  const route=routeLevels(campaignCityIndex(city));
  assert.equal(h.state().mode,'progress');h.click('#begin-city');assert.equal(h.state().hp,B.startHP);cityStart=h.frames();peakStage=1;evolutions={};
  for(let k=0;k<route.length;k++){const block=route[k];assert.equal(h.state().blockIndex,block);
   // Per-level growth: San Francisco levels start at their stage, capped; the original cities stay dynamic.
   const level=h.state().level;if(level.startStage){assert.equal(h.state().stage,level.startStage,`${level.name} start stage`);assert.equal(h.state().growthCap,level.cap);}
   fightBlock();if(level.cap)assert.ok(h.state().stage<=(level.capLift??level.cap),`${level.name} never grows past its cap`);
   if(city===0&&k===0){const before=h.state().score;h.click('#back');h.click('#no');assert.equal(h.state().score,before);h.click('#back');h.click('#no');assert.equal(h.state().score,before,'canceling results quit cannot repeat Perfect bonus');}if(k<route.length-1)h.click('#advance');}
  if(city<CAMPAIGN.length-1){const cp=JSON.parse(h.saved.get(CHECKPOINT_KEY)!);assert.equal(cp.city,city+1);assert.equal(Math.round(cp.banked),h.state().score);h.click('#city-next');}
 }
 assert.equal(h.saved.has(CHECKPOINT_KEY),false);const permanent=JSON.parse(h.saved.get(PERMANENT_KEY)!);assert.deepEqual(permanent.conquered,CAMPAIGN);assert.equal(permanent.unlocked.length,7);assert.equal(permanent.scores.length,1);assert.equal(permanent.scores[0].completed,true);assert.ok(permanent.gallery.includes('Mogurodon'));h.click('#city-next');assert.equal(h.state().mode,'ending');
 await writeFile('qa/playthrough.json',JSON.stringify({scope:'Shared combat; no cheats; deterministic keyboard bot; not browser performance',seed:.75,...(shielded.size?{shielded:[...shielded]}:{}),rows,peaks,polls},null,2)+'\n');console.log(`PASS: all ${rows.length} gameplay levels, campaign completion, checkpoint cleanup and ending.`);
}catch(error){await writeFile('qa/playthrough.json',JSON.stringify({scope:'Shared combat keyboard bot',seed:.75,...(shielded.size?{shielded:[...shielded]}:{}),rows,peaks,error:String(error)},null,2)+'\n');throw error;}finally{h.cleanup();}
