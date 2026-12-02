#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Anchor Drop strips (dive 4 frames, slam-land 8; 256x192 at SG2_LEFT's scale, each frame placed by its own
anchor) from two PixelLab clips (tools/pixellab_animate.py, PixMiniMax), snap them onto the base's palette, clean them and print each
frame's anchor (the body's centre). Mirrors tools/sargathoth_s1_dive.py. For the drop he stops being a giant and moves like what he is,
a mass of slime and kelp:
  dive: the giant sags and melts into a round, dripping blob of kelp (arms and head sunk into it, lime eyes showing), lifts off, and a
        rusty ship anchor dangles on its chain from the blob's underside (held on the last frame).
  slam-land: the blob drops on the anchor and bursts, fronds splashing up, splats into a wide wet heap that swallows anchor and chain,
        then bulges up and pulls the trunk, head and claws back out of it, ending on the base.

Inputs, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
dive (from tools/sargathoth-s2-left.png):
  DIVE="his body loses its shape and melts down like slime into one round dripping blob of kelp and seaweed, the arms and head sinking into the mass until he is a single heavy lump with glowing eyes, lifting off the ground into the air, a rusty iron ship anchor on a chain dangling from the underside of the blob pointing down; drooping kelp strands hang from the mass; clean pixel art, no motion lines, no particles"
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png dive.png "$DIVE" --frames 4 --seed 0 --subject "$SUBJ" --pose "facing right, slumped forward, standing on its heaped base"
  -> dive strip = clip frames 1-4 (frame 0 is the grounded base), each bottom-aligned to the floor row (191). Seed 0 sags into a kelp
  column, then balls up; seed 3 was close (more drip strands); seed 2 kept the arms; seed 1 ended smaller.
  This script also writes out-dir/dive_last.png: the last dive frame, bottom-aligned and shifted 48px right so the blob sits in the
  middle of the frame. The landing needs that room: from the SG2_LEFT spot the splat ran off the left edge.
slam-land (from dive_last.png, ending on the centred native base):
  LAND="the round blob of kelp drops onto the rusty anchor and splats flat on the ground like a heavy wet slime, spreading out wide into a low puddle-like heap that swallows the anchor and chain, wobbling, then the mass bulges up and slowly rises and reforms, the trunk, head and clawed arms pulling up out of the heap, back into the slumped kelp giant on its heaped base; stays in place; clean pixel art, no motion lines, no particles"
  python3 tools/pixellab_animate.py dive_last.png land.png "$LAND" --frames 8 --seed 2 --subject "$SUBJ" --pose "a round dripping blob of kelp hanging in the air above a rusty iron anchor on a chain" --last public/assets/sargathoth-s2.png
  -> slam-land strip = clip frames 1-8 (frame 0 repeats the dive's last frame; the burst is the first landing frame). Seed 2 bursts with a
  ring of fronds and keeps the splat inside x 16..244; seeds 1 and 3 spread to the frame edges; seed 0 hung in the air for three frames.

Usage: python3 -I tools/sargathoth_s2_dive.py dive.png land.png tools/sargathoth-s2-left.png out-dir
  (land.png may be '-' to write only the dive strip and dive_last.png.)
Writes out-dir/sargathoth-s2-dive.png and out-dir/sargathoth-s2-slam-land.png and prints each frame's anchor (registered as is).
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

def check(fr, name):
    for i, f in enumerate(fr):
        a = f[..., 3] > 0
        assert a.any() and not a[0].any() and not a[:, 0].any() and not a[:, -1].any(), f'{name} frame {i}: empty or touches a frame edge'
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: lifted off row {FH - 1}'

def save(fr, name):
    check(fr, name); Image.fromarray(np.concatenate(fr, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    print(f'{name} anchor', [centre(f) for f in fr])

D = frames(dive_p, 5); dive = [bottom_align(clean(snap(f))) for f in D[1:]]
save(dive, 'dive'); Image.fromarray(np.roll(dive[-1], 48, 1)).save(f'{out}/dive_last.png')
if land_p != '-':
    L = frames(land_p, 9); save([bottom_align(clean(snap(f))) for f in L[1:]], 'slam-land')
