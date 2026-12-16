#!/usr/bin/env python3
"""MechaKaiban Mark I machine idle, rigged from the base still (nothing flexes: he's a machine, not a breather).

Usage: python3 -I tools/mechakaiban_s1_idle_rig.py public/assets/mechakaiban-s1.png out-strip.png [--frames 16]

- Suspension settle: everything above the ankle bands (row CUT) drops 1px in a stepped hiss and pops back up.
- Reactor pulse: the purple chest hex brightens and dims over the loop.
- Status lights: the red stripe on each back fin flares in turn, tail fin to head fin.
- Eye: the red eye flickers bright once per loop.
"""
import argparse, numpy as np
from PIL import Image
from scipy import ndimage as nd

ap = argparse.ArgumentParser(); ap.add_argument('base'); ap.add_argument('out')
ap.add_argument('--frames', type=int, default=16); ap.add_argument('--cut', type=int, default=177)
a = ap.parse_args(); N = a.frames
im = Image.open(a.base).convert('RGBA'); P = np.asarray(im).astype(float)
H = np.asarray(im.convert('RGB').convert('HSV')).astype(int); deg = H[..., 0] * 360 / 256; op = P[..., 3] > 127
sat = (H[..., 1] > 120) & (H[..., 2] > 60) & op
reactor = sat & (deg > 255) & (deg < 300)
red = sat & ((deg < 15) | (deg > 345))
lab, k = nd.label(red, np.ones((3, 3))); cm = nd.center_of_mass(red, lab, range(1, k + 1)); sz = nd.sum(red, lab, range(1, k + 1))
blobs = sorted([j + 1 for j in range(k) if sz[j] >= 4], key=lambda j: cm[j - 1][1])  # left (tail end) to right
eye = [j for j in blobs if cm[j - 1][1] > 140 and cm[j - 1][0] < 60]  # the eye sits right of the fins, up in the head
fins = [j for j in blobs if j not in eye]
print('fin stripes', len(fins), 'eye blobs', len(eye), 'reactor px', reactor.sum())

drop = [0] * (N // 4) + [1] * (N // 2) + [0] * (N - N // 4 - N // 2)
def lit(rgb, f):  # brighten toward white-ish keeping hue
    return np.clip(rgb * f + (f - 1) * 40, 0, 255)
frames = []
for i in range(N):
    F = P.copy()
    pulse = 1 + .28 * np.sin(2 * np.pi * i / N)
    F[reactor, :3] = lit(P[reactor, :3], pulse)
    on = int(i * len(fins) / N) if fins else -1
    for n, j in enumerate(fins):
        m = lab == j; F[m, :3] = lit(P[m, :3], 1.35 if n == on else .8)
    for j in eye:
        m = lab == j; F[m, :3] = lit(P[m, :3], 1.5 if i in (N // 2, N // 2 + 1) else 1)
    if drop[i]:
        top = F[:a.cut].copy(); keep = F[a.cut].copy()
        F[1:a.cut + 1] = top; F[0] = 0
        F[a.cut] = np.where(top[-1][:, 3:] > 0, top[-1], keep)  # the ankle row keeps the leg wherever the body didn't land on it
    frames.append(Image.fromarray(F.astype(np.uint8), 'RGBA'))
w, h = im.size; strip = Image.new('RGBA', (w * N, h))
for i, f in enumerate(frames): strip.paste(f, (i * w, 0))
strip.save(a.out, optimize=True); print(a.out, N, 'frames')
