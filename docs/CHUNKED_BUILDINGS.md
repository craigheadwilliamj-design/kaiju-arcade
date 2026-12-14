# Chunked buildings (destruction rework)

**Status: design agreed, no cards started.** The work cards are at the end of this file.

Buildings stop being HP bars that end in one of two canned deaths, and become grids of cells held up by gravity. Where you hit a building decides how it comes apart. Prompted by Atomotitan: blasting a tower with the Fission Beam and watching it topple over like Kaiban punched it reads wrong. The beam should take the top off.

## Why

Today (`damageBuilding` in `src/rules.ts`, `hit()` / `landTopple()` in `src/game.ts`, `FEEL` in `src/config.ts`):

- Every attack drains one HP pool. Holes are decals on an intact rectangle, so a building that has taken nine punches still reads as whole.
- At 0 HP a building under `toppleMinHeight` (200px) squashes, and one at or over it creaks, then topples as a rigid rotation about its base corner. The only thing the blow chooses is which way it falls (`tiltDir`).
- Real structure exists only as one-offs: floor shearing and pancaking (`FLOORS`, `tryShear`, `wearFloor`), the Tokyo setback collapse, Mexico City sinkholes, the yard and lean, the Paris gallery cave-ins. Each was hand-built for its level, and none of them share a base system.

That works for Kaiban and fails for every attack that isn't a punch: the Fission Beam, MechaKaiban's Chest Beam Cannon, Tlézcatl's flame and Belial's acid all end in the same topple.

## Fixed decisions

- **A grid, not a stack of floors.** Rows are floors and columns split each floor side to side. Columns are what make one-sided damage, angled cuts and "lose one side, tip that way" possible.
- **Gravity decides how buildings fall, not HP.** A building comes down because it lost its support, not because a number hit zero. A tall tower no longer topples because its HP ran out.
- **Kaiban rarely knocks a whole building over.** Punching mid-height chips cells off. To bring a building down he has to work the base. Taking out the bottom two floors drops everything above.
- **A dropped section that survives the landing stays standing.** It's shorter, crooked and cracked, still worth points, and there to finish off. A fall does not automatically turn the building to rubble.
- **The Fission Beam cuts.** It burns the cells along its line, and how deep it cuts depends on charge. A full cut frees the top.
- **Deterministic, no physics engine.** Free chunks are rigid, rotate only about a support edge, and break along their own cell lines. Same input, same collapse, like fire.
- **Opt-in rollout.** A `BlockDef` flag `chunked:true`. Combat Drills first, then the cities one at a time. The old model stays in place until every level is switched, and then it's removed.
- **Landmarks come later.** Their authored silhouettes (`parts`, `shape`) keep the current model until their own card.

## The cell model

Every non-tiny, non-role building gets a grid (`tiny` buildings, newsstands and utility `role` buildings keep the current model, since they're a single cell anyway).

- **Rows** are the existing floors: `FLOORS.floorHeight` (40 × `CITY_SCALE`), the same count as today's `floorStack` in `src/rules.ts`.
- **Columns:** `cols = clamp(round(w / CHUNK.colWidth), 1, CHUNK.maxCols)`. `colWidth` defaults to the floor height, so cells come out roughly square, and `maxCols` is 4. A slim tower is 1 to 2 columns, and a wide block is 3 to 4.
- **Each cell** holds `hp`, its current integrity, and `max`. A cell is intact while `hp > 0`. A building's `hpNow` becomes a value derived from its cells (the sum of what's left) and is no longer a pool that attacks subtract from.
- **Cell integrity** is `b.hp / cellCount × CHUNK.integrity`. This replaces `FLOORS.integrity`, so removing every cell costs about what the old HP pool did, scaled by the knob.
- **Storage:** a flat `Float32Array` (`rows × cols`, bottom row first) on the building, plus `rows`, `cols`, `cw` and `ch`. It's pure data in `src/rules.ts`, the same as `floors[]` today, and it can be tested without the game running.

