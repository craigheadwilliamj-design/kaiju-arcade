# Tokyo rework plan (campaign redesign, city 7, the last)

**Status: draft for review.** Nothing is built. The fixed decisions below are proposals. The big one is the final boss: Tokyo is the last city, so the "next city's kaiju" rule has nothing to point at (HK open question 15). This plan proposes **Mogurodon**, the kaiju the campaign starts with, so the route ends where it began. See open question 1 for the alternatives.

Tokyo gets the treatment the other six cities got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block). Today it is the five original districts: Shinjuku District, Chuo Corridor, Crystal Heart, Tokyo Final Offensive and Atomotitan Arena (4/6/8/8/4 screens, the elevated railway on blocks 1, 2 and 4). Its twist is the quake-proof tower (`quakeHeight`/`quakeBreak`/`quakeKeep`/`swaySeconds` in `TWISTS`, style `'tyo'`), plus rain on the mood.

## Fixed decisions (proposed)

- **Playable kaiju: Atomotitan.** Beating him at Central unlocks him. Tokyo sets `kaiju:'Atomotitan'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`).
  - **Art:** Stages 1–3 are in or nearly in (`docs/ATOMOTITAN_KIT.md`: Stage 3 has idle, walk, run, dash, jump, crouch, combo, heavy, stomp, butt slam, bite grab, carry, throw, climb, Fission Beam and Atom Rave). Before Act 3 is built, list any Stage 2 or 3 strip still falling back to idle. Nothing found so far gates an act.
