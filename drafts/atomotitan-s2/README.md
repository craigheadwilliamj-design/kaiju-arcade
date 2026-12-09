# Atomotitan Stage 2 drafts (awaiting review)

Candidate strips made overnight. None of these are registered in `SPRITES`; each waits for the designer's OK before it moves to
`public/assets/` and gets wired in (docs/ATOMOTITAN_KIT.md workflow).

- Atom Rave (`atom-rave.gif`, no beams drawn), all `AT2_LEFT`. v3 after review (v1 just scrunched down; v2 bent only at the waist): the
  charge folds him at the hips and the waist like a crunch. Key `ult-crunch-key.png`: image edit of the crouch hold's first frame
  (shifted to x=16) cropped at row 88 (seed 1): low on his haunches, torso curled over his knees, back arched, head tucked.
  `ult-charge.png` 9 frames at 18 fps (PixelLab seed 2, base to the crunch key; eyes painted on 1, 2, 4, 5). `ult-roar.png` 4 at
  16, impact 3 (seed 1, crunch to the throw key, frames 1-4; "explosively" in a prompt painted energy blasts). `ult-pound.png` 4
  at 12 (seed 1, tremble loop on the throw key); `ult-settle.png` 5 at 12 (the throw's out strip frames 1-4 plus the base). To wire
  it in, Stage 2 needs its own `RAVE_BEAMS` plate, jaw and tail points (game.ts) and per-frame `mouth` on roar and pound.
- `atom-rave-wiring.patch`: the Stage 2 Atom Rave wiring used for the live beam preview (not applied): the four strips on `AT2_LEFT`
  with per-frame `mouth` (eye + (10, -4) once the head is up), and in game.ts `RAVE_BEAMS_S2` (plates (98,150) (103,135) (107,121)
  (122,108) (137,107), jaws (153,97) aimed at -60, tail tip (40,172)) chosen when `combat.stage===2`, plus AT2_LEFT's headless
  fallback in `ravePoint`. Apply with `git apply` after copying the `ult-*.png` drafts to `public/assets/atomotitan-s2-ult-*.png`.
