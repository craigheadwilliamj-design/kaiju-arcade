#!/usr/bin/env python3
"""MechaKaiban Mark I climb loop (designer: "he needs to go hand over hand", not the gallop): skeleton poses for PixelLab
/animate-with-skeleton-v3 (tools/pixellab_skeleton.py).

Usage: python3 tools/mechakaiban_s1_climb_poses.py OUTDIR   (run from the repo root)

Reads tools/mechakaiban-s1-skeleton.json (the base at x=40, padded to 256x256 with the frame 64px down). The wall is on his
right at x WALL. The torso stands upright and still, shifted toward the wall; only the limbs move. Two beats over 8 frames:
frame 0 the front (LEFT) hand reaches high while the rear hand pulls at chest height and the rear knee is up with the foot on
the wall; frame 4 the mirror. Hands move up while reaching and down while pulling (they ride the wall as he rises), so the
cycle reads as hand over hand. Writes OUTDIR/base256.png, OUTDIR/climb.json and OUTDIR/climb_sheet.png.

Also OUTDIR/fist.json (designer: "what if he just jams his fists into the wall to pull himself up"): the same body and legs,
but each arm runs a punch cycle. Phase 0-0.5 the fist is buried in the wall and slides from high to chest height as he hauls
up on it; 0.5-0.75 it rips out and cocks back by the shoulder; 0.75-1 it jabs up into the wall high. The arms are half a cycle
apart, so one fist is always buried.

Also OUTDIR/punch.json: the wall punch, rigged so PixelLab can't swing the fist away from the wall. Its reference pose is loop
frame 4 (rear hand high gripping, front hand at the chest); pass that loop frame as the base. Frames 1-3 cock the front fist
back by the shoulder, 4-5 drive it straight into the wall at chest height (arm locked), 6-8 pull it back to the chest.
"""
import json, math, sys
from PIL import Image, ImageDraw
OUT = sys.argv[1]
kp = json.load(open('tools/mechakaiban-s1-skeleton.json'))['keypoints']
B = {p['label']: (p['x'] * 256, p['y'] * 256) for p in kp}; Z = {p['label']: float(p['z_index']) for p in kp}
Z['RIGHT ELBOW'] = Z['RIGHT ARM'] = -2.0            # rear arm behind the body
base = Image.open('public/assets/mechakaiban-s1.png'); sp = base.crop(base.getbbox())
big = Image.new('RGBA', (256, 256)); big.paste(sp, (40, 256 - sp.height)); big.save(f'{OUT}/base256.png')
WALL = 178
SH = 16                                              # torso shift toward the wall
HI = {'LEFT': (WALL - 6, 86), 'RIGHT': (WALL - 14, 92)}     # hand reaching high
LO = {'LEFT': (WALL - 4, 158), 'RIGHT': (WALL - 10, 162)}   # hand pulled down to chest height
KUP = {'LEFT': ((150, 196), (WALL - 4, 214)), 'RIGHT': ((138, 194), (WALL - 10, 216))}   # knee up, foot planted on the wall
KDN = {'LEFT': ((136, 222), (WALL - 14, 246)), 'RIGHT': ((118, 222), (WALL - 24, 248))}  # leg down, toes on the wall
def lerp(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def elbow(s, h, L1, L2):
    d = math.dist(s, h); d = min(d, L1 + L2 - 1e-3); a = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
    b = math.atan2(h[1] - s[1], h[0] - s[0])        # of the two elbow solutions take the one away from the wall
    c = [(s[0] + L1 * math.cos(b + e), s[1] + L1 * math.sin(b + e)) for e in (a, -a)]
    return min(c, key=lambda p: p[0])
LEN = {s: (math.dist(B[f'{s} SHOULDER'], B[f'{s} ELBOW']) * 1.15, math.dist(B[f'{s} ELBOW'], B[f'{s} ARM']) * 1.15) for s in ('LEFT', 'RIGHT')}
N = 8; frames = []
for k in range(N):
    a = (1 + math.cos(2 * math.pi * k / N)) / 2      # 1: front hand high, rear knee up
    q = {j: (p[0] + (SH if 'KNEE' not in j and 'LEG' not in j else 0), p[1]) for j, p in B.items()}
    for s, up in (('LEFT', a), ('RIGHT', 1 - a)):
        q[f'{s} ARM'] = lerp(LO[s], HI[s], up)
        q[f'{s} ELBOW'] = elbow(q[f'{s} SHOULDER'], q[f'{s} ARM'], *LEN[s])
    for s, up in (('RIGHT', a), ('LEFT', 1 - a)):
        q[f'{s} KNEE'] = lerp(KDN[s][0], KUP[s][0], up); q[f'{s} LEG'] = lerp(KDN[s][1], KUP[s][1], up)
    frames.append(q)
def fist_hand(s, ph, q):
    sh = q[f'{s} SHOULDER']; cock = (sh[0] - 10, sh[1] - 8)
    if ph <= .5: return lerp(HI[s], LO[s], ph / .5)
    if ph <= .75: return lerp(LO[s], cock, (ph - .5) / .25)
    return lerp(cock, HI[s], (ph - .75) / .25)
FIST = []
for k, q in enumerate(frames):
    q = dict(q)
    for s_, off in (('LEFT', 0), ('RIGHT', .5)):
        h = fist_hand(s_, (k / N + off) % 1, q); q[f'{s_} ARM'] = h; q[f'{s_} ELBOW'] = elbow(q[f'{s_} SHOULDER'], h, *LEN[s_])
    FIST.append(q)
kpj = lambda q: [{'x': min(max(p[0] / 256, 0), 1), 'y': min(max(p[1] / 256, 0), 1), 'label': j, 'z_index': Z[j]} for j, p in q.items()]
json.dump({'first': kpj(B), 'frames': [kpj(q) for q in frames]}, open(f'{OUT}/climb.json', 'w'))
json.dump({'first': kpj(B), 'frames': [kpj(q) for q in FIST]}, open(f'{OUT}/fist.json', 'w'))
P0 = frames[4]
TORSO = ('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR', 'NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER', 'LEFT HIP', 'RIGHT HIP')
def punch(dx, hand):
    # dx: the torso leans back off the wall (rear hand keeps its grip, feet stay planted); hand is relative to the front shoulder
    q = {j: ((p[0] + dx, p[1]) if j in TORSO else p) for j, p in P0.items()}
    sh = q['LEFT SHOULDER']; h = (sh[0] + hand[0], sh[1] + hand[1]) if hand[0] < 900 else (hand[0] - 1000, hand[1])
    q['LEFT ARM'] = h; q['LEFT ELBOW'] = elbow(sh, h, *LEN['LEFT'])
    q['RIGHT ELBOW'] = elbow(q['RIGHT SHOULDER'], q['RIGHT ARM'], *LEN['RIGHT']); return q
HIT = (1000 + WALL + 10, P0['LEFT SHOULDER'][1] + 4)     # absolute: the fist lands just inside the wall face
PUNCH = [punch(-8, (8, 14)), punch(-18, (-6, 6)), punch(-24, (-12, 0)), punch(-10, (30, 2)), punch(0, HIT), punch(0, HIT),
         punch(-2, (16, 12)), punch(0, (LO['LEFT'][0] + 1000, LO['LEFT'][1]))]
sh = P0['LEFT SHOULDER']
json.dump({'first': kpj(P0), 'frames': [kpj(q) for q in PUNCH]}, open(f'{OUT}/punch.json', 'w'))
bones = [('NECK', 'LEFT SHOULDER'), ('NECK', 'RIGHT SHOULDER'), ('LEFT SHOULDER', 'LEFT ELBOW'), ('LEFT ELBOW', 'LEFT ARM'), ('RIGHT SHOULDER', 'RIGHT ELBOW'),
         ('RIGHT ELBOW', 'RIGHT ARM'), ('NECK', 'LEFT HIP'), ('NECK', 'RIGHT HIP'), ('LEFT HIP', 'LEFT KNEE'), ('LEFT KNEE', 'LEFT LEG'), ('RIGHT HIP', 'RIGHT KNEE'),
         ('RIGHT KNEE', 'RIGHT LEG'), ('NECK', 'NOSE')]
sheet = Image.new('RGBA', (256 * N, 256), (40, 40, 60, 255))
for i, q in enumerate(frames):
    c = Image.new('RGBA', (256, 256), (40, 40, 60, 255)); g = big.copy(); g.putalpha(g.getchannel('A').point(lambda v: v * .25)); c.alpha_composite(g); d = ImageDraw.Draw(c)
    d.line([(WALL, 0), (WALL, 255)], fill=(120, 120, 140), width=2)
    for a_, b_ in bones: d.line([q[a_], q[b_]], fill=(0, 255, 255) if 'LEFT' in a_ + b_ else (255, 255, 0), width=3)
    sheet.paste(c, (i * 256, 0))
sheet.save(f'{OUT}/climb_sheet.png')
for nm, seq in (('fist', FIST), ('punch', PUNCH)):
  sheet = Image.new('RGBA', (256 * 8, 256), (40, 40, 60, 255))
  for i, q in enumerate(seq):
    c = Image.new('RGBA', (256, 256), (40, 40, 60, 255)); d = ImageDraw.Draw(c); d.line([(WALL, 0), (WALL, 255)], fill=(120, 120, 140), width=2)
    for a_, b_ in bones: d.line([q[a_], q[b_]], fill=(0, 255, 255) if 'LEFT' in a_ + b_ else (255, 255, 0), width=3)
    sheet.paste(c, (i * 256, 0))
  sheet.save(f'{OUT}/{nm}_sheet.png')
print('front shoulder', [round(v) for v in sh], 'hit', [round(v) for v in HIT], 'wall', WALL)
