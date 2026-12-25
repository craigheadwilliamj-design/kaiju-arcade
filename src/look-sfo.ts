// The painted look's San Francisco pieces drawn in code: bridges, cables, the wooden pier, lanterns and fog (docs/PAINTED_LOOK.md).
// Drawing only: every shape is handed the game's own size and place. Colours are [rim light, light, middle, shade, deep], outlined in plum.
import {paintGlow,paintShade} from './look.ts';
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
// Fog rolling in off the bay: a lilac veil, and banks with flat bottoms and lumpy tops that drift past (screen space, 960 x 540).
export function paintFogBank(g:C2,a:number,time:number,drift:number,back:boolean){if(a<=0)return;const o=g.globalAlpha;if(back){g.globalAlpha=a*.5;box(g,'#d9c2dc',0,0,960,540);}
 for(let k=0;k<5;k++){const y=130+k*88,W=1300,dx=((time*drift*(1+k*.35)+k*287)%W+W)%W-170;g.globalAlpha=Math.min(1,a*(back?.42:.3));g.fillStyle=k%2?'#efe0ee':'#e2cfe4';for(let i=0;i<9;i++){const h=Math.round((14+22*Math.abs(Math.sin(i*1.9+k*2.3)))/4)*4,q=dx-190+i*42;g.fillRect(q,y-h,46,h);g.fillRect(q-26+i*2,y,60-i*3,8);}}
 g.globalAlpha=o;}
export function paintBob(g:C2,x:number,y:number,w:number,time:number){for(const [k,c] of [[1,'#bfe6e0'],[.7,'#f2fff8']] as [number,string][]){const q=w*k/2;box(g,c,x-q+Math.sin(time*2+k)*4,y-k*2,q*.7,2);box(g,c,x+q*.25+Math.sin(time*1.7+k)*4,y+1-k,q*.6,2);}}
export {paintShade};
