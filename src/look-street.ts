// The painted look's street hazards, dressing and warning marks (docs/PAINTED_LOOK.md). Drawing only: every shape is handed the game's own
// size and place, and nothing here changes one. Same flat colours and dark plum rim as the kaiju's effects (src/look-fx.ts).
import {paintGlow,paintShade,paintStone,rnd,sprout} from './look.ts';
import {RAMP,INK,puff,blob,paintPuddle} from './look-fx.ts';
import type {Hue} from './look-fx.ts';
type C2=CanvasRenderingContext2D;
const box=(ctx:C2,c:string,x:number,y:number,w:number,h:number)=>{if(w>0&&h>0){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}};
const shape=(ctx:C2,c:string,p:number[][],rim=0)=>{ctx.beginPath();p.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();if(rim){ctx.strokeStyle=INK;ctx.lineWidth=rim*2;ctx.lineJoin='round';ctx.stroke();ctx.lineWidth=1;}ctx.fillStyle=c;ctx.fill();};
// Something under pressure coming out of the street: H tall, w wide at its head. Stepped sides, a crown of spray, drops falling clear of it.
export function paintSpout(ctx:C2,h:Hue,x:number,g:number,H:number,w:number,time:number,seed:number){if(H<4)return;const A=RAMP[h],S=6,n=Math.max(1,Math.round(H/S));
 const half=(i:number)=>{const t=i/n;return w*(.2+.3*t*t)+Math.round(Math.sin(i*.9-time*22+seed)*1.4)*1.5;},sway=(i:number)=>Math.round(Math.sin(time*5-i*.25+seed)*2*i/n)*1.5;
 const pass=(c:string,k:number,out:number,top:number)=>{ctx.fillStyle=c;for(let i=0;i<n*top;i++){const a=half(i)*k+out;ctx.fillRect(x+sway(i)-a,g-(i+1)*S-(out?1:0),a*2,S+(out?2:.5));}};
 pass(A[0],1,2.5,1);pass(A[2],1,0,1);pass(A[3],.7,0,.97);pass(A[4],.38,0,.86);pass(A[5],.14,0,.7);
 // Slugs of it racing up the middle.
 for(let k=0;k<4;k++){const p=(time*2.6+k/4+seed)%1,i=Math.floor(p*n);box(ctx,A[5],x+sway(i)+(k%2?1:-1)*half(i)*.4-1.5,g-p*H,3,9);}
 for(let k=0;k<6;k++){const t=time*2.2+k/6+rnd(seed+k),p=t-Math.floor(t),d=(rnd(k*7+Math.floor(t))-.5)*2;puff(ctx,h,k%2?'hot':'red',k,p*3.6,x+sway(n)+d*w*(.3+.4*p),g-H+6+(p*p-.35*p)*40,w*(.95-.35*p));}
 for(let k=0;k<7;k++){const t=time*1.3+k/7+rnd(seed+k*3),p=t-Math.floor(t),d=(rnd(k*11+Math.floor(t))-.5)*2;blob(ctx,h,x+d*w*(.5+.9*p),g-H*(1-p*p)+4,2+2.5*rnd(k+seed),1.35);}
 for(const d of [-1,1])puff(ctx,h,'red',d+2,1+Math.sin(time*9+d),x+d*w*.42,g-5,w*.62);}
