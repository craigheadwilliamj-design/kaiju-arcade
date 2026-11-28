#!/usr/bin/env python3
"""Assemble Sargathoth's Kelp Line strips from three PixelLab clips (tools/pixellab_animate.py, PixMiniMax), same pattern as the grab and throw strips.
A thick kelp rope rears off the front of the mound and lashes out low along the street (line-start), hangs taut and quivering while L is held or the
target is latched (line-hold, loop), then yanks back into the mound (line-reel). The strand's far end is drawn in game (drawLine), so the strips
may run to the cell's right edge; only the base (x=24) and the top are kept clear.

Clips (256x192 frames, SG1_LEFT layout; first.png = the halved base at x=24: git show e115616^:public/assets/sargathoth-s1-left.png). SUBJ below = the
subject text used for the grab and throw:
  SUBJ="a giant mound of seaweed and kelp grown through maritime debris, with glowing green eyes"
  python3 tools/pixellab_animate.py first.png start.png "a very long thick kelp rope rears up from the front of the mound and lashes straight out forward along the ground, uncoiling to a full horizontal extension with a few trailing fronds and old net at its tip; the mound itself stays still" --frames 8 --subject "$SUBJ" --pose "a low heap of kelp facing right"
  (ext.png = frame 6 of start.png, the rope fully out.)
  python3 tools/pixellab_animate.py ext.png hold.png "the long thick kelp rope stretched taut along the ground in front of the mound quivers and sways slightly, fronds fluttering at its tip; the mound itself stays still" --frames 4 --subject "$SUBJ" --pose "a low heap of kelp with a long kelp rope stretched out along the ground in front" --last ext.png
  python3 tools/pixellab_animate.py ext.png reel.png "the long kelp rope stretched out along the ground in front of the mound yanks back hard, whipping in and coiling back into the mound until only the heap remains; the mound itself stays still" --frames 8 --subject "$SUBJ" --pose "a low heap of kelp with a long kelp rope stretched out along the ground in front" --last first.png
Seeds are the defaults (0), so the clips regenerate the same way.

Usage: python3 -I tools/sargathoth_s1_line.py start.png hold.png reel.png out-dir
Writes out-dir/sargathoth-s1-line-start.png (6 frames: clip 1-6), -line-hold.png (4: clip 0-3) and -line-reel.png (8: clip 1-8).
"""
import sys, numpy as np
from PIL import Image
start_p, hold_p, reel_p, out = sys.argv[1:5]; FW, FH = 256, 192
def cut(path, idx, name):
    im = Image.open(path).convert('RGBA'); assert im.size[1] == FH and im.size[0] % FW == 0
    strip = Image.new('RGBA', (FW * len(idx), FH))
    for n, i in enumerate(idx):
        f = im.crop((i * FW, 0, (i + 1) * FW, FH)); strip.paste(f, (n * FW, 0)); a = np.asarray(f)[..., 3]
        assert not a[:, 0].any() and not a[0].any(), f'{name} frame {n} touches the left or top edge'
    strip.save(f'{out}/sargathoth-s1-{name}.png', optimize=True); print(name, strip.size)
cut(start_p, range(1, 7), 'line-start'); cut(hold_p, range(0, 4), 'line-hold'); cut(reel_p, range(1, 9), 'line-reel')
