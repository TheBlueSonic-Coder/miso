import {T,scene,group,orb,painted,PI,TAU,sin,cos,clamp} from './engine.js';
import {terrain,inCove,shoreDistance,waterReach,towels,dinghy} from './shore.js';
import {moving} from './motion.js';

// One reusable buffer for both sets of footprints. Never leave a trail
// on a towel, the fishing boat rug, planking, limestone or a rock pool.
export function looseSand(c){
 const {x,z,y}=c;
 if(!inCove(x,z)||Math.abs(y-terrain(x,z))>.05||y>-.35)return false;
 if(x>35.61&&x<38.1&&z>27.94&&z<40.41)return false;
 if(Math.abs(x-dinghy.x)<1.44&&Math.abs(z-dinghy.z)<.779)return false;
 for(const [a,b,yaw] of towels){
  const dx=x-a,dz=z-b;
  if(Math.abs(dx*cos(yaw)-dz*sin(yaw))<1.24&&Math.abs(dz*cos(yaw)+dx*sin(yaw))<.72)return false
 }
 return true
}
export const printLimit=64;
export function printLife(p,t){
 if(p.d<2&&p.d<waterReach(p.x,p.z,t))p.wiped??=t;
 return clamp(Math.min((p.end-t)*.41,p.wiped==null?1:1-(t-p.wiped)*5.6),0,1)
}
function pawStamp(){
 return painted(96,(g,n)=>{
  const oval=(x,y,r,h,a,paint)=>{
   g.fillStyle=paint;g.beginPath();g.ellipse(x,y,r,h,a,0,TAU);g.fill()
  };
  const pads=[[48,58,21,17,0],[33,68,12,10,-.31],[62,68,12,10,.31],
   [14,40,8,11,-.45],[35,22,9,12,-.14],[57,22,9,12,.14],[78,38,8,11,.55]];
  for(const [dy,s,paint] of [[3,1.13,'#fff4be'],[-1,1.11,'#793715'],[1,.925,'#b96029']])
   for(const [x,y,r,h,a] of pads)oval(x,y+dy,r*s,h*s,a,paint)
 })
}
export function beachTracks(sound){
 const g=new T.PlaneGeometry(1,1);
 const fade=new T.InstancedBufferAttribute(new Float32Array(printLimit),1);
 fade.setUsage(T.DynamicDrawUsage);g.setAttribute('drying',fade);
 const m=new T.MeshBasicMaterial({map:pawStamp(),transparent:true,depthWrite:false});
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float drying; varying float opacityOfPrint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nopacityOfPrint=drying;');
  s.fragmentShader='varying float opacityOfPrint;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=opacityOfPrint;')
 };
 const prints=new T.InstancedMesh(g,m,printLimit),stamp=new T.Object3D();
 prints.frustumCulled=false;prints.instanceMatrix.setUsage(T.DynamicDrawUsage);
 prints.visible=false;prints.name='Tracks in the sand';scene.add(prints);
 const marks=Array.from({length:printLimit},()=>({end:0,matrix:new T.Matrix4()}));
 let cursor=0,nextSound=0;
 const dust=group(moving,0,0,0,0,'glaze');
 const specks=Array.from({length:24},(_,i)=>{
  const grain=orb(dust,i<12?0xffda92:0xaff9ed,0,0,0,1,1,1,6);grain.visible=false;
  return {grain,age:1,i}
 });
 let grains=0,spray=0;
 const puff=(x,y,z,wet,count=10)=>{
  for(let i=0;i<count;i++){
   const k=wet?12+(spray++%12):grains++%12,a=k*2.4+count;
   Object.assign(specks[k],{x,y:y+.039,z,age:0,dx:.72*cos(a),dz:.72*sin(a),vy:1.32+.811*sin(k*3.6)+(wet?.67:0)})
  }
 };
 const legs=new WeakMap();
 function step(c,t,lead){
  if(!c||!inCove(c.x,c.z)){if(c)legs.delete(c);return}
  let stride=legs.get(c);
  if(!stride){
   stride={x:c.x,z:c.z,side:1,d:0};legs.set(c,stride);return
  }
  const dx=c.x-stride.x,dz=c.z-stride.z,len=Math.hypot(dx,dz);
  stride.x=c.x;stride.z=c.z;
  if(len>.47||Math.abs(c.vy)>.04||c.route||!looseSand(c)){stride.d=0;return}
  stride.d+=len;
  if(stride.d<(c.speed>5?.62:.447))return;
  stride.d=0;stride.side*=-1;
  const s=c.bodySize||1,a=c.yaw+.073*stride.side;
  const x=c.x+(.187*stride.side*cos(a)+.331*sin(a))*s,z=c.z+(-.187*stride.side*sin(a)+.331*cos(a))*s;
  const y=terrain(x,z),d=shoreDistance(x,z),wet=d<waterReach(x,z,t);
  if(lead&&t>nextSound){
   sound(wet?'wade':'sand');nextSound=t+.105
  }
  if(wet||c.speed>5.1)puff(x,y,z,wet,2);
  if(d<.33||wet||y>-.35)return;
  const mark=marks[cursor++%printLimit];
  stamp.position.set(x,y+.012,z);
  stamp.rotation.set(-PI/2-Math.atan((terrain(x,z+.08)-terrain(x,z-.08))/.16),0,Math.atan((terrain(x+.08,z)-terrain(x-.08,z))/.16),'ZXY');
  stamp.rotateZ(a);stamp.scale.setScalar(.324*s);stamp.updateMatrix();
  Object.assign(mark,{x,z,d,end:t+9.7,wiped:null});mark.matrix.copy(stamp.matrix)
 }
 function draw(dt,t,cat){
  const near=cat.z>17&&cat.x>1;
  dust.visible=near;prints.count=0;
  if(near)for(const p of marks){
   if(t>=p.end)continue;
   const a=printLife(p,t);
   if(a<=0){p.end=0;continue}
   prints.setMatrixAt(prints.count,p.matrix);fade.setX(prints.count++,.63*a)
  }
  prints.visible=!!prints.count;
  if(prints.visible){prints.instanceMatrix.needsUpdate=true;fade.needsUpdate=true}
  for(const p of specks){
   if(p.age>.44)continue;
   p.age+=dt;
   const u=p.age,k=p.vy*u-4.95*u*u;
   if(u>.44||k<0||!near){p.grain.visible=false;p.age=1;continue}
   p.grain.visible=true;p.grain.position.set(p.x+p.dx*u,p.y+k,p.z+p.dz*u);
   p.grain.scale.setScalar((.043+.014*sin(p.i*3))*(1-u/.49))
  }
 }
 return {step,draw,puff,clear(){
  for(const p of marks)p.end=0;
  for(const p of specks){p.age=1;p.grain.visible=false}
  nextSound=0;prints.visible=false
 }}
}
