# Sydney rework plan (campaign redesign, city 5)

**Status: cards 1 (scaffold), 2 (the bloom), 3 (Act 1), 4 (Act 2), 5 (Sargathoth's boss kit), 8 (Bondi), 6 (Act 3) and 7 (the Opera House) done: the rework is complete.** The user settled the three big questions (the Opera House arena, both break conditions, Bondi); the smaller ones take the defaults under "Open questions" unless the user says otherwise. The eight work cards are at the end of this file. In: the city entry (Myrmex forced, Sargathoth the boss), the nine placeholder route levels and Bondi, Hyde Park's two exits and the rejoin, the `syd-classic` fixture city, the wind made truly opt-in, `tests/syd-scaffold.test.ts`, the retargeted tests, 55 route levels. Card 2 adds `BLOOM`, the `bloom`/`snares`/`snaresAuto`/`bloomOn` fields and neutral snares. Card 3 adds the real Act 1 (`wharves`, `nests`, `hangers`, the signal station). Card 4 adds the real Act 2 (`thermals`, `tram`, `bats`, Town Hall). Card 5 adds `SARGATHOTH_BOSS` (his kit wherever he is the rival). Card 8 adds Bondi (`surf`, `icebergs`). Card 6 adds the real Act 3 (`kelp`, `gunfire`, Fleet Base East). Card 7 adds the Opera House finale (`OPERA`, `finale.tide`, `finale.holdfast`).

Sydney gets the treatment San Francisco, New York, Mexico City and Paris got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block). Today it is the five placeholder districts from route shuffle card 2 (The Rocks, George Street, Barangaroo Bastion, Harbour Bridge Assault, Myrmex Arena; 4/6/8/8/4 screens, `docs/ROUTE_SHUFFLE.md`).

## Fixed decisions

- **Playable kaiju: Myrmex.** Beating him at the Tour Eiffel unlocks him. Sydney sets `kaiju:'Myrmex'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`). His player kit (Venom Bomb, Sting Dive, The Swarm, the wing-beat jumps and glide, poison, venom pools) and all three stages of art are already in.
- **Boss: Sargathoth.** The redesign rule makes each city's final boss the next city's kaiju, and next is Hong Kong. Sydney sets `boss:'Sargathoth'`. Beating him unlocks Sargathoth and Hong Kong through `conquerCity`.
  - Sargathoth has no boss kit (`KAIBAN_BOSS`, `TLEZCATL_BOSS`, `BELIAL_BOSS`, `MYRMEX_BOSS` exist). `SARGATHOTH_BOSS` is its own card, the counterpart of PAR card 5. `docs/SARGATHOTH_KIT.md` already sketches him as a boss ("As the Tokyo boss: Abyssal Overgrowth", written before the shuffle moved him to Hong Kong); this plan moves that sketch to Sydney.
  - Hong Kong keeps `boss:'Sargathoth'` until the Hong Kong rework moves it to Atomotitan. Until then a campaign meets Sargathoth in both cities: the same interim state Paris was in with Myrmex.
  - Sydney's arena stops being Myrmex's; `MYRMEX_BOSS` stays as is (Tour Eiffel, Free Play).
- **Nine route levels plus one secret level**, on the shared growth curve:
  - **Act 1:** Stage 1, cap 1. The last level's crystal lifts the cap to 2.
  - **Act 2:** Stage 2, cap 2. The branch level's crystal lifts the cap to 3.
  - **Act 3:** Stage 3, cap 3, soft floor Stage 2.
- **Difficulty stays at 2.5** in `CITIES` until playtest.
- **The old five Sydney districts become a fixture city**, `syd-classic`, off the route, the way `nyc-classic`, `mex-classic` and `par-classic` did (verbatim, `wind` included). Appended after `par-classic` so no city index moves.
- **The southerly buster stays per level.** `BlockDef.wind` is already opt-in, so the reworked levels set it where it helps and leave it off elsewhere (proposal: levels 4, 6 and the secret). No gate to move.
- **Saves don't change.** Checkpoints store a position on `CAMPAIGN` and the city order doesn't move, so no `SAVE_VERSION` bump. Counts do: per-city levels `[9,9,9,9,9,5,5]`, route levels 51 → 55.

## Story thread

Paris was Belial below and the swarm above. Sydney turns it round: **Myrmex is home**, and **something is coming in from the sea**.

1. **Arrival.** Myrmex lifted off the Eiffel Tower and flew south-east. Bull ants (*Myrmecia*) are Australian: he's come home. He comes down in the harbour off Circular Quay, a young wingless ant again at Stage 1, and climbs out onto the ferry wharves under the Opera House's sails.
2. **His own kind.** The sandstone under The Rocks is full of bull-ant nests. They know him. Crack a nest and the ants pour out and go for the troops, not for him: in Paris the swarm was a neutral hazard, here it's on his side.
3. **The wings.** Act 1 is a ground ant in the old sandstone town. Act 2 is where he grows his wings (Stage 2) and the city opens up vertically: the Harbour Bridge arch, Sydney Tower, the hot updrafts off the CBD. Act 3 he owns the air.
4. **The tide (Sargathoth).** Something is fouling the harbour. Like Popocatépetl and the swarm, a **fixed schedule** (`bloom:0|1|2|3|4`, below): kelp on the bridge pylons in Act 1, washed-up kelp snares on the wharves in Act 2, a green bloom that comes ashore and wraps the buildings in Act 3. The harbour itself is turning against the city.
5. **The fight.** At Bennelong Point, with the harbour gone green round the Opera House, Sargathoth heaves himself up out of the water onto the forecourt. Air against tide: the snares own the ground, so the fight is played off it.
6. **Retreat.** At 0 health Sargathoth isn't KO'd. He lets go of the point, sinks back into the harbour and is carried out through the Heads on the current, north for Hong Kong.

## The bloom schedule

Same shape as the swarm (`swarm` in Paris) and the volcano (Mexico City): one opt-in level field, `bloom:0|1|2|3|4`. No other city sets it.

| State | Levels | In play |
|---|---|---|
| 0 | default (no field) | nothing. `syd-classic` unchanged |
| 1 `fouling` | Act 1 (1–3) | green water in the harbour bands, kelp on pylons and wharf piles. Cosmetic, plus kelp-fouled boats that drift |
| 2 `snares` | Act 2 (4–6) | neutral kelp snares washed up near the water (`snares:number[]`): they catch troops, cars and the kaiju alike, one catch each |
| 3 `ashore` | 7, 8 until the target falls, the secret | snares spread up the streets on their own (`snaresAuto`); some buildings kelp-wrapped (`kelp:true`, below) |
| 4 `tide` | 8 after the target falls, 9 | the harbour goes green and rises, a banner (`THE TIDE TURNS`) |

- **Snares are neutral.** They catch whatever walks in first. That makes them a tool: lure a squad over one, or drop a car on it to jam the traffic behind.
- **Myrmex's answer is the air.** A gliding kaiju steps over a snare field; a caught one jumps free (`snarePlayerSeconds`, mash to break). Venom Bomb clouds wither a snare (it's spent without catching). The city's hazard has the playable kaiju's answer built in, the way acid answered the swarm.
- **Reuse:** Sargathoth's snares (`placeSnare`, `tickSnares`, `tangle`, the `hostile` flag that catches the player) are in. The hazard version is a config block (`BLOOM`) that places them with a neutral catch rule, not a new system.

## Myrmex's kit vs Sydney

Ratings 3/4/2/5: quick, fragile, the longest reach in the roster. He jumps higher, gets two wing-beat jumps in the air and floats down (glide with Space held); the Venom Bomb lobs a poison cloud that drifts and swells; the Sting Dive bursts into a cloud scaled by the fall; The Swarm (Ultimate) releases 40 drones; the drain dive works for him at Stage 1 and 2. So the city is built **vertical and wide open**:

- **Height pays.** The Sting Dive's cloud grows with the drop, so cliffs, the bridge arch, Sydney Tower and the sails are launch points. Every level has somewhere high to dive from.
- **Wind carries the clouds.** The southerly buster pushes Venom Bomb clouds downwind (`cloudDrift` already drifts them the way he threw; the buster adds to it on levels with `wind`). Throw upwind of a squad and let it roll over them.
- **Fragile: keep moving.** Resistance 2 means he can't trade blows with Act 3's armour. Wide harbour views and long sightlines give the Venom Bomb room; rooftops and glides are the way out.
- **The ground is the threat.** From Act 2 the bloom's snares make the street dangerous; the play is to cross it in the air.
- **Stage 1 is wingless.** Act 1 is built for a ground ant: sandstone, nests, drains, wharves. The vertical game opens up with the wings.

## Levels

Columns: screens / kind / growth `startStage-cap(capLift)` / military `tier`.

### Act 1: The old town (Stage 1, NSW Police, then the Tactical Operations Unit)

**1. Circular Quay** (7 / district / 1-1 / tier 1)
- **Route:** start in the harbour off the ferry wharves, waist-deep. Climb onto the wharves, through the Quay and up George Street's north end. The Opera House sails across Sydney Cove (`|sails`, scenery here: the boss level is there), the Customs House (`|dome`), the Cahill Expressway over the station. Police boats in the cove, ferries at the wharves, buses on Alfred Street.
- **Bloom:** state 1. Green water in the cove.
- **Reuses:** water bands, police boats, rideable boats (`XOCHI.ride`: the ferries), the drain dive, climbing, a `spawn` start in the water.
- **New:** **wharf collapse.** The ferry wharves are timber decking on piles (`wharves:[x0,x1][]`). A heavy landing or a slam on one drops the span into the harbour with whatever's on it (troops, a bus, a police car). Small kaiju can run them; a slam breaks them. The city's first lesson: Sydney is built over water.

