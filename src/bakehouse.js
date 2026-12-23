// Il Forno. The moving set is just the embers, dough and two halves of
// the folded towel. The brick courses, loaves and crockery share batches.
import {T,group,orb,box,cyl,line,ring,shade,PI,TAU,sin,cos,clamp} from './engine.js';
import {slab,rolled} from './mould.js';
import {ovenOpen} from './court-book.js';
import {flour,salt,teal,ruby,ink,ochre,oak,wood,wheat,bun,flowers,mat,door,drawer,basketModel,lampGlow} from './dollhouse.js';
import {local} from './addresses.js';

export const towel=local('bakery',-3.58,.16,1.024);
export const nest=local('bakery',4.56,3.79,.407);
export const sacks=local('bakery',4.64,.04);
const terracotta=0xd75531,coal=0x49262a;
function oven({g,live,solid}){
 const x=-3.84,z=-5.196;
 const a=group(g,x,0,z,0,'plaster');
 solid(x,z,4.48,2.264,4.16);
 shade(a,0,0,7,4.16);
 for(let i=-2;i<=2;i++){
  rolled(a,i%2?0xd34a2c:terracotta,i*.894,.521,0,.906,1.033,2.16,.151,2);
  slab(a,i%2?salt:teal,i*.864,.572,1.067,.454,.457,.136,.063).rotation.z=PI*.25;
  orb(a,i%2?ruby:ochre,i*.864,.572,1.142,.094,.098,.057)
 }
 slab(a,oak,0,1.026,0,4.752,.264,2.428,.12);
 rolled(a,0xffbb69,0,1.182,.015,4.81,.164,2.458,.081,2);
 slab(a,terracotta,0,1.563,0,4.33,1.121,2.13,.27,1);
 orb(a,terracotta,0,1.97,-.049,2.176,2.031,1.096,28);
 cyl(a,0xb73824,0,5.28,-.512,.567,.78,4.56,20);
 for(let i=0;i<3;i++)cyl(a,i%2?teal:salt,0,3.951+i*.224,-.512,.747,.759,.219,20);
 const arch=group(a,0,1.821,.921);
 slab(arch,coal,0,-.241,.176,2.832,.573,.232,.107);
 cyl(arch,coal,0,0,.172,1.43,1.43,.229,36).rotation.x=PI/2;
 for(let j=0;j<13;j++){
  const t=(j+.5)*PI/13;
  const brick=rolled(arch,[0xffd79b,0xffdfb3,0xfba453][j%3],1.614*cos(t),1.614*sin(t),.181,.489,.383,.512,.097,2);
  brick.rotation.z=t
 }
 for(const side of [-1,1]){
  rolled(arch,wheat,1.61*side,-.286,.196,.534,.543,.484,.103);
  for(let i=0;i<3;i++){
   const u=side*(1.136-i*.193);
   line(arch,wood,[u,-.422,-.19],[u,-.41,.389],.183);
   orb(arch,0xf18d46,u,-.411,.391,.141,.136,.029)
  }
 }
 // A dark wedge keeps the lower half of the round mouth behind the ledge.
 slab(a,terracotta,0,.689,1.079,3.383,1.052,.311,.154);
 rolled(a,oak,0,1.157,1.193,4.262,.197,.523,.096);
 for(let i=-3;i<=3;i++){
  const h=.638-.043*i*i;
  orb(a,i%2?0x8b3325:0xa83b21,i*.276,.622,1.208,.337,h*.63,.108,9)
 }
 const flames=group(live,x,1.247,z+1.251);
 const orange=new T.MeshBasicMaterial({color:0xff7025}),core=new T.MeshBasicMaterial({color:0xffe578});
 const fire=[];
 for(let j=-2;j<=2;j++){
  const v=group(flames,j*.322,0,0),h=1.217-.146*j*j;
  orb(v,orange,0,h*.397,0,.265,h*.481,.133);
  orb(v,core,0,h*.217,.094,.191,h*.281,.097);fire.push(v)
 }
 const shine=lampGlow(flames,0,.527,.184,4.548,0xff9913);
 return (t,open)=>{
  const power=open?1:.282;
  shine.material.opacity=(.79+.078*sin(4*t)+.067*sin(11*t))*power;
  for(let j=0;j<5;j++){
   const f=fire[j];f.scale.y=(1+.173*cos(7*t+j*2.1)+.063*sin(17*t-j))*power;
   f.rotation.z=.124*sin(t*5+j*1.44)
  }
 }
}
function breadShelves({g,solid}){
 const a=group(g,-6.158,0,2.646,PI/2,'wood');
 solid(-6.158,2.646,1.109,5.662,3.972);
 drawer(a,0,0,5.64,1.038,1.119,teal);
 for(let i=-1;i<=1;i++)slab(a,oak,i*2.668,2.616,-.35,.113,3.193,.189,.053);
 for(let j=0;j<3;j++){
  const y=1.14+j*1.053;
  slab(a,wood,0,y+.673,.036,5.61,.173,1.081,.082);
  slab(a,wheat,0,y+.151,.544,5.553,.126,.086,.041);
  for(let i=-2;i<=2;i++){
   const u=i*1.041;
   if((i+j)%4===1){
    cyl(a,j?ruby:teal,u,y+.307,0,.274,.326,.536);
    cyl(a,salt,u,y+.345,0,.307,.317,.152);
    orb(a,wood,u,y+.594,0,.29,.092,.29)
   }else{
    bun(a,u,y+.07,.117,1.146,j===1).rotation.y=.307*i;
    bun(a,u-.037,y+.236,-.039,1.127,j===1).rotation.x=.542
   }
  }
 }
 flowers(a,-2.08,3.976,0,1.012);
 const rack=group(g,.521,0,-6.091,0,'wood');
 slab(rack,oak,.731,2.574,.097,4.418,.145,.561,.072);
 for(let i=0;i<6;i++){
  const x=-1.053+i*.708;
  cyl(rack,[ruby,teal,0xe8aa53][i%3],x,2.961,.085,.256,.296,.626);
  ring(rack,flour,x,2.933,.091,.274,.043);
  orb(rack,oak,x,3.257,.085,.268,.088,.268)
 }
 for(let j=-1;j<=1;j++){
  const b=group(rack,j*1.139+.697,4.221,.175);
  for(let r=0;r<2;r++)cyl(b,r?teal:salt,0,0,r*.064,.453-r*.077,.453-r*.077,.061,22).rotation.x=PI/2;
  bun(b,0,.021,.17,1.12,true).rotation.x=PI/2
 }
}
function flourMill({g,live,solid}){
 const s=group(g,5.507,0,.189,-PI/2,'fabric');
 solid(5.463,-.139,1.86,2.653,1.167);
 for(const [x,z,h] of [[-.723,-.276,1.07],[.54,-.347,1.348],[-.24,.477,.82]]){
  const bag=group(s,x,0,z);
  shade(bag,0,0,2.17);
  orb(bag,0xf4c583,0,h*.5,0,.608,h*.62,.567,16);
  cyl(bag,0xf4c583,0,h*.633,0,.447,.555,h*.644,16);
  ring(bag,salt,0,h,0,.417,.074);
  orb(bag,flour,0,h+.021,0,.429,.13,.43);
  orb(bag,salt,0,h*.527,.536,.349,.318,.051);
  for(let j=-1;j<=1;j++){
   const p=group(bag,j*.119,h*.524,.596);
   p.rotation.z=-.536*j;
   for(let k=0;k<4;k++)orb(p,0xb87024,.032*(k%2?1:-1),k*.068-.096,0,.029,.072,.029).rotation.z=(k%2?1:-1)*.393
  }
 }
 for(let i=0;i<31;i++){
  const r=.22+.719*i/31;
  orb(g,flour,4.574+r*sin(7*i),.014,.023+r*cos(7*i),.019+.029*(i%3),.008,.031,7)
 }
 const ear=group(live,4.951,.081,.785,0,'prop');
 orb(ear,0x8c7e86,0,.013,0,.168,.109,.132);
 for(const d of [-1,1]){
  orb(ear,0xb79daf,d*.127,.134,-.053,.094,.105,.064);
  orb(ear,0x332138,d*.062,.021,.109,.029)
 }
 orb(ear,0xff8278,0,-.009,.149,.033);
 return q=>{ear.visible=q>0;ear.position.set(5.073-q*.793,.103,.783+.813*q);ear.rotation.y=-1.36-.096*sin(q*26)}
}
export function bakehouse(parts){
 const {g,live,solid}=parts;
 const burn=oven(parts),rustle=flourMill(parts);breadShelves(parts);
 const work=group(g,-.003,0,-3.32,0,'wood');
 drawer(work,.017,0,5.412,1.472,1.184,ruby);
 solid(.014,-3.32,5.32,1.421,1.184);
 for(let j=0;j<9;j++)slab(work,j%2?teal:salt,.548*(j-4),.765,.774,.276,.277,.067,.033).rotation.z=PI/4;
 for(const s of [-1,1]){
  const x=s*1.756;
  slab(work,oak,x,1.227,0,1.524,.093,1.12,.045);
  for(let i=0;i<6;i++)bun(work,x+(i%3-1)*.451,1.323,i<3?.238:-.238,.822,s<0).rotation.y=s*.935
 }
 const batter=orb(live,0xffd593,0,1.27,-3.768,.49,.132,.363,16);
 const table=group(g,-3.58,0,.16,0,'wood');
 shade(table,0,0,4.34,3.906);
 for(const x of [-1.191,1.191])for(const z of [-.945,.945])cyl(table,teal,x,.372,z,.135,.103,.763);
 rolled(table,wood,0,.733,0,2.839,.172,2.386,.085);
 slab(table,wheat,0,.821,0,2.946,.121,2.521,.06);
 for(let i=0;i<2;i++)rolled(table,i?flour:ruby,0,.913+i*.047,0,2.242,.082,2.14,.041,2);
 const cloth=[];
 for(const s of [-1,1]){
  const p=group(live,-3.58+s*.541,.963,.16,0,'fabric');
  slab(p,flour,0,.021,0,1.122,.112,2.122,.055,1);
  for(const k of [-1,1])for(let i=0;i<2;i++)box(p,ruby,0,.079,k*(.946-i*.108),1.109,.014,.042,.06);
  cloth.push(p)
 }
 solid(-3.58,.16,2.916,2.479,towel.y);
 const ladder=group(g,5.161,0,-5.025,0,'wood');
 const hatch=group(ladder,0,1.799,-1.205);hatch.scale.setScalar(.893);
 door(hatch,0,0,0,'Soffitta',teal);
 for(let j=0;j<9;j++){
  const h=.2*(j+1),z=2.108-.333*j;
  slab(ladder,wood,0,h/2,z,1.913,h,.385,.086);
  slab(ladder,wheat,0,h,z+.01,2.064,.107,.393,.052);
  solid(5.161,-5.025+z,1.937,.347,h+.051)
 }
 for(const s of [-1,1]){
  line(ladder,oak,[s,1.23,2.124],[s,2.833,-.559],.087);
  for(let j=0;j<=4;j++)cyl(ladder,oak,s,j*.4+.696,2.113-j*.667,.049,.064,1.11)
 }
 basketModel(g,4.56,3.79,1.136,ruby).scale.y=.913;
 orb(g,ruby,4.56,.27,3.79,.982,.152,.884,20);
 solid(4.56,3.79,2.037,1.8,nest.y);
 const rack=group(g,-4.256,0,-2.473,-.41);
 basketModel(rack,0,0,.735);
 solid(-4.256,-2.473,1.423,1.203,1.038);
 for(let i=0;i<7;i++){
  const a=i*TAU/7;
  const loaf=bun(rack,.428*sin(a),.861+.081*sin(a*3),.396*cos(a),1.097);
  loaf.rotation.z=1.27+.41*sin(a);loaf.scale.x=2.07
 }
 flowers(g,5.823,0,5.356,1.177);
 mat(g,.093,-1.874,3.821,.916,teal);
 return (t,S)=>{
  const c=S.cat,active=c.trick==='knead'&&Math.hypot(c.x-towel.x,c.z-towel.z)<1.16&&c.y>.73;
  cloth.forEach((p,i)=>p.scale.y=active?.714+.49*sin(8*t)*(i?1:-1):1);
  burn(t,ovenOpen(S.hour));
  const press=ovenOpen(S.hour)?.667+.287*sin(t*5):0;
  batter.scale.set(.451+.081*press,.17-.067*press,.334+.067*press);
  rustle(clamp((S.district?.mouse||0)*1.9,0,1))
 }
}
