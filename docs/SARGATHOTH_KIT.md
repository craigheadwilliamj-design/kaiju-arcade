# Sargathoth — kit design

Status: **in progress.** Sections marked *Implemented* are in the game; the rest is still design. This doc exists so the moveset is settled
before animation starts. All numbers are provisional starting points in `src/config.ts` style; tune in play.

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

## Passive — Holdfast

Kelp anchors with a holdfast, so this is his stance.
- **Crouch strips (Stage 1, done):** `crouch-down` / `crouch` (loop) / `crouch-up` from `tools/sargathoth_s1_crouch.py`, about .6 of his height. Holdfast itself isn't implemented yet and can reuse them.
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

- **Climb strips (Stage 1, done):** `climb-grab` / `climb` (loop) / `climb-punch` / `climb-mantle` from `tools/sargathoth_s1_climb.py`: his walk rotated a quarter turn (belly to the wall), so the slime crawls up; grab tips him onto his side, mantle tips him back upright onto the roof. Climbing uses the shared climb rules at `SARG.climbSpeed` (.8) of normal speed, matching his walk.
- **Grab strips (Stage 1, done):** `grab` from `tools/sargathoth_s1_grab.py` (PixelLab art: a kelp tentacle lashes out of the crown, coils round the prop, hauls it onto the top of the mound and withdraws; `SARG.grabReach` doubles his grab reach to match); `carry` and `carry-walk` reuse his idle and walk with the prop riding on the crown (hold points). `throw` (`tools/sargathoth_s1_throw.py`, PixelLab art) starts mid-whip, since the prop leaves on the key press: a tentacle snaps forward and up off the crown and recoils. Props leave `SARG.throwSpeed` (1.25) times as fast as the generic throw.

## Moves

### Light — Frond Lash
1. Swipe, normal reach.
2. Frond backhand, ×1.2 reach.
3. Kelp-blade whip, ×1.6 reach. It wraps small units and **pulls them in** instead of knocking them back.

**Crouch light (pound):** a holdfast stomp that **places one Kelp Snare** just in front of him.

### Heavy — Undertow
**Implemented so far (Stage 1):** a breaking-wave strip set (`tools/sargathoth_s1_heavy.py`); the hit lands on the slam's crash frame, reaches `SARG.undertowReach` x the normal heavy reach and rolls a surge wave ahead (`SARG.surge*`); charging is super armor (`chargeArmor` in `src/combat.ts`). The snare throw is implemented (see Kelp Snares).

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
  - **Art:** `lineStart` (6 frames), `lineHold` (4, loop), `lineReel` (8) from PixelLab (`tools/sargathoth_s1_line.py`, prompts in its header); the strand's far end is drawn in game (`drawLine`). Crouched/Holdfast reuses the standing strips for now.
  - Tests: `tests/sargathoth-line.test.ts`; `kaijuDebug.line` shows the phase.

