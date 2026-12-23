import {terrain} from './shore.js';
import {blocks,onLand,inside,move} from './engine.js';

// Static geometry only. Build a small walking grid once per scene, after
// its colliders exist. Search only on a change of destination.
export function walkingMap(left=-52,back=-27,width=98,depth=82){
 const step=.4,pad=.53,w=Math.ceil(width/step)+1,h=Math.ceil(depth/step)+1;
 const free=new Uint8Array(w*h),queue=new Int32Array(w*h),prev=new Int32Array(w*h);
 const point=i=>({x:left+i%w*step,z:back+Math.floor(i/w)*step});
 const cell=(x,z)=>Math.round((z-back)/step)*w+Math.round((x-left)/step);
 for(let i=0;i<free.length;i++){
  const {x,z}=point(i);
  free[i]=onLand(x,z,.36)
 }
 // Stamp each obstacle into its own footprint. The first cat to change
 // destination used to test every building against every cell of the map.
 for(const b of blocks){
  if(b.bottom>=1.21||b.top<=terrain(b.x,b.z)+.04||b.kind==='beam')continue;
  const u=Math.max(0,Math.floor((b.left-pad-left)/step)),v=Math.min(w-1,Math.ceil((b.right+pad-left)/step));
  const f=Math.max(0,Math.floor((b.back-pad-back)/step)),l=Math.min(h-1,Math.ceil((b.front+pad-back)/step));
  for(let j=f;j<=l;j++)for(let i=u;i<=v;i++){
   if(inside(b,left+i*step,back+j*step,pad))free[j*w+i]=0
  }
 }
 function nearest(p){
  const i=cell(p.x,p.z);
  if(free[i])return i;
  let best=-1,score=Infinity;
  for(let k=0;k<free.length;k++)if(free[k]){
   const {x,z}=point(k),cost=(x-p.x)**2+(z-p.z)**2;
   if(cost<score){best=k;score=cost}
  }
  return best
 }
 function clear(a,b){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.16);
  for(let j=1;j<=n;j++)if(!free[cell(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n)])return false;
  return true
 }
 function path(a,b){
  if(clear(a,b))return [b];
  const start=nearest(a),end=nearest(b);
  if(start<0||end<0)return [];
  prev.fill(-1);prev[start]=start;queue[0]=start;
  let tail=1;
  for(let head=0;head<tail&&prev[end]<0;head++){
   const i=queue[head];
   for(const n of [i-1,i+1,i-w,i+w]){
    if(!free[n]||prev[n]!==-1||Math.abs(i%w-n%w)>1)continue;
    queue[tail++]=n;prev[n]=i
   }
  }
  if(prev[end]===-1)return [];
  // Look back along the route to turn a staircase of cells into long,
  // clear strides. Preserve exact landmarks as the final destination.
  const line=[b],route=[];
  for(let n=end;n!==start;n=prev[n])line.push(point(n));
  if(!free[cell(a.x,a.z)])line.push(point(start));
  let from=a;
  while(line.length){
   let i=line.length-1;
   while(i>0&&clear(from,line[i-1]))i--;
   from=line[i];route.push(from);line.length=i
  }
  return route
 }
 // A leaving cat should skirt the player, even if the destination is on
 // the other side. If that would seal a narrow pier, use the open route.
 function around(a,b,player){
  if(!player||player.y>.3)return path(a,b);
  const radius=Math.min(1.9,Math.hypot(a.x-player.x,a.z-player.z)-.32,Math.hypot(b.x-player.x,b.z-player.z)-.32);
  if(radius<.8)return path(a,b);
  const centre=cell(player.x,player.z),blocked=[];
  for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
   const i=centre+j*w+k;
   if(!free[i])continue;
   const p=point(i);
   if(Math.hypot(p.x-player.x,p.z-player.z)<radius){free[i]=0;blocked.push(i)}
  }
  const route=path(a,b);
  for(const i of blocked)free[i]=1;
  return route.length?route:path(a,b)
 }
 return {path:around,clear}
}

// The street grid and search scratchpad are static and shared by all outdoor
// walkers. Searches are synchronous. Each caller receives its own waypoint list.
let outdoor;
let faroGrid;
const rooms=new Map();
export function indoorPaths(x){
 const centre=80+24*Math.round((x-80)/24);
 if(!rooms.has(centre))rooms.set(centre,walkingMap(centre-8,-8,16,16));
 return rooms.get(centre)
}
export function islandPaths(){return faroGrid??=walkingMap(11,-92,44,38)}
export function outdoorPaths(){return outdoor??=walkingMap()}

export function walkPath(c,dt,speed){
 const p=c.path?.[0];
 if(!p)return;
 const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);
 if(d<.035){c.path.shift();return}
 const yaw=Math.atan2(-dx,-dz)-c.yaw;
 c.yaw+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*Math.min(1,dt*10);
 const stride=Math.min(d,speed*dt);
 c.speed=stride/dt;
 move(c,dx*stride/d,dz*stride/d,.32,1.21);
 if(c.y<=0||c.z< -54)c.y=terrain(c.x,c.z);
 if(Math.hypot(c.x-p.x,c.z-p.z)<.035)c.path.shift()
}
