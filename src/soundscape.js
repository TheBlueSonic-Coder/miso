import {ovenOpen,shopOpen} from './court-book.js';
import {sin,clamp} from './engine.js';

// Let one pair of shoes set the rhythm, even if all the residents are
// in view. Timers run in play seconds, so pausing never queues a chorus.
export function townSound(S,dt,play){
 const a=S.port.ear??={hour:S.hour,foot:0,china:2.1,wood:1.6,axle:.51};
 const {cat,hour,indoors:room,port}=S;
 const previous=a.hour;a.hour=hour;
 if(!S.sound)return;
 if(hour-previous<.08&&[8,12,18].some(h=>previous<h&&h<=hour))play('church');
 const gap=p=>Math.hypot(cat.x-p.x,cat.z-p.z);
 const id=S.room?.id;
 if(room&&id&&id!=='cafe'){
  a.indoor=(a.indoor??0)-dt;
  if(id==='bakery'&&ovenOpen(hour)&&a.indoor<=0){
   play('ember',clamp(1.08-Math.hypot(cat.x-100.16,cat.z+5.196)*.083,.16,.92));
   a.indoor=.984+.46*sin(S.time*5.27)
  }else if(id==='tailor'&&a.indoor<=0){
   const stitching=S.district.stitch>0;
   if(stitching||shopOpen(hour)&&sin(S.time*.934)>-.66){
    play('needle',stitching?.85:.333);a.indoor=stitching?.239:.482
   }
  }else if(id==='attic'&&a.indoor<=0&&cat.speed>1.165&&cat.y<.062&&!cat.route){
   play('floorboard',.821);a.indoor=1.71+.64*sin(S.time*2.34)
  }
  return
 }
 const coffee=room||cat.x>0&&Math.hypot(cat.x-4,cat.z)<8.2;
 if(coffee&&S.customers.some(p=>p.active&&p.sit>.87&&!!p.indoors===room)&&(a.china-=dt)<=0){
  play('china');a.china=6.9+1.94*sin(S.time*1.71)
 }
 if(room)return;
 if(port.cart.speed>.32&&gap(port.cart)<8&&(a.axle-=dt)<=0){
  play('axle');a.axle=.664+.135*sin(port.cart.roll)
 }
 const berth=cat.z< -8.23&&(cat.x< -34||Math.abs(cat.x+22)<6||Math.abs(cat.x-12)<6);
 if(berth&&(a.wood-=dt)<=0){
  play('creak');a.wood=6.28+2.4*sin(S.time*.577)
 }
 if(cat.y>3||(a.foot-=dt)>0)return;
 let d=6,pace=0;
 for(const p of S.cast){
  if(!p.active||p.indoors||p.y>2||p.speed<.3)continue;
  const distance=gap(p);
  if(distance<d){d=distance;pace=p.speed}
 }
 if(pace)play('foot',clamp(1-d/6,.11,1));
 a.foot=pace?.388/Math.min(1,pace):.39
}
// The existing, single surf source is shared by the cove and the quays.
export function harbourWaves(x,z){
 const water=Math.min(Math.abs(z+16),x< -34?Math.abs(z-6.72):18,Math.abs(x+46)+Math.abs(z+10));
 return .38*clamp(1-water*.133,0,1)
}
