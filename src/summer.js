import {T,scene,town,renderer,camera,sun,hemisphere,group,cyl,orb,plane,line,painted,v,PI,TAU,sin,cos,lerp,clamp} from './engine.js';
import {look,temperature} from './clay-settings.js';

// Values are in simulated hours. Midnight wraps without a jump in the sky.
export const dayLength=720;
export function advanceClock(S,delta){
 if(S.still)return;
 const elapsed=S.hour+24*delta/dayLength;
 S.day+=Math.floor(elapsed/24);S.hour=elapsed%24;
}
export function skipTo(S,h){
 if(h<=S.hour)S.day++;
 S.hour=h;
}
export function timeText(hour){
 const m=Math.floor(hour*60);
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
export function period(h){return h<5.3||h>=21.2?'Night':h<7.2?'Sunrise':h<12?'Morning':h<18?'Afternoon':'Sunset'}
const ramp=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function daylight(h){
 const angle=(h-5.66)*PI/14.75;
 const day=ramp(4.92,7.1,h)*ramp(21.19,18.82,h);
 const warm=ramp(4.84,5.82,h)*ramp(8.14,5.97,h)+ramp(16.28,19.98,h)*ramp(21.62,20.16,h);
 const night=1-ramp(5,6.35,h)*ramp(21.05,19.22,h);
 const a=(h<12?h+24:h)-20.5;
 return {day,warm,night,sun:v(.228*cos(angle),sin(angle)*.95,-.88+.53*sin(angle)).normalize(),
  moon:v(.122*cos(a*PI/9),.265*sin(a*PI/9)+.015,-.98).normalize()}
}
const uni={uDay:{value:1},uGold:{value:0},uNight:{value:0},uSun:{value:v()},uMoon:{value:v()},time:{value:0},uWarm:{value:0}};
const header=`varying vec3 wp;
 uniform float uDay,uGold,uNight,time,uWarm;
 uniform vec3 uSun,uMoon;
 vec3 blendSky(vec3 morning,vec3 dusk,vec3 night){
   return mix(mix(night,morning,uDay),dusk,uGold);
 }
 vec3 haze(){return blendSky(vec3(.78,.917,1.),vec3(1.,.647,.423),vec3(.157,.24,.424));}
`;
const skySource=header+`
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){
   vec3 p=normalize(wp);
   float h=p.y;
   vec3 low=blendSky(vec3(.35,.786,.996),vec3(.97,.45,.493),vec3(.106,.163,.352));
   vec3 high=blendSky(vec3(.07,.456,.917),vec3(.31,.298,.617),vec3(.025,.033,.165));
   vec3 col=mix(mix(haze(),low,smoothstep(-.04,.21,h)),high,smoothstep(.1,.58,h));
   float d=distance(p,uSun);
   float m=distance(p,uMoon);
   vec3 rose=mix(vec3(.998,.68,.276),vec3(.846,.259,.414),smoothstep(-.035,.276,h));
   col=mix(col,rose,uGold*.9);
   col+=vec3(.235,.197,.014)*uGold*exp(-4.*d);
   vec2 brush=p.xy*vec2(980.,1300.)+p.z*500.;
   col+=(hash(floor(brush))-.5)*.022+.012*sin(p.y*248.+sin(p.x*63.)+p.z*145.);
   col+=vec3(1.,.87,.52)*exp(-12.*d)*.34;
   col=mix(col,vec3(1.,1.,.834),1.-smoothstep(.064,.066,d));
   if(uNight>.001){
     vec2 uv=vec2(atan(p.x,p.z)*.159155+.5,asin(clamp(h,-1.,1.))*.31831+.5)*vec2(540.,270.);
     vec2 cell=floor(uv);
     float key=hash(cell);
     vec2 off=fract(uv)-vec2(.21+.57*hash(cell+1.),.2+.56*hash(cell-2.));
     float s=1.-smoothstep(.01,.078+.105*hash(cell+4.),length(off));
     col+=vec3(.98,.96,.82)*s*step(.934,key)*(.69+.26*sin(time*1.6+key*605.))*smoothstep(.025,.22,h)*uNight;
     col+=vec3(.32,.413,.62)*exp(-10.*m)*uNight;
     col=mix(col,vec3(1.,.97,.846),uNight*(1.-smoothstep(.046,.048,m)));
     vec2 q=p.xy-uMoon.xy;
     float crater=1.-smoothstep(.007,.009,length(q-vec2(.019,.013)));
     crater+=1.-smoothstep(.004,.006,length(q+vec2(.016,.019)));
     col-=.069*crater*step(m,.046)*uNight;
   }
   col+=uWarm*vec3(.11,.019,-.09);
   gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
   #include <colorspace_fragment>
 }`;
const seaSource=header+`
 void main(){
  vec2 delta=wp.xz-cameraPosition.xz;
  float f=distance(wp.xz,vec2(0.,12.));
  float d=length(delta);
  float rip=sin(wp.z*4.+sin(wp.x*2.+time*.8)+time)*sin(wp.x*.4+wp.z*1.3+time*.7);
  vec3 nearC=blendSky(vec3(.12,.83,.83),vec3(.392,.496,.624),vec3(.037,.32,.423));
  vec3 farC=blendSky(vec3(.025,.48,.797),vec3(.37,.29,.539),vec3(.048,.104,.302));
  vec3 col=mix(nearC,farC,smoothstep(27.,66.,f+rip*2.));
  col+=(vec3(.044,.066,.047)*rip+smoothstep(.87,1.,rip)*.26)*(.53+.47*uDay);
  vec2 eye=normalize(delta);
  float b=pow(max(dot(eye,normalize(uSun.xz)),0.),43.)*uGold;
  float m=pow(max(dot(eye,normalize(uMoon.xz)),0.),92.)*uNight;
  float streak=.27+.22*rip+.63*smoothstep(.412,.84,rip);
  col+=(b*vec3(1.,.598,.212)+m*vec3(.54,.69,.846))*streak;
  col+=uWarm*vec3(.09,.022,-.058);
  gl_FragColor=vec4(pow(max(mix(col,haze(),smoothstep(50.,170.,d)),vec3(0.)),vec3(2.2)),1.);
  #include <colorspace_fragment>
 }`;
let sky;
export function makeSky(){
 const end='gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const start='varying vec3 wp;void main(){wp=';
 sky=new T.Mesh(new T.SphereGeometry(265,40,32),new T.ShaderMaterial({uniforms:uni,side:T.BackSide,depthWrite:false,vertexShader:start+'position;'+end,fragmentShader:skySource}));
 const water=new T.Mesh(new T.PlaneGeometry(430,430),new T.ShaderMaterial({uniforms:uni,vertexShader:start+'(modelMatrix*vec4(position,1.)).xyz;'+end,fragmentShader:seaSource}));
 water.rotation.x=-PI/2;water.position.y=-.86;
 // Let the depth buffer reject sky and waves hidden behind opaque scenery.
 water.renderOrder=900;sky.renderOrder=1000;
 scene.add(sky,water)
}
const material=color=>new T.MeshLambertMaterial({color,emissive:0x010101});
export const panes=[material(0x588697),material(0x588697),material(0x487e89)],lantern=material(0xffeab2),beacon=material(0xffdf9a);
const haze=painted(128,(g,n)=>{
 const r=g.createRadialGradient(64,64,0,64,64,64);
 for(const [at,a] of [[0,1],[.24,.63],[.66,.178],[1,0]])r.addColorStop(at,'rgba(255,219,136,'+a+')');
 g.fillStyle=r;g.fillRect(0,0,n,n)
});
const shine=new T.MeshBasicMaterial({map:haze,color:0xffbd6b,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const pool=new T.MeshBasicMaterial({map:haze,color:0xffb75e,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const glows=group(scene),bulbs=[],pools=[];
let gleam;
const transform=new T.Matrix4();
function drawLights(){
 // Each bulb keeps its own position and scale. The additive sprites share
 // a single camera-facing draw, and the floor pools use one static buffer.
 if(!gleam){
  const quad=new T.PlaneGeometry();
  gleam=new T.InstancedMesh(quad,shine,bulbs.length);
  gleam.instanceMatrix.setUsage(T.DynamicDrawUsage);gleam.frustumCulled=false;
  const puddles=new T.InstancedMesh(quad,pool,pools.length);
  pools.forEach((matrix,i)=>puddles.setMatrixAt(i,matrix));
  glows.add(gleam,puddles)
 }
 for(let i=0;i<bulbs.length;i++){
  const {position,scale}=bulbs[i];
  gleam.setMatrixAt(i,transform.compose(position,camera.quaternion,scale))
 }
 gleam.instanceMatrix.needsUpdate=true
}
export function halo(x,y,z,size,ground=0){
 bulbs.push({position:v(x,y,z),scale:v(size,size,1)});
 if(ground)pools.push(new T.Matrix4().makeRotationX(-PI/2).scale(v(ground,ground,1)).setPosition(x,.035,z))
}
export function stringLights(x,z,xx,zz,y,n=9,sag=3.147){
 const at=u=>[lerp(x,xx,u),y-sag*u*(1-u),lerp(z,zz,u)];
 for(let i=0;i<n;i++){
  line(town,0x483535,at(i/n),at((i+1)/n),.037);
  const [a,b,c]=at((i+.5)/n);
  cyl(town,0x353044,a,b-.081,c,.054,.074,.157,9);
  orb(town,lantern,a,b-.213,c,.122,.143,.121,12);
  halo(a,b-.22,c,1.211)
 }
}
const lights=[];
const fill=new T.DirectionalLight(0xffe2d6,0);scene.add(fill,fill.target);
export function evening(){
 stringLights(-5.25,5.94,5.94,5.53,4.576,13);
 stringLights(4.283,6.245,4.269,-.953,2.713,8,.308);
 stringLights(-4.9,-9.8,7.24,-10.9,4.77,15);
 stringLights(-30.8,3.18,-17.5,3.27,4.25,16);
 for(let [x,z,y,strength] of [[3.96,3.14,2.3,7.66],[-4.19,5.68,2.74,6.83],[3.29,-2.24,2.93,6.87]]){
  const l=new T.PointLight(0xffab52,.01,7.2,1.58);l.position.set(x,y,z);scene.add(l);lights.push({l,strength})
 }
}
const color=n=>new T.Color(n),peach=color('#ffcb9f'),periwinkle=color('#b0cbff');
const palette=[['#c5e5fb','#ffbea6','#414375'],['#fff7ff','#ffbacc','#9db6ff'],['#ffd1ad','#ff996f','#9a77a0'],['#ffebc9','#ffb857','#c3d5ff']].map(p=>p.map(color));
// The light skims across the square as the sun approaches the harbour.
// Bound the shadow length for the playable streets and ease into moonlight.
// Use a fixed time within each half-hour, including after a clock skip.
export function keyDirection(h){
 const {sun,moon,night,warm}=daylight(h);
 const dusk=ramp(.49,.98,night);
 const key=v(sun.x*(1.64+.17*warm),Math.max(.584,sun.y),sun.z*.874);
 return key.lerp(v(moon.x*2,.714+Math.max(0,moon.y),-.79),dusk).normalize()
}
let lastSun=-1;
export function updateSky(h,t){
 const {day,warm,night,sun:dir,moon}=daylight(h);
 uni.time.value=t;uni.uSun.value.copy(dir);uni.uMoon.value.copy(moon);
 uni.uDay.value=day;uni.uGold.value=warm;uni.uNight.value=night;
 sky.position.copy(camera.position);
 const mix=(c,[d,w,n])=>c.copy(n).lerp(d,day).lerp(w,warm);
 mix(scene.fog.color,palette[0]);mix(hemisphere.color,palette[1]);mix(hemisphere.groundColor,palette[2]);mix(sun.color,palette[3]);
 const brightness=look.sun/100;
 uni.uWarm.value=look.warm/100;
 temperature(hemisphere.color,.85);temperature(hemisphere.groundColor,.67);
 temperature(sun.color);temperature(scene.fog.color,.49);
 hemisphere.intensity=lerp(.956,1.398,day)+warm*.237;
 fill.position.set(-.813,.532,.94);
 fill.color.setHex(0xfff1df).lerp(peach,warm*.587).lerp(periwinkle,night*.478);
 temperature(fill.color,.59);
 fill.intensity=(.97*day+1.197*warm+.828*night)*(.66+.34*brightness);
 sun.intensity=(lerp(.925,2.419,day)+warm*.835)*brightness;
 sun.shadow.intensity=1.-look.shadow*.00155;
 // Refresh the complete town shadow map only on appreciable changes of light.
 const step=Math.floor(h*2);
 if(step!==lastSun){
  lastSun=step;
  sun.position.copy(sun.target.position).addScaledVector(keyDirection((step+.5)/2),63);
  renderer.shadowMap.needsUpdate=true
 }
 panes[0].emissive.setHex(0xffa53d).multiplyScalar(night*.99);
 panes[1].emissive.setHex(0xffc65e).multiplyScalar(night*.65);
 panes[2].emissive.setHex(0xff993c).multiplyScalar(night*1.02);
 const lamps=Math.min(1,night+.61*warm);
 lantern.emissive.setHex(0xffad27).multiplyScalar(lamps*1.02);
 beacon.emissive.setHex(0xffe894).multiplyScalar(night*(.78+.67*Math.pow(.5+.5*sin(1.4*t),12)));
 shine.opacity=lamps*.314;pool.opacity=lamps*.438;glows.visible=lamps>.008;
 if(glows.visible)drawLights();
 for(const {l,strength} of lights)l.intensity=lamps*strength*(.704+.262*night)
}
