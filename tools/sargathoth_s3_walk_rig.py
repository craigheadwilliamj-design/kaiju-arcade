#!/usr/bin/env python3
"""Rig Sargathoth Stage 3's four-legged walk or run (8 frames, 256x192) from the base: a diagonal gait where every foot clearly
lifts, swings forward and plants. This is the motion guide; PixelLab redraws it afterwards (see tools/sargathoth_s3_walk.py, which
assembles both).

Usage: python3 -I tools/sargathoth_s3_walk_rig.py public/assets/sargathoth-s3.png out.png [walk|run]

His four legs, by where they leave the body (art x on the 184x120 render, +36 in the frame):
  back-outer 5-48, back-inner 48-72, front-inner 72-118, front-outer 120-180 (he faces right, so the right two are the front pair).
Diagonal pairs step together: back-outer + front-inner, then back-inner + front-outer. Each leg is warped below the hip line: the
foot lifts LIFT px and swings STRIDE px forward while in the air, then pushes back along the ground while planted. The body bobs up
as a pair lifts and settles as it plants; the raised arms and canopy lag the body a little.
The raised arms are loose slime, not rock: each flops with the footfalls (twice a cycle), weighted toward the hooked tip and lagging
along the arm so the motion travels out to the tip like a whip, the two arms out of sync (ARM px at the tip).
  run: the same trot with longer, higher strides, a harder bob, the body sunk LOW px and leaning LEAN px forward at the crown,
       and the raised arms and canopy streaming back (SWAY) against the motion.
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]; mode = sys.argv[3] if len(sys.argv) > 3 else 'walk'; FW, FH, N, X0, Y0 = 256, 192, 8, 36, 72
MODES = {'walk': dict(LIFT=9.0, STRIDE=6.0, BOB=2.5, SWAY=1.5, LOW=0.0, LEAN=0.0, ARM=9.0),
         'run': dict(LIFT=13.0, STRIDE=11.0, BOB=4.0, SWAY=3.5, LOW=3.0, LEAN=4.0, ARM=12.0)}
LIFT, STRIDE, BOB, SWAY, LOW, LEAN, ARM = (MODES[mode][k] for k in ('LIFT', 'STRIDE', 'BOB', 'SWAY', 'LOW', 'LEAN', 'ARM'))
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
# the raised arms (art coordinates): shoulder, soft region, phase. Weight grows from 0 at the shoulder to 1 at the hook (55px out).
def soft(v, edge): return np.clip(v / edge, 0, 1)
ARMS = [((62, 58), soft(66 - ax, 6) * soft(64 - ay, 6), 0.0),            # far (left) arm
        ((128, 56), soft(ax - 122, 6) * soft(68 - ay, 6), 2.2)]           # near (right) arm
armw = [(m * np.clip(np.hypot(ax - sxy[0], ay - sxy[1]) / 55, 0, 1) ** 1.3, ph) for sxy, m, ph in ARMS]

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
    sway = SWAY * hn ** 2 * math.sin(2 * p - 1.0)                             # arms and canopy lag
    if mode == 'run': sway -= 2.0 * hn ** 2                                     # ...and stream back while running
    body = 1 - legw
    for w, ph in armw:                                                         # floppy arms: a lagged wave out to the tip
        q = 2 * p + ph - 2.4 * w
        dx += ARM * w * np.sin(q)
        dy -= .7 * ARM * w * np.cos(q)
        if mode == 'run': dx -= 3.0 * w                                        # dragged back by the speed
    sx = xc - dx - sway * body - LEAN * hn * body
    sy = yc + dy + bob * body - LOW * body
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    return o

strip = np.zeros((FH, FW * N, 4), np.uint8)
for i in range(N): strip[:, i * FW:(i + 1) * FW] = frame(i)
Image.fromarray(strip).save(out, optimize=True); print(out, strip.shape)
