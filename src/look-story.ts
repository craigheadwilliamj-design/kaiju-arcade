// The painted look's story pictures (docs/PAINTED_LOOK.md): the four intro scenes, and one ending per kaiju with him standing in it. Each is one
// painting (assets/look/story-*.png) with fire, light and the real sprites over it. Drawing only.
import {setLookLevel,paintStill,paintEmbers,paintGlow,paintFinish,contactShadow,litSprite,rnd} from './look.ts';
import type {Light} from './look.ts';
import {puff,paintBug,paintGas,paintRing,paintStar} from './look-fx.ts';
type C2=CanvasRenderingContext2D;
type Kaiju=(c:C2)=>void;
export const INTRO_ART=['space','rock','impact','crater','dusk'];
const Z=.6,W=1600,H=900;// the kaiju is drawn in the street's world px, as in the menus
const ease=(k:number)=>k<=0?0:k>=1?1:k*k*(3-2*k);
// A still that fills the screen, k times too big, holding the point x,y (0..1) in place.
const fill=(ctx:C2,name:string,k=1,x=.5,y=.5)=>paintStill(ctx,name,-960*(k-1)*x,-540*(k-1)*y,960*k,540*k);
const wash=(ctx:C2,color:string,a:number)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=Math.min(1,a);ctx.fillStyle=color;ctx.fillRect(0,0,960,540);ctx.restore();};
function embers(ctx:C2,ground:number,time:number){ctx.save();ctx.scale(Z,Z);paintEmbers(ctx,W,ground/Z,0,time);ctx.restore();}
function stand(ctx:C2,x:number,y:number,tall:number,wide:number,lights:Light[],kaiju:Kaiju){ctx.save();ctx.scale(Z,Z);const X=x/Z,Y=y/Z;contactShadow(ctx,X,Y,wide*.8,0);
 litSprite(ctx,'story',c=>{c.translate(X,Y);kaiju(c);},X-wide,Y-tall-60,wide*2,tall+110,lights,0);ctx.restore();}
const light=(x:number,y:number,r:number,a:number,c?:Light['c']):Light=>({x:x/Z,y:y/Z,r:r/Z,a,c});

