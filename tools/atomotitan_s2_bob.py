#!/usr/bin/env python3
"""Add a footfall bob and sway to Atomotitan Stage 2's PixelLab walk (the legs step but the body rides dead level).

Usage: python3 -I tools/atomotitan_s2_bob.py walk.png out.png [--amp 2.5] [--lift 0.5] [--phase 10] [--period 12]
       [--sway 1.5] [--hip 150] [--head-x 172] [--tail-x 110] [--head-lag 1] [--tail-lag 2]

The Stage 1 bob (tools/atomotitan_s1_bob.py) plus a sway for the upright form. Every frame is an inverse-mapped,
nearest-neighbour warp, so the palette and pixel grid never change:
  - dy(t) = amp*cos(2*pi*(t-phase)/period) + lift px (down is +): lowest just after each foot plants (frames 10 and 22
    of the 24-frame cycle), highest at mid-stride (frames 4 and 16) when the legs pass.
  - dx(t) = sway*cos(...) px (forward is +), scaled by height above the hip: the torso pitches forward onto each
    planted foot and rocks back as he rises, so the head moves most and the hips not at all.
  - Rows above `hip` take the full offsets; rows from `hip` to the ground blend to 0, so the feet stay planted.
  - Overlap: the head (x > head-x) lags head-lag frames, the tail (x < tail-x) tail-lag frames, eased across 20px.
"""
import argparse, math, numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--amp', type=float, default=2.5); ap.add_argument('--lift', type=float, default=0.5)
ap.add_argument('--phase', type=float, default=10); ap.add_argument('--period', type=float, default=12)
ap.add_argument('--sway', type=float, default=1.5)
ap.add_argument('--hip', type=int, default=150)
ap.add_argument('--head-x', type=int, default=172); ap.add_argument('--tail-x', type=int, default=110)
ap.add_argument('--head-lag', type=float, default=1); ap.add_argument('--tail-lag', type=float, default=2)
a = ap.parse_args()

FW = 256
im = np.asarray(Image.open(a.src).convert('RGBA')); H = im.shape[0]; n = im.shape[1] // FW
wave = lambda t: math.cos(2 * math.pi * (t - a.phase) / a.period)
ys, xs = np.mgrid[0:H, 0:FW]
smooth = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
head_w = smooth((xs - a.head_x) / 20 + 0.5); tail_w = smooth((a.tail_x - xs) / 20 + 0.5); body_w = 1 - head_w - tail_w
ground = H - 1
leg_w = np.where(ys <= a.hip, 1.0, np.clip((ground - ys) / (ground - a.hip), 0, 1))
top = np.nonzero((im[..., 3] > 0).any(1))[0][0]
lean_w = np.clip((a.hip - ys) / (a.hip - top), 0, 1)  # 0 at the hip, 1 at the top of the head
out = np.zeros_like(im)
for i in range(n):
    f = im[:, i * FW:(i + 1) * FW]
    lag = lambda fn: fn(i) * body_w + fn(i - a.head_lag) * head_w + fn(i - a.tail_lag) * tail_w
    oy = lag(lambda t: a.amp * wave(t) + a.lift) * leg_w
    ox = lag(lambda t: a.sway * wave(t)) * lean_w
    sy = np.clip(np.rint(ys - oy).astype(int), 0, H - 1); sx = np.clip(np.rint(xs - ox).astype(int), 0, FW - 1)
    out[:, i * FW:(i + 1) * FW] = f[sy, sx]
Image.fromarray(out, 'RGBA').save(a.out, optimize=True)
print(f'{a.out}: {n} frames, dy ' + ' '.join(f'{a.amp * wave(i) + a.lift:+.1f}' for i in range(n)))
