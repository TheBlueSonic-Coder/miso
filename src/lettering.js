import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {mesh,geo,cos,sin} from './engine.js';
import {cordGeometry} from './sculpt.js';

// Letters pressed one stroke at a time. Coordinates run up from the
// baseline. Bake a whole inscription into one indexed mesh for reuse.
const alphabet={
 d:[.67,[[.586,1.044],[.564,.33],[.64,.009]],[[.55,.39],[.436,.64],[.147,.619],[.014,.29],[.121,.043],[.332,.009],[.56,.24]]],
 i:[.29,[[.138,.635],[.123,.29],[.168,.006]],[[.139,1.04],[.141,1.005]]],
 n:[.66,[[.056,.672],[.043,.032]],[[.054,.431],[.261,.685],[.541,.631],[.622,.301],[.61,.039]]],
 m:[1.04,[[.031,.69],[.046,.025]],[[.062,.446],[.219,.664],[.412,.629],[.493,.403],[.484,.03]],[[.506,.431],[.734,.69],[.964,.557],[.992,.011]]],
 C:[.76,[[.76,.87],[.48,1],[.11,.85],[0,.46],[.16,.09],[.46,0],[.74,.14]]],
 a:[.59,[[.56,.39],[.44,.67],[.16,.65],[0,.31],[.13,.028],[.43,.04],[.56,.27]],[[.6,.68],[.59,.29],[.65,.01]]],
 f:[.48,[[.19,-.16],[.17,.88],[.245,1.062],[.413,1.117],[.525,1.071]],[[0,.619],[.434,.62]]],
 è:[.63,[[0,.337],[.618,.34],[.562,.564],[.329,.684],[.07,.563],[0,.291],[.183,.04],[.439,0],[.618,.079]],[[.151,1.104],[.313,.953]]],
 S:[.7,[[.646,.891],[.377,1],[.084,.9],[.046,.661],[.281,.521],[.605,.407],[.684,.191],[.489,.017],[.204,.02],[.0,.122]]],
 o:[.629,[[.33,.69],[.088,.582],[0,.331],[.134,.075],[.33,0],[.557,.107],[.627,.352],[.531,.609],[.33,.69]]],
 l:[.173,[[.044,1.079],[.042,.169],[.168,0]]],
 e:[.63,[[0,.337],[.618,.34],[.562,.564],[.329,.684],[.07,.563],[0,.291],[.183,.04],[.439,0],[.618,.079]]],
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
   if(char===' '){cursor+=.573;continue}
   const [w,...strokes]=alphabet[char];
   const tilt=.061*sin(5.3*cursor+.6),lift=.039*cos(8*cursor);
   for(const stroke of strokes){
    const pts=stroke.map(([a,b])=>[cursor+a-b*tilt,b+(a-w*.5)*tilt+lift,.029*sin(a*3+cursor*10)]);
    parts.push(cordGeometry(pts,u=>(char===char.toUpperCase()?.132:.108)+.011*cos(u*7+cursor),Math.max(2,(pts.length-1)*3),8))
   }
   cursor+=w+(char===char.toUpperCase()?.37:.332)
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