### The silhouette comes from the cells

`src/hitbox.ts` already treats every building as a list of rectangular parts (landmarks author several), and collision, climbing (`topAt`, `roofUnder`), hits and raycasts all go through them. A chunked building rebuilds its `parts` from its intact cells whenever a cell is destroyed: each column becomes one part per vertical run of intact cells, and adjacent columns with the same run merge into one part. Then `resetParts(b)` is called.

The result: climbing a notched tower, standing in a bite taken out of the roof, and a beam hitting the stump instead of the empty air above it all work with no changes to the hitbox code. A building with every cell intact rebuilds to exactly one full-footprint part, so it behaves exactly like today.

## Damage: where the hit lands

`hit()` gains a cell route for chunked buildings. Each attack type has a damage shape:

| Source | Cells it damages |
|---|---|
| Punch / kick / melee | The cell at `at`, full damage, plus `CHUNK.splash` × damage to its four neighbours. |
| Heavy, charge and shoulder hits | As above, with splash reaching two cells deep along `dir`, so the hit punches inward. |
| Slam / stomp / pound | The bottom `CHUNK.slamRows` rows in reach, falling off with distance. |
| Thrown vehicle / chunk | The cell hit, with splash scaled by mass. |
| Ranged shot | The cell hit, no splash. |
| Fission Beam / beams | Every cell along the line, per tick (see Atomotitan below). |
| Flame jet / acid | Surface cells only, the ones on the face exposed to the attack. |
| Fire (burning) | A random intact cell in the top half each tick. Burning buildings eat in from the roof. |
| Blasts (depot, bombs) | Every cell within radius, falling off with distance. |
| Ultimate waves | Every cell in the wave's box. |

A building without `at` (a few sustained sources) uses the cell nearest the attacker's centre at the attacker's height.

All existing multipliers still apply per hit before the damage is split across cells: `vuln()` (corrosion, tangle), Tokyo's quake-proofing (`quakeKeep` under `quakeBreak`), martial law `reinforce`, and `damageMultiplier`.

A destroyed cell is gone. Its surviving neighbours get a broken edge (see Look), and it gets rid of whatever holes were inside it.

## Gravity

After any hit that destroys a cell, the building is marked dirty. Once per frame each dirty building is solved:

### 1. Support (flood fill)

Flood fill from the bottom row: a bottom-row cell is anchored if it has ground under it (the street, rubble, or a surviving stump). Then any intact cell sharing an edge with an anchored cell is anchored too (four directions, so a cell can hang off its neighbour). Every intact cell that isn't anchored belongs to a **free cluster**. Clusters are split by connectivity, so one cut can free two separate pieces.

### 2. Free clusters drop

Each free cluster becomes a **chunk** (below) with the blow's lateral velocity (`dir` × `CHUNK.freeShove`, or `cutShove` for beams) and falls under gravity. It's still drawn on the building's grid, so it looks like the same building sliding down.

### 3. Landing: crush down, keep what survives

When a falling chunk hits something solid (its own stump, the street, a neighbour's roof, a rubble mound):

- **Impact energy** is `E = cells × fallDistance × CHUNK.impactK`.
- The energy eats rows, alternating between the chunk's bottom row and the top row of what it landed on. Each row costs `CHUNK.rowCost` × its cell count, until the energy runs out. That's the pancake: a short drop loses a floor or two, and a long drop grinds down through the stump.
- **What survives re-anchors.** If the chunk landed on its own stump or the street within its own footprint and still has cells left, it merges back into the building's grid: a shorter, crooked building with cracks along the crush line (it's offset by however far it slid). It stays a building, worth points, climbable, and there to finish off.
- **Off its footprint** (it slid off, or landed on a neighbour) it breaks along cell lines: each cell that survives the crush becomes rubble and debris. It deals crush damage to whatever it landed on and goes through `heavyLanding()`, so bridge spans, subways, catacombs and sinkholes react the same as they do to thrown chunks today.

