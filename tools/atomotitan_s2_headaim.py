#!/usr/bin/env python3
"""Aim Atomotitan Stage 2's head for the Fission Beam by rotating the real head and neck (image edits turned him to face the camera
aiming down, and gave him a giraffe neck aiming up).

Usage: python3 -I tools/atomotitan_s2_headaim.py key.png out.png --angles=-30,20,35 [--px 140] [--py 126] [--root 16]
       [--x0 136] [--y1 127]

The head and neck are the key's pixels right of --x0 and above --y1. Each is inverse-rotated about the neck base (px, py) by
theta(d), ramping (smoothstep) from 0 at the pivot to the full angle over --root px, so the neck bends and the head stays rigid. Positive
angles lift the snout. The rest of the body is drawn under it unchanged, and the original neck left of --fill-x under that, so a turn never opens a gap. Supersampled 4x and taken back down by majority, so the
palette never changes. Prints each frame's snout tip (the mouth for the beam) as the rightmost opaque pixel near the jaw.
"""
import argparse, math, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--angles', required=True)
ap.add_argument('--px', type=float, default=140); ap.add_argument('--py', type=float, default=126); ap.add_argument('--root', type=float, default=16)
ap.add_argument('--x0', type=int, default=136); ap.add_argument('--y1', type=int, default=127)
ap.add_argument('--fill-x', type=int, default=150, help='under the turned head, the original neck pixels left of this column fill the gap a downward turn opens (only when aiming down: aiming up it would show a second jaw)')
a = ap.parse_args()
base = np.asarray(Image.open(a.src).convert('RGBA')); H, W = base.shape[:2]
Y, X = np.mgrid[0:H, 0:W]; m = (X >= a.x0) & (Y <= a.y1)
head = base.copy(); head[~m] = 0; body = base.copy(); body[m] = 0
S = 4; ys, xs = np.mgrid[0:H * S, 0:W * S]; fy, fx = (ys + .5) / S - .5, (xs + .5) / S - .5
def rot(deg):
    dx, dy = fx - a.px, fy - a.py; d = np.hypot(dx, dy); t = np.clip(d / a.root, 0, 1)
    th = -math.radians(deg) * t * t * (3 - 2 * t); c, s = np.cos(th), np.sin(th)   # screen y is down: lifting the snout is a negative turn
    sx = a.px + c * dx + s * dy; sy = a.py - s * dx + c * dy
    sxi, syi = np.rint(sx).astype(int), np.rint(sy).astype(int); ok = (sxi >= 0) & (sxi < W) & (syi >= 0) & (syi < H)
    hi = np.zeros((H * S, W * S, 4), np.uint8); hi[ok] = head[syi[ok], sxi[ok]]
    blk = hi.reshape(H, S, W, S, 4).transpose(0, 2, 1, 3, 4).reshape(H, W, S * S, 4)
    out = np.zeros((H, W, 4), np.uint8); op = blk[..., 3] > 0; keep = op.sum(-1) * 2 >= S * S
    for y, x in zip(*np.nonzero(keep)):
        cols = blk[y, x][op[y, x]]; u, n = np.unique(cols.view('u4').ravel(), return_counts=True)
        out[y, x] = np.frombuffer(np.uint32(u[n.argmax()]).tobytes(), np.uint8)
    return out
frames = []
for deg in map(float, a.angles.split(',')):
    h = rot(deg); f = body.copy(); u = m & (X < a.fill_x) & (deg < 0); f[u] = base[u]; k = h[..., 3] > 0; f[k] = h[k]; frames.append(f)
Image.fromarray(np.concatenate(frames, 1)).save(a.out); print(len(frames), 'frames')
