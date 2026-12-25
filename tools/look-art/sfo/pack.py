"""Cuts, fits and packs the pictures into public/assets/look/city-sfo.png, and writes their places into src/look.ts.\npython3 pack.py draws P1.png (fronts) and P2.png (pieces) to look at; python3 pack.py save installs. A city needs its own version of this."""
import re,sys,json,os
import numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,'..')
from cut import *
ROOT='../../../'
INK=(43,18,40,255)
OUT={};FR=set();MISS=[]
def get(f,blob=True):
    a=load(f);return trim(big(a)) if blob else trim(a)
def crop(a,x0,y0,x1,y1):return a[y0:y1,x0:x1].copy()
def edge(a):# a cut facade gets its outline back
    a[:,0]=INK;a[:,-1]=INK;return a
def sq(a,f=.75):# drop stray columns left and right of the body, fill see-through corners
    b=body(a,f);a=a[:,b[0]:b[2]];return a,(0,b[1],b[2]-b[0],a.shape[0])
def front(n,f,asp,lo=.2,hi=.75,tint=None,cut=None,stretch=1.12,fill=None):
    try:a=get(f)
    except FileNotFoundError:MISS.append(f);return
    if cut:a=crop(a,*cut)
    a,b=sq(a);w=b[2]
    if cut:a=edge(a)
    if fill:
        t=a[b[1]+2:,:,3]==0;a[b[1]+2:][t]=(*fill,255);a=edge(a)
    need=round(w*asp)
    have=b[3]-b[1]
    if need>have*stretch:
        c=ext(a[b[1]:],need,int(have*lo),int(have*hi));a=np.concatenate([a[:b[1]],c]);b=(0,b[1],w,b[1]+need)
    if tint:
        m=(a[:,:,3]>0)&~((a[:,:,0]>200)&(a[:,:,2]<150));c=a[m][:,:3].astype(float);c=c*np.array(tint);a[m,:3]=np.clip(c,0,255)
    OUT[n]=(a,b);FR.add(n)
R=lambda w,h:h/(w-7)
front('vica','vica-1',R(112,210));front('vicb','vicb-2',R(112,210));front('vicc','vicc-2',R(112,210));front('vicd','vica-2',R(112,210))
front('wida','wida-2',R(134,179));front('widb','widb-1',R(134,179));front('widc','widb-3',R(134,179))
front('edwa','edwa-1',R(157,336));front('edwb','edwb-2',R(157,336));front('edwc','edwb-1',R(157,336),fill=(186,150,176))
front('hota','hota-1',R(182,462));front('hotc','hota-2',R(182,462));front('hotb','hotb-2',R(210,588));front('hotd','hota-1',R(210,588),tint=(.82,.95,1.12))
front('towa','towar-4',R(151,728));front('towb','towbr-4',R(151,728))
front('slaa','towbr-4',R(90,644),tint=(.72,1.02,.98),cut=(20,0,62,400));front('slab','towar-4',R(90,644),tint=(1.12,.92,1.0),cut=(16,0,60,400))
front('store','store-1',R(238,350));front('storeb','storeb-1',R(238,350))
front('chia','chia-1',R(112,210));front('chib','chib-2',R(112,210));front('chif','chib-1',R(112,210))
front('chic','chic-3',R(134,179));front('chid','chid-3',R(134,179));front('chig','chic-2',R(134,179));front('chih','chid-1',R(134,179))
front('chie','chie-1',R(157,336));front('chij','chie-3',R(157,336));front('pris','pris-2',R(112,210));front('prisb','pris-3',R(112,210))
front('choc','choc-1',R(210,588));front('crab','crab-1',R(112,210));front('mint','mint-1',R(157,336))
def mark(n,a,W,H,x=None):# body box: W x H world px over the picture's columns x, standing on its foot
    x0,x1=x or (0,a.shape[1]);k=(x1-x0)/W;OUT[n]=(a,(x0,round(a.shape[0]-H*k),x1,a.shape[0]));FR.add(n)
def tryit(f):
    try:f()
    except FileNotFoundError as e:MISS.append(e.filename)
def cupid():a=trim(big(load('cupidr-1')));mark('cupid',a,259,700)
def arch():
    a=get('dgater-2');b=a.shape[1];need=round(b*525/259*1.02);leg=a.shape[0]-22
    c=ext(a,need,95,leg) if need>a.shape[0] else a;mark('dgate',c,259,700)
