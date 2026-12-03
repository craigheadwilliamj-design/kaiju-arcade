#!/usr/bin/env python3
"""Rig Sargathoth Stage 3's four-legged walk (8 frames, 256x192) from the base: a diagonal gait where every foot clearly lifts,
swings forward and plants. This is the motion guide; PixelLab redraws it afterwards (see tools/sargathoth_s3_walk.py).

Usage: python3 -I tools/sargathoth_s3_walk_rig.py public/assets/sargathoth-s3.png out.png

His four legs, by where they leave the body (art x on the 184x120 render, +36 in the frame):
  back-outer 5-48, back-inner 48-72, front-inner 72-118, front-outer 120-180 (he faces right, so the right two are the front pair).
Diagonal pairs step together: back-outer + front-inner, then back-inner + front-outer. Each leg is warped below the hip line: the
foot lifts LIFT px and swings STRIDE px forward while in the air, then pushes back along the ground while planted. The body bobs up
as a pair lifts and settles as it plants; the raised arms and canopy lag the body a little.
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]; FW, FH, N, X0, Y0 = 256, 192, 8, 36, 72
LIFT, STRIDE, BOB = 9.0, 6.0, 2.5
base = np.asarray(Image.open(src).convert('RGBA'))
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
ay = yc - Y0; ax = xc - X0                                                      # art coordinates
# leg weight: 0 at the hip line (art row 84) rising to 1 at the foot (art row 108)
legw = np.clip((ay - 84) / 24, 0, 1) ** 1.2
# leg bands with soft edges, centres and half-widths in art x
LEGS = {'back-outer': (26, 22, 0.0), 'back-inner': (60, 12, math.pi), 'front-inner': (95, 23, 0.0), 'front-outer': (150, 30, math.pi)}
def band(c, h): return np.clip((h + 4 - np.abs(ax - c)) / 6, 0, 1)
masks = {k: band(c, h) * legw for k, (c, h, _) in LEGS.items()}
hn = np.clip((FH - yc) / 120, 0, 1)

def frame(t):
    p = 2 * math.pi * t / N
    dx = np.zeros((FH, FW)); dy = np.zeros((FH, FW)); lifted = 0.
    for k, (c, h, ph) in LEGS.items():
        q = p + ph
        air = max(0., math.sin(q))                                            # in the air for half the cycle
        lifted = max(lifted, air)
        swing = -math.cos(q)                                                  # -1 back .. +1 forward: forward while in the air
        dy += masks[k] * LIFT * air; dx += masks[k] * STRIDE * swing
    bob = BOB * abs(math.sin(p))                                               # body rises while a pair is up, drops as it plants
    sway = 1.5 * hn ** 2 * math.sin(2 * p - 1.0)                              # arms and canopy lag
    body = 1 - legw
    sx = xc - dx - sway * body
    sy = yc + dy + bob * body
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    return o

strip = np.zeros((FH, FW * N, 4), np.uint8)
for i in range(N): strip[:, i * FW:(i + 1) * FW] = frame(i)
Image.fromarray(strip).save(out, optimize=True); print(out, strip.shape)