### 4. Tipping (centre of mass vs support)

For every row of a building that's still anchored, compare the centre of mass of everything above that row with the **support span** under it: the x range of the intact cells in that row that carry the load.

- **Centre of mass inside the span:** it holds. It may lean visually (`CHUNK.leanPerOffset`), creak and shed debris.
- **Centre of mass past an edge of the span:** everything above the row **hinges on that edge** and topples toward the missing side, as a rigid rotation (the topple code generalized from "the whole building around its base corner" to "the cluster above row r, around the support edge at row r"). The hinge cells crush as it turns. When it lands it's a falling chunk (step 3), off its footprint, so it breaks up and crushes what's under it with the same span logic as `landTopple`, including chains and Hong Kong's `dominoFalloff` / `dominoChain`.

This is how Kaiban knocks a tower over now: punch out one side of the base, and the tower falls that way.

### 5. Stress (damage builds up)

Thin supports under heavy load fail slowly on their own:

- For each row, `load = cells above in the same cluster` and `support = intact cells in that row`.
- If `load / support > CHUNK.stressRatio`, the supporting cells take `CHUNK.stressDamage × (load/support − stressRatio)` per second. The building creaks (the existing `creak` shudder and dust) while that happens.
- So Kaiban can chew a heavy tower's base down to a couple of cells and walk off, and it pancakes a second later. A light building can survive with big bites out of it.

Stress damage is credited to whoever last hit the building (the same as fire), so the points still count.

## Chunks

A free cluster is a **chunk**: a cell mask cut from a building, with its own position, velocity, angle and angular velocity, drawn with the parent's facade.

- It uses the existing flying-chunk machinery (`liftedBuilding` + `launch` in `src/vehicles.ts`, the `v.chunk` precedent from `tryShear` for shaped tops), extended with a cell mask so its outline is the cells it carries.
- Mass = cell count. Crush damage on landing = `mass × fall speed × CHUNK.crushK`, applied to buildings (through their cells), ground units, cars, the rival and the kaiju.
- **Grabbing:** a chunk lying in the street, or one still falling below `liftHeightStage3` worth of cells, can be grabbed and thrown like a lifted building at Stage 3. Open question below.
- Chunks have their own cap (`CHUNK.cap`). Past the cap, the oldest chunk breaks up at once.

## Atomotitan: the Fission Beam cuts

`fireBeam()` in `src/game.ts` today stops the line at the first building and damages it with `hit()`. Chunked:

- **Every tick, the beam damages every cell its line passes through** (circle radius `r` against cells, the same test it uses on parts now).
- **It goes through the cells it destroys.** When a cell breaks the line keeps going, out to `CHUNK.beamCut[charge]` cells deep per building (a tap cuts about one cell, a full charge cuts the whole width). Past that it stops as it does today. A full-charge beam held level slices the top off a tower. Sweeping it slices the tops off a row of towers.
- **Cut shove:** a cluster the beam freed gets `CHUNK.cutShove` along the beam's direction, so the top slides off the stump and falls rather than settling back onto it. A level cut slides it straight off. An angled sweep leaves a stepped stump top, and the top slides down it.
- **Undercutting:** a beam aimed low cuts the bottom rows, and everything above drops (step 3). Aimed low and swept across, it gives a controlled demolition.
- The Skytree mast's `through` mode (TYO card 7) stays as it is. It already goes through buildings.
- **Atom Rave:** seven beams raking in every direction carve the block to pieces. That's the point of an Ultimate.
- **The Atomotitan boss's beam** (`ATOMOTITAN_BOSS.beamBuilding`) uses the same cut at its own depth, so his rival fight cuts the skyline too.
- **MechaKaiban's Chest Beam Cannon** pierces every building already. Chunked, it cuts a level line through everything at its height.

## Scoring, quota, and the destroyed latch

