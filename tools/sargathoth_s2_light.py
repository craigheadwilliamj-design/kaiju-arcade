#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Frond Lash light combo (light1-3, 8 frames each, 256x192) from three PixelLab clips, snap them onto the
base's palette, clean them and print where the claw reaches on each frame. The art is PixelLab's (tools/pixellab_animate.py, PixMiniMax);
only the frame picking, palette snap, cleanup and measuring are done here. Stage 2 fights with his arms, not crown tentacles:
  light1: near-claw rake: the forward arm lifts, comes down over the top and rakes the street in front, then drags back.
  light2: far-arm backhand: the chain-wrapped arm winds up behind the trunk, sweeps round in front at chest height (chain trailing), settles.
  light3: kelp-blade whip: the near arm lashes out long with net trailing off the claw, then curls the claw and pulls back in.

Input: tools/sargathoth-s2-left.png (the S2 base shifted to x=8, the SG2_LEFT layout) as first.png for all three clips, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
  POSE="facing right, slumped forward, standing on its heaped base"
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png l1.png "quick claw swipe: the near clawed arm on the right draws back, then rakes forward and low across the ground in front, claws spread, then recovers to the starting pose; the base stays planted; no motion streaks, no flying debris" --frames 8 --seed 2 --subject "$SUBJ" --pose "$POSE"
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png l2.png "backhand swing: the far arm wrapped in orange chain winds up behind the trunk, then swings round in a wide arc in front of the body at chest height, claws reaching far to the right, then settles back; the base stays planted; no motion streaks" --frames 8 --seed 1 --subject "$SUBJ" --pose "$POSE"
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png l3.png "whip lash: the near clawed arm stretches out very long and lashes forward like a kelp whip, fronds and fishing net trailing, reaching far to the right edge, then curls its claws and pulls back in toward the body" --frames 8 --subject "$SUBJ" --pose "$POSE"
  l1 and l3 come back with 9 frames (input + 8) and l2 with 8 (its last frame matched the input and was dropped). Seeds 0 (l3) drew a
  big smear through the body on l2 and a stray streak on l1, hence the other seeds.

Then snap each clip onto the base's 60 colours (PixelLab drifts outlines to greys):
  for n in 1 2 3; do python3 -I tools/snap_palette.py l$n.png tools/sargathoth-s2-left.png l$n-snap.png; done
Usage: python3 -I tools/sargathoth_s2_light.py l1-snap.png l2-snap.png l3-snap.png tools/sargathoth-s2-left.png out-dir
Writes out-dir/sargathoth-s2-light{1,2,3}.png. PixelLab kept the base's size and placement (the first frame of each clip matches the
input), so the strips use SG2_LEFT; no separate PixelLab preset is needed.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
l1, l2, l3, base_p, out = sys.argv[1:6]; FW, FH = 256, 192
# frames kept: l1/l3 skip the input frame (the swing starts on the press) and keep the 8 generated ones; l2 is all 8 (input + 7).
PICK = {1: (l1, 9, range(1, 9)), 2: (l2, 8, range(0, 8)), 3: (l3, 9, range(1, 9))}
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]
assert (bcols.min(), bcols.max()) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'

def snapped(f):
    m = f[..., 3] > 0; assert (f[..., 3][m] == 255).all(), 'run tools/snap_palette.py on the clip first'
    cols = np.unique(f[m][:, :3], axis=0); assert len(np.setdiff1d(cols.view('V3'), pal.astype(np.uint8).view('V3'))) == 0, 'off-palette colours'
    return f.copy()

def clean(f):
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    # The body, arms, chain and net are one connected shape on every frame; anything detached is a motion streak or kicked-up leaf
    # debris PixelLab added (light1 frames 3-5, up to ~200px), so keep only the largest shape.
    if k > 1:
        sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[lab != int(np.argmax(sz)) + 1] = 0
    return f

for n, (path, count, keep) in PICK.items():
    clip = np.asarray(Image.open(path).convert('RGBA')); assert clip.shape[:2] == (FH, FW * count), (path, clip.shape)
    frames = [clean(snapped(clip[:, i * FW:(i + 1) * FW])) for i in keep]; assert len(frames) == 8
    for i, f in enumerate(frames):
        a = f[..., 3] > 0; cols = np.nonzero(a.any(0))[0]; rows = np.nonzero(a.any(1))[0]
        assert rows.max() == FH - 1, f'light{n} frame {i}: base lifted off row {FH - 1}'
        assert not a[0].any() and not a[:, -1].any(), f'light{n} frame {i}: art touches the top or right edge'
        # light2's wind-up swings the far arm behind him past the left edge for three frames (at most 33 rows of column 0): accepted.
        assert a[:, 0].sum() <= (40 if n == 2 else 0), f'light{n} frame {i}: art runs off the left edge'
    Image.fromarray(np.concatenate(frames, 1)).save(f'{out}/sargathoth-s2-light{n}.png', optimize=True)
    print(f'light{n} rightmost px per frame', [int(np.nonzero(f[..., 3].any(0))[0].max()) for f in frames])
