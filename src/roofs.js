import {moving} from './motion.js';
import {netZ} from './quayside.js';
import {leaf,bud,bloom} from './mould.js';
import {town,group,box,rock,cyl,orb,line,PI,TAU,cos,sin,wall,buildings,clamp,lerp} from './engine.js';

// Each route joins two actual roof edges, in a lane clear of both chimneys.
export const routes=[
 [0,1,'z',-8.8],[1,2,'z',-9.6],[2,6,'x',-6.5],[6,7,'x',-5.3],
 [7,8,'z',-29.4,true],[8,13,'z',-29.6],[13,14,'z',-28,true],[14,15,'x',33.3,true],
 [0,11,'z',-7.5],[0,3,'x',11.4,true],[3,4,'z',9.45],[4,5,'z',10.9],
 [3,12,'z',8.55],[4,9,'x',5.7],[9,10,'x',6.65],[10,17,'z',29,true],
 [17,16,'x',19.55,true],[16,12,'x',20.85],
 [7,18,'x',-5.46,true],[18,19,'x',-6.21],[19,20,'z',-47.5,true],[18,21,'z',-37.55],
 [20,22,'z',-46.68,true],[21,23,'z',-36.3],[23,22,'x',11.18],[23,8,'x',9.34],
 [14,24,'x',32.61],[24,25,'x',29.77,true]
];
export const perches=[],trellises=[],jumps=[],beams=[];
const rope=0xf0c283,teal=0x158f95,cream=0xfff5d6,oak=0xa8572a,light=0xe19347;
function paw(p,x,y,z,s,color=cream){
 const g=group(p,x,y,z);g.scale.setScalar(s);
 orb(g,color,0,-.073,0,.264,.19,.06);
 for(let i of [-1.5,-.5,.5,1.5])orb(g,color,i*.189,.233-Math.abs(i)*.09,0,.081,.107,.05).rotation.z=-i*.25;
}
function trellis(index,side,at,net=false){
 const h=buildings[index],dx=side==='e'?1:side==='w'?-1:0,dz=side==='s'?1:side==='n'?-1:0;
 const x=dx?h.x+dx*h.w/2:at,z=dz?h.z+dz*h.d/2:at;
 const y=h.block.surface(x,z);
 const g=group(town,x+dx*.31,0,z+dz*.31,Math.atan2(dx,dz));
 for(const i of [-1,1]){
  box(g,oak,i*.638,y*.5,0,.107,y+.19,.157);
  for(let j=0;!net&&j<y;j+=.58){
   const u=i*(.647+.097*sin(2*j)),f=j+.322;
   leaf(g,j%2<1?0x488249:0x84a634,u,f,.096,.367,-i*(.447+.28*sin(6*j)));
   if(j%3<1.6){
    bloom(g,j%2<1?0xeb2867:0xff5988,u+i*.074,f,.234,.218+.031*cos(3*j),i*2+j).rotation.y=.25*i;
    bud(g,0xfa5277,u+i*.189,f+.18,.171,.089,i+j)
   }
  }
 }
 if(net){
  // Diamond-knotted trammel net held away from the plaster by oak pegs.
  for(let n=0;n<14;n++)for(let i=0;i<4;i++){
   const a=-.64+i*.32,h=.14+n*(y-.21)/14;
   line(g,n%3?rope:cream,[a,h,.095],[a+.32,h+(y-.21)/14,.091],.027,.027,6);
   line(g,rope,[a+.32,h,.091],[a,h+(y-.21)/14,.095],.025,.025,6);
   if(i===0||i===3)orb(g,n%3===0?0xf26738:rope,i===0?-.67:.67,h,.147,.092,.122,.092,8)
  }
 }else for(let j=.29;j<y;j+=.488)box(g,light,0,j,.026,1.373,.103,.146,.062);
 for(let j of [.26,y-.65]){
  box(g,teal,0,j+.59,.165,.971,.817,.11,.114);
  paw(g,0,j+.57,.244,1)
 }
 const bottom={x:x+dx*1.073,z:z+dz*1.073,y:0},top={x:x-dx*.994,z:z-dz*.994};
 top.y=h.block.surface(top.x,top.z);
 trellises.push({id:index,dx,dz,x,z,y,top,bottom,net})
}
function landingPoint(h,axis,lane,s){
 const x=axis==='x'?h.x+s*(h.w*.5-.88):lane,z=axis==='z'?h.z+s*(h.d*.5-.88):lane;
 return {x,z,y:h.block.surface(x,z),house:h.id}
}
function tilt(g,h){
 const b=h.block,x=g.position.x,z=g.position.z;
 const dx=(b.surface(x+.05,z)-b.surface(x-.05,z))*10,dz=(b.surface(x,z+.05)-b.surface(x,z-.05))*10;
 g.rotation.set(-Math.atan(dz),0,Math.atan(dx))
}
function jumpPad(p,q){
 const a=group(town,p.x,p.y+.047,p.z);tilt(a,buildings[p.house]);
 const g=group(a,0,0,0,Math.atan2(p.x-q.x,p.z-q.z));
 box(g,teal,0,0,0,1.37,.076,1.126,.077);
 for(let d of [-1,1]){
  box(g,cream,d*.588,.043,0,.047,.016,1.114);
  for(let i of [0,1])box(g,cream,d*.156,.048,.191-i*.351,.42,.024,.116).rotation.y=-d*.662
 }
}
function bridge(a,b,axis){
 const xOnly=axis==='x',cross=xOnly?'z':'x';
 const ah=buildings[a.house].block,bh=buildings[b.house].block;
 const s=Math.sign(b[axis]-a[axis]),p={...a},q={...b};
 p[axis]+=s*.795;q[axis]-=s*.795;
 p.y=ah.surface(p.x,p.z)+.075;q.y=bh.surface(q.x,q.z)+.075;
 const span=Math.abs(q[axis]-p[axis]),g=group(town,(p.x+q.x)/2,0,(p.z+q.z)/2,xOnly?(s>0?0:PI):(-s*PI/2));
 const y=f=>lerp(p.y,q.y,f)-.517*f*(1-f),n=Math.ceil(span/.52);
 const plank=wall(g.position.x,g.position.z,xOnly?span:1.14,xOnly?1.14:span,Math.max(p.y,q.y)+.02,Math.min(p.y,q.y)-.29,'beam');
 plank.surface=(x,z)=>y(clamp(((xOnly?x:z)-p[axis])*s/span,0,1));plank.axis=axis;plank.cross=cross;
 for(let j=0;j<n;j++){
  let u=(j+.5)/n;
  const part=group(g,span*(u-.5),y(u),0);
  part.rotation.z=Math.atan2(q.y-p.y-.517*(1-2*u),span);
  box(part,j%3?0xd88545:0xeaa95b,0,-.076,0,span/n-.018,.131,1.154,.037);
  for(let k of [-1,1]){
   cyl(part,0x675843,0,.002,k*.421,.032,.032,.021,6);
   line(g,oak,[span*(j/n-.5),y(j/n)-.17,k*.414],[span*((j+1)/n-.5),y((j+1)/n)-.17,k*.414],.077)
  }
 }
 for(let j of [-1,1])for(let k of [-1,1]){
  const h=j<0?p.y:q.y;let x=j*(span/2-.205);
  cyl(g,oak,x,h+.137,k*.573,.064,.084,.611);cyl(g,rope,x,h+.338,k*.573,.094,.094,.108)
 }
 beams.push(plank)
}
function connect([id,id2,axis,lane,beam]){
 const h=buildings[id],k=buildings[id2],s=Math.sign(k[axis]-h[axis]);
 let a=landingPoint(h,axis,lane,s),b=landingPoint(k,axis,lane,-s);
 if(beam)bridge(a,b,axis);
 else{jumpPad(a,b);jumpPad(b,a);jumps.push({a,b,axis})}
}
const perchColors=[0x137f9d,0xcd515e,0x4a80b7,0xf29935,0x1a9d82,0xa45e96];
function hideaway(house,name){
 let h=buildings[house],i=perches.length,c=perchColors[i];
 const x=h.x,z=h.z,y=h.block.surface(x,z)+.152;
 const g=group(town,x,y,z);
 wall(x,z,2.89,2.55,y,y-.498,'deck');
 box(g,0x925733,0,-.359,0,2.78,.51,2.453);
 for(let j=0;j<9;j++)box(g,j%2?0xc87540:0xd9894e,.32*(j-4),-.103,0,.312,.19,2.55);
 box(g,c,0,.025,0,2.588,.045,2.24,.055);
 for(let k of [-1,1]){
  box(g,cream,0,.054,k*.93,2.534,.015,.074);
  for(let j=-5;j<=5;j++)box(g,cream,k*1.315,.046,j*.185,.182,.032,.063)
 }
 orb(g,cream,.45,.121,.506,.633,.132,.359).rotation.y=.373;
 orb(g,c,.45,.156,.506,.557,.124,.324).rotation.y=.373;
 cyl(g,0xd56c42,-1,.275,-.76,.315,.194,.461);
 for(let j=0;j<10;j++){
  let a=j*2.407;
  orb(g,j%2?0x72b043:0x428840,-1+cos(a)*.19,.656,-.76+sin(a)*.19,.084,.339,.113,7).rotation.z=cos(a)*.79;
  rock(g,j%2?0xff5073:0xffba37,-1+cos(a)*.24,.924+.113*sin(j*7),-.76+sin(a)*.238,.127)
 }
 const plume=group(moving,x,y+1.127,z);
 line(plume,cream,[-.36,-.53,0],[.313,.56,0],.041,.018);
 for(let j=0;j<9;j++){
  const u=j/8;for(let d of [-1,1]){
   const barb=orb(plume,d>0?0x0cd8cd:0x15a9be,-.246+.51*u+d*.101,-.287+u*.803-d*.063,0,.137-.052*u,.202-.057*u,.061);
   barb.rotation.z=d>0?-1.2:.13
  }
 }
 for(let i=0;i<3;i++){
  let t=group(plume,.54*cos(TAU*i/3),.584*sin(TAU*i/3),0);
  orb(t,cream,0,0,0,.02,.096,.022);orb(t,cream,0,0,0,.077,.022,.026)
 }
 perches.push({id:i,x,z,y,house,name,plume})
}
export function roofDetails(){
 trellis(0,'e',8.67);trellis(3,'w',10.14);trellis(6,'n',-21.7);
 trellis(9,'n',18.4);trellis(13,'e',20.21);trellis(12,'s',9.21);
 trellis(8,'e',10.62);trellis(17,'w',22.1);
 trellis(18,'w',netZ,true);trellis(25,'e',31.73);
 routes.forEach(connect);
 hideaway(2,'Harbour Hideaway');hideaway(4,'Café Canopy');hideaway(7,'Market Loft');
 hideaway(15,'Sunset Corner');hideaway(12,'Windmill Watch');hideaway(10,'Lemon Lookout')
}
export function roofChoices(cat){
 let list=[];
 const offer=(point,range,kind,label,target,info)=>{
  const d=Math.hypot(point.x-cat.x,point.z-cat.z);
  if(d<range&&Math.abs(cat.y-point.y)<.85)list.push({point,kind,label,target,info,score:d/range})
 };
 for(let t of trellises){
  offer(t.bottom,1.89,'up',t.lighthouse?'Climb the lighthouse':t.net?'Climb the net':'Climb the trellis',t.top,t);
  offer(t.top,1.26,'down',t.net?'Climb down the net':'Climb down',t.bottom,t)
 }
 for(const {a,b,ridge} of jumps){
  if(ridge){
   const d=Math.hypot(a.x-cat.x,a.z-cat.z);
   if(d<1.514&&Math.abs(cat.y-a.y)<.478){
    const label=ridge===1?'Leap onto the stones':ridge===4?'Leap over Echo Cave':ridge===5?'Leap to the lavender':'Leap to the next stone';
    list.push({point:a,kind:'leap',label,target:b,score:d/1.514,ridge})
   }
   continue
  }
  offer(a,1.69,'leap','Leap across',b);offer(b,1.69,'leap','Leap across',a)
 }
 for(const p of perches)offer(p,1.52,'rest','Nap at '+p.name,p);
 return list.sort((a,b)=>a.score-b.score)[0]
}
// Animate the approach, alternating paw strokes and the final pull over the eaves.
export function startRoute(cat,choice){
 const {point,kind,target}=choice;
 const distance=Math.hypot(cat.x-point.x,cat.z-point.z),len=Math.hypot(point.x-target.x,point.z-target.z);
 cat.route={...choice,from:{x:cat.x,y:cat.y,z:cat.z},elapsed:0,approach:distance/4.52,duration:kind==='leap'?.48+len*.078:1.62+Math.abs(target.y-point.y)*.082};
 cat.vy=cat.speed=0;
}
// Sample the same arc when selecting a landing and when animating it.
// Turn the shoulders into the lane before the paws reach the paving.
export function curvedLeap(cat,p,q,s){
 const bow=4*s*(1-s),t=clamp((s-.14)/.74,0,1);
 const yaw=Math.atan2(p.x-q.x,p.z-q.z),delta=q.yaw-yaw;
 cat.x=lerp(p.x,q.x,s)+q.bendX*bow;cat.z=lerp(p.z,q.z,s)+q.bendZ*bow;
 cat.yaw=yaw+Math.atan2(sin(delta),cos(delta))*t*t*(3-2*t)
}
export function updateRoute(cat,dt){
 const r=cat.route,{point:p,from:f,target:q,kind,approach,duration,info}=r;
 const time=(r.elapsed+=dt),jump=kind==='leap';
 const aim=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
 const s=clamp((time-approach)/duration,0,1),u=clamp(time/(approach||.001),0,1);
 if(time<approach){
  cat.x=lerp(f.x,p.x,u);cat.z=lerp(f.z,p.z,u);cat.y=lerp(f.y,p.y,u);cat.speed=4;
  cat.yaw=aim(f,p);return false
 }
 cat.yaw=kind==='down'?aim(q,p):aim(p,q);
 if(jump){
  const arc=r.arc??(1.52+Math.abs(q.y-p.y)*.21);
  if(r.alight)curvedLeap(cat,p,q,s);
  else{cat.x=lerp(p.x,q.x,s);cat.z=lerp(p.z,q.z,s)}
  cat.y=lerp(p.y,q.y,s)+4*arc*s*(1-s);
  cat.vy=(q.y-p.y+4*arc*(1-2*s))/duration;cat.speed=5;
 }else{
  const a=kind==='down'?1-s:s,t=clamp((a-.74)/.26,0,1);
  const reach=lerp(1.08,.862,clamp(a*5,0,1))*(1-t)-.994*t;
  cat.x=info.x+info.dx*reach;cat.z=info.z+info.dz*reach;
  cat.y=lerp(info.bottom?.y||0,info.top.y,t>0?1:Math.min(1,a/.74))+.655*sin(t*PI);
  cat.climb=clamp(Math.min(a*8,(1-a)*5),0,1);cat.speed=3.68;
 }
 if(s<1)return false;
 cat.x=q.x;cat.y=q.y;cat.z=q.z;cat.route=null;cat.climb=cat.vy=cat.speed=0;cat.landing=.27;return true
}
export function tickRoofs(t,found){
 for(let p of perches){
  p.plume.visible=!found.has(p.id);
  p.plume.position.y=p.y+1.06+.13*sin(2.55*t+p.id);p.plume.rotation.y=.64*sin(t*1.37+p.id)
 }
}
