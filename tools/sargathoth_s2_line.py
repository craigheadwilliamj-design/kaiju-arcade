#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Kelp Line strips (line-start 6 frames, line-hold 4, line-reel 8; 256x192, the SG2_LEFT layout) from three
PixelLab clips, snap them onto the base's palette, clean them and print where the rope leaves the claw. The art is PixelLab's
(tools/pixellab_animate.py, PixMiniMax); only the frame picking, palette snap, cleanup and measuring are done here. Mirrors
tools/sargathoth_s1_line.py, but Stage 2 throws the rope with his near claw where Stage 1 grew it out of the mound:
  line-start: the near arm swings back and flings a thick kelp rope out of the claw, uncoiling low along the street to the right edge.
  line-hold:  the arm strains, holding the taut rope, which quivers (loop).
  line-reel:  he yanks it back hand over claw, the rope whipping in and coiling up into the claw, and settles on the base pose.
The strand's far end is drawn in game (drawLine in src/game.ts), so the strips may run to the cell's right edge; only the left edge, the
top and the base (row 191) are kept clear. drawLine starts the Stage 2 strand at the claw (SARG.lineClaw, printed below) and slopes it down
along the drawn rope to the street, so the art's rope and the game's strand meet at the frame edge.

Inputs, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
start (from tools/sargathoth-s2-left.png):
  python3 tools/pixellab_animate.py tools/sargathoth-s2-left.png start.png "the near clawed arm on the right swings back then flings a very long thick kelp rope out of its claw, the rope lashing straight out forward low along the ground to the right edge, uncoiling to full horizontal extension, the arm ending stretched forward low holding the rope; the base stays planted; no motion streaks" --frames 8 --subject "$SUBJ" --pose "facing right, slumped forward, standing on its heaped base"
  (9 frames: input + 8.) Its last frame, the rope fully out, is ext.png:
  python3 -I -c "from PIL import Image; Image.open('start.png').crop((2048,0,2304,192)).save('ext.png')"
hold and reel (from ext.png), POSE="facing right, slumped forward, the near clawed arm stretched forward low holding a long thick kelp rope that runs along the ground to the right":
  python3 tools/pixellab_animate.py ext.png hold.png "the long thick kelp rope held taut in the near claw quivers and trembles slightly, the arm straining to hold it; the body and base stay still" --frames 4 --subject "$SUBJ" --pose "$POSE" --last ext.png
  python3 tools/pixellab_animate.py ext.png reel.png "the giant yanks the long kelp rope back hard hand over claw, the near arm hauling it in and the rope whipping back and coiling up into the claw until it is gone and the arm returns to the starting pose; the base stays planted" --frames 8 --subject "$SUBJ" --pose "$POSE" --last tools/sargathoth-s2-left.png
  hold comes back with 5 frames (input + 4, the last back on ext) and reel with 9 (input + 8, the last on the base pose).
Seeds are the defaults (0), so the clips regenerate the same way.

Usage: python3 -I tools/sargathoth_s2_line.py start.png hold.png reel.png tools/sargathoth-s2-left.png out-dir
Raw clips; the palette snap is done here. Writes out-dir/sargathoth-s2-line-start.png (clip frames 2-7: frame 1 barely moves off the
input), -line-hold.png (0-3, a closed loop: frame 4 is frame 0 again) and -line-reel.png (1-8). PixelLab kept the base's size and
placement, so the strips use SG2_LEFT.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
start_p, hold_p, reel_p, base_p, out = sys.argv[1:6]; FW, FH = 256, 192
base = np.asarray(Image.open(base_p).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
bcols = np.nonzero(base[..., 3].any(0))[0]
assert (bcols.min(), bcols.max()) == (8, 150), 'expected the SG2_LEFT base (sprite x 8..150)'
ANCHOR, K = 8 + 128 * 143 / 256, 120 / 143   # SG2_LEFT origin column; frame px -> world units at stage scale 1 (form width / sprite width)

def snap(f):
    f = f.astype(int); m = f[..., 3] >= 128; o = np.zeros((FH, FW, 4), np.uint8); px = f[m][:, :3]
    o[m, :3] = pal[((px[:, None, :] - pal[None]) ** 2).sum(2).argmin(1)]; o[m, 3] = 255; return o

def clean(f):
    # The body, arm and rope are one shape; PixelLab leaves a few detached flecks (eye glints off the head on the reel). The coiling
    # rope's frayed tip can come apart from it for a frame, so keep anything of 20px or more.
    lab, k = nd.label(f[..., 3] > 0, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(f[..., 3] > 0, lab, range(1, k + 1)); f[np.isin(lab, [j + 1 for j in range(k) if sz[j] < 20])] = 0
    return f

def cut(path, count, idx, name):
    clip = np.asarray(Image.open(path).convert('RGBA')); assert clip.shape[:2] == (FH, FW * count), (path, clip.shape)
    frames = [clean(snap(clip[:, i * FW:(i + 1) * FW])) for i in idx]
    for n, f in enumerate(frames):
        a = f[..., 3] > 0
        assert not a[:, 0].any() and not a[0].any(), f'{name} frame {n} touches the left or top edge'
        assert np.nonzero(a.any(1))[0].max() == FH - 1, f'{name} frame {n}: base lifted off row {FH - 1}'
    Image.fromarray(np.concatenate(frames, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    print(name, len(frames), 'frames; rightmost px', [int(np.nonzero(f[..., 3].any(0))[0].max()) for f in frames]); return frames

cut(start_p, 9, range(2, 8), 'line-start'); hold = cut(hold_p, 5, range(0, 4), 'line-hold'); cut(reel_p, 9, range(1, 9), 'line-reel')

# Where the rope leaves the claw on the hold loop: walking in from the right edge, the rope is a thin diagonal band (under ~12 rows per
# column); the first column that gets thick is the claw. And where the rope crosses the frame's right edge.
for n, f in enumerate(hold):
    a = f[..., 3] > 0; edge = np.nonzero(a[:, -1])[0]; x = FW - 1
    while x > 0 and a[:, x].sum() < 14: x -= 1
    rope = np.nonzero(a[:, x + 3])[0]
    print(f'line-hold frame {n}: claw at frame ({x}, {int(rope.mean())}), rope leaves the frame at rows {edge.min()}-{edge.max()}')
f = hold[0][..., 3] > 0; x = FW - 1
while f[:, x].sum() < 14: x -= 1
y = int(np.nonzero(f[:, x + 3])[0].mean())
print(f'SARG.lineClaw (world units at stage scale 1, ahead of his centre / above his feet row): '
      f'[{round((x - ANCHOR) * K)}, {round((FH - 1 - y) * K)}]; edge {round((FW - 1 - ANCHOR) * K)} ahead')
