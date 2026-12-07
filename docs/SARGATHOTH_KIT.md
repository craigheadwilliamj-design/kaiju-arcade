# Sargathoth — kit design

Status: **player kit and art complete** (Stages 1–3; each move's "Implemented" notes below say what's in and any gaps). The boss
version is Sydney's (`docs/SYD_REWORK.md` card 5), not Tokyo's as the "As the Tokyo boss" section was first written. Numbers are
provisional starting points in `src/config.ts` style; tune in play.

## Identity

- **What he is:** a colossal mass of algae and seaweed (kelp fronds, gas bladders, holdfast) grown through maritime
  debris — barnacled hull plating, anchor chain, old fishing nets, tyre fenders, buoys.
- **Roster card:** colour `#79ad91`; ratings Damage 4 / Speed 1 / Resistance 5 / Range 4 (`ROSTER` in
  `src/presentation.ts`); ending *The World Reclaimed*.
- **Campaign:** Tokyo final boss (`tyo`, *Sargathoth Arena*). Tokyo has `rain:true`, which matters for his regen.
- **Play pattern:** he's the slowest kaiju and the hardest to move, and he can't chase anything. So he **makes things come
  to him**: he lays traps, pins targets, reels them in and punishes whatever ends up at his feet.
- **Debris as armour:** the debris explains Resistance 5. Hits knock off flecks of debris and barnacle rather than splashing goo.

## Status and hazard

The others each have one status and one ground hazard (Tlézcatl: burning + fire patches; Belial: corrosion + acid puddles;
Myrmex: poison + venom pools). Sargathoth follows the same pattern, and everything in his kit feeds back into **Tangled**.

| | Status | Ground hazard |
|---|---|---|
| Tlézcatl | Burning | Fire patches |
| Belial | Corroded | Acid puddles |
| Myrmex | Poisoned | Venom pools |
| **Sargathoth** | **Tangled** | **Kelp Snares** |

### Tangled
Wrapped in kelp and net.
- **Troops, vehicles, the rival:** pinned for `tangleSeconds`. Troops' wind-ups slow while held, and they take
  `tangleMeleeVuln` more damage from his melee.
- **Buildings:** kelp-wrapped for `tangleBuildingSeconds`, taking `tangleBuildingVuln` more damage from everything.
- **Every Tangled target can be reeled** (see Kelp Line).

### Kelp Snares
A heap of kelp and old net lying on the street.
- **Catching:** the first troop, vehicle or rival to step or drive into it is Tangled, and the snare is spent. One catch per snare.
- **Lifetime:** `snareSeconds` if nothing touches it. That's longer than fire or acid, because a trap has to wait for its prey.
- **Cap:** at most `snareCap` at once, oldest removed first, so he can't carpet the block.
- **Traffic:** a car that drives in stops dead, and the traffic behind it piles up into a jam of stationary targets.
- **Against the player** (boss fight): the player can be caught too. They're held briefly and mash or jump to break free.
- **Art:** an effect sprite with three states (resting / triggered-wrapping / spent). It's not a body strip.

**Implemented (Tangled + Kelp Snares card):**
- **API (`src/game.ts`):** `tangle(target, seconds?)` pins a troop, driving vehicle, the rival or a building (default `SARG.tangleSeconds`, or `tangleBuildingSeconds` for a building; a repeat call only ever extends). `isTangled(target)` asks. `placeSnare(x, hostile=false)` lays a snare centred on x (cap and oldest-removal handled). Other cards (Kelp Line reel, Anchor Drop, Verdant Eruption, the boss) should call just these.
- **Troops:** the `tangle` field on a unit (`src/military.ts`) stops movement and runs the wind-up at `tangleWindup` x speed. **Vehicles/rival:** a pinned driving car skips `tickDriving`; a pinned rival skips `tickRival`. **Melee vuln:** `meleeVuln()` multiplies his light/heavy/pound damage on tangled troops and the rival (not ranged). **Buildings:** `vuln()` adds `tangleBuildingVuln` for every source of damage.
- **Snares:** `tickSnares`; resting -> wrapping (`snareWrapSeconds`) -> spent (`snareSpentSeconds`), `snareW` wide. Cars: `jammedCars()` stalls any driving car in the same lane/direction within `snareJamGap` behind a pinned one (chains). A `hostile` snare catches the player instead (`playerSnared`, `snarePlayerSeconds`): jump frees at once, each A/D/J/K/L press shaves `snareMash`. Nothing places hostile snares until the boss card.
- **Producers:** the crouch-light pound (`pound()`) lays one snare `poundSnareAhead` ahead; Undertow at >= `undertowSnareCharge` lays `undertowSnares`, `undertowSnareSpacing` apart.
- **Art:** procedural for now (`drawSnares`, `drawTangles`); final strips can replace them. Tests: `tests/sargathoth-snare.test.ts`; debug state via `kaijuDebug.snares` etc. and `kaijuTest.placeSnare/tangle/driveVehicle`.

## Stage 1 body and art alignment

- **Body box:** at Stage 1 he no longer uses the shared 48x69 upright body. `SARG.body` gives him an 80x46 box (the mound is 120x46),
  28 tall crouched, and 44x100 while clinging (turned a quarter, belly to the wall; the wall-side edge stays put when he turns). Stage 2
  has its own (`SARG.bodyStage[2]`, see "Stage 2 body and art"); Stage 3 has its own too (`SARG.bodyStage[3]`, see "Stage 3 body and art"). The water/drowning checks still use the shared stand height.
- **Reach follows the art:** Frond Lash `lashReach` [1.6, 1.75, 1.7] (Stage 2: `lashReachStage[2]`), Undertow `undertowReach` 1.5 (Stage 2: `undertowReachStage[2]`), grab `grabReach` 2 (Stage 2: `grabReachStage[2]`), so each box
  ends where the strip's frond, wave crest or tentacle lands.
- **Strip presets:** the PixelLab strips (grab, throw, Kelp Line, Bladder Bomb, dive, slam-land) were drawn from a 128px mound, not
  the 118px `SG1_LEFT` base, so they use `SG1_PL`. The dive/slam-land art drifts forward across its frames, so those take a per-frame
  `anchor` (the mound's centre) and he drops straight down.
- **Debug:** the backtick hitbox view now also outlines the kaiju's body (yellow), grab reach (green) and last melee swing (red).

## Stage 2 body and art (complete)

- **Who he is now:** he has risen out of the Stage 1 heap into a slumped kelp giant. The mound is still his base (no legs), with a
  hunched trunk crusted with net, buoys, chain and broken spars, a head of frond hair with the lime eyes and a gaping maw, and two
  long clawed frond arms (near arm reaching forward, far arm hanging with chain wrapped round it).
- **Base:** the user's render keyed with `tools/key_render.py --square` (an 8.9px grid; without `--square` the y period locks a little
  long and squashes him), a 143x129 sprite bottom-aligned at x=56 in a 256x192 frame (`SG2_NATIVE`). That leaves about 57px in front
  of the near claw. Attack strips use the shifted base `tools/sargathoth-s2-left.png` (same sprite at x=8, `SG2_LEFT`), which leaves
  105px in front of the claw. PixelLab keeps that base's size and placement (the first frame of each clip matches it), so no `SG2_PL`.
