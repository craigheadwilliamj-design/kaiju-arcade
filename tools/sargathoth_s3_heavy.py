#!/usr/bin/env python3
"""Sargathoth Stage 3's Undertow heavy strips (heavy-rear 5 frames, heavy-hold 4, heavy-slam 9, impact 3; Stage 1 timing) from PixelLab
PixMiniMax clips (tools/pixellab_animate.py), free to deform him (docs/SARGATHOTH_KIT.md "He is allowed to slop"). He IS the wave:
  rear: the whole slimy body swells and stretches up into a towering column leaning forward, both hooked arms curling over like a crest.
  hold: he quivers at the crest, goo wobbling (the super-armour tell).
  slam: he flings goo off the crest, crashes forward into a heap and a curling wave of slime rolls out along the street ahead (biggest on
        frame 3, the impact), washes out, and he re-forms on his four legs.
256x256 frames (the column is twice his height) on the SG3_LEFT layout (the base moved 28px left, padded 64px on top: left256.png).
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it has no fixed shape and stretches, melts and splashes like goo"
  rear: left256 -> ?, --frames 4 --seed 1, --pose "facing right, a heap of slime on four kelp legs with two hooked arms raised",
    "rears up like a building ocean wave: the whole slimy body swells and stretches up tall and leans back, both hooked arms rise high overhead and curl forward like a wave crest, goo dripping off it; legs planted; the body itself stretches, no separate blobs, no effects"
    (seeds 0, 2 and 3 stood straight up; seed 1 leans over like a crest). Its last frame is top.png. Then, with
    P="facing right, reared up tall like a wave crest, arms curled forward overhead":
  hold: top -> top, --frames 4 --seed 2, "towering up like a wave about to break, trembling and quivering at the crest, goo wobbling and dripping off it; stays tall in place; tiny movement only, no effects"
  slam: top -> left256, --frames 8 --seed 3, "the towering slime body crashes forward and down like a breaking ocean wave: it smashes onto the ground in front to the right, splashing a big wave of goo and kelp out along the street to the right, then the goo oozes back and re-forms into a heap on four legs with two raised hooked arms; very sloppy, the shape deforms a lot"
    (seed 1 splashed off the right edge; seeds 0, 2 and 4 crashed on frame 2 with a smaller wave)
Snap each (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png; the wave is slime, so the base's
own yellows and greens suit it), then
  python3 -I tools/sargathoth_s3_heavy.py rear-snap.png hold-snap.png slam-snap.png public/assets/sargathoth-s3.png out-dir
keeps rear 0-4, hold 0-3, slam 0-8 (the last set to the base exactly), drops specks under 5px (flung goo stays), writes
out-dir/sargathoth-s3-heavy-{rear,hold,slam}.png and prints how far the wave reaches on the slam's frames for SARG.undertowReachStage[3].
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
rear_p, hold_p, slam_p, base_p, out = sys.argv[1:6]; FW = FH = 256; SHIFT = 28
base = np.asarray(Image.open(base_p).convert('RGBA'))
left = np.zeros((FH, FW, 4), np.uint8); left[64:, :-SHIFT] = base[:, SHIFT:]
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}

def load(p):
    a = np.asarray(Image.open(p).convert('RGBA'))
    assert a.shape[0] == FH and a.shape[1] % FW == 0, f'{p}: expected 256x256 frames'
    m = a[..., 3] > 0
    assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, f'{p}: run tools/snap_palette.py first'
    return [a[:, i * FW:(i + 1) * FW].copy() for i in range(a.shape[1] // FW)]

def clean(f):
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1: sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 5])] = 0
    return f

r, h, s = load(rear_p), load(hold_p), load(slam_p)
assert len(r) == 5 and len(h) >= 4 and len(s) == 9, 'expected rear 5, hold 4+, slam 9 frames'
slam = [clean(f) for f in s]; slam[-1] = left.copy()
for name, fs in (('heavy-rear', [clean(f) for f in r]), ('heavy-hold', [clean(f) for f in h[:4]]), ('heavy-slam', slam)):
    for i, f in enumerate(fs):
        m = f[..., 3] > 0; cols = np.nonzero(m.any(0))[0]; rows = np.nonzero(m.any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0 and rows.max() == FH - 1, f'{name} frame {i}: off the ground or on the frame edge'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, len(fs), 'frames')
print('slam rightmost px per frame', [int(np.nonzero(f[..., 3].any(0))[0].max()) for f in slam])
