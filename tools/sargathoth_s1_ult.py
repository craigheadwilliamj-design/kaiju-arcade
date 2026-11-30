#!/usr/bin/env python3
"""Assemble Sargathoth's Verdant Eruption strips (ult-charge, ult-roar, ult-pound, ult-settle) from four chained PixelLab clips
(tools/pixellab_animate.py, PixMiniMax). The Ultimate is symmetric (the kelp fronts go both ways), so these use the halved base CENTRED
at x=64 (the SG1_LEFT still shifted 40px right: git show e115616^:public/assets/sargathoth-s1-left.png), not the attacks' x=24.

SUBJ="a giant mound of seaweed and kelp grown through maritime debris (rusty chain, fishing net, buoys, a plank), with glowing green eyes"
Clip 1, charge (base.png = that centred still, 256x192):
  python3 tools/pixellab_animate.py base.png charge.png "the kelp mound hunkers down and spreads flatter and wider, anchoring itself to the ground, its fronds pull in tight and quiver and shudder with building pressure, the glowing green eyes grow brighter, seawater pools and bubbles around its base" --frames 12 --subject "$SUBJ" --pose "a low heap of kelp facing right"
Clip 2, roar (charge_last.png = charge clip frame 12, bottom-aligned; this script writes it):
  python3 tools/pixellab_animate.py charge_last.png roar.png "the kelp mound erupts upward, surging up into a tall towering column of seaweed, its kelp fronds and tentacles fling straight up and fan outward to both sides, the green eyes blaze, seawater sprays up around it, then it holds tall with fronds streaming upward" --frames 8 --subject "$SUBJ" --pose "a wide flattened heap of kelp with seawater splashing at its edges, facing right"
  The column grazes the top of the 192 frame (frames 5-7), so the strip is padded to 256x256 and each cut-off frond tip is tapered to an outlined
  point. (A rerun on a 256x256 canvas just grew to fill it again or lost the mound, so the 192 clip is kept.)
Clip 3, pound (the held pose, a loop; roar_last256.png = roar clip frame 8 padded to 256x256 at the bottom; this script writes it):
  python3 tools/pixellab_animate.py roar_last256.png pound.png "the towering kelp column holds tall and sways, its long fronds ripple and stream upward and wave side to side like kelp in a strong current, the glowing eyes pulse, seawater drips; it stays the same size and in place" --frames 4 --subject "$SUBJ" --pose "a tall column of kelp fronds rising out of a kelp mound, fronds fanned out to both sides, facing right" --last roar_last256.png
  The tool drops the clip's closing frame (it duplicates frame 0), so the loop is all 4 frames, frame 0 being the roar's last pose.
Clip 4, settle (from roar_last256.png = the pound's frame 0 too; base256.png = base.png padded to 256x256 at the bottom):
  python3 tools/pixellab_animate.py roar_last256.png settle.png "the tall kelp column collapses and slumps back down, the fronds fall and drape over the mound, seawater rushes back in toward it from both sides, and it settles into a low heap of kelp" --frames 8 --subject "$SUBJ" --pose "a tall column of kelp fronds rising out of a kelp mound, facing right" --last base256.png

Usage: python3 -I tools/sargathoth_s1_ult.py clips-dir out-dir
  Reads clips-dir/{base,charge,roar,pound,settle}.png (any missing later clip is skipped) and writes out-dir/sargathoth-s1-ult-{charge,roar,pound,settle}.png,
  plus clips-dir/{charge_last,roar_last256,base256}.png, the inputs for the next clips. Picked seeds: pound and settle --seed 0 (of 0/3 and 0/5).
"""
import os, sys, numpy as np
from PIL import Image
clips, out = sys.argv[1:3]; FW = 256
def frames(path):
    im = Image.open(path).convert('RGBA'); return [im.crop((i * FW, 0, (i + 1) * FW, im.height)) for i in range(im.width // FW)]
def pad(f, h=256):
    n = Image.new('RGBA', (FW, h)); n.paste(f, (0, h - f.height), f); return n
def bottom_align(f):
    ys = np.nonzero(np.array(f)[..., 3].any(axis=1))[0]; n = Image.new('RGBA', f.size); n.paste(f, (0, f.height - 1 - int(ys.max())), f); return n
def taper_tips(f, top):
    """Rows above `top` were outside the clip: every opaque run on row `top` is a frond cut flat, so grow it into a point (outline at each edge)."""
    a = np.array(f); row = a[top]; op = row[:, 3] > 0; x = 0
    while x < FW:
        if not op[x]: x += 1; continue
        x0 = x
        while x < FW and op[x]: x += 1
        x1 = x - 1; fill = row[(x0 + x1) // 2].copy(); edge = np.array([0, 0, 0, 255], np.uint8)
        for k in range(1, (x1 - x0) // 2 + 2):
            l, r = x0 + k - 1, x1 - k + 1
            if l > r or top - k < 0: break
            a[top - k, l:r + 1] = fill; a[top - k, l] = edge; a[top - k, r] = edge
        if top - k - 1 >= 0: a[top - k - 1, (x0 + x1) // 2] = edge
    return Image.fromarray(a)
def strip(fs, name):
    h = fs[0].height; s = Image.new('RGBA', (FW * len(fs), h))
    for i, f in enumerate(fs):
        a = np.array(f)[..., 3]; assert a.any() and not a[:, 0].any() and not a[:, -1].any() and not a[0].any(), f'{name} frame {i} empty or touches the cell edge'
        s.paste(f, (i * FW, 0))
    s.save(f'{out}/sargathoth-s1-{name}.png', optimize=True); print(name, len(fs), 'frames', s.size)
base = Image.open(f'{clips}/base.png').convert('RGBA'); pad(base).save(f'{clips}/base256.png')
charge = [bottom_align(f) for f in frames(f'{clips}/charge.png')[1:]]
strip(charge, 'ult-charge'); charge[-1].save(f'{clips}/charge_last.png')
if os.path.exists(f'{clips}/roar.png'):
    raw = frames(f'{clips}/roar.png')
    pad(raw[-1]).save(f'{clips}/roar_last256.png')
    roar = [bottom_align(taper_tips(pad(f), 256 - f.height)) for f in raw[1:]]
    strip(roar, 'ult-roar')
if os.path.exists(f'{clips}/pound.png'):
    pound = [bottom_align(f) for f in frames(f'{clips}/pound.png')]
    strip(pound, 'ult-pound')
if os.path.exists(f'{clips}/settle.png'):
    settle = [bottom_align(f) for f in frames(f'{clips}/settle.png')[1:]]
    strip(settle, 'ult-settle')
