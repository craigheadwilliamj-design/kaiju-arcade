#!/usr/bin/env python3
"""Assemble Sargathoth Stage 3's jump (256x256 frames, SG3_NATIVE x placement) from PixelLab PixMiniMax clips that are allowed to
deform him freely. Sargathoth is the one kaiju whose shape SHOULD change as he moves: a walking pile of slime that stretches, melts,
splats and re-forms. So here PixelLab draws the motion itself; only the key poses are pinned (first and last frame of each clip).

Clips (tools/pixellab_animate.py), on a 256x256 canvas so the stretch has headroom (the base and in-air pose padded 64px on top):
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck on its back, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes; it is soft and gooey and changes shape freely as it moves"
  POSE="facing right, a heap of slime on four gooey kelp legs with two floppy arms"
  base256.png = public/assets/sargathoth-s3.png padded to 256x256; air256.png = tools/sargathoth-s3-airpose.png (the in-air pose: legs tucked, arms up)
  padded the same way
  rise: base256 -> air256, --frames 8 --seed 2, "leaps up into the air: the whole slimy body stretches upward into a tall gooey glob, the legs melt and stretch and pull up into the body, slime drips and strings off the bottom, the arms flop and trail; very loose, sloppy and squishy, the shape deforms a lot"
  air:  air256 -> air256, --frames 4 --seed 0, "hangs in mid-air like a wobbling blob of slime: the body sags, bulges and jiggles, gooey legs dangle and drip, floppy arms wave, globs of slime wobble; very loose and squishy, the shape keeps changing"
  land: air256 -> base256, --frames 8 --seed 0, "lands with a heavy wet splat: the body squashes down into a low sagging heap of slime and kelp, no wider than its arms' span, globs splash up, then it oozes back up and re-forms its legs and arms into the starting shape; very sloppy, the shape deforms a lot"
  e.g. python3 tools/pixellab_animate.py base256.png rise.png "$RISE" --frames 8 --seed 2 --subject "$SUBJ" --pose "$POSE" --last air256.png
On a 256x192 canvas the stretch ran off the top; a plainer splat prompt (and land seeds 1-4 here) spread the puddle off both sides.
Rise seed 1 stretched into a stiff humanoid rather than a glob.

Then snap each clip onto the base's colours (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png).
Usage: python3 -I tools/sargathoth_s3_slop.py rise-snap.png air-snap.png land-snap.png public/assets/sargathoth-s3.png out-dir
Keeps: rise frames 1-7 (frame 0 is the grounded base, frame 8 repeats the in-air pose the air loop starts on), all 4 air frames,
land frames 1-8 (frame 0 is the in-air pose; the last is set to the base exactly for a seamless hand-off to the idle). Flying globs
are kept (only specks under 5px go); a flat island under his body (a drop shadow PixelLab drew on one rise frame; the game draws
its own) is removed. Writes out-dir/sargathoth-s3-jump-{rise,air,land}.png.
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
        out.append(f)
    return out

for name, fs in (('rise', frames(rise_p, range(1, 8))), ('air', frames(air_p, range(4))), ('land', frames(land_p, range(1, 9)))):
    if name == 'land': fs[-1] = base256
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0, f'{name} frame {i} touches the frame edge'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-jump-{name}.png', optimize=True); print(name, len(fs), 'frames')