// An iron drain or manhole cover set in the street; lit is the glow leaking round its edge just before it goes.
export function paintGrate(ctx:C2,x:number,g:number,lit:string|null){box(ctx,INK,x-14,g-3,28,7);box(ctx,INK,x-11,g-4,22,9);box(ctx,lit??'#5d4a66',x-11.5,g-2,23,5);for(let k=-2;k<=2;k++)box(ctx,INK,x+k*4.4-1.2,g-2,2.4,5);box(ctx,lit?'#fff4c8':'#8a7390',x-9,g-3,18,1);}
// A crack the street is about to go down: jagged, with a lit lip, the acid showing through it. at gives the street's height.
export function paintFault(ctx:C2,a:number,z:number,at:(x:number)=>number,time:number,seed:number){const n=Math.max(4,Math.round((z-a)/16)),P:number[][]=[];for(let i=0;i<=n;i++){const x=a+(z-a)*i/n;P.push([x,at(x)+1+(i%2?6:0)+rnd(seed+i)*3]);}
 const line=(c:string,w:number,o:number)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='miter';ctx.beginPath();P.forEach(([x,y],i)=>i?ctx.lineTo(x,y+o):ctx.moveTo(x,y+o));ctx.stroke();ctx.lineWidth=1;};
 line(INK,8,0);line('#7a5570',2,-4);line(RAMP.acid[2],3.5,1);ctx.globalAlpha=.6+.4*Math.sin(time*4+seed);line(RAMP.acid[4],1.5,1);ctx.globalAlpha=1;
 P.forEach(([x,y],i)=>{if(i%3!==1)return;const d=rnd(seed+i*5)>.5?1:-1;box(ctx,INK,x,y+3,3,9);box(ctx,INK,x+d*3,y+10,3,6);});}
// The hole itself: earth walls down to an acid floor, the broken street hanging over both edges.
export function paintHole(ctx:C2,a:number,z:number,top:number,floor:number,camera:number,time:number,seed:number){paintStone(ctx,'soil',a,top,z-a,floor-top+4,camera);
 const g=ctx.createLinearGradient(0,top,0,floor);g.addColorStop(0,'rgba(24,10,34,.5)');g.addColorStop(1,'rgba(24,10,34,.1)');ctx.fillStyle=g;ctx.fillRect(a,top,z-a,floor-top);box(ctx,INK,a-2,top,4,floor-top);box(ctx,INK,z-2,top,4,floor-top);
 for(let x=a+8,i=0;x<z-20;x+=24,i++){const h=6+rnd(seed+i)*11,w=16+rnd(seed+i*3)*9;shape(ctx,'#6b4a5c',[[x,floor],[x+2,floor-h*.8],[x+w*.6,floor-h],[x+w,floor-h*.4],[x+w,floor]],2);box(ctx,'#a87a72',x+4,floor-h*.8,w*.4,2);}
 paintPuddle(ctx,'acid',a+3,floor-1,z-a-6,1,time,seed);
 for(const [ex,d] of [[a,1],[z,-1]] as const)for(let k=0;k<3;k++){const w=10-k*2,x=ex+d*k*9-(d<0?w:0),y=top-3+k*3+rnd(seed+k)*3;box(ctx,INK,x-2,y-2,w+4,12-k*2);box(ctx,'#5b4260',x,y,w,8-k*2);box(ctx,'#a57d86',x,y,w,2);}}
// The stadium's drain, split open: a torn pit hw either side of x, acid standing in it under what is left of the grating.
export function paintDrain(ctx:C2,x:number,g:number,hw:number,time:number){const D=58,S=4,at=(y:number)=>Math.round((hw+12)*Math.pow(Math.max(0,1-y/D),.75)/3)*3+(Math.floor(y/S)%2?3:0);
 for(let y=0;y<D;y+=S)box(ctx,INK,x-at(y)-3,g+y,at(y)*2+6,S+3);for(let y=0;y<D-6;y+=S)box(ctx,'#4a2f4a',x-at(y),g+y,at(y)*2,S);
 for(let y=10;y<D-10;y+=S){const w=at(y)*.86;box(ctx,y<14?RAMP.acid[4]:y<26?RAMP.acid[2]:RAMP.acid[1],x-w,g+y,w*2,S);}
 for(let k=0;k<4;k++){const t=time*.9+k/4,p=t-Math.floor(t);blob(ctx,'acid',x+(rnd(k*3+Math.floor(t))-.5)*hw*1.3,g+9-p*20,(2+3*rnd(k))*Math.sin(p*3.14)+.6);}
 for(const y of [3,20]){const w=at(y);box(ctx,INK,x-w,g+y-1,w*2,6);box(ctx,'#6d5a78',x-w,g+y,w*2,3);box(ctx,'#b49ab4',x-w,g+y,w*2,1);}
 for(let k=-2;k<=2;k++){const bx=x+k*hw*.38,l=k===1?9:20-Math.abs(k)*3;box(ctx,INK,bx-3,g+2,6,l+2);box(ctx,'#6d5a78',bx-1.5,g+3,3,l);}
 for(const d of [-1,1])for(let k=0;k<2;k++){const w=13-k*4,bx=x+d*(hw+11-k*13)-w/2;box(ctx,INK,bx-2,g-5+k*2,w+4,9);box(ctx,'#5f7a34',bx,g-3+k*2,w,5);box(ctx,'#94a848',bx,g-3+k*2,w,2);}}
