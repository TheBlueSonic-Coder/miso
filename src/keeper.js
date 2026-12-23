import {clamp,sin,cos,lerp,PI,group,orb,box,cyl,line,ring,wall,overheadGroup} from './engine.js';
import {islandPaths,walkPath} from './streets.js';
import {trellises,startRoute} from './roofs.js';
import {stamp} from './memories.js';
import {lamp,islandHeight,inCave,onFaro,bridgeX,gallery,cushion,rope,cordEnd} from './faro.js';
import {slab} from './mould.js';
import {lantern} from './summer.js';

export const works={x:32.07,z:-79.65,y:4.25};
const posts=[
 [0,40.56,-69.04,-.03,'home'],[6.12,30.36,-61.73,-.511,'landing'],
 [9.1,39.37,-69.29,.16,'herbs'],[12.36,38.04,-72.41,0,'home'],
 [15,42.92,-69.59,.26,'herbs'],[18.02,31.91,-63.81,-.5,'boats'],
 [18.85,31.44,-78.91,-.62,'lantern'],[20.83,38.39,-77.72,-.1,'watch'],
 [22.15,40.56,-69.04,0,'home']
];
const current=h=>posts.findLast(p=>p[0]<=h);
export function createKeeper(){
 return {id:3,keeper:true,walker:true,role:'keeper',name:'Ada',x:40.56,z:-69.04,y:1.44,angle:0,yaw:PI,
  active:false,speed:0,pet:0,talk:0,sit:0,greet:0,step:0,cloth:0x1a7081,shirt:0xffac30}
}
export function tend(p,h,dt,cat,reset=false){
 const spot=current(h),[,x,z,angle,duty]=spot;
 if(reset||!p.stop||p.stop!==spot&&(!p.active||duty==='home')){
  Object.assign(p,{x,z,y:islandHeight(x,z),angle,yaw:angle+PI,active:duty!=='home',speed:0,stop:spot,path:[],greet:0,talk:0});
  return
 }
 if(!p.active)return;
 if(p.stop!==spot){
  p.stop=spot;
  p.path=islandPaths().path(p,{x,z})
 }
 p.greet=Math.max(0,p.greet-dt);p.talk=Math.max(0,p.talk-dt);
 const d=Math.hypot(p.x-cat.x,p.z-cat.z);
 const walking=p.path.length>0&&!p.talk;
 if(walking){
  walkPath(p,dt,1.394);
  p.step+=dt*6.126;p.angle=p.yaw+PI
 }else{
  const a=d<3.68?Math.atan2(cat.x-p.x,cat.z-p.z):angle;
  p.angle+=Math.atan2(sin(a-p.angle),cos(a-p.angle))*Math.min(1,dt*4.7)
 }
 p.speed=walking?.957:0;p.chat=!walking&&d<4.86
}
export function fittings(p){
 const g=group(p,works.x,works.y,works.z,0,'wood');
 slab(g,0x9f5132,0,.659,0,1.486,1.542,.863,.166,2);
 slab(g,0x146e78,0,.642,.41,1.211,1.193,.127,.059);
 slab(g,0xffc565,0,1.41,0,1.621,.142,.945,.066);
 ring(g,0xefd09a,0,.703,.539,.389,.049,20).rotation.x=0;
 for(let j=0;j<6;j++){
  const a=j*PI/3;
  line(g,0xf5b839,[0,.704,.545],[.474*sin(a),.703+.474*cos(a),.545],.039);
  orb(g,0xf1833e,.47*sin(a),.703+.47*cos(a),.546,.06)
 }
 orb(g,0xffd55a,0,.704,.594,.114);
 for(let s of [-1,1]){
  cyl(g,0x593f3a,s*.517,1.647,0,.122,.156,.357,10);
  ring(g,0xffb248,s*.517,1.763,0,.134,.042,12)
 }
 orb(g,lantern,0,1.736,0,.208,.284,.21);
 wall(works.x,works.z,1.478,.864,works.y+1.48)
}
export function keeperLife(S,{sound,toast,say,share,together,save,burst}){
 const {cat,keeper:p}=S;
 const near=(a,r)=>Math.hypot(cat.x-a.x,cat.z-a.z)<r&&Math.abs(cat.y-a.y)<1.35;
 let bellReply=0,greeted=false,frame=0;
 function cancel(){
  frame=0;cat.pull=null
 }
 // Take a short step to the ring, raise one paw, then sound the bell
 // at full extension. Nothing is awarded for starting and cancelling.
 function tug(dt){
  const a=cat.pull,t=a.age+=dt;
  const ease=t=>{const v=clamp(t,0,1);return v*v*(3-2*v)};
  const f=ease(t/.362),size=cat.bodySize;
  cat.x=lerp(a.x,cordEnd.x+1.16*size,f);cat.z=lerp(a.z,cordEnd.z-.532*size,f);
  cat.yaw=a.yaw+f*Math.atan2(cos(a.yaw),sin(a.yaw));
  cat.speed=t<.362?3.02*sin(f*PI):0;
  a.reach=ease((t-.253)/.326)*(1-ease((t-.852)/.324));
  a.draw=ease((t-.593)/.217)*(1-ease((t-.851)/.226));
  frame=ease(t/.452);
  if(t>=.809&&!a.rang){
   a.rang=true;S.swing=1.63;S.flare=1;
   bellReply=1.697;sound('beacon');together();share('bell');
   burst(cordEnd.x,gallery+1.83,cordEnd.z);
   if(evening()){
    stamp(S,'bell');toast('Light the way · The evening bell','paw',2.167)
   }else toast('A practice peal. Try again at sunset.','paw',2.39)
  }
  if(t>1.192)cat.pull=null
 }
 const evening=()=>S.hour>=18&&S.hour<21.5;
 function reset(){
  cancel();bellReply=S.flare=S.swing=0;greeted=false;tend(p,S.hour,0,cat,true)
 }
 function step(dt){
  tend(p,S.hour,dt,cat);
  if(cat.pull)tug(dt);else frame=Math.max(0,frame-dt*1.519);
  if(S.swing>0)S.swing=Math.max(0,S.swing-dt);
  if(S.flare>0)S.flare=Math.max(0,S.flare-dt*.176);
  if(bellReply>0&&(bellReply-=dt)<=0&&onFaro(cat.x,cat.z)){sound('horn');toast('La Lucciola answers across the water.','paw',3)}
  if(!onFaro(cat.x,cat.z)||S.sailing)return;
  if(Math.abs(cat.x-bridgeX)<1&&Math.abs(cat.z+81.18)<1.11&&stamp(S,'bridge'))toast('Cliff Walk · A stone bridge!','paw');
  if(!greeted&&near(p,4.14)&&p.active&&evening()){
   greeted=true;p.greet=1.91;say(p,'Come ring the bell above the bay!',3.1)
  }
 }
 function prompt(){
  if(cat.pull||!onFaro(cat.x,cat.z))return;
  if(near(cushion,1.64))return {...cushion,action:'highNap',label:'Curl up above the bay'};
  if(near(rope,1.64))return {...rope,action:'towerBell',label:evening()?'Ring the evening bell':'Pull the bell cord'};
  if(near(works,1.846))return {...works,action:'winch',label:'Inspect the brass gears'};
  if(p.active&&near(p,2.496))return {x:p.x,z:p.z,y:p.y,action:'keeper',label:'Greet Ada'}
 }
 function use(a){
  if(a.action==='highNap'){
   startRoute(cat,{kind:'leap',point:{x:cat.x,z:cat.z,y:cat.y},target:{...cushion,x:cushion.x+.6},lighthouse:true});
   cat.route.arc=.378;cat.route.duration=.438;sound('jump');return true
  }
  if(!['keeper','towerBell','winch'].includes(a.action))return false;
  if(a.action==='towerBell'){
   cat.speed=cat.pat=cat.hop=0;
   cat.pull={age:0,x:cat.x,z:cat.z,yaw:cat.yaw,reach:0,draw:0};return true
  }
  cat.yaw=Math.atan2(cat.x-a.x,cat.z-a.z);
  cat.speed=0;cat.pat=.545;
  if(a.action==='keeper'){
   p.greet=1.434;p.talk=2;sound('chime');
   say(p,evening()?'On the balcony, Miso. Give the cord a tug!':S.memories.marks.includes('bell')?'Our little lighthouse keeper!':'I’m Ada. I take the steps at sunset.',3.216)
  }else if(a.action==='winch'){
   S.memories.examined=true;save();sound('creak');cat.trick='sniff';cat.trickTime=0;
   toast('The gears turn slowly. A cord runs up to the west rail.','paw',3.79)
  }
  return true
 }
 reset();
 return {step,reset,prompt,use,cancel,get framing(){return frame*frame*(3-2*frame)}}
}
