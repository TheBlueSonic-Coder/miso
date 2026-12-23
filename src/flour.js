import {T,PI,sin,cos,painted,clamp} from './engine.js';
import {sacks} from './bakehouse.js';
// The kitten's little trail and Miso's temporary prints are one draw.
// Place each print only once. Door transitions never draw a line between rooms.
const dust=()=>painted(128,(g,n)=>{
 const dot=(x,y,r,s=r,a=0)=>{
  g.beginPath();g.ellipse(x,y,r,s,a,0,PI*2);g.fill()
 };
 g.fillStyle='#9b542c8f';dot(64,86,35,24);
 g.fillStyle='#fffff1';dot(64,82,34,24);dot(64,67,23,18);
 for(const i of [-1.5,-.5,.5,1.5])dot(64+i*25,29+7*i*i,10.4,14,.31*i);
 for(let i=0;i<40;i++)dot(64+55*sin(i*2.1),64+51*cos(i*3.41),1.4+i%2)
});
export function flourTracks(S){
 const material=new T.MeshBasicMaterial({map:dust(),transparent:true,depthWrite:false});
 const trail=new T.InstancedMesh(new T.PlaneGeometry(),material,48);
 trail.frustumCulled=false;trail.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const ink=new T.Object3D(),steps=[];
 let last=null,side=1;
 const paw=(x,z,yaw,scale,y=.038)=>{
  ink.position.set(x,y,z);ink.rotation.set(-PI/2,yaw,0,'YXZ');ink.scale.setScalar(scale);ink.updateMatrix();
  trail.setMatrixAt(trail.count++,ink.matrix)
 };
 function draw(stage,dt){
  const {cat:c,room}=S,id=room?.id||'';
  trail.count=0;
  const time=S.district.powder;
  for(const mark of c.dusted){
   mark.visible=time>0;
   if(mark.visible)mark.scale.setScalar(clamp(time*.45,0,1))
  }
  if(id==='bakery'&&S.court.story<2){
   for(let i=0;i<11;i++){
    const a=i*.156+.353,r=(i%2?.146:-.146);
    paw(sacks.x-.752-3.845*sin(.859*i/10*PI*.597)+r*cos(a),.17+.383*i+r*sin(a),2.151+.072*i,.324)
   }
  }
  if(!id&&S.court.story<3&&Math.abs(c.x+39)<15&&Math.abs(c.z-16)<15){
   for(let i=0;i<13;i++){
    const u=i/12,d=i%2?.136:-.136;
    paw(-43.14+6.351*u,16.573+.61*sin(PI*u)-.436*u+d,-1.941+.715*u,.338,.071)
   }
  }
  if(time>0&&Math.abs(c.vy)<.04&&!c.route&&c.speed>.24&&c.y<.05&&!c.sailing&&!S.port.ride){
   if(!last||last.id!==id||Math.hypot(c.x-last.x,c.z-last.z)>.413){
    side=-side;
    last={x:c.x,z:c.z,id};
    steps.push({x:c.x+side*.165*cos(c.yaw),z:c.z-side*.165*sin(c.yaw),yaw:c.yaw,age:0,id});
    if(steps.length>24)steps.shift()
   }
  }else last=null;
  for(const f of steps){
   f.age+=dt;
   if(f.id===id&&f.age<9)paw(f.x,f.z,f.yaw,.395*clamp((9-f.age)/2.82,0,1),.061)
  }
  while(steps[0]?.age>=9)steps.shift();
  trail.visible=trail.count>0;
  if(trail.visible){
   if(trail.parent!==stage)stage.add(trail);
   trail.instanceMatrix.needsUpdate=true
  }
 }
 return {draw,reset(){steps.length=0;last=null;trail.visible=false}}
}
