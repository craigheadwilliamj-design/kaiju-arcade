import {test} from 'node:test';import assert from 'node:assert/strict';
import {createRival,hitRival,tickRival,beginSarg,sargTelegraph,tearHoldfast,anchorSarg} from '../src/rival.ts';import type {Rival,RivalEnv} from '../src/rival.ts';
import {CONFIG as C,CAMPAIGN as P,SARGATHOTH_BOSS as SB} from '../src/config.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {CAMPAIGN,KAIJU,PERMANENT_KEY,emptyPermanent} from '../src/campaign.ts';
import {bootCampaign,bootGame} from './helpers/game-harness.ts';
// Sargathoth as a boss (SYD rework card 5): the tide. Slow and heavy, he lays snares, lines the kaiju in at range, slams it up close (Undertow), anchors
// (the holdfast: resistant, healing in water, torn by enough damage in one anchoring) and once per fight charges the Verdant Eruption. Tangled on the kaiju
// slows it. Pure checks first, then the real loop at the Opera House, in Free Play and in Hong Kong's arena.
const W=5000,pw=48,ph=69,player=(cx:number,lift=0)=>({x:cx-pw/2,y:C.ground-ph-lift,w:pw,h:ph});
type Hit={damage:number,strength:number,direction:number};
const sarg=(cx=2500,face=-1)=>{const r=createRival(W,0,'Sargathoth');r.x=cx-r.w/2;r.y=C.ground-r.h;r.face=face;r.cooldown=0;r.anchorT=0;return r;};
const run=(r:Rival,seconds:number,p:{x:number,y:number,w:number,h:number}|((r:Rival)=>{x:number,y:number,w:number,h:number}),env:RivalEnv={},dt=1/60)=>{const hits:Hit[]=[];for(let t=0;t<seconds-1e-9;t+=dt)hits.push(...tickRival(r,dt,typeof p==='function'?p(r):p,W,[],env));return hits;};
const pick=(r:Rival,p:{x:number,y:number,w:number,h:number},env:RivalEnv={})=>{r.cooldown=0;r.windup=0;r.stagger=0;tickRival(r,.001,p,W,[],env);return r.windup>0?r.attack:null;};
const KIT=['line','undertow','verdant'];

test('only a Sargathoth boss gets his moves; Kaiban, Tlézcatl, Belial, Myrmex and the shared moveset keep theirs',()=>{
 const s=createRival(W,0,'Sargathoth');assert.ok(s.sarg&&!s.myrmex&&!s.belial&&!s.kaiban&&!s.tlez);assert.equal(s.sline,null);assert.equal(s.anchor,0);assert.equal(s.ktangle!.stacks,0);
 assert.ok(Math.abs(s.maxHP-P.bossHP*SB.hpScale)<1e-6,'hpScale x the shared boss');
 for(const name of ['Kaiban','Tlézcatl','Belial','Myrmex','Atomotitan','']){const o=createRival(W,0,name);assert.ok(!o.sarg&&o.ktangle===undefined&&o.sline===undefined,`${name||'default'} has no kelp kit`);
  o.x=2500;o.cooldown=0;const seen=new Set<string>();for(let n=0;n<40;n++){tickRival(o,.05,player(2900),W,[]);seen.add(o.attack);o.windup=0;o.cooldown=0;o.stagger=0;o.charge=null;o.flame=null;o.dive=null;o.spew=null;o.leap=null;o.flight=null;}
  assert.ok(![...seen].some(a=>KIT.includes(a)),`${name||'default'} never uses them (${[...seen]})`);}
});

test('move selection by range: Undertow up close, the Kelp Line at range (on the ground or at a kaiju in the air), nothing out of reach; each telegraph its own length',()=>{
 const r=sarg();assert.equal(pick(r,player(2500-SB.undertowRange+20)),'undertow');assert.equal(r.windup,SB.undertowTelegraph);
 assert.equal(pick(r,player(2500-(SB.lineMin+SB.lineRange)/2)),'line');assert.equal(r.windup,SB.lineTelegraph);
 assert.equal(pick(r,player(2500-(SB.lineMin+SB.lineRange)/2,SB.lineAirReach*.6)),'line','a gliding kaiju gets the line too');
 assert.equal(pick(r,player(2500-SB.lineRange-200)),null,'out of reach: he walks, slowly');
 assert.equal(pick(r,player(2500-(SB.lineMin+SB.lineRange)/2,SB.lineAirReach+r.h+200)),null,'too high');
 assert.equal(sargTelegraph('verdant'),SB.eruptCharge);assert.equal(sargTelegraph('undertow',true),SB.undertowFull);
});

