import {town,group,orb,cyl,box,line,ring,wall,shade,spot,sin,cos,PI,TAU,overheadGroup,clamp,lerp,camera} from './engine.js';
import {house,bench,pot,lamp,vine} from './village.js';
import {embankment,board} from './borgo.js';
import {slab,rolled,bloom,leaf} from './mould.js';
import {garden,cypress} from './orchard.js';
import {washing} from './breeze.js';
import {moving} from './motion.js';
import {poseTime} from './animation.js';
import {cord} from './sculpt.js';
import {stringLights,lantern} from './summer.js';
import {cortile,basketLane,canvasEdge,canopyHeight,ovenRoof,stitchDoor} from './addresses.js';
import {bun,basketModel,flowers,salt,teal,ink,wood,oak,ruby,wheat,ochre,mat} from './dollhouse.js';

const linen=[],droplets=[];
let laundry,glow,shutters;
export const foot={x:-42.74,y:0,z:11.56};
function gardenArch(x,z,angle,label,back){
 const a=group(town,x,0,z,angle,'plaster'),top=overheadGroup(a,.295);
 for(const sign of [-1,1]){
  const u=sign*2.04;
  wall(x+u*cos(angle),z-u*sin(angle),.619,.619,3.42);
  slab(a,0xf2b27d,u,1.59,0,.639,3.18,.655,.116,2);
  for(const h of [.2,2.81])slab(a,salt,u,h,0,.822,.332,.883,.144);
  for(let j=0;j<7;j++){
   const k=PI/14*(j+.5);
   slab(top,j%2?0xffdaa3:salt,u*cos(k),2.894+1.659*sin(k),0,.542,.511,.653,.105,1).rotation.z=sign*k
  }
  for(let i=0;i<10;i++){
   const h=1.08+.36*i,offset=clamp((h-2.81)*.48,0,.71);
   for(let j of [-1,1]){
    const g=group(top,u-sign*offset,h,j*.324,j>0?0:PI,'leaf');
    leaf(g,i%2?0x537527:0x84a32f,.193*sin(i),0,0,.368,i*1.1);
    bloom(g,i%3?0xe52a61:0xff7972,.13*cos(3*i),0,.106,.212,i*3)
   }
  }
 }
 for(const k of [0,PI]){
  const panel=group(top,0,0,0,k);
  board(panel,k?back:label,0,4.438,.411,3.09,k?'#195661':'#ad4124')
 }
}
function storefront(){
 // The bakery faces east. A pair of outstretched wooden braces carry the
 // canopy so cats above it can walk while cats below can pass underneath.
 const a=group(town,-44.205,0,14.33,PI/2,'wood');
 mat(a,-2.21,1.02,1.86,1.14,teal);
 for(const x of [-2.74,-1.71])orb(a,ochre,x,1.47,.58,.059);
 bun(a,-2.219,1.32,.482,1.08);
 for(let j=-1;j<=1;j++){
  const w=.946+.835*j;
  slab(a,oak,w,.731,.434,.832,.123,.571,.058);
  for(let i=-1;i<=1;i++)bun(a,w+i*.24,.806,.477,.426,i===0)
 }
 const arch=group(a,1.81,4.931,.179);
 slab(arch,salt,0,0,0,2.05,2.367,.27,.124);
 slab(arch,oak,0,0,.142,1.767,2.166,.134,.062);
 slab(arch,0x543445,0,0,.22,1.569,1.976,.053,.025);
 rolled(arch,wheat,0,-1.037,.278,2.17,.181,.571,.083,2);
 for(const s of [-1,1]){
  const f=group(arch,1.36*s,0,.242,-.45*s,'wood');
  slab(f,ink,0,0,0,.814,2.18,.139,.066);
  for(let j=0;j<8;j++)box(f,teal,0,j*.236-.816,.09,.667,.209,.111,.16).rotation.x=-.21
 }
 orb(arch,lantern,0,.685,.26,.117,.146,.068);
 for(const x of [-1,1]){
  slab(a,wheat,x*2.9,2.845,.798,.112,.123,1.79,.055).rotation.x=.29;
 }
 const top=wall(-43.36,14.11,1.752,7.23,3.676,2.47,'canopy');
 top.clearsView=true;
 top.surface=canopyHeight;
 // Seal the low skylight into the sloping clay tiles.
 const sky=group(town,ovenRoof.x,ovenRoof.y+.112,ovenRoof.z,0,'wood');
 sky.rotation.z=-.274;
 slab(sky,oak,0,0,0,1.74,.158,2.214,.077);
 slab(sky,teal,0,.09,0,1.594,.118,2.064,.058);
 for(let i=-2;i<=2;i++)slab(sky,0x2f9694,0,.156,i*.374,1.487,.072,.356,.036);
 for(const s of [-1,1])slab(sky,wheat,s*.603,.201,0,.139,.081,1.896,.039);
 ring(sky,ochre,.418,.269,0,.134,.037,14);
 // The movable half-shutters close across the bread display after dusk.
 shutters=group(moving,-44.205,0,14.33,PI/2,'wood');
 for(const s of [-1,1]){
  const panel=group(shutters,.956+s*1.381,1.494,.662);
  box(panel,teal,-s*.694,0,0,1.388,2.384,.117,.16);
  for(let j=-3;j<=3;j++)box(panel,ink,-s*.677,.263*j,.071,1.228,.171,.072,.16)
 }
 glow=orb(shutters,lantern,-2.21,2.04,.39,.116,.128,.059,8);
 // A brass paw marks the step and a second one the ledge above it.
 for(const [x,y,z] of [[foot.x,.033,foot.z],[canvasEdge.x,canvasEdge.y+.061,canvasEdge.z]]){
  const p=group(town,x,y,z,-PI/2,'glaze');
  if(y>1)p.rotation.x=-.335;
  slab(p,teal,0,0,0,1.13,.053,.92,.026);
  for(let i of [-1,1])slab(p,salt,.15*i,.038,0,.48,.033,.129,.015).rotation.y=-i*.79
 }
 // Aldo has his own street entrance below the balcony.
 const door=group(town,-5.35,0,stitchDoor.z,PI/2,'wood');
 mat(door,0,1.05,1.76,1.056,0x88406b);
 board(door,'Aldo',0,2.83,.48,1.772,'#793966');
 const bob=group(door,0,1.42,.407,0,'fabric');bob.rotation.z=-.33;
 cyl(bob,ruby,0,0,0,.197,.197,.427);
 for(const h of [-.234,.234])cyl(bob,wheat,0,h,0,.256,.256,.063)
}
function washStand(){
 const x=-39.51,z=14.076;
 const a=group(town,x,0,z,0,'glaze');
 shade(a,0,0,4.83,4.01);wall(x,z,2.66,2.071,.873);
 slab(a,0xe89f74,0,.381,0,2.653,.749,2.1,.295,3);
 slab(a,salt,0,.723,0,2.76,.288,2.19,.14);
 slab(a,0x46cbd1,0,.835,0,2.424,.127,1.884,.062);
 for(let j=-3;j<=3;j++)for(const s of [-1,1])slab(a,j%2?teal:ruby,j*.312,.479,1.052*s,.199,.199,.049,.022).rotation.z=PI*.25;
 slab(a,0xffc28e,0,1.273,-.811,1.023,2.179,.518,.217);
 orb(a,salt,0,2.25,-.809,.506,.45,.266);
 bloom(a,teal,0,2.283,-.541,.297,1);
 wall(x,z-.811,1.024,.514,2.661);
 line(a,ochre,[0,1.716,-.71],[0,1.716,-.167],.12);
 cord(a,'garden-fount',0x8bdee5,[[0,1.72,-.167],[0,1.68,.01],[0,1.48,.21],[0,.889,.333]],u=>.063+.017*cos(TAU*u));
 for(let j=0;j<2;j++)ring(a,0xc9ffff,0,.904,.332,.145+j*.158,.021,18);
 for(let j=0;j<7;j++)droplets.push(orb(moving,0xb7fbff,x,1,z,.047,.058,.047,8));
 spot(x,z+.42,1.83,'Splash in the washbasin','water');
 basketModel(town,basketLane.x,basketLane.z,.903,ruby);
 // The kitten has room to tuck into the open basket.
 wall(basketLane.x,basketLane.z,1.766,1.537,.218);
 laundry=group(moving,-36.43,0,14.37,0,'fabric');
 const frame=group(town,-36.43,0,14.37,0,'wood');
 for(const s of [-1,1]){
  cyl(frame,wood,s*2.149,1.466,0,.068,.087,2.944);
  orb(frame,ochre,s*2.149,2.95,0,.112);
  wall(-36.43+s*2.149,14.37,.171,.172,3.01)
 }
 cord(frame,'laundry-cord',oak,[[-2.15,2.854,0],[0,2.646,0],[2.15,2.854,0]],.029);
 for(let i=-1;i<=1;i++){
  const sheet=group(laundry,i*1.327,2.637+.082*i*i,0);
  linen.push(sheet);
  for(let j=-2;j<=2;j++){
   const u=j*.235,z=.069*sin(j*2.43);
   box(sheet,i===1?0xffdd89:salt,u,-1.08,z,.264,2.149,.106,.16);
   for(let k=0;k<2;k++)box(sheet,i===0?ruby:teal,u,-1.887+k*.119,z,.258,.064,.118,.16)
  }
  for(const s of [-1,1])box(sheet,wood,.41*s,0,.051,.074,.23,.135,.16).rotation.z=.094*s
 }
}
function figTree(x,z){
 const trunk=group(town,x,0,z,0,'wood');
 shade(trunk,0,0,5.7,4.88);
 wall(x,z,.94,.943,4.8);
 cord(trunk,'fig-tree',0x88452c,[[0,-.22,0],[-.171,1.27,.038],[.189,2.27,0],[0,3.462,-.19]],t=>.49-.31*t,18,12);
 const crown=overheadGroup(trunk,.165);
 for(let i=0;i<7;i++){
  const a=i*2.399,r=i?.95+.223*(i%3):.09;
  const u=r*sin(a),v=r*cos(a),h=3.45+(i?cos(i*3)*.4:1.14);
  line(trunk,0x88452c,[.09,1.58+i*.083,0],[u,h,v],.214,.126);
  const b=group(crown,u,h,v,a,'leaf');
  orb(b,[0x608834,0x72952b,0x9ca932][i%3],0,0,0,1.46,1.054,1.397,16);
  for(let j=0;j<11;j++){
   const t=j*1.764;
   const branch=group(b,sin(t)*1.265,-.349+.367*sin(j*17),cos(t)*1.272,t);
   for(const s of [-1,1])leaf(branch,j%2?0x427734:0x7d9e32,s*.148,0,0,.348,s*1.019);
   if((i+j)%3===0){
    orb(branch,0x944471,0,-.234,.141,.137,.162,.132);
    orb(branch,0xa95a86,.031,-.152,.139,.081,.123,.079)
   }
  }
 }
}
export function buildCourtyard(map){
 embankment(map,cortile,0xffcabc);
 house(-47.28,14.33,7.6,6.15,PI/2,0xffcb86,0xd94739,'Il Forno',7.15);
 house(-36.91,10.62,4.66,4.88,0,0xffaf92,0x21799a,'',6.97,true);
 house(-37.76,30.88,6.84,5.09,-PI/2,0xffeee2,teal,'',6.97,true);
 house(-47.1,30.22,5.91,4.61,PI/2,0xffc082,0x237e91,'',6.99,true);
 gardenArch(-41.68,8.82,PI,'Cortile','Pescatori');
 gardenArch(-33.67,15.38,PI/2,'Il Forno','Terrazza');
 storefront();washStand();
 const wallFlowers=overheadGroup(town,.11);
 vine(group(wallFlowers,-44.26,0,17.851,PI/2),0,3.16,0,1.5,3.15,false);
 vine(group(wallFlowers,-44.26,0,10.83,PI/2),0,3.71,0,1.34,3.64,false);
 flowers(town,-42.838,0,17.929,1.24);
 for(const [x,z,r] of [[-39.71,9.81,.94],[-38.57,13.33,.806],[-34.82,17.48,1.166],[-48.64,18.89,.896],[-38.79,26.893,1.229]])pot(town,x,z,r);
 garden(-42.436,36.132,12.737,5.112);
 cypress(-49.12,34.74,1.21);cypress(-35.412,36.12,.965);
 figTree(-44.12,35.97);
 bench(-40.92,37.74,PI);bench(-49.52,19.24,PI);
 lamp(-42.22,18.88,.881);lamp(-35.31,19.338,.954);lamp(-41.1,27.16,.912);
 stringLights(-44.19,17.697,-34.299,17.497,4.637,12,2.56);
 stringLights(-44.37,11.04,-39.22,9.28,5.24,7,1.834);
 stringLights(-45.02,32.464,-40.29,32.282,4.9,8,1.72);
 washing(-44.263,14.108,-39.212,11.567,6.677,2);
 washing(-44.961,27.677,-40.08,28.451,4.888,3);
}
export function courtAnimation(S,t){
 const {cat,hour}=S,q=poseTime(t,S.stopMotion,1);
 const sunset=hour<5.4||hour>19.2;
 const visible=cat.x< -16&&cat.z> -4&&cat.z<40&&!S.indoors;
 shutters.visible=visible;
 if(visible){
  const amount=clamp(Math.min((hour-5.47)*2,(19.385-hour)*2),0,1);
  for(let i=0;i<2;i++){
   const door=shutters.children[i];door.visible=amount<.998;
   door.rotation.y=(i?1:-1)*amount*1.45
  }
  glow.visible=sunset
 }
 laundry.visible=visible&&hour>7.31&&hour<18.52;
 if(laundry.visible)for(let i=0;i<linen.length;i++){
  const o=linen[i],gap=Math.hypot(o.position.x-36.43-cat.x,14.37-cat.z);
  o.rotation.x=.093*sin(q*2.39+2*i)+.06*cos(q*3+i)+(cat.z<14.37?1:-1)*.544*clamp(1.21-gap,0,1);
  const behind=(camera.position.z-14.37)*(cat.z-14.37)<0;
  const k=(14.37-cat.z)/(camera.position.z-cat.z||.01);
  o.visible=!behind||Math.abs(lerp(cat.x,camera.position.x,k)-o.position.x+36.43)>.777||lerp(cat.y+1,camera.position.y,k)>2.93
 }
 for(let j=0;j<droplets.length;j++){
  const a=droplets[j];a.visible=visible;
  if(visible){
   const u=(q*1.47+j*.381)%1;
   a.position.set(-39.51+.295*cos(j*41)*u,.91+.569*u*(1-u),14.43+.214*sin(j*47)*u)
  }
 }
}
