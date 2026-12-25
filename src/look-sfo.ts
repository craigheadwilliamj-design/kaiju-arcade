// The painted look's San Francisco pieces drawn in code: bridges, cables, the wooden pier, lanterns and fog (docs/PAINTED_LOOK.md).
// Drawing only: every shape is handed the game's own size and place. Colours are [rim light, light, middle, shade, deep], outlined in plum.
import {paintGlow,paintPiece} from './look.ts';
import {INK} from './look-fx.ts';
type C2=CanvasRenderingContext2D;
type Tone=[string,string,string,string,string];
export const RED:Tone=['#ffb27a','#e8603a','#c23a2e','#8f2838','#5e1a34'],STEEL:Tone=['#f0c6c4','#b9a0b8','#93809f','#6c5c82','#46395f'],WOOD:Tone=['#f0b48a','#b98068','#94604f','#6d4448','#47293a'];
const box=(g:C2,c:string,x:number,y:number,w:number,h:number)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x,y,w,h);}};
// One leg or beam: outlined, lit from the left, with a flute down it.
function leg(g:C2,t:Tone,x:number,y:number,w:number,h:number){box(g,INK,x-3,y,w+6,h);box(g,t[2],x,y,w,h);box(g,t[1],x,y,w*.42,h);box(g,t[0],x+3,y,3,h);box(g,t[3],x+w*.68,y,w*.32,h);box(g,t[4],x+w*.42,y,3,h);}
function beam(g:C2,t:Tone,x:number,y:number,w:number,h:number){box(g,INK,x,y-3,w,h+6);box(g,t[2],x,y,w,h);box(g,t[0],x,y,w,3);box(g,t[3],x,y+h-Math.max(3,h*.22),w,Math.max(3,h*.22));
 if(h>24)for(let i=9;i<w-9;i+=12)box(g,i%24?t[3]:t[1],x+i,y+9,5,h-21);
 // Brackets into the legs.
 if(h>12)for(let k=0;k<4;k++){box(g,INK,x,y+h+3+k*3,15-k*4,3);box(g,INK,x+w-15+k*4,y+h+3+k*3,15-k*4,3);}}
// A suspension bridge's tower: two legs and the beams between them. `beams` are [top y, height] of the real cross pieces, `thin` those that are only trim.
export function paintBridgeTower(g:C2,t:Tone,x:number,top:number,foot:number,w:number,lw:number,beams:number[][],thin:number[]){
 for(const y of thin)beam(g,t,x+lw,y,w-2*lw,9);
 for(const lx of [x,x+w-lw]){leg(g,t,lx,top,lw,foot-top);for(let y=top+90;y<foot-30;y+=108){box(g,INK,lx-3,y,lw+6,3);box(g,t[0],lx,y+3,lw,3);}box(g,INK,lx-6,top-12,lw+12,15);box(g,t[1],lx-3,top-9,lw+6,9);box(g,t[0],lx-3,top-9,lw+6,3);
  box(g,INK,lx+lw/2-6,top-24,12,14);box(g,t[2],lx+lw/2-3,top-21,6,12);}
 for(const [y,h] of beams)beam(g,t,x+lw,y,w-2*lw,h);}
// Beacons at the tower tops.
export function paintBeacon(g:C2,x:number,y:number,time:number){const on=Math.sin(time*3)>0;box(g,INK,x-4.5,y-6,9,9);box(g,on?'#ff8a6a':'#8f2838',x-3,y-4.5,6,6);if(on)paintGlow(g,x,y,26,'red',.8);}
// A cable from a to b through the control point: a dark line with a lit one on it.
export function paintCable(g:C2,t:Tone,ax:number,ay:number,cx:number,cy:number,bx:number,by:number,w:number){for(const [c,k,o] of [[INK,w+4,0],[t[2],w,0],[t[0],Math.max(1.5,w*.35),-w*.25]] as [string,number,number][]){g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(ax,ay+o);g.quadraticCurveTo(cx,cy+o,bx,by+o);g.stroke();}g.lineWidth=1;}
export function paintHanger(g:C2,t:Tone,x:number,y0:number,y1:number){box(g,INK,x-1.5,y0,3,y1-y0);box(g,t[1],x-1.5,y0,1,y1-y0);}
// A length of bridge deck in steel: railing, road edge and a truss. `from` is the world x it starts at, so the pattern stays put.
export function paintTruss(g:C2,t:Tone,x:number,y:number,w:number,th:number,from:number,hurt=false){const S=24,o=((from%S)+S)%S;g.save();g.beginPath();g.rect(x,y-15,w,th+21);g.clip();
 box(g,INK,x,y-3,w,th+6);box(g,t[2],x,y,w,th);box(g,t[0],x,y,w,3);box(g,t[1],x,y+3,w,3);box(g,t[4],x,y+9,w,th-15);box(g,t[2],x,y+th-6,w,6);box(g,t[3],x,y+th-3,w,3);
 for(let q=x-o;q<x+w;q+=S){for(let k=0;k*3<th-15;k++){const d=k*S/2/Math.max(1,(th-15)/3);box(g,t[1],q+d,y+9+k*3,4,3);box(g,t[3],q+S-4-d,y+9+k*3,4,3);}
  box(g,INK,q,y-12,4,10);box(g,t[2],q+1,y-11,2,9);}
 box(g,INK,x,y-14,w,5);box(g,t[1],x,y-13,w,2);
 if(hurt)for(let q=x-o*2;q<x+w;q+=72)for(const [a,b,c,d] of [[30,0,6,6],[33,6,6,6],[39,9,3,6]])box(g,INK,q+a,y+b,c,Math.min(d,th-b));
 g.restore();}
