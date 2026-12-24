// The painted look's kaiju effects (docs/PAINTED_LOOK.md): beams, acid, venom, kelp, missiles. Drawing only: every shape is sized from the
// game's own hit shape, and nothing here changes one. The puffs, stars and crystals are attacks.png recoloured, so they match the fire.
import {ATK,artOf,atk,fx,rnd,paintGlow} from './look.ts';
type C2=CanvasRenderingContext2D;
export type Hue='fire'|'gem'|'acid'|'venom'|'kelp'|'foam'|'steel';
export const INK='#24122c';
// Dark rim to pale core. The first is the outline.
export const RAMP:Record<Hue,string[]>={fire:['#4a1230','#a8281f','#e2521c','#ff9a2e','#ffd45a','#fff4c8'],gem:['#4a1540','#8e2f6e','#cf4f97','#f287c4','#ffc4e2','#fff4fb'],
 acid:['#1d2a1c','#3f6a1a','#6fa01e','#9bd62a','#d8f25a','#f8ffd4'],venom:['#2a1038','#5a1f7a','#8a2fc0','#b94ff0','#e49aff','#fff0ff'],
 kelp:['#1a2418','#34501f','#567a24','#8fa82e','#c9cc4a','#f4f0a8'],foam:['#1c2a4a','#2a5f92','#4a9fd0','#8fd6f0','#d4f4ff','#ffffff'],steel:['#1f1c34','#45587c','#7391b4','#a9c6e0','#dcebf6','#ffffff']};
const rgb=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
// attacks.png's star and puff rows in another hue, made once.
const TOP=448,STAR=112,PUFF=128,sheets=new Map<Hue,HTMLCanvasElement|null>();
function sheet(h:Hue){let c=sheets.get(h);if(c!==undefined)return c;const im=artOf(ATK);if(!im)return null;c=null;try{const s=document.createElement('canvas');s.width=im.width;s.height=STAR+PUFF*2;const g=s.getContext('2d',{willReadFrequently:true})!;
  g.drawImage(im,0,TOP,im.width,STAR,0,0,im.width,STAR);g.drawImage(im,0,938,im.width,PUFF*2,0,STAR,im.width,PUFF*2);const d=g.getImageData(0,0,s.width,s.height),p=d.data,R=RAMP[h].map(rgb);
  for(let i=0;i<p.length;i+=4){if(p[i+3]<8)continue;const l=(p[i]*.35+p[i+1]*.55+p[i+2]*.1)/255,k=l<.16?0:l<.3?1:l<.45?2:l<.62?3:l<.82?4:5;[p[i],p[i+1],p[i+2]]=R[k];}g.putImageData(d,0,0);c=s;}catch{}sheets.set(h,c);return c;}
// One puff: tone 'red' is the dark one, 'hot' the pale; v picks its shape (0..2), wear how far it has crumbled (0..3). size is its full width.
export function puff(ctx:C2,h:Hue,tone:'red'|'hot',v:number,wear:number,x:number,y:number,size:number){const f=((v%3)+3)%3*4+Math.max(0,Math.min(3,Math.floor(wear)));if(size<1)return;if(h==='fire'){atk(ctx,tone,f,x,y,size,size);return;}
 const im=sheet(h);if(im)ctx.drawImage(im,f*PUFF,STAR+(tone==='hot'?PUFF:0),PUFF,PUFF,x-size/2,y-size/2,size,size);}
export function paintStar(ctx:C2,h:Hue,p:number,x:number,y:number,size:number){const im=sheet(h),f=Math.min(4,Math.floor(p*5));if(im&&f>=0)ctx.drawImage(im,f*112,0,112,112,x-size/2,y-size/2,size,size);}
function shard(ctx:C2,h:Hue,x:number,y:number,z:number,a:number){const c=Math.cos(a),s=Math.sin(a),p=(k:number,col:string)=>{ctx.fillStyle=col;ctx.beginPath();for(const [u,v] of [[2,0],[0,.8],[-1.4,0],[0,-.8]])ctx.lineTo(x+(u*c-v*s)*z*k,y+(u*s+v*c)*z*k);ctx.fill();};p(1.55,RAMP[h][0]);p(1,RAMP[h][4]);p(.5,RAMP[h][5]);}
const disc=(ctx:C2,x:number,y:number,r:number,c:string)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();};

