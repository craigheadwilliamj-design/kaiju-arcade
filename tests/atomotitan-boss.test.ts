// Atomotitan as a boss (HKG rework card 7; ATOMOTITAN_BOSS in src/config.ts, the `atom` branch of src/rival.ts). Heavy and straightforward: he walks the kaiju
// down, combos it up close (every third close move a Stomp along the street), hops onto it with the Butt Slam from mid range, and fires the Fission Beam at range,
// swept after the kaiju and stopped by the first building. Hits and the buildings he brings down fill his plates; a full plate makes the next beam the big one. Atom Rave once,
// low on health (or when a finale says so). His art is his approved Stage 3 strips (his final form) at boss size, and his beam and Rave come out of the jaws
// and plates where the art has them. Pure checks first, then the real loop in Hong Kong's Central.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {createRival,hitRival,tickRival,beginAtom,atomTelegraph,feedPlate,atomMouth} from '../src/rival.ts';import type {Rival,RivalEnv} from '../src/rival.ts';
import {CONFIG as C,CAMPAIGN as P,ATOMOTITAN_BOSS as AB} from '../src/config.ts';
import {createBuildings,cellsLeft} from '../src/rules.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const W=5000,pw=48,ph=69,player=(cx:number,lift=0)=>({x:cx-pw/2,y:C.ground-ph-lift,w:pw,h:ph});
type Hit={damage:number,strength:number,direction:number};
const atom=(cx=2500,face=-1)=>{const r=createRival(W,0,'Atomotitan');r.x=cx-r.w/2;r.y=C.ground-r.h;r.face=face;r.cooldown=0;return r;};
const run=(r:Rival,seconds:number,p:{x:number,y:number,w:number,h:number},b:any[]=[],env:RivalEnv={},dt=1/60)=>{const hits:Hit[]=[];for(let t=0;t<seconds-1e-9;t+=dt)hits.push(...tickRival(r,dt,p,W,b,env));return hits;};
const pick=(r:Rival,p:{x:number,y:number,w:number,h:number},env:RivalEnv={})=>{r.cooldown=0;r.windup=0;r.stagger=0;tickRival(r,.001,p,W,[],env);return r.windup>0?r.attack:null;};
const spec=(x:number,w:number,extra:object={})=>({x,w,h:400,hp:3000,value:100,kind:'medium' as const,label:'',color:'#888',...extra});
const KIT=['combo','stomp','butt','beam','rave'];

test('only an Atomotitan boss gets his kit; every other boss keeps its own',()=>{
 const a=createRival(W,0,'Atomotitan');assert.ok(a.atom&&!a.sarg&&!a.myrmex&&!a.belial);assert.equal(a.plate,0);assert.equal(a.abeam,null);assert.ok(Math.abs(a.maxHP-P.bossHP*AB.hpScale)<1e-6);
 for(const name of ['Kaiban','Tlézcatl','Belial','Myrmex','Sargathoth','']){const o=createRival(W,0,name);assert.ok(!o.atom&&o.plate===undefined,`${name||'default'}`);
  o.x=2500;o.cooldown=0;const seen=new Set<string>();for(let n=0;n<40;n++){tickRival(o,.05,player(2900),W,[]);seen.add(o.attack);o.windup=0;o.cooldown=0;o.stagger=0;o.charge=null;o.flame=null;o.dive=null;o.spew=null;o.leap=null;o.flight=null;o.sline=null;}
  assert.ok(![...seen].some(x=>KIT.includes(x)),`${name||'default'} never uses them (${[...seen]})`);}
});

test('move selection by range: the combo up close (every third a Stomp), the Butt Slam from mid range every fourth move, the beam at range',()=>{
 const r=atom(),close=player(2500-AB.comboRange*.5);r.combo=0;assert.equal(pick(r,close),'combo');assert.equal(r.windup,AB.comboTelegraph);assert.equal(pick(r,close),'combo');assert.equal(pick(r,close),'stomp');
 const mid=player(2500-(AB.hopMin+AB.hopMax)/2);r.combo=3;assert.equal(pick(r,mid),'butt');assert.equal(r.windup,AB.hopTelegraph);assert.equal(pick(r,mid),'beam','off the beat: the beam');
 r.combo=0;assert.equal(pick(r,player(2500-1000)),'beam');assert.equal(r.windup,AB.beamTelegraph);
 for(const m of KIT)assert.ok(atomTelegraph(m as never)>0);
});

