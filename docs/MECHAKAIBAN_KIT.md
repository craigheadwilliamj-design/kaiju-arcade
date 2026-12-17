# MechaKaiban — kit design

Status: **player kit built on a placeholder silhouette, Free Play only** (`tests/mechakaiban.test.ts`; numbers in `MECHA`, `src/config.ts`, provisional — tune in play). Munitions depots exist as building key `D` but no level places one yet. Mark I art is in the game: idle, walk, the light combo, the Thruster Stampede, the minigun burst, the missile lock, the rocket boots, the Chest Beam Cannon, the jump, the run, the rocket dive, the boots-down pound, grab/carry/throw, the crouch, the fist-jam climb and the plank swim (see "Mark I art"): every move in his kit has art. Still to come: Mark II and III art, a drawn swim wake, his boss kit (`MECHAKAIBAN_BOSS`, this kit turned on the kaiju; as a rival he uses the shared moveset for now, and the rival draw shows only his idle; the designer is rigging the boss sprites later), and his Tokyo finale. He's Tokyo's final boss (on the route since the Tokyo scaffold, `docs/TYO_REWORK.md` card 1: the shared moveset at Tokyo Tower, and beating him unlocks nobody while he's outside the roster) (`docs/TYO_REWORK.md`) and will be playable eventually.

## Identity (from the designer)

- **The brief:** the military's own kaiju, a war machine built in Kaiban's shape. A gorilla brawler with an arsenal bolted on: he fights with his fists like Kaiban, and carries miniguns, missiles, rocket boots and a chest beam cannon.
- **Ending title:** *Artificial Apex*.
- **Colour:** gunmetal blue `#8ea4b8` (roster accent), with crystal magenta from the reactor and the cannon.
- **Play pattern: brawl, gun, lock, fly.** Melee is normal: punches, and a thruster-boosted shoulder check for the Heavy. The guns live on the Ranged button (tap for the miniguns, hold for a missile lock). The missiles are a payload of 4 per block, so they're the thing you save. The boots give him flight on a fuel gauge.
- **Campaign:** Tokyo final boss (`tyo`, the Tokyo Tower arena). Not in `ROSTER`/`KAIJU` yet: a rival-only identity until his player kit is built and he's promoted.

## Moveset (designer calls in bold; the rest is proposed)

| Input | Move | Notes |
|---|---|---|
| Light (combo) | **Hydraulic punches** | **Normal melee (approved): Kaiban's overhead gorilla punching, in steel: two hammer punches and a two-fisted overhead smash to finish.** Heavier and slower than Kaiban's, sparks and pistons on impact. **Small thruster bursts fire on his back and elbows as each punch goes in: cosmetic only**, no change to reach, damage or timing (the burst is in the art, or a flare the game draws at points on the strip). |
| Heavy (hold) | **Thruster Stampede** | A short rocket-boosted shoulder check. **He holds back while the back and boot thrusters build up thrust, then shoulder-checks forward a short range**: well short of Kaiban's Stampede Ultimate (`stampedeReach`). Proposed: super armour while building, more thrust = more damage, knockback and a little more distance (capped short), and buildings in the path take the hit like a barge. Released early it's a stubby shove. |
| Ranged, tap | **Miniguns** | The arm guns fire a burst of **visible tracer rounds** along his facing. Proposed: quick to come out, low damage per round; shreds troops, cars and aircraft; chips at buildings without bringing them down; stops at the first building. A tap is a press shorter than `MECHA.tapTime` (proposed .18 s). **The miniguns have ammunition**, shown as a bar: each burst drains it, it starts full every block, and a munitions depot refills half of it. Empty, a tap gives a dry click and nothing fires. |
| Ranged, hold | **Missile lock** | **Hold Ranged to lock, release to fire one missile. While held, A/D cycle the reticle through targets instead of moving him. Only enemies can be targeted** (military units of every kind: troops, vehicles, aircraft, boats, and the rival in a boss fight); buildings and props can't. **The missile is an explosion with area damage**, so whatever stands near the target (buildings included) is hit too. Proposed: the reticle starts on the nearest enemy in front of him; A steps it to the next enemy to the left on screen, D to the next to the right (he turns to face it); the lock fills over `MECHA.lockTime` while it sits on one target and restarts when it moves. **If the lock completes, the missile homes; released before it completes, it fires unguided in the general direction he's facing** and explodes on whatever it meets. Either way it spends a missile. With no enemy on screen there's no reticle, and a release fires unguided. |
| Missile payload | **4 per block, rearmed off the military** | He starts every block with 4 missiles. **Destroying a munitions depot reloads 2 missiles** (50% of the payload, capped at 4); kills don't. No new animation: the wreck throws a small crystal-magenta spark that flies to his pod, a pod pip lights, and the action text reads `REARMED`. Shown as 4 pips on the pod (drawn on the sprite, like Atomotitan's plates) and in the HUD. With the pod empty, holding Ranged just fires the miniguns. |
| Jump | **Jump** | A normal jump. |
| Jump, hold | **Rocket boots** | Holding Jump fires the boots and he flies, burning a fuel gauge. **A full tank is short: about 6 seconds of thrust** (`MECHA.fuel`, to playtest). Proposed: thrust up while held, A/D steer, he falls when released or empty, and **fuel recharges whenever he isn't flying** (on the ground, climbing, swimming, or falling with the boots off). **In flight he has Ranged only** (tap for the miniguns, hold for a missile lock); Light, Heavy and grab do nothing until he lands. The gauge is a HUD bar. A plain jump (tapped, no boots) keeps the dive. |
| Ultimate | **Chest beam cannon** | The chest plates open and the reactor fires a massive Fission Beam straight across the screen. **It cuts through every building in its line** (unlike the Fission Beam, which stops at the first), and **he can fire it standing or in the air** (hovering on the boots; proposed: the boots hold him in place for the Ultimate without burning fuel). A short charge with the reactor glowing, then the beam runs the full width of the view along his facing. Crystal magenta, the same energy as Atomotitan's beam. |
| Crouch + light (pound) | **Boots-down slam** (approved) | He jumps a little way on the boots and drops onto both fists. |
| Dive | **Rocket dive** (approved) | The boots fire downward: he drives fists-first into the street. |
| Grab / carry / throw | **Hands** (approved) | Kaiban-style: two-handed grab, overhead carry, throw. |
| Climb | **Climbs** (approved) | The normal climb: grab, W up / S down, hang, jump off, mantle, the wall punch. The boots are a second way up, not a replacement. |

