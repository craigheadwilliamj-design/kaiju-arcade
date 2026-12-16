# MechaKaiban Mark I drafts

Approved and in the game: combo A as the idle (`public/assets/mechakaiban-s1-idle.png`), the walk
(`public/assets/mechakaiban-s1-walk.png`) and the light combo picks (`public/assets/mechakaiban-s1-light{1,2,3}.png`). The rest stay here for reference.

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

## Light combo (picks approved and in the game)

PixelLab, 8 frames each from the base shifted to x=20 (106 px in front for the punches), `--last` the shifted base so each ends in
stance. Reactor fixed with `tools/mechakaiban_reactor.py --at 101,95`. Game timing as every kaiju's combo: 24 / 21 / 20 fps.

- Picks, in `light-combo.gif` (game speed) and `light-combo-slow.gif` (8 fps): `light1-seed3` (straight piston jab, back and elbow
  thrusters), `light2-seed3` (overhand: the rear arm swings up and over and drives down), `light3-seed0` (both fists overhead, slammed
  down in front, thruster flames on impact).
- Alternates: `light1-seed0` (the forearm becomes a piston ram; `light1-seed0-piston.gif`), `light2-seed2` (straight cross with a big
  impact star), `light3-seed1` (a lower two-fisted slam).
- Rejected: the first prompt said "hammer punch" and PixelLab handed him a sledgehammer (light 1 seed 1, light 2 seeds 0 and 1). The
  re-prompt says bare fists, no weapons.