def grace():
    a=get('grace-2');m=a[:,:,3]>0;c=a[m][:,:3].astype(float)*[1.18,1.08,1.16]+8;a[m,:3]=np.clip(c,0,255);need=round(a.shape[1]*700/259);a=ext(a,need,60,130) if need>a.shape[0] else resz(a,need);mark('grace',a,259,700)
def pagoda():a=get('pagoda-3');a=resz(a,round(a.shape[1]*700/259));mark('pagoda',a,259,700)
def wclock():
    a=get('wclock-2');b=body(a);top=b[1];w=a.shape[1];need=round(w*700/259);c=ext(a[top:],need,130,235);mark('wclock',np.concatenate([a[:top],c]),259,700)
def navy():
    a=get('navy-2');w=a.shape[1];rows=(a[:,:,3]>0).sum(1);top=int(np.argmax(rows>w*.72));need=round(w*700/259);c=ext(a[top:],need,110,a.shape[0]-top-10);mark('navy',np.concatenate([a[:top],c]),259,700)
def corp():
    a=get('corp-1');rows=(a[:,:,3]>0).sum(1);w=a.shape[1];top=int(np.argmax(rows>w*.93));need=round(w*700/259);c=ext(a[top:],need,20,a.shape[0]-top-5) if a.shape[0]-top<need else a[top:top+need];up=a[:top];k=max(1,round(97/259*w));up=resz(up,k);mark('corp',np.concatenate([up,c]),259,700)
def hall():
    a=get('cityhall-1');n=a.shape[0];w=a.shape[1];k=w/259;s=int(np.argmax((a[:,:,3]>0).sum(1)>w*.97));lo=round(434*k);hi=round(266*k)
    c=a[s:];c=ext(c,lo,int(c.shape[0]*.45),int(c.shape[0]*.9));mark('hall',np.concatenate([resz(a[:s],hi+6,.8),c]),259,700)
