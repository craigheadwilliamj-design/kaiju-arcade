#!/usr/bin/env python3
"""Rig Sargathoth Stage 3's jump strips (256x192, SG3_NATIVE) from the base: the motion guide PixelLab redraws afterwards (see
tools/sargathoth_s3_walk.py, which assembles them). Same frame counts as Stage 1 (rise 6, air 4, land 5); the game moves him up
and down, so the feet stay on row 191 and the strips only shape the body.

Usage: python3 -I tools/sargathoth_s3_jump_rig.py public/assets/sargathoth-s3.png out-dir
Writes out-dir/rig-jump-rise.png, rig-jump-air.png, rig-jump-land.png.

Uses the walk rig's leg bands and arm weights (four legs, two raised arms that are loose slime):
  jump-rise (6): sags into a squash (legs splay, arms droop and sag out), then springs tall and thin, legs drawn in under him and
                 the arms whipping up and back.
  jump-air (4):  stretched a little, legs tucked in and paddling out of step, arms floating up and flopping on a lagged wave.
  jump-land (5): splats down wide and flat (legs splayed out, arms slapped down and out), rebounds a little tall, settles to the base
                 (the last frame is the base exactly, so the hand-off to the idle is seamless).
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]; FW, FH, X0, Y0 = 256, 192, 36, 72
base = np.asarray(Image.open(src).convert('RGBA'))
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
ay = yc - Y0; ax = xc - X0; cx = X0 + 92
legw = np.clip((ay - 84) / 24, 0, 1) ** 1.2
LEGS = {'back-outer': (26, 22, 0.0), 'back-inner': (60, 12, math.pi), 'front-inner': (95, 23, 0.0), 'front-outer': (150, 30, math.pi)}
def band(c, h): return np.clip((h + 4 - np.abs(ax - c)) / 6, 0, 1)
legs = [(band(c, h) * legw, np.sign(c - 92), ph) for c, h, ph in LEGS.values()]
def soft(v, edge): return np.clip(v / edge, 0, 1)
arms = [(soft(66 - ax, 6) * soft(64 - ay, 6) * np.clip(np.hypot(ax - 62, ay - 58) / 55, 0, 1) ** 1.3, -1, 0.0),
        (soft(ax - 122, 6) * soft(68 - ay, 6) * np.clip(np.hypot(ax - 128, ay - 56) / 55, 0, 1) ** 1.3, 1, 2.2)]

def render(sv=1., sh=1., splay=0., lift=0., paddle=None, arm_out=0., arm_dy=0., arm_back=0., wave=None):
    """sv/sh: body scale about the feet / centre; splay: legs pushed out (+) or drawn in (-); lift: feet drawn up into the body;
    paddle: (phase, px) legs swinging out of step; arm_out/arm_dy/arm_back: arm tips pushed outward / down (+) / back; wave: (phase, px)."""
    dx = np.zeros((FH, FW)); dy = np.zeros((FH, FW))
    for m, side, ph in legs:
        dx += m * splay * side; dy -= m * lift
        if paddle: dx += m * paddle[1] * math.sin(paddle[0] + ph)
    for w, side, ph in arms:
        dx += w * (arm_out * side - arm_back); dy += w * arm_dy
        if wave: q = wave[0] + ph - 2.4 * w; dx += wave[1] * w * np.sin(q); dy -= .7 * wave[1] * w * np.cos(q)
    sx = cx + (xc - dx - cx) / sh; sy = FH - (FH - (yc - dy)) / sv
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    return o

RISE = [dict(sv=.93, sh=1.04, splay=2, arm_out=2, arm_dy=4),
        dict(sv=.84, sh=1.09, splay=5, arm_out=4, arm_dy=8),
        dict(sv=.78, sh=1.13, splay=7, arm_out=5, arm_dy=11),                 # deepest sag
        dict(sv=.98, sh=1.0, splay=1, arm_dy=0, arm_back=4),
        dict(sv=1.12, sh=.93, splay=-4, lift=3, arm_dy=-8, arm_back=8),         # springs tall, arms whip up and back
        dict(sv=1.16, sh=.91, splay=-5, lift=5, arm_dy=-10, arm_back=6)]
AIR = [dict(sv=1.06, sh=.95, splay=-4, lift=5, paddle=(2 * math.pi * t / 4, 3), arm_dy=-6, wave=(2 * math.pi * t / 4, 6)) for t in range(4)]
LAND = [dict(sv=.74, sh=1.17, splay=9, arm_out=6, arm_dy=10),                  # splat
        dict(sv=.82, sh=1.11, splay=6, arm_out=4, arm_dy=7, wave=(0, 3)),
        dict(sv=.97, sh=1.02, splay=2, arm_dy=-3, wave=(1.6, 4)),
        dict(sv=1.04, sh=.98, splay=-1, arm_dy=-2, wave=(3.2, 2)),            # small rebound
        dict()]                                                               # the base
for name, frames in (('rise', RISE), ('air', AIR), ('land', LAND)):
    strip = np.concatenate([render(**f) for f in frames], 1)
    Image.fromarray(strip).save(f'{out}/rig-jump-{name}.png', optimize=True); print(name, strip.shape)
