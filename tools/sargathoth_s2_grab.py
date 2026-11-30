#!/usr/bin/env python3
"""Build Sargathoth Stage 2's grab and throw strips and print the grab, carry and carry-walk hold points. Stage 2 grabs with his near claw, not a
crown tentacle: he bows forward, the near arm reaches down to the street in front, closes round the prop, hoists it up over his head and sets
it on his crown, then the arm swings back down. The carry strips reuse the S2 idle and walk with the prop riding the crown; the throw is an
overhand hurl with the same arm.

Procedural, not PixelLab (PixelLab wasn't reachable from the session that drew this card): the near arm is cut out of the base along the
seam where it leaves the trunk and moved as a rigid puppet piece, rotated about the shoulder and stretched along its length, while the body
is bowed and squashed with the same inverse-mapped, nearest-neighbour warp as tools/sargathoth_s2_moves.py. A disc of the shoulder stays on
the body so the joint never opens. Every pixel is a base pixel, so the palette and pixel grid never change.

Usage: python3 -I tools/sargathoth_s2_grab.py tools/sargathoth-s2-left.png public/assets/sargathoth-s2-idle.png public/assets/sargathoth-s2-walk.png out-dir
Writes out-dir/sargathoth-s2-grab.png (13 frames) and sargathoth-s2-throw.png (8), 256x192 frames on the SG2_LEFT layout (the S2 base at x=8),
and prints the hold arrays to paste into SARGATHOTH_S2 in src/presentation.ts.
  grab (13 @ 22): 0-1 bows and swings the claw down, 2 the claw lands on the street ahead (the prop waits there: frames 0-2 hold that spot),
                  3 it closes round the prop, 4-8 hoists it up in front and over his head, 9 sets it on the crown, 10-12 the arm swings back
                  down to his side and he straightens up (the prop rests on the crown: the carry spot).
  throw (8 @ 18): the prop leaves on the key press, so it starts mid-throw: the arm is up behind the crown, 1-3 whips forward overhand and
                  extends out low ahead, 4-6 recovers, 7 is the base.
Hold points are frame px, the prop's bottom-centre: the grip point between the claw's fingers, carried through the same transform as the arm.
"""
import math, sys, numpy as np
from PIL import Image
left_p, idle_p, walk_p, out = sys.argv[1:5]; FW, FH = 256, 192
base = np.asarray(Image.open(left_p).convert('RGBA')).copy(); assert base.shape == (FH, FW, 4), base.shape
cols = np.nonzero(base[..., 3].any(0))[0]; rows = np.nonzero(base[..., 3].any(1))[0]
assert (cols.min(), cols.max()) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'
top = int(rows.min()); H = FH - top
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
solid = base[..., 3] > 0
# The near arm: right of the seam where it leaves the trunk (the shoulder at y 117-127, the upper arm and claw below), down to the claw tips.
ARM = solid & (gy >= 117) & (gy <= 162) & (((gy < 128) & (gx >= 107)) | ((gy >= 128) & (gy < 138) & (gx >= 112)) | ((gy >= 138) & (gx >= 116)))
from scipy import ndimage as nd
lab, k = nd.label(ARM, np.ones((3, 3)))                                       # keep the arm itself: drop hair-tip scraps the box caught
ARM = lab == int(np.argmax(nd.sum(ARM, lab, range(1, k + 1)))) + 1
P = np.array([112., 121.])                                                    # shoulder pivot
GRIP = np.array([136., 156.])                                                 # between the claw's fingers: where the prop sits
D0 = (GRIP - P) / np.linalg.norm(GRIP - P)                                    # the arm's own axis (stretch runs along it)
REST = math.degrees(math.atan2(*(GRIP - P)[::-1]))                            # about 55.6 degrees below horizontal
STUB = ARM & ((gx + .5 - P[0]) ** 2 + (gy + .5 - P[1]) ** 2 <= 36)            # shoulder disc kept on the body
body_src = base.copy(); body_src[ARM & ~STUB] = 0
arm_src = np.zeros_like(base); arm_src[ARM] = base[ARM]

def sample(img, sx, sy):
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(img); o[ok] = img[iy[ok], ix[ok]]; return o

def body_pose(lean, sv):
    """Bow the body: rows squash by sv toward the street; the trunk leans forward by lean px at the crown (growing linearly with height)."""
    ys = FH - (FH - yc) / sv; hs = np.clip((FH - ys) / H, 0, 1)
    return sample(body_src, xc - lean * hs, ys)

def moved(p, lean, sv):
    """Where a source point lands under body_pose (the forward map)."""
    return np.array([p[0] + lean * (FH - p[1]) / H, FH - (FH - p[1]) * sv])

