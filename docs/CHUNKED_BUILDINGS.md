# Chunked buildings (destruction rework)

**Status: cards 1 (scaffold), 2 (damage to cells), 3 (gravity), 4 (tipping), 5 (the beam cuts), 6 (look), 7 (the one-offs) and 8 (landmarks) done; and 9 (the cutover: 9a San Francisco, 9b New York, 9c Mexico City, 9d Paris, 9e Sydney, 9f Hong Kong, 9g Tokyo, 9h the rest and deleting the old model) done. Chunked buildings are the game's one destruction model.** The nine work cards are at the end of this file. Each one stands alone: start a session with the card's text.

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
- **Opt-in rollout** (cards 1 to 9g; card 9h removed the flag, `CHUNK_DRILL` and `CHUNKED_CITIES`). A `BlockDef` flag `chunked:true`. A new drill map, **Demolition Drills** (`CHUNK_DRILL`, a copy of `DRILL_BLOCK` with the flag on), first, then the cities one at a time. `DRILL_BLOCK` itself stays on the old model until the cutover, because `tests/feel.test.ts` and others assert the old topple on it. The old model stays in place until every level is switched, and then it's removed.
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

## Shared notes (every card)

Each card stands alone: start a session with the card's text. Read this whole file first, then `src/rules.ts` (the building model), `src/hitbox.ts` (parts), and `hit()` / `impactFeel` / `landTopple()` / `tryShear()` in `src/game.ts`.

- **Order.** The cards are mostly a chain, because each one builds on the model from the one before.
  - Card 1 blocks everything.
  - Card 2 needs 1. Card 3 needs 2. Card 4 needs 3.
  - Card 5 (Atomotitan) needs 3. It can run alongside card 4.
  - Card 6 (Look) needs 2. It can run alongside 3, 4 and 5. Expect merges in `drawBuilding`.
  - Card 7 (one-offs) needs 4.
  - Card 8 (landmarks) needs 4 and 6.
  - Card 9 (cutover) needs everything. It's split into one sub-card per city (9a to 9h) and runs last.
- **The opt-in rule** (until card 9h). Everything new is behind `block.chunked`. Until card 9, **no level but Demolition Drills sets it**, and every existing test must pass unchanged. A test in `tests/chunked.test.ts` pins that no level other than `CHUNK_DRILL` has `chunked`. `tests/sydney.test.ts` pins every city's data hash. Those pins must not move before card 9.
- **The old model stays alive.** Every chunked branch is an `if(chunked(b))` beside the old code, not a replacement, until card 9's final sub-card deletes the old path. `chunked(b)` is true when the building has a grid (card 1).
- **Determinism.** No `Math.random()` in the gravity, stress, cutting or scoring paths. Visual noise (dust, edge jitter) can use the existing seeded helpers. Two runs of the same input must give the same collapse. `tests/chunked.test.ts` checks this by running one scenario twice and comparing cell masks.
- **Tests.** `npm test` builds and runs everything.
  - A full run rewrites `qa/stress.json` timings. Revert that file unless the change is intended.
  - The river test `pulls a whole train out of a pit` is flaky under full-suite load. Re-run it alone if it fails.
  - Pure grid logic goes in `tests/chunked.test.ts` against `src/rules.ts`, with no game boot. Game scenarios boot drills the way `tests/feel.test.ts` does (`h.click('#drills')`, pick the Demolition map, `h.click('#start')`) and read `kaijuDebug.chunk` (card 1 adds it).
- **Seeing it in the browser.**
  1. `npm run build`, then serve `dist/`.
  2. In a Playwright init script, set `window.__kaijuTest=true`. This exposes `kaijuTest` and `kaijuDebug`.
  3. Title screen → Combat Drills → map **Demolition** → pick the kaiju → Start. `kaijuTest.teleport(x)` moves you to a building.
- **Screenshots.** Before and after shots go in `docs/screenshots/` (`chunk-<card>-*.png`). Cards 3, 4 and 5 also save a short frame strip of the collapse (every 6th frame) so the motion can be reviewed without running it.
- **Tuning.** Every number lives in `CHUNK` in `src/config.ts`, commented like `FEEL`. Don't hard-code a value in `src/game.ts`.
- **Docs.** Each card marks itself done in this file's Status line, adds a line under "Done: notes for later cards" (card 1 creates the section), and adds or updates a "Chunked buildings" entry in `README.md`.

---

## Card 1: Scaffold: the grid, the predicates and Demolition Drills

**Goal.** Buildings on a chunked level carry a cell grid, their hitbox parts come from it, and the rest of the game asks "is this building standing?" through predicates instead of reading `hpNow` and `topple` directly. No behaviour changes anywhere: an intact grid is one full-footprint part, and damage still goes through the old HP pool until card 2. *Blocks every other card.*

**Do.**
- **Config.** Add `CHUNK` to `src/config.ts` with the starting values from the Config section above, each commented.
- **The grid (`src/rules.ts`, pure).**
  - Extend `Building` with an optional `grid?:{rows:number,cols:number,cw:number,ch:number,hp:Float32Array,max:number}`.
  - `createBuildings(specs, {chunked})` builds a grid for every building that isn't `tiny` and has no `role`. Rows match `floorStack`'s count. Columns follow the cell-model rule. Cell `max` = `b.hp / (rows × cols) × CHUNK.integrity`. Chunked buildings keep `floors[]` empty, so the old shear and pancake code skips them.
  - Helpers, all exported and pure: `chunked(b)`, `cellAt(b, x, y)` (world point to `[row, col]` or null), `cellIntact(b, r, c)`, `damageCell(b, r, c, amount) → {destroyed:boolean, damage:number}`, `cellsLeft(b)`, and `partsFromCells(b)`. That last one returns `Part[]`: one part per vertical run of intact cells per column, with adjacent columns sharing the same run merged. An intact grid gives one part covering the footprint.
  - `hpNow` on a chunked building is kept in sync as the sum of what's left, so old code that reads it sees sensible numbers.
