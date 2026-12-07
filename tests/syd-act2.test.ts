// Sydney rework, card 4: Act 2 (docs/SYD_REWORK.md; THERMAL, TRAM, BATS in src/config.ts). Darling Harbour's thermals, George Street's light rail,
// Hyde Park's flying foxes. The in-game harness drives the real loop.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {THERMAL,TRAM,BATS} from '../src/config.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
import {emptyPermanent,PERMANENT_KEY,CAMPAIGN,KAIJU} from '../src/campaign.ts';
const SYD=cityIndexOf('syd'),L=LEVELS[SYD],[DARLING,GEORGE,HYDE]=[3,4,5];
const boot=async(block:number)=>{const h=await bootCampaign(.75,{city:'syd'});h.test().goto(block);h.step(30);h.test().shield(1e9);return h;};
const s2=(h:any)=>h.state().syd2;
async function free(kaiju:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(SYD);h.node('#free-boss').value='Mogurodon';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);h.test().shield(1e9);return h;}
// A thermal clear of the bay (on dry ground), its centre x.
const dryThermal=()=>{const t=L[DARLING].thermals!.find(([a,w])=>!L[DARLING].water!.some(([p,q])=>a+w>p&&a<q))!;return t[0]+t[1]/2;};

test('the layouts: Darling\'s bay, bridges and thermals; George Street\'s town hall and tram line; Hyde Park\'s figs, dusk and exits',()=>{
 const d=L[DARLING],g=L[GEORGE],y=L[HYDE];
 assert.equal(d.name,'Darling Harbour and Pyrmont');assert.ok(d.thermals!.length>=4);assert.equal(d.wind,1);assert.ok(d.water!.length>=1);
 assert.equal(g.kind,'stronghold');assert.equal(g.target!.art,'townhall');assert.equal(g.target!.label,'TOWN HALL');assert.ok(g.tram);assert.ok(g.tramLine![1]<g.target!.x,'the line stops short of the hall');
 assert.equal(y.bats!.length,3);assert.equal(y.wind,1);assert.equal(y.moodRamp![0][1],'dusk');assert.ok(y.crystal!==undefined&&y.start!==undefined);
 for(const l of [d,g,y]){assert.equal(l.startStage,2,`${l.name} starts at stage 2`);}
});

test('no other level picks up thermals, a tram line or bats',()=>{
 for(const [i,city] of LEVELS.entries())for(const [j,b] of city.entries())for(const k of ['thermals','tram','bats'] as const){
  const own=i===SYD&&((k==='thermals'&&j===DARLING)||(k==='tram'&&j===GEORGE)||(k==='bats'&&j===HYDE));assert.equal(b[k]!==undefined,own,`${CITIES[i].id} ${b.name}: ${k}`);}
});

test('a gliding Myrmex rides a thermal up to its top and hangs there; letting go of Space drops him out of it',async()=>{
 const h=await boot(DARLING);try{const t=h.test(),cx=dryThermal(),x=cx-h.state().width/2,g=h.state().ground(cx);
  t.dropFrom(x,60);h.down('Space');let top=1e9;for(let k=0;k<60*4;k++){h.step();const s=h.state();top=Math.min(top,s.y+s.height);}
  process.stderr.write(`# [thermal] ground ${g} top feet ${top} rises ${s2(h).thermalRises}\n`);
  assert.ok(s2(h).thermalRiding,'riding');assert.ok(s2(h).thermalRises>=1);assert.ok(g-top>THERMAL.top*.8,`rose near the top (${g-top} of ${THERMAL.top})`);assert.ok(top>g-THERMAL.top-40,'and no higher');
  h.up('Space');for(let k=0;k<60*4&&!h.state().grounded;k++)h.step();assert.ok(h.state().grounded,'let go: he comes down');assert.equal(s2(h).thermalRiding,false);
 }finally{h.release();h.cleanup();}
});

test('Myrmex falling through a thermal without gliding gets no lift',async()=>{
 const h=await boot(DARLING);try{const cx=dryThermal();h.test().dropFrom(cx-h.state().width/2,200);for(let k=0;k<60*3&&!h.state().grounded;k++)h.step();
  assert.ok(h.state().grounded);assert.equal(s2(h).thermalRises,0);
 }finally{h.release();h.cleanup();}
});

test('any other kaiju only gets a hop: a jump from inside a thermal goes higher than one outside',async()=>{
 const h=await free('Mogurodon',DARLING);try{const t=h.test(),cx=dryThermal(),w=h.state().width;
  const peak=(x:number)=>{t.teleport(x);h.step(20);const g=h.state().y;h.tap('Space');let m=g;for(let k=0;k<90;k++){h.step();m=Math.min(m,h.state().y);}for(let k=0;k<120&&!h.state().grounded;k++)h.step();return g-m;};
  const inside=peak(cx-w/2),outside=peak(cx-w/2-L[DARLING].thermals![0][1]*2-w);process.stderr.write(`# [hop] inside ${inside} outside ${outside}\n`);
  assert.ok(inside>outside+20,`higher in the thermal (${inside} vs ${outside})`);assert.equal(s2(h).thermalRises,0,'never rides one');
 }finally{h.release();h.cleanup();}
});

