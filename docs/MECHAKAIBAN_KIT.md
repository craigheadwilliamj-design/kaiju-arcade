# MechaKaiban — kit design

Status: **design in progress; nothing built, no art.** He's Tokyo's final boss (`docs/TYO_REWORK.md`) and, for now, a Free Play rival once Tokyo is conquered. He'll be playable eventually: this is the player kit, and his boss kit (`MECHAKAIBAN_BOSS`) is this kit turned on the kaiju, the way every other boss's is. Numbers, when they come, are provisional starting points in `src/config.ts` style; tune them in play.

## Identity (from the designer)

- **The brief:** the military's own kaiju, a war machine built in Kaiban's shape. A gorilla brawler with an arsenal bolted on: he fights with his fists like Kaiban, and carries miniguns, missiles, rocket boots and a chest beam cannon.
- **Play pattern: brawl, gun, lock, fly.** Melee is normal: punches, and a thruster-boosted shoulder check for the Heavy. The guns live on the Ranged button (tap for the miniguns, hold for a missile lock). The missiles are a payload of 4 per block, so they're the thing you save. The boots give him flight on a fuel gauge.
- **Campaign:** Tokyo final boss (`tyo`, the Tokyo Tower arena). Not in `ROSTER`/`KAIJU` yet: a rival-only identity until his player kit is built and he's promoted.

## Moveset (designer calls in bold; the rest is proposed)