- **Done:** `sargathoth-s2.png` (base, 64 colours by max coverage so the cream buoys and net and the orange chain keep their own
  colours) from `tools/sargathoth_s2_anim.py`. **Reworked with Stage 3's techniques** (it was all procedural warps): `idle`, `walk` and
  `run` (8 frames each, Stage 1 timing) come from `tools/sargathoth_s2_rig.py`, a rig with Stage 3's loose slime: the clawed arms are
  never rigid, each flops on a wave that starts at the shoulder and lags out to the claw, the two arms out of sync (5px at the claw
  tips idling, 9px walking, 12px running), and the mound sloshes as goo (its front oozes forward and the back drags after it) on top of
  the pedal wave. The idle is the rig itself (a procedural warp, like Stage 3's idle); the walk and run are redrawn by PixelLab's
  `/edit-animation-v2` and assembled by `tools/sargathoth_s2_walk.py`, as Stage 3's walk and run (the redraw also closes the tears the
  warp leaves where the arms meet the trunk). The run pitches the trunk forward and sinks it, the arms streaming back.
- **Done (Frond Lash):** `light1` / `light2` / `light3` (8 frames at 24 / 21 / 20 fps, once, as Stage 1) from `tools/sargathoth_s2_light.py`,
  PixelLab art on `SG2_LEFT`, snapped to the base palette with only the largest shape kept (drops PixelLab's streaks and leaf debris).
  light1 lifts the near claw and rakes it down onto the street; light2 winds the chain-wrapped far arm up behind the trunk (it clips the
  left frame edge for three frames) and sweeps it round in front; light3 lashes the near arm out long with net trailing off the claw and
  curls it back in.
- **Reach (Frond Lash):** Stage 2 has its own `SARG.lashReachStage[2]` = [1.04, 0.97, 1.49]. On Stage 2's body box (`SARG.bodyStage[2]`,
  88 wide) each box ends 34 + 76 x reach ahead of his centre, about 113 / 108 / 147 world units: where the claw lands on each strip's
  reach frame. The rake and backhand end inside a plain fist's reach from his front edge (his bulk is wide; the claws don't reach far past
  it); the whip lashes well past it. Stage 1 keeps `lashReach` [1.6, 1.75, 1.7]; Stage 3 has its own (see "Stage 3 body and art").
- **Done (Undertow):** `heavy-rear` (5 @ 20, once), `heavy-hold` (4 @ 10, loop) and `heavy-slam` (9 @ 18, once, impact 3), as Stage 1,
  from `tools/sargathoth_s2_heavy.py`, PixelLab art on `SG2_LEFT`. Both arms swell and rise overhead, tremble at the top while held, then
  crash down on the street in front; a breaking wave of kelp and spray bursts up on frame 3 and washes out ahead. The body is snapped to
  the base palette; the spray gets four water colours of its own (the base has no blues, and snapping it flattened the wave to cream and
  dark green). The in-game surge and snares still leave from the crash frame.
- **Reach (Undertow):** Stage 2 has its own `SARG.undertowReachStage[2]` = 1.07, so the box ends 34 + 96 x 1.07 = 137 world units ahead of
  his centre: between the wave's reach on the crash frame (frame x 235, 131 units) and its widest (247, 141). Stage 1's 1.5 would have
  run to 178, past the 256px frame. The surge still rolls on ahead from the crash. Stage 1 keeps `undertowReach` 1.5.
- **Done (jump):** PixelLab's own motion ("He is allowed to slop", below), assembled by `tools/sargathoth_s2_slop.py` on 256x256 frames
  (`SG2_NATIVE` x placement), as Stage 3: `jump-rise` (7 @ 24, once, starts airborne) stretches him into a tall dripping column that
  pulls up into a hanging blob with the claws flung out; `jump-air` (4 @ 10) wobbles and drips; `jump-land` (8 @ 20, once) hits as a
  column, splats into a heap with goo splashing out and oozes back up into the giant, ending on the base. The in-air key is the rise's
  own last frame (no rig pose). These are visual intros, so they keep Stage 3's frame counts, not Stage 1's. A few frond tips graze the
  top row on the stretched frames.
- **Done (crouch):** `crouch-down` (5 @ 22, once), `crouch` (4 @ 6) and `crouch-up` (5 @ 22, once), Stage 1 timing, from
  `tools/sargathoth_s2_crouch.py`: PixelLab's own motion, as Stage 3. The trunk and arms melt down into a low heap of goo, 0.64 of his
  height (83 of 129 px), net, buoys and hair on top and the eyes and maw peeking out front; the loop breathes (83 to 88 px) with the maw
  opening; the rise bulges the trunk back up, lifts the head and peels the claws out of the goo, overshooting to 135 px and settling on
  the base. It doubles as the Holdfast stance.
