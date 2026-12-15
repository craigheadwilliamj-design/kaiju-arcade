// Browser capture of Combat Drills' chunked buildings (docs/CHUNKED_BUILDINGS.md): run `npm run build`, then `node tools/chunk_shot.mjs docs/screenshots/chunk-2`.
// Kaiban climbs the tall tower next to the start and heavy-punches it at mid-height (through kaijuTest.hitCells, the same spread his heavy
// lands), then a smaller bite lower down; saves <out>-before.png and <out>-notch.png.
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {extname,join,normalize} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire('/home/user/kaiju-arcade/package.json')('playwright');
const out=process.argv[2]??'chunk';
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const server=createServer(async(req,res)=>{try{const p=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^(\.\.[/\\])+/,'');const f=/[/\\]$/.test(p)?p+'index.html':p;
 const b=await readFile(join('/home/user/kaiju-arcade/dist',f));res.writeHead(200,{'content-type':types[extname(f)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:2});
const errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.addInitScript(()=>{window.__kaijuTest=true;});
await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForLoadState('networkidle');
await page.click('#drills');await page.selectOption('#drill-map','combat');await page.click('#start');await page.waitForTimeout(400);
await page.evaluate(()=>{const T=window.kaijuTest;T.setKaiju('Kaiban');T.shield?.(999);});
const b=await page.evaluate(()=>{const s=window.kaijuDebug,g=s.chunk.buildings.find(x=>x.i===1),b=s.buildings[1];return {x:b.x,base:b.y+b.h,h:b.h,rows:g.rows,cols:g.cols};});
const ch=b.h/b.rows,cw=(await page.evaluate(()=>window.kaijuDebug.buildings[1].w))/b.cols;
await page.evaluate(x=>window.kaijuTest.teleport(x),b.x-170);await page.waitForTimeout(4000);
await page.screenshot({path:`${out}-before.png`});
await page.evaluate(([b,ch,cw])=>{const T=window.kaijuTest;T.hitCells(1,80,'heavy',b.x+6,b.base-5.5*ch,1);T.hitCells(1,60,'melee',b.x+6,b.base-6.5*ch,1);T.hitCells(1,40,'melee',b.x+6,b.base-2.5*ch,1);},[b,ch,cw]);
await page.waitForTimeout(900);
await page.screenshot({path:`${out}-notch.png`});
console.log(JSON.stringify(await page.evaluate(()=>window.kaijuDebug.chunk.buildings.find(x=>x.i===1))),errs.slice(0,3));
await browser.close();server.close();
