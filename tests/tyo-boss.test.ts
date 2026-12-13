// Tokyo rework, card 6: MechaKaiban's boss kit (MECHAKAIBAN_BOSS in src/config.ts, the `mecha` branch of src/rival.ts; docs/MECHAKAIBAN_KIT.md "As the Tokyo
// boss"). Brawl, gun, lock, fly: hammer punches and the Thruster Stampede up close, minigun bursts at mid range (a building stops the rounds), missile locks
// off a 4-missile payload reloaded at each break, the rocket boots (he hovers and fires until the tank runs dry; landed empty he vents, and blows land
// harder), the chest cannon at each break, straight through every building. His art is still the placeholder silhouette. Pure checks first, then the
// real loop at Tokyo Tower (the Fission Beam shoots his missiles down).
import {test} from 'node:test';import assert from 'node:assert/strict';
import {createRival,hitRival,tickRival,beginMecha} from '../src/rival.ts';import type {Rival} from '../src/rival.ts';
import {CONFIG as C,CAMPAIGN as P,MECHAKAIBAN_BOSS as MKB} from '../src/config.ts';
import {createBuildings} from '../src/rules.ts';
import {LEVELS,cityIndexOf} from '../src/levels.ts';
import {bootCampaign} from './helpers/game-harness.ts';
const W=5000,pw=60,ph=96,player=(cx:number,lift=0)=>({x:cx-pw/2,y:C.ground-ph-lift,w:pw,h:ph});
type Hit={damage:number,strength:number,direction:number};
const mk=(cx=2500,face=-1)=>{const r=createRival(W,0,'MechaKaiban');r.x=cx-r.w/2;r.y=C.ground-r.h;r.face=face;r.cooldown=0;return r;};
const run=(r:Rival,seconds:number,p:{x:number,y:number,w:number,h:number},b:any[]=[],dt=1/60)=>{const hits:Hit[]=[];for(let t=0;t<seconds-1e-9;t+=dt)hits.push(...tickRival(r,dt,p,W,b));return hits;};
const pick=(r:Rival,p:{x:number,y:number,w:number,h:number})=>{r.cooldown=0;r.windup=0;r.stagger=0;tickRival(r,.001,p,W,[]);return r.windup>0?r.attack:null;};
const spec=(x:number,w:number,extra:object={})=>({x,w,h:400,hp:3000,value:100,kind:'medium' as const,label:'',color:'#888',...extra});
const sum=(h:Hit[])=>h.reduce((s,x)=>s+x.damage,0);

test('only a MechaKaiban boss gets his kit: the payload, a full tank, more health',()=>{
 const r=createRival(W,0,'MechaKaiban');assert.ok(r.mecha&&r.mk);assert.equal(r.mk!.pay,MKB.payload);assert.equal(r.mk!.fuel,MKB.fuel);assert.ok(Math.abs(r.maxHP-P.bossHP*MKB.hpScale)<1e-6);
 for(const name of ['Kaiban','Atomotitan','Belial','Myrmex','Sargathoth',''])assert.ok(!createRival(W,0,name).mecha,name||'default');
 const t=LEVELS[cityIndexOf('tyo')].find(b=>b.kind==='boss')!;assert.equal(t.name,'Tokyo Tower');
});

test('move selection by range: punches up close (every third the Thruster Stampede), the miniguns at mid range with a lock every third, the boots from range on a full tank',()=>{
 const r=mk(),close=player(2500-60);r.combo=0;assert.equal(pick(r,close),'combo');assert.equal(pick(r,close),'combo');assert.equal(pick(r,close),'stampede');
 const mid=player(2500-400);r.combo=0;assert.equal(pick(r,mid),'shotgun');assert.equal(pick(r,mid),'shotgun');assert.equal(pick(r,mid),'lob');assert.equal(pick(r,mid),'jet','fourth move at range, full tank: the boots');
 r.combo=0;r.mk!.pay=0;for(let n=0;n<6;n++)assert.notEqual(pick(r,mid),'lob','no missiles, no lock');
});

