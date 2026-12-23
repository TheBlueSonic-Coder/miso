import {terrain} from './shore.js';
import {outdoorPaths,islandPaths,walkPath} from './streets.js';
import {trellises,roofChoices,startRoute,updateRoute} from './roofs.js';
import {lookout,cork} from './port-props.js';

// Stops use the town clock. An overnight stop continues through midnight.
// Each pair of meeting spots faces inward, leaving room for a third cat.
const stop=(at,place,x,z,doing,pose,yaw=0)=>({at,place,x,z,doing,pose,yaw});
// Another cat can claim the same towel for a roll or a nap. Walk to
// a clear patch alongside it, then return when the visitors have left.
function towelStop(at,index,x,z,doing,yaw,side){
 const nap=stop(at,'Cala dei Limoni',x,z,doing,'nap',yaw);
 nap.towel=index;nap.aside={...nap,x:side,z:43.57};
 return nap
}
export const days=[null,
 [ // Luna
  stop(6,'the fountain',-.3,-3,'Watching the ripples','wash',1.57),
  stop(9,'Market Lane',-21.5,6.6,'Waiting for a playmate','bat',-1.57),
  stop(10.36,'Pescatori',-43.87,-4.02,'Batting the cork float','bat',1.57),
  stop(12,'the piazza bench',-3.12,2.1,'Sleeping in the shade','nap',-1.7),
  stop(15,'the piazza',1.95,5.84,'Ready for a ball game','bat',2.65),
  stop(18,'the fountain',-3,-.1,'Pawing at the spray','bat'),
  stop(21,'the café steps',2.32,2.76,'Dreaming of beach balls','nap',2.3)
 ],
 [ // Olive
  stop(7.5,'the east quay',18.9,-13,'Warming up in the sun','stretch'),
  stop(7.83,'the east pier',12.96,-19.38,'Looking for blue wool','sniff',-.36),
  stop(10,'Lemon Grove',24.2,-8.1,'Napping by the bench','nap',1.7),
  stop(13,'the café steps',3.2,3,'Washing after lunch','wash',-2.1),
  towelStop(13.83,1,26.58,43.25,'Napping on a blue towel',-2.7,24.17),
  stop(15.5,'Lemon Grove',24.75,-1.7,'Dozing under the trees','nap',-1),
  stop(18.5,'the east quay',27.6,-13,'Watching the sunset','sit'),
  stop(21,'Lemon Grove',25.36,-3.5,'Sound asleep','nap',2)
 ],
 [ // Pip
  stop(5.5,'the west pier',-22,-24.5,'Watching for sardines','sniff'),
  stop(8.18,'Pescatori',-42,-13.56,'Following the fish bell','sniff',3.1),
  stop(9,'Market Lane',-18.9,6.6,'Sniffing the fruit crates','sniff',1.57),
  stop(12,'the west quay',-29.7,-13,'Napping by the boats','nap',.6),
  stop(15,'the harbour steps',-21.74,-10.2,'Listening for gulls','sit',1.1),
  stop(16.66,'Pescatori',-44.35,-12.52,'Waiting for the last catch','sit',-2.55),
  stop(17.5,'the east pier',13.112,-22.278,'Peering into the water','sniff'),
  stop(21,'the west quay',-16.7,-13,'Dreaming of sardines','nap',-.5)
 ],
 [ // Fig
  stop(6.5,'Market Lane',-24,10.53,'Scouting the trellis','stretch',1.57),
  stop(10,'the western jetty',-37.6,23,'Watching the waves','sit',1.57),
  stop(12.5,'Sunset Terrace',-22.7,24,'Asleep by the steps','nap',2),
  stop(15,'Sunset Terrace',-22.96,20.54,'Planning a climb','stretch',1.57),
  stop(18,'Windmill Park',6.2,30.15,'Rolling in the grass','roll',-1.57),
  stop(19.08,'Pescatori',-43.994,-4.918,'Looking for the net','sit',-1.14),
  stop(21.5,'Sunset Terrace',-22.7,24,'Curled up by the steps','nap',2)
 ],
 [ // Sunny
  stop(6,'the windmill',3.7,32,'Chasing blade shadows','bat',3.14),
  stop(9,'Windmill Park',16.4,32,'Rolling under the trees','roll',-1.8),
  stop(12,'the park bench',10,32.72,'Napping in the sunshine','nap',1.4),
  towelStop(13.25,0,16.03,43.34,'Asleep under a parasol',2.524,18.24),
  stop(15,'the butterfly patch',9.74,30.8,'Looking for butterflies','bat',1.5),
  stop(16.35,'the café steps',3.71,2.67,'Begging for a snack','sit',-1.09),
  stop(18,'Windmill Park',8.8,30.15,'Showing off a new trick','roll',1.57),
  stop(18.84,'Cala dei Limoni',14.17,46.25,'Watching the last little waves','sit',3.12),
  stop(21,'the park bench',10,32.72,'Tucked in for the night','nap',1.4)
 ],
 [ // Faro follows the sun around his island.
  stop(5,'Faro Jetty',29.563,-60.688,'Watching the boats','sit',3.05),
  stop(8.4,'the olive trees',30.59,-63.51,'Washing in the sun','wash',2.91),
  stop(11.6,'Echo Cave',23.58,-68.82,'Cooling off in the shade','nap',-2.56),
  stop(14.6,'Faro Jetty',30.44,-63.48,'Watching the gulls','sit',2.21),
  stop(17.85,'Lavender Steps',28.45,-77.14,'Listening to the bees','sniff',-1.94),
  stop(19.45,'Il Faro',37.68,-79.58,'Watching the lantern','sit',1.061),
  stop(21.32,'the cottage',39.09,-69.37,'Curled up under the window','nap',2.7)
 ]
];
export function plan(id,hour){
 const day=days[id];
 for(let i=day.length-1;i>=0;i--)if(hour>=day[i].at)return day[i];
 return day.at(-1)
}
export function nextStop(id,hour){
 const day=days[id];
 return day.find(p=>p.at>hour)||day[0]
}
const pace=[0,2.22,1.62,2.06,2.42,2.28,1.98];
let streets;
export function placeForHour(c,hour){
 const spot=plan(c.id,hour);
 Object.assign(c,{x:spot.x,y:terrain(spot.x,spot.z),z:spot.z,tour:0,yaw:spot.yaw,vy:0,parked:false,speed:0,
  stop:spot,path:[],departing:0,visiting:0,helloDelay:0,talk:0,reply:0,greeting:false,
  route:null,climb:0,coast:null,eating:0,sailing:false,curl:false,
  sleeping:spot.pose==='nap',routinePose:'',settled:0,leavingCafe:false})
}
export function resumeDay(c){
 Object.assign(c,{tour:0,stop:null,path:null,coast:null,eating:0,departing:5,visiting:0,helloDelay:35,
  sleeping:false,routinePose:'',talk:0,reply:0,greeting:false,settled:0})
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function look(c,yaw,dt){
 const delta=yaw-c.yaw;
 c.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*5)
}
export function updateRoutine(c,S,dt){
 const cat=S.cat,d=distance(c,cat),usual=plan(c.id,S.hour);
 // Say goodbye on the opposite shore and wait for the next boat. Resume
 // the home schedule out of view, never pathfind across open water.
 if((c.z< -54)!==(c.id===6)){
  c.departing=Math.max(0,c.departing-dt);c.routinePose='sit';
  if(d>14&&distance(cat,usual)>8)placeForHour(c,S.hour);
  return
 }
 const sharing=usual.aside&&usual.towel===(cat.seaside?.towel??cat.restPoint?.towel);
 const spot=sharing?usual.aside:usual;
 c.routinePose='';c.speed=0;
 if(c.parked){
  // A manual goodbye on a roof leaves the friend there until out of view.
  if(d>20&&distance(cat,spot)>15)placeForHour(c,S.hour);
  return
 }
 c.departing=Math.max(0,c.departing-dt);
 c.helloDelay=Math.max(0,c.helloDelay-dt);
 c.visiting=Math.max(0,c.visiting-dt);
 // A cat approaching a prop must get close enough to use it. Otherwise
 // a spectator at the net or bowl would interrupt every visit midway.
 const errand=spot.place==='Pescatori'||c.id===5&&spot.at===16.35;
 const approaching=errand&&distance(c,spot)>.12;
 const awake=d<(approaching?1.09:c.visiting?2.76:3.1)&&Math.abs(cat.y-c.y)<1.6;
 c.sleeping=false;
 if(spot!==c.stop){
  c.path=null;c.stop=spot;c.settled=0;c.visiting=0;
  // Leave on time even if the player has been standing beside us.
  c.departing=5
 }
 if(!sharing&&(c.talk>0||awake&&(!c.departing||distance(cat,spot)<1.7&&d<2.5))){
  if(awake)c.visiting=0;
  look(c,Math.atan2(c.x-cat.x,c.z-cat.z),dt);return
 }
 // A familiar face can come a little closer for a hello. Never attach a
 // companion without an invitation, or pull a sleeper out of a nap.
 if(c.id!==6&&!errand&&!c.departing&&!c.visiting&&!c.helloDelay&&!S.companion&&S.friends.has(c.id)&&
    d>=3.1&&d<5.2&&cat.y<.2&&cat.speed<.5&&spot.pose!=='nap'&&!cat.sleeping){
  streets??=outdoorPaths();
  if(streets.clear(c,cat)){
   c.visiting=3.6;c.helloDelay=75;c.path=null;c.happy=1;c.reply=.65;c.greeting=true
  }
 }
 if(c.visiting){
  if(d>6||cat.y>.4||cat.speed>1.5)c.visiting=0;
  else if(d>2.76){
   const f=(d-2.68)/d;
   const target={x:c.x+(cat.x-c.x)*f,z:c.z+(cat.z-c.z)*f};
   if(streets.clear(c,target)){c.path=[target];walkPath(c,dt,1.54);c.path=null}
   return
  }
 }
 if(c.path===null){
  streets??=outdoorPaths();
  c.path=(c.id===6?islandPaths():streets).path(c,spot,S.insideCafe?null:cat)
 }
 if(c.path.length){
  const keen=spot.place==='Pescatori'&&(c.id===3||c.id===4);
  walkPath(c,dt,keen?2.91:pace[c.id]);return
 }
 c.settled+=dt;
 look(c,spot.yaw,dt);
 c.sleeping=spot.pose==='nap';
 if(!c.sleeping){
  const beat=c.settled%(11+c.id*.73);
  c.routinePose=beat<3?spot.pose:beat>5?'sit':'';
  if(spot.pose==='bat'&&beat<.48)c.pat=.48-beat;
  c.trickTime=beat
 }
}


