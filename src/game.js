import {T,scene,camera,renderer,group,mesh,orb,cyl,box,shade,PI,TAU,cos,sin,clamp,lerp,v,spots,blocks,inside,move,floorAt,spot,painted,visibility,geo,shadowResolution,autoBudget,canRestore,recoveryFrames} from './engine.js';
import {islandBreeze} from './island-breeze.js';
import {outings} from './outings.js';
import {gestures,catStep,nuzzle} from './gestures.js';
import {senses} from './trail.js';
import {collection} from './collection.js';
import {watchFaro} from './faro-friend.js';
import {stamp} from './memories.js';
import {createKeeper,keeperLife} from './keeper.js';
import {passage} from './passage.js';
import {inCave,lamp,gallery,pillowGap,napYaw} from './faro.js';
import {beachGuests,visitBeach} from './beach-day.js';
import {inPort,portName,portGate} from './quayside.js';
import {harbourArt,hamper,brass,feeding,lookout,portSpots} from './port-props.js';
import {shoreWildlife} from './shore-wildlife.js';
import {newPort,syncExpress,canRide,aboard,leaveCart,runExpress,activeDelivery} from './express.js';
import {neighboursOut,promenade} from './promenade.js';
import {cartArt} from './fish-cart.js';
import {trade} from './village.js';
import {townSound,harbourWaves} from './soundscape.js';
import {orangeGame} from './greengrocer.js';
import {breezeTick} from './breeze.js';
import {beachPlay} from './beach-play.js';
import {beachTracks,looseSand} from './tracks.js';
import {rockLife,underHull,seasideClock} from './shoreline.js';
import {lidoHour} from './lido.js';
import {coveStart,inCove,terrain,shoreDistance,waterReach} from './shore.js';
import {moving,prepareMotion,drawMotion} from './motion.js';
import {drawClay} from './finish.js';
import {readFocus,portraitFrame} from './focus.js';
import {fallingPetal} from './petal.js';
import {readMotion,poseTime,toggleMotion} from './animation.js';
import {skin,clayDetail} from './clay.js';
import {installWorkshop} from './workshop.js';
import {buildTown,worldTick,catData,fishData} from './world.js';
import {boxExit,piazzaBox,scents,interest} from './curiosity.js';
import {Cat,prepareCats,drawCats,setCatStage} from './cats.js';
import {arrive,arrivals,basket,besideBasket,besideSeat,entrance,ceiling} from './cafe.js';
import {openRoom,goodbyeAt,locationFor} from './rooms.js';
import {foot,courtAnimation} from './courtyard.js';
import {district} from './district.js';
import {courtyard,inCourt,doorways,canvasEdge} from './addresses.js';
import {showMenu,bindControls,playSound,beachSound} from './ui.js';
import {support,heightAt,ring,viewDistance} from './engine.js';
import {perches,roofChoices,startRoute,updateRoute,tickRoofs} from './roofs.js';
import {profiles,goal,activity,startTrail,walkTrail,leaveTrail,restore,serialize} from './friends.js';
import {advanceClock,skipTo,timeText,period,updateSky,drawLights} from './summer.js';
import {plan,placeForHour,guideToCove,portFriends,resumeDay,updateRoutine,reconnect,walkTime} from './routines.js';
import {indoorPaths,walkPath} from './streets.js';
import {createPeople,movePeople,cafeBowl,sill,offer,visit,meal,bowlFull,windowNap,adopt,invitation,hint} from './neighbours.js';
import {animateResidents,signName,shopkeepers} from './residents.js';
import {createCustomers,moveCustomers,nearbyCustomer} from './piazza.js';
import {wildlife,birdHours,resetFlock,stepFlock,scatter} from './wildlife.js';
const $=s=>document.querySelector(s),svg=n=>'<svg><use href="#'+n+'"/></svg>';
import {openBook,storageKey} from './saves.js';
import {creator,preview} from './maker.js';
import {portrait,defaults,dyes,canWear,dyeFor} from './looks.js';
const book=openBook(k=>localStorage.getItem(k)),saved=book.slots[book.active];
const state={...restore(saved||{}),book,established:!!saved&&!book.legacy,save:true,focusEnabled:readFocus(),stopMotion:readMotion(),energy:5,prowl:false,dash:0,cool:0,portrait:false,paused:'',yaw:0,pitch:.247,zoom:5.24,stepX:0,stepY:0,keys:new Set(),time:0,companion:null};
const S=state,held=k=>state.keys.has(k);
let stage=scene;
S.indoors=false;S.room=null;
function save(){
 if(!S.established)return;
 book.slots[book.active]=JSON.parse(serialize(S));
 try{localStorage.setItem(storageKey,JSON.stringify(book));S.save=true}catch{S.save=false}
}
S.saveNow=save;
skin();
S.people=createPeople();S.customers=createCustomers();S.visitors=beachGuests();
S.port=newPort();S.walkers=neighboursOut();
S.keeper=createKeeper();S.staff=shopkeepers();
S.guests=[...S.customers,...S.visitors,...S.walkers,S.keeper];S.cast=[...S.people,...S.guests,...S.staff];
buildTown(S.people,S.customers,S.visitors,[...S.walkers,S.keeper,...S.staff],true);
const flock=wildlife(),tracks=beachTracks(playSound),gulls=shoreWildlife(playSound,true);
let flutterDelay=0;
for(const p of S.people){
 const a=p.tag=document.createElement('div');a.className='marker local';a.textContent=p.name;
 a.style.color=p.colour;a.hidden=true;$('#bubbles').appendChild(a)
}
const cat=S.cat=new Cat(0,0,9,1,S.look);
function syncPiazza(){
 syncExpress(S);promenade(S,0);
 movePeople(S.people,S,0);moveCustomers(S.customers,S,0);
 resetFlock(flock.birds,S.day);gulls.reset();flutterDelay=0
}
syncPiazza();
const pals=S.pals=catData.map(([name,x,z,phrase],i)=>{
 const c=new Cat(i+1,x,z,.9);
 let tag=document.createElement('div');tag.className='marker';tag.innerHTML='<i></i><i></i><i></i>';$('#bubbles').appendChild(tag);
 Object.assign(c,{name,phrase,tag});
 placeForHour(c,S.hour);
 return c
});
const kitten=S.kitten=new Cat(7,-36.44,16.14,.798);
kitten.name='Farina';kitten.absent=true;
prepareCats();
function styleCat(){
 cat.style(S.look);
 $('#name b').textContent=S.look.name;
 $('#name b').style.fontSize=S.look.name.length>10?'17px':'';
 $('#catface').setAttribute('viewBox','0 0 90 90');
 $('#catface').innerHTML=portrait(S.look);
 signName(S.look.name)
}
S.dress=id=>{
 if(dyes[id]&&canWear(id,S.bonds,S.court)){
  S.scarf=id>5?0:id;S.look.trim=id;
  if(S.look.wear===4||id>=10){S.look.wear=0;cat.style(S.look)}
  cat.setScarf(dyes[id][1]);styleCat();save()
 }
};
styleCat();
const butterflies=[[8.1,32.22],[6.48,29.15],[11.86,31.79],[-1.1,30.38]].map(([x,z],i)=>{
 let body=group(moving,x,.97,z,0,'petal'),wings=[];
 orb(body,0x503145,0,0,0,.042,.042,.179);
 for(let s of [-1,1]){
  const w=group(body);wings.push(w);
  for(let j of [0,1]){
   orb(w,0x613744,s*.193,0,j*.215-.148,.183-j*.031,.021,.187-j*.051);
   orb(w,i%2?0xff8743:0xffcf3d,s*.181,0,j*.214-.149,.164-j*.036,.032,.153-j*.043);
   orb(w,0xfff0b0,s*.242,0,j*.188-.134,.041,.042,.048)
  }
 }
 return {x,z,y:.8,hx:x,hz:z,body,wings,i,action:'butterfly',label:'Pounce on the butterfly',r:2.7,fly:0}
});
function flutter(dt,t){
 for(let a of butterflies){
  a.fly=Math.max(0,a.fly-dt);const f=t*1.29+a.i*4;
  a.x=a.hx+sin(f)*.719;a.z=a.hz+cos(f*1.8)*.68;a.y=.942+.271*sin(f*2.85)+a.fly*1.64;
  a.body.position.set(a.x,a.y,a.z);a.body.rotation.y=f;
  const pose=poseTime(t,S.stopMotion,13+a.i);
  a.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.356+.917*sin(pose*18+a.i)))
 }
}
const glowTex=painted(128,(g,n)=>{
 const a=g.createRadialGradient(64,64,.1,64,64,64);a.addColorStop(0,'#ffdd48de');a.addColorStop(.45,'#ffdc4c7f');a.addColorStop(1,'#ffb10000');g.fillStyle=a;g.fillRect(0,0,n,n)
});
const glowMat=new T.SpriteMaterial({map:glowTex,transparent:true,opacity:.483,depthWrite:false,blending:T.AdditiveBlending});
const gold=new T.MeshStandardMaterial({color:0xffb214,roughness:.42,metalness:.14,emissive:0xff9000,emissiveIntensity:.48});
const shine=new T.MeshBasicMaterial({color:0xfff6a7});
const fish=fishData.map(([x,z,y],i)=>{
 const o=group(moving,x,y+.83,z);
 orb(o,gold,0,0,0,.371,.237,.123,20);
 const tail=cyl(o,gold,.399,0,0,.011,.243,.309,3);tail.rotation.z=PI/2;tail.scale.z*=.434;
 for(let k of [-1,1]){
  orb(o,0x854212,-.192,.025,.111*k,.039,.042,.024);
  orb(o,shine,-.046,.142,.091*k,.131,.019,.018).rotation.z=.147;
  let star=group(o,-.427*k,.331*k,.05);
  orb(star,shine,0,0,0,.025,.126,.023,6);orb(star,shine,0,0,0,.096,.026,.018,6)
 }
 const glow=new T.Sprite(glowMat);glow.scale.set(1.626,1.626,1);scene.add(glow);
 const sh=shade(scene,x,z,1.18,.63,y+.026);
 return {x,y,z,o,sh,i,glow}
});
const balls=[[-2.9,5.02],[12,15.615],[-23.24,12.54],[20.3,27.49]].map(([x,z])=>{
 const obj=group(moving,x,.411,z);
 const cols=[0xff6448,0xfff4cd,0xffc428,0xfff2d1,0x26aeda,0xfff6de];
 cols.forEach((cc,i)=>mesh(obj,geo('stripe'+i,()=>new T.SphereGeometry(.413,8,18,i*PI/3,PI/3+.001)),cc,0,0,0));
 obj.rotation.z=-.7;
 for(let a of [-1,1])orb(obj,0xfff5dc,0,.392*a,0,.128,.033,.128);
 return {obj,x,z,spawn:{x,z,y:0,vx:0,vz:0,vy:0},y:0,vx:0,vz:0,vy:0,b:shade(scene,x,z,1.22,1.22),label:'Bat the ball',action:'play',r:1.96}
});
// This flower uses the same single draw as the other falling petals.
const breeze=fallingPetal();
const drift=orb(group(moving,0,0,0,0,'petal'),0xff417d,0,0,0,.123,.029,.083,6);
drift.visible=false;
const beach=beachPlay(S,{sound:playSound,tracks,toast,say,burst,together,rest:point=>{
 cat.restPoint=point;nap=8.66;cat.speed=0;together()
}});
S.shellCount=()=>beach.count;
const orange=orangeGame(S,say,playSound);
const launch=passage(S,{toast,say,sound:playSound,save,share,together,land(){
 grounded=.123;airSpeed=0;edgeDelay=.24;cameraY=cat.y;near=null;actionDelay=.28;stopCharge()
}});
const skipper=watchFaro(S,{say,sound:playSound,save,burst,toast});
let echo=0,wetPaws=0;
const pocket=S.pocket=collection(S,{save,sound:playSound,say,toast,burst,share,together,skipper,menu});
const walks=outings(S,{say,toast,sound:playSound,together,share});
const nose=senses(S,{toast,sound:playSound,fish});
const tower=keeperLife(S,{sound:playSound,toast,say,share,together,save,burst});
const court=S.district=district(S,{toast,save,sound:playSound,burst,together,share,menu,say,pop,clearTrail:nose.clear,
 leap(key,target){
  stopCharge();startRoute(cat,{kind:'leap',point:{x:cat.x,y:cat.y,z:cat.z},target,houseAction:key});
  cat.route.arc=.917;grounded=airSpeed=0;playSound('jump')
 },
 rest(point,seconds=10){
  nap=seconds;cat.speed=0;cat.restPoint=point;S.energy=5;together();playSound('purr');
  burst(cat.x,cat.y+1.27,cat.z,'zzz')
 }
});
const summerWind=islandBreeze(S,moving,playSound);
prepareMotion();
const flecks=[],fxMats={};
function burst(x,y,z,kind='gold'){
 const colors={heart:'#ff5060',gold:'#ffcf3a',water:'#6ae4fa',zzz:'#fff7df'};
 if(!fxMats[kind])fxMats[kind]=new T.SpriteMaterial({map:painted(96,(g,n)=>{
  g.fillStyle=colors[kind];g.strokeStyle='#fffbe7';g.lineWidth=5;g.beginPath();
  if(kind==='heart'){g.moveTo(48,84);g.bezierCurveTo(-48,22,24,-12,48,26);g.bezierCurveTo(72,-12,144,22,48,84)}
  else if(kind==='gold'){for(let j=0;j<8;j++){let a=TAU*j/8,r=j%2?14:45;g.lineTo(48+sin(a)*r,48+cos(a)*r)}}
  else if(kind==='zzz'){g.font='bold 76px sans-serif';g.fillText('Z',24,77)}
  else g.arc(48,48,31,0,TAU);g.closePath();g.stroke();g.fill()
 }),transparent:true,depthWrite:false});
 for(let j=0;j<(kind==='heart'||kind==='zzz'?6:15);j++){
  const obj=new T.Sprite(fxMats[kind]);obj.position.set(x,y,z);stage.add(obj);let a=Math.random()*TAU;
  flecks.push({obj,kind,t:0,life:.86+Math.random()*.56,vx:sin(a)*1.41,vy:1.18+Math.random()*2.1,vz:cos(a)*1.41})
 }
}
let message=0,speech=0,who=cat,near=null,heartNum=-1,nap=0,jumpBuffer=0,grounded=.12,meowDelay=0,actionDelay=0;
let holding=false,charge=0,power=0,airSpeed=0,airYaw=0,edgeDelay=0,roofHint=false;
function toast(msg,icon='',len=2.68){let b=$('#toast');b.innerHTML=(icon?svg(icon):'')+msg;b.hidden=false;message=len}
function say(c,msg,len=1.95){who=c;$('#speech').textContent=msg.replaceAll('Miso',()=>S.look.name);speech=len}
function progress(){
 $('#fishCount').innerHTML=S.fish.size+'<small> / 12</small>';$('#pawCount').innerHTML=S.friends.size+'<small> / 6</small>';
 $('#featherCount').innerHTML=S.feathers.size+'<small> / 6</small>';
 showBuddy();
 fish.forEach(({o,sh,i,glow})=>glow.visible=o.visible=sh.visible=!S.fish.has(i));save()
}
function showBuddy(){
 $('#buddy').hidden=!S.companion;
 if(S.companion){
  const c=S.companion;
  $('#stay').hidden=!c.asking;
  $('#buddyTitle').textContent=c.name+'  ·  '+['','Friend','Close friend','Best friend'][S.bonds[c.id]];
  $('#buddyText').textContent=c.asking?'Heading off soon. Meow to keep walking!':S.bonds[c.id]===3?'Together in Porto Miao':goal(S,c.id)
 }
}
function together(){
 const c=S.companion;if(!c)return;
 const asked=c.asking;
 reconnect(c);
 if(asked){
  showBuddy();c.happy=1.7;
  burst(c.x,c.y+1.2,c.z,'heart');
  toast(c.name+' is staying for another stroll.','paw')
 }
}
$('#stay').onclick=()=>{if(!S.paused&&S.companion?.asking){together();playSound('purr')}};
function reward(){
 progress();if(S.fish.size===12&&S.friends.size===6){
  playSound('win');toast('Every cat befriended and all 12 fish found!','paw',6);burst(cat.x,1.7+cat.y,cat.z,'heart')
 }
}
progress();
const dist=(a,b=cat)=>Math.hypot(a.x-b.x,a.z-b.z);
function turn(a,b,s){return a+Math.atan2(sin(b-a),cos(b-a))*s}
function face(c,target){return Math.atan2(c.x-target.x,c.z-target.z)}
function kick(b,power,source=cat){
 let a=face(source,b);b.vx=-sin(a)*power;b.vz=-cos(a)*power;b.vy=power*.468;
 if(dist(b)<11)playSound('boop');
 if(source===cat)share('play')
}
function share(what){
 const c=S.companion;
 if(!c||dist(c)>5.49||Math.abs(c.y-cat.y)>2.32&&!['up','rest'].includes(what))return;
 together();
 if(!activity(S,c.id,what))return;
 const best=S.bonds[c.id]===3;
 playSound(best?'win':'coin');burst(c.x,c.y+1.27,c.z,'heart');c.happy=1.78;
 if(best)S.dress(dyeFor(c.id));
 toast(best?'Best friends! '+profiles[c.id].scarf+' scarf unlocked.':c.name+' is a close friend!','paw',3.65);
 say(c,best?'Prrrr…':c.id===6?'A striped pillow behind the light!':'Let’s find a rooftop rug!',2.85);progress()
}
function backOutside(c){
 const p=goodbyeAt(S.room);
 Object.assign(c,{x:p.friendX,z:p.friendZ,y:0,leavingCafe:false,parked:false});
 scene.add(c.blob,c.contact);resumeDay(c)
}
function farewell(quiet=false,automatic=false){
 if(S.sailing&&!quiet){toast('Say goodbye back on shore.','paw');return}
 const c=S.companion;if(!c)return;
 if(court.game.friend===c)court.game.stop();
 court.kitten.release(c);walks.cancel(c);leaveTrail(c);S.companion=null;resumeDay(c);
 if(S.indoors){
  if(automatic){
   c.path=indoorPaths(c.x).path(c,S.room.exit,cat);c.leavingCafe=true;c.doorTime=0
  }else backOutside(c)
 }
 if(!quiet){
  if(!S.indoors||automatic)say(c,'See you soon!');
  toast(automatic?c.name+' is off to '+plan(c.id,S.hour).place+'.':c.name+' is taking a break.','paw',3.8)
 }
 progress()
}
S.farewell=()=>farewell();
$('#goodbye').onclick=()=>farewell();
function invite(c){
 if(S.companion===c){
  together();
  burst(cat.x,cat.y+1.24,cat.z,'heart');say(c,S.bonds[c.id]===1?profiles[c.id].ask:S.bonds[c.id]===2?'Nap on a rooftop rug?':'Mrrrp!');c.happy=cat.happy=2;return
 }
 farewell(true);walks.cancel(c);const first=!S.friends.has(c.id);
 if(first){S.friends.add(c.id);S.bonds[c.id]=1}
 S.companion=c;resumeDay(c);c.departing=0;reconnect(c);startTrail(c,cat);
 say(c,S.bonds[c.id]===1?profiles[c.id].ask:'Let’s go!',3.22);
 toast(first?c.name+' is now your friend!':c.name+' is coming along.','paw');
 if(first)reward();else progress()
}
function stopCharge(){holding=false;charge=0;power=jumpBuffer=0;cat.crouch=0}