// A raft of cooled lava on the flood: a dark slab, its top still lit while it is warm, splitting before it goes under.
export function paintRaft(ctx:C2,x:number,y:number,w:number,warm:number,split:boolean,seed:number){const P=[[x,y],[x+w,y],[x+w-6,y+11],[x+w*.74,y+18],[x+w*.5,y+12],[x+w*.24,y+17],[x+7,y+11]];shape(ctx,'#4a3148',P,2.5);box(ctx,'#7a5566',x+2,y,w-4,4);box(ctx,'#a87a72',x+3,y,w-6,1.5);
 for(let i=0;i<w/22;i++){const sx=x+8+i*22+rnd(seed+i)*8;box(ctx,'#321d38',sx,y+5,9,3);}
 if(warm>.02){const a=ctx.globalAlpha;ctx.globalAlpha=a*Math.min(1,.2+warm);for(let i=0;i<w/16;i++){const sx=x+5+i*16;if(sx>x+w-14)break;box(ctx,'#e2521c',sx,y-1,11,3);if(i%2)box(ctx,'#ffd45a',sx+2,y-1,6,1.5);}ctx.globalAlpha=a;}
 if(split)for(let n=1;n<5;n++){const cx=x+w*n/5;shape(ctx,'#ff9a2e',[[cx-2,y],[cx+3,y],[cx,y+6],[cx+3,y+10],[cx-3,y+7]],1.5);}}
// Cut-paper bunting: one flag, and the cord it hangs from.
const PAPER=[['#e2558f','#a02a68'],['#f7a53a','#b85a22'],['#3fa3a8','#1f5f74'],['#f8cf52','#b8802a'],['#9a5ab0','#5c2f7a'],['#e0643c','#94301f']];
export function paintCord(ctx:C2,ax:number,ay:number,mx:number,my:number,bx:number,by:number){for(const [c,w] of [[INK,3],['#b0707a',1]] as [string,number][]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mx,my,bx,by);ctx.stroke();}ctx.lineWidth=1;}
export function paintFlag(ctx:C2,x:number,y:number,i:number,sway:number){const [c,d]=PAPER[((i%6)+6)%6];x+=sway;box(ctx,INK,x-8,y-1,16,15);for(let k=0;k<3;k++)box(ctx,INK,x-8+k*5.5,y+13,5,5);box(ctx,c,x-6.5,y+.5,13,12.5);for(let k=0;k<3;k++)box(ctx,c,x-6.5+k*5.5,y+12,2.5,4);box(ctx,d,x-6.5,y+.5,13,2);
 box(ctx,'#fff0d0',x-2,y+4,4,4);box(ctx,'#fff0d0',x-5,y+9,2,2);box(ctx,'#fff0d0',x+3,y+9,2,2);box(ctx,d,x-.7,y+5.3,1.4,1.4);}
// A market awning slung between two stalls, striped, with a scalloped hem.
export function paintAwning(ctx:C2,x0:number,y0:number,x1:number,y1:number,sag:number,color:string,burn:boolean,time:number){const n=Math.max(3,Math.round((x1-x0)/14)),w=(x1-x0)/n,at=(k:number)=>y0+(y1-y0)*k/n+Math.sin(k/n*Math.PI)*sag;
 for(const rim of [true,false])for(let k=0;k<n;k++){const a=x0+w*k,ya=at(k),yb=at(k+1),o=rim?2.5:0;shape(ctx,rim?INK:k%2?'#ffe9c6':color,[[a-o,ya-5-o],[a+w+o,yb-5-o],[a+w+o,yb+6+o*.5],[a+w*.5,(ya+yb)/2+10+o],[a-o,ya+6+o*.5]]);if(!rim){ctx.globalAlpha=.3;shape(ctx,'#3a1440',[[a,ya+2],[a+w,yb+2],[a+w,yb+6],[a+w*.5,(ya+yb)/2+10],[a,ya+6]]);ctx.globalAlpha=1;}}
 if(burn)for(let k=0;k<n;k++){const t=time*1.8+rnd(k*5+x0),p=t-Math.floor(t);puff(ctx,'fire',k%2?'hot':'red',k,p*3.8,x0+w*(k+.5),at(k)-6-p*20,24-6*p);}}