test('he barely chases: a slow walk toward a far kaiju, none while anchored',()=>{
 const r=sarg();r.cooldown=99;const x0=r.x;run(r,2,player(500));assert.ok(Math.abs(x0-r.x-SB.walk*2)<2,`walk ${x0-r.x}`);
 anchorSarg(r);const x1=r.x;run(r,1,player(500));assert.equal(r.x,x1,'anchored: rooted');
});

test('the Kelp Line: the strand coils first, then shoots; it catches a kaiju on the ground, tangles it and reels it in',()=>{
 const r=sarg(),p=player(2500-500);r.anchorT=-99;beginSarg(r,'line');let hits=run(r,SB.lineTelegraph*.9,p);assert.equal(r.sline,null,'still coiling');assert.equal(hits.length,0);
 hits=run(r,.8,p);const h=hits.find(x=>x.damage===SB.lineDamage);assert.ok(h,'it hit');assert.equal(h!.direction,1,'reeled toward him (east)');assert.equal(h!.strength,SB.lineReel);assert.equal(r.ktangle!.stacks,SB.lineTangle);
});

test('the Kelp Line reaches up at a gliding kaiju; a jump as it comes dodges it',()=>{
 const r=sarg();r.anchorT=-99;const glide=player(2500-450,180);beginSarg(r,'line');const hits=run(r,SB.lineTelegraph+.8,glide);assert.ok(hits.some(x=>x.damage===SB.lineDamage),'the gliding kaiju is caught');
 const q=sarg();q.anchorT=-99;beginSarg(q,'line');run(q,SB.lineTelegraph+.01,player(2050));// released at the kaiju on the street; it jumps
 const dodge=run(q,.8,player(2050,ph*2));assert.ok(!dodge.some(x=>x.damage===SB.lineDamage),'jumped clear');assert.ok(q.sline===null||q.sline.back,'the strand missed and comes back');
});

test('Undertow: the arm swells first, then a slam in front of him; every fullEvery-th is a full charge that hits harder and throws snares',()=>{
 const r=sarg();r.anchorT=-99;const p=player(2500-100);let full=0;
 for(let n=1;n<=SB.fullEvery;n++){r.cooldown=0;r.stagger=0;beginSarg(r,'undertow');const t=r.windup;assert.equal(t,n===SB.fullEvery?SB.undertowFull:SB.undertowTelegraph);
  assert.equal(run(r,t*.9,p).length,0,'the tell comes first');r.snareReq=[];const hits=run(r,t*.2,p);const h=hits.find(x=>x.strength===SB.undertowKnock);assert.ok(h,`slam ${n}`);assert.equal(h!.direction,-1,'shoved away');
  if(n===SB.fullEvery){full++;assert.equal(h!.damage,SB.undertowDamage*SB.fullDamage);assert.ok(r.snareReq!.length>=SB.fullSnares,'snares thrown out');}else assert.equal(h!.damage,SB.undertowDamage);}
 assert.equal(full,1);
 const q=sarg();q.anchorT=-99;beginSarg(q,'undertow');assert.equal(run(q,SB.undertowTelegraph+.1,player(2500+300)).length,0,'behind him or out of reach: nothing');
});

test('snares: every snareEvery s he asks for one by his feet and one in front of the kaiju',()=>{
 const r=sarg();r.cooldown=99;r.anchorT=-99;r.snareReq=[];run(r,SB.snareEvery+.05,player(1500));assert.equal(r.snareReq!.length,2);
 const [a,b]=r.snareReq!;assert.ok(a<r.x+r.w/2&&a>r.x+r.w/2-SB.snareNear-5,'by his feet, toward the kaiju');assert.ok(Math.abs(b-(1500+SB.snareAhead))<2,'in front of the kaiju, his side');
});

