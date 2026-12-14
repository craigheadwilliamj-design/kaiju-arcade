# Atomotitan Stage 2 crouch redo (approved, in the game with the regenerated stomp)

The crouch in the game squashed the legs of PixelLab's lowest frame (`tools/atomotitan_s2_crouch_key.py`): a hydraulic press, not a
crouch (designer). This is the Stage 3 method: PixelLab `/animate-with-skeleton-v3` from the base pasted at y=64 in 256x256, with 8
scripted skeletons from `tools/atomotitan_s2_crouch_poses.py 34 6 30 8 22` (feet planted, hips down and back, knees folded forward by
2-bone IK, chest and head down and forward). Seed 2 (seed 1 curled the tail up): 98px to 71px, haunches down, knees forward, tail out
along the street.

- `crouch-down.png` 8 @22 (was 7), `crouch.png` a 5-frame breathing hold @6 (was 4; PixelLab seed 3 on the low pose: seeds 6 and 1
  twitched the head; its 4-frame cut popped at the loop), `crouch-up.png` the down strip reversed. Bottom-aligned, eyes via
  `fix_eye.py --ref atomotitan-s2.png --region 85,120,170,205 --radius 35`.
- `crouch.gif` the new one (idle, down, hold, up, idle); `crouch-old.gif` the one in the game now, for comparison.
- Knock-on: the Stage 2 stomp (`atomotitan-s2-stomp.png`) was generated from the old crouch hold's first frame, and a stomp starts from
  the crouch, so with this crouch the stomp's first frame jumps from the new low pose to the old squashed one. It needs regenerating
  from the new hold: done, `stomp.png` (impact frame 8, see the kit doc).
