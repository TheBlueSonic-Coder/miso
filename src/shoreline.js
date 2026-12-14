import {town,group,overheadGroup,wall,mesh,geo,orb,cyl,line,ring,shade,TAU,PI,cos,sin,clamp} from './engine.js';
import {moving} from './motion.js';
import {hull} from './harbour.js';
import {cord} from './sculpt.js';
import {rolled,leaf,bloom} from './mould.js';
import {starfish,shell,basket} from './lido.js';
import {terrain,shoreDistance,rockPools,netSpot,dinghy} from './shore.js';
import {lantern,halo} from './summer.js';

const milk=0xffedc4,wood=0x985035,rope=0xe8b26b,blue=0x1b8597;
const clays=[0xd39164,0xedb781,0xd89e75,0xf4c491,0xc58365];
const shoal=[];
let boatCover;
export const boatVisible=()=>!boatCover?.hidden;
export function underHull(x,z){
 return Math.abs(x-dinghy.x)<1.96&&Math.abs(z-dinghy.z)<1.139
}
function shelter(){
 // An overturned fishing boat on two timber trestles. Share the shape
 // and the rolled gunwale of the boats bobbing beyond the harbour.
 const {x,z}=dinghy,y=terrain(x,z);
 const p=group(town,x,y,z,0,'wood');
 const roof=overheadGroup(p,.042);boatCover=roof.userData.sightline;
 const boat=group(roof,0,2.276,0);boat.rotation.x=PI;boat.scale.set(1.034,1.028,1.237);
 mesh(boat,geo('boat-shell',()=>hull(false)),0x2173a1,0,0,0);
 mesh(boat,geo('boat-rail',()=>hull(true)),0xf5ae62,0,0,0);
 cord(boat,'keel',0x88472d,[[-2.247,.187,0],[-1.84,-.013,0],[-.21,-.254,0],[1.66,-.036,0],[2.25,.237,0]],.077,21,8);
 for(const s of [-1,1]){
  const side=group(boat);side.scale.z=s;
  const stripe=Array.from({length:27},(_,i)=>{
   const u=(i-13)/13.07,w=(1-.153*u)*Math.pow(1-u*u,.635);
   return [2.148*u,.15+.235*u*u+.043*u,.887*w]
  });
  cord(side,'tidemark',milk,stripe,.052,36,7);
  const post=group(p,s*1.712,0,0);
  rolled(p,wood,s*1.71,1.477,0,.284,.222,1.736,.079);
  for(const offset of [-1,1]){
   const a=offset*.631;
   rolled(post,wood,0,.713,a,.219,1.527,.245,.085).rotation.x=-offset*.153;
   wall(x+1.712*s,z+a,.227,.294,1.134,-.45,'trestle');
   for(let i=0;i<3;i++)ring(post,rope,0,1.095+i*.069,a-.065*offset,.171,.044,13)
  }
  rolled(post,0xc57a42,0,.449,0,.152,.156,1.548,.057)
 }
 shade(p,0,0,6.084,3.492);shade(p,0,0,4.581,2.916,.019);
 const bed=group(p,0,.035,.018,0,'fabric');
 rolled(bed,0x278c9d,0,0,0,2.86,.077,1.55,.037);
 for(let s of [-1,1])rolled(bed,milk,s*1.18,.043,0,.116,.024,1.504,.012);
 for(let i=0;i<5;i++)ring(p,rope,1.91,.057+.073*i,.97,.312,.056,17);
 const oar=group(p,-1.374,.796,.764);oar.rotation.z=-.607;
 cyl(oar,rope,0,0,0,.052,.051,1.916,10);
 rolled(oar,0x117d91,0,-.716,0,.348,.612,.107,.051)
}

