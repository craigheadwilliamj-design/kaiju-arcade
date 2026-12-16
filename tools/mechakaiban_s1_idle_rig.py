#!/usr/bin/env python3
"""MechaKaiban Mark I machine idle (nothing flexes: he's a machine, not a breather).

Usage:
  python3 -I tools/mechakaiban_s1_idle_rig.py public/assets/mechakaiban-s1.png out-strip.png [--frames 16] [--parts]
  python3 -I tools/mechakaiban_s1_idle_rig.py public/assets/mechakaiban-s1.png out-strip.png --motion pixellab-strip.png

From the base still (default):
- Suspension settle: everything above the ankle bands (row --cut) drops 1px for the middle half of the loop.
- --parts: rigid part moves on top: the head ticks up-and-forward 1px, then each fist clenches up 1px in turn. A part is lifted
  out and pasted back shifted; a pixel it uncovers on the silhouette edge goes transparent, inside the body the original stays
  (a forced black seam showed as a hard line across the shoulder).
With --motion: the frames come from a PixelLab strip instead (looped to --frames), and only the lights are added.
Lights, every frame (masks found per frame, so they follow PixelLab's motion too):
- Reactor pulse: the purple chest hex brightens and dims over the loop.
- Status lights: the red stripe on each back fin flares in turn, tail fin to head fin.
- Eye: the red eye flickers bright once per loop.
"""
import argparse, numpy as np
from PIL import Image
from scipy import ndimage as nd

HEAD = [(131, 189, 0, 42), (146, 189, 42, 80)]  # x0, x1, y0, y1 boxes in the 256x192 frame: crest above the shoulder, then the neck
# plates right of the olive shoulder strap, so the cut runs through gaps and plate seams instead of across the shoulder
FISTS = [[(160, 196, 141, 176)], [(72, 123, 148, 174)]]  # far fist, near fist

def lit(rgb, f): return np.clip(rgb * f + (f - 1) * 40, 0, 255)

def lights(F, i, N):
    img = Image.fromarray(F.astype(np.uint8), 'RGBA')
    H = np.asarray(img.convert('RGB').convert('HSV')).astype(int); deg = H[..., 0] * 360 / 256
    sat = (H[..., 1] > 120) & (H[..., 2] > 60) & (F[..., 3] > 127)
    reactor = sat & (deg > 255) & (deg < 300)
    F[reactor, :3] = lit(F[reactor, :3], 1 + .28 * np.sin(2 * np.pi * i / N))
    red = sat & ((deg < 15) | (deg > 345))
    lab, k = nd.label(red, np.ones((3, 3))); cm = nd.center_of_mass(red, lab, range(1, k + 1)); sz = nd.sum(red, lab, range(1, k + 1))
    blobs = sorted([j + 1 for j in range(k) if sz[j] >= 4], key=lambda j: cm[j - 1][1])  # tail end to head
    eye = [j for j in blobs if cm[j - 1][1] > 140 and cm[j - 1][0] < 60]
    fins = [j for j in blobs if j not in eye]
    on = int(i * len(fins) / N) if fins else -1
    for n, j in enumerate(fins):
        m = lab == j; F[m, :3] = lit(F[m, :3], 1.35 if n == on else .8)
    for j in eye:
        m = lab == j; F[m, :3] = lit(F[m, :3], 1.5 if i in (N // 2, N // 2 + 1) else 1)
    return F

def move(F, boxes, dx, dy, base_op):
    m = np.zeros(F.shape[:2], bool)
    for x0, x1, y0, y1 in boxes: m[y0:y1, x0:x1] = True
    m &= F[..., 3] > 0
    ys, xs = np.nonzero(m); part = F[ys, xs].copy()
    edge = nd.binary_dilation(~base_op, [[0, 1, 0], [1, 1, 1], [0, 1, 0]])  # pixels touching the outside
    F[m & edge] = 0  # the uncovered silhouette edge goes transparent; inside, the original pixels stay under the moved part
    F[ys + dy, xs + dx] = part
    return F

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('base'); ap.add_argument('out')
    ap.add_argument('--frames', type=int, default=16); ap.add_argument('--cut', type=int, default=177)
    ap.add_argument('--parts', action='store_true'); ap.add_argument('--motion')
    a = ap.parse_args(); N = a.frames
    P = np.asarray(Image.open(a.base).convert('RGBA')).astype(float); w, h = P.shape[1], P.shape[0]; base_op = P[..., 3] > 0
    if a.motion:
        M = Image.open(a.motion).convert('RGBA'); src = [np.asarray(M.crop((j * w, 0, (j + 1) * w, h))).astype(float) for j in range(M.width // w)]
    drop = [0] * (N // 4) + [1] * (N // 2) + [0] * (N - N // 4 - N // 2)
    q = N // 16 or 1
    head = {4 * q: (0, -1), 5 * q: (1, -1), 6 * q: (1, -1), 7 * q: (1, -1)}   # tick up, then lean forward, hold, release
    fist = {10 * q: (0, 0, -1), 11 * q: (0, 0, -1), 12 * q: (1, 0, -1), 13 * q: (1, 0, -1)}
    frames = []
    for i in range(N):
        if a.motion:
            F = src[i % len(src)].copy()
        else:
            F = P.copy()
            if a.parts:
                if i in head: F = move(F, HEAD, *head[i], base_op)
                if i in fist: k, dx, dy = fist[i]; F = move(F, FISTS[k], dx, dy, base_op)
            if drop[i]:
                top = F[:a.cut].copy(); keep = F[a.cut].copy()
                F[1:a.cut + 1] = top; F[0] = 0
                F[a.cut] = np.where(top[-1][:, 3:] > 0, top[-1], keep)  # the ankle row keeps the leg wherever the body didn't land
        frames.append(Image.fromarray(lights(F, i, N).astype(np.uint8), 'RGBA'))
    strip = Image.new('RGBA', (w * N, h))
    for i, f in enumerate(frames): strip.paste(f, (i * w, 0))
    strip.save(a.out, optimize=True); print(a.out, N, 'frames')

if __name__ == '__main__':
    main()