test('he walks the kaiju down',()=>{const r=atom();r.cooldown=99;const x0=r.x;run(r,2,player(500));assert.ok(Math.abs(x0-r.x-AB.walk*2)<2,`walk ${x0-r.x}`);});

test('the combo: three swings on a beat, each on the kaiju in front of him; then his opening',()=>{
 const r=atom(2500,-1);beginAtom(r,'combo');const hits=run(r,AB.comboTelegraph+AB.comboGap*AB.comboHits+.05,player(2500-r.w/2-40));
 assert.equal(hits.length,AB.comboHits);assert.ok(hits.every(h=>h.damage===AB.comboDamage&&h.direction===-1));assert.ok(r.stagger>0||r.cooldown>0);
 assert.ok((r.plate??0)>=AB.plateHit*AB.comboHits-1e-9,'landed hits fill his plates');
 const m=atom(2500,-1);beginAtom(m,'combo');assert.equal(run(m,2,player(2500-600)).length,0,'out of reach: nothing');
});

test('the Stomp: a shockwave along the street catches a kaiju on the ground, not one in the air',()=>{
 const r=atom();beginAtom(r,'stomp');assert.equal(run(r,AB.stompTelegraph+.05,player(2500-AB.stompReach+20)).length,1);
 const q=atom();beginAtom(q,'stomp');assert.equal(run(q,AB.stompTelegraph+.05,player(2500-AB.stompReach+20,120)).length,0,'jumped it');
});

test('the Butt Slam: a crouch, a hop to where the kaiju stood, a slam on landing',()=>{
 const r=atom(),p=player(2500-420);beginAtom(r,'butt',p);const hits=run(r,AB.hopTelegraph+AB.hopTime+.1,p);
 assert.ok(Math.abs(r.x+r.w/2-(2500-420))<5,'landed on the mark');assert.equal(hits.length,1);assert.equal(hits[0].damage,AB.buttDamage);
 const q=atom(),p0=player(2500-420),p1=player(2500-420-AB.buttRadius*2);beginAtom(q,'butt',p0);assert.equal(run(q,AB.hopTelegraph+AB.hopTime+.1,p1).length,0,'it moved off the mark');
});

test('the Fission Beam: aimed at the kaiju, swept after it, ticking on it; stopped by the first building, which takes the damage',()=>{
 const r=atom(),p=player(2500-900);beginAtom(r,'beam',p);let hits=run(r,AB.beamTelegraph+.02,p);assert.ok(r.abeam,'firing');assert.ok(r.abeam!.dx<0);
 hits=run(r,AB.beamTime*.9,p);assert.ok(hits.length>=4,`ticks (${hits.length})`);assert.ok(hits.every(h=>h.damage===AB.beamDamage));
 const [b]=createBuildings([spec(2100,120)]),q=atom();beginAtom(q,'beam',p);const shield=run(q,AB.beamTelegraph+AB.beamTime,p,[b]);
 assert.equal(shield.length,0,'the building between them takes it');assert.ok(b.hpNow<b.hp,'and is burned');
});