## Open questions

1. **The minigun (settled).** Visible tracer rounds. Proposed: it stops at the first building and chips at it, no overheat. Tune in play.
2. **The lock (settled).** Hold to lock, A/D cycle through on-screen enemies, release to fire; enemies only; area damage. A completed lock homes, an early release fires unguided. Open details: walking while holding (proposed: he stands still, since A/D are busy; in the air he hovers in place and drifts), and the lock time.
3. **The payload (settled).** 4 missiles and a full minigun belt per block; destroying a munitions depot reloads 50% of both (see "Rearming" below). Kills don't.
4. **The boots (settled in part).** About 6 seconds of fuel, to playtest. In the air: Ranged only. Fuel recharges whenever he isn't flying (settled).
5. **The cannon (settled).** Cuts through every building across the screen, and fires standing or in the air.
6. **The other slots (settled).** Pound, dive and grab as proposed; he climbs normally.
7. **Stages (settled).** Three stages that work exactly like everyone else's (size, stats, `stage`, crystals, caps, the Act growth curve), presented as **Mark I, Mark II and Mark III** upgrades rather than evolutions. See "Marks" below.
8. **Water (settled).** He swims (`water:'swim'`), propelling himself through the water on his thrusters. See "Water" below.
9. **Ratings, colour and ending title.** Ending title: ***Artificial Apex*** (settled). Ratings from the designer's read, "slow, good ranged damage, tough": proposed **Damage 3 / Speed 2 / Resistance 4 / Range 5** (total 14, like Belial, Myrmex and Sargathoth; Resistance 5 if "tough" should match Kaiban and Sargathoth). Colour: his accent on the roster card, the selection screen and HUD (each kaiju has one: Atomotitan's is `#f291ca`); gunmetal blue `#8ea4b8` (settled).
10. **Art.** A designer render first, keyed with `tools/key_render.py`, then strips in PixelLab with preview GIFs and approval before anything is registered, as for every kaiju. For the Tokyo boss, one boss-sized form is enough to start.

## Marks (settled)

