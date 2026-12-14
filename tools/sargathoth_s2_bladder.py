#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Bladder Bomb strip (bladder-throw, 8 frames, 256x192, the SG2_LEFT layout) from a PixelLab clip, snap it onto
the base's palette, erase the bladder from the impact frame on and print `mouth`. The art is PixelLab's (tools/pixellab_animate.py,
PixMiniMax); only the frame picking, palette snap, erasing and measuring are done here. Mirrors tools/sargathoth_s1_bladder.py, but Stage 2
plucks the bladder with his claw where Stage 1 flicked it off the crown with a tentacle:
  frames 0-2: a gas bladder swells up off his shoulder; the near claw rises and reaches back over his head for it.
  frame 3: the claw closes over the bladder.  frame 4 (the impact frame): the claw lobs it forward and up; it leaves here.
  frames 5-7: the arm follows through and settles back on the base pose.
The bladder flies off the frame in the clip, so from the impact frame on it (and the orange speed streak PixelLab trails behind it) is
erased and the game draws the lobbed one, leaving from `mouth` (the bladder's centre on the impact frame).

Input (first.png = tools/sargathoth-s2-left.png), with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png bladder.png "a large round yellow gas bladder swells up on top of the shoulder until taut, then the near clawed arm on the right plucks it off the shoulder and lobs it forward and up, flinging it away to the right out of the frame, then the arm settles back to the starting pose; the base stays planted" --frames 8 --subject "$SUBJ" --pose "facing right, slumped forward, standing on its heaped base" --last tools/sargathoth-s2-left.png
  Seed 0 (the default). It comes back with 8 frames (input + 7; the closing frame matched the input and was dropped) and lobs on its
  frame 5, so the strip is clip frames 1-7 (the bladder already starting to swell on the key press) followed by the input as the settle:
  that puts the lob on strip frame 4, the impact.

Usage: python3 -I tools/sargathoth_s2_bladder.py bladder.png tools/sargathoth-s2-left.png out-dir
Raw clip; the palette snap is done here (the bladder's own yellow and orange are already base colours, so it snaps cleanly before the lob).
Writes out-dir/sargathoth-s2-bladder-throw.png. PixelLab kept the base's size and placement, so the strip uses SG2_LEFT.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
clip_p, base_p, out = sys.argv[1:4]; FW, FH, IMPACT = 256, 192, 4
PICK = [1, 2, 3, 4, 5, 6, 7, 0]
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]
assert (bcols.min(), bcols.max()) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'
clip = np.asarray(Image.open(clip_p).convert('RGBA')).astype(int); assert clip.shape[:2] == (FH, FW * 8), clip.shape

def snap(f):
    m = f[..., 3] >= 128; o = np.zeros((FH, FW, 4), np.uint8); px = f[m][:, :3]
    o[m, :3] = pal[((px[:, None, :] - pal[None]) ** 2).sum(2).argmin(1)]; o[m, 3] = 255; return o

mouth = None; frames = []
for n, i in enumerate(PICK):
    raw = clip[:, i * FW:(i + 1) * FW]
    if n >= IMPACT:
        # The bladder (and its speed streak) is one big blob of bright yellow/orange (red > 200, blue < 90) of 1500+ px; the kelp's yellow
        # strokes are separate blobs under 70 px, so only blobs over 500 px go. Grow it 2px to take its dark outline with it.
        r, b, a = raw[..., 0], raw[..., 2], raw[..., 3]
        lab, k = nd.label((a >= 128) & (r > 200) & (b < 90), np.ones((3, 3))); sz = nd.sum(lab > 0, lab, range(1, k + 1))
        blob = np.isin(lab, [j + 1 for j in range(k) if sz[j] > 500])
        if n == IMPACT:
            assert blob.any(), 'no bladder on the impact frame'
            # its centre: the deepest point of the blob (the disc's middle, not dragged back by the streak)
            d = nd.distance_transform_edt(blob); y, x = np.unravel_index(np.argmax(d), d.shape); mouth = [int(x), int(y)]
            print(f'impact frame: bladder centre ({x}, {y}), radius {d.max():.0f}')
        raw = raw.copy(); raw[nd.binary_dilation(blob, iterations=2), 3] = 0
    f = snap(raw)
    # Keep the body (the largest shape); outline scraps the erase left floating, the clip's bladder off the frame edge and specks go.
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[lab != int(np.argmax(sz)) + 1] = 0
    al = f[..., 3] > 0
    assert not al[:, 0].any() and not al[:, -1].any() and not al[0].any(), f'frame {n} touches the cell edge'
    assert np.nonzero(al.any(1))[0].max() == FH - 1, f'frame {n}: base lifted off row {FH - 1}'
    frames.append(f)
Image.fromarray(np.concatenate(frames, 1)).save(f'{out}/sargathoth-s2-bladder-throw.png', optimize=True)
print('bladder-throw', len(frames), 'frames; mouth', mouth)
