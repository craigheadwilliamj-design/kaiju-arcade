#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's grab, carry, carry-walk and throw strips (256x192, the SG2_LEFT layout) from PixelLab clips plus one
carry-walk hold check, snap them onto the base's palette, clean them and print the hold points. Stage 2 carries the prop up in his near claw
(Stage 1 balanced it on his crown): every strip below meets in one HELD pose, the claw raised high over his head, which is also the
throw's first frame, so grab -> carry -> carry-walk -> throw never pops.
  grab:       the near claw reaches down to the street in front, closes round the prop, hoists it through the chest and raises it overhead,
              ending exactly on the held pose.
  carry:      a breathing loop on the held pose, claw up and steady (PixelLab).
  carry-walk: no longer built here. It is the Stage 2 walk rig's carry mode (tools/sargathoth_s2_rig.py: the far arm flops, the mound
              sloshes, the raised claw sways a little) redrawn by PixelLab and assembled by tools/sargathoth_s2_walk.py, which prints its
              hold points. (PixelLab's own walks slid the body 20-30px across the frame and shed the far arm as leaves.)
  throw:      starts from the held pose (the prop leaves on the key press): the claw hurls forward and down overhand, flings open at full
              stretch, and the arm swings back to his side, ending on the base.

Inputs, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
  POSE="facing right, slumped forward, standing on its heaped base"   B=tools/sargathoth-s2-left.png
throw (made first: its frame 1 is the held pose):
  python3 tools/pixellab_animate.py $B throw.png "hard overhand throw: the near clawed arm is raised high above his head, then swings forward and down in a big arc and stretches far out to the right, claws flinging open at full extension, then the arm swings back down to his side; the base stays planted; no swoosh arcs, no speed lines, no motion trails, no flying leaves or debris" --frames 8 --seed 4 --subject "$SUBJ" --pose "$POSE" --last $B
  (8 frames: the input + 7. Seeds 0-3, 5 and 6 drew a big filled swoosh on the release frame; seed 4 drew only two hairline arcs there,
  one detached and one touching the claw, which the opening below strips.) Snap it, then cut the held pose out of it:
  python3 -I tools/snap_palette.py throw.png $B throw-snap.png
  python3 -I -c "from PIL import Image; Image.open('throw-snap.png').crop((256,0,512,192)).save('held.png')"
grab (ends on held.png):
  python3 tools/pixellab_animate.py $B grab.png "the near clawed arm on the right reaches down to the ground in front of him, its claws close tightly around something at ground level, then he hoists it up and holds it raised high above his head in that claw; the base stays planted; no motion streaks, no flying debris" --frames 12 --seed 2 --subject "$SUBJ" --pose "$POSE" --last held.png
  (13 frames: the input + 12. Its last frame is PixelLab's redraw of held.png, so held.png itself replaces it. Seeds 0 and 1 drew
  streaks and a dangling strand on the lift.)
carry, with HP="facing right, near clawed arm raised high over its head holding something up, standing on its heaped base":
  python3 tools/pixellab_animate.py held.png carry.png "breathing idle: holding the near clawed arm raised high above his head, steady, the body gently swelling and settling, frond hair swaying; the raised claw stays up; tiny movement only; no motion streaks" --frames 8 --seed 1 --subject "$SUBJ" --pose "$HP" --last held.png
  (8 frames: held.png + 7; the closing duplicate was dropped, so it loops.)
Then snap: python3 -I tools/snap_palette.py grab.png $B grab-snap.png; python3 -I tools/snap_palette.py carry.png $B carry-snap.png

Usage: python3 -I tools/sargathoth_s2_grab.py grab-snap.png carry-snap.png throw-snap.png tools/sargathoth-s2-left.png out-dir
Writes out-dir/sargathoth-s2-{grab,carry,throw}.png and prints their hold arrays for src/presentation.ts. PixelLab kept the
base's size and placement, so all of them use SG2_LEFT. If out-dir holds sargathoth-s2-carry-walk.png, its holds are checked too.
"""
import math, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
grab_p, carry_p, throw_p, base_p, out = sys.argv[1:6]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]; brows = np.nonzero(base[..., 3].any(1))[0]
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

T = [clean(f, i == 4) for i, f in enumerate(frames(throw_p, 8))]
HELD = T[1]
throw = T[1:] + [base.copy()]
grab = [clean(f) for f in frames(grab_p, 13)][:12] + [HELD.copy()]
carry = [clean(f) for f in frames(carry_p, 8)]
assert (carry[0] == HELD).all(), 'carry.png must start on held.png'

import os
cw_p = f'{out}/sargathoth-s2-carry-walk.png'
carry_walk = [f for f in frames(cw_p, 8)] if os.path.exists(cw_p) else []
strips = {'grab': grab, 'carry': carry, 'throw': throw}
for name, fr in strips.items():
    for i, f in enumerate(fr):
        a = f[..., 3] > 0
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: base lifted off row {FH - 1}'
        assert not a[0].any() and not a[:, -1].any(), f'{name} frame {i}: art touches the top or right edge'
        assert not a[:, 0].any(), f'{name} frame {i}: art runs off the left edge'
        bc = np.nonzero(a[-12:].any(0))[0]
        assert bc.min() <= 14, f'{name} frame {i}: the mound slid off its spot (left edge at {bc.min()})'
    Image.fromarray(np.concatenate(fr, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    print(f'{name} frames', len(fr))

# Hold points: frame px, the prop's bottom-centre. With the claw up (grab 7-12, carry, carry-walk) the fist is the topmost thing in
# the frame right of x 95: x is the middle of its top 10 rows, y its top + GRIP, so the prop's lower half sits in the closed claws.
# Grab 0-5: the prop waits on the street where the claw closes (claws round it at x 137-170 on frames 2-5); 6: hanging in the claw
# as it lifts (claw top at y 130).
GRIP = 12
def fist(f):
    a = f[..., 3] > 0; a[:, :95] = False; r = np.nonzero(a.any(1))[0]; t = int(r.min())
    xs = np.nonzero(a[t:t + 10])[1]; return [int(round((xs.min() + xs.max()) / 2)), t + GRIP]
HOLD = {'grab': [[155, 190]] * 6 + [[157, 142]] + [fist(f) for f in grab[7:]], 'carry': [fist(f) for f in carry], **({'carryWalk': [fist(f) for f in carry_walk]} if carry_walk else {})}
for k, v in HOLD.items(): print(f'{k} hold', v)
assert HOLD['grab'][-1] == HOLD['carry'][0] == fist(HELD), 'grab ends where carry starts'
if carry_walk:
    assert max(abs(a - b) for a, b in zip(HOLD['carryWalk'][0], HOLD['carry'][0])) <= 6, 'carry-walk starts there too (its frame 0 is already leaned a little)'
    assert max(abs(p[0] - HOLD['carry'][0][0]) for p in HOLD['carryWalk']) <= 14, 'the claw stays up over him'
assert max(abs(p[0] - HOLD['carry'][0][0]) for p in HOLD['carry']) <= 12, 'the claw stays up over him'