def frame(angle=REST, stretch=1., lean=0., sv=1., behind=False):
    """One pose: the body bowed by lean / sv, the arm pointing `angle` degrees (screen: + is below horizontal) and stretched along its axis.
    behind: the arm goes behind the body (raised over his head it would otherwise cover his face; behind, the claw and prop show above
    the crown). Returns the frame and the grip point (the hold)."""
    Pn = moved(P, lean, sv); th = math.radians(angle - REST); c, s = math.cos(th), math.sin(th)
    # inverse of x -> Pn + R(th) S (x - P), S = stretch along D0
    vx, vy = xc - Pn[0], yc - Pn[1]; ux, uy = c * vx + s * vy, -s * vx + c * vy
    d = ux * D0[0] + uy * D0[1]; k = 1 / stretch - 1; ux, uy = ux + k * d * D0[0], uy + k * d * D0[1]
    arm = sample(arm_src, P[0] + ux, P[1] + uy)
    o = body_pose(lean, sv); m = (arm[..., 3] > 0) & ~(behind & (o[..., 3] > 0)); o[m] = arm[m]
    lab, n = nd.label(o[..., 3] > 0, np.ones((3, 3)))                           # drop specks the cut leaves at the shoulder seam
    if n > 1:
        sz = nd.sum(o[..., 3] > 0, lab, range(1, n + 1)); o[np.isin(lab, np.nonzero(sz < 8)[0] + 1)] = 0
    g = GRIP - P; g = g + (stretch - 1) * (g @ D0) * D0; g = Pn + np.array([c * g[0] - s * g[1], s * g[0] + c * g[1]])
    return o, [int(round(g[0])), int(round(g[1]))]

def aim(x, y, lean=0., sv=1.):
    """The pose that puts the grip point at (x, y): the arm's angle and stretch from the bowed shoulder."""
    Pn = moved(P, lean, sv); v = np.array([x, y]) - Pn
    return math.degrees(math.atan2(v[1], v[0])), float(np.hypot(*v) / np.linalg.norm(GRIP - P)), lean, sv, v[1] < -.8 * abs(v[0])

LAND = (176, 190)                                                              # the claw's grip on the street ahead
# Grab, per frame: (angle, stretch, lean, sv), mostly aimed at a grip point. The crown spot is filled in below (it comes from the idle).
GRAB = [aim(152, 178, 16, .96), aim(170, 188, 26, .92), aim(*LAND, 30, .9), aim(LAND[0] - 2, LAND[1] - 3, 30, .9), aim(166, 160, 24, .92),
        aim(158, 128, 14, .95), aim(140, 96, 6, .98), aim(124, 72, 2, 1.), None, None, (-60, 1.15, 0, 1., True), (20, 1.04, 0, 1.), (REST, 1., 0, 1.)]
THROW = [(-112, 1.3, -6, 1., True), (-70, 1.35, -4, 1., True), (-18, 1.45, 10, .98), (18, 1.5, 16, .96), (40, 1.3, 10, .97), (52, 1.12, 4, .99), (56, 1.04, 1, 1.), None]

def edges(name, i, f):
    a = f[..., 3] > 0
    assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: base lifted off row {FH - 1}'
    assert not a[0].any() and not a[:, 0].any() and not a[:, -1].any(), f'{name} frame {i}: art touches the cell edge'

def carry_hold(path, n, dx=-48):
    """The carry spot on each idle / walk frame (native SG2 frames): the top of the crown over the hump, a little sunk into the fronds.
    Returned in native px; dx shifts to the SG2_LEFT layout for comparing with the grab."""
    im = np.asarray(Image.open(path).convert('RGBA')); assert im.shape[:2] == (FH, FW * n), (path, im.shape)
    res = []
    for i in range(n):
        a = im[:, i * FW:(i + 1) * FW, 3] > 0; c = a[:, CROWN - 6:CROWN + 7]
        res.append([CROWN, int(np.nonzero(c.any(1))[0].min()) + SINK])
    return res

CROWN, SINK = 152, 5                                                           # crown column in native px (x 104 on SG2_LEFT), sink into the fronds
carry = carry_hold(idle_p, 8); walk = carry_hold(walk_p, 8)
end = [carry[0][0] - 48, carry[0][1]]                                          # the carry spot on the SG2_LEFT layout
GRAB[8] = aim(end[0] + 6, end[1] - 4, -2); GRAB[9] = aim(*end, -2)             # over the crown, then set down on it
frames, hold = [], []
for i, p in enumerate(GRAB):
    f, g = frame(*p); edges('grab', i, f); frames.append(f); hold.append(g)
land = hold[2]; assert abs(land[1] - (FH - 1)) <= 2, f'the claw lands at {land}, not on the street'
hold[0] = hold[1] = land                                                       # the prop waits where the claw lands
hold[9:] = [end] * 4                                                           # set on the crown: the carry spot
Image.fromarray(np.concatenate(frames, 1)).save(f'{out}/sargathoth-s2-grab.png', optimize=True)
tf = []
for i, p in enumerate(THROW):
    f = base.copy() if p is None else frame(*p)[0]; edges('throw', i, f); tf.append(f)
Image.fromarray(np.concatenate(tf, 1)).save(f'{out}/sargathoth-s2-throw.png', optimize=True)
k = 120 / 143; anchor = 8 + 128 * 143 / 256
print('grab hold', hold)
print(f'grab lands {land} = {(land[0] - anchor) * k:.0f} world units ahead of his centre (Stage 1 scale)')
print('carry hold', carry); print('carryWalk hold', walk)
