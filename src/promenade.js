import {PI,clamp,sin,cos} from './engine.js';
import {outdoorPaths,walkPath} from './streets.js';
import {terrain} from './shore.js';
import {dayLength} from './summer.js';

const resident=(id,role,shirt,cloth)=>({walker:true,id,role,shirt,cloth,guest:true,
 x:0,z:0,y:0,step:0,speed:0,angle:0,sit:0,active:false,talk:0,greet:0,pet:0,chat:false});
export function neighboursOut(){
 return [resident(7,'porter',0xec6044,0x196376),resident(5,'florist',0xb64477,0x6c4990),resident(6,'baker',0xf9e6bf,0x265b80)]
}
export function movePorter(p,S,dt){
 const c=S.port.cart;
 p.active=c.elapsed>=0||S.hour>=7.75&&S.hour<19;
 p.x=c.x-2.083*sin(c.angle);p.z=c.z-2.083*cos(c.angle);
 p.angle=c.angle;p.speed=clamp(c.speed/1.7,0,1);p.step+=c.speed*dt*4.37;
 p.visiting=S.port.ride&&S.port.ride.age<1.2;
 p.greet=Math.max(0,p.greet-dt)
}
// Each row is one outing. Paired stops are a conversation beside the
// fountain at midday. Only build a leg the first time it is walked.
const legs=[[
 [7.42,-22.11,4.949],[8.1,-31.02,3.89],[8.88,-43.77,-6.506],[9.47,-37.18,-13.72],[10.23,-20.176,-15.39],[11,-2.22,-7.49],
 [11.75,-1.82,-6.34],[12.46,-1.82,-6.34],[13.38,10.86,15.47],[14.62,13.46,40.52],[15.8,29.3,44.1],
 [16.78,12.26,39.85],[17.78,11.81,22.86],[18.96,1.78,7.01],[20.29,-18.27,10.98],[21,-22.11,4.949]
],[
 [6.8,2.341,-2.114],[7.5,-8.18,-11.72],[8.65,-32.53,-12.24],[9.29,-41.52,-13.31],[10.56,-20.41,7.959],[11.75,-3.78,-6.34],[12.53,-3.78,-6.34],
 [13.4,6.632,-11.85],[14.45,24.835,-13.28],[15.53,17.2,3.04],[16.59,7.98,25.46],[17.88,12.82,44.62],
 [18.37,19.17,31.73],[20.01,-8.18,-11.72],[21.22,2.341,-2.114]
]].map(row=>row.map(([at,x,z])=>({at,x,z})));
function trail(a,b){
 const path=outdoorPaths().path(a,b),steps=[];
 let p=a,length=0;
 for(const q of path){
  const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
  if(d>.001){
   steps.push({x:p.x,z:p.z,start:length,dx:dx/d,dz:dz/d,angle:Math.atan2(dx,dz)});
   length+=d
  }
  p=q
 }
 const duration=dayLength*(b.at-a.at)/24;
 return {steps,length,speed:Math.max(1.38,length/duration)}
}
export function promenade(S,dt){
 movePorter(S.walkers[0],S,dt);
 for(let i=0;i<2;i++){
  const p=S.walkers[i+1],route=legs[i],h=S.hour;
  p.active=h>=route[0].at&&h<route.at(-1).at;
  if(!p.active)continue;
  let j=0;
  while(route[j+1].at<=h)j++;
  const a=route[j],b=route[j+1],plan=a.trail??=trail(a,b);
  const pos=(h-a.at)*(dayLength/24)*plan.speed;
  let angle=0;
  p.chat=plan.length===0;
  if(pos<plan.length){
   const steps=plan.steps;
   let k=steps.length-1;
   while(k>0&&steps[k].start>pos)k--;
   const seg=steps[k],d=pos-seg.start;
   p.x=seg.x+d*seg.dx;p.z=seg.z+d*seg.dz;
   angle=seg.angle;
   p.speed=S.still?0:Math.min(1,plan.speed*.66);
   if(!S.still)p.step+=dt*plan.speed*4.5
  }else{
   p.x=b.x;p.z=b.z;p.speed=0;
   angle=p.chat?(i?PI/2:-PI/2):b.z>33?.13:b.z< -9?PI:.67
  }
  p.y=terrain(p.x,p.z);
  const dx=S.cat.x-p.x,dz=S.cat.z-p.z;
  const passing=!S.insideCafe&&S.cat.y<2.4&&dx*dx+dz*dz<9;
  if(passing&&!p.visiting)p.greet=1.26;
  p.visiting=passing;p.greet=Math.max(0,p.greet-dt);
  if(passing&&!p.speed)angle=Math.atan2(dx,dz);
  const turn=angle-p.angle;
  p.angle+=Math.atan2(sin(turn),cos(turn))*(dt?Math.min(1,dt*7.5):1)
 }
}
// Use the same fisherman throughout. He walks from the old pier, takes
// the catch at the new inlet and returns to his old rounds after unloading.
const berth={x:-44.98,z:-12.99},home={x:-22.86,z:-13.18};
const unload={pose:'unload',label:'Landing sardines at Pescatori'};
const haul={pose:'haul',label:'Pulling in the mooring rope'};
const paint={pose:'paint',label:'Painting a cork float'};
const walk={pose:'walk',label:'Walking along the quay'};
export function fishShift(p,S,dt){
 const working=S.hour>=7.1&&S.hour<9.35||S.hour>=15.63&&S.hour<17.37;
 if(!working&&!p.wharf)return false;
 const target=working?berth:home;
 if(!dt){
  p.x=target.x;p.z=target.z;p.talk=p.greet=p.pet=0;p.wharf=target;p.pathTo=[]
 }
 if(p.wharf!==target){
  p.pathTo=outdoorPaths().path(p,target);
  p.wharf=target;p.work=0;p.yaw=PI+p.angle
 }
 p.duty=walk;p.visiting=false;
 if(p.pathTo.length){
  const saved=p.path;
  p.path=p.pathTo;p.yaw??=p.angle+PI;
  walkPath(p,dt,1.545);p.path=saved;p.angle=p.yaw+PI;p.carry=false;
  p.step+=p.speed*dt*4.63;p.speed=Math.min(1,p.speed);p.work=0
 }else if(working){
  // The boat makes fast twice daily. Use quieter time between arrivals
  // for a different task on alternate days.
  const h=S.hour,makingFast=h>=7.93&&h<8.31||h>=16.39&&h<16.78;
  p.duty=makingFast?haul:S.day%2===0&&h>8.66&&h<9.35?paint:unload;
  p.work=1;p.carry=p.duty===unload&&(S.time??S.hour*30)%6.6<3.96;
  p.visiting=p.talk>0;
  const a=p.duty===haul?-.374:p.duty===paint?.812:p.carry?1.22:-.46;
  p.angle+=Math.atan2(sin(a-p.angle),cos(a-p.angle))*(dt?Math.min(1,dt*6):1)
 }else{
  p.point=2;p.wharf=null;p.carry=true;p.work=0;p.wait=.25
 }
 return true
}
