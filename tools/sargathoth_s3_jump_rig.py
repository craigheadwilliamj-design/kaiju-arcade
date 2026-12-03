#!/usr/bin/env python3
"""Rig Sargathoth Stage 3's jump strips (256x192, SG3_NATIVE) from the base: the motion guide PixelLab redraws afterwards (see
tools/sargathoth_s3_walk.py, which assembles them). Same frame counts as Stage 1 (rise 6, air 4, land 5).

Usage: python3 -I tools/sargathoth_s3_jump_rig.py public/assets/sargathoth-s3.png out-dir
Writes out-dir/rig-jump-rise.png, rig-jump-air.png, rig-jump-land.png.

Timing in the game: jumpRise starts once he is already airborne and moving up (src/game.ts: jumpRise when player.vy < 0), and
jumpLand on touchdown. So the rise must not crouch (a squash there plays in mid-air and reads like a trampoline). He is a heavy
slime: nothing scales uniformly. His bulk lags the feet: SAG pushes the top of him down (weighted toward the crown, so the body
compresses like a settling pile, with a sideways BULGE at mid-height), negative SAG stretches it up. PITCH tips the whole body about
a pivot foot (+ = nose up). The two leg pairs (FRONT, BACK) lift and reach on their own; the arms are loose slime (as in the walk rig).
FLOW: his whole fringe of fronds trails his motion, not just the arms. Every pixel gets a fringe weight from its distance to his
silhouette edge (1 at the edge, fading over ~6px inside), and DRAG pushes the fringe down (+) or up (-) against the body's
velocity, with a RIPPLE travelling across him so neighbouring fronds don't move in lockstep: streaming down as he launches, floating
up at the top of the arc, flung down on impact, flopping back as he settles.
  jump-rise (6): just pushed off, nose up, back legs still trailing where they pushed and the front pair tucking; the crown and arms
                 dragged down by the launch, then catching up and overshooting into a tall stretch, arms whipping up; levelling out
                 into the air pose.
  jump-air (4):  level, legs tucked and paddling, arms floating up and flopping on a lagged wave, a slow pitch and a jiggle.
  jump-land (5): front feet hit first, nose down, crown still up; the weight carries on after the feet stop (the top sags and bulges,
                 arms slap down), a jiggle back up, then the base exactly (seamless hand-off to the idle).
"""
import math, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1:3]; FW, FH, X0, Y0 = 256, 192, 36, 72
base = np.asarray(Image.open(src).convert('RGBA'))
fringe = np.exp(-nd.distance_transform_edt(base[..., 3] > 0) / 6)               # 1 at his silhouette edge, ~0 deep inside
gy, gx = np.mgrid[0:FH, 0:FW]; yc = gy + .5; xc = gx + .5
legw = np.clip((yc - Y0 - 84) / 24, 0, 1) ** 1.2
def band(ax, c, h): return np.clip((h + 4 - np.abs(ax - c)) / 6, 0, 1)
FRONT = [(95, 23, 0.0), (150, 30, 1.6)]; BACK = [(26, 22, 0.8), (60, 12, 2.4)]
def soft(v, edge): return np.clip(v / edge, 0, 1)
BACK_FOOT, FRONT_FOOT = (X0 + 26, 191.0), (X0 + 150, 191.0)