test('the punches: three hammer punches on a beat; the check: a short shoulder charge down his lane that stops on the kaiju',()=>{
 let r=mk(),p=player(2500-90);beginMecha(r,'combo',p);let h=run(r,MKB.punchTelegraph+MKB.punches*MKB.punchGap+.1,p);
 assert.equal(h.length,MKB.punches);assert.ok(h.every(x=>x.damage===MKB.punchDamage&&x.direction===-1));
 r=mk();p=player(2500-200);const x0=r.x;beginMecha(r,'stampede',p);h=run(r,MKB.checkTelegraph-.05,p);assert.equal(h.length,0,'thrust building: nothing yet');assert.equal(r.x,x0,'feet set');
 h=run(r,1,p);assert.equal(h.length,1);assert.equal(h[0].damage,MKB.checkDamage);assert.ok(r.x<x0,'he charged');assert.ok(x0-r.x<=MKB.checkReach+1,'short');
 r=mk();p=player(2500-900);beginMecha(r,'stampede',p);run(r,MKB.checkTelegraph+1,p);assert.ok(Math.abs(r.x-(2500-r.w/2-MKB.checkReach))<20,'a short lane: he stops at its end');
});

test('the miniguns: a burst of tracers at the kaiju; a building in between soaks them',()=>{
 let r=mk(),p=player(2500-450);beginMecha(r,'shotgun',p);let h=run(r,MKB.gunTelegraph+MKB.rounds*MKB.roundGap+1,p);
 assert.ok(h.length>=MKB.rounds*.6,`most rounds land (${h.length})`);assert.ok(h.every(x=>x.damage===MKB.roundDamage));
 r=mk();const b=createBuildings([spec(2500-300,80)]);beginMecha(r,'shotgun',p);h=run(r,MKB.gunTelegraph+MKB.rounds*MKB.roundGap+1,p,b);
 assert.equal(h.length,0,'the building takes them');assert.ok(b[0].hpNow<b[0].hp,'and is chipped');
});

test('the lock: the reticle follows the kaiju through the telegraph, then a missile homes in and blows up on it; four and the pod is empty until a break',()=>{
 const r=mk();let p=player(2500-500);beginMecha(r,'lob',p);run(r,MKB.lockTelegraph*.5,p);assert.equal(r.mk!.lockX,2500-500,'on the kaiju');
 p=player(2500-560);run(r,MKB.lockTelegraph*.5-.02,p);assert.equal(r.mk!.lockX,2500-560,'following it');assert.equal(r.mk!.fired,0);
 const h=run(r,3,p);assert.equal(r.mk!.fired,1);assert.equal(r.mk!.pay,MKB.payload-1);assert.ok(h.some(x=>x.damage===MKB.blastDamage),'the blast lands');
 r.mk!.pay=1;r.mk!.missiles=[];r.stagger=0;beginMecha(r,'lob',p);r.cooldown=99;run(r,MKB.lockTelegraph+.1,p);assert.equal(r.mk!.pay,0,'the last one');
 beginMecha(r,'lob',p);run(r,MKB.lockTelegraph+.1,p);assert.equal(r.mk!.pay,0);assert.equal(r.mk!.fired,2,'an empty pod fires nothing');
 r.hp=r.maxHP*(MKB.breaks[0]-.01);r.cooldown=0;r.stagger=0;r.windup=0;tickRival(r,.001,p,W,[]);assert.equal(r.mk!.pay,MKB.payload,'a break reloads him');assert.equal(r.attack,'beam','and brings the cannon');
});

test('the boots: up, hovering and firing on the tank, down when it runs dry; landed empty he vents and blows land harder',()=>{
 const r=mk(),p=player(2500-500),ground=r.y;beginMecha(r,'jet',p);run(r,P.bossTelegraph+MKB.riseTime+.3,p);
 assert.ok(r.y<ground-MKB.hoverUp*.8,'up');assert.equal(r.mk!.fly?.phase,'hover');
 const h=run(r,MKB.fuel-.5,p);assert.ok(r.mk!.fuel<1,'the tank drains');assert.ok(h.length>0,'firing from the air');assert.ok(r.mk!.fly,'still up');
 run(r,2,p);assert.equal(r.mk!.fly,null,'down');assert.equal(r.y,ground);assert.equal(r.mk!.landed,1);assert.ok(r.mk!.vent>0,'venting');
 const d=hitRival(r,10);assert.ok(Math.abs(d-10*MKB.ventVuln)<1e-6,'blows land harder');assert.equal(pick(r,player(2500-90)),null,'no moves while venting');
 run(r,MKB.vent+.5,p);assert.equal(r.mk!.vent,0);assert.equal(hitRival(r,10),10);
});