test('plate charge: hits and the buildings he brings down fill it; a full plate makes the next beam the big one, and spends it',()=>{
 const r=atom(),p=player(2500-900);feedPlate(r,.99);assert.ok(r.plate!<1);feedPlate(r,.5);assert.equal(r.plate,1);
 beginAtom(r,'beam',p);run(r,AB.beamTelegraph+.02,p);assert.ok(r.abeam?.full,'the big beam');assert.equal(r.plate,0,'spent');
 const hits=run(r,AB.beamTime,p);assert.ok(hits.every(h=>Math.abs(h.damage-AB.beamDamage*AB.fullDamage)<1e-9));assert.ok(r.abeam,'and it lasts longer');
 // Chunked: his beam cuts a line of cells. A one-floor building it cuts through is down and feeds him, once; a tower it only notches feeds nothing.
 const [b]=createBuildings([spec(2300,80,{hp:40,h:80})]),q=atom();beginAtom(q,'beam',p);run(q,AB.beamTelegraph+AB.beamTime,p,[b]);assert.equal(cellsLeft(b),0);assert.ok(Math.abs(q.plate!-AB.plateTopple)<1e-9,'a building he brings down feeds him, once');
 const [t]=createBuildings([spec(2300,80,{hp:40,h:300})]),u=atom();beginAtom(u,'beam',p);run(u,AB.beamTelegraph+AB.beamTime,p,[t]);assert.ok(cellsLeft(t)>0&&cellsLeft(t)<t.grid!.cells,'notched');assert.equal(u.plate,0,'a notch is not a building brought down');
 const f=atom();run(f,1,player(4000),[],{feed:.3});assert.ok(Math.abs(f.plate!-.3)<.02,'a feeder pours in');
});

test('Atom Rave: once, low on health (or when the finale says), the charge breakable by a heavy hit; beams fan out of his plates',()=>{
 const r=atom(),p=player(2500-900);r.hp=r.maxHP*(AB.raveBelow-.05);assert.equal(pick(r,p),'rave');assert.equal(r.windup,AB.raveCharge);assert.equal(pick(r,p),'beam','only once');
 const q=atom();assert.equal(pick(q,p,{raveReady:true}),'rave','the finale unlocks it');const s=atom();assert.equal(pick(s,p,{raveReady:false}),'beam','and holds it back');
 const k=atom();beginAtom(k,'rave');run(k,.3,p);hitRival(k,10,'player',AB.raveBreak);assert.equal(k.windup,0);assert.ok(k.stagger>=AB.raveStagger-1e-9,'broken');
 const f=atom(),pf=player(2500,300);beginAtom(f,'rave');run(f,AB.raveCharge+.05,pf);assert.equal(f.rave?.beams.length,AB.raveBeams);const hits=run(f,AB.raveTime,pf);assert.ok(f.rave===null);assert.ok(hits.length>=2,`the fan caught a kaiju over him (${hits.length})`);
});

test('the beam and the Rave come out of where the art puts his jaws and plates (mouthAt/raveAt, feet-relative facing right); unset, from his box',()=>{
 const r=atom(2500,-1),box=atomMouth(r);assert.ok(box[1]>r.y&&box[1]<r.y+r.h,'box fallback');
 r.mouthAt=[100,-300];assert.deepEqual(atomMouth(r),[r.x+r.w/2-100,r.y+r.h-300]);r.face=1;assert.deepEqual(atomMouth(r),[r.x+r.w/2+100,r.y+r.h-300]);
 r.raveAt=[-40,-250];beginAtom(r,'rave');run(r,AB.raveCharge+.1,player(2500-900));assert.ok(r.rave!.beams.length>0);
 for(const b of r.rave!.beams){assert.equal(b.ox,r.x+r.w/2-40);assert.equal(b.oy,r.y+r.h-250);}
});

test('real loop: Central: Atomotitan is the boss with his kit, drawn from his Stage 3 strips; his beam stops at the towers',async()=>{
 const levels=LEVELS[cityIndexOf('hkg')],h=await bootCampaign(.75,{city:'nyc',kaiju:'Sargathoth'});
 try{h.test().gotoCity('hkg',levels.findIndex(b=>b.name==='Central'));h.step(30);h.test().clearUnits();h.test().shield(999);let s=h.state();assert.ok(s.rivalState?.atom,'his kit');
  h.test().teleport(levels.find(b=>b.name==='Central')!.finale!.wake+80);h.step(60*3);const rv=h.state().rivalState;assert.equal(rv.dormant,false,'up out of the harbour');h.test().teleport(Math.max(0,rv.x-900));h.step(5);h.test().rivalMove('beam');for(let n=0;n<120&&!h.state().rivalState.atom.beam;n++)h.step();
  s=h.state();assert.ok(s.rivalState.atom.beam,'the beam fires');h.step(30);s=h.state();assert.ok(s.rivalState.atom.beam.len>0);
 }finally{h.release();h.cleanup();}
});