// Its piers in the water.
export function paintBridgePier(g:C2,t:Tone,x:number,y:number,foot:number,w:number){leg(g,t,x-w/2,y,w,foot-y);box(g,INK,x-w/2-9,y,w+18,12);box(g,t[1],x-w/2-6,y+3,w+12,6);box(g,t[0],x-w/2-6,y+3,w+12,2);}
// A wooden pier: planks and a rope rail over piles.
export function paintPlanks(g:C2,x:number,y:number,w:number,th:number,from:number,hurt=false){const t=WOOD,S=15,o=((from%60)+60)%60;g.save();g.beginPath();g.rect(x,y-18,w,th+24);g.clip();
 box(g,INK,x,y-3,w,th+6);box(g,t[2],x,y,w,th);box(g,t[1],x,y,w,6);box(g,t[0],x,y,w,2);box(g,t[3],x,y+th-5,w,5);for(let q=x-o,i=0;q<x+w;q+=S,i++){box(g,t[4],q,y+3,2,th-3);if(i%3===1)box(g,t[1],q+2,y+8,S-2,3);}
 box(g,INK,x,y-12,w,5);box(g,t[1],x,y-11,w,2);for(let q=x-o;q<x+w;q+=60){box(g,INK,q-1,y-16,9,16);box(g,t[2],q+1,y-14,5,13);box(g,t[0],q+1,y-14,5,2);}
 if(hurt)for(let q=x-o;q<x+w;q+=45){box(g,INK,q+12,y-3,8,th*.5);box(g,INK,q+16,y+th*.4,7,th*.6);}
 g.restore();}
export function paintPile(g:C2,x:number,y:number,w:number,foot:number,capped=false){if(foot<=y)return;const t=WOOD;box(g,INK,x-2.5,y,w+5,foot-y);box(g,t[3],x,y,w,foot-y);box(g,t[2],x,y,w*.55,foot-y);box(g,t[1],x+1.5,y,2,foot-y);
 for(let q=y+18;q<foot;q+=30)box(g,t[4],x,q,w,3);if(capped){box(g,INK,x-4.5,y-3,w+9,9);box(g,t[1],x-2,y-.5,w+4,4);for(const k of [30,36]){box(g,INK,x-3.5,y+k,w+7,5);box(g,'#e8d0a8',x-2,y+k+1.5,w+4,2);}}}
// A paper lantern hanging from (x, y): lit, or burning.
export function paintLantern(g:C2,x:number,y:number,i:number,burn:boolean,time:number){const s=Math.sin(time*1.6+i)*1.2;x+=s;paintGlow(g,x,y+11,burn?34:26,burn?'fire':'red',burn?.7:.34);box(g,INK,x-1,y,2,5);box(g,INK,x-8,y+3,16,17);box(g,INK,x-10,y+6,20,11);
 box(g,i%2?'#c4283a':'#e2413a',x-6,y+5,12,13);box(g,i%2?'#c4283a':'#e2413a',x-8,y+8,16,7);box(g,'#ff9a5a',x-4,y+7,5,9);box(g,'#ffd98a',x-2.5,y+9,3,5);box(g,'#f2b84a',x-5,y+3,10,2);box(g,'#f2b84a',x-5,y+18,10,2);box(g,'#f2b84a',x-1,y+20,2,5);}