- **Parts.** When a chunked building's cells change, set `b.parts = partsFromCells(b)` and call `resetParts(b)`. Wire one helper, `refitCells(b)`, in `src/game.ts`, and call it from `damageCell`'s callers (card 2 adds those callers. For now it's only called once at build time).
- **Predicates.** Add to `src/rules.ts` and use across `src/game.ts`:
  - `standing(b)`: for old-model buildings, `hpNow>0 && !topple && !lifted`. For chunked ones, it has anchored cells and isn't lifted.
  - `down(b)`: for old-model buildings, `rewarded || hpNow<=0`. For chunked ones, past the `downFrac` latch (card 2 sets the latch. Until then, `hpNow<=0`).
  - `heightAt(b, x)`: the roof height over street column x, via `topAt`.
  - Swap the obvious direct reads to these where they mean "is it standing" (decorations, hives, combs, bamboo, buns, tarps, roof props, fire's skip test, occupants, military cover). Leave reads that mean something else alone (damage maths, the topple animation). This is a mechanical refactor, and every existing test must stay green. Don't try to catch all 200 reads in one pass. Get the "is it still there" family and note the rest under "Done: notes for later cards".
- **The level flag.** Add `chunked?:boolean` to `BlockDef` in `src/levels.ts` with a doc comment. `loadBlock` passes it to `createBuildings`.
- **Demolition Drills.** In `src/levels.ts`, add `CHUNK_DRILL`, a copy of `DRILL_BLOCK` with `chunked:true` and the name "Demolition Drills". Add it as a third map choice in `drills()` beside Combat and Water (`drillMap:'combat'|'water'|'chunk'`), and load it in the block selection at the `drill?` branch.
- **Debug.** `kaijuDebug.chunk` returns, for each building on screen: `{i, rows, cols, mask:string}`, where `mask` has one character per cell, bottom row first (`#` intact, `.` gone). Plus `{chunks:[]}`, which stays empty until card 3.
- **Tests (`tests/chunked.test.ts`).**
  - Grid sizes: a 1-column skinny tower, a 3-column wide block, the `maxCols` clamp, and tiny and role buildings getting no grid.
  - `partsFromCells` on an intact grid gives one full-footprint part. With a notch it gives the right parts. With a fully cut row it gives two separate stacks.
  - `damageCell` keeps `hpNow` equal to the sum of the cells.
  - Only `CHUNK_DRILL` has `chunked`, across every level in `LEVELS`, `DRILL_BLOCK` and `WATER_DRILL`.
  - Boot Demolition Drills, and `kaijuDebug.chunk` shows full masks.

**Done when** `npm test` is fully green with no existing test edited, and Demolition Drills loads and plays exactly like Combat Drills (damage still uses the old pool).

---

## Card 2: Damage goes to cells

**Goal.** On a chunked building, every attack damages the cells where it lands, following the damage-shape table, and scoring and the quota count cells. Nothing falls yet: a cell that breaks just leaves a gap (gravity is card 3), so a building can end up full of holes and still standing.

**Do.**
- **Route `hit()`.** In `hit()` in `src/game.ts`, when `chunked(b)`: apply the existing multipliers (`vuln`, Tokyo `quakeKeep`, `reinforce`, `damageMultiplier`) to the hit's total damage, then spread it over cells by source. Thread a `shape` through to `hit()`: `'melee' | 'heavy' | 'slam' | 'thrown' | 'shot' | 'beam' | 'surface' | 'fire' | 'blast' | 'ult'`. Each caller says what it is. Any caller that doesn't is treated as `melee` at `at`, or at the nearest cell if there's no `at`. Grep every `hit(` call and set its shape. Note in "Done" any you weren't sure of.
- **Shapes.** Implement the damage-shape table as one function, `spreadDamage(b, shape, damage, at, dir) → [r, c, amount][]`, in `src/rules.ts` (pure, testable). `CHUNK.splash`, `CHUNK.slamRows`, and distance falloff for blasts.
- **Scoring.**
  - Each destroyed cell pays `value × 10 / cellCount` through `award()`, credited the same way the old destroyed-building payout is (player vs rival, Ultimate vs not).
  - `destruction()` sums `value × destroyedCells / cellCount` for chunked buildings. Old-model buildings keep `rewarded ? value : 0`.
  - **The `down` latch.** When fewer than `CHUNK.downFrac` of a building's cells still stand on its footprint, set `rewarded`, and fire the once-per-building events: `dropShards`, `gainPlate`, `ultKill`, `releaseOccupants` (all of them), and the "STRUCTURE COLLAPSED" action. Wire it so it can't fire twice.
- **Holes.** Hits that don't break a cell still add a `holes` decal. A cell that breaks takes its holes with it.
- **Refit** after every cell destroyed (card 1's `refitCells`).
- **Tests.**
  - `spreadDamage` for each shape (pure).
  - Scoring: destroying every cell of a building pays exactly the old single payout (within rounding), and `destruction()` reaches that building's full share.
  - The `down` latch fires its events once.
  - Demolition Drills scenario: Kaiban punches a building mid-height. Cells near the impact break, the rest stay intact, and you can climb into the notch (the kaiju stands on the cell below it).

**Done when** the tests pass, everything else is unchanged, and a screenshot shows a drills building with a punched-out notch.

---

## Card 3: Gravity: support, dropping, landing, stress

**Goal.** Cells that lose their connection to the ground fall. The landing crushes floors, and what survives a landing on its own footprint stands again. Thin supports under heavy load creak and fail.

**Do.**
- **Support solve (`src/rules.ts`, pure).** `solveSupport(b, groundAt) → {anchored:Uint8Array, clusters:number[][]}`. Flood fill (four directions) from bottom-row cells that have ground under them. Clusters of intact cells that aren't anchored are split by connectivity.
- **Dirty marking.** Any cell destroyed marks its building dirty. Once per frame, solve each dirty building. Each free cluster becomes a chunk.
- **Chunks (`src/game.ts`, using the `src/vehicles.ts` machinery).** Extend the `liftedBuilding` / `v.chunk` path with a cell mask: `v.cells={cols, rows, mask, cw, ch, color, parent}`. It's drawn from the parent's facade (a plain mask until card 6). Initial velocity: `dir × CHUNK.freeShove` from the blow that freed it. It falls under the existing vehicle gravity. Cap at `CHUNK.cap`: past the cap, the oldest chunk breaks up at once.
- **Landing (the impact-energy rule).**
  - `E = cells × fallDistance × CHUNK.impactK`.
  - Crush alternately the chunk's bottom row and the top row of whatever it landed on (cells of a building, or nothing if it landed on the street), at `CHUNK.rowCost` per cell, until `E` runs out. Crushed cells pay points, kick up dust and add rubble.
  - Survivors **on the parent's footprint** (overlapping it by at least half the chunk's width) merge back into the parent's grid at their new row offset, possibly shifted sideways by whole columns. Then refit and re-solve. That's how a building can drop two floors and stand.
  - Survivors **off the footprint** break into rubble cells, deal crush damage (`mass × speed × CHUNK.crushK`) to the buildings, units, cars, rival and kaiju under them, and go through `heavyLanding()`.
- **Stress.** Each frame, for each anchored row of a chunked building: `load = cells above in the same cluster`, `support = intact cells in the row`. If `load / support > CHUNK.stressRatio`, damage the supporting cells by `CHUNK.stressDamage × (load/support − stressRatio) × dt`, credited to the last attacker, and set `creak` so the building shudders. Tokyo quake-proof towers use a higher ratio (add `CHUNK.quakeStress`).
- **Debug.** `kaijuDebug.chunk.chunks` lists the live chunks: `{x, y, vx, vy, cells, parent}`.
- **Tests.**
  - Pure: `solveSupport` on an intact grid, with the bottom row gone (everything free), and with a cut in the middle (two clusters). Landing arithmetic: a given energy crushes the expected rows.
  - Scenario: Kaiban takes out the bottom two rows of a drills building. The rest drops, loses some rows to the landing, re-anchors, and the debug mask shows a shorter intact building on the same footprint.
  - Scenario: a building chewed down to one column under a full stack creaks, then the stack comes down without another hit.
  - Determinism: run one of these twice and compare the masks.

**Done when** the tests pass, and the frame strips show a drop-and-stand and a stress pancake on Demolition Drills.

---

## Card 4: Tipping

**Goal.** A building that loses support on one side tips toward the missing side, hinged on the edge that's still holding it up. This replaces height-based toppling for chunked buildings.

**Do.**
- **Tip check (`src/rules.ts`, pure).** `tipCheck(b) → null | {row, pivotX, dir}`. For each anchored row from the bottom up: work out the centre of mass of the cells above it in the same cluster, and the support span (the x range of the intact cells in that row that touch cells above). If the centre of mass is more than `CHUNK.tipMargin` past an edge, return that row and edge. The lowest row that fails wins.
- **Lean.** If the centre of mass is inside the span but off-centre, store a lean in degrees (`CHUNK.leanPerOffset`, up to `leanMax`) for card 6 to draw. It doesn't affect gameplay.
- **The hinge rotation.** Generalize the topple state (`topple`, `tilt`, `tiltV`, `tiltDir`, `toppleAccel`) from "the whole building about its base corner" to "the cells above row r about `pivotX`, at height row r". Do it on a chunk: cells above the hinge row come off the parent's grid into a chunk with a pivot. The parent keeps the stump. Hinge cells (the support row's cells at the pivot) take crush damage as it turns.
- **Landing.** A tipped chunk lands off its footprint (card 3's off-footprint rule). The crush across its span reuses `landTopple`'s structure: the first building in the span takes the most and each further one takes `toppleFalloff` of the last. Chain generations through `toppleGen`. Hong Kong's `dominoFalloff` / `dominoChain` apply on `style()==='hkg'`.
- **Retire for chunked buildings:** `canTopple`, `toppleMinHeight`, and the "0 HP, so creak and topple" branch in `impactFeel`. Old-model buildings keep all of it.
- **Lean field.** A building with an authored `lean` (Mexico City) starts with its centre of mass offset by that lean. Sinking (card 7) adds to it.
- **Tests.**
  - Pure: `tipCheck` on a grid with the left half of row 1 removed. It tips left about the left edge of the remaining support. With only one corner cell removed, it holds and leans.
  - Scenario: Kaiban takes out the left side of a tall drills tower's bottom two rows. It tips west, lands on the building to its west, and that building loses cells.
  - Scenario: punching a tall tower mid-height without undermining it never topples it.
  - Chain: a tower tipped into a second tall tower that's already been undermined tips that one too (`toppleGen` increases).

**Done when** the tests pass, and frame strips show a tip in each direction.

---

## Card 5: Atomotitan: the beam cuts

**Goal.** The Fission Beam cuts through buildings: it burns every cell on its line, goes through the cells it breaks out to a depth set by charge, and shoves freed tops off their stumps. Atom Rave, the Atomotitan boss's beam and MechaKaiban's Chest Beam Cannon cut too.

**Do.**
- **`fireBeam()` in `src/game.ts`.** For a chunked building in the beam's path: instead of `wall=` stopping at the first building, step the line through the building's cells. Each tick, damage every cell the beam's circle (`r`) covers (`hit` with shape `'beam'`, one call per cell, or a batched cell call, without the per-hit feedback for each cell). A cell that breaks this tick lets the line continue. Stop at the first intact cell once the beam has gone `CHUNK.beamCut[charge]` cells deep into that building (interpolated by `j.charge` from tap to full). The depth counter resets per building, so a full beam can slice a row of towers.
- **Cut shove.** A cluster freed by a beam tick gets `CHUNK.cutShove` along `(j.dx, j.dy)` in place of `freeShove`. Tune it so a level full-charge cut slides the top off the stump every time, and a short top on a wide stump with a weak shove can stay put.
- **Angled cuts.** Nothing extra: an angled sweep removes cells along a diagonal, the freed cluster lands on a stepped stump, and the tip check (card 4) slides it off the low side. Check that it reads right and tune `tipMargin` if it doesn't.
- **Atom Rave.** Each of the seven beams (`RAVE_BEAMS`) cuts with full-charge depth. (Since the merge with `main`: each pierces every building on its line at `raveBuilding` x the tick, stopped only by the street, and the flare deals `raveFlareBuilding`.)
- **The boss beam** (`ATOMOTITAN_BOSS`): cut depth `CHUNK.bossBeamCut`, applied wherever it currently calls `hit` with `beamBuilding`.
- **MechaKaiban's Chest Beam Cannon** already pierces every building. On chunked buildings it damages the cells along its line at its full depth.
- **The Skytree `through` mode** is unchanged.
- **Tests (`tests/chunked.test.ts` or `tests/atomotitan-moves.test.ts`).**
  - Scenario: Atomotitan fires a full-charge level beam through a drills tower's upper floors. The row is cut all the way across, a chunk comes off moving in the beam's direction, and it lands off the footprint. The stump stands at the cut height.
  - Scenario: a tap beam damages the cells it touches but cuts at most `beamCut[0]` deep, and the building stays whole above it.
  - Scenario: a full beam held level through two adjacent towers cuts both.
  - The existing Atomotitan tests still pass (they run on old-model levels).

**Done when** the tests pass, and a frame strip shows the top of a drills tower blown off by a full-charge Fission Beam. That's the picture this whole rework is for, so it goes in the README entry.

---

## Card 6: Look

**Goal.** Chunked buildings look like they're coming apart: damage per cell, broken edges, exposed slabs, lean, dust and rubble.

**Do.**
- **`drawBuilding()` (`src/game.ts` ~5152).** For chunked buildings, clip the existing facade drawing (windows, colour, decorations) to the intact-cell mask, built from the parts or drawn per cell. Keep the per-city facade styles.
- **Damage stages per cell:** above 66% clean, above 33% cracks (a seeded crack pattern), below that broken and dark windows with a sag on the cell's bottom edge.
- **Broken edges:** each side of an intact cell that faces a destroyed cell, or the air where a destroyed cell was, gets a seeded jagged edge, slab ends and a couple of rebar strokes. Seed from building index, row, column and side, so it's stable from frame to frame.
- **Chunks** draw with the same facade and edges as their parent, rotated with their angle.
- **Lean:** draw the building rotated about its base centre by the lean from card 4.
- **Dust:** a puff (`burst`) per broken cell, and a dust wall along the landing line for each landing, scaled by the cells crushed.
- **Rubble per cell:** a cell that breaks on its own footprint adds a mound there (`RUBBLE.heightK` × the cell height, capped by the existing `min` and `max`). Reuse the `mounds` list in `src/terrain.ts`.
- **Performance:** check with `npm run perf` on Demolition Drills with several buildings partly cut. Note frame times under "Done".
- **Tests.** Light: drawing a chunked building with a notch doesn't throw, and the debug draw count for cells matches the intact count. The real check is the screenshots.

**Done when** screenshots show: an intact building (identical to the old model), a notched one, a cut stump with a slab edge, a leaning one, and a dropped-and-standing one with its crush line.

---

## Card 7: Fold in the one-offs

**Goal.** The hand-built collapse mechanics work on chunked buildings through the cell model, so a level can switch to `chunked` and keep its twist.

**Do.** For each one, add the chunked branch and a scenario test on Demolition Drills, with the mechanic turned on through its test hook or a temporary block field:
- **Shear** (`tryShear`): chunked buildings skip it. Splash plus support already does this. Check with a heavy hit to a mid row on a 1-column tower: the row breaks and the top comes off.
- **Pancake** (`wearFloor`): skipped. Stress and crush already do it.
- **Tokyo setback collapse** (`A SETBACK COLLAPSES` in `src/game.ts` ~2574): remove the setback's cells and let support solve the rest.
- **`caveIn`, catacombs, Paris gallery collapses:** lower the ground under the affected columns. Those bottom cells lose their anchor and support solves the rest.
- **`sinkBuildings`, sinkholes, the yard, Mexico City sinking:** lower the anchor by the sink depth on the columns over the pit. If only some columns are over it, the support span shrinks and the building tips toward the hole.
- **`lean`:** card 4 already offsets the centre of mass. Sinking adds to it.
- **Tokyo quake-proofing:** per-hit `quakeKeep` already applies (card 2), and `CHUNK.quakeStress` (card 3). Check the sway animation still plays.
- **Hong Kong dominoes:** check the multipliers apply (card 4).
- **Fire:** a burning chunked building damages a top-half cell per tick (the shape `'fire'`), and fire spread uses `standing(b)`.
- **Stage 3 lifting** (`liftable`): a chunked building under the size limits lifts as one chunk of its intact cells. Its cell count, not its original box, decides mass.
- **Severed tops can be grabbed** at Stage 3 when under the lift limits, and at any stage when under `CHUNK.smallChunk` cells. This settles open question 1 unless playtest says otherwise.

**Done when** every item has a passing scenario test on Demolition Drills, and no old-model test changed.

---

## Card 8: Landmarks

**Goal.** Landmarks cut, drop and tip like everything else, keeping their authored silhouettes.

**Do.**
- A landmark's grid covers its bounding box, but a cell exists only where an authored part covers at least half of it. Cells outside the silhouette start destroyed and are never drawn.
- `partsFromCells` for landmarks intersects the cell runs with the authored parts, so the hitbox keeps its shape at the edges, and spires stay non-solid.
- `shape`-drawn landmarks (`shapeParts`): draw the shape clipped to the intact-cell mask, and draw chunks with the shape's piece for that region (extend the existing `v.chunk={shape,H,cut}` precedent to a mask).
- Landmark-specific behaviours (the Tokyo setbacks, bridge towers `btower`, the Skytree mast) keep working. Go through `tests/` for each city's landmark tests and run them against a chunked copy of the level they use.
- **Tests:** a stepped landmark (several parts) cut at mid-height keeps its lower tiers' shape, and its upper tiers come off as a chunk with the right outline.

**Done when** the tests pass, and screenshots show a few representative landmarks from different cities cut on a chunked copy of their level.

---

## Card 9: City cutover (sub-cards 9a to 9h)

**Goal.** Every level plays on chunked buildings, and the old model is deleted.

Run these one at a time, in route order. Each sub-card sets `chunked:true` on every level of its city (including that city's secret and boss levels), re-tunes, and updates its tests.

- **9a San Francisco, 9b New York, 9c Mexico City, 9d Paris, 9e Sydney, 9f Hong Kong, 9g Tokyo.** For each:
  - Set `chunked:true` on the city's levels. Re-pin that city in `tests/sydney.test.ts`.
  - Playtest each level's quota pacing (how many hits to reach the 75% exit) with that city's forced kaiju and with Kaiban. Adjust `CHUNK.integrity` per city through a `CITIES` field if it's too far off, not per level.
  - Every test that asserted old-model behaviour (topple at 0 HP, squash, shear, pancake, the `rewarded` latch on 0 HP) for that city's levels is updated to the chunked equivalent, with the reason in the commit message.
  - Run `npm run qa` and commit `qa/playthrough.json`.
- **9h Everything else and deleting the old model.** Free Play, the fixture cities (`nyc-classic`, `mex-classic` and the rest), `DRILL_BLOCK`, `WATER_DRILL`, and the boss arenas. Then set chunked as the default and delete the old path: `canTopple`, `toppleMinHeight`, `landTopple`'s 0-HP trigger, `tryShear`, `wearFloor`, `floors[]`, `floorStack` and `FLOORS.shear*`. Remove `chunked` from `BlockDef` and the Demolition map (or keep it as a sandbox if it's still useful). `tests/feel.test.ts`'s topple test becomes the chunked version.

**Done when** `npm test` and `npm run qa` are green with no `chunked` flag left, and the README describes one destruction model.

---

## Done: notes for later cards

(Each card adds its notes here.)

### Card 1: Scaffold (done)

- **What's there.** `CHUNK` in `src/config.ts` (starting values from the Config section). `src/rules.ts`: `Grid` type, `createBuildings(specs, {chunked})`, `chunked`, `cellAt`, `cellIntact`, `damageCell`, `cellsLeft`, `cellsHP` (sum of cell integrity), `partsFromCells`, and the predicates `standing`, `down`, `heightAt`. `BlockDef.chunked`, `CHUNK_DRILL` ("Demolition Drills", the same building list object as `DRILL_BLOCK`) and the third drills map (`drillMap:'chunk'`, select value `chunk`). `refitCells(b)` in `src/game.ts` beside `refit`; `loadBlock` calls it once per chunked building. `kaijuDebug.chunk` is `{buildings:[{i, rows, cols, mask}], chunks:[]}`: `buildings` holds only chunked buildings overlapping the camera view, `i` indexes `kaijuDebug.buildings`.
- **Who gets a grid.** Not `tiny`, no `role`, and also not a landmark, not anything with authored `parts` or a `shape`, and not a street `prop` (`gridded()` in `src/rules.ts`). Card 8 widens this to landmarks. Rows are `max(1, round(h / floorHeight))`, so a 1-floor building still gets one row (the old `floorStack` gives no floors under `minFloors`).
- **hpNow.** Starts at exactly `b.hp` (not the Float32 sum, which can be off by ~1e-5, so an untouched building reads as untouched). `damageCell` then sets `hpNow = cellsHP(b)`. If card 2 tunes `CHUNK.integrity` away from 1, the first `damageCell` will jump `hpNow` from `hp` to the cells' total: make `hp`/`max` agree there (e.g. scale `b.hp` by integrity at build time) or derive `hpNow` everywhere.
- **Damage still uses the old pool.** Nothing calls `damageCell` from the game yet. On Demolition Drills a building's cells stay full while `hpNow` drains through `damageBuilding`, and at 0 HP it squashes/topples by the old rules. `tests/chunked.test.ts` pins that the same inputs give the same HP log, topple state and destruction as Combat Drills; the only difference is that Combat Drills' floor pancake (and its points) can't happen on chunked buildings.
- **standing / down for chunked buildings** currently also require the old conditions (`hpNow>0 && !topple && !lifted`) on top of `cellsLeft>0`, because the old pool still decides destruction. Card 2 (latch) and card 3 (anchoring) should replace those with the down latch and anchored cells.
- **Predicate swaps done** (all exact in the old model, because `topple` and `lifted` are only ever set once `hpNow` is 0, so `standing(b)` equals `hpNow>0` there): hives, combs, fountain rinse, bamboo, buns (spill and bounce), the tram deck, tarps and tarp fire spread, the roof a popped balloon drapes onto, lantern string ends, fire (`expose`, `setAlight`, blaze skip, spread and jump targets, `tickBurns`), kelp drawing, tangles, tunnels, martial-law `reinforce` and its sandbags, roof props on the minimap, and `src/rival.ts`'s perch/roost tests.
- **Not swapped yet** (most of the ~180 `hpNow` reads in `src/game.ts`): hit/collision filters of the form `solid(b)&&b.hpNow>0` (beam walls, ranged shots, grabs, wave and stomp zones), damage maths (`hit`, `tryShear`, corrosion break, `b.hpNow/b.hp` damage-look thresholds, `hit(b,b.hpNow)` kill-shots), `drawBuilding`'s dead/collapse branches and the topple animation, the city-effects poll (`cityEffects` on `hpNow<=0`), `liftable` in `src/rules.ts`, `gridPowered` in `src/city.ts`, per-level one-offs (Tokyo resonance, feeders, kelp ring, pool wall, subs, Skytree/Tokyo Tower finders), and every debug readout. The military doesn't read building HP directly (cover goes through `solid()`), so there was nothing to swap there. Kill-shots like `hit(b,b.hpNow)` will need a "destroy the whole thing" path on chunked buildings in card 2.
- **Martial law** multiplies `b.hp` and `b.hpNow` by `RESPONSE.reinforce`; it doesn't touch cells. On a chunked building, card 2 should apply `reinforce` per hit (as the design says) or scale the cells too.
- **partsFromCells** returns parts sorted by x then base, with `base` omitted when 0 (like `shapeParts`). Widths come from `c * w / cols`, so the last column ends exactly at `b.w`.

### Card 2: Damage goes to cells (done)

- **What's there.** `src/rules.ts`: `DamageShape` (the card's ten shapes plus `'whole'`), `SpreadOpts` (`radius`, `box`, `mass`, `seed`), `nearestCell`, `spreadDamage` (pure), `hitCells` (applies a spread: damage, per-cell points, hole cleanup, refit, the latch) and `damageChunk` (spread then apply). `Grid` gained `paid` (cells the player broke) and `down` (the latch has fired). `src/game.ts`: `hit()` takes `shape` and `opts` after `quiet` and hands chunked buildings to `hitChunked()`. New knobs: `CHUNK.slamFalloff`, `thrownMassMax`, `blastCells`. Test hook `kaijuTest.hitCells(i, n, shape, x, y, dir, ult, opts)`; `kaijuDebug.chunk.latched` lists latch firings by building index.
- **'whole' is the kill-shot path.** Every `hit(b, b.hpNow)`-style caller (container stacks, buns, Tokyo Tower, the yard, sinking, leaning, corrosion break, train wrecks, `breakPool`, `breakBasin`, `demolish`) passes `'whole'`: every intact cell loses all it has. `damageBuilding` on a chunked building (the rival, shells, collisions, `liftBuilding`, Hong Kong's stray beam, blackout auto-blow) uses `'whole'` when the amount would empty the old pool, else a `'melee'` low in the middle. Cells broken by `'impact'` don't pay or count (`paid`), and latch `down` without setting `rewarded`, like the old model.
- **Shapes I wasn't sure of:** `landTopple`'s crush on the next building is `'heavy'` (card 4 replaces it). MechaKaiban's Chest Beam Cannon and Sargathoth's Verdant front are `'ult'` with their zone as the box (card 5 should make the cannon a proper beam). The dive slam is `'heavy'` on a roof and `'slam'` at the foot; Mogurodon's crouch pound is `'melee'` on a roof, `'slam'` otherwise. Quakes, the Big One, sinking damage and tremor/undertow waves are `'slam'`. Detonating vehicles, the depot, `mkBlast`, the Rave flare and Eruption are `'blast'`. Seeps, Deluge drops, the vomit stream and corrosion ticks are `'surface'`; the jet's burn and burning buildings are `'fire'` (seeded by building index and a per-block tick counter). Thrown and rolling vehicles pass `mass(v)`. The Fission Beam, Rave beams and the Skytree `through` hits are `'beam'` with the beam's radius, one cell deep: card 5 steps the line.
- **Multipliers.** `vuln`, kelp, Tokyo `quakeKeep`/resonance and `IRON.blunt` apply as before. Martial law no longer scales a chunked building's `hp`/`hpNow`; `hit()` divides by `RESPONSE.reinforce` instead. `damageMultiplier` is applied by the callers, as before.
- **Splash adds damage.** Per the table, melee is full damage on the struck cell plus `splash` × damage on each neighbour, and blasts and Ultimate boxes hit every cell in reach at full (falling) damage, so a chunked building's total integrity drains faster than the old pool from the same blows. With integrity 1 a light punch (about 40) breaks a small building's 24-HP cell and a large one's 14-HP cell outright. Quota pacing is open question 3; tune `CHUNK.integrity` / `splash` there. `hpNow` still starts at exactly `b.hp`.
- **The latch** (`hitChunked`): shards, plate (non-Ultimate) or `ultKill` (Ultimate), `releaseOccupants` (moved here from every hit, so people stay inside until the latch), "STRUCTURE COLLAPSED", collapse hitstop, slabs and `exploreReward`. `impactFeel` is called with `destroyed=false` always, so chunked buildings never squash or topple on the old rules; they keep standing (`standing()` while any cell is left) until card 3. A hit that breaks a cell adds no hole decal (`impactFeel`'s new `hole` flag).
- **Clinging.** A kaiju hanging on a part that just broke kept hanging on the stale part. `hitChunked` now re-finds the handhold among the new parts and lets go if there isn't one. Card 3's gravity will need the same whenever parts change under a clinging kaiju.
- **Drawing (stand-in for card 6).** `drawBuilding` clips the facade to the building's solid parts when any cell is gone, so gaps show. No broken edges, dust per cell is a plain `burst`, no rubble.
- **The card-1 test "plays like Combat Drills"** was replaced: damage no longer uses the old pool by design. The new tests: `spreadDamage` per shape, exact payout and quota share, the latch (pure and in drills, once, with shards and occupants), the Kaiban notch climb, and determinism. Screenshots: `docs/screenshots/chunk-2-before.png`, `chunk-2-notch.png` (`node tools/chunk_shot.mjs docs/screenshots/chunk-2`).
- **Not done here:** `liftable` still reads `hpNow` (card 7), roof props don't fall with their cell (card 6), the rival doesn't aim (open question 4).

### Card 3: Gravity (done)

- **What's there.** `src/rules.ts` (pure): `solveSupport(b, ground?)` (flood fill, four directions, from bottom-row cells with `ground(col)`, default all; free clusters split by connectivity, as sorted cell-index lists), `CellMask`, `detachCluster` (cells leave the grid unpaid and count as `grid.air`), `maskCells`, `maskLow`, `columnTop`, `crushRows(E, chunkRows, targetRows)` (the landing arithmetic), `mergeMask(b, mask, c0)`, `loseCells(b, n)` (air cells lost: pay and latch), `latch(b, source)` (split out of `hitCells`) and `stressCells(b, dt, quake)`. `Grid` gained `air`, `dirty` (set by `damageCell` when a cell breaks), `by` (who last broke cells: stress and crush losses are credited to it) and `dir` (the last blow's direction, set in `hitChunked`). `src/game.ts`: `tickChunked(dt)` once per frame in `update` after the per-building loop (stress, then solve dirty buildings, then move the chunks), `fallers` (the chunks: `liftedBuilding` vehicles with `v.cells`, type `FallingCells` in `src/vehicles.ts`), `dropCluster`, `restUnder`, `tickFaller`, `landFaller`, `breakUp`, `drawFallers`, plus `regrip(b)` and `chunkDown(b, ult)` factored out of `hitChunked`. `kaijuDebug.chunk.chunks` is `{x, y, vx, vy, cells, parent}`; each building entry also has `creak` and `air`. Tool: `node tools/chunk_strip.mjs docs/screenshots/chunk-3` (drives the frame loop by hand; `DIST` points it at another build).
- **Chunks don't live in `vehicles`.** They're built with `liftedBuilding` and fall with `VEHICLES.gravity`, but are ticked by `tickFaller`, not `tickFlying`/`vehicleImpacts`: no spin, no bounces, no hitting their own stump. They slide with their shove until a neighbour's wall stops them (the drills tower is wedged between its neighbours, so its shove dies within a few px). Card 4's hinged chunks and card 7's grabbing will need them in (or bridged to) `vehicles`.
- **Landing.** The chunk lands when any column's lowest cell reaches the street, the parent's top intact cell in a column under it, or another building's solid roof. Fall distance is px since it came free. On the footprint (overlaps it by half its width and didn't come to rest on another building) the alternation runs chunk-first, then the parent's top rows under the chunk's columns; survivors merge at `round((x - b.x) / cw)`, each column resting on its grid column. Off it, every cell is lost (paid), and `cells × landing speed × crushK` goes to the buildings it hit (`hit` 'heavy'), ground units, grounded cars (flattened), the rival and the kaiju (× `crushKaiju`), then `heavyLanding()` and a rubble mound (`addMound`, sized from `RUBBLE`). On-footprint crush only puts out dust, debris and slabs: per-cell mounds are card 6.
- **Tuning changes from the starting values** (all in `CHUNK`): `impactK` .1 (px fall; a 9-floor top dropped two floors loses two, one floor loses one), `freeShove` 30 (at 60 a two-floor drop drifted over half a column and merged a column over, losing the east column), `crushK` .02 and new `crushKaiju` .3 (at .5 a dropped top did thousands of damage). **Stress is reshaped:** the raw `load/support > stressRatio` failed every intact building taller than 7 floors (an intact row carries rows-above per cell). A row's limit is now `max(stressRatio, its intact load per cell × stressMargin)` (1.5), × `quakeStress` (1.6) on a quake-proof Tokyo tower, and `stressDamage` (.025) is a share of a fresh cell per second per unit over, so it scales with cell size. The 11×4 drills tower chewed to one bottom cell creaks for about 1.6s, then pancakes a floor and stands 9 floors; a 4×2 block on one bottom cell holds.
- **Creak on chunked buildings** only shudders (`CHUNK.creakSeconds` minimum, refreshed while overloaded): the update loop's "creak runs out, so topple" and `drawBuilding`'s creak lean are skipped for grids, and `solid()` no longer keeps an empty grid solid through a creak.
- **Predicates.** `standing(b)` for a chunked building is now `!lifted && cellsLeft > 0` (everything on the grid is anchored once solved). `down(b)` is the latch, or nothing left on the grid or in the air. The latch counts falling cells as still standing (`cellsLeft + air`), so a top that drops and stands doesn't fire it mid-fall. `hpNow` follows only the grid: it is 0 while the whole building is in the air, so old `hpNow<=0` reads (the rubble-stub draw, `cityEffects`, which breaks a roof prop) see it as down for those frames.
- **For later cards.** The merged building draws the facade's own bottom rows (the roof and top floors don't come back down with it): card 6 should draw cells by where they came from. The falling chunk draws the parent's facade with `drawStructure`, which shows the parent's damage cracks while `hpNow` is low. `solveSupport`'s `ground` hook is ready for card 7's pits. Card 4 needs: tip check per anchored row, a hinged chunk (its own tick in `fallers`, rotating), and the off-footprint crush in `breakUp` is where `landTopple`'s span falloff should go. Card 5's beam should set `grid.dir` (and use `cutShove`) before its cells break: `dropCluster` reads `g.dir * freeShove`; add a per-grid shove speed.
- **Screenshots.** `docs/screenshots/chunk-3-before.png`, `chunk-3-drop-strip.png` / `chunk-3-drop-after.png` (bottom two floors out, the nine above drop, lose two and stand seven floors), `chunk-3-stress-strip.png` / `chunk-3-stress-after.png` (bottom floor chewed to its west cell: creaks, pancakes a floor, stands nine). Every 6th frame, cropped round the tower.