- **Boss: Mogurodon (proposed; open question 1).** The rule loops back: San Francisco's kaiju is Tokyo's boss. Tokyo sets `boss:'Mogurodon'`.
  - Mogurodon is unlocked from the start, so beating him unlocks no kaiju. Conquering Tokyo is the campaign's end: the ending and gallery for the run's kaiju, as now.
  - Mogurodon has no boss kit (`KAIBAN_BOSS`, `TLEZCATL_BOSS`, `BELIAL_BOSS`, `MYRMEX_BOSS`, `SARGATHOTH_BOSS`, `ATOMOTITAN_BOSS` exist). `MOGURODON_BOSS` is its own card. It needs a burrow (dig in, travel, surface) that his player kit doesn't have, and strips to go with it (open question 2).
  - Tokyo's arena stops being Atomotitan's. `ATOMOTITAN_BOSS` stays as it is (Central and Free Play). Free Play's rival default follows the city's boss (PR #204), so Tokyo defaults to Mogurodon.
- **Nine route levels plus one secret level**, on the shared growth curve:
  - **Act 1:** Stage 1, cap 1. The last level's crystal lifts the cap to 2.
  - **Act 2:** Stage 2, cap 2. The branch level's crystal lifts the cap to 3.
  - **Act 3:** Stage 3, cap 3, soft floor Stage 2.
- **Difficulty stays at 4** in `CITIES` until playtest. It's the final city, so it should stay the hardest.
- **The old five districts become a fixture city**, `tyo-classic`, off the route, the way the other `-classic` cities did. It keeps the five districts verbatim (the elevated railway included) and `boss:'Atomotitan'`. It's appended after `hkg-classic`, so no city index moves.
- **Quake-proof towers stay city-wide.** The twist is gated on style `'tyo'`, so both the new levels and `tyo-classic` keep it. It's the city's answer to a heavy hitter, and the plan builds on it (resonance, level 5).
- **Rain becomes per level.** Today `rain:true` is on the city mood, so it rains on every Tokyo level. The rework moves it to the levels that want it (proposed: 1, 6, 9; open question 6). `tyo-classic` keeps the city mood as it is. Rain halves fire growth, which matters less for Atomotitan than it would for Tlézcatl, but a dry Tokyo burns.
- **Saves don't change.** Checkpoints store a position on `CAMPAIGN`, and the city order doesn't move, so no `SAVE_VERSION` bump. Counts do change: per-city levels become `[9,9,9,9,9,9,9]`, and route levels go from 59 to 63.

## Story thread

Hong Kong was the tide against the grid. Tokyo is **the king comes home**, and **something under the city is waking up**.

1. **Arrival.** Atomotitan left Central dark and swam north-east. He comes ashore in Tokyo Bay at Odaiba, a Stage 1 again after the long swim, plates dim, glowing faintly under the water as he wades in.
2. **The classic city.** Tokyo is the home of the genre he's built on: neon canyons, elevated trains, glass towers, the military rolling out in force. It's the straightforward kaiju rampage, played at its biggest. No new gimmick in his kit; every level is about what he already does: hit hard, fill the plates, fire the beam.
3. **The city fights back with engineering.** Quake-proof towers sway and won't go down to blows. Sea walls, flood gates, the underground floodways. Tokyo is the most disaster-ready city in the world, so the challenge is breaking things that are built not to break. The full beam is how he does it.
4. **The tremors (Mogurodon).** Tokyo sits on three plates and it keeps shaking. Like the volcano, the swarm, the bloom and the blackout, the next boss is felt before he's seen, on a **fixed schedule** (`tremor:0|1|2|3|4`, below). In Act 1 the warnings chime and the street rattles. In Act 2 sinkholes open. In Act 3 the quakes come on a timer and the quake-proof towers start to fail.
5. **The fight.** Mogurodon was the first kaiju to come out of the crystal, and he's been tunnelling ever since. He comes up under Tokyo for the last fight: the burrower against the beam. He fights from underground, and the beam can't reach him there.
6. **The end.** No retreat. This is the last fight in the campaign. At 0 health he goes down and stays down, and the city is conquered. The epilogue is the designer's (open question 1: `ENDINGS` text is still unsupplied and the code says not to invent it).

## The tremor schedule

Same shape as the blackout (Hong Kong), the bloom (Sydney), the swarm (Paris) and the volcano (Mexico City): one opt-in level field, `tremor:0|1|2|3|4`. No other city sets it. It's built on San Francisco's fault-crack quakes (`CRACK` in `src/config.ts`), which already shake, damage, burst gas mains and roll a shockwave.

| State | Levels | In play |
|---|---|---|
| 0 | default (no field) | nothing. `tyo-classic` unchanged |
| 1 `warnings` | Act 1 (1–3) | the earthquake-warning chime now and then, then a short shake: signs swing, cars rock, troops stumble. Cosmetic apart from a stumble |
| 2 `sinkholes` | Act 2 (4–6) | sinkholes open in the street on a cycle (config `TREMOR`), marked first by a cracking circle. Whatever is over one falls in: troops, vehicles, the kaiju's feet (a stumble at Stage 2, nothing at 3). A building beside one leans |
| 3 `quakes` | 7, 8 until the target falls | district quakes on a timer (the `CRACK` quake, no player trigger), with the chime as the warning. Each one pushes every quake-proof tower's sway toward breaking (it counts as resonance, level 5) |
| 4 `the big one` | 8 after the target falls, 9 | the whole level shakes, the street splits along a line, and a banner reads `THE BIG ONE` |

- **Tremors are neutral.** They hit the military as readily as the kaiju, so a column parked on a cracking circle is a target.
- **Atomotitan's answer is the stomp.** A Stomp or Butt Slam on a cracking circle sets it off early, under whatever is standing there. A slam during a quake adds to it (the quake's damage on the slam's buildings). That's the city's hazard with the playable kaiju's answer built in.
- **The tension is the towers.** Quakes soften the quake-proof towers he wants down, but they also bring down whatever he's standing on or climbing.

## Atomotitan's kit vs Tokyo

He's rated 4/3/4/4: the all-rounder, charge and release, no gimmick. So Tokyo isn't built round a weakness. It's built round **making the plates matter**:

- **Fill, then spend.** Melee hits and toppled buildings fill the plates; the next Fission Beam spends them. Tokyo has a lot to hit and a lot that won't topple, so the rhythm is fight the troops to charge, then beam the tower.
- **The beam vs the quake-proof towers.** A quake-proof tower takes half of any blow under `quakeBreak` and sways instead. A full-plate beam is the thing that gets past that. Level 5 makes it explicit.
- **The beam stops at the first building.** In the canyon streets of Shinjuku and Ginza there's always a building in the way, so where he stands matters. Height helps: climbing, the elevated line, a rooftop.
- **The strong swimmer.** He arrives by sea, and the bay, the canals and the Sumida give him water routes the military can't follow on foot.
- **Atom Rave** is the panic button when the military closes in, and Act 3's military closes in.

## Levels

Each heading gives screens / kind / growth `startStage-cap(capLift)` / military `tier`.

### Act 1: The bay (Stage 1, the Metropolitan Police, then the riot police)

**1. Odaiba** (7 / district / 1-1 / tier 1)
- **Route:** start swimming in Tokyo Bay under the Rainbow Bridge. Come ashore at the seaside park and walk inland across reclaimed land: the exhibition halls, the Fuji TV-style sphere building (generic, no logos), the automated transit line on its guideway. Rain.
- **Tremor:** state 1.
- **Reuses:** water bands, swimming, a `spawn` start in the water, police boats, the elevated railway (`elevated`, an automated-train look), the `sphere` building as a landmark shape if one exists or a new one.
- **New: flood gates.** Steel gates in the sea wall (`floodgates:[x][]`, config `FLOODGATE`). Closed, they're a wall. Break one and the bay floods the street behind it for a while: wet, cars float off, troops wash back. It's the first lesson that this city is built to keep things out, and that breaking what it built hurts it.

**2. Shimbashi** (7 / stronghold / 1-1 / tier 2)
- **Route:** the salaryman bars under the railway arches, the old steam locomotive in the station square, the Shiodome towers behind. The riot police hold a depot (`art:'kidotai'`, a riot-police bus depot).
- **Reuses:** stronghold, `garrison`, flank toppling, the elevated railway, `night`.
- **New: the railway arches.** Bars and shops built into the arches under the elevated line (`arches:[x0,x1][]`). Break an arch and the span above it sags; break two in a row and it drops, with any train on it. Troops shelter in the arches, so smashing the cover drops the line on them.

**3. Akihabara** (7 / district / 1-1(2) / tier 2)
- **Route:** Electric Town: electronics stores, arcade buildings, signs stacked up every façade, the Chuo line crossing on its bridge. The crystal has grown up through an arcade on the main street and lifts the cap to 2.
- **Tremor:** state 1. The signs swing in the warnings.
- **Reuses:** `crystal`, `guard` at the exit, street junk (vending machines), the neon signs from Hong Kong (`neon`) where they fit.
- **New: Electric Town.** Electronics stores (`electric:true` on a building) short out when they're hit: sparks that hurt troops in reach and top up his plates (config `ELECTRIC`, a small `plateCharge` gain per store). The city feeds him the way Hong Kong's grid fed the boss. It teaches the plate rhythm early.

### Act 2: The west side (Stage 2, the army)

**4. Shibuya** (7 / district / 2-2 / tier 2)
- **Route:** the scramble crossing under the giant video screens, Center Gai, the station and the shopping towers. Up the hill toward Dogenzaka.
- **Tremor:** state 2. The first sinkholes.
- **Reuses:** `jammedCars`, civilians, video screens (billboards), sinkholes.
- **New: the scramble.** The crossing's lights cycle (`scramble:{x,every}`, config `SCRAMBLE`). On the walk phase the crowd floods the crossing and every car stops. On the traffic phase the cars go. Troops have to come through the crossing, so the phase decides whether they're stuck in a crowd or in a jam. The giant screens over it show the kaiju live (a draw-only touch: the screens show the camera).

**5. Shinjuku** (8 / stronghold / 2-2 / tier 3)
- **Route:** the west-side skyscraper district: the twin-towered Metropolitan Government Building as the army's command post (`art:'tocho'`), the Park Hyatt-style tower, the station's tangle of tracks, Kabukicho's lights on the far side.
- **Tremor:** state 2.
- **Reuses:** stronghold, tanks, the quake-proof towers, `METROPOLITAN GOVT|twin`.
- **New: resonance.** Quake-proof towers keep a resonance meter (config `RESONANCE`). Each blow that only makes a tower sway adds to it, and a blow that lands while it's still swaying adds more. A full meter and the tower's dampers fail: the next blow is full damage and it topples. A sustained beam builds resonance fast. Hit it in rhythm or burn it. It's the city's twist made into the lesson.

**6. The Shinkansen line** (10 / district / 2-2(3) / tier 3)
- **The idea: the long run.** The level follows the bullet-train line out of Shinagawa, along the viaduct over the rooftops. Rain. The crystal has grown through a train stopped on the viaduct and lifts the cap to 3.
- **Route:** Shinagawa's station towers, then the viaduct over low-rise blocks and canals. Two exits: east back into the centre (the main route) and west along the line toward the secret.
- **Tremor:** state 2. Sinkholes under the viaduct pillars.
- **Reuses:** `crystal`, `guard`, two `exits`, the elevated railway's spans, the canals (water bands), rain.
- **New: the bullet train.** A Shinkansen runs the viaduct on a schedule (config `SHINKANSEN`), far faster than the elevated line's trains, with a warning chime first. On the track it hits like a truck. Grab it (Stage 2 and up) and it's the longest thing in the game to carry: swing it as a club that sweeps a row of troops, or throw it.

### Act 3: The centre (Stage 3, the full military)

**7. Asakusa and the Sumida** (8 / district / 3-3 / tier 4)
- **Route:** Sensō-ji's gate and the shopping street (`SENSŌ-JI|pagoda`), the Sumida river with its bridges and water buses, the Skytree on the far bank (`SKYTREE|needle`).
- **Tremor:** state 3. Quakes on a timer.
- **Reuses:** water bands, bridge spans, swimming, `SKYTREE|needle`, climbing.
- **New: the broadcast tower.** The Skytree is climbable (`mast:true`, config `MAST`): from its observation deck the beam fires down onto the whole district with nothing in the way. The military's helicopters come for him up there. It's the beam with no first building to stop it, for as long as he can hold the top.

**8. Ichigaya** (8 / stronghold / 3-3 / tier 4)
- **Route:** the outer moat and the road up the hill (no shrine or palace on the route, question 9), then the Defense Ministry compound as the army's last stand (`art:'ichigaya'`, its radio mast and helipad).
- **Tremor:** starts at 3. When the target falls it goes to state 4: the whole level shakes, the street splits, the banner reads `THE BIG ONE`, and Mogurodon is under the city.
- **Reuses:** stronghold, `garrison`, the full military, the quakes.
- **New: the floodway.** The underground storm-water channel runs under the level (`floodway:[x0,x1]`, config `FLOODWAY`). A quake or a slam through the street breaks into it: the street caves into a long trench, and whatever falls in is washed along it. The army's tanks come along its service road. It's the boss's tunnels before he's seen, the way the stray beams were in Hong Kong.

**9. Tokyo Tower** (6 / boss / 3-3 / tier 5)
- **The approach:** two screens through Shiba Park and the temple grounds below the tower, the army's last push, in the rain.
- **The arena:** the foot of Tokyo Tower (`TOKYO TOWER|lattice`) with the city lit up behind. Mogurodon comes up through the street when the kaiju crosses the wake line.
- **His fight (the boss kit card):** a burrower. Above ground he fights with his player moves: the combos, the quill fling, Seismic Rupture. Then he digs in. Underground he's a moving ridge in the street that the beam can't reach, and he surfaces under the kaiju, or under a building to bring it down on him.
- **Breaks: catch him on the surface.** Each break needs his health down to the break fraction, and he can only be hurt when he's up. A Stomp or Butt Slam on the ridge forces him up early, stunned. That's Atomotitan's answer: track the ridge, slam it, beam him while he's dazed.
  - **The tower.** The lattice is the arena's centrepiece. Mogurodon's tunnels undermine it as the fight goes on, and at the last break it comes down across the arena.
  - **The Big One** stays on: quakes on a timer all fight long, which bring down the cover and open holes he uses.
  - **Other kaiju (Free Play).** A slam on the ridge is just a slam, so anyone can force him up.
- **Reuses:** the `finale` machinery (`wake`, `breaks`), the tremor schedule's quakes, Mogurodon's player kit, `CRACK` quakes, the lattice landmark.
- **Finale:** no `retreats`. At 0 health he goes down. `conquerCity` conquers Tokyo, and the campaign's ending plays for the run's kaiju.
- **New:** **Mogurodon's boss kit** (its own card) with the burrow, and **a surfacing finale**, an opt-in `finale.burrow` rule (he can't be hurt underground; a slam on the ridge forces him up). Tests: no damage while buried, a slam on the ridge surfaces him stunned, breaks only happen on the surface, and no other finale picks any of it up.