// Fog rolling in off the bay: a lilac veil, and long banks with flat feet and lumpy tops that drift past (screen space, 960 x 540).
// Each bank is one picture, so its lumps never show through each other.
const banks:HTMLCanvasElement[]=[];
function bank(k:number){let c=banks[k];if(c)return c;const W=230,H=40;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')!;
 const n=9,top=(x:number,o:number)=>{let y=H;for(let i=0;i<n;i++){const cx=24+i*(W-48)/(n-1),r=(11+9*Math.abs(Math.sin(i*2.1+k*1.7)))*(1-Math.abs(i-(n-1)/2)/n*1.1)+o,d=Math.abs(x-cx)/1.7;if(d<r)y=Math.min(y,30-Math.sqrt(r*r-d*d));}return Math.round(y);};
 for(let x=0;x<W;x++){const t=top(x,0),u=top(x,-4),foot=30+Math.round(3*Math.sin(x*.11+k)+2*Math.sin(x*.05));if(t<foot){box(g,'#f6e6ee',x,t,1,foot-t);if(u+4<foot)box(g,'#e6d2e6',x,u+4,1,foot-u-4);if(u+11<foot)box(g,'#d6bfdc',x,u+11,1,foot-u-11);}}
 return banks[k]=c;}
export function paintFogBank(g:C2,a:number,time:number,drift:number){if(a<=0)return;const o=g.globalAlpha,s=g.imageSmoothingEnabled;g.globalAlpha=a*.5;box(g,'#d6bfdc',0,0,960,540);g.imageSmoothingEnabled=false;
 for(let k=0;k<6;k++){const z=k%2?4:3,w=230*z,W=960+w,x=((time*drift*(1+k*.35)+k*419)%W+W)%W-w;g.globalAlpha=Math.min(.7,a*.62);g.drawImage(bank(k%3),Math.round(x),120+k*58,w,40*z);}
 g.globalAlpha=o;g.imageSmoothingEnabled=s;}
// The far shape of a kaiju out in the fog: whatever `draw` paints, in one flat violet with a pale rim. (x, foot) in the caller's space.
let ghost:HTMLCanvasElement|null=null;
export function paintGhost(g:C2,x:number,foot:number,w:number,h:number,a:number,draw:(c:C2)=>void){ghost??=document.createElement('canvas');const Z=.5,W=Math.ceil(w*Z),H=Math.ceil(h*Z);if(ghost.width!==W||ghost.height!==H){ghost.width=W;ghost.height=H;}
 const c=ghost.getContext('2d')!;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;c.setTransform(Z,0,0,Z,W/2,H);draw(c);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(86,58,112,.94)');q.addColorStop(.6,'rgba(112,86,136,.95)');q.addColorStop(1,'rgba(190,160,196,1)');c.fillStyle=q;c.fillRect(0,0,W,H);
 const o=g.globalAlpha,s=g.imageSmoothingEnabled;g.globalAlpha=a;g.imageSmoothingEnabled=false;g.drawImage(ghost,x-w/2,foot-h,w,h);g.globalAlpha=o;g.imageSmoothingEnabled=s;}
// The roof park: hedges, trees and benches on a concrete deck (the deck itself is paintDeck).
export function paintPark(g:C2,x:number,y:number,w:number,from:number,slope=0){const at=(q:number)=>y+slope*(q-x);for(let k=Math.floor((from-60)/90);k*90<from+w+40;k++){const q=x+k*90-from+30,big=((k*7)%5+5)%5;if(q<x+16||q>x+w-16)continue;paintPiece(g,'ptree',q,at(q)-6,34+big*2);}
 for(let k=Math.floor(from/6);k*6<from+w;k++){const q=x+k*6-from;if(q<x||q>x+w-5)continue;const h=9+((k*13)%7+7)%7*.7,b=at(q)-9;box(g,INK,q-1,b-h-2,8,h+3);box(g,k%3?'#3f7a4c':'#5c9a52',q,b-h,6,h);box(g,'#a8c86a',q,b-h,6,2);box(g,'#28524a',q,b-4,6,4);}
 for(let k=Math.floor(from/180);k*180<from+w;k++){const q=x+k*180-from+84;if(q<x+10||q>x+w-40)continue;const b=at(q)-10;box(g,INK,q-2,b-15,30,16);box(g,'#c98a5a',q,b-13,26,4);box(g,'#a8683f',q,b-7,26,3);box(g,'#5e3a38',q+2,b-3,3,4);box(g,'#5e3a38',q+21,b-3,3,4);}}
