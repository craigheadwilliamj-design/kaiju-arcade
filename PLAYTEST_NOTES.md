# Playtest Notes

Running log of bugs and balance issues from playtesting. Nothing here has been worked on yet.

---

### 1. Kaiban Stage 1: back legs dangle while climbing
- **Type:** Bug (animation)
- **Where:** Kaiban, Stage 1, climbing buildings
- **What happened:** While climbing, the back legs hang loose off the side of the building and look awkward.
- **Severity:** Minor (visual polish)

### 2. Collapsing roof pushes the kaiju out of the building footprint
- **Type:** Design conflict (hitbox / physics)
- **Where:** Smashing into very large buildings
- **What happened:** When the roof comes down on top of the kaiju, the collapse pushes the kaiju out of the building's footprint, which disrupts gameplay.
- **Notes:** Not really a bug. The collapse physics and the kaiju's position inside the building are working against each other. We need to decide which one wins: falling debris ignores or passes through the kaiju, it damages the kaiju without pushing it, or the push stays but is limited.
- **Severity:** Annoying

### 3. New Year's Eve ball deletes whole buildings
- **Type:** Bug (destruction)
- **Where:** One Times Square, after tearing the ball off
- **What happened:** As the ball rolls, it removes entire buildings outright instead of damaging only the chunks it touches. Half the skyline just vanishes.
- **Expected:** Damage only to the chunks the ball actually hits.
- **Severity:** Annoying (breaks the feel of the set piece)

### 4. Kaiban Ult (Stampede) deletes whole skyscrapers
- **Type:** Bug (destruction)
- **Where:** Kaiban's Ult, Stampede
- **What happened:** Running through a skyscraper makes the whole building vanish instead of tearing through the chunks in his path.
- **Expected:** Devastating damage to the chunks along his path, not deletion of the whole building.
- **Notes:** Probably the same root cause as #3. Both look like a large, fast or "unstoppable" collider that takes a whole-building destroy path instead of per-chunk damage. Worth investigating the two together.
- **Severity:** Annoying

### 5. Tlezcatl flame jet feels like a laser
- **Type:** Balance / feel
- **Where:** Tlezcatl, flame jet
- **What happened:** It does a lot of damage and reads as a laser beam, not a flamethrower.
- **Ideas to explore:** Lower damage per tick, a wider cone or spread, damage falloff over distance, lingering fire or burn damage over time, and VFX that looks more like flame.
- **Severity:** To explore

### 6. Tokyo trains are a mess
- **Type:** Bug (world / traffic)
- **Where:** Tokyo map, trains
- **What happened:** Trains appear out of thin air, then move through open space on rails that aren't there.
- **Expected:** Trains spawn off-screen or out of tunnels or stations, and follow visible track.
- **Repro:** Happens from the start of the map, before any track is damaged.
- **Notes:** Destruction isn't the cause. Most likely the train path or spawn data doesn't line up with the rendered rails, or the rail meshes are missing or offset from the path the trains follow.
- **Severity:** Annoying (very visible)

### 7. Fission Beam is underpowered
- **Type:** Balance
- **Where:** Atomotitan, Fission Beam (confirmed in `docs/ATOMOTITAN_KIT.md`)
- **What happened:** Even at full charge, it can't cut through one large building.
- **Expected:** A fully charged beam should be able to slice through at least one large building.
- **Notes:** The kit doc says the beam "stops at the first building", and the chunked-buildings doc says the beam should "take the top off" a tower. Check whether the damage is too low or whether the beam stops on the first chunk it hits and never cuts deeper. This is the opposite problem from #5. Tlezcatl's flame jet is the beam-like attack that's overtuned. Worth balancing the two side by side so the beam attacks feel distinct and the charge-up pays off.
- **Severity:** Annoying (the attack doesn't do its job)

### 8. Kaiban boss is invisible in the San Francisco campaign fight
- **Type:** Bug (rendering / art)
- **Where:** Campaign, San Francisco boss fight at the Golden Gate Bridge. You play Mogurodon and Kaiban is the boss.
- **What happened:** Kaiban's sprite doesn't render. The boss is in the fight, but his artwork is missing.
- **Notes:** Kaiban's art works when you play as him, so the problem is specific to him as a boss or NPC. Likely causes: the boss loads a sprite or animation set that doesn't exist or isn't loaded, the boss isn't using his player art, or a layer or draw-order problem at the bridge.
- **Lead:** In `src/rival.ts`, the Golden Gate finale has fog states (`dormant`, `hidden`, and `alpha` for how visible he is). If he never fades back in, or his `alpha` stays at 0, he'd be invisible while still in the fight. Check this first.
- **Severity:** Blocker for that fight (you can't see the boss)

### 9. Boss AI needs a full rework
- **Type:** Design / AI (larger project, not a single bug)
- **Where:** Every boss fight
- **What happened:** Bosses mostly stand still, cycle through a few scripted attacks, and die. They don't move around or react to the player.
- **Wanted:** A real fight AI that moves around, uses space, and reacts to what the player does (dodging, keeping distance, punishing, backing off).
- **Idea:** Adapt the QA bots. `tests/qa-playthrough.ts` already drives a kaiju through the real game loop: it moves, picks targets, and decides when to use Ultimate and charge attacks. Its decision logic could become the base for boss behavior, so bosses "play" like a player instead of looping a pattern.
- **Current state:** Boss logic lives in `src/rival.ts`. Its header says it is an "M4 conventional-HP rival: shared temporary moveset", with each boss's moves layered on top (KAIBAN_BOSS, TLEZCATL_BOSS, and so on). So the base was always meant to be temporary.
- **Severity:** Big. Affects every campaign city's finale.
