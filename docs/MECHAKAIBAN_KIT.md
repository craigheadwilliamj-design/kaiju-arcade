# MechaKaiban — kit design

Status: **design in progress; nothing built, no art.** He's Tokyo's final boss (`docs/TYO_REWORK.md`) and, for now, a Free Play rival once Tokyo is conquered. He'll be playable eventually: this is the player kit, and his boss kit (`MECHAKAIBAN_BOSS`) is this kit turned on the kaiju, the way every other boss's is. Numbers, when they come, are provisional starting points in `src/config.ts` style; tune them in play.

## Identity (from the designer)

- **The brief:** the military's own kaiju, a war machine built in Kaiban's shape. A gorilla brawler with an arsenal bolted on: he fights with his fists like Kaiban, and carries miniguns, missiles, rocket boots and a chest beam cannon.
- **Ending title:** *Artificial Apex*.
- **Colour:** gunmetal blue `#8ea4b8` (roster accent), with crystal magenta from the reactor and the cannon.
- **Play pattern: brawl, gun, lock, fly.** Melee is normal: punches, and a thruster-boosted shoulder check for the Heavy. The guns live on the Ranged button (tap for the miniguns, hold for a missile lock). The missiles are a payload of 4 per block, so they're the thing you save. The boots give him flight on a fuel gauge.
- **Campaign:** Tokyo final boss (`tyo`, the Tokyo Tower arena). Not in `ROSTER`/`KAIJU` yet: a rival-only identity until his player kit is built and he's promoted.

## Moveset (designer calls in bold; the rest is proposed)

| Input | Move | Notes |
|---|---|---|
| Light (combo) | **Hydraulic punches** | **Normal melee (approved): Kaiban's overhead gorilla punching, in steel: two hammer punches and a two-fisted overhead smash to finish.** Heavier and slower than Kaiban's, sparks and pistons on impact. **Small thruster bursts fire on his back and elbows as each punch goes in: cosmetic only**, no change to reach, damage or timing (the burst is in the art, or a flare the game draws at points on the strip). |
| Heavy (hold) | **Thruster Stampede** | A short rocket-boosted shoulder check. **He holds back while the back and boot thrusters build up thrust, then shoulder-checks forward a short range**: well short of Kaiban's Stampede Ultimate (`stampedeReach`). Proposed: super armour while building, more thrust = more damage, knockback and a little more distance (capped short), and buildings in the path take the hit like a barge. Released early it's a stubby shove. |
| Ranged, tap | **Miniguns** | The arm guns fire a burst of **visible tracer rounds** along his facing. Proposed: quick to come out, low damage per round; shreds troops, cars and aircraft; chips at buildings without bringing them down; stops at the first building. A tap is a press shorter than `MECHA.tapTime` (proposed .18 s). |
| Ranged, hold | **Missile lock** | **Hold Ranged to lock, release to fire one missile. While held, A/D cycle the reticle through targets instead of moving him. Only enemies can be targeted** (military units of every kind: troops, vehicles, aircraft, boats, and the rival in a boss fight); buildings and props can't. **The missile is an explosion with area damage**, so whatever stands near the target (buildings included) is hit too. Proposed: the reticle starts on the nearest enemy in front of him; A steps it to the next enemy to the left on screen, D to the next to the right (he turns to face it); the lock fills over `MECHA.lockTime` while it sits on one target and restarts when it moves. **If the lock completes, the missile homes; released before it completes, it fires unguided in the general direction he's facing** and explodes on whatever it meets. Either way it spends a missile. With no enemy on screen there's no reticle, and a release fires unguided. |
| Missile payload | **4 per block, rearmed off the military** | He starts every block with 4 missiles. **Destroying certain military hardware reloads one missile**, never above 4. No new animation: the wreck throws a small crystal-magenta spark that flies to his pod, a pod pip lights, and the action text reads `REARMED`. Shown as 4 pips on the pod (drawn on the sprite, like Atomotitan's plates) and in the HUD. With the pod empty, holding Ranged just fires the miniguns. |
| Jump | **Jump** | A normal jump. |
| Jump, hold | **Rocket boots** | Holding Jump fires the boots and he flies, burning a fuel gauge. **A full tank is short: about 6 seconds of thrust** (`MECHA.fuel`, to playtest). Proposed: thrust up while held, A/D steer, he falls when released or empty, and **fuel recharges whenever he isn't flying** (on the ground, climbing, swimming, or falling with the boots off). **In flight he has Ranged only** (tap for the miniguns, hold for a missile lock); Light, Heavy and grab do nothing until he lands. The gauge is a HUD bar. A plain jump (tapped, no boots) keeps the dive. |
| Ultimate | **Chest beam cannon** | The chest plates open and the reactor fires a massive Fission Beam straight across the screen. **It cuts through every building in its line** (unlike the Fission Beam, which stops at the first), and **he can fire it standing or in the air** (hovering on the boots; proposed: the boots hold him in place for the Ultimate without burning fuel). A short charge with the reactor glowing, then the beam runs the full width of the view along his facing. Crystal magenta, the same energy as Atomotitan's beam. |
| Crouch + light (pound) | **Boots-down slam** (approved) | He jumps a little way on the boots and drops onto both fists. |
| Dive | **Rocket dive** (approved) | The boots fire downward: he drives fists-first into the street. |
| Grab / carry / throw | **Hands** (approved) | Kaiban-style: two-handed grab, overhead carry, throw. |
| Climb | **Climbs** (approved) | The normal climb: grab, W up / S down, hang, jump off, mantle, the wall punch. The boots are a second way up, not a replacement. |

## Open questions

1. **The minigun (settled).** Visible tracer rounds. Proposed: it stops at the first building and chips at it, no overheat. Tune in play.
2. **The lock (settled).** Hold to lock, A/D cycle through on-screen enemies, release to fire; enemies only; area damage. A completed lock homes, an early release fires unguided. Open details: walking while holding (proposed: he stands still, since A/D are busy; in the air he hovers in place and drifts), and the lock time.
3. **The payload (settled).** 4 per block; destroying the hardware on the rearm list reloads one (see "Rearming" below). Open: which units are on the list.
4. **The boots (settled in part).** About 6 seconds of fuel, to playtest. In the air: Ranged only. Fuel recharges whenever he isn't flying (settled).
5. **The cannon (settled).** Cuts through every building across the screen, and fires standing or in the air.
6. **The other slots (settled).** Pound, dive and grab as proposed; he climbs normally.
7. **Stages (settled).** Three stages that work exactly like everyone else's (size, stats, `stage`, crystals, caps, the Act growth curve), presented as **Mark I, Mark II and Mark III** upgrades rather than evolutions. See "Marks" below.
8. **Water (settled).** He swims (`water:'swim'`), propelling himself through the water on his thrusters. See "Water" below.
9. **Ratings, colour and ending title.** Ending title: ***Artificial Apex*** (settled). Ratings from the designer's read, "slow, good ranged damage, tough": proposed **Damage 3 / Speed 2 / Resistance 4 / Range 5** (total 14, like Belial, Myrmex and Sargathoth; Resistance 5 if "tough" should match Kaiban and Sargathoth). Colour: his accent on the roster card, the selection screen and HUD (each kaiju has one: Atomotitan's is `#f291ca`); gunmetal blue `#8ea4b8` (settled).
10. **Art.** A designer render first, keyed with `tools/key_render.py`, then strips in PixelLab with preview GIFs and approval before anything is registered, as for every kaiju. For the Tokyo boss, one boss-sized form is enough to start.