- **Three stages, shown as upgrades.** Mechanically they're the same three stages every kaiju has: the same scale, stats, crystal growth, caps and soft floors. Only the presentation changes: he's refitted, not mutated.
- **Labels.** Where the game says stage, he says Mark: the HUD's `STAGE 0n` reads `MARK I` / `MARK II` / `MARK III`, and the stage-up action text (`EVOLUTION · STAGE n` in `src/game.ts`, where a crystal lifts the stage) reads `UPGRADE · MARK II`. Route every stage label through one helper (`stageLabel(kaiju, stage)` in `src/presentation.ts`) so nothing prints a bare stage number for him.
- **The stage-up effect.** Proposed: the usual crystal burst, plus sparks and a flash of welding light, so it reads as a refit. Draw-only.
- **Art.** Each Mark is its own form (`stages[n]`, like every kaiju), drawn as the same machine upgraded: more armour plate, bigger guns and pods, a larger reactor. Mark I could be visibly a prototype (exposed frame, fewer plates).

## Water (settled)

- **He swims.** Roster `water:'swim'` with the other swimmers (`SWIM.speeds` gets an entry; proposed on the fast side, near Atomotitan's .62, since he's driven by thrusters).
- **Barely an animation.** (Settled: the plank `swim` strip, see "Mark I art".) Proposed: the swim stand-in every swimmer already uses (the idle or walk strip sunk to the shoulders with a bob), plus a thruster wake drawn by the game behind him: a churn of white water and bubbles. No new strip needed.
- **The boots and water.** Open: can he fly up out of the water on the boots (a lift-off instead of a breach), and does fuel refill while he's swimming?

## Ammunition and the HUD (settled direction)

