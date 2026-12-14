import * as T from 'three';
import {look} from './clay-settings.js';

import {clayField,sheetSize as size,sheets,layerFor} from './materials.js';
export {clayField};

// One WebGL 2 array keeps strokes on separate, repeating mip chains. The
// original thumb sheet doubles as the source for the sky, HUD and panes.
const stride=size*size*4,fields=new Uint8Array(stride*sheets.length);
for(const [i,style] of sheets.entries())fields.set(clayField(style),i*stride);
export const surface=new T.DataTexture(fields.subarray(0,stride),size,size);
const reliefMaps=new T.DataArrayTexture(fields,size,size,sheets.length);
for(const tex of [surface,reliefMaps]){
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true
}
// Local texture frequency, imprint depth, polish and light transmission.
// A single program shades the whole town, even a batch containing many finishes.
export const recipes={
 prop:    [.49,1.06,.54,.16],
 coat:    [.647,.848,.68,.24],
 skin:    [.632,.565,.72,.39],
 ear:     [.64,.64,.61,1],
 fabric:  [.79,.72,.33,.14],
 plaster: [.389,1.14,.23,.09],
 roof:    [.57,.99,.41,.13],
 paving:  [.553,1.05,.32,.08],
 leaf:    [.61,.88,.75,.72],
 petal:   [.7,.86,.67,.94],
 wood:    [.536,.987,.39,.09],
 glaze:   [.58,.39,1.26,.12],
 glass:   [.74,.12,1.46,.3],
 cloud:   [.127,1.28,.28,.61]
};
// Store the integer sheet above the 0..1 transmission term. No second
// instance buffer is needed when colour and finish swap slots during culling.
export const packedRecipes=Object.fromEntries(Object.entries(recipes).map(([name,[x,y,z,w]])=>
 [name,[x,y,z,w+2*sheets.indexOf(layerFor[name]||'thumb')]]));
