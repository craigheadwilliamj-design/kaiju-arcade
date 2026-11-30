#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Undertow heavy strips (heavy-rear 5 frames, heavy-hold 4, heavy-slam 9; 256x192, the SG2_LEFT layout)
from PixelLab clips, snap them onto the base's palette (plus four spray colours for the slam's wave), clean them and print where the
crash reaches. The art is PixelLab's (tools/pixellab_animate.py, PixMiniMax); only the frame picking, palette snap, cleanup and measuring
are done here. Stage 2 slams with both arms where Stage 1 was one breaking wave of a body:
  rear: both arms swell with bunched fronds and rise overhead, claws together.
  hold: the arms tremble at the top (the super-armour tell).
  slam: both arms come down on the street in front; a breaking wave of kelp and spray bursts up on frame 3 (the impact) and washes out
        ahead, then he rises back to the slumped pose.

Inputs, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
rear (from tools/sargathoth-s2-left.png):
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png rear.png "both clawed frond arms swell thick as fronds bunch up on them, then he rears back and raises both arms high overhead, claws together, ready to slam down; the base stays planted; no motion streaks, no flying debris" --frames 4 --seed 1 --subject "$SUBJ" --pose "facing right, slumped forward, standing on its heaped base"
  (5 frames: input + 4. Seed 0 drew motion streaks; seed 2 threw leaf debris.) Its last frame is top.png:
  python3 -I -c "from PIL import Image; Image.open('rear.png').crop((1024,0,1280,192)).save('top.png')"
hold and slam (from top.png), POSE="facing right, both clawed arms raised high overhead, standing on its heaped base":
  python3 tools/pixellab_animate.py top.png hold.png "holding both arms raised overhead, straining and trembling slightly in place, fronds quivering; the base stays planted; tiny movement only; no motion streaks, no flying debris" --frames 4 --seed 0 --subject "$SUBJ" --pose "$POSE" --last top.png
  SL="slams both raised clawed arms down hard onto the ground in front of him to the right, claws smashing the street far out in front, throwing up a breaking wave of kelp and sea spray splashing to the right on impact, then slowly rises back to a slumped standing pose; the base stays planted"
  python3 tools/pixellab_animate.py top.png slam.png "$SL" --frames 8 --seed 1 --subject "$SUBJ" --pose "$POSE"
  hold comes back with 4 frames (the closing duplicate dropped), the slam with 9 (input + 8). Seeds 0 and 2 crashed weaker (0 smashed the
  arms flat with only a small splash; 2's wind-up claw ran off the top of the frame). Seed 1's slam has the best wave but crashes on its
  frame 2, so hold frame 2 (the arms trembling at the top) goes in as a tense beat before the drop to put the big wave on frame 3, and
  seed 1's frame 5 (thin trailing spray) is dropped to keep 9 frames and still end on the slumped pose.

Usage: python3 -I tools/sargathoth_s2_heavy.py rear.png hold.png slam1.png tools/sargathoth-s2-left.png out-dir
Raw clips (not pre-snapped): the spray needs its own colours, which tools/snap_palette.py would flatten to cream and dark green.
Writes out-dir/sargathoth-s2-heavy-{rear,hold,slam}.png. PixelLab kept the base's size and placement, so the strips use SG2_LEFT.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
rear_p, hold_p, slam_p, base_p, out = sys.argv[1:6]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]
assert (bcols.min(), bcols.max()) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'
# Spray: bright bluish pixels (no base colour qualifies). They snap to four water colours taken from PixelLab's own spray.
SPRAY = np.array([(216, 254, 252), (168, 232, 244), (24, 157, 251), (16, 103, 152)])
is_spray = lambda q: (q[..., 2] > q[..., 0] + 15) & (q[..., 2] > 150)
assert not is_spray(pal).any()

def snap(f):
    f = f.astype(int); m = f[..., 3] >= 128; o = np.zeros((FH, FW, 4), np.uint8); px = f[m][:, :3]; sp = is_spray(px)
    near = lambda p, P: P[((p[:, None, :] - P[None]) ** 2).sum(2).argmin(1)]
    rgb = np.empty_like(px); rgb[~sp] = near(px[~sp], pal)
    if sp.any(): rgb[sp] = near(px[sp], SPRAY)
    o[m, :3] = rgb; o[m, 3] = 255; return o

def clean(f, keep_spray):
    a = f[..., 3] > 0; lab, k = nd.label(a, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(a, lab, range(1, k + 1)); keep = {int(np.argmax(sz)) + 1}
        if keep_spray:
            # The wave: every shape with spray in it, and the kelp leaves it throws (6px or more) ahead of his body.
            spr = is_spray(f[..., :3].astype(int)) & a
            for j in range(1, k + 1):
                if spr[lab == j].any() or (sz[j - 1] >= 6 and np.nonzero(lab == j)[1].min() > 150): keep.add(j)
        f[~np.isin(lab, list(keep))] = 0
    return f

def frames(path, n):
    clip = np.asarray(Image.open(path).convert('RGBA')); assert clip.shape[:2] == (FH, FW * n), (path, clip.shape)
    return [clip[:, i * FW:(i + 1) * FW] for i in range(n)]

R, H, SL = frames(rear_p, 5), frames(hold_p, 4), frames(slam_p, 9)
strips = {'rear': [clean(snap(f), False) for f in R], 'hold': [clean(snap(f), False) for f in H],
          'slam': [clean(snap(f), True) for f in [SL[0], H[2], SL[1], SL[2], SL[3], SL[4], SL[6], SL[7], SL[8]]]}
IMPACT = 3
for name, fr in strips.items():
    for i, f in enumerate(fr):
        a = f[..., 3] > 0
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {i}: base lifted off row {FH - 1}'
        assert not a[0].any() and not a[:, -1].any() and not a[:, 0].any(), f'{name} frame {i}: art touches a frame edge'
        # The mound's left edge over its bottom 12 rows is at x=8 on the base: it shouldn't creep (no slide between strips).
        bc = np.nonzero(a[-12:].any(0))[0]
        assert bc.min() <= 14, f'{name} frame {i}: the mound slid off its spot (left edge at {bc.min()})'
    Image.fromarray(np.concatenate(fr, 1)).save(f'{out}/sargathoth-s2-heavy-{name}.png', optimize=True)
    print(f'heavy-{name} rightmost px per frame', [int(np.nonzero(f[..., 3].any(0))[0].max()) for f in fr])
sp = [int(is_spray(f[..., :3].astype(int))[f[..., 3] > 0].sum()) for f in strips['slam']]
print('heavy-slam spray px per frame', sp)
assert sp[IMPACT] == max(sp), 'the wave should be biggest on the impact frame'
assert max(sp[:IMPACT - 1]) == 0 if IMPACT > 1 else True, 'no spray before the claws come down'