### Secret: Sumida River Fireworks (5 / district / 3-3 / tier 5, `secret:true`, `after:'The Shinkansen line'`)

**The idea: the summer festival.** A short playground level built round a set piece, like Coney Island, Xochimilco, Versailles, Bondi and Cheung Chau, not a military push.
- **Getting there:** grow to Stage 3 on the Shinkansen line and take the west exit, off the viaduct and down to the river. It brings you back up the Sumida to Asakusa, rejoining at level 7, so the main route skips nothing.
- **Route:** the riverbank crowded with yukata and food stalls, the fireworks barges moored in the river, the bridges lined with spectators. Night, clear sky.
- **Tremor:** state 1.
- **Military:** tier 5 but light: police boats, a couple of helicopters.
- **New:**
  - **Fireworks barges.** Barges launch shells on a schedule (`fireworks:number[]`, config `FIREWORKS`). Shells burst overhead and hit aircraft. Grab a launcher rack and it's a weapon: hold it and the shells go where he's facing. Break a barge and the whole load goes off at once.
  - **Festival stalls and lanterns.** Paper lanterns (`lanterns`, the Temple Street fuse) strung along the bank, and stalls (`tarp`).
- **Tests:** shells burst and hit aircraft; a held rack aims; a broken barge goes off at once; none of it appears elsewhere.

