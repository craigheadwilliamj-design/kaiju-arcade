// Screenshots of how chunked buildings look (docs/CHUNKED_BUILDINGS.md card 6) on Combat Drills. Build first (`npm run build`, or set
// DIST to another build), then `node tools/chunk_look.mjs docs/screenshots/chunk-6`. The frame loop is driven by hand (requestAnimationFrame
// is captured) so every run is the same. Each shot is cropped round the tall tower next to the start (building 1):
//   <out>-intact.png   the untouched tower, twice (card 6 put it beside the old model's; card 9h deleted the old model, so both
//                      halves are chunked now and the printed pixel diff is 0 by construction).
//   <out>-notch.png    a notch punched in at mid-height, with cells around it cracked and broken (damage stages) and torn edges.
//   <out>-stump.png    a full-charge Fission Beam has taken the top off (card 5): the stump's cut top shows its slab edge and rebar.
//   <out>-lean.png     the west column of the bottom two floors knocked out: the tower holds over the rest and leans west.
//   <out>-drop.png     the fourth floor knocked out right across (DROPROWS, default [3]): the top dropped onto the three floors under it, lost
//                      a floor landing, and stands on that stump, with the crush line where it came to rest; the rubble heaped at its foot.
//                      (Two floors out at that height, [3,4], the top lands off its footprint and breaks up: card 3's landing, noted in the doc.)
//   <out>-fall-strip.png  the drop, every 6th frame: the falling section keeps its facade and shows its torn bottom edge.
import {createServer} from 'node:http';import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';import {extname,join,normalize} from 'node:path';
import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';
const {chromium}=createRequire('/home/user/kaiju-arcade/package.json')('playwright');
const out=process.argv[2]??'chunk-6',DIST=process.env.DIST??'/home/user/kaiju-arcade/dist',T=1;
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const server=createServer(async(req,res)=>{try{const p=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^(\.\.[/\\])+/,'');const f=/[/\\]$/.test(p)?p+'index.html':p;
 const b=await readFile(join(DIST,f));res.writeHead(200,{'content-type':types[extname(f)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(),tmp=`${out}-frames`;await mkdir(tmp,{recursive:true});
async function boot(map,kaiju='Kaiban'){const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.addInitScript(()=>{window.__kaijuTest=true;let cb=null,now=0;window.requestAnimationFrame=f=>{cb=f;return 1;};
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const f=cb;cb=null;if(f)f(now);}};
  // Same particle noise every run.
  let s=12345;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000;};});
 await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForLoadState('networkidle');
 await page.evaluate(()=>window.__step(2));await page.click('#drills');await page.selectOption('#drill-map',map);await page.click('#start');
 await page.evaluate(k=>{window.__step(10);const T=window.kaijuTest;T.setKaiju(k);if(k==='Atomotitan')T.grow(2);T.shield?.(999);},kaiju);
 const b=await page.evaluate(i=>{const s=window.kaijuDebug,b=s.buildings[i],g=s.chunk.buildings.find(x=>x.i===i);return {x:b.x,w:b.w,base:b.y+b.h,h:b.h,hp:b.hp,rows:g?.rows??11,cols:g?.cols??4};},T);
 if(kaiju==='Atomotitan'){await page.evaluate(()=>{window.kaijuTest.dropFrom(580,400);window.__step(240);});await page.waitForTimeout(300);await page.evaluate(()=>window.__step(2));}
 else await page.evaluate(x=>{window.kaijuTest.teleport(x);window.__step(240);},b.x-170);
 return {page,b,errs};}
const step=(page,n)=>page.evaluate(n=>window.__step(n),n);
const settle=async page=>{for(let k=0;k<60;k++){if(await page.evaluate(()=>window.kaijuDebug.chunk.chunks.length))break;await step(page,6);}
 for(let k=0;k<200;k++){await step(page,6);if(!(await page.evaluate(()=>window.kaijuDebug.chunk.chunks.length)))break;}await step(page,40);};
// Hit cell (r, c) of the tower with `frac` of a fresh cell's integrity (1e4: break it), one cell, no splash.
const hitAt=(page,b,cells)=>page.evaluate(([b,T,cells])=>{const t=window.kaijuTest,ch=b.h/b.rows,cw=b.w/b.cols,max=b.hp/(b.rows*b.cols);
 for(const [r,c,f] of cells)t.hitCells(T,f*max,'shot',b.x+(c+.5)*cw,b.base-(r+.5)*ch,1);},[b,T,cells]);
const mask=page=>page.evaluate(i=>window.kaijuDebug.chunk.buildings.find(x=>x.i===i)?.mask,T);
const BOX=JSON.parse(process.env.BOX??'[400,150,700,700]'),WIDE=JSON.parse(process.env.WIDE??'[240,100,900,700]');
const shots=[];const shoot=async(page,name,box=BOX)=>{const p=`${tmp}/${name}.png`;await page.screenshot({path:p});shots.push({name,p,box});};
const log={};
// 1. Intact: the same frame twice (card 6 compared it with the old model's).
{const a=await boot('combat'),k=await boot('combat');await shoot(a.page,'intact-chunk');await shoot(k.page,'intact-combat');log.intact={errs:[...a.errs,...k.errs]};await a.page.close();await k.page.close();}
// 2. Notch: a bite out at mid-height and the cells round it at every damage stage.
{const {page,b,errs}=await boot('combat');
 await hitAt(page,b,[[5,0,1e4],[5,1,1e4],[6,0,1e4],[4,0,.75],[6,1,.75],[5,2,.5],[7,0,.5],[4,1,.3],[3,0,.2]]);await step(page,30);
 await shoot(page,'notch');log.notch={mask:await mask(page),errs};await page.close();}
// 3. Stump: the Fission Beam takes the top off (as in card 5's strip).
{const {page,errs}=await boot('combat','Atomotitan');await page.keyboard.down('l');await step(page,86);await page.keyboard.up('l');await settle(page);await step(page,60);
 await shoot(page,'stump',WIDE);log.stump={mask:await mask(page),errs};await page.close();}
// 4. Lean: the west column of the bottom two floors out.
{const {page,b,errs}=await boot('combat');await hitAt(page,b,[[0,0,1e4],[1,0,1e4]]);await settle(page);
 await shoot(page,'lean');log.lean={mask:await mask(page),lean:await page.evaluate(i=>window.kaijuDebug.chunk.buildings.find(x=>x.i===i).lean,T),errs};await page.close();}
// 5. Drop: the bottom two floors out; film the fall, then the building standing on its crush line.
{const {page,b,errs}=await boot('combat');const cells=[];for(const r of JSON.parse(process.env.DROPROWS??"[3]"))for(let c=0;c<b.cols;c++)cells.push([r,c,1e4]);await hitAt(page,b,cells);
 const strip=[];for(let f=0;f<90;f+=6){const p=`${tmp}/fall-${String(f).padStart(3,'0')}.png`;await page.screenshot({path:p});strip.push(p);await step(page,6);}
 await settle(page);await shoot(page,'drop');log.drop={mask:await mask(page),errs};log.strip=strip;await page.close();}
const py=`import sys,json
from PIL import Image,ImageChops,ImageDraw
spec=json.loads(sys.argv[1]);out=spec['out'];S={s['name']:s for s in spec['shots']}
crop=lambda s:Image.open(s['p']).convert('RGB').crop(tuple(s['box']))
a,k=crop(S['intact-chunk']),crop(S['intact-combat'])
# The tower itself (building 1), in viewport px: compare that box only (civilians and traffic differ between the two maps' boots).
tb=tuple(spec['tower']);ta,tk=Image.open(S['intact-chunk']['p']).convert('RGB').crop(tb),Image.open(S['intact-combat']['p']).convert('RGB').crop(tb)
d=ImageChops.difference(ta,tk);px=sum(1 for v in d.getdata() if max(v)>0);print('intact tower pixel diff:',px,'of',ta.size[0]*ta.size[1])
pair=Image.new('RGB',(a.size[0]*2+8,a.size[1]),'black');pair.paste(a,(0,0));pair.paste(k,(a.size[0]+8,0));dr=ImageDraw.Draw(pair)
dr.text((6,4),'Combat Drills (chunked)',fill='white');dr.text((a.size[0]+14,4),'Combat Drills (again)',fill='white');pair.save(out+'-intact.png')
for n in ('notch','stump','lean','drop'):crop(S[n]).save(out+'-'+n+'.png')
ims=[Image.open(f).convert('RGB').crop(tuple(spec['box'])) for f in spec['strip']];tw,th=ims[0].size;per=8;rows=(len(ims)+per-1)//per
sheet=Image.new('RGB',(tw*min(per,len(ims)),th*rows),'black');d=ImageDraw.Draw(sheet)
for i,im in enumerate(ims):
  x,y=(i%per)*tw,(i//per)*th;sheet.paste(im,(x,y));d.text((x+6,y+4),'f%d'%(i*6),fill='white')
sheet.save(out+'-fall-strip.png')
`;
await writeFile(`${tmp}/look.py`,py);
console.log(JSON.stringify(log,null,1));
execFileSync('python3',[`${tmp}/look.py`,JSON.stringify({shots,strip:log.strip,box:BOX,out,tower:JSON.parse(process.env.TOWER??'[480,180,620,690]')})],{stdio:'inherit'});
if(!process.env.KEEP)await rm(tmp,{recursive:true});
await browser.close();server.close();