test('George Street: the trams run the line, stop and let soldiers out',async()=>{
 const h=await boot(GEORGE);try{assert.equal(s2(h).trams.length,TRAM.count);const x0=s2(h).trams.map((r:any)=>r.x);
  h.step(60*2);assert.ok(s2(h).trams.some((r:any,i:number)=>Math.abs(r.x-x0[i])>20),'they move');
  const [a,z]=L[GEORGE].tramLine!;for(let k=0;k<60*40;k++){h.step();for(const r of s2(h).trams)assert.ok(r.x>=a-1&&r.x<=z+1,'on the line');}
  assert.ok(s2(h).tramTroops>0,'soldiers got off');
 }finally{h.release();h.cleanup();}
});

test('a heavy hit derails a tram into a runaway that ploughs on and stops; a derailed tram lets nobody out',async()=>{
 const h=await boot(GEORGE);try{const t=h.test();t.teleport(L[GEORGE].tramLine![1]+300);h.step(5);t.hitTram(0,TRAM.heavy/2);h.step(2);assert.equal(s2(h).trams.length,TRAM.count,'a light hit: still on the rails');
  const x0=s2(h).trams[0].x,[a,z]=L[GEORGE].tramLine!,dir=x0<(a+z)/2?1:-1;t.hitTram(0,TRAM.heavy,dir);h.step(2);assert.equal(s2(h).tramsDerailed,1);assert.equal(s2(h).trams.length,TRAM.count-1);
  const run=s2(h).tramList.find((v:any)=>!v.rail);assert.ok(run.state!=='cable','off the rails');
  h.step(60*6);const after=s2(h).tramList.find((v:any)=>!v.rail);process.stderr.write(`# [tram] from ${x0} to ${after.x} ${after.state}\n`);
  assert.ok(Math.abs(after.x-x0)>100,'it ploughed on');assert.notEqual(after.state,'rolling','and stopped');
  const troops=s2(h).trams[0].troops;h.step(60*20);assert.equal(s2(h).trams.length,TRAM.count-1);assert.ok(s2(h).trams[0].troops>=troops,'the other tram still runs');
 }finally{h.release();h.cleanup();}
});

test('Hyde Park: a hit erupts a colony; its cloud drifts downwind and blinds a helicopter in it',async()=>{
 const h=await boot(HYDE);try{const t=h.test(),c=s2(h).colonies[1];assert.ok(s2(h).colonies.every((q:any)=>q.state==='roost'));
  t.erupt(1);h.step(2);assert.equal(s2(h).colonies[1].state,'out');assert.equal(s2(h).batClouds.length,1);const b0=s2(h).batClouds[0];
  t.spawnUnitOn('helicopter',b0.x+b0.w/2,b0.y+BATS.h/2);h.step(10);
  const heli=h.state().militaryUnits.find((u:any)=>u.type==='helicopter');assert.ok(heli&&heli.stun>0,'blinded');assert.ok(s2(h).batsBlinded>=1);
  h.step(60*2);assert.ok(s2(h).batClouds[0].x>b0.x+BATS.drift,'drifts with the wind');
  h.step(60*BATS.seconds);assert.equal(s2(h).batClouds.length,0,'it disperses');assert.equal(s2(h).colonies[1].state,'out','once only');
  assert.ok(c.x>0);
 }finally{h.release();h.cleanup();}
});

test('a punch into the figs erupts a colony',async()=>{
 const h=await boot(HYDE);try{const c=s2(h).colonies[0];h.test().teleport(c.x-h.state().width+10);h.step(3);
  for(let k=0;k<4&&s2(h).colonies[0].state==='roost';k++){h.tap('KeyJ');h.step(30);}assert.equal(s2(h).colonies[0].state,'out');assert.equal(s2(h).colonies[0].why,'hit');
 }finally{h.release();h.cleanup();}
});

test('at dusk the colonies fly out on their own, one after another, each once',async()=>{
 const h=await boot(HYDE);try{h.test().teleport(L[HYDE].start!);h.step(60*(BATS.dusk-2));assert.equal(s2(h).duskOut,0,'not yet');
  h.step(60*(4+BATS.stagger*2));assert.equal(s2(h).duskOut,3);assert.ok(s2(h).colonies.every((q:any)=>q.state==='out'&&q.why==='dusk'));
  h.step(60*5);assert.equal(s2(h).duskOut,3);
 }finally{h.release();h.cleanup();}
});

for(const [lv,name] of [[DARLING,'Darling Harbour'],[GEORGE,'George Street'],[HYDE,'Hyde Park']] as [number,string][])test(`a non-Myrmex run: Tlézcatl walks into ${name} and its mechanic works for him`,async()=>{
 const h=await free('Tlézcatl',lv);try{assert.equal(h.state().activeKaiju,'Tlézcatl');const x0=h.state().x;h.down('KeyD');h.step(240);h.up('KeyD');assert.ok(Math.abs(h.state().x-x0)>100,'walks on');
  if(lv===GEORGE){h.test().hitTram(1,1e9);h.step(2);assert.equal(s2(h).tramsDerailed,1);}
  if(lv===HYDE){h.test().erupt(2);h.step(2);assert.equal(s2(h).batClouds.length,1);}
 }finally{h.release();h.cleanup();}
});
