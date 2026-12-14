#!/usr/bin/env python3
"""Sargathoth Stage 3's grab and throw (256x192, the SG3_LEFT layout: the base moved 28px left to x 8 so the arm has room to reach) from
PixelLab PixMiniMax clips (tools/pixellab_animate.py), plus the hold points for grab, carry and carry-walk, all at Stage 1 timing.
He carries the prop up on his near (right) hooked arm, cradled on the top of its arch, so carry and carry-walk are his idle and walk
(their floppy arms already sway the prop) with hold points that follow the arch.
  grab:  the near arm stretches like rubber, swings down and reaches far out to the street ahead, the hook drags and curls round the
         prop, hauls it back up and returns to its raised arch (ends exactly on the base, where the carry picks the prop up).
  throw: from the base (the prop leaves on the key press) the hook arm whips up into a huge crescent, lashes far out to the right
         and recoils into its arch.
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it is gooey and stretchy"
  POSE="facing right, a heap of slime on four kelp legs with two hooked arms raised"   L=left.png (the base moved 28px left)
  grab:  python3 tools/pixellab_animate.py $L grab.png "the near hooked arm on the right stretches like rubber, swings down and reaches far out to the ground in front of it, the hook curls around something on the ground, then the arm hauls it back up and returns to its raised arch; the body and legs stay planted; gooey and sloppy, no motion streaks, no effects, no objects drawn" --frames 12 --seed 0 --subject "$SUBJ" --pose "$POSE" --last $L
  throw: python3 tools/pixellab_animate.py $L throw.png "hard overhand fling: the near hooked arm on the right whips forward and down in a big stretchy arc, reaching far out to the right at full stretch, then snaps back and flops up into its raised arch; the body lurches forward with it; gooey and sloppy, no swoosh arcs, no motion trails, no objects drawn" --frames 8 --seed 3 --subject "$SUBJ" --pose "$POSE" --last $L
  (On the base's own layout, x 36, the reaching arm ran off the right edge. Throw seed 0 drew a solid swoosh crescent.)
Snap both (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png), then
  python3 -I tools/sargathoth_s3_grab.py public/assets/sargathoth-s3.png grab-snap.png throw-snap.png out-dir
writes out-dir/sargathoth-s3-{grab,throw}.png (grab: the clip's 12 frames + the base, 13 frames; throw: 8 frames, the last set to the
base) and prints the hold arrays for src/presentation.ts:
  grab: the prop waits on the street where the hook closes on it (frame x of the hook tip on frame 6 less 3) until frame 7, then
        hangs from the hook tip (6px under it, clamped to the street) as it hauls up, then eases onto the arch, ending on the carry's
        first hold (moved 28px left), so grab -> carry never pops.
  carry / carry-walk (SG3_NATIVE, the idle and walk strips next to the base): 6px under the top of the near arm's arch (columns 178-228).
"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
base_p, grab_p, throw_p, out = sys.argv[1:5]; FW, FH, SHIFT = 256, 192, 28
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

def arch(f, x0=178, x1=228):
    sub = f[:, x0:x1, 3] > 0; r = int(np.nonzero(sub.any(1))[0].min()); return [int(round((np.nonzero(sub[r])[0] + x0).mean())), r + 6]

def tip(f):
    m = f[..., 3] > 0; c = int(np.nonzero(m.any(0))[0].max()); return c, int(np.nonzero(m[:, c])[0].mean())

g = load(grab_p); assert len(g) == 12, 'expected the 12-frame grab clip'
grab = [clean(f) for f in g] + [left.copy()]
t = load(throw_p); assert len(t) == 8, 'expected the 8-frame throw clip'
throw = [clean(f) for f in t]; throw[0] = left.copy(); throw[-1] = left.copy()
for name, fs in (('grab', grab), ('throw', throw)):
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0, f'{name} frame {i} touches the frame edge'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, len(fs), 'frames')

def strip(p): a = np.asarray(Image.open(p).convert('RGBA')); return [a[:, i * FW:(i + 1) * FW] for i in range(a.shape[1] // FW)]
carry = [arch(f) for f in strip(os.path.join(os.path.dirname(base_p), 'sargathoth-s3-idle.png'))]
walk = [arch(f) for f in strip(os.path.join(os.path.dirname(base_p), 'sargathoth-s3-walk.png'))]
gx = tip(grab[6])[0] - 3
hold = [[gx, FH - 1]] * 7
for i in range(7, 11):
    x, y = tip(grab[i]); hold.append([x - 2, min(FH - 1, y + 6)])
end = [carry[0][0] - SHIFT, carry[0][1]]
hold.append([(hold[-1][0] + end[0]) // 2, (hold[-1][1] + end[1]) // 2]); hold.append(end)
print('grab hold:', str(hold).replace(' ', '')); print('carry hold:', str(carry).replace(' ', '')); print('carryWalk hold:', str(walk).replace(' ', ''))
