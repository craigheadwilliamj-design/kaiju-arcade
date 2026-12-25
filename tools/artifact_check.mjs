// Run after `node build-artifact.mjs`: puts tools/artifact-head.html (doctype, viewport, title, search description) on the page, then opens it as
// the artifact would be served and goes title -> intro -> Free Play in each painted city. Prints 404s, page errors and whether each part is painted.
//   node tools/artifact_check.mjs ["San Francisco,Mexico City"]
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import {join} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright'),D=join(import.meta.dirname,'..','dist-artifact'),types={html:'text/html',png:'image/png',webp:'image/webp',woff2:'font/woff2'};
const page0=fs.readFileSync(join(D,'index.html'),'utf8');fs.writeFileSync(join(D,'index.html'),fs.readFileSync(join(import.meta.dirname,'artifact-head.html'),'utf8')+page0.slice(page0.indexOf('<style>')));
let bad=0;const fail=(...a)=>{bad++;console.log(...a);};
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=join(D,u==='/'?'index.html':u);if(!fs.existsSync(f)){if(u!=='/favicon.ico')fail('404',u);r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':types[f.split('.').pop()]??'text/plain'});r.end(fs.readFileSync(f));});
await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await chromium.launch();
await Promise.all((process.argv[2]??'San Francisco,Mexico City').split(',').map(async city=>{
 const p=await b.newPage({viewport:{width:1000,height:720}});p.on('pageerror',e=>fail('PAGE ERROR',city,e.message));await p.addInitScript(()=>localStorage.setItem('kaiju-arcade:dev:v1','{"unlockAll":true}'));
 const look=async n=>{const c=await p.evaluate(()=>document.body.className);if(!c.includes('painted'))fail(city,n,'NOT PAINTED');else console.log(city,n,'painted');};
 const press=re=>p.evaluate(r=>[...document.querySelectorAll('#overlay button')].find(b=>new RegExp(r).test(b.textContent)).click(),re);
 await p.goto('http://127.0.0.1:'+s.address().port+'/');await p.waitForTimeout(2500);await look('title');await p.click('#new');await p.waitForTimeout(12400);await look('intro');
 await press('MAIN MENU');await press('FREE PLAY');await p.selectOption('#free-city',await p.evaluate(c=>[...document.querySelector('#free-city').options].find(o=>o.textContent.startsWith(c)).value,city));await p.click('#free-start');await p.waitForTimeout(5000);await look('level 1');
 if(!await p.evaluate(()=>document.querySelector('#boot-error').hidden))fail(city,'the boot error bar is showing');}));
await b.close();s.close();console.log(bad?'FAILED':'ok');process.exitCode=bad?1:0;
