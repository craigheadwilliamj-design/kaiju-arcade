#!/usr/bin/env python3
"""Assemble Sargathoth's Anchor Drop strips (dive, slam-land) from two PixelLab clips (tools/pixellab_animate.py, PixMiniMax).
Both use first.png = the halved base at x=24, 256x192, the SG1_LEFT layout (git show e115616^:public/assets/sargathoth-s1-left.png).

Clip 1 (dive): the mound lifts off the street while kelp tentacles swing a rusty ship anchor on its chain down under it.
  python3 tools/pixellab_animate.py first.png dive.png "the whole kelp mound lifts off the ground into the air while thick kelp tentacles swing a huge rusty iron ship anchor on a heavy chain down under the mound, the mound tips over and hangs above the anchor with the anchor pointing at the ground" --frames 4 --subject "a giant mound of seaweed and kelp grown through maritime debris, with glowing green eyes" --pose "a low heap of kelp facing right"
  -> dive strip = clip frames 1-4 (frame 0 is the grounded base), each bottom-aligned to the floor row (191), held on the last.
Clip 2 (slam-land): starts from the LAST dive frame (bottom-aligned, saved as dive_last.png by this script's --last-frame output) and ends on the base.
  python3 tools/pixellab_animate.py dive_last.png land.png "the mound drops onto the rusty iron anchor and slams down hard with a wet slap, the chain goes slack and clanks, the mound squashes flat and splays out, then the anchor sinks into the kelp and the mound settles back into a low heap" --frames 8 --subject "a giant mound of seaweed and kelp grown through maritime debris, with glowing green eyes" --pose "a kelp mound hanging in the air above a rusty iron anchor on a chain" --last first.png
  -> slam-land strip = clip frames 1-8 (frame 0 repeats the dive's last frame; the landing starts at impact).

Usage: python3 -I tools/sargathoth_s1_dive.py dive.png land.png out-dir
  Writes out-dir/sargathoth-s1-dive.png (4 frames), out-dir/sargathoth-s1-slam-land.png (8 frames) and out-dir/dive_last.png (input for clip 2;
  run once with just dive.png and a dummy land.png path of '-' to get it).
"""
import sys, numpy as np
from PIL import Image
dive_p, land_p, out = sys.argv[1:4]; FW, FH = 256, 192
def frame(clip, i): return clip.crop((i * FW, 0, (i + 1) * FW, FH))
def bottom_align(f):
    ys = np.nonzero(np.array(f)[..., 3].any(axis=1))[0]; n = Image.new('RGBA', (FW, FH)); n.paste(f, (0, FH - 1 - int(ys.max())), f); return n
def check(strip, count, name):
    for i in range(count):
        a = np.array(frame(strip, i))[..., 3]
        assert a.any() and not a[:, 0].any() and not a[:, -1].any() and not a[0].any(), f'{name} frame {i} empty or touches the cell edge'
dive = Image.open(dive_p).convert('RGBA'); assert dive.size == (FW * 5, FH)
ds = Image.new('RGBA', (FW * 4, FH))
for k in range(4): ds.paste(bottom_align(frame(dive, k + 1)), (k * FW, 0))
check(ds, 4, 'dive'); ds.save(f'{out}/sargathoth-s1-dive.png', optimize=True); frame(ds, 3).save(f'{out}/dive_last.png'); print('dive', ds.size)
if land_p != '-':
    land = Image.open(land_p).convert('RGBA'); assert land.size == (FW * 9, FH)
    ls = Image.new('RGBA', (FW * 8, FH))
    for k in range(8): ls.paste(frame(land, k + 1), (k * FW, 0))
    check(ls, 8, 'slam-land'); ls.save(f'{out}/sargathoth-s1-slam-land.png', optimize=True); print('slam-land', ls.size)
