# Hong Kong rework plan (campaign redesign, city 6)

**Status: built.** All ten cards are in (their write-ups are at the end, in the order they were built). What follows the card list is the original plan, kept as written; each card's section says where the build differs from it.

Hong Kong gets the treatment San Francisco, New York, Mexico City, Paris and Sydney got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block). Today it is the five original districts: Kowloon Streets, Nathan Road, Harbour Stronghold, Victoria Assault and Sargathoth Arena (4/6/8/8/4 screens, `terrain(…)` on blocks 1, 2 and 4). Its twist is the domino topple (`TWISTS`, style `'hkg'`).

## Fixed decisions (proposed)

- **Playable kaiju: Sargathoth.** Beating him at the Opera House unlocks him. Hong Kong sets `kaiju:'Sargathoth'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`). His player kit is in: Frond Lash, Undertow, the Kelp Line and reel, the Bladder Bomb, Anchor Drop, Verdant Eruption, Holdfast, Tangled and Kelp Snares.
  - **Art:** Stages 1–3 are complete (`docs/SARGATHOTH_KIT.md`), so nothing gates an act the way Myrmex's Stage 2 gated Sydney's Act 2.
  - **Known gaps:** there are no Stage 3 Ultimate strips (it plays Stage 1's), he doesn't sink slowly in water, and he gets no speed-up in water. None of these block the rework. The water gaps are replaced by the seabed walk (below).
- **Boss: Atomotitan.** The redesign rule makes each city's final boss the next city's kaiju, and next is Tokyo. Hong Kong sets `boss:'Atomotitan'`. Beating him unlocks Atomotitan and Tokyo through `conquerCity`.
  - Atomotitan has no boss kit. `ATOMOTITAN_BOSS` is its own card, the counterpart of SYD card 5.
  - His Stage 1 player kit is built: plate charge, the held Fission Beam with W/S aim, Atom Rave, Stomp, Butt Slam and the bite grab, with every Stage 1 strip approved (`docs/ATOMOTITAN_KIT.md`). There is **no Stage 2 or Stage 3 art** (open question 9).
  - **Tokyo keeps `boss:'Atomotitan'`** until the Tokyo rework. Until then a campaign meets Atomotitan in both cities, the same interim state Sydney left Hong Kong in with Sargathoth.
  - Hong Kong's arena stops being Sargathoth's. `SARGATHOTH_BOSS` stays as it is (the Opera House and Free Play).
- **Nine route levels plus one secret level**, on the shared growth curve:
  - **Act 1:** Stage 1, cap 1. The last level's crystal lifts the cap to 2.
  - **Act 2:** Stage 2, cap 2. The branch level's crystal lifts the cap to 3.
  - **Act 3:** Stage 3, cap 3, soft floor Stage 2.
- **Difficulty stays at 3** in `CITIES` until playtest.
- **The old five districts become a fixture city**, `hkg-classic`, off the route, the way `nyc-classic`, `mex-classic`, `par-classic` and `syd-classic` did. It keeps the five districts verbatim (`terrain` included) and `boss:'Sargathoth'`. It is appended after `syd-classic`, so no city index moves.
- **The domino topple stays city-wide.** It's gated on style `'hkg'`, so both the new levels and `hkg-classic` keep it. It suits a city of towers packed shoulder to shoulder, and several mechanics below lean on it.
- **Kaiju swim, game-wide (settled).** Deep water stops being a drowning and becomes swimming, for every kaiju in every city, and boats carry by hull size instead of a single stage cap. **Sargathoth is the exception:** he doesn't float, he slops across the bottom. This is the one deliberate break from the opt-in rule: other cities' deep-water levels change, so the water card carries an audit of every one of them and a full QA pass. See "Water" below.
- **Saves don't change.** Checkpoints store a position on `CAMPAIGN`, and the city order doesn't move, so there's no `SAVE_VERSION` bump. Counts do change: per-city levels become `[9,9,9,9,9,9,5]`, and route levels go from 55 to 59.

## Story thread

Sydney was air against tide. Hong Kong is **the tide coming ashore in the neon city**, and **something out at sea is drinking the lights**.

1. **Arrival.** Sargathoth left Sydney on the current through the Heads and has drifted north for weeks. He washes into Victoria Harbour's west end as a Stage 1 mound of kelp and wreckage and fetches up in the Yau Ma Tei typhoon shelter, among the moored fishing junks.
2. **A harbour city.** Hong Kong is built on reclaimed land, so the sea is never more than a few streets away. Typhoon shelters, container quays, ferry piers and the harbour itself are all water he can anchor in and heal. It's the first city that is home ground for him.
3. **Everything hangs off something.** Neon signs hang out over the street, bamboo scaffolding wraps the tenements, containers stand in stacks, and junks are lashed together in rafts. A kaiju who can't chase anything hooks it and pulls it down. Every level's new mechanic is something to latch with the Kelp Line and reel in.
4. **The blackout (Atomotitan).** Something is pulling on the city's power grid. Atomotitan's energy is the pink crystal that started the invasion, and it resonates with the grid. Like the swarm in Paris and the bloom in Sydney, the next boss is felt before he's seen, on a **fixed schedule** (`blackout:0|1|2|3|4`, below). In Act 1 the neon flickers pink. In Act 2 substations arc. In Act 3 the districts black out one by one, and a pink glow rises off the harbour.
5. **The typhoon.** Signal No. 8 goes up at the end of Act 2: rain, gusts, the city shut down. Rain lets Holdfast heal anywhere, so the storm is on his side.
6. **The fight.** Atomotitan comes up out of the harbour at the Central waterfront, under the towers, and plugs into the grid. It's the classic tokusatsu set piece, at night, among skyscrapers. His beam stops at the first building, so the fight is played from cover, and tearing the towers down is what wins it.
7. **Retreat.** At 0 health Atomotitan isn't KO'd. The city is dark and his plates go out. He wades back into the harbour and swims north-east for Tokyo, glowing faintly under the water.

## The blackout schedule

The blackout has the same shape as the bloom (`bloom` in Sydney), the swarm (Paris) and the volcano (Mexico City): one opt-in level field, `blackout:0|1|2|3|4`. No other city sets it. It's built on the city-systems power grids that already exist (`grids`, substations `'S'`, `poles`, and the NYC Act 2 blackout that darkens a grid's windows and billboards when its substation dies).

| State | Levels | In play |
|---|---|---|
| 0 | default (no field) | nothing. `hkg-classic` unchanged |
| 1 `flicker` | Act 1 (1–3) | neon and billboards flicker pink now and then, and a pink glow sits low on the eastern horizon. Cosmetic only |
| 2 `arcs` | Act 2 (4–6) | substations and poles arc on a cycle (config `BLACKOUT`): an arc jumps to the nearest thing in reach, whether troop, vehicle or kaiju. **On wet ground** (rain, a flooded street, the water bands) it runs along the water further |
| 3 `outages` | 7, 8 until the target falls | substations blow on their own (`blackoutAuto`), each blacking out its grid; a blown substation leaves a pink crystal growth that keeps arcing |
| 4 `lights out` | 8 after the target falls, 9 | every grid goes dark at once, only the pink glow off the harbour is left, and a banner reads `LIGHTS OUT` |

- **Arcs are neutral.** They hit the military as readily as the kaiju, so a squad standing by a substation is a target.
- **Sargathoth's answer is the kelp.** A Tangled substation or pole is smothered: it stops arcing while it's wrapped. A pole hooked with the Kelp Line and reeled into a squad keeps arcing where it lands. That's the city's hazard with the playable kaiju's answer built in, the way acid answered the swarm and the air answered the snares.
- **The tension is water.** He wants to stand in water to heal, and from Act 2 the arcs make wet ground the dangerous ground. Anchoring is a decision, not a habit.

## Sargathoth's kit vs Hong Kong

