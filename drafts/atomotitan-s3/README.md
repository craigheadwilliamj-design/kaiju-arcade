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

## Crouch and light combo (awaiting review)

- **Crouch** (`AT3_NATIVE`): PixelLab only sank him 9% (100px to 91), so the low key (`crouch-key.png`) is seed 6's lowest frame with
  `tools/atomotitan_s2_crouch_key.py --hip 150 --drop 14`: 77px, a 23% drop like Stage 1. More drop flattened the tail, which lies low on
  this form. `crouch-down.png` 7 @22 (seed 6 base to key, first 7 of 9 frames: frame 6 reaches the key), `crouch.png` a 4-frame
  breathing hold @6 on the key (seed 6), `crouch-up.png` the down strip reversed. Bottom-aligned, eyes via `fix_eye.py`.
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