def render(drag=0., ripple=0., sag=0., bulge=0., pitch=0., pivot=BACK_FOOT, front=(0., 0.), back=(0., 0.), paddle=None, arm_dy=0., arm_back=0.,
           wave=None):
    """front/back: (lift, reach) of that leg pair in px; paddle: (phase, px); arm_dy: arm tips down (+) / up (-); wave: (phase, px)."""
    # undo the pitch first: rotate the output point back about the pivot
    t = math.radians(pitch); px, py = pivot; rx, ry = xc - px, yc - py
    ux = px + rx * math.cos(t) - ry * math.sin(t); uy = py + rx * math.sin(t) + ry * math.cos(t)
    ax = ux - X0; ay = uy - Y0
    hn = np.clip((FH - uy) / 120, 0, 1); lw = np.clip((ay - 84) / 24, 0, 1) ** 1.2
    dx = np.zeros((FH, FW)); dy = np.zeros((FH, FW))
    dy += sag * hn ** 1.3 * (1 - lw)                                            # the top lags: sinks (+) or stretches (-)
    dx += bulge * 4 * hn * (1 - hn) * np.clip((ax - 92) / 92, -1, 1) * (1 - lw)  # mid-height spreads sideways as it sinks
    for legs, (lift, reach) in ((FRONT, front), (BACK, back)):
        for c, h, ph in legs:
            m = band(ax, c, h) * lw; dy -= m * lift; dx += m * reach
            if paddle: dx += m * paddle[1] * math.sin(paddle[0] + ph); dy -= m * .5 * paddle[1] * (1 + math.cos(paddle[0] + ph))
    arms = [(soft(66 - ax, 6) * soft(64 - ay, 6) * np.clip(np.hypot(ax - 62, ay - 58) / 55, 0, 1) ** 1.3, 0.0),
            (soft(ax - 122, 6) * soft(68 - ay, 6) * np.clip(np.hypot(ax - 128, ay - 56) / 55, 0, 1) ** 1.3, 2.2)]
    for w, ph in arms:
        dx -= w * arm_back; dy += w * arm_dy
        if wave: q = wave[0] + ph - 2.4 * w; dx += wave[1] * w * np.sin(q); dy -= .7 * wave[1] * w * np.cos(q)
    fi = np.clip(np.floor(uy).astype(int), 0, FH - 1); fj = np.clip(np.floor(ux).astype(int), 0, FW - 1)
    f = fringe[fi, fj] * (1 - .6 * lw)                                          # fronds trail, the feet much less
    wob = np.sin(ax * .21 + ay * .13 + ripple) + .6 * np.sin(ax * .47 - ay * .29 + 1.7 * ripple)
    dy += f * drag * (1 + .45 * wob); dx += f * .35 * abs(drag) * np.sin(ax * .33 - ay * .17 + ripple + 1.1)  # still at rest
    sx = ux - dx; sy = uy - dy
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < FW) & (iy < FH); o = np.zeros_like(base); o[ok] = base[iy[ok], ix[ok]]
    return o

AIR_POSE = dict(sag=-2, front=(7, 3), back=(7, -2), arm_dy=-5)
RISE = [dict(drag=5, ripple=0.0, sag=6, pitch=7, front=(6, 4), back=(0, -6), arm_dy=7, arm_back=3),           # just left the street: crown and arms dragged down
        dict(drag=6, ripple=.8, sag=8, pitch=8, front=(8, 5), back=(2, -7), arm_dy=8, arm_back=4, wave=(0.0, 2)),
        dict(drag=5, ripple=1.6, sag=3, pitch=7, front=(8, 4), back=(5, -5), arm_dy=3, arm_back=3, wave=(.8, 3)),  # bulk catching up
        dict(drag=3, ripple=2.4, sag=-5, pitch=5, front=(7, 3), back=(7, -4), arm_dy=-6, arm_back=1, wave=(1.6, 4)),  # overshoots into a stretch
        dict(drag=1, ripple=3.2, sag=-6, pitch=3, front=(7, 3), back=(7, -3), arm_dy=-8, wave=(2.4, 4)),           # arms whipped up
        dict(drag=-1, ripple=4.0, sag=-3, pitch=1, front=(7, 3), back=(7, -2), arm_dy=-6, wave=(3.2, 4))]           # levelling into the air pose
AIR = [dict(AIR_POSE, drag=-2 + 1.5 * math.sin(2 * math.pi * t / 4 + 2), ripple=4.0 + 2 * math.pi * t / 4, sag=-2 + 1.5 * math.sin(2 * math.pi * t / 4), pitch=1.5 * math.sin(2 * math.pi * t / 4 + 1),
            paddle=(2 * math.pi * t / 4, 3), wave=(2 * math.pi * t / 4 + 4.0, 6)) for t in range(4)]
LAND = [dict(drag=-4, ripple=0.0, sag=-4, pitch=-6, pivot=FRONT_FOOT, front=(0, 3), back=(6, -3), arm_dy=-6, wave=(0.0, 3)),  # front feet hit, crown still up
        dict(drag=7, ripple=1.0, sag=11, bulge=4, pitch=-1, pivot=FRONT_FOOT, arm_dy=9, wave=(1.2, 3)),           # weight carries on down, arms slap
        dict(drag=5, ripple=2.0, sag=13, bulge=5, arm_dy=10, wave=(2.4, 3)),                                     # deepest
        dict(drag=-3, ripple=3.0, sag=-4, bulge=-1, arm_dy=-4, wave=(3.6, 3)),                                    # jiggles back up
        dict()]                                                                               # the base
for name, frames in (('rise', RISE), ('air', AIR), ('land', LAND)):
    strip = np.concatenate([render(**f) for f in frames], 1)
    Image.fromarray(strip).save(f'{out}/rig-jump-{name}.png', optimize=True); print(name, strip.shape)
