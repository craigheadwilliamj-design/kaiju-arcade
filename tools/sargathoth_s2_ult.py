#!/usr/bin/env python3
"""Assemble Sargathoth Stage 2's Verdant Eruption strips (ult-charge 12 frames, ult-roar 8, ult-pound 4, ult-settle 8; 256x192, the
SG2_NATIVE layout) from four chained PixelLab clips, snap them onto the base's palette (plus four water colours for the seawater), clean
them and check they stay planted. The art is PixelLab's (tools/pixellab_animate.py, PixMiniMax); only the frame picking, palette snap,
cleanup and checks are done here. Mirrors tools/sargathoth_s1_ult.py. The Ultimate goes both ways, and the native base is already centred
(sprite centre x 127.5), so the clips start from public/assets/sargathoth-s2.png as is:
  charge: he hunkers into his base, arms spread wide and claws dug into the street, eyes flaring, seawater bursting up round him.
  roar:   he rears up, maw open, arms flung up and wide; the street erupts in a fan of seawater, widest on frame 4 (the impact).
  pound:  the held roar pose sways in the current (a loop starting on the roar's last frame).
  settle: he slumps back onto the base as the water rushes in, ending on the base pose.

Inputs, with
  SUBJ="a hulking kelp and seaweed giant grown through maritime debris (fishing net, buoys, rusty orange chain, broken planks) on a heaped seaweed base with no legs, long clawed frond arms, a head of frond hair with glowing green eyes"
Clip 1, charge (from the base):
  python3 tools/pixellab_animate.py public/assets/sargathoth-s2.png charge.png "the kelp giant hunkers down low into its heaped base, spreading both clawed frond arms wide out to the sides and digging its claws into the street, its body tensing and shuddering with building pressure, the glowing green eyes flare brighter, seawater bursts and bubbles up around its base; the base stays planted; no motion streaks" --frames 12 --seed 0 --subject "$SUBJ" --pose "facing right, slumped forward, standing on its heaped base"
  (13 frames: input + 12. Seeds 1 and 2 hunkered into a heap with the arms tucked in; seed 0 keeps the claws spread and dug in.)
Clip 2, roar (charge_last.png = charge clip frame 12, bottom-aligned; this script writes it):
  python3 tools/pixellab_animate.py charge_last.png roar.png "the kelp giant rears up tall out of its heaped base, throwing its head back with its gaping maw wide open in a roar, flinging both long clawed frond arms up and wide to both sides, the green eyes blaze, the street erupts with seawater and kelp spraying up around its base, then it holds tall with arms flung wide and maw open; the base stays planted" --frames 8 --seed 0 --subject "$SUBJ" --pose "facing right, hunkered low on its heaped base, arms spread wide with claws dug into the street, seawater bursting around it"
  (9 frames. Seed 2's eruption peaked on clip frame 2 and had faded by the impact; seed 0's fan is widest on clip frame 5 = strip frame 4.)
  The raised claws top out at row 5, inside the 192 frame, so unlike Stage 1 no padding or tip tapering is needed.
Clip 3, pound (roar_last.png = roar clip frame 8; this script writes it), POSE="facing right, reared up tall on its heaped base, maw open, both clawed frond arms flung up and wide to both sides":
  python3 tools/pixellab_animate.py roar_last.png pound.png "holds tall with arms flung wide and sways in place like kelp in a strong current, the frond arms and hair ripple and wave gently side to side, the glowing eyes pulse, seawater drips; it stays the same size and in place; no motion streaks" --frames 4 --seed 0 --subject "$SUBJ" --pose "$POSE" --last roar_last.png
  The tool drops the closing duplicate, so the loop is all 4 frames, frame 0 being the roar's last pose. (Seed 1 sprayed white specks.)
Clip 4, settle (from roar_last.png, ending on the base):
  python3 tools/pixellab_animate.py roar_last.png settle.png "slowly and gradually slumps back down over the whole animation: the raised clawed arms sag and lower bit by bit, the tall body sinks and hunches forward onto its heaped base, the maw closes, small seawater splashes wash in low along the ground at its base, ending slumped forward with arms hanging down; the base stays planted; stays inside the frame" --frames 8 --seed 1 --subject "$SUBJ" --pose "$POSE" --last public/assets/sargathoth-s2.png
  (9 frames; the strip is clip frames 1-8, the last being the base pose. On frame 2 the spread claws graze both frame edges by one
  column; the script trims it and closes the tips with outline.) A first prompt ("slumps back down ... seawater rushes back in toward
  it from both sides") snapped from the roar to the base in a single frame on all three seeds and threw water walls off the frame edges;
  "slowly and gradually ... over the whole animation" fixed that. The same prompt without --last ended slumped but symmetric (IoU 0.74
  with the base), so --last stays. Seed 1 over 0 and 2: the water washes in clearest.

Usage: python3 -I tools/sargathoth_s2_ult.py clips-dir out-dir
  Reads clips-dir/{charge,roar,pound,settle}.png (raw clips; a missing later clip is skipped) and writes
  out-dir/sargathoth-s2-ult-{charge,roar,pound,settle}.png, plus clips-dir/{charge_last,roar_last}.png, the inputs for the next clips.
  PixelLab kept the base's size and placement, so the strips use SG2_NATIVE.
"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
clips, out = sys.argv[1:3]; FW, FH = 256, 192
HERE = os.path.dirname(os.path.abspath(__file__))
base = np.asarray(Image.open(os.path.join(HERE, '..', 'public', 'assets', 'sargathoth-s2.png')).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
assert tuple(np.nonzero(base[..., 3].any(0))[0][[0, -1]]) == (56, 198), 'expected the SG2_NATIVE base (sprite x 56..198)'
# Seawater: bright bluish pixels (no base colour qualifies). They snap to four water colours, as in tools/sargathoth_s2_heavy.py.
WATER = np.array([(216, 254, 252), (168, 232, 244), (24, 157, 251), (16, 103, 152)])
is_water = lambda q: (q[..., 2] > q[..., 0] + 15) & (q[..., 2] > 150)
assert not is_water(pal).any()

def near(p, P):
    return P[np.concatenate([((p[i:i + 40000, None, :] - P[None]) ** 2).sum(2).argmin(1) for i in range(0, len(p), 40000)])] if len(p) else p

def snap(f):
    f = np.asarray(f).astype(int); m = f[..., 3] >= 128; o = np.zeros((FH, FW, 4), np.uint8); px = f[m][:, :3]; w = is_water(px)
    rgb = np.empty_like(px); rgb[~w] = near(px[~w], pal); rgb[w] = near(px[w], WATER)
    o[m, :3] = rgb; o[m, 3] = 255; return o

def clean(f):
    """Keep the body (largest shape), every shape with water in it, and kelp scraps of 12px or more; drop PixelLab's specks."""
    a = f[..., 3] > 0; lab, k = nd.label(a, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(a, lab, range(1, k + 1)); wat = is_water(f[..., :3].astype(int)) & a
        keep = [j for j in range(1, k + 1) if sz[j - 1] == sz.max() or sz[j - 1] >= 12 or (wat[lab == j].any() and sz[j - 1] >= 3)]
        f[~np.isin(lab, keep)] = 0
    return f

def bottom_align(f):
    ys = np.nonzero(f[..., 3].any(1))[0]; d = FH - 1 - int(ys.max())
    return np.roll(f, d, 0) if d else f

def frames(path):
    im = np.asarray(Image.open(path).convert('RGBA')); assert im.shape[0] == FH, (path, im.shape)
    return [im[:, i * FW:(i + 1) * FW] for i in range(im.shape[1] // FW)]

def trim_edges(f, name, i):
    """A claw tip that grazes the left or right frame edge loses that column; the column inside it becomes outline, so the tip stays closed."""
    for c, d in ((0, 1), (FW - 1, FW - 2)):
        hit = f[:, c, 3] > 0
        if hit.any():
            print(f'{name} frame {i}: trimmed {int(hit.sum())} px off column {c}'); f[:, c] = 0
            inner = hit & (f[:, d, 3] > 0); f[inner, d] = (*pal[pal.sum(1).argmin()], 255)
    return f

def prep(f, name='', i=0): return bottom_align(trim_edges(clean(snap(f)), name, i))

def strip(fs, name):
    for i, f in enumerate(fs):
        a = f[..., 3] > 0
        assert a.any() and not a[0].any() and not a[:, 0].any() and not a[:, -1].any(), f'{name} frame {i}: empty or touches a frame edge'
        # Planted: the body's footprint on the street (bottom 6 rows, water excluded) stays centred on the base's (x 127.5).
        body = a[-6:] & ~is_water(f[-6:, :, :3].astype(int)); xs = np.nonzero(body.any(0))[0]
        assert abs((xs.min() + xs.max()) / 2 - 127.5) <= 10, f'{name} frame {i}: the mound slid off its spot ({xs.min()}..{xs.max()})'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s2-{name}.png', optimize=True)
    top = [int(np.nonzero(f[..., 3].any(1))[0].min()) for f in fs]; wat = [int((is_water(f[..., :3].astype(int)) & (f[..., 3] > 0)).sum()) for f in fs]
    print(f'{name}: {len(fs)} frames, top row {top}, water px {wat}')
    return wat

charge = [prep(f) for f in frames(f'{clips}/charge.png')[1:]]
assert len(charge) == 12; strip(charge, 'ult-charge')
Image.fromarray(bottom_align(frames(f'{clips}/charge.png')[-1].copy())).save(f'{clips}/charge_last.png')  # raw, as the roar clip was made from
if os.path.exists(f'{clips}/roar.png'):
    raw = frames(f'{clips}/roar.png'); assert len(raw) == 9
    Image.fromarray(raw[-1]).save(f'{clips}/roar_last.png')
    roar = [prep(f) for f in raw[1:]]; wat = strip(roar, 'ult-roar')
    assert wat[4] >= 0.8 * max(wat), 'the street should be erupting on the impact frame (4)'
if os.path.exists(f'{clips}/pound.png'):
    pound = [prep(f) for f in frames(f'{clips}/pound.png')]; assert len(pound) == 4
    strip(pound, 'ult-pound')
if os.path.exists(f'{clips}/settle.png'):
    settle = [prep(f, 'ult-settle', i) for i, f in enumerate(frames(f'{clips}/settle.png')[1:])]
    assert len(settle) == 8; strip(settle, 'ult-settle')
    a, b = settle[-1][..., 3] > 0, base[..., 3] > 0; iou = (a & b).sum() / (a | b).sum(); print(f'settle last frame vs base: IoU {iou:.2f}')
    assert iou > 0.85, 'the settle should land on the base pose (the idle starts there)'
