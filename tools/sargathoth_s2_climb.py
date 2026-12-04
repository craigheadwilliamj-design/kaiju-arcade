#!/usr/bin/env python3
"""Sargathoth Stage 2's climb (256x256 frames, SG2_NATIVE, Stage 1 timing), redone with Stage 3's goo (docs/SARGATHOTH_KIT.md "He is
allowed to slop"; tools/sargathoth_s3_climb.py). He doesn't cling to the wall as a creature: he splats against it and smears up it as
a sheet of goo, face on top pointing up the way he goes, the clawed arms hanging loose out of it; inches up by slumping into a fat glob
and stretching back up; lashes a claw out of the goo and rakes it into the wall; and on the roof oozes over the edge, slumps into a
heap and rises back into the slumped giant. All motion is PixelLab PixMiniMax (tools/pixellab_animate.py). Common subject (at most
300 characters):
  SUBJ="a slumped giant of living slime and kelp rising out of a heap of goo, crusted with net, cream buoys and orange chain, frond hair with green eyes and a gaping mouth, two long dripping clawed kelp arms; it has no fixed shape and melts, stretches and oozes like goo"
  P="clinging to a wall on the right, face pointing up"
The wall side of every clinging frame is frame x 155 (WALL 156), as the warp climb it replaces, so the anchors in src/presentation.ts
(Stage 2's box, SARG.bodyStage[2]) are unchanged.
1. python3 -I tools/sargathoth_s2_climb.py turn public/assets/sargathoth-s2.png key-dir
   writes base256.png (the base padded to 256x256) and kturn.png (the base turned a quarter, face up, mound on the wall line)
2. melt (free ending): kturn -> ?, --frames 4 --seed 3, --pose "$P",
     "stuck to a wall on the right, head up: the mound and trunk melt into goo and the body sags and smears into a tall sloppy sheet of slime plastered up the wall, the face with its gaping mouth and green eyes stays at the top facing up, the two clawed arms hang loose out of the goo, thick goo oozing down below it; no separate blobs, no effects"
   snap it; its frame 2 (a 168px column) is the climb key: the last frame stretched to the top of the canvas.
3. python3 -I tools/sargathoth_s2_climb.py keys melt-snap.png key-dir 2
   writes kup.png (that frame, bottom on the last row, wall side on the wall line) and mup.png (its top TOP=44 rows at the bottom of the
   frame: the mantle starts when the clinging box's top (124 frame px tall) reaches the roof, so 168 - 124 = 44 rows stand above it)
4. clips, --frames 8, all with --last as given:
   grab:   base256 -> kup, --seed 1, --pose "facing right, standing next to a wall on the right",
     "flings itself at a tall wall on the right and splats against it: the mound and trunk melt into goo, the body smears up the wall into a tall sheet of slime and its face with the gaping mouth slides up to the top, pointing up the wall, the clawed arms flop loose; very sloppy, no separate blobs, no effects"
     (seed 2 sprayed specks everywhere)
   climb:  kup -> kup, --seed 3, --pose "$P",
     "a tall column of slime on a wall on the right, face and mouth at the top pointing up, crawls up like an inchworm: the whole body slumps and squashes down into a short fat glob, face still on top, then stretches back up tall, face first, the clawed arms flopping; nothing is left on the wall above it, goo only drips below; the body itself changes shape, no separate blobs, no effects"
   punch:  kup -> kup, --seed 4, --pose "$P",
     "a sheet of slime on a wall on the right with its face at the top: one long clawed kelp arm swings up and back out of the goo, then slashes down and rakes its hooked claws deep into the wall, then flops back into the goo; no fist, no effects"
     (seed 2 swung the claw away from the wall behind a flat swoosh; a Stage 3 style bite, seed 2, works too but Stage 2 has claws)
   mantle: mup -> base256, --seed 5, --pose "rising up out of the goo, then standing",
     "the top of a slime sheet with a face peeks up; the slime oozes upward and forward to the right, slumps down into a low gooey heap, then rises back up out of the goo into a slumped giant on a mound with two long clawed arms hanging, a creature again; very sloppy, the shape deforms a lot; transparent background, no floor, no ground, no platform drawn"
     (the Stage 3 lesson: never name a roof or edge, or PixelLab draws a plank roof under him)
5. snap each clip: python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s2.png clip-snap.png, then
   python3 -I tools/sargathoth_s2_climb.py build grab-snap.png climb-snap.png punch-snap.png mantle-snap.png public/assets/sargathoth-s2.png out-dir key-dir/mup.png
   keeps grab frames 0,2,4,6,8 (a speed line behind the lunge erased), climb 0-7 (the loop), punch 0-5,7,8 (the claw raking into
   the wall, clip frame 4, lands on frame 4: climbPunch's impact), mantle mup then clip frames 1-8 (the last set to the base exactly),
   drops specks under 5px, flat drop shadows and loose outline streaks, and writes out-dir/sargathoth-s2-climb{-grab,,-punch,-mantle}.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
FW = FH = 256; WALL, TOP = 156, 44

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
    art = base[63:192, 56:199]; assert base[..., 3].any(0)[56:199].all() and not base[:63, :, 3].any(), 'expected the 143x129 base at x=56'
    rot = np.rot90(art, 1); turn = np.zeros((FH, FW, 4), np.uint8); turn[FH - rot.shape[0]:, WALL - rot.shape[1]:WALL] = rot
    Image.fromarray(pad(base)).save(f'{out}/base256.png'); Image.fromarray(turn).save(f'{out}/kturn.png')
    sys.exit()
if sys.argv[1] == 'keys':
    melt_p, out = sys.argv[2:4]; k = int(sys.argv[4]) if len(sys.argv) > 4 else -1
    g = np.asarray(Image.open(melt_p).convert('RGBA')); n = g.shape[1] // FW; k %= n; sheet = g[:, k * FW:(k + 1) * FW]
    b = int(np.nonzero(sheet[..., 3].any(1))[0].max()); sheet = np.roll(sheet, FH - 1 - b, 0)   # bottom on the last row
    ks = shift(sheet, wall_dx(sheet)); top = int(np.nonzero(ks[..., 3].any(1))[0].min())
    ms = np.zeros_like(ks); ms[FH - TOP:] = ks[top:top + TOP]
    Image.fromarray(ks).save(f'{out}/kup.png'); Image.fromarray(ms).save(f'{out}/mup.png')
    sys.exit()

grab_p, climb_p, punch_p, mantle_p, base_p, out = sys.argv[2:8]; mup_p = sys.argv[8]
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
            if j + 1 != main and (f[lab == j + 1][:, :3].sum(1) < 120).all(): f[lab == j + 1] = 0        # a bare outline streak (speed line)
    return f

PUNCH = [0, 1, 2, 3, 4, 5, 7, 8]   # the rake (clip frame 4, the claw lashed into the wall) on frame 4
def fit(f):
    c = np.nonzero(f[..., 3].any(0))[0]; return shift(f, max(0, 1 - int(c.min())))
g = load(grab_p)
sl = g[2][200:237, :165]; sl[sl[..., :3].astype(int).sum(2) < 150] = 0   # the speed line PixelLab drew behind the lunge (grab frame 1)
grab = [clean(fit(g[i])) for i in (0, 2, 4, 6, 8)]
p = load(punch_p)
clips = (('climb-grab', grab), ('climb', [clean(f) for f in load(climb_p)[:8]]),
         ('climb-punch', [clean(p[i].copy()) for i in PUNCH]), ('climb-mantle', [clean(f) for f in [np.asarray(Image.open(mup_p).convert('RGBA')).copy()] + load(mantle_p)[1:9]]))
for name, fs in clips:
    if name == 'climb-mantle': fs[-1] = pad(base)
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1, f'{name} frame {i} touches a side of the frame'
        if rows.min() == 0: print(f'{name} frame {i}: goo reaches the top row')
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True); print(name, len(fs), 'frames')
