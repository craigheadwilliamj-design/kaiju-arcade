#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Anchor Drop strips (dive 4 frames, slam-land 8; 256x192, the SG2_LEFT layout) from two PixelLab clips
(tools/pixellab_animate.py, PixMiniMax), snap them onto the base's palette, clean them and print each frame's anchor (the body's centre).
Mirrors tools/sargathoth_s1_dive.py. Stage 1 swung the anchor with crown tentacles; Stage 2 swings it with his clawed arms:
  dive: he heaves up off the street, swings a rusty ship anchor out on its chain and round under himself, and hangs over it (held on the last).
  slam-land: he drops onto the anchor, the chain clanks slack, the anchor sinks into his base and he settles back to the slumped pose.

Inputs, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
dive (from tools/sargathoth-s2-left.png):
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png dive.png "he lifts off the ground and floats up, and with both clawed arms reaching down he swings a big rusty iron ship anchor on a short chain round underneath his heaped base, so the anchor hangs directly below the middle of his body pointing straight down at the ground, flukes at the bottom; the whole body is raised above the anchor; clean pixel art, no motion lines, no swoosh arcs, no particles, no flying leaves" --frames 4 --seed 4 --subject "$SUBJ" --pose "facing right, slumped forward, standing on its heaped base"
  -> dive strip = clip frames 1-4 (frame 0 is the grounded base), each bottom-aligned to the floor row (191). Seeds 0-2 (a looser prompt)
  dangled the anchor out in front with swoosh arcs; seed 3 kept the arcs; seed 5 had it under him from frame 1 with no swing; seed 6
  swung it but kept it out in front. Seed 4 swings it out on the chain and round under the near claw, body lifted clear.
  This script also writes out-dir/dive_last.png (the last dive frame, bottom-aligned): the input for the landing.
slam-land (from dive_last.png, ending on the base):
  LAND="he drops straight down onto the rusty iron anchor and slams onto it with a heavy wet thud, his heaped base squashing flat and splaying out, the chain goes slack and clanks loose, then the anchor sinks down into his seaweed base and is swallowed by it, and he rises back into his slumped standing pose; he stays in place, no sliding; clean pixel art, no motion lines, no swoosh arcs, no flying leaves"
  python3 tools/pixellab_animate.py dive_last.png land.png "$LAND" --frames 8 --seed 1 --subject "$SUBJ" --pose "facing right, hanging in the air above a rusty iron anchor on a chain held in its claw" --last tools/sargathoth-s2-left.png
  Seed 1 lands on the anchor from its first frame, squashes, the chain snaps slack and clanks down in loose lengths, and the anchor stays
  visible as it sinks into the base. Seed 2 hung in the air for two frames and lost the anchor early; seeds 0 and 3 were close to 1 but
  with more stray chain and leaves. The squash splays the far claw to the left frame edge (a few px clipped on one frame).
  -> slam-land strip = clip frames 1-8 (frame 0 repeats the dive's last frame; the landing starts at impact).

Usage: python3 -I tools/sargathoth_s2_dive.py dive.png land.png tools/sargathoth-s2-left.png out-dir
  (land.png may be '-' to write only the dive strip and dive_last.png.)
Writes out-dir/sargathoth-s2-dive.png and out-dir/sargathoth-s2-slam-land.png and prints each frame's anchor:
  dive [86, 84, 84, 84], slam-land [88, 102, 94, 92, 88, 84, 82, 80] (the squash spreads forward, so the body's centre moves right).
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
dive_p, land_p, base_p, out = sys.argv[1:5]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
assert tuple(np.nonzero(base[..., 3].any(0))[0][[0, -1]]) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'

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
# chain there), shifted so the base itself reads 79.5 (SG2_LEFT's anchor, 8+128*143/256). Used as the per-frame anchor so he drops straight down.
def mass_x(f):
    a = f[..., 3] > 0; ys = np.nonzero(a.any(1))[0]; top, bot = ys.min(), ys.max()
    return float(np.median(np.nonzero(a[top:top + int((bot - top) * .6)])[1]))
CAL = 8 + 128 * 143 / 256 - mass_x(base)
def centre(f): return int(round(mass_x(f) + CAL))

# The landing's squash splays the far claw out past x=8; its tip may graze the left frame edge (at most LEFT_CLIP px in column 0).
LEFT_CLIP = {'dive': 0, 'slam-land': 12}
def check(fr, name):
    clip = []
    for i, f in enumerate(fr):
        a = f[..., 3] > 0; clip.append(int(a[:, 0].sum()))
        assert a.any() and not a[0].any() and not a[:, -1].any(), f'{name} frame {i}: empty or touches the top or right edge'
        assert clip[-1] <= LEFT_CLIP[name], f'{name} frame {i}: {clip[-1]}px clipped at the left edge'
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: lifted off row {FH - 1}'
    if any(clip): print(f'{name} px in the left column per frame', clip)

def save(fr, name):
    check(fr, name); Image.fromarray(np.concatenate(fr, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    print(f'{name} anchor', [centre(f) for f in fr])

D = frames(dive_p, 5); dive = [bottom_align(clean(snap(f))) for f in D[1:]]
save(dive, 'dive'); Image.fromarray(dive[-1]).save(f'{out}/dive_last.png')
if land_p != '-':
    L = frames(land_p, 9); save([bottom_align(clean(snap(f))) for f in L[1:]], 'slam-land')
