#!/usr/bin/env python3
"""Assemble Sargathoth's Verdant Eruption strips (ult-charge, ult-roar, ult-settle) from three chained PixelLab clips (tools/pixellab_animate.py, PixMiniMax).
All clips are 256x192, the SG1_LEFT layout (first.png = the halved base at x=24: git show e115616^:public/assets/sargathoth-s1-left.png). Each clip starts from the
bottom-aligned last frame of the one before, so the strips join up:
  SUB="a giant mound of seaweed and kelp grown through maritime debris, with glowing green eyes"
  1. python3 tools/pixellab_animate.py first.png charge.png "the mound digs in and anchors itself to the ground, shuddering harder and harder as it swells and bulges with pressure, kelp fronds quivering and bristling upward, green seawater seeping out from under it" --frames 16 --subject "$SUB" --pose "a low heap of kelp facing right"
  2. python3 tools/pixellab_animate.py charge_last.png roar.png "the swollen bulging mound bursts open and rears up, a huge tall column of long kelp fronds erupting straight up out of the top of the mound and fanning wide, held tall at the peak, then sagging" --frames 8 --subject "$SUB" --pose "a swollen kelp mound with green seawater pooling at its base"
  3. python3 tools/pixellab_animate.py roar_last.png settle.png "the erupted tall kelp fronds sag, collapse and flop down onto the mound, the mound shrinks and sinks back into a low heap of kelp, seawater draining in toward it" --frames 8 --subject "$SUB" --pose "a tall kelp mound with long fronds flung wide" --last first.png
  (charge_last.png / roar_last.png are the bottom-aligned last frames: run this script once with '-' for the later clips to get them.)
Usage: python3 -I tools/sargathoth_s1_ult.py charge.png roar.png settle.png out-dir   ('-' skips a clip)
Writes out-dir/sargathoth-s1-ult-{charge,roar,settle}.png (16, 8 and 8 frames; clip frame 0 is the previous clip's last frame, so it is dropped) and prints the roar's `mouth`
(the column's root on the crown, on the impact frame). The kelp column first shoots up on roar frame 3 (the `impact` frame). The tallest roar frame (5) is as tall as the 192px cell: PixelLab clips the fronds at the top edge there, so only the top edge is allowed to touch (the first settle frames too). Frames are re-centred on the base (x=83), the unshifted last frames are what feed the next clip.
"""
import sys, numpy as np
from PIL import Image
FW, FH = 256, 192
def frame(clip, i): return clip.crop((i * FW, 0, (i + 1) * FW, FH))
def bottom_align(f):
    ys = np.nonzero(np.array(f)[..., 3].any(axis=1))[0]; n = Image.new('RGBA', (FW, FH)); n.paste(f, (0, FH - 1 - int(ys.max())), f); return n
def recentre(f, anchor=83):
    """PixMiniMax drifts the mound sideways as it swells: put the centre of its bottom rows (the base) back on the SG1_LEFT anchor (x=83),
    but never past 3px from either cell edge (the swollen mound is wider than the base's 83px half-width)."""
    a = np.array(f)[..., 3] > 0; cols = np.nonzero(a.any(axis=0))[0]; ys = np.nonzero(a.any(axis=1))[0]
    base = np.nonzero(a[ys.max() - 24:].any(axis=0))[0]; dx = anchor - int(round((base.min() + base.max()) / 2))
    dx = min(max(dx, 3 - int(cols.min())), FW - 4 - int(cols.max())); n = Image.new('RGBA', (FW, FH)); n.paste(f, (dx, 0), f); return n
def strip(clip, n, name, out, top=False):
    frames = [bottom_align(frame(clip, i)) for i in range(1, n + 1)]; s = Image.new('RGBA', (FW * n, FH))
    for i, f in enumerate(frames):
        a = np.array(f)[..., 3]; assert a.any() and not a[:, 0].any() and not a[:, -1].any() and (top or not a[0].any()), f'{name} frame {i} empty or touches the cell edge'
        s.paste(recentre(f), (i * FW, 0))
    s.save(f'{out}/sargathoth-s1-ult-{name}.png', optimize=True); print(name, s.size); return frames
cp, rp, sp, out = sys.argv[1:5]
if cp != '-':
    c = Image.open(cp).convert('RGBA'); assert c.size == (FW * 17, FH)
    f = strip(c, 16, 'charge', out); f[-1].save(f'{out}/charge_last.png')
if rp != '-':
    r = Image.open(rp).convert('RGBA'); assert r.size == (FW * 9, FH)
    f = strip(r, 8, 'roar', out, top=True); f[-1].save(f'{out}/roar_last.png')
    a = np.array(recentre(f[3]))[..., 3] > 0; rows = a.sum(axis=1); crown = int(np.nonzero(rows > 60)[0].min()); cols = np.nonzero(a[:crown].any(axis=0))[0]
    print('roar mouth', [int(round((cols.min() + cols.max()) / 2)), crown + 4])
if sp != '-':
    s = Image.open(sp).convert('RGBA'); assert s.size == (FW * 9, FH); strip(s, 8, 'settle', out, top=True)