// A beam: flat bands from a dark rim to a pale core, in chunks that race along it. r is the game's half-width; the outline sits just outside it.
export function paintRay(ctx:C2,h:Hue,x:number,y:number,dx:number,dy:number,len:number,r:number,time:number,stop:boolean,mouth=1){if(len<=0||r<=.4)return;const R=RAMP[h],S=Math.max(12,r*1.6),run=time*900,shift=run%S,id=Math.floor(run/S);
 ctx.save();ctx.transform(dx,dy,-dy,dx,x,y);
 for(const [k,c,add] of [[1.12,R[0],3],[1.12,R[2],0],[.84,R[3],0],[.52,R[4],0],[.24,R[5],0]] as [number,string,number][]){ctx.fillStyle=c;for(let i=-1,s=shift-S;s<len;s+=S,i++){const a=Math.max(0,s),b=Math.min(len,s+S);if(b<=a)continue;
   const q=Math.max(1,Math.round(r*k*(.86+.22*rnd((i-id)*3.7)))+add);ctx.fillRect(a,-q,b-a+.6,q*2);}}
 ctx.restore();
 for(let i=0,n=Math.min(12,Math.floor(len/70));i<n;i++){const t=time*2.2+rnd(i*7),p=t-Math.floor(t),d=(i+rnd(i+Math.floor(t)*3))*len/n,o=(i%2?1:-1)*r*(1.3+1.6*p);shard(ctx,h,x+dx*d-dy*o,y+dy*d+dx*o,(2.2+r*.12)*(1-p),Math.atan2(dy,dx));}
 const f=Math.floor(time*22);if(mouth){puff(ctx,h,'red',f,0,x,y,r*4.4*mouth);puff(ctx,h,'hot',f+1,0,x,y,r*3.2*mouth);}
 if(!stop)return;const ex=x+dx*len,ey=y+dy*len;for(let i=0;i<5;i++){const t=time*3.4+i/5,p=t-Math.floor(t),a=Math.atan2(-dy,-dx)+(rnd(i+Math.floor(t)*5)-.5)*2.6;puff(ctx,h,i%2?'hot':'red',i,p*4,ex+Math.cos(a)*r*(1+3.4*p),ey+Math.sin(a)*r*(1+3.4*p)-p*8,r*(3.2-1.2*p));}
 puff(ctx,h,'hot',f,0,ex,ey,r*3.6);}
// A blast that fills radius R: rings of puffs, dark at the edge and white-hot in the middle. grow 0..1 as it swells, wear 0..1 as it breaks up.
export function paintBlast(ctx:C2,h:Hue,x:number,y:number,R:number,grow:number,wear:number,time:number){if(wear>=1)return;const r=R*(.3+.7*Math.sqrt(grow)),f=Math.floor(time*16),a0=ctx.globalAlpha;ctx.globalAlpha=a0*Math.min(1,(1-wear)*3);
 for(const [n,at,size,tone,late] of [[17,.82,.46,'red',0],[13,.6,.56,'red',.1],[11,.46,.5,'hot',.2],[6,.2,.56,'hot',.3]] as [number,number,number,'red'|'hot',number][])for(let i=0;i<n;i++){const s=i*7+n,a=i/n*Math.PI*2+rnd(s)*.5,z=r*size*(.8+.4*rnd(s+1)),d=Math.min(r-z*.4,r*at*(.88+.24*rnd(s+2)))*(1+wear*.25);
  puff(ctx,h,tone,i+n,Math.max(0,(wear-late*.4)*4.4),x+Math.cos(a)*d,y+Math.sin(a)*d-wear*r*.12,z);}
 if(wear<.35)puff(ctx,h,'hot',f,0,x,y,r*.8*(1-wear*2));ctx.globalAlpha=a0;
 for(let i=0;i<14;i++){const a=i*2.4+.3,d=R*(.5+.62*grow)*(.8+.35*rnd(i*9))+R*.2*wear;shard(ctx,h,x+Math.cos(a)*d,y+Math.sin(a)*d,(4+R*.02)*(1-wear),a);}}
