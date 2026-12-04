# Sargathoth Stage 2 — animation work cards

Status: **base, idle and walk done** (`tools/sargathoth_s2_anim.py`, registered as `SARGATHOTH_S2` = `stages[2]` with `borrow`); **card 1
done** (attack base `tools/sargathoth-s2-left.png` / `SG2_LEFT`, Frond Lash from `tools/sargathoth_s2_light.py`); **card 2 done** (Undertow from
`tools/sargathoth_s2_heavy.py`); **card 3 done** (run, jump and crouch from `tools/sargathoth_s2_moves.py`); **card 4 done** (climb from `tools/sargathoth_s2_climb.py`); **card 5 done** (grab, carry, carry-walk and throw from `tools/sargathoth_s2_grab.py`); **card 6 done** (Kelp Line and Bladder Bomb from `tools/sargathoth_s2_line.py` and `_bladder.py`); **card 7 done** (Anchor Drop from `tools/sargathoth_s2_dive.py`); **card 8 done** (Verdant Eruption from `tools/sargathoth_s2_ult.py`); **card 9 done** (Stage 2 body box
`SARG.bodyStage[2]`, per-stage Undertow and grab reach, climb anchors). **Stage 2 is complete:** every move plays Stage 2 art; `borrow` is only
the safety net. These cards drew it. **Later reworked with Stage 3's techniques:** idle, walk and run from
`tools/sargathoth_s2_rig.py` (floppy arms, sloshing mound; walk and run redrawn by PixelLab), and the jump, crouch and climb as PixelLab's own
sloppy motion (`tools/sargathoth_s2_slop.py`, `_crouch.py`, `_climb.py`); `tools/sargathoth_s2_moves.py` is gone. See `docs/SARGATHOTH_KIT.md`. Each card stands alone: start a session with the card's text. Read this
whole file, `docs/SARGATHOTH_KIT.md` ("Stage 2 body and art" and the move you're drawing) and the matching `tools/sargathoth_s1_*.py`
header first.

**Order.**
- **Card 1 goes first:** it makes the shifted attack base (`SG2_LEFT`) that cards 2, 5, 6 and 7 animate from.
- **Cards 3, 4 and 8** don't need card 1 (they use the native base, `SG2_NATIVE`) and can start straight away.
- After card 1, cards 2 and 5–8 can run in parallel. They all edit the same `SARGATHOTH_S2` entry in `src/presentation.ts`, so expect
  small merge conflicts there; merge, don't overwrite.
- **Card 9 goes last.**

| Card | Strips | Method | Base |
|---|---|---|---|
| 1 | `light1`, `light2`, `light3` (+ the attack base) | PixelLab | `SG2_LEFT` (made here) |
| 2 | `heavy-rear`, `heavy-hold`, `heavy-slam` | PixelLab | `SG2_LEFT` |
| 3 | `run`, `jump-rise`, `jump-air`, `jump-land`, `crouch-down`, `crouch`, `crouch-up` | procedural warp | `SG2_NATIVE` |
| 4 | `climb-grab`, `climb`, `climb-punch`, `climb-mantle` | procedural (rotated walk), PixelLab if the warp won't sell it | `SG2_NATIVE` |
| 5 | `grab`, `throw`, `carry`, `carry-walk` | PixelLab + hold points | `SG2_LEFT` |
| 6 | `line-start`, `line-hold`, `line-reel`, `bladder-throw` | PixelLab | `SG2_LEFT` |
| 7 | `dive`, `slam-land` | PixelLab | `SG2_LEFT` |
| 8 | `ult-charge`, `ult-roar`, `ult-pound`, `ult-settle` | PixelLab | `SG2_NATIVE` (already centred) |
| 9 | Stage 2 body box, reach and wrap-up | code + tests | — |

## Shared notes (every card)

- **Who he is at Stage 2:** a slumped kelp giant risen out of the Stage 1 heap. The mound is still his base (**no legs**: he slides on it).
  He has a hunched trunk crusted with fishing net, buoys, orange chain and broken spars, a head of frond hair with lime eyes and a gaping maw,
  and two long clawed frond arms: the near arm reaches forward (frame right), the far arm hangs behind with chain wrapped round it. Faces right.
  Where Stage 1 did everything with tentacles out of the crown, Stage 2 uses **his arms and claws**.
- **The base:** `public/assets/sargathoth-s2.png`, a 143x129 sprite at x=56 in a 256x192 frame, feet on row 191, 64 colours.
  `SG2_NATIVE={scale:143/256,anchor:56+128*143/256}`. It's centred (sprite centre 127.5), so the Ultimate can use it as is.
- **The attack base (card 1 makes it):** the same sprite shifted to x=8 (`SG2_LEFT={scale:143/256,anchor:8+128*143/256}`), which leaves
  105px in front of the near claw for swipes, lines and throws. Commit it as `tools/sargathoth-s2-left.png` so later cards can load it
  directly. (Stage 1 deleted its left base and later scripts had to `git show` it back; don't repeat that.) No halving: the S2 sprite is
  already under PixelLab's 256px cap.
- **PixelLab:** `tools/pixellab_animate.py` (PixMiniMax). In a cloud session the proxy injects the key for `api.pixellab.ai`, so
  `PIXELLAB_TOKEN` can be any placeholder. Keep the exact commands, prompts and seeds in the new script's header, as the S1 scripts do, so a
  clip can be regenerated. Suggested subject:
  `SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"`
  and pose `"facing right, slumped forward, standing on its heaped base"`. If PixelLab redraws him at a different size or offset (it did on
  S1: `SG1_PL`), measure and add a preset (`SG2_PL`) rather than letting the body pop between strips.
- **Assembly scripts:** one per card, `tools/sargathoth_s2_<move>.py`, `python3 -I`, writing `public/assets/sargathoth-s2-<strip>.png`.
  Mirror the S1 script for the same move (frame picking, edge asserts, erasing in-game-drawn props).
- **Timing is gameplay: keep it identical to Stage 1.** Combat reads `animDuration` / `animImpact`, so frame counts, fps, `once` and
  `impact` must match the S1 entries in `src/presentation.ts` unless the card says otherwise. In particular: `heavySlam` impact 3,
  `climbPunch` impact 4, `bladderThrow` impact 4, `ultRoar` impact 4, and `ultCharge` 12 frames at 16 fps (= `SARG.vErupCharge`).
- **Prop and hold points:** `hold`, `mouth` and per-frame `anchor` are in that strip's own frame pixels. Re-measure them for S2; don't
  copy the S1 numbers.
- **Palette:** snap PixelLab output back onto the base's 64 colours (`tools/snap_palette.py`) and clean specks (`tools/remove_specks.py`)
  so S2 strips don't drift in colour from the idle.
- **Register** each strip in `SARGATHOTH_S2` (keep `borrow:true` until card 9) with a one-line comment naming its script, as the S1 entry
  does. Update the "Stage 2 body and art" section of `docs/SARGATHOTH_KIT.md` (move the strip from "Still to draw" to "Done") and this
  file's status line.
- **Tests:** add a test per card to the matching `tests/sargathoth-*.test.ts` that asserts the Stage 2 durations and impact frames equal
  Stage 1's (`animDuration('Sargathoth', anim, 2)` vs `(…, 1)`) and that the strip comes from the S2 form. Run `npm test`; all green.
  Commit the `qa/stress.json` timing refresh separately.
- **Preview:** send the user a 3x GIF of each new strip at game speed on a neutral background before committing.

## Card 1 — attack base + Frond Lash (light combo)

- **Attack base:** write `tools/sargathoth-s2-left.png` (the S2 base shifted to x=8, otherwise identical) and add `SG2_LEFT`.
- **Strips** (8 frames each, 24 / 21 / 20 fps, once, as S1):
  1. `light1` — near-claw swipe: the forward arm rakes across low.
  2. `light2` — far-arm backhand: the hanging chain-wrapped arm swings round in front (wind-up behind the trunk), ×1.2 reach.
  3. `light3` — kelp-blade whip: the near arm lashes out long, fronds and net trailing, ×1.6 reach, ending in a pulling-in curl (it wraps
     and pulls small units in).
- **Done when:** registered with `SG2_LEFT` (or a measured `SG2_PL`), the claw tip on the reach frame lines up with Stage 1's `lashReach`
  boxes ([1.6, 1.75, 1.7] of the normal reach; note any mismatch for card 9, don't retune here), tests green.
- **Done.** PixelLab kept the base's size and placement, so `SG2_LEFT` it is (no `SG2_PL`). Reach: the claw tips land about 113 / 108 / 147
  world units ahead of his centre (shared body), so Stage 2 got its own `SARG.lashReachStage[2]` = [1.3, 1.23, 1.75] (Stage 1's boxes
  overreached the rake and backhand by 23 and 39). light2's wind-up clips the left frame edge for three frames.

## Card 2 — Undertow (heavy)

- **Strips:** `heavy-rear` (5 @ 20, once), `heavy-hold` (4 @ 10, loop), `heavy-slam` (9 @ 18, once, impact 3).
- **Pose:** both arms swell as fronds bunch up on them; rear raises them overhead, hold trembles at the top (super armour tell), slam
  brings them down on the street in front, throwing up a breaking wave of kelp and spray on the impact frame.
- **Done when:** the crash lands on frame 3 at about `SARG.undertowReach` (1.5x) in front; the procedural surge and snares still spawn from
  it (they're drawn in game). Tests green.
- **Done.** PixelLab kept the base's size and placement, so `SG2_LEFT`. The slam is seed 1's crash with a hold frame spliced in as the beat
  before the drop, so the big wave lands on frame 3; the spray keeps four water colours alongside the base palette. Reach, for card 9:
  1.5x puts the box end at frame x 268, past the 256px frame; the wave reaches x 235 on the impact frame (about 131 world units ahead of his
  centre, 1.22x) and 247 at its widest (1.32x), so the Stage 2 box overreaches the drawn crash by about 27 world units.

## Card 3 — run, jump, crouch

- **Method:** procedural warps of `public/assets/sargathoth-s2.png`, extending the approach in `tools/sargathoth_s2_anim.py` (reuse its
  `render`, `hn`, arm-band masks). One script, `tools/sargathoth_s2_moves.py`, or one per strip family like S1. Mirror
  `tools/sargathoth_s1_run.py`, `_jump.py` and `_crouch.py`.
- **Strips:** `run` (8 @ 16): a lumbering surge, the mound's pedal wave faster and bigger, trunk pitched forward, arms pumping. `jump-rise`
  (6 @ 24, once): bunches down then stretches tall on his gas bladders. `jump-air` (4 @ 10): hair and arms trail up, slight float.
  `jump-land` (5 @ 20, once): slaps down and spreads. `crouch-down` (5 @ 22, once) / `crouch` (4 @ 6) / `crouch-up` (5 @ 22, once): sinks
  into his base to about 0.6 of his height, arms drawn in. The crouch doubles as Holdfast, so it should read as anchored.
- **Done when:** registered with `SG2_NATIVE`, tests green.
- **Done.** One script, `tools/sargathoth_s2_moves.py`, writes all seven strips on `SG2_NATIVE` with Stage 1's frame counts, fps and `once`
  (tested in `tests/sargathoth-run.test.ts`, `-jump` and `-crouch`). The arm bands are evaluated in source space so they stay on the
  claws through the squash. The jump peaks at about 1.4x his height (183 px, inside the 192 frame); the crouch loop sits at 0.58-0.61 of
  it with the mound spread about 18% at the street and the claws drawn in. No hop in the run: he stays on the street.

## Card 4 — climb

- **Strips** (256x256 frames, like S1): `climb-grab` (5 @ 20, once), `climb` (8 @ 10), `climb-punch` (8 @ 24, once, impact 4),
  `climb-mantle` (9 @ 20, once).
- **Method:** start from `tools/sargathoth_s1_climb.py` (the walk turned a quarter, belly to the wall). Stage 2 has arms, so the claws
  should reach up and haul. If a rotated warp can't sell that, use PixelLab on the rotated base. Climb-punch is a claw rake into the wall.
- **Mind the body box:** S1 lines the belly edge up on the hitbox line at frame x=175 with a 44x100 clinging box. Stage 2 uses the shared
  climbing body until card 9, so line the belly up with that and note what you used.
- **Done when:** registered, he grabs, climbs, punches and mantles at Stage 2 in game without sliding off the wall line. Tests green.
- **Done.** Procedural, no PixelLab: `tools/sargathoth_s2_climb.py` warps the base with each arm on its own band, then turns it a quarter
  (Stage 1 turned the walk). Turned, the near claw points up the wall: it reaches up off the wall and hauls down against it while the
  chain arm shoves down in counter-phase; punch rakes it in and down the wall (impact 4); mantle hooks it over the roof edge. Timing is Stage
  1's (tested in `tests/sargathoth-climb.test.ts`, with an in-game Stage 2 grab, climb, punch and mantle that keeps the body edge on the wall).
  Body box used: the shared one (48 x 69 x 1.4), the mound's underside on its right edge at frame x 156 (24 world units ahead of his
  centre), bottom-aligned. For card 9: the drawn body runs 81-88 units back from his centre and stands 109-120 tall, so a box covering
  all of it would be about 110 x 115 (before the stage scale).

## Card 5 — grab, carry, throw

- **Strips:** `grab` (13 @ 22, once, with a `hold` per frame), `carry` and `carry-walk` (reuse the S2 idle and walk with per-frame `hold`
  points, as S1 does), `throw` (8 @ 18, once; it starts mid-throw because the prop leaves on the key press).
- **Pose:** the near claw reaches down, closes round the prop and hoists it up onto his shoulder/crown (pick one and keep it for carry);
  the throw is an overhand hurl with that arm.
- **Done when:** the hold points track the claw (measure them; print them from the script like `tools/sargathoth_s1_grab.py`), the
  grab-and-throw test in `tests/sargathoth-grab.test.ts` passes at Stage 2 too. Check grab reach against the art (`SARG.grabReach` is 2) and
  note any mismatch for card 9.
- **Done.** He carries it **in his hand**: the near claw holds the prop up over his head (the crown was tried first and dropped: a
  prop balanced on the hair with no hand on it read oddly). Grab, carry, carry-walk and throw all meet in one held pose (the throw's
  first frame), so nothing pops between them. Grab is a 12-frame PixelLab clip ending on that pose (its last frame swapped for the exact
  pose); carry is a PixelLab breathing loop on it; carry-walk is the S2 walk warp run on it, since PixelLab's walks slid the body across
  the frame; throw drops PixelLab's input frame and appends the base, as S1. All four on `SG2_LEFT` (PixelLab kept the base's size and
  placement, so no `SG2_PL`). Hold points as printed by the script: the street at frame x 155, the claw as it lifts, then the raised
  fist's top + 12. Timing is Stage 1's (tested in `tests/sargathoth-grab.test.ts`, with the in-game grab-and-throw run at Stage 2 too).
  Reach, for card 9: the Stage 2 grab box ends 116 world units ahead of his centre (24 + 46 x 2, before the stage scale), but the claw
  closes on the prop about 63 ahead (frame x 137-170) and its farthest tip is about 84, so the box overreaches by 32-53; a
  Stage 2 `grabReach` of about 0.9-1.3 would match the art.

## Card 6 — Kelp Line + Bladder Bomb

- **Kelp Line:** `line-start` (6 @ 24, once), `line-hold` (4 @ 10, loop), `line-reel` (8 @ 24, once). The near arm flings a long kelp rope
  out low along the street, holds it taut and quivering, then yanks it back hand over claw. The far end of the strand is drawn in game
  (`drawLine`), so the strips may run to the right edge; keep the base and the top clear (see `tools/sargathoth_s1_line.py`'s edge asserts).
  Check where `drawLine` starts the strand and move that origin to the claw for Stage 2 if it's keyed to S1's art.
- **Bladder Bomb:** `bladder-throw` (8 @ 18, once, impact 4, with `mouth` = the bladder's centre on the impact frame). A gas bladder swells
  off his shoulder, the claw plucks it and lobs it on frame 4; erase the bladder from the impact frame on (the game draws the lobbed one).
- **Done when:** both registered, `tests/sargathoth-line.test.ts` and `tests/sargathoth-bladder.test.ts` pass at Stage 2. Tests green.
- **Done.** PixelLab kept the base's size and placement, so `SG2_LEFT`. Kelp Line: the claw flings the rope out low to the frame edge, strains
  holding it, hauls it back hand over claw; Stage 1 timing. `drawLine`'s origin was keyed to the body box (0.45 x its width: the S1 mound
  front, inside the trunk on the shared S2 body), so Stage 2 now starts the strand under the claw, `SARG.lineClawStage[2]` = 79 world units
  ahead of centre (x scale), and slopes it from claw height to the street over the first 68 (x scale) under the art's own rope
  (`SARG.lineDropStage`); the probe still runs along the street from there, so Stage 2's reach starts about 80 units further out than the
  old origin. Bladder Bomb: the bladder swells off his shoulder, the claw plucks it and lobs it on frame 4 (PixelLab lobbed on its frame
  5, so the strip is clip 1-7 plus the base as the settle); bladder and speed streak erased from frame 4 on, `mouth` [185, 60]. Tested at
  Stage 2 in `tests/sargathoth-line.test.ts` (timing, and in game: flung out, origin at the claw, latch, reel) and `-bladder` (timing,
  `mouth`, an airborne lob on the impact frame).

## Card 7 — Anchor Drop (dive)

- **Strips:** `dive` (4 @ 24, once), `slam-land` (8 @ 16, once).
- **Pose:** in the air he swings a rusty ship anchor on its chain under himself with both arms, then lands on it; the chain clanks slack and
  the anchor sinks into his base. Anchor and chain are on the body strips (no separate effect).
- **Anchor drift:** if the art drifts across its frames, give each strip a per-frame `anchor` (the base's centre), as S1's dive does, so he
  drops straight down.
- **Done when:** registered, `tests/sargathoth-dive.test.ts` passes at Stage 2. Tests green.
- **Done.** Reworked after review: swinging the anchor with his arms looked awkward, so for the drop he moves like a mass of slime
  and kelp. Dive (seed 0) melts the giant into a round dripping blob with the anchor dangling under it; slam-land (seed 2) bursts it on the
  anchor into a wide heap that swallows anchor and chain, then re-forms him. Strips are at `SG2_LEFT`'s scale, but the landing was drawn
  centred (from x=8 the splat ran off the left edge), so both have a per-frame `anchor` (dive [86, 90, 96, 98], slam-land [140, 132, 132,
  132, 130, 130, 128, 128]); he drops straight down and ends on the base. Timing is Stage 1's (tested in `tests/sargathoth-dive.test.ts`,
  with an in-game Stage 2 drop that Tangles and lays snares). For card 9: at Stage 2 the slam kills a troop he lands right on (within
  about 60 world units of his centre) before it can be Tangled, so the Tangle only catches the ring round him.

## Card 8 — Verdant Eruption (Ultimate)

- **Strips** (`SG2_NATIVE`, already centred, since the Ultimate goes both ways): `ult-charge` (12 @ 16, once = `SARG.vErupCharge`):
  he hunkers into his base, arms spread and claws dug into the street, eyes flaring, seawater bursting up round him. `ult-roar` (8 @ 16,
  once, impact 4): he rears up, maw open, arms flung wide as the street erupts on frame 4. `ult-pound` (4 @ 10, loop, starting on the
  roar's last pose): sways in the current. `ult-settle` (8 @ 12, once, inside `SARG.vErupSettle`): slumps back as the water rushes in and
  ends on the base pose.
- **Height:** if the roar runs off the top of a 192-tall clip, pad the strip to 256 tall as S1 did (frond tips tapered back to points).
  The procedural forest, water and flash stay on top.
- **Done when:** registered, `tests/sargathoth-ult.test.ts` passes at Stage 2. Tests green.
- **Done.** Four chained PixelLab clips on `SG2_NATIVE` (no preset: PixelLab kept the base's size and placement), assembled by
  `tools/sargathoth_s2_ult.py` with Stage 1's timing (tested in `tests/sargathoth-ult.test.ts`: S2 sources, durations, impact and `once`
  equal Stage 1's, plus a full Stage 2 Ultimate in game). No padding: the roar's raised claws top out at row 5 of the 192 frame. The
  settle needed a "slowly and gradually" prompt (the first one snapped from the roar to the base in one frame) and `--last` on the base,
  so its last frame is the base pose; its frame 2 claws grazed both frame edges by a column, which the script trims. The in-game harness
  doesn't load images, so it can't see which strip plays (`hasAnim` waits on the image); the test checks the beats the strips are timed to.

## Card 9 — Stage 2 body box, reach and wrap-up

- **Body box:** `sargBody()` in `src/game.ts` only returns `SARG.body` at Stage 1, so Stage 2 uses the shared upright body. With all the
  strips in, decide whether that fits (standing, crouched, clinging) or give him a per-stage box. Check it with the backtick hitbox view.
- **Reach:** Frond Lash is already per stage (`SARG.lashReachStage`, card 1). Collect the mismatches noted in cards 2 (Undertow: art about 1.25x vs 1.5x) and 5 (grab: art about 0.9-1.3x vs 2x) and make `undertowReach` and `grabReach` per stage only where
  the art needs it (they're single values today).
- **Borrow:** once every S2 strip is in, keep `borrow:true` only as the safety net (as the complete forms do) and update the comment to
  "complete".
- **Docs:** mark Stage 2 complete in `docs/SARGATHOTH_KIT.md` and here.
- **Done when:** a full Stage 2 move tour in game (every move, each direction) shows no popping between strips, no S1 art, and hitboxes
  that match the art. Tests green.
- **Done.** Card 6 (Kelp Line and Bladder Bomb) was still on an unmerged branch, so it came in with this card.
  - **Body box:** the shared 48 x 69 body covered only his core, so Stage 2 got its own, `SARG.bodyStage[2]` = 88 x 92 standing, crouch
    50, 96 x 104 clinging (x 1.4), the bulk of the drawn body. `sargBody()` returns it at Stage 2. Clinging is wider than card 4's shared
    box, so the climb strips are anchored on it: `climb` / `climb-punch` at 98.8 (the mound on the wall), with per-frame anchors on
    `climb-grab` (122.7 → 98.8, from where the standing box leaves him) and `climb-mantle` (167.4 → 127.5, from the wall line to the
    standing box on the roof).
  - **Reach:** every melee box starts at the body's front, so the wider body moved them all and each was re-fitted to the art:
    `lashReachStage[2]` [1.04, 0.97, 1.49] (claw tips 113 / 108 / 147 ahead of his centre, unchanged), `undertowReachStage[2]` 1.07 (box
    ends at 137, between the wave's crash-frame reach and its widest), `grabReachStage[2]` 0.87 (box ends at the claw's farthest tip, 84).
    Stage 1 keeps its single values.
  - **Checked** in the browser with the hitbox view, frame by frame through idle, walk, run, jump, crouch, the three lash hits, Undertow,
    Kelp Line and reel, Bladder Bomb, Anchor Drop, grab, carry, carry-walk, throw, the Ultimate, and climb (grab, loop, punch, mantle): no
    Stage 1 art, and the yellow body, green grab and red swing boxes sit on the art; the climb grab and mantle ease on and off the wall
    with no pop. Tested in `tests/sargathoth-s2-body.test.ts` (complete form, box sizes in game standing, crouched and clinging, the
    Undertow and grab box ends against the art) and the updated Stage 2 lash tests.