**2. The Rocks and Observatory Hill** (7 / stronghold / 1-1 / tier 2)
- **Route:** up through the sandstone terraces and laneways of The Rocks, the Argyle Cut, to Observatory Hill. The target is the old Fort Phillip signal station on the hill, now the police command post (`art:'signal'`).
- **Reuses:** stronghold, `garrison`, flank toppling, police and the tactical unit, terrain (the hill).
- **New:** **bull-ant nests** (`nests:number[]`, config `NEST`). Mounds in the sandstone at street level. A hit cracks one and a stream of bull ants comes out and goes for the nearest troops and vehicles. For Myrmex they never sting him (his own kind); for any other kaiju (Free Play) they're neutral and sting whatever's nearest, the kaiju included. Built on the swarm's drone code (`Wasp`, `wild`) with a ground-crawling flag. The homecoming mechanic.

**3. Sydney Harbour Bridge** (7 / district / 1-1(2) / tier 2)
- **Route:** the southern approach at Dawes Point, the pylons, then the bridge itself: the deck (eight lanes of traffic and the rail line) and the arch above it. The crystal is at the top of the arch and lifts the cap to 2.
- **Bloom:** state 1. Kelp up the pylons.
- **Reuses:** elevated roadway and trains, climbing (the arch), `crystal`, `guard` at the exit.
- **New:** **hanger cuts.** The deck hangs from the arch on hangers (`hangers:number[]`). Break the hangers either side of a deck span and the span drops into the harbour, with the traffic and any train on it. The arch stays up (it's the climb), so the bridge is a level you take apart from above. Stage 1 can climb the arch; the crystal at the top is the reward for getting there.

### Act 2: The city (Stage 2, the tactical unit, then the army)

**4. Darling Harbour and Pyrmont** (7 / district / 2-2 / tier 2)
- **Route:** the convention centre, the Pyrmont Bridge (the old swing bridge), the Maritime Museum's ships and the ANZAC Bridge on the skyline. Wide open water and promenades.
- **Bloom:** state 2. The first washed-up snares along the promenade.
- **Wind:** a buster from the south.
- **Reuses:** water bands, rideable boats, the bloom's snares, `wind`.
- **New:** **thermals.** Hot air rising off the concrete and the expressway vents (`thermals:[x,w][]`, config `THERMAL`): a column that lifts a gliding kaiju. Myrmex holds Space in one and rises; chain them to cross the harbour without touching the snares. Other kaiju (Free Play) get a small lift on a jump and nothing else. This is the level that teaches the wings.

**5. George Street and Town Hall** (8 / stronghold / 2-2 / tier 3)
- **Route:** down George Street past the QVB to Town Hall and St Andrew's Cathedral, Sydney Tower over the block (`|needle`, climbable). The army holds the CBD; the target is Town Hall as its field HQ (`art:'townhall'`).
- **Reuses:** stronghold, tanks, flank toppling, climbing, the bloom's snares.
- **New:** **light rail.** Trams run down George Street on their own track (`tram:true`, config `TRAM`). A tram is a heavy rolling body: knock it off its rails and it ploughs down the street through troops and into the garrison, the way NYC's rolling bodies do. Troops ride them in as reinforcements, so cutting the line also cuts the supply.

**6. Hyde Park and Oxford Street** (8 / district / 2-2(3) / tier 3)
- **Route:** a there-and-back level. Hyde Park's fig avenues, the Archibald Fountain, the Anzac Memorial, St Mary's Cathedral (`|twin`). The crystal is under the Anzac Memorial and lifts the cap to 3. Two exits: the main route north to Kings Cross, and east along Oxford Street to the secret, Bondi.
- **Light:** dusk, the city's one evening level.
- **Wind:** a buster from the south.
- **Reuses:** `crystal`, `guard`, a mid-map `start`, two `exits`, `wind`.
- **New:** **flying foxes.** A colony of fruit bats in the park's figs (`bats:[x,w][]`, config `BATS`). Disturb the trees (a hit, a landing, a Venom Bomb) and the colony erupts into a cloud that drifts with the wind and blinds aircraft and troops in it (the `blind` rule from steam vents). At dusk they fly out on their own, once.

### Act 3: The eastern harbour (Stage 3, the full military and the navy)

**7. Kings Cross and Woolloomooloo** (8 / district / 3-3 / tier 4)
- **Route:** the Coca-Cola sign over the Cross, the El Alamein fountain, down the McElhone Stairs to Woolloomooloo and the Finger Wharf. Garden Island's cranes and the warships on the skyline.
- **Bloom:** state 3. Snares spread on their own.
- **Reuses:** climbing (the stairs and escarpment), the bloom, `wharves` (the Finger Wharf, the big one).
- **New:** **kelp-wrapped buildings.** A building marked `kelp:true` is overgrown from the harbour: it takes extra damage (Sargathoth's `tangleBuildingVuln`), and when it falls it drops a ring of snares round its footprint. The army has dug in among them. Bring one down on a squad and the snares hold whatever survives.

**8. Garden Island** (8 / stronghold / 3-3 / tier 4)
- **Route:** Fleet Base East, the navy's home: the wharves, the dry dock, the cranes. The target is the fleet base headquarters (`art:'fleetbase'`), the military's last stand in the city.
- **Bloom:** starts at 3. When the target falls, state 4: the harbour goes green, the water rises, a banner (`THE TIDE TURNS`).
- **Reuses:** stronghold, `garrison`, the full military, ships, the bloom.
- **New:** **naval gunfire.** Warships moored in the bay call fire on the kaiju (config `SHELL`): a marked circle on the ground, a short delay, a shell. It's the army's flypast counterpart, aimed at where you stand, so the answer is to be in the air when it lands. Shells hit troops and buildings too: lead the fire into the garrison.

**9. Sydney Opera House** (6 / boss / 3-3 / tier 5)
- **The approach:** two screens along the Botanic Garden's sea wall and Farm Cove, the army's last push.
- **The arena:** Bennelong Point. The forecourt and the Monumental Steps, the sails (climbable roofs at three heights), the harbour on both sides. Sargathoth comes up out of the water when the kaiju crosses the wake line.
- **His fight (the boss kit card):** slow, heavy, anchored. He lays snares across the forecourt, Kelp Lines the kaiju (out of the air too: jumping the line is the counter), reels it into Undertow range, and anchors in the water (Holdfast) to heal.
- **Breaks: tear the holdfast.** Each break needs **both**: his health down to the break fraction, **and** his holdfast torn loose while he's anchored (`bossHoldfastBreak` damage dealt in one anchoring). Whichever lands second triggers the break, the counterpart of the Tour Eiffel's legs. While he's anchored he heals, so the pressure is on.
  - **The tide rises each break.** The water comes up the forecourt in steps: the first break floods the forecourt (snares everywhere, the steps and sails are dry ground), the second floods the steps (the sails are the only footing), the last stretch is the sail tops with the harbour round them. Each stage pushes Myrmex higher, onto the perches, which is where his kit works best.
  - **Other kaiju (Free Play).** Holdfast tearing is just damage, so anyone can do it; a fragile kaiju has to dart in and out.
- **Reuses:** the `finale` machinery (`wake`, `breaks`, `retreats`), perches (`finale.perches`), water bands, Sargathoth's snares and tangle.
- **Finale:** at 0 health he lets go of the point and sinks. `conquerCity` unlocks Sargathoth and Hong Kong.
- **New:** **Sargathoth's boss kit** (its own card) and **a rising-tide finale**: an opt-in `finale.tide` that floods the arena in steps on each break, with an opt-in `finale.holdfast` break condition. Tests: HP alone never breaks, a torn holdfast alone never breaks, both together do in either order, and no other finale picks them up.

### Secret: Bondi (5 / district / 3-3 / tier 5, `secret:true`, `after:'Hyde Park and Oxford Street'`)

**The idea: surf.** A short playground level built round a set piece, like Coney Island, Xochimilco and Versailles, not a military push.
- **Getting there:** grow to Stage 3 at Hyde Park and take the east exit along Oxford Street to the beach. It brings you back on the Eastern Suburbs line to rejoin at Kings Cross, so the main route skips nothing.
- **Route:** Campbell Parade, the beach, the Bondi Icebergs pool on the southern headland, the surf club.
- **Bloom:** state 3 (snares in the wrack line).
- **Military:** tier 5 but light: police, a couple of helicopters, the surf lifesavers' rescue boats.
- **New:**
  - **Sets of waves.** Waves roll up the beach on a cycle (config `SURF`): each set washes up the sand, carries troops and cars and parked boats with it, and drags them back out. A rip in one channel pulls anything in it out to sea. Time a slam to the set and the wave does the clearing.
  - **The Icebergs pool overflows.** Breaking the headland pool's wall sends a sheet of water across the promenade, a one-shot wave.
- **Tests:** waves carry units up and back; the rip drags; none of it appears elsewhere.

## Open questions

1. **Boss arena.** Settled: the Opera House at Bennelong Point, with a rising-tide finale (built on Azteca's `finale.flood`). The Harbour Bridge is level 3.
2. **The break condition.** Settled: both. Each break needs the HP fraction and a torn holdfast, in either order.
3. **The secret.** Settled: Bondi (surf).
4. **Exit geography.** Default: Hyde Park's east exit goes to Bondi and the west exit to Kings Cross. In reality both roads run east, so this takes some licence.
5. **Bull ants for other kaiju.** Default: neutral for everyone but Myrmex (they bite the nearest thing, the kaiju included).
6. **Night level.** Default: Hyde Park at dusk; the flying foxes fly out once on their own.
7. **Act 1 stronghold target.** Default: the Observatory Hill signal station.
8. **Military flavour.** Default: NSW Police and its tactical unit in Act 1, the army from Act 2, the navy as Act 3's set piece (the existing warships). Existing units, recoloured; no new unit art.
9. **Myrmex Stage 2 art.** Settled: done long ago. The README heading saying "just started" was stale and is fixed.
10. **Sargathoth's Stage 3 art.** Settled: done. The kit doc's "in progress" heading was stale and is fixed.

## Shared notes (every card)

Each card stands alone: start a session with the card's text. Read this whole file first, then `docs/PAR_REWORK.md` for the systems it reuses (and `docs/MEX_REWORK.md`, `docs/NYC_REWORK.md` behind that). For Sargathoth's moves, `docs/SARGATHOTH_KIT.md`.

- **Order.**
  - Card 1 (scaffold) blocks everything.
  - After it: cards 2 (the bloom), 5 (Sargathoth's boss kit) and 8 (Bondi, minus its snares) can run in parallel.
  - Card 3 (Act 1) needs only card 1 (state 1 fouling is cosmetic; card 2 adds it if card 3 lands first).
  - Card 4 (Act 2) needs cards 2 and 3.
  - Card 6 (Act 3 levels 7–8) needs card 2 and card 3's `wharves`.
  - Card 7 (Sydney Opera House) needs cards 2, 5 and 6.
  - They all touch `src/game.ts` and `src/levels.ts`, so expect small merges when cards run in parallel.
- **Tests.** `npm test` builds and runs everything.
  - A full run rewrites `qa/stress.json` timings. Revert that file unless the change is intended.
  - The river test `pulls a whole train out of a pit` is flaky under full-suite load. Re-run it alone if it fails.
  - Run `npm run qa` when a card changes the route or level contents the QA playthrough checks, and commit the new `qa/playthrough.json`. Myrmex is forced in Sydney, so the QA bot plays him here: if he dies to something the bot can't handle, give the bot a Myrmex-only rule the way Paris gave it Belial-only ones, and note it.
- **Opt-in rule.** Every new behaviour is an opt-in `BlockDef` field or config block, documented where the `BlockDef` type lives in `src/levels.ts` (or beside the config block in `src/config.ts`), with a test that no other level picks it up. SF, NYC, Mexico City, Paris, `nyc-classic`, `mex-classic`, `par-classic` and `syd-classic` must stay byte-identical, and HK and Tokyo must not change. `tests/sydney.test.ts` pins every city's data hash; a card that changes Sydney's levels re-pins `syd` only.
- **Myrmex is forced, other kaiju still matter.** A campaign plays Myrmex here, but Free Play lets any unlocked kaiju into any conquered city. Every mechanic has to work (or harmlessly not apply) for the others. Each card's tests include one non-Myrmex run of its level.
- **Stage 1 Myrmex is wingless in the art**, but his jump, wing-beats and glide are the same at every stage in the code. Act 1 is still built for the ground; don't gate anything on wings.
- **Seeing it in the browser.**
  1. `npm run build`, then serve `dist/`.
  2. In a Playwright init script, set `window.__kaijuTest=true`. This exposes `kaijuTest` and `kaijuDebug`.
  3. Seed `kaiju-arcade:permanent:v3` (`emptyPermanent()` with every `KAIJU` unlocked) and `kaiju-arcade:campaign:v3` = `{version:3,id:'s',initials:'TST',kaiju:'Myrmex',city:CAMPAIGN.indexOf('syd'),banked:0}`. All of these are importable from `/campaign.js`.
  4. Reload, click `#continue` then `#begin-city`, then `kaijuTest.goto(blockIndex, x)` / `kaijuTest.teleport(x)`.
  5. Sydney block indices after card 1: 0 Circular Quay, 1 The Rocks and Observatory Hill, 2 Sydney Harbour Bridge, 3 Darling Harbour and Pyrmont, 4 George Street and Town Hall, 5 Hyde Park and Oxford Street, 6 Kings Cross and Woolloomooloo, 7 Garden Island, 8 Sydney Opera House, 9 Bondi.
  6. The old districts: `kaijuTest.gotoCity('syd-classic', block)`.
- **Screenshots.** Save before/after shots to `docs/screenshots/` (`syd-<card>-*.png`).
- **Docs.** Each card marks itself done in this file's Status line and adds a "notes for later cards" line under "Done: notes for later cards" (create the section with card 1), and adds its README entry the way the Paris cards did.

---

## Card 1: Scaffold — the city entry, the route and the `syd-classic` fixture

**Done.** Notes for later cards are under "Done: notes for later cards".

**Goal.** Sydney is laid out the redesign way: nine route levels and one secret level, as placeholders with the right names, sizes, kinds, growth, tiers, exits and rejoin. Myrmex is forced, Sargathoth is the boss, and the old five districts survive as an off-route fixture city. *Blocks every other card.*

**Read first.** PAR card 1 (`docs/PAR_REWORK.md`), which this copies step for step: `PAR_CLASSIC`, `tests/par-scaffold.test.ts`. Sydney has no style-gated twist to move: the southerly buster is already the per-level `wind` field.

**Do.**
- **City entry** (`CITIES` in `src/levels.ts`, `id:'syd'`): add `kaiju:'Myrmex'`, change `boss` to `'Sargathoth'`. Leave `difficulty:2.5`, the mood, palette, material and style.
- **The `syd-classic` fixture.** Move today's five `SYDNEY` blocks verbatim (`wind` included, the arena still named `Myrmex Arena`) into a `SYD_CLASSIC` array. **Append** a `CITIES` entry `id:'syd-classic'`, `name:'Sydney (classic)'`, `code:'SYD'`, `boss:'Myrmex'`, same difficulty, colours, mood, `style:'syd'`, no `kaiju`, and append `SYD_CLASSIC` to `LEVELS` at the same index, after `par-classic`, so no city index moves. Not in `CAMPAIGN`, Free Play, the map or records.
- **The nine plus one placeholders** (`cityLevel('syd', …)` with a simple pattern; the act cards replace them):

  | # | Name | Screens | Kind | Growth (start-cap(lift)) | Tier | Notes |
  |---|---|---|---|---|---|---|
  | 1 | Circular Quay | 7 | district | 1-1 | 1 | |
  | 2 | The Rocks and Observatory Hill | 7 | stronghold | 1-1 | 2 | |
  | 3 | Sydney Harbour Bridge | 7 | district | 1-1(2) | 2 | crystal |
  | 4 | Darling Harbour and Pyrmont | 7 | district | 2-2 | 2 | |
  | 5 | George Street and Town Hall | 8 | stronghold | 2-2 | 3 | |
  | 6 | Hyde Park and Oxford Street | 8 | district | 2-2(3) | 3 | there-and-back, two exits |
  | 7 | Kings Cross and Woolloomooloo | 8 | district | 3-3 | 4 | |
  | 8 | Garden Island | 8 | stronghold | 3-3 | 4 | |
  | 9 | Sydney Opera House | 6 | boss | 3-3 | 5 | rival Sargathoth (shared moveset until card 5) |
  | ★ | Bondi | 5 | district | 3-3 | 5 | `secret:true`, `after:'Hyde Park and Oxford Street'` |

  - Act 3's soft floor is Stage 2, as in the other cities.
  - **Hyde Park's exits:** `exits:{west:'Kings Cross and Woolloomooloo', east:'Bondi'}`, a mid-map `start`. Bondi rejoins at Kings Cross.
  - No placeholder sets `wind`; the act cards add it (levels 4, 6 and Bondi).
- **Tests that move.**
  - `tests/myrmex-boss.test.ts` fights in Sydney's arena (`gotoCity('syd',4)`, twice): point it at `syd-classic`.
  - `tests/sydney.test.ts`: the city-entry asserts (boss, `kaiju`), the wind tests (`gotoCity('syd',b)`, "George Street blows west", the every-city wind loop), the arena test and the landmark/shape tests: point the level-content ones at `syd-classic` and update the entry asserts. Add a `syd-classic` check that putting back `id:'syd'`, `name:'Sydney'` reproduces the old `syd` hash `c48377034c91970d`, and pin the new `syd`.
  - `tests/terrain.test.ts` (Sydney's gentle terraces, `cityIndexOf('syd')`): point it at `syd-classic`.
  - The `ORIGINAL` placeholder lists in `tests/campaign.test.ts`, `tests/city.test.ts`, `tests/exploration.test.ts` and `tests/phase5.test.ts`: `'syd'` → `'syd-classic'`.
  - `tests/campaign.test.ts`: route bosses (Sydney → `'Sargathoth'`), per-city counts `[9,9,9,9,9,5,5]`, `banked`, anything else that counts route levels; the "beating each moved boss" test (`['syd','Myrmex']` → Sargathoth, and Sargathoth now unlocks in both Sydney and Hong Kong).
  - `tests/par-scaffold.test.ts` and `tests/par-eiffel.test.ts` assert conquering Paris unlocks Sydney: still true, check them.
  - The "never changes another level" lists in `tests/mex-scaffold.test.ts`, `tests/mex-act1.test.ts`, `tests/phase5.test.ts` etc. name `'syd'`: add `'syd-classic'` beside it.
  - Search `tests/` for any other `'syd'`, `cityIndexOf('syd')`, `Myrmex Arena`, `The Rocks`, `George Street`, `Barangaroo Bastion` or `Harbour Bridge Assault` and retarget.
- **New test file** `tests/syd-scaffold.test.ts`, modelled on `tests/par-scaffold.test.ts`: the route and its one secret; each level's screens, kind, growth and tier; Myrmex forced (`kaijuFor`); conquering Sydney unlocks Sargathoth and Hong Kong; Hyde Park's exits and Bondi's rejoin; `syd-classic` off the route and keeping Myrmex as boss.
- **Counts and docs.** `tests/qa-playthrough.ts` and `qa/playthrough.json`: 51 → 55 route levels. `README.md`: 51 → 55; the Campaign rules order line ("Sydney/Myrmex" now means the city's kaiju, its boss is Sargathoth); a "Sydney rework, scaffold" entry. `QA_REPORT.md`'s "Since this report" line.

**Done when** `npm test` and `npm run qa` are green, and a fresh campaign walks Sydney's nine placeholders as Myrmex into a Sargathoth fight and on to Hong Kong.

---

## Card 2: The bloom — the schedule and `BLOOM`

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 1.** Can run in parallel with cards 3, 5 and 8.

**Goal.** Sargathoth's hazard: a per-level schedule, neutral kelp snares washed up from the harbour, Venom Bomb clouds that wither them, and the scripted turn of the tide.

**Read first.** Sargathoth's snares in `src/game.ts` (`placeSnare`, `tickSnares`, `tangle`, `isTangled`, `jammedCars`, the `hostile` flag and `playerSnared`/`snarePlayerSeconds`/`snareMash`) and `SARG.snare*` in `src/config.ts`; `docs/SARGATHOTH_KIT.md` "Kelp Snares". PAR card 2 (`swarm`, `hives`, `hivesAuto`, `swarmOn:'target'`), the shape this copies.

**Do.**
- **The level field** `bloom?:1|2|3|4` (document it). Absent means none.
- **Fouling** (state ≥1): the level's water bands drawn green-tinted with kelp on piles and pylons; boats in the water drift slowly (a cosmetic, no system).
- **Neutral snares** (state ≥2, `snares?:number[]`): placed at load at each x. A **neutral** snare catches the first troop, driving car, rival **or the kaiju** to step in, then is spent; on the kaiju it uses the hostile path (jump frees, presses shave `snareMash`). Add a third mode to `placeSnare` (owner, hostile, neutral), not a fork. Neutral snares don't count against the player's `snareCap` and have their own (`BLOOM.cap`).
- **Venom withers snares.** A Venom Bomb cloud or a Sting Dive cloud touching a snare spends it without a catch. So does any fire (Tlézcatl, burning buildings) and acid (Belial), for Free Play.
- **Spread** (`snaresAuto:true`, the `hivesAuto` counterpart): every `BLOOM.autoEvery` s a new snare washes up near the nearest water band or a `kelp` building (card 6), up to the cap, with a short ripple first.
- **The tide** (state 3 → 4, `bloomOn?:'target'`): when the stronghold target dies, switch to 4: water bands go fully green and rise `BLOOM.rise` px, the sky tints, a big shake and a `THE TIDE TURNS` banner, spread rate doubles.
- **Debug hooks.** `kaijuTest.setBloom(state)`, `kaijuDebug.bloom`.
- `BLOOM` in `src/config.ts`, every number commented.

**Tests** (`tests/syd-bloom.test.ts`):
- No other city or level sets a bloom state (pins hold).
- A neutral snare catches a troop, a car (and jams the lane), the rival, and the kaiju, once each; the kaiju jumps free.
- Venom clouds, fire and acid spend a snare without a catch.
- `snaresAuto` spreads up to the cap; `bloomOn:'target'` switches to 4 once.
- Sargathoth's own player snares are unchanged (`tests/sargathoth-snare.test.ts` green).

**Done when** the tests are green and screenshots show fouled water, a snare catching a squad, Myrmex gliding over a snare field, and state 4 (`syd-2-*.png`).

---

## Card 3: Act 1 — Circular Quay, The Rocks, the Harbour Bridge

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 1.** (Card 2's fouling shows up once it lands.)

**Goal.** Act 1's three real levels at Stage 1: the wharves, the bull-ant nests and the bridge.

**Read first.** PAR card 3 (Île de la Cité's water start and the drain dive, `DRAIN`; Le Marais' stronghold; Les Halles' crystal), the swarm's drones (`Wasp`, `wild`, `HIVE` in `src/config.ts`), the elevated roadway and trains (Bay Bridge in `docs/NYC_REWORK.md`/SF levels), climbing.

**Do.**
- **Circular Quay** (`sydQuay`, `bloom:1`): a `spawn` start waist-deep in Sydney Cove; ferry wharves; the Quay; up George Street's north end. Opera House sails across the cove as scenery, Customs House (`|dome`), the Cahill Expressway (elevated) over the station. Police boats, moored ferries (rideable, `XOCHI.ride`), drains for the drain dive.
  - **New: `wharves:[x0,x1][]`** (config `WHARF`): timber decking over water at street height. Anything stands and drives on it. A slam or heavy landing on a span, or `WHARF.hp` of damage to it, drops the span into the water with everything on it (troops drown, vehicles sink, the kaiju lands in the water band). Drawn as planking on piles.
- **The Rocks and Observatory Hill** (`sydRocks`, stronghold, `bloom:1`): sandstone terraces (terrain), laneways, the Argyle Cut, the hill. Target: the Fort Phillip signal station as the police command post (`art:'signal'`: a sandstone tower with a flagmast and signal yard).
  - **New: `nests:number[]`** (config `NEST`): bull-ant mounds at street level. A hit, a landing or a thrown object cracks one: `NEST.ants` ants pour out and crawl (ground only, a crawling flag on the drone code) at the nearest troop or vehicle, biting at `NEST.bite`, living `NEST.life` s. **With Myrmex they never bite the kaiju**; with any other kaiju they're neutral and bite the nearest thing, the kaiju included. Acid, fire and venom don't kill them (they're his kind; for others, acid and fire do). Drawn as a stream of small red-black ants.
- **Sydney Harbour Bridge** (`sydBridge`, district, `bloom:1`, crystal lifts the cap to 2): Dawes Point, the southern pylons, then the bridge: an elevated deck (traffic, the rail line, a train) and the arch above it, climbable. The crystal sits at the top of the arch. The tactical unit at the exit (`guard`).
  - **New: `hangers:number[]`** (config `HANGER`): the deck's hangers, one per x. Each has `HANGER.hp`. When both hangers either side of a deck span are broken, the span drops into the harbour with its traffic and any train on it. The arch never falls. A deck span is the elevated section between two hangers.
- **Wind:** none in Act 1.

**Tests** (`tests/syd-act1.test.ts`):
- Each level's layout (start, target, crystal at the arch top, the guard).
- A slam drops a wharf span and what's on it; walking doesn't.
- A cracked nest's ants bite troops and never Myrmex; with Mogurodon they bite the kaiju.
- Two broken hangers drop the span between them with its traffic; one doesn't; the arch stays.
- One non-Myrmex run of each level.
- No other level picks up `wharves`, `nests` or `hangers`.

**Done when** the tests are green, `npm run qa` plays Act 1 as Myrmex, and screenshots show the water start, a wharf dropping, an ant stream on a squad and a deck span falling (`syd-3-*.png`).

---

## Card 4: Act 2 — Darling Harbour, George Street, Hyde Park

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs cards 2 and 3.**

**Goal.** Act 2's three real levels at Stage 2: the thermals, the trams and the flying foxes, with the bloom's snares on the streets.

**Read first.** Myrmex's flight numbers (`myrmexJump`, `myrmexAirJumps`, `myrmex*Gravity`, `myrmexFallMax`, `myrmexGlideMax` in `src/config.ts`; `gravityScale` in `src/game.ts`). NYC's rolling bodies (`src/rolling.ts`). The steam vents' `blind` rule (`STEAM`). PAR card 4 for the Louvre's crystal and two exits.

**Do.**
- **Darling Harbour and Pyrmont** (`sydDarling`, `bloom:2`, `wind` from the south): the convention centre, the Pyrmont Bridge, the Maritime Museum's ships, the ANZAC Bridge on the skyline, open water and promenades. Snares along the promenade.
  - **New: `thermals:[x,w][]`** (config `THERMAL`): rising columns drawn as heat shimmer. Myrmex gliding (Space held, falling) inside one rises at `THERMAL.lift` (x sqrt stage scale), capped at `THERMAL.top` over the street; wind leans the column `THERMAL.lean` px downwind. Any other kaiju jumping in one gets `THERMAL.hop` extra launch and nothing else. The level is laid out so a chain of thermals crosses the water over the snares.
- **George Street and Town Hall** (`sydGeorge`, stronghold, `bloom:2`): the QVB, Town Hall, St Andrew's Cathedral, Sydney Tower (`|needle`, climbable). The army holds the CBD; target: Town Hall as its field HQ (`art:'townhall'`).
  - **New: `tram:true`** (config `TRAM`): light rail down George Street. Trams run on a fixed track, stop at the stops and carry `TRAM.troops` soldiers in as reinforcements. A heavy hit, slam or `TRAM.hp` of damage derails one: it becomes a rolling body (`src/rolling.ts`) that ploughs down the street at `TRAM.plough`, hitting troops, cars and buildings, and stops at the first big building (the garrison's flank, by layout). Derailing stops that tram's reinforcements.
- **Hyde Park and Oxford Street** (`sydHyde`, there-and-back, `bloom:2`, `wind` from the south, crystal under the Anzac Memorial lifts the cap to 3): fig avenues, the Archibald Fountain, the Anzac Memorial, St Mary's (`|twin`). Mid-map `start`, west exit to Kings Cross, east exit to Bondi. **Dusk:** a dusk mood for this level only (`mood` override on the block, or a `dusk:true` field, whichever is less code).
  - **New: `bats:[x,w][]`** (config `BATS`): fruit-bat colonies in the fig trees. A hit, a landing or a Venom Bomb in the trees erupts the colony into a cloud `BATS.w` wide that drifts downwind at `BATS.drift` for `BATS.seconds`, blinding any troop or aircraft inside (the `blind` rule: wind-up cancelled, can't move or fire) and lingering `BATS.blind` s after. At dusk each colony flies out once on its own at `BATS.dusk` s into the level.

**Tests** (`tests/syd-act2.test.ts`):
- Layouts (targets, crystal, Hyde Park's exits).
- A gliding Myrmex rises in a thermal and stops at the top; Mogurodon only gets the hop; not gliding, Myrmex just falls through.
- A derailed tram ploughs and stops; its reinforcements stop.
- A colony erupts on a hit, blinds a helicopter in its cloud, drifts downwind; the dusk fly-out happens once.
- One non-Myrmex run of each level.
- No other level picks up `thermals`, `tram`, `bats` or the dusk mood.

**Done when** the tests are green, `npm run qa` plays Act 2, and screenshots show a thermal chain, a tram ploughing into the garrison and a bat cloud over a squad (`syd-4-*.png`).

---

## Card 5: Sargathoth's boss kit

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 1** (so the Opera House exists to test in). Can run in parallel with cards 2 to 4 and 8.

**Goal.** Sargathoth fights as a boss with his own kit, the way Kaiban, Tlézcatl, Belial and Myrmex do: his player moves turned on the kaiju.

**Read first.** `MYRMEX_BOSS` and `BELIAL_BOSS` in `src/config.ts` and their branches in `src/rival.ts` (`tests/myrmex-boss.test.ts`, the closest model). `docs/SARGATHOTH_KIT.md` "As the Tokyo boss" (now the Sydney boss) and his player moves: Holdfast (`holdfast` in `src/combat.ts`, `SARG.holdfast*`), the Kelp Line (`startLine`/`tickLine`/`reelLine`), Undertow, the snares (`placeSnare` with `hostile`), Anchor Drop, Verdant Eruption (`tickVerdant`).

**Do.**
- `SARGATHOTH_BOSS` in `src/config.ts`, every number commented; a `sargathoth` branch in `src/rival.ts`.
- **Character: the tide.** Slow, heavy, hard to move; he can't chase, so he makes the kaiju come to him.
- **Snares.** He lays hostile snares round himself and ahead of the kaiju (`snareEvery`, at most `snareCap` of his), so the ground near him fills up.
- **Kelp Line.** At range he lashes the line at the kaiju (`lineTelegraph`: the strand coils back), on the ground **or in the air** (it reaches up at a gliding kaiju at `lineAirReach`). On a hit the kaiju is Tangled briefly and reeled toward him. Jumping (or a wing-beat) as it comes is the counter.
- **Undertow.** Up close, the heavy slam (`undertowTelegraph`: the arm swells), throwing snares out on a full charge.
- **Holdfast.** Every `holdfastEvery` s, and whenever he's standing in water, he anchors: no knockback or stagger, `holdfastResistance` less damage, and he heals `holdfastRegen` HP/s in water only. Dealing `holdfastBreak` damage during one anchoring **tears the holdfast**: he's staggered `holdfastStagger` s and can't re-anchor for `holdfastCooldown` s. Expose a "torn" event for card 7's break rule.
- **Ultimate: Verdant Eruption.** Once per fight below `eruptBelow`: the long charge (a big tell), the kelp forest outward, everything Tangled dragged to his feet. A Heavy or Ultimate on him in the charge (`eruptBreak`) breaks it.
- **Tangled on the kaiju:** HUD pips like poison and corrosion; Tangled slows movement and attacks, not damage over time.
- **Art:** his Stage 3 form (the `sargathoth-s3` strips are in `public/assets/`), drawn through `loadBossArt` the way Myrmex's is.
- **Debug hooks** like Myrmex's (force a move, set health, `tearHoldfast()`).

**Tests** (`tests/sargathoth-boss.test.ts`):
- Each move is picked at its range; each telegraph comes before its move.
- The Kelp Line hits a gliding kaiju; a jump over it dodges.
- Holdfast heals only in water; `holdfastBreak` damage in one anchoring tears it and staggers him; damage spread over two anchorings doesn't.
- Verdant Eruption happens once and breaks on a Heavy in the charge.
- A retreat or a KO clears every move, snare and line.
- Kaiban's, Tlézcatl's, Belial's and Myrmex's kits and the shared moveset are unchanged.
- The kit runs wherever Sargathoth is the rival: the Opera House, Free Play, and Hong Kong's arena until the Hong Kong rework.

**Done when** the tests are green and screenshots show each move's telegraph and hit, an anchoring and a tear, and Tangled on the HUD (`syd-5-*.png`).

---

## Card 6: Act 3 levels 7–8 — Kings Cross, Garden Island

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 2 and card 3's `wharves`.**

**Goal.** Act 3's two real levels at Stage 3: kelp-wrapped buildings and naval gunfire, ending with the tide turning.

**Read first.** Card 2 here (`BLOOM`, neutral snares, `bloomOn:'target'`). PAR card 6 (Les Invalides' `comb` buildings and the rising: the same shape). The warships (`warships` in `src/levels.ts`, the destroyer's lobbed shells in `src/config.ts`/`src/ship.ts`).

**Do.**
- **Kings Cross and Woolloomooloo** (`sydCross`, `bloom:3`, `snaresAuto`): the Coca-Cola sign over the Cross (a big roof sign, `|sign` or plain art), the El Alamein fountain, the McElhone Stairs down the escarpment (terrain, climbable), Woolloomooloo and the Finger Wharf (`wharves`, a long one). Garden Island's cranes and warships on the skyline.
  - **New: `kelp:true`** on a building (config `KELP`): overgrown from the harbour, drawn with kelp up the walls. It takes `KELP.vuln` more damage from everything (Sargathoth's `tangleBuildingVuln` idea), snares spread from it (card 2's `snaresAuto` source), and when it falls it drops `KELP.ring` neutral snares round its footprint. Garrisons sit among them.
- **Garden Island** (`sydGarden`, stronghold, `bloom:3`, `bloomOn:'target'`): Fleet Base East: wharves, the dry dock, the hammerhead crane. Target: the fleet base HQ (`art:'fleetbase'`). Warships in the bay (`warships`).
  - **New: naval gunfire** (config `SHELL`, level field `gunfire:true`): every `SHELL.every` s a moored destroyer calls a strike on the kaiju's position: a marked circle on the ground (`SHELL.radius`), `SHELL.delay` s, then a shell. It hits everything in the circle, troops and buildings included. Built on the destroyer's lobbed shell, with the marker and the target rule added.
  - **The tide turns** when the target falls (card 2's state 4).

**Tests** (`tests/syd-act3.test.ts`):
- `kelp` buildings take extra damage and drop their ring when they fall.
- A strike marker appears where the kaiju stood, then the shell lands there after the delay; a kaiju in the air takes nothing; troops in the circle do.
- The target falling switches the bloom to 4 once.
- One non-Myrmex run of each level.
- No other level picks up `kelp` or `gunfire`.

**Done when** the tests are green, `npm run qa` plays both, and screenshots show a kelp building falling onto a garrison, a strike marker and the tide turning (`syd-6-*.png`).

---

## Card 7: Sydney Opera House — the boss level

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs cards 2, 5 and 6.**

**Goal.** The finale: the Botanic Garden approach, Bennelong Point as the arena, Sargathoth up out of the harbour, breaks that need a torn holdfast, and a tide that rises with each break.

**Read first.** Estadio Azteca (`mexAzteca` in `src/levels.ts`, `AZTECA` and `FLOOD` in `src/config.ts`, `tickFloodFinale` in `src/game.ts`): a finale that floods one tier higher at each break, the base for the tide. The Tour Eiffel (`parEiffel`, `EIFFEL`, `finale.legs`): the "both conditions, either order" break rule. The climbing finale's perches (`finale.perches`, `perchesOf`).

**Do.**
- **The level** (`sydOpera`, `bloom:4`): two screens along the Botanic Garden's sea wall and Farm Cove (the last push, tier 5), then Bennelong Point: the forecourt, the Monumental Steps, the sails (`SYDNEY OPERA HOUSE|sails`, drawn big) as climbable roofs at three heights, the harbour both sides. Config `OPERA`, every number commented.
- **Wake.** Crossing `finale.wake`, Sargathoth heaves up out of the harbour onto the forecourt; the army stands down (no more squads, its aircraft peel off), as at the Tour Eiffel.
- **`finale.tide`** (opt-in, document it): built on `finale.flood`, but seawater: no damage to the kaiju, Sargathoth's Holdfast heals in it, snares float on it. At each break it rises one step: the forecourt, then the steps, then round the sails, so the dry footing left is the sails (the perches).
- **`finale.holdfast`** (opt-in, document it): a break needs **both** his health at or under the break fraction **and** a holdfast torn (card 5's event) since the last break; whichever comes second triggers it. His health stops at 10% until the last tear. Damage past the fraction is kept. The HUD shows a holdfast meter under the boss bar while he's anchored.
- **The breaks:** each one raises the tide, gives the kaiju `OPERA.breakHeal` HP back and clears Tangled.
  1. The forecourt floods: snares everywhere on the water, the steps and sails dry.
  2. The steps flood: the sails are the only footing.
  3. The last stretch round the sail tops, HP only.
- **Finale:** at 0 health he lets go of the point and sinks; a wake heads out through the Heads to the north (`retreats`). `conquerCity` unlocks Sargathoth and Hong Kong.
- **Non-Sargathoth rivals (Free Play):** the tide still rises on health breaks; `holdfast` only applies to a rival with the kit.

**Tests** (`tests/syd-opera.test.ts`):
- HP alone never breaks; a torn holdfast alone never breaks; both break, in either order, once each.
- The tide rises one step per break and never hurts the kaiju; he heals in it while anchored.
- The retreat happens at 0 health and conquering unlocks Sargathoth and Hong Kong.
- A non-Myrmex kaiju can finish the fight.
- No other finale picks up `tide` or `holdfast`; the Azteca flood is unchanged.

**Done when** the tests are green, `npm run qa` beats the boss as Myrmex (add a bot rule if needed), and screenshots show the wake, each tide step and the retreat (`syd-7-*.png`).

---

## Card 8: Bondi — the secret level

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 1.** The wrack-line snares need card 2; add them when it lands.

**Goal.** A short surf playground off Hyde Park's east exit, rejoining at Kings Cross.

**Read first.** PAR card 8 (Versailles: a secret built round a set piece), water bands, rideable boats, the Azteca flood sheet for moving water.

**Do.**
- **The level** (`sydBondi`, `bloom:3`, `wind`): Campbell Parade, the beach, the surf club, the Bondi Icebergs pool on the southern headland. Military light: police, two helicopters, lifesaver rescue boats (recoloured police boats). Rejoins at Kings Cross.
- **New: surf** (config `SURF`, level field `surf:true`): sets of `SURF.waves` waves every `SURF.every` s. Each wave washes up the beach to `SURF.reach` and back, carrying troops, cars, parked boats and loose props with it and dragging them back to sea. **A rip** (`SURF.rip:[x0,x1]`) pulls anything in it out past the break. The kaiju is pushed a little at Stage 3 (`SURF.push`), not carried.
- **New: the Icebergs pool** (`icebergs:x`): breaking the pool's sea wall sends one sheet of water across the promenade, carrying what's on it.

**Tests** (`tests/syd-bondi.test.ts`):
- Waves carry units up and back on schedule; the rip drags out; the kaiju only gets pushed.
- The pool's wall breaks once into a sheet.
- The secret is reachable from Hyde Park's east exit and rejoins at Kings Cross.
- No other level picks up `surf` or `icebergs`.

**Done when** the tests are green and screenshots show a set washing over a squad and the pool breaking (`syd-8-*.png`).

---

## Done: notes for later cards

- **Card 1 (scaffold).**
  - `SYDNEY` (the nine placeholders and Bondi) sits just before `LEVELS` in `src/levels.ts`, beside `PARIS`; the old array is `SYD_CLASSIC`, still where `SYDNEY` used to be, appended to `LEVELS` after `PAR_CLASSIC`. City order: ... `nyc-classic`, `syd`, `mex-classic`, `par-classic`, `syd-classic` (last).
  - Placeholder targets use `art:'command'` with labels `SIGNAL STATION`, `TOWN HALL`, `FLEET BASE EAST`; the act cards swap in `art:'signal'`, `'townhall'`, `'fleetbase'`. Crystals: the bridge at `sc(3900)`, Hyde Park at `sc(4400)`. Hyde Park starts at `sc(3840)`.
  - **Wind:** `windDir` in `src/game.ts` used to default a Sydney-style level with no `wind` to 1. It now defaults to 0, so wind is per level only. Every `syd-classic` block sets it explicitly, so the fixture is byte-identical (its hash with `id:'syd'`, `name:'Sydney'` put back is the old pin `c48377034c91970d`). Cards 4 and 8 set `wind` on Darling Harbour, Hyde Park and Bondi and re-pin `syd`.
  - Tests that ran in the old districts now run in `syd-classic`: the content, wind, embers and arena tests in `tests/sydney.test.ts`, the arena tests in `tests/myrmex-boss.test.ts`, Sydney's terraces in `tests/terrain.test.ts`. `tests/sydney.test.ts` pins `syd` (`5e4c334b0ebffe0c`): every act card re-pins it.
  - Bondi's `secretId` is `'bondi'` (in `secretIds()`, so it gets a Free Play and gallery entry once cleared); `tests/alcatraz.test.ts` lists it.
  - Sargathoth is the rival at the Opera House on the shared M4 moveset (938 HP at difficulty 2.5) until card 5.
  - **QA:** `npm run qa` plays all 55 with no Myrmex-only bot rule (unlike Belial in Paris). Closest call: The Rocks (stronghold, Stage 1) ends at 12 HP; Circular Quay and the bridge at about 30. Act 1's real levels add hazards, so card 3 should rerun QA and expect to need a rule there first. The full suite is 825 tests (the scaffold commit message's 826 is off by one).
- **Card 2 (the bloom).**
  - Fields on `BlockDef`: `bloom?:1|2|3|4`, `snares?:number[]` (x positions, `sc` units), `snaresAuto?:true`, `bloomOn?:'target'`. Only `syd` sets them (a test checks this). The schedule is in the "bloom schedule" section above; the placeholders carry it now, so the act cards keep the fields and only move the snare x's onto their real streets.
  - **Neutral snares** are Sargathoth's snares with `neutral:true`: `placeSnare(x,'neutral',life?)` (the old `true`/`'hostile'` modes are unchanged). They lie there indefinitely (authored) or `BLOOM.autoLife` s (spread), keep their own cap `BLOOM.cap` apart from `SARG.snareCap`, and catch one thing: a troop, a car (the lane jams behind it), the rival, or a grounded kaiju (held as by his snare; a jump frees it). Myrmex in the air passes over. `kaijuDebug.bloom.bloomCaught` counts by kind.
  - **Withering:** `witherSnares(x,y,r)` spends any neutral or hostile snare at rest in the circle: venom clouds, acid pools, fire pools and blazing buildings within `BLOOM.fireReach`, and anything that kills drones (`killDrones` calls it). The player's own snares (Sargathoth played) never wither. It also spends the boss's snares, so card 5 gets acid and venom counterplay for free; say so in his kit if it matters.
  - **Spread** (`snaresAuto`): every `BLOOM.autoEvery` s (halved at state 4) a ripple shows at a `bloomSite()` for `BLOOM.ripple` s, then a snare washes up there, never under the kaiju or within `BLOOM.apart` of another. `bloomSite()` uses the ends of the water bands near the kaiju for now; card 6 adds `kelp` buildings as sources there.
  - **The tide** (state 4, `bloomOn:'target'` or `bloom:4`): water bands rise `BLOOM.rise` px over `BLOOM.riseSeconds` (`raiseTide` mutates `waterSpans()`; a level reload restores the authored surface), the sky tints, a shake and `THE TIDE TURNS`. Card 7 drives the Opera House's tide steps; `setBloom(4)` already raises the water there.
  - **Banners are a queue now** (`announce`, `announceLater`, `waveBanner` in `src/game.ts`): set-piece banners (the swarm rising, the tide, the volcano erupting) hold the screen, and wave calls and the National Guard's call wait behind them (at most three wait). Before, the guard's call or a wave call wiped the swarm's banner in Paris and would have wiped the tide's. Use `announce` for any new set-piece banner.
  - Not done: boats drifting on fouled water (cosmetic; card 3 can add it with the wharves). The Sydney placeholders have no water yet, so `syd-2-fouled-water-preview.png` is an SF level with `setBloom(3)`.
  - Test hooks: `kaijuTest.setBloom(state)`, `placeSnare(x,'neutral')`, `venomCloud(x,charge,y?)`, `acidPuddle(x)`; `kaijuDebug.bloom`. Hit-stop after a burst or a shatter means tests step about 20 frames, not 2 or 3.
  - `tests/sydney.test.ts` pins `syd` at `bee8a9f2c4d9b1e5`.
  - **QA:** `npm run qa` plays all 55 with the snares in, still no Myrmex-only bot rule. Sydney: The Rocks still the closest (12 HP); Darling Harbour, the first level with snares, ends at 58 HP (Act 2's lowest). The Opera House beats Sargathoth at 95 HP.
- **Card 3 (Act 1).**
  - Levels are builder functions in `src/levels.ts` (`sydQuay`, `sydRocks`, `sydBridge`, just above the `SYDNEY` array), the Paris way. Fields: `wharves` [x0,x1][] world x, `nests` world x, `hangers` world x; config `WHARF`, `NEST`, `HANGER`, `SYD1` (target art sizes) at the end of `src/config.ts`; game code in the "Sydney Act 1" section of `src/game.ts` after the bloom.
  - **Wharves are bridge spans.** The level builder lays `wharves` as the block's `bridge` (the first wharf) plus `bridge.more` (the rest), and the game draws them with `drawPier` (SF's Embarcadero deck). Span HP is `WHARF.hp`; a slam (dive landing, pound) drops the span under the feet at once (`wharfSlam`), a landing at `WHARF.landVy` or faster too, and a thrown vehicle landing on one. Units and vehicles on a dropped span fall into the water and drown or sink through the existing water code. **Myrmex never makes a heavy landing**: his fall is capped by his float (about 260 px/s), so only his slam breaks a wharf; heavier kaiju break them by jumping down onto them. Card 6 can reuse `wharves` at Woolloomooloo's finger wharf and Garden Island as-is, but a level can only have one `bridge`, so a level with wharves can't also have a bridge deck.
  - **Nests** (`crackNest`, `tickSyd1`): ants are their own small list (not the swarm's `wasps`): they walk along `groundAt`, chase the nearest ground troop or civilian car within `NEST.aggro` (and the kaiju unless it is Myrmex), bite on contact, drown in water and die after `NEST.life`. A punch, a slam within `NEST.crackReach`, a thrown vehicle landing near or a kaijuTest hook cracks a nest. `killDrones` (acid, flame) kills ants only when the kaiju isn't Myrmex.
  - **Hangers and the arch:** the bridge's `hangers` must be the deck's span joints (both ends included); a span drops when the hangers at both its ends are dead (`hitHanger`), taking driving cars and any train on it. The arch is two ramps of `look:'arch'` slopes (`setupArch`, after `setupSlopes`), indestructible (`hitSlope` ignores them) and drawn as a truss. The pylons (`deco:'pylon'`) are walk-through towers like the Golden Gate's: two legs and a lintel, climbable to the arch's feet. The big crystal on a level with hangers sits on the arch (`growthFloor`), at the crown.
  - Target art `signal` (the Fort Phillip signal station) is drawn in `drawObjective`.
  - Left out, for later or never: the Cahill Expressway (an `elevated` railway without `elevatedLook` is Tokyo-only by test, and its trains are a hazard for the Stage 1 bot); the ferries are Paris's `bateaux` (rideable, the bateau look; a Sydney ferry look would be a draw-only change); no train on the bridge deck (the code handles one: give the level a rail line if wanted); the Opera House sails across the cove aren't drawn. Boat drift on fouled water (card 2) is still not done.
  - Test hooks: `kaijuTest.crackNest(i)`, `hitHanger(i, dmg)`, `hitSpan(i, dmg)`, `dropFrom(x, height)`; `kaijuDebug.syd1` (`wharves`, `nests`, `ants`, `antList`, `antBites`, `hangers`, `arch`, `crystalY`, `wharfDrops`, `hangerCuts`). Non-Myrmex runs go through Free Play (`free()` in `tests/syd-act1.test.ts`), since a campaign forces Myrmex.
  - Other cities' opt-in tests now allow these three levels by name: `hitbox` (`pylon`), `nyc-act1` (`spawn`), `par-act1` (`drains`, `bateaux`), `par-act2` (`bateaux`), `sf-act3` (`bridge.rise`, `bridge.more`), `water` (`bands`), `terrain` (the levels with ground). `tests/sydney.test.ts` pins `syd` at `a21b3e3799e7c01e`.
- **Card 4 (Act 2).**
  - **QA** for cards 3 and 4 ran with card 5's (one run, `qa/playthrough.json` is committed with card 5): see card 5's notes.
  - Levels: `sydDarling`, `sydGeorge`, `sydHyde` in `src/levels.ts` (beside the Act 1 builders). Fields: `thermals` [x,w][] world x, `tram:true` with `tramLine` [x0,x1], `bats` [x,w][] world x; config `THERMAL`, `TRAM`, `BATS`, `SYD2` (Town Hall's size) at the end of `src/config.ts`. Code: the "Sydney Act 2" section in `src/game.ts` (`setupSyd2`, `tickSyd2`, `drawSyd2`, `syd2Debug`).
  - **Darling Harbour:** the bay is one shallow water band with the Pyrmont Bridge over it shore to shore (one `bridge` of six spans, starting 40 px out on each bank so a kaiju walks straight onto it: a first try with two decks and an open swing span left the deck's end standing as a wall in the trench, and QA's bot died against it), ferries as `bateaux`. No ship in the water (a hall standing in the bay would poke up through the deck). Five thermals, two over the bay. `wind:1`.
  - **Thermals** (`thermalAt`, `thermalLift` after gravity, `thermalHop` on the ground jump): Myrmex holding Space, coming down (or already riding), inside a column rises at `THERMAL.lift` x sqrt(stage scale) to `THERMAL.top` over the street and hangs there; the column leans `THERMAL.lean` downwind at the top. Letting go of Space drops him out. Any other kaiju's jump from inside one gets `THERMAL.hop` more launch, never the ride.
  - **Trams** are light-rail `tram` vehicles held in `lightRail` (not on a cable: the vehicle tick skips `tickCable` for them, and the pound, slam and strike vehicle loops leave them to `strikeSyd2`). Five stops on `tramLine`; a tram in or near the view lets `TRAM.troops` soldiers out while fewer than `TRAM.cap` ground troops are up. A hit of `TRAM.heavy`, a slam or `TRAM.hp` of damage derails it (`derailTram`): a rolling body at `TRAM.plough` that goes through up to `TRAM.plows - 1` buildings (`runTrams` in `rollImpacts`, damaging each) and barely slows for cars, then crashes at the next. Derailed trams leave `lightRail`, so their reinforcements stop.
  - **Bats:** colonies roost in the figs (`colonyBox`, 150 px over the street). A hit, a heavy landing (`batLanding`), a venom cloud in the trees or the dusk timer erupts one into a cloud `max(w, BATS.minW)` wide that drifts with `windDir()` at `BATS.drift` for `BATS.seconds`, blinding every non-naval unit in it the steam-vent way (wind-up, burst and pending shot cancelled, `stun` at least `BATS.blind`). **Dusk** is `moodRamp:[[0,'dusk']]` (no new field); with `bats` and a moodRamp each colony flies out on its own at `BATS.dusk + i*BATS.stagger` s, once.
  - Target art `townhall` is drawn in `drawObjective`.
  - Left out: the ANZAC Bridge on the skyline, the convention centre as a set piece (it is a wall of `hall`s), St Mary's twin spires (`|twin` would crowd the fig avenue at zoom 0.5; Hyde Park has the Anzac Memorial and the fountain).
  - Test hooks: `kaijuTest.erupt(i)`, `hitTram(i, dmg, dir)`; `kaijuDebug.syd2` (`thermalRiding`, `thermalRises`, `trams`, `tramList`, `tramsDerailed`, `tramTroops`, `colonies`, `batClouds`, `batsBlinded`, `duskOut`, `dusk`).
  - Other cities' opt-in tests now also allow, by name: `mex-act2` (the fountain deco at Hyde Park), `nyc-mood` (Hyde Park's dusk `moodRamp`), `par-act1` and `par-act2` (`bateaux` at Darling), `sf-act3` (Darling had `bridge.more` in a first draft; the allowance stays harmless), `water` and `terrain` (Darling). `syd-scaffold` lists the windy levels (`WINDY`): card 8 adds Bondi there. `tests/sydney.test.ts` pins `syd` at `f578129ab96c91ad`.
  - **Card 3's QA:** the Harbour Bridge ended in a game over: the bot went for the crystal on the arch crown and stood under it. `tests/qa-playthrough.ts` now skips a formation whose `syd1.crystalY` is more than 200 px over the street (the bot never climbs).
- **Card 5 (Sargathoth's boss kit).**
  - `SARGATHOTH_BOSS` at the end of `src/config.ts`; the `sarg` branch at the end of `src/rival.ts` (`tickSarg`, `beginSarg`, `sargTelegraph`, `anchorSarg`, `tearHoldfast`, `tangleKaiju`); `createRival(..., 'Sargathoth')` sets `sarg`, so the kit runs wherever he is the rival (the Opera House, Free Play, Hong Kong's arena). His moves are new `attack` values: `'line'`, `'undertow'`, `'verdant'`.
  - **Snares go through the game:** the rival only asks (`r.snareReq`, world x); `sargSnares()` in `src/game.ts` lays them with `placeSnare(x,'hostile')` under `SB.snareCap` hostile snares, and clears every hostile snare when he is KO'd or retreats (also on the KO frame, in `endIfDead`). The game's snare code does the catching (a grounded kaiju only, so a gliding Myrmex passes over them).
  - **The line** is a straight strand (`r.sline`: origin, unit direction, `len`) aimed at release at the kaiju's lower body (its middle if it is in the air), so a jump as it comes dodges; the reel is the hit's knockback toward him (`lineReel`). Tangled on the kaiju is `r.ktangle` stacks; `tangleSlow()` in `src/game.ts` scales the kaiju's walk and stretches its attack cooldown. HUD pips under the poison row's spot (`TANGLED`).
  - **Holdfast:** `r.anchor` (seconds left; in water it holds while he is wet), `r.wet` from `RivalEnv.wet` (the game: `submerged` at his centre, or `kaijuTest.sargWet(on)`). In `hitRival` an anchored Sargathoth takes `1 - holdfastResistance` of the damage and no stagger or knockback; `anchorDmg` reaching `holdfastBreak` tears it. **Card 7's break rule reads `r.torn`** (a count; it goes up by one per tear) or calls `tearHoldfast(r)`.
  - **Verdant Eruption** (`r.verdant` once spent) breaks on a hit of `eruptBreak` strength in the charge; its burst pulls with `eruptPull` knockback toward him and flings `eruptSnares` snares over `eruptReach`.
  - Art: his Stage 3 strips through `loadBossArt('Sargathoth',3,SRG_ANIMS)`; `srgAnim` maps the moves (line start/hold/reel, heavy rear/hold/slam for Undertow, crouch while anchored, ult charge/pound). `drawSargFx` draws the coil, the strand, the slam strip, the roots and tear shreds, the eruption's charge and burst.
  - Debug hooks: `kaijuTest.rivalMove('line'|'undertow'|'verdant')`, `tearHoldfast()`, `anchorRival()`, `setKaijuTangle(n)`, `sargWet(on|null)`; `kaijuDebug.rivalState` gains `sarg`, `anchor`, `anchorDmg`, `torn`, `anchors`, `tornCool`, `wet`, `verdant`, `full`, `ktangle`, `sline`, `hostileSnares`.
  - The tests that used Sargathoth as a kitless boss (`belial-boss`, `myrmex-boss`, `kaiban-boss`) use Atomotitan now; the shared moveset is unchanged.
  - **QA** (`qa/playthrough.json`, one run for cards 3 to 5): all 55 levels. Sydney: the Harbour Bridge is the closest call (19 HP, with card 4's overhead-crystal bot rule); Darling Harbour 91, George Street 91; the Opera House beats Sargathoth in 26 s at 98 HP and Hong Kong's arena in 19 s at 100 (the Stage 3 bot out-damages his holdfast; card 7's tide and break rule are what make the fight). No Sargathoth bot rule was needed.
  - Not done: he never goes into the water on his own (the Opera House has none yet; card 7's tide steps put him in it). The boss bar still says `/ M4 RIVAL` for every boss.
- **Card 8 (Bondi).**
  - `sydBondi` in `src/levels.ts` (beside the Act 3 builders). Fields: `surf:true` (the level's one water band is the surf; its west end is the waterline) and `icebergs` (world x of the BONDI ICEBERGS hall, the pool's sea wall). Config `SURF` (every number commented). Bondi keeps `wind:1`, `bloom:3`, `snaresAuto` and the secret's `after:'Kings Cross and Woolloomooloo'`.
  - **Surf** (`surfSet`, `tickBondi`, `washWith` in `src/game.ts`): a set queues `SURF.waves` waves `SURF.gap` s apart, every `SURF.every` s (`SURF.first` s in). A wave's front starts at the band's east end, runs west at `SURF.speed` to `SURF.reach` past the waterline, then back at `SURF.back`. Its lip (`SURF.lip` px behind the front) moves ground troops (not boats or aircraft) and loose vehicles (`surfable`: parked, driving, wrecks, flats, rolling; never poles, lamps or trams) with it and stuns troops; the kaiju is only nudged at `SURF.push` px/s (half below Stage 3). A wave takes about 4 s to reach the sand from the far end of the band.
  - **The rip** sits on the wet sand (`SURF.rip`, offsets from the waterline): anything in it is pulled east at `SURF.ripSpeed` and lost at `SURF.lostAt` (troops killed, vehicles sunk), `SURF.ripPoints` each. Things a wave drags back across it get taken too, by design.
  - **The pool:** the Icebergs wall falling sends one `sheet` wave east along the promenade (`SURF.sheetSpeed`, `SURF.sheetReach`), carrying what is on it, then it is spent; `SURF.sheetPoints` and THE ICEBERGS POOL BURSTS.
  - Test hooks: `kaijuTest.surfSet()`, `breakPool()`; `kaijuDebug.bondi` (`waves`, `queued`, `sets`, `carried`, `ripped`, `poolBroken`, `band`, `pool`). Test troops more than `M.despawnDistance` from the camera despawn, so the tests keep the kaiju near them.
  - Other cities' opt-in tests now allow Bondi by name: `water` (bands), `terrain` (ground), `syd-scaffold` (`WINDY`).
- **Card 6 (Act 3).**
  - Levels: `sydCross`, `sydGarden` in `src/levels.ts`. Kings Cross: the ridge (terrain +70) dropping at the McElhone Stairs, THE CROSS sign hall, the El Alamein fountain (the Hyde Park `fountain` deco), Woolloomooloo's buildings `kelp`, the finger wharf over the bay (`wharves`, one `bridge` of five spans). Garden Island: the basin with its wharf, the DRY DOCK and HAMMERHEAD CRANE halls, FLEET BASE EAST (new target art `fleetbase`, size `SYD3`), the bay with two moored destroyers (`warships`), `gunfire:true`, `bloomOn:'target'`.
  - **Kelp** (`kelp:true` on a building; config `KELP`): `hit()` multiplies damage by `1 + KELP.vuln`; `bloomSite()` prefers a spot `KELP.pad` past a kelp building in view (`KELP.spread` of the time); when one falls, `tickSyd3` lays `KELP.ring` neutral snares round its footprint, once.
  - `bloomSite()` now falls back to a spot in view when both water ends nearest the kaiju are taken (Kings Cross's bay is far from most of the level, and the two shore spots filled up).
  - **Gunfire** (`gunfire:true`; config `SHELL`): while a destroyer lives, every `SHELL.every` s (first `SHELL.first` s in) `navalStrike(x)` marks the kaiju's spot; `SHELL.delay` s later `landShell` hits everything in `SHELL.radius`: a kaiju on the ground (not in the air), ground troops, buildings. The marker tightens as the shell comes.
  - **The tide** at Garden Island is card 2's `bloomOn:'target'`: Fleet Base East falling turns the bloom to 4. The gunfire stops then too (it is directed from the target).
  - **Water depth:** Myrmex drops to Stage 2 when he is hurt (`scale` 1.4, about 97 px tall: deep past 63 px). Woolloomooloo bay and the Garden Island basin are 59 px under the street (-42 unscaled), Garden Island's east bay 36 px (-26), so it is still wading after the tide's 30 px. Deeper, the QA bot (and a hurt player) drowned on every try and respawned on the west bank; the exit is past the bay.
  - **QA:** no new bot rule. Kings Cross's first QA run stalled in the bay: the drowning above. (A wharf-jump rule tried then also fired at Circular Quay, shifted the whole run and lost the Harbour Bridge, the bot's closest call, so it was taken out.)
  - Test hooks: `kaijuTest.navalStrike(x)`, `hitBuilding(i, n)` (kelp-aware); `kaijuDebug.syd3` (`kelp`, `kelpRings`, `strikes`, `shellT`, `shellsLanded`, `shellHits`, `destroyers`).
  - Other cities' opt-in tests now also allow these two levels by name: `hitbox` (the HAMMERHEAD CRANE's two parts), `mex-act2` (the fountain at Kings Cross), `sf-act3` (Garden Island's `warships`), `syd-act1` (their `wharves`), `water`, `terrain`.
  - **QA** (`qa/playthrough.json`): all 55 levels. Sydney: the Harbour Bridge still the closest call (19 HP); Kings Cross ends at 39 HP and Garden Island at 73, both at Stage 2 (Myrmex hurt); Bondi is a secret, off the bot's route.
  - Cards 8 and 6 landed in one commit. `tests/sydney.test.ts` pins `syd` at `4b7e2c882362a745`.
- **Card 7 (the Opera House).**
  - `sydOpera` in `src/levels.ts`, `OPERA` at the end of `src/config.ts` (every number commented). West to east: the Botanic Garden terrace (+110 unscaled, the last push: armour, artillery, a helicopter), the stairs down, the forecourt (street level), the Monumental Steps up to the podium, three sails as terrain plateaus (80, 120, 80) with their shells drawn over them (`drawSails`), the quay dropping into the harbour. One water band from the stairs (`OPERA.waterFrom`) to the end; at the start it is wet only off the quay.
  - **Heights are capped by the camera:** it does not follow terrain up, and a Stage 3 kaiju on a sail 238 px up (the first draft) stood under the HUD. The tall sail is 168 px now.
  - **`finale.tide`** (`setupTide`, `tickTideFinale`, `tideBreak`, `tickTideRetreat` in `src/game.ts`; `Finale.tide`, `tideBusy` in `bossFrozen`): he waits under the forecourt (dormant, unseen) until the kaiju passes `finale.wake` (the top of the stairs), then comes up over `OPERA.emerge` s and the army stands down (the Tour Eiffel's spawn hold and aircraft peel-off). Each break raises the band's surface one step (`OPERA.tide`, over the street: 40, 90, 130 px; `warn` then `rise`), heals the kaiju `breakHeal` and clears Tangled. It is ordinary water: wading, the deep (the forecourt at the last step drowns a Stage 3 kaiju back onto dry ground), no damage. He stands in it, so card 5's `wet` anchors and heals him there.
  - **`finale.holdfast`**: break `i < OPERA.tears` needs `frac <= breaks[i]` and `r.torn > tornAt` (the count at the last break), checked every tick, so either can come second; `r.hpFloor` holds him at `OPERA.floor` while such a break waits. A hit of `holdfastBreak` or more while he is anchored tears it, and that counts (the tests keep their big hits off his anchorings). The last break is health only.
  - The HUD draws a holdfast meter (damage toward the tear) under the boss bar while he is anchored on a `holdfast` finale.
  - **The retreat**: at 0 health he slides east into the harbour, sinking and fading over `retreatFade` s, a wake drawn behind him; then `r.retreated` and the city is won (`conquerCity`: Sargathoth and Hong Kong).
  - Test hooks: no new ones (`teleport`, `hurtRival`, `setRivalHP`, `tearHoldfast`, `anchorRival`, `sargWet`, `setKaijuTangle`, `setRivalX`); `kaijuDebug.tide` (`level`, `broken`, `phase`, `surface`, `base`, `emerge`, `tornAt`, `retreat`, `healed`, `stoodDown`, `hpFloor`, `woke`, `breaks`).
  - Tests that used the Opera House's rival awake from the start (`sargathoth-boss` real loops, `syd-bloom`'s rival snare) walk past the wake first; the KO test tears twice before the KO. Opt-in lists: `sf-act3` (finale), `terrain`, `water`. `tests/sydney.test.ts` pins `syd` at `ca5cfb61b889d6c6`.
  - **QA** (`qa/playthrough.json`): all 55 levels, no new bot rule. The bot beats Sargathoth at the Opera House in 40 s at 100 HP, all three breaks and the tide included.
  - Left out: snares floating on the tide (snares are not laid on water); the results screen still says the rival "retreats into the fog" and the boss bar `/ M4 RIVAL`.