// Intro. t is seconds into the scene (0..3). stages(n) gives the kaiju drawn at stage n and how tall that is, in world px.
export const EVOLVE=[.95,1.9];// when Mogurodon reaches stages 2 and 3
export function paintIntro(ctx:C2,scene:number,t:number,shake:boolean,stage:(n:number)=>{draw:Kaiju,tall:number}|null){setLookLevel(0,0);const k=t/3;ctx.save();
 if(scene===0){fill(ctx,'space',1.03+.07*k,.8,.8);
  // The asteroid falls away from us, toward the planet.
  const p=k*(.65+.35*k),x=90+390*p,y=60+215*p,s=1.75-1.15*p,w=244*s,h=239*s;
  paintGlow(ctx,x+w*.15,y+h*.15,w*.95,'shot',.3+.05*Math.sin(t*13));
  for(let i=0;i<7;i++){const u=t*1.6+i/7,q=u-Math.floor(u);ctx.globalAlpha=.75*(1-q);puff(ctx,'fire','red',i,q*1.9,x-w*(.28+.6*q)+Math.sin(i*4+Math.floor(u))*w*.1,y-h*(.28+.6*q)+Math.cos(i*3+Math.floor(u))*h*.08,w*(.18+.16*q));}ctx.globalAlpha=1;
  const j=Math.sin(t*40)*1.2*s;paintStill(ctx,'rock',x-w*.62+j,y-h*.62,w,h);paintGlow(ctx,x+w*.12,y+h*.12,w*.5,'pink',.22+.08*Math.sin(t*5));}
 if(scene===1){const q=shake?Math.max(0,1-t/1.6)*9:0;ctx.translate(Math.sin(t*61)*q,Math.cos(t*53)*q*.7);fill(ctx,'impact',1.16-.12*ease(t/2.2),.46,.6);
  paintGlow(ctx,440,170,430,'shot',.3+.05*Math.sin(t*9));paintGlow(ctx,440,470,300,'lamp',.3);
  // Bits of the city thrown up and falling back.
  for(let i=0;i<16;i++){const v=170+rnd(i)*250,a=(rnd(i*5)-.5)*2.3,u=t+rnd(i*9)*.3,x=440+Math.sin(a)*v*u*1.5,y=470-v*1.55*u+150*u*u;ctx.globalAlpha=.7;puff(ctx,'fire','red',i,1,x-Math.sin(a)*14,y+13,20);ctx.globalAlpha=1;puff(ctx,'fire','hot',i,0,x,y,11+rnd(i*3)*9);}
  embers(ctx,520,t+4);wash(ctx,'#fff0c0',.95*(1-t/.55));}
 if(scene===2){const up=ease(t/1.7);fill(ctx,'crater',1.02+.07*k,.55,.62);paintGlow(ctx,515,410,330,'pink',.12+.38*up+.06*Math.sin(t*5));paintGlow(ctx,515,440,150,'shot',.25+.06*Math.sin(t*11));
  for(const [x,y,n] of [[420,352,0],[612,268,1],[570,360,2],[652,335,3]]){const p=(t*.75+n*.27)%1;ctx.globalAlpha=up;paintStar(ctx,'gem',p,x,y,46+30*(n%2));ctx.globalAlpha=1;}
  for(let i=0;i<14;i++){const u=t*.45+rnd(i*7),p=u-Math.floor(u);ctx.globalAlpha=up*(1-p);puff(ctx,'gem','hot',i,p*2,350+rnd(i)*330+Math.sin(t+i)*8,440-p*260,9+7*rnd(i*3));}ctx.globalAlpha=1;embers(ctx,520,t+9);}
 if(scene===3){fill(ctx,'dusk',1.02+.05*k,.6,.9);const n=t<EVOLVE[0]?1:t<EVOLVE[1]?2:3,s=stage(n),X=560,Y=462;
  let near=9;for(const e of EVOLVE)if(Math.abs(t-e)<Math.abs(near))near=t-e;
  const b=near<0?Math.max(0,1+near/.4):Math.max(0,1-near/.5);// swells before each change, fades after it
  paintGlow(ctx,X,Y-110,190+150*b,'pink',.2+.6*b);
  if(s){const pop=near>=0?1+.1*Math.max(0,1-near/.22):1;stand(ctx,X,Y,s.tall*1.15,s.tall*1.25,[light(X-250,Y-40,300,.6+.3*b,'gem'),light(X+260,Y-50,300,.7)],c=>{c.scale(pop,pop);s.draw(c);});
   const mid=Y-s.tall*Z*.5;if(near<0)for(let i=0;i<12;i++){const u=t*1.9+i/12,p=u-Math.floor(u),a=i*2.4,d=(1-p)*(s.tall*Z*.75+60);ctx.globalAlpha=b*Math.min(1,p*3);puff(ctx,'gem','hot',i,0,X+Math.cos(a)*d,mid+Math.sin(a)*d*.8,8+16*p);}ctx.globalAlpha=1;
   if(near>=0&&near<.5){if(near<.16)paintStar(ctx,'gem',near/.27,X,mid,s.tall*.95);paintRing(ctx,'gem',X,Y-6,90+640*near,26,1-near/.5,.24);}}
  embers(ctx,520,t+2);wash(ctx,'#ffc4e2',near>=0?.55*(1-near/.18):0);}
 ctx.restore();paintFinish(ctx);const f=scene===1?0:Math.max(0,.35-t)/.35;wash(ctx,'#1a0c22',f);}

