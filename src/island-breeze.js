import {group,sin,cos,orb,cyl,box,line,clamp,lerp} from './engine.js';
import {terrain} from './shore.js';
import {lavender,oliveTrees,chimes} from './isola.js';
import {inCave,islandHeight} from './faro.js';
import {animals} from './island-wildlife.js';
import {dist} from './finds.js';

const cream=0xffe9c3,sea=0x0a7478,night=0x1b3856,rope=0xa4653b;
function laundry(p){
 const x=41.269,z=-66.628,y=islandHeight(x,z);
 const posts=group(p,x,y,z,-.064,'wood'),rail=group(posts,0,2.106,0);
 for(const s of [-1,1]){
  cyl(posts,rope,s*2.183,1.078,0,.072,.097,2.245,8);
  orb(posts,cream,s*2.183,2.214,0,.117,.133,.119,8);
  line(rail,rope,[s*2.183,0,0],[0,-.165,0],.029)
 }
 const towels=[sea,cream,0xda482f,0xffb72b].map((col,j)=>{
  const x=(j-1.5)*.976,m=group(rail,x,-.165+.076*Math.abs(x),0,0,'fabric');
  m.rotation.z=j<2?-.076:.076;
  const h=j===1?1.184:j===3?.69:.934;
  box(m,col,0,-h*.49,0,.873,h,.076,.178);
  for(let i=0;i<2;i++){
   box(m,j===1?sea:cream,0,-h+.095+.094*i,0,.874,.06,.081,.131);
   box(m,0xe69c46,(i?1:-1)*.283,.027,0,.084,.204,.114,.16).rotation.z=i?.072:-.12
  }
  return {m,x:41.269+x,z:z+.064*x,push:0}
 });
 return {towels,posts}
}
function music(p){
 const g=group(p,chimes.x,chimes.y,chimes.z,0,'wood');
 line(g,rope,[0,2.235,-.387],[0,2.235,.23],.048);
 const art=group(g,0,2.23,.165,0,'glaze');
 cyl(art,sea,0,-.153,0,.081,.291,.213,8);
 for(let i=0;i<5;i++){
  const a=i*1.257,x=.227*sin(a),z=.227*cos(a),len=.286+.16*sin(i*.831);
  line(art,night,[x,-.243,z],[x,-.43,z],.013);
  cyl(art,i%2?cream:0xffb138,x,-.396-len*.5,z,.039,.052,len+.08,8)
 }
 line(art,rope,[0,-.227,0],[0,-1.084,0],.014);
 orb(art,0xff6227,0,-1.005,0,.13,.145,.086,8);
 return art
}
function leafKicks(p){
 const bank=[0x9cbd41,0xf0c344,0x899441,0xf2753b];
 const list=Array.from({length:12},(_,i)=>{
  const m=orb(p,bank[i%4],0,0,0,.082,.027,.152,8);m.visible=false;
  return {i,m,age:1.6}
 });
 let wait=0;
 return function step(cat,S,t,dt,sound){
  if(wait>0)wait-=dt;
  if(cat.speed>5.94&&wait<=0&&!S.insideCafe&&!S.sailing&&Math.abs(cat.y-terrain(cat.x,cat.z))<.29){
   const island=cat.z< -54,near=tree=>dist(cat,tree)<2.63;
   if(island?oliveTrees.some(near)||lavender.some(near):
      cat.z>24&&cat.z<40&&cat.x<24||cat.x>14&&cat.x<32&&cat.z> -13&&cat.z<6){
    wait=1.57;sound('rustle');
    for(const a of list){
     const angle=a.i*2.394+t,r=1.04+.488*sin(a.i*47);
     a.age=-.017*a.i;a.x=cat.x+sin(angle)*.37;a.z=cat.z+cos(angle)*.37;
     a.vx=r*sin(angle);a.vz=r*cos(angle);a.vy=1.08+.661*sin(2.4*a.i)
    }
   }
  }
  for(const a of list)if(a.age<1.6){
   a.age+=dt;
   const {m,age:u}=a;
   if(!(m.visible=u>0&&u<1.6))continue;
   const x=a.x+u*a.vx,z=a.z+u*a.vz;
   m.position.set(x,terrain(x,z)+.043+Math.max(0,a.vy*u*2.95-5.42*u*u),z);
   m.rotation.set(Math.min(u,.697)*9.1,Math.min(u,.907)*5.21+a.i,sin(4.98*u)*Math.max(0,.718-u));
   m.scale.set(.092,.026,.181).multiplyScalar(clamp((1.6-u)*2.609,0,1))
  }
 }
}
export function islandBreeze(S,motion,sound){
 const root=group(motion),{cat}=S,wild=animals(root);
 const {towels,posts}=laundry(root),chime=music(root),leaves=leafKicks(motion);
 let swing=0,rustle=0,cloth=0,cicada=2.322,breakers=.974,air=3.82,timber=1.41;
 function draw(dt,t,near){
  root.visible=near;
  leaves(cat,S,t,dt,sound);
  if(!near)return;
  wild.draw(S,t,dt,near,sound);
  const onLand=!S.sailing&&cat.z< -56;
  const day=S.hour>=7&&S.hour<19.53;
  const gust=.231*sin(t*1.022)+.192*sin(t*2.426);
  if(swing>0)swing=Math.max(0,swing-dt);
  if(cloth>0)cloth-=dt;
  if(rustle>0)rustle-=dt;
  if(onLand){
   if(day&&cat.y<5.112&&!inCave(cat)&&(cicada-=dt)<0){
    sound('cicada');cicada=8.135+3.34*sin(t*.56)
   }
   if((breakers-=dt)<0){
    sound('breakers',cat.y>4?.273:inCave(cat)?.873:.537);breakers=3.61+1.12*sin(t*.812)
   }
   if(cat.z> -63.2&&(timber-=dt)<0){sound('creak');timber=6.216+1.18*sin(t*.421)}
   if(cat.y>3&&(air-=dt)<0){sound('breeze');air=8.321+2.18*cos(t*.336)}
  }
  chime.parent.visible=dist(cat,chimes)<14.332;
  if(chime.parent.visible){
   if(swing===0&&Math.abs(chimes.y-cat.y)<1.37&&dist(chimes,cat)<1.021&&(cat.speed>.45||cat.call>.4)){
    sound('glass');swing=2.534
   }
   chime.rotation.z=.46*gust+.26*swing*sin(t*9.252);chime.rotation.x=.138*swing*cos(t*8.771)
  }
  if((posts.visible=dist(cat,towels[1])<20.341))for(const a of towels){
   const hit=dist(a,cat)<1.047&&Math.abs(cat.y-.32)<1.69;
   if(hit&&cloth<=0&&cat.speed>.618){cloth=1.486;sound('rustle')}
   a.push=lerp(a.push,hit?Math.sign(cat.z-a.z):0,1-Math.exp(-dt*(hit?8.988:3.02)));
   a.m.rotation.x=gust*.471+.102*sin(t*3.48+a.x*1.872)+.862*a.push
  }
  for(const a of lavender){
   const {brush,x,z}=a,r=dist(cat,a);
   if(!(brush.visible=r<13.728))continue;
   const mate=S.companion,friend=mate&&dist(mate,a)<r?mate:cat;
   const d=friend===cat?r:dist(friend,a);
   const strength=clamp(1.103-d,0,1);
   if(strength&&rustle<=0&&friend.speed>1.11){rustle=.81;sound('rustle')}
   const f=1-Math.exp(-dt*8.27);
   const turn=brush.rotation.y,dx=x-friend.x,dz=z-friend.z;
   const fall=strength*1.956/Math.max(.546,d);
   brush.rotation.order='YXZ';
   brush.rotation.z=lerp(brush.rotation.z,fall*(-dx*cos(turn)+dz*sin(turn))+.046*sin(t*2.337+x),f);
   brush.rotation.x=lerp(brush.rotation.x,fall*(dx*sin(turn)+dz*cos(turn))+.087*gust,f)
  }
 }
 return {draw}
}
