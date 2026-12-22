import {floorAt,group,move,orb,scene,shade,sin,cos,clamp} from './engine.js';
import {moving} from './motion.js';

// A small loose prop, independent of the golden fish and the save book.
// Release it once a day when Ines and a possible playmate are close.
export function orangeGame(S,call,sound){
 const fruit=group(moving),shadow=shade(scene,0,0,.624);
 orb(fruit,0xff8523,0,0,0,.178,.176,.174,10);
 orb(fruit,0x609637,.062,.173,0,.112,.039,.061,8).rotation.z=.348;
 const o={x:0,y:0,z:0,action:'orange',label:'Bat the orange',r:1.94};
 let life=0,wait=0,watch=0;
 const ines=S.people[2],cat=S.cat;
 const gap=a=>Math.hypot(a.x-o.x,a.z-o.z);
 function reset(){
  fruit.visible=shadow.visible=ines.dropped=false;
  life=wait=watch=0
 }
 reset();
 function drop(){
  const dx=cat.x-ines.x,dz=cat.z-ines.z,d=Math.hypot(dx,dz);
  if(d>5.77||d<1.66||cat.y>.25||cat.route||S.port.ride||S.port.cart.f>.925||cat.hiding||cat.sleeping||ines.talk>0||ines.visiting){
   watch=0;return
  }
  if(watch<1.08)return;
  const k=S.day%2?1:-1;
  const x=ines.x+.61*sin(ines.angle),z=ines.z+.61*cos(ines.angle);
  if(floorAt(x,z,1.66,.18)>.03){watch=0;return}
  life=39;S.port.orange=S.day;
  // Account for the two bounces and the short roll. Stop just short of
  // a stationary cat, so there is time to tap the prompt on a phone.
  const aim=.702/d;
  Object.assign(o,{x,z,y:1.63,vx:(cat.x-x-aim*dx)*.583+k*.169,vy:1.336,vz:(cat.z-z-aim*dz)*.583-k*.169});
  ines.dropped=true;fruit.visible=shadow.visible=true;
  call(ines,'Oh! There goes my orange!',2.12)
 }
 function bat(){
  const d=gap(cat)||1;
  o.vx=5.26*(o.x-cat.x)/d;o.vz=5.26*(o.z-cat.z)/d;
  o.vy=2.427;life=Math.max(life,17);wait=.74;
  sound('boop');
  if(gap(ines)<6.5){ines.greet=1.3;call(ines,'Good catch, Miso!',1.86)}
 }
 function step(dt){
  if(!life){
   if(!ines.active||S.port.orange===S.day||S.hour<8.05||S.hour>=18.58)return;
   watch+=dt;drop();return
  }
  life-=dt;wait-=dt;
  if(life<=0||!ines.active||gap(cat)>24){reset();return}
  if(!S.port.ride&&gap(cat)<.681&&cat.y<.3&&o.y<.81&&wait<=0&&cat.speed>.74){
   o.vx=-3.88*sin(cat.yaw);o.vz=-3.88*cos(cat.yaw);o.vy=1.66;wait=.55;sound('boop')
  }
  const [hitX,hitZ]=move(o,o.vx*dt,o.vz*dt,.18,.36);
  if(hitX)o.vx*=-.55;
  if(hitZ)o.vz*=-.55;
  const ground=floorAt(o.x,o.z,o.y,.18);
  o.vy-=dt*15;o.y+=o.vy*dt;
  if(o.y<=ground){
   if(o.vy<-2.85&&gap(cat)<7)sound('foot',.76);
   o.vy=o.vy<-.673?-o.vy*.487:0;o.y=ground;
   o.vx*=1-1.93*dt;o.vz*=1-1.93*dt;
   fruit.rotation.z-=o.vx*dt*5.6;fruit.rotation.x+=o.vz*dt*5.6
  }
  const r=clamp(life*2,0,1);
  fruit.scale.setScalar(r);fruit.position.set(o.x,o.y+.177*r,o.z);
  shadow.scale.set(.624*r,.624*r,1);shadow.position.set(o.x,ground+.028,o.z)
 }
 return {step,bat,reset,get prompt(){return life>0&&wait<=0&&o.y<.57&&gap(cat)<o.r?o:null}}
}