// Endings: where he stands in the picture, how the picture is enlarged to put its subject behind him [times, left, top], and what moves in it.
type End={y:number,x?:number,crop?:[number,number,number],lights:Light[],back?:(c:C2,t:number)=>void,front?:(c:C2,t:number)=>void};
const ENDS:Record<string,End>={
 mogurodon:{y:478,lights:[light(560,240,420,.7),light(900,440,300,.4)],back:(c,t)=>paintGlow(c,520,190,230,'shot',.22+.03*Math.sin(t))},
 tlezcatl:{y:512,lights:[light(520,430,420,1),light(930,400,380,.9)],back:(c,t)=>{paintGlow(c,640,130,150,'shot',.4+.12*Math.sin(t*3));paintGlow(c,465,120,90,'shot',.35+.1*Math.sin(t*4+1));paintGlow(c,440,420,260,'red',.25+.07*Math.sin(t*2));
   for(let i=0;i<8;i++){const u=t*.3+i/8,p=u-Math.floor(u),x=i%2?640:465;c.globalAlpha=1-p;puff(c,'fire','red',i,p*1.95,x+Math.sin(i*5)*34*p,(i%2?118:122)-p*110,18+48*p);}c.globalAlpha=1;}},
 belial:{y:512,x:732,lights:[light(560,430,420,.95,'acid'),light(930,420,380,.8,'acid')],back:(c,t)=>{for(let i=0;i<3;i++)paintGas(c,'acid',480+i*190,440,60,.55,t,i*2);},
  front:(c,t)=>{for(let i=0;i<9;i++){const u=t*.3+rnd(i*7),p=u-Math.floor(u);c.globalAlpha=1-p;puff(c,'acid','hot',i,p*2,500+rnd(i)*440,490-p*190,9+9*rnd(i*3));}c.globalAlpha=1;}},
 kaiban:{y:502,lights:[light(600,200,460,.8),light(930,440,260,.4)],back:(c,t)=>paintGlow(c,590,215,210,'shot',.3+.03*Math.sin(t))},
 myrmex:{y:512,lights:[light(540,420,380,.8),light(910,380,340,.8)],back:(c,t)=>{paintGlow(c,365,470,160,'lamp',.3+.08*Math.sin(t*2));paintGlow(c,690,465,190,'lamp',.35+.08*Math.sin(t*2+2));
   for(let i=0;i<11;i++){const a=t*(.5+rnd(i)*.4)+i*2,x=700+Math.cos(a)*(150+90*rnd(i*3)),y=130+Math.sin(a*1.7)*62+60*rnd(i*5);paintBug(c,x,y,1+rnd(i*9)*.7,-Math.sin(a),Math.floor(t*14+i)%2>0);}}},
 sargathoth:{y:484,x:725,lights:[light(430,390,420,.6),light(900,300,340,.4,'acid')],back:(c,t)=>{// the low sun's light moving on the water
   paintGlow(c,440,365,170,'red',.2+.03*Math.sin(t));c.fillStyle='#ffb07a';for(let i=0;i<18;i++){const y=386+i*3.4,s=Math.sin(t*1.6+i*1.9);if(s<-.1)continue;c.globalAlpha=.5*s+.1;c.fillRect(440+Math.sin(i*7+t*.6)*(9+i*1.6)-10,Math.round(y),14+s*16,2);}c.globalAlpha=1;}},
 atomotitan:{y:516,crop:[1.16,0,-30],lights:[light(560,300,420,.9,'gem'),light(920,300,380,.8,'gem')],back:(c,t)=>{paintGlow(c,706,305,350,'pink',.32+.08*Math.sin(t*2.4));paintGlow(c,706,330,190,'shot',.3);
   for(let i=0;i<5;i++)paintStar(c,'gem',(t*.6+i*.23)%1,706+Math.cos(-2.6+i*.52)*232,305+Math.sin(-2.6+i*.52)*232,48);},
  front:(c,t)=>{for(let i=0;i<10;i++){const u=t*.35+rnd(i*7),p=u-Math.floor(u);c.globalAlpha=1-p;puff(c,'gem','hot',i,p*2,520+rnd(i)*400,510-p*280,8+9*rnd(i*3));}c.globalAlpha=1;}},
};
// kaiju draws him with his feet at 0,0, facing the panel; tall in world px.
export function paintEnding(ctx:C2,key:string,time:number,tall:number,kaiju:Kaiju|null){const e=ENDS[key];if(!e)return;setLookLevel(0,0);ctx.save();const [k,x,y]=e.crop??[1,0,0];paintStill(ctx,key,x,y,960*k,540*k);
 e.back?.(ctx,time);if(kaiju)stand(ctx,e.x??718,e.y,tall,tall*1.2,e.lights,kaiju);e.front?.(ctx,time);embers(ctx,e.y,time);ctx.restore();paintFinish(ctx);}
