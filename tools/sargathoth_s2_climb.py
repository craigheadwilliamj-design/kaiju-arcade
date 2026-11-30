#!/usr/bin/env python3
"""Build Sargathoth Stage 2's climb strips: like Stage 1 (tools/sargathoth_s1_climb.py) he is turned a quarter, belly (the mound's underside)
to the wall and crown out, but Stage 2 has arms, so the claws do the climbing. Every frame is posed upright with the same inverse-mapped,
nearest-neighbour warp as tools/sargathoth_s2_moves.py (the palette and pixel grid never change), with each arm moved on its own band,
then turned 90 degrees counter-clockwise (exact, no resampling). Turned, the near claw points up the wall and the chain-wrapped far arm
hangs down it.

Usage: python3 -I tools/sargathoth_s2_climb.py public/assets/sargathoth-s2.png out-dir

Writes out-dir/sargathoth-s2-climb-grab.png (5), sargathoth-s2-climb.png (8, loop), sargathoth-s2-climb-punch.png (8) and
sargathoth-s2-climb-mantle.png (9): 256x256 frames drawn with SG2_NATIVE (same scale and anchor as the 256x192 strips, bottom-aligned).
Body box: Stage 2 climbs with the shared body (sargBody() only applies SARG.body at Stage 1), C.playerWidth 48 x C.playerHeight 69, so the
wall line is 24 world units right of his centre: frame x = 127.5 + 24 * 143/120 = 156 (WALL). The mound's underside sits on it. The
turned body is 143 px (120 world units) long, bottom-aligned like Stage 1, so it hangs 8 units below the box (spriteDrop) and stands about
43 units above its 69-unit top.
  grab:   tips onto his side and slides onto the wall while the near claw swings up and out ahead, then slaps onto the wall above him.
  climb:  hand over claw: the near claw reaches up clear of the wall, plants and hauls down hard against it as the body heaves up behind it;
          the far arm shoves down the wall in counter-phase. A pedal wave creeps up the mound, the crown and hair trail.
  punch:  the near claw cocks back off the wall and up, the body drawing back, then rakes in and down the wall (flash and impact on frame 4)
          and recovers to the climb pose.
  mantle: the near claw reaches high over the edge and hooks it, then he tips back upright onto the roof as it hauls in, settling on the base.
"""
import math, sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; FW, FH, CH = 256, 192, 256
base = np.asarray(Image.open(src).convert('RGBA')).copy(); assert base.shape == (FH, FW, 4), base.shape
rows = np.nonzero(base[..., 3].any(1))[0]; cols = np.nonzero(base[..., 3].any(0))[0]
top = int(rows.min()); H = FH - top; x0, x1 = int(cols.min()), int(cols.max()) + 1; W = x1 - x0
cx = x0 + .56 * W                                                              # trunk axis (as tools/sargathoth_s2_anim.py)
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
r, g, b = (base[..., k].astype(int) for k in range(3))
eye = (base[..., 3] > 0) & (r == 140) & (g == 255) & (b == 20)
ANCHOR = 56 + 128 * 143 / 256                                                  # SG2_NATIVE
WALL = round(ANCHOR + 24 * 143 / 120)                                         # 156: the shared body's right edge
PX = 128; MID = CH - 1 - (PX - x0)                                            # belly mid-point on the wall (bottom-aligned column)
B0 = (PX, CH)

def render(sx, sy, pulse=0.):
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    if pulse:
        e = np.zeros((FH, FW), bool); e[ok] = eye[iy[ok], ix[ok]]
        o[e, :3] = np.clip(o[e, :3].astype(float) * (1 + pulse) + (pulse > 0) * pulse * 60, 0, 255).astype(np.uint8)
    return o

def pose(sv=1., sh=1., lean=0., drag=0., flutter=0., phase=0., nx=0., ny=0., fx=0., fy=0., shift=0., wave=0., wphase=0., pulse=0.):
    """Upright pose, in the base's own frame (turned afterwards, so +x here is up the wall and +y is into the wall). sv / sh: vertical /
    horizontal scale. lean / drag / flutter: crown forward, hair back, hair sway in px. nx, ny / fx, fy: near / far claw moved forward
    and down in px (each on its own band). shift: upper body forward in px, the mound's underside staying put. wave: pedal wave in the mound."""
    ub = (xc - x0) / W
    wv = wave * np.sin(2 * math.pi * (ub * 1.6 - wphase)) * np.exp(-np.clip((FH - yc) / H, 0, 1) * 4)
    ys = FH - (FH - yc) / (sv * (1 + wv))
    hs = np.clip((FH - ys) / H, 0, 1)
    off = lean * hs ** 1.3 - drag * hs ** 2.2 + flutter * hs ** 1.8 * np.sin(phase - 2.2 * hs) + shift * (1 - np.exp(-hs * 5))
    xs = cx + (xc - cx - off) / sh
    us = (xs - cx) / (W / 2)
    band = np.exp(-((hs - .38) / .2) ** 2)
    near = band * np.clip((us - .35) / .5, 0, 1); far = band * np.clip((-us - .35) / .5, 0, 1)
    return render(xs - nx * near - fx * far, ys - ny * near - fy * far, pulse)

