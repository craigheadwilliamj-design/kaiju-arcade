# Atomotitan Stage 3 crouch-down (usage: python3 -I tools/atomotitan_s3_crouch_poses.py DROP BACK CHEST_DROP LEAN HEAD_DROP; approved run: 34 6 30 8 22): skeleton poses for PixelLab /animate-with-skeleton-v3 (tools/pixellab_skeleton.py).
# Feet planted; hips drop DROP px and back BACK px; knees solved by 2-bone IK with the standing bone lengths, bending forward;
# chest/arms drop and lean forward over the knees; the head drops less (he keeps looking ahead). 8 frames eased 0->1.
import json, math, sys
from PIL import Image, ImageDraw
B={'NOSE':(197,106),'LEFT EYE':(185,102),'RIGHT EYE':(183,103),'LEFT EAR':(175,103),'RIGHT EAR':(173,105),'NECK':(170,122),
 'RIGHT SHOULDER':(150,129),'LEFT SHOULDER':(166,128),'RIGHT ELBOW':(146,142),'RIGHT ARM':(160,143),'LEFT ELBOW':(180,136),'LEFT ARM':(190,141),
 'RIGHT HIP':(134,152),'LEFT HIP':(152,152),'RIGHT KNEE':(142,169),'RIGHT LEG':(134,186),'LEFT KNEE':(172,166),'LEFT LEG':(186,186)}
DROP,BACK,CHEST_DROP,LEAN,HEAD_DROP=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
Z={k:(0 if k.startswith('RIGHT') else -3 if k.startswith('LEFT') else -1) for k in B}
def ik(h,f,l1,l2):
    dx,dy=f[0]-h[0],f[1]-h[1]; d=min(math.hypot(dx,dy),l1+l2-0.01)
    a=math.atan2(dy,dx); c=(l1*l1+d*d-l2*l2)/(2*l1*d); b=math.acos(max(-1,min(1,c)))
    return (h[0]+l1*math.cos(a-b),h[1]+l1*math.sin(a-b))   # a-b: knee swings forward (+x) for a foot below the hip
L=lambda p,q:math.hypot(p[0]-q[0],p[1]-q[1])
ease=lambda t:t*t*(3-2*t)
frames=[]
for k in range(8):
    t=ease((k+1)/8); q={}
    for j,p in B.items():
        if 'HIP' in j: q[j]=(p[0]-BACK*t,p[1]+DROP*t)
        elif j in ('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'): q[j]=(p[0]+LEAN*t,p[1]+HEAD_DROP*t)
        elif 'KNEE' in j or 'LEG' in j: q[j]=p
        else: q[j]=(p[0]+LEAN*t,p[1]+CHEST_DROP*t)
    for s in ('RIGHT','LEFT'):
        h,kn,f=B[s+' HIP'],B[s+' KNEE'],B[s+' LEG']; q[s+' KNEE']=ik(q[s+' HIP'],f,L(h,kn),L(kn,f))
    frames.append(q)
kp=lambda q:[{'x':p[0]/256,'y':(p[1]+64)/256,'label':j,'z_index':float(Z[j])} for j,p in q.items()]
json.dump({'first':kp(B),'frames':[kp(q) for q in frames]},open('poses.json','w'))
bones=[('NOSE','NECK'),('NECK','RIGHT SHOULDER'),('NECK','LEFT SHOULDER'),('RIGHT SHOULDER','RIGHT ELBOW'),('RIGHT ELBOW','RIGHT ARM'),('LEFT SHOULDER','LEFT ELBOW'),('LEFT ELBOW','LEFT ARM'),('NECK','RIGHT HIP'),('NECK','LEFT HIP'),('RIGHT HIP','RIGHT KNEE'),('RIGHT KNEE','RIGHT LEG'),('LEFT HIP','LEFT KNEE'),('LEFT KNEE','LEFT LEG')]
sh=Image.new('RGB',(200*3,130),(30,40,60)); d=ImageDraw.Draw(sh)
for n,q in enumerate([B,frames[3],frames[7]]):
    for a,b in bones: d.line([(q[a][0]-80+n*200,q[a][1]-70),(q[b][0]-80+n*200,q[b][1]-70)],fill=(0,255,0) if 'LEFT' in a+b else (255,0,255),width=2)
sh.resize((1200,260)).save('poses_sheet.png'); print({s:tuple(round(v) for v in frames[7][s+' KNEE']) for s in ('RIGHT','LEFT')})
