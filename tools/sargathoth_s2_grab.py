#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's grab and throw strips from PixelLab clips, snap them onto the base's palette, clean them and print the
hold points (the carry strips reuse his Stage 2 idle and walk). The art is PixelLab's (tools/pixellab_animate.py, PixMiniMax); only the
frame picking, cleanup and hold points are done here. Stage 2 grabs with his near claw, where Stage 1 used a crown tentacle:
  grab:  the near claw reaches down to the street in front, closes round the prop, hoists it high overhead and sets it on his crown (the
         top of the frond hair), pats it down and lowers the arm back to his side. The carry strips ride the prop on that crown spot.
  throw: starts mid-throw (the prop leaves on the key press): the claw is up overhead, swings forward and down in an overhand hurl, flings
         open at full stretch, and the arm comes back to his side.

Inputs (256x192, the SG2_LEFT layout), with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
  POSE="facing right, slumped forward, standing on its heaped base"   B=tools/sargathoth-s2-left.png
grab:
  python3 tools/pixellab_animate.py $B grab.png "the near clawed arm on the right reaches down to the ground in front of him, its claws close tightly around something at ground level, then he hoists it up high over his head and sets it down on top of his head, then the arm lowers back down to his side; the base stays planted; no motion streaks, no flying debris" --frames 12 --seed 1 --subject "$SUBJ" --pose "$POSE" --last $B
  (12 frames: the input + 11; the closing frame matched the input and was dropped, so the base goes back on the end to make 13. Seed 0 drew
  a plank in the claw and seed 2 a dangling strand; an 8-frame clip without --last ended with the arm still overhead.)
throw:
  python3 tools/pixellab_animate.py $B throw.png "hard overhand throw: the near clawed arm is raised high above his head, then swings forward and down in a big arc and stretches far out to the right, claws flinging open at full extension, then the arm swings back down to his side; the base stays planted; no swoosh arcs, no speed lines, no motion trails, no flying leaves or debris" --frames 8 --seed 4 --subject "$SUBJ" --pose "$POSE" --last $B
  (8 frames: the input + 7. Seeds 0-3, 5 and 6 drew a big filled swoosh on the release frame; seed 4 drew only two hairline arcs there, one
  detached and one touching the claw, which the opening below strips.)
Then snap both onto the base's 60 colours:
  python3 -I tools/snap_palette.py grab.png $B grab-snap.png; python3 -I tools/snap_palette.py throw.png $B throw-snap.png

Usage: python3 -I tools/sargathoth_s2_grab.py grab-snap.png throw-snap.png tools/sargathoth-s2-left.png public/assets/sargathoth-s2-idle.png public/assets/sargathoth-s2-walk.png out-dir
Writes out-dir/sargathoth-s2-grab.png (13 frames) and out-dir/sargathoth-s2-throw.png (8 frames) and prints the hold arrays for
src/presentation.ts. PixelLab kept the base's size and placement, so both use SG2_LEFT; carry and carry-walk are the idle and walk on SG2_NATIVE.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
grab_p, throw_p, base_p, idle_p, walk_p, out = sys.argv[1:7]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]
assert (bcols.min(), bcols.max()) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'

def frames(path, n):
    clip = np.asarray(Image.open(path).convert('RGBA')); assert clip.shape[:2] == (FH, FW * n), (path, clip.shape)
    m = clip[..., 3] > 0; assert (clip[..., 3][m] == 255).all(), 'run tools/snap_palette.py on the clip first'
    cols = np.unique(clip[m][:, :3], axis=0); assert len(np.setdiff1d(cols.view('V3'), pal.astype(np.uint8).view('V3'))) == 0, 'off-palette colours'
    return [clip[:, i * FW:(i + 1) * FW].copy() for i in range(n)]

def clean(f, hairlines=False):
    a = f[..., 3] > 0
    if hairlines:
        # 1px swoosh lines: gone after a 3x3 opening; the body's own outline comes back with the 1px regrow.
        a &= nd.binary_dilation(nd.binary_opening(a, np.ones((3, 3))), np.ones((3, 3)))
    # The body, arms, chain and net are one shape on every frame; anything detached is a streak or a flying leaf PixelLab added.
    lab, k = nd.label(a, np.ones((3, 3)))
    if k > 1: sz = nd.sum(a, lab, range(1, k + 1)); a = lab == int(np.argmax(sz)) + 1
    f[~a] = 0; return f

G = [clean(f) for f in frames(grab_p, 12)] + [base.copy()]
T = frames(throw_p, 8); T = [clean(f, i == 4) for i, f in enumerate(T)][1:] + [base.copy()]
for name, fr in (('grab', G), ('throw', T)):
    for i, f in enumerate(fr):
        a = f[..., 3] > 0
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: base lifted off row {FH - 1}'
        assert not a[0].any() and not a[:, -1].any() and not a[:, 0].any(), f'{name} frame {i}: art touches a frame edge'
        bc = np.nonzero(a[-12:].any(0))[0]
        assert bc.min() <= 14, f'{name} frame {i}: the mound slid off its spot (left edge at {bc.min()})'
    Image.fromarray(np.concatenate(fr, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    print(f'{name} rightmost px per frame', [int(np.nonzero(f[..., 3].any(0))[0].max()) for f in fr])

# Hold points: frame px, the prop's bottom-centre. The crown spot is the top of the frond hair over x CROWN +-6, sunk SINK px into it
# (on the base: (90, 69)). Frames 0-3: the prop waits on the street where the claw closes (frames 2-3: claws round it at x 147-177).
# 4-6: it rides in the closed claw (bottom of the fist: at the waist, overhead, then over the crown). 7-12: it sits on the crown while
# the arm pats it down and lowers (the crown rises with him on 7-8 as he stretches up to set it there).
CROWN, SINK = 90, 6
def crown(f, x=CROWN): a = f[..., 3] > 0; return [x, int(np.nonzero(a[:, x - 6:x + 7].any(1))[0].min()) + SINK]
HOLD = [[162, 190]] * 4 + [[150, 150], [137, 64], [92, 50]] + [crown(f) for f in G[7:]]
print('grab hold', HOLD)
assert HOLD[-1] == crown(base), 'the grab ends on the base pose, where the carry starts'

def strip(path):
    im = np.asarray(Image.open(path).convert('RGBA')); assert im.shape[:2] == (FH, FW * 8); return [im[:, i * FW:(i + 1) * FW] for i in range(8)]
# The idle and walk are on SG2_NATIVE (the sprite at x=56, 48px right of SG2_LEFT, same scale), so the crown spot is x CROWN+48 there.
for name, path in (('carry', idle_p), ('carryWalk', walk_p)):
    h = [crown(f, CROWN + 48) for f in strip(path)]; print(f'{name} hold', h)
    assert abs(h[0][1] - HOLD[-1][1]) <= 3, f'{name} starts where the grab leaves the prop'
