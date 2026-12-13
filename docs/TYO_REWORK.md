# Tokyo rework plan (campaign redesign, city 7, the last)

**Status: cards 1 (the scaffold), 2 (the project), 3 (resonance), 4 (Act 1) and 5 (Act 2) built; the rest is a draft for review** (each built card's write-up is at the end). **The user settled the final boss: MechaKaiban**, a machine built by the military in Kaiban's image. He'll be playable eventually (his kit: `docs/MECHAKAIBAN_KIT.md`); for now he's a boss and a Free Play rival only. Tokyo is the last city, so the "next city's kaiju" rule had nothing to point at (HK open question 15). Instead the campaign ends against humanity's answer to the kaiju. The other fixed decisions are proposals; the open questions take their defaults unless the user says otherwise.

Tokyo gets the treatment the other six cities got: nine route levels plus one secret level in three acts, its own playable kaiju and boss, per-level growth, and one new opt-in mechanic per level (a `BlockDef` field or config block). Today it is the five original districts: Shinjuku District, Chuo Corridor, Crystal Heart, Tokyo Final Offensive and Atomotitan Arena (4/6/8/8/4 screens, the elevated railway on blocks 1, 2 and 4). Its twist is the quake-proof tower (`quakeHeight`/`quakeBreak`/`quakeKeep`/`swaySeconds` in `TWISTS`, style `'tyo'`), plus rain on the mood.

## Fixed decisions

- **Playable kaiju: Atomotitan (proposed).** Beating him at Central unlocks him. Tokyo sets `kaiju:'Atomotitan'` in `CITIES`, so a campaign plays him there whatever the run picked (`kaijuFor`).
  - **Art:** Stages 1–3 are in or nearly in (`docs/ATOMOTITAN_KIT.md`: Stage 3 has idle, walk, run, dash, jump, crouch, combo, heavy, stomp, butt slam, bite grab, carry, throw, climb, Fission Beam and Atom Rave). Before Act 3 is built, list any Stage 2 or 3 strip still falling back to idle. Nothing found so far gates an act.
- **Boss: MechaKaiban (settled).** Tokyo sets `boss:'MechaKaiban'`.
  - **He's new.** He isn't in `ROSTER` or `KAIJU`, has no art and no kit. He needs a designer render keyed the usual way, boss strips, and `MECHAKAIBAN_BOSS` in `src/config.ts` with a `mecha` branch in `src/rival.ts`.
  - **Playable later, Free Play rival now (settled).** He'll join the roster as a playable kaiju once his player kit is designed (the user has ideas for it). Until then he's a rival-only identity: the Tokyo boss in the campaign, and a Free Play rival once Tokyo is conquered. Selection, endings and the gallery stay at seven for now. Build the identity so that promoting him to `ROSTER`/`KAIJU` later is adding an entry, not a rewrite.
  - **His kit is the user's** (`docs/MECHAKAIBAN_KIT.md`): normal melee, tap Ranged for the arm miniguns, hold Ranged to lock and fire a missile from a payload of 4 per block, hold Jump for rocket boots on a fuel gauge, and a chest beam cannon Ultimate that fires a massive Fission Beam straight across the screen. Every other boss kit is the player's kit turned on the kaiju, and his is too (level 9).
  - **Beating him unlocks no kaiju** for now. Conquering Tokyo is the campaign's end: the ending and gallery for the run's kaiju, as now. When he becomes playable, conquering Tokyo is the natural unlock.
  - Tokyo's arena stops being Atomotitan's. `ATOMOTITAN_BOSS` stays as it is (Central and Free Play). Free Play's rival default follows the city's boss (PR #204), so Tokyo would default to MechaKaiban once he's a valid rival (open question 1).
- **Nine route levels plus one secret level**, on the shared growth curve:
  - **Act 1:** Stage 1, cap 1. The last level's crystal lifts the cap to 2.
  - **Act 2:** Stage 2, cap 2. The branch level's crystal lifts the cap to 3.
  - **Act 3:** Stage 3, cap 3, soft floor Stage 2.
- **Difficulty stays at 4** in `CITIES` until playtest. It's the final city, so it should stay the hardest.
- **The old five districts become a fixture city**, `tyo-classic`, off the route, the way the other `-classic` cities did. It keeps the five districts verbatim (the elevated railway included) and `boss:'Atomotitan'`. It's appended after `hkg-classic`, so no city index moves.
- **Quake-proof towers stay city-wide.** The twist is gated on style `'tyo'`, so both the new levels and `tyo-classic` keep it. It's the city's answer to a heavy hitter, and the plan builds on it (resonance, level 5).
- **Rain becomes per level.** Today `rain:true` is on the city mood, so it rains on every Tokyo level. The rework moves it to the levels that want it (proposed: 1, 6, 9; open question 6). `tyo-classic` keeps the city mood as it is. A dry Tokyo burns.
- **Saves don't change.** Checkpoints store a position on `CAMPAIGN`, and the city order doesn't move, so no `SAVE_VERSION` bump. Counts do change: per-city levels become `[9,9,9,9,9,9,9]`, and route levels go from 59 to 63.

## Story thread

Every city so far ended with the next kaiju. Tokyo ends with **the kaiju humanity built**.

1. **Arrival.** Atomotitan left Central dark and swam north-east. He comes ashore in Tokyo Bay at Odaiba, a Stage 1 again after the long swim, plates dim, glowing faintly under the water as he wades in.
2. **The classic city.** Tokyo is the home of the genre he's built on: neon canyons, elevated trains, glass towers, the military rolling out in force. It's the straightforward rampage, played at its biggest. No new gimmick in his kit; every level is about what he already does: hit hard, fill the plates, fire the beam.
3. **The city fights back with engineering.** Quake-proof towers sway and won't go down to blows. Sea walls, flood gates, the underground floodways. Tokyo is built not to break, so the challenge is breaking it. The full beam is how he does it.
4. **The project (MechaKaiban).** The military has fought kaiju across six cities, and Kaiban twice (San Francisco, New York). In Tokyo it has built its own: a war machine in Kaiban's shape, powered by a crystal reactor. Like the volcano, the swarm, the bloom and the blackout, the boss is felt before he's seen, on a **fixed schedule** (`mecha:0|1|2|3|4`, below). In Act 1 a shrouded shape rides a transporter across the skyline. In Act 2 the prototypes walk. In Act 3 the machine itself is online and targeting him.
5. **The fight.** At the foot of Tokyo Tower, MechaKaiban is lowered in on cables under heavy-lift helicopters. The last fight in the campaign is the classic one: monster against machine, beam against beam.
6. **The end.** No retreat: he's a machine. At 0 health his reactor fails and he topples. The city is conquered and the campaign's ending plays. The epilogue is the designer's (`ENDINGS` text is still unsupplied and the code says not to invent it).

## The project schedule

Same shape as the blackout (Hong Kong), the bloom (Sydney), the swarm (Paris) and the volcano (Mexico City): one opt-in level field, `mecha:0|1|2|3|4`. No other city sets it. Unlike those, it isn't neutral. It's the military, and it's on the military's side.

| State | Levels | In play |
|---|---|---|
| 0 | default (no field) | nothing. `tyo-classic` unchanged |
| 1 `rollout` | Act 1 (1–3) | a shrouded shape on a transporter crosses the far skyline now and then, searchlights on it; the giant screens show a defence-force broadcast. Cosmetic only |
| 2 `walkers` | Act 2 (4–6) | prototype walkers join the military roster (a new unit, `walker`, config `WALKER`): half-size steel frames in Kaiban's shape, slow and armoured, that punch up close and fire a rocket fist from range |
| 3 `targeting` | 7, 8 until the target falls | MechaKaiban is online offshore. Every so often his targeting laser paints the kaiju (a red line from the bay), and a few seconds later a missile salvo lands on the painted spot (config `LOCK`) |
| 4 `launch` | 8 after the target falls, 9 | sirens, every searchlight on the sky, a banner reading `MECHAKAIBAN LAUNCH`, and the heavy-lift helicopters cross toward the tower |

- **Atomotitan's answers are his kit.** A walker is a heavy throwable at Stage 2 and up (grab, carry, throw; the bite grab at Stage 3), and a smashed Electric Town store shorts out any walker in reach (level 3). The painted lock breaks if a building comes between him and the bay, and the beam shoots down missiles in flight (they count as aircraft for the beam's pierce). Cover matters, and so does the beam's aim.
- **The tension is the plates.** Shooting down a salvo spends a beam he might have wanted for a tower.

## Atomotitan's kit vs Tokyo

He's rated 4/3/4/4: the all-rounder, charge and release, no gimmick. So Tokyo isn't built round a weakness. It's built round **making the plates matter**:

- **Fill, then spend.** Melee hits and toppled buildings fill the plates; the next Fission Beam spends them. Tokyo has a lot to hit and a lot that won't topple, so the rhythm is fight the troops to charge, then beam the tower.
- **The beam vs the quake-proof towers.** A quake-proof tower takes half of any blow under `quakeBreak` and sways instead. A sustained full-plate beam is what gets past that. Level 5 makes it explicit.
- **The beam stops at the first building.** In the canyon streets there's always a building in the way, so where he stands matters. Height helps: climbing, the elevated line, a rooftop, the Skytree.
- **The strong swimmer.** He arrives by sea, and the bay, the canals and the Sumida give him water routes the military can't follow on foot.
- **Atom Rave** is the panic button when the military closes in, and from Act 2 the military includes walkers.

## Levels

Each heading gives screens / kind / growth `startStage-cap(capLift)` / military `tier`.

### Act 1: The bay (Stage 1, the Metropolitan Police, then the riot police)

**1. Odaiba** (7 / district / 1-1 / tier 1)
- **Route:** start swimming in Tokyo Bay under the Rainbow Bridge. Come ashore at the seaside park and walk inland across reclaimed land: the exhibition halls, a TV-station tower with a sphere in it (generic, no logos), the automated transit line on its guideway. Rain.
- **Project:** state 1. The transporter crosses the bay bridge.
- **Reuses:** water bands, swimming, a `spawn` start in the water, police boats, the elevated railway (`elevated`, an automated-train look).
- **New: flood gates.** Steel gates in the sea wall (`floodgates:number[]`, config `FLOODGATE`). Closed, they're a wall. Break one and the bay floods the street behind it for a while: wet, cars float off, troops wash back. The first lesson that this city is built to keep things out, and that breaking what it built hurts it.

**2. Shimbashi** (7 / stronghold / 1-1 / tier 2)
- **Route:** the salaryman bars under the railway arches, the old steam locomotive in the station square, the Shiodome towers behind. The riot police hold a depot (`art:'kidotai'`, a riot-police bus depot).
- **Reuses:** stronghold, `garrison`, flank toppling, the elevated railway, `night`.
- **New: the railway arches.** Bars and shops built into the arches under the elevated line (`arches:[x0,x1][]`). Break an arch and the span above it sags; break two in a row and it drops, with any train on it. Troops shelter in the arches, so smashing the cover drops the line on them.

**3. Akihabara** (7 / district / 1-1(2) / tier 2)
- **Route:** Electric Town: electronics stores, arcade buildings, signs stacked up every façade, the Chuo line crossing on its bridge. The crystal has grown up through an arcade on the main street and lifts the cap to 2.
- **Project:** state 1. The screens all switch to the broadcast at once.
- **Reuses:** `crystal`, `guard` at the exit, street junk (vending machines), Hong Kong's neon signs (`neon`) where they fit.
- **New: Electric Town.** Electronics stores (`electric:true` on a building) short out when they're hit: sparks that hurt troops in reach, stun anything mechanical (walkers, from Act 2, where a level reuses the field), and top up his plates (config `ELECTRIC`, a small `plateCharge` gain per store). It teaches the plate rhythm early.

### Act 2: The west side (Stage 2, the army and the walkers)

**4. Shibuya** (7 / district / 2-2 / tier 2)
- **Route:** the scramble crossing under the giant video screens, Center Gai, the station and the shopping towers. Up the hill toward Dogenzaka.
- **Project:** state 2. The first walkers come up out of the station.
- **Reuses:** `jammedCars`, civilians, video screens (billboards), walkers.
- **New: the scramble.** The crossing's lights cycle (`scramble:{x,every}`, config `SCRAMBLE`). On the walk phase the crowd floods the crossing and every car stops. On the traffic phase the cars go. Troops and walkers have to come through the crossing, so the phase decides whether they're stuck in a crowd or in a jam. The giant screens over it show the kaiju live (draw-only: the screens show the camera).

**5. Shinjuku** (8 / stronghold / 2-2 / tier 3)
- **Route:** the west-side skyscraper district: the twin-towered Metropolitan Government Building as the army's command post (`art:'tocho'`), the hotel towers, the station's tangle of tracks, Kabukicho's lights on the far side.
- **Project:** state 2.
- **Reuses:** stronghold, tanks, walkers, the quake-proof towers, `METROPOLITAN GOVT|twin`.
- **New: resonance.** Quake-proof towers keep a resonance meter (config `RESONANCE`). Each blow that only makes a tower sway adds to it, and a blow that lands while it's still swaying adds more. A full meter and the tower's dampers fail: the next blow is full damage and it topples. A sustained beam builds resonance fast. Hit it in rhythm or burn it. The city's twist made into the lesson.

**6. The Shinkansen line** (10 / district / 2-2(3) / tier 3)
- **The idea: the long run.** The level follows the bullet-train line out of Shinagawa, along the viaduct over the rooftops. Rain. The crystal has grown through a train stopped on the viaduct and lifts the cap to 3.
- **Route:** Shinagawa's station towers, then the viaduct over low-rise blocks and canals. Two exits: east back into the centre (the main route) and down to the river toward the secret.
- **Project:** state 2. Walkers ride flatcars along the freight line beside the viaduct.
- **Reuses:** `crystal`, `guard`, two `exits`, the elevated railway's spans, the canals (water bands), rain, walkers.
- **New: the bullet train.** A Shinkansen runs the viaduct on a schedule (config `SHINKANSEN`), far faster than the elevated line's trains, with a warning chime first. On the track it hits like a truck. Grab it (Stage 2 and up) and it's the longest thing in the game to carry: swing it as a club that sweeps a row of troops, or throw it.

### Act 3: The centre (Stage 3, the full military)

**7. Asakusa and the Sumida** (8 / district / 3-3 / tier 4)
- **Route:** Sensō-ji's gate and the shopping street (`SENSŌ-JI|pagoda`), the Sumida river with its bridges and water buses, the Skytree on the far bank (`SKYTREE|needle`).
- **Project:** state 3. The lock paints him from the bay.
- **Reuses:** water bands, bridge spans, swimming, `SKYTREE|needle`, climbing, walkers.
- **New: the broadcast tower.** The Skytree is climbable (`mast:true`, config `MAST`): from its deck the beam fires down onto the whole district with nothing in the way. Up there nothing blocks the lock either, and the helicopters come for him. The beam with no first building to stop it, for as long as he can hold the top.

**8. Ichigaya** (8 / stronghold / 3-3 / tier 4)
- **Route:** the outer moat and the road up the hill (no shrine or palace on the route, question 9), then the Defense Ministry compound, the project's headquarters and the army's last stand (`art:'ichigaya'`, its radio mast and helipad).
- **Project:** starts at 3. When the target falls it goes to state 4: sirens, searchlights, `MECHAKAIBAN LAUNCH`, the helicopters lift off from the compound with him slung under them.
- **Reuses:** stronghold, `garrison`, the full military, walkers, the lock.
- **New: the floodway.** The underground storm-water channel runs under the level (`floodway:[x0,x1]`, config `FLOODWAY`). The walkers and tanks come along its service road. A slam or a pound through the street breaks into it: the street caves into a long trench, and whatever is down there is washed along it.

**9. Tokyo Tower** (6 / boss / 3-3 / tier 5)
- **The approach:** two screens through Shiba Park and the temple grounds below the tower, the army's last push, in the rain.
- **The arena:** the foot of Tokyo Tower (`TOKYO TOWER|lattice`) with the city lit up behind. When the kaiju crosses the wake line the helicopters lower MechaKaiban in on cables and drop him.
- **His fight (the boss kit card):** his own kit (`docs/MECHAKAIBAN_KIT.md`) turned on the kaiju, picked by range like the other bosses:
  - **Up close:** the hydraulic punch combo and the **Thruster Stampede**, his Heavy: he holds back while the thrusters build (the telegraph), then shoulder-checks a short way forward, much shorter than Kaiban's Stampede. He can't be grabbed.
  - **Mid range:** minigun bursts. They stop at the first building but chew at it, so cover wears away the longer you hide behind it.
  - **Missile locks:** a reticle settles on the kaiju (the telegraph), then one missile comes up out of the pod and homes in. He has the same **4-missile payload** as the player, reloaded at each break (or, once munitions depots exist, from depots in the arena, so blowing them up first starves him), so the pips on his pod say how many are left. The Fission Beam can shoot a missile down.
  - **Rocket boots:** he takes off to reposition and fight from the air (minigun and missiles), the way Myrmex holds a post, until the fuel runs out and he has to land. Landed with an empty tank is the opening.
  - **The chest beam cannon:** a massive Fission Beam straight across the screen, through every building in its line. It's what he fires at each break (below), so cover doesn't save you from it.
- **Breaks: beat the cannon.** When his health reaches a break fraction it stops there: he lands, plants, the chest plates open and the reactor charges. The break happens when the cannon is beaten. If it fires instead, the kaiju takes it, he vents, and he tries again a little later. Each break strips armour (the shoulder pod, an arm's plating, the chest cover), so he looks it.
  - **Atomotitan locks it: the beam struggle (settled).** His Fission Beam meeting MechaKaiban's chest cannon head-on locks the two beams, and the break becomes a **button-mash contest**. Config `BEAMLOCK` in `src/config.ts`; every number below is proposed, to tune in play.
    - **Getting into it: the face-off prompt (the game's first scripted moment).** Nothing in the game takes the camera or prompts the player yet, so this is new (`BEAMLOCK.prompt*`). When his health reaches a break, the fight stops for a beat:
      - **The setup.** MechaKaiban lands and plants, and the chest plates open. The game takes over: escorts and missiles pause, Atomotitan turns to face him, the camera frames the two of them, letterbox bars slide in, and time slows (`BEAMLOCK.slow`, proposed .35x) while the reactor charges.
      - **The prompt.** A big `HOLD [Ranged]` over Atomotitan, with a ring that fills as he charges the Fission Beam (the plates light and the FISSION bar fills as usual), then `RELEASE!` when the beam is ready or the reactor is about to fire. The window is the cannon's charge (`BEAMLOCK.promptTime`, proposed 3 s of game time at the slowed rate on the first break, shorter at each later break).
      - **Fire in time and it locks.** During the prompt the beam is aimed at the chest automatically, and nothing between them blocks it (the reactor's charge-up blows out the windows in its line, so it reads), so firing in the window always locks. A QTE that missed because of a building would feel unfair. A fuller charge on release moves the clash point's start a little further (on top of the plates), so holding to full is worth it but not required.
      - **Miss it and the cannon fires.** Released too early with no beam, or never fired: the cannon hits him for the same `loseDamage` as a lost lock (so skipping the prompt is never the safer choice), and MechaKaiban vents and retries.
      - **Teach once.** The first break plays the full version: slow motion, letterbox, the longest window, and a one-line banner (`BEAM HIM BACK`). Later breaks drop the letterbox, keep the slow-mo, and shorten the window, so it gets faster as the fight goes on.
      - **Other kaiju (Free Play)** get the same setup with a different prompt: `HEAVY [the reactor]`, and they have to close in and hit it within the window.
    - **The clash.** The beams meet at a **clash point** between them: a flare that grows and shakes the screen as it moves. Both kaiju are planted and locked in place, and escorts and missiles pause, so nothing else interferes. A bar under the clash shows where the point sits, with a big `MASH [Ranged]` prompt.
    - **Mashing.** Each press of **Ranged** (the beam button, so you're already on it) shoves the clash point `BEAMLOCK.push` toward MechaKaiban. His reactor pushes back at a steady `BEAMLOCK.pull` per second, and it pushes harder at each break (`pull` is a list, one per break), so the last lock is the hardest. Rate counts, not holding: a held button does nothing.
    - **Plates are the head start.** The clash point starts in the middle, moved toward MechaKaiban by the plate charge Atomotitan brings (up to `BEAMLOCK.plateStart` of the gap at full plates, a little extra on top for a fully charged beam). Empty plates start him from the middle against a reactor that's already pushing, so building charge on the escorts and the buildings between breaks still pays off. It's a head start, though, not a decision: good mashing can win from empty plates.
    - **The timer.** A lock lasts at most `BEAMLOCK.maxTime` s (proposed 6). It ends when the clash point reaches either kaiju. If time runs out, whoever it's closest to loses.
    - **Win.** His beam drives the clash point into the reactor. The cannon blows back through MechaKaiban's chest: **big damage to him** (`BEAMLOCK.winDamage`, a chunk of max HP on top of the break) and he's staggered. The break happens and that break's armour comes off.
    - **Lose.** The cannon drives the clash point all the way back into Atomotitan: **big damage to him** (`BEAMLOCK.loseDamage`, a large share of his max HP, proposed 35%), knocked flat, plates emptied. MechaKaiban vents, his health still held at the break, and he plants to charge again after `BEAMLOCK.retry` s. A rematch, not a run-ender on its own, unless he was already low.
    - **Look.** Two beams the same crystal magenta would read as one, so the cannon gets its own colour (proposed: a white-hot core with a gunmetal-blue edge, his roster colour) and the clash flare shows both colours fighting. The plates flicker with every press.
    - **QA bot.** It mashes at a fixed rate that wins against the proposed `pull` values; a test runs a slower rate that loses.
  - **Anyone else (Free Play)** beats it with a heavy hit on the reactor while it charges: it's knocked off line and backfires.
  - **The tower.** The lattice is the arena's centrepiece. At the last break the cannon cuts its legs, whoever wins the lock, and it comes down across the arena.
- **Reuses:** the `finale` machinery (`wake`, `breaks`), the Fission Beam (`tickBeam`, `fireBeam`, `drawBeam`), `MYRMEX_BOSS`'s post-and-hover logic for the boots, the lattice landmark, the helicopters.
- **Finale:** no `retreats`. At 0 health the reactor fails and he topples. `conquerCity` conquers Tokyo, and the campaign's ending plays for the run's kaiju.
- **New:** **MechaKaiban's boss kit** (its own card) and **a cannon finale**, an opt-in `finale.cannon` break condition. Tests: his health holds at a break fraction until the cannon is beaten; a break starts the face-off (escorts paused, time slowed, the prompt up); firing in the window locks even with a building between them; a miss deals `loseDamage` and he retries; the first break's window is the longest; presses push the clash point and holding doesn't; plate charge moves the start; `pull` rises per break; a won lock breaks him and deals `winDamage`; a lost lock deals `loseDamage` and he retries; the timer settles a stalemate; a heavy hit on the reactor breaks him for a kaiju without a beam; the payload reloads at each break; and no other finale picks any of it up.

### Secret: Sumida River Fireworks (5 / district / 3-3 / tier 5, `secret:true`, `after:'The Shinkansen line'`)

**The idea: the summer festival.** A short playground level built round a set piece, like Coney Island, Xochimilco, Versailles, Bondi and Cheung Chau, not a military push.
- **Getting there:** grow to Stage 3 on the Shinkansen line and take the river exit, off the viaduct and down to the water. It brings you back up the Sumida to Asakusa, rejoining at level 7, so the main route skips nothing.
- **Route:** the riverbank crowded with yukata and food stalls, the fireworks barges moored in the river, the bridges lined with spectators. Night, clear sky.
- **Project:** state 1 (the festival goes on).
- **Military:** tier 5 but light: police boats, a couple of helicopters.
- **New:**
  - **Fireworks barges.** Barges launch shells on a schedule (`fireworks:number[]`, config `FIREWORKS`). Shells burst overhead and hit aircraft. Grab a launcher rack and it's a weapon: hold it and the shells go where he's facing. Break a barge and the whole load goes off at once.
  - **Festival stalls and lanterns.** Paper lanterns (`lanterns`, the Temple Street fuse) strung along the bank, and stalls (`tarp`).
- **Tests:** shells burst and hit aircraft; a held rack aims; a broken barge goes off at once; none of it appears elsewhere.

## Open questions

1. **MechaKaiban's kit (core settled).** He'll be playable eventually; for now he's the Tokyo boss and a Free Play rival only. The user's core kit is in `docs/MECHAKAIBAN_KIT.md`: normal melee, tap Ranged for the miniguns, hold Ranged to lock a missile (4 per block), hold Jump for the rocket boots on a fuel gauge, and the chest beam cannon as the Ultimate. The rest (the missing move slots, stages, water, ratings, the ending title) is open there.
2. **His art.** Needs a designer render (Kaiban's shape in armour plate, crystal reactor in the chest, magenta glow to match the crystal palette, or a colour of his own?), keyed with `tools/key_render.py`, then boss strips in PixelLab: idle, walk, the punch combo, the Thruster Stampede (build-up and shoulder check), minigun fire, the missile launch from the pod, take-off, flight and landing on the boots, the chest cannon (open, charge, fire), damaged forms per break, the topple. Same rule as every strip: preview GIFs and approval before anything is registered. One boss-sized form to start; stages wait on his player kit.
3. **The walkers' art.** A new unit. Proposed: drawn by the game (geometric, like the other units), with a Kaiban silhouette. Or small strips from the MechaKaiban render.
4. **The break condition (settled).** His health holds at each break fraction until the chest cannon is beaten. Atomotitan beats it in the beam struggle (a button-mash contest, level 9); anyone else heavy-hits the reactor. Open: the `BEAMLOCK` numbers, and the cannon's colour.
5. **Boss arena.** Proposed: the foot of Tokyo Tower, so the lattice can fall. Alternatives: the Odaiba waterfront with the project's base in the bay (bookends the city, but level 1 is there), or Shibuya crossing (the screens and the crowd, no landmark to fall).
6. **How much rain.** Proposed: levels 1, 6 and 9. Rain makes the night city read as Tokyo but halves fire.
7. **The secret.** Proposed: the Sumida fireworks. Alternatives: Hakone and Mount Fuji off the west end of the Shinkansen (hot springs, the volcanic vents at Owakudani, the ropeway), or the project's test range in the foothills (walkers on a firing range, the prototype MechaKaiban half-built in its gantry: a preview of the boss).
8. **Act 1 stronghold target.** Proposed: a riot-police bus depot at Shimbashi. Alternatives: a police box (kōban) is iconic but too small; the Metropolitan Police HQ at Sakuradamon is too central for Act 1.
9. **Sensitive places.** The route keeps clear of the Imperial Palace and Yasukuni (no damage, not landmarks). Sensō-ji and the other temples are landmarks as they already are in the old Tokyo levels. Confirm that's the line.
10. **Military flavour.** Proposed: the Metropolitan Police and the riot police in Act 1, police boats on the water, then a generic "army" (the unit roster with recolours) plus the walkers, as Sydney and Hong Kong did.
11. **Kaiban and his double.** A Free Play Kaiban against MechaKaiban is the obvious grudge match. Anything special (an intro beat, a line on the banner), or just a mirror-ish fight?
12. **Ending flow.** Tokyo is the last city, so `conquerCity` here runs the ending. Check nothing assumes the last boss is a roster kaiju (`ENDINGS`, the gallery, the unlock on `conquerCity`), and that `ATOMOTITAN_KIT.md`'s "the final city and the final unlock" is updated: Atomotitan is still the final unlock, from Hong Kong.

## Card outline (to be written up once the questions are settled)

1. **Scaffold:** the city entry (`kaiju:'Atomotitan'`, `boss:'MechaKaiban'` with a stand-in rival until card 6: the shared moveset on a placeholder silhouette), the nine placeholders and the secret, the Shinkansen level's exits and the rejoin, the `tyo-classic` fixture (the five districts verbatim, boss Atomotitan, rain on the mood). Rain moved to per-level. A boss identity that isn't a roster kaiju (question 1). Retargeted tests (the arena name, the `ORIGINAL` lists, the `tyo` pin in `tests/sydney.test.ts`: re-pin it and check that `tyo-classic` reproduces the old pin), counts 59 → 63, `tests/tyo-scaffold.test.ts`, the QA bot. *Blocks everything.*
2. **The project:** the schedule, the rollout skyline, the `walker` unit (`WALKER`), the lock (`LOCK`), missiles the beam can shoot down, `MECHAKAIBAN LAUNCH`.
3. **Resonance:** `RESONANCE` on quake-proof towers, opt-in per level (so `tyo-classic`'s towers don't change).
4. **Act 1:** Odaiba (`floodgates`), Shimbashi (`arches`, `art:'kidotai'`), Akihabara (`electric`, the crystal).
5. **Act 2:** Shibuya (`scramble`), Shinjuku (resonance, `art:'tocho'`), the Shinkansen line (`SHINKANSEN`, the crystal, two exits).
6. **MechaKaiban's art and boss kit:** the render, the strips (question 2), `MECHAKAIBAN_BOSS`, the `mecha` branch of `src/rival.ts`, built from his kit (`docs/MECHAKAIBAN_KIT.md`): punches, minigun, missile locks with the 4-missile payload, the boots, the chest cannon. His player kit (making him playable) is a later, separate card.
7. **Act 3 levels 7–8:** Asakusa (`mast`), Ichigaya (`floodway`, `art:'ichigaya'`, the launch).
8. **Tokyo Tower:** the boss level, `finale.cannon`, the drop-in, the falling lattice, the ending.
9. **The secret:** `FIREWORKS`, the festival.

Order: card 1 first. Then 2, 3, 6 and 9 in parallel. Card 6 is the long pole (the kit, then the art), so start the render early. Card 6 builds from `docs/MECHAKAIBAN_KIT.md`; its open questions (the minigun, the lock, the boots, the cannon) need answers before the boss kit is tuned. Card 4 needs 2 (state 1). Card 5 needs 2 and 3. Card 7 needs 2. Card 8 needs 2, 6 and 7.

## Card 1: Scaffold

**Status: built.** `TOKYO`, `TYO_CLASSIC` and `TYO_RAIN` in `src/levels.ts`, `bossUnlock` in `src/campaign.ts`, the BlockDef field `rain` (`baseMood` in `src/game.ts`); tests in `tests/tyo-scaffold.test.ts`.
- **The city:** `CITIES` tyo sets `kaiju:'Atomotitan'` (a campaign plays him there whatever the run picked) and `boss:'MechaKaiban'`. Difficulty stays 4, style `'tyo'`, so the quake-proof towers stay city-wide.
- **The boss identity (question 1):** MechaKaiban stays where the kit card put him: `FREE_PLAY_ONLY` in `src/campaign.ts`, `GUESTS` in `src/presentation.ts`, not in `ROSTER`/`KAIJU`. As the Tokyo Tower rival he fights with the shared moveset on his placeholder silhouette until card 6 (the same stand-in Free Play already used). Free Play's rival for Tokyo defaults to him. Every campaign boss is now checked to be a roster kaiju or a Free Play-only identity.
- **The ending flow (question 12):** `conquerCity` unlocked whatever name the boss had, so conquering Tokyo would have pushed `MechaKaiban` into the unlocks (readSaves dropped it again on the next load, but the conquest screen announced `MECHAKAIBAN UNLOCK RECORDED` and the QA bot's unlock count went to 8). Now `bossUnlock(boss)` unlocks a boss only if he's in `KAIJU`, and the conquest screen uses the same rule. Conquering Tokyo ends the run, adds the run's kaiju (the one chosen at the start, not Atomotitan who played Tokyo) to the gallery and records, and unlocks nobody. `ENDINGS`, the gallery and `canViewEnding` only ever list roster kaiju, so they needed no change. Promoting him into `KAIJU` later makes Tokyo's conquest unlock him with no other change. `docs/ATOMOTITAN_KIT.md`'s "the final city and the final unlock" is corrected: Atomotitan is the final unlock, from Hong Kong.
- **The levels:** the nine route levels and the secret as placeholders (`cityLevel()` with tower, row and low-block patterns), with the names, screens, kinds, growth, tiers, targets, crystals, exits and rejoin from the Levels section. The Shinkansen line is 10 screens and starts mid-map (`start`), with exits west to the Sumida River Fireworks and east to Asakusa. The secret is `secret`, `after:'Asakusa and the Sumida'` (where it rejoins, as `after` means in code; the heading above says the Shinkansen line, where it's reached from), `secretId:'sumida'`. Stronghold targets use the generic `art:'command'` until `kidotai`, `tocho` and `ichigaya` art exist. No placeholder sets water, terrain, the elevated line, landmarks, `night` or any new mechanic (no floodgates, arches, resonance, walkers, schedule or cannon finale); those are the later cards.
- **Act 1 is a balance risk (for card 4 and the playtest):** Tokyo is difficulty 4 and Act 1 is Stage 1, a combination no other city has (Hong Kong's Stage 1 is Sargathoth, Resistance 5, at difficulty 3). The QA bot playing Atomotitan died on Shimbashi with tower rows in the placeholders, and also died on Hong Kong's Temple Street when Atomotitan was put there for a check, so it's Atomotitan at Stage 1 against full squads, not only Tokyo. Lowering Tokyo to difficulty 3 didn't change the outcome. Two more things make it worse: at Stage 1 nearly every building taller than a small block is quake-proof (`quakeHeight` is 280 world px, a scaled `m` preset is 336), so his blows are halved while he's under the guns; and HP doesn't refill between levels. What the scaffold does about it: the Act 1 placeholders are low-rise rows (`s`, `r`, newsstands; no quake-proof towers), Shimbashi and Akihabara have no `air` station, and Akihabara's crystal stands at 2400 (authored) rather than 3900, so the bot can reach it. Shimbashi and Akihabara are tier 1 rather than the plan's 2 (Act 1 is the police, question 10; tier 2 brings army squads), which the bot needed: with tier 2 and everything else above it still died on Shimbashi in the full replay. The QA bot also gets an Atomotitan-only rule set, like Paris's Belial rule: the light combo against troops instead of a tapped Heavy, the jump-and-swipe at helicopters, and a charged Fission Beam down the street at three or more troops. Even so, Shinjuku at Stage 2 finished on about a third of his health. Card 4 should decide whether Act 1 needs a gentler tier, fewer squads or a Stage 1 HP rule.
- **Rain per level:** a new opt-in BlockDef field `rain:true` rains on a level whatever its mood says (fire at half rate, wet ground for the arcs and Holdfast). Tokyo's city mood dropped `rain`; `tyo-classic` keeps it on its mood.
- **The fixture:** the old five districts are `tyo-classic`, appended after `hkg-classic` (no city index moved), off the campaign, out of Free Play and saves. With its id and name put back it reproduces the old `tyo` pin (`672acd4b9f59803b`), and the card-2-era pin with Sargathoth and "Sargathoth Arena" put back too.
- **Retargeted tests:** the `ORIGINAL` lists (`tyo` → `tyo-classic`), the campaign counts (`[9,9,9,9,9,9,9]`, Tokyo's boss MechaKaiban, who unlocks nobody), the data pins in `tests/sydney.test.ts` (new `tyo` pin, plus the classic checks), the elevated-line data and real-loop tests (`tests/phase5b.test.ts`, against `tyo-classic`), the Tokyo-rain tests (Holdfast regen and the wet blackout arc, against `tyo-classic`: a campaign in the new Tokyo forces Atomotitan, and the arc test keeps the exact old layout it was written on), the secret ids, the sinking and catacomb exclusion lists, the "only its corresponding ending" check (Tokyo's last level is no longer block 4), and the Hong Kong scaffold's note on Tokyo's boss. Labels: 63 levels in the page header, README and QA report.
- **Open questions taken at their proposals for now (none settled):** rain on Odaiba, the Shinkansen line and Tokyo Tower (Q6: edit `TYO_RAIN`), the boss arena at the foot of Tokyo Tower (Q5: the level's name and comment; it has no landmark yet), the Sumida fireworks secret (Q7: `TYO_SECRET`), the Shimbashi riot-police depot as the Act 1 stronghold (Q8: its `target`), and no Imperial Palace or Yasukuni on any level (Q9, checked by the scaffold test).
- **For the designer:** MechaKaiban was already offered in Free Play before Tokyo is conquered (the kit card's choice); the plan's "a Free Play rival once Tokyo is conquered" isn't enforced. The run's ending belongs to the kaiju picked at the start, so a run that picked Mogurodon ends on Mogurodon's ending even though Atomotitan played Tokyo (unchanged rule).

## Card 2: The project

**Status: built.** `PROJECT`, `WALKER`, `LOCK` and `UNIT_CONFIG.walker` in `src/config.ts`; the BlockDef fields `mecha` and `launch` and `TYO_MECHA` in `src/levels.ts`; the walker's punch and rocket fist in `src/military.ts`; `tickProject`, `tickWalkers`, `tickLock`, `drawProjectSky`, `drawLock` and `drawWalker` in `src/game.ts`; tests in `tests/tyo-project.test.ts`. Every number is provisional, to tune in play.
- **The schedule:** `mecha` 1 on Odaiba, Shimbashi, Akihabara and the Sumida fireworks (the festival goes on); 2 on Shibuya, Shinjuku and the Shinkansen line; 3 on Asakusa and Ichigaya; 4 on Tokyo Tower. Ichigaya sets `launch`: when its target falls it switches to 4. Nothing else sets either field, so `tyo-classic` and every other city run state 0.
- **State 1, the rollout (cosmetic):** every 24 s a transporter hauls a shrouded shape across the far skyline under two searchlights, a red beacon blinking on the cab. From state 1 on, every giant screen (the rooftop billboards and the building boards) shows the broadcast instead of its advert: `DEFENCE FORCE`, `PROJECT MK`, `STAY INDOORS` on navy.
- **State 2, the walkers:** a new military unit, `walker` (hp 170 before the city multiplier, speed 48, mass 4), never in a squad roster. From state 2 on the project walks one in from the edge of the view 6 s into the level, then every 15 s, at most 2 at once and never over the squad cap. The first gets a `PROTOTYPE WALKER` banner.
  - **It fights at two ranges.** Within 40 px of the kaiju it winds up a hydraulic punch (.6 s, 11 damage, heavy knockback), which a blow interrupts like any wind-up. Further off it fires a rocket fist (.9 s wind-up; a rocket, so anything that stops rockets stops it). It keeps closing between shots.
  - **Armour:** a blow or a blast on a walker is cut to 60%; a thrown prop, the beam and shots land in full. So the answer is the plan's: grab and throw it, or beam it.
  - **Grab:** a kaiju at Stage 2 or up grabs and throws a walker like a tank (`walker` prop, explosive when thrown). At Stage 1 it's `TOO HEAVY`. The Electric Town stun is card 4.
  - **Art:** drawn by the game (question 3's proposal): Kaiban's hunched frame in gunmetal plate, a red visor, the crystal reactor glowing in the chest; the front arm draws back through the punch wind-up, and the forearm is gone while the fist flies. The fist is a steel fist with a flame behind it.
- **State 3, the lock:** 8 s into the level, then every 16 s, a red laser from high off the east edge of the view paints the kaiju (`TARGETING LASER · GET UNDER COVER`), with a closing ring round him. A building between him and the bay for .5 s in a row breaks it (`LOCK BROKEN`, retry in 7 s). After 2.4 s of paint the spot under him locks (`LOCK ON · MISSILES INBOUND`, a red ring on the street), then 1.1 s later 4 missiles come in .18 s apart from the same point off the bay, landing within 60 px of the spot: each a 66 px blast of 10. Walking out of the ring dodges the salvo. The missiles are rockets: the Fission Beam (swung up at them), and anything else that stops a rocket, shoots them down, and they blow up on the military if they land among it. Debug counts paints, breaks, locks, missiles, downed and landed.
- **State 4, the launch:** `MECHAKAIBAN LAUNCH` and a line of sirens; five searchlights sweep the sky; every 20 s two heavy-lift helicopters cross the sky with MechaKaiban's silhouette slung on cables under them. The lock stops; the walkers keep coming (Ichigaya's last stand and the Tokyo Tower approach both have them). There's no sound in the game, so the sirens are the banner text.
- **Not done here:** the cannon's own colour and the beam struggle are card 8. The plan's "searchlights on it" for the rollout and the bay origin of the lock are fixed directions (the lock always comes from the east edge): if a level puts its bay to the west, `LOCK.side` is the switch, but it's city-wide for now.
- **Tests:** the schedule per level and nobody else's; the walker never in a roster; the armour rule; state 1 rolls out with no walkers or lock; a walker fires a rocket fist from range and lands a punch up close; too heavy at Stage 1, grabbed at Stage 2; the laser paints, locks and lands the salvo on a kaiju who stands still and misses one who walks off; a building in the line breaks it; the beam swung up shoots the salvo down; Ichigaya launches when its target falls and the lock stops; Tokyo Tower starts at 4; `tyo-classic` and Hong Kong run 0.

## Card 3: Resonance

**Status: built.** `RESONANCE` in `src/config.ts`; the BlockDef field `resonance` (Shinjuku) in `src/levels.ts`; `resonate` and `drawResonance` in `src/game.ts` (the meter is `res`/`damped` on the building); tests in `tests/tyo-resonance.test.ts`.
- **The meter:** on a level with `resonance`, every quake-proof tower (Tokyo style, `quakeHeight` and taller, not a prop) keeps a meter from 0 to 1. A blow adds .12; a blow that lands while the tower is still swaying from the last (inside `swaySeconds`, .8 s) adds .25, so four or five blows in rhythm fill it where nine paced ones wouldn't; each tick of a sustained beam or flame adds .04 (a full-charge Fission Beam fills about half). Out of sway it bleeds .1 a second.
- **Dampers fail:** full, the tower's dampers fail (`DAMPERS FAILED`, a shake, sparks; the bar flashes red and the tower keeps sparking). It stops swaying and stops halving blows, and the next blow or tick of any size brings it down. It stays failed.
- **The beam already got past the quake-proofing.** A beam tick has always skipped the sway-and-halve rule (it's a quiet tick), so the plan's "a sustained full-plate beam is what gets past that" was already true in damage terms; what resonance adds is that the beam also runs the meter up and then fells the tower outright.
- **The look:** a bar above the roof of any tower with some resonance, amber to red as it fills.
- **Opt-in:** only Shinjuku sets it, so the other Tokyo levels and `tyo-classic` keep the old twist exactly. Card 7 can add it to Act 3 if the towers there need it.
- **Tests:** only Shinjuku opts in; blows in rhythm fail the dampers in four or five and one more small blow fells the tower; out of rhythm a blow adds only the fresh amount and the meter bleeds; a repeated Fission Beam fills it and finishes the tower; a `tyo-classic` tower keeps no meter. A new test hook, `strikeBuilding`, lands a real blow (`hitBuilding` lands a quiet tick).

## Card 4: Act 1

**Status: built.** `TYO1` in `src/config.ts`; the BlockDef fields `floodgates` and `arches`, the BuildingSpec field `electric`, `tyoOdaiba`, `tyoShimbashi`, `tyoAkihabara` and the helper `tyoPlace` in `src/levels.ts`; `openGate`, `tickFloods`, `drawFloods`, `archDown`, `shortOut`, `drawElectric` and the `kidotai` target art in `src/game.ts`; tests in `tests/tyo-act1.test.ts`. Every number is provisional.
- **Odaiba:** he starts swimming in the bay (`spawn` in the water, police boats; three street squads), comes ashore on a sea wall at 2000 and walks inland past the TV station (a plain mid-rise block labelled TV STATION: the first build used the armory key for its size and left it an armory), with the automated transit line on its guideway (the elevated line) from 2700 to 5300. Rain. Three flood gates (`floodgates`, each a building with `deco:'floodgate'`, hp 150): one in the sea wall where he comes ashore, two at the canal mouths further in.
  - **A broken gate** (`FLOOD GATE BREACHED`) lets the bay in: a flood spreads both ways from the gate (520 px/s, out to 640 px), lasts 12 s and drains over the last 3. Every half second it hits each ground troop in it for 9 (×2.5 on heavy units), shoves it away from the gate and stuns it; loose cars float off; fires go out. It never hurts the kaiju. The plan's "breaking what the city built hurts it" is the points and heat on the gate.
- **Shimbashi:** the elevated line runs over the street from 500 for nine spans, with bars and shops built into six of the arches under it (`arches`, each a building with `deco:'arch'`, hp 120: spans 0–2 and 5–7, so there are two runs of three). Night. The riot police hold their bus depot (`art:'kidotai'`: a corrugated shed with three navy-and-white riot buses nosed out).
  - **One broken arch** sags the span over it (down to 45% of its health; `THE SPAN SAGS`). **Two side by side** bring both spans down (`THE LINE COMES DOWN`): any train on them derails, and the spans crush whatever is under them (the freeway's crush).
  - **Troops under the arches:** one police squad starts in the third arch, at the end of the first run. The first build had a squad in every other arch; with three the QA bot (Atomotitan at Stage 1, difficulty 4) died here, so it's one.
- **Akihabara:** two in three of the non-tiny buildings on the main street are electronics stores (`electric:true`), drawn with stacks of lit signs up the facade. The Chuo line crosses on its bridge (the elevated line, 3600–4600). The crystal is at 2400.
  - **A hit store shorts out** (at most once every .7 s, three times, then it goes dark): every troop within 170 px of the blow takes 30, every mechanical unit (vehicles, walkers) is stunned (1.8 s; walkers 3.2 s, interrupting a wind-up), arcs jump to each, and Atomotitan's plates gain .12. That's the plate rhythm the plan wanted taught early, and the walker stun is ready for any later level that sets `electric`.
- **The Act 1 balance risk (card 1's note):** Act 1 stays tier 1 and low-rise. What nearly broke it was the city response, not the arches' troops: the arches are cheap buildings, so destruction climbs fast, the response reaches AIR STRIKE (`RESPONSE`, from block 1 on) while a Stage 1 kaiju is still at the depot, and three bombs of the run finish him. Shimbashi sets `response:2` (it tops out at martial law), which fits the plan's Act 1 as the police anyway. Odaiba also lost two of its five street squads. Several older opt-in tests (the Battery's `spawn`, Paris's `response` cap, the water bands, the terrain list, the elevated-line check) now name the Tokyo levels that opt in. With that the QA bot clears Tokyo (Odaiba, Shimbashi and Akihabara end on 49, 42 and 91 health) on repeated runs; no Stage 1 HP rule was needed. Shimbashi is still the closest call in Act 1, so it's the first level to watch in the playtest.
- **Sydney pin:** the `tyo` pin is re-pinned. The old check (strip the card fields and get the scaffold pin back) became a per-level one: every level not yet rebuilt, with the card fields stripped, is still the scaffold's level exactly. Each later card drops the levels it rebuilds from that list.
- **Tests:** the data (three gates and Odaiba's start in the water; six arches under the line and the depot; the stores, the bridge, the crystal); a broken gate floods the street, washes the troops off and drains away; one arch sags, two drop the line; the depot is the target; a store shorts out (troops zapped, a walker stunned, plates charged), respects its cooldown, and goes dark after three.

## Card 5: Act 2

**Status: built.** `TYO2` in `src/config.ts`; the BlockDef fields `scramble` and `shinkansen`, `tyoShibuya` and `TYO_VIADUCT` in `src/levels.ts`; `tickScramble`, `drawScramble`, `drawLiveFeed`, `tickShinkansen`, `grabBullet`, `swingTrain`, `drawBullets` and the `tocho` target art in `src/game.ts`; tests in `tests/tyo-act2.test.ts`. Every number is provisional.
- **Shibuya, the scramble** (`scramble:{x,w}`, a 360-wide crossing at 3300, nothing standing on it). The lights cycle: 7 s of walk, 9 s of traffic.
  - **Walk:** 16 pedestrians flood the crossing (they panic if he's within 600), and every driving car stops short of it, the queue backing up behind. A ground troop in the crossing (a walker too) wades through the crowd at 30% pace.
  - **Traffic:** the cars go and three more come through. A troop in the crossing with a car in it is stuck in the jam (45% pace).
  - **The look:** zebra stripes and a signal at each kerb (the walking figure green, blinking for the last 2 s). The four facades nearest the crossing carry giant screens (`board`), and within 900 px of the crossing they show him live: his silhouette from his body box on a studio wash, a red LIVE tag. Further off a screen shows the broadcast, as the project's state 1 has every screen do.
  - **Balance:** Shibuya sets `response:1` (it stops at the evacuation). With the crossing open the level has fewer buildings, so martial law came early, stepped the military up to tier 3 (artillery and tanks on top of the walkers) and the QA bot died at Stage 2. With the cap it clears Shibuya on 91 health.
- **Shinjuku, the tocho:** the stronghold target is the twin-towered Metropolitan Government Building (`art:'tocho'`, 200 x 200, generic, no emblem): two towers with chamfered tops on a wide base, a grid of windows, radio masts and a flag. The layout (resonance, card 3) is the scaffold's. The plan's `METROPOLITAN GOVT|twin` landmark is the target itself, so there's no separate landmark.
- **The Shinkansen line, the bullet train** (`shinkansen`, the elevated line from 300 to 9300 as the viaduct; the scaffold's ground, crystal and exits stay). The regular elevated trains are off this line. A bullet train runs every 16 s (the first at 5 s), from alternate ends, at 1100 px/s, 380 px long: white, a blue stripe, nose cones. 2.5 s before each run a chime banner says which end it's coming from.
  - **On the track** (the kaiju standing tall enough to block it, the same test as the elevated trains) it hits for 26 with heavy knockback and comes off the line as a wrecked `SHINKANSEN` train prop. A broken span derails it too.
  - **The grab:** at Stage 2 and up, a grab as the nose comes into reach takes it off the viaduct whole (the grab reaches up to the deck, half his height again above his head). He's holding 380 px of train.
  - **The club:** held, a light or heavy blow swings it like the flagpole (`club`: 150 px of extra reach, 2.4x light damage, heavy knockback, a .8 s cooldown); grab again throws it.
  - **Not done here:** walkers riding flatcars on the freight line beside the viaduct (the project's state 2 walkers still walk in from the edge of the view), and the canals as water bands. Both are cosmetic and can follow.
- **Sydney pin:** re-pinned. Shibuya, Shinjuku and the Shinkansen line came off the scaffold list; the scaffold test's placeholder check skips them too.
- **QA:** with cards 4 and 5 the bot clears Tokyo (Act 1 on 49, 42 and 91; Shibuya 91, Shinjuku 91, the Shinkansen line 100, where the train hit it once for 21).
- **Tests:** the data (the open crossing and its four screens, the tocho, the viaduct the length of the level, nobody else opts in); the walk phase's crowd and the car stopped short, then going on the traffic phase; a soldier in the crowd slowed against one in the open; the chime, the run and the hit; at Stage 2 the grab and a club swing through a row of troops; at Stage 1 no grab, and no regular trains on the viaduct.

