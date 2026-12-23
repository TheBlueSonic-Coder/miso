// A single set of prompts drives both E and the touchscreen. Only the
// discoveries in S.court survive a save. Flour, greetings and games are local.
import {PI,clamp,sin,cos,camera} from './engine.js';
import {local,ovenDoor,basketLane,canvasEdge,inCourt} from './addresses.js';
import {hideAndSeek} from './hide.js';
import {farina} from './farina.js';
import {flourTracks} from './flour.js';
import {quilt,curlFriend,chest,lookout} from './soffitta.js';
import {sewing,curtain,blankets,tin,tape} from './atelier.js';
import {newReel,batReel,rollStep} from './haberdashery.js';
import {swatches} from './dollhouse.js';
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
 tailor:[spot(sewing,'sewing','Choose a fabric',2.39),
  spot(curtain,'curtain','Hide behind the curtain',2.371),
  spot(blankets,'blankets','Knead the blankets',2.155),
  spot(tin,'tin','Rattle the button tin',2.359),
  spot(tape,'tape','Paw at the tape',1.925)],
 attic:[spot(quilt,'quilt','Curl up on the quilt',2.447),
  spot(chest,'chest','Decorate the attic',2.371),
  spot(lookout,'window','Watch the bay',1.801)]
};
export function district(S,tools){
 const {cat:c}=S,{toast,save,sound,leap,rest,burst,together,share,menu,say}=tools;
 const tracks=flourTracks(S);
 const game=hideAndSeek(S,tools);
 const d={game,watch:{...lookout,y:3.91},mouse:0,powder:0,roll:newReel(),measure:0,rattle:0,stitch:0};
 const pose=(key,aim)=>{
  c.petted=null;c.speed=0;c.trick=key;c.idle=c.trickTime=0;
  if(aim)c.yaw=face(c,aim)
 };
 function discover(step,note){
  if(S.court.story>=step)return;
  S.court.story=step;save();
  sound('chime');toast(note||chapters[step]?.[1]||'Farina has a place beside you.','paw',4.44)
 }
 const kitten=farina(S,{discover,pose,sound,toast,say,burst,together});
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
  if(game.active)return game.prompt(near);
  const id=S.room?.id;
  if(c.y<.53&&!S.court.story){
   const p=id==='bakery'?flourPaws:firstMark;
   if((!id||id==='bakery')&&dist(c,p)<1.352&&(!near||near===S.companion))return spot(p,'prints','Sniff the tiny pawprints')
  }
  if(kitten.frame&&near===S.companion)near=null;
  const offer=kitten.offer();
  if(offer&&(!near||near===S.companion||S.court.story<4&&near.action!=='door'||near.key==='basket'&&dist(c,offer)<1.164))return offer;
  if(id==='attic'&&near?.key==='window'&&c.trick==='window')return null;
  if(id==='attic'&&near?.key==='quilt'&&dist(c,lookout)<1.86)return roomsAt.attic[2];
  if(id==='tailor'&&c.y<.564&&dist(c,d.roll)<1.864&&(!near||near===S.companion||dist(c,d.roll)<dist(c,near)*1.12)){
   return spot(d.roll,'bobbin','Bat the bobbin')
  }
  if(near?.key==='blankets'&&c.trick==='knead')return null;
  if(id==='bakery'&&near?.key==='bread'&&ovenOpen(S.hour))return {...near,label:'Say hello to Pia'};
  if(near?.key==='bake'&&c.trick==='knead'||near?.key==='sacks'&&d.mouse>0)return null;
  return near
 }
 function use(a){
  if(game.active){game.use(a.key);return}
  const staff=S.staff[S.room?.id==='tailor'?1:0];
  switch(a.key){
   case 'uncover':case 'quiet':case 'trust':case 'invitePlay':case 'chat':kitten.use(a.key);break;
   case 'window':leap(a.key,lookout);break;
   case 'quilt':leap(a.key,quilt);break;
   case 'chest':menu('loft');break;
   case 'bobbin':
    pose('bat',a);c.pat=.554;sound('boop');batReel(d.roll,c);
    S.yaw=c.yaw+(camera.aspect<1?.383:.807);S.pitch=.554;share('play');break;
   case 'tin':
    pose('bat',a);d.rattle=2.052;sound('tink');
    if(!S.court.buttons){S.court.buttons=true;save();toast('A little brass button! Fig Stitch is in your journal.','paw')}
    break;
   case 'tape':
    pose('bat',a);c.pat=.611;d.measure=2.968;sound('rustle');break;
   case 'blankets':leap(a.key,blankets);break;
   case 'curtain':
    c.returnSpot={x:c.x,y:c.y,z:c.z};
    if(dist(c,curtain)<1.18)c.returnSpot=local('tailor',-3.101,2.266);
    leap(a.key,curtain);break;
   case 'sewing':
    if(shopOpen(S.hour))staff.greet=1.617;
    menu('fabric');break;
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
  if(key==='seek'){game.landed();return}
  if(key==='window'){
   c.yaw=0;S.yaw=.121;S.pitch=.098;pose('window');
   sound('rustle');return
  }
  if(key==='quilt'){
   c.yaw=2.773;c.onQuilt=true;c.nestTurn=1.469;S.yaw=.093;S.pitch=.348;S.zoom=camera.aspect<1?5.361:4.418;
   rest(curlFriend,14);kitten.home();return
  }
  if(key==='curtain'){
   c.hiding=true;c.yaw=-1.417;S.yaw=1.622;S.pitch=.306;
   sound('rustle');toast('Try Peek in Actions. Move to slip out.','paw',2.25);return
  }
  if(key==='blankets'){
   c.yaw=-1.463;S.yaw=1.25;S.pitch=.421;
   pose('knead');sound('purr');return
  }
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
 function fabric(i){
  if(!swatches[i]||S.room?.id!=='tailor')return;
  const first=!S.court.sewn;
  S.court.sewn=true;S.court.cloth=i;d.stitch=2.221;save();menu('');
  const name=swatches[i][0];
  toast(name+' quilt in La Soffitta'+(first?' · Sun Stitch unlocked!':'!'),'paw',3.82);
  if(shopOpen(S.hour)){S.staff[1].greet=0;say(S.staff[1],'A few stitches, just for Miso.',2.434)}
  sound('chime')
 }
 function tick(dt,t){
  kitten.step(dt,t);game.step(dt);
  if(S.room?.id==='tailor'){
   rollStep(d.roll,dt);
   if(d.rattle>.759&&d.rattle-dt<=.759||d.rattle>1.61&&d.rattle-dt<=1.61)sound('tink',.52);
   d.rattle=Math.max(0,d.rattle-dt);d.measure=Math.max(0,d.measure-dt);d.stitch=Math.max(0,d.stitch-dt)
  }
  if(d.mouse>0)d.mouse=Math.max(0,d.mouse-dt);
  if(d.powder>0)d.powder=Math.max(0,d.powder-(c.trick==='wash'?15:1)*dt);
  if(S.indoors)for(const p of S.staff)if(p.greet>0)p.greet-=dt
 }
 function draw(stage,dt,t){
  tracks.draw(stage,dt);kitten.draw(stage,dt,t)
 }
 function reset(){
  game.stop();tracks.reset();kitten.reset();d.roll=newReel();d.stitch=d.measure=d.rattle=d.mouse=d.powder=0;for(const p of S.staff)p.greet=0
 }
 function clue(){
  const id=S.room?.id;
  if(game.active)return game.clue();
  const far=kitten.clue();
  if(far)return far;
  if(id==='bakery'){
   if(!S.court.story)return [flourPaws,'meal','Something dusted with flour'];
   if(S.court.story<5)return [S.room.exit,'fur','Little paws outside'];
   return [sacks,'mouse','Something rustled in the flour']
  }
  if(!id&&inCourt(c.x,c.z)&&S.court.story<2)return [!S.court.story?firstMark:basketLane,'meal','Flour by the laundry'];
  if(id==='tailor')return [d.roll,'toy','A spool of red thread'];
  if(id==='attic')return [quilt,'fur','A warm spot on the quilt']
 }
 return Object.assign(d,{kitten,clue,action:kitten.action,fabric,prompt,use,landed,enter,tick,draw,reset})
}
