import {T,PI,TAU,sin,cos,v,group,orb,cyl,line,ring,mesh,geo,shade,wall,box,batch,scene,mainland,islet,headland,skyline,buildings,overheadGroup} from './engine.js';
import {height,islandHeight,shoreX,bridgeX,rockRun,faroPier,cottage,grotto} from './faro.js';
import {bloom,leaf,rolled,slab} from './mould.js';
import {fishBasket,sardine} from './port-props.js';
import {trellises,jumps} from './roofs.js';
import {halo,panes,lantern} from './summer.js';
import {quay} from './quayside.js';
import {lettering} from './lettering.js';
import {meadow,banks,porch,olives} from './garden.js';
import {fittings} from './keeper.js';
import {buildLight,brassBell} from './lanterna.js';

const stone=0xf4d69f,cream=0xffeac2,rust=0xe65332,blue=0x168c92,night=0x224253;
const greens=[0x456938,0x719d46,0x88aa4e,0x97af42,0x527c38];
const boulder=[0x9b6b60,0xcb8e64,0xd6a274,0xddaf80,0xa7786a];
export const landingBells=[{x:10.62,y:0,z:-22.26},{x:29.75,y:0,z:-58.9}];
export const lavender=[],oliveTrees=[];
export const chimes={x:38.56,z:-69.68,y:1.44};
// Cross sections are shared with the dry land predicate. A second ring
// below the rim rolls down to meet the layers of pink limestone.
function landform(p,simple){
 const points=[],edge=[],top=[],sides=[],n=simple?42:104;
 const row=breaks=>{
  const vs=[];
  for(let i=0;i<breaks.length-1;i++){
   const a=breaks[i],b=breaks[i+1],count=Math.ceil((b-a)/(simple?1.18:.47));
   for(let j=0;j<count;j++)vs.push(a+(b-a)*j/count)
  }
  return [...vs,15.05]
 };
 const rows=row([-15.05,-14.92,-14.51,-8.6,-7.84,-4.8,-4.52,-3.76,1.6,4.8,8,14.51,14.92,15.05]);
 for(const [j,z] of rows.entries()){
  const a=shoreX(z,-1),b=shoreX(z,1);
  for(let k=0;k<=n;k++){
   const x=a+(b-a)*k/n,i=points.length/3;
   points.push(x,height(x,z)-.022+.016*sin(x*1.867+z)*cos(z*1.904-x),z);
   if(j&&k)top.push(i-n-2,i-1,i,i-n-2,i,i-n-1);
   if(k===n)edge.push(i)
  }
 }
 for(let j=rows.length-1;j>=0;j--)edge.push(j*(n+1));
 // Roll the edge as a separate geometry so the sunlight can't bleed
 // through the underside, even with the sun hanging low over the sea.
 const lip=[];
 for(const [k,id] of edge.entries()){
  const [x,y,z]=points.slice(3*id,3*id+3),w=.06*cos(k*.771);
  for(const [s,h] of [[.9997,y-.001],[1.011,y-.108],[1.02+w*.06,y-.43],[1.01+w*.36,-2.1]])lip.push(x*s,h,z*s);
  const a=k*4,b=(k+1)%edge.length*4;
  for(let j=0;j<3;j++)sides.push(a+j,b+j,a+j+1,b+j,b+j+1,a+j+1)
 }
 for(const [pos,idx,paint] of [[points,top,0xaab953],[lip,sides,0xcc8d70]]){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setIndex(idx);geometry.computeVertexNormals();
  mesh(p,geometry,pos===points&&!simple?meadow(geometry):paint,33,0,-75).renderOrder=692
 }
}
const at=(p,x,z,finish='paving')=>group(p,x,islandHeight(x,z),z,0,finish);
function onSlope(m,x,z){
 const slope=(islandHeight(x,z-.18)-islandHeight(x,z+.18))/.36;
 m.rotation.x=Math.atan(slope);return m
}
function strata(p,simple){
 for(let i=0;i<112;i++){
  const a=TAU*i/112,v=15.05*sin(a),side=cos(a)>0?1:-1;
  const x=33+shoreX(v,side),z=-75+v,h=islandHeight(x,z),d=1.38+.39*sin(4*i);
  if(Math.abs(v+6.18)<2.37&&side===1||Math.abs(x-28.4)<2.54&&v>8)continue;
  const g=group(p,x,h,z,-a,'plaster');
  const k=simple?1:2;
  for(let j=0;j<k;j++){
   const size=(h+1.8)*(.55-.154*j);
   orb(g,boulder[(i+3*j)%5],.675*j,-size-.017-j*.46,.317*j,d-j*.31,size,1.12+.25*cos(5*i),simple?7:12).rotation.y=.42*sin(i)
  }
  if(!simple&&i%3)orb(g,greens[i%5],-.58,-.084,.123,.802,.28+.17*cos(i*2),.586,10);
  if(i%3===0)orb(g,boulder[i%5],2.02,-h-.96,.376,.73+.37*sin(i),.48,.644,9);
 }
}
function paving(p){
 // A low, broad stair on the garden side, with a narrow cliff alternative.
 const colours=[0xffdc9b,0xf5c38b,0xffe3af,0xe8b482,0xf3d29c];
 const path=(x,z,w=2.62,d=.67)=>{
  const g=at(p,x,z);onSlope(g,x,z);
  for(let i=0;i<3;i++){
   const a=box(g,colours[Math.abs(Math.floor(x*2+z*11+i))%5],w*(i-1)/3,-.054,.038*sin(z+5*i),w/3-.013,.137,d,.148);
   a.rotation.y=.028*cos(z*8+i);a.receiveShadow=true;a.castShadow=false
  }
 };
 for(let j=0;j<39;j++){
  const z=-60.75-.584*j,x=28.4+5.913*Math.min(1,j/19)+1.17*sin(j*.235);
  path(x,z);
 }
 for(let j=0;j<16;j++)path(32.7+j*.8,-69.5+.252*cos(j*.47),.856,1.61);
 for(let j=0;j<9;j++)path(24.21+.85*j,-66.14+1.04*sin(j*.47),.897,1.472);
 for(let j=0;j<18;j++){
  const z=-73.613-j*.39,x=33.7+.23*cos(j*.408),y=islandHeight(x,z);
  // The treads sit over the continuous collision slope. The risers are
  // shallower than the step height so a small paw never catches an edge.
  const m=rolled(p,colours[j%5],x,y-.106,z,2.62,.302,.539,.091,2);m.scale.x=1+.035*sin(5*j);
  for(const s of [-1,1])if(j%2===0){
   const block=box(p,stone,x+1.53*s,y+.052,z,.445,.728,.849,.146);
   block.rotation.y=.057*sin(j+s)
  }
 }
 for(let j=0;j<15;j++){
  const z=-84.42+.436*j,x=bridgeX,y=islandHeight(x,z);
  const m=rolled(p,colours[j%5],x,y-.148,z,2.21,.337,.53,.111,1);
  onSlope(m,x,z);
  for(const s of [-1,1]){
   const k=box(p,boulder[(j+1)%5],x+s*1.081,y-.236,z,.23,.71,.525,.156);
   onSlope(k,x,z)
  }
 }
 for(const s of [-1,1]){
  const g=group(p,bridgeX+s*.91,1.28,-81.28,PI/2);
  for(let i=0;i<13;i++){
   const a=PI*(i+.5)/13;
   box(g,boulder[i%5],2.48*cos(a),2.485*sin(a)-.051,0,.698,.732,.49,.154).rotation.z=a-PI/2
  }
 }
 // Gently worn stepping stones lead back to the beacon.
 for(let j=0;j<11;j++){
  const x=44.78-.696*j,z=-85.29+.211*j;
  orb(p,colours[j%5],x,4.272,z,.5,.107,.458,10)
 }
}
function orchard(p,simple){
 for(const [x,z,s] of olives){
  const g=at(p,x,z,'wood');g.scale.setScalar(s);
  if(!simple){
   oliveTrees.push({x,z,y:g.position.y});
   wall(x,z,.602*s,.62*s,g.position.y+2.7*s).clearsView=true;
   onSlope(shade(g,0,0,2.67,2.15,.035),x,z)
  }
  const trunk=overheadGroup(g,.053);
  if(!simple)for(let j=0;j<4;j++){
   const a=Math.PI*j*.5+x;
   line(trunk,0x885139,[.027,.52,0],[.636*sin(a),-.069,.636*cos(a)],.212,.079)
  }
  line(trunk,0x855034,[0,-.22,0],[.095,1.35,0],.358,.203,11);
  for(let j=0;j<3;j++){
   const a=TAU*j/3+x,b=group(g,0,0,0,a,'leaf');
   line(overheadGroup(b,.077),0x976041,[.025,1.04,0],[.868,2.27,.039],.19,.098);
   const crown=overheadGroup(b);
   orb(crown,greens[(j+1)%5],.847,2.478+.17*j,.06,1.12,1.135,1.38,simple?8:12);
   if(simple)continue;
   for(let k=0;k<8;k++){
    const v=TAU*k/8,t=2.556+.17*j+.865*cos(v),u=.934+.93*sin(v);
    orb(crown,greens[(j+k)%5],u,t,.674*sin(k*7),.655,.523,.596,10);
    leaf(crown,0xafbf58,u+.38,t,.941*sin(k*7),.326,v,true);
    if(k%3===2)orb(crown,0x4b3848,u+.436,t-.27,.85*sin(k*7),.087,.123,.084,9)
   }
  }
 }
}
function terraces(p,simple,motion){
 const clump=(x,z,i)=>{
  const g=at(p,x,z,'leaf');g.rotation.y=x*1.682+z;
  const h=.73+.148*sin(i*3.788);
  orb(g,0x63853b,0,.091,0,.641,.385,.547,simple?7:10);
  if(simple){orb(g,0x9168b9,0,h*.646,0,.523,.318,.406,7);return}
  const brush=at(motion,x,z,'leaf');brush.rotation.y=g.rotation.y;
  lavender.push({x,y:g.position.y,z,brush});
  for(let k=0;k<7;k++){
   const a=k*2.406,r=.114+.061*k,u=sin(a)*r,v=cos(a)*r,y=h+.132*cos(3*k);
   const sprig=group(k<3?brush:g,u,.149,v,a,'petal');
   sprig.rotation.x=.41*r;
   cyl(sprig,0x628639,0,.28,0,.017,.041,.53,6);
   const c=[0xb687e4,0x8654b2,0x9b6aca,0xd4a3ed][(i+k)%4];
   orb(sprig,c,0,y-.196,0,.135,.251,.125,8);
   orb(sprig,0xdab0f1,0,y+.012,0,.092,.11,.092,7)
  }
 };
 let i=0;
 for(const [z,start,end] of [[-75.1,21,26.8],[-75.43,28.97,31.24],[-77.38,21.8,26.2],[-77.6,28.69,31.4],
   [-79.89,22.8,25.9],[-79.9,28.76,31.35],[-82.09,24.4,26.16],[-82.34,29.53,30.4],[-78.82,37.8,41.42]]){
  for(let x=start;x<=end;x+=.809){
   const v=z+.31*sin(.72*x);
   clump(x,v,i++);
   if(!simple)box(p,boulder[i%5],x,islandHeight(x,v)-.233,v+.62,.837,.59,.496,.233).rotation.y=.119*sin(x)
  }
 }
 if(simple)return;
 for(let j=0;j<151;j++){
  const z=-88+.178*j,x=33+shoreX(z+75,j%2?-1:1)*(.806+.105*sin(j*2.492));
  if(Math.abs(z+81)<4&&x>41||Math.abs(z+69)<3.1&&x<27||Math.abs(x-28.4)<1.91&&z>-67)continue;
  const g=at(p,x,z,'leaf');
  for(let s of [-1,1])leaf(g,greens[j%5],.096*s,.134,0,.367,s*.588,true);
  const a=j*2.718;
  bloom(g,[0xff6570,0xf7cb28,0xfff1cb,0xff7c39,0xf93d62][j%5],0,.361,0,.192,a).rotation.set(-.73,a,0)
 }
}
function house(p,simple){
 const {x,y,z}=cottage,g=group(p,x,y,z,0,'plaster');
 slab(g,0xffe6bc,0,1.51,0,5.74,3.34,3.65,.19,1);
 const gable=geo('faro-gable',()=>{
  const shape=new T.Shape();
  shape.moveTo(-1.733,3.013);shape.lineTo(1.733,3.013);shape.lineTo(1.733,3.344);shape.lineTo(0,4.154);shape.lineTo(-1.733,3.344);shape.closePath();
  return new T.ExtrudeGeometry(shape,{depth:5.583,bevelThickness:.079,bevelSize:.067,bevelSegments:2})
 });
 mesh(g,gable,0xffe6bc,-2.792,0,0).rotation.y=PI/2;
 for(const s of [-1,1]){
  const part=group(g,0,3.758,s*1.126,0,'roof');
  part.rotation.x=s*.439;
  slab(part,0xd0492e,0,0,0,6.42,.251,2.59,.09,2);
  if(!simple)for(let i=-10;i<=10;i++)orb(part,i%2?0xe86536:0xfe8145,.313*i,.118,0,.17,.137,1.358,10)
 }
 cyl(g,rust,0,4.348,0,.18,.18,6.5,12).rotation.z=PI/2;
 box(g,0xf6d094,1.93,4.04,-.61,.656,1.48,.63,.098);
 box(g,rust,1.93,4.817,-.61,.829,.322,.791,.146);
 for(const s of [-1,1]){
  const pane=group(g,s*1.749,1.69,1.875);
  box(pane,night,0,0,0,1.04,1.4,.149,.138);
  box(pane,panes[1],0,0,.075,.924,1.31,.119,.108);
  for(const side of [-1,1]){
   const shutter=group(pane,side*.809,0,.015,side*.12,'wood');
   box(shutter,blue,0,0,0,.537,1.48,.165,.106);
   if(!simple)for(let i=-3;i<=3;i++)box(shutter,0x227a80,0,i*.179,.092,.478,.115,.075,.17).rotation.x=.24
  }
  if(!simple){
   box(pane,cream,0,0,.182,.063,1.416,.11,.123);
   box(pane,cream,0,.12,.19,1.031,.079,.116,.124);
   slab(pane,cream,0,-.739,.119,1.27,.152,.428,.064);
   for(let i=0;i<7;i++){
    leaf(pane,greens[i%5],(i-3)*.135,-.621,.183,.25,sin(i)*.53);
    bloom(pane,i%3?0xee3e51:0xff9c45,(i-3)*.142,-.442+.061*sin(i*4),.306,.145,i)
   }
  }
 }
 slab(g,blue,0,1.062,1.87,1.23,2.281,.192,.094);orb(g,blue,0,2.137,1.881,.607,.443,.09);
 if(simple)return;
 orb(g,0xffbc33,.369,1.047,2.023,.093);
 ring(g,stone,0,1.825,2.01,.292,.046,16).rotation.x=0;
 orb(g,night,0,1.825,1.997,.276,.271,.042);
 slab(g,cream,0,.026,2.012,1.73,.148,.688,.061);
 // East gable leads to the ridge and a cat-sized lookout in the vines.
 const base=wall(x,z,5.74,3.65,y+4.33);
 base.surface=(u,v)=>y+4.33-.468*Math.abs(z-v);
 porch(g);
 const trellis=overheadGroup(g,.037),a=x+2.93;
 for(let s of [-1,1])line(trellis,0xaf633c,[2.937,0,s*.56],[2.937,4.19,s*.56],.069);
 for(let j=0;j<=10;j++){
  const h=.25+j*.365;
  line(trellis,0xd28943,[2.967,h,-.637],[2.967,h,.637],.056);
  for(const s of [-1,1]){
   const f=group(trellis,3.046,h,s*(.753+.173*sin(j*5)),PI/2,'leaf');
   leaf(f,greens[j%5],0,0,0,.295,j);bloom(f,j%3?0xe92955:0xff7157,0,0,.101,.195,j)
  }
 }
 trellises.push({x:a,z,dx:1,dz:0,bottom:{x:a+1.18,y,z},top:{x:a-.994,y:y+4.33,z},faro:true});
 for(const s of [-1,1]){
  const garden=group(g,s*2.041,-.24,3.653,0,'wood');
  box(garden,0xa65f36,0,.074,0,2.143,.536,.915,.151);
  box(garden,0x6a422d,0,.294,0,1.986,.182,.764,.138);
  for(let k=0;k<8;k++){
   const u=(k-3.5)*.245;
   leaf(garden,greens[k%5],u,.531,.143*sin(k),.473,.58*cos(k));
   orb(garden,k%3?0xe94739:0xffa92e,u,.54+.11*sin(k),.25,.136,.116,.133,9)
  }
  wall(x+s*2.041,z+3.653,2.143,.915,1.593)
 }
 const l=group(g,.876,2.447,2.116);
 orb(l,lantern,0,0,0,.146,.279,.147);
 for(const s of [-1,1])cyl(l,night,0,.223*s,0,.11,.216,.134);
 halo(x+.876,y+2.447,z+2.116,1.76,3.18)
}
function cave(p,simple){
 const {x,z}=grotto,g=group(p,x,0,z,0,'plaster');
 const roof=overheadGroup(g,.085),back=overheadGroup(g,.146);
 for(let j=0;j<7;j++){
  const u=(j-3)*1.14;
  orb(roof,boulder[j%5],u,3.878+.043*cos(j*5),-.28,1.741,1.004,3.206,12);
  orb(roof,greens[j%5],u,4.501+.038*cos(j*5),-.5,1.58,.406,2.489,10);
  const h=2.92+.466*sin(j*.97);
  orb(back,boulder[(j+1)%5],u,1.42,-2.587,1.251,h,.867,12)
 }
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const v=-1.17+k*1.42,u=s*(3.793+.169*cos(k*4));
   orb(overheadGroup(g,.107),boulder[(s+3+k)%5],u,1.913,v,1.151,2.526,1.193,12);
   if(!simple)wall(x+u,z+v,1.963,1.996,4.34).clearsView=true
  }
 }
 if(simple)return;
 wall(x,z-2.486,8.22,1.412,4.15).clearsView=true;
 for(let j=0;j<6;j++){
  const a=j*1.84;
  orb(roof,0xd9a775,1.79*sin(a),3.243+.304*cos(a),.855*cos(a),.264,.638,.339,10)
 }
 const cap=wall(x,z-.075,8.77,5.911,4.87,2.862,'ceiling');cap.clearsView=true;
 // Lavender-grey shale continues under both pools. Its cross sections
 // hug the slope and roll under the turf just outside the arch.
 const bed=group(g,0,0,0,0,'paving');
 for(let j=0;j<=10;j++){
  const v=-1.962+.491*j;
  const tile=box(bed,j%3?0x988392:0xa18c98,0,islandHeight(x,z+v)-.152,v,5.98-.25*sin(j),.301,.634,.164);
  onSlope(tile,x,z+v)
 }
 for(let i=0;i<16;i++){
  const s=i%2?1:-1,v=1.682*sin(i*4.23),u=s*(2.348+.17*sin(i));
  const cluster=at(p,x+u,z+v,'glaze');
  for(let k=0;k<3;k++){
   const a=k*2.4;
   orb(cluster,[0x58c6be,0xa774cd,0xef8d98][k],.12*cos(a),.188,.153*sin(a),.09,.26+.092*cos(i),.102,8).rotation.z=.236*cos(a)
  }
 }
 // Cool wet stone, pressed spiral fossils and shallow pools.
 for(let j=0;j<55;j++){
  const a=j*2.389,u=2.75*sin(a),v=1.744*cos(a)+.01*j;
  const stone=orb(g,[0x715769,0xac7b71,0x84617a,0x537782][j%4],u,islandHeight(x+u,z+v)+.025,v,.404,.252,.301,9);
  stone.rotation.y=a
 }
 for(let j=0;j<2;j++){
  const a=at(p,x+1.07-j*2.48,z+1.15-j*1.441,'glaze');
  onSlope(a,a.position.x,a.position.z);
  for(const [w,h,c] of [[1.32,-.074,0x724d61],[1.264,-.048,0x218fa0],[1.113,-.031,0x4addcd]]){
   orb(a,c,0,h,0,w,.088,w*.66,16)
  }
  for(let k=0;k<6;k++)orb(a,0xc7f8df,.783*cos(k*2),.052,.42*sin(k*2),.129,.018,.037,8)
 }
 for(let j=0;j<36;j++){
  const a=j*.697,r=.187+.023*j;
  orb(back,j%3?0xffdc9a:0xff9a6d,r*sin(a),2.211+r*.732*cos(a),-1.713,.093,.118,.11,8)
 }
}
function jetty(p,simple,nearTown){
 const g=group(p,faroPier.x,0,-59.6,0,'wood');
 if(simple){box(g,0xc27742,0,-.192,0,3.24,.385,6.8,.108);return}
 for(let j=0;j<14;j++){
  rolled(g,j%3?0xd58b58:0xdca16a,.016*sin(j),-.097,3.135-.484*j,3.24,.205,.481,.091,1);
  for(const s of [-1,1])orb(g,0x8b5031,1.24*s,.01,3.135-.484*j,.055,.016,.053,7)
 }
 for(let j=0;j<3;j++)for(const s of [-1,1]){
  const t=group(g,1.566*s,-.526,j*2.622-2.04);
  cyl(t,0x84452b,0,0,0,.133,.189,1.942);
  for(let k=0;k<3;k++)ring(t,k===1?blue:cream,0,.674+.073*k,0,.126,.049,12)
 }
 for(const [x,z] of [[26.49,-62.47],[25.45,-62.84],[31.53,-62.6],[13.22,-20.6]]){
  const a=fishBasket(z> -54?nearTown:p,x,0,z,.52,.665);
  for(let j=0;j<4;j++)sardine(a,.18*sin(4*j),.638+.02*j,.13*cos(4*j),j*.533,.715)
 }
}
function sign(p,point,dir){
 const g=group(p,point.x,0,point.z,dir,'wood');
 cyl(g,0xaa6032,0,1.039,0,.109,.162,2.084);
 slab(g,blue,0,1.983,.123,1.48,.597,.164,.082,2);
 lettering(g,dir?'Miao':'Faro',cream,0,1.973,.236,1.069,.392);
 const back=group(g,0,1.983,-.114,PI);
 slab(back,blue,0,0,0,1.48,.597,.164,.082,2);
 lettering(back,dir?'Faro':'Miao',cream,0,-.01,.115,1.069,.392);
 orb(g,0xffaf2d,0,2.318,0,.134);
 wall(point.x,point.z,.236,.246,2.21);
 return brassBell(g,0,1.567,.29,.86)
}
// A small set of houses describes the real skyline while the player
// is on the far side. Keep the original roof heights and open sea lanes.
function townView(p){
 box(p,0xe1b78e,0,-1.018,12,68,2,56);
 const shore=new T.Shape(quay.map(([x,z])=>new T.Vector2(x,-z)));
 const wharf=new T.ExtrudeGeometry(shore,{depth:1.49,bevelEnabled:false});
 mesh(p,wharf,stone,0,-1.511,0).rotation.x=-PI/2;
 for(const h of buildings){
  const g=group(p,h.x,0,h.z),paint=h.c||cream;
  const tile=[0xcd4631,0xc84428,0xf27a38][h.id%3]||rust;
  box(g,paint,0,h.h*.5,0,h.w,h.h,h.d);
  for(const s of [-1,1]){
   box(g,tile,0,h.h+.51,h.d*.252*s,h.w+.322,.34,h.d*.565).rotation.x=s*.313;
   box(g,cream,0,h.h-.08,h.d*.5*s,h.w+.287,.203,.16)
  }
  box(g,paint,-.266*h.w,h.h+.941,-h.d*.249,.69,1.452,.713);
  box(g,tile,-.266*h.w,h.h+1.651,-h.d*.249,.853,.219,.842);
  const front=-h.d*.5;
  for(let k=-1;k<=1;k++)for(let j=0;j<2;j++){
   const u=k*h.w*.277,v=h.h-1.711-j*2.71;
   box(g,h.z<0&&j===0?panes[(k+1)%3]:night,u,v,front-.024,.884,1.522,.163);
   if(h.z>1)continue;
   box(g,cream,u,v-.786,front-.122,1.472,.167,.422);
   for(const s of [-1,1])box(g,h.id%2?0x0c7f7e:0x347eac,u+.611*s,v,front-.128,.346,1.615,.121)
  }
  if(h.z<0)for(let j=0;j<5;j++)orb(g,j%2?0xcf2852:0x628c35,.443*j-1,3.121,front-.229,.373,.409,.285,7)
 }
 for(const [x,z] of [[-22,-21],[12,-20.5]]){
  box(p,0xbe7646,x,-.179,z,4,.358,10);
  for(const s of [-1,1])for(let i=0;i<4;i++){
   box(p,0x924527,x+s*1.76,-.118,z+4-2.848*i,.21,1.74,.212);
   box(p,cream,x+s*1.76,.549,z+4-2.848*i,.23,.279,.23)
  }
 }
 for(let i=0;i<45;i++){
  const x=i*1.52-33.71;
  if(Math.abs(x-12)<3||Math.abs(x+22)<2.8)continue;
  if(x<10&&x>-12)box(p,cream,x,.263,-15.554,1.516,.59,.549);
  if(Math.abs(x)<5||i%5===2)continue;
  orb(p,greens[i%5],x,1,-12.33+cos(i*7),1.239,1.893+.75*sin(i),1.35,7);
  if(i%6===1)orb(p,0x367445,x+.11,2.869,-11.595,.717,3.23,.771,7)
 }
 const mill=group(p,3.686,0,35.938);
 cyl(mill,cream,0,4.55,0,2.04,2.785,9.1,10);cyl(mill,rust,0,10.35,0,.09,2.41,2.87,10);
 for(let i=0;i<6;i++){
  const blade=group(mill,0,7.39,-2.5);blade.rotation.z=i*PI/3+.317;
  box(blade,night,0,2.76,0,.18,5.51,.168);box(blade,cream,.517,3.62,.029,1.014,3.513,.162)
 }
 p.traverse(m=>{m.castShadow=m.receiveShadow=false})
}
export function buildIsland(motion){
 scene.add(mainland,islet,headland,skyline);
 const p=group(null),town=group(null),far=group(null),simple=group(null);
 townView(town);batch(town,scene,skyline);
 for(const root of [p,simple]){
  const distant=root===simple;
  landform(root,distant);strata(root,distant);orchard(root,distant);terraces(root,distant,motion);
  house(root,distant);cave(root,distant);jetty(root,distant,far)
 }
 paving(p);banks(p);fittings(p);
 const bells=landingBells.map((point,i)=>sign(i?p:far,point,i?PI:0));
 // The visiting cat follows a chain of flat ledges to the cave roof.
 for(let i=0;i<rockRun.length-1;i++){
  const point=rockRun[i],{x,z,y}=point,b=rockRun[i+1];
  if(i>0&&y<4.8){
   orb(p,boulder[2],x,y-1.01,z,1.037,1.03,.939,12);
   wall(x,z,1.51,1.39,y)
  }
  // Fired turquoise inlays, like the rooftop jump markers in town.
  const pad=group(p,x,y+.021,z,Math.atan2(x-b.x,z-b.z),'glaze');
  orb(pad,blue,0,0,0,.335,.059,.338,12);
  for(const s of [-1,1])line(pad,cream,[s*.152,.067,.081],[0,.067,-.119],.041);
  jumps.push({a:point,b,ridge:i+1})
 }
 const light=buildLight(p,simple,motion);
 for(const proxy of [simple])proxy.traverse(m=>{m.castShadow=m.receiveShadow=false});
 batch(p,scene,islet);batch(simple,scene,headland);batch(far,scene,mainland);
 return {bells,light}
}