// The buried street over the starting pocket: a thick concrete slab on two walls, hazard stripes and a work light underneath.
export function paintSlabRoof(g:C2,x:number,top:number,w:number,t:number,wall:number,foot:number,k:number,time:number){const h=foot-top;box(g,'#2c1a36',x,top+t,w,h-t);for(let r=0;r*18<h-t;r++)for(let q=-(r%2)*20;q<w;q+=40){box(g,'#3d2747',x+Math.max(0,q)+2,top+t+r*18+2,Math.min(36,w-Math.max(0,q)-2),14);}
 for(const q of [x,x+w-wall]){box(g,INK,q-3,top,wall+6,h);box(g,'#7d586b',q,top,wall,h);box(g,'#d99a80',q,top,3,h);box(g,'#5a3d56',q+wall*.65,top,wall*.35,h);}
 box(g,INK,x-6,top-3,w+12,t+9);box(g,'#93697a',x-3,top,w+6,t);box(g,'#e6b08e',x-3,top,w+6,3);box(g,'#6f4d64',x-3,top+t-6,w+6,6);for(let q=x+24;q<x+w-20;q+=62){box(g,INK,q,top+6,3,t-12);box(g,'#cf9683',q+3,top+6,3,t-12);}
 for(let q=x+wall,i=0;q<x+w-wall-14;q+=14,i++)box(g,i%2?INK:'#f0a83c',q,top+t,14,6);
 const on=Math.sin(time*5+x)>-.7;for(const f of [.3,.7]){box(g,INK,x+w*f-10,top+t+6,20,9);if(on){box(g,'#ffe9a8',x+w*f-7,top+t+9,14,4);paintGlow(g,x+w*f,top+t+16,70,'lamp',.5);}}
 for(const [lim,f] of [[.7,.3],[.4,.62]])if(k<lim)for(const [a,b,c,d] of [[0,0,6,.35],[5,.3,6,.3],[-2,.55,8,.25],[4,.75,5,.25]])box(g,INK,x+w*f+a,top+b*t,c,d*t);}
export function paintBob(g:C2,x:number,y:number,w:number,time:number){for(const [k,c] of [[1,'#bfe6e0'],[.7,'#f2fff8']] as [number,string][]){const q=w*k/2;box(g,c,x-q+Math.sin(time*2+k)*4,y-k*2,q*.7,2);box(g,c,x+q*.25+Math.sin(time*1.7+k)*4,y+1-k,q*.6,2);}}

// A street hydrant (yellow over a gas main), x..x+w wide on `foot`.
export function paintHydrant(g:C2,x:number,foot:number,w:number,h:number,gas:boolean){const [hi,mid,lo]=gas?['#ffd873','#e0a02c','#9a5e2a']:['#ff8a62','#cf3340','#7e2140'],c=x+w/2;
 box(g,INK,c-5,foot-h-1,10,h+1);box(g,INK,c-8,foot-h*.68,16,8);box(g,INK,c-7,foot-5,14,5);box(g,mid,c-3,foot-h+1,6,h-3);box(g,hi,c-3,foot-h+1,2,h-5);box(g,lo,c+1,foot-h*.5,2,h*.5-3);box(g,mid,c-6,foot-h*.68+2,12,4);box(g,hi,c-6,foot-h*.68+2,3,2);box(g,lo,c-5,foot-h*.3-2,10,2);box(g,mid,c-5,foot-4,10,2);}
// A roadblock's concrete barrier, box x, y, w, h: sloped foot, sunlit top, a striped board and a warning lamp.
export function paintBarrier(g:C2,x:number,y:number,w:number,h:number,time:number,k=0){const f=Math.round(h*.22);box(g,INK,x-3,y-3,w+6,h+4);box(g,INK,x-7,y+h-f-2,w+14,f+4);box(g,'#93697a',x,y,w,h-f);box(g,'#7d586b',x-4,y+h-f,w+8,f);box(g,'#e6b08e',x,y,w,4);box(g,'#c98f86',x-4,y+h-f,w+8,3);box(g,'#6f4d64',x+w-6,y+4,6,h-f-4);
 const by=y+h*.26,bh=Math.max(6,h*.24);box(g,INK,x+2,by-2,w-4,bh+4);for(let q=x+4,i=0;q<x+w-5;q+=8,i++)box(g,i%2?'#f6e2cc':'#e0523c',q,by,Math.min(8,x+w-4-q),bh);const on=Math.sin(time*7+k)>0;box(g,INK,x+w/2-5,y-10,10,9);box(g,on?'#ffd36a':'#a8602e',x+w/2-3,y-8,6,6);if(on)paintGlow(g,x+w/2,y-5,26,'lamp',.6);}
