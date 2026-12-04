#!/usr/bin/env python3
"""Build Sargathoth Stage 2's base sprite. It used to write the idle and walk too (procedural warps, kept below as idle() and walk():
tools/sargathoth_s2_grab.py's carry-walk mirrors walk()); those strips now come from tools/sargathoth_s2_rig.py (Stage 3's floppy arms,
the walk redrawn by PixelLab), so this script no longer writes them.

Usage: python3 -I tools/sargathoth_s2_anim.py keyed.png out-dir

keyed.png is the user's render keyed with tools/key_render.py --square (8.9px grid, a 143x129 sprite bottom-aligned at x=56 in a
256x192 frame). Stage 2 has risen out of the Stage 1 heap: a slumped kelp giant with a mound for a base, a hunched trunk crusted
with net, buoys and chain, and two long clawed frond arms (near arm reaching forward on the right, far arm hanging on the left).

Writes out-dir/sargathoth-s2.png only (base, reduced to 64 colours by max coverage so the cream buoys, net and orange chain keep their own colours, eyes repainted).
The old warps, for reference:
  idle: the trunk swells and settles from the mound up, the head and frond hair sway with a lag that grows with height, the claws
        drift and curl a little out of phase with each other, eyes pulse.
  walk: the mound rolls forward on a pedal wave along its underside (he has no legs), the trunk heaves low-and-long then bunches up,
        the crown trails the base, and the arms swing against each other.
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; FW, FH, N, COLORS = 256, 192, 8, 64

k = np.asarray(Image.open(src).convert('RGBA')).copy()
if k.shape[:2] != (FH, FW): raise SystemExit(f'expected a {FW}x{FH} keyed frame, got {k.shape[1]}x{k.shape[0]}')
solid = k[..., 3] >= 128
# eyes: the bright lime slits in the face (top right of the head). Frond highlights are yellower, so only pure lime counts.
r, g, b = (k[..., i].astype(int) for i in range(3))
eyes = solid & (g > 180) & (b < 100) & (r < 175)
q = Image.fromarray(k[..., :3][solid].reshape(1, -1, 3)).quantize(COLORS, Image.MAXCOVERAGE, dither=Image.NONE, kmeans=3)
qc = np.zeros_like(k[..., :3]); qc[solid] = np.asarray(q.convert("RGB")).reshape(-1, 3)
base = np.zeros_like(k); base[..., :3] = qc; base[..., 3] = np.where(solid, 255, 0); base[~solid] = 0
EYE = (140, 255, 20, 255); base[eyes] = EYE
Image.fromarray(base).save(f'{out}/sargathoth-s2.png', optimize=True)

rows = np.nonzero(base[..., 3].any(1))[0]; cols = np.nonzero(base[..., 3].any(0))[0]
top = int(rows.min()); H = FH - top; x0, x1 = int(cols.min()), int(cols.max()) + 1; W = x1 - x0
cx = x0 + .56 * W                                                              # trunk axis (the head sits right of the box centre)
eye = np.all(base == EYE, axis=2)
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
hn = np.clip((FH - yc) / H, 0, 1)                                              # 0 at the ground, 1 at the crown
u = (xc - cx) / (W / 2)                                                        # -1 far edge (left), +1 near edge (right)
# arm bands: the claws hang at 15-60% of his height, out past the trunk on either side
band = np.exp(-((hn - .38) / .2) ** 2)
near_arm = band * np.clip((u - .35) / .5, 0, 1); far_arm = band * np.clip((-u - .35) / .5, 0, 1)

def render(sx, sy, pulse=0.):
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    if pulse:
        e = np.zeros((FH, FW), bool); e[ok] = eye[iy[ok], ix[ok]]
        o[e, :3] = np.clip(o[e, :3].astype(float) * (1 + pulse) + (pulse > 0) * pulse * 60, 0, 255).astype(np.uint8)
    return o

def idle(t):
    p = 2 * math.pi * t / N
    sv = 1 + .035 * math.sin(p)                                                # swell: taller, a touch narrower
    sh = 1 - .01 * math.sin(p)
    sway = 3.0 * hn ** 1.8 * np.sin(p - 1.8 * hn) + .7 * hn * np.sin(2 * p + 2.4 * hn)
    claws = 2.2 * near_arm * np.sin(p + .9) + 1.8 * far_arm * np.sin(p + 2.6)  # drift out and back, out of phase
    sy = FH - (FH - yc) / sv - 1.2 * (near_arm * np.sin(p + .4) + far_arm * np.sin(p + 2.1))
    sx = cx + (xc - cx - sway - claws) / sh
    return render(sx, sy, .25 * math.sin(p + .8))

def walk(t):
    p = 2 * math.pi * t / N
    heave = math.sin(p)                                                          # +1 stretched/lunging, -1 bunched up
    sv = 1 - .06 * heave; sh = 1 + .04 * heave
    lean = 7 * hn ** 1.4 * (np.sin(p - .9 * hn) * .5 + .5) - 2                  # crown trails the base: forward at the lunge
    lean += 1.8 * hn ** 2 * np.sin(2 * p - 2 * hn)                               # hair flaps behind
    swing = 4.5 * (near_arm - far_arm) * math.sin(p + .6)                        # arms swing against each other
    lift = 2.0 * (near_arm + far_arm) * math.cos(p + .6)
    ub = (xc - x0) / W
    wave = .16 * np.sin(2 * math.pi * (ub * 1.6 - t / N)) * np.exp(-hn * 5)       # pedal wave in the mound, travelling +x
    sy = FH - (FH - yc) / (sv * (1 + wave)) - lift
    sx = cx + (xc - cx - lean - swing - 3.0 * heave * (1 - hn) ** 2) / sh
    return render(sx, sy, .2 * math.sin(p + .4))

for name, fn in ():   # idle and walk: tools/sargathoth_s2_rig.py
    strip = np.zeros((FH, FW * N, 4), np.uint8)
    for i in range(N): strip[:, i * FW:(i + 1) * FW] = fn(i)
    Image.fromarray(strip).save(f'{out}/sargathoth-s2-{name}.png', optimize=True); print(name, strip.shape)
print(f'base: sprite {W}x{H} at x={x0}; register with scale {W}/256, anchor {x0}+128*{W}/256')
