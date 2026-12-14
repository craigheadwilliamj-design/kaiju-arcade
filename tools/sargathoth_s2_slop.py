#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's jump (256x256 frames, SG2_NATIVE x placement) from PixelLab PixMiniMax clips that are allowed to
deform him freely (docs/SARGATHOTH_KIT.md "He is allowed to slop"), as Stage 3's (tools/sargathoth_s3_slop.py). Only the key poses
are pinned; PixelLab draws the motion.

Clips (tools/pixellab_animate.py), on a 256x256 canvas so the stretch has headroom (base256.png = public/assets/sargathoth-s2.png
padded 64px on top):
  SUBJ="a slumped giant of living slime and kelp rising out of a heap of goo, crusted with net, cream buoys and orange chain, frond hair with green eyes and a gaping mouth, two long dripping clawed kelp arms; it has no fixed shape and melts, stretches and oozes like goo"
  POSE="facing right, a slumped giant of slime and kelp on a mound of goo, two long clawed arms hanging"
  rise (free ending): base256 -> ?, --frames 8 --seed 0, "leaps up into the air: the mound of goo bunches, then the whole slimy body stretches upward into a tall dripping glob, the mound pulls up off the ground into the body, slime drips and strings off the bottom, the long arms flop and trail; very loose, sloppy and squishy, the body itself stretches and squashes, no separate blobs, no effects"
    its last frame (snapped) is the in-air key, air256.png: a hanging blob with the claws flung out and goo dripping off the bottom.
  air:  air256 -> air256, --frames 4 --seed 0, --pose "facing right, a blob of slime and kelp in mid-air, arms flung out",
    "hangs in mid-air like a wobbling blob of slime: the body sags, bulges and jiggles, gooey strands dangle and drip from the bottom, the long clawed arms flop and wave, globs of slime wobble; very loose and squishy, the shape keeps changing"
  land: air256 -> base256, --frames 8 --seed 1, same pose, "lands with a heavy wet splat: the body squashes down into a low sagging heap of slime and kelp, no wider than its arms' span, globs splash up, then it oozes back up into the slumped giant on its mound with its two long clawed arms hanging, the starting shape; very sloppy, the shape deforms a lot"
    (seed 0 splatted into a flat puddle with the splash drawn as a separate yellow ring)
Then snap each clip onto the base's colours (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s2.png clip-snap.png).
Usage: python3 -I tools/sargathoth_s2_slop.py rise-snap.png air-snap.png land-snap.png public/assets/sargathoth-s2.png out-dir
Keeps rise frames 1-7 (frame 0 is the grounded base: jumpRise plays once he's airborne; frame 8 repeats the in-air pose the air loop
starts on), all 4 air frames, land frames 1-8 (the last set to the base exactly). Flying globs are kept (only specks under 5px go);
a flat island under his body (a drop shadow) and globs the splat flings off the sides of the frame are removed. The
stretched rise and the air loop graze the top row with a few frond tips (rise 4-6, air 1-2; reported, not an error). Writes out-dir/sargathoth-s2-jump-{rise,air,land}.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
rise_p, air_p, land_p, base_p, out = sys.argv[1:6]; FW = FH = 256
base = np.asarray(Image.open(base_p).convert('RGBA'))[:192, :FW]
base256 = np.zeros((FH, FW, 4), np.uint8); base256[64:] = base
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}

def frames(p, keep):
    a = np.asarray(Image.open(p).convert('RGBA'))
    assert a.shape[0] == FH and a.shape[1] % FW == 0, f'{p}: expected 256x256 frames'
    m = a[..., 3] > 0
    assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, f'{p}: run tools/snap_palette.py first'
    out = []
    for i in keep:
        f = a[:, i * FW:(i + 1) * FW].copy(); lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
        if k > 1:
            sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 5])] = 0
            main = int(np.argmax(sz)) + 1; body_bottom = np.nonzero(lab == main)[0].max()
            for j, sl in enumerate(nd.find_objects(lab)):
                h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
                if j + 1 != main and sl[0].start > body_bottom and h <= 12 and w >= 4 * h: f[lab == j + 1] = 0   # drop shadow
                if j + 1 != main and (sl[1].start == 0 or sl[1].stop == FW): f[lab == j + 1] = 0             # a glob flung off the side
        out.append(f)
    return out

for name, fs in (('rise', frames(rise_p, range(1, 8))), ('air', frames(air_p, range(4))), ('land', frames(land_p, range(1, 9)))):
    if name == 'land': fs[-1] = base256
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1, f'{name} frame {i} touches a side of the frame'
        if rows.min() == 0: print(f'{name} frame {i}: frond tips reach the top row')
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s2-jump-{name}.png', optimize=True); print(name, len(fs), 'frames')
