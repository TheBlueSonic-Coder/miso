import {T,scene,soft,sun,v,PI,clamp} from './engine.js';
import {look} from './clay-settings.js';

// The sun map is cached between changes of light. Project a few soft shapes
// from the animated joints onto the street so the characters still cast
// moving shadows. Raised surfaces use the normal body and paw contacts.
const direction=v(),point=v(),pose=new T.Object3D();
let shapes,spread,elongation;
function shadow(node,radius,localZ=0,localY=0){
 point.set(0,localY,localZ).applyMatrix4(node.matrixWorld);
 point.addScaledVector(direction,point.y);
 const {x,z}=point;
 const r=radius*(1+spread*point.y),d=r*elongation;
 // End the projection before the sea wall. The piers have higher decks.
 const edge=Math.min(34-Math.abs(x),16+z,40-z);
 if(edge<.05)return;
 const k=Math.min(1,edge/d);
 pose.position.set(x,.017,z);pose.scale.set(2*r*k,2*d*k,1);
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
 pose.rotation.set(-PI/2,Math.atan2(direction.x,direction.z),0,'YXZ');
 elongation=Math.sqrt(1+direction.lengthSq());
 spread=.033+.00142*look.shadow;
 shapes.material.opacity=clamp((sun.intensity-.29)*.171,.041,.395)*(1-.00228*look.shadow);
 shapes.count=0;
 for(const a of cats)if(a.visible&&!a.base&&!a.hiding&&a.y<1.7){
  const s=a.bodySize;
  shadow(a.torso,.714*s,.38);shadow(a.torso,.694*s,-.23);shadow(a.head,.941*s);
  for(const leg of a.legs)if(leg.b===-1)shadow(leg.lower,.312*s)
 }
 for(const group of [people,customers]){
  for(const p of group)if(p.draw&&p.y<.08){
   shadow(p.hips,.69);shadow(p.body,.81,0,.58);shadow(p.head,.72)
  }
 }
 shapes.visible=shapes.count>0;shapes.instanceMatrix.needsUpdate=true
}
