import {T,v,PI,clamp,lerp,cos,sin,onLand,inside,nearbyBlocks,viewDistance} from './engine.js';
import {landing} from './quayside.js';
import {curvedLeap} from './roofs.js';
import {dayLength} from './summer.js';

// Centripetal curves keep the two tight bends inside the market street.
// Sample once by distance. Wheels, driver and rider share the same origin.
const stops=[
 [landing.x,landing.z],[-42.41,-8.77],[-43.15,-6.01],[-43.13,-3.72],
 [-42.071,-.298],[-42.143,1.06],[-42.419,2.78],[-41.65,4.23],[-39.521,4.69],
 [-36.41,4.54],[-31.96,4.54],[-27.06,4.378],[-25.831,3.883],
 [-24.773,3.21],[-23.517,3.072],[-22.01,3.621],[-20.85,4.688],[-19.626,5.007]
];
const curve=new T.CatmullRomCurve3(stops.map(([x,z])=>v(x,0,z)));
curve.arcLengthDivisions=550;
const samples=curve.getSpacedPoints(384);
const length=curve.getLength();
export const crossing=14.6,stop=6,returning=crossing+stop,docked=returning+crossing,tripLength=docked+1.42;
const seconds=dayLength/24,departures=[8.6,17.05];
const ease=f=>f*f*(3-2*f);
export function cartPoint(f,back=false){
 const i=clamp(f,0,1)*(samples.length-1),n=Math.min(Math.floor(i),samples.length-2);
 const a=samples[n],b=samples[n+1];
 const from=samples[Math.max(0,n-10)],to=samples[Math.min(samples.length-1,n+11)];
 const angle=Math.atan2(to.x-from.x,to.z-from.z)+(back?PI:0);
 return {x:lerp(a.x,b.x,i-n),z:lerp(a.z,b.z,i-n),angle}
}
// Evaluate only when the rider gets out. A paw-sized walking radius can
// put the head through a shutter. Allow for the settled pose as well as
// the flight past the porter, and favour a clear line back to the camera.
export function dismount(cart,friend,neighbours=[],view){
 const {x:cx,z:cz,angle}=cart,sideX=cos(angle),sideZ=-sin(angle);
 const walls=nearbyBlocks(cx,cz,4).filter(b=>b.top>.05&&b.bottom<1.79&&inside(b,cx,cz,4));
 const clear=(x,z,r)=>!walls.some(b=>inside(b,x,z,r));
 const pitch=(view?.pitch??.335)+.08,flat=cos(pitch);
 let best,score=Infinity;
 // Start with a short sideways jump. In the alley use the space that
 // opens up behind the wheels and turn lengthwise before the paws land.
 for(const angleStep of [1,1.26,1.4,1.5,1.6,1.68,1.74,.76,.62,.48,.36])for(const sign of [1,-1]){
  const offset=angleStep*PI*.5,a=angle+sign*offset,dx=sin(a),dz=cos(a);
  for(const gap of [1.94,1.63,2.12,1.36,1.22]){
   const side=gap*sin(offset);
   let rating=2*Math.abs(angleStep-1)+Math.abs(gap-1.94)+Math.max(0,.996-side)*21;
   const x=cx+dx*gap,z=cz+dz*gap;
   if(rating>=score||!onLand(x,z,.369)||!clear(x,z,.41))continue;
   if(!clear(x,z,.8))rating+=38;
   if(!clear(x,z,1.08))rating+=.92;
   if(angleStep<.8&&cart.speed>1)rating+=7;
   if(cart.f>.98&&cart.turn<.1&&sign>0)rating+=.57;
   if(friend)rating+=Math.max(0,2.3-Math.hypot(x-friend.x,z-friend.z));
   for(const p of neighbours)if(p.active&&!p.indoors&&p.y<1){
    const step=p.role==='porter'?cart.speed*.61:0;
    const d=Math.hypot(x-p.x+sideZ*step,z-p.z-sideX*step);
    if(d<1.62)rating+=(1.62-d)*4
   }
   if(rating>=score)continue;
   let face=a+PI;
   if(!clear(x+.8*dx,z+.8*dz,1.02)){
    const along=angle+(angleStep<1?PI:0);
    face=null;
    for(const turn of [0,.47,-.47,.84,-.84]){
     const b=along+turn*sign;
     if(clear(x-.8*sin(b),z-.8*cos(b),.9)){face=b;rating+=.28+Math.abs(turn)*.37;break}
    }
    if(face==null){rating+=34;face=a+PI}
   }
   if(rating>=score)continue;
   // Bow the leap away from the handles as the porter walks through.
   const bend=angleStep>1.18?sign*Math.max(0,1.24-side*.5):0;
   const start=view?.cat||{x:cx,z:cz};
   const target={x,z,y:0,yaw:face},sample={};
   const room=r=>{
    target.bendX=sideX*r;target.bendZ=sideZ*r;
    for(const t of [.27,.48,.67,.85]){
     curvedLeap(sample,start,target,t);
     if(!clear(sample.x,sample.z,.57)||
       !clear(sample.x-.66*sin(sample.yaw),sample.z-.66*cos(sample.yaw),.68))return false
    }
    return true
   };
   if(!room(bend)){
    rating+=1.32;
    if(!room(bend*.57)&&!room(0))rating+=29
   }
   if(view?.yaw!=null){
    const d=viewDistance({x,z,y:0},1.27,sin(view.yaw)*flat,sin(pitch),cos(view.yaw)*flat,5.54);
    rating+=Math.max(0,3.86-d)*2.1+Math.max(0,2.75-d)*10
   }
   if(rating<score){best=target;score=rating}
  }
 }
 return best||{x:cx,z:cz,y:0,yaw:angle,bendX:0,bendZ:0}
}
export function newPort(){
 return {cart:{...cartPoint(0),elapsed:-1,turn:0,f:0,speed:0,roll:0},ride:null,bell:0,float:0,scatter:0,rode:0,
  previous:-1,served:0,delivery:0,asked:0,automatic:false}
}
function serviceTime(hour){
 return (hour-(hour<departures[1]?departures[0]:departures[1]))*seconds
}
// A continuous day leaves from the landing twice. A time skip can place
// the cart mid-trip. A requested trip uses play seconds even on Hold clock.
export function syncExpress(S){
 const p=S.port,t=serviceTime(S.hour);
 p.cart.elapsed=t>=0&&t<tripLength?t:-1;
 p.automatic=true;p.previous=S.hour;p.ride=null;p.bell=p.float=p.scatter=0;
 p.delivery=S.hour>=9.0867&&S.hour<20?S.day:0;
 S.cat.inBasket=false;
 runExpress(S,0)
}
export function activeDelivery(S){
 return S.port.delivery===S.day&&S.hour<20
}
export function canRide(S){
 const {cart,ride}=S.port;
 return !ride&&S.hour>=7.75&&S.hour<19&&
  (cart.elapsed<0||cart.elapsed>=crossing&&cart.elapsed<returning-1.26||S.still&&S.port.automatic&&cart.elapsed<docked)
}
export function aboard(S){
 if(!canRide(S))return false;
 const {cat,port:p}=S,c=p.cart;
 const back=c.elapsed>=crossing;
 p.ride={from:{x:cat.x,y:cat.y,z:cat.z,yaw:cat.yaw||0},age:0,back,lastYaw:S.yaw,autoLook:true};
 p.automatic=false;p.bell=1;
 c.elapsed=back?Math.max(c.elapsed,returning-1.21):Math.max(0,c.elapsed);
 cat.inBasket=true;cat.speed=cat.vy=0;
 return true
}
export function leaveCart(S){
 const {cat,port}=S,spot=dismount(port.cart,S.companion,S.cast,S);
 port.ride=null;cat.inBasket=false;cat.speed=cat.vy=0;
 return spot
}
// Aim along the open lane between the balconies. Turn on the outside
// of the sea wall bend, then look across the fruit stall as we arrive.
function trackAngle(c,back){
 const east=ease(clamp((c.f-.372)/(back?.133:.1),0,1));
 const middle=clamp((c.x+43.4)/5.41,-.368,.331);
 const dock=back?ease(clamp((.105-c.f)/.1,0,1)):0;
 const lane=back?lerp(-middle,-1.325,dock):PI+middle;
 const street=back?PI/2:PI*1.5;
 const across=lerp(lane,street,east);
 const market=ease(clamp((c.f-.82)/.18,0,1));
 return lerp(across,(back?0:2*PI)-.127,market)
}
// Physics time alone advances the trolley. The bob of the sprung wooden
// frame is deliberately tiny and never enters walking or floor collision.
export function runExpress(S,dt){
 const p=S.port,c=p.cart,ride=p.ride;
 const was=c.elapsed;
 let bell=false;
 if(p.previous>=0&&p.previous<S.hour){
  if([8.18,16.66].some(h=>p.previous<h&&S.hour>=h)){p.bell=1;bell=true}
  if(c.elapsed<0&&departures.some(h=>p.previous<h&&S.hour>=h)){
   c.elapsed=0;p.automatic=true
  }
 }
 p.previous=S.hour;
 for(const k of ['bell','float','scatter'])p[k]=Math.max(0,p[k]-dt*(k==='bell'?.69:k==='float'?.343:.55));
 if(ride)ride.age+=dt;
 if(c.elapsed>=0&&(!p.automatic||!S.still)&&(!ride||ride.age>=.67))c.elapsed+=dt;
 const arrived=was<crossing&&c.elapsed>=crossing;
 if(arrived){p.delivery=S.day;if(ride)p.rode=S.day}
 if(c.elapsed>=tripLength)c.elapsed=-1;
 const outbound=c.elapsed>=0&&c.elapsed<crossing,back=c.elapsed>=returning;
 const raw=clamp((back?docked-c.elapsed:c.elapsed)/crossing,0,1);
 // Ease only at the two ends so the middle of the trip has a steady gait.
 const delta=Math.min(raw,1-raw),u=delta<.069?delta*delta/(2*.069):delta-.069*.5;
 const f=raw<.5?u/.931:1-u/.931;
 const point=cartPoint(f),angle=point.angle;
 const adjustment=c.elapsed<0?0:ease(clamp((c.elapsed-returning+1.22)/1.21,0,1))+ease(clamp((c.elapsed-docked)/1.42,0,1));
 const before=c.f;
 c.x=point.x;c.z=point.z;c.f=f;c.angle=angle+PI*adjustment;
 c.roll=f*length/.372;
 c.speed=dt&&was>=0?Math.min(3,Math.abs(f-before)*length/dt):0;
 c.moving=outbound||back&&c.elapsed<docked;c.back=back;c.turn=adjustment;
 c.loaded=outbound||c.elapsed<0&&S.hour>=7.73&&S.hour<19;
 if(ride){
  const cat=S.cat,a=clamp(ride.age/.67,0,1),smooth=ease(a);
  cat.x=lerp(ride.from.x,c.x-.078*sin(c.angle),smooth);cat.z=lerp(ride.from.z,c.z-.078*cos(c.angle),smooth);
  cat.y=lerp(ride.from.y,.789,smooth)+4*1.5*a*(1-a);
  cat.vy=a<1?(1-2*a)*8.9:0;cat.speed=0;
  // Settle looking back at the porter. Glance over the rim on the bends.
  const glance=c.angle+.14+.16*sin(ride.age*1.516);
  const delta=glance-ride.from.yaw;
  cat.yaw=ride.from.yaw+Math.atan2(sin(delta),cos(delta))*smooth;
  if(Math.abs(S.yaw-ride.lastYaw)>.002||S.portrait)ride.autoLook=false;
  if(ride.autoLook){
   const turn=trackAngle(c,ride.back)-S.yaw;
   S.yaw+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*(ride.age<1?4:9)));
   ride.lastYaw=S.yaw
  }
 }
 return {arrived,bell,done:!!ride&&(ride.back?c.elapsed>=docked||c.elapsed<0:arrived)}
}
export function portNews(S){
 const {cart,ride}=S.port;
 if(ride)return 'Jump or choose Hop off to leave the basket.';
 if(cart.moving)return cart.back?'The empty cart is on its way back to the inlet.':'Follow the cart through the arch to Market Lane.';
 if(cart.f===1)return canRide(S)?'Hop in at the fruit stall for a ride back to the inlet.':'The sardine cart is turning round at the fruit stall.';
 if(S.hour<7.75||S.hour>=19)return 'The cart is resting. Try Morning, or climb the net for the view.';
 return 'Hop in the basket by the brass bell. The cart leaves at 08:36 and 17:03, or when you board.'
}