### Card 4: Tipping (done)

- **What's there.** `src/rules.ts` (pure): `balance(b, lean?, ground?, push?) → {tip, lean}` and `tipCheck(b, lean?)` (the card's `{row, pivotX, dir}`); `Tip` also carries `pivotY` and the piece's `cells`. `canTopple` is false for any building with a grid. `Grid` gained `gen` (topple generation it tips at), `lean` (degrees, + east, the drawn lean for card 6) and `push` (a one-off shove in cells). `src/game.ts`: `settle` runs after each dirty building's support solve (and once at load, so an authored lean counts), `tipOver` (detach the piece into a `fallers` chunk with `v.cells.tip = {px, py, reach, tilt, tiltV, dir, gen, row, hinge}`), `tickTip`, `tipContact`, `landTip`, and `crushSpan`, factored out of `landTopple` (which now calls it; old-model behaviour is unchanged). `drawFallers` rotates a tipping chunk about its hinge. Debug: `kaijuDebug.chunk.tips` (log of `{i, row, dir, gen, cells}`), `chunks[].tip` (`{tilt, dir, gen, row, px, py}`), and `lean` / `gen` on each building entry. New knobs: `tipMargin` .1, `tipMinRows` 3, `settleRows` 1, `tipKick` .2, `hingeDamage` 1.2, `crushPush` .75, `tipCrunch` .5; `leanPerOffset` is now 4 degrees per cell (was .4 per unspecified unit). Tool: `node tools/chunk_strip.mjs docs/screenshots/chunk-4 west,east`.
- **Where this differs from the card.** (1) The card's example "left half of row 1 removed tips left" does not tip. With the CoM on the edge counting as a tip, one Kaiban combo (a heavy splashes two cells deep) took three of four cells out of a mid-height floor and tipped the whole top, which broke card 2's notch-and-climb test and the "Kaiban rarely knocks a building over" rule. So: the CoM must be more than `tipMargin` *past* the edge (the card's own wording), and a column of the piece hanging over a gap at most `settleRows` floors deep still bears (it would only sag onto the floor under the gap). A one-floor slot therefore never tips anything. Stress still creaks the real support and the top drops a floor (card 3). Tipping takes a void two floors deep on that side, and past half the width (the scenarios knock out three of four columns of the bottom two floors). (2) Row -1 is the ground: the lowest check is the whole building on its bottom row, so a base knocked out from one side turns the whole tower about its bottom corner, as the old topple did. (3) Pieces under `tipMinRows` (3) rows above the hinge never tip (open question 2: shops crumble). (4) **Card 3's stress scenario changed**: a 4-wide tower on one corner cell now tips, so the test (and the strip tool's `stress`) chew it to its middle two cells instead. It creaks for about 8s before it pancakes (load 20 per cell against a limit of 15), not the 1.6s the corner cell gave. Card 3's committed strip still shows the corner cell.
- **The turn.** It starts at `tipKick` and speeds up by `FEEL.toppleAccel × sin(tilt + .2)`, like the old topple. Other buildings don't stop it: the drills towers stand 4px from their neighbours, so the first degree of lean meets a neighbour's roof edge, and stopping there shattered towers at 2°. It sweeps through them as the old topple did. It stops when a cell corner far from the hinge (over `tipCrunch` × reach) reaches the street or comes down through its own stump, or at 90°. Cells near the hinge that reach the street (the overhang over the knocked-out base) crunch off, paid, and the turn goes on. A tall drills tower lands at about 1.1–1.4 rad, in 50–60 frames.
- **Landing.** A tipped chunk always breaks up off its footprint (every cell lost and paid via `lost`). `crushSpan` runs over `[pivot, pivot + dir × reach]` (reach = the chunk top's height above the hinge) with `crushDamage(reach, i, gen)` and Hong Kong's multipliers. A chunked victim is struck with `'heavy'` at its near roof corner; an old-model one at the old low point. Then a rubble mound over the span (`addMound`), `sinkAround`, slabs, heat, shake and `hitstopTopple`, plus "TOPPLED · CRUSHED n". The kaiju isn't hurt by it (the same as `landTopple`; `breakUp` does hurt him).
- **Chains.** `hit()` on a chunked building sets `grid.gen = crushGen + 1` during a crush and 0 otherwise. `crushSpan` also adds `dir × crushPush × toppleFalloff^i × toppleChain^gen` (× the domino multipliers in Hong Kong) to each chunked victim's `push`, which the next `settle` weighs once and clears. An intact building 2+ cells wide shrugs it off; one undermined two floors deep at a corner, or a 1-cell-wide tower, goes over. The chain test: building 5 tips west onto building 4 (undermined at its west corner) and 4 tips as generation 1.
- **Hinge damage.** `hingeDamage` × a fresh cell per radian turned goes to the support cell at the pivot through `gravityCells` (paid, credited to `grid.by`). Ground tips have no hinge cell.
- **Not done here / for later cards.** Card 5: angled cuts rely on `balance` to slide a cut top off a stepped stump. A freed cluster from the beam drops first (card 3), and only what's left anchored is weighed, so a top sitting on a stepped stump that is still attached tips here. A fully cut top lands on the stump as a card-3 drop and is weighed only once merged. `tipMargin` / `settleRows` are the knobs. Card 6: draw `grid.lean` (the base-centre rotation) and give tipping chunks the facade and broken edges (they draw like falling chunks now, rotated). Card 7: `balance` takes the same `ground(c)` hook as `solveSupport` (pits), and the authored Mexico City `lean` is already fed in (`tan(lean) × height` onto the centre of mass); sinking should add to it. Tipping chunks don't hurt the kaiju; tune if playtest wants it.
- **Screenshots.** `docs/screenshots/chunk-4-before.png`, `chunk-4-west-strip.png` / `chunk-4-west-after.png` (three quarters of the bottom two floors out from the west: the tower turns about the remaining east column's edge, lands across the short building to its west and breaks up), and `chunk-4-east-strip.png` / `chunk-4-east-after.png` (the mirror: it crushes three buildings to the east). Every 6th frame.

### Card 5: Atomotitan: the beam cuts (done)

- **What's there.** `src/rules.ts` (pure): `BeamLine` (`ox, oy, dx, dy, d0, r, depth`, optional `pierce`, `shove`, `face`) and `cutLine(b, line, damage) → {cells, stop, face}`. It walks the line in 4px steps from `d0`; every intact cell the head covers takes `damage` once; a cell that breaks lets the line on, one that holds stops it; a cell out of reach stops it untouched. `stop` is px along the line, or null when the cut came out the far side. With `damage` 0 it just says where the beam now ends. `spreadDamage(…'beam'…)` hands off to it when `opts.line` is set (so the `hit()` multipliers still apply first). `Grid.cut` is the last beam's shove vector (set in `hitChunked`, cleared after the next support solve). `src/game.ts`: `cutBeam` (deal the tick, then find the new end), the chunked branch in `fireBeam`'s march and in `tickRave`, the Chest Beam Cannon as a `pierce` line, `cutColumns` / `slideCut` (below). `src/rival.ts`: `march` takes a `cut` (the boss's beam and his Rave), applied as `'impact'` cells (no points), depth `CHUNK.bossBeamCut` (3). New knobs: `cutShove` is now `[tap, full]` (80, 260), `cutFriction` 200, `slideMin` 10, `bossBeamCut` 3. `FallingCells.cut`. Test: `tests/chunked.test.ts` card-5 section. Tool: `node tools/chunk_strip.mjs docs/screenshots/chunk-5 beam`.
- **Depth.** Counted in whole cells (`floor(depth)`, so a tap's sliver of charge stays 1 and 2.5 is 2), from the near edge (along the line) of the first intact cell the beam meets: a cell is in reach when its near edge is less than depth cell-lengths (`min(cw/|dx|, ch/|dy|)`) past that. **For the Fission Beam the face is kept for the whole firing** (`Jet.faces`), so a tap cuts one cell however many ticks it burns, and a part-charge beam stalls on the cell past its depth (it doesn't keep digging; fire again). Rave beams, the cannon and the boss count it per tick. The depth resets per building, so a full beam held level cuts every tower in its line in turn (on the drills it takes the tops off buildings 1, 4, 5 and 6 in one firing at Stage 2).
- **Cut shove, slide and tip.** A cluster freed by a beam leaves with `cut` (along the beam: `cutShove` by charge for the Fission Beam, full for the rest; only the upward part of `dy`). On landing on its own stump (not the street, not a neighbour) it doesn't land: `slideCut` keeps it sliding along the cut, losing `cutFriction`, and once its centre of mass is more than `tipMargin` cells past the edge of the stump under it, it becomes a card-4 tipping chunk hinged on that edge (`TOP BLOWN OFF`, logged in `tips` with the stump's top row) and lands through `landTip` / `crushSpan`. If the shove runs out first (under `slideMin`) it lands as a card-3 drop and merges: a weak shove leaves a short top on a wide stump. **Undercuts** (nothing of the stump under the cluster, so it will come down on the street) get the ordinary `freeShove` in the cut's direction instead, so a low cut drops the building onto its own footprint and it stands, shorter: the Stage 2 cannon at street height grinds a tower down a couple of floors per pass, the "controlled demolition".
- **Angled cuts.** `cutLine` on a diagonal gives a staircase of cells joined edge to edge, so it frees the top (pure test). The freed piece's columns stop against higher steps of its own stump (`cutColumns`), so on a stepped stump it can't slide uphill: it lands, merges and `settle`/`balance` (card 4) decides. I checked the level cut properly; angled ones only in the pure test and by eye in probes. If playtest wants angled tops to slide down the low side more readily, that's `tipMargin`/`settleRows` (card 4) or letting `slideCut` step down.
- **Determinism note.** The harness starts its clock at `performance.now()`, so `time` differs in the last bits between boots, and a tick at exactly `beamTick` (6 frames) could land a frame late in one run. The cutting ticks are gated with a 1e-6 epsilon (`cutTick`, and the Rave's) so they fall on the frame. Old-model beam ticks are unchanged. Other systems (military fire on unrelated buildings) can still differ between two boots in one process (only `game.js` is re-imported), so the determinism check compares the cut, not every building's HP.
- **Scenario setup.** Atomotitan at Stage 2 dropped onto building 0's roof (`dropFrom(580, 400)`) faces east with his jaws level with tower 1's row 4 (the jaws start a few px inside the tower's west column; `cutLine` handles an origin inside the building). At Stage 3 he's wider than that roof and his jaws are halfway into the tower, so the cut starts mid-tower and the top tips about the uncut half (card 4) instead: worth knowing for screenshots.
- **Not done / for later cards.** No scenario test for the boss beam or the cannon on chunked buildings (probed by hand: the cannon undercut grinds towers down, Rave carves the first two buildings flat). Chunked beam ticks now say `FISSION BEAM` instead of `FLAME JET`. Card 6: the sliding top and the tipped top draw like any chunk (plain facade, rotated); the cut face wants slab edges. Card 7: the Skytree `through` mode is untouched (it still burns where the head is, one cell deep).
- **Screenshots.** `docs/screenshots/chunk-5-before.png`, `chunk-5-beam-strip.png` / `chunk-5-beam-after.png`: the full-charge beam cuts tower 1 through its fifth floor, the top slides east, tips off the stump's edge and comes down across the short buildings east of it, and the beam goes on through the towers beyond. Every 6th frame from the release.

### Card 6: Look (done)

- **What's there.** `src/rules.ts`: `Grid.src` (an `Int16Array`, the original cell each slot's contents came from; `detachCluster` copies it into `CellMask.src`, `mergeMask` writes it back) and `cellLooks(view, grid, grounded?)` (pure: per intact cell its `src`, damage `stage` 0/1/2 at 66%/33% of a fresh cell, `broken` sides facing a destroyed cell or the air where one was, and `seam` sides meeting an intact cell that wasn't its original neighbour; `CELL_SIDE` is the bitmask). `src/game.ts`: `drawChunked` (from `drawBuilding`, before every old-model branch), `drawCells` (one facade draw per group of cells sharing an offset from where they came from, clipped to `clipRuns`; cells on the original outside widen the clip for the cornice, the shadow and the roofline), `cellDamage`, `tornEdges`, `crushLine`, `rubbleAt`, `dustWall`. `drawFallers` goes through `drawCells` too, so a falling or tipping chunk has the parent's facade, damage and torn edges. `kaijuDebug.chunk.buildings[].drawn` is the cells drawn this frame (null when not drawn). Tools: `node tools/chunk_look.mjs docs/screenshots/chunk-6` (the five shots and a fall strip; prints the intact pixel diff), `node tools/perf.mjs --map chunk --cut 6`.
- **Intact is the old drawing, exactly.** An intact grid with every cell in place draws `drawStructure` once with no clip. `chunk-6-intact.png` sets Demolition and Combat Drills side by side on the same frame; the tower's box differs by 0 pixels. Damage marks from the HP pool (`hpNow/hp < .68 / .34`) are off on grids; per-cell stages replace them.
- **Dropped sections keep their own floors.** This fixes card 3's note: a top that drops and merges draws from the floors it came from (its roof stays its roof), and the crush line (`seam`) is drawn along where it rests (on the stump, or on the street when nothing of the stump is left). Holes go with their cells, because they are drawn inside the group's clip.
- **Lean.** `grid.lean` (card 4) rotates the building about its base centre (plus Tokyo's `sway`, same as old buildings). The authored `b.lean` rotation is not applied to grids: `balance` already feeds it into `grid.lean`. **Performance trap:** rotating the facade drawing itself (hundreds of small rects) made the canvas rasterize each as a rotated antialiased shape and doubled the frame's raster time with a few leaning towers on screen (Chrome trace, `Commit`: 2.7s vs 1.1s over 240 frames). A leaning building is now drawn upright into its own offscreen canvas (`leanCanvas`, redrawn when its cells, HP, holes, fire or jolt change and every quarter second for window lights) and that one image is rotated. Headless tests have no offscreen canvas and rotate the drawing directly. Card 8 should keep landmark lean on the same path. `ctx` in `src/game.ts` is now `let` so it can be pointed at the offscreen canvas; nothing else reassigns it.
- **Roof props** break (`breakRoof`) when the top-row cell under them is gone or has dropped away from the roofline (`src` no longer its own), checked once a frame in `tickChunked`. Card 2's open item.
- **Rubble per cell.** Every cell broken on the grid (blows, stress, crush, the crushed rows of a landing chunk) heaps `RUBBLE.heightK x ch` onto one mound per building column (`rubbleAt`; the first cell gives `RUBBLE.min`, capped at `RUBBLE.max`), drawn over the foot of the building. It raises `groundAt` there, so chunks and tips land on it and the kaiju stands on it; no existing test moved.
- **Dust.** A `burst` per broken cell was already there (card 2); `dustWall` adds a wall of dust along every landing line (merge, break-up and tip), thicker the more cells were crushed.
- **Performance** (`npm run perf`, headless software raster, 1280x900; frames are rAF intervals so they snap to 16.7/33.3ms): Combat Drills p50 16.7ms, 36 frames over 20ms; Demolition Drills untouched p50 16.7ms, 25 over; Demolition with six buildings partly cut (`--cut 6`: notches, broken cells high up, a chewed corner, cracked cells, so several lean) p50 16.7ms, 4 and 35 frames over 20ms in two runs, against 34 for the card 5 build on the same scene. The long frames (p95/p99 of 150 to 330ms) are the dives' hitstop freezes in every build. Before the lean fix below the cut scene ran p50 33ms with about 230 frames over 20ms. Chrome trace of the cut scene over 240 frames: canvas `Commit` 1.00s and `FireAnimationFrame` 0.53s, against 1.14s / 0.59s for the card 5 build (its clipped stand-in, no lean drawn). JS time in `drawChunked` is about 0.1ms per building.
- **Found, not fixed (card 3/7).** Knocking two whole floors out at mid-height (rows 3 and 4 of the drills tower) makes the top land *off* its footprint and break up ("CHUNK CRASHED DOWN") instead of dropping onto the stump and standing; one floor out at the same height (or two at the bottom) drops and stands. Same on the card 5 build, so it's the landing rule, not drawing. `DROPROWS='[3,4]' node tools/chunk_look.mjs` reproduces it.
- **Not done / for later cards.** Rubble mounds sit in front of intact base cells (drawn after buildings), which reads as debris at the foot. The crush line draws on the street when a dropped section lost its whole stump. Card 7's pits and sinking will want `drawCells`' grounded bottom row to follow the lowered anchor. Card 8: landmarks draw through `tiered`/`drawLandmarkShape`; route them through `drawCells` with the cells outside the silhouette never drawn.
- **Screenshots.** `docs/screenshots/chunk-6-intact.png` (chunked vs old, same frame), `chunk-6-notch.png` (a notch at mid-height, cells round it cracked and broken, torn edges with slab ends and rebar; the tower leans 2 degrees over it), `chunk-6-stump.png` (a full-charge beam took the top off: the stump's cut top shows its slab edge and rebar), `chunk-6-lean.png` (the west column of the bottom two floors out: it holds and leans west), `chunk-6-drop.png` (one floor out at row 3: the top dropped onto the stump, lost a floor and stands, roof and all, on its crush line, rubble at its foot), `chunk-6-fall-strip.png` (that drop, every 6th frame).

### Card 7: Fold in the one-offs (done)

- **What's there.** `src/rules.ts`: `Grid.pit` (a `Uint8Array`, 1 per column whose ground has gone) and `Grid.pitY` (a pit is under it); `footing(b)`, now the default `ground` of `solveSupport` and `balance`, so every solve, stress check and tip check sees the pits; `intactBox(b)`; `liftable` judges a chunked building by its intact cells' box (`liftableCells`). `src/game.ts`: `pitUnder` (the chunked branch of `sinkBuildings`), `lowerFoot`, `sinkCells` (the chunked branch of `sinkAround`), `cutSetback` (and its branch in `cutLedge`), `liftCells`, `carry`, `grabbableFaller` / `grabFaller` (in `tryGrab`), and a `drawVehicle` branch that draws a carried chunk with its parent's facade (`drawCells`). `FallingCells.y0` (the fall is measured from where the chunk came free, so a parent whose foot drops under it still gets the landing energy right); `Vehicle.carried`. New knobs: `CHUNK.smallChunk` 4, `CHUNK.sinkLeanMax` 24. Test hooks: `kaijuTest.patchDrill(fields, style)` (reloads Demolition Drills with temporary `BlockDef` fields and, test-only, a city's `style()`: cleared by the next non-drill load), `sinkAt(x)`, `setLean(i, deg)`, `setback(i, x0, x1, lo, hi)`. Debug: each `kaijuDebug.chunk.buildings[]` entry also has `f` (each cell's integrity as a share of a fresh one), `pit`, `base`, `sink`, `tilt` (the authored/sunk `b.lean`), `sway` and `lifted`; `kaijuDebug.chunk.grabbed` (chunks grabbed out of the air) and `carried` (the held chunk's cells, parent, size and mass). Tests: the card-7 section of `tests/chunked.test.ts`, one or more scenarios per item. Tool: `node tools/chunk_strip.mjs docs/screenshots/chunk-7 pit,hole`.
- **Shear and pancake** needed no code: `hit()` hands a chunked building to `hitChunked` before `tryShear` / `floorWear` are reached, and its `floors[]` is empty anyway (`kaijuTest.shear` returns false on one). A heavy blow through the one row of a one-column tower breaks it and the top drops onto the stump and stands (card 3), shoved along the blow at `freeShove`: it doesn't fly off the way the old shear threw it. If playtest misses the throw, give a heavy blow its own shove.
- **Pits** (sinkholes, Paris gallery collapses, the NYC rail yard: everything that goes through `sinkBuildings`). A chunked building is never put in `yardFall`. The columns whose middle is over the pit lose their ground (`grid.pit`) and the grid is marked dirty. With some columns over it, the bottom cells there hold only through their neighbours and don't bear, so the support span shrinks: half the width over a hole leans, three quarters tips it into the hole about the edge of what still stands (the scenario tests use a sinkhole under three of four columns and a gallery front running under them). With every column over it, the whole building comes off as one chunk and `lowerFoot` drops its foot to the pit floor *as the terrain has it* (`groundAt` under its columns, the shallowest), so it falls in, crushes rows by the depth it fell (card 3's rule: a 90px sinkhole costs the 11-floor drills tower two floors, a 4-floor building none) and stands down there, still a building. The pit marks are cleared once it stands on the pit floor. **Old-model bug, not touched:** `openSinkhole` adds the pit first and then passes `groundAt(cx) + SINKHOLE.depth` as the floor, so old-model buildings sink twice the sinkhole's depth; the chunked path ignores the `floor` argument for that reason. Plain `caveIn` (subway, catacombs, garages) never opens a pit under a standing building (it clips at their walls), old model or chunked, so it needed nothing.
- **Soft ground (Mexico City `sinking`, `sinkAround`).** A chunked building sinks the same `TW.sinkStep` (until `sinkMax` of its height, then no deeper) and leans `LEAN.sinkStep` toward the slam (or further the way it already leans), up to `CHUNK.sinkLeanMax`. There is no `LEAN.topple` / `sinkMax` kill: `balance` feeds `b.lean` into the centre of mass (card 4), and the building tips once that is past the edge of its base: a narrow tower sooner than a wide one (the drills' 11-floor, 4-wide tower at about 21 degrees, a dozen slams with an authored 8). **The sink damage is spread evenly** over the intact cells (`sinkDamage / cells`, shape `'ult'` over the whole grid), the same share of integrity it took from the old pool. As a `'slam'` on the bottom rows it broke two or three base cells per step (`sinkDamage` 30 against the drills tower's 14-HP cells), the tower dropped and re-merged a floor at a time, and it was ground into the street without ever leaning far enough to tip.
- **Lean.** Card 4 already offsets the centre of mass by `b.lean`, and card 6 draws it. The scenario: an authored 8 degrees holds and leans; sinking adds to it, even when slammed from the other side, until it tips the way it leans.
- **Tokyo setback collapse.** The finale's `cutLedge` now has a chunked branch, `cutSetback`: the cells over the ledge between the tier below and the ledge's old top go (unpaid, `'impact'`, like the old cut), and support and tipping decide what that does to the tiers above. Landmarks aren't gridded until card 8, so in the game today the branch is unreachable: the scenario drives `cutSetback` on the drills tower (three quarters of two floors out: the top hangs off the last column and tips west about row 3). Card 8 should run the Tokyo finale on a chunked copy of the Tokyo Tower level and check that `perchesOf` / `surfaceBelow` still find the right ledges after the cells go (the climb logic reads parts, which refit from the cells).
- **Quake-proofing and sway** work unchanged through `hit()` (`quakeKeep` under `quakeBreak`, `sway`), checked with Tokyo's style on the drills: a light blow costs the cell half, `sway` starts at `swaySeconds` and plays out, and the tower draws all its cells while swaying. `CHUNK.quakeStress` lowers the overload (pure check).
- **Hong Kong dominoes** apply through `crushSpan` (card 4): with Hong Kong's style, the east tip's third victim loses about 70 HP against 41 by default; the first is the same.
- **Fire** needed no code (card 2's `'fire'` shape, card 1's `standing` swaps). The scenario: 25 seconds of burning damages and breaks cells only in the top half; once nothing stands, the blaze is gone.
- **Lifting.** `tryGrab` lifts a chunked building with `liftCells`: every intact cell comes off the grid into one mask (`detachCluster`), is paid as lost (`loseCells`, so the building pays exactly its value once, whatever was broken before), and is carried as a building vehicle sized to the mask's box, with mass `cells × cw × ch / liftMassArea` (clamped to 1..`liftMassRange[1]`, so a two-cell chunk is lighter than the old minimum of 3). No shards or plate, like the old lift; the latch is recorded in `chunkLatched` without `chunkDown`'s events. A notched building lifts as what's left (box and mass), and a building ground down to its bottom floor is under `liftHeight`, so any stage can pick it up.
- **Grabbing chunks (open question 1, settled as the card said).** A falling chunk that isn't tipping can be grabbed when it is within reach anywhere from the kaiju's head down to the street in front of it (a chunk dropping onto its own stump stops above street level, so the street-level grab box never reaches it): at any stage with `CHUNK.smallChunk` cells or fewer, otherwise at Stage 3 under `liftHeightStage3` / `liftWidthStage3`, else `TOO HEAVY`. Its cells are paid as lost and it becomes a held, throwable building vehicle (`carried`). Chunks are only in the air for a fraction of a second, so it's a timing grab; there is still no "chunk lying in the street" to pick up, because a landing either merges or breaks up. Tipping chunks can't be grabbed.
- **Not done / for later cards.** Card 6's "found, not fixed" (two whole floors out at mid-height lands the top off its footprint) is still open. Thrown carried chunks land as the old `flat` building wreck, not as rubble cells. A partly pitted building's cells over the hole still draw at street level, hanging over it (the pit is drawn under them). `patchDrill`'s style override is test-only and changes every `style()` read (city props, moods), so keep it to the drills. The rival still doesn't aim at supports (open question 4).
- **Screenshots.** `docs/screenshots/chunk-7-pit-strip.png` / `chunk-7-pit-after.png` (a sinkhole under the whole tower: it drops in, loses two floors and stands in the pit) and `chunk-7-hole-strip.png` / `chunk-7-hole-after.png` (under three of its four columns: it tips west into the hole). Every 6th frame.

### Card 8: Landmarks (done)

- **What's there.** `src/rules.ts`: `gridded()` now takes landmarks (`landmark` with or without parts; a landmark without parts is a plain grid). `Land` on `Grid.land`: the authored `parts`, `void` (slots outside the silhouette), `owner` / `owns` (who owns each void slot), `pieces` (per real cell, the authored parts cut to what it owns) and `lean0`. `Grid.cells` is the real cell count: points, `destruction()`, the down latch and `loseCells` count it instead of `hp.length` (identical for ordinary grids). `makeLand`, `mergeParts` (exported: merges rects that share an edge), `maskParts(b, mask)` (a chunk's silhouette, pure), `createBuildings(specs, {chunked, skip})`. `cellLooks` treats a side whose original neighbour is void as an outside face (no torn edge). `src/game.ts`: `landClip` (the clip for a landmark's cells, used by `drawCells` in place of `clipRuns`), `drawnParts` reads the authored parts, `settle` measures a landmark's lean from `lean0`, `loadBlock` skips the Eiffel finale tower, test hooks `kaijuTest.chunkAll(on)`, `landmarks()`, `oldParts()`, and `window.__kaijuChunkAll` (the harness sets it from `KAIJU_CHUNK_ALL=1`). `kaijuDebug.chunk.buildings[]` masks show void slots as `_`, plus `land` and `label`. New knobs: `CHUNK.landmarkCover` .5, `CHUNK.landmarkMaxCols` 8. Tool: `node tools/chunk_landmarks.mjs docs/screenshots/chunk-8 [names]`.
- **The grid is the footprint, street to `b.h`** (not the bounding box over crowns and spires): rows and `ch = b.h / rows` stay what every earlier card assumed. A cell is real where the solid authored parts cover at least `landmarkCover` of it (sampled 8x8). Everything of the silhouette outside real cells (void slots, and crowns and spires over `b.h`, which count as the top row) belongs to an owner: a void slot to the nearest real cell in its row, else the nearest below it in its column, else the nearest anywhere. That owner carries those pieces in its hitbox (`pieces`) and in its drawing clip (`owns`; the top row's clip also reaches 260px up, for crowns and spires). So the hitbox keeps the authored edges, spires stay `spire` (hit-only) and go with the cell under them, and nothing of the drawing is lost. Columns go up to `landmarkMaxCols` (a 266-wide landmark has 5, the Empire State finale 8).
- **Untouched is exactly the old landmark.** While every real cell is in place (no `src` moved, nothing in a void slot, nothing in the air) `partsFromCells` returns the authored parts themselves and `drawCells` draws `drawStructure` once, unclipped. Damaged, the parts are each intact cell's pieces moved with the cell (`src`), merged. Asymmetric silhouettes (the Empire State's setbacks, the Opera House, Radio City) used to read a lean from `balance`; the drawn lean is now measured from the untouched value (`lean0`). A landmark with an authored `lean` (the Catedral Metropolitana's 3.2 degrees) draws the 1.4 degrees `balance` gives it, not the old model's 3.2 rotation (card 4/6's rule for grids).
- **Slim shafts.** Sydney Tower's 14px shaft and El Ángel's column are under half a cell, so their turret and Victory came out as free cells and dropped at load. `makeLand` joins every free piece to the street down the column under it whose slots the silhouette covers most (those slots become cells). Sydney Tower is 13 cells: a 1-wide column with the turret on it.
- **Shapes.** `shape` landmarks need nothing special: `drawLandmarkShape` draws through `drawStructure`, which `drawCells` clips per group of cells, and falling and tipping chunks draw through `drawCells` too, so a chunk shows the shape's piece for its region (the dome on the Customs House, the angled crown on the Bank of China). The old `v.chunk={shape,H,cut}` path is still only for old-model shears.
- **Kept on the old model.** The Tour Eiffel finale tower (`finale.legs`): its three breaks rewrite its authored parts, and `drawEiffel` draws from `hitParts`. Card 9d should rebuild those breaks as cell cuts (`cutSetback` style) and then drop the skip in `loadBlock`. Bridge towers (`btower`), the upper deck (`updeck`) and pylons are not landmarks and keep their parts (`gridded` refuses non-landmark parts). They're drawn by their own functions ahead of the grid path anyway.
- **Every level as a chunked copy.** The test `chunked copies of every level` loads all 70 campaign levels with `chunkAll`: 50+ landmarks, each gridded, standing still for a second untouched, with exactly its authored parts and no lean (the Catedral Metropolitana keeps a lean, from its authored `tilt`). The Chrysler scenario cuts a chunked copy of NYC level 5 (Grand Central) with a level beam line: the stump's parts equal `clipParts(authored, cut)` to the pixel, the stepped top leaves as one chunk, slides east and tips. The hinge row takes card 4's hinge damage; everything under it is unchanged.
- **City landmark tests on chunked copies** (`KAIJU_CHUNK_ALL=1 node --experimental-strip-types --test <files>`): 32 files (every city's act, scaffold, secret, landmark and boss tests, plus `hitbox` and `climbing`) pass 454/454 as shipped. With every building chunked, 420/454 pass (the same 34 fail on the final build as on an earlier one). The failures are old-model expectations card 9 has to port, not broken landmarks: topple direction and reach (lean topples, the Catedral across the Palacio, El Ángel, flank towers onto targets, the container stacks), `shear`/`smash`/`hpNow` hooks that assume one hp bar (sf-fixes "Sheared landmarks", the Times Square ball, Grand Central, the Ferris wheel, cable-car powerhouse, sinkholes, galleries and combs, kelp, Shimbashi arches, the Skytree dampers), and the Empire finale setbacks (`cutSetback` on a grid leaves no scar decal, and the ledge drops to a 55 px cell row: 773.7 against the authored 800, so the kaiju stands ~29 px low). Setbacks need rows aligned to authored ledge heights, or cutting by authored part, in card 9b.
- **Not done / for card 9.** The rival still climbs and collides with landmark parts as they are (it reads `partHit` on `landmark||btower`, so a notched landmark stops him at the notch's parts). `chunkAll` is test-only and clears nothing on load: turn it off after use. The camera doesn't frame a tall landmark's top (Sydney Tower's turret is off the top of the view from street level), which is why the screenshots use the Customs House instead.
- **Screenshots** (`docs/screenshots/chunk-8-<name>.png`: untouched, every 12th frame from the cut, and the end; `-before` / `-after` single frames beside each): `chrysler` (NYC, a beam through the middle: the stepped top tips east off its stump), `latino` (Mexico City, Torre Latinoamericana cut high from the east: the top with its crown and spire tips west), `arc` (Paris, the Arc de Triomphe's west leg knocked out: the arch tips west about the east leg), `sensoji` (Tokyo, a floor of the pagoda knocked out: the upper tiers drop a floor and stand on the crush line), `customs` (Sydney, the Customs House cut under its dome: the dome comes off whole and tumbles west), `bankofchina` (Hong Kong, cut at half height: the angled crown comes off in one piece).

### Card 9a: San Francisco (done)

- **The switch.** `CHUNKED_CITIES` in `src/levels.ts` (`['sfo']`) is the cutover list, in route order: every level of a city on it (secret and boss levels too) gets `chunked:true`, after the power-grid pass. `tests/chunked.test.ts`'s opt-in test now pins the list and checks every level of every city against it. `tests/sydney.test.ts` re-pins sfo (`4e473e11b4986f56`) and checks that stripping `chunked` gives back the pin from before the switch (`446c99c059a28154`); the water-gates check strips `chunked` too. Later sub-cards add their city to the list and to both checks.
- **Pacing.** `tools/chunk_pacing.ts <city> [kaiju...]` (after `npm run build`) loads each route level twice, on the old model (`kaijuTest.chunkAll('none')`, new: every level old, cut-over cities too) and chunked, and counts the Heavies a kaiju standing at street level needs to reach 75%, aiming at the solid parts that come down to the street (a cantilevered or notched building is worked where it can be hit), skipping a building it can't be put beside. San Francisco, Mogurodon then Kaiban (old -> chunked Heavies): Embarcadero 75 -> 85 / 75 -> 82, Union Square 92 -> 104 / 90 -> 100, Chinatown 108 -> 107 / 108 -> 117, Nob Hill 64 -> 56 / 64 -> 51, Financial District 98 -> 55 / 96 -> 58, the Wharf 40 -> 24 / 40 -> 28, The Fault 28 -> 21 / 28 -> 23, Bay Bridge 37 -> 32 / 37 -> 32, Golden Gate 35 -> 37 / 35 -> 36. Where the chunked count is lower the probe stopped short of 75% (it ran out of buildings it could reach from the street: what's left stands on a stump or over a gap, and a player climbs to it), so those rows say little; where it reached 75% the chunked count is within about 15% of the old one. `npm run qa` agrees: every San Francisco level clears with the same kaiju and stage, in about the same time (Chinatown 98 -> 76s, the rest within a few seconds). No `CHUNK.integrity` change and no per-city field.
- **Ported behaviour.** (1) `kaijuTest.smash` on a chunked building is card 2's kill-shot (`'whole'`), not a melee hit on one cell. (2) New hook `kaijuTest.topple(i, dir)`: the old model's kill, or on a grid a one-off shove of a whole width on the centre of mass (card 4's `push`), so the next `settle` tips it over its base corner; SF Act 2's flanking tower falls onto the pyramid this way. (3) SF's runaway cable cars (`rollImpacts`): a car whose hit would have emptied the old HP pool still bowls the building over (`'whole'`) and runs on. Breaking only the cells in its rows dropped the floors above back onto the street in front of it, and every car stopped at its first house. (4) **Rubble from a cell now rises after `CONFIG.collapseDuration`** (`rubbleAt` queues, `tickRubble` heaps), when an old-model building heaps its own: heaped at once, it came up under whatever was going through the building (the cable cars rolled up their own house's rubble and parked). (5) The "Sheared landmarks" fix test cuts the pagoda with a level beam line at the old shear height (`tryShear` never runs on a grid): the stump's hitbox stops at the cut and the top leaves as one chunk.
- **`npm run qa` was already red on this branch before 9a**, at Tokyo level 7 (Asakusa and the Sumida: `City 6 block 7: gameover x=10243.58 quota=0.965`). The untouched branch head fails at exactly that x and quota, and with 9a every row from New York on is identical to the base run, so San Francisco's switch doesn't reach the later cities. Tokyo passes on its own (`QA_CITY=tyo`, all nine levels), so it's the state the bot carries into Asakusa on the full route. `qa/playthrough.json` is committed with the rows and that error. Card 9g has to get Tokyo through anyway. (`main` has three later Atomotitan commits, #210 to #212, with an old-model beam cut that conflicts with card 5's in `fireBeam`; they aren't merged here.)
- **For the next cities.** New York's tests that fail when the city is switched (checked ahead on a copy): Wall Street's flank tower toppling onto the NYSE post, the Charging Bull, the Times Square ball (One Times Square knocked down) and the ball grab, the rail-yard deck spans (towers on a span sink and come down), and the Empire State finale setbacks (card 8's note: rows don't line up with the authored ledges).

### Card 9b: New York (done)

- **The switch.** `CHUNKED_CITIES` is `['sfo','nyc']`. nyc re-pinned (`11ec83c9d0f159e2`); stripping `chunked` gives the old pin (`0104bfe600b5f113`).
- **The Empire State finale setbacks (card 8's open item), cut along authored geometry.** `trimLand(b, x0, x1, lo, hi)` in `src/rules.ts` takes the rectangle out of every intact cell's silhouette pieces (`subtractPart`): a cell left with nothing is returned to be broken, a cell the cut runs through keeps standing with what is left, and the cut is recorded per source cell in `Land.cut` so `landClip` leaves it out of the drawing (and `drawCells` never takes the untouched path once a landmark has a cut; `landIntact` is false). `cutSetback` uses it on landmark grids (cutting `hi + 16` to take the cornice off the ledge's lip) and keeps whole-cell cutting for the drills; `cutLedge` now reads the tier under a ledge from the authored parts on a grid (its hitbox parts are split along cell rows, so the second break measured 773.7 and cut nothing), and pushes the scar and holes on both models. The ledge lands exactly on the authored height (800, then 300), so both kaiju land where the old test says. `perchesOf` joins touching stretches at the same height into one ledge (a grid's parts split the 800 ledge where two cells' parts meet). A scripted cut re-bases the landmark's untouched lean (`Land.rebase`, taken in `settle`): without it, losing two west setbacks drew the whole tower leaning 3 degrees east. Screenshots: `docs/screenshots/chunk-9b-empire-break1.png`, `chunk-9b-empire-break2.png`.
- **Ported tests**, and why: Wall Street's flank tower uses `topple` (towers fall when shoved off their base, not at 0 HP); the Times Square ball and the ball grab cut One Times Square's top off with a level beam line (`tryShear` never runs on a grid; the ball's roof fixture breaks when its top cell leaves, card 6); the Charging Bull's "thrown hard" is cells broken (at least two: the one it hits and its splash), not HP taken (a 19x4 tower's cells hold about 6 HP each, so half of `BULL.throwDamage` can't come off in one blow); the rail-yard deck test now expects card 7's pit behaviour (the tower drops into the yard, loses floors landing and stands there; it isn't sunk and leaned by `yardFall`); the Empire setback test reads the stepped-in west face from the parts instead of indexing the authored part list.
- **Pacing.** The probe reaches 75% on only a few New York levels with Kaiban (the rest run out of buildings it can reach from the street: Wall Street's and Midtown's towers stand on stumps after the first chunks fall). Where it gets there: The Battery 88 -> 88 Heavies, SoHo 65 -> 64, Grand Central 60 -> 45. The qa bot, which climbs, is the better read; its times, old -> chunked: Wall Street 86 -> 66 s, Midtown 66 -> 53, 3 49 -> 47, 4 50 -> 71, 5 55 -> 47, Central Park 65 -> 84, 7 39 -> 35, 8 41 -> 45, the boss 15 -> 13; every level clears.
- **The qa bot in Central Park.** The first chunked run lost Central Park: the bot's shore rule (hold in the water, out of a firing line's reach, and shoot it) was written for Mogurodon's Tremor Slam at the Bay Bridge but ran for every kaiju. Kaiban held in the lake under the helicopters, shrank to Stage 1 and went down there (the old model's run had dodged the same trap by where the troops happened to stand). The rule now skips Kaiban, who swims on through; every other city's run is unchanged.
- **qa.** As in 9a, the full run's only failure is Tokyo 7 (Asakusa), identical to the base build's.

### Card 9c: Mexico City (done)

- **The switch.** `CHUNKED_CITIES` is `['sfo','nyc','mex']`. mex re-pinned (`44ae0ccb5194cd06`); stripping `chunked` gives the old pin (`374a15b3fd9cf538`).
- **Lean.** An authored `lean` is an offset on the centre of mass (card 7). Templo Mayor's 3 to 4 degrees move it about 12 px on a 157 px base: the blocks draw their lean and stand on it, and a blow tips them the way it drives them, not the way they lean (there is no `LEAN.topple`). Lean decides the way once sinking has added to it (card 7's sinking test, unchanged and passing). The cathedral is the same: driven over east it drops across the Palacio Nacional (a tipped chunk's landing crushes the objective through `crushSpan`, 700 -> 450 in the test), driven west it falls clear. On the old model it fell east whichever way it was struck.
- **Sinkholes.** A chunked building over an opening sinkhole goes into the pit the card 7 way: it drops to the floor, loses what the landing crushes and what is left stands down there; one only partly over the hollow keeps its foot on the street and loses what stood over it. A building no taller than the hole is deep (Calzada de Tlalpan's barricades, 67 px in a 90 px hole) is buried: broken whole (`openSinkhole`). Without that the barricades dropped in and stood there, blocking the kaiju in the pit, where the old model took them down. A toppling tower still opens the car park's sinkhole: a tipped chunk's landing goes through `crushSpan`'s cave-in like a topple's.
- **Ported tests**, and why: mex-act1's lean test (leaning blocks draw their lean and stand; shoved either way they tip that way and land) and the cathedral test (driven east it lands on the palace and hurts it, driven west it misses), both through the `topple` hook: `smash` breaks every cell of a grid (`'whole'`), so nothing is left to tip. mex-act2's El Ángel and mex-act3's sinkhole tower use `topple` for the same reason. The sinkhole test expects each building on the hollow to be gone, standing shorter on the pit floor, or (part over the edge) to have lost most of itself, and the walk out of the hole hops when it stalls (a stub left at the hole's edge). freeplay-ui walks east to Templo Mayor's exit after its sweep: on chunked buildings its quota falls during the west pass.
- **Pacing.** The probe now works a building from its far side when its Heavies stop hurting it from the near one, then skips it (Templo Mayor's ruin slab, broken down to a stump below the rubble ramp, otherwise stalled it). Heavies to 75%, old -> chunked, Tlézcatl / Kaiban: Templo Mayor 81 -> 122 / 111 -> 114 (Kaiban's probe stops at 67%), Zócalo 82 -> 95 / 102 -> 103, La Merced 54 -> 74 / 78 -> 80, Reforma 89 -> 103 / 108 -> 102, Chapultepec 42 -> 48 / 54 -> 53, Ciudad Universitaria 41 -> 35 / 51 -> 39, Tlalpan 29 -> 28 / 34 -> 30, Azteca 8 -> 13 / 9 -> 15. On Alameda the chunked probe runs out of buildings it can reach from the street (58% / 43%).
- **The qa bot on chunked buildings.** It aims at what is left of a chunked building near the street (the box round its solid parts that come down near its base, as the probe does; a `chunked` flag on each building in `kaijuDebug`), and passes over a chunked building it has worked for about 20 seconds (troops aside) without its HP dropping. Templo Mayor's slab stump under the ramp took the first run to 309 s (base 72). Old-model buildings keep their whole box and are never passed over, so cities still on the old model play exactly as before. qa times, old -> chunked: Templo Mayor 72 -> 91 s, Zócalo 78 -> 61, La Merced 50 -> 55, Alameda 61 -> 84, Reforma 85 -> 70, Chapultepec 52 -> 56, Ciudad Universitaria 45 -> 49, Tlalpan 47 -> 51, Azteca 21 -> 29; every level clears.
- **Harness clock.** `tests/helpers/game-harness.ts` started its frame clock at `performance.now()`; the game's dt is a difference of two clock readings, so its last bits depended on process uptime and a single-city qa run (`QA_CITY`) could clear a level on one run and lose it on the next (9b's Central Park). The clock now starts at 0.
- **qa: Paris 5.** The full run now loses Paris 5 (still on the old model): what a run carries out of Mexico City into Paris changed, and Paris 4 ends on 45 HP instead of 91, which Paris 5 doesn't survive. 9d converts Paris, which changes that run again; 9d has to get it through.

### Card 9d: Paris (done)

- **The switch.** `CHUNKED_CITIES` is `['sfo','nyc','mex','par']`. par re-pinned (`45cfe60510a9c9ff`); stripping `chunked` gives the old pin (`98a6f1c4f315393f`).
- **The Tour Eiffel finale tower** is gridded now (card 8 skipped it) but **pinned** (`Grid.pinned` in `src/rules.ts`): no support solve, no balance, no stress, and `refitCells` leaves its parts alone. Its breaks rewrite its parts from the authored silhouette (`EiffelState.parts`) exactly as on the old model, and the drawing and Myrmex's perches follow the same list. Unpinned, cutting the west leg tipped the whole tower west; cut along its geometry (`trimLand`), its cells (coarser than the deck and legs) took most of the first-platform deck away with the west leg while it was still drawn. The bridge towers and the NYC upper deck are now the only buildings on the old model inside a chunked city.
- **`kaijuTest.hitBuilding`** breaks a chunked building whole when the damage covers its HP (`shape` optional).
- **Ported tests**, and why: par-act2's iron test hits with single-cell `shot`s (melee splash spreads the damage over cells, so exact HP sums stop adding up); par-act3's gallery cave-in accepts a building gone, standing shorter on the pit floor, or down to less than half; par-act3's non-Belial Free Play bot swings Heavies; par-eiffel checks the deck's geometry after the first break instead of a part count; card 8's landmark test expects the Eiffel tower gridded.
- **Growth on light attacks.** Shards drop only at the down latch (card 2), and a run of light punches rarely gets a chunked building there: the non-Belial Free Play bot was still Stage 1 at 45% destruction in Paris (Stage 2 at 16% on the old model). With Heavies both models grow alike. Worth a look before 9h makes chunked the only model (shards per cell, or at a lower fraction).
- **Pacing** (Heavies to 75%, chunked / old): Île de la Cité 0.87, Le Marais 1.42, Les Halles 0.82 (Kaiban 0.71), Champs-Élysées 0.96, Montparnasse 0.84. On Opéra, the Louvre and Les Invalides the probe runs out of buildings it can reach from the street on both models (65 / 58 / 61% old, 40 / 32 / 33% chunked); the finale has no quota. Kaiban's rows match Belial's almost exactly.
- **qa.** Every level clears through Paris 8, Paris 5 included (qa times: Paris 1 66 -> 60 s, 2 85 -> 72, 3 94 -> 61, 4 113 -> 118, 5 116 -> 76, 6 28 -> 27, 7 73 -> 91, 8 80 -> 75). The finale is a coin flip for the bot on either model: alone from full health over five random patterns (`Math.random` pinned at .55 / .65 / .75 / .85 / .95) the old model wins 4, the chunked 3, and both lose at .75, the qa default. In the full run the old model won it (116 s, 40 HP) and the chunked loses (141 s). What decides it is where Myrmex is when the Acid Deluge goes off (in the open it takes about 540 HP off him, under the first-platform deck about 125) and whether his Swarm, charged from the street out of the bot's reach, lands on the kaiju working the second section. Two bot changes (walk at him when the break waits on his health; swat a big drone cloud with Heavies) didn't move the odds and were dropped. The full run therefore stops at Paris 9 unless it is shielded (9e).

### Card 9e: Sydney (done)

- **The switch.** `CHUNKED_CITIES` is `['sfo','nyc','mex','par','syd']`. syd re-pinned (`eb2ff691ba09eeaf`); stripping `chunked` gives the old pin (`ca5cfb61b889d6c6`).
- **Ported test**, and why: syd-act3's kelp test hits with one 8-point shot: a melee blow splashes over a chunked building's cells, and a 20-point shot overflows one cell (about 16.7 HP), so neither takes exactly the blow's damage. Every other Sydney test passes unchanged.
- **The particle cap** is enforced once a frame (`capParticles` in `src/game.ts`, the oldest go first). Most spawners check `C.particleCap`, a few never did, and chunked buildings' dust keeps the list at the cap, so qa's cap check failed on Sydney 2.
- **Pacing** (Heavies to 75%, chunked / old, Myrmex): Circular Quay 0.76, The Rocks 1.37, Harbour Bridge 1.05, George Street 1.02 (Kaiban 0.82), Kings Cross 1.21, Garden Island 0.92. On Darling Harbour (49%) and Hyde Park (53%) the chunked probe runs out of buildings it can reach from the street (old: 81% / 63%); the Opera House finale has no quota to speak of (27% / 23%). Kaiban matches Myrmex almost everywhere.
- **qa.** `QA_SHIELD=PAR9` (code and level, comma-separated) makes the kaiju unhurtable on those levels and marks their rows `shielded` (and the file's `shielded` list): it carries the full run past the Paris finale's coin flip with the state the run brings, which single-city runs don't have (they start without the run's upgrades, and on the old model the bot loses Sydney 2 or 3 that way too). The qa bot's shore hold (stand off a far-shore firing line and fire Ranged, for Mogurodon's Tremor Slam) skips Myrmex: his spit is short, and at Garden Island he stood off the tanks parked at the exit spitting at the water until he died. qa times, old -> chunked: Sydney 1 63 -> 48 s, 2 72 -> 66, 3 56 -> 72, 4 48 -> 38, 5 82 -> 72, 6 64 -> 61, 7 65 -> 78, 8 76 -> 71, 9 40 -> 42; every level clears. Hong Kong and Tokyo (still on the old model) play exactly as on the base build, to the second, and the run stops at Tokyo 7 (Asakusa) as the base build's does.

### Card 9f: Hong Kong (done)

- **The switch.** `CHUNKED_CITIES` is `['sfo','nyc','mex','par','syd','hkg']`. hkg re-pinned (`5914c6f56c4ad043`); stripping `chunked` gives the old pin (`53f92b13ea96db4b`).
- **Kwai Chung's container stacks.** A reeled chunked stack is tipped over whole (a push of its width, as `kaijuTest.topple` does) instead of broken where it stands, and a tipped chunk landing on a stack (`deco:'boxes'`) shoves it a whole width instead of `CHUNK.crushPush` (the usual falloff and Hong Kong's domino multipliers on top), so a row goes over like dominoes again: three stacks and most of a fourth from one reel in the test. Without it the reeled stack crumbled in place, and its landing only took a fifth off the next one.
- **Bun towers** spill along the blow that brought a chunked tower down (`grid.dir`) when it didn't tip, as the old model's topple did.
- **Ported test**, and why: hkg-cheungchau's spill test follows the lead bun down the lane. The first one out is the slowest, and on chunked buildings the rubble no longer kicks it on, so it stops just short of the slope. hkg-act2's dominoes test passes unchanged with the stack changes.
- **Pacing** (Heavies to 75%, chunked / old, Sargathoth / Kaiban): Yau Ma Tei 1.09 / 0.94, Temple Street 1.24 / 1.24, Nathan Road 0.90 / 1.01, Kwai Chung 1.42 (12 -> 17) / 3.89 (9 -> 35), Tsim Sha Tsui 0.85 / 0.68, Victoria Harbour 1.0 / 1.3, Mid-Levels 0.63 / 0.61, Admiralty 0.94 / 0.58. Kwai Chung is the outlier: on the old model a few of Kaiban's Heavies set off domino runs through the whole yard; on chunked buildings a run fades after three or four stacks. 35 blows is still a short level (qa 36 -> 54 s), so no re-tune. On Central the chunked probe runs out of buildings it can reach from the street (59% / 37%).
- **qa** (Paris 9 shielded): every Hong Kong level clears. Old -> chunked: Hong Kong 1 46 -> 55 s, 2 66 -> 69, 3 70 -> 69, 4 36 -> 54, 5 73 -> 80, 6 218 -> 220, 7 52 -> 64, 8 48 -> 60, 9 45 -> 52. Tokyo (still on the old model) plays exactly as on the base build, and the run stops at Tokyo 7 as it does there.

### Card 9g: Tokyo (done)

- **The switch.** `CHUNKED_CITIES` is every campaign city (`['sfo','nyc','mex','par','syd','hkg','tyo']`). tyo re-pinned (`0f3a3fbc42d58da4`); stripping `chunked` gives the old pin (`7b13fb97c6e06b6a`).
- **Shinjuku's resonance.** The blow after a tower's dampers fail breaks a chunked tower whole (the old model's 4x-its-health blow took it to 0; spread as a melee splash it broke a few cells). A quake-proof tower whose dampers hold takes a one-cell gouge per Fission Beam firing instead of a cut through (`cutBeam`): one full beam sliced a tower down with its meter half full. Once the dampers fail it cuts as deep as its charge.
- **`kaijuTest.strikeBuilding`** breaks a chunked building whole when the blow covers its HP, as `hitBuilding` does (Shimbashi's arch test).
- **Tests.** Every Tokyo test passes unchanged with the above (128).
- **Pacing, first measured: badly off.** The probe's reach (destruction when it runs out of buildings its Heavies still hurt; old -> chunked, Atomotitan / Kaiban): Shibuya 47 -> 31 / 22%, Shinjuku 57 -> 35 / 43%, the Shinkansen line 59 -> 46 / 49%, Asakusa 78 -> 51 / 44%, Ichigaya 75 -> 59 / 66%. Every skip on Shinjuku was a placement failure, none a building the Heavies stopped hurting: the kaiju breaks a tall quake-proof tower's near column at street level, the floors above stand on over the gap (the tower still stands on its other columns), and the probe and the qa bot aimed at what was left within 60 px of the street, behind that overhang, where the kaiju is pushed back out.
- **Re-measured, aiming at what is in reach** (parts that come down to within the kaiju's height and 30 px of the street; `REACH` in `tools/chunk_pacing.ts`): every Tokyo level reaches 75% (Kaiban's Shinjuku 72%). Blows to 75%, chunked / old, Atomotitan / Kaiban: Odaiba 1.05 / 1.02, Shimbashi 1.21 / 1.16, Akihabara 1.07 / 1.24, Shibuya 1.45 / 1.44, Shinjuku 2.15 / 2.11, the Shinkansen line 1.62 / 1.46, Asakusa 1.11 / 0.93, Ichigaya 1.10 / 1.10, Tokyo Tower 1.0. On Shibuya, Shinjuku and the Shinkansen line the old model's probe stops at 47 to 66%, so their ratios overstate. Shinjuku's 2.1 is the high end of the campaign, but it's the stronghold built around quake-proof towers, and the qa bot clears it in 110 s (132 on the old model); `CHUNK.integrity` stays as it is.
- **The qa bot and undercut towers.** The bot aims at a quake-proof tower's in-reach box only after getting stuck more than 30 px short of its base spot (`undercut` in `tests/qa-playthrough.ts`). Aiming at the in-reach box from the start lost Shibuya: the bot walked onto a tower's dropped stump and swung at it from on top (its HP sat at 149 for 17 s), and a helicopter and police patrols shot it down. Military fire, not crush damage: a damage trace puts the HP lost on Shibuya on military hits, not landings, so `CHUNK.crushKaiju` stays uncapped. Aiming at the reach box everywhere changed San Francisco's run (it then lost Fisherman's Wharf), so it's limited to quake-proof towers.
- **qa.** All 63 levels, the campaign and the ending pass, with the Paris finale shielded (`QA_SHIELD=PAR9`, see 9d). Every level before Tokyo plays as in 9f. Tokyo: Shibuya 94 s, Shinjuku 110 s (132 old), and Ichigaya clears (82 s; the old model's run loses it).

### Card 9h: everything else, and the old model deleted (done)

- **The switch.** `createBuildings` grids every building `gridded()` accepts, on every block: Free Play, the fixture cities, Combat Drills, Water Drills and the boss arenas. `BlockDef.chunked`, `CHUNK_DRILL` (the Demolition map; Combat Drills is the sandbox now), `CHUNKED_CITIES`, `kaijuTest.chunkAll` and `KAIJU_CHUNK_ALL` are gone. `tests/sydney.test.ts` pins every city at its pre-cutover value again (the chunked flag was all that differed).
- **Deleted.** `canTopple`, `toppleSpan`, `FEEL.toppleMinHeight` / `toppleKick`, `landTopple`, the topple update and its drawing (`drawFallen`, the 1/2 topple phases), `tryShear`, `wearFloor`, `floorAt`, `floorHeightOf`, `floorStack`, `floors[]` / `floorMax`, `FLOORS.shear*`, `Y.creakSeconds` / `creakChain`, the `shear` test hook, and `Building.topple` / `tilt` / `tiltV` / `toppleUlt`. A building with no grid (tiny ones, props, utility roles, the bridge towers and the upper deck, authored non-landmark parts) keeps a plain HP pool and comes down where it stands. `FEEL.toppleAccel` / `toppleUnitFactor` stay: tipping chunks use them.
- **Bugs found on the way.** (1) What an Ultimate set loose (a dropped chunk, a tipped top, stress failures after it) crushed as ordinary damage and refilled the meter: `Grid.ult` and `FallingCells.ult` now carry the blow's source through `dropCluster`, the tip, `breakUp`, `landTip`, `gravityCells` and the down latch. (2) `escalate()` set its banner in the same frame as the blackout's, overwriting it; it queues now (`announceLater`). (3) Atomotitan's plates fed on `hpNow<=0`, which a boss beam's line cut never reaches: they feed once per building he takes past the down latch (`gone` / `felled` in `src/rival.ts`), not for a stump the kaiju had already brought down. (4) `liftable`'s grid path had lost the "landmarks are never lifted" rule, so since 9a a small campaign landmark came up at Stage 3; restored.
- **Ported tests**, and why (the fixture city `nyc-classic`, which `bootCampaign` defaults to, is chunked now, so most of these were NYC tests):
  - feel.test's real-loop topple test is the chunked version: a heavy lands with hitstop and breaks cells; a short building comes down where it stands; `kaijuTest.topple` turns a chunk over and it crushes its neighbour. The span unit test went with `toppleSpan`.
  - city.test's creak test: heavies bring the first tower east of the plaza down and the destruction feeds the rampage.
  - river.test's shear test and terrain.test's pancake and floors tests are deleted (the cell model's versions are in chunked.test).
  - A blow's splash over cells can exceed its nominal damage, and a cell caps what it pays: phase5's quake check is "under a light hit", kaiban's gore check is "more than a barge", movement's slam-vs-pound compares the config values.
  - A chunked stump stops a run-up: kaiban's running-start test counts extra rams only after a real run-up. phase5b's tunnel clears the first drill building and starts at Stage 3.
  - Military fire killed the kaiju in long loops it had survived when buildings fell faster: atomotitan-moves shields it; myrmex-swarm watches hurt frame by frame; sargathoth-snare boots fresh per mode.
  - par-act2's Free Play Tlézcatl run is shielded: its stand-and-punch bot sat under fire on stumps long enough to die short of the Étoile (heavier rounds, 134 HP taken against 33 on the old model). It checks the level plays through; the qa bot clears the campaign's Champs-Élysées.
  - rules.test's persistence check allows the cell splash (a 20-point blow on a 60 HP building leaves it between 0 and 60); sf-act1's quota loop destroys buildings rather than setting `rewarded`.
  - belial-deluge checks corrosion keeps eating only while some is left; Atom Rave's planted tolerance is 6 px; atomotitan-boss's plate test uses a one-floor building (cut through: fed once) and a tower (notched: not fed).
  - mex-act1/2, hkg-act2, hkg-cheungchau, nyc-act3, tyo-tower and sf-fixes lost their topple / floors / shear asserts for the grid equivalents.
- **qa.** The Ultimate fix changed the run: 9a to 9g's runs had chained Ultimates off their own debris. Three bot fixes followed (`tests/qa-playthrough.ts`): at Bay Bridge the Ultimate's waves had always sunk the carrier, and the bot's own route there rolled (S the frame after a run is Run + S) and then walked off the flight deck; at New York 2 Kaiban stood on a stump above the stronghold punching the air, so at an objective but above its top the bot pounds down. Ichigaya (Tokyo 8) was won on chained Ultimates (with the refill restored it plays exactly as in 9g; the old model lost it too): Atomotitan meets its walkers and tanks on an empty meter and goes down, so it is shielded with the Paris finale (`QA_SHIELD=PAR9,TYO8`). The bot is a smoke test, not a balance verdict.
- **Still open.** Light attacks yield few shards on chunked buildings, so growth on a light-only run lags (see 9d's note). The Paris finale and Ichigaya are shielded in qa; Ichigaya may want a look in a real playtest now Ultimates no longer chain.