// The great flag on its mast, folds running out along it: rows are its three bands.
export function paintBanner3(ctx:C2,x:number,y:number,w:number,h:number,time:number,taut=1){const n=14,s=w/n,at=(i:number)=>Math.round(Math.sin(time*3-i*.75)*6*taut*i/n/1.5)*1.5+i*i*.03,B=[['#2f8a5a','#1c5c4c'],['#ffeccd','#d9a58c'],['#d8482f','#8f2438']];
 for(let i=0;i<n;i++)box(ctx,INK,x+s*i-2.5,y+at(i)-2.5,s+5,h+5);
 for(let i=0;i<n;i++){const fold=Math.cos(time*3-i*.75)<-.25;for(let k=0;k<3;k++)box(ctx,B[k][fold?1:0],x+s*i,y+at(i)+k*h/3,s+.5,h/3+.5);}
 const m=Math.floor(n/2),r=h*.13;blob(ctx,'steel',x+w/2,y+at(m)+h/2,0,1);box(ctx,'#6d4a30',x+w/2-r,y+at(m)+h/2-r,r*2,r*2);box(ctx,'#c9803a',x+w/2-r*.6,y+at(m)+h/2-r*1.2,r*1.2,r*1.4);}
// The mast: x, y is its top-left corner, w wide and h tall (or lying down, w long).
export function paintPole(ctx:C2,x:number,y:number,w:number,h:number){const up=h>w;box(ctx,INK,x-2.5,y-2.5,w+5,h+5);box(ctx,'#a58a9c',x,y,w,h);if(up){box(ctx,'#ffe1c0',x,y,w*.35,h);box(ctx,'#6d5070',x+w*.7,y,w*.3,h);for(let k=y+60;k<y+h-20;k+=60)box(ctx,INK,x-1,k,w+2,2.5);}else{box(ctx,'#ffe1c0',x,y,w,h*.35);box(ctx,'#6d5070',x,y+h*.7,w,h*.3);for(let k=x+60;k<x+w-20;k+=60)box(ctx,INK,k,y-1,2.5,h+2);}
 const bx=up?x+w/2:x+w+3,by=up?y-5:y+h/2,r=(up?w:h)*.75;ctx.fillStyle=INK;ctx.beginPath();ctx.arc(bx,by,r+2.5,0,7);ctx.fill();ctx.fillStyle='#e89a35';ctx.beginPath();ctx.arc(bx,by,r,0,7);ctx.fill();box(ctx,'#ffe9a0',bx-r*.6,by-r*.6,r*.7,r*.7);}
// Stone steps: n courses, w wide at the top, each one wider by 12.
export function paintSteps(ctx:C2,x:number,g:number,w:number,h:number,n:number){for(let k=0;k<n;k++){const cw=w+(n-1-k)*12,y=g-(k+1)*h/n;box(ctx,INK,x-cw/2-2.5,y-2.5,cw+5,h/n+2.5);}for(let k=0;k<n;k++){const cw=w+(n-1-k)*12,y=g-(k+1)*h/n;box(ctx,'#96758a',x-cw/2,y,cw,h/n-1);box(ctx,'#e8bfa8',x-cw/2,y,cw,2.5);for(let q=x-cw/2+14+k*6;q<x+cw/2-4;q+=22)box(ctx,'#5d4260',q,y+3,1.5,h/n-4);}}
// A great cluster of crystal, k its health left: it cracks as it goes.
export function paintCluster(ctx:C2,x:number,g:number,w:number,h:number,k:number,time:number){paintShade(ctx,x,g,w*1.4);paintGlow(ctx,x,g-h*.45,h*.85,'pink',.5+.12*Math.sin(time*2.4));
 for(const [dx,z,s,f] of [[-.33,.66,0,1],[.34,.74,1,0],[-.16,.86,1,1],[.17,.6,0,0],[.02,1,0,0],[-.42,.36,1,0],[.44,.4,0,1]])sprout(ctx,'gem'+s,x+dx*w,g,h*z,1,!!f);
 if(k<.7){const n=k<.35?4:2;for(let i=0;i<n;i++){let cx=x+(rnd(i*7)-.5)*w*.6,cy=g-h*(.75-.14*i);ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy);for(let s=0;s<4;s++)ctx.lineTo(cx+=(s%2?-9:7),cy+=h*.07);ctx.stroke();ctx.lineWidth=1;}}}
