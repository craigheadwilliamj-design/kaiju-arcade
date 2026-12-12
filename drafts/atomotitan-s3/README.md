# Atomotitan Stage 3 drafts

Idle and walk are approved and in the game (`public/assets/atomotitan-s3-idle.png`, `-walk.png`); kept here as the review copies.

Not registered in `SPRITES`; each waits for the designer's OK before it moves to `public/assets/` (docs/ATOMOTITAN_KIT.md workflow).
All on the 142x100 base at x=57 (`AT3_NATIVE={scale:142/256,anchor:57+128*142/256}`), the second render (orange plates with the
crystal row inside).

- `idle.png` / `idle.gif`: 8-frame PixelLab breathing loop at 8 fps (seed 0).
  Eye restored (`fix_eye.py --ref atomotitan-s3.png --region 88,118,165,205 --radius 8`), pinholes filled.
- `walk.png` / `walk.gif`: 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--last` the base). Eye restored as the idle
  (`--radius 10`), pinholes filled, bottom-aligned. Body bob added with `tools/atomotitan_s2_bob.py --phase 11`.

## Run, dash, jump (approved, in the game)

- `run.png` / `run.gif`: 24 PixelLab frames at 24 fps (seed 3, `--last` the base), prompt "fast sprint: body pitched far forward,
  head low and thrust ahead, big bounding strides...". The first roll ("upright pounding strides") barely differed from the walk.
  Not bottom-aligned (the strides' lift stays in). Eye: `fix_eye.py --radius 45`.
- `dash.png` / `dash.gif`: 24 frames at 24 fps (seed 7, `--last` the base): drops into a flat bull-rush and comes back up. Eye:
  `fix_eye.py --radius 45 --offset 15:43,45` (frame 15 tracked onto the body).
- `jump-rise.png` (9 @24, seed 5: three-frame crouch, launch, legs tucked, tail down), `jump-air.png` (4 @8, seed 3, a hang loop on the
  rise's last frame, `--last` itself), `jump-land.png` (7 @24, seed 5, peak to base; frames 1-2, repeats of the peak, cut). All
  bottom-aligned before the eye fix (the raised peak was out of fix_eye's reach), then `fix_eye.py --radius 45`.
  `jump.gif` plays rise, the hang loop twice, landing, idle. Bottom-aligned, so he stays on the ground in the GIF: in the game physics lifts him.

## Crouch and light combo (approved, in the game)

- **Crouch** (`AT3_NATIVE`), second version. The first squashed the legs of PixelLab's lowest frame (the Stage 2 crouch-key rig):
  designer's note, "he needs to bend his knees and body, not be put in a hydraulic press". Now a real pose: PixelLab
  `/animate-with-skeleton-v3` from the base (pasted at y=64 in 256x256) with 8 scripted skeletons from
  `tools/atomotitan_s3_crouch_poses.py 34 6 30 8 22`: feet planted, hips down 34px and back 6, knees solved by 2-bone IK so they fold
  forward, chest and arms down 30 and forward 8, head down 22. PixelLab follows about half of it (and of a 22px version, only 12%), so
  the skeleton overshoots on purpose. Seed 2 (seed 1 went to 83px): 100px to 80px, haunches down, knees forward, body leaning out over
  them, jaws closing. `crouch-down.png` 8 @22, `crouch.png` a 4-frame breathing hold @6 on the low pose (PixelLab seed 6, `--last`
  itself), `crouch-up.png` the down strip reversed. Bottom-aligned, eyes via `fix_eye.py --radius 30`.
- **Attack base:** the Stage 3 base shifted to x=20 (`AT3_LEFT={scale:142/256,anchor:20+128*142/256}`), 94px in front of the snout.
- **Light 1, double claw swipe** (`light1.png`, 8 @20, impact 4): seed 4, `--last` itself. Both arms up high (2-3), then a lunging rake.
- **Light 2, chomp** (`light2.png`, 12 @24, **impact 8**): seed 2 (seed 1 painted magenta speed streaks tangled into the plates). Rears
  back with the jaws gaping up (1-5), lunges open (6-7), snaps shut on 8, pulls back. The reared head was out of `fix_eye.py`'s reach and
  `atomotitan_eye.py` found mouth pixels, so the eye is painted by hand on 1-7 (2px, ~13px behind the snout under the skull line).
- **Light 3, tail smack** (`light3.png`, 13 @20, impact 3): impact pose (`light3-key.png`) from
  `tools/atomotitan_s2_tailswing.py --pivot 92 --split 86 --hipy 150 --tail-top 143 --stub 70` frame 6, rump rounded with
  `tools/atomotitan_s2_rump.py --cx 92 --cy 162 --rx 14 --ry 18 --cut 86`, and the lowest back plate's cut bottom (sliced at row 143)
  outlined. Strip: rest, wind-up x2 (seed 4 frames 1-2; frame 3 painted an orange swoosh), impact x2, recovery x8 (seed 1, key to base).
- GIFs: `crouch.gif` (idle, down, hold, up, idle), `light1/2/3.gif`, and `light-combo.gif` (the three hits back to back).

## Heavy, charged tail swing (approved second version, in the game)

First version (rigged raise with `atomotitan_s2_tailraise.py`) rejected: the raised tail hid behind the big plates, the rotated plates
turned into a sawtooth, the rig cut the back foot's toes off with the tail, and the slam was a hard cut. All PixelLab now, no rig:
- Raised key (`heavy-rear.png`'s last frame): PixelLab seed 2, a free 8-frame "heaves the thick tail up high behind" from the x=20 base,
  last frame: the tail arched up high behind him, above the plates. (Its path spun him to the camera, so only its last frame is used.)
- `heavy-rear.png` 5 @10: seed 1, x=20 base to that key ("slowly lifts the thick tail up high behind the body", no "twist" wording).
- `heavy-hold.png` 4 @10: seed 1 strain loop on the key.
- `heavy-slam.png` 13 @16, **impact frame 3**: seed 1 from the key to the tail smack's impact pose (frames 1-3: the tail swinging
  down and round to the front), the impact pose x2, then the tail smack's 8-frame recovery. A free slam to the base (seed 1) painted
  explosions and sparks and was dropped.
- Eyes via `fix_eye.py --radius 30`; feet checked on every frame. `heavy.gif`: rest, heave, strain x3, slam, rest.

## Tail smack impact redraw (approved, in the game as light3 / heavySlam)

The rigged impact pose (rotated tail, sliced plate) is replaced with one PixelLab drew:
- Impact key: frame 4 of a free 8-frame "sweeps the long thick tail forward under the body so the tail tip lashes out in front of the
  feet" from the x=20 base (seed 1): wide planted stance, the tail lashed out long in front. Its frames 2-3 are the swing into it.
- Recovery: seed 1, key to the x=20 base, 8 frames (the tail draws in under him and comes back out behind).
- `light3-v2.png` 13 @20, impact frame 3: rest, swing x2, impact x2, recovery x8 (same timing as the current light 3).
- `heavy-slam-v2.png` 13 @16, impact frame 3: seed 1 from the heavy's raised key to the new impact key (the tail comes down, then whips
  round under him), the impact x2, the same recovery.
- Eyes via `fix_eye.py --radius 30` on every frame. Previews: `light3-v2.gif`, `heavy-v2.gif` (rest, heave, strain x3, slam, rest).

## Stomp (approved, in the game)

`stomp.png` 13 @16, `AT3_NATIVE`, **impact frame 8** (Stage 2's timing): PixelLab seed 4, 12 frames from the crouch hold's first frame
to the base ("rises up out of the crouch, lifts the near hind foot high, then stamps it down hard onto the ground, then settles into
standing"). He rises (1-4), lifts the front foot high (5-7), stamps on 8, settles. Seeds 1-3 lifted the foot less (seed 1 squashed
flat after the stamp). PixelLab buried the stamping foot in a dust puff on 8 and streaked dust round it on 9: specks removed (max 60)
and frame 10's clean planted foot grafted onto 8 (+3px) and 9 (+2px) to line up with each leg. Eyes via `fix_eye.py` on 2-12 (0 is the
crouch hold as it is; 1 kept PixelLab's eye). Bottom-aligned, pinholes filled. `stomp.gif`: crouch hold, stomp, base.

## Butt slam (approved, in the game)

All PixelLab, no rig (Stage 2's key was a tail rig):
- `dive.png` 4 @24, `AT3_NATIVE`: a free 8-frame "in mid-air leans back into a sitting pose, curls the thick tail forward underneath the
  body like a spring seat, legs tucked up in front, dropping seat-first" from the jump's hang frame lifted 40px (as Stage 2), seed 3,
  frames 2/4/6/8: he tips back and ends sat on the tail curled under him, legs out front. Seeds 1, 2 and 4 balled him up.
- `slam-land.png` 8 @16, `AT3_NATIVE`: that seat pose set on the ground, then seed 4 to the base ("rocks forward off the curled tail,
  swings the legs down under the body, plants both feet, then pushes up to standing while the tail uncurls out behind"), frames
  0, 2-8. The first landing prompt ("thuds down seat-first ... stands up", seeds 1-3) sat still and snapped up in one frame.
- Eyes: PixelLab kept them on dive 0-3 and landing 0-4 (1px ones widened to 2px); `fix_eye.py` on landing 5-7. Its pastes on the
  seated frames landed on the thigh, so those use the raw art.
- `butt-slam.gif`: base, jump, hang, dive, the seated drop, landing, base.

## Bite grab and carry (approved, in the game)

- `grab.png` 9 @22, `AT3_LEFT`, `bite`: Stage 2's method. Key: PixelLab image edit of the x=20 base cropped at row 88 (seed 1; seed 2
  painted dirt), "head lowered all the way down to the street ahead of its front feet, jaws wide open". Dip: seed 1 base to key
  (frames 0-4, jaws open on 3-4); lift: seed 1 key to base, "snaps the jaws shut ... lifts the head back up" (frames 5-8, shut from 5).
  Bottom-aligned. Eyes: PixelLab's own on 0 and 4-7 (frame 7's widened to 2px), `fix_eye.py` on 1 and 8, its dull orange ones
  recoloured on 2-3 (`fix_eye.py`'s pastes on the bent-over frames landed on his back).
- `hold`: grab holds the bite spot (154,177) on 0-4, then the jaws by hand: (153,170) (157,152) (157,129) (150,109). `carry` and
  `carryWalk` reuse Stage 3's own idle and walk, `hold` = his eye + (3, 7) per frame (inside the open mouth, as on Stage 2); they
  were borrowing Stage 2's idle and walk art.
- Walk frame 9 was missing its eye (empty socket) in the approved walk; painted back at (184-185, 101).
- `grab.gif`: base, grab, carry idle x2, carry walk, with a stand-in car at the hold points (the game draws the real prop).

## Throw (approved, in the game)

`throw.png` 8 @18, `AT3_LEFT`, Stage 2's recipe. Key: PixelLab image edit of the x=20 base cropped at row 88 (seed 1), "head tossed
sharply up and back, snout pointing up at the sky, jaws wide open, body leaning back" (no "throw"/"fling" words). In: seed 1 base to
key, frames 1-4 (head dips on 1-2, whips up on 3, the toss on 4); seeds 2 and 3 were no better (3 never dipped). Its frame 3 painted
detached swoosh arcs, removed with `remove_specks.py` (only that frame touched). Out: seed 1 key to base, frames 1-4. Eyes:
`fix_eye.py` on frames 0 and 7, PixelLab's dull eye pixels recoloured on 1-4, its own on 5-6. `throw.gif`: carry idle, throw (the stand-in car leaves on the toss), base.

## Climb (approved, in the game)

Stage 2's v3 method (he climbs face up, belly, hands and feet on the wall):
- `climb.png` loop 8 @13, `AT3_NATIVE`: PixelLab /animate-with-skeleton-v3 from jump-air frame 0 at y=64, the Stage 2 climb poses as
  they are (`tools/atomotitan_s3_climb_poses.py`; the Stage 2 joints fit the Stage 3 hang frame), seed 2, same action prompt. Every
  frame's wall side reaches x 191-192 (seed 1 pushed 3px into the wall, seed 3 sat 1-2px off it). PixelLab kept the eye on all 8.
- `climb-grab.png` 5 @20: seed 1, base to the loop's frame 0. Eyes: `fix_eye.py` on 1, dull eye pixels recoloured on 2-3.
- `climb-punch.png` 8 @24, impact frame 5: cling, wind-up (seed 1 of a cling-to-cling punch, frames 1-4: far fist pulled back by the
  head), the impact key (image edit of the cling, seed 1: fist driven straight into the wall at chest height, reaching x 201 like
  Stage 2's 213), then seed 1 key-to-cling frames 2-3. The plain PixelLab punches never extended the arm.
- `climb-mantle.png` 9 @20: seed 1, cling to the base (no ledge lines). Eyes: `fix_eye.py` on 7-8, dull pixels recoloured on 6.
- Anchors as Stage 2 with Stage 3's scale: cling 191 - 24 x 142/120 = 162.6; grab eases 128.0 to 162.6; mantle eases 196.7 to 128.0
  (`mantle()` moves the box 0.6 x 48 x 142/120 = 34.1 frame px onto the roof).
- `climb.gif`: stand, grab, climb with a wall punch, mantle onto the roof, with the anchors applied.

## Fission Beam (approved, in the game)

Stage 2's recipe on the x=20 base (`AT3_LEFT`). No prompt says "beam"; every frame checked for fire-coloured pixels and loose specks
(none: the only yellow is the eye, plus the base's own claw tones on start frame 0).
- Key: image edit of the base cropped at row 88 (seed 4), head level in profile, jaws extremely wide, pasted back at y=88.
- `beam-start.png` 9 @14, impact frame 3: seed 3, base to key ("braces the legs, draws the head back with the jaws shut, then thrusts
  the head forward level and opens the jaws extremely wide"). Frame 3 is head back, jaws shut: the charge pose. Seed 2 painted red
  specks off the jaws; seed 1 opened by frame 3.
- `beam-charge.png` 4 @10: seed 1 strain loop from start frame 3 (`--last` itself). Seed 2 turned his belly to the camera.
- `beam-loop.png` 4 @16: seed 1 recoil shudder, key to key.
- `beam-end.png` 8 @14: seed 5, key to base, first frame dropped. The first prompt (seeds 1-2) held the jaws open and snapped them
  shut in one frame; "slowly closes the jaws a little more each frame..." closes them over three.
- `beam-aim.png` 4 frames for -30/0/+20/+35 degrees, all PixelLab. Image edits hunched him over (down) or gave him a giraffe neck
  (up); the first rig (`atomotitan_s2_headaim.py`) sank the head into his shoulders looking up, so it was dropped. Up: a free
  animation from the key ("keeps the body and legs still and slowly tips the head back..."), seed 1, frame 1 for +20 and frame 2 for
  +35 (later frames stretch the neck and turn him to the camera). Down: a free animation from the key dipping the head (seed 1, frame
  8: he leans forward, snout about level), then from that frame a chin tuck (seed 1, frame 1; later frames shut the jaws). Level is
  the key. Feet stay on row 191 in all four. Eyes: PixelLab's on down and level; painted on +20 at its dull eye pixel (145,93) and on
  +35 behind the upper jaw (142,88).
- `ranged-stand.png` 13 @18, impact 5: start 0,2,4,6,8, loop 0-3, end 1,3,5,7.
- Eyes: PixelLab's dull ones on start 1-4, end 6-8 (strip frames 5-7) and all charge frames; the yellow eye placed by template-matching
  the head against a frame that has it (start frame 0, the key, start frame 3 for the charge) and checked zoomed.
- Mouth points (front of the jaw gap): start (155,112); loop (155,112) (154,111) (154,112) (153,111); aims (159,124) (155,112)
  (153,104) (150,96).
- `beam.gif`: charge (start to frame 3, charge loop), release, fire loop, an aim sweep, end, then the ranged shot. The magenta line is
  a stand-in from the mouth points; the game draws the real beam.

## Atom Rave (approved, in the game)

Stage 2's recipe on the x=20 base (`AT3_LEFT`), all PixelLab:
- Crunch key (`ult-crunch-key.png`): image edit of the crouch hold's first frame shifted to x=20, cropped at row 88 (seed 1): "low on
  its haunches, torso curled forward over its knees like a crunch, back arched high, head tucked down". Seed 2 put the snout on the
  ground; 3-4 were taller.
- `ult-charge.png` 9 @18: seed 1, base to the crunch key (seed 2 dropped in one frame, seed 3 painted specks).
- `ult-roar.png` 4 @16, impact 3: crunch to the throw key. The first prompt jumped from the crouch to upright in one frame on every seed;
  "rises step by step out of the crouch: first lifts the chest..." (seed 2, 8 frames) rises cleanly, cut to frames 4, 6, 7, 8.
- `ult-pound.png` 4 @12: seed 1 tremble loop on the throw key.
- `ult-settle.png` 5 @12: the approved throw strip's frames 4-7 (its way out, eyes already fixed) plus the base.
- Eyes: template-matched from the base on charge 1-2 and from the throw key on roar 3 and pound; PixelLab's dull eye pixels
  recoloured on charge 3-4 and roar 2.
- Beams (`RAVE_BEAMS_S3`, frame px on the roar key, head thrown straight up): plates (92,150) (100,137) (112,124) (125,113) (140,112),
  jaws (154,96) = the eye + (8,-7) aimed at -65, tail tip (50,168).
- `rave.gif`: `tools/atomotitan_s3_rave_preview.py`, the strips with the game's plate glow, beams and final flare at the game's timing.
