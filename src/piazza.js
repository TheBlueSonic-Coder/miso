import {PI,sin,cos,clamp,lerp} from './engine.js';
import {dayLength} from './summer.js';
import {centre} from './cafe.js';

// Each customer has a regular table and a short approach ending beside
// the chair. Coordinates use the existing terrace and salon layouts.
export function createCustomers(){
 const tables=[
 {name:'Bea',seat:[4.562,-2.295],angle:0,route:[[1.29,12.4],[1.29,-2.295],[3.52,-2.295]],
  visits:[[7.25,9.25],[11.5,13.75],[16,18],[19.5,21.25]],line:'Ciao, Miso! Keeping Sofia company?'},
 {name:'Marco',seat:[4.557,-5.555],angle:0,route:[[1.64,-13.8],[1.64,-5.555],[3.48,-5.555]],
  visits:[[8.5,10.75],[12.5,15],[16.25,17.5],[18,20.75]],line:'What a fine set of whiskers!'},
 {name:'Celia',seat:[centre-5.55,-1.35],angle:PI/2,indoors:true,
  route:[[centre,5.49],[centre,.23],[centre-5.55,.23],[centre-5.55,-.31]],
  visits:[[7.5,10],[11,13],[15.5,18.75],[19.75,21.75]],line:'Miso! Have you seen my teaspoon?'}
 ];
 return tables.map((a,i)=>{
  const path=a.route.map(([x,z])=>({x,z,d:0}));
  for(let j=1;j<path.length;j++){
   const b=path[j],prev=path[j-1];
   b.d=prev.d+Math.hypot(b.x-prev.x,b.z-prev.z)
  }
  return {...a,angleSeat:a.angle,indoors:!!a.indoors,guest:true,id:5+i,path,x:a.seat[0],y:0,z:a.seat[1],
   duration:path.at(-1).d/1.72+1.05,step:0,speed:0,sit:0,active:false,greet:0,talk:0,pet:0,look:0}
 })
}
const ease=k=>k*k*(3-2*k);
export function moveCustomers(guests,S,dt){
 for(const p of guests){
  const visit=p.visits.find(([a,b])=>a<=S.hour&&S.hour<b);
  p.active=!!visit;
  if(!visit){p.visit=null;p.talk=p.greet=p.look=0;continue}
  const from=(S.hour-visit[0])*dayLength/24,until=(visit[1]-S.hour)*dayLength/24;
  if(!dt||visit!==p.visit){
   p.visit=visit;p.talk=p.greet=p.look=0;p.angle=p.aim=p.indoors?PI:0;
   p.arrived=from;p.leaving=until<p.duration?until:Infinity
  }else{
   p.arrived+=dt;
   if(until<p.duration)p.leaving=Math.min(until,p.leaving-dt)
  }
  const out=p.leaving<p.duration,seconds=out?p.leaving:p.arrived;
  if(seconds<0){p.active=false;continue}
  const last=p.path.at(-1),d=Math.min(last.d,seconds*1.72);
  p.speed=0;p.sit=ease(clamp((seconds-p.duration+1.05)/1.05,0,1));
  if(p.sit>0){
   p.x=lerp(last.x,p.seat[0],p.sit);p.z=lerp(last.z,p.seat[1],p.sit);p.aim=p.angleSeat
  }else{
   let i=1;while(i<p.path.length-1&&p.path[i].d<d)i++;
   const a=p.path[i-1],b=p.path[i],f=(d-a.d)/(b.d-a.d);
   p.x=lerp(a.x,b.x,f);p.z=lerp(a.z,b.z,f);
   p.aim=Math.atan2(b.x-a.x,b.z-a.z)+(out?PI:0);
   p.speed=1;p.step+=dt*8.1
  }
  p.angle+=Math.atan2(sin(p.aim-p.angle),cos(p.aim-p.angle))*(dt?1-Math.exp(-dt*10):1);
  p.talk=Math.max(0,p.talk-dt);p.greet=Math.max(0,p.greet-dt);
  const near=p.indoors===!!S.insideCafe&&Math.hypot(S.cat.x-p.x,S.cat.z-p.z)<3.8&&S.cat.y<2;
  const looking=near||p.talk>0;
  if(looking&&!p.visiting)p.greet=1.23;
  p.visiting=looking;
  const yaw=Math.atan2(S.cat.x-p.x,S.cat.z-p.z)-p.angle;
  p.look=lerp(p.look,looking?clamp(Math.atan2(sin(yaw),cos(yaw)),-1,1):0,Math.min(1,dt*6))
 }
}
export function nearbyCustomer(S){
 let best=null,d=6.65;
 for(const p of S.customers){
  if(!p.active||!!S.insideCafe!==p.indoors||S.cat.y>3)continue;
  const gap=Math.hypot(S.cat.x-p.x,S.cat.z-p.z);
  if(gap<d){best=p;d=gap}
 }
 return best
}
export function service(S){
 const outside=S.customers.filter(p=>p.active&&!p.indoors).length;
 const inside=S.customers.find(p=>p.active&&p.indoors);
 const terrace=['Quiet terrace','One terrace guest','Two terrace guests'][outside];
 return terrace+' · '+(inside?inside.name+' inside':'Free table inside')
}
