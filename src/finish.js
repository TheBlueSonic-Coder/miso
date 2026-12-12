import * as T from 'three';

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
 uniform float nearZ,farZ;
 vec3 pointAt(vec2 uv){
  float sampleZ=texture2D(depth,uv).r;
  float z=nearZ*farZ/(farZ-sampleZ*(farZ-nearZ));
  return vec3((uv-.5)*span*z,-z);
 }
 void main(){
  vec3 col=texture2D(colour,tex).rgb;
  vec3 pos=pointAt(tex);
  vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float shade=0.;
  if(pos.z> -32.){
   float phi=1.78*grain;
   vec2 axis=vec2(cos(phi),sin(phi));
   for(int i=0;i<12;i++){
    float radius=.029+.029*float(i);
    vec2 delta=axis*radius/(-pos.z*span);
    vec3 offset=pointAt(tex+delta)-pos;
    float len=max(.001,length(offset));
    shade+=max(0.,(dot(offset,N)-.003)/len-.065)*(1.-smoothstep(.06,.71,len));
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
   }
   shade=min(.64,shade*.196)*(1.-smoothstep(16.,32.,-pos.z));
  }
  col*=1.-shade*vec3(.88,1.,1.09);
  col*=1.03-.37*dot(tex-.5,tex-.5);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain-.5)*.013;
 }
`;
const size=new T.Vector2(),span=new T.Vector2();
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
   span:{value:span},nearZ:{value:camera.near},farZ:{value:camera.far},
   colour:{value:target.texture},depth:{value:target.depthTexture}
  };
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 }
 target.setSize(w,h);
 const proj=camera.projectionMatrix.elements;
 span.set(2/proj[0],2/proj[5]);
 renderer.setRenderTarget(target);renderer.render(stage,camera);
 renderer.setRenderTarget(null);renderer.render(screen,lens)
}