// Power drawn in to a point while it charges (k 0..1): paintGather in another hue.
export function paintDraw(ctx:C2,h:Hue,x:number,y:number,r:number,k:number,time:number){for(let i=0;i<9;i++){const t=time*(1.2+k)+i/9,p=t-Math.floor(t),a=i*2.4+Math.floor(t)*1.7,d=r*(1-p)*1.25,z=(5+9*k)*(.5+p);puff(ctx,h,i%2?'hot':'red',i,0,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,z*2);}
 const z=r*(.35+.6*k)*(1+.1*Math.sin(time*30));puff(ctx,h,'red',Math.floor(time*12),0,x,y,z*1.5);puff(ctx,h,'hot',Math.floor(time*15),0,x,y,z);}
// A ring of puffs running out from a burst: R its radius now, k 0..1 its age.
export function paintRing(ctx:C2,h:Hue,x:number,y:number,R:number,z:number,k:number,flat=1){const n=Math.min(40,Math.max(10,Math.round(R*5/z)));for(let i=0;i<n;i++){const a=(i+rnd(i)*.8)/n*Math.PI*2,q=R*(.9+.16*rnd(i*3));puff(ctx,h,rnd(i*5)>.6?'hot':'red',i,k*4+rnd(i*7)-.3,x+Math.cos(a)*q,y+Math.sin(a)*q*flat,z*(.7+.7*rnd(i*9))*(1.1-.5*k));}}

// Liquid thrown along a path of points on screen, r its half-width at the start: outline, body, light, then drips off it and a splash at the end.
export function paintStream(ctx:C2,h:Hue,pts:number[][],r:number,time:number){if(pts.length<2)return;const A=RAMP[h];ctx.lineCap='round';ctx.lineJoin='round';
 for(const [w,c] of [[r*2.2+6,A[0]],[r*2.2,A[2]],[r*1.4,A[3]],[r*.5,A[5]]] as [number,string][]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();pts.forEach(([x,y],i)=>ctx.lineTo(x,y+Math.sin(time*30+i*.8)*r*.16));ctx.stroke();}ctx.lineCap='butt';ctx.lineJoin='miter';ctx.lineWidth=1;
 for(let i=2;i<pts.length-1;i+=4){const t=time*2.6+rnd(i),p=t-Math.floor(t),[x,y]=pts[i],z=r*(.35+.6*rnd(i*3+Math.floor(t)))*(1-p*.6);if(rnd(i*11+Math.floor(t))>.35)blob(ctx,h,x+(rnd(i+Math.floor(t))-.5)*r*7,y+r+p*p*(20+40*rnd(i*5)),z,1.5);}
 const [ex,ey]=pts[pts.length-1];for(let i=0;i<4;i++){const t=time*3+i/4,p=t-Math.floor(t);puff(ctx,h,i%2?'hot':'red',i,p*4,ex+(rnd(i*5+Math.floor(t))-.5)*r*6,ey-r*(.4+2.6*p),r*(3.6-p));}}
