#!/usr/bin/env python3
"""Sargathoth Stage 2's crouch (256x192 frames, SG2_NATIVE, Stage 1 timing: crouchDown 5 @ 22 once, crouch 4 @ 6, crouchUp 5 @ 22
once). PixelLab PixMiniMax's own motion (tools/pixellab_animate.py), free to deform him (docs/SARGATHOTH_KIT.md "He is allowed to
slop"), as Stage 3's crouch: the trunk and arms melt down into the mound and he sags into a low heap of goo, net, buoys and hair on
top and the eyes and maw peeking out front; the loop breathes with the maw opening; the rise bulges the trunk back up out of the heap,
lifts the head and peels the claws up out of the goo, ending on the base. It doubles as the Holdfast stance.
  SUBJ="a slumped giant of living slime and kelp rising out of a heap of goo, crusted with net, cream buoys and orange chain, frond hair with green eyes and a gaping mouth, two long dripping clawed kelp arms; it has no fixed shape and melts, stretches and oozes like goo"
  (subject_description is capped at 300 characters)
  down (free ending): public/assets/sargathoth-s2.png -> ?, --frames 4 --seed 0, --pose "facing right, squashed flat, crouching very low",
    "squashes flat: the trunk and arms melt down into the mound and the whole thing sags into a very low, flat heap of slime and kelp only half as tall as before, no wider than it was, the net, buoys and hair on top and the eyes and mouth peeking out the front facing right; very gooey, the shape sags, no separate blobs, no effects"
  its last frame (snapped) is the crouch key, kc.png; then
  loop: kc -> kc, --frames 4 --seed 0, --pose "facing right, crouching low",
    "a low mound of slime and kelp breathes while hunkered down: the goo slowly swells and settles, kelp fronds sag and wobble, the mouth opens and shuts slightly; it stays low and the same size, no separate blobs, no effects"
  up: kc -> base, --frames 4 --seed 0, --pose "facing right, standing up from a crouch",
    "rises up out of the low heap of slime: goo bulges upward into a hunched trunk, the head with its frond hair and eyes lifts up, the two long clawed arms peel up out of the goo and hang down at its sides, and it stands back up as the slumped giant on its mound; very gooey, the shape deforms, no separate blobs, no effects"
Snap each clip (python3 -I tools/snap_palette.py clip.png public/assets/sargathoth-s2.png clip-snap.png), then
  python3 -I tools/sargathoth_s2_crouch.py down-snap.png loop-snap.png up-snap.png public/assets/sargathoth-s2.png out-dir
keeps down 0-4 (the base first, as PixelLab returns it, then the melt), loop 0-3, up 0-4 (the last set to the base exactly), drops
specks under 5px and writes out-dir/sargathoth-s2-crouch{-down,,-up}.png.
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
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    print(name, len(fs), 'frames, heights', [FH - int(np.nonzero(f[..., 3].any(1))[0].min()) for f in fs])
