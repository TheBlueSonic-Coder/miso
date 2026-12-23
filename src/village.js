import {T,town,mesh,orb,cyl,ring,group,box,plane,line,painted,PI,TAU,cos,sin,R,rng,pick,wall,shade,spot,buildings,v,geo} from './engine.js';
import {atDistance} from './distance.js';
import {hinge} from './breeze.js';
import {moving} from './motion.js';
import {activeDelivery} from './express.js';
import {overheadGroup,finishAs,potShade,insetShade} from './engine.js';
import {slab,rolled,bloom,bud,leaf,flowerpot} from './mould.js';
import {canopy,coffeeBoard,tile,plasterWall,casement} from './set-pieces.js';
import {cord,thrown} from './sculpt.js';
import {panes,lantern,amberGlass,halo} from './summer.js';
const milk=0xfff1cd,white=0xfff9df,blue=0x1d71a1,turq=0x159a9b,navy=0x254968,red=0xe94d43,coral=0xf57a51,wood=0x9e5932,bark=0x74503c,stone=0xeac393;
const leaves=[0x587d32,0x91a52f,0x58762d,0x446330,0x8d9d35];
const pink=[0xe82062,0xff4a82,0xc31354,0xff6985,0xc2114c,0xfa5b59,0xec3380];
const roof=[0xdf6740,0xda5632,0xf07e49,0xd86646,0xf48554];
const wire=0x463b3c;
const shades=[blue,0x257cae,turq,0x309582,0x4974a9,0x276391];
const paint=[0xffe29b,0xfff6e2,0xffbc8a,0xfff9e6,0xffedc6,0xffb19a];
function placeBlock(p,x,z,w,d,top,bottom=0,kind){
 p.updateWorldMatrix(true,false);let u=p.localToWorld(v(x,0,z)),q=p.localToWorld(v(x+1,0,z)),a=Math.abs(q.x-u.x);
 return wall(u.x,u.z,a>.5?w:d,a>.5?d:w,top+u.y,bottom+u.y,kind);
}
export function pot(p,x,z,s=1,flowers=true,collide=true){
 const a=group(p,x,0,z,0,'roof');
 potShade(a,0,0,.259*s);const c=pick([0xc85a36,0xdb7040,0xe98246,0x2b91ad]);
 flowerpot(a,c,0,0,0,s);
 if(collide)placeBlock(p,x,z,.59*s,.59*s,.78*s);
 a.userData.finish='leaf';
 for(let i=0;i<11;i++){
  let k=i*2.4,dx=cos(k)*s,dz=sin(k)*s;
  const col=pick(leaves),y=.81*s+R(0,.16)*s,h=R(.263,.53)*s,angle=R(.28,1.17);
  const m=leaf(a,col,dx*.214,y,dz*.214,h,-angle);
  m.rotation.order='YXZ';m.rotation.y=-k+.36*sin(i);m.scale.x*=.841;
 }
 if(flowers){
  a.userData.finish='petal';
  let cc=pick([pink,pink,[0xffb62f,0xfff84d,0xffae21],[0xff4d2d,0xff9972]]);
  for(let i=0;i<9;i++){
   const b=i*2.28,c=pick(cc),y=R(1.05,1.36)*s;
   if((i%2===0||i===3)&&s>.69){
    const o=bloom(a,c,.33*cos(b)*s,y,.33*sin(b)*s,(.264+.027*sin(5*b))*s,b);
    o.rotation.order='YXZ';o.rotation.y=PI/2-b;o.rotation.x=-.54
   }else bud(a,c,.273*cos(b)*s,y,.271*sin(b)*s,.132*s,b).rotation.y=PI/2-b
  }
 }
}
export function vine(parent,x,y,z,w,h,arch){
 const g=group(parent,0,0,0,0,'leaf'),buds=group(g,0,0,0,0,'petal');
 for(let j=0;j<3;j++){
  const m=cord(g,'runner'+j,bark,[[.16*j,0,0],[-.157+.048*j,.254,.066],[.111*j,.566,.13],[-.4+.26*j,.97,.11],[.21+.063*j,1,.13]],u=>.051-.023*u,18);
  m.scale.y=y;m.position.set(x,0,z)
 }
 for(let i=0;i<22;i++){
  const f=i/21,vertical=f<.38,u=vertical?0:(f-.38)/.62;
  // Train the western vine back towards the first balcony. The gap
  // leaves the lamp's outline clear from the box and central path.
  const px=x+w*u*(arch?.865:1)+.127*sin(19*f);
  const py=vertical?y-h+h*f/.38:y+.243*sin(u*6.2)+.102*cos(4*i)+(arch?.57*u*u:0);
  orb(g,pick(leaves),px,py,z,.381,.429,.312,9);
  for(let l=0;l<7;l++){
   let dx=R(-.37,.37),dy=R(-.47,.42),r=R(.105,.276);
   const c=l<2?pick(leaves):pick(pink),d=z+R(.04,.43),angle=R(0,2);
   if(l<2){
    const blade=leaf(g,c,px+dx,py+dy,d+.181,.174+r*1.247,(l?1:-1)*angle);
    blade.rotation.y=.61*cos(i+l);blade.rotation.x=-.31*sin(i*2+l);
    if(l===(i%2)){
     const under=leaf(g,leaves[(i+2*l)%5],px+dx*.67,py+dy+.08,d+.011,r*1.46,angle+1.4);
     under.rotation.x=.36
    }
   }
   else if(l===2||l===5&&i%4!==1){
    // Space the larger heads around the runner. Keep the facing petal
    // just in front of the leaf bed so the centre stays visible.
    const side=l===2?-1:1,phase=i*2.17;
    const u=px+side*.289*cos(phase)+dx*.39;
    const v=py+side*.318*sin(phase)+dy*.43;
    const petal=bloom(g,c,u,v,z+.624+.128*cos(i+l)+.117*side,
     (.191+r*.642)*(i%5===0?1.14:1),angle+.413*i);
    petal.rotation.y=.446*sin(i+l);petal.rotation.x=.299*cos(l+i)
   }else if(l===6){
    const m=leaf(g,leaves[(3*i+1)%5],px+dx,py+dy,d+.137,1.52*r,angle-i);
    m.rotation.y=.53*sin(angle+i)
   }else if(l!==4)bud(buds,c,px+dx,py+dy,d+.151,r*.783,angle);
  }
  if(i%4===1){
   // A fine runner holds the hanging buds together when seen side-on.
   line(g,0x677433,[px,py-.109,z+.27],[px,py-1.04,z+.441],.025);
   for(let j=0;j<6;j++){
    const c=pick(pink),u=px+R(-.096,.085),v=py-.366-j*.131;
    if(j%2===0)bloom(buds,c,u,v,z+.48,.231-j*.016,i+j).rotation.y=.52*cos(i);
    else bud(buds,c,u,v,z+.398,.153-j*.012,i-j)
   }
  }
 }
}
// Thin repeated pieces use a few shared rings instead of a full bevel
// grid. Each cross section is a rounded rectangle with a plump centre.
function strip(pennant){
 const path=[],index=[];
 const levels=pennant?[[-.994,.064,.022],[-.896,.102,.046],[-.473,.277,.055],[-.075,.464,.06],[0,.416,.031]]:
  [[-.5,.347,.304],[-.391,.5,.5],[.38,.498,.489],[.5,.36,.306]];
 for(let j=0;j<levels.length;j++){
  const [y,w,d]=levels[j];
  for(let i=0;i<8;i++){
   const a=TAU*(i+.5)/8;
   const x=Math.sign(sin(a))*Math.sqrt(Math.abs(sin(a)))*w;
   const z=Math.sign(cos(a))*Math.sqrt(Math.abs(cos(a)))*d;
   if(pennant)path.push(x+.089*y*y,y,z+.082*sin(4*y)*y+.134*x*sin(y*4));
   else path.push(y,x,z+.046*sin(4*y));
   if(j){
    const u=8*j+i,t=8*j+(i+1)%8;
    if(pennant)index.push(u-8,t-8,t,t,u,u-8);
    else index.push(u-8,u,t,t,t-8,u-8)
   }
  }
 }
 const last=path.length/3-8;
 for(let i=1;i<7;i++){
  if(pennant)index.push(0,i+1,i,last,last+i,last+i+1);
  else index.push(0,i,i+1,last,last+i+1,last+i)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(path,3));g.setIndex(index);g.computeVertexNormals();return g
}
// The thick shutter under each strip already casts its full silhouette.
function slat(parent,c,...args){
 const stripMesh=mesh(parent,geo('slat',()=>atDistance(strip(false),new T.BoxGeometry(.967,.947,.83),.025)),c,...args);
 stripMesh.castShadow=false;return stripMesh
}
function windowAt(p,x,y,z,color,blooms,rail,opening=-1){
 let g=group(p,x,y,z),cream=0xfff7df;
 casement(g,cream);box(g,navy,0,0,.133,1.14,1.73,.096);
 box(g,panes[Math.abs(Math.floor(x*3+y*2))%2],0,.23,.184,1.03,1.13,.02);
 box(g,cream,0,.02,.207,.075,1.684,.071,.084).rotation.z=.013;
 box(g,cream,0,.087,.207,1.124,.073,.069,.069).rotation.z=-.024;
 slab(g,cream,0,-.987,.18,1.73,.173,.556,.083);
 if(opening>=0)hinge(g,color,opening);
 else for(let k of [-1,1]){
  const s=group(g,k*1.02,0,.182,k*-.217,'wood');s.rotation.z=.028*sin(k*5+x);
  slab(s,color,0,0,0,.594,1.789,.157,.075);
  for(let j=-3;j<=3;j++)slat(s,color,.008*cos(j*4),j*.213,.091,.511,.174,.132).rotation.set(-.235,0,.033*sin(j*6.9));
  for(let j of [-1,1])slat(s,0x284554,k*.195,j*.667,.166,.236,.108,.089).rotation.z=.069*j;
 }
 if(blooms){
  slab(g,wood,0,-.761,.316,1.35,.344,.401,.091);
  rolled(g,0xdb8552,0,-.614,.324,1.457,.116,.45,.056);
  for(let j=0;j<16;j++){
   let u=R(-.656,.656);
   leaf(g,pick(leaves),u,-.487,.448,.232,.971*sin(j*2.2));
   bud(g,pick(pink),u,-.414+R(-.17,.18),.538,.133,2.38*j)
  }
 }
 if(rail){
  rolled(g,cream,0,-1.09,.48,2.97,.198,1.145,.095);
  for(let a of [-1,1])slab(g,stone,a*.92,-1.391,.298,.209,.553,.575,.078).rotation.x=.36;
  for(let j=-6;j<=6;j++)cyl(g,navy,j*.227,-.625,.98,.026,.026,.82,6);
  box(g,navy,0,-.216,.98,2.84,.074,.078);box(g,navy,0,-.77,.98,2.79,.049,.075);
  for(let side of [-1,1])box(g,navy,side*1.356,-.216,.53,.076,.074,.972);
 }
}
function door(p,x,z,c){
 let g=group(p,x,0,z);
 for(let [co,r,dep]of [[white,.949,.06],[navy,.793,.124],[c,.713,.171]]){
  box(g,co,0,1.041,dep,r*2,2.08,.12);
  cyl(g,co,0,2.071,dep,r,r,.126,30).rotation.x=PI/2
 }
 for(let k=0;k<6;k++)slab(g,c,(k-2.5)*.23,1.041,.253,.231,2.064,.099,.048);
 for(let k=-1;k<=1;k++)slab(g,c,0,1.03+k*.774,.328,1.423,.129,.098,.046);
 orb(g,0xf5b642,.489,1.17,.406,.107);
 for(const s of [-1,1])slab(g,white,s*.867,1.049,.13,.201,2.126,.18,.087);
 slab(g,milk,0,.086,.33,2.029,.182,.832,.089)
}
function sign(p,x,y,z,label,w,c){
 if(label==='Caffè Sole')return coffeeBoard(p,x,y,z,w);
 const map=painted(512,(q,n,h)=>{
  q.fillStyle=c;q.fillRect(0,0,n,h);q.strokeStyle='#ffe6b8';q.lineWidth=4;q.strokeRect(9,9,n-18,h-18);q.fillStyle='#fff6d7';q.textAlign='center';q.textBaseline='middle';q.font='bold 79px Trebuchet MS, sans-serif';q.shadowColor='#561819';q.shadowBlur=5;q.shadowOffsetY=6;q.fillText(label,256,h/2+3,462)
 },128);
 slab(p,wood,x,y,z,w+.151,w/4+.136,.165,.079);
 plane(p,new T.MeshLambertMaterial({map}),x,y,z+.094,w,w/4);
}
function awning(p,x,z,w,c,y=3.14){
 p=finishAs(overheadGroup(p),'fabric');
 // Reuse the canopy visibility group so the soft shade only appears
 // while the cloth is actually between the sun and the shop front.
 insetShade(p,x,y-.322,z+.082,w*.957,1.015);
 const n=Math.ceil(w/.427)|1;
 for(let j=0;j<n;j++){
  let cc=j%2?white:c,u=x-w*.5+w*(j+.5)/n;
  canopy(p,cc,u,y-.083*sin((j+.5)*PI/n),z,w/n+.018,1+.008*sin(5*j),j)
 }
 for(let dir of [-1,1])line(p,wood,[x+dir*w*.46,y-1.42,z],[x+dir*w*.46,y-.717,z+1.69],.04);
}
export function house(x,z,W,D,rot=0,c=pick(paint),sh=pick(shades),store='',height=6.98,flowers=false){
 let g=group(town,x,0,z,rot,'plaster'),w=W/2,d=D/2,h=height;
 const roofBlock=placeBlock(g,0,0,W+.31,D+.31,h+.35+D*.139,0,'building');
 const houseInfo={x,z,w:rot%PI===0?W:D,d:rot%PI===0?D:W,c,h,block:roofBlock,id:buildings.length};
 buildings.push(houseInfo);
 roofBlock.house=houseInfo;
 roofBlock.surface=(u,k)=>roofBlock.top-.281*Math.abs(rot%PI===0?k-z:u-x);
 placeBlock(g,-w*.54,-d*.31,.74,.74,h+1.627,h+.32,'chimney');
 shade(g,0,0,W*1.78,D*1.78);
 plasterWall(g,c,W,h,D);
 box(g,milk,0,.21,0,W+.17,.42,D+.173,.038);
 box(g,white,0,h-.176,0,W+.217,.218,D+.213,.043);
 box(g,pick(roof),0,h+.027,0,W+.58,.204,D+.606,.044);
 const pitch=.274;
 for(let k of [-1,1]){
  let a=group(g,0,h+.11,k*(d+.19)*.5,0,'roof');a.rotation.x=k*pitch;
  box(a,pick(roof),0,.133*D*.5,0,W+.554,.154,d*1.052+.33);
  const count=Math.ceil(W/.265);
  for(let j=0;j<=count;j++){
   tile(a,pick(roof),(W+.313)*(j/count-.5),.133*D*.5+.071,0,d*1.052+.428,k,j)
  }
 }
 const gable=geo('gable',()=>{
  const gg=new T.BufferGeometry();
  gg.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,-.5,.5,1,0,.5,0,.5],3));gg.computeVertexNormals();return gg
 });
 mesh(g,gable,c,0,h+.071,0,W,.14*D+.026,D);
 line(g,0xce5633,[-w-.281,h+.289+D*.139,0],[w+.281,h+.289+D*.139,0],.129,.129,12);
 slab(g,white,-w*.54,h+.752,-d*.31,.651,1.617,.681,.096);
 slab(g,0xbf5235,-w*.54,h+1.517,-d*.31,.809,.217,.798,.087);
 for(let j=0;j<4;j++){
  const a=group(g,0,0,0,j*PI*.5),front=j%2?w:d,half=j%2?d:w;
  if(j===0){
   door(a,store?-half*.589:0,front,sh);
   if(store){
    box(a,navy,.962,1.43,front+.111,2.765,2.43,.217);
    for(let l of [-1,0,1])box(a,panes[2],.962+l*.847,1.51,front+.232,.759,1.929,.044);
    awning(a,.22,front,2*half-.374,store==='Limone'?0xffba27:store==='Caffè Sole'?0xe94838:sh,3.58);
    sign(a,store==='Caffè Sole'?.65:store==='Il Forno'?-.63:.42,4.054,front+.164,store,store==='Il Forno'?2.31:2.81,store==='Caffè Sole'?'#a02e26':'#166979')
   }else if(half>3.1&&flowers!=='nets')windowAt(a,half*.622,1.96,front,sh,true,false);
   // Clear the overhanging flowers only when the camera passes
   // through them on foot or on the cart.
   if(flowers)vine(overheadGroup(a,.134),-half+.314,3.53,front+.296,half*1.239,3.184,flowers==='arch');
   if((!flowers||half>3)&&flowers!=='nets')pot(a,store?-half+.333:houseInfo.id===1?1.414:-1.4,front+.51,R(.81,1.16),true);
  }else if(j===2)door(a,.31,front,sh);
  else windowAt(a,0,1.984,front,sh,rng()<.53,false);
  if(h>=5.4){
   const yy=store?h-1.627:h-1.72;
   for(let u of (half>2.94?[-half*.472,half*.472]:[0])){
    if(!j&&(flowers==='nets'||store==='Il Forno')&&u>0)continue;
    const railChance=[rng()<.42,rng()<.27];
    // Cats walk the bakery awning. Keep that upper window flush with the wall.
    if(!j&&store==='Il Forno')railChance[1]=false;
    const opens=!j&&u<=0&&!store&&houseInfo.id!==0;
    windowAt(a,u,yy,front,sh,...railChance,opens?houseInfo.id:-1)
   }
   if(h>8.3)windowAt(a,0,yy-2.78,front,sh,true,true)
  }
 }
}
export function flags(x,z,x2,z2,y,drop,n){
 const colors=[0xe9513b,0xffc554,0x198788,0xffe5ae,0x346294,0xf7795d];
 const a=group(overheadGroup(town,.368),x,y,z,-Math.atan2(z2-z,x2-x)),w=Math.hypot(x2-x,z2-z);
 const yy=f=>-drop*4*f*(1-f);
 for(let i=0;i<n;i++){
  const f=(i+.5)/n;
  line(a,wire,[i*w/n,yy(i/n),0],[(i+1)*w/n,yy((i+1)/n),0],.029);
  const flag=group(a,f*w,yy(f),0,0,'fabric');flag.rotation.z=Math.atan(4*drop*(2*f-1)/w);flag.rotation.x=R(-.36,.397);
  const tri=geo('pennant',()=>strip(true));
  const span=Math.min(.62,w/n*.81);
  mesh(flag,tri,colors[i%colors.length],0,-.036,0,span,R(.464,.65),.789);
  cyl(flag,colors[i%colors.length],0,-.039,0,.056,.056,span*.879,9).rotation.z=PI/2
 }
}
export function lamp(x,z,height=1){
 const p=finishAs(overheadGroup(town,.067),'prop'),dark=0x393343;
 p.position.set(x,0,z);
 p.scale.y=height;wall(x,z,.426,.426,3.57*height);potShade(p,0,0,.241);
 const stand=geo('lamp-post',()=>thrown([[0,.005],[.207,.015],[.24,.041],[.241,.122],[.192,.153],[.177,.462],[.19,.551],[.163,.598],[.109,.628],[.109,.72],[.087,.821],[.084,1.38],[.092,1.96],[.082,2.64],[.134,2.684],[.108,2.739],[.176,2.836],[.303,2.979],[.28,3.02]],14));
 mesh(p,stand,dark,0,0,0);
 ring(p,dark,0,2.844,0,.18,.037,12);
 halo(x,3.256*height,z,3.33,6.72,p.userData.sightline);
 const shadeFrame=group(p,0,0,0);
 shadeFrame.scale.set(1.158,1,1.158);
 cyl(shadeFrame,amberGlass,0,3.257,0,.353,.251,.568,6).castShadow=false;
 for(let j=0;j<6;j++){
  const a=j*TAU/6;
  line(shadeFrame,dark,[sin(a)*.261,2.986,cos(a)*.261],[sin(a)*.374,3.562,cos(a)*.374],.031,.038)
 }
 for(const [y,r] of [[2.986,.261],[3.526,.378]])ring(shadeFrame,dark,0,y,0,r,.062,6);
 const shadeTop=geo('lamp-cap',()=>thrown([[0,3.493],[.354,3.492],[.439,3.51],[.46,3.565],[.38,3.603],[.147,3.801],[.083,3.822]],12));
 mesh(shadeFrame,shadeTop,dark,0,0,0);orb(p,dark,0,3.865,0,.113,.129,.117);
 ring(p,0x97562c,0,2.664,0,.123,.025,14)
}
export function bench(x,z,ry=0){
 const p=group(town,x,0,z,ry,'wood');shade(p,0,0,3.84,1.45);
 placeBlock(p,0,0,2.46,.736,.593);
 placeBlock(p,0,-.392,2.46,.105,1.24);
 for(const k of [-1,1]){
  const leg=group(p,k*.92,0,0,0,'glaze');
  cord(leg,'bench-leg',navy,[[0,.061,.286],[0,.344,.231],[0,.427,.144],[0,.425,-.18],[0,.338,-.251],[0,.061,-.276]],.081,10,9);
  cord(leg,'bench-back',navy,[[0,.336,-.236],[0,.47,-.342],[0,.805,-.408],[0,1.193,-.432]],.065,7,8);
  for(const h of [.901,1.15])orb(leg,0xe4a351,0,h,-.256,.034,.033,.018,8);
 }
 for(let j=-1;j<=1;j++)rolled(p,j?0xb76235:0xc4713e,.013*j,.532,j*.24,2.474,.13,.218,.064,2).rotation.z=.008*j;
 for(let j=0;j<2;j++)rolled(p,j?0xc4713e:0xb76235,0,.903+j*.251,-.324,2.45,.22,.114,.055,1).rotation.x=-.117;
 spot(x,z,1.92,'Take a catnap','nap')
}
// A soft double-sided parasol panel. Follow the top around the scalloped
// hem and back under the fabric so both surfaces have their own normals.
function parasol(){
 const section=[[0,3.308],[.502,3.234],[1.176,3.024],[1.661,2.825],[1.778,2.752],
  [1.811,2.684],[1.794,2.602],[1.765,2.585],[1.727,2.614],[1.71,2.703],
  [1.612,2.757],[1.13,2.95],[.483,3.161],[0,3.234]];
 const points=[],index=[],n=6;
 for(let j=0;j<section.length;j++){
  const [r,y]=section[j];
  for(let i=0;i<=n;i++){
   const t=i*PI/n,a=t/6,billow=sin(t),lip=Math.max(0,(r-1.56)/.252);
   const d=r+.048*lip*billow,h=y+(.04*r-.152*lip)*billow;
   const k=points.length/3;
   points.push(d*sin(a),h,d*cos(a));
   if(j&&i)index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 }
 const s=new T.BufferGeometry();
 s.setAttribute('position',new T.Float32BufferAttribute(points,3));s.setIndex(index);s.computeVertexNormals();
 return s
}
export function cafe(x,z,c=red,byDoor=false){
 const g=group(town,x,0,z,0,'wood');
 shade(g,0,0,2);wall(x,z,1.44,1.42,.99);wall(x,z,.18,.18,2.8);
 mesh(g,geo('cafe-round',()=>thrown([[0,.862],[.714,.864],[.787,.88],[.807,.928],[.79,.97],[.744,.983],[0,.983]],24,2.72)),0xffe3b6,0,0,0);cyl(g,0x427288,0,.432,0,.091,.144,.867);cyl(g,0x427288,0,.057,0,.416,.466,.114);
 for(let k of [-1,1]){
  if(byDoor&&k===1)continue;
  const a=group(g,0,0,k*1.235,k===1?PI:0);
  wall(x,z+k*1.235,.77,.818,.572);shade(a,0,0,1.357);
  for(let s of [-1,1])line(a,blue,[s*.288,.092,.261],[s*.288,.092,.465],.029);
  line(a,blue,[-.288,.092,.465],[.288,.092,.465],.032);
  mesh(a,geo('chair-seat',()=>thrown([[0,.465],[.374,.465],[.412,.491],[.417,.547],[.379,.577],[0,.577]],16)),blue,0,0,0);
  for(let i of [-1,1]){
   for(let j of [-1,1])line(a,blue,[i*.296,0,j*.265],[i*.231,.5,j*.224],.047);
   line(a,blue,[i*.241,.472,-.26],[i*.285,1.129,-.422],.039)
  }
  rolled(a,blue,0,1.061,-.405,.726,.231,.132,.064).rotation.x=-.188
 }
 cyl(g,wood,0,1.96,0,.056,.069,2.46);
 halo(x,2.32,z,1.7,5.3);
 cyl(g,lantern,0,2.4,0,.138,.159,.264,8);
 const umbrella=finishAs(overheadGroup(g),'fabric');
 const panel=geo('parasol',parasol);
 for(let i=0;i<12;i++){
  mesh(umbrella,panel,i%2?white:c,0,0,0).rotation.y=i*TAU/12
 }
 orb(umbrella,0xffbe4d,0,3.299,0,.129);
 mesh(g,geo('orange-juice',()=>thrown([[0,.969],[.062,.971],[.088,.997],[.119,1.302],[.115,1.33],[.09,1.332],[.082,1.307],[0,1.305]],14)),0xffae1b,.356,0,.131);
 cord(g,'straw',white,[[.36,1.26,.131],[.411,1.53,.145],[.427,1.567,.145],[.507,1.594,.16]],.017,6,6)
}
const stalls=[];
export function market(x,z,ry,c){
 const a=group(town,x,0,z,ry,'wood');
 placeBlock(a,0,0,4.2,1.72,1.24);
 shade(a,0,0,6.1,2.54);
 slab(a,wood,0,.443,0,4.2,.879,1.712,.12,2);
 for(let j=0;j<4;j++)rolled(a,0xd1874d,0,.115+.223*j,.842,4.198,.216,.124,.06).rotation.y=j%2?PI:0;
 for(let j of [-1,1]){line(a,bark,[j*1.928,0,-.75],[j*1.928,3.232,-.75],.07);line(a,bark,[j*1.928,0,.73],[j*1.928,2.677,.73],.07)}
 awning(a,0,-.832,4.83,c,3.271);
 const stock=group(moving,x,0,z,ry,'prop'),trays=[];
 const closed=group(stock,0,0,0,0,'fabric');
 box(closed,0xd88653,0,1.08,0,4.18,.183,1.72,.12);
 for(const k of [-1,1])box(closed,milk,k*1.324,1.11,0,.113,.178,1.737,.094);
 for(let j=-1;j<=1;j++){
  slab(a,0xeaaf69,j*1.34,.931,0,1.294,.27,1.51,.096);
  const tray=group(stock,j*1.34);trays.push(tray);
  // Retain the original random calls so the rest of the town stays put.
  for(let b=0;b<20;b++)orb(tray,[0xffb923,0xe33d23,0x8cba2d][j+1],(b%4-1.5)*.3,R(1.047,1.175),(Math.floor(b/4)-2)*.261,.147,.158,.157,7)
 }
 const fruit=spot(x,z,2.44,'Sniff the fruit','fruit');
 stalls.push({stock,closed,trays,fruit,fish:stalls.length===0})
}
export function trade(S){
 const open=S.hour>=7.7&&S.hour<19.68,caught=activeDelivery(S)&&S.hour<18.58;
 for(const {stock,closed,trays,fruit,fish} of stalls){
  stock.visible=Math.hypot(S.cat.x-fruit.x,S.cat.z-fruit.z)<32;
  if(!stock.visible)continue;
  closed.visible=!open;
  fruit.label=!open?'Sniff the market stall':fish&&caught?'Sniff the catch':'Sniff the fruit';
  fruit.note=!open?'The last lemon went home.':fish&&caught?'Sardines and lemon!':'Smells like summer!';
  for(let j=0;j<3;j++){
   const tray=trays[j];
   tray.visible=open&&!(fish&&caught&&j===0);
   const left=Math.min(20,Math.max(4,Math.floor((19.72-S.hour)*2.2)+j*2));
   if(!tray.visible||tray.userData.left===left)continue;
   tray.userData.left=left;
   tray.children.forEach((piece,i)=>piece.visible=(i*13)%20<left)
  }
 }
}
