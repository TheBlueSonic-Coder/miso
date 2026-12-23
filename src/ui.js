import {hints,cortile,canvasEdge,ovenDoor,stitchDoor,inCourt} from './addresses.js';
import {buildings,clamp,cos,sin,TAU,PI,zones} from './engine.js';
import {shoreDistance,inCove} from './shore.js';
import {quay,inPort,landing} from './quayside.js';
import {portNews,cartPoint} from './express.js';
import {entrance} from './cafe.js';
import {fishData} from './world.js';
import {trellises,perches,jumps,beams} from './roofs.js';
import {profiles,stages,goal} from './friends.js';
import {plan,nextStop} from './routines.js';
import {coats} from './cats.js';
import {timeText,period} from './summer.js';
import {hint} from './neighbours.js';
import {service} from './piazza.js';
import {birdHours} from './wildlife.js';
import {storyPage,breadcrumb,lifeNote} from './cortile-ui.js';
import {tailoring,loftMenu} from './home-ui.js';
import {dyes,canWear,dyeSample} from './looks.js';
import {fileShelf} from './saves.js';
import {album,shellChoice} from './diary.js';
import {chart} from './chart.js';
import {sailTime} from './faro.js';
import {workshopLabel} from './workshop.js';
import {saveFocus} from './focus.js';
const $=q=>document.querySelector(q);
let ctx,store;
export function startAudio(){
 if(!store.sound)return;
 try{if(!ctx)ctx=new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{}
}
// Use one locally synthesised noise buffer for footsteps, spray and surf.
// Keep the surf loop alive only while the outdoor cove is in earshot.
let noise,surf;
function hiss(cutoff,volume,seconds,falloff=0){
 noise??=(()=>{
  const b=ctx.createBuffer(1,Math.round(ctx.sampleRate*2.37),ctx.sampleRate);
  const data=b.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  return b
 })();
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime;
 source.buffer=noise;source.loop=!seconds;
 filter.type='bandpass';filter.frequency.value=cutoff;filter.Q.value=.72;
 if(falloff)filter.frequency.exponentialRampToValueAtTime(falloff,now+seconds);
 source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);
 gain.gain.value=0;
 source.start(now,seconds?Math.random():0);
 if(seconds){
  gain.gain.setValueAtTime(.00001,now);gain.gain.linearRampToValueAtTime(volume,now+.014);
  gain.gain.exponentialRampToValueAtTime(.00001,now+seconds);source.stop(now+seconds+.01)
 }
 return {source,filter,gain:gain.gain}
}
export function beachSound(strength=0,swell=0,muffle=1){
 if(!ctx)return;
 if(!store.sound||store.paused||strength<=0||document.hidden){
  if(surf){
   surf.gain.setTargetAtTime(0,ctx.currentTime,.019);
   surf.source.stop(ctx.currentTime+.126);surf=null
  }
  return
 }
 if(!surf)surf=hiss(726,0,0);
 if(ctx.currentTime<(surf.next||0))return;
 surf.next=ctx.currentTime+.097;
 surf.filter.frequency.setTargetAtTime(muffle*(544+510*swell),ctx.currentTime,.22);
 surf.gain.setTargetAtTime(strength*(.023+.049*swell),ctx.currentTime,.206)
}
export function playSound(type,level=1){
 if(!store.sound||!ctx)return;
 let time=ctx.currentTime;
 function bell(freq,end,len,delay=0,gain=.113,kind='sine'){
  let a=ctx.createOscillator(),b=ctx.createGain(),now=time+delay;
  a.type=kind;a.frequency.setValueAtTime(freq,now);a.frequency.exponentialRampToValueAtTime(end,now+len*.9);
  b.gain.setValueAtTime(.00001,now);b.gain.exponentialRampToValueAtTime(gain,now+.023);b.gain.exponentialRampToValueAtTime(.0001,now+len);
  a.connect(b);b.connect(ctx.destination);a.start(now);a.stop(now+len+.03)
 }
 switch(type){
  case 'beacon':
   for(const k of [0,.667]){
    bell(493,489,2.63,k,.088);bell(739,735,1.93,k,.047);bell(1273,1272,1.68,k,.019)
   }
   break;
  case 'breakers':hiss(861,.079*level,1.25,339);hiss(2870,.056*level,.946,1077);break;
  case 'breeze':hiss(481,.045,1.337,951);break;
  case 'cicada':
   for(let i=0;i<16;i++)bell(4167+92*sin(i),3746,.112,.061*i,.0075*(.7+.3*sin(i*1.31)),'triangle');
   break;
  case 'glass':
   for(const [i,f] of [1047,1568,1319,2093,1760].entries())bell(f,f-1,1.19,.111*i,.026);
   break;
  case 'chatter':
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)bell(749+j*48,492,.097,.169+.73*i+.1*j,.046,'triangle');
   break;
  case 'sniff':hiss(1553,.048,.124,615);bell(202,357,.19,.241,.014);break;
  case 'muffled':bell(288,236,.439,0,.061*level,'triangle');bell(319,404,.23,.147,.048*level);bell(422,213,.17,.344,.044*level);break;
  case 'horn':bell(141,138,1.5,0,.039,'triangle');bell(212,207,1.21,.043,.018);break;
  case 'church':
   for(const delay of [0,.883]){
    bell(293,290,2.58,delay,.041);bell(437,436,1.645,delay,.023);
    bell(592,588,1.884,delay,.014);bell(766,761,.87,delay,.012)
   }
   break;
  case 'ember':
   hiss(519,.044*level,.41,191);bell(484,118,.093,.085,.018*level,'triangle');
   hiss(2713,.024*level,.067,937);break;
  case 'needle':
   bell(268,111,.101,0,.031*level,'triangle');bell(796,361,.067,.107,.014*level);
   hiss(1344,.035*level,.102,543);break;
  case 'floorboard':
   bell(171,229,.27,.018,.016*level,'triangle');bell(286,204,.336,.176,.011*level,'triangle');
   hiss(534,.026*level,.313,189);break;
  case 'foot':hiss(653,.021*level,.115,257);bell(108,66,.124,0,.017*level);break;
  case 'china':bell(1718,1711,.192,0,.012);bell(1229,1226,.278,.12,.017);bell(2224,2215,.192,.127,.007);break;
  case 'axle':bell(135,82,.141,0,.023);bell(419,271,.224,.039,.009,'triangle');break;
  case 'creak':bell(199,139,.596,0,.017,'triangle');bell(149,212,.44,.323,.012,'triangle');hiss(563,.019,.601,217);break;
  case 'landing':for(const delay of [0,.336]){bell(807,798,.871,delay,.064);bell(1629,1622,.564,delay,.024);bell(2454,2460,.218,delay,.013)}break;
  case 'coin':case 'win':(type==='coin'?[784,1175,1568]:[523,659,784,1047,1319,1568]).forEach((f,i)=>bell(f,f,.52,i*.086,.105));break;
  case 'chime':[523,784,1046].forEach((f,i)=>bell(f,f,.83,.15*i,.063));break;
  case 'jump':bell(268,629,.253,0,.055);break;
  case 'sand':hiss(1233,.086,.148,412);break;
  case 'sandfall':hiss(813,.171,.267,316);bell(107,56,.139,0,.035);break;
  case 'wade':hiss(1700,.074,.27,790);bell(392,628,.139,.027,.018);break;
  case 'splash':hiss(1814,.143,.44,386);bell(429,836,.219,.034,.038);bell(368,552,.129,.136,.026);break;
  case 'gull':bell(1121,768,.36,0,.029,'triangle');bell(947,718,.232,.33,.016);break;
  case 'land':bell(106,53,.153,0,.052);bell(149,91,.103,.067,.034);break;
  case 'tink':bell(1840,1832,.29,0,.055);bell(2770,2762,.21,.034,.027);break;
  case 'rustle':for(let j=0;j<6;j++)bell(163+19*j,67,.064,j*.036,.035,'triangle');break;
  case 'wings':for(let j=0;j<5;j++)bell(118+13*j,68,.108,j*.082,.024,'triangle');break;
  case 'boop':bell(243,69,.294,0,.122);break;
  case 'meow':case 'reply':{
   const f=type==='reply'?628:491;
   for(let j=1;j<5;j++){
    let o=ctx.createOscillator(),b=ctx.createGain();o.connect(b);b.connect(ctx.destination);
    const n=f*j;o.frequency.setValueAtTime(n*.812,time);o.frequency.exponentialRampToValueAtTime(n*1.251,time+.142);o.frequency.exponentialRampToValueAtTime(n*1.192,time+.24);o.frequency.exponentialRampToValueAtTime(n*.743,time+.51);
    b.gain.setValueAtTime(.0001,time);b.gain.linearRampToValueAtTime(.067*level/j,time+.094);b.gain.linearRampToValueAtTime(.042*level/j,time+.254);b.gain.exponentialRampToValueAtTime(.0001,time+.547);o.start();o.stop(time+.56)
   }
   break
  }
  case 'water':for(let i=0;i<8;i++)bell(380+Math.random()*240,920+Math.random()*420,.19,i*.049,.032);break;
  case 'purr':for(let j=0;j<22;j++)bell(85,55,.079,j*.049,.053,'triangle');bell(660,622,.42,.095,.043);bell(833,805,.58,.236,.042);break;
  case 'wind':for(let i=0;i<9;i++)bell(242+i*34,132+i*36,1.517,i*.063,.013);
 }
}
export function bindControls(S,menu,interact,meow,jump,release,cancel){
 store=S;
 const canvas=$('#world');let pointer=null,px=0,py=0,stick=null;
 const clear=()=>{pointer=stick=null;cancel();S.keys.clear();S.stepX=S.stepY=0;$('#stick').style.transform=''};
 addEventListener('pointerdown',startAudio,true);
 addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(S.paused==='creator'){if(e.code==='Escape')S.dismissCreator();return}
  if(S.workshop.handle(e))return;
  if(e.code==='KeyK'&&!e.repeat){e.preventDefault();S.creator();return}
  startAudio();
  if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].includes(e.code)&&!S.paused)e.preventDefault();
  if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){menu(S.paused?'':'pause');return}
  if(e.code==='KeyM'){menu(['island','map','roofs','locals'].includes(S.paused)?'':mapFor(S));return}
  if(e.code==='KeyT'){menu(S.paused==='life'?'':'life');return}
  if(e.code==='KeyJ'){menu(['journal','plans','memories','treasures','cortile'].includes(S.paused)?'':'journal');return}
  if(e.code==='KeyB'){menu(S.paused==='actions'?'':'actions');return}
  if(S.paused)return;
  const action={KeyH:'sniff',KeyG:'carry',KeyY:'batToy',KeyV:'face',KeyC:'prowl',KeyF:'dash',KeyR:'rear'}[e.code];
  if(action){S.action(action);return}
  if(e.code==='KeyN'){S.motion();return}
  if(e.code==='KeyX'&&S.companion){S.farewell();return}
  S.keys.add(e.code);
  if(e.code==='Space')jump();if(e.code==='KeyQ')meow();if(e.code==='KeyE')interact();

 });
 addEventListener('keyup',e=>{S.keys.delete(e.code);if(e.code==='Space')release()});addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 canvas.onpointerdown=e=>{if(S.paused)return;canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;px=e.clientX;py=e.clientY};
 canvas.onpointermove=e=>{
  if(pointer!==e.pointerId||S.paused)return;
  S.yaw-=(e.clientX-px)*.0062;S.pitch=clamp(S.pitch+(e.clientY-py)*.0045,.021,1.07);px=e.clientX;py=e.clientY
 };
 canvas.onlostpointercapture=()=>pointer=null;
 canvas.onwheel=e=>{if(!S.paused)S.zoom=clamp(S.zoom+e.deltaY*.0034,3.32,8.75);e.preventDefault()};
 canvas.oncontextmenu=e=>e.preventDefault();
 const pad=$('#pad');
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick=e.pointerId;pad.onpointermove(e)};
 pad.onpointermove=e=>{
  if(e.pointerId!==stick)return;
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,n=Math.max(43,Math.hypot(x,z));
  S.stepX=x/n;S.stepY=z/n;$('#stick').style.transform='translate('+S.stepX*36+'px,'+S.stepY*36+'px)'
 };
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(e.pointerId!==stick)return;
  S.stepX=S.stepY=0;stick=null;$('#stick').style.transform=''
 };
 $('#leap').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);jump()};
 $('#leap').onpointerup=release;$('#leap').onpointercancel=cancel;$('#mew').onpointerdown=meow;
 $('#friendsBtn').onclick=()=>menu('journal');$('#roofsBtn').onclick=()=>menu('roofs');
 $('#clock').onclick=()=>menu('life');
 $('#trailTip').onclick=()=>S.district.game.tip?S.action('sniff'):menu('life');
 $('#acts').onclick=()=>menu('actions');
 $('#ask').onclick=interact;
 // After a joystick drag the browser sometimes omits the synthetic
 // click on the next tap. Handle one touch release on the HUD and
 // suppress its generated click. Leave mouse and keyboard activation,
 // jumping, meowing and scrolling through menus to their own controls.
 $('#hud').addEventListener('touchend',e=>{
  const btn=e.target.closest('button');
  if(!btn?.onclick)return;
  if(e.cancelable)e.preventDefault();
  const b=btn.getBoundingClientRect(),{clientX:x,clientY:y}=e.changedTouches[0];
  if(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)btn.click()
 },{passive:false});
 $('#pauseBtn').onclick=()=>menu('pause');
 document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>menu(mapFor(S)));
 $('#layer').onclick=e=>{if(e.target===$('#layer'))menu('')}
}
const mapFor=S=>S.sailing||S.cat.z< -54?'island':S.cat.y>5?'roofs':'map';
function drawMap(S,high,local=false){
 const c=$('#mapview'),g=c.getContext('2d');g.scale(2,2);
 const sx=5.87,sz=5.35,u=x=>315+x*sx,k=z=>163+z*sz;
 function rect(x,y,w,h,fill,r=0){g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function dot(x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 rect(0,0,600,464,'#66cddd',26);
 for(let j=0;j<65;j++){let x=(j*109+14)%599,y=(j*157+8)%463;rect(x,y,13,2,'#94e1e2',1)}
 rect(u(-34)-12,64,68*sx+24,328,'#a5ede1',23);
 g.beginPath();
 for(const [x,z] of quay)g.lineTo(u(x),k(z));
 g.closePath();g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#a5ede1';g.stroke();
 g.fillStyle='#ffce93';g.fill();
 g.beginPath();for(const [x,z] of cortile)g.lineTo(u(x),k(z));
 g.closePath();g.stroke();g.fillStyle='#f4c598';g.fill();
 // Follow the physical coastline, including the two outcrops and inlet.
 for(let i=0;i<238;i++){
  const x=7+i/6.4;
  if(x>43.4)break;
  let a=x<34?39.4:21;
  while(a<54){
   while(a<54&&shoreDistance(x,a)<=0)a+=.105;
   if(a>=54)break;
   let b=a;
   while(b<54&&shoreDistance(x,b)>0)b+=.105;
   g.fillStyle='#aeefe2';g.fillRect(u(x),k(a)-4,1.6,(b-a)*sz+10);
   g.fillStyle='#f7b568';g.fillRect(u(x),k(a),1.6,(b-a)*sz);
   if(b-a>2.1){g.fillStyle='#ffda8e';g.fillRect(u(x),k(a)+3,1.6,(b-a)*sz-9)}
   a=b
  }
 }
 zones.forEach(([x,x2,z,z2],i)=>rect(u(x),k(z),sx*(x2-x),sz*(z2-z),i?'#bd8963':'#f6e5b9',i?2:14));
 for(let [x,z,w,h] of [[-48.1,33.72,12.72,4.97],[-9,27,8,12],[12,27,20,11],[16,-11,16,12]])rect(u(x),k(z),w*sx,h*sz,'#b3cd71',10);
 for(let {x,z,w,d} of buildings){
  rect(u(x-w/2),k(z-d/2)+3,w*sx,d*sz,'#d1905c',5);rect(u(x-w/2),k(z-d/2),w*sx,d*sz,'#efad79',5);rect(u(x-w/2)+2,k(z),w*sx-4,1,'#fbd5ad')
 }
 rect(u(-21.45),k(20.64),64,39,'#d3ba8a',5);dot(u(-3),k(-3.28),16,'#cda077');dot(u(-3),k(-3.28),13,'#5ec2cc');dot(u(-3),k(-3.28),5,'#fcfcde');
 dot(u(3.68),k(35.8),17,'#db7858');
 for(const [x,c] of [[18.86,'#e5654d'],[21.34,'#118a99'],[23.82,'#e9a12c']]){
  rect(u(x)-6,k(41.52)-4,12,9,c,2);rect(u(x)-4,k(41.52)-2,8,2,'#ffefce',1)
 }
 for(const [x,z] of [[12.4,40],[34,26.4]]){
  dot(u(x),k(z),6,'#d49758');dot(u(x),k(z),4,'#fff2cb')
 }
 for(const entry of [high?canvasEdge:ovenDoor,stitchDoor]){
  dot(u(entry.x),k(entry.z),5.37,'#fff7db');dot(u(entry.x),k(entry.z),3.7,'#ad3d36')
 }
 const here=S.room?.anchor||S.cat;
 if(!high){
 const reserved=[];
 function reserve(x,y,w,h){reserved.push({x,y,w,h})}
 function label(text,x,y,colour,cat=false,below=false){
  g.textAlign='center';g.lineJoin='round';
  g.font=cat?'900 12px Nunito':'600 14px Fredoka, sans-serif';
  const w=g.measureText(text).width*.5+3,h=cat?7:8;
  const options=cat?[[0,below?18:-18],[0,below?-18:18],[w+12,0],[-w-12,0],[w+8,17],[-w-8,-17]]:
   [[0,0],[0,-18],[0,19],[-38,0],[38,0],[-28,-17],[28,17],[0,-34],[0,35]];
  for(const [a,b] of options){
   const cx=x+a,cy=y+b;
   if(cx<w+3||cx>597-w||cy<13||cy>450||
    reserved.some(r=>Math.abs(r.x-cx)<w+r.w&&Math.abs(r.y-cy)<h+r.h))continue;
   reserve(cx,cy,w,h);
   g.strokeStyle=cat?'#fffaed':'#fff4d8';g.lineWidth=cat?3.5:4;
   g.strokeText(text,cx,cy+4.5);g.fillStyle=colour;g.fillText(text,cx,cy+4.5);
   return
  }
 }
 reserve(u(here.x),k(here.z),12,13);
 if(!local&&S.court.story>0){
  const kitten=S.district.kitten.chart(),x=u(kitten.x),y=k(kitten.z);
  if(Math.hypot(x-u(here.x),y-k(here.z))>13){
   reserve(x,y,8,9);dot(x,y,8,'#fff4d8');dot(x,y+1,5.385,'#392f42');
   for(const i of [-1,1])dot(x+i*3.252,y-3.794,2.53,'#392f42');
   dot(x,y+2.4,2.12,'#fff4d8')
  }
  label(S.court.story<3?'Tiny paws':'Farina',x,y,'#392f42',true,true)
 }
 if(!local){
  const cart=S.port.cart,cx=u(cart.x),cy=k(cart.z);
  g.save();g.beginPath();g.setLineDash([2,5]);g.lineCap='round';
  g.strokeStyle='#087a88';g.lineWidth=2.9;
  for(let i=0;i<=44;i++){
   const p=cartPoint(i/44);
   g.lineTo(u(p.x),k(p.z))
  }
  g.stroke();g.restore();reserve(cx,cy,11,10);
  rect(cx-10,cy-7,20,13,'#fff5db',5);rect(cx-8,cy-5,16,9,'#157680',4);
  for(const j of [-1,1])dot(cx+j*5,cy+5,2.3,'#71472e');
  dot(cx,cy-.65,2.07,'#ffd64d');
  fishData.forEach(([x,z],i)=>{if(!S.fish.has(i))reserve(u(x),k(z),9,7)});
  const marks=S.pals.map(a=>S.indoors&&(a===S.companion||a.leavingCafe)?S.room.anchor:a);
  for(const a of marks)if(!a.sailing&&a.z> -54)reserve(u(a.x),k(a.z),10,10);
  marks.forEach(({x,z},i)=>{
   if(S.pals[i].sailing||z< -54)return;
   const a=S.pals[i];label(a.name,u(x),k(z),'#81413c',true,a.id===1||a.id===3)
  })
 }else for(const a of S.people)reserve(u(a.x),k(a.z)-6,22,18);
 reserve(u(21.34),k(41.52),22,5);
 dot(u(12),k(-23.37),8,'#fff6d7');dot(u(12),k(-23.37),5,'#0d7882');
 label('East Pier · Isola ↑',u(12),k(-23.37)-17,'#216779');
 label('Cortile',u(-42.5),k(11.528),'#944023');
 label(local?'Pia · Il Forno':'Il Forno',u(local?-45.1:-47.42),k(14.892),'#944023');
 label('Fig garden',u(-42.57),k(37.1),'#346235');
 if(!local)label('Aldo’s',u(-9.5),k(3.6),'#6b446d');
 label('Pescatori',u(-42.7),k(-19.1),'#72413a');
 if(!local){
  g.save();g.translate(u(landing.x-4.7),k(landing.z));
  g.fillStyle='#087a88';g.beginPath();g.ellipse(0,0,13,5,0,0,TAU);g.fill();
  rect(-7,-2,9,4,'#fff3cb',2);g.restore()
 }
 for(let [x,z,name] of [[-5,-19,'Porto Miao'],[-23,10.2,'Market Lane'],[24,-13.5,'Lemon Grove'],[0,-1.5,'Piazza del Sole'],[-16,28.5,'Sunset Terrace'],[.5,38.5,'Windmill Park'],[25.3,47.27,'Cala dei Limoni'],[0,16.5,'Via del Vento']]){
  label(name,u(x),k(z)-4.5,'#5f4839')
 }
 if(local){
  for(let p of S.people){
   const x=u(p.x),y=k(p.z);
   dot(x,y,11,'#fff8eb');dot(x,y,9,p.active?p.colour:'#8b8072');
   g.font='bold 13px Nunito';g.textAlign='center';g.fillStyle='white';g.fillText(p.active?p.name[0]:'z',x,y+4);
   const tx=p.id===0?u(11):p.id===3?u(-6):x,ty=p.id===0?Math.max(216,y+5):p.id===3?y+4:y-14;
   if(p.id===0||p.id===3){
    const side=p.id===0?1:-1;
    g.beginPath();g.strokeStyle=p.colour;g.lineWidth=1.5;g.moveTo(x+side*10,y);g.lineTo(tx-side*4,ty-4);g.stroke()
   }
   g.textAlign=p.id===0?'left':p.id===3?'right':'center';g.font='900 14px Nunito';g.strokeStyle='#fff9eb';g.lineWidth=4;g.strokeText(p.name,tx,ty);g.fillStyle=p.colour;g.fillText(p.name,tx,ty)
  }
  const x=u(5.48),y=k(2.39);
  g.textAlign='left';g.strokeStyle='#fff9eb';g.lineWidth=4;g.strokeText('Caffè Sole',x+12,y-14);g.fillStyle='#934327';g.fillText('Caffè Sole',x+12,y-14);
 }else{
 fishData.forEach(([x,z],i)=>{
  if(S.fish.has(i))return;
  g.save();g.translate(u(x),k(z));g.rotate(-.28);g.strokeStyle='#a55d18';g.lineWidth=1.46;g.fillStyle='#ffca32';
  g.beginPath();g.moveTo(5,0);g.quadraticCurveTo(-1,-11,-9,0);g.quadraticCurveTo(-1,11,5,0);g.lineTo(10,5);g.lineTo(10,-5);g.closePath();g.fill();g.stroke();dot(-4,-.5,1.28,'#8e572b');g.restore()
 });
 for(let a of S.pals){
  if(a.sailing||a.z< -54)continue;
  const mark=S.indoors&&(a===S.companion||a.leavingCafe)?S.room.anchor:a;
  const x=u(mark.x),y=k(mark.z),met=S.friends.has(a.id);
  dot(x,y,10,'#fff9e7');dot(x,y,8,met?'#2c9a7c':'#ef7060');
  g.textAlign='center';g.font='bold 12px Nunito';g.fillStyle='white';g.fillText(met?'✓':'?',x,y+4);
 }
 }
 }else{
  function path(x,z,tx,tz,color,size,dash){
   g.strokeStyle=color;g.lineWidth=size;g.setLineDash(dash);g.lineCap='round';g.beginPath();g.moveTo(u(x),k(z));g.lineTo(u(tx),k(tz));g.stroke();g.setLineDash([])
  }
  for(let b of beams){
   const dx=b.axis==='x'?b.w*.5:0,dz=b.axis==='z'?b.d*.5:0;
   path(b.x-dx,b.z-dz,b.x+dx,b.z+dz,'#89523a',6,[])
  }
  for(let {a,b} of jumps)path(a.x,a.z,b.x,b.z,'#177d82',3,[2,5]);
  for(let t of trellises){
   const x=u(t.bottom.x),y=k(t.bottom.z);
   dot(x,y,10,'#fffcf0');dot(x,y,8,'#dc5942');g.font='bold 17px Nunito';g.textAlign='center';g.fillStyle='#fff8e4';g.fillText('↑',x,y+5)
  }
  for(let p of perches){
   const x=u(p.x),y=k(p.z);
   dot(x,y,10,'#fff9e9');dot(x,y,8,S.feathers.has(p.id)?'#619367':'#127e94');g.font='bold 13px Nunito';g.fillStyle='white';g.textAlign='center';
   g.fillText(S.home===p.id?'♥':S.feathers.has(p.id)?'✓':'★',x,y+4)
  }
  g.font='600 15px Fredoka, sans-serif';g.fillStyle='#225065';g.fillText('Porto Miao',308,81);g.fillText('Net loft',u(-41),k(-19));g.textAlign='center';g.fillText('La Soffitta',u(-43.2),k(18.46))
 }
 if(S.sailing||here.z< -54)return;
 g.save();g.translate(u(here.x),k(here.z));g.rotate(-S.yaw-(S.indoors?PI/2:0));g.beginPath();g.moveTo(0,-13);g.lineTo(-8,8);g.lineTo(0,5);g.lineTo(8,8);g.closePath();g.strokeStyle='#ffffff';g.lineWidth=4;g.stroke();g.fillStyle='#1c4677';g.fill();g.restore()
}
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function journal(S,p,menu){
 let faces=document.querySelector('#face').innerHTML;
 const plans=S.paused==='plans';
 p.className='journal';
 p.innerHTML+='<h1>Cat friends</h1><div class="tabs"><button id="bonds">Friendships</button><button id="plans">Around town</button><button id="memories">Memories</button></div>'+
  (plans?'<div class="timetable"><div class="hint">Day '+S.day+' &nbsp; · &nbsp; '+timeText(S.hour)+' &nbsp; · &nbsp; '+period(S.hour)+'</div></div>':
   '<p>Greet a cat, try their favourite activity together, then share a nap on a rooftop rug.</p>');
 for(let a of S.pals){
  const c=coats[a.id],rank=S.bonds[a.id];
  let portrait=faces.replaceAll('#f59338',hex(c[0])).replaceAll('#cc592b',hex(c[1])).replaceAll('#8e4930',hex(c[1])).replaceAll('#ffc95d',hex(profiles[a.id].color)).replaceAll('#493434',a.id===4?'#fce78c':'#392d37');
  if(plans){
   const now=plan(a.id,S.hour),next=nextStop(a.id,S.hour),walking=a===S.companion;
   const activity=a.id===2&&now.pose==='sniff'&&S.memories.marks.includes('mouse')?'Watching the boats':now.doing;
   const where=walking?(S.sailing?'Aboard La Lucciola':a.guiding?'Showing the way on Isola del Faro':a.asking?'Ready to head off':'Walking with you'):a.leavingCafe?'Leaving Caffè Sole':a.parked?'Resting up high':
    a.homeVisit?'Visiting you at Caffè Sole':a.tour?(a.path?.length?'Showing the way to the beach':'Waiting at Cala dei Limoni'):a.visiting?'Coming to say hello':!a.path||a.path.length?'On the way to '+now.place:
    (now.pose==='nap'&&!a.sleeping?'Awake':activity)+' · '+now.place;
   const later=walking?'After your walk &nbsp; · &nbsp; '+now.place:
    '<b>'+(next.at<=S.hour?'Tomorrow ':'')+timeText(next.at)+'</b> Off to '+next.place;
   p.querySelector('.timetable').innerHTML+='<div class="entry"><svg viewBox="0 0 90 90">'+portrait+'</svg><div class="bio"><div class="bar"><strong>'+a.name+'</strong><span class="badge">'+profiles[a.id].trait+'</span></div><div class="where">'+where+'</div><div class="later">'+later+'</div></div></div>';
   continue
  }
  let hearts=[1,2,3].map(i=>'<svg style="color:'+(rank>=i?'#ed615c':'#ded1b9')+'"><use href="#heart"/></svg>').join('');
  p.innerHTML+='<div class="entry"><svg viewBox="0 0 90 90">'+portrait+'</svg><div class="bio"><div class="bar"><div><strong>'+a.name+'</strong><span class="badge">'+profiles[a.id].trait+' · '+stages[rank]+'</span></div><div class="link">'+hearts+'</div></div><div class="request">'+goal(S,a.id)+'</div></div></div>'
 }
 p.innerHTML+='<div class="outfit">Accessories</div><div class="row"><button class="action" id="town">Town map</button><button class="action" id="routes">Rooftops</button><button class="action main" id="resume">Resume</button></div>';
 $('#memories').onclick=()=>menu('memories');
 $('#bonds').onclick=()=>menu('journal');$('#plans').onclick=()=>menu('plans');
 $(plans?'#plans':'#bonds').className='on';
 if(plans){
  p.querySelector('.outfit').remove();
  p.querySelector('.timetable').innerHTML+='<div class="hint">A meow or a nuzzle keeps your friend with you. Find them again on the town map whenever you like.</div>'
 }else for(let i=0;i<dyes.length;i++){
  if(!canWear(i,S.bonds,S.court))continue;
  const b=document.createElement('button');b.className='swatch'+(S.look.trim===i?' chosen':'');b.title=dyes[i][0];
  b.setAttribute('aria-label',b.title+' accessory');b.style.background=dyeSample(i);
  b.textContent=S.look.trim===i?'✓':'';b.onclick=()=>{S.dress(i);menu('journal')};p.querySelector('.outfit').appendChild(b)
 }
 breadcrumb(S,p,menu);
 $('#town').onclick=()=>menu('map');$('#routes').onclick=()=>menu('roofs')
}
function faceCard(p){
 const id=p.id,hair=['#512d2c','#483b40','#322237','#989595','#a4482e'][id],c=['#df9368','#bd7853','#aa6749','#efb782','#f4bd90'][id];
 return `<svg viewBox="0 0 60 60" aria-hidden="true">
 <circle cx="30" cy="30" r="29" fill="#${['ffd28b','91d7dc','badf98','d5c4ed','ffccb4'][id]}"/>
 <path d="M9 50Q30 26 51 50Q30 68 9 50" fill="${p.colour}"/>
 <circle cx="30" cy="26" r="19" fill="${hair}"/>
 <circle cx="30" cy="29" r="17" fill="${c}"/>
 <path d="M13 25Q15 0 35 12Q49 13 47 29L36 18Q28 25 13 25" fill="${hair}"/>
 <g fill="#3f2732"><ellipse cx="23" cy="29" rx="2.2" ry="3"/><ellipse cx="37" cy="29" rx="2.2" ry="3"/></g>
 <path d="M26 36Q30 40 34 36" stroke="#653539" stroke-width="1.8" stroke-linecap="round" fill="none"/>
 ${id===0||id===2?'<circle cx="38" cy="11" r="9" fill="'+hair+'"/><path d="M15 16Q33 1 45 18" stroke="'+p.colour+'" stroke-width="4" fill="none"/>':''}
 ${id===1||id===4?'<path d="M10 20Q13 -3 42 9L48 20" fill="'+(id===1?'#264663':'#eaa841')+'"/><rect x="5" y="15" width="50" height="6" rx="3" fill="#fff3d0"/>':''}
 ${id===3?'<g stroke="#413e4d" stroke-width="1.8" fill="none"><circle cx="22" cy="29" r="6"/><circle cx="38" cy="29" r="6"/><path d="M28 29h4"/></g>':''}
 </svg>`
}
function townLife(S,p,menu,save){
 const phase=period(S.hour),across=S.sailing||S.cat.z< -54;
 const news=S.sailing?'Watch for dolphins in the wake. Drag the view to look around.':
  S.hour>=18&&S.hour<21.5?'Ada tends the light at sunset. Climb up to the bell on the balcony.':
  S.hour>=7.83&&S.hour<10&&!S.memories.marks.includes('mouse')?'Olive is looking under the baskets on East Pier. Follow the blue thread.':
  S.hour>=10&&S.hour<16?'Faro likes a cool patch of shade. Try a meow inside Echo Cave.':
  'Ring the bell on East Pier and sail to the lighthouse with a friend.';
 p.innerHTML+=`<h1>Town life</h1>
 <div class="dayview ${phase}">
 <svg viewBox="0 0 470 106" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="376" cy="49" r="28" fill="#fff3b3"/><path d="M0 74Q66 88 130 80T264 80T396 80T529 80V110H0" fill="#167d9c" opacity=".68"/>
 <g stroke="#fff6d5" fill="#fff6d5" stroke-width="1.4"><path d="M242 64Q249 61 254 69Q261 57 268 62M275 46Q282 42 288 51Q292 41 301 44" fill="none"/><path d="M345 87L344 49L323 77L342 77M349 59L349 77H367Z"/><path d="M319 82H368L360 90H327Z" fill="#a84431"/></g>
 <path fill="#faf1cd" d="M405 97L413 47H429L437 97Z"/><path fill="#d75940" d="M409 72L411 59H431L433 72Z M406 38L421 25L436 38Z"/><path stroke="#344666" stroke-width="4" d="M406 47H436M413 47V37M429 47V37"/>
 <path fill="#245e67" d="M371 106L402 89L429 86L462 74L479 95V106Z"/></svg>
 <div><b>Day ${S.day} · ${phase}</b><strong>${timeText(S.hour)}</strong></div>
 </div><div class="times">${[[8,'Morning'],[12,'Noon'],[20,'Sunset'],[22.25,'Night']].map(([h,label])=>'<button data-hour="'+h+'">'+label+'</button>').join('')}</div>
 <div class="flow"><span>Skip ahead to the next chosen time.</span><button id="hold">${S.still?'Resume clock':'Hold clock'}</button></div>
 <div class="message"><div><strong>${S.bond===4?'Home at Caffè Sole':'Miso & Sofia'}</strong><span class="link">${[1,2,3,4].map(i=>'<svg style="color:'+(S.bond>=i?'#ed615c':'#dac4af')+'"><use href="#heart"/></svg>').join('')}</span></div>${hint(S)}<br>${S.room?.id==='cafe'?"Use the Piazza door to reach the outdoor window seat.":"Look for the paw on the blue door under the striped awning to go inside."}</div>
 <div class="piazza"><strong>Caffè Sole</strong> · ${service(S)}
 <small>${birdHours(S.hour)?'Prowl to get closer to the pigeons. Try a meow by the tables.':'Look for fireflies near the fountain and in Windmill Park.'}</small></div>
 <div class="piazza" id="courtLife"><strong>Cortile dei Gatti</strong>
 <div class="flow"><span>${lifeNote(S)}</span><button id="courtGate">Courtyard</button></div></div>
 <div class="piazza" id="portLife"><strong>Borgo dei Pescatori</strong>
 <div class="flow"><span>${portNews(S)}</span><button id="portGate">Visit port</button></div></div>
 <div class="piazza" id="coastLife"><strong>Cala dei Limoni</strong> · ${S.shellCount()} of 5 shells
 <small>${S.shellCount()===5?'Your garland hangs under the blue boat until tomorrow.':S.hour>=5.48&&S.hour<9.73?'Follow the boardwalk to the fisherman mending his nets.':S.hour>=10.8&&S.hour<17.7?'Look for little mounds by the sandcastle and along the shore.':S.hour>=18.56&&S.hour<20.94?'Watch the crabs scuttle home as the lanterns come on.':'Walk through Windmill Park and follow the steps down to the beach.'}</small>
 <div class="flow"><span>Shells reset at midnight or on reload.</span><button id="beachGate">Visit beach</button></div></div>
 <div class="piazza" id="islandLife"><strong>Isola del Faro</strong>
 <div class="flow"><span>${news}</span><button id="bayGate">${across?'Island map':'East pier'}</button></div></div>
 ${S.people.map(a=>`<div class="neighbour">${faceCard(a)}<div><b>${a.name}</b> ${S.met[a.id]?'♥':''} · ${a.role}<small>${a.wharf?(a.pathTo?.length?'West quay':'Pescatori'):a.place} · ${timeText(a.hours[0])} – ${timeText(a.hours[1])}</small><span class="duty">${a.active?a.duty?.label:'Off duty'}</span></div></div>`).join('')}
 <div class="row"><button class="action" id="neighbourMap">Find people</button>${S.bond===4?'<button class="action" id="visitCafe">Caffè Sole</button>':''}<button class="action main" id="resume">Resume</button></div>`;
 p.querySelectorAll('[data-hour]').forEach(b=>b.onclick=()=>S.nextTime(Number(b.dataset.hour)));
 $('#hold').onclick=()=>{S.still=!S.still;save();$('#hold').textContent=S.still?'Resume clock':'Hold clock'};
 $('#neighbourMap').onclick=()=>menu('locals');
 $('#courtGate').onclick=S.visitCourt;
 $('#beachGate').onclick=S.visitBeach;
 $('#portGate').onclick=S.visitPort;
 $('#bayGate').onclick=across?()=>menu('island'):S.visitPier;
 if($('#visitCafe'))$('#visitCafe').onclick=S.visitCafe
}
function adoption(S,p,menu){
 p.innerHTML+=`<div class="pair">${faceCard(S.people[0])}<svg viewBox="0 0 90 90"><use href="#face"/></svg></div>
 <h1>A home for Miso</h1><p>“You always find the sunniest seat in my café. How about we make it yours for good?”</p>
 <div class="message">Let Sofia adopt you and put your name on the window seat. You can come back here from the clock menu and keep your rooftop home too.</div>
 <div class="row"><button class="action" id="later">Maybe later</button><button class="action main" id="yes">Move in with Sofia</button></div>`;
 $('#later').onclick=()=>menu('');$('#yes').onclick=S.accept
}
function actions(S,p){
 const pocket=S.pocket.prompt(true);
 const poses=[
  ['sniff','Sniff','M9 8q3-2 6 0l-3 4zM5 13q3 5 7 0 4 5 7 0M2 6l4 2m12 0 4-2M5 19q8 4 12 0','H'],
  ['carry',pocket?.label||'Pick up','M3 9Q12-3 21 9M5 7l-1 3h16l-1-3M4 11l2 9h12l2-9M9 13v4m6-4v4','G'],
  ['batToy','Bat a toy','M3 15a5 5 0 1 1 10 0 5 5 0 0 1-10 0M7 10l4 9m2-11 4-2m-1 6 5-1m-5 5 4 2','Y'],
  ['sit','Sit','M4 19v-9l-1-6 6 3q3-1 6 0l6-3-1 6v9M8 12v1m8-1v1m-5 2 1 1 1-1M2 20h20'],
  ['seek',S.district.game.active?'End game':'Hide & seek','M2 12q10-14 20 0-10 14-20 0zM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0z'],
  ['bow','Play bow','M3 17h8l4-5 2-5 4 10h-4M2 9l2 2 4-1 2-2v5q-3 4-8 0ZM17 7q-1-6 4-4'],
  ['stretch','Stretch','M3 18h5L15 9l5 9h2M5 12v-2l2 1 2-1v2a2 2 0 1 1-4 0M15 9q5-1 5-6'],
  ['roll','Roll over','M4 12a8 8 0 1 0 3-6L4 9M4 4v5h5m1 4a2.5 2.5 0 1 0 5-1 4.5 4.5 0 0 0-7-3'],
  ['knead','Knead','M4 10q-3 1-2 6l1 3q1 3 5 2t2-7q-1-5-6-4M15 4q-3 2-2 6l1 3q2 4 6 1 3-1 1-7-2-5-6-3M4 5V3m4 3 .5-2m9 15v2m4-3 .5 2'],
  ['wash','Wash','M12 4Q5 12 5 15a7 7 0 0 0 14 0q0-2-3-6M9 15q0 2 2 2M19 2v5m-2.5-2.5h5M4 5v4M2 7h4'],
  ['wave','Wave','M7 19q-2-2-3-7-1-4 2-3l2 2V5q1-4 3 0v4-6q2-3 3 1v5-4q2-2 3 1v5q3-4 3 1 0 7-4 9m-11 1-3-3M19 2l3 3'],
  ['blink','Slow blink','M2 10q4 6 8 0m4 0q4 6 8 0M6 13v2m12-2v2M10 17q2 2 4 0'],
  ['nap','Nap','M3 12h8l-8 9h8m2-14h5l-5 6h5m0-11h4l-4 4h4'],
  ['stand','Stand up','M12 19V4m-6 6 6-6 6 6M4 21h16'],
  ['prowl',S.prowl?'Walk normally':'Prowl','M3 16h4q2-5 5-5h6l3 5h-6M9 17h3m6-6q4-2 2-5M3 8l2 2 3-1v3a2.5 2.5 0 0 1-5 0Z','C'],
  ['dash','Zoomies','M14 2 5 14h6l-1 8 9-12h-6z','F'],
  ['loaf','Loaf','M4 17q-2-8 5-8l1-5 4 3h3l4-3v8q0 7-6 7H4zM13 12h.3m5 0h.3M2 20h20'],
  ['belly','Belly up','M2 14q10 13 20 0M5 15l-2-6m6 8-1-5m7 5 1-5m3 3 2-6M10 6h4'],
  ['bump','Head bump','M4 19q-6-10 2-11l4 3v6l-3 2m13 0q6-10-2-11l-4 3v6l3 2M12 7 9 4q0-3 3-1 3-2 3 1z'],
  ['rub','Cheek rub','M5 3v18m3-7q1-8 4-8l2 3 6-1v6q0 7-7 5M7 14h8m-6 3 4-1m3-4v1'],
  ['crab','Sideways hop','M4 15Q5 2 18 10l3 5m-12 1-3 3 3 3M6 19h13M4 15Q1 11 2 6'],
  ['pounce','Pounce','M2 15q3-13 14-8l4 4m0-5v5h-5M3 18h5m5 0h8M8 10l3 4m-7 0 1 1'],
  ['dab','Paw at water','M2 18q3-3 6 0t6 0q3-3 7 0M4 4l7 9q7 3 6-3l-6-7m8 11 3-2M5 14l-3-2'],
  ['shake','Shake dry','M9 4Q3 12 6 15t7 0Q16 12 9 4ZM3 4 1 8m14-4 2 4m2 7 3 3M4 20l-2 1M15 20l3 1'],
  ['chatter','Chatter','M3 8l4 3 4-3m-8 8 4-3 4 3m4-9q5 5 0 10m4-14q7 9 0 18'],
  ['peek','Peek','M2 16h20v5H2zM5 13V5l5 3h4l5-3v8m-10-1h.1m5.8 0h.1'],
  ['face',S.portrait?'Follow view':'Face camera','M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0','V']
 ];
 poses.splice(5,0,poses.pop());
 poses.splice(6,0,['behind','Behind me','M4 10a8 8 0 1 1 2 9M4 4v6h6M8 14h8m-4-4v8','R']);
 if(S.memories.mouth&&pocket?.choice!=='drop')poses.splice(2,0,['drop','Drop here','M12 3v14l-5-5m5 5 5-5M4 21h16']);
 p.innerHTML+='<h1>Cat actions</h1><p>Move to finish a pose. Sniff again to try another scent.</p><div class="moves"></div>';
 for(const [id,title,d,k] of poses){
  const b=document.createElement('button');b.className='pose';
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+title+(k?'<small aria-hidden="true">'+k+'</small>':'');
  if(id==='bump'&&!S.companion)b.title='Invite a friend to walk with you first';
  b.dataset.pose=id;b.onclick=()=>S.action(id);p.querySelector('.moves').appendChild(b)
 }
}
export function showMenu(S,menu,save,home,reset){
 const p=$('#panel'),mode=S.paused;
 $('#hud').hidden=!!mode;$('#layer').hidden=!mode;
 if(!mode){$('#world').focus({preventScroll:true});return}
 p.className=mode;p.innerHTML='<button id="close" aria-label="Close" class="close">×</button>';p.scrollTop=0;
 const sound=()=>S.sound?'Sound on':'Sound off';
 if(mode==='playmate'){
  const game=S.district.game;p.className='sewing';
  p.innerHTML+='<h1>Hide &amp; seek</h1><p>Who should hide first?</p><div class="row"></div>';
  for(const friend of game.options()){
   const b=document.createElement('button');b.className='action main';b.textContent=friend.name;
   b.onclick=()=>game.start(friend);p.querySelector('.row').append(b)
  }
 }else if(mode==='loft')loftMenu(S,p,menu);
 else if(mode==='fabric')tailoring(S,p);
 else if(mode==='actions')actions(S,p);
 else if(mode==='giveShell')shellChoice(S,p,menu);
 else if(mode==='cortile')storyPage(S,p,menu);
 else if(mode==='memories'||mode==='treasures'){album(S,p,menu);if(mode==='memories')breadcrumb(S,p,menu)}
 else if(mode==='shelf')fileShelf(S,p,menu);
 else if(mode==='life')townLife(S,p,menu,save);
 else if(mode==='adoption')adoption(S,p,menu);
 else if(mode==='journal'||mode==='plans')journal(S,p,menu);
 else if(['island','map','roofs','locals'].includes(mode)){
  const high=mode==='roofs',local=mode==='locals',isle=mode==='island';p.className='map';
  const legend=isle?'<span class="coral">↑ Climb</span><span class="blue">● Friends</span><span>● Ada</span>':local?'<span class="blue">● Outside</span><span>z Indoors</span>':high?'<span class="coral">↑ Climb</span><span class="blue">★ Feather</span><span class="blue">··· Leap</span><span style="color:#89523a">━ Beam</span>':'<span class="coral">● New cats</span><span class="blue">✓ Friends</span><span><svg><use href="#fish"/></svg>Hidden fish</span><span class="blue">··· Fish cart</span>';
  const aboard=S.sailing;
  const marker=aboard?(isle?'La Lucciola':'At sea'):(isle===(S.cat.z< -54)?'▲ Miso':isle?'Miso in town':'Miso on Isola del Faro');
  const status=aboard?'La Lucciola'+(S.companion?' · With '+S.companion.name:'')+' → '+(aboard.back?'East Pier':'Faro Jetty')+' · '+Math.ceil(sailTime-aboard.time)+' s':
   isle?(S.cat.z< -54?'Catch La Lucciola home at Faro Jetty.':'Call La Lucciola at East Pier in Lemon Grove.'):local?S.met.filter(Boolean).length+' of 5 neighbours met · '+timeText(S.hour):high?S.feathers.size+' of 6 feathers · Climb and leap at the marked spots.':S.friends.size+' of 6 friends &nbsp; · &nbsp; '+S.fish.size+' of 12 golden fish';
  p.innerHTML+='<h1>'+(isle?'Isola del Faro':'Porto Miao')+'</h1><div class="tabs"><button id="town">Streets</button><button id="routes">Rooftops</button><button id="localMap">People</button><button id="island">Island</button></div><div class="legend"><span style="color:#1c4677">'+marker+'</span>'+legend+'</div><canvas id="mapview" width="1200" height="928"></canvas><div class="legend">'+status+'</div><div class="row"><button class="action" id="pauseMenu">Menu</button><button class="action" id="book">Journal</button><button class="action main" id="resume">Resume</button></div>';
  $('#island').onclick=()=>menu('island');
  $(isle?'#island':local?'#localMap':high?'#routes':'#town').className='on';$('#localMap').onclick=()=>menu('locals');$('#town').onclick=()=>menu('map');$('#routes').onclick=()=>menu('roofs');$('#book').onclick=()=>menu('journal');
  if(local){$('#book').textContent='Town life';$('#book').onclick=()=>menu('life')}
  if(isle)chart($('#mapview'),S);else drawMap(S,high,local);
  $('#pauseMenu').onclick=()=>menu('pause')
 }else if(mode==='reset'){
  p.innerHTML+='<h2>Start a new summer for Miso?</h2><p>Only the current cat’s progress and earned colours will reset. Its name and coat will stay. The other saves are safe.</p><div class="row"><button class="action" id="cancel">Cancel</button><button class="action main" id="restart">Start again</button></div>';
  $('#cancel').onclick=()=>menu('shelf');$('#restart').onclick=reset
 }else{
  const touch=matchMedia('(pointer:coarse)').matches;
  const guide=touch?['Move & run','Drag the stick','Look around','Swipe the view','Greet or play','Tap the prompt','Jump or meow','Tap the buttons']:['Walk & run','W A S D  ·  Hold Shift','Look around','Drag or arrow keys','Zoom','Mouse wheel','Camera front · back','V  ·  R','Actions · Edit cat','B  ·  K','Prowl · Zoomies','C  ·  F','Sniff · Carry · Bat','H  ·  G  ·  Y','Jump','Space','Greet or play','E','Meow','Q','Map  ·  Pause','M  ·  Esc'];
  p.innerHTML+='<h1>Porto Miao</h1><p>Meet six cats and collect twelve golden fish. Walk with a friend or stop for a nap. Hearts refill when Miso slows down.</p><div class="guide">'+guide.map((a,i)=>i%2?'<b>'+a+'</b>':'<span>'+a+'</span>').join('')+'</div><div class="row"><button class="action" id="showMap">Town map</button><button class="action" id="sound">'+sound()+'</button></div><div class="row"><button class="action" id="home">Go to square</button><button class="action main" id="resume">Resume</button></div><div class="row"><button class="action" id="editKitty">Edit your cat</button><button class="action" id="reset">Your cats &amp; saves</button></div><div style="font-size:12px;color:#647466;margin-top:10px">'+(S.save?'Friends and fish save in this browser.':'Progress lasts until this tab closes.')+'</div>';
  p.querySelector('p').textContent=touch?'Tap Jump for a hop or hold and release for a long pounce. Tap the prompt to climb trellises and leap from teal arrows.':'Tap Space for a hop or hold and release to pounce. Press E at a trellis or teal arrows. Press X to say goodbye.';
  if(hints[S.room?.id])p.querySelector('p').textContent=hints[S.room.id];
  else if(S.indoors)p.querySelector('p').textContent='Find the spoon on the checked table, sniff the pastries or hide in the lemon box. The blue Piazza door leads outside.';
  else if(S.sailing)p.querySelector('p').textContent='Drag the view to look around. After the first voyage you can skip a crossing.';
  else if(S.cat.z< -54)p.querySelector('p').textContent='Try Sniff under Actions. Follow the scent to a treasure or the striped cushion above the bay.';
  else if(inCourt(S.cat.x,S.cat.z))p.querySelector('p').textContent=S.court.story===6?'Look in the journal to find Farina. Try a play bow, or choose Hide & seek in Actions.':'Follow the white pawprints between Il Forno and the washing line. The journal keeps your place.';
  else if(inPort(S.cat.x,S.cat.z))p.querySelector('p').textContent='Follow the boats to the landing, climb the net or walk under the Pescatori arch to Market Lane.';
  else if(inCove(S.cat.x,S.cat.z))p.querySelector('p').textContent=S.shellCount()===5?
   'You found all five shells! Curl up under the blue boat to see your garland.':
   'Look for shells in the sand. You’ve found '+S.shellCount()+' of 5 today. Visit the little pools or test the water by the foam.';
  else p.querySelector('p').textContent+=' Ring the bell at East Pier to visit Isola del Faro.';
  const extra=document.createElement('div');extra.className='row';p.querySelector('.guide').after(extra);
  const btn=(label,fn)=>{const b=document.createElement('button');b.className='action';b.textContent=label;b.onclick=fn;extra.appendChild(b)};
  btn('Journal',()=>menu('journal'));btn('Town life',()=>menu('life'));btn('Rooftops',()=>menu('roofs'));
  {
   const houses=document.createElement('div');houses.className='row visits';
   houses.innerHTML='<button id="port" class="action">Visit port</button><button id="beach" class="action">Visit beach</button>'+(S.home!=null?'<button id="roofHome" class="action">Rooftop home</button>':'')+(S.bond===4?'<button class="action" id="visitCafe">Caffè Sole</button>':'');
   const pier=document.createElement('button');pier.className='action';pier.id='eastPier';pier.textContent='East pier';pier.onclick=S.visitPier;
   houses.appendChild(pier);
   const court=document.createElement('button');court.className='action';court.id='court';court.textContent='Courtyard';court.onclick=S.visitCourt;houses.appendChild(court);
   if(S.court.attic){
    const loft=document.createElement('button');loft.className='action';loft.id='attic';loft.textContent='La Soffitta';loft.onclick=S.visitAttic;houses.appendChild(loft)
   }
   houses.querySelector('#port').onclick=S.visitPort;
   extra.after(houses);$('#beach').onclick=S.visitBeach;if($('#visitCafe'))$('#visitCafe').onclick=S.visitCafe;if($('#roofHome'))$('#roofHome').onclick=S.recall
  }
  p.lastElementChild.textContent=S.save?'Your progress saves in this browser.':'Progress lasts until this tab closes.';
  const workshop=document.createElement('button');workshop.id='openWorkshop';
  workshop.innerHTML=workshopLabel;workshop.onclick=S.workshop.open;
  p.querySelector('.guide').before(workshop);
  const optics=document.createElement('div');
  optics.id='optics';
  optics.innerHTML='<div class="row"><button class="action" id="quality"></button><button class="action" id="focus" aria-describedby="lensInfo"></button></div><small id="lensInfo" role="status"></small>'
   +'<button type="button" class="action" id="stopMotion" aria-label="Stop motion" aria-describedby="poseInfo" aria-keyshortcuts="N"><span></span><kbd>N</kbd></button>'
   +'<small id="poseInfo" role="status"></small>';
  workshop.after(optics);
  const motion=$('#stopMotion');
  function showMotion(saved=true){
   motion.setAttribute('aria-pressed',String(S.stopMotion));
   motion.firstElementChild.textContent='Stop motion · '+(S.stopMotion?'On':'Off');
   $('#poseInfo').textContent=(S.stopMotion?'12 poses a second. The camera stays smooth.':'Try hand-posed animation for cats, people and wildlife.')+(saved?'':' This change lasts for this tab only.')
  }
  showMotion();
  motion.onclick=()=>showMotion(S.motion());
  const q=$('#quality'),focus=$('#focus'),info=$('#lensInfo');
  function labelOptics(saved=true){
   const eco=S.usingEco();
   q.textContent='Graphics · '+S.quality;
   focus.textContent=eco?'Soft focus':'Soft focus · '+(S.focusEnabled?'On':'Off');
   focus.setAttribute('aria-pressed',!eco&&S.focusEnabled);focus.disabled=eco;
   const sharp=S.quality==='Auto'?'Auto is using Eco. Detail returns when play runs faster.':'Eco keeps the whole scene sharp.';
   info.textContent=eco?sharp:!saved?'This setting lasts until you close the tab.':
    S.focusEnabled?'The background softens when your cat stops.':'The whole scene stays sharp.'
  }
  labelOptics();
  focus.onclick=()=>{S.focusEnabled=!S.focusEnabled;labelOptics(saveFocus(S.focusEnabled))};
  q.onclick=()=>{
   S.quality=S.quality==='Auto'?'High':S.quality==='High'?'Eco':'Auto';
   save();S.resize();labelOptics()
  };
  $('#editKitty').onclick=()=>S.creator();
  $('#showMap').onclick=()=>menu(mapFor(S));$('#home').onclick=home;$('#reset').onclick=()=>menu('shelf');
  $('#sound').onclick=()=>{S.sound=!S.sound;save();$('#sound').textContent=sound();if(S.sound){startAudio();playSound('boop')}else beachSound()}
 }
 const nodes=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
 while(nodes.nextNode())if(!nodes.currentNode.parentElement.closest('#slots'))nodes.currentNode.nodeValue=nodes.currentNode.nodeValue.replaceAll('Miso',()=>S.look.name);
 $('#close').onclick=()=>menu('');if($('#resume'))$('#resume').onclick=()=>menu('')
}
