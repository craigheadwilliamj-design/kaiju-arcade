#!/usr/bin/env python3
"""MechaKaiban Mark I swim: skeleton poses for PixelLab /animate-with-skeleton-v3 (tools/pixellab_skeleton.py).

Usage: python3 tools/mechakaiban_s1_swim_poses.py OUTDIR   (run from the repo root)

Reads tools/mechakaiban-s1-skeleton.json (the base at x=40, padded to 256x256 with the frame 64px down). In the game the water
covers all but the top ~35% of a swimmer, so the stroke is what reads: an overhand front crawl. The torso leans forward LEAN
degrees about the hips. Each arm windmills a full circle about its shoulder: up over the head, forward, down into the water,
back under the body. The arms are half a turn apart. The legs trail behind in a small flutter kick. 8 frames, a closed loop.
Writes OUTDIR/base256.png, OUTDIR/crawl.json and OUTDIR/crawl_sheet.png.

Also OUTDIR/cruise.json: the thruster cruise, driven by his boots rather than his arms (the kit says he "propels himself through the
water on his thrusters"). He leans further forward like a ship's bow, his fists held out in front at the waterline, and his legs
trail straight back. Only a small sway of the fists, a flutter of the legs and a 2px bob move it.
"""
import json, math, sys
from PIL import Image, ImageDraw
OUT = sys.argv[1]
kp = json.load(open('tools/mechakaiban-s1-skeleton.json'))['keypoints']
B = {p['label']: (p['x'] * 256, p['y'] * 256) for p in kp}; Z = {p['label']: float(p['z_index']) for p in kp}
Z['RIGHT ELBOW'] = Z['RIGHT ARM'] = -2.0
base = Image.open('public/assets/mechakaiban-s1.png'); sp = base.crop(base.getbbox())
big = Image.new('RGBA', (256, 256)); big.paste(sp, (40, 256 - sp.height)); big.save(f'{OUT}/base256.png')
LEAN = 28
HEAD = ['NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR']; UPPER = HEAD + ['NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER']
def rot(p, c, deg):
    t = math.radians(deg); dx, dy = p[0] - c[0], p[1] - c[1]
    return (c[0] + dx * math.cos(t) - dy * math.sin(t), c[1] + dx * math.sin(t) + dy * math.cos(t))
LEN = {s: (math.dist(B[f'{s} SHOULDER'], B[f'{s} ELBOW']), math.dist(B[f'{s} ELBOW'], B[f'{s} ARM'])) for s in ('LEFT', 'RIGHT')}
def elbow(s, h, L1, L2):
    d = min(math.dist(s, h), L1 + L2 - 1e-3); a = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
    b = math.atan2(h[1] - s[1], h[0] - s[0]); t = b - a          # the elbow trails the hand round the (clockwise) stroke
    return (s[0] + L1 * math.cos(t), s[1] + L1 * math.sin(t))
N = 8; frames = []
hip = ((B['LEFT HIP'][0] + B['RIGHT HIP'][0]) / 2, (B['LEFT HIP'][1] + B['RIGHT HIP'][1]) / 2)
for k in range(N):
    q = dict(B)
    for j in UPPER: q[j] = rot(B[j], hip, LEAN)
    for j in HEAD: q[j] = rot(q[j], q['NECK'], -LEAN * .6)          # head lifted to look ahead
    for s, off in (('LEFT', 0), ('RIGHT', 180)):
        th = math.radians(360 * k / N + off); L = (LEN[s][0] + LEN[s][1]) * .88; sh = q[f'{s} SHOULDER']
        h = (sh[0] + L * math.sin(th), sh[1] - L * math.cos(th)); q[f'{s} ARM'] = h; q[f'{s} ELBOW'] = elbow(sh, h, *LEN[s])
    for s, off in (('LEFT', 0), ('RIGHT', math.pi)):                 # legs trail back, a small flutter
        f = math.sin(2 * math.pi * k / N * 2 + off) * 5
        q[f'{s} KNEE'] = (B[f'{s} HIP'][0] - 14, B[f'{s} HIP'][1] + 16 + f * .5)
        q[f'{s} LEG'] = (B[f'{s} HIP'][0] - 34, B[f'{s} HIP'][1] + 28 + f)
    frames.append(q)
