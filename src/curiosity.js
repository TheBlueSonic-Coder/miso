import {T,group,box,orb,cyl,plane,painted,wall,shade,PI,cos,sin,move,floorAt,onLand} from './engine.js';

import {slab} from './mould.js';
export const piazzaBox=carton(-2.10,7.45);
export function carton(x,z){
 return {x,y:.061,z,r:2.35,action:'hide',label:'Hide in the box'}
}
export function delivery(g,p){
 const a=group(g,p.x,0,p.z,0,'wood'),card=0xcf8146,edge=0xac5d32;
 // The top prevents walking through the sides. A short leap can cross the rim.
 wall(p.x,p.z,2.24,2.16,1.02,0,'carton');
 shade(a,0,0,4.3,4.2);
 box(a,edge,0,.03,0,2.23,.06,2.16);
 const print=new T.MeshLambertMaterial({map:painted(384,(q,w,h)=>{
  q.fillStyle='#ebc38a';q.fillRect(0,0,w,h);
  q.textAlign='center';q.textBaseline='middle';q.font='bold 64px Georgia';
  q.fillStyle='#ba8a58';q.fillText('LIMONI',w/2+4,95);
  q.fillStyle='#136861';q.fillText('LIMONI',w/2,90);
 },144)});
 for(let s of [-1,1]){
  const side=group(a,0,0,0,s>0?0:PI);
  slab(side,card,0,.525,1.045,2.24,.99,.12,.055);
  slab(side,edge,0,.986,1.045,2.24,.082,.122,.036);
  slab(side,0xe9a05b,0,.901,1.265,2.24,.096,.57,.046).rotation.x=.38;
  slab(side,0xe4b377,0,.407,1.122,1.38,.612,.084,.041);
  plane(side,print,0,.382,1.174,1.29,.472);
  orb(side,0xffb21c,-.042,.555,1.216,.144,.086,.06,15).rotation.z=.38;
  orb(side,0x4b8838,.106,.611,1.21,.093,.039,.037).rotation.z=-.36;
  slab(side,0xd6884b,1.079,.525,0,.115,.99,2.03,.051);
  slab(side,card,1.29,.975,0,.435,.091,2.04,.042).rotation.z=-.17;
  box(side,0xf0bd73,1.125,.497,0,.014,.95,.37);
  box(side,0x874725,1.14,.695,0,.56,.114,.04,.18).rotation.y=PI/2
 }
}
export function boxExit(p,cat){
 // Prefer the approach side, then try clear floor around the other faces.
 const a=Math.atan2(cat.x-p.x,cat.z-p.z);
 for(const angle of [a,0,PI/2,-PI/2,PI,...[1,-1,3,-3].map(i=>i*PI/4)]){
  const x=p.x+sin(angle)*2.05,z=p.z+cos(angle)*2.05;
  if(onLand(x,z,.34)&&floorAt(x,z,20,.34)===0)return {x,z,y:0}
 }
}
export const scents=[
 {x:4.02,z:8.03,y:.76,r:1.93,label:'Sniff the flowers',note:'Jasmine on my whiskers!'},
 {x:-5.49,z:-7.7,y:1.15,r:2.18,label:'Sniff the lemon tree',note:'Ooh, zingy!'}
].map(p=>({...p,action:'sniff'}));
export function treats(centre){
 return [
  {x:centre+3,z:-3.71,y:1.38,r:2,label:'Smell the pastries',note:'Warm pastry and vanilla…'},
  {x:centre-3,z:-3.71,y:1.38,r:2,label:'Sniff the espresso',note:'That woke me up!'}
 ].map(p=>({...p,action:'sniff'}))
}
// A loose teaspoon has its own contact height, friction and bounce. It stays
// wherever it settles until the next visit. No prop state goes into a save.
export function teaspoon(scene,centre){
 const model=group(scene);
 const metal=new T.MeshStandardMaterial({color:0xe0eff6,roughness:.26,metalness:.23});
 orb(model,metal,0,0,.246,.128,.041,.182);
 box(model,metal,0,0,-.118,.075,.046,.51,.18);
 orb(model,0x259eae,0,0,-.35,.074,.035,.123);
 const shadow=shade(scene,0,0,.48,1.11);
 const spoon={action:'bat',label:'Bat the spoon',r:1.83};
 function reset(){
  Object.assign(spoon,{x:centre-3.27,y:1.47,z:-.628,vx:0,vz:0,vy:0,spin:0,angle:-.74,moving:false,delay:0});
  draw()
 }
 function draw(){
  const s=spoon;
  model.position.set(s.x,s.y,s.z);
  model.rotation.set(s.spin,s.angle,0,'YXZ');
  shadow.position.set(s.x,floorAt(s.x,s.z,s.y,.046)+.014,s.z);
  shadow.rotation.z=s.angle
 }
 function bat(cat){
  const s=spoon;
  const a=s.y>1?.18:Math.atan2(s.x-cat.x,s.z-cat.z);
  s.vx=sin(a)*3.9;s.vz=cos(a)*3.9;s.vy=1.47;s.moving=true;s.delay=.14
 }
 function step(dt){
  const s=spoon;
  if(!s.moving)return false;
  if(s.delay>0){s.delay-=dt;return false}
  const [hx,hz]=move(s,s.vx*dt,s.vz*dt,.046,.1);
  if(hx)s.vx*=-.53;
  if(hz)s.vz*=-.53;
  const floor=floorAt(s.x,s.z,s.y,.046)+.05;
  s.vy-=16.2*dt;s.y+=s.vy*dt;
  const impact=s.y<=floor&&s.vy< -1.7;
  s.angle+=Math.hypot(s.vx,s.vz)*dt*1.82;
  if(s.y<=floor){
   s.y=floor;s.spin=0;
   s.vy=s.vy< -1.05?-s.vy*.29:0;
   s.vx*=Math.exp(-dt*8);s.vz*=Math.exp(-dt*8);
   if(!s.vy&&Math.hypot(s.vx,s.vz)<.1)s.moving=false
  }else s.spin+=dt*6.3;
  draw();return impact
 }
 reset();return {spoon,bat,step,reset}
}

// Prefer movement in the forward field. Never turn the head all the way
// around to follow something behind the cat.
export function interest(cat,targets){
 let choice=null,best=Infinity;
 for(const a of targets){
  if(!a||a===cat)continue;
  const dx=a.x-cat.x,dz=a.z-cat.z,d=Math.hypot(dx,dz);
  if(d>5.3||d<.12||Math.abs(cat.y-a.y)>2.52)continue;
  const ahead=-(dx*sin(cat.yaw)+dz*cos(cat.yaw))/d;
  if(ahead<-.14)continue;
  const moving=a.moving||a.fly>0||Math.hypot(a.vx||0,a.vz||0)>.45;
  const score=d*(moving?.35:1)+.67*(1-ahead);
  if(score<best){best=score;choice=a}
 }
 return choice
}
