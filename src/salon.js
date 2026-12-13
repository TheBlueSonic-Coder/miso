import {T,PI,TAU,sin,cos,group,box,plane,cyl,orb,ring,line,shade,painted,batch} from './engine.js';
import {daylight} from './summer.js';
import {look,temperature} from './clay-settings.js';

const cream=0xffedc7,ivory=0xfff9ed,red=0xc84233,teal=0x187a78,ink=0x114454,
 honey=0xe7a652,gold=0xffc253,wood=0xa95732,dark=0x693925,leaf=0x559347;
const poster=(draw,w=512,h=w)=>new T.MeshLambertMaterial({map:painted(w,draw,h)});
function label(g,x,y,z,width,height,text,bg,fg='#fff4c5'){
 const panel=poster((q,w,h)=>{
  q.fillStyle=bg;q.fillRect(0,0,w,h);q.strokeStyle=fg;q.lineWidth=4;q.strokeRect(10,10,w-20,h-20);
  q.textAlign='center';q.textBaseline='middle';q.font='bold italic '+h*.66+'px Georgia, serif';
  q.fillStyle=fg;q.fillText(text,w/2,h*.52,w*.9)
 },768,Math.round(768*height/width));
 box(g,dark,x,y,z,width+.12,height+.12,.13,.06);
 plane(g,panel,x,y,z+.071,width,height)
}
function tiles(){
 const m=poster((q,w)=>{
  q.fillStyle='#ffe2bd';q.fillRect(0,0,w,w);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   q.fillStyle=['#de845c','#ea9668','#eea373','#e88c64','#d97753'][(i*7+j*3+i*j)%5];
   q.fillRect(i*128+1,j*128+1,126,126);
   q.save();q.translate(64+128*i,64+128*j);
   if(i%2&&j%2){
    q.fillStyle='#ffedc4';q.fillRect(-63,-63,126,126);
    for(let s=0;s<4;s++){
     q.rotate(PI/2);q.fillStyle='#227e82';q.beginPath();q.ellipse(0,34,10,23,0,0,TAU);q.fill();
     q.fillStyle='#22506c';q.beginPath();q.arc(58,58,20,0,TAU);q.fill();
    }
    q.fillStyle='#e6a24b';q.beginPath();q.arc(0,0,10,0,TAU);q.fill()
   }else{
    q.rotate(PI/4);q.fillStyle='#ffda9f';q.fillRect(-7,-7,14,14)
   }
   q.restore()
  }
 });
 m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(4,4);return m
}
// The postcard windows are painted in code. Their tint follows the town clock.
function seascape(){
 return new T.MeshBasicMaterial({map:painted(1024,(q,w,h)=>{
  const sky=q.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#45baff');sky.addColorStop(.64,'#fff4ce');
  q.fillStyle=sky;q.fillRect(0,0,w,h);
  const oval=(x,y,a,b,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,0,0,TAU);q.fill()};
  for(let i=0;i<7;i++)oval(320+i*49,244,80,27+sin(i)*13,'#fffbec');
  for(let i=0;i<10;i++)oval(i*121,500,156,110+93*cos(i*1.26),'#6bb4b0');
  q.fillStyle='#219fc1';q.fillRect(0,494,w,400);
  for(let i=0;i<80;i++)oval((i*199)%w,505+i*3,9+6*sin(i),1.5,'#89e7ec');
  for(let i=0;i<9;i++){
   const x=i*135-30,y=560+67*sin(i*2);
   q.fillStyle=['#fff0c4','#faa577','#ffd784'][i%3];q.fillRect(x,y,141,270);
   q.fillStyle='#da5b3e';q.fillRect(x-6,y-15,153,26);
   for(let j=0;j<2;j++){q.fillStyle='#216075';q.fillRect(x+17+j*57,y+39,35,59)}
  }
  for(let i=0;i<22;i++)oval((i*141)%w,780,77,52+38*cos(i),'#78a33e')
 },832)})
}
// Enamel travel prints on the plaster opposite the windows.
function print(motif){
 return poster((q,w,h)=>{
  const lemon=motif===0,sail=motif===1;
  const ellipse=(x,y,a,b,angle,c)=>{
   q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,angle,0,TAU);q.fill()
  };
  q.fillStyle=['#297e87','#f6875e','#ffe391','#237692'][motif];q.fillRect(0,0,w,h);
  const fg=motif===2?'#1a5766':'#fff3cf';
  q.fillStyle=fg;q.font='bold 55px Georgia';q.textAlign='center';
  q.fillText(['LIMONI','MARINA','CAFFÈ','SOLE'][motif],256,77);
  if(lemon){
   ellipse(191,291,109,75,-.5,'#ffce29');ellipse(318,332,83,59,.29,'#ffb514');
   ellipse(202,170,93,33,.61,'#83bc61');ellipse(339,183,78,32,-.7,'#1a5555');
   ellipse(169,268,35,9,-.64,'#ffec89')
  }else if(motif===2){
   ellipse(250,359,175,35,0,'#23787a');ellipse(364,262,62,55,0,'#ce4e38');
   ellipse(364,262,39,32,0,'#ffe391');
   ellipse(237,239,126,123,0,'#df5b40');q.fillStyle='#ffe391';q.fillRect(0,100,w,111);
   ellipse(237,212,126,35,0,'#fff6d7');ellipse(237,216,110,26,0,'#553326');
   ellipse(239,216,55,11,0,'#c67538')
  }else{
   ellipse(sail?369:256,231,sail?64:117,sail?64:117,0,'#ffcb4c');
   for(let j=0;j<3;j++){
    q.fillStyle=['#44c1be','#1381a1','#195073'][j];q.fillRect(0,289+j*49,w,h)
   }
   if(sail){
    q.fillStyle=fg;q.beginPath();q.moveTo(238,98);q.lineTo(130,289);q.lineTo(238,289);q.fill();
    q.beginPath();q.moveTo(251,128);q.lineTo(330,289);q.lineTo(251,289);q.fill();
    q.fillStyle='#1a4250';q.fillRect(121,299,229,24)
   }else for(let j=0;j<3;j++){
    q.fillStyle=fg;q.fillRect(185+j*17,307+j*48,142-34*j,8)
   }
  }
 },512,448)
}
function windowBay(g,view){
 box(g,wood,0,.49,0,5,.98,.22);
 box(g,cream,0,5.6,0,5,2.8,.22);
 const pane=plane(g,view,0,2.58,-.09,5.01,3.34);pane.receiveShadow=false;
 for(const x of [-2.44,-1.22,0,1.22,2.44])box(g,ivory,x,2.64,.06,.1,3.47,.2);
 for(const y of [1,3.39,4.22])box(g,ivory,0,y,.06,5,.13,.24);
 for(let i=0;i<10;i++){
  const x=(i-4.5)*.5,c=i%2?cream:red;
  box(g,c,x,4.11,.17,.502,.6,.17);
  orb(g,c,x,3.84,.17,.25,.18,.1)
 }
}
function tree(g,x,z){
 const a=group(g,x,0,z,0,'leaf');
 shade(a,0,0,2.5);cyl(a,red,0,.45,0,.56,.38,.88);
 cyl(a,wood,0,.9,0,.61,.61,.17);ring(a,cream,0,.69,0,.53,.04);
 cyl(a,dark,0,1.36,0,.085,.12,1.28);
 for(let i=0;i<13;i++){
  const t=i*2.4,r=.44+.18*sin(i*4),y=1.77+i*.11;
  orb(a,[leaf,0x8abb3e,0x418250][i%3],r*cos(t),y,r*sin(t),.48,.46,.52,8);
  if(i%2)orb(a,0xffcf21,r*1.7*cos(t),y-.21,r*1.7*sin(t),.121,.15,.119,9)
 }
}
function cup(parent,x,y,z,c){
 const g=group(parent,0,0,0,0,'glaze');
 cyl(g,cream,x,y+.035,z,.23,.205,.05,20);
 cyl(g,c,x,y+.17,z,.162,.116,.238,20);cyl(g,dark,x,y+.292,z,.145,.145,.01,20);
 ring(g,c,x+.163,y+.17,z,.08,.026,12).rotation.x=0
}
function tableSet(g,table,chairs){
 const a=group(g,table.x,0,table.z,0,'wood');
 shade(a,0,0,3.5);
 cyl(a,ink,0,.09,0,.37,.52,.17);cyl(a,teal,0,.75,0,.12,.16,1.3);
 box(a,wood,0,1.318,0,2.06,.17,2.06,.08);
 const cloth=poster(q=>{
  q.fillStyle='#fffbe4';q.fillRect(0,0,512,512);q.fillStyle='#ee4b43aa';
  for(let i=0;i<512;i+=64){q.fillRect(i,0,32,512);q.fillRect(0,i,512,32)}
 });
 plane(a,cloth,0,1.416,0,2.04,2.04).rotation.x=-PI/2;
 cup(a,-.69,1.42,-.67,teal);
 for(const {x,z,side} of chairs){
  const b=group(g,x,0,z,side*PI/2,'wood');
  shade(b,0,0,1.9);
  // A brass foot rail under the front edge of the taller café chairs.
  line(b,gold,[-.424,.237,-.431],[.424,.237,-.431],.042);
  for(const i of [-1,1])for(const j of [-1,1])line(b,teal,[i*.46,.02,j*.46],[i*.4,.65,j*.4],.059);
  box(b,teal,0,.58,0,1.14,.15,1.14,.1);
  box(b,gold,0,.708,0,1.07,.1,1.08,.23);
  for(const i of [-1,0,1])box(b,teal,i*.46,1,.51,.1,.9,.096);
  box(b,teal,0,1.39,.51,1.077,.26,.13,.17)
 }
}
function counter(g){
 const a=group(g,0,0,-4.96,0,'wood');
 shade(a,0,.6,12,4);
 box(a,ink,0,.75,0,9.22,1.52,2.6);
 for(let i=-4;i<=4;i++){
  box(a,teal,i,.82,1.316,.95,1.24,.08,.04);
  box(a,0x2d9290,i,.82,1.36,.8,1.07,.03);
  orb(a,gold,i,1.18,1.402,.056)
 }
 box(a,honey,0,.16,1.33,9.4,.14,.13);
 box(a,dark,0,1.496,0,9.5,.18,2.85,.034);
 box(a,0xf4ba74,0,1.609,0,9.53,.121,2.88,.045);
 // Polished lever machine and espresso cups.
 const machine=group(a,-2.99,1.67,.28,0,'glaze');
 box(machine,red,0,.61,-.22,2.33,1.22,.85,.12);
 box(machine,ink,0,.18,.28,2.18,.21,.97,.09);
 box(machine,red,0,1,.21,2.34,.42,1.01,.12);
 for(const s of [-1,1]){
  const x=s*.56;
  cyl(machine,gold,x,.744,.43,.175,.141,.23);
  line(machine,dark,[x,.72,.41],[x+s*.33,.73,.79],.043);
  cup(machine,x,.29,.49,ivory);
  orb(machine,cream,x,1,.711,.066)
 }
 // A two-tier pastry case with brass trim and a clear front.
 const display=group(a,2.99,1.67,.28);
 for(const s of [-1,1])for(const k of [-1,1])box(display,gold,s*1.17,.56,k*.74,.067,1.16,.067);
 for(const y of [.08,.6,1.146])box(display,y===1.146?wood:cream,0,y,0,2.44,.09,1.58,.04);
 for(let layer=0;layer<2;layer++)for(let k=0;k<6;k++){
  const x=(k%3-1)*.71,z=k<3?.36:-.34,y=.216+.52*layer;
  if(!layer){
   cyl(display,0xda7c31,x,y,z,.247,.176,.172);orb(display,ivory,x,y+.095,z,.201,.12,.2,9);
   orb(display,red,x,y+.22,z,.072)
  }else{
   for(let i=-2;i<=2;i++)orb(display,i%2?0xf59c31:0xffbf58,x+i*.102,y,z+i*i*.041,.11,.134-.017*Math.abs(i),.162,8)
  }
 }
 plane(display,new T.MeshBasicMaterial({color:0xadeeff,transparent:true,opacity:.16,depthWrite:false}),0,.57,.773,2.37,1.11);
 // A walnut dresser, painted sign and rows of colourful ceramics.
 box(a,dark,0,3.35,-1.16,9.5,3.62,.35);
 box(a,0x854930,0,3.37,-.963,9.24,3.4,.11);
 for(const x of [-4.59,-1.89,1.89,4.59])box(a,honey,x,3.37,-.76,.115,3.48,.44);
 for(const y of [2.02,3.02,4.02,5.06]){
  box(a,wood,0,y,-.82,9.5,.15,.68);
  box(a,honey,0,y+.05,-.472,9.5,.06,.06);
  if(y<5)for(const s of [-1,1])for(let j=0;j<4;j++){
   const x=s*(2.35+j*.59),c=[ivory,teal,red,gold][(j+Math.floor(y))%4];
   if(y<4)cup(a,x,y+.08,-.72,c);
   else{
    cyl(a,c,x,4.37,-.72,.211,.22,.52);cyl(a,honey,x,4.65,-.72,.22,.22,.079);
    box(a,cream,x,4.374,-.502,.247,.217,.025)
   }
  }
 }
 label(a,0,3.68,-.334,3.54,1.21,'Caffè Sole','#15565b');
 label(a,0,2.53,-.414,3.2,.61,'Espresso   •   Dolci','#963731');
}
function doorway(g){
 box(g,wood,0,1.88,0,2.96,3.76,.32);
 box(g,teal,0,1.82,.18,2.55,3.64,.13);
 for(const x of [-.55,.55]){
  box(g,ink,x,1,.26,.96,1.43,.065);
  box(g,0x399b95,x,1,.31,.74,1.2,.064);
  box(g,0xa4dae2,x,2.63,.26,.97,1.327,.068)
 }
 label(g,0,2.69,.43,1.89,.645,'Piazza','#ad3834');
 orb(g,gold,.93,1.59,.5,.125);
 box(g,ink,0,.02,1.16,3.25,.04,1.48);
 for(let k=-2;k<=2;k++)box(g,k%2?cream:red,k*.54,.049,1.16,.22,.016,1.36)
}
export function buildSalon({centre,W,D,ceiling,table,chairs,trees,basket,seat}){
 const scene=new T.Scene(),g=group(scene,centre,0,0,0,'plaster');
 const light=new T.HemisphereLight(0xfff6e3,0xffc399,1.89),interiorDusk=new T.Color(0xffb79c);
 const sun=new T.DirectionalLight(0xffe3a1,2.4);
 sun.position.set(centre+12,7,4);sun.target.position.set(centre,0,-1);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.5,far:36});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018;sun.shadow.bias=-.0002;
 scene.add(light,sun,sun.target);
 const lamp=new T.PointLight(0xffaf55,12,12,1.64);lamp.position.set(centre,4.22,-1.9);scene.add(lamp);
 const view=seascape();
 const floor=plane(g,tiles(),0,0,0,W*2+.1,D*2+.1);
 floor.rotation.x=-PI/2;floor.userData.finish='glaze';
 box(g,cream,0,ceiling+.08,0,W*2+.4,.16,D*2+.4);
 for(const s of [-1,1]){
  const a=group(g,0,0,s*D,s===1?PI:0);
  box(a,0xffd293,0,3.7,-.13,W*2+.42,7.44,.26);
  for(const [y,h,c] of [[.63,1.26,teal],[1.29,.15,honey],[5.75,.24,wood],[.09,.18,dark]])
   box(a,c,0,y,.034,W*2,h,.096);
  if(s===1)doorway(a);
  for(const x of [-3.68,3.68])if(s===1){
   box(a,wood,x,3.13,.14,2.64,2.38,.18);
   box(a,cream,x,3.13,.23,2.49,2.21,.11);
   plane(a,print(x<0?2:3),x,3.13,.31,2.27,1.98);
  }
 }
 const left=group(g,-W,0,0,PI/2);
 box(left,0xffdc9e,0,3.7,-.13,D*2,7.46,.26);
 box(left,teal,0,.64,0,D*2,1.28,.132);
 box(left,honey,0,1.26,.07,D*2,.12,.12);
 for(let j=-1;j<=1;j++){
  const x=j*3.5;
  box(left,wood,x,3.26,.09,2.9,2.58,.16);
  box(left,cream,x,3.26,.18,2.7,2.39,.12);
  if(j)plane(left,print(j<0?0:1),x,3.26,.25,2.43,2.1);
  else{
   box(left,0x204749,x,3.26,.26,2.5,2.18,.07);
   for(const [y,t] of [[3.92,'Dolci'],[3.26,'Cannoli'],[2.6,'Gelato']])label(left,0,y,.33,2.26,.51,t,'#204749')
  }
 }
 const right=group(g,W,0,0,-PI/2);
 for(const x of [-2.5,2.5])windowBay(group(right,x,0,0),view);
 for(const x of [-5.7,5.7])box(right,cream,x,3.7,0,1.4,7.4,.22);
 box(right,cream,0,7.22,0,D*2,.54,.26);
 for(let x=-6;x<=6;x+=3)box(g,wood,x,7.22,0,.29,.39,2*D);
 const bulb=new T.MeshBasicMaterial({color:0xffefb2});
 const pendants=[];
 for(let x of [-3.17,0,3.17]){
  const hook=group(scene,centre,0,0);
  const y=x?4.28:4.99;
  cyl(hook,dark,x,(y+ceiling)/2,-2.56,.032,.032,ceiling-y);
  cyl(hook,gold,x,y+.22,-2.56,.094,.158,.19);
  cyl(hook,x?red:teal,x,y,-2.56,.18,.53,.42,24);
  ring(hook,gold,x,y-.19,-2.56,.521,.034);
  orb(hook,bulb,x,y-.216,-2.56,.22);
  pendants.push({hook,bounds:new T.Box3().setFromObject(hook).expandByScalar(.18)})
 }
 counter(g);tableSet(g,table,chairs);
 for(const [x,z] of trees)tree(g,x,z);
 const bed=group(g,basket.x-centre,0,basket.z,0,'fabric');
 shade(bed,0,0,3.9,3.1);
 bed.scale.z=.84;
 cyl(bed,wood,0,.18,0,1.1,.96,.31,32);
 for(let i=0;i<5;i++)ring(bed,i%2?wood:honey,0,.09+i*.073,0,1+i*.03,.053);
 orb(bed,red,0,.31,0,1.04,.112,1.04);
 for(let i=0;i<44;i++){
  let t=i*TAU/44;orb(bed,i%2?honey:0xffc66a,1.11*sin(t),.42,1.11*cos(t),.11,.078,.11,8)
 }
 const bench=group(g,seat.x-centre,0,seat.z,0,'wood');
 box(bench,wood,0,.41,0,1.87,.82,4.8,.034);
 for(let j=-1;j<=1;j++){
  box(bench,honey,-.941,.44,j*1.57,.05,.55,1.43);
  orb(bench,dark,-.998,.47,j*1.57,.061)
 }
 box(bench,cream,0,.915,0,1.94,.19,4.83,.15);
 for(let i=-7;i<=7;i++)box(bench,red,0,.924,i*.314,1.95,.18,.143,.14);
 for(const z of [-1.85,1.85])box(bench,gold,.62,1.32,z,.39,.72,.78,.26).rotation.z=-.31;
 batch(g,scene);
 const nightBlue=new T.Color(0x414473),dayWhite=new T.Color(0xffffff),sunset=new T.Color(0xffac79);
 const ray=new T.Ray(),target=new T.Vector3(),hit=new T.Vector3();
 return {scene,update(hour,camera,cat){
  if(camera){
   target.set(cat.x,cat.y+.81,cat.z);
   ray.origin.copy(camera.position);
   ray.direction.subVectors(target,ray.origin).normalize();
   for(const {hook,bounds} of pendants){
    hook.visible=!bounds.containsPoint(ray.origin)&&(!ray.intersectBox(bounds,hit)||ray.origin.distanceTo(hit)>ray.origin.distanceTo(target))
   }
  }
  const {day,warm,night}=daylight(hour);
  temperature(sun.color.setHex(0xffe5b1));
  temperature(light.color.setHex(0xfff4e7).lerp(interiorDusk,warm*.464),.83);
  temperature(light.groundColor.setHex(0xffb695),.61);
  sun.intensity=(day*2.61+warm*.54)*look.sun/100;
  sun.shadow.intensity=.99-look.shadow*.0023;
  light.intensity=1.32+.482*day+.17*warm;
  lamp.intensity=(9+night*42)*(.85+.0015*look.sun);
  view.color.copy(nightBlue).lerp(dayWhite,day).lerp(sunset,warm)
 }}
}
