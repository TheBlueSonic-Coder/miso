import {T,scene,camera,overheadGroup,PI,TAU,sin,cos,clamp,group,orb,cyl,box,mesh,geo,line,wall,ring,plane,painted} from './engine.js';
import {lamp,gallery,cushion,cordEnd,islandHeight,bow} from './faro.js';
import {halo,lantern,beacon} from './summer.js';
import {moving} from './motion.js';
import {trellises} from './roofs.js';
import {thrown} from './sculpt.js';
import {slab} from './mould.js';
const coral=0xeb4933,cream=0xffedc6,iron=0x204957,sea=0x137880,gold=0xffa334;
export function brassBell(p,x,y,z,s=1,pull=false){
 p.updateWorldMatrix(true,false);
 const point=p.localToWorld(new T.Vector3(x,y,z));
 const bell=group(moving,point.x,point.y,point.z,p.rotation.y,'glaze');
 bell.scale.setScalar(s);
 mesh(bell,geo('harbour-bell',()=>thrown([[.25,-.53],[.32,-.517],[.339,-.456],[.311,-.423],
  [.253,-.365],[.195,-.095],[.13,-.035],[.066,0],[0,.01]],20)),gold,0,0,0);
 orb(bell,0x77412c,0,-.526,0,.096);
 ring(bell,0xffd452,0,-.413,0,.285,.025,20);
 if(pull){
  const string=group(bell,0,-.545);
  cyl(string,cream,0,-.227,0,.029,.037,.508,8);
  const grip=group(bell,0,-.624);
  ring(grip,0xffbc46,0,-.544,0,.128,.034,16).rotation.x=0;
  orb(grip,coral,0,-.398,0,.053,.065,.061,10);
  bell.line=string;bell.grip=grip
 }else{
  cyl(bell,cream,0,-.723,0,.026,.034,.385,8);
  orb(bell,coral,0,-.907,0,.074,.117,.079)
 }
 return bell
}
// The lens is a single small strip of pressed amber glass. A few
// highlights wrap each pane and follow the fluting around the drum.
function lens(){
 const map=painted(384,(g,w,h)=>{
  const pixels=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(x%32)/16-1,v=(y+.5)/h;
   const band=TAU*(7*v+.026*cos(PI*u));
   const rib=.051*sin(band)+.12*Math.pow(Math.max(0,cos(band)),5);
   const glint=.176*Math.exp(-55*(u+.5+.053*sin(band))**2);
   const light=clamp(.945-.351*u*u-2.425*(v-.525)**2+rib+glint,0,1);
   const k=(w*y+x)*4;
   pixels.data[k]=198+58*light;pixels.data[k+1]=74+166*light;
   pixels.data[k+2]=14+115*light*light;pixels.data[k+3]=255
  }
  g.putImageData(pixels,0,0)
 },112);
 beacon.map=beacon.emissiveMap=map;beacon.color.setHex(0xffffff)
}
function balcony(m,trim=false){
 // Clone the cached primitive once. A torus is in XY before rotation.
 const geo=m.geometry=m.geometry.clone(),a=geo.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=trim?a.getY(i):a.getZ(i);
  if(Math.hypot(x,z)<.001)continue;
  const scale=1+bow(Math.atan2(x,z))/3.15;
  a.setX(i,x*scale);if(trim)a.setY(i,z*scale);else a.setZ(i,z*scale)
 }
 geo.computeVertexNormals()
}
function model(p,distant){
 const {x,y,z}=lamp,g=group(p,x,y,z,0,'plaster'),h=gallery-y;
 for(let j=0;j<4;j++){
  const r=2.12-j*.18;
  cyl(g,j%2?coral:cream,0,.901+j*1.801,0,r-.18,r,1.803,distant?14:32);
  if(!distant)ring(g,j%2?coral:cream,0,.047+j*1.801,0,r-.043,.056)
 }
 cyl(g,0xcf4935,0,.188,0,2.138,2.25,.421,24);
 balcony(cyl(g,iron,0,h-.303,0,2.97,1.674,.489,28));
 balcony(cyl(g,cream,0,h-.113,0,3.213,3.211,.226,28));
 const glass=distant?g:overheadGroup(g,.053);
 cyl(glass,iron,0,h+.341,0,1.394,1.537,.688,24);
 cyl(glass,beacon,0,h+1.615,0,1.29,1.277,1.93,24);
 cyl(glass,iron,0,h+2.551,0,1.61,1.481,.252,24);
 cyl(glass,coral,0,h+3.054,0,.377,1.701,.963,24);
 orb(glass,coral,0,h+3.472,0,.468,.187,.447);
 cyl(glass,iron,0,h+4.097,0,.06,.082,1.251);
 orb(glass,gold,0,h+4.749,0,.137);
 if(distant)return;
 ring(glass,coral,0,h+2.615,0,1.625,.094,32);
 balcony(ring(g,iron,0,h-.219,0,3.176,.074,28),true);
 ring(glass,sea,0,h+.613,0,1.42,.092,24);
 ring(glass,gold,0,h+.738,0,1.31,.041,24);
 ring(glass,iron,0,h+2.383,0,1.319,.056,24);
 for(let k=0;k<12;k++){
  const a=k*TAU/12;
  cyl(glass,iron,1.316*sin(a),h+1.579,1.316*cos(a),.045,.061,1.786,8);
  const bolt=a+PI/12;
  orb(glass,gold,1.461*sin(bolt),h+.361,1.461*cos(bolt),.069,.072,.065,8)
 }
 for(let k=0;k<28;k++){
  const step=TAU/28,a=step*k,t=group(g,0,h,0,a),r=3.113+bow(a),next=3.113+bow(a+step);
  if(k>0)cyl(t,iron,0,.388,r,.038,.056,.857,8);
  for(const b of [.384,.791])if(k&&k<27)line(t,iron,[0,b,r],[sin(step)*next,b,cos(step)*next],.044)
 }
 for(const [a,v] of [[1.57,1.42],[-1.56,3.79],[.57,5.533],[3.09,4.4],[-2.8,1.9]]){
  const r=2.124-.101*v,t=group(g,0,v,0,a);
  slab(t,iron,0,0,r,.694,1.026,.174,.086);
  slab(t,lantern,0,0,r+.082,.513,.825,.081,.037);
  box(t,iron,0,.012,r+.154,.642,.081,.058,.141);
  box(t,iron,0,.012,r+.147,.065,1.012,.069,.148)
 }
 const door=group(g,0,0,0,-.629,'wood');
 slab(door,sea,0,1.06,2.06,1.071,2.138,.171,.079);
 orb(door,sea,0,2.019,2.053,.533,.438,.087);
 orb(door,gold,.34,1.026,2.17,.102);
 ring(door,cream,0,1.661,2.16,.222,.042,16).rotation.x=0;
 for(let k=0;k<5;k++)orb(door,iron,(k-2)*.088,.53+.091*cos(k*2),2.152,.031,.037,.031);
 const a=z+3.26,bottom={x,y:islandHeight(x,a+.98),z:a+.98},top={x,y:gallery,z:z+2.418};
 trellises.push({x,z:a,dx:0,dz:1,top,bottom,lighthouse:true,faro:true});
 for(const s of [-1,1]){
  line(g,sea,[s*.57,-1,3.435],[s*.57,h+.56,3.316],.089);
  for(let k=0;k<4;k++)line(g,iron,[s*.57,k*1.998,1.367],[s*.57,k*1.998,3.385],.07)
 }
 for(let j=0;j<=18;j++)line(g,j%5?0xe9a856:cream,[-.63,j*.419-.448,3.394],[.63,j*.419-.448,3.394],.078);
 slab(g,iron,0,.816,3.475,.927,.676,.087,.042);
 orb(g,cream,0,.76,3.542,.173,.129,.078);
 for(let j=0;j<4;j++)orb(g,cream,(j-1.5)*.128,.924+.073*sin(j*PI/3),3.552,.054,.062,.037);
 // Walk on chords of the circular gallery. The underside stays clear
 // so strolling around the base never puts the camera on top.
 for(const [r,base,cap,kind] of [[2.043,0,gallery-.13,'solid'],[3.18,gallery-.331,gallery,'gallery'],[1.39,gallery,gallery+3.24,'solid']]){
  for(let k=-3;k<=3;k++){
   const w=2*r/7;
   const b=wall(x,z+k*w,2*Math.sqrt(r*r-(k*w)**2),w,cap,base,kind);
   if(kind==='gallery'||base===gallery)b.clearsView=true
  }
 }
 const bed=group(p,cushion.x,gallery,cushion.z,0,'fabric');
 slab(bed,coral,0,.088,0,2.974,.195,1.587,.095,1);
 for(let i=-5;i<=5;i++)slab(bed,cream,i*.266,.138,0,.115,.124,1.589,.051);
 wall(cushion.x,cushion.z,2.94,1.58,cushion.y,gallery,'gallery').clearsView=true;
 const bell=group(p,cordEnd.x,gallery,cordEnd.z,0,'wood');
 line(bell,iron,[.124,0,-.965],[.124,2.618,-.965],.096);
 line(bell,sea,[.124,2.022,-.965],[.027,2.506,-.381],.063);
 slab(bell,sea,.063,2.552,-.451,.322,.175,1.452,.076);
 orb(bell,gold,.124,2.683,-.965,.108);
 return {bell:brassBell(bell,0,2.474,0,1.19,true),sight:glass.userData.sightline}
}
// Feathered, crossed cards suggest mist catching the turn of the lamp.
// No secondary light, shadow map, reflection or additional scene render.
export function buildLight(p,simple){
 lens();model(simple,true);
 const {bell,sight}=model(p,false),rotor=group(scene,lamp.x,gallery+1.689,lamp.z);
 const haze=new T.MeshBasicMaterial({map:painted(256,(g,n)=>{
  for(let i=0;i<n;i++){
   const u=i/n,r=4+58*u,fade=g.createLinearGradient(0,64-r,0,64+r);
   for(const [t,a] of [[0,0],[.19,.26],[.5,.99],[.81,.26],[1,0]])fade.addColorStop(t,'rgba(255,228,150,'+a*(1-u)**1.24+')');
   g.fillStyle=fade;g.fillRect(i,0,1,128)
  }
 },128),side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 haze.forceSinglePass=true;
 for(let j=0;j<3;j++){
  const card=plane(rotor,haze,26.97,0,0,51.4,8.86);
  card.rotation.x=PI*j/3;card.receiveShadow=false
 }
 halo(lamp.x,gallery+1.691,lamp.z,8.55,0,sight);
 rotor.rotation.z=-.102;
 return {bell,draw(h,t,flare){
  const dark=h>=20||h<5.8?1:h>18.48?(h-18.48)/1.52:h<6.41?(6.41-h)/.61:0;
  const k=clamp(Math.max(dark,flare*.947),0,1);
  rotor.visible=k>.003&&!sight.hidden;rotor.rotation.y=t*.528;
  const range=camera.position.distanceTo(rotor.position);
  const near=clamp((range-3.7)/8,0,1);
  // Keep the passing beam from washing out the cats when the camera
  // looks down over the balcony. The lit glass stays just as bright.
  const above=clamp(camera.position.y-gallery+.62,0,1)*clamp((13.84-range)*.31,0,1);
  haze.opacity=k*(.111+.25*near+.021*sin(t*.63))*(1-.834*above);
  beacon.emissive.setHex(0xffeaa2).multiplyScalar(k*(.743+.285*flare))
 }}
}
