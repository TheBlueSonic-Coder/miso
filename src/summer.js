import {terrain} from './shore.js';
import {T,scene,town,renderer,camera,sun,hemisphere,group,overheadGroup,cyl,orb,plane,line,painted,v,PI,TAU,sin,cos,lerp,clamp} from './engine.js';
import {look,temperature} from './clay-settings.js';
import {surface} from './clay.js';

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
 const sun=v(.228*cos(angle),sin(angle)*.95,-.88+.53*sin(angle)).normalize();
 // The bright solar disc has radius .066 in sky space. Let twilight
 // and the first stars begin before its rim sets, then reveal the moon.
 const moonlight=night*ramp(-.08,-.158,sun.y);
 return {day,warm,night,sun,moonlight,
  moon:v(.122*cos(a*PI/9),.265*sin(a*PI/9)+.015,-.98).normalize()}
}
export const seaLight={palm:{value:surface},pressure:{value:1},uDay:{value:1},uGold:{value:0},uNight:{value:0},uMoonlight:{value:0},uSun:{value:v()},uMoon:{value:v()},time:{value:0},uWarm:{value:0}};
const uni=seaLight;
const weather=`
 uniform float uDay,uGold,uNight,uMoonlight,time,uWarm;
 uniform vec3 uSun,uMoon;
 uniform sampler2D palm;
 uniform float pressure;
 vec3 blendSky(vec3 morning,vec3 dusk,vec3 night){
   return mix(mix(night,morning,uDay),dusk,uGold);
 }
 vec3 haze(){return blendSky(vec3(.78,.917,1.),vec3(1.,.647,.423),vec3(.157,.24,.424));}
`;
const header='varying vec3 wp;\n'+weather;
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
   // Broad pigment bands blend into a textured, gently rubbed sky.
   vec2 uv=vec2(p.x-.507*p.z,h+.149*p.z);
   vec4 clay=texture2D(palm,uv*vec2(2.115,3.445))-.5;
   vec4 drag=texture2D(palm,uv*vec2(1.633,3.691)+clay.bb*.052)-.5;
   float horizon=h+.062*drag.b+.033*clay.b+.021*sin(9.*p.x+5.*p.z);
   vec3 rose=mix(vec3(1.,.717,.276),vec3(.959,.374,.469),smoothstep(.016,.217,horizon));
   rose=mix(rose,vec3(.474,.323,.658),smoothstep(.167,.416,horizon));
   col=mix(col,rose,uGold*.934);
   col+=vec3(.222,.186,.054)*uGold*exp(-4.4*d);
   float fleck=hash(floor(uv*vec2(1500.,1600.)))-.5;
   float thumb=dot(clay.rg,vec2(-.055,.092))+dot(drag.rg,vec2(.037,.068));
   col+=(thumb*pressure*.275+.136*clay.b+.122*drag.b+.018*fleck)*(.4+.6*max(uGold,uDay));
   col+=vec3(1.,.87,.52)*exp(-12.*d)*.34;
   col=mix(col,vec3(1.,1.,.834),1.-smoothstep(.064,.066,d));
   if(uNight>.001){
     vec2 uv=vec2(atan(p.x,p.z)*.159155+.5,asin(clamp(h,-1.,1.))*.31831+.5)*vec2(540.,270.);
     vec2 cell=floor(uv);
     float key=hash(cell);
     vec2 off=fract(uv)-vec2(.21+.57*hash(cell+1.),.2+.56*hash(cell-2.));
     float s=1.-smoothstep(.01,.078+.105*hash(cell+4.),length(off));
     col+=vec3(.98,.96,.82)*s*step(.934,key)*(.69+.26*sin(time*1.6+key*605.))*smoothstep(.025,.22,h)*uNight;
     col+=vec3(.32,.413,.62)*exp(-10.*m)*uMoonlight;
     col=mix(col,vec3(1.,.97,.846),uMoonlight*(1.-smoothstep(.046,.048,m)));
     vec2 q=p.xy-uMoon.xy;
     float crater=1.-smoothstep(.007,.009,length(q-vec2(.019,.013)));
     crater+=1.-smoothstep(.004,.006,length(q+vec2(.016,.019)));
     col-=.069*crater*step(m,.046)*uMoonlight;
   }
   col+=uWarm*vec3(.11,.019,-.09);
   gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
   #include <colorspace_fragment>
 }`;
export const seaColour=weather+`
 vec3 seaAt(vec3 wp){
  vec2 delta=wp.xz-cameraPosition.xz;
  float f=distance(wp.xz,vec2(0.,12.));
  float d=length(delta);
  // The surface consists of broad, rolled blue strips. Fade the crests
  // at grazing angles before they become a flashing one-pixel line.
  vec4 stamp=texture2D(palm,wp.xz*vec2(.098,.287)+time*vec2(.003,-.013))-.5;
  // Bend neighbouring wave fronts at different rates around the cape.
  // Break up the rows of regular highlights in a long view from the sand.
  float channel=1.-smoothstep(-54.,-9.,wp.z);
  float gulf=max(channel,smoothstep(20.,45.,wp.z)*smoothstep(-19.,5.,wp.x));
  float curl=gulf*(sin(wp.x*.453+wp.z*.597-time*.574)+.652*sin(wp.x*.804-wp.z*.287+time*.43));
  float row=wp.z*4.38+.717*sin(wp.x*.957+time*.71)+time*.846+1.43*curl;
  float lip=cos(row+stamp.b*.86);
  float ripple=sin(wp.x*2.143+wp.z*1.183-time*.73+2.14*curl);
  float detail=1.-smoothstep(.585,4.18,fwidth(row));
  // Broad flattened rolls survive a grazing view from the square.
  // Let a few of their raised lips hold a broken line of reflected light.
  float swell=wp.z*1.38+.521*sin(wp.x*1.174+wp.z*.38+time*.642)+time*.469+1.07*curl;
  float ridge=(1.-smoothstep(1.4,5.,fwidth(swell)))*cos(swell+stamp.r*.532);
  float rippleEdge=smoothstep(.39,.956,ridge)*smoothstep(-.4,.62,ripple+stamp.b);
  rippleEdge*=1.-.70*gulf*smoothstep(-.65,.75,cos(wp.x*1.23-wp.z*1.37+curl+time*.47));
  float rip=detail*(lip*.532+ripple*.233+stamp.b*1.14)+.314*ridge;
  vec3 nearC=blendSky(vec3(.084,.794,.794),vec3(.199,.412,.716),vec3(.052,.32,.421));
  vec3 farC=blendSky(vec3(.041,.477,.819),vec3(.314,.235,.628),vec3(.067,.119,.321));
  vec3 col=mix(nearC,farC,smoothstep(27.,67.,f+rip*2.));
  col+=(vec3(.087,.126,.121)*rip+detail*smoothstep(.61,.976,rip)*.124)*(.621+.379*uDay);
  // Sunlit shallows trace the cove round the east headland, then
  // dissolve into the very same offshore rollers as the harbour.
  vec2 cove=vec2(max(max(10.-wp.x,wp.x-41.),0.),max(max(39.-wp.z,wp.z-49.),0.));
  float bay=min(length(cove),length(vec2(wp.x-40.,max(abs(wp.z-34.)-8.,0.))));
  // Give the island its own apron of translucent turquoise.
  float shoal=length((wp.xz-vec2(33.,-75.))*vec2(.808,1.))-14.;
  float shallow=1.-smoothstep(.6,9.3,min(bay,shoal)+.43*rip);
  vec3 lagoon=blendSky(vec3(.146,.816,.788),vec3(.372,.616,.778),vec3(.065,.316,.417));
  col=mix(col,lagoon+(.036+.046*uDay)*rip+vec3(.14,.15,.12)*rippleEdge,shallow*.94);
  col+=pressure*vec3(.041,.073,.084)*stamp.g;
  col+=rippleEdge*mix(vec3(.118,.192,.179),vec3(.253,.092,.119)+gulf*vec3(.16,.083,.019),uGold);
  vec2 eye=normalize(delta);
  float b=pow(max(dot(eye,normalize(uSun.xz)),0.),43.)*uGold;
  float m=pow(max(dot(eye,normalize(uMoon.xz)),0.),92.)*uMoonlight;
  float streak=.09+.092*rip+.493*smoothstep(.299,.78,rip)+.144*rippleEdge;
  col+=(b*vec3(.978,.545,.183)+m*vec3(.54,.69,.846))*streak;
  col+=uWarm*vec3(.09,.022,-.058);
  return pow(max(mix(col,haze(),smoothstep(50.,170.,d)),vec3(0.)),vec3(2.2));
 }`;
const seaSource='varying vec3 wp;\n'+seaColour+`
 void main(){
  gl_FragColor=vec4(seaAt(wp),1.);
  #include <colorspace_fragment>
 }`;
let sky;
export function makeSky(){
 const end='gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const start='varying vec3 wp;void main(){wp=';
 sky=new T.Mesh(new T.SphereGeometry(265,40,32),new T.ShaderMaterial({uniforms:uni,side:T.BackSide,depthWrite:false,vertexShader:start+'position;'+end,fragmentShader:skySource}));
 // Concentrate vertices near the four jetties. The swell moves the
 // silhouette while the smaller grooves are shaded in the fragment pass.
 const sheet=new T.PlaneGeometry(430,430,62,76),points=sheet.attributes.position;
 for(let i=0;i<points.count;i++){
  const x=points.getX(i)/215,y=points.getY(i)/215;
  points.setXY(i,215*(.223*x+.777*x**3),215*(.175*y+.825*y**3))
 }
 const waves=`varying vec3 wp; uniform float time;
 void main(){
  vec3 p=position;
  p.z=.081*sin(p.y*1.04+.627*sin(p.x*.36+time*.673)-time*.717)+.042*sin(p.x*.814+p.y*.41+time*.741);
  float calm=(1.-smoothstep(16.,25.,abs(p.x-26.)))*(1.-smoothstep(13.,22.,abs(-p.y-39.)));
  p.z*=1.-.96*calm;
  wp=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
 const water=new T.Mesh(sheet,new T.ShaderMaterial({uniforms:uni,vertexShader:waves,fragmentShader:seaSource}));
 water.rotation.x=-PI/2;water.position.y=-.86;
 // Let the depth buffer reject sky and waves hidden behind opaque scenery.
 water.renderOrder=900;sky.renderOrder=1000;
 scene.add(sky,water)
}
const material=color=>new T.MeshLambertMaterial({color,emissive:0x010101});
export const panes=[material(0x588697),material(0x588697),material(0x487e89)],lantern=material(0xffdda1),beacon=material(0xffdf9a);
// Six panes on one small strip. Pigment builds up in the corners of
// the glass. Keep the same scratches as the rest of the miniature.
const glassMap=painted(384,(g,w,h)=>{
 const data=g.createImageData(w,h),field=surface.image.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x%64)/32-1,v=(y+.5)*2/h-1;
  const pixel=(y*w+x)*4,k=(y*surface.image.width+x)*4;
  const wax=(field[k]+field[k+1]-255)/255;
  const amber=clamp(1.02-.72*u*u-.79*v*v+.12*wax,0,1);
  data.data[pixel]=229+26*amber;
  data.data[pixel+1]=94+136*amber;
  data.data[pixel+2]=21+79*amber*amber;
  data.data[pixel+3]=255
 }
 g.putImageData(data,0,0)
},96);
export const amberGlass=new T.MeshLambertMaterial({map:glassMap,emissiveMap:glassMap,emissive:0x331c0a});
export const haze=painted(128,(g,n)=>{
 const r=g.createRadialGradient(64,64,0,64,64,64);
 for(const [at,a] of [[0,1],[.24,.63],[.66,.178],[1,0]])r.addColorStop(at,'rgba(255,219,136,'+a+')');
 g.fillStyle=r;g.fillRect(0,0,n,n)
});
const shine=new T.MeshBasicMaterial({map:haze,color:0xff9c43,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const pool=new T.MeshBasicMaterial({map:haze,color:0xff9944,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const glows=group(scene),bulbs=[],pools=[];
let gleam;
const transform=new T.Matrix4();
export function drawLights(){
 if(!glows.visible)return;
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
 gleam.count=0;
 for(const {position,scale,sightline} of bulbs){
  if(!sightline?.hidden)gleam.setMatrixAt(gleam.count++,transform.compose(position,camera.quaternion,scale))
 }
 gleam.instanceMatrix.needsUpdate=true
}
export function halo(x,y,z,size,ground=0,sightline){
 bulbs.push({position:v(x,y,z),scale:v(size,size,1),sightline});
 if(ground)pools.push(new T.Matrix4().makeRotationX(-PI/2).scale(v(ground,ground,1)).setPosition(x,terrain(x,z)+.035,z))
}
export function stringLights(x,z,xx,zz,y,n=9,sag=3.147){
 const wire=overheadGroup(town,.42);
 const at=u=>[lerp(x,xx,u),y-sag*u*(1-u),lerp(z,zz,u)];
 for(let i=0;i<n;i++){
  line(wire,0x483535,at(i/n),at((i+1)/n),.037);
  const [a,b,c]=at((i+.5)/n);
  cyl(wire,0x353044,a,b-.081,c,.054,.074,.157,9);
  orb(wire,lantern,a,b-.213,c,.122,.143,.121,12);
  halo(a,b-.22,c,1.211,0,wire.userData.sightline)
 }
}
const lights=[];
const fill=new T.DirectionalLight(0xffe2d6,0);scene.add(fill,fill.target);
// The lamp beside the blue arch and its warm falloff must move together.
export const archLamp={x:-3.701,z:10.49,height:.885};
export function evening(){
 stringLights(-5.25,5.94,5.94,5.53,5.3,13,4.042);
 stringLights(4.283,6.245,4.269,-.953,2.713,8,.308);
 stringLights(-28.7,-11,-9.65,-10.73,4.678,15);
 stringLights(-30.8,3.18,-17.5,3.27,4.25,16);
 for(let [x,z,y,strength] of [[4.56,3.375,2.587,8.94],[archLamp.x,archLamp.z,3.256*archLamp.height,6.425],[3.57,-2.24,2.71,7.65]]){
  const l=new T.PointLight(0xffa750,.01,5.58,1.72);l.position.set(x,y,z);scene.add(l);lights.push({l,strength})
 }
}
const color=n=>new T.Color(n),peach=color('#ffd0bc'),periwinkle=color('#b0cbff');
const palette=[['#c5e5fb','#ffbca6','#414375'],['#fff7ff','#fbc9c6','#9db6ff'],['#ffd1ad','#db9091','#9a77a0'],['#ffebc9','#ffb961','#c3d5ff']].map(p=>p.map(color));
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
export function updateSky(h,t,away=false){
 const {day,warm,night,sun:dir,moon,moonlight}=daylight(h);
 uni.time.value=t;uni.uSun.value.copy(dir);uni.uMoon.value.copy(moon);
 uni.uDay.value=day;uni.uGold.value=warm;uni.uNight.value=night;uni.uMoonlight.value=moonlight;
 sky.position.copy(camera.position);
 const mix=(c,[d,w,n])=>c.copy(n).lerp(d,day).lerp(w,warm);
 mix(scene.fog.color,palette[0]);mix(hemisphere.color,palette[1]);mix(hemisphere.groundColor,palette[2]);mix(sun.color,palette[3]);
 const brightness=look.sun/100;
 uni.uWarm.value=look.warm/100;uni.pressure.value=look.depth/100;
 temperature(hemisphere.color,.85);temperature(hemisphere.groundColor,.67);
 temperature(sun.color);temperature(scene.fog.color,.49);
 hemisphere.intensity=lerp(.943,1.343,day)+warm*.091;
 fill.position.set(-.813,.532,.94);
 fill.color.setHex(0xfff1df).lerp(peach,warm*.646).lerp(periwinkle,night*.478);
 temperature(fill.color,.59);
 fill.intensity=(.93*day+1.191*warm+.784*night)*(.66+.34*brightness);
 sun.intensity=(lerp(.973,2.494,day)+warm*1.074)*brightness;
 sun.shadow.intensity=1.-look.shadow*.00155;
 // Refresh the complete town shadow map only on appreciable changes of light.
 const step=Math.floor(h*2)+(away?48:0);
 if(step!==lastSun){
  lastSun=step;
  sun.target.position.set(away?33:0,away?4:0,away?-75:10);
  const extent=away?29:56;
  Object.assign(sun.shadow.camera,{top:extent,bottom:-extent,left:-extent,right:extent});
  sun.shadow.camera.updateProjectionMatrix();
  sun.position.copy(sun.target.position).addScaledVector(keyDirection((step%48+.5)/2),63);
  renderer.shadowMap.needsUpdate=true
 }
 panes[0].emissive.setHex(0xffa53d).multiplyScalar(night*.99);
 panes[1].emissive.setHex(0xffc65e).multiplyScalar(night*.65);
 panes[2].emissive.setHex(0xff993c).multiplyScalar(night*1.02);
 const lamps=Math.min(1,night+.61*warm);
 lantern.emissive.setHex(0xffa41e).multiplyScalar(lamps*.843);
 amberGlass.emissive.setHex(0xffe8b4).multiplyScalar(lamps*1.104);
 beacon.emissive.setHex(0xffe894).multiplyScalar(night*(.78+.67*Math.pow(.5+.5*sin(1.4*t),12)));
 shine.opacity=lamps*.329;pool.opacity=lamps*.377;glows.visible=lamps>.008;
 for(const {l,strength} of lights)l.intensity=lamps*strength*(.704+.262*night)
}
