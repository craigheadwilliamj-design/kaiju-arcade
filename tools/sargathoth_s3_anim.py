#!/usr/bin/env python3
"""Build Sargathoth Stage 3's base sprite and its idle strip (procedural, like Stages 1 and 2: every frame is an
inverse-mapped, nearest-neighbour warp of the base, so the palette and pixel grid never change).

Usage: python3 -I tools/sargathoth_s3_anim.py s3-render.png out-dir

s3-render.png is the user's Stage 3 art: already clean native pixel art (184x120, binary alpha), so it needs no keying. It is
pasted bottom-aligned at x=36 in a 256x192 frame (centred: sprite centre 128), feet on row 191.

Stage 3 has torn free of the mound: a sprawling kelp colossus on four kelp legs with two hooked arms
raised high, crowned with a wrecked ship's hull, studded with pink bloom crystals, net, buoys and chain, two lime eyes over a
round lamprey maw ringed with teeth. Faces right (the maw is on the right).

Writes out-dir/sargathoth-s3.png (base, reduced to 64 colours by max coverage so the pink crystals, cream teeth and buoys,
orange chain and the brown hull keep their own colours, eyes repainted), sargathoth-s3-idle.png
(8 frames, 256x192). The walk is rigged and PixelLab-redrawn: tools/sargathoth_s3_walk.py.
  idle: the body swells and settles from the legs up, the frond canopy and the hull sway with a lag that grows with height, the
        raised arms drift loose like slime (a slow wave lagging out to the hooked tips, the two arms out of sync), the maw breathes open and shut, eyes pulse.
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
# the maw: a ring of cream teeth round a dark hole, centred at art (121.5,67)
MX, MY, MR = X0 + 121.5, FH - 120 + 67, 9.5
dm = np.hypot(xc - MX, yc - MY)
maw = np.clip(1 - dm / MR, 0, 1)
# the raised arms (art coordinates, as in tools/sargathoth_s3_walk_rig.py): weight 0 at the shoulder rising to 1 at the hook
ax, ay = xc - X0, yc - (FH - 120)
def soft(v, edge): return np.clip(v / edge, 0, 1)
armw = [(soft(66 - ax, 6) * soft(64 - ay, 6) * np.clip(np.hypot(ax - 62, ay - 58) / 55, 0, 1) ** 1.3, 0.0),
        (soft(ax - 122, 6) * soft(68 - ay, 6) * np.clip(np.hypot(ax - 128, ay - 56) / 55, 0, 1) ** 1.3, 2.2)]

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
    flex = sum(5.0 * w * np.sin(p + ph - 2.4 * w) for w, ph in armw)           # arms drift loose, the wave lagging out to the tips
    droop = sum(3.5 * w * np.cos(p + ph - 2.4 * w) for w, ph in armw)
    mw = 1 + .14 * math.sin(p + 1.5)                                           # maw opens and shuts
    sy = FH - (FH - yc) / sv + droop
    sx = cx + (xc - cx - sway - flex) / sh
    # scale the maw about its centre (inverse map: sample closer in when it opens)
    sx = sx + (MX - sx) * (1 - 1 / mw) * maw; sy = sy + (MY - sy) * (1 - 1 / mw) * maw
    return render(sx, sy, .25 * math.sin(p + .8))

for name, fn in (('idle', idle),):
    strip = np.zeros((FH, FW * N, 4), np.uint8)
    for i in range(N):
        f = fn(i); a = f[..., 3] > 0
        if a[:, 0].any() or a[:, -1].any() or a[0].any(): raise SystemExit(f'{name} frame {i} touches the frame edge')
        strip[:, i * FW:(i + 1) * FW] = f
    Image.fromarray(strip).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, strip.shape)
print(f'base: sprite {W}x{H} at x={x0}; register with scale {W}/256, anchor {x0}+128*{W}/256')