## Marks (settled)

- **Three stages, shown as upgrades.** Mechanically they're the same three stages every kaiju has: the same scale, stats, crystal growth, caps and soft floors. Only the presentation changes: he's refitted, not mutated.
- **Labels.** Where the game says stage, he says Mark: the HUD's `STAGE 0n` reads `MARK I` / `MARK II` / `MARK III`, and the stage-up action text (`EVOLUTION · STAGE n` in `src/game.ts`, where a crystal lifts the stage) reads `UPGRADE · MARK II`. Route every stage label through one helper (`stageLabel(kaiju, stage)` in `src/presentation.ts`) so nothing prints a bare stage number for him.
- **The stage-up effect.** Proposed: the usual crystal burst, plus sparks and a flash of welding light, so it reads as a refit. Draw-only.
- **Art.** Each Mark is its own form (`stages[n]`, like every kaiju), drawn as the same machine upgraded: more armour plate, bigger guns and pods, a larger reactor. Mark I could be visibly a prototype (exposed frame, fewer plates).

## Water (settled)

- **He swims.** Roster `water:'swim'` with the other swimmers (`SWIM.speeds` gets an entry; proposed on the fast side, near Atomotitan's .62, since he's driven by thrusters).
- **Barely an animation.** Proposed: the swim stand-in every swimmer already uses (the idle or walk strip sunk to the shoulders with a bob), plus a thruster wake drawn by the game behind him: a churn of white water and bubbles. No new strip needed.
- **The boots and water.** Open: can he fly up out of the water on the boots (a lift-off instead of a breach), and does fuel refill while he's swimming?

## Rearming (settled; numbers and list provisional)

- **The rule:** when MechaKaiban destroys a military unit whose type is on the rearm list, he gets one missile back, up to the payload of 4. Any kill counts: a punch, the miniguns, a missile, a throw, the Ultimate, and grabbing it (a grab destroys the unit).
- **Open: missile kills.** Now that the lock targets enemies only, a locked missile on a tank, artillery piece or helicopter gives the missile straight back, so against heavy hardware the missiles could be endless. Proposed fix: kills by his own missiles don't rearm (he has to punch, gun, throw or grab the hardware), which keeps rearming up close.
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
