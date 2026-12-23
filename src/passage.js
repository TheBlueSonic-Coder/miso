import {PI,TAU,sin,cos,lerp,clamp,renderer,group,mainland,islet,headland,skyline} from './engine.js';
import {stamp} from './memories.js';
import {moving} from './motion.js';
import {startTrail} from './friends.js';
import {buildIsland,landingBells} from './isola.js';
import {launchModel} from './lucciola.js';
import {onFaro,faroPier,eastPier,sailTime,voyage,faroName} from './faro.js';

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
export function passage(S,{toast,say,sound,save,share,together,land}){
 const {cat}=S;
 const locals=group();
 // The pre-existing town puppets keep their world transforms. One parent
 // suppresses all distant motion work without freezing the town clock.
 locals.add(...moving.children);moving.add(locals);
 const model=buildIsland(moving),boat=launchModel(moving);
 let called=-1,chime=0,side=0,arrival=0,far=false;
 function island(){return onFaro(cat.x,cat.z)}
 function sync(){
  const away=cat.z< -40.77;
  if(away!==far||headland.visible===islet.visible){
   far=away;
   mainland.visible=locals.visible=headland.visible=!far;
   islet.visible=skyline.visible=far;renderer.shadowMap.needsUpdate=true
  }
  return far
 }
 function leave(completed){
  const a=S.sailing;
  S.sailing=null;called=-1;arrival=0;
  for(const c of [cat,S.companion])if(c){
   c.sailing=c.sleeping=c.curl=false;c.vy=c.speed=c.climb=0;c.trick=c.autoTrick=''
  }
  if(!a||!completed)return;
  const dest=a.back?eastPier:faroPier;
  const yaw=a.back?PI:0;
  Object.assign(cat,{...dest,yaw,landing:.28});
  const c=S.companion;
  if(c){
   Object.assign(c,{...dest,x:dest.x+(a.back?.85:-.89),z:dest.z+(a.back?-.82:.64),yaw,landing:.23});
   startTrail(c,cat);together()
  }
  S.crossings=Math.min(9999,S.crossings+1);
  S.yaw=yaw;S.pitch=a.back?.195:.107;S.portrait=false;S.zoom=5.43;
  if(!a.back)stamp(S,'sail');
  side=a.back?0:1;land();sync();sound('landing');
  toast(a.back?'East Pier · Porto Miao':'Welcome to Isola del Faro','paw',2.16);
  save()
 }
 function prompt(){
  if(S.sailing)return S.sailing.canSkip?{action:'sail',label:'Skip crossing'}:null;
  const i=+island(),point=i?faroPier:eastPier;
  if(Math.abs(cat.y)>.35)return;
  if(distance(cat,point)>2.131&&distance(cat,landingBells[i])>2.36)return;
  return {action:'sail',label:called!==i?'Call La Lucciola':i?'Sail to Porto Miao':'Sail to Isola del Faro'}
 }
 function board(){
  if(S.sailing){if(S.sailing.canSkip)leave(true);return}
  const i=+island();
  if(called!==i){
   called=side=i;chime=1.61;arrival=1.071;cat.pat=.612;cat.hop=.46;
   cat.yaw=Math.atan2(cat.x-landingBells[i].x,cat.z-landingBells[i].z);
   sound('landing');together();
   toast('La Lucciola · All aboard!','paw',1.65);return
  }
  const a=S.sailing={time:0,back:!!i,canSkip:S.crossings>0,dolphins:S.crossings%3!==2,from:[]};
  const yaw=i?PI:0;
  for(const c of [cat,S.companion])if(c){
   c.trick='';c.sleeping=false;c.sailing=true;c.petted=c.bed=c.restPoint=null;
   c.vy=c.speed=c.climb=0;
   a.from.push({x:c.x,y:c.y,z:c.z,yaw:c.yaw})
  }
  arrival=0;a.bearing=S.yaw=yaw-(i?.402:.393);
  S.pitch=.131;S.zoom=6.744;S.portrait=false;
  sound('jump');sound('creak');together();
  toast(i?'Next stop · East Pier':'Next stop · Isola del Faro','paw',2.3)
 }
 function seat(c,i,q,a){
  const k=clamp((a.time-.17*i)/.84,0,1);
  const f=clamp((a.time-16.12-.09*i)/.76,0,1);
  const from=a.from[i],end=a.back?eastPier:faroPier;
  const yaw=q.yaw,offset=S.companion?(i?.754:-.729):0;
  const peek=Math.max(0,1-Math.abs(a.time-5.085)*.637);
  const z=.116-.677*peek;
  const x=q.x+offset*cos(yaw)+z*sin(yaw),v=q.z+z*cos(yaw)-offset*sin(yaw);
  c.x=lerp(lerp(from.x,x,k),end.x+i*(a.back?.85:-.89),f);
  c.z=lerp(lerp(from.z,v,k),end.z+i*(a.back?-.82:.64),f);
  c.y=lerp(lerp(from.y,.899+boat.frame.position.y+.024*sin(S.time*2.75)*offset,k),0,f)+4.11*k*(1-k)+4.07*f*(1-f);
  c.vy=k<1?(1-2*k)*4.89:f>0?(1-2*f)*5.36:0;
  c.yaw=yaw+(i?.088:-.088)+.627*peek;
  c.curl=a.time>12.288&&a.time<15.37;c.sleeping=c.curl;
  c.autoTrick=k===1&&!f&&!c.curl?(peek>.26?'sniff':'sit'):'';
 }
 function move(dt){
  if(chime>0)chime-=dt;
  if(arrival>0)arrival-=dt;
  if(!S.sailing)return;
  const a=S.sailing,before=a.time;
  a.time+=dt;
  if(a.time>=sailTime){leave(true);return}
  const q=voyage(clamp((a.time-1)/15,0,1),a.back);
  boat.frame.position.set(q.x,-.708+.061*sin(S.time*2.14),q.z);
  boat.frame.rotation.y=q.yaw;
  // Stay aimed at the destination over the wide part of the curve.
  // Accumulate deltas so a free orbit made by the player is never lost.
  const f=clamp((a.time-1)/15,0,1);
  const normal=(a.back?PI:0)-(.393+.14*sin(PI*f)-.228*f);
  if(!S.portrait)S.yaw+=normal-a.bearing;
  a.bearing=normal;
  seat(cat,0,q,a);if(S.companion)seat(S.companion,1,q,a);
  const cue=t=>before<t&&a.time>=t;
  if(cue(1.02))sound('horn');
  if(cue(3.39))sound('gull');
  if(cue(4.67)){
   sound('splash');
   if(S.companion?.id===3){stamp(S,'pip');say(S.companion,'Look! A silver one!');share('fish')}
  }
  if(cue(10.13)&&a.dolphins)sound('splash');
  if(cue(15.39))sound('creak')
 }
 function draw(t){
  sync();
  if(!S.sailing){
   const i=+island();
   const q=voyage(0,!!i);
   boat.frame.visible=called===i&&Math.abs(cat.z-q.z)<24;
   boat.frame.position.set(q.x,-.708+.061*sin(t*2.14),q.z+(i?1:-1)*Math.max(0,arrival)**2*4);
   boat.frame.rotation.y=q.yaw
  }else boat.frame.visible=true;
  boat.draw(t,S.sailing,far);
  model.bells.forEach((b,i)=>{b.visible=i===+far;b.rotation.x=i===side&&chime>0?.446*chime*sin(11.71*chime):0});
  model.light.draw(S.hour,t,S.flare||0);
  const {bell}=model.light;
  bell.visible=far;
  const shift=(cat.pull?.draw||0)*.221;
  bell.grip.position.y=-.624-shift;bell.line.scale.y=1+shift/.494;
  bell.rotation.z=-.251*(S.swing||0)*sin((1.63-(S.swing||0))*13.73)
 }
 sync();
 return {move,prompt,draw,board,island,leave,sync,title:small=>S.sailing?'La Lucciola':island()?faroName(cat,small):distance(cat,eastPier)<4.2?'East Pier':''}
}
