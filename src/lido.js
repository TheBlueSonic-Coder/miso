import {T,group,town,overheadGroup,wall,orb,cyl,line,ring,mesh,geo,PI,TAU,sin,cos,shade,blockShade,clamp,camera} from './engine.js';
import {moving} from './motion.js';
import {slab,rolled,flowerpot,leaf,bloom} from './mould.js';
import {cord,thrown} from './sculpt.js';
import {lettering} from './lettering.js';
import {stringLights,halo,lantern,panes} from './summer.js';
import {terrain,huts,umbrellas,towels} from './shore.js';

const milk=0xfff3cc,blue=0x107d8e,navy=0x24546b,red=0xf25549,wood=0x995331,lemon=0xffbe29;
const shades=[];
export function starfish(p,x,y,z,r,twist,c=0xfb7541){
 const star=group(p,x,y,z);star.rotation.z=twist;star.scale.setScalar(r);
 orb(star,c,0,0,0,.415,.42,.224,10);
 for(let i=0;i<5;i++){
  const arm=group(star);arm.rotation.z=i*TAU/5;
  orb(arm,c,.018,.556,0,.228,.514,.18,10).rotation.z=-.076;
  for(let j=0;j<2;j++)orb(arm,0xffcd8d,.036,.38+j*.302,.179-j*.012,.067,.065,.044,6)
 }
 return star
}
export function shell(p,x,y,z,r,a,c){
 // The ribs of a scallop fan towards a scalloped edge. A second
 // shorter lip catches the light where its two valves meet.
 const f=group(p,x,y,z,a,'glaze');f.scale.setScalar(r);
 orb(f,c,0,0,0,1,.27,.79,10);
 for(let i=-3;i<=3;i++){
  const rib=group(f,0,.023,.58,i*.314);
  const length=.815-.013*i*i;
  orb(rib,i%2?c:0xffebc9,0,.051,-length*.917,.237,.213-.006*i*i,length,8)
 }
 orb(f,c,0,.035,.674,.36,.132,.148,8);
 return f
}

function arrival(x,z,turn){
 const p=group(overheadGroup(town,.13),x,0,z,turn,'wood');
 cyl(p,wood,0,1.32,0,.117,.163,2.635,12);
 for(let i=0;i<3;i++)ring(p,0xedbf80,0,2.276+i*.076,0,.119,.042,13);
 orb(p,0xffb923,0,2.68,0,.171,.216,.169).rotation.z=-.8;
 leaf(p,0x648d32,.158,2.811,0,.138,-1.03);
 const sign=group(p,0,1.784,.132);sign.rotation.z=-.031;
 rolled(sign,0xbd6638,0,0,0,2.76,.787,.184,.086,2);
 rolled(sign,blue,0,0,.084,2.59,.636,.13,.061,1);
 lettering(sign,'Cala dei Limoni',milk,0,.045,.167,2.271,.258);
 cord(sign,'cove-wave',0x7bded6,[[-.694,-.183,.151],[-.342,-.139,.16],[.065,-.184,.149],[.32,-.143,.15],[.7,-.182,.145]],.028,16,6);
 for(const side of [-1,1])orb(sign,0xffce69,1.251*side,.009,.148,.042,.043,.026,8);
 cord(sign,'dangle',milk,[[.914,-.288,.14],[.938,-.576,.067],[.907,-.745,.109]],.031,8,6);
 starfish(sign,.908,-.827,.113,.299,-.24);
}
function hut(x,c,i){
 const z=41.31,g=group(town,x,terrain(x,z),z,0,'wood');
 wall(x,z,2.23,1.933,2.73,-.49,'hut');
 blockShade(g,0,.08,2.52,2.36);
 slab(g,wood,0,.124,.085,2.258,.206,2.163,.082);
 for(let j=-3;j<=3;j++)rolled(g,0xecac6a,j*.321,.217,.747,.315,.102,1.337,.047);
 // Continuous pinstriping runs right round each bathing hut.
 for(let k=0;k<4;k++){
  const face=group(g,0,0,0,k*PI/2);
  const w=k%2?.212:.234,d=k%2?1.033:.929;
  for(let j=-4;j<=4;j++){
   const h=2.152+(k%2?0:(4-Math.abs(j))*.136);
   const slat=rolled(face,j%2?milk:c,j*w,.169+h*.5,d,.237,2.17,.116,.042);
   slat.scale.set((w+.008)/.237,h/2.17,1)
  }
  if(k===0||k===2)for(let s of [-1,1])slab(face,milk,s*1.046,1.274,d,.14,2.199,.156,.057)
 }
 const panel=group(g,0,.237,1.015);
 slab(panel,navy,0,.941,-.019,1.151,1.924,.12,.056);
 for(let k=-2;k<=2;k++)rolled(panel,c,k*.205,.94,.038,.201,1.793,.11,.036);
 for(let s of [-1,1])rolled(panel,milk,.62*s,.97,.041,.135,1.965,.118,.053);
 rolled(panel,milk,0,1.97,.041,1.386,.148,.14,.059);
 for(const y of [.222,1.58])slab(panel,navy,-.461,y,.111,.26,.081,.063,.03);
 orb(panel,0xd67f23,.362,.778,.14,.096,.1,.083);
 orb(panel,lemon,.363,.789,.18,.076,.073,.059);
 // A tiny lamp behind the porthole comes on with the town's windows.
 const port=group(panel,0,1.232,.106);
 orb(port,panes[i],0,0,0,.277,.277,.053,16);
 ring(port,milk,0,0,.052,.259,.062,20).rotation.x=0;
 for(let j=0;j<6;j++){
  const a=j*TAU/6;
  orb(port,0xd59d4e,.26*sin(a),.26*cos(a),.113,.024,.024,.017,6)
 }
 for(const side of [-1,1]){
  const roof=group(g,side*.618,2.632,0);roof.rotation.z=-side*.535;
  slab(roof,navy,0,0,0,1.498,.167,2.328,.076);
  rolled(roof,milk,0,.012,1.136,1.528,.181,.154,.064);
  for(let j=-2;j<=2;j++)rolled(roof,0x22838b,0,.082,.44*j,1.502,.103,.44,.048)
 }
 rolled(g,blue,0,3.066,0,.215,.167,2.362,.078);
 if(!i)starfish(g,0,2.558,1.031,.224,-.17);
 if(i===1)shell(g,0,2.534,1.055,.233,0,0xff9586).rotation.x=PI/2;
 if(i===2){
  orb(g,lemon,0,2.535,1.054,.228,.143,.089).rotation.z=.455;
  leaf(g,0x629a44,.154,2.727,1.06,.137,-1.14)
 }
 halo(x,1.12,z+1.207,.97,2.74)
}

