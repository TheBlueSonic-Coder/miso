import * as T from 'three';

// Register a second silhouette once per shared shape. The radius-to-distance
// ratio works for both small details and scaled-up versions on the same street.
const shapes=new WeakMap();
export function atDistance(near,far,ratio=.022){
 shapes.set(near,{far,ratio});
 return near
}
export const distantShape=geometry=>shapes.get(geometry);
export function softSphere(n){
 const near=new T.SphereGeometry(1,n,Math.max(6,n*.65|0));
 if(n>=8&&n<=12)atDistance(near,new T.SphereGeometry(1,6,4),.021);
 return near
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
