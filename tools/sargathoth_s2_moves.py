#!/usr/bin/env python3
"""Build Sargathoth Stage 2's run, jump and crouch strips from the committed base still (same procedural warp as tools/sargathoth_s2_anim.py:
every frame is an inverse-mapped, nearest-neighbour warp of the base, so the palette and pixel grid never change). Mirrors
tools/sargathoth_s1_run.py, _jump.py and _crouch.py with the same frame counts, but Stage 2 has arms, so the claws move on their own bands.

Usage: python3 -I tools/sargathoth_s2_moves.py public/assets/sargathoth-s2.png out-dir

Writes out-dir/sargathoth-s2-<strip>.png, 256x192 frames, same frame and anchor as the idle / walk (SG2_NATIVE):
  run (8):         a lumbering surge: trunk pitched forward with the crown leading, the mound's pedal wave twice the walk's (two crests,
                   two loops a cycle), a heave, and the arms pumping against each other with the hair streaming back. He stays on the street (no hop: he slides).
  jump-rise (6):   bunches down into the mound, claws pressed to the street, then stretches tall and thin on his gas bladders, arms
                   swept down and back, crown trailing.
  jump-air (4):    held long, the bladders breathing, hair and arms trailing up, a slight float.
  jump-land (5):   slaps down flat and spreads, claws flung out to the sides, rebounds and settles to the base.
  crouch-down (5): sinks into his base to CROUCH (.6) of his height while the mound spreads at the street like a holdfast and the claws
                   draw in and plant down beside it; eyes dim.
  crouch (4):      anchored: pressed low and wide, a slow breath, the hair barely stirring.
  crouch-up (5):   heaves back up with a small overshoot, the arms swinging back out, and settles to the base.
The arm bands and hair weights are evaluated in source space (after the vertical scale), so they stay on the claws however far he squashes.
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; FW, FH = 256, 192
base = np.asarray(Image.open(src).convert('RGBA')).copy(); assert base.shape == (FH, FW, 4), base.shape
rows = np.nonzero(base[..., 3].any(1))[0]; cols = np.nonzero(base[..., 3].any(0))[0]
top = int(rows.min()); H = FH - top; x0, x1 = int(cols.min()), int(cols.max()) + 1; W = x1 - x0
cx = x0 + .56 * W                                                              # trunk axis (as tools/sargathoth_s2_anim.py)
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
r, g, b = (base[..., k].astype(int) for k in range(3))
eye = (base[..., 3] > 0) & (r == 140) & (g == 255) & (b == 20)
CROUCH = .6

def render(sx, sy, pulse=0.):
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    if pulse:
        e = np.zeros((FH, FW), bool); e[ok] = eye[iy[ok], ix[ok]]
        o[e, :3] = np.clip(o[e, :3].astype(float) * (1 + pulse) + (pulse > 0) * pulse * 60, 0, 255).astype(np.uint8)
    return o

def pose(sv, sh, lean=0., drag=0., flutter=0., phase=0., spread=0., swell=0., arms_out=0., swing=0., lift=0., wave=0., wphase=0., wcrests=1.6,
         hop=0., pulse=0.):
    """sv / sh: vertical / horizontal scale. lean: crown pushed forward in px (whole trunk, growing with height). drag: hair trails back in px
    (top only). flutter: hair sway in px. spread: extra width at the street (the mound flattening out), as a fraction. swell: upper-body
    bulge (bladders), as a fraction. arms_out: both claws out (+) or drawn in (-) in px. swing: both claws forward (+) / back in px (near
    forward = far back, so they pump against each other). lift: claws up (+) in px. wave: pedal-wave amplitude in the mound; wphase its
    phase; wcrests crests across the body. hop: whole body lifted off the street in px."""
    ub = (xc - x0) / W
    wv = wave * np.sin(2 * math.pi * (ub * wcrests - wphase)) * np.exp(-np.clip((FH - yc) / H, 0, 1) * 4)
    ys = FH - (FH - yc - hop) / (sv * (1 + wv))                                     # source row
    hs = np.clip((FH - ys) / H, 0, 1)                                              # source height: 0 at the street, 1 at the crown
    sw = sh * (1 + spread * np.exp(-hs * 6)) * (1 + swell * np.exp(-((hs - .6) / .25) ** 2))
    off = lean * hs ** 1.3 - drag * hs ** 2.2 + flutter * hs ** 1.8 * np.sin(phase - 2.2 * hs)
    xs = cx + (xc - cx - off) / sw
    us = (xs - cx) / (W / 2)
    band = np.exp(-((hs - .38) / .2) ** 2)
    near = band * np.clip((us - .35) / .5, 0, 1); far = band * np.clip((-us - .35) / .5, 0, 1)
    xs = xs - arms_out * (near - far) - swing * (near + far)
    ys = ys + lift * (near + far) / max(sv, .3)
    return render(xs, ys, pulse)

def run(t):
    p = 2 * math.pi * t / 8
    heave = math.sin(p)                                                          # +1 stretched / lunging, -1 gathered
    return pose(1 - .1 * heave, 1 + .03 * heave, lean=11 + 5 * heave, drag=4 + 3 * math.cos(p), flutter=3, phase=2 * p, swing=7 * math.sin(p + .8),
                lift=3 * math.cos(p + .8), wave=.17, wphase=2 * t / 8, wcrests=3, pulse=.3 * math.sin(p + .4))

def rise(i):                  # 0-1 bunch down, claws to the street; 2-5 stretch tall, arms swept down and back
    return pose([.84, .7, 1.16, 1.3, 1.4, 1.42][i], [1.05, 1.09, .94, .88, .84, .84][i], lean=[1, 2, 0, -1, -1, -1][i], drag=[0, 0, 5, 8, 10, 10][i],
                flutter=[0, 0, 1.5, 2.5, 3, 3][i], phase=i * 1.3, spread=[.04, .1, 0, 0, 0, 0][i], arms_out=[3, 5, -2, -4, -5, -5][i],
                swing=[0, 0, -3, -5, -6, -6][i], lift=[-2, -4, -6, -8, -9, -9][i], pulse=[0, 0, .1, .2, .3, .3][i])

def air(i):                   # loop: long, bladders breathing, hair and arms trailing up, a slight float
    p = 2 * math.pi * i / 4
    return pose(1.36 + .03 * math.sin(p), .86 - .015 * math.sin(p), drag=8, flutter=3.4, phase=p, swell=.05 * math.sin(p + 1), arms_out=2 + math.sin(p),
                swing=-4, lift=10 + 3 * math.sin(p + .7), hop=2 * math.sin(p), pulse=.3 * math.sin(p))

def land(i):                  # slap flat and spread, claws flung out; rebound; settle
    return pose([.64, .8, 1.08, .97, 1.0][i], [1.1, 1.07, .96, 1.02, 1.0][i], lean=[2, 1, -1, 0, 0][i], drag=[-2, 0, 3, 0, 0][i],
                flutter=[1, 1.4, 2, 1, 0][i], phase=i * 1.6, spread=[.14, .08, 0, .02, 0][i], arms_out=[8, 5, -1, 1, 0][i],
                lift=[-3, -1, 2, 0, 0][i], pulse=[.3, .2, .1, 0, 0][i])

def down(i):                  # sink, the mound spreading like a holdfast, claws drawn in and planted
    return pose([.9, .78, .68, .62, CROUCH][i], [1.01, 1.03, 1.04, 1.05, 1.05][i], lean=[1, 3, 4, 4, 3][i], flutter=[0, 1, 1.4, 1.1, .8][i],
                phase=i * 1.4, spread=[.03, .08, .13, .17, .18][i], arms_out=[-1, -3, -5, -6, -6][i], lift=[0, -1, -2, -3, -3][i],
                pulse=[0, -.1, -.2, -.25, -.25][i])

def loop(i):                  # anchored: low and wide, slow breath
    p = 2 * math.pi * i / 4
    return pose(CROUCH + .015 * math.sin(p), 1.05 - .005 * math.sin(p), lean=3, flutter=.9, phase=p, spread=.18, arms_out=-6 + .6 * math.sin(p + 1),
                lift=-3, pulse=-.2 + .05 * math.sin(p))

def up(i):                    # heave up with a small overshoot, arms swinging back out
    return pose([.67, .83, 1.05, 1.03, 1.0][i], [1.04, 1.02, .98, .995, 1.0][i], lean=[2, -1, -3, -1, 0][i], flutter=[1, 1.8, 2, 1, 0][i],
                phase=i * 1.5, spread=[.14, .06, 0, 0, 0][i], arms_out=[-5, -2, 2, 1, 0][i], lift=[-2, 1, 2, 0, 0][i], pulse=[-.1, 0, .15, .05, 0][i])

heights = {}
for name, fn, n in (('run', run, 8), ('jump-rise', rise, 6), ('jump-air', air, 4), ('jump-land', land, 5),
                    ('crouch-down', down, 5), ('crouch', loop, 4), ('crouch-up', up, 5)):
    strip = np.zeros((FH, FW * n, 4), np.uint8); hs = []
    for i in range(n):
        strip[:, i * FW:(i + 1) * FW] = fn(i); a = strip[:, i * FW:(i + 1) * FW, 3]
        assert not a[:, 0].any() and not a[:, -1].any() and not a[0].any(), f'{name} frame {i} touches the cell edge'
        hs.append(FH - int(np.nonzero(a.any(1))[0].min()))
    Image.fromarray(strip).save(f'{out}/sargathoth-s2-{name}.png', optimize=True); heights[name] = hs
    print(name, strip.shape, 'heights', hs)
print(f'base height {H}; crouch loop at {min(heights["crouch"]) / H:.2f}-{max(heights["crouch"]) / H:.2f} of it')