function beachRock(p,x,y,z,r,h,d,i){
 const g=group(p,x,y,z,sin(i*11)*.466,'plaster');
 const b=orb(g,clays[Math.abs(i)%clays.length],0,0,0,r,h,d,12);
 b.rotation.z=.207*sin(i*3.63);b.rotation.x=.103*cos(7*i);
 if(i%3===1){
  const band=orb(g,0xf6d7a4,0,.17*h,0,r*1.024,h*.179,d*1.028,10);
  band.rotation.copy(b.rotation)
 }
 return g
}
function tuft(p,x,y,z,r){
 for(let i=0;i<6;i++){
  const a=i*2.4;
  const blade=leaf(p,[0x619353,0x528847,0xadc13e][i%3],x+.18*r*cos(a),y+r*.34,z+.129*r*sin(a),.55*r,.72*sin(a));
  blade.rotation.x=.48*cos(a);blade.scale.x*=.54
 }
}
function pool(x,z,r,index){
 const y=terrain(x,z);
 const g=group(town,x,y,z,0,'glaze');
 // A low shelf keeps the fish and the water level on a shallow slope.
 orb(g,0xb57357,0,-.126,0,r*1.089,.246,r*.851,16);
 orb(g,0x097988,0,.053,0,r*.952,.089,r*.694,18);
 orb(g,0x22c3bf,0,.099,0,r*.811,.052,r*.59,18);
 shade(g,0,0,r*2.91,r*2.33);
 for(let i=0;i<14;i++){
  const a=i*TAU/14,q=.97+.058*sin(2.7*i);
  const dx=q*r*cos(a),dz=q*r*.77*sin(a),h=.154+.105*(1+sin(i*15.34));
  const stone=beachRock(g,dx,.032,dz,.308*r,h,.216*r,i+index);
  stone.rotation.y=-a+PI/2;
  if(i===4)starfish(g,dx,h+.051,dz,.183,.48).rotation.x=-PI/2;
  if(i===13||i===8)tuft(g,dx,.073,dz,.414)
 }
 for(let j=0;j<2;j++){
  const a=group(g,0,.151,0,j*PI);
  cord(a,'foam-loop',0xa0eee0,[[-.512,0,0],[-.36,.003,.177],[-.179,0,.197]],.018,7,5).scale.setScalar(r*(.69+.19*j))
 }
 const water=wall(x,z,r*1.62,1.094*r,y+.148,y-.449,'pool');
 water.surface=(x0,z0)=>Math.max(terrain(x0,z0),y+.148);
 const fish=group(moving,0,0,0,0,'glaze');
 for(let i=0;i<3;i++){
  const body=group(fish,0,0,0);
  const colour=[0xff8226,0xffea88,0x308bbe][i];
  orb(body,colour,0,0,0,.093,.059,.193,10);
  for(const s of [-1,1]){
   orb(body,colour,.038*s,0,.192,.055,.029,.112,8).rotation.y=s*.426;
   orb(body,0x432f32,.046*s,.041,-.091,.016,.018,.018,6)
  }
  if(index)body.scale.setScalar(.71)
 }
 shoal.push({x,y:y+.182,z,r,fish,alarm:0})
}
export function ripplePool(index){shoal[index].alarm=1.41}
export function rockLife(dt,t,cat){
 for(const a of shoal){
  const {x,y,z,r,fish}=a;
  a.alarm=Math.max(0,a.alarm-dt);
  fish.visible=(x-cat.x)**2+(z-cat.z)**2<17*17;
  if(!fish.visible)continue;
  const flash=clamp(a.alarm,0,1);
  for(let i=0;i<fish.children.length;i++){
   const f=fish.children[i],angle=t*(.61+.123*i)+i*2.1-1.71*a.alarm*a.alarm;
   const rr=r*(.29+.078*i+.083*sin(t*1.46+i)+.159*flash);
   f.position.set(x+rr*cos(angle),y+.004*sin(t*6+i),z+.647*rr*sin(angle));
   f.rotation.y=PI-angle+.177*sin(9*t+i)
  }
 }
}

