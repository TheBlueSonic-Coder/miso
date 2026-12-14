import {T,scene,camera,group,orb,soft,painted,PI,sin,cos,lerp,clamp} from './engine.js';

import {poseTime} from './animation.js';

// Each pigeon has its own landing places, clear of the café entrance,
// benches, fountain and lamps. Short ground walks alternate with pecks.
const patches=[
 [[-1.25,5.62],[-1.22,.72],[-2.47,-8.6]],
 [[.07,4.83],[.91,-1.05],[-.06,-9.24]],
 [[1.26,3.57],[.13,-3.71],[1.54,-8.47]],
 [[-21.24,-16.91],[-22.35,-21.1],[-21.2,-13.71]],
 [[-22.98,-17.94],[-21.29,-23.22],[-23.5,-13.42]],
 [[6.49,29.31],[11.7,31],[5,26.8]],
 [[8.16,30.76],[12.26,29.72],[6.93,27.76]]
];
export const birdHours=h=>h>=5.75&&h<19.75;
export function resetFlock(birds,day){
 for(const b of birds){
  const i=b.id,point=(day-1)%3;
  const [x,z]=patches[i][point];
  Object.assign(b,{x,y:0,z,point,phase:i*2.17,angle:1.29+i*1.69,fly:0,delay:0,flight:null,
   moving:false,roam:0,peck:0,calm:0,step:0,linger:2+i*.39})
 }
}
export function scatter(birds,cat,range){
 let flew=false;
 for(const b of birds){
  if(b.flight||b.calm>0||Math.abs(cat.y)>.98||(b.x-cat.x)**2+(b.z-cat.z)**2>range*range)continue;
  const places=patches[b.id];
  const far=([x,z])=>(x-cat.x)**2+(z-cat.z)**2;
  b.point=(b.point+1)%3;
  if(far(places[b.point])<9)b.point=(b.point+1)%3;
  const [x,z]=places[b.point];
  b.flight={x,z,fromX:b.x,fromZ:b.z,age:0,length:1.13+Math.hypot(x-b.x,z-b.z)*.11};
  b.delay=(b.id%3)*.087;b.moving=true;flew=true
 }
 return flew
}
export function stepFlock(birds,S,dt){
 if(!birdHours(S.hour))return false;
 const {cat}=S;
 const flew=scatter(birds,cat,S.prowl?1.02:cat.speed>5?3.25:2.1);
 for(const b of birds){
  b.phase+=dt;b.calm=Math.max(0,b.calm-dt);
  if(b.flight){
   b.delay-=dt;if(b.delay>0)continue;
   const f=b.flight,t=clamp((f.age+=dt)/f.length,0,1),arc=sin(PI*t);
   const u=t*t*(3-2*t);
   b.x=lerp(f.fromX,f.x,u);b.z=lerp(f.fromZ,f.z,u);
   b.y=(2.42+.34*(b.id%3))*arc;
   b.fly=Math.min(1,arc*6);b.peck=0;
   const turn=Math.atan2(f.x-f.fromX,f.z-f.fromZ)-b.angle;
   b.angle+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*14);
   if(t===1){b.flight=null;b.moving=false;b.y=b.fly=b.roam=0;b.linger=1.8;b.calm=2.4}
  }else{
   b.linger-=dt;
   if(b.linger<=0){
    b.linger=3.4+.94*sin(b.phase);
    const [x,z]=patches[b.id][b.point];
    b.toX=x+.41*sin(b.phase*1.5);b.toZ=z+.39*cos(b.phase*2.31);
    b.roam=Math.hypot(b.toX-b.x,b.toZ-b.z)
   }
   b.moving=b.roam>.01;
   if(b.moving){
    const d=Math.min(b.roam,dt*.61);
    const dx=b.toX-b.x,dz=b.toZ-b.z;
    const turn=Math.atan2(dx,dz)-b.angle;
    b.angle+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*10);
    b.x+=dx*d/b.roam;b.z+=dz*d/b.roam;b.roam-=d;b.step+=d*22
   }
   b.peck=b.moving?0:Math.max(0,sin(b.phase*5.6))**3
  }
 }
 return flew
}

