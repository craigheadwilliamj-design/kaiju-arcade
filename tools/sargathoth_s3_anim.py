#!/usr/bin/env python3
"""Build Sargathoth Stage 3's base sprite and its idle / walk strips (procedural, like Stages 1 and 2: every frame is an
inverse-mapped, nearest-neighbour warp of the base, so the palette and pixel grid never change).

Usage: python3 -I tools/sargathoth_s3_anim.py s3-render.png out-dir

s3-render.png is the user's Stage 3 art: already clean native pixel art (184x120, binary alpha), so it needs no keying. It is
pasted bottom-aligned at x=36 in a 256x192 frame (centred: sprite centre 128), feet on row 191.

Stage 3 has torn free of the mound: a sprawling kelp colossus on three root-legs (a wide outer arch on each side and a thick
centre trunk), crowned with a wrecked ship's hull, studded with pink bloom crystals, net, buoys and chain, two lime eyes over a
round lamprey maw ringed with teeth. Faces right (the maw is on the right).

Writes out-dir/sargathoth-s3.png (base, reduced to 64 colours by max coverage so the pink crystals, cream teeth and buoys,
orange chain and the brown hull keep their own colours, eyes repainted), sargathoth-s3-idle.png and sargathoth-s3-walk.png
(8 frames each, 256x192).
  idle: the body swells and settles from the legs up, the frond canopy and the hull sway with a lag that grows with height, the
        outer arches flex out of phase, the maw breathes open and shut, eyes pulse.
  walk: a tripod gait: the two outer arches lift and step together, then the centre trunk; the body bobs low on each plant and
        leans into the step, the canopy trails.
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; FW, FH, N, COLORS, X0 = 256, 192, 8, 64, 36

art = np.asarray(Image.open(src).convert('RGBA'))
if art.shape[:2] != (120, 184): raise SystemExit(f'expected the 184x120 Stage 3 art, got {art.shape[1]}x{art.shape[0]}')
k = np.zeros((FH, FW, 4), np.uint8); k[FH - 120:, X0:X0 + 184] = art
solid = k[..., 3] >= 128
r, g, b = (k[..., i].astype(int) for i in range(3))
gy, gx = np.mgrid[0:FH, 0:FW]
# eyes: the pure lime slits above the maw (frond highlights are yellower; a stray lime pixel low on the body doesn't count)
eyes = solid & (g > 180) & (b < 100) & (r < 175) & (gy < FH - 120 + 70) & (gx > X0 + 100)
q = Image.fromarray(k[..., :3][solid].reshape(1, -1, 3)).quantize(COLORS, Image.MAXCOVERAGE, dither=Image.NONE, kmeans=3)
qc = np.zeros_like(k[..., :3]); qc[solid] = np.asarray(q.convert('RGB')).reshape(-1, 3)
base = np.zeros_like(k); base[..., :3] = qc; base[..., 3] = np.where(solid, 255, 0); base[~solid] = 0
EYE = (140, 255, 20, 255); base[eyes] = EYE
Image.fromarray(base).save(f'{out}/sargathoth-s3.png', optimize=True)

rows = np.nonzero(base[..., 3].any(1))[0]; cols = np.nonzero(base[..., 3].any(0))[0]
top = int(rows.min()); H = FH - top; x0, x1 = int(cols.min()), int(cols.max()) + 1; W = x1 - x0
cx = x0 + .5 * W
eye = np.all(base == EYE, axis=2)
yc = gy + .5; xc = gx + .5
hn = np.clip((FH - yc) / H, 0, 1)                                              # 0 at the ground, 1 at the crown
u = (xc - cx) / (W / 2)                                                        # -1 far edge (left), +1 near edge (right)
ub = (xc - x0) / W                                                             # 0..1 across the sprite
# the maw: a ring of cream teeth round a dark hole, centred at art (121.5,67)
MX, MY, MR = X0 + 121.5, FH - 120 + 67, 9.5
dm = np.hypot(xc - MX, yc - MY)
maw = np.clip(1 - dm / MR, 0, 1)
# the three root-legs, by where they meet the ground (art columns 0-48, 55-118, 125-178), fading out by 45% of his height
def band(a, c):
    lo, hi = (X0 + a) / 1, (X0 + c) / 1
    return np.clip(np.minimum(xc - lo + 6, hi + 6 - xc) / 10, 0, 1)
legh = np.clip(1 - hn / .45, 0, 1) ** 1.3
outer = (band(0, 48) + band(125, 178)) * legh; centre = band(55, 118) * legh
arches = np.exp(-((hn - .6) / .25) ** 2) * np.clip((np.abs(u) - .45) / .4, 0, 1)

def render(sx, sy, pulse=0.):
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    if pulse:
        e = np.zeros((FH, FW), bool); e[ok] = eye[iy[ok], ix[ok]]
        o[e, :3] = np.clip(o[e, :3].astype(float) * (1 + pulse) + (pulse > 0) * pulse * 60, 0, 255).astype(np.uint8)
    return o

def idle(t):
    p = 2 * math.pi * t / N
    sv = 1 + .03 * math.sin(p); sh = 1 - .008 * math.sin(p)                   # swell: taller, a touch narrower
    sway = 2.6 * hn ** 1.8 * np.sin(p - 1.8 * hn) + .6 * hn * np.sin(2 * p + 2.4 * hn)
    flex = 1.6 * arches * np.sign(u) * np.sin(p + 1.2 * np.sign(u))           # outer arches breathe out and in, out of phase
    mw = 1 + .14 * math.sin(p + 1.5)                                           # maw opens and shuts
    sy = FH - (FH - yc) / sv - 1.0 * arches * np.sin(p + 2.0)
    sx = cx + (xc - cx - sway - flex) / sh
    # scale the maw about its centre (inverse map: sample closer in when it opens)
    sx = sx + (MX - sx) * (1 - 1 / mw) * maw; sy = sy + (MY - sy) * (1 - 1 / mw) * maw
    return render(sx, sy, .25 * math.sin(p + .8))

def walk(t):
    p = 2 * math.pi * t / N
    la, lb = max(0., math.sin(p)), max(0., -math.sin(p))                      # outer arches step on the first half, the centre on the second
    fa, fb = -math.cos(p), math.cos(p)                                         # each foot swings back-to-front while lifted, front-to-back while planted
    bob = 2.2 * abs(math.sin(p))                                               # body rises mid-step, drops on each plant
    lift = 6.0 * (outer * la + centre * lb)
    stride = 4.0 * (outer * fa + centre * fb) * legh
    lean = 3.0 * hn ** 1.4 * (.5 + .5 * np.sin(2 * p - 1.2 * hn)) - 1.5          # canopy leans in and trails, twice per cycle
    lean += 1.4 * hn ** 2 * np.sin(2 * p - 2 * hn)
    heave = 1 - .025 * math.cos(2 * p)
    sy = FH - (FH - yc) / heave + bob * (1 - legh) + lift
    sx = cx + (xc - cx - lean - stride - 1.2 * arches * np.sign(u) * math.sin(p))
    return render(sx, sy, .2 * math.sin(p + .4))

for name, fn in (('idle', idle), ('walk', walk)):
    strip = np.zeros((FH, FW * N, 4), np.uint8)
    for i in range(N):
        f = fn(i); a = f[..., 3] > 0
        if a[:, 0].any() or a[:, -1].any() or a[0].any(): raise SystemExit(f'{name} frame {i} touches the frame edge')
        strip[:, i * FW:(i + 1) * FW] = f
    Image.fromarray(strip).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, strip.shape)
print(f'base: sprite {W}x{H} at x={x0}; register with scale {W}/256, anchor {x0}+128*{W}/256')