### Ranged (airborne / clinging) — Bladder Bomb
Replaces the shared single shot, as Mogurodon keeps his quill. He lobs a gas bladder that pops into a cloud of toxic bloom.
The cloud hits aircraft and slows their wind-up while they're in it. This is his anti-air. Strip: `bladder-throw`.
- **Implemented (Stage 1):** `launchBladder` / `popBladder` / `tickBladders` / `drawBladders` in `src/game.ts`; numbers in `SARG` (`bladderSpeed` 480, `bladderCloud` 60, `bladderCloudSeconds` 2.5, `bladderDamage` 4, `bladderTick` .3, `bladderSlow` .5, plus `bladderCooldown` .6, `bladderAngle` 25 / `bladderLobAngle` 55 (W held), `bladderGravity` 260, `bladderLife` 1.8).
  - L while airborne or clinging plays `bladderThrow` and lobs the bladder on its impact frame (frame 4) instead of the shared shot. On the ground L is still the Kelp Line. It flies a gravity arc (W lobs it steeper, up toward aircraft) and pops on the first troop, aircraft, rival, building or the street.
  - The pop leaves a bloom cloud of `bladderCloud` x √stage scale radius for `bladderCloudSeconds`. Everything inside (aircraft too) takes `bladderDamage` every `bladderTick`, and its wind-up runs at `bladderSlow` x speed while it breathes the gas (`Unit.gas`, refreshed each frame inside). The ticks don't cancel the wind-up, unlike a direct hit: the cloud slows it, it doesn't interrupt it.
  - **Art:** `bladderThrow` (8 frames, impact 4) from PixelLab (`tools/sargathoth_s1_bladder.py`, prompt in its header): a taut bladder swells on the crown, a tentacle flicks it away. The bladder is erased from the impact frame on; the lobbed bladder and the bloom are drawn in game (procedural). Clinging reuses the same strip: the climb layout (256x256, rotated) has no matching strip yet, so on a wall he plays the upright throw. Crouched / Holdfast also reuses it.
  - Tests: `tests/sargathoth-bladder.test.ts`; `kaijuDebug.bladders` / `blooms` / `gassed`.

### Dive — Anchor Drop
A ship's anchor on a chain, tangled in his kelp. Mid-air he swings it under himself and lands on it: a clank of chain, a
wet slap. Ground units within the landing radius (scaled by drop power, like the other dives) are Tangled, and the chain
lays `anchorSnares` Kelp Snares to either side. Off a big drop, buildings touching the landing are Tangled. Uses the
shared `dive` / `slam-land` strips.

**Implemented (Anchor Drop card):**
- **Gameplay (`anchorDrop()` in `src/game.ts`, called from `slamLand()` like Myrmex's Sting Dive / Tlézcatl's Magma Dive):** the normal dive damage and shockwave still happen. On top, every ground troop (no air, no naval), driving car and the rival inside the dive's landing zone (radius `MOVE.diveRadius` x scale, already grown by drop power) is `tangle()`d; a unit the slam killed is not. On the street the chain lays `SARG.anchorSnares` (2) Kelp Snares to either side, `anchorSnareSpacing` x scale apart (`placeSnare`, so the snare cap applies). A drop with power >= `SARG.anchorBigPower` (1.5, about a 150px fall) also Tangles every building the slam struck. The action banner reads ANCHOR DROP.
- **Art:** `dive` (4 frames) and `slamLand` (8) registered on the Sargathoth entry in `src/presentation.ts` (SG1_LEFT, 256x192). PixelLab PixMiniMax clips assembled by `tools/sargathoth_s1_dive.py` (prompts in its header): the mound lifts and tentacles swing a rusty anchor on its chain under him; slam-land drops him onto it, squashes and sinks the anchor into the kelp. No extra procedural drawing yet.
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