// The café keeps its own home so a rooftop favourite is never displaced.
let arrival=null,eat=0,lastSaved=-1;
const atWindow=()=>{
 // Choose the open side of the window so the café owner doesn't mask Miso.
 const sofia=S.people[0];
 S.yaw=sofia.active&&sofia.z>sill.z ? -2.08 : -1.07;
 S.pitch=.132;S.zoom=6.11;camDist=6.34
};
function cafeAction(a){
 if(a.action==='person'){
  const p=a.person,r=visit(S,p.id);
  if(!r)return;
  cat.yaw=face(cat,p);cat.happy=1.44;p.talk=3.6;p.greet=1.27;
  if(r.adopt){actionDelay=0;menu('adoption');return}
  if(!r.first&&p.id!==1&&p.id!==3&&cat.y<.25){
   p.pet=2;cat.petted=p
  }
  burst(cat.x,cat.y+1.3,cat.z,'heart');playSound('purr');
  const line=deliveryLine(p);
  say(p,line||r.line,3.33);
  if(r.first)toast(p.name+' knows you now!','paw',2.19);
  else if(!line&&p.id===0&&S.bond<4)toast(hint(S),'heart',3.27);
  save();return
 }
 if(a.action==='meal'&&cat.carrying){toast('Put your treasure down before breakfast.','paw');return}
 const sleep=a.action==='sill';
 if(sleep?S.bond<2:!bowlFull(S))return;
 stopCharge();grounded=0;airSpeed=0;cat.vy=cat.speed=0;
 arrival={sleep,t:0,x:cat.x,z:cat.z,y:cat.y,tx:sleep?sill.x:4.03,tz:sleep?sill.z:2.06};
 if(sleep){atWindow();if(cat.y<sill.y-.12)playSound('jump')}
}
function approachCafe(dt){
 const a=arrival,f=clamp((a.t+=dt)/.56,0,1),u=f*f*(3-2*f);
 cat.x=lerp(a.x,a.tx,u);cat.z=lerp(a.z,a.tz,u);
 cat.y=lerp(a.y,a.sleep?sill.y:0,u)+(a.sleep?sin(PI*f)*clamp(sill.y-a.y,0,.67):0);
 cat.yaw=turn(cat.yaw,a.sleep?PI*.5:-PI*.5,1-Math.exp(-dt*12));
 cat.speed=sin(PI*f)*3;
 if(f<1)return;
 arrival=null;grounded=.114;cat.speed=0;cat.happy=1.44;S.energy=5;
 if(a.sleep){
  windowNap(S);cat.bed=null;nap=4.77;together();
  burst(cat.x,cat.y+1.42,cat.z,'zzz');playSound('purr');say(cat,'Zzz…',3.2);
  toast(S.bond===4?'Home, sweet home.':invitation(S)?'Sofia has a question for you.':'Visit Sofia another day. Tap the clock to skip ahead.','heart',4.68)
 }else if(meal(S)){
  eat=2.44;playSound('purr');say(cat,'Nom nom…',2);
  toast(S.bond===2?'Try the striped cushion by the window.':'A fresh breakfast from Sofia!','fish',3.6)
 }
 save()
}
S.accept=()=>{
 if(!adopt(S)){menu('');return}
 menu('');save();playSound('win');S.people[0].pet=2.54;cat.happy=2.54;
 burst(cat.x,cat.y+1.33,cat.z,'heart');
 toast('Sofia adopted '+S.look.name+'! Caffè Sole is home.','heart',5);
 say(S.people[0],'Welcome home, Miso!',3.56)
};
S.visitCafe=()=>{
 if(S.bond!==4)return;
 recall(sill);atWindow();cat.yaw=PI/2;
 if(S.companion)Object.assign(S.companion,{x:3.93,y:0,z:4.77});
 if(S.companion)startTrail(S.companion,cat);
 toast('Home at Caffè Sole','heart')
};
S.nextTime=h=>{
 if(S.sailing)launch.leave(true);
 walks.reset();court.game.stop();court.kitten.reset();
 beach.cancel();orange.reset();
 if(S.port.ride){
  const {x,y,z,yaw}=leaveCart(S);
  Object.assign(cat,{x,y,z,yaw});grounded=.12;
  if(S.companion)startTrail(S.companion,cat)
 }
 const d=S.day;skipTo(S,h);syncPiazza();tower.reset();save();
 for(const c of pals)if(c!==S.companion){
  if(c.leavingCafe)backOutside(c);
  if(c.route||c.parked||dist(plan(c.id,h))>1.62)placeForHour(c,h);
  else resumeDay(c)
 }
 if(nap>0||eat>0){nap=eat=0;cat.sleeping=false;cat.bed=null}
 message=speech=0;menu('');
 toast((d===S.day?'':'Day '+S.day+' · ')+period(S.hour),'',2.46);
 playSound('chime')
};
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const popOut={action:'pop',label:'Hop out of the box'};
function cartonLeap(target,enter){
 stopCharge();S.dash=0;cat.trick='';cat.petted=null;
 const point={x:cat.x,y:cat.y,z:cat.z};
 startRoute(cat,{kind:'leap',point,target,carton:enter?'in':'out'});
 cat.route.arc=1.42;grounded=airSpeed=0;
 playSound('rustle')
}
function pop(){
 if(!cat.hiding||cat.route)return;
 cat.hiding=false;
 if(cat.returnSpot.orbit&&Math.abs(S.yaw-1.036)<.02){
  S.yaw=cat.returnSpot.orbit.yaw;S.pitch=cat.returnSpot.orbit.pitch
 }
 cartonLeap(cat.returnSpot,false)
}
function hopOff(arrived=false){
 if(!S.port.ride)return;
 const back=S.port.ride.back,point={x:cat.x,y:cat.y,z:cat.z};
 const target=leaveCart(S);
 stopCharge();S.portrait=false;S.zoom=5.24;
 startRoute(cat,{kind:'leap',point,target,alight:true});
 cat.route.arc=1.08;grounded=airSpeed=0;near=null;actionDelay=.58;
 playSound('jump');
 if(arrived){
  toast(back?'Back at the landing!':'Sardines for Ines! Try Caffè Sole at lunchtime.','fish',3.46);
  together()
 }
}
function beginJump(){
 if(S.sailing||cat.pull)return;
 if(!S.paused&&S.port.ride){hopOff();return}
 if(cat.hiding){pop();return}
 if(cat.route||arrival||S.paused||holding)return;
 if(underHull(cat.x,cat.z,cat.y)){say(cat,'Mind my ears!',1.3);return}
 beach.cancel();
 cat.trick='';S.dash=0;nap=eat=0;holding=true;charge=0
}
function finishJump(){
 if(!holding)return;
 holding=false;power=clamp((charge-.13)/.52,0,1);charge=0;cat.crouch=0;jumpBuffer=.158
}
function switchStage(id){
 if((S.room?.id||'')===(id||''))return;
 for(const a of pals)if(a.leavingCafe)backOutside(a);
 nose.clear();
 S.room=openRoom(id);S.indoors=!!S.room;
 stage=S.room?.scene||scene;
 S.room?.cutlery?.reset();
 stage.add(aim);setCatStage(stage,S.companion);
 renderer.shadowMap.needsUpdate=true;
 for(const a of flecks)a.obj.removeFromParent();
 flecks.length=0;
 near=null;speech=message=0
}
function throughDoor(destination){
 court.game.stop();
 const p=locationFor(destination),indoors=!!p.id;
 walks.reset();switchStage(p.id);
 cat.hiding=false;cat.returnSpot=null;cat.autoTrick='';cat.idle=0;
 stopCharge();nap=eat=edgeDelay=airSpeed=0;grounded=.12;
 S.keys.clear();S.stepX=S.stepY=0;$('#stick').style.transform='';
 arrive(cat,S.companion,indoors,p);
 // Look along the terrace on the way out, clear of Sofia's lunch tables.
 S.yaw=destination===false?-.225:p.yaw;S.pitch=indoors?.154:.247;S.zoom=indoors?5.39:5.24;
 if(destination==='awning')awningView(1);
 cameraY=cat.y;camDist=indoors?4.6:4.5;
 playSound('chime');
 $('#toast').hidden=true;
 court.enter(destination);save()
}
function interact(){
 if(!near||S.paused||actionDelay>0||cat.route||cat.pull||nap>0)return;
 const a=near;actionDelay=.47;cat.trick='';S.dash=0;S.prowl=false;S.portrait=false;
 if(a.action==='district'){stopCharge();court.use(a);near=null;return}
 if(a.action==='canopy'){
  stopCharge();startRoute(cat,{kind:'leap',point:foot,target:canvasEdge});cat.route.duration=.856;cat.route.arc=1.21;
  grounded=airSpeed=0;playSound('jump');return
 }
 if(a.action==='door'){
  if(a.target==='attic'||a.target==='awning'){
   stopCharge();const p={x:cat.x,y:cat.y,z:cat.z};
   const target=a.target==='attic'?{x:-44.062,y:3.918,z:canvasEdge.z}:{x:145.812,y:.777,z:-1.246};
   startRoute(cat,{kind:'leap',point:p,target,slip:a.target});
   cat.route.arc=.314;cat.route.duration=.691;grounded=airSpeed=0;playSound('rustle')
  }else throughDoor(a.target);
  return
 }
 if(a.action==='sail'){stopCharge();airSpeed=0;cat.petted=null;near=null;launch.board();return}
 if(a.action==='pocket'){pocket.take(a);near=null;return}
 if(tower.use(a)){stopCharge();near=null;return}
 if(a.action==='alight'){hopOff();return}
 if(a.action==='ride'){
  if(aboard(S)){
   stopCharge();cat.idle=0;cat.petted=null;S.pitch=.335;S.zoom=5.66;
   together();playSound('jump');playSound('landing');
   toast(S.port.ride.back?'Next stop · Pescatori':'Sardine Express · Market Lane','fish');
   near=null
  }
  return
 }
 if(a.action==='beach'){beach.start(a);near=null;return}
 if(a.action==='orange'){
  cat.petted=null;cat.yaw=face(cat,a);cat.pat=.55;cat.trick='bat';cat.trickTime=0;
  orange.bat();together();return
 }
 if(a.action==='coil'||a.action==='lookout'||a.action==='shoal'){
  const roof=a.action==='lookout';
  const point={x:cat.x,y:cat.y,z:cat.z},target=roof?{x:a.x-.54,y:a.y,z:a.z+.12}:{x:a.x,y:0,z:a.z};
  stopCharge();cat.petted=null;
  startRoute(cat,{kind:'leap',point,target,quay:a.action});
  cat.route.arc=roof?.377:.82;
  if(a.action==='shoal'){cat.route.arc=.447;cat.route.duration=.386}
  grounded=airSpeed=0;playSound('jump');return
 }
 if(a.action==='ring'){
  cat.yaw=face(cat,brass);cat.hop=.59;cat.pat=.57;S.port.bell=1;
  playSound('landing');gulls.alarm(brass);together();return
 }
 if(a.action==='float'){
  cat.petted=null;cat.yaw=face(cat,a);cat.pat=.55;cat.trick='bat';cat.trickTime=0;
  S.port.float=1;playSound('boop');share('play');return
 }
 if(a.action==='hide'){
  const back=boxExit(a,cat);
  if(!back)return;
  cat.returnSpot=back;
  if(S.indoors)S.yaw=face(arrivals[1],a);
  if(a===hamper){back.orbit={yaw:S.yaw,pitch:S.pitch};S.yaw=1.036}
  speech=0;
  S.keys.clear();S.stepX=S.stepY=0;$('#stick').style.transform='';
  cartonLeap(a,true);return
 }
 if(a.action==='pop'){pop();return}
 if(a.action==='sniff'||a.action==='fruit'){
  cat.petted=null;cat.yaw=face(cat,a);cat.speed=0;cat.trick='sniff';cat.trickTime=0;
  say(cat,a.note||'Smells like summer!',2.1);playSound('purr');return
 }
 if(a.action==='bat'){
  cat.yaw=face(cat,a);cat.pat=.55;cat.trick='bat';cat.trickTime=0;
  S.room.cutlery.bat(cat);together();
  const guest=nearbyCustomer(S);
  if(guest&&guest.talk<=0){
   guest.greet=1.1;guest.talk=2.7;
   say(guest,cat.y>1?'There goes my teaspoon!':'A little percussion, Miso?',2.7)
  }
  return
 }
 if(a.action==='enter'||a.action==='exit'){throughDoor(a.action==='enter');return}
 if(a.action==='cosy'){
  const point={x:cat.x,y:cat.y,z:cat.z};
  startRoute(cat,{kind:'leap',point,target:a,cosy:true});
  cat.route.arc=.56;grounded=airSpeed=0;playSound('jump');return
 }
 if(['person','meal','sill'].includes(a.action)){cafeAction(a);return}
 if(a.kind){
  if(a.kind==='rest'){
   cat.bed=a.target;S.home=cat.bed.id;nap=4.38;cat.speed=0;S.energy=5;
   if(!S.feathers.has(S.home)){S.feathers.add(S.home);progress()}
   say(cat,'Zzz…',4.28);burst(cat.x,cat.y+1.34,cat.z,'zzz');playSound('purr');
   toast(a.target.name+' is your favourite spot.','feather');share('rest');save();return
  }
  stopCharge();startRoute(cat,a);grounded=0;airSpeed=0;
  if(a.ridge){
   S.pitch=.348;
   cat.route.arc=a.ridge===5?1.12:.849;
   if(a.ridge===5)cat.route.duration=.953
  }
  if(a.kind==='up'||a.kind==='down'){
   S.yaw=Math.atan2(a.info.dx,a.info.dz);S.pitch=.162;camDist=5.5
  }
  playSound('jump');return
 }
 cat.yaw=face(cat,a);cat.pat=.55;
 if(a.name){
  if(a.id===6&&!S.friends.has(6)&&S.memories.trust<3){
   cat.pat=0;cat.trick='sit';cat.trickTime=0;cat.speed=0;a.talk=7;
   say(a,'Sit with me a moment…',1.8);return
  }
  a.yaw=face(a,cat);a.hop=.58;a.happy=1.8;a.talk=3;
  burst(a.x,a.y+1.38,a.z,'heart');playSound('purr');
  invite(a);
  return
 }
 switch(a.action){
  case 'scratch':cat.post=a;S.action('scratch');return;
  case 'play':kick(a,9.2);break;
  case 'water':burst(cat.x,cat.y+.791,cat.z,'water');playSound('water');S.energy=5;say(cat,'Splish splash!');break;
  case 'nap':nap=3.9;burst(cat.x,cat.y+1.15,cat.z,'zzz');S.energy=5;playSound('purr');say(cat,'Zzz…',3.84);break;
  case 'fish':burst(a.x,.13,a.z,'water');playSound('water');say(cat,'So many sardines!');break;
  case 'mill':say(cat,'Whoooosh…');playSound('wind');break
  case 'butterfly':a.fly=1.33;cat.hop=.58;burst(a.x,a.y,a.z);playSound('jump');say(cat,'Almost!');break
 }
 if(a.action!=='play')share(a.action)
}
function deliveryLine(p){
 const rider=activeDelivery(S)&&S.port.rode===S.day;
 return p.id===0&&S.court.loaf&&S.hour>=7.25&&S.hour<11.75?'Pia sent these paw rolls. I know who helped!':
  p.id===0&&rider&&S.hour>=11.75&&S.hour<15.25?'I hear you brought my sardines, Miso!':
  p.id===2&&rider?'A little lemon for your delivery, Miso?':
  p.id===3&&S.met[3]&&S.court.sewn?'How does the quilt look in the attic?':
  p.id===1&&p.wharf&&S.met[1]?'Two bells and we’re off to the market!':''
}
function meow(){
 if(meowDelay>0||S.paused||arrival)return;
 beach.cancel();if(inCove(cat.x,cat.z))beach.alarm();
 if(inPort(cat.x,cat.z)){gulls.alarm(cat);if(dist(brass)<5)S.port.scatter=1}
 if(inCove(cat.x,cat.z))for(const p of S.visitors)if(p.active&&dist(p)<4.41)p.greet=1.61;
 if(!S.indoors)for(const p of S.walkers)if(p.active&&dist(p)<5.68)p.greet=1.75;
 meowDelay=.76;nap=0;cat.call=.576;cat.trick='';cat.happy=1.15;say(cat,cat.carrying?'Mrrrph!':'Mrrrow!',1.21);playSound(cat.carrying?'muffled':'meow');
 if(court.game.call())return;
 court.kitten.greet();
 if(inCave(cat)){
  echo=1.478;
  if(stamp(S,'cave'))toast('A voice in the rocks · Meow again!','paw',2.18)
 }
 const guest=nearbyCustomer(S);
 const local=S.people.filter(p=>p.active&&dist(p)<6.6&&Math.abs(cat.y-p.y)<5.65).sort((a,b)=>dist(a)-dist(b))[0];
 if(!S.indoors&&birdHours(S.hour)&&scatter(flock.birds,cat,6.25))wingSound();
 if(guest&&(!local||dist(guest)<dist(local))){
  guest.talk=2.85;guest.greet=1.52;say(guest,guest.line,2.85);
 }else if(local){
  local.greet=1.4;local.talk=2.37;
  say(local,deliveryLine(local)||(S.met[local.id]?'Ciao, Miso!':local.first),2.36);
 }
 for(let a of pals)if(dist(a)<10&&Math.abs(a.y-cat.y)<4){
  if(a===S.companion)together();
  a.greeting=false;
  a.yaw=face(a,cat);a.talk=.611;a.happy=1.19;a.hop=.58;a.reply=.825+Math.random()*.434
 }
}
function recall(p){
 tower.cancel();walks.reset();cat.onQuilt=false;cat.squeeze=cat.nestTurn=meeting=0;court.reset();nose.clear();echo=wetPaws=0;
 launch.leave(false);
 beach.cancel();breeze.reset();
 S.port.ride=null;cat.inBasket=false;
 for(const c of pals)if(c.tour)resumeDay(c);
 switchStage(false);cat.hiding=false;cat.returnSpot=null;cat.restPoint=null;
 stopCharge();arrival=null;eat=0;S.portrait=S.prowl=false;S.dash=S.cool=0;cat.trick='';cat.idle=cat.stalk=0;cat.bed=null;cat.petted=null;
 Object.assign(cat,{x:p?.x??0,y:p?.y??0,z:p?.z??9,yaw:0,vy:0,speed:0,climb:0,route:null,hop:0});
 S.energy=5;S.pitch=p ? .43 : .247;S.yaw=0;S.zoom=5.24;camDist=5.54;
 if(S.companion){
  const c=S.companion;
  c.x=cat.x+1;c.z=cat.z+.21;c.y=cat.y;c.climb=c.vy=c.speed=0;startTrail(c,cat)
 }
 airSpeed=nap=0;grounded=.12;cameraY=cat.y;near=null;message=speech=0;menu('')
}
S.recall=()=>recall(perches[S.home]);
S.visitPier=()=>{
 recall({x:11.18,z:-21.18});cat.yaw=S.yaw=-.294;S.pitch=.163;
 if(S.companion){S.companion.x=12.035;S.companion.z=-20.24;startTrail(S.companion,cat)}
};
S.visitAttic=()=>{if(S.court.attic){recall(courtyard);throughDoor('stairs')}};
S.visitCourt=()=>{
 recall(courtyard);cat.yaw=S.yaw=.439;S.pitch=.133;
 if(S.companion){S.companion.x=-38.52;S.companion.z=19.54;startTrail(S.companion,cat)}
};
S.visitPort=()=>{
 recall(portGate);cat.yaw=S.yaw=PI*.578;S.pitch=.214;
 if(S.companion){S.companion.yaw=cat.yaw;S.companion.z+=.82;startTrail(S.companion,cat)}
};
S.visitBeach=()=>{
 recall(coveStart);cat.yaw=S.yaw=PI;S.pitch=.228;
 if(S.companion){S.companion.yaw=PI;S.companion.z-=1.63;startTrail(S.companion,cat)}
};
function restoreCat(slot,data){
 // Unseat both passengers while the outgoing companion is still known.
 if(S.sailing)launch.leave(false);
 if(S.established)farewell(true);
 Object.assign(S,data);book.active=slot;delete book.legacy;S.established=true;
 S.port=newPort();
 styleCat();save();progress();
 pals.forEach(c=>{
  placeForHour(c,S.hour);
  Object.assign(c,{trail:null,climb:0,happy:0,hop:0,pat:0,call:0,ballWait:0,idle:0})
 });
 S.people.forEach((p,i)=>Object.assign(p,createPeople()[i]));
 syncPiazza();
 for(const b of balls)Object.assign(b,b.spawn);
 cat.trick='';cat.trickTime=0;cat.happy=cat.pat=cat.call=cat.eating=0;
 meowDelay=actionDelay=edgeDelay=0;roofHint=false;
 for(const sparkle of flecks)sparkle.obj.removeFromParent();
 flecks.length=0;
 S.prowl=false;S.dash=S.cool=0;
 S.time=0;S.tired=false;walks.reset(true);pocket.reset();tower.reset();skipper.reset();beach.reset();orange.reset();S.guided=false;
 recall(null);resize()
}
S.replaceSave=item=>{
 restoreCat(book.active,restore(item));toast('Welcome to Porto Miao, '+S.look.name+'!','paw')
};
S.loadCat=i=>{
 if(!book.slots[i])return;
 save();restoreCat(i,restore(book.slots[i]));toast('Welcome back, '+S.look.name+'!','paw')
};
S.creator=(i=book.active)=>{
 beachSound();save();
 const previous=S.paused;
 stopCharge();S.keys.clear();S.stepX=S.stepY=0;
 creator(S,i,()=>menu(previous), (j,look,data)=>{
  data.look=look;data.scarf=look.trim>5?0:look.trim;
  if(j!==book.active||!S.established)restoreCat(j,data);
  else{S.look=look;S.scarf=data.scarf;styleCat();save();menu('')}
  playSound('chime');toast('Ciao, '+S.look.name+'!','paw')
 })
};
$('#status').onclick=()=>S.creator();
function menu(which){
 if(which)beachSound();
 stopCharge();S.paused=which;S.keys.clear();S.stepX=S.stepY=0;$('#stick').style.transform='';
 showMenu(S,menu,save,()=>recall(null),()=>{
  const fresh=restore({sound:S.sound,quality:S.quality,look:{...S.look,trim:S.look.trim>5?S.look.trim:0}});
  restoreCat(book.active,fresh);toast('A new summer begins!','paw')
 });
}
S.motion=()=>{
 const saved=toggleMotion(S);
 const action=S.stopMotion?'Stop motion · 12 poses per second':'Smooth animation';
 if(!S.paused)toast(action+(saved?'':' · This tab only'),'paw',2);
 return saved
};
S.workshop=installWorkshop(S,menu,toast);
bindControls(S,menu,interact,meow,beginJump,finishJump,stopCharge);
const duration={...gestures,window:15,sniff:2.1,bat:.65,sit:Infinity,wave:2.72,roll:3.16,wash:3.78,knead:4.5,scratch:3.42,blink:1.33,stretch:2.88};
function rearView(){
 S.portrait=false;S.yaw=cat.yaw;S.pitch=.247;S.zoom=5.24
}
S.action=key=>{
 if(S.paused==='actions')menu('');
 if(S.paused||cat.route||cat.pull||arrival||holding)return;
 if(key==='rear'||key==='behind'){rearView();return}
 if(key==='face'){
  if(S.portrait)rearView();
  else{
   S.portrait=true;
   const seated=cat.trick==='sit'&&!S.indoors;
   const frame=portraitFrame(camera.aspect,seated,cat.bodySize);
   S.portraitSeat=seated;S.framing=frame;
   S.yaw=cat.yaw+PI+frame.turn;S.zoom=frame.zoom;S.pitch=frame.pitch
  }
  return
 }
 if(S.sailing){toast('Save that for the shore.','paw',1.54);return}
 if(S.port.ride){toast('Hop off to try that.','paw',1.54);return}
 beach.cancel();
 if(key==='seek'&&court.game.active){court.game.stop('Time for a stroll.');return}
 if(cat.hiding){
  if(key==='peek'){cat.trick=key;cat.trickTime=0;playSound('rustle');return}
  pop();return
 }
 if(grounded<=0){toast('Land on your paws first.','paw',1.34);return}
 if(['carry','drop','batToy'].includes(key)){
  if(S.port.ride||S.sailing)return;
  nap=eat=0;cat.petted=null;S.dash=0;pocket.handle(key);near=null;return
 }
 if(key==='wash'&&cat.carrying){toast('Put down your treasure to wash.','paw');return}
 if(key==='dash'&&(S.cool>0||S.energy<.88)){
  toast(S.cool>0?'Catching my breath…':'Rest for a moment.','heart',1.13);return
 }
 cat.trick='';cat.bed=cat.petted=null;cat.idle=nap=eat=speech=S.dash=0;
 cat.pat=cat.hop=cat.happy=0;
 S.prowl=key==='prowl'&&!S.prowl;
 if(key==='prowl'||key==='stand')return;
 if(key==='dash'){
  S.dash=1.16;S.cool=3.9;S.energy-=.81;playSound('jump');return
 }
 cat.speed=0;
 if(key==='seek'){court.game.toggle();return}
 if(key==='sniff'){if(near?.key==='prints')court.use(near);nose.sniff();return}
 if(court.action(key))return;
 if(key==='bump'){
  const c=S.companion;
  if(!c||c.climb||dist(c)>3.4||Math.abs(cat.y-c.y)>.42||cat.carrying){
   toast(cat.carrying?'Put down your treasure first.':'Get close to your walking friend.','paw');return
  }
  together();playSound('purr');cat.trick=key;cat.trickTime=0;return
 }
 if(key==='pounce'&&underHull(cat.x,cat.z,cat.y)){say(cat,'Mind my ears!');return}
 if(key==='rub'){
  const options=S.indoors?S.room.spots:[...S.people.filter(p=>p.active),...spots.filter(p=>p.action==='nap'||p.action==='scratch'),entrance,S.keeper];
  const post=options.filter(a=>a.active!==false&&Math.abs(cat.y-(a.y||0))<1.4&&dist(a)<2.26).sort((a,b)=>dist(a)-dist(b))[0];
  if(post){
   cat.yaw=face(cat,post)-.776;
   if(post.name){post.talk=3.4;post.greet=2.7;say(post,'Piano, Miso! That tickles!',2.52)}
  }else if(!S.portrait)cat.yaw=S.yaw+PI-.61;
  playSound('purr');cat.trick=key;cat.trickTime=0;return
 }
 if(key==='chatter'){
  const bird=!S.indoors&&flock.birds.filter(b=>dist(b)<9).sort((a,b)=>dist(a)-dist(b))[0];
  if(bird&&!S.portrait)cat.yaw=face(cat,bird);
  say(cat,'Ek-ek-ek!',1.55);playSound('chatter')
 }
 if(key==='dab'||key==='shake'){
  const water=inCave(cat)||inCove(cat.x,cat.z)&&shoreDistance(cat.x,cat.z)<2.36||Math.hypot(cat.x,cat.z)<3.078;
  if(water){playSound('wade');burst(cat.x-sin(cat.yaw),cat.y+.23,cat.z-cos(cat.yaw),'water')}
  else playSound('rustle')
 }
 if(key==='belly'||key==='loaf'){together();playSound('purr')}
 if(key==='nap'){
  together();
  nap=25;burst(cat.x,cat.y+1.15,cat.z,'zzz');playSound('purr');return
 }
 if(!duration[key])return;
 cat.trick=key;cat.trickTime=0;
 const friend=pals.filter(c=>dist(c)<4.55&&Math.abs(c.y-cat.y)<1.52).sort((a,b)=>dist(a)-dist(b))[0];
 if(key==='blink'&&friend){
  if(friend===S.companion)together();
  cat.yaw=face(cat,friend);friend.yaw=face(friend,cat);
  friend.talk=2.43;friend.happy=1.6;
  burst(friend.x,friend.y+1.34,friend.z,'heart')
 }else if(key!=='scratch'&&!S.portrait&&!['pounce','dab','chatter'].includes(key))cat.yaw=S.yaw+PI-(key==='sit'?.09:.45);
 if(['knead','wash','blink','scratch'].includes(key))playSound('purr');
 if(key==='wave'){cat.call=.55;playSound('meow');if(friend===S.companion)together()}
};
function awningView(f){
 // Look along the canopy instead of straight into the wall behind the cat.
 S.yaw=turn(S.yaw,1.086,f);
 S.pitch=lerp(S.pitch,.291,f);
 S.zoom=lerp(S.zoom,camera.aspect<1?6.32:4.95,f)
}
function routeStep(dt){
 if(cat.route.target===canvasEdge)awningView(Math.min(1,dt*5.83));
 const {kind,cosy,target,carton,quay,lighthouse,ridge,houseAction,slip}=cat.route;
 if(slip)cat.squeeze=clamp((cat.route.elapsed-.142)*3.24,0,1);
 if(updateRoute(cat,dt)){
  edgeDelay=.28;grounded=.12;playSound('land');
  if(slip){cat.squeeze=0;throughDoor(slip);return}
  if(houseAction){court.landed(houseAction);return}
  if(ridge===4)share('up');
  if(lighthouse){
   cat.restPoint={x:target.x-2*pillowGap,z:target.z,y:target.y};
   nap=13;cat.yaw=napYaw;S.yaw=3.557;S.pitch=.522;S.energy=5;
   playSound('purr');burst(cat.x,cat.y+1.22,cat.z,'zzz');together();share('rest');stamp(S,'cushion');return
  }
  if(carton){
   cat.hiding=carton==='in';
   if(cat.hiding){
    cat.yaw=S.yaw+PI;cat.idle=0;S.pitch=inPort(cat.x,cat.z)?.089:.18;
    playSound('rustle')
   }else cat.returnSpot=null;
   return
  }
  if(quay==='shoal'){
   cat.yaw=face(cat,feeding);cat.trick='sit';cat.trickTime=0;
   S.pitch=.827;S.yaw=cat.yaw-(camera.aspect<1?.38:.69);
   S.port.scatter=1;burst(feeding.x,-.53,feeding.z,'water');playSound('water');
   speech=0;share('fish');return
  }
  if(quay){
   const roof=quay==='lookout';
   cat.restPoint={x:target.x+(roof?1.12:-1.43),z:target.z+(roof?0:.03),y:target.y};
   nap=9;cat.yaw=roof?PI*.411:-.41;S.energy=5;
   S.pitch=roof?.209:.41;S.yaw=roof?.481:.635;message=0;
   playSound('purr');burst(cat.x,cat.y+1.27,cat.z,'zzz');together();
   share(roof?'rest':'nap');return
  }
  if(cosy){
   together();
   cat.restPoint=target===basket?besideBasket:besideSeat;
   nap=9;S.energy=5;cat.yaw=target===basket?PI*.83:PI*.17;playSound('purr');
   burst(cat.x,cat.y+1.27,cat.z,'zzz');
   S.pitch=.4;S.yaw=target===basket?.52:-1.25;
   return
  }
  if(kind==='up'){
   S.pitch=.438;share('up');
   if(!launch.island()&&!roofHint&&S.companion?.id!==4){
    toast(matchMedia('(pointer:coarse)').matches?'Tap Leap across at the teal arrows.':'Stand on teal arrows and press E to leap.','feather',3.66);roofHint=true
   }
  }
  if(kind==='down')S.pitch=.247
 }
}
function player(dt){
 if(S.port.ride||S.sailing){
  S.yaw+=dt*2.11*((held('ArrowLeft')?1:0)-(held('ArrowRight')?1:0));
  S.pitch=clamp(S.pitch+dt*((held('ArrowDown')?1:0)-(held('ArrowUp')?1:0)),.021,1.07);
  return
 }
 if(cat.pull)return;
 if(arrival){approachCafe(dt);return}
 if(cat.route){routeStep(dt);return}
 edgeDelay=Math.max(0,edgeDelay-dt);
 S.cool=Math.max(0,S.cool-dt);S.dash=Math.max(0,S.dash-dt);
 cat.stalk=lerp(cat.stalk||0,S.prowl?1:0,1-Math.exp(-dt*9));
 let dx=(held('KeyD')?1:0)-(held('KeyA')?1:0)+S.stepX,dz=(held('KeyS')?1:0)-(held('KeyW')?1:0)+S.stepY;
 if(S.dash>0&&!dx&&!dz){dx=-sin(cat.yaw-S.yaw);dz=-cos(cat.yaw-S.yaw)}
 const mag=Math.hypot(dx,dz);
 if(cat.hiding){
  S.yaw+=dt*2.11*((held('ArrowLeft')?1:0)-(held('ArrowRight')?1:0));
  if(cat.trick==='peek'&&(cat.trickTime+=dt)>=gestures.peek)cat.trick='';
  if(mag>.08)pop();
  return
 }
 if(beach.active){
  if(mag||holding||jumpBuffer>0)beach.cancel();
  else{
   S.yaw+=dt*2.11*((held('ArrowLeft')?1:0)-(held('ArrowRight')?1:0));
   S.pitch=clamp(S.pitch+dt*((held('ArrowDown')?1:0)-(held('ArrowUp')?1:0)),.021,1.07);
   if(beach.advance(dt)){grounded=.114;return}
  }
 }
 if(mag||holding||jumpBuffer>0)cat.trick='';
 if(cat.trick){
  cat.trickTime+=dt;
  if(cat.trick==='bow'&&cat.trickTime>=1.348&&cat.trickTime-dt<1.348)cat.hop=.518;
  if(cat.trick==='crab'||cat.trick==='rub')catStep(cat,dt);
  if(cat.trick==='bump'&&!S.companion)cat.trick='';
  if(cat.trickTime>=duration[cat.trick]){
   if(cat.trick==='pounce'){power=.573;jumpBuffer=.114}
   cat.trick='';cat.idle=0
  }
  if(cat.trick==='scratch'){
   const d=clamp(dist(cat.post)-(.255+cat.bodySize*.83),-2.85*dt,2.85*dt);
   move(cat,-sin(cat.yaw)*d,-cos(cat.yaw)*d,.324,1.19);
  }
 }
 S.yaw+=dt*2.11*((held('ArrowLeft')?1:0)-(held('ArrowRight')?1:0));
 S.pitch=clamp(S.pitch+dt*((held('ArrowDown')?1:0)-(held('ArrowUp')?1:0)),.021,1.07);
 if(mag||jumpBuffer>0){if(nap>0||eat>0)speech=0;nap=eat=0}
 eat=Math.max(0,eat-dt);
 if(cat.petted){
  const p=cat.petted;
  if(!p.active||p.pet<.6||mag||holding||jumpBuffer>0||nap>0||eat>0||cat.y>.05)cat.petted=null;
  else{
   const towards=face(cat,p),offset=clamp(dist(p)-1.64,-dt*2.66,dt*2.66);
   move(cat,-sin(towards)*offset,-cos(towards)*offset,.324,1.19);
   cat.yaw=towards
  }
 }
 if(nap<=0){cat.bed=cat.restPoint=null;cat.nestTurn=0;cat.onQuilt=false}
 else if(cat.nestTurn>0){
  cat.nestTurn=Math.max(0,cat.nestTurn-dt);
  const u=1-cat.nestTurn/1.469;
  cat.yaw=2.773+2*PI*u*u*(3-2*u);
  cat.speed=1.988*sin(PI*u);
  return
 }
 if(cat.bed){
  const p=cat.bed,f=1-Math.exp(-dt*10);
  cat.x=lerp(cat.x,p.x+.48,f);cat.z=lerp(cat.z,p.z-.05,f);
  cat.y=p.y;cat.yaw=turn(cat.yaw,PI,f)
 }
 const run=!S.prowl&&!S.dash&&mag>.12&&(held('ShiftLeft')||held('ShiftRight')||Math.hypot(S.stepX,S.stepY)>.91)&&S.energy>.03&&!S.tired;
 if(S.energy<=.04)S.tired=true;if(S.energy>1.46)S.tired=false;
 S.energy=clamp(S.energy+dt*(run?-.53:mag?.543:1.18),0,5);
 if(holding&&grounded>0){charge=Math.min(.65,charge+dt);cat.crouch=clamp(charge/.52,0,1)}
 let a=mag>.01?S.yaw+Math.atan2(-dx,-dz):cat.yaw;
 if(underHull(cat.x,cat.z,cat.y))jumpBuffer=0;
 if(jumpBuffer>0&&grounded>0){
  cat.vy=7.93+power*1.72;grounded=0;jumpBuffer=0;playSound('jump');
  airYaw=a;airSpeed=power>.01?lerp(mag>.01?3.95:0,7.78,power):0;
  if(airSpeed>0)cat.yaw=airYaw;
 }
 jumpBuffer-=dt;grounded-=dt;
 let speed=(S.dash>0?10.68:S.prowl?1.48:run?7.28:3.96)*Math.min(1,mag)*(1-(cat.crouch||0)*.933);
 if(run&&looseSand(cat))speed*=.916;
 if(airSpeed>0){a=airYaw=turn(airYaw,a,mag>.01?dt*2.31:0);speed=Math.max(speed,airSpeed);}
 cat.speed=lerp(cat.speed,speed,1-Math.exp(-dt*15));
 const under=support(cat.x,cat.z,cat.y,.324),prevY=cat.y;
 if((mag>.01||airSpeed>0)&&edgeDelay<=0){
  cat.yaw=turn(cat.yaw,a,1-Math.exp(-dt*19));
  let bx=cat.x,bz=cat.z;
  let mx=-sin(a)*Math.max(cat.speed,airSpeed)*dt,mz=-cos(a)*Math.max(cat.speed,airSpeed)*dt;
  const cart=S.port.cart;
  if(!S.indoors&&cat.y<1.1&&!cart.moving&&dist(cart)<1.41){
   const u=cat.x-cart.x,w=cat.z-cart.z,d=u*u+w*w;
   if(d>.001&&u*mx+w*mz<0&&(u+mx)**2+(w+mz)**2<1.27**2){
    const f=(mx*u+mz*w)/d;mx-=u*f;mz-=w*f
   }
  }
  if(under?.kind==='beam'&&grounded>0){
   const alongX=under.axis==='x';
   if(alongX&&Math.abs(mx)>Math.abs(mz)*1.14)mz=(under.z-cat.z)*dt*6.8;
   if(!alongX&&Math.abs(mz)>Math.abs(mx)*1.14)mx=(under.x-cat.x)*dt*6.8;
  }
  // The rail guides a walk around the lantern. A deliberate jump can
  // clear it, and the trellis always provides a gentle way down.
  if(under?.kind==='gallery'&&cat.y>=gallery-.025&&grounded>0){
   const x=cat.x-lamp.x,z=cat.z-lamp.z,r=Math.hypot(x+mx,z+mz);
   if(r>2.943){mx=(x+mx)*2.943/r-x;mz=(z+mz)*2.943/r-z}
  }
  const hit=move(cat,mx,mz,.324,1.19);
  if((hit[0]||hit[1])&&cat.vy<=.48&&cat.vy> -8.8&&grounded<=0){
   const nx=cat.x-sin(a)*.67,nz=cat.z-cos(a)*.67,lip=support(nx,nz,cat.y+.675,.041);
   if(lip&&(lip.house||lip.kind==='deck'||lip.kind==='solid')){
    const top=heightAt(lip,nx,nz);
    if(top>cat.y+.044&&top-cat.y<.716&&floorAt(nx,nz,20,.19)<top+.07){
     startRoute(cat,{kind:'leap',point:{x:cat.x,y:cat.y,z:cat.z},target:{x:nx,y:top,z:nz}});
     cat.route.duration=.286;cat.route.arc=.21;airSpeed=0;return
    }
   }
  }
  for(let p of S.people){
   if(p.active&&Math.abs(cat.y-p.y)<2.05&&dist(p)<.77&&dist(p)<Math.hypot(bx-p.x,bz-p.z)){cat.x=bx;cat.z=bz}
  }
  for(const p of S.customers){
   if(p.active&&p.sit>.9&&cat.y<2.18&&dist(p)<.73&&dist(p)<Math.hypot(bx-p.x,bz-p.z)){cat.x=bx;cat.z=bz}
  }
  for(let c of pals){
   if(c===S.companion)continue;
   let d=dist(c);if(d<.86&&Math.abs(c.y-cat.y)<1&&d<Math.hypot(bx-c.x,bz-c.z)){cat.x=bx;cat.z=bz}
  }
 }
 const f=floorAt(cat.x,cat.z,cat.y,.324);
 if(grounded>0&&cat.vy===0&&prevY-f<=.26)cat.y=f;
 cat.vy-=dt*19.833;cat.y+=cat.vy*dt;
 if(cat.y<=f){
  if(cat.vy< -4.83){
   if(inCove(cat.x,cat.z)&&f<-.33){
    const wet=shoreDistance(cat.x,cat.z)<waterReach(cat.x,cat.z,S.time);
    tracks.puff(cat.x,f,cat.z,wet);playSound(wet?'splash':'sandfall')
   }else playSound('land');
   cat.landing=.29
  }
  cat.y=f;cat.vy=airSpeed=0;grounded=.114
 }
 nap=Math.max(0,nap-dt)
}
function ai(dt){
 for(const c of pals){
  c.talk-=dt;c.ballWait=(c.ballWait||0)-dt;c.speed=0;
  if(c.id===1&&pocket.passing(dt))continue;
  if(c.bunting&&(c!==S.companion||cat.trick!=='bump')){
   c.bunting=false;if(c===S.companion)startTrail(c,cat)
  }
  if(c.leavingCafe){
   walkPath(c,dt,2.34);c.doorTime+=dt;
   if(!c.path.length||c.doorTime>10)backOutside(c);
   continue
  }
  if(c.reply>0&&(c.reply-=dt)<=0&&(!S.indoors||c===S.companion)){
   playSound('reply');c.call=.52;c.happy=1.37;
   if(c.greeting)say(c,c.phrase,2.7);
   else say(c,'Mew!',1.085)
   c.greeting=false;
  }
  if(c===S.companion){
   if(S.sailing||court.game.friend===c||court.kitten.company(c,dt))continue;
   if(cat.trick==='bump'){
    nuzzle(c,cat,dt);
    if(cat.trickTime>1.073&&cat.trickTime-dt<=1.073)burst((cat.x+c.x)/2,cat.y+1.466,(cat.z+c.z)/2,'heart');
    continue
   }
   if(walks.company(c,dt))continue;
   const leader=S.port.ride?{x:cat.x,y:0,z:cat.z,yaw:cat.yaw,speed:Math.max(.4,S.port.cart.speed),vy:0,cart:true}:cat;
   if(!cat.returnSpot&&!cat.route?.alight)walkTrail(c,leader,dt,nap>0,cat.restPoint);
   const check=walkTime(c,cat,dt,nap>0||eat>0||holding||arrival||beach.active||S.port.ride);
   if(check==='ask'){
    showBuddy();c.call=.52;playSound('reply');say(c,'One more stroll?',2.8)
   }else if(check==='leave')farewell(false,true);
   continue
  }
  if(walks.welcome(c,dt))continue;
  if(c.id===6&&skipper.step(dt,nap))continue;
  if(c.id===5&&guideToCove(c,S,dt,sunnyCall))continue;
  if(portFriends(c,S,dt,sunnyCall))continue;
  const toy=!S.indoors&&!c.parked&&!c.departing&&c.ballWait<0&&c.talk<=0&&dist(c)>1.6&&
   balls.find(b=>dist(c,b)<4.82&&Math.hypot(b.vx,b.vz)>.69);
  if(toy){
   c.path=null;c.sleeping=false;c.routinePose='';
   c.yaw=turn(c.yaw,face(c,toy),Math.min(1,dt*13));
   if(dist(c,toy)<1.144&&toy.y<1.37){
    kick(toy,5.4,c);c.pat=.55;c.happy=1.27;c.ballWait=3.361
   }else{
    c.speed=3.73;move(c,-sin(c.yaw)*dt*c.speed,-cos(c.yaw)*dt*c.speed,.32,1.21);c.y=terrain(c.x,c.z)
   }
  }else updateRoutine(c,S,dt)
 }
}
function sunnyCall(friend,line,seconds){playSound('reply');say(friend,line,seconds)}
function wingSound(){
 if(flutterDelay<=0){playSound('wings');flutterDelay=1.4}
}
function physics(dt,t){
 actionDelay-=dt;
 if(echo>0){
  if(!inCave(cat))echo=0;
  else{
   const next=echo-dt;
   for(const [at,gain] of [[.891,.374],[.287,.173]])if(echo>at&&next<=at)playSound(cat.carrying?'muffled':'meow',gain);
   if(echo>.382&&next<=.382)say(cat,cat.carrying?'…rrrph…':'…row…',.733);
   echo=next
  }
 }
 advanceClock(S,dt);movePeople(S.people,S,dt);moveCustomers(S.customers,S,dt);
 const trip=runExpress(S,dt);promenade(S,dt);
 if(trip.done)hopOff(true);
 if(!S.indoors&&trip.bell&&dist(brass)<25){
  playSound('landing');gulls.alarm(brass);toast('Two bells · Nico’s catch is in!','fish')
 }
 player(dt);launch.move(dt);tower.step(dt);ai(dt);pocket.step(dt);court.tick(dt,t);visitBeach(S.visitors,S,dt);
 beach.step(dt,t);
 if(S.indoors){
  if(S.room.cutlery?.step(dt))playSound('tink');
  return
 }
 flutterDelay-=dt;
 gulls.step(S,dt,t);
 orange.step(dt);
 if(stepFlock(flock.birds,S,dt))wingSound();
 for(let b of balls){
  if(dist(b)<.841&&Math.abs(b.y-cat.y)<.97&&cat.speed>.5&&Math.hypot(b.vx,b.vz)<cat.speed+.501)kick(b,cat.speed+1.63);
  const [hx,hz]=move(b,b.vx*dt,b.vz*dt,.413,.82);
  if(hx)b.vx*=-.66;if(hz)b.vz*=-.66;
  let ground=floorAt(b.x,b.z,b.y,.413);b.vy-=14.64*dt;b.y+=b.vy*dt;
  if(b.y<=ground){b.y=ground;b.vy=b.vy<-.86?-b.vy*.53:0}
  b.vx*=1-dt*1.137;b.vz*=1-dt*1.137;
  b.obj.rotation.z-=dt*b.vx*2.3;b.obj.rotation.x+=dt*b.vz*2.3;
  b.obj.position.set(b.x,b.y+.414,b.z);b.b.position.set(b.x,ground+.024,b.z)
 }
 for(let a of fish)if(a.o.visible&&dist(a)<1.045&&Math.abs(cat.y-a.y)<1.35){
  S.fish.add(a.i);burst(a.x,a.y+.73,a.z);playSound('coin');toast('Golden fish   '+S.fish.size+' / 12','fish',1.9);reward()
 }
 for(let p of perches)if(!S.feathers.has(p.id)&&dist(p)<1.53&&Math.abs(cat.y-p.y)<1.45){
  S.feathers.add(p.id);progress();playSound(S.feathers.size===6?'win':'coin');burst(p.x,p.y+1,p.z);
  toast(S.feathers.size===6?'All six rooftop feathers found!':p.name+' · '+S.feathers.size+' / 6','feather',2.88)
 }
}
let cameraY=0,camDist=5.54,meeting=0;
function view(dt){
 const {yaw:orbit,pitch:angle}=beach.frame(dt,nap>0);
 const tug=tower.framing,yaw=turn(orbit,-.124,tug);
 const pitch=angle+Math.max(0,.579-angle)*nose.lift(dt);
 const tucked=cat.hiding&&inPort(cat.x,cat.z);
 const sx=sin(yaw),sz=cos(yaw);
 // Frame the adopted seat a little lower so the nameplate stays above
 // the controls. Ease back into the ordinary view when leaving it.
 const seat=S.indoors||S.portrait?0:clamp(1.44-dist(sill),0,1)*clamp(1-Math.abs(cat.y-sill.y)*2.2,0,1);
 cameraY=lerp(cameraY,cat.y-.836*seat,1-Math.exp(-dt*(cat.route?.kind==='leap'?7:cat.climb?18:cat.vy?6.4:13)));
 cameraY=clamp(cameraY,cat.y-.88,cat.y+1.1);
 const lower=cat.gesture?Math.max(cat.gesture.belly,cat.gesture.loaf):0;
 const snuggle=cat.gesture?.bump||0,pal=S.companion;
 const above=nap>0&&cat.y>=gallery&&cat.z< -76?Math.min(1,cat.rest||0):0;
 meeting=court.kitten.frame?lerp(meeting,.47,1-Math.exp(-dt*8.73)):
  S.indoors||S.kitten.absent||dist(S.kitten)>4?0:meeting*Math.exp(-dt*9.42);
 if(meeting<.001)meeting=0;
 let cx=(pal?lerp(cat.x,pal.x,.5*snuggle)-pillowGap*above:cat.x)-.406*tug,cz=pal?lerp(cat.z,pal.z,.5*snuggle):cat.z;
 if(meeting){cx=lerp(cx,S.kitten.x,meeting);cz=lerp(cz,S.kitten.z,meeting)}
 const atWindow=!S.indoors&&!S.portrait&&cat.x< -41&&cat.y>2.28?
  clamp(1.79-dist(canvasEdge)*1.8,0,1):0;
 const waiting=atWindow&&court.kitten.place==='ledge'?atWindow:0;
 if(waiting)cz+=waiting*.85;
 const nest=cat.onQuilt&&!S.portrait?cat.rest||0:0;
 const guest=nest&&!S.kitten.absent&&dist(S.kitten)<2.39;
 if(nest)cx+=nest*(pal?(guest?-.119:-.766):guest? .569:0);
 const curled=S.indoors&&S.room.id!=='cafe'&&!S.portrait?cat.rest||0:0;
 const base=(S.portrait?S.framing.lift-.384*lower:tucked?.97:1.27)+cameraY-.287*tug-.34*above-.579*curled-.701*meeting-.517*atWindow;
 const gable=!S.indoors&&cat.z< -67&&cat.z> -76&&cat.x>36.67&&cat.x<45.3&&cat.y<4;
 const grotto=!S.portrait&&inCave(cat)?clamp((-.1-66.43-cz)*1.47,0,1):0;
 const elevation=lerp(pitch+.08,Math.min(.103,pitch),grotto);
 const dy=sin(elevation),flat=cos(elevation);
 const extra=nest&&camera.aspect<1?nest*(guest&&pal?1.848:(guest||pal)? .755:0):0;
 const zoom=((S.indoors?Math.min(S.zoom+extra,5.45+extra):S.zoom)+snuggle*(camera.aspect<1?1.82:.56))/Math.cos(.327);
 const max=viewDistance(meeting||waiting?{x:cx,y:cat.y,z:cz}:cat,base,sx*flat,dy,sz*flat,zoom*(1-.29*grotto-(camera.aspect<1?.155:.267)*tug),!!S.port.ride,tucked);
 camDist=max<camDist?max:lerp(camDist,max,1-Math.exp(-dt*9));
 // A seated portrait starts higher and farther back. When a bathing
 // hut shortens the orbit, aim down early enough to keep both eyes in
 // the frame. Ease out as the full view opens up beyond the last hut.
 const sand=inCove(cx,cz),sitting=sand&&S.portrait&&S.portraitSeat;
 const ease=sitting?(camera.aspect<1?2.02:3.23):2.16;
 const closeSand=sand?clamp((Math.min(sitting?6.17:4.79,S.zoom-.3)-camDist)/ease,0,1):0;
 const closePort=(S.port.ride||tucked)?clamp((4.57-camDist)/2.41,0,1):0;
 // Rise above the cat on the café mat as the door cuts the orbit short.
 const stepView=camDist<3&&cat.y<1.6?clamp(3-dist(entrance),0,1)*clamp((3-camDist)/1.56,0,1)*clamp(1.6-cat.y,0,1):0;
 const nearWall=Math.max(closePort,closeSand,stepView,clamp(1-camDist/3,0,1));
 const h=base+dy*camDist+nearWall*(sitting?1.12:gable?3.11:1.967)+stepView*(camera.aspect<1?2.66:1.21);
 camera.position.set(cx+sx*camDist*flat,S.indoors?Math.min(h,ceiling-.57):h,cz+sz*camDist*flat);
 const compose=S.portrait&&cat.trick==='sit'?S.framing.offset*(1-nearWall):0;
 const insideRoom=S.indoors&&S.room.id!=='cafe';
 const framing=insideRoom?.922-.387*curled:closePort&&!tucked?1.34:.718;
 const tilt=insideRoom?Math.max(nearWall,clamp((4.53-camDist)/1.81,0,1)):Math.max(grotto,nearWall);
 camera.rotation.set(-lerp(pitch,Math.atan2(camera.position.y-cat.y-framing,camDist*flat),tucked?1:tilt),yaw+compose,0,'YXZ');
 camera.updateMatrixWorld()
}
const bubblePoint=v();
let viewW,viewH;
function hide(el,value=true){
 if(el.hidden!==value)el.hidden=value
}
function bubble(el,c,h){
 const pos=bubblePoint.set(c.x,c.y+h,c.z).project(camera);
 let hidden=pos.z>1||pos.z<0||Math.abs(pos.x)>.94||Math.abs(pos.y)>.9;
 if(!hidden){
  for(const b of blocks){
   if(b.top<3.4||b.top<=Math.min(camera.position.y,c.y+h)||b.kind==='beam')continue;
   if(inside(b,c.x,c.z,.01))continue;
   for(let j=1;j<14;j++)if(inside(b,lerp(c.x,camera.position.x,j/14),lerp(c.z,camera.position.z,j/14))){hidden=true;break}
   if(hidden)break
  }
 }
 hide(el,hidden);
 if(hidden)return;
 // Translate relative to the bubble's own size. Reading offsetWidth after
 // positioning each tag forces sequential layouts, even at a standstill.
 const x=Math.round((pos.x+1)*viewW),y=Math.round((1-pos.y)*viewH);
 el.style.transform='translate3d(clamp(6px + var(--safe-l,0px), '+x+'px - 50%, 100vw - 100% - 6px - var(--safe-r,0px)), '+
  'clamp(6px + var(--safe-t,0px), '+y+'px - 100%, 100vh - 100% - 6px - var(--safe-b,0px)), 0)'
}
let lastLabel='';
const aim=group(scene);
ring(aim,new T.MeshBasicMaterial({color:0xffed89}),0,.082,0,.413,.044);
ring(aim,new T.MeshBasicMaterial({color:0xfffcec}),0,.085,0,.317,.017);
function aimJump(){
 aim.visible=holding&&charge>.13&&grounded>0;
 hide($('#power'),!aim.visible);
 if(!aim.visible)return;
 const f=clamp((charge-.13)/.52,0,1);
 $('#power i').style.width=(f*100)+'%';
 const speed=lerp(cat.speed>.35?3.95:0,7.78,f),vy=7.93+1.72*f;
 let b={x:cat.x,y:cat.y,z:cat.z,vy},dt=1/54;
 for(let i=0;i<115;i++){
  move(b,-sin(cat.yaw)*speed*dt,-cos(cat.yaw)*speed*dt,.324,1.19);
  let y=floorAt(b.x,b.z,b.y,.324);b.vy-=dt*19.833;b.y+=dt*b.vy;
  if(b.y<=y){b.y=y;break}
 }
 aim.position.set(b.x,b.y+.07,b.z);
}
function hud(dt,t){
 aimJump();
 const status=cat.trick==='knead'?'Kneading':cat.trick==='window'?'Watching':cat.hiding?'Hiding':cat.carrying?'Carrying':cat.trick==='sniff'?'Sniffing':S.prowl?'Prowling':S.dash>0?'Zoomies':nap>0?'Napping':cat.trick==='sit'?'Sitting':'Actions';
 const tag=$('#actName');
 if(tag.textContent!==status)tag.textContent=status;
 $('#acts').classList.toggle('inUse',status!=='Actions');
 message-=dt;speech-=dt;meowDelay-=dt;
 if(message<=0)hide($('#toast'));
 if(speech>0&&dist(who)<11.2)bubble($('#speech'),who,who.guest?2.99-.29*who.sit:who.role?3.21:1.975);else hide($('#speech'));
 for(let c of pals){
  if(dist(c)>12.3||S.companion===c||c.leavingCafe||speech>0&&who===c||nap>0&&c.sleeping)hide(c.tag);
  else{
   c.tag.classList.toggle('asleep',!!c.sleeping);
   bubble(c.tag,c,(c.sleeping?1.38:1.847)+.053*sin(3*t))
  }
 }
 for(let p of S.people){
  if(!p.draw||dist(p)>8.3||cat.y>6.3||speech>0&&who===p)hide(p.tag);
  else bubble(p.tag,p,p.id===3?2.96:3.42)
 }
 const clock=timeText(S.hour);
 if($('#clockText').textContent!==clock){
  $('#clockText').textContent=clock;
  const phase=period(S.hour);
  $('#clock').dataset.sky=phase;
  $('#clock use').setAttribute('href',phase==='Night'?'#moon':phase==='Sunset'||phase==='Sunrise'?'#dusk':'#daylight');
  $('#clock').title='Day '+S.day+' · '+phase+' · Town life (T)';
 }
 if(Math.floor(S.hour*6)!==lastSaved){lastSaved=Math.floor(S.hour*6);save()}
 const n=Math.ceil(S.energy-.005);
 if(heartNum!==n){heartNum=n;$('#hearts').innerHTML=Array.from({length:5},(_,i)=>'<svg style="color:'+(i<n?'#f3625c':'#decfbd')+'"><use href="#heart"/></svg>').join('')}
 const {x,z}=cat;
 const high=cat.y>5.75;
 const title=S.room?.title||launch.title(viewW<237)||(inCourt(x,z)?(high?'Cortile Rooftops':viewW<237?'Il Cortile':z>25?'Giardino dei Fichi':'Cortile dei Gatti'):
  cat.y<2.23&&dist(sill)<1.54?'Caffè Sole':
  inPort(x,z)?(high?'Pescatori Rooftops':viewW<237?'Pescatori':portName):
  high?(perches.find(p=>dist(p)<3.58)?.name||'The Rooftops'):inCove(x,z)?'Cala dei Limoni':z< -12?'Porto Miao':z>26?'Windmill Park':z>14?(x< -10?'Sunset Terrace':'Via del Vento'):x>15?'Lemon Grove':x< -14?'Market Lane':'Piazza del Sole');
 if($('#place span').textContent!==title)$('#place span').textContent=title;
 near=null;let score=1;
 for(let a of S.indoors?S.room.spots:[...pals,...balls,...spots,...butterflies,piazzaBox,hamper,...scents]){
  if(a===S.companion||a.route||a.departing>3||a.fly>0||a.moving||a.action==='bat'&&Math.abs(cat.y-a.y)>.45)continue;
  let d=dist(a)/(a.r||2.644);
  if(a.name)d*=.863;
  if(d<score&&Math.abs(cat.y-(a.y||0))<1.51){near=a;score=d}
 }
 if(!S.indoors&&cat.y<1.45){
  if(cat.y<.25&&dist(entrance)<entrance.r&&cat.z<1.66){
   near=entrance;score=.32*dist(entrance)/entrance.r
  }
  const special=S.people.map(p=>offer(S,p)).filter(Boolean);
  if(bowlFull(S))special.push({...cafeBowl,action:'meal',r:1.91,label:'Eat Sofia’s snack'});
  if(S.bond>=2)special.push({...sill,action:'sill',r:1.96,label:'Nap on the windowsill'});
  for(const a of special){
   const d=dist(a)/a.r;
   if(d>=1)continue;
   const priority=a.person?.id===3&&!S.met[3]||a.action==='meal'&&S.bond===1||a.action==='sill'&&S.bond===2||a.person?.id===0&&invitation(S);
   const weight=priority ? .45 : .91;
   if(d*weight<score){near=a;score=d*weight}
  }
 }
 if(inCove(x,z)&&!S.indoors){
  const a=beach.prompt();
  if(a&&score>.31)near=a
 }
 if(inPort(x,z)&&!S.indoors&&cat.y<.388){
  for(const p of portSpots){
   const d=dist(p)/p.r;
   if(d<1&&d*.67<score){near=p;score=d*.67}
  }
 }
 const action=roofChoices(cat);
 if(action&&(!near||high||action.score<score+.092))near=action;
 if(action?.info?.lighthouse)near=action;
 if(high&&inPort(x,z)&&dist(lookout)<1.53&&Math.abs(cat.y-lookout.y)<.56&&(!action||action.score>dist(lookout)/1.53)){
  const sunset=S.hour>=18&&S.hour<21.2;
  near={...lookout,action:'lookout',label:sunset?'Nap at sunset':'Nap on the blanket'}
 }
 if(!S.indoors){
  const special=tower.prompt();
  if(special&&(!action||special.action!=='keeper'&&action.score>.53||special.action==='towerBell'||special.action==='highNap'))near=special;
  const pier=launch.prompt();
  const fishing=near?.action==='fish'&&x>11.83&&z< -23.52&&pier?.label.startsWith('Call');
  if(pier&&!fishing&&(!near?.name||dist(near)>1.483||!pier.label.startsWith('Call')))near=pier
 }
 if(!S.indoors&&cat.y<.54&&dist(foot)<1.66)near={action:'canopy',label:'Leap to the awning'};
 if(!S.indoors)for(const a of doorways.outside){
  const d=dist(a)/a.r;
  if(d<1&&Math.abs(cat.y-a.y)<.73&&(d<score||a.target==='tailor'||a.target==='skylight'))near=a
 }
 if(!near&&cat.speed<.3&&S.companion&&dist(S.companion)<2.73&&Math.abs(S.companion.y-cat.y)<1.2)near=S.companion;
 if(!S.indoors&&cat.y<.35&&canRide(S)&&dist(S.port.cart)<2.32&&
    (near?.action!=='ring'||dist(S.port.cart)<dist(brass)+.08))near={action:'ride',label:'Ride the Sardine Express'};
 if(!S.indoors&&cat.y<.35&&orange.prompt&&(near?.action!=='ride'||dist(orange.prompt)<1.16))near=orange.prompt;
 const item=pocket.prompt();
 const rescue=item?.choice==='give'&&item.target===pals[1]&&S.memories.mouth==='mouse'&&near?.action==='sail'&&near.label.startsWith('Call')&&dist(pals[1])<2.24;
 if(item&&(!near||item.choice==='return'||rescue||near===S.companion||near.action==='sniff'&&(item.choice==='store'||item.choice==='basket'&&(S.memories.found.length||dist(item.target)<.61)&&dist(item.target)<dist(near))||near.name&&item.choice==='give'||near.action==='keeper'&&item.choice==='give'||
   ['person','sill'].includes(near.action)&&item.choice==='give'||item.choice==='take'&&dist(item.target)<1.144&&!['exit','enter','sail','ride'].includes(near.action)))near=item;
 near=court.prompt(near);
 if(beach.active||cat.pull||cat.route||arrival||nap>0||eat>0||holding||grounded<=0||cat.trick==='scratch'||cat.trick==='bump'||
    cat.trick==='sit'&&S.port.scatter>0&&inPort(x,z))near=null;
 if(cat.hiding&&court.game.phase!=='find')near=S.room?.id==='tailor'?{action:'pop',label:'Slip out of the curtain'}:inPort(x,z)?{action:'pop',label:'Hop out of the basket'}:popOut;
 if(S.port.ride)near={action:'alight',label:'Hop off'};
 if(S.sailing)near=launch.prompt();
 const label=near?.id===6&&!S.friends.has(6)&&S.memories.trust<3?'Sit quietly with Faro':near?(near.name?(!S.friends.has(near.id)?'Greet ':near===S.companion?'Nuzzle ':'Walk with ')+near.name:near.label):'';
 if(label!==lastLabel){
  lastLabel=label;$('#ask').innerHTML=(matchMedia('(pointer:coarse)').matches?'':'<kbd>E</kbd> ')+label
 }
 hide($('#ask'),!label||nap>0);
 hide($('#buddy'),!S.companion||court.game.active);
 const tip=$('#trailTip'),gameTip=court.game.tip;
 hide(tip,gameTip?!!near:!!cat.trick||!!S.companion||speech>0||high||!!near||S.bond===4||t>24||dist({x:0,z:9})>2.14);
 if(!tip.hidden){
  tip.title=gameTip?'Follow the scent':'Town life';
  const el=$('#tipText'),text=gameTip||(S.bond?'Visit the café':S.people[0].active?'Meet Sofia at the café':'See who’s awake');
  if(el.textContent!==text)el.textContent=text
 }
 $('#ask').classList.toggle('route',!!near?.kind);
}
function animate(dt,t){
 if(!S.indoors){worldTick(t);tickRoofs(t,S.feathers);flutter(dt,t)}
 cat.sleeping=(nap>0&&!cat.nestTurn)||!!cat.curl;
 cat.eating=lerp(cat.eating||0,eat>0?1:0,1-Math.exp(-dt*9));
 cat.charm.scale.setScalar(S.bond===4?1.17:0);
 for(let a of [cat,...pals]){
  if(S.indoors&&a!==cat&&a!==S.companion&&!a.leavingCafe)continue;
  a.idle=(a.inBasket||a.speed>.07||a.trick||a.seaside||a.stalk>.1||a.eating>.1||a.happy>0||a.sleeping||a.route||a.climb||a.crouch||Math.abs(a.vy)>.1)?0:(a.idle||0)+dt;
  const idleTime=a.idle%(24+a.id*.47),f=idleTime-6.26;
  if(!a.sailing)a.autoTrick=a.hiding?'':idleTime>12&&idleTime<14.4?'stretch':idleTime>17?'sit':'';
  if(a===cat){
   const nearby=S.indoors?S.room.spots:[...butterflies,...balls,...scents,piazzaBox];
   if(!S.indoors&&birdHours(S.hour))nearby.push(...flock.birds);
   const focus=interest(cat,[...nearby,near?.person||near,S.companion]);
   a.petal=breeze.tick(a,dt,t,S.stopMotion,S.indoors);
   const w=breeze.wind;
   drift.visible=w.visible;
   if(w.visible){
    drift.position.copy(w.point);
    drift.scale.set(.118*w.size,.034*w.size,.089*w.size);
    const roll=1-w.fall;
    drift.rotation.set(.047+roll*(.58+.992*sin(w.age*9)),.58+w.fall*5.981,.07+roll*7.19)
   }
   if(a.trick!=='sniff')a.noseFocus=null;
   a.attention=court.watch&&a.trick==='window'?court.watch:a.noseFocus||a.petal?.point||(S.portrait||a.hiding||a.inBasket?camera.position:focus||camera.position);
   a.curious=!a.petal&&!!focus&&!S.portrait&&!a.hiding;
   if(a.curious&&focus.action==='sniff'&&dist(focus)<focus.r&&idleTime>3&&idleTime<4.68)a.autoTrick='sniff';
  }else{
   if(a.routinePose&&!a.sailing)a.autoTrick=a.routinePose;
   a.tailBuddy=a===S.companion&&a.sleeping&&!a.sailing&&cat.sleeping&&dist(a)<1.6?
    Math.sign((cat.x-a.x)*cos(a.yaw)-(cat.z-a.z)*sin(a.yaw)):0;
   a.attention=dist(a)<4.8?cat:null
  }
  if(!a.hiding&&!a.sailing&&!a.carrying&&!a.autoTrick&&f>0&&f<2.34)a.autoTrick='wash';
  if(a===cat&&!a.seaside&&inCove(a.x,a.z)){
   if(a.speed>1&&a.y<-.34&&shoreDistance(a.x,a.z)<waterReach(a.x,a.z,t))wetPaws=4.65;
   if(wetPaws>0){
    wetPaws-=dt;
    if(a.idle>.52&&!a.trick&&!a.sleeping&&shoreDistance(a.x,a.z)>1.27){
     wetPaws=0;a.trick='shake';a.trickTime=0;playSound('wade');burst(a.x,a.y+.43,a.z,'water')
    }
   }
  }
  if(!a.sailing&&!a.trick&&!a.routinePose&&!a.carrying&&idleTime>19.1&&S.hour>11&&S.hour<17)a.autoTrick='loaf';
  if(a.hiding&&!a.trick&&a!==court.game.friend&&sin(t*1.24)>.54)a.autoTrick='peek';
  a.animate(dt,t,S.stopMotion,a!==cat);
  // The lead cat is first. Use this frame’s camera to cull the others.
  if(a===cat)view(dt)
 }
 if(!S.indoors){updateSky(S.hour,t,launch.sync());launch.draw(t);visibility(cat,graphics()==='Eco')}
 if(!S.indoors){cartArt(S,t);trade(S);courtAnimation(S,t)}
 townSound(S,dt,playSound);
 animateResidents(S,t,stage);
 if(S.room){
  S.room.update(S.hour,camera,cat,t,S,dt);
  // Reuse the coast loop at the windows. A room has only one sound bed.
  const loft=S.room.id==='attic',window=loft?clamp((-cat.z-1.87)/3.45,0,1):0;
  beachSound((loft?.307:.124)+.294*window,.344+.174*sin(.759*t),.47+.41*window)
 }else{
  for(let a of fish)if(a.o.visible){
   a.o.position.y=a.y+.827+.113*sin(t*2.967+a.i);
   a.o.rotation.y=.497*sin(t*2+a.i);a.o.rotation.z=.184+.133*sin(2.45*t);
   a.glow.position.copy(a.o.position)
  }
  beach.draw(dt,t);
  const sand=inCove(cat.x,cat.z);
  beachSound(S.sailing?.84:launch.island()?.43:sand?clamp(1.18-shoreDistance(cat.x,cat.z)*.127,.19,1):harbourWaves(cat.x,cat.z),
   sand?waterReach(cat.x,cat.z,t)*.5:.33+.224*sin(.938*t));
  harbourArt(S,t,S.port);gulls.draw(S,t);breezeTick(S,t);
  summerWind.draw(dt,t,cat.z< -40.77);
  flock.draw(S,t);lidoHour(S.hour,cat);rockLife(dt,t,cat);seasideClock(S,t);drawLights();drawMotion()
 }
 court.draw(stage,dt,t);drawCats(stage,S);
 pocket.draw(stage,t);nose.draw(stage,camera,dt);
 for(let i=flecks.length-1;i>=0;i--){
  let a=flecks[i],o=a.obj;a.t+=dt;
  if(a.t>=a.life){o.removeFromParent();flecks.splice(i,1);continue}
  o.position.x+=a.vx*dt;o.position.y+=a.vy*dt;o.position.z+=a.vz*dt;
  if(a.kind==='water'||a.kind==='gold')a.vy-=dt*4.116;
  o.scale.setScalar((a.kind==='heart'||a.kind==='zzz'?.435:.255)*(1-a.t/a.life))
 }
 hud(dt,t)
}
let autoPixels=2270000,lightweight=false;
const graphics=()=>S.quality==='Auto'&&lightweight?'Eco':S.quality;
function resize(){
 viewW=innerWidth/2;viewH=innerHeight/2;
 clayDetail(graphics());
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?65:53;camera.updateProjectionMatrix();
 if(S.portrait){
  const f=portraitFrame(camera.aspect,S.portraitSeat,cat.bodySize);
  S.zoom=clamp(S.zoom+f.zoom-S.framing.zoom,3.17,8.75);
  S.pitch=clamp(S.pitch+f.pitch-S.framing.pitch,.021,1.07);
  S.yaw+=f.turn-S.framing.turn;
  S.framing=f
 }
 const budget=S.quality==='Auto'?autoPixels:S.quality==='High'?3800000:601000;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(budget/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);
 shadowResolution(graphics(),renderer.domElement.width*renderer.domElement.height)
}
S.usingEco=()=>graphics()==='Eco';
S.resize=resize;resize();addEventListener('resize',resize);
let last=performance.now(),simTime=last,frames=0,samples=[];
function advance(){
 const now=performance.now(),dt=clamp((now-simTime)*.001,0,.45);simTime=now;
 if(S.paused||document.hidden)return;
 const slices=Math.ceil(dt/.014);
 for(let j=0;j<slices;j++)physics(dt/slices,S.time)
}
// Settle any elapsed movement before changing the key state, even on short taps.
addEventListener('keydown',advance,true);addEventListener('keyup',advance,true);
document.addEventListener('visibilitychange',()=>{simTime=performance.now();if(document.hidden)beachSound()});
function frame(now){
 const delta=now-last,dt=clamp(delta*.001,0,.135);last=now;
 advance();
 if(S.paused==='creator')preview(dt,S.stopMotion);
 else if(!S.paused){
  // Resizing clears the drawing buffer. Apply the pixel budget before the
  // camera update and draw, including the first frame after rotating a phone.
  if(++frames>5&&document.visibilityState==='visible'&&delta>1&&delta<4000&&S.quality==='Auto'){
   samples.push(delta);
   if(lightweight&&samples.length>=recoveryFrames){
    if(canRestore(samples)){
     lightweight=false;frames=0;clayDetail(graphics())
    }
    samples=[];
   }else if(!lightweight&&samples.length>=16){
    samples.sort((a,b)=>a-b);
    const median=(samples[7]+samples[8])*.5;samples=[];
    const {width,height}=renderer.domElement;
    const step=autoBudget(median,width*height);
    // Exclude allocation and the first few frames at a new size.
    if(step){
     lightweight=step.eco;frames=0;
     if(step.pixels===autoPixels)clayDetail(graphics());
     else{autoPixels=step.pixels;resize()}
    }
   }
  }
  S.time+=dt;animate(dt,S.time);
  drawClay(renderer,stage,camera,graphics(),S,dt);
 }
 requestAnimationFrame(frame)
}
if(!S.established)S.creator();
frame(last);
$('#wait').hidden=true;
