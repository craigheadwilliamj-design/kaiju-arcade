# Atom Rave S3 preview: draft strips + the game's plate glow and beams (RAVE_BEAMS_S3), timed like the game.
# Usage: python3 tools/atomotitan_s3_rave_preview.py DIR out.gif   (DIR holds ult-charge/roar/pound/settle.png)
import sys, math
from PIL import Image, ImageDraw
D=sys.argv[1]; out=sys.argv[2]
def strip(n):
    im=Image.open(f'{D}/ult-{n}.png').convert('RGBA'); h=im.height; c=im.width//256
    return [im.crop((i*256,0,i*256+256,h)) for i in range(c)]
S={n:strip(n) for n in ['charge','roar','pound','settle']}
FPS={'charge':18,'roar':16,'pound':12,'settle':12}
RAMP=[(0xb2,0x5f,0x9c),(0xd4,0x6f,0xae),(0xf2,0x91,0xca),(0xff,0xbe,0xdf)]
def plates(fr,lit):
    fr=fr.copy();p=fr.load();W,H=fr.size;on=[]
    for y in range(H):
        for x in range(W):
            r,g,b,a=p[x,y]
            if a and r>120 and r-g>45 and g<130 and b<100: on.append((x,y,x-y))
    if not on: return fr
    lo=min(v for *_,v in on);hi=max(v for *_,v in on)
    for x,y,v in on:
        u=(v-lo)/(hi-lo) if hi>lo else 0
        if u<=lit/5+1e-6:
            r,g,b,a=p[x,y];k=max(0,min(3,int(((r+g+b)/3-50)//45)));p[x,y]=RAMP[k]+(255,)
    return fr
BEAMS=[((92,150),-160,40,0,1,0),((100,137),-132,40,1.3,1,0),((112,124),-104,40,2.6,1,0),((125,113),-76,40,3.9,1,0),
       ((140,112),-48,40,5.2,1,0),((154,96),-65,70,.5,1.1,1),((50,168),170,35,2,.9,0)]
CW,CH,OX,OY,Z=400,270,90,40,2   # frame-space canvas, frame origin, zoom
DT=1/25;DUR=2.4;CHG=.5
roarD=len(S['roar'])/16;imp=3/16;setD=len(S['settle'])/12
frames=[]
def bg():
    c=Image.new('RGBA',(CW,CH),(236,226,198,255));d=ImageDraw.Draw(c)
    d.rectangle((0,OY+186,CW,CH),fill=(70,74,80,255));return c
t=-.4
while t<DUR+.5:
    c=bg();glow=0;beams=False
    if t<0: fr=S['charge'][0];
    elif t<CHG: fr=S['charge'][min(8,int(t*18))];glow=math.ceil(min(1,t/CHG)*5)
    else:
        el=t-CHG;glow=5
        if t>=DUR-setD: fr=S['settle'][min(4,int((t-(DUR-setD))*12))] if t<DUR else S['settle'][-1];glow=5 if t<DUR else 0
        elif el<roarD: fr=S['roar'][min(3,int(el*16))]
        else: fr=S['pound'][int((el-roarD)*12)%4]
        beams= el>=imp and t<DUR-setD
    img=plates(fr,glow) if glow else fr
    if beams:
        d=ImageDraw.Draw(c);tt=t-CHG-imp
        for (px,py),base,amp,ph,spd,jaw in BEAMS:
            a=math.radians(base+amp*math.sin(tt*8*spd+ph));dx,dy=math.cos(a),math.sin(a);L=700
            ox,oy=OX+px,OY+py;ex,ey=ox+dx*L,oy+dy*L;nx,ny=-dy,dx;R=(15 if jaw else 9)/2*142/120*1.2
            for k,col in [(1.35,'#b25f9c'),(1,'#d46fae'),(.7,'#f291ca'),(.35,'#ffbedf')]:
                q=max(.8,R*k*(.88+.12*math.sin(t*57+k*7+px)))
                d.polygon([(ox+nx*q,oy+ny*q),(ex+nx*q,ey+ny*q),(ex-nx*q,ey-ny*q),(ox-nx*q,oy-ny*q)],fill=col)
                d.ellipse((ox-q*1.25,oy-q*1.25,ox+q*1.25,oy+q*1.25),fill=col)
    c.alpha_composite(img,(OX,OY))
    if beams:   # beams sit in front of the plates like the game draws them? redraw origins on top
        pass
    if DUR-setD<=t<DUR-setD+.45:   # the flare
        f=t-(DUR-setD);p=min(1,f/.12);fade=1 if f<.12 else 1-(f-.12)/.33
        o=Image.new('RGBA',(CW,CH));d=ImageDraw.Draw(o);x,y=OX+120,OY+120;r=200*p
        for rr,col in [(r,(242,145,202,int(190*fade))),(r*.6,(255,190,223,int(255*fade))),(r*.3,(255,255,255,int(255*fade)))]:
            d.ellipse((x-rr,y-rr,x+rr,y+rr),fill=col)
        c.alpha_composite(o)
    frames.append(c.resize((CW*Z,CH*Z),Image.NEAREST).convert('RGB').quantize(96));t+=DT
c=Image.new("RGB",(4*300,2*202))
for j,i in enumerate([8,14,20,22,26,34,50,62]): c.paste(frames[i].convert("RGB").resize((300,202)),((j%4)*300,(j//4)*202))
c.save(out+".png")
frames[0].save(out,save_all=True,append_images=frames[1:],duration=40,loop=0)
print(len(frames))
