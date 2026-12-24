#!/usr/bin/env python3
"""Script the skeleton poses for MechaKaiban Mark I's jump (designer: "launch like a spring, land like a machine") for PixelLab's
/animate-with-skeleton-v3 (tools/pixellab_skeleton.py). Rigid key poses only, no organic in-betweens: the strips are retimed
with holds afterwards.

Usage: python3 tools/mechakaiban_s1_jump_poses.py OUTDIR   (run from the repo root)

Reads tools/mechakaiban-s1-skeleton.json: /estimate-skeleton on the Mark I base at x=40 (106px of room in front), padded to
256x256 with the 192-tall frame pasted 64px down. Writes OUTDIR/base256.png (that padded base), OUTDIR/jump.json ({first,
frames}) and OUTDIR/jump_sheet.png (stick figures over the base). LEFT is the screen-right (front) arm and leg.
Pose kwargs: lean (deg, upper body rotated forward about the hips), drop (px, hips down), head (deg, extra tuck of the head about
the neck), step (px, front foot forward), push (px, rear foot back), L/R arm (upper, fore) in degrees from straight down, positive
swinging forward.
  lift (px): both feet and knees pulled up (a tuck in the air), knees forward.
  jump (second pass, legs only): 11 frames. 1-3 bending the knees into a crouch, 4 legs straight pushing off, 5-6 the air
  pose (feet drawn up a little); 7-11 the landing (knees bend deep, then straighten back to the base).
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
def pose(lean=0, drop=0, head=0, step=0, push=0, L=None, R=None, lift=0):
    q = {k: v[:] for k, v in B.items()}
    for k in ('LEFT HIP', 'RIGHT HIP'): q[k][1] += drop
    for k in ('LEFT KNEE', 'RIGHT KNEE'): q[k][1] += drop * .5; q[k][0] += drop * .4
    q['LEFT LEG'][0] += step; q['LEFT KNEE'][0] += step * .6
    q['RIGHT LEG'][0] -= push; q['RIGHT KNEE'][0] -= push * .45
    for k in ('LEFT LEG', 'RIGHT LEG'): q[k][1] -= lift; q[k][0] += lift * .15
    for k in ('LEFT KNEE', 'RIGHT KNEE'): q[k][1] -= lift * .55; q[k][0] += lift * .45
    hip = [(q['LEFT HIP'][0] + q['RIGHT HIP'][0]) / 2, (q['LEFT HIP'][1] + q['RIGHT HIP'][1]) / 2]
    for k in UPPER: q[k] = rot([q[k][0], q[k][1] + drop], hip, lean)
    for k in HEAD: q[k] = rot(q[k], q['NECK'], head)
    for s, a in (('LEFT', L or REST['LEFT']), ('RIGHT', R or REST['RIGHT'])):
        sh = q[f'{s} SHOULDER']; l1, l2 = LEN[s]; u, f = map(math.radians, a)
        el = [sh[0] + l1 * math.sin(u), sh[1] + l1 * math.cos(u)]; q[f'{s} ELBOW'] = el; q[f'{s} ARM'] = [el[0] + l2 * math.sin(f), el[1] + l2 * math.cos(f)]
    return q
# Second pass (designer: "just bend his knees and then launch up and keep his arms fairly still"): legs only. Arms stay at rest,
# no lean, no head move; the upper body just rides the hips down and up.
BEND = dict(drop=16)                 # knees bent, crouched
UP = dict(drop=-5)                   # legs straight, pushing off
AIR = dict(drop=-4, lift=12)         # airborne: feet drawn up a little
HALF = dict(drop=7)
STRIPS = {'jump': {0: {}, 1: dict(drop=9), 2: BEND, 3: BEND, 4: UP, 5: AIR, 6: AIR,
                   7: BEND, 8: BEND, 9: HALF, 10: dict(drop=3), 11: {}}}
def full(kw): d = dict(lean=0, drop=0, head=0, step=0, push=0, L=REST['LEFT'], R=REST['RIGHT'], lift=0); d.update(kw); return d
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
