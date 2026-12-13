import * as T from 'three';
import {look} from './clay-settings.js';

// Bake one seamless height field from a handful of thumb presses. Local
// coordinates keep the ridges attached to a walking, turning character.
const size=512;
const sat=x=>Math.max(0,Math.min(1,x));
export function clayField(){
 let seed=80371;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const heights=new Float32Array(size*size),marble=new Float32Array(size*size);
 const pixels=new Uint8Array(size*size*4);
 function noise(n){
  const grid=Float32Array.from({length:n*n},()=>rand()-.5);
  return (u,v)=>{
   const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
   const f=a*a*(3-2*a),g=b*b*(3-2*b),r=i%n,s=(i+1)%n,t=j%n*n,k=(j+1)%n*n;
   return (grid[r+t]*(1-f)+grid[s+t]*f)*(1-g)+(grid[r+k]*(1-f)+grid[s+k]*f)*g
  }
 }
 const smear=noise(5),knead=noise(13),grain=noise(55),tooth=noise(159),wash=noise(3);
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
  const u=x/size,v=y/size;
  const coarse=smear(u,v),soft=knead(u,v),fine=grain(u,v),grit=tooth(u,v),bits=rand()-.5;
  heights[i]=.71*coarse+.386*soft+.071*fine+.011*grit+.0035*bits;
  marble[i]=.5+.33*wash(u,v)+.22*coarse+.122*soft+.089*fine+.072*grit+.088*bits
 }
 // Off-centre nested ovals. Partial overlaps make the impressions look
 // pressed at different angles instead of forming regular concentric dots.
 for(let stamp=0;stamp<53;stamp++){
  const cx=rand()*size,cy=rand()*size,angle=rand()*6.283,rx=29+rand()**1.5*78,ry=rx*(.47+rand()*.4);
  const sn=Math.sin(angle),cs=Math.cos(angle),spacing=.87+rand()*.54;
  const intensity=.016+.022*rand(),reach=Math.ceil(rx);
  for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){
   const index=((Math.floor(cy)+j+size)%size)*size+(Math.floor(cx)+i+size)%size;
   const x=(cs*i-sn*j)/rx,y=(sn*i+cs*j)/ry;
   const fade=1-x*x-y*y;if(fade<=0)continue;
   const curve=x+.41+.13*y*y+.065*Math.sin(y*5+.75);
   const radius=Math.sqrt(curve*curve+(y+.13*x*x)**2*.58+.009);
   const phase=radius*rx*spacing*.71+heights[index]*5+2.2*Math.sin(x*3.3+y*2);
   const press=Math.pow(fade*fade*(3-2*fade),.68);
   const oil=.74+.26*Math.sin(7*y+9*x+stamp);
   const line=Math.sin(phase+.34*Math.cos(16*y-5*x));
   // A shallow bowl with a lip of displaced clay. The breaks in the
   // parallel ridges keep adjacent impressions from looking machined.
   const lip=Math.max(0,1-((fade-.19)*5)**2);
   heights[index]+=.039*lip*lip+press*(2.26*intensity*line*oil-.167);
   marble[index]+=.018*lip+press*(.034*line-.042)
  }
 }
 // A modeller's thumb sometimes smooths over a stamp and drags a short
 // ridge along its edge. Tile the strokes in the same field as the grain.
 for(let stroke=0;stroke<47;stroke++){
  const cx=Math.floor(rand()*size),cy=Math.floor(rand()*size),angle=rand()*6.283;
  const sn=Math.sin(angle),cs=Math.cos(angle),r=12+rand()*53,w=r*(.12+rand()*.32);
  const bend=rand()-.5,base=heights[cy*size+cx];
  for(let j=-70;j<=70;j++)for(let i=-70;i<=70;i++){
   const x=(cs*i-sn*j)/r,y=(sn*i+cs*j)/w+bend*(1-x*x);
   const f=1-x*x-y*y;if(f<=0)continue;
   const k=((cy+j+size)%size)*size+(cx+i+size)%size;
   const pressure=f*f*(3-2*f);
   const drag=Math.sin((y+.06*x*x)*13.5+.34*Math.sin(6*x));
   heights[k]+=pressure*(.136*y-.086+.011*drag+.33*(base-heights[k]));
   marble[k]+=pressure*(.046*y+.024+.014*drag)
  }
 }
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
  const dx=heights[y*size+(x+1)%size]-heights[y*size+(x+size-1)%size];
  const dy=heights[(i+size)%heights.length]-heights[(i+heights.length-size)%heights.length];
  pixels[4*i]=255*sat(.5+dx*6);pixels[4*i+1]=255*sat(.5+dy*6);
  // Separate light-catching relief from tint. Alpha stores local depressions.
  const bowl=heights[y*size+(x+2)%size]+heights[y*size+(x+size-2)%size]
   +heights[(i+2*size)%heights.length]+heights[(i+heights.length-2*size)%heights.length]-4*heights[i];
  pixels[4*i+2]=255*sat(marble[i]);pixels[4*i+3]=255*sat(.5+bowl*2.25)
 }
 return pixels
}
export const surface=new T.DataTexture(clayField(),size,size);
surface.wrapS=surface.wrapT=T.RepeatWrapping;
surface.minFilter=T.LinearMipmapLinearFilter;surface.magFilter=T.LinearFilter;
surface.generateMipmaps=true;surface.needsUpdate=true;
// Local texture frequency, imprint depth, polish and light transmission.
// A single program shades the whole town, even a batch containing many finishes.
export const recipes={
 prop:    [.49,1.06,.54,.16],
 coat:    [.614,.814,.68,.24],
 skin:    [.581,.68,.72,.39],
 ear:     [.64,.64,.61,1],
 fabric:  [.79,.72,.33,.14],
 plaster: [.329,.931,.21,.09],
 roof:    [.57,.99,.41,.13],
 paving:  [.581,.94,.29,.08],
 leaf:    [.61,.88,.75,.72],
 petal:   [.7,.86,.67,.94],
 wood:    [.536,.987,.39,.09],
 glaze:   [.58,.39,1.26,.12],
 glass:   [.74,.12,1.46,.3],
 cloud:   [.116,1.59,.22,.61]
};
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
 varying float vHeight;
 varying vec4 vClay;
