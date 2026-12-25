"""Cuts and fits New York's street fronts. python3 pack.py preview.png draws them at game proportions. Packing into the game's sheet comes next (see ../sfo/pack.py)."""
import sys
import numpy as np
from PIL import Image
sys.path.insert(0,'..')
from cut import *
INK=(43,18,40,255);OUT={}
def front(n,f,W,H,fill=None,lo=.25,hi=.72,n_col=24):# W x H world px; fill: wall colour for holes the background remover left
    a=trim(load(f) if fill else big(load(f)));b=body(a);a=a[:,b[0]:b[2]];top=b[1];w=a.shape[1]
    if fill:
        t=a[top+1:,:,3]==0;a[top+1:][t]=(*fill,255)
    for x in(0,-1):a[top:,x][a[top:,x,3]>0]=INK
    need=round(w*H/W);h=a.shape[0]-top
    c=ext(a[top:],need,int(h*lo),int(h*hi)) if need>h*1.08 else resz(a[top:],need)
    OUT[n]=(quant(np.concatenate([a[:top],c]),n_col),(0,top,w,top+need),W,H)
front('brown','brown-2',112,210);front('tene','tene-2',112,210);front('bodega','bodega-2',134,179);front('castlow','castlow-2',134,179)
front('theatre','theatre-2',134,179,(176,92,70));front('cast','cast-2',157,336,(150,170,160));front('walk','walk-2',157,336);front('federal','federal-3',157,336,(150,146,150))
front('loft','loft-3',182,462);front('apt','apt-2',182,462,(166,84,70));front('glassh','glasshr-1',182,462,(70,34,56))
front('bankt','bankt-3',210,588,(214,200,186));front('glasst','glassr-2',210,588)
front('deco','deco-3',185,728);front('brickt','brickt-3',185,728,(176,82,62));front('glassx','glassr-3',246,980);front('decox','deco-1',246,1064)
front('bankx','bankt-3',286,1260,(214,200,186));front('brickx','brickt-3',286,1260,(150,92,72))
if __name__=='__main__' and sys.argv[1:]:
    k=.62;S=[(n,*v) for n,v in OUT.items()];o=Image.new('RGB',(sum(int(s[3]*k)+14 for s in S)+10,820),(134,176,202));x=8
    for n,a,b,W,H in S:
        z=W*k/b[2];i=Image.fromarray(a);i=i.resize((round(i.width*z),round(i.height*z)),0);o.paste(i,(x,812-i.height),i);x+=int(W*k)+14
    o.save(sys.argv[1]);print(o.size)