function pigeon(id){
 const root=group(null),body=group(root,0,.28,0),neck=group(body,0,.041,.131);
 const feather=[0x8292b3,0xf9ebce,0xb49c95,0x8999b6][id%4],dark=id%4===1?0x9b7771:0x414766;
 const dot=(p,c,x,y,z,w,h=w,d=w)=>orb(p,c,x,y,z,w,h,d,8);
 dot(body,feather,0,0,0,.181,.171,.269);
 dot(body,dark,0,.014,-.278,.121,.04,.188).rotation.x=.19;
 dot(neck,dark,0,.092,.043,.132,.164,.138);
 dot(neck,0x318c88,0,.097,.063,.137,.078,.131);
 dot(neck,0x84638f,0,.053,.06,.14,.044,.132);
 dot(neck,dark,0,.209,.101,.14,.138,.145);
 dot(neck,0xff9c42,0,.188,.248,.056,.04,.085);
 const wings=[],feet=[];
 for(const s of [-1,1]){
  dot(neck,0xffb638,.111*s,.23,.164,.038);
  dot(neck,0x241e38,.129*s,.23,.174,.025);
  dot(neck,0xfff6e5,.144*s,.241,.183,.01);
  const wing=group(body,.118*s,.057,.062);wings.push(wing);
  dot(wing,feather,.043*s,0,-.125,.072,.137,.235);
  for(let j=0;j<3;j++)dot(wing,dark,.044*s,.064-j*.058,-.295+j*.028,.045,.061,.126);
  for(let j=0;j<2;j++)dot(wing,dark,.104*s,0,-.122-j*.071,.018,.121-j*.012,.021).rotation.x=-.23;
  const foot=group(root,.059*s,.134,0);feet.push(foot);
  dot(foot,0xc95e48,0,-.052,0,.017,.086,.018);
  dot(foot,0xef7b52,0,-.107,.033,.041,.018,.073)
 }
 return {id,root,body,neck,wings,feet}
}
function glowTexture(){
 return painted(64,g=>{
  const glow=g.createRadialGradient(32,32,0,32,32,32);
  for(const [r,c] of [[0,'#fffff6'],[.12,'#fff796'],[.21,'#ffda46ab'],[.49,'#ffc43837'],[1,'#ffb30000']])glow.addColorStop(r,c);
  g.fillStyle=glow;g.fillRect(0,0,64,64)
 })
}
export function wildlife(){
 const birds=patches.map((_,i)=>pigeon(i)),pieces=[];
 resetFlock(birds,1);
 for(const b of birds)b.root.traverse(m=>{if(m.isMesh){m.userData.bird=b;pieces.push(m)}});
 const feathers=new T.InstancedMesh(pieces[0].geometry,new T.MeshLambertMaterial(),pieces.length);
 const flat=new T.PlaneGeometry(),shadows=new T.InstancedMesh(flat,soft,birds.length);
 const sparks=new T.InstancedMesh(flat,new T.MeshBasicMaterial({map:glowTexture(),opacity:.696,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),77);
 const dummy=new T.Object3D();
 for(const mesh of [feathers,shadows,sparks]){
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)
 }
 const lights=[[-2.4,3.7],[3.25,7.44],[-3.11,-3.55],[22.4,-4.53],[8.9,30.3],[19.7,32.6],[-19.4,5.8],[-23,20.52],[14.34,45.41],[33.9,43.51],[37.44,32.61]];
 function draw(S,t){
  let n=0,h=0,l=0;
  for(const b of birds){
   b.draw=birdHours(S.hour)&&(b.x-S.cat.x)**2+(b.z-S.cat.z)**2<21*21;
   if(!b.draw)continue;
   const {root,body,neck,angle,step,moving,fly,phase,peck}=b;
   root.position.set(b.x,b.y,b.z);root.rotation.y=angle;
   const pose=poseTime(phase,S.stopMotion,b.id+2);
   const hold=S.stopMotion&&b.poseStamp===pose;
   b.poseStamp=S.stopMotion?pose:null;
   body.position.y=.28+(moving?.023*Math.abs(sin(step)):.01*sin(4*pose))-.078*peck;
   body.rotation.x=peck*.65-.19*fly;
   if(!hold){
    neck.rotation.x=peck*1.47+(moving?.14*sin(step):.059*sin(pose*3));
    neck.rotation.y=.39*sin(pose*2.21)*(1-fly)
   }
   for(let i=0;i<2;i++){
    const s=i?1:-1,wing=b.wings[i];
    if(!hold){
     wing.rotation.order='ZXY';wing.rotation.y=-s*1.38*fly;
     wing.rotation.z=s*fly*(.33+sin(pose*25)*.97);
     wing.rotation.x=fly*1.52;
     wing.scale.z=1+.44*fly
    }
    b.feet[i].rotation.x=fly*1.1+(moving?s*.53*sin(step):0)
   }
   root.updateMatrixWorld();
   dummy.position.set(b.x,.022,b.z);dummy.rotation.set(-PI/2,0,0);
   dummy.scale.setScalar(.82/(1+b.y*.3));dummy.updateMatrix();shadows.setMatrixAt(h++,dummy.matrix)
  }
  if(h)for(const m of pieces)if(m.userData.bird.draw){
   feathers.setMatrixAt(n,m.matrixWorld);feathers.setColorAt(n++,m.material.color)
  }
  const glow=clamp(Math.max(S.hour-19.4,5.9-S.hour)*1.62,0,1);
  if(glow)for(const [x,z] of lights){
   if((x-S.cat.x)**2+(z-S.cat.z)**2>24*24)continue;
   for(let i=0;i<7;i++){
    const a=i*2.43+z*.7,b=t*(.45+.043*i)+a;
    dummy.position.set(x+1.53*sin(b)+.58*sin(a),.87+.67*sin(b*1.32)+.24*cos(a),z+1.44*cos(b*1.08));
    dummy.quaternion.copy(camera.quaternion);
    dummy.scale.setScalar(glow*(.221+.164*sin(b*3.47)));dummy.updateMatrix();sparks.setMatrixAt(l++,dummy.matrix)
   }
  }
  for(const [m,count] of [[feathers,n],[shadows,h],[sparks,l]]){
   m.visible=count>0;m.count=count;
   if(count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
 }
 return {birds,draw}
}
