// Screenshots of chunked landmarks (docs/CHUNKED_BUILDINGS.md card 8): each landmark on a chunked copy of its own level (kaijuTest.chunkAll),
// cut, and filmed coming apart. Build first (`npm run build`, or set DIST to another build), then
//   node tools/chunk_landmarks.mjs docs/screenshots/chunk-8 [name,name,...]
// The frame loop is driven by hand (requestAnimationFrame is captured), so every run is the same. Each case writes <out>-<name>.png: the
// landmark untouched, then every 6th frame from the cut, then where it ended up. Cuts are made through kaijuTest.hitCells: 'cut' is a level
// beam line through one row (the Fission Beam's own cutLine, full depth, shoved along the beam), 'drop' breaks a whole row with shots (no
// shove: what's above drops onto the stump), 'leg' breaks the cells of the given columns over the given rows.
import {createServer} from 'node:http';import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';import {extname,join,normalize} from 'node:path';
import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';
const {chromium}=createRequire('/home/user/kaiju-arcade/package.json')('playwright');
const out=process.argv[2]??'chunk-8',only=process.argv[3]?.split(','),DIST=process.env.DIST??'/home/user/kaiju-arcade/dist';
const CAMPAIGN=['sfo','nyc','mex','par','syd','hkg','tyo'];
// name, city, block, label, what to do (frac: height of the cut as a share of the landmark's height; dir: the beam's direction).
const CASES=[
 {name:'chrysler',city:'nyc',bi:4,label:'CHRYSLER',cut:{kind:'cut',frac:.55,dir:1}},
 {name:'latino',city:'mex',bi:3,label:'TORRE LATINOAMERICANA',cut:{kind:'cut',frac:.62,dir:-1}},
 {name:'arc',city:'par',bi:4,label:'ARC DE TRIOMPHE',cut:{kind:'leg',cols:[0],rows:[0,1,2,3,4,5]}},
 {name:'sensoji',city:'tyo',bi:6,label:'SENSŌ-JI',cut:{kind:'drop',frac:.3}},
 {name:'customs',city:'syd',bi:0,label:'CUSTOMS HOUSE',cut:{kind:'cut',frac:.45,dir:-1}},
 {name:'bankofchina',city:'hkg',bi:8,label:'BANK OF CHINA',cut:{kind:'cut',frac:.5,dir:1}},
].filter(c=>!only||only.includes(c.name));
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const server=createServer(async(req,res)=>{try{const p=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^(\.\.[/\\])+/,'');const f=/[/\\]$/.test(p)?p+'index.html':p;
 const b=await readFile(join(DIST,f));res.writeHead(200,{'content-type':types[extname(f)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(),tmp=`${out}-frames`;await mkdir(tmp,{recursive:true});
const step=(page,n)=>page.evaluate(n=>window.__step(n),n);
const log={},sheets=[];
for(const K of CASES){const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1});const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.addInitScript(([city])=>{window.__kaijuTest=true;window.__kaijuChunkAll=true;let cb=null,now=0;window.requestAnimationFrame=f=>{cb=f;return 1;};
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const f=cb;cb=null;if(f)f(now);}};
  let s=12345;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000;};
  const K=['Mogurodon','Tlézcatl','Belial','Kaiban','Myrmex','Sargathoth','Atomotitan'];
  localStorage.setItem('kaiju-arcade:permanent:v3',JSON.stringify({version:3,unlocked:K,conquered:[],gallery:[],secrets:[],scores:[]}));
  localStorage.setItem('kaiju-arcade:campaign:v3',JSON.stringify({version:3,id:'shots',initials:'TST',kaiju:'Kaiban',city,banked:0}));},[CAMPAIGN.indexOf(K.city)]);
 await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForLoadState('networkidle');await step(page,2);
 await page.click('#continue');await page.click('#begin-city');await step(page,4);
 const L=await page.evaluate(([id,bi,label])=>{const T=window.kaijuTest;T.chunkAll(true);T.gotoCity(id,bi);const l=T.landmarks().find(x=>x.label===label);if(!l)return null;
  T.teleport(l.x-200);T.shield(999);window.__step(90);T.teleport(l.x-200);window.__step(30);return T.landmarks().find(x=>x.i===l.i);},[K.city,K.bi,K.label]);
 if(!L){console.log(K.name,'not found');await page.close();continue;}
 // The game canvas on the page (teleport puts the camera 0.34 of the view left of the kaiju: the landmark stands in its middle).
 const box=[61,233,1219,734];
 const shot=async n=>{const p=`${tmp}/${K.name}-${n}.png`;await page.screenshot({path:p});return p;};
 const frames=[await shot('before')];
 await page.evaluate(([L,c])=>{const T=window.kaijuTest,cw=L.w/L.cols,ch=L.h/L.rows;
  if(c.kind==='cut'){const y=L.base-c.frac*L.h,line={ox:c.dir>0?L.x-40:L.x+L.w+40,oy:y,dx:c.dir,dy:0,d0:0,r:6,depth:99,shove:260};T.hitCells(L.i,1e6,'beam',L.x+L.w/2,y,c.dir,false,{radius:6,line});}
  else if(c.kind==='drop'){const r=Math.floor(c.frac*L.rows);for(let k=0;k<L.cols;k++)if(L.mask[r*L.cols+k]==='#')T.hitCells(L.i,1e6,'shot',L.x+(k+.5)*cw,L.base-(r+.5)*ch,1);}
  else for(const r of c.rows)for(const k of c.cols)if(L.mask[r*L.cols+k]==='#')T.hitCells(L.i,1e6,'shot',L.x+(k+.5)*cw,L.base-(r+.5)*ch,-1);},[L,K.cut]);
 for(let f=0;f<120;f+=6){await step(page,6);frames.push(await shot('f'+String(f+6).padStart(3,'0')));}
 for(let k=0;k<200;k++){await step(page,6);if(!(await page.evaluate(()=>window.kaijuDebug.chunk.chunks.length)))break;}await step(page,60);
 frames.push(await shot('after'));
 log[K.name]={label:K.label,grid:`${L.rows}x${L.cols}`,cells:L.cells,before:L.mask,after:(await page.evaluate(i=>window.kaijuTest.landmarks().find(x=>x.i===i),L.i))?.mask,tips:await page.evaluate(()=>window.kaijuDebug.chunk.tips),errs};
 sheets.push({name:K.name,label:K.label,frames,box});await page.close();}