- **Points per cell:** destroying a cell pays `value × 10 / cellCount`. A building brought all the way down pays what it does today in total. Chunks that break up on landing pay for every cell they lose.
- **Quota (`destruction()`):** destroyed cells add up to `value × destroyedCells / cellCount` per building, not `rewarded ? value : 0`. A dropped-and-survived building counts the cells it lost. `exitUnlocked`, `perfectBonus` and the city response thresholds (`RESPONSE.thresholds`) all read `destruction()`, so they follow automatically.
- **Whole-building events** (`ultKill`, `dropShards`, `gainPlate`, `releaseOccupants`, "STRUCTURE COLLAPSED"): fire once when a building's last anchored cell goes, or when it drops below `CHUNK.downFrac` (25%) of its cells still standing on its footprint. That's the new `rewarded` latch.
- **Friendly fire and the rival:** the same rules as today, per cell.

## Look

`drawBuilding()` (`src/game.ts` ~5152) draws the facade clipped to the intact-cell mask:

- **Damage stages per cell:** above 66% clean, above 33% cracked, below that broken windows and sagging, then gone.
- **Broken edges:** an intact cell next to a destroyed one gets a jagged edge, exposed slab ends and rebar on that side. Generated from a seed, so it doesn't flicker.
- **Holes:** the existing `holes` decals stay for hits that don't break a cell, and are dropped with the cell they sit in.
- **Lean:** a building holding over a thin support draws tilted toward its centre of mass, up to `CHUNK.leanMax`.
- **Dust:** every cell that breaks puts out a puff, and every landing raises a dust wall. It reuses `burst`, `spawnChunks` and `spawnSlabs`.
- **Rubble:** a cell that breaks on the footprint adds to a mound there (`moundAt` in `src/terrain.ts`), scaled from `RUBBLE.heightK`. A building ground down to its stump stands in its own rubble.

## What the one-offs become

| Today | Chunked |
|---|---|
| `tryShear` (a hard blow to a middle floor throws the top off) | Splash punches through a row, the support check frees the top, and the blow's shove sends it. The shear thresholds go away. |
| `wearFloor` pancake / `'top'` | A row loses its cells under stress or crush, and what's above drops onto it. |
| `canTopple` / `toppleMinHeight` / `landTopple` | Tipping (step 4). Any building can tip if it loses support on one side. Short buildings don't have the leverage. |
| Tokyo setback collapse (`A SETBACK COLLAPSES`) | A cluster above a cut setback row frees. Still authored, but it's just cells. |
| `caveIn`, catacombs, Paris gallery collapses | The ground under the bottom row is removed, those cells lose their anchor, and what's above drops into the pit. |
| `sinkBuildings`, Mexico City sinkholes, the yard | The same: the anchor drops by the sink depth. A building sunk on one side loses support on that side and tips. |
| Mexico City `lean` | The authored lean is a starting offset on the centre of mass. Sinking adds to it, and past the edge it tips. |
| Tokyo quake-proof towers | Unchanged per hit (`quakeKeep`), plus a higher `stressRatio`: they hold over thin supports longer. |
| Hong Kong dominoes | Unchanged: the `dominoFalloff` / `dominoChain` multipliers apply to chunk landings. |
| Stage 3 lifting (`liftable`) | Lifts the building's intact cells as one chunk. A building that's been notched can still be lifted while it's under the size limits. |

## What else is touched

Most of the risk is in code that reads `hpNow`, `topple`, `h` and `rewarded` directly (`src/game.ts` reads `hpNow` about 200 times and `.topple` about 50). Card 1 adds predicates so the rest of the code doesn't care about the model:

- `standing(b)`: has anchored cells (old model: `hpNow > 0 && !topple && !lifted`).
- `down(b)`: past the `rewarded` latch.
- `heightAt(b, x)`: the roof height over column x (from the parts).

Per-building decorations (rooftop props, `roofOf`, hives, combs, bamboo, buns, tarps, Sargathoth tangles, water towers, signs) switch to `standing(b)`, and to "the cell under me is gone" where they sit on a specific cell (roof props sit on the top row and fall when the cell under them goes).

