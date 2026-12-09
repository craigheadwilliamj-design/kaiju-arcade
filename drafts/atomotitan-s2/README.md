# Atomotitan Stage 2 drafts (awaiting review)

Candidate strips made overnight. None of these are registered in `SPRITES`; each waits for the designer's OK before it moves to
`public/assets/` and gets wired in (docs/ATOMOTITAN_KIT.md workflow).

- Atom Rave (`atom-rave.gif`, no beams drawn), all `AT2_LEFT`: `ult-charge.png` 9 frames at 18 fps (PixelLab seed 1, x=20 base to
  the crouch hold's first frame shifted 36px left); `ult-roar.png` 4 at 16, impact 3 (seed 1, hunch to the throw key, frames 1-4);
  `ult-pound.png` 4 at 12 (seed 1, tremble loop on the throw key); `ult-settle.png` 5 at 12 (the throw's out strip frames 1-4 plus
  the base). Eyes painted on charge 1-5 and settle 0 and 3. To wire it in, Stage 2 needs its own `RAVE_BEAMS` plate, jaw and tail
  points (game.ts) and per-frame `mouth` on roar and pound.
- Climb (`climb.gif`, against a stand-in brick wall at frame x 192), all `AT2_NATIVE`. v3 after review: he climbs with his face
  pointed up so his belly, hands and feet press on the wall (every loop frame reaches x 189-191; v1's legs hung, v2's snout held his
  limbs off the wall). `climb.png` loop 8 frames at 13 fps (13 so a gripping hand travels with the wall at his in-game climb speed):
  PixelLab /animate-with-skeleton-v3 from jump-air frame 0, poses from `tools/atomotitan_s2_climb_poses.py`, seed 2, action
  "climbing up a wall: hands and feet gripping the wall, head tilted up looking at the sky, one arm reaches up while the opposite
  knee steps up". `climb-grab.png` 5 at 20 (seed 2, base to the loop's frame 0). `climb-punch.png` 8 at 24: winds the far fist back
  (1-4) and drives it into the wall on frame 5 (seed 1, cling to itself). `climb-mantle.png` 9 at 20 (seed 2, cling to the base;
  seed 1 painted ledge lines). Eyes painted on grab 1-3, punch 1-3, mantle 6 and 8. Wiring needs the anchor measured so x 191 meets
  the box edge, and the mantle's eased anchor.