// A drop: tall is how stretched it is.
export function blob(ctx:C2,h:Hue,x:number,y:number,r:number,tall=1){const A=RAMP[h],e=(k:number,o:number,c:string)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y+o,r*k+(c===A[0]?2:0),r*k*tall+(c===A[0]?2:0),0,0,7);ctx.fill();};e(1,0,A[0]);e(1,0,A[3]);ctx.fillStyle=A[5];ctx.fillRect(x-r*.45,y-r*tall*.45,Math.max(1.5,r*.5),Math.max(1.5,r*.6));}
// Acid eating down a front from its top edge: runs with a heavy drop at the foot, and pits.
export function paintEaten(ctx:C2,x:number,y:number,w:number,h:number,stacks:number,fade:number,seed:number,time:number){const A=RAMP.acid,n=stacks*3;
 for(let i=0;i<n;i++){const wd=6+4*rnd(seed+i*3),sx=x+4+(w-12-wd)*((i+.2+.6*rnd(seed+i))/n),len=Math.max(10,h*(.18+.12*stacks)*(.55+.45*rnd(seed+i*7))*fade),q=(o:number,c:string,l:number)=>{ctx.fillStyle=c;ctx.fillRect(sx+o,y,wd-2*o,l);};q(-2,A[0],len+2);q(0,A[2],len);q(1.5,A[3],len);ctx.fillStyle=A[4];ctx.fillRect(sx+2,y,2,len*.7);blob(ctx,'acid',sx+wd/2,y+len+Math.sin(time*2+i)*1.5,wd*.62,1.25);}
 for(let i=0;i<stacks*3;i++){const px=x+8+(w-22)*rnd(seed+i*11),py=y+16+Math.max(0,h-40)*rnd(seed+i*13);ctx.fillStyle=A[0];ctx.fillRect(px-2,py-2,11,8);ctx.fillStyle=A[2];ctx.fillRect(px,py+2,7,3);}}
// A puddle on the street, in any hue (paintAcid's shape).
export function paintPuddle(ctx:C2,h:Hue,x:number,y:number,w:number,k:number,time:number,seed:number){const A=RAMP[h],q=(a:number,t:number,o:number,c:string)=>{ctx.fillStyle=c;for(let i=0;i<3;i++)ctx.fillRect(x+a+i*3,y-t+o-i*2.4,Math.max(0,w-2*a-i*6),t-1);};q(-3,8,4,A[0]);q(0,6,3,A[2]);q(w*.1,4,1,A[3]);if(k>.3)q(w*.24,2.6,0,A[5]);
 for(let i=0;i<Math.max(2,w/30);i++){const t=time*(1.2+rnd(seed+i))+rnd(seed+i*3)*5,p=t-Math.floor(t),z=(2.5+3.5*rnd(i+seed))*k*Math.sin(p*3.14);if(z>1)blob(ctx,h,x+w*(.1+.8*rnd(seed+i+Math.floor(t))),y-4-p*12,z);}}
// A lump of something in the air with more of it streaming off behind.
export function paintSpit(ctx:C2,h:Hue,x:number,y:number,vx:number,vy:number,size:number,time:number){const v=Math.hypot(vx,vy)||1,r=Math.max(8,size*1.5);for(let i=4;i>=0;i--){const z=r*2.3*(1-i*.15);puff(ctx,h,i>1?'red':'hot',i+Math.floor(time*14),i>2?2:0,x-vx/v*i*r*.46,y-vy/v*i*r*.46,z);}}
// A gas cloud filling radius r; f fades it.
export function paintGas(ctx:C2,h:Hue,x:number,y:number,r:number,f:number,time:number,seed:number){const a0=ctx.globalAlpha;ctx.globalAlpha=a0*.62*f;for(let k=0;k<8;k++){const a=k*.79+time*.35+seed,d=r*(.3+.3*rnd(seed+k)),z=r*(.8+.25*Math.sin(time*1.7+k));puff(ctx,h,k%3?'red':'hot',k,(1-f)*3,x+Math.cos(a)*d,y+Math.sin(a)*d*.6,z);}ctx.globalAlpha=a0;}

