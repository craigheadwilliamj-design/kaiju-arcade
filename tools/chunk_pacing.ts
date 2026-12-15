// Quota pacing probe for the chunked cutover (docs/CHUNKED_BUILDINGS.md card 9): for each route level of a city, how many attacks it takes
// to reach the 75% exit quota, on the old model and on chunked buildings. A standing kaiju works the nearest building at street level with
// Heavies (no climbing, no Ultimate, shielded from the military), so the numbers compare the two models, not a real run.
//   npm run build && node --experimental-strip-types tools/chunk_pacing.ts <city> [kaiju...]
// Prints one row per level and kaiju: attacks and seconds to 75% for old and chunked, and their ratio.
import {bootCampaign} from '../tests/helpers/game-harness.ts';
import {CITIES,LEVELS,cityIndexOf} from '../src/levels.ts';
import {routeLevels} from '../src/campaign.ts';
const city=process.argv[2]??'sfo',kaijus=process.argv.slice(3).length?process.argv.slice(3):[CITIES[cityIndexOf(city)].kaiju??'Kaiban','Kaiban'];
const quota=+(process.env.QUOTA??.75),cap=+(process.env.CAP??900);
// Aim at what is left of a building within the kaiju's reach from the street: the box round its solid parts that come down to within its
// height (plus REACH px) of the street (a chunked building's parts follow its intact cells, so a notched or cantilevered building is worked
// where it can be hit). Card 9g: it used to be 60 px, the base only, and an undercut Tokyo tower, its floors above standing over the gap the
// kaiju had broken at street level, was aimed at behind its own overhang, where the kaiju can't stand, and skipped.
const REACH=+(process.env.REACH??30);
const box=(b:any,kh=0)=>{const p=(b.parts??[]).filter((q:any)=>q.solid&&q.y+q.h>b.base-Math.max(60,kh+REACH));if(!p.length)return b;const x0=Math.min(...p.map((q:any)=>q.x)),x1=Math.max(...p.map((q:any)=>q.x+q.w));return {...b,x:x0,w:x1-x0};};
function run(h:any,bi:number,kaiju:string,chunk:boolean|'none'){
 const T=h.test();T.chunkAll(chunk);T.gotoCity(city,bi);h.step(30);
 let attacks=0,tries=0,aim=-1,flip=1,idle=0,hp0=0,near=1;const f0=h.frames(),skip=new Set<number>();
 // A building the kaiju can't be put beside (water, a pit, a wall in the way) is skipped after a few teleports; the frame cap ends a stalled run.
 // One its Heavies stop hurting from the near side (a stump below the ground the kaiju stands on: Templo Mayor's slab, under its rubble ramp)
 // is worked from the far side, then skipped.
 for(;attacks<cap&&h.frames()-f0<60*900;){
  const s=h.state();if(s.mode!=='playing'||s.destruction>=quota)break;T.shield(5);
  const px=s.x+s.width/2,live=s.buildings.map((b:any,i:number)=>({...b,i})).filter((b:any)=>b.hp>0&&b.kind!=='tiny'&&!skip.has(b.i)).map((b:any)=>box(b,s.height)).sort((a:any,b:any)=>Math.abs(a.x+a.w/2-px)-Math.abs(b.x+b.w/2-px));
  const b=live[0];if(!b)break;if(b.i!==aim){aim=b.i;tries=0;flip=1;idle=0;hp0=b.hp;near=b.x+b.w/2>=px?1:-1;}
  if(b.hp<hp0){hp0=b.hp;idle=0;}else if(idle>12){if(flip>0){flip=-1;idle=0;}else{skip.add(b.i);continue;}}
  const side=near*flip,want=side>0?b.x-s.width+6:b.x+b.w-6;
  if(Math.abs(s.x-want)>40){if(++tries>3)skip.add(b.i);T.teleport(Math.max(0,want));h.step(4);continue;}
  if(s.face!==side){h.down(side>0?'KeyD':'KeyA');h.step();h.up('KeyA');h.up('KeyD');}
  if(s.canAct&&s.cooldown<=0){h.tap('KeyK');attacks++;tries=0;idle++;}
  h.step(6);
 }
 const s=h.state();h.release();T.chunkAll(false);return {attacks,skipped:skip.size,seconds:Math.round((h.frames()-f0)/60),destruction:Math.round(s.destruction*100)};
}
// One boot per kaiju: the run's kaiju is who plays (gotoCity takes it from the run).
for(const kaiju of kaijus){const h=await bootCampaign(.75,{city,kaiju});
 try{for(const bi of routeLevels(cityIndexOf(city))){
  const name=LEVELS[cityIndexOf(city)][bi].name,o=run(h,bi,kaiju,'none'),c=run(h,bi,kaiju,true);
  console.log(JSON.stringify({city,level:bi,name,kaiju,active:h.state().activeKaiju,old:o,chunked:c,ratio:+(c.attacks/Math.max(1,o.attacks)).toFixed(2)}));
 }}finally{h.cleanup();}}
