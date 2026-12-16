"""Per 256-wide frame, find the reactor (blob nearest the base reactor (144,95), at least 20 px, of saturated pink/purple pixels in the chest window) and set its hue back
to the base's purple (~278 deg; PixelLab drifts it to ~320 pink). Usage: python3 -I tools/mechakaiban_reactor.py in.png out.png"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
src,out=sys.argv[1:3]; TGT=int(278*256/360)
im=Image.open(src).convert('RGBA'); P=np.asarray(im).copy()
H=np.asarray(im.convert('RGB').convert('HSV')).astype(int); A=P[...,3]; d=H[...,0]*360/256
cand=(A>127)&(H[...,1]>120)&(H[...,2]>60)&(d>=265)&(d<345)
for i in range(im.width//256):
    w=np.zeros_like(cand); w[65:130,i*256+105:i*256+185]=True
    lab,k=nd.label(nd.binary_closing(cand&w,np.ones((3,3))),np.ones((3,3)))
    if not k: print(i,'no reactor'); continue
    cs=nd.center_of_mass(cand&w,lab,range(1,k+1)); sz=nd.sum(cand&w,lab,range(1,k+1))
    big=min((j for j in range(k) if sz[j]>=20),key=lambda j:(cs[j][0]-95)**2+(cs[j][1]-i*256-144)**2)+1; reg=nd.binary_dilation(lab==big,iterations=1)&cand
    Hn=H.copy(); Hn[...,0]=TGT
    rgb=np.asarray(Image.fromarray(Hn.astype(np.uint8),'HSV').convert('RGB')); P[reg,:3]=rgb[reg]
    print(i,'reactor px',reg.sum())
Image.fromarray(P,'RGBA').save(out)
