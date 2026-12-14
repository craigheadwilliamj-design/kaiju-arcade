#!/usr/bin/env python3
"""Rig Sargathoth Stage 2's idle, walk and run (8 frames each, 256x192, SG2_NATIVE) from the base, with Stage 3's loose slime:
the arms are never rigid. Each clawed frond arm flops on a wave that starts at the shoulder and lags out to the claw like a whip,
the two arms out of sync (IDLE 5px at the claw tips, walk 9px, run 12px), and the mound sloshes as goo instead of only rolling.

Usage: python3 -I tools/sargathoth_s2_rig.py public/assets/sargathoth-s2.png out.png idle|walk|run
       python3 -I tools/sargathoth_s2_rig.py held.png out.png carry      (held.png: frame 0 of public/assets/sargathoth-s2-carry.png)

idle is final as it comes out (a procedural warp, like Stage 3's idle). walk and run are motion guides that PixelLab redraws
afterwards (/edit-animation-v2, as Stage 3's walk and run; see tools/sargathoth_s2_walk.py, which assembles them).

Frame coordinates on the base (143x129 sprite at x=56, ground at row 191):
  far arm: shoulder ~(100,105), the chain-wrapped claw hangs to the left, x 60-100, rows 112-168.
  near arm: shoulder ~(165,115), the claw hangs to the right, x 165-200, rows 112-165.
  the mound: rows 165-191, x 56-199. He has no legs: he creeps on a pedal wave along the mound's underside.
  walk: the mound's front edge oozes forward and the back drags in after it (a slosh that travels back along it), the trunk heaves
        low-and-long then bunches up, the crown and hair trail, the arms flop with each heave (twice a cycle).
  run:  the same with a deeper slosh, the trunk pitched forward LEAN px at the crown and sunk LOW px, and the arms streaming back.
  carry: the walk on the held pose (SG2_LEFT: the base 48px left, the near claw raised overhead holding the prop): the far arm flops
        as in the walk; the raised arm only sways UP px at the claw, lagging the body, so the prop rides steady over him.
"""
import math, sys, numpy as np
from PIL import Image
src, out, mode = sys.argv[1:4]; FW, FH, N = 256, 192, 8
MODES = {'idle': dict(ARM=5.0, SLOSH=0.0, HEAVE=0.0, LEAN=0.0, LOW=0.0, SWAY=3.0),
         'walk': dict(ARM=9.0, SLOSH=5.0, HEAVE=.06, LEAN=0.0, LOW=0.0, SWAY=1.8),
         'run': dict(ARM=12.0, SLOSH=8.0, HEAVE=.09, LEAN=6.0, LOW=4.0, SWAY=3.0),
         'carry': dict(ARM=7.0, SLOSH=5.0, HEAVE=.06, LEAN=0.0, LOW=0.0, SWAY=1.8)}
ARM, SLOSH, HEAVE, LEAN, LOW, SWAY = (MODES[mode][k] for k in ('ARM', 'SLOSH', 'HEAVE', 'LEAN', 'LOW', 'SWAY'))
UP = 3.0                                                                       # carry: the raised claw's sway at its tip
base = np.asarray(Image.open(src).convert('RGBA')); assert base.shape == (FH, FW, 4), base.shape
rows = np.nonzero(base[..., 3].any(1))[0]; cols = np.nonzero(base[..., 3].any(0))[0]
top = int(rows.min()); H = FH - top; x0, x1 = int(cols.min()), int(cols.max()) + 1; W = x1 - x0
if mode == 'carry': top, H, x0, x1, W = 63, 129, 8, 151, 143                 # the base's own geometry, shifted to SG2_LEFT
cx = x0 + .56 * W
r, g, b = (base[..., k].astype(int) for k in range(3))
eye = (base[..., 3] > 0) & (r == 140) & (g == 255) & (b == 20)
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
hn = np.clip((FH - yc) / H, 0, 1)                                              # 0 at the street, 1 at the crown
def soft(v, edge): return np.clip(v / edge, 0, 1)
# arm weights: 0 at the shoulder, 1 at the claw tip (50px out), only inside the arm's region (the mound and trunk stay put)
ARMS = [((100, 105), soft(104 - xc, 8) * soft(170 - yc, 6) * soft(yc - 92, 6), 0.0),       # far (left) arm
        ((165, 115), soft(xc - 161, 8) * soft(168 - yc, 6) * soft(yc - 100, 6), 2.2)]      # near (right) arm
