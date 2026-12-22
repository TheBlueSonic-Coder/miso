import {PI,sin,cos} from './engine.js';
import {fishShift} from './promenade.js';
// The anchor is a waypoint on the resident's own route. Change duties
// without moving the resident instantly, except on a clock skip or load.
export const duties=[
 [[7,2,'Setting out breakfast','serve'],[10,3,'Serving espresso','serve'],[13,4,'Lunch on the terrace','serve'],[16,0,'Bringing out pastries','serve'],[18,3,'Pouring evening coffee','serve'],[21,2,'Clearing the tables','tidy']],
 [[5,0,'Checking the morning catch','inspect'],[9,3,'Unloading sardines','unload'],[12,1,'Watching the tide','look'],[14,0,'Sorting the catch','inspect'],[17,3,'Stacking the last crates','unload']],
 [[8,1,'Opening the fruit stall','sort'],[11,0,'Sorting the oranges','sort'],[14,3,'Taking a market break','look'],[16,4,'Checking the peaches','sort'],[19,1,'Packing the baskets','sort']],
 [[8,0,'Hanging sheets','hang'],[11,1,'Straightening the washing','hang'],[14,2,'Enjoying the sea breeze','look'],[16,1,'Folding the linen','fold']],
 [[6,0,'Watering the herbs','water'],[9,2,'Tending lemon trees','water'],[12,1,'Resting in the shade','look'],[15,3,'Watering the garden','water'],[19,2,'Checking the blossoms','inspect']]
].map(row=>row.map(([at,anchor,label,pose])=>({at,anchor,label,pose})));
export function dutyAt(id,hour){
 const row=duties[id];
 for(let i=row.length-1;i>=0;i--)if(row[i].at<=hour)return row[i];
 return row[0]
}
export function shift(p,S,dt){
 const job=dutyAt(p.id,S.hour);
 if(!dt||!p.duty){
  p.point=job.anchor;[p.x,p.z]=p.path[p.point];
  p.wait=p.id===0?14:5+p.id;
  p.work=0;p.visiting=false;p.talk=p.greet=p.pet=0
 }else if(job!==p.duty)p.wait=Math.min(p.wait,.6);
 p.duty=job
}
export const cafeBowl={x:4.87,y:0,z:2.075},sill={x:5.26,y:.871,z:3.648};
export const locals=[
 {name:'Sofia',role:'Café owner',place:'Caffè Sole',hours:[7,22],colour:'#ba4938',
  path:[[3.23,4.12],[3.37,5.06],[2.87,2.27],[2.61,-.83],[3.24,-1.06],[2.87,2.27]],
  first:'Ciao, little one! Hungry?',known:'Hello, Miso! I saved you a seat.'},
 {name:'Nico',role:'Fisherman',place:'West pier',hours:[5,19],colour:'#26688c',
  path:[[-22.86,-20.88],[-22.86,-17.4],[-22.86,-13.18],[-21.38,-12.52],[-22.86,-13.18],[-22.86,-17.4]],
  first:'A little deckhand! Mind those sardines.',known:'Miso! Same time tomorrow?'},
 {name:'Ines',role:'Greengrocer',place:'Market Lane',hours:[8,20],colour:'#29715b',
  path:[[-19.36,3.48],[-21.63,3.77],[-22.08,6.62],[-20.3,6.61],[-18.59,4.18]],
  first:'That nose knows a ripe peach!',known:'Miso, come sit in the shade.'},
 {name:'Aldo',role:'Tailor',place:'West balcony',hours:[8,18],colour:'#73539d',
  path:[[-4.67,2.49],[-4.67,3.66],[-4.67,1.56]],y:4.11,first:'Ciao! My best sheets are drying.',known:'Oh, Miso! A little help folding?'},
 {name:'Rosa',role:'Gardener',place:'Windmill Park',hours:[6,21],colour:'#ae5e17',
  path:[[18.02,29.17],[21.36,29.15],[21.36,33.6],[18.33,33.67],[18.02,29.17]],
  first:'You found the butterfly garden!',known:'Miso! The jasmine smells lovely today.'}
];
export function loadTown(data){
 const int=(v,lo,hi,def)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:def;
 const day=int(data.day,1,9999999,1);
 const bond=int(data.bond,0,4,0);
 const met=locals.map((_,i)=>i===0?bond>0:data.met?.[i]===true);
 return {hour:Number.isFinite(data.hour)&&data.hour>=0&&data.hour<24?data.hour:16.5,
  day,still:data.still===true,bond,met,mealDay:bond>=2?int(data.mealDay,0,day,0):0,
  visitDay:bond>=3?int(data.visitDay,1,day,day):0}
}
export function saveTown(S){
 return {hour:S.hour,day:S.day,still:S.still,met:S.met,bond:S.bond,mealDay:S.mealDay,visitDay:S.visitDay}
}
export const working=(id,hour)=>hour>=locals[id].hours[0]&&hour<locals[id].hours[1];
const breakfast=S=>S.hour>=6?S.day:S.day-1;
export const bowlFull=S=>S.bond>=1&&S.mealDay<breakfast(S);
export const invitation=S=>S.bond===3&&S.day>S.visitDay;
export function hint(S){
 if(S.bond===4)return 'Caffè Sole is home. Your bowl refills each morning and the window seat is yours.';
 if(S.bond===1)return 'Eat from the little blue bowl outside Caffè Sole, beside the red awning.';
 if(S.bond===2)return 'Nap on the striped cushion by the café window.';
 if(S.bond===3&&!invitation(S))return 'Visit Sofia on another day. Choose a time on the clock to skip ahead.';
 if(!working(0,S.hour))return 'Sofia is off duty. Look for her outside between 07:00 and 22:00.';
 return S.bond===3?'Sofia has something to ask you. Find her at Caffè Sole.':'Greet Sofia in the red apron on the right of the starting square.'
}
export function offer(S,p){
 if(!p.active)return null;
 const known=S.met[p.id];
 const label=p.id===0&&invitation(S)?'Visit Sofia':!known?'Greet '+p.name:p.id===3?'Call up to Aldo':p.id===1?'Visit Nico':'Ask '+p.name+' for pets';
 return {action:'person',label,person:p,x:p.x,z:p.z,y:0,r:p.id===3?2.93:2.32}
}
export function visit(S,id){
 const first=!S.met[id],person=locals[id];
 if(!working(id,S.hour))return null;
 S.met[id]=true;
 if(id===0){
  if(!S.bond)S.bond=1;
  if(invitation(S))return {adopt:true};
  return {first,line:['','I left a snack by the window.','Try the cushion, little one!','Come see me tomorrow, Miso.','Welcome home, my little Miso!'][S.bond]}
 }
 return {first,line:first?person.first:person.known}
}
export function meal(S){
 if(!bowlFull(S))return false;
 S.mealDay=breakfast(S);S.bond=Math.max(2,S.bond);return true
}
export function windowNap(S){
 if(S.bond<2)return false;
 if(S.bond===2){S.bond=3;S.visitDay=S.day}
 return true
}
export function adopt(S){
 if(!invitation(S))return false;
 S.bond=4;return true
}
export function createPeople(){
 return locals.map((person,id)=>{
  const [x,z]=person.path[0];
  return {...person,id,x,z,y:person.y||0,point:0,wait:id===0?14:1.7+id,step:0,angle:id===3?PI/2:id===1?0:-.44,
   greet:0,speed:0,talk:0,pet:0,active:false,carry:id===1,visiting:false,duty:null,work:0,wharf:null}
 })
}
export function movePeople(people,S,dt){
 for(const p of people){
  p.active=working(p.id,S.hour);
  p.greet=Math.max(0,p.greet-dt);p.talk=Math.max(0,p.talk-dt);p.pet=Math.max(0,p.pet-dt);
  p.speed=0;
  const close=Math.hypot(S.cat.x-p.x,S.cat.z-p.z);
  if(!p.active){p.visiting=false;p.duty=null;p.work=0;p.wharf=null;continue}
  if(p.id===1&&S.port&&fishShift(p,S,dt))continue;
  shift(p,S,dt);
  // Ines meets the cart on the fish side of her stall, leaving the
  // unloading space clear and keeping her normal route between visits.
  const receive=p.id===2&&S.port?.cart.elapsed>=0&&!S.port.cart.back;
  const attention=close<2.6&&S.cat.y<2.32||p.talk>0;
  if(attention&&!p.visiting)p.greet=1.27;
  p.visiting=attention;
  let angle=p.angle;
  if(attention)angle=p.id===3?PI/2:Math.atan2(S.cat.x-p.x,S.cat.z-p.z);
  else if(receive||(p.wait-=dt)<=0){
   const next=receive?0:(p.point+1)%p.path.length;
   const [x,z]=p.path[next],dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz);
   const step=Math.min(dist,dt*(p.id===1?1.24:p.id===3?.72:.96));
   if(dist>.0001){
    angle=Math.atan2(dx,dz);p.x+=dx*step/dist;p.z+=dz*step/dist;
    p.step+=step*5.4;p.speed=1;
   }
   if(dist<=step+.0001){
    p.point=next;
    if(receive)angle=S.port.cart.f>.87?-.202:PI;
    p.wait=p.point===p.duty.anchor?10:p.id===1?(p.point===3||!p.point?3.62:0):2.1+(p.point%3)*1.35;
   }
  }else if(p.id===1)angle=p.point===3?PI/2:PI;
  else if(p.id===3)angle=PI/2;
  else if(p.id===4)angle=p.point===3?-.43:p.point<2?-.7:1.42;
  else if(p.id===2)angle=p.point<2?PI:.32;
  else if(!p.id)angle=p.point<=1?-.67:PI/2;
  const atTask=!attention&&!p.speed&&p.point===p.duty.anchor;
  p.work+=(Number(atTask)-p.work)*Math.min(1,dt*4);
  if(p.id===1)p.carry=p.point<3||p.point===3&&p.wait>2.06;
  p.angle+=Math.atan2(sin(angle-p.angle),cos(angle-p.angle))*(1-Math.exp(-dt*9));
 }
}
