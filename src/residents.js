import {T,scene,town,group,orb,box,ring,cyl,rock,line,plane,painted,wall,blockShade,shade,PI,TAU,sin,cos,lerp,clamp,v,camera} from './engine.js';
import {clayMat} from './clay.js';
import {poseTime} from './animation.js';
import {screened} from './distance.js';
import {beachPose,dressVisitor} from './beach-day.js';
import {piece,stripedShirt,face,expression,gesture} from './puppets.js';
import {slab} from './mould.js';
import {bun} from './dollhouse.js';
import {centres} from './addresses.js';
import {ovenOpen,shopOpen} from './court-book.js';
import {yarn} from './set-pieces.js';
import {sill,cafeBowl,bowlFull} from './neighbours.js';
import {lantern,halo} from './summer.js';

const ivory=0xfff4d5,navy=0x2a4262,brown=0x764234,ink=0x30273a,rose=0xd95850,ochre=0xffb730,sea=0x199894;
const stripes=[0xfdf3da,0xf5ba44,0x7cbb98,0x9976bd,0xf7aa42,0x1c9b99,0xef795b,0xffd052];
const tones=[0xc98157,0xa96848,0x8e503b,0xe6aa78,0xf4b88c,0x9a523c,0xe2a170,0xac674c];
const hair=[0x512d2c,0x483b40,0x322237,0x989595,0xa4482e,0x392337,0x783d27,0x403047];
const apron=[0xdd453d,0x295484,0x147564,0x63417f,0x487957,0x147575,0x365a7e,0xb23f43];
const parts=[],laundry=[];
let lunch,sign,trays,medallion;
const tealCap=0x11646b;
function streetPose(p,t){
 if(p.role==='porter'){
  p.body.rotation.x=.102+.04*p.speed;
  p.head.rotation.x=.05+.19*(1-p.speed);
  for(const {arm,elbow,s} of p.limbs){
   arm.rotation.x=-.52;arm.rotation.z=.041*s;
   elbow.rotation.x=-.84
  }
 }else if(p.greet>0){
  p.head.rotation.x=.422+.088*sin(5*t);
  const {arm,elbow}=p.limbs[0];
  arm.rotation.z=-2.24+.24*sin(10*t);elbow.rotation.x=-.48
 }else if(p.chat){
  p.head.rotation.x=.118*sin(4*t+p.id);
  const {arm,elbow}=p.limbs[0];
  arm.rotation.x=-.47;elbow.rotation.x=-.776+.367*sin(t*4.2)
 }
}
export function signName(name){
 const map=sign.material.map;
 if(!map.image?.getContext)return;
 const g=map.image.getContext('2d');
 g.fillStyle='#147c83';g.fillRect(0,0,384,128);g.strokeStyle='#ffe2ad';g.lineWidth=6;g.strokeRect(7,7,370,114);
 g.fillStyle='#fff6d7';g.textAlign='center';g.font='bold 78px Georgia';g.fillText('♥ '+name,192,90,339);map.needsUpdate=true
}
function sardines(g){
 for(let j=0;j<5;j++){
  const k=group(g,(j%2-.5)*.405,.044+(j===4?.084:0),(j%4<2?-.124:.124),j%2?.49:-.36);
  if(j===4)k.position.set(0,.159,0);
  orb(k,0x98dcdc,0,0,0,.216,.082,.093);orb(k,0x518ca4,0,.028,-.031,.213,.059,.081);
  cyl(k,0x4a909c,-.225,0,0,.113,.025,.152,3).rotation.z=PI/2;orb(k,ink,.137,.066,.032,.022)
 }
}
function crate(p,x,y,z){
 const a=group(p,x,y,z,0,'wood');
 slab(a,0x9e542b,0,-.11,0,1.06,.164,.68,.078);
 for(const k of [-1,1]){
  slab(a,0xe5a85b,0,0,k*.319,1.12,.294,.101,.049);
  slab(a,0xc47b42,k*.52,0,0,.108,.305,.659,.052);
  for(const j of [-1,1])slab(a,0xc88244,k*.453,0,j*.362,.122,.317,.085,.041)
 }
 sardines(a);
 return a
}
function mug(g,x,y,z){
 cyl(g,ivory,x,y,z,.143,.117,.226);cyl(g,0x713724,x,y+.115,z,.127,.129,.009);
 ring(g,ivory,x+.13,y,z,.074,.019,12).rotation.x=0;cyl(g,ivory,x,y-.112,z,.203,.189,.026)
}
function human(p){
 const id=p.id,florist=p.role==='florist',baker=p.role==='baker';
 const c=florist?tones[4]:baker?tones[1]:tones[id],dark=florist?hair[4]:baker?hair[3]:hair[id];
 const shirt=p.shirt||stripes[id],cloth=p.cloth||apron[id];
 const root=group(null),hips=group(root,0,1.1,0),body=group(hips),head=group(body,0,1.224,0);
 const height=[1,1.056,.966,.896,1.024,.996,1.03,.95][id];
 const width=[1.019,1.09,.976,.933,.949,1.044,.986,.938][id];
 root.scale.set(width,height,width);
 head.scale.setScalar([1.046,.975,1.057,1.031,1.022,.987,.97,1.035][id]);
 const limbs=[],eyes=[];
 for(const s of [-1,1]){
  let leg=group(hips,.191*s,-.035,0),knee=group(leg,0,-.489,0);
  cyl(leg,navy,0,-.208,0,.166,.139,.553,11);
  orb(knee,navy,0,0,0,.141,.134,.139);
  cyl(knee,navy,0,-.144,0,.141,.123,.321,10);
  cyl(knee,id===1?ochre:ivory,0,-.318,0,.137,.129,.127,10);
  const shoe=piece(knee,'shoe',id===1?ochre:brown);shoe.rotation.y=s*.092;
  orb(knee,0x533646,0,-.531,.071,.18,.045,.279);
  const arm=group(body,.408*s,.716,0),elbow=group(arm,0,-.36,0);
  piece(arm,'sleeve',shirt);
  orb(arm,ivory,0,-.262,0,.157,.068,.154);
  cyl(arm,c,0,-.34,0,.128,.121,.146);
  piece(elbow,'hand',c);
  orb(elbow,c,-s*.089,-.361,.092,.067,.091,.064).rotation.z=-.23*s;
  for(let j=0;j<3;j++)orb(elbow,c,.074*(j-1),-.47,.079,.048,.059-.009*(j%2),.053,8);
  limbs.push({arm,elbow,knee,leg,s});
  orb(head,c,.446*s,-.019,0,.096,.122,.091);
  if(id===0||id===2)orb(head,0xffc543,s*.472,-.125,.029,.046,.071,.046)
 }
 if(id===6&&!baker)stripedShirt(body,shirt,ivory);
 else piece(body,'trunk',shirt);
 const waist=group(body);
 piece(waist,'waist',id===3?navy:cloth);
 piece(body,'sash',id===1?ochre:ivory);
 if(id===0||id===2||id===4){
  slab(body,cloth,0,.546,.317,.525,.539,.082,.04);
  for(let s of [-1,1])line(body,cloth,[s*.196,.713,.325],[s*.253,.96,.035],.048);
  slab(waist,ivory,0,.046,.358,.396,.175,.068,.032).rotation.z=-.074;
  for(const s of [-1,1])orb(body,ivory,s*.087,.245,-.366,.129,.069,.067).rotation.z=s*.37;
  if(!id){orb(body,ivory,0,.47,.37,.089,.069,.017);for(let i=-1;i<=1;i++)orb(body,ivory,.079*i,.569-.019*Math.abs(i),.37,.032,.038,.018)}
 }else if(id!==6){
  for(let j=0;j<3;j++)orb(body,ivory,0,.39+j*.167,.348,.037);
  if(id===1)for(let s of [-1,1])line(body,navy,[s*.233,.256,.293],[s*.305,.89,.129],.061);
 }
 cyl(body,c,0,.973,0,.189,.202,.286);
 face(head,c,dark,id);
 if(!id||id===2){
  orb(head,cloth,0,.398,-.022,.459,.094,.407);
  for(let s of [-1,1])orb(head,cloth,.29+.103*s,.467,.196,.151,.102,.092).rotation.z=s*.584;
 }
 if(p.guest&&!p.walker){
  if(id===5){
   for(let i=-2;i<=2;i++)orb(head,dark,.36*sin(i*.73),-.06,-.31*cos(i*.73),.196,.34,.193);
   for(let i=0;i<6;i++)orb(head,ivory,-.37+.109*cos(i*PI/3),.32+.109*sin(i*PI/3),.321,.078,.077,.05);
   orb(head,ochre,-.37,.32,.382,.075);
   for(const s of [-1,1])orb(head,ochre,.473*s,-.13,.048,.051,.085,.05)
  }else if(id===6){
   for(const s of [-1,1]){
    orb(head,navy,.18*s,.045,.444,.166,.113,.036);
    orb(head,0x77c4cc,.18*s-.035,.084,.474,.048,.018,.009)
   }
   box(head,navy,0,.071,.462,.112,.042,.032)
  }else{
   for(let i=-3;i<=3;i++)orb(head,dark,.386*sin(i*.7),.29+.07*cos(i),-.353*cos(i*.7),.215,.246,.232);
   for(const s of [-1,1])ring(head,0x9a3548,.18*s,.035,.453,.128,.021,19).rotation.x=0;
   box(head,0x9a3548,0,.053,.457,.102,.031,.026);
   for(let i=-3;i<=3;i++)orb(body,ivory,.26*sin(i*.46),.74-.127*cos(i*.46),.292*cos(i*.46),.041)
  }
 }
 if(id===4){
  cyl(head,0xf3c265,0,.393,0,.767,.767,.071,24);
  cyl(head,0xf4c974,0,.536,0,.36,.457,.283,20);
  cyl(head,rose,0,.48,0,.439,.461,.107,20)
 }
 if(id===1){
  orb(head,navy,0,.38,0,.536,.241,.507);
  cyl(head,ivory,0,.327,0,.523,.527,.111,20);
  orb(head,navy,0,.283,.422,.427,.042,.223);
  orb(head,dark,0,-.274,.129,.413,.277,.331);
  orb(head,c,0,-.194,.35,.184,.104,.103)
 }
 const {smile,brows}=expression(head,id,dark,ink,ivory,c,eyes);
 if(id===3){
  for(const s of [-1,1])ring(head,ink,.182*s,.021,.459,.129,.014,19).rotation.x=0;
  box(head,ink,0,.042,.468,.15,.029,.026)
 }
 p.tray=group(body,0,.438,.71);
 if(p.walker){
  if(p.keeper){
   cyl(head,navy,0,.371,0,.508,.525,.137,18);
   orb(head,0xffdfa2,0,.485,0,.549,.191,.522);
   orb(head,navy,0,.332,.384,.419,.057,.314);
   orb(head,ochre,0,.441,.479,.079);
   for(let j=0;j<3;j++)orb(head,dark,.175*sin(2*j),.221+.119*cos(j),-.439,.196,.171,.169);
   for(let s of [-1,1])line(body,sea,[.195*s,.895,.192],[.083*s,.456,.398],.042);
   ring(body,ochre,0,.469,.424,.101,.023,15).rotation.x=0
  }else if(florist){
   cyl(head,0xeab050,0,.379,0,.659,.654,.072,22);
   orb(head,0xffc66b,0,.469,0,.461,.245,.454);
   cyl(head,cloth,0,.462,0,.449,.465,.085,17);
   for(let i=0;i<5;i++)orb(head,rose,.336+.095*cos(2*i*PI/5),.477+.094*sin(2*i*PI/5),.348,.079,.075,.046);
   orb(head,ochre,.336,.477,.386,.072)
  }else if(baker){
   cyl(head,ivory,0,.393,0,.453,.484,.192,18);
   for(let i=-1;i<=1;i++)orb(head,ivory,.265*i,.553-.043*i*i,-.021,.286,.237,.446);
   if(p.shop)for(const s of [-1,1]){
    orb(head,rose,.286*s,-.053,.397,.062,.034,.032);
    orb(head,ochre,.467*s,-.102,0,.054)
   }
   else for(let s of [-1,1])orb(head,dark,s*.077,-.093,.444,.107,.052,.047).rotation.z=-s*.32;
   slab(body,cloth,0,.529,.347,.512,.546,.07,.03)
  }else if(p.role==='porter'){
   orb(head,tealCap,0,.362,-.02,.524,.19,.484);
   orb(head,tealCap,0,.328,.417,.451,.065,.267);
   orb(head,ochre,0,.42,.417,.081)
  }
 }else if(p.beach){
  if(p.role==='build'||p.role==='serve'){
   cyl(head,0xf3c174,0,.356,0,.626,.621,.079,21);
   orb(head,0xf1b860,0,.468,0,.432,.231,.431);
   cyl(head,cloth,0,.446,0,.429,.46,.088,18)
  }
  if(p.role==='read'){
   const book=group(body,0,.421,.661);book.rotation.x=-.548;
   for(let side of [-1,1]){
    const cover=group(book,side*.216,0,0,.291*side);
    slab(cover,0x167886,0,0,0,.449,.532,.059,.026);
    slab(cover,ivory,0,0,-.043,.429,.504,.064,.026)
   }
   p.paper=book
  }
 }else if(p.guest){
  cyl(p.tray,ivory,0,0,0,.143,.117,.226);
  cyl(p.tray,0x703624,0,.114,0,.126,.126,.009);
  ring(p.tray,ivory,.151,.009,0,.072,.022,12).rotation.x=0;
  cyl(p.tray,cloth,0,-.041,0,.134,.134,.042,14)
 }else if(!id){
  cyl(p.tray,0x6e4032,0,-.053,0,.511,.486,.055,22);
  mug(p.tray,-.18,.071,0);
  p.coffee=group(p.tray,.179,.071,0);mug(p.coffee,0,0,0);
  p.loaf=bun(p.tray,.173,.02,0,.764,true);
  p.loaf.visible=false;
  p.cake=group(p.tray,.179,0,0);
  cyl(p.cake,ivory,0,0,0,.208,.188,.032);
  cyl(p.cake,0xce7432,0,.096,0,.142,.113,.165,12);
  orb(p.cake,0xffddad,0,.174,0,.152,.093,.152);
  orb(p.cake,0xe94644,0,.263,0,.052)
 }else if(id===1)crate(p.tray,0,0,0);
 else if(id===2){
  cyl(p.tray,0xb25a2a,0,-.013,0,.395,.287,.263);
  for(let i=0;i<7;i++)orb(p.tray,i%2?ochre:0xff6b3e,.227*sin(i),.123+.04*sin(4*i),.22*cos(i),.115);
  p.orange=orb(p.tray,ochre,0,.254,0,.133)
 }else if(id===4){
  cyl(p.tray,sea,0,0,0,.245,.265,.413);ring(p.tray,sea,.27,.072,0,.176,.03,18).rotation.x=0;
  line(p.tray,sea,[-.143,0,0],[-.512,.336,0],.088,.034)
  p.drops=Array.from({length:6},()=>orb(body,0x79ddea,0,0,0,.03,.076,.03,8));
 }
 p.shadow=shade(scene,p.x,p.z,1.97,1.65,p.y+.022);
 Object.assign(p,{root,body,head,limbs,eyes,hips,waist,smile,brows})
}
function balcony(){
 const deck=group(town,-5.36,4.11,2.62,PI/2);
 box(deck,ivory,0,-.106,.649,3.68,.202,1.48);
 for(let s of [-1,1])box(deck,navy,1.809*s,.952,.733,.07,.077,1.263);
 for(let j=-8;j<=8;j++)cyl(deck,navy,j*.224,.46,1.327,.031,.031,.956,6);
 box(deck,navy,0,.958,1.33,3.706,.105,.103);
 for(let s of [-1,1])line(deck,brown,[s*1.76,.543,1.333],[s*1.76,2.037,1.526],.042);
 line(deck,navy,[-1.76,2.02,1.52],[1.76,2.02,1.52],.02);
 for(let i=0;i<4;i++){
  const a=group(scene,-3.83,6.105,2.62+(1.5-i)*.842,PI/2);
  const c=[0xff9377,ivory,0x48bacc,0xffd55f][i],h=[1.12,.93,1.25,1.03][i];
  box(a,c,0,-h/2,0,.734,h,.024,.08);
  for(let j=0;j<2;j++)box(a,i===1?sea:ivory,0,-h+.107+j*.076,.016,.732,.034,.01);
  for(let s of [-1,1])box(a,ochre,s*.286,.003,0,.058,.167,.071);
  laundry.push(a)
 }
}
function windowSeat(){
 const g=group(town,sill.x,sill.y,sill.z,-PI/2);
 wall(sill.x,sill.z,1.254,2.14,sill.y,0,'window');
 blockShade(town,sill.x,sill.z,1.254,2.14);
 slab(g,0x9a5836,0,-.509,0,2.148,.722,1.253,.172);
 slab(g,ivory,0,-.156,0,2.181,.153,1.35,.076);
 slab(g,rose,0,-.095,0,2.093,.171,1.263,.082);
 for(let j=-4;j<=4;j++)slab(g,ivory,j*.235,-.089,0,.093,.173,1.266,.045);
 yarn(g,.67,.258,-.246,.296);
 // A fish marks the seat until Sofia puts the cat's own name on it.
 slab(g,0xffd7a1,0,-.453,.639,1.42,.541,.083,.041);
 slab(g,0x177e7a,0,-.454,.682,1.286,.439,.057,.028);
 medallion=group(scene,sill.x-.716,sill.y-.453,sill.z,-PI/2);
 orb(medallion,ivory,.055,0,0,.216,.114,.039);
 for(const s of [-1,1])orb(medallion,ivory,-.19,s*.035,0,.117,.044,.036).rotation.z=-s*.691;
 orb(medallion,0x11615e,.158,.019,.042,.023);
 for(const s of [-1,1])orb(medallion,ochre,s*.464,0,.007,.04,.04,.018);
 const bowl=group(town,cafeBowl.x,.013,cafeBowl.z);
 shade(bowl,0,0,1.34);
 cyl(bowl,0x157db0,0,.143,0,.343,.416,.273,28);
 cyl(bowl,ivory,0,.248,0,.37,.375,.056,28);
 cyl(bowl,0x375f76,0,.28,0,.316,.316,.014,28);
 lunch=group(scene,cafeBowl.x,.304,cafeBowl.z);
 for(let j=0;j<16;j++)rock(lunch,j%2?0xcb7542:0xde9951,.219*sin(j*2.4)*j/16,.046-.04*j/16,.219*cos(j*2.4)*j/16,.079);
 const label=painted(384,(g,w,h)=>{
  g.fillStyle='#147c83';g.fillRect(0,0,w,h);g.strokeStyle='#ffe2ad';g.lineWidth=6;g.strokeRect(7,7,w-14,h-14);
  g.fillStyle='#fff6d7';g.font='bold 80px Georgia';g.textAlign='center';g.fillText('♥ Miso',w/2,91)
 },128);
 sign=plane(scene,new T.MeshLambertMaterial({map:label,emissive:0x101c1f}),sill.x-.719,sill.y-.453,sill.z,1.253,.423);
 sign.rotation.y=-PI/2;
 // Hang the little light beside the window. It stays attached to the
 // plaster even when the awning and string lights are out of sight.
 const lamp=group(town,5.744,2.28,1.796);
 box(lamp,navy,.254,.137,0,.116,.385,.178,.07);
 box(lamp,navy,.108,.238,0,.379,.083,.092,.07);
 orb(lamp,navy,0,.156,0,.184,.09,.184,10);
 orb(lamp,lantern,0,0,0,.133,.164,.133);
 orb(lamp,navy,0,-.145,0,.103,.051,.103,8);
 halo(5.744,2.28,1.796,1.65)
}
// The delivery baker keeps his rounds outside. Pia works the hearth.
export function shopkeepers(){
 return [
  {id:5,name:'Pia',role:'baker',shop:'bakery',walker:true,shirt:0xfff2d4,cloth:0xdd4f43,z:-4.439},
  {id:3,name:'Aldo',role:'tailor',shop:'tailor',z:-4.43}
 ].map(p=>({...p,indoors:true,guest:true,x:centres[p.shop]+(p.id===3?-2.971:0),y:0,angle:0,step:0,speed:0,sit:0,pet:0,greet:0}))
}
function shopPose(p,t,S){
 const sewing=p.id===3;
 const phone=p.greet>0,press=.5+.5*sin(t*(sewing?3.74:5));
 p.body.rotation.x=(sewing?.105:.158)+.078*press;
 p.head.rotation.x=.312-.09*press;
 p.head.rotation.y=.126*sin(t*1.83);
 if(phone){
  p.head.rotation.y=clamp(Math.atan2(S.cat.x-p.x,S.cat.z-p.z),-1.07,1.07);
  p.head.rotation.x=.159
 }
 for(const {s,arm,elbow} of p.limbs){
  arm.rotation.x=sewing?-.91-.126*press:-.86+.157*press;
  arm.rotation.z=-s*(sewing?.13:.31);
  elbow.rotation.x=sewing?-.66:-.507-.192*press;
  if(phone&&s>0){
   arm.rotation.z=2.34+.281*sin(t*11);arm.rotation.x=-.4;elbow.rotation.x=-.43
  }
 }
}
export function buildResidents(people,customers=[],visitors=[]){
 windowSeat();balcony();
 const pile=group(town,-20.36,0,-12.51);
 crate(pile,0,.181,0);crate(pile,0,.526,0);
 trays=crate(scene,-20.36,.865,-12.51);
 wall(-20.36,-12.51,1.08,.708,1.01);
 const baskets=new Map();
 for(const p of [...people,...customers,...visitors]){
  human(p);if(p.beach)dressVisitor(p);
  p.root.traverse(m=>{
   if(!m.isMesh)return;
   m.userData.owner=p;
   if(!baskets.has(m.geometry))baskets.set(m.geometry,[]);
   baskets.get(m.geometry).push(m)
  })
 }
 const materials=new Map();
 for(const [geo,list] of baskets){
  const finish=geo.userData.puppetFinish||'skin',vertexColors=!!geo.attributes.color;
  const key=finish+vertexColors;
  if(!materials.has(key))materials.set(key,clayMat({vertexColors},finish));
  const m=new T.InstancedMesh(geo,materials.get(key),list.length);m.receiveShadow=true;m.frustumCulled=false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  list.forEach((a,i)=>m.setColorAt(i,a.material.color));scene.add(m);parts.push({m,list})
 }
}
// Hold a small cup by its handle. Solve the two arm angles from the
// wrist target so the hand, cup and mouth meet throughout a sip.
function coffeeBreak(p,t){
 const {limbs,body,head,hips,tray,sit,id}=p;
 const time=t+id*2.17,step=sin(p.step)*p.speed;
 const sip=sit*clamp((cos(time*.87)-.37)*1.72,0,1);
 hips.position.y=lerp(1.102+.054*Math.abs(step),p.indoors?.933:.769,sit)+.012*sin(time*2);
 body.rotation.x=.035+.057*sip;
 head.rotation.y=p.look+.14*sin(time*1.57);
 head.rotation.x=(p.visiting?.21:.06)+.04*sin(time*2)-.21*sip;
 head.rotation.z=.046*cos(time*1.32);
 tray.visible=!p.lunch&&sit>.94;
 const y=lerp(p.indoors?.673:.445,1.012,sip);
 const z=lerp(.693,.553,sip);
 const lift=.017*sin(time*2.33)*(1-sip);
 tray.position.set(.053,y+lift,z);tray.rotation.x=-.47*sip;
 for(const {leg,knee,arm,elbow,s} of limbs){
  leg.rotation.x=lerp(s*.53*step,-1.49,sit);
  knee.rotation.x=lerp(Math.max(0,-s*step)*.54,1.55+.022*sin(time*2+s),sit);
  arm.rotation.order='YXZ';arm.rotation.set(lerp(-s*.53*step,-.49,sit),0,.115*s);
  elbow.rotation.x=lerp(-.24,-.9,sit);
  if(s===1&&sit>.01){
   const reach=Math.hypot(z,.184),down=.716-y-lift;
   const bend=Math.acos(clamp(Math.hypot(reach,down)/.741,0,1));
   arm.rotation.x=lerp(arm.rotation.x,bend-Math.atan2(reach,down),sit);
   arm.rotation.y=-Math.atan2(.184,z)*sit;arm.rotation.z*=1-sit;
   elbow.rotation.x=lerp(elbow.rotation.x,-2*bend,sit)
   if(p.lunch){
    arm.rotation.x=-.59-sip*.13;
    elbow.rotation.x=-.85-1.38*sip;
    arm.rotation.y=-.38;head.rotation.x+=.27-.17*sip
   }
  }
  if(s===-1&&p.greet>0){
   arm.rotation.x=-.46;arm.rotation.z=-2.37+.31*sin(11*t);elbow.rotation.x=-.48
  }
 }
}
function workPose(p,t,S){
 const {id,body,head,tray,limbs}=p,pose=p.duty?.pose;
 const work=p.work,beat=.5+.5*sin(2.15*t+id);
 tray.rotation.set(0,0,0);tray.position.set(0,.438,.71);
 if(pose==='look'&&work>.5){
  tray.visible=false;head.rotation.y=.57*sin(.87*t);
  const {arm,elbow}=limbs[1];arm.rotation.x=-1.87;arm.rotation.z=.39;elbow.rotation.x=-1.47;
  limbs[0].arm.rotation.x=-.08;limbs[0].elbow.rotation.x=-.14
 }
 if(id===0){
  p.loaf.visible=S.hour>=7.25&&S.hour<11.86;
  p.cake.visible=p.duty?.at===16;p.coffee.visible=!p.cake.visible&&!p.loaf.visible;
  const serving=work*beat;
  tray.position.z+=.085*serving;tray.position.y-=.108*serving;
   tray.rotation.x=-.042-.09*serving;
  body.rotation.x+=.15*serving;head.rotation.y+=.31*work*sin(t);
  if(tray.visible)for(const l of limbs){l.arm.rotation.x-=.11*serving;l.elbow.rotation.x+=.34*serving}
 }else if(id===1){
  body.rotation.x+=work*(pose==='unload'?.41*beat:.07);
  if(pose!=='look')head.rotation.x+=work*.27*beat;
  if(pose==='unload'&&!p.carry)for(const l of limbs)l.arm.rotation.x-=work*.89*beat
  if(pose==='haul'||pose==='paint'){
   const haul=pose==='haul',pull=.5+.5*sin(t*(haul?3.65:6.1));
   body.rotation.x=haul?.262-.301*pull:.103;
   head.rotation.x+=.13;
   for(const {arm,elbow,s} of limbs){
    arm.rotation.z=-s*(haul?.328:.156);
    arm.rotation.x=haul?-.955+.624*pull:-.83+(s===1?.13*pull:0);
    elbow.rotation.x=haul?-.738-.662*pull:-.81
   }
  }
 }else if(id===2){
  // A little toss over the fruit basket, then catch it.
  const f=clamp((t%4.6-1.1)/.87,0,1),lift=pose==='sort'?work*4*f*(1-f):0;
  p.orange.position.y=.254+.69*lift;
  p.orange.visible=!p.dropped;
  head.rotation.x+=.13*work-.36*lift;
  if(pose==='sort')limbs[0].elbow.rotation.x-=.49*lift
 }else if(id===3){
  if(pose!=='look'||work<.5)for(const {s,arm,elbow} of limbs){
   arm.rotation.x=p.speed?-.24:pose==='fold'?-1.09+.18*sin(t*3+s): -2.31+.26*sin(t*2.62+s);
   arm.rotation.z=s*(pose==='fold'?.17:.52);
   elbow.rotation.x=pose==='fold'?-.66:-.46
  }
  if(pose==='hang')head.rotation.x-=.41*work
 }else if(id===4){
  const pour=pose==='water'&&tray.visible?work*(.77+.23*beat):0;
  tray.rotation.z=.74*pour;body.rotation.x+=pour*.12;
  head.rotation.x+=.22*work;
  for(const [i,drop] of p.drops.entries()){
   const f=(t*1.57+i/p.drops.length)%1;
   drop.visible=pour>.55;
   drop.position.set(-.607-.35*f,.413-1.42*f*f,.71+.064*sin(i*4))
  }
 }
}
const view=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere(v(),2.21);
export function animateResidents(S,clock,stage=scene){
 view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 lunch.visible=bowlFull(S);
 sign.visible=S.bond===4;medallion.visible=!sign.visible;
 trays.visible=!S.people[1].carry||!S.people[1].active;
 for(let i=0;i<laundry.length;i++){
  const a=laundry[i];a.visible=S.hour>=8.04+i*.19&&S.hour<17.94-i*.19;
  a.rotation.order='YXZ';a.rotation.x=-.194+.147*sin(clock*2.381+i)+.072*cos(clock*3.61+i*.45)
 }
 for(const p of S.cast||(S.customers?[...S.people,...S.customers]:S.people)){
  const {root,head,body,hips,eyes,limbs,tray,id}=p;
  if(p.shop)p.active=(p.id===3?shopOpen:ovenOpen)(S.hour);
  root.position.set(p.x,p.y,p.z);root.rotation.y=p.angle;
  bounds.center.set(p.x,p.y+1.5,p.z);
  p.draw=p.active&&!!p.indoors===!!S.indoors&&(!p.indoors||!S.room||S.room.id===(p.shop||'cafe'))&&root.position.distanceToSquared(camera.position)<1460&&view.intersectsSphere(bounds)
   &&(stage!==scene||!screened(p.x,p.y+1.5,p.z,2.46));
  if(p.draw){
   // Hide a figure only while it cuts across the camera's line to the cat.
   const c=camera.position,dx=S.cat.x-c.x,dz=S.cat.z-c.z;
   const f=clamp(((p.x-c.x)*dx+(p.z-c.z)*dz)/(dx*dx+dz*dz+.001),0,1);
   const height=lerp(c.y,S.cat.y+1.09,f)-p.y;
   const radius=S.port?.ride?1.038:.692;
   if(f<.985&&height>-.08&&height<3.18&&Math.hypot(c.x+f*dx-p.x,c.z+f*dz-p.z)<radius)p.draw=false
  }
  if((p.beach||p.walker)&&p.draw&&Math.hypot(p.x-S.cat.x,p.z-S.cat.z)<.714)p.draw=false;
  p.shadow.visible=p.draw&&(!p.guest||p.sit<.8);
  if(!p.draw)continue;
  if(p.shadow.parent!==stage)stage.add(p.shadow);
  p.shadow.position.set(p.x,p.y+.022,p.z);
  const t=poseTime(clock,S.stopMotion,6+id);
  // Walking and sitting transitions follow the real path. When still, hold
  // the wrist, cup and face together so the cup never slides out of a hand.
  const resting=p.speed<.01&&(!p.guest||p.sit>.99||p.sit<.01);
  const hold=S.stopMotion&&resting&&p.poseStamp===t;
  p.poseStamp=S.stopMotion&&resting?t:null;
  if(hold){root.updateMatrixWorld();continue}
  const step=sin(p.step)*p.speed,breath=.017*sin(2.47*t+id),pet=clamp(p.pet*3,0,1);
  const carrying=!p.beach&&!p.walker&&(id===1?p.carry:id!==3&&!p.visiting);
  tray.visible=carrying;
  hips.position.y=1.102+breath+.057*Math.abs(step)-pet*.24;
  body.rotation.x=.054+.58*pet;
  head.rotation.y=p.visiting?.02:.166*sin(t+id);
  head.rotation.x=p.visiting?.328-.36*pet:.031*sin(t*2.18+id);
  head.rotation.z=.047*sin(t*1.427+id)+.184*pet;
  for(const eye of eyes)eye.scale.y=(t+id*.84)%4.24<.134?.115:1;
  for(let {arm,elbow,leg,knee,s} of limbs){
   leg.rotation.x=s*.529*step-.76*pet;
   knee.rotation.x=Math.max(0,-s*step)*.544+1.421*pet;
   arm.rotation.x=carrying?-.77:-s*.534*step;
   arm.rotation.z=s*.113;elbow.rotation.x=carrying?-.901:-.215;
   if(pet&&s===1){
    arm.rotation.x=-1.65+.213*sin(t*6.4);
    arm.rotation.z=-.287;elbow.rotation.x=.23
   }
  }
  if(p.shop)shopPose(p,t,S);
  else if(p.walker)streetPose(p,t);
  else if(p.beach){
   beachPose(p,t);if(p.paper)p.paper.visible=p.settle>.87&&p.yield<.31
  }else if(p.guest)coffeeBreak(p,t);
  else workPose(p,t,S);
  if(!p.guest&&!carrying&&p.greet>0&&!pet){
   const {arm,elbow}=limbs[0];
   arm.rotation.x=-.34;arm.rotation.z=-2.42+.321*sin(t*11);elbow.rotation.x=-.371
  }
  gesture(p,t);
  root.updateMatrixWorld()
 }
 for(const {m,list} of parts){
  if(m.parent!==stage)stage.add(m);
  let n=0;
  for(const piece of list){
   const p=piece.userData.owner;
   if(!p.draw)continue;
   let obj=piece;
   while(obj.visible&&obj.parent)obj=obj.parent;
   if(!obj.visible)continue;
   m.setMatrixAt(n,piece.matrixWorld);m.setColorAt(n++,piece.material.color)
  }
  m.visible=n>0;m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
 }
}