// One of Myrmex's drones: z its scale, f the way it faces.
export function paintBug(ctx:C2,x:number,y:number,z:number,f:number,flap:boolean){const q=(a:number,b:number,w:number,h:number,c:string)=>{ctx.fillStyle=c;ctx.fillRect(f>0?x+a*z:x-(a+w)*z,y+b*z,w*z,h*z);};
 q(-2.6,flap?-5:-3.6,4.8,flap?3:2,INK);q(-2,flap?-4.4:-3,3.6,flap?2.4:1.4,'#ffe2b0');q(-4.4,-2.2,8.8,4.4,INK);q(-3.4,-1.4,6,2.8,'#c02a1c');q(-3.4,-1.4,6,1,'#ff7a3a');q(2.4,-1.4,1.4,2.2,'#5a1220');q(-5.6,-.6,1.8,1.8,'#e49aff');}
// The whirl of bugs round him. The front half goes on after he is drawn, the back half before.
export function paintWhirl(ctx:C2,cx:number,foot:number,H:number,r0:number,r1:number,f:number,g:number,time:number,front:boolean){const a0=ctx.globalAlpha,lean=(t:number)=>Math.sin(time*1.3+t*2)*H*.08*t,rad=(t:number)=>r0+(r1-r0)*t**1.4;
 for(let k=0;k<11;k++){const t=(k+.5)/11,r=rad(t);for(let j=0;j<3;j++){const a=time*(3.4-1.6*t)+j*2.1+k*.9;if((Math.sin(a)>=0)!==front)continue;ctx.globalAlpha=a0*(front?.3:.5)*f;puff(ctx,'venom','red',j+k,1,cx+lean(t)+Math.cos(a)*r*.8,foot-t*H+Math.sin(a)*r*.16,r*.75+20*g);}}
 const n=Math.round(230*f);for(let i=0;i<n;i++){const u=(i*.618034)%1,v=(i*.414214)%1,t=(u+time*(.18+.14*v))%1,a=time*(3.2+2.5*v)*(1-.4*t)+i*2.39996,deep=Math.sin(a);if((deep>=0)!==front)continue;
  const r=rad(t)*(.75+.35*v),x=cx+lean(t)+Math.cos(a)*r,y=foot-t*H+deep*r*.18+Math.cos(time*17+i*1.7)*3*g,z=(front?1.15:.85)*Math.sqrt(g)*(.8+.5*u);ctx.globalAlpha=a0*(t<.08?t/.08:1);
  if(i%4===0&&front)paintBug(ctx,x,y,z,Math.sin(a)*Math.cos(a)>0?1:-1,Math.sin(time*70+i)>0);else{ctx.fillStyle=INK;ctx.fillRect(x-3.4*z,y-2.4*z,6.8*z,4.8*z);ctx.fillStyle=front?(i%5?'#c02a1c':'#e49aff'):'#6a2140';ctx.fillRect(x-2*z,y-1.2*z,4*z,2*z);}}ctx.globalAlpha=a0;}

// Kelp: a stalk tile drawn once at the backdrop's grain (one art pixel is 3 world px) and stacked.
const stalks=new Map<number,HTMLCanvasElement>();
function stalk(v:number){let c=stalks.get(v);if(c)return c;const w=27,h=30;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!,A=RAMP.kelp,B=v===1?[A[0],'#22391d','#2f4c20',A[1],A[2]]:[A[0],A[1],'#456a22',A[2],A[3]],px=(x:number,y:number,ww:number,hh:number,q:string)=>{for(const o of [0,-h,h]){g.fillStyle=q;g.fillRect(x,y+o,ww,hh);}},mid=(y:number)=>13+Math.round(Math.sin(y/h*Math.PI*2+v)*2);
 // A blade: out from the stem, then drooping, widest a third of the way along, ragged on the under side.
 const blade=(y0:number,d:number,L:number)=>{for(const edge of [1,0])for(let i=0;i<=L;i++){const u=i/L,X=mid(y0)+d*(1+Math.round(10*Math.sin(u*1.7))),Y=y0-2+Math.round(u*u*13),q=Math.max(0,Math.round(3.4*Math.sin(Math.PI*Math.min(1,.16+u*.86)))-(i%4===3?1:0));if(edge)px(X-1,Y-q-1,3,q*2+3,B[0]);else{px(X,Y-q,1,q*2+1,u<.25?B[1]:B[2]);if(q>0){px(X,Y-q,1,Math.max(1,q),B[3]);if(i%3===1)px(X,Y-q,1,1,B[4]);}}}};
 blade(7,1,13);blade(22,-1,13);if(v===2)blade(15,1,9);
 for(let y=0;y<h;y++)px(mid(y)-2,y,5,1,B[0]);for(let y=0;y<h;y++){px(mid(y)-1,y,3,1,B[2]);px(mid(y)-1,y,1,1,B[4]);}
 for(const [bx,by] of v===0?[[4,25]]:v===2?[[-5,8],[5,28]]:[]){const X=mid(by)+bx;px(X-2,by-2,5,5,A[0]);px(X-1,by-1,3,3,'#d9a441');px(X-1,by-1,1,1,'#ffe9a0');}
 stalks.set(v,c);return c;}
