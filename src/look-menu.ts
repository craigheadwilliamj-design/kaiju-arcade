// The painted look's menus (docs/PAINTED_LOOK.md): the picture behind the main menus and the City Conquered screen. The kaiju stands on what
// is left of a street, facing the panel. Drawing only.
import {setLookLevel,paintBackdrop,paintStreet,paintEmbers,paintBurn,paintGroundFire,paintGlow,paintLump,paintFinish,paintShade,contactShadow,litSprite,rnd} from './look.ts';
import type {Light} from './look.ts';
import {INK,puff} from './look-fx.ts';
import {paintCluster} from './look-street.ts';
type C2=CanvasRenderingContext2D;
const Z=.6,W=1600,G=742,HX=1190;// world px: the width in view, the street line, the heap's middle
// The heap's top: flat under the feet, then down 140 px of slope either side, in the art's own steps.
const rise=(x:number,w:number,h:number)=>{const s=(w-Math.abs(x-HX))/140;return s<=0?0:s>=1?h:Math.round(h*s*(.92+.08*Math.sin(x*.05))/4)*4;};
// kaiju(c) draws it with its feet at 0,0, facing the panel, tall and wide in world px; stance is how far its feet reach either side of HX; won is the City Conquered picture.
export function paintMenu(ctx:C2,time:number,won:boolean,tall:number,wide:number,stance:number,kaiju:((c:C2)=>void)|null){setLookLevel(0,won?2:1);ctx.save();ctx.scale(Z,Z);
 if(!paintBackdrop(ctx,W,0,G,0,0)){ctx.restore();return false;}
 const fires:[number,number,number][]=won?[[90,600,1.9],[330,650,1.5],[560,560,2.1],[800,640,1.6],[1010,585,1.7],[1450,610,2.2]]:[[90,610,1.5],[800,630,1.5],[1470,600,1.8]];
 for(const [x,y,z] of fires){paintGlow(ctx,x,y-20,150*z,'shot',.34+.05*Math.sin(time*7+x));ctx.save();ctx.translate(x,y);ctx.scale(z,z);paintBurn(ctx,-24,0,48,1,time*.8,x*.01);ctx.restore();}
 paintStreet(ctx,W,G,0,540/Z);
 const w=Math.max(won?190:150,stance+16)+140,h=won?92:64;
 // The heap: a dark rim, slabs of it stacked in courses, the lit edge along its top.
 for(const [o,c] of [[5,INK],[0,'#4a3048']] as [number,string][]){ctx.fillStyle=c;for(let x=HX-w;x<HX+w;x+=8){const r=rise(x,w,h);if(r>0)ctx.fillRect(x-o,G-r-o,8+2*o,r+22+o);}}
 for(let row=0;row<Math.ceil(h/17);row++)for(let x=HX-w+14+(row%2)*17,i=0;x<HX+w-16;x+=34,i++){const y=G+6-row*17;if(G-rise(x,w,h)>y-13)continue;const s=rnd(row*31+i),q=['#6b4a5c','#5b3f58','#7d5668','#523850'][Math.floor(s*4)];ctx.fillStyle=INK;ctx.fillRect(x-15,y-8,30+s*6,17);ctx.fillStyle=q;ctx.fillRect(x-13,y-6,26+s*6,12);ctx.fillStyle='#a87a72';ctx.fillRect(x-13,y-6,26+s*6,2.5);}
 ctx.fillStyle='#e08a58';for(let x=HX-w;x<HX+w;x+=8){const r=rise(x,w,h);if(r>8)ctx.fillRect(x,G-r,8,3);}
 for(let i=0;i<15;i++){const x=HX+(rnd(i*3)-.5)*w*2.3;paintLump(ctx,x,G-rise(x,w,h)-2,15+rnd(i)*17,i%3?'#7d5668':'#94686e',rnd(i*7)*3,i);}
 // Girders sticking out of it.
 for(const [dx,l,a] of [[100-w,104,-1.12],[w-114,120,-1.9],[w-58,74,-1.05]]){const x=HX+dx;ctx.save();ctx.translate(x,G-rise(x,w,h)+12);ctx.rotate(a);ctx.fillStyle=INK;ctx.fillRect(0,-8,l+3,16);ctx.fillStyle='#8a5566';ctx.fillRect(0,-5,l,10);ctx.fillStyle='#e0956a';ctx.fillRect(0,-5,l,2.5);ctx.fillStyle=INK;for(let k=14;k<l-6;k+=20)ctx.fillRect(k,-1.5,9,4);ctx.restore();}
 paintCluster(ctx,1520,G+6,104,150,1,time);if(won)paintCluster(ctx,905,G+8,70,92,1,time+2);
 const F=G-h;
 if(kaiju){if(won)paintGlow(ctx,HX,F-tall*.5,tall*1.15,'shot',.4+.05*Math.sin(time*2));contactShadow(ctx,HX,F,Math.min(wide,w*1.3),0);
  const lights:Light[]=[{x:HX+320,y:G-60,r:420,a:.8},{x:HX-330,y:G-40,r:380,a:.6},{x:1520,y:G-70,r:230,a:.7,c:'gem'}],bx=Math.max(wide*1.4,300);
  litSprite(ctx,'menu',c=>{c.translate(HX,F);kaiju(c);},HX-bx,F-tall-40,bx*2,tall+90,lights,0);}
 paintGroundFire(ctx,HX-w+30,G+8,130,1,time,3);paintGroundFire(ctx,Math.min(1400,HX+w-95),G+10,90,1,time,9);if(won)paintGroundFire(ctx,640,G+8,180,1,time,5);
 for(let i=0;i<4;i++){const t=time*.22+i/4,p=t-Math.floor(t);ctx.globalAlpha=.8*(1-p);puff(ctx,'fire','red',i,1+p*2.9,1400+Math.sin(i*2+Math.floor(t))*40+p*70,G-20-p*250,50+60*p);}ctx.globalAlpha=1;
 paintEmbers(ctx,W,G,0,time);ctx.restore();paintFinish(ctx);return true;}
