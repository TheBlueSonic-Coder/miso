import * as T from 'three';
import {terrain,beachLand} from './shore.js';
import {faroLand} from './faro.js';
import {courtLand} from './addresses.js';
import {onQuay} from './quayside.js';
import {clayTouch} from './imprint.js';
import {atDistance,streetScreens,screened,distantShape,softSphere,instancePool,startPool,submitInstance,endPool} from './distance.js';
import {clay,clayMat,packedRecipes} from './clay.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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
sun.shadow.camera.updateProjectionMatrix();
// Auto samples the real buffer. On a large display, try a smaller image
// with full lighting before losing the contact shadows and soft focus.
// A very slow renderer can go straight to the lighter path.
export function autoBudget(median,pixels){
 if(median>160||median>65&&pixels<640000)return {pixels:601000,eco:true};
 if(median>56&&pixels>=640000&&pixels<850000)return {pixels:601000,eco:false};
 if(median<=39||pixels<850000)return null;
 const budget=median>65||pixels<=1080000?800000:pixels<=1550000?1050000:1490000;
 return {pixels:budget,eco:false}
}
// One difficult view should not switch the lens off for the whole visit.
// Require sustained headroom before restoring detail at the same resolution.
// A longer window and a lower threshold than the step down prevent chatter.
export const recoveryFrames=96;
export function canRestore(samples){
 if(samples.length!==recoveryFrames)return false;
 let sum=0,slow=0;
 for(const ms of samples){
  if(ms>150)return false;
  if(ms>67)slow++;
  sum+=ms
 }
 return slow<=4&&sum<=recoveryFrames*45
}
// Small drawing buffers gain very little from a 4096² sun texture. Resize
// the cached target with its viewport so the two stay in sync after a switch.
export function shadowResolution(quality,pixels){
 const requested=quality==='High'?4096:quality==='Eco'||pixels<=1000000?2048:3072;
 const n=Math.min(requested,renderer.capabilities.maxTextureSize);
 if(sun.shadow.mapSize.x===n)return;
 sun.shadow.mapSize.set(n,n);sun.shadow.map?.setSize(n,n);
 sun.shadow.normalBias=.026*Math.sqrt(4096/n);sun.shadow.bias=-.00014*4096/n;
 renderer.shadowMap.needsUpdate=true
}
export function group(p,x=0,y=0,z=0,ry=0,finish){
 const obj=new T.Group();p?.add(obj);obj.position.set(x,y,z);obj.rotation.y=ry;
 obj.userData.finish=finish||p?.userData.finish;
 return obj
}
// The material cache keeps the same paint usable on both waxy and matte parts.
export function finishAs(obj,finish){
 obj.userData.finish=finish;
 if(obj.isMesh&&obj.material.isMeshLambertMaterial&&!obj.material.map&&!obj.material.emissive.getHex()){
  obj.material=mat(obj.material.color.getHex(),finish)
 }
 return obj
}
const overhead=[];
export function overheadGroup(p,margin=.12){
 const g=group(p);
 // The state is shared with any glow belonging to this overhead piece.
 // Keep only the bounds and visibility once the static model is batched.
 g.userData.sightline={margin,hidden:false};overhead.push(g);return g
}
export const town=group(scene), mats=new Map(),geos=new Map();
export function mat(c,finish='prop'){
 if(c?.isMaterial)return c;
 const key=finish+':'+c;
 if(!mats.has(key))mats.set(key,clayMat({color:c},finish));
 return mats.get(key)
}
export const geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
export function mesh(p,geometry,c,x,y,z,w=1,h=1,d=1){
 const m=new T.Mesh(geometry,mat(c,p.userData.finish));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;p.add(m);return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
 return mesh(p,r?geo('round'+r,()=>atDistance(mergeVertices(new RoundedBoxGeometry(1,1,1,1,r),1e-6),new T.BoxGeometry(),.037,.063)):geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
}
export function orb(p,c,x,y,z,w,h=w,d=w,n=12){
 if(n===12&&Math.max(w,h,d)<.078)n=8;
 return mesh(p,geo('o'+n,()=>softSphere(n)),c,x,y,z,w,h,d)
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
// The dark centre sits inside the supporting edge. One feathered mark
// covers both the short contact and its wider penumbra, even in Eco.
export const contactInk=new T.MeshBasicMaterial({map:painted(128,(g,n)=>{
 const ramp=g.createRadialGradient(64,64,0,64,64,64);
 for(const [r,a] of [[0,.98],[.31,.955],[.49,.74],[.57,.45],[.75,.156],[1,0]])
  ramp.addColorStop(r,'rgba(55,24,43,'+a+')');
 g.fillStyle=ramp;g.fillRect(0,0,n,n)
}),transparent:true,depthWrite:false,opacity:.83});
export function potShade(p,x,z,r){
 const m=plane(p,contactInk,x,.018,z,r*4.23,r*4.23);
 m.rotation.x=-PI/2;m.receiveShadow=false;return m
}
// Squared falloff for a broad object resting directly on the floor. This
// remains visible in Eco and under the box or seat where the sun cannot reach.
const footPrint=new T.MeshBasicMaterial({map:painted(128,(g,n)=>{
 for(let i=0;i<24;i++){
  const k=i+1;
  g.beginPath();g.roundRect(k,k,n-2*k,n-2*k,18+(24-k)*.41);g.fillStyle='rgba(57,25,40,'+(.014+.126*Math.exp(-(((k-13)/5.4)**2)))+')';g.fill()
 }
}),transparent:true,depthWrite:false,opacity:.831});
export function insetShade(parent,x,y,z,w,h){
 const m=plane(parent,footPrint,x,y,z,w*1.217,h*1.276);
 m.receiveShadow=false;return m
}
export function blockShade(parent,x,z,w,d){
 const m=plane(parent,footPrint,x,.019,z,w*1.305,d*1.305);
 m.rotation.x=-PI/2;m.receiveShadow=false;return m
}
export function shade(p,x,z,w,d=w,y=.015){
 const a=plane(p,soft,x,y,z,w,d);a.rotation.x=-PI/2;a.receiveShadow=false;return a
}
// Share vertex buffers while retaining one recipe per instance. Some geometry
// is also used by a different café batch or by an animated character.
function townGeometry(source,list){
 const g=new T.BufferGeometry();
 g.setIndex(source.index);
 for(const [name,attr] of Object.entries(source.attributes))g.setAttribute(name,attr);
 g.setAttribute('clayTouch',clayTouch(source));
 const values=new Float32Array(list.length*4);
 for(let i=0;i<list.length;i++)values.set(packedRecipes[list[i].material.userData.pressed||'prop'],4*i);
 g.setAttribute('clayRecipe',new T.InstancedBufferAttribute(values,4));
 return g
}
// A district spans several small cells. Each cell encloses its actual meshes,
// including overhangs. Keep the long pieces (roofs, bunting and paving)
// separate so they cannot keep a whole street of tiny props in view.
const cells=new Map(),cellSize=7,bin=(x,z)=>Math.floor(x/cellSize)*1024+Math.floor(z/cellSize);
const order=m=>bin(m.matrixWorld.elements[12],m.matrixWorld.elements[14]);
function spansFor(list,bounds){
 const spans=[];
 const root={visible:true};
 let span;
 for(let i=0;i<list.length;i++){
  const id=order(list[i]),x=bounds[i*4],y=bounds[i*4+1],z=bounds[i*4+2],r=bounds[i*4+3]+.17;
  let cell=root;
  if(list.length>=48&&r<2.5){
   const k=id*8+clamp(Math.floor((y+2)/5),0,6);
   cell=cells.get(k);
   if(!cell){cell={box:new T.Box3()};cells.set(k,cell)}
   const {min,max}=cell.box;
   min.set(Math.min(min.x,x-r),Math.min(min.y,y-r),Math.min(min.z,z-r));
   max.set(Math.max(max.x,x+r),Math.max(max.y,y+r),Math.max(max.z,z+r))
  }
  if(cell!==span?.cell){span={cell,first:i*4};spans.push(span)}
  span.end=i*4+4
 }
 return spans
}
// Collapse the static meshes into instanced draws, preserving object transforms.
// Land on the other side of the strait is represented by a small skyline.
// Don't submit the hidden coast to the camera or the cached shadow map.
export const mainland=group(null),islet=group(null),skyline=group(null),headland=group(null);
export function batch(root,destination=scene,region=null){
 root.updateWorldMatrix(true,true);
 if(destination===scene)for(let i=0;i<overhead.length;i++){
  const g=overhead[i];
  if(!g.isObject3D)continue;
  g.traverse(m=>{if(m.isMesh)m.userData.cover=i+1});
  const state=g.userData.sightline;
  state.bounds=new T.Box3().setFromObject(g).expandByScalar(state.margin);
  overhead[i]=state
 }
 const batches=new Map();
 root.traverse(m=>{
  if(!m.isMesh)return;
  let plain=m.material.type==='MeshLambertMaterial'&&!m.material.map&&!m.material.transparent&&!m.material.emissive.getHex()&&m.material.side===T.FrontSide;
  const key=[m.geometry.id,plain?'lit':m.material.id,+m.castShadow,+m.receiveShadow,m.renderOrder].join('.');
  if(!batches.has(key))batches.set(key,{list:[],plain});
  batches.get(key).list.push(m);
 });
 const lit=clayMat({},'batch');
 for(const {list,plain} of batches.values()){
  if(destination===scene&&list.length>=48)list.sort((a,b)=>order(a)-order(b));
  const first=list[0];
  if(!plain&&first.material.isMeshLambertMaterial&&!first.material.transparent)clay(first.material,first.userData.finish||first.parent.userData.finish);
  const make=geometry=>{
   const m=new T.InstancedMesh(plain?townGeometry(geometry,list):geometry,plain?lit:first.material,list.length);
   m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;
   list.forEach((part,i)=>{m.setMatrixAt(i,part.matrixWorld);if(plain)m.setColorAt(i,part.material.color)});
   (region||destination).add(m);return m
  };
  const shape=destination===scene&&plain&&list.length>=18&&distantShape(first.geometry);
  // Only the simpler duplicate writes the cached sun map. Keep the detailed
  // mesh for nearby colour, even if its low-detail twin is outside view.
  const a=make(shape?shape.far:first.geometry);
  a.castShadow=first.castShadow;
  if(destination===scene&&(list.length>1||first.userData.cover)){
   const source=first.geometry;
   if(!source.boundingSphere)source.computeBoundingSphere();
   if(!source.boundingBox)source.computeBoundingBox();
   const half=source.boundingBox.getSize(v()).multiplyScalar(.5),mid=source.boundingBox.getCenter(v());
   const diagonal=v(),center=v();
   const bounds=new Float32Array(4*list.length);
   list.forEach((m,i)=>{
    const s=source.boundingSphere.clone().applyMatrix4(m.matrixWorld);
    // An upright unit scale on a nearly flat stone otherwise makes its
    // vertical extent dominate the radius even when its width is tiny.
    const radius=diagonal.setFromMatrixScale(m.matrixWorld).multiply(half).length();
    if(radius<s.radius)s.set(center.copy(mid).applyMatrix4(m.matrixWorld),radius);
    bounds.set([s.center.x,s.center.y,s.center.z,s.radius],i*4);
   });
   const data=a.instanceMatrix.array.slice(),cols=a.instanceColor?.array.slice();
   const ids=list.map(m=>m.userData.cover||0);
   const original=a.geometry.attributes.clayRecipe?.array.slice();
   const close=shape?instancePool(make(source)):null;
   if(close)close.mesh.userData.distantTwin=a.id;
   batchesToCull.push({region,base:instancePool(a),close,near:shape?shape.ratio**2:0,eco:shape?shape.ecoRatio**2:0,bounds,data,cols,ids,original,spans:spansFor(list,bounds)});
   if(a.castShadow){
    let visible=0;
    a.onBeforeShadow=()=>{visible=a.count;a.count=data.length/16};
    a.onAfterShadow=()=>{a.count=visible}
   }
  }
 }
 root.removeFromParent();root.clear();
}
const batchesToCull=[],frustum=new T.Frustum(),clip=new T.Matrix4(),lastEye=v(1e3,1e3,1e3),lastQuat=new T.Quaternion();
let savedAspect=-1,savedEco=false;
// On a sun refresh the shadow pass sees every caster. Keep the camera's
// visible instances at the front so the colour pass still draws just those.
export function visibility(target,economy=false){
 const refresh=renderer.shadowMap.needsUpdate,eye=camera.position;
 if(!refresh&&savedEco===economy&&savedAspect===camera.aspect&&lastEye.distanceToSquared(eye)<.004&&lastQuat.angleTo(camera.quaternion)<.014)return;
 savedEco=economy;lastEye.copy(eye);lastQuat.copy(camera.quaternion);savedAspect=refresh?-1:camera.aspect;
 frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 streetScreens(camera,buildings);
 const end=v(target.x,target.y+1.14,target.z);
 const arm=new T.Ray(eye,end.clone().sub(eye).normalize()),contact=v();
 for(const obj of overhead){
  obj.hidden=obj.bounds.containsPoint(eye)||!!arm.intersectBox(obj.bounds,contact)&&eye.distanceToSquared(contact)<eye.distanceToSquared(end)
 }
 const zoom=(camera.projectionMatrix.elements[5]*.5)**2;
 for(const cell of cells.values())cell.visible=frustum.intersectsBox(cell.box);
 for(const source of batchesToCull){
  if(source.region&&!source.region.visible)continue;
  const {base,close,bounds,data,ids}=source;
  const threshold=economy?source.eco:source.near;
  const full=refresh&&base.mesh.castShadow;
  startPool(base,full?data:null);
  if(close)startPool(close);
  for(const span of source.spans){
   if(!span.cell.visible)continue;
   outer:for(let i=span.first;i<span.end;i+=4){
    if(ids[i/4]&&overhead[ids[i/4]-1].hidden)continue;
    const x=bounds[i],y=bounds[i+1],z=bounds[i+2],r=bounds[i+3];
    const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z,dist2=dx*dx+dy*dy+dz*dz;
    if(dist2>640&&r<.295)continue;
    if(r<.12&&dist2>319)continue;
    if(economy&&close&&dist2>81&&r*r*zoom<dist2*.0058**2)continue;
    for(const p of frustum.planes){
     if(p.normal.x*x+p.normal.y*y+p.normal.z*z+p.constant< -r-.16)continue outer
    }
    if(dist2>16&&r<4.2&&screened(x,y,z,r))continue;
    if(close&&r*r*zoom>dist2*threshold)submitInstance(close,i/4,source,false);
    else submitInstance(base,i/4,source,full)
   }
  }
  endPool(base,full);
  if(close)endPool(close);
 }
}
export const blocks=[],spots=[],buildings=[];
const solids=new Map(),empty=[];
// Preserve registration order at seams and stair edges. Callers with a
// wider footprint fall back to the complete list.
export const nearbyBlocks=(x,z,r=0)=>r>.75?blocks:solids.get(bin(x,z))||empty;
export function wall(x,z,w,d,top=8,bottom=0,kind='solid'){
 const r={x,z,w,d,top,bottom,kind,left:x-w*.5,right:x+w*.5,back:z-d*.5,front:z+d*.5};blocks.push(r);
 for(let u=Math.floor((r.left-.75)/cellSize);u<=Math.floor((r.right+.75)/cellSize);u++){
  for(let v=Math.floor((r.back-.75)/cellSize);v<=Math.floor((r.front+.75)/cellSize);v++){
   const key=u*1024+v;
   if(!solids.has(key))solids.set(key,[]);
   solids.get(key).push(r)
  }
 }
 return r
}
export function spot(x,z,r,label,action,y=0){let it={x,z,r,label,action,y};spots.push(it);return it}
export const inside=(b,x,z,r=0)=>x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r;
export const zones=[[-34,34,-16,40],[-24,-20,-27,-15],[10,14,-25,-15],[33,40,10,14],[-40,-33,21,25]];
export function onLand(x,z,pad=.28){
 if(z< -54)return faroLand(x,z,pad);
 if(x< -33&&(onQuay(x,z,pad)||courtLand(x,z,pad))||beachLand(x,z,pad))return true;
 for(const b of zones)if(x>=b[0]+pad&&x<=b[1]-pad&&z>=b[2]+pad&&z<=b[3]-pad)return true;
 return false
}
export function heightAt(b,x,z){return b.surface?b.surface(x,z):b.top}
// Trace the camera arm from the cat. The margin allows for flowers and
// shutters but tapers when the player backs right up to a façade.
export function viewDistance(cat,base,dx,dy,dz,max,riding=false,tucked=false){
 const {x,z,y}=cat,rx=1/(dx||.000001),rz=1/(dz||.000001);
 for(const b of blocks){
  if(b.top<=base+.12||b.w<.52&&b.d<.52||b.kind==='beam'||b.kind==='deck'||b.kind==='hull'||
    b.clearsView||b.house&&y>b.house.h-.08)continue;
  let pad=riding||tucked?.316:.147;
  if(b.kind==='room')pad=.39;
  else if(!tucked&&b.house&&y<3){
   const gap=Math.max(b.left-x,x-b.right,b.back-z,z-b.front);
   pad=riding?clamp(gap-.194,.147,.584):clamp(gap-.65,.147,1.09)
  }
  const ax=(b.left-pad-x)*rx,bx=(b.right+pad-x)*rx,az=(b.back-pad-z)*rz,bz=(b.front+pad-z)*rz;
  const start=Math.max(0,Math.min(ax,bx),Math.min(az,bz));
  if(start>=max)continue;
  const end=Math.min(Math.max(ax,bx),Math.max(az,bz));
  if(end>start&&base+dy*start<heightAt(b,x+dx*start,z+dz*start)+.11)max=Math.max(.17,start-.11)
 }
 return max
}
export function support(x,z,y=20,r=.25){
 let best=null,floor=terrain(x,z);
 for(const b of nearbyBlocks(x,z,r)){
  if(b.top<floor||!inside(b,x,z,b.kind==='beam'?.11:b.house?.105:r))continue;
  let h=heightAt(b,x,z);
  if(h<=y+.05&&h>floor){floor=h;best=b}
 }
 return best
}
export function floorAt(x,z,y=20,r=.25){
 let b=support(x,z,y,r);return b?heightAt(b,x,z):terrain(x,z)
}
export function move(body,dx,dz,r,head,limit=true){
 let hitX=false,hitZ=false;
 for(let axis=0;axis<2;axis++){
  let x=body.x+(axis?0:dx),z=body.z+(axis?dz:0);
  for(const b of nearbyBlocks(x,z,r)){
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
