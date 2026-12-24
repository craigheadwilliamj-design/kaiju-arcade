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
 hotel:{src:'assets/look/front-hotel.png',body:[8,52,264,880]},apart:{src:'assets/look/front-apart.png',body:[12,0,260,524]},
 office:{src:'assets/look/front-office.png',body:[0,4,240,828]},low:{src:'assets/look/front-low.png',body:[16,8,192,364]}};
const STREET='assets/look/street.png',PROPS='assets/look/props.png';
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
 try{const f=new FontFace('Kaiju HUD',"url('assets/look/hud-font.woff2')");(document as any).fonts.add(f);f.load().catch(()=>{});}catch{}
 for(const src of [...LAYERS.map(l=>l.src),...Object.values(FRONTS).map(f=>f.src),STREET,PROPS]){const im=new Image();
  im.onload=()=>{let v:HTMLImageElement|HTMLCanvasElement=im;if(LAYERS.some(l=>l.src===src))try{v=scale2x(scale2x(im));}catch{}art.set(src,v);};im.src=src;}}

// One soft round glow, tinted once and stretched for every light.
const glows=new Map<string,HTMLCanvasElement>();
function glowDisc(rgb:string){let c=glows.get(rgb);if(!c){c=canvas(128,128);const g=c.getContext('2d')!,r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(.25,`rgba(${rgb},.5)`);r.addColorStop(.6,`rgba(${rgb},.13)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,128,128);glows.set(rgb,c);}return c;}
const RGB={fire:'255,122,40',acid:'150,230,60'},LAMP='255,196,110';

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
 const layer=(i:number)=>{const l=LAYERS[i],im=art.get(l.src)!,w=Math.round(H*im.width/im.height),c=bake(l.src,w,H,s,g=>{g.drawImage(im,0,0,w,H);g.globalCompositeOperation='source-atop';
   // Warm haze: the further back the layer, the paler, thickest at the foot. The near row stays dark, so the kaiju stand out against it.
   const [a,b]=[[0,.12],[.10,.55],[.06,.42],[0,.20]][i],q=g.createLinearGradient(0,H*.35,0,H);q.addColorStop(0,`rgba(${HAZE},${a})`);q.addColorStop(1,`rgba(${HAZE},${b})`);g.fillStyle=q;g.fillRect(0,0,w,H);
   if(i===3){g.fillStyle='rgba(40,20,52,.34)';g.fillRect(0,0,w,H);}
   if(i===0){g.globalCompositeOperation='lighter';g.globalAlpha=.3;for(const x of [.475*w-w,.475*w,.475*w+w])g.drawImage(glowDisc('255,170,80'),x-520,H-470-360,1040,720);
    g.globalAlpha=1;g.globalCompositeOperation='source-over';const t=g.createLinearGradient(0,0,0,300);t.addColorStop(0,'rgba(74,44,84,1)');t.addColorStop(1,'rgba(74,44,84,0)');g.fillStyle=t;g.fillRect(0,0,w,300);}});return {c,w,l};};
 // Sky and far mountains move together, so they are one opaque picture: one full-screen blend fewer each frame.
 const back=()=>{const far=layer(1),sky=layer(0);return {c:bake('sky+far',sky.w,H,s,g=>{g.setTransform(1,0,0,1,0,0);g.drawImage(sky.c,0,0);g.drawImage(far.c,0,0);}),w:sky.w,l:sky.l};};
 const one=LAYERS[0].speed===LAYERS[1].speed;for(const {c,w,l} of one?[back(),layer(2),layer(3)]:[0,1,2,3].map(layer)){const t=topOf(c)/c.height;tile(ctx,c,w,H*(1-t),camera*l.speed,y0+H*t,W,s,Math.round(t*c.height));}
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
export function paintBlaze(ctx:C2,x:number,y:number,w:number,h:number,heat:number,time:number,seed=0,size=1){const n=Math.round((16+w/4)/size);
 for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++){const a=(i*.618034)%1,b=(i*.754877+seed*.0137)%1,p=(time*(.75+b*.5)+a*7+seed*.031)%1,smoke=p>.72;if(smoke!==(pass===0))continue;
  const row=(i%5)/5,cx=x+w*(.08+.84*b)+Math.sin(time*5+i*2.3)*5*p,cy=y+h*.5*row*heat+8*size-p*(46+40*a)*heat-(smoke?(p-.72)*150*size:0),r=(size<1?size*1.35:1)*(smoke?9+(p-.72)*50:(1-p)*8+3)*(.7+.6*a)*Math.sqrt(heat);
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

// ---- Vehicles, troops, people and street furniture: one sheet (assets/look/props.png), every picture facing right ----
type Cell=[number,number,number,number];
const CELLS:Record<string,Cell>={'lamp':[0, 0, 58, 188],'kiosk':[60, 0, 82, 86],'artillery':[144, 0, 118, 66],'emplacement':[264, 0, 92, 66],'civ2':[358, 0, 24, 72],'apc':[384, 0, 108, 58],'police-run':[494, 0, 416, 70],'tank':[912, 0, 118, 56],'civ1-run':[1032, 0, 416, 68],'police':[1450, 0, 46, 68],'civ0':[1498, 0, 22, 68],'civ0-run':[1522, 0, 448, 68],'civ2-run':[0, 190, 432, 68],'soldier':[434, 190, 58, 66],'civ1':[494, 190, 32, 66],'soldier-run':[528, 190, 464, 66],'bomber':[994, 190, 132, 52],'bus':[1128, 190, 140, 52],'bus-red':[1270, 190, 140, 52],'heli':[1412, 190, 126, 48],'face-mogurodon':[1540, 190, 64, 64],'face-tlezcatl':[1606, 190, 64, 64],'van':[1672, 190, 86, 46],'van-teal':[1760, 190, 86, 46],'patrol':[1848, 190, 96, 42],'jet':[0, 260, 110, 40],'car':[112, 260, 82, 32],'car-cream':[196, 260, 82, 32],'car-red':[280, 260, 82, 32],'taxi':[364, 260, 62, 32],'car2':[428, 260, 90, 30],'car2-blue':[520, 260, 90, 30],'car2-white':[612, 260, 90, 30]};
// World px per art px. People share one scale; vehicles are sized to sit on their hitboxes, a touch longer than the box.
const PERSON=.482,SIZE:Record<string,number>={car:0.681,'car-cream':0.681,'car-red':0.681,car2:0.652,'car2-blue':0.652,'car2-white':0.652,taxi:0.812,van:0.797,'van-teal':0.797,bus:0.754,'bus-red':0.754,patrol:0.609,apc:0.58,tank:0.638,artillery:0.58,emplacement:0.522, heli:0.609,jet:0.652,bomber:0.667,lamp:0.493,kiosk:0.776};
const RUN=8;
const propArt=new Map<string,HTMLCanvasElement>();
function box(name:string){const c=CELLS[name],run=name.endsWith('-run'),k=SIZE[name]??PERSON;return {c,run,cw:run?c[2]/RUN:c[2],k,w:Math.max(2,Math.round((run?c[2]/RUN:c[2])*k/2)*2),h:Math.round(c[3]*k)};}
export function propSize(name:string){const b=box(name);return {w:b.w,h:b.h};}
export type PropState=''|'wreck'|'flash';
// Draw one, standing on (cx, foot) in the caller's space. Baked per size and state, then only blitted. False: not loaded yet.
export function paintProp(ctx:C2,name:string,cx:number,foot:number,state:PropState='',frame=0){const im=art.get(PROPS);if(!im||!CELLS[name])return false;const b=box(name),s=scaleOf(ctx),f=b.run?((Math.floor(frame)%RUN)+RUN)%RUN:0,key=`${name}|${f}|${state}@${s}`;
 let c=propArt.get(key);if(!c){if(propArt.size>260)propArt.clear();c=canvas(b.w*s,b.h*s);const g=c.getContext('2d')!,W=c.width,H=c.height;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(im,b.c[0]+f*b.cw,b.c[1],b.cw,b.c[3],0,0,W,H);g.globalCompositeOperation='source-atop';
  if(state==='flash'){g.fillStyle='#fff';g.fillRect(0,0,W,H);}
  else{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(255,190,110,.16)');q.addColorStop(.45,'rgba(255,150,90,0)');q.addColorStop(1,'rgba(46,22,52,.34)');g.fillStyle=q;g.fillRect(0,0,W,H);
   if(state==='wreck'){g.fillStyle='rgba(22,13,24,.74)';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,110,40,.35)';for(let i=0;i<5;i++)g.fillRect(W*((i*.618+.1)%1),H*(.3+.12*i),Math.max(1,W*.05),Math.max(1,s));}}
  propArt.set(key,c);}
 ctx.drawImage(c,cx-b.w/2,foot-b.h,b.w,b.h);return true;}
export function paintFace(ctx:C2,name:string,x:number,y:number,size:number,left=false){const im=art.get(PROPS),c=CELLS['face-'+name];if(!im||!c)return false;const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.save();ctx.translate(x+(left?size:0),y);ctx.scale(left?-1:1,1);ctx.drawImage(im,c[0],c[1],c[2],c[3],0,0,size,size);ctx.restore();ctx.imageSmoothingEnabled=o;return true;}
// One soft dark oval, stretched under each thing on the street.
let shade:HTMLCanvasElement|null=null;
export function paintShade(ctx:C2,cx:number,ground:number,w:number,a=.6){if(!shade){shade=canvas(64,16);const g=shade.getContext('2d')!;g.scale(1,.25);const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(18,8,24,1)');r.addColorStop(.6,'rgba(18,8,24,.7)');r.addColorStop(1,'rgba(18,8,24,0)');g.fillStyle=r;g.fillRect(0,0,64,64);}
 ctx.globalAlpha=a;ctx.drawImage(shade,cx-w*.6,ground-4,w*1.2,9);ctx.globalAlpha=1;}
const GLOW:Record<string,string>={lamp:LAMP,shot:'255,214,120',red:'255,60,60',blue:'70,130,255',pink:'255,120,200'};
export function paintGlow(ctx:C2,x:number,y:number,r:number,kind:string,a:number){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(glowDisc(GLOW[kind]),x-r,y-r,r*2,r*2);ctx.restore();}
// Smoke off a wreck or a hurt vehicle: puffs that rise, swell and thin.
export function paintSmoke(ctx:C2,x:number,y:number,size:number,time:number,seed:number){for(let i=0;i<4;i++){const p=(time*.55+i/4+seed*.137)%1;ctx.globalAlpha=.5*(1-p)*Math.min(1,p*6);ctx.fillStyle=i%2?'#4a3a48':'#352a38';ctx.beginPath();ctx.arc(x+Math.sin(time*1.6+i*2+seed)*4*p+p*8,y-p*size*3.2,size*(.35+p*.6),0,7);ctx.fill();}ctx.globalAlpha=1;}
// Blurred blades over a helicopter's mast (hx, hy), reach r.
export function paintRotor(ctx:C2,hx:number,hy:number,r:number,time:number){ctx.fillStyle='rgba(30,18,34,.28)';ctx.beginPath();ctx.ellipse(hx,hy,r,r*.09,0,0,7);ctx.fill();for(const o of [0,1.6]){const k=Math.cos(time*41+o);ctx.fillStyle='rgba(28,18,30,.8)';ctx.fillRect(hx-Math.abs(k)*r,hy-1,Math.abs(k)*r*2,1.6);}ctx.fillStyle='rgba(255,200,130,.35)';ctx.fillRect(hx-r*.9,hy-1.6,r*1.8,.7);}
// A round in flight: a hot streak with a glow behind it.
export function paintTracer(ctx:C2,x:number,y:number,vx:number,vy:number,len:number,w:number){const v=Math.hypot(vx,vy)||1,dx=vx/v*len,dy=vy/v*len;ctx.lineCap='round';ctx.lineWidth=w*2;ctx.strokeStyle='rgba(255,130,50,.45)';ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x,y);ctx.stroke();ctx.lineWidth=w;ctx.strokeStyle='#fff0b8';ctx.beginPath();ctx.moveTo(x-dx*.45,y-dy*.45);ctx.lineTo(x,y);ctx.stroke();ctx.lineCap='butt';}

// ---- HUD skin: the game's own HUD colours mapped to plum and amber, a pixel font, panels and bevelled bars ----
const SKIN:Record<string,string>={'#15262c':'#1c1026','#15262cd0':'#1c1026d8','#15262cdd':'#1c1026e6','#213a40':'#2a1735e0','#334744':'#4a3150','#263b3c':'#4a3150','#293e3c':'#4a3150','#aabe9b':'#ff9a52','#56685d':'#8a5a5e','#7f948f':'#9a6f86','#4a5650':'#5a3f58',
 '#a4b6a8':'#d9a58c','#8fa39e':'#d9a58c','#9aaea2':'#d9a58c','#c5cabb':'#e8c9ac','#e4e7d1':'#ffeccd','#e7edde':'#fff3dc','#f0dca0':'#ffd98a'};
export function skinColor(c:string){return SKIN[c]??c;}
export const HUD_INK='#ffe9c6',HUD_FONT="'Kaiju HUD',monospace";
export function paintPanel(ctx:C2,x:number,y:number,w:number,h:number){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(58,30,66,.93)');g.addColorStop(1,'rgba(26,13,36,.93)');
 ctx.fillStyle='#120818';ctx.fillRect(x+1,y-1,w-2,h+2);ctx.fillRect(x-1,y+1,w+2,h-2);ctx.fillStyle='#c26a45';ctx.fillRect(x+1,y,w-2,h);ctx.fillRect(x,y+1,w,h-2);ctx.fillStyle='#1c1026';ctx.fillRect(x+1,y+1,w-2,h-2);ctx.fillStyle=g;ctx.fillRect(x+1,y+1,w-2,h-2);ctx.fillStyle='rgba(255,205,140,.5)';ctx.fillRect(x+2,y,w-4,1);}
export function paintBar(ctx:C2,x:number,y:number,w:number,h:number,k:number,color:string,ghost=0,marks:number[]=[]){k=Math.max(0,Math.min(1,k));ctx.fillStyle='#120818';ctx.fillRect(x-2,y-2,w+4,h+4);ctx.fillStyle='#c26a45';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle='#2b1833';ctx.fillRect(x,y,w,h);
 if(ghost>k){ctx.fillStyle='#fff0f6';ctx.fillRect(x,y,w*Math.min(1,ghost),h);}
 ctx.fillStyle=color;ctx.fillRect(x,y,w*k,h);ctx.fillStyle='rgba(255,255,255,.38)';ctx.fillRect(x,y,w*k,Math.max(1,h*.28));ctx.fillStyle='rgba(30,8,36,.32)';ctx.fillRect(x,y+h*.68,w*k,h*.32);
 for(const m of marks){ctx.fillStyle='#fff0df';ctx.fillRect(x+w*m-.5,y-3,1.5,h+6);}}
export function paintHeader(ctx:C2,h:number){const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a1e42');g.addColorStop(1,'#1c1026');ctx.fillStyle=g;ctx.fillRect(0,0,960,h);ctx.fillStyle='#120818';ctx.fillRect(0,h,960,3);ctx.fillStyle='#ff9a52';ctx.fillRect(0,h-1,960,1.5);ctx.fillStyle='rgba(255,170,100,.25)';ctx.fillRect(0,h-3,960,2);}
