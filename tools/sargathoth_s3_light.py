#!/usr/bin/env python3
"""Sargathoth Stage 3's Frond Lash light combo (light1-3, 8 frames each, 256x192, the SG3_LEFT layout: the base moved 28px left so the
arms have room to reach) from PixelLab PixMiniMax clips (tools/pixellab_animate.py), at Stage 1 timing. He fights with his two hooked
kelp arms, which stay floppy ropes of kelp:
  light1: hook swipe: the near arm whips up, swings down and rakes its hook along the street in front, then flops back into its arch.
  light2: backhand: the far arm sweeps across in front of the body at chest height, hook reaching out to the right, and pulls back.
  light3: kelp whip: the near arm ropes out very long low along the street, the hook snapping at the end, then curls and reels in.
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it is gooey and stretchy"
  POSE="facing right, a heap of slime on four kelp legs with two hooked arms raised"   L=left.png (the base moved 28px left)
  light1: --frames 8 --seed 6, "hook swipe: the near hooked arm on the right, a thick floppy rope of kelp strands, swings forward and down and rakes its hook along the ground in front, then flops back up into its raised arch; the arm is drawn as kelp strands in every frame, never a solid smear or crescent; no swoosh, no motion blur, no effects"
  light2: --frames 8 --seed 4, "backhand: the far hooked arm on the left, a thick floppy rope of kelp strands, swings round in front of the body at chest height, low and flat, hook reaching out to the right, then flops back to its raised arch; never above its head; the arm is drawn as kelp strands in every frame, never a solid smear or crescent; no swoosh, no motion blur, no effects"
  light3: --frames 8 --seed 1, "whip lash: the near hooked arm on the right stretches out very long like a rubbery kelp whip and lashes straight forward low over the ground to the far right, the hook snapping at the end, then the hook curls and the arm reels back in to its raised arch; gooey, no swoosh arcs, no motion streaks, no effects"
  e.g. python3 tools/pixellab_animate.py $L l1.png "<light1 prompt>" --frames 8 --seed 6 --subject "$SUBJ" --pose "$POSE"
  (Plainer "swipe" and "backhand" prompts, seeds 0-3, turned the arm into big solid swoosh crescents; without "never above its head"
  the backhand swung up off the top of the frame. light1 seed 6 still draws the hook as a thin arc on its downswing frame: it's the arm.)
Snap each (python3 -I tools/snap_palette.py lN.png public/assets/sargathoth-s3.png lN-snap.png), then
  python3 -I tools/sargathoth_s3_light.py l1-snap.png l2-snap.png l3-snap.png public/assets/sargathoth-s3.png out-dir
keeps light1 0-7 (the clip is the input + 7), light2 0-6 and then the base (its clip ends flinging the arm up overhead, which would pop
into the next move), light3 1-8 (the input + 8: the whip starts on the press), drops specks under 5px, and writes
out-dir/sargathoth-s3-light{1,2,3}.png, printing how far each strip reaches (its rightmost pixel) for SARG.lashReachStage[3].
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
l1, l2, l3, base_p, out = sys.argv[1:6]; FW, FH, SHIFT = 256, 192, 28
base = np.asarray(Image.open(base_p).convert('RGBA'))
left = np.zeros_like(base); left[:, :-SHIFT] = base[:, SHIFT:]
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}

def load(p):
    a = np.asarray(Image.open(p).convert('RGBA'))
    assert a.shape[0] == FH and a.shape[1] % FW == 0, f'{p}: expected 256x192 frames'
    m = a[..., 3] > 0
    assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, f'{p}: run tools/snap_palette.py first'
    return [a[:, i * FW:(i + 1) * FW].copy() for i in range(a.shape[1] // FW)]

def clean(f):
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1: sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 5])] = 0
    return f

a, b, c = load(l1), load(l2), load(l3)
assert (len(a), len(b), len(c)) == (8, 9, 9), 'expected clips of 8, 9 and 9 frames'
strips = {1: [clean(f) for f in a], 2: [clean(f) for f in b[:7]] + [left.copy()], 3: [clean(f) for f in c[1:9]]}
for n, fs in strips.items():
    reach = []
    for i, f in enumerate(fs):
        m = f[..., 3] > 0; cols = np.nonzero(m.any(0))[0]; rows = np.nonzero(m.any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0 and rows.max() == FH - 1, f'light{n} frame {i}: off the ground or on the frame edge'
        reach.append(int(cols.max()))
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-light{n}.png', optimize=True)
    print(f'light{n}: rightmost px per frame {reach}, farthest {max(reach)}')
