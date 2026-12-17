#!/usr/bin/env python3
"""Script the skeleton poses for MechaKaiban Mark I's Thruster Stampede (a lowered-shoulder football tackle) for PixelLab's
/animate-with-skeleton-v3 (tools/pixellab_skeleton.py).

Usage: python3 tools/mechakaiban_s1_heavy_poses.py OUTDIR   (run from the repo root)

Reads tools/mechakaiban-s1-skeleton.json: /estimate-skeleton on the Mark I base at x=40 (106px of room in front), padded to
256x256 with the 192-tall frame pasted 64px down. Writes OUTDIR/base256.png (that padded base), OUTDIR/heavy.json ({first,
frames}) and OUTDIR/heavy_sheet.png (stick figures over the base). LEFT is the screen-right (front) arm and leg.
Pose kwargs: lean (deg, upper body rotated forward about the hips), drop (px, hips down), head (deg, extra tuck of the head about
the neck), step (px, front foot forward), push (px, rear foot back), L/R arm (upper, fore) in degrees from straight down, positive
swinging forward.
  heavy: 13 frames, cut into heavyRear (frames 1-5: he sinks into a lineman's stance, leaning in, knees deep, front arm out in
  front ready to drive) and heavySlam (6-13: he drives off the rear leg into a low lunge, lead shoulder and forearm thrust out
  ahead, head up, rear arm flung back, then straightens back up to the base).
"""
import json, math, sys
from PIL import Image, ImageDraw
OUT = sys.argv[1]
kp = json.load(open('tools/mechakaiban-s1-skeleton.json'))['keypoints']
B = {p['label']: [p['x'] * 256, p['y'] * 256] for p in kp}; Z = {p['label']: int(p['z_index']) for p in kp}
base = Image.open('public/assets/mechakaiban-s1.png'); sp = base.crop(base.getbbox())
big = Image.new('RGBA', (256, 256)); big.paste(sp, (40, 256 - sp.height)); big.save(f'{OUT}/base256.png')
def ang(a, b): return math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]))
LEN = {s: (math.dist(B[f'{s} SHOULDER'], B[f'{s} ELBOW']), math.dist(B[f'{s} ELBOW'], B[f'{s} ARM'])) for s in ('LEFT', 'RIGHT')}
REST = {s: (ang(B[f'{s} SHOULDER'], B[f'{s} ELBOW']), ang(B[f'{s} ELBOW'], B[f'{s} ARM'])) for s in ('LEFT', 'RIGHT')}
HEAD = ['NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR']
UPPER = HEAD + ['NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER']
def rot(p, c, deg):
    t = math.radians(deg); dx, dy = p[0] - c[0], p[1] - c[1]
    return [c[0] + dx * math.cos(t) - dy * math.sin(t), c[1] + dx * math.sin(t) + dy * math.cos(t)]
def pose(lean=0, drop=0, head=0, step=0, push=0, L=None, R=None):
    q = {k: v[:] for k, v in B.items()}
    for k in ('LEFT HIP', 'RIGHT HIP'): q[k][1] += drop
    for k in ('LEFT KNEE', 'RIGHT KNEE'): q[k][1] += drop * .5; q[k][0] += drop * .4
    q['LEFT LEG'][0] += step; q['LEFT KNEE'][0] += step * .6
    q['RIGHT LEG'][0] -= push; q['RIGHT KNEE'][0] -= push * .45
    hip = [(q['LEFT HIP'][0] + q['RIGHT HIP'][0]) / 2, (q['LEFT HIP'][1] + q['RIGHT HIP'][1]) / 2]
    for k in UPPER: q[k] = rot([q[k][0], q[k][1] + drop], hip, lean)
    for k in HEAD: q[k] = rot(q[k], q['NECK'], head)
    for s, a in (('LEFT', L or REST['LEFT']), ('RIGHT', R or REST['RIGHT'])):
        sh = q[f'{s} SHOULDER']; l1, l2 = LEN[s]; u, f = map(math.radians, a)
        el = [sh[0] + l1 * math.sin(u), sh[1] + l1 * math.cos(u)]; q[f'{s} ELBOW'] = el; q[f'{s} ARM'] = [el[0] + l2 * math.sin(f), el[1] + l2 * math.cos(f)]
    return q
