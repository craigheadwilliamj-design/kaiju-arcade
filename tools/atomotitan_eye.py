#!/usr/bin/env python3
"""Repaint Atomotitan Stage 1's yellow eye on frames where PixelLab turned it red and fix_eye.py can't track the head
(pitched or lunging heads). The eye is a 3px L ((0,0),(1,0),(1,1)) or a 2x2 square of red-orange on green skin; the rust plates and the red
mouth are the same hue, so it must also lie within --snout px of the snout tip, so it matches the shape, needs skin or the brow line (anything opaque but red) directly above it, no red around it (the plates and mouth are bigger blobs), and takes the topmost hit in the head box.

Frames with no L or square fall back to the topmost 2-4px red blob near the snout.

Usage: python3 -I tools/atomotitan_eye.py strip.png out.png [--box Y0,Y1,X0,X1] [--frames 5,6,...]
"""
import argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--box', default='95,140,186,236'); ap.add_argument('--frames')
ap.add_argument('--snout', type=int, default=20, help='max px from the snout tip (rightmost opaque px near the eye row) to the eye')
a = ap.parse_args()
EYE = [(240, 198, 9), (238, 193, 9), (234, 192, 14)]  # from the base still: (0,0), (1,0), (1,1)
im = np.asarray(Image.open(a.src).convert('RGBA')).copy(); n = im.shape[1] // 256
y0, y1, x0, x1 = map(int, a.box.split(','))
only = set(map(int, a.frames.split(','))) if a.frames else set(range(n))
red = lambda p: p[3] > 0 and p[0] > 150 and p[1] < 130 and p[2] < 95 and p[0] - p[1] > 60
yellow = lambda p: p[3] > 0 and p[0] > 180 and p[1] > 150 and p[2] < 90
above_ok = lambda p: p[3] > 0 and not red(p)  # skin or the dark brow line, i.e. not part of a red blob
for i in sorted(only):
    f = im[:, i * 256:(i + 1) * 256].astype(int)
    if any(yellow(f[y, x]) for y in range(y0, y1) for x in range(x0, x1)): print(i, 'already yellow'); continue
    op = f[..., 3] > 0
    def near_snout(y, x):  # the eye sits just behind the snout tip; neck plates are 30+px back from it
        cols = np.nonzero(op[max(0, y - 4):y + 12].any(0))[0]
        return len(cols) and cols.max() - x <= a.snout
    hit = next(((y, x) for y in range(y0, y1) for x in range(x0, x1)
                if red(f[y, x]) and red(f[y + 1, x]) and red(f[y + 1, x + 1]) and above_ok(f[y - 1, x]) and not red(f[y, x + 2]) and not red(f[y + 1, x + 2])
                and not red(f[y, x - 1]) and not red(f[y + 2, x]) and not red(f[y + 2, x + 1]) and near_snout(y, x)), None)
    if not hit:  # fallback: any small red blob (2-4 px) near the snout with no red above it; repaint every pixel of it
        from scipy import ndimage as nd
        box = np.zeros(op.shape, bool); box[y0:y1, x0:x1] = True
        rm = box & np.array([[red(f[y, x]) for x in range(256)] for y in range(f.shape[0])])
        lab, k = nd.label(rm, np.ones((3, 3)))
        blobs = []
        for j in range(1, k + 1):
            ys, xs = np.nonzero(lab == j)
            if 2 <= len(ys) <= 4 and near_snout(ys.min(), xs.min()) and not red(f[ys.min() - 1, xs.min()]): blobs.append((ys.min(), ys, xs))
        if not blobs: print(i, 'no eye found'); continue
        _, ys, xs = min(blobs, key=lambda b: b[0])
        for n, (y, x) in enumerate(sorted(zip(ys, xs))): im[y, i * 256 + x, :3] = EYE[min(n, 2)]
        print(i, 'eye blob at', ys.min(), xs.min(), len(ys), 'px'); continue
    y, x = hit
    for (dy, dx), c in zip([(0, 0), (1, 0), (1, 1), (0, 1)], EYE + [EYE[0]]):
        if red(f[y + dy, x + dx]): im[y + dy, i * 256 + x + dx, :3] = c
    print(i, 'eye at', y, x)
Image.fromarray(im).save(a.out, optimize=True)
