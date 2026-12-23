import {PI,cos,sin,clamp,lerp,move,floorAt} from './engine.js';
import {poseTime} from './animation.js';
import {dist} from './finds.js';
export const gestures={loaf:Infinity,belly:12,crab:2.491,pounce:1.079,rub:3.281,dab:2.63,shake:1.77,
 chatter:2.517,peek:3.291,bump:2.413,bow:1.837};
const ramp=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const names=Object.keys(gestures);
const breathe=t=>.72+.28*sin(3.174*t);
// All extra poses use the same skeleton. Keep footfalls continuous while
// applying the optional twelve-frame cadence to ears, spine and face.
export function blendGestures(c,key,still,dt,t,stepped){
 const g=c.gesture??={};
 const a=c.bunting?'bump':key;
 if(g.key!==a){
  g.key=a;g.age=0
 }
 g.age+=dt;
 const u=poseTime(g.age,stepped,0);
 g.time=u;
 for(const k of names){
  let weight=+(a===k&&(still||k==='peek'&&!!c.hiding));
  if(k==='belly')weight*=ramp(u/.76)*ramp((12-u)/.73);
  if(k==='pounce')weight*=ramp(u/.39);
  if(k==='bow')weight*=ramp(u/.319)*ramp((1.771-u)/.433)*(.921+.079*sin(11.854*u));
  g[k]=lerp(g[k]||0,weight,1-Math.exp(-dt*(k==='belly'?6:k==='bump'?7:10)));
  if(g[k]<.0002)g[k]=0
 }
 g.fluff=g.crab*ramp(u/.23)*ramp((2.463-u)/.26);
 g.wiggle=sin(u*18.29)*g.pounce+sin(u*12.634)*g.bow*.743;
 g.brush=g.rub*(.55+.45*sin(u*4.15-1.33));
 g.tuck=g.bump*ramp((u-.33)/.593)*ramp((2.331-u)/.727);
 g.bob=g.fluff*Math.abs(sin(u*6.323));
 g.tap=g.dab*ramp((u-.08)/.39)*ramp((2.5-u)/.658)*(.72+.28*sin(u*8.47));
 g.flap=g.shake*ramp(u/.219)*ramp((1.67-u)/.533);
 g.tremor=g.flap*sin(23.24*u);
 g.talk=g.chatter*ramp(u/.34)*ramp((2.43-u)/.4)*Math.max(0,sin(8.46*u));
 g.glance=g.peek*breathe(u);
 g.wink=Math.max(.94*g.tuck,.92*g.brush,g.belly,g.loaf*.31,g.flap*.91);
 return g
}
export function gestureBody(c,g,t){
 const p=c.torso;
 p.rotation.x-=g.bow*.403;p.position.y-=g.bow*.108;
 p.position.z-=g.bow*.164;
 p.position.x+=g.wiggle*.083-.103*g.brush+.163*g.tremor+.251*g.belly;
 p.position.y+=.106*g.bob+.055*g.fluff-.273*g.loaf-.237*g.belly-.128*g.pounce-.07*g.tap-.075*g.tuck+.067*g.glance;
 p.position.z+=.069*g.pounce-.064*g.tuck-.051*g.brush;
 p.rotation.x+=.157*g.glance-.162*g.pounce-.123*g.tap-.089*g.tuck;
 p.rotation.y+=.16*g.wiggle+.144*g.tremor+.158*g.brush+.116*g.fluff*sin(t*6);
 p.rotation.z+=.08*g.wiggle+.079*g.fluff*sin(t*6.323)+.193*g.tremor+g.belly*(3.043+.098*sin(t*3.1))+.106*g.brush;
 if(g.fluff){
  c.body.scale.x*=1+.074*g.fluff;
  c.body.scale.y*=1+.24*g.fluff
 }
}
export function gestureFace(c,g,t){
 const h=c.head,u=g.time;
 h.rotation.x+=.448*g.bow;h.rotation.z+=.133*g.bow;
 h.rotation.x+=.265*g.chatter+.098*g.talk-.25*g.tuck-.144*g.loaf-.178*g.tap+.031*g.flap+.121*g.glance-.143*g.pounce;
 h.rotation.z+=-.267*g.brush+.177*g.belly+.297*g.tremor-.196*g.tuck+.207*g.glance*sin(u*2.94);
 h.rotation.y+=g.glance*.472*sin(u*2.497)+.241*g.brush-.154*g.tuck+g.tremor*.357+.222*g.fluff;
 h.position.x+=-.232*g.brush+.118*g.tremor+.019*g.tuck-.059*g.wiggle;
 h.position.y+=-.505*g.belly-.165*g.loaf-.154*g.tuck+.048*g.talk+.118*g.glance-.119*g.pounce-.082*g.tap;
 h.position.z+=-.121*g.brush+.087*g.loaf-.103*g.tuck+.058*g.glance-.039*g.tap;
 if(g.belly){h.position.x+=(.22+.114*sin(t*2.224))*g.belly;h.rotation.y+=.684*g.belly;h.rotation.z-=.826*g.belly}
}
const sideStep=t=>1.34*sin(2.523*clamp(t,0,2.491));
export function catStep(c,dt){
 const t=c.trickTime;
 const w=c.trick==='crab'?sideStep(t)-sideStep(t-dt):0;
 const f=c.trick==='rub'?.39*(sin(4.15*t)-sin(4.15*(t-dt))):0;
 if(w||f)move(c,w*cos(c.yaw)-f*sin(c.yaw),-w*sin(c.yaw)-f*cos(c.yaw),.324,1.19)
}
export function nuzzle(c,cat,dt){
 const gap=dist(c,cat),goal=1.15*(cat.bodySize+c.bodySize),ds=clamp(gap-goal,-dt*2.68,dt*2.68);
 const a=Math.atan2(c.x-cat.x,c.z-cat.z);
 c.yaw=a;cat.yaw=a+PI;
 if(Math.abs(ds)>.0001){
  const x=c.x-sin(a)*ds,z=c.z-cos(a)*ds,y=floorAt(x,z,c.y+.16,.315);
  if(Math.abs(y-c.y)<.17){move(c,x-c.x,z-c.z,.315,1.16);c.y=y}
 }
 c.speed=0;c.bunting=true;c.sleeping=false;c.talk=1.47
}
