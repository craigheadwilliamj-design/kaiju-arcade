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
- `grab.png` / `.gif`: `grab`, 9 frames at 22 fps, `AT2_LEFT`, `bite`. Key `grab-key.png`: image edit of the x=20 base cropped at
  row 88 (seed 2), head down to the street ahead of the front feet. Dip: PixelLab seed 2 base to key (frames 0-4); lift: seed 2
  key to base with the jaws shut (frames 1-4). Jaws open on frame 4, shut by frame 6. `hold` points and the carry offsets get
  measured when it is wired in.
- `throw.png` / `.gif`: `throw`, 8 frames at 18 fps, `AT2_LEFT`. Key `throw-key.png`: image edit of the row-88 crop (seed 1, a
  prompt with no "throw"/"fling" words: those painted fire). In: seed 1 base to key (frames 1-4: dip, whip up); out: seed 1 key to
  base (frames 1-4). Eyes fixed on 6-7, painted on 0 and 4.
- Atom Rave (`atom-rave.gif`, no beams drawn), all `AT2_LEFT`: `ult-charge.png` 9 frames at 18 fps (PixelLab seed 1, x=20 base to
  the crouch hold's first frame shifted 36px left); `ult-roar.png` 4 at 16, impact 3 (seed 1, hunch to the throw key, frames 1-4);
  `ult-pound.png` 4 at 12 (seed 1, tremble loop on the throw key); `ult-settle.png` 5 at 12 (the throw's out strip frames 1-4 plus
  the base). Eyes painted on charge 1-5 and settle 0 and 3. To wire it in, Stage 2 needs its own `RAVE_BEAMS` plate, jaw and tail
  points (game.ts) and per-frame `mouth` on roar and pound.
