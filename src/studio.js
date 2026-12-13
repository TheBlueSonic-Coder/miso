import {bloom,leaf} from './mould.js';
import {look,temperature} from './clay-settings.js';
import {T,renderer,box,group,orb,rock,cyl,line,ring,mesh,shade,PI,TAU,sin,cos,lerp,v,clamp} from './engine.js';
import {Cat} from './cats.js';
import {defaults} from './looks.js';
const blue=0x1984aa,teal=0x149993,coral=0xe65d43,cream=0xfff3d2,lemon=0xffc346,wine=0xbc4935;
let seed=3741;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function houses(stage,x,z,w){
 const land=group(stage,x,-2.07,z);
 rock(land,0x729d7c,0,-.27,0,w,.296*w,.39*w,1);
 for(let n=0;n<40;n++){
  const u=rand()-.5,h=.78+rand()*1.51,b=1.03+rand()*.79;
  const house=group(land,u*w*1.53,(.94-Math.abs(u)*1.26)*rand()*w*.229-.19,rand()*.263*w,rand()*.243-.15);
  box(house,[cream,0xffda8d,0xfff5df,0xffb591][n%4],0,h/2,0,b,h,1.752);
  box(house,n%3?0xe97754:0xeba36b,0,h+.04,0,b+.124,.186,1.85);
  for(const a of [-1,1])box(house,n%2?teal:blue,a*b*.213,h-.35,.88,.17,.304,.05);
  if(n%3===1)orb(house,0x457767,b*.534,h*.73,1,.18,1.08,.18)
 }
}
function sail(stage,x,z,k){
 const g=group(stage,x,-2.018,z);g.scale.setScalar(k);
 const hull=cyl(g,cream,0,0,0,1.22,.998,.377,12);hull.scale.z*=.49;
 box(g,coral,0,.093,.586,1.95,.096,.05);
 cyl(g,0xad7956,0,1.331,0,.03,.046,2.437);
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([-.08,.38,0,-1.155,.38,0,-.08,2.08,0,.07,.38,0,.97,.38,0,.07,2.409,0],3));
 geom.computeVertexNormals();mesh(g,geom,new T.MeshBasicMaterial({side:T.DoubleSide,color:0xfffee8}),0,0,0);
 box(g,coral,.208,2.443,0,.38,.189,.056);
 return g
}
function planters(g,x,y,z,s){
 const f=group(g,x,y,z);f.scale.setScalar(s);
 cyl(f,0xc45b3b,0,.42,0,.513,.351,.814,18);
 cyl(f,0xe27945,0,.812,0,.562,.562,.165,22);
 ring(f,cream,0,.577,0,.465,.027);
 for(let j=0;j<25;j++){
  const a=2.39*j,u=.69*rand(),h=.972+rand()*.74;
  leaf(f,[0x278353,0x508a3b,0x92b542][j%3],u*cos(a),h,u*sin(a),.44,-cos(a));
  if(j%3)bloom(f,[0xee306d,0xe33860,0xff6291][j%3],.612*cos(a),h+.094,.675*sin(a),.212,a).rotation.y=cos(a)*.7
 }
}
function platform(stage){
 const g=group(stage,0,-.01,0);
 cyl(g,0xf4d5a6,0,-.518,0,1.734,1.934,.474,88);
 cyl(g,blue,0,-.254,0,1.717,1.717,.304,96);
 cyl(g,cream,0,-.088,0,1.787,1.79,.137,96);
 ring(g,teal,0,-.009,0,1.583,.016,96);ring(g,0xe4b772,0,-.01,0,1.492,.013,96);
 for(let j=0;j<52;j++){
  const a=j*TAU/52;
  const b=group(g,1.719*sin(a),-.268,1.719*cos(a),a);
  box(b,j%2?cream:0x76dacc,0,0,0,.113,.113,.023).rotation.z=PI/4;
  const tile=group(g,1.668*sin(a),-.019,1.668*cos(a),a);
  box(tile,j%2?0x5cc9cc:blue,0,0,0,.074,.013,.074).rotation.y=PI/4;
 }
 ring(g,cream,0,-.39,0,1.738,.044,96);
 const fl=box(g,0xe8b887,0,-.657,0,17,.19,6.61);
 for(let j=-8;j<=8;j++){
  for(let k=-2;k<3;k++)box(g,k%2?0xffebbb:0xffdfae,j*1.021+(k%2)*.5,-.557,k*1.3,.998,.04,1.288,.016)
 }
 box(g,cream,0,-.364,-2.416,20,.339,.633);
 box(g,0xfff8e7,0,-.171,-2.394,20,.092,.733);
 planters(stage,-2.263,-.537,-.446,1.01);planters(stage,2.498,-.537,-.259,1.125);
 for(let j=0;j<49;j++){
  const a=rand()*TAU,u=.82+rand()*.64;
  if(j%3===0)orb(g,j%2?0xff9c81:0xff7394,cos(a)*u,-.002,sin(a)*u,.048,.008,.021,7).rotation.y=a
 }
 shade(g,0,0,2.74,2.63,.018);shade(g,.061,.022,1.592,2.046,.025)
}
export function createStudio(){
 const stage=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.035,110);
 stage.fog=new T.FogExp2(0xfff7dc,.0233);
 const sky=new T.Mesh(new T.SphereGeometry(77,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 w;void main(){vec3 r=normalize(w);vec3 s=mix(vec3(.99,.947,.762),vec3(.368,.826,.98),smoothstep(-.06,.142,r.y));s=mix(s,vec3(.098,.569,.862),smoothstep(.135,.45,r.y));gl_FragColor=vec4(s,1.);}'}));
 stage.add(sky);
 const sea=new T.Mesh(new T.PlaneGeometry(100,85),new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 w;uniform float t;void main(){float rip=sin(w.x*2.+w.y*4.+t)*sin(w.y*9.+cos(w.x*2.)+t*.67);vec3 c=mix(vec3(.072,.816,.799),vec3(.084,.498,.812),smoothstep(-16.,18.,w.y));c=mix(c,vec3(.56,.817,.968),smoothstep(9.,38.,w.y));gl_FragColor=vec4(c+.055*rip+.31*smoothstep(.79,.964,rip),1.);}'}));
 sea.rotation.x=-PI/2;sea.position.set(0,-2.13,-18);stage.add(sea);
 const ambient=new T.HemisphereLight(0xfffdfa,0xffd4bf,1.56);
 stage.add(ambient);
 const sun=new T.DirectionalLight(0xffeed3,2.04);sun.position.set(-4,7,4);stage.add(sun);
 const rim=new T.DirectionalLight(0xffc787,1.27);rim.position.set(4,4,-4);stage.add(rim);
 for(let i=0;i<8;i++)for(let j=0;j<5;j++)orb(stage,0xfffff5,-37+i*10+j*1.83,2.1+3*sin(i*2)+rand()*1.5,-37,3.432,1.275+rand(),2,11);
 houses(stage,-13,-28,10.9);houses(stage,13,-25,10.4);
 const light=group(stage,6.22,-2,-18.28);
 rock(light,0x498774,0,0,0,3.54,1.12,2.47);
 cyl(light,cream,0,2.416,0,.429,.719,3.524,16);
 cyl(light,coral,0,2.946,0,.519,.579,.682);
 cyl(light,blue,0,4.158,0,.66,.626,.161);
 cyl(light,0xffd576,0,4.494,0,.345,.365,.56);
 cyl(light,coral,0,4.981,0,.034,.568,.522);
 const boats=[sail(stage,-4.76,-11,.71),sail(stage,4.04,-8,.56)];
 platform(stage);
 const stageCat=new Cat(0,0,0,1,defaults,stage);
 const preview={cat:stageCat,yaw:PI-.55,time:0,pose:'',timer:0,spin:0};
 preview.render=dt=>{
  temperature(sun.color.setHex(0xffeed3));sun.intensity=look.sun*.0204;
  temperature(ambient.color.setHex(0xfffdfa),.8);
  temperature(ambient.groundColor.setHex(0xffd4bf),.6);
  const t=preview.time+=dt;
  const area=document.querySelector('#turntable').getBoundingClientRect();
  const w=innerWidth,h=innerHeight,cx=area.x+area.width*.5,cy=area.y+area.height*.554;
  const span=Math.max(3.79*h/area.height,4.12*h/area.width);
  camera.fov=2*Math.atan(span/12.36)*180/PI;
  camera.position.set(0,1.992,6.09);
  camera.lookAt(0,.926,0);
  camera.setViewOffset(w,h,w*.5-cx,h*.5-cy,w,h);
  preview.yaw+=preview.spin*dt;preview.spin*=Math.exp(-dt*6);
  stageCat.yaw=preview.yaw;
  const pose=preview.pose;
  preview.timer+=dt;stageCat.trickTime=preview.timer;
  stageCat.trick=pose;stageCat.speed=pose==='trot'?3.47:0;
  if(pose&&preview.timer>3.24){preview.pose='';preview.timer=0}
  if(!pose&&!preview.drag)stageCat.trick=t%21>17?'sit':t%21>12&&t%21<14?'wash':'';
  stageCat.attention={x:.287*sin(t*1.22),y:1.751,z:6};
  stageCat.animate(dt,t);
  sea.material.uniforms.t.value=t;boats.forEach((b,i)=>b.rotation.z=.044*sin(t+i*4));
  renderer.render(stage,camera)
 };
 return preview
}
