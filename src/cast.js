import {T,scene,soft,sun,v,PI,clamp} from './engine.js';
import {terrain,inCove,shoreDistance} from './shore.js';
import {faroLand} from './faro.js';
import {courtLand} from './addresses.js';
import {look} from './clay-settings.js';

// The sun map is cached between changes of light. Project a few soft shapes
// from the animated joints onto the street so the characters still cast
// moving shadows. Raised surfaces use the normal body and paw contacts.
const direction=v(),point=v(),pose=new T.Object3D();
let shapes,spread,elongation;
function shadow(node,radius,localZ=0,localY=0){
 point.set(0,localY,localZ).applyMatrix4(node.matrixWorld);
 point.addScaledVector(direction,point.y-terrain(point.x,point.z));
 const {x,z}=point;
 const height=terrain(x,z);
 const r=radius*(1+spread*(point.y-height)),d=r*elongation;
 // End the projection before the sea wall. The piers have higher decks.
 const isle=z< -54;
 const onSand=isle||inCove(x,z),edge=isle?(faroLand(x,z,.14)?1.94:0):onSand?shoreDistance(x,z):x< -33&&courtLand(x,z,.414)?1.29:Math.min(34-Math.abs(x),16+z,40-z);
 if(edge<.05)return;
 const k=Math.min(1,edge/d);
 pose.position.set(x,height+(isle?.076:.017),z);
 if(onSand){
  pose.rotation.set(-PI/2-Math.atan((terrain(x,z+.08)-terrain(x,z-.08))/.16),0,Math.atan((terrain(x+.08,z)-terrain(x-.08,z))/.16),'ZXY');
  pose.rotateZ(Math.atan2(direction.x,direction.z))
 }else pose.rotation.set(-PI/2,Math.atan2(direction.x,direction.z),0,'YXZ');
 pose.scale.set(2*r*k,2*d*k,1);
 pose.updateMatrix();
 shapes.setMatrixAt(shapes.count++,pose.matrix)
}
export function castShadows(cats,people,customers){
 if(!shapes){
  const capacity=cats.length*5+(people.length+customers.length)*3;
  shapes=new T.InstancedMesh(new T.PlaneGeometry(),soft.clone(),capacity);
  shapes.name='Street shadows';
  shapes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  shapes.frustumCulled=false;
  scene.add(shapes)
 }
 direction.subVectors(sun.target.position,sun.position);
 direction.multiplyScalar(1/Math.max(1,-direction.y));direction.y=0;
 elongation=Math.sqrt(1+direction.lengthSq());
 spread=.049+.00135*look.shadow;
 shapes.material.opacity=clamp((sun.intensity-.29)*.205,.041,.458)*(1-.00229*look.shadow);
 shapes.count=0;
 for(const a of cats)if(a.visible&&!a.base&&!a.hiding&&!a.inBasket&&!a.sailing&&a.y-terrain(a.x,a.z)<1.7){
  const s=a.bodySize;
  shadow(a.torso,.759*s,.38);shadow(a.torso,.736*s,-.23);shadow(a.head,.929*s);
  for(const leg of a.legs)if(leg.b===-1)shadow(leg.lower,.312*s)
 }
 for(const group of [people,customers]){
  for(const p of group)if(p.draw&&p.y-terrain(p.x,p.z)<.08){
   shadow(p.hips,.69);shadow(p.body,.81,0,.58);shadow(p.head,.72)
  }
 }
 shapes.visible=shapes.count>0;shapes.instanceMatrix.needsUpdate=true
}