- **Done (climb):** `climb-grab` (5 @ 20, once), `climb` (8 @ 10), `climb-punch` (8 @ 24, once, impact 4) and `climb-mantle` (9 @ 20,
  once) from `tools/sargathoth_s2_climb.py`, 256x256 frames on `SG2_NATIVE`, timed exactly as Stage 1, all PixelLab's own sloppy motion
  as Stage 3's climb. The climb key is PixelLab melting the base turned a quarter (face up, mound on the wall) into a 168px sheet of goo,
  face on top and the clawed arms hanging loose out of it. Grab flings him at the wall and smears him up it; the loop inchworms (slumps
  into a fat glob, stretches back up face first); the strike lashes a claw out of the goo and rakes it into the wall on frame 4 (Stage 2
  has claws, so a rake rather than Stage 3's bite); the mantle starts with the sheet's top 44 rows above the roof (the clinging box is
  124 px tall, so that's where its top is when `mantle()` fires), oozes over, slumps into a heap and rises back into the giant.
- **Done (Kelp Line):** `line-start` (6 @ 24, once), `line-hold` (4 @ 10, loop) and `line-reel` (8 @ 24, once), as Stage 1, from
  `tools/sargathoth_s2_line.py` on `SG2_LEFT` (PixelLab kept the base's size and placement). The near arm swings back and flings a thick
  kelp rope out of the claw, low along the street to the frame edge; the hold strains with the rope taut and quivering; the reel hauls it
  back hand over claw and coils it into the claw, ending on the base. On the hold the rope leaves the claw at frame (174, 147) and slopes
  down to the street, crossing the frame edge at rows 176-186. **The strand's origin moved to the claw at Stage 2:** `lineOrigin` was keyed
  to the body box (0.45 x its width ahead of centre: the Stage 1 mound front, but inside his trunk on the shared Stage 2 body), so Stage 2
  now starts it at `SARG.lineClawStage[2]` = 79 world units ahead of centre (x stage scale, 110 at Stage 2; 35 past the Stage 2 box's leading edge).
  The probe still runs along the street, so the reach starts there. `drawLine` slopes the strand from the claw's height down to the street
  over the first `SARG.lineDropStage[2]` - 79 = 68 units (x scale), under the strip's own rope, so it comes out from under the art where
  the drawn rope meets the street. A target between his leading edge and the claw latches at length 0 (the art's rope covers it).
- **Done (Bladder Bomb):** `bladder-throw` (8 @ 18, once, impact 4, as Stage 1) from `tools/sargathoth_s2_bladder.py` on `SG2_LEFT`: a
  gas bladder swells up off his shoulder, the near claw rises, reaches back over his head and closes on it, lobs it forward and up on
  frame 4, then settles on the base pose. The bladder and PixelLab's speed streak behind it are erased from the impact frame on (the game
  draws the lobbed one); `mouth` = [185, 60], the bladder's centre on the impact frame (radius 25), up and ahead of the open claw.
- **Climb anchors:** the climb strips are drawn with the wall side at frame x 155/156 (the goo sheet's, as the old warp's mound underside). Clinging on Stage 2's box (96 wide), that
  edge sits on the wall at `anchor` 98.8 (156 - 48 x 143/120) for `climb` and `climb-punch`. `climb-grab` starts on the standing pose
  where the 88-wide standing box left it (its front on the wall, anchor 122.7) and eases onto the wall over its 5 frames; `climb-mantle`
  starts with the sheet on the wall line (`mantle()` stands the box 0.1 x climbW past the wall, anchor 167.4) and eases back to the base
  pose centred on the standing box (127.5) over its 9 frames. Checked in game frame by frame: no pop onto the wall or over the roof edge.
- **Done (grab, carry, throw):** `grab` (13 @ 22, once), `carry` (8 @ 8), `carry-walk` (8 @ 10) and `throw` (8 @ 18, once), timed as
  Stage 1, from `tools/sargathoth_s2_grab.py`, all on `SG2_LEFT` and snapped to the base palette. He carries the prop **in his near claw,
  held up over his head** (Stage 1 balanced it on the crown). Every strip meets in one held pose, the throw's first frame, so grab,
  carry, carry-walk and throw never pop. Grab (PixelLab): the claw reaches down to the street in front, closes round the prop, hoists it
  through the chest and raises it overhead, ending exactly on the held pose. Carry (PixelLab): a breathing loop on the held pose, claw
  steady. Carry-walk: the walk rig's carry mode (`tools/sargathoth_s2_rig.py ... carry`) on the held pose, redrawn by PixelLab and
  assembled by `tools/sargathoth_s2_walk.py` (which prints the hold points): the mound sloshes and the far arm flops as in the walk
  (held in a little so its claw stays off the left frame edge), the raised claw sways 3px and leans with the crown so the prop rides
  steady (PixelLab's own walks slid the whole body 20-30px and shed the far arm as leaves; frames 4-7 are a second redraw seed, the
  first darkened the raised claw). Throw (PixelLab):
  from the held pose the claw hurls forward and down overhand, flings open at full stretch and swings back to his side; the release
  frame's hairline swoosh is stripped by a 3x3 opening. Hold points (printed by the script) follow the claw: on the street at frame x 155
  while it reaches and closes (frames 0-5), hanging in it as it lifts (6), then in the raised fist, measured automatically as the fist's
  top + 12 px, so the prop sits in the palm with the lower claw curled under it (props draw in front of the kaiju).
- **Reach (grab):** Stage 2 has its own `SARG.grabReachStage[2]` = 0.87. The box runs from his centre to the body box's half width (44)
  plus 46 x 0.87, 84 world units ahead (118 after the 1.4 stage scale): the claw's farthest tip on frame 1, just past where it closes on
  the prop (48-76 ahead, frame x 137-170). Stage 1's tentacle keeps `grabReach` 2.
- **Done (Anchor Drop):** `dive` (4 @ 24, once) and `slam-land` (8 @ 16, once), as Stage 1, from `tools/sargathoth_s2_dive.py` (PixelLab
  art at `SG2_LEFT`'s scale; prompts and seeds in its header). For the drop he stops being a giant and moves like the mass of slime and
  kelp he is. Dive: he sags and melts into a round, dripping blob (arms and head sunk in, lime eyes showing) that lifts off with a rusty
  anchor dangling on its chain from the underside (held on the last frame). Slam-land: the blob bursts on the anchor in a ring of fronds,
  splats into a wide wet heap that swallows anchor and chain, then bulges up and pulls the trunk, head and claws back out, ending on the
  base. The landing was drawn centred (from the SG2_LEFT spot the splat ran off the frame), so each frame has its own `anchor`, the body's
  centre measured by the script (dive 86-98, slam-land 140-128), and he drops straight down and ends on the base.
  Gameplay note: Stage 2 crushes a troop he stands on (the slam kills it before it can be Tangled), so the Stage 2 test sets its tanks just
  clear of his body.
- **Done (Verdant Eruption):** `ult-charge` (12 @ 16, once = `SARG.vErupCharge`), `ult-roar` (8 @ 16, once, impact 4), `ult-pound`
  (4 @ 10, loop) and `ult-settle` (8 @ 12, once, 0.67 s inside `vErupSettle`) from `tools/sargathoth_s2_ult.py`: four chained PixelLab
  clips on the native base (`SG2_NATIVE`, already centred, so no ult preset like Stage 1's `SG1_ULT`), timed exactly as Stage 1. The charge
  hunkers him into the base with both arms spread and the claws dug into the street, eyes flaring, as seawater bursts up at both sides
  (frames 5-9). The roar rears him up, maw open, both claws flung up and wide; the street erupts in a fan of seawater that is widest on frame
  4, where the fronts start. The pound loop (starting on the roar's last pose) sways the held pose with dripping water. The settle slumps him
  gradually back down as water washes in low at his base and ends on the base pose itself (the idle's first frame). The raised claws top out
  at row 5, so the strips stay 192 tall (no padding or tip tapering, unlike Stage 1). Body snapped to the base palette; the seawater gets
  the same four water colours as the Undertow slam.
- **Registered:** `SARGATHOTH_S2` in `src/presentation.ts` as `stages[2]`. Every Stage 1 animation has its own Stage 2 strip; `borrow`
  stays only as the safety net, as on the other complete forms (a move added to Stage 1 later plays its Stage 1 strip until Stage 2 draws it).
- **Body box:** Stage 2 has its own, `SARG.bodyStage[2]` = 88 x 92 standing, 50 tall crouched, 96 x 104 clinging (world units, x the 1.4 stage
  scale); `sargBody()` returns it at Stage 2 (Stage 3 has its own, `bodyStage[3]`). The slumped giant is about 120 wide claw tip to claw
  tip and 100 tall to the frond tips, but his bulk (mound, trunk and head) is about 88 x 92; crouched he sinks to 55-58 with the head well
  down; clinging the turned body runs 81-88 back from the wall and 109-120 up it. The shared 48 x 69 body covered only his core. Checked with
  the backtick hitbox view through a full Stage 2 move tour.
- **Still to draw:** nothing. Stage 2 is complete.

## Stage 3 body and art (complete)

- **Who he is now:** he has torn free of the mound. A sprawling kelp colossus, wider than he is tall, walking on four kelp legs
  (back-outer, back-inner, front-inner, front-outer) with two hooked kelp arms raised high, crowned with a wrecked ship's hull,
  studded with pink bloom crystals (the red-tide look of the Abyssal Overgrowth phase), still crusted with net, buoys and chain.
  Two lime eyes sit over a round lamprey maw ringed with cream teeth on the right: he faces right.
- **Base:** the user's art is already clean native pixel art (184x120, binary alpha), committed as `tools/sargathoth-s3-render.png`,
  so it skips `tools/key_render.py`. It's pasted bottom-aligned at x=36 in a 256x192 frame (`SG3_NATIVE={scale:184/256,anchor:36+128*184/256}`),
  centred (sprite centre 128). That leaves only 36px either side, so attack strips will want a shifted base (`SG3_LEFT`), as Stage 2's card 1 made.
- **Done:** `sargathoth-s3.png` (base, 64 colours by max coverage, eyes repainted) and `idle` (8 frames) from
  `tools/sargathoth_s3_anim.py`, a procedural warp: it swells from the legs up, sways the canopy and hull with a lag, lets the raised
  arms drift loose and breathes the maw open and shut. `walk` (8 frames, same timing as Stage 1) is a four-legged diagonal
  gait: `tools/sargathoth_s3_walk_rig.py` lifts and swings each leg (back-outer + front-inner, then back-inner + front-outer),
  PixelLab's `/edit-animation-v2` redraws it clean, and `tools/sargathoth_s3_walk.py` assembles it. PixMiniMax alone couldn't find
  his legs in the tangle (it waved the arms or wobbled him in place), so don't go back to it for leg motion. His raised arms are
  loose slime, never rigid: in every strip they flop on a wave that lags out to the hooked tips, the two arms out of sync (9px at
  the tips walking, 12px running, 5px idling). `run` (8 frames at 16 fps, Stage 1's timing) is the same
  pipeline with the rig's run mode: longer, higher strides, the body sunk and leaning in, the arms streaming back. The strides tear
  globs of kelp-slime off his feet and the run keeps them on purpose (he's a slime guy). The jump is PixelLab's own motion (`tools/sargathoth_s3_slop.py`, see
  "He is allowed to slop" below): the rise (7 frames at 24 fps, starting airborne) stretches into a tall dripping column, melts into a
  round blob raining goo and pulls into the in-air pose; the air loop (4 at 10) wobbles and sags; the landing (8 at 20) splats into
  a low heap with goo splashing out both sides and oozes back up into the base. 256x256 frames: on 192 the stretch ran off the top.
  These are visual intros (`jumpLand` plays into the idle and is cut by any move), so they don't keep Stage 1's frame counts. The assembler lines the feet up with the rig's
  (the tucked legs sit above row 191) and makes the landing's last frame the base exactly.
- **He is allowed to slop.** On every other kaiju we tell PixelLab to keep the sprite's look so nothing gets mashed or smeared.
  Sargathoth is the exception: he's a walking pile of slime and his body SHOULD change shape as he moves (stretch, melt, splat,
  drip, re-form). So for his moves, let PixelLab draw the motion (PixMiniMax with only the key poses pinned as first/last frames)
  and push the prompt toward sloppy, gooey, shape-changing; use a rig only where PixelLab can't find a body part (it couldn't find
  his four legs for the walk). Ask for the body itself to deform ("the body itself stretches and squashes, no separate blobs, no
  effects") when PixelLab starts drawing flat goo shapes that fly off instead of moving him. Stage 2 was reworked the same way
  afterwards (see "Stage 2 body and art"): the subject description is capped at 300 characters, so keep it short.
- **Climb** (`tools/sargathoth_s3_climb.py`, Stage 1 timing): he stops being a creature on the wall. The grab throws him at it,
  he slumps into a heap at its foot and rises into a column of goo with his lamprey mouth on top, pointing up the way he climbs.
  The loop inchworms mouth first: he slumps into a fat glob and stretches back up, goo dripping below, nothing left on the wall
  above him. The strike is a bite, not a fist: the top rears back and the maw gapes and chomps into the wall on frame 4
  (climbPunch's impact). The mantle rears up over the edge, arcs over onto the roof, collapses into a heap and grows his four legs
  and two arms back out into the base pose. The climb key is PixelLab melting the base turned a quarter (mouth up) into goo:
  pinning the turned base itself left him a rigid sticker, and a sheet melted from the upright base kept his face pointing into the
  wall. The column's wall side is on frame x 165 and the mantle starts with its top 70 rows over the roof edge at frame x 121; he
  climbs with a 48-wide clinging box (`bodyStage[3].climbW`), so the climb and punch need no anchor shifts; the grab and mantle ease
  their anchors from the standing box (see Body box below). Prompts: never name a roof or ledge in a
  mantle prompt (PixelLab draws a plank roof under him), and say "nothing is left on the wall above it" in the climb (otherwise
  goo smears up the wall ahead of him).
- **Crouch** (`tools/sargathoth_s3_crouch.py`, Stage 1 timing: 5 @ 22 down, 4 @ 6 loop, 5 @ 22 up): PixelLab's own motion. The arms
  flop out wide and he melts into a mound of goo about 0.7 of his height (87 of 120 px), hull on top, maw and eyes peeking out
  front; the loop breathes (87 to 95 px); the rise grows his legs back underneath, peels the arms up out of the goo, overshoots to
  130 px and settles into the base. A gentle "hunkers down" prompt only sank him to 0.83: ask for "squashes flat ... half as tall".
- **Grab, carry, throw** (`tools/sargathoth_s3_grab.py`, Stage 1 timing: grab 13 @ 22, carry 8 @ 8, carry-walk 8 @ 10, throw 8 @ 18):
  he carries the prop **cradled on top of his near hooked arm's arch**. Grab (PixelLab, `SG3_LEFT`: the base moved 28px left so the
  arm has room): the near arm stretches like rubber out to the street ahead, the hook drags and curls round the prop, hauls it up and
  settles back into the arch. Carry and carry-walk are his idle and walk (the floppy arm sways the prop) with hold points 6px under
  the arch top; the grab ends on the carry's first hold. Throw (PixelLab): the hook arm whips up into a huge crescent, lashes far out
  and recoils. Reach: `SARG.grabReachStage[3]` = 1.6, so the box ends where the hook hits the street (frame x 240-253, 94-100 world
  units ahead of his centre).
- **Frond Lash** (`tools/sargathoth_s3_light.py`, PixelLab art on `SG3_LEFT`, Stage 1 timing): fought with the hooked arms as floppy
  ropes of kelp. light1 whips the near hook down and rakes it along the street; light2 sweeps the far arm across in front at chest
  height (its clip ends flinging the arm overhead, so the last frame is set to the base); light3 ropes the near arm out long and low as
  a whip and reels it in. Ask for the arm "drawn as kelp strands in every frame, never a solid smear or crescent": plain swipe prompts
  turned it into big swoosh blades. Reach: `SARG.lashReachStage[3]` = [1.08, 1.06, 1.13], so on the shared 48-wide body each box ends
  where the arm reaches (frame x 247 / 244 / 253, about 97 / 95 / 100 world units ahead of his centre).
- **Undertow** (`tools/sargathoth_s3_heavy.py`, PixelLab art on `SG3_LEFT` at 256x256, Stage 1 timing, impact 3): he IS the wave.
  The rear swells him into a towering column leaning over like a crest (twice his height, hence 256 tall); the hold quivers at the
  top; the slam pitches him forward over his own feet and slams him down sprawled ahead of where he stood (frame 3), a big curling wave
  of slime surges out of his front and rolls on along the street, and he slides back and pulls himself up. Free slam clips always
  collapsed him straight down into his footprint (reading as falling backward), so the slam is two clips through a pinned crash key:
  his crouched heap moved 45px ahead. He stays sprawled forward while the wave rolls out and eases back over the last five frames (a
  short back half yanked him back on the frame after the landing, which read as a cut straight to standing). The wave is slime, so it stays in the base palette. Reach: `SARG.undertowReachStage[3]` = 0.88,
  so the box ends between his landing (frame x 246) and the wave's farthest roll (253), about 98 world units ahead of his centre; the
  in-game surge still rolls on from the crash frame.
- **Kelp Line** (`tools/sargathoth_s3_line.py`, PixelLab art on `SG3_LEFT`, Stage 1 timing): his near hooked arm becomes the rope. Start
  curls the arm back and flings it out, stretching into a thick kelp rope down to the street off the right edge; hold quivers taut;
  reel whips the rope up into an S and coils it back into the arm (the lurch back clips the far arm on the left edge for two frames).
  The in-game strand starts where the rope leaves the arm, `SARG.lineClawStage[3]` = [49, 27], and slopes down to the street by the
  frame edge, `lineDropStage[3]` = 101, both measured off the hold loop by the script.
- **Bladder Bomb** (`tools/sargathoth_s3_bladder.py`, PixelLab art on `SG3_LEFT`, Stage 1 timing): a gas bladder swells up out of the
  kelp on his back, the near hooked arm swings back over it and flings it off on frame 4 (the impact), then flops back into its arch.
  The strip erases the bladder (and PixelLab's speed arcs) from the impact frame on; the game's lobbed bladder leaves from
  `mouth` = [126, 54], the drawn bladder's centre on that frame. The drawn bladder is bigger than the in-game one, as at Stage 2.
- **Anchor Drop** (`tools/sargathoth_s3_dive.py`, PixelLab art at `SG3_LEFT`'s scale, Stage 1 timing): dive stretches the heap up off
  its legs and slumps it into a round dripping ball, wrecked ship still on top, and the ship's rusty anchor drops on its chain to dangle
  below (held on the last frame). Slam-land hits on the anchor, splats into a wide wet puddle that swallows anchor and chain, then heaves
  back up onto four legs with both hooks raised, ending on the base. The landing was drawn centred so the splat has room both ways
  (its widest frame's strand tips are trimmed off the outer columns), so each frame has its own `anchor`: dive 100, slam-land 125-131.
- **Verdant Eruption** (`tools/sargathoth_s3_ult.py`, PixelLab art on `SG3_NATIVE`, Stage 1 timing): charge squats the heap low and wide
  on splayed legs, hooks dug into the street, quivering, eyes flaring as seawater bursts up round his feet. Roar gathers, then surges him
  up into a tall slime globe on his legs, lamprey maw roaring and hooks flung wide, and the street bursts in a fan of seawater, biggest on
  frame 4 (the impact). Pound sways that pose, eyes pulsing; settle melts him back down into the heap as splashes wash in, ending on the
  base. Roar, pound and settle are 256x256 (the risen globe needs the headroom); the game draws them bottom-aligned.
- **Registered:** `SARGATHOTH_S3` in `src/presentation.ts` as `stages[3]` with `borrow`, so every move without Stage 3 art plays the
  Stage 1 strip until it's drawn. Test: `tests/sargathoth-s3.test.ts`.
- **Body box:** `SARG.bodyStage[3]` = 100 x 72 standing, 54 tall crouched, 48 x 120 clinging (world units, x the 2.8 stage scale). The
  heap is about 120 wide hook tip to hook tip and 78 tall to the arch tips; its bulk, the heap on four legs, about 100 x 72. Crouched it
  melts into a mound that tops out at 57-62; clinging the goo column runs 46 back from the wall and 94-150 up it as it inchworms (48 keeps
  the wall edge at frame x 165, where the climb was pinned). The reaches were re-based on the new front (50): Frond Lash
  `lashReachStage[3]` [.74, .72, .79], Undertow `undertowReachStage[3]` .61, grab `grabReachStage[3]` 1.035; every box still ends where
  it did. The climb-grab eases from the standing box (its front on the wall) onto the wall by frame 3, and the mantle from the roof edge
  to the base centred on the standing box, so neither pops. Test: `tests/sargathoth-s3.test.ts`.
- **Still to draw:** nothing. Every Stage 1 move has Stage 3 art.

## Passive — Holdfast

Kelp anchors with a holdfast, so this is his stance.
- **Crouch strips (Stage 1 and 2, done):** `crouch-down` / `crouch` (loop) / `crouch-up` from `tools/sargathoth_s1_crouch.py` and `tools/sargathoth_s2_crouch.py` (Stage 2 melts into a heap of goo, PixelLab), about .6 of his height. Holdfast itself isn't implemented yet and can reuse them.
- **Implemented (Stage 1):** crouching on the ground for `SARG.holdfastDelay` anchors him (`holdfast` in `src/combat.ts`): `holdfastResistance` less damage, no stagger or knockback, and `holdfastRegen` HP/s in water or rain only (`regenHP`, which never charges Super). It reuses the crouch strips and flashes HOLDFAST when it sets. Kelp Line range x`holdfastRange` and the crouch-light Kelp Snare wait on those moves.
- **Entering it:** hold crouch for `holdfastDelay` and he anchors (`holdfast-down` → `holdfast-idle` loop → `holdfast-up`).
- **While anchored:**
  - He can't be knocked back or staggered.
  - He takes `holdfastResistance` less damage.
  - Kelp Line reach is multiplied by `holdfastRange`.
  - He can light, heavy and ranged attack, but can't walk.
- **Water regen:** he heals `holdfastRegen` HP/s, but **only** while anchored in water (wading, a flooded street, the
  water Verdant Eruption leaves) or in rain. In dry cities Holdfast is armour only; Tokyo's rain lets the boss heal on home
  turf. (Regen from squashing civilians was considered and dropped: it would make crowd-hunting the best play, where water
  makes positioning and weather the skill.)
- **Gas bladders:** he has the worst ground jump on the roster (`sargJump`), but falls a little slower than normal
  - **Implemented (Stage 1):** `SARG.jump` (.85 launch speed, so about .72x the height) and `SARG.fallGravity` (.85, falling only, not in a dive or roll); strips `jump-rise` / `jump-air` / `jump-land` from `tools/sargathoth_s1_jump.py`. Sinking slowly in water is not done.
  (`sargFallGravity`) and sinks slowly in water. Keep it subtle: Myrmex is the floaty one, and Sargathoth gets no extra jumps.
- **Super armour while charging a heavy.**
- **Walk** at `sargMoveSpeed` of normal.
  - **Implemented (Stage 1):** `SARG.moveSpeed` (.8) scales both walking and running (shift or double-tap dash), so his run is a lumbering surge, not a sprint; the run strip is `tools/sargathoth_s1_run.py`. No water speed-up yet (open question 1).

- **Climb strips (Stage 1 and 2, done):** Stage 2's are PixelLab goo (a sheet of slime inching up, a claw rake) from `tools/sargathoth_s2_climb.py` (see "Stage 2 body and art"). Stage 1: `climb-grab` / `climb` (loop) / `climb-punch` / `climb-mantle` from `tools/sargathoth_s1_climb.py`: his walk rotated a quarter turn (belly to the wall), so the slime crawls up; grab tips him onto his side, mantle tips him back upright onto the roof. Climbing uses the shared climb rules at `SARG.climbSpeed` (.8) of normal speed, matching his walk.
- **Grab strips (Stage 1 and 2, done):** Stage 2 carries the prop up in his near claw, from `tools/sargathoth_s2_grab.py` (see "Stage 2 body and art"). Stage 1: `grab` from `tools/sargathoth_s1_grab.py` (PixelLab art: a kelp tentacle lashes out of the crown, coils round the prop, hauls it onto the top of the mound and withdraws; `SARG.grabReach` doubles his grab reach to match); `carry` and `carry-walk` reuse his idle and walk with the prop riding on the crown (hold points). `throw` (`tools/sargathoth_s1_throw.py`, PixelLab art) starts mid-whip, since the prop leaves on the key press: a tentacle snaps forward and up off the crown and recoils. Props leave `SARG.throwSpeed` (1.25) times as fast as the generic throw.

## Moves

### Light — Frond Lash
1. Swipe, normal reach.
2. Frond backhand, ×1.2 reach.
3. Kelp-blade whip, ×1.6 reach. It wraps small units and **pulls them in** instead of knocking them back.

**Crouch light (pound):** a holdfast stomp that **places one Kelp Snare** just in front of him.

### Heavy — Undertow
**Implemented so far (Stage 1):** a breaking-wave strip set (`tools/sargathoth_s1_heavy.py`; Stage 2 slams both arms down instead, `tools/sargathoth_s2_heavy.py`, see "Stage 2 body and art"); the hit lands on the slam's crash frame, reaches `SARG.undertowReach` x the normal heavy reach and rolls a surge wave ahead (`SARG.surge*`); charging is super armor (`chargeArmor` in `src/combat.ts`). The snare throw is implemented (see Kelp Snares).

Hold → rear → slam (`heavy-hold` / `heavy-rear` / `heavy-slam`), the arm swelling as fronds bunch up on it. At
`undertowSnareCharge` or more of a full charge, the slam throws `undertowSnares` Kelp Snares out across the street ahead.

### Ranged (grounded) — Kelp Line ← signature
- **Firing it:** hold L and a long kelp strand, trailing fronds and old net, lashes out low along the street, out to
  `lineRange` × √stage scale (× `holdfastRange` while anchored).
- **Latching:** it latches onto the first troop, vehicle or building it reaches and Tangles it.
- **Reel:** tap L again within `reelWindow` of a hit to yank the target in.
  - Troops and cars land at his feet, ready to grab.
  - The rival gets a short pull (`reelRivalPull`) plus a stagger.
  - On a Tangled building, he tears off a chunk of façade, which is flung down at his feet as debris.
- **Strips:** `line-start`, `line-hold` (loop), `line-reel`.
- **Implemented (Stage 1):** `startLine` / `tickLine` / `reelLine` / `drawLine` in `src/game.ts`; numbers in `SARG` (`lineRange` 520, `lineSpeed` 900, `lineCooldown` .7, `lineDamage` 14, `reelWindow` 1, `reelRivalPull` 140, `holdfastRange` 1.5, plus `reelSpeed`, `reelLand`, `reelStagger`, `reelBuildingDamage`).
  - L on the ground (airborne or clinging he lobs a Bladder Bomb instead) lashes the strand at `lineSpeed`. It latches the first low target along the street (troop, driving/parked vehicle, building or the rival; lamps, poles, flat wrecks and air units are skipped), deals `lineDamage` and calls `tangle()`. A miss hangs at full range while L is held (at least .25 s), then retracts.
  - A second L tap (a fresh press, not key repeat) within `reelWindow` reels: troops and cars slide in at `reelSpeed` and stop `reelLand` x scale off his leading edge (still Tangled, so grabbable); the rival is pulled up to `reelRivalPull` and staggered `reelStagger` s; a building takes `reelBuildingDamage` and chunks of façade are flung toward his feet (visual debris, `spawnChunks`).
  - Anchored in Holdfast, range x `holdfastRange`. Hold L keeps the strand out; the `lineHold` strip loops while latched.
  - **Art:** `lineStart` (6 frames), `lineHold` (4, loop), `lineReel` (8) from PixelLab (`tools/sargathoth_s1_line.py`, prompts in its header; Stage 2: `tools/sargathoth_s2_line.py`); the strand's far end is drawn in game (`drawLine`), from the mound front at Stage 1 and from the claw at Stage 2 (`SARG.lineClawStage`). Crouched/Holdfast reuses the standing strips for now.
  - Tests: `tests/sargathoth-line.test.ts`; `kaijuDebug.line` shows the phase.

### Ranged (airborne / clinging) — Bladder Bomb
Replaces the shared single shot, as Mogurodon keeps his quill. He lobs a gas bladder that pops into a cloud of toxic bloom.
The cloud hits aircraft and slows their wind-up while they're in it. This is his anti-air. Strip: `bladder-throw`.
- **Implemented (Stage 1):** `launchBladder` / `popBladder` / `tickBladders` / `drawBladders` in `src/game.ts`; numbers in `SARG` (`bladderSpeed` 480, `bladderCloud` 60, `bladderCloudSeconds` 2.5, `bladderDamage` 4, `bladderTick` .3, `bladderSlow` .5, plus `bladderCooldown` .6, `bladderAngle` 25 / `bladderLobAngle` 55 (W held), `bladderGravity` 260, `bladderLife` 1.8).
  - L while airborne or clinging plays `bladderThrow` and lobs the bladder on its impact frame (frame 4) instead of the shared shot. On the ground L is still the Kelp Line. It flies a gravity arc (W lobs it steeper, up toward aircraft) and pops on the first troop, aircraft, rival, building or the street.
  - The pop leaves a bloom cloud of `bladderCloud` x √stage scale radius for `bladderCloudSeconds`. Everything inside (aircraft too) takes `bladderDamage` every `bladderTick`, and its wind-up runs at `bladderSlow` x speed while it breathes the gas (`Unit.gas`, refreshed each frame inside). The ticks don't cancel the wind-up, unlike a direct hit: the cloud slows it, it doesn't interrupt it.
  - **Art:** `bladderThrow` (8 frames, impact 4) from PixelLab (`tools/sargathoth_s1_bladder.py`, prompt in its header): a taut bladder swells on the crown, a tentacle flicks it away (Stage 2: the claw plucks it off his shoulder and lobs it, `tools/sargathoth_s2_bladder.py`). The bladder is erased from the impact frame on; the lobbed bladder and the bloom are drawn in game (procedural). Clinging reuses the same strip: the climb layout (256x256, rotated) has no matching strip yet, so on a wall he plays the upright throw. Crouched / Holdfast also reuses it.
  - Tests: `tests/sargathoth-bladder.test.ts`; `kaijuDebug.bladders` / `blooms` / `gassed`.

### Dive — Anchor Drop
A ship's anchor on a chain, tangled in his kelp. Mid-air he swings it under himself and lands on it: a clank of chain, a
wet slap. Ground units within the landing radius (scaled by drop power, like the other dives) are Tangled, and the chain
lays `anchorSnares` Kelp Snares to either side. Off a big drop, buildings touching the landing are Tangled. Uses the
shared `dive` / `slam-land` strips.

**Implemented (Anchor Drop card):**
- **Gameplay (`anchorDrop()` in `src/game.ts`, called from `slamLand()` like Myrmex's Sting Dive / Tlézcatl's Magma Dive):** the normal dive damage and shockwave still happen. On top, every ground troop (no air, no naval), driving car and the rival inside the dive's landing zone (radius `MOVE.diveRadius` x scale, already grown by drop power) is `tangle()`d; a unit the slam killed is not. On the street the chain lays `SARG.anchorSnares` (2) Kelp Snares to either side, `anchorSnareSpacing` x scale apart (`placeSnare`, so the snare cap applies). A drop with power >= `SARG.anchorBigPower` (1.5, about a 150px fall) also Tangles every building the slam struck. The action banner reads ANCHOR DROP.
- **Art:** `dive` (4 frames) and `slamLand` (8) registered on the Sargathoth entry in `src/presentation.ts` (SG1_LEFT, 256x192). PixelLab PixMiniMax clips assembled by `tools/sargathoth_s1_dive.py` (prompts in its header): the mound lifts and tentacles swing a rusty anchor on its chain under him; slam-land drops him onto it, squashes and sinks the anchor into the kelp. No extra procedural drawing yet. Stage 2 has its own pair (he melts into a blob and splats, `tools/sargathoth_s2_dive.py`; see "Stage 2 body and art").
- **Not done:** no audio system exists in the repo, so the chain clank / wet slap is not played. Tests: `tests/sargathoth-dive.test.ts` (uses the `kaijuTest.lift(px)` hook to start a dive from height).

### Ultimate — Verdant Eruption
Planted. It goes out, then **comes back**.

1. **Charge (`ult-charge`, `vErupCharge` s).** He sets his Holdfast (with its armour). Manhole covers rattle loose,
   storm drains gush green seawater and the street starts to flood. It's the longest wind-up on the roster: a big tell
   for the boss, and a real commitment for the player.
2. **Eruption (`ult-roar` impact frame).** A kelp forest bursts up through the street and races outward both ways at
   `vErupSpeed`, out to `vErupRange` × √stage scale. It travels; it doesn't hit everything at once.
   - Stipes grow skyline-tall, and fronds snatch aircraft out of the sky. It covers the full screen height.
   - Troops, vehicles and the rival it reaches are Tangled and hoisted into the kelp (`vErupDamage`).
   - Every building it touches is Tangled and takes `vErupBuildingDamage`. Weakened ones slough apart over
     `vErupCrumble` s rather than collapsing instantly.
   - Maritime debris erupts with it and rains down as scatter impacts (`vErupDebris` pieces, `vErupDebrisDamage` each).
     Debris scales with stage: crates and buoys at S1, shipping containers and a trawler hull at S3.
3. **Undertow (`ult-settle`).** The forest collapses and the floodwater recedes toward him, **dragging everything still
   Tangled to his feet**: troops, cars and the rival. He ends the Ultimate with a pile of prey in grab and Frond Lash
   range. It's the only Ultimate that repositions enemies.
4. **Aftermath.**
   - The swept street is left ankle-deep in water for `vErupFloodSeconds`; anchoring in it triggers Holdfast regen.
   - `vErupSnares` Kelp Snares are scattered through the flood zone (within `snareCap`).

All of it counts as Ultimate damage, so none of it refills the meter.

**Implemented (Verdant Eruption card, gameplay first):**
- **Gameplay (`tickVerdant()` / `verdantFront()` / `endVerdant()` in `src/game.ts`, numbers in `SARG.vErup*` in `src/config.ts`):** it all fits inside the shared `COMBAT.ultimateDuration` (2.4 s) like the other planted Ultimates: `vErupCharge` (0.75 s, the ult-charge strip's length) of charge, then the roar's impact frame (0.25 s), then the fronts, then the last `vErupSettle` (0.7 s) is the undertow. He stays planted throughout. The fronts run at `vErupSpeed` (1650, raised from the provisional 700 so they reach `vErupRange` before the undertow) and both scale by sqrt stage scale. Each front strikes what it passes once, at full height: ground troops take `vErupDamage` and are Tangled and hoisted; aircraft take `vErupDamage` x `vErupAirMult` (not Tangled); shots in the air are torn down; road vehicles (cars, vans, buses, patrol cars, APCs, tanks, artillery, fire trucks, stands, carriages), driving or parked, are Tangled and hoisted; the rival takes `vErupDamage` (boss Ultimate immunity applies as usual) and is Tangled and hoisted; buildings take `vErupBuildingDamage` and are Tangled; growths and the objective take a hit. `vErupDebris` debris rocks burst up behind the fronts and rain down (`vErupDebrisDamage`, Ultimate damage). In the undertow everything still hoisted is dragged to land `reelLand` x scale off his edge on its own side by the time the Ultimate ends. The rival moves at most `vErupRivalPull` x sqrt scale, so a boss isn't hauled across the arena. Hoisted targets stay Tangled `tangleSeconds` past the end. Afterwards the swept span is flooded for `vErupFloodSeconds` (`vFlood`; Holdfast regen counts it as water), and `vErupSnares` snares are spread through it, half on each side (the `snareCap` applies). The banner reads VERDANT ERUPTION, then UNDERTOW.
- **Visuals (procedural placeholders):** during the charge, green spray from the drains and a water sheet that spreads under him, with a shudder; at the eruption, a pale flash; then kelp stipes that shoot up skyline-tall just behind each front (fronds, gas floats, a pale crest at the front) and slump down in the undertow while the water recedes toward him; then the aftermath flood sheet. The procedural forest, water and flash stay on top of the strips below.
- **Art (Stage 1, `tools/sargathoth_s1_ult.py`, PixelLab PixMiniMax, prompts in its header):** `ultCharge` (12 frames at 16 fps = `vErupCharge`): he hunkers flat and wide, eyes flaring, while seawater bursts up at his edges. `ultRoar` (8 at 16, impact frame 4): he surges up into a towering kelp column with fronds fanned both ways and the street erupting on the impact frame; the frond tips that ran off the top of the clip are tapered back to points and the strip is padded to 256 tall. `ultPound` (a 4-frame loop at 10 fps that starts on the roar's last pose): the column sways in the current. `ultSettle` (8 at 12 = 0.67 s, inside `vErupSettle`): the column slumps, the water rushes back in from both sides, and he lands on the base heap. All four use `SG1_ULT` (the 128px PixelLab mound centred at x=64, so the symmetric pose has room on both sides).
- **Art (Stage 2, `tools/sargathoth_s2_ult.py`):** the same four strips with Stage 1's timing on `SG2_NATIVE`: he hunkers with claws dug in, rears up roaring with arms flung wide as the street erupts on frame 4, sways, and slumps back onto the base (see "Stage 2 body and art").
- **Not done yet:** Stage 3 Ultimate strips (it still plays Stage 1's); buildings at 0 HP collapse normally instead of sloughing apart over `vErupCrumble`; debris doesn't scale by stage (crates at S1, containers at S3); hoisted targets are dragged along the street, not lifted into the kelp; no audio. Tests: `tests/sargathoth-ult.test.ts`, including the Stage 2 strip timing and a Stage 2 run (the `kaijuTest.setVerdantFlood` hook places a flood directly for the regen test).

**Tuning risk:** the Undertow pull + snares + water regen together could snowball. If he feels too safe after his
Ultimate, cut regen in the Ultimate's own water first. Keep the pull: that's the fun part.

## As the Tokyo boss — Abyssal Overgrowth

- **Holdfast as the tell:** he anchors in the rain to heal. The player has to deal `bossHoldfastBreak` damage while he's
  anchored to tear the holdfast loose, which staggers him for `bossHoldfastStagger` s (same pattern as Tlézcatl's
  `eruptStagger`).
- **Reel into Undertow:** he Kelp Lines the player into Undertow range, then lays snares around them. Jumping the line is the counter.
- **Snares are the core skill:** watching where you step is what the final fight tests.
- **Stage 3 phase, Abyssal Overgrowth:** a red tide / algal bloom.
  - The arena progressively floods green, and bloom patches spread and choke the street.
  - Tangled buildings become kelp pillars he can reel *himself* toward. It's the closest thing he has to mobility.
  - Exact phase triggers and hazard spread rate are TBD.

## Provisional numbers

Starting points only, named in `src/config.ts` style. Distances are Stage 1 and scale with √stage scale like the other
kaiju unless noted.

```ts
// Sargathoth — movement and Holdfast
sargMoveSpeed:.8,sargJump:.85,sargFallGravity:.85,
holdfastDelay:.6,holdfastResistance:.35,holdfastRange:1.3,holdfastRegen:1.5,
// Tangled
tangleSeconds:2.5,tangleMeleeVuln:.25,tangleBuildingSeconds:6,tangleBuildingVuln:.2,
// Kelp Snares
snareSeconds:8,snareCap:7,snareW:56,snareWrapSeconds:.5,snareSpentSeconds:2,snareJamGap:90,snarePlayerSeconds:1.5,snareMash:.2,
// Tangled extras / producers
tangleWindup:.5,poundSnareAhead:70,undertowSnareSpacing:130,
// Undertow (heavy) / Anchor Drop (dive)
undertowSnareCharge:.8,undertowSnares:3,anchorSnares:2,
// Kelp Line (grounded ranged)
lineRange:520,lineSpeed:900,lineCooldown:.7,lineDamage:14,reelWindow:1,reelRivalPull:140,
// Bladder Bomb (air / wall ranged)
bladderSpeed:480,bladderCloud:60,bladderCloudSeconds:2.5,bladderDamage:4,bladderTick:.3,bladderSlow:.5,
// Verdant Eruption (Ultimate)
vErupCharge:.9,vErupSpeed:700,vErupRange:1100,vErupDamage:60,vErupBuildingDamage:260,vErupCrumble:2,
vErupDebris:14,vErupDebrisDamage:20,vErupFloodSeconds:6,vErupSnares:4,
// Boss
bossHoldfastBreak:120,bossHoldfastStagger:1.5,
```

## Animation list

Per stage, ×3 (S1 / S2 / S3).

**Shared set (same as the other kaiju):** `idle`, `walk`, `run`, `jump-rise`, `jump-air`, `jump-land`, `crouch-down`,
`crouch`, `crouch-up`, `light1`, `light2`, `light3`, `heavy-hold`, `heavy-rear`, `heavy-slam`, `dive`, `slam-land`,
`climb`, `climb-grab`, `climb-punch`, `climb-mantle`, `grab`, `throw`, `carry`, `carry-walk`, `ult-charge`, `ult-roar`,
`ult-settle`.

**Unique:**
- `line-start`, `line-hold` (loop), `line-reel` — Kelp Line.
- `bladder-throw` — Bladder Bomb.
- `holdfast-down`, `holdfast-idle` (loop), `holdfast-up` — stance. The crouch strips can likely be reused for these, with
  the holdfast itself drawn as an effect.

The dive uses the shared `dive` / `slam-land` strips, with the anchor and chain drawn on them. The name "anchor" belongs
to the dive only, which is why the stance strips are `holdfast-*`.

**Effects and props (not body strips):** Kelp Snare (3 states), Kelp Line strand, bladder + bloom cloud, kelp forest
stipes, debris pieces (per-stage set), floodwater and draining drains.

## Open questions

1. **Run:** does he run at all, or only lumber? Option: slow on land, faster in water.
2. **Body:** mostly kelp (big fronds and bladders that animate on the body), or a slimy mass that sheds kelp (body
   simpler, more done with effects)? This sets how much of the animation load is body versus effects.
3. **Abyssal Overgrowth:** phase triggers and how fast the bloom spreads.
