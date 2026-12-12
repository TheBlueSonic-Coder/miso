import {walkingMap,walkPath} from './streets.js';

// Stops use the town clock. An overnight stop continues through midnight.
// Each pair of meeting spots faces inward, leaving room for a third cat.
const stop=(at,place,x,z,doing,pose,yaw=0)=>({at,place,x,z,doing,pose,yaw});
export const days=[null,
 [ // Luna
  stop(6,'the fountain',-.3,-3,'Watching the ripples','wash',1.57),
  stop(9,'Market Lane',-21.5,6.6,'Waiting for a playmate','bat',-1.57),
  stop(12,'the piazza bench',-3.12,2.1,'Sleeping in the shade','nap',-1.7),
  stop(15,'the piazza',1.95,5.84,'Ready for a ball game','bat',2.65),
  stop(18,'the fountain',-3,-.1,'Pawing at the spray','bat'),
  stop(21,'the café steps',2.32,2.76,'Dreaming of beach balls','nap',2.3)
 ],
 [ // Olive
  stop(7.5,'the east quay',18.9,-13,'Warming up in the sun','stretch'),
  stop(10,'Lemon Grove',24.2,-8.1,'Napping by the bench','nap',1.7),
  stop(13,'the café steps',3.2,3,'Washing after lunch','wash',-2.1),
  stop(15.5,'Lemon Grove',24.75,-1.7,'Dozing under the trees','nap',-1),
  stop(18.5,'the east quay',27.6,-13,'Watching the sunset','sit'),
  stop(21,'Lemon Grove',25.36,-3.5,'Sound asleep','nap',2)
 ],
 [ // Pip
  stop(5.5,'the west pier',-22,-24.5,'Watching for sardines','sniff'),
  stop(9,'Market Lane',-18.9,6.6,'Sniffing the fruit crates','sniff',1.57),
  stop(12,'the west quay',-29.7,-13,'Napping by the boats','nap',.6),
  stop(15,'the harbour steps',-21.74,-10.2,'Listening for gulls','sit',1.1),
  stop(17.5,'the east pier',12,-22.8,'Peering into the water','sniff'),
  stop(21,'the west quay',-16.7,-13,'Dreaming of sardines','nap',-.5)
 ],
 [ // Fig
  stop(6.5,'Market Lane',-24,10.53,'Scouting the trellis','stretch',1.57),
  stop(10,'the western jetty',-37.6,23,'Watching the waves','sit',1.57),
  stop(12.5,'Sunset Terrace',-22.7,24,'Asleep by the steps','nap',2),
  stop(15,'Sunset Terrace',-22.96,20.54,'Planning a climb','stretch',1.57),
  stop(18,'Windmill Park',6.2,30.15,'Rolling in the grass','roll',-1.57),
  stop(21.5,'Sunset Terrace',-22.7,24,'Curled up by the steps','nap',2)
 ],
 [ // Sunny
  stop(6,'the windmill',3.7,32,'Chasing blade shadows','bat',3.14),
  stop(9,'Windmill Park',16.4,32,'Rolling under the trees','roll',-1.8),
  stop(12,'the park bench',10,32.72,'Napping in the sunshine','nap',1.4),
  stop(15,'the butterfly patch',9.74,30.8,'Looking for butterflies','bat',1.5),
  stop(18,'Windmill Park',8.8,30.15,'Showing off a new trick','roll',1.57),
  stop(21,'the park bench',10,32.72,'Tucked in for the night','nap',1.4)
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
const pace=[0,2.22,1.62,2.06,2.42,2.28];
let streets;
export function placeForHour(c,hour){
 const spot=plan(c.id,hour);
 Object.assign(c,{x:spot.x,y:0,z:spot.z,yaw:spot.yaw,vy:0,parked:false,speed:0,
  stop:spot,path:[],departing:0,visiting:0,helloDelay:0,talk:0,reply:0,greeting:false,
  sleeping:spot.pose==='nap',routinePose:'',settled:0,leavingCafe:false})
}
export function resumeDay(c){
 Object.assign(c,{stop:null,path:null,departing:5,visiting:0,helloDelay:35,
  sleeping:false,routinePose:'',talk:0,reply:0,greeting:false,settled:0})
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function look(c,yaw,dt){
 const delta=yaw-c.yaw;
 c.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*5)
}
export function updateRoutine(c,S,dt){
 const cat=S.cat,d=distance(c,cat),spot=plan(c.id,S.hour);
 c.routinePose='';c.speed=0;
 if(c.parked){
  // A manual goodbye on a roof leaves the friend there until out of view.
  if(d>20&&distance(cat,spot)>15)placeForHour(c,S.hour);
  return
 }
 c.departing=Math.max(0,c.departing-dt);
 c.helloDelay=Math.max(0,c.helloDelay-dt);
 c.visiting=Math.max(0,c.visiting-dt);
 const awake=d<(c.visiting?2.76:3.1)&&Math.abs(cat.y)<1.6;
 c.sleeping=false;
 if(spot!==c.stop){
  c.path=null;c.stop=spot;c.settled=0;c.visiting=0;
  // Leave on time even if the player has been standing beside us.
  c.departing=5
 }
 if(c.talk>0||awake&&(!c.departing||distance(cat,spot)<1.7&&d<2.5)){
  if(awake)c.visiting=0;
  look(c,Math.atan2(c.x-cat.x,c.z-cat.z),dt);return
 }
 // A familiar face can come a little closer for a hello. Never attach a
 // companion without an invitation, or pull a sleeper out of a nap.
 if(!c.departing&&!c.visiting&&!c.helloDelay&&!S.companion&&S.friends.has(c.id)&&
    d>=3.1&&d<5.2&&cat.y<.2&&cat.speed<.5&&spot.pose!=='nap'&&!cat.sleeping){
  streets??=walkingMap();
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
  streets??=walkingMap();
  c.path=streets.path(c,spot,S.insideCafe?null:cat)
 }
 if(c.path.length){walkPath(c,dt,pace[c.id]);return}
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

// Only active simulation seconds count. Clock skips never shorten a walk.
export const quietLimit=180,warningAt=150;
export function reconnect(c){
 c.quiet=0;c.asking=false
}
export function walkTime(c,cat,dt,busy=false){
 if(busy||cat.route||cat.returnSpot||Math.abs(cat.vy)>.01||Math.abs(c.vy)>.01||c.climb>.01||cat.y>.1||c.y>.1)return;
 c.quiet+=dt;
 if(c.quiet>=quietLimit)return 'leave';
 if(!c.asking&&c.quiet>=warningAt){c.asking=true;return 'ask'}
}
