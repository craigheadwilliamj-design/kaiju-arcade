#!/usr/bin/env python3
"""Assemble Sargathoth Stage 3's Bladder Bomb strip (bladder-throw, 8 frames, 256x192, the SG3_LEFT layout) from a PixelLab clip, snap it
onto the base's palette, erase the bladder from the impact frame on and print `mouth`. The art is PixelLab's (tools/pixellab_animate.py,
PixMiniMax); only the frame picking, palette snap, erasing and measuring are done here. Mirrors tools/sargathoth_s2_bladder.py:
  frames 0-3: a gas bladder swells up out of the kelp on his back; the near hooked arm swings back over it.
  frame 4 (the impact frame): the hook flings it forward and up; it leaves here.
  frames 5-7: the arm flops back into its raised arch (the input pose closes the strip).
The bladder flies off the frame in the clip, so from the impact frame on it is erased and the game draws the lobbed one, leaving from
`mouth` (the bladder's centre on the impact frame).

Input (first.png = the SG3_LEFT base: tools/sargathoth-s3-base.png shifted 28px left on a 256x192 canvas), with
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it is gooey and stretchy"
  python3 tools/pixellab_animate.py left.png bladder.png "a small round taut yellow-green gas bladder, no bigger than its mouth, swells up out of the kelp on top of its back, then the near hooked arm on the right hooks it, swings it forward and lobs it up and away to the right out of the picture, then the arm flops back into its raised arch; legs planted; no motion streaks, no swoosh, no effects" --frames 8 --seed 3 --subject "$SUBJ" --pose "facing right, a heap of slime on four kelp legs with two hooked arms raised" --last left.png
  Seed 3. It comes back with 8 frames (input + 7) and lobs on its frame 5, so the strip is clip frames 1-7 followed by the input as
  the settle: that puts the lob on strip frame 4, the impact.

Usage: python3 -I tools/sargathoth_s3_bladder.py bladder.png left.png out-dir
Writes out-dir/sargathoth-s3-bladder-throw.png.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
clip_p, base_p, out = sys.argv[1:4]; FW, FH, IMPACT = 256, 192, 4
PICK = [1, 2, 3, 4, 5, 6, 7, 0]
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]
assert (bcols.min(), bcols.max()) == (8, 191), 'expected the SG3_LEFT base (sprite x 8..191)'
clip = np.asarray(Image.open(clip_p).convert('RGBA')).astype(int); assert clip.shape[:2] == (FH, FW * 8), clip.shape

def snap(f):
    m = f[..., 3] >= 128; o = np.zeros((FH, FW, 4), np.uint8); px = f[m][:, :3]
    o[m, :3] = pal[((px[:, None, :] - pal[None]) ** 2).sum(2).argmin(1)]; o[m, 3] = 255; return o

mouth = None; frames = []
for n, i in enumerate(PICK):
    raw = clip[:, i * FW:(i + 1) * FW]
    if n >= IMPACT:
        # The bladder is one big blob of bright yellow (red > 180, green > 170, blue < 60) of 2000+ px; the kelp's yellow strokes are
        # separate blobs under 160 px, so only blobs over 500 px go. Fill its highlight in and grow it 3px (below) to take its outline and shading.
        r, g, b, a = raw[..., 0], raw[..., 1], raw[..., 2], raw[..., 3]
        lab, k = nd.label((a >= 128) & (r > 180) & (g > 170) & (b < 60), np.ones((3, 3))); sz = nd.sum(lab > 0, lab, range(1, k + 1))
        blob = nd.binary_fill_holes(np.isin(lab, [j + 1 for j in range(k) if sz[j] > 500]))
        # Its shaded side is a duller lime (159,161,10): take that too where it lies within 8px of the bright part.
        shade = (a >= 128) & (r > 130) & (g > 130) & (b < 30) & nd.binary_dilation(blob, iterations=8)
        blob = nd.binary_fill_holes(blob | shade)
        if n == IMPACT:
            assert blob.any(), 'no bladder on the impact frame'
            # its centre: the deepest point of the blob (the disc's middle, not dragged back by the streak)
            d = nd.distance_transform_edt(blob); y, x = np.unravel_index(np.argmax(d), d.shape); mouth = [int(x), int(y)]
            print(f'impact frame: bladder centre ({x}, {y}), radius {d.max():.0f}')
        raw = raw.copy(); raw[nd.binary_dilation(blob, iterations=3), 3] = 0
        # PixelLab trails thin black speed arcs behind the throw; outline pixels sit next to colour, the arcs don't. Drop near-black
        # pixels over 2px from any coloured one (the largest-shape pass below then clears what the cut leaves floating).
        op = raw[..., 3] >= 128; dark = op & (raw[..., :3].max(2) < 60)
        raw[dark & ~nd.binary_dilation(op & ~dark, iterations=2), 3] = 0
    f = snap(raw)
    # Keep the body (the largest shape); outline scraps the erase left floating, the clip's bladder off the frame edge and specks go.
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[lab != int(np.argmax(sz)) + 1] = 0
    al = f[..., 3] > 0
    assert not al[:, 0].any() and not al[:, -1].any() and not al[0].any(), f'frame {n} touches the cell edge'
    assert np.nonzero(al.any(1))[0].max() == FH - 1, f'frame {n}: base lifted off row {FH - 1}'
    frames.append(f)
Image.fromarray(np.concatenate(frames, 1)).save(f'{out}/sargathoth-s3-bladder-throw.png', optimize=True)
print('bladder-throw', len(frames), 'frames; mouth', mouth)