// An axolotl, facing dir, its tail at sway.
export function paintAxolotl(ctx:C2,x:number,y:number,dir:number,sway:number){const q=(c:string,a:number,b:number,w:number,h:number)=>box(ctx,c,dir>0?x+a:x-a-w,y+b,w,h);
 for(const [c,o] of [[INK,1.8],['#e87f9c',0]] as [string,number][]){q(c,-19-o,sway-1.5-o,8+2*o,3+2*o);q(c,-13-o,sway*.5-2.5-o,8+2*o,5+2*o);q(c,-8-o,-3.5-o,14+2*o,7+2*o);q(c,5-o,-4.5-o,9+2*o,7.5+2*o);for(const g of [2,5.5]){q(c,g-o,-9-o,2+2*o,5+2*o);}q(c,-5-o,3-o,3+2*o,3+2*o);q(c,3-o,3-o,3+2*o,3+2*o);}
 q('#ffc0cc',-8,-3.5,13,2.5);q('#ffc0cc',5,-4.5,8,2.5);for(const g of [2,5.5])q('#d0386e',g,-9,2,4);q(INK,10,-2,2,2);}
// ---- Warning marks. Dark-rimmed, chunky and in the attack's own colour, so they read over anything. ----
// Where something lands: a ring on the street rx either side, a second one closing in on it as k goes 0..1.
export function paintZone(ctx:C2,h:Hue,x:number,y:number,rx:number,ry:number,k:number,time:number){const A=RAMP[h],b=Math.sin(time*16)>0,e=(r:number,c:string,w:number)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,rx*r,ry*r,0,0,7);ctx.stroke();},a0=ctx.globalAlpha;
 ctx.globalAlpha=a0*(b?.5:.3);ctx.fillStyle=A[2];ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();ctx.globalAlpha=a0;e(1,INK,8);e(1,b?A[4]:A[3],3.5);const c=.12+.88*(1-Math.min(1,k));if(c<.95){e(c,INK,6);e(c,A[5],2.5);}
 for(const d of [-1,1]){const p=[[x+d*(rx+5),y],[x+d*(rx+17),y-8],[x+d*(rx+17),y+6]];shape(ctx,b?A[5]:A[3],p,2.5);}ctx.lineWidth=1;}
// The stretch of street an attack will cover, hgt deep: chevrons running along it (dir), or bars where it goes both ways (dir 0).
export function paintLane(ctx:C2,h:Hue,x0:number,x1:number,y:number,hgt:number,dir:number,time:number,W:number){const A=RAMP[h],a=Math.max(-20,x0),z=Math.min(W+20,x1),S=26,a0=ctx.globalAlpha,b=Math.sin(time*14)>0;if(z<=a)return;
 ctx.globalAlpha=a0*.34;box(ctx,A[1],a,y-hgt,z-a,hgt);ctx.globalAlpha=a0;ctx.save();ctx.beginPath();ctx.rect(a,y-hgt-1,z-a,hgt+2);ctx.clip();const off=dir?((time*110*dir)%S+S)%S:0,o=x0-Math.floor((x0-a)/S)*S;
 for(let x=o-S*2+off;x<z+S;x+=S){const l=hgt*.5*(dir||0),p=[[x-l,y-hgt+1],[x+9-l,y-hgt+1],[x+9+l,y-hgt/2],[x+9-l,y-1],[x-l,y-1],[x+l,y-hgt/2]];shape(ctx,b?A[4]:A[3],p,1.5);}ctx.restore();
 for(const [q,g] of [[y-hgt-3,1],[y-1,0]]){box(ctx,INK,a,q,z-a,4);box(ctx,A[g?4:2],a,q+1,z-a,1.7);}}
