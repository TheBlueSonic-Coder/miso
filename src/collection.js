import {T,move,floorAt,PI,sin,cos,clamp,lerp,group,shade,scene,v,orb} from './engine.js';
import {poseTime} from './animation.js';
import {startTrail} from './friends.js';
import {outdoorPaths,islandPaths,walkPath,indoorPaths} from './streets.js';
import {roomsNear,loftDisplay} from './addresses.js';
import {mouseHole,inCave} from './faro.js';
import {souvenirs,stamp} from './memories.js';
import {toyModel,displayModel,threadPieces,radius,wool} from './pocket-art.js';
import {acquire,arrange,belongs,finds,findState,putDown,kickOff,rollFind,dist,close,piazzaDisplay,windowDisplay,woolReturn} from './finds.js';

const clamp01=x=>clamp(x,0,1);
const positions={
 Home:[85.62,1.09,-1.46],Sofia:[5.37,1.047,4.35],Nico:[-22.84,0,-23.65],
 Ines:[-19.51,0,3.7],Aldo:[-4.71,4.11,1.91],Rosa:[17.179,0,30.103],
 Ada:[41.46,1.44,-69.384],Luna:[-3.202,0,1.37],Olive:[25.07,0,-2.63],Pip:[-21.46,0,-24.32],
 Fig:[-22.323,0,25.1],Sunny:[9.42,0,32.016],Faro:[39.929,1.44,-69.386]
};
export function collection(S,{save,sound,say,toast,burst,share,together,skipper,menu}){
 const layer=group(scene),cat=S.cat,olive=S.pals[1],luna=S.pals[0];
 const list=Object.keys(finds).map(id=>({id,model:toyModel(id),blob:shade(layer,0,0,.585)}));
 const byId=Object.fromEntries(list.map(a=>[a.id,a]));
 for(const a of list)layer.add(a.model);
 const display=displayModel(),contact=shade(layer,0,0,2.38,1.82);
 const thread=threadPieces([[13.39,-20.1],[12.71,-20.36],[12.24,-19.89],[11.69,-20.54],[11.81,-22.03],[11.1,-22.51],[11.51,-23.2],[12,-24.93]]);
 const end=threadPieces([[28.41,-56.49],[28.85,-57.81],[28.03,-59.07],[28.43,-59.59],[27.174,-60.36]]);
 layer.add(display,thread,end);
 // A low basket beneath the tailor's awning catches the runaway wool.
 const basketModel=displayModel();basketModel.position.set(woolReturn.x,.014,woolReturn.z);basketModel.scale.setScalar(.787);
 layer.add(basketModel);
 const laid=group(layer,woolReturn.x,.398,woolReturn.z);
 for(let j=0;j<3;j++)orb(laid,[0x217e8c,0xffb321,0xdd5178][j],.329*(j-1),.074,.137*sin(j),.181,.21,.174);
 const mouth=v(),up=new T.Vector3(0,1,0);
 let visitToy=null;
 let firstLook=false,grip=null,pass=null,basketIsHere=false,olivePlay=0,proposal=null;
 const home=()=>S.room?.id==='attic'?loftDisplay:S.bond===4?windowDisplay:piazzaDisplay;
 const inHome=()=>home()===loftDisplay||S.indoors===(S.bond===4)&&roomsNear(cat.x,home().x);
 const storage=()=>inHome()&&close(cat,home(),2.179,1.51);
 const available=a=>a!==visitToy&&a.room===S.indoors&&roomsNear(cat.x,a.x)&&!a.away&&!belongs(S.memories,a.id)&&a.id!==S.memories.mouth&&!S.memories.shelf.includes(a.id);
 const nearest=()=>{
  let best,d=1.885;
  for(const a of list){
   if(!available(a)||a.delay>0||Math.abs(cat.y-a.y)>1.26)continue;
   const gap=dist(cat,a);
   if(gap<d){d=gap;best=a}
  }
  return best
 };
 function reset(){
  for(const a of list)Object.assign(a,findState(a.id));
  if(visitToy){visitToy.courier.carrying=false;visitToy.courier=visitToy=null}
  grip=pass=proposal=null;olivePlay=0;firstLook=false;cat.gripping=0;
  cat.carrying=!!S.memories.mouth;
  if(S.memories.marks.includes('wool'))Object.assign(byId.wine,{x:-20.343,z:5.413,y:.514})
 }
 function discover(a){
  if(!acquire(S,a.id))return;
  const {id}=a;
  grip={id,t:0,from:{x:a.x,y:a.y+radius(id),z:a.z},picking:true};
  finishPass();
  cat.yaw=Math.atan2(cat.x-a.x,cat.z-a.z);cat.carrying=true;
  cat.trick='';cat.speed=0;cat.pat=.417;
  sound('rustle');
  if(id==='mouse'){
   S.memories.thread=true;toast('Blue mouse · It smells like Olive!','paw',3.11)
  }else if(id==='pearl')toast('A dawn shell · Give it away or take it home.','heart',3.41);
  else toast(souvenirs[id]+' · Carrying','paw',1.49);
  save()
 }
 function release(id,target){
  const a=byId[id];
  S.memories.mouth='';cat.carrying=false;
  putDown(a,cat,.796);
  grip={id,t:0,target:target||a,picking:false};
  sound('rustle');save();return a
 }
 function recipient(){
  if(S.indoors)return S.companion&&close(cat,S.companion,2.81)?S.companion:null;
  let best,d=2.824;
  for(const a of [...S.pals,...S.people,S.keeper]){
   if(a.role&&!a.active||a.route||a.leavingCafe||a.departing>3||Math.abs(cat.y-a.y)>1.286)continue;
   const gap=dist(cat,a);
   if(gap<d){d=gap;best=a}
  }
  return best
 }
 function gift(to){
  const m=S.memories,id=m.mouth;
  if(!id||!to)return;
  const pal=!to.role,a=release(id,to);
  cat.yaw=Math.atan2(cat.x-to.x,cat.z-to.z);cat.pat=.545;
  if(pal){
   to.yaw=Math.atan2(to.x-cat.x,to.z-cat.z);
   to.sleeping=false;to.happy=2.219;to.talk=2.584;to.pat=.549;
   if(to.id===6&&!S.friends.has(6))skipper.trust(3)
  }else{to.greet=1.69;to.talk=1.51}
  a.x=lerp(cat.x,to.x,.634);a.z=lerp(cat.z,to.z,.634);
  a.vy=.78;a.vx=a.vz=0;
  burst(to.x,to.y+(pal?1.27:2.924),to.z,'heart');sound('purr');together();
  if(id==='mouse'&&to===olive){
   olivePlay=4.9;stamp(S,'mouse');to.talk=5.2;
   if(S.hour>6&&S.hour<20.8)stamp(S,'olive');
   say(olive,'My mouse! I knew that was my thread!',3.29);
   toast('Olive’s little mouse · Home at last','heart',3.35)
  }else if(id==='pearl'){
   m.shell=to.name;stamp(S,'pearl');say(to,pal?'A shell for me? Prrrr…':'I’ll keep it somewhere special.',2.86);
   toast('The dawn shell now belongs to '+to.name+'.','heart',3.34)
  }else{
   if(to===luna&&wool(id)){pass={a,wait:.733,age:0};say(to,'Back to you!',1.78);share('play')}
   else{
    if(to===olive&&S.hour>6&&S.hour<20.8)stamp(S,'olive');
    say(to,pal?'Prrrp!':'For me? Grazie, Miso!',2.28)
   }
   if(to===S.companion&&to.id===6)share('bell')
  }
  save()
 }
 function prompt(strict=false){
  if(S.sailing||S.port.ride||cat.hiding||cat.route||grip||cat.petted)return;
  const m=S.memories,id=m.mouth;
  const offer=(label,choice,target)=>({label,choice,target,action:'pocket'});
  if(id==='wine'&&close(cat,woolReturn,2.149)&&m.wool&&!m.marks.includes('wool'))return offer('Return the runaway wool','return');
  const loose=id?null:nearest();
  if(loose&&(strict||!storage()||dist(cat,loose)<dist(cat,home())))return offer('Pick up '+souvenirs[loose.id].toLowerCase(),'take',loose);
  if(storage()){
   if(id==='pearl')return offer('Keep the dawn shell','home');
   if(id)return offer('Put '+souvenirs[id].toLowerCase()+' in basket','store');
   return offer('My treasure basket','basket',home())
  }
  if(id){
   const to=recipient();
   if(to)return offer('Give '+souvenirs[id].toLowerCase()+' to '+to.name,'give',to);
   return strict?offer('Drop '+souvenirs[id].toLowerCase(),'drop'):null
  }
  return null
 }
 function shelve(id){
  const old=S.memories.shelf;
  const previous=old.includes(id)?id:old.length===3?old[0]:null;
  if(!arrange(S.memories,id))return;
  if(previous)Object.assign(byId[previous],findState(previous));
  cat.carrying=!!S.memories.mouth;sound('tink');save()
 }
 function take(action,confirmed=false){
  if(!action||action.action!=='pocket'||grip)return false;
  const m=S.memories,id=m.mouth;
  if(id==='pearl'&&!confirmed&&['give','home'].includes(action.choice)){
   proposal=action;menu('giveShell');return true
  }
  if(action.choice==='basket')menu('treasures');
  else if(action.choice==='give')gift(action.target);
  else if(action.choice==='take')discover(action.target);
  else if(action.choice==='home'){
   release(id);m.shell='Home';stamp(S,'pearl');sound('chime');
   toast(S.bond===4?'The dawn shell is on your window seat.':'The dawn shell sits by your basket.','heart')
  }else if(action.choice==='store'){
   shelve(id);toast('Tucked away · '+souvenirs[id],'heart')
  }else if(action.choice==='return'){
   const a=release(id);
   Object.assign(a,{x:woolReturn.x,z:woolReturn.z,y:.646,play:0,vx:0,vy:0,vz:0});
   stamp(S,'wool');burst(a.x,.856,a.z);sound('chime');toast('Runaway wool · Back in the basket','heart')
  }else if(action.choice==='drop')release(id);
  return true
 }
 function handle(key){
  const m=S.memories;
  if(grip)return;
  if(key==='carry'){
   const choice=prompt(true);
   if(!take(choice))toast('Get close to a little treasure first.','paw',1.978)
  }else if(key==='drop'){
   if(m.mouth)release(m.mouth)
  }else if(key==='batToy'){
   const a=m.mouth?release(m.mouth):nearest();
   if(!a){toast('Find a toy or a loose treasure to bat.','paw',1.98);return}
   grip=null;
   cat.yaw=Math.atan2(cat.x-a.x,cat.z-a.z);cat.pat=.548;cat.trick='bat';cat.trickTime=0;
   kickOff(a,cat);sound('boop');share('play');
   if(a.id==='wine')m.wool=true;
   if(wool(a.id)&&close(luna,a,6.342))pass={a,wait:.38,age:0};
   if(a.id==='mouse'&&dist(cat,olive)<4.482)stamp(S,'olive');
   save()
  }
 }
 function tick(dt){
  const m=S.memories;
  if(grip){
   grip.t+=dt*(grip.picking?1.542:1.937);
   if(grip.t>=1)grip=null
  }
  cat.gripping=grip?sin(PI*grip.t):0;
  if(olivePlay>0){
   olivePlay=Math.max(0,olivePlay-dt);
   if(!olive.route&&!olive.speed){
    const gap=dist(cat,olive);
    if(olivePlay>4.01&&gap>0&&gap<2.217&&cat.speed<.12&&!S.sailing&&!cat.route){
     const w=Math.min(2.217-gap,dt*2.559)/gap;
     const dx=(cat.x-olive.x)*w,dz=(cat.z-olive.z)*w;
     if(Math.abs(floorAt(cat.x+dx,cat.z+dz,cat.y+.14,.324)-cat.y)<.154)move(cat,dx,dz,.324,1.19);
    }
    olive.routinePose=olivePlay>3.53?'rub':olivePlay>2.2?'knead':'';
    olive.sleeping=olivePlay<2.2;olive.happy=Math.min(1.612,olivePlay)
   }
  }
  for(const a of list)if((a.play||a.delay)&&a.id!==m.mouth)rollFind(a,dt);
  if(S.sailing||cat.route||cat.hiding||S.indoors)return;
  if(!m.thread&&!m.marks.includes('mouse')&&S.hour>=7.83&&S.hour<10&&dist(cat,olive)<4.139&&cat.z< -16.4){
   m.thread=true;save();olive.talk=3.44;say(olive,'My blue mouse went out to sea…',3.32)
  }
  if(!firstLook&&!m.marks.includes('mouse')&&dist(cat,mouseHole)<3.17&&inCave(cat)){
   firstLook=true;toast('A scrap of blue wool…','paw',2.61)
  }
  const yarn=byId.wine;
  if(m.marks.includes('wool')||!available(yarn)||cat.x> -15||cat.x< -28||cat.z<1||cat.z>11)return;
  if(!m.wool&&dist(cat,yarn)<3.813&&cat.y<.579){
   yarn.vx=-2.91;yarn.vz=4.28;yarn.vy=.796;yarn.play=5.28;
   m.wool=true;save();toast('Runaway wool · Catch it or bat it on!','paw',2.792);sound('rustle')
  }
 }
 function finishPass(){
  if(!pass)return;
  if(pass.inPlay){
   if(S.companion===luna)startTrail(luna,cat);
   else luna.path=null
  }
  pass=null
 }
 // Luna has to reach the wool before returning it. Only a paw can
 // change its direction. A ball in another room is out of play.
 function passing(dt){
  if(!pass)return;
  const {a}=pass;
  if(!available(a)||S.sailing||S.port.ride||dist(luna,a)>8.1||dist(cat,luna)>9||luna.route||
     luna.climb||cat.route||Math.abs(luna.y-a.y)>1.12||(pass.age+=dt)>4.8){finishPass();return false}
  if((pass.wait-=dt)>0)return false;
  pass.inPlay=true;
  luna.sleeping=false;luna.routinePose='';luna.speed=0;
  const reach=dist(luna,a);
  if(reach>1.136){
   const grid=S.indoors?indoorPaths(cat.x):a.z< -54?islandPaths():outdoorPaths();
   if(!pass.path?.length||!pass.then||dist(pass.then,a)>.486){
    pass.then={x:a.x,z:a.z};pass.path=grid.path(luna,pass.then)
   }
   luna.path=pass.path;walkPath(luna,dt,4.12);return true
  }
  if(a.y-luna.y>.657)return true;
  luna.yaw=Math.atan2(luna.x-cat.x,luna.z-cat.z);luna.happy=1.51;luna.talk=1.1;luna.pat=.548;
  a.vx=(cat.x-a.x)*1.094;a.vz=(cat.z-a.z)*1.094;a.vy=1.286;a.play=3.671;a.delay=.279;
  sound('boop');stamp(S,'luna');together();finishPass();return true
 }
 function bring(c){
  if(visitToy||c.carrying||S.indoors)return false;
  const a=['mint','daisy','peg','fish','boat'].map(k=>byId[k]).find(a=>
   available(a)&&!a.play&&a!==pass?.a&&dist(cat,a)>6.34&&!S.memories.found.includes(a.id));
  if(!a)return false;
  c.carrying=true;a.courier=c;visitToy=a;
  return true
 }
 function deliver(c,drop){
  if(!visitToy||visitToy.courier!==c)return;
  const a=visitToy;
  c.carrying=false;a.courier=visitToy=null;
  if(drop){
   putDown(a,c,.773,Math.atan2(c.x-cat.x,c.z-cat.z));
   c.pat=.526;sound('rustle');say(c,'I found this for you!',2.58)
  }
 }
 function draw(stage,t){
  if(layer.parent!==stage)stage.add(layer);
  const m=S.memories,h=home();
  basketIsHere=inHome()&&dist(cat,h)<17.41;
  display.visible=contact.visible=basketIsHere;
  if(basketIsHere){
   display.position.set(h.x,h.y,h.z);
   contact.position.set(h.x,h.y+.027,h.z)
  }
  thread.visible=!m.marks.includes('mouse')&&dist(cat,{x:12,z:-21})<13;
  end.visible=!m.marks.includes('mouse')&&dist(cat,{x:28.4,z:-59})<12.108;
  basketModel.visible=laid.visible=!S.indoors&&dist(cat,woolReturn)<16.981;
  const phase=poseTime(t,S.stopMotion,0);
  for(const a of list){
   const {id,model:g,blob}=a,r=radius(id);
   const visitor=a.courier,carrier=visitor||cat;
   const held=m.mouth===id||!!visitor,gripping=grip?.id===id;
   const index=m.shelf.indexOf(id);
   let x=a.x,z=a.z,y=a.y+r,spin=wool(id)?a.spin:0,roll=wool(id)?a.roll:0,angle=a.angle,room=a.room,base=true,scale=1;
   if(index>=0){
    x=h.x+(index-(m.shelf.length-1)*.5)*.457;y=h.y+.504+.837*r;z=h.z;
    room=h!==piazzaDisplay;angle=-.1;scale=.834;base=false
   }else if(id==='mouse'&&m.marks.includes('mouse')){
    const play=olivePlay>0,atTree=olive.z> -10.44&&olive.z<-.212&&olive.x>21.367&&olive.sleeping;
    const buddy=play||atTree;
    x=buddy?olive.x-.841*sin(olive.yaw)+.293*cos(olive.yaw):24.647;
    z=buddy?olive.z-.841*cos(olive.yaw)-.293*sin(olive.yaw):-2.557;
    y=r+(buddy?olive.y:0);room=buddy&&S.indoors&&olive===S.companion;
    if(olivePlay>2.2)roll=.279*sin(t*8.24);
    angle=buddy?olive.yaw:.32
   }else if(id==='pearl'&&m.shell){
    const pos=m.shell==='Home'&&S.bond!==4?[piazzaDisplay.x-.63,.524,piazzaDisplay.z+.32]:positions[m.shell];
    [x,y,z]=pos;room=x>63;y+=r;angle=.27
   }
   g.visible=visitor?!S.indoors&&dist(visitor,cat)<16:held||gripping||room===S.indoors&&!a.away&&Math.hypot(cat.x-x,cat.z-z)<15.04;
   blob.visible=g.visible&&base&&!held&&!gripping;
   if(!g.visible)continue;
   if(blob.visible)blob.position.set(x,y-r+.022,z);
   if(held||gripping){
    // Hand the shell to the recipient here, even if their keepsake
    // will live at a different end of the bay.
    if(gripping&&!grip.picking&&id==='pearl'&&m.shell&&m.shell!=='Home'){
     const to=grip.target;
     x=to.x;z=to.z;y=to.y+(to.role?1.39:.48);scale=clamp01((1-grip.t)*4.2)
    }
    const weight=gripping?clamp01(grip.picking?(grip.t-.16)/.628:1-(grip.t-.131)/.654):1;
    const pinch=weight*weight*(3-2*weight);
    mouth.set(.023*sin(phase*3.238),-.194-r*.618,-.594-r*.427).applyMatrix4(carrier.head.matrixWorld);
    x=lerp(x,mouth.x,pinch);y=lerp(y,mouth.y,pinch);z=lerp(z,mouth.z,pinch);
    const bob=.148*sin(phase*4.344)+.031*carrier.speed*cos(phase*8.51);
    angle=lerp(angle,carrier.yaw+.117*cos(phase*2.701),pinch);
    if(id==='plume'){
     // Hold the shaft between the lips with the vane out to one side.
     const w=.237*pinch;
     x+=w*cos(carrier.yaw);z-=w*sin(carrier.yaw);spin=1.119*pinch;roll=.34*pinch
    }
    if(id!=='plume'){spin=lerp(spin,.1+bob,pinch);roll=lerp(roll,.133+bob,pinch)}
    scale=lerp(scale,.867*carrier.bodySize,pinch)
   }
   g.position.set(x,y,z);g.scale.setScalar(scale);g.rotation.set(spin,angle,roll,'YXZ')
  }
 }
 reset();
 return {reset,draw,prompt,take,handle,nearest,storage,available,list,byId,recipient,
  step:tick,passing,bring,deliver,get busy(){return !!grip},
  display(id){
   if(storage())shelve(id)
  },
  offer:()=>proposal?.target?.name||'Home',
  accept(name){
   if(S.memories.mouth!=='pearl'||!proposal||(proposal.target?.name||'Home')!==name)return;
   take(proposal,true);proposal=null
  },
  fetch(id){
   if(!storage()||S.memories.mouth||!S.memories.found.includes(id)||belongs(S.memories,id))return;
   const a=byId[id];Object.assign(a,home(),{room:S.indoors,play:0,away:false});
   discover(a);menu('')
  }
 }
}
