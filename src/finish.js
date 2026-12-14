import * as T from 'three';
import {look} from './clay-settings.js';
import {focusPlane,focusStrength} from './focus.js';

// A short-range contact shadow around feet, petals and moulded details.
// Reconstruct positions from depth so no normal buffer or second town draw
// is necessary. The colour pass also keeps the sky and HUD independent.
const vertexShader=`
 varying vec2 tex;
 void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const fragmentShader=`
 varying vec2 tex;
 uniform sampler2D colour,depth;
 uniform vec2 span,pixel;
 uniform vec3 depthOfField;
 uniform float nearZ,farZ,softness;
 uniform bool fast;
 vec3 pointAt(vec2 uv){
  float sampleZ=texture2D(depth,uv).r;
  float z=nearZ*farZ/(farZ-sampleZ*(farZ-nearZ));
  return vec3((uv-.5)*span*z,-z);
 }
 void main(){
  vec3 col=texture2D(colour,tex).rgb;
  // On smaller machines combine antialiasing with this existing pass.
  // Blend across high-contrast edges only. Flat clay keeps its fingerprints.
  if(pixel.x>0.){
   vec3 west=texture2D(colour,tex-vec2(pixel.x,0.)).rgb;
   vec3 east=texture2D(colour,tex+vec2(pixel.x,0.)).rgb;
   vec3 north=texture2D(colour,tex+vec2(0.,pixel.y)).rgb;
   vec3 south=texture2D(colour,tex-vec2(0.,pixel.y)).rgb;
   vec3 luma=vec3(.299,.587,.114);
   vec2 grad=abs(vec2(dot(west-east,luma),dot(north-south,luma)));
   float contrast=max(grad.x,grad.y);
   float diagonals=min(grad.x,grad.y)/max(.001,contrast);
   float amount=smoothstep(.037,.241,contrast)*(.293+.341*diagonals);
   col=mix(col,(west+east+north+south)*.25,amount);
  }
  if(fast){
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   return;
  }
  vec3 pos=pointAt(tex);
  // Background only. Limit the circle of confusion with the actual
  // drawing buffer and reject nearer samples at a silhouette. Colour
  // and depth come from the current frame, so the HUD is never softened.
  float farSide=clamp(1.-depthOfField.z/(-pos.z),0.,1.);
  if(farSide>.031 && depthOfField.x>0.){
   vec3 sum=col*1.641;
   float weight=1.641;
   vec2 aperture=vec2(.965926,.258819);
   for(int j=0;j<4;j++){
    vec2 uv=tex+aperture*depthOfField.xy*farSide;
    float z=-pointAt(uv).z;
    float w=smoothstep(depthOfField.z,depthOfField.z+.637,z);
    sum+=texture2D(colour,uv).rgb*w;
    weight+=w;
    aperture=vec2(-aperture.y,aperture.x);
   }
   col=mix(col,sum/weight,smoothstep(.031,.246,farSide));
  }
  vec3 du=dFdx(pos),dv=dFdy(pos);
  vec3 N=normalize(cross(du,dv));
  // Silhouette discontinuities give unreliable normals, especially on
  // whiskers. Fade their contribution instead of inking the outline.
  float jump=max(abs(du.z),abs(dv.z))/-pos.z;
  float confidence=1.-smoothstep(.005,.024,jump);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float shade=0.;
  if(pos.z> -26.&&confidence>.001){
   vec2 axis=normalize(vec2(1.-.29*grain,.761*grain));
   for(int i=0;i<8;i++){
    float u=float(i)/7.;
    float radius=(.028+.468*u*u)*(.83+.39*softness);
    vec2 delta=axis*radius/(-pos.z*span);
    vec3 offset=pointAt(tex+delta)-pos;
    float len=max(.001,length(offset));
    shade+=max(0.,(dot(offset,N)-.0026)/len-.054)*(1.-smoothstep(.06,.71,len));
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
   }
   shade=min(.561,shade*(.331-.057*softness))*confidence*(1.-smoothstep(13.,26.,-pos.z));
  }
  col*=1.-shade*vec3(.881,.984,1.058);
  col*=1.019-.366*dot(tex-.5,tex-.5);
  // Soft shoulders preserve a little colour around glazed highlights.
  vec3 high=max(col-.61,vec3(0.));
  col-=high*high*.253;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain-.5)*.008;
 }
`;
const size=new T.Vector2(),span=new T.Vector2(),pixel=new T.Vector2(),softness={value:0},depthOfField=new T.Vector3();
const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
let target,aperture=0;
// Compile the one special shoreline material for the actual output
// target while the initial view is on screen. Its first visit can be
// a jump straight from the square, with no approach frames to spare.
let primed=false;
function primeCove(renderer,stage,camera){
 if(primed)return;
 const sand=stage.getObjectByName('Cala dei Limoni');
 if(!sand)return;
 primed=true;
 renderer.initTexture(sand.material.map);
 renderer.compileAsync(sand,camera,stage)
}
export function drawClay(renderer,stage,camera,quality,S,dt){
 // Switching the whole scene to the default framebuffer on the fly
 // recompiles its materials. Auto can keep the same colour target and
 // drop depth effects without stopping the first lap for new shaders.
 const fast=quality==='Eco';
 if(fast&&S.quality!=='Auto'){
  aperture=0;
  if(target){target.dispose();target=null;screen.children[0].material.dispose();screen.children[0].geometry.dispose();screen.clear()}
  renderer.render(stage,camera);primeCove(renderer,stage,camera);return
 }
 renderer.getDrawingBufferSize(size);
 const w=size.x,h=size.y;
 const samples=quality==='High'?Math.min(2,renderer.capabilities.maxSamples):0;
 if(!target){
  target=new T.WebGLRenderTarget(w,h,{
   depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
   samples,colorSpace:T.SRGBColorSpace
  });
  const uniforms={
   fast:{value:false},softness,pixel:{value:pixel},depthOfField:{value:depthOfField},span:{value:span},nearZ:{value:camera.near},farZ:{value:camera.far},
   colour:{value:target.texture},depth:{value:target.depthTexture}
  };
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 }
 const {cat,companion,insideCafe,portrait,focusEnabled}=S;
 screen.children[0].material.uniforms.fast.value=fast;
 aperture=fast?0:focusStrength(aperture,cat,dt,portrait,insideCafe,focusEnabled);
 const radius=aperture*Math.min(2.65,.00211*Math.min(h,w*1.16));
 depthOfField.set(radius/w,radius/h,focusPlane(camera,cat,companion));
 softness.value=look.shadow/100;
 if(target.samples!==samples){
  target.dispose();target.samples=samples
 }
 if(samples)pixel.set(0,0);else pixel.set(1/w,1/h);
 target.setSize(w,h);
 const proj=camera.projectionMatrix.elements;
 span.set(2/proj[0],2/proj[5]);
 renderer.setRenderTarget(target);renderer.render(stage,camera);primeCove(renderer,stage,camera);
 renderer.setRenderTarget(null);renderer.render(screen,lens)
}
