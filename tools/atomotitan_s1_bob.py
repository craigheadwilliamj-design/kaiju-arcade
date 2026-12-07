#!/usr/bin/env python3
"""Add a footfall bob to Atomotitan Stage 1's PixelLab walk (the legs step but the body rides dead level).

Usage: python3 -I tools/atomotitan_s1_bob.py walk.png out.png [--amp 1.5] [--lift 0.5] [--phase 1] [--period 12]
       [--hip 160] [--head-x 185] [--tail-x 95] [--head-lag 1] [--tail-lag 2]

Every frame is an inverse-mapped, nearest-neighbour warp, so the palette and pixel grid never change:
  - dy(t) = amp*cos(2*pi*(t-phase)/period) + lift px (down is +): lowest just after each foot plants (frames 0 and 12
    of the 24-frame two-step cycle), highest at mid-stride when the swing leg passes under the body.
  - Rows above `hip` move by the full dy; rows from `hip` to the ground row blend down to 0, so the feet never leave the
    ground and the legs read as flexing under the weight.
  - Overlap: the head (x > head-x) takes dy from head-lag frames earlier, the tail (x < tail-x) from tail-lag frames earlier,
    eased across 20px, so they follow the body instead of moving as one block.
"""
import argparse, math, numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--amp', type=float, default=1.5); ap.add_argument('--lift', type=float, default=0.5)
ap.add_argument('--phase', type=float, default=1); ap.add_argument('--period', type=float, default=12)
ap.add_argument('--hip', type=int, default=160)
ap.add_argument('--head-x', type=int, default=185); ap.add_argument('--tail-x', type=int, default=95)
ap.add_argument('--head-lag', type=float, default=1); ap.add_argument('--tail-lag', type=float, default=2)
a = ap.parse_args()

FW = 256
im = np.asarray(Image.open(a.src).convert('RGBA')); H = im.shape[0]; n = im.shape[1] // FW
dy = lambda t: a.amp * math.cos(2 * math.pi * (t - a.phase) / a.period) + a.lift
ys, xs = np.mgrid[0:H, 0:FW]
smooth = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
head_w = smooth((xs - a.head_x) / 20 + 0.5); tail_w = smooth((a.tail_x - xs) / 20 + 0.5)
ground = H - 1
leg_w = np.where(ys <= a.hip, 1.0, np.clip((ground - ys) / (ground - a.hip), 0, 1))
out = np.zeros_like(im)
for i in range(n):
    f = im[:, i * FW:(i + 1) * FW]
    off = (dy(i) * (1 - head_w - tail_w) + dy(i - a.head_lag) * head_w + dy(i - a.tail_lag) * tail_w) * leg_w
    sy = np.clip(np.rint(ys - off).astype(int), 0, H - 1)
    out[:, i * FW:(i + 1) * FW] = f[sy, xs]
    print(i, f'dy {dy(i):+.2f}')
Image.fromarray(out).save(a.out, optimize=True)
