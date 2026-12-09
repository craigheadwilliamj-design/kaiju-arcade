#!/usr/bin/env python3
"""Atomotitan Stage 2 heavy wind-up: the Stage 1 tail-raise rig (tools/atomotitan_s1_tailraise.py) for the upright form.

Stage 2 difference: his back plates hang over the tail root, so pixels left of --split but above row --tail-top stay with the body.

Usage: python3 tools/atomotitan_s2_tailraise.py base-left.png out.png --angles 0,15,35,55,65 [--lean 0,-1,-2,-3,-3]
       [--split 86] [--px 90] [--py 166] [--root 30]

PixelLab redraws the tail about twice as long whenever it raises it (the "magic growing tail"), so this rigs the real tail instead.
Pixels left of --split are the tail. Each output pixel is inverse-rotated about the hip pivot (px, py) by theta(d), where d is
its distance from the pivot and theta ramps from 0 at the pivot to the full angle over --root px (smoothstep). Rotation keeps
distance, so the tail keeps its exact length and thickness: it bends a little at the root and the rest stays rigid. Positive
angles lift the tip up and back. The body (right of --split) is drawn over the tail and leans by --lean px above the hips
(blended to 0 at the feet). Sampling is done on an 8x nearest-neighbour upscale and taken back down by majority so the rotated
pixels stay clean; the palette never changes.
"""
import argparse, math, numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--angles', required=True); ap.add_argument('--lean')
ap.add_argument('--split', type=int, default=86); ap.add_argument('--px', type=float, default=90); ap.add_argument('--py', type=float, default=166)
ap.add_argument('--root', type=float, default=30); ap.add_argument('--hipy', type=int, default=150)
ap.add_argument('--tail-top', type=int, default=152, help='rows above this stay with the body even left of --split (the back plates)')
a = ap.parse_args()
angles = [float(v) for v in a.angles.split(',')]
lean = [float(v) for v in a.lean.split(',')] if a.lean else [0] * len(angles)

base = np.asarray(Image.open(a.src).convert('RGBA')); H, W = base.shape[:2]
tail = base.copy(); tail[:, a.split + 1:] = 0; tail[:a.tail_top] = 0
body = base.copy(); body[a.tail_top:, :a.split + 1] = 0
S = 4                                                   # supersampling per axis
ys, xs = np.mgrid[0:H * S, 0:W * S]; fy, fx = (ys + 0.5) / S - 0.5, (xs + 0.5) / S - 0.5

def rot_tail(deg):
    dx, dy = fx - a.px, fy - a.py; d = np.hypot(dx, dy)
    t = np.clip(d / a.root, 0, 1); th = math.radians(deg) * t * t * (3 - 2 * t)
    c, s = np.cos(th), np.sin(th)                       # inverse rotation (screen y down; + lifts a left-pointing tail)
    sx = a.px + c * dx - s * dy; sy = a.py + s * dx + c * dy
    sxi, syi = np.rint(sx).astype(int), np.rint(sy).astype(int)
    ok = (sxi >= 0) & (sxi < W) & (syi >= 0) & (syi < H)
    hi = np.zeros((H * S, W * S, 4), np.uint8); hi[ok] = tail[syi[ok], sxi[ok]]
    # back down: a pixel is opaque if most of its subsamples are, and takes the most common opaque colour
    blk = hi.reshape(H, S, W, S, 4).transpose(0, 2, 1, 3, 4).reshape(H, W, S * S, 4)
    out = np.zeros((H, W, 4), np.uint8)
    op = blk[..., 3] > 0; keep = op.sum(-1) * 2 >= S * S
    for y, x in zip(*np.nonzero(keep)):
        cols = blk[y, x][op[y, x]]; u, n = np.unique(cols.view('u4').ravel(), return_counts=True)
        out[y, x] = np.frombuffer(np.uint32(u[n.argmax()]).tobytes(), np.uint8)
    return out

Y, X = np.mgrid[0:H, 0:W]
def lean_body(dx):
    w = np.where(Y <= a.hipy, 1.0, np.clip((H - 1 - Y) / (H - 1 - a.hipy), 0, 1))
    return body[Y, np.clip(np.rint(X - dx * w).astype(int), 0, W - 1)]

frames = []
for deg, dx in zip(angles, lean):
    t, b = rot_tail(deg), lean_body(dx)
    f = t.copy(); m = b[..., 3] > 0; f[m] = b[m]; frames.append(f)
Image.fromarray(np.concatenate(frames, 1)).save(a.out, optimize=True)
print(len(frames), 'frames')
