import {T,scene,camera} from './engine.js';
import {clayMat,packedRecipes} from './clay.js';

// Keep the original animation hierarchies, including hidden feather groups.
// A moving object must never leave a frozen shadow in the half-hour town map.
export const moving=new T.Group();
const draws=[],clip=new T.Matrix4(),view=new T.Frustum();
export function prepareMotion(){
 const batches=new Map();
 moving.traverse(m=>{
  if(!m.isMesh)return;
  const finish=m.material.userData.pressed;
  if(finish&&!packedRecipes[finish])throw Error('Unknown moving clay finish '+finish);
  const key=m.geometry.id+':'+(finish?'pressed':m.material.id);
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(m)
 });
 for(const list of batches.values()){
  const {geometry:source,material}=list[0],finish=material.userData.pressed;
  // Some clay pieces share a shape but use different materials. Repeat
  // their recipe beside the colour, keeping the stamp in object space.
  let geometry=source,style=material;
  const mixed=finish&&list.some(m=>m.material.userData.pressed!==finish);
  if(mixed){
   geometry=new T.BufferGeometry();geometry.setIndex(source.index);
   for(const [key,attr] of Object.entries(source.attributes))geometry.setAttribute(key,attr);
   const attr=new T.InstancedBufferAttribute(new Float32Array(4*list.length),4);
   geometry.setAttribute('clayRecipe',attr.setUsage(T.DynamicDrawUsage));
   for(const m of list)m.userData.press=packedRecipes[m.material.userData.pressed]
  }
  if(finish)style=clayMat({},mixed?'motion':finish);
  const obj=new T.InstancedMesh(geometry,style,list.length);
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
  obj.receiveShadow=true;obj.frustumCulled=false;
  if(finish){
   obj.setColorAt(0,material.color);obj.instanceColor.setUsage(T.DynamicDrawUsage)
  }
  for(const m of list)m.userData.batch=obj;
  draws.push(obj);scene.add(obj)
 }
}
function submit(m){
 const obj=m.userData.batch;
 if(!obj||!m.scale.x||!view.intersectsObject(m))return;
 if(obj.instanceColor)obj.setColorAt(obj.count,m.material.color);
 if(m.userData.press)obj.geometry.attributes.clayRecipe.setXYZW(obj.count,...m.userData.press);
 obj.setMatrixAt(obj.count++,m.matrixWorld)
}
// Traverse visible branches once. A resting flock or distant beach should
// not update hundreds of hidden transforms. Recompute on the first frame back.
function drawBranch(node){
 if(!node.visible)return;
 if(node.userData.bounds&&!view.intersectsBox(node.userData.bounds))return;
 if(node.matrixAutoUpdate)node.updateMatrix();
 if(node.parent)node.matrixWorld.multiplyMatrices(node.parent.matrixWorld,node.matrix);
 else node.matrixWorld.copy(node.matrix);
 if(node.isMesh)submit(node);
 for(const c of node.children)drawBranch(c)
}
export function drawMotion(){
 view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(const obj of draws)obj.count=0;
 drawBranch(moving);
 for(const obj of draws){
  obj.visible=obj.count>0;
  if(!obj.visible)continue;
  for(const a of [obj.instanceMatrix,obj.geometry.attributes.clayRecipe,obj.instanceColor]){
   if(!a)continue;
   a.clearUpdateRanges();a.addUpdateRange(0,obj.count*a.itemSize);a.needsUpdate=true
  }
 }
}
