import {PI,clamp,sin,cos} from './engine.js';
import {outdoorPaths,walkPath} from './streets.js';

const resident=(id,role,shirt,cloth)=>({walker:true,id,role,shirt,cloth,guest:true,
 x:0,z:0,y:0,step:0,speed:0,angle:0,sit:0,active:false,talk:0,greet:0,pet:0,chat:false});
export function neighboursOut(){
 return [resident(7,'porter',0xec6044,0x196376),resident(5,'florist',0x158b7d,0xffb225),resident(6,'baker',0xe78844,0x283d63)]
}
export function movePorter(p,S,dt){
 const c=S.port.cart;
 p.active=c.elapsed>=0||S.hour>=7.75&&S.hour<19;
 p.x=c.x-2.083*sin(c.angle);p.z=c.z-2.083*cos(c.angle);
 p.angle=c.angle;p.speed=clamp(c.speed/1.7,0,1);p.step+=c.speed*dt*4.37;
 p.visiting=S.port.ride&&S.port.ride.age<1.2;
 p.greet=Math.max(0,p.greet-dt)
}
// Use the same fisherman throughout. He walks from the old pier, takes
// the catch at the new inlet and returns to his old rounds after unloading.
const berth={x:-44.98,z:-12.99},home={x:-22.86,z:-13.18};
const unload={pose:'unload',label:'Landing sardines at Pescatori'};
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
 p.duty=unload;p.visiting=false;
 if(p.pathTo.length){
  const saved=p.path;
  p.path=p.pathTo;p.yaw??=p.angle+PI;
  walkPath(p,dt,1.545);p.path=saved;p.angle=p.yaw+PI;p.carry=false;
  p.step+=p.speed*dt*4.63;p.speed=Math.min(1,p.speed);p.work=0
 }else if(working){
  p.work=1;p.carry=(S.hour*30)%6.6<3.96;
  const a=p.carry?1.22:-.46;
  p.angle+=Math.atan2(sin(a-p.angle),cos(a-p.angle))*Math.min(1,dt*6)
 }else{
  p.point=2;p.wharf=null;p.carry=true;p.work=0;p.wait=.25
 }
 return true
}
