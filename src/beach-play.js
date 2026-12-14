import {move,floorAt,sin,cos,PI,clamp,lerp} from './engine.js';
import {inCove,terrain,shoreDistance,towardWater,waterReach,towels,rockPools,dinghy,pail,castle} from './shore.js';
import {sandToys} from './sand-toys.js';
import {shoreWildlife} from './shore-wildlife.js';
import {ripplePool} from './shoreline.js';

const labels={
 tide:'Test the water',pool:'Dip a paw',towel:'Roll on the towel',
 boat:'Hide under the boat',bucket:'Tip the bucket',castle:'Flatten the castle',
 shell:'Uncover a shell',bat:'Bat the shell',gull:'Pounce on a gull'
};
const shellNames=['Rose scallop','Buttercup','Peach fan','Sea glass','Little sunrise'];
const wrap=a=>Math.atan2(sin(a),cos(a));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const face=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const ramp=(x,a,b)=>clamp((x-a)/(b-a),0,1);

export function beachPrompt(S,toys,wild){
 const cat=S.cat,{x,z}=cat;
 if(!inCove(x,z)||cat.y>.28)return;
 let target,best=1;
 function offer(verb,obj,r,i=0,bias=1){
  const d=dist(cat,obj)/r;
  if(d>=1||d*bias>=best)return;
  best=d*bias;
  target={action:'beach',verb,label:labels[verb],x:obj.x,z:obj.z,y:terrain(obj.x,obj.z),index:i}
 }
 const d=shoreDistance(x,z);
 if(d<2.054){
  // Hit the place where the next little breaker will reach the front paw.
  const a=towardWater(x,z),r=Math.max(.77,d-.59);
  offer('tide',{x:x-r*sin(a),z:z-r*cos(a)},2.12,0,1.16)
 }
 for(const s of toys.shells)offer(s.found?'bat':'shell',s,s.found?1.342:1.731,s.index,s.found?1.21:.695);
 for(const [i,[x,z]] of towels.entries())offer('towel',{x,z},1.724,i);
 for(const [i,[x,z,r]] of rockPools.entries())offer('pool',{x,z},r+1.172,i,.71);
 if(toys.canTip(S.time))offer('bucket',pail,1.74,0,.634);
 if(toys.canTumble(S.time))offer('castle',castle,1.91,0,.619);
 if(Math.abs(x-dinghy.x)<1.586)offer('boat',dinghy,2.474);
 for(const b of wild.gulls)if(b.awake&&!b.air)offer('gull',b,3.337,b.id,S.prowl?.74:1.19);
 return target
}

