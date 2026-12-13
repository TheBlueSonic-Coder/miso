import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {mesh,geo,cos,sin} from './engine.js';
import {cordGeometry} from './sculpt.js';

// Letters pressed one stroke at a time. Coordinates run up from the
// baseline. Bake a whole inscription into one indexed mesh for reuse.
const alphabet={
 L:[.64,[[0,1],[0,.04],[.62,.025]]],
 I:[.33,[[.165,.99],[.165,.02]],[[0,.99],[.33,.99]],[[0,.02],[.33,.02]]],
 M:[.89,[[0,0],[.03,.99],[.45,.42],[.85,1],[.9,.02]]],
 O:[.81,[[.41,1],[.11,.85],[0,.46],[.13,.1],[.44,0],[.74,.17],[.805,.55],[.7,.87],[.41,1]]],
 N:[.74,[[0,.01],[.01,.99],[.72,.01],[.74,1]]]
};
export function lettering(parent,text,colour,x,y,z,width,height){
 const g=geo('letters:'+text,()=>{
  const parts=[];let cursor=0;
  for(const char of text){
   if(char===' '){cursor+=.34;continue}
   const [w,...strokes]=alphabet[char];
   const tilt=.061*sin(5.3*cursor+.6),lift=.039*cos(8*cursor);
   for(const stroke of strokes){
    const pts=stroke.map(([a,b])=>[cursor+a-b*tilt,b+(a-w*.5)*tilt+lift,.029*sin(a*3+cursor*10)]);
    parts.push(cordGeometry(pts,u=>.132+.011*cos(u*7+cursor),Math.max(2,(pts.length-1)*3),8))
   }
   cursor+=w+.37
  }
  const merged=mergeGeometries(parts);
  merged.computeBoundingBox();
  const {min,max}=merged.boundingBox;
  merged.translate(-(min.x+max.x)*.5,-(min.y+max.y)*.5,0);
  merged.scale(1/(max.x-min.x),1/(max.y-min.y),1);
  return merged
 });
 return mesh(parent,g,colour,x,y,z,width,height,height)
}