**Implemented (Verdant Eruption card):**
- **Code (`src/game.ts`: `startVerdant` / `tickVerdant` / `verdantReach` / `verdantUndertow` / `drawVerdant`, state in `verdant`; numbers in `SARG`):** `useUltimate()` starts it and fixes the Ultimate's length: `vErupCharge` + the roar strip's time to its impact frame + `vErupRange / vErupSpeed` (the sweep) + the settle strip (about 3.2 s; he is invulnerable throughout like the other Ultimates). Range and speed both scale by √stage scale, so the sweep always takes the same time. Generic Ultimate pulses are off for him. Everything is Ultimate damage (`hit(..., true)`, `hitUnit(..., 'ultimate')`, `strikeRival(..., true)`), and `drainMilitary()` skips the interrupt-a-wind-up meter bonus for his Ultimate hits so nothing refills the meter.
- **1 Charge:** Holdfast is on for the whole Ultimate (`holdfast.on`, no crouch needed). Nine drains `vErupDrain` apart gush green water (particles) and their manhole covers hop; the flood band grows out to 30 % of the range (`floodAt()`).
- **2 Eruption (`ultRoar` impact frame, 3):** a bang at the strip's `mouth`, then the front moves out both ways at `vErupSpeed`. Each unit (aircraft too), loose vehicle (driving or parked, not lamps/held), the rival and building it passes is hit once: units and the rival take `vErupDamage`, then are `tangle()`d for the rest of the Ultimate plus `tangleSeconds` and hoisted `vErupHoist` px over `vErupHoistTime` (aircraft and boats are pinned where they are; the rival is lifted half as far); vehicles are Tangled and hoisted but take no HP damage (they have none). Buildings are Tangled and take `vErupBuildingDamage`; one left at or below `vErupWeak` of its HP drains the rest over `vErupCrumble` s in 0.15 s steps. Stipes (procedural: a swaying stalk to the top of the view, fronds, gas bladders) spring up every ~`vErupStipe` px behind the front.
- **Debris:** `vErupDebris` pieces, half per side, each appearing above the view when the front reaches its x and falling; on landing each hits ground troops, the rival and buildings within `vErupDebrisRadius` + 0.4 x its width for `vErupDebrisDamage`. Stage sets the kit: S1 crates and buoys, S2 adds barrels and dinghies, S3 containers, a trawler hull and crates (bigger pieces, so a bigger blast).
- **3 Undertow (`ultSettle`):** when the settle strip starts, every troop, vehicle and the rival that is still Tangled within `vErupRange` x 1.05 (this includes ones Tangled earlier by the Kelp Line, snares or Anchor Drop) is dragged in over the strip's length to a pile at his feet, each on the side it came from and back on the street. The stipes bend in and shrink away as the pile arrives, and pale streaks of water run toward him. When the Ultimate ends the pile is still Tangled for a fresh `tangleSeconds`, ready to grab or lash.
- **4 Aftermath:** the flood (`vErupFloodDepth` px, a translucent band over the street `x +- range`) stays `vErupFloodSeconds`, fading over the last second; `vErupSnares` snares are laid alternately either side at about 30 % and 90 % of the range, with jitter (the snare cap still applies). Holdfast regen counts `floodAt()` as water, so anchoring in it heals him. `vErupUltRegen` (.5) scales that regen while the Ultimate itself is running.
- **Art:** `ultCharge` (16 frames, 18 fps), `ultRoar` (8, 16 fps, `impact` 3, `mouth` [105,111]) and `ultSettle` (8, 14 fps) are PixelLab PixMiniMax clips chained into each other (`tools/sargathoth_s1_ult.py`, prompts in its header), SG1_LEFT, re-centred on the base (PixelLab drifts the swelling mound sideways). The charge swells the mound to nearly twice its base width, and the tallest roar frames touch the cell's top edge (PixelLab clips the fronds there). The forest, flood, drains, debris and the Tangle wraps are procedural for now.
- **Not done:** no audio (no audio system in the repo); Stage 2 and 3 strips (Stage 1 art only so far); the forest's wraps and stipes are placeholders for final effect sprites.
- Tests: `tests/sargathoth-ultimate.test.ts`; `kaijuDebug.verdant` shows the phase, front, tied targets, debris and flood.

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
// plus the implementation's extras: vErupHoist:110,vErupHoistTime:.35,vErupWeak:.5,vErupDebrisRadius:34,vErupFloodDepth:14,vErupUltRegen:.5,vErupStipe:64,vErupDrain:130,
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
stipes, debris pieces (per-stage set), floodwater and draining drains (procedural, done in `drawVerdant`).

## Open questions

1. **Run:** does he run at all, or only lumber? Option: slow on land, faster in water.
2. **Body:** mostly kelp (big fronds and bladders that animate on the body), or a slimy mass that sheds kelp (body
   simpler, more done with effects)? This sets how much of the animation load is body versus effects.
3. **Abyssal Overgrowth:** phase triggers and how fast the bloom spreads.
