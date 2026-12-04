#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's walk and run after PixelLab redraws the rig (256x192, SG2_NATIVE, 8 frames each, Stage 1 timing).
The motion comes from tools/sargathoth_s2_rig.py (floppy arms on a lagged wave out to the claws, the mound sloshing as goo on a pedal
wave); PixelLab only redraws it clean, as Stage 3's walk and run (tools/sargathoth_s3_walk.py):
  python3 -I tools/sargathoth_s2_rig.py public/assets/sargathoth-s2.png rig.png walk      (or run)
  python3 tools/remove_specks.py rig.png rig-c.png 256 4   (writes nothing when there is nothing to remove: then copy rig.png)
  python3 tools/pixellab_edit_animation.py rig-c.png pl.png "clean up the pixel art: crisp dark outlines and clean kelp fronds, keep the exact pose, arm and claw positions, design and colours of every frame" --palette public/assets/sargathoth-s2.png --seed 0
  python3 -I tools/snap_palette.py pl.png public/assets/sargathoth-s2.png pl-snap.png
  (/edit-animation-v2, 4 frames a request: 30 generations a strip.) The redraw closes the tears the warp leaves where the arms meet the trunk.
Carry-walk is the same pipeline on the held pose (SG2_LEFT, frame 0 of public/assets/sargathoth-s2-carry.png, the claw raised
overhead with the prop): python3 -I tools/sargathoth_s2_rig.py held.png rig.png carry, the same redraw and snap, then this with
carry-walk. It also prints the hold points for src/presentation.ts (the prop's bottom-centre in the raised claw, measured as
tools/sargathoth_s2_grab.py measures the carry's; run that afterwards to check they meet the carry's).
Usage: python3 -I tools/sargathoth_s2_walk.py pl-snap.png public/assets/sargathoth-s2.png out-dir walk|run|carry-walk [rig.png]
Drops detached chips under 20px, lines each frame's mound up with the rig's (row 191 without a rig), checks the palette and edges,
and writes out-dir/sargathoth-s2-<name>.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
clip, base_p, out = sys.argv[1:4]; name = sys.argv[4] if len(sys.argv) > 4 else 'walk'; FW, FH = 256, 192
N = {'walk': 8, 'run': 8, 'carry-walk': 8}[name]
MINCHIP = 20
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
    rows = np.nonzero(f[..., 3].any(1))[0]; cols = np.nonzero(f[..., 3].any(0))[0]
    assert cols.max() < FW - 1 and rows.min() > 0, f'frame {i} touches the frame edge'
    assert f[:, 0, 3].astype(bool).sum() <= (6 if name == 'carry-walk' else 0), f'frame {i} runs off the left edge'
    print(f'frame {i}: moved {d:+d}px' if d else f'frame {i}: feet in place')
Image.fromarray(a).save(f'{out}/sargathoth-s2-{name}.png', optimize=True); print(name, a.shape)
if name == 'carry-walk':   # hold points, as tools/sargathoth_s2_grab.py's fist(): the topmost art right of x 95 is the raised claw
    def fist(f):
        m = f[..., 3] > 0; m[:, :95] = False; t = int(np.nonzero(m.any(1))[0].min())
        xs = np.nonzero(m[t:t + 10])[1]; return [int(round((xs.min() + xs.max()) / 2)), t + 12]
    print('carryWalk hold', [fist(a[:, i * FW:(i + 1) * FW]) for i in range(N)])
