import {T,town,group,mesh,geo,orb,box,line,cyl,wall,shade,plane,painted,PI,cos,sin,overheadGroup} from './engine.js';
import {house,pot,lamp,bench} from './village.js';
import {quay,loft} from './quayside.js';
import {slab,rolled} from './mould.js';
import {stringLights} from './summer.js';

const salt=0xfff0c8,coral=0xea5142,deep=0x125464,aqua=0x129a9b,oak=0x894228,gold=0xffb137;
export function embankment(map,outlinePoints=quay,tint=0xffe4ca){
 const g=group(town,0,0,0,0,'paving');
 const outline=new T.Shape(outlinePoints.map(([x,z])=>new T.Vector2(x,-z)));
 const top=new T.ShapeGeometry(outline),p=top.attributes.position;
 for(let i=0;i<p.count;i++)top.attributes.uv.setXY(i,(p.getX(i)+34)/68,(p.getY(i)+40)/56);
 const walk=mesh(g,top,new T.MeshLambertMaterial({map,color:tint}),0,-.034,0);
 walk.rotation.x=-PI/2;walk.renderOrder=800;walk.castShadow=false;walk.userData.finish='paving';
 const shell=new T.ExtrudeGeometry(outline,{depth:1.37,bevelEnabled:false});
 const plinth=mesh(g,shell,0xb56c53,0,-1.444,0);
 plinth.rotation.x=-PI/2;plinth.renderOrder=810;
 for(let i=1;i<outlinePoints.length;i++){
  const [x,z]=outlinePoints[i-1],[u,v]=outlinePoints[i],a=u-x,b=v-z,span=Math.hypot(a,b);
  const n=Math.max(2,Math.round(span/1.14));
  const edge=group(g,(x+u)*.5+b*.15/span,0,(z+v)*.5-a*.15/span,-Math.atan2(b,a));
  for(let j=0;j<n;j++){
   const pos=span*((j+.5)/n-.5);
   const block=rolled(edge,[0xffe3b3,0xf2bd8a,0xffefd0][(i+j)%3],pos,-.122+.012*sin(j*3),0,1.08,.39,.455,.116);
   block.scale.x=(span/n+.012)/1.08;
   block.rotation.y=j%2*PI+.02*sin(3*j);
   box(edge,j%2?0xca7653:0xe69b68,pos,-.527,.024,span/n+.017,.54,.49,.13)
  }
 }
}
// A painted two-sided fingerpost over the stone opening. The fish and arrow
// are raised separately so even small screens can pick out the way home.
export function fishMark(p,x,y,z,c=coral,scale=1){
 const f=group(p,x,y,z);f.scale.setScalar(scale);
 orb(f,c,0,0,0,.32,.181,.073,10);
 for(const k of [-1,1])orb(f,c,.338,k*.066,0,.135,.086,.047,8).rotation.z=.58*k;
 orb(f,deep,-.161,.033,.064,.032,.034,.021,8);
 return f
}
export function board(p,title,x,y,z,w,colour='#116672',ink='#fff0c8'){
 const g=group(p,x,y,z,0,'wood'),h=w*.263;
 const map=painted(512,(ctx,n,f)=>{
  ctx.fillStyle=colour;ctx.fillRect(0,0,n,f);
  ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(7,7,n-14,f-14,16);ctx.stroke();
  ctx.fillStyle=ink;ctx.font='bold 78px Trebuchet MS, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.fillText(title,n/2,f/2+3,n-38)
 },136);
 slab(g,oak,0,0,0,w+.138,h+.149,.177,.081,1);
 // Keep the lettering just over the highest point in the hand-pressed wood.
 plane(g,new T.MeshLambertMaterial({map}),0,0,.106,w,h);
 return g
}
function portico(){
 // Street side. Leave a clear opening for the cart, even with a friend.
 const a=group(town,-34.38,0,4.54,PI/2,'plaster');
 const top=overheadGroup(a,.38);
 for(const side of [-1,1]){
  const z=4.54-side*1.826;
  wall(-34.38,z,.612,.59,3.29);
  slab(a,0xf4b485,side*1.826,1.61,0,.59,3.22,.612,.119,2);
  slab(a,salt,side*1.826,.21,0,.713,.435,.756,.099);
  slab(a,salt,side*1.826,2.93,0,.735,.208,.747,.097);
  const trail=group(top,side*1.826,2.935,0);
  for(let j=0;j<6;j++){
   const r=(j+.5)*PI/12;
   const brick=slab(trail,j%3===1?0xf7c191:salt,side*(1.826*cos(r)-1.826),1.47*sin(r),0,.584,.511,.646,.107,1);
   brick.rotation.z=side*r
  }
 }
 for(const k of [0,PI]){
  const face=group(top,0,0,0,k);
  board(face,k?'Mercato':'Pescatori',0,4.199,.387,2.79);
  fishMark(face,0,4.98,.163,gold,1.6);
  for(const side of [-1,1])orb(face,salt,side*1.24,4.203,.492,.045)
 }
}
export function buildBorgo(paving){
 embankment(paving);
 house(loft.x,loft.z,loft.depth,loft.width,-PI/2,0xffc080,aqua,'',6.79,'nets');
 house(-47.65,-5.05,5.47,4.28,PI/2,0xffeee0,0x19739c,'',6.23,true);
 house(-47.92,1.03,4.84,4.32,PI/2,0xffaf8d,0x1b816e,'',6.24,true);
 house(-38.36,1.31,4.58,3.37,0,0xffe6a0,0x287ca1,'',6.49,true);
 portico();
 const corner=group(town,-37.01,0,-9.18,PI);
 board(corner,'La Rete',0,3.33,.068,2.08,'#9b3229');
 lamp(-35.12,-10.38,.93);lamp(-46.1,4.44,.874);
 pot(town,-36.05,2.94,.914);pot(town,-45.22,-7.6,.91);
 bench(-39.03,-15.04);
 stringLights(-45.53,-7.54,-41.02,-7.88,4.624,7,1.56);
 stringLights(-45.41,2.55,-40.32,2.18,4.383,8,1.61);
 stringLights(-36.77,-9.56,-36.16,-15.36,4.43,9,1.49);
 for(const z of [-15.39,-9.578]){
  cyl(town,oak,-36.16-(z>-12?.61:0),2.2,z,.059,.089,4.52,8);
  orb(town,gold,-36.16-(z>-12?.61:0),4.49,z,.114)
 }
}
