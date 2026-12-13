import {T,scene,camera} from './engine.js';
import {clayMat} from './clay.js';

// Keep the original animation hierarchies, including hidden feather groups.
// A moving object must never leave a frozen shadow in the half-hour town map.
export const moving=new T.Group();
const draws=[],clip=new T.Matrix4(),view=new T.Frustum();
export function prepareMotion(){
 const batches=new Map();
 moving.traverse(m=>{
  if(!m.isMesh)return;
  const finish=m.material.userData.pressed;
  const key=m.geometry.id+':'+(finish||m.material.id);
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(m)
 });
 for(const list of batches.values()){
  const {geometry,material}=list[0],finish=material.userData.pressed;
  const obj=new T.InstancedMesh(geometry,finish?clayMat({},finish):material,list.length);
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
 obj.setMatrixAt(obj.count++,m.matrixWorld)
}
export function drawMotion(){
 view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 moving.updateMatrixWorld();
 for(const obj of draws)obj.count=0;
 moving.traverseVisible(submit);
 for(const obj of draws){
  obj.visible=obj.count>0;
  if(!obj.visible)continue;
  obj.instanceMatrix.needsUpdate=true;
  if(obj.instanceColor)obj.instanceColor.needsUpdate=true
 }
}
