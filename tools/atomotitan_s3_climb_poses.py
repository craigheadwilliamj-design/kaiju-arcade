#!/usr/bin/env python3
"""Atomotitan Stage 3 climb loop (the Stage 2 joints fit the Stage 3 jump-air frame 0 as they are): skeleton poses for PixelLab /animate-with-skeleton-v3 (tools/pixellab_skeleton.py).
Run in a folder holding air256.png (jump-air frame 0 pasted at y=64 in a 256x256 frame). Joints placed by hand on that frame
(RIGHT = near). The body leans 6px in (hips 8px) and the head is tipped up 70 degrees about (164,68) in every pose (not the reference),
so the snout clears the wall and hands, chest and feet all press on it: each knee drives up and the foot plants on the
building, opposite the reaching arm. Two beats: frame 0 near arm up + far knee up, frame 4 far arm up + near knee up. Writes poses3.json and
poses_sheet.png. Then: pixellab_skeleton.py air256.png poses.json loop.png --action "climbing up a wall: one arm reaches up
while the opposite knee steps up, then the other arm and other knee" --description "a green atomic dinosaur kaiju with red
back plates, standing upright" --seed 2 (prompt in drafts/atomotitan-s2/README.md); the strip is its 8 frames cropped to rows 64-255."""
import json, math
from PIL import Image, ImageDraw
# joints on air0 (256x192 coords); RIGHT = near
B={'NOSE':(183,66),'LEFT EYE':(176,61),'RIGHT EYE':(173,62),'LEFT EAR':(167,60),'RIGHT EAR':(165,62),'NECK':(160,80),
 'RIGHT SHOULDER':(143,92),'LEFT SHOULDER':(166,92),'RIGHT ELBOW':(148,98),'RIGHT ARM':(156,100),'LEFT ELBOW':(177,96),'LEFT ARM':(185,100),
 'RIGHT HIP':(132,138),'LEFT HIP':(150,138),'RIGHT KNEE':(128,153),'RIGHT LEG':(131,166),'LEFT KNEE':(152,150),'LEFT LEG':(160,164)}
import math as _m
B0=dict(B);_P=(164,68);_A=_m.radians(70)
for _j in ('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'):
    _dx,_dy=B[_j][0]-_P[0],B[_j][1]-_P[1]
    B[_j]=(_P[0]+_dx*_m.cos(_A)+_dy*_m.sin(_A),_P[1]-_dx*_m.sin(_A)+_dy*_m.cos(_A))
Z={k:(0 if k.startswith('RIGHT') else -3 if k.startswith('LEFT') else -1) for k in B}
UPN,UPF=(186,40),(187,44); LOWN,LOWF=(184,100),(187,98)
SH=6;HS=8   # body leans in toward the wall; hips shift more so the feet reach it
FAR_UP=((174,124),(187,136));FAR_DN=((172,148),(187,160))      # far leg: knee, foot (foot planted on the wall)
NEAR_UP=((164,124),(185,138));NEAR_DN=((162,150),(185,162))
def lerp(a,b,t): return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def elbow(s,h,out):
    m=lerp(s,h,.5); dx,dy=h[0]-s[0],h[1]-s[1]; L=math.hypot(dx,dy) or 1
    return (m[0]+out*(-dy)/L*6, m[1]+out*dx/L*6)
N=8; frames=[]
for k in range(N):
    t=k/N; c=math.cos(2*math.pi*t); a=(1+c)/2   # a=1: near arm up + far knee up
    lift=-3*(1-abs(c)); q={j:(p[0]+(HS if 'HIP' in j else 0 if ('KNEE' in j or 'LEG' in j) else SH),p[1]+lift) for j,p in B.items()}
    q['RIGHT ARM']=lerp(LOWN,UPN,a); q['LEFT ARM']=lerp(LOWF,UPF,1-a)
    q['RIGHT ELBOW']=elbow(q['RIGHT SHOULDER'],q['RIGHT ARM'],1); q['LEFT ELBOW']=elbow(q['LEFT SHOULDER'],q['LEFT ARM'],1)
    q['LEFT KNEE']=lerp(FAR_DN[0],FAR_UP[0],a); q['LEFT LEG']=lerp(FAR_DN[1],FAR_UP[1],a)
    q['RIGHT KNEE']=lerp(NEAR_DN[0],NEAR_UP[0],1-a); q['RIGHT LEG']=lerp(NEAR_DN[1],NEAR_UP[1],1-a)
    frames.append(q)
kp=lambda q:[{'x':p[0]/256,'y':(p[1]+64)/256,'label':j,'z_index':float(Z[j])} for j,p in q.items()]
json.dump({'first':kp(B0),'frames':[kp(q) for q in frames]},open('poses3.json','w'))
im=Image.open('air256.png').convert('RGBA'); sh=Image.new('RGBA',(256*(N+1),256),(40,44,60,255))
for i,q in enumerate([B0]+frames):
    f=Image.new('RGBA',(256,256),(40,44,60,255))
    if i==0: f.alpha_composite(im)
    d=ImageDraw.Draw(f)
    for a_,b_ in [('NECK','NOSE'),('RIGHT SHOULDER','RIGHT ELBOW'),('RIGHT ELBOW','RIGHT ARM'),('LEFT SHOULDER','LEFT ELBOW'),('LEFT ELBOW','LEFT ARM'),('NECK','RIGHT HIP'),('RIGHT HIP','RIGHT KNEE'),('RIGHT KNEE','RIGHT LEG'),('LEFT HIP','LEFT KNEE'),('LEFT KNEE','LEFT LEG')]:
        col=(255,80,80) if 'RIGHT' in a_+b_ else (80,160,255)
        d.line([(q[a_][0],q[a_][1]+64),(q[b_][0],q[b_][1]+64)],fill=col,width=2)
    sh.alpha_composite(f,(i*256,0))
sh.save('poses3_sheet.png')