def column():
    a=get('column-1');w=112;k=w/259;H=round(700*k);s=trim(a[90:200,14:-14]);sw=s.shape[1];half=s[:,:sw//2] if sw//2>=w//4 else s
    u=np.concatenate([half,half[:,::-1]],1);uw=u.shape[1];xi=((np.arange(w)-w/2)+uw/2+uw*4).astype(int)%uw;ys=np.arange(H)%s.shape[0];tile=u[ys][:,xi].copy();t=tile[:,:,3]==0;tile[t]=(214,200,190,255)
    f=np.array([(150,136,150,255),(206,192,190,255),(226,212,204,255)],np.uint8)
    for r,(y0,y1) in enumerate(((H-40,H-26),(H-26,H-12),(H-12,H))):
        tile[y0:y1]=f[2 if r==0 else 1];tile[y0:y0+1]=INK;tile[y1-3:y1]=f[0]
        for x in range((r%2)*9,w,18):tile[y0:y1,x]=INK
    tile[H-30:,46:66]=INK;tile[H-28:,48:64]=(92,48,70,255);tile[H-28:,55:57]=INK;tile[H-26:H-14,50:54]=(255,206,110,255);tile[H-26:H-14,58:62]=(255,206,110,255)
    o=np.zeros((H+12,w,4),np.uint8);c=w/2
    def top(x):return H*(1-(.7+.3*x/c)) if x<=c else H*(.15*(x-c)/(w-c))
    for x in range(w):
        t=int(top(x));o[12+t:,x]=tile[t:,x];o[12+t:12+t+2,x]=INK;o[12+t+2:12+t+6,x]=(236,186,92,255);o[12+t+6:12+t+7,x]=INK
    for x in(0,1,w-2,w-1):t=int(top(x));o[12+t:,x]=INK
    o[0:14,55:57]=(236,186,92,255);o[0:14,54]=INK;o[0:14,57]=INK;mark('column',o,259,700)
for f in(cupid,arch,grace,pagoda,wclock,navy,corp,hall,column):tryit(f)
def piece(n,f,cut=None,fl=False,blob=True,keep=None):
    try:a=get(f,blob)
    except FileNotFoundError:MISS.append(f);return
    if cut:a=trim(crop(a,*[c if c is not None else d for c,d in zip(cut,(0,0,a.shape[1],a.shape[0]))]))
    if fl:a=a[:,::-1].copy()
    OUT[n]=(a,(0,0,a.shape[1],a.shape[0]))
for n,f in {'clocktgt':'clock-2','pyramid':'pyramidr-1','power':'power-3','cell':'cell-1','light':'light-3','wtower':'wtower-3','hangar':'hangar-1','shed':'shed-2','boathouse':'boathouse-1','bunker':'bunker-1','cliff':'cliff-1','garage':'garage-1',
 'gtower':'gtower-2','carousel':'carousel-1','hotdog':'hotdog-1','tbooth':'tbooth-1','cable':'cable-2','fcar':'fcar-2','trolley':'trolley-2','fboat':'fboat-1','tship':'tship-1','cargo':'cargo-1','cutter':'cutter-1','carrier':'carrier-1','gunboat':'gunboat-1','destroyer':'destroyer-1','palm':'palm-2','lion':'lion-1','fire':'fire-1','crabsign':'crabsign-1','ptree':'ptree-2','armory':'armory-1','subst':'subst-2'}.items():piece(n,f)
piece('ferry','ferry-1',blob=False)
def fix(n,f):
    if n in OUT:OUT[n]=f(*OUT[n])
def subf():
    a=load('sub-2')[:,:]
    b=a[:, 57:].copy();ys=np.nonzero((b[:,:,3]>0).any(1))[0];b=b[ys[0]:36+0];b=trim(b);
    return b
b=subf();b[-1][b[-1][:,3]>0]=INK;OUT['sub']=(b,(0,0,b.shape[1],b.shape[0]))
f=OUT['ferry'][0];t=f[:,:,3]==0;f[t]=(214,186,178,255);f[14:16][t[14:16]]=(240,212,190,255);f[48:52][t[48:52]]=(168,136,150,255);f=edge(f);OUT['ferry']=(f,(0,0,f.shape[1],f.shape[0]))
g=OUT['garage'][0];OUT['garage']=(edge(g),(0,0,g.shape[1],g.shape[0]))
for n in OUT:a,b=OUT[n];OUT[n]=(quant(a.copy(),30 if a.shape[0]*a.shape[1]>6000 else 20),tuple(int(v) for v in b))
def sheet(names,out,z=2,MX=1900):
    o=Image.new('RGB',(MX,4000),(150,130,165));d=ImageDraw.Draw(o);x=y=m=0
    for n in names:
        a,b=OUT[n];i=Image.fromarray(a);i=i.resize((i.width*z,i.height*z),0)
        if x+i.width>MX:x=0;y+=m+16;m=0
        o.paste(i,(x,y+12),i);d.text((x,y),f'{n} {a.shape[1]}x{a.shape[0]}',fill=(255,255,255));d.rectangle((x+b[0]*z,y+12+b[1]*z,x+b[2]*z,y+12+b[3]*z),outline=(0,255,255));x+=i.width+8;m=max(m,i.height)
    o.crop((0,0,MX,y+m+14)).save(out)
def save():
    D=ROOT+'public/assets/look/';W=1024;x=y=hh=0;pos={}
    for n in sorted(OUT,key=lambda n:-OUT[n][0].shape[0]):
        h,w=OUT[n][0].shape[:2]
        if x+w>W:x=0;y+=hh+1;hh=0
        pos[n]=(x,y,w,h);x+=w+1;hh=max(hh,h)
    s=Image.new('RGBA',(W,y+hh))
    for n,p in pos.items():s.paste(Image.fromarray(OUT[n][0]),p[:2])
    s.save(D+'city-sfo.png',optimize=True);print(s.size,os.path.getsize(D+'city-sfo.png'))
    C='const SFO_CELLS:Record<string,[Cell,Cell]>={'+','.join(f"{n}:[[{','.join(map(str,p))}],[{','.join(map(str,OUT[n][1]))}]]" for n,p in pos.items())+'};'
    WN={n:wins(n,*OUT[n]) for n in sorted(FR) if n in OUT};f=ROOT+'src/look.ts';t=open(f).read();t=re.sub(r'const SFO_CELLS:.*\n',lambda m:C+'\n',t,count=1);i=t.index('/*sfo*/')+7
    open(f,'w').write(t[:i]+','.join(f"{k}:{json.dumps(v,separators=(',',':'))}" for k,v in WN.items())+','+t[t.index('/*mex*/'):])
print('missing',MISS)
if __name__=='__main__':
    F=[n for n in OUT if n in FR];sheet(F,'P1.png');sheet([n for n in OUT if n not in FR],'P2.png')
    if len(sys.argv)>1:save()
