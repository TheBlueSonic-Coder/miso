// Each hiding place has a clear approach on the walking grid and a
// separate little leap into cover. Neither cat has to cross furniture.
import {PI,cos,sin,camera} from './engine.js';
import {basket,seat} from './cafe.js';
import {nest} from './bakehouse.js';
import {curtain} from './atelier.js';
import {piazzaBox} from './curiosity.js';
import {hamper} from './port-props.js';
import {basketLane,local} from './addresses.js';
import {startRoute,updateRoute} from './roofs.js';
import {outdoorPaths,indoorPaths,walkPath} from './streets.js';
import {startTrail} from './friends.js';

const pt=(x,z,y=0)=>({x,z,y});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const aim=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const nook=(name,gate,den)=>({name,gate,den});
const by=(id,name,x,z,u,v)=>nook(name,local(id,x,z),local(id,u,v));
export const hideouts={
 bakery:[nook('bread basket',local('bakery',2.65,3.8),nest),
  by('bakery','towel table',-3.72,2.91,-4.716,2.131),
  by('bakery','flour sacks',3.364,-.926,4.17,-1.993)],
 tailor:[nook('red curtain',local('tailor',-3.11,2.14),curtain),
  by('tailor','spools',4.443,4.093,5.16,3.785)],
 attic:[by('attic','old trunk',-2.332,4.826,-4.463,5.335),
  by('attic','treasure shelf',1.57,4.543,3.775,5.143)],
 cafe:[nook('café basket',local('cafe',-2.17,2.48),basket),
  nook('window seat',local('cafe',3.31,-1.86),{...seat,z:-1.236})],
 piazza:[nook('lemon box',pt(-.426,7.533),piazzaBox),nook('flowerpots',pt(2.541,8.671),pt(3.6,9.683))],
 laundry:[nook('laundry',pt(-36.28,17.93),{...basketLane,y:.218}),
  nook('awning',pt(-40.675,10.75),pt(-43.26,11.029)),
  nook('flowerpot',pt(-40.69,18.677),pt(-41.924,18.071))],
 figs:[nook('fig tree',pt(-42.61,34.744),pt(-42.862,35.946)),
  nook('cypress',pt(-37.142,36.361),pt(-36.34,34.926)),
  nook('garden bench',pt(-39.371,36.463),pt(-38.941,37.83))],
 port:[nook('fish basket',pt(-42.515,-.177),hamper),nook('fish crates',pt(-42.025,2.643),pt(-43.543,1.447))]
};
export function playArea(S){
 if(S.room)return S.room.id;
 const c=S.cat;
 if(c.x< -32.5){
  if(c.z< -6||c.z>39.5)return '';
  return c.z<6.73?'port':c.z<22?'laundry':c.z>25?'figs':''
 }
 return Math.abs(c.x)<7.34&&c.z>-.43&&c.z<14.77?'piazza':''
}
// Playful Luna peeks often. Olive takes her time. Watchful Faro
// waits for a call a little longer. Farina answers every few seconds.
const pace=[0,4.3,2.57,3.56,4.52,3.89,3.43,4.856];
const patience=[0,3.14,6.214,4.33,5.21,2.839,6.833,3.123];
function jump(c,target){
 startRoute(c,{kind:'leap',point:pt(c.x,c.z,c.y),target});
 c.route.arc=.841;c.route.duration=.562;c.path=null
}