## Open questions

1. **The final boss.** Proposed: **Mogurodon**, the San Francisco kaiju, closing the loop (the rule wraps round, the first kaiju is the last boss, and a mole that shakes the ground suits Japan's quake city; his name is Japanese for mole, *mogura*). Alternatives:
   - **A new final boss** born from the crystal itself (the intro's asteroid). The strongest finale, but it's new art and new lore, and the code says not to invent final lore. Designer call.
   - **A gauntlet:** the arena brings back the six earlier kaiju in turn. A lot of fight for little new work (every boss kit exists except Mogurodon's), but it's long, and it's six fights rather than one.
   - **Atomotitan mirror:** keep him as Tokyo's boss. Simplest, but the run plays Atomotitan in Tokyo, so it's a mirror match, and the campaign met him at Central already.
2. **Mogurodon's burrow art.** The boss kit needs dig-in, a buried travel ridge (could be drawn by the game: a mound of street lifting and cracking, no strip), and surface strips. Same rule as every other strip: preview GIFs and approval before anything is registered. Does the player get the burrow too, or is it boss-only?
3. **Boss arena.** Proposed: the foot of Tokyo Tower, so the lattice can fall. Alternatives: the Skytree on the Sumida (taller, but then level 7 loses its tower), or Shibuya crossing (the screens, the crowd, the most famous image of the city, but no landmark to fall).
4. **The break condition.** Proposed: HP fraction, only hurt on the surface, slam forces him up. Simpler alternative: HP fractions only, with him surfacing on his own timer.
5. **The schedule.** Proposed: the tremors (Mogurodon tunnelling). Alternative: a typhoon or tsunami schedule, but that's weather, and Hong Kong just did the typhoon.
6. **How much rain.** Proposed: levels 1, 6 and 9. Rain makes the night city read as Tokyo but halves fire; a dry Tokyo burns and a wet one doesn't.
7. **The secret.** Proposed: the Sumida fireworks. Alternatives: Hakone and Mount Fuji off the west end of the Shinkansen (hot springs, the volcanic vents at Owakudani, the ropeway over them; the Fuji skyline is already drawn), or Tsukiji's fish market at dawn.
8. **Act 1 stronghold target.** Proposed: a riot-police bus depot at Shimbashi. Alternatives: a police box (kōban) is iconic but too small; the Metropolitan Police HQ at Sakuradamon is too central for Act 1.
9. **Sensitive places.** The route keeps clear of the Imperial Palace and Yasukuni (no damage, not landmarks). Sensō-ji and the other temples are landmarks as they already are in the old Tokyo levels. Confirm that's the line.
10. **Military flavour.** Proposed: the Metropolitan Police and the riot police in Act 1, police boats on the water, then a generic "army" (the unit roster with recolours), as Sydney and Hong Kong did.
11. **The quake-proof twist and Mogurodon.** If Mogurodon is the boss, his Seismic Rupture would also push resonance on quake-proof towers. Is that welcome in the arena (he brings the cover down) or too much?
12. **Ending flow.** Tokyo is the last city, so `conquerCity` here runs the ending. Check nothing assumed Atomotitan was the last boss (`ATOMOTITAN_KIT.md` says "the final city and the final unlock"; the ending title *King of All Kaiju* is his and stays).

## Card outline (to be written up once the questions are settled)

1. **Scaffold:** the city entry (`kaiju:'Atomotitan'`, `boss:` per question 1), the nine placeholders and the secret, the Shinkansen level's exits and the rejoin, the `tyo-classic` fixture (the five districts verbatim, boss Atomotitan, rain on the mood). Rain moved to per-level. Retargeted tests (the arena name, the `ORIGINAL` lists, the `tyo` pin in `tests/sydney.test.ts`: re-pin it and check that `tyo-classic` reproduces the old pin), counts 59 → 63, `tests/tyo-scaffold.test.ts`, the QA bot. *Blocks everything.*
2. **The tremors:** the schedule, `TREMOR`, the warning chime, sinkholes, timed quakes off `CRACK`, `THE BIG ONE`, the stomp answer.
3. **Resonance:** `RESONANCE` on quake-proof towers, opt-in per level (so `tyo-classic`'s towers don't change). Needed by 2's quakes and by level 5.
4. **Act 1:** Odaiba (`floodgates`), Shimbashi (`arches`, `art:'kidotai'`), Akihabara (`electric`, the crystal).
5. **Act 2:** Shibuya (`scramble`), Shinjuku (resonance, `art:'tocho'`), the Shinkansen line (`SHINKANSEN`, the crystal, two exits).
6. **The boss kit:** `MOGURODON_BOSS` (or the answer to question 1), the burrow and its art (question 2).
7. **Act 3 levels 7–8:** Asakusa (`mast`), Ichigaya (`floodway`, `art:'ichigaya'`, the Big One).
8. **Tokyo Tower:** the boss level, `finale.burrow`, the falling lattice, the ending.
9. **The secret:** `FIREWORKS`, the festival.

Order: card 1 first. Then 2, 3, 6 and 9 in parallel. Card 4 needs 2 (state 1). Card 5 needs 2 and 3. Card 7 needs 2. Card 8 needs 2, 6 and 7.