- **Three gauges.** He has three things to watch: the **missile payload** (4 pips: a counter), the **minigun ammo** (a bar) and the **boot fuel** (a bar). All three start full every block. Fuel recharges whenever he isn't flying; missiles and minigun ammo only come back from munitions depots.
- **UI (new).** The HUD's kaiju panel (top left: name, `MARK II`, health and the Ultimate meter) gets a weapons row for him only: the 4 missile pips, then the ammo bar, then the fuel bar, each with a small icon. Proposed: the bars blink when low, the fuel bar shows only while it isn't full, and an empty weapon greys out. The missile pips also show on his shoulder pod on the sprite, as Atomotitan's plates do.
- **Lock reticle.** The lock adds a world-space reticle on the target, filling as the lock completes, plus a small arrow at the screen edge if A/D steps to a target that has scrolled off.
- **Open:** how big the ammo bar is (how many bursts in a full belt); whether low ammo also shows on the sprite (the arm guns' belts).

## Rearming: munitions depots (settled direction; details open)

Rearming off kills was dropped: once the lock could target enemies, a locked missile on a tank paid for itself, so against heavy hardware the missiles never ran out. Instead the maps get **munitions depots**.

- **The rule:** when MechaKaiban destroys a munitions depot, he **reloads 50% of both weapons** (config `MUNITIONS.reload` .5): 2 missiles and half the minigun belt, each capped at full with no new animation: the depot bursts, a crystal-magenta spark flies to his pod, the pips light, and the action text reads `REARMED`. Kills never reload him.
- **For everyone else** a depot is a hazard: break it and it cooks off, a chain of explosions for a few seconds that hits troops, vehicles and buildings nearby (and the kaiju, if it's standing in it) and sets fires. That makes depots worth having on every map whether or not MechaKaiban is ever played there.
- **Game-wide.** Depots go on every map for every kaiju. Like swimming, that's a deliberate break from the opt-in rule: every city's data hash changes, so it needs its own card with a placement pass, re-pins and a full QA replay.
- **Tied to the stronghold rework.** The user wants to rework military strongholds anyway, and depots belong to that work (where the military keeps its ammunition). So depots ship with the stronghold rework, or as their own card ahead of it. Until then MechaKaiban (boss and Free Play rival only for now) has no player payload to refill, so nothing is blocked.
- **What exists.** The city-systems kit already has fuel depots (`'F'`, role `depot`: a blast that sets the buildings around it alight) and armories (`'K'`, role `armory`: destroying one cuts off reinforcements from its side for `armorySeconds`). A munitions depot is a new role beside them (a building key and role `munitions`, config `MUNITIONS`): a low bunker or a fenced yard of crates, drawn by the game.
- **How many: medium-rare, scaled by the military.** A depot is a find, not furniture, and the more military a level brings, the more depots it has. Proposed, by the level's `tier` (config `MUNITIONS.perTier`): tier 1, none or one; tier 2, one; tier 3, one or two; tier 4, two; tier 5 (boss arenas and the hard secrets), set per level. A stronghold adds one inside the garrison. Placement is fixed per level, not random, like everything else in the game.
- **Open:** whether an armory also counts as a depot; whether the depot is a building, a prop in the street, or both.
- **Tests:** a destroyed depot reloads MechaKaiban (never above 4); a kill never does; for any other kaiju it cooks off; placement keeps depots out of start plazas.

## As the Tokyo boss

The boss kit is this kit turned on the kaiju (`docs/TYO_REWORK.md` level 9):

- **Up close:** the punch combo and the Thruster Stampede: he sets his feet, the thrusters roar up (the telegraph), and he shoulder-checks a short way forward. Getting out of that short lane, or hitting him while he builds thrust, is the answer.
- **Mid range:** minigun bursts that chew through the kaiju's cover over time.
- **Missile locks:** a visible reticle settles on the kaiju (the telegraph), then the missile comes. The boss has the same 4-missile payload, reloaded at each break. Atomotitan's Fission Beam can shoot a missile down.
- **Rocket boots:** he takes off to reposition and fire from the air, the way Myrmex holds a post, until his fuel runs out and he has to land. Landed with an empty tank is the opening.
- **The chest cannon:** fired at each break. Atomotitan's Fission Beam can meet it head-on and lock it in a button-mash beam struggle: win and the cannon blows back into MechaKaiban, lose and it hits Atomotitan for a large share of his health. See `BEAMLOCK` under level 9 in `docs/TYO_REWORK.md`.

## Mark I art (started)

- **Workflow rule (designer):** as for every kaiju, preview GIFs of every strip and approval *before* anything is registered in
  `SPRITES` or rigged into the game.
- **Look:** the prototype. A riveted lilac-steel war machine in Kaiban's gorilla build: hunched, huge segmented forearms and fists
  hanging low, olive-drab military plating with a white star on the shoulder and `MK-1` stencilled on the chest, a boar-like snout
  with white tusks, a red eye and open jaws, a row of back fins striped red, and the purple reactor hex in the middle of the chest
  (the cannon's source). No guns or missile pod showing at rest: they come out of the forearms and shoulders when used.
- **Base:** the designer's render (`tools/mechakaiban-s1-render.png`, with alpha) keyed with `tools/key_render.py`, no flags
  (grid 8.060 x 7.965). A 130x181 sprite at x=63, feet on row 191 of a 256x192 frame (`public/assets/mechakaiban-s1.png`),
  ratio 0.718 against the art's 0.727: `MK1_NATIVE={scale:130/256,anchor:63+128*130/256}` once strips land. He's tall and fills
  most of the frame's height, so PixelLab strips have little headroom: jumps, the boots and the overhead smash may need a taller
  frame or a smaller resample (`--width`). The `MK-1` stencil is only a few pixels at native size and reads `MK-L`: touch it up by
  hand if it matters.
- **Form:** `SPRITES.MechaKaiban` in `src/presentation.ts`, `MK1_NATIVE` (light combo and guns `MK1_LEFT`, heavy and missiles `MK1_MID`), 60 units wide (about 84 tall, level with Kaiban's Stage 1).
  Marks II and III show Mark I until they're drawn. As Tokyo's boss he's drawn at `MK_BOSS_SCALE` 2.4 (`src/game.ts`), about 200 tall,
  level with the Stage 3 Atomotitan he fights (the old 1.6 sized the placeholder): `docs/screenshots/mechakaiban-s1-tyo-boss.png`.
- **Idle (approved, in the game):** the first PixelLab roll (seed 0) breathed and flexed like an animal; the designer's note: he's a
  machine. A rigged idle and two combos followed (`drafts/mechakaiban-s1/`), and the designer picked combo A: a PixelLab re-roll
  prompted as a rigid robot (seed 1, 8 frames) looped twice, with lights added by `tools/mechakaiban_s1_idle_rig.py --motion`: the red
  fin stripes flare in turn from tail to head like status lights, the reactor pulses, the eye flickers once. 16 frames at 8 fps,
  `public/assets/mechakaiban-s1-idle.png`.
- **Walk (approved, in the game):** a 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--frames 24 --last` the base so it loops).
  `public/assets/mechakaiban-s1-walk.png`.
- **Light combo (approved, in the game):** PixelLab, 8 frames each from the base shifted to x=20 (`MK1_LEFT`, 106 px in front),
  `--last` the shifted base so each ends in stance, at the shared combo timing (24 / 21 / 20 fps; light hits land on the press, so
  the strips are cosmetic). Light 1 a straight piston jab (seed 3), light 2 an overhand with the rear fist (seed 3; it ends with the
  arm out and pops to idle), light 3 both fists overhead and slammed down in front (seed 0); thruster flames fire on each impact, as
  the kit asks. `public/assets/mechakaiban-s1-light{1,2,3}.png`, in game: `docs/screenshots/mechakaiban-s1-light-combo.png`. "Hammer
  punch" in a prompt makes PixelLab draw a sledgehammer: say bare fists, no weapons. Alternates in `drafts/mechakaiban-s1/`.
- **Thruster Stampede (approved, in the game):** a lowered-shoulder football tackle. Text prompts never got a shoulder ram (he
  leaned in or shoved), so it's skeleton-posed: `tools/mechakaiban_s1_heavy_poses.py` scripts the joints over the /estimate-skeleton
  of the base at x=40 (`tools/mechakaiban-s1-skeleton.json`, padded to 256x256) and `tools/pixellab_skeleton.py` draws them (seed 0).
  The designer's first look was too low with the head tucked; the approved pass has every lean at 0.6x (peak 34 degrees), the head up
  and the lead forearm driving out ahead. One 13-frame generation is cut into `heavyRear` (5 at 20 fps: he sinks into the charging
  stance) and `heavySlam` (8 at 16: drives forward forearm-first, then straightens); `heavyHold` is a 4-frame PixelLab loop from the
  stance (seed 1: the back thrusters build). `MK1_MID={scale:130/256,anchor:40+128*130/256}`. The slide forward is the game's (`mkCheck`):
  about 170 px at full thrust, in game: `docs/screenshots/mechakaiban-s1-thruster-stampede.png`.
- **Twin miniguns (approved, in the game):** Mark I has no visible guns, so a rotary barrel slides out of each forearm (designer: both
  arms fire). Both arms come up level, one above the other, six frames of both guns firing, then the barrels retract as the arms drop
  (PixelLab seed 0 plus a lowering ending, seed 1; 11 frames at 20 fps, `rangedStand` on `MK1_LEFT`). A burst on the ground plays it
  (`mkRelease`, draw only: he can still walk); in the air there's no strip yet. While it plays `mkGun` starts each round at a drawn
  muzzle, alternating upper (the strip's `mouth`, 194,77) and lower (`MK_GUN2`, 180,112):
  `docs/screenshots/mechakaiban-s1-minigun.png`. Later Marks can bolt the guns on for good.
- **Missile lock (approved, in the game):** no pod showing on Mark I, so naval box launchers open on both shoulders (designer: "naval
  style missile batteries on each shoulder"; a first try with one big pod was too large, `drafts/mechakaiban-s1/missile-v1/`). The
  designer picked I and J of `missile-v2/`: one rise (PixelLab prompt 2, seed 1) and two salvos off its last frame (seeds 0 and 1).
  `missileRise` (4 frames at 16 fps, holds its last frame) plays while L is held past the tap with missiles in the pod; on the launch
  `missileFire` / `missileFire2` alternate (11 and 10 frames at 16: the salvo, then the rise backwards as the boxes fold away), all
  on `MK1_MID`, grounded only, draw only. The game's missile starts at the front battery's cells (`MK_CELLS` 152,40 in
  `src/game.ts`, through `mkPod`). The salvos' own drawn missiles are erased (designer: no conflicting missiles on screen), so only
  the flash and smoke stay at the batteries (`tools/mechakaiban_strip_missiles.py`, then `tools/mechakaiban_clean_trails.py`):
  `docs/screenshots/mechakaiban-s1-missile-lock.png`. The pod pips are still HUD-only.
- **Rocket boots (approved, in the game):** the designer picked K of `drafts/mechakaiban-s1/boots-v1/`. Jets light in both soles, his
  legs straighten and his arms swing out for balance (`bootsIgnite`, 4 frames at 16 fps), then a 4-frame hover loop with the flames
  flickering (`bootsFly`, 12 fps; PixelLab closed loop off the ignite's last frame). Played while `mkFlying` (`mkFlyT` counts the
  burn), on `MK1_NATIVE`. The frames are 256x256 so the jets hang below his soles: the strips carry `feet:196` (a new `Strip`
  field: the frame row the feet stand on; drawSprite, holdPoint, framePoint and artHeight use it in place of the bottom row). The
  game's foot sparks (`mkThrusterFx`) still fire under them: `docs/screenshots/mechakaiban-s1-boots.png`.
- **Chest Beam Cannon (approved, in the game):** the designer picked P of `drafts/mechakaiban-s1/cannon-v1/`. The chest plates open
  and the core charges crystal magenta while he plants wide (`cannonCharge`, 8 frames at 12 fps: the 0.7 s `MECHA.cannonCharge`),
  a white starburst as the beam fires (`cannonBlast`, 3 at 14), the core pulsing while it runs (`cannonFire`, a 4-frame loop at 10),
  and the plates closing over the Ultimate's last quarter second (`cannonClose`: the charge backwards). All on `MK1_NATIVE`; the
  core keeps PixelLab's pink-magenta on purpose (it's the beam's colour). The beam is level with the drawn reactor (`cannonFire`'s
  `mouth`, 147,99) and its damage starts there; with the art it's drawn from his front edge, with no glow ball or end cap over the
  chest, and a thin bright core joins the reactor to it: `docs/screenshots/mechakaiban-s1-cannon.png`.
- **Jump and fall (approved, in the game):** the designer picked U of `drafts/mechakaiban-s1/jump-v1/`. He kicks off, the legs trail
  and tuck and the arms come forward and out (`jumpRise`, 8 frames at 24 fps), a fall loop with the arms swaying (`jumpAir`, 4 at 8),
  and the touchdown settling into his stance (`jumpLand`, 5 at 20). All on `MK1_NATIVE`. `jumpAir` is also what he falls in when the
  boots cut out: `docs/screenshots/mechakaiban-s1-jump.png`.
- **Run (approved, in the game):** the designer picked "Run 1" of `drafts/mechakaiban-s1/run-v1/` (a forward-leaning stomping
  sprint, fists pumping) over the knuckle-gallops (v1 stuttered; the looping v2 cycles in `run-v2/` changed his body too much).
  PixelLab 16 frames from the base, closed on it; the source repeats on an 8-frame stride (frames 5 and 13 match), so `run` is its
  frames 1-12 with `loop:[4,11]`: four lean-in frames once, then one stride on repeat, 20 fps on `MK1_NATIVE`. Shift + A/D; the
  double-tap dash falls back to it too: `docs/screenshots/mechakaiban-s1-run.png`.
- **Rocket dive (approved, in the game):** the designer picked "Dive 2" of `drafts/mechakaiban-s1/dive-v1/` (the upside-down missile
  dives, 3-4, were funny but awkward on the landing). He tips into a steep dive-bomb, fists leading, the boots blasting flames up and
  back (`dive`, 4 frames at 24, held on its last), then slams fists-first into the street in a burst of dust, crunches down and
  pushes back up (`slamLand`, 8 at 16). 256x256 frames with the feet on the bottom row (the headroom holds the flames), on
  `MK1_NATIVE`. The slam landing no longer borrows the tackle (`heavySlam`); the pound and throws still do:
  `docs/screenshots/mechakaiban-s1-dive.png`.
- **Boots-down pound (approved, in the game):** the designer picked "Pound 3" of `drafts/mechakaiban-s1/pound-v1/`. Flame under the
  boots hops him up and holds him with both fists clasped overhead, then he crashes down fists-first into a rolling dust cloud and
  straightens up (`pound`, 11 frames at 16, `impact:6`: the frame the fists meet the street, so the shockwave goes off 0.375 s in).
  256x256 frames with the feet on the bottom row, on `MK1_NATIVE`. The pound no longer borrows the tackle; only the throw still does:
  `docs/screenshots/mechakaiban-s1-pound.png`.
- **Grab, carry and throw (approved, in the game):** the designer picked set 1 of `drafts/mechakaiban-s1/carry-v1/`. He stoops,
  grips low in front, and presses the load up over his head in both fists (`grab`, 8 at 22), holds it with a slight strain (`carry`,
  4 at 6), stomps along with the arms locked up (`carryWalk`, 8 at 10), and hurls it forward overhead, settling back into his hunch
  (`throw`, 8 at 18). 256x256 frames with the feet on the bottom row, on `MK1_NATIVE`. `hold` (the load's bottom-centre) sits low in
  front of his hands while he grips, then on top of his fists. Overhead he stands straighter and slimmer than his hunch: PixelLab
  can't raise the arms that high and keep it (its first tries turned him face-on). No move borrows the tackle any more:
  `docs/screenshots/mechakaiban-s1-carry.png`.
- **Crouch (approved, in the game):** the designer picked "Crouch 4" of `drafts/mechakaiban-s1/crouch-v1/`: he sinks into a squat
  behind his fists, keeping his hunch (`crouchDown`, 8 at 22), holds with the head scanning (`crouch`, a 4-frame loop at 6), and rises
  back (`crouchUp`: the crouch-down backwards). About 79% of his standing height, so the art stands a little above the crouched
  hitbox (38 of 69); the lower take-cover crouches (1-3, 61-69%) are in the drafts. With the strip he's no longer squashed to 60%:
  `docs/screenshots/mechakaiban-s1-crouch.png`.
- **Climb (approved, in the game):** designer: "what if he just jams his fists into the wall to pull himself up" (after v1/v2
  were "very gallop-y"; he "needs to go hand over hand"). Pick: seed 4 of `drafts/mechakaiban-s1/climb-v3/`. The `climb` loop
  (8 at 13) is rigged with `tools/mechakaiban_s1_climb_poses.py` (`fist.json`) and run through PixelLab skeleton-v3 from the base at
  x=40. The torso stays upright and still. Each fist punches in high, stays buried while he hauls up on it, rips out and punches
  in higher; one fist is always in the wall and the legs step up. `climbPunch` (8 at 24, impact 4) uses the same rig
  (`punch.json`, seed 5): he winds the free fist back and drives it in at chest height with rubble. `climbGrab` (5 at 20): he
  leaps and punches a fist in high. `climbMantle` (9 at 20): from clinging to his standing pose. All use `MK1_MID`. His wall face
  is frame x 183; anchor 183 - 24 x 130/60 = 131. The grab eases from 105 to 131 and the mantle back. PixelLab drew wall and
  ledge lines; `tools/mechakaiban_erase_wall.py` and `tools/mechakaiban_erase_lines.py` removed them.
  `docs/screenshots/mechakaiban-s1-climb.png`.
- **Swim (approved, in the game):** designer: "he of all characters do not need a 'swim'. arms to the sides, level like a plank
  body, thrusters from the feet, subtle bob for effect". Pick: Plank 1 of `drafts/mechakaiban-s1/swim-v1/`. `swim` is 7 frames at
  8 fps, `MK1_MID`, anchor 135. The skeleton is rigged in `tools/mechakaiban_s1_swim_poses.py` (`plank.json`): the standing pose
  turned level, arms flat at his sides, legs straight back, a +-2px bob and a slight pitch. PixelLab drew the boot flame. Whenever
  he floats in deep water, moving or not, the game plays `swim`; it's the first form with its own swim strip, and the others still
  sink their idle or walk to the shoulders. `feet: 262` puts the water surface on his back at frame row 148 (see the comment in
  `src/presentation.ts`). His attacks in the water (light combo, minigun, missiles) stand him upright; that's by design (designer: "Standing to attack in water is fine").
  `docs/screenshots/mechakaiban-s1-swim.png`.
- **Crouched minigun (approved, in the game):** designer: "the chunkier one with the big flashes" (A of
  `drafts/mechakaiban-s1/crouch-guns-v1/`). A Ranged tap while crouched now plays `rangedCrouch` (12 frames at 20 fps, `MK1_LEFT`)
  rather than standing him up into `rangedStand`. From the crouch hold, both arms come up and the gatlings slide out and fire,
  then fold away back into the crouch; he rises only about 10px to aim. The rounds alternate between the drawn muzzles: `mouth`
  (200,94) and `MK_CGUN2` (150,130) in `src/game.ts`. `docs/screenshots/mechakaiban-s1-crouch-guns.png`.
- **Reactor colour:** PixelLab drifts the chest reactor from the base's purple (~278°) to pink (~320°) on every generated frame.
  `tools/mechakaiban_reactor.py` finds the reactor blob per frame (nearest the base reactor, 144,95 standing or `--at 101,95` on
  the shifted attack base) and sets its hue back.
  `tools/snap_palette.py` doesn't help here: the base isn't palette-reduced (6408 colours) and snapping turned the reactor red.
