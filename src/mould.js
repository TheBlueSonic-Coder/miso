import {T,group,orb,mesh,geo,box,finishAs,cos,sin,TAU,town,PI} from './engine.js';
import {atDistance} from './distance.js';
import {pressBlock,thrown} from './sculpt.js';

// Model a physical rolled edge in world units, even on long thin pieces.
export function slab(parent,c,x,y,z,w,h,d,r,hand=0){
 const geometry=geo(['slab',w,h,d,r,hand].join(':'),()=>pressBlock(w,h,d,r,hand,!hand));
 return mesh(parent,geometry,c,x,y,z)
}

// Five pinched petals, including their backs, share a single instanced
// geometry. The rolled rim and central groove catch light even side-on.
function petals(simple=false){
 const points=[],idx=[],n=simple?6:8;
 for(let lobe=0;lobe<5;lobe++){
  const a=lobe*TAU/5+.045*sin(lobe*7),cs=cos(a),sn=sin(a),first=points.length/3;
  function point(u,w,z){
   const x=(.532+.506*u)*(1+.061*sin(4*a)),y=.399*w*(1+.09*u)+.044*u*u;
   points.push(x*cs-y*sn,x*sn+y*cs,z+.082*x*sin(7*a)+.104*w*w+.068*u*u)
  }
  if(simple){
   point(0,0,.31);
   for(let i=0;i<n;i++){
    const t=TAU*i/n;
    point(cos(t),sin(t),.041);
    const u=first+1+i,q=first+1+(i+1)%n;
    idx.push(first,u,q,first+n+1,q,u)
   }
   point(0,0,-.119);continue
  }
  point(0,0,.233);
  for(let rim=0;rim<2;rim++)for(let i=0;i<n;i++){
   const t=TAU*i/n,f=rim?1:.68;
   point(f*cos(t),f*sin(t),rim?.024:.23-.049*Math.pow(Math.max(0,-cos(t)),4));
   const k=first+1+rim*n+i,q=first+1+rim*n+(i+1)%n;
   if(rim===0)idx.push(first,k,q);
   else idx.push(k-n,k,q,q,q-n,k-n,first+2*n+1,q,k)
  }
  point(0,0,-.115)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function bloom(p,c,x,y,z,r,twist=0){
 const a=group(p,x,y,z,0,'petal');
 mesh(a,geo('pressedPetals',()=>atDistance(petals(),petals(true),.022)),c,0,0,0,r,r,r).rotation.z=twist;
 orb(a,0xffb42f,0,0,.307*r,.253*r,.24*r,.179*r,10);
 return a
}
export function leaf(p,c,x,y,z,r,a){
 const shape=geo('leafPress',()=>{
  function mould(g){
  const pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const ridge=Math.exp(-x*x*85);
   pos.setXYZ(i,x*(1.02-.35*y*y-.055*y)+.034*y*y,y,
    z*(1-.18*y*y)-.53*y*y-.45*ridge+.097*sin(12*y-4*Math.abs(x))*(1-y*y))
  }
  g.computeVertexNormals();return g
  }
  return atDistance(mould(new T.SphereGeometry(1,8,6)),mould(new T.SphereGeometry(1,5,4)),.038)
 });
 return finishAs(mesh(p,shape,c,x,y,z,r*.53,r,r*.37),'leaf').rotateZ(a)
}

export function flowerpot(parent,c,x,y,z,s){
 const body=geo('planter',()=>thrown([
  [0,.012],[.202,.012],[.239,.029],[.25,.061],[.31,.391],
  [.335,.468],[.389,.493],[.407,.539],[.403,.59],
  [.388,.618],[.355,.631],[.325,.618],[.314,.581],[.312,.52]
 ],16,1.6));
 mesh(parent,body,c,x,y,z,s,s,s);
 orb(parent,0x69362a,x,y+.555*s,z,.326*s,.046*s,.326*s,12)
}
// Each stone has four independently rolled corners. Between them a worn
// notch dips towards the grout, safely below the cats' contact shadows.
function cobble(kind){
 const p=[],idx=[],n=12;
 for(let j=0;j<3;j++){
  const margin=[0,.021,.085][j];
  for(let i=0;i<n;i++){
   const k=Math.floor(i/3),side=i%3===2,angle=(k+i%3)*PI/2;
   const key=k*5.4+kind*3,rx=.112-.64*margin+.026*cos(key);
   const rz=rx*1.23;
   let x=(k===0||k===3?1:-1)*(.5-margin-rx)+rx*cos(angle);
   let z=(k<2?1:-1)*(.5-margin-rz)+rz*sin(angle);
   if(side){
    const s=k<2?1:-1;
    if(k%2){x=-s*(.5-margin);z=.16*cos(key)}
    else{z=s*(.5-margin);x=.16*sin(key)}
   }
   const notch=side&&sin(key)>.25?.018:0;
   const y=[-.054,-.012,.005][j]-(j===1?notch:0)+.0041*sin(10*x+4*z+kind);
   p.push(x+.013*sin(5*z+kind*1.1)-x*notch,y,z+.017*cos(6*x+kind)-z*notch);
   const a=j*n+i,b=j*n+(i+1)%n;
   if(j)idx.push(a-n,a,b,b,b-n,a-n)
  }
 }
 p.push(.074*cos(kind),.009,.047*sin(kind));
 for(let i=0;i<n;i++)idx.push(3*n,2*n+(i+1)%n,2*n+i);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function cobbledSquare(){
 let seed=73;
 const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const colors=[0xdfb294,0xf1c7a8,0xf6cbaa,0xf3c198,0xe9b799,0xe7b494,0xd7aa89,0xf6c9a6,0xeec4a1];
 const square=group(town,0,0,0,0,'paving');
 const stones=Array.from({length:5},(_,i)=>cobble(i));
 // Let the depth buffer reject the hidden areas of the clay backing.
 // Props go first, then the stones, then the small gaps between them.
 const bed=box(square,0xc08b71,0,-.048,-.76,11.75,.039,29.86);
 bed.castShadow=false;bed.renderOrder=790;
 let z=-15.79;
 for(let row=0;z<14;row++){
  const d=.46+.234*roll();
  let x=-5.74-.353*(row%2);
  while(x<5.65){
   const w=.627+.523*roll();
   const o=mesh(square,stones[Math.floor(roll()*5)],colors[Math.floor(roll()*colors.length)],
    x+w*.5,.004*roll(),z+d*.5,w-.012,1,d-.012);
   o.rotation.y=(roll()-.5)*.044;o.castShadow=false;o.renderOrder=780;
   x+=w
  }
  z+=d
 }
}
