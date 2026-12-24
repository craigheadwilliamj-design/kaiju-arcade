// The painted look: a test of painted backdrops and building fronts plus a lighting pass, on one scene (the classic Mexico City arena).
// Off unless the page is opened with ?look=mex (or the test build sets window.__lookTest); then V flips between the painted look and
// the current art. Drawing only: nothing here touches hitboxes, timing or saves. docs/PAINTED_LOOK.md has the how and the asset list.
export const lookScene:string|null=(()=>{try{return (window as any).__lookTest??new URLSearchParams(location.search).get('look');}catch{return null;}})();
let on=!!lookScene;
export function lookOn(){return on;}
export function toggleLook(){if(lookScene)on=!on;return on;}
type C2=CanvasRenderingContext2D;
export type Light={x:number,y:number,r:number,a:number,c?:'fire'|'acid'};// world px, radius, strength 0..1

const LAYERS=[// parallax speeds (share of the camera's), back to front. The volcano's smoke is painted on the sky, so those two move together.
 {src:'assets/look/sky.png',speed:.04},{src:'assets/look/far.png',speed:.04},{src:'assets/look/middle.png',speed:.13},{src:'assets/look/near.png',speed:.3}];
// `body` is the part of the picture that covers the building's box (its hitbox); crowns, cornices and flags may overhang it.
const FRONTS:Record<string,{src:string,body:[number,number,number,number]}>={
 hotel:{src:'assets/look/front-hotel.png',body:[8,158,206,720]},apart:{src:'assets/look/front-apart.png',body:[8,43,286,691]},
 office:{src:'assets/look/front-office.png',body:[8,23,263,767]},low:{src:'assets/look/front-low.png',body:[8,60,190,384]}};
const STREET='assets/look/street.png';
const HAZE='255,150,92';

const art=new Map<string,HTMLImageElement|HTMLCanvasElement>();
function canvas(w:number,h:number){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
// Scale2x: doubles pixel art, rounding its stair-steps. The backdrop is drawn about 3 world px per art px, far coarser than the kaiju;
// two passes bring its edges down to the kaiju's grain without blurring them.
function scale2x(src:HTMLCanvasElement|HTMLImageElement){const w=src.width,h=src.height,a=canvas(w,h),g=a.getContext('2d',{willReadFrequently:true})!;g.drawImage(src,0,0);
 const s=new Uint32Array(g.getImageData(0,0,w,h).data.buffer),o=canvas(w*2,h*2),q=o.getContext('2d')!,im=q.createImageData(w*2,h*2),d=new Uint32Array(im.data.buffer);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=s[y*w+x],b=s[Math.max(0,y-1)*w+x],k=s[Math.min(h-1,y+1)*w+x],l=s[y*w+(x+w-1)%w],r=s[y*w+(x+1)%w],i=y*2*w*2+x*2,j=i+w*2;
  const f=b!==k&&l!==r;d[i]=f&&l===b?l:e;d[i+1]=f&&b===r?r:e;d[j]=f&&l===k?l:e;d[j+1]=f&&k===r?r:e;}
 q.putImageData(im,0,0);return o;}
export function loadLook(){if(!lookScene||typeof Image==='undefined')return;
 for(const src of [...LAYERS.map(l=>l.src),...Object.values(FRONTS).map(f=>f.src),STREET]){const im=new Image();
  im.onload=()=>{let v:HTMLImageElement|HTMLCanvasElement=im;if(LAYERS.some(l=>l.src===src))try{v=scale2x(scale2x(im));}catch{}art.set(src,v);};im.src=src;}}

