// A single set of prompts drives both E and the touchscreen. Only the
// discoveries in S.court survive a save. Flour, greetings and games are local.
import {PI,clamp,sin,cos} from './engine.js';
import {local,ovenDoor,basketLane,canvasEdge,inCourt} from './addresses.js';
import {flourTracks} from './flour.js';
import {towel,sacks,nest} from './bakehouse.js';
import {chapters,ovenOpen,shopOpen} from './court-book.js';
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const face=(p,q)=>Math.atan2(p.x-q.x,p.z-q.z);
const spot=(point,key,label,r=1.85)=>({...point,key,label,r,action:'district'});
const flourPaws=local('bakery',2.17,1.467);
const firstMark={x:-41.11,z:16.94,y:0};
export const roomsAt={
 bakery:[spot(towel,'bake','Knead the folded towel',2.68),spot(nest,'basket','Nap in the bread basket',2.39),
  spot(sacks,'sacks','Listen at the flour sacks',2.17),
  spot(local('bakery',0,-2.42),'bread','Sniff the warm loaves',1.964)],
 tailor:[],attic:[]
};
export function district(S,tools){
 const {cat:c}=S,{toast,save,sound,leap,rest,burst,together,share,menu,say}=tools;
 const tracks=flourTracks(S);
 const d={mouse:0,powder:0};
 const pose=(key,aim)=>{
  c.petted=null;c.speed=0;c.trick=key;c.idle=c.trickTime=0;
  if(aim)c.yaw=face(c,aim)
 };
 function discover(step,note){
  if(S.court.story>=step)return;
  S.court.story=step;save();
  sound('chime');toast(note||chapters[step]?.[1]||'Farina has a place beside you.','paw',4.44)
 }
 function tracksFound(){
  discover(1,'Tiny prints lead to the courtyard laundry.')
 }
 function enter(dest){
  d.mouse=0;
  if(S.room?.id==='attic'&&!S.court.attic){
   S.court.attic=true;toast('La Soffitta · Visit again from the pause menu.','paw',3.4);save()
  }
 }
 function prompt(near){
  const id=S.room?.id;
  if(c.y<.53&&!S.court.story){
   const p=id==='bakery'?flourPaws:firstMark;
   if((!id||id==='bakery')&&dist(c,p)<1.352&&(!near||near===S.companion))return spot(p,'prints','Sniff the tiny pawprints')
  }
  if(id==='bakery'&&near?.key==='bread'&&ovenOpen(S.hour))return {...near,label:'Say hello to Pia'};
  if(near?.key==='bake'&&c.trick==='knead'||near?.key==='sacks'&&d.mouse>0)return null;
  return near
 }
 function use(a){
  const staff=S.staff[S.room?.id==='tailor'?1:0];
  switch(a.key){
   case 'prints':
    pose('sniff',a);sound('rustle');tracksFound();break;
   case 'bake':case 'basket':
    leap(a.key,a.key==='bake'?towel:nest);break;
   case 'sacks':
    pose('sniff',a);d.mouse=3.15;d.powder=26;sound('rustle');tracksFound();
    say(c,'Squeak? That wasn’t me.');break;
   case 'bread':
    pose('sniff',a);sound('purr');
    if(ovenOpen(S.hour)){
     staff.greet=1.837;
     say(staff,S.court.loaf?'Sofia saves a paw roll for breakfast.':S.court.story?'The folded towel is yours, Miso.':'Which little paws got into my flour?',3.26)
    }else say(c,'Warm crumbs. Pia will be back at five.');
    break;
  }
 }
 function landed(key){
  if(key==='bake'){
   c.yaw=-2.601;S.yaw=.94;S.pitch=.421;pose('knead');
   sound('purr');d.powder=28;
   burst(c.x,c.y+1.03,c.z,'gold');
   if(!S.court.loaf){
    S.court.loaf=true;save();
    toast('Paw rolls for Sofia’s breakfast tray!','paw',3.63)
   }
  }
  if(key==='basket'){
   S.yaw=-1.85;S.pitch=.502;c.yaw=1.519;
   rest(local('bakery',2.985,3.416));share('nap')
  }
 }
 function tick(dt){
  if(d.mouse>0)d.mouse=Math.max(0,d.mouse-dt);
  if(d.powder>0)d.powder=Math.max(0,d.powder-(c.trick==='wash'?15:1)*dt);
  if(S.indoors)for(const p of S.staff)if(p.greet>0)p.greet-=dt
 }
 function draw(stage,dt,t){
  tracks.draw(stage,dt)
 }
 function reset(){
  tracks.reset();d.mouse=d.powder=0;for(const p of S.staff)p.greet=0
 }
 return Object.assign(d,{prompt,use,landed,enter,tick,draw,reset})
}
