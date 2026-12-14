#!/usr/bin/env python3
"""Sargathoth Stage 3's Kelp Line strips (line-start 6 frames, line-hold 4, line-reel 8; 256x192, the SG3_LEFT layout: the base moved 28px
left) from PixelLab PixMiniMax clips (tools/pixellab_animate.py), at Stage 1 timing, and where the rope leaves his arm for the in-game
strand (SARG.lineClawStage[3] / lineDropStage[3]). His near hooked arm stretches out into the rope itself:
  line-start: the arm curls up and back, flings forward and stretches into a long thick kelp rope down to the street off the right edge.
  line-hold:  the rope held taut out of the arm, quivering (loop).
  line-reel:  he yanks it back: the rope whips up into an S, coils back into the arm and the arm flops back into its arch.
The strand's far end is drawn in game (drawLine in src/game.ts), so the strips run to the right edge; only the left edge, the top and the
feet (row 191) are kept clear.
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it is gooey and stretchy"
  start: left.png -> ?, --frames 8 --seed 4, --pose "facing right, a heap of slime on four kelp legs with two hooked arms raised",
    "the near hooked arm on the right swings back, then flings forward and stretches out into a very long thick kelp rope that lashes straight out low along the ground to the right edge of the picture, uncoiling to full length, the arm ending stretched forward low, the rope running off the right edge along the ground; the body and legs stay planted; the rope is kelp strands, no swoosh, no motion streaks, no effects"
    (seeds 0-2 and 5 swung a swoosh arc first). Its last frame, the rope fully out, is ext.png. Then with
    P="facing right, the near arm stretched forward low into a long thick kelp rope that runs along the ground off the right edge":
  hold: ext -> ext, --frames 4 --seed 1, "the long thick kelp rope stretched out of its near arm is held taut and quivers and trembles slightly, the arm straining; the body and legs stay still; tiny movement only, no effects"
  reel: ext -> left.png, --frames 8 --seed 0, "it yanks the long kelp rope back hard: the rope whips back toward the body and shrinks and coils back up into the near arm until it is gone, and the arm flops back up into its raised hooked arch; the body lurches back with the pull, legs planted; gooey, no swoosh, no motion streaks, no effects"
Snap each (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png), then
  python3 -I tools/sargathoth_s3_line.py start-snap.png hold-snap.png reel-snap.png public/assets/sargathoth-s3.png out-dir
keeps start 2-7 (0-1 barely move off the base),
(the reel's lurch clips the far arm on the left edge for two frames, up to 13 rows: accepted) hold 0-3 (frame 4 is frame 0 again), reel 1-8 (the last set to the base exactly), drops
detached flecks under 20px and prints where the rope leaves the arm on the hold loop and where it crosses the frame's right edge.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
start_p, hold_p, reel_p, base_p, out = sys.argv[1:6]; FW, FH, SHIFT = 256, 192, 28
ANCHOR, K = 8 + 128 * 184 / 256, 120 / 184   # SG3_LEFT origin column; frame px -> world units at stage scale 1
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
    if k > 1: sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 20])] = 0
    return f

s, h, r = load(start_p), load(hold_p), load(reel_p)
assert (len(s), len(r)) == (9, 9) and len(h) >= 4, 'expected start 9, hold 4+, reel 9 frames'
reel = [clean(f) for f in r[1:9]]; reel[-1] = left.copy()
strips = {'line-start': [clean(f) for f in s[2:8]], 'line-hold': [clean(f) for f in h[:4]], 'line-reel': reel}
for name, fs in strips.items():
    for i, f in enumerate(fs):
        m = f[..., 3] > 0; rows = np.nonzero(m.any(1))[0]
        # the reel's backward lurch pushes the far arm a few rows past the left edge on two frames (13 rows of column 0 at most): accepted
        assert m[:, 0].sum() <= (16 if name == 'line-reel' else 0), f'{name} frame {i}: runs off the left edge'
        assert not m[0].any() and rows.max() == FH - 1, f'{name} frame {i}: on the top edge or off the ground'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True)
    print(name, len(fs), 'frames; rightmost px', [int(np.nonzero(f[..., 3].any(0))[0].max()) for f in fs])

# Where the rope leaves the arm on the hold loop: walking in from the right edge the rope is a thin diagonal band; the first column that
# gets thick (28+ rows: the rope itself is 16-24) is the arm.
for n, f in enumerate(strips['line-hold']):
    a = f[..., 3] > 0; edge = np.nonzero(a[:, -1])[0]; x = FW - 1
    while x > 0 and a[:, x].sum() < 28: x -= 1
    print(f'line-hold frame {n}: arm at frame ({x}, {int(np.nonzero(a[:, x + 3])[0].mean())}), rope leaves the frame at rows {edge.min()}-{edge.max()}')
a = strips['line-hold'][0][..., 3] > 0; x = FW - 1
while a[:, x].sum() < 28: x -= 1
y = int(np.nonzero(a[:, x + 3])[0].mean())
print(f'SARG.lineClawStage[3] = [{round((x - ANCHOR) * K)}, {round((FH - 1 - y) * K)}]; lineDropStage[3] = {round((FW - 1 - ANCHOR) * K)} (the frame edge)')
