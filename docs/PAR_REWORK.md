# Paris rework plan (campaign redesign, city 4)

**Status: cards 1 (scaffold), 2 (the swarm), 3 (Act 1), 4 (Act 2), 5 (Myrmex's boss kit), 6 (Act 3 levels 7–8), 7 (Tour Eiffel, the boss level) and 8 (Versailles, the secret level) done: every card is in.** Every open question is settled (see "Open questions"). The eight work cards are at the end of this file. In: the city entry, the nine placeholder route levels and Versailles, the `par-classic` fixture city, the opt-in `catacombs` field, the swarm schedule (`swarm`, `hives`, `hivesAuto`, `swarmOn`, `HIVE`), Act 1's three real levels (the drain dive `drains`/`DRAIN`, CRS water cannons `cannons`/`CANNON`, the Hôtel de Ville `art:'mairie'`, Les Halles' hives and crystal, the `response` cap), Act 2's three real levels (`iron`/`IRON`, the Opéra's big hive `hiveBig`/`HIVE.big`, the Grand Palais `art:'nave'`, the `flypast`/`FLYPAST`, rideable bateaux-mouches `XOCHI.ride`, the Louvre's crystal and two exits), Myrmex's boss kit (`MYRMEX_BOSS`, the `myrmex` branch of `src/rival.ts`, poison on the kaiju, the legs hook for card 7), Act 3's levels 7 and 8 (Montparnasse's gallery collapses `galleries`/`GALLERY` and the climbable Tour Montparnasse, Les Invalides' target `art:'invalides'` and infested `comb` buildings `HIVE.comb`, the rising), the Tour Eiffel boss level (`EIFFEL`, the opt-in `finale.legs`, four stages, Myrmex's retreat south-east), tests (`tests/par-scaffold.test.ts`, `tests/par-swarm.test.ts`, `tests/par-act1.test.ts`, `tests/par-act2.test.ts`, `tests/myrmex-boss.test.ts`, `tests/par-act3.test.ts`, `tests/par-eiffel.test.ts`), the QA playthrough (51 levels; the bot has two Belial-only rules and the Tour Eiffel rules) and the README. Card 8 can start now. Balance (Acts 1 and 2 as Belial at `difficulty:2`) is for the user's playtest, not the bot.

Paris gets the treatment San Francisco, New York and Mexico City got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block).

## Fixed decisions (proposed)

- **Playable kaiju: Belial.** Beating him at Estadio Azteca unlocks him. Paris sets `kaiju:'Belial'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`). His player kit (Acid Vomit, Acid Pounce, Acid Deluge, corrosion, puddles) and all three stages of art are already in.
- **Boss: Myrmex.** The redesign rule makes each city's final boss the next city's kaiju, and next is Sydney. Paris sets `boss:'Myrmex'`. Beating him unlocks Myrmex and Sydney through `conquerCity`.
  - Myrmex had no boss kit (only `KAIBAN_BOSS`, `TLEZCATL_BOSS`, `BELIAL_BOSS` existed). `MYRMEX_BOSS` is card 5 (done), the counterpart of MEX card 5.
  - Sydney keeps `boss:'Myrmex'` until the Sydney rework moves it to Sargathoth. Until then a campaign meets Myrmex in both cities: the same interim state Paris is in today with Belial.
  - The Free Play arena and every test that names `Belial Arena` get retargeted by string search.
- **Nine route levels plus one secret level**, on the shared growth curve:
  - **Act 1:** Stage 1, cap 1. The last level's crystal lifts the cap to 2.
  - **Act 2:** Stage 2, cap 2. The branch level's crystal lifts the cap to 3.
  - **Act 3:** Stage 3, cap 3, soft floor Stage 2.
- **Difficulty stays at 2** in `CITIES` until playtest.
- **The old five Paris districts become a fixture city**, `par-classic`, off the route, the way `nyc-classic` and `mex-classic` did (Left Bank, Grand Boulevards, Crystal Citadel, Seine Offensive, Belial Arena, verbatim). Appended after `mex-classic` so no city index moves.
- **The catacombs twist goes opt-in and lives in one level: Montparnasse (level 7).** Same reasoning as Mexico City's sinking: everywhere stops being special. The scaffold swaps the `style()==='par'` gate (`cata` in `src/game.ts`, around the `addPit` call) for a `BlockDef` field `catacombs:true`, set on the five `par-classic` blocks and on level 7 only.
- **Saves don't change.** Checkpoints store a position on `CAMPAIGN` and the city order doesn't move, so no `SAVE_VERSION` bump. Counts do: per-city levels `[9,9,9,9,5,5,5]`, route levels 47 → 51.

## Story thread

Mexico City was acid below, fire above. Paris keeps the shape with new players: **below, Belial** (who is now the player, at home in the sewers and catacombs) and **above, the swarm** (Myrmex, who has got here first and is nesting in the city's iron).

1. **Arrival.** Belial dove down the Azteca storm drain into the Drenaje Profundo, heading for the sewers of Paris. He comes up out of a sewer outfall in the Seine embankment below Île de la Cité, with Notre-Dame above him.
2. **The swarm (Myrmex).** Something has colonised the rooftops. Paris really does keep beehives on its roofs (the Opéra Garnier has them). Here they've gone wrong:
   - **Act 1:** stray drones, a few at a time, stinging troops and buzzing the kaiju (they never sting it; a burst hive's drones do). The first odd hive on a roof in Les Halles.
   - **Act 2:** hives on the landmarks. The Opéra's roof is one big nest. Swarms come off them when disturbed.
   - **Act 3:** swarm clouds dim the sky, buildings packed with comb, and the hive that matters is visible on the Eiffel Tower from every level.
3. **The iron.** Paris is a stone city with an iron skeleton: the Eiffel Tower, the Grand Palais nave, the Galeries Lafayette dome, the Louvre pyramid, the bridges. Acid eats iron. That's the player's thread: the city's stone is heavy and slow to corrode, but anything iron goes fast, and the biggest piece of iron in the city is where the swarm lives.
4. **The fight.** At the Eiffel Tower, Myrmex comes down off his hive in the lattice.
5. **Retreat.** At 0 health Myrmex isn't KO'd. With the tower corroding out from under the hive, he lifts off the summit with what's left of the swarm and heads south-east, for Sydney (bull ants, *Myrmecia*, are Australian: he's going home).

## The swarm schedule

Like Popocatépetl, one opt-in level field sets the swarm's state for the level: `swarm:0|1|2|3|4`. No other city sets it.

| State | Levels | In play |
|---|---|---|
| 0 | default (no field) | nothing. `par-classic` unchanged |
| 1 `strays` | Act 1 (1–3) | a few wandering drones: they sting troops and cars, and only buzz the kaiju. Level 3 adds the first hives |
| 2 `hives` | Act 2 (4–6) | hives on roofs and landmarks (`hives`), burst by a hit into a swarm that attacks the nearest thing |
| 3 `clouds` | 7, 8 until the target falls, the secret | hives burst on their own (`hivesAuto`, the `seepsAuto` counterpart); a light dimming of the sky |
| 4 `rising` | 8 after the target falls, 9 | the sky goes dark with the swarm, a banner (`THE SWARM RISES`) |

- **Drones are neutral.** They go for the nearest target: troops, aircraft, the kaiju. That makes them a tool: burst a hive next to an emplacement and let them work.
- **Acid kills drones.** Acid Vomit through a swarm thins it; Acid Deluge clears the sky. A hive hit by acid dissolves without bursting. The player's ranged attack is the answer to the city's hazard, the same way lava crust answered the Azteca flood.
- **Reuse:** Myrmex's Swarm drones (`swarmSpeed`, `swarmSting`, targeting) are already in the player kit. The hazard version is a `HIVE` config block that spawns those drones with a neutral target rule, not a new flying system.

## Belial's kit vs Paris

Ratings 4/5/1/4: fast, fragile, long reach. Acid Vomit (a held arcing stream that corrodes), Acid Pounce (a leaping slam that corrodes the landing and lays puddles), Acid Deluge (Ultimate: acid rain that fully corrodes whatever it soaks), corrosion stacks that make targets take more damage and make buildings give way at `corrodeBreak`. So the city is built to be **dissolved, not smashed**, and to keep a fragile kaiju moving:

- **Heavy limestone** (Paris's `slab:1.45`) makes buildings slow to punch down but no harder to corrode, so acid is the efficient tool and brute force isn't.
- **Iron and glass** (an opt-in `iron` material, level 4 on) corrode several times faster. The landmarks are where acid shines.
- **Long Haussmann rooftop runs** at an even cornice height are Pounce runways: across the roofs, down onto a convoy.
- **Drains and sewers** are his escape: with defence at 1 he needs ways out. The drain dive (level 1) carries him under the street.
- **Wide avenues and the Seine quays** give Acid Vomit room to arc onto troops below.

## Levels

Columns: screens / kind / growth `startStage-cap(capLift)` / military `tier`.

### Act 1: The islands and the old centre (Stage 1, the Police nationale, then the Gendarmerie)

**1. Île de la Cité** (7 / district / 1-1 / tier 1)
- **Route:** start in the sewer outfall in the embankment wall below the island, waist-deep in the Seine. Climb the quay wall onto the lower quay, then up to street level. Notre-Dame (`|twin`, the rebuilt spire), the Sainte-Chapelle, the Pont Neuf. Police boats on the river, bateaux-mouches moored at the quay, patrol cars on the bridges.
- **Swarm:** state 1. The first stray drones over the cathedral.
- **Reuses:** water bands, police boats, climbing, a `spawn` start (Templo Mayor's pit start, drawn as a sewer outfall).
- **New:** **the drain dive.** Marked storm drains in the street (`drains:[x,x][]`, linked in pairs): stand on one and press S to drop in, come up out of its partner with a short burst of acid. Only four kaiju can use it, the ones that already live underground: **Mogurodon** (the burrower), **Belial** (the sewers), **Tlézcatl** (the magma) and **Myrmex** (the ant, a tunneller). Each comes up its own way: Belial in an acid splash, Tlézcatl in a lava burst, Mogurodon in a spray of earth and paving, Myrmex in a puff of venom. Still size-gated: Stage 1 and 2 drop in, Stage 3 is too big and stands on the grate like a manhole. For Kaiban, Sargathoth and Atomotitan in Free Play a grate is just a grate. It's the level's escape hatch and the city's sewer identity.

**2. Le Marais and the Hôtel de Ville** (7 / stronghold / 1-1 / tier 2)
- **Route:** east into the Marais: narrow medieval streets, then the Place de l'Hôtel de Ville. The target is the Hôtel de Ville: an ornate Renaissance-revival facade with the police command post in the square.
- **Reuses:** stronghold, `garrison`, flank toppling, police and SWAT.
- **New:** **CRS water cannons.** Riot-police water-cannon trucks (a vehicle kind) that hose the kaiju back and **rinse corrosion** off the buildings and units they spray: **one stack per pass** of the jet (`rinseStacks:1`), not a full wipe. A target at full stacks under steady spray drifts back down; a quick Acid Vomit tops it up again. They're the first enemy that pushes back on Belial's work, so you learn to kill them first, but they slow you down rather than undo you. Plus Hôtel de Ville target art (`art:'mairie'`).

**3. Les Halles and Châtelet** (7 / district / 1-1(2) / tier 2)
- **Route:** the Forum des Halles under its canopy, the Saint-Eustache church, the Châtelet fountain. The RER and Metro hub runs underneath. The crystal is under the Forum, and it lifts the cap to 2. The Gendarmerie rolls in at the exit (`guard`).
- **Reuses:** subway, `crystal`, `guard`, street junk (Morris columns, café tables), the population system.
- **New:** **hives** (config `HIVE`, level field `hives:number[]` on roofs). A hit bursts one into a drone swarm that stings the nearest thing. Acid dissolves one without a burst. Built the way `STEAM`/`vents` and `ACID`/`seeps` were.

### Act 2: The Right Bank (Stage 2, the Gendarmerie, then the army)

**4. Opéra and the Grands Boulevards** (7 / district / 2-2 / tier 2)
- **Route:** the boulevards, the Opéra Garnier (`|dome`, its roof one huge hive), the Galeries Lafayette's glass dome, a covered passage or two.
- **Swarm:** state 2. Break the Opéra's roof and the biggest swarm yet comes off it.
- **Reuses:** `HIVE`, climbing, Haussmann rooftop runs.
- **New:** **iron and glass.** An opt-in per-building `iron:true`: corrosion builds `ironCorrode` x faster and the building gives way earlier. Drawn with exposed girders and glass. The Galeries dome, the covered passages and a few modern blocks have it. It's the city's material lesson and carries through Act 3 to the tower.

**5. Champs-Élysées** (8 / stronghold / 2-2 / tier 3)
- **Route:** west up the Champs from Concorde (the obelisk), past the Grand Palais, to the Étoile. The army holds the avenue with armour. The target is the **Grand Palais**: its iron-and-glass nave turned into the army's field HQ (`art:'nave'`, `iron:true`), so the target itself teaches the iron lesson.
- **Reuses:** stronghold, tanks, flank toppling, the `|arch` landmark (Arc de Triomphe), `iron`.
- **New:** **the flypast.** Jets (the existing `jet` unit, normally tier 4) come in early here as scripted strafing runs straight down the avenue, in formation, trailing blue-white-red smoke that hangs over the street and briefly screens the view. Opt-in level field `flypast:{every:number, size:number}`. Belial lobs Acid Vomit up into their path; a corroded jet trails black smoke and goes down a few seconds later.

**6. The Louvre and the Tuileries** (8 / district, two exits / 2-2(3) / tier 3)
- **Route:** there-and-back. Start mid-map on the Rue de Rivoli. The Louvre's courtyards and the glass pyramid (`iron:true`), the Tuileries gardens, the Seine alongside as a water band (over a Stage 2 head, wading at Stage 3, so the crystal opens it). The crystal is under the inverted pyramid and lifts the cap to 3.
- **Exits:** east → across the Pont Neuf to Montparnasse (main route). West, along the river past the Musée d'Orsay → the RER C to Versailles (secret).
- **Reuses:** `exits`, `capLift`, water bands, park ground, `iron`, Xochimilco's canal current and floating vehicles.
- **New:** **bateaux-mouches you ride.** The tour boats are floating platforms on a current along the Seine band: stand on one at Stage 2 to cross water you can't wade, or acid one and sink it under whatever's on it. It extends the trajinera code from Xochimilco (floating vehicle + `current`) with "carries the kaiju".

### Act 3: The Left Bank (Stage 3, the full military)

**7. Montparnasse and the Catacombs** (8 / district / 3-3 / tier 4)
- **Route:** the Tour Montparnasse (the lone skyscraper, climbable), the cemetery, Denfert-Rochereau and the catacomb entrance. The Eiffel Tower with its hive is in the far skyline.
- **Swarm:** state 3. Hives burst on their own.
- **Reuses:** the catacombs twist (`catacombs:true`, this level only), climbing, `HIVE`, `hivesAuto`.
- **New:** **gallery collapses.** The catacomb galleries run along marked lines under the street (`galleries:[x0,x1][]`). A slam over one doesn't just open a pit, it runs: the cave-in travels along the gallery and drops a whole row of buildings, convoys and emplacements into the ossuary. The twist made into a weapon.

**8. Les Invalides** (8 / stronghold / 3-3 / tier 4)
- **Route:** the Esplanade, the Hôtel des Invalides (the gold dome, `|dome`) and the École Militaire. Les Invalides really is the seat of the Military Governor of Paris, so it's the army's last stand: the target is the governor's command post under the dome (`art:'invalides'`). The Champ de Mars and the tower are at the west end.
- **Swarm: it rises.** The level starts at state 3. When the target falls, state 4: the sky darkens, the swarm boils off the tower, a banner.
- **Reuses:** stronghold, `garrison`, the full military, `HIVE`.
- **New:** **infested buildings.** A building marked `comb:true` is packed with nest. Breaking it releases a swarm from the whole footprint. The army has dug in among them, so the play is to crack an infested block over a garrison and let the swarm do the work.

**9. Tour Eiffel** (6 / boss / 3-3 / tier 5)
- **The approach:** two screens of the Champ de Mars and the last push.
- **The arena:** the tower, its four legs, the first and second platforms, the summit. Myrmex has built his hive into the lattice. He's a jumper and glider with the longest reach in the roster (3/4/2/5): he works from the platforms, throws venom bombs that leave poison clouds, and brings the Swarm.
- **Breaks: corrode the legs.** Myrmex's HP alone doesn't move the fight on. Each break needs **both**: his health down to the break fraction, **and** the current leg (or section) corroded through. Whichever lands second triggers the break. Until the leg goes he heals nothing but keeps his perch, so damage past the fraction is banked, not lost.
  - **The legs** are `iron` tower parts with their own corrosion meter (`EIFFEL.legHP`, stacks from Acid Vomit, Pounce and Deluge, decaying slowly out of the acid). A leg at full corrosion and `corrodeBreak` gives way.
  - **Myrmex fights for them.** He drops venom bombs onto the leg you're working, and his drones go for you while you stand at it, so corroding a leg is a commitment under fire, which suits a fragile kaiju that has to dart in and out.
  - **The order:**
    1. The ground: Myrmex on the first platform, Belial below. Corrode the first leg.
    2. The leg fails, the tower lists, the first platform drops to a ramp: the fight goes up it. Corrode the second-platform supports.
    3. The second platform falls away: the hive is exposed. Corrode the hive's mounting.
    4. The last stretch near the summit, HP only.
  - **Other kaiju (Free Play).** Without acid, heavy hits, slams and the Ultimate chip the legs directly (`EIFFEL.bluntIron`, a fraction of their damage), so any kaiju can win, just slower. Tlézcatl's fire heats the iron for a short damage bonus. Belial is the fastest by a distance, which is how it should be in his city.
- **Reuses:** the `finale` machinery (`wake`, `breaks`, `retreats`), the climbing finale's perches from the Empire State (`finale.perches`, `perchesOf`, `cutLedge`), `iron`, `HIVE` drones.
- **Finale:** at 0 health Myrmex lifts off the summit with the swarm and is gone south-east. `conquerCity` unlocks Myrmex and Sydney.
- **New:** **Myrmex's boss kit** (its own card) and **a corrodable finale**: an opt-in `finale.legs` where each break needs the rival's HP fraction and the matching tower section corroded through. Test that HP alone never breaks, a leg alone never breaks, both together do in either order, blunt damage works for a non-acid kaiju, and no other finale picks it up.

### Secret: Versailles (5 / district / 3-3 / tier 5, `secret:true`, `after:'Montparnasse and the Catacombs'`)

**The idea: mirrors and fountains.** A short playground level built round a set piece, like Coney Island and Xochimilco, not a military push.
- **Getting there:** grow to Stage 3 at the Louvre, wade the Seine to the west exit, take the RER C out to Versailles. It brings you back to rejoin at Montparnasse, so the main route skips nothing.
- **Route:** the palace front and the Cour de Marbre, the Hall of Mirrors, the gardens (topiary, parterres, the Bassin d'Apollon), the Grand Canal as a water band.
- **Swarm:** state 3 (no rising yet). Hives in the orangery.
- **Military:** tier 5 but light: the Garde Républicaine (mounted, ceremonial), a few helicopters.
- **New:**
  - **The Hall of Mirrors reflects acid.** A mirrored wall bounces the Acid Vomit stream instead of stopping it, so you can bank shots down the gallery. Any other ranged attack bounces too (Free Play).
  - **Fountains rinse.** The fountains run as standing water-cannon zones, at the same rate (one stack per `rinseTick` in the spray), so a target in a fountain's spray needs more acid to stay corroded; break the fountain and the acid sticks.
- **Tests:** mirrors bounce the stream (and only the stream's own level picks them up); fountains rinse corrosion; none of it appears elsewhere.

## Open questions

1. **Boss arena.** Settled: the Eiffel Tower. What separates it from the Empire State: there the player climbed to the boss; here the boss owns the air and the player brings the tower down to him.
2. **The secret.** Settled: Versailles. The catacombs stay in level 7.
3. **Corrodable finale.** Settled: corrode the legs. Each break needs the HP fraction and the leg; blunt damage chips iron for other kaiju in Free Play.
4. **Act 2 stronghold.** Settled: Champs-Élysées, the Grand Palais target, and the jet flypast (built on the existing `jet` unit).
5. **Water cannons rinsing corrosion.** Settled: one stack per pass (fountains at Versailles rinse at the same rate).
6. **Night level.** Settled: none. Paris stays soft overcast; the swarm's darkening sky at state 3 and 4 is its one change of light.
7. **Drain dive scope.** Settled: Mogurodon, Belial, Tlézcatl and Myrmex only, at Stage 1 and 2 (Stage 3 never fits). Each surfaces with its own burst (acid, lava, earth, venom).

## Shared notes (every card)

Each card stands alone: start a session with the card's text. Read this whole file first, then `docs/MEX_REWORK.md` for the systems it reuses (and `docs/NYC_REWORK.md` behind that).

- **Order.**
  - Card 1 (scaffold) blocks everything.
  - After it: cards 2 (the swarm), 5 (Myrmex's boss kit) and 8 (Versailles, minus its fountains) can run in parallel.
  - Card 3 (Act 1) needs card 2 for Les Halles' hives.
  - Card 4 (Act 2) needs card 3 (water cannons' rinse, the drain dive) and card 2.
  - Card 6 (Act 3 levels 7–8) needs cards 2 and 4 (`iron`).
  - Card 7 (Tour Eiffel) needs cards 2, 4 and 5.
  - Card 8's fountains need card 3's rinse.
  - They all touch `src/game.ts` and `src/levels.ts`, so expect small merges when cards run in parallel.
- **Tests.** `npm test` builds and runs everything.
  - A full run rewrites `qa/stress.json` timings. Revert that file unless the change is intended.
  - The river test `pulls a whole train out of a pit` is flaky under full-suite load. Re-run it alone if it fails.
  - Run `npm run qa` when a card changes the route or level contents the QA playthrough checks, and commit the new `qa/playthrough.json`.
- **Opt-in rule.** Every new behaviour is an opt-in `BlockDef` field or config block, documented where the `BlockDef` type lives in `src/levels.ts` (or beside the config block in `src/config.ts`), with a test that no other level picks it up. SF, NYC, Mexico City, `nyc-classic`, `mex-classic` and `par-classic` must stay byte-identical, and Sydney, HK and Tokyo must not change. `tests/sydney.test.ts` pins every city's data hash; a card that changes Paris's levels re-pins `par` only.
- **Belial is forced, other kaiju still matter.** A campaign plays Belial here, but Free Play lets any unlocked kaiju into any conquered city. Every mechanic has to work (or harmlessly not apply) for the others. Each card's tests include one non-Belial run of its level.
- **Seeing it in the browser.**
  1. `npm run build`, then serve `dist/`.
  2. In a Playwright init script, set `window.__kaijuTest=true`. This exposes `kaijuTest` and `kaijuDebug`.
  3. Seed `kaiju-arcade:permanent:v3` (`emptyPermanent()` with every `KAIJU` unlocked) and `kaiju-arcade:campaign:v3` = `{version:3,id:'s',initials:'TST',kaiju:'Belial',city:CAMPAIGN.indexOf('par'),banked:0}`. All of these are importable from `/campaign.js`.
  4. Reload, click `#continue` then `#begin-city`, then `kaijuTest.goto(blockIndex, x)` / `kaijuTest.teleport(x)`.
  5. Paris block indices after card 1: 0 Île de la Cité, 1 Le Marais and the Hôtel de Ville, 2 Les Halles and Châtelet, 3 Opéra and the Grands Boulevards, 4 Champs-Élysées, 5 The Louvre and the Tuileries, 6 Montparnasse and the Catacombs, 7 Les Invalides, 8 Tour Eiffel, 9 Versailles.
  6. The old districts: `kaijuTest.gotoCity('par-classic', block)`.
- **Screenshots.** Save before/after shots to `docs/screenshots/` (`par-<card>-*.png`).
- **Docs.** Each card marks itself done in this file's Status line and adds a "notes for later cards" line under "Done: notes for later cards" (create the section with card 1), and adds its README entry the way the Mexico City cards did.

---

## Card 1: Scaffold — the city entry, the route and the `par-classic` fixture

**Done.** Notes for later cards are under "Done: notes for later cards".

**Goal.** Paris is laid out the redesign way: nine route levels and one secret level, as placeholders with the right names, sizes, kinds, growth, tiers, exits and rejoin. Belial is forced, Myrmex is the boss, and the old five districts survive as an off-route fixture city. *Blocks every other card.*

**Read first.** MEX card 1 (`docs/MEX_REWORK.md`), which this copies step for step: `MEX_CLASSIC`, the `sinking` gate, `tests/mex-scaffold.test.ts`.

**Do.**
- **City entry** (`CITIES` in `src/levels.ts`, `id:'par'`): add `kaiju:'Belial'`, change `boss` to `'Myrmex'`. Leave `difficulty:2`, the mood, palette, material and style.
- **The `par-classic` fixture.** Move today's five `district('par', …)` blocks verbatim into a `PAR_CLASSIC` array. **Append** a `CITIES` entry `id:'par-classic'`, `name:'Paris (classic)'`, `code:'PAR'`, `boss:'Belial'`, same difficulty, colours, mood, `style:'par'`, no `kaiju`, and append `PAR_CLASSIC` to `LEVELS` at the same index, after `mex-classic`, so no city index moves. Not in `CAMPAIGN`, Free Play, the map or records.
- **The catacombs gate.** The pit code in `src/game.ts` (the `cata` flag beside `addPit(…TW.catacombDepth…)`) keys off the Paris style. Change it to an opt-in `BlockDef` field `catacombs:true` (document it). Set it on all five `PAR_CLASSIC` blocks and on Montparnasse only.
- **The nine plus one placeholders** (`cityLevel('par', …)` with a simple pattern; the act cards replace them):

  | # | Name | Screens | Kind | Growth (start-cap(lift)) | Tier | Notes |
  |---|---|---|---|---|---|---|
  | 1 | Île de la Cité | 7 | district | 1-1 | 1 | |
  | 2 | Le Marais and the Hôtel de Ville | 7 | stronghold | 1-1 | 2 | |
  | 3 | Les Halles and Châtelet | 7 | district | 1-1(2) | 2 | crystal |
  | 4 | Opéra and the Grands Boulevards | 7 | district | 2-2 | 2 | |
  | 5 | Champs-Élysées | 8 | stronghold | 2-2 | 3 | |
  | 6 | The Louvre and the Tuileries | 8 | district | 2-2(3) | 3 | there-and-back, two exits |
  | 7 | Montparnasse and the Catacombs | 8 | district | 3-3 | 4 | `catacombs:true` |
  | 8 | Les Invalides | 8 | stronghold | 3-3 | 4 | |
  | 9 | Tour Eiffel | 6 | boss | 3-3 | 5 | rival Myrmex (shared moveset until card 5) |
  | ★ | Versailles | 5 | district | 3-3 | 5 | `secret:true`, `after:'Montparnasse and the Catacombs'` |

  - Act 3's soft floor is Stage 2, as in the other cities.
  - **The Louvre's exits:** `exits:{east:'Montparnasse and the Catacombs', west:'Versailles'}`, a mid-map `start`. (West is the secret here, the other way round from Chapultepec, because Versailles really is west.)
- **Tests that move.**
  - `tests/belial-boss.test.ts` fights in Paris's `Belial Arena`: point it at `par-classic`.
  - `tests/phase5.test.ts`'s catacombs test: point it at `par-classic`. Add: a slam in a reworked level without `catacombs` (Île de la Cité) opens an ordinary pit; one in Montparnasse opens a catacomb pit.
  - The `ORIGINAL` placeholder lists in `tests/campaign.test.ts`, `tests/city.test.ts`, `tests/exploration.test.ts` and `tests/phase5.test.ts`: `'par'` → `'par-classic'`.
  - `tests/campaign.test.ts`: bosses (Paris → `'Myrmex'`), per-city counts `[9,9,9,9,5,5,5]`, `banked`, and anything else that counts route levels.
  - `tests/mex-scaffold.test.ts` asserts conquering Mexico City unlocks Paris: still true, check it.
  - `tests/sydney.test.ts` pins: re-pin `par`, and add a `par-classic` check that putting back `id:'par'`, `name:'Paris'` and stripping `catacombs` reproduces the old `par` pin `990f83d9c463c3ec`.
  - Search `tests/` for any other `'par'`, `cityIndexOf('par')`, `Belial Arena`, `Left Bank`, `Grand Boulevards`, `Crystal Citadel` or `Seine Offensive` and retarget.
- **New test file** `tests/par-scaffold.test.ts`, modelled on `tests/mex-scaffold.test.ts`: the route and its one secret; each level's screens, kind, growth and tier; Belial forced (`kaijuFor`); conquering Paris unlocks Myrmex and Sydney; the Louvre's exits and Versailles' rejoin; `par-classic` off the route and keeping Belial as boss.
- **Counts and docs.** `tests/qa-playthrough.ts` and `qa/playthrough.json`: 47 → 51 route levels. `README.md`: 47 → 51; the Campaign rules order line ("Paris/Belial" now means the city's kaiju, its boss is Myrmex); a "Paris rework, scaffold" entry.

**Done when** `npm test` and `npm run qa` are green, and a fresh campaign walks Paris's nine placeholders as Belial into a Myrmex fight and on to Sydney.

---

## Card 2: The swarm — the schedule and `HIVE`

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 1.** Can run in parallel with cards 5 and 8.

**Goal.** The swarm hazard: a per-level schedule, roof hives that burst into neutral drones, acid that kills both, and the scripted rising.

**Read first.** Myrmex's Swarm Ultimate in `src/game.ts` (`tickSwarm`, the `wasps` array, `Wasp`, `hive`, `stings`) and `COMBAT.swarm*` in `src/config.ts`: the drone flight and sting code already exists, but its drones are the player's and target only enemies. Also MEX card 2 (the volcano schedule, `volcanoOn:'target'`) and MEX card 3's `ACID`/`seeps` (the shape of a hazard built from a config block plus a level field).

**Do.**
- **The level field** `swarm?:1|2|3|4` (document it). Absent means none.
- **Strays** (state ≥1): `HIVE.strays` drones wander the view and sting the nearest troop, aircraft or civilian car in `HIVE.strayAggro`. They buzz the kaiju but **never sting it** (changed in the build: at Stage 1 in Act 1, stinging strays alone killed Belial in Le Marais). Never more than `HIVE.strayCap`.
- **Hives** (`hives?:number[]`, roof fixtures on the building at each x): drawn as a lumpy comb on the roof. A hit (any attack, a thrown car, a falling neighbour) bursts it into `HIVE.burst` neutral drones that go for the nearest target and live `HIVE.life` s. **Acid dissolves a hive** without a burst (any corrosion stack on its building does it, or a direct stream hit). A hive lost with its building bursts.
- **Acid vs drones:** the Vomit stream, puddles, Pounce splash and Deluge drops kill drones they touch. Tlézcatl's flame does too (fire is fine here, Free Play).
- **Auto-burst** (`hivesAuto:true`, the `seepsAuto` counterpart): each hive bursts on its own after `HIVE.autoEvery` s with a warning throb first.
- **Clouds** (state 3) dim the sun a little (a mood tweak like the volcano's ash, no new weather system).
- **The rising.** `swarmOn?:'target'` on a level that starts at 3: when the stronghold target dies, switch to 4: the sky darkens to a bruised grey, a dark mass of swarm over the far skyline, strays doubled, a big shake and a `THE SWARM RISES` banner.
- **Neutral drones and the player's.** Myrmex's own Swarm drones stay friendly to him. The hazard drones are a separate faction flag on `Wasp`, not a fork of the code.
- **Debug hooks.** `kaijuTest.setSwarm(state)`, `kaijuTest.burstHive(i)`.
- `HIVE` in `src/config.ts`, every number commented.

**Tests** (`tests/par-swarm.test.ts`):
- No other city or level sets a swarm state or draws differently (`tests/sydney.test.ts` pins hold).
- A hive bursts on a hit, dissolves under acid with no burst, and bursts when its building falls.
- Hazard drones sting troops and the kaiju; Myrmex's own Ultimate drones still never sting him.
- Acid and Tlézcatl's flame kill drones.
- `hivesAuto` bursts on its own; `swarmOn:'target'` switches to 4 once.

**Done when** the tests are green and screenshots show strays, a hive bursting onto troops, a hive dissolving, and state 4's sky (`par-2-*.png`).

---

## Card 3: Act 1 — Île de la Cité, Le Marais, Les Halles (done)

**Needs cards 1 and 2.** Stage 1, cap 1 (Les Halles' crystal lifts it to 2). Police and SWAT, then the Gendarmerie at Les Halles' exit (`guard`). All three set `swarm:1`.

**Goal.** Replace the three Act 1 placeholders with the levels in "Levels → Act 1", and build the drain dive and water cannons.

**Do.**
- **1. Île de la Cité** (`parCite` in `src/levels.ts`):
  - **The start.** `spawn` in a water band at the foot of the quay wall, in a sewer outfall arch (draw it; reuse The Battery's start-in-water). The lower quay, then the upper street: a step in `ground`, climbable, plus a ramp (the river ramp down to the quay, so a non-climber is never stuck).
  - Notre-Dame (`NOTRE-DAME|twin`, with the rebuilt spire), Sainte-Chapelle, the Pont Neuf (bridge system), police boats, moored bateaux-mouches as props (they float, card 4 makes them rideable).
  - **The drain dive** (`drains?:[number,number][]`, linked pairs; config `DRAIN`): a grate in the street. Only Mogurodon, Belial, Tlézcatl and Myrmex can use it (`DRAIN.kaiju`, a list in config, not a check scattered through the code), and only at Stage 1 or 2. One standing on a grate presses S to drop in (a short splash-down), is hidden and invulnerable for `DRAIN.travel` s, and comes up out of the partner grate with a burst that knocks back anything on it, in its own element: Belial an acid splash (puddles, one stack), Tlézcatl a lava burst (a small lava pool, his Magma Dive glob code), Mogurodon a spray of earth and paving (debris, no hazard), Myrmex a small poison cloud (his Venom Bomb cloud at minimum charge). Any other kaiju, or any at Stage 3: S on a grate does what it does anywhere. `DRAIN.cooldown` per grate. Troops lose track of the kaiju while it's under. Three or four pairs here; later levels may reuse them.
- **2. Le Marais and the Hôtel de Ville** (`parMarais`):
  - Narrow streets of the Marais (tight gaps, low rooflines), then the square and the target.
  - **Target art** `art:'mairie'`: a long ornate Renaissance-revival facade with a central clock pavilion, the police command post in the square. `garrison`, flank toppling.
  - **CRS water cannons** (a vehicle kind, `cannon`, config `CANNON`): armoured trucks that stop at range and hose the kaiju (knockback, a little damage, puts out Tlézcatl's fires). **Rinse:** each pass of the jet over a building, unit or the kaiju takes off `CANNON.rinseStacks` (1) corrosion stack, at most once per `CANNON.rinseTick` per target. Level field `cannons?:number` (how many join the police response). Corrosion makes them die fast, as any vehicle.
- **3. Les Halles and Châtelet** (`parHalles`):
  - The Forum des Halles canopy (a long low wavy roof), Saint-Eustache, the Châtelet fountain, the RER below (`subway`), street junk (Morris columns, café tables).
  - **Crystal** under the Forum (lifts the cap to 2), `guard` at the exit.
  - **First hives:** `hives` on four or five roofs, one over a police post so bursting it is the lesson.

**Tests** (`tests/par-act1.test.ts`):
- Each level's layout, growth, tier and crystal match the table.
- A drain carries Mogurodon, Belial, Tlézcatl and Myrmex at Stage 1 and 2 to its partner; not at Stage 3, and never Kaiban, Sargathoth or Atomotitan. Each of the four surfaces with its own burst (acid puddles, a lava pool, debris, a poison cloud). Troops lose aim while it's under.
- A water cannon rinses one stack per pass, no faster, and nothing else rinses.
- One run of each level with a non-Belial kaiju.

**Done when** the tests are green and screenshots show the outfall start, a drain dive, the Hôtel de Ville, a cannon rinsing a corroded wall and a hive bursting on a post (`par-3-*.png`).

---

## Card 4: Act 2 — Opéra, Champs-Élysées, the Louvre (done)

**Needs cards 2 and 3.** Stage 2, cap 2 (the Louvre's crystal lifts it to 3). The Gendarmerie, then the army's armour. All three set `swarm:2`.

**Goal.** Replace the Act 2 placeholders, and build `iron`, the flypast and riding the bateaux-mouches.

**Do.**
- **`iron:true`** on a building (document it; config `IRON`): corrosion stacks build `IRON.corrode` x faster, it gives way at `IRON.break` of its HP at full stacks (higher than `corrodeBreak`, so earlier), and it takes `IRON.blunt` x damage from everything else (iron is tough to smash). Drawn with exposed girders and glass panes; it falls as a twisted frame (Tokyo's `frame` collapse) rather than rubble. Landmarks take it too.
- **4. Opéra and the Grands Boulevards** (`parOpera`): the boulevards, `OPÉRA GARNIER|dome` with one big hive on its roof (`HIVE.big`, more drones), the Galeries Lafayette dome (`iron`), a couple of covered passages (`iron`, low), Haussmann rows at an even cornice height for rooftop runs.
- **5. Champs-Élysées** (`parChamps`):
  - West from Concorde (the obelisk as a landmark), past the Grand Palais, to `ARC DE TRIOMPHE|arch`. Tanks hold the avenue.
  - **Target art** `art:'nave'`: the Grand Palais, a long glass barrel vault on an iron frame with the stone colonnade below, the army's field HQ inside. It's `iron:true`.
  - **The flypast** (`flypast?:{every:number,size:number}`; config `FLYPAST`): every `every` s a formation of `size` jets (the existing `jet` unit and its strafe) runs straight along the avenue from the Étoile end, trailing blue, white and red smoke that hangs at roof height for `FLYPAST.smoke` s and thins the view (draw only, no gameplay fog). A corroded jet trails black smoke and crashes `FLYPAST.downAfter` s later where it is.
- **6. The Louvre and the Tuileries** (`parLouvre`):
  - There-and-back from a mid-map start on the Rue de Rivoli. The Louvre's wings and courtyards, the pyramid (`iron`), the Tuileries (park ground and trees), the Seine as a water band (over a Stage 2 head, wading at Stage 3).
  - **Crystal** under the inverted pyramid, lifts the cap to 3. Exits per card 1.
  - **Rideable bateaux-mouches**: extend the Xochimilco trajineras (`trajineras`, `current` in `src/levels.ts`, `XOCHI` in `src/config.ts`) with a `rideable` flag: a kaiju of `XOCHI.rideStage` (new, 2) or smaller standing on one is carried with it (the current, plus a slow powered drift), so a Stage 2 kaiju can cross water over its head. Corrosion or a heavy hit sinks it (and drops the rider in). Level field `bateaux?:[number,0|1][]` (x, moored).

**Tests** (`tests/par-act2.test.ts`):
- `iron` corrodes faster, gives way earlier, resists blunt damage, and no other building does.
- The flypast runs on its schedule only where set; a corroded jet goes down.
- A bateau carries a Stage 2 kaiju across deep water and sinks under acid; trajineras at Xochimilco are unchanged.
- One run of each level with a non-Belial kaiju.

**Done when** the tests are green and screenshots show the Opéra hive, the Grand Palais, a flypast over the avenue and a ride across the Seine (`par-4-*.png`).

---

## Card 5: Myrmex's boss kit (done)

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs card 1** (so Tour Eiffel exists to test in). Can run in parallel with cards 2 to 4 and 8.

**Goal.** Myrmex fights as a boss with his own kit, the way Kaiban, Tlézcatl and Belial do: his player moves turned on the kaiju.

**Read first.** `BELIAL_BOSS` in `src/config.ts` and the `belial` branch of `src/rival.ts` (`tests/belial-boss.test.ts`), the closest model. The perch fields on the rival (`perch`, from the Empire State: `docs/NYC_REWORK.md` card 6 notes). Myrmex's player moves: the wing jumps and glide (`myrmexJump`, `myrmexAirJumps`, `myrmex*Gravity`), the Venom Bomb (`cloud*`, `bomb*`, `poison*`), The Swarm (`swarm*`, `tickSwarm`).

**Do.**
- `MYRMEX_BOSS` in `src/config.ts`, every number commented; a `myrmex` branch in `src/rival.ts`.
- **Character: the air.** He keeps off the ground. He hops between high points (perches if the level has them, else rooftops, else just high wing-jumps) and glides between them, and only lands to sting.
- **Up close: the sting.** A quick downward dive onto the kaiju (`stingTelegraph`, a short shadow on the street), poison on hit, then a wing-jump back up.
- **Range: Venom Bombs.** Thrown from a perch or mid-glide (`bombTelegraph`: the stinger swells), landing in a poison cloud that hangs and drifts (borrow the player's cloud code). At most `cloudMax` of his clouds at once.
- **Perch hopping.** Every `hopEvery` s, or when the kaiju reaches his perch, he hops to another one (telegraphed by a wing-buzz).
- **Ultimate: The Swarm.** Once per fight below `swarmBelow`: planted on a perch for `swarmCharge`, then `swarmCount` drones that go for the kaiju only (borrow `tickSwarm`). A Heavy or Ultimate on him in the charge (`swarmBreak`) breaks it up. Acid kills his drones as it kills hazard drones (card 2), if card 2 is in; otherwise test it once card 2 lands.
- **Poison on the kaiju** (HUD pips, like corrosion): damage over time, not vulnerability, so it reads differently from Belial's acid.
- **Legs hook** (card 7 builds the finale): when `finale.legs` is on, he targets the leg the kaiju is corroding with bombs and sends drones at a kaiju standing at it. Test with a stub.
- **Art:** his Stage 3 form (the `myrmex-s3` strips are in `public/assets/`), drawn through `loadBossArt` the way Belial's is.
- **Debug hooks** like Belial's (force a move, set health, `perchRival(i)`).

**Tests** (`tests/myrmex-boss.test.ts`):
- Each move is picked at its range; each telegraph comes before its move.
- He hops perches on schedule and when crowded; with no perches he still keeps high.
- The Swarm happens once and breaks on a Heavy in the charge.
- Poison ticks and fades.
- The legs hook only with `finale.legs`.
- A retreat or a KO clears every move, cloud and drone.
- Kaiban's, Tlézcatl's and Belial's kits and the shared moveset are unchanged.
- The kit runs wherever Myrmex is the rival: Tour Eiffel, Free Play, and Sydney's arena until the Sydney rework.

**Done when** the tests are green and screenshots show each move's telegraph and hit, a perch hop and poison on the HUD (`par-5-*.png`).

---

## Card 6: Act 3 levels 7–8 — Montparnasse, Les Invalides (done)

**Done.** Notes for later cards are under "Done: notes for later cards".

**Needs cards 2 and 4.** Stage 3, cap 3, soft floor Stage 2. The full military.

**Goal.** Replace levels 7 and 8, build gallery collapses and infested buildings, and set off the rising.

**Do.**
- **7. Montparnasse and the Catacombs** (`parMontparnasse`, `swarm:3`, `hivesAuto:true`, `catacombs:true` from card 1):
  - The Tour Montparnasse (tall, dark, climbable), the cemetery (low tombs as junk), Denfert-Rochereau's lion and the catacomb entrance pavilion. The tower and its hive in the far skyline.
  - **Gallery collapses** (`galleries?:[number,number][]`; config `GALLERY`): marked lines under the street (a faint crack line on the pavement, small grates). A slam over one starts a cave-in that runs along the gallery at `GALLERY.speed` px/s both ways to its ends, opening a catacomb pit as it goes and dropping everything on it (buildings sink and collapse in place, the way `dropSpan` does it in Hudson Yards). A gallery collapses once.
- **8. Les Invalides** (`parInvalides`, `swarm:3`, `swarmOn:'target'`):
  - The Esplanade (open lawn, little cover), `LES INVALIDES|dome` (gilded), the École Militaire, the Champ de Mars at the west end.
  - **Target art** `art:'invalides'`: the long classical front with the gold dome behind; the Military Governor's command post. `garrison`, the full military.
  - **Infested buildings** (`comb:true` per building): comb shows through windows. Breaking one releases `HIVE.comb` drones per screen of its width, from the whole footprint. Put several among the garrison's buildings.
  - **The rising** at the target's fall (card 2's `swarmOn`).

**Tests** (`tests/par-act3.test.ts`):
- A gallery cave-in runs along its line only, drops what's on it, and happens once; no other level has galleries.
- A `comb` building releases drones on breaking; nothing else does.
- Les Invalides switches to swarm 4 when its target falls.
- One run of each level with a non-Belial kaiju.

**Done when** the tests are green and screenshots show a gallery running under a convoy, a comb building over the garrison and the rising (`par-6-*.png`).

---

## Card 7: Tour Eiffel — the boss level (done)

**Needs cards 2, 4 and 5.**

**Goal.** The finale: the Champ de Mars approach, the tower as the arena, Myrmex on its platforms, and breaks that need the legs corroded through.

**Read first.** The Empire State finale (`nycEmpire` in `src/levels.ts`, `EMPIRE` in `src/config.ts`, `tickClimbFinale`, `cutLedge`, `perchesOf` in `src/game.ts`) and Estadio Azteca (`mexAzteca`, `tickFloodFinale`). This level is the climbing finale with a new break rule.

**Do.**
- **The level** (`parEiffel`, `swarm:4`): two screens of the Champ de Mars (the last push, tier 5), then the tower: four legs on piers, the first platform, the second platform, the summit, the hive built into the lattice between the second platform and the top. `TOUR EIFFEL|lattice` drawn big; every part `iron`. Config `EIFFEL`, every number commented.
- **Perches.** The platforms are `finale.perches` (bottom first). Myrmex starts on the first platform.
- **`finale.legs`** (opt-in, document it): a list of tower sections, one per break, each with its own corrosion meter (`EIFFEL.legHP`, stacks from acid, decaying at `EIFFEL.legDecay` out of the acid), plus HP from blunt hits at `EIFFEL.bluntIron` of their damage, and Tlézcatl's fire heating it for `EIFFEL.heatBonus`. A break happens when **both** the rival's health is at or under the break fraction **and** the current section is corroded through; whichever comes second triggers it. Damage past the fraction is kept. The HUD shows the current section's meter next to the boss bar.
- **The breaks:**
  1. The first leg goes: the tower lists, the first platform drops to a ramp (a `cutLedge`-style rewrite of the parts plus a slope in the ground), the fight goes up it.
  2. The second-platform supports go: the platform falls away, the hive is exposed.
  3. The hive's mounting goes: the hive drops (a big drone burst), the last stretch to the summit.
  4. HP only.
- **Finale:** at 0 health Myrmex lifts off the summit with the swarm and flies off south-east (`retreats`); `conquerCity` unlocks Myrmex and Sydney.
- **Non-Myrmex rivals (Free Play):** the legs rule still applies; any rival without a perch kit keeps to the platforms the climbing-finale way.

**Tests** (extend `tests/par-act3.test.ts` or `tests/par-eiffel.test.ts`):
- HP alone never breaks; a corroded section alone never breaks; both break, in either order, once each.
- Blunt damage corrodes nothing but does wear the section down, so a non-acid kaiju can finish the fight.
- The platforms drop and the perches are rebuilt after each break.
- The retreat happens at 0 health and conquering unlocks Myrmex and Sydney.
- No other finale picks up `legs`.

**Done when** the tests are green and screenshots show each break and the retreat off the summit (`par-7-*.png`).

---

## Card 8: Versailles — the secret level (done)

**Needs card 1.** The fountains need card 3's rinse (build the mirrors first if card 3 isn't in).

**Goal.** The secret level from "Levels → Secret: Versailles": a short playground built round the Hall of Mirrors and the fountains.

**Do.**
- **The level** (`parVersailles`, `swarm:3`, `secret:true`, `after:'Montparnasse and the Catacombs'`): the RER stop to arrive, the palace front and the Cour de Marbre, the Hall of Mirrors, the gardens (parterres, topiary as junk, the orangery with a few `hives`), the Bassin d'Apollon, the Grand Canal (water band, wading at Stage 3), the RER stop to leave by.
- **Military:** tier 5 but light: the Garde Républicaine (reskinned police: mounted, plumed helmets; the `carriage` vehicle may help), a couple of helicopters.
- **Mirrors** (`mirrors?:[number,number][]`, wall spans; config `MIRROR`): a ranged shot that hits a mirrored span reflects off it (angle in = angle out) instead of stopping, up to `MIRROR.bounces` times. The Acid Vomit stream reflects segment by segment; other kaiju's shots (Debris Shotgun rocks, Venom Bombs, lava globs, the Flame Jet) reflect too. Mirrors shatter after `MIRROR.hp`, and a shattered span stops reflecting.
- **Fountains** (`fountains?:[number,number][]`): standing spray zones that rinse at the water cannons' rate (`CANNON.rinseStacks` per `CANNON.rinseTick`), put out fires, and can be broken (a heavy hit or acid on the basin) to turn them off.

**Tests** (`tests/par-versailles.test.ts`):
- The level is the one secret and rejoins at Montparnasse.
- The stream and other shots reflect off a mirror span, up to the bounce limit, and stop once it's shattered; no other level has mirrors.
- Fountains rinse at the cannon rate, put out fires, and stop when broken.
- One run with a non-Belial kaiju.

**Done when** the tests are green and screenshots show a banked shot down the Hall of Mirrors and a fountain rinsing (`par-8-*.png`).

---

## Done: notes for later cards

- **Card 1 (scaffold).**
  - `PARIS` and `PAR_CLASSIC` are in `src/levels.ts` (just before `LEVELS`). The placeholders are `cityLevel('par', …)` over three patterns (`PAR_ROW`, `PAR_TALL`, `PAR_LOW`) with `parRep`; each act card replaces its levels' entries with a `parXxx()` builder the way Mexico City's cards did. Every layout must stay distinct (`tests/campaign.test.ts` hashes building x/w across all levels).
  - The three placeholder strongholds use `art:'command'`; card 3 adds `mairie`, card 4 `nave`, card 6 `invalides` to the `target.art` union.
  - **The catacombs gate** is `block.catacombs` in two places in `src/game.ts`: the pit code (`cata=!!block.catacombs&&block.kind!=='boss'`, beside `addPit(…TW.catacombDepth…)`) and `drawPits` (the ossuary). Montparnasse sets it in the placeholder already; card 6 must keep it on `parMontparnasse`. Without it a Paris level has no pits at all unless it has a `subway` or `garage`, so Île de la Cité's slams open nothing.
  - **Pins.** `tests/sydney.test.ts` re-pins `par` (`0b33a64d67cb4580` at card 1, `dedad24e6ab4c6a1` at card 2) and checks that `par-classic` with its id/name put back and `catacombs` stripped is the old `par` pin `990f83d9c463c3ec`. Every later card that changes Paris's levels re-pins `par` only.
  - `par-classic` is appended last in `CITIES`/`LEVELS` (after `mex-classic`); Sydney is now `CITIES.length-3`.
  - Versailles has `secretId:'versailles'`, `after:'Montparnasse and the Catacombs'`; `tests/alcatraz.test.ts` lists it in `secretIds()` and excludes it from the "nobody else has secret fields" check.
  - `tests/belial-boss.test.ts`'s "Paris's arena" check now boots `par-classic`'s Belial Arena; the real Tour Eiffel has Myrmex on the shared moveset until card 5.
  - The header label in `public/index.html` (`7 CITIES / 51 LEVELS`) is hardcoded; it had been left at 43 since the Mexico City rework.
  - Screenshots: `docs/screenshots/par-1-*.png`.
  - **The QA bot and Belial.** `npm run qa`'s bot is melee-only (Heavy and the Ultimate). Paris is the first city to force Belial, and the first to put a Stage 1 kaiju into `difficulty:2`: a helicopter overhead killed him in Act 1 every time (the police barely scratch him; Tlézcatl gets by on his Heavy's lava globs, Belial's Heavy is the shared one). The bot now has one Belial-only rule in `tests/qa-playthrough.ts`: with an aircraft within 260 px it jumps and swipes it (a jumping light attack). With it the run clears all 51 levels; no other city's run changes. What didn't work, for the record: standing off and spewing Acid Vomit (standing in the fire), tilting the stream up at the helicopter (too slow to climb, too little damage at Stage 1), grabbing a car to lob (none in reach), and `difficulty:1` alone (dies at the Opéra). Whether Act 1 as Belial is too harsh for a person is a playtest question.
- **Card 2 (the swarm).**
  - Code: `HIVE` at the end of `src/config.ts` (every number commented); the "Paris: the swarm" block in `src/game.ts` right after `poisonTarget` (`setupSwarm`, `tickHives`, `burstHive`, `dissolveHive`, `hiveStruck`, `killDrones`, `wildTarget`/`wildSting`), `flyWild` beside `tickWasps`, `drawHives`/`drawSwarmSky`/`swarmMood` with the other drawing. The `BlockDef` fields are documented next to `catacombs` in `src/levels.ts`.
  - **Wild drones ride Myrmex's `wasps` list** with `wild:true` (and `stray:true` for strays). `tickWasps` hands them to `flyWild`. Anything that counts the Ultimate's drones must use `ultWasps()`, not `wasps.length` (the purple tornado and screen tint already do).
  - **Who they sting:** troops and aircraft (`HIVE.unit`, credited to the player, `blast` cause), civilian cars (`car`/`van`/`bus`, wear to `HIVE.carHP`, weighted `HIVE.carFar` x farther so troops come first) and, for drones out of a burst hive only, the kaiju (`HIVE.kaiju`, environment damage). **Strays never sting the kaiju.** Never the rival. Both were playtest changes from the bot runs (below).
  - **Hives** go on the *lowest* roof within `HIVE.near` px of the authored x (so the camera can see them; a hive up a 460 px tower is off the top of the view at Stage 2). `hiveStruck` runs at the top of `hit()`: a building already in `corr` dissolves its hive, anything else bursts it. That covers punches, thrown or punted cars (the bot bursts hives from 600 px away by punting cars into them), falling neighbours and fire. A Pounce is a slam first, so it bursts. `tickHives` dissolves any hive whose building picks up corrosion, and bursts one whose building is down, toppling or lifted.
  - **Acid kills drones** in `spew` (every third point of the arc), `acidPounce`, `tickRain` (each drop as it falls) and acid puddles (`tickHives`); Tlézcatl's flame in `breathe` (the cone's circles).
  - **The rising** (`swarmOn:'target'`) works like `volcanoOn`: `tickHives` checks `objective?.shattered` at state 3.
  - **Placeholder schedule:** `swarm` 1/1/1/2/2/2/3/3/4 and 3 for Versailles; placeholder hives on Act 2, 7, 8 and Versailles; `hivesAuto` on Montparnasse; `swarmOn` on Les Invalides. **Les Halles has no placeholder hives**: with them the bot (Belial, Stage 1) died there in every run, so card 3 places Les Halles' real hives in its real layout and has to get the bot (and the balance) through it. Expect to need either softer Act 1 hives (fewer drones, `HIVE.burst`) or a bot that dissolves them; a Belial-only "spit before you punch" rule didn't help because punted cars burst the hives first.
  - **Test hooks:** `kaijuTest.setSwarm(state,{on})`, `burstHive(i)`, `spawnWild(x,y,n)`; `kaijuDebug` has `swarmState`, `swarmRisen`, `hiveList` (x, state, building index, top), `wild`, `strays`, `ultDrones`, `wildStung`, `wildKilled`, `hiveBursts`, `hiveDissolved`, `wildList`.
  - **The harness pins `Math.random`**, so all strays fly as one clump in tests (they spread out in the browser). Any test that needs a drone in a particular spot should use `spawnWild`.
  - **QA bot:** one more Belial-only rule: when stuck against something it hops after 20 polls instead of 100 (stuck under the Guard's emplacements at Les Halles' exit was killing him once the strays changed which troops were alive).
  - Pins: `par` re-pinned again (card 2 values above).
  - **QA's military-cap check** now allows the larger of the current tier's cap and the level's own tier's (`tests/qa-playthrough.ts`), and says which units broke it. The swarm exposed an old quirk: martial law (`escalate` in `src/game.ts`) bumps a tier 4 level to tier 5, the boss-arena tier, whose cap (8) is far below tier 4's (24), so the units already out sit over the new cap. It's been possible on every tier 4 level; it showed in Les Invalides because the strays change which troops are alive when martial law hits. Not fixed here (it would change SF, NYC and Mexico City's Act 3). **Since fixed** (PR #189): martial law stops at tier 4 (`RESPONSE.martialTop`), and the QA check is back to the current tier's cap only (it still says which units broke it).
  - Screenshots: `docs/screenshots/par-2-*.png`.
- **Card 3 (Act 1).**
  - Code: `parCite`, `parMarais`, `parHalles` in `src/levels.ts` (just before `PARIS`, with the helpers `grateAt` and `clearGrates`); `PAR1`, `DRAIN` and `CANNON` at the end of `src/config.ts` (every number commented); the "Paris Act 1" block in `src/game.ts` right after the swarm's `wildSting` (`setupPar1`, `startDrain`/`tickDrain`/`surfaceBurst`, `tickCannons`/`rinse`, `drawPar1Back`/`drawPar1Front`). The `BlockDef` fields (`drains`, `cannons`, `bateaux`, `response`) are documented after the swarm's in `src/levels.ts`.
  - **The drain dive** hooks KeyS before the crouch/slam handling (`startDrain` returns false for anyone it doesn't apply to, so S does what it always did); keydown is swallowed while `drainDive` is set. `tickDrain` runs after `tickDrowning` and pins the kaiju to the line between the grates. While under: hidden (`drainHidden`), `combat.mercy` covers the trip, wild drones drop the kaiju as a target, water cannons go quiet, and every troop's burst/wind-up/pending shot is cleared each frame (cooldown held at 0.25 s). Grates snap off solid buildings to the nearest street gap (`grateAt`) and street junk on them is cleared. Le Marais reuses them; later levels can too (only `drains` is needed).
  - **Water cannons** are a military unit `cannon` (so they drive, stop at range, take acid and count against the squad cap) that becomes vehicle kind `cannon` when wrecked or grabbed. `startBurst` ignores them; `tickCannons` runs the jet (a traced stream that stops on the street or the first solid building part). The push is `combat.knockback` held at `CANNON.push` (under the 100 px/s collision-impact threshold, so it never staggers). `rinse` keeps one `rinseT` timestamp per target. The kaiju's own corrosion only exists when a Belial rival laid it (`rival.kcorr`); a Belial player never carries any.
  - **`response`** (new, opt-in): the top city-response stage a level reaches. All three Act 1 levels set `response:1` (evacuation and roadblocks; no martial law, no bombing runs).
  - **Balance for the QA bot (Belial, Stage 1, max 49 HP).** Before this card `npm run qa` already failed in the Le Marais placeholder: the kaiju died after the target fell. Deaths over ten seeds of a Paris-only bot (a scratch copy of `tests/qa-playthrough.ts`) came from three things, fixed in order: (1) martial law's tier bump and the air-strike stage (spotter shells, artillery) at 45%/65% destruction, now capped by `response:1`; (2) the placeholders' `air` gunships, whose rockets two-shot a Stage 1 Belial (removed from all of Act 1; tiers 1 and 2 field no helicopters anyway; Act 2 keeps them and the bot's jump-swipe rule); (3) the hives, softened with a per-state `HIVE.burst` (`[5,9,9,9]`: five drones a hive in Act 1). After that 27 of 27 seeded runs cleared all three levels. A Paris-only "go for the radio spotter" bot rule was tried and dropped: it made no difference once (1) was in. **No new bot rule.**
  - Île de la Cité's wading shelf is `PAR1.river.wade` 16 px: Belial's Stage 1 sprite is a low crawler, much shorter than its 69 px hitbox, and at 34 px it was hidden entirely under the outfall.
  - **Other tests touched:** `tests/par-swarm.test.ts` (Les Halles has hives now; `HIVE.burst` is per state; its `open()` helper skips water, since Île de la Cité now starts in the Seine), `tests/terrain.test.ts` and `tests/water.test.ts` (Île de la Cité has a `ground` profile and water bands), `tests/nyc-act1.test.ts` (it has a `spawn`), `tests/hitbox.test.ts` (the Forum's `canopee` has hall parts, like `mercado`). The Châtelet fountain is its own deco (`chatelet`), not Mexico City's `fountain`.
  - **Test hooks:** `kaijuTest.onGrate(i)`, `corrodeBuilding(i,n)`, `corrodeUnit(i,n)`; `kaijuDebug` has `drains`, `drainDive`, `drainStats` (dives, surfaced, refused, blinded, bursts per kaiju), `canDrain`, `onGrate`, `cannons` (left, next, live trucks with jet state, stats: passes, stacks, pushes, douses, arrived), `kaijuCorrosion`, `rivalCorrosion`.
  - Pins: `par` re-pinned (`b860738d34d341ca`).
  - Screenshots: `docs/screenshots/par-3-*.png` (outfall start, drain drop and surface, the Hôtel de Ville, a cannon rinsing a corroded wall, the hive over the police post and its burst).
- **Card 4 (Act 2).**
  - Code: `parOpera`, `parChamps`, `parLouvre` in `src/levels.ts` (just before `PARIS`, with the helper `ironAt`); `IRON`, `PAR2` and `FLYPAST` at the end of `src/config.ts`, `HIVE.big` in `HIVE`, `XOCHI.rideStage`/`XOCHI.ride` in `XOCHI` (every number commented); the "Paris Act 2" block in `src/game.ts` just before the Flame Jet afterburn (`setupPar2`, `flypastPass`/`tickFlypast`/`drawFlySmoke`, `isBateau`/`deckOk`/`deckUnder`, `sinkBoat`/`acidBoat`). The `BlockDef` fields `hiveBig` and `flypast` are documented after Act 1's; `BuildingSpec.iron` and `target.iron` beside their types.
  - **Iron and what counts as acid.** `hit()` cuts damage to iron by `IRON.blunt` unless `acidNow` is set. Every acid call site wraps its hit in `acidly(() => ...)`: the stream's wall and tiny hits, the seep, splash, `tickCorrosion`, the Deluge (`tickRain`) and acid pools. **A new acid source must go through `acidly` too**, or iron will treat it as blunt. `corrode()` builds iron's exposure `IRON.corrode` x faster; the break threshold is `IRON.break` x HP at full stacks instead of `corrodeBreak`. Iron buildings that aren't decos or shaped landmarks get `drawIronFace`; dead ones draw `drawIronWreck` instead of rubble (the brief said Tokyo's `frame` collapse; that's a drawing, not a mechanic, so it's a new frame drawing of its own).
  - **An iron objective** (the Grand Palais) corrodes too: splash, the stream (the arc stops on it), pools, the Deluge and `tickCorrosion` all reach it, and `hitObjective` applies the blunt cut and shatters it outright once a full-stack hit would leave it at or under `IRON.break` of `maxHP`. Les Invalides (card 6) can set `iron` on its target the same way. The Champs' barricade ring is pushed out (`ring:[-860,-660,-480,-330,330,500]`) because the nave is wide and the default ring sat inside it, so the stream couldn't reach the glass.
  - **The big hive** is `block.hiveBig`, an index into `hives`; it sits 20% in from the left of its building's roof and bursts into `HIVE.big.burst`. The Opéra's other hives at 1200/3700/5250 land on the lowest roof within `HIVE.near`; the one at 3700 ends up on a tall glass block whose top is above the Stage 2 view. Move it onto an `m` roof if it bothers the playtest.
  - **The flypast** spawns `size` ordinary `jet` units 60 px past the right edge of the view, `FLYPAST.gap` apart and stepped `rise` px up, flying west (the Étoile is east in this layout). They strafe like any jet and count against the squad cap. `flyJets` (a WeakMap) holds each jet's smoke colour and its down timer; a corroded jet is brought down through `hitUnit` `downAfter` s later. Hitstop pauses `flyT`.
  - **Riding.** A bateau is a `trajinera` vehicle with `variant:'bateau'` on a level with `bateaux` (`isBateau`), so Xochimilco's trajineras never ride (tested). The deck is a floor in the physics, after the flood floors: a kaiju at or under `XOCHI.rideStage` whose body overlaps the deck and whose feet come down onto it (or step up 24 px from the quay) stands on it, and `riding` holds the boat. `tickXochi` moves a ridden boat by the current plus `player.face * XOCHI.ride.drift` and carries the kaiju by the same dx. `blockedStep` (no stepping into deep water) is skipped over a deck (`deckUnder`). A bigger kaiju landing on one swamps it; acid at `XOCHI.ride.sinkStacks` stacks, a trample/slam (`flattenVehicle`) or a throw landing (`landBoat`) sinks it through the existing `sinkers`, and the rider falls in (and is carried back to dry ground like any fall into deep water). `XOCHI.ride.sinkSeconds` is unused. **Île de la Cité's moored bateaux are rideable too** (they're the same kind on a level with `bateaux`; Stage 1 rides).
  - **The Louvre's Seine** is a sunk ground profile with quay walls (`PAR2.louvre.seine.quay` 14 px), not a slope: on a slope the kaiju stopped at the deep edge 88 px under the deck and couldn't board. The adrift bateau starts already against the west quay boat, or it blocks the ridden one in mid-river. `exitAt` .5 (and a lower Louvre and pyramid) because non-Belial kaiju ran out of things to break before 75% and died going back.
  - **Balance.** Champs-Élysées lost one avenue tank and one garrison tank (now soldiers): Tlézcatl was dying at the Grand Palais on half the bot's seeds. In scratch runs of the non-Belial bot, Tlézcatl, Kaiban and Atomotitan clear all three levels on every seed; **Myrmex dies at the iron Grand Palais on about half of them** (and once at the Louvre). That's for card 5's kit and the playtest. `npm run qa` (Belial, `difficulty:2`) clears Act 2 with **no new bot rule**: the Opéra at 92% destruction, the Champs with 65 HP left, the Louvre in 28 s after the crystal (Stage 3).
  - **Other tests touched** (each opt-in list now names the Louvre): `tests/par-act1.test.ts` (`bateaux`), `tests/mex-secret.test.ts` (`current`), `tests/alcatraz.test.ts` (`exitAt`), `tests/terrain.test.ts` (`ground`), `tests/water.test.ts` (`bands`).
  - **Test hooks:** `kaijuTest.hitBuilding(i,n,acid)` (it replaces the old two-argument one; same default), `hitTargetAcid(n)`, `corrodeFor(i,secs)` (i < 0 is the objective), `targetCorrosion(n)`, `flypastIn(t)`, `acidBoat(id,secs)`, `sinkBoatId(id)`; `kaijuDebug` has `flypast` (timer `t`, passes, stats, the live formation jets, `smoke`), `iron` (corroded, dissolved, blunted), `objectiveIron`, `objectiveCorrosion`, `riding` (the boat's id), `rideStats` (boarded, carried, sunk, swamped, dunked), `bateaux` (with `moored` and `acid`), and `iron` on each building and `maxHP` on the objective.
  - Pins: `par` re-pinned (`d825337e18775579`).
  - Screenshots: `docs/screenshots/par-4-*.png` (the Opéra's big hive, the Grand Palais, a flypast over the avenue, a ride across the Seine).
- **Card 5 (Myrmex's boss kit).**
  - Code: `MYRMEX_BOSS` in `src/config.ts` (after `BELIAL_BOSS`, every number commented); the `myrmex` branch at the top of `tickRival` (it returns early into `tickMyrmex`, so none of the shared walking code touches him) and the "Myrmex's kit" block at the end of `src/rival.ts`; tests are `tests/myrmex-boss.test.ts`. Game side in `src/game.ts`: `myrmexEnv()`/`perchMyrmex()` beside `rivalEnv`, `MYR_STAGE`/`myrAnim`/`drawMyrmexFx` after Belial's drawing, the `POISONED` HUD panel beside `CORRODED`.
  - **State on the rival** (Myrmex only): `myrmex`, `perch` (shared with the climbing finale, plus `air`), `roost`, `flight` (`hop`/`sting`/`rise`), `bombs`, `clouds`, `drones`, `swarmed`, `kpois` (poison on the KAIJU: `stacks`, `t`, `tick`), `hopT`, `hopTo`, `markY`, `beat`. `kaijuDebug.rivalState` adds `myrmex, perch, roost, flight, bombs, clouds, drones, droneList, swarmed, kpois, hopT, hopTo, markY`.
  - **Posts.** `myrmexPosts` is the level's perches when `RivalEnv.perches` has any, else every solid roof `roofMin`..`roofMax` above the street; with none in `hopRange` he takes the air (`pickPost`). Tour Eiffel's placeholder has no roof in the band near his end, so he fights from the air there; card 7's platforms come in as `finale.perches`.
  - **The climbing finale.** `myrmexEnv()` hands him a climbing finale's ledges (`finale.climb.perches`, as absolute `{x0,x1,y}`) and `tickClimbFinale` skips its own ledge-to-ledge moves for a Myrmex rival (it only keeps `climb.i` in step with the ledge he is on); the breaks, `cutLedge` and the fall still run as they do for Tlézcatl. Tested on the Empire State in Free Play. Card 7 can build Tour Eiffel on `finale.perches` and get the hopping for free; `setupClimb`'s wake still says TLÉZCATL and puts him underground, which card 7 will want to change for a rival who starts on the first platform.
  - **Card 7's legs hook.** `RivalEnv.leg` (`{x0,x1}`, the tower section the kaiju is corroding, or null). `myrmexEnv()` passes `legHook` only when `block.finale.legs` is set: **card 7 sets `legHook`** (and adds `legs` to the `finale` type in `src/levels.ts`; no level has it, a test pins that). With a leg his bombs aim at the point of it nearest the kaiju and every `legEvery` s a kaiju within `legReach` of it gets `legDrones` drones. `kaijuTest.setLeg()` is the stub.
  - **Acid kills his drones** through the same `killDrones` every acid source already calls (now guarded by `anyDrones()` instead of `wasps.length`), and acid puddles (`killRivalDroneIn` at the top of `tickHives`, before its early return, so it works on any level). His kills count in `wildKilled`.
  - **Poison** is a hit with strength 0 every `poisonTick` (through `receiveHit`, so Belial's `vulnerability` is untouched: it stays 1 with a Myrmex rival). A sting, a bomb hit, a cloud breath and a drone sting dose it.
  - **Harness note:** the harness pins `Math.random`, so a live Swarm flies as one clump and stings together; the drone numbers (`droneDamage` .6, `droneSting` 1.2) were set with that worst case in view. The acid test lays a grid of his drones with `kaijuTest.placeRivalDrones` in front of the jaws instead, the way `tests/par-swarm.test.ts` does with `spawnWild`.
  - **His health** is `hpScale` (.85) x the shared boss health, which changes Sydney's arena too (`tests/sydney.test.ts` now expects it). No city's level data changed: no pins moved.
  - **Other tests touched:** `tests/belial-boss.test.ts` and `tests/kaiban-boss.test.ts` used Myrmex as their kitless boss; they use Sargathoth now. `kaijuTest.perchRival(i)` keeps its climbing-finale meaning on a climbing finale and puts a Myrmex on post i anywhere else.
  - **Test hooks:** `kaijuTest.rivalMove('sting'|'bomb'|'hop'|'swarm')`, `perchRival(i)`, `rivalPosts()`, `setLeg(l)`, `setRivalPerches(ps)`, `setKaijuPoison(n)`, `placeRivalDrones(pts)`; `setRivalHP` as before.
  - Screenshots: `docs/screenshots/par-5-*.png` (`perch-air`, `bomb-telegraph`, `bomb-flight`, `bomb-cloud`, `poison-hud`, `sting-telegraph`, `sting-dive`, `sting-hit`, `hop-telegraph`, `hop-glide`, `swarm-charge`, `swarm-drones`).
  - **QA:** `npm run qa` passes all 51 levels with no new bot rule. The bot clears Tour Eiffel in 30 s with 91 HP left and Sydney's arena in 22 s with full HP. That is easy for the bot; tune it in a playtest.
- **Card 6 (Act 3 levels 7-8).**
  - Code: `parMontparnasse`, `parInvalides` in `src/levels.ts` (just before `PARIS`, with the helper `combAt`, the `ironAt` counterpart); `PAR3` and `GALLERY` at the end of `src/config.ts`, `HIVE.comb` in `HIVE` (every number commented); the "Paris Act 3" block in `src/game.ts` right after `par2Debug` (`setupPar3`, `strikeGallery`/`openGallery`/`tickGalleries`/`drawGalleries`, `releaseComb`/`tickCombs`/`drawComb`, `drawMontparnasse`, `par3Debug`). `BlockDef.galleries` is documented after Act 2's fields; `BuildingSpec.comb` and target art `invalides` beside them. New decos `lion` (tiny, walk-through), `catapav`, `ecole`; new prop `tomb`.
  - **Galleries** hook into `caveIn` first (before the sinkholes and the catacombs), so any heavy landing within `GALLERY.reach` of an unopened line starts the run, whether or not there is room for an ordinary pit. The run is two fronts (`lo`, `hi`) that each frame open the slice they cover with `addPit` (it merges into one pit) and drop what stands on that slice: troops (`pitted`, fall plus `GALLERY.damage`), loose vehicles (`launch`), buildings by their middle through `sinkBuildings` (Hudson Yards' sinking, so they come down where they stand and their hives burst). The pit is `GALLERY.depth` (the catacombs' own depth), so the kaiju walks out. Off the galleries, Montparnasse's slams still open ordinary catacomb pits. `drawPits` already draws the ossuary for a `catacombs` level; the line itself is drawn on the road (a crack and grates sized for the Stage 3 zoom, 0.5: at 1-2 px it was invisible).
  - **The Tour Montparnasse** is an ordinary `tower` landmark (`L`, 1064 px), so climbing is the existing W climb; `drawStructure` draws it dark glass (`drawMontparnasse`) and skips the gold crown and pilasters for that label only. No hive lands on it (`setupSwarm` picks the lowest roof within `HIVE.near`).
  - **Comb buildings** are collected in `setupPar3` and polled by `tickCombs` (beside `tickHives`): destroyed, `topple`, `lifted` or in `yardFall` releases them once. The drones are the same wild drones a burst hive gives (`wild:true`, not `stray`), so they sting the kaiju too, acid kills them, and they count in `wild`/`wildStung`. Comb doesn't care about corrosion (unlike a hive, an acid-killed comb block still lets its swarm out). `kaijuDebug.buildings[i].comb` is new.
  - **The far skyline**: from swarm state 3 the Eiffel Tower in Paris's far skyline carries a hive with drones circling it (Montparnasse, Les Invalides, Versailles and Tour Eiffel; drawing only, `par-classic` has no swarm so it is unchanged).
  - **Les Invalides' layout** reads west to east like every level: the Esplanade at the start, the target at 4900, the École Militaire and the Champ de Mars at the exit (the story's west end), the way the Champs-Élysées put the Étoile east. The gilded dome is part of the target art, not a separate `|dome` landmark (two domes side by side read as one building twice). The ring is pushed out (`ring:[-860,-700,-560,400,500]`) to fit the front and a comb flank on each side.
  - **Balance.** `npm run qa` clears both with **no new bot rule**: Montparnasse in 73 s at 97% destruction, Les Invalides in 76 s with full HP. On Montparnasse a tier-4 jet strafing run near the exit takes Belial (defence 1) from Stage 3 down to Stage 2 on two of four seeds of a Montparnasse-only bot, the committed run's seed (.75) among them: it ends Montparnasse at Stage 2 with 91 HP (the placeholder left it at Stage 3, 100 HP), and Les Invalides puts it back at Stage 3 as it starts there; a lighter convoy made no difference, so the convoy stays. Every other city's Act 3 leaves the bot at full Stage 3. It's a playtest question whether tier 4's air response is too much for Belial. In the non-Belial runs Tlézcatl clears Montparnasse and Kaiban Les Invalides.
  - **Test hooks:** `kaijuTest.caveAt(x)` (a heavy landing at x through `caveIn`); `kaijuDebug.galleries` (`list`: x0, x1, open, running, lo, hi; `stats`: runs, buildings, units, vehicles, kaiju, opened) and `kaijuDebug.combs` (`list`: building index, out; `stats`: released, drones). A big `hitBuilding` causes hitstop, so step a few frames before checking a release.
  - **Other tests touched:** none besides the pin. The swarm schedule test and the catacombs test in `tests/phase5.test.ts` already expected Montparnasse's `catacombs`/`hivesAuto` and Les Invalides' `swarmOn`.
  - Pins: `par` re-pinned (`8cb20cd071af3ba8`).
  - Screenshots: `docs/screenshots/par-6-*.png` (`montparnasse-start` with the far tower's hive, `tour-montparnasse`, `cemetery-denfert`, `gallery-convoy`/`gallery-running`/`gallery-running-2`/`gallery-after`, `invalides`, `comb-garrison`/`comb-burst`/`comb-swarm`, `rising`/`risen`).
- **Card 7 (Tour Eiffel, the boss level).**
  - Code: `parEiffel` in `src/levels.ts` (just before `PARIS`); `EIFFEL` at the end of `src/config.ts` (every number commented); the "Paris level 9: the Tour Eiffel finale" block in `src/game.ts`, just before the Mexico City Act 3 block (`setupEiffel`, `eiffelPerches`, `legStrike`/`legPounce`/`legCheck`, `tickEiffel`, `eiffelBreak`, `tickEiffelRetreat`, `tickHiveFall`, `eiffelFloor`, `drawEiffel`/`drawEiffelRetreat`, `eiffelDebug`). `finale.legs` is documented in the BlockDef comments after the climbing-finale lines. `Rival.hpFloor` and `RivalEnv.floor` (with `hoverFloor`) are new in `src/rival.ts`.
  - **Built on the climbing finale.** `finale.legs` rides on `finale.perches`/`tower`: `setupClimb` calls `setupEiffel` when `legs` is set, `tickClimbFinale` runs `tickEiffel` and the Eiffel retreat in place of the Empire's break loop and dive, and `eiffelBreak` rewrites the tower's parts the `cutLedge` way (then `resetParts` and `eiffelPerches`). Every Empire State path is untouched: the new branches all test `eiffel`, which is only set with `legs`.
  - **The break rule.** `tickEiffel` sets `rival.hpFloor` to `floor` x his max HP while any section stands (`hitRival` won't take him below it, so HP alone never breaks and he can't be driven off early). A break starts (a `c.pending` warning of `warn` s, then `eiffelBreak`) only when the current section is `through` AND his health is at or under that stage's fraction AND that stage hasn't broken yet (`f.nextBreak`), so each break happens once and in order.
  - **Leg meters.** `hit()` sends every hit on the tower to `legStrike`, capped at `hitCap` (Kaiban's Stampede wrecks a building with its whole health: the tower's 1e7 was a whole leg and the tower gone). Acid with an impact point inside the section's box (padded `pad`) adds wear at `acid` x the damage; acid without one is ignored (the corrosion DoT can't wear a leg from across the arena). Anything else adds chip at `bluntIron`, more for `heatTime` s after Tlézcatl's fire (a `quiet` hit from him counts as fire). The acid flag is `acidNow`, set by `acidly()`: the stream's wall hits, the Deluge's drops (`tickRain` is wrapped in it), the Pounce (`legPounce` from `acidPounce`).
  - **The four stages.** (1) The west leg goes: the first platform's west end drops to a girder ramp (`addRamp` from the street, `look:'girder'`, its last `landing` px level so a wide kaiju is already at deck height when its front edge meets the deck; spans at 1e9 HP so nothing breaks it). (2) The piers and the second platform go (the second platform is flush with the piers' outer faces, so climbing a pier from the first platform tops out on it: with a 40 px overhang the climb stuck under it). (3) The mounting goes: the hive falls (`tickHiveFall`) and `hiveBurst` wild drones come out (the same `wasps` a burst hive gives). (4) HP only: `hpFloor` is 0. Each break gives the kaiju `breakHeal` HP and clears his poison on it.
  - **Myrmex on the tower.** He sleeps on the first platform until the kaiju passes `wake`. `myrmexEnv()` hands his kit only the perches at the current stage's heights (`stageHeights`) and, through `RivalEnv.floor`, the surface his air posts hang over: the tower's solid top under him (never inside a leg), and from stage 1 never lower than the stage's lowest platform (without it he hovered under the first platform, out of reach). With a floor set, `pickPost`'s air fallback takes the other side of the kaiju over anything far above its own floor (the core). After a break he just rises to a new post (`r.perch=null`); a non-Myrmex rival (Free Play) falls to what's under him and climbs only to the stage's heights.
  - **The army stands down** at the wake (`standDown`): no more squads (`military.spawnTimer` held), and aircraft peel off (`airLeave`) and despawn. A helicopter left over the arena hovered at the core top's height and shot up at a kaiju it couldn't be reached from.
  - **The retreat.** At 0 HP (`r.retreats` sends `hitRival` into `retreating`) `tickEiffelRetreat` clears his moves, bombs, clouds and drones, lifts him `liftHeight` px over the summit, then flies him east and up, fading, and sets `dead`/`retreated`; `endIfDead` → `winCity` → `conquerCity` unlocks Myrmex, and Sydney is next on the route.
  - **Drawing.** `drawStructure` hands the tower to `drawEiffel` (lattice, decks with railings, the arch, the hive on its mounting, wear tint, the current section outlined, pulsing when through). The far-skyline Eiffel is skipped on this level (`block.finale.legs`). The HUD adds the break and floor marks on the boss bar and the current section's meter (chip brown, wear green, `n/3`, `EATEN THROUGH`/`HOT`).
  - **Myrmex's legs hook retuned** (card 5's `legEvery:5, legDrones:4` → `8, 2`; it only runs with `finale.legs`, so only here). At 4 drones every 5 s their stings kept the kaiju on three poison stacks for as long as it stood at a leg, which is the whole fight here.
  - **Test hooks:** `kaijuTest.wearLeg(n, acid=true)` (n of wear, or of chip with `acid` false, on the current section), `kaijuTest.throughLeg()`, `kaijuTest.eiffelBreakNow()` (runs the current break at once, both conditions waived); `kaijuDebug.eiffel` (stage, tilt, hive, hiveFalling, lift, hpFloor, legHook, legs with wear/chip/through/broken/heat/acid/blunt/fire, perches with y, stats: breaks, ramps, hiveDrops, floorHolds, healed; pending). `wakeBoss()` drops a rival to the street, so the tests wake him by teleporting past `wake`.
  - **QA bot rules** (`tests/qa-playthrough.ts`, all keyed on `s.eiffel`, so every other level is unchanged): while Myrmex is awake and the current section stands, work it (up the ramp after the first break, up the core's wall for the mounting, then Acid Vomit into its west face, or Heavies while the gland refills and for anyone else); swat drones on the kaiju; swipe an aircraft at its height; hit Myrmex when he's in reach and his health still has to come down; and with him well below on the tower, walk straight at him off the edge. The Belial helicopter rule comes after the legs rule (it kept pulling the bot off the ramp).
  - **Balance.** `npm run qa` clears Tour Eiffel as Belial in 98 s and ends it on 58 HP (Stage 2 by HP; it arrives at Stage 3 with 100). The previous placeholder took 30 s against the open-arena Myrmex and ended on 92 HP. On a Tour Eiffel-only bot over eight seeds, Belial conquers on seven. The losses: one to Myrmex's own Swarm (card 5's one-time 18 drones) landing while the bot stood at a leg, and one where the bot ended up on the wrong side of the shaft after the mounting was eaten through (a bot-pathing corner). In Free Play, Kaiban (blunt chip only) and Tlézcatl (fire chip) both conquer it. That needed `bluntIron` raised from .25 to .4: at .25 Kaiban stood about 45 s at each leg under the drones and died on the piers. Acid is still about three times faster. Three things made the fight survivable for the bot: the break heal; the army standing down (a helicopter under the core top took a third of its HP); and the retuned legs hook (drones and poison were three quarters of the damage taken). Whether it's too easy for a player who knows to swat drones is a playtest question.
  - **Other tests touched:** `tests/myrmex-boss.test.ts` (only Tour Eiffel sets `finale.legs`; the "no leg, no drones" check moved to Sydney's arena; the drone-pack count follows the new `legEvery`; the poison test wakes him first, since he now sleeps until the wake), `tests/nyc-act3.test.ts` (Tour Eiffel's perches are allowed in the opt-in check), `tests/sf-act3.test.ts` (Tour Eiffel's finale in the finale list), `tests/par-act2.test.ts` (the tower is the one `iron` building outside Act 2).
  - Pins: `par` re-pinned (`a85b501f9196265f`).
  - Screenshots: `docs/screenshots/par-7-*.png` (`approach`, `wake`, `leg-meter`, `break-warn`, `ramp`, `up-the-ramp`, `platform-falls`, `core-top`, `hive-falls`, `summit`, `retreat-lift`, `retreat-fly`).

- **Card 8 (Versailles, the secret level).**
  - Code: `parVersailles` in `src/levels.ts` (just before `PARIS`, replacing the placeholder); `PAR4` (the layout, authored x), `MIRROR` and `FOUNTAIN` at the end of `src/config.ts`; the "Paris secret level (card 8)" block in `src/game.ts`, right after `par3Debug` (`setupPar4`, `mirrorAt`, `reflectOff`, `wearMirror`, `mirrorStruck`, `bounceShot`, `tickFountains`, `drawMirrors`/`drawFountains`, `par4Debug`). `mirrors`, `fountains` and `garde` are documented in the BlockDef comments after `galleries`, with the new decos (`gare`, `chateau`, `glaces`, `orangerie`, `bassin`, `grille`) and the `topiary` prop.
  - **Layout** (west to east): the RER C station, the Grille Royale, the north wing and the logis round the open Cour de Marbre, a terrace, the Galerie des Glaces, the parterre with the Bassin de Latone's fountain among clipped yews, the Orangerie (three `hives` on its roof), the Bassin d'Apollon's fountain, more yews, the Grand Canal (`water`, `bands:true`, wading depth at Stage 3, a bank each end) and the RER station out. `startStage:3,cap:3,tier:5,swarm:3`. Its stations sit inside the campaign test's 200 px / 70 px bounds.
  - **Why the gallery is low and solid.** The plan was an open vault the kaiju stands under while the stream bounces between floor mirrors and ceiling. It can't work: Belial's Stage 3 stream peaks about 204 px over the street even at the 55° maximum, and a vault he can stand under has to be over about 193 px. So the Galerie des Glaces is a long, low, solid hall (84 authored px high, 460 wide). Its roof and its end walls are mirrored. A stream lobbed from the terrace (the gap before it is ≥2.5 kaiju widths) skips along the roof and falls off the far end onto the Garde posted there; a flat one into the end wall comes back off it. `MIRROR.bounces` is 5 (at 3 the skips ran out halfway along the roof).
  - **Mirror rules.** `block.mirrors` is a list of x spans. Any solid, live building inside a live span is a mirror: `mirrorAt(x, y)` finds the span and the part at the point, and `reflectOff` flips the velocity on the axis of the face the shot crossed (from where it was the frame before). Each reflection wears the span by the shot's damage. A blow on the building (`hit()` → `mirrorStruck`: a punch, a thrown car, corrosion) chips it. At `MIRROR.hp` it shatters (glass shower, points, `THE MIRRORS SHATTER`), and from then on everything stops on the gallery and damages it as anywhere else. The kaiju is never hit by its own reflection.
  - **Per attack.** Acid Vomit (`spew`): the arc runs in segments; on a mirror it restarts from the last point before the glass with the velocity there reflected, so the arithmetic is unchanged with no mirrors. Flame Jet (`breathe`): the cone runs in `legs` (`Jet.legs`, read by `jetPoint`), and the contact test is the wall test's own (`circleHits` at half the radius), so a flame touching a mirrored wall bends instead of scorching it. Rocks (Debris Shotgun, Meteor chunks), globs (lava, Venom Bombs, Eruption), the basic shot: `bounceShot` in front of `projectileStrike` in each loop. Bladder Bombs: the same check at the leading edge of their pop box (`tickBladders`). Each shot carries its own `bounces`.
  - **Fountains** (`block.fountains`, spray zones, each with the `bassin` basin standing in it): while the basin stands, `tickFountains` runs card 3's `rinse()` on every building in the zone, ground troops, the rival and the kaiju (`KAIJU_T`; not while drain-hidden), so it's the cannons' rate and clock exactly (`CANNON.rinseStacks` per `CANNON.rinseTick` per target), and puts out blazes, flame patches and wall burns in it. The basin is a tiny walk-through building that isn't trampled (the trample rule skips `bassin`), so walking through doesn't break it, but any real hit does (a punch, acid, a thrown car): then `on` is false for good, with points. Stats in `kaijuDebug.fountains.stats` (`passes`, `stacks` rinsed, `douses`, `broken`).
  - **The Garde Républicaine** (`garde:true`, art only): police and soldiers are drawn mounted, with plumed helmets; their stats are unchanged. The `carriage` vehicle wasn't needed.
  - **Test hooks:** `kaijuTest.fireShot(kind, x, y, vx, vy, damage, life)` (a rock, glob, Venom Bomb, basic shot or bladder), `kaijuTest.wearMirror(i, n)`, `kaijuTest.breakBasin(i)`; `kaijuDebug.mirrors` (list, stats `reflections`/`stream`/`shots`/`flame`/`chipped`/`shattered`, the stream's points on a mirror level, glints), `kaijuDebug.shotsInFlight` (rocks, globs, shots, bladders with `bounces`), `kaijuDebug.fountains` (list with `on` and basin HP, stats).
  - **QA.** The bot doesn't visit Versailles (the route skips secrets). `npm run qa` failed on Tour Eiffel *before* this card in this environment: the committed card 7 run (conquered, 58 HP) doesn't reproduce here, and the bot died with Myrmex on 76 HP because his 18-drone Swarm landed while it stood next to him throwing lights. The harness is deterministic within one environment, but V8's float math isn't the same everywhere, so a marginal fight can flip. Card 7 already logged this loss on one of eight seeds. One new bot rule (keyed on `s.eiffel`): with Myrmex charging his Swarm within reach, Heavy him, which breaks the charge (card 5's `swarmBreak`). It now conquers in 116 s on 40 HP. A Belial rule that hosed the drones with acid instead made it worse: they sit on the kaiju's body, where the arc never reaches.
  - **Other tests touched:** `tests/terrain.test.ts` (Versailles has a `ground` profile), `tests/water.test.ts` (Versailles opts in to `bands`).
  - Pins: `par` re-pinned (`98a6f1c4f315393f`).
  - Screenshots: `docs/screenshots/par-8-*.png` (`palace`, `hall-of-mirrors` (a stream banked off the roof), `mirror-bounce`, `fountain`, `orangerie`, `grand-canal`).
