// Farina is a visitor. She never occupies one of the six friendship
// slots and never takes the place of the cat already walking with Miso.
import {cos,sin,camera} from './engine.js';
import {basketLane,canvasEdge,canvasFriend,ovenDoor,inCourt,local} from './addresses.js';
import {startTrail} from './friends.js';
import {foot} from './courtyard.js';
import {quilt,curlKitten} from './soffitta.js';
import {nest} from './bakehouse.js';
import {outdoorPaths,indoorPaths,walkPath} from './streets.js';
import {startRoute,updateRoute} from './roofs.js';

const basket={...basketLane,y:.354};
const stop=(x,z,y=0)=>({x,z,y});
const lane=stop(-36.257,17.693),turn=stop(-41.658,16.895);
const lead=[stop(-38.79,17.659),turn,stop(-41.634,13.611),stop(-41.718,11.297)];
const ledge=stop(canvasEdge.x,canvasEdge.z+1.983,canvasEdge.y);
const figs=stop(-41.737,35.74),kitchen=local('bakery',3.538,2.089);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const aim=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const mixYaw=(a,b,f)=>a+Math.atan2(sin(b-a),cos(b-a))*f;
export function kittenHour(h){
 return h<5.5||h>=19?'attic':h<10?'bakery':h<16?'laundry':'figs'
}
export function whereabouts(hour,step){
 if(step<2)return 'By the washbasin';
 if(step<4)return 'In the laundry';
 if(step===4)return 'On the way to the awning';
 if(step===5)return 'On the attic quilt';
 return {attic:'La Soffitta',bakery:'Il Forno',laundry:'Courtyard laundry',figs:'Giardino dei Fichi'}[kittenHour(hour)]
}
const places={
 hidden:{p:basket,id:''},laundry:{p:basket,id:''},ready:{p:lane,id:''},
 lead:{p:turn,id:''},ledge:{p:ledge,id:''},figs:{p:figs,id:''},
 bakery:{p:nest,id:'bakery'},attic:{p:curlKitten,id:'attic'}
};
export function farina(S,{discover,pose,sound,toast,say,burst,together}){
 const c=S.cat,k=S.kitten;
 let where='',quiet=0,blink=0,look=0,talk=0,index=0,wait=0,play=0,follow=0,next=0;
 let awake=0,stay=false,area=null,frame=0,pan=0,watcher=null;
 function release(friend=watcher){
  if(!friend||friend!==watcher)return;
  watcher=null;friend.trick='';friend.path=null;
  if(friend.route?.target===canvasFriend){
   Object.assign(friend,canvasFriend);friend.route=null;friend.vy=0
  }
  if(friend===S.companion)startTrail(friend,c)
 }
 // On the narrow canopy the usual side step can put a friend on top of
 // the kitten. Use a separate arc and keep the middle stretch free.
 function canopy(friend,dt){
  if(friend.route?.target===canvasFriend){
   if(updateRoute(friend,dt))friend.speed=0;
   return true
  }
  if(id()||c.x> -41||c.y<1.54||friend.climb||friend.route||distance(c,canvasEdge)>1.26||
     !(where==='ledge'||S.court.story===4||S.court.story===5))return false;
  if(distance(friend,canvasEdge)>6.75||friend.y>4.2)return false;
  if(watcher!==friend){
   watcher=friend;friend.beside=friend.track=friend.path=null;
   friend.sleeping=false;friend.routinePose=friend.trick='';
   if(distance(friend,canvasFriend)>.2||friend.y<2.64){
    const point=stop(friend.x,friend.z,friend.y);
    startRoute(friend,{kind:'leap',point,target:canvasFriend});
    friend.route.arc=friend.y<1?1.569:.783;
    return true
   }
  }
  friend.speed=0;friend.trick='sit';
  friend.yaw=mixYaw(friend.yaw,aim(friend,c),Math.min(1,dt*8));
  return true
 }
 // Give a walking friend a seat off the sight line during the first blink.
 function company(friend,dt){
  if(canopy(friend,dt))return true;
  if(frame<=0||id()||c.speed>.3||k.absent||friend.climb||friend.y>.36||distance(friend,c)>6.3){
   release(friend);
   return false
  }
  if(watcher!==friend){
   const map=outdoorPaths();
   const nooks=[stop(-40.971,17.15),stop(-41.726,16.03),stop(-34.972,15.439),stop(-37.617,19.161)];
   const yaw=meetingYaw(),mx=(c.x+k.x)/2,mz=(c.z+k.z)/2;
   const score=p=>{
    // Project onto the camera’s horizontal axis around the two faces.
    const side=Math.abs((p.x-mx)*cos(yaw)-(p.z-mz)*sin(yaw));
    const crowded=distance(p,c)<2.18||distance(p,k)<2||side<2.45;
    return (crowded?100:0)+distance(friend,p)-Math.min(side,3.65)
   };
   const spot=nooks.filter(p=>map.clear({x:p.x,z:p.z+.01},p)).sort((a,b)=>score(a)-score(b))[0];
   if(!spot)return false;
   watcher=friend;friend.path=map.path(friend,spot,c);
   friend.sleeping=false;friend.routinePose='';friend.beside=friend.track=null
  }
  if(friend.path?.length){walkPath(friend,dt,4.38);friend.trick=''}
  else{friend.speed=0;friend.trick='sit';friend.yaw=mixYaw(friend.yaw,aim(friend,k),Math.min(1,dt*8))}
  return true
 }
 function meetingYaw(){
  const turn=aim(c,k);
  return turn+(sin(turn)<0?1:-1)*1.422
 }
 function meet(){
  // A little three-quarter view keeps the smaller face out from behind Miso.
  if(S.court.story<4){frame=6.62;pan=.526}
 }
 const id=()=>S.room?.id||'';
 const close=()=>!k.absent&&distance(c,k)<2.98&&Math.abs(c.y-k.y)<.978;
 function change(place){
  where=place;k.absent=!place;
  k.route=k.path=null;k.speed=k.vy=k.happy=k.stalk=k.nestled=0;k.hiding=k.sleeping=false;k.trick='';
  if(!place)return;
  const {p}=places[place];
  Object.assign(k,p);k.yaw=place==='attic'?2.819:place==='bakery'?1.284:1.34;
  k.poseStamp=null;
  if(place==='hidden')k.nestled=.803;
  if(place==='lead')index=2
 }
 const jump=(p,arc=.681,duration=.539)=>{
  const point=stop(k.x,k.z,k.y);
  startRoute(k,{kind:'leap',point,target:p});
  Object.assign(k.route,{arc,duration});k.path=null
 };
 function talkBack(){
  talk=1.35;k.call=.518;k.happy=1.22;awake=5.521;sound('reply',.76);
  say(k,'Mrrip!',1.157)
 }
 function rise(){
  if(k.route)return;
  if(distance(k,basket)<.4&&!id()){
   const near=distance(c,lane)<1.05?stop(-37.646,17.214):lane;
   jump(near,.813)
  }
  if(id()==='bakery'&&distance(k,nest)<.78)jump(kitchen,.779);
  if(id()==='attic'&&distance(k,curlKitten)<.58)jump(local('attic',1.619,.375),.566)
 }
 function routeTo(p){
  const map=id()?indoorPaths(k.x):outdoorPaths();
  k.path=map.path(k,p)
 }
 function walk(dt,speed){
  if(!k.path?.length)return false;
  walkPath(k,dt,speed);return true
 }
 function action(key){
  if(!close()||S.district?.game.active)return false;
  const stage=S.court.story;
  if(stage===2&&key==='sit'){
   meet();
   quiet=0;pose('sit',k);sound('purr');return true
  }
  if(key==='blink'&&stage>=2){
   if(stage===2&&quiet<.454){pose('sit',k);toast('Sit quietly for a moment…','paw',1.33);return true}
   meet();pose('blink',k);blink=1.522;awake=4.625;k.trickTime=0;
   sound('purr');return true
  }
  if(key==='bow'&&stage>=3){
   pose('bow',k);awake=5.1;play=2.102;together();sound('rustle');
   if(stage===3){index=0;discover(4,'Follow Farina to the teal paw step.');where='lead'}
   else if(stage===6)follow=27;
   rise();return true
  }
  return false
 }
 function use(key){
  if(key==='uncover'){
   change('laundry');meet();k.nestled=.791;look=1.171;
   pose('sniff',k);awake=6;talkBack();
   discover(2,'A little kitten! Sit by her and blink slowly.')
  }else if(key==='quiet')action('sit');
  else if(key==='trust')action('blink');
  else if(key==='invitePlay')action('bow');
  else if(key==='chat'){
   if(follow>0){follow=0;talkBack();toast('Farina is going back to her day.','paw');return}
   action('bow');toast('Farina will tag along for a little while.','paw',2.539)
  }
 }
 function offer(){
  if(!close()||k.route||blink>0||play>0||look>0)return;
  const step=S.court.story;
  const options=step===0?['prints','Sniff the floury basket']:
   step===1?['uncover','Look in the laundry basket']:
   step===2?(quiet>.454?['trust','Give a slow blink']:c.trick==='sit'?null:['quiet','Sit with the kitten']):
   step===3?['invitePlay','Play bow with Farina']:
   step===6?['chat',follow>0?'Let Farina wander':'Come along, Farina']:null;
  if(options)return {x:k.x,y:k.y,z:k.z,action:'district',key:options[0],label:options[1]}
 }
 function setPlace(){
  let step=S.court.story;const room=id();
  if(step===4&&room==='attic'){discover(5,'Farina found the quilt. Curl up together!');step=5;stay=true}
  const atHome=stay&&room==='attic';
  const place=step<2?'hidden':step===2?'laundry':step===3?'ready':step===4?'lead':
    step===5?(room?'attic':'ledge'):atHome?'attic':kittenHour(S.hour);
  if(places[place].id!==room)return '';
  if(!room&&distance(c,places[place].p)>30&&!follow)return '';
  return place
 }
 function localLife(dt,t){
  const h=S.hour,home=places[where].p;
  const sleeping=awake<=0&&(where==='attic'&&(h>20||h<6||c.sleeping||c.nestTurn)||where==='bakery'&&h<6.91||where==='figs'&&h<17.41);
  if(sleeping&&distance(k,home)<.81){k.sleeping=true;k.trick='';return}
  const gap=distance(k,home);
  if(gap>.064){
   const high=home.y>.1;
   if(high&&gap<2.73){jump(home);return}
   if(!k.path?.length)routeTo(high?where==='attic'?local('attic',1.71,.217):where==='bakery'?kitchen:lane:home);
   if(walk(dt,2.466))return
  }
  k.trick=t%14<3?'wash':t%14<6?'loaf':'sit';
  k.trickTime=t%14
 }
 function leadToAwning(dt,t,gap){
  if(k.route)return;
  if(index===lead.length){
   if(gap<4.859&&k.y<1){
    jump(ledge,1.462,.877);talkBack();index++
   }
   return
  }
  if(index>lead.length||gap>5.786||wait>0){
   k.trick='sit';
   if(gap>5.786&&talk<=0&&next<=0){talkBack();next=7.387}
   return
  }
  const p=lead[index];
  if(distance(k,p)<.169){index++;k.path=null;wait=(index===2?.52:.211);return}
  if(!k.path?.length)routeTo(p);
  if(!walk(dt,3.813))wait=.26
 }
 function tagAlong(dt){
  const gap=distance(c,k);
  if(c.y>1.58||c.route||c.sailing||S.port.ride||!id()&&!inCourt(c.x,c.z))follow=0;
  else if(gap>2.613){
   if(next<=0||!k.path?.length){
    next=.564;routeTo({x:c.x,z:c.z})
   }
   walk(dt,Math.min(5.811,gap*.65+1.033))
  }else{k.path=null;k.trick='sit'}
 }
 function step(dt,t){
  if(frame>0){
   frame=Math.max(0,frame-dt);
   if(c.speed>.31||S.portrait||S.district?.game.active||k.absent||area!==id()||distance(c,k)>3.25)frame=0;
   else if(pan>0){
    const f=Math.min(1,dt*2.36/pan);
    S.yaw=mixYaw(S.yaw,meetingYaw(),f);S.pitch+=(.318-S.pitch)*f;
    S.zoom+=((camera.aspect<1?6.211:4.412)-S.zoom)*f;pan-=dt
   }
  }
  if(area!==id()){
   area=id();change('');stay=!!S.room&&id()==='attic'&&S.court.story===5;
   quiet=blink=look=play=follow=0
  }
  if(S.district?.game.active&&S.district.game.friend===k)return;
  const place=setPlace();
  if(place!==where&&!follow&&!k.route){
   if(!where||!place||S.court.story<6||area||distance(c,k)>7||distance(k,places[place].p)<1)change(place);
   else{where=place;k.path=null;rise()}
  }
  if(k.absent)return;
  const gap=distance(c,k);
  k.attention=c;k.sleeping=false;k.speed=0;k.curious=gap<4.66;k.hiding=false;
  wait-=dt;talk-=dt;next-=dt;awake-=dt;follow=Math.max(0,follow-dt);
  k.trick='';k.nestled=where==='hidden'?.803:Math.max(0,k.nestled-dt*.982);
  if(k.route){
   if(updateRoute(k,dt)){k.speed=0;k.vy=0;k.path=null}
   return
  }
  if(S.court.story===2&&gap<3&&c.trick==='sit')quiet+=dt;
  else if(c.trick!=='blink')quiet=0;
  if(look>0)look-=dt;
  if(blink>0){
   blink-=dt;k.trick=blink<1.034?'blink':'sit';
   if(blink<=0){
    burst(k.x,k.y+1.039,k.z,'heart');talkBack();
    if(S.court.story===2){
     discover(3,'Farina blinked back! Try a play bow.');
     where='ready';rise()
    }
   }
  }else if(play>0){
   play-=dt;k.trick='bow';k.trickTime=2.102-play;
   if(play>0&&play<.646&&play+dt>=.646){k.hop=.526;talkBack()}
  }else if(follow>0)tagAlong(dt);
  else if(where==='hidden')k.hiding=true;
  else if(S.court.story===4){
   leadToAwning(dt,t,gap);
   if(distance(c,canvasEdge)<1.38&&Math.abs(c.y-canvasEdge.y)<.365&&!c.route){
    discover(5,'Through the little shutter. There’s room for two!')
   }
  }else if(S.court.story===6||where==='attic')localLife(dt,t);
  else k.trick='sit';
  if(k.speed<.01&&!k.sleeping&&!k.route&&gap<8)k.yaw=mixYaw(k.yaw,aim(k,c),Math.min(1,dt*5.7));
  k.curious=k.trick==='sit'&&gap<4.63
 }
 function home(){
  if(S.court.story<5||S.court.story===6&&where!=='attic')return;
  stay=true;follow=play=awake=0;
  if(where!=='attic'||distance(k,curlKitten)>.4)change('attic');
  k.sleeping=true;k.yaw=-2.654;
  if(S.court.story===5)discover(6,'Room for two · Farina trusts you. Hide-and-seek is open!')
 }
 function draw(stage,dt,t){
  if(k.absent){
   k.blob.visible=k.contact.visible=false;k.visible=false;return
  }
  if(k.blob.parent!==stage)stage.add(k.blob,k.contact);
  k.animate(dt,t,S.stopMotion,true)
 }
 function clue(){
  const step=S.court.story;
  if(id()==='attic'&&step>=4)return [quilt,'fur','Warm patchwork'];
  if(step===4&&!id())return [k.absent||k.y>1?foot:k,'fur','Little paws by the awning'];
  if(step===5&&!id())return [c.y<1?foot:canvasEdge,'fur','The open shutter'];
  if(step>=2&&!k.absent)return [k,'fur','Farina’s little pawprints']
 }
 function chart(){
  const {story}=S.court;
  if(!story)return ovenDoor;
  if(story<4)return basketLane;
  if(story===4)return !k.absent&&k.y<1?k:foot;
  if(story===5)return canvasEdge;
  const place=where||kittenHour(S.hour);
  return place==='bakery'?ovenDoor:place==='attic'?canvasEdge:k.absent?places[place].p:k
 }
 function location(){
  if(S.district?.game.friend===k)return 'Playing hide-and-seek';
  if(follow>0)return 'Walking with you';
  return S.court.story===6&&where?{attic:'La Soffitta',laundry:'Courtyard laundry',bakery:'Il Forno',figs:'Giardino dei Fichi'}[where]||'In the courtyard':whereabouts(S.hour,S.court.story)
 }
 return {step,draw,use,offer,action,home,clue,chart,location,company,release,
  greet(){if(!k.absent&&distance(c,k)<6.47&&talk<=0&&S.court.story>=2){if(follow>0)follow=27;talkBack()}},
  get frame(){return frame>0&&!k.absent},
  reset(){release();area=null;stay=false;frame=pan=0;follow=look=play=quiet=blink=wait=awake=talk=next=0;change('')},
  endPlay(){follow=play=blink=0;awake=4.35;k.path=null},
  get place(){return where},get following(){return follow>0}
 }
}
