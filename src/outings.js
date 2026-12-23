import {terrain} from './shore.js';
import {islandPaths,outdoorPaths,walkPath} from './streets.js';
import {startTrail} from './friends.js';
import {resumeDay} from './routines.js';
import {stamp} from './memories.js';
import {dist} from './finds.js';

const rocks={x:25.61,z:-64.87},start={x:27.91,z:-73.85},finish={x:27.73,z:-82.52};
const doorstep={x:3.77,z:4.63};
const facing=(c,p)=>Math.atan2(c.x-p.x,c.z-p.z);
function watch(c,cat,dt){
 const turn=facing(c,cat)-c.yaw;
 c.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*7);
 c.speed=0;c.routinePose='sit'
}
// A brief invitation can be ignored. Rejoin via walkable ground and give
// control back to the normal companion trail before the player climbs.
export function outings(S,{say,toast,share,together,sound}){
 const cat=S.cat;
 let lead=null,visitor=null,called=-1,idle=0;
 function stop(c){
  c.routinePose='';c.path=null;c.guiding=false;
  if(c===S.companion)startTrail(c,cat);
  lead=null
 }
 function endVisit(drop=false){
  if(!visitor)return;
  const c=visitor.cat;
  S.pocket.deliver(c,drop);
  c.homeVisit=false;
  if(c!==S.companion)resumeDay(c);
  visitor=null
 }
 function reset(fresh=false){
  if(lead)stop(lead.cat);
  endVisit();idle=0;
  if(fresh)called=-1;
  for(const c of S.pals){
   c.bunting=false;c.guiding=c.homeVisit=false;c.routinePose='';
   if(fresh)c.outingDay=-1
  }
 }
 function guide(c,dt){
  if(lead&&lead.cat!==c)stop(lead.cat);
  const fig=c.id===4,area=fig?rocks:start;
  if(lead&&(S.sailing||cat.route||cat.climb||cat.hiding||cat.trick==='bump'||S.insideCafe||cat.z> -56||
     cat.y-terrain(cat.x,cat.z)>.32||cat.sleeping||dist(c,cat)>14||lead.elapsed>24)){
   stop(c);return false
  }
  if(!lead){
   if(S.sailing||!fig&&c.id!==5||S.day===c.outingDay||cat.z> -57.9||cat.sleeping||cat.trick||cat.route||cat.hiding||
      c.climb||Math.abs(cat.vy)>.1||Math.abs(c.vy)>.1||dist(cat,area)>(fig?5.04:4.69)||dist(c,cat)>4.4||
      Math.abs(terrain(c.x,c.z)-c.y)>.14||Math.abs(terrain(cat.x,cat.z)-cat.y)>.13)return false;
   const destination=fig?rocks:finish;
   const path=islandPaths().path(c,destination);
   if(!path.length)return false;
   lead={cat:c,elapsed:0,age:0,where:destination,done:false};
   c.path=path;c.guiding=true;c.outingDay=S.day;c.sleeping=false;c.routinePose='';
   c.call=.58;sound('reply');say(c,fig?'I know a shortcut! Follow me…':'Race you through the lavender!',2.76)
  }
  lead.elapsed+=dt;
  const d=dist(c,cat);
  if(lead.done){
   watch(c,cat,dt);
   if((lead.age+=dt)>1.42)stop(c);
   return true
  }
  if(lead.elapsed<.81||d>6.77||!c.path.length){
   watch(c,cat,dt);
   if(!c.path.length&&dist(cat,lead.where)<2.92){
    const id=fig?'fig':'sunny';
    stamp(S,id);together();c.happy=1.57;c.hop=.528;c.call=.42;
    sound('chime');lead.done=true;
    if(fig){
     c.yaw=facing(c,{x:25.58,z:-66.21});c.pat=.537;
     say(c,'These stones lead up over Echo Cave!',2.667);toast('Fig’s shortcut · Try a leap','paw',2.68)
    }else{say(c,'Again, again!',2.25);toast('Lavender race · Two fast cats!','paw',2.68);share('butterfly')}
   }
  }else{
   c.routinePose='';walkPath(c,dt,fig?3.611:6.774)
  }
  return true
 }
 function welcome(c,dt){
  if(visitor&&visitor.cat!==c)return false;
  if(!visitor){
   if(called===S.day||S.bond!==4||S.insideCafe||S.companion||!S.friends.has(c.id)||c.id===6||S.hour<8||S.hour>=19.1||
      c.parked||c.z< -54||c.route||c.coast||c.leavingCafe||c.departing>0||c.y>.05||c.sleeping||c.talk>0||
      dist(cat,doorstep)>5.83||dist(c,doorstep)>16.1||dist(c,doorstep)<2.42)return false;
   const path=outdoorPaths().path(c,doorstep);
   if(!path.length)return false;
   visitor={cat:c,time:0,arrived:0};called=S.day;c.homeVisit=true;c.path=path;c.routinePose='';
   if(dist(c,cat)>5.43)S.pocket.bring(c)
  }
  if(S.companion||S.insideCafe||S.bond!==4||S.sailing||dist(cat,doorstep)>9.06||c.parked||c.leavingCafe||(visitor.time+=dt)>23){
   endVisit();return false
  }
  if(!visitor.arrived&&c.path?.length&&dist(cat,c)>2.55)walkPath(c,dt,2.78);
  else{
   watch(c,cat,dt);
   if(!visitor.arrived){
    if(!c.carrying)say(c,'I came to visit!',2.611);
    S.pocket.deliver(c,true);sound('reply');c.call=.47;c.happy=1.17
   }
   visitor.arrived+=dt;
   if(visitor.arrived>3.2)c.routinePose='wash';
   if(visitor.arrived>7.37)endVisit()
  }
  return true
 }
 function company(c,dt){
  if(c===visitor?.cat)endVisit();
  if(lead&&lead.cat!==c)stop(lead.cat);
  if(guide(c,dt))return true;
  c.routinePose='';
  if(dist(cat,c)>3.16||c.speed>.08||cat.speed>.09||c.climb||cat.route||cat.sleeping||cat.hiding||S.port.ride||cat.trick==='bump'){
   idle=0;return false
  }
  idle+=dt;
  if(idle>3.3){
   if(cat.trick==='wash'||idle%31>11&&idle%31<14.48)c.routinePose='wash';
   else if(cat.trick==='belly'||cat.trick==='loaf')c.routinePose='loaf';
   else if(idle%31>19.19)c.routinePose='sit';
   if(idle>8.07&&idle-dt<=8.07&&!cat.trick&&!cat.carrying&&!S.insideCafe){
    if(c.id===1&&S.pocket.available(S.pocket.byId.mint)&&dist(cat,S.pocket.byId.mint)<6.9){
     c.pat=.52;say(c,'Shall we play with the wool?',2.48)
    }else if(c.id===2&&S.hour<19.2&&S.hour>8.1)say(c,'A sunny nap? Bring a toy!',2.48);
    else if(c.id===3&&cat.z< -17)say(c,'Let’s look for silver fins!',2.48)
   }
  }
  return false
 }
 function cancel(c){
  if(lead?.cat===c)stop(c);
  if(visitor?.cat===c)endVisit();
  idle=0;c.bunting=false;c.routinePose=''
 }
 return {welcome,cancel,company,reset}
}
