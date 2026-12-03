#!/usr/bin/env python3
"""Sargathoth Stage 3's crouch (256x192 frames, SG3_NATIVE, Stage 1 timing: crouchDown 5 @ 22 once, crouch 4 @ 6, crouchUp 5 @ 22
once). PixelLab PixMiniMax's own motion (tools/pixellab_animate.py), free to deform him (docs/SARGATHOTH_KIT.md "He is allowed to
slop"): the arms flop out wide and he melts down into a mound of goo about 0.7 of his height (87 of 120 px), the hull on top and
the maw and eyes peeking out front; the loop breathes (swells to 95 px and settles); the rise grows the legs back underneath, peels
the arms up out of the goo, overshoots a little tall and settles into the base pose.
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes; it has no fixed shape and melts, stretches and oozes like goo"
  down (free ending): public/assets/sargathoth-s3.png -> ?, --frames 4 --seed 6, --pose "facing right, squashed flat, crouching very low",
    "squashes flat: its legs and arms melt down into the body and the whole thing sags into a very low, flat mound of slime and kelp only half as tall as before, no wider than it was, the ship, eyes and round mouth sitting on top of the mound facing right; very gooey, the shape sags, no separate blobs, no effects"
    (a gentler "hunkers down" prompt, seeds 0-3, only sank him to 0.83; other seeds of this one spread wider)
  its last frame is the crouch key, kc.png; then
  loop: kc -> kc, --frames 4 --seed 0, --pose "facing right, crouching low",
    "a low mound of slime and kelp breathes while hunkered down: the goo slowly swells and settles, kelp fronds sag and wobble, the round mouth opens and shuts slightly; it stays low and the same size, no separate blobs, no effects"
  up: kc -> base, --frames 4 --seed 0, --pose "facing right, standing up from a crouch",
    "rises up out of the low mound of slime: goo bulges upward, four kelp legs grow out underneath and push it up, the two floppy arms peel up out of the goo and curl high, and it stands back up; very gooey, the shape deforms, no separate blobs, no effects"
Snap each clip (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s3.png clip-snap.png), then
  python3 -I tools/sargathoth_s3_crouch.py down-snap.png loop-snap.png up-snap.png public/assets/sargathoth-s3.png out-dir
keeps down 0-4 (the base first, as PixelLab returns it, then the melt), loop 0-3, up 0-4 (the last set to the base exactly), drops
specks under 5px and writes out-dir/sargathoth-s3-crouch{-down,,-up}.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
down_p, loop_p, up_p, base_p, out = sys.argv[1:6]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = {tuple(c) for c in np.unique(base[base[..., 3] > 0][:, :3], axis=0)}

def frames(p, keep):
    a = np.asarray(Image.open(p).convert('RGBA'))
    assert a.shape[0] == FH and a.shape[1] % FW == 0, f'{p}: expected 256x192 frames'
    m = a[..., 3] > 0
    assert (a[..., 3][m] == 255).all() and {tuple(c) for c in np.unique(a[m][:, :3], axis=0)} <= pal, f'{p}: run tools/snap_palette.py first'
    res = []
    for i in keep:
        f = a[:, i * FW:(i + 1) * FW].copy(); lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
        if k > 1:
            sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 5])] = 0
        res.append(f)
    return res

for name, fs in (('crouch-down', frames(down_p, range(5))), ('crouch', frames(loop_p, range(4))), ('crouch-up', frames(up_p, range(5)))):
    if name == 'crouch-up': fs[-1] = base.copy()
    for i, f in enumerate(fs):
        rows = np.nonzero(f[..., 3].any(1))[0]; cols = np.nonzero(f[..., 3].any(0))[0]
        assert cols.min() > 0 and cols.max() < FW - 1 and rows.min() > 0, f'{name} frame {i} touches the frame edge'
        assert rows.max() == FH - 1, f'{name} frame {i} is off the ground'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True)
    print(name, len(fs), 'frames, heights', [FH - int(np.nonzero(f[..., 3].any(1))[0].min()) for f in fs])
