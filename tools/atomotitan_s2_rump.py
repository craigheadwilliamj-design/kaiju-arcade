#!/usr/bin/env python3
"""Round off the flat cut the tail-swing rig leaves on Atomotitan Stage 2's rump (tools/atomotitan_s2_tailswing.py's impact pose).

Usage: python3 -I tools/atomotitan_s2_rump.py strip.png base-left.png out.png --frames 3,4 [--cx 100] [--cy 166] [--rx 15] [--ry 16]
       [--cut 92]

With the tail swung round the front, the body ends in a straight vertical edge at the rig's split column. On each listed frame this
lays a rounded haunch under the sprite: pixels inside the ellipse (cx, cy, rx, ry) that are empty, or are the old cut's outline
column (x = cut, cut+1), take the base frame's own pixels at the same spot (his hip and tail-root hide), and the new rim is outlined
in his outline colour. Nearest-neighbour throughout, so the palette never changes.
"""
import argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('base'); ap.add_argument('out')
ap.add_argument('--frames', required=True); ap.add_argument('--cx', type=float, default=100); ap.add_argument('--cy', type=float, default=166)
ap.add_argument('--rx', type=float, default=15); ap.add_argument('--ry', type=float, default=16); ap.add_argument('--cut', type=int, default=92)
a = ap.parse_args()
im = np.asarray(Image.open(a.src).convert('RGBA')).copy(); base = np.asarray(Image.open(a.base).convert('RGBA'))
H = im.shape[0]; ys, xs = np.mgrid[0:H, 0:256]
inside = ((xs - a.cx) / a.rx) ** 2 + ((ys - a.cy) / a.ry) ** 2 <= 1
OUT = np.array([34, 30, 34, 255], np.uint8)
for i in map(int, a.frames.split(',')):
    f = im[:, i * 256:(i + 1) * 256]
    dark = f[..., :3].sum(-1) < 120
    fill = inside & (xs <= a.cut + 1) & ((f[..., 3] == 0) | (dark & (xs >= a.cut))) & (base[..., 3] > 0)
    f[fill] = base[fill]
    op = f[..., 3] > 0
    edge = np.zeros_like(op); edge[1:-1, 1:-1] = op[1:-1, 1:-1] & ~(op[:-2, 1:-1] & op[2:, 1:-1] & op[1:-1, :-2] & op[1:-1, 2:])
    f[edge & inside & (xs <= a.cut)] = OUT
    im[:, i * 256:(i + 1) * 256] = f
Image.fromarray(im).save(a.out); print(a.out)
