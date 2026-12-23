import {T,PI,TAU,sin,cos,geo,box,orb,cyl,ring,line,group,mesh,scene,batch,shade} from './engine.js';
import {bloom,leaf,slab} from './mould.js';
import {cord} from './sculpt.js';
import {fishBasket} from './port-props.js';
import {souvenirs} from './memories.js';
const blue=0x2b82d0,ink=0x342443,cream=0xffeecb,coral=0xf56a61;
const thread={wine:0xe34067,mint:0x21b395,lemon:0xffb21f};
export const wool=id=>!!thread[id];
export const radius=id=>wool(id)?.202:id==='plume'||id==='peg'?.073:id==='daisy'?.089:id==='boat'?.167:.134;
// Each treasure has a pivot near its top seam, just below the lower lip.
// Use the same little model for the ground, the basket and the carrying pose.
function sculpt(g,id){
 const r=radius(id);
 if(wool(id)){
  orb(g,thread[id],0,0,0,r,r,r,14);
  for(let k=0;k<9;k++){
   const a=ring(g,k%3?thread[id]:id==='wine'?0xff7688:id==='mint'?0x6cdbac:0xffd357,0,0,0,.195,.016,16);
   a.rotation.set(.38*k,.81+.27*k,-.33*k,'ZXY')
  }
  cord(g,'yarn-end',thread[id],[[.1,0,0],[.206,-.113,0],[.276,-.17,-.076],[.386,-.164,.004]],.014,8)
 }else if(id==='mouse'){
  const dark=0x2266b5;
  orb(g,blue,0,0,0,.233,.137,.138,14);
  orb(g,blue,.152,-.007,0,.137,.103,.11);
  orb(g,coral,.28,-.018,0,.039);
  for(const s of [-1,1]){
   orb(g,blue,.099,.116,.081*s,.081,.103,.061).rotation.z=-.346;
   orb(g,0xff9f9a,.117,.129,.121*s,.048,.066,.031).rotation.z=-.346;
   orb(g,ink,.19,.036,.092*s,.023);
   orb(g,cream,.196,.041,.11*s,.009);
   for(let j=0;j<4;j++)orb(g,cream,-.137+.056*j,.011,.139*s,.018,.007,.008,7)
  }
  cord(g,'mouse-tail',dark,[[-.182,0,.021],[-.271,-.018,.012],[-.315,-.092,-.078],[-.447,-.094,-.145],[-.538,-.06,-.047]],.019,14)
 }else if(id==='shell'||id==='pearl'){
  const shine=id==='pearl';
  for(let j=0;j<9;j++){
   const a=(j-4)*.242,tint=shine?j%2?0xf18c79:0xffb991:j%2?0x38b7b4:0x92e0c6;
   orb(g,tint,sin(a)*.137,.016+cos(a)*.02,.053-cos(a)*.09,.079,.056,.164,10).rotation.y=-a;
  }
  orb(g,cream,0,-.035,.067,.17,.043,.101);
  orb(g,shine?0xfff7d5:0xff8b6f,0,.083,.096,.069)
 }else if(id==='boat'){
  orb(g,0xaf6535,0,-.104,0,.266,.077,.103);
  orb(g,0xe89555,0,-.074,0,.264,.053,.094);
  cyl(g,0x875338,0,.074,0,.014,.02,.338,7);
  const sail=geo('small-sail',()=>{
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute([0,-.043,0,.204,-.043,0,0,.221,0,.071,.044,.042,.071,.044,-.042],3));
   geo.setIndex([0,1,3,1,2,3,2,0,3,1,0,4,2,1,4,0,2,4]);geo.computeVertexNormals();return geo
  });
  mesh(g,sail,cream,0,0,0);mesh(g,sail,coral,0,0,0,.747,.814,.735).rotation.y=PI;
  box(g,blue,-.064,.231,.008,.116,.062,.034,.192)
 }else if(id==='fish'){
  orb(g,0x3195a5,0,0,0,.257,.149,.073);
  for(const s of [-1,1]){
   orb(g,0x236384,-.229,s*.059,0,.104,.052,.048).rotation.z=-s*.63;
   orb(g,cream,.143,.041,s*.057,.048,.049,.026);
   orb(g,ink,.15,.045,s*.078,.022,.024,.013);
   for(let j=0;j<4;j++)orb(g,0x91ddcd,-.143+.063*j,.021,s*.068,.019,.071,.016).rotation.z=-.34
  }
 }else if(id==='plume'){
  line(g,0xffb955,[-.306,-.022,0],[.287,.024,0],.013);
  for(let j=0;j<9;j++)for(let s of [-1,1]){
   const w=.046+.061*sin((j+.14)*.362);
   orb(g,j>6?0x557496:cream,-.166+.047*j,j*.006,s*.612*w,.037,.021,w,8).rotation.y=s*.669
  }
 }else if(id==='peg'){
  for(let s of [-1,1])slab(g,0xe79859,0,.039*s,0,.417,.062,.087,.03).rotation.z=.104*s;
  ring(g,0x586174,0,0,0,.054,.012,10).rotation.x=0;
  orb(g,coral,.141,.067,0,.041,.025,.041)
 }else{
  bloom(g,0xff516f,0,.003,0,.183,-.555).rotation.x=-1.386;
  leaf(g,0x64a035,-.076,-.017,.049,.194,1.41,true)
 }
}
function layer(model){
 // The sun map is cached. Moving toys receive its light and have only
 // a contact mark of their own, so a pickup cannot leave a baked shadow.
 model.traverse(m=>{m.castShadow=false});
 const draw=group(null);batch(model,draw);
 return draw
}
export function toyModel(id){
 const g=group(null,0,0,0,0,id==='boat'||id==='peg'?'wood':id==='shell'||id==='pearl'?'glaze':'fabric');
 sculpt(g,id);return layer(g)
}
export function displayModel(){
 const g=group(null),p=fishBasket(g,0,0,0,.633,.477,true);
 p.scale.x=1.36;
 orb(g,0xed6a61,0,.421,0,.758,.102,.546);
 for(let j=-3;j<=3;j++)orb(g,cream,.182*j,.463,0,.042,.069,.477-.02*j*j);
 return layer(g)
}
export function threadPieces(points){
 const model=group(null);
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i];
  const n=Math.ceil(Math.hypot(x-u,z-v)/.264);
  let prev=[x,.044,z];
  for(let j=1;j<=n;j++){
   const t=j/n,a=3.6*PI*t,k=.107*sin(a)*sin(PI*t);
   const pos=[x+(u-x)*t+k,.043+.005*cos(a),z+(v-z)*t+k];
   line(model,blue,prev,pos,.027);prev=pos
  }
 }
 return layer(model)
}
