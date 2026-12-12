import {lerp,clamp,sin,cos,PI,floorAt,inside,blocks,onLand} from './engine.js';
import {lookOf} from './looks.js';
import {loadTown,saveTown} from './neighbours.js';
export const profiles=[
 null,
 {trait:'Playful',title:'A ball game',want:'Bat a beach ball with Luna nearby.',ask:'Pass me the beach ball!',scarf:'Lagoon',color:0x159e9c},
 {trait:'Sleepy',title:'A quiet afternoon',want:'Rest together by any bench.',ask:'Know a sunny bench for a nap?',scarf:'Cornflower',color:0x5275db},
 {trait:'Curious',title:'Sardine watch',want:'Watch fish at the end of either harbour pier.',ask:'Let’s look for sardines on the pier!',scarf:'Marigold',color:0xffac14},
 {trait:'Adventurous',title:'Up the wall',want:'Climb a wooden trellis together.',ask:'I’ll follow you up the trellis!',scarf:'Bougainvillea',color:0xec4789},
 {trait:'Goofy',title:'Butterfly chase',want:'Pounce on a butterfly near the windmill.',ask:'See those butterflies by the mill?',scarf:'Leaf',color:0x50a839}
];
const games=['','play','nap','fish','up','butterfly'];
export const stages=['Not met','Friend','Close friend','Best friend'];
export function goal(S,id){
 const level=S.bonds[id];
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
 const fish=list(data.fish,0,11),friends=list(data.friends,1,5),feathers=list(data.feathers,0,5);
 const bonds=[0];for(let id=1;id<=5;id++)bonds.push(friends.has(id)?[1,2,3].includes(data.bonds?.[id])?data.bonds[id]:1:0);
 const scarf=Number.isInteger(data.scarf)&&bonds[data.scarf]===3?data.scarf:0;
 const look=lookOf(data.look||{trim:scarf},bonds);
 return {...loadTown(data),look,fish,friends,feathers,bonds,scarf,home:feathers.has(data.home)?data.home:null,sound:data.sound!==false,quality:['Auto','Eco','High'].includes(data.quality)?data.quality:'Auto'}
}
export const serialize=S=>JSON.stringify({...saveTown(S),look:S.look,fish:[...S.fish],friends:[...S.friends],feathers:[...S.feathers],bonds:S.bonds,home:S.home,scarf:S.scarf,sound:S.sound,quality:S.quality});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
const record=c=>({x:c.x,y:c.y,z:c.z,vy:c.vy,yaw:c.yaw,climb:c.climb||0,air:!!c.route});
export function startTrail(c,cat){
 c.trail=[record(c),record(cat)];c.talk=0;c.speed=0;c.wait=2;c.moveTime=0;c.reply=0;c.parked=false;c.beside=null;
}
export function leaveTrail(c){
 c.trail=null;c.sleeping=false;
 // Keep a friend on the nearest walkable level when the player says goodbye.
 c.hx=c.x;c.hz=c.z;c.wait=2;c.climb=0;c.vy=c.speed=0;
 const y=floorAt(c.x,c.z,c.y+.24,.11);
 c.y=y;c.parked=y>.1;
}
export function walkTrail(c,cat,dt,rest,restPoint=null){
 // Sample by distance so that a slow stroll and a sprint trace the same path.
 const list=c.trail,latest=list.at(-1);
 if(dist(latest,cat)>.064||latest.air!==!!cat.route||Math.abs(latest.vy)>.2&&cat.vy===0)list.push(record(cat));
 const gap=dist(c,cat);
 const resting=!cat.route&&Math.abs(cat.vy)<.04&&cat.speed<.25;
 if(!resting)c.beside=null;
 if(resting&&gap<1.85&&!c.climb&&Math.abs(c.vy)<.04&&list.length<40){
  if(rest&&restPoint)c.beside=restPoint;
  else if(rest&&cat.bed)c.beside={x:cat.bed.x-.61,z:cat.bed.z+.11,y:cat.bed.y};
  if(!c.beside){
   let best=Infinity;
   for(let n of [1,-1,1.45,-1.45,.65,-.65,2,-2,0]){
    const a=cat.yaw+PI*.5*n,r=rest?1.116:1.445;
    const x=cat.x+sin(a)*r,z=cat.z+cos(a)*r;
    if(!onLand(x,z,.34))continue;
    const y=floorAt(x,z,cat.y+1.45,.18);
    if(Math.abs(y-cat.y)>.62||blocks.some(b=>inside(b,x,z,.31)&&!b.surface&&b.top>y+.18&&b.bottom<y+1.2))continue;
    const cost=Math.hypot(c.x-x,c.z-z)+2*Math.abs(y-cat.y)+2*Math.abs(1-Math.abs(n));
    if(cost<best){best=cost;c.beside={x,y,z}}
   }
  }
  if(c.beside){
   const dst=c.beside,d=dist(c,dst),f=clamp(dt*4.4/Math.max(d,.01),0,1);
   c.x=lerp(c.x,dst.x,f);c.z=lerp(c.z,dst.z,f);c.y=lerp(c.y,dst.y,f);
   c.yaw=rest?cat.yaw:Math.atan2(c.x-cat.x,c.z-cat.z);c.speed=Math.min(d/dt,3.2);
   c.sleeping=rest&&d<.14;list.splice(0,list.length,record(c),record(cat));return
  }
 }
 let budget=dt*clamp(3+gap*1.45,3.6,12),before=record(c);
 let trailLength=0;
 for(let i=1;i<list.length&&trailLength<2;i++)trailLength+=dist(list[i-1],list[i]);
 while(list.length>1&&budget>0){
  const a=list[1],d=dist(c,a);
  const traversing=!!a.air||!!c.climb||Math.abs(c.vy)>.1||Math.abs(a.vy)>.1;
  if(gap<1.6&&!traversing&&trailLength<1.63)break;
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
