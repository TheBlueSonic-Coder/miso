import * as T from 'three';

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
  heights[i]=.38*coarse+.21*soft+.081*fine+.032*grit+.012*bits;
  marble[i]=.5+.33*wash(u,v)+.21*coarse+.12*soft+.14*fine+.13*grit+.19*bits
 }
 // Off-centre nested ovals. Partial overlaps make the impressions look
 // pressed at different angles instead of forming regular concentric dots.
 for(let stamp=0;stamp<20;stamp++){
  const cx=rand()*size,cy=rand()*size,angle=rand()*6.283,rx=58+56*rand(),ry=rx*(.56+rand()*.3);
  const sn=Math.sin(angle),cs=Math.cos(angle),spacing=.71+rand()*.42;
  const intensity=.019+.025*rand();
  for(let j=-112;j<=112;j++)for(let i=-112;i<=112;i++){
   const index=((Math.floor(cy)+j+size)%size)*size+(Math.floor(cx)+i+size)%size;
   const x=(cs*i-sn*j)/rx,y=(sn*i+cs*j)/ry;
   const fade=1-x*x-y*y;if(fade<=0)continue;
   const curve=x+.41+.13*y*y+.065*Math.sin(y*5+.75);
   const radius=Math.sqrt(curve*curve+(y+.13*x*x)**2*.58+.009);
   const phase=radius*rx*spacing+heights[index]*11+3*Math.sin(x*3.3+y*2);
   const press=fade*fade*(3-2*fade);
   const line=Math.sin(phase);
   heights[index]+=press*(intensity*line-.04);
   marble[index]+=press*(.075*line-.024)
  }
 }
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
  const dx=heights[y*size+(x+1)%size]-heights[y*size+(x+size-1)%size];
  const dy=heights[(i+size)%heights.length]-heights[(i+heights.length-size)%heights.length];
  pixels[4*i]=255*sat(.5+dx*6);pixels[4*i+1]=255*sat(.5+dy*6);
  pixels[4*i+2]=255*sat(marble[i]);pixels[4*i+3]=255
 }
 return pixels
}
const surface=new T.DataTexture(clayField(),size,size);
surface.wrapS=surface.wrapT=T.RepeatWrapping;
surface.minFilter=T.LinearMipmapLinearFilter;surface.magFilter=T.LinearFilter;
surface.generateMipmaps=true;surface.needsUpdate=true;
const textureLevel={value:1};
export function clayDetail(quality){
 textureLevel.value=quality==='Eco'?.54:1
}
const vertex=`
 mat4 pressTransform=modelMatrix;
 #ifdef USE_INSTANCING
  pressTransform=pressTransform*instanceMatrix;
 #endif
 vec3 pressScale=vec3(length(pressTransform[0].xyz),length(pressTransform[1].xyz),length(pressTransform[2].xyz));
 vPressed=position*pressScale;
 vSide=objectNormal/max(pressScale,vec3(.0001));
 vHeight=(pressTransform*vec4(transformed,1.)).y;
`;
const relief=`
 if(pressLevel<.75){
  // One projection and no relief derivatives on the low-cost path.
  vec2 grainUV=vec2(vPressed.x+.58*vPressed.z,vPressed.y-.77*vPressed.z);
  diffuseColor.rgb*=1.+(texture2D(pressMap,grainUV*.54).b-.5)*.63;
 }else{
 vec3 planeWeight=abs(normalize(vSide));
 planeWeight*=planeWeight;
 planeWeight*=planeWeight;
 planeWeight/=max(.0001,dot(planeWeight,vec3(1.)));
 vec3 coord=vPressed*.54;
 vec3 across=texture2D(pressMap,coord.zy).rgb-.5;
 vec3 top=texture2D(pressMap,coord.xz+vec2(.37,.16)).rgb-.5;
 vec3 front=texture2D(pressMap,coord.xy+vec2(.19,.42)).rgb-.5;
 float tone=dot(vec3(across.z,top.z,front.z),planeWeight);
 vec3 slope=vec3(0.,across.y,across.x)*planeWeight.x+
            vec3(top.x,0.,top.y)*planeWeight.y+vec3(front.xy,0.)*planeWeight.z;
 vec3 U=dFdx(-vViewPosition),V=dFdy(-vViewPosition);
 vec3 ru=cross(V,normal),rv=cross(normal,U);
 float det=dot(U,ru);
 vec3 reliefGradient=dot(slope,dFdx(vPressed))*ru+dot(slope,dFdy(vPressed))*rv;
 normal=normalize(normal-.82*pressLevel*sign(det)*reliefGradient/max(abs(det),.00000001));
 diffuseColor.rgb*=1.+tone*.94*pressLevel;
 }
`;
const finish=`
 vec3 toEye=normalize(vViewPosition);
 float edge=pow(1.-max(0.,dot(normal,toEye)),3.);
 float shine=pow(max(0.,dot(normal,normalize(toEye+vec3(-.59,.88,.05)))),11.);
 float contact=smoothstep(.0,.63,max(0.,vHeight));
 outgoingLight*=mix(vec3(.86,.78,.73),vec3(1.),contact);
 outgoingLight+=vec3(1.,.77,.58)*(.055*shine+.059*edge)*sqrt(max(outgoingLight,vec3(.003)));
`;
export function clay(material){
 if(material.userData.pressed)return material;
 material.userData.pressed=true;
 material.customProgramCacheKey=()=> 'porto-pressed-5';
 material.onBeforeCompile=s=>{
  s.uniforms.pressMap={value:surface};s.uniforms.pressLevel=textureLevel;
  const vars='varying vec3 vPressed,vSide; varying float vHeight;\n';
  s.vertexShader=vars+s.vertexShader.replace('#include <project_vertex>',vertex+'\n#include <project_vertex>');
  s.fragmentShader=vars+'uniform sampler2D pressMap; uniform float pressLevel;\n'+s.fragmentShader
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+relief)
   .replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>');
 };
 return material
}
export function clayMat(options){return clay(new T.MeshLambertMaterial(options))}

// Mould the interface with the same stamp field as the models.
export function skin(){
 const c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),data=g.createImageData(size,size),src=surface.image.data;
 for(let i=0;i<src.length;i+=4){
  const h=(src[i]+src[i+1]*.76+src[i+2]-.5*255*2.76);
  data.data[i]=h>0?255:104;data.data[i+1]=h>0?248:43;data.data[i+2]=h>0?216:21;
  data.data[i+3]=Math.min(38,Math.abs(h)*.34)
 }
 g.putImageData(data,0,0);document.documentElement.style.setProperty('--grain','url('+c.toDataURL()+')')
}
