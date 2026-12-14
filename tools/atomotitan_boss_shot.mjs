// Browser capture of the Atomotitan boss in Central: run `npm run build`, then WAKE=4420 node tools/atomotitan_boss_shot.mjs out-prefix [moves...] (TIMES=ms,ms per move).
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {extname,join,normalize} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire('/home/user/kaiju-arcade/package.json')('playwright');
const out=process.argv[2],moves=process.argv.slice(3);
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const server=createServer(async(req,res)=>{try{const p=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^(\.\.[/\\])+/,'');const f=/[/\\]$/.test(p)?p+'index.html':p;
 const b=await readFile(join('/home/user/kaiju-arcade/dist',f));res.writeHead(200,{'content-type':types[extname(f)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1280,height:800}});
const errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.addInitScript(()=>{window.__kaijuTest=true;const K=['Mogurodon','Tlézcatl','Belial','Kaiban','Myrmex','Sargathoth','Atomotitan'];
 localStorage.setItem('kaiju-arcade:permanent:v3',JSON.stringify({version:3,unlocked:K,conquered:[],gallery:[],secrets:[],scores:[]}));
 localStorage.setItem('kaiju-arcade:campaign:v3',JSON.stringify({version:3,id:'shot',initials:'TST',kaiju:'Sargathoth',city:0,banked:0}));});
await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForLoadState('networkidle');
await page.click('#continue');await page.click('#begin-city');await page.waitForTimeout(300);
const info=await page.evaluate(()=>{const T=window.kaijuTest;return T.gotoCity('hkg',8);});
console.log('goto',info);
await page.waitForTimeout(500);
await page.evaluate(()=>{const T=window.kaijuTest;T.clearUnits();T.shield(999);});
const wake=await page.evaluate(()=>window.__wake);
await page.evaluate(w=>window.kaijuTest.teleport(w),Number(process.env.WAKE));await page.waitForTimeout(3500);
await page.evaluate(()=>{const r=window.kaijuDebug.rivalState;window.kaijuTest.teleport(Math.max(0,r.x-500));window.kaijuTest.shield(999);});await page.waitForTimeout(400);
await page.screenshot({path:`${out}-idle.png`});
for(const m of moves){await page.evaluate(m=>{window.kaijuTest.shield(999);window.kaijuTest.rivalMove(m);},m);
 for(const ms of (process.env.TIMES||'300,700').split(',').map(Number)){await page.waitForTimeout(ms);await page.screenshot({path:`${out}-${m}-${ms}.png`});}
 await page.waitForTimeout(2500);}
console.log(JSON.stringify(await page.evaluate(()=>({r:window.kaijuDebug.rivalState&&{x:window.kaijuDebug.rivalState.x},boss:window.kaijuDebug.bossName}))),errs.slice(0,3));
await browser.close();server.close();
