#!/usr/bin/env python3
"""Assemble Atomotitan Stage 1's Atom Rave strips from PixelLab output (AT1_LEFT space: the base sprite at x=20).

Every frame is PixelLab art (tools/pixellab_animate.py, subject "a green dinosaur kaiju with a short thick tail and
rust-orange dorsal plates"); this only picks frames and joins them:
  ult-charge  left.png -> hunch key (crouch-down's last frame shifted 25px left), "hunches down low and braces, trembling
              as power builds up inside him", 8 frames, seed 2; all 9. The eye (washed out on frames 1-5) restored with
              tools/fix_eye.py from frames 0 and 6.
  ult-roar    hunch key -> head-up toss key, "rears up from a crouch and roars at the sky", 4 frames, seed 2; frames 1-4.
  ult-pound   toss key -> toss key, "trembles and shakes while roaring at the sky, overflowing with power", 4, seed 2; frames 0-3.
  ult-settle  the throw's toss -> base strip (td-s1), all 5.

Usage: python3 tools/atomotitan_s1_ult.py charge.png roar.png pound.png settle.png
"""
import sys
from PIL import Image
OUT = 'public/assets/atomotitan-s1-ult-%s.png'
def pick(src, idx, name):
    a = Image.open(src).convert('RGBA'); s = Image.new('RGBA', (256 * len(idx), 192))
    for n, i in enumerate(idx): s.paste(a.crop((i * 256, 0, i * 256 + 256, 192)), (n * 256, 0))
    s.save(OUT % name)
c, r, p, d = sys.argv[1:5]
pick(c, range(9), 'charge'); pick(r, [1, 2, 3, 4], 'roar'); pick(p, range(4), 'pound'); pick(d, range(5), 'settle')
