# Atomotitan Stage 1 and 2 tail smack, redrawn in the Stage 3 style (approved, in the game)

All PixelLab, no rig, the same recipe as the approved Stage 3 v2 smack:
- Impact key: a free 8-frame "sweeps the long thick tail forward under the body so the tail lashes out ... in front of the feet" from
  each stage's x=20 attack base (light 3's rest frame). Stage 1: seed 6 frame 5 (prompt adds "long and far ... well past the snout";
  seeds 1-4 curled the tail short). Stage 2: seed 1 frame 5. The two frames before it in that strip are the swing into it.
- Recovery: seed 1, key to the x=20 base, 8 frames (both stages).
- `sN-light3.png` 13 @20, impact frame 3: rest, swing x2, impact x2, recovery x8. (Stage 1's current light 3 is 12 @20, impact 2.)
- `sN-heavy-slam.png` 13 @16, impact frame 3: seed 1 from the heavy's raised key (`heavy-hold` frame 0) to the impact key (the tail
  comes down and whips round under him), the impact x2, the same recovery. (Both stages' current slams are a hard cut, impact frame 1.)
- Eyes via `fix_eye.py --radius 30` against each stage's attack base (Stage 1 `--region 110,146,152,194`, Stage 2 `85,120,132,172`).
- Previews: `sN-light3.gif`, `sN-heavy.gif` (rest, heave, strain x3, slam, rest).
