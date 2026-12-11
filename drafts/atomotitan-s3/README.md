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
