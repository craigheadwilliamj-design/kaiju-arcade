#!/usr/bin/env python3
"""Make Atomotitan Stage 2's low crouch key by squashing his legs (PixelLab only crouched him 12-17%; Stage 1 drops 23%).

Usage: python3 -I tools/atomotitan_s2_crouch_key.py low.png key.png [--hip 150] [--drop 14]

low.png is one 256x192 frame, PixelLab's lowest crouch frame (bottom-aligned). Rows above `hip` move down `drop` px as a block;
the rows from `hip` to the ground are resampled into the shorter span (nearest-neighbour, so the palette never changes), which
reads as the knees folding further. The key is then the locked `--last` frame of a PixelLab crouch-down from the base.
"""
import argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--hip', type=int, default=150); ap.add_argument('--drop', type=int, default=14)
a = ap.parse_args()
f = np.asarray(Image.open(a.src).convert('RGBA')); H = f.shape[0]; G = H - 1; out = np.zeros_like(f)
for y in range(H):
    sy = y - a.drop if y < a.hip + a.drop else round(a.hip + (y - a.hip - a.drop) / (G - a.hip - a.drop) * (G - a.hip))
    if 0 <= sy < H: out[y] = f[sy]
Image.fromarray(out).save(a.out); print(f'{a.out}: legs squashed {a.drop}px below row {a.hip}')