// One stalk of the forest, foot on the ground, H tall; k picks its kind.
export function paintKelp(ctx:C2,x:number,ground:number,H:number,k:number,size:number,time:number,tip:boolean){if(H<6)return;const c=stalk(((k%3)+3)%3),z=3*size,w=c.width*z,h=c.height*z,s=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;
 // Each stalk starts its tile at its own height, so the blades never line up into rows.
 const from=Math.floor(rnd(k*1.7)*c.height)*z;for(let y=-from;y<H;y+=h){const o=Math.sin(time*3+k*.7+y*.012)*Math.min(14,Math.max(0,y)*.03),a=Math.max(0,y),b=Math.min(H,y+h);if(b<=a)continue;const s0=(y+h-b)/z,sh=(b-a)/z;ctx.drawImage(c,0,s0,c.width,sh,Math.round(x-w/2+o),ground+2-b,w,b-a+.6);}
 ctx.imageSmoothingEnabled=s;if(tip)puff(ctx,'foam','hot',k,0,x,ground-H,26*size);}
// A stretch of rope from a to b on screen: kelp twists with an outline, sag px of belly.
export function paintRope(ctx:C2,ax:number,ay:number,bx:number,by:number,w:number,sag:number,time:number,knot:boolean){const A=RAMP.kelp,L=Math.hypot(bx-ax,by-ay),n=Math.max(2,Math.ceil(L/9)),p=(i:number)=>{const u=i/n;return [ax+(bx-ax)*u,ay+(by-ay)*u+Math.sin(u*Math.PI)*sag+Math.sin(time*18+i*.6)*Math.min(1.5,Math.abs(sag)*.4)];};
 for(const [o,q] of [[3,0],[0,1]])for(let i=0;i<n;i++){const [x,y]=p(i+.5),a=L/n;ctx.fillStyle=q?(i%2?A[2]:A[3]):A[0];ctx.fillRect(x-a/2-o/2,y-w/2-o,a+o+.5,w+o*2);if(q){ctx.fillStyle=A[4];ctx.fillRect(x-a/2,y-w/2,a*.7,Math.max(1.5,w*.25));if(i%4===2){ctx.fillStyle=A[0];ctx.fillRect(x-4,y+w/2,8,8);ctx.fillStyle=A[2];ctx.fillRect(x-2,y+w/2,4,5);}}}
 if(knot)puff(ctx,'kelp','hot',1,0,bx,by,w*3.4);}
// Sargathoth's surge (and any tremor under water): a breaking swell with weed in it, leaning the way it runs.
export function paintSurge(ctx:C2,x:number,ground:(o:number)=>number,d:number,z:number,time:number){for(let i=6;i>=0;i--){const o=-d*i*17*z,h=(58-i*7)*z,g=ground(o),v=Math.floor(time*12)+i;puff(ctx,'foam',i<2?'hot':'red',v,i>4?2:i>2?1:0,x+o+d*10*z,g-h*.48,h*1.25);if(i%2)puff(ctx,'kelp','red',i,1,x+o,g-h*.3,h*.6);}
 for(let i=0;i<5;i++){const t=time*2.4+i/5,p=t-Math.floor(t);blob(ctx,'foam',x+d*(8+26*p)*z,ground(d*20*z)-(56+18*Math.sin(p*3.14))*z*(1-p*.6),(4-2*p)*z,1);}}