// One invitation per play session. Follow the real walking grid around
// the bench and wait at the foreshore. The choice to befriend or invite
// Sunny is still the player's, as for every other cat.
const beachLookout={x:14.17,z:46.25};
export function guideToCove(c,S,dt,call){
 if(c.id!==5)return false;
 const hero=S.cat;
 if(c.tour&&(S.insideCafe||S.companion||S.hour>20.64||distance(hero,c)>18)){
  c.tour=0;resumeDay(c);return false
 }
 if(!c.tour){
  if(S.guided||S.insideCafe||S.companion||c.parked||c.departing>0||c.leavingCafe||
    S.hour<7.4||S.hour>=20.25||hero.x<10.25||hero.x>14.5||hero.z<33.886||hero.z>38.72||
    Math.abs(hero.y)>.22||c.z>38||distance(hero,c)>9.8)return false;
  streets??=outdoorPaths();
  // Run down the side of the steps, leaving the middle clear. Going
  // straight for the water would cut across the player's first turn.
  const side=hero.x<=12.4?1:-1;
  const step={x:12.4+1.097*side,z:41.52};
  const path=streets.path(c,step);
  if(!path.length)return false;
  path.push(...streets.path(step,beachLookout));
  S.guided=true;c.tour=31;c.path=path;c.visiting=0;c.sleeping=false;c.talk=0;
  c.routinePose='';c.reply=0;c.call=.54;c.happy=1.538;
  call(c,'Catch the wind with me!',2.83)
 }
 c.tour-=dt;
 if(c.tour<=0){c.tour=0;resumeDay(c);return false}
 if(c.path?.length){
  if(distance(c,hero)<8.7||hero.z>38||c.z<hero.z)walkPath(c,dt,c.z<hero.z+1.75?5.525:3.72);
  else look(c,Math.atan2(c.x-hero.x,c.z-hero.z),dt)
 }else{
  c.speed=0;c.routinePose='sit';
  look(c,distance(c,hero)<4.3?Math.atan2(c.x-hero.x,c.z-hero.z):Math.PI,dt)
 }
 return true
}

