// Frame strips of chunked-building gravity and tipping on Demolition Drills (docs/CHUNKED_BUILDINGS.md cards 3 and 4). Build first
// (`npm run build`, or set DIST to another build), then `node tools/chunk_strip.mjs docs/screenshots/chunk-3 drop,stress` or
// `node tools/chunk_strip.mjs docs/screenshots/chunk-4 west,east` (the second argument picks the scenarios; default drop,stress). The game's frame loop is driven by hand (requestAnimationFrame
// is captured), so every run steps the same 60 fps frames and captures every 6th frame of the collapse, cropped round the tall tower next to
// the start (building 1), into <out>-<scenario>-strip.png, plus <out>-before.png and <out>-<scenario>-after.png.
//   drop:   Kaiban's side of the base: the bottom two floors are knocked out in one go, the nine above drop, lose floors landing and stand.
//   stress: the bottom floor is chewed down to its middle two cells; the tower creaks, then pancakes on its own (card 3's strip was shot
//           on its west cell, before card 4 made a tower on one corner cell tip).
//   west / east: three quarters of the bottom two floors are knocked out from that side; the tower tips that way onto its neighbour
//           (card 4). Cropped wider (TIPBOX) to fit the fall.
//   beam:   Atomotitan (Stage 2) on the roof of the short building west of the tower fires a full-charge Fission Beam held level through
//           its fifth floor: the cut frees the top, which slides east along the stump, tips off its edge and comes down on the short
//           buildings east of it, while the beam goes on and cuts the next towers (card 5: `node tools/chunk_strip.mjs docs/screenshots/chunk-5 beam`).
//           Cropped wide (BEAMBOX).
//   pit / hole: a sinkhole (a temporary `sinkholes` field, kaijuTest.patchDrill) opens under all four of the tower's columns (pit: it drops
//           into the hole, crushes floors landing and stands down there) or under the west three (hole: it tips west into it) (card 7:
//           `node tools/chunk_strip.mjs docs/screenshots/chunk-7 pit,hole`). Cropped tall (PITBOX) to show the pit.
import {createServer} from 'node:http';import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';import {extname,join,normalize} from 'node:path';
import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';
const {chromium}=createRequire('/home/user/kaiju-arcade/package.json')('playwright');
const out=process.argv[2]??'chunk-3',SCEN=(process.argv[3]??'drop,stress').split(','),DIST=process.env.DIST??'/home/user/kaiju-arcade/dist',EVERY=6,T=1;
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const server=createServer(async(req,res)=>{try{const p=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^(\.\.[/\\])+/,'');const f=/[/\\]$/.test(p)?p+'index.html':p;
 const b=await readFile(join(DIST,f));res.writeHead(200,{'content-type':types[extname(f)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(),tmp=`${out}-frames`;await mkdir(tmp,{recursive:true});
const SINKS={pit:[676,886],hole:[676,830]};
async function boot(name){const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.addInitScript(()=>{window.__kaijuTest=true;let cb=null,now=0;window.requestAnimationFrame=f=>{cb=f;return 1;};
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const f=cb;cb=null;if(f)f(now);}};});
 await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForLoadState('networkidle');
 await page.evaluate(()=>window.__step(2));await page.click('#drills');await page.selectOption('#drill-map','chunk');await page.click('#start');
 await page.evaluate(k=>{window.__step(10);const T=window.kaijuTest;T.setKaiju(k);if(k==='Atomotitan')T.grow(2);T.shield?.(999);},name==='beam'?'Atomotitan':'Kaiban');
 const b=await page.evaluate(i=>{const s=window.kaijuDebug,g=s.chunk.buildings.find(x=>x.i===i),b=s.buildings[i];return {x:b.x,w:b.w,base:b.y+b.h,h:b.h,rows:g.rows,cols:g.cols};},T);
 if(SINKS[name])await page.evaluate(s=>{window.kaijuTest.patchDrill({sinkholes:[s]});window.__step(5);},SINKS[name]);
 if(name==='beam'){await page.evaluate(()=>{window.kaijuTest.dropFrom(580,400);window.__step(240);});await page.waitForTimeout(500);await page.evaluate(()=>window.__step(2));}
 else await page.evaluate(x=>{window.kaijuTest.teleport(x);window.__step(240);},b.x-170);return {page,b,errs};}
const step=(page,n)=>page.evaluate(n=>window.__step(n),n);
const chunks=page=>page.evaluate(()=>window.kaijuDebug.chunk.chunks.length);
// The tower's screen box: found once from the canvas size (the view is 960 wide, scaled to the viewport), padded for the dust and the drift.
async function crop(page){return page.evaluate(()=>{const c=document.querySelector('canvas').getBoundingClientRect();return {x:c.x,y:c.y,w:c.width,h:c.height};});}
async function run(name,act){const {page,b,errs}=await boot(name);if(name===SCEN[0])await page.screenshot({path:`${out}-before.png`});
 const cb=await crop(page),k=cb.w/960,cam=await page.evaluate(()=>window.kaijuDebug.camera??null);
 await page.evaluate(([b,T,which])=>{const t=window.kaijuTest,ch=b.h/b.rows,cw=b.w/b.cols,hit=(r,c)=>t.hitCells(T,1e4,'shot',b.x+(c+.5)*cw,b.base-(r+.5)*ch,1);
  if(which==='drop'){for(let r=0;r<2;r++)for(let c=0;c<b.cols;c++)hit(r,c);}else if(which==='stress'){hit(0,0);hit(0,b.cols-1);}
  else if(which==='pit'||which==='hole')t.caveAt(b.x+20);
  else if(which!=='beam')for(let r=0;r<2;r++)for(let c=0;c<b.cols;c++)if(which==='west'?c<b.cols-1:c>0)hit(r,c);},[b,T,name]);
 // The beam: hold L for a full charge (frames stepped by hand, the key held through them), then let go and film from the release.
 if(name==='beam'){await page.keyboard.down('l');await step(page,86);await page.keyboard.up('l');}
 const files=[];let f=0,landed=-1;for(;f<(name==='stress'?900:600);f+=EVERY){const p=`${tmp}/${name}-${String(f).padStart(4,'0')}.png`;await page.screenshot({path:p});files.push(p);
  await step(page,EVERY);const n=await chunks(page);if(n&&landed<0)landed=-2;if(landed===-2&&!n)landed=f;if(landed>=0&&f>=landed+30)break;}
 await page.screenshot({path:`${out}-${name}-after.png`});
 const mask=await page.evaluate(i=>window.kaijuDebug.chunk.buildings.find(x=>x.i===i).mask,T);console.log(name,{frames:files.length,landedAt:landed,mask},errs.slice(0,3));
 await page.close();return files;}
const sets={};for(const name of SCEN)sets[name]=await run(name);
// Compose: crop each frame round the tower (BOX, viewport px: where it stands after the teleport), 8 to a row, labelled by frame.
const py=`import sys,json
from PIL import Image,ImageDraw
spec=json.loads(sys.argv[1])
for name,files in spec['sets'].items():
  box=spec['tipbox'] if name in ('west','east','hole') else spec['beambox'] if name=='beam' else spec['pitbox'] if name=='pit' else spec['box']
  ims=[Image.open(f).crop(tuple(box)) for f in files];tw,th=ims[0].size;per=8;rows=(len(ims)+per-1)//per
  sheet=Image.new('RGB',(tw*min(per,len(ims)),th*rows),'black');d=ImageDraw.Draw(sheet)
  for i,im in enumerate(ims):
    x,y=(i%per)*tw,(i//per)*th;sheet.paste(im,(x,y));d.text((x+6,y+4),'f%d'%(i*spec['every']),fill='white')
  sheet.save(spec['out']+'-'+name+'-strip.png')
`;
await writeFile(`${tmp}/strip.py`,py);
execFileSync('python3',[`${tmp}/strip.py`,JSON.stringify({sets,box:JSON.parse(process.env.BOX??'[420,290,660,690]'),tipbox:JSON.parse(process.env.TIPBOX??'[200,200,880,690]'),beambox:JSON.parse(process.env.BEAMBOX??'[120,60,1000,700]'),pitbox:JSON.parse(process.env.PITBOX??'[420,200,660,760]'),every:EVERY,out})],{stdio:'inherit'});
if(!process.env.KEEP)await rm(tmp,{recursive:true});
await browser.close();server.close();
