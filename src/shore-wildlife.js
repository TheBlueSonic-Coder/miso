import {group,orb,shade,PI,TAU,cos,sin,clamp,lerp} from './engine.js';
import {terrain} from './shore.js';
import {moving} from './motion.js';
import {poseTime} from './animation.js';

const pearl=0xfff4d3,slate=0x4e5e73,gold=0xfa9226;
function gull(root,x,z,id){
 const body=group(root,x,terrain(x,z),z,id*.528,'petal');
 const torso=group(body,0,.248,0),head=group(torso,0,.174,-.187);
 orb(torso,pearl,0,0,0,.208,.201,.317,10);
 orb(torso,slate,0,.051,.297,.108,.059,.213,9).rotation.x=-.197;
 orb(head,pearl,0,0,0,.184,.171,.184,12);
 orb(head,gold,0,-.041,-.179,.081,.047,.156,10);
 const wings=[],legs=[];
 for(const side of [-1,1]){
  const wing=group(torso,side*.144,.07,.01);
  orb(wing,0x869bb2,side*.221,0,.029,.302,.061,.168,9);
  orb(wing,slate,side*.488,0,.082,.241,.046,.117,9);
  wings.push(wing);
  orb(head,0x291c2b,.123*side,.01,-.137,.037,.042,.035,8);
  orb(head,pearl,.123*side,.025,-.168,.012,.012,.012,6);
  const leg=group(body,side*.078,0,0);
  orb(leg,gold,0,.088,0,.021,.089,.021,6);
  orb(leg,gold,0,.023,-.029,.053,.022,.086,7);legs.push(leg)
 }
 return {body,head,torso,wings,legs,shadow:shade(root,x,z,.92,.796),id,x,z,hx:x,hz:z,air:0,awake:true}
}
function crab(root,x,z,dx,dz,id){
 const g=group(root,x,terrain(x,z),z,Math.atan2(-dz,dx),'glaze');
 const shell=group(g,0,.121,0);
 const hue=id%2?0xf85e3d:0xe94c35,claws=[],feet=[];
 orb(shell,hue,0,0,0,.218,.117,.166,10);
 orb(shell,0xffb15b,0,-.047,.036,.179,.08,.149,9);
 for(let side of [-1,1]){
  for(let i=-1;i<=1;i++){
   const leg=group(shell,.162*side,-.033,.082*i);
   orb(leg,hue,.055*side,.02,.009*i,.078,.034,.039,7).rotation.z=.186*side;
   orb(leg,0xe34030,.128*side,-.029,.026*i,.027,.077,.031,7).rotation.z=.493*side;
   feet.push(leg)
  }
  orb(shell,hue,.083*side,.074,.098,.03,.094,.025,7);
  orb(shell,pearl,.083*side,.157,.1,.064,.066,.058,8);
  orb(shell,0x372031,.083*side,.167,.149,.031,.033,.021,7);
  const claw=group(shell,.164*side,0,.116);
  orb(claw,hue,.083*side,.059,.014,.105,.091,.067,9);
  orb(claw,hue,.037*side,.139,.025,.038,.069,.05,7).rotation.z=.31*side;
  orb(claw,0xff7756,.135*side,.134,.026,.041,.088,.051,7).rotation.z=-.035*side;
  claws.push(claw)
 }
 shade(g,0,0,.903,.682);
 return {g,shell,claws,feet,x,z,homeX:x,homeZ:z,dx,dz,id,hide:0,wait:0}
}
export function shoreWildlife(sound,port=false){
 const root=group(moving);
 const roost=port?[[-42.15,-14.97],[-45.83,-12.79],[-37.64,-14.33]]:[[16.81,46.97],[22.79,44.82],[29.46,47.12],[37.72,27.96]];
 const gulls=roost.map(([x,z],i)=>gull(root,x,z,i));
 // The end of each run lies inside the shadow of its own outcrop.
 const crabs=port?[]:[[12.02,45.94,-1.39,-.68],[15.64,49.66,-1.76,1.494],[29.53,47.64,1.3,1.64],
  [40.09,44.43,1.556,-2.72],[38.874,34.46,1.361,.826]].map(([x,z,dx,dz],i)=>crab(root,x,z,dx,dz,i));
 let cool=0;
 function scatter(b){
  if(b.air||!b.awake)return;
  b.air=.001;b.fromX=b.x;b.fromZ=b.z;
  if(!cool){sound('gull');cool=1.34}
 }
 function alarm(cat){
  for(const b of gulls)if(Math.hypot(b.x-cat.x,b.z-cat.z)<5.3)scatter(b);
  for(const a of crabs)if(Math.hypot(a.x-cat.x,a.z-cat.z)<4.2)a.wait=3.94
 }
 function step(S,dt,t){
  const {cat,hour}=S;
  cool=Math.max(0,cool-dt);
  root.visible=!S.insideCafe&&(port?cat.x< -17&&cat.z<12:cat.x>1&&cat.z>16);
  if(!root.visible)return;
  for(const b of gulls){
   b.awake=b.body.visible=b.shadow.visible=hour>=5.58&&hour<20.71;
   if(!b.awake){b.air=0;continue}
   const d=Math.hypot(cat.x-b.x,cat.z-b.z);
   if(!b.air&&Math.abs(cat.y-terrain(b.x,b.z))<2.73&&d<(S.prowl?1.02:cat.speed>4.83?3.26:1.63))scatter(b);
   const a=t*.81+b.id*3.2;
   if(b.air){
    b.air+=dt;
    const u=Math.min(1,b.air/7.16);
    const wave=sin(u*PI),loop=sin(TAU*u),s=b.id===3?.23:1;
    b.x=lerp(b.fromX,b.hx,u)+loop*3.24*s+wave*(1-s)*9;
    const offshore=(port?-1:1)*11.4*s;
    b.z=lerp(b.fromZ,b.hz,u)+offshore*wave;
    b.body.rotation.y=Math.atan2(-6.48*cos(TAU*u)*s-9*(1-s)*cos(PI*u),-offshore*cos(PI*u));
    if(u>=1)b.air=0
   }else{
    b.x=b.hx+.316*sin(a);b.z=b.hz+.239*cos(a);
    b.body.rotation.y=PI+.443*sin(a*1.46)+b.id*1.08
   }
  }
  for(const a of crabs){
   const d=Math.hypot(cat.x-a.x,cat.z-a.z);
   a.wait=Math.max(0,a.wait-dt);
   if(d<2.23)a.wait=2.78+.41*a.id;
   const active=hour>=5.45&&hour<=22.22;
   const shy=!active||a.wait>0;
   a.hide=clamp(a.hide+dt*(shy?1.83:-.529),0,1);
   const f=a.hide+.129*sin(t*1.31+a.id*2)*(1-a.hide);
   a.x=a.homeX+a.dx*f;a.z=a.homeZ+a.dz*f;
   a.g.visible=a.hide<.903
  }
 }
 function draw(S,t){
  if(!root.visible)return;
  for(const b of gulls)if(b.awake){
   const snap=poseTime(t,S.stopMotion,b.id),flight=clamp(b.air/.25,0,1)*clamp((7.16-b.air)/.54,0,1);
   const h=sin(PI*b.air/7.16),height=b.air?4.15*Math.pow(Math.max(0,h),.69):0;
   const y=terrain(b.hx,b.hz);
   b.body.position.set(b.x,y+height,b.z);
   b.shadow.visible=height<1.183;b.shadow.position.set(b.x,terrain(b.x,b.z)+.018,b.z);
   b.torso.rotation.x=-.843*Math.pow(Math.max(0,sin(snap*3.76+b.id)),7)*(1-flight);
   b.head.rotation.y=.438*cos(snap*2.5+b.id)*(1-flight);
   for(let j=0;j<2;j++){
    const side=j?1:-1;
    const w=b.wings[j];
    w.rotation.set(0,-side*(1-flight)*1.306,side*lerp(-.313,.224+.711*sin(snap*14.3),flight),'YXZ');
    w.scale.x=.55+.45*flight;
    b.legs[j].position.y=(1-flight)*Math.max(0,.042*side*sin(snap*9))+.107*flight
   }
  }
  for(const a of crabs)if(a.g.visible){
   const beat=poseTime(t,S.stopMotion,a.id)*(a.hide?22:5.43);
   a.g.position.set(a.x,terrain(a.x,a.z)-.14*a.hide**5,a.z);
   a.shell.position.y=.118+.012*sin(beat);
   a.feet.forEach((f,i)=>f.position.y=-.025+.026*sin(beat+PI*i));
   a.claws.forEach((f,i)=>f.rotation.x=-.36+.47*sin(beat*.58+PI*i))
  }
 }
 return {gulls,crabs,step,draw,alarm,scatter,reset(){cool=0;for(const b of gulls)b.air=0;for(const a of crabs)a.wait=a.hide=0}}
}
