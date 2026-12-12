import * as T from 'three';
import {clay,clayMat} from './clay.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {T};
export const {sin,cos,PI}=Math,TAU=2*PI, clamp=(x,min,max)=>Math.max(min,Math.min(max,x)),lerp=(a,b,t)=>a+(b-a)*t;
let seed=27461;
export const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), R=(a,b)=>lerp(a,b,rng()), pick=a=>a[Math.floor(rng()*a.length)];
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.055,330);
export const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
scene.background=new T.Color(0xa6e3fb);
scene.fog=new T.FogExp2(0xb5e5fa,.011);
export const sun=new T.DirectionalLight(0xffebc7,2.34);
sun.position.set(-27,46,32);sun.target.position.set(0,0,10);
export const hemisphere=new T.HemisphereLight(0xfffaff,0xffdece,1.99);
scene.add(hemisphere,sun,sun.target);
sun.castShadow=true;Object.assign(sun.shadow.camera,{near:1,far:125,top:56,bottom:-56,left:-56,right:56});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(Math.min(renderer.capabilities.maxTextureSize,4096),Math.min(renderer.capabilities.maxTextureSize,4096));sun.shadow.normalBias=.026;sun.shadow.bias=-.00014;
export function group(p,x=0,y=0,z=0,ry=0){
 const obj=new T.Group();p?.add(obj);obj.position.set(x,y,z);obj.rotation.y=ry;return obj
}
const overhead=[];
export function overheadGroup(p){
 const g=group(p);overhead.push(g);return g
}
export const town=group(scene), mats=new Map(),geos=new Map();
export function mat(c){
 if(c?.isMaterial)return c;
 if(!mats.has(c))mats.set(c,clayMat({color:c}));
 return mats.get(c)
}
export const geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
export function mesh(p,geometry,c,x,y,z,w=1,h=1,d=1){
 const m=new T.Mesh(geometry,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;p.add(m);return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
 return mesh(p,r?geo('round'+r,()=>new RoundedBoxGeometry(1,1,1,1,r)):geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
}
export function orb(p,c,x,y,z,w,h=w,d=w,n=12){
 return mesh(p,geo('o'+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*.65|0))),c,x,y,z,w,h,d)
}
export function rock(p,c,x,y,z,w,h=w,d=w,n=0){
 return mesh(p,geo('r'+n,()=>new T.DodecahedronGeometry(1,n)),c,x,y,z,w,h,d)
}
export function cyl(p,c,x,y,z,rt,rb,h,n=14){
 const k=+(rt/rb).toFixed(3);return mesh(p,geo('c'+k+'-'+n,()=>new T.CylinderGeometry(k,1,1,n)),c,x,y,z,rb,h,rb)
}
export function line(p,c,a,b,r,r2=r,n=8){
 const v1=v(...a),v2=v(...b),mid=v1.clone().lerp(v2,.5),m=cyl(p,c,mid.x,mid.y,mid.z,r2,r,v1.distanceTo(v2),n);
 m.quaternion.setFromUnitVectors(v(0,1,0),v2.sub(v1).normalize());return m
}
export function ring(p,c,x,y,z,r,t,n=28){let m=mesh(p,geo('ring'+r+':'+t+':'+n,()=>new T.TorusGeometry(r,t,8,n)),c,x,y,z);m.rotation.x=PI/2;return m}
export function painted(size,draw,h=size){
 const el=document.createElement('canvas');el.width=size;el.height=h;draw(el.getContext('2d'),size,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
}
export function plane(p,material,x,y,z,w,h){
 let m=mesh(p,geo('p',()=>new T.PlaneGeometry()),material,x,y,z,w,h,1);m.castShadow=false;return m
}
export const soft=new T.MeshBasicMaterial({map:painted(128,(g,n)=>{
 let gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#4a2326ec');gr.addColorStop(.45,'#582e3590');gr.addColorStop(1,'#51392f00');g.fillStyle=gr;g.fillRect(0,0,n,n);
}),transparent:true,depthWrite:false,opacity:.68});
export function shade(p,x,z,w,d=w,y=.015){
 const a=plane(p,soft,x,y,z,w,d);a.rotation.x=-PI/2;a.receiveShadow=false;return a
}
// Collapse the static meshes into instanced draws, preserving object transforms.
export function batch(root,destination=scene){
 root.updateWorldMatrix(true,true);
 if(destination===scene)for(let i=0;i<overhead.length;i++){
  const g=overhead[i];
  g.traverse(m=>{if(m.isMesh)m.userData.cover=i+1});
  overhead[i]={bounds:new T.Box3().setFromObject(g).expandByScalar(.12),hidden:false}
 }
 const batches=new Map();
 root.traverse(m=>{
  if(!m.isMesh)return;
  let plain=m.material.type==='MeshLambertMaterial'&&!m.material.map&&!m.material.transparent&&!m.material.emissive.getHex()&&m.material.side===T.FrontSide;
  const key=[m.geometry.id,plain?'lit':m.material.id,+m.castShadow,+m.receiveShadow].join('.');
  if(!batches.has(key))batches.set(key,{list:[],plain});
  batches.get(key).list.push(m);
 });
 const lit=clayMat();
 for(const {list,plain} of batches.values()){
  const first=list[0];
  if(!plain&&first.material.isMeshLambertMaterial&&!first.material.transparent)clay(first.material);
  const a=new T.InstancedMesh(first.geometry,plain?lit:first.material,list.length);
  a.castShadow=first.castShadow;a.receiveShadow=first.receiveShadow;
  list.forEach((m,i)=>{a.setMatrixAt(i,m.matrixWorld);if(plain)a.setColorAt(i,m.material.color)});
  destination.add(a);
  // Small rooms use Three's batch bounds, never the town's instance culler.
  if(destination===scene&&(list.length>1||first.userData.cover)){
   if(!a.geometry.boundingSphere)a.geometry.computeBoundingSphere();
   const bounds=new Float32Array(4*list.length);
   list.forEach((m,i)=>{
    let s=a.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld);
    bounds.set([s.center.x,s.center.y,s.center.z,s.radius],i*4);
   });
   const data=a.instanceMatrix.array.slice(),cols=a.instanceColor?.array.slice();
   const ids=list.map(m=>m.userData.cover||0);
   batchesToCull.push({a,bounds,data,cols,ids});
   a.frustumCulled=false;
  }
 }
 root.removeFromParent();root.clear();
}
const batchesToCull=[],frustum=new T.Frustum(),clip=new T.Matrix4(),lastEye=v(1e3,1e3,1e3),lastQuat=new T.Quaternion();
let first=true,savedAspect=-1;
// The shadow map uses the complete town on the first frame. Subsequent
// frames draw visible instances only, without removing off-screen shadows.
export function visibility(target){
 if(first){first=false;return}
 if(renderer.shadowMap.needsUpdate){
  for(const {a,data,cols} of batchesToCull){
   a.instanceMatrix.array.set(data);a.instanceMatrix.needsUpdate=true;
   if(cols){a.instanceColor.array.set(cols);a.instanceColor.needsUpdate=true}
   a.count=data.length/16;a.visible=true
  }
  savedAspect=-1;return
 }
 const eye=camera.position;
 if(savedAspect===camera.aspect&&lastEye.distanceToSquared(eye)<.004&&lastQuat.angleTo(camera.quaternion)<.014)return;
 lastEye.copy(eye);lastQuat.copy(camera.quaternion);savedAspect=camera.aspect;
 frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const near=buildings.filter(b=>Math.abs(b.x-eye.x)+Math.abs(b.z-eye.z)<27);
 const end=v(target.x,target.y+1.14,target.z);
 const arm=new T.Ray(eye,end.clone().sub(eye).normalize()),contact=v();
 for(const obj of overhead){
  obj.hidden=obj.bounds.containsPoint(eye)||!!arm.intersectBox(obj.bounds,contact)&&eye.distanceToSquared(contact)<eye.distanceToSquared(end)
 }
 for(const {a,bounds,data,cols,ids} of batchesToCull){
  const matArr=a.instanceMatrix.array,colArr=a.instanceColor?.array;
  let kept=0;
  outer:for(let i=0;i<bounds.length;i+=4){
   if(ids[i/4]&&overhead[ids[i/4]-1].hidden)continue;
   const x=bounds[i],y=bounds[i+1],z=bounds[i+2],r=bounds[i+3];
   const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z,dist2=dx*dx+dy*dy+dz*dz;
   if(dist2>640&&r<.295&&dist2<2900)continue;
   if(r<.12&&dist2>319&&dist2<2600)continue;
   for(const p of frustum.planes){
    if(p.normal.x*x+p.normal.y*y+p.normal.z*z+p.constant< -r-.16)continue outer
   }
   if(r<2.55&&dist2>36){
    for(let k=0;k<near.length;k++){
     const h=near[k];
     const f=Math.min(.96,((h.x-eye.x)*dx+(h.z-eye.z)*dz)/(dx*dx+dz*dz));
     if(f<=0||f>=.96||eye.y+f*(dy+r)>6.22)continue;
     if(Math.abs(eye.x+dx*f-h.x)+r*f+.18<h.w*.5&&Math.abs(eye.z+dz*f-h.z)+r*f+.18<h.d*.5)continue outer
    }
   }
   for(let l=0;l<16;l++)matArr[16*kept+l]=data[i*4+l];
   if(cols)for(let l=0;l<3;l++)colArr[kept*3+l]=cols[i*.75+l];
   kept++;
  }
  a.visible=kept>0;a.count=kept;
  a.instanceMatrix.needsUpdate=true;if(cols)a.instanceColor.needsUpdate=true;
 }
}
export const blocks=[],spots=[],buildings=[];
export function wall(x,z,w,d,top=8,bottom=0,kind='solid'){
 const r={x,z,w,d,top,bottom,kind,left:x-w*.5,right:x+w*.5,back:z-d*.5,front:z+d*.5};blocks.push(r);return r
}
export function spot(x,z,r,label,action,y=0){let it={x,z,r,label,action,y};spots.push(it);return it}
export const inside=(b,x,z,r=0)=>x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r;
export const zones=[[-34,34,-16,40],[-24,-20,-27,-15],[10,14,-25,-15],[33,40,10,14],[-40,-33,21,25]];
export function onLand(x,z,pad=.28){return zones.some(([l,r,b,f])=>x>=l+pad&&x<=r-pad&&z>=b+pad&&z<=f-pad)}
export function heightAt(b,x,z){return b.surface?b.surface(x,z):b.top}
export function support(x,z,y=20,r=.25){
 let best=null,floor=0;
 for(const b of blocks){
  if(b.top<floor||!inside(b,x,z,b.kind==='beam'?.11:b.house?.105:r))continue;
  let h=heightAt(b,x,z);
  if(h<=y+.05&&h>floor){floor=h;best=b}
 }
 return best
}
export function floorAt(x,z,y=20,r=.25){
 let b=support(x,z,y,r);return b?heightAt(b,x,z):0
}
export function move(body,dx,dz,r,head,limit=true){
 let hitX=false,hitZ=false;
 for(let axis=0;axis<2;axis++){
  let x=body.x+(axis?0:dx),z=body.z+(axis?dz:0);
  for(const b of blocks){
   if(body.y>=b.top-.04||body.y+head<=b.bottom||!inside(b,x,z,r))continue;
   let top=heightAt(b,x,z);
   if(body.y>=top-.04||b.kind==='beam'&&body.y<top-.24)continue;
   if(body.id===0&&top-body.y<(b.kind==='deck'?.831:.245)&&body.vy===0){body.y=top;continue}
   if(!axis){if(body.x<=b.left-r+.001)x=b.left-r;else if(body.x>=b.right+r-.001)x=b.right+r;else continue;hitX=true}
   else{if(body.z<=b.back-r+.001)z=b.back-r;else if(body.z>=b.front+r-.001)z=b.front+r;else continue;hitZ=true}
  }
  if(limit&&!onLand(x,z,r)){if(axis)hitZ=true;else hitX=true;continue}
  body.x=x;body.z=z;
 }
 return [hitX,hitZ]
}
