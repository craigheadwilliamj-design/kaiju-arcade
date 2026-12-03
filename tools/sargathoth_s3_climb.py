#!/usr/bin/env python3
"""Sargathoth Stage 3's climb (256x256 frames, SG3_NATIVE, Stage 1 timing). He is a pile of slime, so he doesn't cling to the wall
as a creature: he splats onto it, melts into a sheet of goo, inches up it by slumping into a fat glob and hauling himself back up
tall, and on the roof pools into a heap and grows his legs and arms back (docs/SARGATHOTH_KIT.md "He is allowed to slop").
All motion is PixelLab PixMiniMax (tools/pixellab_animate.py); nothing is pinned to a hand-made pose: the wall key is PixelLab's own
splat. Common subject:
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes; it has no fixed shape and melts, stretches and oozes like goo"
1. grab (free ending): base256 -> ?, --frames 8 --seed 4, --pose "facing right, standing next to a wall on the right",
     "flings itself at a tall wall on the right and splats against it: its legs and arms dissolve into goo and the whole body melts into a tall flat sheet of slime smeared up the wall, stuck to the right side of the picture, thick goo running down; it no longer looks like a creature with legs, just a sheet of slime with eyes and a mouth"
   (seeds 1-2 melted too thin, 0 and 3 ran off the frame edge)
2. python3 -I tools/sargathoth_s3_climb.py keys public/assets/sargathoth-s3.png grab.png key-dir
   writes base256.png (the base padded to 256x256), ksheet.png (the grab's last frame, the goo sheet, moved so its right edge is on
   the wall line: frame x 165, Stage 3 climbs with the shared 48-wide box, anchor 128 + 24 * 184/120) and msheet.png (the sheet hanging
   below the roof with its top 70 rows above it, against the roof edge at frame x 121: mantle() stands the box 0.1 of its width past it)
3. climb: ksheet -> ksheet, --frames 8 --seed 3, --pose "clinging flat to a wall on the right",
     "a tall sheet of slime stuck to a wall on the right crawls up it like an inchworm: the whole body slumps and squashes down into a short fat glob at the bottom, bulging out sideways, then stretches back up tall and thin along the wall, the ship and eyes riding up with it; the body itself changes shape a lot, no separate blobs, no effects"
     (a "surges up like a slug" prompt only rolled goo bulges down the edge; the sheet itself stayed put)
   punch: ksheet -> ksheet, --frames 8 --seed 0, same pose,
     "a sheet of slime stuck to a wall on the right bulges out a huge gooey fist from its body, pulls it back, then slams it into the wall with a wet splat, goo splattering, then the fist melts back into the sheet; the body itself deforms, very sloppy"
     (the fist lands on frame 4, climbPunch's impact frame)
   mantle: msheet -> base256, --frames 8 --seed 5, --pose "rising up out of the goo, then standing",
     "the top of a slime sheet peeks up; the slime oozes upward and forward to the right, slumps down into a low gooey heap, then grows four kelp legs and two floppy arms back out of the goo and stands up as a creature; very sloppy, the shape deforms a lot; transparent background, no floor, no ground, no platform drawn"
     (any prompt naming a roof or an edge made PixelLab draw a plank roof under him)
4. snap each clip: python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png, then
   python3 -I tools/sargathoth_s3_climb.py build grab-snap.png climb-snap.png punch-snap.png mantle-snap.png public/assets/sargathoth-s3.png out-dir
   keeps grab frames 0,2,4,6,8 (moved toward the wall line step by step), climb 0-7 (the loop), punch 0-7, mantle 0-8 (the last set to
   the base exactly), drops specks under 5px and any flat drop shadow under him (flying goo stays) and writes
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

if sys.argv[1] == 'keys':
    base_p, grab_p, out = sys.argv[2:5]
    g = np.asarray(Image.open(grab_p).convert('RGBA')); sheet = g[:, -FW:]
    ks = shift(sheet, wall_dx(sheet)); top = int(np.nonzero(ks[..., 3].any(1))[0].min())
    ms = np.zeros_like(ks); ms[FH - TOP:] = shift(ks, EDGE - WALL)[top:top + TOP]
    for name, img in (('base256', pad(np.asarray(Image.open(base_p).convert('RGBA')))), ('ksheet', ks), ('msheet', ms)):
        Image.fromarray(img).save(f'{out}/{name}.png')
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

g = load(grab_p); dx = wall_dx(g[-1]); keep = [0, 2, 4, 6, 8]
grab = [clean(shift(g[i], round(dx * i / keep[-1]))) for i in keep]
clips = (('climb-grab', grab), ('climb', [clean(f) for f in load(climb_p)[:8]]),
         ('climb-punch', [clean(f) for f in load(punch_p)[:8]]), ('climb-mantle', [clean(f) for f in load(mantle_p)[:9]]))
for name, fs in clips:
    if name == 'climb-mantle': fs[-1] = pad(base)
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1, f'{name} frame {i} touches a side of the frame'
        if rows.min() == 0: print(f'{name} frame {i}: goo reaches the top row')
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, len(fs), 'frames')