CRUISE = []
for k in range(N):
    q = dict(B); ph = 2 * math.pi * k / N; bob = 2 * math.sin(ph)
    for j in UPPER: q[j] = rot(B[j], hip, LEAN + 10)
    for j in HEAD: q[j] = rot(q[j], q['NECK'], -(LEAN + 10) * .7)
    for s_, off in (('LEFT', 0), ('RIGHT', math.pi)):
        sh = q[f'{s_} SHOULDER']; L = (LEN[s_][0] + LEN[s_][1]) * .8; th = math.radians(62 + 6 * math.sin(ph + off))
        h = (sh[0] + L * math.sin(th), sh[1] + L * math.cos(th) * .35); q[f'{s_} ARM'] = h; q[f'{s_} ELBOW'] = elbow(sh, h, *LEN[s_])
        f = math.sin(ph * 2 + off) * 3
        q[f'{s_} KNEE'] = (B[f'{s_} HIP'][0] - 20, B[f'{s_} HIP'][1] + 10 + f * .5)
        q[f'{s_} LEG'] = (B[f'{s_} HIP'][0] - 46, B[f'{s_} HIP'][1] + 16 + f)
    CRUISE.append({j: (p[0], p[1] + bob) for j, p in q.items()})
PLANK_HIP = (112, 150)
PLANK = []
for k in range(N):
    ph = 2 * math.pi * k / N; bob = 2 * math.sin(ph); pitch = 1.5 * math.sin(ph + .8)
    q = {}
    for j, p in B.items():
        if 'KNEE' in j or 'LEG' in j:                 # legs straight down from the hip before the turn
            s_ = 'LEFT' if j.startswith('LEFT') else 'RIGHT'; hp = B[f'{s_} HIP']; L = 23 if 'KNEE' in j else 44
            p = (hp[0], hp[1] + L)
        if j.endswith('ELBOW') or j.endswith('ARM'):  # arms flat along the sides, hands by the hips
            s_ = 'LEFT' if j.startswith('LEFT') else 'RIGHT'; sh = B[f'{s_} SHOULDER']; L = LEN[s_][0] if j.endswith('ELBOW') else LEN[s_][0] + LEN[s_][1]
            p = (sh[0] - 4, sh[1] + L)
        r = rot(p, hip, 90 + pitch)
        q[j] = (r[0] - hip[0] + PLANK_HIP[0], r[1] - hip[1] + PLANK_HIP[1] + bob)
    for j in HEAD: q[j] = rot(q[j], q['NECK'], -60)    # head lifted to look ahead along the water
    PLANK.append(q)
kpj = lambda q: [{'x': min(max(p[0] / 256, 0), 1), 'y': min(max(p[1] / 256, 0), 1), 'label': j, 'z_index': Z[j]} for j, p in q.items()]
json.dump({'first': kpj(B), 'frames': [kpj(q) for q in frames]}, open(f'{OUT}/crawl.json', 'w'))
json.dump({'first': kpj(B), 'frames': [kpj(q) for q in CRUISE]}, open(f'{OUT}/cruise.json', 'w'))
json.dump({'first': kpj(B), 'frames': [kpj(q) for q in PLANK]}, open(f'{OUT}/plank.json', 'w'))
bones = [('NECK', 'LEFT SHOULDER'), ('NECK', 'RIGHT SHOULDER'), ('LEFT SHOULDER', 'LEFT ELBOW'), ('LEFT ELBOW', 'LEFT ARM'), ('RIGHT SHOULDER', 'RIGHT ELBOW'),
         ('RIGHT ELBOW', 'RIGHT ARM'), ('NECK', 'LEFT HIP'), ('NECK', 'RIGHT HIP'), ('LEFT HIP', 'LEFT KNEE'), ('LEFT KNEE', 'LEFT LEG'), ('RIGHT HIP', 'RIGHT KNEE'),
         ('RIGHT KNEE', 'RIGHT LEG'), ('NECK', 'NOSE')]
for nm, seq in (('crawl', frames), ('cruise', CRUISE), ('plank', PLANK)):
  sheet = Image.new('RGBA', (256 * N, 256), (40, 40, 60, 255))
  for i, q in enumerate(seq):
    c = Image.new('RGBA', (256, 256), (40, 40, 60, 255)); g = big.copy(); g.putalpha(g.getchannel('A').point(lambda v: v * .25)); c.alpha_composite(g); d = ImageDraw.Draw(c)
    d.line([(0, 256 - 181 * .65), (255, 256 - 181 * .65)], fill=(80, 160, 200), width=1)    # the water surface
    for a_, b_ in bones: d.line([q[a_], q[b_]], fill=(0, 255, 255) if 'LEFT' in a_ + b_ else (255, 255, 0), width=3)
    sheet.paste(c, (i * 256, 0))
  sheet.save(f'{OUT}/{nm}_sheet.png')
xs = [p[0] for q in frames for p in q.values()]; ys = [p[1] for q in frames for p in q.values()]; print('x', round(min(xs)), round(max(xs)), 'y', round(min(ys)), round(max(ys)))