| Input | Move | Notes |
|---|---|---|
| Light (combo) | **Hydraulic punches** | **Normal melee (approved): Kaiban's overhead gorilla punching, in steel: two hammer punches and a two-fisted overhead smash to finish.** Heavier and slower than Kaiban's, sparks and pistons on impact. **Small thruster bursts fire on his back and elbows as each punch goes in: cosmetic only**, no change to reach, damage or timing (the burst is in the art, or a flare the game draws at points on the strip). |
| Heavy (hold) | **Thruster Stampede** | A short rocket-boosted shoulder check. **He holds back while the back and boot thrusters build up thrust, then shoulder-checks forward a short range**: well short of Kaiban's Stampede Ultimate (`stampedeReach`). Proposed: super armour while building, more thrust = more damage, knockback and a little more distance (capped short), and buildings in the path take the hit like a barge. Released early it's a stubby shove. |
| Ranged, tap | **Miniguns** | The arm guns fire a burst. Proposed: a stream of rounds along his facing, quick to come out, low damage per round. Shreds troops, cars and aircraft; chips at buildings without bringing them down. Stops at the first building (proposed). |
| Ranged, hold | **Missile lock** | Hold to lock a target, release to fire one missile at it. Proposed: holding sweeps a reticle out ahead of him onto the nearest target in front (unit, vehicle, aircraft or building; W/S tilt the search up or down, as the Fission Beam aims), and a missile only fires once the lock completes; releasing early fires the minigun instead. The missile flies up out of the shoulder pod and homes on the lock. Big hit, splash damage, sets fires; the missile is his building-breaker. |
| Missile payload | **4 per block, rearmed off the military** | He starts every block with 4 missiles. **Destroying certain military hardware reloads one missile**, never above 4. No new animation: the wreck throws a small crystal-magenta spark that flies to his pod, a pod pip lights, and the action text reads `REARMED`. Shown as 4 pips on the pod (drawn on the sprite, like Atomotitan's plates) and in the HUD. With the pod empty, holding Ranged just fires the miniguns. |
| Jump | **Jump** | A normal jump. |
| Jump, hold | **Rocket boots** | Holding Jump fires the boots and he flies, burning a fuel gauge. Proposed: thrust up while held, A/D steer, he falls when released or empty, and fuel refills while he stands on anything. **In flight he has Ranged only** (tap for the miniguns, hold for a missile lock); Light, Heavy and grab do nothing until he lands. The gauge is a HUD bar. A plain jump (tapped, no boots) keeps the dive. |
| Ultimate | **Chest beam cannon** | The chest plates open and the reactor fires a massive Fission Beam straight across the screen. Proposed: planted (or hovering, if fired in the air), a short charge with the reactor glowing, then the beam runs the full width of the view along his facing and, unlike the Fission Beam, doesn't stop at buildings: it cuts through everything in its line. Crystal magenta, the same energy as Atomotitan's beam. |
| Crouch + light (pound) | **Boots-down slam** (approved) | He jumps a little way on the boots and drops onto both fists. |
| Dive | **Rocket dive** (approved) | The boots fire downward: he drives fists-first into the street. |
| Grab / carry / throw | **Hands** (approved) | Kaiban-style: two-handed grab, overhead carry, throw. |
| Climb | **Climbs** (approved) | The normal climb: grab, W up / S down, hang, jump off, mantle, the wall punch. The boots are a second way up, not a replacement. |

## Open questions

1. **The minigun.** Hitscan stream or visible tracer rounds? Stops at the first building or chews through thin cover? Does it overheat if held (tapping repeatedly), or is it free?
2. **The lock.** What can it lock (the nearest target in front, or a chosen one)? Does releasing before the lock finishes fire the minigun, fire the missile unguided, or cancel? Can he lock more than one target and fire them together, or always one missile per hold?
3. **The payload (settled).** 4 per block; destroying the hardware on the rearm list reloads one (see "Rearming" below). Open: which units are on the list.
4. **The boots.** How long does a full tank last? (In the air: Ranged only, settled.) Does the fuel refill on the ground on its own, or from something?
5. **The cannon.** Does it really cut through every building across the screen, or stop at the first one? Planted only, or can he fire it from the air?
6. **The other slots (settled).** Pound, dive and grab as proposed; he climbs normally.
7. **Stages.** Three forms like everyone else (with the boots, missiles or cannon coming online by stage?), or one machine that upgrades?
8. **Water.** He's steel: does he sink and walk the bottom like Sargathoth, swim, or fly over it?
9. **Ratings, colour and ending title.** Damage / Speed / Resistance / Range, his accent colour (gunmetal with crystal magenta from the reactor?), and his ending title.
10. **Art.** A designer render first, keyed with `tools/key_render.py`, then strips in PixelLab with preview GIFs and approval before anything is registered, as for every kaiju. For the Tokyo boss, one boss-sized form is enough to start.

## Rearming (settled; numbers and list provisional)

- **The rule:** when MechaKaiban destroys a military unit whose type is on the rearm list, he gets one missile back, up to the payload of 4. Any kill counts: a punch, the miniguns, a missile, a throw, the Ultimate, and grabbing it (a grab destroys the unit).
- **Proposed list** (config `MECHA.rearm`): `tank`, `artillery`, `emplacement`, `helicopter`, `gunboat`, `destroyer`, and Tokyo's `walker`: the units that carry shells or rockets. Not police, patrol cars, soldiers, APCs, jets or bombers (jets and bombers are hard to reach, and leaving them off keeps the missiles scarce). Tune it in play.
- **How it hooks in:** `hitUnit` in `src/military.ts` already pushes a `unitHit` event with the unit's `type`, `killed` and `source`. Handle it in `src/game.ts`: if the player is MechaKaiban, `killed` is true, `source` is `'player'` and `type` is on `MECHA.rearm`, add a missile (capped at 4) and fire the spark and `REARMED`. A grab goes through `captureUnit`, which sets `hp=0` without a `unitHit`, so the grab path in `tryGrab` makes the same check. Kills by the military's own fire or a boss don't count.
- **Why it plays well:** the missiles come from the army's heavy guns, which is where it's dangerous to stand. Early Act 1 levels have no heavy hardware, so the first missiles you spend are gone for good.
- **Tests:** a kill on the list reloads one; a kill off the list doesn't; the payload never passes 4; a grabbed tank reloads; a unit killed by other fire doesn't; no other kaiju has a payload.

## As the Tokyo boss

The boss kit is this kit turned on the kaiju (`docs/TYO_REWORK.md` level 9):

- **Up close:** the punch combo and the Thruster Stampede: he sets his feet, the thrusters roar up (the telegraph), and he shoulder-checks a short way forward. Getting out of that short lane, or hitting him while he builds thrust, is the answer.
- **Mid range:** minigun bursts that chew through the kaiju's cover over time.
- **Missile locks:** a visible reticle settles on the kaiju (the telegraph), then the missile comes. The boss has the same 4-missile payload, reloaded at each break. Atomotitan's Fission Beam can shoot a missile down.
- **Rocket boots:** he takes off to reposition and fire from the air, the way Myrmex holds a post, until his fuel runs out and he has to land. Landed with an empty tank is the opening.
- **The chest cannon:** fired at each break. See the break condition in `docs/TYO_REWORK.md` level 9.