test('the chest cannon at each break: a charge, then a beam along his facing through every building; a heavy blow never breaks the charge',()=>{
 const r=mk(),p=player(2500-800),b=createBuildings([spec(2500-450,80)]);r.hp=r.maxHP*(MKB.breaks[0]-.01);tickRival(r,.001,p,W,b);assert.equal(r.attack,'beam');assert.equal(r.mk!.breaks,1);
 hitRival(r,5,'player',400,1);assert.equal(r.attack,'beam');assert.ok(r.windup>0,'the charge holds');
 let h=run(r,MKB.cannonCharge-.05,p,b);assert.equal(h.length,0);h=run(r,MKB.cannonTime,p,b);
 assert.ok(sum(h)>=MKB.cannonDamage*4,`it burns the kaiju (${sum(h)})`);assert.ok(b[0].hpNow<b[0].hp,'straight through the building');
 r.hp=r.maxHP*(MKB.breaks[1]-.01);r.cooldown=0;r.stagger=0;run(r,.1,p,b);assert.equal(r.mk!.breaks,2,'the second break');
 r.hp=r.maxHP*.05;r.cooldown=0;r.stagger=0;r.mk!.cannon=null;r.windup=0;run(r,.1,p,b);assert.equal(r.mk!.breaks,2,'no third');
});

test('real loop at Tokyo Tower: he is MechaKaiban with the kit, and the Fission Beam shoots his missile down',async()=>{
 const tyo=cityIndexOf('tyo'),i=LEVELS[tyo].findIndex(b=>b.kind==='boss');const h=await bootCampaign(.75,{city:'tyo',kaiju:'Atomotitan'});h.test().gotoCity('tyo',i);h.step(5);h.test().clearUnits();
 try{h.test().wakeBoss?.();h.step(2);let s=h.state();assert.ok(s.mkBoss,'the mecha kit');assert.equal(s.mkBoss.pay,MKB.payload);
  // Out on the open plaza east of the blocks, so no building stands between them to soak the missile or stop the beam.
  h.test().teleport(4000);h.step(40);s=h.state();const px=s.x+s.width/2;h.test().setRivalX(px+700);h.step(2);
  // He fires a missile at the kaiju; the kaiju fires the beam back up the line at it.
  h.test().rivalMove('lob');for(let n=0;n<60*MKB.lockTelegraph+6;n++)h.step();s=h.state();assert.equal(s.mkBoss.fired,1);assert.ok(s.mkBoss.missiles.length>=1,'in flight');
  // Atomotitan's beam fires on release: a tap once the missile has turned in at him, then W sweeps it up.
  const near=()=>{const q=h.state(),m=q.mkBoss.missiles[0];return !m||Math.abs(m.x-(q.x+q.width/2))<640;};for(let n=0;n<60*3&&!near();n++)h.step();
  h.down('KeyL');h.step(2);h.up('KeyL');h.down('KeyW');// tilt the beam up into its line (it comes in above the jaws)
  for(let n=0;n<60*2&&h.state().mkBoss.downed===0&&h.state().mkBoss.missiles.length;n++)h.step();h.up('KeyW');
  s=h.state();assert.ok(s.mkBoss.downed>=1,`shot down (${JSON.stringify({downed:s.mkBoss.downed,taken:s.damageTaken})})`);
 }finally{h.release();h.cleanup();}
});

test('the cannon ticks the kaiju every cannonTick, however the game hands it the kaiju (a fresh rect each frame)',()=>{
 const r=mk(),hits:Hit[]=[];r.hp=r.maxHP*(MKB.breaks[0]-.01);const p0=player(2500-400);
 for(let t=0;t<MKB.cannonCharge+MKB.cannonTime+.5;t+=1/60)hits.push(...tickRival(r,1/60,{...p0},W,[]));
 const n=hits.filter(x=>x.damage===MKB.cannonDamage).length,want=MKB.cannonTime/MKB.cannonTick;
 assert.ok(n>=want-2&&n<=want+2,`${n} ticks, want about ${want.toFixed(1)}`);
});
