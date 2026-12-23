import {courtBook,courtEntry} from './court-book.js';
import {memories} from './memories.js';
import {lamp,gallery,rockRun} from './faro.js';
import {terrain} from './shore.js';
import {lerp,clamp,sin,cos,PI,floorAt,inside,blocks,onLand} from './engine.js';
import {lookOf} from './looks.js';
import {loadTown,saveTown} from './neighbours.js';
export const profiles=[
 null,
 {trait:'Playful',title:'A ball game',want:'Bat a ball or the cork float with Luna.',ask:'Pass me the beach ball!',scarf:'Lagoon',color:0x159e9c},
 {trait:'Sleepy',title:'A quiet afternoon',want:'Rest together by any bench.',ask:'Know a sunny bench for a nap?',scarf:'Cornflower',color:0x5275db},
 {trait:'Curious',title:'Sardine watch',want:'Watch fish on a pier or at Pescatori.',ask:'Let’s look for sardines on the pier!',scarf:'Marigold',color:0xffac14},
 {trait:'Adventurous',title:'Up the wall',want:'Climb a trellis or a fishing net together.',ask:'I’ll follow you up the trellis!',scarf:'Bougainvillea',color:0xec4789},
 {trait:'Goofy',title:'Butterfly chase',want:'Pounce on a butterfly near the windmill.',ask:'See those butterflies by the mill?',scarf:'Leaf',color:0x50a839},
 {trait:'Watchful',title:'A light in the bay',want:'Pull the lighthouse bell or share a toy with Faro.',ask:'Shall we ring the bell up high?',scarf:'Sailor',color:0x3078b4}
];
const games=['','play','nap','fish','up','butterfly','bell'];
export const stages=['Not met','Friend','Close friend','Best friend'];
export function goal(S,id){
 const level=S.bonds[id];
 if(id===6&&!level)return 'Sit quietly by Faro on the island, offer a toy or nap nearby.';
 if(id===6&&level===2)return 'Share the striped pillow behind the lantern or a rooftop rug.';
 if(!level)return 'Find '+S.pals[id-1].name+' and say hello.';
 if(level===1)return profiles[id].want;
 if(level===2)return 'Share a nap on a rooftop rug.';
 return profiles[id].scarf+' scarf unlocked'
}
export function activity(S,id,action){
 const level=S.bonds[id];
 if(level===1&&games[id]===action||level===2&&action==='rest'){S.bonds[id]++;return true}
 return false
}
export function restore(data){
 const list=(x,min,max)=>new Set((Array.isArray(x)?x:[]).filter(i=>Number.isInteger(i)&&i>=min&&i<=max));
 const fish=list(data.fish,0,11),friends=list(data.friends,1,6),feathers=list(data.feathers,0,5);
 const bonds=[0];for(let id=1;id<=6;id++)bonds.push(friends.has(id)?[1,2,3].includes(data.bonds?.[id])?data.bonds[id]:1:0);
 const scarf=Number.isInteger(data.scarf)&&bonds[data.scarf]===3?data.scarf:0;
 const court=courtBook(data.court),look=lookOf(data.look||{trim:scarf},bonds,court);
 return {...loadTown(data),court,memories:memories(data),crossings:Number.isInteger(data.crossings)?clamp(data.crossings,0,9999):0,look,fish,friends,feathers,bonds,scarf,home:feathers.has(data.home)?data.home:null,sound:data.sound!==false,quality:['Auto','Eco','High'].includes(data.quality)?data.quality:'Auto'}
}
// Keep unplayed slots byte-compatible with the previous edition. Omit
// optional additions until the cat actually makes its first discovery.
const blank=JSON.stringify(memories());
export const serialize=S=>JSON.stringify({...saveTown(S),court:courtEntry(S.court),memories:JSON.stringify(S.memories)===blank?undefined:S.memories,crossings:S.crossings||undefined,look:S.look,fish:[...S.fish],friends:[...S.friends],feathers:[...S.feathers],bonds:S.bonds[6]?S.bonds:S.bonds.slice(0,6),home:S.home,scarf:S.scarf,sound:S.sound,quality:S.quality});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
const record=c=>({x:c.x,y:c.y,z:c.z,vy:c.vy,yaw:c.yaw,climb:c.climb||0,air:!!c.route,ridge:c.route?.ridge||0});
export const followGap=3.12,standingGap=2.48;
export function startTrail(c,cat){
 c.track=null;c.offsetX=c.offsetZ=0;c.wasResting=false;
 c.side=(c.x-cat.x)*cos(cat.yaw)-(c.z-cat.z)*sin(cat.yaw)<0?-1:1;
 c.trail=[record(c),record(cat)];c.talk=0;c.speed=0;c.reply=0;c.parked=false;c.beside=null;
}
export function leaveTrail(c){
 c.trail=c.track=null;c.sleeping=false;
 // Keep a friend on the nearest walkable level when the player says goodbye.
 c.climb=0;c.vy=c.speed=0;
 const y=floorAt(c.x,c.z,c.y+.24,.11);
 c.y=y;c.parked=y>terrain(c.x,c.z)+.1;
}
// The trail is the safe centre line. On clear, level ground walk slightly
// beside it, keeping the player in view. Taper back before lips and obstacles.
function clearGround(x,z){
 return onLand(x,z,.34)&&!blocks.some(b=>b.bottom<1.25&&b.top>terrain(x,z)+.05&&inside(b,x,z,.34))
}
export function walkTrail(c,cat,dt,rest,restPoint=null){
 const oldX=c.x,oldZ=c.z;
 if(c.track){c.x=c.track.x;c.z=c.track.z}
 trace(c,cat,dt,rest,restPoint);
 c.track={x:c.x,z:c.z};
 let tx=0,tz=0;
 const level=!rest&&!c.beside&&!c.climb&&c.y===0&&cat.y===0&&!cat.route;
 if(level){
  // Use the actual line to the leader so a quick turn cannot sweep a
  // friend across the player's body. Keep the same side on a reversal.
  const dx=cat.x-c.x,dz=cat.z-c.z,d=Math.hypot(dx,dz);
  if(d>.03){
   const nx=-dz/d,nz=dx/d;
   if((nx*c.offsetX+nz*c.offsetZ)*c.side<-.35)c.side*=-1;
   const r=cat.cart?1.91:d<1.6?1.88:1.43;
   tx=nx*c.side*r;tz=nz*c.side*r
  }
 }
 const blend=1-Math.exp(-dt*6);
 let ox=lerp(c.offsetX,tx,blend),oz=lerp(c.offsetZ,tz,blend);
 if(c.y!==0||c.climb||c.beside){ox=oz=0}
 const len=Math.hypot(ox,oz);
 if(len>.01){
  // Never offset through the wall on the far side of a narrow street.
  for(let i=1,n=Math.ceil(len/.29);i<=n;i++){
   if(!clearGround(c.x+ox*i/n,c.z+oz*i/n)){
    ox*=(i-1)/n;oz*=(i-1)/n;break
   }
  }
  c.x+=ox;c.z+=oz;
  c.speed=Math.min(7,Math.hypot(c.x-oldX,c.z-oldZ)/dt)
 }
 c.offsetX=ox;c.offsetZ=oz
}
function trace(c,cat,dt,rest,restPoint){
 // Sample by distance so that a slow stroll and a sprint trace the same path.
 const list=c.trail,latest=list.at(-1);
 if(dist(latest,cat)>.064||latest.air!==!!cat.route||Math.abs(latest.vy)>.2&&cat.vy===0){
  const step=record(cat);
  // The final arc opens onto a broad terrace. Aim for a second landing
  // from takeoff so the follower never has to pass through a waiting cat.
  if(step.ridge===5||latest.ridge===5){
   const start=rockRun[4],end=rockRun[5];
   const t=clamp((start.z-step.z)/(start.z-end.z),0,1);
   step.x+=standingGap*t
  }
  list.push(step)
 }
 const gap=dist(c,cat);
 const resting=!cat.route&&Math.abs(cat.vy)<.04&&cat.speed<.25;
 if(!resting||c.wasResting!==rest)c.beside=null;
 c.wasResting=rest;
 // A rock holds one cat. Keep the last jump queued until the next
 // takeoff, then allow the friend to repeat that arc and wait again.
 const reserved=cat.route?.ridge||(cat.z< -64&&cat.x<30?rockRun.findIndex((p,i)=>
  i>0&&i<rockRun.length-1&&Math.abs(cat.y-p.y)<.2&&Math.hypot(cat.x-p.x,cat.z-p.z)<1.01):-1);
 const finishRoute=resting&&list.some(p=>p.air||p.climb||Math.abs(p.vy)>.2);
 if(reserved<1&&resting&&gap<3.42&&!c.climb&&Math.abs(c.vy)<.04&&list.length<60&&!finishRoute){
  // Start settling from the actual walking position, not the centre line.
  if(!c.beside&&c.track){c.x+=c.offsetX;c.z+=c.offsetZ;c.offsetX=c.offsetZ=0}
  if(rest&&restPoint)c.beside=restPoint;
  else if(rest&&cat.bed)c.beside={x:cat.bed.x-.61,z:cat.bed.z+.11,y:cat.bed.y};
  // The high balcony is a ring. A generic side-step can pick a point
  // over the rail or take a straight line through the lens.
  const round=c.y>=gallery-.02&&cat.y>=gallery-.02&&cat.z< -76;
  if(round&&!c.beside){
   const a=Math.atan2(cat.x-lamp.x,cat.z-lamp.z);
   const b=Math.atan2(c.x-lamp.x,c.z-lamp.z);
   const angle=a+(sin(b-a)<0?-1:1)*1.077;
   const x=lamp.x+2.42*sin(angle),z=lamp.z+2.42*cos(angle);
   c.beside={x,z,y:floorAt(x,z,gallery+.27,.18)}
  }
  if(!c.beside){
   let best=Infinity;
   for(let n of [1,-1,1.45,-1.45,.65,-.65,2,-2,0]){
    const a=cat.yaw+PI*.5*n,r=rest?1.34:standingGap;
    const x=cat.x+sin(a)*r,z=cat.z+cos(a)*r;
    if(!onLand(x,z,.34))continue;
    const y=floorAt(x,z,cat.y+1.45,.18);
    if(Math.abs(y-cat.y)>.62||blocks.some(b=>inside(b,x,z,.31)&&!b.surface&&b.top>y+.18&&b.bottom<y+1.2))continue;
    if(c.y<=0&&y<=0&&[.17,.34,.5,.67,.83].some(f=>!clearGround(lerp(c.x,x,f),lerp(c.z,z,f))))continue;
    const cost=Math.hypot(c.x-x,c.z-z)+2*Math.abs(y-cat.y)+3.7*Math.abs(1-Math.abs(n));
    if(cost<best){best=cost;c.beside={x,y,z}}
   }
  }
  if(c.beside){
   const dst=c.beside,d=dist(c,dst),f=clamp(dt*4.4/Math.max(d,.01),0,1);
   const facing=d>.42?Math.atan2(c.x-dst.x,c.z-dst.z):rest?cat.yaw:Math.atan2(c.x-cat.x,c.z-cat.z);
   const beforeAngle=round?Math.atan2(c.x-lamp.x,c.z-lamp.z):0;
   const beforeRadius=round?Math.hypot(c.x-lamp.x,c.z-lamp.z):0;
   c.x=lerp(c.x,dst.x,f);c.z=lerp(c.z,dst.z,f);c.y=dst.y<=0&&c.y<=0?terrain(c.x,c.z):lerp(c.y,dst.y,f);
   if(round){
    const delta=Math.atan2(dst.x-lamp.x,dst.z-lamp.z)-beforeAngle;
    const a=beforeAngle+f*Math.atan2(sin(delta),cos(delta));
    const r=lerp(beforeRadius,Math.hypot(dst.x-lamp.x,dst.z-lamp.z),f);
    c.x=lamp.x+r*sin(a);c.z=lamp.z+r*cos(a)
   }
   c.yaw+=Math.atan2(sin(facing-c.yaw),cos(facing-c.yaw))*(1-Math.exp(-dt*10));
   c.speed=Math.min(d/dt,4.4);
   c.sleeping=rest&&d<.14;list.splice(0,list.length,record(c),record(cat));return
  }
 }
 let budget=dt*clamp(3+gap*1.45,3.6,12),before=record(c);
 let trailLength=0;
 // Wait for the leader to clear a climb. Once committed, finish the crossing
 // instead of stopping halfway up the trellis or in the air.
 const spacing=finishRoute||reserved>0?0:resting?standingGap:cat.cart?3.51:followGap;
 for(let i=1;i<list.length&&trailLength<spacing+1;i++)trailLength+=dist(list[i-1],list[i]);
 while(list.length>1&&budget>0){
  const a=list[1],d=dist(c,a);
  if(reserved>0&&a.ridge>=reserved)break;
  const traversing=!!c.climb||Math.abs(c.vy)>.1||list[0].air;
  if(!traversing&&trailLength<=spacing)break;
  if(!traversing)budget=Math.min(budget,trailLength-spacing);
  const f=Math.min(1,budget/Math.max(.00001,d));
  for(let k of ['x','y','z','climb','vy'])c[k]=lerp(c[k]||0,a[k],f);
  if(c.climb>.15)c.yaw=a.yaw;
  budget-=d*f;trailLength-=d*f;
  if(f===1)list.shift();else break
 }
 list[0]=record(c);
 c.speed=Math.min(7,dist(before,c)/dt);
 c.sleeping=rest&&gap<3.7&&c.speed<.15;
 if(!c.climb){
  const yaw=c.speed>.01?Math.atan2(before.x-c.x,before.z-c.z):Math.atan2(c.x-cat.x,c.z-cat.z);
  c.yaw+=Math.atan2(sin(yaw-c.yaw),cos(yaw-c.yaw))*(1-Math.exp(-dt*11))
 }
}
