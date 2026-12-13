import {Vector3} from 'three';

// Keep this device preference independent of stories, imports and the six
// material dials. Failed storage still allows changes during this session.
export const focusKey='porto-miao-clay-focus-1';
export function readFocus(){
 try{return localStorage.getItem(focusKey)!=='off'}catch{return true}
}
export function saveFocus(enabled){
 try{localStorage.setItem(focusKey,enabled?'on':'off');return true}catch{return false}
}
// V or Face camera is an explicit request. Leave free exploration alone.
// Reserve space for whiskers on tall phones, and for the square behind
// a seated cat. The stored zoom adjustment survives a device rotation.
export function portraitFrame(aspect,seated,size=1){
 const tall=aspect<1,scale=Math.min(1.09,Math.max(.88,size));
 const room=tall?Math.min(5.12,Math.max(3.79,.93+1.43/aspect)):3.51;
 return {
  zoom:scale*(seated?(tall?Math.max(4.23,room):6.75):room),
  pitch:seated?(tall?.104:.098):tall?.102:.087,
  turn:seated?(tall?.073:-.147):tall?-.127:-.228,
  offset:seated&&!tall?.134*Math.min(1,2*(aspect-1)):0,
  lift:scale*(seated?(tall?1.03:1.633):tall?.857:.852)
 }
}
const head=new Vector3(),nearby=new Vector3();
function eyeDepth(camera,point){
 return -point.applyMatrix4(camera.matrixWorldInverse).z
}
export function focusPlane(camera,cat,companion){
 // The camera can swing beside the cat or be pushed in by a wall. Use
 // camera-space depth, not the zoom setting or distance along the ground.
 const eye=eyeDepth(camera,cat.head.getWorldPosition(head));
 const torso=eyeDepth(camera,head.copy(cat.root.position));
 let end=Math.max(eye,torso)+2.113;
 if(companion?.visible&&companion.root.position.distanceToSquared(cat.root.position)<26){
  end=Math.max(end,eyeDepth(camera,companion.head.getWorldPosition(nearby))+.88)
 }
 return Math.max(2.65,end)
}
export function focusStrength(previous,cat,elapsed,portrait,indoors,enabled){
 // Snap back to a clear picture as movement begins. Ease the focus in
 // only when there is time to admire a spot. No refocusing on a rooftop.
 if(!enabled||cat.speed>.3||Math.abs(cat.vy)>.11||cat.route||cat.climb||cat.y>4||cat.crouch>.08)return 0;
 const amount=(portrait?1.16:cat.trick||cat.sleeping||cat.hiding?1:.756)*(indoors?.722:1);
 return previous+(amount-previous)*(1-Math.exp(-elapsed*5.6))
}
