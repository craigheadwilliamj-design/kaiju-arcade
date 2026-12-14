#!/usr/bin/env python3
"""Atomotitan Stage 1 climb loop: the skeleton poses for PixelLab /animate-with-skeleton-v3 (tools/pixellab_skeleton.py).

Run in a folder holding nearK256.png (the near-arm-up clinging key, 256x192 pasted at y=64 in a 256x256 frame). Writes poses3.json
and poses3_sheet.png. The 18 joints are placed by hand (RIGHT = near side, z 0; LEFT = far, z -4): the estimate was useless on him.
Two beats: frame 0 near arm up + far knee up, frame 4 far arm up + near knee up; the body hauls up between them. Then:
  python3 tools/pixellab_skeleton.py nearK256.png poses3.json out.png --action "climbing up a wall: one arm reaches up while the
  opposite knee steps up, then the other arm and other knee" --description "a green dinosaur kaiju ..." --seed 3
The strip is the output frames 7,0..6 cropped to rows 64-255."""
# hand-placed on nearK (256x256 pad, y+64). RIGHT = near (z 0), LEFT = far (z -4)
base = {'NOSE':(121,96),'LEFT EYE':(110,95),'RIGHT EYE':(112,96),'LEFT EAR':(104,102),'RIGHT EAR':(106,103),'NECK':(114,118),
 'RIGHT SHOULDER':(121,114),'LEFT SHOULDER':(117,120),'RIGHT ELBOW':(139,96),'RIGHT ARM':(149,77),'LEFT ELBOW':(127,130),'LEFT ARM':(138,129),
 'RIGHT HIP':(116,156),'LEFT HIP':(110,158),'RIGHT KNEE':(134,164),'RIGHT LEG':(145,165),'LEFT KNEE':(132,181),'LEFT LEG':(150,186)}
Z = {k:(0 if k.startswith('RIGHT') else -4 if k.startswith('LEFT') and ('SHOULDER' in k or 'ELBOW' in k or k.endswith('ARM')) else -3 if k.startswith('LEFT') else -1 if k.startswith('RIGHT') else -2) for k in base}
Z.update({'RIGHT HIP':-1,'RIGHT KNEE':-1,'RIGHT LEG':-1,'NOSE':-2,'LEFT EYE':-3,'RIGHT EYE':-1,'LEFT EAR':-3,'RIGHT EAR':-1})
L1, L2 = 23, 23
def ik(s, w, out=(0.3,1.0)):
    d = min(math.dist(s,w), L1+L2-0.5); ux, uy = (w[0]-s[0])/max(math.dist(s,w),1e-6), (w[1]-s[1])/max(math.dist(s,w),1e-6)
    a = math.acos(max(-1,min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))); best=None
    for sg in (1,-1):
        kx, ky = ux*math.cos(a)+sg*uy*math.sin(a), -sg*ux*math.sin(a)+uy*math.cos(a); e=(s[0]+L1*kx, s[1]+L1*ky)
        sc = (e[0]-s[0])*out[0]+(e[1]-s[1])*out[1]
        if best is None or sc>best[0]: best=(sc,e)
    return best[1], (s[0]+d*ux, s[1]+d*uy)
UP, LOW = (149,77), (141,131)
def hand(h, rising):  # h 1 = up, 0 = low; reaching hand swings out off the wall a bit on the way up
    x = LOW[0]+(UP[0]-LOW[0])*h + (-6*math.sin(math.pi*h) if rising else 0)
    return (x, LOW[1]+(UP[1]-LOW[1])*h)
N = 8; frames=[]
# 2 beats: A = near arm up + far leg up; B = far arm up + near leg up. Frames 0 and 4 are the beats.
for k in range(1, N+1):
    t = (k % N)/N; c = math.cos(2*math.pi*t)
    a = (1+c)/2          # 1 at beat A, 0 at beat B
    q = dict(base)
    lift = -4*(1-abs(c))                     # body hauls up between beats
    for j in q:
        if 'KNEE' in j or 'LEG' in j: continue
        q[j] = (q[j][0], q[j][1]+lift)
    sn, sf = q['RIGHT SHOULDER'], q['LEFT SHOULDER']
    q['RIGHT ELBOW'], q['RIGHT ARM'] = ik(sn, hand(a, rising=(c<0 and False)))
    q['LEFT ELBOW'],  q['LEFT ARM']  = ik(sf, (hand(1-a, False)[0]+5, hand(1-a, False)[1]))
    # legs: far leg (LEFT) high at beat A, near leg (RIGHT) high at beat B; the down leg extends
    def leg(side, up):
        hip = q[side+' HIP']; kx, ky = base[side+' KNEE']; fx, fy = base[side+' LEG']
        q[side+' KNEE'] = (kx+2*up, ky-20*up+6*(1-up))
        q[side+' LEG']  = (fx-2*up, fy-22*up+8*(1-up))
    leg('LEFT', a); leg('RIGHT', 1-a)
    frames.append(q)
kps = lambda q: [{'x':q[k][0]/256,'y':q[k][1]/256,'label':k,'z_index':Z[k]} for k in q]
json.dump({'first':kps(base),'frames':[kps(f) for f in frames]}, open('poses3.json','w'))
from PIL import Image, ImageDraw
B=[('NECK','LEFT SHOULDER'),('NECK','RIGHT SHOULDER'),('LEFT SHOULDER','LEFT ELBOW'),('LEFT ELBOW','LEFT ARM'),('RIGHT SHOULDER','RIGHT ELBOW'),('RIGHT ELBOW','RIGHT ARM'),('NECK','LEFT HIP'),('NECK','RIGHT HIP'),('LEFT HIP','LEFT KNEE'),('LEFT KNEE','LEFT LEG'),('RIGHT HIP','RIGHT KNEE'),('RIGHT KNEE','RIGHT LEG'),('NECK','NOSE')]
im=Image.open('nearK256.png').convert('RGBA'); sh=Image.new('RGBA',(9*120,200),(40,40,60,255))
for i,f in enumerate([base]+frames):
    c=Image.new('RGBA',(256,256),(40,40,60,255)); g=im.copy(); g.putalpha(g.getchannel('A').point(lambda a:a*.35)); c.alpha_composite(g); d=ImageDraw.Draw(c)
    for a,b in B: d.line([f[a],f[b]],fill=(0,255,255) if 'LEFT' in a+b else (255,255,0),width=2)
    sh.paste(c.crop((70,60,190,260)),(120*i,0))
sh.resize((sh.width*2,sh.height*2),0).save('poses3_sheet.png')
