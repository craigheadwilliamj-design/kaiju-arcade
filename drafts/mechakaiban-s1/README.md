# MechaKaiban Mark I drafts

Approved and in the game: combo A as the idle (`public/assets/mechakaiban-s1-idle.png`) and the walk
(`public/assets/mechakaiban-s1-walk.png`). The rest stay here for reference.

Not registered in `SPRITES`; each waits for the designer's OK before it moves to `public/assets/` and gets wired in
(docs/MECHAKAIBAN_KIT.md workflow). GIFs are 2x on a slate backdrop.

- `idle.png` / `idle.gif`: 8 frames at 8 fps, PixelLab seed 0. Rejected: he breathes and flexes like flesh.
- `idle-rig.png` / `idle-rig.gif`: 16 frames at 8 fps, rigged from the base (`tools/mechakaiban_s1_idle_rig.py`): 1px suspension settle,
  reactor pulse, fin stripes lighting in sequence, eye flicker. Nothing flexes.
- `idle-machine-pixellab-s1.png`: PixelLab re-roll, seed 1, prompted as a rigid robot (8 frames). It still redraws him a little each frame.
- `idle-A-pixellab-lights.*`: combo A, that re-roll looped twice (16 frames, 8 fps) with the rig's lights on top
  (`mechakaiban_s1_idle_rig.py --motion`).
- `idle-B-rig-parts.*`: combo B, the rig (`--parts`) plus stiff 1px moves: the head ticks up then forward, then each fist clenches.
- `walk.png` / `walk.gif` (designer: "SO good"): 24 frames at 20 fps, PixelLab seed 4, `--last` the base so it loops.
