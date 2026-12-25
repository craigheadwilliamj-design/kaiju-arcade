"""Turns the split layers (lay-<n>-*.png) into the game's backdrops: fills holes, mends by hand, cuts colours. python3 backdrops.py [preview.png]"""
import os,sys,numpy as np
from PIL import Image
D='../../../public/assets/look/'
def ld(n,s):
    a=np.array(Image.open(f'lay-{n}-{s}.png').convert('RGBA'));m=a[:,:,3]>127;a[~m]=0;a[m,3]=255
    return a
def fill(a):# carry each column's foot down to the bottom, so nothing floats when the rows slide apart
    for x in range(512):
        y=np.nonzero(a[:,x,3])[0]
        if len(y) and y[-1]<287:a[y[-1]:,x]=a[y[-1],x]
    return a
def q(a,n=48):
    m=a[:,:,3]>0;i=Image.fromarray(a[m][:,:3].reshape(1,-1,3)).quantize(n,Image.Quantize.MEDIANCUT,dither=0).convert('RGB');a[m,:3]=np.array(i)[0];return a
def harbor(a):# no stone tower: open water in its place
    a[:170,33:84]=0;a[:,35:84]=a[:,84:133];return a
if __name__=='__main__':
    P=[]
    for n in('harbor','canyon','midtown','park','neon'):
        if not os.path.exists(f'lay-{n}-near.png'):print('waiting for',n);continue
        rows={'sky':ld('neon' if n=='neon' else 'park','sky'),'far':fill(ld(n,'far')),'middle':ld(n,'middle'),'near':ld(n,'near')}
        if n=='harbor':rows['middle']=harbor(rows['middle'])
        # Empire State lookalikes lose their spires: the real one is level 9's
        if n=='midtown':rows['middle'][:113,408:433]=0
        if n=='park':rows['far'][:82,138:198]=0
        rows['middle']=fill(rows['middle']);o=Image.new('RGBA',(1024,288))
        for s,a in rows.items():
            f=(f'sky-nyc{"-night" if n=="neon" else ""}' if s=='sky' else f'{s}-nyc-{n}')+'.png';i=Image.fromarray(q(a));i.save(D+f,optimize=True);print(f,os.path.getsize(D+f))
            for x in(0,512):o.alpha_composite(i,(x,0))
        P.append(o)
    if sys.argv[1:]:# each backdrop twice across, to see its seam
        o=Image.new('RGB',(1024,len(P)*292))
        for k,i in enumerate(P):o.paste(i,(0,k*292),i)
        o.save(sys.argv[1])