function shallows(){
 // Slumped outcrops frame an open stretch of sand in the middle.
 for(const [x,z,r,id] of [[9.28,42.318,1.19,0],[10.612,45.23,.79,3],[13.976,51.193,.81,6],
  [16.086,51.036,.438,2],[30.8,49.31,.532,4],[34.646,51.19,1.11,7],
  [38.34,51.85,1.055,8],[41.83,48.48,.99,1],[41.644,41.69,.873,6],
  [40.25,35.3,.79,4],[42.04,29.72,.99,1],[38.61,25.024,.896,4],[35.51,22.96,.89,2]]){
  const y=terrain(x,z);
  const p=group(town,x,y,z);
  beachRock(p,0,.124,0,r,.631*r,.874*r,id);
  for(let s of [-1,1])beachRock(p,.839*r*s,-.033,.371*r,.618*r,.416*r,.459*r,id+s);
  if(id%2===0)starfish(p,r*.174,.673*r,.291*r,.196*r,id).rotation.x=-1.049;
  if(id%3===0)tuft(p,.416*r,0,-.61*r,.613);
  if(shoreDistance(x,z)>.18)wall(x,z,r*1.78,r*1.23,y+.589*r,y-.62,'boulder')
 }
 for(let i=0;i<191;i++){
  const x=9+(i*1.397)%33,z=x<34?40.1+(i*7.781)%11.3:24.4+(i*5.363)%26;
  if(shoreDistance(x,z)<.41||Math.abs(x-21)<4.5&&z<42.4||Math.abs(x-12.4)<1.9&&z<41.6)continue;
  const y=terrain(x,z),r=.041+.032*cos(i*17);
  if(i%6===0)shell(town,x,y+.026,z,.095+.021*sin(i),i,[0xffc596,0xff8874,0xfff8da][i/6%3]);
  else orb(town,[0xffda8e,0xffeab4,0xda8357,0xbe8256][i%4],x,y+.011,z,r,.02+r*.39,r*1.47,6).rotation.y=i;
  if(i%11===0)starfish(town,x,y+.026,z,.103,i).rotation.x=-PI/2
 }
 // Small drifts of sea pinks at the foot of the quay.
 for(let i=0;i<9;i++){
  const x=34.43+.041*sin(i),z=28.869+i*1.184;
  tuft(town,x,-.367,z,.64+.19*sin(i*4));
  for(let k=-1;k<2;k++)bloom(town,k===0?0xffba35:0xf75d6c,x+.103,.089+.132*sin(i*3+k),z+.157*k,.097,i)
 }
}
function fishingCorner(){
 const {x,z}=netSpot;
 const g=group(town,x,terrain(x,z),z,PI/2,'wood');
 // Loops of mended cotton pulled across the frame, hung with orange corks.
 for(let s of [-1,1]){
  cyl(g,wood,s*.974,.786,0,.074,.099,1.74,10);
  for(let k=0;k<3;k++)ring(g,rope,s*.974,1.32+k*.062,0,.094,.034,10)
 }
 wall(x,z,.236,2.029,1.164,-.46,'nets');
 for(let s of [-1,1])for(let k=0;k<12;k++){
  const a=-.964+k*.175;
  const b=clamp(a+s*.616,-.975,.975);
  line(g,0x407b70,[a,1.414,.018],[b,.432,.076],.014,.014,5)
 }
 line(g,rope,[-.98,1.423,0],[.98,1.423,0],.033);
 for(let j=-3;j<=3;j++)orb(g,j%2?0xf96c3f:milk,j*.279,1.41,.028,.102,.119,.114,8);
 for(let j=0;j<4;j++)ring(g,rope,.78,.053+j*.077,.413,.239,.051,16);
 shade(g,0,0,2.92,1);
 basket(g,-.841,.013,.42,.651)
}
function promenade(){
 for(let i=0;i<16;i++){
  const x=36.836+.228*sin(i*.496),z=28.29+i*.781;
  const y=terrain(x,z);
  rolled(town,[0xe6aa63,0xe8ae75,0xf3c082][i%3],x,y-.028,z,2.016,.093,.724,.039).rotation.y=.036*sin(i*1.37);
  for(let s of [-1,1])orb(town,0x925b3c,x+s*.783,y+.016,z,.038,.016,.039,6);
  if(i%5===1||i===15){
   const x0=34.455,z0=z+.295;
   cyl(town,wood,x0,.77,z0,.098,.115,2.302,12);
   orb(town,lantern,x0,2.045,z0,.213,.286,.21,12);
   ring(town,blue,x0,2.292,z0,.129,.045,13);
   halo(x0,2.067,z0,1.78,3.57)
  }
 }
}
export function buildShoreline(){
 shelter();rockPools.forEach(([x,z,r],i)=>pool(x,z,r,i));shallows();fishingCorner();promenade()
}