const py=`import sys,json
from PIL import Image,ImageDraw
spec=json.loads(sys.argv[1])
for s in spec['sheets']:
  box=tuple(s['box']);ims=[Image.open(f).convert('RGB').crop(box) for f in s['frames']]
  # before, f6..f60 (every 6th frame, as a strip of the first ten after the cut, every other one), after
  pick=[ims[0]]+ims[1:-1][::2]+[ims[-1]];names=['before']+['f%d'%(6+12*i) for i in range(len(ims[1:-1][::2]))]+['after']
  tw,th=pick[0].size;sc=.5;tw2,th2=int(tw*sc),int(th*sc);per=(len(pick)+1)//2
  sheet=Image.new('RGB',(tw2*per,2*(th2+18)),'black');d=ImageDraw.Draw(sheet)
  for i,im in enumerate(pick):
    x,y=(i%per)*tw2,(i//per)*(th2+18);sheet.paste(im.resize((tw2,th2)),(x,y+18));d.text((x+4,y+3),s['label']+' · '+names[i],fill='white')
  sheet.save(spec['out']+'-'+s['name']+'.png')
  ims[0].save(spec['out']+'-'+s['name']+'-before.png');ims[-1].save(spec['out']+'-'+s['name']+'-after.png')
`;
await writeFile(`${tmp}/sheet.py`,py);
console.log(JSON.stringify(log,null,1));
execFileSync('python3',[`${tmp}/sheet.py`,JSON.stringify({sheets,out})],{stdio:'inherit'});
if(!process.env.KEEP)await rm(tmp,{recursive:true});
await browser.close();server.close();