const detail={value:1},settings={value:new T.Vector4()};
export function tuneClay(){
 settings.value.set(look.depth/100,look.rough/100,look.wax/100,look.shadow/100)
}
tuneClay();
export function clayDetail(quality){
 detail.value=quality==='Eco'?0:quality==='Auto'?.75:1
}
const varyings=`
 varying vec3 vPressed,vSide;
 varying float vHeight,vSheet;
 varying vec4 vClay;
`;
const vertex=`
 mat4 frame=modelMatrix;
 #ifdef USE_INSTANCING
  frame=frame*instanceMatrix;
 #endif
 vec3 stampSize=max(vec3(.0001),vec3(length(frame[0].xyz),length(frame[1].xyz),length(frame[2].xyz)));
 vSide=objectNormal/stampSize;
 vClay=clayRecipe;
 vSheet=floor(vClay.w*.5);
 vClay.w-=vSheet*2.;
 #ifdef STATIC_CLAY
  // Vary pressure and scale at each fixed location. Do not use the instance
  // index, which changes when the camera culls the next building.
  vec3 offset=fract(frame[3].xyz*vec3(1.831,2.353,3.61)+frame[3].zxy*.742);
  vClay.xy*=vec2(.78+.44*offset.y,.72+.46*offset.z);
  vClay.y*=1.-.55*clayTouch.x;
  vClay.z+=.14*clayTouch.x;
  #ifdef USE_INSTANCING_COLOR
   vColor.rgb*=1.-vec3(.347,.421,.413)*clayTouch.y;
  #endif
  vec3 stretch=vec3(.81+.29*offset.x,1.04+.15*offset.y,1.-.12*offset.z);
  vec3 local=position*stampSize*vClay.x*stretch;
  // Alternate tool directions per stone, box and beam, independently
  // of the render order. Preserve the local normal axes of the piece.
  local.xz*=sign(offset.xz-vec2(.5017));
  if(vSheet==4. && stampSize.y>stampSize.x){
   local.xy=local.yx;vSide.xy=vSide.yx;
  }
  vPressed=local+offset;
 #else
  vPressed=position*stampSize*vClay.x;
  // Fingers smooth the front of the face more than the back of the head.
  if(vSheet==1.)vClay.y*=.67+.33*smoothstep(-.86,.23,position.z);
 #endif
 vHeight=(frame*vec4(transformed,1.)).y;
`;
const relief=`
 vec3 axis=abs(normalize(vSide));
 vec3 slope;
 float tone,cavity;
 if(pressLevel<.5){
  // One oblique sample still catches moving light in Eco.
  vec2 uv=vec2(vPressed.x+.58*vPressed.z,vPressed.y-.77*vPressed.z);
  vec4 stamp=texture(pressMap,vec3(uv,vSheet))-.5;
  tone=stamp.b;cavity=stamp.a;
  slope=vec3(stamp.rg,dot(stamp.rg,vec2(.58,-.77)))*.74;
 }else{
  axis*=axis;axis*=axis;
  axis/=max(.0001,dot(axis,vec3(1.)));
  vec4 side=texture(pressMap,vec3(vPressed.zy,vSheet))-.5;
  vec4 top=texture(pressMap,vec3(vPressed.xz+vec2(.37,.16),vSheet))-.5;
  vec4 front=texture(pressMap,vec3(vPressed.xy+vec2(.19,.42),vSheet))-.5;
  tone=dot(vec3(side.b,top.b,front.b),axis);
  cavity=dot(vec3(side.a,top.a,front.a),axis);
  slope=vec3(0.,side.g,side.r)*axis.x+vec3(top.r,0.,top.g)*axis.y+vec3(front.rg,0.)*axis.z;
 }
 vec3 U=dFdx(-vViewPosition),V=dFdy(-vViewPosition);
 vec3 ru=cross(V,normal),rv=cross(normal,U);
 float det=dot(U,ru);
 vec3 bumps=dot(slope,dFdx(vPressed))*ru+dot(slope,dFdy(vPressed))*rv;
 float depth=claySettings.x*vClay.y*(1.-.65*smoothstep(8.,25.,vViewPosition.z));
 float reliefDepth=.791*depth/vClay.x;
 normal=normalize(normal-reliefDepth*sign(det)*bumps/max(abs(det),.00000001));
 diffuseColor.rgb*=1.+tone*(.441+.61*claySettings.y)-max(0.,cavity)*depth*.12;
`;
const finish=`
 vec3 eyeDir=normalize(vViewPosition);
 float facing=clamp(dot(normal,eyeDir),0.,1.);
 float edge=(1.-facing)*(1.-facing);
 float sheen=claySettings.z*vClay.z;
 float roughness=clamp(claySettings.y+.19*(.68-vClay.z)+.22*tone,.05,.98);
 float shine=0.,transmit=0.,rim=0.;
 #if NUM_DIR_LIGHTS > 0
  vec3 lightDir=directionalLights[0].direction;
  vec3 halfDir=normalize(eyeDir+lightDir);
  // A soft orange edge through thin ears, leaves and petals. The
  // secondary rim follows the actual key direction as the clock turns.
  float wrap=smoothstep(-.24,.86,-dot(normal,lightDir));
  float strength=clamp(directionalLights[0].color.r*.44,0.,1.);
  transmit=wrap*(.24+.91*edge)*vClay.w*strength;
  rim=edge*smoothstep(-.28,.63,dot(normal,lightDir))*strength;
  shine=pow(clamp(dot(normal,halfDir),0.,1.),mix(38.,5.,roughness))*(1.-roughness*.77);
 #endif
 vec3 broadLight=sqrt(max(outgoingLight,vec3(.001)));
 float contact=smoothstep(.0,.58,max(0.,vHeight));
 // Reflected terracotta on the underside of pieces, fading out overhead.
 // Directions in the clay shader are in view space, including the normal.
 float down=clamp(-dot(normal,viewMatrix[1].xyz),0.,1.);
 float bounce=down*(1.-smoothstep(.34,3.14,vHeight))*(.16+.84*contact);
 outgoingLight*=mix(vec3(.972,.911,.899),vec3(1.),contact);
 outgoingLight+=broadLight*(vec3(1.,.74,.48)*(.183*shine+.049*edge)*sheen+
                   vec3(1.,.364,.128)*transmit*.513*claySettings.z+
                   vec3(1.,.557,.234)*(.157*rim+.246*bounce));
 // Give unlit recesses a hint of the cooler sky colour.
 outgoingLight+=vec3(.0029,.0019,.0031)*(1.-smoothstep(.0,.36,broadLight.g));
`;

