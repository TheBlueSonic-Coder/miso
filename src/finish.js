import * as T from 'three';
import {look} from './clay-settings.js';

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
 uniform vec2 span;
 uniform float nearZ,farZ,softness;
 vec3 pointAt(vec2 uv){
  float sampleZ=texture2D(depth,uv).r;
  float z=nearZ*farZ/(farZ-sampleZ*(farZ-nearZ));
  return vec3((uv-.5)*span*z,-z);
 }
 void main(){
  vec3 col=texture2D(colour,tex).rgb;
  vec3 pos=pointAt(tex);
  vec3 du=dFdx(pos),dv=dFdy(pos);
  vec3 N=normalize(cross(du,dv));
  // Silhouette discontinuities give unreliable normals, especially on
  // whiskers. Fade their contribution instead of inking the outline.
  float jump=max(abs(du.z),abs(dv.z))/-pos.z;
  float confidence=1.-smoothstep(.005,.024,jump);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float shade=0.;
  if(pos.z> -32.&&confidence>.001){
   float phi=.7*grain;
   vec2 axis=vec2(cos(phi),sin(phi));
   for(int i=0;i<10;i++){
    float u=float(i)*.111111;
    float radius=(.024+.439*u*u)*(.82+.39*softness);
    vec2 delta=axis*radius/(-pos.z*span);
    vec3 offset=pointAt(tex+delta)-pos;
    float len=max(.001,length(offset));
    shade+=max(0.,(dot(offset,N)-.0026)/len-.054)*(1.-smoothstep(.06,.71,len));
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
   }
   shade=min(.601,shade*(.279-.043*softness))*confidence*(1.-smoothstep(16.,32.,-pos.z));
  }
  col*=1.-shade*vec3(1.013,.981,.864);
  col*=1.019-.366*dot(tex-.5,tex-.5);
  // Soft shoulders preserve a little colour around glazed highlights.
  vec3 high=max(col-.61,vec3(0.));
  col-=high*high*.253;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain-.5)*.008;
 }
`;
const size=new T.Vector2(),span=new T.Vector2(),softness={value:0};
const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
let target;
export function drawClay(renderer,stage,camera,quality){
 if(quality==='Eco'){
  if(target){target.dispose();target=null;screen.children[0].material.dispose();screen.children[0].geometry.dispose();screen.clear()}
  renderer.render(stage,camera);return
 }
 renderer.getDrawingBufferSize(size);
 const w=size.x,h=size.y;
 if(!target){
  target=new T.WebGLRenderTarget(w,h,{
   depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
   samples:Math.min(2,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace
  });
  const uniforms={
   softness,span:{value:span},nearZ:{value:camera.near},farZ:{value:camera.far},
   colour:{value:target.texture},depth:{value:target.depthTexture}
  };
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 }
 softness.value=look.shadow/100;
 target.setSize(w,h);
 const proj=camera.projectionMatrix.elements;
 span.set(2/proj[0],2/proj[5]);
 renderer.setRenderTarget(target);renderer.render(stage,camera);
 renderer.setRenderTarget(null);renderer.render(screen,lens)
}
