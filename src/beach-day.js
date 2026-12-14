import {PI,clamp,sin,cos,lerp} from './engine.js';
import {dayLength} from './summer.js';
import {terrain} from './shore.js';

// A visit is a walk in from one gate, a spell at the beach and a walk
// back. Sample the route by distance, even after the clock skips ahead.
const park=[[12.26,36.74],[12.26,43.71],[14.168,44.92],[21.019,44.91]];
const east=[[32.48,26.42],[36.62,26.41],[37.02,28.62]];
const visits=[
 [1,'mend',5.48,9.73,0x338995,0xe07f42,-PI/2,[...east,[36.77,35.29],[35.93,36.84]]],
 [5,'build',10.12,17.7,0xf18938,0x21999f,-1.613,[...park,[26.71,44.96],[27.02,46.52]]],
 [7,'dig',10.19,17.66,0x21a5b8,0x225585,.39,[...park,[24.66,44.813],[25.23,45.56]]],
 [6,'sun',10.8,17.84,0x348c95,0x195077,0,[...east,[36.49,29.64],[37.72,32.05],[38.29,32.13]]],
 [5,'read',11.18,18.24,0xea534d,0xa33d52,.14,[...park,[28.24,44.461],[30.65,43.365]]],
 [3,'serve',12.5,18.5,0x2ba889,0xc53346,PI/2,[[33.29,26.45],[36.62,26.41],[36.71,29.22],[34.753,29.856],[34.744,31.186]]],
 [7,'stroll',18.56,20.94,0x5d84bc,0x74395a,0,[[12.154,37.96],[12.154,43.36],[13.63,44.36],[21.15,44.35],[31.17,44.46],[36.34,43.39],[36.91,40.52],[36.72,29.72],[35.519,26.88],[33.12,26.23]]],
 [6,'stroll',18.56,20.94,0xe47548,0x344772,0,[[12.994,37.96],[12.994,42.84],[14.39,45.194],[21.15,45.23],[31.17,45.29],[37.434,44.131],[37.776,40.526],[37.57,29.58],[36.35,25.86],[33.12,25.41]]]
];
const seconds=dayLength/24;
export function beachGuests(){
 return visits.map(([id,role,from,until,shirt,cloth,facing,path],index)=>{
  let total=0;
  const route=path.map(([x,z],i)=>{
   if(i)total+=Math.hypot(x-path[i-1][0],z-path[i-1][1]);
   return {x,z,d:total}
  });
  return {beach:true,id,role,from,until,shirt,cloth,facing,route,index,total,
   x:route[0].x,z:route[0].z,y:0,active:false,angle:facing,guest:id>=5,sit:0,step:0,speed:0,pet:0,talk:0,greet:0,settle:0}
 })
}
function along(p,d,reverse){
 let i=1;
 while(i<p.route.length-1&&p.route[i].d<d)i++;
 const a=p.route[i-1],b=p.route[i],f=clamp((d-a.d)/(b.d-a.d),0,1);
 p.x=lerp(a.x,b.x,f);p.z=lerp(a.z,b.z,f);
 const turn=Math.atan2(b.x-a.x,b.z-a.z)+(reverse?PI:0);
 p.angle=turn+Math.atan2(sin(p.facing-turn),cos(p.facing-turn))*p.settle;
 p.y=terrain(p.x,p.z)
}
export function visitBeach(guests,S,dt){
 const cat=S.cat,near=!S.insideCafe&&((cat.x> -4&&cat.z>18)||(cat.z>12&&cat.x>22));
 for(const p of guests){
  p.active=near&&S.hour>=p.from&&S.hour<p.until;
  if(!p.active)continue;
  const age=(S.hour-p.from)*seconds,left=(p.until-S.hour)*seconds;
  if(p.role==='stroll'){
   const elapsed=S.still?S.time+Math.min(age,19.5):age;
   const f=elapsed/((p.until-p.from)*seconds)*2%2;
   p.settle=0;p.speed=.765;
   along(p,p.total*(f<1?f:2-f),f>=1)
  }else{
   const distance=Math.min(p.total,Math.min(age,left)*1.784);
   p.settle=clamp(1-(p.total-distance)/1.047,0,1);
   p.speed=(1-p.settle)*(S.still?0:1);
   along(p,distance,left<age);
   // A resident gives Miso the end of the towel when she comes to curl up.
   if(p.role==='read'||p.role==='sun'){
    const byTowel=Math.hypot(cat.x-p.route.at(-1).x,cat.z-p.route.at(-1).z)<2.169;
    p.yield=lerp(p.yield||0,byTowel?1:0,1-Math.exp(-dt*5));
    p.x+=p.yield*(p.role==='read'?-1.741:1.402)*p.settle;
    p.z+=.209*p.yield*p.settle;
    p.y=terrain(p.x,p.z)
   }
  }
  p.step+=p.speed*dt*5.16;p.greet=Math.max(0,p.greet-dt)
 }
}

export function dressVisitor(p){
 if(p.role==='build'||p.role==='dig'){
  p.root.scale.multiplyScalar(p.role==='dig'?.616:.666);
  p.head.scale.multiplyScalar(1.136)
 }
 if(p.role==='serve')p.root.scale.multiplyScalar(1.047)
}
export function beachPose(p,t){
 const {role,limbs,settle:s,body,head,hips}=p;
 const a=t*2.83+p.index,stroll=role==='stroll';
 p.tray.visible=false;
 if(stroll){
  head.rotation.y=(p.index===6?.49:-.49)*(.514+.473*sin(.86*t));
  head.rotation.x+=.042*cos(t*2);
  return
 }
 const child=role==='build'||role==='dig',sit=role==='read'||role==='sun';
 if(sit){
  const relax=s*(1-(p.yield||0));
  hips.position.y-=.773*relax;
  body.rotation.x-=relax*(role==='sun'?1.186:.332);
  head.rotation.x+=relax*(role==='sun'?.413:.729);
  if(role==='sun')for(const eye of p.eyes)eye.scale.y=1-.91*relax;
  for(const {arm,elbow,leg,knee,s:side} of limbs){
   leg.rotation.x-=relax*(1.667+.278*side);
   knee.rotation.x+=relax*(.504+.476*side);
   arm.rotation.x+=relax*(role==='sun'?.648:-.58);
   arm.rotation.z+=relax*side*(role==='sun'?.389:-.156);
   elbow.rotation.x-=relax*(role==='sun'?.195:.705)
  }
  return
 }
 const motion=sin(a),sew=role==='mend';
 body.rotation.x+=s*(child?.664+.112*motion:sew?.298:.094);
 head.rotation.x+=s*(child?.372:sew?.292:.149);
 hips.position.y-=s*(child?.464:sew?.165:.013);
 for(const {arm,elbow,leg,knee,s:side} of limbs){
  const stroke=sin(a*1.49+side*1.56);
  leg.rotation.x-=s*(child?.924:sew?.43:.044);
  knee.rotation.x+=s*(child?1.943:sew?.886:.083);
  arm.rotation.x-=s*(child?.929+.294*stroke:sew?1.051+.179*stroke:.689+.074*motion);
  elbow.rotation.x-=s*(sew?.452+.241*stroke:child?.116:.74+.221*stroke);
  arm.rotation.z-=s*side*(sew?.196:.061)
 }
 if(p.greet>0){
  limbs[0].arm.rotation.z=-1.926+.33*sin(8*t);
  head.rotation.x=-.016
 }
}
