# Atomotitan Stage 2 drafts (awaiting review)

Candidate strips made overnight. None of these are registered in `SPRITES`; each waits for the designer's OK before it moves to
`public/assets/` and gets wired in (docs/ATOMOTITAN_KIT.md workflow).

- Atom Rave (`atom-rave.gif`, no beams drawn), all `AT2_LEFT`. v2 after review (v1 just scrunched down): the charge folds him
  forward like a crunch. Key `ult-crunch-key.png`: image edit of the x=20 base cropped at row 88 (seed 2), back arched, chest over
  the belly, head tucked low. `ult-charge.png` 9 frames at 18 fps (PixelLab seed 1, base to the crunch key). `ult-roar.png` 4 at
  16, impact 3 (seed 3, crunch to the throw key, frames 1-4; "explosively" in the prompt painted energy blasts). `ult-pound.png` 4
  at 12 (seed 1, tremble loop on the throw key); `ult-settle.png` 5 at 12 (the throw's out strip frames 1-4 plus the base). To wire
  it in, Stage 2 needs its own `RAVE_BEAMS` plate, jaw and tail points (game.ts) and per-frame `mouth` on roar and pound.
