#!/usr/bin/env python3
"""Assemble Sargathoth Stage 3's walk (8 frames, 256x192) from a PixelLab clip. The art is PixelLab's (tools/pixellab_animate.py,
PixMiniMax); only the checks and the write are done here. He creeps like a giant tick: the big side arches stay arched and step
forward in turn, the centre leg shuffles, the body sways and bobs low between them, feet stay on row 191.

Input: public/assets/sargathoth-s3.png (the SG3_NATIVE base) as first and last frame, with
  SUBJ="a colossal kelp monster with a wrecked ship on its back, pink crystals, net, buoys and orange chain, a round toothed lamprey mouth and green eyes; it walks on its big arched side limbs and a thick centre leg, like a giant tick"
  POSE="facing right, low and wide, standing on its arched kelp legs"
  MOT="slow heavy creeping walk cycle in place, like a giant spider or tick: the big arched limbs on each side are legs, they stay arched and only lift a little off the ground and step forward one at a time, then plant; the body sways and bobs low between them; nothing is raised overhead; no motion streaks, no particles"
  python3 tools/pixellab_animate.py public/assets/sargathoth-s3.png w4.png "$MOT" --frames 8 --seed 4 --subject "$SUBJ" --pose "$POSE" --last public/assets/sargathoth-s3.png
  It comes back with 8 frames (input + 7; the closing frame matched the input and was dropped), so the strip loops on the base.
  Without --last and with a plainer prompt (seeds 0-2) PixelLab turned the side arches into arms and flexed them overhead, and never
  came back to the base. Seed 3 drew stray streak pixels; seed 5 floated the whole body 5px off the ground for half the cycle.

Then snap onto the base's 64 colours and drop specks (none on seed 4):
  python3 -I tools/snap_palette.py w4.png public/assets/sargathoth-s3.png w4-snap.png
  python3 tools/remove_specks.py w4-snap.png w4-clean.png
Usage: python3 -I tools/sargathoth_s3_walk.py w4-clean.png public/assets/sargathoth-s3.png out-dir
Writes out-dir/sargathoth-s3-walk.png. PixelLab kept the base's size and placement, so the strip uses SG3_NATIVE.
"""
import sys, numpy as np
from PIL import Image
clip, base_p, out = sys.argv[1:4]; FW, FH, N = 256, 192, 8
a = np.asarray(Image.open(clip).convert('RGBA'))
base = np.asarray(Image.open(base_p).convert('RGBA'))
assert a.shape == (FH, FW * N, 4), f'expected {N} frames of {FW}x{FH}, got {a.shape}'
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}
m = a[..., 3] > 0
assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, 'run tools/snap_palette.py first'
for i in range(N):
    f = a[:, i * FW:(i + 1) * FW, 3] > 0; rows = np.nonzero(f.any(1))[0]; cols = np.nonzero(f.any(0))[0]
    assert rows.max() == FH - 1, f'frame {i} lifts off the ground (bottom row {rows.max()})'
    assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0, f'frame {i} touches the frame edge'
assert (a[:, :FW] == base).all(), 'frame 0 should be the base (the clip starts on the input frame)'
Image.fromarray(a).save(f'{out}/sargathoth-s3-walk.png', optimize=True); print('walk', a.shape)
