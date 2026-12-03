#!/usr/bin/env python3
"""Assemble Sargathoth Stage 3's rigged strips after PixelLab redraws them (256x192, SG3_NATIVE): the walk and run (8 frames,
a four-legged diagonal gait) and the jump (rise 6, air 4, land 5).

He walks on four kelp legs (the hooked arches up top are raised arms): back-outer, back-inner, front-inner, front-outer, facing
right. Diagonal pairs step together (back-outer + front-inner, then back-inner + front-outer): each foot lifts clear, swings
forward and plants, the body bobs with each pair.

PixelLab's PixMiniMax walk (tools/pixellab_animate.py, ten seeds over three prompts) could not find his legs in the tangle: it waved
the arms, wobbled the whole body or floated him, but never stepped. So the motion comes from a rig and PixelLab only redraws it,
as on Myrmex Stage 2:
  python3 -I tools/sargathoth_s3_walk_rig.py public/assets/sargathoth-s3.png rig.png
  python3 tools/remove_specks.py rig.png rig-c.png 256 4
  python3 tools/pixellab_edit_animation.py rig-c.png pl.png "clean up the pixel art: crisp dark outlines and clean kelp fronds, keep the exact pose, leg and arm positions, design and colours of every frame" --palette public/assets/sargathoth-s3.png --seed 0
  python3 -I tools/snap_palette.py pl.png public/assets/sargathoth-s3.png pl-snap.png
  (/edit-animation-v2, 4 frames a request: 30 generations for the strip.)
The run is the same pipeline with the rig's run mode (longer, higher strides, body sunk and leaning in, arms streaming back):
  python3 -I tools/sargathoth_s3_walk_rig.py public/assets/sargathoth-s3.png rig.png run
  then remove_specks, the same /edit-animation-v2 prompt (seed 0) and snap_palette as above.
  The long strides tear globs of kelp-slime off the feet (frames 0, 1 and 7, 18-39px each). He's a slime guy: the run keeps them,
  so only specks under 5px go; the walk drops chips under 40px.
The jump strips come from tools/sargathoth_s3_jump_rig.py (rig-jump-rise/air/land.png), each through remove_specks,
/edit-animation-v2 (seed 0) with a prompt that lets it draw the flow, not just clean outlines:
  "clean pixel art of a loose slimy kelp monster in motion: its kelp fronds and slime flow, stream and trail with the motion like wet seaweed and drip; keep the body pose, leg and arm positions, design and colours of every frame; crisp dark outlines"
and snap_palette, then this with the rig strip as the last argument: the feet are lined up with
the rig's (the tucked legs sit above row 191 mid-jump), and jump-land's last frame is the base exactly so it hands off to the idle.
Usage: python3 -I tools/sargathoth_s3_walk.py pl-snap.png public/assets/sargathoth-s3.png out-dir walk|run|jump-rise|jump-air|jump-land [rig.png]
Drops detached chips (see above), lines each frame's feet up with the rig's (row 191 without a rig), checks the palette and edges,
and writes out-dir/sargathoth-s3-<name>.png (SG3_NATIVE: the redraw keeps the base's size and placement).
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
clip, base_p, out = sys.argv[1:4]; name = sys.argv[4] if len(sys.argv) > 4 else 'walk'; FW, FH = 256, 192
N = {'walk': 8, 'run': 8, 'jump-rise': 6, 'jump-air': 4, 'jump-land': 5}[name]
MINCHIP = 40 if name == 'walk' else 5
a = np.asarray(Image.open(clip).convert('RGBA')).copy()
base = np.asarray(Image.open(base_p).convert('RGBA'))
assert a.shape == (FH, FW * N, 4), f'expected {N} frames of {FW}x{FH}, got {a.shape}'
rig = np.asarray(Image.open(sys.argv[5]).convert('RGBA')) if len(sys.argv) > 5 else None
def bottom(f): return int(np.nonzero(f[..., 3].any(1))[0].max())
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}
m = a[..., 3] > 0
assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, 'run tools/snap_palette.py first'
for i in range(N):
    f = a[:, i * FW:(i + 1) * FW]
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < MINCHIP])] = 0
    d = (bottom(rig[:, i * FW:(i + 1) * FW]) if rig is not None else FH - 1) - bottom(f)
    if d > 0: f[:] = np.roll(f, d, 0); f[:d] = 0
    if d < 0: f[:] = np.roll(f, d, 0); f[d:] = 0
    if name == 'jump-land' and i == N - 1: f[:] = base; d = 0
    rows = np.nonzero(f[..., 3].any(1))[0]; cols = np.nonzero(f[..., 3].any(0))[0]
    assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0, f'frame {i} touches the frame edge'
    print(f'frame {i}: moved {d:+d}px' if d else f'frame {i}: feet in place')
Image.fromarray(a).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, a.shape)
