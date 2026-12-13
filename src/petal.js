import {clamp,cos,sin,floorAt,v} from './engine.js';
import {poseTime} from './animation.js';

const ease=u=>u*u*(3-2*u);
// A passing petal is scenery. Its brief hold on Miso's attention never
// changes the current action, simulation clocks, controls or saved story.
export function fallingPetal(){
 const origin=v(),land=v(),point=v();
 let rest=0,launch=null,side=1,next=2.15,tracking=false;
 const wind={point,visible:false,size:0,age:0,ear:0,blink:0};
 function reset(){
  rest=0;launch=null;next=2.15;tracking=false;
  wind.visible=false;wind.size=wind.ear=wind.blink=0
 }
 function tick(cat,dt,clock,stopped,indoors=false){
  const {x,y,z,yaw,bodySize=1}=cat;
  if(indoors){reset();return null}
  const sit=cat.trick==='sit';
  const quiet=cat.speed<.055&&y<.04&&Math.abs(cat.vy)<.01&&!cat.route&&!cat.climb
   &&!cat.hiding&&!cat.sleeping&&!cat.crouch&&!cat.petted&&!(cat.stalk>.05)&&!cat.call
   &&!(cat.eating>.05)&&!cat.happy&&(!cat.trick||sit)&&(!cat.autoTrick||cat.autoTrick==='sit');
  const near=quiet&&Math.abs(x)<3.68&&z>5.6&&z<12.42;
  if(!near){rest=0;next=2.15;tracking=false}
  else rest+=dt;
  const t=poseTime(clock,stopped);
  if(launch===null&&near&&rest>=next+(sit?1.81:0)){
   next=rest+21.7+2.14*sin(t);
   // Try both shoulders. Keep the landing spot off the box and the pots.
   for(let j=0;j<2;j++){
    side*=-1;
    const dx=.638*side*bodySize,dz=-(.94+.18*Number(sit))*bodySize;
    land.set(x+dx*cos(yaw)+dz*sin(yaw),.033,z+dz*cos(yaw)-dx*sin(yaw));
    if(floorAt(land.x,land.z,5,.16)>.01||Math.abs(land.x)>3.67)continue;
    const from=land.x<x?-1:1;
    origin.set(from*4.13,3.48,clamp(land.z+.14,7.71,11.36));
    launch=t;tracking=true;break
   }
  }
  wind.ear=wind.blink=0;
  if(launch===null)return null;
  const age=t-launch,fall=2.78,u=clamp(age/fall,0,1);
  if(age>5.85){
   launch=null;wind.visible=false;wind.size=0;return null
  }
  const drift=sin(u*Math.PI);
  point.copy(origin).lerp(land,ease(u));
  point.y=land.y+(origin.y-land.y)*(1-u)*(1-.11*u)+.092*sin(16*u)*drift;
  point.x+=.29*side*sin(11*u)*drift;
  point.z+=.301*cos(12*u)*drift;
  wind.age=age;wind.visible=true;wind.fall=u;
  wind.size=ease(clamp(age/.27,0,1))*ease(clamp((5.85-age)/.91,0,1));
  if(!tracking||!near||age>fall+.68)return null;
  wind.ear=side*Math.max(0,sin(clamp((age-.16)/.46,0,1)*Math.PI));
  wind.blink=ease(clamp(1-Math.abs(age-fall-.274)/.31,0,1));
  return wind
 }
 return {wind,tick,reset}
}
