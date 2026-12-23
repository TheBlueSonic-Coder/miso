import {T,PI,TAU,group,orb,box,cyl,line,ring,plane,painted,shade,wall,batch,sin,cos,lerp,clamp} from './engine.js';
import {attic} from './soffitta.js';
import {atelier} from './atelier.js';
import {bakehouse} from './bakehouse.js';
import {daylight,haze} from './summer.js';
import {poseTime} from './animation.js';
import {look,temperature} from './clay-settings.js';
import {slab,rolled} from './mould.js';
import {salt,flour,teal,ruby,ink,ochre,oak,wood,wheat,door,flowers,mat,cordLights} from './dollhouse.js';

const postcards=[];
// Three very small paintings serve every window. The mullions and the
// flowers sit in front of the view so the layers separate on an orbit.
function postcard(phase){
 if(postcards[phase])return postcards[phase];
 return postcards[phase]=painted(768,(q,w,h)=>{
  const night=phase===2;
  const sky=q.createLinearGradient(0,0,0,h*.66);
  sky.addColorStop(0,['#4fc3fb','#8b5299','#161841'][phase]);
  sky.addColorStop(.57,['#b8ebfb','#fb7d8c','#364481'][phase]);
  sky.addColorStop(1,['#fff1bd','#ffda75','#fc8e86'][phase]);
  q.fillStyle=sky;q.fillRect(0,0,w,h);
  const oval=(c,x,y,r,s=r)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,r,s,0,0,TAU);q.fill()};
  const rect=(c,...a)=>{q.fillStyle=c;q.fillRect(...a)};
  const triangle=(c,x,y,w,h)=>{q.fillStyle=c;q.beginPath();q.moveTo(x,y);q.lineTo(x,y+h);q.lineTo(x+w,y+h);q.fill()};
  if(night)for(let i=0;i<93;i++)oval('#fff6c9',i*769%751,84+79*sin(i*129),i%3===1?1.9:1);
  const sunX=phase===1?479:245;
  oval(night?'#fff4b9':'#fff5ca',sunX,phase===1?284:116,47);
  if(!night)for(let i=0;i<8;i++)oval('#fff4df',77+22*i,85+12*sin(i),38,17+i%3*7);
  for(let i=0;i<9;i++)oval(night?'#343466':phase?'#b07486':'#75baca',i*116,352,130,62+21*cos(i*23));
  rect(['#1d9fc0','#7d60b6','#1b3467'][phase],0,307,w,h-307);
  for(let i=0;i<93;i++)rect(night?'#717acd':'#ffdca7',i*179%w,311+(i*61)%133,3+i%25,1+i%2);
  for(let i=0;i<19;i++)oval('#ffdf8b',sunX+22*sin(i*7),313+6.9*i,7*(1+sin(i*5))+i,1.36);
  const grass=night?'#213367':'#548648',stone=night?'#7a586f':'#d7936a';
  oval(grass,168,307,160,49);oval(stone,155,319,152,19);
  for(let i=0;i<4;i++){
   const x=36+47*i,y=243-i*4;rect(night?'#9a676a':'#ffdeb0',x,y,51,49);
   rect('#ce5a43',x-2,y-7,55,10);
   for(let j=0;j<2;j++)rect(night?'#ffda70':'#21566d',x+7+j*21,y+9,9,17)
  }
  oval(grass,273,254,10,39);
  rect('#fff3ce',216,167,38,113);rect('#d8513a',216,203,38,28);
  rect('#302743',205,159,60,10);rect('#572d30',220,133,29,27);rect('#ffe794',223,135,23,23);
  oval('#c64142',234,132,22,11);
  if(phase){oval('#fff69a',235,146,9);q.fillStyle='#fff2a050';q.beginPath();q.moveTo(238,146);q.lineTo(620,106);q.lineTo(620,185);q.fill()}
  for(let j=0;j<2;j++){
   const x=362+251*j,y=352+j*48;
   rect('#7c4729',x,y-91,5,90);triangle('#fff3d5',x-4,y-88,-53,77);triangle('#ffcca0',x+9,y-60,35,51);
   oval(j?'#d1563a':'#f39337',x,y,55,10);rect('#fff4c8',x-51,y-7,102,5)
  }
 },448)
}
// Glimpse of the opposite lane through the small round opening. Keeping
// this separate avoids putting the lighthouse on three sides of the loft.
const lanes=[];
function streetWindow(phase){
 if(lanes[phase])return lanes[phase];
 return lanes[phase]=painted(448,(q,w,h)=>{
  q.fillStyle=['#65c9ff','#fa817b','#203057'][phase];q.fillRect(0,0,w,h);
  const patch=(colour,x,y,u,v,r=5)=>{
   q.fillStyle=colour;q.beginPath();q.roundRect(x,y,u,v,r);q.fill()
  };
  q.shadowBlur=5;q.shadowColor='#501d2459';q.shadowOffsetY=4;
  for(const [x,y,c] of [[-59,153,'#ffc27b'],[172,101,'#ffc4a5'],[323,166,'#ed8557']]){
   patch(c,x,y,191,386);
   for(let j=0;j<8;j++)patch(j%2?'#be4636':'#dc5424',x-13+j*27,y-18,29,33,10);
   for(let k=0;k<2;k++){
    const z=y+56+143*k;
    patch('#f6e5c0',x+52,z,87,88);
    patch(phase===2?'#ffcc6b':'#334558',x+59,z+5,73,76);
    patch('#fff6db',x+91,z,7,87);
    for(const s of [24,135])for(let j=0;j<9;j++)patch('#17898d',x+s,z+10*j,32,11,3)
   }
  }
  q.strokeStyle='#5c342c';q.lineWidth=5;
  q.beginPath();q.moveTo(0,129);q.quadraticCurveTo(199,249,w,200);q.stroke();
  for(let j=0;j<6;j++){
   const y=185+29*Math.sin((j-1)*.65),x=j*72+12;
   patch(['#ffe0b1','#1c8292','#df5644'][j%3],x,y,55,86,6);
   patch('#ffc979',x+21,y-11,11,28);
   patch('#fff6d4',x,y+66,55,6,3)
  }
  q.fillStyle=['#ffb24f0a','#ff9b6157','#1d124e8f'][phase];q.fillRect(0,0,w,h)
 })
}
function windowSet(g,x,y,z,angle,w,h,sky){
 const a=group(g,x,y,z,angle,'wood');
 slab(a,oak,0,0,0,w+.34,h+.37,.149,.07);
 plane(a,sky,0,0,.102,w,h);
 for(const side of [-1,1]){
  for(const u of [w*.258,w*.5])slab(a,salt,u*side,0,.126,.106,h+.13,.134,.051);
  slab(a,salt,0,h*.5*side,.149,w+.25,.14,.18,.063);
  const s=group(a,(w/2+.44)*side,0,.169,-.28*side);
  slab(s,ink,0,0,0,.732,h+.171,.111,.051);
  for(let j=0;j<10;j++)slab(s,teal,0,(j-4.5)*h*.095,.075,.629,h*.08,.144,.059).rotation.x=-.12
 }
 slab(a,salt,0,h*.214,.149,w,.081,.133,.036);
 rolled(a,wood,0,-h*.5-.087,.26,w+.49,.19,.612,.09,2);
 flowers(a,w*.434,-h*.5+.02,.342,.664)
}
function shell(g,id,W,D,H,sky,lane){
 const attic=id==='attic',baker=id==='bakery';
 const colour=attic?0xffd39b:baker?0xffce92:0xffe3be;
 const trim=attic?wood:baker?0x249493:0x1a7482;
 const floor=group(g,0,0,0,0,baker?'glaze':'wood');
 if(baker){
  const map=painted(512,(q,n)=>{
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    q.save();q.translate(i*128+64,j*128+64);q.fillStyle='#d99865';q.fillRect(-64,-64,128,128);
    q.fillStyle=(i+j)%2?'#eab177':'#f8ce93';q.beginPath();q.roundRect(-62,-62,124,124,9);q.fill();
    if(i%2&&j%2){
     for(let k=0;k<8;k++){q.rotate(PI/4);q.beginPath();q.ellipse(28,0,18,6,0,0,TAU);q.fillStyle=k%2?'#d35431':'#288a85';q.fill()}
     q.fillStyle='#ffebbe';q.beginPath();q.arc(0,0,12,0,TAU);q.fill()
    }else{q.rotate(PI/4);q.fillStyle='#fff2c1';q.fillRect(-7,-7,14,14)}
    q.restore()
   }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,4);
  plane(floor,new T.MeshLambertMaterial({map}),0,0,0,2*W,2*D).rotation.x=-PI/2
 }else{
  box(floor,oak,0,-.146,0,2*W,.2,2*D);
  for(let i=0;i<19;i++){
   const z=-D+(i+.5)*D*2/19;
   for(let j=-1;j<=1;j++){
    const x=(i%2?1:-1)*1.59+j*6.8;
    rolled(floor,[0xd3894c,0xc98243,0xdf9751,0xd88d53][(j+7+i*7)%4],x,-.088,z,6.786,.17,.663,.047,2);
    for(const s of [-1,1])orb(floor,wood,x+s*3.17,0,z,.032,.008,.032,6)
   }
  }
 }
 for(let i=0;i<4;i++){
  const w=i%2?D:W;
  const a=group(g,[0,-W,0,W][i],0,[-D,0,D,0][i],PI*i/2);
  const outer=box(a,colour,0,H/2,-.147,w*2+.34,H+.04,.31);
  outer.castShadow=false;
  for(let j=0;j<Math.round(w*2/.51);j++)box(a,trim,-w+.25+j*.51,.57,.036,.506,1.14,.109,.06);
  for(const [h,b,c]of [[.12,.24,oak],[1.11,.139,wheat],[1.26,.07,salt],[5.98,.182,wood]])slab(a,c,0,h,.112,w*2,b,.193,.034);
  for(const s of [-1,1])slab(a,wood,s*(w-.14),3.7,.086,.26,7.46,.257,.053);
  if(i===2)door(a,0,.13,0,attic?'Il Forno':baker?'Cortile':'Piazza',baker?ruby:teal);
  if(i===3)windowSet(a,1.92,3.59,.059,0,4.71,3.38,baker?sky:lane)
 }
 for(let j=-3;j<=3;j++)slab(g,oak,j*1.98,H-.22,0,.228,.431,D*2,.053);
 box(g,0xffeac7,0,H+.08,0,W*2+.1,.18,D*2+.1).castShadow=false;
 mat(g,0,5.36,2.77,1.55,attic?teal:ruby);
 if(!baker)windowSet(g,attic?-.47:1.65,3.297,-D+.052,0,attic?6.64:3.92,attic?3.42:2.97,sky);
 cordLights(g,0,5.913,-4.94,12.5,14,.739);
 if(attic)for(const s of [-1,1]){
  for(let z of [-5.94,-.37,5.51])slab(g,wood,s*3.59,5.976,z,7.551,.361,.334,.129,1).rotation.z=-s*.378;
  for(let x of [4.71,5.71,6.56])slab(g,oak,s*x,7.39-.398*x,0,.253,.26,D*2,.098)
 }
}
// Shafts on the boards travel with the sun. The dust is a single
// instanced draw and is skipped in Eco.
function sunlight(a){
 const glint=new T.MeshBasicMaterial({color:0xffcb63,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const rays=group(a,3.41,.019,2.04,-.33);
 for(let j=-1;j<=1;j++)slab(rays,glint,0,0,j*1.36,5.28,.009,1.16,.004).castShadow=false;
 const dust=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:haze,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),29);
 const point=new T.Object3D();dust.frustumCulled=false;a.add(dust);
 return (t,camera,light,eco)=>{
  rays.position.x=3.21+1.39*light.sun.x;rays.rotation.y=-.25-.61*light.sun.x;
  rays.visible=light.day>.11;glint.opacity=.146*light.day;
  dust.visible=rays.visible&&!eco;
  if(!dust.visible)return;
  for(let j=0;j<dust.count;j++){
   point.position.set(3.5+1.99*sin(j*13+t*.178),.61+((j*4.3+.138*t)%3.79),2+1.88*cos(j*5+t*.377));
   point.quaternion.copy(camera.quaternion);point.scale.setScalar(.052+.036*sin(2*t+j));
   point.updateMatrix();dust.setMatrixAt(j,point.matrix)
  }
  dust.instanceMatrix.needsUpdate=true
 }
}
export function furnish(id,centre,W,D,H){
 const scene=new T.Scene(),g=group(null,centre,0,0,0,'plaster'),live=group(scene,centre,0,0);
 const sky=new T.MeshBasicMaterial({map:postcard(0)});
 const lane=id==='bakery'?null:new T.MeshBasicMaterial({map:streetWindow(0)});
 shell(g,id,W,D,H,sky,lane);
 const cloud=sunlight(live);
 const sun=new T.DirectionalLight(0xffe4aa,2),light=new T.HemisphereLight(0xfff4e1,0xfac2a4,1.84);
 sun.position.set(centre+12,9,5);sun.target.position.set(centre,0,0);sun.castShadow=true;
 sun.shadow.mapSize.set(768,768);
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.5,far:36});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.023;sun.shadow.bias=-.00021;
 const lamp=new T.PointLight(0xffad52,17,12,1.5);
 lamp.position.set(centre+(id==='bakery'?-3.2:0),id==='bakery'?2.36:4.3,-2.22);
 scene.add(light,sun,sun.target,lamp);
 const solid=(x,z,w,d,h,b=0,kind='solid')=>wall(centre+x,z,w,d,h,b,kind);
 const parts={g,live,solid,centre,sky,lane};
 const decorate=id==='bakery'?bakehouse(parts):id==='tailor'?atelier(parts):attic(parts);
 batch(g,scene);
 return {scene,update(hour,camera,cat,t,S,dt){
  const lightState=daylight(hour),{day,warm,night}=lightState;
  const phase=night>.69?2:warm>.39?1:0;
  sky.map=postcard(phase);if(lane)lane.map=streetWindow(phase);
  sky.color.setRGB(.78+.22*day,.79+.21*day,.93-.18*warm);
  temperature(sun.color.setHex(0xffe3ac));temperature(light.color.setHex(0xfff3e0),.85);
  sun.intensity=(.45+day*1.91+warm*.37)*look.sun/100;
  sun.shadow.intensity=.99-look.shadow*.0023;
  light.intensity=1.33+.49*day+.22*warm;
  lamp.intensity=(id==='bakery'?24+sin(8*t)*1.6:11)+night*32;
  cloud(t,camera,lightState,S.usingEco?.());
  decorate(poseTime(t,S.stopMotion,0),S,dt,camera)
 }}
}