if mode == 'carry':                                                            # far arm 48px left; the near arm is the raised one
    ARMS = [((52, 105), soft(56 - xc, 8) * soft(170 - yc, 6) * soft(yc - 92, 6), 0.0)]
armw = [(m * np.clip(np.hypot(xc - s[0], yc - s[1]) / 50, 0, 1) ** 1.3, ph) for s, m, ph in ARMS]
# the raised arm (carry): 0 at the shoulder (about (106,78)) rising to 1 at the claw (50px up)
upw = (soft(xc - 88, 6) * soft(80 - yc, 6) * np.clip((78 - yc) / 50, 0, 1) ** 1.2) if mode == 'carry' else 0 * xc
mound = np.clip((yc - 160) / 20, 0, 1)                                         # 0 above the mound, 1 at the street
ub = np.clip((xc - x0) / W, 0, 1)                                              # 0 back edge .. 1 front edge

def render(sx, sy, pulse=0.):
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    if pulse:
        e = np.zeros((FH, FW), bool); e[ok] = eye[iy[ok], ix[ok]]
        o[e, :3] = np.clip(o[e, :3].astype(float) * (1 + pulse) + (pulse > 0) * pulse * 60, 0, 255).astype(np.uint8)
    return o

def frame(t):
    p = 2 * math.pi * t / N
    dx = np.zeros((FH, FW)); dy = np.zeros((FH, FW))
    k = 1 if mode == 'idle' else 2                                             # arms flop once a breath, twice a stride cycle
    for w, ph in armw:                                                         # the lagged wave out to the claw
        q = k * p + ph - 2.4 * w
        dx += ARM * w * np.sin(q); dy += .7 * ARM * w * np.cos(q)
        if mode == 'run': dx -= 4.0 * w                                        # dragged back by the speed
        if mode == 'carry': dx += 4.0 * w                                      # held in a little: the frame's left edge is close
    dx += UP * upw * math.sin(p - 1.2); dy += .4 * UP * upw * math.cos(2 * p - 1.2)  # the raised claw sways, lagging the body
    if mode == 'idle':
        sv = 1 + .035 * math.sin(p); sh = 1 - .01 * math.sin(p)
        sway = SWAY * hn ** 1.8 * np.sin(p - 1.8 * hn) + .7 * hn * np.sin(2 * p + 2.4 * hn)
        sy = FH - (FH - yc) / sv - dy
        sx = cx + (xc - cx - sway - dx) / sh
        return render(sx, sy, .25 * math.sin(p + .8))
    heave = math.sin(p)                                                        # +1 stretched long and low, -1 bunched up tall
    sv = 1 - HEAVE * heave; sh = 1 + .66 * HEAVE * heave
    lean = 7 * hn ** 1.4 * (np.sin(p - .9 * hn) * .5 + .5) - 2 + LEAN * hn ** 1.2  # the crown trails the base, pitched at a run
    lean += SWAY * hn ** 2 * np.sin(2 * p - 2 * hn)                            # the hair flaps behind
    # the goo: the front of the mound oozes forward first, the back drags after it (the slosh travels back along the mound)
    slosh = SLOSH * mound * np.sin(p + 2.2 * (1 - ub))
    wave = .16 * np.sin(2 * math.pi * (ub * 1.6 - t / N)) * np.exp(-hn * 5)   # pedal wave along the underside, travelling forward
    sy = FH - (FH - yc) / (sv * (1 + wave)) - dy - LOW * (1 - mound)
    sx = cx + (xc - cx - lean - dx - slosh - 3.0 * heave * (1 - hn) ** 2) / sh
    return render(sx, sy, .2 * math.sin(p + .4))

strip = np.zeros((FH, FW * N, 4), np.uint8)
for i in range(N):
    f = frame(i); a = f[..., 3] > 0
    if a[:, -1].any() or a[0].any() or a[:, 0].sum() > (6 if mode == 'carry' else 0): raise SystemExit(f'{mode} frame {i} touches the frame edge')
    strip[:, i * FW:(i + 1) * FW] = f
Image.fromarray(strip).save(out, optimize=True); print(out, mode, strip.shape)
