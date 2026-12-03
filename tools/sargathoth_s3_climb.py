#!/usr/bin/env python3
"""Sargathoth Stage 3's climb (256x256 frames, SG3_NATIVE, Stage 1 timing): PixelLab's own sloppy motion (he's allowed to deform, see
docs/SARGATHOTH_KIT.md "He is allowed to slop"), pinned only at key poses this script builds from the base.

  python3 -I tools/sargathoth_s3_climb.py keys public/assets/sargathoth-s3.png key-dir
writes the key poses:
  base256.png  the base padded to 256x256 (feet on row 255)
  kwall.png    the wall pose: the base turned a quarter counter-clockwise (exact), so his four legs are planted on the wall and his maw
               faces up, right edge on the wall line at frame x 165 (Stage 3 climbs with the shared 48-wide box: anchor 128 + 24 * 184/120)
  mantle0.png  the mantle start: the wall pose hanging below the roof with only its top 70 rows above it, against the roof edge at frame
               x 121 (mantle() stands the box 0.1 of its width past the edge: 128 - 4.8 * 184/120)
Then the clips (tools/pixellab_animate.py, with
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck on it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes; it is soft and gooey and changes shape freely as it moves"):
  grab:   base256 -> kwall, --frames 4 --seed 0, --pose "facing right, standing at a wall",
          "throws itself sideways at a wall on the right and splatters against it: the slimy body slaps flat onto the wall and melts into a tall sheet of goo stuck to the wall, legs gripping it, slime dripping; very sloppy, the shape deforms a lot"
  climb:  kwall -> kwall, --frames 8 --seed 4, --pose "clinging to a wall on the right, head up",
          "creeps up a wall on the right like an inchworm or a slug: its whole kelp-and-slime body stretches its top up the wall, then squashes and pulls its bottom up behind it, legs gripping the wall; the body itself stretches and squashes, kelp sags and drips; no separate blobs, no effects"
          (a plainer "oozes up like a slug, a bulge rolls up" prompt, seeds 0-2, left the body still and sent a flat yellow blob flying off the top)
  punch:  kwall -> kwall, --frames 8 --seed 0, same pose,
          "stuck to a wall on the right, it swells a huge fist of slime out of its body, pulls it back, then slams it into the wall with a wet splat, goo splattering, then the fist melts back into the body; very sloppy"
          (the fist slams on frame 4, which is climbPunch's impact frame)
  mantle: mantle0 -> base256, --frames 8 --seed 0, --pose "hanging below a roof edge, top showing",
          "pulls itself up over the edge of a rooftop: the slime oozes up and pours over the edge onto the roof on the right, pools into a heap, then grows its four legs and two arms back out and stands up; very sloppy, the shape deforms a lot"
each snapped with python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png, then
  python3 -I tools/sargathoth_s3_climb.py build grab-snap.png climb-snap.png punch-snap.png mantle-snap.png public/assets/sargathoth-s3.png out-dir
keeps grab 0-4 (from the standing pose onto the wall), climb 0-7 (the loop), punch 0-7, mantle 0-8 (the last set to the base exactly),
keeps flying goo (drops specks under 5px and any flat drop shadow under him) and writes out-dir/sargathoth-s3-climb{-grab,,-punch,-mantle}.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
FW = FH = 256; WALL, EDGE = 165, 121

def pad(base):
    c = np.zeros((FH, FW, 4), np.uint8); c[64:] = base; return c

def place(img, right, bottom):
    c = np.zeros((FH, FW, 4), np.uint8); H, W = img.shape[:2]; y0 = bottom - H
    vis = img[:H - max(0, bottom - FH)]; c[y0:y0 + vis.shape[0], right - W:right] = vis; return c

if sys.argv[1] == 'keys':
    base_p, out = sys.argv[2:4]
    base = np.asarray(Image.open(base_p).convert('RGBA'))
    art = base[72:192, 36:220]; assert art[..., 3].any(0).all() and art[..., 3].any(1).all(), 'expected the 184x120 base at x=36'
    rot = np.rot90(art, 1)
    for name, img in (('base256', pad(base)), ('kwall', place(rot, WALL, FH)), ('mantle0', place(rot, EDGE, FH + rot.shape[0] - 70))):
        Image.fromarray(img).save(f'{out}/{name}.png')
    sys.exit()

grab_p, climb_p, punch_p, mantle_p, base_p, out = sys.argv[2:8]
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}

def frames(p, keep):
    a = np.asarray(Image.open(p).convert('RGBA'))
    assert a.shape[0] == FH and a.shape[1] % FW == 0, f'{p}: expected 256x256 frames'
    m = a[..., 3] > 0
    assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, f'{p}: run tools/snap_palette.py first'
    res = []
    for i in keep:
        f = a[:, i * FW:(i + 1) * FW].copy(); lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
        if k > 1:
            sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 5])] = 0
            main = int(np.argmax(sz)) + 1; bottom = np.nonzero(lab == main)[0].max()
            for j, sl in enumerate(nd.find_objects(lab)):
                h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
                if j + 1 != main and sl[0].start > bottom and h <= 12 and w >= 4 * h: f[lab == j + 1] = 0   # drop shadow
        res.append(f)
    return res

for name, fs in (('climb-grab', frames(grab_p, range(5))), ('climb', frames(climb_p, range(8))),
                 ('climb-punch', frames(punch_p, range(8))), ('climb-mantle', frames(mantle_p, range(9)))):
    if name == 'climb-mantle': fs[-1] = pad(base)
    for i, f in enumerate(fs):
        cols = np.nonzero(f[..., 3].any(0))[0]; rows = np.nonzero(f[..., 3].any(1))[0]
        assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0, f'{name} frame {i} touches the frame edge'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True); print(name, len(fs), 'frames')
