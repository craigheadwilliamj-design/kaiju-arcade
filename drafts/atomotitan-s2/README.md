# Atomotitan Stage 2 drafts (awaiting review)

Candidate strips made overnight. None of these are registered in `SPRITES`; each waits for the designer's OK before it moves to
`public/assets/` and gets wired in (docs/ATOMOTITAN_KIT.md workflow).

- `stomp.png` / `.gif`: `pound`, 13 frames at 16 fps, `AT2_NATIVE`, impact frame 7. PixelLab seed 2 from the crouch hold's first
  frame to the base. Specks removed (max 60), eyes fixed on 10-12 with `fix_eye.py --only`, frame 9 painted, pinholes filled,
  bottom-aligned.
- `dive.png` (4 frames at 24 fps) and `slam-land.png` (8 frames at 16 fps), `AT2_NATIVE`; preview `butt-slam.gif` (the fall is
  faked). Key `slam-key.png`: the jump's hang frame (jump-air 0) lifted 40px, tail rigged under the rump with
  `atomotitan_s2_tailraise.py --angles=105 --split 118 --px 120 --py 108 --root 40 --tail-top 98 --hipy 110`. Dive: PixelLab seed 2
  from the lifted hang frame to the key, frames 2/4/6/8. Landing: seed 2 from the key set on the ground to the base, frames 1-8,
  bottom-aligned; eyes fixed on 7 (`fix_eye.py`), painted on 5-6.
