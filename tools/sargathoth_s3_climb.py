#!/usr/bin/env python3
"""Sargathoth Stage 3's climb (256x256 frames, SG3_NATIVE, Stage 1 timing). He is a pile of slime, so he doesn't cling to the wall
as a creature: he slumps against it and rises into a column of goo with his lamprey mouth on top pointing up the way he's going,
inches up by slumping into a fat glob and stretching back up mouth first, bites the wall, and on the roof rears over the edge,
collapses into a heap and grows his legs and arms back (docs/SARGATHOTH_KIT.md "He is allowed to slop"). All motion is PixelLab
PixMiniMax (tools/pixellab_animate.py). Common subject:
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes; it has no fixed shape and melts, stretches and oozes like goo"
1. python3 -I tools/sargathoth_s3_climb.py turn public/assets/sargathoth-s3.png key-dir
   writes base256.png (the base padded to 256x256) and kturn.png (the base turned a quarter, mouth up, right edge on the wall line at
   frame x 165: Stage 3 climbs with the shared 48-wide box, anchor 128 + 24 * 184/120)
2. melt (free ending): kturn -> ?, --frames 4 --seed 2, --pose "clinging to a wall on the right, mouth pointing up",
     "stuck to a wall on the right, head up: its legs and arms melt away into goo and the body sags and smears into a tall sloppy sheet of slime plastered up the wall, the round mouth and eyes stay at the top facing up, thick goo oozing down below it; no separate blobs, no effects"
   The melted column is the climb key. Pinning the turned base itself left him a rigid sticker on the wall; a sheet melted from the
   upright base kept his face pointing into the wall instead of up the way he climbs.
3. python3 -I tools/sargathoth_s3_climb.py keys melt.png key-dir
   writes kup.png (the melt's last frame, right edge on the wall line) and mup.png (kup hanging below the roof with its top 70 rows
   above it, against the roof edge at frame x 121: mantle() stands the box 0.1 of its width past it)
4. clips, --frames 8:
   grab:   base256 -> kup, --seed 1, --pose "facing right, standing next to a wall on the right",
     "flings itself at a tall wall on the right and splats against it: its legs and arms melt into goo, the body smears up the wall into a tall sheet of slime and its round mouth slides up to the top, pointing up the wall; very sloppy, no separate blobs, no effects"
     (seed 2 threw a puddle of goo out ahead of him first)
   climb:  kup -> kup, --seed 7, --pose "clinging to a wall on the right, mouth pointing up",
     "a tall column of slime on a wall on the right, round mouth at the top pointing up, crawls up like an inchworm: the whole body slumps and squashes down into a short fat glob, mouth still on top, then stretches back up tall, mouth first; nothing is left on the wall above it, goo only drips below; the body itself changes shape, no separate blobs, no effects"
     (without "nothing is left on the wall above it" the seeds left a goo strand up the wall ahead of him)
   punch:  kup -> kup, --seed 2, same pose,
     "a sheet of slime on a wall on the right with its round toothed lamprey mouth at the top: the top of the body rears back from the wall, then lunges and the mouth gapes wide and chomps into the wall, teeth biting in, then it pulls back; no fist, no hands, no effects"
     (a fist prompt grew a cartoon hulk fist: no fists. The bite lands on clip frame 6; the strip plays 0,2,4,5,6,7,3,1 so it's on
     frame 4, climbPunch's impact, and the mouth snaps shut after)
   mantle: mup -> base256, --seed 5, --pose "rising up out of the goo, then standing",
     "the top of a slime sheet with a round mouth peeks up; the slime oozes upward and forward to the right, slumps down into a low gooey heap, then grows four kelp legs and two floppy arms back out of the goo and stands up as a creature; very sloppy, the shape deforms a lot; transparent background, no floor, no ground, no platform drawn"
     (any prompt naming a roof or an edge made PixelLab draw a plank roof under him)
5. snap each clip: python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png, then
   python3 -I tools/sargathoth_s3_climb.py build grab-snap.png climb-snap.png punch-snap.png mantle-snap.png public/assets/sargathoth-s3.png out-dir
   keeps grab frames 0,2,4,6,8 (frame 2's lunge smears past the left edge: nudged right to fit), climb 0-7 (the loop), punch as
   above, mantle 0-8 (the last set to the base exactly), drops specks under 5px and any flat drop shadow under him and writes
   out-dir/sargathoth-s3-climb{-grab,,-punch,-mantle}.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
FW = FH = 256; WALL, EDGE, TOP = 165, 121, 70

def pad(base):
    c = np.zeros((FH, FW, 4), np.uint8); c[64:] = base[:192, :FW]; return c

def shift(f, dx):
    o = np.zeros_like(f)
    if dx < 0: o[:, :dx] = f[:, -dx:]
    elif dx > 0: o[:, dx:] = f[:, :-dx]
    else: o[:] = f
    return o

def wall_dx(sheet): return WALL - 1 - int(np.nonzero(sheet[..., 3].any(0))[0].max())

if sys.argv[1] == 'turn':
    base_p, out = sys.argv[2:4]
    base = np.asarray(Image.open(base_p).convert('RGBA'))
    art = base[72:192, 36:220]; assert art[..., 3].any(0).all() and art[..., 3].any(1).all(), 'expected the 184x120 base at x=36'
    rot = np.rot90(art, 1); turn = np.zeros((FH, FW, 4), np.uint8); turn[FH - rot.shape[0]:, WALL - rot.shape[1]:WALL] = rot
    Image.fromarray(pad(base)).save(f'{out}/base256.png'); Image.fromarray(turn).save(f'{out}/kturn.png')
    sys.exit()
if sys.argv[1] == 'keys':
    melt_p, out = sys.argv[2:4]
    g = np.asarray(Image.open(melt_p).convert('RGBA')); sheet = g[:, -FW:]
    ks = shift(sheet, wall_dx(sheet)); top = int(np.nonzero(ks[..., 3].any(1))[0].min())
    ms = np.zeros_like(ks); ms[FH - TOP:] = shift(ks, EDGE - WALL)[top:top + TOP]
    Image.fromarray(ks).save(f'{out}/kup.png'); Image.fromarray(ms).save(f'{out}/mup.png')
    sys.exit()

grab_p, climb_p, punch_p, mantle_p, base_p, out = sys.argv[2:8]
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}

def load(p):
    a = np.asarray(Image.open(p).convert('RGBA'))
    assert a.shape[0] == FH and a.shape[1] % FW == 0, f'{p}: expected 256x256 frames'
    m = a[..., 3] > 0
    assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, f'{p}: run tools/snap_palette.py first'
    return [a[:, i * FW:(i + 1) * FW].copy() for i in range(a.shape[1] // FW)]

def clean(f):
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 5])] = 0
        main = int(np.argmax(sz)) + 1; bottom = np.nonzero(lab == main)[0].max()
        for j, sl in enumerate(nd.find_objects(lab)):
            h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
            if j + 1 != main and sl[0].start > bottom and h <= 12 and w >= 4 * h: f[lab == j + 1] = 0   # drop shadow
    return f

PUNCH = [0, 2, 4, 5, 6, 7, 3, 1]   # the bite (clip frame 6) on frame 4, then the mouth snaps shut
def fit(f):
    c = np.nonzero(f[..., 3].any(0))[0]; return shift(f, max(0, 1 - int(c.min())))
g = load(grab_p); grab = [clean(fit(g[i])) for i in (0, 2, 4, 6, 8)]
p = load(punch_p)
clips = (('climb-grab', grab), ('climb', [clean(f) for f in load(climb_p)[:8]]),
         ('climb-punch', [clean(p[i].copy()) for i in PUNCH]), ('climb-mantle', [clean(f) for f in load(mantle_p)[:9]]))
for name, fs in clips:
    if name == 'climb-mantle': fs[-1] = pad(base)
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1, f'{name} frame {i} touches a side of the frame'
        if rows.min() == 0: print(f'{name} frame {i}: goo reaches the top row')
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, len(fs), 'frames')