// A single closed panel is reused for both colours on all parasols.
// The rim curls under and pinches towards each rib, like rolled sugar.
function canopyPanel(){
 const v=[],ix=[],n=7;
 const profile=[[.018,.553],[.417,.526],[.83,.39],[1.187,.22],[1.431,.03],[1.46,-.012],
  [1.458,-.094],[1.426,-.151],[1.386,-.117],[1.376,-.008],[1.167,.119],[.818,.298],[.413,.44],[.018,.476]];
 for(let i=0;i<=n;i++)for(let j=0;j<profile.length;j++){
  const a=.636*(i/n-.5),[r,y]=profile[j],wave=sin(PI*i/n);
  const h=y+wave*(j>=6&&j<=8?-.159:.047*r*(1-r*.74));
  v.push(sin(a)*r,h,cos(a)*r);
  if(i){
   const b=(i-1)*profile.length+j,c=(i-1)*profile.length+(j+1)%profile.length;
   ix.push(b,c,b+profile.length,c,c+profile.length,b+profile.length)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
 return g
}
function beachShade(x,z,c,index){
 const y=terrain(x,z),post=overheadGroup(town,.586),p=group(post,x,y,z,0,'wood');
 wall(x,z,.125,.125,y+2.481,y-.23,'pole');
 cyl(p,wood,0,1.31,0,.067,.073,2.722,10);
 cyl(p,milk,0,.126,0,.156,.219,.356,10);
 ring(p,c,0,.245,0,.158,.043,12);
 const cover=group(moving,x,y+2.427,z,.133*index,'fabric'),fold=group(moving,x,y+2.86,z,0,'fabric');
 const shadow=shade(moving,x,z,3.58,3.67,y+.022);
 for(let i=0;i<10;i++){
  const a=TAU*i/10,tint=i%2?milk:c;
  mesh(cover,geo('sun-panel',canopyPanel),tint,0,0,0).rotation.y=a;
  const wing=group(fold,0,0,0,a);
  orb(wing,tint,0,-.748,.124,.089,.846,.127,10).rotation.x=-.135
 }
 ring(fold,c,0,-.806,0,.239,.052,16);
 orb(cover,c,0,.566,0,.143,.112,.148,10);
 orb(fold,c,0,.091,0,.123,.126,.118,10);
 shades.push({x,y,z,cover,shadow,fold,mast:post.userData.sightline})
}
export function lidoHour(hour,cat){
 const open=hour>=9&&hour<19.25;
 for(const {x,y,z,cover,shadow,fold,mast} of shades){
  const near=(cat.x-x)**2+(cat.z-z)**2<37**2;
  fold.visible=near&&!open&&!mast.hidden;shadow.visible=near&&open;
  if(!near||!open||mast.hidden){cover.visible=false;continue}
  const eye=camera.position,ty=cat.y+.86;
  const f=clamp((y+2.482-ty)/Math.max(.001,eye.y-ty),0,1);
  const dx=cat.x-x+(eye.x-cat.x)*f,dz=cat.z-z+(eye.z-cat.z)*f;
  cover.visible=eye.y<y+2.047||dx*dx+dz*dz>2.65||ty>y+2.93
 }
}
function towel(x,z,a,c){
 const p=group(town,x,terrain(x,z),z,0,'fabric');
 p.rotation.set(Math.atan((terrain(x,z-.38)-terrain(x,z+.38))/.76),0,Math.atan((terrain(x+.38,z)-terrain(x-.38,z))/.76),'ZXY');
 p.rotateY(a);
 blockShade(p,0,0,2.31,1.376);
 rolled(p,c,0,.026,0,2.49,.081,1.461,.038);
 for(const s of [-1,1]){
  for(const i of [0,1])rolled(p,milk,s*(.91+i*.136),.064,0,.077,.024,1.442,.011);
  for(let j=-5;j<=5;j++){
   const fringe=orb(p,milk,s*1.242,.026,j*.123,.096,.032,.032,6);
   fringe.rotation.y=sin(j*2)*.219
  }
 }
}
export function basket(p,x,y,z,r){
 const g=group(p,x,y,z,0,'fabric');g.scale.setScalar(r);
 mesh(g,geo('wicker',()=>thrown([[0,0],[.271,.001],[.289,.027],[.347,.491],[.32,.513],[.284,.474],[.28,.268],[0,.27]],18)),0xd48a41,0,0,0);
 for(let i=0;i<6;i++)ring(g,i%2?0xfac174:0xedaa54,0,.119+i*.077,0,.297+i*.009,.04,16);
 cord(g,'basket-handle',0xb96132,[[-.355,.394,0],[-.32,.72,0],[0,.937,0],[.332,.712,0],[.358,.399,0]],.037,17,6);
 for(let s of [-1,1])orb(g,s>0?red:lemon,.143*s,.461,.023,.171,.179,.154,10);
 leaf(g,0x558835,.078,.636,.083,.119,-.985);
 shade(g,0,0,1);
 return g
}
function ringBuoy(x,z,angle,c){
 wall(x,z,.932,.524,terrain(x,z)+1.082,-.46,'lifebuoy');
 const g=group(town,x,terrain(x,z)+.58,z,angle,'glaze');
 g.rotation.x=-.23;
 ring(g,milk,0,0,0,.426,.161,24).rotation.x=0;
 for(let i=0;i<4;i++){
  const patch=geo('buoy-patch',()=>new T.TorusGeometry(.426,.18,8,6,.699));
  mesh(g,patch,c,0,0,0).rotation.z=i*PI/2+.454
 }
}
export function buildLido(){
 arrival(9.716,39.86,PI-.242);arrival(33.865,29.19,-PI/2-.168);
 huts.forEach(([x,c],i)=>hut(x,c,i));
 for(let x of [16.815,25.863]){
  cyl(town,wood,x,1.337,42.72,.079,.093,3.47,10);
  wall(x,42.72,.16,.16,3.02,-.49,'pole');
  orb(town,lantern,x,3.142,42.72,.151,.182,.151);halo(x,3.14,42.72,1.42,3.7)
 }
 stringLights(16.815,42.72,25.863,42.72,2.982,13,1.894);
 umbrellas.forEach(([x,z,c],i)=>beachShade(x,z,c,i));
 for(const t of towels)towel(...t);
 // Leave the ends of the towels clear for a second sleeping cat.
 for(const [x,z,r] of [[14.046,42.776,1.1],[28.312,42.524,.87]]){
  const y=terrain(x,z);
  basket(town,x,y+.003,z,r);wall(x,z,.667*r,.641*r,y+.644*r,y-.022,'picnic')
 }
 ringBuoy(17.646,42.68,-.68,red);ringBuoy(24.945,42.58,.33,blue);
 for(const x of [16.873,25.821]){
  const screen=overheadGroup(town,.381);
  flowerpot(screen,0xd87243,x,-.356,41.518,1.258);
  wall(x,41.518,.77,.77,.545,-.5,'planter');
  for(let i=0;i<7;i++){
   const a=i*2.4;
   leaf(screen,i%2?0x83a336:0x5a8d41,x+.157*cos(a),.672,41.518+.147*sin(a),.458,.9*cos(a));
   bloom(screen,i%3?0xf23457:lemon,x+.372*cos(a),.964+.108*sin(i*2),41.518+.317*sin(a),.171,i)
  }
 }
 for(const [x,z] of [[14.45,39.86],[15.971,39.85],[33.86,24.228],[33.86,30.34]]){
  const g=group(overheadGroup(town,.225),x,.485,z);
  flowerpot(g,red,0,0,0,.971);
  for(let i=0;i<5;i++)leaf(g,i%2?0x489053:0x8ead34,.16*cos(i*2.4),.753,.16*sin(i*2.4),.376,.86*cos(i));
  for(let i=0;i<6;i++)bloom(g,i%3?0xf42a62:lemon,.303*cos(i),.932+.105*sin(i*2),.303*sin(i),.148,i)
 }
}
