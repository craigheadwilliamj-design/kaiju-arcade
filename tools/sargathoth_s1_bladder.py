#!/usr/bin/env python3
"""Assemble Sargathoth's bladder-throw strip from a PixelLab clip (tools/pixellab_animate.py, PixMiniMax). A taut gas bladder swells on the crown
(frames 1-3), then a kelp tentacle flicks it forward and up (frame 4 is the impact frame: the bladder leaves on it), and the tentacle sinks back.
The bladder is flung out of the frame in the clip, so from the impact frame on the yellow bladder is erased and the game draws the lobbed one
(`mouth` on the anim is where it leaves: its centre on the impact frame).

Clip (first.png is the halved base at x=24, 256x192, the SG1_LEFT layout: git show e115616^:public/assets/sargathoth-s1-left.png):
  python3 tools/pixellab_animate.py first.png bladder.png "a large round gas bladder swells up on top of the mound until taut, then a kelp tentacle flicks it forward and up and it is flung away to the right, off the mound, then the tentacle sinks back into the mound; the mound itself stays still" --frames 8 --subject "a giant mound of seaweed and kelp grown through maritime debris, with glowing green eyes" --pose "a low heap of kelp facing right" --last first.png

Usage: python3 -I tools/sargathoth_s1_bladder.py bladder.png out-dir     Writes out-dir/sargathoth-s1-bladder-throw.png (8 frames).
"""
import sys, numpy as np
from PIL import Image
from PIL import ImageFilter
clip_p, out = sys.argv[1:3]; FW, FH, IMPACT = 256, 192, 4
clip = Image.open(clip_p).convert('RGBA'); assert clip.size == (FW * 8, FH)
strip = Image.new('RGBA', (FW * 8, FH))
floor = int(np.nonzero(np.array(clip.crop((0, 0, FW, FH)))[..., 3].any(axis=1))[0].max())   # the mound's lowest row
for i in range(8):
    f = np.array(clip.crop((i * FW, 0, (i + 1) * FW, FH)))
    if i >= IMPACT:
        r, g, b, a = [f[..., k].astype(int) for k in range(4)]
        m = (a > 0) & (r > 140) & (g > 130) & (b < 90) & (abs(r - g) < 50)   # bladder yellow (the kelp is darker, greener)
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0   # take the dark outline with it
        m[135:] = False   # never into the mound itself (its top is about row 140)
        f[m, 3] = 0
        # whatever is left floating clear of the mound (outline scraps, the bladder's shine) goes too
        a = f[..., 3] > 0; lab = np.zeros(a.shape, int); n = 0
        for y, x in zip(*np.nonzero(a)):
            if lab[y, x]: continue
            n += 1; st = [(y, x)]; lab[y, x] = n
            while st:
                cy, cx = st.pop()
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < FH and 0 <= nx < FW and a[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; st.append((ny, nx))
        for k in range(1, n + 1):
            if not (lab == k)[floor - 4:].any(): f[lab == k, 3] = 0
    strip.paste(Image.fromarray(f), (i * FW, 0)); a = f[..., 3]
    assert not a[:, 0].any() and not a[:, -1].any() and not a[0].any(), f'frame {i} touches the cell edge'
strip.save(f'{out}/sargathoth-s1-bladder-throw.png', optimize=True); print('bladder-throw', strip.size)