# Second pass (designer: body up about 40%, head less tucked, the lead arm leaning out more): every lean is 0.6x the first pass's,
# the head tuck about a third, and the front arm drives out ahead (elbow forward, forearm angled up and out) instead of folding to
# the chest.
BRACE = (45, 120)     # front arm in the stance: elbow out in front, forearm up and forward, ready to drive
DRIVE = (75, 105)     # front arm in the hit: thrust out ahead, forearm leading
STRIPS = {
 'heavy': {0: {}, 1: dict(lean=5, drop=4, head=2, L=(25, 90)), 2: dict(lean=10, drop=9, head=3, L=(35, 110), R=(0, 30)),
           3: dict(lean=14, drop=14, head=4, L=BRACE, R=(-10, 20), push=4), 4: dict(lean=17, drop=16, head=5, L=BRACE, R=(-15, 15), push=6),
           5: dict(lean=18, drop=17, head=5, L=BRACE, R=(-15, 15), push=6),
           6: dict(lean=25, drop=15, head=6, L=(60, 110), R=(-40, -10), step=14, push=14), 7: dict(lean=32, drop=13, head=6, L=DRIVE, R=(-60, -30), step=26, push=20),
           8: dict(lean=34, drop=13, head=6, L=DRIVE, R=(-65, -35), step=30, push=22), 9: dict(lean=30, drop=12, head=5, L=(70, 105), R=(-50, -20), step=28, push=18),
           10: dict(lean=19, drop=9, head=3, L=(45, 95), R=(-25, 10), step=20, push=10), 11: dict(lean=10, drop=5, head=2, L=(25, 70), step=12, push=4),
           12: dict(lean=4, drop=2, L=(10, 30), step=4), 13: {}},
}
def full(kw): d = dict(lean=0, drop=0, head=0, step=0, push=0, L=REST['LEFT'], R=REST['RIGHT']); d.update(kw); return d
def j(q): return [{'x': min(max(q[k][0] / 256, 0), 1), 'y': min(max(q[k][1] / 256, 0), 1), 'label': k, 'z_index': Z[k]} for k in q]
bones = [('NECK', 'LEFT SHOULDER'), ('NECK', 'RIGHT SHOULDER'), ('LEFT SHOULDER', 'LEFT ELBOW'), ('LEFT ELBOW', 'LEFT ARM'), ('RIGHT SHOULDER', 'RIGHT ELBOW'),
         ('RIGHT ELBOW', 'RIGHT ARM'), ('NECK', 'LEFT HIP'), ('NECK', 'RIGHT HIP'), ('LEFT HIP', 'LEFT KNEE'), ('LEFT KNEE', 'LEFT LEG'), ('RIGHT HIP', 'RIGHT KNEE'),
         ('RIGHT KNEE', 'RIGHT LEG'), ('NECK', 'NOSE')]
for name, keys in STRIPS.items():
    frames = [pose(**full(keys[i])) for i in range(1, len(keys))]
    json.dump({'first': j(pose()), 'frames': [j(q) for q in frames]}, open(f'{OUT}/{name}.json', 'w'))
    sheet = Image.new('RGBA', (256 * len(frames), 256), (40, 40, 60, 255))
    for i, q in enumerate(frames):
        c = Image.new('RGBA', (256, 256), (40, 40, 60, 255)); g = big.copy(); g.putalpha(g.getchannel('A').point(lambda a: a * .25)); c.alpha_composite(g); d = ImageDraw.Draw(c)
        for a, b in bones: d.line([tuple(q[a]), tuple(q[b])], fill=(0, 255, 255) if 'LEFT' in a + b else (255, 255, 0), width=3)
        sheet.paste(c, (i * 256, 0))
    sheet.save(f'{OUT}/{name}_sheet.png')
    xs = [x for q in frames for x, y in q.values()]; ys = [y for q in frames for x, y in q.values()]
    print(name, 'x range', round(min(xs)), round(max(xs)), 'min y', round(min(ys)))