def put(img, angle, t, dx=0, dy=0, flash=0.):
    """Tip `img` (a 256x192 frame) counter-clockwise by `angle` about its belly, travelling a fraction t of the way to the wall."""
    c = Image.new('RGBA', (FW, CH)); c.paste(Image.fromarray(img), (0, CH - FH))
    c = c.rotate(angle, resample=Image.NEAREST, center=B0, translate=(round((WALL - PX) * t + dx), round((MID - CH) * t + dy)))
    if flash:
        a = np.asarray(c).copy(); m = a[..., 3] > 0; a[m, :3] = np.clip(a[m, :3].astype(float) + flash * 70, 0, 255).astype(np.uint8); c = Image.fromarray(a)
    return c

def ease(t): return t * t * (3 - 2 * t)

def cling(t, **kw):
    """The climb cycle at phase t (0-8)."""
    p = 2 * math.pi * t / 8; s, c = math.sin(p), math.cos(p)
    # near claw: up while held off the wall (cos > 0), down hauling against it (cos < 0); far arm shoves in counter-phase
    k = dict(nx=11 * s, ny=-4 * c + 1, fx=-7 * s, fy=3 * c, shift=-3 * s, lean=2 - 2 * s, drag=2 + 2 * c, flutter=2, phase=p,
             sv=1 + .03 * c, wave=.12, wphase=t / 8, pulse=.2 * math.sin(p + .4))
    k.update(kw); return pose(**k)

def grab(i):
    t = [.15, .4, .65, .85, 1.][i]; e = ease(t)
    img = cling(0, nx=[4, 12, 18, 16][i], ny=[-6, -9, -7, 4][i]) if i < 4 else cling(0)   # swing up and out, slap onto the wall
    return put(img, 90 * e, e, dy=-10 * math.sin(math.pi * t))

def climb(i): return put(cling(i), 90, 1)

def punch(i):
    nx = [0, 6, 12, 15, 4, -8, -5, 0][i]; ny = [1, -5, -11, -14, 18, 15, 7, 1][i]   # cock up and out, then rake in and down
    img = cling(0, nx=nx, ny=ny, shift=[0, -2, -4, -5, 3, 2, 1, 0][i], fy=[3, 4, 5, 5, 0, 1, 2, 3][i], pulse=[.2, .2, .3, .4, .6, .4, .2, .2][i])
    return put(img, 90, 1, dx=[0, -2, -4, -5, 3, 1, 0, 0][i], flash=[0, 0, 0, 0, 1., .5, 0, 0][i])

def mantle(i):
    t = [0, .12, .27, .43, .58, .72, .85, .95, 1.][i]; s = ease(t)
    if t >= 1: img = base
    else:
        w = 1 - s                                                              # the climb pose fades out as he comes upright
        img = cling(0, nx=[0, 14, 20, 16, 10, 6, 3, 1][i] * 1., ny=[1, -8, -4, 3, 3, 2, 1, 0][i] * 1., fx=0, fy=0, shift=0, lean=2 * w,
                    drag=2 * w, flutter=2 * w, sv=1., wave=.12 * w, pulse=.2 * w)
    return put(img, 90 * (1 - s), 1 - s, dy=-14 * math.sin(math.pi * t))

for name, fn, n in (('grab', grab, 5), ('', climb, 8), ('punch', punch, 8), ('mantle', mantle, 9)):
    strip = np.zeros((CH, FW * n, 4), np.uint8)
    for i in range(n):
        f = np.asarray(fn(i)); strip[:, i * FW:(i + 1) * FW] = f; a = f[..., 3]
        assert not a[:, 0].any() and not a[:, -1].any() and not a[0].any(), f'{name or "climb"} frame {i} touches the cell edge'
        if name == '':
            right = int(np.nonzero(a.any(0))[0].max()); assert abs(right - WALL) <= 3, f'climb frame {i}: belly edge at {right}, wall line {WALL}'
    Image.fromarray(strip).save(f'{out}/sargathoth-s2-climb{"-" + name if name else ""}.png', optimize=True); print(name or 'climb', strip.shape)
end = np.asarray(Image.open(f'{out}/sargathoth-s2-climb-mantle.png'))[CH - FH:, -FW:]
assert (end == base).all(), 'mantle must end on the base pose'
print(f'wall line x={WALL} (anchor {ANCHOR}), belly mid-point y={MID}')
