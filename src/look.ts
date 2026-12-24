// The painted look: painted backdrops, building fronts, vehicles, effects and HUD plus a lighting pass, for one city so far.
// On for Mexico City (game.ts looking()). ?look=mex, or window.__lookTest, opens its test scene, where V flips between the painted look
// and the old art. Drawing only: nothing here touches hitboxes, timing or saves. docs/PAINTED_LOOK.md has the how and the asset list.
import {HITS} from './look-hits.ts';
export const lookScene:string|null=(()=>{try{return (window as any).__lookTest??new URLSearchParams(location.search).get('look');}catch{return null;}})();
// In the real game the look is on for Mexico City, but only once all its shared art has arrived: until then (or if a file fails) the old
// art draws, never half of each. The test scene shows it straight away and can flip it.
let on=true,ready=false,marked=false,menued=false,inMenu=false;
export function lookOn(){return on&&(!!lookScene||(ready||=CORE.every(src=>art.has(src))));}
export function toggleLook(){if(lookScene)on=!on;return on;}
// The menus' picture needs only a few of those files (paintMenu, src/look-menu.ts).
export function menuOn(){return on&&(menued||=MENU.every(src=>art.has(src)));}
export function markLook(v:boolean,menu=false){if(v!==marked)try{document.body.classList.toggle('painted',marked=v);}catch{}if(menu!==inMenu)try{document.body.classList.toggle('in-menu',inMenu=menu);}catch{}}// the touch buttons' colours (public/style.css)
type C2=CanvasRenderingContext2D;
type Cell=[number,number,number,number];
export type Light={x:number,y:number,r:number,a:number,c?:'fire'|'acid'|'gem'|'venom'};// world px, radius, strength 0..1

const LAYERS=[// parallax speeds (share of the camera's), back to front. The volcano's smoke is painted on the sky, so those two move together.
 {src:'assets/look/sky.png',speed:.04},{src:'assets/look/far.png',speed:.04},{src:'assets/look/middle.png',speed:.13},{src:'assets/look/near.png',speed:.3}];
// `body` is the part of the picture that covers the building's box (its hitbox); crowns, cornices and flags may overhang it.
const FRONTS:Record<string,{src:string,body:[number,number,number,number]}>={
 hotel:{src:'assets/look/front-hotel.png',body:[8,52,264,880]},apart:{src:'assets/look/front-apart.png',body:[12,0,260,524]},
 office:{src:'assets/look/front-office.png',body:[0,100,280,876]},low:{src:'assets/look/front-low.png',body:[16,8,192,364]}};
const STREET='assets/look/street.png',PROPS='assets/look/props.png',FX='assets/look/fx.png',SWING='assets/look/swings.png';
export const ATK='assets/look/attacks.png',artOf=(src:string)=>art.get(src);
const HAZE='255,150,92';
// The route's sheet (assets/look/city.png): each picture's cell, and inside it the box that covers the thing's own box.
const CITY_CELLS:Record<string,[Cell,Cell]>={latino:[[0,0,112,412],[6,66,106,412]],glassn:[[113,0,53,363],[4,14,49,363]],angel:[[167,0,48,360],[0,8,48,360]],cathedral:[[216,0,96,304],[0,45,96,304]],mayor:[[313,0,96,298],[4,42,92,298]],olimpico:[[410,0,112,274],[1,-29,111,274]],glassx:[[523,0,52,268],[2,33,50,268]],reforma:[[576,0,112,257],[22,60,95,257]],bellas:[[689,0,112,253],[3,-31,108,253]],biblioteca:[[802,0,112,236],[14,0,99,236]],brutal:[[915,0,69,230],[3,12,66,230]],glassu:[[0,413,84,213],[6,4,78,213]],castle:[[85,413,128,188],[10,13,118,188]],hotelb:[[214,413,60,166],[3,13,57,166]],hotelc:[[275,413,64,160],[0,0,64,160]],apartb:[[340,413,60,124],[3,0,58,124]],apartd:[[401,413,59,122],[3,12,55,122]],apartc:[[461,413,48,121],[0,6,48,121]],midb:[[510,413,48,84],[2,3,45,84]],midd:[[559,413,48,84],[2,1,46,84]],midc:[[608,413,48,83],[3,0,45,83]],mercado:[[657,413,176,76],[0,0,176,76]],museo:[[0,627,222,75],[0,0,222,75]],lowb:[[223,627,52,71],[3,7,49,71]],lowc:[[276,627,50,65],[2,3,48,65]],templo:[[327,627,124,60],[0,0,124,60]],seats:[[452,627,182,60],[0,0,182,60]],campo:[[635,627,153,59],[0,16,153,59]],ahuejote:[[789,627,31,58],[0,0,31,58]],belial:[[821,627,56,56],[0,0,56,56]],kaiban:[[878,627,56,56],[0,0,56,56]],sargathoth:[[935,627,56,56],[0,0,56,56]],mechakaiban:[[0,703,56,56],[0,0,56,56]],float1:[[57,703,56,47],[0,0,56,47]],palace:[[114,703,152,45],[0,16,152,45]],atomotitan:[[267,703,44,44],[0,0,44,44]],treeb:[[312,703,40,43],[0,0,40,43]],sunstone:[[353,703,40,43],[0,0,40,43]],float2:[[394,703,48,42],[0,0,48,42]],float3:[[443,703,55,42],[0,0,55,42]],tree:[[499,703,40,42],[0,0,40,42]],myrmex:[[540,703,42,42],[0,0,42,42]],command:[[583,703,64,38],[0,0,64,38]],guard:[[648,703,37,35],[0,0,37,35]],estacion:[[686,703,104,33],[0,0,104,33]],tram:[[791,703,72,31],[0,11,72,31]],fountain:[[864,703,48,30],[0,0,48,30]],zoopen:[[913,703,63,29],[0,0,63,29]],stall:[[977,703,37,29],[0,0,37,29]],boat1:[[0,760,64,29],[0,0,64,29]],boat3:[[65,760,60,29],[0,0,60,29]],stallb:[[126,760,37,29],[0,0,37,29]],stallc:[[164,760,37,29],[0,0,37,29]],stalld:[[202,760,37,29],[0,0,37,29]],boat2:[[240,760,62,28],[0,0,62,28]],patrolboat:[[303,760,50,28],[0,0,50,28]],metrobus:[[354,760,80,25],[0,0,80,25]],choza:[[435,760,38,24],[0,0,38,24]],rowboats:[[474,760,65,23],[0,0,65,23]]};
// The route's own scenery: which middle and near layers stand behind a level (none = the classic city), and which fronts line its street.
type Scenery='city'|'reforma'|'park'|'campus'|'colonia'|'stands'|'canal';
const CITY='assets/look/city.png',CORE=[...LAYERS.map(l=>l.src),...Object.values(FRONTS).map(f=>f.src),STREET,PROPS,FX,ATK,SWING,'assets/look/city.png'],MENU=[...LAYERS.map(l=>l.src),STREET,FX,ATK],LAYERED:Scenery[]=['reforma','park','campus','colonia','stands','canal'];
const STREETS:Record<string,string[]>={classic:['office','hotel','apart','low'],centro:['hotel','hotelc','apart','apartb','apartd','low','midb','midc','midd','lowc','apartc'],
 alameda:['office','brutal','hotel','hotelb','hotelc','apart','apartb','apartc','midb','midc','low','glassn'],reforma:['glassx','glassu','glassn','brutal','office','hotelb','apartc','midb','lowc'],
 park:['glassu','brutal','office','hotelb','hotel','apartc','apartb','midb','lowc','glassn','glassx'],campus:['brutal','office','hotelb','apartc','lowc','midd','lowb'],
 colonia:['hotelb','brutal','apartc','apart','lowb','lowc','midb','low'],canal:['lowb','lowc','apartc']};
const LEVELS_LOOK:[Scenery,string][]=[['city','classic'],['city','centro'],['city','centro'],['city','centro'],['park','alameda'],['reforma','reforma'],['park','park'],['campus','campus'],['colonia','colonia'],['stands','colonia'],['canal','canal']];
let scenery:Scenery='city',street='classic',ash=0;
// Level n of the route (0 = the classic arena) and how far the volcano has got (0..4).
export function setLookLevel(n:number,volcano:number){const [s,st]=LEVELS_LOOK[n]??LEVELS_LOOK[0];ash=volcano;if(s!==scenery||st!==street){scenery=s;street=st;bakes.clear();cells2x.clear();}
 for(const l of LAYERED)for(const k of ['middle','near']){const src=`assets/look/${k}-${l}.png`;if(l===s)fetchArt(src,true);else art.delete(src);}}
// Sceneries painted at a closer range than the street's own buildings, brought down to their size: [middle, near].
const SMALLER:Partial<Record<Scenery,number[]>>={colonia:[1,.6],campus:[.72,.56],park:[.66,.5],stands:[.72,.8],canal:[.72,.5]};
const layerSrc=(i:number)=>i>1&&scenery!=='city'?LAYERS[i].src.replace('.png',`-${scenery}.png`):LAYERS[i].src;

const art=new Map<string,HTMLImageElement|HTMLCanvasElement>();
function canvas(w:number,h:number){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
// Scale2x: doubles pixel art, rounding its stair-steps. The backdrop is drawn about 3 world px per art px, far coarser than the kaiju;
// two passes bring its edges down to the kaiju's grain without blurring them.
function scale2x(src:HTMLCanvasElement|HTMLImageElement){const w=src.width,h=src.height,a=canvas(w,h),g=a.getContext('2d',{willReadFrequently:true})!;g.drawImage(src,0,0);
 const s=new Uint32Array(g.getImageData(0,0,w,h).data.buffer),o=canvas(w*2,h*2),q=o.getContext('2d')!,im=q.createImageData(w*2,h*2),d=new Uint32Array(im.data.buffer);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=s[y*w+x],b=s[Math.max(0,y-1)*w+x],k=s[Math.min(h-1,y+1)*w+x],l=s[y*w+(x+w-1)%w],r=s[y*w+(x+1)%w],i=y*2*w*2+x*2,j=i+w*2;
  const f=b!==k&&l!==r;d[i]=f&&l===b?l:e;d[i+1]=f&&b===r?r:e;d[j]=f&&l===k?l:e;d[j+1]=f&&k===r?r:e;}
 q.putImageData(im,0,0);return o;}
export function loadMenuLook(){loadLook(MENU);}
let fonted=false;
// Fetches the shared art; safe to call again (it only asks for what is missing).
export function loadLook(srcs=CORE){if(typeof Image==='undefined')return;
 if(!fonted)try{fonted=true;const f=new FontFace('Kaiju HUD',"url('assets/look/hud-font.woff2')");(document as any).fonts.add(f);f.load().catch(()=>{});}catch{}
 for(const src of srcs)fetchArt(src,LAYERS.some(l=>l.src===src));}