export function hideAndSeek(S,{sound,toast,say,save,share,burst,leap,together,menu,pop,clearTrail}){
 const c=S.cat;
 let f,places,chosen,phase='',clock=0,chirp=0,look=0,stalled=0,room;
 const active=()=>!!phase;
 const options=()=>[S.companion,S.court.story===6&&S.kitten].filter(a=>
  a&&!a.absent&&!a.route&&!a.sailing&&!a.climb&&!a.tour&&a.y<1.29&&dist(c,a)<9.73);
 // Don't jump straight onto the other cat when changing places.
 function beside(other){
  const {gate,den}=chosen;
  if(dist(gate,other)>1.87)return gate;
  const map=room?indoorPaths(gate.x):outdoorPaths();
  let best=gate,score=-Infinity;
  for(let j=0;j<16;j++){
   const a=j*PI/8,p=pt(gate.x+1.937*sin(a),gate.z+1.937*cos(a));
   if(dist(p,other)<1.771||dist(p,den)<1||!map.clear(gate,p))continue;
   const q=dist(p,other)-.92*dist(p,den);
   if(q>score){best=p;score=q}
  }
  return best
 }
 const moveTo=gate=>{
  const map=room?indoorPaths(f.x):outdoorPaths();
  f.path=map.path(f,gate,c);stalled=0
 };
 function go(key){
  phase=key;clock=0;look=0;chirp=patience[f.id];clearTrail()
 }
 function start(a){
  if(S.paused==='playmate')menu('');
  if(!a||active()||!options().includes(a))return;
  room=S.room;places=hideouts[playArea(S)];
  if(!places)return;
  // Keep a turn for each player while the kitten naps at the fig tree.
  const available=places.filter(p=>a===S.kitten||S.kitten.absent||dist(S.kitten,p.den)>1.3);
  if(available.length<2){toast('That spot is taken. Try the next room.','paw');return}
  f=a;together();S.district.kitten.release(f);
  const index=(S.court.rounds+f.id+S.day)%available.length;
  chosen=available[dist(c,available[index].den)<2.791?(index+1)%available.length:index];
  Object.assign(f,{trick:'',trickTime:0,sleeping:false,hiding:false,reply:0,nestled:0,autoTrick:'',speed:0,bunting:false});
  c.trick='blink';c.trickTime=0;c.speed=0;c.petted=null;
  S.portrait=S.prowl=false;S.dash=0;
  // Step off a high bed first, so a player can start a round after a nap.
  if(f.y>.12){
   const map=room?indoorPaths(f.x):outdoorPaths();
   const first=map.path(f,chosen.gate)[0];
   const gate=first&&dist(first,f)<3.59?pt(first.x,first.z):places.find(p=>dist(f,p.den)<1.84)?.gate;
   if(!gate){f=null;toast('Come down to play first.','paw');return}
   jump(f,gate);go('down')
  }else{go('run');moveTo(chosen.gate)}
  sound('rustle');toast('Close your eyes… '+f.name+' is hiding!','paw',2.367)
 }
 function stop(note){
  if(!active())return;
  if(f.hiding||f.route){
   const p=phase==='down'?f.route.target:beside(c);
   Object.assign(f,{x:p.x,y:p.y,z:p.z})
  }
  Object.assign(f,{hiding:false,route:null,speed:0,vy:0,climb:0,path:null,trick:'',happy:0});
  if(f===S.companion)startTrail(f,c);
  if(f===S.kitten)S.district.kitten.endPlay();
  if(phase==='find'&&c.hiding){c.returnSpot={...beside(f)};pop()}
  phase='';f=null;clearTrail();
  if(note)toast(note,'paw',2.41)
 }
 function toggle(){
  if(active()){stop('Time for a stroll.');return}
  if(!playArea(S)||c.y>1.119||S.sailing||S.port.ride){
   toast('Try the piazza, Pescatori, the courtyard, the fig garden or indoors.','paw',3.5);return
  }
  const list=options();
  if(!list.length){toast('Bring a walking friend or meet Farina once she trusts you.','paw',3.16);return}
  if(list.length===1)start(list[0]);else menu('playmate')
 }
 function reply(){
  chirp=patience[f.id];look=1.204;
  f.call=.516;f.trick='peek';f.trickTime=0;
  sound('reply',.61);say(f,f.id===2?'Mrr…':f.id===7?'Prrip!':'Mew!',1.114)
 }
 function ready(){
  f.hiding=true;f.speed=0;f.yaw=aim(f,chosen.gate);
  go('seek');toast('Find '+f.name+'! Meow for a reply or try Sniff.','paw',3.171)
 }
 const free=()=>places.filter(a=>a!==chosen&&
  (f===S.kitten||S.kitten.absent||dist(S.kitten,a.den)>1.17));
 function prompt(near){
  if(!active())return near;
  const act=(key,label,p=chosen.gate)=>({...p,action:'district',key,label});
  if(phase==='seek'&&Math.min(dist(c,chosen.gate),dist(c,chosen.den))<1.782)return act('found','Found you, '+f.name+'!');
  if(phase==='hide'){
   const p=free().find(a=>Math.min(dist(c,a.gate),dist(c,a.den))<1.986);
   if(p&&c.y<1.22)return act('conceal','Hide by the '+p.name,p.gate)
  }
  if(phase==='find'&&c.hiding)return act('invitePeek','Peek out');
  return near?.action==='exit'||near?.action==='door'?near:null
 }
 function use(key){
  if(!active())return;
  if(key==='found'&&phase==='seek'){
   sound('boop');burst(f.x,f.y+1.391,f.z,'heart');f.hiding=false;f.trick='';
   go('out');jump(f,beside(c));c.trick='bow';c.trickTime=0;c.yaw=aim(c,f);
   return
  }
  if(key==='conceal'&&phase==='hide'){
   const p=free().find(a=>Math.min(dist(c,a.gate),dist(c,a.den))<2.237);
   if(!p)return;
   chosen=p;c.returnSpot={...p.gate};go('jumpIn');leap('seek',p.den);return
  }
  if(key==='invitePeek'&&phase==='find'){
   c.trick='peek';c.trickTime=0;sound('rustle');call()
  }
 }
 function landed(){
  if(phase!=='jumpIn'){c.returnSpot=null;return}
  c.hiding=true;c.trick='';c.yaw=aim(c,chosen.gate);
  S.yaw=c.yaw+PI;S.pitch=.264;S.zoom=camera.aspect<1?5.93:4.92;
  go('find');moveTo(chosen.gate);
  sound('rustle');toast('Shhh… '+f.name+' is looking for you!','paw',2.628)
 }
 function call(){
  if(!active())return false;
  if(phase==='seek')chirp=.434;
  if(phase==='find'){clock=Math.max(clock,1.64);f.yaw=aim(f,c);sound('reply',.41)}
  if(phase==='hide')toast('Try the '+(free()[0]?.name||'other side')+'.','paw');
  return true
 }
 function win(){
  const name=f.name;
  f.hop=.578;f.yaw=aim(f,c);burst(c.x,c.y+1.307,c.z,'heart');
  S.court.rounds=Math.min(999,S.court.rounds+1);
  if(S.companion===f)share('play');
  stop();save();sound('purr');
  toast(name+' found you! '+(S.court.rounds===1?'Play again from Actions.':'Rounds played · '+S.court.rounds),'heart',3.417)
 }
 function step(dt){
  if(!active())return;
  if(S.room!==room||f!==S.kitten&&f!==S.companion||S.sailing||S.port.ride||c.y>2.56||
    !room&&places.every(p=>dist(c,p.gate)>13.535)){stop('Play again another time!');return}
  clock+=dt;f.speed=0;f.trickTime=(f.trickTime||0)+dt;
  if(f.route){
   if(!updateRoute(f,dt))return;
   if(phase==='down'){go('run');moveTo(chosen.gate)}
   else if(phase==='jump')ready();
   else if(phase==='out'){
    f.yaw=aim(f,c)+PI;f.trick='sit';f.happy=1.891;go('hide');
    if(!free().length){stop('The basket is occupied. Try another room.');return}
    toast('Your turn! Look for cover by the '+free()[0].name+'.','paw',3.914)
   }
   return
  }
  if(phase==='seek'){
   chirp-=dt;look-=dt;if(look<0)f.trick='';
   if(chirp<=0)reply();
   return
  }
  const looking=phase==='find';
  if(looking&&!c.hiding){go('hide');f.trick='sit';return}
  if(looking&&clock<1.559)return;
  if(phase!=='run'&&!looking)return;
  f.trick='';
  const x=f.x,z=f.z;
  if(f.path?.length)walkPath(f,dt,pace[f.id]*(looking?.812:1));
  if(dist(f,chosen.gate)<.141){
   if(looking){
    f.speed=0;f.yaw=aim(f,c);f.trick='sniff';
    if((look+=dt)>.769)win()
   }else{jump(f,chosen.den);go('jump')}
  }else{
   stalled=Math.hypot(x-f.x,z-f.z)<dt*.083?stalled+dt:0;
   if(stalled>1.291||clock>17)stop('Let’s try somewhere with more room.')
  }
 }
 function clue(){
  if(phase==='run'||phase==='seek'||phase==='hide'){
   const p=phase==='hide'?free()[0]:chosen;
   if(p)return [p.gate,'fur',phase==='hide'?'Hide by the '+p.name:f.name+' · '+p.name]
  }
 }
 return {toggle,options,start,stop,prompt,use,call,landed,clue,step,
  get active(){return active()},get friend(){return f},get phase(){return phase},
  get tip(){return phase==='seek'?'Sniff · Find '+f.name:phase==='hide'?'Sniff · Your hiding place':''}
 }
}
