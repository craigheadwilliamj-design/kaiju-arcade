#!/usr/bin/env python3
"""Assemble Sargathoth Stage 3's Verdant Eruption strips (ult-charge 12 frames, ult-roar 8, ult-pound 4, ult-settle 8; 256x192, the
SG3_NATIVE layout) from four chained PixelLab clips, snap them onto the base's palette (plus four water colours for the seawater), clean
them and check they stay planted. The art is PixelLab's (tools/pixellab_animate.py, PixMiniMax); only the frame picking, palette snap,
cleanup and checks are done here. Mirrors tools/sargathoth_s2_ult.py. The Ultimate goes both ways, and the native base is already centred
(sprite centre x 127.5), so the clips start from public/assets/sargathoth-s3.png as is:
  charge: the heap squats low and spreads wide on splayed legs, hooks dug into the street, quivering, eyes flaring, seawater bursting up.
  roar:   it gathers, then surges up into a tall slime globe on its legs, lamprey maw roaring, hooks flung up and wide; the street bursts
          in a fan of seawater, biggest on frame 4 (the impact). 256x256 from here on: the risen globe needs the headroom.
  pound:  the held roar pose sways in the current, eyes pulsing (a loop starting on the roar's last frame).
  settle: it melts back down into the heap as small splashes wash in at its feet, ending on the base pose.

Inputs, with
  SUBJ="a colossal pile of living slime and kelp with a wrecked ship stuck in it, pink crystals, net and buoys, a round toothed lamprey mouth and green eyes, four kelp legs and two floppy hooked kelp arms; it is gooey and stretchy"
Clip 1, charge (from the base), POSE="facing right, a heap of slime on four kelp legs with two hooked arms raised":
  python3 tools/pixellab_animate.py public/assets/sargathoth-s3.png charge.png "the slime heap squats down low and spreads out wide, its four kelp legs splaying and both hooked arms reaching out to the sides and digging their hooks into the street, its whole gooey body quivering and bulging with building pressure, the green eyes flare brighter, seawater bursts and bubbles up around its feet; stays in place; no motion streaks" --frames 12 --seed 0 --subject "$SUBJ" --pose "$POSE"
  (13 frames: input + 12; the strip is frames 1-12. Seed 2 stood up tall instead of squatting. Seed 0 draws thin motion arcs round
  him on the first frames; clean() drops them.)
Clip 2, roar (charge_last.png = charge clip frame 12, bottom-aligned and padded to 256x256; this script writes it):
  python3 tools/pixellab_animate.py charge_last.png roar.png "the slime heap slowly gathers and swells, then surges up tall like a rising wave of slime and kelp, its round toothed lamprey mouth gaping wide open in a roar, flinging both hooked kelp arms up and wide to both sides, the green eyes blaze; only once it is fully risen does the street erupt with a huge burst of seawater spraying up around its feet, which then falls away while it holds tall with arms flung wide and mouth open; legs stay planted; stays inside the frame" --frames 12 --seed 2 --subject "$SUBJ" --pose "facing right, squatting low and spread wide on four splayed kelp legs, hooked arms dug into the street, seawater bursting around it"
  (13 frames; the strip is clip frames ROAR, putting the burst's peak on strip frame 4. On a 192-tall canvas every seed rose into the
  top row and burst on strip frame 2; the 256 canvas and "only once it is fully risen" fixed both. Seed 2 is the one that stays clear
  of every frame edge.)
Clip 3, pound (roar_last.png = roar clip frame 12; this script writes it), RP="facing right, risen tall on four kelp legs, round toothed mouth gaping open, both hooked arms flung up and wide to both sides":
  python3 tools/pixellab_animate.py roar_last.png pound.png "holds tall with hooked arms flung wide and sways in place like kelp in a strong current, the gooey body wobbles and the kelp arms ripple and wave gently side to side, the glowing eyes pulse, slime drips; it stays the same size and in place; no motion streaks" --frames 4 --seed 0 --subject "$SUBJ" --pose "$RP" --last roar_last.png
  (The closing duplicate is dropped, so the loop is all 4 frames, frame 0 being the roar's last pose.)
Clip 4, settle (from roar_last.png, ending on base256.png = public/assets/sargathoth-s3.png padded 64px on top):
  python3 tools/pixellab_animate.py roar_last.png settle.png "slowly and gradually slumps back down over the whole animation like melting slime: the raised hooked arms sag and lower bit by bit, the tall gooey body sinks and spreads back down into the heap of slime on four kelp legs, the mouth closes, small seawater splashes wash in low along the ground at its feet, ending as the heap of slime on four kelp legs with both hooked arms raised in an arch; stays in place; stays inside the frame" --frames 8 --seed 0 --subject "$SUBJ" --pose "$RP" --last base256.png
  (9 frames; the strip is clip frames 1-8, the last being the base pose.)
Usage: python3 -I tools/sargathoth_s3_ult.py clips-dir out-dir
  Reads clips-dir/{charge,roar,pound,settle}.png (raw clips; a missing later clip is skipped) and writes
  out-dir/sargathoth-s3-ult-{charge,roar,pound,settle}.png, plus clips-dir/{charge_last,roar_last}.png, the inputs for the next clips.
  The charge is 256x192 and the rest 256x256; the game draws every strip bottom-aligned, so all four use SG3_NATIVE.
"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
clips, out = sys.argv[1:3]; FW, FH = 256, 192
HERE = os.path.dirname(os.path.abspath(__file__))
base = np.asarray(Image.open(os.path.join(HERE, '..', 'public', 'assets', 'sargathoth-s3.png')).convert('RGBA'))
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0).astype(int)
assert tuple(np.nonzero(base[..., 3].any(0))[0][[0, -1]]) == (36, 219), 'expected the SG3_NATIVE base (sprite x 36..219)'
# Seawater: bright bluish pixels (no base colour qualifies). They snap to four water colours, as in tools/sargathoth_s2_heavy.py.
WATER = np.array([(216, 254, 252), (168, 232, 244), (24, 157, 251), (16, 103, 152)])
is_water = lambda q: (q[..., 2] > q[..., 0] + 15) & (q[..., 2] > 150)
assert not is_water(pal).any()

def near(p, P):
    return P[np.concatenate([((p[i:i + 40000, None, :] - P[None]) ** 2).sum(2).argmin(1) for i in range(0, len(p), 40000)])] if len(p) else p

def snap(f):
    f = np.asarray(f).astype(int); m = f[..., 3] >= 128; o = np.zeros(f.shape[:2] + (4,), np.uint8); px = f[m][:, :3]; w = is_water(px)
    rgb = np.empty_like(px); rgb[~w] = near(px[~w], pal); rgb[w] = near(px[w], WATER)
    o[m, :3] = rgb; o[m, 3] = 255; return o

def clean(f):
    """Keep the body (largest shape), every shape with water in it, and solid kelp scraps of 12px or more; drop PixelLab's specks and the
    thin motion arcs it draws round him on the charge."""
    a = f[..., 3] > 0; lab, k = nd.label(a, np.ones((3, 3)))
    if k > 1:
        sz = nd.sum(a, lab, range(1, k + 1)); wat = is_water(f[..., :3].astype(int)) & a; solid = nd.binary_opening(a, np.ones((3, 3)))
        # A shape of 10px+ must be mostly solid core (60%+ survives the opening); the arcs are 2-3px lines that keep under half. The
        # arcs are partly white, which reads as water, so this goes for water too; droplets are under 10px.
        blobby = lambda j: solid[lab == j].sum() >= .6 * sz[j - 1]
        keep = [j for j in range(1, k + 1) if sz[j - 1] == sz.max()
                or (wat[lab == j].any() and sz[j - 1] >= 3 and (sz[j - 1] < 10 or blobby(j)))
                or (sz[j - 1] >= 12 and not wat[lab == j].any() and blobby(j))]
        f[~np.isin(lab, keep)] = 0
    return f

def bottom_align(f):
    ys = np.nonzero(f[..., 3].any(1))[0]; d = f.shape[0] - 1 - int(ys.max())
    return np.roll(f, d, 0) if d else f

def frames(path):
    im = np.asarray(Image.open(path).convert('RGBA')); assert im.shape[0] in (FH, FW), (path, im.shape)  # 256 tall from the roar on
    return [im[:, i * FW:(i + 1) * FW] for i in range(im.shape[1] // FW)]

def trim_edges(f, name, i):
    """(Water cut by the edge stays open.) A claw tip that grazes the left or right frame edge loses that column; the column inside it becomes outline, so the tip stays closed."""
    for c, d in ((0, 1), (FW - 1, FW - 2)):
        hit = f[:, c, 3] > 0
        if hit.any():
            print(f'{name} frame {i}: trimmed {int(hit.sum())} px off column {c}'); f[:, c] = 0
            inner = hit & (f[:, d, 3] > 0) & ~is_water(f[:, d, :3].astype(int)); f[inner, d] = (*pal[pal.sum(1).argmin()], 255)
    return f

def prep(f, name='', i=0): return bottom_align(trim_edges(clean(snap(f)), name, i))

def strip(fs, name):
    for i, f in enumerate(fs):
        a = f[..., 3] > 0
        assert a.any() and not a[0].any() and not a[:, 0].any() and not a[:, -1].any(), f'{name} frame {i}: empty or touches a frame edge'
        # Planted: the body's footprint on the street (bottom 6 rows, water excluded) stays centred on the base's (x 127.5).
        body = a[-6:] & ~is_water(f[-6:, :, :3].astype(int)); xs = np.nonzero(body.any(0))[0]
        if (a[-6:] & ~body).sum() > body.sum(): continue  # the burst hides his feet: what's left of them doesn't say where he stands
        assert abs((xs.min() + xs.max()) / 2 - 127.5) <= 10, f'{name} frame {i}: the mound slid off its spot ({xs.min()}..{xs.max()})'
    Image.fromarray(np.concatenate(fs, 1)).save(f'{out}/sargathoth-s3-{name}.png', optimize=True)
    top = [int(np.nonzero(f[..., 3].any(1))[0].min()) for f in fs]; wat = [int((is_water(f[..., :3].astype(int)) & (f[..., 3] > 0)).sum()) for f in fs]
    print(f'{name}: {len(fs)} frames, top row {top}, water px {wat}')
    return wat

ROAR = [2, 4, 5, 6, 7, 9, 11, 12]  # 8 of the roar clip's 12 frames: the burst (clip frame 7) on strip frame 4, the impact
charge = [prep(f, 'ult-charge', i) for i, f in enumerate(frames(f'{clips}/charge.png')[1:])]
assert len(charge) == 12; strip(charge, 'ult-charge')
# raw, as the roar clip was made from, bottom-aligned and padded to 256 tall (the risen roar needs the headroom)
cl = np.zeros((FW, FW, 4), np.uint8); cl[FW - FH:] = bottom_align(frames(f'{clips}/charge.png')[-1].copy()); Image.fromarray(cl).save(f'{clips}/charge_last.png')
if os.path.exists(f'{clips}/roar.png'):
    raw = frames(f'{clips}/roar.png'); assert len(raw) == 13, len(raw)
    Image.fromarray(raw[-1]).save(f'{clips}/roar_last.png')
    roar = [prep(raw[c], 'ult-roar', i) for i, c in enumerate(ROAR)]; wat = strip(roar, 'ult-roar')
    assert wat[4] >= 0.8 * max(wat), 'the street should be erupting on the impact frame (4)'
if os.path.exists(f'{clips}/pound.png'):
    pound = [prep(f, 'ult-pound', i) for i, f in enumerate(frames(f'{clips}/pound.png'))]; assert len(pound) == 4
    strip(pound, 'ult-pound')
if os.path.exists(f'{clips}/settle.png'):
    settle = [prep(f, 'ult-settle', i) for i, f in enumerate(frames(f'{clips}/settle.png')[1:])]
    assert len(settle) == 8; strip(settle, 'ult-settle')
    a, b = settle[-1][-FH:, :, 3] > 0, base[..., 3] > 0; assert not settle[-1][:-FH, :, 3].any(), 'the settle should end base-height'; iou = (a & b).sum() / (a | b).sum(); print(f'settle last frame vs base: IoU {iou:.2f}')
    assert iou > 0.85, 'the settle should land on the base pose (the idle starts there)'
