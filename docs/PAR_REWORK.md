# Paris rework plan (campaign redesign, city 4)

**Status: draft. Design only, no cards written yet.** Settled: the boss arena (Eiffel Tower), the secret (Versailles), the boss breaks (corrode the legs) and water cannons (one stack per pass). Still open: questions 4, 6 and 7. The work cards get written once those are settled. Format follows `docs/MEX_REWORK.md`; read that first, since most of what Paris reuses was built there.

Paris gets the treatment San Francisco, New York and Mexico City got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block).

## Fixed decisions (proposed)

- **Playable kaiju: Belial.** Beating him at Estadio Azteca unlocks him. Paris sets `kaiju:'Belial'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`). His player kit (Acid Vomit, Acid Pounce, Acid Deluge, corrosion, puddles) and all three stages of art are already in.
- **Boss: Myrmex.** The redesign rule makes each city's final boss the next city's kaiju, and next is Sydney. Paris sets `boss:'Myrmex'`. Beating him unlocks Myrmex and Sydney through `conquerCity`.
  - Myrmex has **no boss kit** today (only `KAIBAN_BOSS`, `TLEZCATL_BOSS`, `BELIAL_BOSS` exist). A `MYRMEX_BOSS` kit is its own card, the counterpart of MEX card 5.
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
   - **Act 1:** stray drones, a few at a time, buzzing troops and the kaiju alike. The first odd hive on a roof in Les Halles.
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
| 1 `strays` | Act 1 (1–3) | a few wandering drones, neutral: they sting whatever is nearest. Level 3 adds the first hives |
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
- **New:** **the drain dive.** Marked storm drains in the street (`drains:[x,x][]`, linked in pairs): stand on one and press S to drop in, come up out of its partner with a short burst of acid. Gated by size (Stage 1–2 only, not at Stage 3), works for any kaiju that fits, so Free Play isn't broken. It's the level's escape hatch and the city's sewer identity.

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
- **New:** **jet strafing runs.** The air force joins: fast jets make strafing passes along the avenue trailing tricolour smoke that briefly screens the view. Belial lobs Acid Vomit up into their path. *Check `src/military.ts` first: if fixed-wing aircraft already exist this shrinks to a skin and a flight path.*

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
4. **Act 2 stronghold.** Champs-Élysées with the Grand Palais as the target. The jet strafing runs are the least certain "new" in the plan. Alternative: the Concorde obelisk as a heavy spear prop (but that's Zócalo's flagpole again).
5. **Water cannons rinsing corrosion.** Settled: one stack per pass (fountains at Versailles rinse at the same rate).
6. **Night level.** Paris is soft overcast today. Proposal: one night level, Act 2's Opéra (the lit boulevards, the Opéra at night), to give the city a change of light the way the eruption gave Mexico City one. Or keep it all overcast.
7. **Drain dive scope.** Any kaiju that fits (proposal) or Belial only?

## Work cards (sketch)

To be written once the open questions are settled. Same shape and order as Mexico City:

1. **Scaffold:** city entry (`kaiju:'Belial'`, `boss:'Myrmex'`), `par-classic` fixture, the `catacombs` gate, nine plus one placeholders, retargeted tests, `tests/par-scaffold.test.ts`, counts 47 → 51, QA playthrough, README. *Blocks everything.*
2. **The swarm schedule and `HIVE`:** the `swarm` field, the hazard drones, acid vs hives.
3. **Act 1** (levels 1–3): drain dive, water cannons, Hôtel de Ville art. Needs 2 for level 3's hives.
4. **Act 2** (levels 4–6): `iron`, jets, Grand Palais art, bateaux-mouches. Needs 3.
5. **Myrmex boss kit** (`MYRMEX_BOSS`): can run in parallel after 1.
6. **Act 3 levels 7–8:** galleries, `comb`, the swarm rising. Needs 2 and 3.
7. **Tour Eiffel:** the arena, `finale.legs`, the perches. Needs 2, 4 (`iron`) and 5.
8. **Versailles:** needs 1; the fountains need card 3's rinse.

Shared rules carry over from `docs/MEX_REWORK.md` unchanged (opt-in only, SF/NYC/Mexico City/`*-classic` byte-identical, Sydney/HK/Tokyo unchanged, `tests/sydney.test.ts` re-pins `par` only, revert `qa/stress.json` unless intended). Paris block indices after card 1: 0 Île de la Cité, 1 Le Marais, 2 Les Halles, 3 Opéra, 4 Champs-Élysées, 5 Louvre, 6 Montparnasse, 7 Les Invalides, 8 Tour Eiffel, 9 Versailles.
