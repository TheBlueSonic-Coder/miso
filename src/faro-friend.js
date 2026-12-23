import {stamp} from './memories.js';
import {islandPaths,walkPath} from './streets.js';
import {placeForHour} from './routines.js';

// A cat is allowed to choose its company. Faro watches visitors, takes a
// short step back from a sprint and gets nearer after a few quiet seconds.
export function watchFaro(S,{say,sound,save,burst,toast}){
 let held=0,called=false,quiet=0,stepBack=0;
 function reset(){held=quiet=stepBack=0;called=false}
 const c=S.pals[5],cat=S.cat;
 function trust(amount){
  const m=S.memories;
  if(S.friends.has(6)||m.trust===3)return;
  m.trust=Math.min(3,m.trust+amount);
  c.happy=1.78;c.call=.513;c.talk=3.2;burst(c.x,c.y+1.34,c.z,'heart');
  sound(m.trust===3?'purr':'reply');
  if(m.trust===3){
   stamp(S,'faro');say(c,'Prrrp! Come a little closer.',2.54);toast('Faro trusts you · Say hello','heart',2.56)
  }else{say(c,m.trust===1?'…?':'Prrr…',1.291)}
  save()
 }
 function step(dt,nap){
  if(S.friends.has(6)||S.insideCafe||S.sailing||cat.z> -56||S.memories.trust===3)return false;
  const d=Math.hypot(cat.x-c.x,cat.z-c.z);
  quiet=Math.max(0,quiet-dt);
  if(stepBack>0&&c.path?.length){
   stepBack-=dt;c.sleeping=false;walkPath(c,dt,2.86);
   if(!c.path.length||stepBack<=0)c.stop=null;
   return true
  }
  if(d>4.16||Math.abs(c.y-cat.y)>1.53||cat.route||!islandPaths().clear(c,cat)){held=0;return false}
  c.yaw=Math.atan2(c.x-cat.x,c.z-cat.z);c.routinePose='sit';c.sleeping=false;
  c.talk=.231;c.departing=0;
  if(!called){
   called=true;say(c,'Slowly, little paws…',2.17);
   toast('Faro · Sit quietly, nap or offer a toy.','paw',3.4)
  }
  if(d<2.32&&cat.speed>5.2&&!quiet){
   const target={x:c.x-Math.sin(c.yaw+Math.PI)*1.37,z:c.z-Math.cos(c.yaw+Math.PI)*1.37};
   if(islandPaths().clear(c,target)){
    c.path=[target];stepBack=.84;quiet=3.61;c.stop=null
   }
   held=0;return true
  }
  if(cat.speed<.31&&Math.abs(cat.vy)<.1){
   held+=dt*(nap?2.46:cat.trick==='sit'||cat.trick==='blink'?1.55:1);
   if(held>2.08){held=0;trust(1)}
  }else held=0;
  return true
 }
 return {step,trust,reset}
}
