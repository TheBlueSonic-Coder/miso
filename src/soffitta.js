import {T,PI,TAU,sin,cos,lerp,clamp,orb,cyl,group,box,line,ring,mesh,geo,shade,batch} from './engine.js';
import {slab,rolled,bloom,leaf} from './mould.js';
import {salt,teal,ink,wood,wheat,oak,ochre,rose,ruby,mat,drawer,flowers,patchwork,lampGlow,swatches} from './dollhouse.js';
import {local,loftDisplay} from './addresses.js';
import {cord} from './sculpt.js';

export const quilt=local('attic',-.352,-1.889,.518);
export const curlFriend=local('attic',-1.947,-1.965,quilt.y);
export const curlKitten=local('attic',1.021,-1.747,quilt.y);
export const chest=local('attic',-4.63,3.22,1.012);
export const lookout=local('attic',-.495,-5.184,1.184);
export const shutter=local('attic',-5.907,-1.244,.29);
function luggage(g,x,y,z,colour,d=1.84){
 const a=group(g,x,y,z,0,'wood');
 shade(a,0,0,4.16,d*1.79);
 rolled(a,colour,0,.415,0,3.108,.83,d,.156,2);
 rolled(a,colour,0,.88,0,3.129,.273,d+.012,.123,2);
 for(const s of [-1,1]){
  slab(a,wheat,s*1.019,.53,0,.194,1.032,d+.042,.084);
  for(const y of [.232,.78])orb(a,oak,s*1.014,y,d*.5+.035,.057,.052,.023);
  slab(a,brass,.535*s,.671,d*.5,.268,.368,.121,.055)
 }
 cord(a,'leather-loop'+d,oak,[[-.357,.392,d/2],[-.255,.312,d/2+.132],[.255,.312,d/2+.132],[.357,.392,d/2]],.052,12,6)
}
const brass=0xe9a547;
function library(p,x,y,z,k){
 const a=group(p,x,y,z,0,'wood');
 for(let i=0;i<k;i++){
  const h=.646+.221*sin(13*i);
  slab(a,swatches[i%5][1],.211*i,h*.5,0,.211,h,.615,.058).rotation.z=i===k-1?-.209:0;
  for(const f of [.2,.78])slab(a,salt,.211*i,h*f,.309,.184,.054,.016,.007)
 }
}
function waysOut({g,solid,lane}){
 const a=group(g,-6.694,0,-1.25,PI*.5,'wood');
 const round=mesh(a,geo('loft-opening',()=>new T.CircleGeometry(1.222,40)),lane,0,1.938,.076);
 round.castShadow=round.receiveShadow=false;
 for(const [r,w,c]of [[1.27,.132,oak],[1.174,.09,wheat],[1.412,.062,salt]])ring(a,c,0,1.938,.114,r,w,40).rotation.x=0;
 for(const s of [-1,1]){
  const b=group(a,s*1.722,1.918,.258,-s*.736);
  slab(b,ink,0,0,0,1.19,2.611,.136,.067);
  for(let i=0;i<9;i++)slab(b,teal,0,i*.267-1.054,.082,1.054,.239,.135,.067).rotation.x=-.203
 }
 slab(a,wood,0,.678,.349,2.519,.211,.758,.102);
 slab(a,wheat,0,.155,.643,2.434,.291,1.141,.138);
 solid(-6.043,-1.253,1.098,2.441,.297);
 const b=group(g,5.256,0,-5.11,0,'wood');
 const door=group(b,0,4.171,-1.051);
 slab(door,oak,0,0,0,2.507,2.854,.281,.139);
 slab(door,teal,0,0,.12,2.334,2.701,.169,.081);
 for(let j=-2;j<=2;j++)slab(door,j%2?0x228b8a:0x229899,0,.519*j,.221,2.242,.504,.132,.061);
 for(const s of [-1,1]){
  slab(door,wheat,s*.817,0,.325,.152,2.586,.156,.076);
  line(b,oak,[s*.712,.038,1.012],[s*.712,3.951,-.659],.113);
  orb(b,brass,s*.712,3.966,-.661,.124)
 }
 ring(door,brass,0,-.73,.412,.232,.042,20).rotation.x=0;
 for(let j=0;j<8;j++)slab(b,wheat,0,.341+j*.437,.888-j*.184,1.519,.149,.268,.072);
 solid(5.256,-5.067,1.479,1.648,3.897);
 mat(b,0,1.795,2.127,1.534,ruby)
}
function dormer({g,live,solid}){
 drawer(g,-.47,-5.299,6.191,1.934,1.172,teal);
 solid(-.47,-5.299,6.148,1.877,lookout.y);
 library(g,-3.158,1.17,-5.271,5);
 flowers(g,2.138,1.183,-5.28,.789);
 for(let j=0;j<3;j++){
  const u=.337*(j-1);
  orb(g,ochre,u-.47,1.227,-4.6,.138,.051,.036).rotation.y=.139
 }
 // A clay gull, a beacon and two boat wakes drift between glass and frame.
 const gull=group(live,0,4.42,-6.117),wings=[];
 orb(gull,0xfff5dc,0,0,0,.111,.054,.029,10);
 for(const s of [-1,1]){
  const w=group(gull);wings.push(w);
  orb(w,0xffefce,s*.151,.055,0,.161,.039,.026,10).rotation.z=.359*s;
  orb(w,ink,s*.299,.085,0,.06,.026,.021,8)
 }
 const light=lampGlow(live,-1.723,3.882,-6.109,.684,0xffac28);
 const ripples=[];
 for(let i=0;i<9;i++)ripples.push(orb(live,0xffd794,0,0,-6.169,.069,.011,.01,6));
 return (t,S)=>{
  const u=t*.717;
  const night=S.hour<5.16||S.hour>20.87;
  gull.visible=!night;gull.position.set(-.53+2.536*sin(.491*u),3.698+.159*cos(1.688*u),-6.111);
  for(let i=0;i<2;i++)wings[i].rotation.z=(i?1:-1)*.446*sin(t*4.51);
  light.material.opacity=(.42+.347*cos(t*1.947))*(night||S.hour>18?.96:.136);
  for(let i=0;i<9;i++){
   const a=ripples[i],k=i*2.339;
   a.position.set(1.408*sin(k)+.348*sin(u+k),1.875+.277*(1+cos(k*3)), -6.126);
   a.scale.x=.063+.038*sin(t*2+i)
  }
  const watch=S.district.watch;
  watch.x=gull.position.x+S.room.centre;watch.y=night?3.88:gull.position.y;watch.z=-6.13;
  if(night)watch.x=-1.723+.321*cos(t*1.947)
 }
}
function trimmings({live}){
 const elements={};
 function bundle(id,create){
  const a=group(null,0,0,0,0,'prop');
  create(a);const b=elements[id]=group(live);batch(a,b)
 }
 bundle('plant',g=>{
  for(const side of [-1,1]){
   const x=side*4.17-.406;
   flowers(g,x,0,-5.211,1.436,rose);
   for(let j=0;j<21;j++){
    const u=x-.218*cos(j*2.33),y=.946+j*.181;
    leaf(g,j%2?0x709f28:0x467c31,u,y,-5.398,.288,j*2.237);
    if(j%3!==1)bloom(g,j%2?rose:0xff774c,u+.324*sin(j*7),y,-5.236,.237,j*5.382)
   }
  }
 });
 bundle('bunting',g=>{
  cord(g,'loft-bunting',oak,[[-5.99,5.551,-4.88],[0,4.536,-4.88],[5.99,5.551,-4.88]],.036,25,6);
  for(let j=-7;j<=7;j++){
   const s=j/7.5,h=4.555+s*s;
   const a=group(g,s*5.99,h-.301,-4.882,0,'fabric');
   a.rotation.z=s*.307;
   slab(a,swatches[(j+8)%5][1],0,0,0,.577,.597,.098,.048,1);
   box(a,salt,0,-.109,.056,.134,.137,.049,.156).rotation.z=PI/4
  }
 });
 const starMat=new T.MeshBasicMaterial({color:0xffde76});
 bundle('stars',g=>{
  for(let j=-4;j<=4;j++){
   const x=j*1.327,y=4.63+.612*sin(j*3.21+.98),z=.106+sin(j*13);
   line(g,wheat,[x,y,z],[x,7.31,z],.019);
   const star=group(g,x,y,z,j*.215);
   for(let i=0;i<5;i++){
    const k=TAU*i/5;
    orb(star,starMat,.122*sin(k),.122*cos(k),0,.077,.152,.069,8).rotation.z=-k
   }
  }
 });
 return (t,S)=>{
  for(const key in elements)elements[key].visible=S.court[key];
  elements.stars.rotation.y=.0511*sin(t*.645)
 }
}
export function attic(parts){
 const {g,live,solid}=parts;
 waysOut(parts);
 const bay=dormer(parts),change=trimmings(parts);
 mat(g,-.372,-1.841,5.848,3.31,0xb94638,0xffd079);
 shade(g,-.374,-1.904,7.37,3.926,.049);
 rolled(g,oak,-.37,.141,-1.897,4.946,.222,2.635,.108);
 const pillow=patchwork(live,-.37,.188,-1.897,4.993,2.605);
 solid(-.37,-1.897,4.863,2.493,quilt.y);
 luggage(g,-4.63,0,3.22,0xb15a30);
 solid(-4.63,3.22,3.056,1.814,chest.y);
 const dresser=group(g,4.19,0,3.757,PI,'wood');
 drawer(dresser,0,0,3.689,1.872,loftDisplay.y,teal);
 solid(4.19,3.757,3.616,1.804,loftDisplay.y);
 library(dresser,-1.531,loftDisplay.y,-.187,3);
 flowers(dresser,1.458,loftDisplay.y,.033,.606);
 const old=group(g,-5.071,0,-4.866,.442,'wood');
 luggage(old,0,0,0,0x467e87,1.667);
 const small=group(old,.218,1.014,0,-.573);small.scale.setScalar(.714);
 luggage(small,0,0,0,0x853c29);
 solid(-5.17,-4.885,2.977,1.815,1.721);
 const lamp=group(g,-4.743,1.753,-4.926,0,'glaze');
 cyl(lamp,ruby,0,.096,0,.274,.351,.188);
 orb(lamp,ruby,0,.294,0,.227,.277,.227);
 cyl(lamp,0xffde81,0,.786,0,.349,.596,.616,20);
 for(const y of [.51,1.066])ring(lamp,ruby,0,y,0,y<1?.588:.364,.043,22);
 const glow=lampGlow(live,-4.743,2.522,-4.504,2.303);
 flowers(g,-5.811,0,5.418,1.181);
 return (t,S)=>{
  glow.material.opacity=(S.hour>17.72||S.hour<7?.759:.241)+.046*sin(t*4.305);
  pillow.userData.swatch(S.court.cloth);change(t,S);bay(t,S)
 }
}
