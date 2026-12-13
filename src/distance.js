import * as T from 'three';

// Register a second silhouette once per shared shape. The radius-to-distance
// ratio works for both small details and scaled-up versions on the same street.
const shapes=new WeakMap();
export function atDistance(near,far,ratio=.022,ecoRatio=ratio*1.48){
 shapes.set(near,{far,ratio,ecoRatio});
 return near
}
export const distantShape=geometry=>shapes.get(geometry);
export function softSphere(n){
 const near=new T.SphereGeometry(1,n,Math.max(6,n*.65|0));
 if(n>=6&&n<=14)atDistance(near,new T.SphereGeometry(1,n===6?5:6,n===6?3:4),.026,.043);
 return near
}

// A solid wall screens a cone behind it. Test the entire bounding sphere
// against the cone edges, including the roof line when looking down. The
// inset leaves the irregular corners of the plaster safely outside the mask.
const screens=[],eye=new T.Vector3();
export function streetScreens(camera,houses){
 eye.copy(camera.position);
 let count=0;
 for(const h of houses){
  const x=h.x-eye.x,z=h.z-eye.z,w=h.w*.5-.19,d=h.d*.5-.19;
  const alongX=Math.abs(x)-w>Math.abs(z)-d;
  const axis=alongX?x:z,side=alongX?z:x,width=alongX?d:w;
  const face=Math.abs(axis)-(alongX?w:d);
  if(face<.18)continue;
  // Reject entire walls behind the camera before testing individual pieces.
  const m=camera.matrixWorldInverse.elements;
  if(m[2]*x+m[6]*(h.h*.5-eye.y)+m[10]*z>Math.hypot(w,h.h*.5,d))continue;
  const s=screens[count]??={};
  s.x=alongX;s.sign=Math.sign(axis);s.face=face;
  s.left=(side-width)/face;s.right=(side+width)/face;s.top=(h.h-.17-eye.y)/face;
  s.l=Math.hypot(s.left,1);s.r=Math.hypot(s.right,1);s.t=Math.hypot(s.top,1);
  count++
 }
 screens.length=count
}
export function screened(x,y,z,r){
 const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z;
 if(eye.y<0||y+r<0)return false;
 for(let i=0;i<screens.length;i++){
  const s=screens[i],depth=(s.x?dx:dz)*s.sign;
  if(depth<=s.face+r)continue;
  const u=s.x?dz:dx;
  if(u-s.left*depth>r*s.l&&s.right*depth-u>r*s.r&&s.top*depth-dy>r*s.t)return true
 }
 return false
}

// Keep GPU buffers in place when the visible prefix is unchanged. In a
// moving camera only the batches crossing the edge of view need new data.
export function instancePool(mesh){
 mesh.frustumCulled=false;
 const matrix=mesh.instanceMatrix,color=mesh.instanceColor,finish=mesh.geometry.attributes.clayRecipe;
 for(const attr of [matrix,color,finish])if(attr)attr.setUsage(T.DynamicDrawUsage);
 return {mesh,matrix,color,finish,slot:new Int32Array(mesh.count).fill(-1),count:0,dirty:false}
}
export function startPool(pool,casters){
 pool.count=0;pool.dirty=!!casters;
 if(casters){
  pool.matrix.array.set(casters);
  pool.slot.fill(-1)
 }
}
export function submitInstance(pool,id,source,full){
 const i=pool.count++;
 if(pool.slot[i]===id)return;
 pool.dirty=true;pool.slot[i]=id;
 const dst=pool.matrix.array;
 // The shadow map uses every transform, including those outside the
 // camera. Swap a displaced caster into the slot vacated by this one.
 if(full&&i!==id)dst.copyWithin(id*16,i*16,i*16+16);
 for(let j=0;j<16;j++)dst[i*16+j]=source.data[id*16+j];
 if(pool.color)for(let j=0;j<3;j++)pool.color.array[i*3+j]=source.cols[id*3+j];
 if(pool.finish)for(let j=0;j<4;j++)pool.finish.array[i*4+j]=source.original[id*4+j]
}
function upload(attr,n){
 if(!attr||!n)return;
 attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
}
export function endPool(pool,full=false){
 const {mesh,matrix,color,finish,count,dirty}=pool;
 mesh.visible=count>0||full;mesh.count=count;
 if(!dirty)return;
 upload(matrix,full?matrix.count:count);
 upload(color,count);upload(finish,count)
}
