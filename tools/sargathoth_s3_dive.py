#!/usr/bin/env python3
"""Assemble Sargathoth Stage 3's Anchor Drop strips (dive 4 frames, slam-land 8; 256x192 at SG3_LEFT's scale, each frame placed by its own
anchor) from two PixelLab clips (tools/pixellab_animate.py, PixMiniMax), snap them onto the base's palette, clean them and print each
frame's anchor (the body's centre). Mirrors tools/sargathoth_s2_dive.py; he's a walking pile of slime, so the drop is all slop:
  dive: the heap stretches up off its legs and slumps into one round dripping ball of kelp and slime (wrecked ship still on top), and the
        ship's rusty anchor drops on its chain to dangle below it (held on the last frame).
  slam-land: the ball drops on the anchor and splats into a wide wet puddle that swallows anchor and chain, then heaves back up into the
        heap on four legs with both hooked arms raised, ending on the base.

Inputs, with
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it is gooey and stretchy"
  POSE="facing right, a heap of slime on four kelp legs with two hooked arms raised"
dive (from left.png, the SG3_LEFT base: public/assets/sargathoth-s3.png shifted 28px left):
  DIVE="its whole body loses its shape and slumps like slime into one round dripping ball of kelp and slime, legs and arms sinking into the mass, the wrecked ship still stuck on top, lifting off the ground into the air, and the rusty iron anchor of the wrecked ship drops on its chain to dangle below the ball pointing down; drooping slime strands hang from the mass; clean pixel art, no motion lines, no particles"
  python3 tools/pixellab_animate.py left.png dive.png "$DIVE" --frames 4 --seed 2 --subject "$SUBJ" --pose "$POSE"
  -> dive strip = clip frames 1-4, each bottom-aligned to the floor row (191). Seed 2 stretches up, balls up and lets the anchor down
  on a visible chain; seed 0 was close (a taller column first).
  This script also writes out-dir/dive_last.png: the last dive frame, bottom-aligned and shifted 28px right (SG3_LEFT -> SG3_NATIVE's
  spot) so the splat has room both ways.
slam-land (from dive_last.png, ending on the native base public/assets/sargathoth-s3.png):
  LAND="the round ball of slime and kelp drops onto the rusty anchor and splats flat on the ground like a heavy wet slime, spreading out wide into a low puddle-like heap that swallows the anchor and chain, wobbling, then the mass bulges up and heaves itself back up into the heap of slime standing on four kelp legs with two hooked arms raised and the wrecked ship on top; stays in place; clean pixel art, no motion lines, no particles"
  python3 tools/pixellab_animate.py dive_last.png land.png "$LAND" --frames 8 --seed 3 --subject "$SUBJ" --pose "a round dripping ball of slime and kelp hanging in the air above a rusty iron anchor on a chain" --last public/assets/sargathoth-s3.png
  -> slam-land strip = clip frames 1-8 (frame 0 repeats the dive's last frame; frame 1 is already the squashed heap). Seed 3 spreads
  widest and lowest and keeps the chain down in the goo; seeds 0 and 1 left the chain standing up out of the heap. Its widest frame
  reaches a few strand tips into the frame's outer column, so the outermost column on each side is cleared (TRIM).

Usage: python3 -I tools/sargathoth_s3_dive.py dive.png land.png left.png out-dir
  (land.png may be '-' to write only the dive strip and dive_last.png.)
Writes out-dir/sargathoth-s3-dive.png and out-dir/sargathoth-s3-slam-land.png and prints each frame's anchor (registered as is).
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
dive_p, land_p, base_p, out = sys.argv[1:5]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
assert tuple(np.nonzero(base[..., 3].any(0))[0][[0, -1]]) == (8, 191), 'expected the SG3_LEFT base (sprite x 8..191)'

def snap(f):
    f = f.astype(int); m = f[..., 3] >= 128; o = np.zeros((FH, FW, 4), np.uint8); px = f[m][:, :3]
    o[m, :3] = pal[((px[:, None, :] - pal[None]) ** 2).sum(2).argmin(1)]; o[m, 3] = 255; return o

def clean(f, keep=60):
    # Drop the loose leaves PixelLab scatters; keep the body and anything big (the anchor if its chain link breaks off).
    a = f[..., 3] > 0; lab, k = nd.label(a, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(a, lab, range(1, k + 1)); f[~np.isin(lab, [j + 1 for j in range(k) if sz[j] >= keep or sz[j] == sz.max()])] = 0
    return f

def bottom_align(f):
    ys = np.nonzero(f[..., 3].any(1))[0]; return np.roll(f, FH - 1 - int(ys.max()), 0)

def frames(path, n):
    clip = np.asarray(Image.open(path).convert('RGBA')); assert clip.shape[:2] == (FH, FW * n), (path, clip.shape)
    return [clip[:, i * FW:(i + 1) * FW] for i in range(n)]

# The body's centre: the median column of the opaque pixels in the upper 60% of the art (the trunk and head outweigh the anchor and
# chain there), shifted so the base itself reads 100 (SG3_LEFT's anchor, 8+128*184/256). Used as the per-frame anchor so he drops straight down.
def mass_x(f):
    a = f[..., 3] > 0; ys = np.nonzero(a.any(1))[0]; top, bot = ys.min(), ys.max()
    return float(np.median(np.nonzero(a[top:top + int((bot - top) * .6)])[1]))
CAL = 8 + 128 * 184 / 256 - mass_x(base)
def centre(f): return int(round(mass_x(f) + CAL))

def check(fr, name):
    for i, f in enumerate(fr):
        a = f[..., 3] > 0
        assert a.any() and not a[0].any() and not a[:, 0].any() and not a[:, -1].any(), f'{name} frame {i}: empty or touches a frame edge'
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: lifted off row {FH - 1}'

def save(fr, name):
    check(fr, name); Image.fromarray(np.concatenate(fr, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True)
    print(f'{name} anchor', [centre(f) for f in fr])

SHIFT = 28  # SG3_LEFT -> SG3_NATIVE: the blob over the middle of the frame, where the native base stands
D = frames(dive_p, 5); dive = [bottom_align(clean(snap(f))) for f in D[1:]]
save(dive, 'dive'); Image.fromarray(np.roll(dive[-1], SHIFT, 1)).save(f'{out}/dive_last.png')
if land_p != '-':
    def trim(f):
        f = f.copy(); f[:, :TRIM] = 0; f[:, -TRIM:] = 0; return clean(f)
    TRIM = 1
    L = frames(land_p, 9); save([trim(bottom_align(clean(snap(f)))) for f in L[1:]], 'slam-land')