const asked=new Set<string>();
// The story pictures (src/look-story.ts), by name. They are big once enlarged, so only the ones last asked for are kept.
const TALE='assets/look/story-';let tales=new Set<string>();
export function loadStory(names:string[]){if(!on)return;tales=new Set(names.map(n=>`${TALE}${n}.png`));for(const src of [...art.keys()])if(src.startsWith(TALE)&&!tales.has(src))art.delete(src);for(const src of tales)fetchArt(src,true);}
export function storyOn(names:string[]){return menuOn()&&names.every(n=>art.has(`${TALE}${n}.png`));}
export function paintStill(ctx:C2,name:string,x:number,y:number,w:number,h:number){const im=art.get(`${TALE}${name}.png`);if(!im)return;const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,x,y,w,h);ctx.imageSmoothingEnabled=o;}
function fetchArt(src:string,smooth:boolean){if(art.has(src)||asked.has(src)||typeof Image==='undefined')return;asked.add(src);const im=new Image();
 im.onload=()=>{asked.delete(src);if(src.startsWith(TALE)&&!tales.has(src))return;let v:HTMLImageElement|HTMLCanvasElement=im;if(smooth)try{v=scale2x(scale2x(im));}catch{}art.set(src,v);};im.onerror=()=>asked.delete(src);im.src=src;}

