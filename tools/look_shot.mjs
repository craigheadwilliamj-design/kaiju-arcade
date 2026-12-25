// Pictures of the painted look (docs/PAINTED_LOOK.md) in the real game, through Free Play. Build first (npm run build), then:
//   node tools/look_shot.mjs shot  0:9000,4:7500   level index : street x (leave x out for six stops along the level)
//   node tools/look_shot.mjs fight 0:1500          four pictures of a Stage 3 fight walking east from x
//   node tools/look_shot.mjs fps   0,3,5           frame rate standing and through an Ultimate, one level at a time
// Each level runs in its own page, side by side: keep to about four at once. Environment:
//   CITY='New York'  city (default San Francisco)     KAIJU=Kaiban     OUT=dir (default look-shots, git ignores it)   TAG=name prefix
//   PHONE=1  phone-sized touch screen                 WAIT=5000  ms before the picture (boss entrances take about 5 s)
//   BLOCK=city-sfo.png  make matching files fail to load, to check the fallback
//   Unpainted cities work too: that is how you get a "before" picture.
import {createServer} from 'node:http';import {readFile,mkdir} from 'node:fs/promises';import {extname,join,normalize} from 'node:path';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),E=process.env,[,,mode='shot',list='0']=process.argv,root=join(import.meta.dirname,'..','dist'),out=E.OUT??'look-shots',city=E.CITY??'San Francisco',tag=E.TAG??city.toLowerCase().replaceAll(' ','-');
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.css':'text/css','.woff2':'font/woff2'};
const server=createServer(async(q,r)=>{try{const p=normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)),f=p.endsWith('/')?p+'index.html':p,b=await readFile(join(root,f));r.writeHead(200,{'content-type':types[extname(f)]??'application/octet-stream'});r.end(b);}catch{r.writeHead(404);r.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));await mkdir(out,{recursive:true});const browser=await chromium.launch();let bad=0;
async function run(spec){
 const [level,x]=spec.split(':'),page=await browser.newPage(E.PHONE?{viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1000,height:640}});page.setDefaultTimeout(15000);
 page.on('pageerror',e=>{bad++;console.log('PAGE ERROR',spec,e.message);});if(E.BLOCK)await page.route(new RegExp(E.BLOCK),r=>r.abort());
 await page.addInitScript(()=>{localStorage.setItem('kaiju-arcade:dev:v1','{"unlockAll":true}');window.__kaijuTest=true;});
 await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.click('#freeplay');await page.waitForSelector('#free-start');
 const pick=async(id,name)=>{const v=await page.evaluate(([id,n])=>[...document.querySelector(id).options].find(o=>o.textContent.startsWith(n))?.value,[id,name]);if(v===undefined)throw Error(`${id} has no "${name}"`);await page.selectOption(id,v);await page.waitForTimeout(80);};
 await pick('#free-kaiju',E.KAIJU??'Mogurodon');await pick('#free-city',city);await page.selectOption('#free-block',{index:+level});await page.click('#free-start');
 // The painted look loads after the level starts; an unpainted city never gets it.
 const painted=await page.waitForFunction(()=>document.body.classList.contains('painted')&&!document.body.classList.contains('in-menu'),null,{timeout:6000}).then(()=>true,()=>false);
 const game=(f,a)=>page.evaluate(f,a),wait=ms=>page.waitForTimeout(ms),snap=n=>page.locator('#game').screenshot({path:join(out,`${tag}-${level}-${n}.png`)});
 await game(s=>{const t=window.kaijuTest;t.shield(999);t.grow(s);},mode==='shot'?2:3);await wait(500);
 if(mode==='shot'){
  const w=await game(()=>window.kaijuDebug.worldWidth??Math.max(...window.kaijuDebug.buildings.map(b=>b.x+b.w))),stops=x?[+x]:[...Array(6)].map((_,i)=>Math.round(300+i*(w-600)/6));
  for(const at of stops){await game(x=>{window.kaijuTest.teleport(x);window.kaijuTest.shield(0);},at);await wait(+(E.WAIT??650));await snap('x'+at);await game(()=>window.kaijuTest.shield(999));}
 }else if(mode==='fight'){
  await game(x=>window.kaijuTest.teleport(x),+(x??1500));await wait(500);await page.keyboard.down('KeyD');
  for(let n=0;n<4;n++){for(const k of ['KeyJ','KeyK','KeyJ','KeyJ','KeyU']){await game(()=>window.kaijuTest.fillUltimate());await page.keyboard.press(k);await wait(420);}await snap(n);}
 }else{
  const fps=ms=>game(ms=>new Promise(done=>{const d=[],t0=performance.now();let l=t0;const f=()=>{const n=performance.now();d.push(n-l);l=n;if(n-t0>ms){d.sort((a,b)=>a-b);done(`${(d.length/ms*1000).toFixed(0)} fps (slowest 5%: ${d[Math.floor(d.length*.95)].toFixed(0)} ms)`);}else requestAnimationFrame(f);};requestAnimationFrame(f);}),ms);
  await wait(1000);await game(()=>{const t=window.kaijuTest;t.clearUnits();t.fillUltimate();});const idle=await fps(1500);await page.keyboard.press('KeyU');await wait(900);console.log(spec,'standing',idle,'| Ultimate',await fps(2500));
 }
 console.log(city,'level',+level+1,painted?'painted':'old art');await page.close();
}
if(mode==='fps')for(const s of list.split(','))await run(s);else await Promise.all(list.split(',').map(run));
await browser.close();server.close();process.exitCode=bad?1:0;
