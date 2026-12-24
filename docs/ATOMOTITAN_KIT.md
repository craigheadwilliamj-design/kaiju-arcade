# Atomotitan — kit design

Status: **Stage 1 art started; kit not implemented.** Stage 1 has a base still, idle and walk in the game (`SPRITES.Atomotitan`
in `src/presentation.ts`). Every other move still plays the shared M4 moveset and shows the idle frame until its strip lands.
The numbers below are provisional starting points in `src/config.ts` style; tune them in play.

## Identity (from the designer)

- **The brief:** "the classic tokusatsu experience. He hits hard and shoots a laser beam." He's the straightforward,
  iconic giant monster: heavy melee plus a charged atomic breath beam. No trap or swarm gimmick.
- **Look (Stage 1):** a low-slung green dinosaur with a long tail, rust-orange dorsal plates in two staggered rows, a tan
  ribbed belly, small clawed arms and a yellow eye (the designer's art, `public/assets/atomotitan-s1.png`).
- **Roster card:** ratings Damage 4 / Speed 3 / Resistance 4 / Range 4 (`ROSTER` in `src/presentation.ts`). Colour `#f291ca` (crystal magenta);
  ending title *King of All Kaiju* (no epilogue text or illustration yet).
- **Campaign:** Hong Kong final boss (Central), the final unlock: beating him there unlocks him. He plays Tokyo, the final city (`docs/TYO_REWORK.md`), whose boss is MechaKaiban (who unlocks nobody). *Atomotitan Arena* is the old Tokyo's arena, kept in the `tyo-classic` fixture.
- **Play pattern: charge and release.** Fighting banks charge in his dorsal plates (a faint pulse) as a head start on the Fission Beam, whose charge lights them from tail to head.
  He spends the charge on his big atomic moves. He's a final-boss all-rounder: no glaring weakness, nothing extreme.

## Status and hazard

None, by design: classic tokusatsu, he hits hard and shoots a beam. The Fission Beam is pure damage and leaves nothing behind.

## Colour

**Crystal magenta.** His energy comes from the pink crystals that started the invasion (the intro's "PINK CRYSTALS EMERGE"), so
the Fission Beam, the plate glow as charge builds and Atom Rave all use the in-game crystal palette: core `#f291ca`, shadow
`#d46fae` / `#b25f9c`, hot highlight `#ffbedf` (white-pink at the beam's centre). The roster accent is `#f291ca`. This
also keeps him clearly his own monster rather than a blue-beam lookalike. No other kaiju's attacks use the crystal colour.

## Plate charge (built)

- `plateCharge` 0..1 (`src/game.ts`): a bank of charge that is a **head start on the Fission Beam** (designer call, replacing the
  earlier thicker/harder beam bonus, whose tail-to-head half-lit plates read as a glitch in play).
- **Gains:** a melee hit that lands on anything, pound included (`plateHit` .06); a building he topples (`plateBuilding` .15). The
  Ultimate gives nothing. It resets each block.
- **Spent by:** holding L starts the beam's charge at `plateHeadStart` (1) x the bank and fills from there over `beamChargeTime`, so a
  full bank lets a tap fire a full beam. Releasing spends the bank; a charge snuffed before release keeps it.
- **Look:** the plates show the beam's charge, lighting crystal magenta in 5 segments from tail to head as it fills, held through the
  wind-up and burning down as the beam fires (`plateGlow` in `src/game.ts`). At rest a bank shows as a faint even pulse over every plate,
  brighter the fuller it is (`plateHaze`). The Atom Rave floods them as before. Drawn over whatever strip is playing (`plateLayer` in
  `src/presentation.ts`: plate pixels found by colour, ordered by frame x - y), so no art has lit variants. No HUD bar.

## Moveset (designer-approved names; numbers provisional)

| Input | Move | Notes |
|---|---|---|
| Light 1 | **Double claw swipe** | Both claws rake forward together. |
| Light 2 | **Chomp** | He lunges with the head and snaps the jaws shut on whatever is in front of him. |
| Light 3 | **Tail swing** | He turns his hips and whips the tail through in front of him: the combo finisher, wider reach, knockback. |
| Heavy (hold) | **Charged tail swing** | He heaves the tail up behind him and holds it (super armour while charging), then brings it down in front of him like a club. More charge = more damage, reach and knockback. Distinct from Light 3 by the wind-up, the weight and the size of the hit. |
| Ranged (hold, release) | **Fission Beam** | The signature move. Hold L to charge (head drawn back, crystal sparks off the plates, a FISSION bar fills over `beamChargeTime`); release whenever to fire. The charge sets how long it fires (`beamFire`), how hard each tick hits (`beamDamage`) and how thick it is. A straight beam from the jaws that pierces troops, aircraft and cars and stops at the first building it can't cut through or the street. It's a cutting beam: on a chunked building each tick lands on every cell it covers, as deep as its charge, and it runs on once it's through, so a full beam swept along a block burns through one or two (`beamBuilding`, 2.5 x, is for one-piece buildings only). Where it strikes it blasts troops and cars within `beamBlast` px. W/S swing it up/down while it fires, and it stays where you leave it. Built: `tickBeam`/`fireBeam`/`drawBeam` in `src/game.ts` on the Flame Jet state machine, numbers in `src/config.ts`, tests in `tests/atomotitan-moves.test.ts`. |
| Ultimate | **Atom Rave** | Total overload: every plate, the tail and the jaws fire beams at once, raking in every direction (up into aircraft, down into the street, both ways along the block) for the whole Ultimate, then a final flare. The screen-clearing all-out version of Fission Beam: the beams cut through every building on their line (only the street stops them, buildings take `raveBuilding` x each tick), and the flare hits every building within `raveFlareRange` for `raveFlareBuilding`, enough to bring down most mid-rises. |
| Crouch + light | **Stomp** | His pound: he raises the near foot high and stamps down, cracking the street and shaking troops and cars off their feet in front of him. |
| Dive | **Butt slam** | A deliberately goofy, old-school-suit-movie move: in the air he sits back, curls the tail forward underneath him like a spring, and drops seat-first onto it. Big landing bounce and a street-wide shockwave. |
| Grab / carry / throw | **Bite grab** | He picks props up in his jaws and carries them in his mouth (strips use the `bite` flag, like Mogurodon's bite-grab), then flings them with a head toss. |

## Stage 1 art (in progress)

- **Workflow rule (designer):** send preview GIFs of every new strip and wait for approval *before* registering it in
  `SPRITES` or rigging it into the game. Nothing goes in unreviewed.

- **Base:** the designer's art keyed with `tools/key_render.py` (grid 10.355 x 9.810, the non-square measurement: it keeps
  the art's 2:1 proportions better than `--square`). A 165x84 sprite at x=45, feet on row 191 of a 256x192 frame:
  `AT1_NATIVE={scale:165/256,anchor:45+128*165/256}`.
- **Idle:** a 9-frame PixelLab breathing loop (`tools/pixellab_animate.py`, seed 0) at 8 fps: chest swell, head bob, slight jaw, tail sway.
- **Walk (approved):** a 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--frames 24 --last` the base so it loops; the
  first 9-frame roll only stepped one leg and snapped back). Bottom-aligned with `tools/bottom_align.py`, then
  `tools/atomotitan_s1_bob.py --amp 2.5 --lift 0.5` adds the body bob the designer asked for: the body dips 3px just
  after each footfall (frames 1 and 13) and rises 2px at mid-stride, the legs flex between hip (row 160) and ground,
  and the head and tail trail by 1 and 2 frames.
- **Idle (approved).**
- **Run (approved):** a 24-frame PixelLab bounding run at 24 fps (seed 7, `--frames 24 --last` the base): body pitched forward,
  head low, tail straight out, two driving hops per cycle with ~8px of airtime each (frames 4 and 16). Not bottom-aligned, so the
  airtime stays in. Eye restored with `fix_eye.py --radius 10 --max-err 4000` plus `tools/atomotitan_eye.py` for pitched heads.
  The run is a bound, not a sped-up walk (designer's note).
- **Clean-up on both:** PixelLab turned the yellow eye red after frame 0. `tools/fix_eye.py --ref atomotitan-s1.png
  --region 120,138,190,206 --radius 6` restores it. Then `fill_pinholes.py` and `remove_specks.py`.
- **Jump (approved):** a steep rear-up (seed 5). Rise: 9 PixelLab frames at 24 fps (deep crouch, then he launches nearly
  upright); air: a 4-frame hang loop at 8 fps generated from the rise's last frame (`--last` itself); land: 9 frames at 24 fps
  from that same peak pose to the base (`--last` the base): feet slam, deep squash, stand back up. All bottom-aligned (physics
  moves him). Eyes: `fix_eye.py --max-err 2500`, then `tools/atomotitan_eye.py --box 60,160,150,250` (snout check and
  blob fallback for the upright head), then rise 6-7 and land 7 painted by hand (land 7's mouth had been stamped yellow).
- **Crouch (approved):** braced, head up (seed 6). Down: the first 6 of 8 PixelLab frames (the rest only hold the low pose) at
  22 fps; hold: a 4-frame breathing loop at 6 fps generated from that low pose (`--last` itself); up: the down strip reversed.
  Bottom-aligned; eyes via `fix_eye.py` then `tools/atomotitan_eye.py --box 100,180,150,250`. The low pose is also the
  starting point for the Stomp.
- **Light 1, double claw swipe (approved):** 8 PixelLab frames at 20 fps (seed 4) from the x=20 base (`AT1_LEFT`, `--last` itself):
  both claws rake down and forward with a tan swoosh, impact frame 4.
- **Light 2, chomp (approved):** 12 PixelLab frames at 24 fps (seed 2, a reroll asking for a bigger lunge: the first barely moved the
  head). He rears back jaws wide, then lunges about 34px into the bite (impact frame 4) and settles back. Eyes: `fix_eye.py` with the
  x=20 base then `tools/atomotitan_eye.py --box 95,160,140,250`; checked by hand since the open mouth is the eye's red.
- **Light 3, tail smack (approved):** a hip swing, not a spin: he stays in profile facing right and the thick tail swings round his
  near hip to the front of his legs. PixelLab spun him like a top on every plain prompt and stretched the tail into a whip whenever it
  drew the swing's in-betweens, so: `tools/atomotitan_s1_tailswing.py` rigs the true-length tail into the impact pose, PixelLab's
  image edit (`tools/pixellab_edit.py`) redraws that as one natural pose, and `pixellab_animate.py` gives the wind-up (from the base,
  `--last` the impact pose; only its first in-between is kept) and the recovery (impact pose to base, 8 frames). Strip: rest, wind-up,
  impact held 2 frames (impact frame 2), recovery: 12 frames at 20 fps on the x=20 base (`AT1_LEFT`). PixelLab drew the impact pose
  a touch larger, so he settles back to size over the recovery (the designer's pick). No overshoot past the snout line.
- **Heavy, charged tail swing (approved):** a club, not a whip. PixelLab drew the raised tail about twice its real length on every
  plain prompt and every image edit (even curled to fit a cropped canvas), so the raised pose is first rigged with
  `tools/atomotitan_s1_tailraise.py` (the real tail bent up in a curve, `--angles=-50 --lean=-4 --root 75`: the bend is spread along
  the tail so it arcs up rather than standing straight up like a pole) and used only as the locked end pose: `pixellab_animate.py`
  from the x=20 base, `--last` that pose (seed 1), draws every frame, and with both ends pinned it keeps the tail's length. Rear:
  5 frames at 10 fps (the slow heave). Hold: a 4-frame PixelLab strain loop at 10 fps (its exact copy of the rig pose dropped).
  Slam: the last hold pose, a hard cut into light 3's impact pose held 4 frames (impact frame 1), then light 3's recovery: 13 frames at 16 fps.
  No in-betweens on the slam, so the tail never bends like a whip; the game's dust and shake sell the hit.
- **Fission Beam (approved art; held-beam mechanic not built yet):** PixelLab painted its own yellow fire beam into the sprite whenever
  the prompt said "beam", and stretched his neck like a sauropod when asked for a jaws-open pose. So the firing key is light 2's
  jaws-wide frame with the head tipped level by an image edit (seed 4, same size), and no prompt mentions the beam; every frame is checked
  for fire-coloured pixels. Start: 9 frames at 14 fps from the x=20 base, `--last` the key (seed 1): brace, head back, jaws open. Loop:
  a 4-frame recoil shudder at 16 fps. End: 8 frames at 14 fps back to the base. `mouth` is (178,129) on the key; the loop's recoil moves
  it to x 177/174/176. The art never carries the beam or the plate glow: the game draws both in crystal magenta.
  The held beam is wired in: `beamStart`'s impact frame (3, head drawn back) is the charge pose, held while L charges; release plays the
  rest of `beamStart`, then `beamLoop` while it fires, then `beamEnd`. `rangedStand` (a 13-frame cut, impact 5) is only used for the
  shared single shot he fires in the air or clinging.
  Charge loop (approved): `beamCharge`, a 4-frame PixelLab strain loop at 10 fps from that charge frame (`--last` itself, seed 1).
  Aim (approved): `beamAim`, 4 frames the game picks by angle (-35/0/+22/+38 degrees, each with its own `mouth`). Down is a plain image
  edit of the firing key; the two up-tilts gave him a giraffe neck on a full canvas, so they are edits on a canvas cropped just above his
  head (rows 88-191). Past +38 the head holds while the beam keeps tilting to `beamUp`.
- **Stomp (approved):** `pound`, 13 PixelLab frames at 16 fps (seed 1) from the crouch hold's first frame to the x=45 base (`AT1_NATIVE`):
  he rises, lifts the near hind foot high and stamps it down (impact frame 8), then settles. PixelLab painted dust and rock shards round
  the foot from the impact on; `remove_specks.py` (max 60) took the loose ones and the two shards touching the foot on frame 8 were
  erased by hand. The game draws its own cracks and dust.
  The foot lands half a second in, so the hit waits for it: a `pound` strip with an `impact` frame delays the hit to that frame
  (`poundDue` in `src/game.ts`); every other kaiju's pound still hits at once.
- **Butt slam (approved):** `dive` (4 frames at 24 fps) and `slamLand` (8 frames at 16 fps), both `AT1_NATIVE`. PixelLab drew him on
  real chairs when asked to "sit back", so the pose is rigged: the jump's hang frame lifted 50px in the frame (room for the tail under him)
  with the real tail bent 200 degrees down and forward under the rump (`atomotitan_s1_tailraise.py --angles 200 --split 111 --px 115
  --py 116 --root 55`). The rig cut the rump flat and lost the tail's thick base, so the joint was redrawn by an image edit on a canvas
  cropped round him (it also smoothed the plates away, so the original plates were put back over it). That pose is only the locked end:
  the dive is PixelLab from the lifted hang frame to it (seed 1, frames 2/4/6/7), the landing PixelLab from it set on the ground to the
  base (seed 1): seat-first onto the tail, bounce, onto his feet. The lifted dive art makes him pop up a little as the dive starts.
- **Climb (approved):** `climbGrab` (5 frames at 20 fps), `climb` (8 at 10), `climbPunch` (8 at 24, impact 4), `climbMantle` (9 at 20),
  all `AT1_NATIVE`. Clinging, his wall side is frame x 161, the edge of the shared 48-wide box. Grab, punch and mantle are PixelLab
  animations between hand-made Pixen keys (the clinging key, a near-arm-up key and a far-arm-up key); the mantle eases its anchor from
  167.1 to 127.5 because `mantle()` moves the box 0.6 x w onto the roof at once.
  The loop must read as climbing: arm up with the opposite knee up, then the other arm with the other knee. PixelLab's in-betweens
  between the arm keys grew extra arms, and a rig of the real arms swung on a frozen body looked dead. What worked is
  `/animate-with-skeleton-v3` (`tools/pixellab_skeleton.py`) from the near-arm-up key, with an 18-joint skeleton placed by hand
  (the estimate was useless on him) and 8 scripted poses: the two beats on frames 0 and 4, the body hauling up between them (seed 3).
  Its hands reach frame x 157, so the loop's anchor is 123.5 to put them on the wall. His tail sways with the climb.
- **Bite grab (approved):** `grab`, 9 frames at 22 fps (`AT1_LEFT`, `bite`). A head-down key was made by an image edit on a canvas cropped
  to rows 96-191 (no room for a giraffe neck): he tucks his head to the street just ahead of his front feet. PixelLab drew the dip from
  the x=20 base to it (seed 2) and the lift back to the base with the jaws shut (seed 1). The prop waits on the street until the jaws
  close on frame 4. `carry`/`carryWalk` reuse idle and walk; their `hold` is his eye + (2.7, 7.3) per frame (the jaws).
- **Throw (approved):** `throw`, 8 frames at 18 fps (`AT1_LEFT`): dip, head whipped up with the jaws open, settle. The head-up key is an
  image edit on a canvas cropped to rows 96-191 (rows 76+ gave him a giraffe neck); PixelLab drew base to key (seed 1, a painted
  flying crescent removed by keeping the largest component) and key to base (seed 1). The prop leaves on the key press.
- **Atom Rave (approved, built):** `ultCharge` (9 frames at 18 fps), `ultRoar` (4 at 16, impact 3), `ultPound` (4 at 12), `ultSettle`
  (5 at 12), all `AT1_LEFT` (`tools/atomotitan_s1_ult.py`). All PixelLab, seed 2: the x=20 base down to a hunch key (crouch-down's last
  frame shifted 25px left), the hunch up to the throw's head-up key, a tremble loop on that key; the settle is the throw's key-to-base
  strip. The charge lost the eye on frames 1-5 (restored with `fix_eye.py`).
  The mechanic (`tickRave`, `B.rave*`): planted. raveCharge s of charge with the plate glow filling and a shudder. On the roar's impact
  frame seven beams fire at once: five plates, the jaws (`mouth`, per frame) and the tail tip, each from its spot on the art and sweeping its
  own arc (`RAVE_BEAMS`), so between them they rake up, down, ahead and behind. Each is a Fission Beam line (stops at the first building or
  the street) hitting raveDamage every raveTick. As the settle starts they cut out in the final flare: raveFlareDamage once to everything
  within raveFlareRange of his chest. Like every Ultimate, its damage never refills the meter.

## Stage 2 art (started)

- **Look:** he stands up. Same green hide, rust-orange plates, tan ribbed belly and yellow eye as Stage 1, but upright on
  thick hind legs with a deep chest, bigger plates climbing to the back of the head, a longer tail and the jaws open.
- **Base:** the designer's art keyed with `tools/key_render.py --square` (grid 9.970 x 9.970; the unforced y period locked onto
  8.055 and stretched him tall, and Stage 1's 10.355 x 9.810 squashed him to 137x100). A 143x98 sprite at x=56, feet on row 191
  of a 256x192 frame, ratio 1.459 against the art's 1.446: `AT2_NATIVE={scale:143/256,anchor:56+128*143/256}`.
- **Form:** `ATOMOTITAN_S2` in `src/presentation.ts`, `stages:{2:...}` on `SPRITES.Atomotitan`, with `borrow`: every move not drawn
  yet plays the Stage 1 strip.
- **Idle (approved):** an 8-frame PixelLab breathing loop at 8 fps (seed 0): chest swell, head bob, tail sway. Eye restored with
  `fix_eye.py --ref atomotitan-s2.png --region 85,120,170,205 --radius 8`, then `fill_pinholes.py`.
- **Walk (approved):** a 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--last` the base so it loops). Bottom-aligned, eye fixed
  as the idle, then `tools/atomotitan_s2_bob.py` (defaults: `--amp 2.5 --lift 0.5 --phase 10 --sway 1.5 --hip 150`) gives the body
  life: it dips 3px just after each footfall (frames 10 and 22), rises 2px as the legs pass (4 and 16), and the torso pitches
  forward ~1.5px onto each planted foot (scaled by height above the hip). Head lags 1 frame, tail 2. The designer loved the legs as drawn.
- **Run (approved):** `run`, 24 PixelLab frames at 24 fps (seed 3, `--last` the base): upright pounding strides, leaning in, tail
  out straight. Not bottom-aligned. Eyes: `fix_eye.py --max-err 2500 --radius 10`, `atomotitan_eye.py --box 80,140,170,236`, frame 17
  painted by hand.
- **Dash (approved):** `dash`, 24 PixelLab frames at 24 fps (seed 7, the same prompt): he drops into a near-horizontal bull-rush and
  comes back up to the base. The designer couldn't choose between the two runs, so both play: a double-tap dash plays `dash` once
  through (`dashAnim` in `src/game.ts`), then hands off to `run`; Shift-running plays only `run`. Both start and end on the base,
  so the cut is seamless. Any form without a `dash` strip just plays its `run`.
- **Jump (approved):** seed 5. Rise: 9 PixelLab frames at 24 fps from the base: a three-frame crouch, then the launch, legs tucking
  and the tail swinging down. Air: a 4-frame hang loop at 8 fps from the rise's last frame (`--last` itself, seed 3 and a "hold the
  tucked pose" prompt: seed 5 let the tail flatten as if standing). Land: 8 frames at 24 fps from that pose to the base (`--last` the
  base), frames 1-2 (repeats of the peak) cut, 7 kept: slam, squash, stand. All bottom-aligned. Eyes: `fix_eye.py --radius 12
  --max-err 2500` then `atomotitan_eye.py --box 40,140,150,236`; landing frame 3 painted by hand.
- **Crouch (approved, second version):** bent knees and a forward lean. The first version squashed the legs of PixelLab's lowest frame
  (`tools/atomotitan_s2_crouch_key.py`) and the designer rejected it as a hydraulic press. Now the Stage 3 method: PixelLab
  `/animate-with-skeleton-v3` from the base pasted at y=64 in 256x256, 8 scripted skeletons from
  `tools/atomotitan_s2_crouch_poses.py 34 6 30 8 22` (feet planted, hips down 34 and back 6, knees folded forward by 2-bone IK, chest down
  30 and forward 8, head down 22; PixelLab follows about half). Seed 2 (seed 1 curled the tail up): 98px to 71px, haunches down, knees
  forward, tail out along the street. Down 8 @22, hold a 5-frame breathing loop @6 (PixelLab seed 3 on the low pose, `--last` itself; seeds
  6 and 1 twitched the head, and a 4-frame cut popped at the loop), up the down strip reversed. Bottom-aligned; eyes via
  `fix_eye.py --ref atomotitan-s2.png --region 85,120,170,205 --radius 35`. The hold's first frame is the Stomp's start.
- **Attack base:** the Stage 2 base shifted to x=20 (93px in front of the snout): `AT2_LEFT={scale:143/256,anchor:20+128*143/256}`.
- **Light 1, double claw swipe (approved):** 8 PixelLab frames at 20 fps (seed 4) from the x=20 base, `--last` itself: both claws up
  high, then a lunging rake with a tan swoosh, impact frame 4. Seed 1 painted dark swooshes over his head.
- **Light 2, chomp (approved):** 12 PixelLab frames at 24 fps (seed 1): rears back jaws wide (1-4), lunges ~45px open (5), snaps shut
  (6, the impact frame), pulls back.
- **Light 3, tail smack (approved):** the Stage 1 approach. `tools/atomotitan_s2_tailswing.py` (the Stage 1 rig plus `--tail-top 152`,
  so the back plates over the tail root stay on the body) gives the impact pose: tail round the near hip, mirrored in front of his
  legs. Image edits of it stretched the tail 2-3x and looped it round him (as on Stage 1), so the rig pose is used as is, pinned
  as an end frame: wind-up from the x=20 base to it (seed 4, frames 2-3 kept), recovery from it to the base (seed 1, 8 frames). Strip:
  rest, wind-up x2, impact x2, recovery x8: 13 frames at 20 fps, impact frame 3.
- **Eyes on all three:** `fix_eye.py --ref` the x=20 base `--region 85,120,134,169`, then `atomotitan_eye.py --box 80,150,110,236`;
  light 1 frame 6 painted by hand (11px back and 3px up from the snout tip, as on frames 5 and 7).
- **Rump fix (tail smack and heavy slam):** with the tail swung round the front, the rig left a flat vertical cut down the back of
  his rump (the split column, x=92). `tools/atomotitan_s2_rump.py --frames 3,4` lays a rounded haunch there from the base's own hip
  pixels, clipped to an ellipse (100,166, 15x16) and outlined, so the rump curves into the thigh.
- **Heavy, charged tail swing (approved):** a club, not a whip, as on Stage 1. The raised pose is rigged with
  `tools/atomotitan_s2_tailraise.py --angles=-50 --lean=-3 --split 92 --px 96 --py 166 --root 75` (Stage 1's raise rig plus the
  `--tail-top` plate cutoff): the real tail bent up 50 degrees, spread along its length so it arcs. Rear: 5 PixelLab frames at 10 fps
  from the x=20 base, `--last` that pose (seed 1). Hold: a 4-frame strain loop at 10 fps from it (seed 1). Slam: the last hold frame,
  a hard cut into the tail smack's impact pose held 4 frames (impact frame 1), then its 8-frame recovery: 13 frames at 16 fps.
- **Fission Beam (approved):** the Stage 1 set, on the x=20 attack base.
  - Key: full-canvas image edits grew a giraffe neck, so the key is an edit of the base cropped just above the head (row 88, seed 4)
    pasted back. Prompts avoid the word "beam" (PixelLab paints one).
  - Start: 9 frames at 14 fps (seed 3 frames 0-7, then the key). Frame 3, head drawn back and jaws shut, is the charge/impact frame.
  - Charge: a 4-frame loop at 10 fps from that pose (seed 1). Loop: 4 frames at 16 fps from the key (seed 1). End: 8 frames at 14 fps
    (seed 1, first frame dropped).
  - Aim: image edits turned him to the camera or stretched the neck, so the four aims are rigged with
    `tools/atomotitan_s2_headaim.py --angles=-30,0,20,35 --root 24`: head and neck rotated about the throat (140,126) on a smoothstep
    ramp, the neck gap filled from the base on downward aims only (on upward aims the filler showed a second jaw).
  - Ranged stand: start 0,2,4,6,8, loop 0-3, end 1,3,5,7: 13 frames at 18 fps, impact frame 5.
  - Mouth points (AT2_LEFT frame px, front of the snout between the teeth, each checked zoomed): start (162,105); loop
    (162,105) (156,105) (155,102) (158,104); aims (166,118) (162,105) (154,109) (146,103).
  - Eyes: `fix_eye.py` and `atomotitan_eye.py --box` as on the light combo.
- **Stomp (approved, regenerated with the new crouch):** `pound`, 13 frames at 16 fps, `AT2_NATIVE`, **impact frame 8**. PixelLab seed 2
  (12 frames) from the new crouch hold's first frame to the base: he rises out of the crouch (2-3), lifts the front foot 35px (4-7) and
  stamps it on frame 8, then settles. Seed 1's lift was weak and curled the tail. Specks removed (max 60) and a dust wisp attached to the
  foot on frame 8 erased; eyes via `fix_eye.py` on all frames but 8 (PixelLab kept its eye) and 9 (its reddish eye recoloured by hand).
  Bottom-aligned, pinholes filled.
- **Butt slam (approved):** `dive` (4 frames at 24 fps) and `slamLand` (8 frames at 16 fps), `AT2_NATIVE`.
  Key: the jump's hang frame (jump-air 0) lifted 40px, tail rigged under the rump with
  `atomotitan_s2_tailraise.py --angles=105 --split 118 --px 120 --py 108 --root 40 --tail-top 98 --hipy 110`. Dive: PixelLab seed 2
  from the lifted hang frame to the key, frames 2/4/6/8. Landing: seed 2 from the key set on the ground to the base, frames 1-8,
  bottom-aligned; eyes fixed on 7 (`fix_eye.py`), painted on 5-6.
- **Bite grab and carry (approved):** `grab`, 9 frames at 22 fps, `AT2_LEFT`, `bite`. Key: image edit of the x=20 base cropped at
  row 88 (seed 2), head down to the street ahead of the front feet. Dip: PixelLab seed 2 base to key (frames 0-4); lift: seed 2
  key to base with the jaws shut (frames 1-4). Jaws open on frame 4, shut by frame 6.
- **Throw (approved):** `throw`, 8 frames at 18 fps, `AT2_LEFT`. Key: image edit of the row-88 crop (seed 1, a
  prompt with no "throw"/"fling" words: those painted fire). In: seed 1 base to key (frames 1-4: dip, whip up); out: seed 1 key to
  base (frames 1-4). Eyes fixed on 6-7, painted on 0 and 4.
- **Carry hold points:** `carry`/`carryWalk` reuse idle and walk; `hold` is his eye + (3, 7) per frame. `grab` holds the bite
  spot (150,172) on frames 0-4, then the jaws by hand: (152,166) (165,147) (167,122) (154,109).
- **Climb (approved):** `climbGrab`, `climb`, `climbPunch` (impact 5), `climbMantle`, all `AT2_NATIVE`. Third version: he climbs with his face
  pointed up so his belly, hands and feet press on the wall (every loop frame reaches x 189-191; v1's legs hung, v2's snout held his
  limbs off the wall). `climb` loop 8 frames at 13 fps (13 so a gripping hand travels with the wall at his in-game climb speed):
  PixelLab /animate-with-skeleton-v3 from jump-air frame 0, poses from `tools/atomotitan_s2_climb_poses.py`, seed 2, action
  "climbing up a wall: hands and feet gripping the wall, head tilted up looking at the sky, one arm reaches up while the opposite
  knee steps up". `climbGrab` 5 at 20 (seed 2, base to the loop's frame 0). `climbPunch` 8 at 24: winds the far fist back
  (1-4) and drives it into the wall on frame 5 (seed 1, cling to itself). `climbMantle` 9 at 20 (seed 2, cling to the base;
  seed 1 painted ledge lines). Eyes painted on grab 1-3, punch 1-3, mantle 6 and 8. Clinging, his wall side is frame x 191; anchor
  191 - 24 x 143/120 = 162.4 puts it on the edge of the shared 48-wide box. `climbGrab` eases 127.5 to 162.4 (standing to clinging);
  `climbMantle` eases 196.7 to 127.5 because `mantle()` moves the box 0.6 x w onto the roof at once (34.3 frame px).
- **Atom Rave (approved):** `ultCharge` (9 frames at 18 fps), `ultRoar` (4 at 16, impact 3), `ultPound` (4 at 12), `ultSettle`
  (5 at 12), all `AT2_LEFT`. Third version: the charge folds him at the hips and the waist like a crunch (v1 just scrunched down;
  v2 bent only at the waist). Key (`tools/atomotitan-s2-crunch-key.png`): image edit of the crouch hold's first frame (shifted to x=16) cropped at row 88 (seed 1): low on
  his haunches, torso curled over his knees, back arched, head tucked. Charge: PixelLab seed 2, base to the crunch key, eyes painted
  on 1, 2, 4 and 5. Roar: seed 1, crunch to the throw key, frames 1-4 ("explosively" in a prompt painted energy blasts). Pound: seed
  1, a tremble loop on the throw key. Settle: the throw's out strip frames 1-4 plus the base. `mouth` on roar and pound is the eye
  + (10, -4) once his head is up. Beams: `RAVE_BEAMS_S2` in game.ts (plates (98,150) (103,135) (107,121) (122,108) (137,107), the
  jaws at (153,97) aimed at -60, the tail tip at (40,172)), chosen at Stage 2; `ravePoint`'s headless fallback uses AT2_LEFT there.
  Previewed off-game with `tools/atomotitan_s2_rave_preview.py` (the draft strips with the game's plate glow and beams, at its
  timing). The strips must sit inside `anims`: loose on the form, Stage 2 borrows Stage 1's Ultimate (a test checks this).

## Stage 3 art (started)

- **Look:** bigger and heavier than Stage 2: upright, hunched forward with big clawed hands held out, olive hide, tan ribbed belly,
  jaws open, yellow eye. The rust-orange plates are huge now, and the pink invasion crystals have grown up through them: a jagged
  crystal row fills the inside of each plate from the tail tip to the back of the head.
- **Base:** the designer's second render (`tools/atomotitan-s3-render.webp`; the first had all-pink plates) keyed with
  `tools/key_render.py --period 10 --outline 2,2,2`. The render's pixel grid is uneven (tooth spacing wanders between 1.3 and 2 cells),
  so the measured period had no clear peak; 10 matches the tooth size and spacing and keys cleanly. The render's outline is the same pure
  black as its background, so the key ate the outer outline; `--outline` puts a 1px near-black ring back round the silhouette. A 142x100
  sprite at x=57, feet on row 191 of a 256x192 frame, ratio 1.42 against the art's 1.41:
  `AT3_NATIVE={scale:142/256,anchor:57+128*142/256}`.
- **Form:** `ATOMOTITAN_S3` in `src/presentation.ts`, `stages:{3:...}` on `SPRITES.Atomotitan`. `borrow` only reaches the base form
  (Stage 1, the low dinosaur), so the form spreads in `ATOMOTITAN_S2.anims` and overrides them: every move not drawn yet plays the
  Stage 2 strip (with its own AT2 scale/anchor), and `borrow` covers anything Stage 2 lacks. Atom Rave picks its beam table per
  stage (`RAVE_SET`); Stage 3 uses its own `RAVE_BEAMS_S3` once its own roar strip is in (it is).
- **Idle (approved):** an 8-frame PixelLab breathing loop at 8 fps (seed 0). Eye restored with `fix_eye.py --ref atomotitan-s3.png
  --region 88,118,165,205 --radius 8`, then `fill_pinholes.py`.
- **Walk (approved):** a 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--last` the base so it loops). Eye fixed as the idle
  (`--radius 10`), pinholes filled, bottom-aligned, then `tools/atomotitan_s2_bob.py --phase 11` (otherwise the Stage 2 defaults):
  the back foot plants on frame 10 and the front on frame 23, one frame later than Stage 2, so the body dips 3px on frames 11 and 23,
  rises 2px on 5 and 17, and pitches forward onto each planted foot. Head lags 1 frame, tail 2.
- **Run (approved, v2):** `run`, 16 PixelLab frames at 24 fps (seed 3), a closed stride: first and last key are v1's frame 8 (the
  forward lean), so the whole strip loops with no `loop` range. v1 (24 frames from the base, seed 3, "fast sprint: body pitched far
  forward...") changed gait mid-strip (the far leg light in frames 6-11, a dark blob in 12-17), so no loop range inside it read as one
  run. Seeds 3 and 11 were rolled on the frame-8 key; 3 was picked. PixelLab kept the eye, so no eye fix. Not bottom-aligned.
- **Dash: cut.** The 24-frame bull-rush (seed 7) dropped him near-horizontal and could not blend into the run, so Stage 3 has no
  dash strip (Stage 2's is left out of the spread, too): a double-tap goes straight into the run. The speed burst is unchanged.
- **Jump (approved):** rise 9 @24 (seed 5 from the base: three-frame crouch, launch, legs tucked, tail swinging down); air 4 @8 (seed 3,
  a hang loop on the rise's last frame, `--last` itself, "hold the tucked pose"); land 7 @24 (seed 5, that pose to the base, frames 1-2
  cut as repeats of the peak). All bottom-aligned *before* the eye fix: the raised peak sat 90px up the frame, out of `fix_eye.py`'s
  reach, and bottom-aligned it tracks with `--radius 45`.
- **Crouch (approved):** bent knees, not a squash. The first try squashed the legs of PixelLab's lowest frame (the Stage 2 crouch-key
  rig) and the designer rejected it: "he needs to bend his knees and body, not be put in a hydraulic press". It is PixelLab
  `/animate-with-skeleton-v3` (`tools/pixellab_skeleton.py`) from the base pasted at y=64 in a 256x256 frame, with 8 scripted skeletons
  from `tools/atomotitan_s3_crouch_poses.py 34 6 30 8 22`: feet planted, hips down 34px and back 6, knees placed by 2-bone IK (standing
  bone lengths) so they fold forward, chest and arms down 30 and forward 8, head down 22. PixelLab follows only about half of a skeleton
  (a 22px version sank him 12%), so the poses overshoot on purpose. Seed 2: 100px to 80px, haunches down, knees forward, body leaning out
  over them, jaws closing. Down 8 @22 (rows 64-255 of the output), hold a 4-frame breathing loop @6 (PixelLab seed 6 on the low pose,
  `--last` itself), up the down strip reversed. Bottom-aligned; eyes via `fix_eye.py --radius 30`.
- **Attack base:** the Stage 3 base shifted to x=20 (94px in front of the snout): `AT3_LEFT={scale:142/256,anchor:20+128*142/256}`.
- **Light 1, double claw swipe (approved):** 8 PixelLab frames at 20 fps (seed 4) from the x=20 base, `--last` itself: both arms up high
  (2-3), then a lunging rake, impact frame 4.
- **Light 2, chomp (approved):** 12 frames at 24 fps (seed 2; seed 1 painted magenta speed streaks tangled into the plates): rears back
  with the jaws gaping up (1-5), lunges open (6-7), snaps shut on **frame 8, the impact** (two frames later than Stage 2's 6), pulls back.
  The reared head was out of `fix_eye.py`'s reach and `atomotitan_eye.py` picked mouth pixels, so the eye is painted by hand on 1-7
  (2px, ~13px behind the snout under the skull line).
- **Light 3, tail smack (approved, redrawn):** all PixelLab. Impact key: frame 4 of a free 8-frame "sweeps the long thick tail forward
  under the body so the tail tip lashes out in front of the feet" from the x=20 base (seed 1): wide planted stance, the tail lashed out
  long in front; its frames 2-3 are the swing in. Recovery: seed 1, key to the base, 8 frames. Strip: rest, swing x2, impact x2,
  recovery x8: 13 frames at 20 fps, impact frame 3. (The first version's rigged pose, `atomotitan_s2_tailswing.py` with a sliced plate,
  was replaced: "so much better".)
- **Heavy, charged tail swing (approved):** all PixelLab (a rigged tail-raise was rejected: the tail hid behind the big plates, the
  rotated plates went sawtooth, the rig cut the back toes off and the slam was a hard cut). Raised key: the last frame of a free 8-frame
  "heaves the thick tail up high behind" (seed 2; its path spun him, so only that frame is kept). `heavyRear` 5 @10: seed 1, base to the
  key ("slowly lifts the thick tail up high behind the body"). `heavyHold` 4 @10: seed 1 strain loop. `heavySlam` 13 @16, impact frame 3:
  seed 1 from the key to the redrawn tail smack's impact pose (the tail comes down, then whips round under him), the impact pose x2,
  then light 3's recovery. Eyes via
  `fix_eye.py --radius 30`. The hit waits for the smack frame (see Heavy hit timing).
- **Stomp (approved):** `pound`, 13 frames at 16 fps, `AT3_NATIVE`, impact frame 8: PixelLab seed 4 (12 frames) from the crouch hold's
  first frame to the base; rises (1-4), lifts the front foot high (5-7), stamps on 8, settles. PixelLab buried the foot in a dust puff on
  8 and streaked dust on 9: specks removed (max 60) and frame 10's planted foot grafted onto 8 (+3px) and 9 (+2px). Eyes via `fix_eye.py`
  on 2-12. Bottom-aligned, pinholes filled.
- **Butt slam (approved):** `dive` 4 @24 and `slamLand` 8 @16, `AT3_NATIVE`, all PixelLab (no tail rig). Dive: seed 3 of a free
  8-frame sit-back from the jump's hang frame lifted 40px, frames 2/4/6/8: he tips back onto the tail curled under him like a sled,
  legs out front. Landing: that seat set on the ground, then seed 4 to the base, worded step by step ("rocks forward off the curled
  tail, swings the legs down under the body, plants both feet, then pushes up to standing"), frames 0, 2-8. Eyes: PixelLab's own on
  the seated frames, `fix_eye.py` on landing 5-7.
- **Bite grab and carry (approved):** `grab` 9 @22, `AT3_LEFT`, `bite`. Key: PixelLab image edit of the x=20 base cropped at row 88
  (seed 1), snout down at the street, jaws open. Dip seed 1 base to key (0-4), lift seed 1 key to base jaws shut (5-8). Eyes: PixelLab's
  own where it kept them, `fix_eye.py` on 1 and 8, dull ones recoloured on 2-3. `hold`: bite spot (154,177) on 0-4, then
  (153,170) (157,152) (157,129) (150,109). `carry`/`carryWalk` use Stage 3's idle and walk, `hold` = eye + (3, 7). Walk frame 9's
  missing eye was painted back at (184-185, 101).
- **Throw (approved):** `throw` 8 @18, `AT3_LEFT`. Key: PixelLab image edit of the row-88 crop (seed 1), head tossed up and back,
  jaws open (no "throw"/"fling" words). In: seed 1 base to key, frames 1-4 (dip, whip, toss); its detached swoosh arcs on frame 3
  removed with `remove_specks.py`. Out: seed 1 key to base, frames 1-4. Eyes: `fix_eye.py` on 0 and 7, dull ones recoloured on 1-4.
- **Climb (approved):** `climbGrab` 5 @20, `climb` 8 @13, `climbPunch` 8 @24 (impact 5), `climbMantle` 9 @20, all `AT3_NATIVE`.
  Loop: skeleton-v3 from jump-air frame 0 with the Stage 2 climb poses as they are (`tools/atomotitan_s3_climb_poses.py`), seed 2;
  wall side x 191-192 on every frame. Grab: seed 1 base to the loop's frame 0. Punch: cling, a PixelLab wind-up (fist back by the
  head), an image-edit impact key (fist straight into the wall at chest height), two recovery frames. Mantle: seed 1 cling to base.
  Anchors with Stage 3's scale: cling 162.6, grab eases 128.0 to 162.6, mantle 196.7 to 128.0. Eyes checked on every frame
  (`fix_eye.py` where it matched, PixelLab's dull eye pixels recoloured where it did not).
- **Fission Beam (approved):** `beamStart` 9 @14 (impact 3), `beamCharge` 4 @10, `beamLoop` 4 @16, `beamEnd` 8 @14, `beamAim` 4
  (-30/0/+20/+35), `rangedStand` 13 @18 (impact 5), all `AT3_LEFT`. Key: image edit of the base cropped at row 88 (seed 4). Start
  seed 3 (frame 3 head back, jaws shut, the charge pose); charge seed 1 from it; loop seed 1; end seed 5 with "slowly closes the jaws a
  little more each frame..." (the plain prompt snapped them shut in one frame). Aims are PixelLab too: image edits hunched him or
  stretched the neck, and the head-rotation rig sank his head into his shoulders looking up, so up is a free head-tilt animation from
  the key (seed 1, frames 1-2) and down a dip (seed 1, frame 8) then a chin tuck from there (seed 1, frame 1). Mouth points: start
  (155,112); loop (155,112) (154,111) (154,112) (153,111); aims (159,124) (155,112) (153,104) (150,96). No fire pixels in the art.
- **Atom Rave (approved):** `ultCharge` 9 @18, `ultRoar` 4 @16 (impact 3), `ultPound` 4 @12, `ultSettle` 5 @12, all `AT3_LEFT`, all
  PixelLab. Crunch key: image edit of the crouch hold shifted to x=20, cropped at row 88 (seed 1). Charge seed 1 base to crunch. Roar:
  a step-by-step rise ("first lifts the chest...", seed 2, 8 frames) from the crunch to the throw key, cut to frames 4, 6, 7, 8 (the
  plain prompt jumped up in one frame). Pound: seed 1 tremble on the throw key. Settle: the throw's frames 4-7 plus the base.
  `mouth` = eye + (8, -7). Beams: `RAVE_BEAMS_S3` (plates (92,150) (100,137) (112,124) (125,113) (140,112), jaws (154,96) at -65,
  tail tip (50,168)). Previewed with `tools/atomotitan_s3_rave_preview.py`.
- **Plate glow:** the plates are rust-orange again, so `plateLayer` finds them as on Stages 1-2 and lights them crystal magenta; the pink
  crystal row is left as it is.

- **Boss and stray (in the game):** Atomotitan the Hong Kong boss and the stray wading in Admiralty's harbour draw from the Stage 3
  strips at `ATOM_SCALE` 4.6 (docs/HKG_REWORK.md). No new art: the boss's stomp plays `pound`, the Rave plays `ultRoar` then
  `ultPound`, and the beam and Rave come out of the art's jaws and plates.

## Tail smack and heavy slam, redrawn on every stage (approved, in the game)

Stage 3's PixelLab tail smack (a free tail-swing roll from the x=20 attack base for the impact key and swing, a PixelLab recovery to the
base, a PixelLab slam from the heavy's raised key) replaced the rigged smack on Stages 1 and 2 as well; recipe and seeds in
`drafts/atomotitan-tailsmack/README.md`. Every stage now plays `light3` 13 @20 and `heavySlam` 13 @16, both smacking on frame 3
(Stage 1's light 3 was 12 @20, impact 2; both slams were a hard cut into the impact pose, impact 1).

**Heavy hit timing:** Atomotitan's heavy no longer hits on key release. Releasing starts `heavySlam` and queues the strike, which lands
on the slam's impact frame (3/16 s later), the same path Sargathoth's Undertow uses (`undertow` in `game.ts`). Stagger or death in that
window drops the hit. Tested in `tests/atomotitan-heavy-timing.test.ts`.
