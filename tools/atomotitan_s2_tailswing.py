#!/usr/bin/env python3
"""Atomotitan Stage 2 light 3 (tail swing): the Stage 1 rig (tools/atomotitan_s1_tailswing.py) for the upright form.

Usage: python3 -I tools/atomotitan_s2_tailswing.py base-left.png out.png [--pivot 100] [--split 92] [--hipy 150] [--tail-top 152]

Stage 2 difference: his back plates hang over the tail root, so pixels left of --split but above row --tail-top stay with the body.
Everything below is the Stage 1 description.

base-left.png is the native sprite at x=20 in a 256x192 frame (the light-combo base). He keeps facing right; only the hips and tail move.
In a side view a tail swinging horizontally across the front reads as the tail foreshortening towards the camera and coming out
mirrored in front of the legs, so each frame scales the tail's x about the hip pivot by c (1 = resting behind, 0 = pointing at the
camera, -1 = mirrored in front). Behind (c > 0) it is drawn under the body, in front (c < 0) over the legs. The tail tip lifts a little
mid-swing (the whip), the upper body leans back on the wind-up and drives forward on the smack (legs blend to 0 so the feet stay put).
Every frame is an inverse-mapped nearest-neighbour warp, so the palette and pixel grid never change.

Frames (12): 0 rest, 1-2 cock the tail further back, 3-5 swing through, 6 the smack (impact), 7-8 hold/follow-through, 9-11 swing back.
"""
import argparse, math, numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--pivot', type=int, default=100); ap.add_argument('--split', type=int, default=92); ap.add_argument('--hipy', type=int, default=150)
ap.add_argument('--tail-top', type=int, default=152, help='rows above this stay with the body even left of --split (the back plates)')
ap.add_argument('--stub', type=int, default=74, help='tail root kept behind the hips while the tail is in front (src x from here to --split)')
a = ap.parse_args()
C = [1, 1.06, 1.1, 0.75, 0.05, -0.75, -1.15, -1.1, -0.95, -0.35, 0.45, 1]   # tail x-scale per frame
LEAN = [0, -1, -2, -1, 1, 2, 3, 3, 2, 1, 0, 0]                               # upper-body dx per frame (+ = forward)
LIFT = [0, 1, 2, 3, 5, 4, 2, 1, 1, 2, 2, 0]                                  # tail-tip lift in px (scaled by distance from the pivot)

base = np.asarray(Image.open(a.src).convert('RGBA')); H, W = base.shape[:2]
P = a.pivot; ys, xs = np.mgrid[0:H, 0:W]
tail = base.copy(); tail[:, a.split + 1:] = 0; tail[:a.tail_top] = 0
body = base.copy(); body[a.tail_top:, :a.split + 1] = 0
tail_len = max(1, P - np.nonzero(tail[..., 3].any(0))[0].min())

def warp_body(dx):
    w = np.where(ys <= a.hipy, 1.0, np.clip((H - 1 - ys) / (H - 1 - a.hipy), 0, 1))
    sx = np.clip(np.rint(xs - dx * w).astype(int), 0, W - 1)
    return body[ys, sx]

def warp_tail(c, lift):
    cc = c if abs(c) >= 0.18 else math.copysign(0.18, c if c else 1)
    sx = P + (xs - P) / cc
    d = np.clip((P - sx) / tail_len, 0, 1)                # 0 at the pivot, 1 at the tip
    sy = ys + lift * d ** 1.5
    sxi, syi = np.rint(sx).astype(int), np.rint(sy).astype(int)
    ok = (sxi >= 0) & (sxi <= a.split) & (syi >= 0) & (syi < H)
    out = np.zeros_like(base); out[ok] = tail[syi[ok], sxi[ok]]
    return out

OUT = np.array([30, 27, 30, 255], np.uint8)
def stub(c, dx):
    # While the tail is round the front, the body would end in a hard vertical cut. Keep the tail root behind the hips, foreshortened
    # (it points away from the camera as the tail swings across), and outline its cut end so the rump stays round.
    cc = max(0.35, c); sx = P + (xs - P) / cc
    sxi = np.rint(sx - dx).astype(int); ok = (sxi >= a.stub) & (sxi <= a.split)
    out = np.zeros_like(base); out[ok] = tail[ys[ok], sxi[ok]]
    for y in range(H):
        row = np.nonzero(out[y, :, 3])[0]
        if len(row): out[y, row.min()] = OUT
    return out

frames = []
for c, dx, lift in zip(C, LEAN, LIFT):
    b, t = warp_body(dx), warp_tail(c, lift)
    if c < 0.35:
        st = stub(c, dx); m = b[..., 3] > 0; st[m] = b[m]; b = st
    under, over = (t, b) if c > 0 else (b, t)
    f = under.copy(); m = over[..., 3] > 0; f[m] = over[m]
    frames.append(f)
Image.fromarray(np.concatenate(frames, 1)).save(a.out, optimize=True)
print(len(frames), 'frames; impact frame 6')
