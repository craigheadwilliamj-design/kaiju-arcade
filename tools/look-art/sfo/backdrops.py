"""Turns the split layers (lay-<n>-*.png) into the game's backdrops: fills holes, hand-mends seams, cuts colours. python3 backdrops.py"""
import os,numpy as np
from PIL import Image
D='../../../public/assets/look/'
def ld(n,s):
    a=np.array(Image.open(f'lay-{n}-{s}.png').convert('RGBA'));m=a[:,:,3]>127;a[~m]=0;a[m,3]=255
    for x in(0,511):
        q=1 if x==0 else 510
        if (a[:,x,3]>0).sum()>(a[:,q,3]>0).sum()+25:a[:,x]=a[:,q]
    return a
def fill(a,flat=False):
    if flat:
        from collections import Counter
        foot=[tuple(a[np.nonzero(a[:,x,3])[0][-1],x]) for x in range(512) if a[:,x,3].any()];c=Counter(foot).most_common(1)[0][0]
        for x in range(512):
            y=np.nonzero(a[:,x,3])[0]
            if len(y) and y[-1]<287:a[y[-1]:,x]=c
        return a
    for x in range(512):
        y=np.nonzero(a[:,x,3])[0]
        if len(y) and y[-1]<287:a[y[-1]:,x]=a[y[-1],x]
    return a
def q(a,n=48):
    m=a[:,:,3]>0;i=Image.fromarray(a[m][:,:3].reshape(1,-1,3)).quantize(n,Image.Quantize.MEDIANCUT,dither=0).convert('RGB');a[m,:3]=np.array(i)[0];return a
def sv(a,n):Image.fromarray(q(a)).save(D+n,optimize=True);print(n,os.path.getsize(D+n))
def bay(a):# a headland for the bridge's west end to land on, and fog round the tower's feet
    fog=(192,172,204,255)
    for x in range(436,512):
        t=int(139+max(0,(486-x))**1.25*.32+max(0,x-496)**1.5*.22+2.2*np.sin(x*.45)+1.5*np.sin(x*.17))
        f=int(166+4*np.sin(x*.13)+2*np.sin(x*.37)+max(0,452-x)*1.1)
        for y in range(t,f):
            if x<494+(y-139)*.0+5*np.sin(y*.5)+max(0,y-146)*.9 or a[y,x,3]==0:a[y,x]=(150,122,158,255) if y<t+2 else (128,100,140,255) if (y-t)<7+4*np.sin(x*.3) else (112,86,128,255)
        a[f:,x]=(212,194,218,255) if False else fog;a[f:f+2,x]=(214,198,220,255)
    for x in range(20,95):
        y0=178+int(3*np.sin(x*.4));a[y0:,x]=fog
    for x in range(0,30):# meet the headland's fog across the seam
        k=a[160:,x,3]==0;a[160:,x][k]=fog
    return a
def city(a):# clean cloud where the split left holes, and cloud heaped against the towers' feet
    c=(171,157,196,255)
    for y in range(141,162):
        for x in range(296,331):
            if a[y,x,3] and not(a[y,x,2]>185):a[y,x]=c
    for x in range(345,512):
        t=int(178-6*abs(np.sin(x*.075+.4))-3*abs(np.sin(x*.19)));m=a[t:200,x];m[~((m[:,0]>195)&(m[:,2]>205))]=c;a[t:t+2,x]=(207,186,220,255)
    for x in range(0,46):
        t=int(178+x*.42+3*np.sin(x*.3));a[t:200,x]=c;a[t:t+2,x]=(207,186,220,255)
    return a
sv(ld('china','sky'),'sky-sfo.png')
for n in('bay','china','hills','fin'):
    if not os.path.exists(f'lay-{n}-near.png'):print('waiting',n);continue
    far=fill(ld(n,'far'),n in('hills','fin'));far={'bay':bay,'china':city}.get(n,lambda a:a)(far);sv(far,f'far-sfo-{n}.png');m=fill(ld(n,'middle'),n in('hills','fin'));sv(m.copy(),f'middle-sfo-{n}.png');sv(ld(n,'near'),f'near-sfo-{n}.png')
    if n=='bay':# open water: the same bay without the island and its lighthouse, for the levels that are out there
        s=m.copy();s[:181]=0
        T=lambda x:89-abs(x%118-59)
        src=s.copy()
        for x in range(90,415):s[181:240,x]=src[181:240,T(x-90+59)]
        sv(s,'middle-sfo-sea.png')
# Alcatraz's shore: two heaps of rock, darkened like the other near rows
o=np.zeros((288,512,4),np.uint8)
for f,x,k in(('rocks-2',30,1),('rocks-1',205,.8),('rocks-2',350,1)):
    r=np.array(Image.open(f+'.png').convert('RGBA'));r[r[:,:,3]<128]=0
    if f=='rocks-2' and x>200:r=r[:,::-1]
    ys=np.nonzero(r[:,:,3].any(1))[0];r=r[:ys[-1]+1];h,w=r.shape[:2];m=r[:,:,3]>0;c=r.copy();c[m,:3]=(r[m][:,:3]*np.array([.62,.56,.66])).astype(np.uint8);d=o[288-h:288,x:x+w];d[m]=c[m];d[m,3]=255
sv(o,'near-sfo-rocks.png')
