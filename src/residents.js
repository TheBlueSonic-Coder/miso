import {T,scene,town,group,orb,box,ring,cyl,rock,line,plane,painted,wall,shade,PI,TAU,sin,cos,lerp,clamp,v,camera} from './engine.js';
import {sill,cafeBowl,bowlFull} from './neighbours.js';
import {lantern,halo} from './summer.js';

const ivory=0xfff4d5,navy=0x2a4262,brown=0x764234,ink=0x30273a,rose=0xd95850,ochre=0xffb730,sea=0x199894;
const stripes=[0xfdf3da,0xf5ba44,0x7cbb98,0x9976bd,0xf7aa42];
const tones=[0xc98157,0xa96848,0x8e503b,0xe6aa78,0xf4b88c];
const hair=[0x512d2c,0x483b40,0x322237,0x989595,0xa4482e];
const apron=[0xdd453d,0x295484,0x147564,0x63417f,0x487957];
const parts=[],laundry=[];
let lunch,sign,trays;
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
 const a=group(p,x,y,z);
 box(a,0x9e542b,0,-.11,0,1.06,.164,.68);
 for(let k of [-1,1]){
  box(a,0xe5a85b,0,0,k*.319,1.12,.294,.066);
  box(a,0xb97342,k*.52,0,0,.076,.305,.64);
  for(let j of [-1,1])box(a,0xc88244,k*.453,0,j*.361,.092,.309,.035)
 }
 sardines(a);
 return a
}
function mug(g,x,y,z){
 cyl(g,ivory,x,y,z,.143,.117,.226);cyl(g,0x713724,x,y+.115,z,.127,.129,.009);
 ring(g,ivory,x+.13,y,z,.074,.019,12).rotation.x=0;cyl(g,ivory,x,y-.112,z,.203,.189,.026)
}
function human(p){
 const id=p.id,c=tones[id],dark=hair[id],shirt=stripes[id],cloth=apron[id];
 const root=group(null),hips=group(root,0,1.1,0),body=group(hips),head=group(body,0,1.224,0);
 if(id===3)root.scale.setScalar(.896);
 if(id===1)root.scale.setScalar(1.056);
 const limbs=[],eyes=[];
 for(const s of [-1,1]){
  let leg=group(hips,.191*s,-.035,0),knee=group(leg,0,-.489,0);
  cyl(leg,navy,0,-.208,0,.166,.139,.553,11);
  orb(knee,navy,0,0,0,.141,.134,.139);
  cyl(knee,navy,0,-.144,0,.141,.123,.321,10);
  cyl(knee,id===1?ochre:ivory,0,-.318,0,.137,.129,.127,10);
  orb(knee,id===1?ochre:brown,0,-.439,.064,.157,.134,.267);
  orb(knee,0x533646,0,-.531,.063,.152,.047,.263);
  const arm=group(body,.425*s,.716,0),elbow=group(arm,0,-.36,0);
  orb(arm,shirt,0,0,0,.159,.173,.192);
  cyl(arm,shirt,0,-.138,0,.155,.137,.281);
  cyl(arm,ivory,0,-.268,0,.146,.146,.079);
  cyl(arm,c,0,-.34,0,.126,.113,.14);
  orb(elbow,c,0,0,0,.118);
  cyl(elbow,c,0,-.16,0,.116,.092,.332);
  orb(elbow,c,0,-.381,0,.124,.149,.119);
  orb(elbow,c,-s*.084,-.361,.068,.066,.084,.076);
  limbs.push({arm,elbow,knee,leg,s});
  orb(head,c,.446*s,-.019,0,.096,.122,.091);
  if(id===0||id===2)orb(head,0xffc543,s*.472,-.125,.029,.046,.071,.046)
 }
 orb(body,shirt,0,.47,0,.479,.555,.339);
 cyl(body,id===3?navy:cloth,0,.085,0,.411,.477,.503,18).scale.z=.756;
 cyl(body,id===1?ochre:ivory,0,.271,0,.437,.445,.068,18).scale.z=.79;
 if(id===0||id===2||id===4){
  box(body,cloth,0,.546,.326,.511,.531,.068,.091);
  for(let s of [-1,1])line(body,cloth,[s*.196,.713,.325],[s*.253,.96,.035],.048);
  box(body,ivory,0,.038,.373,.395,.166,.053,.138);
  if(!id){orb(body,ivory,0,.47,.37,.089,.069,.017);for(let i=-1;i<=1;i++)orb(body,ivory,.079*i,.569-.019*Math.abs(i),.37,.032,.038,.018)}
 }else{
  for(let j=0;j<3;j++)orb(body,ivory,0,.39+j*.167,.348,.037);
  if(id===1)for(let s of [-1,1])line(body,navy,[s*.233,.256,.293],[s*.305,.89,.129],.061);
 }
 cyl(body,c,0,.973,0,.189,.202,.286);
 orb(head,c,0,0,0,.473,.491,.439,22);
 orb(head,dark,0,.104,-.103,.496,.478,.421,18);
 for(let j=-3;j<=3;j++){
  let a=j*.46;
  orb(head,dark,.365*sin(a),.349-.104*Math.abs(sin(a)),.293*cos(a),.169,.161+.039*sin(j),.145)
 }
 if(!id||id===2){
  orb(head,dark,.08,.459,-.289,.317,.273,.307);
  orb(head,cloth,0,.398,-.022,.459,.094,.407);
  for(let s of [-1,1])orb(head,cloth,.29+.103*s,.467,.196,.151,.102,.092).rotation.z=s*.584;
 }
 if(id===4){
  cyl(head,0xf3c265,0,.393,0,.767,.767,.071,24);
  cyl(head,0xf4c974,0,.536,0,.36,.457,.283,20);
  cyl(head,rose,0,.48,0,.439,.461,.107,20)
 }
 if(id===1){
  orb(head,navy,0,.38,0,.536,.241,.507);
  cyl(head,ivory,0,.327,0,.501,.502,.111,20);
  orb(head,navy,0,.283,.422,.427,.042,.223);
  orb(head,dark,0,-.274,.129,.413,.277,.331);
  orb(head,c,0,-.194,.35,.184,.104,.103)
 }
 for(let s of [-1,1]){
  const eye=group(head,.175*s,.029,.412,-.01);
  eyes.push(eye);orb(eye,ink,0,0,0,.047,.074,.038);
  orb(eye,ivory,.01,.023,.032,.014);
  orb(head,dark,.182*s,.155,.386,.086,.021,.031).rotation.z=s*-.17;
  orb(head,0xda7057,.295*s,-.087,.339,.073,.034,.021).rotation.y=s*.627;
  if(id===3){
   const lens=ring(head,ink,.182*s,.021,.442,.129,.014,19);
   lens.rotation.x=0;box(head,ink,0,.042,.452,.15,.029,.026)
  }
 }
 orb(head,c,0,-.061,.438,.064,.06,.061);
 for(let s of [-1,1])line(head,ink,[0,-.187,.455],[s*.085,-.152,.441],.016,.013);
 p.tray=group(body,0,.438,.71);
 if(!id){
  cyl(p.tray,0x6e4032,0,-.053,0,.511,.486,.055,22);
  mug(p.tray,-.18,.071,0);mug(p.tray,.179,.071,0)
 }else if(id===1)crate(p.tray,0,0,0);
 else if(id===2){
  cyl(p.tray,0xb25a2a,0,-.013,0,.395,.287,.263);
  for(let i=0;i<7;i++)orb(p.tray,i%2?ochre:0xff6b3e,.227*sin(i),.123+.04*sin(4*i),.22*cos(i),.115)
 }else if(id===4){
  cyl(p.tray,sea,0,0,0,.245,.265,.413);ring(p.tray,sea,.27,.072,0,.176,.03,18).rotation.x=0;
  line(p.tray,sea,[-.143,0,0],[-.512,.336,0],.088,.034)
 }
 p.shadow=shade(scene,p.x,p.z,1.97,1.65,p.y+.022);
 Object.assign(p,{root,body,head,limbs,eyes,hips})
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
 box(g,0x935434,0,-.509,0,2.148,.722,1.253,.044);
 box(g,ivory,0,-.156,0,2.181,.153,1.35,.049);
 box(g,rose,0,-.076,0,2.072,.16,1.236,.14);
 for(let j=-4;j<=4;j++)box(g,ivory,j*.243,-.071,0,.094,.159,1.232,.122);
 orb(g,0xffbe42,.74,.16,-.239,.306,.297,.351,16);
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
 sign=plane(scene,new T.MeshLambertMaterial({map:label,emissive:0x101c1f}),4.607,.425,3.647,1.25,.426);
 sign.rotation.y=-PI/2;
 halo(4.57,2.32,3.07,1.7);
 orb(town,lantern,4.57,2.32,3.07,.132)
}
export function buildResidents(people){
 windowSeat();balcony();
 const pile=group(town,-20.36,0,-12.51);
 crate(pile,0,.181,0);crate(pile,0,.526,0);
 trays=crate(scene,-20.36,.865,-12.51);
 wall(-20.36,-12.51,1.08,.708,1.01);
 const baskets=new Map();
 for(const p of people){
  human(p);
  p.root.traverse(m=>{
   if(!m.isMesh)return;
   m.userData.owner=p;
   if(!baskets.has(m.geometry))baskets.set(m.geometry,[]);
   baskets.get(m.geometry).push(m)
  })
 }
 const shared=new T.MeshLambertMaterial();
 for(const [geo,list] of baskets){
  const m=new T.InstancedMesh(geo,shared,list.length);m.receiveShadow=true;m.frustumCulled=false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  list.forEach((a,i)=>m.setColorAt(i,a.material.color));scene.add(m);parts.push({m,list})
 }
}
export function animateResidents(S,t){
 lunch.visible=bowlFull(S);
 sign.visible=S.bond===4;
 trays.visible=!S.people[1].carry||!S.people[1].active;
 for(let i=0;i<laundry.length;i++){
  const a=laundry[i];a.visible=S.hour>=8.04+i*.19&&S.hour<17.94-i*.19;
  a.rotation.order='YXZ';a.rotation.x=-.194+.147*sin(t*2.381+i)+.072*cos(t*3.61+i*.45)
 }
 for(const p of S.people){
  const {root,head,body,hips,eyes,limbs,tray,id}=p;
  root.position.set(p.x,p.y,p.z);root.rotation.y=p.angle;
  p.draw=p.active&&root.position.distanceToSquared(camera.position)<1460;
  if(p.draw){
   // Hide a figure only while it cuts across the camera's line to the cat.
   const c=camera.position,dx=S.cat.x-c.x,dz=S.cat.z-c.z;
   const f=clamp(((p.x-c.x)*dx+(p.z-c.z)*dz)/(dx*dx+dz*dz+.001),0,1);
   const height=lerp(c.y,S.cat.y+1.09,f)-p.y;
   if(f<.985&&height>-.08&&height<3.18&&Math.hypot(c.x+f*dx-p.x,c.z+f*dz-p.z)<.692)p.draw=false
  }
  p.shadow.visible=p.draw;
  if(!p.draw)continue;
  p.shadow.position.set(p.x,p.y+.022,p.z);
  const step=sin(p.step)*p.speed,breath=.017*sin(2.47*t+id),pet=clamp(p.pet*3,0,1);
  const carrying=id===1?p.carry:id!==3&&!p.visiting;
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
   if(id===3){
    arm.rotation.x=-1.59+.464*sin(2.62*t+s*.44);
    arm.rotation.z=s*.61;elbow.rotation.x=-.466
   }
   if(!carrying&&s===-1&&p.greet>0&&!pet){
    arm.rotation.x=-.34;arm.rotation.z=-2.42+.321*sin(t*11);elbow.rotation.x=-.371
   }
   if(pet&&s===1){
    arm.rotation.x=-1.65+.213*sin(t*6.4);
    arm.rotation.z=-.287;elbow.rotation.x=.23
   }
  }
  root.updateMatrixWorld()
 }
 for(const {m,list} of parts){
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
