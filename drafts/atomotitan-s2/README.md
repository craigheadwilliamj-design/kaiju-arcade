# Atomotitan Stage 2 drafts (awaiting review)

Candidate strips made overnight. None of these are registered in `SPRITES`; each waits for the designer's OK before it moves to
`public/assets/` and gets wired in (docs/ATOMOTITAN_KIT.md workflow).

- Atom Rave (`atom-rave.gif`, no beams drawn), all `AT2_LEFT`: `ult-charge.png` 9 frames at 18 fps (PixelLab seed 1, x=20 base to
  the crouch hold's first frame shifted 36px left); `ult-roar.png` 4 at 16, impact 3 (seed 1, hunch to the throw key, frames 1-4);
  `ult-pound.png` 4 at 12 (seed 1, tremble loop on the throw key); `ult-settle.png` 5 at 12 (the throw's out strip frames 1-4 plus
  the base). Eyes painted on charge 1-5 and settle 0 and 3. To wire it in, Stage 2 needs its own `RAVE_BEAMS` plate, jaw and tail
  points (game.ts) and per-frame `mouth` on roar and pound.
- Climb (`climb.gif`; the grey block is a stand-in wall), all `AT2_NATIVE`, his wall side at frame x 192 on every clinging frame:
  `climb.png` loop 8 frames at 13 fps (`climb-moving.gif`: the wall scrolls at his in-game climb speed, ~196 art px/s at Stage 2;
  13 fps makes each hand travel with the wall while it grips) (PixelLab /animate-with-skeleton-v3 from jump-air frame 0, poses from
  `tools/atomotitan_s2_climb_poses.py`, seed 1, action "climbing up a wall: one arm reaches up while the opposite knee steps up,
  feet pushing against the wall"). v2 after review: the legs had just hung under him; now each knee drives up and the foot plants
  on the wall. `climb-grab.png` 5 at 20 (seed 2, base to the loop's frame 0). `climb-punch.png` 8 at 24, far fist furthest out on
  frame 2 (seed 1, cling to itself). `climb-mantle.png` 9 at 20 (seed 2, cling to the base; seed 1 painted a building). Eyes: red
  pixels next to the yellow ones repainted; hand-painted on grab 1-3 and mantle 1 and 8 (punch 6 has the head behind the arm).
  Wiring needs the anchor measured so the wall side meets the box edge, and the mantle's eased anchor.
