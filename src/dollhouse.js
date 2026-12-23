// Shared miniature-set pieces. Everything in g is instanced at the end of
// construction. Only parts that actually move go in the live group.
import {T,group,orb,box,cyl,line,ring,plane,painted,shade,PI,TAU,sin,cos} from './engine.js';
import {clayMat} from './clay.js';
import {haze} from './summer.js';
import {slab,rolled,flowerpot,bloom,leaf} from './mould.js';
import {cord} from './sculpt.js';

export const salt=0xffefce,flour=0xfffaed,ruby=0xd54136,teal=0x148988,ink=0x16495b,
 ochre=0xffb639,wood=0x994827,oak=0x733722,wheat=0xf6ab5b,rose=0xde4364;
export function bun(p,x,y,z,s=1,paw=false){
 const a=group(p,x,y,z,0,'prop');a.scale.setScalar(s);
 if(paw){
  orb(a,0xde7b24,0,.079,.07,.206,.134,.172);
  for(let i=-1;i<=1;i++)orb(a,0xf9ae45,i*.147,.055,-.133+.041*i*i,.091,.091,.104);
  for(let i=-1;i<=1;i++)orb(a,salt,i*.049,.211,.072,.021,.009,.021);
  return a
 }
 orb(a,0xcd6826,0,.087,0,.389,.164,.239);
 orb(a,0xf69b37,0,.122,0,.375,.162,.233);
 for(let j=-1;j<=1;j++)orb(a,0xffdc91,j*.148,.267-j*j*.016,0,.034,.022,.135,8).rotation.y=-.333;
 return a
}
export function flowers(g,x,y,z,s,c=ruby){
 const a=group(g,x,y,z);a.scale.setScalar(s);
 flowerpot(a,teal,0,0,0,1);
 for(let i=-2;i<=2;i++){
  const h=.81+.16*sin(2*i)+.16*cos(i);
  line(a,0x567e28,[0,.46,0],[i*.16,h,.03],.026);
  leaf(a,i%2?0x6c9a2d:0x4c7828,i*.132,h-.118,0,.217,-i*.534);
  bloom(a,i%2?c:rose,i*.171,h,.121*cos(i)+.08,.174,2*i)
 }
}
export function basketModel(a,x,z,s=1,trim=teal){
 const g=group(a,x,0,z,0,'wood');g.scale.set(s,s,s*.89);
 shade(g,0,0,3.6,3.3);
 cyl(g,0x9f542b,0,.073,0,.872,.814,.126,22);
 orb(g,trim,0,.126,0,.835,.115,.835);
 for(let j=0;j<6;j++)ring(g,j===4?trim:j%2?0xda8638:0xe7a253,0,.106+.117*j,0,.86+.024*j,.075);
 for(let j=0;j<22;j++){
  const k=TAU*j/22;
  line(g,0xad602e,[.86*sin(k),.038,.86*cos(k)],[1.018*sin(k),.72,1.018*cos(k)],.038)
 }
 ring(g,wheat,0,.772,0,1.008,.084);
 return g
}
export function mat(g,x,z,w,d,c,trim=salt){
 const a=group(g,x,0,z,0,'fabric');
 slab(a,c,0,.018,0,w,.045,d,.022);
 for(const s of [-1,1]){
  for(const y of [.12,.24])box(a,trim,0,.046,s*(d/2-y),w-.12,.009,.05);
  for(let j=0;j<16;j++)box(a,j%3?c:trim,(j-7.5)*(w-.147)/16,.024,s*(d/2+.039),.058,.032,.154,.2)
 }
}
export function door(parent,x,z,angle,label,c=teal){
 const g=group(parent,x,0,z,angle,'wood');
 for(const [r,t,d] of [[1.34,salt,.06],[1.206,oak,.14],[1.109,c,.21]]){
  slab(g,t,0,1.084,d,2*r,2.188,.172,.082);
  cyl(g,t,0,2.119,d,r,r,.16,28).rotation.x=PI/2
 }
 for(let i=-3;i<=3;i++)slab(g,c,.309*i,1.081,.31,.301,2.11,.077,.038);
 for(const y of [.39,1.992])slab(g,c,0,y,.366,2.11,.171,.108,.051);
 orb(g,ochre,.69,1.08,.427,.132);
 slab(g,oak,0,2.6,.358,2.44,.679,.133,.066);
 const map=painted(512,(q,w,h)=>{
  q.fillStyle='#774127';q.fillRect(0,0,w,h);q.font='bold 77px Trebuchet MS, sans-serif';q.textBaseline='middle';q.textAlign='center';q.fillStyle='#fff2c7';q.fillText(label,w/2,h/2,w-18)
 },128);
 plane(g,new T.MeshLambertMaterial({map}),0,2.6,.429,2.28,.568)
}
export function drawer(g,x,z,w,d,h,c){
 const p=group(g,x,0,z,0,'wood');
 shade(p,0,0,1.61*w,1.846*d);
 slab(p,c,0,(h-.14)/2,0,w-.098,h-.14,d-.09,.046);
 const n=Math.ceil(w/1.91);
 for(let i=0;i<n;i++){
  const u=(i+.5)*w/n-w/2;
  slab(p,c,u,h*.474,d/2-.02,(w-.15)/n-.066,h*.7,.133,.065);
  orb(p,ochre,u,h*.532,d/2+.097,.067);
 }
 rolled(p,wheat,0,h-.084,0,w,.168,d,.081,2)
}
// Five hand-coloured fabrics make the place on the rug easy to recognise.
export const swatches=[['Seaglass',0x168b88,0xffdd99],['Poppy',0xdd4237,0xffedcb],['Honey',0xf8ad24,0xfcf1c8],['Cornflower',0x406bc1,0xffc1a6],['Fig',0x7f477d,0xffd573]];
export function patchwork(p,x,y,z,w,d,swatch=0){
 const a=group(p,x,y,z,0,'fabric');
 const fabric=clayMat({color:swatches[swatch][1]},'fabric');
 const piping=clayMat({color:swatches[swatch][2]},'fabric');
 slab(a,fabric,0,.148,0,w,.316,d,.147,2);
 slab(a,piping,0,.127,0,w+.016,.061,d+.022,.03);
 box(a,fabric,0,.222,0,w-.037,.214,d-.057,.148);
 const patches=clayMat({color:swatches[swatch][1]},'fabric');
 const bit=new T.Object3D(),diamonds=new T.InstancedMesh(new T.BoxGeometry(),patches,32);
 const thread=new T.InstancedMesh(new T.BoxGeometry(),piping,48);
 for(const piece of [diamonds,thread]){
  a.add(piece);piece.receiveShadow=true;piece.count=0
 }
 const tile=(mesh,u,y,v,W,H,D,tilt=false)=>{
  bit.position.set(u,y,v);
  bit.scale.set(W,H,D);bit.rotation.set(0,tilt?0:.785,tilt?.785:0);bit.updateMatrix();
  mesh.setMatrixAt(mesh.count++,bit.matrix)
 };
 for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++){
  if((i+j)%2)continue;
  tile(diamonds,i*w/13,.336,j*d/7,.414,.009,.414)
 }
 for(const s of [-1,1]){
  for(let i=-4;i<=4;i++)tile(thread,i*.103*w,.198,s*(d/2+.004),.108,.108,.055,true);
  for(let i=-6;i<=6;i++)tile(thread,i*.069*w,.344,s*(d/2-.177),.104,.014,.104)
 }
 let last=-1;
 a.userData.swatch=n=>{
  if(last===n)return;
  last=n;fabric.color.setHex(swatches[n][1]);piping.color.setHex(swatches[n][2]);
  patches.color.copy(fabric.color).lerp(piping.color,.138)
 };
 a.userData.swatch(swatch);
 return a
}
export function spool(p,x,y,z,c,s=1){
 const a=group(p,x,y,z,0,'fabric');a.scale.setScalar(s);
 cyl(a,c,0,0,0,.154,.154,.357,16);
 for(let i=-1;i<=1;i++)ring(a,c,0,.084*i,0,.154,.014,16).rotation.z=i*.095;
 for(const k of [-1,1]){
  cyl(a,wheat,0,k*.187,0,.208,.208,.055,16);
  cyl(a,oak,0,k*.216,0,.056,.056,.008,12)
 }
 return a
}
export function cordLights(p,x,y,z,w,n=11,sag=.532){
 const a=group(p,x,y,z,0,'glaze');
 const pt=t=>[(t-.5)*w,yOffset(t),.082*Math.sin(3*t)];
 function yOffset(t){return -4*t*(1-t)*sag}
 cord(a,'lampline-'+w+'-'+sag,oak,Array.from({length:9},(_,i)=>pt(i/8)),.026,21,6);
 const bulb=new T.MeshBasicMaterial({color:0xffdf79});
 for(let i=0;i<n;i++){
  const [u,v,b]=pt((i+.5)/n);
  cyl(a,wood,u,v-.053,b,.054,.067,.118,8);
  orb(a,bulb,u,v-.175,b,.098,.127,.098,10)
 }
 return bulb
}
export function lampGlow(parent,x,y,z,size,colour=0xffaf36){
 const m=new T.SpriteMaterial({map:haze,color:colour,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
 const s=new T.Sprite(m);parent.add(s);s.position.set(x,y,z);s.scale.setScalar(size);return s
}
