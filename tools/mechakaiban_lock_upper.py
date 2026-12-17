#!/usr/bin/env python3
"""Lock MechaKaiban Mark I's upper body over generated leg frames: every frame gets the base's own pixels above the hips (and both
fists, which hang to knee height), moved down by that frame's crouch, over the generated legs. Keeps the arms and torso perfectly
still while only the legs bend (designer, the jump).

Usage: python3 tools/mechakaiban_lock_upper.py base256.png frames.png out.png DROP,DROP,...   (one drop in px per frame; + is down)
The base is the 256x256 skeleton base (the Mark I base at x=40, 64px down); the cut and fist boxes are in its pixels.
"""
import sys, numpy as np
from PIL import Image
CUT = 206                                     # hips: above this row is upper body
FISTS = [(34, 64, 184, 234), (138, 172, 184, 236)]   # x0, x1, y0, y1 of the rear and front fists
LEGX = (40, 140)                              # the legs' columns: generated pixels only come from here, below the hips
base = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
src = np.asarray(Image.open(sys.argv[2]).convert('RGBA')); drops = [int(v) for v in sys.argv[4].split(',')]
n = src.shape[1] // 256; out = np.zeros_like(src)
yy, xx = np.mgrid[0:256, 0:256]
up = yy < CUT
for x0, x1, y0, y1 in FISTS: up |= (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
keep = up | (xx < LEGX[0]) | (xx >= LEGX[1])       # base pixels that are not the legs (outside the leg columns too)
upper = np.where(keep[..., None], base, 0).astype(np.uint8)
for i in range(n):
    d = drops[i]; f = src[:, i*256:(i+1)*256].copy()
    legs = f.copy(); legs[:max(0, CUT + d)] = 0; legs[:, :LEGX[0]] = 0; legs[:, LEGX[1]:] = 0   # only the generated legs
    u = np.zeros_like(upper)
    if d >= 0: u[d:] = upper[:256-d]
    else: u[:256+d] = upper[-d:]
    o = legs.copy(); m = u[..., 3] > 0; o[m] = u[m]
    out[:, i*256:(i+1)*256] = o
Image.fromarray(out).save(sys.argv[3])