test('Holdfast: anchors on its timer; resists damage; heals only in water; holdfastBreak in one anchoring tears it and staggers him',()=>{
 const r=sarg();r.cooldown=99;run(r,SB.holdfastEvery+.05,player(500));assert.ok(r.anchor!>0,'anchored on the timer');
 const hp=r.hp;run(r,1,player(500));assert.equal(r.hp,hp,'no healing on dry land');
 const d=hitRival(r,20,'player',300,1);assert.ok(Math.abs(d-20*(1-SB.holdfastResistance))<1e-9,'resists');assert.equal(r.stagger,0,'no stagger');assert.equal(r.kb,0,'no knockback');
 run(r,SB.holdfastSeconds,player(500));assert.equal(r.anchor,0,'the anchoring ends');assert.equal(r.torn,0);
 const w=sarg();w.cooldown=99;w.hp=w.maxHP/2;run(w,.1,player(500),{wet:true});assert.ok(w.anchor!>0,'in water: at once');const h0=w.hp;run(w,SB.holdfastSeconds*2,player(500),{wet:true});
 assert.ok(Math.abs(w.hp-h0-SB.holdfastRegen*SB.holdfastSeconds*2)<SB.holdfastRegen*.2,'heals in water, holding as long as he is in it');assert.ok(w.anchor!>0);
 const per=SB.holdfastBreak/(1-SB.holdfastResistance)/3+1;for(let k=0;k<3;k++)hitRival(w,per,'player',0,1);assert.equal(w.torn,1,'torn');assert.equal(w.anchor,0);assert.ok(w.stagger>=SB.holdfastStagger-1e-9);
 run(w,SB.holdfastStagger+.5,player(500),{wet:true});assert.equal(w.anchor,0,'no re-anchoring for holdfastCooldown');run(w,SB.holdfastCooldown,player(500),{wet:true});assert.ok(w.anchor!>0,'then again');
});

test('the tear needs the damage in ONE anchoring: spread over two it does not tear',()=>{
 const r=sarg();r.cooldown=99;const half=SB.holdfastBreak/(1-SB.holdfastResistance)*.6;
 anchorSarg(r);hitRival(r,half,'player',0,1);run(r,SB.holdfastSeconds+.1,player(500));assert.equal(r.anchor,0);
 anchorSarg(r);hitRival(r,half,'player',0,1);assert.equal(r.torn,0,'not torn');assert.ok(r.anchor!>0);
 hitRival(r,half,'player',0,1);assert.equal(r.torn,1,'the same anchoring: torn');
});

test('Verdant Eruption: once, below eruptBelow; the long charge, then the forest tangles and drags the kaiju in and flings snares; a Heavy in the charge breaks it',()=>{
 const r=sarg();r.anchorT=-99;r.hp=r.maxHP*(SB.eruptBelow-.05);assert.equal(pick(r,player(2500-300)),'verdant');assert.equal(r.windup,SB.eruptCharge);
 assert.equal(run(r,SB.eruptCharge*.95,player(2500-300)).length,0,'the charge first');r.snareReq=[];const hits=run(r,SB.eruptCharge*.1,player(2500-300));
 const h=hits.find(x=>x.damage===SB.eruptDamage);assert.ok(h);assert.equal(h!.direction,1,'dragged to his feet');assert.equal(r.ktangle!.stacks,SB.eruptTangle);assert.equal(r.snareReq!.length,SB.eruptSnares);
 run(r,SB.eruptRecover+1,player(2500-300));assert.notEqual(pick(r,player(2500-300)),'verdant','once only');
 const b=sarg();b.anchorT=-99;b.hp=b.maxHP*.3;pick(b,player(2500-300));assert.equal(b.attack,'verdant');run(b,.5,player(2500-300));hitRival(b,5,'player',SB.eruptBreak,1);
 assert.equal(b.windup,0,'broken');assert.ok(b.stagger>=SB.eruptStagger-1e-9);assert.ok(b.verdant,'spent');assert.equal(run(b,SB.eruptStagger,player(2500-300)).filter(x=>x.damage===SB.eruptDamage).length,0);
});

test('Tangled on the kaiju stacks to tangleMax and wears off a stack at a time',()=>{
 const r=sarg();r.cooldown=99;r.anchorT=-99;for(let k=0;k<5;k++)r.ktangle!.stacks=Math.min(SB.tangleMax,r.ktangle!.stacks+1);r.ktangle!.t=SB.tangleSeconds;assert.equal(r.ktangle!.stacks,SB.tangleMax);
 run(r,SB.tangleSeconds+.05,player(500));assert.equal(r.ktangle!.stacks,SB.tangleMax-1);run(r,SB.tangleStep*(SB.tangleMax-1)+.1,player(500));assert.equal(r.ktangle!.stacks,0);
});

