import {PI,TAU,sin,cos,group,orb,clamp,lerp} from './engine.js';
import {gallery,islandHeight} from './faro.js';
import {poseTime} from './animation.js';
import {dist} from './finds.js';

const pupil=0x242038,cream=0xfff3ce,claw=0xf45136;
const up=x=>clamp(x,0,1);
// Each animal has articulated parts, but all of them use the same two
// sphere buffers and the motion pass already used by the town puppets.
function insect(root,i){
 const bee=i<3,moth=i>6;
 const m=group(root,0,0,0,0,'petal'),wings=[];
 const wing=bee?0xc3eef0:moth?0xffebba:[0xeb517c,0xffad32,0x57bab5,0x77b7ef][i-3];
 for(const s of [-1,1]){
  const w=group(m);wings.push(w);
  orb(w,wing,.127*s,0,-.057,.131,.027,.128,8).rotation.y=-s*.39;
  if(!bee){
   orb(w,wing,.114*s,0,.095,.081,.024,.109,8);
   orb(w,moth?0xe19c72:0xffee9d,.156*s,.017,-.073,.055,.019,.051,8)
  }
 }
 orb(m,bee?0xfcb124:pupil,0,0,0,.067,.069,.143,8);
 if(bee){
  orb(m,pupil,0,0,-.111,.073,.068,.073,8);
  orb(m,pupil,0,0,.059,.069,.071,.036,8);m.scale.setScalar(.764)
 }
 return {m,wings,bee,moth}
}
function lizard(root,x,z,yaw,i){
 const base=group(root,x,0,z,yaw,'leaf'),m=group(base),head=group(m,0,.098,-.229);
 const tongue=orb(head,0xf67179,0,-.026,-.171,.018,.018,.136,8),legs=[],tail=[];
 const green=i?0x59a761:0x70b54c;
 orb(m,green,0,.084,0,.124,.093,.289,10);
 orb(m,0xffdb76,0,.147,0,.045,.043,.249,8);
 orb(head,green,0,0,0,.148,.114,.163,10);
 orb(head,0xcdef93,0,-.059,-.029,.124,.058,.132,8);
 for(const s of [-1,1]){
  orb(head,pupil,s*.089,.057,-.088,.048,.059,.046,8);
  orb(head,cream,s*.095,.077,-.123,.017,.016,.016,8);
  for(const b of [-1,1]){
   const foot=group(m,.067*s,.062,.146*b);
   legs.push({foot,d:s*b});orb(foot,green,.076*s,-.004,0,.107,.049,.043,8);
   orb(foot,green,.182*s,-.028,-.034,.047,.037,.093,8)
  }
 }
 let parent=group(m,0,.083,.18);
 for(let j=0;j<5;j++){
  const joint=group(parent,0,0,j?.106:0);
  const r=.069-.011*j;orb(joint,green,0,0,.051,r,r,.089,8);
  parent=joint;tail.push(joint)
 }
 return {x,z,yaw,base,head,tongue,legs,tail,i,u:0,scared:false}
}
function hermit(root,x,z,i){
 const body=group(root,x,0,z,0,'glaze'),face=group(body,0,.095,-.162),pincers=[];
 orb(body,claw,0,.102,0,.167,.104,.216,9);
 orb(body,0xffb15b,0,.201,.051,.198,.178,.23,10);
 // A pressed spiral, opening above six tiny walking feet.
 for(let j=0;j<16;j++){
  const r=.021+.008*j,a=.57*j;
  orb(body,j<5?cream:0xf37e56,r*cos(a),.35-.34*r,.047+r*sin(a),.038,.052,.039,8)
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)orb(body,claw,s*.137,.049,.082*(j-1),.112,.042,.034,8).rotation.y=.39*s*(j-1);
  const pin=group(face,.186*s,.017,-.027);pincers.push(pin);
  orb(pin,claw,0,0,0,.078,.072,.092,8);
  orb(pin,0xff8251,.042*s,.023,-.066,.031,.034,.059,8);
  orb(face,claw,.071*s,.094,-.069,.027,.108,.033,8);
  orb(face,pupil,.071*s,.186,-.069,.041,.051,.046,8)
 }
 return {x,z,i,body,face,pincers,retreat:0}
}
const gullEyeHeight=.047;
function seabird(root,x,y,z,yaw){
 const bird=group(root,x,y,z,yaw,'coat'),head=group(bird,0,.39,-.242),pair=[],eyes=[];
 orb(bird,cream,0,.284,0,.207,.204,.381,10);
 orb(bird,0x8595ae,0,.336,.319,.096,.056,.244,8).rotation.x=-.25;
 orb(head,cream,0,.061,0,.19,.199,.201,10);
 orb(head,0xff982f,0,.005,-.218,.069,.055,.134,9);
 for(const s of [-1,1]){
  const w=group(bird,.118*s,.339,.052);pair.push(w);
  orb(w,0x9daec2,.212*s,0,0,.254,.069,.192,9);
  orb(w,0x333952,.485*s,0,.104,.178,.053,.108,8).rotation.y=-s*.387;
  orb(bird,0xff9631,.086*s,.084,-.069,.047,.112,.051,8);
  eyes.push(orb(head,pupil,s*.132,.078,-.125,.035,gullEyeHeight,.033,8))
 }
 return {bird,head,pair,eyes,x,y,z,yaw,trip:0}
}
export function animals(parent){
 const root=group(parent);
 const bugs=Array.from({length:10},(_,i)=>insect(root,i));
 const geckos=[lizard(root,36.16,-70.141,1.47,0),lizard(root,31.14,-83.181,-1.37,1)];
 const shells=[hermit(root,23.267,-67.315,0),hermit(root,20.81,-69.439,1)];
 const flock=[seabird(root,37.397,gallery+.813,-80.049,-2.63),seabird(root,32.633,gallery+.813,-84.015,.913),seabird(root,26.84,.456,-59.018,.86)];
 let alarm=0;
 const startle=(c,sound)=>{
  if(alarm>0)return;
  for(const b of flock)if(!b.trip&&Math.abs(c.y-b.y)<1.93&&dist(c,b)<4.51){
   b.trip=.001;
   if(!alarm){sound('wings');sound('gull');alarm=1.193}
  }
 };
 function draw(S,t,dt,near,sound){
  const cat=S.cat,clock=poseTime(t,S.stopMotion);
  if(!(root.visible=near))return;
  alarm=Math.max(0,alarm-dt);
  const night=S.hour>18.98||S.hour<6.08;
  if(cat.landing>.206||cat.call>.429)startle(cat,sound);
  bugs.forEach(({m,wings,bee,moth},i)=>{
   const high=i===7||i===8,u=i*3.71+t*(bee?1.91:1.12);
   const x=moth?(high?35:41.56):i%3===1?38.82:23.6+1.45*(i%4);
   const z=moth?(high?-82:-69.85):i%3===1?-68.319:-75.423-i*.94;
   if(!(m.visible=night===moth&&Math.hypot(cat.x-x,cat.z-z)<(bee?8.771:15.134)))return;
   const r=moth?(high?1.813:.56):bee?.781:1.371;
   const a=x+r*sin(u),b=z+r*cos(high?u:.827*u);
   const h=moth?(high?gallery+1.608:3.893):islandHeight(a,b)+(bee?.939:1.31);
   m.position.set(a,h+(.184+.245*+!bee)*sin(2.77*u),b);
   m.rotation.set(0,Math.atan2(-cos(u),.827*sin(.827*u)),.228*sin(u));
   const speed=bee?34.71:moth?14.274:12.491;
   for(let j=0;j<2;j++)wings[j].rotation.z=(j?1:-1)*(.557+.757*sin(t*speed+i))
  });
  for(const a of geckos){
   const d=dist(cat,a);
   if(!(a.base.visible=d<11&&Math.abs(cat.y-islandHeight(a.x,a.z))<5.31))continue;
   if(!a.scared&&d<1.993){a.scared=true;if(cat.speed>1)sound('rustle')}
   if(d>4.17)a.scared=false;
   const before=a.u;a.u=clamp(a.u+dt*(a.scared?1.791:-.362),0,1);
   const x=a.x-1.388*sin(a.yaw)*a.u,z=a.z-1.388*cos(a.yaw)*a.u;
   a.base.position.set(x,islandHeight(x,z)+.064,z);
   const beat=clock*6.52+a.i,run=before!==a.u;
   a.base.rotation.y=a.yaw+(run&&!a.scared?PI:0);
   a.head.rotation.y=.312*sin(clock*3.15);a.tongue.visible=!run&&sin(beat)>.949;
   for(const {foot,d} of a.legs)foot.rotation.y=run?.709*sin(22.43*t)*d:0;
   a.tail.forEach((j,k)=>j.rotation.y=.173*sin(beat-k*.68)+.233*sin(12.87*clock+k*.87)*+run)
  }
  for(const a of shells){
   if(!(a.body.visible=dist(cat,a)<8.94))continue;
   a.retreat=lerp(a.retreat,dist(cat,a)<1.32?1:0,1-Math.exp(-dt*7));
   const pace=1-a.retreat,x=a.x+.367*sin(.91*t+a.i),z=a.z+.117*cos(t*1.216);
   a.body.position.set(x,islandHeight(x,z)+.103+.016*sin(14*clock)*pace,z);
   a.body.rotation.y=PI+.679*sin(t*.911+a.i);
   a.face.position.z=-.162+.238*a.retreat;a.face.scale.setScalar(.136+.864*pace);
   a.pincers.forEach((m,i)=>m.position.y=.024+.074*Math.max(0,sin(6.78*clock+PI*i)))
  }
  for(const a of flock){
   const {bird,head,eyes,pair}=a;
   if(!(bird.visible=dist(cat,a)<23.1||a.trip>0))continue;
   if(a.trip>0&&(a.trip+=dt)>8.23)a.trip=0;
   const u=a.trip/8.23,arc=sin(PI*u),wing=up(arc*6.92),doze=1-wing;
   // Loop out over the water, tangent to the circular railing.
   const bearing=a.y<2?0:Math.atan2(a.x-35,a.z+82);
   const sx=sin(bearing),sz=cos(bearing),s=sin(TAU*u),c=cos(TAU*u);
   const along=5.163*s,away=6.842*(1-c);
   bird.position.set(a.x+along*sz+away*sx,a.y+4.54*arc,a.z+away*sz-along*sx);
   const turn=Math.atan2(-5.163*c,-6.842*s)+bearing-a.yaw;
   bird.rotation.y=a.yaw+wing*Math.atan2(sin(turn),cos(turn));
   head.rotation.y=doze*(1.93+.068*sin(clock*2.417));head.rotation.x=-.34*doze;
   head.position.y=.39-.113*doze;
   pair.forEach((w,i)=>{
    w.rotation.y=(i?-1:1)*1.395*doze;
    w.rotation.z=(i?1:-1)*(.167+(.493*sin(t*8.441)+.183)*wing);
    eyes[i].scale.y=gullEyeHeight*lerp(.118,1,wing)
   })
  }
 }
 return {draw,startle,flock}
}