Fire (`blazes`), occupants (`releaseOccupants`), the rival's building damage and the military's cover logic all switch to the predicates.

## Config (`CHUNK` in `src/config.ts`)

Starting values, to tune in drills:

```
colWidth: FLOORS.floorHeight, maxCols: 4, integrity: 1,
splash: .3, slamRows: 2,
freeShove: 60, cutShove: 140,
impactK: 1, rowCost: 40,          // landing energy and the per-cell price of crushing a row
stressRatio: 6, stressDamage: 8,  // load/support before cells creak and fail, and how fast
leanPerOffset: .4, leanMax: 6,    // degrees
crushK: .5, cap: 24, downFrac: .25,
beamCut: [1, 4],                  // cells deep per building, tap to full charge
```

## Open questions

1. **Grabbing chunks.** Can any kaiju grab a severed top lying in the street, or only at Stage 3 like lifted buildings? I'd say Stage 3 under the same size limits, with small chunks at any stage.
2. **Short buildings.** A 2-row, 1-column shop has no leverage to tip. Is it fine that it just crumbles from the bottom? I think yes.
3. **Combat feel.** Damage splits across cells, so a building takes more hits to bring down than its HP suggests if you spread them out, and fewer if you focus the base. That's intended, but quota pacing for the 75% exit needs a playtest pass per city.
4. **The rival.** Does the AI rival need to know about support (aim at the base), or can it just hit what's in front of it? I'd start dumb.
5. **Performance.** About 60 buildings × up to 48 cells is about 3k cells, and solving only dirty buildings each frame should be cheap. Check on the Hong Kong domino levels, which chain the most.

## Work cards

1. **Scaffold.** The cell grid in `src/rules.ts` (create, damage cell, flood fill, parts from cells), pure and unit-tested. The `standing` / `down` / `heightAt` predicates, swapped in across `src/game.ts` with no behaviour change. The `chunked` `BlockDef` flag, on for Combat Drills. The `CHUNK` config. On drills, buildings are grids drawn as plain masks.
2. **Damage routing.** `hit()` takes the cell route for chunked buildings, with the damage-shape table above. Per-cell points and the fractional `destruction()`. The `rewarded` latch on `downFrac`.
3. **Gravity: drop and land.** Free clusters become chunks, fall, crush down by energy, and re-anchor if they survive. Stress and creak.
4. **Tipping.** Centre of mass vs support span, the hinge rotation (the topple generalized), landing crush and chains through the existing span logic. Retire `canTopple` and `toppleMinHeight` for chunked buildings.
5. **Atomotitan cuts.** The beam carves cells and goes through to `beamCut`, plus `cutShove`. Atom Rave, the boss beam, MechaKaiban's cannon.
6. **Look.** Per-cell damage stages, broken edges, slabs and rebar, lean, dust, rubble per cell.
7. **Fold in the one-offs.** Shear, pancake, setback, caveIn / catacombs / galleries, sinkholes / yard / sinking, lean, Tokyo, Hong Kong, as mapped above. The old code paths stay for unchanged levels.
8. **Landmarks.** Cells inside authored `parts` / `shape` silhouettes (a cell exists only where a part covers it), so landmarks cut and drop too.
9. **City cutover.** One city per card, in route order: switch its levels to `chunked:true`, re-tune quota pacing, update that city's tests. Once all seven are done (and drills, Free Play and the boss arenas), delete the old model: `canTopple`, `landTopple`, `tryShear`, `wearFloor`, `floors[]`.

Tests: `tests/chunked.test.ts` for the pure grid rules (support, clusters, the crush-energy arithmetic, centre-of-mass tipping, scoring adds up to the old total), plus drills scenarios: Kaiban takes out the bottom two floors and the building drops and stands; Kaiban takes out one side of the base and it tips that way; a full-charge level beam frees the top and it slides off; a tap beam doesn't.