test('a retreat or a KO clears every move, the line, the holdfast, his snare requests and the tangle',()=>{
 for(const retreat of [false,true]){const r=sarg();r.anchorT=-99;beginSarg(r,'line');run(r,SB.lineTelegraph+.05,player(2000));assert.ok(r.sline);anchorSarg(r);r.ktangle!.stacks=2;r.snareReq=[100];
  r.retreats=retreat;hitRival(r,1e9);assert.equal(r.sline,null);assert.equal(r.anchor,0);assert.deepEqual(r.snareReq,[]);assert.equal(r.ktangle!.stacks,0);assert.equal(r.windup,0);
  assert.equal(run(r,3,player(2400)).length,0,'no more attacks');}
});

test('tearHoldfast (the debug hook and card 7\'s event) counts the tear',()=>{const r=sarg();anchorSarg(r);tearHoldfast(r);assert.equal(r.torn,1);assert.equal(r.tornCool,SB.holdfastCooldown);});

// ---- The real loop.
const OPERA=LEVELS[cityIndexOf('syd')].findIndex(b=>b.name==='Sydney Opera House');
async function free(kaiju:string,city:string,block:number){const p=emptyPermanent();p.conquered=[...CAMPAIGN];p.unlocked=[...KAIJU];const h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 h.click('#freeplay');h.node('#free-kaiju').value=kaiju;h.node('#free-city').value=String(cityIndexOf(city));h.node('#free-boss').value='Sargathoth';h.node('#free-block').value=String(block);h.click('#free-start');h.step(20);h.test().shield(1e9);return h;}

test('real loop: the Opera House\'s Sargathoth fights with the kit: snares laid, the line, Undertow, tangle on the HUD state',async()=>{
 const h=await bootCampaign(.75,{city:'syd'});try{const t=h.test();t.goto(OPERA);h.step(30);t.shield(1e9);const s=()=>h.state().rivalState;t.teleport(LEVELS[cityIndexOf('syd')][OPERA].finale!.wake+80);h.step(150);// card 7: up out of the harbour first
  assert.ok(s().sarg,'his kit');assert.equal(h.state().bossName,'Sargathoth');
  const rx=s().x;t.teleport(rx-500);h.step(5);assert.ok(t.rivalMove('line'));let caught=false;for(let k=0;k<120&&!caught;k++){h.step();caught=s().ktangle>0;}assert.ok(caught,'the line caught Myrmex and tangled him');
  h.step(60*SB.snareEvery*2);assert.ok(s().hostileSnares>0,'snares on the ground');
  t.teleport(s().x-h.state().width-30);t.shield(0);h.step(3);assert.ok(t.rivalMove('undertow'));const hp0=h.state().damageTaken;h.step(Math.ceil(60*(SB.undertowTelegraph+.3)));
  assert.ok(h.state().damageTaken>hp0,'the slam hit');
 }finally{h.release();h.cleanup();}
});

test('real loop: the holdfast in water heals him, the tear staggers him; a KO clears his snares',async()=>{
 const h=await bootCampaign(.75,{city:'syd'});try{const t=h.test();t.goto(OPERA);h.step(30);t.shield(1e9);const s=()=>h.state().rivalState;t.teleport(LEVELS[cityIndexOf('syd')][OPERA].finale!.wake+80);h.step(150);// card 7: up out of the harbour first
  t.setRivalHP(.5);t.sargWet(true);h.step(10);assert.ok(s().anchor>0,'anchored in water');const hp=s().hp;h.step(60);assert.ok(s().hp>hp,'healing');
  t.tearHoldfast();h.step(2);assert.equal(s().torn,1);assert.equal(s().anchor,0);
  h.step(60*SB.snareEvery*2);t.setKaijuTangle(2);h.step(2);assert.equal(s().ktangle,2);
  // The Opera House's finale (card 7) holds his health at the floor until two tears have broken it: tear, hit, twice, then the KO.
  for(let k=0;k<3;k++){t.tearHoldfast();t.hurtRival(1e9);h.step(5);}h.step(30);assert.equal(h.state().rivalState?.hostileSnares??0,0);
 }finally{h.release();h.cleanup();}
});

test('the kit runs wherever Sargathoth is the rival: Free Play in Sydney and Hong Kong\'s arena',async()=>{
 for(const city of ['syd','hkg']){const blk=LEVELS[cityIndexOf(city)].findIndex(b=>b.kind==='boss');const h=await free('Mogurodon',city,blk);
  try{assert.equal(h.state().bossName,'Sargathoth',city);assert.ok(h.state().rivalState.sarg,`${city}: the kit`);h.step(60*6);assert.ok(Number.isFinite(h.state().rivalState.x));}finally{h.release();h.cleanup();}}
});
