import {T,group,orb,cyl,box,line,ring,shade,PI,cos,sin,lerp,clamp} from './engine.js';
import {clayMat} from './clay.js';
import {slab,rolled} from './mould.js';
import {cord} from './sculpt.js';
import {teal,ink,salt,wood,oak,wheat,ochre,ruby,rose,flour,flowers,mat,drawer,swatches,spool} from './dollhouse.js';
import {centres,local} from './addresses.js';
import {shopOpen} from './court-book.js';

const plum=0x794774,thread=0xef252d,steel=0x364557,brass=0xf9a638;
export const curtain=local('tailor',-5.189,2.14);
export const bobbin=local('tailor',1.834,-.472);
export const tin=local('tailor',4.128,-3.65,.97);
export const tape=local('tailor',5.046,2.36);
export const sewing=local('tailor',-2.079,-2.587);
export const blankets=local('tailor',-4.827,-.859,.784);
function button(g,c,x,y,z,r){
 const a=group(g,x,y,z,0,'glaze');a.scale.setScalar(r);
 cyl(a,c,0,0,0,.989,1,.327,16);
 ring(a,c,0,.112,0,.87,.136,16);
 for(let i=0;i<4;i++)cyl(a,0x5e303e,.288*(i%2?1:-1),.171,.288*(i>1?1:-1),.145,.145,.025,8);
 return a
}
function machine({g,live,solid}){
 const x=-2.19,z=-3.349;
 drawer(g,x,z,5.476,1.478,1.034,teal);
 solid(x,z,5.397,1.427,1.034);
 const table=group(g,x,1.037,z,0,'glaze');
 // A curved black enamel arm over the needle plate, with brass pinstriping.
 const a=group(table,1.014,0,.144);a.scale.set(.849,.84,1);
 const dark=0x233648;
 slab(a,dark,0,.08,0,2.14,.151,.931,.075);
 slab(a,brass,0,.124,0,2.086,.03,.936,.015);
 slab(a,steel,-.686,.165,0,.499,.035,.574,.017);
 slab(a,dark,.686,.529,0,.546,.941,.517,.217,1);
 slab(a,dark,.036,1.008,0,1.919,.414,.494,.179,1);
 slab(a,dark,-.723,.894,0,.391,.676,.457,.162);
 for(let j=0;j<2;j++)slab(a,brass,0,.904+j*.208,.247,1.692,.026,.024,.012);
 for(let j=-1;j<=1;j++)orb(a,brass,.13*j,1.006,.253,.049,.066,.027,8);
 cyl(a,brass,-.723,.598,0,.159,.167,.128,14);
 cyl(a,brass,.41,1.314,0,.043,.043,.366,9);
 spool(a,0,1.386,0,rose,.789);
 cord(a,'sewing-silk',thread,[[-.058,1.469,.068],[-.445,1.336,.21],[-.7,1.148,.267],[-.722,.759,.268],[-.722,.501,.03]],.014,16,5);
 const needle=cyl(live,salt,x+.4,1.372,z+.18,.017,.018,.352,9);
 const wheel=group(live,x+1.896,1.731,z+.15,PI/2,'glaze');
 wheel.scale.setScalar(.865);
 ring(wheel,dark,0,0,0,.42,.062,24).rotation.x=0;
 ring(wheel,brass,0,0,.021,.351,.023,24).rotation.x=0;
 for(let i=0;i<3;i++)box(wheel,dark,0,0,0,.078,.806,.067,.16).rotation.z=i*PI/3;
 orb(wheel,brass,.22,.292,.078,.077);
 const piece=clayMat({color:ruby},'fabric');
 const swatch=slab(live,piece,x-.313,1.219,z+.271,1.421,.089,.846,.041,2);
 rolled(live,piece,x-.313,.85,z+.781,1.425,.779,.069,.033,2);
 for(const k of [-1,1])for(let j=0;j<5;j++)
  box(table,salt,-.313+k*.543,-.465+j*.154,.831,.059,.066,.032,.151).rotation.z=.775;
 for(let i=0;i<6;i++){
  const u=-2.412+(i%3)*.401,v=i<3?.216:-.213;
  spool(table, u,.216,v,swatches[i%5][1],.938);
 }
 for(let j=0;j<3;j++)button(table,[ruby,brass,salt][j],1.987+.228*j,.038,.315-.104*j,.131);
 flowers(table,2.164,0,-.247,.732);
 return (t,on,S)=>{
  const run=on&&sin(t*.934)>-.66||S.district.stitch>0;
  if(run)wheel.rotation.z=t*6.55;
  needle.position.y=1.383+(run?.086*sin(t*13.1):.071);
  swatch.rotation.y=.035*(run?sin(t*3):0);
  piece.color.setHex(swatches[S.court.cloth][1])
 }
}
function drapes({g,live}){
 const z=curtain.z,x=-4.144;
 const rod=group(g,x,0,z,PI*.5,'wood');
 line(rod,brass,[-2.006,3.789,0],[2.006,3.789,0],.068);
 for(const side of [-1,1]){
  orb(rod,wheat,side*2.077,3.789,0,.122);
  line(rod,oak,[side*1.898,3.789,-2.63],[side*1.898,3.789,0],.058)
 }
 mat(g,-5.224,z,2.016,3.44,plum,wheat);
 const pieces=[];
 for(const s of [-1,1]){
  const leaf=group(live,x,3.73,z+s*.877,PI/2,'fabric');
  for(let i=-2;i<=2;i++){
   const u=i*.354,w=.088*cos(i*3);
   box(leaf,i%2?0xd8506d:0xe96278,u,-1.758,w,.414,3.53,.21,.152);
   for(let j=0;j<2;j++)box(leaf,j?salt:ochre,u,-3.119-j*.133,w,.424,.092,.232,.12);
   ring(leaf,wheat,u,0,w,.127,.027,12).rotation.z=PI/2
  }
  pieces.push({s,leaf})
 }
 return (t,S,cam)=>{
  const {cat}=S,eye=cam.position;
  const cx=x+centres.tailor;
  const u=(cx-cat.x)/(eye.x-cat.x||.001);
  const crossing=u>=0&&u<=1&&Math.abs(lerp(cat.z,eye.z,u)-z)<2.31;
  const near=Math.hypot(cat.x-cx,cat.z-z);
  const guest=S.district.game.friend;
  const hidden=cat.hiding&&near<1.79?cat:guest?.hiding&&Math.hypot(guest.x-cx,guest.z-z)<1.79?guest:null;
  const peek=hidden?.trick==='peek'||hidden?.autoTrick==='peek';
  const part=hidden?(peek?.774:.207):crossing?1:clamp(1.32-near,0,1);
  for(const {s,leaf} of pieces){
   leaf.position.z=z+s*(.885+.749*part);
   leaf.scale.x=1-.61*part;
   leaf.rotation.x=.027*sin(2.5*t+s)+.019*cos(1.65*t+s)
  }
 }
}
function notions({g,live,solid}){
 const a=group(g,4.132,0,-4.36,0,'wood');
 drawer(a,0,0,3.817,1.675,.971,plum);solid(4.132,-4.36,3.74,1.654,.971);
 const lid=group(live,4.132,1.338,-4.55,0,'glaze');
 cyl(lid,teal,0,0, .484,.499,.507,.111,24);
 ring(lid,wheat,0,.034,.484,.361,.041,21);
 button(lid,ochre,0,.074,.484,.206);
 cyl(a,teal,0,1.114,.312,.506,.456,.297,22);
 ring(a,brass,0,1.256,.312,.473,.043,22);
 const buttons=[];
 for(let i=0;i<8;i++){
  const k=i*2.411;buttons.push(button(live,[rose,salt,ochre,0x61cdbb][i%4],4.13+.279*sin(k),1.261,-4.074+.255*cos(k),.151))
 }
 for(const x of [-1.34,1.34]){
  for(let i=0;i<4;i++){
   const b=rolled(a,swatches[(i+(x>0?1:0))%5][1],x,1.146+i*.305,.008,1.07,.31,1.02,.151,2);b.rotation.y=.109*sin(i*7)
  }
 }
 for(let j=0;j<5;j++)for(const side of [-1,1]){
  const b=button(g,swatches[j][1],side<0?-5.967:5.175,2.016+.605*j,-6.107,.255);
  b.rotation.x=PI/2
 }
 return q=>{
  lid.rotation.x=q>0?(-.895-.133*sin(q*16))*clamp(q*3,0,1):0;
  for(let i=0;i<buttons.length;i++){
   const b=buttons[i],jump=q>0?Math.max(0,sin(q*11+i*2.8))*clamp(2*q,0,1):0;
   b.position.y=1.272+.067*sin(i*17)+jump*.427;b.rotation.x=jump*(i-4)
  }
 }
}
function textiles({g,live,solid}){
 const shelves=group(g,-6.117,0,-4.118,PI/2,'wood');
 drawer(shelves,0,0,3.879,1.027,1.115,plum);solid(-6.117,-4.118,1.05,3.879,4.076);
 for(let j=-1;j<=1;j++)slab(shelves,oak,j*1.852,2.513,-.382,.197,3.367,.178,.083);
 for(let i=0;i<3;i++){
  slab(shelves,wood,0,2.003+i*1.019,0,3.914,.141,1.171,.067);
  for(let j=-2;j<=2;j++){
   const u=j*.711,h=1.535+i*1.017;
   cyl(shelves,swatches[(i+j+5)%5][1],u,h,0,.341,.341,.995,18).rotation.x=PI/2;
   cyl(shelves,salt,u,h,.504,.192,.192,.072,14).rotation.x=PI/2;
   cyl(shelves,wood,u,h,.542,.092,.092,.023,14).rotation.x=PI/2
  }
 }
 for(let i=0;i<3;i++){
  const h=.162+.255*i,c=[teal,ochre,plum][i];
  rolled(g,c,-4.827,h,-.859,2.367,.28,1.753,.138,2);
  for(let j=0;j<3;j++)slab(g,salt,-4.827,h-.069+.062*j,.008,2.166,.028,.023,.011)
 }
 solid(-4.827,-.859,2.241,1.682,blankets.y);
 const stand=group(g,5.95,0,2.39,-PI/2,'wood');
 cyl(stand,oak,0,.102,0,.61,.723,.202,22);
 cyl(stand,wood,0,1.547,0,.08,.114,2.991);
 orb(stand,brass,0,3.092,0,.134);
 line(stand,wood,[0,2.867,0],[0,2.867,1.222],.076);
 solid(5.95,2.39,.355,.375,3.086);
 const strip=group(live,4.762,2.848,2.39,PI/2,'fabric');
 box(strip,ochre,0,-1.129,0,.222,2.288,.084,.154);
 box(strip,steel,0,-2.246,0,.272,.207,.11,.131);
 for(let i=0;i<17;i++)box(strip,oak,i%2?.05:.032,-.129-.117*i,.047,i%2?.088:.129,.023,.019);
 for(const u of [-1,1]){
  const a=group(g,5.687,0,4.834,.221*u);
  for(let i=0;i<4;i++)spool(a,-1.69+.445*i,.231,.227*u,swatches[i][1])
 }
 flowers(g,5.707,0,-1.639,1.35);flowers(g,-5.713,0,5.164,1.036);
 return (t,q)=>strip.rotation.z=.061*sin(t*2.48)+(q>0?.93*sin(q*5.296)*clamp(.342*q,0,1):0)
}
export function atelier(parts){
 const sew=machine(parts),part=drapes(parts),shake=notions(parts),sway=textiles(parts);
 const {live}=parts;
 // Keep the moving spool and its paid-out thread separate from the
 // furniture. Only rewrite the thread when the bobbin has rolled.
 const reel=group(live,0,.263,0);
 spool(reel,0,0,0,thread,1.146).rotation.z=PI/2;
 const shadow=shade(live,0,0,.86,.924);
 const yarn=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),clayMat({color:thread},'fabric'),46);
 yarn.frustumCulled=false;yarn.receiveShadow=true;live.add(yarn);
 const pin=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 let last=null,memo=null;
 return (t,S,dt,camera)=>{
  const {roll,rattle,measure}=S.district;
  const {path,x,z,yaw,spin}=roll;
  part(t,S,camera);sew(t,shopOpen(S.hour),S);shake(rattle);sway(t,measure);
  reel.position.set(x-centres.tailor,.259+.029*Math.abs(sin(2*spin)),z);
  reel.rotation.set(spin,yaw,0,'YXZ');
  shadow.position.set(x-centres.tailor,.024,z);
  if(last!==roll.version||roll!==memo){
   memo=roll;
   last=roll.version;yarn.count=0;
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],d=dir.set(b.x-a.x,0,b.z-a.z).length();
    if(d<.0001)continue;
    pin.position.set((a.x+b.x)*.5-centres.tailor,.049,(a.z+b.z)*.5);
    pin.quaternion.setFromUnitVectors(up,dir.normalize());pin.scale.set(.023,d+.024,.023);pin.updateMatrix();
    yarn.setMatrixAt(yarn.count++,pin.matrix)
   }
   yarn.instanceMatrix.needsUpdate=true;yarn.visible=!!yarn.count
  }
 }
}
