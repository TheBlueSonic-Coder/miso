import {T,group,box,orb,wall,shade,blockShade,PI,cos,sin,move,floorAt,onLand} from './engine.js';
import {slab,leaf} from './mould.js';
import {lettering} from './lettering.js';
export const piazzaBox=carton(-2.10,7.45);
export function carton(x,z){
 return {x,y:.061,z,r:2.35,action:'hide',label:'Hide in the box'}
}
export function delivery(g,p){
 const a=group(g,p.x,0,p.z,0,'wood'),card=0xda8a4d;
 // Keep the original solid and floor for jumping, hiding and leaving.
 wall(p.x,p.z,2.24,2.16,1.02,0,'carton');
 blockShade(a,0,0,2.24,2.16);
 box(a,0xab6035,0,.03,0,2.14,.06,2.06);
 for(const s of [-1,1]){
  const side=group(a,0,0,0,s>0?0:PI);
  slab(side,card,0,.52,1.009,2.238,1.023,.208,.099,1);
  slab(side,0xd6884b,1.007,.515,0,.215,1.014,2.046,.102,2);
  // One flap is tucked back against the opening, beside the cat's tail.
  const fold=s>0;
  slab(side,0xef9953,0,1.002,1.194,2.206,.168,.394,.082,4).rotation.x=.224;
  slab(side,0xe29552,fold?.978:1.193,1.005,0,.393,.15,1.995,.072,3).rotation.z=fold?.236:-.207;
  const label=group(side,.031,.462,1.145,0,'prop');
  label.rotation.z=.027*s;
  slab(label,0xffd7a1,0,0,0,1.302,.653,.13,.063,6);
  lettering(label,'LIMONI',0x086762,0,-.118,.063,.917,.182);
  const fruit=group(label,-.028,.121,.084,0,'petal');
  fruit.rotation.z=.38;
  orb(fruit,0xffba12,0,0,0,.186,.113,.084,16);
  for(const tip of [-1,1])orb(fruit,0xffb41c,.17*tip,0,0,.035,.033,.029);
  leaf(fruit,0x539237,.245,.007,.007,.114,-2.19);
  slab(side,0xb46a37,1.117,.625,0,.039,.123,.56,.018,3)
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
