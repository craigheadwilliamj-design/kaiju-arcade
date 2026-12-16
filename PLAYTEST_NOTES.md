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
- **Notes:** This could be a spawn-point problem, a train path that doesn't line up with the rendered rails, or rails that never got placed or got destroyed while the path stayed active. Worth checking whether it happens before any destruction or only after track gets wrecked.
- **Severity:** Annoying (very visible)
