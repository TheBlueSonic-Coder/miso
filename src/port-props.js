import {PI,TAU,clamp,group,mesh,geo,box,line,orb,cyl,ring,shade,wall,town,sin,cos,v} from './engine.js';
import {moving} from './motion.js';
import {poseTime} from './animation.js';
import {hull} from './harbour.js';
import {slab,rolled} from './mould.js';
import {cord,cordGeometry,thrown} from './sculpt.js';
import {fishMark} from './borgo.js';
import {loft} from './quayside.js';
import {halo,lantern} from './summer.js';

const teal=0x147879,lagoon=0x179fa5,night=0x254459,cream=0xfff2ce,red=0xdf463a,sun=0xffb126,
 rope=0xf2c27e,wheat=0xd98d43,oak=0x8c4a31,bark=0x623729;
const art={};
export const cork={x:-44.9,z:-4.02};
export const coil={x:-43.12,z:4.77};
export const hamper={x:-44.51,y:.094,z:-.372,r:2.09,action:'hide',label:'Hide in the fish basket'};
export const shoal={x:-46.63,z:-12.914};
// Keep the shoal outside the breakwater, clear of the returning hull.
export const feeding={x:-48.61,z:-13.19};
export const brass={x:-43.08,z:-12.31};
export const lookout={x:loft.x,z:loft.z,y:0};
export const portSpots=[
 {...cork,y:.846,action:'float',r:1.79,label:'Bat the cork float'},
 {...shoal,y:-.31,action:'shoal',r:1.72,label:'Watch the shoal'},
 {...brass,y:1.76,action:'ring',r:1.45,label:'Ring the landing bell'},
 {...coil,y:.18,action:'coil',r:1.66,label:'Nap in the rope coil'}
];
export const hoop=(p,c,x,y,z,s)=>{
 const m=ring(p,c,x,y,z,.239,.052,16);
 m.scale.setScalar(s);return m
};
// Reuse one set of moving draw shapes for the boats, shutters and fish cart.
export const trim=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d,.16);
export const pin=(p,c,x,y,z,r,h)=>cyl(p,c,x,y,z,r,r,h,8);
export function sardine(p,x,y,z,a=0,s=.5){
 const g=group(p,x,y,z,a);g.scale.setScalar(s);
 orb(g,0xa8d9cf,0,0,0,.474,.117,.135,10);
 orb(g,teal,-.034,.057,0,.456,.087,.127,10);
 for(const side of [-1,1]){
  orb(g,lagoon,-.465,side*.069,0,.155,.067,.052,8).rotation.z=-side*.58;
  orb(g,night,.296,.064,.097*side,.039,.039,.026,8)
 }
 return g
}
export function fishBasket(parent,x,y,z,r,h,mobile=false){
 const g=group(parent,x,y,z,0,'wood');
 // An open basket with a rolled rim, reeds running up the sides and a
 // separate dark inside. Wicker bands keep their full round cross section.
 const shell=geo('basket-willow',()=>thrown([[0,0],[.74,0],[.8,.051],[.942,.86],[.98,.931],[.945,.966],[.87,.946],[.742,.12],[.7,.102],[0,.102]],24));
 mesh(g,shell,0xc27438,0,0,0,r,h,r);
 for(let j=0;j<6;j++){
  const s=r*(.836+.026*j);
  const band=ring(g,j===5?rope:j%2?wheat:0xe9a855,0,h*(.12+.168*j),0,1,.066,24);
  band.scale.set(s,s,h*(j===5?1.066:.827));
  band.rotation.x+=.013*sin(j*6.9)
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  const peg=group(g,0,0,0,a);
  pin(peg,rope,0,h*.49,.927*r,.031,h*.964).rotation.x=.162*r/h
 }
 for(const side of [-1,1]){
  const tab=group(g,side*r,0,0,side*PI/2);
  const label=trim(tab,cream,0,h*.5,.077,.807,.417,.089);
  label.rotation.z=.045*side;
  fishMark(tab,0,h*.53,.124,red,.77)
 }
 if(!mobile){wall(x,z,r*1.84,r*1.84,h,0,'carton');shade(g,0,0,3*r)}
 return g
}
function mooring(x,z){
 const g=group(town,x,0,z,0,'wood');
 cyl(g,oak,0,-.31,0,.187,.206,1.72,10);
 for(let j=0;j<4;j++)ring(g,j%2?rope:cream,0,.161+.071*j,0,.197,.046,12);
 orb(g,wheat,0,.556,0,.189,.044,.188);
 wall(x,z,.386,.386,.576);shade(g,0,0,.88)
}
function ropeBed(){
 const bed=group(town,coil.x,0,coil.z,0,'fabric');
 shade(bed,0,0,3.48);
 orb(bed,0xc36a3d,0,.042,0,1.09,.092,1.056,16);
 const points=Array.from({length:141},(_,i)=>{
  const u=i/140,a=u*TAU*5.06,r=.986+.045*sin(3*a)-.069*cos(1.85*a);
  return [r*sin(a),.072+.411*u+.031*sin(a*2.1),r*cos(a)]
 });
 mesh(bed,geo('sleep-coil',()=>cordGeometry(points,u=>.073+.007*sin(u*234),165,6)),rope,0,0,0);
 cord(bed,'coil-tip',rope,[points.at(-1),[.71,.4,1.004],[.79,.081,1.24],[1.43,.046,1.153]],.067,14,7);
 for(let i=0;i<3;i++)orb(bed,teal,-.778,.455-.116*i,.66,.15,.101,.104,8);
 art.line=group(moving,cork.x,1.969,cork.z);
 line(art.line,bark,[0,0,0],[0,-1.216,0],.022);
 for(let i=0;i<3;i++){
  orb(art.line,i===1?cream:red,0,-.971-.133*i,0,.143,.145,.148,10)
 }
 line(town,oak,[-45.6,2.211,cork.z],[cork.x,1.97,cork.z],.065);
 fishBasket(town,hamper.x,0,hamper.z,.935,1.04);
 const mat=group(town,loft.x,lookout.y,loft.z,0,'fabric');
 wall(loft.x,loft.z,2.65,2.7,lookout.y,lookout.y-.54,'deck');
 slab(mat,oak,0,-.265,0,2.61,.527,2.67,.112);
 rolled(mat,teal,0,.016,0,2.617,.15,2.694,.074);
 for(const side of [-1,1]){
  for(let j=0;j<2;j++)slab(mat,cream,0,.099,side*(1.12-j*.14),2.512,.035,.083,.017);
  for(let j=0;j<11;j++)box(mat,rope,side*1.317,.05,(j-5)*.215,.203,.04,.064,.16)
 }
 const lamp=group(mat,1.058,.061,-1.023);
 cyl(lamp,oak,0,.114,0,.163,.201,.202);
 orb(lamp,lantern,0,.353,0,.138,.197,.138);
 cyl(lamp,night,0,.573,0,.046,.188,.127);
 halo(loft.x+1.058,lookout.y+.414,loft.z-1.023,2.17)
}
function fishingBoat(color,second){
 const g=group(moving,0,-.707,0,0,'wood');
 mesh(g,geo('boat-shell',()=>hull(false)),color,0,0,0);
 mesh(g,geo('boat-rail',()=>hull(true)),cream,0,0,0);
 trim(g,oak,0,.514,0,3.195,.127,1.41);
 trim(g,cream,-.754,.953,0,1.179,.757,1.182);
 trim(g,color,-.705,1.389,0,1.454,.171,1.446);
 for(const side of [-1,1]){
  for(const u of [-1,1])trim(g,night,-.751+.277*u,1.053,side*.591,.429,.369,.067);
  for(let j=0;j<3;j++){
   const f=hoop(g,night,-1.333+.996*j,.417,side*(.966-.055*j),.799);
   f.rotation.set(0,0,.25*j);
   pin(g,rope,-1.333+.996*j,.583,side*(.971-.055*j),.024,.39)
  }
 }
 for(const k of [-1,1])trim(g,night,-.156,1.053,.281*k,.063,.37,.434);
 pin(g,bark,-1.234,1.619,0,.059,2.411);
 trim(g,second?lagoon:red,-.916,2.536,0,.64,.331,.114).rotation.z=.084;
 orb(g,sun,-1.239,2.842,0,.096);
 for(let j=0;j<4;j++){
  const r=hoop(g,j%2?rope:wheat,.837,.611+.068*j,.01,1.4);
  r.scale.z=1.57;r.scale.y=1.24
 }
 trim(g,oak,.852,.693,-.531,1.479,.064,.144).rotation.z=.16;
 orb(g,wheat,1.511,.811,-.534,.238,.065,.163);
 return g
}
function makeBell(){
 const post=group(town,brass.x,0,brass.z,0,'wood');
 slab(post,oak,0,1.259,0,.208,2.523,.208,.065);
 slab(post,bark,.377,2.381,0,1.16,.149,.185,.065);
 wall(brass.x,brass.z,.235,.235,2.493);
 line(post,oak,[0,1.814,0],[.49,2.35,0],.066);
 art.bell=group(moving,brass.x+.711,2.321,brass.z);
 mesh(art.bell,geo('brass-bell',()=>thrown([[0,-.027],[.104,-.03],[.177,-.093],[.196,-.243],[.261,-.361],[.273,-.408],[.244,-.431],[.154,-.387],[0,-.291]],16)),sun,0,0,0);
 orb(art.bell,bark,0,-.424,0,.072,.103,.072);
 pin(art.bell,cream,0,-.631,0,.027,.426);
 orb(art.bell,red,0,-.828,0,.073,.096,.076);
 art.swing=group(moving,-41.58,3.564,-5.391);
 pin(art.swing,bark,0,-.163,0,.029,.369);
 trim(art.swing,teal,0,-.514,0,1.41,.692,.135);
 for(const a of [0,PI])fishMark(group(art.swing,0,0,0,a),-.055,-.519,.096,cream,1.44);
 line(town,oak,[-40.86,3.55,-5.391],[-42.27,3.58,-5.391],.064)
}
export function buildPortProps(h){
 lookout.y=h.block.surface(loft.x,loft.z)+.162;
 for(const [x,z] of [[-46.67,-12.021],[-43.98,-11.99],[-44.14,-8.323],[-48.89,-8.27],[-41.08,-15.66],[-36.81,-15.65],[-48.87,4.32]])mooring(x,z);
 ropeBed();makeBell();
 const hamperBase=group(town,hamper.x-.302,0,1.323,0,'wood');
 for(let i=0;i<3;i++){
  rolled(hamperBase,i%2?wheat:oak,0,.117+i*.193,0,1.072,.223,1.034,.079);
  sardine(hamperBase,-.011,.662,.22*(i-1),i%2?3:.1,.69)
 }
 wall(hamperBase.position.x,hamperBase.position.z,1.091,1.04,.639);
 art.lead=fishingBoat(lagoon,false);art.lead.scale.set(1.193,1.221,1.129);
 art.red=fishingBoat(red,true);art.red.scale.setScalar(.921);
 art.tie=group(moving,0,0,0,0,'fabric');
 art.rope=Array.from({length:5},()=>pin(art.tie,wheat,0,0,0,.034,1));
 art.handFloat=group(moving);
 for(let j=0;j<3;j++)orb(art.handFloat,j===1?cream:red,0,.108*(j-1),0,.131,.134,.138,10);
 orb(art.handFloat,bark,0,.244,0,.046);
 art.brush=pin(moving,oak,0,0,0,.028,1);
 art.paint=pin(moving,red,0,0,0,.052,1);
 art.fish=group(moving,feeding.x,-.792,feeding.z);
 art.school=Array.from({length:6},(_,i)=>sardine(art.fish,0,0,0,0,.473+.045*i))
}
// The work tools join the posed hands to a moving cleat or a float.
// Set endpoints only for a visible fisherman to avoid a second rig update.
const left=v(),right=v(),tip=v(),point=v(),prior=v(),up=v(0,1,0),along=v();
function link(m,a,b){
 m.position.lerpVectors(a,b,.5);along.subVectors(b,a);m.scale.y=along.length()+.014;
 m.quaternion.setFromUnitVectors(up,along.normalize())
}
function dockHands(p,boat,t){
 const {tie,rope,handFloat,brush,paint}=art;
 const job=p?.draw&&p.wharf&&p.duty?.pose;
 tie.visible=job==='haul';
 paint.visible=brush.visible=handFloat.visible=job==='paint';
 if(!tie.visible&&!paint.visible)return;
 left.set(.018,-.415,.047).applyMatrix4(p.limbs[0].elbow.matrixWorld);
 right.set(-.018,-.415,.047).applyMatrix4(p.limbs[1].elbow.matrixWorld);
 if(tie.visible){
  link(rope[0],right,left);
  tip.set(1.61,.683,-.817).multiply(boat.scale).applyQuaternion(boat.quaternion).add(boat.position);
  prior.copy(left);
  for(let j=1;j<=4;j++){
   const f=j/4;
   point.lerpVectors(left,tip,f);point.y-=.202*sin(f*PI);
   link(rope[j],prior,point);prior.copy(point)
  }
 }else{
  handFloat.position.copy(left);handFloat.position.y+=.079;
  handFloat.rotation.z=.237*sin(2.74*t);
  tip.copy(left);tip.y+=.219+.061*sin(t*6.1);tip.x+=.098;
  point.lerpVectors(right,tip,.79);link(brush,right,point);link(paint,point,tip)
 }
}
const ramp=(h,a,b)=>{
 const f=clamp((h-a)/(b-a),0,1);return f*f*(3-2*f)
};
// The boats head out along their own channels. The cockpit never clips
// the stone arms of the inlet, even midway through the turn offshore.
export function boatPositions(h){
 const out=ramp(h,5.31,6.28)-ramp(h,7.24,8.19)+ramp(h,11.63,12.69)-ramp(h,15.57,16.62);
 const second=ramp(h,6.51,7.95)-ramp(h,17.12,18.56);
 return {x:-46.777-19*out,z:-10.18-7*ramp(out,.47,1),out,second}
}
export function harbourArt(S,t,events={}){
 const {cat,hour}=S,clock=poseTime(t,S.stopMotion,18),pos=boatPositions(hour);
 const {lead,red,bell,swing,line,fish}=art;
 const show=cat.x<11&&cat.z<33;
 lead.visible=red.visible=show;
 if(show){
  lead.position.set(pos.x,-.71+.058*sin(t*1.82),pos.z+.073*cos(t*.62));
  lead.rotation.set(.054*sin(1.35*clock),-.04-.21*pos.out,.034*cos(1.57*clock));
  red.position.set(-39.08-16.78*pos.second,-.712+.064*cos(t*1.39),-17.64-13.19*pos.second);
  red.rotation.set(.065*sin(1.58*clock),-.11-.51*pos.second,.047*sin(1.13*clock))
 }
 const near=cat.x< -19&&cat.z<17;
 dockHands(near&&S.people?.[1],lead,clock);
 bell.visible=swing.visible=line.visible=fish.visible=near;
 if(!near)return;
 const gust=poseTime(t,S.stopMotion,19);
 swing.rotation.x=.133*sin(gust*2.4)+.06*sin(gust*3.45);
 const strike=events.bell||0;
 bell.rotation.z=.043*cos(gust*1.75)+strike*.421*sin(strike*16);
 const u=events.float||0;
 line.rotation.z=.102*cos(gust*2.184)-.944*u*sin((1-u)*16.4);
 line.rotation.x=.088*sin(gust*1.42)+.242*u*cos(u*13);
 const alarm=events.scatter||0;
 for(let i=0;i<art.school.length;i++){
  const f=art.school[i],w=clock*1.44+i*TAU/6;
  const leap=clamp(((1-alarm)-i*.048)*2.31,0,1),arc=4*leap*(1-leap);
  const dart=leap*alarm*1.82;
  f.position.set(.396*cos(w)-dart*(.68+.13*i),.044+.019*sin(2*w)+arc*(1.04+.117*(i%3)),
   1.052*sin(w)+.054*(i-2.5)+dart*.136*(i-2.5));
  const swim=Math.atan2(-1.052*cos(w),-.396*sin(w)),turn=PI-swim;
  f.rotation.set(0,swim+arc*Math.atan2(sin(turn),cos(turn))+.14*sin(clock*9+i),
   arc*1.58*(1-2*leap),'YXZ')
 }
}