He's rated 4/1/5/4: the slowest kaiju, the hardest to move, with the worst jump, and he can't chase anything. He makes things come to him, pins them and punishes whatever ends up at his feet. So the city is built **dense, crowded and wet**:

- **Things come to him.** The streets are narrow and packed: buses, minibuses, taxis, trams and market crowds. The military has to close in through them, and the snares turn traffic into a jam of stationary targets (`jammedCars`).
- **Water everywhere.** Every level has somewhere to anchor and heal: a typhoon shelter, the quays, the harbour edge, or rain. That's Holdfast's regen in play all city long, set against Act 2's arcs on wet ground.
- **The bottom is his.** Everyone else swims at the surface, where the navy can reach them. Sargathoth walks into the harbour and keeps walking, down the slope and along the seabed, out of reach of surface guns. It's the only city where his worst-in-roster speed and jump don't matter for a stretch.
- **The Kelp Line is the signature.** Every new mechanic is a thing to hook and reel: a raft of junks, a sheet of scaffolding, a neon sign, a container, and the boss's feeders. Range 4 and the reel make up for Speed 1.
- **Towers fall into towers.** The domino topple (HK's twist) plus Tangled buildings taking extra damage (`tangleBuildingVuln`) means you wrap the first tower and knock it into the row.
- **Vertical, but he can't jump.** The city climbs the hill toward the Peak. Scaffolding and the Mid-Levels escalator are his ways up.
- **Resistance 5.** He can trade blows with Act 3's armour, so the threat in Act 3 is the beam, which stops at the first building. Cover matters for the first time.

## Water: swimming and the seabed

**Today deep water is a death sentence** (`src/water.ts`, `WATER` in `src/config.ts`):
- **There's no swimming.** In water deeper than about two-thirds of the kaiju's height (`WATER.deep`), once its feet are `WATER.dip` under the surface it drowns: it sinks, is slid back to the nearest dry ground (`nearestDry`, which on a long crossing can be the shore it started from), and loses `WATER.penalty` HP.
- **The shore is a wall.** `blockedStep` refuses a step from water you can stand in into water over your head. The only way in is to fall or jump.
- **Rides are fragile and slow** (`XOCHI.rideStage`, `XOCHI.ride`):
  - Only Stage 1–2 can ride. At Stage 3, stepping on a boat sinks it.
  - A ridden boat moves at 46 px/s, slower than wading.
  - A slam, a pounce, a thrown car or `sinkStacks` of acid sinks it in 1.4 s, including the rider's own heavy landing.
  - A sunk boat drops the rider into deep water, and it drowns.

**The rework (its own card, game-wide):**

1. **Swimming replaces drowning.** Over-your-head water is a swim, not a penalty.
   - **Entering:** the shore stops being a wall. Walking off the drop-off takes the kaiju into a swim.
   - **At the surface:** head and back out of the water, it moves at `SWIM.speed` (slower than wading, no running) and bobs.
   - **Getting out:** jump becomes a **breach**, a lunge up out of the water. That's how it climbs onto a deck, a wharf or the shore from deep water.
   - **Attacks:** light and ranged work from the water; heavy, pound, dive and grab don't. Each kaiju's ranged keeps its own rules (the Fission Beam from the surface, Venom Bombs, and so on).
   - **No breath meter.** The danger in the water is what's shooting at you, not the water.
   - **Troops and vehicles still drown and sink.** Only the kaiju swims.
   - **Drowning stays for acid.** The Azteca's rising acid is acid, not water: it keeps the old sink, slide and penalty (`tests/mex-azteca.test.ts`).
2. **Each kaiju has its own way in the water** (a roster field, `water:'swim'|'seabed'`, plus per-kaiju speeds):
   - **Swimmers:** Kaiban, Tlézcatl, Belial, Myrmex, Mogurodon and Atomotitan. Tuning differs: Myrmex swims badly but glides over most of it from Stage 2, and Atomotitan is the strong swimmer.
   - **Sargathoth walks the bottom.** He's wreckage and kelp, so he sinks: on the bed of over-your-head water he walks at `SWIM.seabedSpeed` (about his land speed, sloppy and slow), leaving a trail of silt. Surface guns and ground troops can't reach him; depth charges, torpedoes and anything dropped in the water can. Holdfast on the bed heals at the water rate. He surfaces by walking up the slope or with a breach jump (helped by his gas bladders). Light, heavy, Kelp Line and grab work on the bottom. The Kelp Line reaches up and can latch a boat's hull from below and drag it under.
   - **The camera goes below the street** for him: `cameraY` is clamped at 0 today, so the seabed needs a rule that follows him down and an underwater look (murk, light shafts, the surface seen from below, hulls passing over).
3. **Boats carry by hull size**, not `rideStage`. Each boat kind has a `carries` stage: a sampan or bateau carries Stage 1, a Star Ferry or trajinera Stage 2, and a barge, cargo ship or warship deck Stage 3 (SF's `carrierDeck` and Sydney's warships are already big decks). A kaiju too big for a boat swamps it, as today.
   - The rider's own landing doesn't sink a boat built to carry it.
   - Rides get faster (`ride.drift` up from 46) and steer with A/D.
   - A boat sinking under you drops you in to swim, not to drown.
   - Military fire can sink a ridden ferry, with a visible list and smoke first.
4. **The audit.** Several levels use deep water as a wall, and swimming opens them. Each one gets a call, made in the card:
   - **San Francisco:** the bay shore ("held back at the shore", `tests/sf-act2.test.ts`) and Alcatraz (built so no stage meets deep water).
   - **New York:** the East River and the Hudson Yards rail yard.
   - **Mexico City:** the lake at Stage 2 (`tests/mex-act2.test.ts` checks that a Stage 2 kaiju can't walk across), Xochimilco's canals.
   - **Paris:** the Seine and the bateaux.
   - **Sydney:** the wharves (falling in is the point of a wharf collapse), the Harbour Bridge's water, Bondi's surf and rip, and the Opera House tide, where the sails as the only footing assumes the water is no place to be. With swimming, the water has to be a bad place to be (snares in it, Sargathoth healing in it) rather than a forbidden one.
   - Usually the answer is "swimming is fine, the navy or a current makes it costly". Where the water was the level's whole point, it gets a current, a hazard, or stays a wall with a reason (a weir, a boom).
   - The QA bot (`qa/playthrough.json`) learns to swim and breach, and the whole route is replayed.

## Levels

Each heading gives screens / kind / growth `startStage-cap(capLift)` / military `tier`.

### Act 1: Kowloon (Stage 1, the Hong Kong Police, then the Police Tactical Unit)

**1. Yau Ma Tei Typhoon Shelter** (7 / district / 1-1 / tier 1)
- **Route:** start in the typhoon shelter among the moored junks and sampans, waist-deep. Climb ashore at the old Wholesale Fruit Market and run east into Yau Ma Tei's tenements. The ICC on the West Kowloon skyline. Marine police launches in the shelter.
- **Blackout:** state 1.
- **Reuses:** water bands, police boats, floating boats (the trajinera/bateau code, a junk look), a `spawn` start in the water, Holdfast regen.
- **New: rafted junks.** Fishing junks moored hull to hull form rafts (`junks:[x0,x1][]`). Kelp Line one junk and reel, and the whole raft swings in with it, pitching whatever stands on the decks into the water. It's the city's first lesson in reeling, and the first lesson that the water is his.

**2. Temple Street** (7 / stronghold / 1-1 / tier 2)
- **Route:** the night market under the red lanterns, the Tin Hau temple, then the old Yau Ma Tei Police Station on Canton Road as the police command post (`art:'yaumatei'`). Night.
- **Reuses:** stronghold, `garrison`, flank toppling, `lanterns` (a fire fuse), MEX's stall canopies (`tarp`), police and the tactical unit, `night`.
- **New: bamboo scaffolding.** A building marked `bamboo:true` (not the NYC `scaffold` sidewalk shed) is wrapped in bamboo. Sargathoth climbs scaffolding at full speed (he's a poor climber everywhere else). Kelp Line it and the reel peels the whole sheet off and drops it across the street ahead as a net, Tangling everything under it. Fire runs up it fast.

**3. Nathan Road** (7 / district / 1-1(2) / tier 2)
- **Route:** the Golden Mile up through Mong Kok, under a canyon of overhanging neon signs. Double-deckers, minibuses and taxis. The Ladies' Market. The crystal grows out of the street at Mong Kok and lifts the cap to 2.
- **Blackout:** state 1. The signs flicker pink.
- **Reuses:** `crystal`, `guard` at the exit, buses, the existing landmark shapes (`CHUNGKING MANSIONS|tower` and the rest).
- **New: neon signs.** Signs hang out over the street on steel frames (`neon:[x,h][]`). Kelp Line one and the reel tears it down onto whatever is below. It lands live and sparks for a few seconds, burning troops in reach, worse on a wet street. A sign is also a big flat prop to throw.

### Act 2: The harbour (Stage 2, the tactical unit, then the army)

**4. Kwai Chung Container Terminals** (7 / district / 2-2 / tier 2)
- **Route:** the container port: quays, stacks of boxes, gantry cranes and a container ship alongside. Maritime wreckage is his body, and this is where it comes from.
- **Blackout:** state 2. The first arcs come off the quay substations.
- **Reuses:** water bands, the domino topple, heavy props.
- **New: container stacks and gantry cranes.** Stacks of boxes (`boxes:[x,h][]`, config `BOXES`) stand in rows. Kelp Line a top box and reel to pull the stack over, and a falling stack topples the next like a tower. A box is a heavy throwable prop. The gantry cranes (`gantries:number[]`) carry a box along their rail, and breaking a crane's leg drops whatever it's holding.

**5. Tsim Sha Tsui** (8 / stronghold / 2-2 / tier 3)
- **Route:** the Peninsula, the Clock Tower, the Star Ferry pier and the Cultural Centre, with the skyline of the island across the water. The army holds the point, and the target is the old Marine Police Headquarters on its hill (`art:'marinehq'`).
- **Blackout:** state 2.
- **Reuses:** stronghold, tanks, flank toppling, Kelp Snares, `jammedCars`, the `PENINSULA HOTEL|twin` and `CLOCK TOWER|tower` landmarks.
- **New: gridlock and the Cross-Harbour Tunnel.** The army's reinforcements drive up out of the tunnel portal (`harbourTunnel:{x,every}`). A jam at the portal (snared cars, wrecks) stops them coming. In a jam of `GRIDLOCK.chain` cars or more, one car burning or exploding sets off the next down the line. Jam it, then light it.

**6. Victoria Harbour, Signal No. 8** (11 / district / 2-2(3) / tier 3)
- **The idea: the crossing.** The longest level in the game so far, and most of it is deep water. Two lanes, the surface and the seabed, so the harbour is a place, not a gap.
- **Route:** the Tsim Sha Tsui promenade, then nine screens of harbour, then the Wan Chai waterfront. Two exits: east to the island (the main route) and west to the Outlying Islands pier, toward the secret.
- **The surface:** Star Ferries crossing on their schedule (ridden at Stage 2), cargo ships and barges at anchor as islands to stand and fight on (Stage 3 decks), marine police and navy patrol boats, helicopters overhead. The typhoon swell rocks every deck and throws waves across them. The crystal has grown through the cargo ship mid-harbour and lifts the cap to 3.
- **The seabed:** Sargathoth's lane. The storm is calm down there. Wrecks, dropped containers, the Cross-Harbour Tunnel's tube along the bottom (break it and the tunnel floods, cutting the reinforcements Tsim Sha Tsui's portal was sending), and depth charges coming down from the patrol boats. It's slower and safer, but blind to what's happening above.
- **Free Play kaiju** swim the surface lane, which is a complete route on its own: deck to deck, under fire.
- **Weather:** the typhoon. Signal 8 goes up at the start: rain for the whole level (Holdfast heals anywhere he anchors), civilians and most traffic gone to shelter, shutters down on the promenades.
- **Blackout:** state 2. Arcs on wet ground run further, and everything is wet. Underwater cables in the tube arc when it's broken.
- **Reuses:** `crystal`, `guard`, two `exits`, the rideable boats (the hull-size rules above, a Star Ferry look), `warships`, `wind`, rain on the mood, swimming and the seabed.
- **New: flying debris and depth charges.** Typhoon gusts (config `GUST`) tear loose things off the city: sign boards, bamboo poles, bins and loose props. They fly downwind and hit whatever they meet, aircraft especially. Anything Sargathoth throws downwind flies further. The patrol boats roll depth charges (config `DEPTH`) onto whatever is under them: a sinking can, a short fuse, a burst that hits everything in the water nearby, the boat's own crew included if it's a near miss.

### Act 3: The island (Stage 3, the full military)

**7. The Mid-Levels** (8 / district / 3-3 / tier 4)
- **Route:** Sheung Wan's dried-seafood streets, then up the hillside through the Mid-Levels on the escalator, the Peak Tram's line on the skyline. Steep `terrain`.
- **Blackout:** state 3. Substations blow on their own and the districts go dark.
- **Reuses:** `terrain`, climbing, `bamboo`, the blackout.
- **New: the Mid-Levels escalator.** A covered escalator runs up the hill (`escalator:[x0,x1,dir]`, config `ESCALATOR`). It carries anything standing on it at a steady speed, the kaiju included, so it's Sargathoth's way up the hill and the military's way down. Break a section and it stops: what's on it slides back down. Reverse it (a heavy hit on the drive housing at the top) and it carries the troops on it back down to him.

**8. Admiralty** (8 / stronghold / 3-3 / tier 4)
- **Route:** Admiralty's towers and the Convention Centre's wing roof on the harbour. The army's last stand is the Convention Centre as its field HQ (`art:'convention'`).
- **Blackout:** starts at 3. When the target falls it goes to state 4: every grid goes dark, the banner reads `LIGHTS OUT`, and Atomotitan comes ashore.
- **Reuses:** stronghold, `garrison`, the full military, the blackout.
- **New: stray beams.** Atomotitan is out in the harbour (his silhouette and plate glow on the water band), and every so often his Fission Beam lances across the level (config `STRAY`). A pink sightline shows first, then the beam sweeps along it: it cuts buildings, troops and aircraft, and stops at the first building it can't cut through. It's the army's problem as much as Sargathoth's, so lead the sweep through the garrison. It's the boss felt before he's seen, the way the swarm was in Paris.

**9. Central** (6 / boss / 3-3 / tier 5)
- **The approach:** two screens through Statue Square and the old Supreme Court, the army's last push, in the dark.
- **The arena:** the Central harbourfront under the towers: the Bank of China, the HSBC Building, IFC, and the ferry piers. The skyline has lit and dark bands. Atomotitan comes up out of the harbour when the kaiju crosses the wake line.
- **His fight (the boss kit card):** heavy and straightforward. He mixes claw, chomp and tail combos with the Stomp, the Butt Slam off a hop, and the Fission Beam, which he aims and sweeps (W/S aim, as for the player). His plates fill as he fights and tear buildings down, and a full charge fires a bigger beam. Atom Rave is his desperation move in the last phase.
- **Breaks: cut the feed.** Atomotitan plugs into the grid. Each phase, a lit tower or substation in the arena is his **feeder**: a pink arc runs from it to his plates, filling them. Each break needs **both** his health down to the break fraction **and** that phase's feeder torn down. Whichever lands second triggers the break, the counterpart of the Tour Eiffel's legs and the Opera House's holdfast. Sargathoth is built for it: Tangle the feeder (Tangled buildings take extra damage), reel its façade off, and let it fall into the next tower.
  - **The lights go out each break.** A band of the skyline goes dark at each break. The last phase is total blackout with only his plates lit, and that's when Atom Rave comes.
  - **The beam stops at the first building**, so cover is how you live. Every tower you knock down to break him is cover you lose.
  - **Anchoring to heal is a gamble.** Holdfast heals in water or rain, but it roots him in place, and he's exactly what a charged beam is for.
  - **Other kaiju (Free Play).** Tearing a feeder down is just damage, so anyone can do it.
- **Reuses:** the `finale` machinery (`wake`, `breaks`, `retreats`), the blackout schedule's grids, the domino topple, the Fission Beam (`tickBeam`, `fireBeam`, `drawBeam`) and Atom Rave (`tickRave`, `RAVE_BEAMS`).
- **Finale:** at 0 health his plates go out and he wades back into the harbour, heading north-east (`retreats`). `conquerCity` unlocks Atomotitan and Tokyo.
- **New:** **Atomotitan's boss kit** (its own card) and **a feeder finale**, an opt-in `finale.feeders` break condition. Tests: HP alone never breaks, a felled feeder alone never breaks, both together do in either order, the blackout band follows each break, and no other finale picks any of it up.

### Secret: Cheung Chau (5 / district / 3-3 / tier 5, `secret:true`, `after:'Victoria Harbour, Signal No. 8'`)

**The idea: the Bun Festival.** A short playground level built round a set piece, like Coney Island, Xochimilco, Versailles and Bondi, not a military push.
- **Getting there:** grow to Stage 3 in the harbour and take the west exit to the Outlying Islands pier, the last ferry out before the storm closes in. It brings you back on the ferry into the Central piers, rejoining at the Mid-Levels, so the main route skips nothing.
- **Route:** the fishing harbour, Pak Tai Temple, the festival ground, the waterfront lanes.
- **Blackout:** state 1 (the island is out of reach of it).
- **Military:** tier 5 but light: police, a couple of helicopters, marine police launches.
- **New:**
  - **Bun towers.** Tall bamboo cones covered in buns (`buns:number[]`, config `BUNS`). Climbable, the way the scaffolding is. Kelp Line one and reel it over and the buns pour off it and roll down the lanes (rolling bodies, `src/rolling.ts`), bowling troops over.
  - **The parade.** Floats (the piu sik parade, MEX/NYC parade float art reworked) move down the lane on a schedule. Rideable, and they carry troops along with them.
- **Tests:** buns roll and bowl; the towers fall when reeled; none of it appears elsewhere.

## Open questions

1. **Boss arena.** Proposed: the Central harbourfront under the towers, a tokusatsu city fight at night. Alternative: the Peak, with the whole skyline below as backdrop. It's the most famous view of Hong Kong, but then the towers aren't in the arena to cut down or hide behind.
2. **The break condition.** Proposed: HP fraction plus a felled feeder. Simpler alternative: HP fractions only, with the lights going out on each break as the only new thing.
3. **The schedule.** Proposed: the blackout (Atomotitan draining the grid; neon flicker, arcs, blackouts). Alternative: make the typhoon the schedule (signals 1, 3, 8, 10 across the acts). That's very Hong Kong, but it's weather rather than the boss, and rain everywhere would make Holdfast regen near-constant.
4. **How much rain.** Proposed: rain only on the Signal 8 level (6). Optionally the finale's last phase as well: the storm's tail, healing for Sargathoth against a beam that punishes standing still. Rain anywhere means Holdfast heals anywhere, so it's a balance lever.
5. **The secret.** Proposed: Cheung Chau (the Bun Festival). Alternatives: Happy Valley Racecourse (night racing, horses that bolt, the floodlit stands; it's next to Wan Chai, so the geography is clean), or Lei Yue Mun's seafood village. Cheung Chau has the clearest set piece but needs the ferry licence.
6. **Exit geography.** The harbour level's two exits: east to the island (main route), west to the islands pier (secret). Both are real-ish. Check this reads well on the campaign map.
7. **Act 1 stronghold target.** Proposed: the old Yau Ma Tei Police Station (Canton Road, beside Temple Street). Alternative: Mong Kok Police Station.
8. **Military flavour.** Proposed: the Hong Kong Police and the Police Tactical Unit in Act 1, marine police on the water, then a generic "army" (the unit roster as it is, with recolours) and navy patrol boats. Keep it generic, as Sydney did. Check the roster covers it without new unit art beyond recolours.
9. **Atomotitan's boss art.** Only Stage 1 exists. The boss fight is against a Stage 3 Sargathoth. Should the boss draw Stage 1 scaled up to boss size (borrowed art), or should Stage 2/3 art be finished first? The Stage 1 workflow rule applies to any new strip: preview GIFs and approval before anything is registered.
10. **Sargathoth's gaps.** Should the Stage 3 Ultimate strips be done before or during the rework? (The water gaps are covered by the seabed walk.) The seabed also wants strips of its own: a bottom walk, and surfacing.
11. **The blackout and the player.** Proposed: arcs hit the kaiju too, and a Tangled substation stops arcing. Alternative: arcs only ever hit the military, and the danger is only that they trip blackouts.
12. **Swimming art.** Every kaiju needs a swim loop, a breach and ideally a surface attack pose, at each stage they have: dozens of strips. Ship swimming on a procedural stand-in (the idle or walk strip sunk to the shoulders with a bob and a wake), and add strips kaiju by kaiju?
13. **The harbour's length.** Proposed: 11 screens (the longest level so far is 8). Settle it in the scaffold, once the bot can cross it.
14. **Atomotitan in the water.** Proposed: he rises out of the harbour at the arena's wake line and can wade back in mid-fight. Can the boss swim (retreat to the water to recover plate charge), or is the water only his entrance and his exit?
15. **Tokyo after this.** Out of scope, but on the record: once Hong Kong takes Atomotitan as boss, the redesign rule has no "next city's kaiju" for Tokyo, the last city. The Tokyo plan has to decide who its final boss is.

## Card outline (to be written up once the questions are settled)

1. **Scaffold:** the city entry (`kaiju:'Sargathoth'`, `boss:'Atomotitan'`), the nine placeholders and Cheung Chau, the harbour level's exits and the rejoin, and the `hkg-classic` fixture (the five districts verbatim, `terrain` included, boss Sargathoth). Also retargeted tests (`Sargathoth Arena`, the `ORIGINAL` lists, the `hkg` pin in `tests/sydney.test.ts`: re-pin it and check that `hkg-classic` reproduces the old pin), counts 55 → 59, and `tests/hkg-scaffold.test.ts`. *Blocks everything.*
2. **Swimming (game-wide):** the swim state, the breach, attacks in the water, the roster `water` field and per-kaiju speeds, boats by hull size, faster steered rides, acid keeping its drowning, a procedural swim stand-in. The audit of every deep-water level, the QA bot swimming, a full route replay and re-pins. *Independent of card 1; it can start now.*
3. **The seabed:** Sargathoth on the bottom, the camera below the street, the underwater look, Holdfast on the bed, the Kelp Line from below, depth charges (`DEPTH`). Needs 2.
4. **The blackout:** the schedule, `BLACKOUT`, arcs (neutral, wet ground, smothered when Tangled), `blackoutAuto` outages and crystal growths, `LIGHTS OUT`.
5. **Act 1:** the Typhoon Shelter (`junks`), Temple Street (`bamboo`, `art:'yaumatei'`), Nathan Road (`neon`, the crystal).
6. **Act 2:** Kwai Chung (`boxes`/`BOXES`, `gantries`), Tsim Sha Tsui (`harbourTunnel`, `GRIDLOCK`, `art:'marinehq'`), Victoria Harbour (the crossing, `GUST`, rain, the crystal, two exits).
7. **Atomotitan's boss kit:** `ATOMOTITAN_BOSS`, the `atom` branch of `src/rival.ts`: combos, Stomp, Butt Slam, the aimed and swept Fission Beam, plate charge, Atom Rave below the last break. It depends on question 9 for art.
8. **Act 3 levels 7–8:** the Mid-Levels (`escalator`/`ESCALATOR`), Admiralty (`STRAY`, `art:'convention'`, lights out).
9. **Central:** the boss level, `finale.feeders`, the blackout bands, the retreat.
10. **Cheung Chau:** `BUNS`, the parade.

Order: cards 1 and 2 first, in parallel. Then 3, 4, 7 and 10. Card 5 needs 4 (state 1 is cosmetic, but the neon sign sparks share the arc code) and 3 (the Typhoon Shelter starts in the water). Card 6 needs 2, 3, 4 and 5. Card 8 needs 4 and 7 (the stray beam is the boss's beam). Card 9 needs 3, 4, 7 and 8.

## Card 2: Swimming (game-wide), first pass

**Status: built. `npm test` green (915) and `npm run qa` green (all 55 levels). The audit's design calls are still open (below).** Started ahead of the other cards (it doesn't depend on any of them). Swim art is the procedural stand-in, as agreed.

**What's in** (`SWIM` in `src/config.ts`; `floatLine`, `swimRules`, `seabed`, `onSeabed`, `swimJump` and the swim floor in the player physics in `src/game.ts`; tests in `tests/swim.test.ts`):
- **The swim floor.** On a banded block, water over the kaiju's head has a floor at the float line, `SWIM.sink` x its standing height under the surface. That's `WATER.deep`, exactly where wading ends, so walking in is continuous. A body below the line (a deep plunge) rises to it at `SWIM.rise`. On the line the kaiju is `swimming`: it moves at `SWIM.speed` x its walk (`SWIM.speeds` per kaiju: Atomotitan .62, Myrmex .4, Kaiban .45), never runs, can't Heavy, grab or crouch (so no Pound), and a dive that hits the water ends in a splash. Light, ranged and the Ultimate work. Landing in the water drops whatever it held and cancels a charging Heavy.
- **The breach.** Space while swimming is a jump at `SWIM.breach` x the normal jump (no wading cut). A shore or deck more than `SWIM.climbOut` x its height above the float line is a wall to a swimmer: breach onto it.
- **No drowning on water.** `tickDrowning` only runs where the swim rules are off: a `finale.flood` level (the Azteca's rising acid keeps the old sink, slide and penalty). The drop-off (`blockedStep`) only applies there too. `src/water.ts` is unchanged.
- **Sargathoth walks the bed** (`SWIM.seabed`). No float line for him: he stands on the bed of water over his head at `SWIM.seabedSpeed` x his walk, does anything he can do on the street, never drowns, and breaches off the bed at `SWIM.seabedBreach`. The camera follows him under the street only as far as keeps his feet within `SWIM.seabedView` screen px of the street line, and while it's under, the river's back layer draws the bed and the silt beneath it. That's the minimum for him to be visible; the real underwater look is card 3.
- **The stand-in art.** The swimmer's body is drawn with a bob (`SWIM.bob`, `SWIM.bobSpeed`) under the existing water front layer (which hides it below the surface), a splash going in, and a foam wake peeling off behind it on the move. It plays its walk and idle strips.
- **Boats.** A rideable boat carries `carries` (its own field) or `XOCHI.rideStage`; bigger swamps it, as before. The rider's own hits never sink or punt the boat it's on, or the one it left in the last `XOCHI.ride.leftGrace` s (a dive back onto it). Ridden boats motor at 80 px/s (was 46). A boat sinking under a rider drops it in to swim. **Not done:** hull kinds that carry Stage 1 or Stage 3 (they come with Hong Kong's boats), A/D steering separate from facing, and military fire sinking a ridden ferry.
- **Debug:** `kaijuDebug.swimming`, `kaijuDebug.seabed`.

**Tests changed because the rule changed:**
- `tests/water.test.ts`: the water drill's walk-in now goes dry → shallows → wading → a swim (it used to stop at the drop-off), and hopping off the old drop-off is a swim with no penalty and no respawn, then a breach back out. The unit tests of `src/water.ts` (bands, `blockedStep`, `drowning`, `tickDrown`) are untouched: the module still does what it did, and the Azteca still uses it.
- `tests/sf-act2.test.ts`: Fisherman's Wharf's bay is a swim at Stage 2 (it was "held back at the shore"). The cutter test is shielded: it had been leaning on drowning's mercy. A kaiju that shrank below Stage 3 mid-bay used to be carried back to shore, invulnerable; now it stays in the fight at Stage 2 and the cutter's guns killed it.

**The audit so far.** Every city's branch level used water over a Stage 2 head to gate its secret exit behind the crystal (Stage 3):

| Level | Secret | Before | Now |
|---|---|---|---|
| Fisherman's Wharf | Alcatraz | the bay closed to Stage 2 | the ebb carries a Stage 2 back to shore (card 2b) |
| Central Park | Coney Island | the Reservoir closed to Stage 2 | the Reservoir fence stops a Stage 2 swimmer (card 2b) |
| Chapultepec | Xochimilco | the lake closed to Stage 2 | the chained-boat boom stops a Stage 2 swimmer (card 2b) |
| The Louvre | Versailles | Stage 2 could already cross by bateau | unchanged in kind |
| Hyde Park | Bondi | no water gate | unchanged |

Settled: the gate comes back as a mix of a barrier and a current (card 2b, below), so the crystal is the key to the secret again on all three.

## Card 2b: Water gates

**Status: built.** Two opt-in BlockDef fields, both reusable for Hong Kong (`EBB` and `BOOM` in `src/config.ts`; `ebbPush`, `boomBox`, `hitBoom`, `drawBooms`, `drawEbb` in `src/game.ts`; tests in `tests/water-gates.test.ts`). Named so they don't collide with the Opera House `tide` or Bondi's `SURF.rip`.
- **`ebb: [x0, x1, dir][]`**: a current across deep water. It pushes anything in water over its head (swimming, the seabed walker, or a jump off either) `EBB.push` (1.1) x the walking speed along `dir`. That's faster than any swimmer (.62 at best) or the seabed walk (.85), so it always wins. A kaiju standing in the water (wading) is out of it. Drawn as streaks drifting across the surface. **Fisherman's Wharf**: the whole bay from the drop-off to the map's end, westward. A Stage 2 never reaches the cutter or Alcatraz; Sargathoth on the bed is carried back too; a Stage 3 wades it untouched.
- **`booms: [x, 'fence'|'boom'][]`**: a barrier across the water, from the bed to `BOOM.height` (130) px above the surface. A Stage 2 breach clears about 70 and a Stage 3 jump off the bed about 10. It breaks to `BOOM.hits` (2) Heavies thrown on your feet in the water. A swimmer can't Heavy; the seabed walker has no footing (an `onSeabed` Heavy doesn't count); so in practice it takes a wading Stage 3. **Central Park**: a chain-link fence on steel posts across the middle of the Reservoir. **Chapultepec**: rowboats chained between timber piles across the middle of the lake. Both stand in water over a Stage 2 head for well past a Heavy's reach either side, so there's no footing to Heavy them from. Broken, the stubs and floating wreckage stay.
- **Wet wings (Myrmex):** once he's been swimming, his wings are soaked until he stands on something out of over-his-head water: no wing beats, no float or glide, no extra jump height. His breach is everyone's (about 70 px), so a barrier holds him. With dry wings, his best run-and-glide off the shore lands about 280 px short of the Reservoir fence and 250 px short of the Chapultepec boom, which moved east of the lake's middle for that. The ebb only pushes what's in the water, so he can glide over the Wharf bay for a stretch, then he's swimming and wet.
- **Debug:** `kaijuDebug.ebb` (the push on the kaiju now, px/s), `kaijuDebug.booms`, `kaijuDebug.boomStats` (hits, broken, blocked).
- **Hong Kong:** the Victoria Harbour crossing (level 6) can use `ebb` for the tidal race at the Lei Yue Mun narrows, and `booms` for typhoon-shelter breakwaters or a police boat cordon.

**QA replay** (`qa/playthrough.json`): all 55 levels pass, within a few seconds and a few HP of the last run nearly everywhere. The notable moves: Union Square 53 → 66 HP, Wall Street 49 → 37, and the Tour Eiffel beaten in 98 s at 58 HP (was 116 s at 40). The bot follows the main route, so it never takes a secret exit and doesn't test the gates above.

Other water to watch in play (the bot walks past most of it): Sydney's wharf collapses (falling in is now a swim, not a penalty), the Harbour Bridge, Bondi's surf and rip, the Opera House tide (the sails as "the only footing" assumes the water is no place to be), East River, Hudson Yards, Xochimilco.

## Card 3: The seabed

**Status: built.** `SEABED` and `DEPTH` in `src/config.ts`; `tickDepth`, `drawUnderwater`, the seabed branch of `militaryHitsPlayer`, and the `hull` target of the Kelp Line in `src/game.ts`; tests in `tests/seabed.test.ts`.
- **Out of reach of the surface.** While Sargathoth is on the bed, a military hit that lands more than `SEABED.cover` px under the surface is absorbed by the water (a splash, no damage). That covers bullets, shells, rockets, bombs and troops shooting from the shore. Whatever of him sticks out above the surface (in water between .65 and 1 x his height) can still be hit.
- **Depth charges** (`DEPTH`) are what reaches him. A naval unit within `sight` px throws one on a per-hull cadence (police launch: 3 damage every 4.5 s, a nuisance; gunboat: 10 every 3.6 s, like its shell; destroyer: 12 every 2.6 s). It arcs `flight` s to the surface over where he was, sinks at `sink` px/s with its fuse set to the depth he was at, and bursts within `radius` x sqrt(stage scale). The throw is the warning: walking off then dodges it; waiting for the splash is too late at Stage 1 depths. "DEPTH CHARGES" is called the first time. Swimmers inside a burst take it too.
- **Holdfast on the bed** already heals at the water rate (its water check counts deep water); now tested.
- **The Kelp Line from below.** On the bed, the strand also reaches up to the hulls at the surface over the stretch it sweeps: naval units and boats (trajineras, bateaux, Sydney's ferries). The latch does the line's damage to a naval unit; the reel drags it under (`SEABED.dragDamage` to a naval unit, a boat sinks). "DRAGGED UNDER". The strand is drawn straight from the claw to the keel.
- **The look** (procedural stand-in): while he's down, the water's front layer thins to `SEABED.frontAlpha` so he reads, light shafts slant down to the bed and drift, the surface's underside shimmers, bubbles rise off him, and his walk kicks up silt. Charges are drawn as barrels with a blinking light, and bursts throw bubbles. The bed and silt from card 2 stay.
- **Debug:** `kaijuDebug.deep` (`absorbed`, `dropped`, `hits`, `dragged`, the charges in the water). Test hook `kaijuTest.clearUnits()`.
- **Notes:** the `DEPTH` numbers are first-pass and want a play on the Victoria Harbour crossing. A gunboat costs a damage penalty whatever the kaiju (its shells land on things); that's how it already was. **Not done:** torpedoes (the plan mentions them; depth charges carry the idea for now), and a proper hull-from-below art pass.

## Card 1: Scaffold

**Status: built.** `HONG_KONG` and `HKG_CLASSIC` in `src/levels.ts`; tests in `tests/hkg-scaffold.test.ts`.
- **The city:** `CITIES` hkg sets `kaiju:'Sargathoth'` (a campaign plays him there whatever the run picked) and `boss:'Atomotitan'`. Conquering Hong Kong unlocks Atomotitan and Tokyo. Tokyo keeps `boss:'Atomotitan'` until its own rework, so a campaign meets him twice for now. The Central rival fights with the shared moveset until card 7.
- **The levels:** the nine route levels and Cheung Chau as placeholders (`cityLevel()` with tenement, tower and market rows), with the names, screens, kinds, growth, tiers, targets, crystals, exits and rejoin from the Levels section. Victoria Harbour, Signal No. 8 is 11 screens, the longest level in the game. It starts at its west end with exits west to Cheung Chau and east to the Mid-Levels. Cheung Chau is `secret`, `after:'The Mid-Levels'`, `secretId:'cheungchau'`. None of the placeholders sets water, wind or terrain yet; the act cards do. Stronghold targets use the generic `art:'command'` until `yaumatei`, `marinehq` and `convention` art exist.
- **The fixture:** the old five districts are `hkg-classic`, appended after `syd-classic` (no city index moved), off the campaign, out of Free Play and saves. With its id and name put back it reproduces the old `hkg` pin, and the card-2-era pin with Myrmex and "Myrmex Arena" put back too.
- **Retargeted tests:** the `ORIGINAL` lists (`hkg` → `hkg-classic`), the campaign counts (`[9,9,9,9,9,9,5]`; Hong Kong's boss Atomotitan over nine levels), the data pins in `tests/sydney.test.ts` (new `hkg` pin, plus the classic checks), the terrain list (the three terraced HK districts now come last, with `hkg-classic`), the syd-classic mirror and the fire-gap check (against `hkg-classic`). Labels: 59 levels in the page header, README and QA report.
- **Open questions taken at their proposals for now:** Central as the arena (Q1), Cheung Chau off the harbour's west exit (Q5, Q6), the Yau Ma Tei Police Station as the Act 1 target (Q7), 11 screens for the harbour (Q13). All of them are data in `HONG_KONG` and cheap to change.

## Card 4: The blackout

**Status: built.** `BLACKOUT` in `src/config.ts`, BlockDef `blackout` and `lightsOut`, the HK grids in `hkgCity()` (`src/levels.ts`), `tickBlackout`/`drawBlackout` in `src/game.ts`; tests in `tests/hkg-blackout.test.ts`.
- **The grids:** every HK level has a west and an east grid. Each grid has a substation, which replaces the plain building nearest two fifths of the way across the grid and stays clear of a stronghold's target. A line of poles runs every 280 down the street, none out over the harbour. The old city-systems loop matched levels by name and was handing the new Nathan Road the classic one's poles, so it now skips `HONG_KONG`.
- **States per level:** the Levels section's (1, 1, 1, 2, 2, 2, 3, 3→4, 4; Cheung Chau 1). Admiralty sets `lightsOut`: when its target falls, state 3 goes to 4.
- **1, flicker:** cosmetic. Every `period` s the lit windows flash pink for `pulse` s, and a pink glow sits low on the eastern horizon (brighter in the pulse). Nothing arcs.
- **2, arcs:** each source runs its own cycle (staggered by x) and only while within `arc.sight` of the kaiju, so off-screen grids stay quiet. Each arc gives a `warn` crackle first, then jumps to the nearest ground troop or the kaiju in reach. A target that jumps clear of `arc.height` is out of reach.
  - **Substations:** reach 170 (290 wet).
  - **Poles:** run their own `pole` cycle, reach 60 dry (only what brushes the pole) and 200 wet (the whole street). That's what makes rain and water the dangerous ground.
  - **Wet means** rain in the mood, a target standing in water, or the kaiju swimming or in a water band.
  - **Neutral:** troops take `unitDamage` with a stun, credited to nobody. The kaiju takes `damage` as an environment hit.
  - **Kelp:** a Tangled substation or pole is smothered and fizzles.
- **3, outages:** on top of the arcs, every `auto.every` s (the first after `auto.first`) the live substation nearest the kaiju overloads. The banner `SUBSTATION OVERLOADING` and sparks give `auto.warn` s of warning, then it blows with no points ("SUBSTATION BLOWN · … GRID DOWN"), and the grid goes dark through the usual blackout. A pink crystal growth (`arc`) is left in the wreck and arcs on its own `crystal` cycle until it's broken. It doesn't count toward the ambient growth cap.
- **4, lights out:** every grid reads as unpowered (`gridNow()`), so radars, radios, billboards and wires are dead. The banner reads `LIGHTS OUT`, and only crystals still arc.
- **HK windows** go dark with their grid even though the levels aren't `night` (the same draw as Times Square).
- **Not yet:** a Kelp-reeled pole arcing where it lands, and arcs running along water bands. Both wait for card 6's flooded harbour, where there's water to test them on.

## Card 5: Act 1, Kowloon

**Status: built.** `hkgShelter()`, `hkgTemple()` and `hkgNathan()` in `src/levels.ts`; `JUNK`, `BAMBOO` and `NEON` in `src/config.ts`; `setupHk1`/`tickHk1` and the draws in `src/game.ts`; tests in `tests/hkg-act1.test.ts`. All three mechanics are opt-in (`junks`, the building tag `bamboo`, `neon`) and only these levels set them.
- **Yau Ma Tei Typhoon Shelter:**
  - **The water:** Sargathoth starts waist-deep (`spawn` in the wading stretch), with deep water out west where a marine police launch works. He climbs ashore at the Fruit Market (market rows) and heads into the tenements. No poles stand in the water.
  - **Junk rafts:** two rafts of fishing junks moored hull to hull (`junks:[x0,x1][]`; junks are the trajinera code with a `junk` look: dark timber, high stern, battened russet sail).
  - **Hooking a junk:** the Kelp Line reaches a junk at the surface by its distance along the street, whatever its height. Reeling one swings **the whole raft** in as a unit, stopping at the raft's near edge.
  - **What the swing does:** every crew is pitched into the water. A naval unit the raft sweeps into is rammed for `JUNK.ram`.
  - **Deviation:** the plan pitched "whatever stands on the decks". Troops don't stand on boats in this engine, so it's the crews, plus the ram.
- **Temple Street:**
  - **Setting:** night, with the red lantern strings over every narrow gap (`lanternGaps`, the existing fire fuse).
  - **Bamboo:** every third or so tenement is wrapped in bamboo (the tag `bamboo`). Sargathoth climbs it at full climb speed; everywhere else he gets `SARG.climbSpeed`.
  - **Reeling a wrapped building** peels the sheet off instead of tearing the façade. It drops across the street between him and the building as a net up to `BAMBOO.net` long, which Tangles every ground troop and driving car under it for `netSeconds`.
  - **Fire** grows `BAMBOO.fireGrow` × as fast on a wrapped building.
  - **Not yet:** the target still uses the generic `art:'command'` (no `yaumatei` art), and there's no Tin Hau temple, no `garrison` and no stall `tarp` runs.
- **Nathan Road:**
  - **Layout:** rebuilt with wide gaps between the blocks, and a neon sign over the middle of each (`neon:[x,height][]`, clear of the Mong Kok crystal). Each hangs from a steel arm off the nearer façade and flashes with the blackout's pink pulse.
  - **Reeling a sign:** the Kelp Line reaches up to a sign by its distance along the street. Reeled, the sign tears down, falls and lands on what's under it (`NEON.damage`, cars punted), then lies live for `NEON.live` s. While live it burns and stuns troops within `reach`, or `wetReach` on a wet street (rain or water, the blackout's `wetAt`). After that it's dead.
  - **Not yet:** a sign as a throwable prop, and the double-deckers and minibuses.
- **Test hook:** `clearCars` (the line takes the nearest thing, and parked cars sit in the gaps).
- **Pins:** the `hkg` data pin moved again (the shelter's water, the three new layouts). The scaffold test's no-water check now exempts the shelter.

## Card 6: Act 2, the harbour

**Status: built.** `hkgKwaiChung()`, `hkgTST()` and `hkgHarbour()` in `src/levels.ts`; `BOXES`, `PORTAL`, `GRIDLOCK` and `FERRY` in `src/config.ts`; `setupHk2`/`tickHk2` and the draws in `src/game.ts`; tests in `tests/hkg-act2.test.ts`. Everything is opt-in (the deco `boxes`, `harbourTunnel`, `ferries`).
- **Kwai Chung Container Terminals:**
  - **The berth:** deep water off the quay, with a gunboat in it. The level starts on the quay (`spawn`, not `start`, which would announce two exits).
  - **Container stacks:** three rows across the quay, 6–8 boxes high, each box its own colour. That's tall enough to topple (`FEEL.toppleMinHeight`).
  - **Reeling a stack** yanks the bottom box out and tips the stack away from him, down the row. It falls like a tower, and HK's domino falloff takes the next stacks with it.
  - **Not yet:** the gantry cranes, and boxes as throwables.
- **Tsim Sha Tsui:**
  - **Landmarks:** the Peninsula and the Clock Tower.
  - **The Cross-Harbour Tunnel's portal** (`harbourTunnel`): the army's reinforcements drive up out of it every `PORTAL.every` s (up to `cap` alive). They stop while `PORTAL.jam` or more wrecked, flattened or Tangled cars lie across its mouth.
  - **Gridlock:** in a jam of `GRIDLOCK.chain` or more cars, a burning wreck beside it lights the nearest jammed car. Each car goes up after its fuse: a blast, a flattened burning wreck, and the next car down the line catches.
  - **Not yet:** `art:'marinehq'` (it's still `command`) and the `garrison`.
- **Victoria Harbour, Signal No. 8:**
  - **The water:** flooded from the promenade to the Wan Chai waterfront, about 70% of the 11 screens, with the bed 300 px under the surface. Sargathoth walks the bed under the navy (two gunboats, a destroyer, two police launches); swimmers cross at the surface.
  - **Barges:** five at anchor (`wharves`, the Sydney deck code) as decks to stand and fight on. The crystal has grown through the mid-harbour barge and stands on its deck while the deck holds (`growthFloor`).
  - **Star Ferries** (`ferries`, the bateau code with a ferry look) carry Stage 2 (`FERRY.carries`). The first is moored against the promenade to jump aboard. Riding was gated on `bateaux`, so it now checks `rideables()`; Paris is unchanged.
  - **The storm:** rain for the whole level (a storm `moodRamp`), so every arc reaches its wet distance.
  - **Not yet:** typhoon gusts and flying debris (`GUST`), the tunnel tube on the bed, waves across the decks, ferries on a schedule. Card 4's leftovers wait on the gusts: a reeled pole arcing where it lands, and arcs running along the water.
- **Test hooks:** `jamAt` (snarled traffic), `burnAt` (a burning wreck) and `flattenAt`.
- **Pins:** `hkg` moved again. The blackout data test allows the harbour fewer poles (it's mostly water), and the scaffold's no-water check also exempts Kwai Chung and the harbour.

## Card 8: Act 3, levels 7 and 8

**Status: built.** `hkgMidLevels()` and `hkgAdmiralty()` in `src/levels.ts`; `ESCALATOR` and `STRAY` in `src/config.ts`; `setupHk3`/`tickHk3`, `strikeHk3` and the draws in `src/game.ts`; tests in `tests/hkg-act3.test.ts`. Everything is opt-in (`escalator`, `stray`).
- **Card 7 comes after this one.** Admiralty only needs Atomotitan's look, not his kit, so Act 3's levels went first.
- **The Mid-Levels:**
  - **Sheung Wan** first, with bamboo on the tenements. Then the hillside: a clear slope rising 170 (authored) to the terrace of towers at the top. Buildings only stand on the flat.
  - **The escalator** (`escalator:[x0,x1,dir]`) runs the length of the slope. It's a covered walkway in `ESCALATOR.sections` sections that carries anything standing on it (the kaiju and ground troops) at `speed`.
  - **Breaking it:** a stomp (Pound, dive) or a Heavy breaks a section. What stands on a broken section slides back downhill at `slide`. Light attacks don't touch it, so fighting on it doesn't wreck it by accident.
  - **The drive housing** at the top: a Heavy on it reverses the escalator (`reverseCool` between turns). It carries the troops on it down to him, and him down with them.
- **Admiralty:**
  - **The layout:** the towers, then the Convention Centre (the target, still `art:'command'`), then the harbour off the east end.
  - **Atomotitan** stands in the water there, wading, facing the city (`stray`). It's his final form, the approved Stage 3 art at boss size (`ATOM_STAGE`, `ATOM_SCALE`), as in the fight (open question 9).
  - **Stray beams** (`STRAY`): every `every` s a pink sightline shows from his jaws to the kaiju's middle for `warn` s. Then the beam fires for `fire` s, sweeping down through the mark into the street.
  - **What it hits:** it pierces buildings built with no more than `cut` hp (they come down) and stops at the first sturdier one, which takes `wall` damage per tick. Troops and aircraft on it take `unitDamage`; the kaiju takes `damage`, once per beam. Cover is a building that's sturdy and taller than most of him.
  - **The target** takes wall damage when the beam crosses it, so sweeping it through the garrison and the Convention Centre pays.
  - **Lights out:** when the target falls the blackout goes to state 4 (card 4).
- **Not yet:** the Peak Tram's line on the skyline, the dried-seafood shopfronts, `art:'convention'`, the `garrison`. The escalator doesn't carry vehicles.
- **Test hooks:** `strayNow`, `breakEsc(i)`, `reverseEsc()`.
- **Pins:** `hkg` moved again. The terrain, water and scaffold lists take the Mid-Levels (ground) and Admiralty (ground and water).

## Card 7: Atomotitan's boss kit

**Status: built.** `ATOMOTITAN_BOSS` in `src/config.ts`; the `atom` branch of `src/rival.ts` (`tickAtom`, `beginAtom`, `atomTelegraph`, `atomMouth`, `feedPlate`); the draw, his strips and his debug state in `src/game.ts`; tests in `tests/atomotitan-boss.test.ts`.
- **Art (open question 9):** his final form, the approved Stage 3 strips at boss size (`ATOM_STAGE=3`, `ATOM_SCALE=4.6`: the same height on
  screen as the Stage 1 boss at 6, since the Stage 3 art is taller for its length): idle, walk, the light combo, heavy rear/slam, the
  stomp (`pound`, wound up to its impact frame over the telegraph and played on through the shockwave), crouch, jump, slam landing, beam
  charge and loop, Ult charge, roar and pound (the roar, then the pound loop while the Rave fires). His beam comes out of the jaws (the
  beam loop's `mouth`) and the Rave out of his plates (the middle plate of `RAVE_BEAMS_S3`): the game sets `mouthAt`/`raveAt` on the
  rival from the art every frame; without art loaded (tests) they fall back to his box. (Stage 1, the first version, put both near his
  feet: the box points sat far below the drawn head.)
- **The kit:** heavy and straightforward. He walks the kaiju down.
  - **Up close:** the combo (three swings on a beat). Every third close move is the Stomp instead, a shockwave along the street that a jump clears.
  - **Mid range:** the Butt Slam every fourth move: a crouch, a hop to where the kaiju stood, a slam on landing.
  - **At range:** the Fission Beam out of his jaws. It's aimed, then swept after the kaiju at `beamTurn`, and it stops at the first building (which burns). Cover is how you live.
  - **Plate charge:** landed hits and buildings he brings down fill it, and so does a feeder (card 9, `RivalEnv.feed`). A full plate makes the next beam the big one (wider, harder, longer), which spends it.
  - **Atom Rave:** once, below `raveBelow`, or when the finale says so (`RivalEnv.raveReady`). Beams fan out of his plates and each stops at a building. A Heavy breaks the charge.
- **Tokyo** still has `boss:'Atomotitan'`, so its arena gets the kit too until the Tokyo rework.
- **Retargeted tests:** the Kaiban, Belial and Myrmex boss tests used Atomotitan as their "boss with no kit" example; they use Mogurodon now.

## Card 9: Central

**Status: built.** `hkgCentral()` in `src/levels.ts`; `FEEDER` in `src/config.ts`; `setupFeed`, `tickFeedFinale`, `feedBreak`, `tickFeedRetreat` and `drawFeed` in `src/game.ts`; tests in `tests/hkg-finale.test.ts`. Opt-in through `finale.feeders` (and `finale.bands`).
- **The layout:** the approach through Statue Square and the old Supreme Court, the army's last push. Then the towers: the Bank of China, the HSBC Building and IFC Two, with the harbour off the east end. Three grids, starting at blackout state 2 (the island is still lit when you arrive).
- **The wake:** crossing `finale.wake` brings Atomotitan up out of the harbour with his full kit (card 7).
- **Feeders:** `finale.feeders` names one tower per break (IFC Two, then the HSBC Building). A pink arc runs from the live feeder to his plates and fills them at `rate`.
  - **A break needs both** his health at the break fraction (`hpFloor` holds him there) **and** that phase's feeder down. Whichever lands second triggers it. He heals `breakHeal`, the screen shakes, and the next feeder goes live.
  - **The lights go out each break:** `finale.bands` names the grid that goes dark at each break (`bandsOut` masks it out of `gridNow`). The last break calls `lightsOut()`, so the final phase is full blackout with only his plates lit, and the finale tells him he may Rave (`RivalEnv.raveReady`).
- **The end:** at 0 health his plates go out and he wades back into the harbour, fading as he goes (`retreatSpeed`, `retreatFade`). Then the city is conquered.
- **Not yet:** the ferry piers, the skyline's lit and dark bands as separate art (the grids do the job for now), Holdfast near him.
- **Pins:** `hkg` moved again. The terrain and water lists take Central. The blackout test now expects Central at state 2 with three grids, and the SF Act 3 test allows Central's finale because it has `feeders`.

## Card 10: Cheung Chau

**Status: built.** `hkgCheungChau()` in `src/levels.ts`; `BUNS` and `PIU_SIK` in `src/config.ts`; `spillBuns`, `reelBuns`, the parade (`spawnFloat`, `rideFloat`, `pitchCrew`, `wreckFloat`) and `tickCc` in `src/game.ts`, with the `buns` building deco; tests in `tests/hkg-cheungchau.test.ts`. Opt-in through `buns` and `parade`.
- **The layout:** the fishing harbour at the west end (a raft of junks, a marine police launch), the waterfront lanes and Pak Tai Temple, then a slope up onto the festival ground (`rise` 60, authored) with its three bun towers, and down the far side into the lanes. Blackout state 1. Light military: police, two helicopters, the launch.
- **Bun towers** (`buns`, buildings with deco `buns`): bamboo cones clad in buns. They're climbable like any building.
  - **Reeled**, a tower comes down toward him and its buns pour off the same way. Brought down any other way (smashed, toppled by a neighbour), it spills them in the way it fell. Each tower spills once.
  - **The buns** roll: they slow on the flat (`friction`) and speed up down a slope (`gravity`). One rolling at `minBowl` or faster bowls a ground unit over (damage scales with speed, plus knockback and a stun) and keeps rolling. Buns that reach the water sink. Buns don't hurt him.
  - **The domino:** the towers stand a tower's height apart, so one felled the long way can take the next one down with it. That's the city's domino topple, and it suits the set piece.
- **The parade** (`parade:[x0,x1]`): piu sik floats roll west down the whole island at `speed`, one every `every` s, at most `cap` at once. Each carries a crew of police on its deck.
  - **Riding one:** he jumps on (the deck is a one-way floor from above, at any stage) and it carries him. Landing on it pitches the crew off, or crushes them.
  - **Wrecking one:** his strikes damage it (not the one he's riding). At 0 hp it breaks up and the crew spill out stunned.
- **Departures from the plan:** the buns are their own light bodies rather than `src/rolling.ts` vehicles. They use the same slope (`slopeAt`), but they don't need the cars' state machine. The floats are new art (a decked flatbed and a child in costume on a pole), not the MEX/NYC float reskinned.
- **Not yet:** the ferry ride back into Central (the rejoin is the existing `after:'The Mid-Levels'`), a bun-snatching race up the towers.
- **Test hook:** `paradeNow()`.
- **Pins:** `hkg` moved again. The terrain, water and scaffold lists take Cheung Chau, and the Act 1 junk check allows its raft.
