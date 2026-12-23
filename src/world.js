import {buildBeach} from './beach.js';
import {buildCourtyard} from './courtyard.js';
import {buildBorgo} from './borgo.js';
import {buildPortProps} from './port-props.js';
import {clotheslines} from './breeze.js';
import {buildCart} from './fish-cart.js';
import {buildings} from './engine.js';
import {moving} from './motion.js';
import {T,town,scene,mainland,mesh,orb,cyl,ring,group,box,PI,TAU,cos,sin,R,rng,pick,wall,shade,blockShade,spot,geo,batch} from './engine.js';
import {house,bench,lamp,flags,market,cafe,pot} from './village.js';
import {horizon,scenery,paving,coastTick} from './coast.js';
import {garden,lemon,cypress} from './orchard.js';
import {roofDetails} from './roofs.js';
import {delivery,piazzaBox} from './curiosity.js';
import {evening,archLamp} from './summer.js';
const cream=0xfff0cc,blue=0x227eb6,sea=0x0f929b,red=0xee5247;
const waterDrops=[],petals=[];
let blades;
function scratchPost(x,z,accent){
 const p=group(town,x,0,z);
 shade(p,0,0,1.78);wall(x,z,.52,.52,1.65);
 spot(x,z,2.02,'Scratch the post','scratch');
 // Wind one continuous strand around the post. Tilting a stack of rings
 // used to bury half of the rope in the wooden core from the side.
 mesh(p,geo('scratch-base',()=>thrown([[0,.003],[.522,.002],[.576,.026],[.58,.081],[.555,.12],[.473,.136],[0,.134]],24)),accent,0,0,0);
 mesh(p,geo('scratch-pad',()=>thrown([[0,.096],[.456,.103],[.516,.125],[.502,.151],[.419,.165],[0,.16]],22)),cream,0,0,0);
 cyl(p,0x94542d,0,.861,0,.205,.213,1.436,14);
 const rope=group(p,0,0,0,0,'fabric');
 const coil=geo('sisal',()=>{
  const path=Array.from({length:205},(_,i)=>{
   const t=i*TAU/12,r=.218-.022*(Math.abs(i-102)/102)**22;
   return [r*sin(t),.196+i*.00643+.007*sin(3*t),r*cos(t)]
  });
  return cordGeometry(path,u=>.046+.003*sin(221*u),204,6)
 });
 mesh(rope,coil,0xf4c781,0,0,0);
 mesh(p,geo('scratch-top',()=>thrown([[0,1.491],[.265,1.505],[.311,1.526],[.323,1.577],[.315,1.628],[.258,1.656],[0,1.658]],18)),accent,0,0,0);
 ring(p,cream,.014,1.582,0,.327,.021,24);
 yarn(p,0,1.823,0,.176)
}
import {slab,rolled,flowerpot,leaf,bloom} from './mould.js';
import {cord,cordGeometry,thrown} from './sculpt.js';
import {yarn,yarnPot} from './set-pieces.js';
function fountain(x,z){
 const p=group(town,x,0,z,0,'glaze');shade(p,0,0,7.12);wall(x,z,3.86,3.86,.808);wall(x,z,1.2,1.2,2.21);
 spot(x,z,3.25,'Splash in the fountain','water');
 const stone=0xfedda8;
 const plinth=geo('fountain-plinth',()=>thrown([[0,.018],[2.14,.025],[2.206,.084],[2.192,.192],[2.144,.239],[2.12,.451],[1.943,.542],[1.913,.632]],48));
 mesh(p,plinth,stone,0,0,0);
 cyl(p,0x167e89,0,.489,0,2.151,2.134,.157,48);
 for(let j=0;j<38;j++){
  const a=TAU*j/38;
  slab(p,cream,2.062*sin(a),.69+.011*sin(5*a),2.062*cos(a),.377,.236,.443,.092).rotation.y=a;
  slab(p,j%2?0xfab448:0x73e6d5,2.154*sin(a),.497,2.154*cos(a),.114,.114,.058,.026).rotation.set(0,a,PI/4,'YXZ')
 }
 cyl(p,0x36d6e5,0,.62,0,1.91,1.942,.082,48);
 mesh(p,geo('fountain-bowl',()=>thrown([[.621,.556],[.602,.754],[.347,.889],[.251,1.19],[.292,1.438],[.438,1.497],[.838,1.63],[1.031,1.841],[1.129,1.875],[1.134,1.945],[1.063,2.004],[.976,1.951],[.932,1.866]],32)),cream,0,0,0);
 ring(p,0x318c9a,0,1.788,0,.989,.052);
 cyl(p,0x35cae4,0,1.917,0,1,1,.06,28);cyl(p,stone,0,2.193,0,.213,.38,.443);
 orb(p,cream,0,2.47,0,.247);
 const stream=new T.MeshLambertMaterial({color:0x75f1f5,emissive:0x083d3e,transparent:true,opacity:.86});
 const drops=group(moving,0,0,0,0,'glass');
 p.userData.finish='glass';
 for(let j=0;j<12;j++){
  let a=j*PI/6;
  const low=cord(p,'spill',stream,[[0,1.928,.954],[0,2.047,1.134],[0,1.978,1.281],[0,1.526,1.423],[0,.641,1.568]],u=>.077-.019*sin(PI*u),14,8);
  low.rotation.y=a;low.castShadow=false;
  for(let i=0;i<2;i++)waterDrops.push([orb(drops,0xb9fbff,0,0,0,.051,.092,.051,6),x,z,a,i]);
  if(j%2===0){
   const high=cord(p,'jet',stream,[[0,2.61,.024],[0,3.038,.171],[0,3.121,.327],[0,2.923,.501],[0,1.921,.731]],u=>.075-.023*sin(PI*u),14,8);
   high.rotation.y=a;high.castShadow=false
  }
 }
}
function windmill(x,z){
 const g=group(town,x,0,z);wall(x,z,4.6,4.6,11);shade(g,0,0,10);
 cyl(g,cream,0,4.55,0,2.04,2.785,9.1,24);cyl(g,0xc75131,0,10.35,0,.09,2.41,2.87,24);
 cyl(g,sea,0,.33,0,2.78,2.836,.642,32);
 // Follow the taper of the mill so the skirt cannot cut into the door.
 const door=group(g,0,1.472,-2.723,PI,'wood');door.rotation.order='YXZ';door.rotation.x=-.081;
 slab(door,cream,0,0,0,1.692,3.046,.212,.104,1);
 slab(door,blue,0,-.054,.093,1.474,2.903,.16,.077,2);
 for(const k of [-1,1])rolled(door,0x196da2,0,k*.834,.179,1.422,.134,.083,.041);
 orb(door,0xffb448,.492,-.22,.21,.073);
 blades=group(moving,x,7.39,z-2.5);
 for(let i=0;i<6;i++){
  const p=group(blades);p.rotation.z=i*PI/3;
  slab(p,0x855637,0,2.774,0,.116,5.537,.157,.057);
  slab(p,cream,.519,3.651,.032,1.018,3.542,.106,.051,1);
  for(let j=0;j<3;j++)slab(p,0xba7f4c,.452,2+j*1.647,-.041,1.125,.097,.103,.047);
 }
 orb(blades,red,0,0,0,.47);spot(x,z-2.98,2.18,'Listen to the wind','mill')
}
function terrace(x,z){
 const g=group(town,x,0,z,0,'plaster'),stone=0xf6d09b;
 slab(g,0xffdfa9,0,1.193,0,10,2.395,7,.181,4);
 slab(g,cream,0,2.375,0,10.2,.258,7.2,.12,2);
 wall(x,z,10.2,7.2,2.506);
 // Key the treads into a plaster core. Stagger the joints and let the
 // rounded front lip overlap each riser without changing the walk surface.
 const steps=group(g,0,0,0,0,'paving');
 for(let j=0;j<10;j++){
  const h=(10-j)*.237,u=-3.812-j*.47;
  slab(g,stone,0,(h-.117)*.5,u+.04,2.951,1,.504,.056).scale.y=h-.117;
  const join=.48*sin(2.71*j+.4);
  for(const side of [-1,1]){
   const width=1.533-side*join,colour=(j+side)%3?0xffedc5:0xffdfab;
   const tread=rolled(steps,colour,join+side*width*.5,h-.094,u-.009,1.53,.189,.537,.088,3);
   tread.scale.x=width/1.53;
   tread.rotation.y=(side===1?PI:0)+.009*sin(3*j+side)
  }
  wall(x,z+u,3,.48,h)
 }
 for(const side of [-1,1]){
  slab(g,0xffdfa9,4.836*side,2.757,0,.29,.741,7,.118,1);
  slab(g,cream,4.836*side,3.118,0,.391,.154,7.117,.074,1);
  wall(x+4.836*side,z,.29,7,3.195);
  const p=group(g,side*3.74,2.505,-2.346);pot(p,0,0,1.26,true);
 }
 slab(g,0xffdfa9,0,2.711,3.35,9.618,.644,.31,.125,1);
 slab(g,cream,0,3.027,3.35,9.638,.145,.418,.068,2);
 wall(x,z+3.35,9.61,.32,3.097)
}
function crate(x,z,s=1,y=0){
 const a=group(town,x,y,z,0,'wood');a.scale.setScalar(s);
 wall(x,z,1.28*s,1.211*s,y+1.104*s);
 if(!y)blockShade(a,0,0,1.41,1.35);
 // Recessed dark timber shows in the seams. All four faces now have
 // boards, with pressure marks, separate corner battens and a boarded lid.
 slab(a,0x864329,0,.53,0,1.128,1.01,1.076,.082);
 for(let k=0;k<4;k++){
  const side=group(a,0,0,0,k*PI/2),edge=k%2?.574:.545;
  for(let j=0;j<3;j++){
   const plank=rolled(side,[0xcc8147,0xe29b57,0xd68b4b][(k+j)%3],0,.175+.335*j,edge,1.156,.333,.11,.053);
   if(k%2)plank.scale.x=.95;
   plank.rotation.z=.014*sin(k+j*4);
   if(j%2)plank.rotation.y=PI
  }
  if(k%2){
   slab(side,0xab5e35,0,.5,.631,1.069,.145,.069,.034).rotation.z=.649;
   for(const sign of [-1,1])orb(side,0x703c28,.34*sign,.5+.26*sign,.665,.03,.031,.012,8)
  }
  const board=rolled(a,k%2?0xdd9651:0xeaa561,0,1.029,(k-1.5)*.302,1.223,.149,.305,.071);
  board.rotation.y=k%2?PI-.008:.007
 }
 for(const i of [-1,1])for(const k of [-1,1]){
  slab(a,0xa65e38,.558*k,.529,i*.554,.166,1.06,.157,.072).rotation.z=.011*i;
  for(const h of [.145,.89])orb(a,0x653827,.557*k,h,i*.633,.034,.034,.015,8)
 }
}
function quay(){
 for(let a of [-1,1])for(let j=0;j<6;j++){
  const x=a*(2.3*j+1.15);
  if(x>9.4||x< -12.5)continue;
  slab(town,cream,x,.258,-15.54,2.292,.528,.563,.103,2);
  slab(town,0xfff7de,x,.55,-15.54,2.298,.179,.663,.087,1);
  wall(x,-15.54,2.29,.568,.638)
 }
 for(let j of [-1,1]){
  lamp(j*7.141,-14.656);pot(town,j*6.465,-14.466,1.29);
 }
 // Leave the end of the seat and its nap point clear of the crate stack.
 for(let x of [-30,-15.94,19,28])bench(x,-14.43);
 crate(-19.53,-14.17);crate(-18.16,-14.02,1.14);crate(-19.48,-14.15,.81,1.104);crate(9.21,-13.37,.91);
 spot(12,-23.84,2.057,'Watch the fish','fish');spot(-22,-25.818,2.124,'Watch the fish','fish')
}
export const fishData=[[-1.64,3.24,0],[12,-23.15,0],[-19.48,-14.18,2.001],[-22,-25,0],[-26.8,4.65,0],[26.2,-5.75,0],[38,12,0],[-38,23,0],[-15,24,2.51],[18.7,24.5,0],[2.7,31.48,0],[27.5,35.37,0]];
export const catData=[
 ['Luna',1.95,5.84,'Race you to the fountain!'],
 ['Olive',24.75,-1.7,'I nap under the lemon trees.'],
 ['Pip',-21.74,-10.2,'The best fish are by the boats.'],
 ['Fig',-22.96,20.54,'Want to climb the steps with me?'],
 ['Sunny',9.74,30.8,'Catch the wind with me!'],
 ['Faro',30.59,-63.51,'A little quieter… I can hear the sea.']
];
import {buildResidents} from './residents.js';
import {createPeople} from './neighbours.js';
export function buildTown(people=createPeople(),customers=[],visitors=[],walkers=[],regions=false){
 const pavingMap=paving();scenery();quay();delivery(town,piazzaBox);
 // The seafront piazza and its cafés.
 house(-9.14,9.43,7.52,8.2,PI/2,0xffe3aa,blue,'',7.63,'arch');
 house(-9.54,1.982,7.27,8.38,PI/2,0xfff5de,sea,'',6.939,true);
 house(-10.44,-7.272,7.664,7.491,.0,0xffbf8b,blue,'',6.8,true);
 house(9.625,10.728,6.622,8.854,-PI/2,0xffc49d,sea,'',7.52,true);
 house(10.15,2.576,8.018,8.23,-PI/2,0xfff1ca,blue,'Caffè Sole',7.59);
 house(11.52,-7.93,7.343,6.241,0,0xfff9e9,blue,'',6.423,true);
 // Leave the blue door and its approach clear of the terrace chairs.
 cafe(4.562,-1.06,undefined,true);cafe(4.557,-4.32,0xfba927);
 const entry=group(town,5.61,0,.216,-PI/2);
 box(entry,0x167778,0,.035,.76,1.94,.06,1.12,.08);
 for(const edge of [-.78,.78])box(entry,0xffda80,edge,.067,.76,.052,.01,1.06);
 slab(entry,0x774124,0,1.65,.017,1.19,.698,.134,.066);
 slab(entry,0xffdc83,0,1.65,.089,1.06,.578,.089,.044);
 orb(entry,0xae4323,0,1.573,.148,.18,.118,.048);
 for(let i=0;i<4;i++)orb(entry,0xaf3931,(i-1.5)*.132,1.699+.083*sin(i*PI/3),.146,.064,.079,.037);
 fountain(-3.06,-3.282);
 flags(-5.57,3.48,6.25,3.18,5.842,1.432,18);
 flags(-7.23,-8.44,8.66,-7.73,5.814,1.173,23);
 // Keep the yarn clear of the climbing trellis at z=8.67 and the box exit.
 yarnPot(town,-4.257,10.048);shade(town,-4.257,10.048,1.723);wall(-4.257,10.048,.936,.936,1.175);
 const doorstep=group(town,5.525,0,1.323,0,'roof');
 flowerpot(doorstep,0xcf5b35,0,0,0,.883);shade(doorstep,0,0,1.161);
 for(let i=0;i<9;i++){
  const t=i*2.39;
  leaf(doorstep,0x66983d,.162*sin(t),.722,.168*cos(t),.337,.857*sin(t)).rotation.y=t;
  if(i%2===0)bloom(doorstep,0xe63262,.195*sin(t),.923+.061*sin(3*t),.19*cos(t),.143,t).rotation.y=t
 }
 wall(5.525,1.323,.515,.515,.824);
 // Leave room for a cat's head under the paw sign. Only the plaster
 // wall behind the doormat should shorten the camera arm.
 wall(5.376,.271,1.732,1.76,2.85).clearsView=true;
 for(let j=0;j<26;j++){
  const x=(j%2?1:-1)*(2.502+2.168*(.5+.5*cos(2.278*j))),z=4.35+3.47*(1+sin(j*7.3));
  orb(town,j%3?0xd8275d:0xff6c91,x,.035,z,.096,.023,.068,8).rotation.y=j*2.31
 }
 lamp(archLamp.x,archLamp.z,archLamp.height);pot(town,-4.36,-.65,1.064);pot(town,-4.828,6.927,1.6,false);
 pot(town,4.743,8.364,1.323);pot(town,4.02,8.028,.714,false);pot(town,4.85,6.584,1.115);
 bench(-4.54,4.112,PI/2);lemon(-5.489,-7.7,1.01);
 cypress(-6.2,-10.877,1.337);lemon(6.41,-8.264,1.055);cypress(7.06,-10.617,1.36);
 lamp(5.53,6.642);
 // Western produce market.
 house(-20.36,-5.46,6.877,7.236,0,0xffe2a7,sea,'Mercato',7.641);
 house(-29.248,-5.69,6.732,8.357,0,0xfff3db,blue,'',6.798,true);
 house(-29.485,10.25,7.967,6.612,PI/2,0xffc099,sea,'',7.584,true);
 market(-18.86,1.52,0,red);market(-29,2.05,0,0xf39b22);market(-16.21,7.99,-PI/2,sea);
 flags(-30,7.19,-11.5,8.2,4.766,1.316,27);lemon(-23.79,4.727,1.17,true);bench(-21.209,9.995,PI);lamp(-26.1,12.67);
 crate(-25.136,-11.277);crate(-26.589,-11.367);crate(-26.495,-11.39,.82,1.109);
 // Lemon grove and east jetty.
 house(19.617,7.233,7.898,6.482,0,0xffdb90,sea,'Limone',7.87);
 house(29.023,6.877,6.138,6.425,PI,0xfff9ea,blue,'',6.74,true);
 for(let x of [19.737,29.69]){
  garden(x,-4.682,6.344,12.792);
  for(let z of [-8.61,-3.25,.28])lemon(x+R(-1.97,1.872),z,R(.816,1.272));
 }
 bench(26.754,-3.611,-PI/2);bench(22.77,-8.14,PI/2);lamp(23.74,2.52);
 // Southern lanes, terrace, village green and mill.
 house(-7.429,20.829,6.403,7.455,PI,0xffca97,blue,'',6.798,true);
 house(7.877,20.861,6.3,7.492,PI,0xfff9e5,sea,'',6.791,true);
 flags(-6.5,18.86,6.78,19.44,5.625,2.08,19);
 lamp(-3.62,17.829);lamp(3.716,24.714);bench(5.085,15.984,PI);
 terrace(-16.438,24.246);
 house(-28.167,19.176,7.31,5.823,0,0xffe296,blue,'',6.876);
 house(-27.233,31.38,7.65,7.516,PI,0xfff1ce,sea,'',7.142,true);
 house(-14.145,34.269,8.215,6.996,PI,0xffc1a1,blue,'',6.845,true);
 garden(-5.797,33.183,5.858,9.676);lemon(-5.44,31.27,1.301);cypress(-7.443,36.253,1.56);
 windmill(3.686,35.938);cypress(7.373,37,1.46);cypress(.246,35.83,1.083);
 house(17.246,18.63,7.077,6.66,PI,0xffc4a2,sea,'',7.634,true);
 house(28.765,20.97,6.92,7.487,-PI/2,0xffe3ab,blue,'',7.331);
 garden(22.78,32.746,19.651,10.526);
 for(let [x,z] of [[29,32],[17.72,31.59],[23.48,36.609],[15.03,35.471]])lemon(x,z,1.37);
 bench(23.476,28.977,PI);bench(10.171,34.209,PI);cafe(23.521,18.601,sea);cafe(-19.59,12.754,0xfaba27);
 for(let [x,z] of [[-24.696,17.54],[-24.649,25.418],[-12.761,16.126],[14.33,24.787],[28.84,11.291],[-3.95,26.85],[5.741,27.013]])cypress(x,z,1.29);
 for(let i=0;i<136;i++){
  let x=R(-5.027,5.216),z=R(-13,14);
  if(Math.abs(x)<2.75&&rng()<.74)continue;
  const a=orb(town,pick([0xed7292,0xff9780,0x9aba44,0xffbb45]),x,.026,z,.064,.013,.037,6);a.rotation.y=rng()*6
 }
 const falling=group(moving,0,0,0,0,'petal');
 for(let i=0;i<40;i++){
  const a=orb(falling,pick([0xff6a91,0xff6a62,0xffb995,0xff477f]),0,0,0,.051,.014,.035,6);
  petals.push([a,R(-6.8,4),R(-10,11),rng()*9])
 }
 scratchPost(-3.76,11.39,sea);scratchPost(-23.74,8.67,red);
 scratchPost(24.62,.08,blue);scratchPost(3.29,28.15,red);
 buildBorgo(pavingMap);buildPortProps(buildings[18]);clotheslines();buildCourtyard(pavingMap);
 roofDetails();evening();buildResidents(people,customers,[...visitors,...walkers]);buildBeach();buildCart();batch(town,scene,regions?mainland:null);batch(horizon)
}
export function worldTick(t){
 coastTick(t);blades.rotation.z=t*.345;
 for(let [m,x,z,a,k] of waterDrops){
  const d=(t*1.497+a+k*.536)%1,r=1.398+d*.367;m.position.set(x+sin(a)*r,.616+sin(d*PI)*.326,z+cos(a)*r)
 }
 for(let [m,x,z,k] of petals){let h=(t*.591+k)%6;m.position.set(x+sin(k+t)*.71+h*.466,6.05-h,z+.522*sin(k+t*.62));m.rotation.set(t*1.9+k,k+t*.83,t+k)}
}