// MechaKaiban's and any other missile: a chunky body with a flame, and its smoke.
export function paintMissile(ctx:C2,x:number,y:number,vx:number,vy:number,trail:[number,number][],time:number){for(let i=trail.length%2;i<trail.length;i+=2){const [tx,ty]=trail[i],a=i/trail.length,z=22-12*a;ctx.globalAlpha=.25+.6*a;fx(ctx,'boom',a>.8?4:a>.4?5:6,tx,ty+z/2,z,z);}ctx.globalAlpha=1;
 const an=Math.atan2(vy,vx);ctx.save();ctx.translate(x,y);ctx.rotate(an);atk(ctx,'red',Math.floor(time*20)%3*4,-19,0,20,16);atk(ctx,'hot',Math.floor(time*24)%3*4,-16,0,13,11);const r=(a:number,b:number,w:number,h:number,c:string)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
 r(-15,-8,7,16,INK);r(-14,-6,25,12,INK);r(10,-4,6,8,INK);r(-13,-6,4,12,'#5b6480');r(-10,-4,18,8,'#c3cbdc');r(-10,-4,18,3,'#f2f0f4');r(4,-4,3,8,'#cf4f97');r(8,-3,5,6,'#d8402a');ctx.restore();}
// Lock-on brackets closing on a target; k 0..1 is the lock.
export function paintLockOn(ctx:C2,x:number,y:number,r:number,k:number,time:number,done:boolean){const c=done?'#ff4d5a':'#ffc24a',q=r*(1.35-.35*k),l=Math.max(8,q*.45),t=4;for(const [o,col] of [[2,INK],[0,c]] as [number,string][]){ctx.fillStyle=col;for(const sx of [-1,1])for(const sy of [-1,1]){const X=x+sx*q,Y=y+sy*q;ctx.fillRect((sx<0?X:X-l)-o,(sy<0?Y:Y-t)-o,l+2*o,t+2*o);ctx.fillRect((sx<0?X:X-t)-o,(sy<0?Y:Y-l)-o,t+2*o,l+2*o);}}
 for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,on=i/8<k;ctx.fillStyle=INK;ctx.fillRect(x+Math.cos(a)*q*.55-4,y+Math.sin(a)*q*.55-4,8,8);ctx.fillStyle=on?(done&&Math.sin(time*30)>0?'#fff0e0':c):'#6a3a5c';ctx.fillRect(x+Math.cos(a)*q*.55-2.4,y+Math.sin(a)*q*.55-2.4,4.8,4.8);}}
// Kaiban's shotgun rocks: slabs of street, lit on top, with grit behind.
export function paintSlab(ctx:C2,x:number,y:number,vx:number,vy:number,z:number,spin:number){const v=Math.hypot(vx,vy)||1;for(let i=3;i>0;i--)fx(ctx,'dust'+i%3,2+i,x-vx/v*z*1.5*i,y-vy/v*z*1.5*i+z*1.3,z*2.8,z*2.6);const c=Math.cos(spin),n=Math.sin(spin),p=(k:number,q:number[][],col:string)=>{ctx.fillStyle=col;ctx.beginPath();for(const [a,b] of q)ctx.lineTo(x+(a*c-b*n)*z*k,y+(a*n+b*c)*z*k);ctx.fill();},s=[[-1,-.6],[.7,-1],[1,.4],[-.3,.85]];p(1.5,s,INK);p(1.12,s,'#7d5a5c');p(1.12,[[-1,-.6],[.7,-1],[.8,-.4],[-.7,-.1]],'#ffb070');}
export {paintGlow};