// A line of sight: marching dashes from a to b; hard is a lock.
export function paintSight(ctx:C2,h:Hue,ax:number,ay:number,bx:number,by:number,time:number,hard:boolean){const A=RAMP[h],L=Math.hypot(bx-ax,by-ay);if(L<4)return;const dx=(bx-ax)/L,dy=(by-ay)/L,S=hard?13:18,l=hard?10:8,c=hard&&Math.sin(time*50)>0?A[5]:hard?A[3]:A[4];ctx.lineCap='butt';
 for(const [col,w,o] of [[INK,hard?7:6,1.5],[c,hard?3.5:2.5,0]] as [string,number,number][]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(let d=(time*60)%S;d<L-l;d+=S){ctx.moveTo(ax+dx*(d-o),ay+dy*(d-o));ctx.lineTo(ax+dx*(d+l+o),ay+dy*(d+l+o));}ctx.stroke();}ctx.lineWidth=1;}
// The fan a sweep will cross, between two edges out of (x, y).
export function paintFan(ctx:C2,h:Hue,x:number,y:number,ax:number,ay:number,bx:number,by:number,time:number){const A=RAMP[h],a0=ctx.globalAlpha;ctx.globalAlpha=a0*(.2+.1*Math.abs(Math.sin(time*14)));shape(ctx,A[2],[[x,y],[ax,ay],[bx,by]]);ctx.globalAlpha=a0;paintSight(ctx,h,x,y,ax,ay,time,false);paintSight(ctx,h,x,y,bx,by,time,false);}
// A cross-hair on a point.
export function paintSightEnd(ctx:C2,h:Hue,x:number,y:number,r:number,hot:boolean){const A=RAMP[h],c=hot?A[5]:A[3];for(const [col,w] of [[INK,6],[c,2.5]] as [string,number][]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();}ctx.lineWidth=1;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const cx=x+a*(r+3),cy=y+b*(r+3),w=a?9:4,hh=b?9:4;box(ctx,INK,cx-w/2-1.5,cy-hh/2-1.5,w+3,hh+3);box(ctx,c,cx-w/2,cy-hh/2,w,hh);}}
// A pointer at something: an outlined arrowhead, d the way it points.
export function paintArrow(ctx:C2,h:Hue,x:number,y:number,d:number,z:number,lit:boolean){const A=RAMP[h];shape(ctx,lit?A[4]:A[3],[[x+d*z,y],[x-d*z*.5,y-z],[x-d*z*.15,y],[x-d*z*.5,y+z]],2.5);}
// The way out: a post at the edge of the level and, once it is open, the arrow over it.
export function paintExit(ctx:C2,x:number,g:number,open:boolean,d:number){box(ctx,INK,x-2.5,g-92,10,94);box(ctx,open?'#e89a35':'#6d5a78',x,g-90,5,90);box(ctx,open?'#ffe9a0':'#94809e',x,g-90,1.7,90);for(let k=0;k<3;k++)box(ctx,INK,x-1,g-74+k*26,7,8);
 if(!open)return;const c=x+2,p=[[c-d*24,358],[c+d*4,358],[c+d*4,347],[c+d*25,365],[c+d*4,383],[c+d*4,372],[c-d*24,372]];shape(ctx,'#ff9a2e',p,3);box(ctx,'#ffe08a',Math.min(c-d*22,c+d*4),359.5,26,3);}
// Wings beating too fast to see: short chunky strokes flicking either side, w across.
export function paintBuzz(ctx:C2,x:number,y:number,w:number,time:number){const f=Math.floor(time*24);for(const d of [-1,1])for(let k=0;k<3;k++){const o=((f+k)%3)*5,l=w*(.16-.03*k),bx=x+d*w*(.36+.07*k)-(d<0?l:0),by=y-12+k*9-o;box(ctx,INK,bx-1.5,by-1.5,l+3,5);box(ctx,k%2?'#ff9a2e':'#ffe08a',bx,by,l,2);}}