`;
const vertex=`
 mat4 frame=modelMatrix;
 #ifdef USE_INSTANCING
  frame=frame*instanceMatrix;
 #endif
 vec3 stampSize=max(vec3(.0001),vec3(length(frame[0].xyz),length(frame[1].xyz),length(frame[2].xyz)));
 vClay=clayRecipe;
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
  vPressed=position*stampSize*vClay.x*stretch+offset;
 #else
  vPressed=position*stampSize*vClay.x;
 #endif
 vSide=objectNormal/stampSize;
 vHeight=(frame*vec4(transformed,1.)).y;
`;
const relief=`
 vec3 axis=abs(normalize(vSide));
 vec3 slope;
 float tone,cavity;
 if(pressLevel<.5){
  // One oblique sample still catches moving light in Eco.
  vec2 uv=vec2(vPressed.x+.58*vPressed.z,vPressed.y-.77*vPressed.z);
  vec4 stamp=texture2D(pressMap,uv)-.5;
  tone=stamp.b;cavity=stamp.a;
  slope=vec3(stamp.rg,dot(stamp.rg,vec2(.58,-.77)))*.74;
 }else{
  axis*=axis;axis*=axis;
  axis/=max(.0001,dot(axis,vec3(1.)));
  vec4 side=texture2D(pressMap,vPressed.zy)-.5;
  vec4 top=texture2D(pressMap,vPressed.xz+vec2(.37,.16))-.5;
  vec4 front=texture2D(pressMap,vPressed.xy+vec2(.19,.42))-.5;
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
 const batch=recipe==='batch';
 if(batch)material.defines={...material.defines,STATIC_CLAY:1};
 material.customProgramCacheKey=()=>batch?'porto-town-7':'porto-pressed-7';
 material.onBeforeCompile=s=>{
  s.uniforms.pressMap={value:surface};s.uniforms.pressLevel=detail;
  s.uniforms.claySettings=settings;
  if(!batch)s.uniforms.clayRecipe={value:new T.Vector4(...recipes[recipe])};
  const attribute=batch?'attribute vec4 clayRecipe; attribute vec2 clayTouch;\n':'uniform vec4 clayRecipe;\n';
  s.vertexShader=varyings+attribute+s.vertexShader.replace('#include <project_vertex>',vertex+'\n#include <project_vertex>');
  s.fragmentShader=varyings+'uniform sampler2D pressMap; uniform float pressLevel; uniform vec4 claySettings;\n'+s.fragmentShader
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
 g.putImageData(data,0,0);document.documentElement.style.setProperty('--grain','url('+c.toDataURL()+')')
}