// Three r180's PCFSoft branch has a fixed footprint. Use a small symmetric
// kernel for the sun and let the workshop vary its spread without a recompile.
const filter=`
 #elif defined( SHADOWMAP_TYPE_PCF_SOFT )
  vec2 stepUV=(.555+3.44*claySettings.w)/shadowMapSize;
  vec3 coord=shadowCoord.xyz;
  coord.z-=.000162*claySettings.w;
  vec2 a=stepUV*vec2(.47,.11),b=stepUV*vec2(-.11,.47);
  vec2 c=stepUV*vec2(.55,.78),d=stepUV*vec2(-.78,.55);
  // Three taps for the economy pass. The triangle stays centred
  // as the workshop varies its radius.
  if(pressLevel<.5){
   shadow=(texture2DCompare(shadowMap,coord.xy+a,coord.z)
    +texture2DCompare(shadowMap,coord.xy-a*.5+b*.866,coord.z)
    +texture2DCompare(shadowMap,coord.xy-a*.5-b*.866,coord.z))*(1./3.);
  }else{
  float mid=2.*texture2DCompare(shadowMap,coord.xy,coord.z)
   +texture2DCompare(shadowMap,coord.xy+a,coord.z)+texture2DCompare(shadowMap,coord.xy-a,coord.z)
   +texture2DCompare(shadowMap,coord.xy+b,coord.z)+texture2DCompare(shadowMap,coord.xy-b,coord.z);
  if(pressLevel<.9)shadow=mid*(1./6.);
  else shadow=(mid+texture2DCompare(shadowMap,coord.xy+c,coord.z)+texture2DCompare(shadowMap,coord.xy-c,coord.z)
   +texture2DCompare(shadowMap,coord.xy+d,coord.z)+texture2DCompare(shadowMap,coord.xy-d,coord.z))*.1;
  }
`;
// A lantern only reaches a few metres. Skip its attenuation and lighting
// outside that radius, and over the whole scene in full daylight.
const lights=T.ShaderChunk.lights_fragment_begin.replace(
 /(pointLight = pointLights\[ i \];)([\s\S]+?RE_Direct\( [^;]+;)/,
 `$1
 if(any(greaterThan(pointLight.color,vec3(0.))) &&
    (pointLight.distance<=0. || distance(pointLight.position,geometryPosition)<pointLight.distance)){
  $2
 }`
);
const shadows=T.ShaderChunk.shadowmap_pars_fragment.replace(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)[\s\S]*?(?=#elif defined\( SHADOWMAP_TYPE_VSM \))/,filter);
export function clay(material,recipe='prop'){
 if(material.userData.pressed)return material;
 material.userData.pressed=recipe;
 const batch=recipe==='batch',motion=recipe==='motion';
 if(batch)material.defines={...material.defines,STATIC_CLAY:1};
 material.customProgramCacheKey=()=>batch?'porto-town-8':motion?'porto-motion-9':'porto-pressed-8';
 material.onBeforeCompile=s=>{
  s.uniforms.pressMap={value:reliefMaps};s.uniforms.pressLevel=detail;
  s.uniforms.claySettings=settings;
  if(!batch&&!motion)s.uniforms.clayRecipe={value:new T.Vector4(...packedRecipes[recipe])};
  const attribute=batch?'attribute vec4 clayRecipe; attribute vec2 clayTouch;\n':motion?'attribute vec4 clayRecipe;\n':'uniform vec4 clayRecipe;\n';
  s.vertexShader=varyings+attribute+s.vertexShader.replace('#include <project_vertex>',vertex+'\n#include <project_vertex>');
  s.fragmentShader=varyings+'uniform highp sampler2DArray pressMap; uniform float pressLevel; uniform vec4 claySettings;\n'+s.fragmentShader
   .replace('#include <shadowmap_pars_fragment>',shadows)
   .replace('#include <lights_fragment_begin>',lights)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+relief)
   .replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>');
 };
 return material
}
export function clayMat(options,recipe){return clay(new T.MeshLambertMaterial(options),recipe)}

// Mould the interface with the same stamp field as the models.
export function skin(){
 const c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),data=g.createImageData(size,size),src=surface.image.data;
 for(let i=0;i<src.length;i+=4){
  const h=(src[i]+src[i+1]*.76+src[i+2]-.5*255*2.76);
  data.data[i]=h>0?255:104;data.data[i+1]=h>0?248:43;data.data[i+2]=h>0?216:21;
  data.data[i+3]=Math.min(30,Math.abs(h)*.24)
 }
 // A short, document-local URL avoids repeatedly resolving a large PNG
 // in the styles of moving speech bubbles. The browser owns its lifetime.
 g.putImageData(data,0,0);
 c.toBlob(blob=>{
  const url=blob?URL.createObjectURL(blob):c.toDataURL();
  document.documentElement.style.setProperty('--grain','url("'+url+'")')
 })
}
