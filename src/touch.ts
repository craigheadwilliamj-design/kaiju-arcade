// Touch controls for phones and tablets: a thumb stick on the left, action buttons on the right, pause in the top-left corner.
// Every control sends the same key codes the keyboard does (through the `down`/`up` hooks), so the game has one input path.
//   Stick: left/right = A/D (double-tap or push to the rim = run), up = W (climb, aim up, lob), down = S (crouch, aim down, roll).
//   JUMP Space · LIGHT J · HEAVY K (hold to charge) · RANGED L · GRAB H (tap again to throw) · ULT U · SUPER I (shown when ready).
export type TouchHooks={down:(code:string)=>void,up:(code:string)=>void,pause:()=>void,isDown:(code:string)=>boolean};
export type TouchHud={ult:number,superReady:boolean,holding:boolean};
export type TouchControls={update:(hud:TouchHud)=>void,show:(on:boolean)=>void,reset:()=>void};

// Stick thresholds, as a fraction of the stick's radius.
const DEAD=.35,VERT=.55,RIM=.92;

// A phone or tablet: no hover and a coarse pointer (a finger).
export function touchDevice(){try{return matchMedia('(hover: none) and (pointer: coarse)').matches;}catch{return false;}}

export function createTouch(root:HTMLElement|null|undefined,hooks:TouchHooks):TouchControls{
 // No page to draw on (the headless test harness): controls that do nothing.
 if(!root||typeof document.createElement!=='function')return {update(){},show(){},reset(){}};
 const el=document.createElement('div');el.id='touch';el.hidden=true;
 el.innerHTML=`<div class="t-zone"><div class="t-stick"><span class="t-up">CLIMB</span><span class="t-down">CROUCH</span><span class="t-left">◀</span><span class="t-right">▶</span><div class="t-knob"></div></div></div>
 <button class="t-pause" aria-label="Pause">II</button>
 <div class="t-pad">
  <button class="t-btn t-super" data-code="KeyI" aria-label="Super">SUPER<small>READY</small></button>
  <button class="t-btn t-ult" data-code="KeyU" aria-label="Ultimate"><span>ULT</span><small>0%</small></button>
  <button class="t-btn t-ranged" data-code="KeyL" aria-label="Ranged">RANGED</button>
  <button class="t-btn t-heavy" data-code="KeyK" aria-label="Heavy attack, hold to charge">HEAVY<small>HOLD</small></button>
  <button class="t-btn t-light" data-code="KeyJ" aria-label="Light attack">LIGHT</button>
  <button class="t-btn t-jump" data-code="Space" aria-label="Jump">JUMP</button>
  <button class="t-btn t-grab" data-code="KeyH" aria-label="Grab, tap again to throw">GRAB</button>
 </div>`;
 root.appendChild(el);
 const zone=el.querySelector<HTMLElement>('.t-zone')!,stick=el.querySelector<HTMLElement>('.t-stick')!,knob=el.querySelector<HTMLElement>('.t-knob')!;
 const ult=el.querySelector<HTMLElement>('.t-ult')!,ultPct=ult.querySelector('small')!,sup=el.querySelector<HTMLElement>('.t-super')!,grab=el.querySelector<HTMLElement>('.t-grab')!;
 // Codes this layer is holding down, so they can be let go together (pause, blur, the controls hidden).
 const held=new Set<string>();
 const down=(c:string)=>{held.add(c);hooks.down(c);};
 const up=(c:string)=>{if(!held.delete(c))return;hooks.up(c);};

 // ---- Stick: the base jumps to wherever the thumb lands in the left zone, and the knob follows it.
 let stickId:number|null=null,cx=0,cy=0,radius=1,dirs=new Set<string>();
 const setDirs=(next:Set<string>)=>{for(const c of dirs)if(!next.has(c))up(c);for(const c of ['KeyA','KeyD','KeyW','KeyS','ShiftLeft'])if(next.has(c)&&!dirs.has(c))down(c);dirs=next;};
 const home=()=>{stick.style.left='';stick.style.top='';knob.style.transform='';stick.classList.remove('active');};
 const steer=(x:number,y:number)=>{let dx=(x-cx)/radius,dy=(y-cy)/radius;const len=Math.hypot(dx,dy);
  const next=new Set<string>();if(dx>DEAD)next.add('KeyD');else if(dx<-DEAD)next.add('KeyA');if(dy<-VERT)next.add('KeyW');else if(dy>VERT)next.add('KeyS');
  if(Math.abs(dx)>=RIM)next.add('ShiftLeft');setDirs(next);
  if(len>1){dx/=len;dy/=len;}knob.style.transform=`translate(${dx*radius}px,${dy*radius}px)`;};
 zone.addEventListener('pointerdown',e=>{if(stickId!==null)return;e.preventDefault();stickId=e.pointerId;zone.setPointerCapture(e.pointerId);
  const z=zone.getBoundingClientRect(),size=stick.offsetWidth;radius=size*.42;
  cx=Math.max(z.left+size/2,Math.min(z.right-size/2,e.clientX));cy=Math.max(z.top+size/2,Math.min(z.bottom-size/2,e.clientY));
  stick.style.left=`${cx-z.left-size/2}px`;stick.style.top=`${cy-z.top-size/2}px`;stick.classList.add('active');steer(e.clientX,e.clientY);});
 zone.addEventListener('pointermove',e=>{if(e.pointerId===stickId)steer(e.clientX,e.clientY);});
 const stickEnd=(e:PointerEvent)=>{if(e.pointerId!==stickId)return;stickId=null;setDirs(new Set());home();};
 zone.addEventListener('pointerup',stickEnd);zone.addEventListener('pointercancel',stickEnd);

 // ---- Buttons: down on touch, up on release (heavy charges while held). Each tracks its own finger, so several can be held at once.
 for(const b of el.querySelectorAll<HTMLElement>('.t-btn')){const code=b.dataset.code!;let id:number|null=null;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;b.setPointerCapture(e.pointerId);b.classList.add('on');down(code);});
  const end=(e:PointerEvent)=>{if(e.pointerId!==id)return;id=null;b.classList.remove('on');up(code);};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end);
  b.addEventListener('contextmenu',e=>e.preventDefault());}
 el.querySelector('.t-pause')!.addEventListener('click',()=>hooks.pause());
 // No long-press menus, text selection or double-tap zoom anywhere on the layer.
 el.addEventListener('contextmenu',e=>e.preventDefault());

 const reset=()=>{stickId=null;dirs=new Set();for(const c of [...held])up(c);home();for(const b of el.querySelectorAll('.t-btn.on'))b.classList.remove('on');};
 let last='';
 return {
  update(h){
   // The game drops every held key now and then (a respawn, a new block): the stick re-asserts its directions; a button just forgets.
   for(const c of dirs)if(!hooks.isDown(c))hooks.down(c);for(const c of [...held])if(!dirs.has(c)&&!hooks.isDown(c))held.delete(c);
   const pct=Math.max(0,Math.min(1,h.ult)),key=`${Math.round(pct*100)}|${h.superReady}|${h.holding}`;if(key===last)return;last=key;
   ult.style.setProperty('--fill',`${pct*360}deg`);ultPct.textContent=pct>=1?'READY':`${Math.round(pct*100)}%`;ult.classList.toggle('ready',pct>=1);
   sup.hidden=!h.superReady;grab.textContent=h.holding?'THROW':'GRAB';},
  show(on){if(el.hidden===!on)return;el.hidden=!on;if(!on)reset();},
  reset,
 };
}