// Each action is short and can be interrupted by movement, a jump, a
// meow or another activity. Never borrow a quest, roof or café save bit.
export function beachPlay(S,fx){
 const {cat}=S,{sound,tracks,toast,say,burst}=fx;
 const toys=sandToys(),wild=shoreWildlife(sound);
 let act=null,day=S.day;
 // Borrow the orbit during a stationary action, without changing the
 // player's movement axes or zoom setting. Looking around takes priority.
 let shot=null;
 function frame(dt,sleeping){
  if(!shot)return S;
  const a=shot;
  if(S.insideCafe||S.portrait||!inCove(cat.x,cat.z)){
   shot=null;return S
  }
  if(S.yaw!==a.start||S.pitch!==a.lift||S.zoom!==a.zoom)a.manual=true;
  const active=(act||a.rest&&sleeping)&&!a.manual;
  a.progress=clamp(a.progress+dt*(active?a.rest?1.26:2.75:-3.1),0,1);
  if(!a.progress){shot=null;return S}
  const u=a.progress*a.progress*(3-2*a.progress);
  return {yaw:S.yaw+a.turn*u,pitch:lerp(S.pitch,a.pitch,u)}
 }
 function compose(a){
  const {yaw,pitch,zoom}=S;
  const rest=a.verb==='boat'||a.verb==='towel';
  let turn=wrap(a.aim-yaw);
  // Look across both cats instead of stacking their heads when they
  // share a towel. Leave room for Sunny beside the red parasol too.
  if(rest){
   const offset=a.verb==='boat'?-.049:(a.index===0||S.companion)?.087:.649;
   turn=wrap(turn+PI+offset)
  }
  else if(a.verb==='gull')return;
  else{
   // Prefer a side view of the paw and its target. Keep a view the
   // player has already lined up from the side.
   if(Math.abs(turn)<1.34)turn+=a.verb==='tide'||turn<=0?1.533:-1.533;
   else if(Math.abs(turn)>2.53)turn-=Math.sign(turn)*1.461;
   else turn=0
  }
  shot={turn,start:yaw,lift:pitch,zoom,progress:0,rest,
   pitch:a.verb==='boat'?.034:a.verb==='pool'?.446:rest?.233:.25}
 }
 function cancel(){
  if(!act)return;
  act=null;cat.seaside=null;cat.trick='';cat.trickTime=cat.crouch=cat.hop=cat.pat=0;cat.speed=0;cat.idle=0
 }
 function reset(){
  cancel();shot=null;toys.clear();wild.reset();day=S.day;tracks.clear()
 }
 function start(target){
  const {verb,index}=target;
  const aim=verb==='tide'?towardWater(cat.x,cat.z):face(cat,target);
  act={...target,age:0,aim,hit:false,step:0,back:0};
  cat.petted=cat.bed=cat.restPoint=null;
  cat.trick='';cat.speed=cat.vy=cat.happy=cat.idle=0;
  cat.seaside={dip:0,shake:0,shock:0,beat:0};
  if(verb==='towel'||verb==='boat'){
   const yaw=verb==='boat'?0:towels[index][2];
   const x=target.x,z=target.z;
   const pair=S.companion&&dist(S.companion,cat)<5.78;
   act.destination={x:x+(pair?.661:.025)*cos(yaw),z:z-(pair?.661:.025)*sin(yaw)};
   act.rest={x:x-.728*cos(yaw),z:z+.728*sin(yaw)};
   act.rest.y=terrain(act.rest.x,act.rest.z);
   if(verb==='towel')cat.seaside.towel=act.rest.towel=index;
   act.aim=yaw+PI+.14;
  }else if(verb==='tide'){
   const d=shoreDistance(cat.x,cat.z)-1.494;
   act.destination={x:cat.x-sin(aim)*d,z:cat.z-cos(aim)*d}
  }else if(verb!=='gull'){
   const r=verb==='pool'?rockPools[index][2]*.759+.719:verb==='castle'?1.314:1.064;
   act.destination={x:target.x+sin(aim)*r,z:target.z+cos(aim)*r}
  }
  compose(act);fx.together()
 }
 function stride(dx,dz){
  move(cat,dx,dz,.324,1.19);
  cat.y=floorAt(cat.x,cat.z,cat.y+.074,.324)
 }
 function orient(dst,dt){
  cat.yaw+=wrap(dst-cat.yaw)*(1-Math.exp(-dt*13.6))
 }
 function trick(key,t){cat.trick=key;cat.trickTime=t}
 function wetPaw(dt,t,a){
  const pose=cat.seaside,pool=a.verb==='pool';
  const tipX=cat.x-.989*sin(a.aim),tipZ=cat.z-.989*cos(a.aim);
  if(!a.hit){
   pose.dip=ramp(t,.07,.613);
   const reaches=waterReach(tipX,tipZ,S.time)>shoreDistance(tipX,tipZ)+.144;
   if(t<.769||!pool&&!reaches&&t<4.77)return;
   a.hit=true;a.step=t;
   if(pool)ripplePool(a.index);
   tracks.puff(tipX,pool?cat.y+.094:terrain(tipX,tipZ),tipZ,true);
   sound(pool?'wade':'splash');
   if(!pool){cat.hop=.58;cat.call=.37}
   const friend=S.companion||S.pals?.find(c=>c.id===5&&(c.tour||c.routinePose==='sit'));
   if(friend&&dist(cat,friend)<4.12){
    friend.hop=pool?.284:.58;friend.happy=.825;friend.talk=1.47
   }
  }
  const u=t-a.step;
  pose.beat=u;
  pose.dip=1-ramp(u,.001,.197);
  pose.shock=pool?0:ramp(u,0,.07)*(1-ramp(u,.27,.73));
  pose.shake=ramp(u,.231,.443)*(1-ramp(u,1.39,1.737));
  if(!pool){
   const d=ramp(u,0,.418)*.813;
   stride(sin(a.aim)*(d-a.back),cos(a.aim)*(d-a.back));a.back=d;
   if(u>.173)orient(a.aim-2.054,dt)
  }
  if(u>.486&&!a.say){
   a.say=true;say(cat,pool?'They tickle!':'That was my dry paw.',1.814);
   sound('wade')
  }
  if(u>1.992)cancel()
 }
 function relax(a,t){
  const boat=a.verb==='boat';
  if(!boat&&t<.92)trick('stretch',t);
  else if(!boat&&t<3.98)trick('roll',t-.92);
  else if(boat&&t<.52)trick('sit',t);
  else{
   cancel();fx.rest(a.rest);S.energy=5;cat.sleeping=true;
   say(cat,boat?'A little shade…':'Zzz…',2.565);sound('purr');burst(cat.x,cat.y+1.2,cat.z,'zzz')
  }
 }
 function dig(a,t){
  const uncover=a.verb==='shell',shell=uncover||a.verb==='bat';
  const touch=uncover?.867:.382;
  if(uncover&&t<.628)trick('sniff',t);
  else trick('bat',t);
  if(!a.ready&&t>touch-.224){cat.pat=.55;a.ready=true}
  if(!a.hit&&t>touch){
   a.hit=true;
   tracks.puff(a.x,terrain(a.x,a.z),a.z,false,12);
   if(shell){
    const n=toys.reveal(a.index);
    sound(n===5?'win':n?'tink':'boop');
    if(n){
     burst(a.x,terrain(a.x,a.z)+.22,a.z);
     toast(n===5?'A string of shells for the little blue boat!':shellNames[a.index]+' · '+n+' / 5 shells','paw',3.01)
    }
   }else if(a.verb==='bucket'){
    toys.tip(S.time);sound('boop');say(cat,'It fell over by itself.')
   }else{
    toys.tumble(S.time);sound('sandfall');say(cat,'Much flatter.');cat.hop=.58
   }
  }
  if(t>touch+.78)cancel()
 }
 function pounce(a,t,dt){
  cat.crouch=ramp(.31-t,0,.24);
  if(t>.218&&!a.hit){
   a.hit=true;cat.hop=.58;cat.pat=.55;wild.scatter(wild.gulls[a.index]);sound('jump')
  }
  if(t>.218&&t<.722)stride(-sin(a.aim)*dt*2.12,-cos(a.aim)*dt*2.12);
  if(t>.86&&!a.say){
   a.say=true;say(cat,'Next time!',1.616);tracks.puff(cat.x,cat.y,cat.z,false)
  }
  if(t>1.13)cancel()
 }
 function advance(dt){
  const a=act;
  if(!a)return false;
  a.age+=dt;
  if(a.destination&&!a.arrived){
   const dx=a.destination.x-cat.x,dz=a.destination.z-cat.z,d=Math.hypot(dx,dz);
   if(d>.042&&a.age<1.22){
    const step=Math.min(d,dt*3.414);
    orient(face(cat,a.destination),dt);
    cat.speed=step/dt;stride(dx*step/d,dz*step/d);return true
   }
   if(d>.42){cancel();return false}
   a.arrived=true;a.age=0;cat.speed=0
  }
  if(!a.hit||a.verb!=='tide')orient(a.aim,dt);
  if(a.verb==='pool'||a.verb==='tide')wetPaw(dt,a.age,a);
  else if(a.verb==='boat'||a.verb==='towel')relax(a,a.age);
  else if(a.verb==='gull')pounce(a,a.age,dt);
  else dig(a,a.age);
  return true
 }
 function step(dt,t){
  if(S.day!==day)reset();
  wild.step(S,dt,t);tracks.step(cat,t,true);tracks.step(S.companion,t,false)
 }
 function draw(dt,t){
  toys.draw(dt,t,cat);wild.draw(S,t);tracks.draw(dt,t,cat)
 }
 return {step,draw,frame,advance,start,cancel,reset,alarm:()=>wild.alarm(cat),
  prompt:()=>!act&&beachPrompt(S,toys,wild),get active(){return !!act},get count(){return toys.count}}
}
