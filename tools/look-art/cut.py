"""Cutting and fitting PixelLab pictures for the painted look: see README.md here."""
from PIL import Image
import numpy as np,sys
def quant(a,n):
    m=a[:,:,3]>127;px=a[m][:,:3];i=Image.fromarray(px.reshape(1,-1,3)).quantize(n,Image.Quantize.MEDIANCUT,dither=0).convert('RGB');o=np.zeros_like(a);o[m,:3]=np.array(i)[0];o[m,3]=255;return o
def load(n):
    a=np.array(Image.open(n+'.png').convert('RGBA'));a[a[:,:,3]<128]=0;a[a[:,:,3]>0,3]=255;return a
def resz(a,h,xs=1.0):# rows to h, width scaled about the centre, canvas width kept
    H,W=a.shape[:2];yi=np.minimum((np.arange(h)+.5)*H/h,H-1).astype(int);xi=((np.arange(W)+.5-W/2)/xs+W/2);ok=(xi>=0)&(xi<W);o=a[yi][:,np.clip(xi.astype(int),0,W-1)].copy();o[:,~ok]=0;return o
def ext(a,need,lo,hi):# lengthen by repeating the rows that repeat best between lo and hi
    a=a.copy()
    while a.shape[0]<need:
        add=need-a.shape[0];best=None
        for p in range(6,min(hi-lo-3,add+8)+1):
            for y in range(lo,hi-p-2):
                e=np.abs(a[y:y+3].astype(int)-a[y+p:y+p+3].astype(int)).mean()+.25*abs(add-p if p>=add else 0)
                if best is None or e<best[0]:best=(e,p,y)
        _,p,y=best;a=np.concatenate([a[:y+p],a[y:]]);hi+=p
        if a.shape[0]>need:a=resz(a,need)
    return a
def band(a,spec):return np.concatenate([resz(a[y0:y1],h,xs) for y0,y1,h,xs in spec])
def body(a,frac=.75):
    m=a[:,:,3]>0;rows=[np.nonzero(r)[0] for r in m];ok=[r for r in rows if len(r)];x0=int(np.median([r[0] for r in ok]));x1=int(np.median([r[-1]+1 for r in ok]))
    ys=[y for y,r in enumerate(rows) if len(r) and r[-1]-r[0]>=frac*(x1-x0)];return [x0,ys[0],x1,ys[-1]+1]
def trim(a):
    i=Image.fromarray(a).getchannel('A').getbbox();return a[i[1]:i[3],i[0]:i[2]]
def big(a):# only the largest connected blob (stray clouds, neighbours)
    from collections import deque
    m=a[:,:,3]>0;lab=np.zeros(m.shape,int);best=(0,0);k=0
    for y,x in zip(*np.nonzero(m)):
        if lab[y,x]:continue
        k+=1;q=deque([(y,x)]);lab[y,x]=k;c=0
        while q:
            v,u=q.popleft();c+=1
            for dv in(-1,0,1):
                for du in(-1,0,1):
                    p,r=v+dv,u+du
                    if 0<=p<m.shape[0] and 0<=r<m.shape[1] and m[p,r] and not lab[p,r]:lab[p,r]=k;q.append((p,r))
        best=max(best,(c,k))
    a=a.copy();a[lab!=best[1]]=0;return a
def wins(n,a,b):
    x0,y0,x1,y1=b;r=a[max(0,y0):y1,x0:x1].astype(int);H,W=y1-y0,x1-x0;off=max(0,-y0)
    m=(r[:,:,0]>205)&(r[:,:,1]>135)&(r[:,:,2]<140)&(r[:,:,3]>0)
    if n in('biblioteca','olimpico','glassu','glassx','museo'):m[:]=0
    seen=np.zeros(m.shape,bool);o=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]:continue
        q=[(y,x)];seen[y,x]=1;P=[]
        while q:
            v,u=q.pop();P.append((v,u))
            for dv in range(-2,3):
                for du in range(-2,3):
                    p,s=v+dv,u+du
                    if 0<=p<m.shape[0] and 0<=s<m.shape[1] and m[p,s] and not seen[p,s]:seen[p,s]=1;q.append((p,s))
        ys=[p[0] for p in P];xs=[p[1] for p in P];w,h=max(xs)-min(xs)+1,max(ys)-min(ys)+1
        if len(P)>=9 and w>=3 and h>=4 and w<W*.6:o.append([round((min(xs)+w/2)/W,3),round((min(ys)+h/2+off)/H,3),round(w/W,3),round(h/H,3)])
    if len(o)<5:
        k=max(3,min(8,round(H/28)));o=[[c,round((i+.7)/(k+.6),3),.16,round(.5/k*.7,3)] for i in range(k) for c in(.22,.5,.78)]
    return o[:26]
