import {PI,cos,sin,group,shade,town,scene,orb,wall,clamp,box,painted,plane,T} from './engine.js';
import {moving} from './motion.js';
import {fishBasket,hoop,pin,sardine,trim} from './port-props.js';
import {fishMark} from './borgo.js';
import {activeDelivery} from './express.js';
import {poseTime} from './animation.js';

const oak=0x80462a,straw=0xe9ae61,ice=0xfff3c8,teal=0x167884,cherry=0xe24432;
let art;
function lemon(g,x,y,z){
 orb(g,0xffc111,x,y,z,.132,.088,.081,10).rotation.z=.355;
 orb(g,0x529642,x+.071,y+.094,z,.087,.046,.058,8).rotation.z=.71
}
function boxOfFish(g){
 trim(g,straw,0,-.038,0,1.341,.119,.669);
 for(const k of [-1,1]){
  trim(g,oak,0,.052,.302*k,1.35,.222,.066);
  trim(g,oak,.642*k,.052,0,.067,.226,.579)
 }
 for(let j=0;j<6;j++)sardine(g,.19*(j-2.5),.131+.011*(j%2),0,1.22+.174*sin(7*j),.473)
}
function blackboard(){
 // One painted square at the café, with embossed details around the frame.
 const x=3.297,z=-3.91,angle=-1.368;
 const g=group(town,x,0,z,angle,'wood');
 for(const s of [-1,1])trim(g,oak,s*.591,.785,0,.136,1.569,.161).rotation.z=-s*.089;
 trim(g,oak,0,1.226,.063,1.541,1.704,.169);
 trim(g,0x1d4b47,0,1.226,.149,1.39,1.548,.057);
 fishMark(g,0,1.777,.212,ice,.904);
 wall(x-.048,z,.559,1.522,2.081);
 const sheet=painted(512,(c,n,h)=>{
  c.fillStyle='#1d4b47';c.fillRect(0,0,n,h);c.textAlign='center';
  for(const [i,title] of ['Sardine','Espresso'].entries()){
   const y=i*368;
   c.fillStyle='#ffefd3';c.font='italic 108px Georgia';c.fillText(title,256,y+128,473);
   c.fillStyle='#f8d360';c.font='bold 76px Georgia';c.fillText(i?'e torta':'al limone',256,y+224,459);
   c.beginPath();c.moveTo(63,y+294);c.quadraticCurveTo(256,y+276,453,y+304);c.lineWidth=8;c.strokeStyle='#f8a793';c.stroke()
  }
 },736);
 sheet.repeat.y=.5;
 const face=plane(scene,new T.MeshLambertMaterial({map:sheet}),x+.191*sin(angle),1.034,z+.191*cos(angle),1.244,.899);
 face.rotation.y=angle;
 return face
}
export function buildCart(){
 const cart=group(moving,0,0,0,0,'wood');
 const wheels=[],frame=group(cart);
 trim(frame,teal,0,.431,.131,1.588,.176,2.342);
 trim(frame,straw,0,.506,.131,1.596,.076,2.369);
 const load=group(frame,0,.639,1.027);
 boxOfFish(load);
 const basket=fishBasket(frame,0,.524,-.172,.871,.903,true);
 basket.scale.z=1.042;
 for(const k of [-1,1]){
  const wheel=group(cart,k*.91,.373,-.024);
  const tyre=hoop(wheel,oak,0,0,0,1.307);tyre.rotation.set(0,PI/2,0);
  for(let j=0;j<4;j++)trim(wheel,straw,0,0,0,.081,.628,.055).rotation.x=j*PI/4;
  orb(wheel,teal,0,0,0,.142,.117,.117);
  orb(wheel,ice,.096*k,0,0,.062);
  wheels.push(wheel);
  trim(frame,oak,k*.424,.721,-1.127,.093,1.252,.109).rotation.x=-.576;
  trim(frame,cherry,k*.424,1.237,-1.56,.119,.138,.422).rotation.x=.162;
  pin(frame,oak,k*.452,.308,.896,.055,.314);
  orb(frame,teal,k*.452,.132,.896,.084,.137,.131,8)
 }
 trim(frame,oak,0,1.237,-1.489,.975,.087,.122);
 const shadow=shade(scene,0,0,2.726,3.691);
 const market=group(moving,-20.217,1.106,1.53,0,'wood');
 boxOfFish(market);
 const garnish=group(market);
 for(let i=0;i<3;i++)lemon(garnish,.281*(i-1),.173,.411);
 const plate=group(moving,4.564,1.009,-1.46,0,'glaze');
 orb(plate,ice,0,0,0,.274,.038,.248,12);
 for(const side of [-1,1])sardine(plate,0,.054,.074*side,.084,.379);
 lemon(plate,.177,.069,.071);
 art={cart,wheels,frame,load,shadow,market,garnish,plate,face:blackboard()}
}
export function cartArt(S,t){
 const c=S.port.cart,{cart,wheels,frame,load,shadow,market,garnish,plate,face}=art;
 const eye=S.cat,atMarket=Math.hypot(eye.x+20,eye.z-1.5)<29;
 const close=Math.hypot(eye.x-c.x,eye.z-c.z)<31;
 cart.visible=shadow.visible=close;
 if(close){
  cart.position.set(c.x,0,c.z);cart.rotation.y=c.angle;
  shadow.position.set(c.x,.026,c.z);shadow.rotation.z=c.angle;
  for(const wheel of wheels)wheel.rotation.x=c.roll;
  const pose=poseTime(t,S.stopMotion,22);
  frame.position.y=.015*sin(12.35*pose)*clamp(c.speed,0,1);
  frame.rotation.z=.011*cos(7.86*pose)*clamp(c.speed,0,1);
  load.visible=c.loaded
 }
 const caught=activeDelivery(S),lunch=caught&&S.hour>=11.75&&S.hour<15.25;
 market.visible=atMarket&&caught&&S.hour<18.58;
 garnish.visible=S.hour>=9.22;
 plate.visible=lunch&&S.customers[0].active&&S.customers[0].sit>.89;
 S.customers[0].lunch=plate.visible;
 face.visible=Math.hypot(eye.x-face.position.x,eye.z-face.position.z)<19;
 face.material.map.offset.y=lunch?.5:0
}