// One soft round glow, tinted once and stretched for every light.
const glows=new Map<string,HTMLCanvasElement>();
function glowDisc(rgb:string){let c=glows.get(rgb);if(!c){c=canvas(128,128);const g=c.getContext('2d')!,r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(.25,`rgba(${rgb},.5)`);r.addColorStop(.6,`rgba(${rgb},.13)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,128,128);glows.set(rgb,c);}return c;}
const RGB={fire:'255,122,40',acid:'150,230,60',gem:'255,120,200',venom:'190,80,255'},LAMP='255,196,110';

// Everything big is baked once at the screen's scale (shading and haze included) and only blitted after that.
const bakes=new Map<string,HTMLCanvasElement>();
function scaleOf(ctx:C2){const m=ctx.getTransform();return Math.min(1.5,Math.max(.25,Math.round(Math.hypot(m.a,m.b)*100)/100))||1;}
function bake(key:string,w:number,h:number,s:number,paint:(c:C2)=>void){const k=key+'@'+s;let c=bakes.get(k);if(!c){if(bakes.size>120)bakes.clear();c=canvas(Math.round(w*s),Math.round(h*s));const g=c.getContext('2d')!;g.scale(c.width/w,c.height/h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';paint(g);bakes.set(k,c);}return c;}
// Repeat a baked strip sideways, on whole pixels so nothing shimmers.
function tile(ctx:C2,c:HTMLCanvasElement,w:number,h:number,off:number,y:number,W:number,s:number,sy=0){const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;for(let x=-Math.round((((off%w)+w)%w)*s)/s;x<W;x+=w){const a=Math.max(0,-x),b=Math.min(w,W-x);if(b>a)ctx.drawImage(c,a/w*c.width,sy,(b-a)/w*c.width,c.height-sy,x+a,y,b-a,h);}ctx.imageSmoothingEnabled=o;}
// First row of a baked layer with anything on it (the empty sky above a skyline isn't worth blending).
const tops=new WeakMap<HTMLCanvasElement,number>();
function topOf(c:HTMLCanvasElement){let t=tops.get(c);if(t===undefined){t=0;try{const d=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data;let i=3;while(i<d.length&&!d[i])i+=4;t=Math.min(c.height-1,Math.floor((i>>2)/c.width));}catch{}tops.set(c,t);}return t;}
const H=900;// the backdrop's height in world px: taller than the view from the street
// The backdrop, in the caller's world-scaled space: from `top` down to the street line.
// The volcano wakes over the route: a wisp, a plume, falling ash, then the eruption under a red sky. CRATER is its place in the sky picture.
const CRATER=[475,318],WAKE:([string,number]|null)[]=[null,null,['#c98a86',.35],['#9c8480',.6],['#8a3238',.72]];
function volcanoSky(g:C2,w:number){const t=WAKE[ash];if(t){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=t[1];g.fillStyle=t[0];g.fillRect(0,0,w,H);g.restore();}
 if(ash<3)return;const [x,y]=CRATER;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=ash>3?1:.5;g.drawImage(glowDisc('255,90,30'),x-230,y-190,460,340);g.restore();
 // Lava down the cone, in the picture's own three-pixel steps.
 const px=Math.round(H/288*2),run=(c:string,wide:number,grow:number)=>{g.fillStyle=c;for(const [dx,len,lean] of [[-14,ash>3?16:6,-.75],[2,ash>3?22:9,.18],[18,ash>3?13:4,.95]])for(let i=0;i<len;i++){const o=Math.round((dx+i*px*lean+Math.sin(i*1.3+dx)*3)/px)*px;g.fillRect(x+o-(wide-px)/2,y+4+i*px,wide+(i<3?grow:0),px+1);}};run('#5a1a2a',px*3,px);run('#ff5a1f',px*2,px);run('#ffc24a',px,0);}
function volcanoPlume(ctx:C2,W:number,y0:number,off:number,w:number,time:number){if(ash<1)return;const n=[0,5,9,12,16][ash],big=[0,.55,1,1.35,1.8][ash];
 for(let q=CRATER[0]-(((off%w)+w)%w);q<W+500;q+=w){if(q<-500)continue;for(let i=0;i<n;i++){const t=time*.035+i/n,c=Math.floor(t),p=t-c,z=(26+120*p)*big;
   ctx.globalAlpha=(p<.08?p/.08:1-p**2)*(ash>1?.8:.55);fx(ctx,'boom',ash>3&&p<.12?3:p<.3?5:6,q+(p*p*210+p*30)*big+Math.sin(i*2.4+c)*16*big,y0+CRATER[1]+8-p*(170+90*big)+z,z*2,z*2,i%2===0);}}ctx.globalAlpha=1;}
export function paintBackdrop(ctx:C2,W:number,top:number,ground:number,camera:number,time=0){
 const srcs=LAYERS.map((l,i)=>art.has(layerSrc(i))?layerSrc(i):l.src);if(!srcs.every(s=>art.has(s)))return false;const y0=ground-H,s=scaleOf(ctx);
 const layer=(i:number)=>{const l=LAYERS[i],im=art.get(srcs[i])!,z=srcs[i]===l.src?1:SMALLER[scenery]?.[i-2]??1,w=Math.round(H*z*im.width/im.height),c=bake(srcs[i],w,H,s,g=>{g.drawImage(im,0,H-H*z,w,H*z);g.globalCompositeOperation='source-atop';
   // Warm haze: the further back the layer, the paler, thickest at the foot. The near row stays dark, so the kaiju stand out against it.
   const [a,b]=[[0,.12],[.10,.55],scenery==='city'?[.06,.42]:[.42,.62],[0,.20]][i],q=g.createLinearGradient(0,H*.35,0,H);q.addColorStop(0,`rgba(${HAZE},${a})`);q.addColorStop(1,`rgba(${HAZE},${b})`);g.fillStyle=q;g.fillRect(0,0,w,H);
   if(i===3){g.fillStyle='rgba(40,20,52,.34)';g.fillRect(0,0,w,H);}
   if(i===0){g.globalCompositeOperation='lighter';g.globalAlpha=.3;for(const x of [.475*w-w,.475*w,.475*w+w])g.drawImage(glowDisc('255,170,80'),x-520,H-470-360,1040,720);
    g.globalAlpha=1;g.globalCompositeOperation='source-over';const t=g.createLinearGradient(0,0,0,300);t.addColorStop(0,'rgba(74,44,84,1)');t.addColorStop(1,'rgba(74,44,84,0)');g.fillStyle=t;g.fillRect(0,0,w,300);}});return {c,w,l};};
 // Sky and far mountains move together, so they are one opaque picture: one full-screen blend fewer each frame.
 const back=()=>{const far=layer(1),sky=layer(0);return {c:bake('sky+far'+ash,sky.w,H,s,g=>{g.setTransform(1,0,0,1,0,0);g.drawImage(sky.c,0,0);g.drawImage(far.c,0,0);g.setTransform(s,0,0,s,0,0);volcanoSky(g,sky.w);}),w:sky.w,l:sky.l};};
 const one=LAYERS[0].speed===LAYERS[1].speed;const srcSky=back();for(const {c,w,l} of one?[srcSky,layer(2),layer(3)]:[0,1,2,3].map(layer)){const t=topOf(c)/c.height;tile(ctx,c,w,H*(1-t),camera*l.speed,y0+H*t,W,s,Math.round(t*c.height));if(c===srcSky.c)volcanoPlume(ctx,W,y0,camera*l.speed,w,time);}
 if(top<y0){ctx.fillStyle=ash>3?'#3c1826':'#4a2c54';ctx.fillRect(0,top,W,y0-top+1);}return true;}
// The same street laid over a level's own ground: columns of it, each at the height of the ground there. Flat stretches go down in one piece.
function hilly(ctx:C2,c:HTMLCanvasElement,w:number,h:number,W:number,ground:number,camera:number,bottom:number,s:number,bed:(x:number)=>number){const S=8,cam=Math.round(camera),x0=-((cam%S)+S)%S-S;
 // Where the ground dips below the street line, the far side of the dip is a stone wall.
 for(let x=x0;x<W+S;x+=S){const d=bed(x+cam)-6;if(d<=ground-4)continue;const X=x+cam;ctx.fillStyle='#4a3448';ctx.fillRect(x,ground-6,S,d-ground+8);ctx.fillStyle='#2b1a2c';for(let y=ground+8,r=0;y<d;y+=14,r++){ctx.fillRect(x,y,S,2);if((X/S+r*3)%5<1)ctx.fillRect(x,y-12,2,12);}ctx.fillStyle='#8a6a68';ctx.fillRect(x,ground-6,S,5);ctx.fillStyle='#e08a58';ctx.fillRect(x,ground-6,S,1.5);}
 ctx.fillStyle='#251828';ctx.beginPath();ctx.moveTo(x0,bottom);for(let x=x0;x<=W+S;x+=S)ctx.lineTo(x,bed(x+cam)+h-14);ctx.lineTo(W+S,bottom);ctx.fill();
 const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;const k=c.width/w;
 for(let x=x0;x<W+S;){const y=bed(x+cam);let e=x+S;const at=(((x+cam)%w)+w)%w;while(e<W+S&&Math.abs(bed(e+cam)-y)<.01&&at+(e-x)<w)e+=S;const n=Math.min(e-x,w-at);ctx.drawImage(c,at*k,0,n*k,c.height,x,y-6,n+(e-x>n?0:.6),h);x+=n;}
 ctx.imageSmoothingEnabled=o;}
export function paintStreet(ctx:C2,W:number,ground:number,camera:number,bottom:number,bed?:(x:number)=>number){const im=art.get(STREET);if(!im)return false;const w=im.width,h=im.height,s=scaleOf(ctx);
 const c=bake(STREET,w,h,s,g=>{g.drawImage(im,0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,140,70,.30)');q.addColorStop(.25,'rgba(120,50,70,.18)');q.addColorStop(1,'rgba(36,24,38,.96)');g.fillStyle=q;g.fillRect(0,0,w,h);});
 if(bed){hilly(ctx,c,w,h,W,ground,camera,bottom,s,bed);return true;}
 tile(ctx,c,w,h,camera,ground-6,W,s);ctx.fillStyle='#251828';ctx.fillRect(0,ground-7+h,W,Math.max(0,bottom-ground+7-h));return true;}

// A painted front over a building's box (x, y, w, h), by the box's own shape; false = no picture, the caller draws the old facade.
// Which one: of the fronts on this street, those closest to the building's own proportions, one of them by where it stands.
const classic=(h:number)=>h>520?'office':h>400?'hotel':h>270?'apart':h>140?'low':null;
const RATIO:Record<string,number>={hotel:828/256,apart:524/248,office:776/280,low:356/176};
export function frontFor(h:number,w:number,seed:number):string|null{if(street==='classic')return classic(h);if(h<=100)return null;const r=h/w,l=STREETS[street].filter(n=>FRONTS[n]||art.has(CITY)).map(n=>{const b=CITY_CELLS[n]?.[1],q=RATIO[n]??(b[3]-b[1])/(b[2]-b[0]);return {n,d:Math.abs(Math.log(q/r))};}).sort((a,b)=>a.d-b.d);
 const near=l.filter((a,i)=>i<1||a.d<Math.max(.2,l[0].d+.12)),k=Math.abs(Math.floor(Math.sin(seed*12.9898)*43758.5453));return near[k%near.length].n;}
// A cell of the route's sheet, smoothed to the kaiju's grain the first time it is wanted.
const cells2x=new Map<string,HTMLCanvasElement>();
function cell(name:string){let c=cells2x.get(name);const im=art.get(CITY),q=CITY_CELLS[name];if(!c&&im&&q){const a=canvas(q[0][2]+2,q[0][3]+2);a.getContext('2d')!.drawImage(im,q[0][0],q[0][1],q[0][2],q[0][3],1,1,q[0][2],q[0][3]);c=scale2x(scale2x(a));if(cells2x.size>40)cells2x.clear();cells2x.set(name,c);}return c;}
function picture(name:string):{im:HTMLImageElement|HTMLCanvasElement,body:number[]}|null{const f=FRONTS[name];if(f){const im=art.get(f.src);return im?{im,body:f.body}:null;}const im=cell(name);return im?{im,body:CITY_CELLS[name][1].map(v=>(v+1)*4)}:null;}
// A small thing of the route (a stall, a tree, a boat) standing at (cx, foot), w wide by its body; state 'burnt' = a charred hull.
export function paintPiece(ctx:C2,name:string,cx:number,foot:number,w:number,state:''|'burnt'|'flash'='',h=0){const p=picture(name);if(!p)return false;const [bx,by,bx1,by1]=p.body,k=w/(bx1-bx),kh=h?h/(by1-by):k,iw=p.im.width*k,ih=p.im.height*kh,s=scaleOf(ctx);
 const c=bake(`${name}|${Math.round(w)}x${Math.round(h)}|${state}`,iw,ih,s,g=>{g.drawImage(p.im,0,0,iw,ih);if(state){g.globalCompositeOperation='source-atop';g.fillStyle=state==='burnt'?'rgba(26,14,28,.82)':'rgba(255,240,215,.75)';g.fillRect(0,0,iw,ih);}});
 const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,cx-(bx+bx1)/2*k,foot-by1*kh,iw,ih);ctx.imageSmoothingEnabled=o;return true;}
export function paintFront(ctx:C2,k:string|null,full:number,x:number,y:number,w:number,h:number){const p=k&&picture(k);if(!p)return false;const im=p.im;
 const [bx,by,bx1,by1]=p.body,sx=w/(bx1-bx),sy=full/(by1-by),iw=im.width*sx,ih=im.height*sy,s=scaleOf(ctx);
 const c=bake(k+w+'x'+full,iw,ih,s,g=>{g.drawImage(im,0,0,iw,ih);g.globalCompositeOperation='source-atop';
  // Shade gathers toward the street, and the west edge takes the sun.
  const q=g.createLinearGradient(0,ih-full*.6,0,ih);q.addColorStop(0,'rgba(46,22,52,0)');q.addColorStop(1,'rgba(46,22,52,.42)');g.fillStyle=q;g.fillRect(0,0,iw,ih);g.fillStyle='rgba(255,192,120,.5)';g.fillRect(bx*sx,by*sy,2,full);
  const e=g.createLinearGradient(bx1*sx-w*.3,0,bx1*sx,0);e.addColorStop(0,'rgba(46,22,52,0)');e.addColorStop(1,'rgba(46,22,52,.4)');g.fillStyle=e;g.fillRect(0,0,iw,ih);});
 const o=ctx.imageSmoothingEnabled,K=h/full;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x-bx*sx,y-by*sy*K,iw,ih*K);ctx.imageSmoothingEnabled=o;return true;}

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
// A dust or smoke particle: a small outlined puff in the colours of the collapse dust, that swells and then breaks up (it never turns see-through).
const puffs=new Map<string,HTMLCanvasElement>();
function puffOf(color:string,v:number){const k=color+v;let c=puffs.get(k);if(c)return c;const n=17;c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d')!,m=(a:number)=>{const q=[1,3,5].map((i,j)=>Math.round(parseInt(color.slice(i,i+2),16)*(1-a)+[104,68,88][j]*a));return `rgb(${q})`;};
 const L=v%2?[[6,7,5],[11,8,4],[8,11,4]]:[[7,6,4],[10,9,5],[5,10,4]],on=(x:number,y:number,d:number)=>L.some(([a,b,r])=>(x-a)**2+(y-b)**2<=(r+d)**2),hole=(x:number,y:number)=>v>1&&((x-9)**2+(y-7)**2<8||(x-5)**2+(y-10)**2<4||x+y<9);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!on(x,y,1.2)||hole(x,y))continue;const lit=on(x+2,y+3,-1.2)&&!on(x-1,y-2,-2.6);g.fillStyle=!on(x,y,.1)?'#4a2c48':lit?m(.2):on(x-2,y-2,-.6)?m(.62):m(.4);g.fillRect(x,y,1,1);}
 puffs.set(k,c);return c;}
export function paintPuff(ctx:C2,x:number,y:number,size:number,life:number,color:string){const s=size*(3.4+Math.max(0,1-life)*2.6)*Math.min(1,.35+life*2.2),c=puffOf(color,(Math.round(size*7)%2)+(life<.3?2:0));ctx.drawImage(c,x-s/2,y-s/2,s,s);}

// Screen-space finish under the HUD: a plum vignette. (A real bloom, reading the frame back each frame, more than halved the frame rate.)
export function paintFinish(ctx:C2){const s=scaleOf(ctx),c=bake('vignette',960,540,s,g=>{g.scale(1,540/960);const q=g.createRadialGradient(480,440,240,480,480,660);q.addColorStop(0,'rgba(38,16,44,0)');q.addColorStop(1,'rgba(38,16,44,.5)');g.fillStyle=q;g.fillRect(0,0,960,960);});ctx.drawImage(c,0,0,960,540);}

// ---- Vehicles, troops, people and street furniture: one sheet (assets/look/props.png), every picture facing right ----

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
export const faceKey=(name:string)=>name.normalize('NFD').replace(/[^\w]/g,'').toLowerCase();
export function paintFace(ctx:C2,name:string,x:number,y:number,size:number,left=false){const own=CITY_CELLS[name],im=art.get(own?CITY:PROPS),c=own?own[0]:CELLS['face-'+name];if(!im||!c)return false;const o=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.save();ctx.translate(x+(left?size:0),y);ctx.scale(left?-1:1,1);ctx.drawImage(im,c[0],c[1],c[2],c[3],0,0,size,size);ctx.restore();ctx.imageSmoothingEnabled=o;return true;}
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

// ---- Fire, smoke and explosions: hand-animated frames (assets/look/fx.png), placed by code. Same place and time, same flame: nothing is stored. ----
const FXC:Record<string,Cell>={'dust0':[0,468,128,128],'dust1':[0,596,128,128],'dust2':[0,724,128,128],'fa': [0, 0, 52, 76], 'fb': [0, 76, 60, 80], 'fc': [0, 156, 72, 84], 'ground': [0, 240, 148, 64], 'boom': [0, 304, 164, 164]},FLAMES=['fa','fb','fc'];// one frame's cell; frames run to the right
// Windows of each front as shares of its body: centre x, sill y (from the top), width, height. Fires burn out of these.
const WINDOWS:Record<string,Cell[]>={'hotel': [[0.5,0.25,0.12,0.04],[0.5,0.314,0.12,0.04],[0.5,0.378,0.12,0.04],[0.5,0.441,0.12,0.04],[0.5,0.505,0.12,0.04],[0.5,0.569,0.12,0.04],[0.5,0.633,0.12,0.04],[0.5,0.697,0.12,0.04]],'office': [[0.35,0.062,0.1,0.031],[0.387,0.108,0.186,0.031],[0.599,0.108,0.186,0.031],[0.387,0.211,0.186,0.067],[0.599,0.211,0.186,0.067],[0.857,0.175,0.057,0.026],[0.387,0.314,0.186,0.067],[0.599,0.314,0.186,0.067],[0.857,0.273,0.057,0.026],[0.387,0.418,0.186,0.072],[0.599,0.418,0.186,0.072],[0.857,0.371,0.057,0.026],[0.387,0.521,0.186,0.072],[0.599,0.521,0.186,0.072],[0.857,0.474,0.057,0.026],[0.387,0.619,0.186,0.072],[0.599,0.619,0.186,0.072],[0.857,0.572,0.057,0.026],[0.387,0.722,0.186,0.072],[0.599,0.722,0.186,0.072],[0.857,0.675,0.057,0.026],[0.857,0.778,0.057,0.026]],'apart': [[0.218,0.282,0.145,0.1],[0.5,0.206,0.065,0.046],[0.782,0.282,0.145,0.1],[0.218,0.496,0.145,0.1],[0.782,0.496,0.145,0.1],[0.218,0.71,0.145,0.1],[0.782,0.71,0.145,0.1],[0.508,0.985,0.145,0.1],[0.79,0.931,0.258,0.084]],'low': [[0.261,0.472,0.205,0.135],[0.716,0.472,0.25,0.135]],"hotelb":[[0.5,0.092,0.074,0.039],[0.5,0.209,0.074,0.039],[0.5,0.327,0.074,0.039],[0.5,0.444,0.074,0.039],[0.028,0.735,0.056,0.229]],"cathedral":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"apartb":[[0.22,0.152,0.16,0.087],[0.5,0.152,0.16,0.087],[0.78,0.152,0.16,0.087],[0.22,0.37,0.16,0.087],[0.5,0.37,0.16,0.087],[0.78,0.37,0.16,0.087],[0.22,0.587,0.16,0.087],[0.5,0.587,0.16,0.087],[0.78,0.587,0.16,0.087],[0.22,0.804,0.16,0.087],[0.5,0.804,0.16,0.087],[0.78,0.804,0.16,0.087]],"midb":[[0.233,0.302,0.093,0.086],[0.512,0.302,0.093,0.086],[0.791,0.302,0.093,0.086],[0.233,0.821,0.093,0.086],[0.791,0.821,0.093,0.086]],"reforma":[[0.22,0.092,0.16,0.05],[0.5,0.092,0.16,0.05],[0.78,0.092,0.16,0.05],[0.22,0.224,0.16,0.05],[0.5,0.224,0.16,0.05],[0.78,0.224,0.16,0.05],[0.22,0.355,0.16,0.05],[0.5,0.355,0.16,0.05],[0.78,0.355,0.16,0.05],[0.22,0.487,0.16,0.05],[0.5,0.487,0.16,0.05],[0.78,0.487,0.16,0.05],[0.22,0.618,0.16,0.05],[0.5,0.618,0.16,0.05],[0.78,0.618,0.16,0.05],[0.22,0.75,0.16,0.05],[0.5,0.75,0.16,0.05],[0.78,0.75,0.16,0.05],[0.22,0.882,0.16,0.05],[0.5,0.882,0.16,0.05],[0.78,0.882,0.16,0.05]],"mercado":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"lowb":[[0.217,0.352,0.13,0.172],[0.5,0.352,0.13,0.172],[0.783,0.352,0.13,0.172],[0.5,0.516,0.304,0.062],[0.207,0.727,0.196,0.141],[0.793,0.742,0.196,0.141]],"olimpico":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"glassu":[[0.22,0.092,0.16,0.05],[0.5,0.092,0.16,0.05],[0.78,0.092,0.16,0.05],[0.22,0.224,0.16,0.05],[0.5,0.224,0.16,0.05],[0.78,0.224,0.16,0.05],[0.22,0.355,0.16,0.05],[0.5,0.355,0.16,0.05],[0.78,0.355,0.16,0.05],[0.22,0.487,0.16,0.05],[0.5,0.487,0.16,0.05],[0.78,0.487,0.16,0.05],[0.22,0.618,0.16,0.05],[0.5,0.618,0.16,0.05],[0.78,0.618,0.16,0.05],[0.22,0.75,0.16,0.05],[0.5,0.75,0.16,0.05],[0.78,0.75,0.16,0.05],[0.22,0.882,0.16,0.05],[0.5,0.882,0.16,0.05],[0.78,0.882,0.16,0.05]],"latino":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"angel":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"museo":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"castle":[[0.412,0.043,0.139,0.086],[0.407,0.137,0.241,0.137],[0.481,0.254,0.519,0.086],[0.37,0.34,0.241,0.086],[0.625,0.34,0.231,0.086],[0.491,0.363,0.056,0.029],[0.444,0.5,0.093,0.051],[0.639,0.563,0.259,0.177],[0.866,0.563,0.157,0.177],[0.486,0.54,0.083,0.029],[0.083,0.631,0.056,0.04],[0.417,0.7,0.333,0.074],[0.162,0.706,0.12,0.063],[0.718,0.706,0.231,0.063],[0.88,0.703,0.056,0.057],[0.014,0.874,0.028,0.24],[0.079,0.949,0.046,0.057]],"midd":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"palace":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"midc":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"lowc":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"brutal":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"apartd":[[0.22,0.152,0.16,0.087],[0.5,0.152,0.16,0.087],[0.78,0.152,0.16,0.087],[0.22,0.37,0.16,0.087],[0.5,0.37,0.16,0.087],[0.78,0.37,0.16,0.087],[0.22,0.587,0.16,0.087],[0.5,0.587,0.16,0.087],[0.78,0.587,0.16,0.087],[0.22,0.804,0.16,0.087],[0.5,0.804,0.16,0.087],[0.78,0.804,0.16,0.087]],"apartc":[[0.25,0.165,0.083,0.07],[0.719,0.348,0.146,0.104],[0.292,0.509,0.167,0.078],[0.688,0.517,0.167,0.096],[0.688,0.709,0.125,0.113],[0.26,0.713,0.104,0.07],[0.26,0.878,0.229,0.07],[0.802,0.865,0.188,0.043]],"bellas":[[0.505,0.137,0.114,0.042],[0.457,0.229,0.057,0.028],[0.681,0.294,0.105,0.074],[0.433,0.327,0.029,0.063],[0.248,0.359,0.114,0.056],[0.138,0.424,0.048,0.067],[0.048,0.451,0.057,0.028],[0.871,0.546,0.048,0.014],[0.505,0.577,0.057,0.07],[0.152,0.579,0.076,0.067],[0.319,0.586,0.067,0.053],[0.867,0.586,0.057,0.053],[0.695,0.588,0.076,0.049],[0.176,0.63,0.067,0.021],[0.086,0.662,0.114,0.042],[0.086,0.977,0.095,0.032]],"campo":[[0.22,0.194,0.16,0.117],[0.5,0.194,0.16,0.117],[0.78,0.194,0.16,0.117],[0.22,0.472,0.16,0.117],[0.5,0.472,0.16,0.117],[0.78,0.472,0.16,0.117],[0.22,0.75,0.16,0.117],[0.5,0.75,0.16,0.117],[0.78,0.75,0.16,0.117]],"glassn":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"mayor":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"biblioteca":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"glassx":[[0.22,0.081,0.16,0.044],[0.5,0.081,0.16,0.044],[0.78,0.081,0.16,0.044],[0.22,0.198,0.16,0.044],[0.5,0.198,0.16,0.044],[0.78,0.198,0.16,0.044],[0.22,0.314,0.16,0.044],[0.5,0.314,0.16,0.044],[0.78,0.314,0.16,0.044],[0.22,0.43,0.16,0.044],[0.5,0.43,0.16,0.044],[0.78,0.43,0.16,0.044],[0.22,0.547,0.16,0.044],[0.5,0.547,0.16,0.044],[0.78,0.547,0.16,0.044],[0.22,0.663,0.16,0.044],[0.5,0.663,0.16,0.044],[0.78,0.663,0.16,0.044],[0.22,0.779,0.16,0.044],[0.5,0.779,0.16,0.044],[0.78,0.779,0.16,0.044],[0.22,0.895,0.16,0.044],[0.5,0.895,0.16,0.044],[0.78,0.895,0.16,0.044]],"hotelc":[[0.22,0.106,0.16,0.058],[0.5,0.106,0.16,0.058],[0.78,0.106,0.16,0.058],[0.22,0.258,0.16,0.058],[0.5,0.258,0.16,0.058],[0.78,0.258,0.16,0.058],[0.22,0.409,0.16,0.058],[0.5,0.409,0.16,0.058],[0.78,0.409,0.16,0.058],[0.22,0.561,0.16,0.058],[0.5,0.561,0.16,0.058],[0.78,0.561,0.16,0.058],[0.22,0.712,0.16,0.058],[0.5,0.712,0.16,0.058],[0.78,0.712,0.16,0.058],[0.22,0.864,0.16,0.058],[0.5,0.864,0.16,0.058],[0.78,0.864,0.16,0.058]]};
export const rnd=(n:number)=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v);};
export function fx(ctx:C2,name:string,frame:number,cx:number,foot:number,w:number,h:number,flip=false){const im=art.get(FX);if(!im)return;const c=FXC[name];if(flip){ctx.save();ctx.translate(cx,0);ctx.scale(-1,1);ctx.drawImage(im,c[0]+c[2]*frame,c[1],c[2],c[3],-w/2,foot-h,w,h);ctx.restore();}else ctx.drawImage(im,c[0]+c[2]*frame,c[1],c[2],c[3],cx-w/2,foot-h,w,h);}
function flame(ctx:C2,cx:number,foot:number,w:number,h:number,time:number,seed:number){fx(ctx,FLAMES[Math.floor(rnd(seed)*3)],Math.floor(time*(10+rnd(seed+1)*3)+rnd(seed+2)*8)%8,cx,foot+h*.05,w,h,rnd(seed+3)>.5);}
export type FireSite={x:number,y:number,w:number,h:number,k:number};// a window alight: its centre x and sill y inside the front, its size, and how far its fire has got (0..1)
// Which windows burn at this heat. It takes hold in one window and climbs: rooms above the seat of the fire go first, the ones below last.
export function fireSites(kind:string|null,full:number,w:number,heat:number,seed:number):FireSite[]{const W=kind&&WINDOWS[kind];if(!W)return [];const seat=.45+.35*rnd(seed),n=W.length;
 return W.map((q,i)=>({q,o:(q[1]<=seat+.03?(seat-q[1]):(q[1]-seat)*2.2+.3)+Math.abs(q[0]-.5)*.12+rnd(seed+i*7)*.3})).sort((a,b)=>a.o-b.o).map(({q},i)=>({x:q[0]*w,y:q[1]*full,w:q[2]*w,h:q[3]*full,k:Math.max(0,Math.min(1,(heat-.18-i/n*.6)/.2))})).filter(s=>s.k>0);}
// On the wall itself (moves and breaks with it): burning rooms behind the glass, and soot licking up from every lit window.
export function paintScorch(ctx:C2,kind:string|null,x:number,y:number,w:number,full:number,heat:number,time:number,seed:number){for(const s of fireSites(kind,full,w,heat,seed)){const cx=x+s.x,fy=y+s.y,up=(26+34*s.k)*(.8+.4*rnd(seed+s.y));
  ctx.fillStyle='#1d0f20';for(const [k,a] of [[1,.22],[.72,.26],[.4,.3]]){ctx.globalAlpha=a*Math.min(1,s.k*2);ctx.beginPath();ctx.moveTo(cx-s.w*.62,fy-s.h);ctx.quadraticCurveTo(cx-s.w*.7*k-4,fy-s.h-up*k*.6,cx-s.w*.16,fy-s.h-up*k);ctx.lineTo(cx+s.w*.2,fy-s.h-up*k*.9);ctx.quadraticCurveTo(cx+s.w*.7*k+4,fy-s.h-up*k*.5,cx+s.w*.62,fy-s.h);ctx.closePath();ctx.fill();}
  const f=.75+.25*Math.sin(time*17+s.y);ctx.globalAlpha=.85*s.k;ctx.fillStyle='#ff7a24';ctx.fillRect(cx-s.w/2,fy-s.h,s.w,s.h);ctx.globalAlpha=.9*s.k*f;ctx.fillStyle='#ffd45e';ctx.fillRect(cx-s.w*.36,fy-s.h*.62,s.w*.72,s.h*.62);}
 ctx.globalAlpha=1;}
// In front of the wall: smoke going up, then the flames. `sites` are already moved to wherever their room is now; `roofs` are points along the top.
export function paintFire(ctx:C2,sites:FireSite[],roofs:[number,number][],heat:number,time:number,seed:number,wind=1){if(!sites.length)return;const src=[...sites.map(s=>[s.x,s.y-s.h,s.k] as const),...(heat>.6?roofs.map(r=>[r[0],r[1],(heat-.6)*2.5] as const):[])],N=Math.round(9+17*heat);
 for(let i=0;i<N;i++){const t=time*(.17+.05*rnd(i+seed))+i/N,c=Math.floor(t),p=t-c,h=rnd(i*3.7+c*11.3+seed),[ox,oy,k]=src[Math.floor(h*src.length)],z=(24+46*p+26*rnd(c+i*5))*(.55+.45*Math.min(1,k))*Math.min(1,p*7+.25);
  const f=p<.1?4:p<.72?5+(i%2):p<.87?7:8;ctx.globalAlpha=p<.8?1:1-(p-.8)*3;fx(ctx,'boom',f,ox+(rnd(c*3+i)-.5)*26+wind*(p*p*95+p*18)+Math.sin(time*.9+i)*5*p,oy-p*(190+130*heat)+z,z*2,z*2,i%3===0);}
 ctx.globalAlpha=1;
 for(const s of sites){const n=Math.max(1,Math.round(s.w/36)),v=.35+.65*s.k;for(let i=0;i<n;i++){const q=seed+s.x*3.1+s.y*7.7+i*13,g=.62+.75*rnd(q+6),w=Math.max(26,s.w/n*1.35)*v*(.75+.35*g);flame(ctx,s.x+(i+.5-n/2)*s.w/n+(rnd(q+8)-.5)*8,s.y+1,w,(44+s.h*.5)*g*v,time,q);}}
 if(heat>.6)for(let i=0;i<roofs.length;i++){const v=Math.min(1,(heat-.6)*3)*(.7+.4*rnd(seed+i*9)),[x,y]=roofs[i];flame(ctx,x,y+5,44*v,62*v,time,seed+i*17+3);}
 // Sparks torn off the top of it.
 for(let i=0;i<8*heat;i++){const t=time*(.5+.3*rnd(i))+rnd(i*3),c=Math.floor(t),p=t-c,s=sites[Math.floor(rnd(c+i*9)*sites.length)];ctx.globalAlpha=1-p;ctx.fillStyle=i%2?'#ffe08a':'#ff8a3a';ctx.fillRect(s.x+Math.sin(p*9+i)*14+wind*p*46,s.y-20-p*150,2.4,2.4);}ctx.globalAlpha=1;}
// Fire along the street: overlapping strips of flame, dying down as k falls.
export function paintGroundFire(ctx:C2,x:number,y:number,w:number,k:number,time:number,seed:number){if(k<=0)return;const n=Math.max(1,Math.round(w/88)),tw=w/n;for(let i=0;i<n;i++){const q=seed+i*7.3,h=(.45+.55*k)*(40+12*rnd(q));fx(ctx,'ground',Math.floor(time*11+rnd(q+1)*8)%8,x+tw*(i+.5),y+4,tw*1.16,h,rnd(q+2)>.5);}
 for(let i=0;i<Math.round(w/70);i++){const q=seed+i*19;flame(ctx,x+w*rnd(q),y+3,(22+12*rnd(q+4))*(.4+.6*k),(34+22*rnd(q+5))*(.4+.6*k),time,q);}}
// A burning vehicle or wreck.
export function paintBurn(ctx:C2,x:number,y:number,w:number,k:number,time:number,seed:number){if(k<=0)return;for(let i=0;i<5;i++){const t=time*.5+i/5+rnd(seed),c=Math.floor(t),p=t-c,z=(9+17*p)*(.6+.4*k);ctx.globalAlpha=.8*(1-p*.7);fx(ctx,'boom',p<.75?5+(i%2):7,x+w*(.35+.3*rnd(c+i+seed))+p*p*22,y-8-p*74+z,z*2,z*2);}ctx.globalAlpha=1;
 const n=Math.max(1,Math.round(w/24));for(let i=0;i<n;i++){const q=seed+i*5.3;flame(ctx,x+w*(i+.5)/n,y,(20+7*rnd(q))*(.5+.5*k),(26+15*rnd(q+1))*(.5+.5*k),time,q);}}
// One explosion, t 0..1: flash, fireball, then smoke that crumbles. Big ones throw a second, smaller burst.
export function paintBoom(ctx:C2,x:number,y:number,r:number,t:number,big:boolean){const f=Math.min(8,Math.floor(Math.pow(t,.8)*9)),z=r*3.1*(.8+.3*t),turn=rnd(Math.round(x))>.5;if(big&&t>.18){const u=(t-.18)/.82;fx(ctx,'boom',Math.min(8,Math.floor(u*9)),x+(turn?.8:-.8)*r,y-r*.45+z*.3,z*.6,z*.6,!turn);}fx(ctx,'boom',f,x,y+z/2-t*r*.35,z,z,turn);
 if(t<.3){const k=1-t/.3;ctx.globalAlpha=k*.8;ctx.strokeStyle='#ffe9b8';ctx.lineWidth=1+3*k;ctx.beginPath();ctx.ellipse(x,y,r*(1+t*5),r*(1+t*5)*.8,0,0,7);ctx.stroke();ctx.globalAlpha=1;}}
// A flying lump of masonry: an uneven block, sunlit on top, plum in the shade, turning as it goes.
const TINT=new Map<string,string>();
function dusk(c:string){let t=TINT.get(c);if(!t){const n=parseInt(c.slice(1),16),mix=(v:number,p:number)=>Math.round(v*.62+p*.38);t=c.length===7?`rgb(${mix(n>>16,120)},${mix(n>>8&255,62)},${mix(n&255,78)})`:c;TINT.set(c,t);}return t;}
export function paintLump(ctx:C2,x:number,y:number,s:number,color:string,turn:number,seed:number){ctx.save();ctx.translate(x,y);ctx.rotate(turn);const z=s*.62,p=[[-1,-.7],[.2+rnd(seed)*.4,-1],[1,-.3],[.75,.8],[-.3,1],[-.9,.45]].map(([a,b])=>[a*z,b*z]);const path=(k:number)=>{ctx.beginPath();p.forEach(([a,b],i)=>i?ctx.lineTo(a*k,b*k):ctx.moveTo(a*k,b*k));ctx.closePath();};
 if(s>5){ctx.fillStyle='#24122c';path(1+1.6/z);ctx.fill();}ctx.fillStyle=dusk(color);path(1);ctx.fill();if(s>4){ctx.fillStyle='rgba(36,18,44,.4)';ctx.beginPath();ctx.moveTo(p[2][0],p[2][1]);ctx.lineTo(p[3][0],p[3][1]);ctx.lineTo(p[4][0],p[4][1]);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,205,140,.6)';ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.lineTo(p[1][0],p[1][1]);ctx.lineTo(p[1][0]*.6,p[1][1]*.5);ctx.lineTo(p[0][0]*.7,p[0][1]*.45);ctx.closePath();ctx.fill();}ctx.restore();}

// ---- Collapses: the dust that rolls out where something lands, embers and burning rubble if it was alight. ----
// One landing: the street from x0 to x1 at height y, n cells crushed, age t of max seconds, hot 0..1 (how hard it was burning), seed.
export type Cloud={x0:number,x1:number,y:number,n:number,t:number,max:number,hot:number,seed:number};
const dustFrame=(p:number)=>p<.66?Math.floor(p*3):Math.min(8,2+Math.floor((p-.66)*20));// holds together, then crumbles
// front: the low skirt that rolls out over the street in front of everything; otherwise the tall billows behind the fighters.
export function paintDust(ctx:C2,q:Cloud,cam:number,front:boolean){const w=q.x1-q.x0,mid=(q.x0+q.x1)/2-cam,big=Math.min(1,.4+q.n/22),T=q.t/q.max,ease=1-Math.pow(1-T,3);
 if(front){const N=Math.min(10,4+Math.round(w/60));for(let i=0;i<N;i++){const r=rnd(q.seed+i*3.1),r2=rnd(q.seed+i*5.7+1),d=.15*r2,p=(T-d)/(.85-d-.15*r);if(p<=0||p>=1)continue;const e=1-Math.pow(1-p,3),u=(i+.5)/N*2-1,z=(34+26*r2)*(.5+.6*e)*(.6+.5*big);
   fx(ctx,'dust'+i%3,dustFrame(p),mid+u*w*.5+(u<0?-1:1)*e*(60+110*r)*big,q.y+8+z*.15,z*1.3,z*1.3);}return;}
 // Three banks, the tallest at the back, each filled from the street up; the middle stands highest and the ends run outward.
 const per=Math.max(3,Math.min(8,Math.round(w/64)));for(let row=2;row>=0;row--)for(let i=0;i<per;i++){const k=row*31+i,r=rnd(q.seed+k*3.1),r2=rnd(q.seed+k*5.7+1),d=.05*row+.1*r2,p=(T-d)/(1-d-.18*r*(row+1)/3);if(p<=0||p>=1)continue;
  const e=1-Math.pow(1-p,4),u=(i+.5+(r-.5)*.7)/per*2-1,rise=(1-u*u*.65)*big,z=(92+56*r2)*(.4+.65*e)*(.5+.6*big);
  fx(ctx,'dust'+(k+row)%3,dustFrame(p),mid+u*w*.5+u*e*(70+50*r)*big,q.y+10+z*.12-row*e*(46+34*r)*rise-p*p*30,z*1.3,z*1.3);}
 if(q.hot<=0)return;
 // Fire bursting up through it in the first moments, then embers sailing out of the cloud.
 if(T<.3){const k=1-T/.3,m=Math.max(2,Math.round(w/60));for(let i=0;i<m;i++){const r=rnd(q.seed+i*11);flame(ctx,mid+((i+.5)/m-.5)*w*(1+ease*.4),q.y+4,(46+30*r)*(.4+.6*k)*(.6+.4*q.hot),(70+60*r)*(.4+.6*k)*(.6+.4*q.hot),q.t,q.seed+i*7);}}
}
export function paintSparks(ctx:C2,q:Cloud,cam:number){if(q.hot<=0)return;const w=q.x1-q.x0,mid=(q.x0+q.x1)/2-cam,n=Math.round((14+q.n)*q.hot);for(let i=0;i<Math.min(40,n);i++){const r=rnd(q.seed+i*2.3),r2=rnd(q.seed+i*4.9),life=.7+1.1*r,p=q.t/life;if(p>=1)continue;const u=r2*2-1,x=mid+u*w*.5+u*150*p+Math.sin(p*8+i)*9,y=q.y-8-(260+190*r)*p+(230+120*r2)*p*p,z=(p<.5?4.4:3)*(1-p*.4);ctx.fillStyle='#7a162c';ctx.fillRect(x-z/2-1,y-z/2-1,z+2,z+2);ctx.fillStyle=p<.35?'#ffe9a8':p<.7?'#ffa53c':'#e8501c';ctx.fillRect(x-z/2,y-z/2,z,z);}}
// A heap still burning after a fire came down in it: small flames between the stones, cooling to embers. `top` gives the heap's surface.
export function paintSmoulder(ctx:C2,q:Cloud,cam:number,time:number,top:(x:number)=>number){const k=q.hot*Math.min(1,q.t*2)*Math.max(0,1-q.t/q.max);if(k<=.02)return;const w=q.x1-q.x0,n=Math.max(2,Math.min(9,Math.round(w/38)));
 for(let i=0;i<n;i++){const r=rnd(q.seed+i*6.1),X=q.x0+(i+.2+.6*r)/n*w,y=top(X),x=X-cam,v=Math.max(0,Math.min(1,k*1.7-r*.5));ctx.globalAlpha=Math.min(1,k*2)*(.6+.4*Math.sin(time*5+i*2));ctx.fillStyle='#ff7a2a';ctx.fillRect(x-7,y+3,9,2.4);ctx.fillRect(x+3,y+8,6,2.4);ctx.globalAlpha=1;
  if(i%2===0){const t=time*.32+r,p=t-Math.floor(t),z=(9+16*p)*(.5+.5*k);ctx.globalAlpha=1-Math.max(0,p-.6)*2.5;fx(ctx,'boom',p<.7?5+(i%4?1:0):7,x+p*p*30,y-6-p*80+z,z*2,z*2);ctx.globalAlpha=1;}
  if(v>.05)flame(ctx,x,y+4,(21+14*r)*(.4+.6*v),(29+23*r)*(.4+.6*v),time,q.seed+i*3);}}
// Grit pouring off a section as it comes down: puffs left hanging above where it was.
export function paintTrail(ctx:C2,x:number,y:number,w:number,speed:number,time:number,seed:number){const k=Math.min(1,speed/420);if(k<.08)return;const n=Math.min(7,2+Math.round(w/45));for(let i=0;i<n;i++){const r=rnd(seed+i*3.7),t=time*(1.5+r)+r*9,p=t-Math.floor(t),z=(20+20*r)*(.6+.6*p)*(.5+.5*k);fx(ctx,'dust'+i%3,Math.min(8,1+Math.floor(p*8)),x+w*(i+.5)/n+(rnd(i+Math.floor(t))-.5)*16,y+12-p*(50+70*k),z,z);}}

// ---- Attacks (assets/look/attacks.png): claw arcs, hit stars, breath, shockwaves, lava. Pictures only: every hitbox and timing is the game's. ----
const AC:Record<string,Cell>={'star': [0,448,112,112],'rock0': [0,560,92,74],'rock1': [0,634,104,94],'gem0': [0,728,112,108],'gem1': [0,836,112,102],'red': [0,938,128,128],'hot': [0,1066,128,128]};
export function atk(ctx:C2,name:string,frame:number,cx:number,cy:number,w:number,h:number,flipX=false,flipY=false){const im=art.get(ATK);if(!im)return;const c=AC[name];if(!flipX&&!flipY){ctx.drawImage(im,c[0]+c[2]*frame,c[1],c[2],c[3],cx-w/2,cy-h/2,w,h);return;}
 ctx.save();ctx.translate(cx,cy);ctx.scale(flipX?-1:1,flipY?-1:1);ctx.drawImage(im,c[0]+c[2]*frame,c[1],c[2],c[3],-w/2,-h/2,w,h);ctx.restore();}
// Something bursting up out of the street: only the part above ground (up, 0..1) is drawn.
export function sprout(ctx:C2,name:string,x:number,ground:number,h:number,up:number,flip:boolean){const im=art.get(ATK);if(!im||up<=.03)return;const c=AC[name],w=h*c[2]/c[3],sh=c[3]*up;ctx.save();ctx.translate(x,ground+2);if(flip)ctx.scale(-1,1);ctx.drawImage(im,c[0],c[1],c[2],sh,-w/2,-h*up,w,h*up);ctx.restore();}
// Claw trails (assets/look/swings.png): one 256x192 cell per animation frame, registered to that strip, so a trail is always on the paw.
const SWINGS=['Mogurodon/2/light1/5','Mogurodon/2/light1/6','Mogurodon/2/light2/4','Mogurodon/2/light2/5','Mogurodon/2/light2/6','Mogurodon/1/light1/3','Mogurodon/1/light1/4','Mogurodon/1/light2/5','Mogurodon/1/light2/6','Mogurodon/3/light1/3','Mogurodon/3/light1/4',
 'Mogurodon/3/light2/3','Mogurodon/3/light2/4','Mogurodon/3/light2/5','Mogurodon/2/heavySlam/2','Mogurodon/2/heavySlam/3','Mogurodon/1/heavySlam/1','Mogurodon/1/heavySlam/2','Mogurodon/3/heavySlam/1','Mogurodon/3/heavySlam/2','Tlézcatl/2/light1/4','Tlézcatl/2/light1/5'];
// [draw scale, feet x in the frame] of each form's strips, the same numbers as presentation.ts's *_NATIVE.
const CUT:Record<string,[number,number]>={'Mogurodon/1':[151,52+128*151/256],'Mogurodon/2':[194,31+128*194/256],'Mogurodon/3':[173,41+128*173/256],'Tlézcatl/2':[157,49+128*157/256]};
// Drawn in the kaiju's own space: feet at 0,0, facing right.
export function paintSwing(ctx:C2,name:string,stage:number,anim:string,frame:number){const im=art.get(SWING),i=SWINGS.indexOf(`${name}/${stage}/${anim}/${frame}`);if(!im||i<0)return;const [s,ax]=CUT[`${name}/${stage}`],k=120/s;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,i%5*256,Math.floor(i/5)*192,256,192,-ax*k,-192*k,256*k,192*k);ctx.restore();}
// The frame each blow lands on, and where on it: [frame, [x in the frame, height above the feet], ...]. Read off the art.
const CONTACT:Record<string,[number,...[number,number][]]>={'Mogurodon/2/light1':[5,[232,38]],'Mogurodon/2/light2':[5,[236,40]],'Mogurodon/2/light3':[3,[226,46]],'Mogurodon/2/heavySlam':[2,[214,10],[152,10]],'Mogurodon/2/climbPunch':[4,[206,172]],
 'Mogurodon/1/light1':[3,[212,16]],'Mogurodon/1/light2':[5,[218,30]],'Mogurodon/1/light3':[3,[208,40]],'Mogurodon/1/heavySlam':[1,[200,10],[142,10]],'Mogurodon/1/climbPunch':[4,[194,172]],
 'Mogurodon/3/light1':[3,[244,36]],'Mogurodon/3/light2':[4,[242,56]],'Mogurodon/3/light3':[3,[226,62]],'Mogurodon/3/heavySlam':[1,[208,10],[146,10]],'Mogurodon/3/climbPunch':[5,[196,192]],'Tlézcatl/2/light1':[4,[200,30]]};
// Where a blow lands, from the feet (x forward, y up is negative) at draw size 1; null for a move with no entry.
export function contactOf(name:string,stage:number,anim:string):{frame:number,at:[number,number][]}|null{const c=CONTACT[`${name}/${stage}/${anim}`];if(!c){const h=HITS[`${name}/${stage}`]?.[anim];return h?{frame:h[0],at:h.slice(1) as [number,number][]}:null;}const [s,ax]=CUT[`${name}/${stage}`],k=120/s;return {frame:c[0],at:(c.slice(1) as [number,number][]).map(([x,y])=>[(x-ax)*k,-y*k])};}
// A hit star: x,y is where it hit, r its size.
export type Mark={kind:'star',x:number,y:number,r:number,t:number,max:number};
export function paintMark(ctx:C2,m:Mark,cam:number){const p=m.t/m.max;if(p<0||p>=1)return;const z=m.r*2.2;atk(ctx,'star',Math.floor(p*5),m.x-cam,m.y,z,z);}
// A stream of fire. at(d) is the point d along it, width(d) its half-width there; puffs run out along it, hottest near the mouth.
export function paintBreath(ctx:C2,at:(d:number)=>[number,number],len:number,width:(d:number)=>number,range:number,time:number,jaws=0){const start=jaws;if(jaws)len=Math.max(len,jaws+34);// a stream stopped at his nose still flares at the jaws
 // Tongues of flame licking off the upper side, under the body of it.
 for(let i=0,n=Math.floor((len-start)/34);i<n;i++){const t=time*2.6+rnd(i*5),p=t-Math.floor(t),d=start+(i+.3+p*.7)*34,[x,y]=at(d),q=width(d)*(1.5+.8*rnd(i+Math.floor(t)));flame(ctx,x,y+width(d)*.2,q*1.15,q*1.9*(.6+.4*Math.sin(p*3.14)),time,i*3+Math.floor(t));}
 for(const [name,k,step,speed] of [['red',1.25,24,520],['hot',.86,20,640]] as [string,number,number,number][]){const n=Math.ceil(len/step),shift=(time*speed)%step,c=Math.floor(time*speed/step);
  for(let i=n;i>=0;i--){const d=start+i*step+shift;if(d>len)continue;const id=i-c,r=rnd(id*3.3+k),f=d/range,e=Math.min(1,(len-d)/60+.45),q=width(d)*k*(.85+.35*r)*e*(name==='hot'?1.12-.55*f:1),[x,y]=at(d),sway=(rnd(id*7.1)-.5)*width(d)*.5;
   const crumble=f>.86||len-d<26?2:f>.6?1:0,variant=((id%3)+3)%3;atk(ctx,name,variant*4+crumble,x,y+sway-f*f*10,q*2.4,q*2.4);}}
 // Smoke rolling up off the far end, and a flare at the jaws.
 for(let i=0;i<4;i++){const t=time*1.3+i/4,p=t-Math.floor(t),d=len*(.6+.38*rnd(i+Math.floor(t)*5)),[x,y]=at(d),z=(16+30*p);if(len>90)fx(ctx,'boom',p<.7?5+(i%2):7,x,y-width(d)*.7-p*52+z,z*2,z*2);}
 const [mx,my]=at(start+4),z=width(0)*(3.4+Math.sin(time*50)*.5);atk(ctx,'hot',(Math.floor(time*18)%3)*4,mx,my,z,z);}
// Fire drawn in to a point as something charges (k 0..1).
export function paintGather(ctx:C2,x:number,y:number,r:number,k:number,time:number){paintGlow(ctx,x,y,r*(1.1+k),'shot',.35+.5*k);for(let i=0;i<9;i++){const t=time*(1.2+k)+i/9,p=t-Math.floor(t),a=i*2.4+Math.floor(t)*1.7,d=r*(1-p)*1.25,z=(5+9*k)*(.5+p);atk(ctx,i%2?'hot':'red',(i%3)*4,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,z*2,z*2);}const z=r*(.35+.6*k)*(1+.1*Math.sin(time*30));atk(ctx,'red',(Math.floor(time*12)%3)*4,x,y,z*1.5,z*1.5);atk(ctx,'hot',(Math.floor(time*15)%3)*4,x,y,z,z);}
// A shockwave along the street: spikes shoot up as the front passes and sink back behind it. from: where it set off.
export function paintCrest(ctx:C2,kind:'rock'|'gem',front:number,dir:number,from:number,size:number,cam:number,ground:(x:number)=>number){const S=(kind==='gem'?46:40)*size,N=kind==='gem'?6:5,H=(kind==='gem'?104:112)*size,base=Math.round(front/S)*S;
 for(let i=N;i>=-1;i--){const X=base-dir*i*S;if(dir*(X-from)<-S*.5)continue;const age=dir*(front-X)/(S*N)+.12;if(age<=0||age>=1)continue;const up=age<.2?age/.2:1-Math.pow((age-.2)/.8,2),r=rnd(X*.37),h=H*(.72+.5*r)*(1-age*.25),g=ground(X);
  if(kind==='gem'&&age<.35)paintGlow(ctx,X-cam,g-h*.4,h*.8,'pink',.6*(1-age*2));sprout(ctx,kind+(r>.5?1:0),X-cam,g,h,up,rnd(X*.71)>.5);}
 const x=front-cam,g=ground(front);for(let i=0;i<4;i++){const r=rnd(i*3+Math.floor(front/26)),z=(22+16*r)*size;fx(ctx,'dust'+i%3,1+(i%3),x-dir*(i*17-4)*size,g+5,z,z);}
 if(kind==='rock'){ctx.fillStyle='#ff9a3e';ctx.fillRect(Math.min(x,x-dir*70*size),g,70*size,2.6);ctx.fillStyle='#ffe0a0';ctx.fillRect(Math.min(x,x-dir*28*size),g,28*size,2.6);}}
// Molten rock in the air: a hot lump with fire streaming off behind it.
export function paintGlob(ctx:C2,x:number,y:number,vx:number,vy:number,size:number,time:number){const v=Math.hypot(vx,vy)||1,r=Math.max(9,size*1.5);for(let i=4;i>=0;i--){const z=r*2.3*(1-i*.15);atk(ctx,i>1?'red':'hot',(((i+Math.floor(time*14))%3))*4+(i>2?2:0),x-vx/v*i*r*.46,y-vy/v*i*r*.46,z,z);}}
// A puddle of lava: dark crust, bright middle, bubbles popping; k fades it as it cools.
export function paintLava(ctx:C2,x:number,y:number,w:number,k:number,time:number,seed:number){const q=(a:number,h:number,o:number,c:string)=>{ctx.fillStyle=c;for(let i=0;i<3;i++)ctx.fillRect(x+a+i*3,y-h+o-i*2.4,w-2*a-i*6,h-1);};q(-3,8,4,'#3a1230');q(0,6,3,k>.4?'#c8371c':'#8a2a2a');q(w*.1,4,1,k>.4?'#ff8a2a':'#c8371c');if(k>.3)q(w*.24,2.6,0,'#ffd86a');
 for(let i=0;i<Math.max(2,w/34);i++){const t=time*(1.1+rnd(seed+i))+rnd(seed+i*3)*5,p=t-Math.floor(t),bx=x+w*(.12+.76*rnd(seed+i+Math.floor(t))),z=(5+6*rnd(i+seed))*k*Math.sin(p*3.14);if(z>1.5)atk(ctx,'hot',(i%3)*4+(p>.8?3:0),bx,y-6-p*9,z*2,z*2);}}
// The same pool in Belial's acid.
export function paintAcid(ctx:C2,x:number,y:number,w:number,k:number,time:number,seed:number){const q=(a:number,h:number,o:number,c:string)=>{ctx.fillStyle=c;for(let i=0;i<3;i++)ctx.fillRect(x+a+i*3,y-h+o-i*2.4,w-2*a-i*6,h-1);};q(-3,8,4,'#1d2a1c');q(0,6,3,'#4f8a1c');q(w*.1,4,1,'#9bd62a');if(k>.3)q(w*.24,2.6,0,'#eaffa0');
 for(let i=0;i<Math.max(2,w/30);i++){const t=time*(1.2+rnd(seed+i))+rnd(seed+i*3)*5,p=t-Math.floor(t),bx=x+w*(.1+.8*rnd(seed+i+Math.floor(t))),z=(2.5+3.5*rnd(i+seed))*k*Math.sin(p*3.14);if(z<1)continue;ctx.fillStyle='#1d2a1c';ctx.beginPath();ctx.arc(bx,y-4-p*12,z+1.4,0,7);ctx.fill();ctx.fillStyle='#b8e63a';ctx.beginPath();ctx.arc(bx,y-4-p*12,z,0,7);ctx.fill();ctx.fillStyle='#f4ffc8';ctx.fillRect(bx-z*.5,y-5-p*12-z*.4,z*.6,z*.5);}}
// ---- The route's ground: water at sunset, coursed stone, lava rock, garden soil and the stadium's seats ----
type Bed=(x:number)=>number;
// x0..x1 on screen, surface at y. The back is the whole body of water; the front is the thin veil over whoever stands in it.
export function paintWater(ctx:C2,x0:number,x1:number,y:number,deep:number,front:boolean,camera:number,time:number,bed:Bed,acid:boolean){const c=acid?['#8fc42c','#3f6a1a','#1c2f18','#eaffa0']:['#d9785a','#6a3a68','#2a1a3a','#ffd08a'];
 const g=ctx.createLinearGradient(0,y,0,y+150);g.addColorStop(0,c[0]);g.addColorStop(.3,c[1]);g.addColorStop(1,c[2]);ctx.fillStyle=g;
 if(!front){ctx.fillRect(x0,y,x1-x0,deep-y);
  for(let i=Math.floor((x0+camera)/58);i*58<x1+camera;i++)for(let r=0;r<4;r++){const a=i*58+rnd(i*5+r)*50+Math.sin(time*.7+i+r)*5-camera,w=(26-r*5)*(.6+.6*rnd(i+r*9)),b=Math.max(a,x0),e=Math.min(a+w,x1);if(e<=b)continue;ctx.globalAlpha=.75-r*.17;ctx.fillStyle=r<2?c[3]:c[0];ctx.fillRect(b,y+5+r*11+rnd(i+r)*6,e-b,3);}ctx.globalAlpha=1;return;}
 ctx.globalAlpha=acid?.72:.5;ctx.beginPath();ctx.moveTo(x0,y);for(let x=x0;x<=x1;x+=8)ctx.lineTo(x,Math.max(y,bed(x+camera)+6));ctx.lineTo(x1,y);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
 for(let i=Math.floor((x0+camera)/24);i*24<x1+camera;i++){const a=i*24-camera,b=Math.max(a,x0),e=Math.min(a+24,x1);if(e<=b)continue;const k=Math.round(Math.sin(i*.9+time*2.6)*1.4);ctx.fillStyle=c[2];ctx.fillRect(b,y+k+2,e-b,2);ctx.fillStyle=i%3?c[0]:c[3];ctx.fillRect(b,y+k-1,(e-b)*(i%3?1:.7),3);}
 if(acid)for(let i=Math.floor((x0+camera)/46);i*46<x1+camera;i++){const p=(time*.6+rnd(i))%1,a=i*46+rnd(i+3)*30-camera;if(a<x0||a>x1)continue;ctx.globalAlpha=1-p;ctx.fillStyle=c[3];ctx.beginPath();ctx.arc(a,y+30-p*32,2+3*p,0,7);ctx.fill();}ctx.globalAlpha=1;}
const STONE:Record<string,string[]>={temple:['#3a2640','#6d5560','#5d4858','#7d636a','#a8848080'],lava:['#160e1c','#2f2433','#281e2d','#382b3c','#5d465580'],soil:['#38242c','#432b31','#3e282f','#482f33','#6a443c50']};
// Stonework inside whatever path is current, laid in world space so it stays put: courses of blocks, each with a lit top edge.
export function paintStone(ctx:C2,kind:'temple'|'lava'|'soil',x:number,y:number,w:number,h:number,camera:number){const c=STONE[kind],rh=kind==='temple'?18:kind==='lava'?15:22,bw=kind==='temple'?38:kind==='lava'?27:44;ctx.save();ctx.clip();ctx.fillStyle=c[0];ctx.fillRect(x,y,w,h);const r0=Math.floor(y/rh);
 for(let r=r0;r*rh<y+h;r++){const o=kind==='lava'?rnd(r)*bw:(r&1)*bw/2;for(let i=Math.floor((x+camera-o)/bw);i*bw+o<x+camera+w;i++){const q=rnd(i*3.1+r*7.7),X=i*bw+o-camera,j=kind==='temple'?0:q*5;ctx.fillStyle=c[1+Math.floor(q*3)];ctx.fillRect(X+1.5,r*rh+1.5+j,bw-3-j,rh-3-j*.5);ctx.fillStyle=c[4];ctx.fillRect(X+1.5,r*rh+1.5+j,bw-3-j,2);}}ctx.restore();}
// Rows of stadium seats filling the ground's own steps from column a to column z (world x) down to `foot`.
export function paintSeats(ctx:C2,a:number,z:number,foot:number,camera:number,W:number,bed:Bed){const im=cell('seats'),x0=Math.max(a,Math.floor(camera/8)*8-8),x1=Math.min(z,camera+W+8);if(!im||x1<=x0)return !!im;const s=scaleOf(ctx),w=546,h=180,c=bake('seats',w,h,s,g=>{g.drawImage(im,4,4,im.width-8,im.height-8,0,0,w,h);g.fillStyle='rgba(60,24,66,.25)';g.fillRect(0,0,w,h);});
 ctx.save();ctx.beginPath();let any=false,top=foot;for(let x=x0;x<x1;x+=8){const y=bed(x);if(y<foot-2){ctx.rect(x-camera,y,8.5,foot-y);any=true;top=Math.min(top,y);}}if(any){ctx.clip();for(let i=Math.floor(x0/w);i*w<x1;i++)for(let y=foot;y>top;y-=h)ctx.drawImage(c,i*w-camera,y-h,w+.6,h);}ctx.restore();
 for(let x=x0;x<x1;x+=8){const y=bed(x);if(y>=foot-2)continue;const p=bed(x-8),n=bed(x+8);ctx.fillStyle='#7a5a5c';ctx.fillRect(x-camera,y,8.5,7);ctx.fillStyle='#ffb070';ctx.fillRect(x-camera,y,8.5,1.8);ctx.fillStyle='#24122c';ctx.fillRect(x-camera,y+7,8.5,2);if(p>y+3)ctx.fillRect(x-camera,y,2,Math.min(p,foot)-y);if(n>y+3)ctx.fillRect(x-camera+6.5,y,2,Math.min(n,foot)-y);}return true;}
// The super: light and crystal splinters streaming up round the kaiju.
export function paintAura(ctx:C2,x:number,foot:number,w:number,h:number,time:number,front:boolean){if(!front)paintGlow(ctx,x,foot-h*.45,Math.max(w,h)*(1.25+.08*Math.sin(time*9)),'pink',.9);for(let i=0;i<14;i++){if((i%2===0)!==front)continue;const t=time*(.7+.5*rnd(i))+rnd(i*7),p=t-Math.floor(t),X=x+(rnd(i*3+Math.floor(t))-.5)*w*1.7,Y=foot-p*h*1.5,z=(5+6*rnd(i))*(1-p*.6);ctx.fillStyle='#4a1540';ctx.beginPath();ctx.moveTo(X,Y-z*2);ctx.lineTo(X+z*.85,Y);ctx.lineTo(X,Y+z*1.5);ctx.lineTo(X-z*.85,Y);ctx.fill();ctx.fillStyle=i%3?'#ffb4dc':'#ffe9f5';ctx.beginPath();ctx.moveTo(X,Y-z*1.4);ctx.lineTo(X+z*.45,Y);ctx.lineTo(X,Y+z);ctx.lineTo(X-z*.45,Y);ctx.fill();}}
// Mogurodon's thrown quill.
export function paintQuill(ctx:C2,x:number,y:number,d:number,time:number){const p=(c:string,q:number[][])=>{ctx.fillStyle=c;ctx.beginPath();q.forEach(([a,b],i)=>i?ctx.lineTo(x+a*d,y+b):ctx.moveTo(x+a*d,y+b));ctx.fill();};for(let i=1;i<4;i++){const z=5-i;p(i===1?'#ffe9c6':'#d88a6a',[[-16-i*13,-z/2],[-8-i*13+4,-z/2],[-8-i*13+4,z/2],[-16-i*13,z/2]]);}p('#24122c',[[27,0],[-2,-7],[-20,-5.5],[-20,5.5],[-2,7]]);p('#e8d3a8',[[23,0],[-2,-4.6],[-17,-3],[-17,3],[-2,4.6]]);p('#fff6dc',[[20,-.4],[-2,-4],[-14,-2.6],[-14,-.4]]);p('#8a2f52',[[-10,-3.8],[-18,-3.2],[-18,3.2],[-10,3.8]]);}

// ---- Raised roads and walkways: the university freeway, its ramps and the stadium's rim ----
// Everything steps in 3 world px, the size of one of the backdrop's own pixels.
const INK='#24122c',fillAt=(g:C2,c:string,x:number,y:number,w:number,h:number)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
// A length of concrete deck from x to x+w with its surface at y; `slope` is its rise per px, `from` the world x it starts at (so the pattern
// stays put). The parapet stands 9 px above the surface, as the old one's 6 did.
export function paintDeck(ctx:C2,x:number,y:number,w:number,th:number,from:number,upper:boolean,hurt=false,slope=0){const W=252,up=12,H=th+up+9,s=scaleOf(ctx);
 const c=bake(`deck|${th}|${upper}|${hurt}`,W,H,s,g=>{const m=upper?'#a87f80':'#93697a',d=upper?'#83606c':'#6f4d64',l=upper?'#e6b08e':'#cf9683';
  fillAt(g,INK,0,0,W,H-6);fillAt(g,m,0,3,W,9);fillAt(g,'#ffc48a',0,3,W,3);// parapet
  for(let i=0;i<W;i+=42){fillAt(g,INK,i,3,3,9);fillAt(g,d,i+3,6,3,6);}
  fillAt(g,INK,0,up,W,3);fillAt(g,l,0,up+3,W,3);fillAt(g,m,0,up+6,W,th-12);fillAt(g,d,0,up+th-6,W,3);// the slab's edge
  for(let i=0;i<W;i+=84){fillAt(g,INK,i+60,up+3,3,th-6);fillAt(g,l,i+63,up+6,3,th-12);}
  for(const [i,q] of [[18,6],[102,9],[150,6],[213,9]])fillAt(g,d,i,up+6,3,q);// stains
  for(let i=6;i<W;i+=42){fillAt(g,INK,i,up+th-3,24,9);fillAt(g,'#4a2f4c',i+3,up+th-3,18,6);}// girder ends underneath
  if(hurt)for(const i of [30,120,198])for(const [a,b,q,r] of [[0,0,6,6],[3,6,6,6],[9,9,3,6],[-3,12,6,3]])fillAt(g,INK,i+a,up+b,q,Math.min(r,th-b));});
 ctx.save();ctx.transform(1,slope,0,1,x,y);const o=((from%W)+W)%W;for(let q=-o;q<w;q+=W){const a=Math.max(0,-q),b=Math.min(W,w-q);if(b>a)ctx.drawImage(c,a/W*c.width,0,(b-a)/W*c.width,c.height,q+a,-up,b-a,H);}
 ctx.restore();}
// A column from `top` down to the street: outlined concrete, lit down one side, with a stepped head when it carries a wide deck.
export function paintPier(ctx:C2,cx:number,top:number,foot:number,w:number,head=0){const h=foot-top;if(h<=0)return;const x=cx-w/2;
 fillAt(ctx,INK,x-3,top,w+6,h);fillAt(ctx,'#7d586b',x,top,w,h);fillAt(ctx,'#d99a80',x,top,3,h);fillAt(ctx,'#5a3d56',x+w-w/3,top,w/3,h);
 for(let y=foot-42;y>top+18;y-=42){fillAt(ctx,INK,x,y,w,3);fillAt(ctx,'#a87a7c',x,y+3,w,3);}
 if(h>24){fillAt(ctx,INK,x-6,foot-12,w+12,12);fillAt(ctx,'#8d6675',x-3,foot-9,w+6,9);fillAt(ctx,'#ffb882',x-3,foot-9,w+6,3);}
 if(head&&h>12){for(const [k,y] of [[head,0],[head*.6,9]]){fillAt(ctx,INK,cx-k-3,top+y,k*2+6,12);fillAt(ctx,'#8d6675',cx-k,top+y,k*2,9);fillAt(ctx,'#5a3d56',cx,top+y,k,9);}}}
// Stopped traffic along a deck. `seed` keeps each car the same car.
const JAM=['car','car-cream','taxi','car-red','car2','van-teal','car2-blue','car2-white'];
export function paintJam(ctx:C2,x:number,y:number,seed:number){return paintProp(ctx,JAM[Math.floor(rnd(seed)*JAM.length)],x,y);}
// The stadium's rim walkway from a to z (screen x): a steel truss with a handrail. Shut: dark, with hazard boards along it.
export function paintRim(ctx:C2,a:number,z:number,y:number,camera:number,open:boolean){const W=180,H=54,s=scaleOf(ctx);
 const c=bake('rim|'+open,W,H,s,g=>{const m=open?'#a77a86':'#5d4260',l=open?'#ffc48a':'#8d6675',d=open?'#6f4d64':'#402a48';
  for(let i=0;i<W;i+=60){fillAt(g,INK,i,3,9,24);fillAt(g,m,i+3,6,3,21);}
  fillAt(g,INK,0,0,W,9);fillAt(g,l,0,3,W,3);fillAt(g,INK,0,15,W,3);
  fillAt(g,INK,0,24,W,15);fillAt(g,l,0,27,W,3);fillAt(g,m,0,30,W,6);
  fillAt(g,INK,0,45,W,9);fillAt(g,d,0,48,W,3);
  for(let i=0;i<W;i+=30)for(let k=0;k<5;k++){fillAt(g,INK,i+(k*3),36+k*3,6,3);fillAt(g,INK,i+27-k*3,36+k*3,6,3);}
  if(!open)for(let i=12;i<W;i+=60){fillAt(g,INK,i,9,42,15);for(let q=0;q<36;q+=3)for(let r=0;r<9;r+=3)fillAt(g,Math.floor((q+r)/6)%2?'#3a2040':'#f0a83c',i+3+q,12+r,3,3);}});
 ctx.save();ctx.beginPath();ctx.rect(a,y-30,z-a,H+6);ctx.clip();for(let i=Math.floor((a+camera)/W);i*W<z+camera;i++)ctx.drawImage(c,i*W-camera,y-27,W,H);ctx.restore();}
// A stadium floodlight mast: foot at the ground, lamps on top.
export function paintMast(ctx:C2,x:number,foot:number,h:number){paintPier(ctx,x,foot-h,foot,9);const y=foot-h-30;fillAt(ctx,INK,x-36,y,72,33);fillAt(ctx,'#5a3d56',x-33,y+3,66,27);
 for(let k=0;k<5;k++)for(let r=0;r<2;r++){fillAt(ctx,INK,x-31.5+k*12.6,y+3+r*13,12,12);fillAt(ctx,'#ffd98a',x-30+k*12.6,y+4.5+r*13,9,9);fillAt(ctx,'#fff6dc',x-30+k*12.6,y+4.5+r*13,6,4.5);}
 paintGlow(ctx,x,y+15,95,'lamp',.45);}