// Short, unscripted-looking encounters within the regular walking day. A
// greeting or invitation can always take over once a cat is on solid ground.
export function portFriends(c,S,dt,call){
 const hero=S.cat,p=S.port,nearby=!S.insideCafe&&distance(hero,c)<7.7;
 if(c.id===5){
  const snack=c.stop?.at===16.35&&S.hour<18&&distance(c,c.stop)<.14&&
    c.talk<=0&&S.time%13<4.1;
  c.eating=Math.max(0,Math.min(1,(c.eating||0)+(snack?1:-1)*dt*6));
  if(snack&&nearby&&p.snack!==S.day){p.snack=S.day;call(c,'A crumb for me?',2.36)}
 }
 if(c.id===3&&nearby&&c.stop?.place==='Pescatori'&&distance(c,c.stop)<1.23&&p.pip!==S.day){
  p.pip=S.day;c.hop=.51;c.happy=1.47;call(c,'Two bells means fish!',2.4)
 }
 if(c.id===1){
  const here=distance(c,cork)<1.67&&c.y<.22;
  const player=distance(hero,cork);
  if(c.coast==='chase'){
   if(!nearby||c.talk>0||S.hour>=12||!c.path.length){
    c.coast=null;c.path=null;c.helloDelay=12;return false
   }
   walkPath(c,dt,4.56);return true
  }
  if(here&&c.stop?.place==='Pescatori'&&c.talk<=0&&!c.departing&&
     nearby&&player<4.83&&player>1.3&&hero.y<.33&&!p.ride&&!hero.hiding&&S.time>(p.tease||0)){
   const run={x:-43.73,z:hero.z>c.z?-5.52:-2.1};
   if(!outdoorPaths().clear(c,run))return false;
   p.tease=S.time+18;p.float=1;c.pat=.55;c.hop=.35;c.happy=2;
   c.coast='chase';c.path=[run];c.settled=0;c.routinePose='';c.sleeping=false;
   call(c,'Your turn!',1.89);return true
  }
 }
 if(c.id!==4)return false;
 if(c.coast==='climb'){
  if(updateRoute(c,dt)){
   const point={x:c.x,y:c.y,z:c.z};
   const target={x:lookout.x+.614,z:lookout.z+.12,y:lookout.y};
   startRoute(c,{kind:'leap',point,target});c.route.arc=.76;c.coast='blanket'
  }
  return true
 }
 if(c.coast==='blanket'){
  if(updateRoute(c,dt)){c.parked=true;c.coast='watch';c.yaw=.37}
  return true
 }
 if(c.coast==='watch'){
  if(!nearby&&distance(c,hero)>20){placeForHour(c,S.hour);return false}
  if(c.parked){
   c.routinePose='sit';
   c.sleeping=!!hero.sleeping&&distance(hero,c)<2.5&&Math.abs(hero.y-c.y)<.5;
   look(c,c.sleeping?.4:Math.atan2(c.x-hero.x,c.z-hero.z),dt);
   return true
  }
 }
 if(!nearby||S.companion||hero.route||hero.y>.25||c.parked||p.fig===S.day||
   S.hour<19.08||S.hour>=21.2||c.talk>0||p.ride||hero.hiding)return false;
 const net=trellises.find(t=>t.net);
 if(!net||distance(c,net.bottom)>2.59||distance(hero,net.bottom)<1.12||distance(hero,net.bottom)>6.61)return false;
 p.fig=S.day;c.coast='climb';c.routinePose='';c.reply=0;c.sleeping=false;c.visiting=0;
 startRoute(c,roofChoices(net.bottom));call(c,'Up here for the sunset!',2.51);
 return true
}

// Only active simulation seconds count. Clock skips never shorten a walk.
export const quietLimit=180,warningAt=150;
export function reconnect(c){
 c.quiet=0;c.asking=false
}
export function walkTime(c,cat,dt,busy=false){
 if(busy||cat.route||cat.returnSpot||Math.abs(cat.vy)>.01||Math.abs(c.vy)>.01||c.climb>.01||cat.y>terrain(cat.x,cat.z)+.1||c.y>terrain(c.x,c.z)+.1)return;
 c.quiet+=dt;
 if(c.quiet>=quietLimit)return 'leave';
 if(!c.asking&&c.quiet>=warningAt){c.asking=true;return 'ask'}
}
