import {T,town,camera,group,v,box,line,orb,PI,cos,sin,clamp,overheadGroup} from './engine.js';
import {moving} from './motion.js';
import {poseTime} from './animation.js';
import {screened} from './distance.js';

const shutters=[],lines=[],drifts=[];
const cream=0xfff3cc,lagoon=0x16818a,coral=0xf05941,gold=0xffbf34,blue=0x2e72a1;
const soft=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d,.16);
const ramp=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function bounds(g,x,y,z,w,h,d){
 g.userData.bounds=new T.Box3(v(x-w,y-h,z-d),v(x+w,y+h,z+d))
}
// Leave the casement with the building. The working shutters swing about
// their actual hinges, including on the houses rotated to face the water.
export function hinge(window,c,id){
 window.updateWorldMatrix(true,false);
 const g=group(moving,0,0,0,0,'wood'),sides=[];
 window.matrixWorld.decompose(g.position,g.quaternion,g.scale);
 const {x,y,z}=g.position;
 bounds(g,x,y,z,1.74,1.14,1.74);
 for(const k of [-1,1]){
  const pivot=group(g,k*.568,0,.318),panel=group(pivot,k*.309);
  sides.push(pivot);
  soft(panel,c,0,0,0,.622,1.807,.151);
  for(const face of [-1,1]){
   for(let j=-3;j<=3;j++)soft(panel,c,0,j*.214,.094*face,.52,.17,.081).rotation.x=-.272*face;
   for(const j of [-1,1])soft(panel,0x204457,-k*.211,j*.693,.137*face,.211,.111,.062)
  }
 }
 shutters.push({g,sides,id})
}
export function washing(x,z,x2,z2,y,id){
 const delta=x2-x,len=Math.hypot(delta,z2-z),angle=-Math.atan2(z2-z,delta);
 const strand=overheadGroup(town,1.12);
 const string=group(strand,x,y,z,angle),rack=group(moving,x,y,z,angle,'fabric');
 bounds(rack,(x+x2)*.5,y-.8,(z+z2)*.5,Math.abs(delta)*.5+.7,1.3,Math.abs(z2-z)*.5+.7);
 const n=Math.max(3,Math.floor(len/.96)),clothes=[];
 const h=u=>-1.69*u*(1-u);
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n,m=(a+b)/2;
  line(string,0x6a4834,[a*len,h(a),0],[b*len,h(b),0],.024);
  const clip=group(rack,m*len,h(m),0);
  clip.rotation.z=Math.atan2(h(b)-h(a),len/n);
  const piece=group(clip),colour=[cream,lagoon,coral,gold,blue][(i+id*2)%5];
  const shirt=(i+id)%2===0,w=shirt?.531:.71,t=shirt?.674:.923;
  soft(piece,colour,0,-t/2,0,w,t,.105);
  if(shirt){
   for(const s of [-1,1])soft(piece,colour,s*.303,-.152,0,.271,.256,.115).rotation.z=-s*.274;
   orb(piece,cream,0,-.022,.005,.124,.094,.071,8)
  }
  for(const s of [-1,1])soft(clip,0xd78941,s*w*.34,0,.026,.064,.18,.094).rotation.z=s*.136;
  for(const j of [0,1])soft(piece,colour===cream?lagoon:cream,0,-t+.088+j*.106,0,w*.978,.044,.117);
  clothes.push({clip,piece})
 }
 lines.push({rack,clothes,id,cover:strand.userData.sightline})
}
export function clotheslines(){
 washing(-45.67,-2.86,-40.92,-2.03,4.57,0);
 washing(-45.56,.937,-40.46,1.184,4.144,1);
 washing(-32.8,-.36,-32.28,6.61,5.37,2);
 washing(12.93,10.11,14.22,16.15,5.71,3);
 washing(-9.66,12.89,-9.81,17.46,4.986,4);
 for(const [x,z,seed] of [[-42.74,-5.84,1],[-36.21,4.06,2],[-21.83,5.71,3],[24.51,-3.36,4],[11.23,27.3,5]]){
  const g=group(moving,x,0,z,0,'petal');
  bounds(g,x,2.6,z,4.4,3.4,2.52);
  const bits=Array.from({length:7},(_,i)=>{
   const tip=group(g);
   orb(tip,[0xd83069,0xcbd849,cream,0xff936b][(i+seed)%4],0,0,0,.139,.026,i===2?.041:.074,8);
   if(i===2)orb(tip,cream,-.107,.006,0,.113,.014,.011,6);
   return tip
  });
  drifts.push({g,bits,seed})
 }
}
export function breezeTick(S,t){
 const clock=poseTime(t,S.stopMotion,43),eye=camera.position;
 for(const {g,sides,id} of shutters){
  const {x,y,z}=g.position;
  g.visible=eye.distanceToSquared(g.position)<1024&&!screened(x,y,z,1.85);
  if(!g.visible)continue;
  const u=(id*11+S.day*3)%13;
  const light=ramp((S.hour-6.36-u*.133)/.26)-ramp((S.hour-19.11-u*.17)/.29);
  for(let k=0;k<2;k++){
   const a=light*(.959+.021*sin(clock*1.84+id+2*k));
   sides[k].rotation.y=(1-2*k)*(PI-.031-a*3.013)
  }
 }
 for(const {rack,clothes,id,cover} of lines){
  rack.visible=!cover.hidden&&eye.distanceToSquared(rack.position)<884;
  if(!rack.visible)continue;
  for(let i=0;i<clothes.length;i++){
   const {clip,piece}=clothes[i],beat=clock*2.1+i*.73+id;
   clip.visible=S.hour>6.69+.15*i+.187*id&&S.hour<19.89-.17*i+.117*id;
   piece.rotation.x=.223*sin(beat)+.126*cos(beat*1.731)+.19;
   piece.rotation.z=.032*cos(beat*1.11)
  }
 }
 for(const {g,bits,seed} of drifts){
  g.visible=eye.distanceToSquared(g.position)<412;
  if(!g.visible)continue;
  for(let j=0;j<bits.length;j++){
   const i=bits[j],u=(clock*.067+seed*.316+j*.341)%1;
   i.position.set((u-.5)*6.64+.643*sin(24*u+j),4.86-5.18*u+.09*sin(37*u+j),1.92*cos(4*u+j*3));
   i.rotation.set(21*u,14*u+j,23*u+j)
  }
 }
}
