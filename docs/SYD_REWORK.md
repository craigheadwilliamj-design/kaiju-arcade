# Sydney rework plan (campaign redesign, city 5)

**Status: first-pass design plan. Nothing here is implemented.** Every decision below is proposed, not settled; the open questions are at the end. The work cards get written once those are answered (the way `docs/PAR_REWORK.md` went: plan, settle, cards).

Sydney gets the treatment San Francisco, New York, Mexico City and Paris got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block). Today it is the five placeholder districts from route shuffle card 2 (The Rocks, George Street, Barangaroo Bastion, Harbour Bridge Assault, Myrmex Arena; 4/6/8/8/4 screens, `docs/ROUTE_SHUFFLE.md`).

## Fixed decisions (proposed)

- **Playable kaiju: Myrmex.** Beating him at the Tour Eiffel unlocks him. Sydney sets `kaiju:'Myrmex'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`). His player kit (Venom Bomb, Sting Dive, The Swarm, the wing-beat jumps and glide, poison, venom pools) is in. **Art dependency:** Stage 1 and Stage 3 are complete; Stage 2 was "just started" at last README update. A campaign forces him through all three stages here, so Stage 2 needs to be finished (or knowingly borrowed) before Act 2 ships.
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

1. **Boss arena.** Proposed: the Opera House at Bennelong Point, with a rising-tide finale. The alternative is the Harbour Bridge (the arch as the climb), but the Empire State already did "climb to the boss" and Paris did "bring the tower down"; the tide gives Sydney its own shape and suits a water-healing boss. The bridge is level 3 instead.
2. **The break condition.** Proposed: HP fraction plus a torn holdfast. Simpler alternative: HP fractions only, with the tide rising on each break as the only new thing.
3. **The secret.** Proposed: Bondi (surf). Alternatives: Manly by ferry, or Taronga Zoo. Bondi has the clearest set piece.
4. **Exit geography.** Hyde Park's two exits both run east in reality (Oxford Street to Bondi, William Street to Kings Cross). The side-scroller needs one east and one west; proposed east to Bondi, west to Kings Cross, and accept the license. Or the secret could hang off another level.
5. **Bull ants for other kaiju.** Proposed: neutral (they sting the nearest thing, the kaiju included) for everyone but Myrmex. Or they could ignore every kaiju.
6. **Night level.** Proposed: Hyde Park at dusk (the flying foxes fly out). Or none, and the bats just erupt when disturbed.
7. **Act 1 stronghold target.** Proposed: the Observatory Hill signal station. Alternative: the old police station in The Rocks (George Street North).
8. **Military flavour.** Proposed: NSW Police and its tactical unit in Act 1, the army from Act 2, the navy as Act 3's set piece (Garden Island, naval gunfire). Check the existing unit roster covers it without new unit art beyond recolours.
9. **Myrmex Stage 2 art.** It gates Act 2. Ship the act on borrowed art, or finish Stage 2 first?
10. **Sargathoth's Stage 3 art.** Still in progress in `docs/SARGATHOTH_KIT.md`; the boss fight is at Stage 3. Same question: borrowed art or finish first.

## Card outline (to be written up once the questions are settled)

1. **Scaffold:** the city entry (`kaiju:'Myrmex'`, `boss:'Sargathoth'`), the nine placeholders and Bondi, Hyde Park's exits and the rejoin, the `syd-classic` fixture (the five districts verbatim, `wind` included), retargeted tests (`Myrmex Arena`, the `ORIGINAL` lists, `tests/sydney.test.ts` pins: re-pin `syd` and check `syd-classic` reproduces the old pin), counts 51 → 55, `tests/syd-scaffold.test.ts`. *Blocks everything.*
2. **The bloom:** the schedule, `BLOOM`, neutral snares, `snaresAuto`, Venom Bomb clouds withering snares.
3. **Act 1:** Circular Quay (`wharves`), The Rocks (`nests`/`NEST`, `art:'signal'`), the Harbour Bridge (`hangers`, the arch, the crystal).
4. **Act 2:** Darling Harbour (`thermals`/`THERMAL`), George Street (`tram`/`TRAM`, `art:'townhall'`), Hyde Park (`bats`/`BATS`, the crystal, two exits, dusk).
5. **Sargathoth's boss kit:** `SARGATHOTH_BOSS`, the `sargathoth` branch of `src/rival.ts`: hostile snares, the Kelp Line on the player, Undertow, Holdfast healing and tearing.
6. **Act 3 levels 7–8:** Kings Cross (`kelp`), Garden Island (`SHELL`, `art:'fleetbase'`, the tide turning).
7. **Sydney Opera House:** the boss level, `finale.tide`, `finale.holdfast`, the retreat.
8. **Bondi:** `SURF`, the rip, the Icebergs pool.

Order as in Paris: card 1 first; then 2, 5 and 8 in parallel; 3 needs 2 (the bridge's fouling is cosmetic, but Act 2 and on need the snares); 4 needs 2 and 3; 6 needs 2; 7 needs 2, 5 and 6.