// One soft round glow, tinted once and stretched for every light.
const glows=new Map<string,HTMLCanvasElement>();
function glowDisc(rgb:string){let c=glows.get(rgb);if(!c){c=canvas(128,128);const g=c.getContext('2d')!,r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(.25,`rgba(${rgb},.5)`);r.addColorStop(.6,`rgba(${rgb},.13)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,128,128);glows.set(rgb,c);}return c;}
const RGB={fire:'255,122,40',acid:'150,230,60'};

// Everything big is baked once at the screen's scale (shading and haze included) and only blitted after that.
const bakes=new Map<string,HTMLCanvasElement>();
function scaleOf(ctx:C2){const m=ctx.getTransform();return Math.min(1.5,Math.max(.25,Math.round(Math.hypot(m.a,m.b)*100)/100))||1;}
function bake(key:string,w:number,h:number,s:number,paint:(c:C2)=>void){const k=key+'@'+s;let c=bakes.get(k);if(!c){if(bakes.size>40)bakes.clear();c=canvas(Math.round(w*s),Math.round(h*s));const g=c.getContext('2d')!;g.scale(c.width/w,c.height/h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';paint(g);bakes.set(k,c);}return c;}
// Repeat a baked strip sideways, on whole pixels so nothing shimmers.
function tile(ctx:C2,c:HTMLCanvasElement,w:number,h:number,off:number,y:number,W:number,s:number,sy=0){const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;for(let x=-Math.round((((off%w)+w)%w)*s)/s;x<W;x+=w){const a=Math.max(0,-x),b=Math.min(w,W-x);if(b>a)ctx.drawImage(c,a/w*c.width,sy,(b-a)/w*c.width,c.height-sy,x+a,y,b-a,h);}ctx.imageSmoothingEnabled=o;}
// First row of a baked layer with anything on it (the empty sky above a skyline isn't worth blending).
const tops=new WeakMap<HTMLCanvasElement,number>();
function topOf(c:HTMLCanvasElement){let t=tops.get(c);if(t===undefined){t=0;try{const d=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data;let i=3;while(i<d.length&&!d[i])i+=4;t=Math.min(c.height-1,Math.floor((i>>2)/c.width));}catch{}tops.set(c,t);}return t;}
const H=900;// the backdrop's height in world px: taller than the view from the street
// The backdrop, in the caller's world-scaled space: from `top` down to the street line.
export function paintBackdrop(ctx:C2,W:number,top:number,ground:number,camera:number){
 if(!LAYERS.every(l=>art.has(l.src)))return false;const y0=ground-H,s=scaleOf(ctx);
 LAYERS.forEach((l,i)=>{const im=art.get(l.src)!,w=Math.round(H*im.width/im.height),c=bake(l.src,w,H,s,g=>{g.drawImage(im,0,0,w,H);g.globalCompositeOperation='source-atop';
   // Warm haze: the further back the layer, the paler, thickest at the foot. The near row stays dark, so the kaiju stand out against it.
   const [a,b]=[[0,.12],[.10,.55],[.06,.42],[0,.20]][i],q=g.createLinearGradient(0,H*.35,0,H);q.addColorStop(0,`rgba(${HAZE},${a})`);q.addColorStop(1,`rgba(${HAZE},${b})`);g.fillStyle=q;g.fillRect(0,0,w,H);
   if(i===3){g.fillStyle='rgba(40,20,52,.34)';g.fillRect(0,0,w,H);}
   if(i===0){g.globalCompositeOperation='lighter';g.globalAlpha=.3;for(const x of [.475*w-w,.475*w,.475*w+w])g.drawImage(glowDisc('255,170,80'),x-520,H-470-360,1040,720);
    g.globalAlpha=1;g.globalCompositeOperation='source-over';const t=g.createLinearGradient(0,0,0,300);t.addColorStop(0,'rgba(74,44,84,1)');t.addColorStop(1,'rgba(74,44,84,0)');g.fillStyle=t;g.fillRect(0,0,w,300);}});
  const t=topOf(c)/c.height;tile(ctx,c,w,H*(1-t),camera*l.speed,y0+H*t,W,s,Math.round(t*c.height));});
 if(top<y0){ctx.fillStyle='#4a2c54';ctx.fillRect(0,top,W,y0-top+1);}return true;}
export function paintStreet(ctx:C2,W:number,ground:number,camera:number,bottom:number){const im=art.get(STREET);if(!im)return false;const w=im.width,h=im.height,s=scaleOf(ctx);
 const c=bake(STREET,w,h,s,g=>{g.drawImage(im,0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,140,70,.30)');q.addColorStop(.25,'rgba(120,50,70,.18)');q.addColorStop(1,'rgba(36,24,38,.96)');g.fillStyle=q;g.fillRect(0,0,w,h);});
 tile(ctx,c,w,h,camera,ground-6,W,s);ctx.fillStyle='#251828';ctx.fillRect(0,ground-7+h,W,Math.max(0,bottom-ground+7-h));return true;}

// A painted front over a building's box (x, y, w, h), by the box's own shape; false = no picture, the caller draws the old facade.
const pick=(h:number)=>h>520?'office':h>400?'hotel':h>270?'apart':h>140?'low':null;
export function paintFront(ctx:C2,full:number,x:number,y:number,w:number,h:number){const k=pick(full);if(!k)return false;const f=FRONTS[k],im=art.get(f.src);if(!im)return false;
 const [bx,by,bx1,by1]=f.body,sx=w/(bx1-bx),sy=full/(by1-by),iw=im.width*sx,ih=im.height*sy,s=scaleOf(ctx);
 const c=bake(k+w+'x'+full,iw,ih,s,g=>{g.drawImage(im,0,0,iw,ih);g.globalCompositeOperation='source-atop';
  // Shade gathers toward the street, and the west edge takes the sun.
  const q=g.createLinearGradient(0,ih-full*.6,0,ih);q.addColorStop(0,'rgba(46,22,52,0)');q.addColorStop(1,'rgba(46,22,52,.42)');g.fillStyle=q;g.fillRect(0,0,iw,ih);g.fillStyle='rgba(255,192,120,.5)';g.fillRect(bx*sx,by*sy,2,full);
  const e=g.createLinearGradient(bx1*sx-w*.3,0,bx1*sx,0);e.addColorStop(0,'rgba(46,22,52,0)');e.addColorStop(1,'rgba(46,22,52,.4)');g.fillStyle=e;g.fillRect(0,0,iw,ih);});
 const o=ctx.imageSmoothingEnabled,K=h/full;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x-bx*sx,y-by*sy*K,iw,ih*K);ctx.imageSmoothingEnabled=o;return true;}

// A burning building: tongues that swell, climb, redden and go up as smoke. Same place and time, same flame: nothing is stored.
const FLAME=['#fff0b0','#ffc84a','#ff9526','#f0581c','#a8301e','#4a2c3a'];
export function paintBlaze(ctx:C2,x:number,y:number,w:number,h:number,heat:number,time:number,seed=0){const n=Math.round(16+w/4);
 for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++){const a=(i*.618034)%1,b=(i*.754877+seed*.0137)%1,p=(time*(.75+b*.5)+a*7+seed*.031)%1,smoke=p>.72;if(smoke!==(pass===0))continue;
  const row=(i%5)/5,cx=x+w*(.08+.84*b)+Math.sin(time*5+i*2.3)*5*p,cy=y+h*.5*row*heat+8-p*(46+40*a)*heat-(smoke?(p-.72)*150:0),r=(smoke?9+(p-.72)*50:(1-p)*8+3)*(.7+.6*a)*Math.sqrt(heat);
  ctx.globalAlpha=smoke?.5*(1-p)/.28:.92;ctx.fillStyle=FLAME[Math.min(5,Math.floor(p*7))];ctx.beginPath();ctx.ellipse(cx,cy,r*.72,r*(smoke?.8:1.35),0,0,7);ctx.fill();}
 ctx.globalAlpha=1;}

export function contactShadow(ctx:C2,cx:number,ground:number,w:number,lift:number){const k=Math.max(0,1-lift/420);if(k<=0)return;ctx.save();ctx.globalAlpha=.62*k;ctx.translate(cx,ground+5);ctx.scale(1,.11);
 const r=w*(.62+.25*(1-k)),g=ctx.createRadialGradient(0,0,r*.15,0,0,r);g.addColorStop(0,'rgba(18,8,24,1)');g.addColorStop(.6,'rgba(18,8,24,.75)');g.addColorStop(1,'rgba(18,8,24,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.restore();}

// A lit sprite: `draw` paints it into an offscreen canvas (the box x, y, w, h of the caller's space), which is shaded toward the feet, washed by
// nearby fire, and edged with a rim of sunset light and of firelight on the side it comes from.
const pads=new Map<string,[HTMLCanvasElement,HTMLCanvasElement]>();
export function litSprite(main:C2,id:string,draw:(c:C2)=>void,x:number,y:number,w:number,h:number,lights:Light[],camera:number){
 const m=main.getTransform(),s=Math.hypot(m.a,m.b),W=Math.ceil(w*s),H=Math.ceil(h*s);let p=pads.get(id);if(!p){p=[canvas(W,H),canvas(W,H)];pads.set(id,p);}
 const [A,B]=p;if(A.width!==W||A.height!==H){A.width=B.width=W;A.height=B.height=H;}
 const a=A.getContext('2d')!,b=B.getContext('2d')!;a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-over';a.clearRect(0,0,W,H);a.setTransform(s,0,0,s,-x*s,-y*s);a.imageSmoothingEnabled=false;draw(a);
 a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;
 const near=lights.map(l=>{const dx=(l.x-camera-x)*s,dy=(l.y-y)*s,cx=W/2,cy=H*.6,d=Math.hypot(dx-cx,dy-cy)/s;return {l,dx,dy,k:l.a*Math.max(0,1-d/(l.r*1.6)),side:dx-cx};}).filter(q=>q.k>.03).sort((p,q)=>q.k-p.k);
 const rim=(ox:number,oy:number,color:string,alpha:number)=>{b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.globalCompositeOperation='copy';b.drawImage(A,0,0);b.globalCompositeOperation='destination-out';b.drawImage(A,ox*s,oy*s);b.globalCompositeOperation='source-in';b.fillStyle=color;b.fillRect(0,0,W,H);
  a.globalCompositeOperation='source-atop';a.globalAlpha=alpha;a.drawImage(B,0,0);a.globalAlpha=1;};
 a.globalCompositeOperation='source-atop';const g=a.createLinearGradient(0,H*.4,0,H);g.addColorStop(0,'rgba(58,31,61,0)');g.addColorStop(1,'rgba(58,31,61,.38)');a.fillStyle=g;a.fillRect(0,0,W,H);
 rim(1.6,2.4,'#ffd08a',.85);
 const f=near[0];if(f){const r=f.l.r*1.5*s,q=a.createRadialGradient(f.dx,f.dy,0,f.dx,f.dy,r),c=RGB[f.l.c??'fire'];q.addColorStop(0,`rgba(${c},${.3*f.k})`);q.addColorStop(1,`rgba(${c},0)`);a.globalCompositeOperation='source-atop';a.fillStyle=q;a.fillRect(0,0,W,H);rim(f.side>0?-3:3,1,f.l.c==='acid'?'#d8ff7a':'#ffab45',Math.min(1,f.k*1.3));}
 a.globalCompositeOperation='source-over';main.drawImage(A,x,y,W/s,H/s);}

// Light thrown on the scene: a glow round each source and a pool of it on the street below.
export function paintLights(ctx:C2,lights:Light[],camera:number,ground:number,W:number,front=false){if(!lights.length)return;ctx.save();ctx.globalCompositeOperation='lighter';
 for(const l of lights){const x=l.x-camera,d=glowDisc(RGB[l.c??'fire']);if(x<-l.r||x>W+l.r)continue;ctx.globalAlpha=Math.min(1,l.a*(front?.13:.5));ctx.drawImage(d,x-l.r,l.y-l.r,l.r*2,l.r*2);
  if(front)continue;const up=ground-l.y,k=l.a*Math.max(0,1-up/(l.r*1.5));if(k>0){ctx.globalAlpha=k*.55;ctx.drawImage(d,x-l.r*1.1,ground-l.r*.06,l.r*2.2,l.r*.3);}}
 ctx.restore();}
// Embers and ash drifting on the warm air (world space, wraps round the view).
export function paintEmbers(ctx:C2,W:number,ground:number,camera:number,time:number){for(let i=0;i<54;i++){const a=(i*0.618034)%1,b=(i*0.754877)%1,z=.4+b*.8,x=(((a*W*1.3+time*(14+30*b)+Math.sin(time*.8+i)*22-camera*z*.6)%(W+80))+W+80)%(W+80)-40,y=ground-((b*860+time*(16+34*a))%860);
  ctx.globalAlpha=(.35+.45*Math.abs(Math.sin(time*2.2+i*1.7)))*(i%3?1:.6);const s=i%3?2.6*z:3.4*z;ctx.fillStyle=i%3?(i%2?'#ffb35c':'#ff7a3a'):'#5a3a52';ctx.fillRect(x,y,s,s);}ctx.globalAlpha=1;}
// A dust or smoke particle as a soft churning puff instead of a square.
export function paintPuff(ctx:C2,x:number,y:number,size:number,life:number,color:string){const r=size*(2.4+Math.max(0,1-life)*2.6);ctx.globalAlpha=Math.min(.55,life*.8);ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.globalAlpha=1;}

// Screen-space finish under the HUD: a plum vignette. (A real bloom, reading the frame back each frame, more than halved the frame rate.)
export function paintFinish(ctx:C2){const s=scaleOf(ctx),c=bake('vignette',960,540,s,g=>{g.scale(1,540/960);const q=g.createRadialGradient(480,440,240,480,480,660);q.addColorStop(0,'rgba(38,16,44,0)');q.addColorStop(1,'rgba(38,16,44,.5)');g.fillStyle=q;g.fillRect(0,0,960,960);});ctx.drawImage(c,0,0,960,540);}
